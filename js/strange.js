// How strange is tonight? Every signal but fog is compared with its own past.
// A value above the 1st step is worth level 2, above the 2nd level 3, and so on.
// Fog is the exception: the weather model behind the visibility changed over the years, so its past is not comparable.
// It uses the usual definitions instead: mist below 2 km, fog below 1 km, thick fog below 200 m.
export const STEPS = [.9, .97, .993, .999];
const FLOOR = { rain: .2, wind: 15, kp: 4, quake: 5.5 }; // below this nobody would notice, however rare
/** level 1-5 of one signal */
export function rank(kind, v, steps) {
  if (v == null) return 1;
  if (kind === 'fog') return 1 + FOG.filter(m => v < m).length;
  if (!steps || v < FLOOR[kind]) return 1;
  let l = 1; steps.forEach((s, i) => { if (v > s) l = i + 2; }); return l;
}
export const FOG = [2000, 1000, 200];
export const FOG_WORDS = ['', 'clear enough', 'mist', 'fog', 'thick fog'];
export const RARITY = ['', 'normal here', '1 hour in 10', '1 hour in 30', '1 hour in 140', '1 hour in 1000'];
