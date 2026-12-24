/* Pip & Bo - Level 5-3 Ice Slide: the mountain drawn with the pen (js/quill.js): the rock of its slopes, the old ice inside
   it with what has been frozen in, the floors, ceilings and snow of the caves, and the pictures of the things in them.
   All land is kept by js/levels/world5/ink-land.js. The ice has one lie from the top of the mountain to the fjord: it is
   placed by where it is in the level and takes its colour from icePal(x), so a cave runs on into the ride behind it. */
'use strict';

/* ---------- colours along the way ---------- */
const ICE_TONES = [ // the first cave, the second, the crystal pipes, the yeti's den, the frozen lake
  { deep: '#143d5a', body: '#4486a9', lite: '#d3e9ea', ink: '#13283a', cap: '#f5f6ee', cap2: '#a8cddc', glow: '#e8f6ee' },
  { deep: '#10484c', body: '#43938f', lite: '#dcefd9', ink: '#112d30', cap: '#f7f7ea', cap2: '#a6d2c6', glow: '#fbf0c8' },
  { deep: '#1d2b55', body: '#50669d', lite: '#ced9ec', ink: '#161c38', cap: '#f1f3f2', cap2: '#acbbdd', glow: '#dfe6f4' },
  { deep: '#26263c', body: '#676c8b', lite: '#e6d8c4', ink: '#1b1722', cap: '#f6efe4', cap2: '#b9b6c4', glow: '#f3c48a' },
  { deep: '#0f3450', body: '#3c7f98', lite: '#cfe8e4', ink: '#0f2434', cap: '#eef5ee', cap2: '#9cc8d2', glow: '#d4f0e4' },
];
const ICE_ROCK = [ // the slopes: at dawn, and at night
  { col: '#8c8580', col2: '#6b6a74', deep: '#2a2c42', stone: '#b4aaa0', ink: '#25232c', lite: '#f3e2c6', snow: { white: '#fbf3e6', mid: '#e0dde4', shade: '#a2aecb', ink: '#333a55' } },
  { col: '#5b6c7c', col2: '#435468', deep: '#121d34', stone: '#8397a2', ink: '#101828', lite: '#c9dcdc', snow: { white: '#e9f2f0', mid: '#bdd2dc', shade: '#7596b2', ink: '#1a2c44' } },
];
const icePalStops = () => icePalStops.list || (icePalStops.list = (() => { const X = k => ICE_ROOMS[k].x * T, E = k => (ICE_ROOMS[k].x + ICE_ROOMS[k].w) * T, R = ICE_RIDES; return [[X(1), 0], [E(1) + 300, 0], [X(2) - 120, 1], [E(2), 1], [E(2) + 700, 2], [X(3) - 420, 2], [X(3) + 60, 3], [R[3].mouth, 3], [R[3].mouth + 1200, 4]]; })());
function icePal(x) {
  const S = icePalStops(); let i = 0; while (i < S.length - 2 && x > S[i + 1][0]) i++; const [a, p] = S[i], [b, q] = S[i + 1], k = clamp((x - a) / (b - a), 0, 1), A = ICE_TONES[p], B = ICE_TONES[q]; if (p === q || k <= 0) return A; if (k >= 1) return B;
  const id = p + '|' + Math.round(k * 12), M = icePal.mix || (icePal.mix = {}); if (M[id]) return M[id]; const o = {}; for (const f in A) o[f] = qMix(A[f], B[f], Math.round(k * 12) / 12); return (M[id] = o);
}
const iceIsRock = x => x < ICE_RIDES[0].mouth || x > ICE_RIDES[3].mouth;
const iceRockOf = x => ICE_ROCK[x < ICE_RIDES[1].x0 ? 0 : 1];
const iceSnowOf = x => { if (iceIsRock(x)) return iceRockOf(x).snow; const p = icePal(x); return { white: p.cap, mid: qMix(p.cap, p.cap2, 0.5), shade: qMix(p.cap2, p.body, 0.3), ink: p.ink }; };

const ICE_INK = {
  h: (i, j) => InkLand.h(i, j),
  /* ----- old ice: great facets, bands of old dust, cracks, bubbles ----- */
  ice(c, x0, y0, x1, y1, tone) {
    const h = this.h, pal = tone ? () => tone : icePal, W2 = 118, H2 = 92, g = c.createLinearGradient(x0, 0, x1, 0); for (let i = 0; i <= 4; i++) g.addColorStop(i / 4, pal(x0 + (x1 - x0) * i / 4).body); c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    const pt = (i, j) => [(i + (j & 1) * 0.5 + (h(i, j) - 0.5) * 0.74) * W2, (j + (h(i + 91, j + 17) - 0.5) * 0.7) * H2], K = [], K2 = [], HA = [], HI = [], B = [], i0 = Math.floor(x0 / W2) - 2, i1 = Math.ceil(x1 / W2) + 1, j0 = Math.floor(y0 / H2) - 1, j1 = Math.ceil(y1 / H2) + 1;
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const a = pt(i, j), b = pt(i + 1, j), o = (j & 1) ? 1 : 0, d = pt(i + o, j + 1), e = pt(i + o - 1, j + 1), P = pal(a[0]);
      [[a, b, d], [a, d, e]].forEach((t, q) => {
        const u = h(i * 2 + q, j + 200), v = h(i + 40, j * 2 + q), cx = (t[0][0] + t[1][0] + t[2][0]) / 3, cy = (t[0][1] + t[1][1] + t[2][1]) / 3, m = u < 0.32 ? qMix(P.body, P.deep, 0.12 + 0.36 * u) : u < 0.68 ? qMix(P.body, v < 0.5 ? P.deep : P.lite, 0.07) : qMix(P.body, P.lite, 0.05 + 0.24 * (u - 0.6)), ang = Math.atan2(t[2][1] - t[1][1], t[2][0] - t[1][0]);
        c.fillStyle = c.strokeStyle = m; c.lineWidth = 0.8; c.beginPath(); c.moveTo(t[0][0], t[0][1]); c.lineTo(t[1][0], t[1][1]); c.lineTo(t[2][0], t[2][1]); c.closePath(); c.fill(); c.stroke();
        for (let k = 0; k < 9; k++) { const p = h(i * 9 + k, j * 7 + q), z = h(i * 5 + q, j * 11 + k), w = 0.62; B.push([cx + (t[k % 3][0] - cx) * p * w, cy + (t[k % 3][1] - cy) * p * w, ang + (z - 0.5) * 0.3, 34 + 40 * z, z < 0.45 ? qMix(m, P.lite, 0.26) : z < 0.8 ? qMix(m, P.deep, 0.3) : qMix(m, P.glow, 0.3), 1 + (k + i & 3), 0.3 + 0.2 * p]); }
        if (u < 0.3) { const dx = t[2][0] - t[1][0], dy = t[2][1] - t[1][1], n = 9; for (let k = 1; k < n; k++) { const f = k / n, X = t[1][0] + dx * f, Y = t[1][1] + dy * f, l = 0.24 + 0.24 * h(k + i, j + q); HA.push([X, Y, X + (cx - X) * l + 3, Y + (cy - Y) * l]); } }
        if (u > 0.74) HI.push([t[0][0] + (cx - t[0][0]) * 0.12, t[0][1] + (cy - t[0][1]) * 0.12 + 1, t[1][0] + (cx - t[1][0]) * 0.12, t[1][1] + (cy - t[1][1]) * 0.12 + 1]);
      });
      if (h(i, j + 60) < 0.74) K.push([a[0], a[1], (a[0] + b[0]) / 2 + 4 * (h(i, j + 61) - 0.5), (a[1] + b[1]) / 2 + 7 * (h(i, j + 62) - 0.5), b[0], b[1]]); (h(i, j + 63) < 0.6 ? K : K2).push([a[0], a[1], (a[0] + d[0]) / 2 + 7 * (h(i, j + 64) - 0.5), (a[1] + d[1]) / 2, d[0], d[1]]); if (h(i, j + 65) < 0.6) K2.push([a[0], a[1], (a[0] + e[0]) / 2 + 6 * (h(i, j + 66) - 0.5), (a[1] + e[1]) / 2, e[0], e[1]]);
    }
    const Q = Quill.brush(c); for (const b of B) Q.dab(b[0], b[1], b[2], b[3], 0.34, b[4], b[5], b[6]);
    // bands of old dust, year on year
    const M = pal((x0 + x1) / 2), D1 = [], D2 = []; for (let k = Math.floor(y0 / 170) - 1; k * 170 < y1 + 60; k++) { const Y = x => k * 170 + 60 * h(k, 3) + 26 * Math.sin(x * 0.0034 + k) + 7 * Math.sin(x * 0.017 + k * 2); for (let i = Math.floor(x0 / 38) - 2; i * 38 < x1 + 60; i++) { const u = h(i, k * 9 + 5), x = i * 38 + u * 20, a = Math.atan(26 * 0.0034 * Math.cos(x * 0.0034 + k)); if (u < 0.86) Q.dab(x, Y(x) + u * 5, a, 40 + 30 * u, 0.16, qMix(M.deep, '#6a5a4c', 0.4), 1 + (i & 3), 0.34); if (u < 0.5) D1.push([x, Y(x) - 4, x + 12, Y(x + 12) - 4.6, x + 24 + 20 * u, Y(x + 30) - 4]); for (let q = 0; q < 3; q++) D2.push([x + q * 11, Y(x) + 9 * h(i + q, k + 80), 0.5 + 0.8 * h(i, q)]); } } Q.done();
    const o = { wob: 0.5, a: 0.12, b: 0.2 }; Quill.lines(c, HA, 0.8, Brush.a(M.ink, 0.34), { wob: 0.2, seed: 9, a: 0, b: 0.7 }); Quill.lines(c, HI, 1.7, Brush.a(M.cap, 0.4), { wob: 0.3, seed: 6 }); Quill.lines(c, D1, 0.8, Brush.a(M.ink, 0.4), { wob: 0.4, seed: 3 }); c.fillStyle = Brush.a(M.ink, 0.45); c.beginPath(); for (const [x, y, r] of D2) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.3); } c.fill();
    Quill.lines(c, K2, 0.85, Brush.a(M.ink, 0.34), { ...o, seed: 4 }); Quill.lines(c, K.map(q => q.map((v, i) => v + (i & 1 ? 1.4 : 1))), 1, Brush.a(M.cap, 0.34), { ...o, seed: 5 }); Quill.lines(c, K, 1.15, Brush.a(M.ink, 0.62), { ...o, seed: 5 });
    // cracks that run through several facets, and strings of bubbles
    const C1 = [], C2 = [], O = []; for (let j = Math.floor(y0 / 230) - 1; j * 230 < y1 + 120; j++) for (let i = Math.floor(x0 / 260) - 1; i * 260 < x1 + 120; i++) {
      let x = (i + h(i, j + 90)) * 260, y = (j + h(i + 9, j + 91)) * 230, a = 6.283 * h(i, j + 92); if (h(i, j + 93) < 0.62) { const q = [x, y]; for (let k = 0; k < 7; k++) { a += (h(i * 7 + k, j + 94) - 0.5) * 1.5; x += Math.cos(a) * 19; y += Math.sin(a) * 19; q.push(x, y); if (k > 1 && h(i * 7 + k, j + 95) < 0.55) { const b = a + (k & 1 ? 0.9 : -0.9); C2.push([x, y, x + Math.cos(b) * 11, y + Math.sin(b) * 11, x + Math.cos(b + 0.4) * 21, y + Math.sin(b + 0.4) * 21]); } } C1.push(q); }
      else { const n = 6 + (h(i, j + 96) * 7 | 0); for (let k = 0; k < n; k++) O.push([x + 5 * Math.sin(k * 0.9 + i), y - k * 9, (1 + 3 * h(i + k, j + 97)) * (1 - k / n * 0.5)]); }
    }
    for (const [L, w] of [[C1, 1.5], [C2, 1.1]]) { Quill.lines(c, L.map(q => q.map((v, i) => v + (i & 1 ? 1.5 : 1.2))), w, Brush.a(M.cap, 0.6), { wob: 0.4, seed: 2, each: true }); Quill.lines(c, L, w, Brush.a(M.ink, 0.7), { wob: 0.4, seed: 2, a: 0.05, b: 0.7, each: true }); }
    for (const [x, y, r] of O) { c.fillStyle = Brush.a(M.lite, 0.3); c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); c.strokeStyle = Brush.a(M.ink, 0.5); c.lineWidth = 0.7; c.stroke(); c.strokeStyle = Brush.a(M.cap, 0.8); c.beginPath(); c.arc(x, y, r * 0.6, -1.6, 0.1); c.stroke(); }
  },
  rock(c, x0, y0, x1, y1, o = {}) { const R = iceRockOf(x0), t = o.far ? { col: qMix(R.col, R.deep, 0.26), col2: qMix(R.col2, R.deep, 0.3), deep: R.deep, stone: qMix(R.stone, R.col, 0.55) } : R; for (const s of QRock.cliff(c, t, x0, y0, x1, y1, { B: 78, W: 52, seed: o.far ? 5 : 2, tuft: 'snow', tufts: o.far ? 0.3 : 0.5, lichen: false })) void s; },
  // rock outside the mountain, ice inside it, and a torn line where the one lies against the other
  stuff(c, P, o = {}) {
    const x0 = P.X, x1 = P.X + P.W, y0 = P.Y, y1 = P.Y + P.W, R = ICE_RIDES, cut = [R[0].mouth, R[3].mouth].find(x => x > x0 - 70 && x < x1 + 70);
    if (o.lake) return this.ice(c, x0, y0, x1, y1, ICE_TONES[4]); if (cut === undefined) return iceIsRock((x0 + x1) / 2) ? this.rock(c, x0, y0, x1, y1, o) : this.ice(c, x0, y0, x1, y1);
    const s = cut === R[0].mouth ? 1 : -1, X = y => cut + 26 * Quill.n1(5, y * 0.013) + 13 * Quill.n1(6, y * 0.05) + s * 22, L = []; for (let y = Math.floor(y0 / 9) * 9 - 9; y <= y1 + 9; y += 9) L.push([X(y), y]); this.rock(c, x0, y0, x1, y1, o);
    const Q = Quill.path(g => { L.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); const far = s > 0 ? x1 + 9 : x0 - 9; g.lineTo(far, y1 + 9); g.lineTo(far, y0 - 9); g.closePath(); }), op = c.globalCompositeOperation; c.globalCompositeOperation = 'source-over'; const e = Quill.cut(c, Q); this.ice(e, x0, y0, x1, y1); c.globalCompositeOperation = op; Quill.glue(e); c.globalCompositeOperation = 'source-atop';
    const q = L.flat(); Quill.line(c, q.map((v, i) => (i & 1 ? v : v - s * 4)), 9, 'rgba(18,20,34,0.34)', { a: 0, b: 0, seed: 3 }); Quill.line(c, q, 2, '#1c2232', { a: 0, b: 0, seed: 4, wob: 0.8 });
  },
  inkAt: x => (iceIsRock(x) ? iceRockOf(x).ink : icePal(x).ink), deepAt: x => (iceIsRock(x) ? iceRockOf(x).deep : icePal(x).deep), liteAt: x => (iceIsRock(x) ? iceRockOf(x).lite : icePal(x).lite),

  /* ----- icicles along a ceiling y = f(x): each one placed by its own x ----- */
  icicles(c, x0, x1, f, len, P, sd = 1) {
    const h = this.h, V = Quill.sight(c), L = [], I = [], H = []; for (let i = Math.ceil(x0 / 7); i * 7 < x1; i++) { const x = i * 7 + 5 * h(i, sd + 1), u = h(i, sd + 2); if (u > 0.78 || x < V[0] - 20 || x > V[2] + 20) continue; const z = h(i, sd + 3), big = z > 0.84, l = len * (big ? 0.75 + 0.6 * u : 0.16 + 0.42 * z), w = big ? 3.4 + len * 0.055 : 2 + l * 0.1, room = typeof f.room === 'function' ? f.room(x) : 1e9; const l2 = Math.min(l, room * 0.42); if (l2 > 3) L.push([x, f(x), l2, w, u]); }
    L.sort((a, b) => a[2] - b[2]); for (const [x, y, l, w, u] of L) {
      const Q = Quill.path(g => { g.moveTo(x - w, y - 3); g.quadraticCurveTo(x - w * 0.55, y + l * 0.35, x - w * 0.2, y + l * 0.72); g.lineTo(x + (u - 0.4) * 2, y + l); g.quadraticCurveTo(x + w * 0.45, y + l * 0.5, x + w, y - 3); g.closePath(); }); const g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, qMix(P.body, P.lite, 0.35)); g.addColorStop(0.6, P.lite); g.addColorStop(1, P.cap); Quill.fill(c, Q, g);
      c.fillStyle = Brush.a(P.deep, 0.32); c.beginPath(); c.moveTo(x - w, y - 3); c.quadraticCurveTo(x - w * 0.55, y + l * 0.35, x - w * 0.2, y + l * 0.72); c.lineTo(x + (u - 0.4) * 2, y + l); c.quadraticCurveTo(x - w * 0.1, y + l * 0.4, x - w * 0.25, y - 3); c.fill(); H.push([x + w * 0.42, y + 1, x + w * 0.24, y + l * 0.45, x + w * 0.1, y + l * 0.7]);
      I.push([x - w, y - 2, x - w * 0.55, y + l * 0.35, x - w * 0.2, y + l * 0.72, x + (u - 0.4) * 2, y + l], [x + (u - 0.4) * 2, y + l, x + w * 0.42, y + l * 0.5, x + w, y - 2]); if (w > 5) for (let k = 1; k < 4; k++) I.push([x - w * 0.5, y + l * k * 0.14, x + w * 0.1, y + l * k * 0.14 + 2]);
    }
    Quill.lines(c, H, 1.2, Brush.a(P.cap, 0.9), { wob: 0, seed: 3 }); Quill.lines(c, I, 1, Brush.a(P.ink, 0.85), { wob: 0.15, seed: 5, a: 0.05, b: 0.2 });
  },
  /* ----- a slick floor of ice from x0 to x1 at y ----- */
  floor(c, x0, x1, y, P) {
    const n = Quill.n1, V = Quill.sight(c), a = Math.max(x0, V[0] - 12), b = Math.min(x1, V[2] + 12); if (b <= a) return; const low = x => y + 8 + 3 * n(5, x * 0.05) + 2 * n(6, x * 0.16), band = (u, v) => { c.beginPath(); for (let x = a; x < b; x += 5) c.lineTo(x, u(x)); c.lineTo(b, u(b)); c.lineTo(b, v(b)); for (let x = b; x > a; x -= 5) c.lineTo(x, v(x)); c.lineTo(a, v(a)); c.closePath(); c.fill(); };
    c.fillStyle = Brush.a(P.deep, 0.3); band(low, x => low(x) + 6); c.fillStyle = qMix(P.cap2, P.body, 0.12); band(() => y - 1.6, low); c.fillStyle = qMix(P.cap2, P.cap, 0.55); band(() => y - 1.6, x => y + 4.4 + 1.2 * n(8, x * 0.09)); c.fillStyle = P.cap; band(() => y - 1.6, x => y + 1.5 + 0.5 * n(9, x * 0.1));
    const S = [], E = [], M = []; for (let i = Math.floor(a / 30); i * 30 < b + 20; i++) { const u = this.h(i, Math.round(y) + 7), x = i * 30 + u * 20; if (x < x0 + 8 || x > x1 - 18) continue; if (u < 0.62) for (let k = 0; k < 2 + (u * 4 | 0); k++) S.push([x + k * 5 + 5, y + 2.4, x + k * 5 - 1, y + 7.6]); if (u > 0.3) M.push([x, y + 3.6, x + 8 + 9 * u, y + 3.3]); }
    for (let i = Math.floor(a / 40) - 1; i * 40 < b + 40; i++) { const q = [], u = this.h(i, Math.round(y) + 9); for (let x = i * 40; x <= i * 40 + 30 + 12 * u; x += 5) if (x >= x0 && x <= x1) q.push(x, low(x)); if (q.length > 3) E.push(q); }
    Quill.lines(c, S, 1.5, Brush.a('#ffffff', 0.75), { wob: 0.1, seed: 3 }); Quill.lines(c, M, 0.8, Brush.a(P.ink, 0.4), { wob: 0.2, seed: 4 }); Quill.lines(c, E, 1.1, Brush.a(P.ink, 0.7), { wob: 0.2, seed: 6 }); const top = []; for (let i = Math.floor(a / 80); i * 80 < b; i++) top.push([Math.max(x0, i * 80 - 1), y - 1.8, Math.min(x1, i * 80 + 81), y - 1.8]); Quill.lines(c, top.filter(q => q[2] > q[0]), 1.5, P.ink, { wob: 0.3, seed: 8, a: 0, b: 0 });
  },

  /* ----- frozen in: laid on like a glaze, milky ice and scratches over it ----- */
  frozen(c, kind, x, y, s, P, room = 1e9) { // room: how far the light round it may reach
    const r = Math.min(165 * s, room), g = c.createRadialGradient(x, y - 44 * s, 10, x, y - 44 * s, r); g.addColorStop(0, Brush.a(P.lite, 0.62)); g.addColorStop(0.55, Brush.a(P.lite, 0.32)); g.addColorStop(1, Brush.a(P.lite, 0)); c.fillStyle = g; c.fillRect(x - 170 * s, y - 210 * s, 340 * s, 340 * s);
    const k = c.getTransform().a, X0 = x - 175 * s, Y0 = y - 165 * s, cv = document.createElement('canvas'), pure = Quill.pure; cv.width = Math.ceil(350 * s * k); cv.height = Math.ceil(200 * s * k); const e = cv.getContext('2d'); e.setTransform(k, 0, 0, k, -X0 * k, -Y0 * k); e.lineCap = e.lineJoin = 'round'; // (on a sheet of its own: the pen leaves no line where paint only falls on paint)
    const w = Quill.wrap(e); Quill.pure = false; w.pen = 1; w.save(); w.translate(x, y); ICE_FROZEN[kind](w, s); w.restore(); Quill.pure = pure; c.globalAlpha = 0.9; c.drawImage(cv, X0, Y0, cv.width / k, cv.height / k); c.globalAlpha = 1; const m = c.createRadialGradient(x, y - 40 * s, Math.min(20 * s, r * 0.2), x, y - 40 * s, Math.min(170 * s, room)); m.addColorStop(0, Brush.a(qMix(P.body, P.lite, 0.4), 0.12)); m.addColorStop(0.7, Brush.a(P.body, 0.24)); m.addColorStop(1, Brush.a(P.body, 0)); c.fillStyle = m; c.fillRect(x - 180 * s, y - 220 * s, 360 * s, 380 * s);
    const L = [], h = this.h, a = Math.round(x), b = Math.round(y); for (let i = 0; i < 9; i++) { const X = x + (h(a + i, b) - 0.5) * 220 * s, Y = y - h(a, b + i) * 120 * s, l = (14 + 30 * h(a + i, b + 3)) * s; L.push([X, Y, X + l * 0.8, Y - l]); } Quill.lines(c, L, 2, Brush.a(P.cap, 0.55), { wob: 0.5, seed: 4 });
  },

  /* ----- the land: caves, slopes, banks, the roof over a ride ----- */
  cave(k) {
    const M = this._c || (this._c = []); if (M[k]) return M[k]; const D = ICE_ROOMS[k], ox = D.x * T, oy = D.y * T, sol = iceCaveSolid(k), loops = iceOutline(sol, k ? -4 : -40, k ? -60 : 0, D.w + 4, D.h + 60).map(s => icePts(s, k ? 5 : 0).map(p => [p[0] + ox, p[1] + oy, p[2]]));
    const cells = []; for (let j = 0; j < D.h; j++) { let run = null; for (let i = k ? -4 : -9; i < D.w + 4; i++) { const on = sol(i, j) && !sol(i, j - 1) && j > 0, snow = i < 1 && !k || (D.map[j][i < 1 && D.map[j][1] === 'n' ? 1 : clamp(i, 0, D.w - 1)] === 'n'); if (!on) { run = null; continue; } if (!run || run.snow !== snow) cells.push(run = { x0: i, x1: i + 1, j, snow, l: sol(i - 1, j - 1) || sol(i - 1, j), r: false }); run.x1 = i + 1; run.r = sol(i + 1, j - 1); } }
    return (M[k] = InkLand.make({ id: 'ice-cave' + k, shape: InkLand.loops(loops), flat: x => (k ? icePal(x).body : ICE_ROCK[0].col), reach: 60, x0: k ? ox : -200, x1: ox + D.w * T, own: [k ? ox : -1e9, ox + D.w * T], next: () => [k && [k - 1, -1e9, ox], [k, ox + D.w * T, 1e9]].filter(Boolean).flatMap(([q, a, b]) => { const L = iceLand(q); return [[L.land.shape, a, b], ...(L.roof ? [[L.roof.shape, a, b]] : [])]; }), paint: (c, P) => this.cavePaint(c, P, k, D, sol, cells) }));
  },
  cavePaint(c, P, k, D, sol, cells) {
    const ox = D.x * T, oy = D.y * T, A = this.deepAt(P.X), B = this.deepAt(P.X + P.W), pal = k ? icePal(P.X + P.W / 2) : ICE_TONES[0], ink = k ? pal.ink : ICE_ROCK[0].ink; InkLand.body(c, P, pal.body); this.stuff(c, P); if (k) for (const [kind, x, y, s] of ICE_INSIDE[k]) { const X = ox + x * T, Y = oy + y * T; if (s && X > P.X - 220 && X < P.X + P.W + 220 && Y > P.Y - 200 && Y < P.Y + P.W + 260) { this.frozen(c, kind, X, Y, s, pal, Math.min(X - ox, ox + D.w * T - X)); c.globalCompositeOperation = 'source-atop'; } }
    InkLand.dark(c, P, [A, B], k ? 0.8 : 0.7, k ? 1 : 0.8); if (k) { InkLand.rim(c, P, pal.lite, pal.deep); InkLand.hatch(c, P, ink); } InkLand.over(c); InkLand.contour(c, P, ink, 2.2, s => s.k !== 0);
    const at = (i, j) => cells.find(q => q.j === j && i >= q.x0 && i < q.x1), slick = (i, j) => { const q = at(i, j); return !!q && !q.snow; }, snowy = (i, j) => { const q = at(i, j); return !!q && q.snow; }; // (snow thins out over the slick floor next to it)
    if (k) for (let j = 0; j <= D.h; j++) { let a = null; for (let i = -4; i <= D.w + 4; i++) { const on = sol(i, j - 1) && !sol(i, j); if (on && a === null) a = i; if (!on && a !== null) { const y = oy + j * T, f = () => y - 2; f.room = x => { const q = Math.floor((x - ox) / T); let r = 0; while (r < 9 && !sol(q, j + r)) r++; return r * T; }; if (y > P.Y - 90 && y < P.Y + P.W + 40) this.icicles(c, ox + a * T + 6, ox + i * T - 6, f, 40, pal, j); a = null; } } }
    for (const q of cells) { const y = oy + q.j * T, x0 = ox + q.x0 * T, x1 = ox + q.x1 * T; if (y < P.Y - 40 || y > P.Y + P.W + 30 || x1 < P.X - 20 || x0 > P.X + P.W + 20) continue; if (q.snow) continue;
      // where the cave opens into a ride, the ride's own snow runs on into it and thins out on the slick floor (no seam between the two pictures)
      const l = k && q.x0 < 0, r = q.x1 > D.w, L = ox, R = ox + D.w * T, as = x => iceSnowOf(Math.floor(x / InkLand.CH) * InkLand.CH + InkLand.CH / 2); this.floor(c, l ? L + 56 : x0 - (snowy(q.x0 - 1, q.j) ? 22 : 0), r ? R - 56 : x1 + (snowy(q.x1, q.j) ? 22 : 0), y, k ? pal : ICE_TONES[0]);
      if (l) InkLand.snow(c, [[L - 80, y], [L + 94, y]], Object.assign({ d: 13, open: [true, false], thin: 50, seed: 3 }, as(L - 1))); if (r) InkLand.snow(c, [[R - 94, y], [R + 80, y]], Object.assign({ d: 13, open: [false, true], thin: 50, seed: 3 }, as(R + 1))); }
    for (const q of cells) { const y = oy + q.j * T, x0 = ox + q.x0 * T, x1 = ox + q.x1 * T; if (y < P.Y - 40 || y > P.Y + P.W + 30 || x1 < P.X - 30 || x0 > P.X + P.W + 30) continue; const S = k ? iceSnowOf(x0) : ICE_ROCK[0].snow; if (q.snow) { const a = slick(q.x0 - 1, q.j), b = slick(q.x1, q.j); InkLand.snow(c, [[x0 - (a ? 34 : q.l ? 0 : 4), y], [x1 + (b ? 34 : 4), y]], Object.assign({ d: 12, thin: a || b ? 34 : 14 }, S)); }
      // snow blown into the corners
      if (k) for (const [on, x, s] of [[q.l, x0, -1], [q.r, x1, 1]]) if (on && sol(s < 0 ? q.x0 - 1 : q.x1, q.j - 1)) { const Q = Quill.path(g => { g.moveTo(x + s * 3, y - 15); g.quadraticCurveTo(x - s * 3, y - 4, x - s * 22, y + 0.6); g.lineTo(x + s * 3, y + 2); g.closePath(); }); Quill.fill(c, Q, S.mid); Quill.lines(c, [[x + s * 1, y - 14, x - s * 5, y - 5, x - s * 21, y]], 1.2, S.ink, { smooth: true, wob: 0.2 }); c.fillStyle = S.white; c.beginPath(); c.moveTo(x + s * 2, y - 11); c.quadraticCurveTo(x - s * 2, y - 3.5, x - s * 15, y); c.lineTo(x + s * 2, y); c.fill(); } }
  },
  // kind: 'land', 'bank' (the ridge behind it) or 'roof'; from: the outlines js/crag.js made (iceLand)
  slope(kind, k, crag) {
    const R = ICE_RIDES[k], far = kind === 'bank', lakeX = R.lake ? R.land[R.land.length - 1].x0 - 60 : 1e9;
    return InkLand.make({ id: 'ice-' + kind + k, shape: InkLand.of(crag), flat: x => (iceIsRock(x) ? iceRockOf(x).col : icePal(x).body), reach: far ? 215 : 70, x0: R.x0 - 60, x1: R.x1 + (R.lake ? 900 : 60), own: [R.x0, R.lake ? 1e9 : R.x1], next: () => (far ? [] : [k, k + 1].filter(q => ICE_ROOMS[q]).map(q => [this.cave(q).shape, ICE_ROOMS[q].x * T, (ICE_ROOMS[q].x + ICE_ROOMS[q].w) * T])), paint: (c, P) => {
      const mid = P.X + P.W / 2, lake = !far && P.X + P.W > lakeX,  ink = lake ? ICE_TONES[4].ink : this.inkAt(mid), A = lake ? ICE_TONES[4].deep : this.deepAt(P.X), B = lake ? ICE_TONES[4].deep : this.deepAt(P.X + P.W);
      InkLand.body(c, P, ICE_TONES[0].body); this.stuff(c, P, { far, lake }); if (!far && !lake) this.under(c, P, R, crag); if (far) { c.fillStyle = Brush.a(A, 0.3); c.fillRect(P.X, P.Y, P.W, P.W); } InkLand.dark(c, P, [A, B], far ? 0.9 : 0.8, far ? 0.8 : 1); InkLand.rim(c, P, this.liteAt(mid), A, far ? 0.6 : 1); InkLand.hatch(c, P, ink); InkLand.over(c); InkLand.contour(c, P, ink, far ? 1.7 : 2.3, kind === 'roof' ? null : s => -s.ny < 0.5);
      if (kind === 'roof') { const pal = icePal(clamp(mid, R.x0 + 400, 1e9)); for (const r of P.runs) { let a = r[0], b = r[r.length - 1]; if (a.x0 > b.x1) [a, b] = [b, a]; const f = x => { for (const s of r) if (x >= Math.min(s.x0, s.x1) - 0.1 && x <= Math.max(s.x0, s.x1) + 0.1) return s.y0 + (s.y1 - s.y0) * (x - s.x0) / (s.x1 - s.x0 || 1) - 1; return -1e5; }; this.icicles(c, Math.min(a.x0, b.x0) + 8, Math.max(a.x1, b.x1) - 8, f, 66, pal, 60 + k); } }
      const grow = crag.grow().filter(q => q.x > P.X - 215 && q.x < P.X + P.W + 215 && q.y > P.Y - 130 && q.y < P.Y + P.W + 215 && (kind === 'roof' || Math.min(q.x - iceOpen(k)[0], iceOpen(k)[1] - q.x) > q.s * 0.75)).sort((a, b) => a.y - b.y); if (kind === 'roof') for (const q of grow) this.grown(c, q, k, true); else for (const q of grow) if (q.s > 60) this.grown(c, q, k);
      if (kind !== 'roof') for (const t of InkLand.tops(P, 0.5)) InkLand.snow(c, t, Object.assign({ d: far ? 10 : lake ? 7 : 13, open: [true, true], seed: far ? 6 : 3 }, lake ? { white: ICE_TONES[4].cap, mid: '#c9e2e0', shade: '#7fb0c0', ink: ICE_TONES[4].ink } : iceSnowOf(mid)));
      if (kind !== 'roof') for (const q of grow) if (q.s <= 60) this.grown(c, q, k);
    } });
  },
  // what lies in the ice under a slope
  under(c, P, R, crag) {
    for (let i = Math.floor((P.X - 240) / 560); i * 560 < P.X + P.W + 240; i++) { const h = this.h, x = i * 560 + 340 * h(i, 5), a = rideCurveY(ICE_RIDES.indexOf(R), x), s = 0.62 + 0.3 * h(i, 7), y = a + 120 + 70 * h(i, 6) + 60 * s; if (!a || h(i, 8) > 0.72 || iceIsRock(x - 170) || iceIsRock(x + 170) || R.things.some(t => t.t === 'gap' && Math.abs(t.x - x) < t.w / 2 + 190) || R.slabs.some(t => x > t.x0 - 190 && x < t.x1 + 190) || !InkLand.solid({ path: crag.path() }, x - 90, y - 20) || !InkLand.solid({ path: crag.path() }, x + 90, y - 20)) continue; const kind = ['bones', 'mammoth', 'junk', 'cave', 'ship'][(h(i, 9) * 4.99) | 0]; this.frozen(c, kind, x, y, kind === 'cave' ? s * 1.1 : s, icePal(x)); c.globalCompositeOperation = 'source-atop'; }
  },
  grown(c, q, k, down) {
    const R = Brush.rng(q.seed), rock = iceIsRock(q.x); if (!rock && !down && q.s > 60 && q.seed % 4) return; const w = Quill.wrap(c), gems = ['#8cc6d8', '#7fb0d4', '#d88a88', '#dba568', '#83c3a4', '#dcc276']; c.save(); c.translate(q.x, q.y);
    if (rock && q.s > 60) { const n = q.x > ICE_RIDES[2].x0; QB.tree(c, 0, 7, q.s, n ? { leaf: '#33584f', dark: '#16303a', trunk: '#3a3036', snow: '#d5e6e8' } : { leaf: '#5d7f63', dark: '#2f4d50', trunk: '#5a4438', snow: '#fbf4e8' }, q.seed % 97, 'pine'); }
    else if (rock) { QB.rock(c, 0, 5, q.s * 0.7, { mid: q.x > ICE_RIDES[2].x0 ? '#5f7282' : '#8f8a88', snow: q.x > ICE_RIDES[2].x0 ? '#dce9ea' : '#fbf4e8' }, q.seed % 89); }
    else { c.rotate(down ? q.a + Math.PI : q.a); w.pen = 0.9; if (down) w.scale(1, 1); iceCrystals(w, 0, down ? -4 : 5, q.s * (down ? 0.9 : 0.8), q.x > ICE_RIDES[2].x0 - 200 && q.x < ICE_ROOMS[3].x * T - 300 ? R.pick(gems) : icePal(q.x).cap2, R, 3 + R.int(0, 2), down ? -1 : 1); }
    c.restore();
  },
};
