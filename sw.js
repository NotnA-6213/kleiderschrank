// Legt die App fest auf dem Handy ab, damit sie ohne Internet startet.
// WICHTIG: Nach jeder Änderung an der App die VERSION erhöhen, sonst bekommen Handys sie nicht.
const VERSION = 8;
const CACHE = `schrank-v${VERSION}`;
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&family=Inter:wght@400;500;600;700&display=swap';
const FILES = [
  './', 'manifest.webmanifest', 'css/style.css', 'icons/icon-180.png', 'icons/icon-512.png',
  'js/app.js', 'js/examples.js', 'js/photo.js', 'js/reminder.js', 'js/router.js', 'js/share.js', 'js/store.js', 'js/ui.js', 'js/update.js', 'js/weather.js',
  'js/screens/closet.js', 'js/screens/detail.js', 'js/screens/edit.js', 'js/screens/guide.js',
  'js/screens/outfits.js', 'js/screens/sell.js', 'js/screens/settings.js'
];

// Schriften von Google mitnehmen (nur lateinische Zeichen). Klappt es nicht, gilt die Systemschrift.
async function cacheFonts(cache) {
  const css = await (await fetch(FONT_CSS)).text();
  const fonts = [...css.matchAll(/\/\* latin \*\/[^}]*?url\((.*?)\)/g)].map(match => match[1]);
  await cache.addAll([FONT_CSS, ...new Set(fonts)]);
}

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES.map(file => new Request(file, { cache: 'reload' })));
  await cacheFonts(cache).catch(() => {});
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
  const names = await caches.keys();
  await Promise.all(names.filter(name => name.startsWith('schrank-') && name !== CACHE).map(name => caches.delete(name)));
  await self.clients.claim();
})()));

self.addEventListener('message', event => {
  if (event.data === 'activate') self.skipWaiting();
  if (event.data === 'version') event.ports[0].postMessage(VERSION);   // für die Anzeige in den Einstellungen
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const root = new URL('./', self.location).href;
  const page = request.url.split(/[?#]/)[0];
  const isApp = request.mode === 'navigate' && (page === root || page === root + 'index.html');
  // Alles, was nicht zur App gehört (z. B. design/), geht normal ins Internet
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return await cache.match(isApp ? root : request, { ignoreVary: true }) || fetch(request);
  })());
});
