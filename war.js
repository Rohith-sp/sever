// Slab War: same course, two riders. What you cut out of your road is dropped onto theirs. Best of three.
import { Line, makeCode, clean, LEN } from './net.js';
const $ = i => document.getElementById(i), WHY = { offline: 'Can’t reach the matchmaking service. Check your internet and try again.', taken: 'That code is already in use. Make a new room.', noroom: 'No room with that code. Check it, and make sure your friend’s screen is still open.', refused: 'They didn’t let you in.', noreply: 'No answer from the other player.', blocked: 'Your phones couldn’t reach each other. This Wi-Fi may block it. Try one phone’s hotspot.', expired: 'The room closed after 10 minutes.', left: 'The other player left.', lost: 'Connection lost.', junk: 'Closed the connection: the other side was sending bad data.' };

export function slabWar(api) {
  let line = null, host = false, wins = [0, 0], round = 0, G = null, th = null, off = 0, best = 1e9, startAt = 0, phase = 'home', mine = 0, theirs = 0, seq = 0, timer = 0, again = 0, hidAt = 0, count = 9, queue = [], lastIn = 0;
  const now = () => performance.now(), send = (k, m) => line?.send(k, m);
  const btn = (id, text, f) => { const b = $(id); b.hidden = !text; b.textContent = text || ''; b.onclick = () => { api.tap(); f(); }; };
  function face(title, text, code = '', a = '', fa = null, b = '', fb = null, input = false) { $('wh').textContent = title; $('wx').textContent = text; $('wc').textContent = code; $('wc').hidden = !code; $('wi').hidden = !input; btn('wa', a, fa); btn('wb', b, fb); api.show('war'); }
  const score = () => wins[host ? 0 : 1] + ' to ' + wins[host ? 1 : 0];

  function home(note, code = '') { end(); phase = 'home'; face('Slab War', note || 'Two players, same course. Every slab you cut lands on their road. Best of three rounds.', '', 'Create a room', create, 'Join with a code', () => join(code)); }
  function leave() { send('bye'); const l = line; line = null; setTimeout(() => l?.close(), 60); end(); api.menu(); }
  function end() { clearInterval(timer); timer = 0; line?.close(); line = null; G = th = null; wins = [0, 0]; round = again = 0; queue = []; best = 1e9; }
  function fail(why) { const was = phase; line = null; home((WHY[why] || WHY.lost) + (was === 'play' || was === 'gap' ? ' The match is over.' : '')); api.stop(); }

  const on = {
    status(s) { if (s === 'wait') { phase = 'wait'; face('Your room', 'Tell your friend this code, or share the link. Keep this screen open.', $('wc').dataset.code, 'Share link', () => api.share($('wc').dataset.code), 'Cancel', leave); }
      if (s === 'ask') face('Knocking', 'Waiting for your friend to let you in.', '', '', null, 'Cancel', leave); if (s === 'link') face('Connecting', 'Linking the two devices directly.', '', '', null, 'Cancel', leave); },
    knock(yes, no) { api.buzz([60, 60, 60]); api.ding(); face('Someone wants to join', 'Only let them in if your friend is joining right now.', '', 'Let them in', () => { face('Connecting', 'Linking the two devices directly.', '', '', null, 'Cancel', leave); yes(); }, 'No', () => { no(); on.status('wait'); }); },
    open() { phase = 'lobby'; send('hello', { ship: api.ship() }); lastIn = now(); let n = 0; timer = setInterval(() => { if (n++ % 15 === 0 || n < 12) send('ping', { t: now() }); if (phase === 'play' && now() - lastIn > 9000) fail('lost'); }, 66); face('Connected', 'Get ready. You both start with 3 hull and 3 cuts.', '', '', null, 'Leave', leave); if (host) setTimeout(() => line && begin(), 1600); },
    closed(why) { if (line) fail(why); },
    message(m) {
      lastIn = now(); switch (m.t) {
        case 'ping': send('pong', { t: m.v, now: now() }); break;
        case 'pong': { const r = now() - m.v; if (r >= 0 && r < best) { best = r; off = m.now + r / 2 - now(); } break; } // the fastest round trip gives the truest clock
        case 'hello': if (m.v !== 1) { alertVersion(); } break;
        case 'bye': fail('left'); break;
        case 'start': if (!host && (phase === 'lobby' || phase === 'gap' || phase === 'done')) { const at = m.at - off; play(m.seed, at - now() > 0 && at - now() < 9000 ? at : now() + 3200, m.round); } break;
        case 'state': if (th && phase === 'play') { const d = (m.seq - th.seq) & 65535; if (d && d < 32768) { th.seq = m.seq; th.hull = Math.min(m.hull, 3); th.beat = m.beat; th.t.push(now()); th.x.push(m.x); if (th.t.length > 60) { th.t.shift(); th.x.shift(); } } } break;
        case 'slab': if (phase === 'play' && queue.length < 3 && (m.walls.length || m.gap)) queue.push(m); break;
        case 'dead': if (phase === 'play' && !theirs) { theirs = Math.max(.01, m.beat); th.hull = 0; settle(); } break;
        case 'result': if (!host && m.round === round) result(m.win); break;
        case 'again': again |= 2; more(); break;
      } },
  };
  const alertVersion = () => fail('lost');
  function open(role, code) { line?.close(); host = role; line = new Line(on); const l = line; $('wc').dataset.code = code; face(host ? 'Making a room' : 'Looking for the room', 'One moment.', '', '', null, 'Cancel', leave); l[host ? 'host' : 'join'](code).catch(e => { if (l === line) { l.close(); fail(e.message === 'taken' ? 'taken' : 'offline'); } }); }
  const create = () => open(true, makeCode());
  function join(code = '') { phase = 'join'; face('Join a room', 'Type the 6 characters from your friend’s screen.', '', 'Join', () => { const c = clean($('wi').value); if (c.length === LEN) open(false, c); else $('wx').textContent = 'The code has 6 characters.'; }, 'Back', () => home(), true); $('wi').value = clean(code); if (!code) $('wi').focus(); }

  function begin() { round++; const seed = crypto.getRandomValues(new Uint32Array(1))[0] || 1, at = now() + 3800; send('start', { seed, at, round }); play(seed, at, round); }
  function play(seed, at, r) {
    round = r; phase = 'play'; startAt = at; mine = theirs = 0; count = 9; queue = []; again = 0; seq = 0; th = { seq: 65535, hull: 3, beat: 0, t: [], x: [] }; lastIn = now();
    const ghost = { war: 1, soft: 1, i: 0, born: -5, at: o => { const T = th.t, X = th.x, n = T.length; if (!n) return 0; const q = now() - 120 - o; for (let i = n - 1; i > 0; i--) if (T[i - 1] <= q) { const k = Math.min(1.4, (q - T[i - 1]) / Math.max(1, T[i] - T[i - 1])); return X[i - 1] + (X[i] - X[i - 1]) * k; } return X[0]; } };
    G = api.play(seed, ghost, war);
  }
  function settle() { if (host) setTimeout(() => { if (phase !== 'play') return; const a = mine || Infinity, b = theirs || Infinity, w = a === b ? 0 : a > b ? 1 : 2; send('result', { win: w, round }); result(w); }, 700); }
  function result(w) { // 0 draw, 1 host, 2 guest
    if (phase !== 'play') return; const me = w === (host ? 1 : 2); if (w) wins[w - 1]++; const over = Math.max(...wins) >= 2; phase = over ? 'done' : 'gap'; if (G) { G.inv = 99; G.hit = 0; } again = 0; api.verdict(w ? me : null, over);
    if (over) setTimeout(() => { if (phase === 'done') { api.stop(); face(me ? 'You won the war' : 'You lost the war', (me ? '+60 light. ' : '+20 light. ') + 'Rounds: ' + score() + '.', '', 'Rematch', () => { send('again'); again |= 1; face('Rematch?', 'Waiting for the other player.', '', '', null, 'Leave', leave); more(); }, 'Leave', leave); } }, 2600);
    else if (host) setTimeout(() => { if (phase === 'gap' && line) begin(); }, 2400);
  }
  function more() { if (again === 3 && phase === 'done') { wins = [0, 0]; round = 0; phase = 'lobby'; if (host) setTimeout(() => line && begin(), 500); } }

  const war = {
    // called every frame before the simulation; true while the countdown holds the start line
    hold() { const s = (startAt - now()) / 1000; if (s <= 0) return false; const n = Math.ceil(s); if (n < count && n < 4) { count = n; api.flash(String(n), .8); api.tap(); } return true; },
    tick(g) { if (phase !== 'play') return; const t = now(); if (t - (war.sent || 0) > 62) { war.sent = t; send('state', { seq: ++seq, x: g.x, hull: g.hull, beat: g.b }); } if (queue.length && !g.dead && g.b - (g.slabAt ?? -9) > 6 && api.drop(queue[0])) { queue.shift(); g.slabAt = g.b; } },
    cut(walls, gap) { if (phase === 'play' && (walls.length || gap)) { send('slab', { walls, gap }); return true; } },
    hole() { const n = queue.length; for (const s of queue) send('slab', s); queue = []; return n; }, // incoming slabs bounce straight back
    dead(g) { if (phase !== 'play' || mine) return; mine = Math.max(.01, g.b); send('dead', { beat: mine }); settle(); },
    label: () => 'Rival ' + score().replace(' to ', '–'), hull: () => th ? th.hull : 0,
    ask() { if (confirming) { confirming = 0; leave(); } else { confirming = 1; api.flash('Tap again\nto leave', 1.6); setTimeout(() => { confirming = 0; }, 1700); } },
    hidden(h) { if (h) hidAt = now(); else if (hidAt) { const away = now() - hidAt; hidAt = 0; if (phase === 'play' && now() > startAt && away > 1500) api.away(); } }, // no hiding in another tab to stay alive
  };
  let confirming = 0;
  return { home, join, leave, get active() { return !!line; } };
}
