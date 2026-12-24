// Regeln für Outfits: welche Plätze es gibt, was wohin passt, wie das Bild liegt und wie der Würfel mischt
import { daysSince, escapeHtml, picture } from './ui.js';
import { isCutout } from './photo.js';

// optional: Platz, den man dazunehmen kann
export const SLOTS = [
  { key: 'jacket', label: 'Jacke', categories: ['Jacken'], optional: true },
  { key: 'top', label: 'Oberteil', categories: ['Oberteile', 'Trikots'] },
  { key: 'under', label: 'Shirt drunter', categories: ['Oberteile', 'Trikots'], optional: true },
  { key: 'pants', label: 'Hose', categories: ['Hosen'] },
  { key: 'shoes', label: 'Schuhe', categories: ['Schuhe'] },
  { key: 'extra', label: 'Extra', categories: ['Extras'], optional: true }
];
export const slotOf = item => SLOTS.find(slot => slot.categories.includes(item.category));
export const isTop = category => SLOTS[1].categories.includes(category);

// ---------- Was passt auf welchen Platz? ----------

const goesUnder = item => item.layer !== 'over';
const goesOver = item => item.layer !== 'under';
const topsOf = items => items.filter(item => isTop(item.category));
// Zwei verschiedene Oberteile, von denen eins drüber und eins drunter passt
export const canLayer = items => topsOf(items).some(over => goesOver(over) && topsOf(items).some(under => under !== over && goesUnder(under)));

export function optionsFor(key, items, added, selected) {
  const tops = topsOf(items);
  if (key === 'top') return added.under ? tops.filter(item => goesOver(item) && tops.some(other => other !== item && goesUnder(other))) : tops;
  if (key === 'under') return tops.filter(item => goesUnder(item) && item.id !== selected.top);
  const slot = SLOTS.find(entry => entry.key === key);
  return items.filter(item => slot.categories.includes(item.category));
}

// Verteilt Teile auf die Plätze. Bei zwei Oberteilen liegt das erste oben. null, wenn ein Platz doppelt belegt wäre.
export function place(parts) {
  const placed = {};
  for (const item of parts) {
    let { key } = slotOf(item);
    if (key === 'top' && placed.top) {
      if (placed.top.layer === 'under' && goesOver(item)) { placed.under = placed.top; placed.top = item; continue; }
      key = 'under';
    }
    if (placed[key]) return null;
    placed[key] = item;
  }
  return placed;
}

// ---------- Outfit als Bild: Position der Teile in Prozent der Fläche ----------

export function layout(parts) {
  const placed = place(parts);
  if (!placed) {
    // Ältere Outfits mit mehreren gleichen Teilen: einfach als Raster
    const columns = Math.ceil(Math.sqrt(parts.length)), rows = Math.ceil(parts.length / columns);
    return parts.map((item, i) => ({ key: '', item, x: (i % columns) * 100 / columns + 1, y: Math.floor(i / columns) * 100 / rows + 1, w: 100 / columns - 2, h: 100 / rows - 2 }));
  }
  const body = placed.jacket || placed.extra ? 72 : 50;   // Mitte von Oberteil, Hose und Schuhen
  const spots = {
    jacket: [25, 3, 46, 45],
    extra: [24, 50, 32, 31],
    under: [body, 10, 48, 41],   // liegt hinter dem Oberteil und schaut unten heraus
    pants: [body, placed.under ? 49 : 44, 42, placed.under ? 32 : 37],
    shoes: [body, 81, 36, 17],
    top: [body, 2, 50, 42]
  };
  // Reihenfolge = was hinten liegt, kommt zuerst
  return Object.entries(spots).filter(([key]) => placed[key]).map(([key, [center, y, w, h]]) => ({ key, item: placed[key], x: center - w / 2, y, w, h }));
}

// tag und attributes machen die Teile auf der Outfit-Seite antippbar
export const figure = (parts, tag = 'span', attributes = () => '') => `<span class="figure">${layout(parts).map(({ key, item, x, y, w, h }) =>
  `<${tag} class="piece${isCutout(item.photo) ? '' : ' plain'}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" ${attributes(key, item)}>${picture(item)}${tag === 'button' ? `<span class="visually-hidden">${escapeHtml(item.name)}</span>` : ''}</${tag}>`).join('')}</span>`;

// ---------- Würfel ----------

const CALM = ['Schwarz', 'Grau', 'Weiß', 'Beige', 'Braun'];
const isCalm = item => CALM.includes(item.color) || (item.category === 'Hosen' && item.color === 'Blau');   // Jeans passen zu allem
const anyOf = list => list[Math.floor(Math.random() * list.length)];
let recent = [];   // zuletzt gewürfelte Outfits, damit nicht dauernd dasselbe kommt

// Höher ist besser: lange nicht getragen, höchstens eine kräftige Farbe, passende Saison
export function score(parts, weather) {
  const rest = parts.reduce((total, item) => total + Math.min(60, item.lastWorn ? daysSince(item.lastWorn) : 60), 0) / parts.length / 30;
  const loud = parts.filter(item => !isCalm(item));
  const colors = new Set(loud.map(item => item.color)).size + Math.max(0, loud.filter(item => item.color === 'Bunt').length - 1);
  const [rightSeason, wrongSeason] = !weather ? [] : weather.temp < 8 ? ['Winter', 'Sommer'] : weather.temp < 14 ? [null, 'Sommer'] : weather.temp >= 22 ? ['Sommer', 'Winter'] : [];
  const inSeason = season => parts.filter(item => season && item.season === season).length;
  return rest - 2 * Math.max(0, colors - 1) + inSeason(rightSeason) - 1.5 * inSeason(wrongSeason);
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
      if (key === 'top' && warm && !plan.under && options.some(item => item.layer !== 'over')) options = options.filter(item => item.layer !== 'over');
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
