// Neues Teil einlesen oder ein vorhandenes bearbeiten
import { CATEGORIES, COLORS, KINDS, LEGS, getItem, newId, saveItems } from '../store.js';
import { $, attempt, chip, escapeHtml, fill, icon, parseEuro, picture, recall, remember, showToast, swatch } from '../ui.js';
import { isCutout, pasteImage, preparePhoto } from '../photo.js';
import { isBottom, legLength } from '../outfit.js';
import { ALL_YEAR, SEASONS, isAllYear, toggleSeason } from '../seasons.js';
import { colorSheet, pickColor } from '../color-pick.js';
import { layerText, typesOf } from '../types.js';
import { isAndroid } from '../device.js';
import { back, go } from '../router.js';
import { sketch } from '../sketches.js';
import { connectPoses, poseButton, poseSheet } from '../poses.js';
import { resetFilters } from './closet.js';

export function edit(root, id) {
  const existing = id && getItem(id);
  if (id && !existing) { go('schrank', { replace: true }); return; }
  const draft = existing ? { ...existing } : {
    id: newId(), category: 'Shirts', type: null, color: 'Schwarz', seasons: [...SEASONS], kind: null, legLength: null, pair: null, photo: null,
    condition: null, asking: null, lastWorn: null, sold: null, favorite: false, measures: null, example: false
  };

  root.innerHTML = `
  <header class="topbar">
    <button class="round" id="back" aria-label="Zurück">${icon('back')}</button>
    <h1>${existing ? 'Bearbeiten' : 'Neues Teil'}</h1>
  </header>
  <form class="form" id="form" novalidate>
    <div class="pick" id="pick">
      <p>Glatt hinlegen, bei Tageslicht von oben</p>
      ${poseButton}
      <label class="pill primary">${icon('camera')}Foto aufnehmen
        <input class="visually-hidden" type="file" accept="image/*" capture="environment"></label>
      <label class="pill secondary">${icon('image')}Aus Fotos wählen
        <input class="visually-hidden" type="file" accept="image/*"></label>
    </div>
    ${poseSheet}
    ${colorSheet}
    <div class="photo" id="preview" hidden>
      <span id="picture" style="display: contents"></span>
      <label class="change">${icon('image')}Ändern<input class="visually-hidden" type="file" accept="image/*"></label>
    </div>
    <section id="cut">
      <h3>Hintergrund entfernen</h3>
      <p class="lead" id="shoe-hint">Beide Schuhe müssen sich berühren, sonst wird nur einer ausgeschnitten.</p>
      ${recall('cut-learned', false) ? '' : sketch('cut', 'strip')}
      <details class="more"><summary>Genauer erklärt</summary><ol>${(isAndroid
        ? ['Geht nicht auf jedem Handy: In der Galerie-App den Finger auf das Teil halten', '„Kopieren“ wählen', 'Zurück in die App und „Ausschnitt einfügen“ antippen. Gespeicherte Ausschnitte gehen auch über „Aus Fotos wählen“']
        : ['Mit der Kamera-App knipsen', 'In der Fotos-App den Finger auf das Teil halten und „Kopieren“ wählen', 'Zurück in die App und „Ausschnitt einfügen“ antippen']).map(step => `<li>${step}</li>`).join('')}</ol></details>
      <button type="button" class="pill secondary wide" id="paste">${icon('copy')}Ausschnitt einfügen</button>
    </section>
    <label class="field">Name<input id="name" maxlength="40" autocomplete="off" placeholder="z. B. Oversize Hoodie" value="${escapeHtml(draft.name ?? '')}"></label>
    <section><h3>Kategorie</h3><div class="wrap" id="categories"></div></section>
    <section id="type"><h3>Art, freiwillig</h3><div class="wrap" id="types"></div><p class="lead" id="type-hint"></p></section>
    <section id="kind"><h3>Art</h3><div class="wrap" id="kinds"></div></section>
    <section id="shoes"><h3>Was ist auf dem Foto?</h3><div class="wrap" id="pairs"></div><p class="lead">Einen einzelnen Schuh ergänzt die Puppe zum Paar.</p></section>
    <section id="legs"><h3>Länge</h3><div class="wrap" id="leg-lengths"></div></section>
    <div class="pair">
      <label class="field">Größe<input id="size" maxlength="8" autocomplete="off" placeholder="z. B. M" value="${escapeHtml(draft.size ?? '')}"></label>
      <label class="field">Kaufpreis in Euro<input id="price" inputmode="decimal" autocomplete="off" placeholder="z. B. 35" value="${String(draft.price ?? '').replace('.', ',')}"></label>
    </div>
    <section><h3>Farbe</h3><div class="wrap" id="colors"></div>
      <button type="button" class="pill secondary wide" id="pick-color">${icon('drop')}Farbe vom Foto nehmen</button></section>
    <section><h3>Jahreszeit, mehrere möglich</h3><div class="wrap" id="seasons"></div></section>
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
    const cutout = isCutout(draft.photo) && !draft.example;
    $('cut').hidden = cutout;
    $('pick-color').hidden = !draft.photo;
  }
  const renderPose = connectPoses(() => draft, category => { draft.category = category; renderChoices(); });
  function renderChoices() {
    renderPose();
    $('shoe-hint').hidden = draft.category !== 'Schuhe';
    const choices = (key, names, extra = () => '') => names.map(name =>
      chip(name, name === draft[key], () => { draft[key] = name; renderChoices(); }, extra(name)));
    fill($('categories'), choices('category', CATEGORIES));
    // Die Art lässt sich durch nochmaliges Tippen wieder abwählen
    const types = typesOf(draft.category);
    if (!types.includes(draft.type)) draft.type = null;
    $('type').hidden = !types.length;
    fill($('types'), types.map(type => chip(type, type === draft.type, () => { draft.type = type === draft.type ? null : type; renderChoices(); })));
    $('type-hint').textContent = layerText(draft);
    $('legs').hidden = !isBottom(draft.category);
    fill($('leg-lengths'), Object.entries(LEGS).map(([key, label]) =>
      chip(label, legLength(draft) === key, () => { draft.legLength = key; renderChoices(); })));
    $('shoes').hidden = draft.category !== 'Schuhe';
    fill($('pairs'), [[false, 'Ein Schuh'], [true, 'Ein Paar']].map(([pair, label]) =>
      chip(label, draft.pair === pair, () => { draft.pair = pair; renderChoices(); })));
    $('kind').hidden = draft.category !== 'Extras';
    fill($('kinds'), [...Object.entries(KINDS), [null, 'Sonstiges']].map(([kind, label]) =>
      chip(label, (draft.kind ?? null) === kind, () => { draft.kind = kind; renderChoices(); })));
    fill($('colors'), choices('color', Object.keys(COLORS), swatch));
    fill($('seasons'), [...SEASONS, ALL_YEAR].map(name => chip(name, name === ALL_YEAR ? isAllYear(draft) : !isAllYear(draft) && draft.seasons.includes(name),
      () => { draft.seasons = toggleSeason(draft.seasons, name); renderChoices(); })));
  }
  const form = $('form');
  $('back').onclick = () => back(existing ? `teil/${encodeURIComponent(id)}` : 'schrank');

  async function usePhoto(file) {
    try {
      const photo = await preparePhoto(file);
      if (!form.isConnected) return false;
      draft.photo = photo;
      draft.example = false;   // mit eigenem Foto ist es kein Beispiel mehr
      $('error').textContent = '';
      showPicture();
      return true;
    } catch (e) {
      if (form.isConnected) $('error').textContent = 'Dieses Bild lässt sich nicht öffnen.';
      return false;
    }
  }

  $('paste').onclick = async () => {
    const { photo, example } = draft;
    let image;
    try { image = await pasteImage(); } catch (e) {
      console.error(e);
      showToast(`Nichts eingefügt. Tippe noch einmal und bestätige mit ${isAndroid ? '„Zulassen“' : '„Einsetzen“'}.`);
      return;
    }
    if (!image) { showToast(`Kein Bild kopiert. Kopiere das Teil erst in der ${isAndroid ? 'Galerie' : 'Fotos-App'}.`); return; }
    if (!form.isConnected || !await usePhoto(image)) return;
    if (isCutout(draft.photo)) remember('cut-learned', true);   // die Zeichnung ist dann nicht mehr nötig
    const text = isCutout(draft.photo) ? 'Ausschnitt eingefügt' : 'Bild eingefügt, es hat noch einen Hintergrund';
    const undo = () => { if (form.isConnected) { Object.assign(draft, { photo, example }); showPicture(); } };
    if (photo) showToast(text, 'Rückgängig', undo); else showToast(text);
  };
  $('pick-color').onclick = () => pickColor(draft.photo, color => { draft.color = color; renderChoices(); })
    .catch(e => { console.error(e); showToast('Dieses Foto lässt sich nicht öffnen'); });
  form.querySelectorAll('input[type="file"]').forEach(input => {
    input.onchange = () => {
      const file = input.files[0];
      input.value = '';
      if (file) usePhoto(file);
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
      type: draft.type, unsorted: false,
      legLength: isBottom(draft.category) ? legLength(draft) : null,
      kind: (draft.category === 'Extras' && draft.kind) || null,
      pair: draft.category === 'Schuhe' ? draft.pair ?? null : null,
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
