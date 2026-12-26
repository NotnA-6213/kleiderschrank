// Sortierhilfe: zeigt Oberteile aus älteren Versionen nacheinander, ein Tipp auf die Art genügt
import { getItem, getItems, saveItems } from '../store.js';
import { TYPES, guessType, layerText, needsSorting } from '../types.js';
import { $, attempt, chip, escapeHtml, fill, icon, picture, remember, showToast } from '../ui.js';
import { back } from '../router.js';

export function sort(root) {
  const queue = getItems().filter(needsSorting).map(item => item.id);
  let index = 0;

  root.innerHTML = `
  <header class="topbar">
    <button class="round" id="back" aria-label="Zurück">${icon('back')}</button>
    <h1>Sortieren</h1>
  </header>
  <div class="form" id="sorting"></div>`;
  $('back').onclick = () => back('schrank');

  function render() {
    const box = $('sorting');
    while (index < queue.length && !getItem(queue[index])) index++;
    const item = getItem(queue[index]);
    if (!item) {
      const open = getItems().filter(needsSorting).length;
      remember('sort-closed', true);   // Übersprungenes findet man in den Einstellungen wieder
      box.innerHTML = `<div class="empty"><h2>${open ? 'Fertig für jetzt' : 'Alles sortiert'}</h2>
        <p>${open ? 'Übersprungene Teile findest du in den Einstellungen unter „Oberteile sortieren“.' : 'Jedes Oberteil hat jetzt seinen Platz.'}</p>
        <a class="pill primary" href="#/schrank">Zum Schrank</a></div>`;
      return;
    }
    const guess = guessType(item.name);
    box.innerHTML = `
      <p class="lead" aria-live="polite">Teil ${index + 1} von ${queue.length}. Was ist das?</p>
      <div class="photo">${picture(item)}</div>
      <h2 class="sort-name">${escapeHtml(item.name)}</h2>
      ${Object.keys(TYPES).map(category => `<section><h3>${category}</h3><div class="wrap" data-category="${category}"></div></section>`).join('')}
      <p class="lead">${guess ? `Dem Namen nach: ${guess}. ` : ''}Passt nichts davon? <a href="#/bearbeiten/${encodeURIComponent(item.id)}">Andere Kategorie wählen</a></p>
      <div class="bottom-actions single"><button class="pill secondary" id="skip">Überspringen</button></div>`;
    let busy = false;   // gegen doppeltes Tippen
    const choose = async (category, type) => {
      if (busy) return;
      busy = true;
      const next = { ...item, category, type, layer: null, unsorted: false };
      const saved = await attempt(saveItems([next]));
      busy = false;
      if (!saved || !box.isConnected) return;
      const here = index++;
      render();
      showToast(`${item.name}: ${type}. ${layerText(next)}`, 'Rückgängig', async () => {
        if (!await attempt(saveItems([item])) || !box.isConnected) return;
        index = here;
        render();
      });
    };
    for (const [category, types] of Object.entries(TYPES)) {
      fill(box.querySelector(`[data-category="${category}"]`), types.map(type => chip(type, type === guess, () => choose(category, type))));
    }
    $('skip').onclick = () => { index++; render(); };
  }
  render();
}
