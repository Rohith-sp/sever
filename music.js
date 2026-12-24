// Live techno score. Everything is synthesised; the layers follow how deep into the run you are.
export let ac = null;
let out, lp, dry, echo, noise, muted = false;
export const setMute = m => { muted = m; if (ac) out.gain.setTargetAtTime(m ? 0 : .85, ac.currentTime, .03); };
export function wake() {
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  if (!ac) { ac = new A(); build(); setMute(muted); }
  if (ac.state === 'suspended') ac.resume();
}
export function build(ctx) {
  if (ctx) ac = ctx; const g = v => { const n = ac.createGain(); n.gain.value = v; return n; };
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; out = g(.85);
  lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 18000; lp.Q.value = 3; dry = g(1); echo = g(.5);
  const d = ac.createDelay(1), fb = g(.42), hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 500; d.delayTime.value = .357;
  dry.connect(lp); echo.connect(hp).connect(d).connect(fb).connect(d); d.connect(lp); lp.connect(comp).connect(out).connect(ac.destination);
  const n = ac.sampleRate, b = (noise = ac.createBuffer(1, n, n)).getChannelData(0); for (let i = 0; i < n; i++) b[i] = Math.random() * 2 - 1;
}
const hz = m => 440 * 2 ** ((m - 69) / 12);
function osc(type, f, t, len, v, { cut = 0, cut2 = 200, f2 = 0, q = 6, det = 0, ec = 0, a = .003 } = {}) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len); o.detune.value = det;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0005, t + len);
  let n = o; if (cut) { const l = ac.createBiquadFilter(); l.type = 'lowpass'; l.Q.value = q; l.frequency.setValueAtTime(cut, t); l.frequency.exponentialRampToValueAtTime(cut2, t + len); o.connect(l); n = l; }
  n.connect(g); g.connect(dry); if (ec) g.connect(echo); o.start(t); o.stop(t + len + .02);
}
function hiss(t, len, v, type, f, f2 = 0, rise = 0) {
  const s = ac.createBufferSource(), g = ac.createGain(), l = ac.createBiquadFilter(); s.buffer = noise; s.loop = true; l.type = type; l.Q.value = 1; l.frequency.setValueAtTime(f, t); if (f2) l.frequency.exponentialRampToValueAtTime(f2, t + len);
  if (rise) { g.gain.setValueAtTime(.0005, t); g.gain.exponentialRampToValueAtTime(v, t + len * .95); g.gain.linearRampToValueAtTime(0, t + len); } else { g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + len); }
  s.connect(l).connect(g).connect(dry); s.start(t, Math.random() * .5); s.stop(t + len + .02);
}
const ROOT = [45, 41, 48, 43], CH = [[0, 3, 7, 10], [0, 4, 7, 11], [0, 4, 7, 14], [0, 4, 7, 9]];
const LEAD = [12, 0, 0, 15, 0, 0, 14, 0, 12, 0, 10, 0, 7, 0, 0, 0, 12, 0, 0, 15, 0, 0, 17, 0, 19, 0, 0, 17, 0, 15, 0, 14];
export function step(i, t, lvl, calm) {       // one sixteenth
  const p = i % 16, bar = (i >> 4) % 4, r = ROOT[bar], ch = CH[bar], sweep = 500 + 1500 * (.5 + .5 * Math.sin(i * .049));
  if (p % 4 === 0 && !(calm && p)) { osc('sine', 165, t, .26, .85, { f2: 43 }); hiss(t, .02, .22, 'highpass', 3000); }
  if (p % 4 !== 0) for (const d of [-7, 7]) osc('sawtooth', hz(r - 12 + (p === 14 ? 12 : 0)), t, .15, .17, { cut: sweep * .8 + (p % 4 === 2 ? 500 : 0), cut2: 90, det: d });
  if (calm) { if (p % 4 === 2) osc('triangle', hz(r + 24 + ch[(i >> 2) % 4]), t, .5, .06, { ec: 1 }); return; }
  if (p === 4 || p === 12) { hiss(t, .17, .32, 'bandpass', 1700); osc('triangle', 210, t, .1, .25, { f2: 120 }); }
  if (p % 4 === 2) hiss(t, .07, .13, 'highpass', 8000); else if (lvl > 0) hiss(t, .025, .06, 'highpass', 9500);
  const k = [0, 2, 1, 3, 2, 0, 3, 1][i % 8]; osc('sawtooth', hz(r + 24 + ch[k] + (p > 11 ? 12 : 0)), t, .13, .055, { cut: sweep * 2.2, cut2: 300, ec: 1 });
  if (p === 0) for (const n of ch) for (const d of [-9, 8]) osc('sawtooth', hz(r + 12 + n), t, 1.7, .022, { cut: 900 + lvl * 250, cut2: 380, q: 1, det: d, a: .12 });
  if (lvl > 0 && LEAD[i % 32]) { osc('square', hz(57 + LEAD[i % 32]), t, .24, .05, { cut: 3800, cut2: 700, ec: 1 }); osc('sawtooth', hz(57 + LEAD[i % 32]), t, .24, .045, { cut: 3000, cut2: 600, det: 9, ec: 1 }); }
  if (lvl > 1 && p % 8 === 7) osc('sine', 130, t, .12, .4, { f2: 50 });
  if (lvl > 2 && bar === 3 && p > 11) hiss(t, .08, .2 + (p - 12) * .04, 'bandpass', 1500 + p * 90);
}
const on = () => ac && !muted && ac.state === 'running', now = () => ac.currentTime;
let run = 0, runT = 0;
export const sfx = {
  orb() { if (!on()) return; const t = now(); run = t - runT < .6 ? Math.min(run + 1, 11) : 0; runT = t; osc('sine', hz(69 + [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24, 27][run]), t, .25, .13, { ec: 1 }); },
  cut() { if (!on()) return; const t = now(); hiss(t, .16, .5, 'bandpass', 700, 7000, 1); osc('sawtooth', 90, t, .16, .25, { f2: 700, cut: 4000 }); osc('sine', 120, t + .16, .9, 1, { f2: 26 }); hiss(t + .16, .5, .5, 'lowpass', 3800, 120); lp.frequency.setValueAtTime(18000, t); lp.frequency.exponentialRampToValueAtTime(260, t + .17); lp.frequency.exponentialRampToValueAtTime(18000, t + .75); },
  open() { if (!on()) return; const t = now(); osc('sine', 300, t, 1.6, .7, { f2: 28 }); hiss(t, 1.6, .3, 'lowpass', 5000, 150); lp.frequency.cancelScheduledValues(t); lp.frequency.setTargetAtTime(620, t, .25); },
  nova() { if (!on()) return; const t = now(); lp.frequency.cancelScheduledValues(t); lp.frequency.setTargetAtTime(18000, t, .04); osc('sine', 150, t, 1.6, 1, { f2: 22 }); hiss(t, 1.5, .6, 'lowpass', 9000, 200); },
  hit() { if (!on()) return; const t = now(); hiss(t, .35, .7, 'lowpass', 2600, 100); osc('square', 95, t, .3, .4, { f2: 28 }); },
  crush() { if (on()) hiss(now(), .12, .16, 'bandpass', 900 + Math.random() * 900); },
  slam() { if (on()) osc('sine', 85, now(), .22, .5, { f2: 32 }); },
  die() { if (!on()) return; const t = now(); lp.frequency.cancelScheduledValues(t); lp.frequency.setTargetAtTime(160, t, .35); hiss(t, 1.4, .8, 'lowpass', 5000, 60); osc('sawtooth', 220, t, 1.5, .35, { f2: 22, cut: 1800 }); },
  reset() { if (ac) { lp.frequency.cancelScheduledValues(now()); lp.frequency.setTargetAtTime(18000, now(), .1); } },
};
