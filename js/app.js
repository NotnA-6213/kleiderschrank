// Start der App: Daten laden, Screens anmelden, Offline-Betrieb einschalten
import { init } from './store.js';
import { $, applyTheme, countText, recall, showToast } from './ui.js';
import { go, register, start } from './router.js';
import { closet } from './screens/closet.js';
import { detail } from './screens/detail.js';
import { edit } from './screens/edit.js';
import { outfits } from './screens/outfits.js';
import { balance, listing, sell } from './screens/sell.js';
import { settings } from './screens/settings.js';
import { guide } from './screens/guide.js';

register({
  schrank: closet, teil: detail, neu: root => edit(root), bearbeiten: edit, outfits,
  verkaufen: sell, anzeige: listing, bilanz: balance, einstellungen: settings, anleitung: guide
});

applyTheme();
try {
  const migrated = await init();
  start();
  if (!recall('guide-seen', false)) go('anleitung');
  if (migrated) showToast(`${countText(migrated, 'Teil', 'Teile')} aus der alten App übernommen`);
} catch (error) {
  console.error(error);
  $('app').innerHTML = `<div class="failure"><h1>Speicher nicht erreichbar</h1>
    <p>Schließ die App und öffne sie neu. Im privaten Modus von Safari funktioniert sie nicht zuverlässig.</p>
    <button class="pill primary" onclick="location.reload()">Neu laden</button></div>`;
}

// ---------- Offline-Betrieb und Updates ----------

// Beim Entwickeln auf dem eigenen PC aus, damit Änderungen sofort sichtbar sind (?offline zum Testen)
const local = ['localhost', '127.0.0.1'].includes(location.hostname) && !location.search.includes('offline');
if ('serviceWorker' in navigator && !local) {
  let updating = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (updating) location.reload(); });
  const offer = worker => showToast('Neue Version ist da', 'Aktualisieren', () => { updating = true; worker.postMessage('activate'); });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(registration => {
    if (registration.waiting && navigator.serviceWorker.controller) offer(registration.waiting);
    registration.addEventListener('updatefound', () => {
      const worker = registration.installing;
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) offer(worker);
      });
    });
  }).catch(error => console.error('Offline-Betrieb nicht möglich:', error));
}
