// Atelier 2: Beispieldaten und kleine Helfer für alle Screens.
// Nur für den Entwurf, nicht der Code der späteren App.

// ---------- Merken (überlebt den Wechsel zwischen den Screens) ----------

function remember(area, key, value) {
  try { area().setItem('atelier2-' + key, JSON.stringify(value)); } catch (e) { /* Speicher gesperrt: Entwurf läuft trotzdem */ }
}
function recall(area, key, fallback) {
  try { return JSON.parse(area().getItem('atelier2-' + key)) ?? fallback; } catch (e) { return fallback; }
}
const session = () => window.sessionStorage;
const local = () => window.localStorage;

// ---------- Hell / Dunkel ----------

const params = new URLSearchParams(location.search);
const systemDark = matchMedia('(prefers-color-scheme: dark)');

function applyTheme() {
  // ?theme=Dunkel in der Adresse gewinnt (für Screenshots), sonst die Einstellung
  const forced = { Hell: 'light', Dunkel: 'dark' }[params.get('theme')];
  const choice = forced || recall(local, 'theme', 'system');
  const dark = choice === 'dark' || (choice === 'system' && systemDark.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]').content = dark ? '#101012' : '#F4F3EF';
}
applyTheme();
systemDark.addEventListener('change', applyTheme);

// Die alten Atelier-Screens kennen die Einstellung nicht, daher Hell/Dunkel mitgeben
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="../atelier/"]');
  if (link) link.search = '?theme=' + (document.documentElement.dataset.theme === 'dark' ? 'Dunkel' : 'Hell') + '&atelier2=1';
});

// ---------- Beispieldaten ----------

const ITEMS = [
  { id: 'trikot', name: 'Heimtrikot 23/24', category: 'Trikots', kind: 'jersey', color: 'Blau', fill: '#2A47A8', shade: '#8E2338', size: 'M', season: 'Sommer', price: 35, worn: 'vor 8 Monaten', sell: true },
  { id: 'hoodie', name: 'Oversize Hoodie', category: 'Oberteile', kind: 'hoodie', color: 'Grün', fill: '#6B7A45', shade: '#525E33', size: 'L', season: 'Herbst', price: 49, worn: 'gestern', sell: false },
  { id: 'cargo', name: 'Cargo Pants', category: 'Hosen', kind: 'pants', color: 'Schwarz', fill: '#2E2E34', shade: '#1D1D22', size: '32', season: 'Ganzjährig', price: 55, worn: 'vor 3 Tagen', sell: false },
  { id: 'sneaker', name: 'Retro Sneaker', category: 'Schuhe', kind: 'shoe', color: 'Weiß', fill: '#FBFAF6', shade: '#CFCBC0', size: '43', season: 'Ganzjährig', price: 80, worn: 'heute', sell: false },
  { id: 'tee', name: 'Heavy Tee', category: 'Oberteile', kind: 'tee', color: 'Weiß', fill: '#FBFAF6', shade: '#DAD6CB', size: 'L', season: 'Sommer', price: 20, worn: 'vor 2 Wochen', sell: false },
  { id: 'jacke', name: 'Regenjacke', category: 'Jacken', kind: 'jacket', color: 'Gelb', fill: '#D9A928', shade: '#AE8315', size: 'M', season: 'Herbst', price: 70, worn: 'vor 5 Tagen', sell: false },
  { id: 'jeans', name: 'Straight Jeans', category: 'Hosen', kind: 'pants', color: 'Blau', fill: '#4A6A9C', shade: '#35507A', size: '32', season: 'Ganzjährig', price: 60, worn: 'vor 6 Tagen', sell: false },
  { id: 'auswaerts', name: 'Auswärtstrikot', category: 'Trikots', kind: 'tee', color: 'Gelb', fill: '#E3B52B', shade: '#22366F', size: 'M', season: 'Sommer', price: 40, worn: 'vor 1 Jahr', sell: true }
];

const COLORS = { Schwarz: '#2E2E34', 'Weiß': '#FBFAF6', Blau: '#2A47A8', 'Grün': '#6B7A45', Gelb: '#D9A928' };
const SEASONS = ['Frühling', 'Sommer', 'Herbst', 'Winter', 'Ganzjährig'];

// ---------- Platzhalter-Bilder, stehen für freigestellte Fotos ----------

function garment({ id, kind, fill, shade }) {
  const tee = 'M72 60 L44 72 L16 118 L46 136 L57 120 L56 204 Q100 210 144 204 L143 120 L154 136 L184 118 L156 72 L128 60 Q100 82 72 60Z';
  const long = 'M70 64 L46 76 L18 182 L46 190 L59 134 L58 208 L142 208 L141 134 L154 190 L182 182 L154 76 L130 64 Q100 84 70 64Z';
  const collar = `<path d="M72 60 Q100 82 128 60 L121 57 Q100 72 79 57Z" fill="${shade}"/>`;
  const line = `fill="none" stroke="${shade}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`;
  const shapes = {
    tee: `<path class="cut" d="${tee}" fill="${fill}"/>${collar}<path d="M57 120 L59 98 M143 120 L141 98" ${line}/>`,
    jersey: `<clipPath id="clip-${id}"><path d="${tee}"/></clipPath><path class="cut" d="${tee}" fill="${fill}"/>
      <g clip-path="url(#clip-${id})" fill="${shade}"><path d="M60 50h14v170H60zM93 50h14v170H93zM126 50h14v170h-14z"/></g>${collar}`,
    hoodie: `<path class="cut" d="${long}" fill="${fill}"/>
      <path class="cut" d="M66 70 Q62 30 100 28 Q138 30 134 70 Q100 100 66 70Z" fill="${fill}"/>
      <path d="M78 64 Q80 42 100 42 Q120 42 122 64 Q100 82 78 64Z" fill="${shade}"/>
      <path d="M74 158 H126 L134 190 H66Z M90 84 V112 M110 84 V108 M58 200 H142" ${line}/>`,
    jacket: `<path class="cut" d="${long}" fill="${fill}"/>
      <path class="cut" d="M72 64 L78 42 Q100 34 122 42 L128 64 Q100 82 72 64Z" fill="${shade}"/>
      <path d="M100 74 V208 M70 156 L86 172 M130 156 L114 172 M59 134 L61 104 M141 134 L139 104" ${line}/>`,
    pants: `<path class="cut" d="M66 34 H134 L150 218 H112 L100 100 L88 218 H50Z" fill="${fill}"/>
      <path d="M65 46 H135 M100 46 V100 M68 50 Q70 66 62 70 M132 50 Q130 66 138 70 M59 122 H80 L78 150 H56Z M141 122 H120 L122 150 H144Z" ${line}/>`,
    shoe: `<path class="cut" d="M24 154 L27 104 Q44 116 60 98 Q68 90 80 94 L112 122 Q134 132 160 137 Q180 142 180 158Z" fill="${fill}"/>
      <path class="cut" d="M20 154 H183 Q186 174 170 174 H34 Q20 174 20 154Z" fill="${shade}"/>
      <path d="M78 116 L92 104 M90 126 L104 114 M102 134 L116 123 M27 126 Q48 130 56 154" ${line}/>`
  };
  return `<svg viewBox="0 0 200 250" aria-hidden="true">
    <g style="stroke:var(--outline)" stroke-width="1.5" stroke-linejoin="round">${shapes[kind]}</g></svg>`;
}

// ---------- Symbole ----------

const ICONS = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  filter: '<path d="M4 8h9M19 8h1M4 16h1M11 16h9"/><circle cx="16" cy="8" r="2.6"/><circle cx="8" cy="16" r="2.6"/>',
  settings: '<path d="M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4z"/><circle cx="12" cy="12" r="3"/>',
  hanger: '<path d="M12 9V8c0-1.2 2-1.5 2-3.2a2 2 0 0 0-4 0M12 9L2.5 16.5c-.8.6-.4 2 .6 2h17.8c1 0 1.4-1.4.6-2z"/>',
  outfits: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8" r="1.5"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  edit: '<path d="M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  share: '<path d="M12 15V3M8 6.5L12 3l4 3.5M7 10H5v11h14V10h-2"/>',
  addScreen: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/>',
  phone: '<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10.5 18.5h3"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  light: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  save: '<path d="M12 3v11M8 10.5l4 3.5 4-3.5M4 15v5h16v-5"/>',
  load: '<path d="M12 14V3M8 6.5L12 3l4 3.5M4 15v5h16v-5"/>',
  cloud: '<path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9.5a4.3 4.3 0 0 1-.5 8.5z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .8-1 1.7M12 16.8v.1"/>'
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

// <i data-icon="plus"></i> im HTML durch das Symbol ersetzen
function drawIcons() {
  document.querySelectorAll('[data-icon]').forEach(el => { el.outerHTML = icon(el.dataset.icon); });
}

// ---------- Kurze Meldung unten, optional mit Aktion ----------

let toastTimer;
function showToast(text, actionLabel, action) {
  document.querySelector('.toast')?.remove();
  clearTimeout(toastTimer);
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  document.body.append(toast);
  const message = document.createElement('span');
  message.textContent = text;
  toast.append(message);
  if (action) {
    const button = document.createElement('button');
    button.textContent = actionLabel;
    button.onclick = () => { toast.remove(); action(); };
    toast.append(button);
  }
  toastTimer = setTimeout(() => toast.remove(), 7000);
}
