// Anleitung in drei Karten, erscheint beim ersten Start
import { $, icon, remember } from '../ui.js';
import { back } from '../router.js';

export function guide(root) {
  remember('guide-seen', true);
  root.innerHTML = `<div class="guide">
  <div class="guide-head"><a class="text-button" href="#/schrank" id="skip">Überspringen</a></div>

  <div class="slides" id="slides" tabindex="0" aria-label="Anleitung in drei Schritten">
    <section class="slide" aria-label="Schritt 1 von 3">
      <div class="art"><figure><img src="icons/icon-180.png" alt=""><figcaption>Schrank</figcaption></figure></div>
      <h2>Hol dir den Schrank aufs iPhone</h2>
      <p>Mach das zuerst. Safari und das Symbol haben getrennte Speicher.</p>
      <ol class="steps">
        <li>${icon('share')}In Safari auf „Teilen“ tippen, je nach iOS erst auf „…“</li>
        <li>${icon('addScreen')}„Zum Home-Bildschirm“ wählen</li>
        <li>${icon('phone')}Ab jetzt immer über das Symbol öffnen</li>
      </ol>
    </section>

    <section class="slide" aria-label="Schritt 2 von 3">
      <div class="art"><svg viewBox="0 0 200 250" aria-hidden="true"><path class="cut" d="M70 64 L46 76 L18 182 L46 190 L59 134 L58 208 L142 208 L141 134 L154 190 L182 182 L154 76 L130 64 Q100 84 70 64Z" fill="#2A47A8"/>
      <path class="cut" d="M66 70 Q62 30 100 28 Q138 30 134 70 Q100 100 66 70Z" fill="#2A47A8"/>
      <path d="M78 64 Q80 42 100 42 Q120 42 122 64 Q100 82 78 64Z" fill="#1C3180"/>
      <path d="M74 158 H126 L134 190 H66Z M90 84 V112 M110 84 V108 M58 200 H142" fill="none" stroke="#1C3180" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
      <h2>Fotografier dein erstes Teil</h2>
      <p>Die App speichert eine eigene Kopie auf deinem iPhone.</p>
      <ol class="steps">
        <li>${icon('light')}Bei Tageslicht glatt hinlegen</li>
        <li>${icon('camera')}Von oben knipsen oder vorhandenes Foto auswählen</li>
        <li>${icon('copy')}Hintergrund weg: In der Fotos-App Finger aufs Teil, „Kopieren“, hier „Ausschnitt einfügen“</li>
        <li>${icon('trash')}Die Beispiele löschst du alle auf einmal in den Einstellungen</li>
      </ol>
    </section>

    <section class="slide" aria-label="Schritt 3 von 3">
      <div class="art"><svg viewBox="0 0 200 200" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M24 62q0-12 12-12h38l16 18h74q12 0 12 12v78q0 12-12 12H36q-12 0-12-12z" style="fill:var(--ink)"/>
        <path d="M100 90v46M80 118l20 20 20-20" style="stroke:var(--bg)" stroke-width="9"/></svg></div>
      <h2>Mach ab und zu eine Sicherung</h2>
      <p>Deine Daten liegen nur auf diesem iPhone. Löschst du das Symbol, sind sie weg.</p>
      <ol class="steps">
        <li>${icon('settings')}Einstellungen öffnen</li>
        <li>${icon('save')}„Sicherung erstellen“ und in „Dateien“ ablegen, am besten in iCloud Drive</li>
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
