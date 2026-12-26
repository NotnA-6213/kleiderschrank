// Entwurf Startbildschirm. Adresse: ?stil=schlicht|street|pop&modus=light|dark, mit &halt=1 bleibt das fertige Bild stehen
const params = new URLSearchParams(location.search);
const LOOKS = { schlicht: 'plain', street: 'street', pop: 'pop' };
const NAMES = { schlicht: 'Schlicht', street: 'Street', pop: 'Pop' };
let look = Object.hasOwn(LOOKS, params.get('stil')) ? params.get('stil') : 'schlicht';
let theme = params.get('modus') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const start = document.getElementById('start');
let timer;

const finish = () => { clearTimeout(timer); start.hidden = true; };
function play() {
  clearTimeout(timer);
  document.documentElement.dataset.look = LOOKS[look];
  document.documentElement.dataset.theme = theme;
  start.hidden = true;
  void start.offsetWidth;   // damit die Animation von vorn beginnt
  start.hidden = false;
  if (params.has('halt')) { start.getAnimations({ subtree: true }).forEach(a => { a.pause(); a.currentTime = 1100; }); return; }
  timer = setTimeout(finish, calm.matches ? 700 : 1300);
}
start.onclick = finish;

function choices(id, names, current, choose) {
  document.getElementById(id).replaceChildren(...Object.entries(names).map(([key, label]) => {
    const button = document.createElement('button');
    button.className = 'chip';
    button.textContent = label;
    button.setAttribute('aria-pressed', key === current());
    button.onclick = () => { choose(key); render(); play(); };
    return button;
  }));
}
function render() {
  choices('looks', NAMES, () => look, key => { look = key; });
  choices('themes', { light: 'Hell', dark: 'Dunkel' }, () => theme, key => { theme = key; });
}
document.getElementById('again').onclick = play;
render();
// Erst loslegen, wenn die Schrift da ist, sonst springt der Name
document.documentElement.dataset.look = LOOKS[look];
document.fonts.load(`800 52px ${getComputedStyle(document.documentElement).getPropertyValue('--display')}`, 'WearMe').finally(play);
