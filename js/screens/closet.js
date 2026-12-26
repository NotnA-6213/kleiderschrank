// Schrank: alle Teile mit Suche, Kategorien und Filtern
import { COLORS, getItems, hasExamples } from '../store.js';
import { backupDue, snoozeBackup, unsavedItems } from '../reminder.js';
import { inBrowser, isAndroid } from '../device.js';
import { getWeather } from '../weather.js';
import { ALL_YEAR, SEASONS, fitsSeason, seasonText } from '../seasons.js';
import { needsSorting, typesOf } from '../types.js';
import { $, chip, countText, escapeHtml, fill, icon, openSheet, picture, recall, remember, showToast, swatch } from '../ui.js';

const EMPTY = () => ({ category: 'Alle', type: null, query: '', color: [], season: [], sell: [] });
let state = EMPTY();
let lastId = null;            // zuletzt angetipptes Teil, dessen Foto in die Detailseite wächst
let installClosed = false;
let examplesClosed = false;

export const resetFilters = () => { state = EMPTY(); };
const FAVORITES = 'Favoriten';   // steht bei den Kategorien, sobald es Lieblingsteile gibt
const inCategory = (item, name) => name === 'Alle' || (name === FAVORITES ? item.favorite : item.category === name);
const sellLabel = item => (item.sell ? 'Zu verkaufen' : 'Behalten');

function matches(item) {
  const text = [item.name, item.category, item.type, item.color, item.size, seasonText(item)].join(' ').toLowerCase();
  return inCategory(item, state.category) && (!state.type || item.type === state.type)
    && state.query.toLowerCase().split(/\s+/).every(word => text.includes(word))
    && (!state.color.length || state.color.includes(item.color))
    && (!state.season.length || state.season.some(name => fitsSeason(item, name)))
    && (!state.sell.length || state.sell.includes(sellLabel(item)));
}

export function closet(root) {
  const items = getItems();
  // Höchstens ein Hinweis auf einmal, der wichtigste zuerst
  // iPhone: Safari und Symbol haben getrennte Speicher, deshalb zuerst und bei jedem Start.
  // Android: gemeinsamer Speicher, da ist das Symbol nur bequemer. Einmal geschlossen, bleibt der Hinweis weg.
  const installFirst = !isAndroid && inBrowser() && !installClosed;
  const showBackup = !installFirst && backupDue();
  const showInstall = installFirst || (isAndroid && !showBackup && inBrowser() && !recall('install-closed', false));
  const unsorted = items.filter(needsSorting).length;
  const showSort = !showInstall && !showBackup && unsorted > 0 && !recall('sort-closed', false);
  const unsaved = unsavedItems().length;
  root.innerHTML = `<div class="closet">
    <header class="closet-head">
      <div>
        <p>${new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h1>Schrank<span class="sell">.</span></h1>
      </div>
      <div class="head-actions">
        <a class="weather-chip" id="weather-chip" href="#/outfits" hidden></a>
        <a class="round" href="#/einstellungen" aria-label="Einstellungen">${icon('settings')}</a>
      </div>
    </header>
    <aside class="install" id="install" ${showInstall ? '' : 'hidden'}>
      <a href="#/anleitung">${icon('addScreen')}<span>${isAndroid ? '<strong>Als App installieren</strong>Startet dann über ein Symbol. So geht’s' : '<strong>Erst zum Home-Bildschirm</strong>Dann Kleidung einlesen. So geht’s'}</span></a>
      <button id="install-close" aria-label="Hinweis schließen">${icon('close')}</button>
    </aside>
    <aside class="install" id="backup-hint" ${showBackup ? '' : 'hidden'}>
      <a href="#/einstellungen">${icon('save')}<span><strong>Zeit für eine Sicherung</strong>${unsaved === 1 ? '1 neues Teil ist' : `${unsaved} neue Teile sind`} noch nicht gesichert</span></a>
      <button id="backup-later" aria-label="Später erinnern">${icon('close')}</button>
    </aside>
    <aside class="install" id="sort-hint" ${showSort ? '' : 'hidden'}>
      <a href="#/sortieren">${icon('hanger')}<span><strong>Oberteile sortieren</strong>Neu: Shirts und Pullis. Bei ${unsorted === 1 ? '1 Teil' : `${unsorted} Teilen`} fehlt die Art</span></a>
      <button id="sort-close" aria-label="Hinweis schließen">${icon('close')}</button>
    </aside>
    <aside class="install" id="examples" ${hasExamples() && !showInstall && !showBackup && !showSort && !examplesClosed ? '' : 'hidden'}>
      <a href="#/einstellungen">${icon('hanger')}<span><strong>Beispiele zum Ausprobieren</strong>Alle löschen in den Einstellungen</span></a>
      <button id="examples-close" aria-label="Hinweis schließen">${icon('close')}</button>
    </aside>
    ${items.length ? `
    <div class="search">
      <label>${icon('search')}<span class="visually-hidden">Suchen</span>
        <input type="search" id="query" placeholder="Name, Farbe, Größe" autocomplete="off" enterkeyhint="search"></label>
      <button class="round filter-button" id="open-filter" aria-haspopup="dialog">${icon('filter')}<b id="filter-count" hidden></b></button>
    </div>
    <div class="chips" id="categories" role="group" aria-label="Kategorie"></div>
    <div class="chips types" id="types" role="group" aria-label="Art" hidden></div>
    <div class="active-filters" id="active-filters" role="group" aria-label="Aktive Filter" hidden></div>
    <p class="visually-hidden" id="result" aria-live="polite"></p>
    <div class="grid" id="grid"></div>
    <div class="empty" id="empty" hidden>
      <h2>Nichts gefunden</h2>
      <p>Kein Teil passt zu Suche und Filtern.</p>
      <button class="pill secondary" id="reset-all">Alles zurücksetzen</button>
    </div>` : `
    <div class="empty">
      <h2>Noch nichts drin</h2>
      <p>Fotografier dein erstes Teil und leg es in den Schrank.</p>
      <a class="pill primary" href="#/neu">${icon('camera')}Erstes Teil einlesen</a>
    </div>`}
  </div>
  <dialog class="sheet" id="sheet" aria-labelledby="sheet-title">
    <div class="grip"></div>
    <h2 id="sheet-title">Filter</h2>
    <h3>Farbe</h3><div class="wrap" id="filter-color"></div>
    <h3>Jahreszeit</h3><div class="wrap" id="filter-season"></div>
    <h3>Status</h3><div class="wrap" id="filter-sell"></div>
    <div class="actions">
      <button class="pill secondary" id="reset-filter">Zurücksetzen</button>
      <button class="pill primary" id="apply"></button>
    </div>
  </dialog>`;

  // Nur zeigen, wenn das Wetter eingeschaltet und aktuell ist
  const weatherChip = $('weather-chip');
  getWeather().then(weather => {
    if (!weather || weather.old) return;
    weatherChip.innerHTML = `${icon(weather.symbol)}${weather.degrees}°`;
    weatherChip.setAttribute('aria-label', `Wetter: ${weather.title}. Zu den Outfits`);
    weatherChip.hidden = false;
  });

  $('install-close').onclick = () => { installClosed = true; if (isAndroid) remember('install-closed', true); $('install').hidden = true; };
  $('backup-later').onclick = () => { snoozeBackup(); $('backup-hint').hidden = true; showToast('Erinnerung kommt in einer Woche wieder'); };
  $('sort-close').onclick = () => { remember('sort-closed', true); $('sort-hint').hidden = true; showToast('Findest du später in den Einstellungen'); };
  $('examples-close').onclick = () => { examplesClosed = true; $('examples').hidden = true; };
  if (!items.length) return;
  // Kategorie kann nach dem Löschen oder Verkaufen leer sein
  if (!items.some(item => inCategory(item, state.category))) state.category = 'Alle';
  if (!items.some(item => inCategory(item, state.category) && item.type === state.type)) state.type = null;

  function toggle(key, value) {
    state[key] = state[key].includes(value) ? state[key].filter(v => v !== value) : [...state[key], value];
    render();
  }

  function render() {
    const shown = items.filter(matches);

    fill($('categories'), ['Alle', ...(items.some(i => i.favorite) ? [FAVORITES] : []), ...new Set(items.map(i => i.category))].map(name => {
      const count = items.filter(i => inCategory(i, name)).length;
      const button = chip(name, name === state.category, () => { state.category = name; state.type = null; render(); }, name === FAVORITES ? icon('heart') : '');
      button.insertAdjacentHTML('beforeend', `<small>${count}</small>`);
      return button;
    }));

    // Zweite Zeile: nur Arten, die es im Schrank gibt
    const own = items.filter(i => i.category === state.category);
    const types = typesOf(state.category).filter(type => own.some(i => i.type === type));
    $('types').hidden = !types.length;
    fill($('types'), !types.length ? [] : [null, ...types].map(type => {
      const button = chip(type ?? `Alle ${state.category}`, type === state.type, () => { state.type = type; render(); });
      if (type) button.insertAdjacentHTML('beforeend', `<small>${own.filter(i => i.type === type).length}</small>`);
      return button;
    }));

    const colors = Object.keys(COLORS).filter(name => items.some(i => i.color === name) || state.color.includes(name));
    fill($('filter-color'), colors.map(v => chip(v, state.color.includes(v), () => toggle('color', v), swatch(v))));
    fill($('filter-season'), [...SEASONS, ALL_YEAR].map(v => chip(v, state.season.includes(v), () => toggle('season', v))));
    fill($('filter-sell'), ['Behalten', 'Zu verkaufen'].map(v => chip(v, state.sell.includes(v), () => toggle('sell', v))));

    const active = ['color', 'season', 'sell'].flatMap(key => state[key].map(value => ({ key, value })));
    $('active-filters').hidden = !active.length;
    fill($('active-filters'), active.map(({ key, value }) => {
      const button = chip(value, false, () => toggle(key, value));
      button.removeAttribute('aria-pressed');
      button.setAttribute('aria-label', `Filter ${value} entfernen`);
      button.insertAdjacentHTML('beforeend', icon('close'));
      return button;
    }), $('open-filter'));
    $('filter-count').hidden = !active.length;
    $('filter-count').textContent = active.length;
    $('open-filter').setAttribute('aria-label', active.length ? `Filter, ${active.length} aktiv` : 'Filter');

    const label = countText(shown.length, 'Teil', 'Teile');
    $('apply').textContent = shown.length ? `${label} zeigen` : 'Keine Treffer';
    $('result').textContent = `${label} angezeigt`;
    $('empty').hidden = shown.length > 0;
    $('grid').innerHTML = shown.map(item => `
      <a class="tile" href="#/teil/${encodeURIComponent(item.id)}" data-id="${escapeHtml(item.id)}">
        <div class="photo"${item.id === lastId ? ' style="view-transition-name:piece"' : ''}>${picture(item)}${item.sell ? '<span class="badge">Verkaufen</span>' : ''}${item.favorite ? `<span class="heart">${icon('heart')}<span class="visually-hidden">Favorit</span></span>` : ''}</div>
        <div class="caption"><span>${escapeHtml(item.name)}</span><span>${escapeHtml(item.size)}</span></div>
      </a>`).join('');
  }

  $('query').value = state.query;
  $('query').oninput = event => { state.query = event.target.value.trim(); render(); };
  $('open-filter').onclick = () => openSheet($('sheet'));
  $('apply').onclick = () => $('sheet').close();
  $('reset-filter').onclick = () => { Object.assign(state, { color: [], season: [], sell: [] }); render(); };
  $('reset-all').onclick = () => { resetFilters(); $('query').value = ''; render(); };
  $('grid').onclick = event => {
    const tile = event.target.closest('.tile');
    if (!tile) return;
    lastId = tile.dataset.id;
    document.querySelectorAll('.tile .photo').forEach(photo => { photo.style.viewTransitionName = ''; });
    tile.querySelector('.photo').style.viewTransitionName = 'piece';
  };
  render();
}
