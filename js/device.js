// Auf welchem Handy läuft die App? Nur für passende Texte und Links.
export const isAndroid = /Android/.test(navigator.userAgent);
const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

// Läuft im Browser statt über das Symbol
export const inBrowser = () => (isApple || isAndroid) && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches;
