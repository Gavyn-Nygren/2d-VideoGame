/* Pip & Bo - 20-1 Volcano Dragon: the ground of Dragon Peak, drawn with the pen (Dec 2026).

   js/crag.js knows where the ground is (its outline, what one bumps into); this file paints it, place by place:
     earth     the valley: turf, roots, stones, the soil in its layers
     cliff     broken rock standing in beds (js/quill-rock.js): the slope, the crags, Gong Gorge, the den, the burning side
     columns   the crater: black basalt that cooled in six-sided columns, broken off at different heights
     glass     the tubes on the way down: volcanic glass, which breaks in shells
   VDL.dress(land, F) gives a Crag land these painters. F(x) = how high the ground is there.
   Where one rock ends and the next begins there is a fault, not a fade. What lies in the rock (VDL.bones, eggs, shells, ore)
   stands on a grid of its own, so the pieces join. Rock next to lava is hot: its cracks glow there and nowhere else. */
'use strict';

const VDL = {
  // from x: what the ground is made of
  PLACES: [
    { x: -1e9, k: 'earth', cover: 'turf', t: { col: '#7d6049', col2: '#5e4536', deep: '#2b2023', stone: '#a18c74', grass: '#86a04c', grass2: '#4c6b32', flowers: ['#f0e6cc', '#d8a83e', '#c8705c', '#8d86b8'] } },
    { x: 1640, k: 'cliff', cover: 'dry', o: { B: 66, W: 42, seed: 3, tuft: ['#5b5330', '#8a7a44', '#b8a566'], tufts: 0.5 }, t: { col: '#7f6354', col2: '#5f4741', deep: '#2d2127', stone: '#a88d77' } },
    { x: 3300, k: 'cliff', cover: 'ash', o: { B: 88, W: 50, seed: 5, tufts: 0 }, t: { col: '#6d5b62', col2: '#4e414c', deep: '#251d29', stone: '#978690' } },
    { x: 5596, k: 'columns', cover: 'ash', o: { W: 34, B: 190, seed: 2 }, t: { col: '#5d5059', col2: '#423641', deep: '#20171e', stone: '#8d7e84' } },
    { x: 7280, k: 'cliff', cover: 'moss', o: { B: 104, W: 56, seed: 8, tuft: ['#2f4a34', '#567a48', '#8ea864'], tufts: 0.75 }, t: { col: '#566a69', col2: '#3d5052', deep: '#1a272d', stone: '#889b97', grass: '#7f9a58', grass2: '#41603f', flowers: ['#e8e2d0', '#a8a2cc'] } },
    { x: 10500, k: 'cliff', cover: 'none', o: { B: 118, W: 74, seed: 11, tufts: 0, lichen: false }, t: { col: '#85634f', col2: '#5f443a', deep: '#291b1e', stone: '#b2926f' } },
    { x: 11700, k: 'cliff', cover: 'none', o: { B: 72, W: 40, seed: 13, tufts: 0, lichen: false }, t: { col: '#5f444a', col2: '#432b32', deep: '#1d1218', stone: '#8d6c68' } },
    { x: 19700, k: 'glass', cover: 'none', o: { seed: 4 }, t: { col: '#34506e', col2: '#233956', deep: '#0f1930', stone: '#7ea6bd' } },
    { x: 27300, k: 'cliff', cover: 'none', o: { B: 80, W: 46, seed: 17, tuft: ['#28382f', '#435a45', '#6d8160'], tufts: 0.5 }, t: { col: '#575062', col2: '#3d3748', deep: '#1a1624', stone: '#8a8193' } },
    { x: 35880, k: 'earth', cover: 'turf', t: { col: '#735c4e', col2: '#554138', deep: '#251c22', stone: '#978775', grass: '#76935a', grass2: '#3f6040', flowers: ['#f0e6cc', '#d8a83e', '#c8705c'] } },
  ],
  place(x) { let i = 0; const L = this.PLACES; while (i < L.length - 1 && x >= L[i + 1].x) i++; return L[i]; },
  // where the rock changes, at this height
  fault(i, y) { return this.PLACES[i].x + 22 * Quill.n1(i + 3, y * 0.012) + 8 * Quill.n1(i + 8, y * 0.06); },
  // lava one can see from here: [x0, x1, y]. The river on the way home is lava too
  hot(x, y) { let h = 0; for (const [a, b, ly] of VDW().lavas) { const dx = Math.max(a - x, 0, x - b), d = Math.hypot(dx, Math.min(0, y - ly + 30)); h = Math.max(h, 1 - d / 90); } if (x > 11690 && x < 34960) h = Math.max(h, (x > 19700 && x < 27300 ? 0 : 1) - Math.max(0, y - VDW().f(x) - 70) / 210); return clamp(h, 0, 1); },

  dress(L, F) { return Object.assign(L, { F, piece: this.piece, paint: this.paint, any: this.any }); },
  // is there any ground in this piece?
  any(X, Y, S) { const m = 110; for (const l of this.lines) for (const s of l.e) if (s.x0 > X - m && s.x0 < X + S + m && s.y0 > Y - m && s.y0 < Y + S + m) return true; const c = (this._c || (this._c = document.createElement('canvas').getContext('2d'))); return c.isPointInPath(this.path(), X + S / 2, Y + S / 2); },
  // as js/crag.js keeps its pieces, but a painter in the background may have it (js/painters.js)
  piece(cx, cy, sharp) {
    const id = this.id(cx, cy, sharp), M = Crag.cache; let q = M.get(id); if (q) { M.delete(id); M.set(id, q); return q; }
    const CH = Crag.CH, make = cv => { cv.width = cv.height = Math.round((CH + 2) * sharp); const c = cv.getContext('2d'); c.setTransform(sharp, 0, 0, sharp, -(cx * CH - 1) * sharp, -(cy * CH - 1) * sharp); this.paint(c, cx * CH - 1, cy * CH - 1, CH + 2); return cv; };
    if (!this.any(cx * CH - 1, cy * CH - 1, CH + 2)) { q = { empty: true }; M.set(id, q); return q; }
    const far = Quill.on() && !Quill._whole && Painters.ask('L|' + id, () => make(document.createElement('canvas')), null, false); if (far === true) return { empty: true };
    let cv = null; if (M.size >= Crag.max * 2) for (const [k, v] of M) if (v.cv) { cv = v.cv; M.delete(k); break; }
    q = { cv: far || make(cv || document.createElement('canvas')), fresh: !far }; M.set(id, q); return q;
  },

  /* ---------- one piece ---------- */
  paint(c, X, Y, S) {
    c = Quill.raw(c); const V = VDL, P = this.path(), m = 260, segs = [], runs = [], in2 = (s, k) => Math.max(s.x0, s.x1) > X - k && Math.min(s.x0, s.x1) < X + S + k && Math.max(s.y0, s.y1) > Y - k && Math.min(s.y0, s.y1) < Y + S + k;
    this.lines.forEach((l, li) => { let run = null; l.e.forEach((s, i) => { if (in2(s, m)) segs.push(s); if (in2(s, 46)) { if (!run) runs.push(run = { li, i0: i, s: [] }); run.s.push(s); } else run = null; }); });
    // how deep in the ground: in px, less than 0 outside
    const D = V.depths(segs, X, Y, S), at = (x, y) => D(x, y); c.lineCap = 'round'; c.lineJoin = 'round';
    const L = V.PLACES, k0 = L.indexOf(V.place(X - 34)), k1 = L.indexOf(V.place(X + S + 34));
    for (let k = k0; k <= k1; k++) {
      const q = L[k]; if (k === k0) { V.body(c, q, X, Y, S, this.F); continue; }
      const e = []; for (let y = Y - 12; y <= Y + S + 12; y += 9) e.push(V.fault(k, y), y); const Z = Quill.path(g => { g.moveTo(e[0], e[1]); for (let i = 2; i < e.length; i += 2) g.lineTo(e[i], e[i + 1]); g.lineTo(X + S + 20, Y + S + 12); g.lineTo(X + S + 20, Y - 12); g.closePath(); });
      if (e[0] < X + S + 30) { const g = Quill.cut(c, Z); V.body(g, q, X, Y, S, this.F); Quill.glue(g); const ink = Quill.inkOf(q.t.deep); Quill.lines(c, [e.map((v, i) => v + (i & 1 ? 0 : -3))], 6, rgbaOf(hexOf(q.t.deep), 0.35), { wob: 1.4, seed: 3, a: 0, b: 0 }); Quill.lines(c, [e], 2.2, ink, { wob: 0.8, seed: 5, a: 0, b: 0 }); }
    }
    V.lying(c, this, X, Y, S);
    // darker the deeper it goes, and hatched
    V.dark(c, L[k0].t, L[k1].t, at, X, Y, S); const tk = V.place(X + S / 2).t, a = Math.floor(X / T), e0 = Math.floor(Y / T), b = Math.ceil((X + S) / T), f = Math.ceil((Y + S) / T); QLand.dark(c, tk, a, e0, b, f, (x, y) => at(x, y) / 34);
    V.embers(c, at, X, Y, S);
    V.edges(c, runs);
    c.globalCompositeOperation = 'destination-in'; c.fillStyle = '#000'; c.fill(P); c.globalCompositeOperation = 'source-over';
    V.contour(c, runs, this); V.lips(c, runs); for (const r of runs) V.cover(c, r, this, X, S);
    for (const q of this.grow()) if (q.x > X - q.b && q.x < X + S + q.b && q.y > Y - q.b && q.y < Y + S + q.b) { c.save(); c.translate(q.x, q.y); c.rotate(q.a); q.g.paint(c, q.s, Brush.rng(q.seed), q); c.restore(); }
    return true;
  },
  body(c, q, X, Y, S, F) {
    const a = Math.floor(X / T) - 1, b = Math.ceil((X + S) / T) + 1, e = Math.floor(Y / T) - 1, f = Math.ceil((Y + S) / T) + 1; let g;
    if (q.k === 'earth') g = QRock.earth(c, q.t, a, e, b, f, () => true, F); else if (q.k === 'columns') g = this.columns(c, q.t, X, Y, X + S, Y + S, q.o); else if (q.k === 'glass') g = this.glass(c, q.t, X, Y, X + S, Y + S, q.o); else g = QRock.cliff(c, q.t, X - 2, Y - 2, X + S + 2, Y + S + 2, q.o);
    for (const _ of g); // (all of it at once: a piece is one picture)
  },
  // the distance to the nearest edge on a grid of 15 px, evened out in between
  depths(segs, X, Y, S) {
    const d = 15, n = Math.ceil((S + 60) / d) + 1, A = new Float32Array(n * n), x0 = X - 30, y0 = Y - 30; for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) A[k] = this.dist(segs, x0 + i * d, y0 + j * d);
    return (x, y) => { const u = clamp((x - x0) / d, 0, n - 1.001), v = clamp((y - y0) / d, 0, n - 1.001), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, k = j * n + i; return (A[k] * (1 - f) + A[k + 1] * f) * (1 - g) + (A[k + n] * (1 - f) + A[k + n + 1] * f) * g; };
  },
  dist(segs, x, y) { let b = 260 * 260, out = false; for (const s of segs) { const u = clamp((x - s.x0) * s.tx + (y - s.y0) * s.ty, 0, s.l), dx = x - s.x0 - s.tx * u, dy = y - s.y0 - s.ty * u, q = dx * dx + dy * dy; if (q < b) { b = q; out = dx * s.nx + dy * s.ny > 0.01; } } return (out ? -1 : 1) * Math.sqrt(b); },
  dark(c, t0, t1, at, X, Y, S) {
    const n = 44, cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d'), im = g.createImageData(n, n), a = qRgba(hexOf(t0.deep)), b = qRgba(hexOf(t1.deep)); for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k += 4) { const u = (i - 1.5) / (n - 4), v = (j - 1.5) / (n - 4), d = at(X + u * S, Y + v * S), z = clamp((d - 20) / 150, 0, 1); for (let q = 0; q < 3; q++) im.data[k + q] = a[q] + (b[q] - a[q]) * clamp(u, 0, 1); im.data[k + 3] = 255 * (0.7 * z * (2 - z) * 0.5 + 0.36 * z); } g.putImageData(im, 0, 0);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; const k = S / (n - 4); c.drawImage(cv, X - 2 * k, Y - 2 * k, n * k, n * k);
  },

  /* ---------- the edge ---------- */
  // light along what faces it, shade and hatching along the rest
  edges(c, runs) {
    const by = new Map(), put = (t, n, q) => { let o = by.get(t); if (!o) by.set(t, o = { lit: [], dim: [], hat: [] }); o[n].push(q); };
    for (const r of runs) r.s.forEach((s, i) => { const t = this.place(s.x0).t, L = s.nx * 0.53 - s.ny * 0.85, w = 4 + 2.4 * Quill.n1(r.li + 3, (r.i0 + i) * 0.7), q = k => [s.x0 + s.nx * 2, s.y0 + s.ny * 2, s.x1 + s.nx * 2, s.y1 + s.ny * 2, s.x1 - s.nx * k, s.y1 - s.ny * k, s.x0 - s.nx * k, s.y0 - s.ny * k]; if (L > 0.25) put(t, 'lit', q(w * (0.6 + L * 0.6))); else if (L < 0) { put(t, 'dim', q(w * 2.4)); const n = Math.round(s.l / 3.6); for (let j = 0; j < n; j++) { const h = hash(r.i0 + i, j * 7 + r.li); if (h % 6 === 0) continue; const x = s.x0 + s.tx * j * 3.6, y = s.y0 + s.ty * j * 3.6, l = 7 + h % 10; put(t, 'hat', [x, y, x - s.nx * l * 0.5 + 1, y - s.ny * l * 0.5 - 1.4, x - s.nx * l + 3, y - s.ny * l - 4]); } } });
    for (const [t, o] of by) { const f = (L, col) => { c.fillStyle = col; c.beginPath(); for (const q of L) { c.moveTo(q[0], q[1]); for (let i = 2; i < 8; i += 2) c.lineTo(q[i], q[i + 1]); } c.fill(); }; f(o.lit, rgbaOf(qMix(t.stone, '#ffe9c4', 0.5), 0.55)); f(o.dim, rgbaOf(hexOf(t.deep), 0.45)); Quill.lines(c, o.hat, 0.95, rgbaOf(hexOf(QLand.ink(t)), 0.6), { wob: 0.2, seed: 4, a: 0, b: 0.7 }); }
  },
  // the pen goes along it; its wobble comes from the place, so it runs on from piece to piece
  contour(c, runs, L) {
    const n = Quill.n1; for (const r of runs) {
      const up = [], dn = [], N = r.s.length, all = L.lines[r.li].e; for (let i = 0; i <= N; i++) { const g = r.i0 + i, a = all[g - 1] || all[g], b = all[g] || a, nx = (a.nx + b.nx) / 2, ny = (a.ny + b.ny) / 2, x = b === a && i === N ? a.x1 : i === N ? a.x1 : b.x0, y = i === N ? a.y1 : b.y0, lit = nx * 0.53 - ny * 0.85, w = (lit > 0 ? 1.7 - lit * 0.5 : 2 - lit * 1.1) * (0.8 + 0.4 * n(r.li + 5, g * 0.8)) * 0.55, d = 0.8 * n(r.li + 9, g * 0.9); up.push([x + nx * (d + w), y + ny * (d + w)]); dn.push([x + nx * (d - w), y + ny * (d - w)]); }
      c.fillStyle = hexOf(QLand.ink(this.place(r.s[0].x0).t)); c.beginPath(); up.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); for (let i = N; i >= 0; i--) c.lineTo(dn[i][0], dn[i][1]); c.fill();
    }
  },
  // steep walls are not smooth: ledges stick out of them, and cracks run in from the edge
  lips(c, runs) {
    for (const r of runs) r.s.forEach((s, i) => {
      const g = r.i0 + i; if (Math.abs(s.nx) < 0.8 || g % 3) return; const h = hash(g, r.li * 31 + 7), t = this.place(s.x0).t, d = s.nx > 0 ? 1 : -1; if (h % 10 > 6) return; const x = (s.x0 + s.x1) / 2, y = (s.y0 + s.y1) / 2 + h % 9, w = 5 + (h >>> 4) % 8, l = 16 + (h >>> 8) % 20, ink = hexOf(QLand.ink(t)), P = Quill.path(q => { q.moveTo(x - d * 5, y - 2); q.lineTo(x + d * w * 0.75, y - 1); q.lineTo(x + d * w, y + l * 0.12); q.lineTo(x + d * w * 0.6, y + l * 0.36); q.lineTo(x + d * w * 0.72, y + l * 0.55); q.lineTo(x + d * w * 0.2, y + l * 0.9); q.lineTo(x - d * 5, y + l); q.closePath(); });
      Quill.fill(c, P, d > 0 ? hexOf(qMix(t.col, t.stone, 0.55)) : hexOf(qMix(t.col, t.deep, 0.45))); Quill.lines(c, [[x - d * 4, y - 1, x + d * w * 0.75, y + 0.6]], 2, rgbaOf(qMix(t.stone, '#fff2d4', 0.5), 0.8), { wob: 0.2 }); Quill.lines(c, [[x - d * 5, y - 2, x + d * w * 0.75, y - 1, x + d * w, y + l * 0.12, x + d * w * 0.6, y + l * 0.36, x + d * w * 0.72, y + l * 0.55, x + d * w * 0.2, y + l * 0.9, x - d * 1, y + l]], 1.6, ink, { wob: 0.4, seed: h & 63, a: 0.1, b: 0.3 }); if (d < 0) Quill.lines(c, [0, 1, 2, 3].map(k => [x - 1 - w * 0.6, y + 4 + k * l * 0.2, x + 3, y + k * l * 0.2]), 0.8, rgbaOf(ink, 0.7), { wob: 0.2 });
    });
  },
  // what lies on top: turf, moss, dry grass, ash. Along everything that faces up
  cover(c, r, L, X, S) {
    let a = null, prev = null; const F = L.F, flush = z => { if (a && z.x1 - a.x0 > 4) this.lay(c, a, z, F, L); a = null; };
    for (const s of r.s) { if (-s.ny > 0.55 && s.x1 > s.x0) { if (a && this.place(a.x0) !== this.place(s.x0)) flush(prev); if (!a) a = s; prev = s; } else if (a) flush(prev); } if (a) flush(prev);
  },
  lay(c, a, z, F, L) {
    const q = this.place((a.x0 + z.x0) / 2), all = L.lines[0].e, i = all.indexOf(a), j = all.indexOf(z); if (q.cover === 'none' || i < 0) return; const t = q.t, open = s => s && Math.abs(s.nx) > 0.7, x0 = a.x0, x1 = z.x1, f = x => L.y(x);
    if (q.cover === 'turf' || q.cover === 'moss') { QLand.hillGrass(c, f, t, x0, x1, open(all[i - 1]), open(all[j + 1])); return; }
    const G = (st, fn) => { for (let k = Math.ceil(x0 / st); k * st < x1; k++) { const h = hash(k, 41 + st), x = k * st + h % st; if (x > x0 + 3 && x < x1 - 3) fn(x, f(x), h); } }, ink = hexOf(QLand.ink(t));
    if (q.cover === 'ash') { // pale ash the wind left in the hollows, grit and small stones on it
      const w = x => Math.max(0, 2.6 + 3.4 * Quill.n1(21, x * 0.021) + 1.4 * Quill.n1(22, x * 0.11)), band = (k, col) => { c.fillStyle = col; c.beginPath(); for (let x = x0; x < x1 + 3; x += 4) c.lineTo(Math.min(x, x1), f(x) - 1.6 * k); for (let x = x1; x > x0 - 3; x -= 4) c.lineTo(Math.max(x, x0), f(x) + w(x) * k); c.fill(); }; band(1, hexOf(qMix(t.stone, t.col, 0.35))); band(0.55, hexOf(qMix(t.stone, '#e9ddcf', 0.45))); const S2 = []; G(13, (x, y, h) => { if (h % 3) S2.push([x, y + w(x) + 1.4, x + 4 + h % 7, y + w(x) + 1.8]); }); Quill.lines(c, S2, 0.9, rgbaOf(ink, 0.6), { wob: 0.3 });
    }
    if (q.cover === 'dry') { // tussocks of dry mountain grass with bare rock between them
      const cols = q.o.tuft; G(17, (x, y, h) => { if (Quill.n1(31, x * 0.016) < -0.15) return; const R = Brush.rng(h & 0xffff), z = 0.7 + 0.6 * Math.max(0, Quill.n1(31, x * 0.016)); for (const [k, m, l] of [[0, 9, 11], [1, 9, 13], [2, 5, 14]]) { c.fillStyle = cols[k]; c.beginPath(); for (let v = 0; v < m; v++) QB.leafTo(c, x + R(-11, 11), y + 1.4, l * z * R(0.5, 1.2), -1.57 + R(-0.75, 0.75), 0.13); c.fill(); } });
    }
    G(29, (x, y, h) => { if (h % 3 === 0) return; const s = 2 + (h >>> 5) % 5, P = Quill.path(g => { g.moveTo(x - s, y + 1); g.lineTo(x - s * 0.7, y - s * 0.7); g.lineTo(x + s * 0.2, y - s); g.lineTo(x + s, y - s * 0.4); g.lineTo(x + s * 1.1, y + 1); g.closePath(); }); Quill.fill(c, P, hexOf(qMix(t.col, t.stone, 0.4 + (h >>> 9) % 5 * 0.1))); c.fillStyle = rgbaOf(hexOf(t.deep), 0.4); c.beginPath(); c.moveTo(x - s, y + 1); c.lineTo(x - s * 0.7, y - s * 0.7); c.lineTo(x - s * 0.1, y + 1); c.fill(); Quill.ink(c, P, 1, ink, { seed: h & 63, wob: 0.2 }); });
  },

  /* ---------- kinds of rock ---------- */
  // basalt: every column has three faces one can see. Rows of them stand one before the other, each broken off at its own height
  *columns(c, t, x0, y0, x1, y1, o) {
    const W2 = o.W, B = o.B, h = QRock.h, s = o.seed, base = hexOf(t.col), ink = QLand.ink(t), inkA = a => rgbaOf(hexOf(ink), a), K = [], J = [], HA = [], HI = [], SH = [], E = 26;
    c.fillStyle = hexOf(qMix(t.deep, t.col2, 0.4)); c.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
    for (let k = Math.floor(y0 / B) - 2; k * B < y1 + B; k++) for (let j = Math.floor(x0 / W2) - 2; j * W2 < x1 + W2 * 2; j++) {
      const off = (k & 1) * W2 * 0.5, ax = i => (i + (h(i, k, s + 1) - 0.5) * 0.34) * W2 + off, a = ax(j), b = ax(j + 1), w = b - a, q = h(j, k, s + 2), top = k * B + (h(j, k, s + 3) - 0.5) * B * 0.62 + 34 * Quill.n1(k + 60, j * 0.31), bot = (k + 1.75) * B, d = 3 + w * 0.15; if (bot < y0 || top - d > y1 + 6) continue;
      const m = qMix(qMix(base, t.stone, q * 0.34), t.col2, h(j, k, s + 4) * 0.42), u0 = a + w * 0.27, u1 = a + w * 0.71, sway = y => 1.5 * Quill.n1(j + k * 17, y * 0.012), face = (xa, xb, ya, yb, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(xa + sway(top), ya); c.lineTo(xb + sway(top), yb); for (let y = Math.max(top, y0 - 40); y < Math.min(bot, y1 + 40) + 40; y += 40) c.lineTo(xb + sway(y), Math.max(yb, y)); for (let y = Math.min(bot, y1 + 40) + 40; y > Math.max(top, y0 - 40); y -= 40) c.lineTo(xa + sway(y), Math.max(ya, y)); c.fill(); };
      face(a - 0.5, u0 + 0.5, top, top + d, qMix(m, t.deep, 0.58)); face(u0 - 0.5, u1 + 0.5, top + d, top + d * 0.94, m); face(u1 - 0.5, b + 0.5, top + d * 0.94, top, qMix(m, '#f6dcc0', 0.3));
      // the top it broke off at
      const X = sway(top), C = Quill.path(g => { g.moveTo(a + X, top); g.lineTo(a + w * 0.3 + X, top - d); g.lineTo(a + w * 0.74 + X, top - d * 0.96); g.lineTo(b + X, top); g.lineTo(u1 + X, top + d * 0.94); g.lineTo(u0 + X, top + d); g.closePath(); }); if (top > y0 - 20) { Quill.fill(c, C, hexOf(qMix(qMix(m, t.stone, 0.5), '#f4e4d0', 0.28))); c.fillStyle = rgbaOf(hexOf(t.deep), 0.22); c.beginPath(); c.moveTo(a + X, top); c.lineTo(u0 + X, top + d); c.lineTo(a + w * 0.52 + X, top + d * 0.2); c.lineTo(a + w * 0.3 + X, top - d); c.fill(); Quill.ink(c, C, 1.4, ink, { seed: (j * 7 + k) & 63, wob: 0.3 }); SH.push([a, top - d - 1, b, w]); }
      const line = (x, ya, ww, L) => { const z = []; for (let y = Math.max(ya, y0 - 30); y < Math.min(bot, y1 + 30); y += 24) z.push(x + sway(y), y); if (z.length > 3) L.push(z); }; line(a, top, 2, K); line(b, top, 2, K); line(u0, top + d, 1, J); line(u1, top + d * 0.94, 1, HI);
      // where it is jointed: a line round the three faces, now and then a chip
      for (let y = top + 24 + q * 50, i = 0; y < bot; y += 34 + h(j, i, k + 9) * 62, i++) { if (y < y0 - 12 || y > y1 + 12) continue; const X2 = sway(y); J.push([a + X2, y - d * 0.5, u0 + X2, y + d * 0.4, u1 + X2, y + d * 0.36, b + X2, y - d * 0.5]); HI.push([u0 + X2 + 1, y + d * 0.4 + 1.8, u1 + X2 - 1, y + d * 0.36 + 1.8]); if (h(j, i, k + 19) < 0.3) { c.fillStyle = hexOf(qMix(m, t.deep, 0.62)); c.beginPath(); c.moveTo(u0 + X2 + 2, y + d * 0.4); c.lineTo(u0 + X2 + 9, y + d * 0.38); c.lineTo(u0 + X2 + 5, y + d * 0.4 + 9); c.fill(); } }
      for (let y = Math.max(top + d, y0 - 10); y < Math.min(bot, y1 + 10); y += 4.4) { const g = h(j, Math.round(y / 4.4), k + 29); if (g < 0.72) HA.push([a + 1 + sway(y), y + 3, u0 - 1 - g * 3 + sway(y), y - 1.6]); else if (g > 0.93) HA.push([u0 + 1 + sway(y), y + 2, u0 + 9 + sway(y), y - 2]); }
    }
    yield; // behind what stands in front it is dark
    c.fillStyle = rgbaOf(hexOf(t.deep), 0.34); c.beginPath(); for (const [a, y, b, w] of SH) { c.moveTo(a, y + 4); c.lineTo(a + w * 0.3, y); c.lineTo(b - w * 0.26, y); c.lineTo(b, y + 4); c.lineTo(b, y - E * 0.4); c.lineTo(a, y - E); } c.fill();
    Quill.lines(c, HA, 0.9, inkA(0.5), { wob: 0.2, seed: 9 }); Quill.lines(c, HI, 1.2, rgbaOf(qMix(t.stone, '#fff0dc', 0.5), 0.42), { wob: 0.4, seed: 6 }); Quill.lines(c, J, 0.95, inkA(0.62), { wob: 0.4, seed: 3 }); Quill.lines(c, K, 1.7, inkA(0.9), { wob: 0.6, seed: 5, a: 0.02, b: 0.04 });
    const sp = []; for (let i = Math.floor(x0 / 60) - 1; i * 60 < x1 + 60; i++) for (let j = Math.floor(y0 / 60) - 1; j * 60 < y1 + 60; j++) { const g = hash(i, j * 3 + 1); if (g % 4 === 0) sp.push([i * 60 + g % 50, j * 60 + (g >>> 6) % 50, g]); } for (const [x, y, g] of sp) { const R = Brush.rng(g & 0xffff); c.fillStyle = R() < 0.4 ? 'rgba(196,164,84,0.34)' : rgbaOf(hexOf(t.stone), 0.3); c.beginPath(); for (let i = 0; i < 8; i++) { const r = R(0.8, 2.8), u = x + R(-12, 12), v = y + R(-12, 12); c.moveTo(u + r, v); c.ellipse(u, v, r, r * 0.7, R(0, 3), 0, 6.3); } c.fill(); } yield;
  },
  // volcanic glass: it breaks in shells. Big smooth faces with a sharp light edge, rings running out from where it was struck
  *glass(c, t, x0, y0, x1, y1, o) {
    const G = 74, h = QRock.h, s = o.seed, base = hexOf(t.col), ink = QLand.ink(t), pt = (i, j) => [(i + 0.5 + (h(i, j, s) - 0.5) * 0.86) * G, (j + 0.5 + (h(i, j, s + 1) - 0.5) * 0.86) * G * 0.8], K = [], HI = [], AR = [], AR2 = []; c.fillStyle = base; c.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
    const tones = [qMix(base, t.deep, 0.62), qMix(base, t.deep, 0.34), base, qMix(base, t.stone, 0.26), qMix(base, t.stone, 0.5), qMix(base, '#7c6aa8', 0.34)].map(hexOf);
    for (let j = Math.floor(y0 / G / 0.8) - 2; j * G * 0.8 < y1 + G; j++) for (let i = Math.floor(x0 / G) - 2; i * G < x1 + G; i++) {
      const A = pt(i, j), B = pt(i + 1, j), C = pt(i + 1, j + 1), D = pt(i, j + 1), flip = h(i, j, s + 2) < 0.5; for (const [n, tri] of (flip ? [[A, B, D], [B, C, D]] : [[A, B, C], [A, C, D]]).entries()) {
        const q = h(i * 2 + n, j, s + 3), [p0, p1, p2] = tri, cx = (p0[0] + p1[0] + p2[0]) / 3, cy = (p0[1] + p1[1] + p2[1]) / 3; if (cx < x0 - G || cx > x1 + G || cy < y0 - G || cy > y1 + G) continue; const col = tones[Math.floor(q * 5.99)];
        c.fillStyle = col; c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.closePath(); c.fill(); c.strokeStyle = col; c.lineWidth = 0.8; c.stroke();
        // one corner of it catches the light, the opposite one is dark
        const k = Math.floor(h(i, j * 2 + n, s + 4) * 2.99), a = tri[k], b = tri[(k + 1) % 3], e = tri[(k + 2) % 3], mid = (u, v, f) => [u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f], f1 = 0.36 + q * 0.3; let g0 = mid(a, b, f1), g1 = mid(a, e, f1); c.fillStyle = rgbaOf(q > 0.5 ? qMix(col, '#dcefff', 0.4) : hexOf(t.deep), q > 0.5 ? 0.42 : 0.4); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(g0[0], g0[1]); c.quadraticCurveTo((g0[0] + g1[0]) / 2 + (cx - a[0]) * 0.24, (g0[1] + g1[1]) / 2 + (cy - a[1]) * 0.24, g1[0], g1[1]); c.closePath(); c.fill();
        for (let m = 0; m < 5; m++) { const f = 0.24 + m * 0.15; if (h(i + m, j + n, s + 5) < 0.34) continue; g0 = mid(a, b, f); g1 = mid(a, e, f); const w = [0.12, 0.88].map(v => mid(g0, g1, v)), v = [(g0[0] + g1[0]) / 2 + (cx - a[0]) * 0.22, (g0[1] + g1[1]) / 2 + (cy - a[1]) * 0.22]; (q > 0.5 ? AR : AR2).push([w[0][0], w[0][1], v[0], v[1], w[1][0], w[1][1]]); }
        K.push([p0[0], p0[1], p1[0], p1[1]]); if (n) K.push([p0[0], p0[1], p2[0], p2[1]]); if (q > 0.45) HI.push([p0[0] + (cx - p0[0]) * 0.08, p0[1] + (cy - p0[1]) * 0.08, p1[0] + (cx - p1[0]) * 0.08, p1[1] + (cy - p1[1]) * 0.08]);
      }
    }
    yield; Quill.lines(c, AR, 0.9, 'rgba(206,232,246,0.4)', { smooth: true, wob: 0.2, seed: 4 }); Quill.lines(c, AR2, 0.9, rgbaOf(hexOf(ink), 0.42), { smooth: true, wob: 0.2, seed: 4 }); Quill.lines(c, HI, 1.5, 'rgba(214,238,250,0.55)', { wob: 0.3, seed: 6 }); Quill.lines(c, K, 1.2, rgbaOf(hexOf(ink), 0.8), { wob: 0.4, seed: 5, a: 0.06, b: 0.08 }); yield;
  },

  /* ---------- what lies in it ---------- */
  // cracks in rock that lies against lava: dark lips, the glow inside. Weaker with every hand's breadth
  embers(c, at, X, Y, S) {
    const g = 92, L = [], dark = []; for (let j = Math.floor(Y / g) - 2; j <= (Y + S) / g + 2; j++) for (let i = Math.floor(X / g) - 2; i <= (X + S) / g + 2; i++) {
      const h = hash(i * 7 + 1, j * 5 + 9), x = (i + (h % 100) / 100) * g, y = (j + ((h >>> 7) % 100) / 100) * g, k = this.hot(x, y); if (k < 0.12 || (h >>> 14) % 100 > k * 70) continue; const R = Brush.rng(h & 0xffff), q = [x, y]; let a = 1.57 + R(-0.9, 0.9), px = x, py = y; for (let n = 0; n < 5; n++) { a += R(-0.9, 0.9); px += Math.cos(a) * R(9, 20); py += Math.sin(a) * R(9, 20); q.push(px, py); if (n === 2) { const b = a + (R() < 0.5 ? 1 : -1) * R(0.6, 1.1); L.push([[px, py, px + Math.cos(b) * 15, py + Math.sin(b) * 15, px + Math.cos(b + 0.4) * 26, py + Math.sin(b + 0.4) * 26], k * 0.7]); } } L.push([q, k]);
    }
    if (!L.length) return; const f = (w, col, lo, hi, o) => { const M = L.filter(q => q[1] >= lo && q[1] < hi).map(q => q[0]); if (M.length) Quill.lines(c, M, w, col, Object.assign({ wob: 0.7, seed: 3, a: 0.2, b: 0.6 }, o)); };
    f(15, 'rgba(190,66,30,0.16)', 0.3, 9); f(4.6, 'rgba(30,14,16,0.82)', 0, 9); f(2.3, 'rgba(150,50,34,0.85)', 0, 0.45); f(2.8, '#c9532a', 0.45, 9); f(1.4, '#f0a04a', 0.6, 9); f(0.8, '#ffe2a0', 0.82, 9);
  },
  // old things in the rock, one here and there, never cut by the edge: bones of the dragons before him, eggs, shells, ore
  lying(c, L, X, Y, S) {
    const g = 300, all = L.lines, near = (x, y) => { const q = []; for (const l of all) for (const s of l.e) if (Math.abs(s.x0 - x) < 230 && Math.abs(s.y0 - y) < 230) q.push(s); return this.dist(q, x, y); };
    for (let j = Math.floor((Y - 160) / g); j <= (Y + S + 160) / g; j++) for (let i = Math.floor((X - 160) / g); i <= (X + S + 160) / g; i++) {
      const h = hash(i * 5 + 3, j * 11 + 7), x = (i + (h % 100) / 100) * g, y = (j + ((h >>> 7) % 100) / 100) * g, q = this.place(x); if (q.k === 'earth' || (h >>> 14) % 10 > 6 || x < X - 150 || x > X + S + 150 || y < Y - 150 || y > Y + S + 150) continue; const d = near(x, y); if (d < 62 || d > 190 || this.place(x - 80) !== q || this.place(x + 80) !== q) continue;
      const R = Brush.rng(h & 0xffff), t = q.t; c.save(); c.translate(x, y); if (q.k === 'glass') this.geode(c, R, t, 1); else { const k = (h >>> 18) % 6; if (k === 0) { c.rotate(R(-0.5, 0.5)); this.skull(c, t); } else if (k === 1) { c.rotate(R(-0.3, 0.3)); this.ribs(c, t, R); } else if (k === 2) this.eggs(c, t, R); else if (k === 3) this.shell(c, t, R); else if (k === 4) this.geode(c, R, t, 0); else this.ore(c, t, R); } c.restore();
    }
  },
  // the hollow a thing lies in: the rock round it is chipped away and darker
  bed(c, t, w, h, R) { const q = [], n = 13; for (let i = 0; i < n; i++) { const a = i / n * 6.283, k = R(0.84, 1.12); q.push([Math.cos(a) * w * k, Math.sin(a) * h * k]); } const P = Quill.path(g => { q.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); }); Quill.fill(c, P, hexOf(qMix(t.deep, t.col2, 0.45))); c.save(); P.on(c); c.clip(); c.translate(-3, 5); Quill.fill(c, P, rgbaOf(hexOf(t.col2), 0.7)); c.restore(); Quill.shade(c, P, hexOf(QLand.ink(t)), { gap: 4, a: 0.5, k: 0.5 }); Quill.ink(c, P, 1.5, hexOf(QLand.ink(t)), { seed: 5, wob: 0.6 }); const L = []; for (let i = 0; i < n; i += 2) L.push([q[i][0], q[i][1], q[i][0] * 1.13, q[i][1] * 1.2]); Quill.lines(c, L, 1, rgbaOf(hexOf(QLand.ink(t)), 0.7), { wob: 0.4 }); },
  boneCol(t) { return [qMix('#dccfae', t.col, 0.14), qMix('#a8926c', t.deep, 0.16), hexOf(QLand.ink(t))]; },
  skull(c, t) {
    const [a, b, ink] = this.boneCol(t); this.bed(c, t, 66, 40, Brush.rng(4)); c.scale(0.96, 0.96); const horn = Quill.path(g => { g.moveTo(-24, -14); g.quadraticCurveTo(-44, -18, -56, -32); g.quadraticCurveTo(-46, -8, -28, -2); g.closePath(); }), head = Quill.path(g => { g.moveTo(-34, 6); g.quadraticCurveTo(-36, -18, -12, -23); g.quadraticCurveTo(2, -25, 10, -15); g.quadraticCurveTo(26, -13, 44, -9); g.quadraticCurveTo(52, -5, 49, 4); g.lineTo(18, 6); g.quadraticCurveTo(2, 9, -8, 7); g.quadraticCurveTo(-18, 12, -34, 6); g.closePath(); }), jaw = Quill.path(g => { g.moveTo(-26, 12); g.quadraticCurveTo(-10, 16, 8, 14); g.lineTo(42, 11); g.quadraticCurveTo(44, 18, 34, 21); g.quadraticCurveTo(4, 27, -18, 23); g.quadraticCurveTo(-28, 20, -26, 12); g.closePath(); });
    for (const P of [horn, jaw, head]) { Quill.fill(c, P, a); Quill.shade(c, P, b, { gap: 2.6, a: 0.8, k: 0.72 }); Quill.ink(c, P, 1.7, ink, { seed: 7, wob: 0.4 }); } c.fillStyle = ink; for (const [x, y, w, h, r] of [[-6, -7, 8, 6.4, 0.3], [35, -5, 4.4, 2, 0.2], [-24, 0, 5, 3, 1]]) { c.beginPath(); c.ellipse(x, y, w, h, r, 0, 6.3); c.fill(); }
    const T2 = []; for (let i = 0; i < 8; i++) { const x = 6 + i * 5.2; T2.push([x, 5, x + 1.6, 11.4 - i % 3, x + 3.4, 5]); T2.push([x + 1, 14, x + 2.6, 9, x + 4, 14]); } c.fillStyle = a; for (const q of T2) { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.lineTo(q[4], q[5]); c.fill(); } Quill.lines(c, T2, 0.9, ink, { wob: 0.1 }); Quill.lines(c, [[-14, -22, -18, -12, -12, -6], [10, -14, 6, -4, 12, 2], [20, -11, 24, -6], [-32, -4, -26, -8]], 0.9, ink, { smooth: true, a: 0, b: 0.7 });
  },
  ribs(c, t, R) {
    const [a, b, ink] = this.boneCol(t); this.bed(c, t, 96, 46, Brush.rng(6)); const spine = u => [-82 + u * 164, -20 - 12 * Math.sin(u * 3.14)], part = (q, w) => { Quill.line(c, q, w + 2.4, ink, { a: 0.1, b: 0.4, seed: 2, wob: 0.3 }); Quill.line(c, q, w, a, { a: 0.1, b: 0.4, seed: 2, wob: 0.3 }); }; for (let i = 0; i < 9; i++) { const [x, y] = spine(0.14 + i * 0.085), l = 52 - Math.abs(i - 3.4) * 5; if (i === 6 && R() < 0.6) { part([x, y + 24, x + 12, y + 36, x + 22, y + 40], 4); continue; } part(Quill.curve([x, y, x + 13, y + l * 0.4, x + 11, y + l * 0.8, x - 1, y + l]), 5.4 - i * 0.25); Quill.lines(c, [Quill.curve([x - 1.6, y + 4, x + 10, y + l * 0.42, x + 8.4, y + l * 0.78])], 0.8, b, {}); }
    for (let i = 0; i < 15; i++) { const [x, y] = spine(i / 14), s = 7 - Math.abs(i - 6) * 0.35, P = Quill.path(g => { g.moveTo(x - s * 0.7, y + s * 0.6); g.lineTo(x - s * 0.8, y - s * 0.3); g.lineTo(x - s * 0.2, y - s * 1.5); g.lineTo(x + s * 0.5, y - s * 0.4); g.lineTo(x + s * 0.7, y + s * 0.6); g.closePath(); }); Quill.fill(c, P, a); c.fillStyle = rgbaOf(b, 0.6); c.fillRect(x - s * 0.7, y, s * 0.6, s * 0.6); Quill.ink(c, P, 1.2, ink, { seed: i, wob: 0.2 }); }
  },
  eggs(c, t, R) {
    const [, , ink] = this.boneCol(t); this.bed(c, t, 48, 32, Brush.rng(9)); const L = [], twig = '#8a6d4c'; for (let i = 0; i < 26; i++) { const x = R(-34, 34), y = 14 + R(-4, 8) - Math.abs(x) * 0.12; L.push([x - R(6, 14), y + R(-4, 4), x, y, x + R(6, 14), y + R(-4, 4)]); } Quill.lines(c, L, 2.8, ink, { wob: 0.5 }); Quill.lines(c, L, 1.5, twig, { wob: 0.5 });
    for (const [x, y, s, col, rot] of [[-17, 0, 14, '#a9785c', -0.22], [16, 1, 13, '#7f8f7c', 0.26], [0, -4, 16, '#c4a56f', 0.05]]) { c.save(); c.translate(x, y); c.rotate(rot); const P = Quill.path(g => { g.moveTo(0, -s * 1.3); g.bezierCurveTo(s * 0.75, -s * 1.2, s * 1.1, s * 0.8, 0, s); g.bezierCurveTo(-s * 1.1, s * 0.8, -s * 0.75, -s * 1.2, 0, -s * 1.3); g.closePath(); }); Quill.fill(c, P, hexOf(qMix(col, t.col, 0.2))); c.fillStyle = 'rgba(255,240,208,0.4)'; c.beginPath(); c.ellipse(s * 0.32, -s * 0.5, s * 0.24, s * 0.42, 0.4, 0, 6.3); c.fill(); const sp = []; for (let i = 0; i < 9; i++) { const u = R(-0.6, 0.6) * s, v = R(-0.8, 0.7) * s; sp.push([u - 1.6, v, u, v + 1.6, u + 1.6, v]); } Quill.lines(c, sp, 1.1, rgbaOf(ink, 0.7), { smooth: true }); Quill.shade(c, P, ink, { gap: 2.2, a: 0.5 }); Quill.ink(c, P, 1.5, ink, { seed: 3, wob: 0.2 }); if (x === 16) Quill.lines(c, [[-8, -4, -3, 0, 0, -5, 4, 0, 8, -5]], 1.4, ink, { wob: 0.1 }); c.restore(); }
  },
  shell(c, t, R) {
    const [a, b, ink] = this.boneCol(t), s = R(20, 34); this.bed(c, t, s * 1.4, s * 1.24, Brush.rng(12)); const r = v => s * Math.pow(0.8, v / 1.05), q = []; for (let v = 0; v < 15; v += 0.22) q.push(Math.cos(v) * r(v), Math.sin(v) * r(v) * 0.94); const P = Quill.path(g => g.ellipse(-s * 0.04, 0, s, s * 0.93, 0, 0, 6.3)); Quill.fill(c, P, hexOf(qMix(a, '#b98a5a', 0.3))); Quill.shade(c, P, b, { gap: 2.4, a: 0.8 }); const L = []; for (let v = 0; v < 13; v += 0.24) { const r0 = r(v), r1 = r(v + 6.283); L.push([Math.cos(v) * r0 * 0.98, Math.sin(v) * r0 * 0.92, Math.cos(v + 0.1) * (r0 + r1) / 2, Math.sin(v + 0.1) * (r0 + r1) / 2 * 0.93, Math.cos(v + 0.05) * r1 * 1.04, Math.sin(v + 0.05) * r1 * 0.98]); } Quill.lines(c, L, 1, rgbaOf(ink, 0.75), { smooth: true }); Quill.line(c, q, 2, ink, { a: 0, b: 0.2, wob: 0.2 }); Quill.ink(c, P, 1.8, ink, { seed: 4, wob: 0.4 });
  },
  geode(c, R, t, big) { const s = big ? R(34, 54) : R(26, 40); this.bed(c, t, s * 1.25, s * 0.86, Brush.rng(15)); const cols = big ? ['#8fc4d8', '#a596cc', '#8fd0bd'] : ['#b48fb8', '#d0a56a', '#8fb0ae'], col = R.pick(cols); for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.27 + R(-0.1, 0.1); VDL.crystal(c, Math.sin(a) * s * 0.75, s * 0.5 - Math.abs(i - 4) * 2, s * R(0.5, 1.02), a * 0.9, col, i); } },
  ore(c, t, R) { const ink = hexOf(QLand.ink(t)), L = [], q = [-86, R(-14, 14)]; for (let x = -86; x < 80;) { x += R(14, 28); q.push(x, R(-15, 15)); } Quill.line(c, q, 9, rgbaOf(hexOf(t.deep), 0.7), { wob: 1.4, a: 0.3, b: 0.4 }); Quill.line(c, q, 5, hexOf(qMix('#b98a3c', t.col, 0.24)), { wob: 1.2, a: 0.3, b: 0.4 }); for (let i = 0; i < q.length - 2; i += 2) for (let k = 0; k < 2; k++) { const x = q[i] + R(0, 16), y = q[i + 1] + R(-6, 6), s = R(3, 7); L.push([x, y, s]); } for (const [x, y, s] of L) { const P = Quill.path(g => { g.moveTo(x - s, y); g.lineTo(x - s * 0.3, y - s * 0.8); g.lineTo(x + s * 0.8, y - s * 0.5); g.lineTo(x + s, y + s * 0.4); g.lineTo(x, y + s * 0.8); g.closePath(); }); Quill.fill(c, P, '#c99a45'); c.fillStyle = '#f0d592'; c.beginPath(); c.moveTo(x - s * 0.3, y - s * 0.8); c.lineTo(x + s * 0.8, y - s * 0.5); c.lineTo(x + s * 0.1, y); c.fill(); Quill.ink(c, P, 1.1, ink, { seed: 2, wob: 0.2 }); } },
  // a crystal: three faces and a point. Origin: the middle of its foot, s = how long, a = its lean
  crystal(c, x, y, s, a, col, seed = 1) {
    const w = s * 0.2, k = 0.7 + (hash(seed, 7) % 20) / 100; c.save(); c.translate(x, y); c.rotate(a); const P = Quill.path(g => { g.moveTo(-w, 0); g.lineTo(-w * 1.05, -s * k); g.lineTo(-w * 0.1, -s); g.lineTo(w, -s * (k + 0.05)); g.lineTo(w * 0.95, 0); g.closePath(); }), ink = Quill.inkOf(col); Quill.fill(c, P, hexOf(col)); c.fillStyle = hexOf(qMix(col, '#1c2440', 0.42)); c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w * 1.05, -s * k); c.lineTo(-w * 0.1, -s); c.lineTo(-w * 0.34, -s * k * 0.96); c.lineTo(-w * 0.3, 0); c.fill(); c.fillStyle = hexOf(qMix(col, '#fff8e6', 0.55)); c.beginPath(); c.moveTo(w * 0.95, 0); c.lineTo(w, -s * (k + 0.05)); c.lineTo(-w * 0.1, -s); c.lineTo(w * 0.42, -s * k * 0.94); c.lineTo(w * 0.46, 0); c.fill();
    Quill.lines(c, [[-w * 0.3, 0, -w * 0.34, -s * k * 0.96, -w * 0.1, -s], [w * 0.46, 0, w * 0.42, -s * k * 0.94, -w * 0.1, -s], [-w * 1.05, -s * k, -w * 0.34, -s * k * 0.96, w * 0.42, -s * k * 0.94, w, -s * (k + 0.05)]], Math.max(0.7, s * 0.014), rgbaOf(hexOf(ink), 0.75), { wob: 0.2, seed }); const L = []; for (let i = 0; i < 5; i++) L.push([-w * 0.95, -s * (0.1 + i * 0.12), -w * 0.4, -s * (0.16 + i * 0.12)]); Quill.lines(c, L, 0.8, rgbaOf(hexOf(ink), 0.5), {}); Quill.lines(c, [[w * 0.1, -s * 0.2, w * 0.08, -s * 0.6]], Math.max(1, s * 0.03), 'rgba(255,255,246,0.6)', { a: 0.4, b: 0.5 }); Quill.ink(c, P, clamp(s * 0.035, 1.1, 2.4), hexOf(ink), { seed, wob: 0.3 }); c.restore();
  },
  // a drip of stone, hanging (its foot at 0, 0; it grows to -y, and is turned round where it hangs)
  drip(c, z, R, t) {
    const w = z * R(0.15, 0.22), ink = hexOf(QLand.ink(t)), P = Quill.path(g => { g.moveTo(-w * 1.7, 6); g.quadraticCurveTo(-w * 0.9, -z * 0.12, -w * 0.72, -z * 0.36); g.lineTo(-w * 0.8, -z * 0.42); g.quadraticCurveTo(-w * 0.4, -z * 0.7, 0, -z); g.quadraticCurveTo(w * 0.5, -z * 0.66, w * 0.62, -z * 0.46); g.lineTo(w * 0.8, -z * 0.38); g.quadraticCurveTo(w, -z * 0.1, w * 1.8, 6); g.closePath(); }); Quill.fill(c, P, hexOf(t.col)); c.save(); P.on(c); c.clip(); c.fillStyle = rgbaOf(hexOf(t.deep), 0.45); c.fillRect(0, -z, w * 3, z + 8); c.fillStyle = rgbaOf(qMix(t.stone, '#fff0d4', 0.35), 0.6); c.beginPath(); c.moveTo(-w * 1.6, 8); c.quadraticCurveTo(-w * 0.6, -z * 0.3, 0, -z); c.quadraticCurveTo(-w * 0.34, -z * 0.3, -w * 0.5, 8); c.fill(); c.restore();
    const L = []; for (let i = 1; i < 6; i++) { const u = i / 6.4, k = w * (1.1 - u); L.push([-k, -z * u, 0, -z * u + 3, k, -z * u - 1]); } Quill.lines(c, L, 0.9, rgbaOf(ink, 0.55), { smooth: true, wob: 0.3 }); const H1 = []; for (let i = 0; i < 9; i++) { const u = 0.04 + i * 0.09; H1.push([w * (1.2 - u) * 0.9, -z * u, w * 0.2, -z * u - 5]); } Quill.lines(c, H1, 0.8, rgbaOf(ink, 0.5), {}); Quill.ink(c, P, 1.6, ink, { seed: Math.round(z), wob: 0.4 });
  },
};
