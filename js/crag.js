/* Pip & Bo - Crag: free-form land. Hills, sea beds, cliffs, caves and rocks with any outline, instead of tiles (Dec 2026).

   For levels that own their tick (def.ownStep) and need round, natural ground: an outline of a few points becomes a smooth
   edge you can bump into, and a painted mass (stones, layers, dark inside, a lit rim, sand or moss or grass on what faces
   up, things growing on it). Painted once in pieces of 480 px and kept, like js/terrain.js. Make it when the level opens
   (a getter that keeps it), not while the scripts load.

     const land = Crag.make({
       key: 'reef1',                    a name for its pictures (one per level or room)
       floor: [[x, y], ...]             left to right: solid below it          (or floors: [ ... ] for several)
       roof: [[x, y], ...]              left to right: solid above it          (or roofs)
       rocks: [[[x, y], ...], ...]      closed lumps, any direction
       wob: 7,                          how uneven the edge is, px             step: 16  px between edge points
       sides: 0,                        how rough the walls below a floor's two ends are, px (holes between two floors)
       soft: 11                         the edge of the dark inside melts away over about this many px (default: a harder step)
       zoom: 1.2                        how sharp to paint it (default: the level's cam.zoom). Set it when a level changes its zoom as it goes
       dark: 0.93                       how dark it is deep inside, 0..1
       under(c, X, Y, S)                paint what lies deep in the rock (layers, bones, an old mine) for the piece at X, Y, S px wide
       pal(x, y)                        its colours there: { col, deep, stone, rim, top, top2, cover: 9 } (top: '' = bare)
       grow: [{ every: 60, up: 0.5, from: 0, to: 9e9, y0, y1, box: 60, paint(c, s, R), s: [20, 40] }]
                                        things growing on it, one about every `every` px of edge that faces up by at least
                                        `up` (-1 = ceilings only: up: -0.5). paint at 0, 0, growing towards negative y
                                        box = how far it reaches from there: px, or up to 4 = times its size (default 1.3). Keep it
                                        tight: every piece of rock within reach paints the thing
                                        side: true = on steep walls instead (up is not used); stand: true = upright, not turned with the rock
     })
     land.draw({ view })                in the draw hook (level coordinates). view: { x, y, w, h } if the level has a camera of its own
     land.hit(x, y, r)                  a ball there: null, or { nx, ny, d } the way out and how far
     land.push(o, r)                    move o = { x, y } out of the rock; returns the last contact (nx, ny) or null
     land.y(x)                          the first floor's height at x        land.top(x)  the first roof's
     land.edge                          every edge point { x, y, nx, ny } (for placing things) */
'use strict';

const Crag = {
  // is a piece being painted ahead? Then it goes one step on, once a frame, whichever land it belongs to
  busy() { const J = Crag.job; if (!J) return false; if (Crag.cache.get(J.id) !== J.q) { Crag.job = null; return false; } if (J.at !== Pictures.frame) { J.at = Pictures.frame; J.land.step(J, performance.now() + J.ms); } return true; },
  CH: 480, max: 26, cache: new Map(), job: null,
  smooth(P, step, wob, R, closed) {
    const out = [], n = P.length, at = i => (closed ? P[(i + n) % n] : P[clamp(i, 0, n - 1)]);
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), len = Math.hypot(c[0] - b[0], c[1] - b[1]), m = Math.max(1, Math.round(len / step));
      // tangents no longer than the span, so sharp outlines don't loop over themselves
      const k = Math.min(1, len / (Math.hypot(c[0] - a[0], c[1] - a[1]) + 1)) * 0.5, q = Math.min(1, len / (Math.hypot(d[0] - b[0], d[1] - b[1]) + 1)) * 0.5;
      for (let j = 0; j < m; j++) { const u = j / m, u2 = u * u, u3 = u2 * u, h1 = 2 * u3 - 3 * u2 + 1, h2 = u3 - 2 * u2 + u, h3 = -2 * u3 + 3 * u2, h4 = u3 - u2; out.push([0, 1].map(e => h1 * b[e] + h2 * (c[e] - a[e]) * k * 2 + h3 * c[e] + h4 * (d[e] - b[e]) * q * 2)); }
    }
    if (!closed) out.push(P[n - 1].slice());
    if (wob) { const f = [R(0, 9), R(0, 9), R(0, 9)]; let s = 0; for (let i = 0; i < out.length; i++) { const p = out[i], a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = wob * (0.55 * Math.sin(s * 0.021 + f[0]) + 0.35 * Math.sin(s * 0.052 + f[1]) + 0.3 * Math.sin(s * 0.13 + f[2])); s += step; p[2] = (b[1] - a[1]) / l * w; p[3] = -(b[0] - a[0]) / l * w; } for (const p of out) { p[0] += p[2]; p[1] += p[3]; p.length = 2; } }
    return out;
  },
  make(o) {
    const R = Brush.rng(o.seed || 5), step = o.step || 16, wob = o.wob === undefined ? 6 : o.wob, L = Object.assign(Object.create(CragLand), { o, key: o.key, lines: [], segs: [], bins: new Map(), edge: [], grown: null });
    const far = 1400, sides = (a, b, ya, yb, far) => { const j = o.sides, t = []; if (!j) return [[b, far], [a, far]]; const k = Math.sign(far - ya), n = 14, hgt = 34; for (let i = 1; i <= n; i++) t.push([b - R(0, 1) * j * Math.min(1, i / 2), yb + k * i * hgt]); t.push([b - j, far], [a + j, far]); for (let i = n; i >= 1; i--) t.push([a + R(0, 1) * j * Math.min(1, i / 2), ya + k * i * hgt]); return t; };
    for (const f of o.floors || (o.floor ? [o.floor] : [])) { const p = this.smooth(f, step, wob, R); (L.floor = L.floor || p); const low = Math.max(...p.map(v => v[1])) + far; L.lines.push({ p, tail: sides(p[0][0], p[p.length - 1][0], p[0][1], p[p.length - 1][1], low) }); }
    for (const f of o.roofs || (o.roof ? [o.roof] : [])) { const p = this.smooth(f.slice().reverse(), step, wob, R); (L.roof = L.roof || p.slice().reverse()); const high = Math.min(...p.map(v => v[1])) - far; L.lines.push({ p, tail: [[p[p.length - 1][0], high], [p[0][0], high]] }); }
    for (const q of o.rocks || []) { let a = 0; q.forEach((p, i) => { const b = q[(i + 1) % q.length]; a += p[0] * b[1] - b[0] * p[1]; }); const p = this.smooth(a < 0 ? q.slice().reverse() : q, step, wob * 0.7, R, true); L.lines.push({ p, closed: true, tail: [] }); }
    for (const l of L.lines) {
      const p = l.p, n = p.length; l.e = [];
      for (let i = 0; i < (l.closed ? n : n - 1); i++) {
        const a = p[i], b = p[(i + 1) % n], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, s = { x0: a[0], y0: a[1], x1: b[0], y1: b[1], l: d, tx: (b[0] - a[0]) / d, ty: (b[1] - a[1]) / d }; s.nx = s.ty; s.ny = -s.tx;
        L.segs.push(s); l.e.push(s); L.edge.push({ x: a[0], y: a[1], nx: s.nx, ny: s.ny });
        for (let X = Math.floor((Math.min(a[0], b[0]) - 90) / 180); X <= Math.floor((Math.max(a[0], b[0]) + 90) / 180); X++) for (let Y = Math.floor((Math.min(a[1], b[1]) - 90) / 180); Y <= Math.floor((Math.max(a[1], b[1]) + 90) / 180); Y++) { const k = X + ',' + Y; let q = L.bins.get(k); if (!q) L.bins.set(k, q = []); q.push(s); }
      }
    }
    return L;
  },
  tmp(i, w, h) { const a = this._t || (this._t = []), cv = a[i] || (a[i] = document.createElement('canvas')); cv.width = w; cv.height = h; return cv; },
};
Pictures.stores.push(() => { let n = 0; for (const q of Crag.cache.values()) if (q.cv) n += q.cv.width * q.cv.height; return n; });
KEPT.push(() => { for (const q of Crag.cache.values()) Pictures.free(q.cv); Crag.cache.clear(); Crag.job = null; });
const CRAG_PAL = { col: '#8a7466', deep: '#2a2236', stone: '#a8917c', rim: '#ffe9c0', top: '#e8cf94', top2: '#c9a566', cover: 9 };
const CragLand = {
  hit(x, y, r) {
    const q = this.bins.get(Math.floor(x / 180) + ',' + Math.floor(y / 180)); if (!q) return null; let best = null, near = null;
    for (const s of q) { const u = clamp((x - s.x0) * s.tx + (y - s.y0) * s.ty, 0, s.l), dx = x - s.x0 - s.tx * u, dy = y - s.y0 - s.ty * u, d = Math.hypot(dx, dy); if (!near || d < near.d - 0.01 || (d < near.d + 0.01 && Math.abs(dx * s.nx + dy * s.ny) > near.a)) near = { d, s, dx, dy, a: Math.abs(dx * s.nx + dy * s.ny), out: dx * s.nx + dy * s.ny >= 0 }; }
    if (!near) return null;
    if (near.out ? near.d >= r : near.d > 120) return null;
    if (near.out) { const d = near.d || 1; best = { nx: near.d > 0.01 ? near.dx / d : near.s.nx, ny: near.d > 0.01 ? near.dy / d : near.s.ny, d: r - near.d }; } else best = { nx: near.s.nx, ny: near.s.ny, d: r + near.d };
    return best;
  },
  push(o, r) { let last = null; for (let i = 0; i < 4; i++) { const h = this.hit(o.x, o.y, r); if (!h) break; o.x += h.nx * (h.d + 0.01); o.y += h.ny * (h.d + 0.01); last = h; } return last; },
  at(P, x) { let a = 0, b = P.length - 1; if (x <= P[0][0]) return P[0][1]; if (x >= P[b][0]) return P[b][1]; while (b - a > 1) { const m = (a + b) >> 1; if (P[m][0] <= x) a = m; else b = m; } const u = (x - P[a][0]) / Math.max(0.01, P[b][0] - P[a][0]); return P[a][1] + (P[b][1] - P[a][1]) * clamp(u, 0, 1); },
  y(x) { return this.floor ? this.at(this.floor, x) : Infinity; },
  top(x) { return this.roof ? this.at(this.roof, x) : -Infinity; },
  pal(x, y) { return Object.assign({}, CRAG_PAL, this.o.pal ? this.o.pal(x, y) : null); },
  path() { if (this._p) return this._p; const P = new Path2D(); for (const l of this.lines) { l.p.forEach((p, i) => (i ? P.lineTo(p[0], p[1]) : P.moveTo(p[0], p[1]))); for (const t of l.tail) P.lineTo(t[0], t[1]); P.closePath(); } return (this._p = P); },
  grow() {
    if (this.grown) return this.grown; const out = [], R = Brush.rng((this.o.seed || 5) + 77);
    (this.o.grow || []).forEach((g, gi) => { for (const l of this.lines) { let next = R(0, g.every); for (const s of l.e) { next -= s.l; if (next > 0) continue; next = g.every * R(0.45, 1.55); const up = -s.ny; if (g.side ? Math.abs(up) > 0.6 : g.up >= 0 ? up < g.up : up > g.up) continue; const x = (s.x0 + s.x1) / 2, y = (s.y0 + s.y1) / 2; if (x < (g.from || -1e9) || x > (g.to || 1e9) || y < (g.y0 === undefined ? -1e9 : g.y0) || y > (g.y1 || 1e9)) continue; const S = R(g.s[0], g.s[1]); out.push({ g, x: x - s.nx * 3, y: y - s.ny * 3, a: Math.atan2(s.ny, s.nx) * (g.stand ? 0 : 1) + (g.stand ? 0 : 1.5708), s: S, b: g.box > 4 ? g.box + 12 : (g.box || 1.3) * S, seed: Math.floor(R(1, 1e6)), gi }); } } });
    return (this.grown = out);
  },
  draw(o = {}) {
    const V = o.view || Cam.view(), CH = Crag.CH, want = Math.min(Pictures.room > 1 ? 4 : 2.6, Math.max(1, canvas.width / W * (this.o.zoom || (Cam.on ? Math.max(1, Cam.art()) : 1)))), sharp = Math.ceil(want * 4) / 4;
    const x0 = Math.floor(V.x / CH), x1 = Math.floor((V.x + V.w) / CH), y0 = Math.floor(V.y / CH), y1 = Math.floor((V.y + V.h) / CH); let made = 0;
    const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const q = this.piece(x, y, sharp); if (q.fresh) { q.fresh = false; made++; } if (!q.empty) ctx.drawImage(q.cv, x * CH - 1, y * CH - 1, CH + 2, CH + 2); }
    ctx.imageSmoothingEnabled = sm;
    // a quiet frame: the pieces round the picture, a step at a time, and first the one that will come into it first
    const W0 = this.was || (this.was = { x: V.x, y: V.y, dx: 0, dy: 0 }); W0.dx += (clamp(V.x - W0.x, -40, 40) - W0.dx) * 0.2; W0.dy += (clamp(V.y - W0.y, -40, 40) - W0.dy) * 0.2; W0.x = V.x; W0.y = V.y;
    if (made || Crag.busy()) return;
    const soon = (gap, v) => (gap <= 0 ? 0 : gap / Math.max(0.4, v)); let best = null, first = 1e9;
    const m = Pictures.more(Crag.cache.size + 12, Crag.max) && Pictures.room > 1 ? 2 : 1; // (two rows of them where there is room)
    for (let y = y0 - m; y <= y1 + m; y++) for (let x = x0 - m; x <= x1 + m; x++) {
      if (x >= x0 && x <= x1 && y >= y0 && y <= y1 || Crag.cache.has(this.id(x, y, sharp))) continue;
      // (one at a corner waits for those straight ahead)
      const t = Math.max(soon(x * CH - V.x - V.w, W0.dx), soon(V.x - x * CH - CH, -W0.dx), soon(y * CH - V.y - V.h, W0.dy), soon(V.y - y * CH - CH, -W0.dy)) + ((x < x0 || x > x1) && (y < y0 || y > y1) ? 80 : 0); if (t < first) { first = t; best = [x, y]; }
    }
    if (best) { this.piece(best[0], best[1], sharp, true); if (Crag.job) Crag.job.ms = first < 90 ? 8 : 4; }
  },
  id(x, y, k) { return this.key + '|' + x + ',' + y + '|' + k; },
  // ahead: it is not in the picture yet, so it may take its time
  piece(cx, cy, sharp, ahead) {
    const id = this.id(cx, cy, sharp), M = Crag.cache; let q = M.get(id); if (q) { M.delete(id); M.set(id, q); if (q.steps && !ahead) while (!this.step(Crag.job)); return q; }
    const full = !Pictures.more(M.size, Crag.max); if (full && Loading.unseen) return { empty: true, fresh: true };
    let cv = null; if (full) { const k = M.keys().next().value; cv = M.get(k).cv; M.delete(k); }
    q = { cv: cv || document.createElement('canvas'), fresh: true }; const CH = Crag.CH, n = Math.round((CH + 2) * sharp); q.cv.width = q.cv.height = n;
    const c = q.cv.getContext('2d'); c.setTransform(sharp, 0, 0, sharp, -(cx * CH - 1) * sharp, -(cy * CH - 1) * sharp); q.steps = this.paint(c, cx * CH - 1, cy * CH - 1, CH + 2, sharp); M.set(id, q);
    const J = { land: this, id, q, at: Pictures.frame }; if (ahead) { q.fresh = false; Crag.job = J; this.step(J); } else while (!this.step(J)); return q;
  },
  // one step of a piece, or more of them until the time is up (yield 1: a small one follows). True: it is finished
  step(J, until = 0) {
    const q = J.q; let r = q.steps.next(); while (!r.done && performance.now() < until - (r.value === 1 ? 0 : J.ms * 0.6)) r = q.steps.next(); if (!r.done) return false;
    q.empty = !r.value; q.steps = null; Pictures.still(q.cv); if (Crag.job === J) Crag.job = null; return true;
  },
  // (in steps, so that a piece painted ahead of time is spread over a few frames. The first one says whether there is anything in it)
  *paint(c, X, Y, S, sharp) {
    const near = (x, y, m) => x > X - m && x < X + S + m && y > Y - m && y < Y + S + m, P = this.path(), t = c.getTransform(), mid = [X + S / 2, Y + S / 2];
    const lines = this.lines.map(l => l.e.filter(s => near((s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, 130))), any = lines.some(l => l.length), things = this.grow().filter(g => near(g.x, g.y, g.b));
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); let full = false; if (!any) { const pt = (x, y) => c.isPointInPath(P, x, y); full = pt(mid[0], mid[1]); for (let i = 0; i < 25 && !full; i++) full = pt(X + S * (0.02 + 0.24 * (i % 5)), Y + S * (0.02 + 0.24 * Math.floor(i / 5))); } c.restore();
    if (!any && !full && !things.length) return false; yield;
    const a = this.pal(X, mid[1]), b = this.pal(X + S, mid[1]), A = this.pal(mid[0], Y), B = this.pal(mid[0], Y + S), hash2 = (i, j, k) => (hash(i * 7 + k, j * 13 + k * 3) % 10007) / 10007;
    c.save(); c.clip(P);
    let g = c.createLinearGradient(X, 0, X + S, 0); g.addColorStop(0, a.col); g.addColorStop(1, b.col); c.fillStyle = g; c.fillRect(X, Y, S, S);
    // soft patches, then layers that run through the rock, then single stones
    for (let j = Math.floor(Y / 90) - 1; j <= (Y + S) / 90 + 1; j++) for (let i = Math.floor(X / 90) - 1; i <= (X + S) / 90 + 1; i++) { const x = (i + hash2(i, j, 1)) * 90, y = (j + hash2(i, j, 2)) * 90, p = this.pal(x, y), r = 50 + hash2(i, j, 3) * 60, up = hash2(i, j, 4) < 0.5; g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgbaOf(up ? tTint(p.col, 0.3) : tMix(p.col, p.deep, 0.6), 0.3)); g.addColorStop(1, rgbaOf(p.col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    yield; c.lineCap = 'round'; c.lineJoin = 'round';
    for (let k = Math.floor(Y / 34) - 1; k <= (Y + S) / 34 + 1; k++) { c.strokeStyle = rgbaOf(k & 1 ? tTint(A.col, 0.25) : tMix(A.col, A.deep, 0.7), 0.17); c.lineWidth = 2 + hash2(k, 3, 5) * 5; c.beginPath(); for (let x = X - 12; x <= X + S + 12; x += 12) c.lineTo(x, k * 34 + Math.sin(x * 0.011 + k * 1.7) * 11 + Math.sin(x * 0.031 + k) * 4); c.stroke(); }
    const cell = 40; for (let j = Math.floor(Y / cell) - 1; j <= (Y + S) / cell + 1; j++) { if (j % 4 === 0) yield; for (let i = Math.floor(X / cell) - 1; i <= (X + S) / cell + 1; i++) {
      const h = hash2(i, j, 11); if (h > 0.72) continue; const x = (i + 0.15 + hash2(i, j, 12) * 0.7) * cell, y = (j + 0.15 + hash2(i, j, 13) * 0.7) * cell, s = 7 + h * 22, p = this.pal(x, y), n = 7, rot = hash2(i, j, 14) * 6, st = tMix(p.col, p.stone, 0.35 + hash2(i, j, 15) * 0.6), pts = []; for (let k = 0; k < n; k++) { const q = k / n * 6.283 + rot, r = s * (0.72 + hash2(i + k, j, 16) * 0.42); pts.push([x + Math.cos(q) * r, y + Math.sin(q) * r * 0.72]); }
      const shp = (dx, dy, m) => { c.beginPath(); pts.forEach((v, k) => { const w = pts[(k + 1) % n], ax = x + (v[0] - x) * m + dx, ay = y + (v[1] - y) * m + dy, bx = x + (w[0] - x) * m + dx, by = y + (w[1] - y) * m + dy; k ? c.quadraticCurveTo(ax, ay, (ax + bx) / 2, (ay + by) / 2) : c.moveTo((ax + bx) / 2, (ay + by) / 2); }); const v = pts[0], w = pts[1]; c.quadraticCurveTo(x + (v[0] - x) * m + dx, y + (v[1] - y) * m + dy, x + ((v[0] + w[0]) / 2 - x) * m + dx, y + ((v[1] + w[1]) / 2 - y) * m + dy); c.closePath(); };
      c.fillStyle = rgbaOf(p.deep, 0.5); shp(-0.6, 2.4, 1.08); c.fill(); g = c.createLinearGradient(x, y - s * 0.7, x, y + s * 0.7); g.addColorStop(0, tTint(st, 0.2)); g.addColorStop(0.45, st); g.addColorStop(1, tMix(st, p.deep, 0.5)); c.fillStyle = g; shp(0, 0, 1); c.fill(); c.fillStyle = rgbaOf(p.rim, 0.2); shp(s * 0.12, -s * 0.2, 0.45); c.fill();
      if (h < 0.2) { c.strokeStyle = rgbaOf(p.deep, 0.55); c.lineWidth = 1.1; c.beginPath(); c.moveTo(x - s * 0.4, y - s * 0.3); c.lineTo(x + s * 0.05, y); c.lineTo(x + s * 0.1, y + s * 0.4); c.stroke(); }
    } }
    yield;
    // the dark inside: everything but a band along the edge
    const d = 5, m = Math.ceil((S + 80) / d), T0 = Crag.tmp(0, m, m), e = T0.getContext('2d'); e.setTransform(1 / d, 0, 0, 1 / d, -(X - 40) / d, -(Y - 40) / d); g = e.createLinearGradient(X, 0, X + S, 0); const dk = this.o.dark === undefined ? 0.93 : this.o.dark; g.addColorStop(0, rgbaOf(a.deep, dk)); g.addColorStop(1, rgbaOf(b.deep, dk)); e.fillStyle = g; e.fillRect(X - 40, Y - 40, S + 80, S + 80); e.globalCompositeOperation = 'destination-out'; e.lineCap = 'round'; e.lineJoin = 'round';
    if (any) for (const [w, al] of [[250, 0.2], [205, 0.22], [160, 0.26], [120, 0.32], [84, 0.4], [50, 0.5], [24, 0.5]]) { e.strokeStyle = `rgba(0,0,0,${al})`; e.lineWidth = w; for (const l of lines) { e.beginPath(); let px, py; for (const s of l) { if (s.x0 !== px || s.y0 !== py) e.moveTo(s.x0, s.y0); e.lineTo(s.x1, s.y1); px = s.x1; py = s.y1; } e.stroke(); } }
    if (this.o.sides) for (const [w, al] of [[150, 0.22], [90, 0.3], [40, 0.4]]) { e.strokeStyle = `rgba(0,0,0,${al})`; e.lineWidth = w; e.stroke(P); }
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; if (this.o.soft) c.filter = 'blur(' + this.o.soft * sharp + 'px)'; c.drawImage(T0, X - 40, Y - 40, m * d, m * d); c.filter = 'none';
    yield; if (this.o.under) { c.save(); this.o.under(c, X, Y, S); c.restore(); }
    if (this.o.sides) for (const [w, al] of [[12, 0.09], [4, 0.24]]) { c.strokeStyle = rgbaOf(A.rim, al); c.lineWidth = w; c.stroke(P); }
    yield;
    // the rim: lit where it faces the light, dark underneath
    for (const l of lines) for (const s of l) { const lit = s.nx * 0.34 - s.ny * 0.94, x = (s.x0 + s.x1) / 2, y = (s.y0 + s.y1) / 2, p = this.pal(x, y); if (lit > 0) for (const [w, al] of [[15, 0.1], [8, 0.2], [3.4, 0.5]]) { c.strokeStyle = rgbaOf(p.rim, al * lit); c.lineWidth = w; c.beginPath(); c.moveTo(s.x0, s.y0); c.lineTo(s.x1, s.y1); c.stroke(); } else for (const [w, al] of [[18, 0.22], [8, 0.3]]) { c.strokeStyle = rgbaOf(p.deep, -al * lit + 0.05); c.lineWidth = w; c.beginPath(); c.moveTo(s.x0, s.y0); c.lineTo(s.x1, s.y1); c.stroke(); } }
    c.restore();
    // sand, moss or grass on what faces up
    yield; for (const l of lines) { let run = []; const flush = () => { if (run.length > 1) this.cover(c, run); run = []; }; for (const s of l) { if (-s.ny > 0.42) { if (run.length && (run[run.length - 1].x1 !== s.x0 || run[run.length - 1].y1 !== s.y0)) flush(); run.push(s); } else flush(); } flush(); }
    for (const q of things) { yield 1; c.save(); c.translate(q.x, q.y); c.rotate(q.a); q.g.paint(c, q.s, Brush.rng(q.seed), q); c.restore(); }
    c.setTransform(t); return true;
  },
  cover(c, run) {
    const pts = run.map(s => [s.x0, s.y0, s.nx, s.ny]); const z = run[run.length - 1]; pts.push([z.x1, z.y1, z.nx, z.ny]);
    const n = pts.length, w = (p, i) => { const e = Math.min(1, Math.min(i, n - 1 - i) / 2 + 0.25), v = Math.sin(p[0] * 0.061) * 0.3 + Math.sin(p[0] * 0.17 + 1) * 0.22 + 1; return e * v * clamp((-p[3] - 0.3) * 2, 0.35, 1); };
    const band = (off, k) => { c.beginPath(); pts.forEach((p, i) => c.lineTo(p[0] + p[2] * off * w(p, i), p[1] + p[3] * off * w(p, i))); for (let i = n - 1; i >= 0; i--) { const p = pts[i], q = w(p, i) * k; c.lineTo(p[0] - p[2] * q, p[1] - p[3] * q); } c.closePath(); };
    const p0 = this.pal(pts[0][0], pts[0][1]), p1 = this.pal(z.x1, z.y1); if (!p0.top && !p1.top) return; const lg = (f) => { const g = c.createLinearGradient(pts[0][0], 0, Math.max(pts[0][0] + 1, z.x1), 0); g.addColorStop(0, f(p0.top ? p0 : p1)); g.addColorStop(1, f(p1.top ? p1 : p0)); return g; }, C0 = p0.cover;
    c.fillStyle = lg(p => rgbaOf(p.deep, 0.35)); band(0, C0 * 1.7); c.fill(); c.fillStyle = lg(p => p.top2); band(2.5, C0 * 1.25); c.fill(); c.fillStyle = lg(p => p.top); band(3, C0 * 0.8); c.fill(); c.fillStyle = lg(p => rgbaOf(tTint(p.top, 0.55), 0.8)); band(3, -0.6); c.fill();
    const R = Brush.rng(Math.round(pts[0][0]) + 9); pts.forEach((p, i) => { for (let k = 0; k < 2; k++) { c.fillStyle = rgbaOf(R() < 0.5 ? tTint(p0.top, 0.6) : tMix(p0.top2, p0.deep, 0.3), 0.55); const q = R(-1, C0 * 0.9) * w(p, i); c.beginPath(); c.ellipse(p[0] - p[2] * q + R(-6, 6), p[1] - p[3] * q, R(0.7, 2), R(0.5, 1.2), 0, 0, 6.3); c.fill(); } });
  },
};
