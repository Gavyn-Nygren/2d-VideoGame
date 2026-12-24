/* Pip & Bo - 12-2 Bobsled, the picture: the run in true perspective, from behind the sled.
     SV    (bobsled.js) works out where the run is on the screen
     BSG   the graphics card's part: the painted sheets (BSL, bobsled-land.js) are laid on the pipe, its rim, the snow, the
           cliffs and the cave, and what stands beside the run (BSD, bobsled-art.js) is put up in it, each at its own depth.
           Its picture is copied into the level's; the sled, its riders and what is nearer than they are, are drawn on top.
           Without WebGL2 the run is painted in plain tones instead (flat())
     SLD_LOOK  the air and the hour of each part
   Everything painted is asked for by name (sldSheet, sldArt), in pictures() all of it ahead of time. */
'use strict';

/* ---------- the air of each part ---------- */
// fog: what the distance fades to; ice, snow, rock: a tint over the painted sheets; warm: its lamps; look: the light pass
const SLD_LOOK = [
  { sky: [[0, '#50719a'], [0.2, '#a9a3a8'], [0.36, '#e6b48e'], [0.5, '#f3cf9e'], [1, '#ecd2ae']], o: { seed: 5 }, fog: '#e2bfa6', ice: '#fff3e6', snow: '#ffeedd', rock: '#f6e2d2', warm: '#ffb870', look: { day: 0.98, dayCol: '#fff0e2', sun: [700, 120], sunCol: '#ffcf96', soft: 0, rays: 0.14 } },
  { sky: [[0, '#16243f'], [0.2, '#34587a'], [0.4, '#7aa0ac'], [0.5, '#a3bcbc'], [1, '#93acb4']], o: { seed: 8 }, fog: '#6d8fa0', ice: '#d6e6f2', snow: '#cfdfee', rock: '#d0deea', warm: '#ffb45c', look: { day: 0.84, dayCol: '#d2e2f4', sun: [260, 70], sunCol: '#dfe8f4', soft: 0, rays: 0.04 } },
  { sky: [[0, '#1a3a52'], [1, '#1a3a52']], o: {}, fog: '#173a50', ice: '#ffffff', snow: '#cfe2ea', rock: '#d0deea', warm: '#8fe4e2', look: { day: 0.86, dayCol: '#dcf0f2', soft: 0, rays: 0 } },
  { sky: [[0, '#5f7f98'], [0.2, '#9fb4bc'], [0.38, '#d3d4c8'], [0.5, '#e2dcc8'], [1, '#c6cdc8']], o: { seed: 6 }, fog: '#b4c2c4', ice: '#f2f6f6', snow: '#f0f2f2', rock: '#eef0ee', warm: '#ffc27a', look: { day: 0.97, dayCol: '#f4f6f4', sun: [700, 90], sunCol: '#fff0d0', soft: 0, rays: 0.1 } },
  { sky: [[0, '#20294a'], [0.18, '#4c5578'], [0.36, '#9c8390'], [0.5, '#d8a184'], [1, '#c79c8c']], o: { seed: 9 }, fog: '#8f8596', ice: '#e8e6f0', snow: '#e4dfe8', rock: '#ddd8e4', warm: '#ffb968', look: { day: 0.88, dayCol: '#eae4f2', sun: [700, 110], sunCol: '#ffcfa0', soft: 0, rays: 0.06 } },
  { sky: [[0, '#101a34'], [0.2, '#24405e'], [0.4, '#4f7f8c'], [0.5, '#7fa5a4'], [1, '#6f949c']], o: { seed: 4 }, fog: '#4f7384', ice: '#eef2f4', snow: '#dde4ea', rock: '#d8dfe8', warm: '#ffe2ae', look: { day: 0.92, dayCol: '#e8eef4', sun: [240, 60], sunCol: '#eaf0f4', soft: 0, rays: 0.05 } },
];
const sldRgb = col => [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16) / 255);
for (const q of SLD_LOOK) for (const k of ['fog', 'ice', 'snow', 'rock', 'warm']) q['_' + k] = sldRgb(q[k]);
// how far the part at z has gone over into the next: [part, next, 0..1]. Nothing changes slowly at the ends of the tunnel: the mountain hides them
const sldLook = z => { const k = sldPart(z), n = SLD.parts[k + 1]; if (k === 1 || k === 2 || k === 5) return [k, k, 0]; return [k, Math.min(5, k + 1), clamp((z - n.z + 130) / 130, 0, 1)]; };
// one air for the whole picture, the one of the place where the sled is; only the inside of the tunnel keeps its own
const sldTint = (z, what) => { const c = SV.z + 7; if (sldTube(z)) return SLD_LOOK[2]['_' + what]; const [a, b, u] = sldPart(c) === 2 ? [3, 3, 0] : sldLook(c), A = SLD_LOOK[a]['_' + what], B = SLD_LOOK[b]['_' + what]; return u ? [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[2] + (B[2] - A[2]) * u] : A; };
const sldHex = v => '#' + v.map(q => Math.round(clamp(q, 0, 1) * 255).toString(16).padStart(2, '0')).join('');
// how thick the air is, d metres ahead
const sldFog = d => clamp((d - 26) / 250, 0, 1) * 0.86;

/* ---------- the painted things ---------- */
// the flat sheets: how wide and high, px of the painting to a metre, colour while a painter is still at it
const SLD_SHEETS = {
  ice0: [1020, 3200, 100, '#bcd2dc', (c, w, h) => BSL.ice(c, w, h, 0)], ice1: [1020, 3200, 100, '#bcd2dc', (c, w, h) => BSL.ice(c, w, h, 1)],
  rim0: [190, 1600, 100, '#eef0ec', (c, w, h) => BSL.rim(c, w, h, 0)], rim1: [190, 1600, 100, '#e0dcd4', (c, w, h) => BSL.rim(c, w, h, 1)], rim2: [190, 1600, 100, '#cfdfe6', (c, w, h) => BSL.rim(c, w, h, 2)], rim3: [190, 1600, 100, '#e8e8e4', (c, w, h) => BSL.rim(c, w, h, 3)],
  snow0: [1000, 1600, 50, '#ebeae6', (c, w, h) => BSL.snow(c, w, h, 0)], snow1: [1000, 1600, 50, '#e8e8e6', (c, w, h) => BSL.snow(c, w, h, 1)], snow2: [1000, 1600, 50, '#e2e1dd', (c, w, h) => BSL.snow(c, w, h, 2)],
  cave: [2010, 2048, 64, '#2f6078', (c, w, h) => BSL.cave(c, w, h)], cliff: [1600, 1360, 40, '#7d8a94', (c, w, h) => BSL.cliff(c, w, h)], boards: [1600, 120, 100, '#c9b9a0', (c, w, h) => BSL.boards(c, w, h)],
  wall1: [800, 560, 40, '#8f867e', (c, w, h) => BSL.wall(c, w, h)], floor0: [700, 1000, 40, '#2f5a6c', (c, w, h) => BSL.pit(c, w, h, 0)], floor1: [1120, 1200, 40, '#d6d4d0', (c, w, h) => BSL.pit(c, w, h, 1)],
};
// (as many px a metre as the sled is seen at, and never more than the painting has)
const sldSheet = name => { const [w, h, m, , paint] = SLD_SHEETS[name], sc = Math.max(1, Math.min(Pictures.finest, canvas.width / W)); return GAMES.pic('bs' + name, w, h, Math.min(1, 40 * sc / m, 2048 / Math.max(w, h) * 2) / sc, paint, true); };
// a thing that stands somewhere: its picture (px of the painting to a metre: m)
const SLD_ART = {};
const sldArt = key => { const q = SLD_ART[key]; const sp = artSprite('bs' + key, q[0], q[1], q[2], q[3], c => q[6](c), q[5]); sp.m = q[4]; sp.w0 = q[0]; sp.h0 = q[1]; sp.x0 = q[2]; sp.y0 = q[3]; return sp; };
const sldThings = (m, k, L) => { for (const [key, w, h, ox, oy, paint] of L) SLD_ART[key] = [w, h, ox, oy, m, k, paint]; };

/* ---------- the graphics card ---------- */
const BSG = {
  gl: null, cv: null, dead: false,
  start() {
    if (this.dead || this.gl) return !this.dead; const cv = document.createElement('canvas'); cv.width = 16; cv.height = 9; let gl = null; try { gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: canvas.width < 2400, depth: true, stencil: false }); } catch (e) { /* none */ }
    if (!gl || !gl.createProgram) { this.dead = true; return false; } /* (a painter, js/painter-worker.js, has none) */ cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (this.cv === cv) this.gl = this.cv = null; });
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('bobsled: ' + gl.getShaderInfoLog(s)); return s; }, p = gl.createProgram();
    // P: metres from the camera (right, down, ahead), or in flat mode px of the screen and the depth. T: where on the sheet. C: tint, lamp light. F: the air
    gl.attachShader(p, sh(gl.VERTEX_SHADER, `#version 300 es
      layout(location=0) in vec3 P; layout(location=1) in vec2 T; layout(location=2) in vec4 C; layout(location=3) in vec4 F; uniform vec4 V; uniform vec4 E; uniform float B; out vec2 t; out vec4 c, f;
      void main() { float d = P.z, x, y; if (E.w > 0.5) { x = (P.x / 480.0 - 1.0) * d; y = (1.0 - P.y / 270.0) * d; } else { x = (P.x * V.x + P.y * V.y) * E.x / 480.0 + E.y * d; y = (P.x * V.y - P.y * V.x) * E.x / 270.0 + E.z * d; }
        float e = max(d - B, d * 0.4); gl_Position = vec4(x * 0.975609756, y * 0.978260870, (420.5 * e - 420.0) / 419.5 * d / e, d); t = T; c = C; f = F; }`));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `#version 300 es
      precision highp float; in vec2 t; in vec4 c, f; uniform sampler2D S; uniform vec3 W; uniform float A; out vec4 o;
      void main() { vec4 q = texture(S, t); if (q.a < 0.03) discard; vec3 r = q.rgb * c.rgb; r += r * W * c.a; r = mix(r, f.rgb * q.a, f.a); o = vec4(r, q.a) * A; }`));
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('bobsled: ' + gl.getProgramInfoLog(p)); gl.useProgram(p); this.u = {}; for (const k of ['V', 'E', 'B', 'S', 'W', 'A']) this.u[k] = gl.getUniformLocation(p, k);
    gl.bindVertexArray(gl.createVertexArray()); this.vb = gl.createBuffer(); this.ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ib); let o = 0; [3, 2, 4, 4].forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 52, o * 4); o += n; });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL); gl.clearColor(0, 0, 0, 0); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); this.fine = gl.getExtension('EXT_texture_filter_anisotropic'); this.gl = gl; this.cv = cv; this.tex = new WeakMap(); this.plain = new Map(); return true;
  },
  // a painted picture -> a texture, once
  of(cv, rep) {
    const gl = this.gl; let t = this.tex.get(cv); if (t) return t; t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D); const e = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, e], [gl.TEXTURE_WRAP_T, e]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    if (rep && this.fine) gl.texParameterf(gl.TEXTURE_2D, this.fine.TEXTURE_MAX_ANISOTROPY_EXT, 8); this.tex.set(cv, t); return t;
  },
  colour(col) { let t = this.plain.get(col); if (t) return t; const gl = this.gl, v = sldRgb(col).map(q => q * 255); t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([v[0], v[1], v[2], 255])); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); this.plain.set(col, t); return t; },
  // lists of corners, one for each sheet; everything goes to the card at once
  V: new Float32Array(13 * 4096), I: new Uint32Array(6 * 4096), nv: 0, ni: 0, runs: [], cur: null,
  begin() { this.nv = this.ni = 0; this.runs.length = 0; this.cur = null; },
  // from here on corners belong to this sheet. mode 0: metres, 1: px of the screen; lift: metres nearer than it is (marks that lie on the ice)
  use(tex, mode = 0, lift = 0, a = 1) { const c = this.cur; if (c && c.tex === tex && c.mode === mode && c.lift === lift && c.a === a) return; this.cur = { tex, mode, lift, a, i0: this.ni, n: 0 }; this.runs.push(this.cur); },
  v(x, y, d, u, v, C, l, F, f) { const n = this.nv * 13; if (n + 13 > this.V.length) { const q = new Float32Array(this.V.length * 2); q.set(this.V); this.V = q; } const V = this.V; V[n] = x; V[n + 1] = y; V[n + 2] = d; V[n + 3] = u; V[n + 4] = v; V[n + 5] = C[0]; V[n + 6] = C[1]; V[n + 7] = C[2]; V[n + 8] = l; V[n + 9] = F[0]; V[n + 10] = F[1]; V[n + 11] = F[2]; V[n + 12] = f; return this.nv++; },
  quad(a, b, c, d) { if (this.ni + 6 > this.I.length) { const q = new Uint32Array(this.I.length * 2); q.set(this.I); this.I = q; } const I = this.I; let n = this.ni; I[n++] = a; I[n++] = b; I[n++] = c; I[n++] = a; I[n++] = c; I[n++] = d; this.ni = n; this.cur.n += 6; },
  show() {
    const gl = this.gl, cv = this.cv, w = G.mode === 'preview' ? Math.max(64, Math.round(W * ctx.getTransform().a)) : canvas.width, h = Math.round(w * H / W); const mx = Math.round(12 * w / W), my = Math.round(6 * w / W), w2 = w + mx * 2, h2 = h + my * 2; /* (a little more than the screen: it may shake) */ if (cv.width !== w2 || cv.height !== h2) { cv.width = w2; cv.height = h2; } gl.viewport(0, 0, w2, h2); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (!this.ni) return;
    gl.bufferData(gl.ARRAY_BUFFER, this.V.subarray(0, this.nv * 13), gl.DYNAMIC_DRAW); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.I.subarray(0, this.ni), gl.DYNAMIC_DRAW); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(this.u.S, 0); gl.uniform4f(this.u.V, SV.cs, SV.sn, 0, 0); const W3 = sldTint(SV.z + 20, 'warm'); gl.uniform3f(this.u.W, W3[0], W3[1], W3[2]); let mode = -1, lift = -1, a = -1;
    for (const r of this.runs) { if (!r.n) continue; if (r.mode !== mode) { mode = r.mode; gl.uniform4f(this.u.E, SLD.D, SV.sh / 480, 1 - SLD.hor / 270, mode); gl.depthMask(!mode); } if (r.lift !== lift) { lift = r.lift; gl.uniform1f(this.u.B, lift); } if (r.a !== a) { a = r.a; gl.uniform1f(this.u.A, a); } gl.bindTexture(gl.TEXTURE_2D, r.tex); gl.drawElements(gl.TRIANGLES, r.n, gl.UNSIGNED_INT, r.i0 * 4); }
    ctx.drawImage(cv, -12, -6, W + 24, H + 12);
  },
};

/* ---------- the shape of the land ---------- */
const SLD_END = 4392;   // the run ends at the wall of the stadium
const SLD_ICE = Array.from({ length: 17 }, (_, i) => { const a = -SLD.lip + SLD.lip * i / 8; return [Math.sin(a) * SLD.R, SLD.R - Math.cos(a) * SLD.R, i / 16]; }), SLD_CAVE = Array.from({ length: 33 }, (_, i) => { const a = -Math.PI + Math.PI * i / 16; return [Math.sin(a) * SLD.R, SLD.R - Math.cos(a) * SLD.R, i / 32]; });
const SLD_RIM = [[4.262, 2.386, 0], [4.3, 2.64, 0.14], [4.52, 2.86, 0.3], [4.98, 2.92, 0.56], [5.46, 2.66, 0.82], [5.8, 2.42, 1]];
// from the rim outwards: [metres to the side, height above the bottom of the run]. The town has a trodden bank behind its boards
const SLD_GROUND = [
  [[5.8, 2.42], [6.4, 2.3], [8.3, 2.1], [10, 1.2], [15, -1.5], [26, -8], [46, -17], [72, -30]], [[5.8, 2.42], [6.4, 2.3], [8.3, 2.25], [10, 2.4], [15, 3], [26, 4.4], [46, 7], [72, 11]], null,
  [[5.8, 2.42], [6.4, 2.3], [8.3, 2.1], [10, 2.1], [15, 2.1], [26, 2.1], [46, 2.1], [72, 2.1]], [[5.8, 2.42], [6.3, 3.05], [8.3, 3.05], [10, 2.3], [15, 2.3], [26, 2.6], [46, 4.5], [72, 9]], [[5.8, 2.42], [6.3, 3.05], [8.3, 3.05], [10, 2.3], [15, 2.3], [26, 2.3], [46, 2.3], [72, 2.3]],
];
SLD_GROUND[2] = SLD_GROUND[1]; for (const g of SLD_GROUND) { let l = 0; g.forEach((p, i) => { if (i) l += Math.hypot(p[0] - g[i - 1][0], p[1] - g[i - 1][1]); p[2] = l / 20; }); }
const SLD_CLIFF = [[8.6, 1.9, 1], [9.6, 6.5, 0.855], [10.8, 13, 0.65], [12.4, 22, 0.374], [15.4, 34, 0]];
// the ground swells and dips a little beyond the bank; s: -1 the left side, 1 the right
const sldSwell = (z, x, s) => (x < 8.4 ? 0 : Math.min(1, (x - 8.4) / 8) * (Math.sin(z * 0.043 + s * 1.3) * 0.7 + Math.sin(z * 0.117 + s * 2.1) * 0.3));
const sldLandAt = (z, x, s) => { const [a, b, u] = sldLook(z), f = G0 => { let i = 1; while (i < 7 && G0[i][0] < x) i++; const p = G0[i - 1], q = G0[i]; return p[1] + (q[1] - p[1]) * clamp((x - p[0]) / (q[0] - p[0]), 0, 1); }, A = f(SLD_GROUND[a]); return A + (u ? (f(SLD_GROUND[b]) - A) * u : 0) + sldSwell(z, x, s); };
const SLD_GAPS = z => { const T = SLD_ALL.get(), L = T.gaps || (T.gaps = T.items.filter(q => q.k === 'gap')); for (const q of L) if (z > q.z && z < q.z + q.len) return q; return null; }, sldPitW = z => (sldPart(z) > 3 ? 14 : 8.6);
const sldCliffs = z => (z > SLD.parts[3].z - 34 && z < SLD.parts[4].z + 6 ? clamp((SLD.parts[4].z + 6 - z) / 120, 0, 1) : 0);

/* ---------- laying the sheets ---------- */
const SLDmesh = {
  S: [], n: 0, cuts: null,
  // places along the run where the picture is worked out, near to far: every metre close by, every four in the distance, and wherever something begins or ends
  sample() {
    const T = SLD_ALL.get(), DS = SLD.DS, zc = SV.z, far = Math.min(SLD_END, (SV.i0 + SLD.N) * DS - 0.1); this.n = 0; if (!this.cuts) { this.cuts = [SLD.parts[2].z + 0.01, SLD.parts[3].z - 30, SLD.parts[3].z - 34, SLD.parts[4].z + 6, SLD_BOARDS]; for (const q of T.items) if (q.k === 'gap') this.cuts.push(q.z, q.z + q.len); this.cuts.sort((a, b) => a - b); }
    const put = z => { const s = this.S[this.n] || (this.S[this.n] = {}); this.n++; const f = z / DS - SV.i0, m = SV.mid(f), j = Math.floor(z / DS), e = z / DS - j, D = this.D; s.z = z; s.x = m[0]; s.y = m[1]; s.d = z - zc; s.fog = sldFog(s.d); s.L = (D.L[j] || 0) * (1 - e) + (D.L[j + 1] || 0) * e; s.R = (D.R[j] || 0) * (1 - e) + (D.R[j + 1] || 0) * e; s.F = sldTint(z, 'fog'); s.ice = sldTint(z, 'ice'); s.snow = sldTint(z, 'snow'); s.rock = sldTint(z, 'rock'); s.look = sldLook(z); };
    let z = Math.floor(zc) - 1, c = this.cuts.findIndex(q => q > z); if (c < 0) c = 1e9; while (z < far) { put(z); const d = z - zc, st = d < 34 ? 1 : d < 110 ? 2 : 4; let n = (Math.floor(z / st + 1e-6) + 1) * st; if (c < this.cuts.length && this.cuts[c] <= n) { n = this.cuts[c++]; } z = n; } put(far);
  },
  // one sheet along the run. cols(sample): points across it [x, y, how far across the sheet]; on(z): is it there; tint(sample, column) -> colour, light(sample, column) -> lamp light
  lay(name, len, on, cols, tint, light, o = {}) {
    const [, , , col] = SLD_SHEETS[name], cv = sldSheet(name), g = BSG; g.use(cv.wait ? g.colour(col) : g.of(cv, true), 0, o.lift || 0); const z0 = Math.floor(SV.z / len) * len; let was = -1;
    for (let i = this.n - 1; i > 0; i--) { const A = this.S[i], B = this.S[i - 1]; if (!on((A.z + B.z) / 2)) { was = -1; continue; } const row = s => { const P = cols(s), n0 = g.nv; for (let k = 0; k < P.length; k++) { const p = P[k], w = (s.z - z0) / len; g.v(s.x + p[0] - SV.ox + SV.cx, SV.cy - s.y - p[1], s.d, o.side ? w * o.side : p[2], o.side ? p[2] : -w, tint(s, k), light ? light(s, k) : 0, s.F, s.fog); } return n0; }; if (was < 0) was = row(A); const now = row(B), m = cols(B).length; for (let k = 0; k < m - 1; k++) g.quad(was + k, was + k + 1, now + k + 1, now + k); was = now; }
  },
  land(D) {
    this.D = D; this.sample(); const tube = z => z > SLD.parts[2].z && z < SLD.parts[3].z - 30, open = z => !tube(z) && !SLD_GAPS(z), k2 = z => (z < SLD.parts[1].z ? 0 : z < SLD.parts[2].z ? 1 : z < SLD.parts[4].z ? 2 : 3), mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k], has = f => { for (let i = 1; i < this.n; i++) if (f((this.S[i].z + this.S[i - 1].z) / 2)) return true; return false; };
    const lit = (s, k, n) => (k < n / 2 ? s.L : s.R) * (0.25 + Math.abs(k / n - 0.5) * 1.3), ice = SLD_ICE, L5 = [[], []];
    // walls of rock, first of all: their edge is cut out of the sheet, what stands before it comes later
    if (has(sldCliffs)) for (const s of [-1, 1]) this.lay('cliff', 40, z => sldCliffs(z) > 0, q => { const c = Math.pow(sldCliffs(q.z), 1.3), n = (Math.sin(q.z * 0.19 + s) + Math.sin(q.z * 0.071 + s * 2) * 1.6) * 0.5; return SLD_CLIFF.map((p, i) => [s * (p[0] + (i ? n * i * 0.32 : 0) + (1 - c) * 16), 1.9 + (p[1] - 1.9) * c, p[2]]); }, (q, i) => mul(q.rock, s < 0 ? 1.04 : 0.8), (q, i) => (i < 2 ? (s < 0 ? q.L : q.R) * (i ? 0.35 : 0.7) : 0), { side: s });
    // the snow
    const ground = (s, gap) => q => { const [a, b, u] = q.look, A = SLD_GROUND[a], B = SLD_GROUND[b], w = gap ? sldPitW(q.z) : 0; return A.map((p, i) => { let x = p[0], y = p[1] + (B[i][1] - p[1]) * u; if (gap && x < w) { x = w; y = 2.1; } return [s * x, y + sldSwell(q.z, x, s), p[2]]; }); };
    for (const [n, f] of [['snow0', z => z < SLD.parts[1].z || z > SLD.parts[3].z - 34 && z < SLD.parts[4].z - 60], ['snow1', z => z >= SLD.parts[1].z && z < SLD.parts[2].z], ['snow2', z => z >= SLD.parts[4].z - 60]]) if (has(f)) for (const s of [-1, 1]) for (const gap of [0, 1]) this.lay(n, 32, z => f(z) && !tube(z) && !!SLD_GAPS(z) === !!gap, ground(s, gap), (q, i) => mul(q.snow, s < 0 ? 1 : 0.94), (q, i) => (i < 4 ? (s < 0 ? q.L : q.R) * (1 - i * 0.25) : 0));
    // the rim and the ice
    for (let k = 0; k < 4; k++) if (has(z => k2(z) === k && !tube(z))) for (const s of [-1, 1]) this.lay('rim' + k, 16, z => k2(z) === k && open(z), () => (L5[s < 0 ? 0 : 1].length ? L5[s < 0 ? 0 : 1] : (L5[s < 0 ? 0 : 1] = SLD_RIM.map(p => [s * p[0], p[1], p[2]]))), (q, i) => mul(q.snow, s < 0 ? 1 : 0.9), q => (s < 0 ? q.L : q.R) * 0.9);
    for (const k of [0, 1]) { const f = z => (z > SLD.parts[4].z ? 1 : 0) === k && !tube(z); if (has(f)) this.lay('ice' + k, 32, z => f(z) && open(z), () => ice, q => q.ice, (q, i) => lit(q, i, 16)); }
    if (has(tube)) this.lay('cave', 32, tube, () => SLD_CAVE, q => q.ice, (q, i) => (i < 16 ? q.L : q.R) * Math.abs(Math.sin((i - 16) / 16 * 3.14)) * 0.9 + (q.L + q.R) * 0.1);
    if (has(z => z > SLD_BOARDS)) for (const s of [-1, 1]) this.lay('boards', 16, z => z > SLD_BOARDS && open(z), () => [[s * 5.02, 2.82, 0.985], [s * 5.02, 3.96, 0.015]], q => mul(q.snow, s < 0 ? 1.02 : 0.84), q => (s < 0 ? q.L : q.R) * 0.8, { side: s < 0 ? 1 : -1 });
    // what a jump goes over: the sides and the floor of the cut
    for (const t of [0, 1]) { const f = z => { const q = SLD_GAPS(z); return !!q && (sldPart(q.z) > 3 ? 1 : 0) === t; }; if (!has(f)) continue; const w = t ? 14 : 8.6, y1 = t ? -11.8 : -14, dim = i => (t ? 1 - i * 0.24 : 0.92 - i * 0.4); this.lay('floor' + t, t ? 30 : 25, f, () => [[-w, y1, 0], [0, y1, 0.5], [w, y1, 1]], q => mul(q.rock, t ? 0.86 : 0.7), q => (t ? 0.3 : 0)); for (const s of [-1, 1]) this.lay(t ? 'wall1' : 'cliff', t ? 20 : 40, f, () => [[s * (t ? w : 8.2), 2.4, t ? 0 : 0.36], [s * w, y1, t ? 1 : 0.86]], (q, i) => mul(q.rock, dim(i) * (s < 0 ? 1.04 : 0.8)), null, { side: s }); if (!t) for (const s of [-1, 1]) this.lay('snow0', 32, f, () => [[s * 7.9, 1.75, 0], [s * 7.8, 2.1, 0.03], [s * 8.1, 2.4, 0.06], [s * 9.4, 2.5, 0.12]], (q, i) => mul(q.snow, i ? 1 : 0.7)); }
  },
  // a mark that lies on the ice, from z0 to z1 and a0 to a1 on the wall
  mark(key, z0, z1, a0, a1, tint, al = 1) { const sp = sldArt(key), g = BSG; if (sp.wait) return; g.use(g.of(sp), 0, 0.12, al); let was = -1; for (let j = 0; j <= 3; j++) { const z = z1 + (z0 - z1) * j / 3, d = z - SV.z, m = SV.mid(z / SLD.DS - SV.i0), F = sldTint(z, 'fog'), f = sldFog(d), n0 = g.nv; for (let k = 0; k <= 6; k++) { const a = a0 + (a1 - a0) * k / 6; g.v(m[0] + Math.sin(a) * 4.99 - SV.ox + SV.cx, SV.cy - m[1] - 5 + Math.cos(a) * 4.99, d, k / 6, j / 3, tint, 0.25, F, f); } if (was >= 0) for (let k = 0; k < 6; k++) g.quad(was + k, was + k + 1, n0 + k + 1, n0 + k); was = n0; } },
};
const SLD_BOARDS = 3196;   // from here on boards stand on the rim

/* ---------- things that stand by the run ---------- */
const SLDput = {
  L: [], near: [], split: 0,
  begin(split) { this.L.length = this.near.length = 0; this.split = split; },
  // a picture at a spot of the screen: p [x, y, px in a metre]; s: how large (1 = as painted), rot, flip, sx, sy, a: how solid, tint, lift: metres nearer than it stands
  at(key, p, s, z, o = {}) { const q = SLD_ART[key]; if (!q) return; const k = p[2] * s / q[4], w = q[0] * k, h = q[1] * k, r = o.rot ? Math.max(w, h) : 0; if (h < 1.2 || p[0] + w + r < -14 || p[0] - w - r > W + 14 || p[1] + h * 0.5 + r < -20 || p[1] - h - r > H + 40) return; (z < this.split ? this.near : this.L).push([key, p, k, z, o, SLD.D / p[2]]); },
  corners([key, p, k, , o]) { const q = SLD_ART[key], c = Math.cos(o.rot || 0), s = Math.sin(o.rot || 0), kx = k * (o.sx === undefined ? 1 : o.sx) * (o.flip ? -1 : 1), ky = k * (o.sy === undefined ? 1 : o.sy), x0 = -q[2] * kx, x1 = (q[0] - q[2]) * kx, y0 = -q[3] * ky, y1 = (q[1] - q[3]) * ky, f = (x, y) => [p[0] + x * c - y * s, p[1] + x * s + y * c]; return [f(x0, y0), f(x1, y0), f(x1, y1), f(x0, y1)]; },
  toCard() { const g = BSG; this.L.sort((a, b) => b[5] - a[5]); for (const e of this.L) { const sp = sldArt(e[0]); if (sp.wait) continue; const o = e[4], d = Math.max(0.7, e[5]), F = sldTint(e[3], 'fog'), f = o.fog === undefined ? sldFog(d) : o.fog, C = o.tint || sldTint(e[3], o.of || 'snow'); g.use(g.of(sp), 1, o.lift === undefined ? 0.35 : o.lift, o.a === undefined ? 1 : o.a); const q = this.corners(e), n = g.nv; q.forEach((v, i) => g.v(v[0], v[1], d, i === 1 || i === 2 ? 1 : 0, i > 1 ? 1 : 0, C, o.lit || 0, F, f)); g.quad(n, n + 1, n + 2, n + 3); } },
  // the same with the brush of the page: for what is nearer than the sled, and where there is no graphics card
  onPage(L) { L.sort((a, b) => b[5] - a[5]); for (const e of L) { const sp = sldArt(e[0]), o = e[4], q = SLD_ART[e[0]]; if (sp.wait) continue; ctx.save(); ctx.globalAlpha = o.a === undefined ? 1 : o.a; ctx.translate(e[1][0], e[1][1]); if (o.rot) ctx.rotate(o.rot); ctx.scale(e[2] * (o.sx === undefined ? 1 : o.sx) * (o.flip ? -1 : 1), e[2] * (o.sy === undefined ? 1 : o.sy)); ctx.drawImage(sp, -q[2], -q[3], q[0], q[1]); ctx.restore(); } },
};

/* ---------- the pictures of the things: name, size, where its foot is; px of the painting to a metre, how finely (js/render.js, artSprite) ---------- */
sldThings(80, 1.2, [['gem', 72, 112, 36, 58, c => BSD.gem(c)], ['target', 160, 300, 74, 284, c => BSD.target(c)], ['spikes', 206, 192, 103, 180, c => BSD.spikes(c)]]);
for (const i of [0, 1]) { sldThings(100, 1, [['log' + i, 252, 102, 126, 90, c => BSD.log(c, i)]]); sldThings(40, 2, [['gate' + i, 580, 316, 290, 286, c => BSD.gate(c, i)], ['wire' + i, 560, 196, 280, 176, c => BSD.wire(c, i)]]); sldThings(26, 1.8, [['ring' + i, 620, 590, 310, 572, c => BSD.ring(c, i)]]); sldThings(65, 1.3, [['torch' + i, 76, 250, 38, 234, c => BSD.torch(c, i)]]); sldThings(24, 2.2, [['cut' + i, i ? 680 : 420, i ? 380 : 432, i ? 340 : 210, 88, c => BSD.cut(c, i)]]); sldThings(44, 1.7, [['deer' + i, 116, 124, 50, 114, c => CUD.deer(c, i)]]); }
sldThings(48, 1.7, [['trunk', 770, 214, 400, 170, c => BSD.trunk(c)], ['wash0', 736, 220, 368, 168, c => BSD.wash(c, 0)], ['wash1', 736, 220, 368, 168, c => BSD.wash(c, 1)], ['wash2', 736, 220, 368, 168, c => BSD.wash(c, 2)], ['wood', 150, 110, 70, 94, c => { c.scale(1.6, 1.6); CUD.sledge(c, 0); }]]);
sldThings(1, 1, [['pad', 160, 172, 0, 0, c => { c.translate(0, 13); c.scale(1, 0.92); BSD.pad(c); }], ['chev', 280, 62, 0, 0, c => BSD.chev(c)]]);
sldThings(50, 1.2, [['shade', 108, 34, 54, 17, c => BSD.shade(c)], ['mist', 300, 150, 150, 75, c => { for (const [x, y, r, a] of [[0, 0, 74, 0.5], [-76, 12, 58, 0.36], [80, 8, 60, 0.36]]) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(222,234,236,${a})`); g.addColorStop(1, 'rgba(222,234,236,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } }], ['halo', 160, 160, 80, 80, c => { const g = c.createRadialGradient(0, 0, 4, 0, 0, 80); g.addColorStop(0, 'rgba(250,206,126,0.62)'); g.addColorStop(0.35, 'rgba(248,196,110,0.24)'); g.addColorStop(1, 'rgba(248,190,100,0)'); c.fillStyle = g; c.fillRect(-80, -80, 160, 160); }]]);
for (const i of [0, 1, 2]) sldThings(84, 1.1, [['yeti' + i, 300, 400, 150, 376, c => BSD.yeti(c, i)]]);
for (let i = 0; i < 4; i++) {
  for (const f of [0, 1]) { sldThings(60, 1.4, [['flag' + i + f, 140, 244, 24, 226, c => BSD.flag(c, i, f)]]); sldThings(33, 1.5, [['stand' + i + f, 528, 390, 258, 376, c => BSD.stand(c, i, f)]]); }
  for (const r of [0, 1]) if (i < 2) sldThings(80, 1.1, [['sign' + (r ? 'R' : 'Y') + i, 170, 196, 85, 178, c => BSD.sign(c, i ? 1 : -1, r)]]);
  sldThings(75, 1.2, [['man' + i, 170, 220, 85, 204, c => WINTER.snowman(c, 0, 0, 180, i)]]); sldThings(48, 1.5, [['rock' + i, 260, 190, 130, 166, c => WINTER.rock(c, 0, 0, 170, i + 2)]]); sldThings(70, 1, [['stall' + i, 230, 230, 115, 214, c => { c.scale(2, 2); CUD.stall(c, i); }]]); sldThings(80, 1.1, [['cry' + i, 220, 240, 110, 222, c => WINTER.crystal(c, 0, 0, 200, ['#6fb4c4', '#8f9cc8', '#7fb8a0', '#b88fae'][i], i + 1)]]); sldThings(50, 1.4, [['bush' + i, 110, 90, 55, 78, c => { WINTER.bush(c, 0, 0, 60, i * 5 + 2); WINTER.drift(c, 0, 4, 70, 9, i); }]]);
}
for (let i = 0; i < 6; i++) { sldThings(24, 2.4, [['pine' + i, 210, 276, 105, 258, c => WINTER.pine(c, 0, 0, 240, i * 3 + 1, i > 3 ? { leaf: ['#54655c', '#5c6650'][i - 4] } : {})]]); for (const u of [0, 1]) sldThings(80, 1.1, [['peng' + i + u, 150, 150, 75, 138, c => { c.scale(4.4, 4.4); WINTER._peng(c, i, u ? 'flap' : 'stand'); }], ['fan' + i + u, 150, 200, 75, 186, c => { c.scale(3.1, 3.1); WINTER._fan(c, i, u, 0, (i * 2 + 1) % 6); }]]); }
sldThings(80, 1.1, [['slide', 190, 110, 95, 92, c => { c.scale(4, 4); WINTER._peng(c, 2, 'slide'); }], ['ball', 150, 150, 75, 142, c => { WINTER.ball(c, 0, -66, 62, 3); }]]);
for (let i = 0; i < 8; i++) sldThings(33, 1.4, [['house' + i, 430, 350, 215, 326, c => WINTER.chalet(c, 0, 0, 300, i, {})]]);
sldThings(58, 1.5, [['lantern', 130, 246, 65, 232, c => WINTER.lantern(c, 0, 0, 220)]]); sldThings(16, 2, [['church', 420, 420, 90, 392, c => WINTER.church(c, 0, 0, 300)], ['mast', 100, 270, 50, 246, c => BSD.mast(c)]]); sldThings(30, 1.8, [['bridge', 700, 140, 350, 66, c => BSD.bridge(c)]]);
const SLD_CUT = [-450, -140, 140, 450]; // where the great stand at the end is cut into three pictures
sldThings(40, 2, [['rim', 640, 620, 320, 512, c => BSD.rim(c)]]); sldThings(13, 2.2, [['mouth', 920, 570, 460, 530, c => BSD.mouth(c)]]); sldThings(40, 1.7, [['exit', 470, 470, 235, 235, c => BSD.exit(c)], ['endWall', 600, 200, 300, 172, c => BSD.endWall(c)]]); sldThings(14, 1.6, [0, 1, 2].map(j => ['endStand' + j, SLD_CUT[j + 1] - SLD_CUT[j] + 2, 460, 1 - SLD_CUT[j], 424, c => BSD.endStand(c, j)]));
sldThings(100, 1.1, [['sled0', 176, 120, 88, 112, c => BSD.sled(c, 0)], ['sled1', 236, 152, 118, 138, c => BSD.sled(c, 1)]]); sldThings(144, 1, [['back0', 220, 226, 110, 212, c => BSD.back(c, 0)], ['back1', 220, 226, 110, 212, c => BSD.back(c, 1)], ['sprout', 168, 104, 82, 88, c => BSD.sprout(c)]]);
for (let i = 0; i < 3; i++) sldThings(100, 1, [['puff' + i, 90, 84, 45, 42, c => WINTER.puff(c, 0, 0, 30, 4 + i * 6)]]);

/* ---------- what stands beside the run: made once, a list for every 4 m, and how much lamp light falls left and right ---------- */
const sldDeco = T => {
  const DS = SLD.DS, N = Math.ceil(T.len / DS) + 90, D = Array.from({ length: N }, () => []), L = new Float32Array(N), Q = new Float32Array(N), R = Brush.rng(77), gaps = T.items.filter(q => q.k === 'gap'), P = SLD.parts;
  const inGap = (z, m = 2) => gaps.some(q => z > q.z - m && z < q.z + q.len + m), add = (k, z, x, s = 1, o = {}) => { const j = Math.floor(z / DS); if (j < 0 || j >= N || x && o.y === undefined && inGap(z, o.m || 1.5)) return null; const q = Object.assign({ k, z, x, s, y: x ? sldLandAt(z, Math.abs(x), Math.sign(x)) - 0.05 - (o.sink || 0) : 0, v: 0 }, o); D[j].push(q); return q; };
  const lamp = (z, x, a = 1, r = 15) => { for (let j = Math.floor((z - r * 2) / DS); j <= (z + r * 2) / DS; j++) { if (j < 0 || j >= N) continue; const d = j * DS - z, w = a / (1 + d * d / (r * r) * 2.2) - 0.1; if (w <= 0) continue; (x < 0 ? L : Q)[j] = Math.min(1, (x < 0 ? L : Q)[j] + w); (x < 0 ? Q : L)[j] = Math.min(1, (x < 0 ? Q : L)[j] + w * 0.35); } };
  const lantern = (z, x) => { if (add('lantern', z, x, 1, { glow: [3.3, 1.5], sink: 0.1 })) lamp(z, x, 0.95); }, folk = (z, x, o) => { const g = R() < 0.42; add(g ? 'peng' : 'fan', z, x, g ? 1 : 1.04, Object.assign({ v: R.int(0, 5), an: 'folk', up: R() < 0.6 ? 1 : 0, flip: x > 0, sink: -0.02 }, o)); };
  for (let z = -8; z < SLD_END; z += 4) {
    const k = z < 0 ? 0 : sldPart(z), sd = (z / 4) & 1 ? -1 : 1;
    if (k === 0) {
      if (z % 16 === 0 && z > 0) for (const s of [-1, 1]) add('flag', z, s * 6.7, 1, { v: (z / 16 + (s > 0 ? 1 : 0)) & 3, an: 'flag' }); if (z < 104) for (const s of [-1, 1]) { folk(z + 1, s * (7.4 + (z / 4 & 1) * 0.5)); if (R() < 0.6) folk(z + 3, s * 8.2); }
      if (z % 52 === 0 && z > 0) lantern(z + 6, sd * 6.5); if (R() < 0.34) add('rock', z + 2, sd * R(10, 24), R(0.6, 1.6), { v: R.int(0, 3), sink: 0.2 }); if (z > 240 && R() < 0.5) add('pine', z, sd * R(9.6, 30), R(0.5, 0.95), { v: R.int(0, 5), sink: 0.25 }); if (R() < 0.12) add('bush', z, -sd * R(8.6, 9.6), 1, { v: R.int(0, 3), sink: 0.1 });
    } else if (k === 1) {
      const wall = z > P[2].z - 26; for (const s of [-1, 1]) if (R() < 0.84) { const x = 8.8 + R() * R() * 34; if (!wall || x > 18) add('pine', z + R(0, 3), s * x, R(0.7, 1.35), { v: R.int(0, 5), sink: 0.2 }); } if (z % 32 === 0) lantern(z, sd * 6.5); if (R() < 0.06) add('deer', z, sd * R(8.4, 11), 1, { v: R.int(0, 1), flip: R() < 0.5 }); else if (R() < 0.06) add('man', z, sd * R(7.4, 8.4), 0.9, { v: R.int(0, 3) }); else if (R() < 0.2) add('bush', z, sd * R(7.2, 8.6), R(0.8, 1.3), { v: R.int(0, 3), sink: 0.1 }); else if (R() < 0.2) add('rock', z, sd * R(8, 14), R(0.3, 0.7), { v: R.int(0, 3), sink: 0.1 });
      if (z % 200 === 40) { add('gate', z, 0, 1, { v: 1, y: 2.35, m: 0 }); for (const s of [-1, 1]) lamp(z, s, 0.6); }
    } else if (k === 2) { if (z < P[3].z - 40) { if (R() < 0.7) add('cry', z + R(0, 3), 0, R(0.22, 0.44), { v: R.int(0, 3), a: R.sign() * R(0.6, 3.1) }); if (z % 28 === 0) { const s = z % 56 ? 1 : -1; lamp(z, s, 0.95, 11); add('cry', z, 0, 0.52, { v: z / 28 & 3, a: s * R(1.3, 2.3), shine: 1 }); } } }
    else if (k === 3) { if (R() < 0.3) add('rock', z, sd * R(7.3, 8.1), R(0.3, 0.55), { v: R.int(0, 3), sink: 0.08 }); else if (R() < 0.2) add('pine', z, sd * R(7.6, 8.2), R(0.3, 0.5), { v: R.int(0, 5), sink: 0.1 }); if (z % 44 === 0) if (add('torch', z, sd * 6.5, 0.95, { an: 'fire', glow: [2.55, 1.5], m: 4, col: '#ff9a4a' })) lamp(z, sd, 0.9); }
    else if (k === 4) {
      if (z % 12 === 0) for (const s of [-1, 1]) { const z1 = z + (s > 0 ? 5 : 0); if (z1 > P[4].z + 16) { add('house', z1, s * R(13, 15.5), R(0.96, 1.2), { v: R.int(0, 7), sink: 0.15, lit: 0.12 }); if (R() < 0.62) add('house', z1 + 3, s * R(25, 34), R(1, 1.3), { v: R.int(0, 7), sink: 0.3, lit: 0.1 }); if (R() < 0.6) add('pine', z1 + 6, s * R(17, 22), R(0.7, 1), { v: R.int(0, 5), sink: 0.2 }); lamp(z1, s, 0.3); } }
      if (z % 24 === 0) lantern(z, sd * 6.7); if (z > P[4].z + 20) for (const s of [-1, 1]) { if (R() < 0.62) folk(z + R(0, 3), s * R(6.7, 7.9)); if (R() < 0.1) add('man', z + 2, s * 10.2, 0.8, { v: R.int(0, 3) }); else if (R() < 0.1) add('stall', z + 2, s * 10.6, 1, { v: R.int(0, 3), lit: 0.2 }); } if (z % 48 === 8) add('wire', z, 0, 1, { v: 0, y: 2.95 }); if (z === 3532) add('church', z, -21, 1, { sink: 0.3, lit: 0.12 });
    } else { if (z % 28 === 0) { add('mast', z, sd * 26, 1, { glow: [14.2, 3.4] }); lamp(z, sd, 0.75); } if (z % 40 === 0 && !inGap(z, 3)) add('wire', z, 0, 1, { v: 1, y: 2.95 }); for (const s of [-1, 1]) { if (R() < 0.5) add('pine', z + 1, s * R(31, 66), R(0.8, 1.3), { v: R.int(0, 5), sink: 0.2 }); if (z % 16 === 0) add('house', z, s * R(33, 48), R(1, 1.3), { v: R.int(0, 7), sink: 0.2, lit: 0.1 }); } if (z > P[5].z + 16) for (const s of [-1, 1]) if (!inGap(z + 2, 5)) add('stand', z + 2, s * 15.9, 1, { v: R.int(0, 3), an: 'stand', flip: s < 0, sink: 0.1 }); }
  }
  add('gate', 58, 0, 1, { v: 0, y: 2.35 }); add('house', 30, -14.5, 0.8, { v: 3, sink: 0.7, lit: 0.1 }); add('mouth', P[2].z, 0, 1, { of: 'rock' }); add('rim', P[2].z - 0.1, 0, 1, { of: 'rock', m: 0 }); for (const s of [-1, 1]) lantern(P[2].z - 3, s * 7.4); add('exit', P[3].z - 30, 0, 1, { y: SLD.R, of: 'ice' }); for (const z of [2524, 2888]) add('bridge', z, 0, 1, { y: 13.4, of: 'rock' }); add('endWall', SLD_END - 3, 0, 1, { y: 0 }); for (const j of [0, 1, 2]) add('endStand' + j, SLD_END + 9, 0, 1, { y: 2.2 });
  for (const q of T.items) if (q.k === 'log') { add('wood', q.z - 3, 8.2, 1, { sink: 0.02 }); add('wood', q.z + 5, -8.3, 0.96, { flip: 1, sink: 0.02 }); }
  for (const q of gaps) { const t = sldPart(q.z) > 3 ? 1 : 0; add('cut', q.z + q.len, 0, 1, { v: t, y: 0, lift: 0.02, of: 'rock' }); if (t) { [7, 16, 25].forEach((dz, r) => { for (let i = 0; i < 5; i++) { const x = -10 + i * 5 + (r & 1) * 1.2; add('stall', q.z + dz, x, 1.1, { v: (i + r) & 3, y: -11.8, lit: 0.3 }); for (const d of [1.9, 2.9]) folk(q.z + dz - 1.6, x + d, { y: -11.8, up: 0 }); } }); lamp(q.z + q.len + 6, -1, 0.7); lamp(q.z + q.len + 6, 1, 0.7); } else for (let i = 0; i < 4; i++) add('mist', q.z + q.len * (i + 0.5) / 4, (i & 1 ? 3 : -3.4), 1.3, { y: -10.5, a: undefined, al: 0.8 }); }
  for (const b of T.bends) if (sldPart(b.z0) !== 2 && !sldTube(b.z0 + 10)) for (let z = b.z0 + 10; z < b.z1 - 8; z += 20) add(b.red ? 'signR' : 'signY', z, -b.d * 6.6, 1, { v: b.d < 0 ? 0 : 1, sink: 0.05, m: 6 });
  return { D, L, R: Q };
};

/* ---------- the drawing ---------- */
Object.assign(MODES.bobsled, {
  sky(k) { const A = SLD_LOOK[k]; return GAMES.pic('bsSky' + k, 1260, 700, 0.75, c => WINTER.sky(c, 1260, 700, A.sky.filter(q => q[0] <= 0.5).map(q => [Math.min(1, q[0] * 1.8), q[1]]), A.o)); },
  far(k) { return GAMES.pic('bsFar' + k, 1800, 520, 0.8, (c, w, h) => BSL.far(c, w, h, k)); },
  orb(k) { return GAMES.pic('bsOrb' + k, 460, 460, 0.8, c => { const [r, col] = [[36, '#fff0c4'], [27, '#efe7cd'], , , [25, '#f2e4c8']][k]; QB.orb(c, 230, 230, r, col, k > 0); }); },
  pictures() { for (const k of [0, 1, 3, 4, 5]) { this.sky(k); this.far(k); if (k < 2 || k === 4) this.orb(k); } for (const k in SLD_SHEETS) sldSheet(k); for (const k in SLD_ART) sldArt(k); },
  backdrop() {
    const st = G.mst; if (!st || !st.b) return false; if (SV.st !== st || G.mode !== 'play' && !st.T) sldView(st); const z = st.b.z, t = reduceMotion ? 4 : G.clock, k0 = sldPart(z), [a, b, u] = k0 === 2 ? [3, 3, 0] : sldLook(z); Lumen.look(SLD_LOOK[k0 === 2 ? 2 : u > 0.5 ? b : a].look);
    if (k0 === 2 && z > SLD.parts[2].z + 12 && z < SLD.parts[3].z - 330) { ctx.fillStyle = SLD_LOOK[2].fog; ctx.fillRect(0, 0, W, H); return true; } // (nothing but ice all round)
    ctx.save(); ctx.translate(480, SLD.hor); ctx.rotate(-SV.roll); const yaw = SV.yaw * 512;
    const paint = (q, al) => {
      if (al <= 0) return; const A = SLD_LOOK[q], sky = this.sky(q), far = this.far(q); ctx.globalAlpha = al; if (sky.wait) { ctx.fillStyle = A.sky[2][1]; ctx.fillRect(-640, -640, 1280, 1280); } else ctx.drawImage(sky, -630, -622, 1260, 700); ctx.fillStyle = A.fog; ctx.fillRect(-640, 76, 1280, 600);
      const at = (x, r) => { let X = x - yaw; X = ((X % 1800) + 2700) % 1800 - 900; return Math.abs(X) > 640 + r ? null : X; };
      if (q < 2 || q === 4) { const X = at([150, -190, , , 250][q], 230), Y = [-52, -112, , , -118][q], o = this.orb(q); if (X !== null && !o.wait) { ctx.drawImage(o, X - 230, Y - 230, 460, 460); if (!q) Lumen.lamp(X, Y, 420, '#ffc88a', 0.4 * al); } }
      if (q === 1 || q === 5) { ctx.save(); ctx.rotate(SV.roll); ctx.translate(-480, -SLD.hor); WINTER.aurora(t, q === 5 ? 26 : 10, q === 5 ? 150 : 130, { a: (q === 5 ? 0.6 : 0.44) * al, x: yaw * 0.5 }); ctx.restore(); ctx.globalAlpha = al; } if (q === 5) { ctx.save(); ctx.translate(-480, -SLD.hor); GAMES.fireworks(t, z > SLD.fin - 40 ? 5 : 2, [80, 16, 800, 100]); ctx.restore(); ctx.globalAlpha = al; }
      if (!far.wait) { const x0 = ((-yaw % 1800) + 1800) % 1800 - 1800; for (let i = 0; i < 3; i++) { const X = x0 + i * 1800 - 780; if (X < 640 && X > -2440) ctx.drawImage(far, X, -372, 1800.4, 520); } } ctx.globalAlpha = 1;
    }; paint(a, 1); if (b !== a) paint(b, u); ctx.restore(); return true;
  },

  // ----- the run with everything on it and beside it
  draw() {
    const st = G.mst, b = st.b; if (!st.tr) return; const D = st.deco || (st.deco = sldDeco(st.tr)), t = reduceMotion ? 0 : G.clock; if (SV.st !== st) sldView(st); this.glows = []; this.aims = []; SLDput.begin(b.z - 0.75); this.beside(st, D, t); for (const q of st.items) { if (q.z > SV.z + 292) { if (q.k !== 'roll') break; continue; } if (q.z > SV.z + 0.9) this.item(st, q, t); } if (st.yeti) this.yetiDraw(st, t);
    if (BSG.start()) { BSG.begin(); SLDmesh.land(D); this.marks(st, t); SLDput.toCard(); BSG.show(); } else this.flat(st, D);
    Lumen.mark(); for (const [x, y, r, col, k] of this.glows) Lumen.lamp(x, y, r, col, k); this.sledDraw(st, t); SLDput.onPage(SLDput.near); for (const o of st.balls) { const [x, y, q] = SV.at(o.z, o.a, o.h); this.pic('ball', x, y + q * 0.28, q * 0.4 / 80, o.t * 9); } this.spray(st); for (const a of this.aims) this.aim(...a);
  },
  // one of the painted things, straight onto the page: k px of the screen to one of the painting
  pic(key, x, y, k, rot = 0, sx = 1, sy = 1) { const sp = sldArt(key), q = SLD_ART[key]; if (sp.wait || sp === Quill.none) return; ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(k * sx, k * sy); ctx.drawImage(sp, -q[2], -q[3], q[0], q[1]); ctx.restore(); },
  beside(st, D, t) {
    const i1 = SV.i0 + SLD.N, up = (z, x) => Math.sin(t * 2.6 - z * 0.14 + (x > 0 ? 1.2 : 0)) > 0.45 || Math.sin(t * 9 + z * 2.1) > 0.72, z0 = SV.z + 0.9, rot = -SV.roll, broke = st.broke || (st.broke = new Set());
    for (let j = Math.max(0, SV.i0); j < i1; j++) for (const q of D.D[j] || []) {
      if (q.z < z0) continue; if (q.k === 'cry') { if (broke.has(q)) continue; const p = SV.at(q.z, q.a, -0.05), n = SV.at(q.z, q.a, 1); if (st.ph === 'ride' && !st.b.crash && st.b.air <= 0 && q.z < st.b.z + 2 && q.z > st.b.z - 2 && Math.abs(sldWrap(q.a - st.b.a)) < 0.36) { broke.add(q); FX.shards(p[0], p[1], 14, ['#e6f4f2', '#8fc4d2', ['#7fd0de', '#9fb0e4', '#90d8b8', '#dca8cc'][q.v]], 380); Sfx.play('sldIce'); continue; } SLDput.at('cry' + q.v, p, q.s, q.z, { rot: Math.atan2(n[0] - p[0], p[1] - n[1]), of: 'ice', lit: q.shine ? 0.5 : 0.12 }); if (q.shine && n[2] > 9) this.glows.push([n[0], n[1], clamp(n[2] * 5, 30, 280), ['#7fd0de', '#9fb0e4', '#90d8b8', '#dca8cc'][q.v], 0.6]); continue; }
      let key = q.k, dy = 0; if (q.an === 'flag') key += q.v + '' + (Math.floor(t * 3.4 + q.z * 0.7) & 1); else if (q.an === 'fire') key += Math.floor(t * 9 + q.z) & 1; else if (q.an === 'stand') key += q.v + '' + (up(q.z, q.x) ? 1 : 0); else if (q.an === 'folk') { const h = Math.sin(t * 7 + q.z * 1.7 + q.x), on = q.up && h > 0; key += q.v + (on ? '1' : '0'); dy = q.up ? Math.max(0, h) * 0.22 : 0; } else if (SLD_ART[key + q.v]) key += q.v;
      const p = SV.by(q.z, q.x, q.y + dy), side = q.x < 0 ? D.L[j] : D.R[j]; SLDput.at(key, p, q.s, q.z, { rot, flip: q.flip, of: q.of, lift: q.lift, a: q.al, lit: (q.lit || 0) + (q.x ? side * 0.22 : 0.05) }); if (q.glow) { const g = SV.by(q.z, q.x, q.y + q.glow[0]); SLDput.at('halo', g, q.glow[1] / 1.6 * (q.an === 'fire' ? 0.94 + 0.12 * Math.sin(t * 21 + q.z) : 1), q.z, { fog: 0, a: 0.75 * (1 - sldFog(q.z - SV.z)) }); if (g[2] > 9) this.glows.push([g[0], g[1], clamp(g[2] * 5, 30, 340), q.col || '#ffc274', 0.7]); }
    }
  },
  // what lies on the ice: everything but the marks, which are laid on it by the card
  item(st, q, t) {
    const z = q.z, P = h => SV.at(z, q.a, h), g = P(0); if (g[2] < 2) return; const n = P(1), rot = Math.atan2(n[0] - g[0], g[1] - n[1]), dz = z - st.b.z, put = (key, p, s, o = {}) => SLDput.at(key, p, s, z, Object.assign({ rot, of: 'ice', lit: 0.1 }, o)), shade = (r, a = 0.8) => put('shade', g, r, { a, lift: 0.3, lit: 0 });
    if (q.k === 'gem') { if (q.hit) return; if (!SLD_GAPS(z)) shade(0.4, 0.6); put('gem', P(0.92 + Math.sin(t * 3 + z) * 0.1), 1.02, { sx: 0.34 + Math.abs(Math.cos(t * 3.4 + z * 0.3)) * 0.66, lit: 0.42 }); }
    else if (q.k === 'pad') { if (g[2] > 12) this.glows.push([g[0], g[1], clamp(g[2] * 3, 20, 200), '#ffc873', 0.4]); }
    else if (q.k === 'log') for (let j = -2; j <= 2; j++) { const a = j * 0.44, p = SV.at(z + (j & 1) * 0.16, a, -0.04), u = SV.at(z, a, 1); SLDput.at('log' + (j & 1), p, 1, z, { rot: Math.atan2(u[0] - p[0], p[1] - u[1]) + j * 0.02, of: 'ice', flip: j < 0 }); }
    else if (q.k === 'beam') { if (sldPart(z) === 4) SLDput.at('wash' + [0, 1, 0, 2][Math.floor(t * 2.6 + z) & 3], SV.by(z, 0, 2.25), 1, z, { rot: -SV.roll, lit: 0.12 }); else SLDput.at('trunk', SV.by(z, 0, 2.42), 1, z, { rot: -SV.roll }); }
    else if (q.k === 'man' || q.k === 'ice') { if (q.hit) return; shade(1.1); put(q.k === 'man' ? 'man' + (z & 3) : 'spikes', g, q.k === 'man' ? 1.04 : 1); if (dz > 0 && dz < 46 && st.b.z > 0) this.aims.push([st, q, P(1.3), t]); }
    else if (q.k === 'goal') { if (q.hit) return; shade(0.7); put('target', g, 1); this.aims.push([st, q, P(2.55), t]); }
    else if (q.k === 'pen') { if (q.hit > 0) { const u = st.T - q.hit; if (u < 1.2) put('slide', P(0.4 + u * 7 - u * u * 3), 1, { rot: rot + u * 14 }); return; } shade(0.8); put('slide', g, 1, { flip: Math.cos(st.T * q.w + z) * q.w < 0 }); }
    else if (q.k === 'roll') { if (q.hit) return; shade(0.9); const m = P(0.82); put('ball', m, 1.04, { rot: -z * 1.3 }); if (dz < 40) this.aims.push([st, q, P(0.9), t]); }
    else if (q.k === 'gap') for (const s of [-1, 1]) SLDput.at('flag0' + (Math.floor(t * 3.4 + s) & 1), SV.by(z - 1.4, s * 6.3, sldLandAt(z - 1.4, 6.3, s) - 0.05), 1.1, z - 1.4, { rot: -SV.roll });
    else if (q.k === 'hoop') { SLDput.at('ring' + (Math.floor(t * 8) & 1), SV.by(z, 0, -11.8), 1, z, { rot: -SV.roll, lit: 0.3 }); const m = SV.by(z, 0, 3.4); this.glows.push([m[0], m[1], clamp(m[2] * 7, 30, 460), '#ffa858', 0.7]); }
  },
  marks(st, t) {
    for (let i = st.items.length - 1; i >= 0; i--) { const q = st.items[i]; if (q.z > SV.z + 200 || q.z < SV.z - 2) continue; if (q.k === 'pad') SLDmesh.mark('pad', q.z - 2.4, q.z + 4.6, q.a - 0.34, q.a + 0.34, [1, 1, 1], 0.86 + 0.14 * Math.sin(t * 9)); else if (q.k === 'gap') for (let j = 3; j >= 0; j--) { const z = q.z - 3.4 - j * 4, on = (Math.floor(t * 7) + j) % 4 === 0; SLDmesh.mark('chev', z, z + 2.4, -0.66, 0.66, on ? [1.5, 1.35, 1.1] : [1, 1, 1], 0.92); } }
  },
  aim(st, q, p, t) { const b = st.b, dz = q.z - b.z; if (dz < 5 || dz > 52 || Math.abs(sldWrap(b.a - q.a)) * SLD.R > 4.4 || st.ph !== 'ride') return; const r = clamp(p[2] * 0.95, 10, 62); ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(t * 1.6); ctx.lineCap = 'round'; for (const [col, w] of [['#2b2026', 5.4], ['#f6ead0', 3.4], [PCOL[0], 1.6]]) { ctx.strokeStyle = col; ctx.lineWidth = w; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(0, 0, r, i * 1.571, i * 1.571 + 0.8); ctx.stroke(); } } ctx.restore(); },
  yetiDraw(st, t) {
    const y = st.yeti; if (y.z < SV.z + 4 || !(y.on || y.hp <= 0 || y.t < 1.2 || y.z > st.b.z + 30)) return; const f = y.gone || 0, h = f ? f * 9 - f * f * 2.4 : y.t < 1.2 ? 0 : Math.abs(Math.sin(t * 5)) * 0.12, p = SV.at(y.z, y.a, h), up = SV.at(y.z, y.a, h + 1), rot = Math.atan2(up[0] - p[0], p[1] - up[1]) + (f ? f * 9 : Math.sin(t * 2.3) * 0.06), pose = f || y.hurt > 0 ? 2 : y.wind > 0.05 ? 1 : 0, g = SV.at(y.z, y.a, 0), jig = y.hurt > 0 ? Math.sin(t * 60) * p[2] * 0.06 : 0;
    SLDput.at('shade', g, 1.9, y.z, { rot, a: 0.85, lift: 0.3 }); SLDput.at('yeti' + pose, [p[0] + jig, p[1], p[2]], 1, y.z, { rot, lit: 0.08 }); if (y.hp > 0 && y.on) { this.aims.push([st, y, SV.at(y.z, y.a, 2), t]); }
  },
  // without the graphics card: the run in plain tones, a little of the air on them, and the same painted things
  flat(st, D) {
    const M = SLDmesh, pen = Quill.raw(ctx), things = SLDput.L.sort((p, q) => q[3] - p[3]), stand = z => { let k = 0; while (k < things.length && things[k][3] > z) k++; if (k) SLDput.onPage(things.splice(0, k)); }; M.D = D; M.sample(); pen.lineWidth = 1.4; pen.lineJoin = 'round'; const tone = (s, c, k) => { const f = s.fog; pen.strokeStyle = pen.fillStyle = sldHex([0, 1, 2].map(i => c[i] * k[i] * (1 - f) + s.F[i] * f)); }, P = (s, x, y) => SV.pt(s.x + x, s.y + y, s.d), quad = (A, B, p, q) => { const L = [P(A, p[0], p[1]), P(A, q[0], q[1]), P(B, q[0], q[1]), P(B, p[0], p[1])]; pen.beginPath(); for (const v of L) pen.lineTo(v[0], v[1]); pen.closePath(); pen.fill(); pen.stroke(); }, sn = [0.93, 0.93, 0.9], ic = [0.78, 0.88, 0.92];
    for (let i = M.n - 1; i > 0; i--) { const A = M.S[i], B = M.S[i - 1]; stand(A.z); /* what stands behind this piece of the ground, before it */ const z = (A.z + B.z) / 2, tube = sldTube(z); if (B.d < 0.7) continue; if (tube) { for (let j = 0; j < 16; j++) { tone(A, A.ice, [0.2, 0.42, 0.52].map(v => v * (0.8 + (j * 7 % 5) * 0.09))); quad(A, B, SLD_CAVE[j * 2], SLD_CAVE[j * 2 + 2]); } continue; }
      const gap = SLD_GAPS(z), a = A.look[0], g = SLD_GROUND[a], w = gap ? sldPitW(z) : 0; for (const s of [-1, 1]) { tone(A, A.snow, sn.map(v => v * (s < 0 ? 1 : 0.92))); for (let j = 6; j >= 0; j--) if (g[j + 1][0] > w) quad(A, B, [s * Math.max(w, g[j][0]), g[j][1]], [s * g[j + 1][0], g[j + 1][1]]); if (sldCliffs(z)) { tone(A, A.rock, [0.5, 0.54, 0.6]); quad(A, B, [s * 8.8, 2], [s * 14, 30]); } if (!gap) { tone(A, A.snow, [0.98, 0.98, 0.95]); quad(A, B, [s * 4.26, 2.4], [s * 4.8, 2.9]); quad(A, B, [s * 4.8, 2.9], [s * 5.9, 2.4]); if (z > SLD_BOARDS) { tone(A, A.snow, [0.6, 0.36, 0.3]); quad(A, B, [s * 5.02, 3.1], [s * 5.02, 3.9]); } } else { tone(A, A.rock, [0.3, 0.38, 0.46]); quad(A, B, [s * w, 2.2], [s * w, -12]); } }
      if (gap) { tone(A, A.rock, [0.2, 0.34, 0.42]); quad(A, B, [-w, -12], [w, -12]); } else for (let j = 0; j < 8; j++) { tone(A, A.ice, ic.map(v => v * (1.06 - Math.abs(j - 2.5) * 0.045))); quad(A, B, SLD_ICE[j * 2], SLD_ICE[j * 2 + 2]); } }
    stand(-1e9);
  },

  // ----- the sled and the two on it
  sledDraw(st, t) {
    const b = st.b, air = b.air > 0 ? this.airH(b) : 0, h0 = sldHopH(b.hop[0]) + air, h1 = sldHopH(b.hop[1]) + air, A = b.a, P = (dz, h) => SV.at(b.z + dz, A, h), g = P(0, 0), u = P(0, 1), q = g[2], base = Math.atan2(u[0] - g[0], g[1] - u[1]), rot = base + b.tilt * 0.7, sq = 1 - b.kick * 0.12, look = i => b.look[i] > 0 || st.home, G0 = SLD_GAPS(b.z), bump = st.ph === 'ride' && !air && b.crash <= 0 ? Math.sin(t * 47) * 0.012 * q : 0;
    if (!G0) { const s = P(0.3, 0); ctx.globalAlpha = 0.9; this.pic('shade', s[0], s[1], s[2] / 50 * 1.24 * (1 + air * 0.06), base, 1, 1.25); ctx.globalAlpha = 1; } if (b.crash > 0) { this.tumble(st, t, g, q, base); return; }
    const S = (key, dz, h) => { const p = P(dz, h); this.pic(key, p[0], p[1] + bump, p[2] / 100, rot, 1, sq); };
    // the nose, the floor of it, the back
    S('sled0', 2.1, h0 + 0.02); const n = P(2.1, h0 + 0.15), e = P(0, h1 + 0.2), c2 = Math.cos(rot), s2 = Math.sin(rot), w0 = n[2] * 0.6, w1 = e[2] * 0.82, L = [[n[0] - w0 * c2, n[1] - w0 * s2], [n[0] + w0 * c2, n[1] + w0 * s2], [e[0] + w1 * c2, e[1] + w1 * s2], [e[0] - w1 * c2, e[1] - w1 * s2]]; ctx.fillStyle = '#5b2f26'; ctx.strokeStyle = '#2a1614'; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.beginPath(); for (const p of L) ctx.lineTo(p[0], p[1]); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(226,170,128,0.5)'; ctx.lineWidth = 1.4; for (const k of [0.25, 0.5, 0.75]) { ctx.beginPath(); ctx.moveTo(L[0][0] + (L[1][0] - L[0][0]) * k, L[0][1] + (L[1][1] - L[0][1]) * k); ctx.lineTo(L[3][0] + (L[2][0] - L[3][0]) * k, L[3][1] + (L[2][1] - L[3][1]) * k); ctx.stroke(); }
    const tail = () => S('sled1', -0.35, h1); if (st.ph === 'push') { this.riders(st, t, P, rot, 0); tail(); this.riders(st, t, P, rot, 1); return; }
    this.rider(st, 0, P(1.3, h0 + 0.66), rot, t, look(0)); this.rider(st, 1, P(-0.1, h1 + 0.62), rot, t, look(1)); tail(); if (b.ch > 0.03) { const m = P(0, h1 + 2.5); HUD.meter(m[0], m[1], 92, b.ch, b.ch > 0.85 ? '#d9a441' : '#7fb8c8'); }
  },
  // Pip or Bo from behind, in the hero's own px (a body is 23 x 26, the seat at 0, 0). hands: where they are; run: a step of the legs
  behind(id, o) {
    const s = HERO_SKIN[id], h = 26 * (o.sy || 1), t = o.t; ctx.lineJoin = 'round'; const arms = () => { for (const [k, p] of (o.hands || []).entries()) this.arm((k ? 1 : -1) * 10.5, -h * 0.42, p[0], p[1], id); }; if (o.run !== undefined) { for (const k of [0, 1]) this.boot(k ? 5 : -5, Math.max(0, Math.sin(o.run + k * 3.14)), id); if (o.fore) arms(); } this.pic('back' + id, 0, 0, 1 / 6, 0, 1, o.sy || 1);
    if (o.snow) for (const [x, y, r, i] of [[-6, -h - 1, 0.22, 0], [3, -h - 3, 0.26, 1], [8, -h * 0.9, 0.18, 2]]) this.pic('puff' + i, x, y, r); if (!id) this.pic('sprout', 0, -h * 1.12, 1 / 6, Math.sin(t * 13) * 0.16 - (o.lean || 0) * 0.3); if (!o.fore) arms();
  },
  // a boot from behind: the heel on the ground, or the sole as it kicks up
  boot(x, up, id) { const ink = id ? '#1c2740' : '#3a1a12', y = 3.6 - up * 6; ctx.strokeStyle = ink; ctx.lineJoin = 'round'; ctx.lineWidth = 6.4; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(x, -5); ctx.lineTo(x, y - 3); ctx.stroke(); ctx.strokeStyle = HERO_SKIN[id].lo; ctx.lineWidth = 4.4; ctx.stroke(); ctx.lineWidth = 1.1; ctx.strokeStyle = ink; ctx.fillStyle = id ? '#6b4a34' : '#4c3a36'; ctx.beginPath(); ctx.moveTo(x - 3.6, y - 4.6); ctx.lineTo(x + 3.6, y - 4.6); ctx.quadraticCurveTo(x + 4.6, y - 1, x + 3.9, y + 0.6 + up * 2.4); ctx.quadraticCurveTo(x, y + 1.6 + up * 3.6, x - 3.9, y + 0.6 + up * 2.4); ctx.quadraticCurveTo(x - 4.6, y - 1, x - 3.6, y - 4.6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e6dcc4'; ctx.beginPath(); ctx.rect(x - 4, y - 5.8, 8, 2); ctx.fill(); ctx.stroke(); if (up > 0.25) { ctx.fillStyle = '#2b2326'; ctx.beginPath(); ctx.ellipse(x, y + up * 1.6, 3, 0.8 + up * 2, 0, 0, 6.3); ctx.fill(); ctx.stroke(); } else { ctx.beginPath(); ctx.moveTo(x - 3.7, y - 0.6); ctx.lineTo(x + 3.7, y - 0.6); ctx.stroke(); } },
  // an arm with a mitten, bent a little at the elbow
  arm(x0, y0, x1, y1, id) { const s = HERO_SKIN[id], ink = id ? '#1c2740' : '#3a1a12', col = id ? '#4f7fb4' : '#d5682f', d = Math.hypot(x1 - x0, y1 - y0) || 1, e = Math.sign(x1 || 1) * 1.6, mx = (x0 + x1) / 2 + e, my = (y0 + y1) / 2 + 1, a = Math.atan2(y1 - my, x1 - mx); ctx.lineCap = ctx.lineJoin = 'round'; for (const [w, q] of [[5.4, ink], [3.3, col]]) { ctx.strokeStyle = q; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke(); } ctx.save(); ctx.translate(x1, y1); ctx.rotate(a); ctx.fillStyle = id ? '#e9dfc6' : '#efe4c8'; ctx.strokeStyle = ink; ctx.lineWidth = 1.05; ctx.beginPath(); ctx.ellipse(2.2, 0, 4, 3.3, 0, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(1.6, -2.9, 1.9, 1.2, -0.5, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.fillStyle = BSD.team[id]; ctx.beginPath(); ctx.rect(-2.6, -2.7, 2.2, 5.4); ctx.fill(); ctx.stroke(); ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(2.4, 1.6); ctx.lineTo(5.2, 0.9); ctx.moveTo(1.6, 0.4); ctx.lineTo(4.4, -0.4); ctx.stroke(); ctx.restore(); },
  // one rider in the sled: leaning, ducking, throwing, hands up in the air, or looking round at us
  rider(st, i, p, rot, t, turned) {
    const b = st.b, s = p[2] / 24, side = i ? 0.44 : -0.44, lean = b.lean[i] * (b.dizzy[i] > 0 ? 0 : 1), duck = b.duck[i], air = b.air > 0; ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(rot); ctx.translate(side * p[2], 0); ctx.rotate(lean * 0.42 + (b.dizzy[i] > 0 ? Math.sin(t * 16) * 0.16 : 0)); ctx.translate(lean * p[2] * 0.1, 0); ctx.scale(s, s); const thr = i === 0 && b.thr && st.T - b.thr < 0.26 ? (st.T - b.thr) / 0.26 : -1, wave = Math.sin(t * 13 + i * 2) * 2;
    if (turned || b.dizzy[i] > 0.1) { const up = b.dizzy[i] > 0 ? [[-14, -6], [14, -6]] : [[-15, -28 + wave], [15, -28 - wave]]; GAMES.hero(i, 0, 0, { face: 0, pose: 'sit', shade: false, vx: 0, mood: b.dizzy[i] > 0 ? 'dizzy' : st.home ? 'happy' : air ? 'wow' : 'happy', stun: b.dizzy[i] > 0.1, hands: up }); up.forEach((q, k) => this.arm(k ? 9.5 : -9.5, -11, q[0], q[1], i)); }
    else this.behind(i, { t, sy: 1 - duck * 0.42, lean, snow: b.snow && st.T - b.snow < 1.4, hands: air || b.boost > 0.5 && i === 0 && !duck ? [[-16, -29 + wave], [16, -29 - wave]] : thr >= 0 ? [[-13, -8], [15 + thr * 6, -34 + thr * 26]] : i && b.drift > 0 ? [[-18, -2], [18, -2]] : [[-14, -7], [14, -7]] });
    ctx.restore();
  },
  riders(st, t, P, rot, back) { // at the start: running behind, then a leap into the seat
    const b = st.b; [0, 1].forEach(i => { const u = b.in[i] ? Math.min(1, b.in[i] / 0.45) : 0, s0 = P(-0.55, 0), s1 = P(i ? -0.1 : 1.3, 0.64), x0 = (i ? 1 : -1) * 1.15, x1 = i ? 0.44 : -0.44; if ((u > 0.5 ? 0 : 1) !== back) return; const q = s0[2] + (s1[2] - s0[2]) * u, x = (x0 + (x1 - x0) * u) * q, y = s0[1] + (s1[1] - s0[1]) * u - Math.sin(u * 3.14) * q * 1.3, s = q / 24, last = st.push[i], hit = st.T - (last[2] === undefined ? -9 : last[2]) < 0.2; if (!u) { ctx.globalAlpha = 0.8; this.pic('shade', s0[0] + x, s0[1], q / 50 * 0.6, rot); ctx.globalAlpha = 1; } ctx.save(); ctx.translate(s0[0] + (s1[0] - s0[0]) * u + x, y - (hit ? 3 : 0)); ctx.rotate(rot); ctx.scale(s, s); if (u >= 1) this.behind(i, { t, hands: [[-14, -7], [14, -7]] }); else this.behind(i, { t, run: u ? 1 : b.z * 2.6 + i * 1.6, sy: hit ? 0.88 : 1, fore: !u, hands: u ? [[-16, -28], [16, -28]] : i ? [[-18, -15], [-6, -17]] : [[6, -17], [18, -15]] }); ctx.restore(); });
  },
  // the crash: the sled spins, both roll along as snowballs, and out of the last puff they sit in it again
  tumble(st, t, g, q, base) {
    const b = st.b, u = 1 - b.crash / b.cT, s = q / 24, fall = b.gate && b.gate.k === 'gap', dx = fall ? 0 : (b.gate ? 0 : b.side) * u * 2.2 * q, dy = fall ? u * u * 4 * q : -Math.abs(Math.sin(u * 7)) * (1 - u) * q * 1.3; ctx.save(); ctx.translate(g[0] + dx, g[1] + dy - q * 0.5); ctx.rotate(base + u * 13 * b.side); this.pic('sled1', 0, q * 0.6, q / 100); ctx.restore();
    for (const i of [0, 1]) { const a = u * (15 + i * 3) * (i ? -1 : 1), x = g[0] + dx * (1.1 + i * 0.3) + (i ? 1 : -1) * q * (0.7 + u * 1.5), y = g[1] + (fall ? dy * 0.8 : 0) - q * 0.6 - Math.abs(Math.sin(u * (8 + i * 2))) * q * 1.2 * (1 - u * 0.6), r = q * (0.35 + u * 0.55); ctx.save(); ctx.translate(x, y); ctx.rotate(a); this.pic('ball', 0, r * 66 / 62, r / 62); ctx.translate(0, s * 9 - r * 0.45); GAMES.hero(i, 0, 0, { s: s * 0.92, face: 0, pose: 'crouch', shade: false, vx: 0, mood: 'dizzy', hands: [[-15, -26], [15, -26]] }); ctx.restore(); }
    if (u > 0.78) { const k = (u - 0.78) / 0.22; ctx.fillStyle = `rgba(240,242,238,${k * 0.96})`; ctx.fillRect(0, 0, W, H); }
  },
  // snow thrown up behind the runners, in the space of the track
  spray(st) {
    const b = st.b, L = SV.sp || (SV.sp = []); if (SV.spS !== st) { L.length = 0; SV.spS = st; } const n = G.mode !== 'play' || b.air > 0 || b.crash > 0 || b.v < 5 ? 0 : b.drift > 0 ? 5 : b.v > 36 ? 3 : 2; for (let i = 0; i < n && L.length < 150; i++) { const s = i & 1 ? 1 : -1; L.push({ z: b.z - 0.5, a: b.a + s * 0.19, h: 0.05, w: (s * 0.35 - b.w * 0.6 + (Math.random() - 0.5) * 0.4), v: 1.6 + Math.random() * (b.drift > 0 ? 4.4 : 2), f: b.v * (0.86 + Math.random() * 0.08), t: 0, r: 0.1 + Math.random() * 0.16, i: L.length % 3 }); }
    const dt = 1 / 60; for (const p of L) { p.t += dt; p.z += p.f * dt; p.a += p.w * dt; p.h += p.v * dt; p.v -= 9 * dt; } SV.sp = L.filter(p => p.t < 0.8 && p.h > -0.05 && p.z > SV.z + 1); for (const p of SV.sp) { const [x, y, q] = SV.at(p.z, p.a, p.h), r = Math.min(p.r * q * (0.5 + p.t * 2.2), 46); ctx.globalAlpha = 0.9 * (1 - p.t / 0.8); if (p.r > 0.17) this.pic('puff' + p.i, x, y, r / 34, p.t * 3 + p.i); else { ctx.fillStyle = '#fbfaf2'; circle(x, y, r * 0.3); ctx.fill(); } } ctx.globalAlpha = 1;
  },
  drawTop() {
    const st = G.mst, b = st.b, t = reduceMotion ? 0 : G.clock; if (!b) return; const tube = sldTube(b.z); // snow comes at the lens, streaks in the rush
    ctx.lineCap = 'round'; const n = tube ? 22 : 110, fly = clamp(b.v / 30, 0.05, 1.6); for (let i = 0; i < n; i++) { const h = hash(i, 31), X = SV.x[1] + ((h >>> 0) % 1000 / 1000 - 0.5) * (tube ? 8 : 30), Y = tube ? 1 + ((h >>> 10) % 1000) / 1000 * 8 : -1 + (((h >>> 10) % 1000) / 1000 * 16 - t * 1.4 % 16 + 32) % 16, d = 1.4 + ((((h >>> 20) * 7.31 - SV.z * 0.94) % 44) + 44) % 44, p = SV.pt(X, SV.y[1] + Y, d), e = SV.pt(X, SV.y[1] + Y, d + 0.9 * fly); if (p[0] < -40 || p[0] > W + 40 || p[1] < -40 || p[1] > H + 40) continue; ctx.strokeStyle = tube ? `rgba(206,236,238,${0.42 * (1 - d / 46)})` : `rgba(252,250,240,${0.78 * (1 - d / 48)})`; ctx.lineWidth = clamp(p[2] * 0.034, 0.7, 5); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(e[0], e[1] - 0.1); ctx.stroke(); }
    if (b.boost > 0) { const k = Math.min(1, b.boost * 2), f = Math.floor(t * 14); ctx.fillStyle = `rgba(252,248,232,${0.36 * k})`; ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i * 0.2618 + ((hash(i, f) >>> 2) % 100) / 500, r0 = 320 + (hash(i, 3 + f) >>> 2) % 130, r1 = 640, w = 0.006 + ((hash(i, f + 5) >>> 2) % 10) / 1200, x = (r, q) => 480 + Math.cos(a + q) * r * 1.2, y = (r, q) => 250 + Math.sin(a + q) * r * 0.8; ctx.moveTo(x(r0, 0), y(r0, 0)); ctx.lineTo(x(r1, w), y(r1, w)); ctx.lineTo(x(r1, -w), y(r1, -w)); ctx.closePath(); } ctx.fill(); }
    for (const g of st.loose) { ctx.globalAlpha = 1 - g.t / 1.2; this.pic('gem', g.x, g.y, 0.3, g.t * 5); } ctx.globalAlpha = 1;
    if (st.home) { const u = st.T - st.home; /* the judges hop up on the snow beside the ice, where one can stand */ for (const [i, s, dz] of [[2, -1, 10], [1, 1, 5.4], [0, -1, 3.4]]) { const k = clamp((u - 0.2 - i * 0.12) / 0.5, 0, 1), p = SV.by(b.z + dz, s * (5.2 + (1 - k) * 0.7), 2.86 + Math.sin(k * 3.1416) * 0.9); if (!k) continue; this.pic('shade', p[0], p[1], p[2] / 50 * 0.7); GAMES.judge(ctx, i, p[0], p[1] + 2, p[2] / 34, u > 0.8 + i * 0.35 ? { str: st.crashes < 2 ? '10' : st.crashes < 5 ? '9' : '8' } : null, t); } }
  },
  hud() {
    const st = G.mst, b = st.b, T = st.tr; if (G.mode !== 'play') return; HUD.count(0, (c, x, y) => { const sp = sldArt('gem'); if (!sp.wait) c.drawImage(sp, x - 8, y - 13, 17, 26.4); }, st.gems);
    // how far down the mountain: a rail with a notch where each part begins
    if (!st.end) { const x0 = 330, w = 300, y = 24, u = clamp(b.z / SLD.fin, 0, 1); pill(x0 - 18, y - 13, w + 36, 26); ctx.fillStyle = 'rgba(28,18,14,0.6)'; rr(x0, y - 3, w, 6, 3); ctx.fill(); ctx.fillStyle = '#cfe0e0'; rr(x0, y - 3, Math.max(6, w * u), 6, 3); ctx.fill(); SLD.parts.forEach((q, i) => { if (!i || q.z > 1e8) return; ctx.fillStyle = b.z > q.z ? '#f4e9cc' : '#8a7a68'; ctx.strokeStyle = '#2b1d18'; ctx.lineWidth = 1.4; circle(x0 + w * q.z / SLD.fin, y, 4); ctx.fill(); ctx.stroke(); }); this.pic('sled1', x0 + w * u, y + 9, 0.17); }
    if (st.yeti && st.yeti.on && st.yeti.hp > 0) { const x0 = 480 - 86, y = 62; pill(x0, y - 11, 172, 22); for (let i = 0; i < 10; i++) { ctx.fillStyle = i < st.yeti.hp ? '#e9ebe4' : 'rgba(28,18,14,0.55)'; ctx.strokeStyle = '#2b1d18'; ctx.lineWidth = 1.3; circle(x0 + 14 + i * 16, y, 5.4); ctx.fill(); ctx.stroke(); } }
    const at = i => { const [x, y] = SV.at(b.z + (i ? -0.1 : 1.25), b.a, 0.4), s = (i ? 0.44 : -0.44) * SLD.D / SV.back; return { at: [x + s + (i ? 58 : -58), y - 100] }; }, both = (w, s) => { HUD.prompt(0, w, s, at(0)); HUD.prompt(1, w, s, at(1)); };
    if (st.ph === 'push') { const u = ((st.T + SLD.beat / 2) % SLD.beat) / SLD.beat - 0.5, r = 26 + Math.max(0, -u) * 70; for (const i of [0, 1]) { const [x, y] = SV.at(b.z - 0.55, 0, 0.6), X = x + (i ? 1.15 : -1.15) * SLD.D / 8.2, Y = y - 128; if (b.in[i]) continue; if (b.z > 46) { HUD.prompt(i, 'jump', 'Jump in!', { at: [X, Y + 30] }); continue; } HUD.prompt(i, 'act', 'On the beat', { at: [X, Y + 30] }); const cx = X + (i ? 92 : -92), cy = Y + 74; ctx.strokeStyle = '#2b1d18'; ctx.lineWidth = 6; circle(cx, cy, r); ctx.stroke(); ctx.strokeStyle = Math.abs(u) < 0.25 ? '#e8bd5c' : '#f2e8d0'; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = PCOL[i]; circle(cx, cy, 20 + (Math.abs(u) < 0.12 ? 5 : 0)); ctx.fill(); ctx.strokeStyle = '#2b1d18'; ctx.lineWidth = 2.5; ctx.stroke(); } return; }
    if (st.ph === 'end') { if (b.v > 4) both('down', 'Brake!'); return; } if (b.crash > 0 || b.air > 0) return;
    const n = T && st.items.find(q => !q.hit && q.z > b.z + 1 && (q.k === 'log' || q.k === 'gap' || q.k === 'beam')); if (n && n.z - b.z < (n.k === 'gap' ? 60 : 44)) { const near = n.z - b.z < b.v * 0.42; if (n.k === 'beam') both('down', 'Duck!'); else both('jump', near ? 'Now!' : 'Jump together'); return; }
    const c = sldBend(T, b.z + 14); if (c && b.z < 700 && Math.abs(b.a) > 0.34) { const d = b.a > 0 ? 'left' : 'right', s = b.a > 0 ? -1 : 1; for (const i of [0, 1]) if (b.lean[i] * s < 0.5) HUD.prompt(i, d, 'Lean!', at(i)); } else if (c && c.red && !(b.drift > 0) && b.ch <= 0) HUD.prompt(1, 'act', 'Hold to drift', at(1)); if (b.ch > 0.85 && b.drift > 0) HUD.prompt(1, 'act', 'Let go!', at(1)); if (st.yeti && st.yeti.on && st.yeti.hp > 5 && b.cd <= 0) HUD.prompt(0, 'act', 'Snowball!', at(0)); else if (b.z < 640 && st.items.some(q => q.k === 'man' && !q.hit && q.z > b.z + 8 && q.z < b.z + 45)) HUD.prompt(0, 'act', 'Snowball!', at(0));
  },
});
