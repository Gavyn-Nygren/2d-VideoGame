/* Pip & Bo - World 25 Zombie Acres, drawn with the pen of js/quill.js (Dec 2026).

   AP: the farm's painters. Every one paints once into a kept picture (artSprite, or the big yard pictures of zf-scene.js) with
   the plain context and pure colours. Origin: the ground under the middle of the thing, unless it says otherwise.
     shapes   AP.poly / soft / box / disc / tube: paths for the pen (corners, a smooth outline, a rectangle, an egg, a limb)
     metal    AP.iron(c, P, col, o): painted or rusty tin with a band of sky on it; AP.rivets; AP.rod: a thin iron bar
     the yard AP.barn silo pump wheel truck tractor crypt grave openGrave ironFence scarecrow corn hay bale pumpkin barrel churn
     the fort AP.heartStone (the Heart), AP.gunStall, AP.workBench, AP.crate, AP.chute, AP.chest */
'use strict';

const AP = {
  INK: '#2a1f1a', TAU: 6.2832,
  poly: (...q) => Quill.path(g => { g.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.closePath(); }),
  soft: (...q) => Quill.path(g => { const e = Quill.curve(q, true); g.moveTo(e[0], e[1]); for (let i = 2; i < e.length; i += 2) g._add(e[i], e[i + 1], 0); g.closePath(); }),
  box: (x, y, w, h) => Quill.path(g => g.rect(x, y, w, h)),
  round: (x, y, w, h, r) => Quill.path(g => g.roundRect(x, y, w, h, r)),
  disc: (x, y, r, s = r, a = 0) => Quill.path(g => g.ellipse(x, y, r, s, a, 0, 6.2832)),
  // a limb along the smooth line q, w(u) wide at u = 0..1, its far end round. { P: the shape, L: the line, close together }
  tube(q, w, cap = 1) {
    const L = q.length > 4 ? Quill.curve(q) : Quill.dense(q, 3), n = L.length / 2, A = [], B = [], E = [];
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = L[b * 2] - L[a * 2], dy = L[b * 2 + 1] - L[a * 2 + 1], l = Math.hypot(dx, dy) || 1, r = (typeof w === 'function' ? w(i / (n - 1)) : w) / 2, nx = -dy / l * r, ny = dx / l * r;
      A.push(L[i * 2] + nx, L[i * 2 + 1] + ny); B.push(L[i * 2] - nx, L[i * 2 + 1] - ny);
      if (i === n - 1 && cap) for (let k = 1; k < 8; k++) { const t = k / 8 * 3.1416; E.push(L[i * 2] + nx * Math.cos(t) + dx / l * r * Math.sin(t), L[i * 2 + 1] + ny * Math.cos(t) + dy / l * r * Math.sin(t)); }
    }
    return { L, P: Quill.path(g => { g.moveTo(A[0], A[1]); for (let i = 2; i < A.length; i += 2) g._add(A[i], A[i + 1], 0); for (let i = 0; i < E.length; i += 2) g._add(E[i], E[i + 1], 0); for (let i = B.length - 2; i >= 0; i -= 2) g._add(B[i], B[i + 1], 0); g.closePath(); }) };
  },
  ink: col => hexOf(QB.ink(hexOf(col))),
  // paint inside a shape: fn(d) draws on a loose sheet that is cut out along P
  inside(c, P, fn) { const d = Quill.cut(c, P); fn(d); return Quill.glue(d); },
  // tin, painted or rusty: dark, with a band of sky. v: the band runs up and down (a round tank)
  iron(c, P, col, o = {}) {
    const b = P.box(), g = o.v ? c.createLinearGradient(b[0], 0, b[0] + b[2], 0) : c.createLinearGradient(0, b[1], 0, b[1] + b[3]), up = o.v ? [[0, -0.5], [0.25, -0.12], [0.6, 0.16], [0.76, 0.55], [0.86, 0.1], [1, -0.4]] : [[0, 0.12], [0.12, 0.5], [0.24, 0.5], [0.36, 0.06], [0.7, -0.3], [0.9, -0.52], [1, -0.34]];
    for (const [u, k] of up) g.addColorStop(u, hexOf(k > 0 ? qMix(col, o.sky || '#e4dfcc', k * (o.k || 0.62)) : qMix(col, '#17110f', -k)));
    Quill.fill(c, P, g); const R = Brush.rng((o.seed || 1) * 7 + 3), m = Math.min(b[2], b[3]);
    c.save(); P.on(c); c.clip(); Quill.dabs(c, b, [qMix(col, '#f0e2c4', 0.4), qMix(col, '#2a1c1a', 0.4)], Math.min(60, Math.round(3 + b[2] * b[3] / 260)), { size: [clamp(m * 0.3, 4, 30), clamp(m * 0.8, 8, 60)], a: 0.22, ang: o.v ? 1.57 : 0, turn: 0.2, seed: o.seed || 1 });
    if (o.rust) for (let i = 0; i < o.rust * b[2] * b[3] / 420 + 1; i++) { const x = b[0] + R() * b[2], y = b[1] + R() * b[3], r = R(0.05, 0.16) * m + 0.8; for (const [k, cl, a] of [[1, '#7a4426', 0.5], [0.66, '#a0602f', 0.6], [0.3, '#4c2c1f', 0.6]]) { c.fillStyle = rgbaOf(cl, a); c.beginPath(); for (let j = 0; j < 9; j++) { const t = j * 0.698, q = r * k * R(0.6, 1.3); c.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q * 0.8); } c.fill(); } if (R() < 0.6) Quill.line(c, [x, y, x + R(-0.6, 0.6), y + r * R(1.5, 4)], Math.max(0.6, r * 0.4), 'rgba(122,68,38,0.5)', { a: 0, b: 0.9 }); }
    c.restore(); Quill.shade(c, P, this.ink(col), { a: 0.4, k: o.sh || 0.5, gap: o.gap, seed: o.seed || 1 }); Quill.ink(c, P, o.w || clamp(0.7 + Math.sqrt(m) * 0.12, 0.8, 2.2), this.ink(col), { seed: o.seed || 1, wob: 0.15 });
  },
  rivets(c, list, r, col = '#a49c90') { for (const [x, y] of list) { c.fillStyle = 'rgba(20,14,14,0.7)'; c.beginPath(); c.arc(x - r * 0.3, y + r * 0.4, r * 1.2, 0, 6.3); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,246,224,0.75)'; c.beginPath(); c.arc(x + r * 0.3, y - r * 0.35, r * 0.35, 0, 6.3); c.fill(); } },
  rod(c, q, w, seed = 1, col = '#4a4748') { Quill.line(c, q, w + 1.2, '#1f1a1b', { a: 0, b: 0, wob: 0.15, seed, smooth: q.length > 4 }); Quill.line(c, q, w * 0.72, col, { a: 0, b: 0, wob: 0.15, seed, smooth: q.length > 4 }); Quill.line(c, q.map((v, i) => (i & 1 ? v - w * 0.14 : v + w * 0.2)), w * 0.24, 'rgba(226,222,204,0.55)', { a: 0.1, b: 0.3, seed: seed + 3, smooth: q.length > 4 }); },
  rope(c, q, w, col = '#a98f62', seed = 1) { const sm = q.length > 4, e = Quill.dense(sm ? Quill.curve(q) : q, w * 1.5), S = []; Quill.line(c, q, w + 1, this.INK, { a: 0, b: 0, wob: 0.2, seed, smooth: sm }); Quill.line(c, q, w, col, { a: 0, b: 0, wob: 0.2, seed, smooth: sm }); for (let i = 2; i < e.length - 2; i += 2) { const a = Math.atan2(e[i + 1] - e[i - 1], e[i] - e[i - 2]) + 0.9; S.push([e[i] - Math.cos(a) * w * 0.5, e[i + 1] - Math.sin(a) * w * 0.5, e[i] + Math.cos(a) * w * 0.5, e[i + 1] + Math.sin(a) * w * 0.5]); } Quill.lines(c, S, Math.max(0.5, w * 0.2), 'rgba(50,32,22,0.75)', { a: 0, b: 0, wob: 0, seed }); },
  letters(c, txt, x, y, size, col, o = {}) { c.font = `${size}px "Lilita One", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (o.under) { c.fillStyle = o.under; c.fillText(txt, x - size * 0.045, y + size * 0.07); } c.fillStyle = col; c.fillText(txt, x, y); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; },
  // light that pours out of an opening: warm in the middle, no hard rim
  lit(c, x, y, r, col, a = 0.8) { const g = c.createRadialGradient(x, y, r * 0.05, x, y, r); g.addColorStop(0, rgbaOf(col, a)); g.addColorStop(0.45, rgbaOf(col, a * 0.42)); g.addColorStop(1, rgbaOf(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); },
  // tufts of dry grass at the foot of things
  tufts(c, x0, x1, y, h, seed = 1, n = 0) { const R = Brush.rng(seed * 11 + 2); for (const [col, k, w] of [['#4c4a2a', 1.1, 1.3], ['#8a7d3e', 1, 1.1], ['#b89f56', 0.8, 0.9]]) { const L = []; for (let i = 0; i < (n || (x1 - x0) / 3.4); i++) { const x = R(x0, x1), l = h * R(0.4, 1.1) * k, b = R(-0.4, 0.4) * l; L.push([x, y + 1, x + b * 0.3, y - l * 0.6, x + b, y - l]); } Quill.lines(c, L, w, col, { a: 0, b: 0.8, smooth: true, seed: seed + w * 10 }); } },
  straw(c, x, y, w, h, n, seed = 1) { const R = Brush.rng(seed * 5 + 1); for (const [col, wd] of [['#7d6029', 1.4], ['#c9a24c', 1.2], ['#e8cf86', 0.9]]) { const L = []; for (let i = 0; i < n; i++) { const X = x + R() * w, Y = y + R() * h, a = R(-0.7, 0.7) + (R() < 0.3 ? 1.4 : 0), l = R(4, 11); L.push([X, Y, X + Math.cos(a) * l, Y + Math.sin(a) * l]); } Quill.lines(c, L, wd, col, { a: 0.1, b: 0.5, seed: seed + wd * 9 }); } },

  /* ---------- small things of a farm ---------- */
  // a pumpkin r wide on each side, standing on y = 0. face: true = carved (lit: with a candle in it)
  pumpkin(c, r, seed = 1, o = {}) {
    const R = Brush.rng(seed * 17 + 3), col = o.col || R.pick(['#c9702c', '#c0612a', '#d08436', '#b8782e']), ink = this.ink(col), h = r * R(0.78, 0.92), cy = -h * 0.96; if (!o.air) QB.shadow(c, 0, 1, r * 1.1, 0.34);
    const lobe = (dx, w) => this.disc(dx * r, cy, r * w, h * (1.02 - Math.abs(dx) * 0.16), dx * 0.12), L = [[-0.72, 0.34], [0.72, 0.34], [-0.42, 0.4], [0.42, 0.4], [0, 0.42]];
    for (const [dx, w] of L) { const P = lobe(dx, w), m = qMix(col, dx > 0 ? '#ffd38a' : '#3a1c18', Math.abs(dx) * 0.28); Quill.fill(c, P, m); c.save(); P.on(c); c.clip(); Quill.dabs(c, P.box(), [qMix(col, '#ffdf9c', 0.5), qMix(col, '#5a2418', 0.5), m], Math.round(6 + r * 0.5), { size: [r * 0.3, r * 0.9], ang: 1.57 + dx * 0.4, turn: 0.2, a: 0.34, seed: seed + dx * 10 }); c.fillStyle = 'rgba(255,232,180,0.32)'; c.beginPath(); c.ellipse(dx * r + r * 0.1, cy - h * 0.5, r * w * 0.42, h * 0.24, dx * 0.4, 0, 6.3); c.fill(); c.restore(); Quill.shade(c, P, ink, { a: 0.42, k: 0.42, gap: clamp(r * 0.13, 1.6, 3.4), cross: false, seed: seed + 3 }); Quill.ink(c, P, clamp(r * 0.07, 0.7, 1.7), ink, { seed, wob: 0.15 }); }
    if (o.face) {
      const s = r / 11, cut = [this.poly(-6.6 * s, cy - 1 * s, -2 * s, cy - 4.4 * s, -1.4 * s, cy + 0.8 * s), this.poly(7.6 * s, cy - 1.6 * s, 3.4 * s, cy - 4.6 * s, 2.8 * s, cy + 0.6 * s), this.poly(0.4 * s, cy + 0.6 * s, 2 * s, cy + 3 * s, -0.8 * s, cy + 3 * s), this.poly(-7.4 * s, cy + 3.4 * s, -5 * s, cy + 4.8 * s, -3.6 * s, cy + 4 * s, -1.6 * s, cy + 5.8 * s, 0.6 * s, cy + 4.4 * s, 3 * s, cy + 5.8 * s, 5 * s, cy + 4 * s, 8.2 * s, cy + 2.8 * s, 6.4 * s, cy + 7 * s, 3.8 * s, cy + 7 * s, 2.6 * s, cy + 8.2 * s, 0, cy + 8.6 * s, -1.4 * s, cy + 7.4 * s, -4.4 * s, cy + 7.6 * s)];
      for (const P of cut) { const g = c.createRadialGradient(0.5 * s, cy + 3 * s, s, 0.5 * s, cy + 3 * s, 10 * s); g.addColorStop(0, o.lit === 0 ? '#2a1614' : '#fff6c8'); g.addColorStop(0.5, o.lit === 0 ? '#241210' : '#ffd05a'); g.addColorStop(1, o.lit === 0 ? '#1c0e0e' : '#ee8c2c'); Quill.fill(c, P, g); c.save(); P.on(c); c.clip(); c.strokeStyle = 'rgba(110,44,18,0.8)'; c.lineWidth = 1.5 * s; c.translate(-0.5 * s, -0.5 * s); P.on(c); c.stroke(); c.restore(); Quill.ink(c, P, clamp(r * 0.06, 0.6, 1.4), '#3a1a10', { seed, wob: 0.1 }); }
    }
    const st = this.tube([0, cy - h * 0.86, r * 0.02, cy - h * 1.1, r * 0.2, cy - h * 1.32], u => r * (0.3 - u * 0.1)); Quill.form(c, st.P, '#6f7440', { w: clamp(r * 0.06, 0.6, 1.4), ang: 1.4 });
    if (r > 11 && !o.air) { const T = []; let x = r * 0.1, y = cy - h * 0.92; for (let i = 0; i < 9; i++) T.push(x += r * 0.13, y + Math.sin(i * 1.3) * r * 0.1 + i * r * 0.02); Quill.line(c, T, clamp(r * 0.06, 0.7, 1.4), '#6b6f38', { smooth: true, a: 0, b: 0.7 }); }
  },
  vine(c, x0, x1, y, seed = 1) { const R = Brush.rng(seed + 9), q = []; for (let x = x0; x <= x1; x += 12) q.push(x, y - 2 - Math.abs(Math.sin(x * 0.07 + seed)) * 7); Quill.line(c, q, 2.2, '#4e5230', { smooth: true, a: 0.05, b: 0.3 }); Quill.line(c, q, 1.1, '#7f8348', { smooth: true, a: 0.05, b: 0.3 }); for (let x = x0 + 8; x < x1; x += R(16, 34)) QB.leaf(c, x, y - 4 - R(0, 6), R(11, 17), R(-2.6, -0.5), R.pick(['#6f7a3c', '#8d8a42', '#a08a3e', '#59683a'])); },
  // a round bale of hay, its spiral to us
  hay(c, r, seed = 1) {
    const R = Brush.rng(seed * 7 + 1), P = this.disc(0, -r * 0.98, r * 1.02, r), col = '#c19a4c', S = [], D = [], F = []; QB.shadow(c, 0, 1, r * 1.15, 0.36); Quill.fill(c, P, col);
    this.inside(c, P, d => { Quill.dabs(d, [-r, -r * 2, r * 2, r * 2], ['#e2c273', '#94702f', '#cfae5e'], 60, { size: [r * 0.25, r * 0.6], ang: (x, y) => Math.atan2(y + r, x) + 1.57, turn: 0.2, a: 0.4, seed }); for (let k = 0; k < 7; k++) { const q = [], rr = r * (0.16 + k * 0.13); for (let a = 0; a < 6.6; a += 0.4) q.push(Math.cos(a) * (rr + a * r * 0.02) * R(0.97, 1.03), -r + Math.sin(a) * (rr + a * r * 0.02) * R(0.97, 1.03)); (k & 1 ? S : D).push(q); } Quill.lines(d, D, 1.5, 'rgba(86,58,24,0.75)', { smooth: true, seed }); Quill.lines(d, S, 1.1, 'rgba(250,226,150,0.6)', { smooth: true, seed: seed + 3 }); });
    Quill.shade(c, P, '#4c3218', { a: 0.5, k: 0.6, seed }); Quill.ink(c, P, 1.6, '#4a3118', { seed, wob: 0.4 }); for (let i = 0; i < 26; i++) { const a = R(0, 6.28), x = Math.cos(a) * r, y = -r + Math.sin(a) * r, l = R(3, 8), b = a + R(-0.8, 0.8); F.push([x * 0.97, -r + (y + r) * 0.97, x + Math.cos(b) * l, Math.min(0, y + Math.sin(b) * l)]); } Quill.lines(c, F, 1, '#8c6a2e', { a: 0, b: 0.7, seed }); this.straw(c, -r * 1.2, -2, r * 2.4, 3, 8, seed);
  },
  // a square bale, its lower left corner at (x, y)
  bale(c, x, y, w, h, seed = 1) { const P = this.round(x, y - h, w, h, 3), col = ['#bf9848', '#b28c40', '#caa556'][seed % 3]; Quill.fill(c, P, col); this.inside(c, P, d => { Quill.dabs(d, [x, y - h, w, h], ['#e6c97c', '#8a682c'], 22, { size: [6, 16], ang: 0, turn: 0.7, a: 0.4, seed }); this.straw(d, x, y - h, w, h, 12, seed); }); Quill.shade(c, P, '#4c3218', { a: 0.5, k: 0.55, gap: 2.6, seed }); for (const u of [0.28, 0.72]) Quill.line(c, [x + w * u, y - h, x + w * u + 0.6, y], 1.3, '#5c3f24', { a: 0, b: 0 }); Quill.ink(c, P, 1.3, '#4a3118', { seed, wob: 0.4 }); },
  barrel(c, s, col = '#7d5a3a', water) {
    const w = s * 0.36, P = Quill.path(g => { g.moveTo(-w * 0.82, 0); g.quadraticCurveTo(-w * 1.16, -s * 0.5, -w * 0.82, -s); g.lineTo(w * 0.82, -s); g.quadraticCurveTo(w * 1.16, -s * 0.5, w * 0.82, 0); g.closePath(); }), ink = this.ink(col); QB.shadow(c, 0, 1, w * 1.2, 0.34); Quill.fill(c, P, col); this.inside(c, P, d => { QB.boards(d, -w * 1.2, -s, w * 2.4, s, col, 5, { up: true, row: w * 0.34, nails: 0 }); });
    for (const v of [0.12, 0.36, 0.72, 0.92]) { const b = w * (0.84 + 0.3 * Math.sin(v * 3.14)) + 0.8, H = Quill.path(g => { g.moveTo(-b, -s * v); g.quadraticCurveTo(0, -s * v + s * 0.05, b, -s * v); g.lineTo(b, -s * v - s * 0.055); g.quadraticCurveTo(0, -s * v - s * 0.005, -b, -s * v - s * 0.055); g.closePath(); }); this.iron(c, H, '#5c5450', { w: 0.8, rust: 0.6, seed: v * 20 | 0 }); }
    Quill.shade(c, P, ink, { a: 0.5, k: 0.62 }); Quill.ink(c, P, 1.4, ink, { seed: 2 }); const T0 = this.disc(0, -s, w * 0.82, w * 0.2); Quill.fill(c, T0, water ? '#4d6a74' : '#4a3426'); if (water) Quill.lines(c, [[-w * 0.4, -s, w * 0.1, -s + 1], [0, -s - 1.6, w * 0.5, -s - 1]], 0.9, 'rgba(226,240,240,0.7)'); Quill.ink(c, T0, 1.1, ink, { seed: 4 });
  },
  churn(c, s) { const w = s * 0.24, P = Quill.path(g => { g.moveTo(-w, 0); g.lineTo(-w, -s * 0.62); g.quadraticCurveTo(-w, -s * 0.76, -w * 0.56, -s * 0.8); g.lineTo(-w * 0.56, -s * 0.92); g.lineTo(w * 0.56, -s * 0.92); g.lineTo(w * 0.56, -s * 0.8); g.quadraticCurveTo(w, -s * 0.76, w, -s * 0.62); g.lineTo(w, 0); g.closePath(); }); QB.shadow(c, 0, 1, w * 1.3, 0.34); this.iron(c, P, '#8c8a86', { v: 1, rust: 0.5, seed: s | 0 }); this.iron(c, this.round(-w * 0.76, -s, w * 1.52, s * 0.1, 2), '#77736e', { w: 1 }); for (const d of [-1, 1]) Quill.line(c, [d * w * 0.9, -s * 0.7, d * w * 1.5, -s * 0.66, d * w * 1.02, -s * 0.52], 1.7, '#3a3232', { smooth: true, a: 0, b: 0 }); Quill.lines(c, [[-w, -s * 0.14, w, -s * 0.13], [-w, -s * 0.58, w, -s * 0.57]], 1, 'rgba(40,32,30,0.6)', { a: 0, b: 0 }); },
  // a post-and-rail fence that the weather has been at
  wheel(c, r, spokes, col = '#6d5138') { // a cart wheel, its middle at (0, 0)
    const ink = this.ink(col); for (let i = 0; i < spokes; i++) { const a = i / spokes * 6.283 + 0.2; QB.limb(c, [Math.cos(a) * r * 0.14, Math.sin(a) * r * 0.14, Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88], r * 0.12, r * 0.09, col, i + 1); }
    const P = Quill.path(g => { g.ellipse(0, 0, r, r, 0, 0, 6.2832); }), I2 = this.disc(0, 0, r * 0.82); c.save(); c.beginPath(); c.arc(0, 0, r, 0, 6.3); c.arc(0, 0, r * 0.82, 6.3, 0, true); c.fillStyle = col; c.fill('evenodd'); c.clip('evenodd'); Quill.dabs(c, [-r, -r, r * 2, r * 2], [qMix(col, '#ffe0b0', 0.4), qMix(col, '#1f1614', 0.4)], 30, { size: [r * 0.3, r * 0.7], ang: (x, y) => Math.atan2(y, x) + 1.57, a: 0.4, turn: 0.1 }); c.restore(); Quill.ink(c, P, 1.7, ink); Quill.ink(c, I2, 1.1, ink, { seed: 3 }); Quill.form(c, this.disc(0, 0, r * 0.18), qMix(col, '#2a2020', 0.2), { w: 1.2 }); this.rivets(c, [[0, 0]], r * 0.06);
  },
};
