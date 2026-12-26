// Misst bei Ausschnitten, wie breit Saum und Hosenbund sind und wo ihre Mitte liegt. Damit passen Oberteil und Hose im Outfit-Bild zusammen.
// Bei Schuhen misst sie, welchen Teil des Bildes sie wirklich füllen.
import { photoUrl } from './ui.js';
import { isCutout } from './photo.js';
import { isBottom, isTop } from './outfit.js';

const SIZE = 200;              // so klein reicht zum Messen und geht schnell
const shapes = new WeakMap();  // Foto → Maße, null wenn es sich nicht messen lässt
const median = list => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

const measurable = item => isCutout(item.photo) && (isTop(item.category) || isBottom(item.category) || item.category === 'Schuhe');
export const shapeOf = item => (item.photo && shapes.get(item.photo)) || null;

async function measure(item) {
  const image = new Image();
  image.src = photoUrl(item.photo);
  await image.decode();
  const scale = SIZE / Math.max(image.naturalWidth, image.naturalHeight);
  const width = Math.max(1, Math.round(image.naturalWidth * scale)), height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0, width, height);
  const { data } = context.getImageData(0, 0, width, height);
  const solid = (x, y) => data[(y * width + x) * 4 + 3] > 128;

  if (item.category === 'Schuhe') {
    // Einzelne Krümel am Rand zählen nicht, sonst wirken die Schuhe zu klein
    const columns = Array(width).fill(0), lines = Array(height).fill(0);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (solid(x, y)) { columns[x]++; lines[y]++; }
    const span = counts => {
      const most = Math.max(...counts) * 0.15, used = counts.map((count, i) => (count > most ? i : -1)).filter(i => i >= 0);
      return used.length ? [used[0], used.at(-1) + 1] : null;
    };
    const across = span(columns), down = span(lines);
    return across && down ? { ratio: width / height, box: { x: across[0] / width, y: down[0] / height, w: (across[1] - across[0]) / width, h: (down[1] - down[0]) / height } } : null;
  }

  // Längstes Stück Stoff ohne Lücke. So zählen Ärmel neben dem Saum nicht mit.
  const longest = y => {
    let best = [0, 0], from = -1;
    for (let x = 0; x <= width; x++) {
      if (x < width && solid(x, y)) { if (from < 0) from = x; } else if (from >= 0) {
        if (x - from > best[1] - best[0]) best = [from, x];
        from = -1;
      }
    }
    return best;
  };
  // Ganze Breite, denn ein offener Hosenbund hat Lücken
  const outer = y => {
    let from = width, to = 0;
    for (let x = 0; x < width; x++) if (solid(x, y)) { from = Math.min(from, x); to = x + 1; }
    return [from, to];
  };
  const rows = (from, to) => Array.from({ length: Math.max(1, Math.round(height * to) - Math.round(height * from)) }, (_, i) => Math.min(height - 1, Math.round(height * from) + i));
  const length = ([from, to]) => to - from;

  let edge = 1, spans;
  if (isTop(item.category)) {
    // Der Saum ist die unterste breite Zeile. Hängende Ärmel darunter sind schmaler.
    const body = median(rows(0.5, 0.8).map(y => length(longest(y))));
    let y = height - 1;
    while (y > height * 0.6 && length(longest(y)) < body * 0.6) y--;
    edge = (y + 1) / height;
    spans = rows(edge - 0.08, edge - 0.02).map(longest);
  } else spans = rows(0.03, 0.1).map(outer);
  spans = spans.filter(span => length(span) > 0);
  if (!spans.length) return null;
  const left = median(spans.map(span => span[0])), right = median(spans.map(span => span[1]));
  if (right - left < width * 0.15) return null;
  return { ratio: width / height, width: (right - left) / width, center: (left + right) / 2 / width, edge };
}

// Misst alles, was noch fehlt, und meldet, ob etwas dazugekommen ist
export async function measureShapes(items) {
  let added = false;
  for (const item of items) {
    if (!measurable(item) || shapes.has(item.photo)) continue;
    let shape = null;
    try { shape = await measure(item); } catch (e) { console.warn('Ausschnitt nicht messbar:', e); }
    shapes.set(item.photo, shape);
    added = true;
  }
  return added;
}
