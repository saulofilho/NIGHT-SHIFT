import { render, blit, W, H, windowsAwake, windowsTotal } from './scene.js';
import { NIGHTS, NAMES } from './nights.js';
import { readWorld, localTime, moonPhase } from './live.js';
import { RARITY, FOG_WORDS } from './strange.js';
import { FINDS, findFor, watchman } from './finds.js';
import { Band } from './band.js';
const $ = s => document.querySelector(s), cv = $('#scene'), band = new Band(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('night-shift:' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('night-shift:' + k, JSON.stringify(v)); } catch { /* private window: the book lasts one visit */ } } };
let world = null, staged = null, stagedFind = null, find = null, visit = 0, noted = false, cur = { ...NIGHTS.quiet, shake: 0 }, book = store.get('book', []);
const two = v => String(v).padStart(2, '0');

// ---- the picture fills the window; on a tall phone it keeps the club in view and leaves room for words
let view = { k: 1, vw: 1, x: 0 };
function size() {
  const d = devicePixelRatio || 1, vw = $('#view').clientWidth, vh = $('#view').clientHeight, want = Math.min(Math.max(vw / W, vh / H), Math.max(vw / 150, vw / W)), k = Math.max(1, Math.ceil(want * d - .02)) / d;
  view = { k, vw, x: view.x }; cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px';
  cv.style.top = (H * k > vh ? vh - H * k : 0) + 'px'; document.body.classList.toggle('tall', H * k < vh - 90); document.documentElement.style.setProperty('--floor', Math.min(vh, H * k) + 'px'); pan(true);
}
function pan(now) { const w = W * view.k, room = w - view.vw, m = cur.man; let c = 204; if (view.vw / view.k < 260 && m?.stop) c = m.x + 14; const to = room > 0 ? Math.max(-room, Math.min(0, view.vw / 2 - c * view.k)) : -room / 2; view.x = now ? to : view.x + (to - view.x) * .06; cv.style.left = Math.round(view.x * (devicePixelRatio || 1)) / (devicePixelRatio || 1) + 'px'; }
addEventListener('resize', size);

// ---- words
let hush; function say(text, small = '', hold = 14) { $('#say').textContent = text; $('#small').textContent = small; document.body.classList.add('talk'); clearTimeout(hush); hush = setTimeout(() => document.body.classList.remove('talk'), hold * 1000); }
const NOTE = {
  rain: ['', '', 'It is raining more than it usually does here.', 'Heavy rain, even for this city.', 'Rain like this almost never falls here.', 'Nobody here remembers rain like this.'],
  wind: ['', '', 'A strong wind for this time of year.', 'The wind is up. Hold your hat.', 'The wind is trying the doors.', 'Nobody here remembers wind like this.'],
  fog: ['', '', 'Mist tonight.', 'Fog tonight.', 'The fog has eaten the city.', ''],
  kp: ['', '', 'The sun is restless.', 'A storm on the sun.', 'A big storm on the sun.', 'The sky is on fire, from one pole to the other.'],
  quake: ['', '', 'The earth moved today.', 'The earth moved hard today.', 'A great earthquake, somewhere in the world.', 'One of the largest earthquakes in years.'] };
const ago = t => { const m = Math.round((Date.now() - t) / 6e4), [n, unit] = m < 60 ? [m, 'minute'] : m < 2880 ? [Math.round(m / 60), 'hour'] : [Math.round(m / 1440), 'day']; return n < 1 ? 'a moment ago' : `${n} ${unit}${n === 1 ? '' : 's'} ago`; };
function report(hold) {
  if (staged) return say(`Rehearsal: ${NAMES[staged].toLowerCase()}.`, 'A staged night, so you can see it. Nothing here goes in the book.', hold);
  if (!world) return say('Listening to the world.');
  const n = world.n, top = Object.entries(world.signals).filter(([, s]) => s.level > 1).sort((a, b) => b[1].level - a[1].level).slice(0, 2);
  const line = top.length ? top.map(([k, s]) => NOTE[k][s.level]).join(' ') : n.rain > 0 ? 'A little rain, nothing unusual.' : 'A normal night here.';
  const down = navigator.onLine ? 'The line is down.' : 'No internet.';
  const small = world.stale ? `${down} The band is playing the last reading, from ${ago(world.readAt)}.` : world.failed === 3 ? `${down} Showing a quiet night until it comes back.` : `${windowsAwake(n.level)} of ${windowsTotal} windows awake.${world.failed ? ' One of the feeds did not answer.' : ''}`;
  const t = localTime(world.tz); say(`${two(t.hour)}:${two(t.minute)}, ${world.name}. ${world.failed === 3 && !world.stale ? '' : line}`, small, hold);
}
function begin() { visit = performance.now() / 1000; noted = false; const n = staged ? NIGHTS[staged] : world?.n ?? NIGHTS.quiet; find = FINDS.find(f => f.id === stagedFind) ?? (world || staged ? findFor(staged ? 'rehearsal|' + staged : world.key, n) : null); }
function note() {
  noted = true; say(find.line, staged || !world ? '' : 'Written in the book.', 16); if (staged || stagedFind || !world) return;
  if (!book.some(b => b.key === world.key)) { book.unshift({ key: world.key, id: find.id, city: world.name, date: world.date, level: world.n.level }); store.set('book', book); if ($('#book').open) openBook(); }
}

// ---- the book
const SIG = [['quake', 'Bass', 'Largest quake, 24 h'], ['rain', 'Drums', 'Rain'], ['kp', 'Vibes', 'Solar storm'], ['wind', 'Trumpet', 'Wind'], ['fog', 'Nobody', 'Fog']];
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
function openBook() {
  const tb = $('#signals'); tb.replaceChildren(); for (const [k, who, what] of SIG) { const s = world?.signals[k], tr = el('tr'); if (s?.level > 1) tr.className = 'odd'; const where = k === 'quake' ? ['', 'an ordinary day', '1 day in 10', '1 day in 30', '1 day in 140', '1 day in 1000'] : k === 'kp' ? ['', 'normal', ...RARITY.slice(2)] : k === 'fog' ? FOG_WORDS : RARITY; tr.append(el('th', who), el('td', what), el('td', s?.text ?? 'no answer'), el('td', s?.text ? where[s.level] : '')); tb.append(tr); }
  $('#where').textContent = world ? `${world.name}, ${new Date(world.date + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}. Strangeness ${world.n.level} of 5.${world.stale ? ` This is the last reading, from ${ago(world.readAt)}.` : ''}` : 'No reading yet.';
  const kinds = new Set(book.map(b => b.id)); $('#count').textContent = book.length ? `${kinds.size} of ${FINDS.length} things seen, over ${book.length} ${book.length === 1 ? 'night' : 'nights'}.` : 'Nothing written yet. Stay until the watchman stops.';
  $('#log').replaceChildren(...book.slice(0, 60).map(b => { const li = el('li'), f = FINDS.find(x => x.id === b.id); li.append(el('b', f?.name ?? b.id), el('span', `${b.city}, ${new Date(b.date + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`), el('p', f?.line ?? '')); return li; }));
  if (!$('#book').open) $('#book').showModal();
}
function stage(k) { staged = k; stagedFind = null; for (const b of document.querySelectorAll('#stages button')) b.setAttribute('aria-pressed', (b.dataset.k || null) === staged); begin(); report(); $('#book').close(); }
for (const [k, name] of [['', 'Live'], ...Object.entries(NAMES)]) { const b = el('button', name); b.dataset.k = k; b.setAttribute('aria-pressed', !k); b.onclick = () => stage(k || null); $('#stages').append(b); }
$('#bookBtn').onclick = openBook; $('#close').onclick = () => $('#book').close(); $('#book').onclick = e => { if (e.target === $('#book')) $('#book').close(); };

// ---- sound, full screen, keeping the screen awake
function sound() { const on = !band.a; on ? (band.n = cur, band.start()) : band.stop(); $('#soundBtn').textContent = on ? 'Sound off' : 'Sound on'; }
let lock; async function full() { try { document.fullscreenElement ? await document.exitFullscreen() : await document.documentElement.requestFullscreen(); } catch { /* not allowed here */ } }
document.addEventListener('fullscreenchange', async () => { const on = !!document.fullscreenElement; $('#fullBtn').textContent = on ? 'Leave full screen' : 'Full screen'; try { on ? lock = await navigator.wakeLock?.request('screen') : (await lock?.release(), lock = null); } catch { /* no wake lock */ } });
$('#soundBtn').onclick = sound; $('#fullBtn').onclick = full; if (!document.documentElement.requestFullscreen) $('#fullBtn').hidden = true;
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return; const k = e.key.toLowerCase(); if (k === 'f') full(); else if (k === 's') sound(); else if (k === 'b') $('#book').open ? $('#book').close() : openBook(); });
let idle; const wake = () => { const was = document.body.classList.contains('idle'); document.body.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => { if (!$('#book').open && !document.activeElement?.matches('nav :focus-visible')) document.body.classList.add('idle'); }, 6000); return was; };
for (const e of ['pointermove', 'pointerdown', 'keydown', 'focusin']) addEventListener(e, wake); wake();
cv.onclick = () => { if (!document.body.classList.contains('talk')) noted && !(performance.now() / 1000 - visit < 20) ? say(find.line, '') : report(); };

// ---- the clock of the world
async function refresh() { const before = world; world = await readWorld(world ?? store.get('last', null)?.w ?? null); if (!world.stale && world.failed < 3) store.set('last', { w: world }); if (!staged && before?.key !== world.key) { begin(); report(16); } if ($('#book').open) openBook(); }
document.addEventListener('visibilitychange', () => { if (!document.hidden && world && Date.now() - world.readAt > 6e5) refresh(); });
// going offline is said at once, and coming back reads the world again
addEventListener('offline', () => { if (staged || !world) return; if (world.failed < 3) world = { ...world, stale: true }; report(16); });
addEventListener('online', async () => { await refresh(); if (!staged) report(16); });

let last = 0, clock = 0;
function frame(ms) {
  requestAnimationFrame(frame); const dt = (ms - last) / 1000; if (dt < 1 / 16) return; last = ms; const s = ms / 1000, g = staged ? NIGHTS[staged] : world?.n ?? NIGHTS.quiet, k = Math.min(1, dt * .9);
  for (const f of ['rain', 'wind', 'quake', 'kp', 'fog', 'cloud']) cur[f] += (g[f] - cur[f]) * k; cur.level = g.level;
  if (staged || s - clock > 5) { clock = s; const t = staged || !world ? g : { ...localTime(world.tz), moon: moonPhase() }; cur.hour = t.hour; cur.minute = t.minute; cur.moon = t.moon; }
  const beat = (s - visit + 34) % 40, env = beat < 9 ? Math.sin(beat / 9 * Math.PI) : 0; cur.shake = cur.quake * env; // the ground moves now and then, not all the time
  cur.man = watchman(s - visit, find?.x ?? 200); cur.find = find?.id; cur.seenIt = cur.man.found;
  if (find && !noted && cur.man.found) note();
  blit(cv, render({ ...cur, quake: calm ? 0 : cur.shake }, calm ? 9 : s, band.frame(Math.min(dt, .2))), 'sodium'); pan(false);
}
const h = new URLSearchParams(location.hash.slice(1)); if (NIGHTS[h.get('night')]) staged = h.get('night'); if (FINDS.some(f => f.id === h.get('find'))) { stagedFind = h.get('find'); staged ??= 'quiet'; }
size(); if (staged) { for (const b of document.querySelectorAll('#stages button')) b.setAttribute('aria-pressed', b.dataset.k === staged); begin(); } report(); requestAnimationFrame(frame); refresh(); setInterval(refresh, 3e5);
