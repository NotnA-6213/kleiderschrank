// Inhalte der Seite „Funktionen und Ideen“.
// WICHTIG: Bei jedem Update mitpflegen: NEWS oben ergänzen, FEATURES und QUESTIONS anpassen, Erledigtes aus IDEAS streichen.
import { APP_NAME, isAndroid } from './device.js';

// Neueste Version zuerst, die Seite zeigt die ersten drei
export const NEWS = [
  { version: 40, items: ['Anprobe: ein Teil im Laden knipsen und mit deinem Schrank kombinieren, bevor du es kaufst'] },
  { version: 39, items: ['Diese Seite: alle Funktionen, häufige Fragen und Ideen'] },
  { version: 38, items: ['Mehrere Jahreszeiten pro Teil', 'Neue Farben wie Rosa, Türkis und Lila', 'Farbe direkt vom Foto nehmen'] },
  { version: 37, items: ['Oberteile sind in Shirts und Pullis aufgeteilt, mit Arten wie Hoodie oder Trikot'] }
];

export const FEATURES = [
  { icon: 'hanger', title: 'Schrank', link: ['schrank', 'Zum Schrank'], items: [
    'Alle Teile auf einen Blick, mit Suche',
    'Nach Kategorie und Art auswählen, zum Beispiel Shirts und dann Trikot',
    'Nach Farbe, Jahreszeit und mehr filtern',
    'Lieblingsteile mit Herz markieren und unter „Favoriten“ finden',
    'Temperatur oben rechts, wenn das Wetter eingeschaltet ist'] },
  { icon: 'plus', title: 'Teile einlesen', link: ['neu', 'Teil einlesen'], items: [
    'Foto aufnehmen oder ein vorhandenes wählen',
    '„Wie hinlegen?“ zeigt gezeichnete Posen für Alltag, Sport und Business',
    'Hintergrund entfernen: Ausschnitt kopieren und einfügen',
    'Farbe vom Foto nehmen, mehrere Jahreszeiten wählen',
    'Alles später über den Stift ändern, auch die Kategorie'] },
  { icon: 'dice', title: 'Outfits', link: ['outfits', 'Zu den Outfits'], items: [
    'Drei Ansichten: Bild, Puppe und Reihen',
    'Würfeln, passend zu Wetter, Farben und dem, was du lange nicht getragen hast',
    'Teile festhalten und nur den Rest würfeln',
    'Shirt unter Pulli legen, Accessoires dazunehmen',
    'Anprobe: Teile aus dem Laden dazu kombinieren, dann „Gekauft“ oder „Verwerfen“',
    'Outfits merken und als Bild teilen'] },
  { icon: 'copy', title: 'Verkaufen', link: ['verkaufen', 'Zum Verkaufen'], items: [
    'Titel und Text für Vinted sind schon geschrieben, du kopierst sie nur',
    'Preis einstellen und sehen, ob Gewinn oder Verlust herauskommt',
    'Maße eintragen, sie stehen gleich in der Beschreibung',
    'Bis zu fünf Verkaufsfotos pro Teil, mit gezeichneten Tipps',
    'Bundles: mehrere Teile zusammen verkaufen'] },
  { icon: 'check', title: 'Bilanz', link: ['bilanz', 'Zur Bilanz'], items: [
    'Gewinn oder Verlust aus allen Verkäufen',
    'Fehlenden Kaufpreis nachtragen oder mit 0 € rechnen',
    'Vinted-Guthaben von Hand eintragen',
    'Einen Verkauf zurücknehmen, das Teil kommt wieder in den Schrank'] },
  { icon: 'phone', title: 'Aussehen und Daten', link: ['einstellungen', 'Zu den Einstellungen'], items: [
    'Drei Stile: Schlicht, Street und Pop, jeweils hell oder dunkel',
    'Sicherung mit allen Teilen und Fotos in einer Datei',
    'Erinnerung, wenn neue Teile noch nicht gesichert sind',
    'Funktioniert auch ohne Internet, nur Wetter und Updates brauchen es',
    'Beispiele zum Ausprobieren, alle auf einmal löschbar'] }
];

export const QUESTIONS = [
  ['Wo liegen meine Fotos?', 'Nur auf diesem Handy. Es gibt kein Konto und keinen eigenen Server.'],
  ['Wie bekomme ich alles auf ein neues Handy?', `Auf dem alten Handy „Sicherung erstellen“, die Datei aufs neue bringen, dort ${APP_NAME} öffnen und „Sicherung laden“. Das ersetzt alles, was dort schon im Schrank liegt.`],
  isAndroid
    ? ['Warum sind meine Teile weg?', 'Meist wurden in Chrome die Websitedaten gelöscht, dort liegt auch dein Schrank. Mit einer Sicherung holst du alles zurück.']
    : ['Warum sind meine Teile weg?', 'Safari und das Symbol auf dem Home-Bildschirm haben getrennte Speicher. Öffne die App immer über das Symbol. Hast du das Symbol gelöscht, hilft nur eine Sicherung.'],
  ['Wie bekomme ich den Hintergrund weg?', isAndroid
    ? 'Wenn deine Galerie-App Motive ausschneiden kann: dort ausschneiden und kopieren, dann beim Einlesen auf „Ausschnitt einfügen“ tippen.'
    : 'Foto mit der Kamera-App machen, in der Fotos-App den Finger aufs Teil halten und kopieren. Dann beim Einlesen auf „Ausschnitt einfügen“ tippen.'],
  ['Warum fehlt ein Schuh im Ausschnitt?', 'Die Schuhe müssen sich auf dem Foto berühren. Sonst schneidet das Handy nur einen aus.'],
  ['Warum sehe ich die Puppe nicht?', 'Sie braucht Oberteil und Hose oder Rock als Ausschnitt ohne Hintergrund. Die App nennt dir das Teil, bei dem er noch fehlt.'],
  ['Stellt die App Anzeigen selbst bei Vinted ein?', 'Nein. Du kopierst Titel und Text, sicherst die Fotos und fügst alles bei Vinted ein.'],
  ['Welche Daten verschickt das Wetter?', 'Nur den Ort oder den ungefähren Standort, dazu wie bei jeder Webseite die IP-Adresse. Fotos und Kleidung nie. Ohne Wetter geht nichts an den Wetterdienst.'],
  ['Wie bekomme ich die neueste Version?', 'Unter Einstellungen ganz unten auf „Nach Update suchen“ tippen.']
];

export const IDEAS = [
  ['Hintergrund automatisch entfernen', 'Direkt in der App, ohne Umweg über eine andere'],
  ['Umriss in der Kamera', 'Die gewählte Pose liegt gestrichelt über dem Kamerabild'],
  ['Outfit umdrehen', 'Die Puppe auch von hinten sehen'],
  ['Symbol passend zum Stil', 'Der Kleiderbügel auf dem Startbildschirm in Street oder Pop'],
  ['App Stores', 'Vielleicht später auch bei Apple und Google, dann mit endgültigem Namen']
];
