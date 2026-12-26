// node tools/fetch-test-year.mjs: downloads 2026, the year the table has never seen, for tools/check.mjs
import { writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { CITIES } from '../js/cities.js';
const dir = new URL('../.cache/', import.meta.url), end = '2026-12-24'; mkdirSync(dir, { recursive: true });
async function get(f, url) { if (existsSync(new URL(f, dir))) return; for (let i = 0; i < 5; i++) { const r = await fetch(url); if (r.ok) { writeFileSync(new URL(f, dir), await r.text()); return new Promise(s => setTimeout(s, 4000)); } console.error(f, r.status); await new Promise(s => setTimeout(s, 61000)); } throw Error(f); }
await get('kp-2026.json', `https://kp.gfz.de/app/json/?start=2026-01-01T00:00:00Z&end=${end}T23:59:59Z&index=Kp`);
await get('quakes-2026.csv', `https://earthquake.usgs.gov/fdsnws/event/1/query?format=csv&starttime=2026-01-01&endtime=${end}&minmagnitude=4.5`);
for (const [n, la, lo, tz] of CITIES) await get(n.replace(/\W/g, '_') + '-2026.json', `https://historical-forecast-api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&start_date=2026-01-01&end_date=${end}&hourly=rain,wind_speed_10m,visibility&timezone=${encodeURIComponent(tz)}`);
