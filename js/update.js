// Offline-Betrieb und Updates: neue Versionen finden, anbieten und einschalten
import { showToast } from './ui.js';

// Beim Entwickeln auf dem eigenen PC aus, damit Änderungen sofort sichtbar sind (?offline zum Testen)
const local = ['localhost', '127.0.0.1'].includes(location.hostname) && !location.search.includes('offline');
const enabled = 'serviceWorker' in navigator && !local;

let registering;
let updating = false;

export function startUpdates() {
  if (!enabled) return;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (updating) location.reload(); });
  registering = navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
  registering.then(registration => {
    if (registration.waiting && navigator.serviceWorker.controller) offer(registration.waiting);
    registration.addEventListener('updatefound', () => {
      const worker = registration.installing;
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) offer(worker);
      });
    });
  }).catch(error => console.error('Offline-Betrieb nicht möglich:', error));
}

function activate(worker) {
  updating = true;
  worker.postMessage('activate');
}
const offer = worker => showToast('Neue Version ist da', 'Aktualisieren', () => activate(worker));

// Nummer der Version, die gerade läuft. null, wenn sie (noch) nicht bekannt ist.
export async function runningVersion() {
  if (!enabled) return null;
  const worker = navigator.serviceWorker.controller ?? (await navigator.serviceWorker.ready).active;
  return new Promise(resolve => {
    const channel = new MessageChannel();
    channel.port1.onmessage = event => resolve(event.data);
    setTimeout(resolve, 3000, null);
    worker.postMessage('version', [channel.port2]);
  });
}

// Liegt eine neue Version bereit? Gibt eine Funktion zurück, die sie einschaltet, sonst null.
export async function readyUpdate() {
  const waiting = (await registering)?.waiting;
  return waiting ? () => activate(waiting) : null;
}

// Fragt im Internet nach und wartet, bis eine neue Version fertig geladen ist. Ohne Netz gibt es einen Fehler.
export async function searchUpdate() {
  const registration = await registering;
  if (!registration) throw new Error('Updates sind hier ausgeschaltet');
  await registration.update();
  const worker = registration.installing;
  if (worker) await new Promise((resolve, reject) => {
    const check = () => {
      if (worker.state === 'redundant') reject(new Error('Neue Version nicht vollständig geladen'));
      else if (worker.state !== 'installing') resolve();
    };
    worker.addEventListener('statechange', check);
    check();
  });
  return readyUpdate();
}
