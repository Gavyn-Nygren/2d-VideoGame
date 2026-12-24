/* Pip & Bo - World 40 Colossus March: IW, the ink and watercolour kit (Dec 2026, drawn anew for the hand-drawn standard).

   World 40 is a picture book page: transparent washes on cream paper, a sepia pen over them. The pen is js/quill.js's; this
   file adds the water. How a thing is painted, always in this order:
     1  IW.body(c, P)            the bare paper inside its outline (so that nothing behind it shows through)
     2  IW.wash(c, P, col, o)    a wash: pigment that pools at the foot, dries with a dark rim, blooms, and lets the tooth of the
                                 paper through. o: { a: how strong, to: a second colour it runs into, dir: [x0, y0, x1, y1],
                                 rim, bloom: how many, grain, off: [dx, dy] (the wash slips a little off the line), seed }
     3  IW.shadow(c, P, col, o)  the second wash, laid when the first is dry: a hard-edged shape on the side away from the light.
                                 o: { d: how wide, a, seed, ang }
     4  the pen: Quill.hatch along the form, then IW.pen(c, P, w)
     5  IW.white(c, [strokes])   a few touches of body white where the light (upper right) hits an edge
   IW.thing(c, P, col, o) does all five for a plain shape. Colours are earth and metal; Pip's orange, Bo's blue and the gold of the
   cores stay the strongest colours in the picture.
   Pictures are kept with artSprite: IW.sp(key, w, h, ox, oy, paint, k). All painters get the bare pen (Quill.pure). */
'use strict';

const IW = {
  PAPER: '#f4ebd8', INK: '#2a1f1a', SEPIA: '#5a4232', WHITE: '#fffaf0', CHALK: '#f3e7cf',
  // the paint box
  C: { sand: '#e0b878', sandLo: '#c98f55', shade: '#7d6a86', sky: '#7fb0b4', skyHi: '#4f8a9c', iron: '#7f868a', ironLo: '#3f4452', ironHi: '#c9cbc3', rust: '#b5623a', rustLo: '#7c3b26', brass: '#c9983f', brassLo: '#8a5d24', copper: '#bf7048', verd: '#6aa08d', core: '#f2b632', coreHot: '#ffe08a', night: '#2c3350', violet: '#54466e', leaf: '#7f9450', rose: '#d98b77' },
  R: s => Brush.rng(s),
  path: fn => Quill.path(fn),
  poly(q, open) { return Quill.path(g => { g.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); if (!open) g.closePath(); }); },
  // a smooth outline through points
  blob(q) { const r = Quill.curve(q, true), P = Quill.path(g => { g.moveTo(r[0], r[1]); for (let i = 2; i < r.length; i += 2) g.lineTo(r[i], r[i + 1]); g.closePath(); }); for (const s of P.s) s.k.fill(0); return P; },
  ell(x, y, rx, ry = rx, rot = 0) { return Quill.path(g => g.ellipse(x, y, rx, ry, rot, 0, 6.2832)); },
  box(x, y, w, h, r = 0) { return Quill.path(g => (r ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h))); },
  mix: (a, b, t) => qMix(a, b, t),
  a: (col, a) => rgbaOf(col, a),

  // ----- the paper's tooth, as a tile: black where the pigment settles, clear where the paper stands up
  _tile: {},
  tooth(kind = 'grain') {
    if (this._tile[kind]) return this._tile[kind]; const n = 320, cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d'), im = g.createImageData(n, n), R = Brush.rng(kind === 'grain' ? 77 : 91);
    const oct = (m, s) => { const a = Array.from({ length: m * m }, () => R()), w = n / m; return (x, y) => { const X = x / w, Y = y / w, i = Math.floor(X), j = Math.floor(Y), f = X - i, h = Y - j, u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h), q = (p, r) => a[((r + m) % m) * m + (p + m) % m]; return ((q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v) * s; }; };
    const N = kind === 'grain' ? [oct(160, 0.55), oct(80, 0.34), oct(32, 0.16)] : [oct(8, 0.6), oct(20, 0.34), oct(64, 0.16)];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let v = 0; for (const f of N) v += f(x, y); if (kind === 'grain') v += R() * 0.16; const a = kind === 'grain' ? clamp((v - 0.52) * 2.3, 0, 1) : clamp((v - 0.45) * 2.4, 0, 1); im.data[(y * n + x) * 4 + 3] = a * 255; }
    g.putImageData(im, 0, 0); return (this._tile[kind] = Pictures.still(cv));
  },
  // lay a tile over what is on sheet g: op 'destination-out' lets the paper through. s: game px for one pixel of the tile
  grainOn(g, box, a, op = 'destination-out', kind = 'grain', s = 0.3, col) {
    let t = this.tooth(kind); if (col) { const q = document.createElement('canvas'); q.width = q.height = t.width; const z = q.getContext('2d'); z.drawImage(t, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = col; z.fillRect(0, 0, q.width, q.height); t = q; }
    const p = g.createPattern(t, 'repeat'); g.save(); g.globalCompositeOperation = op; g.globalAlpha = a; g.scale(s, s); g.fillStyle = p; g.fillRect(box[0] / s, box[1] / s, box[2] / s, box[3] / s); g.restore();
  },
  // a loose sheet that lies exactly over a box of c's space; `lay` puts it down
  over(c, b, pad = 3) {
    const r = Quill.raw(c), [x, y, w, h] = Quill.frame(r, [b[0] - pad, b[1] - pad, b[2] + pad * 2, b[3] + pad * 2]); if (w < 1 || h < 1) return null;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), m = r.getTransform(); g.setTransform(m.a, m.b, m.c, m.d, m.e - x, m.f - y); g.lineCap = g.lineJoin = 'round';
    g._lay = (a = 1, op) => { r.save(); r.setTransform(1, 0, 0, 1, 0, 0); r.globalAlpha *= a; if (op) r.globalCompositeOperation = op; r.drawImage(cv, x, y); r.restore(); }; return g;
  },
  body(c, P, col = this.PAPER) { Quill.fill(Quill.raw(c), P, col); },

  // ----- a wash
  wash(c, P, col, o = {}) {
    const b = P.box(), m = Math.min(b[2], b[3]), M = Math.max(b[2], b[3]), sd = o.seed || 1, R = Brush.rng(sd * 13 + 5), rim = o.rim === undefined ? 1 : o.rim, g = this.over(c, b, 4); if (!g) return;
    const lo = o.lo || qMix(col, '#231c3a', 0.34), hi = o.hi || qMix(col, '#fff3d6', 0.6), off = o.off || [0, 0], box = [b[0] - 4, b[1] - 4, b[2] + 8, b[3] + 8]; g.translate(off[0], off[1]);
    let fs = col; if (o.to) { const d = o.dir || [0, b[1], 0, b[1] + b[3]]; fs = g.createLinearGradient(...d); const L = Array.isArray(o.to) ? o.to : [[1, o.to]]; fs.addColorStop(0, col); for (const [u, k] of L) fs.addColorStop(u, k); }
    Quill.fill(g, P, fs); g.globalCompositeOperation = 'source-atop';
    // wet in wet: pigment drifts into clouds, darker and thinner ones
    if (m > 7 && o.flow !== 0) { const n = Math.min(70, Math.round(3 + b[2] * b[3] / Math.max(160, m * m * 0.32))), fl = o.flow || 1; for (let i = 0; i < n; i++) { const r = clamp(m * R(0.22, 0.7), 5, 150), x = b[0] + R(0, 1) * b[2], y = b[1] + R(0, 1) * b[3], d = i % 5 < 2, q = g.createRadialGradient(x, y, r * R(0, 0.25), x, y, r), k = d ? lo : hi, al = (d ? 0.2 : 0.3) * R(0.5, 1.2) * fl; q.addColorStop(0, rgbaOf(k, al)); q.addColorStop(R(0.5, 0.75), rgbaOf(k, al * 0.55)); q.addColorStop(1, rgbaOf(k, 0)); g.fillStyle = q; g.save(); g.translate(x, y); g.rotate(R(-0.6, 0.6) + (b[2] > b[3] ? 0 : 1.57)); g.scale(R(1, 2), R(0.5, 1)); g.translate(-x, -y); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); } }
    // it runs down and pools at the foot
    if (o.pool !== 0 && m > 9) { const q = g.createLinearGradient(0, b[1], 0, b[1] + b[3]), k = o.pool === undefined ? 0.26 : o.pool; q.addColorStop(0, rgbaOf(hi, k * 0.7)); q.addColorStop(0.45, rgbaOf(hi, 0)); q.addColorStop(0.62, rgbaOf(lo, 0)); q.addColorStop(1, rgbaOf(lo, k)); g.fillStyle = q; g.fillRect(box[0], box[1], box[2], box[3]); }
    // blooms: a drop of water pushed the pigment out into a ragged rim
    for (let i = 0, n = o.bloom === undefined ? (m > 34 ? Math.min(6, Math.round(M / 90)) : 0) : o.bloom; i < n; i++) this.bloomOn(g, b[0] + R(0.05, 0.95) * b[2], b[1] + R(0.1, 0.9) * b[3], clamp(m * R(0.1, 0.3), 6, 60), lo, hi, sd * 7 + i);
    // where the water dried last: a fine dark rim, wider and paler inwards
    if (rim) { P.on(g); const k = clamp(m / 30, 0.35, 1); g.strokeStyle = rgbaOf(lo, 0.1 * rim); g.lineWidth = 9 * k; g.stroke(); g.strokeStyle = rgbaOf(lo, 0.17 * rim); g.lineWidth = 4 * k; g.stroke(); g.strokeStyle = rgbaOf(lo, 0.42 * rim); g.lineWidth = 1.5 * k; g.stroke(); }
    if (o.grain !== 0) { this.grainOn(g, box, 0.27 * (o.grain || 1), 'destination-out'); if (m > 30) this.grainOn(g, box, 0.13 * (o.grain || 1), 'destination-out', 'cloud', 0.9); }
    // (paper left bare on purpose: list of shapes, or strokes [x, y, ...] with a width)
    if (o.keep) { g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; for (const K of o.keep) { if (K.s) { K.on(g); g.fill(); } else { g.beginPath(); Quill.ribbon(g, Quill.dense(K.q, 4), K.w || 2, { seed: sd + 3, wob: 0.5, a: 0.3, b: 0.4 }); g.fill(); } } }
    g._lay(o.a === undefined ? 0.9 : o.a, o.op);
  },
  bloomOn(g, x, y, r, lo, hi, sd) {
    const R = Brush.rng(sd * 31 + 9), q = [], n = 22; for (let i = 0; i < n; i++) { const a = i / n * 6.283, k = r * (0.72 + 0.28 * R()) * (1 + 0.16 * Math.sin(a * 3 + sd)); q.push(x + Math.cos(a) * k * 1.25, y + Math.sin(a) * k * 0.86); } const P = this.blob(q), f = g.createRadialGradient(x, y, 0, x, y, r * 1.2); f.addColorStop(0, rgbaOf(hi, 0.42)); f.addColorStop(0.7, rgbaOf(hi, 0.24)); f.addColorStop(1, rgbaOf(hi, 0)); Quill.fill(g, P, f);
    // (the rim is ragged, and only here and there as dark as at its darkest)
    for (const [w, al] of [[r * 0.2, 0.06], [r * 0.1, 0.09], [r * 0.04 + 0.5, 0.14]]) { g.beginPath(); P.s.forEach(s => { const Z = s.q.length / 2; for (let k = 0; k < 3; k++) { const i0 = Math.floor(Z * (k / 3 + R(0, 0.1))), L = Math.floor(Z * R(0.16, 0.34)), z = []; for (let i = 0; i < L; i++) { const j = (i0 + i) % Z; z.push(s.q[j * 2], s.q[j * 2 + 1]); } if (z.length > 5) Quill.ribbon(g, z, w, { seed: sd + k, wob: 0.7, a: 0.4, b: 0.4 }); } }); g.fillStyle = rgbaOf(lo, al); g.fill(); }
  },
  // the second wash: the shape less the same shape moved towards the light. What is left lies on the shadow side, with a hard edge
  shadow(c, P, col, o = {}) {
    const b = P.box(), m = Math.min(b[2], b[3]), g = this.over(c, b, 2); if (!g) return; const d = o.d === undefined ? m * 0.3 : o.d, an = o.ang === undefined ? -1.0 : o.ang, sd = o.seed || 1, R = Brush.rng(sd * 5 + 1), k = col || '#4a4668';
    Quill.fill(g, P, k); g.globalCompositeOperation = 'destination-out'; g.save(); g.translate(Math.cos(an) * d, Math.sin(an) * d); const Q = o.even ? P : this.shaky(P, Math.min(3.5, d * 0.16), sd); Quill.fill(g, Q, '#000'); g.restore();
    if (o.soft) { const q = g.createLinearGradient(b[0] + b[2] / 2 - Math.cos(an) * b[2] / 2, b[1] + b[3] / 2 - Math.sin(an) * b[3] / 2, b[0] + b[2] / 2, b[1] + b[3] / 2); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, `rgba(0,0,0,${o.soft})`); g.fillStyle = q; g.fillRect(b[0] - 4, b[1] - 4, b[2] + 8, b[3] + 8); }
    g.globalCompositeOperation = 'source-atop'; if (m > 12) { for (let i = 0; i < 6; i++) { const r = m * R(0.2, 0.5), x = b[0] + R(0, 1) * b[2], y = b[1] + R(0, 1) * b[3], q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rgbaOf(qMix(k, i & 1 ? '#a87a5c' : '#1c1a34', 0.4), 0.4)); q.addColorStop(1, rgbaOf(k, 0)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } }
    this.grainOn(g, [b[0] - 3, b[1] - 3, b[2] + 6, b[3] + 6], 0.3, 'destination-out'); g._lay(o.a === undefined ? 0.5 : o.a, o.op);
  },
  // the same outline, a little unsteady
  shaky(P, k, sd = 1) { const o = new P.constructor(); let i = 0; for (const s of P.s) { const q = s.q.length < 60 ? Quill.dense(s.z ? s.q.concat(s.q[0], s.q[1]) : s.q, 7) : s.q; o.moveTo(q[0], q[1]); for (let j = 2; j < q.length; j += 2) o.lineTo(q[j] + Quill.n1(sd + 3, j * 0.23 + i * 40) * k, q[j + 1] + Quill.n1(sd + 9, j * 0.21 + i * 40) * k); if (s.z) o.closePath(); i++; } return o; },
  // ----- the pen
  pen(c, P, w = 1.6, o = {}) { Quill.ink(Quill.raw(c), P, w, o.col || this.INK, Object.assign({ seed: 3, wob: Math.min(0.55, 0.16 + w * 0.08), over: Math.min(4, 0.8 + w * 0.9) }, o)); },
  lines(c, L, w = 0.9, col = this.INK, o = {}) { Quill.lines(Quill.raw(c), L, w, col, Object.assign({ seed: 5, wob: 0.35, a: 0.12, b: 0.25 }, o)); },
  // hatching inside a shape; dens(x, y) as in Quill.hatch
  hatch(c, P, o = {}) { const r = Quill.raw(c), g = Quill.cut(r, P); Quill.hatch(g, P.box(), Object.assign({ gap: 3, len: 12, w: 0.7, a: 0.6, col: this.INK }, o)); Quill.glue(g); },
  // hatching on the side away from the light
  shade(c, P, o = {}) { Quill.shade(Quill.raw(c), P, o.col || this.INK, Object.assign({ a: 0.55, k: 0.5 }, o)); },
  // body white: thick little touches
  white(c, L, w = 1.4, a = 0.9, o = {}) { Quill.lines(Quill.raw(c), L, w, rgbaOf(this.WHITE, a), Object.assign({ seed: 9, wob: 0.3, a: 0.2, b: 0.5 }, o)); },
  // drops flicked off the brush
  spatter(c, x, y, r, n, col, sd = 1, s = 1) { const R = Brush.rng(sd * 17 + 3), g = Quill.raw(c); g.fillStyle = col; g.beginPath(); for (let i = 0; i < n; i++) { const a = R(0, 6.283), d = r * Math.sqrt(R()), q = Math.pow(R(), 3) * 1.9 * s + 0.25 * s, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; g.moveTo(X + q, Y); g.ellipse(X, Y, q, q * R(0.7, 1), 0, 0, 6.3); } g.fill(); },
  // faint pencil under the drawing: building lines that overshoot
  pencil(c, L, a = 0.3, w = 0.55) { Quill.lines(Quill.raw(c), L, w, `rgba(92,84,84,${a})`, { seed: 4, wob: 0.25, a: 0.06, b: 0.1 }); },
  // a plain thing, all five steps
  thing(c, P, col, o = {}) {
    const b = P.box(), m = Math.min(b[2], b[3]), sd = o.seed || 1; this.body(c, P, o.paper); this.wash(c, P, col, Object.assign({ seed: sd, off: m > 14 ? [-0.7, 0.8] : [-0.3, 0.4] }, o.wash));
    if (o.mark) { const g = Quill.cut(Quill.raw(c), P); o.mark(g, b); Quill.glue(g); }
    if (o.shadow !== 0) this.shadow(c, P, o.sh || qMix(col, '#262446', 0.62), { d: o.d === undefined ? m * 0.26 : o.d, a: o.shadow || 0.5, seed: sd });
    if (o.shade !== 0 && m > 6) this.shade(c, P, { a: o.shade || 0.42, gap: o.gap, seed: sd, k: o.k === undefined ? 0.45 : o.k, cross: o.cross, ang: o.hang });
    this.pen(c, P, o.w || clamp(0.7 + Math.sqrt(m) * 0.15, 0.9, 2.8), { seed: sd, col: o.ink || this.INK, wob: o.wob, over: o.over });
  },
  // ----- kept pictures. k: how close the camera ever comes to them
  sp(key, w, h, ox, oy, paint, k = 1.3) { return artSprite('iw:' + key, w, h, ox, oy, c => { const u = Quill.pure; Quill.pure = true; c = Quill.raw(c); c.lineCap = c.lineJoin = 'round'; try { paint(c); } finally { Quill.pure = u; } }, k); },
  put(sp, x, y, rot = 0, sx = 1, sy = sx, a = 1) { if (sp === Quill.none) return; if (!rot && sx === 1 && sy === 1 && a === 1) { blitSprite(sp, x, y); return; } ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); if (a !== 1) ctx.globalAlpha *= a; blitSprite(sp, 0, 0); ctx.restore(); },
};
KEPT.push(() => { IW._tile = {}; });
