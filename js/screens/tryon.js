// Anprobe: ein Teil im Laden knipsen und mit dem eigenen Schrank kombinieren, bevor man es kauft
import { CATEGORIES, KINDS, getItem, getTrying, newId, removeItem, saveItems, updateItem } from '../store.js';
import { $, attempt, chip, escapeHtml, euro, fill, icon, parseEuro, picture, remember, showToast, swatch } from '../ui.js';
import { isCutout, preparePhoto } from '../photo.js';
import { cutSteps, pasteCopied } from '../photo-input.js';
import { guessColor } from '../color-pick.js';
import { SEASONS } from '../seasons.js';
import { typesOf } from '../types.js';
import { back, go, refresh } from '../router.js';
import { combineWith } from './outfits.js';

const NAMES = { Shirts: 'Shirt', Pullis: 'Pulli', Hosen: 'Hose', 'Röcke': 'Rock', Schuhe: 'Schuhe', Jacken: 'Jacke', Extras: 'Accessoire' };

// Gekauft: ab jetzt ein normales Teil, Name und Größe ergänzt man gleich danach
export async function buy(item) {
  if (!await attempt(updateItem(item, { trying: false, createdAt: Date.now() }))) return;
  navigator.storage?.persist?.().catch(() => {});
  go(`bearbeiten/${encodeURIComponent(item.id)}`);
  showToast('Liegt im Schrank. Ergänze Name und Größe', 'Rückgängig', async () => {
    const now = getItem(item.id);
    if (now && await attempt(updateItem(now, { trying: true }))) go('anprobe', { replace: true });
  });
}
export async function discard(item) {
  if (!await attempt(removeItem(item.id))) return;
  refresh();
  showToast(`${item.name} verworfen`, 'Rückgängig', async () => { if (await attempt(saveItems([item]))) refresh(); });
}
export const trialText = item => `${escapeHtml(item.name)}${item.price === null ? '' : ` · ${euro(item.price)}`}`;

export function tryOn(root) {
  const waiting = getTrying();
  const draft = {
    id: newId(), category: 'Shirts', type: null, color: 'Schwarz', seasons: [...SEASONS], size: '', kind: null, legLength: null, pair: null, photo: null, sell: false,
    condition: null, asking: null, lastWorn: null, sold: null, favorite: false, measures: null, example: false, trying: true
  };
  root.innerHTML = `
  <header class="topbar">
    <button class="round" id="back" aria-label="Zurück">${icon('back')}</button>
    <h1>Anprobe</h1>
  </header>
  <div class="form">
    ${waiting.length ? `<section class="trials" id="trials">${waiting.map(item => `<article class="trial-card" data-id="${escapeHtml(item.id)}">
      <span class="photo">${picture(item)}</span>
      <div><strong>${trialText(item)}</strong>
        <button type="button" class="pill primary" data-do="combine">${icon('outfits')}Kombinieren</button></div>
      <button type="button" class="chip" data-do="buy">${icon('check')}Gekauft</button>
      <button type="button" class="chip" data-do="discard">${icon('trash')}Verwerfen</button>
    </article>`).join('')}</section>
    <button type="button" class="pill secondary wide" id="more">${icon('plus')}Noch ein Teil</button>` : ''}
    <form class="form-body" id="form" novalidate ${waiting.length ? 'hidden' : ''}>
      <p class="lead">Passt das Teil zu deinen Sachen? Probier es aus, bevor du es kaufst. Bitte keine anderen Leute mitknipsen, auch nicht im Spiegel.</p>
      <div class="pick" id="pick">
        <button type="button" class="pill primary" id="paste">${icon('copy')}Ausschnitt einfügen</button>
        <label class="pill secondary">${icon('camera')}Foto aufnehmen<input class="visually-hidden" type="file" accept="image/*" capture="environment"></label>
        <label class="pill secondary">${icon('image')}Aus Fotos wählen<input class="visually-hidden" type="file" accept="image/*"></label>
        <p>Als Ausschnitt ohne Hintergrund sieht es am besten aus.</p>
        ${cutSteps}
      </div>
      <div class="photo" id="preview" hidden><span id="picture" style="display: contents"></span>
        <button type="button" class="change" id="again">${icon('image')}Ändern</button></div>
      <p class="lead" id="color" role="status" hidden></p>
      <section><h3>Was ist es?</h3><div class="wrap" id="categories"></div></section>
      <section id="type"><h3>Art, freiwillig</h3><div class="wrap" id="types"></div></section>
      <label class="field">Preis in Euro, freiwillig<input id="price" inputmode="decimal" autocomplete="off" placeholder="z. B. 30"></label>
      <p class="error" id="error" role="alert"></p>
      <div class="bottom-actions single"><button class="pill primary" id="submit">${icon('outfits')}Mit meinem Schrank kombinieren</button></div>
    </form>
  </div>`;

  $('back').onclick = () => back('outfits');
  const combine = item => { combineWith([item]); go('outfits'); };

  if (waiting.length) {
    $('trials').onclick = event => {
      const button = event.target.closest('[data-do]');
      if (!button) return;
      const item = getItem(button.closest('.trial-card').dataset.id);
      ({ combine, buy, discard })[button.dataset.do](item);
    };
    $('more').onclick = () => { $('form').hidden = false; $('more').hidden = true; $('form').scrollIntoView({ block: 'start' }); };
  }

  const form = $('form');
  function renderChoices() {
    fill($('categories'), CATEGORIES.map(name => chip(name, name === draft.category, () => { Object.assign(draft, { category: name, type: null, kind: null }); renderChoices(); })));
    // Bei Extras bestimmt die Art den Platz im Outfit
    const extras = draft.category === 'Extras';
    const types = extras ? Object.entries(KINDS) : typesOf(draft.category).map(type => [type, type]), key = extras ? 'kind' : 'type';
    $('type').hidden = !types.length;
    fill($('types'), types.map(([value, label]) => chip(label, draft[key] === value, () => { draft[key] = draft[key] === value ? null : value; renderChoices(); })));
  }
  function showPicture() {
    $('pick').hidden = Boolean(draft.photo);
    $('preview').hidden = $('color').hidden = !draft.photo;
    if (!draft.photo) return;
    $('picture').innerHTML = picture(draft);
    $('color').innerHTML = `Farbe erkannt: ${swatch(draft.color)} ${draft.color}`;
  }
  async function usePhoto(file) {
    try {
      const photo = await preparePhoto(file), color = await guessColor(photo);
      if (!form.isConnected) return;
      Object.assign(draft, { photo, color });
      $('error').textContent = '';
      showPicture();
    } catch (e) {
      console.error(e);
      if (form.isConnected) $('error').textContent = 'Dieses Bild lässt sich nicht öffnen.';
    }
  }
  $('paste').onclick = async () => {
    const image = await pasteCopied();
    if (!image || !form.isConnected) return;
    await usePhoto(image);
    if (draft.photo && isCutout(draft.photo)) remember('cut-learned', true);
  };
  $('again').onclick = () => { draft.photo = null; showPicture(); };
  form.querySelectorAll('input[type="file"]').forEach(input => {
    input.onchange = () => {
      const file = input.files[0];
      input.value = '';
      if (file) usePhoto(file);
    };
  });
  form.onsubmit = async event => {
    event.preventDefault();
    if (!draft.photo) { $('error').textContent = 'Es fehlt noch ein Foto.'; showToast('Es fehlt noch ein Foto'); return; }
    $('submit').disabled = true;   // gegen doppeltes Tippen
    const item = { ...draft, name: draft.type ?? KINDS[draft.kind] ?? NAMES[draft.category], price: parseEuro($('price').value), createdAt: Date.now() };
    const saved = await attempt(saveItems([item]));
    if (!form.isConnected) return;
    $('submit').disabled = false;
    if (saved) combine(item);
  };
  renderChoices();
}
