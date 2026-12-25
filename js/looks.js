// Stile der App: nur Aussehen, die Regeln dazu stehen in css/looks.css
const face = '<g fill="none" stroke="#2D1B5A" stroke-width="7" stroke-linecap="round"><path d="M74 115v.1M106 115v.1"/><path d="M80 125q10 8 20 0" stroke-width="5"/></g>';

export const LOOKS = {
  plain: { name: 'Schlicht', art: `<rect width="180" height="180" fill="#16161A"/><circle cx="141" cy="50" r="9" fill="#FF6E6A"/>
    <path d="M77 57a14 14 0 1 1 21 12c-6 4-8 7-8 16M90 86L37 126h106z" fill="none" stroke="#F4F3EF" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>` },
  street: { name: 'Street', art: `<rect width="180" height="180" fill="#0B0B0D"/><path d="M0 180L180 0v52L52 180z" fill="#1F2024"/>
    <g fill="none" stroke="#C8FF00" stroke-width="13" stroke-miterlimit="8"><path d="M71 62V37h38v29L90 79v14"/><path d="M90 89L29 122v18h122v-18z"/></g>` },
  pop: { name: 'Pop', art: `<rect width="180" height="180" fill="#B79CFF"/><circle cx="150" cy="24" r="46" fill="#FFD23F"/><circle cx="18" cy="168" r="40" fill="#7FE0C3"/>
    <path d="M73 52a18 18 0 1 1 28 15c-7 5-11 8-11 18" fill="none" stroke="#2D1B5A" stroke-width="12" stroke-linecap="round"/>
    <path d="M90 84L37 119c-10 8-6 23 7 23h92c13 0 17-15 7-23z" fill="#FF6FA5" stroke="#2D1B5A" stroke-width="10" stroke-linejoin="round"/>${face}` }
};

// Kleiderbügel in allen drei Formen, css/looks.css zeigt nur den passenden
export const HANGER = '<g class="hanger-plain"><path d="M12 9V8c0-1.2 2-1.5 2-3.2a2 2 0 0 0-4 0M12 9L2.5 16.5c-.8.6-.4 2 .6 2h17.8c1 0 1.4-1.4.6-2z"/></g>'
  + '<g class="hanger-street"><path d="M9 6V3.2h6V7l-3 2v2M12 11L2 17v3.2h20V17z"/></g>'
  + '<g class="hanger-pop"><path d="M9.4 5.2a2.7 2.7 0 1 1 4.2 2.2c-1 .7-1.6 1.2-1.6 2.6M12 10.5L3.6 16.2c-1.8 1.3-1 3.8 1.1 3.8h14.6c2.1 0 2.9-2.5 1.1-3.8z"/></g>';
