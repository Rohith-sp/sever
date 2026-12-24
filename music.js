// Seven tracks, sequenced live from the instruments in sfx.js.
import { bank, render } from './sfx.js';
export { render };
export let ac = null;
let trimmed = 0;
let fx, eng, trim, pump, dl, out, lp, dry, echo, muted = false;
export const setMute = m => { muted = m; if (ac) out.gain.setTargetAtTime(m ? 0 : .85, ac.currentTime, .03); };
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
  trim = g(1); dry.connect(trim).connect(lp); echo.connect(hp).connect(d).connect(fb).connect(d); d.connect(lp); lp.connect(comp).connect(out).connect(ac.destination);
}
const hz = m => 440 * 2 ** ((m - 69) / 12);
function shot(name, t, vol = 1, { rate = 1, pan = 0, to = fx, len = 0, ec = 0, slide = 0 } = {}) {
  const b = bank[name]; if (!b) return false; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.setValueAtTime(rate, t); if (slide) s.playbackRate.exponentialRampToValueAtTime(rate * slide, t + (len || .3));
  g.gain.setValueAtTime(vol, t); if (len) { g.gain.setValueAtTime(vol, t + len * .8); g.gain.linearRampToValueAtTime(0, t + len);}
  s.connect(g); let n = g; if (pan && ac.createStereoPanner) { n = ac.createStereoPanner(); n.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(n); } n.connect(to); if (ec) n.connect(echo); s.start(t); if (len) s.stop(t + len + .02); return true;
}

/* ---- the soundtrack: a menu piece, one track per zone and one for the Wardens ----
   c.p sixteenth in the bar, c.b bar, c.s seconds per sixteenth, c.x energy 0 (breakdown) to 2 (full) */
export const TRACKS = ['Idle Orbit', 'Ember Drive', 'Ice Breaks', 'Acid Raga', 'Redline Phonk', 'Horizon Rave', 'Warden', 'Dhol Reactor', 'Toccata Overload'];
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
];
let lastTrack = -1;
export function step(i, t, { track = 0, s = .12, calm = false } = {}) { // i counts sixteenths from the start of the zone
  const p = ((i % 16) + 16) % 16, b = Math.max(0, i >> 4), big = track > 0 && track !== 6, brk = big && b % 16 > 7 && b % 16 < 10, x = track === 0 || calm ? 0 : track === 6 ? 2 : b < 1 || brk ? 0 : b < 6 ? 1 : 2;
  if (track !== lastTrack) { if (lastTrack >= 0 && track) drum('crash', t, .4); lastTrack = track; trim.gain.setTargetAtTime([1, .96, .74, .84, .64, .68, .58, .74, .66][track], t, .03); dl.delayTime.setTargetAtTime(Math.min(.9, s * 3), t, .02); }
  else if (big && p === 0 && (b === 1 || b % 16 === 10)) drum('crash', t, .36);
  if (big && !calm && p === 0 && (b === 0 || b % 16 === 9)) drum('rise', t, .3, { rate: 3.3 / (s * 16) });
  if (trimmed) return; if (i >= 0 || !big) PLAY[calm ? 0 : track]({ i: Math.max(0, i), p, b, t, s, x });
}
const on = () => ac && !muted && ac.state === 'running', now = () => ac.currentTime;
let run = 0, runT = 0;
const duck = (depth, hold, back) => { const g = dry.gain, t = now(); g.cancelScheduledValues(t); g.setTargetAtTime(depth, t, .012); g.setTargetAtTime(1, t + hold, back); };
const filt = (f, k, at = 0) => { const p = lp.frequency, t = now() + at; if (!at) p.cancelScheduledValues(t); p.setTargetAtTime(f, t, k); };
const play = (n, v, o) => on() && shot(n, now(), v, o);
export const sfx = {
  hush(v) { if (ac) { trimmed = v; pump.gain.cancelScheduledValues(now()); } },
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
