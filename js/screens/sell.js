// Verkaufen: Übersicht, Anzeige für ein Teil und Bilanz
import { bundleOf, bundleParts, getBundles, getItem, getItems, getSold, getVinted, removeItems, saveItems, saveVinted, today, updateItem } from '../store.js';
import { $, ago, attempt, countText, daysSince, escapeHtml, euro, icon, openSheet, parseEuro, picture, resultBadge, showToast, signedEuro } from '../ui.js';
import { NO_NUMBER, asking, connectCosts, connectMeasures, connectOffer, connectSold, copyAllButton, costFields, measureFields, measureLines, offerForm, readCosts, soldButton, soldSheet, sum, vintedLinks } from '../offer.js';
import { connectSalePhotos, salePhotoFields, salePhotoSize, withoutSalePhotos } from '../sale-photos.js';
import { bundleAsking, bundleName, collage } from './bundle.js';
import { back, go, refresh } from '../router.js';

const cents = value => Math.round(value * 100) / 100;   // gegen Rundungsreste wie 0,30000000000000004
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
    ${offerForm({ start, cost: item.price, lastStep: 'Nach dem Verkauf hier den Preis eintragen', extra: salePhotoFields() + measureFields(item) })}
    <button class="text-button" id="keep">Doch behalten</button>
  </div>
  <div class="bottom-actions">
    ${soldButton}
    ${copyAllButton}
  </div>
  ${soldSheet([item])}`;

  // Sofort merken, damit zwei schnelle Änderungen sich nicht überschreiben
  function change(patch) {
    item = { ...item, ...patch };
    attempt(saveItems([item]));
  }
  const replaceLines = connectOffer({
    cost: item.price,
    condition: item.condition || 'Sehr gut',
    title: condition => [item.name, item.size && `Größe ${item.size}`, condition].filter(Boolean).join(' · '),
    text: condition => `${item.name}${item.size ? ` in Größe ${item.size}` : ''}, Farbe ${item.color}.\nZustand: ${condition}.\n${measureLines(item) && `${measureLines(item)}\n`}Bei Fragen einfach schreiben. Kombiversand gern möglich.`,
    change
  });
  connectMeasures(item, measures => {
    const before = measureLines(item);
    change({ measures });
    replaceLines(before, measureLines(item));
  });

  connectSalePhotos(() => item, async salePhotos => {
    const before = item.salePhotos;
    item = { ...item, salePhotos };
    const saved = await attempt(saveItems([item]));
    if (!saved) item = { ...item, salePhotos: before };
    return saved;
  });

  $('back').onclick = () => back('verkaufen');
  connectSold(() => [item], async (price, withCost) => {
    const before = item;
    if (!await attempt(updateItem(withCost(item), { sold: { price, date: today() } }))) return;
    go('bilanz', { replace: true });
    showToast(`${before.name} für ${euro(price)} verkauft`, 'Rückgängig', async () => { if (await attempt(saveItems([before]))) refresh(); });
  });
  $('keep').onclick = async () => {
    if (!await attempt(updateItem(item, { sell: false }))) return;
    back('verkaufen');
    showToast(`${item.name} bleibt im Schrank`);
  };
}

// ---------- Bilanz ----------

// Zusammen verkaufte Teile werden ein Eintrag. Fehlt ein Kaufpreis, ist cost null.
function soldEntries() {
  const groups = new Map();
  getSold().forEach(item => {
    const key = item.sold.bundle ?? item.id;
    groups.set(key, [...(groups.get(key) ?? []), item]);
  });
  return [...groups].map(([id, parts]) => ({
    id, parts,
    name: parts.length > 1 ? `Bundle: ${bundleName(parts)}` : parts[0].name,
    date: parts[0].sold.date,
    price: cents(sum(parts, item => item.sold.price)),
    cost: parts.some(item => item.price === null) ? null : cents(sum(parts, item => item.price))
  }));
}

// Zeigt, dass ein Kaufpreis nur mit 0 € gerechnet ist
function zeroNote(parts) {
  const zero = parts.filter(item => item.price === 0).length;
  if (!zero) return '';
  return `<small class="note">Kaufpreis ${zero < parts.length ? `bei ${countText(zero, 'Teil', 'Teilen')} ` : ''}mit 0 € gerechnet</small>`;
}

export function balance(root) {
  const items = getItems();
  const sold = soldEntries();
  // Eingenommen zählt immer alles. Ohne Kaufpreis lässt sich nur kein Gewinn ausrechnen.
  const known = sold.filter(entry => entry.cost !== null);
  const earned = cents(sum(sold, entry => entry.price));
  const spent = cents(sum(known, entry => entry.cost));
  const vinted = getVinted();
  const open = cents(earned - sum(known, entry => entry.price));   // Einnahmen, bei denen ein Kaufpreis fehlt
  const profit = cents(earned - open - spent);
  const hasOpen = known.length < sold.length;
  const month = day => new Date(day + 'T12:00').toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });

  root.innerHTML = `<div class="closet">${head('Bilanz')}
    ${sold.length ? `
    <div class="hero balance">
      ${known.length ? `<small>${profit < 0 ? 'Verlust beim Verkaufen' : 'Gewinn beim Verkaufen'}</small>
      <span class="big">${signedEuro(profit)}</span>
      <dl>
        <div><dt>Eingenommen</dt><dd>${euro(earned)}</dd></div>
        ${hasOpen ? `<div><dt>Davon ohne Kaufpreis</dt><dd>${euro(open)}</dd></div>` : ''}
        <div><dt>Dafür mal bezahlt</dt><dd>${euro(spent)}</dd></div>
      </dl>` : `<small>Eingenommen</small>
      <span class="big">${euro(earned)}</span>`}
      ${hasOpen ? `<small class="hint">${known.length ? 'Verkäufe ohne Kaufpreis zählen nicht zum Gewinn.' : 'Für den Gewinn fehlt noch ein Kaufpreis.'} Tippe unten auf „Gewinn offen“.</small>` : ''}
    </div>` : ''}
    <dl class="facts">
      <div><dt>Im Schrank</dt><dd>${countText(items.length, 'Teil', 'Teile')}</dd></div>
      <div><dt>Kaufwert</dt><dd>${items.some(item => item.price !== null) ? euro(sum(items, item => item.price ?? 0)) : '–'}</dd></div>
    </dl>
    <div class="panel vinted"><button class="row" id="vinted" aria-haspopup="dialog">
      <span>Vinted-Guthaben<small>${vinted ? `Stand: ${ago(vinted.date)}` : 'Von Hand eintragen'}</small></span>
      ${vinted ? `<b>${euro(vinted.amount)}</b>` : ''}${icon(vinted ? 'edit' : 'plus')}</button></div>
    ${sold.length ? `<h2 class="section-title">Verkauft</h2>
    <div class="panel" id="sold-list">${sold.map(entry => `<button class="list-row" data-id="${escapeHtml(entry.id)}">
      ${entry.parts.length > 1 ? collage(entry.parts) : `<span class="photo">${picture(entry.parts[0])}</span>`}
      <span><strong>${escapeHtml(entry.name)}</strong><small>${month(entry.date)} · für ${euro(entry.price)}</small>${zeroNote(entry.parts)}</span>
      ${entry.cost === null ? '<small>Gewinn offen</small>' : resultBadge(cents(entry.price - entry.cost))}</button>`).join('')}</div>` : `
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
    const entry = sold.find(e => e.id === id);
    if (!entry) return;
    const { parts, name } = entry;
    const several = parts.length > 1;
    const missing = parts.filter(item => item.price === null);
    const undo = async () => { if (await attempt(saveItems(parts))) refresh(); };
    $('sheet').innerHTML = `<div class="grip"></div><h2 id="sheet-title">${escapeHtml(name)}</h2>
      ${several ? `<p class="muted">${parts.map(item => escapeHtml(item.name)).join(', ')}</p>` : ''}
      <form id="s-costs" hidden></form>
      <div class="panel">
        ${missing.length ? '' : `<button class="row" id="s-price">${icon('edit')}<span>Kaufpreis ändern</span></button>`}
        <button class="row" id="s-return">${icon('hanger')}<span>Doch nicht verkauft<small>${several ? 'Alle Teile kommen' : 'Kommt'} zurück in den Schrank</small></span></button>
        ${salePhotoSize(parts) ? `<button class="row" id="s-photos">${icon('image')}<span>Verkaufsfotos löschen<small>${salePhotoSize(parts)}</small></span></button>` : ''}
        <button class="row" id="s-delete">${icon('trash')}<span>Eintrag löschen</span></button>
      </div>`;
    const costs = $('s-costs');
    function askCosts(items) {
      costs.innerHTML = `${costFields(items)}<p class="error" role="alert"></p><button class="pill primary wide">Kaufpreis speichern</button>`;
      costs.hidden = false;
      connectCosts(costs);
    }
    if (missing.length) askCosts(missing);
    else $('s-price').onclick = () => { askCosts(parts); $('s-price').remove(); };
    costs.onsubmit = async event => {
      event.preventDefault();
      const error = costs.querySelector('.error');
      const withCost = readCosts(costs);
      if (!withCost) { error.textContent = NO_NUMBER; return; }
      const changed = parts.map(withCost);
      if (changed.every((item, i) => item.price === parts[i].price)) {
        error.textContent = missing.length ? 'Trag einen Betrag ein oder tippe auf „Schon lange her“.' : 'Der Kaufpreis ist unverändert.';
        return;
      }
      $('sheet').close();
      if (!await attempt(saveItems(changed))) return;
      refresh();
      showToast('Kaufpreis gespeichert', 'Rückgängig', undo);
    };
    openSheet($('sheet'));
    $('s-return').onclick = async () => {
      if (!await attempt(saveItems(parts.map(item => ({ ...item, sold: null }))))) return;
      refresh();
      showToast(several ? 'Alle Teile liegen wieder im Schrank' : `${name} liegt wieder im Schrank`, 'Rückgängig', undo);
    };
    if ($('s-photos')) $('s-photos').onclick = async () => {
      $('sheet').close();
      if (!await attempt(saveItems(parts.map(withoutSalePhotos)))) return;
      refresh();
      showToast('Verkaufsfotos gelöscht', 'Rückgängig', undo);
    };
    $('s-delete').onclick = async () => {
      if (!await attempt(removeItems(parts.map(item => item.id)))) return;
      refresh();
      showToast('Eintrag gelöscht', 'Rückgängig', undo);
    };
  };
}
