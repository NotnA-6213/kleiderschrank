// Erinnert an die Sicherung, wenn eigene Teile noch in keiner Sicherung stecken
import { getItems, getSold, today } from './store.js';
import { daysSince, recall, remember } from './ui.js';

const MANY = 5;          // so viele neue Teile reichen für eine Erinnerung
const WAIT_DAYS = 14;    // bei weniger Teilen erst nach dieser Zeit
const SNOOZE_DAYS = 7;   // Pause, wenn man den Hinweis schließt

const dayOf = time => new Date(time).toLocaleDateString('sv');

// time: Zeitpunkt, bis zu dem alles in der Sicherung steckt
export function markBackup(time = Date.now(), day = today()) {
  remember('last-backup', day);
  remember('last-backup-time', time);
}

export function unsavedItems() {
  const day = recall('last-backup', null);
  // Sicherungen aus älteren Versionen haben nur ein Datum, dann zählt der ganze Tag als gesichert
  const time = recall('last-backup-time', day ? new Date(day + 'T23:59:59').getTime() : 0);
  return [...getItems(), ...getSold()].filter(item => !item.example && item.createdAt > time);
}

export function backupDue() {
  const snoozed = recall('backup-snooze', null);
  if (snoozed && daysSince(snoozed) < SNOOZE_DAYS) return false;
  const items = unsavedItems();
  if (!items.length) return false;
  return items.length >= MANY || daysSince(dayOf(Math.min(...items.map(item => item.createdAt)))) >= WAIT_DAYS;
}

export const snoozeBackup = () => remember('backup-snooze', today());
