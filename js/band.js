// Four players. Each one listens to one signal: rain = drums, earthquakes = bass, solar storm = vibes, wind = trumpet.
const mtof = m => 440 * 2 ** ((m - 69) / 12), R = (a, b) => a + Math.random() * (b - a);
// [bass root, chord tones] : calm at the top, worried at the bottom
const CALM = [[38, [65, 69, 72, 76]], [43, [65, 69, 71, 76]], [36, [64, 67, 71, 74]], [45, [61, 67, 70, 76]]];
const WORRY = [[38, [65, 68, 71, 76]], [39, [64, 67, 70, 73]], [37, [64, 68, 71, 74]], [44, [63, 66, 69, 72]]];
export class Band {
  constructor() { this.hits = { bass: 0, drums: 0, vibes: 0, horn: 0 }; this.q = []; }
  start() {
    const a = this.a = new AudioContext(); this.out = a.createDynamicsCompressor(); this.out.threshold.value = -16; const m = this.master = a.createGain(); m.gain.value = .8; m.connect(this.out).connect(a.destination);
    const len = a.sampleRate * 2.2, ir = a.createBuffer(2, len, a.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < len; i++) { l += (Math.random() * 2 - 1 - l) * .35; d[i] = l * Math.exp(-i / a.sampleRate * 3.2); } }
    this.rev = a.createConvolver(); this.rev.buffer = ir; const rg = a.createGain(); rg.gain.value = .5; this.rev.connect(rg).connect(m);
    this.noise = a.createBuffer(1, a.sampleRate * 3, a.sampleRate); const n = this.noise.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
    this.rain = this.bed('highpass', 1400); this.air = this.bed('bandpass', 380); this.rumble = this.bed('lowpass', 55);
    this.step = 0; this.next = a.currentTime + .12; this.timer = setInterval(() => this.tick(), 40);
  }
  stop() { clearInterval(this.timer); this.a?.close(); this.a = null; this.q = []; }
  bed(type, f) { const s = this.a.createBufferSource(); s.buffer = this.noise; s.loop = true; const fl = this.a.createBiquadFilter(); fl.type = type; fl.frequency.value = f; const g = this.a.createGain(); g.gain.value = 0; s.connect(fl).connect(g).connect(this.master); s.start(0, Math.random() * 2); return g.gain; }
  node(vol, pan = 0, wet = .3) { const g = this.a.createGain(); g.gain.value = vol; const p = this.a.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(this.master); const w = this.a.createGain(); w.gain.value = wet; p.connect(w).connect(this.rev); return g; }
  pluck(t, m, v) { // Karplus-Strong string, rendered fresh for every note
    const sr = this.a.sampleRate, f = mtof(m) * 2 ** (R(-6, 6) / 1200), N = sr / f, n = sr * 1.5 | 0, b = this.a.createBuffer(1, n, sr), d = b.getChannelData(0), L = Math.floor(N - .5), fr = N - .5 - L, pos = L * R(.16, .24) | 0; let l = 0, ex = new Float32Array(L + 1);
    for (let i = 0; i <= L; i++) { l += (Math.random() * 2 - 1 - l) * (.1 + v * .3); ex[i] = l; }
    for (let i = 0; i < n; i++) { const e = i <= L ? ex[i] - (i > pos ? ex[i - pos] : 0) : 0, x = i > L + 1 ? .5 * ((d[i - L] * (1 - fr) + d[i - L - 1] * fr) + (d[i - L - 1] * (1 - fr) + d[i - L - 2] * fr)) : 0; d[i] = e + x * .9955; }
    const s = this.a.createBufferSource(); s.buffer = b; const lp = this.a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500 + v * 1300; const g = this.node(v * 2.6, -.15, .1); g.gain.setTargetAtTime(0, t + R(.7, 1), .12); s.connect(lp).connect(g); s.start(t);
  }
  brush(t, v, len, f, pan = .15) { const s = this.a.createBufferSource(); s.buffer = this.noise; const b = this.a.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = .7; b.frequency.setValueAtTime(f * R(.85, 1.15), t); b.frequency.linearRampToValueAtTime(f * R(1, 1.5), t + len); const g = this.node(0, pan, .15); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + len * .35); g.gain.setTargetAtTime(0, t + len * .4, len * .25); s.connect(b).connect(g); s.start(t, R(0, 2), len * 2 + .1); }
  vibe(t, m, v, bow) { const f = mtof(m), g = this.node(0, .3, .7); g.gain.setValueAtTime(0, t); if (bow) { g.gain.linearRampToValueAtTime(v, t + 1.3); g.gain.setTargetAtTime(0, t + 2.2, .8); } else { g.gain.linearRampToValueAtTime(v, t + .004); g.gain.setTargetAtTime(0, t + .02, 1); } const tr = this.a.createGain(); tr.gain.value = .8; const l = this.a.createOscillator(); l.frequency.value = R(4.6, 5.4); const la = this.a.createGain(); la.gain.value = .2; l.connect(la).connect(tr.gain); tr.connect(g); l.start(t); l.stop(t + 6); for (const [r, a] of [[1, 1], [3.98, bow ? .1 : .22 * v * 6], [9.6, bow ? .02 : .05]]) { const o = this.a.createOscillator(); o.frequency.value = f * r; const og = this.a.createGain(); og.gain.setValueAtTime(a, t); if (r > 1 && !bow) og.gain.setTargetAtTime(0, t, .16); o.connect(og).connect(tr); o.start(t); o.stop(t + 6); } }
  horn(t, m, v, len) { const o = this.a.createOscillator(); o.type = 'sawtooth'; const f = mtof(m); o.frequency.setValueAtTime(f * .965, t); o.frequency.setTargetAtTime(f, t, .04); const vb = this.a.createOscillator(), vg = this.a.createGain(); vb.frequency.value = R(4.7, 5.6); vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .009, t + len * .8); vb.connect(vg).connect(o.frequency); const a = this.a.createBiquadFilter(); a.type = 'bandpass'; a.frequency.value = R(1250, 1550); a.Q.value = 1.6; const b = this.a.createBiquadFilter(); b.type = 'lowpass'; b.frequency.setValueAtTime(900, t); b.frequency.linearRampToValueAtTime(1500 + v * 9000, t + .12); const g = this.node(0, -.35, .8); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .07); g.gain.setTargetAtTime(v * .7, t + .1, .3); g.gain.setTargetAtTime(0, t + len, .09); o.connect(a).connect(b).connect(g); for (const x of [o, vb]) { x.start(t); x.stop(t + len + .7); } }
  hit(who, t, v) { this.q.push([t, who, v]); }
  tick() {
    const a = this.a, n = this.n; if (!a || !n) return; const now = a.currentTime;
    this.rain.setTargetAtTime(n.rain * .075, now, .6); this.air.setTargetAtTime(n.wind * .16 * (1 + .5 * Math.sin(now * .7)), now, .5); this.rumble.setTargetAtTime((n.shake ?? n.quake) * .55, now, .4);
    const storm = Math.max(0, (n.kp - 3) / 6);
    if (now > this.next + 1) this.next = now + .1;
    while (this.next < now + .2) {
      const s = this.step++, beat = s >> 1, on = !(s & 1), bar = beat >> 2, b4 = beat & 3, spb = 60 / (58 + n.level * 6), t = this.next + (on ? 0 : spb * .13) + R(-.008, .012); this.next += spb / 2;
      const set = Math.random() * 5 < n.level - 1.5 ? WORRY : CALM; if (s % 8 === 0) this.ch = set[bar % 4]; const [root, tones] = this.ch;
      if (on && (b4 === 0 || (b4 === 2 && Math.random() < .75) || Math.random() < .12 + n.quake * .85)) { const v = R(.3, .4) + n.quake * .25, m = b4 === 0 ? root : root + [7, 3, 10, 12, -1][Math.random() * 5 | 0]; this.pluck(t + R(0, .012), m, v); this.hit('bass', t, .7 + n.quake * .3); }
      if (on) { this.brush(t, .035 + n.rain * .05, spb * .8, 3200); if (b4 & 1) { this.brush(t, .09 + n.rain * .08, .1, 2100); this.hit('drums', t, .9); } } if (Math.random() < n.rain * .8) { this.brush(t + spb * R(.1, .3), R(.02, .07), .05, 5200, .3); this.hit('drums', t, .6); }
      if ((on && b4 === 1 && Math.random() < .5) || Math.random() < storm * .35) { const bow = storm > .25 && Math.random() < .6, k = bow ? 2 : 1 + (Math.random() * 3 | 0); for (let i = 0; i < k; i++) this.vibe(t + i * R(.01, .05), tones[(i * 2 + (Math.random() * 2 | 0)) % 4] + (bow ? 12 : 0), R(.03, .055) + storm * .02, bow); this.hit('vibes', t, .9); }
      if (Math.random() < .035 + n.wind * .22 && now > (this.hornFree ?? 0)) { const len = R(.5, 1.6); this.horn(t, tones[Math.random() * 4 | 0] + (Math.random() < .3 ? 12 : 0), R(.12, .2) + n.wind * .08, len); this.hornFree = t + len + R(.1, .8); this.hit('horn', t, 1); this.hold = t + len; }
    }
  }
  frame(dt) { const now = this.a?.currentTime ?? 0; for (const k in this.hits) this.hits[k] = Math.max(0, this.hits[k] - dt * 3.2); this.q = this.q.filter(([t, w, v]) => t > now || (this.hits[w] = v, false)); if (this.a && now < (this.hold ?? 0)) this.hits.horn = Math.max(.6, this.hits.horn); return this.hits; }
}
