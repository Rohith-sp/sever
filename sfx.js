// Sound design. Each effect is several layers mixed, saturated and given a room, rendered once at load into a
// stereo buffer. In play it's a single buffer source, so a busy moment costs no more than a quiet one.
const SR = 32000, TAU = Math.PI * 2;
let seed = 9; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const bank = {};

function room(c, len, dark) { const n = len * SR | 0, b = c.createBuffer(2, n, SR); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let l = 0; for (let i = 0; i < n; i++) { const k = i / n, a = dark + (1 - dark) * .75 * (1 - k); l += ((R() * 2 - 1) - l) * a; d[i] = l * (1 - k) ** 2.6 * (i < 260 ? i / 260 : 1); }
  for (let e = 0; e < 7; e++) d[(.006 + R() * .06) * SR | 0] += (R() - .5) * 1.6; } return b; }
async function make(name, dur, wet, len, dark, fn, peak = .9) {
  const A = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new A(2, dur * SR | 0, SR), g = v => { const n = c.createGain(); n.gain.value = v; return n; };
  const mix = g(1), sat = c.createWaveShaper(), cv = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1; cv[i] = Math.tanh(x * 2.2) / Math.tanh(2.2); } sat.curve = cv; mix.connect(sat); sat.connect(c.destination);
  if (wet) { const v = c.createConvolver(); v.buffer = room(c, len, dark); const w = g(wet); sat.connect(v).connect(w).connect(c.destination); }
  const nb = c.createBuffer(1, SR * 2, SR), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = R() * 2 - 1;
  const env = (p, t, a, l, v) => { p.setValueAtTime(.0001, t); p.exponentialRampToValueAtTime(v, t + a); p.exponentialRampToValueAtTime(.0001, t + l); };
  const pan = p => { const n = c.createStereoPanner ? c.createStereoPanner() : g(1); if (n.pan) n.pan.value = p; n.connect(mix); return n; };
  const k = {
    tone(f, t, l, v, { type = 'sine', to = 0, a = .003, p = 0, fm = 0, fr = 1.41, lp = 0, lpTo = 0, q = 2, flat = 0 } = {}) { const o = c.createOscillator(), e = g(0); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + l * .85); if (fm) { const m = c.createOscillator(), d = g(0); m.frequency.value = f * fr; d.gain.setValueAtTime(f * fm, t); d.gain.exponentialRampToValueAtTime(1, t + l * .5); m.connect(d).connect(o.frequency); m.start(t); m.stop(t + l); } if (flat) { e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v, t + a); e.gain.setValueAtTime(v, t + l * .85); e.gain.linearRampToValueAtTime(0, t + l); } else env(e.gain, t, a, l, v); let n = o; if (lp) { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.Q.value = q; b.frequency.setValueAtTime(lp, t); if (lpTo) b.frequency.exponentialRampToValueAtTime(lpTo, t + l * .8); o.connect(b); n = b; } n.connect(e).connect(pan(p)); o.start(t); o.stop(t + l + .02); },
    air(t, l, v, type, f, { to = 0, q = .8, a = .003, p = 0 } = {}) { const s = c.createBufferSource(), b = c.createBiquadFilter(), e = g(0); s.buffer = nb; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + l); env(e.gain, t, a, l, v); s.connect(b).connect(e).connect(pan(p)); s.start(t, R()); s.stop(t + l + .02); },
    grains(t, l, n, v, lo, hi, len = .03) { for (let i = 0; i < n; i++) { const x = R() ** 1.8; k.air(t + x * l, len * (.4 + R()), v * (1 - x * .8) * (.4 + R()), 'bandpass', lo * (hi / lo) ** R(), { q: 9, p: R() * 1.6 - .8 }); } },
    voice(f, t, l, v, form, { to = 0, rough = 38, a = .06, p = 0, breath = .3 } = {}) { // a throat: buzzing source, growl, then resonances shaped like a mouth
      const o = c.createOscillator(), o2 = c.createOscillator(), am = c.createOscillator(), ag = g(.5), src = g(.5), e = g(0), n = c.createBufferSource(), ng = g(breath); o.type = o2.type = 'sawtooth'; for (const [q, d] of [[o, 1], [o2, .497]]) { q.frequency.setValueAtTime(f * d, t); q.frequency.linearRampToValueAtTime(f * d * 1.25, t + l * .25); q.frequency.exponentialRampToValueAtTime((to || f * .6) * d, t + l); q.connect(src); }
      am.frequency.setValueAtTime(rough, t); am.frequency.linearRampToValueAtTime(rough * .55, t + l); am.connect(ag).connect(src.gain); n.buffer = nb; n.loop = true; n.connect(ng).connect(src); env(e.gain, t, a, l, v); e.connect(pan(p));
      for (const [f0, f1, q, m] of form) { const b = c.createBiquadFilter(), bg = g(m); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + l * .8); src.connect(b).connect(bg).connect(e); }
      for (const q of [o, o2, am, n]) { q.start(t); q.stop(t + l + .02); } },
    metal(t, l, v, base, n = 9) { for (let i = 0; i < n; i++) { if (base * 1.03 * [1, 1.483, 1.932, 2.546, 2.63, 3.9, 4.41, 5.27, 6.83, 8.1][i % 10] > SR * .47) continue; const r = [1, 1.483, 1.932, 2.546, 2.63, 3.9, 4.41, 5.27, 6.83, 8.1][i % 10]; k.tone(base * r * (1 + R() * .02), t, l * (1.1 - i / n * .8), v / (1 + i * .35), { p: R() * 1.2 - .6 }); } },
  };
  fn(k); const b = await c.startRendering(); let pk = 0; for (let ch = 0; ch < 2; ch++) for (const x of b.getChannelData(ch)) if (x > pk) pk = x; else if (-x > pk) pk = -x; const m = peak / (pk || 1); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] *= m; } bank[name] = b;
}

export async function render() { // most needed first, yielding between each so the title screen stays smooth
  const jobs = [
    ['kick', .34, 0, 0, 0, k => { k.tone(210, 0, .3, 1, { to: 44, a: .001 }); k.tone(1900, 0, .012, .5, { to: 300, a: .0005 }); k.air(0, .012, .35, 'highpass', 4000, { a: .0005 }); }],
    ['clap', .5, .28, .35, .5, k => { for (const t of [0, .011, .023]) k.air(t, .03, .7, 'bandpass', 1500, { q: 1.3, a: .0006, p: t * 20 - .3 }); k.air(.03, .2, .75, 'bandpass', 1900, { to: 1100, q: .9 }); k.tone(190, 0, .11, .5, { to: 130 }); }],
    ['hat', .09, 0, 0, 0, k => { k.air(0, .045, .5, 'highpass', 9000, { a: .0006 }); k.metal(0, .03, .12, 5200, 5); }],
    ['open', .3, .1, .2, .7, k => { k.air(0, .22, .5, 'highpass', 8200, { a: .001 }); k.metal(0, .12, .1, 4700, 6); }],
    ['orb', 1.3, .4, 1.1, .75, k => { k.tone(880, 0, .55, .5, { fm: 1.7, fr: 2.76 }); k.tone(1760, .004, .8, .22, { p: -.5 }); k.tone(2637, .012, .5, .12, { p: .5 }); k.air(0, .02, .2, 'highpass', 6000, { a: .0005 }); }],
    ['cut', 3.1, .5, 2.4, .2, k => { k.air(0, .17, .5, 'bandpass', 500, { to: 7500, a: .15, q: 1.4 }); k.tone(70, 0, .17, .3, { type: 'sawtooth', to: 900, a: .15 });          // blade drawn
      k.metal(.1, 1.5, .3, 1870, 10); k.air(.1, .3, .35, 'highpass', 5500, { p: .3 });                                                                                 // the edge
      k.tone(150, .165, 1.5, 1.5, { to: 25, a: .002 }); k.tone(58, .17, .9, .8, { type: 'triangle', to: 30 }); k.air(.165, .7, 1.1, 'lowpass', 5200, { to: 90, a: .002 }); // the slam
      k.grains(.2, 1.3, 46, .55, 1400, 9000, .035); k.grains(.18, .8, 18, .8, 160, 700, .09); }],                                                                      // glass and masonry
    ['nova', 4.2, .6, 3, .14, k => { k.tone(190, 0, 2.6, 1.7, { to: 21, a: .002 }); k.tone(47, .01, 2.4, .9, { type: 'triangle', to: 26 }); k.air(0, 1.9, 1.3, 'lowpass', 9000, { to: 70, a: .002 }); k.air(.05, 1.4, .4, 'bandpass', 2600, { to: 300, p: -.6 }); k.air(.09, 1.6, .4, 'bandpass', 1900, { to: 220, p: .6 }); k.metal(.02, 2.2, .16, 620, 9); k.grains(.1, 2.4, 60, .5, 300, 6000, .05); }],
    ['hole', 4.4, .5, 2.6, .12, k => { k.tone(420, 0, 2.6, .8, { to: 24, a: .004 }); for (const d of [-.6, -.2, .2, .6]) k.tone(55 * (1 + d * .012), .1, 4, .34, { type: 'sawtooth', to: 38, a: 1.2, p: d }); k.air(0, 1.4, .7, 'lowpass', 8000, { to: 110 }); k.air(.4, 3.8, .4, 'bandpass', 180, { to: 2600, a: 3.4, q: 2 }); k.tone(110, .8, 3.4, .18, { to: 660, a: 3, fm: .8, fr: .5 }); }],
    ['hit', 1.4, .35, .9, .3, k => { k.tone(170, 0, .4, 1.4, { to: 34, a: .001 }); k.air(0, .26, 1.4, 'lowpass', 4200, { to: 160, a: .001 }); k.metal(0, .7, .4, 231, 10); k.metal(.02, .3, .25, 1130, 7); k.grains(.02, .5, 24, .7, 700, 5000, .025); }],
    ['die', 4, .6, 3, .14, k => { k.tone(150, 0, 1.6, 1.6, { to: 22, a: .001 }); k.air(0, 1.6, 1.5, 'lowpass', 7000, { to: 60, a: .001 }); k.metal(0, 1.6, .35, 173, 10); k.tone(330, .05, 2.6, .5, { type: 'sawtooth', to: 19, p: -.2 }); k.tone(334, .05, 2.7, .4, { type: 'sawtooth', to: 18, p: .2 }); k.grains(.1, 2.2, 60, .7, 250, 7000, .05); }],
    ['crush', .7, .25, .5, .35, k => { k.tone(120, 0, .2, .8, { to: 45 }); k.air(0, .16, .8, 'lowpass', 2600, { to: 200 }); k.grains(0, .35, 26, .8, 350, 4200, .03); }],
    ['slam', 1.1, .4, .9, .22, k => { k.tone(130, 0, .5, 1.4, { to: 31, a: .001 }); k.air(0, .09, .8, 'lowpass', 3000, { to: 300, a: .001 }); k.metal(.004, .55, .3, 318, 8); k.air(.05, .5, .18, 'highpass', 4500, { a: .05 }); }],
    ['pass', .62, .15, .4, .4, k => { k.air(0, .55, .8, 'bandpass', 1500, { to: 340, a: .2, q: 1.1 }); k.air(0, .5, .5, 'lowpass', 420, { to: 120, a: .2 }); k.tone(210, 0, .5, .25, { type: 'sawtooth', to: 105, a: .2 }); }, .7],
    ['full', 2, .5, 1.7, .5, k => { [220, 330, 440, 554, 660].forEach((f, i) => { k.tone(f, i * .055, 1.2, .3, { type: 'sawtooth', p: i * .3 - .6, a: .01 }); k.tone(f * 2, i * .055, 1.4, .25, { fm: .9, fr: 2 }); }); k.air(0, .6, .2, 'highpass', 3000, { a: .4 }); }],
    ['hunt', 2.6, .5, 2, .18, k => { for (const [f, p] of [[55, 0], [55.6, -.6], [82.4, .6], [110.5, -.3], [116.5, .4]]) k.tone(f, 0, 1.7, .55, { type: 'sawtooth', to: f * .97, a: .03, p }); k.tone(90, 0, 1, 1.1, { to: 27 }); k.air(0, .5, .5, 'lowpass', 1600, { to: 90 }); k.tone(1100, .1, 1, .1, { fm: 3, fr: 1.07, to: 700 }); }],
    ['tap', .12, 0, 0, 0, k => { k.tone(1500, 0, .05, .5, { to: 700, a: .0006 }); k.air(0, .02, .4, 'bandpass', 3200, { a: .0005 }); }, .5],
    ['no', .22, 0, 0, 0, k => { k.tone(150, 0, .16, .7, { type: 'square', to: 95 }); k.air(0, .04, .3, 'bandpass', 900); }, .5],
    // instruments for the soundtrack: one note each, repitched in play. A3 = 220 Hz unless the name is a bass (A1 = 55 Hz)
    ['saw7', 1.7, .12, .5, .7, k => { [-.21, -.13, -.06, 0, .07, .14, .2].forEach((d, i) => k.tone(220 * 2 ** (d / 12), 0, 1.65, .16, { type: 'sawtooth', flat: 1, p: (i - 3) / 3.4, lp: 9000, lpTo: 3800, q: .5 })); }, .8],
    ['stab', .8, .3, .6, .5, k => { for (const s of [0, 3, 7, 10, 12]) for (const d of [-.08, .08]) k.tone(220 * 2 ** ((s + d) / 12), 0, .5, .2, { type: 'sawtooth', lp: 7000, lpTo: 350, q: 3, p: d * 8 }); k.air(0, .03, .3, 'highpass', 4000); }],
    ['s808', 1.8, 0, 0, 0, k => { k.tone(55, 0, 1.7, 1.9, { a: .002 }); k.tone(190, 0, .09, .9, { to: 55, a: .001 }); }],
    ['bell', .6, .18, .5, .7, k => { k.tone(440, 0, .5, .8, { type: 'square', lp: 6000, q: 1 }); k.tone(660.7, 0, .42, .6, { type: 'square', lp: 7000, q: 1 }); k.tone(1760, 0, .03, .5, { type: 'square' }); }],
    ['reese', 1.5, 0, 0, 0, k => { for (const [d, p] of [[-.24, -.7], [0, 0], [.25, .7], [12.1, 0]]) k.tone(55 * 2 ** (d / 12), 0, 1.45, .5, { type: 'sawtooth', flat: 1, p, lp: 1300, lpTo: 420, q: 4 }); k.tone(55, 0, 1.45, .7, { flat: 1 }); }],
    ['gr1', .7, .06, .2, .7, k => { k.tone(55, 0, .65, 1.2, { type: 'sawtooth', flat: 1, fm: 9, fr: 2, lp: 3200, lpTo: 240, q: 9 }); k.tone(110, 0, .6, .8, { type: 'square', fm: 5, fr: 1.01, lp: 1800, lpTo: 500, q: 7, p: .4 }); k.tone(55, 0, .65, .8, { flat: 1 }); }],
    ['gr2', .7, .06, .2, .7, k => { k.tone(55, 0, .65, 1.2, { type: 'sawtooth', flat: 1, fm: 6, fr: 3.02, lp: 260, lpTo: 4200, q: 11 }); k.tone(111, 0, .6, .9, { type: 'sawtooth', fm: 11, fr: .5, lp: 500, lpTo: 2600, q: 8, p: -.4 }); k.tone(55, 0, .65, .8, { flat: 1 }); }],
    ['gab', .5, 0, 0, 0, k => { k.tone(320, 0, .46, 7, { to: 47, a: .001 }); k.tone(52, .03, .4, 3, { type: 'triangle' }); k.air(0, .02, 1.5, 'bandpass', 2500); }],
    ['sn', .45, .22, .3, .6, k => { k.tone(235, 0, .16, 1, { to: 165, a: .001 }); k.tone(350, 0, .08, .5, { to: 240 }); k.air(0, .22, 1.1, 'bandpass', 3300, { to: 1900, q: .5, a: .001 }); k.air(0, .07, .6, 'highpass', 6500); }],
    ['tna', .5, .12, .3, .6, k => { [[1, .8, .34], [2.01, .5, .24], [3.02, .3, .16], [4.05, .15, .1]].forEach(([r, v, l]) => k.tone(330 * r, 0, l, v, { a: .001 })); k.air(0, .012, .6, 'bandpass', 3800); }],
    ['tge', .7, .1, .3, .5, k => { k.tone(82, 0, .55, 1.3, { to: 128, a: .003 }); k.tone(170, 0, .08, .5, { to: 90 }); k.air(0, .02, .4, 'lowpass', 900); }],
    ['sitar', 1.5, .2, .8, .7, k => { for (let n = 1; n < 15; n++) k.tone(220 * n * (1 + n * n * .00012), .002 * n, 1.3 / (1 + n * .1), .55 / n ** .75, { p: Math.sin(n) * .5 }); k.air(0, .015, .5, 'bandpass', 3000); }],
    ['pad', 3.6, .5, 2, .35, k => { [-.1, .1, 11.94, 12.07].forEach((d, i) => k.tone(220 * 2 ** (d / 12), 0, 3.4, .3, { type: 'sawtooth', a: .7, flat: 1, lp: 700, lpTo: 1700, q: 1, p: i % 2 ? .6 : -.6 })); }, .8],
    ['harp', 1.1, .15, .6, .75, k => { for (let n = 1; n < 18; n++) k.tone(220 * n, 0, .95 / (1 + n * .06), .5 / n ** .55 * (n % 7 ? 1 : .2), { p: Math.cos(n) * .4, a: .001 }); k.tone(440.6, .002, .7, .35, { type: 'square', lp: 7000, a: .001 }); k.air(0, .008, .5, 'highpass', 3000); }],
    ['dholL', .6, .08, .3, .4, k => { k.tone(74, 0, .5, 1.7, { to: 62, a: .001 }); k.tone(210, 0, .06, .8, { to: 80 }); k.air(0, .05, .6, 'lowpass', 900); }],
    ['dholR', .3, .12, .25, .6, k => { k.tone(415, 0, .1, .9, { to: 380, a: .0006 }); k.tone(690, 0, .06, .5); k.air(0, .05, .9, 'bandpass', 3300, { a: .0006, q: 1.2 }); }],
    ['tumbi', .5, .2, .4, .75, k => { for (let n = 1; n < 12; n++) k.tone(440 * n * (1 + n * n * .0004), 0, .42 / (1 + n * .16), .5 / n ** .7, { a: .001 }); k.air(0, .01, .5, 'bandpass', 4200); }],
    ['crash', 2.2, .3, 1.6, .7, k => { k.air(0, 1.9, .8, 'highpass', 5200, { a: .001 }); k.metal(0, 1.4, .2, 2900, 9); }, .8],
    ['rise', 3.4, .2, 1, .6, k => { k.air(0, 3.3, .7, 'bandpass', 350, { to: 9000, a: 3.1, q: 1.5 }); k.tone(110, 0, 3.3, .35, { type: 'sawtooth', to: 880, a: 3, lp: 800, lpTo: 7000 }); }, .7],
    // the last stage
    ['roar', 2.9, .5, 2, .16, k => { k.voice(92, 0, 2.3, 3, [[420, 230, 4, 2], [880, 520, 5, 1.4], [2300, 1300, 5, .7]], { to: 38, rough: 31 }); k.voice(61, .05, 2.4, 2.4, [[260, 150, 3, 2], [700, 380, 5, 1]], { to: 30, rough: 19, p: -.4 }); k.tone(52, 0, 1.9, .9, { to: 26 }); }],
    ['roar2', 2.4, .5, 1.8, .2, k => { for (let i = 0; i < 9; i++) k.voice(70 + i * 5, i * .13, .2, 2.4, [[330 + i * 40, 280, 6, 2], [1100, 760, 7, 1.3]], { rough: 24, a: .02, p: i % 2 ? .3 : -.3 }); k.voice(130, 1.1, 1.1, 3, [[600, 260, 4, 2], [1500, 700, 5, 1.2]], { to: 44, rough: 47 }); }],
    ['shriek', 1.7, .5, 1.4, .5, k => { k.voice(520, 0, 1.3, 2.6, [[1300, 900, 4, 1.6], [2900, 1900, 5, 1.6], [5200, 3800, 5, .8]], { to: 190, rough: 83, a: .02 }); k.voice(787, .03, 1.1, 1.6, [[2100, 1500, 4, 1.5], [4200, 2600, 6, 1]], { to: 260, rough: 61, a: .02, p: .5 }); }],
    ['scream', 1.6, .45, 1.6, .3, k => { k.voice(410, 0, 1.1, 3, [[1000, 1250, 3, 1.8], [2700, 2300, 4, 1.8]], { to: 300, rough: 71, a: .004 }); k.voice(96, 0, 1.4, 3, [[500, 260, 3, 2], [1200, 640, 4, 1.2]], { to: 40, rough: 27, a: .004 }); k.tone(130, 0, 1, 1.4, { to: 28, a: .001 }); k.air(0, .5, 1, 'lowpass', 6000, { to: 200, a: .001 }); for (const f of [622, 659, 933, 988]) k.tone(f, 0, .9, .3, { type: 'sawtooth', a: .004 }); }],
    ['laugh', 2.3, .5, 1.7, .25, k => { for (let i = 0; i < 8; i++) k.voice(118 - i * 7, i * .21 + i * i * .004, .19, 2.6, [[680, 520, 5, 2], [1080, 860, 6, 1.4], [2450, 2200, 7, .5]], { rough: 21, a: .02 }); }],
    ['whisper', 2.6, .6, 2, .45, k => { let t = 0; for (let i = 0; i < 9; i++) { const f = [500, 900, 1500, 700, 1200][i % 5]; k.air(t, .2 + (i % 3) * .07, .5, 'bandpass', f * 1.6, { to: f, q: 5, a: .05, p: Math.sin(i * 2) * .9 }); k.air(t + .05, .1, .35, 'bandpass', 5200, { q: 2, a: .02, p: Math.sin(i * 2) * .9 }); t += .24; } }],
    ['horn', 1.1, .25, .8, .5, k => { for (const [t, l] of [[0, .12], [.17, .12], [.34, .6]]) for (const f of [466, 588, 698]) k.tone(f, t, l, .6, { type: 'sawtooth', flat: 1, lp: 4200, q: 1, p: (f - 588) / 200 }); }, .75],
    ['ding', .7, .2, .5, .7, k => { k.tone(784, 0, .4, .6, { fm: .8, fr: 2 }); k.tone(587, .11, .5, .6, { fm: .8, fr: 2 }); }, .6],
    ['zap', .5, .15, .4, .7, k => { for (const f of [1, 1.006, 2.01]) k.tone(1500 * f, 0, .42, .5, { type: 'sawtooth', a: .002, to: 110 * f, p: (f - 1.3) * .5 }); }],
    ['glitch', .8, .1, .3, .6, k => { for (let i = 0; i < 15; i++) k.tone(90 * 2 ** (R() * 5), i * .042, .035 + R() * .04, .8, { type: i % 3 ? 'square' : 'sawtooth', a: .001, p: R() * 1.8 - .9 }); }, .7],
  ];
  for (const j of jobs) { try { await make(...j); } catch (e) {} await new Promise(r => setTimeout(r, 0)); }
}
