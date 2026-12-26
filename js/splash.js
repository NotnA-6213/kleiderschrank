// Startbildschirm: liegt beim Öffnen kurz über der App, während sie darunter schon lädt. Antippen überspringt ihn.
import { applyTheme } from './ui.js';
import { APP_NAME } from './device.js';

applyTheme();
const splash = document.createElement('div');
splash.className = 'splash';
splash.setAttribute('aria-hidden', 'true');   // Vorleseprogramme starten direkt in der App
splash.innerHTML = `
  <svg viewBox="0 0 240 270" aria-hidden="true">
    <g class="deco">
      <circle cx="212" cy="46" r="28" fill="#FFD23F"/><circle cx="38" cy="222" r="26" fill="#7FE0C3"/>
    </g>
    <g class="swing">
      <g class="hanger">
        <g class="for-plain"><path pathLength="1" d="M107 45a14 14 0 1 1 21 12c-6 4-8 7-8 16"/><path pathLength="1" d="M120 74L67 114h106z"/></g>
        <g class="for-street"><path pathLength="1" d="M101 50V25h38v29L120 67v14"/><path pathLength="1" d="M120 77L59 110v12h122v-12z"/></g>
        <g class="for-pop"><path pathLength="1" d="M103 44a18 18 0 1 1 28 13c-7 5-11 6-11 16"/><path pathLength="1" d="M120 74L70 106c-10 8-6 16 7 16h86c13 0 17-8 7-16z"/></g>
      </g>
      <g class="hoodie">
        <path class="shape" d="M91 105Q76 109 65 117Q46 164 35 213Q48 221 63 222L79 170Q79 208 76 245Q120 250 164 245Q160 208 162 170L178 222Q193 220 205 212Q194 163 175 117Q164 109 149 105Q120 128 91 105Z"/>
        <path class="shape" d="M89 111Q82 71 120 69Q158 71 151 111Q121 138 89 111Z"/>
        <path class="inside" d="M99 105Q100 83 120 83Q140 83 141 105Q121 121 99 105Z"/>
        <path class="line" d="M110 127L108 153M130 127L133 149M94 224Q97 205 101 190Q120 187 139 190Q144 205 147 224Q120 228 94 224M80 236Q120 241 160 236"/>
      </g>
    </g>
    <path class="sparks" pathLength="1" d="M28 128L14 121M24 148H9M212 128L226 121M216 148H231"/>
  </svg>
  <div class="name">${APP_NAME}<svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M4 8Q50 2 98 7T196 5"/></svg></div>`;

function finish() {
  splash.remove();
  applyTheme();   // Farbe um die Uhrzeit wieder wie in der App
}
splash.onclick = finish;
document.body.append(splash);
document.querySelector('meta[name="theme-color"]').content = getComputedStyle(splash).backgroundColor;
// Dauer passend zu css/splash.css. Bei „Bewegung reduzieren“ steht kurz ein ruhiges Bild.
setTimeout(() => { if (splash.isConnected) finish(); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 700 : 1300);
