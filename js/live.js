import { CITIES } from './cities.js';
import { NORMAL, WORLD } from './normals.js';
import { rank } from './strange.js';
// The real world. Four public feeds, read straight from the browser: no key, no server.
export { CITIES };
const clamp = v => Math.max(0, Math.min(1, v));
export function localTime(tz, d = new Date()) { const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d).split(':').map(Number); return { hour: h, minute: m }; }
export function cityAtTwo(d = new Date()) { let best, bd = 99; for (const c of CITIES) { const t = localTime(c[3], d), h = t.hour + t.minute / 60, e = Math.min(Math.abs(h - 2), 24 - Math.abs(h - 2)); if (e < bd) { bd = e; best = c; } } return best; }
export const moonPhase = (d = new Date()) => { const p = ((d - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588853) % 1; return p < 0 ? p + 1 : p; };
const get = async u => { const r = await fetch(u, { signal: AbortSignal.timeout(12000) }); if (!r.ok) throw Error(r.status); return r.json(); };
const age = t => (Date.now() - t) / 36e5; // hours
/** Reads the feeds. n drives the picture, signals explain the number. A feed that fails is left out, never invented. */
export async function readWorld(before = null) {
  const now = new Date(), [name, lat, lon, tz] = cityAtTwo(now), t = localTime(tz, now), date = new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(now);
  const res = await Promise.allSettled([
    get(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=rain,wind_speed_10m,visibility,cloud_cover&past_hours=1&forecast_hours=1&timeformat=unixtime`),
    get('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson'),
    get('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json')]);
  const [w, q, k] = res.map(r => r.value), h = w?.hourly, last = a => a?.filter(v => v != null).at(-1) ?? null; // one full hour, like the table
  const rain = last(h?.rain), wind = last(h?.wind_speed_10m), vis = last(h?.visibility), cloud = last(h?.cloud_cover), kp = k?.length ? Number(k.at(-1).Kp) : null;
  const quakes = (q?.features ?? []).map(f => f.properties).filter(p => p.mag != null && p.type === 'earthquake'), big = quakes.reduce((a, b) => !a || b.mag > a.mag ? b : a, null);
  const sway = Math.max(0, ...quakes.map(p => clamp((p.mag - 4.5) / 4) * Math.exp(-age(p.time) / 6)));
  const [nr, nw, nv] = NORMAL[name]?.[+date.slice(5, 7) - 1] ?? [];
  const signals = {
    quake: { v: big?.mag ?? null, level: rank('quake', big?.mag, WORLD.quake), text: big ? `M ${big.mag.toFixed(1)}, ${big.place}` : null },
    rain: { v: rain, level: rank('rain', rain, nr), text: rain != null ? `${rain.toFixed(1)} mm/h` : null },
    kp: { v: kp, level: rank('kp', kp, WORLD.kp), text: kp != null ? `Kp ${kp.toFixed(1)}` : null },
    wind: { v: wind, level: rank('wind', wind, nw), text: wind != null ? `${Math.round(wind)} km/h` : null },
    fog: { v: vis, level: rank('fog', vis, nv), text: vis != null ? `sees ${vis >= 1000 ? (vis / 1000).toFixed(vis < 1e4 ? 1 : 0) + ' km' : Math.round(vis) + ' m'}` : null },
  };
  const failed = res.filter(r => r.status === 'rejected').length;
  if (failed === 3 && before) return { ...before, stale: true };
  const n = { rain: rain ? clamp((rain / 7) ** .6) : 0, wind: clamp((wind ?? 6) / 60), quake: sway, kp: kp ?? 0, fog: vis != null ? clamp(1 - vis / 6000) : 0, cloud: (cloud ?? 30) / 100, moon: moonPhase(now), level: Math.max(...Object.values(signals).map(s => s.level)), ...t };
  return { n, name, tz, date, key: `${date}|${name}`, signals, failed, readAt: +now };
}
