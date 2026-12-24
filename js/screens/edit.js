// Neues Teil einlesen oder ein vorhandenes bearbeiten
import { CATEGORIES, COLORS, SEASONS, getItem, newId, saveItems } from '../store.js';
import { $, attempt, chip, escapeHtml, fill, icon, parseEuro, picture, showToast, swatch } from '../ui.js';
import { back, go } from '../router.js';
import { resetFilters } from './closet.js';

const MAX_SIZE = 1000;   // längste Kante in Pixeln, ein Foto braucht so etwa 100 bis 200 KB

async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, MAX_SIZE / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    const context = canvas.getContext('2d');
    context.fillStyle = '#FFFFFF';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.8));
    if (!blob) throw new Error('Foto konnte nicht verkleinert werden');
    return blob;
  } finally { URL.revokeObjectURL(url); }
}

export function edit(root, id) {
  const existing = id && getItem(id);
  if (id && !existing) { go('schrank', { replace: true }); return; }
  const draft = existing ? { ...existing } : {
    id: newId(), category: 'Oberteile', color: 'Schwarz', season: 'Ganzjährig', photo: null,
    condition: null, asking: null, lastWorn: null, sold: null, example: false
  };

  root.innerHTML = `
  <header class="topbar">
    <button class="round" id="back" aria-label="Zurück">${icon('back')}</button>
    <h1>${existing ? 'Bearbeiten' : 'Neues Teil'}</h1>
  </header>
  <form class="form" id="form" novalidate>
    <div class="pick" id="pick">
      <p>Glatt hinlegen, bei Tageslicht von oben</p>
      <label class="pill primary">${icon('camera')}Foto aufnehmen
        <input class="visually-hidden" type="file" accept="image/*" capture="environment"></label>
      <label class="pill secondary">${icon('image')}Aus Fotos wählen
        <input class="visually-hidden" type="file" accept="image/*"></label>
    </div>
    <div class="photo" id="preview" hidden>
      <span id="picture" style="display: contents"></span>
      <label class="change">${icon('image')}Ändern<input class="visually-hidden" type="file" accept="image/*"></label>
    </div>
    <label class="field">Name<input id="name" maxlength="40" autocomplete="off" placeholder="z. B. Oversize Hoodie" value="${escapeHtml(draft.name ?? '')}"></label>
    <section><h3>Kategorie</h3><div class="wrap" id="categories"></div></section>
    <div class="pair">
      <label class="field">Größe<input id="size" maxlength="8" autocomplete="off" placeholder="z. B. M" value="${escapeHtml(draft.size ?? '')}"></label>
      <label class="field">Kaufpreis in Euro<input id="price" inputmode="decimal" autocomplete="off" placeholder="z. B. 35" value="${String(draft.price ?? '').replace('.', ',')}"></label>
    </div>
    <section><h3>Farbe</h3><div class="wrap" id="colors"></div></section>
    <section><h3>Saison</h3><div class="wrap" id="seasons"></div></section>
    <section>
      <h3 id="status-title">Was passiert damit?</h3>
      <div class="segmented two" role="radiogroup" aria-labelledby="status-title">
        <label><input type="radio" name="status" value="keep" ${draft.sell ? '' : 'checked'}><span>Behalten</span></label>
        <label><input type="radio" name="status" value="sell" ${draft.sell ? 'checked' : ''}><span>Verkaufen</span></label>
      </div>
    </section>
    <p class="error" id="error" role="alert"></p>
    <div class="bottom-actions single"><button class="pill primary" id="submit">${existing ? 'Speichern' : 'In den Schrank legen'}</button></div>
  </form>`;

  function showPicture() {
    const visible = Boolean(existing || draft.photo);
    $('pick').hidden = visible;
    $('preview').hidden = !visible;
    if (visible) $('picture').innerHTML = picture(draft);
  }
  function renderChoices() {
    const choices = (key, names, extra = () => '') => names.map(name =>
      chip(name, name === draft[key], () => { draft[key] = name; renderChoices(); }, extra(name)));
    fill($('categories'), choices('category', CATEGORIES));
    fill($('colors'), choices('color', Object.keys(COLORS), swatch));
    fill($('seasons'), choices('season', SEASONS));
  }
  const form = $('form');
  $('back').onclick = () => back(existing ? `teil/${encodeURIComponent(id)}` : 'schrank');

  form.querySelectorAll('input[type="file"]').forEach(input => {
    input.onchange = async () => {
      const file = input.files[0];
      input.value = '';
      if (!file) return;
      try {
        const photo = await shrink(file);
        if (!form.isConnected) return;
        draft.photo = photo;
        draft.example = false;   // mit eigenem Foto ist es kein Beispiel mehr
        $('error').textContent = '';
        showPicture();
      } catch (e) { if (form.isConnected) $('error').textContent = 'Dieses Bild lässt sich nicht öffnen.'; }
    };
  });

  form.onsubmit = async event => {
    event.preventDefault();
    const name = $('name').value.trim();
    if (!existing && !draft.photo) { $('error').textContent = 'Es fehlt noch ein Foto.'; scrollTo({ top: 0 }); showToast('Es fehlt noch ein Foto'); return; }
    if (!name) { $('error').textContent = 'Es fehlt noch ein Name.'; $('name').focus(); return; }
    $('submit').disabled = true;   // gegen doppeltes Tippen
    const saved = await attempt(saveItems([{
      ...draft, name, size: $('size').value.trim(), price: parseEuro($('price').value),
      sell: form.elements.status.value === 'sell', createdAt: draft.createdAt ?? Date.now()
    }]));
    if (!form.isConnected) return;
    $('submit').disabled = false;
    if (!saved) return;
    // Bitte an den Browser, die Daten nicht von selbst zu löschen
    navigator.storage?.persist?.().catch(() => {});
    if (existing) { back(`teil/${encodeURIComponent(id)}`); showToast('Änderungen gespeichert'); return; }
    resetFilters();
    go('schrank', { replace: true });
    showToast(`${name} liegt im Schrank`);
  };

  renderChoices();
  showPicture();
}
