// What the watchman finds: one small thing per city per night, the same for everybody.
// x = where the watchman stops. when = only on nights like that. sky / street / road = where it is drawn.
export const FINDS = [
  { id: 'letter', x: 142, name: 'A letter', line: 'A letter with no stamp. The address on it is this corner.',
    street({ R, P, limb }) { R(147, 171, 9, 6, 6); limb(147, 171, 151, 174, 1, 4); limb(155, 171, 151, 174, 1, 4); P(154, 175, 14); } },
  { id: 'glove', x: 126, name: 'One red glove', line: 'One red glove, left on the lamp post. Somebody will come back for it.',
    street({ R }) { R(116, 148, 6, 5, 14); R(116, 145, 1, 3, 14); R(118, 144, 1, 4, 14); R(120, 145, 1, 3, 14); R(122, 148, 1, 2, 14); R(117, 153, 4, 2, 13); } },
  { id: 'chalk', x: 196, name: 'A hopscotch', line: 'A hopscotch, chalked on the pavement. It goes all the way to eleven.',
    street({ R }) { for (let i = 0; i < 11; i++) { const x = 176 + i * 7; R(x, 173, 6, 1, 6); R(x, 176, 6, 1, 6); R(x, 173, 1, 4, 6); if (i % 3 === 1) R(x + 3, 174, 1, 2, 13); } } },
  { id: 'case', x: 236, name: 'A trumpet case', line: 'A trumpet case by the club door. The trumpet is already on stage.',
    street({ R, P }) { R(241, 168, 14, 8, 7); R(241, 168, 14, 1, 11); R(246, 166, 4, 1, 11); R(246, 166, 1, 2, 11); R(249, 166, 1, 2, 11); P(244, 171, 12); P(251, 171, 12); } },
  { id: 'balloon', x: 266, name: 'A balloon', line: 'A balloon tied to the lamp. There is nobody else on the street.',
    street({ P, disc }, t, n) { const s = Math.sin(t * .9) * (2 + n.wind * 8) + n.wind * 9; for (let i = 0; i < 26; i++) P(275 + s * i / 26, 128 - i, 5); disc(Math.round(275 + s), 95, 6, 7, 14); disc(Math.round(273 + s), 92, 1, 2, 13); } },
  { id: 'dog', x: 212, name: 'A dog', line: 'A dog. It keeps the watchman company as far as the lamp.',
    street({ R, P }, t, n) { const m = n.man, d = m.dir, x = (m.x - 17 * d) | 0, s = !m.stop && (t * 6 | 0) & 1 ? 1 : 0, y = 176, w = (t * 8 | 0) & 1; R(x - 5, y - 6, 10, 4, 12); R(x + (d > 0 ? 4 : -7), y - 10, 4, 5, 12); P(x + (d > 0 ? 8 : -8), y - 8, 12); P(x + (d > 0 ? 6 : -6), y - 9, 7); R(x + (d > 0 ? 3 : -4), y - 10, 2, 3, 10); R(x - 5 + s, y - 2, 2, 3, 11); R(x + 3 - s, y - 2, 2, 3, 11); R(x - (d > 0 ? 7 : -5), y - 8 - w, 2, 2, 12); R(x + (d > 0 ? 2 : -4), y - 6, 2, 1, 14); } },
  { id: 'window', x: 306, name: 'The dark window', line: 'That window on the right. In all these years it was never lit.',
    street({ R, disc }, t, n) { R(314, 63, 10, 13, n.seenIt ? 14 : 0); if (n.seenIt) { disc(319, 69, 1, 2, 7); R(316, 72, 7, 4, 7); } else R(314, 69, 10, 1, 2); } },
  { id: 'dancers', x: 84, name: 'Two dancers', line: 'Two people dancing on the tenement roof. They can hear the band from up there.',
    street({ R, disc }, t) { const s = Math.round(Math.sin(t * 1.3) * 5), k = Math.sin(t * 2.6) > 0 ? 1 : 0, x = 70 + s; disc(x - 2, 34 + k, 1, 2, 6); R(x - 3, 37 + k, 3, 6, 5); R(x - 3, 43, 1, 5, 5); R(x - 1, 43, 1, 5, 5); disc(x + 3, 36 - k, 1, 2, 12); R(x + 2, 38, 3, 4, 14); R(x + 1, 42, 5, 4, 14); R(x + 2, 46, 1, 2, 12); R(x + 4, 46, 1, 2, 12); R(x, 38, 2, 1, 6); } },
  { id: 'kittens', x: 164, name: 'Three kittens', line: 'Three kittens under the club window. The cat on the roof pretends not to know them.',
    street({ R, P }, t) { [174, 184, 192].forEach((x, i) => { const b = Math.sin(t * 1.7 + i * 2) > .8 ? 1 : 0, c = [13, 5, 7][i]; R(x, 171, 5, 5, c); R(x - 2, 168 - b, 5, 4, c); P(x - 2, 167 - b, c); P(x + 2, 167 - b, c); P(x - 1, 169 - b, i === 2 ? 13 : 7); P(x + 1, 169 - b, i === 2 ? 13 : 7); R(x + 5, 170 - b, 1, 4, c); }); } },
  { id: 'clock', x: 282, name: 'The stopped clock', line: 'The street clock has stopped at 4:44. The band has not noticed.' },
  { id: 'train', x: 170, name: 'The dark train', line: 'The trains are running with the lights off. One passenger, reading.' },
  { id: 'star', x: 226, name: 'A shooting star', line: 'A shooting star behind the tower. The wish written here has been crossed out.', when: n => n.cloud < .5,
    sky({ P }, t) { const a = (t % 9) / 1.1; if (a < 1) for (let i = 0; i < 26; i++) P(140 + a * 90 - i * 1.6, 6 + a * 34 - i * .6, i < 4 ? 6 : i < 12 ? 5 : 3); } },
  { id: 'boat', x: 150, name: 'A paper boat', line: "A paper boat in the gutter, folded from today's newspaper.", when: n => n.rain > .1,
    road({ R, P }, t) { const x = (120 + t * 3) % 260 + 40, y = 183 + (Math.sin(t * 3) > 0 ? 1 : 0); R(x - 6, y, 13, 1, 6); R(x - 5, y + 1, 11, 1, 6); R(x - 4, y + 2, 9, 1, 5); for (let i = 0; i < 5; i++) R(x - i, y - 5 + i, i * 2 + 1, 1, i % 2 ? 5 : 6); P(x, y - 6, 6); } },
  { id: 'umbrella', x: 288, name: 'An umbrella', line: 'An open umbrella, and nobody under it.', when: n => n.rain > .1,
    street({ R, limb }) { for (let i = -10; i <= 10; i++) { const h = i * i / 11 | 0; R(306 + i, 164 + h, 1, 12 - h, i % 5 === 0 ? 11 : 12); } limb(306, 175, 317, 172, 1, 6); } },
  { id: 'lantern', x: 200, name: 'The other lantern', line: 'Another lantern in the fog. It stops when this one stops.', when: n => n.fog > .3,
    road({ disc, P, bay }, t, n) { const x = 440 - n.man.x | 0; for (let a = -10; a <= 10; a++) for (let b = -10; b <= 10; b++) if (bay(x + a + 400, 160 + b) < .7 - Math.hypot(a, b) / 15) P(x + a, 160 + b, 11); disc(x, 160, 1, 2, 13); } },
  { id: 'birds', x: 184, name: 'Morning birds', line: 'The birds are singing at two in the morning. They think that is the dawn.', when: n => n.kp >= 5.5,
    street({ R, P }, t) { for (let i = 0; i < 9; i++) { const x = 108 + i * 17 + (i % 3) * 3, h = Math.sin(t * 5 + i * 4) > .7 ? 1 : 0; R(x, 80 - h, 4, 2, 5); R(x + (i & 1 ? 3 : -1), 79 - h, 2, 2, 6); P(x + 1, 82, 5); if (h) P(x + (i & 1 ? 5 : -2), 77, 6); } } },
  { id: 'cup', x: 250, name: 'A coffee cup', line: 'A coffee cup on the kerb, still full. There are rings in it.', when: n => n.quake > .08,
    street({ R, P }, t, n) { const s = Math.round(Math.sin(t * 24) * n.quake); R(258 + s, 170, 7, 6, 6); R(265 + s, 171, 2, 3, 6); R(259 + s, 170, 5, 1, 8); R(256, 176, 11, 1, 5); for (let i = 0; i < 3; i++) P(260 + i * 2 + Math.sin(t * 2 + i) * 1.5, 167 - (t * 4 + i * 2) % 6, 4); } },
];
const code = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0; };
/** Tonight's find. key = local date + city, so everyone who looks at the same night sees the same thing. */
export function findFor(key, n) {
  const special = FINDS.filter(f => f.when?.(n)), plain = FINDS.filter(f => !f.when), h = code(key);
  const pool = special.length && h % 10 < 6 ? special : plain;
  return pool[(h >>> 8) % pool.length];
}
/** Where the watchman is, t seconds into the visit: walks in, stops at the find, walks on, comes back. */
export function watchman(t, spot, start = 24) {
  const V = 8, HOLD = 9, t1 = (spot - start) / V;
  if (t < t1) return { x: start + t * V, dir: 1, stop: false, found: false };
  if (t < t1 + HOLD) return { x: spot, dir: 1, stop: true, found: t > t1 + .8 };
  const d = (spot + (t - t1 - HOLD) * V + 40) % 928; // 464 px each way, a little off both ends
  return d < 464 ? { x: d - 40, dir: 1, stop: false, found: true } : { x: 888 - d, dir: -1, stop: false, found: true };
}
