// The real world. Four public feeds, read straight from the browser: no key, no server.
export const CITIES = [['Auckland',-36.85,174.76,'Pacific/Auckland'],['Sydney',-33.87,151.21,'Australia/Sydney'],['Tokyo',35.68,139.69,'Asia/Tokyo'],['Hong Kong',22.32,114.17,'Asia/Hong_Kong'],['Bangkok',13.76,100.5,'Asia/Bangkok'],['Dhaka',23.81,90.41,'Asia/Dhaka'],['Karachi',24.86,67.01,'Asia/Karachi'],['Dubai',25.2,55.27,'Asia/Dubai'],['Istanbul',41.01,28.98,'Europe/Istanbul'],['Cairo',30.04,31.24,'Africa/Cairo'],['Paris',48.86,2.35,'Europe/Paris'],['London',51.51,-.13,'Europe/London'],['Ponta Delgada',37.74,-25.67,'Atlantic/Azores'],['Nuuk',64.18,-51.72,'America/Nuuk'],['São Paulo',-23.55,-46.63,'America/Sao_Paulo'],['New York',40.71,-74.01,'America/New_York'],['Chicago',41.88,-87.63,'America/Chicago'],['Denver',39.74,-104.99,'America/Denver'],['Los Angeles',34.05,-118.24,'America/Los_Angeles'],['Anchorage',61.22,-149.9,'America/Anchorage'],['Honolulu',21.31,-157.86,'Pacific/Honolulu']];
const clamp = v => Math.max(0, Math.min(1, v));
export function localTime(tz, d = new Date()) { const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d).split(':').map(Number); return { hour: h, minute: m }; }
export function cityAtTwo(d = new Date()) { let best, bd = 99; for (const c of CITIES) { const t = localTime(c[3], d), h = t.hour + t.minute / 60, e = Math.min(Math.abs(h - 2), 24 - Math.abs(h - 2)); if (e < bd) { bd = e; best = c; } } return best; }
export const moonPhase = (d = new Date()) => { const p = ((d - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588853) % 1; return p < 0 ? p + 1 : p; };
const get = async u => { const r = await fetch(u, { signal: AbortSignal.timeout(12000) }); if (!r.ok) throw Error(r.status); return r.json(); };
export async function readWorld() {
  const now = new Date(), city = cityAtTwo(now), [name, lat, lon, tz] = city;
  const [w, q, k] = await Promise.allSettled([
    get(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=rain,wind_speed_10m,visibility,cloud_cover`),
    get('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson'),
    get('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json')]);
  const c = w.value?.current, f = q.value?.features ?? [], last = f.reduce((a, b) => !a || b.properties.time > a.properties.time ? b : a, null)?.properties;
  const kp = k.value ? Number(k.value.at(-1).Kp) : null, age = last ? (now - last.time) / 6e4 : 1e9;
  const n = { rain: clamp((c?.rain ?? 0) / 4), wind: clamp((c?.wind_speed_10m ?? 0) / 60), quake: last ? clamp((last.mag - 1.5) / 5) * Math.exp(-age / 60) : 0, kp: kp ?? 0, fog: c?.visibility != null ? clamp(1 - c.visibility / 6000) : 0, cloud: (c?.cloud_cover ?? 30) / 100, moon: moonPhase(now), ...localTime(tz, now) };
  const s = [n.rain, n.wind * .8, n.quake, clamp((n.kp - 2) / 6), n.fog * .8], x = clamp(Math.max(...s) * .75 + s.reduce((a, b) => a + b) * .15);
  n.level = Math.min(5, 1 + Math.floor(x * 5));
  return { n, name, raw: { rain: c?.rain, wind: c?.wind_speed_10m, vis: c?.visibility, kp, mag: last?.mag, place: last?.place, age: Math.round(age), count: f.length }, failed: [w, q, k].filter(r => r.status === 'rejected').length };
}
