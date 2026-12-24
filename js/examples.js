// Beispiele für den ersten Start. Alle tragen example: true und lassen sich zusammen löschen.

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
    jacket: `<path d="${long}" fill="${fill}"/>
      <path d="M72 64 L78 42 Q100 34 122 42 L128 64 Q100 82 72 64Z" fill="${shade}"/>
      <path d="M100 74 V208 M70 156 L86 172 M130 156 L114 172 M59 134 L61 104 M141 134 L139 104" ${line}/>`,
    pants: `<path d="M66 34 H134 L150 218 H112 L100 100 L88 218 H50Z" fill="${fill}"/>
      <path d="M65 46 H135 M100 46 V100 M68 50 Q70 66 62 70 M132 50 Q130 66 138 70 M59 122 H80 L78 150 H56Z M141 122 H120 L122 150 H144Z" ${line}/>`,
    shoe: `<path d="M24 154 L27 104 Q44 116 60 98 Q68 90 80 94 L112 122 Q134 132 160 137 Q180 142 180 158Z" fill="${fill}"/>
      <path d="M20 154 H183 Q186 174 170 174 H34 Q20 174 20 154Z" fill="${shade}"/>
      <path d="M78 116 L92 104 M90 126 L104 114 M102 134 L116 123 M27 126 Q48 130 56 154" ${line}/>`
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 200 250">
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
    id: `example-${id}`, name, category, color, season, size, price, photo: drawing(...art), sell: false, condition: null,
    asking: null, lastWorn: daysAgo(worn), sold: null, example: true, ...more
  });
  const outfit = (id, name, occasion, ids) => ({
    id: `example-${id}`, name, occasion, favorite: false, example: true, itemIds: ids.map(i => `example-${i}`)
  });
  const items = [
    item('hoodie', 'Oversize Hoodie', 'Oberteile', ['hoodie', '#2A47A8', '#1C3180'], 'Blau', 'L', 'Herbst', 45, 2, { layer: 'over' }),
    item('basic', 'Basic T-Shirt', 'Oberteile', ['tee', '#FBFAF6', '#C9C5BA'], 'Weiß', 'M', 'Ganzjährig', 15, 4, { layer: 'under' }),
    item('trikot', 'Retro Trikot', 'Trikots', ['jersey', '#6B7A45', '#F4F3EF'], 'Grün', 'M', 'Sommer', 35, 90, { sell: true }),
    item('cargo', 'Cargo Hose', 'Hosen', ['pants', '#CDB891', '#9C8659'], 'Beige', 'M', 'Ganzjährig', 50, 5),
    item('jeans', 'Weite Jeans', 'Hosen', ['pants', '#5E7FB1', '#3D5A87'], 'Blau', 'M', 'Ganzjährig', 60, 9),
    item('sneaker', 'Weiße Sneaker', 'Schuhe', ['shoe', '#FBFAF6', '#C9C5BA'], 'Weiß', '43', 'Ganzjährig', 90, 1),
    item('jacke', 'Leichte Jacke', 'Jacken', ['jacket', '#74523A', '#50371F'], 'Braun', 'L', 'Frühling', 80, 75),
    item('shirt', 'Vintage Shirt', 'Oberteile', ['tee', '#7A3B46', '#5A2832'], 'Rot', 'M', 'Sommer', 12, 60, { sold: { price: 20, date: daysAgo(20) } })
  ];
  const outfits = [
    outfit('schule', 'Schultag', 'Alltag', ['hoodie', 'basic', 'cargo', 'sneaker']),
    outfit('stadion', 'Stadion', 'Sport', ['jacke', 'trikot', 'jeans', 'sneaker'])
  ];
  // createdAt gibt die Reihenfolge vor, das erste Beispiel steht oben
  [items, outfits].forEach(list => list.forEach((entry, i) => { entry.createdAt = now - i; }));
  return { items, outfits };
}
