// Jahreszeiten: Ein Teil passt zu einer oder mehreren, alle vier zusammen heißen „Ganzjährig“
export const SEASONS = ['Frühling', 'Sommer', 'Herbst', 'Winter'];
export const ALL_YEAR = 'Ganzjährig';

// Ordnet und prüft die Angaben. Ohne brauchbare Angabe passt das Teil immer.
export function cleanSeasons(list) {
  const known = SEASONS.filter(season => Array.isArray(list) && list.includes(season));
  return known.length ? known : [...SEASONS];
}
// Ältere Versionen kannten nur eine Jahreszeit in season
export const seasonsOf = raw => cleanSeasons(raw.seasons ?? [raw.season]);

export const isAllYear = item => item.seasons.length === SEASONS.length;
export const seasonText = item => (isAllYear(item) ? ALL_YEAR : item.seasons.join(', '));
// „Sommer“ findet alles, was im Sommer passt. „Ganzjährig“ findet nur, was immer passt.
export const fitsSeason = (item, name) => (name === ALL_YEAR ? isAllYear(item) : item.seasons.includes(name));

// Antippen im Formular: aus „Ganzjährig“ wird die angetippte, sonst kommt sie dazu oder fällt weg
export function toggleSeason(seasons, name) {
  if (name === ALL_YEAR || seasons.length === SEASONS.length) return cleanSeasons([name]);
  return cleanSeasons(seasons.includes(name) ? seasons.filter(season => season !== name) : [...seasons, name]);
}
