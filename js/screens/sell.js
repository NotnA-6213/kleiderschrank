// Verkaufen: Übersicht, Anzeige für ein Teil und Bilanz
import { CONDITIONS, getItem, getItems, getSold, getVinted, removeItem, saveItems, saveVinted, today, updateItem } from '../store.js';
import { $, ago, attempt, chip, countText, daysSince, escapeHtml, euro, fill, icon, openSheet, parseEuro, picture, resultBadge, showToast, signedEuro } from '../ui.js';
import { back, go, refresh } from '../router.js';

const IDLE_DAYS = 60;   // ab dann gilt ein Teil als lange nicht getragen
const asking = item => item.asking ?? (item.price === null ? null : Math.max(1, Math.round(item.price * 0.8)));
const sum = (list, value) => list.reduce((total, item) => total + value(item), 0);
const head = title => `<header class="closet-head"><h1>${title}<span class="sell">.</span></h1>
  <a class="round" href="#/einstellungen" aria-label="Einstellungen">${icon('settings')}</a></header>`;

// Ist die Vinted-App installiert, kann das iPhone sie über diesen Link direkt öffnen, sonst kommt die Webseite.
// Ob sie installiert ist, darf eine Web-App nicht wissen, deshalb gibt es den App Store als eigenen Link.
const vintedLinks = `<div class="vinted-links">
  <a class="pill secondary" href="https://www.vinted.de/" target="_blank" rel="noopener">${icon('tag')}Vinted öffnen</a>
  <a class="text-button" href="https://apps.apple.com/de/app/id632064380" target="_blank" rel="noopener">Noch keine App? Im App Store laden</a>
</div>`;

// ---------- Übersicht ----------

export function sell(root) {
  const items = getItems();
  const forSale = items.filter(item => item.sell);
  const priced = forSale.filter(item => asking(item) !== null);
  const added = item => new Date(item.createdAt).toLocaleDateString('sv');
  const idle = items.filter(item => !item.sell && daysSince(item.lastWorn || added(item)) >= IDLE_DAYS);
  const row = (item, text, end) => `<a class="list-row" href="#/${item.sell ? 'anzeige' : 'teil'}/${encodeURIComponent(item.id)}">
    <span class="photo">${picture(item)}</span>
    <span><strong>${escapeHtml(item.name)}</strong><small>${text}</small></span>${end}</a>`;

  root.innerHTML = `<div class="closet">${head('Verkaufen')}
    ${priced.length ? `
    <div class="hero balance">
      <small>${priced.length === 1 ? 'Ein Teil könnte bringen' : `${priced.length} Teile könnten bringen`}</small>
      <span class="big">${euro(sum(priced, asking))}</span>
    </div>` : ''}
    ${forSale.length ? `
    <h2 class="section-title">Zum Verkauf</h2>
    <div class="panel">${forSale.map(item => row(item,
      item.price === null ? 'Ohne Kaufpreis' : `Gekauft für ${euro(item.price)}`,
      asking(item) === null ? '<small>Preis offen</small>' : `<b>${euro(asking(item))}</b>`)).join('')}</div>
    ${vintedLinks}` : `
    <div class="empty">
      <h2>Nichts zu verkaufen</h2>
      <p>Öffne ein Teil im Schrank und tippe auf „Verkaufen“.</p>
      <a class="pill secondary" href="#/schrank">Zum Schrank</a>
    </div>`}
    ${idle.length ? `<h2 class="section-title">Lange nicht getragen</h2>
    <div class="panel">${idle.map(item => row(item, item.lastWorn ? `Getragen: ${ago(item.lastWorn)}` : 'Noch nicht getragen', icon('next'))).join('')}</div>` : ''}
  </div>`;
}

// ---------- Anzeige ----------

export function listing(root, id) {
  let item = getItem(id);
  if (!item) { go('verkaufen', { replace: true }); return; }
  const start = asking(item) ?? 10;
  const max = Math.max(20, Math.ceil((item.price ?? 60) * 1.5), Math.ceil(start));

  root.innerHTML = `
  <header class="topbar">
    <button class="round" id="back" aria-label="Zurück">${icon('back')}</button>
    <h1>Anzeige</h1>
  </header>
  <div class="form">
    <div class="offer">
      <div class="photo">${picture(item)}</div>
      <div><h2>${escapeHtml(item.name)}</h2><p>${[item.size && `Größe ${escapeHtml(item.size)}`, item.lastWorn ? `getragen ${ago(item.lastWorn)}` : ''].filter(Boolean).join(' · ')}</p></div>
    </div>
    <div class="hero">
      <div class="hero-line">
        <div><small>Dein Preis</small><output class="big" id="price" for="range"></output></div>
        <span id="result"></span>
      </div>
      <input type="range" id="range" aria-label="Preis" min="1" max="${max}" value="${Math.round(start)}">
      <div class="scale"><span>${euro(1)}</span><span>${item.price === null ? 'Kaufpreis fehlt' : `Gekauft für ${euro(item.price)}`}</span><span>${euro(max)}</span></div>
    </div>
    <section><h3>Zustand</h3><div class="wrap" id="conditions"></div></section>
    <div class="copy-field">
      <label class="field">Titel<input id="title" autocomplete="off"></label>
      <button data-copy="title" aria-label="Titel kopieren">${icon('copy')}</button>
    </div>
    <div class="copy-field">
      <label class="field">Beschreibung<textarea id="text" rows="5"></textarea></label>
      <button data-copy="text" aria-label="Beschreibung kopieren">${icon('copy')}</button>
    </div>
    <section>
      <h3>So geht’s weiter</h3>
      <ol class="steps numbered" style="margin-top: 0">
        <li>„Alles kopieren“ und Vinted öffnen</li>
        <li>Fotos auswählen, Titel und Text einfügen</li>
        <li>Nach dem Verkauf hier den Preis eintragen</li>
      </ol>
      ${vintedLinks}
    </section>
    <button class="text-button" id="keep">Doch behalten</button>
  </div>
  <div class="bottom-actions">
    <button class="pill secondary" id="sold">${icon('check')}Verkauft</button>
    <button class="pill primary" id="copy-all">${icon('copy')}Alles kopieren</button>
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
  const range = $('range');
  function showPrice() {
    const price = Number(range.value);
    $('price').textContent = euro(price);
    range.setAttribute('aria-valuetext', euro(price));
    $('result').innerHTML = item.price === null ? '' : resultBadge(price - item.price);
  }
  range.oninput = showPrice;
  range.onchange = () => change({ asking: Number(range.value) });
  showPrice();

  let condition = item.condition || 'Sehr gut';
  const edited = { title: false, text: false };
  function renderCondition() {
    fill($('conditions'), CONDITIONS.map(name => chip(name, name === condition, () => {
      condition = name;
      change({ condition });
      renderCondition();
    })));
    // Selbst geänderte Texte nicht überschreiben
    if (!edited.title) $('title').value = [item.name, item.size && `Größe ${item.size}`, condition.toLowerCase()].filter(Boolean).join(' · ');
    if (!edited.text) $('text').value = `${item.name}${item.size ? ` in Größe ${item.size}` : ''}, Farbe ${item.color}.\nZustand: ${condition.toLowerCase()}.\nBei Fragen einfach schreiben. Kombiversand gern möglich.`;
  }
  ['title', 'text'].forEach(field => { $(field).oninput = () => { edited[field] = true; }; });
  renderCondition();

  async function copy(text, message) {
    try { await navigator.clipboard.writeText(text); showToast(message); }
    catch (e) { showToast('Kopieren nicht erlaubt. Text gedrückt halten und kopieren.'); }
  }
  document.querySelectorAll('[data-copy]').forEach(button => {
    button.onclick = () => copy($(button.dataset.copy).value, button.dataset.copy === 'title' ? 'Titel kopiert' : 'Beschreibung kopiert');
  });
  $('copy-all').onclick = () => copy(`${$('title').value}\n\n${$('text').value}\n\nPreis: ${euro(Number(range.value))}`, 'Titel, Text und Preis kopiert');

  $('back').onclick = () => back('verkaufen');
  $('sold').onclick = () => { $('sold-price').value = range.value; $('sold-error').textContent = ''; openSheet($('sheet')); };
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
