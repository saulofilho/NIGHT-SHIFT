const base = { rain: 0, wind: .1, quake: 0, kp: 1, fog: 0, cloud: .2, level: 1, moon: .42, hour: 2, minute: 10 };
export const NAMES = { quiet: 'Quiet', rain: 'Rain', tremor: 'Tremor', aurora: 'Solar storm', fog: 'Fog' };
export const NIGHTS = {
  quiet: base,
  rain: { ...base, rain: .8, wind: .45, cloud: 1, level: 3 },
  tremor: { ...base, quake: 1, level: 5 },
  aurora: { ...base, kp: 8, cloud: 0, level: 4, moon: .06 },
  fog: { ...base, fog: 1, cloud: .6, wind: 0, level: 2 },
};
