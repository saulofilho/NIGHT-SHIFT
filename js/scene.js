// NIGHT SHIFT: one street corner, drawn in code at 384x216 with 19 indexed colours.
import { FINDS } from './finds.js';
export const W = 384, H = 216;
const BAY = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v => (v + .5) / 16);
const bay = (x, y) => BAY[(y & 3) * 4 + (x & 3)];
// 0-6 cool ramp, 7-13 lamp ramp, 14 red, 15 dark red, 16-18 aurora
export const PALETTES = {
  sodium: ['#080b0d','#0f1719','#1a2829','#2b4040','#486159','#83967f','#d3d8b5','#120c0a','#2f1a0e','#613311','#a25a17','#e39428','#ffd280','#fff3cf','#ee4a2c','#64201a','#1c5a54','#3fae8a','#b8f5b4'],
};
const DIM = [0,0,1,1,2,3,4,0,7,8,9,10,11,12,15,8,1,16,17];
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const ST = 178; // where the road starts

const layer = () => ({ c: new Uint8Array(W * H).fill(255), w: new Int16Array(W * H).fill(-1) });
const far = layer(), mid = layer(), front = layer();
const wins = []; // every window that can wake up
const put = (L, x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) { L.c[y * W + x] = c; L.w[y * W + x] = -1; } };
const box = (L, x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(L, i, j, c); };
function win(L, x, y, w, h, off, on) {
  const id = wins.push({ r: rnd(), on, pane: rnd() }) - 1;
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && i < W && j >= 0) { L.c[j * W + i] = off; L.w[j * W + i] = id; }
}
let rnd = rng(41);

// ---- far and middle skyline
function tower(L, x, w, top, tone, edge, step, ww, wh, on) {
  let sx = x, sw = w, y = top + (step ? 26 : 0);
  box(L, sx, y, sw, ST - y, tone);
  if (step) { const a = sw >> 2; box(L, sx + (a >> 1), top + 12, sw - a, 14, tone); box(L, sx + a, top, sw - 2 * a, 12, tone); }
  for (let j = top; j < ST; j++) for (let i = x; i < x + w; i++) {
    if (L.c[j * W + i] !== tone) continue;
    if (i > x + w - 1 - (w >> 2) && bay(i, j) < .5) put(L, i, j, tone - 1);
    if (i === 0 || L.c[j * W + i - 1] === 255) put(L, i, j, edge);
  }
  for (let j = top + 4; j < 150; j += wh + 3) for (let i = x + 3; i < x + w - ww - 1; i += ww + 2) {
    const k = j * W + i; if (L.c[k] < 255 && L.c[k + ww] < 255 && L.c[k - W] < 255 && rnd() < .8) win(L, i, j, ww, wh, tone - 1, on);
  }
}
for (let x = -4; x < W;) { const w = 14 + (rnd() * 16 | 0); tower(far, x, w, 62 + (rnd() * 40 | 0), 2, 2, rnd() < .3, 1, 1, 10); x += w + (rnd() * 5 | 0); }
[[84, 26, 56, 0], [112, 22, 78, 0], [136, 30, 42, 1], [168, 20, 84, 0], [190, 34, 24, 1], [228, 26, 68, 0], [256, 22, 50, 1], [280, 24, 74, 0]]
  .forEach(([x, w, t, s]) => tower(mid, x, w, t, 2, 4, s, 2, 2, 11));
for (let y = 4; y < 24; y++) put(mid, 207, y, y & 1 ? 3 : 4); // the mast
// light the middle towers from below, so the city has some haze between the blocks
for (let y = 84; y < ST; y++) for (let x = 0; x < W; x++) { const k = y * W + x; if (mid.c[k] < 255 && mid.w[k] < 0 && bay(x, y) < (y - 84) / 150) mid.c[k] = 3; }

// ---- elevated railway
const EL = 84;
box(mid, 0, EL, W, 2, 0); box(mid, 0, EL + 2, W, 1, 4); box(mid, 0, EL + 3, W, 5, 0);
for (let x = 0; x < W; x++) { const p = x % 10; put(mid, x, EL + 3 + (p < 5 ? p : 9 - p), 3); if (x % 4 === 0) put(mid, x, EL - 1, 1); }
for (const x of [98, 142, 282]) { box(mid, x, EL + 8, 5, 90, 0); for (let y = EL + 8; y < ST; y++) { put(mid, x, y, 3); if (y % 8 < 5) put(mid, x + 1 + (y % 8) % 4, y, 2); } }

// ---- front row: painted as brightness first, then lit by the lamps
const val = new Float32Array(W * H).fill(-1);
const vb = (x, y, w, h, v) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < W && j < H) val[j * W + i] = typeof v === 'function' ? v(i, j) : v; };
const brick = b => (x, y) => { const r = y % 4 === 3, c = (x + ((y >> 2) & 1) * 4) % 8 === 7; const n = hash((x + ((y >> 2) & 1) * 4 >> 3) * 7 + (y >> 2) * 131); return r || c ? b * .62 : b * (.84 + n * .32); };
const frontWins = [];
// A, brick tenement with fire escape and water tower
vb(0, 52, 90, 120, brick(.6)); vb(0, 48, 93, 2, 1); vb(0, 50, 92, 2, .4); for (let x = 1; x < 90; x += 6) vb(x, 52, 3, 3, .85);
for (let j = 0; j < 4; j++) for (const x of [8, 32, 64]) { const y = 62 + j * 23; vb(x - 1, y - 2, 13, 2, .95); vb(x - 1, y + 14, 13, 1, 1); frontWins.push([x, y, 11, 14]); }
for (let j = 0; j < 3; j++) { const y = 81 + j * 23; vb(22, y, 60, 1, 1.5); vb(22, y + 1, 60, 1, .2); vb(22, y - 7, 60, 1, 1.35); for (let x = 22; x < 82; x += 3) vb(x, y - 7, 1, 7, .95); for (let i = 0; i < 20; i++) { vb(46 + i * .7 | 0, y + i, 1, 1, 1.4); vb(50 + i * .7 | 0, y + i, 1, 1, 1.4); if (i % 3 === 0) vb(46 + i * .7 | 0, y + i, 5, 1, 1.2); } }
for (let y = 20; y < 38; y++) vb(24, y, 28, 1, (x, yy) => (1 - Math.abs(x - 31) / 26) * (yy === 25 || yy === 32 ? .35 : (x % 4 === 0 ? .5 : .85)));
for (let i = 0; i < 9; i++) vb(38 - i * 1.8 | 0, 11 + i, i * 3.6 + 1 | 0, 1, x => x < 38 ? .9 : .4);
for (const x of [26, 37, 49]) vb(x, 38, 2, 10, .6); for (let i = 0; i < 10; i++) { vb(27 + i, 38 + i, 1, 1, .5); vb(48 - i, 38 + i, 1, 1, .5); }
vb(0, 148, 90, 24, (x, y) => y < 151 ? .95 : x % 30 < 3 ? .8 : y % 3 === 0 ? .25 : .45);  // shuttered shops
vb(66, 152, 14, 20, .3); vb(68, 154, 10, 9, .15);
// B, the club: a low building with the band in the window
vb(150, 112, 112, 60, brick(.75)); vb(147, 109, 118, 3, 1); vb(148, 112, 116, 2, .35);
vb(155, 123, 88, 40, .95); vb(157, 125, 84, 36, .1); vb(247, 126, 12, 46, .9); vb(249, 128, 8, 44, .2); vb(150, 163, 97, 9, (x, y) => y === 163 ? .9 : (x % 12 === 0 ? .25 : .5));
for (const x of [160, 186, 212, 238, 254]) vb(x, 88, 1, 21, .5);
vb(156, 107, 102, 1, .6);
// C, the stone office block
vb(290, 34, 94, 138, (x, y) => (y % 11 === 0 ? .4 : (x + (y / 11 | 0) * 9) % 19 === 0 ? .45 : .66 + hash((x / 19 | 0) + (y / 11 | 0) * 31) * .12));
vb(287, 30, 97, 4, 1); vb(289, 34, 95, 2, .35);
for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { const x = 296 + i * 18, y = 43 + j * 20; vb(x - 1, y + 13, 12, 1, 1); vb(x - 1, y - 1, 12, 1, .35); frontWins.push([x, y, 10, 13]); }
vb(290, 144, 94, 3, 1); vb(296, 150, 34, 22, (x, y) => y % 3 ? .55 : .25); vb(340, 150, 40, 22, .2); vb(340, 150, 40, 1, .9); vb(358, 150, 1, 22, .8);
// pavement
vb(0, 172, W, 6, (x, y) => y === 172 ? .95 : y === 177 ? .3 : x % 24 === 0 ? .4 : .72);
const LAMPS = [[118, 130], [274, 130]];
for (const [lx, ly] of LAMPS) { vb(lx, ly + 1, 2, 46, .5); vb(lx - 1, 168, 4, 8, .6); vb(lx - 4, ly - 3, 10, 2, .9); vb(lx - 1, ly - 5, 4, 2, .7); }
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const v = val[y * W + x]; if (v < 0) continue;
  let warm = 0;
  for (const [lx, ly] of LAMPS) { const dx = x - lx, dy = (y - ly) * (y < ly ? 1.9 : .72); warm += 1.05 / (1 + (dx * dx + dy * dy) / 620); }
  { const dx = Math.max(0, Math.abs(x - 199) - 40), dy = Math.max(0, Math.abs(y - 150) - 14); warm += .55 / (1 + (dx * dx + dy * dy) / 420); }
  const a = v * warm * 5.6, b = v * (2.3 + (90 - y) * .009), d = bay(x, y) - .5;
  front.c[y * W + x] = a / (a + b) > .55 + d * .3 ? 7 + clamp(Math.round(a + d * .9), 0, 5) : clamp(Math.round(b + d * .9), 0, 5);
}
for (const [x, y, w, h] of frontWins) { win(front, x, y, w, h, 0, 12); for (let i = x; i < x + w; i++) { const k = (y + (h >> 1)) * W + i; front.c[k] = 2; front.w[k] = -1; } for (let i = 0; i < 4; i++) put(front, x + 2 + i, y + 5 - i, 2); }

// ---- people
const SPR = {
  cat: ['.........#.#','#........###','#........###','.#..#######.','..#########.','...########.','...#.#..#.#.'],
};
export const PLAYERS = { bass: 168, drums: 188, vibes: 210, horn: 228 };
const GLYPH = { N: ['1001','1101','1111','1011','1001','1001'], I: ['1','1','1','1','1','1'], G: ['0111','1000','1011','1001','1001','0111'], H: ['1001','1001','1111','1001','1001','1001'], T: ['11111','00100','00100','00100','00100','00100'], S: ['0111','1000','0110','0001','0001','1110'], F: ['1111','1000','1110','1000','1000','1000'] };

const buf = new Uint8Array(W * H), sway = new Int16Array(H);
const P = (x, y, c) => { x = x | 0; y = y | 0; if (y < 0 || y >= H) return; x += sway[y]; if (x >= 0 && x < W) buf[y * W + x] = c; };
const R = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c); };

const disc = (x, y, rx, ry, c) => { for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) if ((i / (rx + .35)) ** 2 + (j / (ry + .35)) ** 2 <= 1) P(x + i, y + j, c); };
const limb = (x0, y0, x1, y1, w, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) R(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, w, c); };
function player(name, x, h, t) {
  const k = 7, on = h > .3, g = on ? 13 : 12, b = h > .5 ? 1 : 0, F = 157; // feet
  const man = (hx, top, lean = 0) => { disc(hx + lean, top + 4 + b, 2, 3, k); R(hx + lean - 4, top + 2 + b, 9, 1, k); R(hx + lean - 2, top - 1 + b, 5, 3, k); R(hx - 3, top + 8 + b, 7, 10, k); R(hx - 4, top + 9 + b, 9, 4, k); P(hx + lean + 1, top + 2 + b, 10); };
  if (name === 'bass') {
    man(x - 3, 130); R(x - 6, 147, 3, 11, k); R(x - 2, 147, 3, 11, k);
    disc(x + 4, 146, 3, 3, 10); disc(x + 4, 152, 4, 4, 10); R(x + 1, 148, 1, 2, 11); disc(x + 4, 152, 2, 2, 9); limb(x + 4, 129, x + 4, 150, 1, k); R(x + 3, 127, 3, 3, k); P(x + 4, 157, k);
    if (on) for (let y = 131; y < 152; y++) P(x + 4 + Math.round(Math.sin(y * .8 + t * 40) * h), y, 13);
    limb(x, 140, x + 3, 134, 2, k); limb(x - 1, 142, x + 3, 146 + b, 2, k);
  } else if (name === 'drums') {
    man(x, 133); disc(x + 1, 153, 4, 4, 8); disc(x + 1, 153, 3, 3, on ? 13 : 11); R(x - 7, 149, 5, 4, 14); R(x + 5, 148, 5, 5, 14); R(x - 7, 149, 5, 1, g); R(x + 5, 148, 5, 1, g);
    const w = b ? 1 : 0; R(x - 10, 141 + w, 6, 1, g); limb(x - 8, 142, x - 8, 157, 1, k); R(x + 6, 139 - w, 7, 1, g); limb(x + 9, 140, x + 10, 157, 1, k);
    limb(x - 3, 143, x - 7, 146 - b * 2, 2, k); limb(x + 3, 143, x + 7, 145 - (1 - b) * 3, 2, k); limb(x + 8, 144 - (1 - b) * 3, x + 10, 140, 1, 13);
  } else if (name === 'vibes') {
    man(x, 130); for (let i = -9; i <= 8; i++) R(x + i, 147, 1, 3, i % 2 ? (on ? 13 : 12) : 8); R(x - 10, 150, 20, 1, k); for (let i = -8; i <= 7; i += 3) R(x + i, 151, 1, 3 + (i + 9) / 5 | 0, 10); limb(x - 8, 150, x - 9, 157, 1, k); limb(x + 7, 150, x + 8, 157, 1, k);
    const s = Math.sin(t * 5) * 2 | 0; limb(x - 4, 140, x - 6 + s, 144, 2, k); limb(x + 3, 140, x + 5 + s, 144, 2, k); P(x - 7 + s, 145 + b, 14); P(x + 8 + s, 145 + (1 - b), 14);
  } else {
    man(x + 3, 130, -1); R(x, 147, 3, 11, k); R(x + 4, 147, 3, 11, k); const u = b ? -1 : 0;
    limb(x - 1, 136 + u, x - 8, 138 + u, 1, 13); R(x - 9, 136 + u, 1, 5, 13); R(x - 10, 135 + u, 1, 7, g); R(x - 5, 137 + u, 3, 3, k); limb(x + 1, 140, x - 4, 139 + u, 2, k);
  }
}

const BRUSH = { P, R, disc, limb, bay, hash };
/** n: {rain 0-1, wind 0-1, quake 0-1, kp 0-9, fog 0-1, cloud 0-1, level 1-5, moon 0-1, hour, minute, man: watchman(), find: id, seenIt}, t seconds, hits {player: 0-1} */
export function render(n, t, hits = {}) {
  const q = n.quake * (0.55 + .45 * Math.sin(t * 1.1));
  for (let y = 0; y < H; y++) sway[y] = 0;
  const aur = clamp((n.kp - 3.5) / 4.5);
  // sky
  for (let y = 0; y < ST; y++) for (let x = 0; x < W; x++) {
    const g = y / 72 + n.cloud * .35 * (Math.sin(x * .021 + y * .06 + t * .03) + Math.sin(x * .05 - y * .09)) * .5;
    buf[y * W + x] = clamp(Math.floor(g * 1.1 + bay(x, y)), 0, 2);
  }
  if (n.cloud < .7) for (let i = 0; i < 90; i++) { const x = hash(i) * W | 0, y = hash(i + 200) * 80 | 0; if (hash(i + 9) > n.cloud) buf[y * W + x] = hash(i + (t * 2 | 0) * 3) < .06 ? 6 : i % 5 ? 3 : 5; }
  if (n.cloud < .85) { // the real moon phase
    const mx = 252, my = 30, r = 12, k = Math.cos(n.moon * 2 * Math.PI);
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { if (x * x + y * y > r * r) continue; const e = Math.sqrt(r * r - y * y) * k; const lit = n.moon < .5 ? x > e : x < -e; const crater = (x + 4) ** 2 + (y + 3) ** 2 < 10 || (x - 4) ** 2 + (y - 5) ** 2 < 7; buf[(my + y) * W + mx + x] = lit ? (crater && bay(x + 16, y + 16) < .6 ? 5 : 6) : 2; }
  }
  if (aur > 0) for (let x = 0; x < W; x++) for (let b = 0; b < 3; b++) {
    const base = 40 + b * 15 + 11 * Math.sin(x * .019 + b * 2 + t * .16) + 5 * Math.sin(x * .061 - t * .27 + b), len = (26 + 16 * Math.sin(x * .11 + b * 3 + t * .4)) * (.5 + aur * .7), ray = .55 + .45 * Math.sin(x * .43 + b * 5 + Math.sin(t * .5 + x * .05) * 2);
    for (let y = Math.max(0, base - len | 0); y < base + 12; y++) { const f = y < base ? 1 - (base - y) / len : 1 - (y - base) / 12, s = f * ray * aur * 1.35; if (bay(x, y) < s) buf[y * W + x] = y < base && f > .8 && s > .62 && bay(x + 2, y + 1) < (f - .8) * 5 ? 18 : f > .5 && y < base ? 17 : 16; }
  }
  const find = FINDS.find(f => f.id === n.find);
  find?.sky?.(BRUSH, t, n);
  const frac = [.05, .05, .13, .28, .52, .82][n.level];
  const comp = (L, amt) => {
    for (let y = 0; y < ST; y++) {
      const dx = Math.round(Math.sin(t * 21 + y * .035) * q * amt * (1 - y / ST)), row = y * W;
      sway[y] = dx;
      for (let x = 0; x < W; x++) {
        const s = clamp(x - dx, 0, W - 1), k = row + s; let c = L.c[k]; if (c === 255) continue;
        const id = L.w[k];
        if (id >= 0) { const w = wins[id]; const lit = w.r < frac && !(q > .2 && hash(id + (t * 6 | 0)) < q * .5); if (lit) c = w.pane < .3 && bay(x, y) < .5 ? w.on - 1 : w.on; }
        buf[row + x] = c;
      }
    }
  };
  const fogAt = d => { if (n.fog <= 0) return; for (let y = 20; y < ST; y++) for (let x = 0; x < W; x++) { const m = d * n.fog * (.35 + y / 190) * (.8 + .35 * Math.sin(x * .02 + y * .05 + t * .12 + d * 7)); if (bay(x + (t * 2 | 0), y) < m) buf[y * W + x] = m > .75 && bay(x + 1, y + 2) < .45 ? 4 : 3; } };
  comp(far, 6); fogAt(.75); comp(mid, 9);
  // the last train
  { const span = 620, tx = (t * 46 % span) - 200; if (tx < W) { for (let car = 0; car < 4; car++) { const cx = tx + car * 45 | 0; R(cx, EL - 13, 43, 12, 1); R(cx + 1, EL - 14, 41, 1, 4); R(cx, EL - 4, 43, 1, 3); for (let w = 0; w < 6; w++) { R(cx + 3 + w * 7, EL - 11, 4, 5, find?.id !== 'train' ? 12 : car === 1 && w === 3 ? 13 : 0); if (find?.id === 'train' ? car === 1 && w === 3 : hash(car * 9 + w) < .4) R(cx + 4 + w * 7, EL - 9, 2, 3, 8); } } P(tx + 178, EL - 5, 13); P(tx + 179, EL - 5, 13); } }
  fogAt(.7); comp(front, 11);
  // band in the window
  for (let y = 126; y < 161; y++) for (let x = 158; x < 240; x++) { const g = 3.6 + 1.6 * (1 - Math.abs(x - 199) / 60) - (y - 126) * .035; P(x, y, 7 + clamp(Math.floor(g + bay(x, y) - .3), 1, 5)); }
  for (let x = 158; x < 240; x += 1) { const f = Math.min(x - 158, 239 - x); if (f < 7) R(x, 126, 1, 35 - (f > 4 ? 14 : 0), x % 3 ? 15 : 14); }
  R(158, 157, 82, 4, 8);
  for (const name in PLAYERS) player(name, PLAYERS[name], hits[name] ?? 0, t);
  // roof sign, one letter always failing
  let sx = 160; for (const [i, ch] of [...'NIGHT SHIFT'].entries()) { if (ch === ' ') { sx += 7; continue; } const g = GLYPH[ch], bad = i === 3 && hash(t * 7 | 0) < .5, blackout = q > .5 && hash((t * 9 | 0) + i) < .5; g.forEach((r, j) => [...r].forEach((b, k) => { if (b === '1') R(sx + k * 2, 93 + j * 2, 2, 2, bad || blackout ? 15 : 14); })); sx += g[0].length * 2 + 2; }
  for (const [lx, ly] of LAMPS) { R(lx - 3, ly - 1, 8, 2, 13); R(lx - 2, ly + 1, 6, 1, 12); const m = Math.max(n.fog * .75, n.rain * .3); if (m > 0) for (let y = -26; y < 44; y++) for (let x = -30; x < 32; x++) { const cone = y > 0 && Math.abs(x) < 4 + y * .55 ? .5 : 0, halo = clamp(1 - Math.hypot(x, y) / 27); if (bay(x + lx, y + ly) < (cone + halo) * m) P(lx + x, ly + y, halo > .6 ? 12 : halo > .3 ? 11 : 10); } }
  // street clock, on the local time of the city it borrows
  { const cx = 286, cy = 116; for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const d = x * x + y * y; if (d < 72) P(cx + x, cy + y, d > 50 ? 0 : 12); } const hand = (a, l, c) => { for (let i = 0; i <= l; i++) P(Math.round(cx + Math.sin(a) * i), Math.round(cy - Math.cos(a) * i), c); }; const [hh, mm] = find?.id === 'clock' ? [4, 44] : [n.hour, n.minute]; hand((hh % 12 + mm / 60) / 12 * 6.283, 4, 7); hand(mm / 60 * 6.283, 6, 7); }
  // cat on the club roof, watchman on the pavement, steam
  SPR.cat.forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') P(146 + i, 102 + j, 0); })); if (hash(t * .7 | 0) > .2) { P(155, 103, 12); P(157, 103, 12); }
  find?.street?.(BRUSH, t, n);
  { const M = n.man ?? { x: (60 + t * 7) % 380, dir: 1 }, dir = M.dir, wx = M.x | 0, st = M.stop ? 0 : (t * 3 | 0) & 1, up = M.stop ? 6 : 0; const y = 175;
    R(wx - 3, y - 15, 7, 11, 8); R(wx + (dir > 0 ? 2 : -3), y - 14, 2, 9, 10); R(wx - 2, y - 19, 4, 4, 11); R(wx - 4, y - 19, 9, 1, 9); R(wx - 2, y - 22, 5, 3, 9); P(wx, y - 20, 12); R(wx - 2 - st, y - 4, 2, 5, 9); R(wx + 1 + st, y - 4, 2, 5, 8);
    if (n.rain > .08) { for (let i = -9; i <= 9; i++) R(wx + i, y - 28 + (i * i / 14 | 0), 1, 3, i % 5 ? 14 : 15); R(wx + 3 * dir, y - 27, 1, 14, 3); }
    const lx = wx + 5 * dir; if (up) R(Math.min(lx, wx + dir), y - 13, 5, 2, 9); R(lx - 1, y - 9 - up, 3, 4, 13); P(lx, y - 10 - up, 0); const g = up ? 13 : 9; for (let a = -g; a <= g; a++) for (let b = -g; b <= g; b++) if (bay(lx + a + 40, y + b) < .42 - Math.hypot(a, b) / (g * 2.4)) P(lx + a, y - 7 - up + b, 11); }
  for (let i = 0; i < 46; i++) { const a = (hash(i) + t * .16) % 1, x = 136 + (hash(i + 5) - .5) * (4 + a * 16) + a * a * (8 + n.wind * 60) + Math.sin(a * 9 + i) * 2, y = 177 - a * 50; if (hash(i + 3) > a * .8) R(x, y, 2, 1, a < .4 ? 5 : 4); }
  if (n.wind > .35) for (let i = 0; i < 5; i++) { const x = (hash(i + 70) * 500 + t * (60 + n.wind * 110) + 20 * Math.sin(t * 2 + i)) % 440 - 20, y = 164 - Math.abs(Math.sin(t * 2.3 + i * 2)) * 44 - i * 5, f = (t * 8 + i | 0) & 1; R(x, y, f ? 5 : 3, f ? 2 : 4, 6); P(x + 1, y + 1, 4); }
  fogAt(.28);
  // the road is a bad mirror
  const wet = clamp(.35 + n.rain * 1.2); for (let y = ST; y < H; y++) sway[y] = 0;
  for (let y = ST; y < H; y++) { const d = y - ST, sy = clamp(ST - 3 - d * 2.7 | 0, 0, ST - 1), amp = (.6 + d * .07) * (.6 + n.rain + n.wind * .6);
    for (let x = 0; x < W; x++) { const sx = clamp(Math.round(x + Math.sin(d * 1.3 + t * 2.2 + x * .03) * amp), 0, W - 1), c = buf[sy * W + sx]; buf[y * W + x] = bay(x + (d >> 1), y) < wet ? DIM[c] : d < 2 ? 0 : hash((x >> 1) + y * 401) < .16 ? 2 : 1; } }
  for (let x = 0; x < W; x++) if (((x + 6) / 22 | 0) % 2) { P(x, 198, 4); if (bay(x, 1) < .6) P(x, 199, 3); }
  find?.road?.(BRUSH, t, n);
  // rain
  const drops = n.rain * 620 | 0, sl = n.wind * 1.1;
  for (let i = 0; i < drops; i++) { const near = hash(i) > .7, sp = near ? 330 : 230, y = (hash(i + 1000) * 240 + t * sp) % 240 - 12, x = ((hash(i + 2000) * 470 + y * sl + Math.floor((hash(i + 1000) * 240 + t * sp) / 240) * 97) % 470) - 40, len = near ? 7 : 4;
    for (let j = 0; j < len; j++) { const px = x + j * sl | 0, py = y + j | 0; if (px < 0 || px >= W || py < 0 || py >= H) continue; let c = near ? 5 : 4; for (const [lx, ly] of LAMPS) if (Math.abs(px - lx) < 6 + (py - ly) * .5 && py > ly) c = near ? 13 : 11; buf[py * W + px] = c; } }
  for (let i = 0; i < n.rain * 90; i++) { const k = (t * 5 + hash(i)) | 0, x = hash(i * 3 + k * 17) * W | 0, y = 174 + hash(i * 5 + k * 29) * 40 | 0, a = (t * 5 + hash(i)) % 1; if (a < .4) P(x, y, 6); else { P(x - 2, y, 4); P(x + 2, y, 4); } }
  return buf;
}
// count only the windows you can actually see
const seen = new Set(); for (let k = 0; k < W * ST; k++) { const L = front.c[k] < 255 ? front : mid.c[k] < 255 ? mid : far; if (L.w[k] >= 0) seen.add(L.w[k]); }
export const windowsAwake = level => [...seen].filter(i => wins[i].r < [.05, .05, .13, .28, .52, .82][level]).length;
export const windowsTotal = seen.size;

const rgb = Object.fromEntries(Object.entries(PALETTES).map(([k, p]) => [k, p.map(h => { const v = parseInt(h.slice(1), 16); return 0xff000000 | (v & 255) << 16 | (v >> 8 & 255) << 8 | v >> 16; })]));
export function blit(cv, b, pal, x0 = 0, y0 = 0) {
  const g = cv._g ??= cv.getContext('2d'), im = cv._im ??= g.createImageData(cv.width, cv.height), o = cv._o ??= new Uint32Array(im.data.buffer), p = rgb[pal];
  for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) o[y * cv.width + x] = p[b[(y + y0) * W + x + x0]];
  g.putImageData(im, 0, 0);
}
