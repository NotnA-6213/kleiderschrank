// Entwurf: gezeichnete Puppe hinter dem Outfit-Bild. Anordnung und Beispielteile kommen aus der App, gespeichert wird nichts.
// Adresse: ?puppe=none|mannequin|sketched&outfit=0..4&schatten=0|1&stil=plain|street|pop&modus=light|dark
import { createExamples } from '../../js/examples.js';
import { isBottom, isTop, layout } from '../../js/outfit.js';
import { measureShapes } from '../../js/shape.js';
import { photoUrl } from '../../js/ui.js';
import { preparePhoto } from '../../js/photo.js';
import { measureBottom, measureTop } from './messen.js';

const { items } = createExamples();
const own = {};   // eigene Ausschnitte, nur solange die Seite offen ist
const get = id => own[id] || items.find(item => item.id === `example-${id}`);

// Hals, Ärmel und Beine misst messen.js. Nur Schuhe und Cap sind für die Beispiele noch von Hand eingetragen:
// ob ein Foto einen Schuh oder ein Paar zeigt, lässt sich am Umriss nicht sicher erkennen.
const SHOES = { sneaker: { ratio: 166 / 84, width: 20, opening: 0.17 }, boots: { ratio: 147 / 124, width: 17.5, opening: 0.25 } };
const CAP_RATIO = 153 / 88;
const marks = new Map();   // Foto -> Messwerte
async function measure(ids) {
  for (const item of ids.map(get)) {
    if (marks.has(item.photo)) continue;
    if (isTop(item.category)) marks.set(item.photo, await measureTop(item.photo));
    else if (isBottom(item.category)) marks.set(item.photo, await measureBottom(item.photo));
  }
}
const OUTFITS = [
  ['Hoodie', ['hoodie', 'cargo', 'sneaker']], ['Kurze Hose', ['basic', 'shorts', 'sneaker', 'cap']], ['Rock', ['ringel', 'rock', 'boots']],
  ['Mit Jacke', ['trikot', 'jeans', 'sneaker', 'jacke']], ['Zwei Lagen', ['zipper', 'schwarz', 'jeans', 'boots']]
];
const DOLLS = { none: 'Ohne', mannequin: 'Puppe', sketched: 'Skizze' };
const NOTES = {
  none: 'So sieht das Outfit-Bild in der App heute aus.',
  mannequin: 'Neutral wie im Schaufenster. Die Kleidung bleibt im Mittelpunkt.',
  sketched: 'Gezeichnet wie die Anleitung, mit Gesicht.'
};
const idOf = item => item.id.replace('example-', '');

// Das Bild füllt seinen Platz nicht immer ganz aus: hier liegt es wirklich
function placeOf({ item, x, y, w, h, at }) {
  const { ratio } = marks.get(item.photo), width = Math.min(w, h * ratio), height = width / ratio;
  return { x: x + (w - width) / 2, y: at === 'top' ? y : at === 'bottom' ? y + h - height : y + (h - height) / 2, w: width, h: height };
}
// Messpunkt eines Teils in Prozent der Fläche
const point = (spot, [px, py]) => { const real = placeOf(spot); return [real.x + px * real.w, real.y + py * real.h]; };
const n = value => value.toFixed(2);

// Glied mit unterschiedlicher Dicke, oben und unten
function limb([ax, ay], [bx, by], from, to, bend = 0) {
  const mx = (ax + bx) / 2 + bend, my = (ay + by) / 2, mid = (from + to) / 2;
  return `<path d="M${n(ax - from)} ${n(ay)} Q${n(mx - mid)} ${n(my)} ${n(bx - to)} ${n(by)} L${n(bx + to)} ${n(by)} Q${n(mx + mid)} ${n(my)} ${n(ax + from)} ${n(ay)}Z"/>`;
}
const hand = (x, y, side) => `<path d="M${n(x - 1.5)} ${n(y - 1)} Q${n(x - 2.3)} ${n(y + 2.4)} ${n(x - 1)} ${n(y + 4.6)} Q${n(x + 0.2)} ${n(y + 5.4)} ${n(x + 1.2)} ${n(y + 4.4)} Q${n(x + 2.2)} ${n(y + 2)} ${n(x + 1.5)} ${n(y - 1)}Z"/>
  <path d="M${n(x - side * 1.3)} ${n(y + 0.4)} Q${n(x - side * 3)} ${n(y + 1.8)} ${n(x - side * 2.4)} ${n(y + 3.2)} Q${n(x - side * 1.6)} ${n(y + 2.8)} ${n(x - side * 1.1)} ${n(y + 2)}Z"/>`;

function headOf(type, x, chin, neckline, hood) {
  const top = chin - 13.4, eye = chin - 6.6;
  const neck = hood ? '' : `<path d="M${n(x - 2.3)} ${n(chin - 3)} V${n(chin + 0.6)} Q${n(x - 2.6)} ${n(neckline - 1)} ${n(x - 4.2)} ${n(neckline - 1.6)} Q${n(x)} ${n(neckline + 1.6)} ${n(x + 4.2)} ${n(neckline - 1.6)} Q${n(x + 2.6)} ${n(neckline - 1)} ${n(x + 2.3)} ${n(chin + 0.6)} V${n(chin - 3)}Z"/><path class="soft" d="M${n(x - 2.3)} ${n(chin - 1)} H${n(x + 2.3)} V${n(chin + 0.4)} Q${n(x)} ${n(chin + 2)} ${n(x - 2.3)} ${n(chin + 0.4)}Z"/>`;
  const face = `<path d="M${n(x - 5)} ${n(eye - 1.6)} Q${n(x - 5.2)} ${n(top)} ${n(x)} ${n(top)} Q${n(x + 5.2)} ${n(top)} ${n(x + 5)} ${n(eye - 1.6)} Q${n(x + 4.8)} ${n(chin - 1.6)} ${n(x)} ${n(chin)} Q${n(x - 4.8)} ${n(chin - 1.6)} ${n(x - 5)} ${n(eye - 1.6)}Z"/>`;
  const ears = hood ? '' : `<ellipse cx="${n(x - 5)}" cy="${n(eye)}" rx="0.9" ry="1.5"/><ellipse cx="${n(x + 5)}" cy="${n(eye)}" rx="0.9" ry="1.5"/>`;
  if (type === 'mannequin') return neck + ears + face + `<path class="soft" d="M${n(x + 1.6)} ${n(top + 0.4)} Q${n(x + 5)} ${n(top + 1.4)} ${n(x + 4.8)} ${n(eye - 1.4)} Q${n(x + 4.6)} ${n(chin - 1.8)} ${n(x + 0.6)} ${n(chin - 0.2)} Q${n(x + 3.6)} ${n(eye)} ${n(x + 1.6)} ${n(top + 0.4)}Z"/>`;
  return neck + ears + face + `<path class="hair" d="M${n(x - 5.3)} ${n(eye - 1)} Q${n(x - 6.6)} ${n(top - 1.6)} ${n(x - 1)} ${n(top - 1.6)} Q${n(x + 6.6)} ${n(top - 2.2)} ${n(x + 5.3)} ${n(eye - 1)} Q${n(x + 4.6)} ${n(eye - 4)} ${n(x + 2.4)} ${n(eye - 4.4)} Q${n(x - 1)} ${n(eye - 2.8)} ${n(x - 3.6)} ${n(eye - 4)} Q${n(x - 5)} ${n(eye - 3)} ${n(x - 5.3)} ${n(eye - 1)}Z"/>
    <path class="line" d="M${n(x - 2.2)} ${n(eye)} v0.5 M${n(x + 2.2)} ${n(eye)} v0.5 M${n(x - 1.7)} ${n(eye + 3)} Q${n(x)} ${n(eye + 4.6)} ${n(x + 1.7)} ${n(eye + 3)}"/>`;
}

const piece = ({ item, x, y, w, h, at, hem, flip }) => `<span class="piece${at ? ` at-${at}` : ''}${hem ? ' hem' : ''}${flip ? ' flip' : ''}" style="left:${n(x)}%;top:${n(y)}%;width:${n(w)}%;height:${n(h)}%"><img src="${photoUrl(item.photo)}" alt="" class="cutout"></span>`;
// Hell in der Mitte von Rumpf oder Bein, dunkel an den Seiten
function shade(spot) {
  const real = placeOf(spot), url = photoUrl(spot.item.photo), mark = marks.get(spot.item.photo), pct = value => `${n(value * 100)}%`;
  const dark = 'rgba(0,0,0,.36)', light = 'rgba(255,255,255,.17)', none = 'rgba(0,0,0,.03)';
  let stops;
  if (mark.trousers) {
    const [a, b] = mark.legs.map(leg => leg[0]);
    stops = `${dark}, ${light} ${pct(a)}, rgba(0,0,0,.26) ${pct((a + b) / 2)}, ${light} ${pct(b)}, ${dark}`;
  } else {
    const [a, b] = mark.torso || [0, 1], at = share => pct(a + (b - a) * share);
    stops = `rgba(0,0,0,.14), rgba(0,0,0,.26) ${at(0)}, ${none} ${at(0.3)}, ${light} ${at(0.45)}, ${none} ${at(0.62)}, rgba(0,0,0,.26) ${at(1)}, rgba(0,0,0,.14)`;
  }
  return `<span class="shade-on" style="left:${n(real.x)}%;top:${n(real.y)}%;width:${n(real.w)}%;height:${n(real.h)}%;background:linear-gradient(90deg,${stops});-webkit-mask-image:url(${url});mask-image:url(${url})"></span>`;
}

function drawFigure(ids, type, shaded) {
  const label = `Outfit: ${ids.map(id => get(id).name).join(', ')}`;
  const draw = spot => piece(spot) + (shaded && !spot.hem && spot.key !== 'jacket' ? shade(spot) : '');
  if (type === 'none') return `<div class="figure" role="img" aria-label="${label}">${layout(ids.map(get)).map(draw).join('')}</div>`;

  const spots = layout(ids.filter(id => id !== 'cap').map(get));
  const find = key => spots.find(spot => spot.key === key);
  const top = find('top'), pants = find('pants'), shoes = find('shoes');
  const mark = marks.get(top.item.photo), legs = marks.get(pants.item.photo);
  const [neckX, neckline] = point(top, mark.neck);
  const chin = mark.hood ? neckline + 0.4 : neckline - 3.4;
  const ankles = legs.legs.map(leg => point(pants, leg));
  const [waistX, waist] = point(pants, [legs.waist, 0.08]);

  // Schuhe: aus einem Schuh wird ein Paar, die Spitzen zeigen nach außen
  const { ratio, width, opening } = SHOES[idOf(shoes.item)], height = width / ratio;
  const pair = ankles.map(([ax], i) => {
    const out = i ? 1 : -1, foot = waistX + (ax - waistX) * 0.86;
    return { ...shoes, key: 'shoes', flip: i === 0, foot, at: 'bottom', x: i ? foot - width * opening : foot - width * (1 - opening), y: 98.5 - height, w: width, h: height, out };
  });

  const body = `<path d="M${n(neckX - 6)} ${n(neckline + 3)} H${n(neckX + 6)} L${n(waistX + 6.5)} ${n(waist)} H${n(waistX - 6.5)}Z"/>`
    + ankles.map(([ax, ay], i) => limb([ax, ay - 3], [pair[i].foot, 98.5 - height * 0.7], 3.2, 2.2, i ? 0.5 : -0.5)).join('')
    + mark.sleeves.map((sleeve, i) => {
      if (!sleeve) return '';   // Hand liegt in der Hüfte
      const side = i ? 1 : -1, [hx, hy] = point(top, [sleeve.x, sleeve.y]);
      if (!sleeve.short) return `<g transform="rotate(${n(sleeve.angle)} ${n(hx)} ${n(hy)})">${hand(hx, hy, side)}</g>`;
      const wrist = [hx + side * 1.6, hy + 19.5];
      return limb([hx, hy], wrist, 2.1, 1.5, side * 1.2) + hand(...wrist, side);
    }).join('');
  let hat = '';
  if (ids.includes('cap')) {
    const w = 15.2, h = w / CAP_RATIO;
    hat = piece({ item: get('cap'), x: neckX - w * 0.38, y: chin - 15.4, w, h });
  }
  const order = [...spots.filter(spot => spot.key === 'jacket'), pants, ...pair, ...spots.filter(spot => ['under', 'top'].includes(spot.key))];
  return `<div class="figure" role="img" aria-label="${label}"><div class="worn">
    <svg class="doll ${type}" viewBox="0 0 100 100" aria-hidden="true">${body}</svg>
    ${order.map(spot => (spot.key === 'shoes' ? piece(spot) : draw(spot))).join('')}
    <svg class="doll ${type}" viewBox="0 0 100 100" aria-hidden="true">${headOf(type, neckX, chin, neckline, mark.hood)}</svg>${hat}</div></div>`;
}

// ---------- Bedienung ----------

const $ = id => document.getElementById(id);
const query = new URLSearchParams(location.search);
const pick = (name, allowed, fallback) => (allowed.includes(query.get(name)) ? query.get(name) : fallback);
const state = {
  doll: pick('puppe', Object.keys(DOLLS), 'mannequin'), outfit: pick('outfit', Object.keys(OUTFITS), '0'), shading: pick('schatten', ['0', '1'], '1'),
  look: pick('stil', ['plain', 'street', 'pop'], 'plain'), theme: pick('modus', ['light', 'dark'], matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
};
function chips(id, key, names) {
  $(id).replaceChildren(...Object.entries(names).map(([value, label]) => {
    const button = document.createElement('button');
    button.className = 'chip';
    button.textContent = label;
    button.setAttribute('aria-pressed', state[key] === value);
    button.onclick = () => { state[key] = value; render(); $(id).querySelector('[aria-pressed="true"]').focus({ preventScroll: true }); };
    return button;
  }));
}
async function render() {
  const ids = OUTFITS[state.outfit][1];
  await measure(ids);
  Object.assign(document.documentElement.dataset, { look: state.look, theme: state.theme });
  $('stage').innerHTML = drawFigure(ids, state.doll, state.shading === '1' && state.doll !== 'none');
  $('shading').parentElement.hidden = state.doll === 'none';   // die App hat heute keinen Schatten
  $('note').textContent = NOTES[state.doll];
  chips('outfits', 'outfit', Object.fromEntries(OUTFITS.map(([name], i) => [i, name])));
  chips('shading', 'shading', { 1: 'An', 0: 'Aus' });
  chips('looks', 'look', { plain: 'Schlicht', street: 'Street', pop: 'Pop' });
  chips('themes', 'theme', { light: 'Hell', dark: 'Dunkel' });
}
$('dolls').innerHTML = Object.entries(DOLLS).map(([value, label]) => `<label><input type="radio" name="doll" value="${value}"${value === state.doll ? ' checked' : ''}><span>${label}</span></label>`).join('');
$('dolls').onchange = event => { state.doll = event.target.value; render(); };

// Eigene Ausschnitte: die Seite zeigt sie nur an, sie werden weder gespeichert noch verschickt
async function takeOwn(event) {
  const input = event.target, file = input.files[0];
  if (!file) return;
  const top = input.id === 'own-top', like = OUTFITS[state.outfit][1].map(get).find(item => (top ? isTop : isBottom)(item.category));
  try {
    const photo = await preparePhoto(file);
    const key = top ? 'owntop' : 'ownpants';
    own[key] = { ...(like || get(top ? 'basic' : 'jeans')), id: `example-${key}`, name: top ? 'Eigenes Oberteil' : 'Eigene Hose', photo };
    if (!top) delete own[key].length;
    await measureShapes([own[key]]);
    OUTFITS[5] = ['Eigenes', [own.owntop ? 'owntop' : 'basic', own.ownpants ? 'ownpants' : 'jeans', 'sneaker']];
    state.outfit = '5';
    $('own-note').textContent = photo.type === 'image/jpeg' ? 'Das Bild hat keinen durchsichtigen Hintergrund. Nimm einen Ausschnitt.' : 'Nur auf dieser Seite, nichts wird gespeichert.';
    await render();
  } catch (error) { console.error(error); $('own-note').textContent = 'Das Bild konnte nicht gelesen werden.'; }
  input.value = '';
}
$('own-top').onchange = takeOwn;
$('own-pants').onchange = takeOwn;
await measureShapes(items);
render();
