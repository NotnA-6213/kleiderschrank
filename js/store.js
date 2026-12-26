// Speicher: Teile und Outfits liegen in IndexedDB, also nur auf diesem Gerät.
// Zum schnellen Anzeigen hält die App alles zusätzlich im Arbeitsspeicher.

import { createExamples } from './examples.js';
import { preparePhoto } from './photo.js';
import { APP_NAME } from './device.js';
import { seasonsOf } from './seasons.js';
import { UNSORTED, sortOldTop, typesOf } from './types.js';

export const CATEGORIES = ['Shirts', 'Pullis', 'Hosen', 'Röcke', 'Schuhe', 'Jacken', 'Extras'];
export const CONDITIONS = ['Neu', 'Sehr gut', 'Gut', 'Getragen'];
export const LEGS = { long: 'Lang', knee: 'Knielang', short: 'Kurz' };   // Länge bei Hosen und Röcken, null = App schätzt
export const KINDS = { head: 'Kopf', jewelry: 'Schmuck', bag: 'Tasche' };   // Art bei Extras, null = Sonstiges
// Freiwillige Maße in cm für die Anzeige, je Kategorie nur die passenden
export const MEASURES = {
  chest: 'Brustweite', waist: 'Bundweite', length: 'Länge', sleeve: 'Ärmellänge', inseam: 'Innenbeinlänge',
  insole: 'Innensohle', width: 'Breite', height: 'Höhe'
};
const TOP = ['chest', 'length', 'sleeve'];
export const MEASURES_OF = {
  Shirts: TOP, Pullis: TOP, [UNSORTED]: TOP, Jacken: TOP, Hosen: ['waist', 'inseam', 'length'], 'Röcke': ['waist', 'length'], Schuhe: ['insole'], Extras: ['width', 'height']
};
// Fotos nur für die Anzeige, höchstens eins je Feld
export const SALE_PHOTOS = { front: 'Vorne', back: 'Hinten', label: 'Etikett', flaw: 'Mängel', worn: 'Angezogen' };
export const OCCASIONS = ['Alltag', 'Sport', 'Feiern', 'Schick'];
export const COLORS = {
  Schwarz: '#2E2E34', Grau: '#8C8C94', 'Weiß': '#FBFAF6', Beige: '#CDB891', Braun: '#74523A',
  Rot: '#B93038', Weinrot: '#6B1E2C', Rosa: '#E99BB4', Orange: '#E07B32', Gelb: '#D9A928',
  'Grün': '#6B7A45', 'Türkis': '#2BA6A0', Hellblau: '#8DB8E0', Blau: '#2A47A8', Dunkelblau: '#1E2A4A', Lila: '#7A4AA6',
  Bunt: 'linear-gradient(135deg, #E07A5F, #F2CC8F, #81B29A)'
};

let items = [];
let outfits = [];
let bundles = [];      // Teile, die zusammen verkauft werden: { id, itemIds, asking, condition, createdAt }
let vinted = null;   // von Hand eingetragenes Guthaben: { amount, date }

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
// Heutiges Datum als 2026-12-24
export const today = () => new Date().toLocaleDateString('sv');

// ---------- Datenbank ----------

let opening = null;

function openDb() {
  opening ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('kleiderschrank', 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      db.createObjectStore('items', { keyPath: 'id' });
      db.createObjectStore('outfits', { keyPath: 'id' });
      db.createObjectStore('meta');
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onclose = () => { opening = null; };
      db.onversionchange = () => { db.close(); opening = null; };
      resolve(db);
    };
    request.onerror = () => { opening = null; reject(request.error); };
  });
  return opening;
}

// Führt work(tx) aus und wartet, bis wirklich alles gespeichert ist.
// iOS trennt die Verbindung manchmal im Hintergrund, dann wird einmal neu verbunden.
async function transact(mode, work) {
  for (let attempt = 0; ; attempt++) {
    try {
      const db = await openDb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(['items', 'outfits', 'meta'], mode);
        tx.oncomplete = () => resolve(result);
        tx.onabort = () => reject(tx.error || new Error('Speichern abgebrochen'));
        const result = work(tx);
      });
    } catch (error) {
      if (attempt || error.name === 'QuotaExceededError') throw error;
      opening = null;
    }
  }
}
const write = work => transact('readwrite', work);

// ---------- Fotos in der Datenbank ----------

// Safari kann Bilddateien (Blobs) in der Datenbank ablehnen, reine Bytes nicht.
// Deshalb: beim Speichern Blob → Bytes, beim Laden Bytes → Blob.
const packed = new WeakMap();
function packPhoto(blob) {
  if (!packed.has(blob)) {
    const work = new Response(blob).arrayBuffer().then(bytes => ({ type: blob.type, bytes }));
    work.catch(() => packed.delete(blob));
    packed.set(blob, work);
  }
  return packed.get(blob);
}
// Wendet work auf jedes Verkaufsfoto an und lässt leere Felder weg. Ohne Fotos kommt null heraus.
async function mapSalePhotos(photos, work) {
  const done = await Promise.all(Object.keys(SALE_PHOTOS).filter(key => photos?.[key]).map(async key => [key, await work(photos[key])]));
  const found = done.filter(([, photo]) => photo);
  return found.length ? Object.fromEntries(found) : null;
}
const packItems = list => Promise.all(list.map(async item => ({
  ...item, photo: item.photo && await packPhoto(item.photo), salePhotos: await mapSalePhotos(item.salePhotos, packPhoto)
})));
// Fotos aus älteren Versionen liegen noch als Blob da und bleiben lesbar
const unpackPhoto = photo => (photo && !(photo instanceof Blob) ? new Blob([photo.bytes], { type: photo.type }) : photo);
const unpackItem = item => ({
  ...item, ...sortOldTop(item), seasons: seasonsOf(item), photo: unpackPhoto(item.photo),
  salePhotos: item.salePhotos ? Object.fromEntries(Object.entries(item.salePhotos).map(([key, photo]) => [key, unpackPhoto(photo)])) : null
});

// Schreibt die neuen Kategorien einmal fest. Klappt das nicht, übersetzt unpackItem bei jedem Start.
const sortOldTops = () => write(tx => {
  const store = tx.objectStore('items'), all = store.getAll();
  all.onsuccess = () => all.result.forEach(item => {
    const sorted = sortOldTop(item);
    if (sorted) store.put({ ...item, ...sorted });
  });
});

// ---------- Lesen ----------

// trying: Teile in der Anprobe gehören noch nicht zum Schrank
export const getItems = () => items.filter(item => !item.sold && !item.trying);
export const getTrying = () => items.filter(item => item.trying && !item.sold);
export const getSold = () => items.filter(item => item.sold).sort((a, b) => b.sold.date.localeCompare(a.sold.date));
export const getItem = id => items.find(item => item.id === id && !item.sold);
export const getOutfits = () => outfits;
export const getVinted = () => vinted;
// Was gelöscht, verkauft oder behalten wird, fällt von selbst aus dem Bundle, nach „Rückgängig“ ist es wieder drin.
export const bundleParts = bundle => bundle.itemIds.map(getItem).filter(item => item?.sell);
export const getBundles = () => bundles.filter(bundle => bundleParts(bundle).length > 1);
export const getBundle = id => getBundles().find(bundle => bundle.id === id);
export const bundleOf = itemId => getBundles().find(bundle => bundle.itemIds.includes(itemId));
export const partsOf = outfit => outfit.itemIds.map(getItem).filter(Boolean);
export const hasExamples = () => [...items, ...outfits].some(entry => entry.example);
export const photoBytes = () => items.reduce((sum, item) => sum + [item.photo, ...Object.values(item.salePhotos ?? {})].reduce((own, photo) => own + (photo?.size || 0), 0), 0);

const byNewest = (a, b) => b.createdAt - a.createdAt;
const outfitOrder = (a, b) => b.favorite - a.favorite || byNewest(a, b);

async function load() {
  const [itemRequest, outfitRequest, vintedRequest, bundleRequest] = await transact('readonly', tx =>
    [tx.objectStore('items').getAll(), tx.objectStore('outfits').getAll(), tx.objectStore('meta').get('vinted'), tx.objectStore('meta').get('bundles')]);
  items = itemRequest.result.map(unpackItem).sort(byNewest);
  outfits = outfitRequest.result.sort(outfitOrder);
  vinted = vintedRequest.result ?? null;
  bundles = bundleRequest.result ?? [];
}

// ---------- Schreiben (Arbeitsspeicher ändert sich erst nach Erfolg) ----------

function replaceItems(changed) {
  const ids = changed.map(item => item.id);
  items = [...changed, ...items.filter(item => !ids.includes(item.id))].sort(byNewest);
}
export async function saveItems(changed) {
  const rows = await packItems(changed);
  await write(tx => { rows.forEach(item => tx.objectStore('items').put(item)); });
  replaceItems(changed);
}
export const updateItem = (item, patch) => saveItems([{ ...item, ...patch }]);

export async function removeItems(ids) {
  await write(tx => { ids.forEach(id => tx.objectStore('items').delete(id)); });
  items = items.filter(item => !ids.includes(item.id));
}
export const removeItem = id => removeItems([id]);
export async function saveOutfit(outfit) {
  await write(tx => { tx.objectStore('outfits').put(outfit); });
  outfits = [outfit, ...outfits.filter(o => o.id !== outfit.id)].sort(outfitOrder);
}
export async function removeOutfit(id) {
  await write(tx => { tx.objectStore('outfits').delete(id); });
  outfits = outfits.filter(o => o.id !== id);
}

// Speichert das Bundle zusammen mit geänderten Teilen in einem Schritt
export async function saveBundle(bundle, changedItems = []) {
  const rows = await packItems(changedItems);
  // Ein Teil steckt immer nur in einem Bundle. Andere verlieren es, zu kleine fallen dabei weg.
  const others = getBundles().filter(b => b.id !== bundle.id)
    .map(b => (b.itemIds.some(id => bundle.itemIds.includes(id)) ? { ...b, asking: null, itemIds: b.itemIds.filter(id => !bundle.itemIds.includes(id)) } : b))
    .filter(b => b.itemIds.length > 1);
  const next = [bundle, ...others].sort(byNewest);
  await write(tx => {
    rows.forEach(item => tx.objectStore('items').put(item));
    tx.objectStore('meta').put(next, 'bundles');
  });
  replaceItems(changedItems);
  bundles = next;
}
export async function removeBundle(id) {
  const next = bundles.filter(bundle => bundle.id !== id);
  await write(tx => { tx.objectStore('meta').put(next, 'bundles'); });
  bundles = next;
}

// Guthaben bei Vinted merken, null löscht den Eintrag
export async function saveVinted(value) {
  const entry = value === null ? null : { amount: value, date: today() };
  await write(tx => { tx.objectStore('meta').put(entry, 'vinted'); });
  vinted = entry;
}

// ---------- Beispiele ----------

const pack = async entries => ({ items: await packItems(entries.items), outfits: entries.outfits });
const putAll = (tx, entries) => {
  entries.items.forEach(item => tx.objectStore('items').put(item));
  entries.outfits.forEach(outfit => tx.objectStore('outfits').put(outfit));
};
// Auch zum Wiederherstellen nach „Rückgängig“
export async function addExamples(examples = createExamples()) {
  // Ein Beispiel mit eigenem Foto gehört dem Nutzer und wird nicht überschrieben
  const free = (list, own) => list.filter(entry => !own.some(o => o.id === entry.id && !o.example));
  const rows = await pack({ items: free(examples.items, items), outfits: free(examples.outfits, outfits) });
  const taken = new Set(bundles.flatMap(bundle => [bundle.id, ...bundle.itemIds]));
  const added = examples.bundles.filter(bundle => ![bundle.id, ...bundle.itemIds].some(id => taken.has(id)));
  const next = [...bundles, ...added].sort(byNewest);
  await write(tx => { putAll(tx, rows); tx.objectStore('meta').put(next, 'bundles'); });
  await load();
}
// Löscht alle Beispiele in einem Schritt und gibt sie für „Rückgängig“ zurück. Eigenes bleibt.
export async function removeExamples() {
  const examples = { items: items.filter(item => item.example), outfits: outfits.filter(outfit => outfit.example) };
  // Ein Bundle bleibt nur, wenn darin noch zwei eigene Teile stecken
  const gone = new Set(examples.items.map(item => item.id));
  const staysBundle = bundle => bundle.itemIds.filter(id => !gone.has(id)).length > 1;
  examples.bundles = bundles.filter(bundle => !staysBundle(bundle));
  const next = bundles.filter(staysBundle);
  await write(tx => {
    tx.objectStore('meta').put(next, 'bundles');
    examples.items.forEach(item => tx.objectStore('items').delete(item.id));
    examples.outfits.forEach(outfit => tx.objectStore('outfits').delete(outfit.id));
  });
  await load();
  return examples;
}
const DRAWINGS = 2;   // erhöhen, wenn sich die gezeichneten Beispiele ändern
// Tauscht nur die Zeichnungen aus, alles andere an den Beispielen bleibt
async function refreshDrawings() {
  const fresh = new Map(createExamples().items.map(item => [item.id, item.photo]));
  const old = items.filter(item => item.example && item.photo?.type === 'image/svg+xml' && fresh.has(item.id));
  if (old.length) await saveItems(old.map(item => ({ ...item, photo: fresh.get(item.id) })));
}
// Anlegen nur beim allerersten Start und nur, wenn noch nichts Eigenes da ist
async function addExamplesOnce() {
  const [flag] = await transact('readonly', tx => [tx.objectStore('meta').get('examples')]);
  if (flag.result === DRAWINGS) return;
  if (flag.result) await refreshDrawings();
  else if (!items.length && !outfits.length) await addExamples();
  await write(tx => { tx.objectStore('meta').put(DRAWINGS, 'examples'); });
}

// ---------- Fremde Daten prüfen (Sicherungsdatei, alte App) ----------

const text = (value, max) => (value == null ? '' : String(value).trim().slice(0, max));
const amount = value => (typeof value === 'number' && value >= 0 && Number.isFinite(value) ? value : null);
const date = value => (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) ? value : null);
const created = value => (amount(value) !== null && value < Date.now() + 864e5 ? value : Date.now());   // nichts aus der Zukunft
const idList = value => (Array.isArray(value) ? [...new Set(value.slice(0, 200).map(id => text(id, 60)))] : []);
const oneOf = (list, value, fallback) => (list.includes(value) ? value : fallback);

async function dataUrlToBlob(url) {
  if (typeof url !== 'string' || !url.startsWith('data:image/')) return null;
  try { return await (await fetch(url)).blob(); } catch (e) { return null; }
}

function cleanMeasures(raw) {
  const known = Object.keys(MEASURES).filter(key => amount(raw?.[key]) && raw[key] < 1000).map(key => [key, raw[key]]);
  return known.length ? Object.fromEntries(known) : null;
}

// Fremde Dateien dürfen nur einfache Bilder mitbringen. SVG kann Skripte enthalten:
// Beispiele bekommen wieder die eigene Zeichnung, alles andere wird in ein normales Foto umgewandelt.
const PLAIN_IMAGES = ['image/jpeg', 'image/png', 'image/webp'];
let drawings;
async function cleanImage(url) {
  const blob = await dataUrlToBlob(url);
  if (!blob || PLAIN_IMAGES.includes(blob.type)) return blob;
  try { return await preparePhoto(blob); } catch (e) { return null; }
}
async function cleanPhoto(raw) {
  drawings ??= new Map(createExamples().items.map(item => [item.id, item.photo]));
  const isDrawing = typeof raw.photo === 'string' && raw.photo.startsWith('data:image/svg+xml');
  if (isDrawing && raw.example === true && drawings.has(raw.id)) return drawings.get(raw.id);
  return cleanImage(raw.photo);
}

async function cleanItem(input) {
  const raw = { ...input, ...sortOldTop(input) };   // ältere Sicherungen kennen Shirts und Pullis noch nicht
  const category = oneOf([...CATEGORIES, UNSORTED], raw.category, 'Extras');
  return {
    id: text(raw.id, 60) || newId(),
    name: text(raw.name, 40) || 'Ohne Namen',
    category,
    type: oneOf(typesOf(category), raw.type, null),   // Art bei Shirts und Pullis, null = keine Angabe
    unsorted: raw.unsorted === true && typesOf(category).length > 0,
    color: oneOf(Object.keys(COLORS), raw.color, 'Bunt'),
    seasons: seasonsOf(raw),
    legLength: oneOf(Object.keys(LEGS), raw.legLength, null),
    kind: oneOf(Object.keys(KINDS), raw.kind, null),
    pair: typeof raw.pair === 'boolean' ? raw.pair : null,   // Schuhe: ein Paar oder ein einzelner auf dem Foto, null = unbekannt
    size: text(raw.size, 8),
    price: amount(raw.price),
    photo: await cleanPhoto(raw),
    sell: raw.sell === true,
    favorite: raw.favorite === true,
    measures: cleanMeasures(raw.measures),
    salePhotos: await mapSalePhotos(raw.salePhotos, cleanImage),   // fehlen in älteren Sicherungen
    example: raw.example === true,
    trying: raw.trying === true && !raw.sold,
    condition: oneOf(CONDITIONS, raw.condition, null),
    asking: amount(raw.asking),
    lastWorn: date(raw.lastWorn),
    createdAt: created(raw.createdAt),
    // bundle: Teile mit derselben Nummer wurden zusammen verkauft, price ist dann der Anteil am Gesamtpreis
    sold: raw.sold && date(raw.sold.date)
      ? { price: amount(raw.sold.price) ?? 0, date: raw.sold.date, ...(raw.sold.bundle ? { bundle: text(raw.sold.bundle, 60) } : {}) } : null
  };
}
const cleanVinted = raw => (amount(raw?.amount) !== null && date(raw.date) ? { amount: raw.amount, date: raw.date } : null);
const cleanBundle = raw => ({
  id: text(raw.id, 60) || newId(),
  itemIds: idList(raw.itemIds),
  asking: amount(raw.asking),
  condition: oneOf(CONDITIONS, raw.condition, null),
  createdAt: created(raw.createdAt)
});
const cleanOutfit = raw => ({
  id: text(raw.id, 60) || newId(),
  name: text(raw.name, 30) || 'Outfit',
  occasion: text(raw.occasion, 20) || 'Alltag',
  favorite: raw.favorite === true,
  example: raw.example === true,
  createdAt: created(raw.createdAt),
  itemIds: idList(raw.itemIds)
});

// ---------- Einmalig: Kleidung aus der alten App übernehmen ----------

const OLD_CATEGORIES = {
  'Hose': 'Hosen', 'Kurze Hose': 'Hosen', 'T-Shirt': 'Shirts', 'Sweater': 'Pullis', 'Longsleeve': 'Shirts',
  'Jacken': 'Jacken', 'Schuhe': 'Schuhe', 'Socken': 'Extras', 'Accessoir': 'Extras'
};
const OLD_TYPES = { 'T-Shirt': 'T-Shirt', 'Sweater': 'Pullover', 'Longsleeve': 'Longsleeve' };

async function migrateOldApp() {
  const [flag] = await transact('readonly', tx => [tx.objectStore('meta').get('migrated')]);
  if (flag.result) return 0;
  const read = key => JSON.parse(localStorage.getItem(key)) || [];
  const oldOutfits = read('digital_wardrobe_outfits_v3').filter(o => o.id !== 'outfit-demo-v3');
  // Beispiele der alten App bleiben draußen, außer ein eigenes Outfit benutzt sie
  const used = new Set(oldOutfits.flatMap(o => o.itemIds || []));
  const oldItems = read('digital_wardrobe_items_v3').filter(i => !String(i.id).startsWith('sample-') || used.has(i.id));

  const now = Date.now();
  const newItems = await Promise.all(oldItems.map((old, i) =>
    cleanItem({ ...old, photo: old.image, category: OLD_CATEGORIES[old.category], type: OLD_TYPES[old.category], legLength: old.category === 'Kurze Hose' ? 'short' : null, createdAt: now - i })));
  const newOutfits = oldOutfits.map((old, i) => cleanOutfit({ ...old, createdAt: now - i }));
  const rows = await pack({ items: newItems, outfits: newOutfits });
  await write(tx => {
    putAll(tx, rows);
    tx.objectStore('meta').put(true, 'migrated');
  });
  return newItems.length;
}

// Gibt zurück, wie viele Teile aus der alten App übernommen wurden
export async function init() {
  let migrated = 0;
  try { migrated = await migrateOldApp(); } catch (e) { console.error('Übernahme aus der alten App fehlgeschlagen:', e); }
  await load();
  try { await sortOldTops(); } catch (e) { console.error('Neue Kategorien konnten nicht gespeichert werden:', e); }
  try { await addExamplesOnce(); } catch (e) { console.error('Beispiele konnten nicht angelegt werden:', e); }
  return migrated;
}

// ---------- Sicherung ----------

const blobToDataUrl = blob => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(blob);
});

export async function createBackup() {
  const rows = [];
  for (const item of items) rows.push(JSON.stringify({
    ...item, photo: item.photo && await blobToDataUrl(item.photo), salePhotos: await mapSalePhotos(item.salePhotos, blobToDataUrl)
  }));
  const json = `{"app":"kleiderschrank","version":1,"createdAt":"${today()}","vinted":${JSON.stringify(vinted)},"bundles":${JSON.stringify(bundles)},"outfits":${JSON.stringify(outfits)},"items":[${rows.join(',\n')}]}`;
  return new File([json], `${APP_NAME.toLowerCase()}-${today()}.json`, { type: 'application/json' });
}

// Liest und prüft die Datei, ändert aber noch nichts
export async function readBackup(file) {
  const data = JSON.parse(await file.text());
  if (data?.app !== 'kleiderschrank' || data.version !== 1 || !Array.isArray(data.items) || !Array.isArray(data.outfits)) {
    throw new Error('Keine Sicherung dieser App');
  }
  return {
    createdAt: date(data.createdAt),
    vinted: cleanVinted(data.vinted),
    bundles: Array.isArray(data.bundles) ? data.bundles.map(cleanBundle) : [],   // fehlen in älteren Sicherungen
    items: await Promise.all(data.items.map(cleanItem)),
    outfits: data.outfits.map(cleanOutfit)
  };
}

// Ersetzt alles in einem Schritt: klappt etwas nicht, bleibt der alte Stand
export async function restoreBackup(backup) {
  const rows = await pack(backup);
  await write(tx => {
    tx.objectStore('items').clear();
    tx.objectStore('outfits').clear();
    putAll(tx, rows);
    tx.objectStore('meta').put(backup.bundles, 'bundles');
    // Ältere Sicherungen kennen das Guthaben nicht, dann bleibt das jetzige
    if (backup.vinted) tx.objectStore('meta').put(backup.vinted, 'vinted');
  });
  await load();
}
