// Verkaufsfotos: eigene Fotos nur für die Anzeige. Leere Felder zeigen mit einer Zeichnung, was darauf gehört.
import { SALE_PHOTOS } from './store.js';
import { $, countText, icon, openSheet, photoUrl, showToast } from './ui.js';
import { preparePhoto } from './photo.js';
import { sketch } from './sketches.js';

const SIZE = 1200;   // etwas größer als im Schrank, damit man Etikett und Mängel gut erkennt
const TIPS = {
  front: 'Das ganze Teil ins Bild, glatt hingelegt, am besten bei Tageslicht.',
  back: 'Gleicher Platz und gleiches Licht wie beim Foto von vorne.',
  label: 'Nah ran, bis Größe und Material gut lesbar sind.',
  flaw: 'Fleck, Loch oder Pilling ehrlich zeigen. Das spart später Ärger. Nichts kaputt? Dann lass das Feld leer.',
  worn: 'Freiwillig. Zeigt, wie es sitzt, am besten ohne Gesicht. Achte darauf, was im Hintergrund zu sehen ist.'
};
const shown = (key, photos) => (photos?.[key] ? `<img src="${photoUrl(photos[key])}" alt="" decoding="async">` : sketch(`sale-${key}`));
export const salePhotoCount = item => Object.keys(item.salePhotos ?? {}).length;
export const salePhotoText = item => (salePhotoCount(item) ? countText(salePhotoCount(item), 'Verkaufsfoto', 'Verkaufsfotos') : '');

export const salePhotoFields = () => `<section id="sale-photos">
    <h3>Verkaufsfotos, freiwillig</h3>
    <div class="sale-photos" id="sale-grid"></div>
    <p class="lead">Nur hier beim Verkaufen zu sehen, nicht im Schrank.</p>
    <dialog class="sheet" id="sale-sheet" aria-labelledby="sale-title">
      <div class="grip"></div>
      <div class="sale-head"><h2 id="sale-title"></h2><button type="button" class="round" id="sale-close" aria-label="Schließen">${icon('close')}</button></div>
      <div class="sale-view" id="sale-view"></div>
      <p class="muted" id="sale-tip"></p>
      <p class="error" id="sale-error" role="alert"></p>
      <button type="button" class="text-button wide" id="sale-remove">Foto löschen</button>
      <div class="actions">
        <label class="pill primary">${icon('camera')}Aufnehmen<input class="visually-hidden" type="file" accept="image/*" capture="environment"></label>
        <label class="pill secondary">${icon('image')}Aus Fotos<input class="visually-hidden" type="file" accept="image/*"></label>
      </div>
    </dialog>
  </section>`;

// getPhotos liefert den aktuellen Stand, save speichert ihn und gibt true zurück, wenn es geklappt hat
export function connectSalePhotos(getPhotos, save) {
  const grid = $('sale-grid');
  const sheet = $('sale-sheet');
  let current = 'front';

  function render() {
    grid.innerHTML = Object.entries(SALE_PHOTOS).map(([key, label]) => `<button type="button" data-key="${key}" aria-label="${label}: ${getPhotos()?.[key] ? 'Foto ansehen' : 'Foto hinzufügen'}">
      <span class="sale-tile">${shown(key, getPhotos())}${getPhotos()?.[key] ? '' : `<span class="sale-plus">${icon('plus')}</span>`}</span>${label}</button>`).join('');
  }
  async function change(key, photo) {
    const next = { ...getPhotos() };
    if (photo) next[key] = photo; else delete next[key];
    const saved = await save(Object.keys(next).length ? next : null);
    if (grid.isConnected) render();
    return saved;
  }

  grid.onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    current = button.dataset.key;
    $('sale-title').textContent = SALE_PHOTOS[current];
    $('sale-view').innerHTML = shown(current, getPhotos());
    $('sale-tip').textContent = TIPS[current];
    $('sale-error').textContent = '';
    $('sale-remove').hidden = !getPhotos()?.[current];
    openSheet(sheet);
  };
  $('sale-close').onclick = () => sheet.close();
  $('sale-remove').onclick = async () => {
    const key = current, photo = getPhotos()[key];
    sheet.close();
    if (await change(key, null)) showToast('Verkaufsfoto gelöscht', 'Rückgängig', () => { if (grid.isConnected) change(key, photo); });
  };
  sheet.querySelectorAll('input[type="file"]').forEach(input => {
    input.onchange = async () => {
      const key = current, file = input.files[0];
      input.value = '';
      if (!file) return;
      let photo;
      try { photo = await preparePhoto(file, SIZE); } catch (e) { if (grid.isConnected) $('sale-error').textContent = 'Dieses Bild lässt sich nicht öffnen.'; return; }
      if (!grid.isConnected) return;
      if (await change(key, photo) && sheet.open) sheet.close();
    };
  });
  render();
}
