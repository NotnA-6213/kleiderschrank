// Start der App: Daten laden, Screens anmelden, Offline-Betrieb einschalten
import { getItems, init } from './store.js';
import { $, applyTheme, countText, recall, showToast } from './ui.js';
import { go, register, start } from './router.js';
import { closet } from './screens/closet.js';
import { detail } from './screens/detail.js';
import { edit } from './screens/edit.js';
import { outfits } from './screens/outfits.js';
import { balance, listing, sell } from './screens/sell.js';
import { bundleListing, chooseParts } from './screens/bundle.js';
import { settings } from './screens/settings.js';
import { sort } from './screens/sort.js';
import { tryOn } from './screens/tryon.js';
import { features } from './screens/features.js';
import { guide } from './screens/guide.js';
import { measureShapes } from './shape.js';
import { startUpdates } from './update.js';

register({
  schrank: closet, teil: detail, neu: root => edit(root), sortieren: sort, bearbeiten: edit, outfits,
  verkaufen: sell, anzeige: listing, bundle: bundleListing, 'bundle-teile': chooseParts, bilanz: balance, einstellungen: settings, anleitung: guide, funktionen: features, anprobe: tryOn
});

applyTheme();
try {
  const migrated = await init();
  start();
  if (!recall('guide-seen', false)) go('anleitung');
  if (migrated) showToast(`${countText(migrated, 'Teil', 'Teile')} aus der alten App übernommen`);
  setTimeout(() => measureShapes(getItems()), 2000);   // nach dem Startbildschirm in Ruhe vorab, damit Outfits gleich richtig liegen
} catch (error) {
  console.error(error);
  $('app').innerHTML = `<div class="failure"><h1>Speicher nicht erreichbar</h1>
    <p>Schließ die App und öffne sie neu. Im privaten Modus des Browsers funktioniert sie nicht zuverlässig.</p>
    <button class="pill primary" id="reload">Neu laden</button></div>`;
  $('reload').onclick = () => location.reload();
}

startUpdates();
