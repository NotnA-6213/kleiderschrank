// Bausteine für Anzeigen: Preisregler, Zustand, Titel und Text zum Kopieren. Für einzelne Teile und Bundles.
import { CONDITIONS, MEASURES, MEASURES_OF } from './store.js';
import { isAndroid } from './device.js';
import { salePhotoSize, withoutSalePhotos } from './sale-photos.js';
import { isBottom } from './outfit.js';
import { $, chip, escapeHtml, euro, fill, icon, openSheet, parseEuro, resultBadge, showToast } from './ui.js';

export const sum = (list, value) => list.reduce((total, entry) => total + value(entry), 0);
// Wunschpreis, sonst Vorschlag: 80 % vom Kaufpreis. null, wenn beides fehlt
// oder der Kaufpreis nur mit 0 € gerechnet wird.
export const asking = item => item.asking ?? (!item.price ? null : Math.max(1, Math.round(item.price * 0.8)));

// Ist die Vinted-App installiert, kann das Handy sie über diesen Link direkt öffnen, sonst kommt die Webseite.
// Ob sie installiert ist, darf eine Web-App nicht wissen, deshalb gibt es den Store als eigenen Link.
const STORE = isAndroid ? ['Play Store', 'https://play.google.com/store/apps/details?id=fr.vinted'] : ['App Store', 'https://apps.apple.com/de/app/id632064380'];
export const vintedLinks = `<div class="vinted-links">
  <a class="pill secondary" href="https://www.vinted.de/" target="_blank" rel="noopener">${icon('tag')}Vinted öffnen</a>
  <a class="text-button" href="${STORE[1]}" target="_blank" rel="noopener">Noch keine App? Im ${STORE[0]} laden</a>
</div>`;

// start: Preis am Anfang, cost: Kaufpreis oder null, lastStep: letzter Punkt der Anleitung, extra: weitere Felder
export function offerForm({ start, cost, lastStep, extra = '' }) {
  const max = Math.max(20, Math.ceil((cost || 60) * 1.5), Math.ceil(start));
  return `<div class="hero">
      <div class="hero-line">
        <div><small>Dein Preis</small><output class="big" id="price" for="range"></output></div>
        <span id="result"></span>
      </div>
      <input type="range" id="range" aria-label="Preis" min="1" max="${max}" value="${Math.round(start)}">
      <div class="scale"><span>${euro(1)}</span><span>${cost === null ? 'Kaufpreis fehlt' : `Gekauft für ${euro(cost)}`}</span><span>${euro(max)}</span></div>
    </div>
    <section><h3>Zustand</h3><div class="wrap" id="conditions"></div></section>
    ${extra}
    <div class="copy-field">
      <label class="field">Titel<input id="title" autocomplete="off"></label>
      <button data-copy="title" aria-label="Titel kopieren">${icon('copy')}</button>
    </div>
    <div class="copy-field">
      <label class="field">Beschreibung<textarea id="text" rows="9"></textarea></label>
      <button data-copy="text" aria-label="Beschreibung kopieren">${icon('copy')}</button>
    </div>
    <section>
      <h3>So geht’s weiter</h3>
      <ol class="steps numbered" style="margin-top: 0">
        <li>Verkaufsfotos sichern, falls du welche hast</li>
        <li>„Alles kopieren“ und Vinted öffnen</li>
        <li>Gesicherte Fotos auswählen, Titel und Text einfügen</li>
        <li>${lastStep}</li>
      </ol>
      ${vintedLinks}
    </section>`;
}
export const copyAllButton = `<button class="pill primary" id="copy-all">${icon('copy')}Alles kopieren</button>`;

// Verbindet das Formular. title und text bekommen den Zustand, change speichert Preis und Zustand.
export function connectOffer({ cost, condition, title, text, change }) {
  const range = $('range');
  function showPrice() {
    const price = Number(range.value);
    $('price').textContent = euro(price);
    range.setAttribute('aria-valuetext', euro(price));
    $('result').innerHTML = cost === null ? '' : resultBadge(price - cost);
  }
  range.oninput = showPrice;
  range.onchange = () => change({ asking: Number(range.value) });
  showPrice();

  const edited = { title: false, text: false };
  function renderCondition() {
    fill($('conditions'), CONDITIONS.map(name => chip(name, name === condition, () => {
      condition = name;
      change({ condition });
      renderCondition();
    })));
    // Selbst geänderte Texte nicht überschreiben
    if (!edited.title) $('title').value = title(condition.toLowerCase());
    if (!edited.text) $('text').value = text(condition.toLowerCase());
  }
  ['title', 'text'].forEach(field => { $(field).oninput = () => { edited[field] = true; }; });
  renderCondition();

  async function copy(content, message) {
    try { await navigator.clipboard.writeText(content); showToast(message); }
    catch (e) { showToast('Kopieren nicht erlaubt. Text gedrückt halten und kopieren.'); }
  }
  document.querySelectorAll('[data-copy]').forEach(button => {
    button.onclick = () => copy($(button.dataset.copy).value, button.dataset.copy === 'title' ? 'Titel kopiert' : 'Beschreibung kopiert');
  });
  $('copy-all').onclick = () => copy(`${$('title').value}\n\n${$('text').value}\n\nPreis: ${euro(Number(range.value))}`, 'Titel, Text und Preis kopiert');

  // Tauscht die Zeilen mit den Maßen in der Beschreibung aus. Selbst geschriebener Text bleibt dabei stehen.
  return function replaceLines(before, after) {
    const field = $('text');
    if (!edited.text) { field.value = text(condition.toLowerCase()); return; }
    const old = before.split('\n').filter(Boolean);
    const lines = field.value ? field.value.split('\n') : [];
    const found = lines.findIndex(line => old.includes(line));
    const rest = lines.filter(line => !old.includes(line));
    rest.splice(found < 0 ? rest.length : found, 0, ...after.split('\n').filter(Boolean));
    field.value = rest.join('\n');
  };
}

// ---------- Maße ----------

// Wo man misst, null = erklärt sich selbst
const HINTS = {
  chest: 'Achsel zu Achsel', waist: 'Bund von links nach rechts', sleeve: 'Schulternaht bis Ärmelende', inseam: 'Schritt bis Saum', insole: 'Ferse bis Spitze'
};
const hint = (item, key) => (key === 'length' ? `${isBottom(item.category) ? 'Bund' : 'Schulter'} bis Saum` : HINTS[key]);
const knownMeasures = item => MEASURES_OF[item.category].filter(key => item.measures?.[key]);
const centimeters = value => value.toLocaleString('de-DE');
// Kurz für Bundles: "Brustweite 52 cm, Länge 70 cm" oder leer
export const measureText = item => knownMeasures(item).map(key => `${MEASURES[key]} ${centimeters(item.measures[key])} cm`).join(', ');
// Ausführlich für einzelne Teile: jedes Maß in einer eigenen Zeile, dazu wo gemessen wurde
export const measureLines = item => {
  const lines = knownMeasures(item).map(key => `- ${MEASURES[key]}${hint(item, key) ? ` (${hint(item, key)})` : ''}: ${centimeters(item.measures[key])} cm`);
  return lines.length ? [`Maße${['Schuhe', 'Extras'].includes(item.category) ? '' : ', flach gemessen'}:`, ...lines].join('\n') : '';
};

export const measureFields = item => `<section id="measures">
    <h3>Maße in cm, freiwillig</h3>
    <div class="pair">${MEASURES_OF[item.category].map(key => `<label class="field">${MEASURES[key]}<input data-key="${key}" inputmode="decimal" autocomplete="off" maxlength="6" value="${item.measures?.[key] ? centimeters(item.measures[key]) : ''}">${hint(item, key) ? `<small>${hint(item, key)}</small>` : ''}</label>`).join('')}</div>
    <p class="error" id="measure-error" role="alert"></p>
    <p class="lead">${['Schuhe', 'Extras'].includes(item.category) ? '' : 'Leg das Teil dafür flach hin. '}Die Maße kommen von selbst in die Beschreibung.</p>
  </section>`;

// onChange bekommt alle Maße, sobald sich eins ändert. Beim Tippen, weil das iPhone das Ende der Eingabe nicht immer meldet.
export function connectMeasures(item, onChange) {
  const measures = { ...item.measures };
  const inputs = [...$('measures').querySelectorAll('input')];
  const valid = input => /^(\d{1,3}([.,]\d?)?)?$/.test(input.value.trim());
  inputs.forEach(input => {
    input.oninput = () => {
      $('measure-error').textContent = inputs.every(valid) ? '' : 'Bitte nur Zahlen eintragen, zum Beispiel 52 oder 52,5.';
      if (!valid(input)) return;
      const value = parseFloat(input.value.replace(',', '.'));
      if (value) measures[input.dataset.key] = value; else delete measures[input.dataset.key];
      onChange(Object.keys(measures).length ? { ...measures } : null);
    };
  });
}

// ---------- Fehlender Kaufpreis ----------

// Fragt je Teil nach dem Kaufpreis. „Schon lange her“ rechnet mit 0 €, leer lässt den Gewinn offen.
export const costFields = items => items.map(item => `<fieldset class="cost" data-id="${escapeHtml(item.id)}">
    <label class="field">${escapeHtml(item.name)}: Was hat es mal gekostet?<input inputmode="decimal" autocomplete="off" placeholder="Ungefähr reicht" value="${item.price ? String(item.price).replace('.', ',') : ''}"></label>
    <button type="button" class="chip" aria-pressed="${item.price === 0}">Schon lange her, mit 0 € rechnen</button>
  </fieldset>`).join('');

export function connectCosts(root) {
  root.querySelectorAll('.cost').forEach(box => {
    const [input, button] = [box.querySelector('input'), box.querySelector('button')];
    button.onclick = () => {
      const on = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', on);
      if (on) input.value = '';
    };
    input.oninput = () => { if (input.value) button.setAttribute('aria-pressed', false); };
  });
}
// Gibt eine Funktion zurück, die einem Teil seinen eingetragenen Kaufpreis gibt. null, wenn eine Eingabe keine Zahl ist.
export function readCosts(root) {
  const costs = new Map();
  for (const box of root.querySelectorAll('.cost')) {
    const text = box.querySelector('input').value.trim();
    const free = box.querySelector('button').getAttribute('aria-pressed') === 'true';
    const price = free ? 0 : parseEuro(text);
    if (text && price === null) return null;
    costs.set(box.dataset.id, price);
  }
  return item => (costs.has(item.id) ? { ...item, price: costs.get(item.id) } : item);
}
export const NO_NUMBER = 'Bitte eine Zahl eintragen, zum Beispiel 12,50.';

// ---------- Verkauft: Preis eintragen ----------

export const soldButton = `<button class="pill secondary" id="sold">${icon('check')}Verkauft</button>`;
export const soldSheet = parts => `<dialog class="sheet" id="sheet" aria-labelledby="sheet-title">
    <form id="sold-form">
      <div class="grip"></div>
      <h2 id="sheet-title">Glückwunsch! Für wie viel?</h2>
      <label class="field" style="margin-top: 18px">Verkaufspreis in Euro<input id="sold-price" inputmode="decimal" required autocomplete="off"></label>
      ${costFields(parts.filter(item => item.price === null))}
      <div class="panel" id="sold-photos"><label class="row"><span>Verkaufsfotos gleich löschen<small id="sold-photos-size"></small></span>
        <input type="checkbox" role="switch" class="switch" id="drop-photos"></label></div>
      <p class="error" id="sold-error" role="alert"></p>
      <div class="actions">
        <button type="button" class="pill secondary" id="cancel">Abbrechen</button>
        <button class="pill primary">In die Bilanz</button>
      </div>
    </form>
  </dialog>`;

// getParts liefert die Teile mit ihren aktuellen Fotos.
// onSold bekommt den Verkaufspreis und eine Funktion, die fehlende Kaufpreise ergänzt und auf Wunsch die Verkaufsfotos entfernt
export function connectSold(getParts, onSold) {
  const form = $('sold-form');
  connectCosts(form);
  $('sold').onclick = () => {
    const size = salePhotoSize(getParts());
    $('sold-photos').hidden = !size;
    $('sold-photos-size').textContent = `${size}. Geht auch später in der Bilanz, wenn alles geklappt hat.`;
    $('drop-photos').checked = false;
    $('sold-price').value = $('range').value;
    $('sold-error').textContent = '';
    openSheet($('sheet'));
  };
  $('cancel').onclick = () => $('sheet').close();
  form.onsubmit = event => {
    event.preventDefault();
    const price = parseEuro($('sold-price').value);
    const withCost = readCosts(form);
    if (price === null || !withCost) { $('sold-error').textContent = NO_NUMBER; return; }
    $('sheet').close();   // schließt sofort, damit nicht doppelt gespeichert wird
    onSold(price, $('drop-photos').checked ? item => withoutSalePhotos(withCost(item)) : withCost);
  };
}
