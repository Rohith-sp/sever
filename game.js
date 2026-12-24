'use strict';
/* Peekabruh
   One rule: things move only while they are out of sight.
   Your thumb puts them out of sight. So does blinking. */

const WW = 360, WH = 600;            // world size, scaled to fit the phone
const THUMB = 46;                    // shadow radius
const SHY_V = 112, GLOM_V = 40;      // speeds in the dark
const SHY_BLINK = 84, GLOM_BLINK = 62; // distance covered in one blink
const HOME = 24, BITE = 19, REACH = 230;
const INK = '#1b1036';
const PAL = ['#ffbe0b', '#3ddbd0', '#ff8fab', '#b8e04a'];

/* s shys, g gloms, h burrow, w walls [x,y,w,h], p pits [x,y,r], l lamplight [x,y,w,h], b seconds per blink */
const LEVELS = [
  { s: [[180, 470]], h: [180, 130], t: 'It freezes when it’s seen. Cover it with your thumb, then drag slowly.' },
  { s: [[90, 510]], h: [90, 110], w: [[0, 300, 235, 24]], t: 'It runs to the middle of your shadow. Go too fast and you’ll lose it.' },
  { s: [[180, 520]], h: [180, 80], p: [[180, 390, 24], [75, 290, 24], [285, 290, 24], [180, 190, 24]], t: 'You can’t see the holes under your thumb. Remember them.' },
  { s: [[70, 520]], h: [290, 90], g: [[180, 300]], t: 'Gloms freeze when they’re seen, too. Don’t cover one for long.' },
  { s: [[180, 520]], h: [180, 80], g: [[70, 250], [290, 250]], b: 7, t: 'You can’t stare forever. When you blink, everything moves. Footprints show where.' },
  { s: [[70, 520], [290, 520]], h: [180, 90], w: [[110, 330, 140, 24]], p: [[60, 220, 24]], b: 9, t: 'Bring everyone home. They can share a thumb.' },
  { s: [[180, 510]], h: [180, 90], l: [[0, 280, 360, 48]], t: 'Thumbs cast no shadow in lamplight. Point the way with your thumb, then tap the eye to blink.' },
  { s: [[70, 520]], h: [290, 80], l: [[0, 330, 360, 46]], g: [[290, 440]], p: [[180, 200, 26]], b: 10, t: 'Gloms can fall in holes. Just saying.' },
  { s: [[60, 530], [120, 530]], h: [300, 80], w: [[0, 420, 230, 22], [130, 240, 230, 22]], g: [[300, 330]], b: 9 },
  { s: [[180, 540]], h: [180, 300], w: [[90, 370, 180, 20], [90, 220, 20, 170], [250, 220, 20, 170]], g: [[180, 110]], p: [[45, 440, 22], [320, 170, 24]], b: 8 },
  { s: [[50, 540], [310, 540]], h: [180, 80], w: [[168, 330, 24, 270]], l: [[0, 250, 360, 44]], g: [[180, 180]], b: 10 },
  { s: [[180, 550], [120, 550], [240, 550]], h: [60, 70], w: [[0, 400, 130, 20], [230, 400, 130, 20], [120, 160, 20, 140]], g: [[60, 300], [300, 120]], p: [[250, 270, 24]], b: 8 },
];

/* ---------- helpers ---------- */
const $ = id => document.getElementById(id);
const hyp = Math.hypot, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const inRect = (x, y, r) => x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3];
const rectDist = (x, y, r) => hyp(x - clamp(x, r[0], r[0] + r[2]), y - clamp(y, r[1], r[1] + r[3]));
const save = (() => { let d = { best: {}, mute: false, last: 0 }; try { Object.assign(d, JSON.parse(localStorage.peekabruh || localStorage.thumbra || '{}')); } catch (e) {} return d; })();
const store = () => { try { localStorage.peekabruh = JSON.stringify(save); } catch (e) {} };

/* ---------- endless levels ---------- */
function reachable(L) {              // flood fill with clearance; lamplight counts as closed
  const S = 12, C = WW / S, R = WH / S, seen = new Uint8Array(C * R);
  const ok = (cx, cy) => { const x = (cx + .5) * S, y = (cy + .5) * S;
    return x > 14 && x < WW - 14 && y > 14 && y < WH - 14 && !L.w.some(r => rectDist(x, y, r) < 15) && !L.p.some(p => hyp(x - p[0], y - p[1]) < p[2] + 17) && !L.g.some(g => hyp(x - g[0], y - g[1]) < 34); };
  const q = [[L.h[0] / S | 0, L.h[1] / S | 0]]; seen[q[0][1] * C + q[0][0]] = 1;
  while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = x + a, v = y + b; if (u >= 0 && v >= 0 && u < C && v < R && !seen[v * C + u] && ok(u, v)) { seen[v * C + u] = 1; q.push([u, v]); } } }
  return L.s.every(s => seen[(s[1] / S | 0) * C + (s[0] / S | 0)]);
}
function makeLevel(n) {
  const k = n - LEVELS.length;
  for (let a = 0; ; a++) {
    const r = rng(n * 977 + a * 131), R = (x, y) => x + r() * (y - x), L = { w: [], p: [], g: [], l: [], s: [] };
    L.h = [R(50, 310), R(60, 110)];
    const ns = 1 + (r() < .5) + (k > 6 && r() < .4), x0 = R(50, 310 - (ns - 1) * 40);
    for (let i = 0; i < ns; i++) L.s.push([x0 + i * 40, 545]);
    for (let i = 0, m = 1 + r() * 3 | 0; i < m; i++) { const y = 180 + i * 105 + R(-15, 15); if (r() < .7) { const w = R(110, 220); L.w.push([r() < .5 ? 0 : WW - w, y, w, 20]); } else L.w.push([R(80, 260), y - 30, 20, R(60, 110)]); }
    for (let i = 0, m = 1 + r() * Math.min(4, 2 + k / 5) | 0; i < m; i++) L.p.push([R(40, 320), R(170, 470), R(20, 27)]);
    for (let i = 0, m = 1 + r() * Math.min(3, 1 + k / 6) | 0; i < m; i++) L.g.push([R(40, 320), R(120, 400)]);
    L.b = Math.max(6, 10 - k * .25);
    const far = (a, b, d) => hyp(a[0] - b[0], a[1] - b[1]) > d;
    if (L.p.every(p => far(p, L.h, 62) && L.g.every(g => far(p, g, 58)) && L.s.every(s => far(p, s, 60)) && L.w.every(w => rectDist(p[0], p[1], w) > p[2] + 6))
      && L.g.every(g => far(g, L.h, 85) && L.s.every(s => far(g, s, 150)) && L.w.every(w => rectDist(g[0], g[1], w) > 18))
      && L.w.every(w => rectDist(L.h[0], L.h[1], w) > 40) && reachable(L)) return L;
  }
}
const getLevel = n => { const L = LEVELS[n] || makeLevel(n); return { w: [], p: [], g: [], l: [], b: 0, ...L }; };

/* ---------- simulation ---------- */
let G = null, clock = 0;
const thumbs = new Map();            // pointerId -> {x,y} in world units
const inLamp = (x, y) => G.L.l.some(r => inRect(x, y, r));

function start(n) {
  const L = getLevel(n);
  G = { n, L, blinks: 0, left: L.b, lid: 0, phase: 'play', pt: 0, over: null,
    shys: L.s.map(s => ({ x: s[0], y: s[1], hx: 0, hy: -1, home: 0, step: 0, seed: s[0] * 7 + s[1] })),
    gl: L.g.map(g => ({ x: g[0], y: g[1], cov: 0, dead: 0, hx: 0, hy: 1, seed: g[0] * 3 + g[1] })) };
  return G;
}
function shadowOver(x, y) {          // nearest thumb hiding this point
  if (inLamp(x, y)) return null;
  let best = null, bd = THUMB - 3;
  for (const t of thumbs.values()) { const d = hyp(t.x - x, t.y - y); if (d < bd) { bd = d; best = t; } }
  return best;
}
function shove(o, r) {               // keep a body out of walls and on the board; true if it hit something
  let hit = false;
  for (const w of G.L.w) {
    const cx = clamp(o.x, w[0], w[0] + w[2]), cy = clamp(o.y, w[1], w[1] + w[3]), dx = o.x - cx, dy = o.y - cy, d = hyp(dx, dy);
    if (d < r) { hit = true;
      if (d > .001) { o.x = cx + dx / d * r; o.y = cy + dy / d * r; }
      else { const s = [[o.x - w[0], -1, 0], [w[0] + w[2] - o.x, 1, 0], [o.y - w[1], 0, -1], [w[1] + w[3] - o.y, 0, 1]].sort((a, b) => a[0] - b[0])[0]; o.x += s[1] * (s[0] + r); o.y += s[2] * (s[0] + r); } }
  }
  const x = clamp(o.x, r, WW - r), y = clamp(o.y, r, WH - r);
  if (x !== o.x || y !== o.y) hit = true; o.x = x; o.y = y; return hit;
}
const out = () => G.shys.filter(s => !s.home);
const pitAt = o => G.L.p.find(p => hyp(o.x - p[0], o.y - p[1]) < p[2] - 2);

function walkBlink(o, d) {           // one slice of a blink walk; turns round at walls
  const x = o.x, y = o.y; o.x += o.hx * d; o.y += o.hy * d;
  if (shove(o, 10)) { if (hyp(o.x - x, o.y - y) < d * .5) { o.hx *= -1; o.hy *= -1; } }
}
function hunt(g, d, reach) {
  let t = null, bd = reach; for (const s of out()) { const e = hyp(s.x - g.x, s.y - g.y); if (e < bd) { bd = e; t = s; } }
  if (!t) return; g.hx = (t.x - g.x) / (bd || 1); g.hy = (t.y - g.y) / (bd || 1);
  g.x += g.hx * Math.min(d, bd); g.y += g.hy * Math.min(d, bd); shove(g, 13);
}
function settle() {                  // holes, burrow, bites
  for (const s of out()) {
    const p = pitAt(s); if (p) return lose('pit', s, p);
    if (hyp(s.x - G.L.h[0], s.y - G.L.h[1]) < HOME) { s.home = clock || .001; sfx.home(); buzz(25); }
  }
  for (const g of G.gl) { if (g.dead) continue;
    if (pitAt(g)) { g.dead = clock || .001; sfx.fall(); buzz([20, 30, 40]); continue; }
    const s = out().find(s => hyp(s.x - g.x, s.y - g.y) < BITE); if (s) return lose('glom', s, g); }
  if (!out().length && !G.over) { G.over = 'win'; G.phase = 'over'; G.pt = 0; }
}
function lose(why, s, by) { for (const q of G.shys) q.cov = false; G.threat = 0; G.over = why; G.phase = 'over'; G.pt = 0; s.gone = 1; G.by = by; why === 'pit' ? sfx.fall() : sfx.bite(); buzz([60, 40, 120]); }
function blink() { if (G && G.phase === 'play') { G.phase = 'close'; G.pt = 0; G.blinks++; sfx.blink(); } }

function step(dt) {
  clock += dt; G.pt += dt;
  if (G.phase === 'play') {
    if (G.L.b) { G.left -= dt; if (G.left <= 0) return blink(); }
    for (const s of out()) {
      const t = shadowOver(s.x, s.y); s.cov = !!t;
      if (t) { const dx = t.x - s.x, dy = t.y - s.y, d = hyp(dx, dy);
        if (d > 5) { s.hx = dx / d; s.hy = dy / d; const m = Math.min(d, SHY_V * dt); s.x += s.hx * m; s.y += s.hy * m; s.step += m;
          if (s.step > 17) { s.step = 0; sfx.step(); buzz(6); } } }
      else if (inLamp(s.x, s.y)) { let bd = 1e9; for (const p of thumbs.values()) { const d = hyp(p.x - s.x, p.y - s.y); if (d < bd && d > 8) { bd = d; s.hx = (p.x - s.x) / d; s.hy = (p.y - s.y) / d; } } }
    }
    const o = out(); for (let i = 0; i < o.length; i++) for (let j = i + 1; j < o.length; j++) { const a = o[i], b = o[j]; if (!a.cov && !b.cov) continue; const dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy) || .01; if (d < 19) { const m = (19 - d) / 2; if (a.cov) { a.x -= dx / d * m; a.y -= dy / d * m; } if (b.cov) { b.x += dx / d * m; b.y += dy / d * m; } } }
    for (const s of o) if (s.cov) shove(s, 10);
    let threat = 0;
    for (const g of G.gl) { if (g.dead) continue; g.cov = !!shadowOver(g.x, g.y); if (!g.cov) continue; hunt(g, GLOM_V * dt, 1e9); let d = 1e9; for (const s of o) d = Math.min(d, hyp(s.x - g.x, s.y - g.y)); threat = Math.max(threat, clamp(1.25 - d / 130, .25, 1)); }
    G.threat = threat; sfx.growl(threat);
    if (threat && (G.gb = (G.gb || 0) - dt) <= 0) { buzz(18 + threat * 35); G.gb = .5 - threat * .34; }
    settle();
  } else if (G.phase === 'close') { G.lid = Math.min(1, G.pt / .15); if (G.pt >= .15) { G.phase = 'dark'; G.pt = 0; G.trav = 0; } }
  else if (G.phase === 'dark') {
    const k = Math.min(dt / .42, 1 - G.trav); G.trav += k;
    for (const s of out()) walkBlink(s, SHY_BLINK * k);
    for (const g of G.gl) if (!g.dead) hunt(g, GLOM_BLINK * k, REACH);
    settle(); if (G.phase === 'dark' && G.trav >= 1 - 1e-9) { G.phase = 'open'; G.pt = 0; }
  } else if (G.phase === 'open') { G.lid = Math.max(0, 1 - G.pt / .2); if (G.pt >= .2) { G.lid = 0; G.phase = 'play'; G.left = G.L.b; } }
  else if (G.phase === 'over') { sfx.growl(0); G.lid = Math.max(0, G.lid - dt / .2); }
}

/* ---------- sound and touch feedback ---------- */
let ac = null, growlG, growlO;
const wake = () => { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); growlG = ac.createGain(); growlG.gain.value = 0; growlO = ac.createOscillator(); growlO.type = 'sawtooth'; growlO.frequency.value = 52; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260; growlO.connect(f).connect(growlG).connect(ac.destination); growlO.start(); } if (ac.state === 'suspended') ac.resume(); };
function tone(f0, f1, len, vol, type = 'sine', at = 0) { if (!ac || save.mute) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .02); }
const sfx = {
  step: () => tone(520 + Math.random() * 160, 300, .045, .09, 'triangle'),
  home: () => [523, 659, 880].forEach((f, i) => tone(f, f * 1.01, .22, .16, 'triangle', i * .08)),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .3, .13, 'triangle', .15 + i * .09)),
  blink: () => tone(170, 55, .22, .4), fall: () => tone(620, 70, .5, .2, 'triangle'),
  bite: () => { tone(120, 40, .3, .4, 'square'); tone(900, 200, .1, .15, 'square', .02); },
  growl: v => { if (ac) { growlG.gain.setTargetAtTime(save.mute ? 0 : v * .2, ac.currentTime, .05); growlO.frequency.setTargetAtTime(44 + v * 30, ac.currentTime, .05); } },
};
const buzz = p => { if (!save.mute && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} };

/* ---------- music ----------
   The score obeys the same rule as the creatures. While you watch, it holds its breath:
   a soft bass and a tick. Hide a creature and its melody wakes up; hide more and they
   harmonise. Gloms bend it sour. Every level grows its own tune from its number. */
const mu = { on: 0, i: 0, next: 0 };
const TUNES = [ // tempo, root, scale, a chord root (scale step) per bar
  { bpm: 92, root: 50, sc: [0, 2, 4, 7, 9], ch: [0, 3, 1, 4] },    // sunny major pentatonic
  { bpm: 84, root: 45, sc: [0, 2, 3, 7, 9], ch: [0, 2, 3, 1] },    // dorian, underwater
  { bpm: 100, root: 48, sc: [0, 3, 5, 7, 10], ch: [0, 1, 3, 2] },  // sneaky minor
  { bpm: 108, root: 47, sc: [0, 1, 5, 7, 8], ch: [0, 1, 4, 3] },   // odd one out
];
function musicGraph() {              // dry bus + dotted echo, through one filter that closes when you blink
  mu.bus = ac.createGain(); mu.lp = ac.createBiquadFilter(); mu.lp.type = 'lowpass'; mu.lp.frequency.value = 7000;
  const comp = ac.createDynamicsCompressor(), dl = ac.createDelay(1), fb = ac.createGain(), wet = ac.createGain(), hp = ac.createBiquadFilter();
  mu.send = ac.createGain(); hp.type = 'highpass'; hp.frequency.value = 350; dl.delayTime.value = .42; fb.gain.value = .38; wet.gain.value = .4;
  mu.dl = dl; mu.send.connect(hp).connect(dl).connect(fb).connect(dl); dl.connect(wet).connect(mu.lp); mu.bus.connect(mu.lp); mu.lp.connect(comp).connect(ac.destination);
  const n = ac.sampleRate * .2 | 0, d = (mu.noise = ac.createBuffer(1, n, ac.sampleRate)).getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
}
const hz = m => 440 * 2 ** ((m - 69) / 12);
const deg = (T, k, oct) => T.root + 12 * (oct + Math.floor(k / 5)) + T.sc[(k % 5 + 5) % 5];
function pluck(m, t, v, len, kind, echo) { // wood: marimba, dark: round bass, glass: high bell
  const parts = kind === 'wood' ? [[1, 1, 'sine'], [3.93, .28, 'sine'], [9.2, .07, 'sine']] : kind === 'glass' ? [[1, 1, 'sine'], [2.76, .35, 'sine']] : [[1, 1, 'triangle'], [2, .2, 'sine']];
  parts.forEach(([k, a, type], j) => { const o = ac.createOscillator(), g = ac.createGain(), l = len / (1 + j * 1.6); o.type = type; o.frequency.value = hz(m) * k; o.detune.value = Math.random() * 8 - 4;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + (kind === 'dark' ? .02 : .004)); g.gain.exponentialRampToValueAtTime(.0004, t + l); o.connect(g); g.connect(mu.bus); if (echo) g.connect(mu.send); o.start(t); o.stop(t + l + .02); });
}
function tick16(t, v, f) { const s = ac.createBufferSource(), g = ac.createGain(), h = ac.createBiquadFilter(); s.buffer = mu.noise; h.type = 'bandpass'; h.frequency.value = f; h.Q.value = 1.2; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0004, t + .06); s.connect(h).connect(g).connect(mu.bus); s.start(t); s.stop(t + .08); }
function motif(n, i) {               // two-bar tune, answered differently every fourth bar; null = rest
  const v = (i >> 6 & 1), r = rng(n * 53 + 11 + v * 7), row = []; let k = 5 + (r() * 3 | 0);
  for (let j = 0; j < 32; j++) { const strong = j % 4 === 0, play = r() < (strong ? .82 : j % 2 ? .22 : .55); k = clamp(k + [-2, -1, -1, 1, 1, 2][r() * 6 | 0], 2, 11); row.push(play ? k : null); }
  return row[i % 32];
}
function playStep(i, t, n, st) {     // one sixteenth. st: {voices, threat}
  const T = TUNES[(n / 4 | 0) % 4], bar = i >> 4, root = T.ch[bar % 4], p = i % 16, beat = 15 / T.bpm;
  if (p === 0 || p === 10 || (p === 7 && bar % 2)) pluck(deg(T, root, -1) - (st.threat > .5 ? 1 : 0), t, p ? .15 : .22, .7, 'dark');
  if (p % 4 === 2) tick16(t, .05, 5200); if (p % 8 === 4) tick16(t, .07, 1900);
  if (p === 0 && bar % 2 === 0) pluck(deg(T, root + 2, 2), t, .035, 2.2, 'glass', 1);
  const k = motif(n, i);
  if (st.voices) {
    if (k !== null) { pluck(deg(T, k, 0) + (st.threat && p % 8 > 4 ? 1 : 0), t, .2, .42, 'wood', 1);
      if (st.voices > 1) pluck(deg(T, k + 2, 0), t + beat * .06, .11, .36, 'wood', 1);
      if (st.voices > 2 && p % 4 === 0) pluck(deg(T, k, 1), t, .06, .9, 'glass', 1); }
    if (p % 2 === 0) tick16(t, .055, 7600);
    if (p % 4 === 3) pluck(deg(T, root + 2 + p % 3, 0), t, .05, .2, 'wood', 1);
  }
  if (st.threat && p % 2 === 0) pluck(T.root - 6 + (p % 4 ? 0 : 1), t, .06 + st.threat * .1, .16, 'dark');
}
function musicState() {
  if (mode === 'title') return { voices: demo.hold > 0 ? 2 : 0, threat: 0 };
  if (mode !== 'play') return { voices: 3, threat: 0 };                     // a level won: the whole band
  if (G.phase !== 'play') return { voices: 0, threat: 0 };
  return { voices: Math.min(3, out().filter(s => s.cov).length), threat: G.threat || 0 };
}
function musicPump() {               // look ahead a little so the beat survives slow frames
  if (!ac || ac.state !== 'running' || save.quiet || save.mute || document.hidden) { mu.on = 0; return; }
  if (!mu.bus) musicGraph();
  const now = ac.currentTime; if (!mu.on) { mu.on = 1; mu.next = now + .06; mu.i = 0; }
  const n = G ? G.n : 0, T = TUNES[(n / 4 | 0) % 4], six = 15 / T.bpm; mu.dl.delayTime.setTargetAtTime(six * 3, now, .1);
  mu.lp.frequency.setTargetAtTime(mode === 'play' && G.lid > .3 ? 230 : 7000, now, mode === 'play' && G.lid > .3 ? .03 : .09);
  while (mu.next < now + .1) { playStep(mu.i, mu.next + (mu.i % 2 ? six * .14 : 0), n, musicState()); mu.i++; mu.next += six; }
}
setInterval(musicPump, 25);

/* ---------- drawing ---------- */
const cv = $('c'), cx = cv.getContext('2d');
let sw, sh, dpr, sc, ox, oy, mode = 'title';
function fit() {
  sw = innerWidth; sh = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2.5);
  cv.width = sw * dpr; cv.height = sh * dpr;
  const st = getComputedStyle($('hud')), top = (parseFloat(st.top) || 0) + 64, bot = 72, h = sh - top - bot;
  sc = Math.min((sw - 12) / WW, h / WH); ox = (sw - WW * sc) / 2; oy = top + (h - WH * sc) / 2;
}
const circ = (x, y, r) => { cx.beginPath(); cx.arc(x, y, r, 0, 7); };
function fuzz(x, y, r, spikes, amp, seed, t) { cx.beginPath(); for (let i = 0; i <= spikes * 2; i++) { const a = i / (spikes * 2) * Math.PI * 2 + seed, k = r + (i % 2 ? amp : 0) * (1 + .35 * Math.sin(seed * 9 + i * 2.3 + t)); cx.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } cx.closePath(); }
function eyes(x, y, hx, hy, r, gap, shut) { for (const s of [-1, 1]) { const ex = x + s * gap, ey = y - 2; if (shut) { cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.lineCap = 'round'; cx.beginPath(); cx.arc(ex, ey - 1, r * .7, .3, 2.84); cx.stroke(); } else { cx.fillStyle = '#fff'; circ(ex, ey, r); cx.fill(); cx.fillStyle = INK; circ(ex + hx * r * .45, ey + hy * r * .45, r * .5); cx.fill(); } } }
function shy(s, k = 1) { const t = clock * 2; cx.fillStyle = INK; fuzz(s.x, s.y, 11 * k, 13, 4 * k, s.seed, t); cx.fill(); eyes(s.x, s.y, s.hx, s.hy, 4.6 * k, 5 * k, Math.sin(clock * 1.1 + s.seed) > .985); }
function glom(g, k = 1) { cx.fillStyle = '#d3123f'; fuzz(g.x, g.y, 13 * k, 9, 8 * k, g.seed, 0); cx.fill();
  cx.fillStyle = '#fff'; circ(g.x, g.y - 3 * k, 6 * k); cx.fill(); cx.fillStyle = INK; circ(g.x + g.hx * 2.6 * k, g.y - 3 * k + g.hy * 2.6 * k, 2.8 * k); cx.fill();
  cx.beginPath(); for (let i = 0; i < 6; i++) cx.lineTo(g.x + (-7.5 + i * 3) * k, g.y + (i % 2 ? 9 : 5) * k); cx.strokeStyle = '#fff'; cx.lineWidth = 2 * k; cx.lineJoin = 'round'; cx.stroke(); }

function prints(s) {                 // where the next blink will take it
  const o = { x: s.x, y: s.y, hx: s.hx, hy: s.hy }; cx.fillStyle = INK; cx.globalAlpha = .5;
  for (let i = 1; i <= 21; i++) { walkBlink(o, 4); if (i % 3 === 0 && hyp(o.x - s.x, o.y - s.y) > 15) { const e = (i / 3 % 2 ? 1 : -1) * 3; circ(o.x - o.hy * e, o.y + o.hx * e, 2); cx.fill(); } }
  cx.globalAlpha = 1;
}
function board() {
  const L = G.L, t = clock;
  for (const r of L.l) { cx.fillStyle = '#fffbe6'; cx.fillRect(...r); cx.strokeStyle = '#fffbe6'; cx.lineWidth = 2.5; cx.lineCap = 'round'; for (let x = r[0] + 9; x < r[0] + r[2]; x += 18) { const j = 5 + 2 * Math.sin(t * 3 + x); cx.beginPath(); cx.moveTo(x, r[1] - 4); cx.lineTo(x, r[1] - 4 - j); cx.moveTo(x, r[1] + r[3] + 4); cx.lineTo(x, r[1] + r[3] + 4 + j); cx.stroke(); } }
  for (const p of L.p) { cx.fillStyle = INK; fuzz(p[0], p[1], p[2] - 1, 11, 4, p[0], 0); cx.fill(); cx.strokeStyle = getBg(); cx.globalAlpha = .4; cx.lineWidth = 2; for (const k of [.68, .36]) { circ(p[0], p[1], p[2] * k); cx.stroke(); } cx.globalAlpha = 1; }
  const [hx, hy] = L.h; // burrow
  cx.fillStyle = '#7a3e12'; cx.beginPath(); cx.moveTo(hx - 36, hy + 20); cx.bezierCurveTo(hx - 34, hy - 38, hx + 34, hy - 38, hx + 36, hy + 20); cx.closePath(); cx.fill();
  cx.fillStyle = '#ffd98a'; cx.beginPath(); cx.moveTo(hx - 17, hy + 20); cx.lineTo(hx - 17, hy + 4); cx.arc(hx, hy + 4, 17, Math.PI, 0); cx.lineTo(hx + 17, hy + 20); cx.closePath(); cx.fill();
  cx.strokeStyle = '#3f8f2f'; cx.lineWidth = 3; cx.lineCap = 'round'; for (const [a, b] of [[-14, -5], [-10, 1], [13, 4]]) { cx.beginPath(); cx.moveTo(hx + a, hy - 20); cx.lineTo(hx + a + b, hy - 31); cx.stroke(); }
  for (const w of L.w) { cx.fillStyle = '#41207a'; cx.beginPath(); cx.roundRect(w[0], w[1], w[2], w[3], 6); cx.fill(); cx.fillStyle = '#7443c4'; cx.beginPath(); cx.roundRect(w[0], w[1], w[2], w[3] - 6, 6); cx.fill(); }
  const calm = G.phase === 'play' || G.phase === 'open';
  if (calm) for (const g of G.gl) if (!g.dead && (L.b || L.l.length)) { cx.strokeStyle = '#d3123f'; cx.globalAlpha = .55; cx.lineWidth = 2; cx.setLineDash([5, 7]); circ(g.x, g.y, GLOM_BLINK + BITE); cx.stroke(); cx.setLineDash([]); cx.globalAlpha = 1; }
  if (calm && (L.b || L.l.length)) for (const s of out()) prints(s);
  for (const s of G.shys) { if (!s.home) { const k = s.gone ? Math.max(0, 1 - G.pt * 3) : 1; if (k) shy(s, k); } else { const a = clock - s.home; if (a < .3) shy(s, 1 - a / .3); else { const i = G.shys.filter(q => q.home).indexOf(s), n = G.shys.length; eyes(hx + (i - (n - 1) / 2) * 11, hy + 9, 0, 0, 2.6, 2.7, false); } } }
  for (const g of G.gl) { const k = g.dead ? Math.max(0, 1 - (clock - g.dead) * 3) : G.over === 'glom' && G.by === g ? 1 + .35 * Math.sin(Math.min(G.pt * 8, 3.14)) : 1; if (k) glom(g, k); }
}
const getBg = () => PAL[mode === 'title' ? 0 : (G.n / 4 | 0) % 4];
function blob(x, y, r, threat) { cx.beginPath(); for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, k = r + Math.sin(a * 5 + clock * 2) * 1.5 + (threat ? (i % 2 ? 1 : -1) * threat * 5 * (.6 + .4 * Math.sin(clock * 24 + i)) : 0); cx.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } cx.closePath(); }
const LIDC = '#ff5d3a';
function lids(k) {                   // full-screen eyelids
  if (k <= 0) return; const e = k * k * (3 - 2 * k), H = sh * .5 * e, bow = (sh * .13 * (1 - e) + 14) * Math.min(1, k * 3);
  for (const d of [1, -1]) { const y0 = d > 0 ? 0 : sh, y = y0 + d * H; cx.fillStyle = LIDC; cx.beginPath(); cx.moveTo(0, y0 - d * 20); cx.lineTo(0, y + d * bow * .4); cx.quadraticCurveTo(sw / 2, y - d * bow * .5, sw, y + d * bow * .4); cx.lineTo(sw, y0 - d * 20); cx.fill();
    if (d > 0) { cx.strokeStyle = INK; cx.lineWidth = 7; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(0, y + bow * .4); cx.quadraticCurveTo(sw / 2, y - bow * .5, sw, y + bow * .4); cx.stroke(); cx.lineWidth = 5; for (let i = 0; i < 9; i++) { const u = (i + .5) / 9, x = u * sw, yy = y + bow * .4 - 4 * u * (1 - u) * bow * .45; cx.beginPath(); cx.moveTo(x, yy); cx.quadraticCurveTo(x + (u - .5) * 26, yy + 18, x + (u - .5) * 64, yy + 30); cx.stroke(); } } }
}
const eyeC = $('eye').getContext('2d');
function drawEye() {                 // the blink button: lids droop as time runs out
  const c = eyeC, k = G.L.b ? clamp(G.left / G.L.b, 0, 1) : 1, open = (.18 + .82 * k) * (1 - G.lid); c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 84, 48);
  const shape = o => { c.beginPath(); c.moveTo(8, 25); c.quadraticCurveTo(42, 25 - 38 * o, 76, 25); c.quadraticCurveTo(42, 25 + 34 * o, 8, 25); c.closePath(); };
  shape(1); c.fillStyle = LIDC; c.fill(); c.save(); shape(open); c.fillStyle = '#fff'; c.fill(); c.clip(); c.fillStyle = INK; c.beginPath(); c.arc(42, 24, 10.5, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(46, 20, 3, 0, 7); c.fill(); c.restore();
  shape(1); c.strokeStyle = INK; c.lineWidth = 4; c.lineJoin = 'round'; c.stroke();
}
function draw() {
  const bg = getBg(); cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.fillStyle = bg; cx.fillRect(0, 0, sw, sh);
  cx.save(); cx.translate(ox, oy); cx.scale(sc, sc);
  if (mode === 'title') { shy(demo, 3.2); }
  else { // dotted ground so the board edge reads
    cx.fillStyle = INK; cx.globalAlpha = .1; for (let y = 15; y < WH; y += 30) for (let x = 15; x < WW; x += 30) { circ(x, y, 2); cx.fill(); } cx.globalAlpha = 1; board(); }
  if (thumbs.size && (mode === 'title' || G.phase !== 'over')) {
    cx.save(); if (mode !== 'title' && G.L.l.length) { cx.beginPath(); cx.rect(-500, -500, 2000, 2000); for (const r of G.L.l) cx.rect(...r); cx.clip('evenodd'); }
    cx.fillStyle = INK; for (const t of thumbs.values()) { blob(t.x, t.y, mode === 'title' ? 62 : THUMB, mode === 'title' ? 0 : G.threat); cx.fill(); } cx.restore();
    if (mode !== 'title') { cx.save(); cx.beginPath(); for (const r of G.L.l) cx.rect(...r); cx.clip(); cx.strokeStyle = INK; cx.lineWidth = 2; cx.globalAlpha = .5; if (G.L.l.length) for (const t of thumbs.values()) { circ(t.x, t.y, THUMB); cx.stroke(); } cx.restore(); }
  }
  cx.restore();
  if (mode === 'play') { let k = G.lid; if (G.phase === 'play' && G.L.b && G.left < 1.6) k = .1 * (1 - G.left / 1.6); lids(k); drawEye(); }
}

/* ---------- screens ---------- */
const demo = { x: 180, y: 290, hx: 0, hy: 0, seed: 1.7, hold: 0 };
const hint = t => { $('hint').textContent = t || ''; };
const labels = () => { $('bSound').textContent = save.mute ? 'Sound off' : 'Sound on'; $('bMusic').textContent = save.quiet ? 'Music off' : 'Music on'; };
const unlocked = n => n === 0 || save.best[n - 1] != null;
function play(n) { mode = 'play'; start(n); thumbs.clear(); save.last = n; store(); document.documentElement.style.setProperty('--bg', getBg());
  for (const i of ['title', 'levels', 'win']) $(i).hidden = true; $('hud').hidden = false; $('lvl').textContent = n < LEVELS.length ? 'Level ' + (n + 1) : 'Endless ' + (n - LEVELS.length + 1);
  $('bEye').style.visibility = G.L.b || G.L.l.length ? '' : 'hidden'; hint(G.L.t); fit(); }
function levels() { const g = $('grid'); g.textContent = ''; LEVELS.forEach((_, n) => { const b = document.createElement('button'); b.textContent = n + 1; b.disabled = !unlocked(n); if (save.best[n] != null) b.className = 'done'; b.onclick = () => play(n); g.append(b); });
  let e = LEVELS.length; while (save.best[e] != null) e++; const b = document.createElement('button'); b.className = 'endless'; const ok = unlocked(LEVELS.length); b.textContent = ok ? 'Endless ' + (e - LEVELS.length + 1) : 'Endless opens after level ' + LEVELS.length; b.disabled = !ok; b.onclick = () => play(e); g.append(b);
  labels(); $('bBack').textContent = mode === 'title' ? 'Back' : 'Resume'; $('levels').hidden = false; sfx.growl(0); }
function finish() { // called once per level end
  if (G.over !== 'win') { play(G.n); return; }
  const b = save.best[G.n], first = b == null, better = first || G.blinks < b; if (better) save.best[G.n] = G.blinks; store();
  const w = n => n + (n === 1 ? ' blink' : ' blinks'); mode = 'won'; sfx.win(); hint('');
  $('winH').textContent = G.shys.length > 1 ? 'Everyone’s home' : 'Home safe';
  $('winP').textContent = !G.L.b && !G.L.l.length ? '' : !G.blinks ? 'You never blinked.' : w(G.blinks) + (first ? '' : better ? ', a new best' : '. Your best is ' + b);
  $('win').hidden = false; }
$('bMenu').onclick = levels; $('bLevels').onclick = () => { wake(); levels(); };
$('bBack').onclick = () => { $('levels').hidden = true; };
$('bRetry').onclick = () => play(G.n); $('bAgain').onclick = () => play(G.n); $('bNext').onclick = () => play(G.n + 1);
$('bEye').addEventListener('pointerdown', e => { e.preventDefault(); wake(); if (mode === 'play') blink(); });
$('bSound').onclick = () => { save.mute = !save.mute; store(); labels(); };
$('bMusic').onclick = () => { save.quiet = !save.quiet; store(); labels(); };

/* ---------- input ---------- */
const at = e => ({ x: (e.clientX - ox) / sc, y: (e.clientY - oy) / sc });
cv.addEventListener('pointerdown', e => { e.preventDefault(); wake(); thumbs.set(e.pointerId, at(e)); });
addEventListener('pointermove', e => { if (thumbs.has(e.pointerId)) thumbs.set(e.pointerId, at(e)); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => thumbs.delete(e.pointerId));
for (const n of ['pointerup', 'touchend', 'click']) addEventListener(n, wake);
for (const n of ['contextmenu', 'gesturestart']) document.addEventListener(n, e => e.preventDefault());
document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
addEventListener('resize', fit);
document.addEventListener('visibilitychange', () => { thumbs.clear(); sfx.growl(0); if (ac) document.hidden ? ac.suspend() : ac.resume(); });

/* ---------- loop ---------- */
let last = 0, acc = 0; const DT = 1 / 120;
function tick(ms) {
  requestAnimationFrame(tick); const d = Math.min(.1, (ms - last) / 1000); last = ms;
  if (window.HOLD || !$('levels').hidden) return;
  if (mode === 'title') { clock += d; let near = false; for (const t of thumbs.values()) { const dx = t.x - demo.x, dy = t.y - demo.y, l = hyp(dx, dy) || 1; if (l < 62) near = true; }
    demo.hx = Math.cos(clock * .9); demo.hy = Math.sin(clock * 1.3) * .6; demo.hold = near ? demo.hold + d : 0; if (near && Math.random() < d * 9) { sfx.step(); buzz(6); }
    if (demo.hold > .9) { demo.hold = 0; let n = 0; while (n < LEVELS.length && save.best[n] != null) n++; play(n === LEVELS.length ? save.last : n); } }
  else { acc += d; while (acc >= DT) { acc -= DT; if (mode === 'play') step(DT); else clock += DT; } if (mode === 'play' && G.phase === 'over' && G.pt > (G.over === 'win' ? .55 : .9)) finish(); }
  draw();
}
if (!(matchMedia('(any-pointer:coarse)').matches || navigator.maxTouchPoints > 0)) { $('title').hidden = true; $('desk').hidden = false; $('url').textContent = location.href; $('bCopy').onclick = () => navigator.clipboard.writeText(location.href).then(() => { $('bCopy').textContent = 'Copied'; }); }
fit(); requestAnimationFrame(tick);
