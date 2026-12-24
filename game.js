import * as T from 'three';
import * as X from './shaders.js';
import * as M from './music.js';

/* Sever
   The track is measured in beats. Cutting always removes exactly four, so the world stays on the music. */
const U = 22, C = U * 4, LOOP = 32, REC = 8, CITY = 360;
const $ = i => document.getElementById(i), rnd = Math.random, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k * k * (3 - 2 * k), LANE = i => -5.8 + i * 2.9;
const save = (() => { let d = { best: 0, echo: null, mute: false, cutOk: 0, holeOk: 0 }; try { Object.assign(d, JSON.parse(localStorage.sever || '{}')); } catch (e) {} return d; })();
const store = () => { try { localStorage.sever = JSON.stringify(save); } catch (e) {} };
const buzz = p => { if (!save.mute && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} };

/* ================= simulation ================= */
let G, mode = 'title';
function reset(auto) {
  G = { auto, b: 0, bpm: 126, ts: 1, D: 0, x: 0, tx: 0, vx: 0, y: 0, score: 0, hull: 3, inv: 0, cuts: 3, orbs: 0, sev: 0, crushed: 0, killed: 0,
    haz: [], coins: [], gaps: [], ech: [], rec: new Float32Array(LOOP * REC), ri: -1, loop: 0, gen: 0, lane: 2, lastGap: 0,
    cut: null, cityOff: 0, cityCut: null, hole: null, shake: 0, kickCam: 0, flash: 0, hit: 0, wave: 0, dead: 0, t: 0, slow: false };
  if (!auto && save.echo) G.ech.push({ rec: save.echo, i: 0, born: 4, soft: 1 });
}
const tempo = () => Math.min(168, 126 + G.loop * 6);
const rel = d => { const c = G.cut; let r = d - G.D; if (c && d >= c.d1) r -= C * ease(c.p); return r; };

function genBar() {
  const n = G.gen / 4, L = Math.floor(G.gen / LOOP), at = b => (G.gen + b) * U;
  const block = (b, i, o) => G.haz.push({ k: 'b', d: at(b), x: LANE(i), w: 2.5, h: 2.6 + rnd() * 2.6, z: 1.6, s: rnd(), ...o });
  const walk = m => { G.lane = clamp(G.lane + (rnd() * (2 * m + 1) | 0) - m, 0, 4); return G.lane; };
  const coins = (a, b, la, lb) => { for (let i = 0; i < 4; i++) { const k = i / 4; G.coins.push({ d: at(lerp(a, b, k)), x: LANE(la) + (LANE(lb) - LANE(la)) * ease(k), s: rnd() }); } };
  const calm = G.auto ? 1 : 2;
  if (n < calm) { coins(2, 4, 2, 1); }
  else if (n - G.lastGap >= (L > 2 ? 2 : 3) && n >= calm + 1 && (n - G.lastGap >= 5 || rnd() < .55)) { G.lastGap = n; G.gaps.push({ a: at(1), b: at(2.5) }); }
  else {
    const r = rnd(), dense = L > 0 && rnd() < .35 + L * .1; let prev = G.lane;
    for (let b = 0; b < 4; b += dense ? 1 : 2) {
      const s = walk(dense ? 1 : 2);
      if (r < .42) { for (let i = 0; i < 5; i++) if (i !== s && rnd() < .72) block(b, i); }                                    // scattered pillars
      else if (r < .7) { const o = s < 4 ? s + 1 : s - 1; for (let i = 0; i < 5; i++) if (i !== s && !(L < 3 && i === o)) block(b, i, { w: 2.92, h: 6.5, z: 1.1 }); } // wall with a door
      else { for (let i = 0; i < 5; i++) if (i !== s && rnd() < .8) block(b, i, { ham: 1, h: 7, w: 2.4, z: 2.4 }); }                // hammers dropping on the beat
      coins(b - (dense ? 1 : 2), b, prev, s); prev = s;
    }
  }
  G.gen += 4;
}

const bits = [];                       // debris and sparks, relative to the rider
function burst(x, y, z, n, v, c, glow, s = .5) { for (let i = 0; i < n && bits.length < 420; i++) { const a = rnd() * 6.28, u = rnd() * 2 - 1, q = Math.sqrt(1 - u * u), k = v * (.3 + rnd()); bits.push({ x, y, z, vx: Math.cos(a) * q * k, vy: Math.abs(u) * k + v * .25, vz: Math.sin(a) * q * k, r: rnd() * 6, w: (rnd() - .5) * 14, s: s * (.3 + rnd()), l: 1, f: .7 + rnd() * .9, c, g: glow }); } }
const HOT = [3.2, 1.25, .35], ICE = [.35, 1.6, 3], DARK = [.07, .075, .09];
function smash(h, v = 24) { const z = rel(h.d); if (h.k === 'm') burst(h.x, 1, z, 8, 16, ICE, 1, .35); else { burst(h.x, h.h * .5, z, 9, v, DARK, 0, 1.1); burst(h.x, h.h * .4, z, 6, v * 1.3, HOT, 1, .3); } h.dead = 1; }

const ready = () => G.gaps.find(g => g.a - G.D > U * 1.02 && g.b - G.D < U * 4.98);
function cut() {
  if (G.dead || G.cityCut || G.cuts < 1) { if (G.cuts < 1 && !G.auto) flashMsg('No cuts left', .5); return false; }
  G.cuts--; const d0 = G.D + U, d1 = d0 + C; let n = 0;
  for (const h of G.haz) if (!h.dead && h.d >= d0 && h.d < d1 + U * .8) { smash(h, 34); n++; }
  G.coins = G.coins.filter(c => c.d < d0 || c.d >= d1);
  const g2 = []; for (const g of G.gaps) { if (g.b <= d0 || g.a >= d1) { g2.push(g); continue; } G.sev++; if (g.a < d0 - 5) g2.push({ a: g.a, b: d0 }); if (g.b > d1 + 5) g2.push({ a: d1, b: g.b }); } G.gaps = g2;
  for (const e of G.ech) if (!e.dead && G.b > e.born + 2) { const r = lead(e); if (r > U && r < U * 5) { e.dead = 1; G.killed++; n += 3; burst(ex(e), 1.2, r, 26, 30, ICE, 1, .5); } }
  G.crushed += n; G.score += 250 + n * 100; G.cut = { d1, p: 0 }; G.cityCut = { a: d0, p: 0 }; G.shake = 1; G.kickCam = 1; G.wave = 1; buzz([25, 60, 90]); M.sfx.cut();
  if (!G.auto && n > 3) flashMsg('+' + (250 + n * 100), .8);
  if (G.slow) { G.slow = false; save.cutOk = 1; store(); } return true;
}
function hole() {
  if (G.dead || G.hole || G.orbs < 20) return false;
  G.orbs = 0; G.hole = { t: 0, n: 0 }; G.shake = .5; buzz([80, 40, 160]); M.sfx.open(); if (!G.auto) { save.holeOk = 1; store(); } return true;
}
const HR = 58, HY = 11;
function hurt(why) {
  if (G.inv > 0 || G.dead) return; G.hull--; G.inv = 2.2; G.hit = 1; G.shake = 1.2; M.sfx.hit(); buzz(160); burst(G.x, 1, 0, 16, 20, HOT, 1, .3);
  if (G.hull <= 0) { G.dead = .001; G.why = why; if (!G.auto) { msgT = 0; $('msg').className = ''; } M.sfx.die(); burst(G.x, 1, 0, 60, 34, HOT, 1, .5); burst(G.x, 1, 0, 30, 24, DARK, 0, .8); G.flash = 1; }
}
const lead = e => { const want = U * (2.3 + e.i * .85), k = clamp((G.b - e.born) / 3, 0, 1); return lerp(320, want, 1 - (1 - k) ** 3); };
const ex = (e, off = 0) => { const p = ((G.b - off) % LOOP + LOOP) % LOOP * REC, i = p | 0; return lerp(e.rec[i], e.rec[(i + 1) % (LOOP * REC)], p - i) || 0; };

function pilot(dt) {                    // plays the title screen, and the test runs
  let best = 1e9, bx = G.tx; for (let x = -6.6; x <= 6.6; x += .4) { let c = Math.abs(x - G.x) * .12 + Math.abs(x) * .02;
    for (const h of G.haz) { if (h.dead) continue; const r = h.d - G.D; if (r < -2 || r > U * 1.7) continue; const o = h.w / 2 + 1.25 - Math.abs(x - h.x); if (o > 0) c += (10 + o * 3) * (1.9 - r / U); }
    for (const q of G.coins) { const r = q.d - G.D; if (r > 0 && r < U * .8 && Math.abs(q.x - x) < 1) c -= .7; } if (c < best) { best = c; bx = x; } }
  G.tx += clamp(bx - G.tx, -26 * dt, 26 * dt);
  const g = ready(); if (g && g.a - G.D < U * 1.6 && !G.cityCut) cut(); if (G.orbs >= 20 && G.b % 8 < .1) hole();
}
let kick = 0, lastBeat = -1;
export function update(dt) {
  const g = G; g.t += dt; if (g.auto) pilot(dt);
  const wantSlow = !g.auto && !save.cutOk && !g.dead && !g.cityCut && g.cuts >= 1 && !!ready() && ready().a - g.D < U * 1.7; g.slow = wantSlow;
  g.ts += ((g.dead ? Math.max(.12, 1 - g.dead * 1.1) : wantSlow ? .1 : 1) - g.ts) * Math.min(1, dt * 9);
  g.bpm += (tempo() - g.bpm) * Math.min(1, dt); const db = dt * g.bpm / 60 * g.ts, D0 = g.D; g.b += db; g.D += db * U; if (!g.dead) g.score += db * 10;
  kick = Math.exp(-(g.b % 1) * 4.2); const bi = Math.floor(g.b); if (bi !== lastBeat) { lastBeat = bi; g.cuts = Math.min(3, g.cuts + 1 / 8); }
  while (g.gen * U < g.D + 420) genBar();
  // steering
  const ox = g.x; if (!g.dead) { g.x += (g.tx - g.x) * Math.min(1, dt * 17); g.x = clamp(g.x, -6.9, 6.9); } g.vx = lerp(g.vx, (g.x - ox) / Math.max(dt, .001), Math.min(1, dt * 12));
  // remember this lap; turn finished laps into riders
  const ri = (g.b * REC | 0); while (g.ri < ri) { g.ri++; if (g.ri > 0 && g.ri % (LOOP * REC) === 0) { g.loop++; g.ech.push({ rec: Array.from(g.rec), i: 0, born: g.b, soft: 0 }); g.ech = g.ech.filter(e => !e.dead).slice(-3); g.ech.forEach((e, i) => { e.i = g.ech.length - 1 - i; e.soft = 0; }); if (!g.auto) { flashMsg('Your last lap\nis hunting you', 1.7); if (g.hull < 3) g.hull++; } } g.rec[g.ri % (LOOP * REC)] = Math.round(g.x * 100) / 100; }
  for (const e of g.ech) if (!e.dead && g.b > e.born + 4 && !e.soft) { const s = Math.floor(g.b / 2 + e.i * .5); if (s !== e.last) { if (e.last !== undefined) { const d = g.D + lead(e); if (!g.gaps.some(q => d > q.a - 4 && d < q.b + 4)) g.haz.push({ k: 'm', d, x: ex(e), w: 1.5, h: 1.6, z: .8, s: rnd(), y: 1 }); } e.last = s; } }
  // the cut slams shut
  if (g.cut) { g.cut.p += dt / .17; if (g.cut.p >= 1) { const e = g.cut.d1; g.cut = null; for (const l of [g.haz, g.coins]) for (const o of l) if (o.d >= e) o.d -= C; for (const q of g.gaps) { if (q.a >= e) q.a -= C; if (q.b >= e) q.b -= C; } g.gen -= 4; g.lastGap -= 1; g.shake = 1.5; g.flash = Math.max(g.flash, .16); burst(-7, .3, U, 14, 26, HOT, 1, .3); burst(7, .3, U, 14, 26, HOT, 1, .3); } }
  if (g.cityCut) { g.cityCut.p = Math.min(1, g.cityCut.p + dt / .17); if (g.D > g.cityCut.a + 30) { g.cityOff += C; g.cityCut = null; } }
  // singularity
  if (g.hole) { const h = g.hole; h.t += db; const s = ease(clamp(h.t / 1, 0, 1)); h.s = s * (h.t > 7.6 ? 1 + (h.t - 7.6) * 1.6 : 1);
    for (const o of g.haz) { if (o.dead || o.suck) continue; const r = rel(o.d); if (r > 4 && r < 60 + 70 * s && s > .4) o.suck = .001; }
    for (const e of g.ech) if (!e.dead && h.t > 2 && !e.soft) { e.dead = 1; g.killed++; g.score += 500; burst(ex(e), 1.2, lead(e), 26, 30, ICE, 1, .5); }
    if (h.t > 8) { g.hole = null; g.flash = 1; g.wave = 1; g.shake = 2; M.sfx.nova(); buzz(220); burst(0, HY, HR, 90, 70, HOT, 1, 1); g.score += h.n * 60; if (!g.auto) flashMsg('+' + (h.n * 160), .9); } }
  for (const o of g.haz) if (o.suck) { o.suck += db * .75; if (o.suck >= 1 && !o.dead) { o.dead = 1; g.score += 100; if (g.hole) g.hole.n++; } }
  // contact
  if (!g.dead) {
    for (const o of g.haz) { if (o.dead || o.suck) continue; const r = o.d - g.D, was = o.d - D0;
      if (o.ham && !o.hitG && r < U * 1.05) { o.hitG = 1; if (r > 0) { g.shake = Math.max(g.shake, .3); M.sfx.slam(); burst(o.x, .2, r, 4, 12, HOT, 1, .22); } }
      if (was > -(o.z / 2 + .6) && r < o.z / 2 + 1.7 && Math.abs(o.x - g.x) < o.w / 2 + .72) { hurt(o.k === 'm' ? 'One of your own mines got you.' : 'You hit a wall.'); smash(o); } }
    for (const o of g.coins) { const r = o.d - g.D; if (r < 1.5 && r > -2.5 && Math.abs(o.x - g.x) < 1.75) { o.dead = 1; g.orbs = Math.min(20, g.orbs + 1); g.score += 15; if (!g.auto) M.sfx.orb(); burst(o.x, 1.1, r, 3, 9, [2.4, 2, 1.4], 1, .16); if (g.orbs === 20 && !g.told && !g.auto) { g.told = 1; flashMsg('Flick down', 2.4); } } }
    const q = g.gaps.find(q => q.a < g.D - .4 && q.b > g.D + .4); if (q) { if (g.inv <= 0) hurt('You rode off the edge.'); q.done = 1; } g.y = lerp(g.y, q ? -.8 : 0, Math.min(1, dt * 10));
  } else g.dead += dt;
  g.haz = g.haz.filter(o => !o.dead && o.d > g.D - 25); g.coins = g.coins.filter(o => !o.dead && o.d > g.D - 12); g.gaps = g.gaps.filter(o => o.b > g.D - 40);
  for (let i = bits.length; i--;) { const p = bits[i]; p.l -= dt / p.f; if (p.l <= 0) { bits[i] = bits[bits.length - 1]; bits.pop(); continue; }
    if (g.hole) { const k = dt * 260 * g.hole.s / 60; p.vx -= p.x * k * .35; p.vy += (HY - p.y) * k * .35; p.vz += (HR - p.z) * k * .35; } else p.vy -= 34 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt - db * U * .8; p.r += p.w * dt; if (p.y < .1 && p.vy < 0 && Math.abs(p.x) < 8) { p.y = .1; p.vy *= -.4; } }
  g.inv -= dt; g.shake *= Math.exp(-dt * 6); g.kickCam *= Math.exp(-dt * 5); g.flash *= Math.exp(-dt * 5.5); g.hit *= Math.exp(-dt * 4); g.wave = Math.max(0, g.wave - dt * 1.7);
}

/* ================= picture ================= */
const cv = $('c'), gl = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance', alpha: false }); gl.autoClear = false; gl.toneMapping = T.NoToneMapping;
const sc = new T.Scene(), cam = new T.PerspectiveCamera(74, 1, .1, 1200);
const u = { uT: { value: 0 }, uKick: { value: 0 }, uPulse: { value: 0 }, uCam: { value: cam.position }, uCutA: { value: 0 }, uCutP: { value: 0 }, uCutOn: { value: 0 }, uC: { value: C }, uTrav: { value: 0 }, uLen: { value: CITY }, uHole: { value: new T.Vector4() },
  uDist: { value: 0 }, uU: { value: U }, uPx: { value: 0 }, uZone: { value: 0 }, uBoost: { value: 0 }, uGap: { value: Array.from({ length: 6 }, () => new T.Vector2(1e5, 1e5)) } };
const mat = (v, f, o = {}, own = {}) => new T.ShaderMaterial({ vertexShader: v, fragmentShader: f, uniforms: { ...u, ...own }, ...o });
const add = (m, order = 0) => { m.frustumCulled = false; m.renderOrder = order; sc.add(m); return m; };

const sky = add(new T.Mesh(new T.PlaneGeometry(2, 2), mat(`varying vec3 vD;uniform mat4 uInv;void main(){vec4 p=uInv*vec4(position.xy,1.,1.);vD=p.xyz/p.w-cameraPosition;gl_Position=vec4(position.xy,1.,1.);}`, X.skyF, { depthWrite: false }, { uInv: { value: new T.Matrix4() } })), 3);

{ // the city: towers on the inside of a tube, all pointing at its axis
  const box = new T.BoxGeometry(1, 1, 1).translate(0, .5, 0), g = new T.InstancedBufferGeometry(); g.index = box.index; g.setAttribute('position', box.attributes.position); g.setAttribute('normal', box.attributes.normal);
  const A = [], B = []; let s = 3; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let z = 0; z < CITY; z += 15) for (let k = 0; k < 40; k++) { const a = (k + .5) / 40 * 6.2832 + (r() - .5) * .05, off = Math.min(a, 6.2832 - a); if (off < .255) continue; if (r() < .07) continue;
    const near = off < .42, w = near ? 5 + r() * 2.5 : 7 + r() * 5, h = near ? 14 + r() * 15 : 12 + r() * r() * 42, d = 8 + r() * 5.5, sd = r() * 100, zz = z + r() * 4; A.push(a, zz, sd, 0); B.push(w, h, r(), d);
    if (r() < .75) { A.push(a, zz + d * .1, sd, h); B.push(w * (.45 + r() * .3), 3 + r() * 9, r(), d * .6); } if (r() < .3) { A.push(a + .01, zz, sd, h); B.push(.35, 12 + r() * 10, 0, .35); } }
  g.setAttribute('aA', new T.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('aB', new T.InstancedBufferAttribute(new Float32Array(B), 4)); g.instanceCount = A.length / 4;
  add(new T.Mesh(g, mat(X.cityV, X.cityF, { side: T.BackSide })), 0); }

const road = add(new T.Mesh(new T.PlaneGeometry(16.4, 470, 1, 1).rotateX(-Math.PI / 2).translate(0, 0, -215), mat(X.roadV, X.roadF, { transparent: true })), 5);
const inst = (geo, frag, n, mirror, o) => { const m = add(new T.InstancedMesh(geo, mat(X.solidV, frag, o), n), 1); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage); m.count = 0;
  if (mirror) { const r = add(new T.InstancedMesh(geo, m.material, n), 0); r.instanceMatrix = m.instanceMatrix; r.instanceColor = m.instanceColor; r.scale.y = -1; m.twin = r; } return m; };
const blocks = inst(new T.BoxGeometry(1, 1, 1), X.blockF, 200, true), spikes = inst(new T.IcosahedronGeometry(1, 0), X.glowF, 60, true), coins = inst(new T.OctahedronGeometry(1, 0), X.glowF, 160, true), chips = inst(new T.BoxGeometry(1, .5, .8), X.glowF, 420, false), flow = inst(new T.BoxGeometry(1, 1, 1), X.glowF, 150, false), slabs = inst(new T.BoxGeometry(1, 1, 1), X.blockF, 14, false);
const seam = add(new T.Mesh(new T.PlaneGeometry(170, 170), mat(X.roadV, X.seamF, { transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }, { uA: { value: 0 } })), 8);

function craftGeo() { // a blade: lofted hull, swept wings, twin fins, light bar
  const P = [], K = []; const tri = (a, b, c, k) => { P.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) K.push(...k); }, quad = (a, b, c, d, k) => { tri(a, b, c, k); tri(a, c, d, k); };
  const body = [.045, .05, .06, 0], dark = [.02, .022, .028, 0], glass = [.01, .012, .02, 0], light = [.05, .05, .05, 1], trim = [.45, .16, .05, 0];
  const S = [[-3.1, .04, .30, .24, .27], [-2.2, .30, .46, .16, .28], [-1.1, .58, .74, .10, .34], [-.2, .72, 1.02, .08, .40], [.7, .82, .98, .08, .44], [1.6, .86, .80, .14, .46], [2.05, .70, .70, .22, .46]];
  const ring = ([z, w, t, b, m]) => [[0, t, z], [w * .42, t - (t - m) * .18, z], [w, m, z], [w * .62, b, z], [0, b, z]];
  for (let i = 0; i < S.length - 1; i++) { const a = ring(S[i]), b = ring(S[i + 1]); for (let j = 0; j < 4; j++) for (const s of [1, -1]) { const f = p => [p[0] * s, p[1], p[2]]; quad(f(a[j]), f(b[j]), f(b[j + 1]), f(a[j + 1]), j === 0 && i > 1 && i < 4 ? glass : j < 2 ? body : dark); } }
  const e = ring(S[6]); for (const s of [1, -1]) { const f = p => [p[0] * s, p[1], p[2]]; for (let j = 0; j < 3; j++) tri([0, .4, 2.05], f(e[j]), f(e[j + 1]), dark);
    quad([.1 * s, .60, 2.09], [.66 * s, .52, 2.09], [.66 * s, .44, 2.09], [.1 * s, .50, 2.09], light); quad([0, .60, 2.09], [.12 * s, .60, 2.09], [.12 * s, .5, 2.09], [0, .5, 2.09], light);
    const w = [[.7, .38, -1.0], [1.75, .22, .9], [1.75, .22, 1.75], [.8, .42, 1.5]].map(f), w2 = w.map(p => [p[0], p[1] - .09, p[2]]); quad(...w, body); quad(...w2, dark); quad(w[0], w[1], w2[1], w2[0], trim); quad(w[2], w[3], w2[3], w2[2], light); quad(w[1], w[2], w2[2], w2[1], dark);
    quad(f([1.72, .2, .7]), f([1.72, .2, 1.8]), f([1.9, .82, 2.15]), f([1.86, .7, 1.6]), body); quad(f([1.725, .22, 1.8]), f([1.905, .82, 2.15]), f([1.93, .82, 2.08]), f([1.77, .22, 1.7]), light);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, b = (i + 1) / 8 * 6.283, q = (t, r, z) => [(.36 + Math.cos(t) * r) * s, .32 + Math.sin(t) * r * .75, z]; quad(q(a, .2, 1.4), q(b, .2, 1.4), q(b, .23, 2.2), q(a, .23, 2.2), dark); tri(q(a, .18, 2.14), q(b, .18, 2.14), [.36 * s, .32, 2.02], light); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('aC', new T.BufferAttribute(new Float32Array(K), 4)); g.computeVertexNormals(); return g; }
const cg = craftGeo(), craftM = (ghost, tint) => mat(X.solidV, X.craftF, { side: T.DoubleSide, defines: { VC: '' }, transparent: ghost, depthWrite: !ghost, blending: 1 }, { uGhost: { value: ghost ? 1 : 0 }, uTint: { value: new T.Vector3(...tint) }, uHit: { value: 0 } });
const mine = craftM(false, [1, 1, 1]), craft = add(new T.Mesh(cg, mine), 2), craftR = add(new T.Mesh(cg, mine), 0); craftR.matrixAutoUpdate = false; craft.scale.setScalar(.8);
const flame = `varying vec3 vP;varying float k;uniform float uL;void main(){k=position.z;vec3 p=position;p.xy*=1.-k*.8;p.z*=uL;vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const jets = [-1, 1].map(s => { const m = new T.Mesh(new T.CylinderGeometry(.15, .15, 1, 8, 6, true).rotateX(Math.PI / 2).translate(0, 0, .5), mat(flame, `varying float k;uniform float uKick;void main(){float a=(1.-k)*(1.-k);gl_FragColor=vec4(mix(vec3(1.,.28,.05),vec3(1.,.85,.65),a)*a*(2.4+uKick*2.),1.);}`, { transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }, { uL: { value: 2 } })); m.position.set(.36 * s, .32, 2.05); m.frustumCulled = false; m.renderOrder = 9; craft.add(m); return m; });
const TN = 44, ghosts = [0, 1, 2].map(() => { const m = add(new T.Mesh(cg, craftM(true, [.04, .75, 1.7])), 7); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(TN * 6), 3).setUsage(T.DynamicDrawUsage)); const ix = []; for (let i = 0; i < TN - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix);
  const t = add(new T.Mesh(g, mat(X.roadV, `varying vec3 vP;uniform float uKick,uF;void main(){float f=smoothstep(0.,.3,vP.y)*smoothstep(1.25,.5,vP.y)+smoothstep(.12,.0,abs(vP.y-1.15))*2.;gl_FragColor=vec4(vec3(.02,.55,1.5)*(.35+f*(.8+uKick*.8)),clamp(f*.75+.12,0.,1.)*uF);}`, { transparent: true, depthWrite: false, side: T.DoubleSide }, { uF: { value: 1 } })), 7); return { m, t }; });
const FL = Array.from({ length: 150 }, () => { const a = rnd() * 6.283, r = 24 + rnd() * 22; return { x: Math.sin(a) * r, y: 58 - Math.cos(a) * r, z: rnd() * 420, v: (rnd() < .5 ? -1 : .4) * (.5 + rnd()), c: rnd() < .5 ? [2.6, .9, .25] : [.7, 1.5, 2.6], l: 2 + rnd() * 5 }; }).filter(f => f.y > 13 || Math.abs(f.x) > 15);

const Mx = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P3 = new T.Vector3(), S3 = new T.Vector3();
const put = (m, x, y, z, rx, ry, rz, sx, sy, sz, c, k = 1) => { const i = m.count; if (i >= m.instanceMatrix.count) return; Mx.compose(P3.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S3.set(sx, sy, sz)); Mx.toArray(m.instanceMatrix.array, i * 16); const a = m.instanceColor.array; a[i * 3] = c[0] * k; a[i * 3 + 1] = c[1] * k; a[i * 3 + 2] = c[2] * k; m.count++; };
const done = m => { m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; if (m.twin) m.twin.count = m.count; };

let W, H, scale = 1, rt, a1, a2, b1, b2; const quadS = new T.Scene(), quadC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; quadS.add(quad);
const pm = (f, un) => new T.ShaderMaterial({ vertexShader: X.quadV, fragmentShader: f, uniforms: un, depthTest: false, depthWrite: false });
const bright = pm(X.brightF, { a: { value: null }, px: { value: new T.Vector2() } }), blur = pm(X.blurF, { a: { value: null }, px: { value: new T.Vector2() } });
const comp = pm(X.compF, { a: { value: null }, b1: { value: null }, b2: { value: null }, uAsp: { value: 1 }, uCh: { value: 0 }, uSp: { value: 0 }, uFl: { value: 0 }, uT: u.uT, uDark: { value: 0 }, uWave: { value: 0 }, uL: { value: new T.Vector4() } });
function fit() { W = innerWidth; H = innerHeight; const d = Math.min(devicePixelRatio || 1, 1.45) * scale; gl.setPixelRatio(1); const w = Math.round(W * d), h = Math.round(H * d); gl.setSize(w, h, false); [rt, a1, a2, b1, b2].forEach(t => t && t.dispose()); const mk = (k, s) => new T.WebGLRenderTarget(Math.max(2, w / k | 0), Math.max(2, h / k | 0), { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: k === 1, samples: s }); rt = mk(1, 2); a1 = mk(4, 0); a2 = mk(4, 0); b1 = mk(12, 0); b2 = mk(12, 0); cam.aspect = W / H; comp.uniforms.uAsp.value = W / H; }
const pass = (m, src, dst, x, y) => { quad.material = m; if (m.uniforms.a) m.uniforms.a.value = src.texture; if (m.uniforms.px) m.uniforms.px.value.set(x, y); gl.setRenderTarget(dst); gl.render(quadS, quadC); };

function draw() {
  const g = G, t = g.t; u.uT.value = t; u.uKick.value = kick; u.uPulse.value = (g.b % 1) * 170; u.uDist.value = g.D % (U * 320); u.uTrav.value = (g.D + g.cityOff) % CITY; u.uPx.value = g.x;
  const cc = g.cityCut; u.uCutOn.value = cc ? 1 : 0; if (cc) { u.uCutA.value = cc.a - g.D; u.uCutP.value = ease(cc.p); }
  const ho = g.hole; u.uHole.value.set(0, HY, -HR, ho ? ho.s : 0); u.uBoost.value = g.kickCam;
  const rz = ready(); u.uZone.value += ((rz && !cc ? 1 : 0) - u.uZone.value) * .25;
  const gs = g.gaps.map(q => [rel(q.a), rel(q.b)]).filter(q => q[0] < 400); for (let i = 0; i < 6; i++) gs[i] ? u.uGap.value[i].set(...gs[i]) : u.uGap.value[i].set(1e5, 1e5);
  for (const m of [blocks, spikes, coins, chips, flow, slabs]) m.count = 0;
  for (const q of gs) for (const [z, s] of [[q[0], .4], [q[1], -.4]]) put(slabs, 0, -1.55, -(z - s), 0, 0, 0, 16.4, 3, .8, HOT, .5);
  const hs = g.haz; for (let i = hs.length; i--;) { const o = hs[i]; let z = rel(o.d); if (z > 330) continue; let x = o.x, y = 0, k = 1, r = 0; if (o.ham) { const f = clamp((z / U - 1.05) / 1.1, 0, 1); y = 34 * f * f; }
    if (o.suck) { const q = Math.min(1, o.suck), e = q * q, a = q * 7; k = 1 - e * .92; const bx = lerp(x, 0, e), by = lerp(y + o.h / 2, HY, e), rr = Math.sin(q * Math.PI) * 9; x = bx + Math.cos(a) * rr; y = by + Math.sin(a) * rr - o.h * k / 2; z = lerp(z, HR, e); r = a; }
    if (o.k === 'm') { const p = 1 + kick * .28; put(spikes, x, 1.05 + y, -z, t * 2 + o.s * 6, t * 1.4, r, .72 * p * k, .72 * p * k, .72 * p * k, ICE); }
    else { put(blocks, x, y + o.h * k / 2, -z, r * .7, r * .5, r, o.w * k, o.h * k, o.z * k, HOT, (.8 + kick * .5)); if (o.ham && y > 1 && z < U * 4 && !o.suck) put(blocks, x, .03, -z, 0, 0, 0, o.w, .05, o.z, HOT, .4 + 1.2 * (1 - y / 34)); } }
  for (const o of g.coins) { const z = rel(o.d); if (z < 230) { const k = .34 * (1 + kick * .25); put(coins, o.x, 1.05, -z, 0, t * 3 + o.s * 6, 0, k, k * 1.45, k, [2.2, 1.75, 1.15]); } }
  for (const p of bits) { if (p.z < 1.5 && Math.hypot(p.x - g.x, p.z) > 2.5) continue; const k = p.s * Math.min(1, p.l * 2.5); put(chips, p.x, p.y, -p.z, p.r, p.r * .7, p.r * .4, k, k, k * (p.g ? 2.4 : 1), p.c, p.g ? p.l * .6 : 1); }
  for (const f of FL) { const z = ((f.z - (g.D + g.cityOff) - t * 40 * f.v) % 420 + 420) % 420 - 15; put(flow, f.x, f.y, -z, 0, 0, 0, .18, .18, f.l * 2.2, f.c); }
  [blocks, spikes, coins, chips, flow, slabs].forEach(done);
  // riders
  const alive = !g.dead, blink = g.inv > 0 && !g.dead && !g.auto && (t * 14 | 0) % 2 === 0; craft.visible = craftR.visible = alive && !blink; mine.uniforms.uHit.value = g.hit;
  const roll = clamp(-g.vx * .032, -.75, .75); craft.position.set(g.x, .42 + g.y + Math.sin(t * 5) * .04 + kick * .05, 0); craft.rotation.set(-g.kickCam * .1, clamp(-g.vx * .012, -.3, .3), roll); craft.updateMatrixWorld(); craftR.matrix.makeScale(1, -1, 1).multiply(craft.matrixWorld); craftR.matrixWorldNeedsUpdate = true; jets.forEach(j => j.material.uniforms.uL.value = 1.5 + kick * .9 + g.kickCam * 3.5);
  ghosts.forEach((o, i) => { const e = g.ech[i], ok = e && !e.dead && g.b > e.born; o.m.visible = o.t.visible = !!ok; if (!ok) return; const L = lead(e), x = ex(e), x2 = ex(e, .12); o.m.position.set(x, .5, -L); o.m.rotation.z = clamp((x2 - x) * .5, -.7, .7); o.m.scale.setScalar(1.05); const a = o.t.geometry.attributes.position; for (let k = 0; k < TN; k++) { const off = k * .055, z = -(L - 2.2 - off * U), q = ex(e, off); a.setXYZ(k * 2, q, .05, z); a.setXYZ(k * 2 + 1, q, 1.2, z); } a.needsUpdate = true; o.t.material.uniforms.uF.value = clamp((g.b - e.born) / 3, 0, 1); });
  seam.visible = !!cc && cc.p < 2 && g.wave > 0; if (cc) { seam.position.z = -(cc.a - g.D); seam.material.uniforms.uA.value = g.wave; }
  // camera
  const tall = clamp(1.2 - cam.aspect, 0, .8), sh = g.shake * .28, n = k => Math.sin(t * 47 * k) * sh, dq = Math.min(1, g.dead * .7);
  cam.fov = 62 + tall * 16 + g.kickCam * 15 + kick * .8 - (g.slow ? 5 : 0); cam.position.set(g.x * .8 + n(1.1), 4.1 + n(1.37) + dq * 3 + (mode === 'title' ? -.9 + Math.sin(t * .3) * .8 : 0), 9.6 - g.kickCam * 1.6 + dq * 4);
  if (mode === 'title') cam.position.x += Math.sin(t * .23) * 3.4; cam.up.set(Math.sin(-g.vx * .0032 + n(.8) * .06), 1, 0); cam.lookAt(g.x * .55, 4.6 + tall * 1.2, -30); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  sky.material.uniforms.uInv.value.copy(cam.projectionMatrixInverse).premultiply(cam.matrixWorld);
  // screen-space lens for your own black hole
  const uL = comp.uniforms.uL.value; if (ho) { P3.set(0, HY, -HR).project(cam); uL.set(P3.x * .5 + .5, P3.y * .5 + .5, .072 * ho.s, 0); } else uL.z = 0;
  const c = comp.uniforms; c.uCh.value = .012 + kick * .006 + g.kickCam * .07 + g.hit * .09; c.uSp.value = g.dead ? 0 : .035 + g.kickCam * .16 + (ho ? .04 : 0); c.uFl.value = g.flash * .8; c.uDark.value = g.dead ? Math.min(.75, g.dead * .8) : 0; c.uWave.value = g.wave;
  gl.setRenderTarget(rt); gl.clear(); gl.render(sc, cam);
  pass(bright, rt, a1, 1 / rt.width, 1 / rt.height); pass(blur, a1, a2, 1 / a1.width, 0); pass(blur, a2, a1, 0, 1 / a1.height); pass(blur, a1, b1, 2 / a1.width, 0); pass(blur, b1, b2, 0, 1 / b1.height); pass(blur, b2, b1, 1.6 / b1.width, 0); pass(blur, b1, b2, 0, 1.6 / b1.height);
  c.b1.value = a1.texture; c.b2.value = b2.texture; pass(comp, rt, null);
}

/* ================= screens and input ================= */
let msgT = 0, held = '';
function flashMsg(s, d) { $('msg').textContent = s; $('msg').className = 'on'; msgT = d; }
let hudK = ''; function hud(dt) {
  if (msgT > 0 && (msgT -= dt) <= 0) $('msg').className = '';
  const want = mode !== 'play' ? '' : G.slow ? 'Flick up' : G.b < 6 && !save.cutOk ? 'Drag to steer' : ''; if (want !== held) { held = want; if (want) flashMsg(want, 99); else if (msgT > 50) msgT = .01; }
  if (mode !== 'play') return; $('score').textContent = Math.floor(G.score).toLocaleString('en-IN');
  const k = [G.hull, G.cuts, G.orbs].join(); if (k === hudK) return; hudK = k; $('hull').innerHTML = [0, 1, 2].map(i => `<i class="${i < G.hull ? '' : 'x'}"></i>`).join('');
  $('cuts').querySelectorAll('i').forEach((e, i) => e.style.setProperty('--f', clamp(G.cuts - i, 0, 1) * 100 + '%')); $('hole').className = G.orbs >= 20 ? 'on' : ''; $('hole').firstElementChild.style.setProperty('--f', G.orbs * 5 + '%'); }
function go() { reset(false); mode = 'play'; bits.length = 0; hudK = ''; stepI = 0; paused = false; M.sfx.reset(); for (const i of ['title', 'over']) $(i).hidden = true; $('hud').hidden = false; $('msg').className = ''; msgT = 0; held = ''; }
function end() { mode = 'over'; const s = Math.floor(G.score), nb = s > save.best; if (nb) save.best = s; save.echo = Array.from(G.rec); store(); M.sfx.reset(); panel(G.why, s.toLocaleString('en-IN'), (nb ? 'New best. ' : `Best ${save.best.toLocaleString('en-IN')}. `) + 'This lap will be waiting for you next time.', 'Ride again'); }
function panel(h, s, b, a) { $('oh').textContent = h; $('os').textContent = s; $('ob').textContent = b; $('again').textContent = a; $('snd').textContent = save.mute ? 'Sound off' : 'Sound on'; $('hud').hidden = true; $('over').hidden = false; $('msg').className = ''; }
let paused = false; function pause() { if (mode !== 'play' || paused || G.dead) return; paused = true; panel('Paused', Math.floor(G.score).toLocaleString('en-IN'), 'Drag to steer. Flick up to cut the marked slab out of the world. Flick down for a black hole when the bar is full.', 'Keep riding'); }
$('pause').onclick = pause; $('again').onclick = () => { M.wake(); if (paused) { paused = false; $('over').hidden = true; $('hud').hidden = false; } else go(); };
$('snd').onclick = () => { save.mute = !save.mute; M.setMute(save.mute); store(); $('snd').textContent = save.mute ? 'Sound off' : 'Sound on'; };
let pid = null, px = 0, tr = [], lock = 0;
cv.addEventListener('pointerdown', e => { e.preventDefault(); M.wake(); if (mode === 'title') { if (loaded) go(); } pid = e.pointerId; px = e.clientX; tr = [[e.timeStamp, e.clientX, e.clientY]]; lock = 0; });
addEventListener('pointermove', e => { if (e.pointerId !== pid || mode !== 'play' || paused) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) tr.push([q.timeStamp, q.clientX, q.clientY]); const n = e.timeStamp; while (tr.length > 2 && n - tr[0][0] > 130) tr.shift();
  const dx = e.clientX - px; px = e.clientX; const vx = e.clientX - tr[0][1], vy = e.clientY - tr[0][2], flick = Math.abs(vy) > 22 && Math.abs(vy) > Math.abs(vx) * 1.3;
  if (!flick) G.tx = clamp(G.tx + dx * 16.5 / Math.min(W, 520), -6.9, 6.9);
  if (flick && Math.abs(vy) > 38 && n > lock) { lock = n + 260; tr = [[n, e.clientX, e.clientY]]; if (vy < 0) cut(); else if (!hole() && !G.hole) flashMsg('Black hole not charged', .6); } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === pid) pid = null; });
for (const n of ['pointerup', 'touchend', 'click']) addEventListener(n, M.wake);
for (const n of ['contextmenu', 'gesturestart']) document.addEventListener(n, e => e.preventDefault()); document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); M.ac?.suspend(); } else M.ac?.resume(); }); addEventListener('resize', () => fit());

let stepI = 0; function pump() { if (!M.ac || M.ac.state !== 'running' || paused) return; const r = G.bpm / 60 * G.ts, now = M.ac.currentTime; if (stepI / 4 < G.b - .5 || stepI / 4 > G.b + 2) stepI = Math.ceil(G.b * 4); while (stepI / 4 < G.b + .12 * r) { M.step(stepI, Math.max(now, now + (stepI / 4 - G.b) / r), mode === 'title' ? 0 : G.loop, mode !== 'play' || G.b < 8 && !save.cutOk || G.slow); stepI++; } }
let last = 0, loaded = false, slowN = 0, avg = 16;
function tick(ms) { requestAnimationFrame(tick); const raw = ms - last, d = Math.min(.05, raw / 1000); last = ms; if (window.HOLD || document.hidden) return;
  if (!paused) { update(d); if (G.auto && G.dead > 1.5) reset(true); if (mode === 'play' && G.dead > 1.7) end(); hud(d); pump(); } draw();
  if (!loaded) { loaded = true; $('load').textContent = 'Tap to ride'; } if (raw < 200) { avg = avg * .95 + raw * .05; if (++slowN > 80 && avg > 21 && scale > .5) { scale *= .84; slowN = 0; avg = 16; fit(); } } }
M.setMute(save.mute); reset(true); fit();
if (!(matchMedia('(any-pointer:coarse)').matches || navigator.maxTouchPoints > 0)) { $('title').hidden = true; $('desk').hidden = false; $('url').textContent = location.href; }
window.S = { get G() { return G; }, update, draw, reset, cut, hole, go, end, bits, M, save, set mode(m) { mode = m; } };
requestAnimationFrame(tick);
