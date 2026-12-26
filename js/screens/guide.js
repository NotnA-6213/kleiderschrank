// Anleitung in Bildern, erscheint beim ersten Start und unter „So geht’s“
import { $, remember } from '../ui.js';
import { APP_NAME, inBrowser, isAndroid } from '../device.js';
import { back } from '../router.js';
import { sketch } from '../sketches.js';

const CARDS = [
  { art: 'welcome', title: APP_NAME, text: 'Dein Schrank in der Hosentasche. Kombinieren, würfeln, verkaufen.' },
  isAndroid ? {
    art: 'install', title: 'Hol dir die App aufs Handy', text: 'Danach startest du sie über das Symbol.',
    steps: ['In Chrome oben rechts auf „⋮“ tippen', '„Zum Startbildschirm hinzufügen“ oder „App installieren“ wählen']
  } : {
    art: 'install', title: 'Hol dir die App aufs Handy', text: '<strong>Danach nur noch über das Symbol öffnen.</strong> Sonst fehlen deine Teile.',
    steps: ['In Safari auf „Teilen“ tippen, je nach iOS erst auf „…“', '„Zum Home-Bildschirm“ wählen', 'Safari und das Symbol haben getrennte Speicher, also immer das Symbol nehmen']
  },
  {
    art: 'snap', title: 'Hinlegen, knipsen, fertig', text: 'Den Rest zeigt dir die App beim Einlesen.',
    steps: ['Bei Tageslicht glatt auf den Boden legen, Saum frei lassen', 'Von oben knipsen oder ein vorhandenes Foto nehmen',
      'Die Beispiele löschst du alle auf einmal in den Einstellungen',
      `Deine Teile liegen nur auf diesem Handy. ${isAndroid ? 'Löschst du in Chrome die Websitedaten' : 'Löschst du das Symbol'}, sind sie weg. Mach darum in den Einstellungen ab und zu eine Sicherung`]
  },
  {
    art: 'dice', title: 'Würfel dir dein Outfit', text: 'Oder wisch dir selbst eins zusammen.',
    steps: ['Unter „Outfits“ auf den Würfel tippen', 'Gefällt dir ein Teil, halt es fest und würfle den Rest', 'Mit „Outfit merken“ speicherst du es']
  },
  {
    art: 'sell', title: 'Zu klein? Verkauf es', text: 'Der Text für die Anzeige ist schon fertig.',
    steps: ['Beim Teil auf „Verkaufen“ tippen und den Preis einstellen', 'Alles kopieren und bei Vinted einfügen', 'Verkauft? Trag den Preis ein, die Bilanz rechnet mit']
  }
];

export function guide(root) {
  remember('guide-seen', true);
  // Läuft die App schon über das Symbol, ist das Hinzufügen erledigt
  const cards = CARDS.filter(card => card.art !== 'install' || inBrowser());
  const last = cards.length - 1;
  root.innerHTML = `<div class="guide">
  <div class="guide-head"><a class="text-button" href="#/schrank" id="skip">Überspringen</a></div>
  <div class="slides" id="slides" tabindex="0" aria-label="Anleitung in ${cards.length} Bildern">
    ${cards.map(({ art, title, text, steps }, i) => `<section class="slide" aria-label="Bild ${i + 1} von ${cards.length}">
      ${sketch(art, 'art')}
      <h2>${title}</h2>
      <p>${text}</p>
      ${steps ? `<details class="more"><summary>Genauer erklärt</summary><ol>${steps.map(step => `<li>${step}</li>`).join('')}</ol></details>` : ''}
    </section>`).join('')}
  </div>
  <div class="guide-foot">
    <div class="dots" id="dots" aria-hidden="true">${cards.map((card, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div>
    <button class="pill primary" id="next">Weiter</button>
  </div>
  </div>`;

  const slides = $('slides');
  let current = 0;
  slides.addEventListener('scroll', () => {
    if (!slides.clientWidth) return;
    current = Math.round(slides.scrollLeft / slides.clientWidth);
    [...$('dots').children].forEach((dot, i) => dot.classList.toggle('on', i === current));
    $('next').textContent = current === last ? 'Loslegen' : 'Weiter';
    $('skip').style.visibility = current === last ? 'hidden' : '';
  }, { passive: true });
  $('skip').onclick = event => { event.preventDefault(); back('schrank'); };
  $('next').onclick = () => {
    if (current === last) { back('schrank'); return; }
    slides.scrollTo({ left: (current + 1) * slides.clientWidth, behavior: 'smooth' });
  };
}
