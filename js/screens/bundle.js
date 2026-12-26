// Bundles: mehrere Teile zusammenstellen und als eine Anzeige anbieten
import { CATEGORIES, CONDITIONS, bundleOf, bundleParts, getBundle, getItems, newId, removeBundle, saveBundle, saveItems, today } from '../store.js';
import { $, attempt, chip, countText, escapeHtml, euro, fill, icon, picture, showToast } from '../ui.js';
import { asking, connectOffer, connectSold, copyAllButton, measureText, offerForm, soldButton, soldSheet, sum } from '../offer.js';
import { salePhotoText, saveButton, showSaveButton } from '../sale-photos.js';
import { back, go, refresh } from '../router.js';
import { UNSORTED } from '../types.js';
import { isTop } from '../outfit.js';

// Eigener Preis gilt nur, solange noch alle Teile dabei sind. Sonst die Summe der Einzelpreise,
// oder null, wenn bei einem Teil der Preis offen ist.
export function bundleAsking(bundle) {
  const parts = bundleParts(bundle);
  if (bundle.asking !== null && parts.length === bundle.itemIds.length) return bundle.asking;
  return parts.some(item => asking(item) === null) ? null : sum(parts, asking);
}

// "3 Hosen", "2 Paar Schuhe" oder gemischt "3 Teile"
export function bundleName(parts) {
  const [category] = parts.map(item => item.category);
  if (parts.every(item => isTop(item.category)) && parts.some(item => item.category !== category)) return `${parts.length} Oberteile`;
  if (category === 'Extras' || parts.some(item => item.category !== category)) return `${parts.length} Teile`;
  return category === 'Schuhe' ? `${parts.length} Paar Schuhe` : `${parts.length} ${category}`;
}
export const collage = parts => `<span class="collage">${[0, 1, 2, 3].map(i => `<span class="photo">${parts[i] ? picture(parts[i]) : ''}</span>`).join('')}</span>`;

// ---------- Teile auswählen (neues Bundle oder vorhandenes ändern) ----------

export function chooseParts(root, id) {
  const bundle = id ? getBundle(id) : null;
  if (id && !bundle) { go('verkaufen', { replace: true }); return; }
  // Ein Teil kann nur in einem Bundle stecken. Was schon zum Verkauf steht, kommt zuerst.
  const items = getItems().filter(item => !bundleOf(item.id) || bundleOf(item.id) === bundle).sort((a, b) => b.sell - a.sell);
  const chosen = new Set(bundle ? bundleParts(bundle).map(item => item.id) : []);
  const categories = [...CATEGORIES, UNSORTED].filter(name => items.some(item => item.category === name));
  let category = 'Alle';

  root.innerHTML = `
  <header class="topbar">
    <button class="round" id="back" aria-label="Zurück">${icon('back')}</button>
    <h1>${bundle ? 'Bundle ändern' : 'Neues Bundle'}</h1>
  </header>
  <div class="form">
    ${items.length < 2 ? `<div class="empty"><h2>Zu wenig Teile</h2><p>Für ein Bundle brauchst du mindestens zwei Teile, die in keinem anderen Bundle stecken.</p></div>` : `
    <p class="lead">Wähle mindestens zwei Teile, die du zusammen verkaufen willst.</p>
    <div class="wrap" id="categories"></div>
    <div class="panel" id="choices">${items.map(item => `<label class="list-row" data-category="${item.category}">
      <span class="photo">${picture(item)}</span>
      <span><strong>${escapeHtml(item.name)}</strong><small>${[item.size && `Größe ${escapeHtml(item.size)}`, item.sell ? 'Zum Verkauf' : 'Im Schrank'].filter(Boolean).join(' · ')}</small></span>
      <input type="checkbox" class="check" value="${escapeHtml(item.id)}" ${chosen.has(item.id) ? 'checked' : ''}></label>`).join('')}</div>`}
  </div>
  <div class="bottom-actions single"><button class="pill primary" id="done"></button></div>`;

  $('back').onclick = () => back('verkaufen');
  const showCount = () => {
    $('done').disabled = chosen.size < 2;
    $('done').textContent = chosen.size < 2 ? 'Mindestens 2 Teile wählen' : `${bundle ? 'Speichern' : 'Weiter'} mit ${chosen.size} Teilen`;
  };
  showCount();
  if (items.length < 2) return;

  function renderCategories() {
    fill($('categories'), ['Alle', ...categories].map(name => chip(name, name === category, () => { category = name; renderCategories(); })));
    document.querySelectorAll('#choices .list-row').forEach(row => { row.hidden = category !== 'Alle' && row.dataset.category !== category; });
  }
  renderCategories();
  $('choices').onchange = event => {
    if (event.target.checked) chosen.add(event.target.value); else chosen.delete(event.target.value);
    showCount();
  };
  $('done').onclick = async () => {
    $('done').disabled = true;
    const parts = items.filter(item => chosen.has(item.id));
    const itemIds = parts.map(item => item.id);
    const same = bundle && itemIds.length === bundle.itemIds.length && itemIds.every(part => bundle.itemIds.includes(part));
    // Mit anderen Teilen passt der alte Preis nicht mehr
    const next = same ? bundle : { id: bundle?.id ?? newId(), itemIds, asking: null, condition: bundle?.condition ?? null, createdAt: bundle?.createdAt ?? Date.now() };
    if (!await attempt(saveBundle(next, parts.filter(item => !item.sell).map(item => ({ ...item, sell: true }))))) { showCount(); return; }
    if (bundle) back(`bundle/${id}`); else go(`bundle/${next.id}`, { replace: true });
  };
}

// Verteilt den Gesamtpreis in Cent auf die Teile, passend zu ihren Einzelpreisen. Ist einer offen, bekommt jedes gleich viel.
// So stimmt die Summe immer genau.
function splitPrice(total, parts) {
  const equal = parts.some(item => !asking(item));
  const weights = parts.map(item => (equal ? 1 : asking(item)));
  let rest = Math.round(total * 100);
  let weight = weights.reduce((a, b) => a + b, 0);
  return weights.map(own => {
    const share = Math.round(rest * own / weight);
    rest -= share;
    weight -= own;
    return share / 100;
  });
}

// ---------- Gemeinsame Anzeige ----------

export function bundleListing(root, id) {
  let bundle = getBundle(id);
  if (!bundle) { go('verkaufen', { replace: true }); return; }
  const parts = bundleParts(bundle);
  const name = bundleName(parts);
  const noCost = parts.filter(item => item.price === null);
  const cost = noCost.length ? null : sum(parts, item => item.price);
  const start = bundleAsking(bundle) ?? (sum(parts, item => asking(item) ?? 0) || 10);
  const size = parts[0].size && parts.every(item => item.size === parts[0].size) ? parts[0].size : '';
  // Ohne eigene Angabe gilt der schlechteste Zustand der Teile, damit die Anzeige ehrlich bleibt
  const worst = Math.max(...parts.map(item => CONDITIONS.indexOf(item.condition)));

  root.innerHTML = `
  <header class="topbar">
    <button class="round" id="back" aria-label="Zurück">${icon('back')}</button>
    <h1>Bundle</h1>
    <a class="round" href="#/bundle-teile/${encodeURIComponent(id)}" aria-label="Teile ändern">${icon('edit')}</a>
  </header>
  <div class="form">
    <div class="offer">
      ${collage(parts)}
      <div><h2>${name}</h2><p>${[size && `Größe ${escapeHtml(size)}`, 'zusammen verkaufen'].filter(Boolean).join(' · ')}</p></div>
    </div>
    ${offerForm({ start, cost, lastStep: 'Nach dem Verkauf hier den Gesamtpreis eintragen' })}
    ${noCost.length ? `<p class="lead">Kaufpreis fehlt bei: ${noCost.map(item => escapeHtml(item.name)).join(', ')}. Die App fragt beim Verkauf danach.</p>` : ''}
    <section>
      <h3>Teile im Bundle</h3>
      <div class="panel">${parts.map(item => `<a class="list-row" href="#/anzeige/${encodeURIComponent(item.id)}">
        <span class="photo">${picture(item)}</span>
        <span><strong>${escapeHtml(item.name)}</strong><small>${asking(item) === null ? 'Preis offen' : `Einzeln ${euro(asking(item))}`}${salePhotoText(item) && ` · ${salePhotoText(item)}`}</small></span>${icon('next')}</a>`).join('')}</div>
      <p class="lead" style="margin-top: 8px">Maße und Verkaufsfotos kommen beim einzelnen Teil dazu.</p>
      ${saveButton}
    </section>
    <button class="text-button" id="dissolve">Bundle auflösen</button>
  </div>
  <div class="bottom-actions">${soldButton}${copyAllButton}</div>
  ${soldSheet(parts)}`;

  connectOffer({
    cost,
    condition: bundle.condition || CONDITIONS[worst] || 'Sehr gut',
    title: condition => [`Bundle: ${name}`, size && `Größe ${size}`, condition].filter(Boolean).join(' · '),
    text: condition => `${countText(parts.length, 'Teil', 'Teile')} zusammen als Bundle:\n${parts.map(item =>
      `- ${item.name}${item.size ? `, Größe ${item.size}` : ''}, Farbe ${item.color}${measureText(item) && `, ${measureText(item)}`}`).join('\n')}\nZustand: ${condition}.\nBei Fragen einfach schreiben.`,
    // Sofort merken, damit zwei schnelle Änderungen sich nicht überschreiben
    change: patch => {
      const itemIds = parts.map(item => item.id);
      bundle = { ...bundle, asking: itemIds.length === bundle.itemIds.length ? bundle.asking : null, itemIds, ...patch };
      attempt(saveBundle(bundle));
    }
  });
  $('text').rows = Math.min(10, parts.length + 4);

  showSaveButton(parts);
  connectSold(() => parts, async (price, withCost) => {
    const shares = splitPrice(price, parts);
    const sale = newId();
    if (!await attempt(saveItems(parts.map((item, i) => ({ ...withCost(item), sold: { price: shares[i], date: today(), bundle: sale } }))))) return;
    go('bilanz', { replace: true });
    showToast(`Bundle für ${euro(price)} verkauft`, 'Rückgängig', async () => { if (await attempt(saveItems(parts))) refresh(); });
  });

  $('back').onclick = () => back('verkaufen');
  $('dissolve').onclick = async () => {
    const before = bundle;
    if (!await attempt(removeBundle(id))) return;
    back('verkaufen');
    showToast('Bundle aufgelöst, die Teile stehen wieder einzeln zum Verkauf', 'Rückgängig', async () => { if (await attempt(saveBundle(before))) refresh(); });
  };
}
