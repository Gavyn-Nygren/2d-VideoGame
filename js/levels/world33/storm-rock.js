/* Pip & Bo - World 33's rock (Dec 2026): what the canyon of 33-2 and the mountain of 33-3 are made of.

     terrain: { body: 'rock', cut: 'gorge', cutting: { ... } }     beds of stone laid down one on the other, each with its own
          colour, broken into blocks, lit as one mass. The beds run on through the whole map: what is a cream band in one wall is
          the same band in the next one. cutting: { B: how high a bed is, W: how wide a block, big: how wide a buttress, tints:
          [...], bands: [[colour, how much], ...] thin layers between, seed, moss, much (js/levels/world14/dino-land.js) }
     terrain.rim: 'gorge'     ledges that stick out of the open sides (js/quill-land.js calls QRock[rim + 'Rim'])
     GALE.corbel(c, x0, x1, y, h, t, o)    the rock a ledge grows out of: a foot that runs back into the wall under it
     GALE.scree(c, x, y, w, t, seed)       stones that came down, lying at the foot of a wall
   Everything is placed by where it is in the map, so the pieces the painters paint join. */
'use strict';

// How the beds lie: the same answers as DPEN.beds (js/levels/world14/dino-land.js), for any spot, so pieces painted one by one
// join. A piece of ground asks for two hundred thousand spots, so field() works out what belongs to a block once for the block and
// noise a row at a time: a wall takes a fifth of the time, and a big map is painted before anybody gets there.
GALE.beds = o => {
  const all = GALE._beds || (GALE._beds = new Map()), id = [o.B, o.W, o.big, o.fold, o.seed].join(), had = all.get(id); if (had) return had;
  const B = o.B || 52, W2 = o.W || 74, big = o.big || 240, bev = o.bev || 5, fold = o.fold === undefined ? 0.34 : o.fold, out = o.out === undefined ? 1 : o.out, s = o.seed || 5, N = (x, y) => QForm.n2(x, y) - 0.5, M = new Map();
  const h = (a, b, m) => { const k = (a * 4099 + b) * 128 + m; let v = M.get(k); if (v === undefined) M.set(k, v = (hash(a * 13 + 5 + s * 31, b * 17 + m) % 1000) / 999); return v; };
  const wy = (x, y) => y + N(x * 0.42 / W2 + s, y * 0.22 / B + 3) * B * 0.85 + N(x * 0.0034 + 7, s * 1.7) * B * 1.5 + N(x * 0.11 + s, y * 0.05) * 2.4, wx = (x, y) => x + N(x * 0.5 / W2 + s * 3, y * 0.7 / B + 9) * W2 * 0.8 + N(x * 0.06, y * 0.12 + s) * 3;
  const yb = k => k * B + (h(k, 1, 0) - 0.5) * 0.7 * B, wk = k => W2 * (0.62 + 0.9 * h(k, 2, 1)), xb = (j, k) => (j + (h(j, k, 2) - 0.5) * 0.62 + h(k, 3, 3)) * wk(k);
  const bed = Y => { let k = Math.floor(Y / B); if (Y < yb(k)) k--; else if (Y >= yb(k + 1)) k++; return k; }, col = (X, k) => { const w = wk(k); let j = Math.floor(X / w - h(k, 3, 3)); if (X < xb(j, k)) j--; else if (X >= xb(j + 1, k)) j++; return j; };
  const joint = (j, k) => (h(j, k, 20) < 0.42 ? 0.12 : 1), seam = (k, x) => clamp(QForm.n2(x * 0.9 / W2 + k * 7.3, k * 3.1 + s) * 3.4 - 0.95 - h(k, 1, 21) * 0.6, 0.06, 1), round = d => (d >= bev ? 1 : d <= 0 ? 0 : Math.sqrt(1 - (1 - d / bev) * (1 - d / bev)));
  // a row of noise: N(x * f + p, y) for x = x0, x0 + dx, ...
  const row = (A, x0, dx, f, p, y) => { const T = QForm._n2, v0 = Math.floor(y), g = y - v0, v = g * g * (3 - 2 * g), r0 = (v0 & 63) * 64, r1 = (v0 + 1 & 63) * 64; let at = NaN, a = 0, b = 0; for (let i = 0; i < A.length; i++) { const x = (x0 + i * dx) * f + p, q = Math.floor(x), t = x - q; if (q !== at) { at = q; const c = q & 63, d = q + 1 & 63; a = T[r0 + c] * (1 - v) + T[r1 + c] * v; b = T[r0 + d] * (1 - v) + T[r1 + d] * v; } A[i] = a + (b - a) * t * t * (3 - 2 * t) - 0.5; } return A; };
  const L = {
    K: { B, W: W2, big, bev, fold, out, seed: s }, h, yb, xb, wk, wx, wy, bed, col, joint, seam,
    // the height, the bed and the block of every spot of a picture of w x h, n spots to a px, the first one px outside x0, y0
    field(x0, y0, n, w, H, Z, T1, J) {
      QForm.n2(0, 0); const dx = 1 / n, X0 = x0 - dx, line = () => new Float32Array(w), A = line(), D = row(line(), X0, dx, 0.0034, 7, s * 1.7), C = line(), E = line(), F = line(), G = line(), P = line(), Q = line(), beds = new Map(), facets = new Map();
      const bedOf = k => { let q = beds.get(k); if (!q) { const m = line(), h21 = h(k, 1, 21) * 0.6; row(m, X0, dx, 0.9 / W2, k * 7.3, k * 3.1 + s); for (let i = 0; i < w; i++) m[i] = clamp((m[i] + 0.5) * 3.4 - 0.95 - h21, 0.06, 1); beds.set(k, q = { y: yb(k), seam: m, up: (h(k, 7, 7) - 0.4) * 8 * out, blocks: new Map() }); } return q; };
      const blockOf = (q, j, k) => { let b = q.blocks.get(j); if (!b) q.blocks.set(j, b = { x0: xb(j, k), x1: xb(j + 1, k), a: joint(j, k), b: joint(j + 1, k), up: (h(j, k, 4) - 0.5) * 5 * out, lean: W2 * (h(j, k, 8) - 0.5) * 0.7 }); return b; };
      for (let y = 0, i = 0; y < H; y++) {
        const Yp = y0 + (y - 1) * dx; row(A, X0, dx, 0.42 / W2, s, Yp * 0.22 / B + 3); row(C, X0, dx, 0.11, s, Yp * 0.05); row(E, X0, dx, 0.5 / W2, s * 3, Yp * 0.7 / B + 9); row(F, X0, dx, 0.06, 0, Yp * 0.12 + s); row(G, X0, dx, 0.7 / big, s, Yp * 0.0035); row(P, X0, dx, 0.09, 0, Yp * 0.09 + s); row(Q, X0, dx, 0.27, s, Yp * 0.24);
        let k = NaN, j = 0, q = null, q1 = null, b = null, gi = NaN, r = 0, deep = 0;
        for (let x = 0; x < w; x++, i++) {
          const Xp = X0 + x * dx, Y = Yp + A[x] * B * 0.85 + D[x] * B * 1.5 + C[x] * 2.4, X = Xp + E[x] * W2 * 0.8 + F[x] * 3; if (!q || Y < q.y || Y >= q1.y) { k = bed(Y); q = bedOf(k); q1 = bedOf(k + 1); b = null; } if (!b || X < b.x0 || X >= b.x1) { j = col(X, k); b = blockOf(q, j, k); }
          const h1 = q1.y - q.y, v = (Y - q.y) / h1, u = (X - b.x0) / (b.x1 - b.x0), s0 = q.seam[x], e = (1 - (1 - round(X - b.x0)) * b.a) * (1 - (1 - round(b.x1 - X)) * b.b) * (1 - (1 - round(Y - q.y)) * s0) * (1 - (1 - round(q1.y - Y)) * q1.seam[x]);
          const gb = (Xp + G[x] * big * 1.1) / big, g0 = Math.floor(gb); if (g0 !== gi) { gi = g0; let z = facets.get(gi); if (!z) facets.set(gi, z = [0.36 + 0.3 * h(gi, 5, 5), 0.55 + 0.9 * h(gi, 6, 6)]); r = z[0]; deep = z[1]; } const g = gb - gi, tri = Math.sqrt(g < r ? g / r : (1 - g) / (1 - r));
          T1[i] = k; J[i] = j; Z[i] = n * (e * bev * 1.15 + b.up + q.up + (u - 0.5) * b.lean + ((1 - v) * s0 * 0.24 + (v - 0.5) * 0.06) * B + tri * Math.sqrt(tri) * big * 0.42 * deep * fold + P[x] * 4 + Q[x] * 1.5);
        }
      }
    },
    yAt(k, x) { let y = yb(k); for (let i = 0; i < 4; i++) y -= wy(x, y) - yb(k); return y; }, xAt(j, k, y) { let x = xb(j, k); for (let i = 0; i < 4; i++) x -= wx(x, y) - xb(j, k); return x; },
  };
  all.set(id, L); return L;
};

QRock.gorge = function* (c, t, x0, y0, x1, y1, o = {}) {
  const L = GALE.beds(o), base = hexOf(t.col), n1 = Quill.n1.bind(Quill), ink = QLand.ink(t);
  for (let y = y0; y < y1; y += 240) { DPEN.wall(c, [x0, y, x1 - x0, Math.min(240, y1 - y)], L, base, { n: 0.9, seed: (Math.round(x0) & 63) + (Math.round(y) & 63) + 1, tints: o.tints, moss: o.much ? o.moss : null, much: o.much, contrast: o.contrast || 1.2, lift: o.lift }); yield; }
  // thin layers of another stone between the beds: one of them is chalk, the next one iron
  const B = o.bands; if (!B) return; const S = B.reduce((a, b) => a + b[2], 0), P = [], D = [];
  for (let k = Math.floor(y0 / S) - 1; k <= Math.ceil(y1 / S); k++) { let y = k * S; for (let i = 0; i < B.length; i++) { const [col, th, step, al = 0.5] = B[i], up = X => n1(i + k * 7, X * 0.0031) * 15 + n1(i + 9, X * 0.017) * 5, thick = X => th * (0.72 + 0.4 * n1(i + k * 5 + 40, X * 0.011)); if (y > y1 + 60 || y + step < y0 - 60) { y += step; continue; }
    c.fillStyle = rgbaOf(hexOf(col), al); c.beginPath(); for (let X = Math.floor(x0 / 9) * 9 - 9; X <= x1 + 18; X += 9) c.lineTo(X, y + up(X) + n1(3, X * 0.13) * 1.4); for (let X = Math.ceil(x1 / 9) * 9 + 18; X >= x0 - 18; X -= 9) c.lineTo(X, y + up(X) + thick(X) + n1(5, X * 0.11) * 1.6); c.closePath(); c.fill();
    for (let X = Math.floor(x0 / 46) * 46 - 46; X < x1 + 46; X += 46) { const h = hash(X, k * 31 + i * 7); if (h % 5 === 0) continue; const l = 24 + h % 30, a = [], b = []; for (let j = 0; j <= 4; j++) { const u = X + l * j / 4; a.push(u, y + up(u) + thick(u) + n1(5, u * 0.11) * 1.6); b.push(u + 5, y + up(u + 5) + n1(3, u * 0.13) * 1.4); } P.push(a); if (h % 3) D.push(b); if (th > 9 && h % 2) D.push(a.map((v, j) => v - (j & 1 ? th * 0.45 : -8))); }
    y += step; } }
  Quill.lines(c, P, 1.15, rgbaOf(hexOf(ink), 0.62), { wob: 0.5, seed: 21, a: 0.15, b: 0.25 }); Quill.lines(c, D, 0.8, rgbaOf(hexOf(ink), 0.36), { wob: 0.5, seed: 22, a: 0.2, b: 0.3 }); yield;
};

// ledges along an open side: s = -1 its left side, 1 its right; from ya down to yb at x = K
QRock.gorgeRim = (c, t, K, ya, yb, s, o = {}) => {
  const L = GALE.beds(o), B = L.K.B, ink = QLand.ink(t), LN = [], HA = [], HI = []; let q0 = 0; const n1 = Quill.n1.bind(Quill), tints = (o.tints || [t.col, t.col2, t.stone]).map(hexOf);
  for (let k = L.bed(ya) - 1; k <= L.bed(yb) + 1; k++) {
    const y0 = L.yAt(k, K) , y1 = L.yAt(k + 1, K), h = (L.h(Math.round(K / T) + 400, k, 91 + s) + q0 * 0.3) / 1.3; q0 = 1 - h; if (h < 0.26 || y0 < ya + 11 || y1 > yb - 2) continue; const d = s * (3.5 + h * 8.5), v = z => y0 + (y1 - y0) * z, e = i => (L.h(k, i, 33) - 0.5) * 3.4, m = hexOf(qMix(t.col, tints[Math.floor(L.h(k, 11, 11) * 2.999)], 0.55));
    const P = Quill.path(g => { g.moveTo(K - s * 4, y0 - 1); g.lineTo(K + d * 0.72, y0 + 0.6); g.lineTo(K + d, v(0.1)); g.lineTo(K + d * 0.86 + e(1), v(0.3)); g.lineTo(K + d * 0.55 + e(2), v(0.46)); g.lineTo(K + d * 0.7 + e(3), v(0.64)); g.lineTo(K + d * 0.16, v(0.9)); g.lineTo(K - s * 4, v(0.98)); g.closePath(); });
    Quill.fill(c, P, s > 0 ? qMix(m, '#ffe6bd', 0.24) : qMix(m, t.deep, 0.34)); c.fillStyle = rgbaOf(hexOf(t.deep), s > 0 ? 0.26 : 0.4); c.beginPath(); c.moveTo(K - s * 4, v(0.98)); c.lineTo(K - s * 4, v(0.5)); c.lineTo(K + d * 0.55 + e(2), v(0.46)); c.lineTo(K + d * 0.7 + e(3), v(0.64)); c.lineTo(K + d * 0.16, v(0.9)); c.fill();
    LN.push([K - s * 3, y0 - 1, K + d * 0.72, y0 + 0.6, K + d, v(0.1), K + d * 0.86 + e(1), v(0.3), K + d * 0.55 + e(2), v(0.46), K + d * 0.7 + e(3), v(0.64), K + d * 0.16, v(0.9), K, v(0.98)]); HI.push([K - s * 2, y0 + 1.6, K + d * 0.7, y0 + 2.8]); for (let i = 0; i < 6; i++) { const y = v(0.42 + i * 0.09); HA.push([K + d * 0.6, y, K - s * 3, y - 5]); }
  }
  Quill.lines(c, HA, 0.8, rgbaOf(hexOf(ink), 0.5), { wob: 0.2, seed: 5, a: 0.1, b: 0.6 }); Quill.lines(c, HI, 1.5, rgbaOf(qMix(t.stone, '#fff2d2', 0.6), 0.7), { wob: 0.2, seed: 6 }); Quill.lines(c, LN, 1.4, hexOf(ink), { wob: 0.4, seed: 7, a: 0.05, b: 0.2 });
};

Object.assign(GALE, {
  // what a ledge grows out of: from its underside at y down to a foot h lower, narrower the lower it gets. lean: -1 the foot
  // stands at the left, 1 at the right, 0 in the middle
  corbel(c, x0, x1, y, h, t, o = {}) {
    const R = Brush.rng(o.seed || 3), w = x1 - x0, lean = o.lean || 0, foot = o.foot === undefined ? 0.34 : o.foot, cx = lean < 0 ? x0 + w * foot / 2 : lean > 0 ? x1 - w * foot / 2 : (x0 + x1) / 2, n = Math.max(4, Math.round(h / 24)), Lf = [], Rt = [];
    for (let i = 0; i <= n; i++) { const v = i / n, k = foot + (1 - foot) * Math.pow(1 - v, 1.7), step = i % 2 ? 0 : R(2, 7); Lf.push([lean < 0 ? x0 : cx - (cx - x0) * k - step + R(-2, 2), y + h * v]); Rt.push([lean > 0 ? x1 : cx + (x1 - cx) * k + step + R(-2, 2), y + h * v]); }
    const P = Quill.path(g => { g.moveTo(x0, y - 4); for (const p of Lf) { g.lineTo(p[0], p[1]); g.lineTo(p[0] + (lean < 0 ? 0 : 2 + R(0, 4)), p[1] + h / n * 0.72); } g.lineTo(cx, y + h * 1.06); for (const p of Rt.reverse()) { g.lineTo(p[0] - (lean > 0 ? 0 : 2 + R(0, 4)), p[1] + h / n * 0.72); g.lineTo(p[0], p[1]); } g.lineTo(x1, y - 4); g.closePath(); }), q = o.cutting || t.cutting || {};
    DPEN.rock(c, P, t.col, { B: q.B || 52, W: q.W || 74, big: q.big || 240, tints: q.tints, seed: o.seed || 3, haze: o.haze, round: 0.6 }); c.save(); Quill.raw(c).beginPath(); P.on(c); c.clip(); const g = c.createLinearGradient(0, y - 4, 0, y + Math.min(h, 90)); g.addColorStop(0, rgbaOf(hexOf(t.deep), 0.75)); g.addColorStop(1, rgbaOf(hexOf(t.deep), 0)); c.fillStyle = g; c.fillRect(x0 - 10, y - 6, w + 20, h + 20); c.restore();
  },
  scree(c, x, y, w, t, seed = 1) { const R = Brush.rng(seed * 7 + 1), n = Math.round(w / 11), q = []; for (let i = 0; i < n; i++) { const u = R(-1, 1); q.push([x + u * w * 0.5, y + 1, (1 - Math.abs(u) * 0.6) * R(5, 15), i]); } q.sort((a, b) => b[2] - a[2]); for (const [X, Y, s, i] of q) QB.rock(c, X, Y - (s > 9 ? R(0, 3) : 0), s, { mid: R.pick([t.col, t.stone, t.col2]) }, seed * 9 + i); },
});
