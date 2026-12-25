// Fourteen tracks, sequenced live from the instruments in sfx.js.
import { bank, render } from './sfx.js';
export { render };
export let ac = null;
let trimmed = 0;
let fx, eng, trim, pump, dl, out, lp, dry, echo, vol, muted = false, soft = 1;
export const setMute = m => { muted = m; if (ac) out.gain.setTargetAtTime(m ? 0 : .85, ac.currentTime, .03); };
export const setSoft = v => { soft = v ? .45 : 1; if (ac) vol.gain.setTargetAtTime(soft, ac.currentTime, .03); };
export function wake() {
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  if (!ac) { ac = new A(); build(); setMute(muted); }
  if (ac.state === 'suspended') ac.resume();
}
export function build(ctx) {
  if (ctx) ac = ctx; const g = v => { const n = ac.createGain(); n.gain.value = v; return n; };
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = .002; comp.release.value = .16; out = g(.85);
  lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 18000; lp.Q.value = 3; dry = g(1); echo = g(.5); pump = g(1); pump.connect(dry); fx = g(.95); fx.connect(comp);
  { const a = ac.createOscillator(), b2 = ac.createOscillator(), f = ac.createBiquadFilter(), v = g(0); a.type = b2.type = 'sawtooth'; a.frequency.value = 52; b2.frequency.value = 52.7; f.type = 'lowpass'; f.frequency.value = 260; f.Q.value = 4; a.connect(f); b2.connect(f); f.connect(v).connect(comp); a.start(); b2.start(); eng = { a, b: b2, f, v }; }
  const d = ac.createDelay(1), fb = g(.42), hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 500; d.delayTime.value = .357; dl = d;
  trim = g(1); dry.connect(trim).connect(lp); echo.connect(hp).connect(d).connect(fb).connect(d); d.connect(lp); vol = g(soft); lp.connect(vol).connect(comp).connect(out).connect(ac.destination);
}
const hz = m => 440 * 2 ** ((m - 69) / 12);
function shot(name, t, vol = 1, { rate = 1, pan = 0, to = fx, len = 0, ec = 0, slide = 0 } = {}) {
  const b = bank[name]; if (!b) return false; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.setValueAtTime(rate, t); if (slide) s.playbackRate.exponentialRampToValueAtTime(rate * slide, t + (len || .3));
  g.gain.setValueAtTime(vol, t); if (len) { g.gain.setValueAtTime(vol, t + len * .8); g.gain.linearRampToValueAtTime(0, t + len);}
  s.connect(g); let n = g; if (pan && ac.createStereoPanner) { n = ac.createStereoPanner(); n.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(n); } n.connect(to); if (ec) n.connect(echo); s.start(t); if (len) s.stop(t + len + .02); return true;
}

/* ---- the soundtrack: a menu piece, one track per zone and one for the Wardens ----
   c.p sixteenth in the bar, c.b bar, c.s seconds per sixteenth, c.x energy 0 (breakdown) to 2 (full) */
export const TRACKS = ['Idle Orbit', 'Ember Drive', 'Ice Breaks', 'Acid Raga', 'Redline Phonk', 'Horizon Rave', 'Warden', 'Dhol Reactor', 'Toccata Overload', 'Dead Air', 'Jawbreaker', 'Choir Practice', 'Lights Off', 'Doorbell'];
const hit = (pat, p) => { const v = pat[p % pat.length]; return v === 'x' ? 1 : v === 'o' ? .45 : 0; };
const st = (n, base) => 2 ** ((n - base) / 12);
const drum = (n, t, v, o) => shot(n, t, v, { to: dry, ...o });
const kick = (n, t, v, dip = .28, back = .2) => { drum(n, t, v); const g = pump.gain; g.setValueAtTime(dip, t); g.linearRampToValueAtTime(1, t + back); };
const syn = (n, t, note, v, len, o) => shot(n, t, v, { rate: st(note, 57), to: pump, len, ...o }), bass = (n, t, note, v, len, o) => shot(n, t, v, { rate: st(note, 33), to: pump, len, ...o });
const chord = (n, t, notes, v, len, o) => notes.forEach((k, i) => syn(n, t, k, v, len, n === 'saw7' ? o : { pan: (i - 1) * .35, ...o }));
function acid(t, note, len, cut, acc, from) { // a 303: one saw, one very resonant filter
  const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(), v = acc ? .3 : .19; o.type = 'sawtooth'; if (from) { o.frequency.setValueAtTime(hz(from), t); o.frequency.exponentialRampToValueAtTime(hz(note), t + .06); } else o.frequency.setValueAtTime(hz(note), t);
  f.type = 'lowpass'; f.Q.value = acc ? 19 : 14; f.frequency.setValueAtTime(cut * (acc ? 3.4 : 1.9), t); f.frequency.exponentialRampToValueAtTime(cut * .45, t + len * 1.1); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.setValueAtTime(v, t + len * .7); g.gain.linearRampToValueAtTime(0, t + len); o.connect(f).connect(g); g.connect(pump); g.connect(echo); o.start(t); o.stop(t + len + .02);
}
const PLAY = [
  c => { // Idle Orbit: slow chords, glass arpeggio
    const r = [45, 41, 48, 40][c.b % 4], ch = [[12, 19, 24, 27], [12, 19, 24, 28], [12, 19, 23, 28], [12, 19, 23, 26]][c.b % 4];
    if (c.p === 0) { chord('pad', c.t, ch.slice(0, 3).map(n => r + n), .16, c.s * 17); bass('s808', c.t, r - 12, .3, c.s * 12); }
    if (hit('x..x..x...x..x..', c.p)) syn('orb', c.t, r + ch[(c.p + c.b) % 4] + (c.p > 7 ? 12 : 0) - 12, .1, 0, { rate: st(r + ch[(c.p + c.b) % 4] + (c.p > 7 ? 12 : 0), 81), ec: 1, pan: Math.sin(c.i) * .6 });
    if (c.p % 8 === 4) drum('hat', c.t, .06);
  },
  c => { // Ember Drive: rolling synthwave techno
    const r = [45, 41, 48, 43][c.b % 4], ch = [[0, 3, 7], [0, 4, 7], [0, 4, 7], [0, 4, 7]][c.b % 4], lead = [12, 0, 0, 15, 0, 0, 14, 0, 12, 0, 10, 0, 7, 0, 10, 0, 12, 0, 0, 15, 0, 0, 17, 0, 19, 0, 0, 17, 0, 15, 0, 14][c.i % 32];
    if (c.p % 4 === 0) kick('kick', c.t, .85); else bass('reese', c.t, r - 12 + (c.p === 14 ? 12 : 0), .3, c.s * .85);
    if (c.x && c.p % 8 === 4) drum('clap', c.t, .45); if (c.p % 4 === 2) drum('open', c.t, .24); else if (c.x) drum('hat', c.t, .1, { pan: c.p % 2 ? .3 : -.3 });
    if (hit(c.b % 2 ? 'x..x..x...x..x..' : 'x..x..x.....x.x.', c.p)) chord('saw7', c.t, ch.map(n => r + 12 + n), c.x ? .15 : .09, c.s * 1.7, { ec: 1 });
    if (c.x > 1 && lead) { syn('saw7', c.t, 57 + lead, .2, c.s * 1.6, { ec: 1 }); syn('bell', c.t, 57 + lead, .05, 0, { rate: st(57 + lead, 69) }); }
    if (c.x > 1 && c.b % 4 === 3 && c.p > 11) drum('sn', c.t, .2 + (c.p - 12) * .08);
  },
  c => { // Ice Breaks: chopped breakbeat, growling sub, frozen bells
    const r = [38, 38, 41, 36][(c.b >> 1) % 4], alt = c.b % 4 === 3;
    if (hit(alt ? 'x..x..x...x..x..' : 'x.....x...x.....', c.p)) kick('kick', c.t, .85, .4, .14); if (hit(alt ? '....x..o.o..x.xx' : '....x..o.o..x..o', c.p)) drum('sn', c.t, .62 * hit(alt ? '....x..o.o..x.xx' : '....x..o.o..x..o', c.p), { rate: c.p === 15 ? 1.15 : 1 });
    drum('hat', c.t, c.p % 2 ? .1 : .19, { pan: .25 }); if (c.x > 1 && hit('..x....x..x...x.', c.p)) { drum('hat', c.t + c.s / 2, .13, { rate: 1.2, pan: -.4 }); drum('hat', c.t + c.s * .75, .1, { rate: 1.3, pan: -.5 }); }
    if (c.x && hit(alt ? 'x..x..x.x..x..x.' : 'x.....x...x....', c.p)) bass('reese', c.t, r - 5 + (alt && c.p > 7 ? 12 : 0), .46, c.s * (alt ? 2.6 : 5), { slide: c.p === 10 ? .75 : 0 });
    if (c.p === 0 && c.b % 2 === 0) chord('pad', c.t, [r + 24, r + 27, r + 31], .13, c.s * 33);
    const k = [0, 7, 10, 14, 15, 10, 19, 14, 22, 19, 15, 10][(c.i * 5 >> 1) % 12]; if (hit(c.x ? 'x..x.x..x..x.x.o' : 'x.....x.....x...', c.p)) shot('orb', c.t, .16, { rate: st(r + 36 + k, 81), to: pump, len: .4, ec: 1, pan: Math.sin(c.i * 1.7) * .7 });
  },
  c => { // Acid Raga: a 303 running raga Bhairav over four-on-the-floor and hand drums
    const S = [0, 1, 4, 5, 7, 8, 11], N = d => 45 + 12 * Math.floor(d / 7) + S[((d % 7) + 7) % 7];
    const A = [[0, 0, 7, 0, 1, 0, 2, 7, 0, 3, 2, 1, 0, 8, 7, 6], [0, 7, 0, 4, 5, 4, 0, 3, 2, 0, 9, 8, 7, 0, 6, 1]][(c.b >> 1) % 2], acc = hit('x..x..x.x..x.x..', c.p), sl = hit('..x....x....x..x', c.p);
    if (c.p % 4 === 0) kick('kick', c.t, .85); if (c.x && c.p % 8 === 4) drum('clap', c.t, .34); if (c.p % 4 === 2) drum('open', c.t, .22);
    acid(c.t, N(A[c.p]) - (c.x > 1 && c.b % 4 === 3 && c.p > 7 ? 0 : 12) + 12 * (hit('.....x.......x..', c.p) ? 1 : 0), c.s * (sl ? 1.15 : .8), 260 + 900 * (.5 - .5 * Math.cos(c.i / 256 * 6.283)) + c.x * 220, acc, sl ? N(A[(c.p + 15) % 16]) - 12 : 0);
    const tb = c.b % 4 === 3 ? 'x.xx.xx.xxxx.xxx' : 'x..x.x..x.xx.x.o'; if (hit(tb, c.p)) drum('tna', c.t, .24 * hit(tb, c.p), { rate: c.p % 3 ? 1 : 1.122, pan: .35 }); if (hit('x.....x...x.....', c.p)) drum('tge', c.t, .34, { pan: -.3 });
    if (c.p === 0 && c.b % 2 === 0) { syn('pad', c.t, 45, .16, c.s * 33); syn('pad', c.t, 52, .12, c.s * 33); }
    const L = [14, null, 13, 14, null, 11, null, 9, 10, null, 9, 8, null, 7, null, null, 7, 8, 9, null, 11, null, 12, 11, null, 9, 10, 9, 8, null, 7, null][c.i % 32]; if (c.x && c.b % 8 > 3 && L !== null) syn('sitar', c.t, N(L), .3, c.s * 3, { ec: 1, slide: c.p % 8 === 3 ? 1.06 : 0 });
  },
  c => { // Redline Phonk: cowbell riff, sliding 808, half-time clap
    const M = [[0, null, 0, 3, null, 0, null, -2, 0, null, 5, null, 3, null, -2, null], [0, null, 0, 3, null, 7, null, 6, null, 5, null, 3, 5, 3, 0, -2]][c.b % 4 === 3 ? 1 : 0], r = [42, 42, 38, 40][(c.b >> 1) % 4], b8 = c.b % 2 ? 'x..x..x...x.x...' : 'x..x..x.....x...';
    if (hit(b8, c.p)) { kick('kick', c.t, .9, .35, .16); bass('s808', c.t, r - 12 + (c.p === 12 ? 3 : 0), .62, c.s * 3.4, { slide: c.p === 10 ? .5 : c.p === 6 ? 1.33 : 0 }); }
    if (c.p === 8) { drum('clap', c.t, .62); drum('sn', c.t, .3); } if (hit('x.x.x.x.x.x.x.x.', c.p)) drum('hat', c.t, .2); if (c.x && hit(c.b % 2 ? '......x......x..' : '..........x.....', c.p)) for (let k = 1; k < 4; k++) drum('hat', c.t + c.s * k / 3, .15, { rate: 1 + k * .05, pan: k * .25 - .5 });
    if (M[c.p] !== null && (c.x || c.b % 2)) { shot('bell', c.t, .36, { rate: st(66 + M[c.p], 69), to: pump, len: .3, ec: 1 }); if (c.x > 1) shot('bell', c.t, .15, { rate: st(78 + M[c.p], 69), to: pump, pan: c.p % 2 ? .6 : -.6 }); }
    if (c.p === 0) chord('pad', c.t, [r + 12, r + 15, r + 19], .12, c.s * 16); if (c.x > 1 && c.p === 0 && c.b % 4 === 0) syn('stab', c.t, r + 12, .3);
  },
  c => { // Horizon Rave: distorted kicks, supersaw anthem, and the key climbs every eight bars
    const up = [0, 2, 3, 5][(c.b >> 3) % 4], r = [41, 43, 45, 45][c.b % 4] + up, ch = [[0, 4, 7, 12], [0, 4, 7, 12], [0, 3, 7, 12], [0, 3, 10, 12]][c.b % 4];
    const L = [12, 12, null, 12, 10, null, 12, null, 15, null, 14, null, 12, null, 10, null, 14, 14, null, 14, 12, null, 14, null, 17, null, 15, null, 14, null, 10, null, 12, null, 12, 15, null, 12, 19, null, 17, null, 15, null, 14, null, 15, 14, 12, null, null, 12, 15, null, 19, null, 24, null, 22, null, 19, null, 17, null][c.i % 64];
    const roll = c.x > 1 && c.b % 4 === 3 && c.p > 7; if (c.x ? c.p % (roll ? 2 : 4) === 0 : c.p === 0) kick(c.x ? 'gab' : 'kick', c.t, .62, .15, .17); if (c.x && c.p % 4 === 2) bass('reese', c.t, r - 12, .4, c.s * 1.7);
    if (c.x && c.p % 8 === 4) drum('clap', c.t, .5); if (c.p % 4 === 2) drum('open', c.t, .3); if (roll) drum('sn', c.t, .1 + (c.p - 8) * .045, { rate: 1 + (c.p - 8) * .03 });
    if (hit('x.xx.xx.x.xx.xx.', c.p)) chord('saw7', c.t, ch.slice(0, 3).map(n => r + 12 + n), c.x ? .12 : .15, c.s * .9); shot('orb', c.t, .09, { rate: st(r + 24 + ch[c.i % 4] + (c.p % 8 > 3 ? 12 : 0), 81), to: pump, len: .4, ec: 1, pan: c.p % 2 ? .5 : -.5 });
    if (L !== null && c.b % 8 > (c.x ? -1 : 3)) { syn('saw7', c.t, 57 + up + L, .26, c.s * 1.8, { ec: 1 }); syn('saw7', c.t, 45 + up + L, .13, c.s * 1.8); }
  },
  c => { // Warden: half-time, growling, nothing friendly in it
    const G = ['x..xx.x.xx.x.xx.', 'x.x..xx.x..xx.xx', 'x..xx.x.xx.x.xx.', 'xxx.xxx.x.x.xxxx'][c.b % 4], r = [33, 33, 34, 31][(c.b >> 1) % 4];
    if (hit(c.b % 2 ? 'x.....x....x....' : 'x.........x.....', c.p)) kick('gab', c.t, .8, .1, .15); if (c.p === 8) { drum('sn', c.t, .85, { rate: .88 }); drum('clap', c.t, .5); } if (c.b % 4 === 3 && c.p > 12) drum('sn', c.t, .4);
    if (c.p % 2 === 0) drum('hat', c.t, .16); if (hit(G, c.p)) { const k = (c.i * 7 + c.b * 3) % 5; bass(k % 2 ? 'gr1' : 'gr2', c.t, r + [0, 0, 12, 3, 1][k], .62, c.s * (G[(c.p + 1) % 16] === 'x' ? .92 : 1.8), { slide: k === 3 ? 1.5 : k === 4 ? .6 : 0 }); }
    if (c.p === 0 && c.b % 2 === 0) { syn('stab', c.t, r + 24, .5, 0, { ec: 1 }); syn('stab', c.t, r + 12, .5); } if (c.b % 2 && (c.p === 10 || c.p === 13)) syn('stab', c.t, r + (c.p === 13 ? 25 : 24), .34, c.s * 1.5, { ec: 1 });
    if (c.p % 4 === 0 && c.b % 4 > 1) shot('bell', c.t, .14, { rate: st(r + 48 + [0, 1, 6, 1][c.p / 4], 69), to: pump, len: .3, ec: 1 });
  },
  c => { // Dhol Reactor: the bhangra chaal swung hard over a sub drop, with a tumbi riff
    const sw = c.p % 2 ? c.s * .22 : 0, t = c.t + sw, L = c.b % 4 === 3 ? 'x..x..x.x.x.xx.x' : 'x..x..x...x..x..', Rr = c.b % 4 === 3 ? 'x.xxx.xxx.xxxxxx' : 'x.xxx.xxx.xxx.xx', r = [38, 38, 43, 36][(c.b >> 1) % 4];
    if (hit(L, c.p)) kick('dholL', t, .85, .35, .15); if (hit(Rr, c.p)) drum('dholR', t, c.p % 4 ? .24 : .42, { rate: c.p % 8 === 6 ? 1.12 : 1, pan: .25 }); if (c.p % 4 === 0) drum('kick', c.t, .5); if (c.x && c.p % 8 === 4) drum('clap', c.t, .5); if (c.p % 4 === 2) drum('open', c.t, .15);
    if (c.x && hit('x.....x...x.....', c.p)) bass(c.x > 1 && c.b % 4 === 3 ? 'gr1' : 'reese', c.t, r - 5, .5, c.s * 3.4, { slide: c.p === 10 ? 1.5 : 0 });
    const T = [[12, null, 12, 15, null, 12, 10, null, 12, null, 7, null, 10, null, 12, null], [12, null, 12, 15, null, 17, 15, null, 12, 10, 7, null, 5, null, 7, null]][(c.b >> 1) % 2]; if (T[c.p] !== null) { shot('tumbi', t, .34, { rate: st(62 + T[c.p] - 12, 69), to: pump, ec: 1 }); if (c.x > 1) shot('tumbi', t, .16, { rate: st(62 + T[c.p], 69), to: pump, pan: -.5 }); }
    if (c.x > 1 && hit('x.....x.....x...', c.p)) syn('stab', c.t, r + 24, .3, c.s * 1.6, { ec: 1 }); if (c.p === 0 && c.b % 2 === 0) { syn('pad', c.t, r + 12, .12, c.s * 32); syn('pad', c.t, r + 19, .1, c.s * 32); }
  },
  c => { // Toccata Overload: haunted-castle harpsichord run through a gabber machine
    const r = [38, 43, 36, 41, 34, 40, 45, 45][c.b % 8], q = [[0, 3, 7], [0, 3, 7], [0, 4, 7], [0, 4, 7], [0, 4, 7], [0, 3, 6], [0, 4, 7], [0, 4, 7]][c.b % 8], up = c.b % 16 > 7, seq = up ? [2, 1, 0, 1, 2, 1, 0, 1, 3, 2, 1, 2, 3, 2, 1, 0] : [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 4, 3, 2, 1, 2, 0], N = k => r + 24 + q[k % 3] + 12 * (k / 3 | 0);
    syn('harp', c.t, N(seq[c.p]), c.p % 4 ? .24 : .34, c.s * 2.4, { pan: Math.sin(c.i * .8) * .4, ec: 1 }); if (c.x > 1) { syn('harp', c.t + c.s / 2, N(seq[(c.p + 5) % 16]) + 12, .13, c.s, { pan: -.5 }); }
    if (c.x ? c.p % 4 === 0 : c.p === 0) kick(c.x ? 'gab' : 'kick', c.t, .6, .2, .15); if (c.x && c.p % 4 === 2) bass('reese', c.t, r - 12, .42, c.s * 1.6); if (c.x && c.p % 8 === 4) drum('sn', c.t, .5); drum('hat', c.t, c.p % 2 ? .08 : .15); if (c.x > 1 && hit('..x..x......x.xx', c.p)) drum('sn', c.t, .22, { rate: 1.3 });
    if (c.p === 0) { chord('pad', c.t, q.map(k => r + 12 + k), .15, c.s * 16); if (c.b % 4 === 0) syn('stab', c.t, r + 12, .4, 0, { ec: 1 }); } if (c.b % 8 === 7 && c.p > 7) syn('harp', c.t, 69 + 24 - (c.p - 8) * 1, .3, c.s * 2, { ec: 1 });
  },
  c => { // Dead Air: two-step garage from a broken radio. Every fourth bar the signal drops out
    const r = [42, 42, 38, 45][(c.b >> 1) % 4], q = [[0, 3, 7, 10], [0, 3, 7, 10], [0, 4, 7, 11], [0, 4, 7, 11]][(c.b >> 1) % 4], fill = c.b % 4 === 3, sw = c.p % 2 ? c.s * .3 : 0, t = c.t + sw; if (fill && c.p > 11) { if (c.p === 12) drum('glitch', c.t, .3); if (c.x > 1) drum('hat', c.t, .1, { rate: 2 }); return; }
    if (hit(c.b % 2 ? 'x......x..x.....' : 'x.........x.....', c.p)) kick('kick', t, .85, .35, .16); if (c.p === 4 || c.p === 12) { drum('clap', c.t, .5); drum('sn', c.t, .28, { rate: 1.2 }); } if (hit('..x..x.x..x..x.x', c.p)) drum('hat', t, .2, { pan: .3 }); if (c.p % 4 === 2) drum('open', c.t, .16);
    if (c.x && hit(c.b % 2 ? 'x..x..x.....x.x.' : 'x..x......x..x..', c.p)) bass('reese', t, r - 12 + (c.p === 14 ? 12 : c.p === 13 ? 10 : 0), .46, c.s * 2.3, { slide: c.p === 6 ? 1.5 : 0 });
    if (hit(c.b % 2 ? '...x..x....x....' : '...x......x..x..', c.p)) chord('saw7', t, q.slice(1).map(n => r + 12 + n), c.x ? .15 : .1, c.s * 1.3, { ec: 1 }); if (c.x && fill && c.p > 7) chord('saw7', c.t + c.s / 2, q.slice(1).map(n => r + 24 + n), .09, c.s * .4);
    const L = [null, null, 19, null, null, 15, null, 14, null, null, 12, null, 10, null, null, 7, null, null, 19, null, 22, null, 19, null, null, 15, null, 17, null, 14, null, null][c.i % 32]; if (c.x > 1 && L !== null) { shot('bell', t, .2, { rate: st(54 + L, 69), to: pump, ec: 1, pan: -.3 }); syn('harp', t, 54 + L, .13, c.s * 2, { ec: 1 }); } if (c.p === 0 && c.b % 2 === 0) chord('pad', c.t, [r + 12, r + 12 + q[1], r + 19], .13, c.s * 30);
  },
  c => { // Jawbreaker: dembow drums, brass that snaps, and a bass that chews
    const r = [40, 40, 45, 47][(c.b >> 1) % 4], end = c.b % 4 === 3; if (c.p % 4 === 0) kick('kick', c.t, .85, .3, .16); if (hit(end ? '...x..x....x..xx' : '...x..x....x..x.', c.p)) { drum('sn', c.t, c.p % 8 === 3 ? .55 : .42, { rate: 1.25 }); if (c.x) drum('dholR', c.t, .2, { pan: .3 }); } if (c.p % 2 === 0) drum('hat', c.t, .13);
    if (c.x && hit('x..x..x.x..x..x.', c.p)) bass(end ? 'gr2' : 'reese', c.t, r - 12 + (c.p === 14 ? 7 : 0), .46, c.s * 2.1, { slide: end && c.p > 7 ? .7 : 0 });
    const B = [[12, null, null, 12, null, null, 15, null, 12, null, null, 11, null, null, 8, null], [12, null, null, 12, null, null, 17, null, 15, null, 14, null, 15, 14, 11, null]][c.b % 2]; if (B[c.p] !== null) { syn('saw7', c.t, 52 + B[c.p], c.x ? .24 : .13, c.s * 1.2, { ec: 1 }); if (c.x > 1) syn('saw7', c.t, 40 + B[c.p], .16, c.s * 1.2); shot('tumbi', c.t, .2, { rate: st(64 + B[c.p], 69), to: pump }); }
    if (c.x > 1 && c.b % 8 > 3 && hit('..x...x...x...x.', c.p)) syn('sitar', c.t, 64 + [0, 1, 4, 5, 7, 8, 7, 4][(c.i >> 2) % 8], .24, c.s * 3, { ec: 1 }); if (c.p === 0 && c.b % 4 === 0) syn('stab', c.t, r + 12, .3, 0, { ec: 1 });
  },
  c => { // Choir Practice: gated voices over trance, climbing until the lasers join in
    const k = (c.b >> 1) % 8, r = [45, 41, 48, 43, 45, 41, 38, 40][k], q = [[0, 3, 7], [0, 4, 7], [0, 4, 7], [0, 4, 7], [0, 3, 7], [0, 4, 7], [0, 3, 7], [0, 4, 7]][k]; if (c.x ? c.p % 4 === 0 : c.p === 0) kick('kick', c.t, .85, .15, .22); if (c.x && c.p % 8 === 4) drum('clap', c.t, .45); if (c.p % 4 === 2) drum('open', c.t, .26); if (c.x > 1) drum('hat', c.t, c.p % 2 ? .07 : .12);
    if (c.x && c.p % 4) bass('reese', c.t, r - 12, c.p % 4 === 2 ? .4 : .24, c.s * .85); if (hit('x.xx.xx.xx.x.xx.', c.p)) q.forEach((n, i) => { syn('pad', c.t, r + 12 + n, .17, c.s * 1.1, { pan: (i - 1) * .5 }); if (i === 2) syn('pad', c.t, r + 24 + n, .16, c.s * 1.1, { ec: 1 }); });
    syn('harp', c.t, r + 24 + q[[0, 1, 2, 1, 0, 2, 1, 2][c.i % 8]] + (c.p > 7 ? 12 : 0), .12, c.s * 1.8, { ec: 1, pan: Math.sin(c.i * .9) * .6 }); const L = [24, null, null, 24, null, 22, null, 20, null, null, 19, null, 20, null, 22, null, 19, null, null, 19, null, 20, null, 17, null, null, 15, null, 12, null, 14, null][c.i % 32]; if (c.x > 1 && L !== null) syn('saw7', c.t, 57 + L, .21, c.s * 2.2, { ec: 1 });
    if (c.x > 1 && c.b % 8 === 7 && c.p > 7) drum('sn', c.t, .12 + (c.p - 8) * .05, { rate: 1 + (c.p - 8) * .04 });
  },
  c => { // Lights Off: mostly empty. A heartbeat, a growl somewhere, and a music box that lost its key
    const r = [36, 36, 35, 39][(c.b >> 1) % 4], g = c.b % 4; if (hit(c.x ? 'x..o......x.....' : 'x..o............', c.p)) kick('kick', c.t, c.p === 3 ? .5 : .95, .3, .3); if (c.x && c.p === 8) { drum('sn', c.t, .75, { rate: .8 }); drum('clap', c.t, .3, { ec: 1 }); } if (c.x > 1 && hit('..x...x...x..xx.', c.p)) drum('hat', c.t, .13, { rate: .8, pan: c.p % 4 ? .6 : -.6 });
    if (c.p === 0) bass('s808', c.t, r - 12, .5, c.s * 9, { slide: .75 }); if (c.x && hit(g === 3 ? '....x.x...x.xx.x' : g === 1 ? '....x.....x..x..' : '............x...', c.p)) bass(c.p % 3 ? 'gr1' : 'gr2', c.t, r + (c.p > 9 ? 3 : 0), .5, c.s * 1.8, { slide: g === 3 ? 1.4 : .7 });
    const M = [15, null, null, 14, null, null, 12, null, null, null, 8, null, null, 7, null, null, 15, null, null, 14, null, null, 18, null, null, null, 19, null, null, null, null, null][c.i % 32]; if (M !== null) shot('bell', c.t, .24, { rate: st(72 + M, 69), to: pump, ec: 1, pan: Math.sin(c.i) * .7 }); if (c.p === 0 && g === 0) chord('pad', c.t, [r + 12, r + 15, r + 18], .16, c.s * 62); if (c.x > 1 && g === 2 && c.p === 0) syn('stab', c.t, r + 12, .4, 0, { ec: 1 });
  },
  c => { // Doorbell: ding-dong, then the intro's tarantella at full speed with a kick drum
    const k = (c.b >> 1) % 4, r = [38, 43, 45, 38][k], q = [[0, 3, 7], [0, 3, 7], [0, 4, 7], [0, 3, 7]][k], roll = c.b % 8 === 7 && c.p > 7; if (c.x ? c.p % (roll ? 2 : 4) === 0 : c.p === 0) kick(c.x ? 'gab' : 'kick', c.t, .55, .15, .16); if (c.x && c.p % 4 === 2) { bass('reese', c.t, r - 5 - (r > 40 ? 12 : 0), .4, c.s * 1.6); for (const n of q) syn('harp', c.t, r + 24 + n, .1, c.s * 1.5); } if (c.x && c.p % 8 === 4) drum('clap', c.t, .5); if (c.p % 4 === 2) drum('open', c.t, .22); if (c.x > 1) drum('hat', c.t, .1);
    if (c.b % 4 === 0 && (c.p === 0 || c.p === 4)) { shot('bell', c.t, .34, { rate: st(c.p ? 74 : 78, 69), to: pump, ec: 1 }); shot('bell', c.t, .2, { rate: st(c.p ? 62 : 66, 69), to: pump }); }
    const T = [[74, 69, 74, 76, 74, 76, 77, 76, 74, null, 81, null, 79, 77, 76, 77], [76, 74, 76, 73, 69, 73, 76, null, 74, null, 69, null, 74, null, null, null], [79, 77, 79, 82, 81, 79, 81, 79, 77, 76, 77, 74, 79, null, 82, null], [81, 79, 77, 79, 77, 76, 77, 76, 74, 73, 74, 76, 74, null, 86, null]][c.b % 4][c.p]; if (T && (c.x || c.b % 2)) { syn('harp', c.t, T - (k === 2 ? 1 * (T === 74 || T === 77) : 0), .27, c.s * 2, { ec: 1 }); shot('tumbi', c.t, .15, { rate: st(T - (k === 2 ? 1 * (T === 74 || T === 77) : 0), 69), to: pump, pan: -.3 }); if (c.x > 1) syn('saw7', c.t, T - (k === 2 ? 1 * (T === 74 || T === 77) : 0), .15, c.s * 1.4, { ec: 1 }); }
    if (roll) drum('sn', c.t, .12 + (c.p - 8) * .04); if (c.p === 0 && c.b % 2 === 0) chord('pad', c.t, q.map(n => r + 12 + n), .12, c.s * 32);
  },
];
let lastTrack = -1;
export function step(i, t, { track = 0, s = .12, calm = false } = {}) { // i counts sixteenths from the start of the zone
  const p = ((i % 16) + 16) % 16, b = Math.max(0, i >> 4), big = track > 0 && track !== 6, brk = big && b % 16 > 7 && b % 16 < 10, x = track === 0 || calm ? 0 : track === 6 ? 2 : b < 1 || brk ? 0 : b < 6 ? 1 : 2;
  if (track !== lastTrack) { if (lastTrack >= 0 && track) drum('crash', t, .4); lastTrack = track; trim.gain.setTargetAtTime([1, .96, .74, .84, .64, .68, .58, .74, .66, .8, .7, .92, .8, .66][track], t, .03); dl.delayTime.setTargetAtTime(Math.min(.9, s * 3), t, .02); }
  else if (big && p === 0 && (b === 1 || b % 16 === 10)) drum('crash', t, .36);
  if (big && !calm && p === 0 && (b === 0 || b % 16 === 9)) drum('rise', t, .3, { rate: 3.3 / (s * 16) });
  if (trimmed) return; if (i >= 0 || !big) PLAY[calm ? 0 : track]({ i: Math.max(0, i), p, b, t, s, x });
}

/* ---- the story's score: one bar per shot, 48 units to the bar, so 3 units are a sixteenth and 2 are an eighth of a 6/8 tarantella ---- */
export const UNIT = 3.2 / 48; let bus = null;
export function endScene() { if (bus) { bus.gain.setTargetAtTime(0, ac.currentTime, .06); bus = null; } }
const _ = 0, D5 = 74, TARANTELLA = { // eighth notes, midi numbers
  7: [D5, 69, D5, 76, D5, 76, 77, 76, D5, 81, _, _, 79, 77, 76, 77, 76, D5, 76, 73, 69, D5, _, _],
  8: [79, 77, 79, 82, 81, 79, 81, 79, 77, D5, _, _, _, _, _, _, _, _, 69, 71, 73, D5, 76, 73],
  9: [D5, 77, D5, 70, D5, 77, 76, 79, 76, 72, 76, 79, 77, 81, 77, D5, 77, 81, 86, _, 81, 77, _, D5],
  10: [69, 73, 76, 69, 73, 76, 70, 74, 77, 70, 74, 77, 72, 75, 78, 72, 75, 78, 73, 76, 79, 82, _, _],
}, ROOTS = { 7: [38, 38, 45, 38], 8: [43, 38, 45, 45], 9: [46, 48, 38, 38], 10: [45, 46, 48, 49] };
export function scene(bar, u, t) {
  if (!bus) { bus = ac.createGain(); bus.connect(dry); } if (lastTrack !== -2) { lastTrack = -2; trim.gain.setTargetAtTime(.8, t, .02); dl.delayTime.setTargetAtTime(.4, t, .02); }
  const o = { to: bus }, at = (...l) => l.includes(u), S = UNIT, pad = (n, v = .15, len = 47) => n.forEach((k, i) => syn('pad', t, k, v, len * S, { ...o, pan: (i - 1.5) * .3 })), bell = (n, v = .2) => shot('bell', t, v, { rate: st(n, 69), ec: 1, ...o }), low = (n, v, len, slide = 0) => bass('s808', t, n, v, len * S, { slide, ...o }), hrp = (n, v, x) => syn('harp', t, n, v, 9 * S, { ec: 1, ...o, ...x }), d = (n, v, x) => drum(n, t, v, { ...o, ...x });
  const tune = m => { if (m[u]) bell(m[u]); };
  if (bar === 0) { if (!u) { pad([50, 57, 62, 65], .17); low(26, .22, 40); } tune({ 0: 74, 18: 77, 24: 76, 36: 69 }); if (u % 12 === 6) hrp([62, 65, 69, 65][u / 12 | 0], .09); }              // the city: wide and quiet
  else if (bar === 1) { if (!u) { pad([46, 58, 62, 65], .17); low(34, .22, 40); } tune({ 0: 74, 18: 70, 24: 72, 36: 65 }); if (u % 3 === 0) hrp([58, 62, 65, 70, 74, 70, 65, 62][(u / 3) % 8], .06 + u * .0016, { pan: Math.sin(u * .26) * .8 }); } // rolling round and round
  else if (bar === 2) { if (!u) { low(31, .5, 44, .5); syn('stab', t, 43, .5, 0, { ec: 1, ...o }); syn('stab', t, 44, .3, 0, o); d('crash', .3); } if (u === 12) pad([43, 50, 55, 58], .12, 35); if (at(24, 36)) bell(u === 24 ? 85 : 79, .15); if (at(24, 27, 36, 39)) d('kick', at(24, 36) ? .7 : .4); } // the hole: a heartbeat
  else if (bar === 3) { if (!u) { pad([45, 57, 61, 64], .11); d('rise', .16, { rate: 1 }); } if (u % 6 === 0) { hrp([57, 58, 61, 58, 64, 61, 58, 57][u / 6], .24); hrp([57, 58, 61, 58, 64, 61, 58, 57][u / 6] - 12, .16); } if (at(0, 12, 24, 36)) { d('kick', .6); low(33, .3, 9); } if (at(12, 36)) d('clap', .25); } // rules going missing, one per beat
  else if (bar === 4 || bar === 5) {
    const w = bar === 5, L = w ? [46, 46, 46, 47, 45, 45, 44, 45] : [50, 50, 53, 50, 56, 53, 50, 49]; if (!u) { pad(w ? [46, 53, 58, 61] : [50, 53, 57, 62], .11); d('crash', .2); }
    if (u % 6 === 0) { hrp(L[u / 6] + 12, .22); syn('saw7', t, L[u / 6], w ? .2 : .11, 5 * S, o); } if (at(0, 18, w ? 30 : 24)) { d(w ? 'gab' : 'kick', w ? .38 : .62); low(w ? 34 : 38 - 12, .32, 8); } if (at(12, 36)) { d('sn', .5); d('clap', .3); } if (u % 6 === 3) d('hat', .12);
    if (w && at(0, 6, 12, 24)) { syn('stab', t, { 0: 58, 6: 59, 12: 58, 24: 57 }[u], .34, 5 * S, { ec: 1, ...o }); } if (w && u === 36) { d('open', .2); } if (w && u > 40) d('sn', .12 + (u - 40) * .03); }                // the Warden gets the brass
  else if (bar === 6) { const M = { 24: 69, 26: 69, 28: 69, 30: 69, 32: 70, 34: 69, 36: 73, 38: 73, 40: 76, 42: 73, 44: 71, 46: 69 }; if (!u) { d('kick', .5); bell(62, .12); } if (u === 12) hrp(62, .22); if (u === 18) hrp(57, .2); if (M[u]) { hrp(M[u], .14 + (u - 24) * .009); shot('tumbi', t, .1 + (u - 24) * .005, { rate: st(M[u], 69), ...o }); } if (at(36, 42)) d('clap', .3); } // everything stops. Then a mandolin
  else if (bar === 12) { if (!u) { low(26, .4, 46, .8); pad([38, 50, 57], .1); } if (at(0, 3, 24, 27)) d('kick', u % 24 ? .3 : .6); if (u === 12) bell(86, .1); if (u === 36) bell(85, .12); if (u === 24) d('rise', .22, { rate: 2.1 }); }                                                            // black screen and a heartbeat
  else if (bar === 14) { if (!u) { pad([50, 57, 62, 66], .1); bell(78, .4); bell(66, .2); } if (u === 9) { bell(74, .4); bell(62, .2); } if (u === 24) { bell(78, .26); } if (u === 33) { bell(74, .26); low(26, .2, 14); } }                                     // the bell
  else if (bar === 15) { const M = { 0: 74, 6: 73, 12: 72, 18: 71 }; if (M[u]) { syn('saw7', t, M[u] - 12, .15, (u === 18 ? 14 : 5) * S, { ec: 1, ...o }); hrp(M[u], .2); } if (u === 18) low(35, .3, 14); if (u === 36) { hrp(74, .26); hrp(66, .2); d('kick', .5); } if (u === 40) { hrp(62, .28); hrp(50, .28); d('clap', .3); } } // no tip
  else if (bar === 13) { const k = u / 6 | 0, r = [50, 51, 53, 54, 56, 57, 59, 61][k]; if (u % 6 === 0) { d('gab', .34); d(k % 2 ? 'sn' : 'clap', .3); syn('stab', t, r, .3, 5 * S, { ec: 1, ...o }); low(r - 24, .3, 5); for (const q of [0, 6, 12]) syn('saw7', t, r + q, .08, 4 * S, o); } if (u % 6 === 3) hrp(r + 24, .2); if (u > 35) d('sn', .06 + (u - 35) * .025, { rate: 1 + (u - 35) * .03 }); if (!u) d('rise', .24, { rate: 1.05 }); } // eight districts, eight hits, each a step higher
  else if (bar < 11) {
    const stop = bar === 8 && u >= 24, out = bar === 10 && u >= 42, n = u % 2 ? 0 : TARANTELLA[bar][u / 2], r = ROOTS[bar][u / 12 | 0], maj = [45, 46, 48].includes(r), full = bar > 8;
    if (n) { hrp(n, .3); shot('tumbi', t, .17, { rate: st(n, 69), pan: -.25, ...o }); if (full) { syn('saw7', t, n, .11, 2 * S, { ec: 1, ...o }); hrp(n + (bar === 9 ? 12 : -12), .12, { pan: .5 }); } if (u % 6 === 0) bell(n, .06); }
    if (bar === 8 && u === 24) { low(33, .38, 20, .5); d('crash', .3); } if (stop || out) return;
    if (u % 12 === 0) { d('kick', .6); low(r - 12 + (r < 40 ? 12 : 0), .3, 5); syn('harp', t, r, .26, 5 * S, o); } if (u % 12 === 6) { d('clap', .32); for (const k of [12, maj ? 16 : 15, 19]) hrp(r + k, .1, { pan: .3 }); if (full) d('kick', .4); }
    if (u % 2 === 0) d('hat', u % 6 ? .08 : .17, { pan: .3, rate: 1.15 }); if (full && u % 12 === 0) for (const k of [12, maj ? 16 : 15, 19]) syn('saw7', t, r + k, .07, 11 * S, o);
    if (bar === 10) { if (!u) d('rise', .3, { rate: 3.3 / 2.8 }); if (u % (u < 24 ? 3 : 2) === 0) d('sn', .08 + u * .009, { rate: 1 + u * .008 }); } }                                                  // the delivery, faster and faster
  else { if (!u) { d('crash', .38); d('gab', .38); low(26, .34, 44); for (const k of [38, 50, 57, 62, 65, 69, 74]) syn('saw7', t, k, .08, 40 * S, { ec: 1, pan: (k % 5 - 2) * .3, ...o }); bell(86, .22); } if (at(12, 14, 16, 18)) hrp({ 12: 86, 14: 81, 16: 77, 18: 74 }[u], .28); if (u === 24) { d('kick', .7); d('clap', .4); hrp(62, .3); hrp(50, .3); bell(74, .2); } } // the title: one big chord, and a wink
}
const on = () => ac && !muted && ac.state === 'running', now = () => ac.currentTime;
let run = 0, runT = 0;
const duck = (depth, hold, back) => { const g = dry.gain, t = now(); g.cancelScheduledValues(t); g.setTargetAtTime(depth, t, .012); g.setTargetAtTime(1, t + hold, back); };
const filt = (f, k, at = 0) => { const p = lp.frequency, t = now() + at; if (!at) p.cancelScheduledValues(t); p.setTargetAtTime(f, t, k); };
const play = (n, v, o) => on() && shot(n, now(), v, o);
export const sfx = {
  hush(v) { if (!ac || trimmed === v) return; trimmed = v; pump.gain.cancelScheduledValues(now()); pump.gain.setValueAtTime(1, now()); }, // called every frame: only a change may clear the dips that kick() has scheduled
  orb(x) { if (!on()) return; const t = now(); run = t - runT < .6 ? Math.min(run + 1, 11) : 0; runT = t; play('orb', .34, { rate: 2 ** ([0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24, 27][run] / 12 - .5), pan: x / 9 }); },
  cut() { if (!on()) return; play('cut', 1); duck(.18, .3, .22); filt(300, .05); filt(18000, .3, .35); },
  open() { if (!on()) return; play('hole', .9); duck(.4, .5, .5); filt(620, .25); },
  nova() { if (!on()) return; play('nova', 1); duck(.12, .5, .45); filt(18000, .05); },
  hit() { if (!on()) return; play('hit', .95); duck(.25, .22, .2); filt(700, .02); filt(18000, .35, .25); },
  crush(x = 0, r = 1) { play('crush', .4, { rate: r * (.8 + Math.random() * .45), pan: x / 8 }); },
  slam(x) { play('slam', .5, { rate: .9 + Math.random() * .2, pan: x / 8 }); },
  any(n, v) { if (!on()) return; play(n, v); if (/roar|scream|shriek|laugh/.test(n)) duck(.3, .5, .4); },
  pass(x, near) { play('pass', near ? .75 : .32, { rate: (near ? 1.15 : .9) + Math.random() * .2, pan: x / 3.5 }); },
  full() { play('full', .5); }, hunt() { if (!on()) return; play('hunt', .85); duck(.45, .5, .4); }, tap() { play('tap', .5); }, no() { play('no', .5); },
  die() { if (!on()) return; play('die', 1); duck(.2, .5, 1); filt(160, .35); },
  reset() { if (ac) { filt(18000, .1); const g = dry.gain; g.cancelScheduledValues(now()); g.setTargetAtTime(1, now(), .1); } },
  engine(vol, speed, lean) { if (!ac) return; const t = now(); eng.v.gain.setTargetAtTime(vol * .075, t, .08); const f = 46 + speed * 16 + Math.abs(lean) * 1.1; eng.a.frequency.setTargetAtTime(f, t, .06); eng.b.frequency.setTargetAtTime(f * 1.012, t, .06); eng.f.frequency.setTargetAtTime(230 + speed * 170 + Math.abs(lean) * 26, t, .06); },
};
