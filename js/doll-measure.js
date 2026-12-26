// Findet Hals, Ärmel, Hosenbeine und Schuhspitze in einem Ausschnitt, nur anhand der durchsichtigen Fläche.
// Alle Ergebnisse in Anteilen des Bildes (0 bis 1). Was unsicher ist, fehlt: dann zeichnet die Puppe dort nichts.
import { photoUrl } from './ui.js';

const SIZE = 200;

async function maskOf(photo) {
  const image = new Image();
  image.src = photoUrl(photo);
  await image.decode();
  const scale = SIZE / Math.max(image.naturalWidth, image.naturalHeight);
  const w = Math.max(1, Math.round(image.naturalWidth * scale)), h = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0, w, h);
  const { data } = context.getImageData(0, 0, w, h);
  return { w, h, ratio: image.naturalWidth / image.naturalHeight, full: (x, y) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 127 };
}

// Zusammenhängende Stücke einer Zeile als [von, bis]
function runs(mask, y) {
  const list = [];
  for (let x = 0; x < mask.w; x++) {
    if (!mask.full(x, y)) continue;
    if (list.length && list.at(-1)[1] === x - 1) list.at(-1)[1] = x; else list.push([x, x]);
  }
  return list.filter(([a, b]) => b - a >= 3);
}
const median = list => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
const mean = list => list.reduce((sum, value) => sum + value, 0) / list.length;
const middle = points => [mean(points.map(p => p[0])), mean(points.map(p => p[1]))];

export async function measureTop(photo) {
  const mask = await maskOf(photo), { w, h } = mask;
  // Rumpf: so breit wie der Saum
  const hems = [];
  for (let y = Math.floor(h * 0.92); y < h * 0.98; y++) hems.push(...runs(mask, y).sort((a, b) => (b[1] - b[0]) - (a[1] - a[0])).slice(0, 1));
  if (!hems.length) return { ratio: mask.ratio, sleeves: [] };
  const left = median(hems.map(run => run[0])), right = median(hems.map(run => run[1])), hem = right - left;
  const topAt = x => { for (let y = 0; y < h; y++) if (mask.full(Math.round(x), y)) return y; return h; };

  // Kapuze: die Mitte ragt weit über die Schultern
  const center = (left + right) / 2, shoulder = (topAt(center - hem * 0.42) + topAt(center + hem * 0.42)) / 2;
  let peak = h;
  for (let x = Math.round(center - hem * 0.25); x < center + hem * 0.25; x++) peak = Math.min(peak, topAt(x));
  const hood = shoulder - peak > hem * 0.22;
  const edges = [];
  for (let y = peak; y < peak + hem * (hood ? 0.25 : 0.05); y++) {
    const inside = runs(mask, y).filter(([a, b]) => b > left && a < right);
    if (inside.length) edges.push([Math.max(left, inside[0][0]), Math.min(right, inside.at(-1)[1])]);
  }
  const neck = [mean(edges.map(([a, b]) => (a + b) / 2)), hood ? shoulder + hem * 0.03 : topAt(center) + hem * 0.12];

  const sleeves = [-1, 1].map(side => sleeveOf(mask, side < 0 ? left - 1 : right + 1, side, hem, shoulder));
  return { ratio: mask.ratio, hood, neck: [neck[0] / w, neck[1] / h], torso: [left / w, right / w],
    sleeves: sleeves.map(sleeve => sleeve && { ...sleeve, x: sleeve.x / w, y: sleeve.y / h }) };
}

// Folgt dem Ärmel von der Schulter bis zu seinem Ende. Gibt null zurück, wenn er auf dem Rumpf endet (Hand in der Hüfte).
function sleeveOf({ w, h, full }, border, side, hem, shoulder) {
  // Schmale Streifen neben dem Saum gehören noch zum Rumpf und nicht zum Ärmel
  const thin = hem * 0.08, reach = [];
  for (let y = 0; y < h; y++) { let count = 0; while (full(border + side * count, y)) count++; reach.push(count); }
  const outside = (x, y) => { const away = (x - border) * side; return away >= 0 && (away >= reach[y] || reach[y] > thin); };
  const start = [];
  for (let y = 0; y < h; y++) if (reach[y] > thin && (!start.length || y - start[0][1] < hem * 0.3)) start.push([border, y]);
  if (!start.length || start[0][1] > shoulder + (h - shoulder) * 0.5) return null;

  const steps = new Map(start.map(([x, y]) => [y * w + x, 0]));
  const queue = [...start];
  for (let i = 0; i < queue.length; i++) {
    const [x, y] = queue[i], next = steps.get(y * w + x) + 1;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const nx = x + dx, ny = y + dy, key = ny * w + nx;
      if (full(nx, ny) && outside(nx, ny) && !steps.has(key)) { steps.set(key, next); queue.push([nx, ny]); }
    }
  }
  const far = steps.get(queue.at(-1)[1] * w + queue.at(-1)[0]);
  if (far < hem * 0.08) return null;
  const between = (from, to) => queue.filter(([x, y]) => { const step = steps.get(y * w + x); return step >= from && step <= to; });
  // Kurz heißt: kaum länger als breit, nicht über die Schulter gehoben und nicht bis zur Hüfte
  const rows = queue.map(([, y]) => y), highest = Math.min(...rows), lowest = Math.max(...rows);
  const short = far * far / queue.length < 1.9 && highest > shoulder - hem * 0.1 && lowest < shoulder + (h - shoulder) * 0.62;
  if (short) { const [x, y] = middle(queue); return { short, x, y, angle: 0 }; }

  // Erhobener Arm: das Bündchen ist oben, auch wenn der Ellenbogen weiter weg liegt
  if (highest < shoulder - hem * 0.1) {
    const [x, y] = middle(queue.filter(point => point[1] < highest + hem * 0.1));
    const lower = queue.filter(point => point[1] > y + hem * 0.2 && point[1] < y + hem * 0.35 && Math.abs(point[0] - x) < hem * 0.25);
    const from = lower.length ? middle(lower) : [x, y + 1];
    return { short, x, y, angle: Math.atan2(from[0] - x, y - from[1]) * 180 / Math.PI };
  }
  // Dick und kurz, aber zu tief für ein T-Shirt: der Ärmel ist zurückgeklappt, das Bündchen liegt irgendwo auf dem Stoff
  if (far * far / queue.length < 1.9) return null;

  const cuff = between(far - hem * 0.1, far), end = middle(cuff);
  // Endet der Ärmel unten direkt am Rumpf, liegt das Bündchen auf dem Stoff
  if (end[1] > shoulder + (h - shoulder) * 0.4 && cuff.some(([x]) => Math.abs(x - border) < 2)) return null;
  const before = middle(between(far - hem * 0.4, far - hem * 0.25));
  return { short, x: end[0], y: end[1], angle: Math.atan2(before[0] - end[0], end[1] - before[1]) * 180 / Math.PI };
}

export async function measureBottom(photo) {
  const mask = await maskOf(photo), { w, h } = mask;
  // Zwei Hosenbeine: weiter unten liegt eine Lücke zwischen zwei breiten Stücken
  let crotch = h, count = 0;
  for (let y = Math.floor(h * 0.25); y < h; y++) {
    const wide = runs(mask, y).filter(([a, b]) => b - a > w * 0.12);
    if (wide.length === 2) { count++; crotch = Math.min(crotch, y); }
  }
  const tops = [];
  for (let y = Math.floor(h * 0.03); y < h * 0.1; y++) { const row = runs(mask, y); if (row.length) tops.push((row[0][0] + row.at(-1)[1]) / 2); }
  const waist = tops.length ? median(tops) : w / 2;
  let legs;
  if (count > h * 0.12) {
    const parts = [[], []];
    for (let y = crotch; y < h; y++) {
      const wide = runs(mask, y).filter(([a, b]) => b - a > w * 0.06);
      if (wide.length === 2) wide.forEach((run, i) => parts[i].push([(run[0] + run[1]) / 2, y]));
      else if (wide.length === 1 && parts[0].length) {
        const x = (wide[0][0] + wide[0][1]) / 2;   // ein Bein ist länger: dem näheren zuordnen
        parts[Math.abs(x - parts[0].at(-1)[0]) < Math.abs(x - parts[1].at(-1)[0]) ? 0 : 1].push([x, y]);
      }
    }
    legs = parts.map(part => { const bottom = part.at(-1)[1]; return middle(part.filter(([, y]) => y > bottom - h * 0.06)); });
  } else {
    const row = runs(mask, Math.floor(h * 0.93)), a = row[0]?.[0] ?? 0, b = row.at(-1)?.[1] ?? w;
    legs = [-1, 1].map(side => [(a + b) / 2 + side * (b - a) * 0.16, h * 0.93]);
  }
  return { ratio: mask.ratio, trousers: count > h * 0.12, waist: waist / w, legs: legs.map(([x, y]) => [x / w, y / h]) };
}

// Was ein Schuh oder eine Kopfbedeckung wirklich füllt, dazu Schuhspitze und Mitte der Kappe
export async function measureSmall(photo) {
  const mask = await maskOf(photo), { w, h, full } = mask;
  const used = (length, test) => { const list = Array.from({ length }, (_, i) => i).filter(test); return list.length ? [list[0], list.at(-1) + 1] : [0, length]; };
  const share = (count, other) => count > other * 0.04;   // einzelne Krümel zählen nicht
  const countX = x => { let sum = 0; for (let y = 0; y < h; y++) sum += full(x, y); return sum; };
  const countY = y => { let sum = 0; for (let x = 0; x < w; x++) sum += full(x, y); return sum; };
  const [left, right] = used(w, x => share(countX(x), h)), [top, bottom] = used(h, y => share(countY(y), w));
  // Seitlicher Schuh: Beim Schaft ist er höher als an der Spitze
  const third = Math.max(1, Math.round((right - left) / 3));
  const area = from => { let sum = 0; for (let x = from; x < from + third; x++) sum += countX(x); return sum; };
  const crown = [];
  for (let y = Math.round(top + (bottom - top) * 0.15); y < top + (bottom - top) * 0.45; y++) { const row = runs(mask, y); if (row.length) crown.push([row[0][0], row.at(-1)[1]]); }
  const dome = crown.length ? [median(crown.map(row => row[0])), median(crown.map(row => row[1]))] : [left, right];
  return { ratio: mask.ratio, box: { x: left / w, y: top / h, w: (right - left) / w, h: (bottom - top) / h }, toeLeft: area(right - third) > area(left), dome: [dome[0] / w, dome[1] / w] };
}
