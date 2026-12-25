// A very small WebGL2 layer: just the pieces this game draws with, and nothing else.
export const FrontSide = 0, BackSide = 1, DoubleSide = 2, AdditiveBlending = 2;
class Vec { constructor(x = 0, y = 0, z = 0, w = 0) { this.x = x; this.y = y; this.z = z; this.w = w; } set(x, y = 0, z = 0, w = 0) { this.x = x; this.y = y; this.z = z; this.w = w; return this; } setScalar(s) { return this.set(s, s, s); } }
export { Vec as Vector2, Vec as Vector3, Vec as Vector4 };
const ident = () => { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; };
export function mul(o, a, b) { const r = mul.t; for (let c = 0; c < 16; c += 4) for (let i = 0; i < 4; i++) r[c + i] = a[i] * b[c] + a[4 + i] * b[c + 1] + a[8 + i] * b[c + 2] + a[12 + i] * b[c + 3]; o.set(r); return o; } mul.t = new Float32Array(16);
export function trs(m, o, x, y, z, rx, ry, rz, sx, sy, sz) {
  if (rx || ry || rz) { const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
    m[o] = c * e * sx; m[o + 1] = (a * f + b * e * d) * sx; m[o + 2] = (b * f - a * e * d) * sx; m[o + 4] = -c * f * sy; m[o + 5] = (a * e - b * f * d) * sy; m[o + 6] = (b * e + a * f * d) * sy; m[o + 8] = d * sz; m[o + 9] = -b * c * sz; m[o + 10] = a * c * sz;
  } else { m[o] = sx; m[o + 5] = sy; m[o + 10] = sz; m[o + 1] = m[o + 2] = m[o + 4] = m[o + 6] = m[o + 8] = m[o + 9] = 0; }
  m[o + 3] = m[o + 7] = m[o + 11] = 0; m[o + 12] = x; m[o + 13] = y; m[o + 14] = z; m[o + 15] = 1;
}
export class Attr { constructor(array, size, inst = 0) { this.array = array; this.size = size; this.inst = inst; this.dirty = true; this.dyn = false; this.count = array.length / size; } setXYZ(i, x, y, z) { const a = this.array; a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z; } }
export class Geo {
  constructor(pos, idx, nor) { this.a = {}; if (pos) this.a.position = new Attr(new Float32Array(pos), 3); if (nor) this.a.normal = new Attr(new Float32Array(nor), 3); this.index = idx ? new Uint16Array(idx) : null; this.n = 0; }
  move(x, y, z) { const p = this.a.position.array; for (let i = 0; i < p.length; i += 3) { p[i] += x; p[i + 1] += y; p[i + 2] += z; } return this; }
  flat() { const p = this.a.position.array, n = new Float32Array(p.length); for (let i = 0; i < p.length; i += 9) { const ax = p[i + 3] - p[i], ay = p[i + 4] - p[i + 1], az = p[i + 5] - p[i + 2], bx = p[i + 6] - p[i], by = p[i + 7] - p[i + 1], bz = p[i + 8] - p[i + 2]; let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const l = Math.hypot(x, y, z) || 1; for (let k = 0; k < 9; k += 3) { n[i + k] = x / l; n[i + k + 1] = y / l; n[i + k + 2] = z / l; } } this.a.normal = new Attr(n, 3); return this; }
}
export function box(w = 1, h = 1, d = 1) { const P = [], N = [], I = []; for (let ax = 0; ax < 3; ax++) for (const s of [1, -1]) { const o = P.length / 3, u = (ax + 1) % 3, v = (ax + 2) % 3; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = [0, 0, 0], n = [0, 0, 0]; p[ax] = s / 2; p[u] = a * s / 2; p[v] = b / 2; n[ax] = s; P.push(p[0] * w, p[1] * h, p[2] * d); N.push(...n); } I.push(o, o + 1, o + 2, o, o + 2, o + 3); } return new Geo(P, I, N); }
export const plane = (w, h) => new Geo([-w / 2, -h / 2, 0, w / 2, -h / 2, 0, w / 2, h / 2, 0, -w / 2, h / 2, 0], [0, 1, 2, 0, 2, 3]);
export const floor = (w, l) => new Geo([-w / 2, 0, l / 2, w / 2, 0, l / 2, w / 2, 0, -l / 2, -w / 2, 0, -l / 2], [0, 1, 2, 0, 2, 3]);
const solid = (v, f) => new Geo(f.flatMap(i => { const l = Math.hypot(...v[i]); return v[i].map(c => c / l); })).flat();
const g5 = (1 + Math.sqrt(5)) / 2;
export const octa = () => solid([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], [0, 2, 4, 0, 4, 3, 0, 3, 5, 0, 5, 2, 1, 2, 5, 1, 5, 3, 1, 3, 4, 1, 4, 2]);
export const icosa = () => solid([[-1, g5, 0], [1, g5, 0], [-1, -g5, 0], [1, -g5, 0], [0, -1, g5], [0, 1, g5], [0, -1, -g5], [0, 1, -g5], [g5, 0, -1], [g5, 0, 1], [-g5, 0, -1], [-g5, 0, 1]], [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1]);
export function cone(r) { const P = [], I = []; for (let j = 0; j < 7; j++) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832; P.push(Math.cos(a) * r, Math.sin(a) * r, j / 6); if (j < 6) { const o = j * 8 + i, q = j * 8 + (i + 1) % 8; I.push(o, q, o + 8, q, q + 8, o + 8); } } return new Geo(P, I); }

export class Material { constructor(vs, fs, uniforms, o = {}) { Object.assign(this, { vs, fs, uniforms, side: 0, transparent: false, blending: 1, depthTest: true, depthWrite: true, defs: '' }, o); } }
export class Mesh {
  constructor(geo, mat, max = 0) { this.geo = geo; this.mat = mat; this.position = new Vec(); this.rotation = new Vec(); this.scale = new Vec(1, 1, 1); this.order = 0; this.visible = true; this.world = ident(); this.auto = true; this.kids = []; this.max = max; this.count = 0;
    if (max) { this.im = new Attr(new Float32Array(max * 16), 16, 1); this.ic = new Attr(new Float32Array(max * 3), 3, 1); this.im.dyn = this.ic.dyn = true; } }
  update(p) { if (this.auto) { const o = this.position, r = this.rotation, s = this.scale; trs(this.world, 0, o.x, o.y, o.z, r.x, r.y, r.z, s.x, s.y, s.z); if (p) mul(this.world, p.world, this.world); } for (const k of this.kids) k.update(this); }
}
export class Camera {
  constructor(near, far) { this.near = near; this.far = far; this.fov = 60; this.aspect = 1; this.position = new Vec(); this.up = new Vec(0, 1, 0); this.proj = new Float32Array(16); this.view = ident(); this.inv = new Float32Array(16); }
  look(tx, ty, tz) { const e = this.position, n = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; }, c = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const z = n(e.x - tx, e.y - ty, e.z - tz), x = n(...c([this.up.x, this.up.y, this.up.z], z)), y = c(z, x), d = v => -(v[0] * e.x + v[1] * e.y + v[2] * e.z);
    this.view.set([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, d(x), d(y), d(z), 1]);
    const f = 1 / Math.tan(this.fov * Math.PI / 360), a = this.aspect, k = 1 / (this.near - this.far); this.proj.fill(0); this.proj[0] = f / a; this.proj[5] = f; this.proj[10] = (this.far + this.near) * k; this.proj[11] = -1; this.proj[14] = 2 * this.far * this.near * k;
    const sx = a / f, sy = 1 / f, i = this.inv; i.fill(0); for (let r = 0; r < 3; r++) { i[r] = x[r] * sx; i[4 + r] = y[r] * sy; i[8 + r] = -z[r]; } } // screen position to view direction
  project(x, y, z) { const v = this.view, p = this.proj, w = -(v[2] * x + v[6] * y + v[10] * z + v[14]); return [(v[0] * x + v[4] * y + v[8] * z + v[12]) * p[0] / w, (v[1] * x + v[5] * y + v[9] * z + v[13]) * p[5] / w]; }
}
const LOC = { position: 0, normal: 1, aA: 2, aB: 3, aC: 4, instanceMatrix: 5, instanceColor: 9 };
const HEAD = '#version 300 es\nprecision highp float;precision highp int;\n';
export class Renderer {
  constructor(canvas) {
    const g = this.g = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!g) throw new Error('no webgl2');
    const f32 = g.getExtension('EXT_color_buffer_float'), f16 = f32 || g.getExtension('EXT_color_buffer_half_float');
    this.fmt = f32 ? [g.R11F_G11F_B10F, g.RGB, g.HALF_FLOAT] : f16 ? [g.RGBA16F, g.RGBA, g.HALF_FLOAT] : [g.RGBA8, g.RGBA, g.UNSIGNED_BYTE]; this.st = {}; this.one = ident();
    canvas.addEventListener('webglcontextlost', e => e.preventDefault()); canvas.addEventListener('webglcontextrestored', () => location.reload());
  }
  target(w, h, main, samples) { const g = this.g, [a, b, c] = this.fmt, t = { w, h, main, tex: g.createTexture(), fb: g.createFramebuffer() };
    g.bindTexture(g.TEXTURE_2D, t.tex); g.texImage2D(g.TEXTURE_2D, 0, a, w, h, 0, b, c, null); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    g.bindFramebuffer(g.FRAMEBUFFER, t.fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t.tex, 0);
    if (main) { const n = Math.min(samples, g.getParameter(g.MAX_SAMPLES)); t.ms = g.createFramebuffer(); t.c = g.createRenderbuffer(); t.d = g.createRenderbuffer(); g.bindFramebuffer(g.FRAMEBUFFER, t.ms); g.bindRenderbuffer(g.RENDERBUFFER, t.c); g.renderbufferStorageMultisample(g.RENDERBUFFER, n, a, w, h); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.RENDERBUFFER, t.c); g.bindRenderbuffer(g.RENDERBUFFER, t.d); g.renderbufferStorageMultisample(g.RENDERBUFFER, n, g.DEPTH_COMPONENT24, w, h); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, t.d); }
    return t; }
  free(t) { const g = this.g; g.deleteTexture(t.tex); g.deleteFramebuffer(t.fb); if (t.ms) { g.deleteFramebuffer(t.ms); g.deleteRenderbuffer(t.c); g.deleteRenderbuffer(t.d); } }
  build(m) { if (m.b) return m.b; const g = this.g, p = g.createProgram(), inst = m.inst ? '#define USE_INSTANCING\n#define USE_INSTANCING_COLOR\nin mat4 instanceMatrix;in vec3 instanceColor;\n' : '';
    const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(p, o); return o; };
    const v = sh(g.VERTEX_SHADER, HEAD + '#define attribute in\n#define varying out\nuniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position;in vec3 normal;\n' + inst + m.defs + m.vs), f = sh(g.FRAGMENT_SHADER, HEAD + '#define varying in\n#define texture2D texture\n#define gl_FragColor oC\nout vec4 oC;\n' + m.defs + m.fs);
    for (const k in LOC) g.bindAttribLocation(p, LOC[k], k); g.linkProgram(p); return m.b = { p, v, f }; }
  prog(m) { if (m.p) return m.p; const g = this.g, { p, v, f } = this.build(m); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) + g.getShaderInfoLog(v) + g.getShaderInfoLog(f));
    const U = []; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const q = g.getActiveUniform(p, i), name = q.name.replace('[0]', ''); U.push({ name, type: q.type, size: q.size, loc: g.getUniformLocation(p, q.name), buf: q.size > 1 ? new Float32Array(q.size * 2) : null }); }
    return m.p = { p, U }; }
  uniforms(m, world, cam) { const g = this.g; let unit = 0; for (const u of m.p.U) { const n = u.name; if (n === 'modelMatrix') { g.uniformMatrix4fv(u.loc, false, world); continue; } if (n === 'viewMatrix') { g.uniformMatrix4fv(u.loc, false, cam.view); continue; } if (n === 'projectionMatrix') { g.uniformMatrix4fv(u.loc, false, cam.proj); continue; }
    const v = m.uniforms[n].value; if (u.buf) { v.forEach((q, i) => { u.buf[i * 2] = q.x; u.buf[i * 2 + 1] = q.y; }); g.uniform2fv(u.loc, u.buf); } else switch (u.type) { case g.FLOAT: g.uniform1f(u.loc, v); break; case g.FLOAT_VEC2: g.uniform2f(u.loc, v.x, v.y); break; case g.FLOAT_VEC3: g.uniform3f(u.loc, v.x, v.y, v.z); break; case g.FLOAT_VEC4: g.uniform4f(u.loc, v.x, v.y, v.z, v.w); break; case g.FLOAT_MAT4: g.uniformMatrix4fv(u.loc, false, v); break; case g.SAMPLER_2D: g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, v.tex); g.uniform1i(u.loc, unit++); } } }
  upload(a, n) { const g = this.g; if (!a.b) { a.b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, a.b); g.bufferData(g.ARRAY_BUFFER, a.array, a.dyn ? g.DYNAMIC_DRAW : g.STATIC_DRAW); } else if (a.dirty) { g.bindBuffer(g.ARRAY_BUFFER, a.b); g.bufferSubData(g.ARRAY_BUFFER, 0, a.array, 0, n ? n * a.size : 0); } a.dirty = false; }
  vao(o) { const g = this.g, G = o.geo; o.v = g.createVertexArray(); g.bindVertexArray(o.v); const at = { ...G.a }; if (o.im) { at.instanceMatrix = o.im; at.instanceColor = o.ic; }
    for (const k in at) { const a = at[k], l = LOC[k]; this.upload(a); g.bindBuffer(g.ARRAY_BUFFER, a.b); for (let c = 0; c < a.size; c += 4) { const i = l + c / 4; g.enableVertexAttribArray(i); g.vertexAttribPointer(i, Math.min(4, a.size - c), g.FLOAT, false, a.size > 4 ? a.size * 4 : 0, c * 4); g.vertexAttribDivisor(i, a.inst); } }
    if (G.index) { G.ib ||= g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, G.ib); g.bufferData(g.ELEMENT_ARRAY_BUFFER, G.index, g.STATIC_DRAW); } }
  state(m, flip) { const g = this.g, s = this.st, sw = (k, c, on) => { if (s[k] !== on) { s[k] = on; on ? g.enable(c) : g.disable(c); } }; sw('c', g.CULL_FACE, m.side !== 2); if (m.side !== 2) { const f = (m.side === 1) !== flip ? g.FRONT : g.BACK; if (s.f !== f) g.cullFace(s.f = f); } const ff = flip ? g.CW : g.CCW; if (m.side === 2 && s.ff !== ff) g.frontFace(s.ff = ff); else if (m.side !== 2 && s.ff !== g.CCW) g.frontFace(s.ff = g.CCW);
    sw('d', g.DEPTH_TEST, m.depthTest); if (s.w !== m.depthWrite) g.depthMask(s.w = m.depthWrite); sw('b', g.BLEND, m.transparent); if (m.transparent && s.bl !== m.blending) { s.bl = m.blending; g.blendFunc(g.SRC_ALPHA, m.blending === 2 ? g.ONE : g.ONE_MINUS_SRC_ALPHA); } }
  render(list, cam, t) { const g = this.g; g.bindFramebuffer(g.FRAMEBUFFER, t.ms); g.viewport(0, 0, t.w, t.h); g.depthFunc(g.LEQUAL); if (this.st.w !== true) g.depthMask(this.st.w = true); g.clear(g.DEPTH_BUFFER_BIT | g.COLOR_BUFFER_BIT);
    for (const o of list) { if (!o.visible || o.parent && !o.parent.visible || o.im && !o.count) continue; const m = o.mat; if (o.im) m.inst = 1; this.prog(m); if (!o.v) this.vao(o); else for (const k in o.geo.a) { const a = o.geo.a[k]; if (a.dirty) this.upload(a); } if (o.im) { this.upload(o.im, o.count); this.upload(o.ic, o.count); }
      this.state(m, o.world[0] * o.world[5] * o.world[10] < 0 && !!o.mirror); g.useProgram(m.p.p); this.uniforms(m, o.world, cam); g.bindVertexArray(o.v); const n = o.geo.index ? o.geo.index.length : o.geo.a.position.count, c = o.im ? o.count : o.geo.n;
      if (o.geo.index) c ? g.drawElementsInstanced(g.TRIANGLES, n, g.UNSIGNED_SHORT, 0, c) : g.drawElements(g.TRIANGLES, n, g.UNSIGNED_SHORT, 0); else c ? g.drawArraysInstanced(g.TRIANGLES, 0, n, c) : g.drawArrays(g.TRIANGLES, 0, n); }
    g.bindFramebuffer(g.READ_FRAMEBUFFER, t.ms); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, t.fb); g.blitFramebuffer(0, 0, t.w, t.h, 0, 0, t.w, t.h, g.COLOR_BUFFER_BIT, g.NEAREST); g.invalidateFramebuffer?.(g.READ_FRAMEBUFFER, [g.COLOR_ATTACHMENT0, g.DEPTH_ATTACHMENT]); }
  pass(m, dst, w, h) { const g = this.g; if (!this.tri) { this.tri = g.createVertexArray(); g.bindVertexArray(this.tri); const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); }
    g.bindFramebuffer(g.FRAMEBUFFER, dst ? dst.fb : null); g.viewport(0, 0, dst ? dst.w : w, dst ? dst.h : h); this.prog(m); this.state(m, false); g.useProgram(m.p.p); this.uniforms(m); g.bindVertexArray(this.tri); g.drawArrays(g.TRIANGLES, 0, 3); }
}
