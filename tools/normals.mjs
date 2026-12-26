// node tools/normals.mjs: rebuilds js/normals.js, the table of what a normal night is.
// Weather: Open-Meteo historical forecasts (same model family as the live reading), night hours 22-05 local, 2022-2025, each month pooled with 15 days either side.
// Kp: GFZ Potsdam, 2015-2025. Quakes: USGS, largest magnitude in each 24 h, 2015-2025.
import { writeFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { CITIES } from '../js/cities.js';
import { STEPS } from '../js/strange.js';
const cache = new URL('../.cache/', import.meta.url); mkdirSync(cache, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(key, url, text) {
  const f = new URL(key, cache); if (existsSync(f)) return text ? readFileSync(f, 'utf8') : JSON.parse(readFileSync(f));
  for (let i = 0; ; i++) { const r = await fetch(url); if (r.ok) { const b = await r.text(); writeFileSync(f, b); await sleep(12000); return text ? b : JSON.parse(b); } console.error(key, r.status, (await r.text()).slice(0, 160)); if (i > 4) throw Error(key); await sleep(65000); }
}
const q = (a, dp, high = true) => { a = a.filter(v => v != null).sort((x, y) => x - y); if (a.length < 100) return null; return STEPS.map(p => { const i = high ? p : 1 - p; return +a[Math.min(a.length - 1, Math.floor(i * a.length))].toFixed(dp); }); };
const out = {};
for (const [name, lat, lon, tz] of CITIES) {
  const d = (await get(name.replace(/\W/g, '_') + '.json', `https://historical-forecast-api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&start_date=2022-01-01&end_date=2025-12-31&hourly=rain,wind_speed_10m,visibility&timezone=${encodeURIComponent(tz)}`)).hourly;
  const b = Array.from({ length: 12 }, () => ({ r: [], w: [], v: [] }));
  d.time.forEach((t, i) => { const h = +t.slice(11, 13); if (h > 5 && h < 22) return; const m = +t.slice(5, 7) - 1, day = +t.slice(8, 10); for (const k of [m, day > 15 ? (m + 1) % 12 : (m + 11) % 12]) { b[k].r.push(d.rain[i]); b[k].w.push(d.wind_speed_10m[i]); b[k].v.push(d.visibility[i]); } });
  out[name] = b.map(x => [q(x.r, 1), q(x.w, 0), q(x.v, 0, false)]);
  console.log(name, b[0].r.length, JSON.stringify(out[name][0]), JSON.stringify(out[name][6]));
}
const k = (await get('kp.json', 'https://kp.gfz.de/app/json/?start=2015-01-01T00:00:00Z&end=2025-12-31T23:59:59Z&index=Kp')).Kp;
const days = {}; for (let y = 2015; y <= 2025; y++) (await get(`quakes-${y}.csv`, `https://earthquake.usgs.gov/fdsnws/event/1/query?format=csv&starttime=${y}-01-01&endtime=${y + 1}-01-01&minmagnitude=4.5`, true)).trim().split('\n').slice(1).forEach(l => { const c = l.split(','), t = c[0].slice(0, 10); days[t] = Math.max(days[t] ?? 0, +c[4]); });
const world = { kp: q(k, 2), quake: q(Object.values(days), 1) }; console.log(world, k.length, Object.keys(days).length);
writeFileSync(new URL('../js/normals.js', import.meta.url), `// Made by tools/normals.mjs. For each city and month: [rain mm/h, wind km/h, visibility m] at the ${STEPS.join(', ')} quantiles of a night hour.\n// Data: Open-Meteo (CC BY 4.0), GFZ Potsdam (CC BY 4.0), USGS.\nexport const WORLD = ${JSON.stringify(world)};\nexport const NORMAL = {\n${Object.entries(out).map(([n, v]) => `  ${JSON.stringify(n)}: ${JSON.stringify(v)},`).join('\n')}\n};\n`);
