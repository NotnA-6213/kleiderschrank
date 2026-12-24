// Verkaufen: Übersicht, Anzeige für ein Teil und Bilanz
import { bundleOf, bundleParts, getBundles, getItem, getItems, getSold, getVinted, removeItem, saveItems, saveVinted, today, updateItem } from '../store.js';
import { $, ago, attempt, countText, daysSince, escapeHtml, euro, icon, openSheet, parseEuro, picture, resultBadge, showToast, signedEuro } from '../ui.js';
import { asking, connectOffer, copyAllButton, offerForm, sum, vintedLinks } from '../offer.js';
import { bundleAsking, bundleName, collage } from './bundle.js';
import { back, go, refresh } from '../router.js';

const IDLE_DAYS = 60;   // ab dann gilt ein Teil als lange nicht getragen
const head = title => `<header class="closet-head"><h1>${title}<span class="sell">.</span></h1>
  <a class="round" href="#/einstellungen" aria-label="Einstellungen">${icon('settings')}</a></header>`;

// ---------- Übersicht ----------

export function sell(root) {
  const items = getItems();
  const forSale = items.filter(item => item.sell);
  const bundles = getBundles();
  const singles = forSale.filter(item => !bundleOf(item.id));
  // Jeder Eintrag: wie viele Teile, welcher Preis
  const priced = [...singles.map(item => [1, asking(item)]), ...bundles.map(bundle => [bundleParts(bundle).length, bundleAsking(bundle)])].filter(([, price]) => price !== null);
  const pieces = sum(priced, ([count]) => count);
  const priceTag = price => (price === null ? '<small>Preis offen</small>' : `<b>${euro(price)}</b>`);
  const added = item => new Date(item.createdAt).toLocaleDateString('sv');
  const idle = items.filter(item => !item.sell && daysSince(item.lastWorn || added(item)) >= IDLE_DAYS);
  const newBundle = items.filter(item => !bundleOf(item.id)).length > 1
    ? `<a class="pill secondary new-bundle" href="#/bundle-teile">${icon('plus')}Bundle erstellen</a>` : '';
  const row = (item, text, end) => `<a class="list-row" href="#/${item.sell ? 'anzeige' : 'teil'}/${encodeURIComponent(item.id)}">
    <span class="photo">${picture(item)}</span>
    <span><strong>${escapeHtml(item.name)}</strong><small>${text}</small></span>${end}</a>`;

  root.innerHTML = `<div class="closet">${head('Verkaufen')}
    ${priced.length ? `
    <div class="hero balance">
      <small>${pieces === 1 ? 'Ein Teil könnte bringen' : `${pieces} Teile könnten bringen`}</small>
      <span class="big">${euro(sum(priced, ([, price]) => price))}</span>
    </div>` : ''}
    ${forSale.length ? `
    <h2 class="section-title">Zum Verkauf</h2>
    <div class="panel">${bundles.map(bundle => {
      const parts = bundleParts(bundle);
      return `<a class="list-row" href="#/bundle/${encodeURIComponent(bundle.id)}">${collage(parts)}
        <span><strong>Bundle: ${bundleName(parts)}</strong><small class="names">${parts.map(item => escapeHtml(item.name)).join(', ')}</small></span>${priceTag(bundleAsking(bundle))}</a>`;
    }).join('')}${singles.map(item => row(item,
      item.price === null ? 'Ohne Kaufpreis' : `Gekauft für ${euro(item.price)}`,
      priceTag(asking(item)))).join('')}</div>
    ${newBundle}
    ${vintedLinks}` : `
    <div class="empty">
      <h2>Nichts zu verkaufen</h2>
      <p>Öffne ein Teil im Schrank und tippe auf „Verkaufen“.</p>
      <a class="pill secondary" href="#/schrank">Zum Schrank</a>
    </div>
    ${newBundle}`}
    ${idle.length ? `<h2 class="section-title">Lange nicht getragen</h2>
    <div class="panel">${idle.map(item => row(item, item.lastWorn ? `Getragen: ${ago(item.lastWorn)}` : 'Noch nicht getragen', icon('next'))).join('')}</div>` : ''}
  </div>`;
}

// ---------- Anzeige ----------

export function listing(root, id) {
  let item = getItem(id);
  if (!item) { go('verkaufen', { replace: true }); return; }
  const start = asking(item) ?? 10;

  root.innerHTML = `
  <header class="topbar">
    <button class="round" id="back" aria-label="Zurück">${icon('back')}</button>
    <h1>Anzeige</h1>
  </header>
  <div class="form">
    <div class="offer">
      <div class="photo">${picture(item)}</div>
      <div><h2>${escapeHtml(item.name)}</h2><p>${[item.size && `Größe ${escapeHtml(item.size)}`, item.lastWorn ? `getragen ${ago(item.lastWorn)}` : '', bundleOf(id) ? 'steckt in einem Bundle' : ''].filter(Boolean).join(' · ')}</p></div>
    </div>
    ${offerForm({ start, cost: item.price, lastStep: 'Nach dem Verkauf hier den Preis eintragen' })}
    <button class="text-button" id="keep">Doch behalten</button>
  </div>
  <div class="bottom-actions">
    <button class="pill secondary" id="sold">${icon('check')}Verkauft</button>
    ${copyAllButton}
  </div>
  <dialog class="sheet" id="sheet" aria-labelledby="sheet-title">
    <form id="sold-form">
      <div class="grip"></div>
      <h2 id="sheet-title">Glückwunsch! Für wie viel?</h2>
      <label class="field" style="margin-top: 18px">Verkaufspreis in Euro<input id="sold-price" inputmode="decimal" required autocomplete="off"></label>
      <p class="error" id="sold-error" role="alert"></p>
      <div class="actions">
        <button type="button" class="pill secondary" id="cancel">Abbrechen</button>
        <button class="pill primary">In die Bilanz</button>
      </div>
    </form>
  </dialog>`;

  // Sofort merken, damit zwei schnelle Änderungen sich nicht überschreiben
  function change(patch) {
    item = { ...item, ...patch };
    attempt(saveItems([item]));
  }
  connectOffer({
    cost: item.price,
    condition: item.condition || 'Sehr gut',
    title: condition => [item.name, item.size && `Größe ${item.size}`, condition].filter(Boolean).join(' · '),
    text: condition => `${item.name}${item.size ? ` in Größe ${item.size}` : ''}, Farbe ${item.color}.\nZustand: ${condition}.\nBei Fragen einfach schreiben. Kombiversand gern möglich.`,
    change
  });

  $('back').onclick = () => back('verkaufen');
  $('sold').onclick = () => { $('sold-price').value = $('range').value; $('sold-error').textContent = ''; openSheet($('sheet')); };
  $('cancel').onclick = () => $('sheet').close();
  $('sold-form').onsubmit = async event => {
    event.preventDefault();
    const price = parseEuro($('sold-price').value);
    if (price === null) { $('sold-error').textContent = 'Bitte eine Zahl eintragen, zum Beispiel 12,50.'; return; }
    const before = item;
    $('sheet').close();
    if (!await attempt(updateItem(item, { sold: { price, date: today() } }))) return;
    go('bilanz', { replace: true });
    showToast(`${before.name} für ${euro(price)} verkauft`, 'Rückgängig', async () => { if (await attempt(saveItems([before]))) refresh(); });
  };
  $('keep').onclick = async () => {
    if (!await attempt(updateItem(item, { sell: false }))) return;
    back('verkaufen');
    showToast(`${item.name} bleibt im Schrank`);
  };
}

// ---------- Bilanz ----------

export function balance(root) {
  const items = getItems();
  const sold = getSold();
  // Ohne Kaufpreis lässt sich kein Gewinn ausrechnen
  const known = sold.filter(item => item.price !== null);
  const earned = sum(known, item => item.sold.price);
  const spent = sum(known, item => item.price);
  const vinted = getVinted();
  const skipped = sold.length - known.length;
  const month = day => new Date(day + 'T12:00').toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });

  root.innerHTML = `<div class="closet">${head('Bilanz')}
    ${sold.length ? `
    <div class="hero balance">
      <small>${earned < spent ? 'Verlust beim Verkaufen' : 'Gewinn beim Verkaufen'}</small>
      <span class="big">${signedEuro(earned - spent)}</span>
      <dl>
        <div><dt>Eingenommen</dt><dd>${euro(earned)}</dd></div>
        <div><dt>Dafür mal bezahlt</dt><dd>${euro(spent)}</dd></div>
      </dl>
      ${skipped ? `<small class="hint">${countText(skipped, 'Teil', 'Teile')} ohne Kaufpreis nicht mitgerechnet</small>` : ''}
    </div>` : ''}
    <dl class="facts">
      <div><dt>Im Schrank</dt><dd>${countText(items.length, 'Teil', 'Teile')}</dd></div>
      <div><dt>Kaufwert</dt><dd>${items.some(item => item.price !== null) ? euro(sum(items, item => item.price ?? 0)) : '–'}</dd></div>
    </dl>
    <div class="panel vinted"><button class="row" id="vinted" aria-haspopup="dialog">
      <span>Vinted-Guthaben<small>${vinted ? `Stand: ${ago(vinted.date)}` : 'Von Hand eintragen'}</small></span>
      ${vinted ? `<b>${euro(vinted.amount)}</b>` : ''}${icon(vinted ? 'edit' : 'plus')}</button></div>
    ${sold.length ? `<h2 class="section-title">Verkauft</h2>
    <div class="panel" id="sold-list">${sold.map(item => `<button class="list-row" data-id="${escapeHtml(item.id)}">
      <span class="photo">${picture(item)}</span>
      <span><strong>${escapeHtml(item.name)}</strong><small>${month(item.sold.date)} · für ${euro(item.sold.price)}</small></span>
      ${item.price === null ? '' : resultBadge(item.sold.price - item.price)}</button>`).join('')}</div>` : `
    <div class="empty"><h2>Noch nichts verkauft</h2><p>Verkaufte Teile und dein Gewinn erscheinen hier.</p></div>`}
  </div>
  <dialog class="sheet" id="sheet" aria-labelledby="sheet-title"></dialog>
  <dialog class="sheet" id="vinted-sheet" aria-labelledby="vinted-title">
    <form id="vinted-form">
      <div class="grip"></div>
      <h2 id="vinted-title">Vinted-Guthaben</h2>
      <p class="muted">Schau in Vinted nach und trag den Betrag hier ein. Er zählt nicht zum Gewinn.</p>
      <label class="field" style="margin-top: 18px">Guthaben in Euro<input id="vinted-amount" inputmode="decimal" autocomplete="off"></label>
      <p class="error" id="vinted-error" role="alert"></p>
      <div class="actions">
        <button type="button" class="pill secondary" id="vinted-cancel">Abbrechen</button>
        <button class="pill primary">Speichern</button>
      </div>
    </form>
  </dialog>`;

  $('vinted').onclick = () => {
    $('vinted-amount').value = vinted ? euro(vinted.amount).replace(/[^\d,]/g, '') : '';
    $('vinted-error').textContent = '';
    openSheet($('vinted-sheet'));
  };
  $('vinted-cancel').onclick = () => $('vinted-sheet').close();
  $('vinted-form').onsubmit = async event => {
    event.preventDefault();
    const text = $('vinted-amount').value.trim();
    const value = parseEuro(text);
    // Leeres Feld entfernt den Eintrag
    if (text && value === null) { $('vinted-error').textContent = 'Bitte eine Zahl eintragen, zum Beispiel 12,50.'; return; }
    $('vinted-sheet').close();
    if (!await attempt(saveVinted(value))) return;
    refresh();
    showToast(value === null ? 'Guthaben entfernt' : 'Guthaben gespeichert');
  };

  if (!sold.length) return;
  $('sold-list').onclick = event => {
    const id = event.target.closest('.list-row')?.dataset.id;
    const item = sold.find(i => i.id === id);
    if (!item) return;
    const undo = async () => { if (await attempt(saveItems([item]))) refresh(); };
    $('sheet').innerHTML = `<div class="grip"></div><h2 id="sheet-title">${escapeHtml(item.name)}</h2>
      <div class="panel">
        <button class="row" id="s-return">${icon('hanger')}<span>Doch nicht verkauft<small>Kommt zurück in den Schrank</small></span></button>
        <button class="row" id="s-delete">${icon('trash')}<span>Eintrag löschen</span></button>
      </div>`;
    openSheet($('sheet'));
    $('s-return').onclick = async () => {
      if (!await attempt(updateItem(item, { sold: null }))) return;
      refresh();
      showToast(`${item.name} liegt wieder im Schrank`, 'Rückgängig', undo);
    };
    $('s-delete').onclick = async () => {
      if (!await attempt(removeItem(id))) return;
      refresh();
      showToast('Eintrag gelöscht', 'Rückgängig', undo);
    };
  };
}
