// Outfits: Teile per Wischen kombinieren, merken, teilen
import { OCCASIONS, getItems, getOutfits, newId, partsOf, removeOutfit, saveItems, saveOutfit, today } from '../store.js';
import { $, attempt, chip, escapeHtml, fill, handOver, icon, openSheet, picture, showToast } from '../ui.js';
import { refresh } from '../router.js';
import { outfitImage } from '../share.js';
import { getWeather, weatherOn } from '../weather.js';

const SLOTS = [
  { key: 'jacket', label: 'Jacke', categories: ['Jacken'], toggle: 'Jacke dazu' },
  { key: 'top', label: 'Oberteil', categories: ['Oberteile', 'Trikots'] },
  { key: 'pants', label: 'Hose', categories: ['Hosen'] },
  { key: 'shoes', label: 'Schuhe', categories: ['Schuhe'] },
  { key: 'extra', label: 'Extra', categories: ['Extras'], toggle: 'Extra dazu' }
];
const slotOf = item => SLOTS.find(slot => slot.categories.includes(item.category));
const smooth = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

// Bleibt beim Wechseln der Screens erhalten
let selected = {};
let added = { jacket: false, extra: false };
let view = 'combine';

// Teile für die Kombination vorwählen, z. B. von der Detailseite
export function combineWith(parts, onlyThese = false) {
  if (onlyThese) added = { jacket: false, extra: false };
  parts.forEach(item => {
    const slot = slotOf(item);
    selected[slot.key] = item.id;
    if (slot.toggle) added[slot.key] = true;
  });
  view = 'combine';
}

export function outfits(root) {
  const items = getItems();
  const optionsOf = slot => items.filter(item => slot.categories.includes(item.category));
  const slots = SLOTS.filter(slot => optionsOf(slot).length);
  const visibleSlots = () => slots.filter(slot => !slot.toggle || added[slot.key]);

  root.innerHTML = `<div class="closet">
    <header class="closet-head">
      <h1>Outfits<span class="sell">.</span></h1>
      <a class="round" href="#/einstellungen" aria-label="Einstellungen">${icon('settings')}</a>
    </header>
    <div class="segmented outfit-tabs" role="radiogroup" aria-label="Ansicht">
      <label><input type="radio" name="view" value="combine"><span>Kombinieren</span></label>
      <label><input type="radio" name="view" value="saved"><span>Gemerkt ${getOutfits().length}</span></label>
    </div>
    <section id="combine">
      ${slots.length > 1 ? `
      <a class="weather" id="weather" href="#/einstellungen">${icon('cloud')}<span id="weather-text">Wetter in den Einstellungen einschalten</span></a>
      <div class="extras" id="extras"></div>
      <div id="slots"></div>
      <div class="outfit-actions">
        <button class="round" id="dice" aria-label="Überrasch mich">${icon('dice')}</button>
        <button class="pill primary" id="save">${icon('heart')}Outfit merken</button>
      </div>` : `
      <div class="empty">
        <h2>Noch zu wenig zum Kombinieren</h2>
        <p>Lies mindestens zwei Teile ein, zum Beispiel ein Oberteil und eine Hose.</p>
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

  function mark(row, slot) {
    [...row.children].forEach(cell => {
      const on = cell.dataset.id === selected[slot.key];
      cell.classList.toggle('on', on);
      cell.setAttribute('aria-pressed', on);
    });
  }
  function scrollToSelected(row, slot, behavior) {
    const cell = [...row.children].find(c => c.dataset.id === selected[slot.key]);
    if (cell) row.scrollTo({ left: cell.offsetLeft - (row.clientWidth - cell.offsetWidth) / 2, behavior });
  }
  const eachRow = work => document.querySelectorAll('.slot').forEach(row => work(row, SLOTS.find(s => s.key === row.dataset.key)));

  function renderSlots() {
    fill($('extras'), slots.filter(slot => slot.toggle).map(slot =>
      chip(slot.toggle, added[slot.key], () => { added[slot.key] = !added[slot.key]; renderSlots(); })));
    $('slots').replaceChildren(...visibleSlots().map(slot => {
      const options = optionsOf(slot);
      if (!options.some(o => o.id === selected[slot.key])) selected[slot.key] = options[0].id;
      const row = document.createElement('div');
      row.className = 'slot';
      row.dataset.key = slot.key;
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', slot.label);
      row.innerHTML = options.map(item => `<button class="photo" data-id="${escapeHtml(item.id)}">${picture(item)}<span class="name">${escapeHtml(item.name)}</span></button>`).join('');
      row.onclick = event => {
        const cell = event.target.closest('.photo');
        if (cell) { selected[slot.key] = cell.dataset.id; mark(row, slot); scrollToSelected(row, slot, smooth()); }
      };
      // Nach dem Wischen zählt das Teil in der Mitte
      let settle;
      row.addEventListener('scroll', () => {
        clearTimeout(settle);
        settle = setTimeout(() => {
          if (!row.clientWidth) return;   // Screen inzwischen verlassen
          const middle = row.scrollLeft + row.clientWidth / 2;
          const distance = cell => Math.abs(cell.offsetLeft + cell.offsetWidth / 2 - middle);
          selected[slot.key] = [...row.children].reduce((a, b) => (distance(b) < distance(a) ? b : a)).dataset.id;
          mark(row, slot);
        }, 120);
      }, { passive: true });
      mark(row, slot);
      return row;
    }));
    eachRow((row, slot) => scrollToSelected(row, slot, 'auto'));
    $('save').disabled = visibleSlots().length < 2;
  }

  async function renderWeather() {
    if (!weatherOn()) return;
    $('weather-text').textContent = 'Wetter wird geladen …';
    const weather = await getWeather();
    const box = $('weather-text');
    if (!box) return;
    box.innerHTML = weather ? `<strong>${weather.title}</strong>${weather.hint}` : 'Wetter gerade nicht verfügbar';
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

  function renderSaved() {
    const saved = getOutfits();
    if (!saved.length) {
      $('saved').innerHTML = `<div class="empty"><h2>Noch nichts gemerkt</h2><p>Stell ein Outfit zusammen und merk es dir.</p></div>`;
      return;
    }
    $('saved-grid').innerHTML = saved.map(outfit => {
      const parts = partsOf(outfit);
      const cells = [0, 1, 2, 3].map(i => `<span class="photo">${parts[i] ? picture(parts[i]) : ''}</span>`).join('');
      return `<button class="saved tile" data-id="${escapeHtml(outfit.id)}">
        <span class="collage">${cells}</span>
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
        try { await handOver(await outfitImage(outfit, parts)); } catch (e) { console.error(e); showToast('Bild konnte nicht erstellt werden'); }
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
    if (name === 'combine' && slots.length > 1) renderSlots();
  }
  document.querySelectorAll('[name="view"]').forEach(input => { input.onchange = () => show(input.value); });

  if (slots.length > 1) {
    $('dice').onclick = () => eachRow((row, slot) => {
      const others = optionsOf(slot).filter(o => o.id !== selected[slot.key]);
      if (others.length) selected[slot.key] = others[Math.floor(Math.random() * others.length)].id;
      mark(row, slot);
      scrollToSelected(row, slot, smooth());
    });
    $('save').onclick = () => { $('outfit-name').value = ''; renderOccasions(); openSheet($('sheet')); };
    renderWeather();
  }
  renderSaved();
  show(view);
}
