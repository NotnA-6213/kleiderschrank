// Anleitung in drei Karten, erscheint beim ersten Start
import { $, icon, remember } from '../ui.js';
import { isAndroid } from '../device.js';
import { back } from '../router.js';

// Was sich zwischen iPhone und Android unterscheidet
const TEXT = isAndroid ? {
  title: 'Hol dir den Schrank aufs Handy',
  why: 'Dann startet er wie eine App, ohne Browserleiste.',
  menu: `${icon('more')}In Chrome oben rechts auf „⋮“ tippen`,
  install: '„Zum Startbildschirm hinzufügen“ oder „App installieren“ wählen',
  open: 'Ab jetzt über das Symbol öffnen',
  device: 'Handy',
  cutout: 'Hintergrund weg (nicht auf jedem Handy): In der Galerie Finger aufs Teil, „Kopieren“, hier „Ausschnitt einfügen“',
  danger: 'Löschst du in Chrome die Websitedaten, sind sie weg.',
  save: '„Sicherung erstellen“ und die Datei aus „Downloads“ in Google Drive kopieren'
} : {
  title: 'Hol dir den Schrank aufs iPhone',
  why: 'Mach das zuerst. Safari und das Symbol haben getrennte Speicher.',
  menu: `${icon('share')}In Safari auf „Teilen“ tippen, je nach iOS erst auf „…“`,
  install: '„Zum Home-Bildschirm“ wählen',
  open: 'Ab jetzt immer über das Symbol öffnen',
  device: 'iPhone',
  cutout: 'Hintergrund weg: In der Fotos-App Finger aufs Teil, „Kopieren“, hier „Ausschnitt einfügen“',
  danger: 'Löschst du das Symbol, sind sie weg.',
  save: '„Sicherung erstellen“ und in „Dateien“ ablegen, am besten in iCloud Drive'
};

export function guide(root) {
  remember('guide-seen', true);
  root.innerHTML = `<div class="guide">
  <div class="guide-head"><a class="text-button" href="#/schrank" id="skip">Überspringen</a></div>

  <div class="slides" id="slides" tabindex="0" aria-label="Anleitung in drei Schritten">
    <section class="slide" aria-label="Schritt 1 von 3">
      <div class="art"><figure><img src="icons/icon-180.png" alt=""><figcaption>Schrank</figcaption></figure></div>
      <h2>${TEXT.title}</h2>
      <p>${TEXT.why}</p>
      <ol class="steps">
        <li>${TEXT.menu}</li>
        <li>${icon('addScreen')}${TEXT.install}</li>
        <li>${icon('phone')}${TEXT.open}</li>
      </ol>
    </section>

    <section class="slide" aria-label="Schritt 2 von 3">
      <div class="art"><svg viewBox="0 0 200 250" aria-hidden="true"><path class="cut" d="M70 64 L46 76 L18 182 L46 190 L59 134 L58 208 L142 208 L141 134 L154 190 L182 182 L154 76 L130 64 Q100 84 70 64Z" fill="#2A47A8"/>
      <path class="cut" d="M66 70 Q62 30 100 28 Q138 30 134 70 Q100 100 66 70Z" fill="#2A47A8"/>
      <path d="M78 64 Q80 42 100 42 Q120 42 122 64 Q100 82 78 64Z" fill="#1C3180"/>
      <path d="M74 158 H126 L134 190 H66Z M90 84 V112 M110 84 V108 M58 200 H142" fill="none" stroke="#1C3180" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
      <h2>Fotografier dein erstes Teil</h2>
      <p>Die App speichert eine eigene Kopie auf deinem ${TEXT.device}.</p>
      <ol class="steps">
        <li>${icon('light')}Bei Tageslicht glatt hinlegen</li>
        <li>${icon('camera')}Von oben knipsen oder vorhandenes Foto auswählen</li>
        <li>${icon('copy')}${TEXT.cutout}</li>
        <li>${icon('trash')}Die Beispiele löschst du alle auf einmal in den Einstellungen</li>
      </ol>
    </section>

    <section class="slide" aria-label="Schritt 3 von 3">
      <div class="art"><svg viewBox="0 0 200 200" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M24 62q0-12 12-12h38l16 18h74q12 0 12 12v78q0 12-12 12H36q-12 0-12-12z" style="fill:var(--ink)"/>
        <path d="M100 90v46M80 118l20 20 20-20" style="stroke:var(--bg)" stroke-width="9"/></svg></div>
      <h2>Mach ab und zu eine Sicherung</h2>
      <p>Deine Daten liegen nur auf diesem ${TEXT.device}. ${TEXT.danger}</p>
      <ol class="steps">
        <li>${icon('settings')}Einstellungen öffnen</li>
        <li>${icon('save')}${TEXT.save}</li>
        <li>${icon('load')}Auf einem neuen Handy wieder laden</li>
      </ol>
    </section>
  </div>

  <div class="guide-foot">
    <div class="dots" id="dots" aria-hidden="true"><i class="on"></i><i></i><i></i></div>
    <button class="pill primary" id="next">Weiter</button>
  </div>
  </div>`;

  const slides = $('slides');
  let current = 0;
  slides.addEventListener('scroll', () => {
    if (!slides.clientWidth) return;
    current = Math.round(slides.scrollLeft / slides.clientWidth);
    [...$('dots').children].forEach((dot, i) => dot.classList.toggle('on', i === current));
    $('next').textContent = current === 2 ? 'Loslegen' : 'Weiter';
    $('skip').style.visibility = current === 2 ? 'hidden' : '';
  }, { passive: true });
  $('skip').onclick = event => { event.preventDefault(); back('schrank'); };
  $('next').onclick = () => {
    if (current === 2) { back('schrank'); return; }
    slides.scrollTo({ left: (current + 1) * slides.clientWidth, behavior: 'smooth' });
  };
}
