// node tools/check.mjs: does every find show, is the table sane, are most nights quiet?
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { render, W, H, windowsAwake, windowsTotal } from '../js/scene.js';
import { NIGHTS } from '../js/nights.js';
import { FINDS, findFor, watchman } from '../js/finds.js';
import { NORMAL, WORLD } from '../js/normals.js';
import { CITIES } from '../js/cities.js';
import { rank } from '../js/strange.js';
for (const f of FINDS) {
  const n = Object.values(NIGHTS).find(x => !f.when || f.when(x)); assert(n, f.id + ' can never happen');
  let most = 0; for (const t of [9.3, 9.7, 12, 18, 21]) { const man = { x: f.x, dir: 1, stop: true }, a = Uint8Array.from(render({ ...n, man, seenIt: true }, t)), b = render({ ...n, man, find: f.id, seenIt: true }, t); most = Math.max(most, a.reduce((s, v, i) => s + (v !== b[i]), 0)); }
  assert(most >= 6, `${f.id} is invisible (${most} px)`); assert.equal(findFor('2026-12-26|Dhaka', n).id, findFor('2026-12-26|Dhaka', n).id);
  const m = watchman((f.x - 24) / 8 + 2, f.x); assert(m.stop && m.found && m.x === f.x, f.id);
}
const seen = new Set(); for (let d = 0; d < 400; d++) for (const [c] of CITIES) for (const n of Object.values(NIGHTS)) seen.add(findFor(`${d}|${c}`, n).id); assert.equal(seen.size, FINDS.length);
for (let l = 1; l < 5; l++) assert(windowsAwake(l) < windowsAwake(l + 1)); assert(windowsAwake(5) <= windowsTotal);
const up = a => a.every((v, i) => !i || v >= a[i - 1]);
for (const [c] of CITIES) { assert.equal(NORMAL[c]?.length, 12, c); for (const [r, w] of NORMAL[c]) assert(up(r) && up(w), c); }
assert(up(WORLD.kp) && up(WORLD.quake)); assert.equal(rank('rain', null, [0, 0, 0, 0]), 1); assert.deepEqual([4900, 1500, 900, 100].map(v => rank('fog', v)), [1, 2, 3, 4]);
console.log(`${FINDS.length} finds, ${CITIES.length} cities: ok`);
// Replay real nights at 2 AM. 2026 is the honest test: the table was made without it.
const dir = new URL('../.cache/', import.meta.url), read = f => readFileSync(new URL(f, dir), 'utf8');
function replay(label, years, suffix, kpFile) {
  const kp = JSON.parse(read(kpFile)), K = {}, Q = {}, count = [0, 0, 0, 0, 0, 0], by = {}; kp.datetime.forEach((t, i) => K[t.slice(0, 13)] = kp.Kp[i]);
  for (const y of years) for (const l of read(`quakes-${y}.csv`).split('\n').slice(1)) { const c = l.split(','); if (c[4]) Q[c[0].slice(0, 10)] = Math.max(Q[c[0].slice(0, 10)] ?? 0, +c[4]); }
  for (const [c] of CITIES) { const h = JSON.parse(read(c.replace(/\W/g, '_') + suffix + '.json')).hourly; h.time.forEach((t, i) => { if (!t.endsWith('T02:00') || h.rain[i] == null) return; const [r, w] = NORMAL[c][+t.slice(5, 7) - 1], d = t.slice(0, 10);
    const s = { rain: rank('rain', h.rain[i], r), wind: rank('wind', h.wind_speed_10m[i], w), fog: rank('fog', h.visibility[i]), kp: rank('kp', K[d + 'T03'], WORLD.kp), quake: rank('quake', Q[d], WORLD.quake) }; count[Math.max(...Object.values(s))]++; for (const k in s) if (s[k] > 1) by[k] = (by[k] ?? 0) + 1; }); }
  const all = count.reduce((a, b) => a + b), pc = v => (v / all * 100).toFixed(1) + '%'; console.log(`${label}: ${all} nights, level 1 to 5:`, count.slice(1).map(pc).join('  '), '| above 1:', Object.entries(by).map(([k, v]) => `${k} ${pc(v)}`).join(', '));
}
if (existsSync(new URL('kp.json', dir))) replay('2022-2025', [2022, 2023, 2024, 2025], '', 'kp.json');
if (existsSync(new URL('kp-2026.json', dir))) replay('2026', [2026], '-2026', 'kp-2026.json');
