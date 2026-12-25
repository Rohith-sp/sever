import * as T from './gl.js';
import * as X from './shaders.js';
import * as M from './music.js';
import { daily, dayName } from './daily.js';
import { card, rank } from './card.js';
import { MULTIPLAYER, STORY, ENDING, ZONES, MODES, SHIPS, MISSIONS, WHY } from './data.js';
import { director } from './chaos.js';

/* Sever
   The track is measured in beats. Cutting always removes exactly four, so the world stays on the music. */
const U = 22, C = U * 4, LOOP = 32, REC = 8, CITY = 360;
const $ = i => document.getElementById(i), rnd = Math.random, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k * k * (3 - 2 * k), LANE = i => -5.8 + i * 2.9;
const ANY = ZONES.length - 1; // the number of the last stage, Anything
// a save that was edited or damaged must never stop the game from opening
const FRESH = {}, tidy = d => {
  for (const k in FRESH) if (FRESH[k] !== null && (typeof d[k] !== typeof FRESH[k] || Array.isArray(d[k]) !== Array.isArray(FRESH[k]) || d[k] === null || typeof d[k] === 'number' && !Number.isFinite(d[k]))) d[k] = structuredClone(FRESH[k]);
  d.reach = clamp(d.reach | 0, 0, ANY); d.mode = clamp(d.mode | 0, 0, 2); d.gfx = clamp(d.gfx | 0, 0, 4); if (![0, 30, 60].includes(d.cap)) d.cap = 0; if (typeof d.calm !== 'boolean') d.calm = null; d.auto = d.auto && clamp(d.auto, .5, 1); d.track = clamp(d.track | 0, 0, M.TRACKS.length - 1); d.light = Math.max(0, d.light); d.sens = clamp(d.sens, .5, 2); d.own = d.own.filter(i => SHIPS[i]); if (!d.own.includes(0)) d.own.push(0); if (!SHIPS[d.ship]) d.ship = 0;
  if (d.echo && !(Array.isArray(d.echo) && d.echo.length === LOOP * REC && d.echo.every(Number.isFinite))) d.echo = null; if (d.dm && !(d.dm.c && Array.isArray(d.dm.done))) d.dm = null;
};
const save = (() => { let d = { best: 0, echo: null, mute: false, cutOk: 0, holeOk: 0, light: 0, own: [0], ship: 0, reach: 0, count: {}, done: [], day: '', dayBest: 0, quiet: false, track: 0, any: 0, v: 2, scare: null, tut: 0, mode: 0, clear: {}, pre: 0, found: [], story: 0, home: [], aid: [0, 0], dm: null, won: '', streak: 0, fails: {}, still: false, hard: false, sens: 1, gfx: 0, soft: false, cap: 0, calm: null, fps: false, auto: 0, cool: 0, top: {}, log: {}, sent: 0 }; Object.assign(FRESH, structuredClone(d)); try { const old = JSON.parse(localStorage.sever4 || '{}') || {};
  if (old.tut !== undefined && !old.v) { if (old.reach === 5) old.any = 1; if (Array.isArray(old.found)) old.found = old.found.map(k => k === 5 ? 30 : k); if (old.fails?.[5]) { old.fails[30] = old.fails[5]; delete old.fails[5]; } } // before the five extra stages, Anything was number 5
  Object.assign(d, old); d.v = 2; tidy(d); for (const k of ['sever3', 'sever2', 'sever', 'peekabruh', 'thumbra']) localStorage.removeItem(k); } catch (e) {} return d; })();
// Text starts large and steps down only until the screen's content fits, so every phone gets the biggest type it can hold.
const squash = s => {
  if (s.hidden) return; let z = 1.35; const set = () => { s.style.zoom = z; s.style.setProperty('--z', z); }; set();
  const spills = () => { const a = s.getBoundingClientRect(); if (s.id === 'tut') return a.bottom > innerHeight * (s.className ? .9 : .33); for (const e of s.querySelectorAll('h1,h2,p,b,button,li,strong,input,small')) { const r = e.getBoundingClientRect(); if (r.width && (r.left < a.left + 6 || r.right > a.right - 6 || r.top < a.top + 6 || r.bottom > a.bottom - 8)) return true; } return false; };
  while (z > .8 && spills()) { z = Math.round((z - .05) * 100) / 100; set(); }
};
const boxes = [...document.querySelectorAll('section:not(#turn),#tut')], squashAll = () => boxes.forEach(squash);
{ const seen = new MutationObserver(l => new Set(l.map(m => (m.target.nodeType === 1 ? m.target : m.target.parentElement)?.closest('section,#tut'))).forEach(s => s && squash(s))); boxes.forEach(s => seen.observe(s, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden'] })); document.fonts?.ready.then(squashAll); addEventListener('resize', squashAll); addEventListener('orientationchange', () => setTimeout(squashAll, 300)); }
const store = () => { try { localStorage.sever4 = JSON.stringify(save); } catch (e) {} };
// Haptics. A phone plays one pattern at a time and a new one cancels the last, so small ticks (`soft`) wait for big hits to finish.
let buzzEnd = 0;
const buzz = (p, soft) => {
  if (save.still || !navigator.vibrate) return; const now = performance.now(); if (soft && now < buzzEnd) return;
  const k = save.hard ? 1.7 : 1, q = [].concat(p).map((v, i) => i % 2 ? v : Math.round(v * k)); buzzEnd = now + q.reduce((a, b) => a + b, 0) + (soft ? 0 : 60); try { navigator.vibrate(q); } catch (e) {}
};
const HAP = { roar: [220, 40, 180, 40, 120], roar2: [60, 50, 60, 50, 60, 50, 300], shriek: [30, 20, 30, 20, 30, 20, 160], scream: [260, 30, 200], laugh: [50, 90, 50, 90, 50, 90, 50, 90, 120], whisper: [12, 90, 12, 60, 12, 120, 20], horn: [70, 60, 70, 60, 220], glitch: [15, 20, 40, 15, 10, 30, 60], ding: [20, 50, 20], full: [20, 30, 20, 30, 60] };

/* ================= simulation ================= */
let G, mode = 'title';
let gs0 = 1; const gr = () => { gs0 = gs0 + 0x6D2B79F5 | 0; let t = Math.imul(gs0 ^ gs0 >>> 15, 1 | gs0); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function reset(auto, zone = 0, seed = 0, diff) { const daily = !!seed && diff === undefined; // diff: a dare brings its own difficulty, and is not a daily
  const ship = SHIPS[save.ship], md = diff ?? (auto || seed ? 1 : save.mode); gs0 = seed ||= 1 + (rnd() * 1e9 | 0);
  G?.c?.stop(); M.sfx.hush(0); G = { auto, war: null, fin: null, won: 0, dl: null, odd: 0, md, mo: MODES[md], hardW: 0, pre: 0, preAt: 0, tut: null, steerK: 1, homing: 0, fps: 0, bob: 0, wrong: 0, hush: 0, q: {}, hits: [], idle: 0, roll: 0, rev: 0, size: 1, surge: 0, eye: 0, look: ANY, trk: 8, c: null, zone, zb: 0, a0: 0, ship, max: ship.hull + MODES[md].hull, daily, seed, z0: zone, foe: 0, boss: null, chain: 0, near: 0, holo: 0, holes: 0, ncut: 0, lights: 0, wardens: 0, fed: 0, clean: 0, cleanBest: 0, chainBest: 1, b: 0, bpm: 126, ts: 1, D: 0, x: 0, tx: 0, vx: 0, y: 0, score: 0, hull: ship.hull + MODES[md].hull, inv: 0, cuts: 3, lock: 0, used: 0, cold: 0, goal: 0, home: 0, orbs: 0, sev: 0, crushed: 0, killed: 0,
    haz: [], coins: [], gaps: [], ech: [], rec: new Float32Array(LOOP * REC), ri: -1, loop: 0, gen: 0, lane: 2, lastGap: 0,
    cut: null, cityOff: 0, cityCut: null, hole: null, shake: 0, kickCam: 0, flash: 0, hit: 0, wave: 0, dead: 0, t: 0, slow: false };
  if (!auto && save.echo) G.ech.push({ rec: save.echo, i: 0, born: 4, soft: 1 });
}
// Easy is one long slope: 0 at the first beat of the first zone, 1 at the last Warden, with no jump between zones
const climb = (b = G.b) => clamp((G.zone + clamp((b - G.zb) / 64, 0, 1)) / ANY, 0, 1);
const tempo = () => { const t = (G.b - (G.zone === ANY ? G.a0 : G.zb)) / 32; return (G.war ? 126 + Math.min(50, G.b / 5) : G.zone === ANY ? 126 + Math.min(46, Math.max(0, t) * 4) : G.md === 0 ? 106 + climb() * 54 : Math.min(176, 116 + Math.min(G.zone, 4) * 6 + Math.max(0, G.zone - 4) * 2.5 + G.mo.bpm - 4 + clamp(t, 0, 3) * 6)) + G.surge; }; // the last stage starts calm and climbs for minutes
const rel = d => { const c = G.cut; let r = d - G.D; if (c && d >= c.d1) r -= C * ease(c.p); return r; };

// one row with one safe lane, s. The first four belong to the late stages, 4 to Event Horizon, 5 to Ember Ring
function obstacle(kind, d, s, fill, rnd) {
  const put = (i, o) => G.haz.push({ k: 'b', d, x: LANE(i), w: 2.5, h: 2.6 + rnd() * 2.6, z: 1.6, s: rnd(), ...o });
  if (kind === 0) { const far = (s + 2 + (rnd() * 2 | 0)) % 5, both = rnd() < .4; for (let i = 0; i < 5; i++) if (i !== s || !both) put(i, { w: 2.92, h: 5.6, z: 1.1, fk: i === s || both && i === far ? 1 : 0, opt: both }); } // a solid row in which one wall is only a hologram
  else if (kind === 1) { const e = LANE(s), mk = (a, c, dir) => { const w = c - a; if (w > .5) G.haz.push({ k: 'b', d, x: (a + c) / 2 - dir * (w * .7 + 1), w, h: 4.4 + rnd(), z: 2, s: rnd(), jaw: 1, sl: dir * (w * .7 + 1) }); }; mk(-7.6, e - 1.5, 1); mk(e + 1.5, 7.6, -1); } // two jaws that shut around one lane
  else if (kind === 2) { let n = 0; for (let i = 0; i < 5; i++) if (i !== s && (n < 2 || rnd() < fill * .7)) { put(i, { d: d + U * .3, w: 1.7, h: 3, z: U * .5, las: 1, first: !n }); n++; } } // whole lanes that light up, then fire
  else if (kind === 3) { for (let i = 0; i < 5; i++) if (i !== s && rnd() < .92 * fill) put(i, { w: 2.6, h: 4.2, z: 1.4, dim: 1 }); }                                    // walls that vanish as you reach them
  else if (kind === 4) { const dir = rnd() < .5 ? 1 : -1; for (let i = 0; i < 5; i++) if (i !== s && rnd() < .95 * fill) put(i, { h: 4.6, z: 1.4, tk: dir }); }          // time stutters: the row jumps a lane and back on every beat
  else for (let i = 0; i < 5; i++) if (i !== s && rnd() < .85 * fill) put(i, { w: 1, h: 2, z: 1.4, gr: 1 });                                                            // fires that swell as you get near
}
function genBar() {
  const rnd = gr, n = G.gen / 4, zq = G.pre ? 0 : (G.gen - G.zb) / 32, o5 = G.zone === ANY, zl = o5 && !G.pre ? (G.gen - G.a0) / 32 : zq, Z = G.pre ? 1 : o5 ? clamp(zl * 1.1 | 0, 0, 4) : G.zone, q = o5 || G.pre || G.war ? 1 : clamp((G.gen - G.zb) / 60, 0, 1), slope = !o5 && !G.war && G.md === 0 ? climb(G.gen) : -1, mo = o5 ? MODES[1] : slope < 0 ? { ...G.mo, fill: G.mo.fill * (.78 + q * .27), dense: G.mo.dense * (.35 + q * .8) } : { ...G.mo, fill: .55 + slope * .35, dense: .1 + slope * .9, door: rnd() < (slope - .35) * 1.4 ? 0 : 1, gap: slope < .15 ? 2 : slope < .6 ? 1 : 0 }, L = Math.min(Z, 4) + Math.max(0, Z - 4) * .2 + Math.max(0, zl) * (o5 ? .25 : 1) + (o5 ? 0 : G.md - 1) * .6, quiet = !G.war && zq > 1.85 && !(G.boss && G.boss.dead), at = b => (G.gen + b) * U;
  const block = (b, i, o) => G.haz.push({ k: 'b', d: at(b), x: LANE(i), w: 2.5, h: 2.6 + rnd() * 2.6, z: 1.6, s: rnd(), ...o });
  const walk = m => { G.lane = clamp(G.lane + (rnd() * (2 * m + 1) | 0) - m, 0, 4); return G.lane; };
  // lights come in shapes. Each one starts and ends on the safe lane, so following it never leads into a wall; none repeats twice running
  const lit = (b, x) => G.coins.push({ d: at(b), x: Math.abs(x) > 6.3 ? Math.sign(x) * (12.6 - Math.abs(x)) : x, s: rnd() }), fresh = n => { let k; do k = rnd() * n | 0; while (k === G.shape); return G.shape = k; };
  const coins = (a, b, la, lb) => {
    const w = b - a, mid = LANE(la) + LANE(lb), side = Math.abs(mid) > 4 ? -Math.sign(mid) : rnd() < .5 ? 1 : -1, P = k => LANE(la) + (LANE(lb) - LANE(la)) * ease(k), put = (k, off = 0) => lit(a + w * k, P(k) + off), hump = k => Math.sin(k * Math.PI), wave = k => Math.sin(k * 2 * Math.PI);
    if (w < 1.5) { if (rnd() < .75) for (const k of [.25, .5, .75]) put(k, hump(k) * side * 1.1); return; }
    const A = 2.6 + rnd() * 1.6; switch (fresh(7)) {
      case 0: for (let i = 1; i < 7; i++) put(i / 7, hump(i / 7) * side * A); break;                                        // bow
      case 1: for (let i = 1; i < 7; i++) put(i / 7, hump(i / 7) * (i % 2 ? 1.7 : -1.7)); break;                            // zigzag
      case 2: for (let i = 1; i < 8; i++) put(i / 8, wave(i / 8) * side * A * .85); break;                                  // S-bend
      case 3: for (let i = 1; i < 6; i++) for (const q of [1, -1]) if (i !== 3 || q > 0) put(i / 6, wave(i / 6) * q * 2.1); break; // two strands crossing
      case 4: for (const [k, o] of [[.36, 0], [.5, -1.5], [.5, 0], [.5, 1.5], [.64, 0]]) put(k, o); break;                  // diamond
      case 5: for (const [k, o] of [[.3, -2.9], [.3, 2.9], [.43, -1.5], [.43, 1.5], [.56, 0], [.7, 0]]) put(k, o); break;   // arrow
    }                                                                                                                       // and sometimes nothing at all
  };
  const figure = () => { const q = rnd() * 6.28, side = rnd() < .5 ? 1 : -1; switch (fresh(5)) {                            // open road: bigger figures, four beats long
    case 0: for (let i = 0; i < 14; i++) lit(i / 3.6, Math.sin(q + i * .5) * 5.4); break;                                   // slalom
    case 1: for (let i = 0; i < 12; i++) { const t = i / 12 * 6.283; lit(1.9 + Math.cos(t) * 1.05, Math.sin(t) * 4.8); } break; // ring
    case 2: for (let i = 0; i < 9; i++) for (const s of [1, -1]) lit(i / 2.3, s * Math.cos(i * .62) * 4.4); break;          // helix
    case 3: for (let i = 0; i < 12; i++) lit(i / 3.1, side * (-5.8 + (i >> 1) * 2.3)); break;                               // staircase across the road
    case 4: for (let r = 0; r < 3; r++) for (const [k, o] of [[0, 0], [.18, -1.4], [.18, 1.4], [.36, 0]]) lit(.3 + r * 1.25 + k, side * (r - 1) * 4 + o); break; // three diamonds
  } };
  // the four late obstacles. In every row one lane is safe, and the lights lead to it
  const special = kind => { const step = kind !== 1 && kind !== 2 && kind !== 4 && q > .5 && rnd() < mo.dense * .5 ? 1 : 2; let prev = G.lane; for (let b = 0; b < 4; b += step) { const s = walk(step > 1 ? 2 : 1); obstacle(kind, at(b), s, mo.fill, rnd); coins(b - step, b, prev, s); prev = s; } };
  const calm = G.auto ? 1 : 2; if (G.menu || G.tut || G.fin || G.goal) { G.gen += 4; return; }
  if (quiet) figure();
  else if (n < calm) figure();
  else if (n - G.lastGap >= (G.war || o5 ? 3 : 4) + mo.gap && n >= calm + 1 && (n - G.lastGap >= 6 + mo.gap || rnd() < .5)) { G.lastGap = n; G.gaps.push({ a: at(1), b: at(2.5) }); }
  else if (!G.pre && !G.war && Z > 4 && Z < ANY && rnd() < .45 + q * .45) special(Z === ANY - 1 ? rnd() * 5 | 0 : Z - 5);
  else if (!G.pre && !G.war && !o5 && (Z === 0 || Z === 4) && rnd() < .3 + q * .5) special(Z ? 4 : 5);
  else if (o5 && !G.pre && zl > 2 && rnd() < .3) special(rnd() * 6 | 0);
  else {
    // before the last stage each trick stays in its own district: hammers in 2, moving walls in 3, sliding doors in 4
    const own = !o5 && !G.pre && !G.war, sig = own && rnd() < .4 + q * .5, r = sig && Z === 1 ? .9 : sig && Z === 2 ? .2 : sig && Z === 3 ? .5 : rnd() * (own && Z !== 1 ? .7 : 1), dense = L > .9 && rnd() < Math.min(.85, (.2 + L * .12) * mo.dense), mv = own ? sig && Z === 2 : Z >= 2 && rnd() < .5, slide = own ? sig && Z === 3 : Z >= 3 && rnd() < .55; let prev = G.lane;
    for (let b = 0; b < 4; b += dense ? 1 : 2) {
      const s = walk(dense ? 1 : 2);
      if (r < .42) { for (let i = 0; i < 5; i++) if (i !== s && rnd() < .72 * mo.fill) block(b, i, mv ? { mv: 1, w: 2.2, ph: rnd() < .5 ? 1 : -1 } : {}); }       // pillars, still or swinging
      else if (r < .7) { const o = s < 4 ? s + 1 : s - 1; for (let i = 0; i < 5; i++) if (i !== s && !((mo.door || L < 3) && i === o)) block(b, i, { w: 2.92, h: 6.5, z: 1.1, sl: slide ? (s < 2 ? 1 : -1) * 2.9 : 0 }); } // wall with a door
      else { for (let i = 0; i < 5; i++) if (i !== s && rnd() < (Z ? .8 : .6) * mo.fill) block(b, i, Z ? { ham: 1, h: 7, w: 2.4, z: 2.4 } : { h: 1.5, z: 3 }); }                // hammers dropping on the beat
      coins(b - (dense ? 1 : 2), b, prev, s); prev = s;
    }
  }
  G.gen += 4;
}

const bits = [];                       // debris and sparks, relative to the rider
function burst(x, y, z, n, v, c, glow, s = .5) { for (let i = 0; i < n && bits.length < 420; i++) { const a = rnd() * 6.28, u = rnd() * 2 - 1, q = Math.sqrt(1 - u * u), k = v * (.3 + rnd()); bits.push({ x, y, z, vx: Math.cos(a) * q * k, vy: Math.abs(u) * k + v * .25, vz: Math.sin(a) * q * k, r: rnd() * 6, w: (rnd() - .5) * 14, s: s * (.3 + rnd()), l: 1, f: .7 + rnd() * .9, c, g: glow }); } }
const HOT = [3.2, 1.25, .35], ICE = [.35, 1.6, 3], DARK = [.07, .075, .09];
function smash(h, v = 24) { const z = rel(h.d); if (h.k === 'm') burst(h.x, 1, z, 8, 16, ICE, 1, .35); else { burst(h.x, h.h * .5, z, 9, v, DARK, 0, 1.1); burst(h.x, h.h * .4, z, 6, v * 1.3, HOT, 1, .3); } h.dead = 1; }

const wt = () => mul() * (G.zone === ANY ? 2 : G.mo.pts), add2 = n => { G.score += n * wt(); }, mul = () => Math.min(5, 1 + (G.chain / 6 | 0)), link = (n = 1) => { G.chain = Math.min(30, G.chain + n); G.chainBest = Math.max(G.chainBest, mul()); G.hb = G.b; };
const bossIn = () => G.boss && !G.boss.dead && !G.boss.stun && G.boss.open && G.boss.r > U * 1.3 && G.boss.r < U * 4.6;
const ready = () => G.gaps.find(g => g.a - G.D > U * 1.02 && g.b - G.D < U * 4.98);
// ---- the two powers are limited, more so on harder modes (MODES in data.js) ----
// Cuts: three charges, a wait between uses, and with two charges gone they overheat and refill slower. A cut that closes broken road or hits an open Warden gives charge back.
// Black hole: every use costs more light than the last in the same stage, and it has to cool before lights count again.
const lim = () => G.zone === ANY || G.war ? MODES[1] : G.mo, need = () => G.tut || G.war ? G.ship.hole : Math.round(G.ship.hole * lim().hole * (1 + .35 * G.used)), hot = () => !G.war && !G.tut && G.cuts < 2;
const light = () => { if (G.cold <= 0) G.orbs = Math.min(need(), G.orbs + 1); };
// The chain cools unless you take risks: 8 beats without a near miss, a cut, a hologram or a black hole and it drains. Not on Easy, and never on a road with nothing to skim
function cool(db) {
  const g = G; if (g.auto || g.menu || g.tut || g.war || g.goal || g.fin || g.pre || g.md === 0 && g.zone < ANY) { g.low = false; return; }
  if (g.boss || g.hole || g.b - g.zb < 14 || g.b - g.zb > 60) g.hb = Math.max(g.hb || 0, g.b - 4);
  g.low = g.chain > 0 && g.b - (g.hb || 0) > 8; if (!g.low) return; if (mul() > 1 && !save.cool) { save.cool = 1; toast('Chain cooling. Skim a wall to keep it'); } g.chain = Math.max(0, g.chain - db);
}
function recharge(dt) {
  if (G.war) return; G.lock = Math.max(0, G.lock - dt); if (G.cold > 0) G.cold = Math.max(0, G.cold - dt); if (G.cuts < 3) G.cuts = Math.min(3, G.cuts + dt / (lim().cool * G.ship.cut / 8 * (hot() ? lim().heat : 1)));
  if (hot() && !G.wasHot && !G.auto && !G.menu && mode === 'play') toast('Overheated. Cuts refill slower'); G.wasHot = hot();
}
function cut() {
  if (G.dead || G.cityCut || G.cuts < 1 || G.lock > 0) { if (!G.auto && !G.dead && !G.cityCut) { M.sfx.no(); buzz([25, 45, 25]); flashMsg(G.cuts < 1 ? 'No cuts left' : 'Cooling', .5); } return false; }
  if (G.hint === 1 && !G.tut) save.aid[0]++; G.cuts--; G.ncut++; const d0 = G.D + U, d1 = d0 + C, sev = G.sev, hit = bossIn(), late = !hit && !G.war && !G.tut && G.gaps.some(q => q.a >= d0 && q.a - G.D < U * 1.8), wall = !hit && G.boss && !G.boss.dead && !G.boss.stun && !G.tut && G.boss.r < U * 6; let n = 0; if (!G.war && !G.tut) G.lock = lim().lock;
  if (G.war) { const g = G.gaps.find(g => g.a >= d0 && g.b <= d1), w = G.haz.filter(h => !h.dead && !h.suck && h.k === 'b' && h.d >= d0 && h.d < d1).map(h => ({ off: (h.d - d0) / U, x: h.x, kind: h.ham ? 1 : h.h < 2 ? 2 : 0, w: h.w, h: h.h })); if (G.war.cut(w, g ? { off: (g.a - d0) / U, len: (g.b - g.a) / U } : null)) toast('Sent to your rival'); }
  for (const h of G.haz) if (!h.dead && h.d >= d0 && h.d < d1 + U * .8) { smash(h, 34); n++; }
  G.coins = G.coins.filter(c => c.d < d0 || c.d >= d1);
  const g2 = []; for (const g of G.gaps) { if (g.b <= d0 || g.a >= d1) { g2.push(g); continue; } G.sev++; if (g.a < d0 - 5) g2.push({ a: g.a, b: d0 }); if (g.b > d1 + 5) g2.push({ a: d1, b: g.b }); } G.gaps = g2;
  for (const e of G.ech) if (!e.dead && !e.war && G.b > e.born + 2) { const r = lead(e); if (r > U && r < U * 5) { e.dead = 1; G.killed++; n += 3; burst(ex(e), 1.2, r, 26, 30, ICE, 1, .5); } }
  if (hit) { wound(); n += 5; G.cuts = Math.min(3, G.cuts + (G.war ? 0 : lim().back)); } else if (G.sev > sev && !G.war) G.cuts = Math.min(3, G.cuts + (late ? 1 : .5)); if (wall) { flashMsg('Blocked', .7); M.sfx.any('horn', .35); burst(0, 8, G.boss.r - 4, 30, 26, ICE, 1, .5); } link(late ? 4 : hit || G.war || G.md === 0 ? 1 + (n >> 1) : 2); G.crushed += n; add2(250 + n * 100 + (late ? 1000 : 0)); G.cut = { d1, p: 0 }; G.cityCut = { a: d0, p: 0 }; G.shake = 1; G.kickCam = 1; G.wave = 1; buzz([25, 60, 90]); if (!G.auto) M.sfx.cut();
  if (!G.auto && late) flashMsg('Close one', .8); else if (!G.auto && n > 3 && !wall) flashMsg('+' + nf((250 + n * 100) * wt()), .8);
  if (G.slow) { G.slow = false; save.cutOk = 1; store(); } return true;
}
function hole() {
  if (G.dead || G.hole || G.orbs < need()) return false;
  if (G.hint === 2 && !G.tut && !G.auto) save.aid[1]++; G.orbs = 0; G.full = 0; G.holes++; if (!G.war && !G.tut) { G.used++; G.cold = lim().cold; } G.hole = { t: 0, n: 0, xs: [] }; if (G.war && G.war.hole()) toast('Slabs bounced back'); G.shake = .5; buzz([80, 40, 160]); if (!G.auto) M.sfx.open(); if (!G.auto) { save.holeOk = 1; store(); } return true;
}
const HR = 58, HY = 11;
function wound() {                      // the Warden loses a third of its ring and is thrown back up the road
  const w = G.boss; w.hp--; w.stun = 5; w.hurt = 1; burst(0, 8, w.r, 50, 44, HOT, 1, .8); burst(0, 8, w.r, 30, 30, DARK, 0, 1.6);
  if (w.hp > 0) { if (!G.auto) flashMsg(w.hp + (w.hp > 1 ? ' cuts' : ' cut') + ' to go', 1); return; }
  w.dead = 1; G.wardens++; if (G.tut) { G.flash = .7; G.wave = 1; M.sfx.nova(); burst(0, 8, w.r, 110, 70, HOT, 1, 1.2); return; } if (!G.daily && G.zone < ANY) { const c = save.clear[G.zone] ||= []; if (!c.includes(G.md)) c.push(G.md); if (G.md === 2) G.hardW++; } add2(5000); G.lights += 40; G.hull = G.max; G.flash = 1; G.wave = 1; G.shake = 2.4; burst(0, 8, w.r, 110, 70, HOT, 1, 1.2);
  if (!G.auto) { M.sfx.nova(); buzz([60, 40, 60, 40, 240]); }
  if (G.daily) return finale(); if (G.zone === ANY - 1) return goal(); advance('He resigns. Again.');
}
function advance(how) {
  // the road ahead was left empty for the Warden: build the new stage from 12 beats out instead of 19
  { const n = Math.ceil(G.b / 4) * 4 + 12; if (!G.war && n < G.gen) { G.gen = n; G.lastGap = Math.min(G.lastGap, n / 4); G.coins = G.coins.filter(c => c.d < n * U - 1); } }
  G.c?.stop(); G.c = null; const was = G.zone, z = G.zone = Math.min(ANY, G.zone + 1); G.zb = Math.ceil(G.b / 4) * 4; G.q = {}; G.idle = 0; G.used = 0; G.cuts = Math.min(3, G.cuts + 1); if (z === ANY && was < ANY) { G.pre = 1; G.preAt = Math.floor(G.b); } if (!G.auto) { if (!G.daily && open(was)) { G.up ||= G.zone > save.reach; save.reach = Math.max(save.reach, G.zone); } /* a dare on a locked stage opens nothing */ store(); flashMsg(how + '\n' + (G.pre ? '???' : ZONES[z].n), 2.4); if (z === ANY && save.scare === null) { store(); return warn(); } { const g = G, tell = (s, t) => s && setTimeout(() => { if (G === g && !g.dead) toast(s); }, t); tell(ZONES[z].why, 2600); if (z < ANY) tell(ZONES[z].tip, 5800); } }
}
// every stage's Warden fights with what his district lost
function volley(w, s) {
  const z = G.tut ? 0 : G.zone >= ANY - 1 ? rnd() * 9 | 0 : G.zone, h = G.md === 2 || G.zone === ANY, far = Math.max(w.r, U * 4.2), safe = clamp(Math.round((G.x + 5.8) / 2.9) + (rnd() < .5 ? -1 : 1) * (1 + (h && rnd() < .4)), 0, 4);
  const shot = (x, o) => G.haz.push({ k: 'm', d: G.D + w.r, x: clamp(x, -6.4, 6.4), w: 1.5, h: 1.6, z: .8, s: rnd(), y: 1, up: 6, v: .75, hot: 1, ...o }), row = k => { const n = G.haz.length, last = G.haz.reduce((m, o) => o.vr === undefined || o.dead ? m : Math.max(m, o.d - o.vr), 0), d = Math.max(G.D + far, last + U * 1.5); obstacle(k, d, safe, h && k === 2 ? 1 : .8, rnd); for (const o of G.haz.slice(n)) o.vr = o.d - d; };
  if (z === 0) { shot(G.x); if (G.md > 0 && !G.tut && s % 2) shot(G.x + (G.x > 0 ? -4.4 : 4.4)); }                         // aimed fire
  else if (z === 1) for (const q of h ? [-4.4, 0, 4.4] : [0, G.x > 0 ? -4.4 : 4.4]) shot(G.x + q, { up: 26, v: .55 });      // hail from above
  else if (z === 2) shot(G.x, { k: 'b', ball: 1, w: 3.2, h: 3.2, z: 3, v: .4, up: 4 });                                     // boulders
  else if (z === 3) { shot(G.x, { v: 1.5 }); if (G.md) shot(G.x, { v: 1.15, d: G.D + w.r + U }); }                          // fast, then a second one behind it
  else if (z === 4) for (const q of h ? [-3.6, 0, 3.6] : [0, 3.6]) shot(G.x + q, { mv: 1, ph: q ? -1 : 1, v: .5 });        // shots that swing
  else if (z < 8) row(z - 5);                                                                                              // holograms, jaws, lasers
  else shot(G.x, { k: 'b', dim: 1, w: 2.8, h: 3.4, z: 1.4, up: 0, v: .3 });                                                // something you saw a second ago
  if (!G.auto) M.sfx.slam(0);
}
function warden(db) {
  const w = G.boss; if (!w) { if (!G.menu && !G.tut && !G.war && !G.pre && G.b - G.zb >= 64) { G.boss = { hp: G.dl ? G.dl.hp : G.zone === ANY ? 3 : G.mo.boss + (G.zone === ANY - 1), full: G.dl ? G.dl.hp : G.zone === ANY ? 3 : G.mo.boss + (G.zone === ANY - 1), r: 330, t: 0, shot: 0, a: 0 }; if (!G.auto) { M.sfx.hunt(); buzz([90, 60, 90, 60, 260]); flashMsg(ZONES[G.zone].boss, 2); const q = G; setTimeout(() => { if (G === q && !q.dead) toast('Dodge first. Cut when he glows'); }, 1700); } } return; }
  if (w.dead) { w.dead += db; w.r += db * 40; if (w.dead > 9) G.boss = null; return; }
  w.t += db; w.a += db * (w.stun ? 2.4 : .55); w.hurt = Math.max(0, (w.hurt || 0) - db); if (w.stun) { w.stun = Math.max(0, w.stun - db); if (!w.stun) w.t = 0; }
  // each round: he attacks for a while, then burns bright and can be cut. A cut at any other time bounces off
  const m = lim(), len = 3 + m.att, at = w.t % (len + m.win), was = w.open; w.open = !w.stun && (G.tut ? w.t % 8 > 3.2 : at > len); const near = w.open || !G.tut && at > len - 1; if (w.open && !was && !G.auto && !G.tut) { M.sfx.any('ding', .8); buzz([35, 30, 35, 30, 35]); }
  const want = w.stun ? U * 11 : near ? U * 3 : G.tut ? U * 6.6 : U * 5.4; w.r += (want - w.r) * Math.min(1, db * (near ? 1.6 : 1.1)); w.y = lerp(w.y || 14, w.open ? 7.5 : 11, Math.min(1, db));
  if (G.tut) { const s = Math.floor(w.t / 3); if (!w.stun && w.t > 3 && s !== w.shot) { w.shot = s; volley(w, 0); } return; }
  const pace = Math.max(1.5, m.shot - (G.zone > 5 ? .5 : 0) - (w.full - w.hp) * .25), s = Math.floor(w.t / pace); if (!w.stun && at > 2 && at < len - .6 && s !== w.shot && w.r < U * 9) { w.shot = s; volley(w, s); }
}
function hurt(why) {
  if (G.inv > 0 || G.dead || film || G.fin || G.goal) return; if (!G.auto) toast((G.tut ? 'Ouch, that was ' : '-1 life: ') + WHY[why][2]); if (G.tut) { G.tut.hit++; G.inv = 1.6; G.hit = 1; G.shake = .8; M.sfx.hit(); buzz(90); return; } G.hits.push(why); G.hull--; G.chain = 0; G.clean = -1; G.inv = 2.2; G.hit = 1; G.shake = 1.2; if (!G.auto) { M.sfx.hit(); buzz([170, 40, 70]); } burst(G.x, 1, 0, 16, 20, HOT, 1, .3);
  if (G.hull <= 0) { G.dead = .001; if (!G.auto) buzz([320, 50, 140, 50, 80, 50, 40]); G.c?.stop(); G.why = why; if (!G.auto) { msgT = 0; $('msg').className = ''; M.sfx.die(); } burst(G.x, 1, 0, 60, 34, HOT, 1, .5); burst(G.x, 1, 0, 30, 24, DARK, 0, .8); G.flash = 1; }
}
const lead = e => { if (e.war) return U * 1.5; const want = U * (2.3 + e.i * .85), k = clamp((G.b - e.born) / 3, 0, 1); return lerp(320, want, 1 - (1 - k) ** 3); };
const ex = (e, off = 0) => { if (e.war) return e.at(off * 60000 / G.bpm); const p = ((G.b - off) % LOOP + LOOP) % LOOP * REC, i = p | 0; return lerp(e.rec[i], e.rec[(i + 1) % (LOOP * REC)], p - i) || 0; };

function pilot(dt) {                    // plays the title screen, and the test runs
  let best = 1e9, bx = G.tx; for (let x = -6.6; x <= 6.6; x += .4) { let c = Math.abs(x - G.x) * .12 + Math.abs(x) * .02;
    for (const h of G.haz) { if (h.dead || h.fk) continue; const r = h.d - G.D; if (r < -2 || r > U * 1.7) continue; const hx = h.sl || h.mv || h.tk ? spot(h, Math.max(0, r / U)) : h.x, o = h.w / 2 + 1.25 - Math.abs(x - hx); if (o > 0) c += (10 + o * 3) * (1.9 - r / U); }
    for (const q of G.coins) { const r = q.d - G.D; if (r > 0 && r < U * .8 && Math.abs(q.x - x) < 1) c -= .7; } if (c < best) { best = c; bx = x; } }
  G.tx += clamp(bx - G.tx, -26 * dt, 26 * dt);
  const g = ready(); if (g && g.a - G.D < U * 1.6 && !G.cityCut) cut(); if (bossIn() && G.cuts >= 1.2) cut(); if (G.orbs >= need() && G.b % 8 < .1) hole();
}
// where a moving wall will be `k` beats from now
const spot = (o, k) => o.tk ? (n => { if (n <= 0) return o.x0; const m = Math.floor(n) % 2 ? 0 : 1; return o.x0 + o.tk * 2.9 * lerp(1 - m, m, ease(clamp(n % 1 / .25, 0, 1))); })((o.d - G.D) / U - k - 1.1) : o.mv ? clamp(o.x0 + Math.sin((G.b + k) * Math.PI / 4) * (G.zone === ANY ? 2 : G.mo.sway) * o.ph, -6.9, 6.9) : (e => o.x0 + o.sl * (o.jaw ? Math.max(e, .45 * Math.abs(Math.sin((G.b + k) * Math.PI / 2))) : e))(ease(clamp((2.6 - ((o.d - G.D) / U - k)) / 1.2, 0, 1)));
// what the road feels like: lanes, rails, the beat of a Warden, a heartbeat on your last hull
function feel(db) {
  const g = G, f = g.feel ||= { lane: 2, mul: 1, half: 0, rail: 0, cuts: 3 }; if (g.dead || g.menu) return;
  const lane = Math.round((g.x + 5.8) / 2.9), half = Math.floor(g.b * 2), beat = half !== f.half, m = mul(), rdy = !!ready(), dive = !!bossIn();
  if (lane !== f.lane) { f.lane = lane; buzz(9, 1); } if (Math.abs(g.x) > 6.5 && (f.rail -= db) <= 0) { f.rail = .22; buzz(16, 1); }
  if (rdy && !f.rdy) buzz([18, 35, 18], 1); f.rdy = rdy; if (dive && !f.dive) buzz([35, 30, 35, 30, 35]); f.dive = dive; if (m > f.mul) buzz([14, 30, 14 + m * 8], 1); f.mul = m; const c = Math.floor(g.cuts + .001); if (c > f.cuts) buzz(20, 1); f.cuts = c;
  if (beat) { f.half = half; if (g.hole) buzz(18 + g.hole.t * 7, 1); else if (g.boss && !g.boss.dead && half % 2 === 0) buzz(24, 1); else if (g.hull === 1 && !g.tut && half % 4 === 0) buzz([26, 95, 26], 1); }
}
// Every zone lost a different rule, so each has its own surprises (ZONES[].odd). The daily has two that last all run
function oddities(b) {
  const g = G; if (g.fin) { finBeat(b); g.c?.run(b); return; }
  if (g.dl) { if (!g.c) { g.c = chaos(); for (const [n, , k, v] of g.dl.twists) g.c.start(g.c.quirk([n, 1e9, k, v]), true); } g.c.run(b); return; }
  const z = ZONES[g.zone], since = b - g.zb; if (!g.c) { g.c = chaos(); g.odd = g.zb + [18, 12, 8][g.md] + (rnd() * 6 | 0); } g.c.run(b);
  if (b >= g.odd && since < 54 && !g.boss) { let q; do q = z.odd[rnd() * z.odd.length | 0]; while (q === g.lastOdd); g.lastOdd = q; g.c.start(g.c.quirk(q)); buzz(40); g.odd = b + q[1] + [12, 8, 4][g.md] + (rnd() * 8 | 0); }
}
// ---- clearing the daily: twenty beats of nonsense, a different kind each time ----
const FIN = [
  ['Pizza for everyone', { pizza: 1 }], ['Gravity handed in its notice', { spin: 1 }], ['The city is leaving', { slabs: 1 }], ['The black hole sneezed', { sneeze: 1 }], ['Turning reality off and on', { reboot: 1 }], ['Every you came to say thanks', { party: 1 }],
];
function finale() {
  const g = G; g.c?.stop(); g.c = chaos(); g.fin = { b0: Math.floor(g.b), say: FIN[rnd() * FIN.length | 0], n: 0 }; for (const o of g.haz) o.leave = 1; g.gaps = []; g.ech = []; g.surge = 30; g.hull = Math.max(1, g.hull); g.inv = 0; g.lights += 100;
  flashMsg('Pizza\ndelivered', 1.8); M.sfx.nova(); buzz([80, 40, 80, 40, 80, 40, 400]); burst(0, 8, 60, 120, 80, HOT, 1, 1.3);
}
function finBeat(b) {
  const g = G, f = g.fin, k = b - f.b0, w = f.say[1], on = n => g.c.start(g.c.EV.find(e => e.n === n), true), slab = () => { if (!g.cityCut) { g.cityCut = { a: g.D + U * (1 + rnd() * 2), p: 0 }; g.wave = 1; g.shake = 1; M.sfx.cut(); } };
  f.n = k; g.gaps = []; g.homing = 0; burst((rnd() - .5) * 14, 3 + rnd() * 10, 14 + rnd() * 50, 34, 34, rnd() < .5 ? HOT : ICE, 1, .8); buzz(k % 2 ? 60 : [30, 40, 90]);
  if (k === 3) { flashMsg(f.say[0], 2.6); M.sfx.any('laugh', .7); } if (k === 2) on('Emoji weather'); if (k === 11) on('Emoji weather');
  if (w.spin) g.roll += .8; if (w.slabs && k > 2) slab(); else if (k % 6 === 5) slab();
  if (w.party && k === 4) { on('Disco'); g.c.start(g.c.EV.find(e => e.n === 'Family reunion'), true); M.sfx.any('roar2', .6); }
  if (w.reboot) { if (k === 4) g.c.fake(['Reality not responding', '…', 'Turning it off and on again.']); if (k > 6 && k % 2) on(['1987', 'Negative', 'Mirror world', 'Lights out', 'Disco'][(k >> 1) % 5]); }
  if (w.sneeze) { if (k === 4 || k === 10) { for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) g.haz.push({ k: 'b', d: g.D + U * (3 + r * .7), x: LANE(i), w: 2.6, h: 5, z: 1.4, s: rnd() }); g.orbs = 999; g.hole = null; hole(); } if (k === 9 || k === 15) { g.shake = 2.4; g.kickCam = 1; M.sfx.any('horn', .9); burst(0, HY, 58, 160, 95, HOT, 1, 1.4); } }
  if (k === 17) { g.flash = 1; g.wave = 1; g.kickCam = 1; M.sfx.nova(); } if (k >= 20) g.won = 1;
}
const finShow = () => { const f = G.fin, t = G.t, n = f.say[1].pizza ? 60 : 22; for (let i = 0; i < n; i++) { const y = ((i * 7.3 - t * (7 + i % 4)) % 34 + 34) % 34; put(blocks, Math.sin(i * 7.1) * 11, y, -(8 + i * 5.3 % 80), t * 2 + i, t + i, i, 1.7, .28, 1.7, [.5, .33, .16], .5); } };
const finCam = () => { // up through the middle of the tube, swinging side to side, and back down behind the ship
  const k = clamp((G.b - G.fin.b0 - .5) / 18, 0, 1), h = Math.sin(k * Math.PI), a = Math.sin(k * Math.PI * 2); cam.fov += h * 12; cam.position.set(G.x * .8 + a * 11, 4.1 + h * 13, 9.6 + h * 7); cam.look(G.x * .8 * (1 - h) - a * 4, 4.6 + h * 5, -34);
};
// ---- the end of the road: the last Warden is down, or the bell was rung, and the pizza arrives ----
function goal() { G.goal = .001; for (const o of G.haz) o.leave = 1; G.gaps = []; G.ech = []; G.surge = 30; if (!G.auto) flashMsg('Is that\na door?', 2.6); }
function deliver() {
  const run = G, md = G.md; run.c?.stop(); run.c = null; if (open(ANY - 1)) save.reach = ANY; add2(10000); store();
  story(() => { G = run; mode = 'play'; wear(save.ship); G.surge = 0; G.won = G.home = 1; G.first = !save.home.includes(md); if (G.first) save.home.push(md); if (open(ANY)) pick = ANY; end(); }, true);
}
let kick = 0, lastBeat = -1;
export function update(dt) {
  const g = G; g.t += dt; if (g.auto) pilot(dt);
  if (g.war) { if (g.war.hold()) { while (g.gen * U < g.D + 420) genBar(); return; } g.war.tick(g); const z = Math.min(4, g.b / 40 | 0); if (z !== g.zone) { g.zone = z; g.zb = Math.ceil(g.b / 4) * 4; flashMsg(ZONES[z].n, 1.4); } if (g.dead) g.war.dead(g); }
  if (g.zone === ANY && !g.menu && !g.dead && !g.tut) { if (!g.c) g.c = chaos(); if ((g.pre || g.b - g.zb > 2) && Math.floor(g.b) !== g.cb) { g.cb = Math.floor(g.b); g.c.beat(g.cb); } }
  if (!g.auto && !g.menu && !g.dead && !g.tut && !g.war && !g.goal && g.zone < ANY) { const b = Math.floor(g.b); if (b !== g.cb) { g.cb = b; oddities(b); if (b - g.zb === 56 && !g.daily) toast('Customer: ' + ZONES[g.zone].say); } }
  if (g.tut) tutor(); else if (!g.auto && !g.menu && !g.dead && !g.daily && !g.war && !g.goal) secrets();
  const wantSlow = g.tut && tutSlow() || !g.auto && !g.war && !save.cutOk && !g.dead && !g.cityCut && g.cuts >= 1 && !g.menu && !!ready() && ready().a - g.D < U * 1.7; g.slow = wantSlow;
  g.ts += ((g.dead ? Math.max(.12, 1 - g.dead * 1.1) : wantSlow ? .1 : 1) - g.ts) * Math.min(1, dt * 9);
  g.bpm += (tempo() - g.bpm) * Math.min(1, dt); const db = dt * g.bpm / 60 * g.ts, D0 = g.D; g.b += db; g.D += db * U; if (!g.dead) g.score += db * 10 * wt(); warden(db); if (!g.auto) feel(db);
  for (const o of g.haz) { if (g.homing && o.k === 'b' && !o.mv && !o.sl && !o.tk && !o.las && !o.fk && o.d - g.D > U * 1.1) o.x = clamp(o.x + clamp(g.x - o.x, -1, 1) * g.homing * db, -6.4, 6.4); if (o.leave) { o.lift = (o.lift || 0) + db * 9; if (o.lift > 40) o.dead = 1; } if (o.v) { o.d -= db * U * o.v; if (o.up > 0) o.up = Math.max(0, o.up - db * 4); } if (o.gr && !o.suck) o.w = 1 + 1.5 * ease(clamp((3.2 - (o.d - g.D) / U) / 2, 0, 1)); if (o.mv || o.sl || o.tk) { if (o.x0 === undefined) o.x0 = o.x; o.x = spot(o, 0); } }
  kick = Math.exp(-(g.b % 1) * 4.2); const bi = Math.floor(g.b); if (bi !== lastBeat) { lastBeat = bi; if (g.war) g.cuts = Math.min(3, g.cuts + 1 / g.ship.cut); } if (!g.dead) { recharge(dt); cool(db); }
  if (g.goal) { g.goal += db; g.gaps = []; } while (g.gen * U < g.D + 420) genBar();
  // steering
  const ox = g.x; if (!g.dead) { g.x += (g.tx - g.x) * (1 - Math.exp(-dt * 34 * g.ship.steer * g.steerK)); g.x = clamp(g.x, -6.9, 6.9); } g.vx = lerp(g.vx, (g.x - ox) / Math.max(dt, .001), Math.min(1, dt * 12));
  // remember this lap; turn finished laps into riders
  const ri = (g.b * REC | 0); while (g.ri < ri) { g.ri++; if (g.ri > 0 && g.ri % (LOOP * REC) === 0 && !g.dead && !g.tut && !g.war && !film) { g.loop++; g.clean = g.clean < 0 ? 0 : g.clean + 1; g.cleanBest = Math.max(g.cleanBest, g.clean); g.ech.push({ rec: Array.from(g.rec), i: 0, born: g.b, soft: 0 }); g.ech = g.ech.filter(e => !e.dead).slice(-(g.zone === ANY ? 3 : g.mo.ghosts)); g.ech.forEach((e, i) => { e.i = g.ech.length - 1 - i; e.soft = 0; }); if (!g.auto) { if (g.loop < 2 || !g.boss) { M.sfx.hunt(); buzz([60, 50, 140]); flashMsg('Your last lap\nis hunting you', 1.7); } if (g.hull < g.max) g.hull++; } } g.rec[g.ri % (LOOP * REC)] = Math.round(g.x * 100) / 100; }
  for (const e of g.ech) if (!e.dead && g.b > e.born + 4 && !e.soft && (!g.boss || g.tut) && !g.menu) { const s = Math.floor(g.b / 2 + e.i * .5); if (s !== e.last) { if (e.last !== undefined) { const d = g.D + lead(e); if (!g.gaps.some(q => d > q.a - 4 && d < q.b + 4)) g.haz.push({ k: 'm', d, x: ex(e), w: 1.5, h: 1.6, z: .8, s: rnd(), y: 1 }); } e.last = s; } }
  // the cut slams shut
  if (g.cut) { g.cut.p += dt / .17; if (g.cut.p >= 1) { const e = g.cut.d1; g.cut = null; for (const l of [g.haz, g.coins]) for (const o of l) if (o.d >= e) o.d -= C; for (const q of g.gaps) { if (q.a >= e) q.a -= C; if (q.b >= e) q.b -= C; } g.gen -= 4; g.lastGap -= 1; g.shake = 1.5; g.flash = Math.max(g.flash, .16); burst(-7, .3, U, 14, 26, HOT, 1, .3); burst(7, .3, U, 14, 26, HOT, 1, .3); } }
  if (g.cityCut) { g.cityCut.p = Math.min(1, g.cityCut.p + dt / .17); if (g.D > g.cityCut.a + 30) { g.cityOff += C; g.cityCut = null; } }
  // singularity
  if (g.hole) { const h = g.hole; h.t += db; const s = ease(clamp(h.t / 1, 0, 1)); h.s = s * (h.t > 7.6 ? 1 + (h.t - 7.6) * 1.6 : 1);
    for (const o of g.haz) { if (o.dead || o.suck) continue; const r = rel(o.d); if (r > 4 && r < 60 + 70 * s && s > .4) { o.suck = .001; o.sx = o.x; } }
    for (const e of g.ech) if (!e.dead && h.t > 2 && !e.soft) { e.dead = 1; g.killed++; g.score += 500; burst(ex(e), 1.2, lead(e), 26, 30, ICE, 1, .5); }
    if (h.t > 8) { if (!g.dead && bossIn()) wound(); else if (g.boss && !g.boss.dead && !g.boss.stun && !g.tut) { const m = lim(); g.boss.t = 3 + m.att; toast('His attack is gone. Cut him'); } link(4); if (g.war && h.xs.length) { const w = h.xs.slice(0, 12).map((x, i) => ({ off: .6 + (i / 3 | 0) * .85, x, kind: 0, w: 2.5, h: 3.4 })); if (g.war.cut(w, null)) toast('Fired back'); } g.hole = null; g.flash = 1; g.wave = 1; g.shake = 2; if (!g.auto) { M.sfx.nova(); buzz(220); } burst(0, HY, HR, 90, 70, HOT, 1, 1); add2(h.n * 60); if (!g.auto) flashMsg('+' + nf(h.n * 160 * wt()), .9); } }
  for (const o of g.haz) if (o.suck) { o.suck += db * .75; if (o.suck >= 1 && !o.dead) { o.dead = 1; if (g.hole && g.war && o.k === 'b') g.hole.xs.push(o.sx ?? 0); if (!g.auto) M.sfx.crush(0, .6); g.fed++; add2(100); if (g.hole) g.hole.n++; } }
  // contact
  if (!g.dead) {
    for (const o of g.haz) { if (o.dead || o.suck || o.leave) continue; const r = o.d - g.D, was = o.d - D0;
      if (o.fk) { if (r < .5 && was >= .5 && Math.abs(o.x - g.x) < o.w / 2 + .3) { o.dead = 1; g.holo++; if (o.opt) g.q.holo = (g.q.holo || 0) + 1; link(); add2(300); light(); if (!g.auto) { M.sfx.any('glitch', .4); buzz([12, 18, 12], 1); } burst(o.x, 2, 0, 16, 20, ICE, 1, .25); } continue; }
      if (o.las && o.first && !o.lit && r < o.z / 2 + 1.7) { o.lit = 1; if (!g.auto) { M.sfx.any('zap', .5); buzz(30, 1); } }
      if (o.ham && !o.hitG && r < U * 1.05) { o.hitG = 1; if (r > 0) { g.shake = Math.max(g.shake, .3); if (!g.auto) { M.sfx.slam(o.x - g.x); buzz(Math.abs(o.x - g.x) < 4 ? 45 : 22, 1); } burst(o.x, .2, r, 4, 12, HOT, 1, .22); } }
      if (was > -(o.z / 2 + .6) && r < o.z / 2 + 1.7 && Math.abs(o.x - g.x) < o.w / 2 + .72 * g.size) { o.by = 1; hurt(o.war ? 'slab' : o.ball ? 'ball' : o.rnd ? 'trap' : o.hot && !o.dim ? 'shot' : o.k === 'm' ? 'mine' : o.ham ? 'ham' : o.las ? 'las' : o.jaw ? 'jaw' : o.dim ? 'dim' : o.tk ? 'tk' : o.gr ? 'gr' : o.mv ? 'mv' : o.sl ? 'sl' : 'wall'); smash(o); } }
    for (const o of g.haz) if (!o.by && !o.fk && !o.dead && !o.suck && o.d < g.D) { o.by = 1; const gap = Math.abs(o.x - g.x) - o.w / 2 - .72 * g.size; if (gap < 2.6 && !g.auto) { const near = gap < .55; M.sfx.pass(o.x - g.x, near); if (near) { g.near++; link(3); add2(g.ship.near ? 500 : 250); if (g.ship.near) { light(); g.lights++; } buzz([28, 25, 28], 1); burst(o.x + Math.sign(g.x - o.x) * o.w / 2, .8, 0, 5, 14, HOT, 1, .16); } } }
    for (const o of g.coins) { const r = o.d - g.D; if (r < 1.5 && r > -2.5 && Math.abs(o.x - g.x) < 1.75) { o.dead = 1; light(); g.lights++; add2(15); g.q.miss = 0; if (!g.auto) { if (g.wrong) M.sfx.any(['tap', 'no', 'ding', 'horn', 'tumbi', 'dholR', 'bell', 'laugh'][rnd() * 8 | 0], .5); else M.sfx.orb(o.x - g.x); buzz(10, 1); } burst(o.x, 1.1, r, 3, 9, [2.4, 2, 1.4], 1, .16); if (g.orbs >= need() && !g.auto && !g.full) { g.full = 1; M.sfx.full(); buzz(HAP.full); if (!save.holeOk || !g.told) { g.told = 1; flashMsg(pc ? 'Right-click' : 'Flick down', 2.4); } } } }
    const q = g.gaps.find(q => q.a < g.D - .4 && q.b > g.D + .4); if (q) { if (g.inv <= 0) hurt(q.war ? 'slab' : g.cuts < 1 ? 'gapNone' : 'gapHad'); q.done = 1; } g.y = lerp(g.y, q ? -.8 : 0, Math.min(1, dt * 10));
  } else g.dead += dt;
  g.haz = g.haz.filter(o => !o.dead && o.d > g.D - 25); for (const o of g.coins) if (!o.dead && !o.by && o.d < g.D - 3) { o.by = 1; g.q.miss = (g.q.miss || 0) + 1; } g.coins = g.coins.filter(o => !o.dead && o.d > g.D - 12); g.gaps = g.gaps.filter(o => o.b > g.D - 40);
  for (let i = bits.length; i--;) { const p = bits[i]; p.l -= dt / p.f; if (p.l <= 0) { bits[i] = bits[bits.length - 1]; bits.pop(); continue; }
    if (g.hole) { const k = dt * 260 * g.hole.s / 60; p.vx -= p.x * k * .35; p.vy += (HY - p.y) * k * .35; p.vz += (HR - p.z) * k * .35; } else p.vy -= 34 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt - db * U * .8; p.r += p.w * dt; if (p.y < .1 && p.vy < 0 && Math.abs(p.x) < 8) { p.y = .1; p.vy *= -.4; } }
  g.inv -= dt; g.shake *= Math.exp(-dt * 6); g.kickCam *= Math.exp(-dt * 5); g.flash *= Math.exp(-dt * 5.5); g.hit *= Math.exp(-dt * 4); g.wave = Math.max(0, g.wave - dt * 1.7);
}

/* ================= picture ================= */
const cv = $('c'); let gl; try { gl = new T.Renderer(cv); } catch (e) { $('load').textContent = 'This browser can’t run WebGL 2, which Sever needs.'; throw e; }
const list = [], cam = new T.Camera(.5, 1200);
const u = { uT: { value: 0 }, uKick: { value: 0 }, uPulse: { value: 0 }, uCam: { value: cam.position }, uCutA: { value: 0 }, uCutP: { value: 0 }, uCutOn: { value: 0 }, uC: { value: C }, uTrav: { value: 0 }, uLen: { value: CITY }, uHole: { value: new T.Vector4() },
  uDist: { value: 0 }, uU: { value: U }, uPx: { value: 0 }, uZone: { value: 0 }, uBoost: { value: 0 }, uEye: { value: 0 }, uGap: { value: Array.from({ length: 6 }, () => new T.Vector2(1e5, 1e5)) } };
const mat = (v, f, o, own) => new T.Material(v, f, { ...u, ...own }, o);
const add = (m, order = 0) => { m.order = order; list.push(m); return m; };

const sky = add(new T.Mesh(T.plane(2, 2), mat(`varying vec3 vD;uniform mat4 uInv;void main(){vD=mat3(uInv)*vec3(position.xy,1.);gl_Position=vec4(position.xy,1.,1.);}`, X.skyF, { depthWrite: false }, { uInv: { value: cam.inv } })), 3);

{ // the city: towers on the inside of a tube, all pointing at its axis. Nearest rings first, so hidden walls cost nothing.
  const g = T.box().move(0, .5, 0), A = [], B = []; let s = 3; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let z = 0; z < CITY; z += 15) for (let k = 0; k < 40; k++) { const a = (k + .5) / 40 * 6.2832 + (r() - .5) * .05, off = Math.min(a, 6.2832 - a); if (off < .255) continue; if (r() < .07) continue;
    const near = off < .42, w = near ? 5 + r() * 2.5 : 7 + r() * 5, h = near ? 14 + r() * 15 : 12 + r() * r() * 42, d = 8 + r() * 5.5, sd = r() * 100, zz = z + r() * 4; A.push(a, zz, sd, 0); B.push(w, h, r(), d);
    if (r() < .75) { A.push(a, zz + d * .1, sd, h); B.push(w * (.45 + r() * .3), 3 + r() * 9, r(), d * .6); } if (r() < .3) { A.push(a + .01, zz, sd, h); B.push(.35, 12 + r() * 10, 0, .35); } }
  g.a.aA = new T.Attr(new Float32Array(A), 4, 1); g.a.aB = new T.Attr(new Float32Array(B), 4, 1); g.n = A.length / 4;
  add(new T.Mesh(g, mat(X.cityV, X.cityF, { side: T.BackSide })), 1); }

add(new T.Mesh(T.floor(16.4, 470).move(0, 0, -215), mat(X.roadV, X.roadF, { transparent: true })), 5);
const inst = (geo, frag, n, mirror) => { const m = add(new T.Mesh(geo, mat(X.solidV, frag), n), 0); if (mirror) { const r = add(new T.Mesh(geo, m.mat), 0); r.im = m.im; r.ic = m.ic; r.scale.y = -1; r.mirror = 1; m.twin = r; } return m; };
const blocks = inst(T.box(), X.blockF, 200, true), spikes = inst(T.icosa(), X.glowF, 60, true), coins = inst(T.octa(), X.glowF, 160, true), chips = inst(T.box(1, .5, .8), X.glowF, 420), flow = inst(T.box(), X.glowF, 150), slabs = inst(T.box(), X.blockF, 14);
const seam = add(new T.Mesh(T.plane(170, 170), mat(X.roadV, X.seamF, { transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }, { uA: { value: 0 } })), 8);

function craftGeo({ w: kw = 1, h: kh = 1, l: kl = 1, wing = 1, sweep = 0, trim: tr0, body: bd0 } = {}) { // a blade: lofted hull, swept wings, twin fins, light bar
  const P = [], K = [], sh = p => { const a = Math.abs(p[0]), o = Math.max(0, a - .82); return [Math.sign(p[0]) * (Math.min(a, .82) * kw + o * wing), p[1] * kh, p[2] * kl + o * sweep]; }; const tri = (a, b, c, k) => { P.push(...sh(a), ...sh(b), ...sh(c)); for (let i = 0; i < 3; i++) K.push(...k); }, quad = (a, b, c, d, k) => { tri(a, b, c, k); tri(a, c, d, k); };
  const body = bd0 || [.045, .05, .06, 0], dark = [.02, .022, .028, 0], glass = [.01, .012, .02, 0], light = [.05, .05, .05, 1], trim = tr0 || [.45, .16, .05, 0];
  const S = [[-3.1, .04, .30, .24, .27], [-2.2, .30, .46, .16, .28], [-1.1, .58, .74, .10, .34], [-.2, .72, 1.02, .08, .40], [.7, .82, .98, .08, .44], [1.6, .86, .80, .14, .46], [2.05, .70, .70, .22, .46]];
  const ring = ([z, w, t, b, m]) => [[0, t, z], [w * .42, t - (t - m) * .18, z], [w, m, z], [w * .62, b, z], [0, b, z]];
  for (let i = 0; i < S.length - 1; i++) { const a = ring(S[i]), b = ring(S[i + 1]); for (let j = 0; j < 4; j++) for (const s of [1, -1]) { const f = p => [p[0] * s, p[1], p[2]]; quad(f(a[j]), f(b[j]), f(b[j + 1]), f(a[j + 1]), j === 0 && i > 1 && i < 4 ? glass : j < 2 ? body : dark); } }
  const e = ring(S[6]); for (const s of [1, -1]) { const f = p => [p[0] * s, p[1], p[2]]; for (let j = 0; j < 3; j++) tri([0, .4, 2.05], f(e[j]), f(e[j + 1]), dark);
    quad([.1 * s, .60, 2.09], [.66 * s, .52, 2.09], [.66 * s, .44, 2.09], [.1 * s, .50, 2.09], light); quad([0, .60, 2.09], [.12 * s, .60, 2.09], [.12 * s, .5, 2.09], [0, .5, 2.09], light);
    const w = [[.7, .38, -1.0], [1.75, .22, .9], [1.75, .22, 1.75], [.8, .42, 1.5]].map(f), w2 = w.map(p => [p[0], p[1] - .09, p[2]]); quad(...w, body); quad(...w2, dark); quad(w[0], w[1], w2[1], w2[0], trim); quad(w[2], w[3], w2[3], w2[2], light); quad(w[1], w[2], w2[2], w2[1], dark);
    quad(f([1.72, .2, .7]), f([1.72, .2, 1.8]), f([1.9, .82, 2.15]), f([1.86, .7, 1.6]), body); quad(f([1.725, .22, 1.8]), f([1.905, .82, 2.15]), f([1.93, .82, 2.08]), f([1.77, .22, 1.7]), light);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, b = (i + 1) / 8 * 6.283, q = (t, r, z) => [(.36 + Math.cos(t) * r) * s, .32 + Math.sin(t) * r * .75, z]; quad(q(a, .2, 1.4), q(b, .2, 1.4), q(b, .23, 2.2), q(a, .23, 2.2), dark); tri(q(a, .18, 2.14), q(b, .18, 2.14), [.36 * s, .32, 2.02], light); } }
  const g = new T.Geo(P).flat(); g.a.aC = new T.Attr(new Float32Array(K), 4); return g; }
const cg = craftGeo(), craftM = (ghost, tint) => mat(X.solidV, X.craftF, { side: T.DoubleSide, defs: '#define VC\n', transparent: ghost, depthWrite: !ghost, blending: 1 }, { uGhost: { value: ghost ? 1 : 0 }, uTint: { value: new T.Vector3(...tint) }, uHit: { value: 0 } });
const mine = craftM(false, [1, 1, 1]), craft = add(new T.Mesh(cg, mine), 2), craftR = add(new T.Mesh(cg, mine), 0); craftR.auto = false; craftR.mirror = 1; craft.scale.setScalar(.8);
const flame = `varying vec3 vP;varying float k;uniform float uL;void main(){k=position.z;vec3 p=position;p.xy*=1.-k*.8;p.z*=uL;vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const jets = [-1, 1].map(s => { const m = new T.Mesh(T.cone(.15), mat(flame, `varying float k;uniform float uKick;void main(){float a=(1.-k)*(1.-k);gl_FragColor=vec4(mix(vec3(1.,.28,.05),vec3(1.,.85,.65),a)*a*(2.4+uKick*2.),1.);}`, { transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }, { uL: { value: 2 } })); m.position.set(.36 * s, .32, 2.05); m.parent = craft; craft.kids.push(m); return add(m, 9); });
const TN = 44, ghosts = [0, 1, 2].map(() => { const m = add(new T.Mesh(cg, craftM(true, [.04, .75, 1.7])), 7); const ix = []; for (let i = 0; i < TN - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); const g = new T.Geo(new Float32Array(TN * 6), ix); g.a.position.dyn = true;
  const t = add(new T.Mesh(g, mat(X.roadV, `varying vec3 vP;uniform float uKick,uF;void main(){float f=smoothstep(0.,.3,vP.y)*smoothstep(1.25,.5,vP.y)+smoothstep(.12,.0,abs(vP.y-1.15))*2.;gl_FragColor=vec4(vec3(.02,.55,1.5)*(.35+f*(.8+uKick*.8)),clamp(f*.75+.12,0.,1.)*uF);}`, { transparent: true, depthWrite: false, side: T.DoubleSide }, { uF: { value: 1 } })), 7); return { m, t }; });
const FL = Array.from({ length: 150 }, () => { const a = rnd() * 6.283, r = 24 + rnd() * 22; return { x: Math.sin(a) * r, y: 58 - Math.cos(a) * r, z: rnd() * 420, v: (rnd() < .5 ? -1 : .4) * (.5 + rnd()), c: rnd() < .5 ? [2.6, .9, .25] : [.7, 1.5, 2.6], l: 2 + rnd() * 5 }; }).filter(f => f.y > 13 || Math.abs(f.x) > 15);

// the pizza: a cardboard box with its picture on the lid, riding on the ship's back
const pizzaGeo = () => { const P = [], K = [], tri = (c, ...p) => { P.push(...p.flat()); for (let i = 0; i < 3; i++) K.push(...c, 0); };
  const slab = (w, y0, y1, c) => { const q = (a, b, d, e) => { tri(c, a, b, d); tri(c, a, d, e); }; q([-w, y1, w], [w, y1, w], [w, y1, -w], [-w, y1, -w]); for (let i = 0; i < 4; i++) { const f = (x, y) => [[x, y, w], [w, y, -x], [-x, y, -w], [-w, y, x]][i]; q(f(-w, y0), f(w, y0), f(w, y1), f(-w, y1)); } };
  const disc = (x, z, R, y, c, n = 16) => { for (let i = 0; i < n; i++) { const f = j => [x + Math.cos(j / n * 6.2832) * R, y, z - Math.sin(j / n * 6.2832) * R]; tri(c, [x, y, z], f(i), f(i + 1)); } };
  slab(.66, 0, .17, [.34, .2, .09]); slab(.7, .17, .27, [.36, .23, .12]); disc(0, 0, .6, .285, [.2, .07, .015]); disc(0, 0, .5, .3, [.95, .52, .08]); for (let i = 0; i < 6; i++) disc(i ? Math.cos(i * 1.257) * .29 : 0, i ? Math.sin(i * 1.257) * .3 : 0, .11, .315, [.4, .015, .01], 8);
  const g = new T.Geo(P).flat(); g.a.aC = new T.Attr(new Float32Array(K), 4); return g; };
// steam: one see-through sheet above the box, with three wisps drawn by the shader. uS is how hot the pizza still is
const steam = add(new T.Mesh(new T.Geo([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], [0, 1, 2, 0, 2, 3]), mat(`varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`, `varying vec2 q;uniform float uT,uS;void main(){float a=0.,y=q.y;for(int i=0;i<3;i++){float k=float(i),x=(k-1.)*.42+sin(y*6.-uT*3.2+k*2.1)*(.05+.17*y),d=(q.x-x)/(.09+.13*y);a+=exp(-d*d)*(.72+.28*sin(y*11.-uT*7.+k*2.6));}
a*=smoothstep(0.,.14,y)*pow(1.-y,1.1)*smoothstep(1.,.75,abs(q.x));gl_FragColor=vec4(vec3(1.25,1.2,1.12),min(.8,a)*uS);}`, { transparent: true, depthWrite: false, side: T.DoubleSide }, { uS: { value: 1 } })), 8);
const pizza = add(new T.Mesh(pizzaGeo(), mine), 2), pizzaR = add(new T.Mesh(pizza.geo, mine), 0); pizzaR.auto = false; pizzaR.mirror = 1; craft.kids.push(pizza); let pzOn = true, pzX = 0, pzY = 1;
function carry(g, seen) {
  const t = Math.min(g.dead, .9), fly = !!g.dead; pzX += (clamp(-g.vx * .016, -.32, .32) - pzX) * sm(.13); pizza.visible = pizzaR.visible = (seen || fly) && !g.fin && (mode !== 'story' || pzOn);
  // on the ship it moves with the ship. After a crash it is on its own: up, over once and flat on the road
  if (fly) { pizza.parent = null; pizza.position.set(g.x + pzX + t * 1.6, Math.max(.05, 1.2 + 12 * t - 14.8 * t * t), .5 - t * 5); pizza.rotation.set(-6.2832 * t / .9, t * 1.4, 0); pizza.scale.setScalar(.8); pizza.update(); }
  else { pizza.parent = craft; pizza.position.set(pzX, pzY + .1, .75); pizza.rotation.set(.34, pzX * .9, 0); pizza.scale.setScalar(1); pizza.update(craft); }
  steam.visible = pizza.visible && !fly; steam.position.set(g.x + pzX * .8, craft.position.y + pzY * .8 + .3, .5); steam.scale.set(.85, 1.7, 1); steam.mat.uniforms.uS.value = Math.max(.35, 1 - g.b / 400);
  pizzaR.world.set(pizza.world); for (let i = 1; i < 16; i += 4) pizzaR.world[i] *= -1;
}
const hulls = SHIPS.map(s => craftGeo(s.s)); function wear(i) { const s = SHIPS[i].s; craft.geo = craftR.geo = hulls[i]; craft.v = craftR.v = null; pzY = .98 * (s.h || 1) - .02; jets.forEach((j, k) => j.position.set((k ? .36 : -.36) * (s.w || 1), .32 * (s.h || 1), 2.05 * (s.l || 1))); }
list.sort((a, b) => a.mat.transparent - b.mat.transparent || a.order - b.order);

const put = (m, x, y, z, rx, ry, rz, sx, sy, sz, c, k = 1) => { const i = m.count; if (i >= m.max) return; T.trs(m.im.array, i * 16, x, y, z, rx, ry, rz, sx, sy, sz); const a = m.ic.array; a[i * 3] = c[0] * k; a[i * 3 + 1] = c[1] * k; a[i * 3 + 2] = c[2] * k; m.count++; };
const done = m => { m.im.dirty = m.ic.dirty = true; if (m.twin) m.twin.count = m.count; };

// start modest on small devices, then let measured frame times decide
const START = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3 ? .72 : 1;
let W, H, scale = save.auto ? Math.min(1, save.auto / .84) : START, rt, a1, a2, b1, b2;
const pm = (f, un) => new T.Material(X.quadV, f, un, { depthTest: false, depthWrite: false, side: T.DoubleSide });
const bright = pm(X.brightF, { a: { value: null }, px: { value: new T.Vector2() } }), blur = pm(X.blurF, { a: { value: null }, px: { value: new T.Vector2() } });
const comp = pm(X.compF, { a: { value: null }, b1: { value: null }, b2: { value: null }, uAsp: { value: 1 }, uCh: { value: 0 }, uSp: { value: 0 }, uFl: { value: 0 }, uT: u.uT, uDark: { value: 0 }, uWave: { value: 0 }, uL: { value: new T.Vector4() }, uFx: { value: new T.Vector4() }, uFy: { value: new T.Vector4() }, uP0: { value: new T.Vector3(1, 0, 0) }, uP1: { value: new T.Vector3(0, 1, 0) }, uP2: { value: new T.Vector3(0, 0, 1) } });
// saves store the position, so new levels go at the end. d: sharpest pixel ratio, px: most pixels, k: share of that, aa: edge smoothing
const QUALITY = [{ n: 'Auto', d: 1.45, px: 1.9e6, aa: 2 }, { n: 'Battery saver', d: 1.45, px: 1.9e6, k: .6, aa: 2 }, { n: 'Maximum', d: 2, px: 5e6, k: 1, aa: 4 }, { n: 'Balanced', d: 1.45, px: 1.9e6, k: .8, aa: 2 }, { n: 'High', d: 1.75, px: 3e6, k: 1, aa: 4 }];
const ratio = q => Math.min(devicePixelRatio || 1, q.d, Math.sqrt(q.px / (innerWidth * innerHeight))) * (q.k || scale);
const levels = () => [0, 1, 3, 4, 2].filter(i => i !== 4 || save.gfx === 4 || ratio(QUALITY[2]) > ratio(QUALITY[4]) * 1.05); // on a screen where High and Maximum come out the same, only Maximum is offered
function fit(fw, fh) { W = fw || innerWidth; H = fh || innerHeight; const d = fw ? 1 : ratio(QUALITY[save.gfx]), w = Math.round(W * d), h = Math.round(H * d); cv.width = w; cv.height = h; [rt, a1, a2, b1, b2].forEach(t => t && gl.free(t)); const mk = (k, s) => gl.target(Math.max(2, w / k | 0), Math.max(2, h / k | 0), k === 1, s); rt = mk(1, QUALITY[save.gfx].aa); a1 = mk(4); a2 = mk(4); b1 = mk(12); b2 = mk(12); cam.aspect = W / H; comp.uniforms.uAsp.value = W / H; }
const pass = (m, src, dst, x, y) => { if (m !== comp) { m.uniforms.a.value = src; m.uniforms.px.value.set(x, y); } gl.pass(m, dst, cv.width, cv.height); };

let CALM = 1; const calm = () => { CALM = save.calm ?? matchMedia('(prefers-reduced-motion: reduce)').matches ? .25 : 1; }; calm(); let pose = null, film = null, tilt = 0, bay = 0, sheet = '', pick = save.reach;
let ft = 1; const sm = k => 1 - (1 - k) ** ft; // smoothing per frame at 60 Hz, corrected by tick() for the real frame time
let sz = 1; const FX = new T.Vector4(), FY = new T.Vector4(), NOFX = new T.Vector4();
function draw() {
  const g = G, t = g.t; u.uT.value = t; u.uKick.value = kick; u.uPulse.value = (g.b % 1) * 170; u.uDist.value = g.D % (U * 320); u.uTrav.value = (g.D + g.cityOff) % CITY; u.uPx.value = g.x;
  const cc = g.cityCut; u.uCutOn.value = cc ? 1 : 0; if (cc) { u.uCutA.value = cc.a - g.D; u.uCutP.value = ease(cc.p); }
  const ho = g.hole; u.uHole.value.set(0, HY, -HR, ho ? ho.s : 0); u.uBoost.value = g.kickCam;
  const rz = ready() || bossIn(); u.uZone.value += ((rz && !cc ? 1 : 0) - u.uZone.value) * sm(.25);
  const gs = g.gaps.map(q => [rel(q.a), rel(q.b)]).filter(q => q[0] < 400); for (let i = 0; i < 6; i++) gs[i] ? u.uGap.value[i].set(...gs[i]) : u.uGap.value[i].set(1e5, 1e5);
  for (const m of [blocks, spikes, coins, chips, flow, slabs]) m.count = 0;
  for (const q of gs) for (const [z, s] of [[q[0], .4], [q[1], -.4]]) put(slabs, 0, -1.55, -(z - s), 0, 0, 0, 16.4, 3, .8, HOT, .5);
  if (film) film.tick(); if (g.fin && mode === 'play') finShow();
  const hs = g.haz; for (let i = hs.length; i--;) { const o = hs[i]; let z = rel(o.d); if (z > 330) continue; let x = o.x, y = o.lift || 0, k = 1, r = 0; if (o.ham) { const f = clamp((z / U - 1.05) / 1.1, 0, 1); y = 34 * f * f; }
    if (o.suck) { const q = Math.min(1, o.suck), e = q * q, a = q * 7; k = 1 - e * .92; const bx = lerp(x, 0, e), by = lerp(y + o.h / 2, HY, e), rr = Math.sin(q * Math.PI) * 9; x = bx + Math.cos(a) * rr; y = by + Math.sin(a) * rr - o.h * k / 2; z = lerp(z, HR, e); r = a; }
    if (o.fk && !o.suck) { const q = ((t * 17 + o.s * 40) | 0) % 7; if (q > 1) put(blocks, x + (q === 3 ? .5 : 0), y + o.h / 2, -z, 0, 0, 0, o.w * (q === 5 ? .8 : 1), o.h * (q === 4 ? .6 : 1), .15, ICE, 1.5 + kick); }
    else if (o.las && !o.suck) { if (z < U * 2.4 && !o.lift) { const on = z < o.z / 2 + 1.7, q = clamp(1 - z / (U * 2.4), 0, 1); if (on) { put(chips, x, .9, -168, 0, 0, 0, o.w * (.42 + rnd() * .16), .9, 425, [3, .7, 1.4], .55); } else put(chips, x, .06, -120, 0, 0, 0, .25 + o.w * q, .1, 325, [2.6, .4, 1.2], .25 + q * (.35 + kick * .5)); } }
    else if (o.dim && !o.suck && z < U * 1.7) { if (g.md < 2 && kick > .72) put(blocks, x, y + o.h / 2, -z, 0, 0, 0, o.w, o.h, o.z, ICE, 1.6); if (!g.md) put(blocks, x, .04, -z, 0, 0, 0, o.w, .05, o.z, ICE, .8); }
    else if (o.k === 'm') { const p = 1 + kick * .28; put(spikes, x, 1.05 + y + (o.up || 0), -z, t * 2 + o.s * 6, t * 1.4, r, .72 * p * k, .72 * p * k, .72 * p * k, o.hot ? HOT : ICE); }
    else if (o.ball) put(spikes, x, 1.7 * k + y + (o.up || 0), -z, -g.D * .3 + o.d * .3, 0, r, 1.9 * k, 1.9 * k, 1.9 * k, [.16, .15, .17]);
    else { put(blocks, x, y + o.h * k / 2, -z, r * .7, r * .5, r, o.w * k, o.h * k, o.z * k, o.war || o.tk ? ICE : HOT, (o.gr ? 1.7 : .8) + kick * .5); if (o.ham && y > 1 && z < U * 4 && !o.suck) put(blocks, x, .03, -z, 0, 0, 0, o.w, .05, o.z, HOT, .4 + 1.2 * (1 - y / 34)); } }
  for (const o of g.coins) { const z = rel(o.d); if (z < 230) { const k = .34 * (1 + kick * .25); put(coins, o.x, 1.05, -z, 0, t * 3 + o.s * 6, 0, k, k * 1.45, k, [2.2, 1.75, 1.15]); } }
  for (const p of bits) { if (p.z < 1.5 && Math.hypot(p.x - g.x, p.z) > 2.5) continue; const k = p.s * Math.min(1, p.l * 2.5); put(chips, p.x, p.y, -p.z, p.r, p.r * .7, p.r * .4, k, k, k * (p.g ? 2.4 : 1), p.c, p.g ? p.l * .6 : 1); }
  for (const f of FL) { const z = ((f.z - (g.D + g.cityOff) - t * 40 * f.v) % 420 + 420) % 420 - 15; put(flow, f.x, f.y, -z, 0, 0, 0, .18, .18, f.l * 2.2, f.c); }
  const w = g.boss; if (w && w.r < 330 && !(w.dead > 1)) { // the Warden: a turning ring of slabs around a burning core
    const n = 5 * w.hp + 1, y = w.y || 14, j = (w.hurt || 0) * .7; for (let i = 0; i < n; i++) { const a = w.a + i / n * 6.283, R0 = 8.2 + kick * .5; put(blocks, Math.cos(a) * R0 + (rnd() - .5) * j, y + Math.sin(a) * R0, -w.r, 0, 0, a, 5, 1.5, 3.4, w.open || g.menu || w.stun ? HOT : ICE, w.open ? 1.9 : .8); if (i % 2) put(blocks, Math.cos(-a * .7) * 5, y + Math.sin(-a * .7) * 5, -w.r - 1.5, 0, 0, -a * .7 + 1.57, .5, 3.4, .5, HOT, .7); }
    const p = 2.5 + kick * .8; put(spikes, 0, y, -w.r, t, t * 1.3, 0, p, p, p, w.hurt > 0 || w.open ? [4, 3.4, 2.6] : [3.4, .7, .25]); }
  [blocks, spikes, coins, chips, flow, slabs].forEach(done);
  // riders
  const alive = !g.dead, blink = g.inv > 0 && !g.dead && !g.auto && (t * 14 | 0) % 2 === 0; craft.visible = craftR.visible = alive && !blink; mine.uniforms.uHit.value = g.hit;
  const roll = clamp(-g.vx * .032, -.75, .75); craft.scale.setScalar(.8 * (sz += (g.size - sz) * sm(.12))); craft.position.set(g.x, .42 + g.y + Math.sin(t * 5) * .04 + kick * .05, 0); craft.rotation.set(-g.kickCam * .1, clamp(-g.vx * .012, -.3, .3), roll); craft.update(); craftR.world.set(craft.world); for (let i = 1; i < 16; i += 4) craftR.world[i] *= -1; carry(g, craft.visible); jets.forEach(j => j.mat.uniforms.uL.value = 1.5 + kick * .9 + g.kickCam * 3.5);
  ghosts.forEach((o, i) => { const e = g.ech[i], ok = e && !e.dead && g.b > e.born; o.m.visible = !!ok; o.t.visible = !!ok && !g.still; if (!ok) return; const L = lead(e), x = ex(e), x2 = ex(e, .12); o.m.position.set(x, .5, -L); o.m.rotation.z = clamp((x2 - x) * .5, -.7, .7); o.m.scale.setScalar(1.05); const a = o.t.geo.a.position; for (let k = 0; k < TN; k++) { const off = k * .055, z = -(L - 2.2 - off * U), q = ex(e, off); a.setXYZ(k * 2, q, .05, z); a.setXYZ(k * 2 + 1, q, 1.2, z); } a.dirty = true; o.t.mat.uniforms.uF.value = clamp((g.b - e.born) / 3, 0, 1); });
  seam.visible = !!cc && cc.p < 2 && g.wave > 0; if (cc) { seam.position.z = -(cc.a - g.D); seam.mat.uniforms.uA.value = g.wave; }
  // camera
  const tall = clamp(1.2 - cam.aspect, 0, .8), sh = g.shake * .28 * CALM, n = k => Math.sin(t * 47 * k) * sh, dq = Math.min(1, g.dead * .7);
  cam.fov = 62 + tall * 16 + g.kickCam * 15 + kick * .8 - (g.slow ? 5 : 0);
  // the camera trails the ship, but never by more than the screen is wide enough to show
  const room = Math.max(.15, (Math.tan(cam.fov * Math.PI / 360) * cam.aspect * (7.6 - g.kickCam * 1.6) - 2.15) * .72), lag = clamp(g.x * .2, -room, room); cam.position.set(g.x - lag + n(1.1), 4.1 + n(1.37) + dq * 3 + (mode === 'title' ? -.4 + Math.sin(t * .3) * .6 : 0), 9.6 - g.kickCam * 1.6 + dq * 4 + (mode === 'title' ? 1.5 : 0));
  if (mode === 'title') cam.position.x += Math.sin(t * .23) * 3.4; { const p = ZONES[mode === 'title' ? (pick === ANY ? (t / 3 | 0) % ZONES.length : pick) : film && film.look !== undefined ? film.look : g.zone === ANY || g.dl ? g.look : g.zone].p, sp = film && film.look !== undefined ? 1 : sm(.06); for (let i = 0; i < 3; i++) { const q = comp.uniforms['uP' + i].value; q.x += (p[i * 3] - q.x) * sp; q.y += (p[i * 3 + 1] - q.y) * sp; q.z += (p[i * 3 + 2] - q.z) * sp; } }
  bay += ((sheet === 'hangar' ? 1 : 0) - bay) * sm(.12); if (bay > .002) { const a = t * .35, c = cam.position; c.x = lerp(c.x, g.x + Math.sin(a) * 6 + 2, bay); c.y = lerp(c.y, 3.1, bay); c.z = lerp(c.z, 8.6, bay); cam.fov = lerp(cam.fov, 46, bay); }
  tilt += ((g.roll || 0) * CALM - tilt) * sm(.07); { const a = -g.vx * .0032 + n(.8) * .06 + tilt; cam.up.set(Math.sin(a), Math.cos(a), 0); }
  u.uEye.value += ((mode === 'title' ? 0 : g.eye) - u.uEye.value) * sm(.06); { const q = comp.uniforms.uFx.value, w = mode === 'title' ? NOFX : FX; q.x = w.x; q.w = w.w; q.y += (w.y - q.y) * sm(.08); q.z += (w.z * CALM - q.z) * sm(.05); const e = comp.uniforms.uFy.value, f = mode === 'title' ? NOFX : FY; e.x += (f.x - e.x) * sm(.06); e.y += (f.y * CALM - e.y) * sm(.05); e.z += (f.z * CALM - e.z) * sm(.05); e.w = f.w; }
  if (g.bob) cam.position.y += Math.abs(Math.sin(g.b * Math.PI)) * 1.5 * g.bob; cam.look(lerp(g.x - lag - clamp(g.x * .25, -room * 1.25, room * 1.25), g.x, bay), lerp(4.6 + tall * 1.2 - (mode === 'title' ? 5.5 * tall : 0), -.9, bay), lerp(-30, 0, bay));
  if (film) film.shoot(); if (g.fin && mode === 'play') finCam(); if (pose) pose();
  // screen-space lens for your own black hole
  const uL = comp.uniforms.uL.value; if (ho) { const [lx, ly] = cam.project(0, HY, -HR); uL.set(lx * .5 + .5, ly * .5 + .5, .072 * ho.s, 0); } else uL.z = 0;
  const c = comp.uniforms; c.uCh.value = .012 + kick * .006 + g.kickCam * .07 + g.hit * .09; c.uSp.value = g.dead ? 0 : .035 + g.kickCam * .16 + (ho ? .04 : 0); c.uFl.value = g.flash * .8 * CALM; c.uDark.value = g.dead ? Math.min(.75, g.dead * .8) : 0; c.uWave.value = g.wave;
  for (const m of list) if (m.auto && !m.parent) m.update();
  gl.render(list, cam, rt);
  pass(bright, rt, a1, 1 / rt.w, 1 / rt.h); pass(blur, a1, a2, 1 / a1.w, 0); pass(blur, a2, a1, 0, 1 / a1.h); pass(blur, a1, b1, 2 / a1.w, 0); pass(blur, b1, b2, 0, 1 / b1.h); pass(blur, b2, b1, 1.6 / b1.w, 0); pass(blur, b1, b2, 0, 1.6 / b1.h);
  c.a.value = rt; c.b1.value = a1; c.b2.value = b2; pass(comp, rt, null); aid();
}

/* ================= screens and input ================= */
let msgT = 0, held = '', toastT = 0; const nf = n => Math.floor(n).toLocaleString('en-IN'); function toast(s) { $('toast').textContent = s; $('toast').className = 'on'; toastT = 2.6; }
function flashMsg(s, d) { if (film) return; $('msg').textContent = s; $('msg').className = 'on'; msgT = d; }
let shown = -1, hudK = ''; function hud(dt) {
  if (msgT > 0 && (msgT -= dt) <= 0) $('msg').className = ''; if (toastT > 0 && (toastT -= dt) <= 0) $('toast').className = '';
  const want = mode !== 'play' ? '' : G.slow && !G.tut ? (pc ? 'Click to cut' : 'Flick up') : ''; if (want !== held) { held = want; if (want) flashMsg(want, 99); else if (msgT > 50) msgT = .01; }
  M.sfx.hush(G.hush); if (mode !== 'play') return; if (bossIn() && !G.tut && G.boss.hp === G.boss.full && !G.boss.told) { G.boss.told = 1; flashMsg('Cut now', 1.2); }
  { const n = Math.floor(G.score); if (n !== shown) $('score').textContent = nf(shown = n); if (G.foe && !G.foeOut && n > G.foe) { G.foeOut = 1; $('foe').textContent = 'You’re ahead'; flashMsg('Score beaten', 1.6); M.sfx.full(); buzz([30, 40, 30, 40, 120]); } } const w = G.war ? G.war.hull() + .001 : G.boss && !G.boss.dead ? G.boss.hp : 0, cold = Math.ceil(G.cold), wo = bossIn(), k = [G.war && G.war.label(), G.hull, G.cuts, G.orbs, mul(), w, cold, G.lock > 0, wo, hot(), G.low].join(); if (k === hudK) return; hudK = k;
  $('hull').innerHTML = Array.from({ length: G.max }, (_, i) => `<i class="${i < G.hull ? '' : 'x'}"></i>`).join(''); $('mul').textContent = mul() > 1 ? 'x' + mul() : ''; $('mul').className = G.low ? 'low' : '';
  $('boss').hidden = !w; if (w) $('boss').lastElementChild.style.setProperty('--f', w / (G.war ? 3 : G.boss.full) * 100 + '%'); $('boss').firstElementChild.textContent = G.war ? G.war.label() : wo ? 'Cut now' : w && G.boss.stun ? 'Warden' : 'Dodge'; $('boss').className = wo ? 'on' : '';
  $('cuts').querySelectorAll('i').forEach((e, i) => e.style.setProperty('--f', clamp(G.cuts - i, 0, 1) * 100 + '%')); const nd = need(), full = G.orbs >= nd; $('hole').className = full ? 'on' : cold ? 'cold' : ''; const hs = $('hole').lastElementChild, cs = $('cuts').lastElementChild, ht = cold ? 'Cooling ' + cold : pc ? 'Black hole (S)' : 'Black hole', ct = hot() ? 'Overheated' : pc ? 'Cut (W)' : 'Cut'; if (hs.textContent !== ht) hs.textContent = ht; if (cs.textContent !== ct) cs.textContent = ct; $('cuts').className = (hot() ? 'hot ' : '') + (G.lock > 0 ? 'lock' : ''); $('hole').firstElementChild.style.setProperty('--f', Math.min(1, G.orbs / nd) * 100 + '%');
  if (!G.war && !G.tut) day().jobs.forEach((m, i) => { if (!save.dm.done.includes(i) && !G.said.has(m.t) && jobN(m, true) >= m.n) { G.said.add(m.t); toast('Daily job done: ' + m.t); M.sfx.full(); } });
  if (!G.war) for (const m of active()) if (!G.said.has(m) && prog(m, true) >= m.n) { G.said.add(m); toast('Mission done: ' + m.t); M.sfx.full(); } }

// missions: three at a time; progress is saved totals plus the current run
const active = () => MISSIONS.filter((_, i) => !save.done.includes(i)).slice(0, 3);
const tally = () => ({ cuts: G.ncut, lights: G.lights, holes: G.holes, laps: G.loop, crushed: G.crushed, near: G.near, wardens: G.wardens, score: Math.floor(G.score), killed: G.killed, chain: G.chainBest, fed: G.fed, clean: G.cleanBest, daily: G.daily ? 1 : 0, home: G.home, zone: G.zone + 1, hard: G.hardW, holo: G.holo });
const prog = (m, live) => { const now = live ? tally()[m.k] : 0; return m.one ? Math.max(live ? now : save.count['1' + m.k] || 0) : (save.count[m.k] || 0) + now; };

const today = () => mode === 'play' && G.dl && !G.old ? G.dl.day : dayName(); // a daily in progress stays on the day it started, even past midnight
const at = day => { const [y, m, d] = day.split('-'); return new Date(y, m - 1, d); };
const before = day => { const [y, m, d] = day.split('-'); return dayName(new Date(y, m - 1, d - 1)); };
// today's delivery and its three jobs. Progress starts over when the date changes
const day = () => { if (save.dm?.day !== today()) { save.dm = { day: today(), c: {}, done: [] }; store(); } return daily(save.dm.day); };
const jobN = (m, live) => { const c = save.dm.c, now = live ? tally()[m.k] || 0 : 0; return m.one ? Math.max(now, c['1' + m.k] || 0) : (c[m.k] || 0) + now; };
let paused = false, isDaily = false;
const show = id => { for (const i of ['title', 'over', 'hangar', 'missions', 'settings', 'warn', 'war', 'day', 'card', 'dare']) $(i).hidden = i !== id; sheet = ['hangar', 'missions', 'settings', 'war', 'day', 'card', 'dare'].includes(id) ? id : ''; };
// a dare: someone's score on someone's road, carried by a link. #v=stage.difficulty.road.score, or #d=day.score for a daily
let dare = null;
const readDare = h => { const n = s => parseInt(s, 36), ok = s => s > 0 && s < 1e11; let m = /^#v=(\d\d?)\.([012])\.([0-9a-z]{1,6})\.([0-9a-z]{1,8})$/.exec(h); if (m) return +m[1] <= ANY && n(m[3]) && ok(n(m[4])) ? { zone: +m[1], md: +m[2], seed: n(m[3]), score: n(m[4]) } : null; m = /^#d=(20\d\d-\d\d?-\d\d?)\.([0-9a-z]{1,8})$/.exec(h); return m && ok(n(m[2])) && dayName(at(m[1])) === m[1] && at(m[1]) - Date.now() < 864e5 ? { day: m[1], score: n(m[2]) } : null; };
const dareLink = () => { const s = Math.floor(G.score).toString(36); return G.score < 1 || G.pre ? '' : G.daily ? '#d=' + G.dl.day + '.' + s : `#v=${G.z0}.${G.md}.${G.seed.toString(36)}.${s}`; };
function openDare() {
  const d = readDare(location.hash); if (!/^#[vd]=/.test(location.hash) || mode === 'play' || mode === 'story') return; history.replaceState(null, '', location.pathname + location.search);
  if (!d) return toast('That link is broken');
  if (mode === 'over') menu(); dare = d; $('eh').textContent = 'Beat ' + nf(d.score); $('et').textContent = (d.day ? (d.day === dayName() ? 'Today’s daily, ' : 'A daily from another day, ') + daily(d.day).name + '.' : ZONES[d.zone].n + (d.zone < ANY ? ' on ' + MODES[d.md].n : '') + '.') + ' Same road, your turn.' + (save.tut ? '' : ' You learn the controls first.'); show('dare');
}
const begin = () => dare && dare.zone === ANY && save.scare === null ? warn(() => go()) : go();
function go(isDay) { if (isDay !== undefined) { isDaily = isDay; dare = null; } if (dare) isDaily = !!dare.day; const D = isDaily && dare ? daily(dare.day) : day(), own = dare && !isDaily, seed = isDaily ? D.seed : own ? dare.seed : 0;
  save.ship = save.own.includes(save.ship) ? save.ship : 0; wear(save.ship); reset(false, isDaily ? D.zone : own ? dare.zone : pick, seed, own ? dare.md : undefined); G.foe = dare ? dare.score : 0; $('foe').textContent = dare ? 'Beat ' + nf(dare.score) : ''; if (isDaily) { G.dl = D; G.old = D.day !== dayName(); G.look = D.look; G.hull = ++G.max; } G.said = new Set(); mode = 'play'; bits.length = 0; hudK = ''; stepI = 0; paused = false; M.sfx.reset(); show(''); document.activeElement?.blur(); keys(); if (G.zone === ANY) { G.pre = save.pre || own ? 0 : 1; G.preAt = 0; } $('hud').hidden = false; $('msg').className = ''; msgT = 0; held = '';
  if (save.cutOk) flashMsg(isDaily ? D.name : ZONES[G.zone].n + (G.zone < ANY ? '\n' + G.mo.n : ''), 1.5); { const g = G; setTimeout(() => { if (G === g && !g.dead) toast(isDaily ? (g.old ? 'That day: ' : 'Today: ') + D.twists.map(t => t[0]).join(' and ') : ZONES[g.zone].why); }, 1900); } }
function end() { const D = day(); mode = 'over'; M.sfx.reset(); const s = Math.floor(G.score), t = tally(), c = save.count, lines = [], was = active(); let got = Math.round(G.lights * (G.zone === ANY ? 1.5 : G.mo.light));
  for (const k in t) { c[k] = (c[k] || 0) + t[k]; c['1' + k] = Math.max(c['1' + k] || 0, t[k]); }
  for (const m of active()) if (prog(m) >= m.n) { save.done.push(MISSIONS.indexOf(m)); got += m.r; lines.push(m.t + ' +' + m.r); }
  const jc = save.dm.c; for (const k in t) { jc[k] = (jc[k] || 0) + t[k]; jc['1' + k] = Math.max(jc['1' + k] || 0, t[k]); }
  D.jobs.forEach((m, i) => { if (!save.dm.done.includes(i) && jobN(m) >= m.n) { save.dm.done.push(i); got += m.r; lines.push(m.t + ' +' + m.r); } });
  if (G.home && G.first) got += [300, 600, 1000][G.md]; if (G.won && G.daily && !G.old && save.won !== D.day) { save.sent++; save.streak = save.won === before(D.day) ? save.streak + 1 : 1; save.won = D.day; got += 100 + 20 * Math.min(10, save.streak); }
  // single-run missions still to come must be earned from here on
  for (const k in t) delete c['1' + k]; save.light += got; save.echo = Array.from(G.rec);
  let rec = '', bs = 0; if (G.daily && !G.old) { if (save.day !== D.day) { save.day = D.day; save.dayBest = 0; } if (s > save.dayBest) { save.dayBest = s; rec = 'New best today! '; } bs = save.dayBest; const e = save.log[D.day] ||= [0, 0]; e[0] ||= G.won ? 1 : 0; e[1] = bs; for (const k of Object.keys(save.log).sort((a, b) => at(a) - at(b)).slice(0, -60)) delete save.log[k]; }
  else if (!G.daily) { const k = key(G.z0, G.md); if (s > (save.top[k] || 0)) { save.top[k] = s; rec = 'Best from this stage! '; } if (s > save.best) { save.best = s; rec = 'New best! '; } bs = save.top[k] || 0; } store(); // one best for each stage you start from and mode
  const w = G.home ? ['Pizza delivered', ['Cold. You ate it anyway. Medium pays a bigger tip.', 'Lukewarm. You tipped yourself nothing. Hard pays a bigger tip.', 'Still hot. The you from tomorrow cried.'][G.md] + ' Anything is open: it’s where the black hole put every rule it ate.'] : G.won ? ['Pizza delivered', G.dl.name + ' is done.' + (G.old ? ' It was from another day, so the streak stays as it is.' : save.streak > 1 ? ' That’s ' + save.streak + ' days in a row.' : ' A new address opens at midnight.')] : WHY[G.why], z = ZONES[G.zone], sec = Math.round(G.t), nx = active()[0]; if (!G.daily && !G.home) { const k = key(G.zone, G.md); save.fails[k] = (save.fails[k] || 0) + 1; } store();
  panel(w[0], nf(s), (G.foe ? s > G.foe ? 'Dare won by ' + nf(s - G.foe) + '. Send it back!\n' : nf(G.foe - s + 1) + ' short of winning the dare.\n' : '') + (rec || (bs ? 'Best ' + nf(bs) + '. ' : '')) + '+' + nf(got) + ' light.\nYou reached ' + (G.pre ? 'the 5% stage' : z.n + (G.zone < ANY && !G.daily ? ' on ' + G.mo.n : '')) + ' and lasted ' + (sec > 59 ? (sec / 60 | 0) + '\u00a0min\u00a0' : '') + sec % 60 + '\u00a0s.' + (G.up && !dare && (pick = Math.min(save.reach, ANY - 1)) ? ' Next ride starts there.' : '') + '\n' + (G.hits.length ? 'Lives lost to: ' : 'No lives lost') + G.hits.map(k => WHY[k][2]).join(', ') + '.' + (lines.length ? '\nMission done: ' + lines.join(', ') : nx ? '\nMission not done yet: ' + nx.t + ' (' + nf(nx.one ? was.includes(nx) ? Math.min(nx.n, t[nx.k] || 0) : 0 : Math.min(nx.n, prog(nx))) + '/' + nf(nx.n) + ')' : ''), 'Ride again', w[1]); }
const key = (z, m) => z === ANY ? 30 : z + [10, 0, 20][m];
// stage 1's riddle is about doing nothing, so a new player would solve it by accident: it waits for the first crash
const armed = z => z > 0 || save.reach > 0 || [0, 1, 2].some(m => save.fails[key(0, m)] || save.found.includes(key(0, m)));
const riddle = (z, m) => { if (!armed(z)) return 'Every stage hides a riddle. This one wakes up after your first crash.'; const o = ZONES[z], k = key(z, m), h = o.h.replace('{n}', o.q[m]); if (save.found.includes(k)) return 'Shortcut: ' + h; // Easy tells you, Medium makes you earn the hint, Hard never gives one
  return z < ANY && m === 2 ? 'Riddle: ' + o.x : z < ANY && m === 0 ? 'Riddle: ' + o.r + ' Hint: ' + h : 'Riddle: ' + o.r + ((save.fails[k] || 0) >= 3 ? ' Hint: ' + h : ''); };
function panel(h, s, b, a, why = '') { $('toast').className = ''; toastT = 0; $('ow').textContent = why; $('ow').hidden = !why; $('or').textContent = G.tut || G.daily || G.pre || G.home ? '' : riddle(G.zone, G.md); $('oh').textContent = h; $('os').textContent = s; $('ob').textContent = b; $('again').textContent = a; $('share').hidden = a !== 'Ride again'; $('hud').hidden = true; show('over'); $('msg').className = ''; }
// the last stage
function chaos() { const g = G; return director({ G: g, save, fx: g.auto ? new T.Vector4() : FX, fy: g.auto ? new T.Vector4() : FY, wear: g.auto ? () => {} : wear, begin: () => { g.zb = g.a0 = Math.ceil(g.b / 4) * 4; }, boss: () => { if (!g.boss) g.boss = { hp: 1, full: 1, r: 330, t: 0, shot: 0, a: 0 }; }, toast: g.auto ? () => {} : toast, flash: g.auto ? () => {} : flashMsg, buzz, pause, sfx: (n, v) => { if (!g.auto) { M.sfx.any(n, v); if (HAP[n]) buzz(HAP[n], n === 'ding' || n === 'full'); } },
  mine: o => g.haz.push({ k: o.ball ? 'b' : 'm', w: 1.5, h: 1.6, z: .8, s: rnd(), hot: 1, rnd: 1, ...o, d: g.D + o.r, r: undefined }),
  rain: b => { const f = .5 + (b % 5) * .35; for (let i = 0; i < 6; i++) g.coins.push({ d: g.D + 170 + i * 3.6, x: Math.sin(b * f + i * f / 6) * 5.4 * (i % 2 && b % 3 === 0 ? -1 : 1), s: rnd() }); },
  crowd: () => { const r = Array.from(g.rec); g.ech = [0, 1, 2].map(i => ({ rec: r.map((x, k) => clamp(x + Math.sin(k * .05 + i * 2) * 4, -6.5, 6.5)), i, born: g.b, soft: 0 })); } }); }
let after = null; function warn(f) { save.fails ||= {}; after = f || null; if (!f) paused = true; $('hud').hidden = true; show('warn'); M.sfx.any('whisper', .8); }
function pause(auto) { if (mode !== 'play' || paused || G.dead) return; if (G.war) { if (auto !== true) G.war.ask(); return; } paused = true; if (auto !== true) G.q.stop = (G.q.stop || 0) + 1; navigator.vibrate?.(0); buzzEnd = 0; M.sfx.engine(0, 1, 0); panel('Paused', nf(G.score), active().map(m => m.t + ' (' + nf(Math.min(m.n, prog(m, true))) + '/' + nf(m.n) + ')').join('\n'), 'Keep riding'); }
function menu() { if (!open(pick)) pick = save.reach; G?.c?.stop(); $('tut').hidden = true; mode = 'title'; paused = false; reset(true); G.menu = 1; G.gen = 0; stepI = 0; wear(save.ship); show('title'); $('hud').hidden = true; label(); }
const open = z => z <= save.reach || save.any > 1 || z === ANY && !!save.any, hop = d => clamp(pick + d, 0, ANY); // any: 1 opens the last stage, 2 opens them all
function label() { const ok = open(pick); $('zn').textContent = ZONES[pick].n; $('ride').disabled = !ok; $('zs').textContent = !ok ? 'Locked. Beat the Warden in ' + ZONES[pick - 1].n + ', or solve its riddle.' : (pick === ANY ? 'Last stage. Best ' + nf(save.best) : 'Stage ' + (pick + 1) + '. ' + MODES[save.mode].d + (save.top[key(pick, save.mode)] ? '. Best ' + nf(save.top[key(pick, save.mode)]) : '')); $('zl').disabled = !pick; $('zr').disabled = hop(1) === pick; $('zq').textContent = !ok ? ZONES[pick].why + '.' : save.tut ? (pick === ANY ? 'No modes here. It’s literally anything. ' : '') + riddle(pick, save.mode) : ''; $('modes').hidden = !save.tut || pick === ANY || !ok; [...$('modes').children].forEach((b, i) => { const ok = (save.clear[pick] || []).includes(i); b.textContent = MODES[i].n + (ok ? ' ✓' : ''); b.setAttribute('aria-pressed', i === save.mode); }); for (const e of [$('zones'), $('versus'), document.querySelector('nav')]) e.hidden = !save.tut; $('ride').textContent = !ok ? 'Locked' : save.tut ? 'Ride' : 'Start'; $('daily').textContent = save.won === today() ? 'Daily ✓' : 'Daily'; }
let look = save.ship; function bayUI() { const s = SHIPS[look], own = save.own.includes(look); wear(look); $('sn').textContent = s.n; $('sd').textContent = s.d; $('sl').disabled = !look; $('sr').disabled = look === SHIPS.length - 1; const b = $('take'); b.disabled = !own && save.light < s.c; b.textContent = own ? (save.ship === look ? 'Selected' : 'Select') : b.disabled ? nf(s.c - save.light) + ' more light' : 'Unlock for ' + nf(s.c); bank(); }
const bank = () => document.querySelectorAll('.bank').forEach(e => e.textContent = nf(save.light) + ' light');
function openSheet(id) { show(id); bank(); if (id === 'hangar') { look = save.ship; bayUI(); }
  if (id === 'missions') { const l = $('ml'); l.textContent = ''; for (const m of active()) { const li = document.createElement('li'), a = document.createElement('span'), r = document.createElement('em'), bar = document.createElement('i'), p = Math.min(m.n, prog(m)); a.textContent = m.t; r.textContent = '+' + m.r; bar.style.setProperty('--f', p / m.n * 100 + '%'); li.append(a, r, bar); l.append(li); } if (!l.children.length) l.innerHTML = '<li>Every mission is done.</li>'; }
  if (id === 'settings') opts(); }
let tab = 0; function opts() { $('help').textContent = pc ? 'Move the mouse or press A and D to steer. Click or press W to cut. Right-click or press S for a black hole. Esc pauses.' : 'Drag to steer. Flick up to cut. Flick down for a black hole when the bar is full.'; const o = $('opts'); o.textContent = ''; const row = (n, v, f) => { const b = document.createElement('button'), s = document.createElement('b'); b.textContent = n; s.textContent = v; b.append(s); b.onclick = () => { f(); store(); M.sfx.tap(); opts(); }; o.append(b); };
  [...$('tabs').children].forEach((b, i) => b.setAttribute('aria-pressed', i === tab)); if (tab === 2) $('help').textContent = '';
  if (tab === 0) {
    row('Steering', { .75: 'Slow', 1: 'Normal', 1.35: 'Fast' }[save.sens] || 'Custom', () => { save.sens = { .75: 1, 1: 1.35, 1.35: .75 }[save.sens] || 1; });
    if (navigator.vibrate) row('Vibration', save.still ? 'Off' : save.hard ? 'Strong' : 'Normal', () => { if (save.still) save.still = save.hard = false; else if (!save.hard) save.hard = true; else { save.still = true; navigator.vibrate(0); } buzz([40, 50, 90]); });
    if (open(ANY)) row('Jump scares', save.scare ? 'On' : 'Off', () => { save.scare = !save.scare; });
    row('How to play', 'Show me', teach); row('Story', 'Watch', () => story(menu));
  } else if (tab === 1) {
    const q = levels(), hz = Math.round(1000 / fastest), caps = hz > 66 ? [0, 60, 30] : [0, 30], turn = (l, v) => l[(l.indexOf(v) + 1) % l.length];
    row('Quality', QUALITY[save.gfx].n, () => { save.gfx = turn(q, save.gfx); if (!save.gfx) { save.auto = 0; scale = START; } slowN = 0; fit(); });
    row('Frame rate', save.cap ? 'Up to ' + save.cap : 'Full', () => { save.cap = turn(caps, save.cap); });
    row('Motion', CALM < 1 ? 'Reduced' : 'Full', () => { save.calm = CALM === 1; calm(); });
    row('Show frame rate', save.fps ? 'On' : 'Off', () => { save.fps = !save.fps; });
    if (document.fullscreenEnabled) row('Full screen', document.fullscreenElement ? 'On' : 'Off', () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: 'hide' })).catch(() => {}); });
    $('help').textContent = `Drawing ${cv.width} × ${cv.height} pixels. ` + (save.gfx ? 'If it stutters, pick a lower quality or Auto.' : 'Auto lowers this if your device can’t keep up.');
  } else {
    row('Sound', save.mute ? 'Off' : 'On', () => { save.mute = !save.mute; M.setMute(save.mute); });
    row('Music', save.quiet ? 'Off' : save.soft ? 'Quiet' : 'Normal', () => { if (save.quiet) save.quiet = save.soft = false; else if (!save.soft) save.soft = true; else save.quiet = true; M.setSoft(save.soft); });
    row('Soundtrack', save.track ? M.TRACKS[save.track] : 'Changes by zone', () => { save.track = (save.track + 1) % M.TRACKS.length; });
  } }
[...$('tabs').children].forEach((b, i) => { b.onclick = () => { tab = i; M.sfx.tap(); opts(); }; }); document.addEventListener('fullscreenchange', () => { if (sheet === 'settings') opts(); });
const tap = (id, f) => { $(id).onclick = () => { M.wake(); M.sfx.tap(); f(); }; };
for (const [id, v] of [['wy', true], ['wn', false]]) tap(id, () => { save.scare = v; store(); show(''); if (after) after(); else { paused = false; $('hud').hidden = false; } });
[...$('modes').children].forEach((b, i) => b.onclick = () => { M.wake(); M.sfx.tap(); save.mode = i; store(); label(); });
// ---- playing a friend: this code loads only when someone opens it ----
let duel = null, invite = ''; if (!MULTIPLAYER) { $('versus').disabled = true; $('versus').textContent = 'Play a friend (coming soon)'; } else { const h = location.hash.slice(1); if (/^[2-9A-Z]{6}$/.test(h)) { invite = h; history.replaceState(null, '', location.pathname); } }
function dropSlab(s) { // four beats of someone else's road, spliced into mine
  if (G.cut || G.cityCut || G.hole) return false; let d0 = Math.ceil(G.D / U + 8) * U; for (const g of G.gaps) if (d0 > g.a - U && d0 < g.b + U) d0 = Math.ceil(g.b / U + 1) * U;
  for (const l of [G.haz, G.coins]) for (const o of l) if (o.d >= d0) o.d += C; for (const g of G.gaps) if (g.a >= d0) { g.a += C; g.b += C; } G.gen += 4;
  for (const o of s.walls) G.haz.push({ k: 'b', war: 1, d: d0 + o.off * U, x: o.x, w: o.w, h: o.kind === 1 ? 7 : o.h, z: o.kind === 1 ? 2.4 : 1.4, ham: o.kind === 1 ? 1 : 0, s: rnd() }); if (s.gap) G.gaps.push({ war: 1, a: d0 + s.gap.off * U, b: d0 + (s.gap.off + s.gap.len) * U });
  G.wave = .6; G.shake = Math.max(G.shake, .7); M.sfx.slam(0); buzz([40, 30, 80]); toast('Slab incoming'); return true;
}
const warApi = {
  show, tap: () => M.sfx.tap(), ding: () => M.sfx.any('ding', .8), buzz, flash: (t, d) => flashMsg(t, d), ship: () => save.ship, drop: dropSlab, menu, stop() { if (G.war) { reset(true); G.menu = 1; G.gen = 0; } mode = 'title'; $('hud').hidden = true; $('msg').className = ''; },
  play(seed, ghost, war) { wear(save.ship); reset(false, 0, seed); G.ship = { ...SHIPS[save.ship], hull: 3, steer: 1, cut: 8, hole: 20 }; G.hull = G.max = 3; G.daily = false; G.war = war; G.ech = [ghost]; G.said = new Set(); mode = 'play'; bits.length = 0; hudK = ''; stepI = 0; paused = false; M.sfx.reset(); show(''); document.activeElement?.blur(); keys(); $('hud').hidden = false; $('msg').className = ''; msgT = 0; held = ''; return G; },
  verdict(won, over) { flashMsg(won === null ? 'Dead heat' : won ? 'Round won' : 'Round lost', 2.2); if (won) { M.sfx.full(); buzz([30, 40, 30, 40, 120]); } else M.sfx.any('horn', .6); if (over) { save.light += won ? 60 : 20; store(); } },
  away() { if (!G.dead) { G.inv = 0; G.hull = 1; hurt('away'); } },
  async share(code) { const url = location.origin + location.pathname + '#' + code, text = 'Race me in Sever. Room code: ' + code; try { if (navigator.share) await navigator.share({ title: 'Sever', text, url }); else { await navigator.clipboard.writeText(url); toast('Link copied'); } } catch (e) {} },
};
async function versus() { if (!MULTIPLAYER) return; try { duel ||= (await import('./war.js')).slabWar(warApi); const c = invite; invite = ''; if (c) duel.join(c); else duel.home(); } catch (e) { toast('Couldn’t load. Check your internet.'); } }
let taps = 0; document.querySelector('#title h1').onclick = () => { M.wake(); if (++taps === 7 && save.any < 2) { save.any = 2; pick = Math.min(save.reach + 1, ANY); store(); label(); toast('Every stage is open'); M.sfx.any('laugh', 1); } };
tap('versus', versus); tap('ride', () => !save.story ? story(() => $('ride').click()) : !save.tut ? teach() : pick === ANY && save.scare === null ? warn(() => go(false)) : go(false)); tap('daily', dayUI); tap('dgo', () => go(true)); tap('zl', () => { pick = hop(-1); label(); }); tap('zr', () => { pick = hop(1); label(); }); tap('sl', () => { look--; bayUI(); }); tap('sr', () => { look++; bayUI(); });
tap('take', () => { if (!save.own.includes(look)) { save.light -= SHIPS[look].c; save.own.push(look); M.sfx.full(); } save.ship = look; store(); bayUI(); }); tap('quit', menu); tap('again', () => { if (paused) { paused = false; show(''); $('hud').hidden = false; } else begin(); }); tap('ey', () => save.tut ? begin() : teach()); tap('en', () => { dare = null; menu(); });
document.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { M.wake(); M.sfx.tap(); openSheet(b.dataset.s); }); document.querySelectorAll('.back').forEach(b => b.onclick = () => { M.sfx.tap(); wear(save.ship); show('title'); label(); });
// ---- the daily's page ----
const jobRow = (l, m, p, done) => { const li = document.createElement('li'), a = document.createElement('span'), r = document.createElement('em'), bar = document.createElement('i'); a.textContent = m.t; r.textContent = done ? '✓' : '+' + m.r; bar.style.setProperty('--f', (done ? 100 : Math.min(m.n, p) / m.n * 100) + '%'); li.append(a, r, bar); l.append(li); };
const week = () => { let d = dayName(), n = 0, any = 0; for (let i = 0; i < 7; i++, d = before(d)) if (save.log[d]) { any = 1; n += save.log[d][0]; } return any && save.sent ? `${n} of the last 7 days delivered, ${nf(save.sent)} in all. ` : ''; };
function dayUI() {
  const D = day(), l = $('dl'), n = new Date(), left = Math.ceil((new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n) / 6e4); l.textContent = ''; $('dn').textContent = D.name;
  $('dt').textContent = `Today’s address: ${ZONES[D.zone].n}, with ${D.twists.map(t => t[0]).join(' and ')}. Beat the Warden to deliver.`; D.jobs.forEach((m, i) => jobRow(l, m, jobN(m), save.dm.done.includes(i)));
  $('db').textContent = (save.won === D.day ? 'Delivered. ' : '') + (save.day === D.day && save.dayBest ? 'Best today ' + nf(save.dayBest) + '. ' : '') + (save.streak > 1 && [D.day, before(D.day)].includes(save.won) ? save.streak + ' day streak. ' : '') + week() + `New one in ${left / 60 | 0} h ${left % 60} min.`; show('day');
}
// ---- sharing: a picture made on the spot, plus the text ----
let shot = null;
// links always lead to the game's own page, also from a copy inside another site such as itch.io
const HOME = /^(localhost|127\.0\.0\.1|rohith-sp\.github\.io)$/.test(location.hostname) ? location.href.split(/[#?]/)[0].replace(/index\.html$/, '') : document.querySelector('link[rel=canonical]').href;
async function copy(text) { try { await navigator.clipboard.writeText(text); return true; } catch (e) { const a = document.createElement('textarea'); a.value = text; a.readOnly = true; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); return ok; } } // the second way works where a frame may not use the first
const result = () => { const sec = Math.round(G.t), time = (sec > 59 ? (sec / 60 | 0) + ' min ' : '') + sec % 60 + ' s', base = HOME, url = base + dareLink(); return { url,
  text: (G.home ? `I delivered the pizza on ${G.mo.n} with ${nf(G.score)} in Sever. Same road, your turn:` : G.won ? `I delivered ${G.old ? 'an old' : 'today’s'} pizza (${G.dl.name}) with ${nf(G.score)} in Sever. Same road, your turn:` : `I scored ${nf(G.score)} in Sever${G.daily ? '’s daily, ' + G.dl.name : ''}. Same road, your turn:`) + ' ' + url,
  o: { score: nf(G.score), rank: rank(G.score), stamp: G.won ? 'Pizza delivered' : '', line: (G.daily ? 'Daily: ' + G.dl.name : G.pre ? '5% stage' : ZONES[G.zone].n + (G.zone < ANY ? ' on ' + G.mo.n : '')), stats: [[time, 'survived'], [String(G.wardens), G.wardens === 1 ? 'Warden beaten' : 'Wardens beaten'], ['x' + G.chainBest, 'best chain'], G.won && !G.old && save.streak > 1 ? [String(save.streak), 'day streak'] : [String(G.ncut), 'cuts']], foot: 'Beat it: ' + base.replace(/^https?:\/\/|\/$/g, '') } }; };
function picture() { // one frame from a flattering angle, at card size, copied before the browser clears it
  const g = G, keep = {}; for (const [k, v] of Object.entries({ dead: 0, inv: 0, hit: 0, flash: 0, shake: 0, kickCam: 0, wave: 0, slow: false, haz: [], gaps: [], cityCut: null, hole: null })) { keep[k] = g[k]; g[k] = v; }
  const fx = [FX, FY].map(v => [v, v.x, v.y, v.z, v.w]); for (const [v] of fx) v.set(0, 0, 0, 0);
  try { fit(1080, 1350); pose = () => { cam.fov = 60; cam.up.set(.1, 1, 0); cam.position.set(g.x + 1.6, 3, 12); cam.look(g.x + .2, -.6, -20); }; draw(); return card($('cc'), cv, result().o); }
  finally { pose = null; Object.assign(g, keep); for (const [v, ...a] of fx) v.set(...a); fit(); draw(); }
}
const file = () => shot && new File([shot], 'sever.jpg', { type: 'image/jpeg' });
tap('share', () => { shot = null; $('cl').textContent = 'Copy link'; $('cs').disabled = $('cd').disabled = true; $('cs').textContent = navigator.share ? 'Share' : 'Copy text'; picture().toBlob(b => { shot = b; $('cs').disabled = $('cd').disabled = false; }, 'image/jpeg', .92); $('ct').textContent = result().text; show('card'); });
tap('cs', async () => { const { text } = result(), f = file(); try { if (f && navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f], text }); else if (navigator.share) await navigator.share({ title: 'Sever', text }); else $('cs').textContent = await copy(text) ? 'Copied' : 'Copy failed'; } catch (e) { if (e.name === 'NotAllowedError') $('cs').textContent = await copy(text) ? 'Copied' : 'Copy failed'; } });
tap('cd', () => { if (!shot) return; const a = document.createElement('a'), u = URL.createObjectURL(shot); a.href = u; a.download = 'sever.jpg'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); });
tap('cl', async () => { $('cl').textContent = await copy(result().url) ? 'Copied' : 'Failed'; }); tap('cb', () => { show('over'); });
$('pause').onclick = () => pause();
// ---- riddles: each zone hides a way straight to the next ----
function solved() {
  const z = G.zone, k0 = key(z, G.md); if (!save.found.includes(k0)) { save.found.push(k0); G.lights += 100; } store(); G.flash = 1; G.wave = 1; G.shake = 1.6; M.sfx.nova(); M.sfx.full(); buzz([40, 40, 40, 40, 200]);
  if (z === ANY) { G.q = {}; G.lights += 100; G.orbs = 999; G.cold = 0; G.cuts = 3; G.hull = G.max; for (let i = 0; i < 12; i++) G.c?.start(i % 2 ? G.c.law() : G.c.EV.find(e => e.n === 'Emoji weather'), true); flashMsg('You poked it', 2); return; }
  G.boss = null; G.gaps = []; for (const o of G.haz) o.leave = 1; G.inv = 2.5; if (z === ANY - 1) return goal(); advance('Riddle solved');
}
function secrets() {
  const g = G, k = g.q, db = g.b - (k.b ?? g.b); k.b = g.b; if (g.pre || g.b - g.zb < 2) { g.idle = 0; return; } let p = 0; const need = ZONES[g.zone].q[g.md];
  if (g.zone === 0) { if (pid !== null || held2.size) { g.idle = 0; k.moved = 1; } else if (k.moved) g.idle += db; p = armed(0) ? g.idle / need : 0; }
  if (g.zone === 1) p = (k.knock || 0) / need; if (g.zone === 2) { if (Math.abs(g.x) > 6.2) k.edge = (k.edge || 0) + db; p = (k.edge || 0) / need; }
  if (g.zone === 5) p = (k.holo || 0) / need; if (g.zone === 6) p = (g.fed - (k.fed ??= g.fed)) / need; if (g.zone === 8) { k.empty = g.cuts < 1 && !g.orbs ? (k.empty || 0) + db : 0; p = k.empty / need; }
  if (g.zone === 7) { const side = g.x < -5.2 ? -1 : g.x > 5.2 ? 1 : 0; if (side && side !== k.side) { k.sw = g.b - (k.sb ?? -9) < 3 ? k.sw + 1 : 1; k.side = side; k.sb = g.b; } p = (k.sw || 0) / need; }
  if (g.zone === 9 && k.seq) { const q = k.seq.slice(-3); if (q.map(e => e[0]).join('') === 'udu' && q[2][1] - q[0][1] <= need) p = 1; }
  if (g.zone === 3) p = (k.miss || 0) / need; if (g.zone === 4) p = (k.stop || 0) / need; if (g.zone === ANY) p = (k.poke || 0) / need;
  if (p >= 1) solved(); else if (p > .6 && !k.told) { k.told = 1; M.sfx.any('whisper', .7); toast('Something noticed'); }
}
const mark = d => { if (mode === 'play' && !paused) (G.q.seq ||= []).push([d, G.b]); }, push = () => { mark('u'); cut(); };
function pull() { mark('d'); if (hole() || G.hole) return; G.q.knock = (G.q.knock || 0) + 1; M.sfx.no(); buzz([25, 45, 25]); flashMsg('Not charged', .6); }
$('score').addEventListener('pointerdown', e => { e.stopPropagation(); if (mode === 'play' && !paused) { G.q.poke = (G.q.poke || 0) + 1; M.sfx.tap(); } });

// ---- the story: played by the game's own engine, so it costs no download ----
function story(then, ending) { const LINES = ending ? ENDING : STORY;
  reset(false); G.menu = 1; G.cuts = 3; wear(0); pzOn = false; mode = 'story'; paused = false; bits.length = 0; stepI = 0; M.sfx.reset(); show(''); $('hud').hidden = true; $('msg').className = ''; msgT = 0; document.activeElement?.blur(); if (!ending) save.story = 1; store();
  $('toast').className = ''; toastT = 0; const el = $('film'), cap = $('fc'), logo = el.querySelector('h1'), set = (p, l, fov = 62, roll = 0) => { cam.fov = fov + (cam.aspect < .8 ? 10 : 0); cam.position.set(...p); cam.up.set(Math.sin(roll * CALM), Math.cos(roll * CALM), 0); cam.look(...l); };
  const every = (f, n) => { const k = Math.floor(f.s / n); if (k !== f.k) { f.k = k; return true; } };
  const box = () => { pzOn = true; const e = $('fp'), [a, b] = cam.project(G.x, 1.5, .55); e.style.visibility = !ending && (i === 8 || i === 9) ? 'visible' : 'hidden'; e.style.translate = `calc(${(a * .5 + .5) * W}px - 50%) calc(${(.5 - b * .5) * H}px - 100%)`; };   // the pizza
  const slab = () => { G.cityCut = { a: G.D + U * (1.5 + rnd() * 2), p: 0 }; G.wave = 1; G.shake = 1; M.sfx.cut(); buzz(60); };
  // one entry per line of STORY: on = once, go = every frame, cam = where to look from (k runs 0 to 1, s in seconds)
  const T1 = (k, a, b) => ease(clamp((k - a) / (b - a), 0, 1)), jolt = (v = 1.4) => { G.shake = v; G.kickCam = .8; G.wave = 1; }, shakeAt = (f, n, v) => { if (every(f, n)) jolt(v); };
  const DIST = [[0, { x: 0 }], [1, { shake: 1 }], [2, { warp: 1 }], [3, { fish: .8 }], [4, { roll: Math.PI }], [5, { neg: 1 }], [7, { disco: 1 }], [8, { dark: .6 }]];  // the montage: district, what broke there
  const clean = () => { FX.set(0, 0, 0, 0); FY.set(0, 0, 0, 0); film && (film.look = undefined); };
  // the door at the end of the road. o runs from 0, shut, to 1, open
  const wood = [.5, .33, .16], door = (z, o, deep = 1.4) => { for (const s of [-1, 1]) { put(blocks, s * 5.1, 5.5, z, 0, 0, 0, 5.6, 11, 1, DARK, .5); put(blocks, s * 2.35, 3.6, z + .3, 0, 0, 0, .5, 7.2, .8, HOT, 1.3); } put(blocks, 0, 9.3, z, 0, 0, 0, 4.7, 3.6, 1, DARK, .5); put(blocks, 0, 7.3, z + .3, 0, 0, 0, 5.2, .5, .8, HOT, 1.3); const a = o * 1.9; put(blocks, -2.1 + Math.cos(a) * 2.1, 3.6, z + Math.sin(a) * 2.1, 0, -a, 0, 4.2, 7, .25, wood, .7); if (o > .02) put(chips, 0, 3.6 + deep * .1, z - deep, 0, 0, 0, 4.1 + deep * .5, 13.6 + deep, .1, [3, 2.1, 1.1], o * (deep > 2 ? .5 : 1)); }, me = () => { G.ech = [{ rec: new Float32Array(LOOP * REC), i: 0, born: G.b - 9, soft: 1 }]; G.still = 1; }, park = () => { G.tx = G.x = 0; G.surge = -110; G.haz = []; G.gaps = []; };
  const rain2 = n => { for (let q = 0; q < n; q++) { const y = ((q * 7.3 - G.t * (6 + q % 4)) % 30 + 30) % 30; put(blocks, Math.sin(q * 7.1) * 10, y, -(3 + q * 3.7 % 46), G.t * 2 + q, G.t + q, q, 1.7, .28, 1.7, wood, .5); } };
  const SHOTS = ending ? [
    { on: () => { G.flash = 1; jolt(3); M.sfx.nova(); buzz([60, 40, 60, 40, 300]); burst(0, 9, 46, 190, 90, HOT, 1, 1.4); film.look = 9; }, go: f => { film.look = 9; box(); if (every(f, .4)) burst((rnd() - .5) * 16, 4 + rnd() * 9, 30 + rnd() * 20, 26, 40, HOT, 1, .9); G.surge = 40; }, cam: k => set([Math.sin(k * 3) * 7, 3 + k * 6, 9 - k * 2], [0, 7, -46], 72 - k * 12, .25 - k * .4) },
    { on: () => { film.look = 9; }, go: () => { film.look = 9; park(); box(); door(-46, 0); }, cam: k => set([0, 13 - ease(k) * 9, 15 - ease(k) * 13], [0, 5, -46], 64 - k * 22, .1 - k * .1) },        // it was here the whole time
    { go: f => { film.look = 9; park(); box(); door(-9, 0); if (!f.a) { f.a = 1; buzz([90, 260, 140]); } if (f.s > 1.55 && !f.done) { f.done = 1; jolt(.5); } }, cam: k => set([2.6 - k * .8, 2.6, 6.4 - k * 1.4], [0, 3.4, -9], 58, .04) },
    { go: f => { film.look = 9; park(); box(); door(-9, T1(f.s, .6, 2.9)); if (f.s > .6 && !f.done) { f.done = 1; M.sfx.any('whisper', .7); } }, cam: k => set([-.9, 2.2, 6 - k * 1.6], [.2, 3.6, -9], 60 - k * 10) },
    { on: () => { me(); jolt(2); G.flash = .5; M.sfx.any('horn', .5); buzz([80, 40, 200]); }, go: () => { film.look = 9; park(); door(-44, 1, 13); }, cam: k => set([2.6 - k * 4.4, 2.3 - k * .5, -36 - k * 3.4], [0, 1.1, -50.6], 50 - k * 14, .2 - k * .3) },      // the customer
    { on: me, go: f => { film.look = 9; park(); box(); door(-44, 1, 13); shakeAt(f, .8, .5); }, cam: k => { const a = ease(k) * 3.1; set([Math.sin(a) * 15, 3 + k * 3, -25 + Math.cos(a) * 19], [0, 1.6, -25], 56); } },
    { on: () => { G.ech = []; G.flash = 1; jolt(3); M.sfx.nova(); buzz([60, 40, 60, 40, 60, 40, 400]); burst(0, 6, 20, 200, 60, HOT, 1, 1.2); }, go: f => { film.look = 0; G.surge = 40; G.tx = 0; rain2(60); if (every(f, .4)) burst((rnd() - .5) * 18, 5 + rnd() * 9, 16 + rnd() * 30, 30, 34, rnd() < .5 ? HOT : ICE, 1, .8); }, cam: k => set([Math.sin(k * 6.28) * 9, 4 + Math.sin(k * 3.14) * 12, 11], [0, 5, -34], 72) },
    { go: f => { film.look = 0; park(); door(-9, 1 - T1(f.s, .5, 1.1)); if (f.s > 1.05 && !f.done) { f.done = 1; jolt(1.6); M.sfx.slam(0); buzz(120); } f.fade = T1(f.s, 2.2, 3.1); }, cam: () => set([0, 2.6, 7.5], [0, 3.6, -9], 58) },
  ] : [
    { on: () => { film.look = 8; }, go: f => { f.fade = 1 - T1(f.s, 1.5, 3); }, cam: k => set([0, 40, 60 - k * 24], [0, 34, -160], 38) },                                           // cold open, out of the black
    { cam: k => set([Math.sin(k * 1.4) * 14, 46 - ease(k) * 40, 34 - ease(k) * 26], [0, 18 - k * 10, -120], 74, .5 - ease(k) * .5) },                                              // a dive from the roof of the tube to the street
    { on: () => M.sfx.any('whisper', .6), cam: k => set([Math.sin(ease(k) * Math.PI * 2) * 24, 30 - Math.cos(ease(k) * Math.PI * 2) * 22, 14], [0, 24, -150], 72, -ease(k) * Math.PI * 2) },  // round the inside of the burrito
    { on: () => { M.sfx.any('roar', .9); jolt(2); buzz([80, 40, 260]); }, go: f => { if (f.s > 1.9 && !f.done) { f.done = 1; jolt(2.4); M.sfx.any('horn', .5); } }, cam: (k, s) => set([0, 6 + k * 5, 10 - k * 30], [0, 32, -170], s < 1.9 ? 62 - ease(s / 1.9) * 40 : 13 + (s - 1.9) * 3, Math.sin(s * 2) * .04) }, // two crash zooms
    { go: f => { if (every(f, .8)) { slab(); jolt(1.8); burst((rnd() - .5) * 20, 6, 30 + rnd() * 30, 60, 60, HOT, 1, 1); } }, cam: k => set([-12 + k * 9, 20 - k * 9, 16], [3, 4, -66], 64, -.25 + k * .4) },        // the city comes apart
    { go: f => { const n = Math.min(7, f.s / .4 | 0); if (n === f.n) return; f.n = n; clean(); const [z, e] = DIST[n]; film.look = z; FX.set(0, e.neg || 0, e.warp || 0, e.x || 0); FY.set(e.dark || 0, e.disco || 0, e.fish || 0, 0); f.r = e.roll || 0; jolt(e.shake ? 2.6 : 1.2); G.flash = .35; buzz(50); G.haz = []; if (n % 2) for (let i = 0; i < 5; i++) G.haz.push({ k: 'b', d: G.D + U * (2.2 + rnd()), x: LANE(i), w: 2.5, h: 3 + rnd() * 6, z: 2, s: rnd(), ham: n === 1 ? 1 : 0, dim: n === 7 ? 1 : 0, fk: n === 5 ? 1 : 0 }); }, // eight broken rules in three seconds
      cam: (k, s, f) => { const n = f.n || 0, q = (s % .4) / .4; set([[-6, 6, 0, -8, 5, 0, 7, -3][n], [3, 9, 14, 2, 6, 4, 12, 3][n] + q, 10 - q * 5], [0, [4, 6, 10, 5, 8, 6, 9, 3][n], -60], 58 + (n % 3) * 9, (f.r || 0) + [.15, -.2, .3, -.1, 0, .2, -.3, .1][n]); } },
    { on: () => { clean(); G.haz = []; G.flash = .5; }, go: f => { if (every(f, .4)) { const i = f.k % 5; G.haz.push({ k: 'b', d: G.D + U * 3, x: LANE([0, 4, 1, 3, 2][i]), w: 2.4, h: 7, z: 2.4, s: rnd(), ham: 1 }); } G.surge = 30; }, cam: k => set([0, 2.4 + k * 2, 10], [0, 9, -60], 74 - k * 26, -.1 + k * .1) },   // rushing in
    { on: () => { G.haz = []; G.surge = -40; G.boss = { hp: 4, full: 4, r: 210, t: 3.3, shot: 9, a: 0 }; M.sfx.any('laugh', 1); jolt(2.6); buzz([90, 60, 90, 60, 260]); }, go: f => { if (!G.boss) return; G.boss.t = 3.6; G.boss.r = 210 - T1(f.s, .3, 3) * 165; shakeAt(f, .8, 2); G.flash = Math.max(G.flash, f.s > 2.95 ? .8 : 0); }, cam: k => set([0, 2, 9], [0, 7 + k * 6, -46], 60 - k * 10, Math.sin(k * 5) * .1) },   // he comes at the camera
    { on: () => { G.boss = null; G.haz = []; G.surge = 0; clean(); }, go: box, cam: k => { const a = 2.4 - ease(k) * 1.8; set([G.x + Math.cos(a) * 5, 1 + k * 1.6, 1 + Math.sin(a) * 5], [G.x, 1, .4], 46, .12 - k * .12); } },   // silence, and the hero
    { on: () => { G.surge = 60; G.flash = .4; }, go: box, cam: k => set([G.x - 2.2 + k * 3.6, 1.5 + k * 3, 6.6 - Math.sin(k * 3.14) * 1.6], [G.x - .4 + k * .8, 1.3, -8], 58 + k * 26, -.3 + k * .5) },
    { on: () => { G.haz = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) G.haz.push({ k: 'b', d: G.D + U * (4.6 + r * .8), x: LANE(i), w: 2.92, h: 5 + r * 2, z: 1.1, s: rnd() }); G.cuts = 3; G.surge = 20; }, go: f => { box(); if (f.s > 1.58 && !f.done) { f.done = 1; cut(); jolt(3); G.flash = .7; $('msg').className = ''; } }, cam: (k, s) => s < 1.58 ? set([G.x, 2.2, 6], [G.x, 2.4, -20], 60 - s * 14) : set([G.x + (s - 1.58) * 5, 3.6 + (s - 1.58) * 3, 9], [0, 3, -30], 84 - (s - 1.58) * 10, (s - 1.58) * .12) },
    { on: () => { G.haz = []; G.surge = 50; G.ech = [0, 1, 2].map(i => ({ rec: G.rec.map((x, j) => Math.sin(j * .09 + i * 2) * 6), i, born: G.b - 3, soft: 0 })); M.sfx.any('shriek', .5); }, go: f => { G.haz = []; shakeAt(f, .8, .9); }, cam: k => set([7 - k * 13, 1.6 + Math.sin(k * 3.14) * 4, 7 - k * 6], [0, 1.2, -44], 70, .3 - k * .6) },
    { on: () => { G.ech = []; G.haz = []; }, go: f => { G.surge = 60 + f.s * 60; box(); f.fade = 0; G.shake = Math.max(G.shake, f.s * .25); if (f.s > 3.05) G.flash = 1; }, cam: k => { const e = k * k * k; set([G.x * (1 - e), 3 + e * 9, 6.4 - e * 60], [G.x * (1 - e), 1.6 + e * 13, -8 - e * 80], 54 + e * 70, e * 4.4); } },         // off the road and into the hole
    { on: () => { G.surge = 60; logo.hidden = false; G.flash = 1; jolt(3); M.sfx.nova(); buzz([60, 40, 60, 40, 300]); burst(0, 8, 40, 160, 110, HOT, 1, 1.4); }, go: () => { G.tx = 0; } },
  ];
  // starred words land big
  const words = t => { cap.textContent = ''; t.split('*').forEach((p, i) => { if (!p) return; const e = document.createElement(i % 2 ? 'strong' : 'span'); e.textContent = i % 2 ? p : p.trim(); cap.append(e, ' '); }); };
  let i = -1, f = null, t0 = 0;
  const next = auto => { clean(); if (++i >= LINES.length) return stop(); const m = auto ? f.m - 48 : 0; if (!auto) M.endScene(); t0 = auto ? t0 + LINES[i - 1][1] : G.t; f = { s: 0, k: -1, m }; logo.hidden = true; $('fp').style.visibility = 'hidden'; words(LINES[i][0]); cap.classList.remove('in'); void cap.offsetWidth; cap.classList.add('in'); SHOTS[i].on?.(); };
  const stop = () => { clean(); film = null; M.endScene(); G.boss = null; G.haz = []; G.flash = 0; G.shake = 0; el.hidden = true; G.surge = 0; M.sfx.reset(); then(); };
  film = { next, stop, get i() { return i; }, shoot() { f.s = G.t - t0; const k = clamp(f.s / LINES[i][1], 0, 1); SHOTS[i].cam?.(k, f.s, f); if (G.shake > .05) { const q = G.shake * .3 * CALM; cam.position.x += Math.sin(G.t * 47) * q; cam.position.y += Math.sin(G.t * 61) * q; } el.style.setProperty('--fade', f.fade || 0); }, tick() { f.s = G.t - t0; G.tx = Math.sin(G.t * 1.1) * 3; SHOTS[i].go?.(f); if (film && f.s > LINES[i][1]) next(true); }, score(now) { f.s = G.t - t0; for (; f.m * M.UNIT < f.s + .14; f.m++) if (f.m >= f.s / M.UNIT - 1) { const b = i + (f.m > 47 ? 1 : 0); if (b < LINES.length) M.scene(LINES[b][2], f.m % 48, Math.max(now, now + f.m * M.UNIT - f.s)); } } };
  el.hidden = false; next();
}
$('film').onclick = e => { if (!film) return; M.wake(); e.target.id === 'fs' ? film.stop() : film.next(); };

// ---- the tutorial: every step has to be done, not read ----
const wallRow = (dist, open) => { for (let i = 0; i < 5; i++) if (i !== open) G.haz.push({ k: 'b', d: G.D + dist, x: LANE(i), w: 2.92, h: 4.5, z: 1.1, s: rnd(), row: 1 }); };
// Each step can return a guide: go = where to steer, up/down = the flick to show now, marks = [x, y, distance, label], hud = [element, label].
const near1 = (l, f) => l.filter(o => !o.dead && !o.leave && !o.by && o.d - G.D > 2 && f(o)).sort((a, b) => a.d - b.d);
const beside = h => { const k = h.w / 2 + .98, a = h.x - k, b = h.x + k; return Math.abs(a) > 6.6 ? b : Math.abs(b) > 6.6 ? a : Math.abs(a - G.x) < Math.abs(b - G.x) ? a : b; };
const STEPS = [
  { t: 'Steer', m: ['Drag your finger left. Then drag right.', 'Move the mouse left, then right. Or press A and D.'],
    run: s => { if (G.x < -4.2) s.l = 1; if (G.x > 4.2 && s.l) s.r = 1; return ((s.l || 0) + (s.r || 0)) / 2; },
    guide: s => ({ go: s.l ? 5.8 : -5.8, marks: [[s.l ? 5.8 : -5.8, .4, U * .9, 'Go here']], word: s.l ? ['Drag right', 'Move right'] : ['Drag left', 'Move left'] }) },
  { t: 'Find the opening', m: 'Steer to the arrow. Hitting a wall costs a life.', on: s => { s.n = 0; s.lane = 2; s.at = G.b; s.rows = []; G.tut.hit = 0; }, slow: s => s.n < 2 && s.rows[0] && s.rows[0].d - G.D < U * 1.4 && Math.abs(s.rows[0].x - G.x) > .7,
    run: s => { if (G.b >= s.at) { s.at = G.b + 3; s.lane = clamp(s.lane + (rnd() < .5 ? -1 : 1) * (1 + (rnd() * 2 | 0)), 0, 4); wallRow(U * 4, s.lane); s.rows.push({ d: G.D + U * 4, x: LANE(s.lane) }); } if (G.tut.hit) { G.tut.hit = 0; s.miss = 1; } if (s.rows.length && G.D > s.rows[0].d + 4) { s.rows.shift(); if (s.miss) s.miss = 0; else s.n++; } return s.n / 4; }, off: () => { for (const o of G.haz) o.leave = 1; },
    guide: s => { const q = s.rows.find(r => r.d > G.D); return { go: q?.x, marks: q ? [[q.x, .6, q.d - G.D, 'Go here']] : [], hud: ['hull', 'Your lives'] }; } },
  { t: 'Grab the lights', m: 'They fill your black hole bar, and they buy new ships.', on: s => { s.n = G.lights; s.at = G.b; }, run: s => { if (G.b >= s.at) { s.at = G.b + 4; const a = rnd() * 6; for (let i = 0; i < 8; i++) G.coins.push({ d: G.D + U * (2.5 + i * .45), x: Math.sin(a + i * .5) * 5, s: rnd() }); } return (G.lights - s.n) / 10; },
    guide: () => { const c = near1(G.coins, () => 1)[0]; return { go: c?.x, marks: c ? [[c.x, 1.8, c.d - G.D, 'Grab these']] : [], hud: ['hole', 'Fills up here'] }; } },
  { t: 'Open a black hole', m: ['No opening? Flick down to swallow the walls.', 'No opening? Right-click, or press S, to swallow the walls.'], on: s => { s.n = G.holes; G.orbs = G.ship.hole; for (let i = 0; i < 4; i++) wallRow(U * (3 + i), -1); }, slow: () => !G.hole && G.haz.some(o => o.row && !o.leave && o.d - G.D < U * 1.5 && o.d > G.D), run: s => { if (G.holes === s.n && !G.haz.some(o => o.row && !o.leave)) { G.orbs = G.ship.hole; for (let i = 0; i < 4; i++) wallRow(U * (3 + i), -1); } return G.holes > s.n ? G.hole ? .6 : 1 : 0; },
    guide: s => { const h = near1(G.haz, o => o.row)[0]; return G.holes > s.n ? {} : { down: G.slow, marks: h ? [[0, 5, h.d - G.D, 'No way through']] : [], hud: ['hole', 'Bar is full'] }; } },
  { t: 'Cut the road', m: ['Broken road ahead. Flick up to cut that piece out. Do it twice.', 'Broken road ahead. Click, or press W, to cut that piece out. Do it twice.'], on: s => { s.n = G.sev; for (const o of G.haz) o.leave = 1; }, slow: () => { const r = ready(); return !!r && r.a - G.D < U * 1.8 && !G.cityCut; }, run: s => { G.cuts = Math.max(G.cuts, 2); if (!G.gaps.length && !G.cut && !G.cityCut && G.sev - s.n < 2) G.gaps.push({ a: G.D + U * 5, b: G.D + U * 6.5 }); return (G.sev - s.n) / 2; },
    guide: () => { const q = G.gaps.find(q => q.a > G.D && !G.cityCut); return { up: G.slow, marks: q ? [[0, .3, (q.a + q.b) / 2 - G.D, 'Broken road']] : [], hud: ['cuts', 'Cuts left'] }; } },
  { t: 'Go close for points', m: 'Squeeze past a wall without touching it. More in a row, more points.', on: s => { s.n = G.near; s.at = G.b; s.b0 = G.b; }, run: s => { if (G.b >= s.at) { s.at = G.b + 2.5; G.haz.push({ k: 'b', d: G.D + U * 4, x: clamp(G.x + (rnd() < .5 ? 2.6 : -2.6), -5.8, 5.8), w: 2.5, h: 3.4, z: 1.6, s: rnd(), row: 1 }); } return Math.max((G.near - s.n) / 2, (G.b - s.b0) / 36); }, off: () => { for (const o of G.haz) o.leave = 1; },
    guide: s => { const h = near1(G.haz, o => o.row)[0]; if (!h) return {}; if (s.h !== h) { s.h = h; s.x = beside(h); } return { go: s.x, marks: [[s.x, .4, h.d - G.D, 'Squeeze here']] }; } },
  { t: 'Your last lap', m: 'After each lap, your old run rides ahead in blue and drops mines. Dodge them.', on: s => { s.b0 = G.b; G.ech = [{ rec: G.rec.map((x, i) => Math.sin(i * .06) * 5), i: 0, born: G.b - 3, soft: 0 }]; }, run: s => (G.b - s.b0) / 15, off: () => { G.ech = []; for (const o of G.haz) o.leave = 1; },
    guide: () => { const e = G.ech[0]; return { marks: [...near1(G.haz, o => o.k === 'm').slice(0, 1).map(o => [o.x, 2.1, o.d - G.D, 'Dodge']), ...(e && !e.dead ? [[ex(e), 1.8, lead(e), 'Your last lap']] : [])] }; } },
  { t: 'Beat the Warden', m: ['The boss of every stage. Dodge his shots. When he glows, flick up.', 'The boss of every stage. Dodge his shots. When he glows, click or press W.'], on: s => { s.n = G.wardens; G.cuts = 3; G.boss = { hp: 1, full: 1, r: 200, t: 1, shot: 0, a: 0 }; }, slow: () => bossIn() && !G.cityCut, run: s => { G.cuts = Math.max(G.cuts, 1); return G.wardens > s.n ? 1 : 0; },
    guide: () => { const w = G.boss; return !w || w.dead ? {} : { up: G.slow, marks: [...near1(G.haz, o => o.hot).slice(0, G.slow ? 0 : 1).map(o => [o.x, 2.1, o.d - G.D, 'Dodge']), [0, (w.y || 14) + 3, w.r, G.slow ? 'Cut it now' : 'Warden']] }; } },
  { t: 'You’re ready', m: ['Drag: steer\nFlick up: cut the road, or a glowing Warden\nFlick down: black hole, when the bar is full\nBoth run out, so save them. Stuck? The menu riddle opens a shortcut.', 'Mouse, or A and D: steer\nClick or W: cut the road, or a glowing Warden\nRight-click or S: black hole, when the bar is full\nBoth run out, so save them. Stuck? The menu riddle opens a shortcut.'], end: 1, run: () => 0 },
];
// ---- arrows and labels drawn over the road, in the tutorial and in a new player's first runs ----
const marks = Array.from({ length: 4 }, () => { const e = document.createElement('div'); e.className = 'mk'; e.append(document.createElement('b'), document.createElement('i')); $('aid').append(e); return e; });
const say = (e, t) => { if (e.textContent !== t) e.textContent = t; };
function aid() {
  const off = mode !== 'play' || paused || G.dead || G.auto || G.war, u = G.tut; let q = null;
  if (!off && u) { const o = STEPS[u.i]; if (o?.guide && !u.done) q = o.guide(u.s); }
  else if (!off && G.zone < ANY) { const r = ready(), n = save.aid, can = G.cuts >= 1 && !G.cityCut && !G.lock; if (n[0] < 5 && can && (r || bossIn())) q = { up: 1 }; else if (n[1] < 3 && !G.hole && G.orbs >= need()) q = { down: 1, hud: ['hole', 'Bar is full'] }; }
  G.hint = q ? q.up ? 1 : q.down ? 2 : 0 : 0; if ($('aid').hidden === !!q) $('aid').hidden = !q; if (!q) return;
  const at = (x, y, d) => { const [a, b] = cam.project(x, y, -d); return [(a * .5 + .5) * W, (.5 - b * .5) * H]; }, g = q.up ? 'up' : q.down ? 'down' : '', dx = q.go === undefined ? 0 : (q.go - G.x) * flip(), side = Math.abs(dx) < .7 ? 0 : Math.sign(dx);
  if ($('gest').className !== g) $('gest').className = g; say($('gl'), q.up ? pc ? 'Click or W' : 'Flick up' : q.down ? pc ? 'Right-click or S' : 'Flick down' : q.word && side ? q.word[pc ? 1 : 0] : '');
  const [sx, sy] = at(G.x, 1.4, 0); for (const [id, k] of [['al', -1], ['ar', 1]]) { const e = $(id); e.style.visibility = side === k ? 'visible' : 'hidden'; if (side === k) e.style.translate = clamp(sx + k * 104, 38, W - 38) + 'px ' + sy + 'px'; }
  const top = u ? $('tut').getBoundingClientRect().bottom + 6 : 130; let n = 0; const used = [];
  const put = (x, y, t, c) => { const e = marks[n]; if (!e || c !== 'left' && used.some(p => Math.abs(p[0] - x) < 130 && Math.abs(p[1] - y) < 40)) return; used.push([x, y]); n++; say(e.firstChild, t); if (e.className !== 'mk ' + c) e.className = 'mk ' + c; e.style.visibility = 'visible'; const w = e.offsetWidth / 2 + 6, h = e.offsetHeight; if (c === 'left') e.style.translate = x + 'px ' + y + 'px'; else { const cx = clamp(x, w, W - w); e.style.translate = `calc(${cx}px - 50%) calc(${Math.max(y, top + h)}px - 100%)`; e.lastChild.style.translate = clamp(x - cx, 12 - w, w - 12) + 'px'; } };
  for (const [x, y, d, l] of q.marks || []) if (d > 1) put(...at(x, y, d), l, '');
  if (q.hud) { const r = $(q.hud[0]).getBoundingClientRect(); if (q.hud[0] === 'hull') put(r.right + 10, r.top + r.height / 2, q.hud[1], 'left'); else put((r.left + r.right) / 2, r.top - 6, q.hud[1], ''); }
  for (; n < marks.length; n++) marks[n].style.visibility = 'hidden';
}
function teach() { isDaily = false; wear(0); reset(false); G.ship = SHIPS[0]; G.hull = G.max = 3; G.md = 0; G.mo = MODES[0]; G.ech = []; G.tut = { i: -1, s: {}, at: 0, hit: 0 }; G.said = new Set(MISSIONS); mode = 'play'; bits.length = 0; hudK = ''; stepI = 0; paused = false; M.sfx.reset(); show(''); document.activeElement?.blur(); keys(); $('hud').hidden = false; $('msg').className = ''; msgT = 0; held = ''; lesson(0); }
const tutSlow = () => { const s = STEPS[G.tut.i]; return !!(s && s.slow && s.slow(G.tut.s)); };
function lesson(i) { const u = G.tut, o = STEPS[i], e = $('tut'); if (u.i >= 0) STEPS[u.i].off?.(); u.i = i; u.s = {}; u.at = G.b; u.done = 0; e.hidden = false; e.children[0].textContent = o.end ? o.t : `${i + 1} of ${STEPS.length - 1}: ${o.t}`; e.className = o.end ? 'end' : ''; e.children[1].textContent = Array.isArray(o.m) ? o.m[pc ? 1 : 0] : o.m; e.children[2].style.setProperty('--f', '0%'); e.children[2].hidden = !!o.end; e.children[3].hidden = !o.end; o.on?.(u.s); if (o.end) { G.haz = []; G.boss = null; if (pc) e.children[3].focus(); } }
function tutor() { const u = G.tut, o = STEPS[u.i]; if (!o || o.end) return; if (u.done) { if (G.b > u.done) lesson(u.i + 1); return; } const p = clamp(o.run(u.s), 0, 1); $('tut').children[2].style.setProperty('--f', p * 100 + '%'); if (p >= 1 && G.b - u.at > 4) { u.done = G.b + 1.6; M.sfx.full(); buzz(30); $('tut').children[1].textContent = 'Nice, that’s it.'; } }
const ride1 = () => { M.sfx.tap(); save.tut = 1; store(); $('tut').hidden = true; if (invite) versus(); else if (dare) begin(); else go(false); };
$('tut').children[3].onclick = () => { save.cutOk = save.holeOk = 1; ride1(); }; $('ts').onclick = ride1; // skipped: the first broken road still slows down and shows the flick

// ---- input: touch, mouse and keyboard ----
let pc = matchMedia('(hover:hover) and (pointer:fine)').matches && !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent); // some phones claim to have a mouse
addEventListener('pointerdown', e => { const m = e.pointerType === 'mouse'; if (m !== pc) { pc = m; keys(); } }, true); const held2 = new Set();
function keys() { $('cuts').lastElementChild.textContent = pc ? 'Cut (W)' : 'Cut'; $('hole').lastElementChild.textContent = pc ? 'Black hole (S)' : 'Black hole'; }
const flip = () => (G.rev ? -1 : 1) * (Math.cos(tilt) < -.1 ? -1 : 1), live = () => mode === 'play' && !paused && !G.dead;
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (e.ctrlKey || e.metaKey || e.altKey) return; if (film) { if (e.repeat) return; if (k === 'escape') film.stop(); else if (k === 'enter' || k === ' ') film.next(); else return; e.preventDefault(); return; } if (!pc) { pc = true; keys(); }
  if (k === 'escape' || k === 'p') { if (e.repeat) return; if (paused && !$('over').hidden) $('again').click(); else if (mode === 'play') pause(); else if (sheet === 'war') $('wb').click(); else if (sheet === 'card') $('cb').click(); else if (sheet) document.querySelector('#' + sheet + ' .back')?.click(); e.preventDefault(); return; }
  if (!live()) { if (k === 'enter' && document.activeElement === $('wi')) { $('wa').click(); return; } if (k === 'enter' && !e.repeat && document.activeElement === document.body) { const b = [...document.querySelectorAll('section:not([hidden]) .go')].pop(); if (b) { e.preventDefault(); b.click(); } } return; }
  if (G.tut && STEPS[G.tut.i]?.end) return;
  if (['arrowleft', 'a', 'arrowright', 'd'].includes(k)) held2.add(k === 'a' || k === 'arrowleft' ? -1 : 1); else if (!e.repeat && ['arrowup', 'w', ' '].includes(k)) push(); else if (!e.repeat && ['arrowdown', 's'].includes(k)) pull(); else return; M.wake(); e.preventDefault(); });
addEventListener('keyup', e => { const k = e.key.toLowerCase(); if (k === 'a' || k === 'arrowleft') held2.delete(-1); if (k === 'd' || k === 'arrowright') held2.delete(1); });
addEventListener('blur', () => { held2.clear(); if (pc) pause(true); });
let mouseT = 0; addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; if (!pc) { pc = true; keys(); } if (!live() || Math.abs(e.movementX) + Math.abs(e.movementY) < 1) return; mouseT = performance.now(); G.idle = 0; G.q.moved = 1; G.tx = clamp((e.clientX - W / 2) / Math.min(W * .42, 430) * 6.9 * save.sens, -6.9, 6.9) * flip(); });
cv.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || !live()) return; M.wake(); if (e.button === 0) push(); else if (e.button === 2) pull(); });
const drive = dt => { if (held2.size === 1) G.tx = clamp(G.tx + [...held2][0] * flip() * 21 * save.sens * dt, -6.9, 6.9); };

let pid = null, px = 0, tr = [], lock = 0;
cv.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; e.preventDefault(); M.wake(); pid = e.pointerId; px = e.clientX; tr = [[e.timeStamp, e.clientX, e.clientY]]; lock = 0; });
addEventListener('pointermove', e => { if (pid === null && e.target === cv && e.pointerType !== 'mouse' && e.buttons) { pid = e.pointerId; px = e.clientX; tr = [[e.timeStamp, e.clientX, e.clientY]]; } // another finger is still down: it takes over
  if (e.pointerId !== pid || mode !== 'play' || paused) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) tr.push([q.timeStamp, q.clientX, q.clientY]); const n = e.timeStamp; while (tr.length > 2 && n - tr[0][0] > 130) tr.shift();
  const dx = e.clientX - px; px = e.clientX; const vx = e.clientX - tr[0][1], vy = e.clientY - tr[0][2], flick = Math.abs(vy) > 22 && Math.abs(vy) > Math.abs(vx) * 1.3;
  const o = [...tr].reverse().find(q => n - q[0] >= 16) || tr[0], fast = Math.abs(e.clientY - o[2]) > (n - o[0]) * .9; // a quick flick counts sooner than a slow one
  if (!flick) G.tx = clamp(G.tx + dx * flip() * 16.5 * save.sens / Math.min(W, 520), -6.9, 6.9);
  if (flick && Math.abs(vy) > (fast ? 26 : 38) && n > lock) { lock = n + 260; tr = [[n, e.clientX, e.clientY]]; if (vy < 0) push(); else pull(); } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === pid) pid = null; });
for (const n of ['pointerup', 'touchend', 'click']) addEventListener(n, M.wake);
for (const n of ['contextmenu', 'gesturestart']) document.addEventListener(n, e => e.preventDefault()); document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
document.addEventListener('visibilitychange', () => { G.war?.hidden(document.hidden); if (document.hidden) { pause(true); M.ac?.suspend(); } else M.ac?.resume(); }); addEventListener('resize', () => fit());

const boss0 = () => G.boss.b0 ||= Math.ceil(G.b / 4) * 16;
let stepI = 0; function pump() { if (!M.ac || M.ac.state !== 'running' || paused) return; const r = G.bpm / 60 * G.ts, now = M.ac.currentTime; if (film) { if (!save.quiet) film.score(now); return; } if (stepI / 4 < G.b - .5 || stepI / 4 > G.b + 2) stepI = Math.ceil(G.b * 4); while (stepI / 4 < G.b + .12 * r) { if (!save.quiet) { const own = save.track > 0 && save.track < M.TRACKS.length, menuOn = mode !== 'play', boss = G.boss && !G.boss.dead; M.step(menuOn ? stepI : stepI - (boss ? boss0() : G.zb * 4), Math.max(now, now + (stepI / 4 - G.b) / r), { track: menuOn ? 0 : own ? save.track : G.tut ? 1 : G.zone === ANY ? G.pre ? 6 : G.trk : boss ? 6 : G.daily && G.dl?.seed % 3 === 0 ? 7 : G.zone > 4 ? G.zone + 4 : 1 + G.zone, s: 15 / G.bpm, calm: !menuOn && (G.b < 8 && !save.cutOk || G.slow) }); }; stepI++; } }
let lastDraw = 0, drawn = 0, shots = 0, shotT = 0, fastest = 16.9, last = 0, fr = 0, loaded = false, slowN = 0, avg = 16;
function tick(ms) { requestAnimationFrame(tick); const raw = ms - last, d = Math.min(.05, raw / 1000); last = ms; if (window.HOLD || document.hidden) return;
  if (!paused) { drive(d); update(d); if (mode === 'play' && (G.dead > 1.7 && !G.war || G.won)) end(); if (mode === 'play' && G.goal > 7) deliver(); hud(d); pump(); if (++fr % 4 === 0) M.sfx.engine(mode === 'play' && !G.dead ? 1 : 0, G.bpm / 126 * G.ts + G.kickCam, G.vx); const cap = G.fps || (mode === 'over' ? 30 : save.cap), gap = cap && 1000 / cap;
    if (ms - lastDraw > gap - 3 || !cap) { ft = clamp((ms - drawn) * .06, .1, 6); drawn = ms; lastDraw = Math.max(ms - gap, lastDraw + gap); draw(); shots++; } } // lastDraw keeps the rhythm, so a cap of 60 also works on a 90 Hz screen
  if (ms - shotT > 500) { $('fps').textContent = save.fps ? Math.round(shots * 1000 / (ms - shotT)) + ' fps' : ''; shots = 0; shotT = ms; }
  if (!loaded) { loaded = true; $('load').hidden = true; $('menu').hidden = false; } if (raw < 200) { avg = avg * .95 + raw * .05; fastest = Math.min(fastest, avg); if (++slowN > 80 && avg > 21 && scale > .5 && !save.gfx) { save.auto = scale *= .84; store(); slowN = 0; avg = 16; fit(); } } }
document.addEventListener('click', e => { if (e.target.closest('button')) buzz(14, 1); });
// start every shader before waiting for any, so the browser compiles them side by side
M.setMute(save.mute); M.setSoft(save.soft); fit(); for (const m of list) if (m.im) m.mat.inst = 1; { const all = [...list.map(m => m.mat), bright, blur, comp]; all.forEach(m => gl.build(m)); all.forEach(m => gl.prog(m)); } keys(); menu();
M.render();
if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === '127.0.0.1') navigator.serviceWorker?.register('sw.js').catch(() => {});
// a new version is ready: switch to it now if nobody is playing
if (navigator.serviceWorker?.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { if (mode === 'title' && !sheet) location.reload(); });
if (invite && save.tut) versus();
openDare(); addEventListener('hashchange', openDare);
if (['127.0.0.1', 'localhost'].includes(location.hostname)) window.S = { bossIn, deliver, goal, need, volley, warden, spot, ready, push, open, hop, day, dayUI, daily, picture, FIN, finale, story, get film() { return film; }, cam, FX, FY, teach, STEPS, lesson, solved, pull, keys, result, readDare, get dare() { return dare; }, get pc() { return pc; }, get paused() { return paused; }, pause, get mode() { return mode; }, warn, menu, openSheet, wear, get G() { return G; }, update, draw, reset, cut, hole, go, end, bits, M, save, set mode(m) { mode = m; } };
requestAnimationFrame(tick);
