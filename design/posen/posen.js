// Entwurf: Posen für Klamotten. Ärmel und Beine sind dicke Linien, dadurch lässt sich jede Pose mit ein paar Punkten zeichnen.
// Adresse: ?teil=top|pants|shoes|outfit&thema=daily|sport|business&pose=0&stil=plain|street|pop&modus=light|dark
const GLYPHS = {
  D: 'M1 0V14Q10 14 10 7Q10 0 1 0Z',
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
function pants({ left, right }, deco = () => '', cuff = 0) {
  const hip = 'M122 62 H218 L222 128 Q196 138 171 124 Q146 138 118 128Z';
  return shadow(line(path(left), SHADE, 48) + line(path(right), SHADE, 48) + `<path class="shade" d="${hip}"/>`)
    + limb(left, 42, PAPER, cuff) + deco(left) + limb(right, 42, PAPER, cuff) + deco(right)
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

// Sport: Laufjacke mit Streifen am Ärmel, kurzes Trikot, Jogginghose, Laufschuh
const stripe = points => line(path(points), PAPER, 7);
function jacket({ left, right }) {
  const body = 'M126 106 Q170 96 214 106 L222 250 Q170 258 118 250Z';
  return shadow(line(path(left), SHADE, 40) + line(path(right), SHADE, 40) + `<path class="shade" d="${body}"/>`)
    + limb(left, 34, ACC, 0) + stripe(left) + limb(right, 34, ACC, 0) + stripe(right)
    + `<path class="fill-acc" d="${body}"/>${line('M127 111L121 158M213 111L219 158', ACC, 6)}
    <path class="fine" d="M119 238 Q170 246 221 238 M170 112 V252"/>
    <path class="fill-acc" d="M144 108 L148 78 Q170 70 192 78 L196 108 Q170 120 144 108Z"/><path class="fine" d="M170 76 V114 M165 124 H175"/>`;
}
function jersey({ left, right }) {
  const body = 'M126 106 L148 98 Q170 116 192 98 L214 106 L222 250 Q170 258 118 250Z';
  return shadow(line(path(left), SHADE, 50) + line(path(right), SHADE, 50) + `<path class="shade" d="${body}"/>`)
    + limb(left, 44, ACC, 10) + limb(right, 44, ACC, 10)
    + `<path class="fill-acc" d="${body}"/>${line('M127 112L122 150M213 112L218 150', ACC, 6)}
    <path class="fine" d="M142 101 Q170 126 198 101"/>
    <path d="M144 164 L156 154 V206 M186 154 Q171 154 171 180 Q171 206 186 206 Q201 206 201 180 Q201 154 186 154Z" style="stroke:var(--paper);stroke-width:9"/>`;
}
const joggers = legs => pants(legs, points => line(path(points), ACC, 7), 14);
const RUN = 'M4 38 L8 8 Q18 15 28 4 Q36 -1 42 5 L62 21 Q78 27 92 29 Q108 34 110 44 Q108 56 94 56 H16 Q-1 56 4 38Z';
const runShoe = (x, y, size, tilt = 0) => `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${size})">
  <path class="shade" transform="translate(5 4)" d="${RUN}"/><path class="body" d="${RUN}"/>
  <path class="fine fill-acc" d="M34 38 L48 16 L56 22 L46 38Z M54 38 L64 26 L72 29 L66 38Z"/><path class="fine" d="M5 38 Q60 36 108 40 M20 47 H34 M46 47 H60 M72 47 H86"/></g>`;

// Business: Hemd mit Krawatte, Stoffhose mit Bügelfalte, Lederschuh. front: Ärmel, die auf dem Hemd liegen
function shirt({ left, right, front }) {
  const body = 'M126 106 Q170 98 214 106 L220 248 Q196 262 170 250 Q144 262 120 248Z';
  return shadow(line(path(left), SHADE, 38) + (front ? '' : line(path(right), SHADE, 38)) + `<path class="shade" d="${body}"/>`)
    + limb(left, 32, PAPER, 18) + (front ? '' : limb(right, 32, PAPER, 18))
    + `<path class="body" d="${body}"/>${line('M127 111L123 152' + (front ? '' : 'M213 111L217 152'), PAPER, 6)}
    <path class="fine fill-acc" d="M163 112 H177 L174 126 L183 206 L170 222 L157 206 L166 126Z"/>
    <path class="body" d="M142 104 L150 84 Q170 78 190 84 L198 104 L186 122 L170 104 L154 122Z"/><path class="fine" d="M150 86 Q170 102 190 86 M190 150 H208 V170 H190Z"/>`
    + (front ? limb(right, 32, PAPER, 18) : '');
}
const suitPants = legs => pants(legs, points => line(path(points), PEN, 3));
const LEATHER = 'M5 12 Q20 18 37 8 L57 24 Q82 27 99 35 Q111 40 111 48 H43 L35 49 V58 H6 L4 42Z';
const leatherShoe = (x, y, size, tilt = 0) => `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${size})">
  <path class="shade" transform="translate(5 4)" d="${LEATHER}"/><path class="body fill-acc" d="${LEATHER}"/><path class="fine" d="M5 42 H43 L108 42 M80 28 Q74 36 78 42 M42 22 L52 14 M50 28 L60 20"/></g>`;
const POINTED = 'M30 -8 Q51 10 55 46 Q51 76 53 104 Q54 134 30 134 Q6 134 7 104 Q9 76 5 46 Q9 10 30 -8Z';
const leatherTop = (x, y, size, tilt = 0) => `<g transform="translate(${x} ${y}) rotate(${tilt} ${30 * size} ${67 * size}) scale(${size})">
  <path class="shade" transform="translate(5 4)" d="${POINTED}"/><path class="body fill-acc" d="${POINTED}"/>
  <path class="fine body" d="M30 72 Q46 74 44 102 Q42 122 30 122 Q18 122 16 102 Q14 74 30 72Z"/><path class="fine" d="M9 30 Q30 18 51 30 M20 48 H40 M20 58 H40"/></g>`;

const frame = (inner, box = '0 0 340 340') => `<svg viewBox="${box}" aria-hidden="true">${inner}</svg>`;
const cross = '<path class="no" d="M262 26 L310 74 M310 26 L262 74"/>';
const ring = '<path class="ring" d="M46 86 L34 78 M40 112 H26 M302 180 L316 174 M306 206 H320"/>';

const THEMES = { daily: 'Alltag', sport: 'Sport', business: 'Business' };
const KINDS = {
  top: {
    label: 'Oberteil', rule: 'Der Saum bleibt frei. Daran misst die App, wie breit das Teil ist.',
    poses: {
      daily: [
        { name: 'Der Winker', tip: 'Ein Ärmel in die Hüfte, der andere winkt.', arms: { left: [[134, 124], [70, 166], [106, 208]], right: [[206, 124], [270, 146], [284, 62]] }, extra: word('HALLO!', '244 14 1.1 6') },
        { name: 'Die Superheldin', tip: 'Beide Ärmel in die Hüfte. Braucht wenig Platz.', arms: { left: [[134, 124], [66, 164], [106, 208]], right: [[206, 124], [274, 164], [234, 208]] }, extra: ring },
        { name: 'Der Lässige', tip: 'Ärmel locker nach unten, mit etwas Abstand zum Körper.', arms: { left: [[134, 124], [90, 184], [70, 248]], right: [[206, 124], [250, 184], [270, 248]] }, extra: '' }
      ],
      sport: [
        { name: 'Die Sprinterin', tip: 'Ärmel wie beim Rennen: einer nach vorne, einer nach hinten.', arms: { left: [[134, 124], [74, 152], [62, 216]], right: [[206, 124], [262, 162], [280, 98]] }, extra: word('LOS!', '40 28 1.1 -6') },
        { name: 'Der Muskelprotz', tip: 'Beide Ärmel anwinkeln und die Muskeln zeigen.', arms: { left: [[134, 124], [66, 146], [84, 84]], right: [[206, 124], [274, 146], [256, 84]] }, extra: word('STARK!', '128 26 1.1 -3') },
        { name: 'Der Torjubel', tip: 'Fürs Trikot: kurze Ärmel einfach zur Seite.', short: true, arms: { left: [[136, 126], [82, 152]], right: [[204, 126], [258, 152]] }, extra: word('TOR!', '144 46 1.2 -4') }
      ],
      business: [
        { name: 'Der Denker', tip: 'Ein Ärmel in die Hüfte, der andere an den Kragen.', arms: { left: [[134, 122], [72, 166], [110, 206]], right: [[206, 124], [254, 186], [206, 128]], front: true }, extra: word('HMM?', '232 44 1.2 5') },
        { name: 'Der Handschlag', tip: 'Ein Ärmel nach unten, der andere begrüßt den Kunden.', arms: { left: [[134, 122], [96, 184], [82, 246]], right: [[206, 122], [244, 182], [296, 160]] }, extra: word('DEAL!', '240 92 1.1 -5') },
        { name: 'Die Chefin', tip: 'Ein Ärmel locker nach unten, der andere in die Hüfte.', arms: { left: [[134, 122], [98, 184], [84, 246]], right: [[206, 122], [268, 166], [232, 206]] }, extra: ring }
      ]
    },
    draw: (pose, theme) => theme === 'business' ? shirt(pose.arms) : theme === 'daily' ? hoodie(pose.arms) : pose.short ? jersey(pose.arms) : jacket(pose.arms),
    guide: `<path class="guide" d="M112 272 H228"/>${word('SAUM FREI', '112 290 1 0')}`,
    bad: ['Ärmel über dem Saum', () => hoodie({ left: [[134, 124], [84, 190], [96, 250]], right: [[206, 124], [252, 190], [236, 250]] }) + limb([[96, 236], [178, 252]], 34, ACC) + limb([[244, 226], [166, 232]], 34, ACC)]
  },
  pants: {
    label: 'Hose', rule: 'Der Bund liegt gerade und offen da. Daran richtet die App das Oberteil aus.',
    poses: {
      daily: [
        { name: 'Der Standfeste', tip: 'Beine gerade, unten eine Handbreit Abstand.', legs: { left: [[144, 104], [138, 200], [130, 300]], right: [[197, 104], [203, 200], [211, 300]] }, extra: '' },
        { name: 'Das Spielbein', tip: 'Ein Bein gerade, das andere knickt am Knie leicht nach außen.', legs: { left: [[144, 104], [140, 200], [136, 300]], right: [[197, 104], [236, 194], [214, 298]] }, extra: '<path class="ring" d="M270 178 L284 170 M274 200 H290 M270 222 L282 230"/>' },
        { name: 'Der Schritt', tip: 'Beide Beine leicht geöffnet, wie beim Losgehen.', legs: { left: [[144, 104], [130, 196], [112, 294]], right: [[197, 104], [208, 200], [222, 296]] }, extra: '' }
      ],
      sport: [
        { name: 'Der Sprint', tip: 'Ein Bein gerade, das andere mit dem Knie nach vorne.', legs: { left: [[144, 104], [104, 180], [142, 252]], right: [[197, 104], [208, 204], [218, 300]] }, extra: '<path class="ring" d="M66 150 H40 M62 178 H28 M66 206 H42"/>' },
        { name: 'Die Kniebeuge', tip: 'Beide Knie leicht nach außen, die Füße wieder zusammen.', legs: { left: [[144, 104], [116, 194], [130, 292]], right: [[197, 104], [226, 194], [212, 292]] }, extra: '' },
        { name: 'Die Kurze', tip: 'Bei kurzen Hosen: Beine leicht gespreizt, Bund gerade.', cuff: 0, legs: { left: [[144, 104], [134, 206]], right: [[197, 104], [208, 206]] }, extra: '' }
      ],
      business: [
        { name: 'Der Stramme', tip: 'Beine gerade und dicht nebeneinander, Bügelfalte nach vorne.', legs: { left: [[144, 104], [144, 300]], right: [[197, 104], [197, 300]] }, extra: '' },
        { name: 'Das Standbein', tip: 'Ein Bein gerade, das andere steht ein Stück zur Seite.', legs: { left: [[144, 104], [142, 300]], right: [[197, 104], [212, 200], [226, 298]] }, extra: '' },
        { name: 'Der Laufsteg', tip: 'Beide Beine laufen unten leicht zusammen, ohne sich zu kreuzen.', legs: { left: [[144, 104], [142, 200], [148, 300]], right: [[197, 104], [202, 200], [195, 300]] }, extra: '<path class="ring" d="M108 322 H234"/>' }
      ]
    },
    draw: (pose, theme) => theme === 'business' ? suitPants(pose.legs) : theme === 'sport' ? joggers(pose.legs) : pants(pose.legs),
    guide: `<path class="guide" d="M116 46 H224"/>${word('BUND FREI', '110 16 1 0')}`,
    bad: ['Beine überkreuz', () => pants({ left: [[144, 104], [168, 200], [226, 294]], right: [[197, 104], [172, 200], [112, 294]] })]
  },
  shoes: {
    label: 'Schuhe', rule: 'Die Schuhe müssen sich berühren. Sonst schneidet das Handy nur einen aus.',
    poses: {
      daily: [
        { name: 'Das Paar', tip: 'Von oben, die Fersen berühren sich, die Spitzen zeigen leicht nach außen.', art: topShoe(84, 66, 1.45, -7) + topShoe(168, 66, 1.45, 7), feet: topShoe(125, 440, .74, -7) + topShoe(168, 440, .74, 7), extra: '' },
        { name: 'Das Profil', tip: 'Ein Schuh von der Seite. So erkennt man ihn am besten.', art: sideShoe(44, 96, 2.4), feet: sideShoe(104, 466, 1.3), extra: '' },
        { name: 'Der Tanzschritt', tip: 'Einer steht vorne, der andere liegt schräg dahinter und berührt ihn.', art: sideShoe(40, 84, 1.9, -14) + sideShoe(96, 152, 1.9), feet: sideShoe(98, 452, 1.05, -14) + sideShoe(132, 486, 1.05), extra: '<path class="ring" d="M250 84 Q268 92 272 110 M268 66 Q292 78 298 104"/>' }
      ],
      sport: [
        { name: 'Der Startschuss', tip: 'Ein Schuh von der Seite, die Ferse leicht angehoben.', art: runShoe(62, 74, 2.1, 16), feet: runShoe(112, 446, 1.2, 14), extra: '<path class="ring" d="M36 112 H12 M30 142 H14 M26 172 H6"/>' },
        { name: 'Der Sprung', tip: 'Zwei Schuhe von der Seite, schräg hintereinander.', art: runShoe(34, 104, 1.75, -16) + runShoe(112, 172, 1.75, -16), feet: runShoe(92, 464, 1, -16) + runShoe(142, 498, 1, -16), extra: '' },
        { name: 'Der Vorsprung', tip: 'Von oben, dicht an dicht, einer ein Stück weiter vorne.', art: topShoe(94, 96, 1.4) + topShoe(161, 40, 1.4), feet: topShoe(130, 448, .72) + topShoe(164, 424, .72), extra: '' }
      ],
      business: [
        { name: 'Die Parade', tip: 'Von oben, ganz gerade und Seite an Seite.', art: leatherTop(94, 70, 1.4) + leatherTop(161, 70, 1.4), feet: leatherTop(128, 444, .74) + leatherTop(163, 444, .74), extra: '' },
        { name: 'Das V', tip: 'Fersen zusammen, Spitzen auseinander.', art: leatherTop(79, 66, 1.4, -14) + leatherTop(176, 66, 1.4, 14), feet: leatherTop(120, 442, .74, -14) + leatherTop(171, 442, .74, 14), extra: '' },
        { name: 'Der Auftritt', tip: 'Ein Schuh von der Seite, flach auf dem Boden.', art: leatherShoe(40, 104, 2.3), feet: leatherShoe(104, 470, 1.25), extra: '' }
      ]
    },
    draw: pose => pose.art,
    guide: '',
    bad: ['Lücke dazwischen', () => topShoe(62, 96, 1.2) + topShoe(196, 96, 1.2)]
  }
};

// ---------- Bedienung ----------

const $ = id => document.getElementById(id);
const query = new URLSearchParams(location.search);
let topic = Object.hasOwn(THEMES, query.get('thema')) ? query.get('thema') : 'daily';
const chosen = Object.fromEntries(Object.keys(THEMES).map(key => [key, { top: 0, pants: 0, shoes: 0 }]));
let kind = Object.hasOwn(KINDS, query.get('teil')) || query.get('teil') === 'outfit' ? query.get('teil') : 'top';
if (KINDS[kind]?.poses[topic][query.get('pose')]) chosen[topic][kind] = Number(query.get('pose'));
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
  $('topics').innerHTML = Object.entries(THEMES).map(([key, label]) => `<label><input type="radio" name="topic" value="${key}"${key === topic ? ' checked' : ''}><span>${label}</span></label>`).join('');
  if (kind === 'outfit') {
    const [top, legs, feet] = Object.keys(KINDS).map(key => KINDS[key].poses[topic][chosen[topic][key]]);
    // Schuhe stehen unter der Mitte beider Hosenbeine, bei kurzen Hosen bleiben sie unten
    const middle = (legs.legs.left.at(-1)[0] + legs.legs.right.at(-1)[0]) / 2;
    const foot = `<g transform="translate(${middle - 168} 0)">${feet.feet}</g>`;
    $('content').innerHTML = `<div class="sketch pen pose outfit">${frame(`<g transform="translate(0 172)">${KINDS.pants.draw(legs, topic)}</g>${foot}${KINDS.top.draw(top, topic)}`, '0 40 340 520')}</div>
      <h2>So sieht es zusammen aus</h2>
      <p class="tip">${top.name}, ${legs.name} und ${feet.name}. Wähl oben andere Posen und schau, was zusammenpasst.</p>`;
    return;
  }
  const { poses, draw, guide, rule, bad } = KINDS[kind];
  const pose = poses[topic][chosen[topic][kind]];
  $('content').innerHTML = `<div class="sketch pen pose">${frame(draw(pose, topic) + pose.extra + guide)}</div>
    <div><h2>${pose.name}</h2><p class="tip">${pose.tip}</p></div>
    <div class="picks" id="picks">${poses[topic].map((entry, i) => `<button type="button" aria-pressed="${i === chosen[topic][kind]}"><span class="sketch pen">${frame(draw(entry, topic))}</span>${entry.name}</button>`).join('')}</div>
    <p><strong>Wichtig:</strong> ${rule}</p>
    <div class="picks"><div class="bad" aria-label="Lieber nicht: ${bad[0]}"><span class="sketch pen">${frame(bad[1]() + cross)}</span>Lieber nicht: ${bad[0]}</div></div>`;
  $('picks').querySelectorAll('button').forEach((button, i) => {
    button.onclick = () => { chosen[topic][kind] = i; render(); $('picks').children[i].focus({ preventScroll: true }); };
  });
}
$('topics').onchange = event => { topic = event.target.value; render(); $('topics').querySelector(':checked').focus({ preventScroll: true }); };
render();
