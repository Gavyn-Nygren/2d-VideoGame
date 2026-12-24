/* Pip & Bo - World 5: land with any outline, drawn by hand (Dec 2026). For 5-3 Ice Slide and 5-4 Rising Lava.

   js/crag.js finds the outlines, this file keeps the pictures: pieces of 480 px, painted by the painters in the background
   (js/painters.js) and by the page where there are none.

     const land = InkLand.make({
       id: 'ice-land0',                 a name for its pictures, one per level and place
       shape: InkLand.of(crag)          or InkLand.loops([[[x, y], ...], ...]), closed, the land to the right of the way round
       flat: '#334455'                  what shows while a piece is still being painted (or a function of x, y)
       busy: (X, Y, S) => true          there is something to paint in the piece at X, Y though no land is near it
       reach: 60                        how far things stick out of the outline, px
       x0, x1, y0, y1                   paint nothing beyond these
       next: () => [[shape, x0, x1]]    land that carries on from this one: its edges between x0 and x1 count for how dark
                                        it is inside, so there is no line where one picture ends and the other begins
       own: [x0, x1]                    only its edges in here count for that (where it reaches in under its neighbour)
       paint(c, P)                      paint a piece: P = { X, Y, W, shape, runs, next } (runs: its edges near by; next: all edges that count inside)
     })
     land.draw()                        in the draw hook, level coordinates

   For paint(): body() lays the shape down and lets the next strokes fall only on it; dark(), rim(), hatch() work on it;
   over() ends that; contour() is the pen round the land; snow() lies on it. Everything they do is placed by where it lies
   in the level (InkLand.h, Quill.n1), never by the piece, so pieces join. */
'use strict';

const InkLand = {
  CH: 480, max: 26, map: new Map(), bare: new Set(), was: '', k: 1,
  h: (i, j) => ((hash(i * 7 + 3, j * 13 + 5) >>> 0) % 9973) / 9973,
  T: v => Quill.tone(v),

  /* ----- outlines ----- */
  of(land) { return { path: land.path(), runs: land.lines.map(l => l.e) }; },
  loops(list) {
    const path = new Path2D(), runs = []; for (const l of list) { const e = []; l.forEach((p, i) => { i ? path.lineTo(p[0], p[1]) : path.moveTo(p[0], p[1]); const q = l[(i + 1) % l.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < 0.01) return; const tx = (q[0] - p[0]) / d, ty = (q[1] - p[1]) / d; e.push({ x0: p[0], y0: p[1], x1: q[0], y1: q[1], l: d, tx, ty, nx: ty, ny: -tx, k: p[2] }); }); path.closePath(); runs.push(e); } return { path, runs };
  },
  near(shape, X, Y, W, m) { // stretches of the outline within m px of a piece
    const out = []; for (const e of shape.runs) { let run = null; for (const s of e) { if (Math.max(s.x0, s.x1) > X - m && Math.min(s.x0, s.x1) < X + W + m && Math.max(s.y0, s.y1) > Y - m && Math.min(s.y0, s.y1) < Y + W + m) { if (run) run.push(s); else out.push(run = [s]); } else run = null; } } return out;
  },
  solid(shape, x, y) { const c = this._probe || (this._probe = document.createElement('canvas').getContext('2d')); return c.isPointInPath(shape.path, x, y); },

  /* ----- pieces ----- */
  make(o) { const L = Object.assign({ x0: -1e9, x1: 1e9, y0: -1e9, y1: 1e9, reach: 60, flat: '#46505c' }, o); L.draw = v => InkLand.draw(L, v); return L; },
  draw(L, view) {
    const sig = canvas.width + '|' + (G.level ? G.level.def.name : ''); if (this.was !== sig) { for (const p of this.map.values()) Pictures.free(p); this.map.clear(); this.bare.clear(); this.was = sig; this.k = Math.min(Pictures.finest, Math.max(1, Math.ceil(canvas.width / W * 1.1 * 8) / 8)); }
    const V = view || Cam.view(), S = this.CH, m = 6, a = Math.max(V.x - m, L.x0), b = Math.min(V.x + V.w + m, L.x1), t = Math.max(V.y - m, L.y0), e = Math.min(V.y + V.h + m, L.y1); if (a >= b || t >= e) return; const i0 = Math.floor(a / S), i1 = Math.floor(b / S), j0 = Math.floor(t / S), j1 = Math.floor(e / S);
    const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; let all = true;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const p = this.piece(L, i, j); if (p) ctx.drawImage(p, i * S - 1, j * S - 1, S + 2, S + 2); else if (p === undefined && !Quill.scouting) { all = false; const c = Quill.raw(ctx), x = Math.max(L.x0, i * S - 1), y = Math.max(L.y0, j * S - 1); c.save(); c.beginPath(); c.rect(x, y, Math.min(L.x1, i * S + S + 1) - x, Math.min(L.y1, j * S + S + 1) - y); c.clip(); c.fillStyle = typeof L.flat === 'function' ? L.flat(i * S + S / 2, j * S + S / 2) : L.flat; c.fill(L.shape.path); c.restore(); } }   // (its plain colour until it is painted)
    ctx.imageSmoothingEnabled = sm;
    // what comes next, in the direction the picture is moving: the painters do a few of them, the page one a frame
    const w = L._v || (L._v = { x: V.x, y: V.y, dx: 0, dy: 0 }); w.dx += (clamp(V.x - w.x, -40, 40) - w.dx) * 0.2; w.dy += (clamp(V.y - w.y, -40, 40) - w.dy) * 0.2; w.x = V.x; w.y = V.y; if (!all || Quill.scouting || !Painters.on && this.busy === Pictures.frame) return;
    const sx = w.dx < -0.3 ? -1 : 1, sy = w.dy < -0.3 ? -1 : 1, want = []; for (let d = 1; d <= (Painters.on ? 2 : 1); d++) { const i = sx > 0 ? i1 + d : i0 - d, j = sy > 0 ? j1 + d : j0 - d; if (Math.abs(w.dx) >= Math.abs(w.dy) || d === 1) for (let q = j0; q <= j1 + (sy > 0 ? 1 : 0); q++) want.push([i, q]); if (Math.abs(w.dy) > 0.3) for (let q = i0; q <= i1; q++) want.push([q, j]); }
    for (const [i, j] of want) { if ((i + 1) * S < L.x0 || i * S > L.x1 || (j + 1) * S < L.y0 || j * S > L.y1 || this.map.has(L.id + '|' + i + '|' + j)) continue; const had = this.map.size; this.piece(L, i, j, true); if (!Painters.on && this.map.size !== had) { this.busy = Pictures.frame; break; } }
  },
  // a picture, null: nothing there, undefined: not painted yet
  piece(L, i, j, later) {
    const id = L.id + '|' + i + '|' + j; let p = this.map.get(id); if (p) { p.frame = Pictures.frame; return p; } if (this.bare.has(id)) return null; const S = this.CH;
    if (!(L.busy && L.busy(i * S, j * S, S)) && !this.near(L.shape, i * S, j * S, S, L.reach).length && !this.solid(L.shape, (i + 0.5) * S, (j + 0.5) * S)) { this.bare.add(id); return null; }
    const k = this.k, far = !Quill._whole && Painters.ask('L|w5|' + id + '|' + k, () => this.paint(L, i, j, k), null, later); if (far === true || Quill.scouting) return undefined;
    p = far || this.paint(L, i, j, k); if (!Pictures.more(this.map.size, this.max)) { let old = null; for (const [q, v] of this.map) if (v.frame < Pictures.frame - 1 && (!old || v.frame < old[1].frame)) old = [q, v]; if (old) { this.map.delete(old[0]); Pictures.free(old[1]); } }
    p.frame = Pictures.frame; this.map.set(id, Pictures.still(p)); return p;
  },
  paint(L, i, j, k) {
    const S = this.CH + 2, X = i * this.CH - 1, Y = j * this.CH - 1, cv = document.createElement('canvas'); cv.width = cv.height = Math.round(S * k); const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, -X * k, -Y * k); c.lineCap = 'round'; c.lineJoin = 'round';
    const pure = Quill.pure; Quill.pure = true; try { const next = [], cut = (R, a, b) => R.map(r => r.filter(s => (s.x0 + s.x1) / 2 > a && (s.x0 + s.x1) / 2 < b)), runs = this.near(L.shape, X, Y, S, 150); for (const [shape, a, b] of L.next ? L.next() : []) next.push(...cut(this.near(shape, X, Y, S, 150), a, b)); next.push(...(L.own ? cut(runs, L.own[0], L.own[1]) : runs)); L.paint(c, { X, Y, W: S, k, shape: L.shape, runs, next }); } finally { Quill.pure = pure; }
    c.setTransform(k, 0, 0, k, -X * k, -Y * k); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; if (L.x0 > X) c.clearRect(X, Y, L.x0 - X, S); if (L.x1 < X + S) c.clearRect(L.x1, Y, X + S - L.x1, S); if (L.y0 > Y) c.clearRect(X, Y, S, L.y0 - Y); if (L.y1 < Y + S) c.clearRect(X, L.y1, S, Y + S - L.y1); return cv;
  },

  /* ----- painting ----- */
  body(c, P, col) { c.fillStyle = col; c.fill(P.shape.path); c.globalCompositeOperation = 'source-atop'; },
  over(c) { c.globalCompositeOperation = 'source-over'; },
  stroke(c, runs, w, col, keep) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (const r of runs) { let on = false; for (const s of r) { if (keep && !keep(s)) { on = false; continue; } if (!on) c.moveTo(s.x0, s.y0); on = true; c.lineTo(s.x1, s.y1); } } c.stroke(); },
  // the inside gets darker away from the edge. cols: its colour at the left and at the right end of the piece
  dark(c, P, cols, a = 0.86, wide = 1, runs = P.next) {
    const d = 5, m = Math.ceil((P.W + 80) / d), cv = document.createElement('canvas'); cv.width = cv.height = m; const e = cv.getContext('2d'); e.setTransform(1 / d, 0, 0, 1 / d, -(P.X - 40) / d, -(P.Y - 40) / d); const g = e.createLinearGradient(P.X, 0, P.X + P.W, 0); g.addColorStop(0, Brush.a(cols[0], a)); g.addColorStop(1, Brush.a(cols[1], a)); e.fillStyle = g; e.fillRect(P.X - 40, P.Y - 40, P.W + 80, P.W + 80); e.globalCompositeOperation = 'destination-out'; e.lineCap = e.lineJoin = 'round';
    for (const [w, al] of [[290, 0.14], [240, 0.18], [195, 0.2], [150, 0.24], [110, 0.3], [74, 0.4], [44, 0.5], [20, 0.5]]) this.stroke(e, runs, w * wide, `rgba(0,0,0,${al})`); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(cv, P.X - 40, P.Y - 40, m * d, m * d);
  },
  lit: s => s.nx * 0.53 - s.ny * 0.85,
  // light on the edges that face it, shade on the others
  rim(c, P, lite, dark, k = 1) { for (const [w, a] of [[22, 0.1], [11, 0.16], [5, 0.36]]) { this.stroke(c, P.runs, w, Brush.a(lite, a * k), s => this.lit(s) > 0.1); this.stroke(c, P.runs, w * 1.5, Brush.a(dark, a * 0.9 * k), s => this.lit(s) <= 0.1); } },
  // pen strokes that lead from a shaded edge into the land
  hatch(c, P, ink, a = 0.55, len = 13) {
    const L = []; for (const r of P.runs) for (const s of r) { if (this.lit(s) > -0.05) continue; for (let u = 1.5; u < s.l; u += 3.7) { const x = s.x0 + s.tx * u, y = s.y0 + s.ty * u, q = this.h(Math.round(x * 1.7), Math.round(y * 1.3)); if (q > 0.8) continue; const l = len * (0.35 + q), k = 0.5; L.push([x, y, x - (s.nx + s.tx * k) * l * 0.5 + (q - 0.4), y - (s.ny + s.ty * k) * l * 0.5, x - (s.nx + s.tx * k) * l, y - (s.ny + s.ty * k) * l]); } } Quill.lines(c, L, 0.95, Brush.a(ink, a), { wob: 0.2, seed: 4, a: 0, b: 0.75 });
  },
  // the pen goes round the land, heavier on the shaded side
  contour(c, P, col, w = 2, keep) {
    const n = Quill.n1; c.fillStyle = typeof col === 'string' ? col : col[0]; if (typeof col !== 'string') { const g = c.createLinearGradient(P.X, 0, P.X + P.W, 0); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.fillStyle = g; } c.beginPath();
    const flush = q => { if (q.length < 2) return; const A = [], B = []; q.forEach((p, i) => { const s = q[Math.min(i, q.length - 2)], z = i ? q[i - 1] : s, nx = (s[2] + z[2]) / 2, ny = (s[3] + z[3]) / 2, h = w * (0.6 + 0.34 * n(31, (p[0] + p[1] * 1.7) * 0.034) + 0.5 * clamp(-(nx * 0.53 - ny * 0.85), -0.3, 0.8)) * 0.5, d = 0.7 * n(77, (p[0] * 1.3 - p[1]) * 0.05); A.push([p[0] + nx * (d + h), p[1] + ny * (d + h)]); B.push([p[0] + nx * (d - h), p[1] + ny * (d - h)]); }); A.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); for (let i = B.length - 1; i >= 0; i--) c.lineTo(B[i][0], B[i][1]); c.closePath(); };
    for (const r of P.runs) { let q = []; for (const s of r) { if (keep && !keep(s)) { flush(q); q = []; continue; } if (!q.length) q.push([s.x0, s.y0, s.nx, s.ny]); else { const l = q[q.length - 1]; l[2] = s.nx; l[3] = s.ny; } q.push([s.x1, s.y1, s.nx, s.ny]); } flush(q); } c.fill();
  },
  // stretches of the outline one can stand on: [[x, y], ...] each, left to right
  tops(P, steep = 0.5) { const out = []; for (const r of P.runs) { let q = null; for (const s of r) { if (-s.ny > steep) { if (!q) out.push(q = [[s.x0, s.y0]]); q.push([s.x1, s.y1]); } else q = null; } } return out; },
  // snow on land: a thick quilt with lobes that hang over, blue in its shade, ink under it. pts: [[x, y], ...] left to right
  // o: { d: how thick, open: [left, right]: it goes on beyond that end, thin: how long it takes to thin out at an end (14 px), white, mid, shade, ink }
  snow(c, pts, o = {}) {
    const d = o.d || 13, n = Quill.n1, x0 = pts[0][0], x1 = pts[pts.length - 1][0], sd = o.seed || 3, white = o.white || '#f7f5ee', mid = o.mid || '#d5e1e8', shade = o.shade || '#93aec4', ink = o.ink || '#2b3a4a', V = Quill.sight(c); if (x1 - x0 < 4) return;
    const Y = x => { let i = 0, j = pts.length - 1; while (j - i > 1) { const m = (i + j) >> 1; if (pts[m][0] <= x) i = m; else j = m; } const a = pts[i], b = pts[j]; return a[1] + (b[1] - a[1]) * clamp((x - a[0]) / Math.max(0.01, b[0] - a[0]), 0, 1); };
    const thin = o.thin || 14, end = x => Math.min(o.open && o.open[0] ? 1 : clamp((x - x0) / thin, 0, 1), o.open && o.open[1] ? 1 : clamp((x1 - x) / thin, 0, 1)), low = x => { const e = end(x), w = Math.abs(Math.sin(x * 0.052 + 1.3 * n(sd, x * 0.021))); return d * (0.34 + 0.4 * w + 0.32 * (n(sd + 4, x * 0.045) * 0.5 + 0.5)) * Math.sqrt(e * (2 - e)); };
    const a = Math.max(x0, V[0] - 30), b = Math.min(x1, V[2] + 30); if (b <= a) return; const xs = [a]; for (let x = Math.ceil((a + 0.5) / 5) * 5; x < b - 0.5; x += 5) xs.push(x); xs.push(b);
    const band = (f0, f1) => { c.beginPath(); xs.forEach((x, i) => (i ? c.lineTo(x, Y(x) + f0(x)) : c.moveTo(x, Y(x) + f0(x)))); for (let i = xs.length - 1; i >= 0; i--) c.lineTo(xs[i], Y(xs[i]) + f1(xs[i])); c.closePath(); c.fill(); }, up = x => -1.4 * end(x);
    c.fillStyle = Brush.a(ink, 0.24); band(up, x => low(x) + 5 * end(x)); c.fillStyle = shade; band(up, low); c.fillStyle = mid; band(up, x => low(x) * 0.8 - 1); c.fillStyle = white; band(up, x => low(x) * 0.5 - 0.4 + n(sd + 9, x * 0.09) * 1.2);
    const E = [], F = [], H = [], D = []; for (let i = Math.floor(a / 34) - 1; i * 34 < b + 34; i++) { const q = []; for (let x = i * 34; x <= i * 34 + 36; x += 4) if (x >= a - 1 && x <= b + 1) q.push(x, Y(x) + low(x)); if (q.length > 3) E.push(q); const u = this.h(i, sd + 40), x = i * 34 + u * 26; if (x > x0 + 8 && x < x1 - 14) { F.push([x, Y(x) + low(x) * 0.55, x + 5, Y(x + 5) + low(x + 5) * 0.62, x + 11, Y(x + 11) + low(x + 11) * 0.5]); for (let k = 0; k < 4; k++) { const z = x + k * 3.4; H.push([z, Y(z) + low(z) - 1, z + 2.4, Y(z) + low(z) * 0.62]); } for (let k = 0; k < 3; k++) D.push([x + k * 7 * u, Y(x + k * 7 * u) + 2 + 4 * this.h(i, k), 0.5 + 0.5 * u]); } }
    Quill.lines(c, H, 0.75, Brush.a(ink, 0.45), { wob: 0.1, seed: 3 }); Quill.lines(c, F, 0.9, Brush.a(ink, 0.42), { smooth: true, wob: 0.2, seed: 5, a: 0.4, b: 0.5 }); Quill.lines(c, E, 1.5, Brush.a(ink, 0.85), { wob: 0.25, seed: 8, a: 0.03, b: 0.03 }); c.fillStyle = Brush.a(ink, 0.35); c.beginPath(); for (const [x, y, r] of D) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.3); } c.fill();
  },
};
Pictures.stores.push(() => { let n = 0; for (const p of InkLand.map.values()) n += p.width * p.height; return n; });
KEPT.push(() => { for (const p of InkLand.map.values()) Pictures.free(p); InkLand.map.clear(); });
