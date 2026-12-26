// Farbe vom Foto: Man tippt auf den Stoff, die App sucht die ähnlichste Farbe aus der Palette
import { $, fill, chip, icon, openSheet, photoUrl, swatch } from './ui.js';

// Zu jeder Farbe ein paar typische Stoffe, hell und im Schatten. „Bunt“ wählt man selbst.
const FABRICS = {
  Schwarz: ['#17171A', '#2E2E34', '#3A3A3E'], Grau: ['#6B6B70', '#8C8C94', '#B4B4B8'], 'Weiß': ['#FBFAF6', '#E6E5E0', '#D8D8D6'],
  Beige: ['#CDB891', '#E3D5BC', '#B9A383'], Braun: ['#74523A', '#4A3223', '#96683F'],
  Rot: ['#B93038', '#D8362F'], Weinrot: ['#6B1E2C', '#822B3A'], Rosa: ['#F0B4C4', '#E887A6', '#D94F8A'], Orange: ['#E4762B', '#F0923C'],
  Gelb: ['#D9A928', '#F2D23C', '#F4E38A', '#A87C1E', '#8A6218'], 'Grün': ['#6B7A45', '#3F8F4B', '#24502F', '#9DB56B'], 'Türkis': ['#2BA6A0', '#67C8C2', '#147A7C'],
  Hellblau: ['#9CC3E6', '#6FA3D4', '#A9BCD0'], Blau: ['#2A47A8', '#2F62C4', '#4A6A9C'], Dunkelblau: ['#1E2A4A', '#26354F', '#2E3F5E', '#18212D'],
  Lila: ['#7A4AA6', '#B79AD8', '#4F2C6E']
};

// OKLab: ein Farbraum, in dem gleiche Abstände für das Auge ähnlich groß wirken
function lab([red, green, blue]) {
  const [r, g, b] = [red, green, blue].map(value => { const c = value / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
const SAMPLES = Object.entries(FABRICS).flatMap(([name, list]) => list.map(hex => [name, lab([1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)))]));

// Alle Farben, die ähnlichste zuerst. Helligkeit zählt weniger, denn sie hängt vom Licht ab.
export function similarColors(rgb) {
  const [l, a, b] = lab(rgb), best = new Map();
  for (const [name, [l2, a2, b2]] of SAMPLES) {
    const distance = Math.hypot((l - l2) * 0.5, a - a2, b - b2);
    if (!(best.get(name) <= distance)) best.set(name, distance);
  }
  return [...best].sort((x, y) => x[1] - y[1]).map(([name]) => name);
}

// Mittlere Farbe rund um einen Punkt (0 bis 1), null neben dem Stoff. Der Median übersieht Nähte und kleine Aufdrucke.
export function colorAt(canvas, x, y) {
  const size = Math.max(5, Math.round(Math.max(canvas.width, canvas.height) * 0.05));
  const left = Math.round(x * canvas.width - size / 2), top = Math.round(y * canvas.height - size / 2);
  const { data } = canvas.getContext('2d', { willReadFrequently: true }).getImageData(left, top, size, size);
  const pixels = [];
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 200) pixels.push([data[i], data[i + 1], data[i + 2]]);
  if (pixels.length < size * size * 0.2) return null;
  return [0, 1, 2].map(channel => pixels.map(pixel => pixel[channel]).sort((p, q) => p - q)[pixels.length >> 1]);
}

async function drawPhoto(canvas, photo) {
  const image = new Image();
  image.src = photoUrl(photo);
  await image.decode();
  const [width, height] = [image.naturalWidth || 400, image.naturalHeight || 400], scale = 600 / Math.max(width, height);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.getContext('2d', { willReadFrequently: true }).drawImage(image, 0, 0, canvas.width, canvas.height);
}

// Schätzt die Farbe ohne Antippen: die häufigste an mehreren Stellen in der Mitte
export async function guessColor(photo) {
  const canvas = document.createElement('canvas'), votes = {};
  await drawPhoto(canvas, photo);
  const spots = [0.3, 0.4, 0.5, 0.6, 0.7];
  for (const x of spots) for (const y of spots) {
    const rgb = colorAt(canvas, x, y);
    if (rgb) { const [name] = similarColors(rgb); votes[name] = (votes[name] ?? 0) + 1; }
  }
  return Object.keys(votes).sort((a, b) => votes[b] - votes[a])[0] ?? 'Bunt';
}

export const colorSheet = `<dialog class="sheet" id="color-sheet" aria-labelledby="color-title">
    <div class="grip"></div>
    <div class="sale-head"><h2 id="color-title">Farbe vom Foto</h2><button type="button" class="round" id="color-close" aria-label="Schließen">${icon('close')}</button></div>
    <div class="color-photo"><span id="color-box"><canvas id="color-canvas"></canvas><i id="color-mark" hidden></i></span></div>
    <p class="muted" id="color-text" role="status"></p>
    <div class="wrap" id="color-found" role="group" aria-label="Ähnliche Farben"></div>
    <div class="actions"><button type="button" class="pill primary" id="color-take">Übernehmen</button></div>
  </dialog>`;

export async function pickColor(photo, onTake) {
  const canvas = $('color-canvas');
  await drawPhoto(canvas, photo);
  if (!canvas.isConnected) return;   // Screen inzwischen verlassen

  let chosen = null;
  function show(names, text) {
    $('color-text').textContent = text;
    $('color-take').disabled = !chosen;
    fill($('color-found'), names.map(name => chip(name, name === chosen, () => { chosen = name; show(names, text); }, swatch(name))));
  }
  $('color-mark').hidden = true;
  show([], 'Tipp auf eine helle, glatte Stelle vom Stoff.');
  canvas.onclick = event => {
    const box = canvas.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width, y = (event.clientY - box.top) / box.height;
    const rgb = colorAt(canvas, x, y), mark = $('color-mark');
    mark.hidden = !rgb;
    if (!rgb) { chosen = null; show([], 'Da ist kein Stoff. Tipp auf das Teil.'); return; }
    Object.assign(mark.style, { left: `${x * 100}%`, top: `${y * 100}%`, background: `rgb(${rgb.join()})` });
    const names = similarColors(rgb).slice(0, 3);
    [chosen] = names;
    show(names, 'Das passt am besten. Oder nimm eine andere:');
  };
  $('color-close').onclick = () => $('color-sheet').close();
  $('color-take').onclick = () => { $('color-sheet').close(); onTake(chosen); };
  openSheet($('color-sheet'));
}
