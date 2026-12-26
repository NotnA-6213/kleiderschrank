// Entwurf: gezeichnete Puppe hinter dem Outfit-Bild. Anordnung und Beispielteile kommen aus der App, gespeichert wird nichts.
// Adresse: ?puppe=none|mannequin|sketched&outfit=0..4&schatten=0|1&stil=plain|street|pop&modus=light|dark
import { createExamples } from '../../js/examples.js';
import { layout } from '../../js/outfit.js';
import { measureShapes } from '../../js/shape.js';
import { photoUrl } from '../../js/ui.js';

const { items } = createExamples();
const get = id => items.find(item => item.id === `example-${id}`);

// Wo Hals, Ärmel und Beine der gezeichneten Beispiele liegen. box = Bildausschnitt: x, y, Breite, Höhe.
// In der App müsste sie das aus dem Foto messen.
const TEE = { box: [15, 56, 170, 153], neck: [100, 75], sleeves: [[31, 127], [169, 127]], bare: true };
const HOODIE = { box: [17, 27, 166, 182], neck: [100, 73], sleeves: [[32, 186], [168, 186]], hood: true };
const PANTS = { box: [49, 33, 102, 186], legs: [[69, 214], [131, 214]] };
const MARKS = {
  hoodie: HOODIE, zipper: HOODIE, basic: TEE, schwarz: TEE, trikot: TEE, ringel: TEE, cargo: PANTS, jeans: PANTS,
  shorts: { box: [43, 69, 114, 108], legs: [[69, 170], [131, 170]] }, rock: { box: [47, 69, 106, 97], legs: [[84, 156], [116, 156]] },
  sneaker: { box: [19, 91, 166, 84], width: 20, opening: 0.17 }, boots: { box: [35, 61, 147, 124], width: 17.5, opening: 0.25 },
  cap: { box: [40, 75, 153, 88] }, jacke: { box: [17, 36, 166, 173] }
};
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
  const [, , bw, bh] = MARKS[idOf(item)].box, width = Math.min(w, h * bw / bh), height = width * bh / bw;
  return { x: x + (w - width) / 2, y: at === 'top' ? y : at === 'bottom' ? y + h - height : y + (h - height) / 2, w: width, h: height };
}
// Punkt aus der Zeichnung eines Teils in Prozent der Fläche
const point = (spot, [px, py]) => {
  const { box } = MARKS[idOf(spot.item)], real = placeOf(spot);
  return [real.x + (px - box[0]) / box[2] * real.w, real.y + (py - box[1]) / box[3] * real.h];
};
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
function shade(spot) {
  const real = placeOf(spot), url = photoUrl(spot.item.photo);
  return `<span class="shade-on${spot.key === 'pants' ? ' legs' : ''}" style="left:${n(real.x)}%;top:${n(real.y)}%;width:${n(real.w)}%;height:${n(real.h)}%;-webkit-mask-image:url(${url});mask-image:url(${url})"></span>`;
}

function drawFigure(ids, type, shaded) {
  const label = `Outfit: ${ids.map(id => get(id).name).join(', ')}`;
  const draw = spot => piece(spot) + (shaded && !spot.hem && spot.key !== 'jacket' ? shade(spot) : '');
  if (type === 'none') return `<div class="figure" role="img" aria-label="${label}">${layout(ids.map(get)).map(draw).join('')}</div>`;

  const spots = layout(ids.filter(id => id !== 'cap').map(get));
  const find = key => spots.find(spot => spot.key === key);
  const top = find('top'), pants = find('pants'), shoes = find('shoes');
  const marks = MARKS[idOf(top.item)];
  const [neckX, neckline] = point(top, marks.neck);
  const chin = marks.hood ? neckline + 0.4 : neckline - 3.4;
  const hands = marks.sleeves.map(sleeve => point(top, sleeve)), ankles = MARKS[idOf(pants.item)].legs.map(leg => point(pants, leg));

  // Schuhe: aus einem Schuh wird ein Paar, die Spitzen zeigen nach außen
  const { box, width, opening } = MARKS[idOf(shoes.item)], height = width * box[3] / box[2];
  const pair = ankles.map(([ax], i) => {
    const out = i ? 1 : -1, foot = neckX + (ax - neckX) * 0.86;
    return { ...shoes, key: 'shoes', flip: i === 0, foot, at: 'bottom', x: i ? foot - width * opening : foot - width * (1 - opening), y: 98.5 - height, w: width, h: height, out };
  });

  const [waistX, waist] = point(pants, [100, MARKS[idOf(pants.item)].box[1] + 14]);
  const body = `<path d="M${n(neckX - 6)} ${n(neckline + 3)} H${n(neckX + 6)} L${n(waistX + 6.5)} ${n(waist)} H${n(waistX - 6.5)}Z"/>`
    + ankles.map(([ax, ay], i) => limb([ax, ay - 3], [pair[i].foot, 98.5 - height * 0.7], 3.2, 2.2, i ? 0.5 : -0.5)).join('')
    + hands.map(([hx, hy], i) => {
      const side = i ? 1 : -1;
      if (!marks.bare) return hand(hx, hy, side);
      const wrist = [hx + side * 0.6, hy + 17.5];
      return limb([hx - side * 0.8, hy - 4], wrist, 2.5, 1.5, side * 1.6) + hand(...wrist, side);
    }).join('');
  let hat = '';
  if (ids.includes('cap')) {
    const w = 15.2, h = w * MARKS.cap.box[3] / MARKS.cap.box[2];
    hat = piece({ item: get('cap'), x: neckX - w * 0.38, y: chin - 15.4, w, h });
  }
  const order = [...spots.filter(spot => spot.key === 'jacket'), pants, ...pair, ...spots.filter(spot => ['under', 'top'].includes(spot.key))];
  return `<div class="figure" role="img" aria-label="${label}"><div class="worn">
    <svg class="doll ${type}" viewBox="0 0 100 100" aria-hidden="true">${body}</svg>
    ${order.map(spot => (spot.key === 'shoes' ? piece(spot) : draw(spot))).join('')}
    <svg class="doll ${type}" viewBox="0 0 100 100" aria-hidden="true">${headOf(type, neckX, chin, neckline, marks.hood)}</svg>${hat}</div></div>`;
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
function render() {
  Object.assign(document.documentElement.dataset, { look: state.look, theme: state.theme });
  $('stage').innerHTML = drawFigure(OUTFITS[state.outfit][1], state.doll, state.shading === '1' && state.doll !== 'none');
  $('shading').parentElement.hidden = state.doll === 'none';   // die App hat heute keinen Schatten
  $('note').textContent = NOTES[state.doll];
  chips('outfits', 'outfit', Object.fromEntries(OUTFITS.map(([name], i) => [i, name])));
  chips('shading', 'shading', { 1: 'An', 0: 'Aus' });
  chips('looks', 'look', { plain: 'Schlicht', street: 'Street', pop: 'Pop' });
  chips('themes', 'theme', { light: 'Hell', dark: 'Dunkel' });
}
$('dolls').innerHTML = Object.entries(DOLLS).map(([value, label]) => `<label><input type="radio" name="doll" value="${value}"${value === state.doll ? ' checked' : ''}><span>${label}</span></label>`).join('');
$('dolls').onchange = event => { state.doll = event.target.value; render(); };
await measureShapes(items);
render();
