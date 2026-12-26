// Verkaufsfotos: eigene Fotos nur für die Anzeige. Leere Felder zeigen mit einer Zeichnung, was darauf gehört.
import { SALE_PHOTOS } from './store.js';
import { $, countText, handOver, icon, openSheet, photoUrl, showToast } from './ui.js';
import { isAndroid } from './device.js';
import { preparePhoto } from './photo.js';
import { sketch } from './sketches.js';

const SIZE = 1200;   // etwas größer als im Schrank, damit man Etikett und Mängel gut erkennt
const TIPS = {
  front: 'Das ganze Teil ins Bild, glatt hingelegt, am besten bei Tageslicht.',
  back: 'Gleicher Platz und gleiches Licht wie beim Foto von vorne.',
  label: 'Nah ran, bis Größe und Material gut lesbar sind.',
  flaw: 'Fleck, Loch oder Pilling ehrlich zeigen. Das spart später Ärger. Nichts kaputt? Dann lass das Feld leer.',
  worn: 'Freiwillig. Zeigt, wie es sitzt, am besten ohne Gesicht. Achte darauf, was im Hintergrund zu sehen ist.'
};
const shown = (key, photos) => (photos?.[key] ? `<img src="${photoUrl(photos[key])}" alt="" decoding="async">` : sketch(`sale-${key}`));
export const salePhotoCount = item => Object.keys(item.salePhotos ?? {}).length;
export const salePhotoText = item => (salePhotoCount(item) ? countText(salePhotoCount(item), 'Verkaufsfoto', 'Verkaufsfotos') : '');


// ---------- Weitergeben und aufräumen ----------

const photosOf = items => items.flatMap(item => Object.keys(SALE_PHOTOS).filter(key => item.salePhotos?.[key]).map(key => ({ item, key, photo: item.salePhotos[key] })));
const countPhotos = items => countText(photosOf(items).length, 'Foto', 'Fotos');
// z. B. „3 Fotos, 0,8 MB“, leer ohne Fotos
export function salePhotoSize(items) {
  const photos = photosOf(items);
  const megabytes = photos.reduce((sum, { photo }) => sum + photo.size, 0) / 1e6;
  return photos.length ? `${countPhotos(items)}, ${Math.max(0.1, megabytes).toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} MB` : '';
}
export const withoutSalePhotos = item => ({ ...item, salePhotos: null });

const fileName = ({ item, key, photo }, i) => `${String(i + 1).padStart(2, '0')}-${`${item.name}-${SALE_PHOTOS[key]}`.replace(/[^\p{L}\p{N}]+/gu, '-')}.${photo.type === 'image/jpeg' ? 'jpg' : photo.type.split('/')[1]}`;
export const saveButton = '<div id="sale-save"></div>';
// Knopf für alle Fotos auf einmal, erscheint erst, wenn es welche gibt
export function showSaveButton(items) {
  const count = photosOf(items).length;
  $('sale-save').innerHTML = count ? `<button type="button" class="pill secondary wide">${icon('save')}${count > 1 ? `Alle ${count} Fotos` : 'Foto'} sichern</button>
    <p class="lead">${isAndroid ? 'Sie landen in „Downloads“. Von dort' : `Wähle im Menü „${count > 1 ? `${count} Bilder` : 'Bild'} sichern“. Aus der Fotos-App`} wählst du sie in Vinted aus.</p>` : '';
  if (!count) return;
  // Ohne Umwege direkt beim Tippen, sonst erlaubt das iPhone das Teilen nicht
  $('sale-save').firstElementChild.onclick = () => handOver(
    photosOf(items).map((entry, i) => new File([entry.photo], fileName(entry, i), { type: entry.photo.type })),
    () => showToast(isAndroid ? 'Fotos liegen in „Downloads“' : 'Fotos weitergegeben'));
}

// ---------- Felder in der Anzeige ----------

export const salePhotoFields = () => `<section id="sale-photos">
    <h3>Verkaufsfotos, freiwillig</h3>
    <div class="sale-photos" id="sale-grid"></div>
    ${saveButton}
    <p class="lead">Nur hier beim Verkaufen zu sehen, nicht im Schrank.</p>
    <dialog class="sheet" id="sale-sheet" aria-labelledby="sale-title">
      <div class="grip"></div>
      <div class="sale-head"><h2 id="sale-title"></h2><button type="button" class="round" id="sale-close" aria-label="Schließen">${icon('close')}</button></div>
      <div class="sale-view" id="sale-view"></div>
      <p class="muted" id="sale-tip"></p>
      <p class="error" id="sale-error" role="alert"></p>
      <button type="button" class="text-button wide" id="sale-remove">Foto löschen</button>
      <div class="actions">
        <label class="pill primary">${icon('camera')}Aufnehmen<input class="visually-hidden" type="file" accept="image/*" capture="environment"></label>
        <label class="pill secondary">${icon('image')}Aus Fotos<input class="visually-hidden" type="file" accept="image/*"></label>
      </div>
    </dialog>
  </section>`;

// getItem liefert den aktuellen Stand, save speichert ihn und gibt true zurück, wenn es geklappt hat
export function connectSalePhotos(getItem, save) {
  const getPhotos = () => getItem().salePhotos;
  const grid = $('sale-grid');
  const sheet = $('sale-sheet');
  let current = 'front';

  function render() {
    grid.innerHTML = Object.entries(SALE_PHOTOS).map(([key, label]) => `<button type="button" data-key="${key}" aria-label="${label}: ${getPhotos()?.[key] ? 'Foto ansehen' : 'Foto hinzufügen'}">
      <span class="sale-tile">${shown(key, getPhotos())}${getPhotos()?.[key] ? '' : `<span class="sale-plus">${icon('plus')}</span>`}</span>${label}</button>`).join('');
    showSaveButton([getItem()]);
  }
  async function change(key, photo) {
    const next = { ...getPhotos() };
    if (photo) next[key] = photo; else delete next[key];
    const saved = await save(Object.keys(next).length ? next : null);
    if (grid.isConnected) render();
    return saved;
  }

  grid.onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    current = button.dataset.key;
    $('sale-title').textContent = SALE_PHOTOS[current];
    $('sale-view').innerHTML = shown(current, getPhotos());
    $('sale-tip').textContent = TIPS[current];
    $('sale-error').textContent = '';
    $('sale-remove').hidden = !getPhotos()?.[current];
    openSheet(sheet);
  };
  $('sale-close').onclick = () => sheet.close();
  $('sale-remove').onclick = async () => {
    const key = current, photo = getPhotos()[key];
    sheet.close();
    if (await change(key, null)) showToast('Verkaufsfoto gelöscht', 'Rückgängig', () => { if (grid.isConnected) change(key, photo); });
  };
  sheet.querySelectorAll('input[type="file"]').forEach(input => {
    input.onchange = async () => {
      const key = current, file = input.files[0];
      input.value = '';
      if (!file) return;
      let photo;
      try { photo = await preparePhoto(file, SIZE); } catch (e) { if (grid.isConnected) $('sale-error').textContent = 'Dieses Bild lässt sich nicht öffnen.'; return; }
      if (!grid.isConnected) return;
      if (await change(key, photo) && sheet.open) sheet.close();
    };
  });
  render();
}
