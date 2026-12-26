// How strange is tonight? Every signal is compared with its own past, never with a fixed limit.
// A value above the 1st step is worth level 2, above the 2nd level 3, and so on.
// Five signals at 90 % each leave about 0.9^5 = 59 % of nights at level 1: most nights are quiet.
export const STEPS = [.9, .97, .993, .999];
const FLOOR = { rain: .2, wind: 15, fog: 5000, kp: 4, quake: 5.5 }; // below this nobody would notice, however rare
/** level 1-5 of one signal; for fog low is strange */
export function rank(kind, v, steps) {
  if (v == null || !steps) return 1;
  const low = kind === 'fog'; if (low ? v > FLOOR.fog : v < FLOOR[kind]) return 1;
  let l = 1; steps.forEach((s, i) => { if (low ? v < s : v > s) l = i + 2; }); return l;
}
export const RARITY = ['', 'normal here', '1 hour in 10', '1 hour in 30', '1 hour in 140', '1 hour in 1000'];
