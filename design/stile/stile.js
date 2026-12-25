// Entwurf: Stil, Hell/Dunkel und Screen umschalten. Die Screens sind Momentaufnahmen der App (screens.js).
const root = document.documentElement;
const view = document.getElementById('view');
const query = new URLSearchParams(location.search);
const pick = (value, allowed) => (allowed.includes(value) ? value : null);

const state = {
  style: pick(query.get('stil'), ['schlicht', 'street', 'pop']) || 'street',
  theme: pick(query.get('modus'), ['light', 'dark']) || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
  screen: pick(query.get('screen'), ['schrank', 'outfits', 'logo']) || 'schrank',
};

// Kleiderbügel als Linie, 24 × 24, für Navigation und Hinweise
const HANGERS = {
  schlicht: '<path d="M12 9V8c0-1.2 2-1.5 2-3.2a2 2 0 0 0-4 0M12 9L2.5 16.5c-.8.6-.4 2 .6 2h17.8c1 0 1.4-1.4.6-2z"/>',
  street: '<path d="M9 6V3.2h6V7l-3 2v2" stroke-width="2.6"/><path d="M12 11L2 17v3.2h20V17z" stroke-width="2.6"/>',
  pop: '<path d="M9.4 5.2a2.7 2.7 0 1 1 4.2 2.2c-1 .7-1.6 1.2-1.6 2.6" stroke-width="2.8"/><path d="M12 10.5L3.6 16.2c-1.8 1.3-1 3.8 1.1 3.8h14.6c2.1 0 2.9-2.5 1.1-3.8z" stroke-width="2.8"/>',
};

// App-Symbole, 180 × 180, der Rand wird vom Handy abgerundet
const APP_ICONS = {
  schlicht: '<image href="../../icons/icon-180.png" width="180" height="180"/>',
  street: `<rect width="180" height="180" fill="#0B0B0D"/><path d="M0 180L180 0v52L52 180z" fill="#1F2024"/>
    <g fill="none" stroke="#C8FF00" stroke-width="13" stroke-miterlimit="8"><path d="M71 62V37h38v29L90 79v14"/><path d="M90 89L29 122v18h122v-18z"/></g>`,
  pop: `<rect width="180" height="180" fill="#B79CFF"/><circle cx="150" cy="24" r="46" fill="#FFD23F"/><circle cx="18" cy="168" r="40" fill="#7FE0C3"/>
    <path d="M73 52a18 18 0 1 1 28 15c-7 5-11 8-11 18" fill="none" stroke="#2D1B5A" stroke-width="12" stroke-linecap="round"/>
    <path d="M90 84L37 119c-10 8-6 23 7 23h92c13 0 17-15 7-23z" fill="#FF6FA5" stroke="#2D1B5A" stroke-width="10" stroke-linejoin="round"/>
    <g fill="none" stroke="#2D1B5A" stroke-width="7" stroke-linecap="round"><path d="M74 115v.1M106 115v.1"/><path d="M80 125q10 8 20 0" stroke-width="5"/></g>`,
};
const LABELS = { schlicht: 'Schlicht', street: 'Street', pop: 'Pop' };
const appIcon = style => `<span class="app-icon"><svg viewBox="0 0 180 180" aria-hidden="true">${APP_ICONS[style]}</svg></span>`;
const hanger = () => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${HANGERS[state.style]}</svg>`;

const logoPage = () => `<div class="logo-page">
  <div class="big-icon">${appIcon(state.style)}</div>
  <h2>Auf dem Home-Bildschirm</h2>
  <div class="home">${Object.keys(LABELS).map(style => `<button data-set="style" data-to="${style}">${appIcon(style)}<span>${LABELS[style]}</span></button>`).join('')}</div>
  <h2>Kleiderbügel in der App</h2>
  <div class="sizes">${hanger().repeat(3)}</div>
  <h2>Farben</h2>
  <div class="swatches">${['--bg', '--card', '--photo', '--ink', '--mark', '--acc'].map(name => `<i style="background: var(${name})"></i>`).join('')}</div>
</div>`;

function fillImages(html) {
  return html.replace(/src="#(\d+)"/g, (_, index) => `src="${IMAGES[index]}"`);
}

function render() {
  root.dataset.style = state.style;
  root.dataset.theme = state.theme;
  view.innerHTML = state.screen === 'logo' ? logoPage() : fillImages(SCREENS[state.screen]);
  view.querySelectorAll('svg.icon').forEach(svg => {
    if (svg.querySelector('path[d^="M12 9V8c0"]')) svg.innerHTML = HANGERS[state.style];
  });
  const tab = view.querySelector('[name="view"][value="combine"]');
  if (tab) tab.checked = true;
  document.querySelectorAll('[data-set]').forEach(button => button.setAttribute('aria-pressed', state[button.dataset.set] === button.dataset.to));
  document.getElementById('mode').textContent = state.theme === 'dark' ? 'Hell' : 'Dunkel';
  history.replaceState(null, '', `?stil=${state.style}&modus=${state.theme}&screen=${state.screen}`);
}

document.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (link) {
    event.preventDefault();
    const target = link.getAttribute('href').replace('#/', '');
    if (SCREENS[target]) { state.screen = target; render(); scrollTo(0, 0); }
    return;
  }
  const button = event.target.closest('button');
  if (!button) return;
  if (button.id === 'mode') state.theme = state.theme === 'dark' ? 'light' : 'dark';
  else if (button.dataset.set === 'screen') state.screen = state.screen === 'logo' ? 'schrank' : 'logo';
  else if (button.dataset.set) state[button.dataset.set] = button.dataset.to;
  else return;
  render();
});
// Umschalter „Kombinieren / Gemerkt“
document.addEventListener('change', event => {
  if (event.target.name !== 'view') return;
  document.getElementById('combine').hidden = event.target.value !== 'combine';
  document.getElementById('saved').hidden = event.target.value !== 'saved';
});

render();
