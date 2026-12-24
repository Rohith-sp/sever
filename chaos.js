// The last stage. Everything from the other five, plus a director that keeps breaking the rules.
const rnd = Math.random, pick = a => a[rnd() * a.length | 0], $ = i => document.getElementById(i);

// buttons: [label, what it does]
const POPS = [
  ['You are our 1,000,000th rider!', 'Claim 10,000 free light now.', [['Claim', 'rick'], ['No thanks', 'rick']]],
  ['Free light', 'This is definitely not a trap.', [['Take it', 'gamble'], ['Hmm', '']]],
  ['Skill issue detected', 'Our team is laughing at it.', [['Accept', ''], ['Also accept', '']]],
  ['Dinner is ready', 'Third and final warning.', [['5 more minutes', '']]],
  ['Assignment due in 4 minutes', 'You have not started.', [['It’s fine', 'light'], ['Panic', 'mines']]],
  ['This pop-up has no purpose', 'Neither do most meetings.', [['Respect', 'light']]],
  ['Update available', 'Thumb 2.0 fixes your steering.', [['Install', 'gamble'], ['Later', '']]],
  ['Are you winning?', '', [['Yes', ''], ['Lie', 'light']]],
  ['It works on my machine', 'Close ticket?', [['Ship it', 'gamble']]],
  ['Bro is not the main character', '', [['I am', 'light'], ['Fair', '']]],
  ['Chai break?', 'The black hole can wait.', [['Always', 'light']]],
  ['Terms and conditions', 'You agreed to be chased.', [['I never read it', '']]],
  ['Do not press this', '', [['Press', 'mines'], ['PRESS', 'light']]],
  ['Are you a robot?', 'Pick all squares with regret.', [['All of them', '']]],
];
const NOTES = ['Group chat: 246 unread', 'Your past self is typing…', 'The black hole liked your ride', 'Attendance: 74.9%', 'Gym: we miss you', 'Battery: 1% (joking)', 'Someone is behind you', 'Unknown number: nice ship', 'Your screen time is up 400%', 'Compiler: 1 error, 999 warnings', 'Reminder: sleep'];
const LINES = ['I can see your thumb', 'You should not have come here', 'Turn around', 'I was a rider once', 'Closer. Closer.', 'That was your last safe lap', 'I live under this road'];
const FAKES = [['You hit a wall.', '0', 'Just kidding. Keep going.'], ['Universe not responding', '…', 'Trying to turn it off and on again.'], ['Game over', '-1', 'It isn’t. Drive!']];

export function director(api) {
  const { G, save, toast, flash, sfx, mine, fx } = api; let ev = null, end = 0, next = G.b + 6, lastName = '', pop = G.b + 9, note = G.b + 4, scare = G.b + 20, look = G.b + 12, own = [];
  const EV = [
    ['Upside down', 12, () => { G.roll = Math.PI; }, () => { G.roll = 0; }],
    ['Left is right', 8, () => { G.rev = 1; }, () => { G.rev = 0; }],
    ['Tiny mode', 14, () => { G.size = .5; }, () => { G.size = 1; }],
    ['Absolute unit', 8, () => { G.size = 1.6; }, () => { G.size = 1; }],
    ['1987', 14, () => { fx.x = 1; }, () => { fx.x = 0; }],
    ['Negative', 10, () => { fx.y = 1; }, () => { fx.y = 0; }],
    ['The road is drunk', 12, () => { fx.z = 1; }, () => { fx.z = 0; }],
    ['Mirror world', 10, () => { fx.w = 1; }, () => { fx.w = 0; }],
    ['Too fast', 12, () => { G.surge = 34; }, () => { G.surge = 0; }],
    ['It’s watching you', 16, () => { G.eye = 1; sfx('whisper', .8); }, () => { G.eye = 0; }],
    ['Boulders', 8, () => {}, () => {}, b => { if (b % 2 === 0) mine({ ball: 1, w: 3.4, h: 3.4, z: 3, x: rnd() * 11 - 5.5, r: 190, v: .35, mv: 0 }); }],
    ['Meteor shower', 9, () => {}, () => {}, () => mine({ x: rnd() * 12 - 6, r: 150, up: 22, v: .4 })],
    ['Free light', 10, () => {}, () => {}, () => api.rain()],
    ['Family reunion', 14, () => api.crowd(), () => {}],
    [pick(['Game over?', 'Wait what']), 3, () => fake(), () => {}],
  ];
  function box(cls) { const d = document.createElement('div'); d.className = cls; $('mess').append(d); own.push(d); return d; }
  const drop = d => { d.remove(); own = own.filter(o => o !== d); };
  function popup() {
    if (own.length > 2) return; const [h, t, bs] = pick(POPS), d = box('pop'), a = document.createElement('b'), p = document.createElement('p'), r = document.createElement('div'), x = document.createElement('button');
    a.textContent = h; p.textContent = t; x.textContent = '×'; x.setAttribute('aria-label', 'Close'); x.className = 'x'; x.onclick = () => drop(d); d.append(a, x, p, r);
    for (const [n, act] of bs) { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { drop(d); react(act); }; r.append(b); }
    d.style.left = 4 + rnd() * 26 + '%'; d.style.top = 15 + rnd() * 26 + '%'; d.style.rotate = rnd() * 8 - 4 + 'deg'; sfx('ding', .5); setTimeout(() => drop(d), 6500);
  }
  function react(act) {
    if (act === 'gamble') act = rnd() < .5 ? 'light' : 'mines';
    if (act === 'light') { G.lights += 15; toast('+15 light'); sfx('full', .4); }
    if (act === 'mines') { toast('It was a trap'); sfx('laugh', .9); for (let i = 0; i < 4; i++) mine({ x: rnd() * 12 - 6, r: 130 + i * 24, up: 8, v: .3 }); }
    if (act === 'rick') { api.pause(); open('https://www.youtube.com/watch?v=dQw4w9WgXcQ', '_blank', 'noopener'); }
  }
  function fake() { const [h, s, t] = pick(FAKES), d = box('fake'); for (const [tag, v] of [['h2', h], ['strong', s], ['p', t]]) { const e = document.createElement(tag); e.textContent = v; d.append(e); } G.inv = Math.max(G.inv, 2.4); sfx('glitch', .8); setTimeout(() => drop(d), 1300); }
  function speak() { try { const s = window.speechSynthesis; if (!s || save.mute || !s.getVoices().length) return false; const u = new SpeechSynthesisUtterance(pick(LINES)); u.lang = 'en'; u.pitch = 0; u.rate = .55; u.volume = 1; s.cancel(); s.speak(u); return true; } catch (e) { return false; } }
  function jump() { const c = face(), d = box('jump'); d.append(c); G.inv = Math.max(G.inv, 2); sfx(pick(['scream', 'shriek']), 1); G.shake = 1.6; api.buzz([200, 40, 200]); setTimeout(() => drop(d), 720); }
  return {
    get name() { return ev && ev[0]; }, EV, start(e) { if (ev) ev[3](); ev = e; end = G.b + e[1]; lastName = e[0]; e[2](); flash(e[0], 1.3); }, popup, jump, fake, speak,
    beat(b) {
      if (ev && ev[4]) ev[4](b); if (ev && b >= end) { ev[3](); ev = null; next = b + 3 + (rnd() * 4 | 0); }
      if (!ev && b >= next) { const o = EV.filter(e => e[0] !== lastName); this.start(pick(o)); sfx(pick(['glitch', 'horn', 'laugh']), .55); }
      if (b >= look) { look = b + 8 + (rnd() * 3 | 0) * 4; G.look = rnd() * 6 | 0; G.trk = 1 + (rnd() * 6 | 0); }
      if (b >= pop) { pop = b + 8 + (rnd() * 9 | 0); popup(); } if (b >= note) { note = b + 9 + (rnd() * 10 | 0); toast(pick(NOTES)); }
      if (b >= scare) { scare = b + 22 + (rnd() * 22 | 0); const k = rnd(); if (k < .45 && save.scare) jump(); else if (k < .75 && speak()) sfx('whisper', .5); else sfx(pick(['roar', 'roar2', 'laugh', 'shriek']), .95); }
    },
    stop() { if (ev) ev[3](); ev = null; own.slice().forEach(drop); try { window.speechSynthesis?.cancel(); } catch (e) {} },
  };
}

// a different face every time, drawn from nothing
function face() {
  const c = document.createElement('canvas'), W = c.width = 300, H = c.height = 460, x = c.getContext('2d'), R = (a, b) => a + (b - a) * rnd(), mx = W / 2, wide = R(.8, 1.15), tall = R(95, 150), eyes = pick([2, 2, 3, 5]);
  x.fillStyle = '#000'; x.fillRect(0, 0, W, H); const blob = (px, py, rx, ry, col, n = 40, j = .12) => { x.fillStyle = col; for (let i = 0; i < n; i++) { x.beginPath(); x.ellipse(px + R(-j, j) * rx, py + R(-j, j) * ry, rx * R(.7, 1), ry * R(.7, 1), R(-.2, .2), 0, 7); x.fill(); } };
  blob(mx, 215, 112 * wide, 190, 'rgba(190,178,160,.05)', 60); blob(mx, 150, 100 * wide, 110, 'rgba(214,204,186,.045)', 50);
  x.lineWidth = 1; for (let i = 0; i < 170; i++) { x.strokeStyle = `rgba(${rnd() < .3 ? '90,10,8' : '25,18,14'},${R(.1, .45)})`; let px = mx + R(-105, 105) * wide, py = R(40, 420); x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 6; k++) x.lineTo(px += R(-9, 9), py += R(-3, 15)); x.stroke(); }
  const E = eyes === 2 ? [[-46, 150, 34], [46, 150, 34]] : Array.from({ length: eyes }, (_, i) => [(i - (eyes - 1) / 2) * (170 / eyes), 130 + R(-34, 34), R(16, 30)]);
  for (const [ex, ey, r] of E) { const q = r * R(.9, 1.35); blob(mx + ex * wide, ey, q * 1.25, q * 1.35, 'rgba(0,0,0,.22)', 26, .1); x.fillStyle = '#000'; x.beginPath(); x.ellipse(mx + ex * wide, ey, q * .85, q, 0, 0, 7); x.fill(); const g = x.createRadialGradient(mx + ex * wide, ey, 0, mx + ex * wide, ey, 13); g.addColorStop(0, '#fff'); g.addColorStop(.25, '#ffd9b0'); g.addColorStop(1, 'rgba(255,60,20,0)'); x.fillStyle = g; x.fillRect(mx + ex * wide - 14, ey - 14, 28, 28); }
  x.fillStyle = '#080000'; x.beginPath(); x.ellipse(mx, 318, 78 * wide, tall * .74, 0, 0, 7); x.fill(); blob(mx, 330, 50, tall * .5, 'rgba(90,0,0,.05)', 20);
  for (const s of [1, -1]) for (let row = 0; row < 2; row++) for (let i = 0; i < 17; i++) { const u = (i + .5 + row * .5) / 17 * 2 - 1, px = mx + u * 74 * wide, edge = Math.sqrt(Math.max(0, 1 - u * u)) * tall * .74 * (1 - row * .16), l = R(22, 52) * (1 - Math.abs(u) * .5) * (1 - row * .3); x.fillStyle = `rgb(${R(190, 235) | 0},${R(175, 215) | 0},${R(135, 170) | 0})`; x.beginPath(); x.moveTo(px - 5, 318 - s * edge); x.lineTo(px + R(-5, 5), 318 - s * (edge - l)); x.lineTo(px + 5, 318 - s * edge); x.fill(); }
  const g = x.createRadialGradient(mx, 220, 90, mx, 220, 270); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, W, H); return c;
}
