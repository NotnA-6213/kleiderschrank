// Ausschnitt aus der Zwischenablage holen, mit Anleitung und Meldungen. Für Einlesen und Anprobe
import { pasteImage } from './photo.js';
import { isAndroid } from './device.js';
import { showToast } from './ui.js';

export const cutSteps = `<details class="more"><summary>Genauer erklärt</summary><ol>${(isAndroid
  ? ['Geht nicht auf jedem Handy: In der Galerie-App den Finger auf das Teil halten', '„Kopieren“ wählen', 'Zurück in die App und „Ausschnitt einfügen“ antippen. Gespeicherte Ausschnitte gehen auch über „Aus Fotos wählen“']
  : ['Mit der Kamera-App knipsen', 'In der Fotos-App den Finger auf das Teil halten und „Kopieren“ wählen', 'Zurück in die App und „Ausschnitt einfügen“ antippen']).map(step => `<li>${step}</li>`).join('')}</ol></details>`;

// Muss direkt beim Tippen laufen. Gibt null zurück, wenn nichts kam, dann steht der Grund schon in der Meldung.
export async function pasteCopied() {
  let image;
  try { image = await pasteImage(); } catch (e) {
    console.error(e);
    showToast(`Nichts eingefügt. Tippe noch einmal und bestätige mit ${isAndroid ? '„Zulassen“' : '„Einsetzen“'}.`);
    return null;
  }
  if (!image) showToast(`Kein Bild kopiert. Kopiere das Teil erst in der ${isAndroid ? 'Galerie' : 'Fotos-App'}.`);
  return image;
}
