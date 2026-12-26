// Einstellungen: Sicherung, Darstellung, Wetter, Hilfe
import { addExamples, createBackup, getItems, getOutfits, getSold, hasExamples, photoBytes, readBackup, removeExamples, restoreBackup } from '../store.js';
import { $, ago, applyTheme, attempt, countText, currentLook, escapeHtml, handOver, icon, openSheet, recall, remember, showToast } from '../ui.js';
import { markBackup } from '../reminder.js';
import { APP_NAME, isAndroid } from '../device.js';
import { LOOKS } from '../looks.js';
import { sketch } from '../sketches.js';
import { needsSorting } from '../types.js';
import { back, refresh } from '../router.js';
import { readyUpdate, runningVersion, searchUpdate } from '../update.js';
import { getPlace, useCity, useLocation, weatherOff } from '../weather.js';

const contents = (items, outfits) => `${countText(items, 'Teil', 'Teile')} und ${countText(outfits, 'Outfit', 'Outfits')}`;

export function settings(root) {
  const count = getItems().length + getSold().length;
  const unsorted = getItems().filter(needsSorting).length;
  const lastBackup = recall('last-backup', null);
  const theme = recall('theme', 'system');
  const place = getPlace();
  const megabytes = (photoBytes() / 1e6).toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  root.innerHTML = `
  <header class="topbar">
    <button class="round" id="back" aria-label="Zurück">${icon('back')}</button>
    <h1>Einstellungen</h1>
  </header>
  <div class="settings">
    <section class="panel backup">
      <h2>Sicherung</h2>
      ${lastBackup ? '' : sketch('save', 'strip')}
      <p>Alle Teile, Fotos und Outfits in einer Datei. ${isAndroid ? 'Sie landet in „Downloads“. Kopier sie am besten in Google Drive. Nur auf dem Handy' : 'Leg sie in „Dateien“ ab, am besten in iCloud Drive. Nur auf dem iPhone'} wäre sie mit weg, wenn es verloren geht.</p>
      <p class="status">${icon(lastBackup ? 'check' : 'save')}<span>${lastBackup ? `Letzte Sicherung ${ago(lastBackup)}` : 'Noch keine Sicherung'}</span></p>
      <button class="pill primary" id="backup" ${count ? '' : 'disabled'}>Sicherung erstellen</button>
      <label class="pill secondary">Sicherung laden<input class="visually-hidden" type="file" id="restore-file" ${isAndroid ? '' : 'accept=".json,application/json"'}></label>
    </section>

    ${unsorted ? `<h2>Aufräumen</h2>
    <div class="panel"><a class="row" href="#/sortieren">${icon('hanger')}<span>Oberteile sortieren<small>Bei ${unsorted === 1 ? '1 Teil' : `${unsorted} Teilen`} fehlt die Art</small></span>${icon('next')}</a></div>` : ''}

    <h2>Beispiele</h2>
    <div class="panel">
      ${hasExamples()
        ? `<button class="row" id="examples-remove">${icon('trash')}<span>Alle Beispiele löschen<small>Deine eigenen Teile und Outfits bleiben</small></span></button>`
        : `<button class="row" id="examples-add">${icon('hanger')}<span>Beispiele laden<small>Teile, Outfits, ein Bundle und Verkäufe zum Ausprobieren</small></span></button>`}
    </div>

    <h2 id="look-title">Stil</h2>
    <div class="looks" role="radiogroup" aria-labelledby="look-title">
      ${Object.entries(LOOKS).map(([value, { name, art }]) =>
        `<label><input type="radio" name="look" value="${value}" ${value === currentLook() ? 'checked' : ''}><svg viewBox="0 0 180 180" aria-hidden="true">${art}</svg><span>${name}</span></label>`).join('')}
    </div>

    <h2 id="theme-title">Darstellung</h2>
    <div class="segmented" role="radiogroup" aria-labelledby="theme-title">
      ${[['system', 'Automatisch'], ['light', 'Hell'], ['dark', 'Dunkel']].map(([value, label]) =>
        `<label><input type="radio" name="theme" value="${value}" ${value === theme ? 'checked' : ''}><span>${label}</span></label>`).join('')}
    </div>

    <h2>Wetter für Outfits</h2>
    <div class="panel">
      <form class="row" id="city-form">${icon('cloud')}<span><label for="city">Ort</label></span>
        <input type="text" id="city" placeholder="z. B. Köln" autocomplete="off" enterkeyhint="done" maxlength="60" value="${escapeHtml(place?.name ?? '')}"></form>
      <label class="row">${icon('phone')}
        <span>Oder Standort verwenden<small>Auf etwa 10 km gerundet, wird unterwegs erneuert</small></span>
        <input type="checkbox" role="switch" class="switch" id="location" ${place?.mode === 'auto' ? 'checked' : ''}></label>
    </div>
    <p class="credit">Freiwillig. An den Wetterdienst gehen nur der Ort oder der ungefähre Standort und wie bei jeder Webseite die IP-Adresse. Fotos und Kleidung sind nie dabei. Tipp: Die nächste größere Stadt reicht.</p>
    <p class="credit"><a href="https://open-meteo.com/" target="_blank" rel="noopener">Wetterdaten von Open-Meteo.com</a></p>

    <h2>Über ${APP_NAME}</h2>
    <div class="panel">
      <a class="row" href="#/anleitung">${icon('help')}<span>So geht’s</span>${icon('next')}</a>
      <a class="row" href="#/funktionen" id="features">${icon('dice')}<span>Funktionen und Ideen<small>Was die App kann, Fragen, was noch kommt</small></span>${icon('next')}</a>
      <div class="row">${icon('phone')}<span>Speicher</span><span class="value">${countText(count, 'Teil', 'Teile')} · ${megabytes} MB</span></div>
      <div class="row">${icon('check')}<span>Version</span><span class="value" id="version">…</span></div>
      <button class="row" id="update">${icon('save')}<span><span id="update-label">Nach Update suchen</span><small id="update-status" role="status">Holt die neueste Version aus dem Internet</small></span></button>
    </div>
  </div>
  <dialog class="sheet" id="restore-sheet" aria-labelledby="restore-title">
    <div class="grip"></div>
    <h2 id="restore-title">Sicherung laden?</h2>
    <p class="muted" id="restore-text"></p>
    <div class="actions">
      <button class="pill secondary" id="restore-cancel">Abbrechen</button>
      <button class="pill primary" id="restore-ok">Ersetzen</button>
    </div>
  </dialog>`;

  $('back').onclick = () => back('schrank');

  // ---------- Sicherung ----------

  $('backup').onclick = async () => {
    $('backup').disabled = true;
    try {
      const time = Date.now();
      await handOver(await createBackup(), () => { markBackup(time); showToast(isAndroid ? 'Sicherung liegt in „Downloads“' : 'Sicherung erstellt'); });
    } catch (e) { console.error(e); showToast('Sicherung hat nicht geklappt'); }
    if (location.hash === '#/einstellungen') refresh();
  };
  $('restore-file').onchange = async event => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    let backup;
    try { backup = await readBackup(file); } catch (e) { showToast(`Das ist keine ${APP_NAME}-Sicherung`); return; }
    if (!$('restore-sheet')) return;
    $('restore-text').textContent = `In der Datei${backup.createdAt ? ` (${ago(backup.createdAt)} erstellt)` : ''}: ${contents(backup.items.filter(item => !item.trying).length, backup.outfits.length)}. `
      + (count || getOutfits().length ? `Sie ersetzt alles, was jetzt da ist: ${contents(count, getOutfits().length)}.` : 'Dein Schrank ist noch leer.');
    openSheet($('restore-sheet'));
    $('restore-ok').onclick = async () => {
      $('restore-sheet').close();
      if (!await attempt(restoreBackup(backup))) return;
      if (backup.createdAt) markBackup(Date.now(), backup.createdAt);   // der Stand steckt ja in dieser Datei
      refresh();
      showToast('Sicherung geladen');
    };
  };
  $('restore-cancel').onclick = () => $('restore-sheet').close();

  // ---------- Version und Update ----------

  const [version, button, label, status] = ['version', 'update', 'update-label', 'update-status'].map($);
  let install = null;
  const showReady = ready => {
    install = ready;
    if (!ready) return;
    label.textContent = 'Jetzt aktualisieren';
    status.textContent = 'Neue Version ist da. Die App lädt kurz neu.';
  };
  runningVersion().then(number => { version.textContent = number ?? 'unbekannt'; }).catch(console.error);
  readyUpdate().then(showReady).catch(console.error);
  button.onclick = async () => {
    if (install) { install(); return; }
    button.disabled = true;
    status.textContent = 'Suche läuft …';
    try {
      showReady(await searchUpdate());
      if (!install) status.textContent = 'Du hast die neueste Version';
    } catch (e) { console.error(e); status.textContent = 'Suche hat nicht geklappt. Bist du online?'; }
    button.disabled = false;
  };

  // ---------- Beispiele ----------

  if (hasExamples()) $('examples-remove').onclick = async () => {
    let removed;
    if (!await attempt(removeExamples().then(examples => { removed = examples; }))) return;
    refresh();
    showToast('Beispiele gelöscht', 'Rückgängig', async () => { if (await attempt(addExamples(removed))) refresh(); });
  };
  else $('examples-add').onclick = async () => {
    if (!await attempt(addExamples())) return;
    refresh();
    showToast('Beispiele liegen im Schrank');
  };

  // ---------- Darstellung und Wetter ----------

  document.querySelectorAll('[name="theme"], [name="look"]').forEach(input => {
    input.onchange = () => { remember(input.name, input.value); applyTheme(); };
  });
  $('location').onchange = async event => {
    const box = event.target;
    if (!box.checked) { weatherOff(); refresh(); return; }
    box.disabled = true;
    try { await useLocation(); } catch (e) { showToast('Standort nicht erlaubt oder nicht gefunden. Trag einfach einen Ort ein.'); }
    if (box.isConnected) refresh();
  };
  $('city-form').onsubmit = event => { event.preventDefault(); $('city').blur(); };
  $('city').onchange = async event => {
    const name = event.target.value.trim();
    if (!name) { weatherOff(); return; }
    try {
      const found = await useCity(name);
      showToast(found ? `Wetter für ${found}` : 'Ort nicht gefunden');
      if (found && event.target.isConnected) { event.target.value = found; $('location').checked = false; }   // Ort ersetzt den Standort
    } catch (e) { showToast('Wetterdienst nicht erreichbar'); }
  };
}
