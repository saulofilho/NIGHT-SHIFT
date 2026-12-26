// node tools/shot.mjs out.ppm night [t] [find] [scale]: a still, without a browser
// node tools/shot.mjs - night t find scale frames fps: raw rgb24 frames to stdout, for ffmpeg
import { writeFileSync, writeSync } from 'node:fs';
import { render, PALETTES, W, H } from '../js/scene.js';
import { NIGHTS } from '../js/nights.js';
import { FINDS, watchman } from '../js/finds.js';
const [out, night = 'rain', t = '9', find = '', scale = '4', frames = '1', fps = '15'] = process.argv.slice(2), S = +scale;
const pal = PALETTES.sodium.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
for (let f = 0; f < +frames; f++) {
  const T = +t + f / +fps, spot = FINDS.find(x => x.id === find)?.x ?? 200, n = NIGHTS[night], man = watchman(T, spot, spot - 60), k = T * 2;
  const hits = { bass: Math.max(0, 1 - (k % 2) * .8), drums: Math.max(0, 1 - ((k + 1) % 2) * 1.2), vibes: Math.max(0, 1 - ((k + 3) % 8) * .5), horn: k % 16 > 10 ? .8 : 0 };
  const b = render({ ...n, find, man, seenIt: man.found }, T, hits), o = Buffer.alloc(W * H * S * S * 3);
  for (let y = 0; y < H * S; y++) for (let x = 0; x < W * S; x++) { const c = pal[b[(y / S | 0) * W + (x / S | 0)]], i = (y * W * S + x) * 3; o[i] = c[0]; o[i + 1] = c[1]; o[i + 2] = c[2]; }
  if (out === '-') { let p = 0; while (p < o.length) try { p += writeSync(1, o, p); } catch (e) { if (e.code !== 'EAGAIN') throw e; } } else writeFileSync(out, Buffer.concat([Buffer.from(`P6 ${W * S} ${H * S} 255\n`), o]));
}
