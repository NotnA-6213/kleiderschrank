// Legt die App fest auf dem Handy ab, damit sie ohne Internet startet.
// WICHTIG: Nach jeder Änderung an der App die VERSION erhöhen, sonst bekommen Handys sie nicht.
const VERSION = 40;
const CACHE = `schrank-v${VERSION}`;
const FILES = [
  './', 'manifest.webmanifest', 'css/style.css', 'css/looks.css', 'css/splash.css', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
  'fonts/anton.woff2', 'fonts/baloo-2-800.woff2', 'fonts/bricolage-grotesque-800.woff2', 'fonts/inter.woff2', 'fonts/nunito.woff2',
  'js/app.js', 'js/color-pick.js', 'js/device.js', 'js/doll.js', 'js/doll-measure.js', 'js/examples.js', 'js/features.js', 'js/looks.js', 'js/offer.js', 'js/outfit.js', 'js/photo.js', 'js/photo-input.js', 'js/poses.js', 'js/reminder.js', 'js/router.js', 'js/sale-photos.js', 'js/seasons.js', 'js/shape.js', 'js/share.js', 'js/sketches.js', 'js/splash.js', 'js/store.js', 'js/types.js', 'js/ui.js', 'js/update.js', 'js/weather.js',
  'js/screens/bundle.js', 'js/screens/closet.js', 'js/screens/detail.js', 'js/screens/edit.js', 'js/screens/features.js', 'js/screens/guide.js',
  'js/screens/outfits.js', 'js/screens/sell.js', 'js/screens/settings.js', 'js/screens/sort.js', 'js/screens/tryon.js'
];

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES.map(file => new Request(file, { cache: 'reload' })));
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
