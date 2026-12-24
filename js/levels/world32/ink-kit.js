/* Pip & Bo - World 32 Superhero City: the inker's tools (Dec 2026, the redraw).

   Gavyn (Dec 2026) wants the whole game "hand drawn, very detailed, a little bit more mature"; World 32 keeps the comic-book look
   he approved in November 2026. So this is a comic as a good inker would draw it: a brush line that swells on the side away
   from the light and thins out in the light, spotted blacks, feathering and hatching in the shadows, fine printed dots only where
   a tone turns, surfaces you can name (brick, riveted steel, glass, cloth) and colours with light and dark in them.

   The only global here is INKER. It loads right after comic-kit.js. Everything paints on the game's `ctx` (lend it another canvas
   with HEROCITY.onto), is the same every time for the same numbers (seeds), and is meant for pictures that are painted
   once (Lens.pic, K.still, K.tiles). The light comes from the upper left unless `light` is moved: INKER.lit(x, y, fn).
     Shapes: `fn` builds a path on ctx (beginPath, moveTo, rr(), circle() ...), or is a list of corners [[x, y], ...]
       I.fill(fn, col)                      flat colour (a string or a gradient)
       I.ink(fn, lw, o)                     its outline with a brush: o.col, o.seed, o.wob (px the hand shakes), o.open, o.even
       I.shape(fn, col, o)                  fill, form shadow, outline: o.lw (0 none), o.sh (px the shadow side is wide),
                                            o.sc (shadow colour), o.tone (dots where it turns, default true), o.hatch (0..1)
       I.clip(fn, paint)                    paint inside it
       I.box(x, y, w, h, col, o)            a flat front: light edge, shadow side on the right (o.sh px), grime at its foot
       I.cyl(x, y, w, h, col, o)            a standing post or pipe (o.flat: a lying one): lit edge, core shadow, bounced light
     Lines
       I.lines(list, w, o)                  strokes [x0, y0, x1, y1, ...] (6 numbers and o.q: a curve through a handle), one fill.
                                            o.a, o.b = how thin the ends are (0..1), o.col, o.wob, o.seed
       I.hatch(x, y, w, h, o)               short parallel strokes: o.ang, o.gap, o.len, o.w, o.col, o.d = 0..1 or (x, y) => 0..1
       I.feather(pts, len, o)               strokes that grow out of an edge and thin out: o.dir (radians), o.gap, o.w, o.col
       I.crack(x, y, l, ang, o)             a branching crack
     Tones and texture
       I.tone(x0, y0, x1, y1, col, v, o)    printed dots: v = 0..1 or (x, y) => 0..1, o.cell (default 4.5)
       I.down / I.up / I.right / I.left(x0, y0, x1, y1, col, o)   dots that grow to the named side
       I.spots(x, y, w, h, n, col, o)       specks and flecks (o.r biggest, o.d)
       I.wash(x0, y0, x1, y1, stops, o)     a colour that turns: stops [[0, col], ...] top to bottom (o.side: left to right)
       I.dry(x, y, w, h, col, o)            dry-brush streaks (o.ang, o.n, o.len)
     Things: I.rivets, I.bricks, I.tiles, I.window, I.girder, I.truss, I.cable, I.chain, I.pipe, I.lampPool, I.cloud, I.puff,
       I.letters (stencil or painted words), I.poster, I.glint. See each one. */
'use strict';

const INKER = (() => {
  const TAU = Math.PI * 2, INK = '#15111b', I = { INK, light: [-0.55, -0.83] };
  const fr = v => v - Math.floor(v), hs = I.hs = n => fr(Math.sin(n * 127.1 + 11.7) * 43758.5453);
  const nz = I.nz = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hs(i * 1.37 + s * 57.31) * (1 - u) + hs((i + 1) * 1.37 + s * 57.31) * u; };
  const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), lerp = (a, b, u) => a + (b - a) * u, sm = u => u * u * (3 - 2 * u);
  I.rng = s => Brush.rng(Math.round(s * 977) + 5);
  I.lit = (x, y, fn) => { const k = I.light, l = Math.hypot(x, y) || 1; I.light = [x / l, y / l]; try { fn(); } finally { I.light = k; } };
  const mix = I.mix = (a, b, u) => tMix(a, b, Math.round(u * 50) / 50), dk = I.dk = (c, u = 0.4, to = '#1b1230') => mix(c, to, u), lt = I.lt = (c, u = 0.35, to = '#fff6dc') => mix(c, to, u);

  /* ---------- a path, taken down as points ---------- */
  class Rec {
    constructor() { this.s = []; this.q = null; }
    beginPath() { this.s = []; this.q = null; }
    moveTo(x, y) { this.q = { p: [x, y], z: false }; this.s.push(this.q); }
    lineTo(x, y) { if (!this.q) return this.moveTo(x, y); const p = this.q.p; if (Math.abs(p[p.length - 2] - x) + Math.abs(p[p.length - 1] - y) > 1e-3) p.push(x, y); }
    end() { const p = this.q.p; return [p[p.length - 2], p[p.length - 1]]; }
    bezierCurveTo(a, b, c, d, x, y) {
      if (!this.q) this.moveTo(a, b); const [x0, y0] = this.end(), L = Math.hypot(a - x0, b - y0) + Math.hypot(c - a, d - b) + Math.hypot(x - c, y - d), n = cl(Math.ceil(Math.sqrt(L) * 3), 7, 64);
      for (let i = 1; i <= n; i++) { const u = i / n, v = 1 - u; this.lineTo(v * v * v * x0 + 3 * v * v * u * a + 3 * v * u * u * c + u * u * u * x, v * v * v * y0 + 3 * v * v * u * b + 3 * v * u * u * d + u * u * u * y); }
    }
    quadraticCurveTo(a, b, x, y) { if (!this.q) this.moveTo(a, b); const [x0, y0] = this.end(); this.bezierCurveTo(x0 + (a - x0) * 2 / 3, y0 + (b - y0) * 2 / 3, x + (a - x) * 2 / 3, y + (b - y) * 2 / 3, x, y); }
    ellipse(cx, cy, rx, ry, rot, a0, a1, ccw) {
      let d = a1 - a0; if (!ccw && d >= TAU - 1e-6) d = TAU; else if (ccw && d <= -TAU + 1e-6) d = -TAU; else { d = ((d % TAU) + TAU) % TAU; if (ccw && d > 0) d -= TAU; }
      const n = cl(Math.ceil(Math.abs(d) * Math.sqrt(Math.max(rx, ry)) * 2.4), 8, 110), co = Math.cos(rot || 0), si = Math.sin(rot || 0);
      for (let i = 0; i <= n; i++) { const a = a0 + d * i / n, X = Math.cos(a) * rx, Y = Math.sin(a) * ry; this.lineTo(cx + X * co - Y * si, cy + X * si + Y * co); }
      if (Math.abs(d) >= TAU - 1e-6) this.q.z = true;
    }
    arc(x, y, r, a0, a1, ccw) { this.ellipse(x, y, r, r, 0, a0, a1, ccw); }
    arcTo(x1, y1, x2, y2, r) {
      const [x0, y0] = this.end(), a = [x0 - x1, y0 - y1], b = [x2 - x1, y2 - y1], la = Math.hypot(...a), lb = Math.hypot(...b); if (la < 1e-4 || lb < 1e-4) return this.lineTo(x1, y1);
      const co = (a[0] * b[0] + a[1] * b[1]) / la / lb, th = Math.acos(cl(co, -1, 1)), t = Math.min(r / Math.tan(th / 2), la, lb), p = [x1 + a[0] / la * t, y1 + a[1] / la * t], q = [x1 + b[0] / lb * t, y1 + b[1] / lb * t]; this.lineTo(...p); this.quadraticCurveTo(x1, y1, ...q);
    }
    rect(x, y, w, h) { this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.closePath(); }
    roundRect(x, y, w, h, r) { r = Array.isArray(r) ? r[0] : r; this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); }
    closePath() { if (this.q) { this.q.z = true; const p = this.q.p; this.q = null; this._z = [p[0], p[1]]; } }
  }
  const rec = I.rec = fn => {
    if (fn.s) return fn; const r = new Rec();
    if (Array.isArray(fn)) { fn.forEach(([x, y], i) => (i ? r.lineTo(x, y) : r.moveTo(x, y))); r.closePath(); } else { const keep = ctx; ctx = r; try { fn(r); } finally { ctx = keep; } }
    return { s: r.s.filter(q => q.p.length > 3) };
  };
  const trace = I.trace = P => { ctx.beginPath(); for (const { p, z } of P.s) { ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); if (z) ctx.closePath(); } };
  const bounds = P => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const { p } of P.s) for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); } return [a, b, c, d]; };
  I.fill = (fn, col) => { const P = rec(fn); trace(P); ctx.fillStyle = col; ctx.fill(); return P; };
  I.clip = (fn, paint) => { const P = rec(fn); ctx.save(); trace(P); ctx.clip(); try { paint(P); } finally { ctx.restore(); } return P; };

  /* ---------- the brush ---------- */
  // adds one stroke along the points q to the path being built. w(u, nx, ny) = its width there
  function stroke(q, w, wob, seed, step) {
    const n0 = q.length / 2; if (n0 < 2) return; let L = 0; const S = [0]; for (let i = 1; i < n0; i++) S.push(L += Math.hypot(q[i * 2] - q[i * 2 - 2], q[i * 2 + 1] - q[i * 2 - 1])); if (L < 0.05) return;
    const n = Math.max(2, Math.min(260, Math.ceil(L / (step || cl(L / 16, 1.6, 9))))), X = [], Y = []; let k = 0;
    for (let i = 0; i <= n; i++) { const s = L * i / n; while (k < n0 - 2 && S[k + 1] < s) k++; const u = (s - S[k]) / ((S[k + 1] - S[k]) || 1); X.push(lerp(q[k * 2], q[k * 2 + 2], u)); Y.push(lerp(q[k * 2 + 1], q[k * 2 + 3], u)); }
    const A = [], B = [];
    for (let i = 0; i <= n; i++) {
      const a = Math.max(0, i - 1), b = Math.min(n, i + 1), dx = X[b] - X[a], dy = Y[b] - Y[a], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l, s = L * i / n, o = wob ? (nz(s / 26 + 3.1, seed) - 0.5) * 2 * wob + (nz(s / 7, seed + 9) - 0.5) * wob * 0.5 : 0, h = Math.max(0.02, w(i / n, nx, ny, s)) / 2;
      A.push(X[i] + nx * (o + h), Y[i] + ny * (o + h)); B.push(X[i] + nx * (o - h), Y[i] + ny * (o - h));
    }
    ctx.moveTo(A[0], A[1]); for (let i = 2; i < A.length; i += 2) ctx.lineTo(A[i], A[i + 1]); for (let i = B.length - 2; i >= 0; i -= 2) ctx.lineTo(B[i], B[i + 1]); ctx.closePath();
  }
  // where a line has a corner the hand lifts: one stroke from corner to corner
  function pieces({ p, z }) {
    let q = p.slice(); const m = q.length; if (z && Math.hypot(q[0] - q[m - 2], q[1] - q[m - 1]) > 0.02) q.push(q[0], q[1]);
    const n = q.length / 2, ang = (a, b, c) => { const x = Math.atan2(q[c * 2 + 1] - q[b * 2 + 1], q[c * 2] - q[b * 2]) - Math.atan2(q[b * 2 + 1] - q[a * 2 + 1], q[b * 2] - q[a * 2]); return Math.abs(Math.atan2(Math.sin(x), Math.cos(x))); }, cut = [];
    for (let i = 1; i < n - 1; i++) if (ang(i - 1, i, i + 1) > 0.62) cut.push(i);
    const smooth = z && n > 3 && ang(n - 2, 0, 1) <= 0.62; // (closed without a corner at the seam: start at a corner, or go round once)
    if (smooth && cut.length) { const c = cut[0], r = []; for (let i = 0; i < n; i++) { const j = (c + i) % (n - 1); r.push(q[j * 2], q[j * 2 + 1]); } q = r; const cc = cut.map(i => i - c).filter(i => i > 0); return split(q, cc); }
    if (smooth) { q.push(q[2], q[3]); return [{ q, ring: true }]; }
    return split(q, cut);
  }
  const split = (q, cut) => { const out = [], n = q.length / 2; let a = 0; for (const c of [...cut, n - 1]) { if (c > a) out.push({ q: q.slice(a * 2, c * 2 + 2) }); a = c; } return out; };
  I.ink = (fn, lw = 2.2, o = {}) => {
    const P = rec(fn), [lx, ly] = I.light, seed = o.seed === undefined ? 1 : o.seed, wob = o.wob === undefined ? 0.32 : o.wob; let k = 0; ctx.beginPath();
    for (const s of P.s) {
      let A = 0; const p = s.p; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; A += p[i] * p[j + 1] - p[j] * p[i + 1]; } const side = A >= 0 ? 1 : -1, open = o.open || !s.z; // (nx, ny) * side points out of the shape
      for (const { q, ring } of pieces(s)) {
        const id = seed * 13.7 + ++k; let L = 0; for (let i = 2; i < q.length; i += 2) L += Math.hypot(q[i] - q[i - 2], q[i + 1] - q[i - 1]);
        const e = Math.min(0.34, lw * 1.6 / (L || 1)); if (!ring && L > lw * 3 && !open) { const m = q.length, x = (a, b) => { const dx = q[a] - q[b], dy = q[a + 1] - q[b + 1], l = Math.hypot(dx, dy) || 1; return [q[a] + dx / l * lw * 0.3, q[a + 1] + dy / l * lw * 0.3]; }; const h = x(0, 2), t = x(m - 2, m - 4); q[0] = h[0]; q[1] = h[1]; q[m - 2] = t[0]; q[m - 1] = t[1]; }
        stroke(q, (u, nx, ny, d) => { const dark = open ? 0.5 : cl(0.5 - (nx * lx + ny * ly) * side * 0.62), z = o.even ? 1 : 0.5 + 0.78 * dark, f = ring ? 1 : open ? 0.3 + 0.7 * sm(cl(Math.min(u / 0.22, (1 - u) / 0.22))) : 0.62 + 0.38 * sm(cl(Math.min(u, 1 - u) / (e || 0.1))); return lw * z * f * (0.86 + 0.28 * nz(d / 17, id)); }, wob, id, cl(L / 60, Math.max(0.5, lw * 0.45), 8));
      }
    }
    ctx.fillStyle = o.col || INK; ctx.fill(); return P;
  };
  I.lines = (list, w = 1.2, o = {}) => {
    const a = o.a === undefined ? 0.2 : o.a, b = o.b === undefined ? 0.2 : o.b, seed = o.seed || 1, wob = o.wob === undefined ? 0.2 : o.wob; ctx.beginPath();
    list.forEach((q, i) => {
      if (o.q && q.length === 6) { const r = []; for (let j = 0; j <= 14; j++) { const u = j / 14, v = 1 - u; r.push(v * v * q[0] + 2 * u * v * q[2] + u * u * q[4], v * v * q[1] + 2 * u * v * q[3] + u * u * q[5]); } q = r; }
      const lw = Array.isArray(w) ? w[i % w.length] : w; stroke(q, (u, nx, ny, d) => lw * Math.min(1, a + (1 - a) * sm(cl(u / 0.3)), b + (1 - b) * sm(cl((1 - u) / 0.3))) * (0.84 + 0.32 * nz(d / 13, seed + i * 3.3)), wob, seed + i * 7.7);
    });
    ctx.fillStyle = o.col || INK; ctx.fill();
  };
  // short parallel strokes, thin at both ends, thinning out where d is low
  I.hatch = (x, y, w, h, o = {}) => {
    const ang = o.ang === undefined ? -0.9 : o.ang, gap = o.gap || 4, len = o.len || 16, lw = o.w || 0.9, d = o.d === undefined ? 0.6 : o.d, f = typeof d === 'function' ? d : () => d, seed = o.seed || 1, co = Math.cos(ang), si = Math.sin(ang), cx = x + w / 2, cy = y + h / 2, R = (Math.abs(w * co) + Math.abs(h * si)) / 2 + len, S = (Math.abs(w * si) + Math.abs(h * co)) / 2;
    ctx.beginPath();
    for (let v = -S, r = 0; v <= S; v += gap * (0.8 + 0.4 * hs(r + seed * 3.3)), r++) for (let u = -R + hs(r * 1.7 + seed) * len; u < R; u += len * (0.75 + 0.5 * hs(u + r * 3.1 + seed))) {
      const l = len * (0.62 + 0.5 * hs(u * 1.3 + r + seed)), X = cx + u * co - v * si, Y = cy + u * si + v * co, mx = X + co * l / 2, my = Y + si * l / 2; if (mx < x || mx > x + w || my < y || my > y + h) continue; const k = f(mx, my); if (k <= 0 || hs(u * 0.77 + r * 5.1 + seed) > k * 1.15) continue;
      const q = lw * (0.45 + 0.75 * k) / 2, b = (hs(u + r) - 0.5) * l * 0.05, X2 = X + co * l, Y2 = Y + si * l; ctx.moveTo(X, Y); ctx.quadraticCurveTo(mx - si * (q * 2 + b), my + co * (q * 2 + b), X2, Y2); ctx.quadraticCurveTo(mx + si * (q * 2 - b), my - co * (q * 2 - b), X, Y);
    }
    ctx.fillStyle = o.col || INK; ctx.fill();
  };
  // brush feathering: strokes that leave an edge fat and end in a point. pts = a flat line of points, len = a number or u => px
  I.feather = (pts, len, o = {}) => {
    const q = pts.s ? pts.s[0].p : pts, gap = o.gap || 4, lw = o.w || 2.2, seed = o.seed || 1, L = typeof len === 'function' ? len : () => len; let D = 0; for (let i = 2; i < q.length; i += 2) D += Math.hypot(q[i] - q[i - 2], q[i + 1] - q[i - 1]); if (D < 1) return; let next = gap * 0.4, d = 0, k = 0; ctx.beginPath();
    for (let i = 2; i < q.length; i += 2) {
      const dx = q[i] - q[i - 2], dy = q[i + 1] - q[i - 1], l = Math.hypot(dx, dy); if (l < 1e-4) continue;
      while (next < d + l) {
        const u = (next - d) / l, x = q[i - 2] + dx * u, y = q[i - 1] + dy * u, a = o.dir === undefined ? Math.atan2(dy, dx) + (o.flip ? -1 : 1) * Math.PI / 2 : typeof o.dir === 'function' ? o.dir(next / D) : o.dir, j = L(next / D) * (0.7 + 0.5 * hs(k * 2.3 + seed)), ex = x + Math.cos(a) * j, ey = y + Math.sin(a) * j, tx = dx / l * lw / 2, ty = dy / l * lw / 2, bx = -Math.sin(a) * j * (o.bend || 0), by = Math.cos(a) * j * (o.bend || 0);
        if (j > 0.5) { ctx.moveTo(x - tx, y - ty); ctx.quadraticCurveTo(x + (ex - x) * 0.45 - tx * 0.7 + bx, y + (ey - y) * 0.45 - ty * 0.7 + by, ex, ey); ctx.quadraticCurveTo(x + (ex - x) * 0.45 + tx * 0.7 + bx, y + (ey - y) * 0.45 + ty * 0.7 + by, x + tx, y + ty); ctx.closePath(); }
        next += gap * (0.75 + 0.5 * hs(++k + seed));
      }
      d += l;
    }
    ctx.fillStyle = o.col || INK; ctx.fill();
  };
  I.crack = (x, y, l, ang, o = {}) => { const R = I.rng(o.seed || x + y), S = [], go = (x0, y0, a, n, d) => { const q = [x0, y0]; for (let i = 0; i < n; i++) { a += R(-0.55, 0.55); const s = l / 7 * R(0.6, 1.3) * d; x0 += Math.cos(a) * s; y0 += Math.sin(a) * s; q.push(x0, y0); if (d > 0.5 && R() < 0.35) go(x0, y0, a + R.sign() * R(0.5, 1), 3, d * 0.55); } S.push(q); }; go(x, y, ang, 7, 1); I.lines(S, o.w || 1.3, { a: 1, b: 0.1, col: o.col, wob: 0 }); };

  /* ---------- printed dots, specks, washes ---------- */
  I.tone = (x0, y0, x1, y1, col, v = 0.4, o = {}) => {
    const c = o.cell || 4.5, f = typeof v === 'function' ? v : () => v, m = o.max || 0.74; ctx.beginPath();
    for (let j = Math.floor(y0 / (c / 2)); j * c / 2 <= y1 + c / 2; j++) for (let i = Math.floor(x0 / c) - 1; i * c <= x1 + c; i++) { const x = (i + (j & 1 ? 0.5 : 0)) * c, y = j * c / 2; if (x < x0 - c * 0.4 || x > x1 + c * 0.4) continue; const k = f(x, y), r = c * m * Math.sqrt(cl(k)) * 0.72; if (r < 0.3) continue; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
    ctx.fillStyle = col; ctx.fill();
  };
  I.down = (x0, y0, x1, y1, col, o = {}) => I.tone(x0, y0, x1, y1, col, (x, y) => cl((y - y0) / (y1 - y0)) * (o.k || 1), o);
  I.up = (x0, y0, x1, y1, col, o = {}) => I.tone(x0, y0, x1, y1, col, (x, y) => cl((y1 - y) / (y1 - y0)) * (o.k || 1), o);
  I.right = (x0, y0, x1, y1, col, o = {}) => I.tone(x0, y0, x1, y1, col, x => cl((x - x0) / (x1 - x0)) * (o.k || 1), o);
  I.left = (x0, y0, x1, y1, col, o = {}) => I.tone(x0, y0, x1, y1, col, x => cl((x1 - x) / (x1 - x0)) * (o.k || 1), o);
  I.spots = (x, y, w, h, n, col, o = {}) => { const R = I.rng(o.seed || x + y + n), r = o.r || 1.4, f = o.d; ctx.beginPath(); for (let i = 0; i < n; i++) { const X = x + R() * w, Y = y + R() * h, q = r * (0.25 + 0.75 * Math.pow(R(), 3)); if (f && R() > f(X, Y)) continue; ctx.moveTo(X + q, Y); ctx.ellipse(X, Y, q * R(0.8, 1.6), q * R(0.6, 1), R(0, 3), 0, TAU); } ctx.fillStyle = col; ctx.fill(); };
  I.wash = (x0, y0, x1, y1, stops, o = {}) => { const g = o.side ? ctx.createLinearGradient(x0, 0, x1, 0) : ctx.createLinearGradient(0, y0, 0, y1); for (const [k, c] of stops) g.addColorStop(k, c); ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); };
  I.dry = (x, y, w, h, col, o = {}) => { const R = I.rng(o.seed || x + y), n = o.n || 24, a = o.ang || 0, S = []; for (let i = 0; i < n; i++) { const l = (o.len || w * 0.3) * R(0.4, 1), X = x + R() * w, Y = y + R() * h; S.push([X - Math.cos(a) * l / 2, Y - Math.sin(a) * l / 2, X + Math.cos(a) * l / 2, Y + Math.sin(a) * l / 2]); } I.lines(S, o.w || 1.4, { col, a: 0, b: 0, wob: 0.6, seed: o.seed }); };

  /* ---------- solid things ---------- */
  // form shadow: the shape again, moved towards the light, keeps the light colour; what is left is in shadow
  I.shape = (fn, col, o = {}) => {
    const P = rec(fn), lw = o.lw === undefined ? 2.2 : o.lw, sh = o.sh === undefined ? 0 : o.sh, [lx, ly] = I.light; trace(P); ctx.fillStyle = col; ctx.fill();
    if (sh || o.hatch || o.in) {
      ctx.save(); trace(P); ctx.clip(); const [a, b, c, d] = bounds(P);
      if (sh) {
        const sc = o.sc || dk(col, 0.42), off = (k, x) => { ctx.beginPath(); ctx.rect(a - 40, b - 40, c - a + 80, d - b + 80); for (const { p } of P.s) { ctx.moveTo(p[0] + lx * k, p[1] + ly * k); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i] + lx * k, p[i + 1] + ly * k); ctx.closePath(); } ctx.fillStyle = x; ctx.fill('evenodd'); };
        if (o.tone !== false && sh > 3) { ctx.save(); ctx.beginPath(); ctx.rect(a - 40, b - 40, c - a + 80, d - b + 80); for (const { p } of P.s) { ctx.moveTo(p[0] + lx * sh * 1.9, p[1] + ly * sh * 1.9); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i] + lx * sh * 1.9, p[i + 1] + ly * sh * 1.9); ctx.closePath(); } ctx.clip('evenodd'); I.tone(a, b, c, d, sc, 0.42, { cell: o.cell || cl(sh * 0.5, 2.6, 4.5) }); ctx.restore(); }
        off(sh, sc);
      }
      if (o.hatch) I.hatch(a, b, c - a, d - b, { gap: o.gap || 3.4, len: cl((d - b) * 0.3, 5, 22), w: o.hw || 0.9, d: (x, y) => cl((((x - a) / (c - a) - 0.5) * -lx * 2 + ((y - b) / (d - b) - 0.5) * -ly * 2) * 1.3 - 0.35) * o.hatch, seed: o.seed });
      if (o.in) o.in(a, b, c, d);
      ctx.restore();
    }
    if (lw) I.ink(P, lw, o); return P;
  };
  I.box = (x, y, w, h, col, o = {}) => {
    const lw = o.lw === undefined ? 2.2 : o.lw, sh = o.sh === undefined ? Math.min(w * 0.24, 26) : o.sh, sc = o.sc || dk(col, 0.4); ctx.fillStyle = col; ctx.fillRect(x, y, w, h);
    if (o.wash) I.wash(x, y, x + w, y + h, [[0, rgbaOf(lt(col, 0.4), 0.55)], [0.5, rgbaOf(col, 0)], [1, rgbaOf(dk(col, 0.6), 0.5)]]);
    if (sh > 0) { ctx.fillStyle = sc; ctx.fillRect(x + w - sh, y, sh, h); if (sh > 5 && o.tone !== false) I.right(x + w - sh * 2, y, x + w - sh, y + h, sc, { k: 0.5, cell: o.cell || cl(sh * 0.4, 2.8, 4.5) }); }
    if (o.foot) I.down(x, y + h - o.foot, x + w, y + h, sc, { k: 0.6 });
    const e = Math.max(0.8, lw * 0.6); if (o.edge !== false) { ctx.fillStyle = lt(col, 0.55); ctx.fillRect(x, y, w, e); ctx.fillRect(x, y, e, h); }
    if (o.grit) I.spots(x, y, w, h, w * h / 160 * o.grit, dk(col, 0.45), { r: 1.2, seed: o.seed });
    if (lw) I.ink([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], lw, o);
  };
  I.cyl = (x, y, w, h, col, o = {}) => {
    const f = o.flat, lw = o.lw === undefined ? 1.8 : o.lw, d = f ? h : w, sc = o.sc || dk(col, 0.46), g = f ? ctx.createLinearGradient(0, y, 0, y + h) : ctx.createLinearGradient(x, 0, x + w, 0);
    for (const [k, c] of [[0, dk(col, 0.12)], [0.12, lt(col, 0.2)], [0.24, lt(col, 0.6)], [0.32, lt(col, 0.18)], [0.52, col], [0.72, sc], [0.86, sc], [1, dk(col, 0.18)]]) g.addColorStop(k, c); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    if (d > 11 && o.hatch !== 0) { if (f) I.hatch(x, y + h * 0.5, w, h * 0.42, { ang: 1.35, gap: 4, len: h * 0.4, w: 0.8, d: 0.55 }); else I.hatch(x + w * 0.52, y, w * 0.42, h, { ang: 0.25, gap: 4, len: w * 0.4, w: 0.8, d: 0.55 }); }
    if (lw) I.ink(f ? [[x, y], [x + w, y], [x + w, y + h], [x, y + h]] : [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], lw, o);
  };
  // a row of bolts from x0, y0 to x1, y1
  I.rivets = (x0, y0, x1, y1, gap = 12, r = 1.7, col = '#c9d2d8') => {
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / gap)), at = f => { ctx.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u); f(x, y); } ctx.fill(); };
    ctx.fillStyle = INK; at((x, y) => { ctx.moveTo(x + r * 1.35 + 0.4, y + 0.4); ctx.arc(x + 0.4, y + 0.4, r * 1.35, 0, TAU); }); ctx.fillStyle = col; at((x, y) => { ctx.moveTo(x + r * 0.8, y - 0.2); ctx.arc(x - 0.2, y - 0.2, r * 0.8, 0, TAU); });
  };
  // courses of bricks: every one a little off the colour, the joints inked only here and there. o: bw, bh, dark (0..1 how much ink), d(x, y) = more ink there
  I.bricks = (x, y, w, h, col, o = {}) => {
    const bw = o.bw || 22, bh = o.bh || 8, R = I.rng(o.seed || 3), pal = [dk(col, 0.1), dk(col, 0.2), lt(col, 0.1), mix(col, '#7a3a5a', 0.18), lt(col, 0.2), dk(col, 0.3)], B = pal.map(() => new Path2D()), n = Math.ceil(h / bh), m = Math.round(w / bw), W2 = w / m, J = [], F = [], dn = o.d || (() => 0.5); ctx.fillStyle = col; ctx.fillRect(x, y, w, h);
    for (let r = 0; r < n; r++) for (let i = 0; i < m; i++) {
      const X = x + (i + (r % 2 ? 0.5 : 0)) * W2, Y = y + r * bh, k = R(), hh = Math.min(bh, y + h - Y) - 1; if (hh < 1) continue; const put = (px, pw) => { if (k < 0.62) B[Math.floor(k / 0.62 * 6)].rect(px + 0.5, Y + 0.5, pw - 1, hh); };
      if (X + W2 > x + w + 0.1) { put(X, x + w - X); put(x, X + W2 - x - w); } else put(X, W2);
      const d = dn(X + W2 / 2, Y); if (R() < d) J.push([X + R(0, 3), Y + bh, X + W2 * R(0.5, 1), Y + bh]); if (R() < d * 0.8) F.push([X, Y + 1, X, Y + bh - 0.5]); else R();
    }
    B.forEach((p, i) => { ctx.fillStyle = pal[i]; ctx.fill(p); }); ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); I.lines(J, o.lw || 1.1, { col: o.ink || dk(col, 0.72), seed: 3, wob: 0.25 }); I.lines(F, o.lw || 1.1, { col: o.ink || dk(col, 0.72), seed: 5, wob: 0.1 }); ctx.restore();
  };
  // glazed tiles: a light grid, some chipped, a shine across
  I.tiles = (x, y, w, h, col, o = {}) => {
    const s = o.s || 14, t = o.t || s, R = I.rng(o.seed || 7), G1 = [], g = dk(col, o.gd || 0.32), m = Math.round(w / s), S = w / m; ctx.fillStyle = col; ctx.fillRect(x, y, w, h);
    for (let r = 0; r * t < h; r++) for (let i = 0; i < m; i++) { const k = R(), hh = Math.min(t, h - r * t); if (k < 0.12) { ctx.fillStyle = dk(col, R(0.05, 0.2)); ctx.fillRect(x + i * S, y + r * t, S, hh); } else if (k > 0.9) { ctx.fillStyle = lt(col, 0.4); ctx.fillRect(x + i * S, y + r * t, S, hh); } else if (k > 0.875) { ctx.fillStyle = dk(col, 0.55); ctx.beginPath(); ctx.moveTo(x + i * S, y + r * t + hh); ctx.lineTo(x + i * S + S * R(0.4, 0.9), y + r * t + hh); ctx.lineTo(x + i * S, y + r * t + hh * R(0.1, 0.5)); ctx.fill(); } }
    ctx.fillStyle = g; for (let i = 0; i <= m; i++) ctx.fillRect(x + i * S - 0.45, y, 0.9, h); for (let r = 0; r * t <= h; r++) ctx.fillRect(x, y + r * t - 0.45, w, 0.9);
    for (let r = 1; r * t < h; r++) for (let i = 0; i < m; i++) if (R() < 0.16) G1.push([x + i * S, y + r * t, x + i * S + S, y + r * t]); I.lines(G1, 1.1, { col: dk(col, 0.7), wob: 0.1 });
  };
  // an iron girder, x, y = its top left. o.sc, o.riv = rivet gap
  I.girder = (x, y, w, h, col, o = {}) => {
    const f = Math.max(3, h * 0.2), sc = dk(col, 0.5); ctx.fillStyle = dk(col, 0.22); ctx.fillRect(x, y, w, h); I.down(x, y + f, x + w, y + h - f, sc, { k: 0.75, cell: 3.6 }); ctx.fillStyle = sc; ctx.fillRect(x, y + f, w, f * 0.7);
    ctx.fillStyle = col; ctx.fillRect(x, y, w, f); ctx.fillRect(x, y + h - f, w, f); ctx.fillStyle = lt(col, 0.5); ctx.fillRect(x, y, w, Math.max(0.8, f * 0.3)); ctx.fillRect(x, y + h - f, w, Math.max(0.7, f * 0.22)); if (o.rust !== 0) { I.spots(x, y, w, h, w * h / 220, '#a4481e', { r: 2.2, seed: x + 3 }); I.dry(x, y, w, h, '#5a2414', { n: w / 34, ang: 1.57, len: h * 0.7, w: 1.6, seed: x + 7 }); }
    const lw = o.lw || 1.8; I.lines([[x, y + f, x + w, y + f], [x, y + h - f, x + w, y + h - f]], lw * 0.6, { a: 0.8, b: 0.8, seed: x + 1 }); if (h > 12) I.rivets(x + 5, y + h / 2, x + w - 5, y + h / 2, o.riv || 14, Math.min(1.9, h * 0.1), lt(col, 0.35)); if (o.ends === false) I.lines([[x, y, x + w, y], [x, y + h, x + w, y + h]], lw, { a: 1, b: 1, seed: x }); else I.ink([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], lw, o);
  };
  // a bar between two points, with a lit edge (struts, braces). list of [x0, y0, x1, y1]
  I.bars = (list, w, col, o = {}) => {
    const lw = o.lw || 1.5; I.lines(list, w + lw * 2, { a: 1, b: 1, wob: 0, col: o.ink || INK }); I.lines(list, w, { a: 1, b: 1, wob: 0, col }); const off = k => list.map(([a, b, c, d]) => { const l = Math.hypot(c - a, d - b) || 1, nx = (d - b) / l, ny = -(c - a) / l, s = nx * I.light[0] + ny * I.light[1] > 0 ? k : -k; return [a + nx * s, b + ny * s, c + nx * s, d + ny * s]; });
    if (w > 2.4) { I.lines(off(-w * 0.27), w * 0.42, { a: 1, b: 1, wob: 0, col: o.sc || dk(col, 0.45) }); I.lines(off(w * 0.32), w * 0.24, { a: 1, b: 1, wob: 0, col: lt(col, 0.5) }); }
  };
  // a rope or cable along flat points: twist marks when o.twist
  I.cable = (q, w, col, o = {}) => { I.lines([q], w + (o.lw || 1.4) * 2, { a: 1, b: 1, wob: 0, col: INK }); I.lines([q], w, { a: 1, b: 1, wob: 0, col }); const T = []; for (let i = 2; i < q.length; i += 2) { const dx = q[i] - q[i - 2], dy = q[i + 1] - q[i - 1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l; T.push([q[i - 2] + nx * w * 0.24, q[i - 1] + ny * w * 0.24, q[i] + nx * w * 0.24, q[i + 1] + ny * w * 0.24]); } I.lines(T, w * 0.26, { a: 1, b: 1, wob: 0, col: lt(col, 0.6) }); if (o.twist) { const S = []; for (let i = 2; i < q.length; i += 2) { const dx = q[i] - q[i - 2], dy = q[i + 1] - q[i - 1], l = Math.hypot(dx, dy) || 1; for (let s = 0; s < l; s += o.twist) { const x = q[i - 2] + dx * s / l, y = q[i - 1] + dy * s / l, ux = dx / l * w * 0.5, uy = dy / l * w * 0.5, nx = dy / l * w * 0.45, ny = -dx / l * w * 0.45; S.push([x - ux + nx, y - uy + ny, x + ux - nx, y + uy - ny]); } } I.lines(S, Math.max(0.7, w * 0.18), { a: 1, b: 1, wob: 0, col: dk(col, 0.6) }); } };
  I.chain = (x0, y0, x1, y1, r = 5, col = '#a9b4bd') => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / (r * 1.5))), a = Math.atan2(y1 - y0, x1 - x0); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; ctx.save(); ctx.translate(lerp(x0, x1, u), lerp(y0, y1, u)); ctx.rotate(a); if (i % 2) I.lines([[-r, 0, r, 0]], r * 0.75, { a: 1, b: 1, wob: 0 }); else { ctx.lineWidth = r * 0.72; ctx.strokeStyle = INK; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.6, 0, 0, TAU); ctx.stroke(); ctx.lineWidth = r * 0.34; ctx.strokeStyle = col; ctx.stroke(); } ctx.restore(); } };
  // a pipe on the wall, lying down, with flanges
  I.pipe = (x, y, w, d, col, o = {}) => { I.cyl(x, y, w, d, col, { flat: true, lw: 0 }); I.lines([[x, y, x + w, y], [x, y + d, x + w, y + d]], [1.1, 2.1], { a: 1, b: 1, seed: y }); if (o.gap) for (let q = x + (o.off || 30); q < x + w - 6; q += o.gap) { I.cyl(q, y - d * 0.22, d * 0.8, d * 1.44, col, { flat: true, lw: 1.4 }); I.lines([[q + d * 0.4, y - d * 0.2, q + d * 0.4, y + d * 1.2]], 1, { a: 1, b: 1 }); } if (o.drip) { const R = I.rng(y + 3), S = []; for (let i = 0; i < w / 60; i++) { const X = x + R() * w; S.push([X, y + d, X + R(-1, 1), y + d + R(8, 34)]); } I.lines(S, 2.2, { a: 0.8, b: 0, col: rgbaOf(dk(col, 0.7), 0.5) }); } };
  // light on a wall: a cone that is brighter in the middle, dots along its rim
  I.pool = (x, y, w0, y1, w1, col, o = {}) => { const g = ctx.createLinearGradient(0, y, 0, y1), a = o.a || 0.5, c = k => { ctx.beginPath(); ctx.moveTo(x - w0 * k, y); ctx.lineTo(x - w1 * k, y1); ctx.quadraticCurveTo(x, y1 + w1 * 0.22 * k, x + w1 * k, y1); ctx.lineTo(x + w0 * k, y); ctx.closePath(); }; g.addColorStop(0, rgbaOf(col, a)); g.addColorStop(1, rgbaOf(col, a * 0.25)); ctx.save(); ctx.globalCompositeOperation = o.op || 'screen'; ctx.fillStyle = g; for (const k of [1, 0.72, 0.42]) { c(k); ctx.globalAlpha = 0.5; ctx.fill(); } ctx.restore(); };
  // letters painted on something: a stencil face, worn. Not an effect word (that is COMIC.word)
  I.letters = (s, x, y, size, col, o = {}) => {
    ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.skew) ctx.transform(1, 0, o.skew, 1, 0, 0); ctx.font = (o.font || COMIC.disp(size)); ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; if (o.w) ctx.scale(Math.min(1, o.w / ctx.measureText(s).width), 1);
    if (o.shadow) { ctx.fillStyle = o.shadow; ctx.fillText(s, size * 0.05, size * 0.07); } if (o.lw) { ctx.strokeStyle = o.ink || INK; ctx.lineWidth = o.lw; ctx.strokeText(s, 0, 0); } ctx.fillStyle = col; ctx.fillText(s, 0, 0); ctx.restore();
  };
  // a cumulus cloud: heads that grow out of each other, lit on top, hatched underneath. w wide, foot at y
  I.cloud = (x, y, w, pal, seed = 1, o = {}) => { const u = Quill.pure; Quill.pure = true; try { QB.cloud(ctx, x, y, w, { lite: pal[0], mid: pal[1], dark: pal[2] }, seed, o); } finally { Quill.pure = u; } };
  // one round head of smoke or foam, inked: a few arcs, a shadow, feathering
  // a bendy limb, drawn afresh every frame (a rubber arm, a tentacle): pt(u) => [x, y] for u 0..1, w0 and w1 = how thick it is
  // at its two ends. o.sc shadow, o.hi light, o.n steps, o.w(u) = thickness, o.bands = [[u0, u1, colour], ...], o.flat = no round end
  I.limb = (pt, w0, w1, col, o = {}) => {
    const n = o.n || 18, M = [], s = pt(1)[0] < pt(0)[0] ? -1 : 1; for (let i = 0; i <= n; i++) { const u = i / n, a = pt(Math.max(0, u - 0.02)), b = pt(Math.min(1, u + 0.02)), p = pt(u), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = (o.w ? o.w(u) : lerp(w0, w1, u)) / 2; M.push([p[0], p[1], s * (b[1] - a[1]) / l * d, -s * (b[0] - a[0]) / l * d, d]); }
    const side = (k, a = 0, b = n) => { for (let i = a; i <= b; i++) ctx.lineTo(M[i][0] + M[i][2] * k, M[i][1] + M[i][3] * k); }, back = (k, a = 0, b = n) => { for (let i = b; i >= a; i--) ctx.lineTo(M[i][0] + M[i][2] * k, M[i][1] + M[i][3] * k); }, all = () => { ctx.beginPath(); side(1); if (!o.flat) { const e = M[n], a = Math.atan2(e[3], e[2]), z = pt(1), y = pt(0.96), f = (z[0] - y[0]) * e[3] - (z[1] - y[1]) * e[2] > 0; ctx.arc(e[0], e[1], e[4], a, a + Math.PI, f); } back(-1); ctx.closePath(); };
    ctx.lineJoin = 'round'; all(); ctx.strokeStyle = INK; ctx.lineWidth = o.lw || 4.6; ctx.stroke(); ctx.fillStyle = col; ctx.fill();
    for (const [u0, u1, c] of o.bands || []) { const a = Math.round(u0 * n), b = Math.max(a + 1, Math.round(u1 * n)); ctx.fillStyle = c; ctx.beginPath(); side(1, a, b); back(-1, a, b); ctx.fill(); }
    ctx.fillStyle = o.sc || dk(col, 0.4); if (o.bands) ctx.globalAlpha *= 0.62; ctx.beginPath(); side(-1); back(-0.3); ctx.fill(); if (o.bands) ctx.globalAlpha /= 0.62; ctx.fillStyle = o.hi || lt(col, 0.5); ctx.beginPath(); side(0.76, 1, n - 1); back(0.48, 1, n - 1); ctx.fill(); ctx.lineJoin = 'miter'; return M;
  };
  I.puff = (x, y, r, col, o = {}) => { const s = o.seed || x + y, P = rec(() => { ctx.beginPath(); const n = 7; for (let i = 0; i <= n; i++) { const a = i / n * TAU + hs(s) * 3, a2 = (i + 0.5) / n * TAU + hs(s) * 3, q = r * (0.86 + 0.2 * hs(s + i % n)); if (!i) ctx.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); else { const b = a - TAU / n / 2, Q = r * 1.32; ctx.quadraticCurveTo(x + Math.cos(b) * Q, y + Math.sin(b) * Q, x + Math.cos(a) * q, y + Math.sin(a) * q); } } ctx.closePath(); }); I.shape(P, col, { lw: o.lw === undefined ? 1.6 : o.lw, sh: r * 0.42, sc: o.sc || dk(col, 0.25), cell: cl(r * 0.2, 2.4, 4), seed: s, col: o.ink }); };
  I.glint = (x, y, r, col = '#ffffff') => { ctx.beginPath(); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.lineTo(x + Math.cos(a + 0.785) * r * 0.16, y + Math.sin(a + 0.785) * r * 0.16); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
  return I;
})();
