// Two browsers, one encrypted line. A public PeerJS server only introduces them, and it can't read what it carries:
// the offer and answer are sealed with a key made from the room code, which never leaves the players' devices.
const ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', HUB = 'wss://0.peerjs.com/peerjs?key=peerjs&version=1.5.5';
const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }, { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }];
const enc = new TextEncoder(), dec = new TextDecoder(), sub = crypto.subtle, hex = b => Array.from(b, v => v.toString(16).padStart(2, '0')).join('');
const b64 = b => btoa(String.fromCharCode(...b)), un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export const LEN = 6, clean = s => String(s).toUpperCase().split('').filter(c => ABC.includes(c)).join('').slice(0, LEN);
export function makeCode() { let s = ''; while (s.length < LEN) { const v = crypto.getRandomValues(new Uint8Array(1))[0]; if (v < 248) s += ABC[v % 31]; } return s; } // 248 = 31 x 8, so every letter is equally likely
async function secrets(code) { // slow on purpose: guessing codes offline costs real time
  const base = await sub.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']), bits = new Uint8Array(await sub.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('sever/slab-war/1'), iterations: 250000 }, base, 384));
  return { room: 'sever' + hex(bits.slice(0, 16)), key: await sub.importKey('raw', bits.slice(16), 'AES-GCM', false, ['encrypt', 'decrypt']) };
}
async function seal(key, tag, obj) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await sub.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(tag) }, key, enc.encode(JSON.stringify(obj)))), o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); return b64(o); }
async function unseal(key, tag, s) { try { if (typeof s !== 'string' || s.length > 24000) return null; const b = un64(s); return JSON.parse(dec.decode(await sub.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12), additionalData: enc.encode(tag) }, key, b.slice(12)))); } catch (e) { return null; } }
const goodSdp = d => d && typeof d.sdp === 'string' && d.sdp.length < 14000 && d.sdp.startsWith('v=0');

// each message: exact size, exact ranges, or it's thrown away
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, view = n => new DataView(new ArrayBuffer(n));
export const pack = {
  state(m) { const d = view(9); d.setUint8(0, 1); d.setUint16(1, m.seq & 65535); d.setInt8(3, Math.round(clamp(m.x, -7, 7) * 18)); d.setUint8(4, clamp(m.hull, 0, 9)); d.setUint32(5, Math.round(m.beat * 16)); return d.buffer; },
  hello(m) { const d = view(3); d.setUint8(0, 2); d.setUint8(1, 1); d.setUint8(2, m.ship); return d.buffer; },
  start(m) { const d = view(14); d.setUint8(0, 4); d.setUint32(1, m.seed); d.setFloat64(5, m.at); d.setUint8(13, m.round); return d.buffer; },
  ping(m) { const d = view(9); d.setUint8(0, 5); d.setFloat64(1, m.t); return d.buffer; },
  pong(m) { const d = view(17); d.setUint8(0, 6); d.setFloat64(1, m.t); d.setFloat64(9, m.now); return d.buffer; },
  slab(m) { const w = m.walls.slice(0, 24), g = m.gap, d = view(4 + w.length * 5); d.setUint8(0, 7); d.setUint8(1, w.length); d.setUint8(2, g ? Math.round(g.off * 32) : 255); d.setUint8(3, g ? Math.round(g.len * 32) : 0); w.forEach((o, i) => { const p = 4 + i * 5; d.setUint8(p, clamp(Math.round(o.off * 32), 0, 127)); d.setInt8(p + 1, Math.round(clamp(o.x, -6.5, 6.5) * 18)); d.setUint8(p + 2, o.kind); d.setUint8(p + 3, Math.round(o.w * 20)); d.setUint8(p + 4, Math.round(o.h * 20)); }); return d.buffer; },
  dead(m) { const d = view(5); d.setUint8(0, 8); d.setUint32(1, Math.round(m.beat * 256)); return d.buffer; },
  result(m) { const d = view(3); d.setUint8(0, 9); d.setUint8(1, m.win); d.setUint8(2, m.round); return d.buffer; },
  again() { return Uint8Array.of(10).buffer; }, bye() { return Uint8Array.of(11).buffer; },
};
export function unpack(b) {
  if (!(b instanceof ArrayBuffer) || !b.byteLength || b.byteLength > 124) return null; const d = new DataView(b), t = d.getUint8(0), n = b.byteLength, is = k => n === k, fin = Number.isFinite;
  switch (t) {
    case 1: return is(9) ? { t: 'state', seq: d.getUint16(1), x: clamp(d.getInt8(3) / 18, -6.9, 6.9), hull: clamp(d.getUint8(4), 0, 9), beat: d.getUint32(5) / 16 } : null;
    case 2: return is(3) ? { t: 'hello', v: d.getUint8(1), ship: clamp(d.getUint8(2), 0, 4) } : null;
    case 4: { if (!is(14)) return null; const at = d.getFloat64(5), round = d.getUint8(13); return fin(at) && round > 0 && round < 100 ? { t: 'start', seed: d.getUint32(1) || 1, at, round } : null; }
    case 5: return is(9) && fin(d.getFloat64(1)) ? { t: 'ping', v: d.getFloat64(1) } : null;
    case 6: return is(17) && fin(d.getFloat64(1)) && fin(d.getFloat64(9)) ? { t: 'pong', v: d.getFloat64(1), now: d.getFloat64(9) } : null;
    case 7: { const c = n > 3 ? d.getUint8(1) : 99; if (c > 24 || !is(4 + c * 5)) return null; const go = d.getUint8(2), gl = d.getUint8(3) / 32, walls = [];
      for (let i = 0; i < c; i++) { const p = 4 + i * 5; walls.push({ off: clamp(d.getUint8(p) / 32, .3, 3.7), x: clamp(d.getInt8(p + 1) / 18, -6.5, 6.5), kind: d.getUint8(p + 2) % 3, w: clamp(d.getUint8(p + 3) / 20, 1.5, 3), h: clamp(d.getUint8(p + 4) / 20, 1.5, 7) }); }
      return { t: 'slab', walls, gap: go < 255 ? { off: clamp(go / 32, .5, 2.4), len: clamp(gl, .3, 1.5) } : null }; }
    case 8: return is(5) ? { t: 'dead', beat: d.getUint32(1) / 256 } : null;
    case 9: return is(3) && d.getUint8(1) < 3 ? { t: 'result', win: d.getUint8(1), round: d.getUint8(2) } : null;
    case 10: return is(1) ? { t: 'again' } : null; case 11: return is(1) ? { t: 'bye' } : null;
  } return null;
}

// on: open(), message(m), closed(why), knock(yes, no), status(text)
export class Line {
  constructor(on) { this.on = on; this.dead = false; this.up = false; this.timers = []; }
  later(ms, f) { const t = setTimeout(() => { if (!this.dead) f(); }, ms); this.timers.push(t); return t; }
  async hub(id) {
    const ws = this.ws = new WebSocket(`${HUB}&id=${id}&token=${hex(crypto.getRandomValues(new Uint8Array(8)))}`), beat = setInterval(() => ws.readyState === 1 && ws.send('{"type":"HEARTBEAT"}'), 5000); this.timers.push(beat);
    return new Promise((ok, no) => { const t = setTimeout(() => no(new Error('offline')), 12000); ws.onerror = () => { clearTimeout(t); no(new Error('offline')); }; ws.onclose = () => { clearInterval(beat); if (!this.up && !this.dead && ok.done) this.close('offline'); };
      ws.onmessage = e => { if (this.dead || typeof e.data !== 'string' || e.data.length > 30000) return; let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (!m || typeof m !== 'object') return;
        if (m.type === 'OPEN') { clearTimeout(t); ok.done = 1; ok(); } else if (m.type === 'ID-TAKEN') { clearTimeout(t); no(new Error('taken')); } else if (m.type === 'ERROR' || m.type === 'INVALID-KEY') { clearTimeout(t); no(new Error('offline')); } else if (typeof m.src === 'string' || m.type === 'EXPIRE') this.mail?.(m); }; });
  }
  post(type, dst, d) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify({ type, dst, payload: { d } })); }
  peer() {
    const pc = this.pc = new RTCPeerConnection({ iceServers: ICE }); this.fast = pc.createDataChannel('f', { negotiated: true, id: 0, ordered: false, maxRetransmits: 0 }); this.sure = pc.createDataChannel('r', { negotiated: true, id: 1 }); let n = 0;
    const lim = { f: [60, 60], r: [40, 25] }, last = { f: 0, r: 0 }; let junk = 0; // allowance, refill per second
    for (const [k, ch] of [['f', this.fast], ['r', this.sure]]) { ch.binaryType = 'arraybuffer'; ch.onopen = () => { if (++n === 2 && !this.dead) { this.up = true; this.ws?.close(1000, 'done'); this.on.open(); } }; ch.onclose = () => this.close('left');
      let have = lim[k][0]; ch.onmessage = e => { if (this.dead) return; const now = performance.now(); have = Math.min(lim[k][0], have + (now - (last[k] || now)) / 1000 * lim[k][1]); last[k] = now; const m = have >= 1 ? unpack(e.data) : null; have = Math.max(0, have - 1); if (m) this.on.message(m); else if (++junk > 300) this.close('junk'); }; }
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') this.close(this.up ? 'lost' : 'blocked'); }; return pc;
  }
  gathered() { const pc = this.pc; return new Promise(ok => { if (pc.iceGatheringState === 'complete') return ok(); const t = setTimeout(ok, 2200); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } }); }); }
  async host(code) {
    const k = await secrets(code); if (this.dead) return; await this.hub(k.room); this.on.status('wait'); let busy = false, tries = 0; this.later(600000, () => this.up || this.close('expired'));
    this.mail = async m => { if (m.type !== 'OFFER' || busy || this.up || ++tries > 40) return; busy = true; const o = await unseal(k.key, 'offer', m.payload?.d); if (!goodSdp(o) || typeof o.n !== 'string' || o.n.length !== 32) { busy = false; return; }
      this.on.knock(async () => { try { const pc = this.peer(); await pc.setRemoteDescription({ type: 'offer', sdp: o.sdp }); await pc.setLocalDescription(await pc.createAnswer()); await this.gathered(); this.post('ANSWER', m.src, await seal(k.key, 'answer' + o.n, { sdp: pc.localDescription.sdp })); this.later(20000, () => this.up || this.close('blocked')); } catch (e) { this.close('blocked'); } },
        async () => { this.post('ANSWER', m.src, await seal(k.key, 'answer' + o.n, { no: 1 })); busy = false; }); };
  }
  async join(code) {
    const k = await secrets(code); if (this.dead) return; await this.hub('sever' + hex(crypto.getRandomValues(new Uint8Array(16)))); const n = hex(crypto.getRandomValues(new Uint8Array(16))), pc = this.peer();
    this.mail = async m => { if (m.type === 'EXPIRE') return this.close('noroom'); if (m.type !== 'ANSWER' || pc.remoteDescription) return; const a = await unseal(k.key, 'answer' + n, m.payload?.d); if (!a) return; if (a.no) return this.close('refused'); if (goodSdp(a)) { this.on.status('link'); try { await pc.setRemoteDescription({ type: 'answer', sdp: a.sdp }); } catch (e) { return this.close('blocked'); } this.later(20000, () => this.up || this.close('blocked')); } };
    await pc.setLocalDescription(await pc.createOffer()); await this.gathered(); this.post('OFFER', k.room, await seal(k.key, 'offer', { sdp: pc.localDescription.sdp, n })); this.on.status('ask'); this.later(75000, () => pc.remoteDescription || this.close('noreply'));
  }
  send(kind, m) { const ch = kind === 'state' ? this.fast : this.sure; if (ch?.readyState === 'open' && ch.bufferedAmount < 20000) try { ch.send(pack[kind](m)); } catch (e) {} }
  close(why) { if (this.dead) return; this.dead = true; for (const t of this.timers) { clearTimeout(t); clearInterval(t); } try { this.ws?.close(1000, 'done'); } catch (e) {} const pc = this.pc; if (pc) setTimeout(() => pc.close(), 150); if (why) this.on.closed(why); }
}
