/* Pip & Bo - 20-1 Volcano Dragon: what lies behind, drawn with the pen (Dec 2026).

   Eight places, each a page of its own with its own light: the valley on a golden afternoon, the crags over the clouds, the
   crater, Gong Gorge by moonlight, Cinder's den, the burning side of the mountain, the glass tubes, and the valley by night.
     VDV.sets[name] = { sky: paint(c, w, h), strips: [{ par, w (screens), up, top, drift, lit, paint(c, w, h, R, p) }, ...] }
        far to near, colours as they are seen. up: how much it sinks when the camera climbs; top: px painted above the picture for
        that; lit: a strip that is only light (windows), as strong as the look says.
     VDV.draw(name, camX, up, o)   draws one, painted in the background (js/painters.js) and kept (VDV.kept)
   The painters: `volcano`, `tower`, `wall`, `stacks` and what stands on them. Rock is not outlined blobs: VDV.mass lays brush
   marks over it whose tone comes from how the surface lies to the light (upper right), and VDV.cracks draws where it broke. */
'use strict';

const VDV = {
  sets: {}, kept: new Map(),

  // paint with this much air in front of it, colours taken as they are
  at(air, fn) { return function (...a) { const u = Quill.air, v = Quill.pure; Quill.air = air; Quill.pure = true; try { fn.apply(VDV, a); } finally { Quill.air = u; Quill.pure = v; } }; },

  /* ---------- stone ---------- */
  // tones from dark to light: v = 0..1
  ramp(cols) { const m = cols.length - 1, C = new Map(); return v => { const k = Math.round(clamp(v, 0, 1) * 24); let q = C.get(k); if (!q) { const t = k / 24 * m, i = Math.min(m - 1, Math.floor(t)); C.set(k, q = hexOf(qMix(cols[i], cols[i + 1], t - i))); } return q; }; },
  // cover the shape P with brush marks. v(x, y) = how light it is there, a(x, y) = which way the stone runs, ramp = its colours.
  // o: { size, seed, k: how strong, ink, dens: hatching }
  mass(c, P, v, a, cols, o = {}) {
    const [x, y, w, h] = P.box(), col = this.ramp(cols), R = Brush.rng(o.seed || 3), s0 = o.size || 26, g = Quill.cut(c, P), ang = typeof a === 'function' ? a : () => a; g.fillStyle = col(0.42); g.fillRect(x - 4, y - 4, w + 8, h + 8);
    for (const [k, al, turn, fat] of [[2.1, 0.8, 0.2, 0.5], [1, 0.72, 0.26, 0.42], [0.5, 0.62, 0.34, 0.36]]) { const s = s0 * k, st = s * 0.42, B = Quill.brush(g); for (let j = y - st; j < y + h + st; j += st) for (let i = x - st; i < x + w + st; i += st * 1.3) { const X = i + R(-0.6, 0.6) * st, Y = j + R(-0.6, 0.6) * st; if (k < 0.6 && R() < 0.35) continue; B.dab(X, Y, ang(X, Y) + R(-turn, turn), s * R(0.8, 1.5), fat, col(v(X, Y) + R(-0.07, 0.07)), 1 + ((i + j) & 3), al * R(0.7, 1.1)); } B.done(); }
    if (o.ink) { const d = o.dens || ((X, Y) => clamp((0.4 - v(X, Y)) * 2.6, 0, 0.85)); Quill.hatch(g, [x, y, w, h], { ang: o.hang === undefined ? -0.95 : o.hang, gap: o.gap || 4, len: o.len || 13, w: o.lw || 0.75, col: o.ink, a: o.ha || 0.5, dens: d, seed: (o.seed || 3) + 4 }); }
    if (o.more) o.more(g); Quill.glue(g);
  },
  // stone that broke in blocks: which block is here ({ id, u: its tone 0..1, e: how far to the next one, a: which way that joint runs })
  block(x, y, sx, sy, seed) {
    const h = QRock.h, i0 = Math.floor(x / sx), j0 = Math.floor(y / sy); let d1 = 1e9, d2 = 1e9, a = 0, b = 0, ax = 0, ay = 0, bx = 0, by = 0;
    for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) { const px = (i + 0.12 + 0.76 * h(i, j, seed)) * sx, py = (j + 0.12 + 0.76 * h(i, j, seed + 1)) * sy, dx = (x - px) / sx, dy = (y - py) / sy, d = dx * dx + dy * dy; if (d < d1) { d2 = d1; b = a; bx = ax; by = ay; d1 = d; a = i * 73 + j * 1291; ax = px; ay = py; } else if (d < d2) { d2 = d; b = i * 73 + j * 1291; bx = px; by = py; } }
    const nx = (bx - ax) / (sx * sx), ny = (by - ay) / (sy * sy); return { id: a, to: b, u: h(a, 7, seed + 2), e: Math.sqrt(d2) - Math.sqrt(d1), a: Math.atan2(nx, -ny), dx: (x - ax) / sx, dy: (y - ay) / sy };
  },
  // the light on such stone: great blocks, small ones on them. side(x, y) = -1 (turned away) .. 1 (to the light)
  broken(sx, sy, seed, side, k = 1) {
    return (x, y) => { const wx = 9 * Quill.n1(seed, y * 0.03), a = this.block(x + wx, y, sx, sy, seed), b = this.block(x + wx, y, sx * 0.42, sy * 0.4, seed + 5), l = q => (q.u - 0.5) * 0.62 + q.dx * 0.28 - q.dy * 0.3 - (q.e < 0.07 && !this.shut(q, seed) ? 0.22 : 0); return 0.47 + 0.24 * (side ? side(x, y) : 0) + k * (0.62 * l(a) + 0.42 * l(b)); };
  },
  shut(q, seed) { return QRock.h(Math.min(q.id, q.to), Math.max(q.id, q.to), seed) < 0.42; },
  // ... and the pen where the blocks meet: fine strokes that follow the joints, heavier round the great ones
  cracks(c, box, sx, sy, seed, ink, o = {}) {
    const [x0, y0, w, h] = box, R = Brush.rng(seed + 9), A = [], B = [], st = o.step || 4.2; for (let y = y0; y < y0 + h; y += st) for (let x = x0; x < x0 + w; x += st) { const X = x + R(-2, 2), Y = y + R(-2, 2); if (o.keep && !o.keep(X, Y)) continue; const wx = 9 * Quill.n1(seed, Y * 0.03), a = this.block(X + wx, Y, sx, sy, seed); if (a.e < 0.036) { if (this.shut(a, seed)) continue; const l = 6.5; A.push([X - Math.cos(a.a) * l, Y - Math.sin(a.a) * l, X + Math.cos(a.a) * l, Y + Math.sin(a.a) * l]); continue; } if (o.fine === 0) continue; const b = this.block(X + wx, Y, sx * 0.42, sy * 0.4, seed + 5); if (b.e < 0.045 && R() < 0.7 && !this.shut(b, seed + 4)) { const l = 4.6; B.push([X - Math.cos(b.a) * l, Y - Math.sin(b.a) * l, X + Math.cos(b.a) * l, Y + Math.sin(b.a) * l]); } }
    Quill.lines(c, B, (o.w || 1) * 0.7, rgbaOf(hexOf(ink), 0.42 * (o.a || 1)), { wob: 0.4, seed }); Quill.lines(c, A, (o.w || 1) * 1.15, rgbaOf(hexOf(ink), 0.7 * (o.a || 1)), { wob: 0.4, seed: seed + 1 });
  },
  mist(c, w, y0, y1, col, a, h = 540) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, rgbaOf(col, 0)); g.addColorStop(1, rgbaOf(col, a)); c.fillStyle = g; c.fillRect(0, y0, w, h - y0 + 40); },
  // only what is already painted takes this colour (the air in front of a strip): a at y0, b at y1
  air(c, w, col, y0, a, y1, b) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, rgbaOf(col, a)); g.addColorStop(1, rgbaOf(col, b)); c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(-20, -900, w + 40, 1600); c.restore(); },
  glow(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgbaOf(col, a)); g.addColorStop(0.4, rgbaOf(col, a * 0.42)); g.addColorStop(1, rgbaOf(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); },

  /* ---------- Dragon Peak ----------
     x = its middle, base = its foot, w wide, h high. A cone of ash and old lava, cut by gullies that run down from the rim; two
     crags stand on the rim like horns, which gave it its name. o: { cols (dark to light), ink, haze, hot: 0..1, plume: colours } */
  volcano(c, x, base, w, h, o) {
    const top = base - h, rw = w * 0.085, sd = o.seed || 4, hw = v => rw + (w / 2 - rw) * Math.pow(Math.max(0, v), 1.62), dw = v => (w / 2 - rw) * 1.62 * Math.pow(Math.max(0.001, v), 0.62), edge = (v, d) => x + d * (hw(v) * (1 + 0.028 * Quill.n1(sd + d, v * 13) + 0.012 * Quill.n1(sd + d + 5, v * 41)));
    const rim = [[-0.97, -0.03], [-0.9, -0.066], [-0.84, -0.07], [-0.78, -0.108], [-0.7, -0.112], [-0.64, -0.078], [-0.55, -0.056], [-0.42, -0.018], [-0.2, 0.008], [0.06, 0.018], [0.3, 0.004], [0.44, -0.01], [0.56, -0.04], [0.66, -0.05], [0.73, -0.086], [0.8, -0.08], [0.88, -0.044], [0.96, -0.02]], P = Quill.path(g => { g.moveTo(edge(1, -1), base + 4); for (let i = 30; i >= 0; i--) g.lineTo(edge(i / 30, -1), top + h * i / 30); for (const [u, d] of rim) g.lineTo(x + u * rw * 1.02, top + d * h); for (let i = 0; i <= 30; i++) g.lineTo(edge(i / 30, 1), top + h * i / 30); g.lineTo(edge(1, 1), base + 4); g.closePath(); });
    // where on the cone: th = round it (-1.57 left .. 1.57 right), v = down it. Gullies lie at whole numbers of `ph`
    const N1 = 9, N2 = 21, ph = (th, v, n, s) => th * n / 3.1416 + 0.42 * Quill.n1(s, v * 5) + 0.2 * Quill.n1(s + 1, v * 14 + th), cone = (X, Y) => { const v = clamp((Y - top) / h, 0, 1); return [Math.asin(clamp((X - x) / hw(v), -0.999, 0.999)), v]; }, saw = p => { const f = p - Math.floor(p); return Math.sin(f * 6.283) * 0.7 + Math.sin(f * 12.566) * 0.2; };
    const lit = (X, Y) => { const [th, v] = cone(X, Y), g = 0.5 + 0.5 * v; return 0.4 + 0.3 * Math.sin(th + 0.12) - g * 0.44 * saw(ph(th, v, N1, sd)) - (0.14 + 0.2 * v) * saw(ph(th, v, N2, sd + 3)) + (QForm.n2(X * 0.07 + sd, Y * 0.05) - 0.5) * 0.2 - (v < 0.06 ? 0.06 : 0); }, fall = (X, Y) => { const [th, v] = cone(X, Y); return Math.atan2(h, Math.sin(th) * dw(v)); };
    if (o.plume) { const L = [], R = Brush.rng(sd + 2), n = o.puffs || 9; for (let i = 0; i < n; i++) { const u = i / (n - 1); L.push([x - w * 0.02 - Math.pow(u, 1.35) * h * (o.lean || 1.1) + R(-0.02, 0.02) * h, top - h * (0.02 + 0.5 * Math.pow(u, 0.8)) + R(-0.03, 0.03) * h, h * (0.062 + 0.15 * u)]); } QB.billow(c, L, o.plume, sd + 7); }
    if (o.hot) this.glow(c, x, top - h * 0.02, h * 0.5, '#ff9a4c', 0.75 * o.hot);
    this.mass(c, P, lit, fall, o.cols, { size: clamp(h * 0.085, 12, 32), seed: sd, ink: o.ink, ha: 0.42, gap: clamp(h * 0.014, 2.8, 4.6), len: clamp(h * 0.06, 8, 20), hang: 1.2, more: g => {
      const G = [], F = []; for (const [n, s, L, lo] of [[N1, sd, G, 0.05], [N2, sd + 3, F, 0.2]]) for (let k = -n; k <= n; k++) { let q = [], u0 = lo + 0.14 * QRock.h(k, n, 3), u1 = 0.6 + 0.4 * QRock.h(k, n, 5); for (let v = u0; v <= u1; v += 0.028) { const th = (k + 0.5 - 0.42 * Quill.n1(s, v * 5)) * 3.1416 / n - 0.2 * Quill.n1(s + 1, v * 14) * 3.1416 / n; if (Math.abs(th) > 1.5) { if (q.length > 7) L.push(q); q = []; continue; } q.push(x + Math.sin(th) * hw(v), top + v * h); } if (q.length > 7) L.push(q); }
      Quill.lines(g, F, clamp(h * 0.0036, 0.6, 1.1), rgbaOf(hexOf(o.ink), 0.45), { wob: 0.7, seed: sd, a: 0.3, b: 0.5 }); Quill.lines(g, G, clamp(h * 0.0058, 0.8, 1.9), rgbaOf(hexOf(o.ink), 0.68), { wob: 0.8, seed: sd + 1, a: 0.2, b: 0.5 });
      // snow, or pale ash, on the shoulders between the gullies
      if (o.snow) { const B = Quill.brush(g), R = Brush.rng(sd + 6); for (let i = 0; i < h * 6; i++) { const v = Math.pow(R(), 1.5) * 0.46, th = R(-1.4, 1.4), p = ph(th, v, N1, sd), f = p - Math.floor(p); if (f < 0.42 || f > 0.96 || R() < v * 1.6) continue; const X = x + Math.sin(th) * hw(v), Y = top + v * h; B.dab(X, Y, fall(X, Y) + R(-0.1, 0.1), h * R(0.03, 0.075), 0.3, th > 0.1 ? o.snow : hexOf(qMix(o.snow, o.cols[1], 0.42)), 1 + (i & 3), 0.75); } B.done(); }
      if (o.hot) { // the lava finds the gullies, and thins out on its way
        const S = []; for (const [k, u1, a, u0] of [[-2.5, 0.62, 0.8, 0.1], [-0.5, 0.8, 1, 0], [1.5, 0.5, 0.7, 0.16], [3.5, 0.86, 0.9, 0.05]]) { const q = []; for (let v = u0; v <= u1; v += 0.025) { const th = (k - 0.42 * Quill.n1(sd, v * 5)) * 3.1416 / N1; q.push(x + Math.sin(clamp(th, -1.5, 1.5)) * hw(v) + h * 0.008 * Quill.n1(k * 3 + 9, v * 34), top + v * h + (v < 0.03 ? h * 0.012 : 0)); } S.push([q, a]); const m = Math.floor(q.length / 4) * 2, q2 = q.slice(m, m + 2); for (let i = 1; i < 9; i++) q2.push(q[m] + (k > 0 ? 1 : -1) * i * h * 0.013 + h * 0.006 * Quill.n1(k, i), q[m + 1] + i * h * 0.03); if (q2[0] !== undefined) S.push([q2, a * 0.6]); }
        const L = S.map(s => s[0]), wd = (k0, m) => i => clamp(h * k0 * S[i][1], m, 40); for (const [k0, m, col, al] of [[0.062, 6, '#ff7a34', 0.14], [0.03, 3, '#ff7a34', 0.3], [0.0135, 1.6, '#f2702c', 0.95], [0.0062, 0.8, '#ffd27c', 1]]) Quill.lines(g, L, wd(k0, m), rgbaOf(col, al * o.hot), { smooth: true, wob: 0.6, seed: 5, a: 0.16, b: 0.7 });
      } } });
    // the far wall of the crater looks over the near lip, lit from below when it is awake
    const q = []; for (let i = 30; i >= 0; i--) q.push(edge(i / 30, -1), top + h * i / 30); for (const [u, d] of rim) q.push(x + u * rw * 1.02, top + d * h); const e = []; for (let i = 0; i <= 30; i++) e.push(edge(i / 30, 1), top + h * i / 30); const lw = clamp(h * 0.0068, 0.9, 2.2); Quill.line(c, q, lw, rgbaOf(hexOf(o.ink), 0.86), { a: 0.3, b: 0, seed: sd, wob: 0.7 }); Quill.line(c, e, lw * 0.8, rgbaOf(hexOf(o.ink), 0.7), { a: 0, b: 0.4, seed: sd + 2, wob: 0.7 });
    if (o.hot) { const r = []; for (const [u, d] of rim) if (Math.abs(u) < 0.6) r.push(x + u * rw, top + d * h + h * 0.004); Quill.line(c, r, h * 0.02, rgbaOf('#ff8a3c', 0.5 * o.hot), { a: 0.3, b: 0.3 }); Quill.line(c, r, h * 0.008, rgbaOf('#ffe0a0', 0.95 * o.hot), { a: 0.3, b: 0.3 }); this.glow(c, x, top, h * 0.24, '#ffc070', 0.6 * o.hot); }
    if (o.haze) { const g = c.createLinearGradient(0, base - h * (o.hz || 0.42), 0, base); g.addColorStop(0, rgbaOf(o.haze, 0)); g.addColorStop(1, rgbaOf(o.haze, 0.94)); P.on(c); c.fillStyle = g; c.fill(); }
  },

  /* ---------- things of stone ---------- */
  // a tower of rock standing in the clouds: ledges with pines on them. x = its middle, base = its foot. o: { cols, ink, seed, B: how
  // big it breaks, leaf (or none), air: [colour, a at the top, a at the foot] }. Tells where one can stand: [x0, x1, y] each
  tower(c, x, base, w, h, o) {
    const R = Brush.rng(o.seed), sd = o.seed, n = Math.max(4, Math.round(h / 62)), L = [], Rr = [], ledge = []; let hw = w * 0.2, cx = x + R(-0.05, 0.05) * w; const y0 = base - h; L.push([cx - hw, y0 + R(0, 8)]); Rr.push([cx + hw, y0 + R(0, 10)]); ledge.push([cx - hw, cx + hw, y0 + 4]);
    for (let i = 1; i <= n; i++) { const u = i / n, y = y0 + h * u - R(4, 16), d = w * 0.3 / n; cx += (x - cx) * 0.3; for (const [A, s] of [[L, -1], [Rr, 1]]) { const e = A[A.length - 1], out = d * R(0.2, 1.9), yy = y + R(-14, 14); A.push([e[0] - s * R(0, 5), (e[1] * 0.4 + yy * 0.6)], [e[0] + s * R(-1, 4), yy]); if (i < n && out > d * 0.75) { const k = R(5, 12); A.push([e[0] + s * (out + k), yy + R(2, 6)]); ledge.push(s < 0 ? [e[0] - out - k, e[0] + 2, yy + 3] : [e[0] - 2, e[0] + out + k, yy + 3]); } } }
    L.push([L[L.length - 1][0] - 6, base + 4]); Rr.push([Rr[Rr.length - 1][0] + 6, base + 4]); const P = Quill.path(g => { L.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); for (let i = Rr.length - 1; i >= 0; i--) g.lineTo(Rr[i][0], Rr[i][1]); g.closePath(); }), B = o.B || clamp(w * 0.24, 16, 46), hwAt = y => w * (0.2 + 0.3 * clamp((y - y0) / h, 0, 1)), v = this.broken(B, B * 1.7, sd, (X, Y) => clamp((X - x) / hwAt(Y), -1.2, 1.2));
    this.mass(c, P, v, 1.45, o.cols, { size: B * 0.62, seed: sd, ink: o.ink, gap: 3.6, len: 12, hang: -0.95, more: g => { this.cracks(g, P.box(), B, B * 1.7, sd, o.ink, { w: clamp(w / 150, 0.75, 1.2) }); if (o.air) this.air(g, 4000, o.air[0], y0, o.air[1], base, o.air[2]); } });
    const lw = clamp(w / 110, 1, 1.9), fl = A => A.reduce((q, e) => (q.push(e[0], e[1]), q), []); Quill.line(c, fl(L), lw * 1.15, rgbaOf(hexOf(o.ink), 0.85), { a: 0, b: 0.3, seed: sd, wob: 0.6 }); Quill.line(c, fl(Rr), lw * 0.85, rgbaOf(hexOf(o.ink), 0.72), { a: 0, b: 0.3, seed: sd + 1, wob: 0.6 }); Quill.line(c, [L[0][0], L[0][1], x, y0 + 1, Rr[0][0], Rr[0][1]], lw, rgbaOf(hexOf(o.ink), 0.8), { a: 0, b: 0, seed: sd });
    if (o.leaf) for (const [a, b, y] of ledge) this.green(c, a, b, y, o.leaf, sd + Math.round(y), o); return ledge;
  },
  // what grows on a ledge from a to b at y: moss and grass hanging over the edge, a bush, and pines where there is room
  green(c, a, b, y, leaf, seed, o = {}) {
    const R = Brush.rng(seed), G = QB.pal({ leaf }), w = b - a; for (const [col, n, d, l] of [[G.deep, 1.1, 3, 7], [G.dark, 1.2, 1, 6], [G.mid, 1.1, -1, 5], [G.lite, 0.5, -2, 4]]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < w * n; i++) QB.leafTo(c, a + R(0, 1) * w, y + d + R(-1.5, 2.5), l * R(0.6, 1.3), R() < 0.55 ? R(1, 2.1) : R(-2.3, -0.8), 0.32); c.fill(); }
    if (w > 16 && o.trees !== 0) for (let i = 0; i < w / 26; i++) { const x = a + R(0.12, 0.88) * w, s = (o.trees || 30) * R(0.6, 1.25); if (R() < 0.72) QB.tree(c, x, y + 3, s, { leaf, trunk: o.trunk || '#4d443e' }, R.int(0, 9), 'pine'); else QB.bush(c, x, y + 3, s * 0.5, { leaf }, R.int(0, 9)); }
  },
  // basalt columns, n of them, cw wide each, standing from base up to hgt(i)
  basalt(c, x, base, n, cw, hgt, o) {
    const h = QRock.h, sd = o.seed, col = this.ramp(o.cols), ink = hexOf(o.ink), J = [], K = [], HA = [];
    for (const row of [0, 1]) for (let i = 0; i < n; i++) { const a = x + (i - n / 2 + row * 0.5 + (h(i, row, sd) - 0.5) * 0.2) * cw, w = cw * (1.0 + 0.14 * h(i, row, sd + 1)), t = base - hgt(i, row) + (row ? cw * 0.9 : 0), d = cw * 0.2, u = h(i, row, sd + 2) * 0.24 - (row ? 0 : 0.12), u0 = a + w * 0.28, u1 = a + w * 0.72; if (t > base) continue;
      for (const [p, q, y0, y1, v] of [[a, u0, t, t + d, 0.2 + u], [u0, u1, t + d, t + d * 0.94, 0.42 + u], [u1, a + w, t + d * 0.94, t, 0.72 + u]]) { const g = c.createLinearGradient(0, t, 0, t + (base - t) * 1.1); g.addColorStop(0, col(v + 0.1)); g.addColorStop(1, col(v - 0.24)); c.fillStyle = g; c.beginPath(); c.moveTo(p - 0.4, y0); c.lineTo(q + 0.4, y1); c.lineTo(q + 0.4, base + 8); c.lineTo(p - 0.4, base + 8); c.fill(); }
      const B = Quill.brush(c); for (let k = 0; k < (base - t) / 7; k++) { const e = h(k, i, sd + 7), X = a + (0.12 + 0.76 * h(i, k, sd + 8)) * w; B.dab(X, t + d + e * (base - t), 1.57, cw * (0.5 + 0.7 * h(k, i, sd + 9)), 0.24, col((X < u0 ? 0.16 : X < u1 ? 0.42 : 0.72) + u + (e - 0.5) * 0.3), 1 + (k & 3), 0.5); } B.done();
      const C = Quill.path(g => { g.moveTo(a, t); g.lineTo(a + w * 0.3, t - d); g.lineTo(a + w * 0.74, t - d * 0.96); g.lineTo(a + w, t); g.lineTo(u1, t + d * 0.94); g.lineTo(u0, t + d); g.closePath(); }); Quill.fill(c, C, o.top || col(0.95)); Quill.ink(c, C, clamp(cw / 26, 0.7, 1.4), ink, { seed: i & 63, wob: 0.3 }); const lw = clamp(cw / 24, 0.7, 1.5), A1 = [], A2 = [];
      for (let y = t + d + cw * (0.3 + h(i, 3, sd)); y < base; y += cw * (0.8 + 1.5 * h(i, Math.round(y), sd + 4))) A2.push([a, y - d * 0.5, u0, y + d * 0.4, u1, y + d * 0.36, a + w, y - d * 0.5]); for (let y = t + d; y < base; y += 4) if (h(i, Math.round(y), sd + 5) < 0.75) A2.push([a + 1, y + 2.4, u0 - 1, y - 1.4]); A1.push([a, t, a, base], [a + w, t, a + w, base]); Quill.lines(c, [[u0, t + d, u0, base], [u1, t + d * 0.94, u1, base]], lw * 0.7, rgbaOf(ink, 0.5), { wob: 0.4, seed: i }); Quill.lines(c, A2, lw * 0.62, rgbaOf(ink, 0.48), { wob: 0.3, seed: i + 2 }); Quill.lines(c, A1, lw, rgbaOf(ink, 0.85), { wob: 0.4, seed: i + 3, a: 0, b: 0 }); }
  },
  // lava falling over an edge from y0 to y1, w wide
  lavafall(c, x, y0, y1, w, a = 1, seed = 1) {
    const R = Brush.rng(seed + 4), h = y1 - y0, q = (d, n) => { const e = []; for (let i = 0; i <= n; i++) { const u = i / n; e.push(x + d * w * (0.5 + 0.12 * u) + w * 0.14 * Quill.n1(seed + d * 9, u * 5), y0 + h * u); } return e; }; this.glow(c, x, y0 + h * 0.5, h * 0.62, '#ff7a34', 0.3 * a); this.glow(c, x, y1, w * 5, '#ff9a4c', 0.55 * a);
    c.fillStyle = rgbaOf('#ffb45c', a); c.beginPath(); c.ellipse(x + w * 0.02, y0, w * 0.64, w * 0.24, 0, 0, 6.3); c.fill(); // (it comes over the edge in a round lip)
    Quill.line(c, q(0, 14), w * 1.25, rgbaOf('#c4401e', 0.9 * a), { a: 0, b: 0, seed, wob: 0.8 }); Quill.line(c, q(0.05, 14), w * 0.92, rgbaOf('#f0702a', 0.95 * a), { a: 0, b: 0, seed: seed + 1, wob: 0.8 }); const A = [], B = [], D = []; for (let i = 0; i < 9; i++) { const d = R(-0.8, 0.8), u = R(0, 0.5), v = R(u + 0.2, 1), z = q(d, 14).slice(Math.floor(u * 14) * 2, Math.ceil(v * 14) * 2 + 2); (i % 3 === 0 ? D : i % 3 === 1 ? A : B).push(z); } Quill.lines(c, D, w * 0.13, rgbaOf('#7e2418', 0.7 * a), { wob: 0.5, a: 0.3, b: 0.3 }); Quill.lines(c, A, w * 0.24, rgbaOf('#ffa648', a), { wob: 0.5, a: 0.3, b: 0.3 }); Quill.lines(c, B, w * 0.13, rgbaOf('#ffe6a4', a), { wob: 0.5, a: 0.3, b: 0.3 });
  },
  // water falling from y0 to y1
  fall(c, x, y0, y1, w, cols, a = 1, seed = 1) {
    const R = Brush.rng(seed + 4), h = y1 - y0, L = [[], [], []]; Quill.line(c, [x, y0, x + w * 0.1, y0 + h * 0.5, x, y1], w * 1.1, rgbaOf(cols[1], 0.8 * a), { a: 0.03, b: 0, seed, wob: 0.6 }); for (let i = 0; i < w * 2.2; i++) { const d = R(-0.55, 0.55) * w, u = R(-0.04, 0.75), l = R(0.14, 0.4); L[i % 3].push([x + d, y0 + h * Math.max(0, u), x + d * 1.12 + R(-1, 1), y0 + h * Math.min(1, u + l)]); } L.forEach((q, i) => Quill.lines(c, q, [1.5, 1.1, 0.8][i], rgbaOf([cols[0], cols[2], cols[0]][i], [0.8, 0.55, 0.9][i] * a), { wob: 0.4, seed: seed + i, a: 0.4, b: 0.4 }));
    for (const [r, k] of [[w * 2.6, 0.5], [w * 1.5, 0.6]]) this.glow(c, x, y1, r, cols[0], k * a);
  },
  // a sea of cloud: heads round y, closed below. rows of [y, size, how many]
  sea(c, w, h, p, R, rows, pal, seed) { rows.forEach(([y, s, n], r) => { c.fillStyle = pal.mid; const g = c.createLinearGradient(0, y - s * 0.02, 0, y + s * 0.5); g.addColorStop(0, rgbaOf(hexOf(qMix(pal.mid, pal.dark, 0.5)), 0)); g.addColorStop(0.24, hexOf(qMix(pal.mid, pal.dark, 0.5))); g.addColorStop(1, hexOf(pal.dark)); c.fillStyle = g; c.fillRect(0, y - s * 0.02, w, h + 400); for (let i = 0; i < n; i++) { const x = (i + R(0.1, 0.9)) / n * w, z = s * R(0.7, 1.2); p(x, z * 0.62, X => QB.cloud(c, X, y + R(0, 0.14) * s, z, pal, seed + r * 17 + i, { foot: false })); } }); },
  // a rope bridge between two ledges
  span(c, x0, y0, x1, y1, sag, col, ink) { const f = (u, d) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * 3.1416) * sag + d], q = d => { const e = []; for (let i = 0; i <= 20; i++) e.push(...f(i / 20, d)); return e; }, L = [], S = [], n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 5); for (let i = 1; i < n; i++) { const [x, y] = f(i / n, 0); L.push([x - 1.8, y, x + 1.8, y + 0.4]); if (i % 3 === 0) S.push([x, y, x, y - 8]); } Quill.lines(c, L, 2.6, ink, { a: 0, b: 0 }); Quill.lines(c, L, 1.5, col, { a: 0, b: 0 }); Quill.lines(c, S, 0.7, ink, {}); Quill.line(c, q(-8), 1, ink, { a: 0, b: 0 }); Quill.line(c, q(1), 0.9, ink, { a: 0, b: 0 }); },
  // icicles of stone: from y down (or up, l < 0), with the drip rings in them
  spike(c, x, y, w, l, cols, ink, seed) {
    const s = l < 0 ? -1 : 1, L2 = Math.abs(l), hw = u => w * 0.5 * (Math.pow(1 - u, 1.25) * 0.86 + 0.14 * (1 - u) + 0.05 * Quill.n1(seed, u * 9)) + (u > 0.985 ? 0 : 0.8), bend = u => w * 0.1 * Quill.n1(seed + 4, u * 2), P = Quill.path(g => { g.moveTo(x - w * 0.62, y - s * 4); for (let i = 0; i <= 14; i++) g.lineTo(x + bend(i / 14) - hw(i / 14), y + l * i / 14); for (let i = 14; i >= 0; i--) g.lineTo(x + bend(i / 14) + hw(i / 14), y + l * i / 14); g.lineTo(x + w * 0.62, y - s * 4); g.closePath(); }), v = (X, Y) => { const u = clamp((Y - y) / l, 0, 1), k = (X - x - bend(u)) / Math.max(1, hw(u)); return 0.44 + 0.34 * k + 0.16 * Math.sin(u * L2 * 0.24 + 1.6 * Quill.n1(seed, u * 12)) + 0.12 * Quill.n1(seed + 2, X * 0.3); };
    this.mass(c, P, v, 1.57, cols, { size: clamp(w * 0.5, 7, 26), seed, ink, gap: 3.4, len: clamp(w * 0.3, 6, 14), more: g => { const K = []; for (let u = 0.05; u < 0.9; u += R0(u) / L2) { const b = bend(u), e = hw(u), Y = y + l * u; K.push([x + b - e, Y, x + b, Y + e * 0.32, x + b + e * 0.7, Y + e * 0.1]); } Quill.lines(g, K, 0.8, rgbaOf(hexOf(ink), 0.42), { smooth: true, wob: 0.6, seed, a: 0.2, b: 0.5 }); } }); function R0(u) { return 9 + 16 * QRock.h(Math.round(u * 99), seed, 3); } Quill.ink(c, P, clamp(w / 34, 0.8, 1.7), rgbaOf(hexOf(ink), 0.85), { seed, wob: 0.4 });
  },
  // a face of rock from f(x) down (or up: to the top of the picture): the back of a gorge, of a cave
  face(c, w, f, y1, o) {
    const P = Quill.path(g => { g.moveTo(-6, y1); for (let x = -6; x <= w + 6; x += 9) g.lineTo(x, f(x)); g.lineTo(w + 6, y1); g.closePath(); }), sx = o.B || 60, sy = o.H || sx * 1.5, sd = o.seed, a0 = this.broken(sx, sy, sd, o.side, o.k), W2 = 90, v = (X, Y) => (X > w - W2 ? a0(X, Y) * (w - X) / W2 + a0(X - w, Y) * (1 - (w - X) / W2) : a0(X, Y)); // (its two ends meet)
    this.mass(c, P, v, o.ang === undefined ? 1.45 : o.ang, o.cols, { size: sx * 0.6, seed: sd, ink: o.ink, gap: 4, len: 14, ha: o.ha || 0.44, more: g => { this.cracks(g, [0, P.box()[1], w - W2, P.box()[3]], sx, sy, sd, o.ink, { a: o.a || 0.9, step: o.step || 4.6 }); if (o.more) o.more(g); } }); const q = []; for (let x = -6; x <= w + 6; x += 9) q.push(x, f(x)); if (o.line !== 0) Quill.line(c, q, 1.6, rgbaOf(hexOf(o.ink), 0.8), { a: 0, b: 0, seed: sd, wob: 0.8 });
  },
  // a great gong on its chains: r wide, hanging from y0
  gong(c, x, y0, y, r, o = {}) {
    const ink = o.ink || '#231c16', L = []; for (const d of [-1, 1]) for (let i = 0; i < (y - r * 0.8 - y0) / 7; i++) L.push([x + d * r * 0.56, y0 + i * 7, x + d * r * 0.56 + (i & 1 ? 1.6 : 0), y0 + i * 7 + 6]); Quill.lines(c, L, clamp(r * 0.07, 1.6, 4), ink, { a: 0, b: 0 }); Quill.lines(c, L, clamp(r * 0.035, 0.8, 2), '#a08a5c', { a: 0, b: 0 }); const P = Quill.path(g => g.arc(x, y, r, 0, 6.2832)), v = (X, Y) => { const dx = (X - x) / r, dy = (Y - y) / r, d = Math.hypot(dx, dy); return 0.46 + 0.3 * (dx * 0.6 - dy * 0.7) * (d > 0.8 ? 1.6 : d < 0.3 ? 1.7 : -0.7) + (d > 0.76 && d < 0.84 ? -0.3 : 0) + (d > 0.28 && d < 0.34 ? -0.26 : 0) + 0.12 * Quill.n1(3, d * 22); };
    this.mass(c, P, v, (X, Y) => Math.atan2(Y - y, X - x) + 1.57, o.cols || ['#3c2c20', '#6d5130', '#a07a3e', '#d2a857', '#f4dc98'], { size: r * 0.26, seed: 4, ink, gap: 3.4, len: 10, ha: 0.4 }); Quill.ink(c, P, clamp(r * 0.04, 1, 2.6), ink, { seed: 3 }); for (const k of [0.8, 0.31]) Quill.ink(c, Quill.path(g => g.arc(x, y, r * k, 0, 6.2832)), clamp(r * 0.022, 0.8, 1.6), rgbaOf(ink, 0.7), { seed: 5 });
    // a dragon chasing its tail, beaten into the bronze
    const q = [], K = []; for (let i = 0; i <= 40; i++) { const a = -0.4 + i / 40 * 5.4, k = r * (0.56 + 0.05 * Math.sin(i * 0.9)); q.push(x + Math.cos(a) * k, y + Math.sin(a) * k); if (i % 2) { const n = r * 0.075; K.push([x + Math.cos(a) * (k + n * 0.6), y + Math.sin(a) * (k + n * 0.6), x + Math.cos(a + 0.07) * (k + n * 1.7), y + Math.sin(a + 0.07) * (k + n * 1.7)]); } } Quill.line(c, q, r * 0.09, rgbaOf(ink, 0.72), { a: 0, b: 0.7 }); Quill.line(c, q, r * 0.035, '#e0bb6c', { a: 0, b: 0.8 }); Quill.lines(c, K, r * 0.03, rgbaOf(ink, 0.7), {}); c.fillStyle = rgbaOf(ink, 0.8); c.beginPath(); c.ellipse(q[0], q[1], r * 0.09, r * 0.065, 1.2, 0, 6.3); c.fill();
  },

  // terraces of pale stone that hot water has laid down, each a basin that spills into the next. x = the middle of the top one
  terraces(c, x, y, s, n, cols, water, ink, seed) {
    const R = Brush.rng(seed), L = []; for (let i = 0; i < n; i++) { const w = s * (0.7 + i * 0.36), k = i ? 2 : 1; for (let j = 0; j < k; j++) L.push([x + (k > 1 ? (j - 0.5) * w * 0.92 : 0) + R(-0.06, 0.06) * s, y + i * s * 0.2 + (j ? 0.05 : 0) * s, w * (k > 1 ? 0.62 : 1), s * 0.24]); }
    const M = Quill.path(g => { const H2 = s * (n * 0.2 + 0.9); g.moveTo(x - s * 0.36, y); for (let i = 1; i <= 10; i++) { const u = i / 10; g.lineTo(x - s * (0.36 + (n * 0.36) * Math.pow(u, 0.7)) + s * 0.04 * Math.sin(i * 2.3), y + H2 * u); } for (let i = 10; i >= 0; i--) { const u = i / 10; g.lineTo(x + s * (0.36 + (n * 0.36) * Math.pow(u, 0.7)) + s * 0.04 * Math.sin(i * 1.9), y + H2 * u); } g.closePath(); }); this.mass(c, M, (a, b) => 0.3 + 0.34 * (a - x) / s / n + 0.2 * Math.sin(a * 0.36 + 2 * Quill.n1(seed, b * 0.05)) - 0.12 * (b - y) / s, 1.57, cols, { size: s * 0.12, seed, ink, gap: 3.8, len: 11 }); Quill.ink(c, M, 1.3, rgbaOf(hexOf(ink), 0.8), { seed, wob: 0.6 });
    for (const [X, Y, w, d] of L) {
      const lip = [], m = 26; for (let i = 0; i <= m; i++) { const a = i / m * 3.1416; lip.push([X + Math.cos(a) * w * 0.5 * (1 + 0.04 * Math.sin(i * 2.1 + X)), Y + Math.sin(a) * w * 0.115 + 1.6 * Math.sin(i * 1.7)]); } const P = Quill.path(g => { g.moveTo(X + w * 0.5, Y - 2); lip.forEach(q => g.lineTo(q[0], q[1])); for (let i = m; i >= 0; i--) g.lineTo(lip[i][0] * 0.94 + X * 0.06, lip[i][1] + d * (0.86 + 0.2 * Math.sin(i * 1.3 + Y))); g.closePath(); });
      this.mass(c, P, (a, b) => 0.36 + 0.36 * (a - X) / w + 0.2 * Math.sin(a * 0.42 + 2 * Quill.n1(seed, b * 0.05)) - 0.3 * clamp((b - Y) / d, 0, 1), 1.57, cols, { size: s * 0.09, seed: seed + Math.round(X) % 50, ink, gap: 3.4, len: 9 }); const D = []; for (let i = 1; i < m * 2; i++) { const q = lip[i >> 1]; if (R() < 0.7) D.push([q[0] + R(-3, 3), q[1] + 2, q[0] * 0.98 + X * 0.02 + R(-2, 2), q[1] + d * R(0.3, 0.95)]); } Quill.lines(c, D, 0.8, rgbaOf(hexOf(ink), 0.42), { wob: 0.5, seed, a: 0.1, b: 0.6 });
      const Wt = Quill.path(g => g.ellipse(X, Y - 1, w * 0.485, w * 0.105, 0, 0, 6.2832)), b = c.createLinearGradient(0, Y - w * 0.1, 0, Y + w * 0.1); b.addColorStop(0, water[0]); b.addColorStop(1, water[1]); Wt.on(c); c.fillStyle = b; c.fill(); const G = []; for (let i = 0; i < 7; i++) { const u = R(-0.75, 0.75), e = Math.sqrt(1 - u * u) * w * 0.42; G.push([X - e * R(0.2, 0.9), Y + u * w * 0.085, X + e * R(0.1, 0.8), Y + u * w * 0.085]); } Quill.lines(c, G, 1, rgbaOf(water[2], 0.75), { wob: 0.5, seed, a: 0.4, b: 0.4 }); Quill.ink(c, P, 1, rgbaOf(hexOf(ink), 0.75), { seed, wob: 0.4 }); Quill.line(c, lip.reduce((q, e) => (q.push(e[0], e[1] - 1.2), q), []), 1.8, rgbaOf(cols[cols.length - 1], 0.95), { a: 0, b: 0 });
    }
  },
  // steam that stands over warm water: rounds of it, thinning upwards
  steam(c, x, y, s, col, a, seed) { const R = Brush.rng(seed); for (let i = 0; i < 16; i++) { const u = i / 15, X = x + R(-0.3, 0.3) * s * (0.5 + u) - u * s * 0.3, Y = y - u * s * 1.2, r = s * (0.16 + 0.24 * u); this.glow(c, X, Y, r * 1.7, col, a * (1 - u) * R(0.6, 1)); } const B = Quill.brush(c); for (let i = 0; i < 16; i++) { const u = R(0, 1); B.dab(x + R(-0.3, 0.3) * s - u * s * 0.3, y - u * s, -1.2 + R(-0.5, 0.5), s * R(0.3, 0.6), 0.3, col, 1 + (i & 3), a * 0.5 * (1 - u)); } B.done(); },
  // a stone lantern as tall as a house, roof upon roof: the marks along the old pilgrims' way
  pagoda(c, x, y, s, wall, roof, ink, lit, leaf) {
    const W0 = s * 0.2, n = 3; QB.stones(c, x - W0 * 0.95, y - s * 0.1, W0 * 1.9, s * 0.12, wall, 3, { row: s * 0.04, moss: 0.6 }); let Y = y - s * 0.1; for (let i = 0; i < n; i++) { const w = W0 * (1.3 - i * 0.28), hh = s * (0.17 - i * 0.018); QB.stones(c, x - w / 2, Y - hh, w, hh, wall, 5 + i, { row: s * 0.035, moss: 0.3 }); const D = Quill.path(g => { g.moveTo(x - w * 0.18, Y - 1); g.lineTo(x - w * 0.18, Y - hh * 0.55); g.quadraticCurveTo(x, Y - hh * 0.95, x + w * 0.18, Y - hh * 0.55); g.lineTo(x + w * 0.18, Y - 1); g.closePath(); }); Quill.fill(c, D, lit || '#191a20'); if (lit) this.glow(c, x, Y - hh * 0.4, w * 1.2, lit, 0.5); Quill.ink(c, D, 1, ink, { seed: i }); Quill.ink(c, Quill.path(g => g.rect(x - w / 2, Y - hh, w, hh)), 1.1, ink, { seed: i + 3 }); Y -= hh; const rw = w * 1.02, rh = s * 0.085, P = Quill.path(g => { g.moveTo(x - rw, Y - rh * 0.28); g.quadraticCurveTo(x - rw * 0.7, Y - rh * 0.1, x - w * 0.42, Y - rh); g.lineTo(x + w * 0.42, Y - rh); g.quadraticCurveTo(x + rw * 0.7, Y - rh * 0.1, x + rw, Y - rh * 0.28); g.quadraticCurveTo(x + rw * 0.6, Y + rh * 0.2, x, Y + rh * 0.16); g.quadraticCurveTo(x - rw * 0.6, Y + rh * 0.2, x - rw, Y - rh * 0.28); g.closePath(); }); Quill.fill(c, P, roof); Quill.shade(c, P, ink, { gap: 2.6, a: 0.6, seed: i }); const K = []; for (let k = -6; k <= 6; k++) K.push([x + k * w * 0.065, Y - rh, x + k * w * 0.13, Y + rh * 0.05]); Quill.lines(c, K, 0.8, rgbaOf(ink, 0.55), {}); Quill.ink(c, P, 1.3, ink, { seed: i + 7 }); if (leaf) this.green(c, x - w * 0.9, x - w * 0.2, Y - rh * 0.5, leaf, i + 3, { trees: 0 }); Y -= rh * 0.96; }
    Quill.line(c, [x, Y + 2, x, Y - s * 0.12], s * 0.018, ink, { a: 0, b: 0.4 }); QB.ball(c, x, Y - s * 0.05, s * 0.018, '#b08c4a', 1);
  },
  // the gate the great gong hangs in, hewn from the rock: two pillars and a beam
  gate(c, x, y, s, cols, ink, leaf, r) {
    for (const d of [-1, 1]) { const X = x + d * s * 0.5, P = Quill.path(g => { g.moveTo(X - s * 0.1, y + 6); g.lineTo(X - s * 0.075, y - s * 0.94); g.lineTo(X + s * 0.075, y - s * 0.94); g.lineTo(X + s * 0.1, y + 6); g.closePath(); }), B = s * 0.13; this.mass(c, P, this.broken(B, B * 0.8, 7 + d, (a) => (a - X) / (s * 0.09)), 1.5, cols, { size: s * 0.06, seed: 5 + d, ink, more: g => { this.cracks(g, P.box(), B * 1.4, B, 7 + d, ink, { a: 0.8 }); const K = []; for (let i = 1; i < 9; i++) K.push([X - s * 0.1, y - s * 0.1 * i, X + s * 0.1, y - s * 0.1 * i]); Quill.lines(g, K, 1.5, rgbaOf(hexOf(ink), 0.7), { wob: 0.8 }); } }); Quill.ink(c, P, 1.6, ink, { seed: 4 + d }); }
    const T2 = (dy, hh, w, up) => { const P = Quill.path(g => { g.moveTo(x - s * w, y - s * dy - s * up); g.quadraticCurveTo(x, y - s * dy + s * up * 0.5, x + s * w, y - s * dy - s * up); g.lineTo(x + s * (w - 0.03), y - s * dy + s * hh - s * up * 0.6); g.quadraticCurveTo(x, y - s * dy + s * hh + s * up * 0.4, x - s * (w - 0.03), y - s * dy + s * hh - s * up * 0.6); g.closePath(); }); this.mass(c, P, this.broken(s * 0.2, s * 0.1, 11, (a, b) => 0.3 - (b - (y - s * dy)) / (s * hh)), 0.05, cols, { size: s * 0.07, seed: 8, ink, more: g => this.cracks(g, P.box(), s * 0.22, s * 0.12, 11, ink, { a: 0.8 }) }); Quill.ink(c, P, 1.8, ink, { seed: 6 }); }; T2(0.8, 0.075, 0.62, 0); T2(1.02, 0.1, 0.76, 0.05); this.green(c, x - s * 0.66, x - s * 0.16, y - s * 1.03, leaf, 9, { trees: s * 0.13 }); this.green(c, x + s * 0.3, x + s * 0.7, y - s * 1.04, leaf, 5, { trees: s * 0.1 }); this.gong(c, x, y - s * 0.74, y - s * 0.4, r, { ink: hexOf(ink) });
  },
  // what somebody with big claws has drawn on his wall: himself, a cake, and everyone he would like to invite
  drawing(c, x, y, s, k, col) {
    const L = [], q = (...p) => L.push(p.map((v, i) => (i & 1 ? y + v * s : x + v * s))), ring = (X, Y, r, a0 = 0, a1 = 6.4) => { const e = []; for (let a = a0; a <= a1; a += 0.45) e.push(X + Math.cos(a) * r, Y + Math.sin(a) * r); q(...e); };
    if (k === 0) { q(-0.9, 0.1, -0.7, -0.2, -0.3, -0.32, 0.1, -0.24, 0.42, -0.42, 0.5, -0.72, 0.72, -0.84, 0.98, -0.7, 0.96, -0.56, 0.66, -0.52, 0.6, -0.2, 0.4, 0.1, -0.1, 0.2, -0.5, 0.14, -0.9, 0.1, -1.2, 0.3); q(-0.2, -0.28, -0.4, -0.82, 0.02, -0.6, 0.2, -0.78, 0.14, -0.28); q(-0.36, 0.16, -0.4, 0.44, -0.24, 0.44); q(0.22, 0.16, 0.2, 0.44, 0.36, 0.44); ring(0.74, -0.7, 0.03); q(0.6, -0.82, 0.54, -0.98); q(0.7, -0.86, 0.68, -1.02); q(0.78, -0.6, 0.9, -0.6); }
    if (k === 1) { q(-0.5, 0.4, -0.5, 0, 0.5, 0, 0.5, 0.4, -0.5, 0.4); q(-0.34, 0, -0.34, -0.3, 0.34, -0.3, 0.34, 0); q(-0.5, 0.12, -0.38, 0.2, -0.25, 0.1, -0.12, 0.2, 0, 0.1, 0.12, 0.2, 0.25, 0.1, 0.38, 0.2, 0.5, 0.12); for (const X of [-0.22, -0.07, 0.08, 0.23]) { q(X, -0.3, X, -0.52); q(X, -0.56, X - 0.04, -0.63, X, -0.74, X + 0.04, -0.63, X, -0.56); } }
    if (k === 2) for (let i = 0; i < 5; i++) { const X = -0.9 + i * 0.45, u = 0.9 + 0.2 * (i % 3) * 0.6; ring(X, -0.34 * u, 0.09); q(X, -0.24 * u, X, 0.12); q(X, 0.12, X - 0.1, 0.4); q(X, 0.12, X + 0.1, 0.4); if (i < 4) q(X, -0.1, X + 0.22, -0.16, X + 0.45, -0.1); }
    if (k === 3) for (let i = 0; i < 23; i++) { const X = -0.9 + (i % 12) * 0.15, Y = i < 12 ? -0.2 : 0.2; if (i % 6 === 5) q(X - 0.72, Y + 0.12, X - 0.06, Y - 0.12); else q(X, Y - 0.13, X + 0.02, Y + 0.13); }
    Quill.lines(c, L, clamp(s * 0.05, 1.4, 4), rgbaOf(col, 0.72), { smooth: true, wob: 1.1, seed: k + 3, a: 0.05, b: 0.1 }); Quill.lines(c, L, clamp(s * 0.026, 0.8, 2), rgbaOf('#fff2d8', 0.5), { smooth: true, wob: 1.6, seed: k + 9, a: 0.2, b: 0.3 });
  },
  // coins, cups and crowns in a heap: w wide, h high, its foot at y
  hoard(c, x, y, w, h, seed, k = 1) {
    const R = Brush.rng(seed), f = u => Math.pow(Math.max(0, Math.cos(u * 1.5708)), 0.85) * (1 + 0.07 * Quill.n1(seed, u * 5)), P = Quill.path(g => { g.moveTo(x - w / 2, y + 4); for (let i = 0; i <= 30; i++) { const u = -1 + i / 15; g.lineTo(x + u * w / 2, y - h * f(u)); } g.lineTo(x + w / 2, y + 4); g.closePath(); }), cols = ['#4a2f1c', '#80552a', '#b98238', '#e2b055', '#f8dd92'], ink = '#3a2416', col = this.ramp(cols), z = clamp(h * 0.05, 2, 5.5) * k;
    this.mass(c, P, (X, Y) => 0.42 + 0.36 * (X - x) / w - 0.3 * (Y - y + h * 0.6) / h + (QForm.n2(X * 0.09, Y * 0.12) - 0.5) * 0.5, 0.2, cols, { size: z * 4, seed }); const O = []; for (let i = 0; i < w * h / (z * z * 3.4); i++) { const u = R(-1, 1), v = Math.pow(R(), 0.8); O.push([x + u * w * 0.49, y - h * f(u) * (1 - v) + 1, R(0.7, 1.15) * z, R(-0.5, 0.5)]); } O.sort((a, b) => a[1] - b[1]); const lw = clamp(z * 0.17, 0.5, 1);
    for (const [X, Y, r, a] of O) { const v = 0.5 + 0.3 * (X - x) / w - 0.26 * (Y - y + h * 0.5) / h + R(-0.18, 0.2); c.fillStyle = rgbaOf(ink, 0.75); c.beginPath(); c.ellipse(X, Y + lw, r + lw * 0.8, r * 0.52 + lw * 0.9, a, 0, 6.3); c.fill(); c.fillStyle = col(v - 0.16); c.beginPath(); c.ellipse(X, Y + r * 0.16, r, r * 0.5, a, 0, 6.3); c.fill(); c.fillStyle = col(v + 0.1); c.beginPath(); c.ellipse(X, Y, r, r * 0.48, a, 0, 6.3); c.fill(); c.fillStyle = col(v - 0.12); c.beginPath(); c.ellipse(X, Y, r * 0.58, r * 0.26, a, 0, 6.3); c.fill(); }
    // a few better things
    for (let i = 0; i < Math.round(w / 60); i++) { const u = R(-0.75, 0.75), X = x + u * w / 2, Y = y - h * f(u) * R(0.55, 1) + 2, s = z * R(3.2, 4.6), q = i % 3; c.save(); c.translate(X, Y); c.rotate(R(-0.5, 0.5)); const A = q === 0 ? Quill.path(g => { g.moveTo(-s * 0.42, -s * 0.9); g.quadraticCurveTo(-s * 0.36, -s * 0.2, -s * 0.08, -s * 0.12); g.lineTo(-s * 0.08, s * 0.15); g.lineTo(s * 0.08, s * 0.15); g.lineTo(s * 0.08, -s * 0.12); g.quadraticCurveTo(s * 0.36, -s * 0.2, s * 0.42, -s * 0.9); g.closePath(); }) : q === 1 ? Quill.path(g => { g.moveTo(-s * 0.5, 0); g.lineTo(-s * 0.6, -s * 0.62); g.lineTo(-s * 0.28, -s * 0.32); g.lineTo(0, -s * 0.76); g.lineTo(s * 0.28, -s * 0.32); g.lineTo(s * 0.6, -s * 0.62); g.lineTo(s * 0.5, 0); g.closePath(); }) : Quill.path(g => { g.moveTo(0, -s * 0.8); g.lineTo(s * 0.34, -s * 0.5); g.lineTo(0, s * 0.1); g.lineTo(-s * 0.34, -s * 0.5); g.closePath(); }); Quill.form(c, A, q === 2 ? R.pick(['#a8484c', '#4c7f8c', '#5c8a5a']) : '#d8a648', { w: 1.1, ink, seed: i }); c.restore(); }
    Quill.ink(c, P, 1.2, rgbaOf(ink, 0.7), { seed, wob: 0.8 });
  },
  // a tree that the heat has killed, its edges still glowing
  burnt(c, x, y, s, seed, hot = 1, col = '#2c2024') {
    const R = Brush.rng(seed), L = [], go = (X, Y, a, l, w, d) => { const q = [X, Y], n = 4; let A = a, px = X, py = Y; for (let i = 1; i <= n; i++) { A += R(-0.24, 0.24); px += Math.cos(A) * l / n; py += Math.sin(A) * l / n; q.push(px, py); if (d < 3 && i > (d ? 1 : 2) - 1 && R() < 0.85) go(px, py, A + R.sign() * R(0.45, 0.95), l * R(0.42, 0.66), w * 0.55 * (1 - i / n * 0.3), d + 1); } L.push([q, w]); }; go(x, y, -1.57 + R(-0.1, 0.1), s, s * 0.085, 0); if (hot) { const g = L.filter(q => q[1] > s * 0.02).map(q => q[0]); Quill.lines(c, g.map(q => q.map((v, i) => v + (i & 1 ? 0.4 : -1.1))), s * 0.03, rgbaOf('#ff8a3c', 0.6 * hot), { smooth: true, a: 0, b: 0.8 }); }
    Quill.lines(c, L.map(q => q[0]), i => L[i][1] + 1.2, '#120c10', { smooth: true, a: 0, b: 0.8, seed }); Quill.lines(c, L.map(q => q[0]), i => L[i][1], col, { smooth: true, a: 0, b: 0.8, seed }); Quill.lines(c, L.map(q => q[0].map((v, i) => v + (i & 1 ? -0.3 : 0.8))), i => L[i][1] * 0.24, hexOf(qMix(col, '#e8a878', 0.45)), { smooth: true, a: 0.1, b: 0.8, seed });
  },
  // a ridge of black lava rock along f with glowing cracks in it
  scoria(c, w, h, f, o) {
    this.face(c, w, f, h + 40, Object.assign({ B: 46, H: 36, ang: 0.6 }, o, { more: g => { if (o.hot) { const R = Brush.rng(o.seed + 5), L = []; for (let i = 0; i < w / 150; i++) { const X0 = (i + R(0.15, 0.85)) * 150, sl = R(-0.5, 0.5), go = (X, Y, n) => { const q = [X, Y]; for (let k = 0; k < n; k++) { X += sl * 11 + R(-7, 7); Y += R(8, 15); q.push(X, Y); if (k === 3 && n > 7) go(X, Y, 5); } L.push(q); }; go(X0, f(X0) + 5, 13); } for (const [lw, col, a] of [[15, '#ff6a2c', 0.16], [5.4, '#f2622a', 0.8], [2.1, '#ffd07c', 0.95]]) Quill.lines(g, L, lw, rgbaOf(col, a * o.hot), { smooth: true, wob: 0.9, seed: 4, a: 0.12, b: 0.7 }); } } }));
  },
  // a hole in the rock one looks out of: `out` paints what is behind it. The thickness of the rock shows, lit where the sky reaches it
  hole(c, x, y, rx, ry, cols, ink, seed, out) {
    const R = Brush.rng(seed), q = []; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, k = R(0.86, 1.1); q.push([Math.cos(a) * rx * k, Math.sin(a) * ry * k]); } const ring = (k, dx, dy) => Quill.path(g => { q.forEach((e, i) => (i ? g.lineTo(x + dx + e[0] * k, y + dy + e[1] * k) : g.moveTo(x + dx + e[0] * k, y + dy + e[1] * k))); g.closePath(); }), A = ring(1.14, 0, 0), B = ring(0.96, rx * 0.05, -ry * 0.09), v = (X, Y) => 0.5 - 0.62 * (X - x) / rx + 0.5 * (Y - y) / ry * 0.9; this.mass(c, A, v, (X, Y) => Math.atan2(Y - y, X - x), cols, { size: rx * 0.24, seed, ink }); const J = []; for (let i = 0; i < 24; i += 1) if (R() < 0.7) J.push([x + q[i][0] * 1.13, y + q[i][1] * 1.13, x + rx * 0.05 + q[i][0] * 0.97, y - ry * 0.09 + q[i][1] * 0.97]); Quill.lines(c, J, 1.1, rgbaOf(ink, 0.6), { wob: 0.6, seed });
    const k = Quill.cut(c, B); out(k); Quill.glue(k); Quill.ink(c, A, 2.6, ink, { seed, wob: 0.8 }); Quill.ink(c, B, 1.7, ink, { seed: seed + 2, wob: 0.6 });
  },
  // light falling through it, soft at its edges
  shaft(c, x0, y0, r0, x1, y1, r1, col, a) { for (let i = 0; i < 7; i++) { const k = 1.12 - i * 0.13, g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, rgbaOf(col, a * 0.3)); g.addColorStop(1, rgbaOf(col, 0)); c.fillStyle = g; c.beginPath(); c.moveTo(x0 - r0 * k, y0); c.lineTo(x0 + r0 * k, y0); c.lineTo(x1 + r1 * k, y1); c.lineTo(x1 - r1 * k, y1); c.fill(); } },
  // a crystal as long as a ship's mast, from one wall to another: x0, y0 = where it grows, w thick
  mast(c, x0, y0, x1, y1, w, col, ink, seed, free) {
    const l = Math.hypot(x1 - x0, y1 - y0), R = Brush.rng(seed), t = free ? w * R(0.8, 1.2) : 0, cols = [hexOf(qMix(col, '#16243c', 0.62)), hexOf(qMix(col, '#16243c', 0.3)), hexOf(col), hexOf(qMix(col, '#fff8e8', 0.45)), hexOf(qMix(col, '#fffcf0', 0.78))]; c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0)); const up = Math.cos(Math.atan2(y1 - y0, x1 - x0)) > 0 ? 1 : -1, e = [-0.5, -0.24, 0.2, 0.5].map(k => k * w), face = (a, b, v) => { const P = Quill.path(g => { g.moveTo(-w * 0.4, a); g.lineTo(l - t * (1 - Math.abs(a / w)), a); if (free) g.lineTo(l, w * 0.08); g.lineTo(l - t * (1 - Math.abs(b / w)), b); g.lineTo(-w * 0.4, b); g.closePath(); }); this.mass(c, P, (X, Y) => v + 0.2 * Math.sin(X * 0.021 + seed + a) + 0.24 * (QForm.n2(X * 0.03 + seed, Y * 0.2) - 0.5), 0, cols, { size: clamp(w * 0.5, 8, 26), seed: seed + Math.round(a) }); };
    const V = up > 0 ? [0.86, 0.56, 0.24] : [0.24, 0.56, 0.86]; for (let i = 0; i < 3; i++) face(e[i] - 0.4, e[i + 1] + 0.4, V[i]); const L = [[-w * 0.3, e[1], l - t * 0.76, e[1]], [-w * 0.3, e[2], l - t * 0.8, e[2]]], S = [], H2 = []; if (free) L.push([l - t * 0.76, e[1], l, w * 0.08, l - t * 0.8, e[2]]); for (let i = 0; i < l / 34; i++) { const X = R(0.03, 0.9) * l, k = R.int(0, 2), a = e[k], b = e[k + 1]; S.push([X, a + 1, X + R(-3, 10), b - 1]); H2.push([X + R(0, 30), a + (b - a) * R(0.25, 0.75), X + R(40, 110), a + (b - a) * R(0.25, 0.75)]); } Quill.lines(c, S, 0.8, rgbaOf(ink, 0.35), { wob: 0.4, seed }); Quill.lines(c, H2, 1.2, 'rgba(255,255,246,0.42)', { wob: 0.3, seed, a: 0.4, b: 0.4 }); Quill.lines(c, L, clamp(w * 0.035, 0.8, 1.5), rgbaOf(ink, 0.62), { wob: 0.4, seed: seed + 2, a: 0, b: 0 }); Quill.line(c, [-w * 0.3, up > 0 ? e[0] + 1.6 : e[3] - 1.6, l - t, up > 0 ? e[0] + 1.6 : e[3] - 1.6], 1.4, 'rgba(255,255,246,0.8)', { a: 0.1, b: 0.1 });
    const O = Quill.path(g => { g.moveTo(-w * 0.4, e[0]); g.lineTo(l - t * 0.5, e[0]); if (free) g.lineTo(l, w * 0.08); g.lineTo(l - t * 0.5, e[3]); g.lineTo(-w * 0.4, e[3]); }); Quill.ink(c, O, clamp(w * 0.055, 1.1, 2.4), ink, { seed, wob: 0.4 }); c.restore();
  },
  // a crust of small crystals round the foot of a great one
  nest(c, x, y, s, n, ang, col, seed) { const S = Brush.rng(seed), L = []; this.glow(c, x + Math.sin(ang) * s * 0.4, y - Math.cos(ang) * s * 0.4, s * 1.3, col, 0.26); for (let i = 0; i < n; i++) L.push([(i + 0.5) / n - 0.5, S(0.4, 1)]); L.sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])); for (const [u, k] of L) VDL.crystal(c, x + Math.cos(ang) * u * s * 1.1, y + Math.sin(ang) * u * s * 1.1, s * k * (1.15 - Math.abs(u)), ang + u * 1.35 + S(-0.12, 0.12), hexOf(qMix(col, '#ffffff', S(0, 0.16))), seed + Math.round(u * 99)); },

  /* ---------- the valley ---------- */
  // wooded hills: rows of trees along f, small and close at the back
  wood(c, p, R, w, f, n, s, cols, kinds, o = {}) { const L = []; for (let i = 0; i < n; i++) L.push([R(0, w), R(o.d0 || 0, o.d1 || 6), R(s[0], s[1]), R.pick(cols), R.pick(kinds), R.int(0, 7)]); L.sort((a, b) => a[1] - b[1]); for (const [x, d, z, col, k, q] of L) { if (o.keep && !o.keep(x)) continue; p(x, z, X => QB.tree(c, X, f(x) + d, z, { leaf: col, trunk: o.trunk || '#6f6152' }, q, k)); } },
  vale(N) { // N: night
    const M = (a, b) => (N ? b : a), at = this.at, hz = M('#e6d3b0', '#5d6480');
    return [
      { par: 0.03, w: 1.35, up: 0.05, top: 60, paint: at(M(0.42, 0.34), (c, w, h) => {
        QB.range(c, w, h, { base: 392, amp: 122, n: 8, col: M('#a9aeb0', '#48536e'), lite: M('#dccfb6', '#7884a0'), dark: M('#8790a0', '#323c56'), haze: M('#e4d6b8', '#6a7490'), snow: M('#fbf3e0', '#b8c4d8'), seed: 6 });
        this.volcano(c, w * M(0.56, 0.3), 408, M(820, 640), M(300, 236), N ? { cols: ['#161a2c', '#262c45', '#3c4460', '#5f6884', '#8f98ae'], ink: '#0e1120', haze: '#5d6480', hot: 0.62, plume: { lite: '#7d86a0', mid: '#4b5470', dark: '#2a3148', ink: '#161a2a' } } : { cols: ['#5f5c6b', '#7f7878', '#a39487', '#c9b194', '#ecd4a8'], ink: '#4a4048', haze: '#e8d5b2', hot: 0.4, snow: '#f6ead2', plume: { lite: '#f6e8cc', mid: '#cfc2b4', dark: '#9a9296', ink: '#6a6066' } });
      }) },
      { par: 0.07, w: 1.6, up: 0.1, drift: -2.4, paint: at(0.4, (c, w, h, R, p) => { for (const [x, y, s, k] of [[180, 300, 230, 3], [560, 236, 150, 8], [900, 322, 270, 12], [1290, 262, 190, 21]]) p(x, s * 0.6, X => QB.cloud(c, X, y, s, N ? { lite: '#7c88a4', mid: '#4b5672', dark: '#2c3550' } : { lite: '#fff3da', mid: '#e8d9c2', dark: '#b3a9a6' }, k)); }) },
      { par: 0.1, w: 1.5, up: 0.16, paint: at(M(0.3, 0.2), (c, w, h, R, p) => {
        const f = Brush.ridge(14, w, 366, 26, 4); QB.hill(c, w, h, f, { top: M('#a0a778', '#3a4a50'), bot: M('#bdb783', '#46565a'), rim: M('#dfd6a0', '#7f8f94'), seed: 3 }); this.wood(c, p, R, w, f, 120, [20, 38], M(['#7f8f68', '#6f8464', '#8d9a6c'], ['#2c3f44', '#263840', '#35494a']), ['pine', 'pine', 'pine', 'oak'], { d1: 26 });
        const g = Brush.ridge(24, w, 404, 14, 3); QB.hill(c, w, h, g, { top: M('#a9ad72', '#3d5050'), bot: M('#bcb478', '#4a5c58'), rim: M('#e2d99a', '#8a9a94'), seed: 4 }); DrawnKit.fields(c, w, g, [[8, 22], [23, 42], [44, 70]], M(['#c9b66a', '#a7ab66', '#bfa25e', '#94a062'], ['#5a6458', '#4a5a50', '#606652', '#43544c']), 5, p, M('#75845a', '#2f4240')); if (N) this.air(c, w, '#1a2844', 0, 0.42, 540, 0.42); this.wood(c, p, R, w, g, 46, [24, 40], M(['#748a58', '#8a9660'], ['#2a3e3e', '#32484a']), ['oak', 'poplar', 'pine'], { d1: 8 });
        for (const [x, s, k] of [[210, 30, 1], [246, 36, 4], [292, 30, 2], [860, 34, 5], [902, 28, 3], [1180, 32, 6]]) p(x, 40, X => { QB.house(c, X, g(x) + 9, s, { wall: M('#e4d3ae', '#8f8a86'), roof: M('#9a5c48', '#4a3c46'), glass: M('#d9a457', '#ffc86a') }, k); if (N) this.glow(c, X, g(x) - 2, 34, '#ffc06a', 0.4); });
        p(256, 60, X => { const y = g(256) + 4; QB.stones(c, X + 16, y - 56, 13, 56, M('#b9ab92', '#5f6070'), 4, { row: 5, moss: 0 }); const T2 = Quill.path(q => { q.moveTo(X + 13, y - 55); q.lineTo(X + 22.5, y - 84); q.lineTo(X + 32, y - 55); q.closePath(); }); Quill.fill(c, T2, M('#86584c', '#3a3442')); Quill.ink(c, T2, 1, M('#4a3a34', '#15182a'), { seed: 2 }); c.fillStyle = M('#4a3a34', '#ffcf78'); c.fillRect(X + 20.5, y - 48, 4, 8); });
        this.mist(c, w, 400, 520, hz, 0.5);
      }) },
      { par: 0.2, w: 1.7, up: 0.3, paint: at(0.08, (c, w, h, R, p) => {
        const f = Brush.ridge(33, w, 436, 26, 3); QB.hill(c, w, h, f, { top: M('#98a25a', '#34484a'), bot: M('#76884a', '#263a40'), rim: M('#dcd088', '#7f968c'), tex: 'grass', seed: 7 }); DrawnKit.fields(c, w, f, [[14, 36], [38, 70]], M(['#c4a952', '#98a24f', '#b0934a', '#87974c'], ['#4d5a4c', '#3c5048', '#565a46', '#374a44']), 9, p, M('#5a7038', '#22353a')); if (N) this.air(c, w, '#14203a', 0, 0.4, 540, 0.4);
        // a farm road, walls of field stones, and the farms it goes to
        for (const [x, s, k, r] of [[250, 62, 2, 0], [330, 48, 7, 1], [980, 66, 5, 2], [1420, 56, 9, 0]]) p(x, 60, X => { QB.house(c, X, f(x) + 12, s, { wall: M('#e8d6b0', '#8d8786'), roof: M(['#a5583e', '#8c6a44', '#96503e'][r], ['#4e3c44', '#4a4442', '#46363e'][r]), glass: M('#dfa850', '#ffcb70') }, k); if (N) this.glow(c, X, f(x) - s * 0.25, s * 1.1, '#ffbc64', 0.42); });
        this.wood(c, p, R, w, f, 34, [44, 78], M(['#6c8a48', '#7f924a', '#5d7a48', '#94984e'], ['#263c3c', '#2e4642', '#20343a']), ['oak', 'pine', 'poplar', 'pine'], { d1: 10, trunk: M('#6a5240', '#2c2c36'), keep: x => ![250, 330, 980, 1420].some(q => Math.abs(q - x) < 60) });
      }) },
      { par: 0.36, w: 1.8, up: 0.5, paint: at(0, (c, w, h, R, p) => {
        const f = Brush.ridge(52, w, 500, 18, 3); QB.hill(c, w, h, f, { top: M('#6f8244', '#253a3c'), bot: M('#4e6638', '#192a32'), rim: M('#c8c274', '#6c847c'), tex: 'grass', seed: 9 }); const L = []; for (let i = 0; i < 17; i++) L.push([(i + R(0.1, 0.9)) * w / 17, R(80, 150), R.pick(['pine', 'pine', 'oak', 'pine', 'birch'])]); L.sort((a, b) => b[1] - a[1]); for (const [x, s, k] of L) p(x, s * 0.7, X => QB.tree(c, X, f(x) + 12, s, { leaf: M(R.pick(['#54713c', '#637b3e', '#4a6840']), R.pick(['#1c3234', '#223a38', '#1a2c34'])), trunk: M('#5c4634', '#22222c') }, Math.round(x) % 9, k));
        for (let i = 0; i < 26; i++) { const x = R(0, w), s = R(20, 38); p(x, 40, X => QB.bush(c, X, f(x) + 10, s, { leaf: M('#5e7a40', '#20363a') }, i)); } for (let i = 0; i < 30; i++) { const x = R(0, w); p(x, 30, X => QB.fern(c, X, f(x) + 8, R(16, 26), { leaf: M('#72883e', '#2a4240') }, i)); }
      }) },
    ];
  },
};
Object.assign(VDV.sets, {
  vale: { x0: 0, air: '#dcdcc4', sky: (c, w, h) => QB.sky(c, w, h, [[0, '#6993ab'], [0.32, '#9dbfc0'], [0.56, '#dcdcc4'], [0.76, '#f3d6a2'], [1, '#e9b983']], { seed: 4 }), sun: [[186, 148], [168, 330]], strips: VDV.vale(false) },
  dusk: { sky: (c, w, h) => QB.sky(c, w, h, [[0, '#3a4263'], [0.34, '#7d6680'], [0.56, '#cc8272'], [0.74, '#f0ad72'], [1, '#e8a066']], { seed: 6, stars: 40 }), strips: [] },
  night: { x0: 27100, air: '#4c5c7c', sky: (c, w, h) => QB.sky(c, w, h, [[0, '#121a33'], [0.36, '#26375a'], [0.64, '#4c5c7c'], [0.84, '#7f869a'], [1, '#a49a9c']], { moon: [742, 100, 30, '#eef0e2'], stars: 170, seed: 5 }), strips: VDV.vale(true) },
  crater: { x0: 4900, air: '#8a4a48',
    sky: (c, w, h) => QB.sky(c, w, h, [[0, '#1b1b30'], [0.34, '#3f2c44'], [0.6, '#8a4a48'], [0.82, '#d07c4e'], [1, '#e9a45e']], { stars: 120, seed: 9 }),
    strips: [
      { par: 0.03, w: 1.4, up: 0.05, drift: -3, top: 60, paint: VDV.at(0.3, function (c, w, h, R, p) { for (const [x, y, n, sd] of [[210, 150, 6, 3], [760, 96, 7, 8], [1150, 190, 5, 14]]) p(x, 190, X => { QB.cloud(c, X, y + 40, 40 * n + 40, { lite: '#e8a272', mid: '#8c5452', dark: '#4a3444' }, sd, { tall: 0.8 }); }); }) },
      { par: 0.06, w: 1.5, up: 0.12, top: 60, paint: VDV.at(0.26, function (c, w, h, R, p) { // the far wall of the crater
        const f = Brush.ridge(4, w, 214, 34, 5), g = x => f(x) - 30 * Math.pow(Math.sin(x / w * 6.2832 * 2 + 1), 2); const n = Math.ceil(w / 21); for (const [d, sd, k] of [[0, 3, 0], [54, 6, 0.12]]) this.basalt(c, w / 2, 470, n + 2, 21, i => 470 - g(((i / n * w) % w + w) % w) - d - (QRock.h(i, 5, sd) * 34), { cols: ['#33232e', '#573a40', '#855a50', '#b9826a', '#e6b48c'].map(q => hexOf(qMix(q, '#2a1c28', k))), ink: '#1d131b', seed: sd, top: '#d9a681' });
        for (const [x, y0, y1, ww, a] of [[250, 262, 452, 13, 1], [276, 290, 452, 5, 0.9], [860, 230, 452, 17, 1], [1210, 280, 452, 8, 0.95]]) p(x, 90, X => this.lavafall(c, X, y0, y1, ww, a, Math.round(x) % 17)); this.mist(c, w, 330, 470, '#d98a58', 0.62); const y = 446, G = c.createLinearGradient(0, y, 0, h); G.addColorStop(0, '#f4a850'); G.addColorStop(0.3, '#d9602c'); G.addColorStop(1, '#7c2a20'); c.fillStyle = G; c.fillRect(-4, y, w + 8, h); const S = []; for (let i = 0; i < 90; i++) { const u = Math.pow(R(), 1.6), X = R(0, w), l = 8 + 60 * u; S.push([X, y + 3 + u * 90, X + l, y + 3 + u * 90 + R(-1, 1)]); } Quill.lines(c, S, i => 0.8 + (S[i][1] - y) * 0.05, 'rgba(70,24,24,0.72)', { wob: 0.8, seed: 3, a: 0.3, b: 0.3 }); Quill.lines(c, S.map(q => q.map((v, i) => (i & 1 ? v + 2.6 : v + 6))), 1.2, 'rgba(255,214,130,0.8)', { wob: 0.8, seed: 6, a: 0.4, b: 0.4 });
      }) },
      { par: 0.14, w: 1.6, up: 0.26, top: 60, paint: VDV.at(0.1, function (c, w, h, R, p) { // hot springs on steps of basalt
        const C = ['#22181f', '#3f2c34', '#664750', '#9a7068', '#dba888'], hg = Brush.ridge(9, w, 0, 46, 4), n = Math.ceil(w / 30); this.basalt(c, w / 2, h + 30, n + 2, 30, i => 118 + hg(((i / n * w) % w + w) % w) + QRock.h(i, 2, 9) * 40, { cols: C, ink: '#140d13', seed: 5, top: '#c79a80' });
        for (const [x, y, s, k] of [[330, 392, 118, 3], [1040, 374, 146, 3]]) p(x, s * 1.4, X => { this.terraces(c, X, y, s, k, ['#8a6458', '#b98d74', '#dcb795', '#f3dab6'], ['#e2b28c', '#4f8f94', '#ffe6c0'], '#3a2826', 7); this.steam(c, X, y - 6, s * 0.9, '#ffdcb8', 0.3, 5); }); for (const [x, y, s] of [[640, 420, 70], [1380, 430, 60]]) p(x, s, X => this.steam(c, X, y, s * 1.6, '#f7c79c', 0.24, 9));
      }) },
      { par: 0.29, w: 1.8, up: 0.5, top: 120, paint: VDV.at(0, function (c, w, h, R, p) { for (const [x, n, k] of [[190, 9, 250], [860, 7, 170], [1130, 5, 110], [1480, 10, 300]]) p(x, n * 24, X => this.basalt(c, X, h + 40, n, 42, (i, r) => k * (0.36 + 0.7 * Math.pow(Math.sin((i + 0.7 + r * 0.4) / (n + 0.6) * 3.1416), 0.8)) + QRock.h(i, r, n) * 36, { cols: ['#150f16', '#2a1f28', '#453440', '#705552', '#b98667'], ink: '#0b070b', seed: n, top: '#8f6c62' })); }) },
    ],
  },
  gorge: { x0: 7200, air: '#56848a',
    sky: (c, w, h) => QB.sky(c, w, h, [[0, '#0f2233'], [0.36, '#22495a'], [0.64, '#56848a'], [0.86, '#a4bfae'], [1, '#cdd2b4']], { moon: [560, 126, 42, '#f3f2dc'], stars: 90, seed: 3 }),
    strips: [
      { par: 0.03, w: 1.4, up: 0.05, top: 40, paint: VDV.at(0.45, function (c, w, h, R, p) { const C = ['#3f6472', '#547a84', '#6f9698', '#93b3ac', '#bfd2c0']; for (const [x, tw, th, sd] of [[120, 120, 250, 3], [330, 90, 330, 6], [800, 110, 300, 9], [1010, 150, 210, 12], [1210, 100, 360, 15]]) p(x, tw, X => this.tower(c, X, 500, tw, th, { cols: C, ink: '#3b5a66', seed: sd, leaf: '#4f7a70', trees: 18, trunk: '#4a6468', air: ['#9dbdb2', 0.1, 0.75] })); this.mist(c, w, 380, 520, '#b2cab8', 0.9); }) },
      { par: 0.1, w: 1.6, up: 0.18, top: 140, paint: VDV.at(0.22, function (c, w, h, R, p) {
        const C = ['#1f3c46', '#345660', '#507479', '#7f9f98', '#b9ccb4'], T0 = (x, y, tw, th, sd) => p(x, tw * 0.8, X => this.tower(c, X, y, tw, th, { cols: C, ink: '#142a34', seed: sd, leaf: '#3f6a55', trees: 30, trunk: '#34484a', air: ['#7fa8a4', 0.06, 0.56] }));
        T0(120, 560, 250, 470, 31); T0(1330, 560, 240, 420, 37); T0(330, 560, 170, 280, 34); p(208, 60, X => this.fall(c, X, 236, 520, 17, ['#f0f4e2', '#a9c9c4', '#7fa9ac'], 0.9, 3)); T0(1140, 560, 170, 240, 41); p(1236, 60, X => this.fall(c, X, 300, 520, 11, ['#f0f4e2', '#a9c9c4', '#7fa9ac'], 0.9, 5));
        p(330, 60, X => this.pagoda(c, X, 284, 96, '#8a9c94', '#4c6468', '#142a34', '#ffd48a', '#4a7358')); this.mist(c, w, 440, 540, '#a8c6b6', 0.85); p(740, 170, X => this.gate(c, X, 556, 270, C, '#142a34', '#3f6a55', 66));
      }) },
      { par: 0.27, w: 1.8, up: 0.5, top: 260, paint: VDV.at(0.02, function (c, w, h, R, p) {
        const C = ['#101f27', '#1f353b', '#35504f', '#5a7a6c', '#a3b890'], T0 = (x, y, tw, th, sd) => p(x, tw * 0.8, X => { this.tower(c, X, y, tw, th, { cols: C, ink: '#081217', seed: sd, leaf: '#2f5a42', trees: 50, trunk: '#23302e', air: ['#2f5a5e', 0, 0.4] }); const S = Brush.rng(sd); for (let i = 0; i < 7; i++) { const x0 = X + S(-0.24, 0.24) * tw, y0 = y - th + S(4, 90), q = [x0, y0]; for (let k = 1; k < 8; k++) q.push(x0 + 4 * Quill.n1(sd + i, k), y0 + k * S(9, 17)); Quill.line(c, q, 2, '#0d1c18', { smooth: true, a: 0, b: 0.6 }); c.fillStyle = S() < 0.5 ? '#3f6b48' : '#5c8656'; c.beginPath(); for (let k = 1; k < 7; k += 0.4) { const e = Math.floor(k) * 2; QB.leafTo(c, q[e], q[e + 1] - 6 + (k % 1) * 14, S(5, 9), S(0.4, 2.7), 0.45); } c.fill(); } });
        T0(1560, 590, 260, 620, 51); T0(140, 590, 170, 260, 55); T0(980, 590, 200, 180, 58); T0(1140, 590, 150, 300, 61); p(150, 70, X => this.pagoda(c, X, 338, 116, '#6d7f74', '#33484a', '#081217', '#ffcf80', '#3f6b48')); for (let i = 0; i < 22; i++) { const x = R(0, w); p(x, 40, X => QB.fern(c, X, h + 6, R(34, 60), { leaf: '#2c5240' }, i)); }
      }) },
    ],
  },
  den: { x0: 10250, air: '#5a3c30',
    sky: (c, w, h) => QB.sky(c, w, h, [[0, '#24171b'], [0.4, '#4a2e28'], [0.75, '#7a4c36'], [1, '#9a6440']], { seed: 5 }),
    strips: [
      { par: 0.06, w: 1.5, up: 0, paint: VDV.at(0.16, function (c, w, h, R, p) { // the back wall, with a hole that lets the evening in
        const C = ['#38241f', '#5a3c30', '#7f5a43', '#a97e59', '#d9ae78'], sun = (X, Y) => 0.9 * Math.exp(-Math.pow((X - 780) / 240, 2) - Math.pow((Y - 250) / 230, 2)) - 0.3 * clamp((60 - Y) / 90, 0, 1); this.face(c, w, () => -10, h + 20, { cols: C, ink: '#22130f', seed: 23, B: 88, H: 74, side: sun, line: 0, ang: 0.5 });
        this.shaft(c, 784, 116, 74, 620, h + 20, 250, '#ffd79c', 0.24); this.hole(c, 780, 92, 92, 60, ['#5a3c30', '#a97e59', '#e8bf86'], '#22130f', 4, k => { QB.sky(k, w, 200, [[0, '#4a4a68'], [0.5, '#d08a6a'], [1, '#f4c07c']], { stars: 16, seed: 4 }); QB.cloud(k, 748, 132, 110, { lite: '#ffdca8', mid: '#d99a78', dark: '#8f6468' }, 4); }); this.glow(c, 780, 110, 260, '#ffcf8c', 0.34);
        // what he does on long evenings
        this.drawing(c, 300, 214, 88, 0, '#f0dcb8'); this.drawing(c, 464, 220, 62, 1, '#f0c890'); this.drawing(c, 1080, 200, 84, 2, '#f0dcb8'); this.drawing(c, 1290, 196, 66, 3, '#e8d4b0'); this.mist(c, w, 330, 500, '#6e432e', 0.7);
      }) },
      { par: 0.15, w: 1.6, up: 0, paint: VDV.at(0.06, function (c, w, h, R, p) {
        const C = ['#2b1a18', '#4a3027', '#6f4e39', '#9f7651', '#d8ad74'], ink = '#190d0b'; for (const [x, ww, sd] of [[180, 120, 3], [930, 150, 6], [1390, 90, 9]]) p(x, ww, X => { this.spike(c, X, -8, ww * 1.15, 330, C, ink, sd); this.spike(c, X, h + 10, ww * 1.4, -330, C, ink, sd + 1); this.tower(c, X, h + 10, ww * 0.7, h + 20, { cols: C, ink, seed: sd + 2, B: 34 }); this.spike(c, X, -8, ww * 1.2, 150, C, ink, sd + 3); this.spike(c, X, h + 10, ww * 1.5, -130, C, ink, sd + 4); });
        for (let i = 0; i < 15; i++) { const x = R(0, w), l = R(40, 130); p(x, 30, X => this.spike(c, X, -6, l * R(0.24, 0.36), l, C, ink, i + 20)); } for (const [x, ww, hh, sd] of [[430, 420, 116, 4], [700, 260, 66, 7], [1170, 380, 136, 9]]) p(x, ww * 0.55, X => this.hoard(c, X, h + 6, ww, hh, sd)); this.air(c, w, '#3a2018', 0, 0.3, h, 0.04);
      }) },
      { par: 0.3, w: 1.8, up: 0, paint: VDV.at(0, function (c, w, h, R, p) {
        const C = ['#170d0e', '#2c1b19', '#48302a', '#74523c', '#c2935e'], ink = '#0c0606'; for (let i = 0; i < 20; i++) { const x = (i + R(0.1, 0.9)) * w / 20, l = R(60, 210) * (i % 3 ? 0.7 : 1.15); p(x, 44, X => this.spike(c, X, -6, l * R(0.26, 0.36), l, C, ink, i + 40)); } for (const [x, ww, l, sd] of [[90, 70, 190, 3], [160, 44, 110, 5], [820, 60, 150, 8], [1260, 80, 210, 12], [1330, 46, 120, 15]]) p(x, ww, X => this.spike(c, X, h + 10, ww, -l, C, ink, sd)); for (const [x, ww, hh, sd] of [[470, 330, 74, 14], [1060, 280, 62, 18], [1580, 300, 84, 21]]) p(x, ww * 0.55, X => this.hoard(c, X, h + 10, ww, hh, sd, 1.25));
      }) },
    ],
  },
  flank: { x0: 11700, air: '#b05a44',
    sky: (c, w, h) => QB.sky(c, w, h, [[0, '#231d33'], [0.3, '#583446'], [0.56, '#b05a44'], [0.78, '#e8944e'], [1, '#f3be72']], { stars: 30, seed: 8 }),
    strips: [
      { par: 0.018, w: 1.4, up: 0.04, top: 40, paint: VDV.at(0.32, function (c, w, h, R, p) { // the lowlands far below, a river that catches the light, and the mountain behind
        QB.range(c, w, h, { base: 420, amp: 70, n: 9, col: '#8a5a58', lite: '#d79a72', dark: '#6a4450', haze: '#e0a068', seed: 12 }); const f = Brush.ridge(6, w, 424, 8, 3); QB.hill(c, w, h, f, { top: '#8f5c4a', bot: '#5c3c3e', rim: '#e8ac70', seed: 4 }); const q = []; for (let i = 0; i <= 20; i++) q.push(1010 + 90 * Math.sin(i * 0.62) + i * 6, 432 + i * i * 0.3); Quill.line(c, q, 10, '#f6cf8c', { a: 0.7, b: 0, smooth: true }); for (let i = 0; i < 60; i++) { const X = R(0, w), Y = R(436, 500); c.fillStyle = R() < 0.7 ? 'rgba(255,216,140,0.9)' : 'rgba(255,170,90,0.9)'; c.fillRect(X, Y, 1.8, 1.8); }
        this.volcano(c, w * 0.3, 500, 1000, 420, { cols: ['#2a1a22', '#472a30', '#6d4240', '#a56850', '#e6a56c'], ink: '#1a0e14', haze: '#c4764e', hz: 0.22, hot: 1, seed: 9, puffs: 11, lean: 0.8, plume: { lite: '#f0a870', mid: '#8a4c48', dark: '#3f2836', ink: '#20121c' } });
      }) },
      { par: 0.05, w: 1.5, up: 0.08, drift: -5, top: 40, paint: VDV.at(0.2, function (c, w, h, R, p) { for (const [x, y, n, sd, s] of [[180, 190, 7, 3, 1], [860, 120, 8, 8, 1.2], [1260, 230, 6, 14, 0.9]]) p(x, 220 * s, X => { QB.cloud(c, X, y + 40, (44 * n + 40) * s, { lite: '#f2ab74', mid: '#90524c', dark: '#452c3a' }, sd, { tall: 0.8 }); }); }) },
      { par: 0.12, w: 1.6, up: 0.18, paint: VDV.at(0.12, function (c, w, h, R, p) { const f = Brush.ridge(21, w, 396, 40, 4); for (let i = 0; i < 16; i++) { const x = (i + R(0, 0.9)) * w / 16; p(x, 40, X => this.burnt(c, X, f(x) + 5, R(44, 84), i + 3, 0.5, '#4a2e30')); } this.scoria(c, w, h, f, { cols: ['#2c181c', '#4a2b2b', '#6f443b', '#a3694c', '#e6a26a'], ink: '#170b0f', seed: 27, hot: 0.9 }); for (const [x, ww] of [[330, 12], [1010, 16], [1420, 9]]) p(x, 90, X => this.lavafall(c, X, f(x) + 2, h + 10, ww, 0.95, Math.round(x) % 13)); this.mist(c, w, 420, 540, '#d8784a', 0.4); }) },
      { par: 0.27, w: 1.8, up: 0.4, paint: VDV.at(0, function (c, w, h, R, p) { const f = Brush.ridge(41, w, 484, 30, 4); for (let i = 0; i < 13; i++) { const x = (i + R(0.1, 0.9)) * w / 13; p(x, 80, X => this.burnt(c, X, f(x) + 8, R(100, 190), i + 30, 0.9)); } this.scoria(c, w, h, f, { cols: ['#160c11', '#2b1a1f', '#472c2c', '#78493a', '#cf8a58'], ink: '#0a0508', seed: 33, B: 62, H: 46, hot: 1 }); }) },
    ],
  },
  tubes: { x0: 19400, air: '#1f3852',
    sky: (c, w, h) => { c.fillStyle = '#14223a'; c.fillRect(0, 0, w, h); },
    strips: [
      { par: 0.07, w: 1.6, up: 0, paint: VDV.at(0.16, function (c, w, h, R, p) { // walls of black glass; where the roof fell in, the night looks down
        const C = ['#122036', '#1f3852', '#345870', '#5a8494', '#9cc4c8'], ink = '#0a1424', sky = [[420, 78, 66], [1130, 58, 50]], day = (X, Y) => { let v = -0.34 * clamp((90 - Y) / 120, 0, 1); for (const [x, y, r] of sky) for (const d of [-w, 0, w]) v += 0.9 * Math.exp(-Math.pow((X - x - d + (Y - y) * 0.16) / (r * 2.4), 2) - Math.pow((Y - y) / 330, 2)); return v; }; this.face(c, w, () => -10, h + 20, { cols: C, ink, seed: 41, B: 104, H: 60, side: day, line: 0, ang: 0.25, k: 1.25, a: 0.8 });
        // the marks the lava left when it ran through here, one below the other
        for (const [y, d] of [[196, 9], [292, 12], [398, 10]]) { const f = x => y + 8 * Math.sin(x / w * 6.2832 * 2 + y) + 4 * Math.sin(x / w * 6.2832 * 7), P = Quill.path(g => { for (let x = -8; x <= w + 8; x += 12) (x < 0 ? g.moveTo(x, f(x)) : g.lineTo(x, f(x))); for (let x = w + 8; x >= -8; x -= 6) g.lineTo(x, f(x) + d + 7 * Math.pow(Math.abs(Math.sin(x * 0.021 + y) * Math.sin(x * 0.0573)), 2) * 3); g.closePath(); }); this.mass(c, P, (X, Y) => 0.42 + 0.5 * day(X, Y) + 0.34 * (1 - (Y - f(X)) / d), 0, C, { size: 17, seed: y, ink }); const q = [], q2 = []; for (let x = -8; x <= w + 8; x += 9) { q.push(x, f(x)); q2.push(x, f(x) + d + 7 * Math.pow(Math.abs(Math.sin(x * 0.021 + y) * Math.sin(x * 0.0573)), 2) * 3); } Quill.line(c, q, 1, rgbaOf('#d8ecec', 0.55), { a: 0, b: 0, wob: 0.6 }); Quill.line(c, q2, 1.6, rgbaOf(ink, 0.8), { a: 0, b: 0, wob: 0.6 }); }
        const g = c.createLinearGradient(0, h * 0.5, 0, h); g.addColorStop(0, 'rgba(226,120,64,0)'); g.addColorStop(1, 'rgba(226,120,64,0.36)'); c.fillStyle = g; c.fillRect(-4, h * 0.5, w + 8, h); for (const [x, y, r] of sky) p(x, 260, X => { this.shaft(c, X, y, r * 0.72, X - 90, h + 10, r * 1.9, '#cfe8ea', 0.36); this.hole(c, X, y, r, r * 0.6, ['#1f3852', '#5a8494', '#cfe6e2'], ink, r, k => { QB.sky(k, w, 200, [[0, '#4d6f94'], [1, '#c3dcdc']], { seed: 4, stars: 30 }); }); });
      }) },
      { par: 0.15, w: 1.7, up: 0, paint: VDV.at(0.06, function (c, w, h, R, p) { // crystals that had ten thousand years to grow
        const ink = '#0a1526', A = '#8db9c2', B = '#a39ac4', C = '#8fc0aa'; for (const [x, a, q] of [[330, 260, [[150, -30, 420, 560, 44, A], [520, -30, 250, 560, 30, B]]], [1000, 330, [[1180, -30, 860, 560, 52, B], [820, -30, 1050, 560, 34, C]]], [1480, 180, [[1390, -30, 1580, 560, 40, C], [1640, -30, 1430, 560, 26, A]]]]) p(x, a, X => q.forEach(([x0, y0, x1, y1, ww, col], i) => this.mast(c, X + x0 - x, y0, X + x1 - x, y1, ww, col, ink, i + x)));
        this.air(c, w, '#1c3450', 0, 0.42, h, 0.1); const G = ['#7fb8c8', '#a090c8', '#86c4ac', '#c494ac']; for (const [x, s, n, k] of [[240, 90, 7, 0], [440, 110, 8, 1], [700, 64, 5, 3], [880, 120, 8, 1], [1080, 100, 7, 2], [1570, 110, 8, 0]]) p(x, s, X => this.nest(c, X, h + 2, s, n, 0, G[k], Math.round(x) % 31)); for (const [x, s, n, k] of [[170, 80, 6, 0], [540, 70, 5, 1], [820, 66, 5, 2], [1190, 90, 6, 1], [1390, 60, 5, 3]]) p(x, s, X => this.nest(c, X, -2, s, n, 3.1416, G[k], Math.round(x) % 29));
      }) },
      { par: 0.31, w: 1.8, up: 0, paint: VDV.at(0, function (c, w, h, R, p) {
        const C = ['#080f1c', '#121f34', '#213a52', '#41697c', '#8fbcc0'], ink = '#04080f'; for (let i = 0; i < 17; i++) { const x = (i + R(0.1, 0.9)) * w / 17, l = R(60, 170) * (i % 3 ? 0.66 : 1.2); p(x, 50, X => this.spike(c, X, -6, l * R(0.3, 0.42), l, C, ink, i + 60)); } for (const [x, s, n, sd] of [[330, 130, 7, 2], [1190, 160, 8, 1], [1640, 110, 6, 7]]) p(x, s, X => this.nest(c, X, h + 10, s, n, 0, ['#3f7286', '#5c5488', '#3f7a70'][sd % 3], sd));
      }) },
    ],
  },
  crags: { x0: 2400, air: '#6d6d88',
    sky: (c, w, h) => QB.sky(c, w, h, [[0, '#141d38'], [0.34, '#2f4166'], [0.6, '#6d6d88'], [0.8, '#b8958f'], [1, '#d6b09a']], { moon: [770, 108, 32, '#f0ecdc'], stars: 170, seed: 7 }),
    strips: [
      { par: 0.03, w: 1.35, up: 0.05, top: 90, paint: VDV.at(0.3, function (c, w, h) { QB.range(c, w, h, { base: 420, amp: 150, n: 7, col: '#5b6580', lite: '#a09aa4', dark: '#3f4864', haze: '#8d8494', snow: '#cfcdd6', seed: 9 }); this.volcano(c, w * 0.34, 470, 900, 400, { cols: ['#1c1f30', '#2f3247', '#4a4a5e', '#77707c', '#b3a2a0'], ink: '#12121e', haze: '#96848c', hz: 0.3, hot: 0.85, seed: 9, puffs: 10, plume: { lite: '#8f8690', mid: '#5d5868', dark: '#383848', ink: '#1a1a26' } }); }) },
      { par: 0.07, w: 1.6, up: 0.14, drift: -2, paint: VDV.at(0.3, function (c, w, h, R, p) { this.sea(c, w, h, p, R, [[430, 300, 7], [462, 340, 7]], { lite: '#d8c6c0', mid: '#94879a', dark: '#5d5f7c' }, 40); }) },
      { par: 0.13, w: 1.6, up: 0.26, top: 220, paint: VDV.at(0.14, function (c, w, h, R, p) {
        const C = ['#26293a', '#3d3f51', '#5e5c6b', '#8b8388', '#c0aea8'], T0 = (x, y, tw, th, sd, k = 1) => { let L; p(x, tw * 0.8, X => { L = this.tower(c, X, y, tw, th, { cols: C, ink: '#14141f', seed: sd, leaf: '#4b5b4c', trees: 26 * k, air: ['#75708a', 0.12, 0.5] }); }); return L; };
        T0(1180, 560, 150, 420, 12); T0(330, 560, 130, 330, 5); T0(690, 560, 120, 300, 8, 0.9); T0(880, 560, 230, 520, 3);
        p(880, 170, X => { DrawnKit.castle(c, X - 2, 46, 84, '#8f8890', '#5c4a56', 5); for (const [dx, dy] of [[-6, -20], [10, -34], [-22, -30], [22, -26], [2, -50]]) { c.fillStyle = '#ffd488'; c.fillRect(X + dx, 46 + dy, 2.4, 4.6); this.glow(c, X + dx + 1, 48 + dy, 11, '#ffc270', 0.5); } });
        p(780, 130, X => this.span(c, X - 62, 268, X + 44, 226, 26, '#a58a68', '#17151f'));
      }) },
      { par: 0.17, w: 1.7, up: 0.34, drift: -4, paint: VDV.at(0.14, function (c, w, h, R, p) { this.sea(c, w, h, p, R, [[474, 330, 7], [510, 400, 7]], { lite: '#b3a4ac', mid: '#6c6a85', dark: '#40455f' }, 70); }) },
      { par: 0.27, w: 1.8, up: 0.52, top: 320, paint: VDV.at(0, function (c, w, h, R, p) {
        const C = ['#1b1c28', '#30303e', '#4c4753', '#776a6e', '#b39a8e'], T0 = (x, y, tw, th, sd) => p(x, tw * 0.8, X => this.tower(c, X, y, tw, th, { cols: C, ink: '#0e0d15', seed: sd, leaf: '#3c4e3c', trees: 48, trunk: '#2c2728', air: ['#4d4a66', 0, 0.42] })); T0(1500, 580, 210, 470, 21); T0(170, 580, 250, 640, 17); T0(1060, 580, 190, 380, 26); T0(1230, 580, 150, 300, 29);
        p(1366, 170, X => this.span(c, X - 104, 270, X + 78, 300, 42, '#8c7458', '#0e0d15'));
      }) },
      { par: 0.36, w: 1.8, up: 0.7, drift: -7, paint: VDV.at(0, function (c, w, h, R, p) { this.sea(c, w, h, p, R, [[528, 420, 7]], { lite: '#8f89a0', mid: '#54546f', dark: '#30354f' }, 90); }) },
    ],
  },
});

/* ---------- where each one is, and the light there ----------
   [from x, view, how it changes on the way: { dusk: 0..1 the evening sky comes up, wash: [colour, how strong] over all of it }, the look for js/lumen.js] */
const VD_SKY = (() => {
  const L = (day, dayCol, sun, sunCol, o) => Object.assign({ day, dayCol, sun, sunCol, rays: 0.12, mist: 0.02, mistCol: '#ffe8cc', haze: 0.03, hazeCol: '#ffe2c0', shadowTint: '#2c2440', deep: 0.22, vignette: 0.24, caustics: 0 }, o);
  const day = L(1, '#fff4e2', [186, 148], '#ffe0a4', { rays: 0.26 }), eve = L(0.95, '#ffe2cc', [168, 318], '#ffb468', { rays: 0.24, mistCol: '#e8b49c', hazeCol: '#e0a48c', vignette: 0.3 }), moon = L(0.9, '#ccd4f4', [770, 108], '#dce4f4', { mistCol: '#7a84a8', hazeCol: '#6a7498', shadowTint: '#12183a', vignette: 0.32 }), crater = L(0.9, '#ffd6be', [480, 560], '#ff9a5c', { rays: 0, mistCol: '#c07458', hazeCol: '#d08058', shadowTint: '#260e24', vignette: 0.34 }), gorge = L(0.92, '#cfe9e2', [560, 126], '#e4f4e4', { rays: 0.16, mistCol: '#7fb0a8', hazeCol: '#649a98', shadowTint: '#0c2434', vignette: 0.3 }), den = L(0.88, '#ffe0b8', [780, 90], '#ffd08a', { rays: 0, mist: 0.01, mistCol: '#d8a068', haze: 0.02, hazeCol: '#c88c58', shadowTint: '#2a1412', vignette: 0.36 });
  const flank = L(0.93, '#ffdcc4', [300, 90], '#ffa868', { rays: 0.12, mistCol: '#c87858', hazeCol: '#d88460', shadowTint: '#2c0f1c', vignette: 0.32 }), tube = L(0.92, '#d4eaf4', [430, 60], '#c8ecf4', { rays: 0, mist: 0.01, mistCol: '#88b4c8', haze: 0.02, hazeCol: '#6c98b4', shadowTint: '#0c1838', vignette: 0.32, caustics: 0.06 }), night = L(0.92, '#d4dcf6', [742, 100], '#dce4f4', { mistCol: '#6a7898', hazeCol: '#5a688c', shadowTint: '#0e1434', vignette: 0.3 });
  return [
    [0, 'vale', { dusk: 0, wash: ['#ffffff', 0] }, day], [1300, 'vale', { dusk: 0.05, wash: ['#d49c94', 0] }, day], [3259, 'vale', { dusk: 1, wash: ['#d49c94', 0.5] }, eve], [3260, 'crags', {}, moon], [5159, 'crags', {}, moon], [5160, 'crater', {}, crater], [7565, 'crater', {}, crater], [7566, 'gorge', {}, gorge], [10491, 'gorge', {}, gorge], [10492, 'den', {}, den], [11929, 'den', {}, den], [11930, 'flank', {}, flank], [19719, 'flank', {}, flank],
    [19720, 'tubes', { wash: ['#c8d8e8', 0] }, tube], [22400, 'tubes', { wash: ['#c0a8d8', 0.5] }, tube], [24900, 'tubes', { wash: ['#c0a8d8', 0.4] }, tube], [27309, 'tubes', { wash: ['#a8d4c4', 0.45] }, tube], [27310, 'night', {}, night], [39000, 'night', {}, night],
  ];
})();
// where one view ends and the next begins there stands a pier of rock, so tall that nobody sees both at once: [x, its rock, how deep it stands in the ground, how wide, plants]
const VD_EDGE = [[3260, 1, 150, 350, '#6d7a48'], [5160, 2, 16, 222], [7566, 3, 16, 150], [10492, 4, 16, 350, '#4a6e48'], [11930, 6, 90, 350], [19720, 7, 70, 350], [27310, 8, 90, 350, '#3c5540']];

Object.assign(VDV, {
  // the mountain as it is on the level's card (js/previews/world20.js)
  PREVIEW: { cols: ['#3a2c3e', '#5a4350', '#83645f', '#b58a6c', '#e8b984'], ink: '#231a26', hot: 1, plume: { lite: '#f0c090', mid: '#a5786c', dark: '#5f4854', ink: '#2c2230' } },
  KEEP: 16,
  // the picture of strip i of a view (-1: its sky), painted in the background. null while it is on its way
  pic(name, i, later) {
    const S = this.sets[name], sc = Math.max(1, Math.min(2.5, canvas.width / W)), key = name + '|' + i + '|' + sc, q = this.kept.get(key); if (q) { q.at = Pictures.frame; return q.cv; }
    const L = i < 0 ? {} : S.strips[i], w = i < 0 ? W : Math.round(W * (L.w || 1.6)), top = L.top || 0, make = () => Backdrop.pic(w, H + top, sc, c => { c.translate(0, top); if (i < 0) this.at(0, S.sky)(c, w, H); else L.paint(c, w, H, Brush.rng(301 + i * 41), (x, half, fn) => Brush.wrap(w, x, half, fn)); });
    const far = Quill.on() && !Quill._whole ? Painters.ask('L|vdv|' + key, make, null, !!later) : false; if (far === true) return null; if (!far && later && Pictures.frame % 8) return null; // (nobody paints it for us: one now and then)
    const cv = Pictures.still(far || make()) || far; if (!Pictures.more(this.kept.size, this.KEEP)) { let old = null; for (const [k, v] of this.kept) if (v.at < Pictures.frame - 90 && (!old || v.at < old[1].at)) old = [k, v]; if (old) { this.kept.delete(old[0]); Pictures.free(old[1].cv); } }
    this.kept.set(key, { cv, at: Pictures.frame }); return cv;
  },
  // the view that comes next: ask for it while it is still behind the pier
  ahead(name) { const S = this.sets[name]; for (let i = -1; i < S.strips.length; i++) if (!this.pic(name, i, true) && !Painters.on) return; },
  // one view. camX: how far one has come, up: how far it sinks because one has climbed. o: { dusk, wash }
  draw(name, camX, up, o = {}) {
    const S = this.sets[name], t = reduceMotion ? 0 : G.clock, m = ctx.getTransform(), big = Math.abs(m.e) + Math.abs(m.f) > 1 ? 1.03 : 1, sky = this.pic(name, -1); ctx.save(); if (big > 1) { ctx.translate(W / 2, H / 2); ctx.scale(big, big); ctx.translate(-W / 2, -H / 2); } // (a hair larger while the picture shakes, so its edges never show)
    if (sky) ctx.drawImage(sky, 0, 0, W, H); else { ctx.fillStyle = S.air; ctx.fillRect(0, 0, W, H); } const q = o.dusk > 0.02 && this.pic('dusk', -1); if (q) { ctx.globalAlpha = o.dusk; ctx.drawImage(q, 0, 0, W, H); ctx.globalAlpha = 1; }
    if (S.sun) { const [a, b] = S.sun, u = o.dusk || 0, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, orb = (k, col) => artSprite('vdSun' + k, 420, 420, 210, 210, c => { const g = Quill.raw(c); this.at(0, () => QB.orb(g, 0, 0, 25, col))(); }); blitSprite(orb(0, '#f6cf83'), x, y); if (u > 0.02) { ctx.globalAlpha = u; blitSprite(orb(1, '#ff9c54'), x, y); ctx.globalAlpha = 1; } } // (it goes down while one climbs)
    const cam = camX - (S.x0 || 0);
    S.strips.forEach((L, i) => {
      const cv = this.pic(name, i), w = Math.round(W * (L.w || 1.6)), P = L.par, z = Cam.on ? 1 + (Cam.z - 1) * Math.min(1, P) * 0.7 : 1, ox = -(((cam * P + t * (L.drift || 0)) % w) + w) % w, dy = up * (L.up === undefined ? P : L.up), top = L.top || 0, y = H - H * z + dy; if (y - top * z > H) return;
      if (cv) for (let x = W / 2 + (ox - W / 2) * z; x < W; x += w * z) if (x + w * z > 0) ctx.drawImage(cv, x, y - top * z, w * z + 0.6, (H + top) * z);
      if (S.live) { ctx.save(); S.live(t, i, (X, Y) => { let x = W / 2 + (((X + ox) % w + w) % w - W / 2) * z; if (x > W + 200) x -= w * z; return { x, y: H + (Y - H) * z + dy, s: z, on: x > -200 && x < W + 200 }; }); ctx.restore(); }
    });
    if (o.wash && o.wash[1] > 0.01) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = tMix('#ffffff', o.wash[0], o.wash[1]); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; } ctx.restore();
  },
  // the pier at VD_EDGE[i], its foot in the ground. At the mouth of his den the half of it that is inside has the colours of the cave
  pier(i) {
    const [x, k, , wd, leaf] = VD_EDGE[i], hw = Math.round(wd * 0.92 + 30), one = (g, k, green) => { const t = VDL.PLACES[k].t; this.tower(g, 0, 16, wd, 1100, { cols: [t.deep, hexOf(qMix(t.deep, t.col2, 0.6)), t.col2, t.col, hexOf(qMix(t.stone, '#ffe9c8', 0.16))], ink: hexOf(Quill.inkOf(t.deep)), seed: 60 + i, B: 58, leaf: green ? leaf : undefined, trees: green && (k === 4 || k === 1) ? 54 : 0, trunk: '#40362f' }); };
    return artSprite('vdPier' + i, hw * 2, 1130, hw, 1110, c => {
      const g = Quill.raw(c), u = Quill.pure; Quill.pure = true; if (x !== 10492) one(g, k, true); else for (const s of [0, 1]) { g.save(); g.beginPath(); g.rect(s ? 0 : -hw, -1110, hw, 1130); g.clip(); one(g, s ? 5 : k, !s); g.restore(); }
      if (x === 10492) { const d = g.createLinearGradient(-90, 0, 90, 0); d.addColorStop(0, 'rgba(20,14,16,0)'); d.addColorStop(0.5, 'rgba(20,14,16,0.75)'); d.addColorStop(1, 'rgba(20,14,16,0)'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = d; g.fillRect(-90, -1110, 180, 1130); g.globalCompositeOperation = 'source-over'; } Quill.pure = u;
    });
  },
});
KEPT.push(VDV.kept); Pictures.stores.push(() => { let n = 0; for (const q of VDV.kept.values()) n += q.cv.width * q.cv.height; return n; });
// the valley also stands behind Pip and Bo while the level loads (js/loading.js, loadScene in volcano-dragon.js)
VDV.scenes = () => {
  const S = VDV.sets, of = (name, sky, set) => SCENES[name] || Backdrop.scene(name, { sky: sky.sky, layers: set.strips.filter(L => !L.lit) });
  of('vdvalley', S.vale, S.vale); of('vdevening', S.dusk, S.vale); of('vdhome', S.night, S.night); // (the last two: js/previews/world20.js)
};
