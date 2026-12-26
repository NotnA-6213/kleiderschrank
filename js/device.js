// Name der App, vorläufig. Beim Umbenennen auch index.html und manifest.webmanifest ändern.
// Speicher und Kennung der Sicherung heißen weiter „kleiderschrank“, sonst wären die Daten weg.
export const APP_NAME = 'WearMe';

// Auf welchem Handy läuft die App? Nur für passende Texte und Links.
export const isAndroid = /Android/.test(navigator.userAgent);
const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

// Läuft im Browser statt über das Symbol
export const inBrowser = () => (isApple || isAndroid) && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches;
