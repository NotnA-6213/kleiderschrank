// Beispiele für den ersten Start. Alle tragen example: true und lassen sich zusammen löschen.
import { cleanSeasons } from './seasons.js';

function drawing(kind, fill, shade) {
  const tee = 'M72 60 L44 72 L16 118 L46 136 L57 120 L56 204 Q100 210 144 204 L143 120 L154 136 L184 118 L156 72 L128 60 Q100 82 72 60Z';
  const long = 'M70 64 L46 76 L18 182 L46 190 L59 134 L58 208 L142 208 L141 134 L154 190 L182 182 L154 76 L130 64 Q100 84 70 64Z';
  const collar = `<path d="M72 60 Q100 82 128 60 L121 57 Q100 72 79 57Z" fill="${shade}"/>`;
  const line = `fill="none" stroke="${shade}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`;
  const shapes = {
    tee: `<path d="${tee}" fill="${fill}"/>${collar}<path d="M57 120 L59 98 M143 120 L141 98" ${line}/>`,
    jersey: `<clipPath id="clip"><path d="${tee}"/></clipPath><path d="${tee}" fill="${fill}"/>
      <g clip-path="url(#clip)" fill="${shade}"><path d="M60 50h14v170H60zM93 50h14v170H93zM126 50h14v170h-14z"/></g>${collar}`,
    hoodie: `<path d="${long}" fill="${fill}"/>
      <path d="M66 70 Q62 30 100 28 Q138 30 134 70 Q100 100 66 70Z" fill="${fill}"/>
      <path d="M78 64 Q80 42 100 42 Q120 42 122 64 Q100 82 78 64Z" fill="${shade}"/>
      <path d="M74 158 H126 L134 190 H66Z M90 84 V112 M110 84 V108 M58 200 H142" ${line}/>`,
    stripes: `<clipPath id="clip"><path d="${tee}"/></clipPath><path d="${tee}" fill="${fill}"/>
      <g clip-path="url(#clip)" fill="${shade}"><path d="M0 84h200v10H0zM0 108h200v10H0zM0 132h200v10H0zM0 156h200v10H0zM0 180h200v10H0z"/></g>${collar}`,
    zipper: `<path d="${long}" fill="${fill}"/>
      <path d="M66 70 Q62 30 100 28 Q138 30 134 70 Q100 100 66 70Z" fill="${fill}"/>
      <path d="M78 64 Q80 42 100 42 Q120 42 122 64 Q100 82 78 64Z" fill="${shade}"/>
      <path d="M100 76 V208 M90 160 L68 190 M110 160 L132 190 M58 200 H142" ${line}/>`,
    parka: `<path d="M70 64 L44 76 L18 182 L46 190 L57 134 L52 230 H148 L143 134 L154 190 L182 182 L156 76 L130 64 Q100 84 70 64Z" fill="${fill}"/>
      <path d="M66 70 Q60 28 100 26 Q140 28 134 70 Q100 98 66 70Z" fill="${shade}"/>
      <path d="M77 64 Q78 40 100 40 Q122 40 123 64 Q100 82 77 64Z" fill="${fill}"/>
      <path d="M100 84 V230 M64 170 H90 V194 H64Z M110 170 H136 V194 H110Z M56 144 H144" ${line}/>`,
    shorts: `<path d="M62 70 H138 L156 176 H108 L100 128 L92 176 H44Z" fill="${fill}"/>
      <path d="M61 82 H139 M100 82 V128 M94 82 V100 M106 82 V96 M46 166 H93 M107 166 H154" ${line}/>`,
    skirt: `<path d="M70 70 H130 L152 158 Q100 170 48 158Z" fill="${fill}"/>
      <path d="M68 82 H133 M84 82 L76 162 M100 82 V165 M116 82 L124 162" ${line}/>`,
    boot: `<path d="M44 62 H98 L102 118 Q130 128 158 136 Q178 142 178 164 H40Z" fill="${fill}"/>
      <path d="M36 162 H180 Q184 184 168 184 H48 Q36 184 36 162Z" fill="${shade}"/>
      <path d="M44 76 H99 M84 92 H100 M86 106 H101 M92 120 L106 112 M104 128 L116 118" ${line}/>`,
    cap: `<path d="M42 146 Q40 78 100 76 Q152 78 154 142 Q100 128 42 146Z" fill="${fill}"/>
      <path d="M42 146 Q100 126 154 142 Q190 146 192 162 Q140 150 96 154 Q62 158 42 146Z" fill="${shade}"/>
      <path d="M100 76 V132 M100 76 Q70 96 68 138 M100 76 Q130 96 130 134" ${line}/>`,
    watch: `<path d="M82 40 H118 L122 84 H78Z M78 146 H122 L118 200 H82Z" fill="${shade}"/>
      <circle cx="100" cy="115" r="38" fill="${fill}"/><circle cx="100" cy="115" r="28" fill="#FBFAF6"/><path d="M138 109h7v12h-7z" fill="${fill}"/>
      <path d="M100 98 V115 L112 122" fill="none" stroke="#2E2E34" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
    backpack: `<path d="M84 52 Q84 32 100 32 Q116 32 116 52" fill="none" stroke="${shade}" stroke-width="7"/>
      <path d="M50 96 Q50 46 100 46 Q150 46 150 96 V196 Q150 208 138 208 H62 Q50 208 50 196Z" fill="${fill}"/>
      <path d="M50 134 H40 Q34 134 34 142 V186 Q34 194 42 194 H50Z M150 134 H160 Q166 134 166 142 V186 Q166 194 158 194 H150Z" fill="${shade}"/>
      <path d="M66 140 H134 V194 H66Z M66 156 H134 M62 108 Q100 92 138 108 M100 156 V166" ${line}/>`,
    jacket: `<path d="${long}" fill="${fill}"/>
      <path d="M72 64 L78 42 Q100 34 122 42 L128 64 Q100 82 72 64Z" fill="${shade}"/>
      <path d="M100 74 V208 M70 156 L86 172 M130 156 L114 172 M59 134 L61 104 M141 134 L139 104" ${line}/>`,
    pants: `<path d="M66 34 H134 L150 218 H112 L100 100 L88 218 H50Z" fill="${fill}"/>
      <path d="M65 46 H135 M100 46 V100 M68 50 Q70 66 62 70 M132 50 Q130 66 138 70 M59 122 H80 L78 150 H56Z M141 122 H120 L122 150 H144Z" ${line}/>`,
    shoe: `<path d="M24 154 L27 104 Q44 116 60 98 Q68 90 80 94 L112 122 Q134 132 160 137 Q180 142 180 158Z" fill="${fill}"/>
      <path d="M20 154 H183 Q186 174 170 174 H34 Q20 174 20 154Z" fill="${shade}"/>
      <path d="M78 116 L92 104 M90 126 L104 114 M102 134 L116 123 M27 126 Q48 130 56 154" ${line}/>`
  };
  // Eng ums Motiv, so wie bei eigenen Ausschnitten: x, y, Breite, Höhe
  const tight = {
    tee: [15, 56, 170, 153], hoodie: [17, 27, 166, 182], jacket: [17, 36, 166, 173], parka: [17, 25, 166, 206],
    pants: [49, 33, 102, 186], shorts: [43, 69, 114, 108], skirt: [47, 69, 106, 97], shoe: [19, 91, 166, 84], boot: [35, 61, 147, 124], cap: [40, 75, 153, 88],
    watch: [61, 39, 85, 162], backpack: [33, 27, 134, 182]
  };
  const box = tight[{ jersey: 'tee', stripes: 'tee', zipper: 'hoodie' }[kind] || kind];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${box[2] * 5}" height="${box[3] * 5}" viewBox="${box.join(' ')}">
    <g stroke="#7F7F7F" stroke-opacity="0.4" stroke-width="1.5" stroke-linejoin="round">${shapes[kind]}</g></svg>`;
  return new Blob([svg], { type: 'image/svg+xml' });
}

const daysAgo = days => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toLocaleDateString('sv');
};

export function createExamples() {
  const now = Date.now();
  const item = (id, name, category, art, color, size, season, price, worn, more = {}) => ({
    id: `example-${id}`, name, category, color, seasons: cleanSeasons([].concat(season)), size, price, photo: drawing(...art), sell: false, condition: null,
    asking: null, lastWorn: daysAgo(worn), sold: null, favorite: false, measures: null, example: true, ...more
  });
  const outfit = (id, name, occasion, ids, favorite = false) => ({
    id: `example-${id}`, name, occasion, favorite, example: true, itemIds: ids.map(i => `example-${i}`)
  });
  const sold = (price, days, more = {}) => ({ sold: { price, date: daysAgo(days), ...more } });
  const set = { bundle: 'example-verkauft' };   // zwei Hosen, zusammen für 40 € verkauft
  // Zeigt möglichst alles: Lagen, jede Saison, Extras, Einzelverkauf, Bundle und jede Art von Verkauf in der Bilanz
  const items = [
    item('hoodie', 'Oversize Hoodie', 'Pullis', ['hoodie', '#2A47A8', '#1C3180'], 'Blau', 'L', ['Herbst', 'Winter'], 45, 10, { type: 'Hoodie', favorite: true }),
    item('basic', 'Basic T-Shirt', 'Shirts', ['tee', '#FBFAF6', '#C9C5BA'], 'Weiß', 'M', 'Ganzjährig', 15, 4, { type: 'T-Shirt' }),
    item('cargo', 'Cargo Hose', 'Hosen', ['pants', '#CDB891', '#9C8659'], 'Beige', 'M', 'Ganzjährig', 50, 5),
    item('sneaker', 'Weiße Sneaker', 'Schuhe', ['shoe', '#FBFAF6', '#C9C5BA'], 'Weiß', '43', 'Ganzjährig', 90, 1, { favorite: true, pair: false }),
    item('zipper', 'Grauer Zipper', 'Pullis', ['zipper', '#8C8C94', '#5F5F68'], 'Grau', 'L', 'Ganzjährig', 55, 12, { type: 'Zipper' }),
    item('schwarz', 'Schwarzes T-Shirt', 'Shirts', ['tee', '#2E2E34', '#55555E'], 'Schwarz', 'M', 'Ganzjährig', 15, 8, { type: 'T-Shirt' }),
    item('trikot', 'Retro Trikot', 'Shirts', ['jersey', '#6B7A45', '#F4F3EF'], 'Grün', 'M', 'Sommer', 35, 90, { type: 'Trikot', sell: true, measures: { chest: 52, length: 70 } }),
    item('jeans', 'Weite Jeans', 'Hosen', ['pants', '#5E7FB1', '#3D5A87'], 'Blau', 'M', 'Ganzjährig', 60, 9),
    item('shorts', 'Kurze Hose', 'Hosen', ['shorts', '#2E2E34', '#55555E'], 'Schwarz', 'M', 'Sommer', 30, 110, { legLength: 'short' }),
    item('rock', 'Beiger Rock', 'Röcke', ['skirt', '#CDB891', '#9C8659'], 'Beige', 'M', 'Ganzjährig', 25, 40, { legLength: 'short' }),
    item('boots', 'Winterstiefel', 'Schuhe', ['boot', '#74523A', '#3E2B1D'], 'Braun', '43', 'Winter', 120, 25, { pair: false }),
    item('jacke', 'Leichte Jacke', 'Jacken', ['jacket', '#74523A', '#50371F'], 'Braun', 'L', ['Frühling', 'Herbst'], 80, 75),
    item('parka', 'Winterparka', 'Jacken', ['parka', '#2E2E34', '#6A6A74'], 'Schwarz', 'L', 'Winter', 140, 10),
    item('cap', 'Rote Cap', 'Extras', ['cap', '#B93038', '#7E1E25'], 'Rot', '', 'Ganzjährig', null, 14, { kind: 'head' }),
    item('uhr', 'Silberne Uhr', 'Extras', ['watch', '#8C8C94', '#2E2E34'], 'Grau', '', 'Ganzjährig', 70, 2, { kind: 'jewelry' }),
    item('rucksack', 'Blauer Rucksack', 'Extras', ['backpack', '#3D5A87', '#263C5E'], 'Blau', '', 'Ganzjährig', 45, 3, { kind: 'bag' }),
    item('ringel', 'Ringelshirt', 'Shirts', ['stripes', '#FBFAF6', '#2A47A8'], 'Bunt', 'M', 'Sommer', 18, 130, { sell: true, type: 'T-Shirt', measures: { chest: 50, length: 68 } }),
    item('gelb', 'Gelbes T-Shirt', 'Shirts', ['tee', '#D9A928', '#A67D12'], 'Gelb', 'M', 'Sommer', 12, 150, { sell: true, type: 'T-Shirt' }),
    item('gruen', 'Grünes T-Shirt', 'Shirts', ['tee', '#6B7A45', '#4A5630'], 'Grün', 'M', 'Ganzjährig', 12, 140, { sell: true, type: 'T-Shirt' }),
    // Verkauft: Gewinn, Bundle mit Verlust, Kaufpreis unbekannt, Kaufpreis mit 0 € gerechnet
    item('shirt', 'Vintage Shirt', 'Shirts', ['tee', '#7A3B46', '#5A2832'], 'Rot', 'M', 'Sommer', 12, 60, { ...sold(20, 20), type: 'T-Shirt' }),
    item('chino', 'Schwarze Chino', 'Hosen', ['pants', '#2E2E34', '#55555E'], 'Schwarz', 'S', 'Ganzjährig', 40, 200, sold(24, 12, set)),
    item('altejeans', 'Enge Jeans', 'Hosen', ['pants', '#3D5A87', '#263C5E'], 'Blau', 'S', 'Ganzjährig', 30, 220, sold(16, 12, set)),
    item('pulli', 'Alter Hoodie', 'Pullis', ['hoodie', '#6B7A45', '#4A5630'], 'Grün', 'S', 'Winter', null, 300, { ...sold(18, 30), type: 'Hoodie' }),
    item('altejacke', 'Alte Jacke', 'Jacken', ['jacket', '#2E2E34', '#55555E'], 'Schwarz', 'S', 'Herbst', 0, 400, sold(15, 45))
  ];
  const outfits = [
    outfit('schule', 'Schultag', 'Alltag', ['hoodie', 'basic', 'cargo', 'sneaker', 'uhr', 'rucksack'], true),
    outfit('winter', 'Wintertag', 'Alltag', ['parka', 'zipper', 'schwarz', 'jeans', 'boots', 'cap']),
    outfit('stadion', 'Stadion', 'Sport', ['jacke', 'trikot', 'jeans', 'sneaker']),
    outfit('sommer', 'Sommerfest', 'Feiern', ['basic', 'shorts', 'sneaker', 'cap'])
  ];
  const bundles = [
    { id: 'example-bundle', itemIds: ['ringel', 'gelb', 'gruen'].map(i => `example-${i}`), asking: 25, condition: 'Sehr gut' }
  ];
  // createdAt gibt die Reihenfolge vor, das erste Beispiel steht oben
  [items, outfits, bundles].forEach(list => list.forEach((entry, i) => { entry.createdAt = now - i; }));
  return { items, outfits, bundles };
}
