// Entwurf: gezeichnete Buchstaben, Schatten und Bedienung der Karten

// Buchstaben aus Strichen (10 breit, 14 hoch), dadurch ist keine Schrift nötig
const GLYPHS = {
  A: 'M0 14L5 0L10 14M2 9H8', E: 'M8 0H1V14H8M1 7H7', F: 'M8 0H1V14M1 7H7', G: 'M9 2Q1 -3 1 7Q1 16 9 13V8H5', H: 'M1 0V14M9 0L8 14M1 7H9',
  I: 'M3 0V14', K: 'M1 0V14M8 0L1 8L9 14', L: 'M1 0V14H8', M: 'M0 14L2 0L6 9L10 0L12 14', N: 'M1 14V0L8 14V0', O: 'M5 0Q0 0 0 7Q0 14 5 14Q10 14 10 7Q10 0 5 0Z',
  P: 'M1 14V0Q9 -1 9 4Q9 8 1 8', R: 'M1 14V0Q9 -1 9 4Q8 8 1 8L9 14', S: 'M8 1Q1 -2 1 3Q1 6 5 7Q9 8 8 11Q7 16 0 13', T: 'M0 0H10M5 0V14', U: 'M1 0V9Q1 14 5 14Q9 14 9 9V0',
  V: 'M0 0L5 14L10 0', W: 'M0 0L3 14L6 5L9 14L12 0', Z: 'M1 0H9L0 14H9', '1': 'M1 4L5 0V14', '5': 'M8 0H2L1 6Q9 4 9 9Q8 15 0 13', '€': 'M10 2Q3 -2 3 7Q3 16 10 12M0 5H8M0 9H7',
  '!': 'M3 0V9M3 13.8V14', '?': 'M1 3Q2 -1 6 0Q10 2 7 6Q5 8 5 10M5 13.8V14',
};
GLYPHS['Ü'] = GLYPHS.U + 'M3 -4.5V-4.4M7 -4.5V-4.4';
GLYPHS['Ö'] = GLYPHS.O + 'M3 -4.5V-4.4M7 -4.5V-4.4';
const WIDTHS = { I: 8, M: 16, W: 16, ' ': 8, '!': 7, '1': 9 };

document.querySelectorAll('[data-word]').forEach(group => {
  const [x, y, size, tilt] = group.dataset.at.split(' ');
  let left = 0;
  group.setAttribute('transform', `translate(${x} ${y}) rotate(${tilt}) scale(${size})`);
  group.innerHTML = [...group.dataset.word].map((char, i) => {
    const path = char === ' ' ? '' : `<path class="letter" d="${GLYPHS[char]}" transform="translate(${left} ${i % 2 ? 1 : -0.5}) rotate(${i % 3 * 3 - 3})"/>`;
    left += WIDTHS[char] ?? 13;
    return path;
  }).join('');
});

// Grauer Schatten, leicht versetzt hinter der Zeichnung
document.querySelectorAll('.a .s').forEach(path => {
  const shade = path.cloneNode();
  shade.removeAttribute('style');
  shade.setAttribute('class', 'shade');
  shade.setAttribute('transform', 'translate(8 6)');
  path.before(shade);
});

// ---------- Bedienung ----------

const $ = id => document.getElementById(id);
const root = document.documentElement;
const query = new URLSearchParams(location.search);
root.dataset.device = query.get('geraet') || (/Android/i.test(navigator.userAgent) ? 'android' : 'iphone');
root.dataset.theme = query.get('modus') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
function label() {
  $('device').textContent = root.dataset.device === 'iphone' ? 'iPhone' : 'Android';
  $('theme').textContent = root.dataset.theme === 'dark' ? 'Dunkel' : 'Hell';
}
$('device').onclick = () => { root.dataset.device = root.dataset.device === 'iphone' ? 'android' : 'iphone'; label(); };
$('theme').onclick = () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; label(); };
label();

const slides = $('slides'), last = slides.children.length - 1;
let current = 0;
slides.addEventListener('scroll', () => {
  current = Math.round(slides.scrollLeft / slides.clientWidth);
  [...$('dots').children].forEach((dot, i) => dot.classList.toggle('on', i === current));
  $('next').textContent = current === last ? 'Loslegen' : 'Weiter';
}, { passive: true });
$('next').onclick = () => slides.scrollTo({ left: current === last ? 0 : (current + 1) * slides.clientWidth, behavior: 'smooth' });
if (query.get('karte')) requestAnimationFrame(() => slides.scrollTo({ left: (query.get('karte') - 1) * slides.clientWidth }));
