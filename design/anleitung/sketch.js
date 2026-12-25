// Entwurf: macht aus sauberen Pfaden lockere Handzeichnungen und bedient die Karten

// Zufall mit festem Start, damit jede Zeichnung immer gleich aussieht
function random(seed) {
  return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; };
}

// Tastet den Pfad ab und verschiebt jeden Punkt ein wenig
function wobble(path, d, amount, next) {
  return d.split(/(?=M)/).map(part => {
    path.setAttribute('d', part);
    const total = path.getTotalLength(), count = Math.max(2, Math.round(total / 6));
    const closed = /Z\s*$/i.test(part);
    const points = Array.from({ length: closed ? count : count + 1 }, (_, i) => {
      const { x, y } = path.getPointAtLength(total * i / count);
      return [x + next() * amount, y + next() * amount];
    });
    const middle = (a, b) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
    const text = point => point.map(value => value.toFixed(1)).join(' ');
    if (closed) return `M${middle(points.at(-1), points[0])}${points.map((p, i) => `Q${text(p)} ${middle(p, points[(i + 1) % points.length])}`).join('')}Z`;
    return `M${text(points[0])}${points.slice(1, -1).map((p, i) => `Q${text(p)} ${middle(p, points[i + 2])}`).join('')}L${text(points.at(-1))}`;
  }).join('');
}

document.querySelectorAll('.art path').forEach((path, index) => {
  if (path.matches('.dot')) { path.classList.add('line'); path.style.strokeWidth = 6; return; }
  const d = path.getAttribute('d'), next = random(index * 97 + 11);
  const again = path.cloneNode();
  const lines = wobble(path, d, 1.8, next), second = wobble(path, d, 2.6, next);
  path.setAttribute('d', lines);
  if (path.matches('.light')) return;
  if (path.dataset.fill) {
    // Farbe sitzt leicht versetzt, wie mit dem Marker ausgemalt
    const color = again.cloneNode();
    color.setAttribute('d', second);
    color.setAttribute('class', `fill-${path.dataset.fill}`);
    if (path.dataset.fill !== 'ink') color.setAttribute('transform', 'translate(3 3)');
    path.before(color);
    const cover = again.cloneNode();   // verdeckt, was dahinter liegt
    cover.setAttribute('d', lines);
    cover.setAttribute('class', 'fill-card');
    color.before(cover);
  }
  path.classList.add('line');
  if (!path.matches('.faint, .thin')) {
    again.setAttribute('d', second);
    again.setAttribute('class', 'again');
    path.after(again);
  }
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
