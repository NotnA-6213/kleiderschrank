// Wetter von Open-Meteo (kostenlos, ohne Schlüssel). Nur wenn man es einschaltet.
// Der Standort wird auf eine Nachkommastelle gerundet, das sind etwa 10 km.
import { recall, remember } from './ui.js';

const HOUR = 3600e3;
const round = value => Math.round(value * 10) / 10;

// place: { mode: 'auto' | 'city', name, lat, lon, at }
export const getPlace = () => recall('weather-place', null);
export const weatherOn = () => Boolean(getPlace());
function setPlace(place) {
  remember('weather-place', place);
  remember('weather', null);
}
export const weatherOff = () => setPlace(null);

const locate = () => new Promise((resolve, reject) =>
  navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000, maximumAge: HOUR }));

export async function useLocation() {
  const { coords } = await locate();
  setPlace({ mode: 'auto', lat: round(coords.latitude), lon: round(coords.longitude), at: Date.now() });
}

async function load(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error('Wetterdienst antwortet nicht');
  return response.json();
}

// Gibt den gefundenen Ortsnamen zurück oder null
export async function useCity(name) {
  const data = await load(`https://geocoding-api.open-meteo.com/v1/search?count=1&language=de&name=${encodeURIComponent(name)}`);
  const hit = data.results?.[0];
  if (!hit) return null;
  setPlace({ mode: 'city', name: hit.name, lat: round(hit.latitude), lon: round(hit.longitude), at: Date.now() });
  return hit.name;
}

const SYMBOLS = { Sonnig: 'light', Klar: 'moon', Regen: 'rain', Schnee: 'snow', Gewitter: 'storm' };   // sonst Wolke

function describe(code, day) {
  if (code === 0) return day === 0 ? 'Klar' : 'Sonnig';   // nachts scheint keine Sonne
  if (code <= 2) return 'Leicht bewölkt';
  if (code === 3) return 'Bewölkt';
  if (code <= 48) return 'Nebel';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'Schnee';
  if (code >= 95) return 'Gewitter';
  return 'Regen';
}

function present({ temp, code, day, at }) {
  const sky = describe(code, day);
  const wet = ['Regen', 'Schnee', 'Gewitter'].includes(sky);
  const advice = temp < 14 || wet ? 'Heute lieber mit Jacke' : temp >= 22 ? 'Heute reicht was Leichtes' : 'Heute geht es ohne Jacke';
  const old = Date.now() - at > 1.5 * HOUR;
  const time = new Date(at).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  const degrees = Math.round(temp) || 0;   // aus -0 wird 0
  return { degrees, temp, jacket: temp < 14 || wet, symbol: SYMBOLS[sky] || 'cloud', old, title: `${degrees} °C · ${sky}`, hint: old ? `Stand ${time} Uhr` : advice };
}

// Aktuelles Wetter, ohne Netz der letzte Stand (höchstens 12 Stunden alt), sonst null
export async function getWeather() {
  let place = getPlace();
  if (!place) return null;
  const last = recall('weather', null);
  if (last && Date.now() - last.at < HOUR) return present(last);
  try {
    // Unterwegs den Standort ab und zu erneuern; klappt es nicht, gilt der alte
    if (place.mode === 'auto' && Date.now() - place.at > 6 * HOUR) {
      try { await useLocation(); place = getPlace(); } catch (e) { /* alter Standort bleibt */ }
    }
    const { current } = await load(`https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lon}&current=temperature_2m,weather_code,is_day`);
    const now = { temp: current.temperature_2m, code: current.weather_code, day: current.is_day, at: Date.now() };
    if (![now.temp, now.code].every(Number.isFinite)) throw new Error('Unerwartete Antwort vom Wetterdienst');
    remember('weather', now);
    return present(now);
  } catch (e) {
    return last && Date.now() - last.at < 12 * HOUR ? present(last) : null;
  }
}
