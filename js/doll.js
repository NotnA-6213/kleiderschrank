// Zeigt ein Outfit wie getragen: gezeichnete Puppe hinter den Teilen, dazu etwas Schatten auf dem Stoff
import { escapeHtml, photoUrl, picture } from './ui.js';
import { isCutout } from './photo.js';
import { isBottom, isTop, layout, place } from './outfit.js';
import { measureShapes, shapeOf } from './shape.js';
import { measureBottom, measureSmall, measureTop } from './doll-measure.js';

const marks = new WeakMap();   // Foto → Messwerte, null wenn es sich nicht messen lässt
const markOf = item => (item?.photo && marks.get(item.photo)) || null;
const measureFor = item => (isTop(item.category) ? measureTop : isBottom(item.category) ? measureBottom
  : item.category === 'Schuhe' || item.kind === 'head' ? measureSmall : null);

export async function measureDoll(items) {
  await measureShapes(items);
  for (const item of items) {
    const measure = measureFor(item);
    if (!measure || !isCutout(item.photo) || marks.has(item.photo)) continue;
    let mark = null;
    try { mark = await measure(item.photo); } catch (e) { console.warn('Ausschnitt nicht messbar:', e); }
    marks.set(item.photo, mark);
  }
}

// Ein einzelner Schuh wird zum Paar gespiegelt. Beispiele aus älteren Versionen haben die Angabe noch nicht.
const isSingle = item => item.pair === false || (item.pair == null && item.example);
export const asksForPair = parts => parts.find(item => item.category === 'Schuhe' && item.pair == null && !item.example);

// Warum die Puppe diese Teile nicht anziehen kann, sonst leer
export function dollProblem(parts) {
  const placed = place(parts) || {};
  if (!placed.top || !placed.pants) return 'Für die Puppe brauchst du ein Oberteil und eine Hose oder einen Rock.';
  const flat = [placed.top, placed.pants].find(item => !isCutout(item.photo));
  if (flat) return `„${flat.name}“ hat noch einen Hintergrund. Die Puppe braucht Ausschnitte.`;
  const odd = [placed.top, placed.pants].find(item => !shapeOf(item) || !(markOf(item)?.neck || markOf(item)?.legs));
  return odd ? `Bei „${odd.name}“ erkennt die App die Form nicht. Leg es glatt hin und schneide es neu aus.` : '';
}

// ---------- Zeichnen, alles in Prozent der Fläche ----------

const n = value => value.toFixed(2);

// Das Bild füllt seinen Platz nicht immer ganz aus: hier liegt es wirklich
function placeOf({ item, x, y, w, h, at }) {
  const { ratio } = markOf(item), width = Math.min(w, h * ratio), height = width / ratio;
  return { x: x + (w - width) / 2, y: at === 'top' ? y : at === 'bottom' ? y + h - height : y + (h - height) / 2, w: width, h: height };
}
const point = (spot, [px, py]) => { const real = placeOf(spot); return [real.x + px * real.w, real.y + py * real.h]; };

function limb([ax, ay], [bx, by], from, to, bend = 0) {
  const mx = (ax + bx) / 2 + bend, my = (ay + by) / 2, mid = (from + to) / 2;
  return `<path d="M${n(ax - from)} ${n(ay)} Q${n(mx - mid)} ${n(my)} ${n(bx - to)} ${n(by)} L${n(bx + to)} ${n(by)} Q${n(mx + mid)} ${n(my)} ${n(ax + from)} ${n(ay)}Z"/>`;
}
const hand = (x, y, side) => `<path d="M${n(x - 1.5)} ${n(y - 1)} Q${n(x - 2.3)} ${n(y + 2.4)} ${n(x - 1)} ${n(y + 4.6)} Q${n(x + 0.2)} ${n(y + 5.4)} ${n(x + 1.2)} ${n(y + 4.4)} Q${n(x + 2.2)} ${n(y + 2)} ${n(x + 1.5)} ${n(y - 1)}Z"/>
  <path d="M${n(x - side * 1.3)} ${n(y + 0.4)} Q${n(x - side * 3)} ${n(y + 1.8)} ${n(x - side * 2.4)} ${n(y + 3.2)} Q${n(x - side * 1.6)} ${n(y + 2.8)} ${n(x - side * 1.1)} ${n(y + 2)}Z"/>`;
const bareFoot = (x, side) => `<path d="M${n(x - 2.2)} 93.5 Q${n(x - 2.4 + side)} 98.5 ${n(x + side * 2.4)} 98.5 Q${n(x + side * 6.5)} 98.5 ${n(x + side * 5)} 96.6 Q${n(x + side * 2.6)} 95.4 ${n(x + 2.2)} 93.5Z"/>`;

function head(x, chin, neckline, hood) {
  const top = chin - 13.4, eye = chin - 6.6;
  const neck = hood ? '' : `<path d="M${n(x - 2.3)} ${n(chin - 3)} V${n(chin + 0.6)} Q${n(x - 2.6)} ${n(neckline - 1)} ${n(x - 4.2)} ${n(neckline - 1.6)} Q${n(x)} ${n(neckline + 1.6)} ${n(x + 4.2)} ${n(neckline - 1.6)} Q${n(x + 2.6)} ${n(neckline - 1)} ${n(x + 2.3)} ${n(chin + 0.6)} V${n(chin - 3)}Z"/>
    <path class="soft" d="M${n(x - 2.3)} ${n(chin - 1)} H${n(x + 2.3)} V${n(chin + 0.4)} Q${n(x)} ${n(chin + 2)} ${n(x - 2.3)} ${n(chin + 0.4)}Z"/>
    <ellipse cx="${n(x - 5)}" cy="${n(eye)}" rx="0.9" ry="1.5"/><ellipse cx="${n(x + 5)}" cy="${n(eye)}" rx="0.9" ry="1.5"/>`;
  return `${neck}<path d="M${n(x - 5)} ${n(eye - 1.6)} Q${n(x - 5.2)} ${n(top)} ${n(x)} ${n(top)} Q${n(x + 5.2)} ${n(top)} ${n(x + 5)} ${n(eye - 1.6)} Q${n(x + 4.8)} ${n(chin - 1.6)} ${n(x)} ${n(chin)} Q${n(x - 4.8)} ${n(chin - 1.6)} ${n(x - 5)} ${n(eye - 1.6)}Z"/>
    <path class="soft" d="M${n(x + 1.6)} ${n(top + 0.4)} Q${n(x + 5)} ${n(top + 1.4)} ${n(x + 4.8)} ${n(eye - 1.4)} Q${n(x + 4.6)} ${n(chin - 1.8)} ${n(x + 0.6)} ${n(chin - 0.2)} Q${n(x + 3.6)} ${n(eye)} ${n(x + 1.6)} ${n(top + 0.4)}Z"/>`;
}

// Verlauf für den Schatten als [Stelle, Farbe]: hell in der Mitte von Rumpf oder Bein, dunkel an den Seiten
function shadeStops(mark) {
  const dark = 'rgba(0,0,0,.36)', light = 'rgba(255,255,255,.17)', none = 'rgba(0,0,0,.03)';
  if (mark.trousers) {
    const [a, b] = mark.legs.map(leg => leg[0]);
    return [[0, dark], [a, light], [(a + b) / 2, 'rgba(0,0,0,.26)'], [b, light], [1, dark]];
  }
  const [a, b] = mark.torso || [0, 1], at = share => a + (b - a) * share;
  return [[0, 'rgba(0,0,0,.14)'], [at(0), 'rgba(0,0,0,.26)'], [at(0.3), none], [at(0.45), light], [at(0.62), none], [at(1), 'rgba(0,0,0,.26)'], [1, 'rgba(0,0,0,.14)']];
}
// Die Maske ist das Foto selbst
function shade(spot, colors) {
  const real = placeOf(spot), url = photoUrl(spot.item.photo), stops = colors.map(([place, color]) => `${color} ${n(place * 100)}%`).join(',');
  return `<span class="shade" style="left:${n(real.x)}%;top:${n(real.y)}%;width:${n(real.w)}%;height:${n(real.h)}%;background:linear-gradient(90deg,${stops});-webkit-mask-image:url(${url});mask-image:url(${url})"></span>`;
}

// Wo die Schuhe stehen: ein einzelner wird gespiegelt, ein Paar bleibt, wie es fotografiert ist
function shoesFor(spot, feet, center) {
  const mark = markOf(spot.item);
  if (!mark) return { spots: [spot], feet, ankle: spot.y + spot.h * 0.3 };
  const { box, ratio } = mark, shape = ratio * box.w / box.h;
  if (!isSingle(spot.item)) {
    // Etwas kleiner als im flachen Bild, damit sie zu den Beinen passen
    const factor = 0.8, w = spot.w * factor, h = spot.h * factor, bottom = spot.y + spot.h * (box.y + box.h);
    const y = bottom - h * (box.y + box.h), seen = w * box.w, limit = Math.min(seen * 0.26, 6);
    return { spots: [{ ...spot, x: center - w * (box.x + box.w / 2), y, w, h }], feet: [center - limit, center + limit], ankle: y + h * (box.y + box.h * 0.35) };
  }
  const seen = Math.min(20, 15 * shape), w = seen / box.w, h = w / ratio;
  const side = shape > 0.9, opening = side ? 0.2 : 0.5;   // von oben fotografiert steht der Fuß in der Mitte
  const y = 98.5 - h * (box.y + box.h);
  return {
    feet, ankle: y + h * (box.y + box.h * 0.3),
    spots: feet.map((foot, i) => {
      const toRight = i === 1, flip = side ? mark.toeLeft === toRight : !toRight;
      const start = flip ? 1 - box.x - box.w : box.x;   // linker Rand des Schuhs im gespiegelten Bild
      return { ...spot, flip, twin: i === 0, x: foot - seen * (toRight ? opening : 1 - opening) - w * start, y, w, h };
    })
  };
}

// Mütze oder Cap auf den Kopf, breite flache Teile sind eine Brille
function hatFor(item, x, chin) {
  const { box, ratio, dome } = markOf(item), shape = ratio * box.w / box.h;
  if (shape > 2.1) { const w = 10.6 / box.w, h = w / ratio; return { x: x - w * (box.x + box.w / 2), y: chin - 6.8 - h * (box.y + box.h / 2), w, h }; }
  const w = Math.min(24, 11.2 / Math.max(0.3, dome[1] - dome[0])), h = w / ratio;
  return { x: x - w * (dome[0] + dome[1]) / 2, y: chin - 6.7 - h * (box.y + box.h), w, h };
}

// Alles, was zu zeichnen ist, von hinten nach vorn: Körper, Teile, Kopf, Kopfbedeckung.
// Vorher measureDoll() aufrufen und dollProblem() prüfen.
export const DOLL_SCALE = 0.86;   // so viel kleiner als das flache Bild, wie .worn im CSS
export function dollScene(parts) {
  const hat = parts.find(item => item.kind === 'head' && markOf(item));
  const spots = layout(parts.filter(item => item !== hat));
  const find = key => spots.find(spot => spot.key === key);
  const top = find('top'), pants = find('pants'), shoes = find('shoes');
  const topMark = markOf(top.item), legMark = markOf(pants.item);
  const [neckX, neckline] = point(top, topMark.neck);
  const chin = topMark.hood ? neckline + 0.4 : neckline - 3.4;
  const [waistX, waist] = point(pants, [legMark.waist, 0.08]);
  const ankles = legMark.legs.map(leg => point(pants, leg));
  const standing = ankles.map(([x]) => waistX + (x - waistX) * 0.86);
  const { spots: shoeSpots, feet, ankle } = shoes ? shoesFor(shoes, standing, waistX) : { spots: [], feet: standing, ankle: 94 };

  const body = `<path d="M${n(neckX - 6)} ${n(neckline + 3)} H${n(neckX + 6)} L${n(waistX + 6.5)} ${n(waist)} H${n(waistX - 6.5)}Z"/>`
    + ankles.map(([x, y], i) => (ankle > y - 3 ? limb([x, y - 3], [feet[i], ankle], 3.2, 2.2, i ? 0.5 : -0.5) : '') + (shoes ? '' : bareFoot(feet[i], i ? 1 : -1))).join('')
    + topMark.sleeves.map((sleeve, i) => {
      if (!sleeve) return '';   // Hand liegt auf dem Stoff oder ist nicht sicher zu finden
      const side = i ? 1 : -1, [x, y] = point(top, [sleeve.x, sleeve.y]);
      if (!sleeve.short) return `<g transform="rotate(${n(sleeve.angle)} ${n(x)} ${n(y)})">${hand(x, y, side)}</g>`;
      const wrist = [x + side * 1.6, y + 19.5];
      return limb([x, y], wrist, 2.1, 1.5, side * 1.2) + hand(...wrist, side);
    }).join('');

  // Die Schuhe liegen über dem Hosensaum, wie im flachen Bild
  const clothes = spots.filter(spot => spot.key !== 'shoes').map(spot => (spot === top || spot === pants ? { ...spot, stops: shadeStops(markOf(spot.item)) } : spot));
  return { body, clothes: [...clothes, ...shoeSpots], head: head(neckX, chin, neckline, topMark.hood), hat: hat && { key: 'head', item: hat, ...hatFor(hat, neckX, chin) } };
}

// Wie figure() in outfit.js, nur mit Puppe
export function dollFigure(parts, tag = 'span', attributes = () => '') {
  const scene = dollScene(parts);
  const piece = spot => {
    const { key, item, x, y, w, h, at, hem, flip, twin } = spot;
    const classes = `piece${isCutout(item.photo) ? '' : ' plain'}${at ? ` at-${at}` : ''}${hem ? ' hem' : ''}${flip ? ' flip' : ''}`;
    return `<${tag} class="${classes}" style="left:${n(x)}%;top:${n(y)}%;width:${n(w)}%;height:${n(h)}%" ${attributes(key, item)}${twin && tag === 'button' ? ' tabindex="-1" aria-hidden="true"' : ''}>${picture(item)}${tag === 'button' ? `<span class="visually-hidden">${escapeHtml(item.name)}</span>` : ''}</${tag}>`;
  };
  const drawing = content => `<svg class="doll" viewBox="0 0 100 100" aria-hidden="true">${content}</svg>`;
  return `<span class="figure"><span class="worn">${drawing(scene.body)}${scene.clothes.map(spot => piece(spot) + (spot.stops ? shade(spot, spot.stops) : '')).join('')}${
    drawing(scene.head)}${scene.hat ? piece(scene.hat) : ''}</span></span>`;
}
