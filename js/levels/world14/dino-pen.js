/* Pip & Bo - World 14's own pen (Dec 2026): what the hand-drawn dinosaurs, rocks and plants of Dino Valley are made with.
   js/quill.js has the pen, the brush and the hatching; this adds bodies with weight.

     DPEN.shape([[x, y], [x, y, 1], ...])     a smooth outline through points, clockwise; a third value = a corner
     DPEN.volume(P, o)                        how light a body of that outline is everywhere, as if it were blown up round:
                                              o.lumps: [[x, y, rx, ry, turned, how high]] adds a muscle (a negative one a hollow),
                                              o.folds: [[x, y, x, y, ...], ...] skin folds along lines, o.round: 1 how round
     DPEN.skin(c, P, col, o)                  a finished body part: gouache in six tones that follow the volume, a belly, marks,
                                              scales, hatching in the shadow, ink. o: { belly, bellyP: path, marks: [[col, how
                                              strong, g => paint in black], ...], scale: size (0 = none), flow: which way it lies,
                                              folds, lumps, edges: [[from, to], ...] = ink only between these points of the shape
                                              (where it goes on into the next part it has no line), or
                                              fade: [[x, y, r], ...] = there it goes on into the next part: no line and no rounding off, w, seed,
                                              fine: 3 = it is shown three times as big, so thinner lines and more, smaller scales }
     DPEN.pic(key, box, paint, k)             a part as a kept picture, box = [left, up, right, down] round its joint
     DPEN.k(z)                                how sharp a picture has to be that is drawn z times as big in this level
     DPEN.put(c, pic, x, y, turn, sx, sy)     laid down at a joint
     DPEN.limb(c, pic, len, a, b, w)          stretched from joint a to joint b (it was painted hanging down from 0, 0, len long)
     DPEN.tube(c, pts, col, o)                a neck or tail that bends as it likes, [[x, y, r], ...]: its hide is painted once and
                                              laid along the curve in slices, the shadow and the ink are put on live
   Colours are what they are (Quill.pure); DPEN.T(col) turns an old candy colour into paint. */
'use strict';

const DPEN = {
  INK: '#231a1b',
  T: c => hexOf(Quill.tone(hexOf(c))),
  shape(pts, open) {
    const n = pts.length, q = [], k = [], at = [], m1 = open ? n - 1 : n, P = new QuillPath(), g = i => pts[open ? clamp(i, 0, n - 1) : (i + n * 2) % n];
    for (let i = 0; i < m1; i++) {
      const b = g(i), c = g(i + 1), a = b[2] ? b : g(i - 1), d = c[2] ? c : g(i + 2), m = clamp(Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 3), 2, 26); at.push(q.length / 2);
      for (let j = 0; j < m; j++) { const t = j / m, t2 = t * t, t3 = t2 * t; q.push(0.5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t3), 0.5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * t3)); k.push(!j && b[2] ? 1 : 0); }
    }
    if (open) { at.push(q.length / 2); q.push(pts[n - 1][0], pts[n - 1][1]); k.push(1); } P.s.push({ q, k, z: !open }); P.at = at; return P;
  },
  // the piece of an outline between two of its points
  part(P, i, j) { const { q } = P.s[0], n = q.length / 2, a = P.at[i], b = P.at[j % P.at.length], o = []; for (let k = a; ; k = (k + 1) % n) { o.push(q[k * 2], q[k * 2 + 1]); if (k === b && o.length > 2) break; if (o.length > n * 2 + 2) break; } return o; },
  edge(c, P, i, j, w, col, seed = 1, wob = 0.2) { const { q } = P.s[0]; let area = 0; for (let a = 0, n = q.length / 2; a < n; a++) { const b = (a + 1) % n; area += q[a * 2] * q[b * 2 + 1] - q[b * 2] * q[a * 2 + 1]; } const sg = area > 0 ? 1 : -1, [lx, ly] = Quill.LIGHT; Quill.line(c, this.part(P, i, j), w, col, { seed, wob, a: 0.08, b: 0.14, side: (nx, ny) => clamp(1 + (nx * lx + ny * ly) * sg * 0.5, 0.4, 1.6) }); },

  // ----- weight
  mask(P, box, n, paint) { const w = Math.max(3, Math.ceil(box[2] * n)), h = Math.max(3, Math.ceil(box[3] * n)), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true }); g.setTransform(n, 0, 0, n, -box[0] * n, -box[1] * n); g.fillStyle = g.strokeStyle = '#000'; g.lineCap = g.lineJoin = 'round'; if (P) { P.on(g); g.fill(); } if (paint) paint(g); const d = g.getImageData(0, 0, w, h).data, A = new Float32Array(w * h); for (let i = 0; i < A.length; i++) A[i] = d[i * 4 + 3] / 255; return { A, w, h }; },
  volume(P, o = {}) {
    const b = P.box(), J = o.fade || [], pad = 3 + (J.length ? Math.max(...J.map(q => q[2])) * 0.9 : 0), box = [b[0] - pad, b[1] - pad, b[2] + pad * 2, b[3] + pad * 2], n = o.n || clamp(280 / Math.max(b[2], b[3]), 0.4, 3.4), M = this.mask(P, box, n), { A, w, h } = M, U = J.length ? this.mask(P, box, n, g => { for (const [x, y, r] of J) { g.beginPath(); g.arc(x, y, r * 0.8, 0, 6.3); g.fill(); } }).A : A, m = Math.min(b[2], b[3]) * n, Z = new Float32Array(w * h), round = o.round === undefined ? 1 : o.round;
    // blown up: the more a place lies inside, whichever distance one looks from, the higher it stands
    for (const [r, k] of [[0.06, 0.5], [0.14, 0.9], [0.28, 1.4]]) { const B = QForm.blur(U.slice(), w, h, Math.max(1, m * r)); for (let i = 0; i < Z.length; i++) if (U[i] > 0.02) { const v = clamp(B[i] * 2 - 1, 0, 1); Z[i] += Math.sqrt(1 - (1 - v) * (1 - v)) * m * r * k * 1.9; } }
    for (const [x, y, rx, ry, a = 0, up = 0.4] of o.lumps || []) { const co = Math.cos(a), si = Math.sin(a), R = Math.max(rx, ry) * n * 1.05, X = (x - box[0]) * n, Y = (y - box[1]) * n, k = Math.min(rx, ry) * n * up; for (let j = Math.max(0, Math.floor(Y - R)); j <= Math.min(h - 1, Y + R); j++) for (let i = Math.max(0, Math.floor(X - R)); i <= Math.min(w - 1, X + R); i++) { const dx = i - X, dy = j - Y, u = (dx * co + dy * si) / (rx * n), v = (dy * co - dx * si) / (ry * n), d = u * u + v * v; if (d < 1) Z[j * w + i] += k * Math.sqrt(1 - d) * (1 - d * 0.35); } }
    if (o.folds) { const F = this.mask(null, box, n, g => { for (const q of o.folds) { g.lineWidth = o.foldW || 2; g.beginPath(); const e = Quill.curve(q); g.moveTo(e[0], e[1]); for (let i = 2; i < e.length; i += 2) g.lineTo(e[i], e[i + 1]); g.stroke(); } }).A; const B = QForm.blur(F, w, h, Math.max(1, n * 0.9)); for (let i = 0; i < Z.length; i++) Z[i] -= B[i] * n * (o.foldD || 3); }
    QForm.blur(Z, w, h, Math.max(1, n * 0.8)); const V = new Float32Array(w * h).fill(-1);
    for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k++) { if (A[k] < 0.02) continue; const gx = (Z[k + (x < w - 1 ? 1 : 0)] - Z[k - (x ? 1 : 0)]) * 0.5 * round, gy = (Z[k + (y < h - 1 ? w : 0)] - Z[k - (y ? w : 0)]) * 0.5 * round, l = Math.sqrt(1 + gx * gx + gy * gy); V[k] = clamp(0.3 + ((-gx * 0.42 + gy * 0.68 + 0.6) / l) * 0.62 + (o.lift || 0), 0, 1); }
    const ix = (X, Y) => { const i = Math.round((X - box[0]) * n), j = Math.round((Y - box[1]) * n); return i < 0 || j < 0 || i >= w || j >= h ? -1 : j * w + i; };
    return { w, h, n, x0: box[0], y0: box[1], V, A, box, at: (X, Y) => { const k = ix(X, Y); return k < 0 ? -1 : V[k]; } };
  },
  // six tones of one colour, warm in the light and a little violet in the shade
  ramp(col, o = {}) { const w = o.warm || '#ffe2a6', d = o.cool || '#241a2c'; return [qMix(col, d, 0.68), qMix(col, d, 0.46), qMix(col, d, 0.22), hexOf(col), qMix(col, w, 0.3), qMix(col, w, 0.56)]; },
  _lut(ramp) { const c = ramp.map(q => qRgba(hexOf(q))), m = c.length - 1, L = new Uint8Array(65 * 3); for (let i = 0; i <= 64; i++) { const t = i / 64 * m, a = Math.min(m - 1, Math.floor(t)), f = t - a, u = clamp((f - 0.5) / 0.44 + 0.5, 0, 1), s = u * u * (3 - 2 * u) * 0.66 + f * 0.34; for (let k = 0; k < 3; k++) L[i * 3 + k] = c[a][k] + (c[a + 1][k] - c[a][k]) * s; } return L; },
  // lay the tones on. fields: [[ramp or colour, strength, g => paint where, in black], ...]
  wash(c, H, ramp, fields = [], o = {}) {
    const { w, h, V, n, box } = H, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h), d = im.data, L0 = this._lut(ramp), F = fields.map(([r, k, fn, soft]) => { const M = this.mask(null, box, n, fn).A; return [this._lut(Array.isArray(r) ? r : this.ramp(r)), k, soft ? QForm.blur(M, w, h, soft * n) : M]; });
    const s1 = (o.grain || 0.1) / n, s2 = s1 * 3.3, sd = (o.seed || 1) * 5.3, rag = o.rag === undefined ? 0.13 : o.rag, co = Math.cos(o.flow || 0), si = Math.sin(o.flow || 0);
    for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k++) {
      if (V[k] < 0) continue; const u = x * co + y * si, v = y * co - x * si, N = QForm.n2(u * s1 * 0.6 + sd, v * s1 * 1.8 + sd) * 0.62 + QForm.n2(u * s2 * 0.6, v * s2 * 1.9 + sd) * 0.38 - 0.5, t = clamp(Math.round((V[k] + N * rag * 2) * 64), 0, 64) * 3, j = k * 4; let r = L0[t], G2 = L0[t + 1], b = L0[t + 2];
      for (const [L, al, M] of F) { const a = clamp(M[k] * al * (1 + N * 0.5), 0, 1); if (a > 0.01) { r += (L[t] - r) * a; G2 += (L[t + 1] - G2) * a; b += (L[t + 2] - b) * a; } } d[j] = r; d[j + 1] = G2; d[j + 2] = b; d[j + 3] = 255;
    }
    g.putImageData(im, 0, 0); const sm = c.imageSmoothingEnabled; c.imageSmoothingEnabled = true; c.drawImage(cv, H.x0, H.y0, w / n, h / n); c.imageSmoothingEnabled = sm;
  },
  // scales: little hooks in rows, only where the light grazes them, in patches
  scales(c, H, s, ink, lite, o = {}) {
    const [x, y, w, h] = H.box, A = [], B = [], R = Brush.rng(o.seed || 3), f = o.flow || 0; for (let j = 0; j * s * 0.8 < h; j++) for (let i = 0; i * s < w; i++) {
      const X = x + (i + (j & 1) * 0.5 + R(-0.12, 0.12)) * s, Y = y + (j + R(-0.12, 0.12)) * s * 0.8, v = H.at(X, Y); if (v < 0 || H.at(X + s, Y) < 0 || H.at(X - s, Y) < 0) continue; const p = QForm.n2(X * 0.055 + (o.seed || 1) * 3, Y * 0.055) - 0.42 + (o.more || 0) - Math.abs(v - 0.5) * 0.5; if (p < 0 || R() > p * 7) continue; if (o.keep && !o.keep(X, Y)) continue;
      const a = typeof f === 'function' ? f(X, Y) : f, r = s * R(0.34, 0.5), q = []; for (let k = 0; k <= 4; k++) { const b = a + 0.5 + k * 0.55; q.push(X + Math.cos(b) * r, Y + Math.sin(b) * r); } (v > 0.62 ? B : A).push(q); }
    Quill.lines(c, A, clamp(s * 0.13, 0.5, 1.1), rgbaOf(hexOf(ink), 0.5), { a: 0.2, b: 0.3, wob: 0.05 }); Quill.lines(c, B, clamp(s * 0.12, 0.45, 1), rgbaOf(hexOf(ink), 0.32), { a: 0.2, b: 0.3, wob: 0.05 }); Quill.lines(c, B.map(q => q.map((v, i) => v + (i & 1 ? -0.7 : 0.5) * Math.min(1, s * 0.12))), clamp(s * 0.1, 0.4, 0.8), rgbaOf(hexOf(lite), 0.4), { a: 0.2, b: 0.3, wob: 0.05 });
  },
  skin(c0, P, col, o = {}) {
    const b = P.box(), m = Math.min(b[2], b[3]), sd = o.seed || 1, ink = o.ink || Quill.inkOf(hexOf(col)), H = this.volume(P, o), R = this.ramp(col, o), flow = o.flow || 0; let c = Quill.cut(c0, P); const F = [];
    if (o.belly) F.push([this.ramp(o.belly), 0.96, g => { o.bellyP.on(g); g.fill(); }, o.bellyS === undefined ? 1.2 : o.bellyS]); for (const k of o.marks || []) F.push(k);
    this.wash(c, H, R, F, { seed: sd, flow: typeof flow === 'number' ? flow : 0, rag: o.rag, grain: o.grain });
    if (o.scutes) Quill.lines(c, o.scutes, clamp(m * 0.012, 0.6, 1.4), rgbaOf(hexOf(ink), 0.5), { smooth: true, wob: 0.15 });
    const z = o.fine || 1, zz = Math.pow(z, 0.75), s = (o.scale === undefined ? clamp(m * 0.085, 3, 9) : o.scale) / Math.pow(z, 0.6); if (s) this.scales(c, H, s, ink, R[5], { seed: sd, flow, more: o.more, keep: o.keep });
    if (o.over) o.over(c, H, ink);
    const gap = o.gap || clamp(m * 0.055, 1.9, 4.6) / Math.pow(z, 0.6), dk = o.hatch === undefined ? 0.55 : o.hatch; if (dk) { Quill.hatch(c, b, { ang: o.ang === undefined ? -0.95 : o.ang, gap, len: clamp(m * 0.3, 5, 24) / zz, w: clamp(gap * 0.27, 0.5 / z, 1.2), col: ink, a: dk, dens: (X, Y) => { const v = H.at(X, Y); return v < 0 ? 0 : clamp((0.46 - v) * 2.7, 0, 1); }, seed: sd + 4 }); if (m > 24) Quill.hatch(c, b, { ang: (o.ang === undefined ? -0.95 : o.ang) + 1.1, gap: gap * 1.2, len: clamp(m * 0.22, 5, 16) / zz, w: clamp(gap * 0.22, 0.5 / z, 1), col: ink, a: dk * 0.8, dens: (X, Y) => { const v = H.at(X, Y); return v < 0 ? 0 : clamp((0.26 - v) * 3.4, 0, 1); }, seed: sd + 9 }); }
    if (o.folds) { Quill.lines(c, o.folds, clamp(m * 0.02, 0.7, 1.8) / zz, rgbaOf(hexOf(ink), 0.72), { smooth: true, wob: 0.15, a: 0.25, b: 0.35 }); Quill.lines(c, o.folds.map(q => q.map((v, i) => v + (i & 1 ? -1.3 : 0.9) * clamp(m * 0.02, 0.6, 1.6))), clamp(m * 0.014, 0.5, 1.2) / zz, rgbaOf(hexOf(R[5]), 0.5), { smooth: true, wob: 0.15, a: 0.25, b: 0.35 }); }
    c = Quill.glue(c); if (o.edges === 0) return H; const w = (o.w || clamp(0.75 + Math.sqrt(m) * 0.13, 0.9, 2.6)) / zz;
    const wob = clamp(m * 0.007, 0.08, 0.35);
    if (o.edges) o.edges.forEach(([i, j], k) => this.edge(c, P, i, j, w, ink, sd + k)); else if (o.fade) this.fading(c, b, o.fade, g => Quill.ink(g, P, w, ink, { seed: sd, wob })); else Quill.ink(c, P, w, ink, { seed: sd, wob }); return H;
  },
  // what paint() draws in a box, melting away round some spots [[x, y, r], ...] (an outline where one part goes on into the next)
  fading(c, b, spots, paint) {
    const B = [b[0] - 8, b[1] - 8, b[2] + 16, b[3] + 16], g = this.raw(Quill.cut(c, Quill.path(q => q.rect(...B)))); paint(g); g.globalCompositeOperation = 'destination-out';
    for (const [x, y, r] of spots) { const k = g.createRadialGradient(x, y, r * 0.45, x, y, r); k.addColorStop(0, 'rgba(0,0,0,1)'); k.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2); } g.globalCompositeOperation = 'source-over'; Quill.glue(g);
  },
  raw: c => c._c || c,

  // ----- parts
  // (in steps of a fifth: a head that comes nearer little by little would be painted anew for every frame)
  k(z = 1) { return Math.max(1.01, +Math.pow(2, Math.ceil(Math.log2((Cam.on ? Cam.art() : 1) * z) * 4 - 0.02) / 4).toFixed(3)); },
  pic(key, [l, u, r, d], paint, k) { return artSprite('dp' + key, r - l, d - u, -l, -u, c => { const p = Quill.pure; Quill.pure = true; try { paint(Quill.raw(c)); } finally { Quill.pure = p; } }, k || this.k()); },
  put(c, sp, x = 0, y = 0, a = 0, sx = 1, sy = sx) { const s = _spriteScale * sp.k; c.save(); c.translate(x, y); if (a) c.rotate(a); if (sx !== 1 || sy !== 1) c.scale(sx, sy); c.drawImage(sp, -sp.px / s, -sp.py / s, sp.width / s, sp.height / s); c.restore(); },
  limb(c, sp, len, a, b, w = 1) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; this.put(c, sp, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]) - 1.5708, w, d / len); },
  // where the knee is, between a hip and a foot. bend: 1 or -1, which way
  knee(a, b, l1, l2, bend) { let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; const m = Math.min(d, (l1 + l2) * 0.999), q = (l1 * l1 - l2 * l2 + m * m) / (2 * m), h = Math.sqrt(Math.max(0, l1 * l1 - q * q)) * bend; dx /= d; dy /= d; return [a[0] + dx * q * d / m - dy * h, a[1] + dy * q * d / m + dx * h]; },
  eye(c, x, y, r, o = {}) {
    const ink = o.ink || this.INK, g = o.gaze || [0.2, 0.05], lid = o.lid || '#6a5a48', col = o.iris || '#d99a35';
    if (o.shut) { Quill.line(c, [x - r * 1.15, y - r * 0.1, x, y + r * 0.62, x + r * 1.1, y - r * 0.05], r * 0.32, ink, { smooth: true, wob: 0 }); Quill.lines(c, [[x - r * 0.9, y + r * 0.7, x, y + r * 1.15, x + r * 0.8, y + r * 0.7]], r * 0.13, rgbaOf(hexOf(ink), 0.6), { smooth: true, wob: 0 }); return; }
    c.fillStyle = rgbaOf(hexOf(ink), 0.42); c.beginPath(); c.ellipse(x - r * 0.05, y + r * 0.04, r * 1.42, r * 1.26, 0, 0, 6.3); c.fill(); c.fillStyle = ink; c.beginPath(); c.ellipse(x, y, r * 1.14, r * 1.08, 0, 0, 6.3); c.fill();
    c.fillStyle = o.white || '#efe3c4'; c.beginPath(); c.ellipse(x, y, r * 0.96, r * 0.92, 0, 0, 6.3); c.fill(); c.save(); c.beginPath(); c.ellipse(x, y, r * 0.97, r * 0.93, 0, 0, 6.3); c.clip(); const ir = r * (o.big || 0.78), ix = x + g[0] * r * 0.42, iy = y + g[1] * r * 0.42, gr = c.createRadialGradient(ix + ir * 0.1, iy + ir * 0.3, ir * 0.1, ix, iy, ir); gr.addColorStop(0, qMix(col, '#fff0b8', 0.5)); gr.addColorStop(0.62, col); gr.addColorStop(1, qMix(col, ink, 0.62)); c.fillStyle = gr; c.beginPath(); c.arc(ix, iy, ir, 0, 6.3); c.fill();
    c.fillStyle = '#120c0e'; c.beginPath(); c.ellipse(ix + g[0] * r * 0.06, iy, ir * (o.slit ? 0.2 : 0.5), ir * (o.slit ? 0.78 : 0.54), 0, 0, 6.3); c.fill(); c.fillStyle = 'rgba(20,12,16,0.38)'; c.beginPath(); c.ellipse(x, y - r * 0.86, r * 1.2, r * 0.6, 0, 0, 6.3); c.fill();
    // the lid: how far down it hangs, and which way it slopes (mad towards the nose, sad away from it)
    const a = o.open === undefined ? 0.36 : 1 - o.open, tl = o.mood === 'mad' ? 0.42 : o.mood === 'sad' ? -0.42 : 0.1; c.fillStyle = lid; c.beginPath(); c.moveTo(x - r * 1.3, y - r * 1.4); c.lineTo(x + r * 1.3, y - r * 1.4); c.lineTo(x + r * 1.3, y - r + a * r * 1.5 + tl * r); c.quadraticCurveTo(x, y - r + a * r * 1.3 - r * 0.1, x - r * 1.3, y - r + a * r * 1.5 - tl * r); c.fill(); c.restore();
    Quill.line(c, [x - r * 1.12, y - r + a * r * 1.5 - tl * r, x, y - r + a * r * 1.34 - r * 0.08, x + r * 1.12, y - r + a * r * 1.5 + tl * r], r * 0.26, ink, { smooth: true, wob: 0, a: 0.1, b: 0.1 }); c.fillStyle = '#fffdf2'; c.beginPath(); c.arc(ix + r * 0.3, iy - r * 0.26, r * 0.19, 0, 6.3); c.fill(); c.globalAlpha *= 0.6; c.beginPath(); c.arc(ix - r * 0.2, iy + r * 0.34, r * 0.09, 0, 6.3); c.fill(); c.globalAlpha /= 0.6;
  },
  // a horn, claw or tooth from its root (x, y), pointing along a, bent by `bow`
  horn(c, x, y, l, w, a, bow = 0.2, col = '#d9c49a', seed = 1, root = '#7d6448') {
    const co = Math.cos(a), si = Math.sin(a), at = (u, v) => [x + co * u - si * v, y + si * u + co * v], B = u => l * bow * u * u, L = [], Rr = [], n = 10; for (let i = 0; i <= n; i++) { const u = i / n, h = w * 0.5 * Math.pow(1 - u, 0.72); L.push(at(u * l, B(u) - h)); Rr.push(at(u * l, B(u) + h)); } const P = Quill.path(g => { L.forEach((p, i) => (i ? g._add(p[0], p[1], 0) : g.moveTo(p[0], p[1]))); Rr.reverse().forEach(p => g._add(p[0], p[1], 0)); }), e = at(l, B(1)), g = c.createLinearGradient(x, y, e[0], e[1]); g.addColorStop(0, root); g.addColorStop(0.3, qMix(root, col, 0.7)); g.addColorStop(1, qMix(col, '#fff4d8', 0.35));
    P.on(c); c.fillStyle = g; c.fill(); const ink = Quill.inkOf(hexOf(root)); if (w > 3) { c.save(); P.on(c); c.clip(); const K = []; for (let i = 1; i < 8; i++) { const u = i / 9 * 0.7, h = w * 0.52 * (1 - u); K.push([...at(u * l, B(u) - h * 0.2), ...at(u * l + w * 0.09, B(u) + h * 0.3), ...at(u * l, B(u) + h)]); } Quill.lines(c, K, clamp(w * 0.07, 0.4, 1), rgbaOf(hexOf(ink), 0.5), { smooth: true, wob: 0.05 }); c.fillStyle = rgbaOf(hexOf(ink), 0.28); c.beginPath(); Rr.forEach(p => c.lineTo(p[0], p[1])); for (let i = 0; i <= n; i++) { const u = i / n; const p = at(u * l, B(u) + w * 0.1 * (1 - u)); c.lineTo(p[0], p[1]); } c.fill(); c.restore(); }
    Quill.line(c, [...L.flat(), ...Rr.flat()], clamp(0.6 + w * 0.06, 0.7, 1.9), ink, { seed, wob: 0.08, a: 0.04, b: 0.04 });
  },
  nails(c, x, y, n, step, r, col = '#d8c8a4') { for (let i = 0; i < n; i++) { const P = Quill.path(g => { g.moveTo(x + i * step - r * 0.8, y); g.quadraticCurveTo(x + i * step - r * 0.8, y - r * 1.5, x + i * step + r * 0.1, y - r * 1.4); g.quadraticCurveTo(x + i * step + r, y - r * 1.3, x + i * step + r * 0.9, y); g.closePath(); }); Quill.fill(c, P, col); Quill.ink(c, P, Math.max(0.6, r * 0.28), this.INK, { seed: i + 2, wob: 0.05 }); } },

  // ----- what bends
  // the hide of a neck or tail, laid flat: 240 long, from -1 (back) to 1 (belly) across. Painted once for a colour
  hide(col, o) {
    const z = o.fine || 1, H = 72 * z, W2 = 480 * z, key = 'hide' + [col, o.belly, o.mark, o.stripe, o.spot, z].join(); return this.pic(key, [0, -H / 2, W2, H / 2], c => {
      const R = Brush.rng(11), ra = this.ramp(col), bl = o.belly && this.ramp(o.belly); c.fillStyle = col; c.fillRect(0, -H / 2, W2, H); Quill.dabs(c, [0, -H / 2, W2, H], [ra[2], ra[4], col, col], 190 * z, { size: [20, 60], a: 0.5, turn: 0.2, seed: 4 });
      if (o.belly) { c.fillStyle = o.belly; c.beginPath(); c.moveTo(0, H / 2); for (let x = 0; x <= W2; x += 8) c.lineTo(x, H * 0.2 + Quill.n1(5, x * 0.04) * 3.4 + Quill.n1(8, x * 0.13) * 1.6); c.lineTo(W2, H / 2); c.fill(); Quill.dabs(c, [0, H * 0.24, W2, H * 0.26], [bl[2], bl[4], o.belly], 80, { size: [14, 40], a: 0.5, turn: 0.15, seed: 9 }); const S = []; for (let x = 5; x < W2; x += R(9, 13)) S.push([x, H * 0.24 + R(-1, 3), x + 3, H * 0.37, x, H * 0.5]); Quill.lines(c, S, 0.9, rgbaOf(hexOf(Quill.inkOf(o.belly)), 0.42), { smooth: true, wob: 0.2 }); }
      if (o.stripe) for (let x = 14; x < W2; x += R(24, 38)) { const w = R(4, 9), l = H * R(0.42, 0.66), P = Quill.path(g => { g.moveTo(x - w, -H / 2 - 2); g.quadraticCurveTo(x - w * 0.4 + 5, -H / 2 + l * 0.5, x + 2, -H / 2 + l); g.quadraticCurveTo(x + w * 0.9 + 4, -H / 2 + l * 0.45, x + w, -H / 2 - 2); }); c.globalAlpha = 0.72; Quill.fill(c, P, o.stripe); c.globalAlpha = 1; }
      if (o.spot) for (let i = 0; i < 46 * z; i++) { const x = R(6, W2 - 6), y = -H * 0.5 + Math.pow(R(), 1.4) * H * 0.58, r = R(2.5, 8) * (z > 1 ? 1.7 : 1) * (1 - (y + H / 2) / H * 0.5); const q = []; for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283; q.push([x + Math.cos(a) * r * R(0.9, 1.5), y + Math.sin(a) * r * R(0.6, 1)]); } const P = DPEN.shape(q); c.globalAlpha = 0.55; Quill.fill(c, P, o.spot); c.globalAlpha = 1; Quill.lines(c, [P.s[0].q.slice(4, P.s[0].q.length >> 1)], 0.6, rgbaOf(hexOf(Quill.inkOf(o.spot)), 0.5), {}); }
      const S = [[], []], s = 6.4; for (let j = 0; j < 9 * z; j++) for (let i = 0; i < W2 / s; i++) { const X = (i + (j & 1) * 0.5) * s, Y = -H / 2 + 3 + j * s * 0.8, p = QForm.n2(X * 0.045, Y * 0.06) - 0.36; if (p < 0 || R() > p * 5) continue; const q = []; for (let k = 0; k <= 4; k++) { const b = 0.5 + k * 0.55; q.push(X + Math.cos(b) * s * 0.46, Y + Math.sin(b) * s * 0.46); } S[0].push(q); S[1].push(q.map((v, k) => v + (k & 1 ? -0.7 : 0.5))); }
      Quill.lines(c, S[1], 0.6, rgbaOf(hexOf(ra[5]), 0.5), {}); Quill.lines(c, S[0], 0.7, rgbaOf(hexOf(Quill.inkOf(col)), 0.42), {}); const W3 = []; for (let i = 0; i < 26 * z; i++) { const x = R(0, W2), a = R(-0.4, 0.1) * H, l = R(0.2, 0.4) * H; W3.push([x, a, x + R(2, 6), a + l * 0.5, x + R(-2, 3), a + l]); } Quill.lines(c, W3, 0.9, rgbaOf(hexOf(Quill.inkOf(col)), 0.32), { smooth: true, a: 0.3, b: 0.4 });
    }, 2);
  },
  _pat: wipeable(new Map()),
  // hatching as a pattern, to lay a live shadow with
  hatchPat(c, col, k) { const key = col + k; let p = this._pat.get(key); if (p) return p; const s = 3, cv = document.createElement('canvas'), n = 48; cv.width = cv.height = n * s; const g = cv.getContext('2d'); g.scale(s, s); const R = Brush.rng(8); g.strokeStyle = col; g.lineCap = 'round'; for (let i = 0; i < 120; i++) { const x = R(0, n), y = R(0, n), l = R(3.4, 7), a = -0.95 + R(-0.06, 0.06); g.lineWidth = R(0.26, 0.6) * k; for (const X of [-n, 0, n]) for (const Y of [-n, 0, n]) { g.beginPath(); g.moveTo(x + X - Math.cos(a) * l / 2, y + Y - Math.sin(a) * l / 2); g.lineTo(x + X + Math.cos(a) * l / 2, y + Y + Math.sin(a) * l / 2); g.stroke(); } } p = c.createPattern(cv, 'repeat'); p.setTransform(new DOMMatrix([1 / s, 0, 0, 1 / s, 0, 0])); this._pat.set(key, p); return p; },
  tube(c, pts, col, o = {}) {
    // o: { belly, stripe, spot, n, u0, u1 (which part of the hide), cap: [0, 1] ink round the ends too, w }
    const S = DINO.spline(pts, o.n || 26), N = S.length, L = [], Rr = []; let len = 0; const D = [0];
    for (let i = 0; i < N; i++) { const a = S[Math.max(0, i - 1)], b = S[Math.min(N - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1, nx = y / l, ny = -x / l, r = Math.max(0.4, S[i][2]); L.push([S[i][0] + nx * r, S[i][1] + ny * r]); Rr.push([S[i][0] - nx * r, S[i][1] - ny * r]); if (i) { len += Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]); D.push(len); } }
    const out = (dx = 0, dy = 0, k = 1) => { const p = (q, i) => c.lineTo(S[i][0] + (q[i][0] - S[i][0]) * k + dx, S[i][1] + (q[i][1] - S[i][1]) * k + dy); for (let i = 0; i < N; i++) p(L, i); { const e = S[N - 1], a = Math.atan2(L[N - 1][1] - e[1], L[N - 1][0] - e[0]); c.arc(e[0] + dx, e[1] + dy, Math.max(0.4, e[2]) * k, a, a + Math.PI); } for (let i = N - 1; i >= 0; i--) p(Rr, i); { const e = S[0], a = Math.atan2(Rr[0][1] - e[1], Rr[0][0] - e[0]); c.arc(e[0] + dx, e[1] + dy, Math.max(0.4, e[2]) * k, a, a + Math.PI); } c.closePath(); };
    const zf = o.fine || 1, sp = this.hide(col, o), hs = _spriteScale * sp.k, R = Math.max(...pts.map(p => p[2])), W2 = 480 * zf, H = 72 * zf, per = H / (2 * R * 0.8), u0 = o.u0 || 0, ink = o.ink || Quill.inkOf(hexOf(col));
    c.save(); c.beginPath(); out(); c.fillStyle = col; c.fill(); c.clip();
    if (sp.width > 1) { const m = c.getTransform(); for (let i = 0; i < N - 1; i++) { const a = L[i], b = L[i + 1], d = Rr[i], e = Rr[i + 1], ux = (b[0] + e[0] - a[0] - d[0]) / 2, uy = (b[1] + e[1] - a[1] - d[1]) / 2, sl = Math.max(0.5, D[i + 1] - D[i]) * per, vx = (d[0] + e[0] - a[0] - b[0]) / 2, vy = (d[1] + e[1] - a[1] - b[1]) / 2, mx = (a[0] + b[0] + d[0] + e[0]) / 4, my = (a[1] + b[1] + d[1] + e[1]) / 4, s0 = (u0 + D[i] * per) % (W2 - sl - 4) + 2, ov = 0.18; c.setTransform(m); c.transform(ux / sl, uy / sl, vx / H, vy / H, mx, my); c.drawImage(sp, (s0 - sl * ov) * hs, 0, sl * (1 + ov * 2) * hs, sp.height, -sl * (0.5 + ov), -H / 2 - 0.5, sl * (1 + ov * 2), H + 1); } c.setTransform(m); }
    // the shadow side in two tones and hatching, the lit side in one: the outline, moved against the light
    const far = (dx, dy, st) => { c.beginPath(); c.rect(S[0][0] - 4000, S[0][1] - 4000, 8000, 8000); out(dx, dy, 1); c.fillStyle = st; c.fill('evenodd'); }; /* (round the thing itself: it may stand far out in a level) */ const k = R, sh = qMix(col, '#231528', 0.72);
    far(k * 0.3, -k * 0.5, rgbaOf(sh, 0.34)); far(k * 0.16, -k * 0.26, rgbaOf(sh, 0.4)); far(k * 0.24, -k * 0.4, this.hatchPat(c, rgbaOf(hexOf(ink), 0.62), clamp(R / 20, 0.7, 1.5) / Math.sqrt(zf))); far(-k * 0.16, k * 0.24, 'rgba(255,228,168,0.26)'); far(-k * 0.07, k * 0.1, 'rgba(255,236,190,0.3)');
    if (o.over) o.over(c, S, L, Rr); c.restore();
    const lw = (o.w || clamp(0.8 + Math.sqrt(R) * 0.24, 1, 2.8)) / (o.thin || 1), [lx, ly] = Quill.LIGHT, side = s => (nx, ny) => clamp(1 - (nx * lx + ny * ly) * s * 0.5, 0.45, 1.55); const cap = o.cap || [1, 1], f = q => q.reduce((a, p) => (a.push(p[0], p[1]), a), []);
    const l1 = f(L), r1 = f(Rr); if (cap[1]) { const e = S[N - 1], a = Math.atan2(L[N - 1][1] - e[1], L[N - 1][0] - e[0]); for (let i = 1; i < 6; i++) l1.push(e[0] + Math.cos(a + i * 0.5236) * e[2], e[1] + Math.sin(a + i * 0.5236) * e[2]); l1.push(...r1.slice(-2)); } if (cap[0]) { const e = S[0], a = Math.atan2(L[0][1] - e[1], L[0][0] - e[0]), q = []; for (let i = 5; i > 0; i--) q.push(e[0] + Math.cos(a - i * 0.5236) * e[2], e[1] + Math.sin(a - i * 0.5236) * e[2]); l1.unshift(...r1.slice(0, 2), ...q); }
    Quill.line(c, l1, lw, ink, { seed: 3, wob: 0.14, a: 0.02, b: 0.03, side: side(1) }); Quill.line(c, r1, lw, ink, { seed: 5, wob: 0.14, a: 0.02, b: 0.03, side: side(-1) }); return S;
  },
  // a skin stretched between two lines of points of the same number (the web of a wing): the picture `sp`, W2 x H big, in slices
  web(c, sp, A, B, W2, H) {
    if (sp.width < 2) return; const hs = _spriteScale * sp.k, N = A.length, m = c.getTransform(), sl = W2 / (N - 1), ov = 0.2;
    for (let i = 0; i < N - 1; i++) { const a = A[i], b = A[i + 1], d = B[i], e = B[i + 1]; c.setTransform(m); c.transform((b[0] + e[0] - a[0] - d[0]) / 2 / sl, (b[1] + e[1] - a[1] - d[1]) / 2 / sl, (d[0] + e[0] - a[0] - b[0]) / 2 / H, (d[1] + e[1] - a[1] - b[1]) / 2 / H, (a[0] + b[0] + d[0] + e[0]) / 4, (a[1] + b[1] + d[1] + e[1]) / 4); const s0 = clamp(i * sl - sl * ov, 0, W2 - sl * (1 + ov * 2)); c.drawImage(sp, s0 * hs, 0, sl * (1 + ov * 2) * hs, sp.height, s0 - (i + 0.5) * sl, -H * 0.54, sl * (1 + ov * 2), H * 1.08); } c.setTransform(m);
  },
  // n points along a smooth line through some points, the same distance apart
  along(P, n) { const e = Quill.curve(P.flatMap(p => [p[0], p[1]])), D = [0]; for (let i = 2; i < e.length; i += 2) D.push(D[D.length - 1] + Math.hypot(e[i] - e[i - 2], e[i + 1] - e[i - 1])); const L = D[D.length - 1], o = []; let k = 1; for (let i = 0; i < n; i++) { const v = L * i / (n - 1); while (k < D.length - 1 && D[k] < v) k++; const f = clamp((v - D[k - 1]) / (D[k] - D[k - 1] || 1), 0, 1); o.push([e[k * 2 - 2] + (e[k * 2] - e[k * 2 - 2]) * f, e[k * 2 - 1] + (e[k * 2 + 1] - e[k * 2 - 1]) * f]); } return o; },
};
