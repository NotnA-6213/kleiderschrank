// Shirts und Pullis: welche Arten es gibt, wie man sie trägt und wie Teile aus älteren Versionen einsortiert werden

export const TYPES = {
  Shirts: ['T-Shirt', 'Tanktop', 'Trikot', 'Longsleeve', 'Hemd/Bluse'],
  Pullis: ['Hoodie', 'Pullover', 'Zipper']
};
// Kategorie aus älteren Versionen. Hier liegt nur noch, was die App nicht sicher zuordnen kann.
export const UNSORTED = 'Oberteile';
export const typesOf = category => (Object.hasOwn(TYPES, category) ? TYPES[category] : []);
export const categoryOfType = type => Object.keys(TYPES).find(category => TYPES[category].includes(type));

// under = allein oder drunter, over = allein oder drüber, null = beides geht
export function layerOf(item) {
  if (item.category === 'Pullis') return 'over';
  return item.category === 'Shirts' && item.type !== 'Hemd/Bluse' ? 'under' : null;
}
export const layerText = item => ({
  under: 'Trägst du allein oder unter einem Pulli.', over: 'Trägst du allein oder über einem Shirt.'
}[layerOf(item)] ?? 'Trägst du allein, drunter oder offen drüber.');

// Rät die Art aus dem Namen. Die Reihenfolge zählt: „Sweatshirt“ ist kein T-Shirt.
const WORDS = [
  [/hood|kapuz/, 'Hoodie'], [/zip|sweatja/, 'Zipper'], [/pull|sweat|strick/, 'Pullover'], [/trikot|jersey/, 'Trikot'],
  [/tank|unterhemd|\btop\b/, 'Tanktop'], [/long ?sleeve|langarm/, 'Longsleeve'], [/hemd|bluse/, 'Hemd/Bluse'], [/shirt|polo|\btee\b/, 'T-Shirt']
];
export const guessType = name => WORDS.find(([word]) => word.test(String(name ?? '').toLowerCase()))?.[1] ?? null;

// Übersetzt die alten Kategorien „Oberteile“ und „Trikots“. Zurück kommen nur die geänderten Angaben,
// null heißt: nichts zu tun oder nicht eindeutig, dann fragt die Sortierhilfe.
export function sortOldTop(item) {
  if (item.category === 'Trikots') return { category: 'Shirts', type: 'Trikot', layer: null };
  if (item.category !== UNSORTED) return null;
  const guess = guessType(item.name);
  let category = { under: 'Shirts', over: 'Pullis' }[item.layer];
  if (!category && guess && (item.sold || item.example)) category = categoryOfType(guess);   // Verkauftes lohnt keine Frage
  if (!category) return null;
  const type = typesOf(category).includes(guess) ? guess : null;
  return { category, type, layer: null, unsorted: !type && !item.sold };   // unsorted: die Art fehlt noch
}
export const needsSorting = item => item.category === UNSORTED || Boolean(item.unsorted);
