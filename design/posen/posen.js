// Entwurf: Posen für Klamotten. Ärmel und Beine sind dicke Linien, dadurch lässt sich jede Pose mit ein paar Punkten zeichnen.
// Adresse: ?teil=top|pants|shoes|outfit&pose=0&stil=plain|street|pop&modus=light|dark
const GLYPHS = {
  B: 'M1 14V0Q8 -1 8 3.5Q8 7 1 7Q10 7 10 10.5Q10 14 1 14',
  A: 'M0 14L5 0L10 14M2 9H8', C: 'M9 2Q1 -3 1 7Q1 16 9 13', D: 'M1 0V14Q10 14 10 7Q10 0 1 0Z', E: 'M8 0H1V14H8M1 7H7', F: 'M8 0H1V14M1 7H7', G: 'M9 2Q1 -3 1 7Q1 16 9 13V8H5', H: 'M1 0V14M9 0L8 14M1 7H9',
  I: 'M3 0V14', K: 'M1 0V14M8 0L1 8L9 14', L: 'M1 0V14H8', M: 'M0 14L2 0L6 9L10 0L12 14', N: 'M1 14V0L8 14V0', O: 'M5 0Q0 0 0 7Q0 14 5 14Q10 14 10 7Q10 0 5 0Z',
  P: 'M1 14V0Q9 -1 9 4Q9 8 1 8', R: 'M1 14V0Q9 -1 9 4Q8 8 1 8L9 14', S: 'M8 1Q1 -2 1 3Q1 6 5 7Q9 8 8 11Q7 16 0 13', T: 'M0 0H10M5 0V14', U: 'M1 0V9Q1 14 5 14Q9 14 9 9V0',
  V: 'M0 0L5 14L10 0', W: 'M0 0L3 14L6 5L9 14L12 0', Z: 'M1 0H9L0 14H9', '1': 'M1 4L5 0V14', '5': 'M8 0H2L1 6Q9 4 9 9Q8 15 0 13', '€': 'M10 2Q3 -2 3 7Q3 16 10 12M0 5H8M0 9H7',
  '!': 'M3 0V9M3 13.8V14', '?': 'M1 3Q2 -1 6 0Q10 2 7 6Q5 8 5 10M5 13.8V14',
};
const WIDTHS = { I: 8, M: 16, W: 16, ' ': 8, '!': 7, '1': 9 };

// at: 'x y Größe Drehung'
function word(text, at) {
  const [x, y, size, tilt] = at.split(' ');
  let left = 0;
  return `<g class="word" transform="translate(${x} ${y}) rotate(${tilt}) scale(${size})">${[...text].map((char, i) => {
    const path = char === ' ' ? '' : `<path class="letter" d="${GLYPHS[char]}" transform="translate(${left} ${i % 2 ? 1 : -0.5}) rotate(${i % 3 * 3 - 3})"/>`;
    left += WIDTHS[char] ?? 13;
    return path;
  }).join('')}</g>`;
}

const ACC = 'var(--acc)', PAPER = 'var(--paper)', PEN = 'var(--pen)', SHADE = 'var(--shade)';
const line = (d, color, width, cap = 'butt') => `<path d="${d}" style="stroke:${color};stroke-width:${width};stroke-linecap:${cap};fill:none"/>`;
// Verlängert das Ende um ein paar Punkte, damit auch dort ein Umriss entsteht
function longer(points, by) {
  const [[ax, ay], [bx, by2]] = points.slice(-2), length = Math.hypot(bx - ax, by2 - ay);
  return [...points.slice(0, -1), [bx + (bx - ax) / length * by, by2 + (by2 - ay) / length * by]];
}
const path = points => 'M' + points.map(point => point.join(' ')).join('L');
// Ärmel oder Bein: Umriss, Stoff und Bündchen
function limb(points, width, color, cuff = 14) {
  const [end, before] = [points.at(-1), points.at(-2)], length = Math.hypot(end[0] - before[0], end[1] - before[1]);
  const start = [end[0] - (end[0] - before[0]) / length * cuff, end[1] - (end[1] - before[1]) / length * cuff];
  const nearly = [start[0] + (end[0] - start[0]) / cuff * 3, start[1] + (end[1] - start[1]) / cuff * 3];
  return line(path(longer(points, 3)), PEN, width + 6) + line(path(points), color, width) + (cuff ? line(path([start, nearly]), PEN, width) : '');
}
const shadow = shapes => `<g transform="translate(9 7)">${shapes}</g>`;

// ---------- Kleidungsstücke ----------

function hoodie({ left, right }) {
  const body = 'M124 108 Q148 98 170 98 Q192 98 216 108 L224 250 Q170 258 116 250Z';
  return shadow(line(path(left), SHADE, 40) + line(path(right), SHADE, 40) + `<path class="shade" d="${body}"/>`)
    + limb(left, 34, ACC) + limb(right, 34, ACC)
    + `<path class="fill-acc" d="${body}"/>
    ${line('M126 111L119 160M214 111L221 160', ACC, 6)}
    <path class="fine" d="M117 236 Q170 244 223 236 M140 218 L148 184 H192 L200 218Z"/>
    <path class="fill-acc" d="M138 112 Q126 62 170 58 Q214 62 202 112 Q170 134 138 112Z"/>
    <path class="fine" style="fill:var(--shade)" d="M150 106 Q146 76 170 75 Q194 76 190 106 Q170 118 150 106Z"/>
    <path class="fine" d="M160 126 L158 154 M180 126 L183 150"/>`;
}
function pants({ left, right }) {
  const hip = 'M122 62 H218 L222 128 Q196 138 171 124 Q146 138 118 128Z';
  return shadow(line(path(left), SHADE, 48) + line(path(right), SHADE, 48) + `<path class="shade" d="${hip}"/>`)
    + limb(left, 42, PAPER, 0) + limb(right, 42, PAPER, 0)
    + `<path d="${hip}" style="fill:var(--paper);stroke:none"/>
    <path d="M118 126 L122 62 H218 L222 126 M170 122 V84"/><path class="fine" d="M121 80 H219 M128 82 Q130 100 121 104 M212 82 Q210 100 219 104"/>`;
}
const SIDE = 'M4 40 L6 8 Q18 16 28 4 Q34 -1 41 4 L60 22 Q74 28 90 30 Q104 34 105 44 Q105 54 96 54 H12 Q3 54 4 40Z';
const sideShoe = (x, y, size, tilt = 0) => `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${size})">
  <path class="shade" transform="translate(5 4)" d="${SIDE}"/><path class="body" d="${SIDE}"/><path class="fine" d="M5 42 H104 M44 18 L54 10 M54 26 L64 17"/></g>`;
const SOLE = 'M30 0 Q58 2 57 42 Q52 74 54 104 Q54 134 30 134 Q6 134 6 104 Q8 74 3 42 Q2 2 30 0Z';
const topShoe = (x, y, size, tilt = 0) => `<g transform="translate(${x} ${y}) rotate(${tilt} ${30 * size} ${67 * size}) scale(${size})">
  <path class="shade" transform="translate(5 4)" d="${SOLE}"/><path class="body" d="${SOLE}"/>
  <path class="fine fill-acc" d="M30 74 Q46 76 44 102 Q42 122 30 122 Q18 122 16 102 Q14 76 30 74Z"/><path class="fine" d="M17 44 H43 M18 55 H42 M19 66 H41 M8 26 Q30 16 52 26"/></g>`;

const frame = (inner, box = '0 0 340 340') => `<svg viewBox="${box}" aria-hidden="true">${inner}</svg>`;
const cross = '<path class="no" d="M262 26 L310 74 M310 26 L262 74"/>';
const ring = '<path class="ring" d="M46 86 L34 78 M40 112 H26 M302 180 L316 174 M306 206 H320"/>';

const KINDS = {
  top: {
    label: 'Oberteil', rule: 'Der Saum bleibt frei. Daran misst die App, wie breit das Teil ist.',
    poses: [
      { name: 'Der Winker', tip: 'Ein Ärmel in die Hüfte, der andere winkt.', arms: { left: [[134, 124], [70, 166], [106, 208]], right: [[206, 124], [270, 146], [284, 62]] }, extra: word('HALLO!', '244 14 1.1 6') },
      { name: 'Die Superheldin', tip: 'Beide Ärmel in die Hüfte. Braucht wenig Platz.', arms: { left: [[134, 124], [66, 164], [106, 208]], right: [[206, 124], [274, 164], [234, 208]] }, extra: ring },
      { name: 'Der Lässige', tip: 'Ärmel locker nach unten, mit etwas Abstand zum Körper.', arms: { left: [[134, 124], [90, 184], [70, 248]], right: [[206, 124], [250, 184], [270, 248]] }, extra: '' }
    ],
    draw: pose => hoodie(pose.arms),
    guide: `<path class="guide" d="M112 272 H228"/>${word('SAUM FREI', '112 290 1 0')}`,
    bad: ['Ärmel über dem Saum', () => hoodie({ left: [[134, 124], [84, 190], [96, 250]], right: [[206, 124], [252, 190], [236, 250]] }) + limb([[96, 236], [178, 252]], 34, ACC) + limb([[244, 226], [166, 232]], 34, ACC)]
  },
  pants: {
    label: 'Hose', rule: 'Der Bund liegt gerade und offen da. Daran richtet die App das Oberteil aus.',
    poses: [
      { name: 'Der Standfeste', tip: 'Beine gerade, unten eine Handbreit Abstand.', legs: { left: [[144, 104], [138, 200], [130, 300]], right: [[197, 104], [203, 200], [211, 300]] }, extra: '' },
      { name: 'Das Spielbein', tip: 'Ein Bein gerade, das andere knickt am Knie leicht nach außen.', legs: { left: [[144, 104], [140, 200], [136, 300]], right: [[197, 104], [236, 194], [214, 298]] }, extra: '<path class="ring" d="M270 178 L284 170 M274 200 H290 M270 222 L282 230"/>' },
      { name: 'Der Schritt', tip: 'Beide Beine leicht geöffnet, wie beim Losgehen.', legs: { left: [[144, 104], [122, 196], [92, 292]], right: [[197, 104], [214, 200], [238, 296]] }, extra: '' }
    ],
    draw: pose => pants(pose.legs),
    guide: `<path class="guide" d="M116 46 H224"/>${word('BUND FREI', '110 16 1 0')}`,
    bad: ['Beine überkreuz', () => pants({ left: [[144, 104], [168, 200], [226, 294]], right: [[197, 104], [172, 200], [112, 294]] })]
  },
  shoes: {
    label: 'Schuhe', rule: 'Dicht beieinander, sonst wirken sie im Outfit zu klein.',
    poses: [
      { name: 'Das Paar', tip: 'Nebeneinander von oben, die Spitzen leicht nach außen.', art: topShoe(76, 66, 1.45, -7) + topShoe(177, 66, 1.45, 7), extra: '' },
      { name: 'Das Profil', tip: 'Ein Schuh von der Seite. So erkennt man ihn am besten.', art: sideShoe(44, 96, 2.4), extra: '' },
      { name: 'Der Tanzschritt', tip: 'Einer steht vorne, der andere liegt schräg dahinter.', art: sideShoe(40, 84, 1.9, -14) + sideShoe(96, 152, 1.9), extra: '<path class="ring" d="M250 84 Q268 92 272 110 M268 66 Q292 78 298 104"/>' }
    ],
    draw: pose => pose.art,
    guide: '',
    bad: ['Weit auseinander', () => topShoe(18, 120, .95, -20) + topShoe(262, 90, .95, 24)]
  }
};

// Für die Vorschau: Schuhe passend unter die Hose
const FEET = [
  topShoe(103, 440, .74, -7) + topShoe(188, 440, .74, 7),
  sideShoe(104, 466, 1.3),
  sideShoe(98, 452, 1.05, -14) + sideShoe(132, 486, 1.05)
];

// ---------- Bedienung ----------

const $ = id => document.getElementById(id);
const query = new URLSearchParams(location.search);
const chosen = { top: 0, pants: 0, shoes: 0 };
let kind = Object.hasOwn(KINDS, query.get('teil')) || query.get('teil') === 'outfit' ? query.get('teil') : 'top';
if (KINDS[kind]?.poses[query.get('pose')]) chosen[kind] = Number(query.get('pose'));
let look = ['plain', 'street', 'pop'].includes(query.get('stil')) ? query.get('stil') : 'plain';
let theme = query.get('modus') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

function buttons(id, names, current, choose) {
  $(id).replaceChildren(...Object.entries(names).map(([key, label]) => {
    const button = document.createElement('button');
    button.className = 'chip';
    button.textContent = label;
    button.setAttribute('aria-pressed', key === current);
    button.onclick = () => { choose(key); render(); $(id).querySelector('[aria-pressed="true"]').focus({ preventScroll: true }); };
    return button;
  }));
}

function render() {
  document.documentElement.dataset.look = look;
  document.documentElement.dataset.theme = theme;
  buttons('kinds', { ...Object.fromEntries(Object.entries(KINDS).map(([key, { label }]) => [key, label])), outfit: 'Outfit' }, kind, key => { kind = key; });
  buttons('looks', { plain: 'Schlicht', street: 'Street', pop: 'Pop' }, look, key => { look = key; });
  buttons('themes', { light: 'Hell', dark: 'Dunkel' }, theme, key => { theme = key; });
  if (kind === 'outfit') {
    const [top, legs, feet] = Object.keys(KINDS).map(key => KINDS[key].poses[chosen[key]]);
    // Beim Schritt stehen die Beine weiter links
    const foot = `<g transform="translate(${chosen.pants === 2 ? -4 : 3} 0)">${FEET[chosen.shoes]}</g>`;
    $('content').innerHTML = `<div class="sketch pen pose outfit">${frame(`<g transform="translate(0 172)">${pants(legs.legs)}</g>${foot}${hoodie(top.arms)}`, '0 40 340 520')}</div>
      <h2>So sieht es zusammen aus</h2>
      <p class="tip">${top.name}, ${legs.name} und ${feet.name}. Wähl oben andere Posen und schau, was zusammenpasst.</p>`;
    return;
  }
  const { poses, draw, guide, rule, bad } = KINDS[kind];
  const pose = poses[chosen[kind]];
  $('content').innerHTML = `<div class="sketch pen pose">${frame(draw(pose) + pose.extra + guide)}</div>
    <div><h2>${pose.name}</h2><p class="tip">${pose.tip}</p></div>
    <div class="picks" id="picks">${poses.map((entry, i) => `<button type="button" aria-pressed="${i === chosen[kind]}"><span class="sketch pen">${frame(draw(entry))}</span>${entry.name}</button>`).join('')}</div>
    <p><strong>Wichtig:</strong> ${rule}</p>
    <div class="picks"><div class="bad" aria-label="Lieber nicht: ${bad[0]}"><span class="sketch pen">${frame(bad[1]() + cross)}</span>Lieber nicht: ${bad[0]}</div></div>`;
  $('picks').querySelectorAll('button').forEach((button, i) => {
    button.onclick = () => { chosen[kind] = i; render(); $('picks').children[i].focus({ preventScroll: true }); };
  });
}
render();
