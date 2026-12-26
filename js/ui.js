// Gemeinsame Bausteine für alle Screens
import { COLORS } from './store.js';
import { isCutout } from './photo.js';
import { isAndroid } from './device.js';
import { HANGER, LOOKS } from './looks.js';

export const $ = id => document.getElementById(id);

// ---------- Kleine Einstellungen (Darstellung, letzte Sicherung, Ort) ----------

export function remember(key, value) {
  try { localStorage.setItem('schrank-' + key, JSON.stringify(value)); } catch (e) { /* gesperrt: App läuft trotzdem */ }
}
export function recall(key, fallback) {
  try { return JSON.parse(localStorage.getItem('schrank-' + key)) ?? fallback; } catch (e) { return fallback; }
}

// ---------- Stil, Hell und Dunkel ----------

const systemDark = matchMedia('(prefers-color-scheme: dark)');
export const currentLook = () => (Object.hasOwn(LOOKS, recall('look', 'plain')) ? recall('look', 'plain') : 'plain');
export function applyTheme() {
  const choice = recall('theme', 'system');
  const dark = choice === 'system' ? systemDark.matches : choice === 'dark';
  const root = document.documentElement;
  root.dataset.theme = dark ? 'dark' : 'light';
  root.dataset.look = currentLook();
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
}
systemDark.addEventListener('change', applyTheme);

// ---------- Text, Zahlen, Datum ----------

export const escapeHtml = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const countText = (count, one, many) => `${count} ${count === 1 ? one : many}`;

// "12,50" → 12.5, leer oder ohne Zahl → null
export function parseEuro(text) {
  const clean = String(text).replace(/[^\d,.]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
  const value = parseFloat(clean);
  return Number.isFinite(value) ? Math.round(value * 100) / 100 : null;
}
export const euro = value => value.toLocaleString('de-DE', { minimumFractionDigits: Number.isInteger(value) ? 0 : 2, maximumFractionDigits: 2 }) + ' €';
export const signedEuro = value => (value > 0 ? '+' : value < 0 ? '−' : '±') + euro(Math.abs(value));
export const resultBadge = value => `<span class="result ${value < 0 ? 'minus' : 'plus'}">${signedEuro(value)}</span>`;

export function daysSince(day) {
  const now = new Date();
  const [year, month, date] = day.split('-').map(Number);
  return Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(year, month - 1, date)) / 864e5);
}
export function ago(day) {
  const days = daysSince(day);
  if (days <= 0) return 'heute';
  if (days === 1) return 'gestern';
  if (days < 14) return `vor ${days} Tagen`;
  if (days < 60) return `vor ${Math.floor(days / 7)} Wochen`;
  if (days < 365) return `vor ${Math.floor(days / 30)} Monaten`;
  return days < 730 ? 'vor 1 Jahr' : `vor ${Math.floor(days / 365)} Jahren`;
}
export const wornText = item => (item.lastWorn ? `Zuletzt getragen: ${ago(item.lastWorn)}` : 'Noch nicht getragen');

// ---------- Fotos ----------

const urls = new WeakMap();
export function photoUrl(blob) {
  if (!urls.has(blob)) urls.set(blob, URL.createObjectURL(blob));
  return urls.get(blob);
}
export const picture = item => (item.photo ? `<img src="${photoUrl(item.photo)}" alt="" decoding="async"${isCutout(item.photo) ? ' class="cutout"' : ''}>` : `<span class="no-photo">${icon('hanger')}</span>`);

// ---------- Symbole ----------

const ICONS = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  lock: '<rect x="5" y="11" width="14" height="9.5" rx="3"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  unlock: '<rect x="5" y="11" width="14" height="9.5" rx="3"/><path d="M8 11V8a4 4 0 0 1 7.6-1.7"/>',
  more: '<path d="M12 5v.01M12 12v.01M12 19v.01" stroke-width="3.2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  filter: '<path d="M4 8h9M19 8h1M4 16h1M11 16h9"/><circle cx="16" cy="8" r="2.6"/><circle cx="8" cy="16" r="2.6"/>',
  settings: '<path d="M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4z"/><circle cx="12" cy="12" r="3"/>',
  hanger: HANGER,
  outfits: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8" r="1.5"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  edit: '<path d="M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  share: '<path d="M12 15V3M8 6.5L12 3l4 3.5M7 10H5v11h14V10h-2"/>',
  addScreen: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/>',
  phone: '<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10.5 18.5h3"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  light: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  save: '<path d="M12 3v11M8 10.5l4 3.5 4-3.5M4 15v5h16v-5"/>',
  load: '<path d="M12 14V3M8 6.5L12 3l4 3.5M4 15v5h16v-5"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
  rain: '<path d="M7 14a4 4 0 0 1-.5-8A6 6 0 0 1 18 5.5a4.3 4.3 0 0 1-.5 8.5zM8 17.5l-1 3M12.5 17.5l-1 3M17 17.5l-1 3"/>',
  snow: '<path d="M7 14a4 4 0 0 1-.5-8A6 6 0 0 1 18 5.5a4.3 4.3 0 0 1-.5 8.5zM8 18v.01M12 18v.01M16 18v.01M10 21v.01M14 21v.01"/>',
  storm: '<path d="M7 14a4 4 0 0 1-.5-8A6 6 0 0 1 18 5.5a4.3 4.3 0 0 1-.5 8.5M13 11l-3 5h4l-3 5"/>',
  cloud: '<path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9.5a4.3 4.3 0 0 1-.5 8.5z"/>',
  dice: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8.5 8.5v.01M15.5 15.5v.01M12 12v.01M15.5 8.5v.01M8.5 15.5v.01" stroke-width="2.6"/>',
  bag: '<path d="M5 8h14l1 12H4zM8.5 8V7a3.5 3.5 0 0 1 7 0v1"/>',
  drop: '<path d="M12 3.5c3.5 4 6 7 6 10.2a6 6 0 0 1-12 0C6 10.5 8.5 7.5 12 3.5z"/>',
  heart: '<path d="M12 20C5 15.5 3 12 3 8.8A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 9 1.8C21 12 19 15.5 12 20z"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4 3.5 2.5L16 12l4.5 4"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .8-1 1.7M12 16.8v.1"/>'
};
export const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

// ---------- Auswahl-Chips ----------

export const swatch = name => `<span class="dot" style="background:${COLORS[name]}"></span>`;

export function chip(label, pressed, onClick, extra = '') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'chip';
  button.setAttribute('aria-pressed', pressed);
  button.innerHTML = extra;
  button.append(label);
  button.onclick = onClick;
  return button;
}
// Chips neu zeichnen, ohne dass Tastatur-Nutzer die Stelle verlieren
export function fill(box, chips, fallback) {
  const index = [...box.children].indexOf(document.activeElement);
  const scroll = box.scrollLeft;
  box.replaceChildren(...chips);
  box.scrollLeft = scroll;
  if (index >= 0) (box.children[index] || box.lastElementChild || fallback)?.focus({ preventScroll: true });
}

// ---------- Panel von unten, schließt auch beim Tippen daneben ----------

export function openSheet(sheet) {
  sheet.onclick = event => { if (event.target === sheet) sheet.close(); };
  sheet.showModal();
}

// ---------- Kurze Meldung unten, optional mit Aktion ----------

let toastTimer;
export function showToast(text, actionLabel, action) {
  document.querySelector('.toast')?.remove();
  clearTimeout(toastTimer);
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  document.body.append(toast);
  const message = document.createElement('span');
  message.textContent = text;
  toast.append(message);
  if (action) {
    const button = document.createElement('button');
    button.textContent = actionLabel;
    button.onclick = () => { toast.remove(); action(); };
    toast.append(button);
  }
  toastTimer = setTimeout(() => toast.remove(), 7000);
}

// Speichern mit Fehlermeldung statt stillem Datenverlust. Gibt true zurück, wenn es geklappt hat.
export async function attempt(promise) {
  try { await promise; return true; } catch (error) {
    console.error(error);
    showToast(error?.name === 'QuotaExceededError' ? 'Speicher voll, nicht gesichert'
      : `Speichern hat nicht geklappt (${error?.name || 'unbekannter Fehler'})`);
    return false;
  }
}

// ---------- Datei teilen oder herunterladen ----------

// Auf dem iPhone öffnet sich das Teilen-Menü ("In Dateien sichern"), sonst lädt der Browser die Datei.
// Chrome teilt nur bestimmte Dateien, Sicherungen (JSON) gehören nicht dazu. Android lädt sie deshalb immer herunter.
// onDone läuft nur, wenn die Datei wirklich weitergegeben wurde.
// Verkaufsfotos (als Liste) landen auf Android auch als Download, denn das Teilen-Menü dort kann sie nicht in der Galerie ablegen.
export async function handOver(file, onDone = () => {}, retry = false) {
  const files = [file].flat();
  const downloadOnly = isAndroid && (Array.isArray(file) || file.type === 'application/json');
  if (!downloadOnly && navigator.canShare?.({ files })) {
    try { await navigator.share({ files }); onDone(); return; } catch (error) {
      if (error.name === 'AbortError') return;
      // Vorbereitung hat zu lange gedauert: iOS will dann noch einen Tipp
      // Klappt auch der nicht, wird die Datei heruntergeladen
      if (error.name === 'NotAllowedError' && !retry) { showToast('Datei ist fertig', 'Sichern', () => handOver(file, onDone, true)); return; }
    }
  }
  for (const each of files) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(each);
    link.download = each.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    if (files.length > 1) await new Promise(resolve => setTimeout(resolve, 300));   // sonst verschluckt der Browser Dateien
  }
  onDone();
}
