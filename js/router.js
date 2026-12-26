// Wechselt zwischen den Screens. Die Adresse steht hinter dem #, z. B. #/teil/abc
import { $, icon } from './ui.js';
import { APP_NAME } from './device.js';

const TABS = [['schrank', 'hanger', 'Schrank'], ['outfits', 'outfits', 'Outfits'], ['verkaufen', 'tag', 'Verkaufen'], ['bilanz', 'chart', 'Bilanz']];
const screens = {};
const scrollPositions = new Map();
let stack = [];
let replacing = false;

export const register = entries => Object.assign(screens, entries);

function parse() {
  const [name, id] = location.hash.replace(/^#\/?/, '').split('/');
  if (!Object.hasOwn(screens, name)) return { name: 'schrank' };
  try { return { name, id: id && decodeURIComponent(id) }; } catch (e) { return { name: 'schrank' }; }   // kaputte Adresse
}

export function go(path, { replace = false } = {}) {
  const hash = '#/' + path;
  if (location.hash === hash) { refresh(); return; }
  replacing = replace;
  if (replace) location.replace(hash); else location.hash = hash;
}
// Zurück zum vorherigen Screen; ohne Vorgänger zum angegebenen
export function back(fallback = 'schrank') {
  if (stack.length > 1) history.back(); else go(fallback, { replace: true });
}

function draw() {
  const { name, id } = parse();
  const root = $('app');
  root.replaceChildren();
  screens[name](root, id);
  const dock = $('dock');
  dock.hidden = !TABS.some(([tab]) => tab === name);
  dock.innerHTML = dock.hidden ? '' : `<nav aria-label="Hauptnavigation">${TABS.map(([tab, symbol, label]) =>
    `<a href="#/${tab}"${tab === name ? ' aria-current="page"' : ''}>${icon(symbol)}${label}</a>`).join('')}</nav>
    <a class="add" href="#/neu" aria-label="Neues Teil einlesen">${icon('plus')}</a>`;
  const heading = root.querySelector('h1');
  document.title = heading && name !== 'schrank' ? `${heading.textContent.replace(/\.$/, '')} · ${APP_NAME}` : APP_NAME;
}

// Aktuellen Screen neu zeichnen, z. B. nach „Rückgängig“
export function refresh() {
  const y = scrollY;
  draw();
  scrollTo(0, y);
}

function navigate() {
  const hash = location.hash;
  scrollPositions.set(stack.at(-1), scrollY);
  const goingBack = stack.at(-2) === hash;
  if (goingBack) stack.pop();
  else if (replacing) stack[Math.max(0, stack.length - 1)] = hash;
  else stack.push(hash);
  replacing = false;

  const show = () => {
    draw();
    scrollTo(0, goingBack ? scrollPositions.get(hash) || 0 : 0);
    // Vorleseprogramme und Tastatur starten oben im neuen Screen
    $('app').focus({ preventScroll: true });
  };
  if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const transition = document.startViewTransition(show);
    transition.ready.catch(() => {});
    transition.finished.catch(() => {});
  } else show();
}

export function start() {
  history.scrollRestoration = 'manual';
  stack = [location.hash];
  addEventListener('hashchange', navigate);
  draw();
}
