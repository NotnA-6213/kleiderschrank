// Detailseite: ein Teil mit allen Angaben
import { KINDS, bundleOf, getItem, removeItem, saveItems, today, updateItem } from '../store.js';
import { $, attempt, escapeHtml, euro, icon, picture, showToast, swatch, wornText } from '../ui.js';
import { seasonText } from '../seasons.js';
import { back, go, refresh } from '../router.js';
import { combineWith } from './outfits.js';

export function detail(root, id) {
  let item = getItem(id);
  if (!item) { go('schrank', { replace: true }); return; }
  if (item.trying) { go('anprobe', { replace: true }); return; }
  const bundle = item.sell && bundleOf(id);
  const wornToday = item.lastWorn === today();
  const facts = [['Größe', escapeHtml(item.size) || '–'], ['Farbe', swatch(item.color) + item.color], ['Jahreszeit', seasonText(item)], ['Status', bundle ? 'Im Bundle' : item.sell ? 'Zu verkaufen' : 'Behalten']];

  root.innerHTML = `
  <header class="topbar">
    <button class="round" id="back" aria-label="Zurück">${icon('back')}</button>
    <h1>${KINDS[item.kind] ?? item.type ?? item.category}</h1>
    <a class="round" href="#/bearbeiten/${encodeURIComponent(id)}" aria-label="Bearbeiten">${icon('edit')}</a>
  </header>
  <div class="detail">
    <div class="photo" style="view-transition-name: piece">${picture(item)}${item.sell ? '<span class="badge">Verkaufen</span>' : ''}
      <button class="round" id="favorite" aria-label="Lieblingsteil" aria-pressed="${!!item.favorite}">${icon('heart')}</button></div>
    <div class="title">
      <div><h2>${escapeHtml(item.name)}</h2><p>${item.example ? 'Beispiel · ' : ''}${wornText(item)}</p></div>
      <span class="price${item.price === null ? ' none' : ''}">${item.price === null ? '–' : euro(item.price)}<small>Kaufpreis</small></span>
    </div>
    <dl class="facts">${facts.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
    <button class="pill secondary wide" id="worn" ${wornToday ? 'disabled' : ''}>${icon('check')}Heute getragen</button>
    <button class="text-button" id="delete" style="margin-top: 14px; gap: 8px">${icon('trash')}Teil löschen</button>
  </div>
  <div class="bottom-actions">
    <button class="pill secondary sell" id="sell">${icon('tag')}${bundle ? 'Zum Bundle' : item.sell ? 'Zur Anzeige' : 'Verkaufen'}</button>
    <button class="pill primary" id="combine">${icon('outfits')}Kombinieren</button>
  </div>`;

  const undo = async () => { if (await attempt(saveItems([item]))) refresh(); };
  $('favorite').onclick = async () => {
    if (!await attempt(updateItem(item, { favorite: !item.favorite }))) return;
    item = getItem(id);
    $('favorite')?.setAttribute('aria-pressed', item.favorite);
    showToast(item.favorite ? 'Zu den Favoriten gelegt' : 'Kein Favorit mehr');
  };
  $('back').onclick = () => back('schrank');
  $('combine').onclick = () => { combineWith([item]); go('outfits'); };
  $('sell').onclick = async () => {
    if (bundle) { go(`bundle/${encodeURIComponent(bundle.id)}`); return; }
    if (item.sell || await attempt(updateItem(item, { sell: true }))) go(`anzeige/${encodeURIComponent(id)}`);
  };
  $('worn').onclick = async () => {
    if (!await attempt(updateItem(item, { lastWorn: today() }))) return;
    refresh();
    showToast('Heute getragen, gemerkt', 'Rückgängig', undo);
  };
  // Löschen ohne Nachfrage, dafür mit „Rückgängig“
  $('delete').onclick = async () => {
    if (!await attempt(removeItem(id))) return;
    back('schrank');
    showToast(`${item.name} gelöscht`, 'Rückgängig', undo);
  };
}
