// The last stage. Every hazard from the other five, plus a director that stacks events and invents its own rules.
const rnd = Math.random, pick = a => a[rnd() * a.length | 0], R = (a, b) => a + (b - a) * rnd(), $ = i => document.getElementById(i);

// pop-ups: title, text, buttons as [label, what it does]
const POPS = [
  ['You are our 1,000,000th rider!', 'Claim 10,000 free light now.', [['Claim', 'rick'], ['No thanks', 'rick']]],
  ['Free light', 'This is definitely not a trap.', [['Take it', 'gamble'], ['Hmm', '']]],
  ['Skill issue detected', 'Our team is laughing at it.', [['Accept', ''], ['Also accept', '']]],
  ['Dinner is ready', 'Third and final warning.', [['5 more minutes', '']]],
  ['Assignment due in 4 minutes', 'You have not started.', [['It’s fine', 'light'], ['Panic', 'mines']]],
  ['This pop-up has no purpose', 'Neither do most meetings.', [['Respect', 'light']]],
  ['Update available', 'Thumb 2.0 fixes your steering.', [['Install', 'gamble'], ['Later', '']]],
  ['Are you winning?', '', [['Yes', ''], ['Lie', 'light']]], ['It works on my machine', 'Close ticket?', [['Ship it', 'gamble']]],
  ['Bro is not the main character', '', [['I am', 'light'], ['Fair', '']]], ['Chai break?', 'The black hole can wait.', [['Always', 'light']]],
  ['Terms and conditions', 'You agreed to be chased.', [['I never read it', '']]], ['Do not press this', '', [['Press', 'mines'], ['PRESS', 'light']]],
  ['Are you a robot?', 'Pick all squares with regret.', [['All of them', '']]], ['Trade offer', 'You get: chaos. I get: chaos.', [['Deal', 'event']]],
  ['Rate your ride', 'Five stars or the walls get closer.', [['5 stars', 'light'], ['1 star', 'mines']]], ['Unsubscribe?', 'You can’t. Nice try.', [['Unsubscribe', 'popup']]],
  ['Undo last mistake?', 'Which one, though?', [['Undo', 'gamble']]], ['A wild exam appears', 'It uses Surprise.', [['Run', ''], ['Study', 'event']]],
];
const WHO = ['Your toaster', 'The Warden', 'A pigeon', 'Your past self', 'The black hole', 'Lane three', 'Your thumb', 'The intern', 'A goose', 'Gravity', 'The router', 'Your seat belt', 'A tax form', 'The moon'], DID = ['wants to connect', 'has left the chat', 'liked your crash', 'is asking for a refund', 'has gone live', 'reported you', 'is typing…', 'needs an update', 'cannot find the road', 'started a union', 'knows what you did', 'ran out of storage', 'is on a break', 'sent a voice note'], YES = ['OK', 'Sure', 'Why', 'Allow', 'Sorry', 'Block', 'Nice', 'Help', 'Same', 'Pay'];
const NOTES = ['Group chat: 246 unread', 'Attendance: 74.9%', 'Gym: we miss you', 'Someone is behind you', 'Unknown number: nice ship', 'Your screen time is up 400%', 'Compiler: 1 error, 999 warnings', 'Reminder: sleep', 'Achievement: still here', 'Achievement: wasted potential', 'Tip: don’t die', 'Tip: ignore the last tip', 'Wind: sideways'];
const LINES = ['I can see your thumb', 'You should not have come here', 'Turn around', 'I was a rider once', 'Closer. Closer.', 'That was your last safe lap', 'I live under this road', 'Do you hear the engine? It is not yours', 'Left. No. Right. No.', 'I am the loading screen'];
const FAKES = [['You hit a wall.', '0', 'Just kidding. Keep going.'], ['Universe not responding', '…', 'Turning it off and on again.'], ['Game over', '-1', 'It isn’t. Drive!'], ['You won!', '1st', 'Out of one. Keep going.'], ['Buffering', '99%', 'Any second now.'], ['Do a flip', '!', 'Never mind.']];
const RAIN = ['🦆', '🍕', '👁️', '🐔', '🧦', '🪑', '🥔', '🗿', '🐸', '🧀', '📎', '🦀', '🍌', '👻', '🐐'];
const ADJ = ['Soggy', 'Illegal', 'Haunted', 'Discount', 'Left-handed', 'Emotional', 'Spicy', 'Ancient', 'Unpaid', 'Suspicious', 'Wobbly', 'Premium', 'Cursed', 'Budget', 'Feral', 'Quantum'], NOUN = ['physics', 'Tuesday', 'gravity', 'homework', 'traffic', 'weather', 'goose', 'geometry', 'meeting', 'hallway', 'soup', 'motorway', 'nightmare', 'elevator', 'wedding', 'dentist'];

export function director(api) {
  const { G, save, toast, flash, sfx, mine, fx, fy } = api; let live = [], next = G.b + 5, last = [], pop = G.b + 8, note = G.b + 4, scare = G.b + 18, look = G.b + 12, own = [], t0 = G.b;
  const set = (o, k, v, off) => [() => { o[k] = v; }, () => { o[k] = off; }], ev = (n, d, g, on, off, beat) => ({ n, d, g, on: on || (() => {}), off: off || (() => {}), beat }), mod = (n, d, g, ...a) => ev(n, d, g, ...set(...a));
  const EV = [ // name, beats, group (only one of a group at a time), start, stop, each beat
    mod('Upside down', 12, 'roll', G, 'roll', Math.PI, 0), mod('Sideways', 10, 'roll', G, 'roll', Math.PI / 2 * (rnd() < .5 ? .8 : -.8), 0), mod('Left is right', 8, 'steer', G, 'rev', 1, 0),
    mod('Ice road', 10, 'steer', G, 'steerK', .22, 1), mod('Too much coffee', 10, 'steer', G, 'steerK', 3, 1),
    mod('Tiny mode', 14, 'size', G, 'size', .45, 1), mod('Absolute unit', 8, 'size', G, 'size', 1.6, 1), ev('Breathing', 12, 'size', () => {}, () => { G.size = 1; }, b => { G.size = b % 4 < 2 ? .55 : 1.4; }),
    mod('1987', 14, 'look', fx, 'x', 1, 0), mod('Negative', 10, 'look', fx, 'y', 1, 0), mod('Mirror world', 10, 'look', fx, 'w', 1, 0), mod('Lights out', 10, 'look', fy, 'x', 1, 0), mod('Disco', 14, 'look', fy, 'y', 1, 0), mod('Bad tape', 12, 'look', fy, 'w', 1, 0),
    mod('The road is drunk', 12, 'warp', fx, 'z', 1, 0), mod('Fish eye', 12, 'warp', fy, 'z', 1, 0), mod('Inside out', 9, 'warp', fy, 'z', -.55, 0),
    mod('Too fast', 12, 'speed', G, 'surge', 34, 0), mod('Slow motion', 8, 'speed', G, 'surge', -70, 0), ev('Traffic lights', 12, 'speed', () => {}, () => { G.surge = 0; }, b => { G.surge = b % 4 < 2 ? 40 : -60; }),
    mod('Cinematic', 7, 'fps', G, 'fps', 9, 0), mod('Speed bumps', 10, 'bob', G, 'bob', 1, 0), mod('Wrong sounds', 14, 'snd', G, 'wrong', 1, 0), ev('Silence', 5, 'snd', () => { G.hush = 1; }, () => { G.hush = 0; sfx('horn', .9); }),
    ev('It’s watching you', 16, 'eye', () => { G.eye = 1; sfx('whisper', .8); }, () => { G.eye = 0; }), mod('The walls like you', 12, 'wall', G, 'homing', 1.1, 0), mod('The walls are shy', 12, 'wall', G, 'homing', -1.6, 0),
    ev('Boulders', 8, 'rain', 0, 0, b => { if (b % 2 === 0) mine({ ball: 1, w: 3.4, h: 3.4, z: 3, x: R(-5.5, 5.5), r: 190, v: .35 }); }), ev('Meteor shower', 9, 'rain', 0, 0, () => mine({ x: R(-6, 6), r: 150, up: 22, v: .4 })),
    ev('One lane is closed', 8, 'rain', () => { G.shut = -5.8 + (rnd() * 5 | 0) * 2.9; }, 0, () => { mine({ x: G.shut, r: 170 }); mine({ x: G.shut, r: 181 }); }), ev('Free light', 10, 'coin', 0, 0, b => api.rain(b)), ev('Family reunion', 14, 'crowd', () => api.crowd()),
    ev('Surprise Warden', 2, 'boss', () => api.boss()), ev('Free black hole', 2, 'gift', () => { G.orbs = 999; G.cold = 0; }), ev('All you can cut', 12, 'gift', 0, 0, () => { G.cuts = 3; G.lock = 0; }), ev('The walls went home', 8, 'gift', () => { for (const o of G.haz) o.up = 0, o.leave = 1; }),
    ev('Identity crisis', 14, 'ship', 0, () => api.wear(save.ship), b => { if (b % 2 === 0) api.wear(rnd() * 5 | 0); }), ev('Emoji weather', 9, 'ui', 0, 0, () => { for (let i = 0; i < 3; i++) drip(); }), ev('Pop-up season', 9, 'ui', 0, 0, b => { if (b % 2) popup(); }),
    ev('Credits', 12, 'ui', () => credits()), ev(pick(['Game over?', 'Wait what', 'Oops']), 3, 'fake', () => fake()), ev('Pop quiz', 3, 'quiz', () => quiz()), ev('An advert', 6, 'ad', () => advert()),
  ];
  // one odd thing by key, used by each zone's own quirks and by the daily's twists
  const KEYS = { retro: [fx, 'x', 0], neg: [fx, 'y', 0], drunk: [fx, 'z', 0], mirror: [fx, 'w', 0], dark: [fy, 'x', 0], disco: [fy, 'y', 0], fish: [fy, 'z', 0], roll: [G, 'roll', 0], rev: [G, 'rev', 0], steerK: [G, 'steerK', 1], size: [G, 'size', 1], surge: [G, 'surge', 0], homing: [G, 'homing', 0], bob: [G, 'bob', 0] };
  const BEATS = { hail: () => mine({ x: R(-6, 6), r: 150, up: 22, v: .4 }), boulders: b => { if (b % 3 === 0) mine({ ball: 1, w: 3.4, h: 3.4, z: 3, x: R(-5.5, 5.5), r: 190, v: .35 }); }, light: b => { if (b % 2) api.rain(b); }, free: () => { G.cuts = 3; G.lock = 0; } };
  const quirk = ([n, d, k, v]) => KEYS[k] ? mod(n, d, k, KEYS[k][0], KEYS[k][1], v, KEYS[k][2]) : k === 'crowd' ? ev(n, d, k, () => api.crowd()) : ev(n, d, k, 0, 0, BEATS[k]);
  // a rule nobody wrote: random numbers, random name
  function law() {
    const a = pick(ADJ), n = pick(NOUN), roll = R(-.9, .9), size = R(.5, 1.4), sp = R(-45, 32), w = R(0, .7), z = R(-.4, .8), h = rnd() < .4 ? 1 : 0, bob = rnd() < .3 ? .7 : 0;
    return ev(a + ' ' + n, 8 + (rnd() * 8 | 0), 'law', () => { G.roll = roll; G.size = size; G.surge = sp; fx.z = w; fy.z = z; fy.y = h; G.bob = bob; }, () => { G.roll = G.surge = G.bob = 0; G.size = 1; fx.z = fy.z = fy.y = 0; });
  }
  const LAWS = ['roll', 'size', 'speed', 'warp', 'look', 'bob'];
  function box(cls) { const d = document.createElement('div'); d.className = cls; $('mess').append(d); own.push(d); return d; }
  const drop = d => { d.remove(); own = own.filter(o => o !== d); }, el = (p, tag, text) => { const e = document.createElement(tag); e.textContent = text; p.append(e); return e; };
  function popup(def, stay = 6500) {
    if (own.filter(o => o.className === 'pop').length > 3) return; const [h, t, bs] = def || (rnd() < .45 ? [pick(WHO) + ' ' + pick(DID), '', [[pick(YES), pick(['', '', 'light', 'gamble', 'event'])], [pick(YES), '']]] : pick(POPS)), d = box('pop');
    el(d, 'b', h); const x = el(d, 'button', '×'); x.setAttribute('aria-label', 'Close'); x.className = 'x'; x.onclick = () => drop(d); if (t) el(d, 'p', t); const r = el(d, 'div', '');
    for (const [n, act] of bs) el(r, 'button', n).onclick = () => { drop(d); react(act); };
    d.style.left = 4 + rnd() * 26 + '%'; d.style.top = 17 + rnd() * 26 + '%'; d.style.rotate = rnd() * 8 - 4 + 'deg'; sfx('ding', .5); setTimeout(() => drop(d), stay); return d;
  }
  function quiz() { const a = 2 + (rnd() * 11 | 0), b = 2 + (rnd() * 9 | 0), ok = a * b, wrong = ok + pick([-3, -2, -1, 1, 2, 10]), two = [[String(ok), 'light'], [String(wrong), 'mines']]; if (rnd() < .5) two.reverse(); popup(['Pop quiz', `${a} × ${b}?`, two]); }
  function advert() { const d = popup(['Advert', pick(['Tired of roads? Try falling.', 'Life insurance. Not available to you.', 'Walls: now 20% closer.', 'Learn to steer in just 40 years.']), [['Skip in 3', '']]], 5200); if (!d) return; const b = d.querySelector('div button'); b.disabled = true; let n = 3; const k = setInterval(() => { b.textContent = --n > 0 ? 'Skip in ' + n : 'Skip'; if (n <= 0) { b.disabled = false; clearInterval(k); } }, 900); }
  function credits() { const d = box('credits'), jobs = ['Directed by', 'Walls by', 'Bad ideas', 'Stunt thumb', 'Catering', 'Legal threats', 'Goose wrangler', 'Black hole lighting', 'Lost property', 'Sound of doors']; for (let i = 0; i < 10; i++) { el(d, 'small', jobs[i]); el(d, 'b', pick([...WHO.slice(1), 'You', 'Nobody', 'You again'])); } setTimeout(() => drop(d), 7000); }
  function drip() { const d = box('drip'); d.textContent = pick(RAIN); d.style.left = rnd() * 92 + '%'; d.style.fontSize = R(26, 92) + 'px'; d.style.animationDuration = R(1.4, 3.2) + 's'; d.style.setProperty('--r', R(-500, 500) + 'deg'); setTimeout(() => drop(d), 3200); }
  function react(act) {
    if (act === 'gamble') act = rnd() < .5 ? 'light' : 'mines';
    if (act === 'light') { G.lights += 15; toast('+15 light'); sfx('full', .4); }
    if (act === 'mines') { toast('It was a trap'); sfx('laugh', .9); for (let i = 0; i < 4; i++) mine({ x: R(-6, 6), r: 130 + i * 24, up: 8, v: .3 }); }
    if (act === 'event') start(rnd() < .5 ? law() : pick(EV)); if (act === 'popup') { popup(); popup(); }
    if (act === 'rick') { api.pause(); open('https://www.youtube.com/watch?v=dQw4w9WgXcQ', '_blank', 'noopener'); }
  }
  function fake(def) { const [h, s, t] = def || pick(FAKES), d = box('fake'); d.style.background = pick(['#0b2bd8', '#b0101c', '#0c0c0c', '#0a6b3d']); el(d, 'h2', h); el(d, 'strong', s); el(d, 'p', t); G.inv = Math.max(G.inv, 2.4); sfx('glitch', .8); setTimeout(() => drop(d), 1300); }
  function speak() { try { const s = window.speechSynthesis; if (!s || save.mute || !s.getVoices().length) return false; const u = new SpeechSynthesisUtterance(pick(LINES)); u.lang = 'en'; u.pitch = pick([0, 0, .1, 2]); u.rate = R(.45, .8); s.cancel(); s.speak(u); return true; } catch (e) { return false; } }
  function jump() { const c = face(), d = box('jump'); d.append(c); G.inv = Math.max(G.inv, 2); sfx(pick(['scream', 'shriek']), 1); G.shake = 1.6; api.buzz([200, 40, 200]); setTimeout(() => drop(d), 720); }
  function halt(e) { e.off(); live = live.filter(o => o !== e); }
  function start(e, quietly) { for (const o of live.slice()) if (o.g === e.g || e.g === 'law' && LAWS.includes(o.g) || o.g === 'law' && LAWS.includes(e.g)) halt(o); e.end = G.b + e.d; live.push(e); last = [e.n, ...last].slice(0, 9); e.on(); if (!quietly) flash(e.n, 1.3); }
  function pre(b) { // the 5% stage: one small taste of each thing, with an explanation
    const k = b - G.preAt, bar = $('pre'); bar.hidden = false; bar.firstElementChild.textContent = 'Loading the last stage: ' + Math.min(5, 1 + (k / 6 | 0)) + '%'; bar.lastElementChild.style.setProperty('--f', Math.min(5, 1 + k / 6) + '%');
    if (k === 1) flash('5% stage', 1.8);
    if (k === 5) popup(['This is a pop-up', 'Close it, or ignore it. Some help you. Some lie.', [['Got it', 'light']]]);
    if (k === 13) { start(ev('Upside down', 6, 'roll', ...set(G, 'roll', Math.PI, 0))); toast('Steering still matches the screen'); }
    if (k === 21) { G.eye = 1; sfx('whisper', .9); toast('It knows you’re here'); }
    if (k === 25) fake(['Game over?', '5%', 'Fake screens can’t hurt you.']);
    if (k === 29) { G.eye = 0; flash('That was 5%', 2); sfx('laugh', 1); }
    if (k >= 34) { bar.hidden = true; G.pre = 0; save.pre = 1; api.begin(); t0 = b; next = b + 2; pop = b + 5; note = b + 4; scare = b + 16; flash('Anything', 1.6); }
  }
  return {
    EV, law, start, quirk, run(b) { for (const e of live.slice()) { if (e.beat) e.beat(b); if (b >= e.end) halt(e); } }, popup, jump, fake, speak, quiz, credits, get live() { return live; },
    beat(b) {
      if (G.pre) return pre(b);
      for (const e of live.slice()) { if (e.beat) e.beat(b); if (b >= e.end) halt(e); }
      if (b >= next) { const depth = (b - t0) / 60; // deeper runs stack more events, closer together
        const n = 1 + (depth > .5 && rnd() < .15 + depth * .16) + (depth > 2 && rnd() < .35); for (let i = 0; i < n; i++) start(rnd() < .3 ? law() : pick(EV.filter(e => !last.includes(e.n))), i > 0); if (n > 1) toast('Plus: ' + live[live.length - 1].n); sfx(pick(['glitch', 'horn', 'laugh', 'ding', 'whisper', 'full']), .5); next = b + Math.max(4, 11 - depth * 1.4) + (rnd() * 6 | 0); }
      if (b >= look) { look = b + 4 * (1 + (rnd() * 4 | 0)); if (rnd() < .75) G.look = rnd() * 11 | 0; if (rnd() < .55) G.trk = 1 + (rnd() * 13 | 0); }
      if (b >= pop) { pop = b + 7 + (rnd() * 9 | 0); popup(); } if (b >= note) { note = b + 8 + (rnd() * 10 | 0); toast(rnd() < .5 ? pick(NOTES) : pick(WHO) + ' ' + pick(DID)); }
      if (b >= scare) { scare = b + 18 + (rnd() * 24 | 0); const k = rnd(); if (k < .4 && save.scare) jump(); else if (k < .72 && speak()) sfx('whisper', .5); else sfx(pick(['roar', 'roar2', 'laugh', 'shriek']), .95); }
    },
    stop() { live.slice().forEach(halt); G.eye = 0; own.slice().forEach(drop); $('pre').hidden = true; try { window.speechSynthesis?.cancel(); } catch (e) {} },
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
