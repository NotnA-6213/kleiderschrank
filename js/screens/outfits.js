// Outfits: Teile per Wischen kombinieren, merken, teilen
import { OCCASIONS, getItem, getItems, getOutfits, getTrying, newId, partsOf, removeOutfit, saveItems, saveOutfit, today } from '../store.js';
import { $, attempt, chip, escapeHtml, fill, handOver, icon, openSheet, picture, recall, remember, showToast } from '../ui.js';
import { refresh } from '../router.js';
import { SLOTS, canLayer, figure, optionsFor, place, roll, slotOf } from '../outfit.js';
import { asksForPair, dollFigure, dollProblem, measureDoll } from '../doll.js';
import { measureShapes } from '../shape.js';
import { layerOf } from '../types.js';
import { outfitImage } from '../share.js';
import { getWeather, weatherOn } from '../weather.js';
import { buy, discard, trialText } from './tryon.js';

const smooth = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

// Bleibt beim Wechseln der Screens erhalten
let selected = {};
let added = {};              // dazugenommene Plätze: jacket, under, extra
let locked = new Set();      // festgehaltene Plätze, der Würfel lässt sie in Ruhe
let active = 'top';          // Platz, dessen Alternativen unten stehen
let view = 'combine';
let trial = null;            // Teil aus der Anprobe, um das es gerade geht
const STYLES = { picture: 'Bild', doll: 'Puppe', rows: 'Reihen' };
let style = Object.keys(STYLES).find(name => name === recall('outfit-style')) ?? 'picture';   // Darstellung beim Kombinieren

// Teile für die Kombination vorwählen. onlyThese: ganzes Outfit, sonst ein Teil von der Detailseite
export function combineWith(parts, onlyThese = false) {
  locked = new Set();
  trial = parts.find(item => item.trying)?.id ?? null;
  if (onlyThese) added = {};
  const placed = (onlyThese && place(parts)) || Object.fromEntries(parts.map(item => [slotOf(item).key, item]));
  Object.entries(placed).forEach(([key, item]) => {
    selected[key] = item.id;
    if (SLOTS.find(slot => slot.key === key).optional) added[key] = true;
  });
  if (!onlyThese) {
    [active] = Object.keys(placed);
    if (placed.top && layerOf(placed.top) === 'under') added.under = false;   // ein T-Shirt liegt dann selbst oben
    locked.add(active);                                        // der Würfel sucht passende Teile dazu
  }
  view = 'combine';
}

export function outfits(root) {
  if (trial && !getItem(trial)?.trying) trial = getTrying()[0]?.id ?? null;   // gekauft oder verworfen
  const items = trial ? [...getTrying(), ...getItems()] : getItems();
  const options = key => optionsFor(key, items, added, selected);
  const slots = SLOTS.filter(({ key }) => (key === 'under' ? canLayer(items) : optionsFor(key, items, {}, {}).length));
  const visibleSlots = () => slots.filter(slot => !slot.optional || added[slot.key]);
  const chosen = () => visibleSlots().map(slot => items.find(item => item.id === selected[slot.key]));

  root.innerHTML = `<div class="closet">
    <header class="closet-head">
      <h1>Outfits<span class="sell">.</span></h1>
      <div class="head-actions">
        <a class="try-chip" href="#/anprobe">${icon('bag')}<span>Anprobe</span>${getTrying().length || ''}</a>
        <a class="round" href="#/einstellungen" aria-label="Einstellungen">${icon('settings')}</a>
      </div>
    </header>
    <div class="segmented outfit-tabs" role="radiogroup" aria-label="Ansicht">
      <label><input type="radio" name="view" value="combine"><span>Kombinieren</span></label>
      <label><input type="radio" name="view" value="saved"><span>Gemerkt ${getOutfits().length}</span></label>
    </div>
    <section id="combine">
      ${trial ? `<aside class="trial" aria-label="Anprobe">
        <p id="trial-text"></p>
        <button class="round" id="trial-end" aria-label="Anprobe pausieren">${icon('close')}</button>
        <div><button class="chip" id="trial-buy">${icon('check')}Gekauft</button><button class="chip" id="trial-discard">${icon('trash')}Verwerfen</button></div>
      </aside>` : ''}
      ${slots.length > 1 ? `
      <a class="weather" id="weather" href="#/einstellungen">${icon('cloud')}<span id="weather-text">Wetter in den Einstellungen einschalten</span></a>
      <div class="segmented three" id="styles" role="radiogroup" aria-label="Darstellung">${Object.entries(STYLES).map(([name, label]) =>
        `<label><input type="radio" name="style" value="${name}" ${name === style ? 'checked' : ''}><span>${label}</span></label>`).join('')}</div>
      <div id="as-picture">
      <div class="stage" id="stage-box">
        <div id="stage" role="group" aria-label="Dein Outfit"></div>
        <button class="round" id="dice" aria-label="Überrasch mich">${icon('dice')}</button>
      </div>
      <p class="lead" id="doll-note" role="status" hidden></p>
      <div class="slot-tabs" id="slot-tabs" role="group" aria-label="Platz auswählen"></div>
      <div class="picker-head">
        <p id="picked" aria-live="polite"></p>
        <button class="chip" id="remove">${icon('close')}<span>Weg</span></button>
        <button class="chip" id="lock"></button>
      </div>
      <div id="picker"></div>
      </div>
      <div id="as-rows">
        <div class="slot-tabs" id="extras" role="group" aria-label="Dazunehmen"></div>
        <div id="lanes"></div>
      </div>
      <div class="outfit-actions" id="actions">
        <button class="pill primary wide" id="save">${icon('heart')}Outfit merken</button>
      </div>` : `
      <div class="empty">
        <h2>Noch zu wenig zum Kombinieren</h2>
        <p>Lies mindestens zwei Teile ein, zum Beispiel ein Oberteil und eine Hose oder einen Rock.</p>
        <a class="pill primary" href="#/neu">${icon('plus')}Teil einlesen</a>
      </div>`}
    </section>
    <section id="saved"><div class="grid" id="saved-grid"></div></section>
  </div>
  <dialog class="sheet" id="sheet" aria-labelledby="sheet-title">
    <form id="save-form">
      <div class="grip"></div>
      <h2 id="sheet-title">Outfit merken</h2>
      <label class="field" style="margin-top: 18px">Name<input id="outfit-name" required maxlength="30" autocomplete="off" placeholder="z. B. Schultag"></label>
      <h3>Anlass</h3>
      <div class="wrap" id="occasions"></div>
      <div class="actions">
        <button type="button" class="pill secondary" id="cancel">Abbrechen</button>
        <button class="pill primary">Merken</button>
      </div>
    </form>
  </dialog>
  <dialog class="sheet" id="outfit-sheet" aria-labelledby="outfit-title"></dialog>`;

  // ---------- Kombinieren ----------

  // Sorgt dafür, dass auf jedem Platz ein Teil liegt, das es noch gibt und das dort passt
  function tidy() {
    if (added.under && !canLayer(items)) added.under = false;
    if (!visibleSlots().length) added[slots[0].key] = true;   // z. B. nur Jacken und Extras im Schrank
    visibleSlots().forEach(({ key }) => {
      const possible = options(key);
      if (!possible.some(item => item.id === selected[key])) { selected[key] = possible[0].id; locked.delete(key); }
    });
    locked.forEach(key => { if (!visibleSlots().some(slot => slot.key === key)) locked.delete(key); });
    if (!visibleSlots().some(slot => slot.key === active)) active = visibleSlots()[0].key;
  }

  let turn = 0;   // zählt mit, damit beim schnellen Wischen nur das letzte Outfit gezeichnet wird
  async function renderFigure() {
    const now = ++turn, parts = chosen(), stage = $('stage'), note = $('doll-note');
    let problem = '';
    if (style === 'doll') {
      await measureDoll(parts);
      if (now !== turn || !stage.isConnected) return;
      problem = dollProblem(parts);
    }
    const doll = style === 'doll' && !problem;
    stage.innerHTML = (doll ? dollFigure : figure)(parts, 'button', key => `data-key="${key}" aria-pressed="${key === active}"`);
    stage.querySelectorAll('img').forEach(image => { image.decoding = 'sync'; });   // sonst flackert es beim Wischen
    const shoes = doll && asksForPair(parts);
    note.hidden = !problem && !shoes;
    note.innerHTML = shoes ? `Zeigt „${escapeHtml(shoes.name)}“ einen Schuh oder ein Paar? <a href="#/bearbeiten/${encodeURIComponent(shoes.id)}">Angeben</a>` : escapeHtml(problem);
  }
  // Wischt man zu einem anderen Teil aus der Anprobe, geht es um dieses
  function renderTrial() {
    if (!trial) return;
    const shown = visibleSlots().map(slot => selected[slot.key]);
    if (!shown.includes(trial)) trial = items.find(item => item.trying && shown.includes(item.id))?.id ?? trial;
    $('trial-text').innerHTML = `<strong>Anprobe</strong>${trialText(getItem(trial))}`;
  }
  function renderStage() {
    renderTrial();
    renderFigure();
    const item = items.find(entry => entry.id === selected[active]);
    $('picked').innerHTML = `<strong>${escapeHtml(item.name)}</strong>${SLOTS.find(slot => slot.key === active).label}`;
    const isLocked = locked.has(active);
    $('lock').innerHTML = `${icon(isLocked ? 'lock' : 'unlock')}<span>Festhalten</span>`;
    $('lock').setAttribute('aria-pressed', isLocked);
    $('remove').hidden = !SLOTS.find(slot => slot.key === active).optional;
  }

  function renderTabs() {
    fill($('slot-tabs'), slots.map(slot => {
      const on = !slot.optional || added[slot.key];
      const button = chip(slot.label, on && slot.key === active, () => (on ? activate(slot.key) : add(slot.key)), on ? '' : icon('plus'));
      if (locked.has(slot.key)) button.insertAdjacentHTML('beforeend', `${icon('lock')}<span class="visually-hidden">festgehalten</span>`);
      return button;
    }));
    // Gewählten Platz in die Mitte holen
    const box = $('slot-tabs'), chosenTab = box.querySelector('[aria-pressed="true"]').getBoundingClientRect();
    box.scrollLeft += chosenTab.left + chosenTab.width / 2 - box.getBoundingClientRect().left - box.clientWidth / 2;
  }

  // Reihe zum Wischen durch alle Teile eines Platzes. Das Teil in der Mitte zählt.
  function swipeRow(key, changed) {
    const row = document.createElement('div');
    row.className = 'slot';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', SLOTS.find(slot => slot.key === key).label);
    row.innerHTML = options(key).map(item => `<button class="photo" data-id="${escapeHtml(item.id)}">${picture(item)}<span class="name">${escapeHtml(item.name)}</span></button>`).join('');
    const mark = () => [...row.children].forEach(cell => {
      const on = cell.dataset.id === selected[key];
      cell.classList.toggle('on', on);
      cell.setAttribute('aria-pressed', on);
    });
    const center = how => {
      const cell = [...row.children].find(c => c.dataset.id === selected[key]);
      if (cell) row.scrollTo({ left: cell.offsetLeft - (row.clientWidth - cell.offsetWidth) / 2, behavior: how });
    };
    const choose = id => {
      if (id === selected[key]) return;
      selected[key] = id;
      tidy();   // dasselbe Shirt kann nicht zugleich drunter und drüber liegen
      mark();
      changed();
    };
    row.onclick = event => {
      const cell = event.target.closest('.photo');
      if (cell) { choose(cell.dataset.id); center(smooth()); }
    };
    let settle;
    row.addEventListener('scroll', () => {
      clearTimeout(settle);
      settle = setTimeout(() => {
        if (!row.isConnected || !row.clientWidth) return;   // inzwischen anderer Platz oder Screen
        const middle = row.scrollLeft + row.clientWidth / 2;
        const distance = cell => Math.abs(cell.offsetLeft + cell.offsetWidth / 2 - middle);
        choose([...row.children].reduce((a, b) => (distance(b) < distance(a) ? b : a)).dataset.id);
      }, 120);
    }, { passive: true });
    mark();
    return { row, center };
  }
  // Erst einhängen, dann ausrichten: vorher hat die Reihe keine Breite
  function renderPicker() {
    const { row, center } = swipeRow(active, renderStage);
    $('picker').replaceChildren(row);
    center('auto');
  }

  // ---------- Darstellung als Reihen: alle Plätze untereinander ----------

  function lane(key) {
    const { row, center } = swipeRow(key, () => {
      renderTrial();
      const under = $('lanes').querySelector('[data-key="under"]');
      if (key !== 'top' || !under) return;
      const fresh = lane('under');   // das Shirt von oben steht drunter nicht zur Wahl
      under.replaceWith(fresh.box);
      fresh.center('auto');
    });
    const box = document.createElement('div');
    box.className = 'lane';
    box.dataset.key = key;
    const lock = document.createElement('button');
    lock.className = 'round';
    const showLock = () => {
      lock.innerHTML = icon(locked.has(key) ? 'lock' : 'unlock');
      lock.setAttribute('aria-pressed', locked.has(key));
    };
    lock.setAttribute('aria-label', `${SLOTS.find(slot => slot.key === key).label} festhalten`);
    lock.onclick = () => { if (!locked.delete(key)) locked.add(key); showLock(); };
    showLock();
    box.append(row, lock);
    return { box, center };
  }
  function renderLanes() {
    renderTrial();
    fill($('extras'), slots.filter(slot => slot.optional).map(({ key, label }) =>
      chip(label, Boolean(added[key]), () => { if (added[key]) { added[key] = false; renderCombine(); } else add(key); }, added[key] ? '' : icon('plus'))));
    const lanes = visibleSlots().map(slot => lane(slot.key));
    $('lanes').replaceChildren(...lanes.map(entry => entry.box));
    lanes.forEach(entry => entry.center('auto'));
  }

  function renderCombine() {
    tidy();
    const rows = style === 'rows';
    $('as-picture').hidden = rows;
    $('as-rows').hidden = !rows;
    // Den Würfel gibt es nur einmal: im Bild unten links, bei den Reihen neben „Outfit merken“
    if (rows) $('actions').prepend($('dice'));
    else $('stage-box').append($('dice'));   // nach dem Bild, sonst liegt er dahinter
    $('actions').classList.toggle('with-dice', rows);
    $('save').disabled = visibleSlots().length < 2;
    if (rows) renderLanes();
    else { renderStage(); renderTabs(); renderPicker(); }
  }
  function activate(key) { active = key; renderCombine(); }
  function add(key) {
    const top = items.find(item => item.id === selected.top);
    added[key] = true;
    // Lag bisher ein T-Shirt oben, rutscht es nach drunter
    if (key === 'under' && top && layerOf(top) === 'under') {
      selected.under = top.id;
      selected.top = options('top').find(item => item.id !== top.id)?.id;
      locked.delete('top');
    }
    activate(key);
  }

  async function renderWeather() {
    if (!weatherOn()) return null;
    $('weather-text').textContent = 'Wetter wird geladen …';
    const weather = await getWeather();
    const box = $('weather-text');
    if (!box) return weather;
    box.innerHTML = weather ? `<strong>${weather.title}</strong>${weather.hint}` : 'Wetter gerade nicht verfügbar';
    return weather;
  }

  let occasion = OCCASIONS[0];
  function renderOccasions() {
    fill($('occasions'), OCCASIONS.map(name => chip(name, name === occasion, () => { occasion = name; renderOccasions(); })));
  }
  $('cancel').onclick = () => $('sheet').close();
  $('save-form').onsubmit = async event => {
    event.preventDefault();
    const name = $('outfit-name').value.trim();
    if (!name) return;
    $('sheet').close();   // schließt sofort, damit nicht doppelt gespeichert wird
    const outfit = { id: newId(), name, occasion, favorite: false, createdAt: Date.now(), itemIds: visibleSlots().map(slot => selected[slot.key]) };
    if (!await attempt(saveOutfit(outfit))) return;
    refresh();
    showToast(`„${name}“ gemerkt`, 'Ansehen', () => { view = 'saved'; location.hash === '#/outfits' ? refresh() : location.hash = '#/outfits'; });
  };

  // ---------- Gemerkte Outfits ----------

  // Wie beim Kombinieren gewählt: an der Puppe oder flach. Was die Puppe nicht anziehen kann, bleibt flach.
  async function renderSaved() {
    const saved = getOutfits(), box = $('saved-grid');
    if (style === 'doll' && box) {
      await measureDoll(saved.flatMap(partsOf));
      if (!box.isConnected) return;
    }
    if (!saved.length) {
      $('saved').innerHTML = `<div class="empty"><h2>Noch nichts gemerkt</h2><p>Stell ein Outfit zusammen und merk es dir.</p></div>`;
      return;
    }
    $('saved-grid').innerHTML = saved.map(outfit => {
      const parts = partsOf(outfit);
      return `<button class="saved tile" data-id="${escapeHtml(outfit.id)}">
        ${style === 'doll' && !dollProblem(parts) ? dollFigure(parts) : figure(parts)}
        <span class="caption"><span>${escapeHtml(outfit.name)}<small>${escapeHtml(outfit.occasion)}</small></span>${outfit.favorite ? `<span class="favorite">${icon('heart')}<span class="visually-hidden">Favorit</span></span>` : ''}</span>
      </button>`;
    }).join('');
    $('saved-grid').onclick = event => {
      const tile = event.target.closest('.saved');
      if (tile) showOutfit(getOutfits().find(o => o.id === tile.dataset.id));
    };
  }

  function showOutfit(outfit) {
    const parts = partsOf(outfit);
    const missing = outfit.itemIds.length - parts.length;
    const names = parts.map(item => escapeHtml(item.name)).join(', ') || 'Alle Teile sind verkauft oder gelöscht';
    const sheet = $('outfit-sheet');
    const row = (id, symbol, label) => `<button class="row" id="${id}">${icon(symbol)}<span>${label}</span></button>`;
    sheet.innerHTML = `<div class="grip"></div>
      <h2 id="outfit-title">${escapeHtml(outfit.name)}</h2>
      <p class="muted">${names}${parts.length && missing ? `. ${missing === 1 ? 'Ein Teil fehlt' : `${missing} Teile fehlen`} inzwischen.` : ''}</p>
      <div class="panel">
        ${parts.length ? row('o-wear', 'check', 'Heute getragen') + row('o-combine', 'outfits', 'Damit kombinieren') + row('o-share', 'share', 'Als Bild teilen') : ''}
        ${row('o-favorite', 'heart', outfit.favorite ? 'Kein Favorit mehr' : 'Zu den Favoriten')}
        ${row('o-delete', 'trash', 'Outfit löschen')}
      </div>`;
    openSheet(sheet);
    if (parts.length) {
      $('o-wear').onclick = async () => {
        sheet.close();
        if (await attempt(saveItems(parts.map(item => ({ ...item, lastWorn: today() }))))) {
          showToast('Heute getragen, gemerkt', 'Rückgängig', () => attempt(saveItems(parts)));
        }
      };
      $('o-combine').onclick = () => { combineWith(parts, true); refresh(); scrollTo(0, 0); };
      $('o-share').onclick = async () => {
        sheet.close();
        try { await handOver(await outfitImage(outfit, parts, style === 'doll')); } catch (e) { console.error(e); showToast('Bild konnte nicht erstellt werden'); }
      };
    }
    $('o-favorite').onclick = async () => { if (await attempt(saveOutfit({ ...outfit, favorite: !outfit.favorite }))) refresh(); };
    $('o-delete').onclick = async () => {
      if (!await attempt(removeOutfit(outfit.id))) return;
      refresh();
      showToast('Outfit gelöscht', 'Rückgängig', async () => { if (await attempt(saveOutfit(outfit))) refresh(); });
    };
  }

  function show(name) {
    view = name;
    document.querySelector(`[name="view"][value="${name}"]`).checked = true;
    $('combine').hidden = name !== 'combine';
    $('saved').hidden = name !== 'saved';
    if (name === 'saved') renderSaved();   // die Darstellung kann inzwischen gewechselt haben
    else if (slots.length > 1) renderCombine();
  }
  document.querySelectorAll('[name="view"]').forEach(input => { input.onchange = () => show(input.value); });

  if (slots.length > 1) {
    let weather = null;
    renderWeather().then(now => { weather = now && !now.old ? now : null; });
    $('stage').onclick = event => {
      const piece = event.target.closest('.piece');
      if (piece) activate(piece.dataset.key);
    };
    $('styles').onchange = event => {
      style = event.target.value;
      remember('outfit-style', style);
      renderCombine();
    };
    $('lock').onclick = () => {
      if (!locked.delete(active)) locked.add(active);
      renderStage();
      renderTabs();
    };
    $('remove').onclick = () => { added[active] = false; active = 'top'; renderCombine(); };
    $('dice').onclick = () => {
      if (visibleSlots().every(slot => locked.has(slot.key))) { showToast('Alles ist festgehalten. Lass erst ein Teil los.'); return; }
      ({ added, selected } = roll({ items, added, selected, locked, weather }));
      renderCombine();
    };
    $('save').onclick = () => {
      if (chosen().some(item => item.trying)) { showToast('Merken geht, sobald du das Teil gekauft hast'); return; }
      $('outfit-name').value = ''; renderOccasions(); openSheet($('sheet'));
    };
  }
  if (trial) {
    $('trial-text').innerHTML = `<strong>Anprobe</strong>${trialText(getItem(trial))}`;
    $('trial-buy').onclick = () => buy(getItem(trial));
    $('trial-discard').onclick = () => discard(getItem(trial));
    $('trial-end').onclick = () => { trial = null; refresh(); showToast('Anprobe pausiert. Oben auf „Anprobe“ geht es weiter'); };
  }
  show(view);
  // Meist schon beim Start der App gemessen, sonst rückt das Bild kurz danach zurecht
  const saved = $('saved');
  measureShapes(items).then(added => {
    if (!added || !saved.isConnected) return;
    if (view === 'saved') renderSaved();
    if (slots.length > 1 && view === 'combine' && style !== 'rows') renderStage();
  });
}
