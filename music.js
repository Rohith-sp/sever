// Live techno score. Everything is synthesised; the layers follow how deep into the run you are.
import { bank, render } from './sfx.js';
export { render };
export let ac = null;
let fx, eng, out, lp, dry, echo, noise, muted = false;
export const setMute = m => { muted = m; if (ac) out.gain.setTargetAtTime(m ? 0 : .85, ac.currentTime, .03); };
export function wake() {
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  if (!ac) { ac = new A(); build(); setMute(muted); }
  if (ac.state === 'suspended') ac.resume();
}
export function build(ctx) {
  if (ctx) ac = ctx; const g = v => { const n = ac.createGain(); n.gain.value = v; return n; };
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = .002; comp.release.value = .16; out = g(.85);
  lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 18000; lp.Q.value = 3; dry = g(1); echo = g(.5); fx = g(.95); fx.connect(comp);
  { const a = ac.createOscillator(), b2 = ac.createOscillator(), f = ac.createBiquadFilter(), v = g(0); a.type = b2.type = 'sawtooth'; a.frequency.value = 52; b2.frequency.value = 52.7; f.type = 'lowpass'; f.frequency.value = 260; f.Q.value = 4; a.connect(f); b2.connect(f); f.connect(v).connect(comp); a.start(); b2.start(); eng = { a, b: b2, f, v }; }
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
function shot(name, t, vol = 1, { rate = 1, pan = 0, to = fx } = {}) { const b = bank[name]; if (!b) return false; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p).connect(to); } else g.connect(to); s.start(t); return true; }
const ROOT = [45, 41, 48, 43], CH = [[0, 3, 7, 10], [0, 4, 7, 11], [0, 4, 7, 14], [0, 4, 7, 9]];
const LEAD = [12, 0, 0, 15, 0, 0, 14, 0, 12, 0, 10, 0, 7, 0, 0, 0, 12, 0, 0, 15, 0, 0, 17, 0, 19, 0, 0, 17, 0, 15, 0, 14];
const LEADS = [LEAD, [0, 0, 7, 0, 10, 0, 12, 0, 0, 0, 15, 0, 14, 0, 10, 0, 0, 0, 7, 0, 10, 0, 12, 0, 17, 0, 15, 0, 14, 0, 12, 0], [12, 12, 0, 12, 0, 0, 13, 0, 12, 0, 7, 0, 8, 0, 7, 0, 12, 12, 0, 12, 0, 0, 13, 0, 15, 0, 13, 0, 12, 0, 8, 7]];
export function step(i, t, lvl, calm, zone = 0, key = 0) {       // one sixteenth
  const p = i % 16, bar = (i >> 4) % 4, r = ROOT[(bar + zone) % 4] + key, ch = CH[(bar + zone) % 4], ld = LEADS[zone % 3][i % 32], sweep = 500 + 1500 * (.5 + .5 * Math.sin(i * .049));
  if (p % 4 === 0 && !(calm && p)) { if (!shot('kick', t, .8, { to: dry })) osc('sine', 165, t, .26, .85, { f2: 43 }); }
  if (p % 4 !== 0) for (const d of [-7, 7]) osc('sawtooth', hz(r - 12 + (p === 14 ? 12 : 0)), t, .15, .17, { cut: sweep * .8 + (p % 4 === 2 ? 500 : 0), cut2: 90, det: d });
  if (calm) { if (p % 4 === 2) osc('triangle', hz(r + 24 + ch[(i >> 2) % 4]), t, .5, .06, { ec: 1 }); return; }
  if (p === 4 || p === 12) shot('clap', t, .42, { to: dry });
  if (p % 4 === 2) shot('open', t, .22, { to: dry }); else if (lvl > 0) shot('hat', t, .13 + (p % 2 ? 0 : .06), { to: dry, pan: p % 2 ? .3 : -.2 });
  const k = [0, 2, 1, 3, 2, 0, 3, 1][i % 8]; osc('sawtooth', hz(r + 24 + ch[k] + (p > 11 ? 12 : 0)), t, .13, .055, { cut: sweep * 2.2, cut2: 300, ec: 1 });
  if (p === 0) for (const n of ch) for (const d of [-9, 8]) osc('sawtooth', hz(r + 12 + n), t, 1.7, .022, { cut: 900 + lvl * 250, cut2: 380, q: 1, det: d, a: .12 });
  if (lvl > 0 && ld) { osc('square', hz(57 + key + ld), t, .24, .05, { cut: 3800, cut2: 700, ec: 1 }); osc('sawtooth', hz(57 + key + ld), t, .24, .045, { cut: 3000, cut2: 600, det: 9, ec: 1 }); }
  if (lvl > 1 && p % 8 === 7) osc('sine', 130, t, .12, .4, { f2: 50 });
  if (lvl > 2 && bar === 3 && p > 11) hiss(t, .08, .2 + (p - 12) * .04, 'bandpass', 1500 + p * 90);
}
const on = () => ac && !muted && ac.state === 'running', now = () => ac.currentTime;
let run = 0, runT = 0;
const duck = (depth, hold, back) => { const g = dry.gain, t = now(); g.cancelScheduledValues(t); g.setTargetAtTime(depth, t, .012); g.setTargetAtTime(1, t + hold, back); };
const filt = (f, k, at = 0) => { const p = lp.frequency, t = now() + at; if (!at) p.cancelScheduledValues(t); p.setTargetAtTime(f, t, k); };
const play = (n, v, o) => on() && shot(n, now(), v, o);
export const sfx = {
  orb(x) { if (!on()) return; const t = now(); run = t - runT < .6 ? Math.min(run + 1, 11) : 0; runT = t; play('orb', .34, { rate: 2 ** ([0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24, 27][run] / 12 - .5), pan: x / 9 }); },
  cut() { if (!on()) return; play('cut', 1); duck(.18, .3, .22); filt(300, .05); filt(18000, .3, .35); },
  open() { if (!on()) return; play('hole', .9); duck(.4, .5, .5); filt(620, .25); },
  nova() { if (!on()) return; play('nova', 1); duck(.12, .5, .45); filt(18000, .05); },
  hit() { if (!on()) return; play('hit', .95); duck(.25, .22, .2); filt(700, .02); filt(18000, .35, .25); },
  crush(x = 0, r = 1) { play('crush', .4, { rate: r * (.8 + Math.random() * .45), pan: x / 8 }); },
  slam(x) { play('slam', .5, { rate: .9 + Math.random() * .2, pan: x / 8 }); },
  pass(x, near) { play('pass', near ? .75 : .32, { rate: (near ? 1.15 : .9) + Math.random() * .2, pan: x / 3.5 }); },
  full() { play('full', .5); }, hunt() { if (!on()) return; play('hunt', .85); duck(.45, .5, .4); }, tap() { play('tap', .5); }, no() { play('no', .5); },
  die() { if (!on()) return; play('die', 1); duck(.2, .5, 1); filt(160, .35); },
  reset() { if (ac) { filt(18000, .1); const g = dry.gain; g.cancelScheduledValues(now()); g.setTargetAtTime(1, now(), .1); } },
  engine(vol, speed, lean) { if (!ac) return; const t = now(); eng.v.gain.setTargetAtTime(vol * .075, t, .08); const f = 46 + speed * 16 + Math.abs(lean) * 1.1; eng.a.frequency.setTargetAtTime(f, t, .06); eng.b.frequency.setTargetAtTime(f * 1.012, t, .06); eng.f.frequency.setTargetAtTime(230 + speed * 170 + Math.abs(lean) * 26, t, .06); },
};
