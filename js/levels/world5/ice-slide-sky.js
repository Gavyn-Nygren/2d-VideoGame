/* Pip & Bo - Level 5-3 Ice Slide: what is far away. Six painted backdrops from the top of the mountain at dawn, through the
   ice caves inside it, down to the fjord under the northern lights, the light of each (ICE_LIGHT), and where one ends and
   the next begins (iceZones). The rules are in ice-slide.js, everything near is in ice-slide-view.js and ice-slide-cast.js. */
'use strict';

/* ---------- painters ---------- */
// a pine with snow on its branches; x, y = its foot, s = its height
function icePine(c, x, y, s, seed = 1, o = {}) { Brush.tree(c, x, y, s, { leaf: o.leaf || '#5d7f63', dark: o.dark || qMix(o.leaf || '#5d7f63', '#1c2a3a', 0.5), trunk: o.trunk || '#5a4438', snow: o.snow || '#fbf4e8' }, seed, 'pine'); }
// a cluster of crystals that grows from x, y: up, or down from a ceiling (up = -1). The light comes from the right
function iceCrystals(c0, x, y, s, col, R, n = 5, up = 1) {
  const c = Quill.raw(c0), T2 = v => Quill.tone(v), q = []; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0; q.push([u + R(-0.1, 0.1), R(0.5, 1) * (1 - Math.abs(u) * 0.42), R(0.13, 0.22), R.int(1, 90)]); } q.sort((a, b) => b[1] * (1 - Math.abs(b[0]) * 0.4) - a[1] * (1 - Math.abs(a[0]) * 0.4));
  const dk = T2(qMix(col, '#1a2440', 0.62)), md = T2(qMix(col, '#2c3c5c', 0.24)), lt = T2(qMix(col, '#fffaf0', 0.5)), ink = T2(qMix(col, '#141828', 0.86)), lw = clamp(s * 0.022, 0.8, 1.9);
  for (const [u, h, w, sd] of q) {
    const W2 = w * s * 0.62, L = h * s, f = u * 0.6 * up + (up < 0 ? 3.1416 : 0), side = Math.cos(f) >= 0 ? 1 : -1, tip = W2 * (0.2 + 0.5 * Quill.n1(sd, 1)); c.save(); c.translate(x + u * s * 0.36, y); c.rotate(f); c.scale(side, 1); // (its right side stays in the light)
    const sh = L * 0.76, m = -W2 * 0.18, P = [[-W2 * 0.86, 6], [-W2, -sh * 0.96], [tip, -L], [W2, -sh * 1.02], [W2 * 0.82, 6]], face = (pts, k) => { c.fillStyle = k; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); };
    face(P, md); face([[-W2 * 0.86, 6], [-W2, -sh * 0.96], [tip, -L], [m, -sh * 0.84], [m, 6]], dk); face([[m, -sh * 0.84], [tip, -L], [W2, -sh * 1.02], [W2 * 0.45, -sh * 0.8]], lt); face([[W2 * 0.45, 6], [W2 * 0.45, -sh * 0.8], [W2, -sh * 1.02], [W2 * 0.82, 6]], lt);
    const g = c.createLinearGradient(0, 6, 0, -L * 0.5); g.addColorStop(0, Brush.a(dk, 0.75)); g.addColorStop(1, Brush.a(dk, 0)); face(P, g); const H2 = []; for (let i = 0; i < 7; i++) { const Y = -L * (0.06 + 0.09 * i); H2.push([-W2 * 0.92, Y, m - W2 * 0.1, Y - W2 * 0.7]); } Quill.lines(c, H2, lw * 0.6, Brush.a(ink, 0.6), { wob: 0.1, seed: sd, a: 0, b: 0.6 });
    Quill.lines(c, [[m, 2, m, -sh * 0.84, tip, -L], [m, -sh * 0.84, W2 * 0.45, -sh * 0.8, W2, -sh * 1.02], [W2 * 0.45, 0, W2 * 0.45, -sh * 0.8]], lw * 0.7, Brush.a(ink, 0.75), { wob: 0.2, seed: sd + 1 }); Quill.lines(c, [[m + lw * 1.3, -L * 0.1, m + lw * 1.3, -sh * 0.76], [W2 * 0.45 + lw, -L * 0.2, W2 * 0.45 + lw, -sh * 0.72]], lw * 0.8, 'rgba(255,252,240,0.85)', { wob: 0.2, seed: sd + 2 });
    Quill.lines(c, [P.flat()], lw * 1.25, ink, { wob: 0.3, seed: sd + 3, a: 0.1, b: 0.1 }); c.restore();
  }
}
const iceFarInk = (P, k = 0.62) => Quill.tone(qMix(P.deep, '#0c1020', k));
// a wall deep in the ice, hollowed out by old meltwater: cup beside cup, each with a dark lip and light on its lower half.
// glow: [x, y, r, colour], where daylight or fire shines through
function iceFacets(c0, w, y0, y1, cell, P, R, glow = []) {
  const c = Quill.raw(c0), T2 = v => Quill.tone(v), n1 = Quill.n1, h = (i, j) => ICE_INK.h(i, j), ink = iceFarInk(P, 0.5), shine = (x, y) => { let k = 0, col = P.lite; for (const [gx, gy, r, gc] of glow) { const q = 1 - Math.hypot(x - gx, (y - gy) * 0.85) / r; if (q > k) { k = q; col = gc; } } return [k, col]; };
  const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, T2(P.deep)); g.addColorStop(0.45, T2(qMix(P.deep, P.mid, 0.72))); g.addColorStop(1, T2(qMix(P.deep, P.mid, 0.3))); c.fillStyle = g; c.fillRect(0, y0, w, y1 - y0);
  for (const [x, y, r, col] of glow) { const q = c.createRadialGradient(x, y, 0, x, y, r * 1.15); q.addColorStop(0, Brush.a(T2(col), 0.9)); q.addColorStop(0.45, Brush.a(T2(qMix(col, P.mid, 0.4)), 0.55)); q.addColorStop(1, Brush.a(T2(P.mid), 0)); c.fillStyle = q; c.fillRect(0, y0, w, y1 - y0); }
  const B = Quill.brush(c), lip = [], lit = [], HA = [], cw = cell * 1.5, ch = cell * 0.62; for (let j = -1; j * ch < y1 - y0 + ch; j++) for (let i = -1; i * cw < w + cw; i++) {
    const u = h(i, j + 700), v = h(i + 300, j), z = h(i + 80, j + 90), x = (i + (j & 1) * 0.5 + (u - 0.5) * 0.4) * cw, y = y0 + (j + (v - 0.5) * 0.5) * ch, [k, gc] = shine(x, y), a = 0.13 * n1(5, x * 0.004 + y * 0.003) + (z - 0.5) * 0.3, W2 = cw * (0.42 + 0.22 * z), H2 = ch * (0.4 + 0.2 * u), base = qMix(P.deep, P.mid, 0.2 + 0.55 * v), lo = k > 0 ? qMix(base, gc, clamp(k * 1.25, 0, 0.9)) : base;
    for (let q = 0; q < 5; q++) { const t = q / 4 - 0.5; B.dab(x + t * W2 * 0.8, y - H2 * 0.42 + Math.abs(t) * H2 * 0.7, a + t * 0.9, W2 * 0.7, 0.34, T2(qMix(lo, P.deep, 0.42 + 0.2 * z)), 1 + (q + i & 3), 0.4); B.dab(x + t * W2 * 1.1, y + H2 * 0.5 - Math.abs(t) * H2 * 0.5, a - t * 0.8, W2 * 0.7, 0.3, T2(qMix(lo, k > 0.1 ? gc : P.lite, 0.18 + 0.3 * z)), 1 + (q + j & 3), 0.42); }
    const arc = (dx, dy, s, rise) => { const q = []; for (let m = 0; m <= 8; m++) { const t = m / 8 * 2 - 1; q.push(x + dx + t * W2 * s, y + dy + a * t * W2 - (1 - t * t) * H2 * rise); } return q; }; if (z < 0.82) lip.push(arc(0, -H2 * 0.12, 1, 0.72)); if (u > 0.55) lit.push(arc(2, H2 * 0.95, 0.62, -0.5)); if (v < 0.36 && k < 0.45) for (let m = 0; m < 7; m++) { const t = m / 6 * 1.3 - 0.8, X = x + t * W2 * 0.8, Y = y - (1 - t * t) * H2 * 0.6; HA.push([X, Y, X - 3, Y + 7 + 7 * h(i + m, j)]); }
  } B.done(); Quill.lines(c, lip, 1.3, Brush.a(ink, 0.42), { wob: 0.5, seed: 3 }); Quill.lines(c, HA, 0.8, Brush.a(ink, 0.3), { wob: 0.2, seed: 4, a: 0, b: 0.7 }); Quill.lines(c, lit, 1.5, Brush.a(T2(P.lite), 0.36), { wob: 0.4, seed: 5 });
  // long cracks that run up through all of it
  const C1 = []; for (let i = 0; i < w / 150; i++) { let x = R(0, w), y = R(y0, y1), a = R(-2.2, -0.9); const q = [x, y]; for (let k = 0; k < 11; k++) { a += R(-0.5, 0.5); x += Math.cos(a) * 21; y += Math.sin(a) * 21; q.push(x, y); } C1.push(q); } Quill.lines(c, C1.map(q => q.map((v, i) => v + (i & 1 ? 1.6 : 1.2))), 1.3, Brush.a(T2(P.lite), 0.4), { wob: 0.5, seed: 7, each: true }); Quill.lines(c, C1, 1.2, Brush.a(ink, 0.5), { wob: 0.5, seed: 7, each: true });
}
// a pillar of ice from the roof to the floor: it ran down as water, so it is all folds, with drips where it swells
function icePillar(c0, x, y0, y1, w, P, R, o = {}) {
  const c = Quill.raw(c0), T2 = v => Quill.tone(v), n = 26, a = R(0, 60), ph = R(0, 6), sd = R.int(1, 90), H2 = y1 - y0, ink = iceFarInk(P), m = u => 0.4 + 0.6 * Math.pow(Math.abs(u * 2 - 1), 2.4) + 0.05 * Quill.n1(sd, u * 9), mid = u => x + Math.sin(u * 5.2 + ph) * w * 0.07 + Quill.n1(sd + 1, u * 6) * w * 0.04, at = (u, s) => [mid(u) + w * m(u) * 0.5 * s * (1 + 0.05 * Quill.n1(sd + 2, u * 22 + s * 3)), y0 + H2 * u];
  const N = 11, S = []; for (let k = 0; k <= N; k++) { const s = -1 + 2 * k / N + (k && k < N ? R(-0.07, 0.07) : 0); S.push(s); } const strip = (s0, s1) => Quill.path(g => { for (let i = 0; i <= n; i++) { const p = at(i / n, s0); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } for (let i = n; i >= 0; i--) { const p = at(i / n, s1); g.lineTo(p[0], p[1]); } g.closePath(); });
  const tone = s => { const k = clamp(0.62 - Math.abs(s - 0.42) * 0.72, 0, 1); return k > 0.36 ? qMix(P.mid, P.lite, (k - 0.36) * 2.4) : qMix(P.deep, P.mid, 0.25 + k * 2); }; Quill.fill(c, strip(-1, 1), T2(P.mid)); for (let k = 0; k < N; k++) Quill.fill(c, strip(S[k], S[k + 1] + 0.012), T2(qMix(tone((S[k] + S[k + 1]) / 2), k & 1 ? P.deep : P.lite, 0.05 + 0.12 * R())));
  const B = Quill.brush(c); for (let i = 0; i < H2 * w / 900; i++) { const u = R(), s = R(-0.86, 0.86), p = at(u, s), q = at(Math.min(1, u + 0.04), s); B.dab(p[0], p[1], Math.atan2(q[1] - p[1], q[0] - p[0]), R(30, 74), 0.13, T2(qMix(tone(s), R() < 0.5 ? P.lite : P.deep, 0.22)), R.int(1, 4), 0.42); } B.done();
  const F = [], HL = [], line = (s, a0, b0) => { const q = []; for (let i = Math.round(a0 * n); i <= Math.round(b0 * n); i++) q.push(...at(i / n, s)); return q; }; for (let k = 1; k < N; k++) { const a0 = R(0, 0.3); F.push(line(S[k], a0, R(a0 + 0.2, 1))); if (R() < 0.5) F.push(line(S[k] + 0.05, R(0.5, 0.7), R(0.8, 1))); } for (const s of [0.34, 0.5, 0.62]) { const a0 = R(0, 0.5); HL.push(line(s, a0, a0 + R(0.15, 0.4))); }
  Quill.lines(c, F.filter(q => q.length > 5), 1, Brush.a(ink, 0.5), { wob: 0.4, seed: sd }); Quill.lines(c, HL, 2.2, Brush.a(T2(qMix(P.lite, '#ffffff', 0.6)), 0.75), { wob: 0.4, seed: sd + 1 });
  // where it swells it drips, and hatching on its dark side
  const D = [], HA = []; for (let i = 0; i < 3; i++) { const u = R(0.16, 0.42), q = []; for (let k = 0; k <= 8; k++) { const s = -0.95 + 1.9 * k / 8, p = at(u, s); q.push(p[0], p[1] + (1 - s * s) * 6); } F.length = 0; D.push(q); if (!o.plain) ICE_INK.icicles(c, Math.min(q[0], q[16]) + 2, Math.max(q[0], q[16]) - 2, X => y0 + H2 * u + 4, w * 0.2, { body: T2(P.mid), deep: T2(P.deep), lite: T2(P.lite), cap: T2(qMix(P.lite, '#ffffff', 0.5)), ink }, sd + i); } for (let i = 0; i < 26; i++) { const u = (i + R(0, 0.6)) / 26, p = at(u, -0.95), q = at(u, -0.55 - 0.2 * R()); HA.push([p[0], p[1], q[0], q[1] + 7]); }
  Quill.lines(c, D, 1.2, Brush.a(ink, 0.55), { wob: 0.4, seed: sd + 2 }); Quill.lines(c, HA, 0.9, Brush.a(ink, 0.4), { wob: 0.2, seed: sd + 3, a: 0, b: 0.7 }); Quill.lines(c, [line(-1, 0, 1), line(1, 0, 1)], o.lw || 1.6, Brush.a(ink, o.a || 0.85), { wob: 0.4, seed: sd + 4, a: 0, b: 0 });
}
// a hem of icicles hanging from the line y = f(x)
function iceFringe(c0, x0, x1, f, len, P, R) { const T2 = v => Quill.tone(v); ICE_INK.icicles(Quill.raw(c0), x0, x1, f, len, { body: T2(P.mid), deep: T2(P.deep), lite: T2(P.lite), cap: T2(qMix(P.lite, '#ffffff', 0.55)), ink: iceFarInk(P, 0.7) }, 7 + R.int(0, 40)); }
// the roof (y above f) or the floor (y below f) of a far cave: a body of ice with a painted lip and the pen along its edge
function iceShore(c0, w, f, P, R, o = {}) {
  const c = Quill.raw(c0), T2 = v => Quill.tone(v), ink = iceFarInk(P), roof = !!o.roof, end = roof ? -170 : H + 10, d = roof ? -1 : 1, Q = Quill.path(g => { g.moveTo(-4, end); for (let x = -4; x <= w + 8; x += 6) g.lineTo(x, f(x)); g.lineTo(w + 8, end); g.closePath(); }), slope = x => Math.atan2(f(x + 10) - f(x - 10), 20);
  const top = roof ? 0 : 400, g = c.createLinearGradient(0, roof ? 90 : top + 30, 0, roof ? -40 : end); g.addColorStop(0, T2(roof ? qMix(P.deep, P.mid, 0.45) : qMix(P.mid, P.lite, 0.3))); g.addColorStop(0.35, T2(roof ? P.deep : qMix(P.mid, P.deep, 0.35))); g.addColorStop(1, T2(P.deep)); Quill.fill(c, Q, g);
  const e = Quill.cut(c, Q), B = Quill.brush(e); for (let i = 0; i < w / 5; i++) { const x = R(0, w), u = R(), D = 4 + 90 * u * u; Brush.wrap(w, x, 60, X => B.dab(X, f(x) + d * D, slope(x) + R(-0.12, 0.12), R(40, 100), 0.2, T2(u < 0.25 ? P.lite : R() < 0.5 ? P.mid : P.deep), 1 + i % 4, roof ? 0.26 : 0.36)); } B.done(); const L = [], HA = []; for (let i = 0; i < w / 46; i++) { const s = R(0, w - 120), D = 8 + 80 * R() * R(), q = []; for (let x = s; x < s + R(50, 120); x += 10) q.push(x, f(x) + d * (D + 3 * Math.sin(x * 0.05 + i))); L.push(q); } for (let i = 0; i < w / 7; i++) { const x = i * 7 + R(0, 5), u = R(); if (Quill.n1(4, x * 0.012) > -0.1) HA.push([x, f(x) + d * 3, x - 6, f(x) + d * (9 + 13 * u)]); }
  Quill.lines(e, L, 1, Brush.a(ink, 0.42), { wob: 0.4, seed: 4 }); Quill.lines(e, HA, 0.9, Brush.a(ink, 0.36), { wob: 0.2, seed: 6, a: 0, b: 0.7 }); Quill.glue(e); if (!roof) { const S = []; for (let x = -4; x <= w + 8; x += 7) S.push([x, f(x)]); const cap = T2(o.cap || qMix(P.lite, '#ffffff', 0.5)); c.fillStyle = cap; c.beginPath(); S.forEach(p => c.lineTo(p[0], p[1] - 1.5)); S.slice().reverse().forEach(p => c.lineTo(p[0], p[1] + 4.5 + 3 * Quill.n1(8, p[0] * 0.05))); c.fill(); }
  const q = []; for (let x = -4; x <= w + 8; x += 7) q.push(x, f(x) - (roof ? 0 : 1.5)); Quill.line(c, q, 1.6, Brush.a(ink, 0.85), { a: 0, b: 0, seed: 5, wob: 0.5 });
}
// a cleft in the roof of a far cave with the sky in it: this is where a shaft of light comes from
function iceCleft(c0, x, y, w, h, P, col, R) {
  const c = Quill.raw(c0), T2 = v => Quill.tone(v), n = 7, A = [], B = [], ink = iceFarInk(P); for (let i = 0; i <= n; i++) { const u = i / n, k = Math.pow(1 - u, 0.7); A.push([x - w * 0.5 * k + u * 14 + R(-3, 3), y + h * u]); B.push([x + w * 0.5 * k + u * 14 + R(-3, 3), y + h * u]); } const Q = Quill.path(g => { A.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); B.slice(0, -1).reverse().forEach(p => g.lineTo(p[0], p[1])); g.closePath(); });
  const g = c.createRadialGradient(x, y, 0, x, y + h * 0.3, h * 1.5); g.addColorStop(0, Brush.a(T2(col), 0.6)); g.addColorStop(1, Brush.a(T2(col), 0)); c.fillStyle = g; c.fillRect(x - h * 2, y, h * 4, h * 2.2); Quill.fill(c, Q, T2(qMix(col, '#ffffff', 0.45))); const L = []; for (let i = 1; i < n; i++) L.push([A[i][0], A[i][1], A[i][0] - 10 - R(0, 16), A[i][1] + R(2, 12)], [B[i][0], B[i][1], B[i][0] + 8 + R(0, 18), B[i][1] + R(0, 12)]); Quill.lines(c, L, 1, Brush.a(ink, 0.5), { wob: 0.3, seed: 4, a: 0, b: 0.7 }); Quill.lines(c, [A.flat(), B.flat()], 1.6, Brush.a(ink, 0.8), { wob: 0.4, seed: 5 });
}

/* ---------- 1. the top of the mountain at dawn ---------- */
Backdrop.scene('ice1', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#3c6fbe'], [0.3, '#7fa6dc'], [0.52, '#d9c3dc'], [0.68, '#ffcfa8'], [0.84, '#ffe2b0'], [1, '#fff0cc']], { sun: [716, 268, 30, '#ffc46a'], streaks: 9, seed: 4 }); },
  clouds: { n: 6, y: [80, 240], w: [120, 330], pal: { lite: '#fff4e2', mid: '#ffd9bc', dark: '#b59cc4' }, speed: 4, par: 0.03, seed: 9 },
  layers: [
    { par: 0.04, w: 1.5, below: '#b9c6e2', paint(c, w, h) { Brush.range(c, w, h, { base: 392, amp: 190, n: 7, col: '#8d9fca', lite: '#ffcfae', dark: '#6f84b8', haze: '#d5cbe0', snow: '#ffeede', snowTo: 0.62, seed: 14 }); } },
    { par: 0.09, w: 1.6, below: '#9db4da', paint(c, w, h, R, p) { // a sea of mist in the valley, the nearer peaks
      Brush.range(c, w, h, { base: 446, amp: 176, n: 6, col: '#6f8bbd', lite: '#ffc8a2', dark: '#4f6ba2', haze: '#a9b9dd', snow: '#fff6ec', snowTo: 0.7, seed: 27 });
      for (let i = 0; i < 26; i++) { const x = R(0, w), y = R(424, 500), r = R(50, 130); p(x, r, X => { const g = c.createRadialGradient(X, y, 0, X, y, r); g.addColorStop(0, 'rgba(255,240,228,0.5)'); g.addColorStop(1, 'rgba(255,240,228,0)'); c.fillStyle = g; c.save(); c.translate(0, y * 0.72); c.scale(1, 0.28); c.beginPath(); c.arc(X, y, r, 0, 6.3); c.fill(); c.restore(); }); }
    } },
    { par: 0.2, w: 1.8, below: '#8aa6d4', paint(c, w, h, R, p) { // slopes with pines, huts with lit windows
      const f = Brush.ridge(16, w, 418, 36, 3); for (let i = 0; i < 90; i++) { const x = R(0, w); p(x, 24, X => icePine(c, X, f(x) + 7, R(26, 58), i, { leaf: '#5d84a6', snow: '#f3eef2', shade: '#a4b6d8', trunk: '#5a6288' })); }
      Brush.hill(c, w, h, f, { top: '#e8ecf8', bot: '#9db7de', rim: '#fff2e0', tex: 'snow', seed: 4 });
      for (const [u, s] of [[0.2, 40], [0.26, 30], [0.68, 46], [0.93, 32]]) p(u * w, 60, X => { const y = f(u * w) + 5; Brush.house(c, X, y, s, { roof: '#f2f7ff', wall: '#9a6248', trim: '#5c3a34' }, Math.round(u * 40)); c.fillStyle = '#ffd98a'; c.fillRect(X - s * 0.2, y - s * 0.3, s * 0.12, s * 0.12); c.fillRect(X + s * 0.06, y - s * 0.3, s * 0.12, s * 0.12); });
      for (let i = 0; i < 26; i++) { const x = R(0, w); p(x, 40, X => icePine(c, X, f(x) + 18 + (i % 4) * 9, R(50, 84), i + 200, { leaf: '#4a7a92', snow: '#fbf6f6', shade: '#a9bfe0', trunk: '#4d4c6c' })); }
    } },
    { par: 0.44, w: 2, tall: 60, below: '#7f9ccc', paint(c, w, h, R, p) {
      const f = Brush.ridge(46, w, 486, 24, 3); for (let i = 0; i < 26; i++) { const x = (i + R(0.1, 0.9)) / 26 * w; p(x, 60, X => icePine(c, X, f(x) + 12, R(100, 210), i + 60, { leaf: R.pick(['#35667a', '#2f5f70', '#3f7280']), snow: '#ffffff', shade: '#a6bfe4', trunk: '#443a50' })); }
      Brush.hill(c, w, h, f, { top: '#f2f5fd', bot: '#86a4d4', rim: '#fff6e8', tex: 'snow', seed: 8 }); for (let i = 0; i < 9; i++) { const x = R(0, w); p(x, 40, X => { Brush.rock(c, X, f(x) + 14, R(20, 42), { mid: '#8290b4' }, i + 3); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(X, f(x) - 4, 13, 4, 0, 0, 6.3); c.fill(); }); }
    } },
  ],
  live(t, k, at) {
    if (k === 1) { // the cable car over the valley
      const w = W * 1.6; ctx.strokeStyle = 'rgba(60,70,110,0.55)'; ctx.lineWidth = 1; const A = at(0, 330), y = X => A.y + 18 * Math.sin((X - A.x) / 300); ctx.beginPath(); for (let x = -20; x <= W + 20; x += 30) ctx.lineTo(x, y(x)); ctx.stroke();
      for (let i = 0; i < 4; i++) { const x = ((i * w / 4 + t * 16 + A.x) % w + w) % w - 200, yy = y(x); ctx.save(); ctx.translate(x, yy); ctx.strokeStyle = '#4a5078'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 10); ctx.stroke(); ctx.fillStyle = i % 2 ? '#d9564a' : '#f0b13a'; rr(-9, 10, 18, 14, 4); ctx.fill(); ctx.fillStyle = '#ffeab8'; ctx.fillRect(-6.5, 12.5, 5.5, 5.5); ctx.fillRect(1, 12.5, 5.5, 5.5); ctx.fillStyle = 'rgba(30,24,60,0.25)'; ctx.fillRect(-9, 20, 18, 3); ctx.restore(); }
      BackLife.birds(t, 6, 176, 11, 'rgba(60,60,100,0.6)');
    }
    if (k === 2) { const w = W * 1.8, f = Brush.ridge(16, w, 418, 36, 3); for (const [u, s] of [[0.2, 40], [0.68, 46]]) { const q = at(u * w + s * 0.2, f(u * w) - s * 0.72); if (q.on) BackLife.smoke(t, q.x, q.y, 0.8 * q.s); } }
  },
});

/* ---------- 2, 3 and 4: inside the mountain ---------- */
function iceCave(name, P, o) {
  Backdrop.scene(name, {
    sky(c, w, h, R) { iceFacets(c, w, -20, h + 20, 74, P, R, o.glow.map(g => [g[0] * w, g[1], g[2], g[3]])); const g = c.createLinearGradient(0, 0, 0, h), D = Quill.tone(P.deep); g.addColorStop(0, Brush.a(D, 0.7)); g.addColorStop(0.3, Brush.a(D, 0)); g.addColorStop(0.75, Brush.a(D, 0.05)); g.addColorStop(1, Brush.a(D, 0.55)); c.fillStyle = g; c.fillRect(0, 0, w, h); },
    layers: [
      { par: 0.1, w: 1.5, tall: 160, below: Quill.tone(P.deep), paint(c, w, h, R, p) { // galleries going deeper into the ice
        const m = { deep: qMix(P.deep, P.mid, 0.34), mid: qMix(P.mid, P.lite, 0.2), lite: P.lite }, f = Brush.ridge(12, w, 74, 34, 5), g = Brush.ridge(19, w, 440, 26, 4);
        for (let i = 0; i < 7; i++) { const x = (i + R(0.2, 0.8)) / 7 * w; p(x, 80, X => icePillar(c, X, -10, h + 10, R(46, 116), m, Brush.rng(i + 31), { plain: true, lw: 1.2, a: 0.6 })); }
        iceShore(c, w, f, m, R, { roof: true }); for (const [u, wd] of o.shafts || []) iceCleft(c, u * w, 0, wd * 0.42, f(u * w) + 26, m, o.shaftCol, R); iceFringe(c, 0, w, f, 44, m, R); for (let i = 0; i < 12; i++) { const x = R(0, w), s = R(20, 56); p(x, 40, X => iceCrystals(c, X, g(x) + 5, s, qMix(R.pick(o.gems), P.mid, 0.3), Brush.rng(i + 7), 3 + (i % 3))); } iceShore(c, w, g, m, R);
      } },
      { par: 0.26, w: 1.8, tall: 160, below: Quill.tone(P.deep), paint(c, w, h, R, p) {
        const f = Brush.ridge(32, w, 44, 30, 6), g = Brush.ridge(39, w, 488, 24, 5); for (let i = 0; i < 4; i++) { const x = (i + R(0.25, 0.75)) / 4 * w; p(x, 120, X => icePillar(c, X, -10, h + 10, R(90, 170), P, Brush.rng(i + 71))); }
        iceShore(c, w, f, { deep: qMix(P.deep, '#0a0f1e', 0.2), mid: qMix(P.deep, P.mid, 0.6), lite: P.mid }, R, { roof: true }); iceFringe(c, 0, w, f, 70, P, R);
        for (let i = 0; i < 9; i++) { const x = R(0, w), s = R(50, 104); p(x, 80, X => iceCrystals(c, X, g(x) + 12, s, R.pick(o.gems), Brush.rng(i + 3), 4 + (i % 3))); } iceShore(c, w, g, P, R);
        if (o.more) { const q = Quill.wrap(c), was = q.pen; q.pen = 0.7; o.more(q, w, h, R, p, g); q.pen = was; }
      } },
    ],
    live(t, k, at) {
      if (k === 0 && o.shafts) { ctx.globalCompositeOperation = 'lighter'; const w = W * 1.5; for (const [u, wd, a] of o.shafts) { const q = at(u * w, 0), sw = 0.75 + 0.25 * Math.sin(t * 0.5 + u * 20); const g = ctx.createLinearGradient(0, -20, 0, H * 0.95); g.addColorStop(0, Brush.a(o.shaftCol, a * sw)); g.addColorStop(0.7, Brush.a(o.shaftCol, a * 0.35 * sw)); g.addColorStop(1, Brush.a(o.shaftCol, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(q.x - wd * 0.3, -20); ctx.lineTo(q.x + wd * 0.3, -20); ctx.lineTo(q.x + wd * 1.1 - 120, H); ctx.lineTo(q.x - wd * 0.9 - 120, H); ctx.closePath(); ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; }
      if (k === 1) for (let i = 0; i < 26; i++) { const x = ((i * 137.3 + t * (5 + i % 4) - (G.camX || 0) * 0.3) % (W + 40) + W + 40) % (W + 40) - 20, y = (i * 71.7 + Math.sin(t * 0.4 + i) * 22 + t * 7) % H, a = 0.25 + 0.55 * Math.max(0, Math.sin(t * 1.6 + i * 2.1)); ctx.fillStyle = 'rgba(235,250,255,' + a.toFixed(2) + ')'; circle(x, y, 1 + (i % 3) * 0.5); ctx.fill(); }
      if (o.live) o.live(t, k, at);
    },
  });
}
iceCave('ice2', { deep: '#0f3f78', mid: '#3a8fcf', lite: '#b4ecff' }, { glow: [[0.3, 90, 330, '#d8f8ff'], [0.86, 250, 250, '#8fd8fa']], gems: ['#7fd0f5', '#5bb4ea', '#a8e8ff', '#66c4e6'], shafts: [[0.12, 90, 0.2], [0.34, 130, 0.24], [0.62, 70, 0.18], [0.84, 110, 0.2]], shaftCol: '#dff6ff' });
iceCave('ice3', { deep: '#0c4a5e', mid: '#2f9fae', lite: '#b8f7ea' }, { glow: [[0.62, 190, 360, '#fff2c8'], [0.1, 300, 240, '#7fe8dc']], gems: ['#7fe8d8', '#58c8d0', '#c8fff0', '#ffe09a'], shafts: [[0.4, 150, 0.2], [0.7, 90, 0.16]], shaftCol: '#fff0c4' });
iceCave('ice4', { deep: '#17285e', mid: '#3f63b4', lite: '#bcd8ff' }, { glow: [[0.24, 260, 260, '#5f9fe0'], [0.78, 180, 260, '#6fb0e8']], gems: ['#ff8fa0', '#ffc26a', '#7ff0c8', '#7fd4ff', '#ffe58a', '#ff9f7a'], shaftCol: '#ffffff',
  more(c, w, h, R, p, g) { for (let i = 0; i < 7; i++) { const x = w * (i + 0.4) / 7; p(x, 70, X => iceCrystals(c, X, g(x) + 8, 74 + 9 * (i % 3), R.pick(['#c98a8f', '#d3ab72', '#86bfa8', '#84b4cc', '#cfc08a']), Brush.rng(i + 50), 1)); } },
  live(t, k, at) { // a glint on the tips of the biggest crystals
    if (k !== 1) return; const w = W * 1.8, f = Brush.ridge(39, w, 488, 24, 5), c = Quill.raw(ctx); for (let i = 0; i < 7; i++) { const u = w * (i + 0.4) / 7, a = Math.max(0, Math.sin(t * 0.9 + i * 1.9)), q = at(u, f(u) + 8 - (74 + 9 * (i % 3)) * 0.62); if (!q.on || a < 0.2) continue; const r = 8 * a; c.fillStyle = 'rgba(255,253,240,' + (a * 0.9).toFixed(2) + ')'; c.beginPath(); for (let j = 0; j < 8; j++) { const v = j * 0.7854, d = j & 1 ? r * 0.18 : r; c.lineTo(q.x + Math.cos(v) * d, q.y + Math.sin(v) * d); } c.closePath(); c.fill(); }
  } });

/* ---------- 5. the yeti's den: ice in firelight, and all it has collected ---------- */
iceCave('ice5', { deep: '#1c2547', mid: '#55699a', lite: '#ffdcae' }, { glow: [[0.3, 430, 330, '#ffb06a'], [0.82, 460, 260, '#f0965a']], gems: ['#8fa8d8', '#ffc890', '#7f96cc'], shaftCol: '#ffd9a0',
  more(c, w, h, R, p, g) { // lines of fish to dry, skis, sledges, a pile of bones, hats, a traffic light it thinks is a pet
    for (const u of [0.12, 0.52]) p(u * w, 190, X => { const y = 216; c.strokeStyle = '#6a4a3a'; c.lineWidth = 5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(X + s * 130, y - 14); c.lineTo(X + s * 138, 500); c.stroke(); } c.strokeStyle = '#d8c4a0'; c.lineWidth = 2; c.beginPath(); c.moveTo(X - 131, y); c.quadraticCurveTo(X, y + 34, X + 131, y); c.stroke();
      for (let i = 0; i < 8; i++) { const q = (i + 0.5) / 8, fx = X - 131 + 262 * q, fy = y + 68 * q * (1 - q) * 1.0 + 2; c.save(); c.translate(fx, fy); c.fillStyle = i % 2 ? '#9fb0cc' : '#c89a86'; c.beginPath(); c.ellipse(0, 20, 6, 16, 0, 0, 6.3); c.fill(); c.beginPath(); c.moveTo(0, 32); c.lineTo(-7, 44); c.lineTo(7, 44); c.fill(); c.fillStyle = 'rgba(255,240,220,0.5)'; c.beginPath(); c.ellipse(-2, 18, 2, 10, 0, 0, 6.3); c.fill(); c.fillStyle = '#1c2547'; circleOn(c, 2, 10, 1.4); c.fill(); c.restore(); } });
    for (const [u, col] of [[0.31, '#e0584a'], [0.335, '#e8b04a'], [0.8, '#5fae9a'], [0.82, '#e0584a']]) p(u * w, 30, X => { const y = g(u * w); c.save(); c.translate(X, y + 8); c.rotate(u < 0.5 ? 0.14 : -0.12); c.fillStyle = Brush.dark(col, 0.2); rrOn(c, -4, -128, 8, 132, 4); c.fill(); c.fillStyle = col; rrOn(c, -4, -128, 5, 132, 3); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(-4, -70, 8, 9); c.restore(); });
    for (const u of [0.42, 0.7, 0.94]) p(u * w, 70, X => { const y = g(u * w) + 6; for (let i = 0; i < 9; i++) { c.save(); c.translate(X + R(-40, 40), y - R(0, 18)); c.rotate(R(-1.2, 1.2)); c.fillStyle = i % 2 ? '#e8dcc8' : '#cdbba4'; rrOn(c, -13, -2.4, 26, 4.8, 2); c.fill(); for (const s of [-1, 1]) { circleOn(c, s * 13, -2.2, 3.6); c.fill(); circleOn(c, s * 13, 2.2, 3.6); c.fill(); } c.restore(); } });
  },
  live(t, k, at) { if (k !== 1) return; for (const u of [0.24, 0.62, 0.9]) { const q = at(u * W * 1.8, 470); if (!q.on) continue; const f = 0.85 + 0.15 * Math.sin(t * 11 + u * 30) * Math.sin(t * 7.3); ctx.fillStyle = '#4a3040'; ctx.beginPath(); ctx.ellipse(q.x, q.y + 6, 26, 7, 0, 0, 6.3); ctx.fill(); for (const [col, w, h, d] of [['#e8502a', 15, 46, 0], ['#ff9a3a', 11, 34, 1.6], ['#ffe28a', 6, 20, 3]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(q.x - w, q.y + 4); ctx.quadraticCurveTo(q.x - w * 1.1, q.y - h * 0.4, q.x + Math.sin(t * 9 + d) * 5, q.y - h * f); ctx.quadraticCurveTo(q.x + w * 1.1, q.y - h * 0.35, q.x + w, q.y + 4); ctx.fill(); } } } });

/* ---------- 6. the fjord under the northern lights ---------- */
const iceAurora = {};
Backdrop.scene('ice6', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#08163c'], [0.35, '#15356c'], [0.62, '#2f6a94'], [0.82, '#6fa8b4'], [1, '#a8cfc8']], { stars: 260, moon: [150, 92, 26, '#eef4ff'], streaks: 3, seed: 8 }); },
  liveSky(t) { // the northern lights: three curtains, on a small sheet laid over the sky in one go (side by side their rays would show seams)
    const cv = iceAurora.cv || (iceAurora.cv = Object.assign(document.createElement('canvas'), { width: 122, height: 68 })), c = cv.getContext('2d'), k8 = 8, r = Quill.raw(ctx); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 122, 68); c.globalCompositeOperation = 'lighter';
    for (const [col, y0, len, a, ph] of [['#46c99a', 176, 190, 0.34, 0], ['#5fb4c8', 128, 150, 0.2, 2.1], ['#a8d07c', 222, 120, 0.18, 4.4]]) for (let i = 0; i < 122; i++) { const u = (i * k8 - 8) / W, y = y0 + 34 * Math.sin(u * 5 + t * 0.22 + ph) + 16 * Math.sin(u * 13 - t * 0.31 + ph), k = Math.max(0, 0.55 + 0.45 * Math.sin(u * 21 + t * 0.7 + ph * 3) * Math.sin(u * 8 - t * 0.4)), ray = 0.86 + 0.14 * Math.sin(i * 2.4 + t * 0.5 + ph), l = len * (0.7 + 0.5 * k), q = a * ray * (0.25 + 0.75 * k), g = c.createLinearGradient(0, (y - l) / k8, 0, (y + 40) / k8); g.addColorStop(0, Brush.a(col, 0)); g.addColorStop(0.6, Brush.a(col, q)); g.addColorStop(0.8, Brush.a(col, q * 1.5)); g.addColorStop(1, Brush.a(col, 0)); c.fillStyle = g; c.fillRect(i, (y - l) / k8, 1, (l + 40) / k8); }
    r.save(); r.globalCompositeOperation = 'lighter'; r.imageSmoothingEnabled = true; r.imageSmoothingQuality = 'high'; r.drawImage(cv, -8, 0, 122 * k8, 68 * k8); r.restore();
  },
  layers: [
    { par: 0.05, w: 1.5, below: '#2f5a80', paint(c, w, h) { Brush.range(c, w, h, { base: 392, amp: 172, n: 7, col: '#3f5f96', lite: '#a8dcd8', dark: '#2a4478', haze: '#5f94ac', snow: '#d5ecf4', snowTo: 0.66, seed: 33 }); } },
    { par: 0.12, w: 1.6, below: '#1f4468', paint(c, w, h, R, p) { // the fjord with a village on its shore
      Brush.range(c, w, h, { base: 432, amp: 122, n: 6, col: '#2c4a80', lite: '#8fd0d0', dark: '#1d3262', haze: '#3f6f90', snow: '#b9d8ea', snowTo: 0.56, seed: 41, fill: false }); const g = c.createLinearGradient(0, 424, 0, h); g.addColorStop(0, '#5fa8b4'); g.addColorStop(0.25, '#2f6a90'); g.addColorStop(1, '#163a64'); c.fillStyle = g; c.fillRect(0, 424, w, h); for (let i = 0; i < 190; i++) { const u = R(), y = 427 + 110 * u * u; c.fillStyle = Brush.a(i % 3 ? '#a8ffe0' : '#dff4ff', R(0.08, 0.34)); c.fillRect(R(0, w), y, 8 + 36 * u, 0.8 + 1.4 * u); }
      for (const u of [0.18, 0.66]) for (let i = 0; i < 9; i++) { const x = u * w + (i - 4) * 21 + R(-5, 5); p(x, 16, X => { const s = R(13, 21); Brush.house(c, X, 428, s, { roof: '#dfeaf6', wall: R.pick(['#a8483c', '#c08a3c', '#4a7a8a', '#d8d0c4']), trim: '#2a2c48' }, i + 3); if (i % 3 !== 1) { c.fillStyle = '#ffd98a'; c.fillRect(X - s * 0.16, 428 - s * 0.32, s * 0.16, s * 0.16); c.fillStyle = 'rgba(255,217,138,0.4)'; c.fillRect(X - s * 0.14, 431, s * 0.1, 10); } }); }
    } },
    { par: 0.3, w: 1.9, below: '#35588a', paint(c, w, h, R, p) { const f = Brush.ridge(52, w, 470, 26, 3); for (let i = 0; i < 46; i++) { const x = R(0, w); p(x, 50, X => icePine(c, X, f(x) + 10, R(54, 130), i + 20, { leaf: R.pick(['#1f4458', '#24506a', '#1b3d52']), snow: '#cfe6f2', shade: '#7fa4c8', trunk: '#1f2440' })); } Brush.hill(c, w, h, f, { top: '#bcd4ec', bot: '#42679c', rim: '#dff8f4', tex: 'snow', seed: 6 }); } },
  ],
  live(t, k, at) { if (k === 1) for (let i = 0; i < 2; i++) { const w = W * 1.6, q = at((0.42 + i * 0.4) * w + Math.sin(t * 0.05 + i) * 60, 452 + i * 12); if (!q.on) continue; ctx.save(); ctx.translate(q.x, q.y + Math.sin(t + i) * 1.2); ctx.scale(q.s, q.s); ctx.fillStyle = '#7a3a34'; ctx.beginPath(); ctx.moveTo(-17, -5); ctx.lineTo(18, -5); ctx.lineTo(12, 3); ctx.lineTo(-13, 3); ctx.fill(); ctx.fillStyle = '#e8e2d4'; ctx.fillRect(-9, -13, 12, 8); ctx.fillStyle = '#ffd98a'; ctx.fillRect(-7, -11, 3, 3); ctx.fillRect(-2, -11, 3, 3); ctx.strokeStyle = '#3a3454'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(8, -5); ctx.lineTo(8, -24); ctx.stroke(); ctx.fillStyle = 'rgba(255,217,138,0.35)'; ctx.fillRect(-7, 5, 10, 7); ctx.restore(); } },
});

/* ---------- the light, and where each place begins ---------- */
const ICE_LIGHT = [
  { day: 1, dayCol: '#fff0e4', sunCol: '#ffd29a', sun: [716, 268], rays: 0.16, soft: 0.3, haze: 0.05, hazeCol: '#ffd9c0', mist: 0, shadow: 0.34, rim: 0.4, bevel: 0.22, deep: 0.1, bloom: 0.2, sat: 1.12, contrast: 1.04, vignette: 0.14, shadowTint: '#2c3f86', lightTint: '#ffeed4' },
  { day: 0.98, dayCol: '#e2f4ff', sunCol: '#e4f8ff', sun: [330, -30], rays: 0.14, soft: 0.3, haze: 0.04, hazeCol: '#8fd8fa', mist: 0.03, shadow: 0.36, rim: 0.4, bevel: 0.22, deep: 0.1, bloom: 0.2, sat: 1.12, contrast: 1.05, vignette: 0.2, shadowTint: '#103a78', lightTint: '#e8fbff' },
  { day: 0.98, dayCol: '#e8fff8', sunCol: '#fff0c4', sun: [600, 60], rays: 0.14, soft: 0.3, haze: 0.04, hazeCol: '#a8f0e4', mist: 0.04, shadow: 0.36, rim: 0.4, bevel: 0.22, deep: 0.1, bloom: 0.2, sat: 1.12, contrast: 1.05, vignette: 0.2, shadowTint: '#0c4458', lightTint: '#fff6dc' },
  { day: 0.92, dayCol: '#d8e4ff', sunCol: '#dff0ff', sun: [480, 20], rays: 0.04, soft: 0.3, haze: 0.04, hazeCol: '#5f86d0', mist: 0.02, shadow: 0.38, rim: 0.42, bevel: 0.22, deep: 0.1, bloom: 0.24, sat: 1.14, contrast: 1.06, vignette: 0.24, shadowTint: '#141f58', lightTint: '#e8f4ff' },
  { day: 0.86, dayCol: '#ffe6d0', sunCol: '#ffc890', sun: [420, 420], rays: 0, soft: 0.3, haze: 0.04, hazeCol: '#c08060', mist: 0.02, shadow: 0.4, rim: 0.42, bevel: 0.22, deep: 0.12, bloom: 0.24, sat: 1.1, contrast: 1.06, vignette: 0.26, shadowTint: '#1c1f50', lightTint: '#ffe4c0' },
  { day: 0.94, dayCol: '#d0e8ff', sunCol: '#dff4ff', sun: [150, 92], rays: 0.03, soft: 0.3, haze: 0.04, hazeCol: '#4f90a8', mist: 0.03, shadow: 0.36, rim: 0.46, bevel: 0.22, deep: 0.1, bloom: 0.22, sat: 1.12, contrast: 1.05, vignette: 0.2, shadowTint: '#0c2454', lightTint: '#e0fff4' },
];
// [x where it begins, scene, light, the height range of the camera there]
const iceZones = () => iceZones.list || (iceZones.list = (() => { const X = k => ICE_ROOMS[k].x * T, R = ICE_RIDES; return [[-1e9, 'ice1', 0], [R[0].mouth, 'ice2', 1], [X(2), 'ice3', 2], [X(2) + ICE_ROOMS[2].w * T, 'ice4', 3], [R[2].x1 - 4 * T, 'ice5', 4], [R[3].mouth, 'ice6', 5]]; })());
function iceMixLook(a, b, k) { if (k <= 0) return a; const o = {}; for (const f in a) o[f] = typeof a[f] === 'number' ? a[f] + (b[f] - a[f]) * k : Array.isArray(a[f]) ? a[f].map((v, i) => v + (b[f][i] - v) * k) : Brush.mix(a[f], b[f], k); return o; }
function iceBackdrop() {
  const V = Cam.view(), Z = iceZones(), sx = x => (x - V.x) * W / V.w, mid = V.x + V.w / 2, mapH = Cam.mapH, up = clamp((G.level.rows * T - V.y - V.h) * 0.02, 0, 150); let i = Z.findIndex((z, n) => n === Z.length - 1 || Z[n + 1][0] > mid);
  Cam.mapH = () => Cam.y + H / Cam.z + up; // (the map is a whole mountain high: the scenery would sink out of the picture)
  try { for (let n = 0; n < Z.length; n++) { const a = sx(Z[n][0]), b = n + 1 < Z.length ? sx(Z[n + 1][0]) : 1e9; if (b <= 0 || a >= W) continue; ctx.save(); ctx.beginPath(); ctx.rect(Math.max(0, a), 0, Math.min(W, b) - Math.max(0, a), H); ctx.clip(); Backdrop.draw(Z[n][1]); ctx.restore(); } } finally { Cam.mapH = mapH; }
  const nx = Z[i + 1], k = nx ? clamp((mid - nx[0]) / 500 + 0.5, 0, 1) : 0, pv = Z[i], q = i > 0 ? clamp(0.5 - (mid - pv[0]) / 500, 0, 1) : 0; Lumen.look(nx && k > 0 ? iceMixLook(ICE_LIGHT[pv[2]], ICE_LIGHT[nx[2]], k) : q > 0 ? iceMixLook(ICE_LIGHT[pv[2]], ICE_LIGHT[Z[i - 1][2]], q) : ICE_LIGHT[pv[2]]); return true;
}
