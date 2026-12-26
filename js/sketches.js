// Zeichnungen für Anleitung und Hilfen: „crayon“ im Buntstift-Stil, „pen“ als klare Sketchnotes.
// Farben stehen in css/style.css, Buchstaben und Schatten entstehen hier.
import { isAndroid } from './device.js';

// Buchstaben aus Strichen (10 breit, 14 hoch), dadurch ist keine Schrift nötig
const GLYPHS = {
  A: 'M0 14L5 0L10 14M2 9H8', B: 'M1 14V0Q8 -1 8 3.5Q8 7 1 7Q10 7 10 10.5Q10 14 1 14', C: 'M9 2Q1 -3 1 7Q1 16 9 13', D: 'M1 0V14Q10 14 10 7Q10 0 1 0Z', E: 'M8 0H1V14H8M1 7H7', F: 'M8 0H1V14M1 7H7', G: 'M9 2Q1 -3 1 7Q1 16 9 13V8H5', H: 'M1 0V14M9 0L8 14M1 7H9',
  I: 'M3 0V14', K: 'M1 0V14M8 0L1 8L9 14', L: 'M1 0V14H8', M: 'M0 14L2 0L6 9L10 0L12 14', N: 'M1 14V0L8 14V0', O: 'M5 0Q0 0 0 7Q0 14 5 14Q10 14 10 7Q10 0 5 0Z',
  P: 'M1 14V0Q9 -1 9 4Q9 8 1 8', R: 'M1 14V0Q9 -1 9 4Q8 8 1 8L9 14', S: 'M8 1Q1 -2 1 3Q1 6 5 7Q9 8 8 11Q7 16 0 13', T: 'M0 0H10M5 0V14', U: 'M1 0V9Q1 14 5 14Q9 14 9 9V0',
  V: 'M0 0L5 14L10 0', W: 'M0 0L3 14L6 5L9 14L12 0', Z: 'M1 0H9L0 14H9', '1': 'M1 4L5 0V14', '5': 'M8 0H2L1 6Q9 4 9 9Q8 15 0 13', '€': 'M10 2Q3 -2 3 7Q3 16 10 12M0 5H8M0 9H7',
  '!': 'M3 0V9M3 13.8V14', '?': 'M1 3Q2 -1 6 0Q10 2 7 6Q5 8 5 10M5 13.8V14',
};
GLYPHS['Ü'] = GLYPHS.U + 'M3 -4.5V-4.4M7 -4.5V-4.4';
GLYPHS['Ö'] = GLYPHS.O + 'M3 -4.5V-4.4M7 -4.5V-4.4';
const WIDTHS = { I: 8, M: 16, W: 16, ' ': 8, '!': 7, '1': 9 };

// at: 'x y Größe Drehung'
export function word(text, at, type = '') {
  const [x, y, size, tilt] = at.split(' ');
  let left = 0;
  const letters = [...text].map((char, i) => {
    const path = char === ' ' ? '' : `<path class="letter" d="${GLYPHS[char]}" transform="translate(${left} ${i % 2 ? 1 : -0.5}) rotate(${i % 3 * 3 - 3})"/>`;
    left += WIDTHS[char] ?? 13;
    return path;
  }).join('');
  return `<g class="${type}" transform="translate(${x} ${y}) rotate(${tilt}) scale(${size})">${letters}</g>`;
}

const SKETCHES = {
  welcome: ['crayon', () => `<svg viewBox="0 0 340 400" role="img" aria-label="Eine Person schaut lächelnd auf ihr Handy, um sie herum schweben Kleidungsstücke">
    <defs><filter id="crayon" x="-5%" y="-5%" width="110%" height="110%">
    <feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="4" result="big"/>
    <feDisplacementMap in="SourceGraphic" in2="big" scale="3.2" result="rough"/>
    <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="9"/>
    <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -9 6.1" result="grain"/>
    <feComposite in="rough" in2="grain" operator="in" result="dry"/>
    <feComponentTransfer in="rough" result="under"><feFuncA type="linear" slope=".72"/></feComponentTransfer>
    <feMerge><feMergeNode in="under"/><feMergeNode in="dry"/></feMerge>
    </filter></defs>
    <g filter="url(#crayon)">
    <g transform="translate(0 62)"><path class="cloth" d="M136 148 Q104 156 88 172 Q70 200 62 244 Q60 262 78 264 Q98 262 122 250 M204 148 Q236 156 252 172 Q270 200 278 244 Q280 262 262 264 Q242 262 218 250 M100 206 Q98 222 92 234 M240 206 Q242 222 248 234 M114 226 Q120 238 122 252 M226 226 Q220 238 218 252 M94 238 Q104 232 114 226 M246 238 Q236 232 226 226"/>
    <path class="skin" d="M152 120 V148 Q170 172 188 148 V120Z"/>
    <path class="cloth" d="M150 144 Q136 146 134 154 Q150 178 170 180 Q190 178 206 154 Q204 146 190 144 M150 146 Q170 178 190 146"/>
    <g transform="rotate(5 170 90)">
    <path class="skin" d="M134 66 Q130 104 146 122 Q170 146 194 122 Q210 104 206 66 Q170 40 134 66Z"/>
    <path class="skin" d="M136 82 Q124 78 125 90 Q127 104 138 102Z M204 82 Q216 78 215 90 Q213 104 202 102Z"/>
    <path class="hair" d="M131 84 Q118 74 124 60 Q116 46 130 40 Q132 24 148 28 Q156 14 170 22 Q184 12 194 26 Q210 24 210 40 Q224 46 216 60 Q222 74 209 84 Q208 68 198 64 Q190 70 182 62 Q172 70 162 62 Q152 70 144 63 Q133 68 131 84Z"/>
    <path class="face" d="M145 85 Q152 80 161 84 M179 84 Q188 80 195 85 M147 95 Q154 102 162 96 M178 96 Q186 102 193 95 M149 99 L146 102 M191 99 L194 102"/>
    <path class="edge" d="M171 97 Q165 108 173 110"/>
    <path d="M156 116 Q170 134 185 116 Q170 121 156 116Z" fill="#fff" class="edge" style="fill:#fff"/>
    </g>
    <path class="skin" d="M122 226 Q114 240 122 254 Q136 262 146 252 V214 Q132 212 122 226Z M218 226 Q226 240 218 254 Q204 262 194 252 V214 Q208 212 218 226Z"/>
    <path class="edge" d="M146 213 Q130 212 122 226 M122 253 Q134 262 146 254 M194 213 Q210 212 218 226 M218 253 Q206 262 194 254"/>
    <path d="M150 178 H190 Q200 178 200 188 V262 Q200 272 190 272 H150 Q140 272 140 262 V188 Q140 178 150 178Z" style="fill:var(--pencil)"/>
    <path d="M150 186 H164 Q168 186 168 190 V204 Q168 208 164 208 H150 Q146 208 146 204 V190 Q146 186 150 186Z" style="fill:var(--paper)"/>
    <path d="M157 192 V192.1 M157 202 V202.1" class="pencil" stroke-width="6"/>
    <path class="finger-edge" d="M138 222 H152 M136 236 H155 M138 250 H152 M202 222 H188 M204 236 H185 M202 250 H188"/>
    <path class="finger" d="M134 222 H152 M132 236 H155 M134 250 H152 M206 222 H188 M208 236 H185 M206 250 H188"/>
    </g>
    <g transform="translate(18 26) rotate(-10 45 45) scale(.86)"><path style="fill:#E3B23C;stroke:#E3B23C" d="M34 6 L18 13 L2 40 L18 50 L25 42 V96 Q50 101 75 96 V42 L82 50 L98 40 L82 13 L66 6 Q50 20 34 6Z"/><path style="stroke:var(--paper)" d="M36 12 Q50 26 64 12 M30 88 H70"/></g>
    <g transform="translate(252 20) rotate(9 40 60) scale(.8)"><path style="fill:var(--cloth);stroke:var(--cloth)" d="M22 4 H78 L88 118 H60 L50 46 L40 118 H12Z"/><path style="stroke:var(--paper)" d="M22 16 H78 M50 16 V40"/></g>
    <g transform="translate(8 338) rotate(-6 50 30) scale(.84)"><path class="pencil" style="fill:var(--paper)" d="M4 40 L6 8 Q18 16 28 4 Q34 -1 41 4 L60 22 Q74 28 90 30 Q104 34 105 44 Q105 54 96 54 H12 Q3 54 4 40Z"/><path class="pencil" d="M5 42 H104 M44 18 L54 10 M54 26 L64 17"/></g>
    <g transform="translate(214 250) scale(.54)"><path class="hoodie" style="fill:var(--hoodie)" stroke-width="6" d="M98 142 Q76 150 64 168 L42 199 Q40 207 47 211 L82 232 L90 217 L68 201 L88 180 V258 Q120 265 153 258 V180 Q166 192 179 189 L197 179 Q206 173 207 162 L210 114 L191 112 L187 152 L176 160 Q162 148 142 142Z"/><path style="fill:var(--paper)" class="hoodie" d="M98 143 Q86 100 120 98 Q154 100 142 143 Q120 160 98 143Z"/><path style="stroke:var(--paper)" d="M100 226 H141 L147 250 M100 226 L94 250 M111 164 V180 M129 164 V176"/></g>
    <path class="hoodie" d="M114 32 Q122 22 134 20 M24 150 Q14 160 16 174 M322 148 Q330 160 326 174"/>
    <path class="pencil" stroke-width="3" d="M34 318 L28 308 M56 314 V303 M78 318 L85 309"/>
    </g></svg>`],
  install: ['pen', () => `<svg viewBox="0 0 340 400" role="img" aria-label="Im Browser-Menü die App zum Startbildschirm hinzufügen und danach nur über das Symbol öffnen">
    <path class="ring" d="M30 72 A74 74 0 1 0 130 76"/><path class="ring" d="M206 92 A72 72 0 1 0 312 96"/>
    <g transform="translate(34 54)"><path class="body s" d="M14 0 H76 Q90 0 90 14 V136 Q90 150 76 150 H14 Q0 150 0 136 V14 Q0 0 14 0Z"/><path class="fine" d="M14 40 H70 M14 54 H58 M14 68 H66"/>
    <g class="iphone"><path class="fine" d="M0 118 H90"/><path style="stroke:var(--acc)" d="M38 131 H34 V145 H56 V131 H52 M45 138 V123 M39 129 L45 122 L51 129"/><g transform="translate(58 146)"><path class="body fine" d="M0 6 Q-5 -4 4 -8 Q12 -10 16 0 L26 20 Q42 14 50 28 L60 56 L28 64 L18 40Z"/></g></g>
    <g class="android"><path class="fine" d="M0 26 H90"/><path style="stroke:var(--acc);stroke-width:5.5" d="M77 7.5 V7.6 M77 14 V14.1 M77 20.5 V20.6"/><g transform="translate(84 24)"><path class="body fine" d="M0 6 Q-5 -4 4 -8 Q12 -10 16 0 L26 20 Q42 14 50 28 L60 56 L28 64 L18 40Z"/></g></g></g>
    <path class="arrow iphone" d="M150 128 Q172 104 198 120 M183 123 L200 121 L195 105"/><path class="arrow android" d="M146 186 Q174 196 200 168 M185 169 L202 166 L203 183"/>
    <g transform="translate(216 72) rotate(5 45 75) scale(.92)"><path class="body s" d="M14 0 H76 Q90 0 90 14 V136 Q90 150 76 150 H14 Q0 150 0 136 V14 Q0 0 14 0Z"/>
    <path class="fine" d="M14 18 H28 V32 H14Z M38 18 H52 V32 H38Z M62 18 H76 V32 H62Z M14 46 H28 V60 H14Z M62 46 H76 V60 H62Z"/><path class="fill-acc fine" d="M35 43 H55 V63 H35Z"/><path class="fine" d="M34 142 H56"/></g>
    <path class="arrow" d="M262 238 Q258 280 212 296 M219 281 L209 297 L227 302"/>
    <g transform="translate(92 268) scale(1.02)"><path class="s" style="fill:var(--pen)" d="M22 0 H78 Q100 0 100 22 V78 Q100 100 78 100 H22 Q0 100 0 78 V22 Q0 0 22 0Z"/><path style="stroke:var(--paper);stroke-width:6" d="M39 32 Q38 20 50 20 Q62 21 60 32 Q58 40 50 43 V51 L20 76 H80 L50 51"/><circle cx="82" cy="20" r="6" class="fill-acc"/></g><g transform="translate(166 346) scale(.9)"><path class="body fine" d="M0 6 Q-5 -4 4 -8 Q12 -10 16 0 L26 20 Q42 14 50 28 L60 56 L28 64 L18 40Z"/></g>
    <path class="ring" d="M78 282 L66 276 M74 318 H60 M78 352 L67 359 M116 254 L111 243 M142 250 V239 M168 254 L173 243"/>
    ${word('TEILEN', '22 22 1.35 -4', 'iphone')}${word('MENÜ', '22 22 1.35 -4', 'android')}
    ${word('HINZUFÜGEN', '174 40 1.12 4')}
    ${word('NUR HIER', '226 324 1 -4')}${word('ÖFFNEN', '234 350 1 -4')}
    </svg>`],
  snap: ['pen', () => `<svg viewBox="0 0 340 400" role="img" aria-label="Hoodie hinlegen, mit dem Handy knipsen, fertig im Schrank">
    <path class="ring" d="M42 50 A76 76 0 1 0 140 58"/>
    <path class="ring" d="M206 84 A66 66 0 1 0 294 86"/>
    <g transform="translate(-9 -8) scale(.82)">
    <path class="body s" d="M98 142 Q76 150 64 168 L42 199 Q40 207 47 211 L82 232 L90 217 L68 201 L88 180 V258 Q120 265 153 258 V180 Q166 192 179 189 L197 179 Q206 173 207 162 L210 114 L191 112 L187 152 L176 160 Q162 148 142 142Z"/>
    <path class="body" d="M98 143 Q86 100 120 98 Q154 100 142 143 Q120 160 98 143Z"/>
    <path class="fine" d="M106 137 Q102 112 120 112 Q138 112 134 137 Q120 147 106 137Z M101 226 H140 L146 246 H95Z M112 154 V170 M128 154 V166 M191 122 L209 124 M78 229 L87 215"/>
    </g>
    <g transform="rotate(7 252 146)">
    <path class="body s" d="M232 98 H272 Q282 98 282 108 V186 Q282 196 272 196 H232 Q222 196 222 186 V108 Q222 98 232 98Z"/>
    <path class="fine" d="M222 176 H282 M229 116 V108 H237 M267 108 H275 V116 M275 160 V168 H267 M237 168 H229 V160 M252 182 A4 4 0 1 0 252.1 182"/>
    <g transform="translate(219 98) scale(.265)"><path class="body" vector-effect="non-scaling-stroke" style="fill:var(--acc);stroke-width:2.2" d="M98 142 Q76 150 64 168 L42 199 Q40 207 47 211 L82 232 L90 217 L68 201 L88 180 V258 Q120 265 153 258 V180 Q166 192 179 189 L197 179 Q206 173 207 162 L210 114 L191 112 L187 152 L176 160 Q162 148 142 142 Q154 100 120 98 Q86 100 98 142Z"/></g>
    </g>
    <path class="arrow" d="M170 98 Q188 82 206 96 M193 98 L208 98 L205 84"/>
    <path class="arrow" d="M258 226 Q258 268 226 288 M228 273 L225 289 L241 290"/>
    <path class="body s" d="M92 262 H210 V376 H92Z"/>
    <path d="M92 262 L66 274 V388 L92 376 M100 376 V384 M202 376 V384"/>
    <path class="fine" d="M74 326 V336 M98 278 H204"/>
    <g class="fine"><path class="fine" d="M121 278 V284 L108 293 M121 284 L134 293 M151 278 V284 L138 293 M151 284 L164 293 M181 278 V284 L168 293 M181 284 L194 293"/>
    <path class="body fine" d="M108 293 L104 312 L110 314 V338 H132 V314 L138 312 L134 293 Q121 301 108 293Z"/>
    <path class="body fine" d="M168 293 L163 330 L169 331 V346 H193 V331 L199 330 L194 293 Q181 301 168 293Z"/>
    <path class="fill-acc fine" d="M138 293 L133 326 L139 328 V344 H163 V328 L169 326 L164 293 Q151 301 138 293Z"/></g>
    <path class="ring" d="M52 268 L40 260 M48 296 H34 M50 322 L38 330 M106 248 L100 238 M150 246 V234 M194 248 L200 238"/>
    ${word('HINLEGEN', '14 26 1.35 -5')}${word('KNIPSEN', '212 42 1.3 5')}${word('FERTIG', '236 332 1.3 -4')}
    </svg>`],
  dice: ['pen', () => `<svg viewBox="0 0 340 400" role="img" aria-label="Würfeln, ein Outfit aus Hoodie, Hose und Schuhen erscheint, dann merken">
    <path class="ring" d="M22 66 A72 72 0 1 0 128 70"/><path class="ring" d="M190 62 A150 150 0 0 0 190 300 M318 84 A150 150 0 0 1 318 290"/>
    <g transform="rotate(-12 76 118)"><path class="body s" d="M50 80 H102 Q116 80 116 94 V142 Q116 156 102 156 H50 Q36 156 36 142 V94 Q36 80 50 80Z"/><g class="fill-acc"><circle cx="56" cy="99" r="6.5"/><circle cx="96" cy="99" r="6.5"/><circle cx="76" cy="118" r="6.5"/><circle cx="56" cy="137" r="6.5"/><circle cx="96" cy="137" r="6.5"/></g></g>
    <path class="ring" d="M22 98 Q14 112 20 128 M130 92 Q140 106 136 124"/>
    <path class="arrow" d="M142 92 Q164 74 190 92 M176 95 L192 93 L188 78"/>
    <g transform="translate(198 166) scale(.95 1.15)"><path class="body s" d="M22 4 H78 L88 118 H60 L50 46 L40 118 H12Z"/><path class="fine" d="M50 18 V46"/></g>
    <g transform="translate(133 -30) scale(.93)"><path class="s fill-acc" d="M98 142 Q76 150 64 168 L42 199 Q40 207 47 211 L82 232 L90 217 L68 201 L88 180 V258 Q120 265 153 258 V180 Q166 192 179 189 L197 179 Q206 173 207 162 L210 114 L191 112 L187 152 L176 160 Q162 148 142 142Z"/><path class="body" d="M98 143 Q86 100 120 98 Q154 100 142 143 Q120 160 98 143Z"/><path class="fine" d="M106 137 Q102 112 120 112 Q138 112 134 137 Q120 147 106 137Z M101 226 H140 L146 246 H95Z M112 154 V170 M128 154 V166 M191 122 L209 124"/></g>
    <g transform="translate(198 290) scale(.8)"><path class="body s" d="M4 40 L6 8 Q18 16 28 4 Q34 -1 41 4 L60 22 Q74 28 90 30 Q104 34 105 44 Q105 54 96 54 H12 Q3 54 4 40Z"/><path class="fine" d="M5 42 H104 M44 18 L54 10 M54 26 L64 17"/></g>
    <path class="arrow" d="M196 290 Q172 318 144 312 M156 300 L142 312 L156 323"/>
    <g transform="translate(46 246) scale(.86)"><path class="body s" d="M14 0 H76 Q90 0 90 14 V136 Q90 150 76 150 H14 Q0 150 0 136 V14 Q0 0 14 0Z"/><path class="fill-acc" d="M45 92 Q14 70 24 52 Q36 40 45 56 Q54 40 66 52 Q76 70 45 92Z"/><path class="fine" d="M30 112 H60"/></g>
    <path class="ring" d="M34 268 L23 261 M30 304 H17 M34 340 L24 347"/>
    ${word('WÜRFELN', '14 26 1.25 -4')}${word('OUTFIT', '222 22 1.3 3')}${word('MERKEN', '136 352 1.25 -3')}
    </svg>`],
  sell: ['pen', () => `<svg viewBox="0 0 340 400" role="img" aria-label="Ein zu kleines T-Shirt bekommt ein Preisschild, wird als Anzeige eingestellt und verkauft">
    <path class="ring" d="M28 62 A78 78 0 1 0 134 60"/><path class="ring" d="M210 88 A70 70 0 1 0 312 92"/>
    <g transform="translate(20 62) scale(1.18)"><path class="body s" d="M34 6 L18 13 L2 40 L18 50 L25 42 V96 Q50 101 75 96 V42 L82 50 L98 40 L82 13 L66 6 Q50 20 34 6Z"/><path class="fine" d="M36 12 Q50 26 64 12 M26 88 Q50 93 74 88"/><path d="M41 46 V49 M59 46 V49 M41 68 Q50 59 59 68"/></g>
    <path class="fine" d="M106 122 Q118 124 122 136"/><path class="fill-acc s" d="M122 130 L140 142 V178 H104 V142Z"/><circle cx="122" cy="142" r="3.2" style="fill:var(--paper)"/>
    ${word('15€', '107 155 .8 0', 'price')}
    <path class="arrow" d="M160 112 Q180 94 204 108 M189 111 L206 109 L202 94"/>
    <g transform="translate(222 70) rotate(5 45 75) scale(.92)"><path class="body s" d="M14 0 H76 Q90 0 90 14 V136 Q90 150 76 150 H14 Q0 150 0 136 V14 Q0 0 14 0Z"/><path class="fine" d="M14 16 H76 V76 H14Z M14 90 H64 M14 102 H72 M14 114 H50"/><g transform="translate(22 22) scale(.46)"><path class="body" style="stroke-width:5" d="M34 6 L18 13 L2 40 L18 50 L25 42 V96 Q50 101 75 96 V42 L82 50 L98 40 L82 13 L66 6 Q50 20 34 6Z"/></g><path class="fill-acc fine" d="M22 126 H68 V140 H22Z"/></g>
    <path class="arrow" d="M264 238 Q262 278 226 298 M230 283 L223 299 L241 303"/>
    <g><path class="fill-acc s" d="M92 352 V368 Q140 388 190 368 V352Z"/><path class="fill-acc s" d="M96 332 V348 Q144 368 194 348 V332Z"/><path class="fill-acc s" d="M90 312 V328 Q138 348 188 328 V312Z"/><path class="body" d="M139 294 Q188 295 188 312 Q188 330 139 331 Q90 330 90 312 Q90 295 139 294Z"/><path d="M148 305 Q132 301 131 312 Q132 324 148 320 M125 310 H141 M125 315 H140"/></g>
    <path class="ring" d="M76 296 L65 288 M72 326 H58 M76 356 L65 363 M112 280 L106 269 M139 276 V264 M166 280 L172 269"/>
    ${word('ZU KLEIN?', '14 24 1.2 -4')}${word('ANZEIGE', '208 40 1.2 4')}${word('VERKAUFT!', '208 346 .98 -4')}
    </svg>`],
  cut: ['pen', () => `<svg viewBox="0 0 340 150" role="img" aria-label="Finger auf das Teil halten, kopieren, in der App einfügen">
    <g transform="translate(22 8) scale(.68)"><path class="body s" d="M14 0 H76 Q90 0 90 14 V136 Q90 150 76 150 H14 Q0 150 0 136 V14 Q0 0 14 0Z"/><path class="fine" d="M0 26 H90 M0 122 H90"/><g transform="translate(-13 -12) scale(.46)"><path class="fill-acc thick" d="M98 142 Q76 150 64 168 L42 199 Q40 207 47 211 L82 232 L90 217 L68 201 L88 180 V258 Q120 265 153 258 V180 Q166 192 179 189 L197 179 Q206 173 207 162 L210 114 L191 112 L187 152 L176 160 Q162 148 142 142Z"/><path class="body thick" d="M98 143 Q86 100 120 98 Q154 100 142 143 Q120 160 98 143Z"/></g><g transform="translate(56 84) scale(1.1)"><path class="body" d="M0 6 Q-5 -4 4 -8 Q12 -10 16 0 L26 20 Q42 14 50 28 L60 56 L28 64 L18 40Z"/></g></g>
    <path class="arrow" d="M92 48 Q106 38 120 48 M109 50 L122 50 L119 38"/>
    <path class="body s" d="M142 24 H198 Q208 24 208 34 V62 Q208 72 198 72 H182 L172 86 L166 72 H142 Q132 72 132 62 V34 Q132 24 142 24Z"/><path class="fine" d="M152 36 H168 V54 H152Z M160 36 V42 H176 V60 H160 V54 M184 42 H198 M184 52 H194"/>
    <path class="arrow" d="M220 48 Q234 38 248 48 M237 50 L250 50 L247 38"/>
    <path class="ring" stroke-dasharray="7 8" d="M262 12 H326 V104 H262Z"/><g transform="translate(240 -21) scale(.44)"><path class="fill-acc thick" d="M98 142 Q76 150 64 168 L42 199 Q40 207 47 211 L82 232 L90 217 L68 201 L88 180 V258 Q120 265 153 258 V180 Q166 192 179 189 L197 179 Q206 173 207 162 L210 114 L191 112 L187 152 L176 160 Q162 148 142 142Z"/><path class="body thick" d="M98 143 Q86 100 120 98 Q154 100 142 143 Q120 160 98 143Z"/></g>
    ${word('HALTEN', '18 134 .8 -2')}${word('KOPIEREN', '126 132 .8 2')}${word('EINFÜGEN', '246 134 .8 -2')}
  </svg>`],
  save: ['pen', () => `<svg viewBox="0 0 340 150" role="img" aria-label="Sicherung erstellen, als Datei ablegen, am besten in der Cloud">
    <g transform="translate(28 8) scale(.64)"><path class="body s" d="M14 0 H76 Q90 0 90 14 V136 Q90 150 76 150 H14 Q0 150 0 136 V14 Q0 0 14 0Z"/><path class="fine" d="M0 26 H90 M34 138 H56"/><g transform="translate(-13 -20) scale(.46)"><path class="fill-acc thick" d="M98 142 Q76 150 64 168 L42 199 Q40 207 47 211 L82 232 L90 217 L68 201 L88 180 V258 Q120 265 153 258 V180 Q166 192 179 189 L197 179 Q206 173 207 162 L210 114 L191 112 L187 152 L176 160 Q162 148 142 142Z"/><path class="body thick" d="M98 143 Q86 100 120 98 Q154 100 142 143 Q120 160 98 143Z"/></g><path class="fine" d="M14 104 H76 V122 H14Z"/></g>
    <path class="arrow" d="M96 54 Q110 44 124 54 M113 56 L126 56 L123 44"/>
    <path class="body s" d="M140 14 H178 L198 34 V104 H140Z"/><path class="fine" d="M178 14 V34 H198"/><g transform="translate(141 12) scale(.22)"><path class="fill-acc thick" d="M98 142 Q76 150 64 168 L42 199 Q40 207 47 211 L82 232 L90 217 L68 201 L88 180 V258 Q120 265 153 258 V180 Q166 192 179 189 L197 179 Q206 173 207 162 L210 114 L191 112 L187 152 L176 160 Q162 148 142 142Z"/><path class="body thick" d="M98 143 Q86 100 120 98 Q154 100 142 143 Q120 160 98 143Z"/></g><path class="fine" d="M152 82 H186 M152 92 H176"/>
    <path class="arrow" d="M210 54 Q224 44 238 54 M227 56 L240 56 L237 44"/>
    <path class="body s" d="M262 96 Q244 94 246 78 Q248 64 262 64 Q264 42 284 42 Q300 42 306 58 Q326 56 328 76 Q328 94 312 96Z"/><path style="stroke:var(--acc)" d="M274 76 L284 86 L302 66"/>
    ${word('SICHERN', '18 132 .8 -2')}${word('DATEI', '140 132 .8 2')}${word('CLOUD', '258 132 .8 -2')}
  </svg>`],
  // Verkaufsfotos: ein Bild je Feld
  'sale-front': ['pen', () => `<svg viewBox="0 0 120 120" aria-hidden="true"><g transform="translate(10 8)"><path class="s fill-acc" d="M34 6 L18 13 L2 40 L18 50 L25 42 V96 Q50 101 75 96 V42 L82 50 L98 40 L82 13 L66 6 Q50 26 34 6Z"/><path class="fine" d="M31 8 Q50 33 69 8 M26 88 Q50 93 74 88"/></g></svg>`],
  'sale-back': ['pen', () => `<svg viewBox="0 0 120 120" aria-hidden="true"><g transform="translate(10 8)"><path class="s fill-acc" d="M34 6 L18 13 L2 40 L18 50 L25 42 V96 Q50 101 75 96 V42 L82 50 L98 40 L82 13 L66 6 Q50 12 34 6Z"/><path class="fine" d="M31 9 Q50 17 69 9 M26 88 Q50 93 74 88"/><path class="body fine" d="M44 15 H56 V24 H44Z"/></g><path style="stroke:var(--onacc);stroke-width:5" d="M43 68 A18 14 0 1 1 74 74 M82 66 L73 76 L64 67"/></svg>`],
  'sale-label': ['pen', () => `<svg viewBox="0 0 120 120" aria-hidden="true"><path class="fine" d="M8 22 Q60 34 112 22"/><path class="body s" d="M34 28 H86 V104 H34Z"/><g transform="translate(47 38) scale(1.7)"><path class="letter" style="stroke:var(--acc)" d="M0 14L2 0L6 9L10 0L12 14"/></g><path class="fine" d="M44 74 H76 M44 83 H70 M44 92 H74"/></svg>`],
  'sale-flaw': ['pen', () => `<svg viewBox="0 0 120 120" aria-hidden="true"><g transform="translate(4 12) scale(.92)"><path class="body s" d="M34 6 L18 13 L2 40 L18 50 L25 42 V96 Q50 101 75 96 V42 L82 50 L98 40 L82 13 L66 6 Q50 26 34 6Z"/></g><path class="fill-acc fine" d="M44 60 Q40 52 48 52 Q52 46 57 52 Q65 52 61 59 Q64 67 55 65 Q48 70 44 60Z"/><circle cx="53" cy="58" r="21" fill="none" stroke="var(--pen)" stroke-width="4"/><path style="stroke-width:7" d="M70 74 L92 98"/></svg>`],
  'sale-worn': ['pen', () => `<svg viewBox="0 0 120 120" aria-hidden="true"><path class="body" d="M46 94 L44 119 M74 94 L76 119 M60 96 V119"/><path class="body" d="M53 30 V42 H67 V30"/><path class="body" d="M60 4 Q75 4 75 19 Q75 35 60 35 Q45 35 45 19 Q45 4 60 4Z"/><path class="s fill-acc" d="M50 39 L38 43 L24 62 L36 71 L42 64 V98 Q60 102 78 98 V64 L84 71 L96 62 L82 43 L70 39 Q60 48 50 39Z"/><path style="stroke-width:6" d="M30 68 L26 92 M91 67 Q104 60 96 44 L88 30"/><path class="body" d="M78 10 H96 V36 H78Z"/><circle cx="84" cy="16" r="2" fill="var(--pen)"/></svg>`],
};

// Fertige Zeichnung. Klasse „s“ bekommt einen grauen Schatten, leicht versetzt dahinter.
export function sketch(name, type = '') {
  const [style, draw] = SKETCHES[name];
  const svg = draw().replace(/<path class="(?:[\w-]+ )?s(?: [\w-]+)?"[^>]*? d="([^"]+)"\/>/g,
    (path, d) => `<path class="shade" transform="translate(8 6)" d="${d}"/>${path}`);
  return `<div class="sketch ${style} ${type}" data-device="${isAndroid ? 'android' : 'iphone'}">${svg}</div>`;
}
