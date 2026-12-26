// Regeln für Outfits: welche Plätze es gibt, was wohin passt, wie das Bild liegt und wie der Würfel mischt
import { KINDS } from './store.js';
import { isAllYear } from './seasons.js';
import { UNSORTED, layerOf } from './types.js';
import { daysSince, escapeHtml, picture } from './ui.js';
import { isCutout } from './photo.js';
import { shapeOf } from './shape.js';

// optional: Platz, den man dazunehmen kann
export const SLOTS = [
  { key: 'jacket', label: 'Jacke', categories: ['Jacken'], optional: true },
  { key: 'top', label: 'Oberteil', categories: ['Shirts', 'Pullis', UNSORTED] },
  { key: 'under', label: 'Shirt drunter', categories: ['Shirts', 'Pullis', UNSORTED], optional: true },
  { key: 'pants', label: 'Unterteil', categories: ['Hosen', 'Röcke'] },
  { key: 'shoes', label: 'Schuhe', categories: ['Schuhe'] },
  // Extras: ein Platz pro Art, kind null heißt Sonstiges
  ...Object.entries(KINDS).map(([kind, label]) => ({ key: kind, label, categories: ['Extras'], kind, optional: true })),
  { key: 'extra', label: 'Sonstiges', categories: ['Extras'], kind: null, optional: true }
];
const EXTRAS = SLOTS.filter(slot => slot.categories.includes('Extras')).map(slot => slot.key);
const fits = (slot, item) => slot.categories.includes(item.category) && (slot.kind === undefined || slot.kind === (item.kind ?? null));
export const slotOf = item => SLOTS.find(slot => fits(slot, item));
export const isTop = category => SLOTS[1].categories.includes(category);
export const isBottom = category => ['Hosen', 'Röcke'].includes(category);
// Ohne Angabe wird geschätzt: Was fast so breit wie lang ist, ist kurz
export const legLength = item => item.legLength ?? (shapeOf(item)?.ratio > 0.75 ? 'short' : item.category === 'Röcke' ? 'knee' : 'long');

// ---------- Was passt auf welchen Platz? ----------

const goesUnder = item => layerOf(item) !== 'over';
const goesOver = item => layerOf(item) !== 'under';
const topsOf = items => items.filter(item => isTop(item.category));
// Zwei verschiedene Oberteile, von denen eins drüber und eins drunter passt
export const canLayer = items => topsOf(items).some(over => goesOver(over) && topsOf(items).some(under => under !== over && goesUnder(under)));

export function optionsFor(key, items, added, selected) {
  const tops = topsOf(items);
  if (key === 'top') return added.under ? tops.filter(item => goesOver(item) && tops.some(other => other !== item && goesUnder(other))) : tops;
  if (key === 'under') return tops.filter(item => goesUnder(item) && item.id !== selected.top);
  const slot = SLOTS.find(entry => entry.key === key);
  return items.filter(item => fits(slot, item));
}

// Verteilt Teile auf die Plätze. Bei zwei Oberteilen liegt das erste oben. null, wenn ein Platz doppelt belegt wäre.
export function place(parts) {
  const placed = {};
  for (const item of parts) {
    let { key } = slotOf(item);
    if (key === 'top' && placed.top) {
      if (layerOf(placed.top) === 'under' && goesOver(item)) { placed.under = placed.top; placed.top = item; continue; }
      key = 'under';
    }
    if (placed[key]) return null;
    placed[key] = item;
  }
  return placed;
}

// Extras liegen links in zwei Spalten, mit Jacke darunter. Unten links bleibt Platz für den Würfel.
function extraSpots(keys, jacket) {
  const rows = Math.ceil(keys.length / 2);
  const h = !jacket ? 26 : rows > 1 ? 15 : 22;
  const start = !jacket ? 14 : rows > 1 ? 48 : 54;
  return Object.fromEntries(keys.map((key, i) => {
    const alone = keys.length === 1 || (i === keys.length - 1 && i % 2 === 0);
    const small = key === 'jewelry' ? 0.85 : 1;   // Schmuck kleiner als eine Tasche, aber noch gut zu erkennen
    const y = start + Math.floor(i / 2) * (h + (jacket ? 0.5 : 4)) + h * (1 - small) / 2;
    return [key, { center: alone ? 25 : i % 2 ? 37 : 13, y, w: (alone ? 26 : 22) * small, h: h * small }];
  }));
}

// ---------- Outfit als Bild: Position der Teile in Prozent der Fläche ----------

// Verschiebt und skaliert ein Oberteil so, dass sein Saum zu einer Breite und Mitte passt.
// Die Größe ändert sich nur wenig, damit ein weiter Pullover weit bleibt.
function fitHem(spot, shape, target, [least, most], followEdge) {
  let h = Math.min(spot.h, spot.w / shape.ratio);
  const hem = h * shape.ratio * shape.width;
  h *= Math.min(1.08, Math.max(0.82, Math.min(most * target.width, Math.max(least * target.width, hem)) / hem));
  const bottom = spot.y + spot.h;
  h = Math.min(h, bottom - 1.5);   // nicht über den oberen Rand
  const w = h * shape.ratio;
  const drop = followEdge ? Math.min(6, h * (1 - shape.edge)) : 0;   // Ärmel hängen tiefer als der Saum
  Object.assign(spot, { w, h, y: bottom - h + drop, center: target.center + w * (0.5 - shape.center) });
  return { width: w * shape.width, center: target.center };
}

// Größe von Hose oder Rock. Kurze Teile bekommen eine passende Bundbreite, statt auf volle Beinlänge zu wachsen.
const WAIST = 18.5;
const LEG_HEIGHTS = { knee: [28, 36], short: [19, 31] };   // kleinste und größte Höhe
function bottomSize(item) {
  const heights = LEG_HEIGHTS[legLength(item)], shape = shapeOf(item);
  if (!heights) return { w: item.category === 'Röcke' ? 40 : 29, h: 50 };
  if (!shape) return { w: 34, h: heights[1] };
  const h = Math.min(40 / shape.ratio, Math.max(heights[0], Math.min(heights[1], WAIST / (shape.ratio * shape.width))));
  return { w: h * shape.ratio, h };
}

// Schuhe wirken immer gleich groß, ob ein Schuh von der Seite oder ein Paar von oben: gleiche Fläche statt fester Kasten.
const SHOE_AREA = 480, SHOE_WIDTH = 34, SHOE_HEIGHT = 25, SHOE_BOTTOM = 98.5;
function shoeSpot(item, body) {
  if (item.photo && !isCutout(item.photo)) return { center: body, y: SHOE_BOTTOM - 28, w: 36, h: 28 };   // mit Hintergrund ist der Schuh nur ein Teil des Fotos
  const shape = shapeOf(item);
  if (!shape) return { center: body, y: SHOE_BOTTOM - 21, w: 32, h: 21 };
  const { box } = shape;
  const ratio = shape.ratio * box.w / box.h;   // Seitenverhältnis der Schuhe selbst
  const seen = Math.min(SHOE_HEIGHT, SHOE_WIDTH / ratio, Math.sqrt(SHOE_AREA / ratio));   // sichtbare Höhe
  const h = seen / box.h, w = h * shape.ratio;
  return { center: body + w * (0.5 - box.x - box.w / 2), y: SHOE_BOTTOM - h * (box.y + box.h), w, h };
}

export function layout(parts) {
  const placed = place(parts);
  if (!placed) {
    // Ältere Outfits mit mehreren gleichen Teilen: einfach als Raster
    const columns = Math.ceil(Math.sqrt(parts.length)), rows = Math.ceil(parts.length / columns);
    return parts.map((item, i) => ({ key: '', item, x: (i % columns) * 100 / columns + 1, y: Math.floor(i / columns) * 100 / rows + 1, w: 100 / columns - 2, h: 100 / rows - 2 }));
  }
  const extras = EXTRAS.filter(key => placed[key]);
  const side = placed.jacket || extras.length;
  const body = side ? 73 : 50;      // Mitte von Oberteil, Hose und Schuhen
  const wide = side ? 50 : 70;      // Platz für ausgebreitete Ärmel
  // Die Höhe folgt der echten Länge: 1 % sind etwa 2 cm. Nur Schuhe sind größer, sonst gehen sie unter.
  const isPlain = key => placed[key].photo && !isCutout(placed[key].photo);
  const long = placed.under || (placed.top && layerOf(placed.top) === 'over');
  const spots = {
    jacket: { center: 25, y: 3, w: 46, h: 44 },
    ...extraSpots(extras, placed.jacket),
    pants: { center: body, y: 37, ...(placed.pants && bottomSize(placed.pants)), at: 'top' },   // der Bund steckt unter dem Oberteil
    under: { center: body, y: 9.5, w: wide, h: 36, at: 'bottom', hem: true },   // schaut unten heraus
    top: { center: body, y: long ? 2 : 6, w: wide, h: long ? 40 : 36, at: 'bottom' },
    shoes: { ...(placed.shoes && shoeSpot(placed.shoes, body)), at: 'bottom' }
  };
  // Fotos mit Hintergrund brauchen mehr Platz, sonst ist das Teil darauf kaum zu erkennen
  if (extras.length === 1 && isPlain(extras[0])) Object.assign(spots[extras[0]], { y: placed.jacket ? 49 : 14, w: 34, h: 32 });
  // Saum am Hosenbund ausrichten, das Shirt drunter am Saum darüber
  const [pants, top, under] = ['pants', 'top', 'under'].map(key => placed[key] && shapeOf(placed[key]));
  let hem = null;
  if (pants) {
    const w = Math.min(spots.pants.w, spots.pants.h * pants.ratio);
    hem = { width: w * pants.width, center: body + w * (pants.center - 0.5) };
  }
  if (top && hem) {
    const waist = hem;
    hem = fitHem(spots.top, top, waist, [1.06, 1.16], true);
    // Ist der Saum immer noch schmaler als der Bund, wird die Hose etwas kleiner
    const factor = Math.max(0.88, Math.min(1, hem.width / (1.06 * waist.width)));
    const h = Math.min(spots.pants.h, spots.pants.w / pants.ratio) * factor, w = h * pants.ratio;
    Object.assign(spots.pants, { w, h, center: waist.center + w * (0.5 - pants.center) });
    if (legLength(placed.pants) === 'long') spots.shoes.y -= h / factor - h;   // bei langen Hosen rücken die Schuhe mit
  } else if (top) {
    const w = Math.min(spots.top.w, spots.top.h * top.ratio);
    hem = { width: w * top.width, center: body + w * (top.center - 0.5) };
  }
  if (under && hem) fitHem(spots.under, under, hem, top ? [0.9, 0.98] : [1.06, 1.16], false);
  // Reihenfolge = was hinten liegt, kommt zuerst
  return Object.entries(spots).filter(([key]) => placed[key]).map(([key, { center, w, ...spot }]) => ({ key, item: placed[key], x: center - w / 2, w, ...spot }));
}

// tag und attributes machen die Teile auf der Outfit-Seite antippbar
export const figure = (parts, tag = 'span', attributes = () => '') => `<span class="figure">${layout(parts).map(({ key, item, x, y, w, h, at, hem }) =>
  `<${tag} class="piece${isCutout(item.photo) ? '' : ' plain'}${at ? ` at-${at}` : ''}${hem ? ' hem' : ''}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" ${attributes(key, item)}>${picture(item)}${tag === 'button' ? `<span class="visually-hidden">${escapeHtml(item.name)}</span>` : ''}</${tag}>`).join('')}</span>`;

// ---------- Würfel ----------

const CALM = ['Schwarz', 'Grau', 'Weiß', 'Beige', 'Braun', 'Dunkelblau'];
const SAME = { Hellblau: 'Blau', Weinrot: 'Rot' };   // zählen beim Mischen als eine Farbe
const isCalm = item => CALM.includes(item.color) || (isBottom(item.category) && ['Blau', 'Hellblau'].includes(item.color));   // Jeans passen zu allem
const anyOf = list => list[Math.floor(Math.random() * list.length)];
let recent = [];   // zuletzt gewürfelte Outfits, damit nicht dauernd dasselbe kommt

// Genau richtig +1, falsche Jahreszeit -1,5. Was immer passt oder dazwischen liegt, zählt nicht.
function seasonPoints(item, weather) {
  if (!weather || isAllYear(item)) return 0;
  const { temp } = weather, has = season => item.seasons.includes(season);
  if (temp < 8) return has('Winter') ? 1 : has('Sommer') ? -1.5 : 0;
  if (temp < 14) return has('Sommer') && item.seasons.length === 1 ? -1.5 : 0;
  if (temp >= 22) return has('Sommer') ? 1 : has('Winter') ? -1.5 : 0;
  return 0;
}

// Höher ist besser: lange nicht getragen, höchstens eine kräftige Farbe, passende Saison
export function score(parts, weather) {
  const rest = parts.reduce((total, item) => total + Math.min(60, item.lastWorn ? daysSince(item.lastWorn) : 60), 0) / parts.length / 30;
  const loud = parts.filter(item => !isCalm(item));
  const colors = new Set(loud.map(item => SAME[item.color] ?? item.color)).size + Math.max(0, loud.filter(item => item.color === 'Bunt').length - 1);
  return rest - 2 * Math.max(0, colors - 1) + parts.reduce((total, item) => total + seasonPoints(item, weather), 0);
}

// Mischt alles, was nicht festgehalten ist. weather darf null sein, dann bleiben die Plätze wie gewählt.
export function roll({ items, added, selected, locked, weather }) {
  const plan = { ...added };
  const has = key => optionsFor(key, items, {}, {}).length > 0;
  const warm = weather && weather.temp >= 22;
  if (weather) {
    if (weather.jacket) plan.jacket = plan.jacket || has('jacket');
    else if (warm && !locked.has('jacket')) plan.jacket = false;
    const top = locked.has('top') && items.find(item => item.id === selected.top);
    if (weather.temp < 14 && canLayer(items) && !(top && !goesOver(top))) plan.under = true;
    else if (warm && !locked.has('under')) plan.under = false;
  }
  const keys = SLOTS.filter(slot => (!slot.optional || plan[slot.key]) && has(slot.key)).map(slot => slot.key);

  let best = null;
  for (let i = 0; i < 80; i++) {
    const pick = { ...selected };
    let possible = true;
    for (const key of keys) {
      if (locked.has(key)) continue;
      let options = optionsFor(key, items, plan, pick);
      // Das festgehaltene Shirt darf nicht gleichzeitig oben liegen
      if (key === 'top' && plan.under && locked.has('under')) options = options.filter(item => item.id !== selected.under);
      if (key === 'top' && warm && !plan.under && options.some(goesUnder)) options = options.filter(goesUnder);
      if (!options.length) { possible = false; break; }
      pick[key] = anyOf(options).id;
    }
    if (!possible) continue;
    const ids = keys.map(key => pick[key]);
    const name = ids.join();
    const points = score(ids.map(id => items.find(item => item.id === id)), weather) + Math.random() * 1.5
      - (recent.includes(name) ? 5 : 0) - 0.3 * keys.filter(key => !locked.has(key) && pick[key] === selected[key]).length;
    if (!best || points > best.points) best = { points, name, selected: pick };
  }
  if (!best) return { added, selected };
  recent = [best.name, ...recent].slice(0, 5);
  return { added: plan, selected: best.selected };
}
