/* Pip & Bo - World 26 Circus Big Top: scenery (ground looks, painters shared by its levels and the inside of the big top, Dec 2026).
   P26 paints on any canvas c with the pen (js/levels/world26/ring-pen.js); paint once into a picture (Props.add, artSprite, a
   backdrop layer). Colours that callers hand in are toned down like everywhere else (RING.T).
   Backdrop w26top is the inside of the big top. P26.cheer (0..1, set by the mode every frame) is how wild the crowd is. */
'use strict';

/* ---------- ground ---------- */
TERRAINS.w26saw = { body: 'sand', col: '#b98a52', col2: '#94683c', deep: '#3d2630', stone: '#d9b680', top: 'sand', grass: '#d9b678', grass2: '#a97f48', flowers: [], under: '' };
TERRAINS.w26canvas = { body: 'w26canvas', col: '#7c3a34', col2: '#55252a', deep: '#241820', stone: '#cdb48a', top: 'none', grass: '#c8963a', grass2: '#7d5a34', flowers: [], under: '', round: 2 };
TERRAIN_BACKS.C = 'w26canvas';
// tent canvas in broad stripes that hangs in folds, sewn together with thick thread, patched here and there
TERRAIN_BODIES.w26canvas = (c0, t, each) => {
  const c = Quill.raw(c0), ink = 'rgba(38,22,24,', S = [], T1 = [], F = []; each(2, 1, (x, y, h, tx) => {
    const lite = (tx >> 1) & 1, a = lite ? '#c9b18a' : t.col, b = lite ? '#8f7a62' : t.col2, g = c.createLinearGradient(x, 0, x + 60, 0); g.addColorStop(0, hexOf(qMix(b, '#1f1418', 0.3))); g.addColorStop(0.16, b); g.addColorStop(0.34, a); g.addColorStop(0.44, hexOf(qMix(a, '#fff0cf', 0.16))); g.addColorStop(0.6, b); g.addColorStop(0.68, a); g.addColorStop(0.86, hexOf(qMix(a, '#fff0cf', 0.1))); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(x - 0.6, y - 0.6, 61.2, 31.2);
    for (let i = 0; i < 5; i++) { const q = hash(tx * 7 + i, y | 0) % 1000 / 1000, X = x + 4 + q * 52, Y = y + (h >> i) % 26; c.globalAlpha = 0.26; c.drawImage(Quill.stamp(hexOf(qMix(i & 1 ? a : b, i & 1 ? '#fff0cf' : '#1f1418', 0.3)), 1 + i % 4), X - 4, Y, 8, 30); c.globalAlpha = 1; }
    S.push([x, y - 1, x, y + 31]); for (let i = 0; i < 4; i++) T1.push([x + 4, y + i * 7.5 + 1, x + 4, y + i * 7.5 + 5]); for (const u of [15, 36, 40]) F.push([x + u + Quill.n1(tx, y * 0.02) * 2, y - 1, x + u + Quill.n1(tx, (y + 15) * 0.02) * 2, y + 15, x + u + Quill.n1(tx, (y + 30) * 0.02) * 2, y + 31]);
  });
  Quill.lines(c, F, 0.9, ink + '0.4)', { a: 0, b: 0, wob: 0.2 }); Quill.lines(c, S, 1.4, ink + '0.8)', { a: 0, b: 0, wob: 0.2 }); Quill.lines(c, T1, 1.1, 'rgba(240,222,180,0.75)', { a: 0.1, b: 0.1, wob: 0.1 });
};
RING.T = col => hexOf(Quill.tone(hexOf(col)));

/* ---------- painters ---------- */
const P26 = {
  cheer: 0,
  RED: '#a23a31', CREAM: '#ead9b4', GOLD: '#c8963a', TEAL: '#3f6f6a',
  // someone in the crowd, seen from the chest up; (x, y) = the middle of the head, s = its height
  person(c, x, y, s, R, o = {}) { const w = RING.who(R); RING.bust(c, x, y, s, w.kind, { coat: w.coat, hat: w.hat, mood: o.arms ? 'joy' : w.mood, up: o.arms, flip: w.flip }); },
  // rows of seats full of people between x0 and x1; y = the lowest row, going up and back. o.every: repeats every so many px;
  // o.steps: [x, ...] where a stair goes up between the benches
  stands(c, x0, x1, y, rows, s, seed = 1, gap = 1.7, o = {}) {
    const pitch = s * 1.62, W1 = o.every || x1 - x0, n = Math.max(1, Math.round(W1 / pitch)), d = W1 / n, i0 = Math.floor(x0 / d) - 1, i1 = Math.ceil(x1 / d) + 1, wood = o.wood || '#6d4a38', ink = hexOf(Quill.inkOf(wood, Quill.air)), st = o.steps || [], sw = s * 1.5;
    c.save(); c.beginPath(); c.rect(x0 - (o.every ? 0 : s), y - rows * s * gap - s * 3, x1 - x0 + (o.every ? 0 : s * 2), rows * s * gap + s * 6); c.clip();
    for (let r = rows - 1; r >= 0; r--) {
      const Y = y - r * s * gap, k = 1 - r * 0.03, off = r & 1 ? d * 0.5 : 0; for (let i = i0; i <= i1; i++) { const m = ((i % n) + n) % n, R = Brush.rng(seed * 97 + r * 41 + m * 13), x = i * d + off + R(-0.08, 0.08) * d; if (R() < 0.05 || st.some(q => Math.abs(((x - q) % W1 + W1 * 1.5) % W1 - W1 / 2) < sw)) continue; this.person(c, x, Y + R(-0.08, 0.08) * s, s * k * R(0.92, 1.06), R, { arms: R() < 0.07 }); }
      // the board they sit behind: back of the bench below
      const Y1 = Y + s * 0.62, hh = s * gap * 0.62; c.fillStyle = RING.dk(wood, 0.35); c.fillRect(x0 - s, Y1, x1 - x0 + s * 2, hh); c.fillStyle = wood; c.fillRect(x0 - s, Y1, x1 - x0 + s * 2, hh * 0.44); c.fillStyle = RING.lt(wood, 0.28); c.fillRect(x0 - s, Y1, x1 - x0 + s * 2, Math.max(1, hh * 0.12));
      const L = [[x0 - s, Y1, x1 + s, Y1], [x0 - s, Y1 + hh * 0.46, x1 + s, Y1 + hh * 0.46]], J = []; for (let i = i0; i <= i1; i += 3) J.push([i * d + off, Y1, i * d + off, Y1 + hh * 0.46]); Quill.lines(c, L, clamp(s * 0.08, 0.6, 1.4), ink, { a: 0, b: 0, wob: 0.15 }); if (s > 8) Quill.lines(c, J, clamp(s * 0.05, 0.5, 1), rgbaOf(ink, 0.7), { a: 0, b: 0, wob: 0.1 });
      for (const q of st) for (let X = q + Math.floor((x0 - q) / W1) * W1; X < x1 + sw; X += W1) { if (X < x0 - sw) continue; for (let j = 0; j < 3; j++) { const yy = Y + s * 0.62 + j * s * gap / 3 - s * 0.2; c.fillStyle = RING.dk('#7d6a58', 0.45); c.fillRect(X - sw * 0.72, yy, sw * 1.44, s * gap / 3 + 1); c.fillStyle = '#a58c70'; c.fillRect(X - sw * 0.72, yy, sw * 1.44, s * gap / 7); c.fillStyle = 'rgba(34,20,22,0.7)'; c.fillRect(X - sw * 0.72, yy + s * gap / 7, sw * 1.44, 0.8); } }
    } c.restore();
  },
  // a little flag line from (x0, y0) to (x1, y1), hanging `sag`: pennants of printed cotton
  bunting(c, x0, y0, x1, y1, sag, n, s = 12, cols = ['#a23a31', '#ead9b4', '#c8963a', '#3f6f6a']) {
    const P = u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag], q = []; for (let i = 0; i <= 24; i++) q.push(...P(i / 24)); const L = [];
    for (let i = 0; i < n; i++) { const [x, y] = P((i + 0.5) / n), [xb, yb] = P((i + 0.5) / n + 0.01), a = Math.atan2(yb - y, xb - x), col = RING.T(cols[i % cols.length]), w = Quill.n1(5, i * 1.7) * 0.16; c.save(); c.translate(x, y); c.rotate(a * 0.8 + w); const F = Quill.path(g => { g.moveTo(-s * 0.5, 0); g.lineTo(s * 0.5, 0); g.quadraticCurveTo(s * 0.3, s * 0.6, s * 0.06, s * 1.18); g.quadraticCurveTo(-s * 0.22, s * 0.6, -s * 0.5, 0); g.closePath(); }); Quill.fill(c, F, col); Quill.fill(c, RING.poly(s * 0.1, 0, s * 0.5, 0, s * 0.06, s * 1.18), RING.lt(col, 0.22)); Quill.fill(c, RING.poly(-s * 0.5, 0, s * 0.5, 0, s * 0.42, s * 0.16, -s * 0.42, s * 0.16), RING.dk(col, 0.35)); if (s > 9) Quill.shade(c, F, Quill.INK, { a: 0.4, cross: false, k: 0.5 }); Quill.ink(c, F, clamp(s * 0.075, 0.5, 1.1), hexOf(Quill.inkOf(col, Quill.air)), { seed: i, wob: 0.2 }); c.restore(); }
    Quill.line(c, q, Math.max(0.9, s * 0.13), hexOf(Quill.inkOf('#8a6a44', Quill.air)), { smooth: true, a: 0, b: 0 }); Quill.line(c, q.map((v, i) => v - (i & 1 ? s * 0.03 : 0)), Math.max(0.4, s * 0.05), '#d9bd88', { smooth: true, a: 0, b: 0, wob: 0 });
  },
  // small glass bulbs along the same kind of line, for painting
  bulbs(c, x0, y0, x1, y1, sag, n, r = 2.4, col = '#ffe3a0') { const P = u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag], q = []; for (let i = 0; i <= 24; i++) q.push(...P(i / 24)); Quill.line(c, q, clamp(r * 0.44, 0.7, 1.6), '#2a1d22', { smooth: true, a: 0, b: 0 }); for (let i = 0; i < n; i++) RING.bulb(c, ...P((i + 0.5) / n), r, col); },
  // a tall tent pole, painted in a spiral long ago, foot at (x, y). o: a, b its colours; lamps: false; foot: false
  pole(c, x, y, h, w, o = {}) {
    const a = RING.T(o.a || '#c23a34'), b = RING.T(o.b || '#eeddb6'), P = RING.box(x - w / 2, y - h, w, h), ink = hexOf(Quill.inkOf(a, Quill.air)), st = w * 2.1, R = Brush.rng(Math.round(w * 7 + h)); Quill.fill(c, P, b);
    c.save(); P.on(c); c.clip(); const E = []; for (let Y = y - h - st; Y < y + st; Y += st) { const j = Quill.n1(3, Y * 0.013) * w * 0.05; c.fillStyle = a; c.beginPath(); c.moveTo(x - w / 2 - 1, Y + w * 1.05 + j); c.quadraticCurveTo(x, Y + w * 0.62, x + w / 2 + 1, Y + j); c.lineTo(x + w / 2 + 1, Y + w * 1.05 + j); c.quadraticCurveTo(x, Y + w * 1.66, x - w / 2 - 1, Y + w * 2.1 + j); c.closePath(); c.fill(); E.push([x - w / 2, Y + w * 1.05 + j, x, Y + w * 0.7, x + w / 2, Y + j], [x - w / 2, Y + w * 2.1 + j, x, Y + w * 1.74, x + w / 2, Y + w * 1.05 + j]); }
    Quill.lines(c, E, clamp(w * 0.05, 0.5, 1.2), rgbaOf(ink, 0.75), { smooth: true, a: 0, b: 0, wob: 0.3, each: true }); Quill.dabs(c, [x - w / 2, y - h, w, h], [RING.lt(b, 0.5), RING.dk(b, 0.45), RING.dk(a, 0.4)], Math.min(260, Math.round(h / 6)), { size: [w * 0.5, w * 1.9], ang: 1.57, turn: 0.08, a: 0.24, seed: 5 });
    const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, 'rgba(26,14,24,0.66)'); g.addColorStop(0.3, 'rgba(26,14,24,0.26)'); g.addColorStop(0.62, 'rgba(255,246,220,0.16)'); g.addColorStop(0.78, 'rgba(255,246,220,0.05)'); g.addColorStop(1, 'rgba(26,14,24,0.3)'); c.fillStyle = g; c.fillRect(x - w / 2, y - h, w, h);
    if (w > 10) { for (let Y = y - h; Y < y; Y += 400) Quill.hatch(c, [x - w / 2, Y, w * 0.5, 400], { ang: 0.4, gap: 4, len: w * 0.36, w: 0.8, col: ink, a: 0.5, dens: X => clamp(1.1 - (X - x + w / 2) / w * 2.4, 0, 0.8), seed: 7 }); const K = []; for (let i = 0; i < h / 60; i++) { const X = x + R(-0.4, 0.4) * w, Y = y - R() * h; K.push([X, Y, X + R(-1, 1), Y + R(12, 46)]); } Quill.lines(c, K, 0.8, rgbaOf(ink, 0.55), { each: true, seed: 3 }); } c.restore();
    Quill.lines(c, [[x - w / 2, y - h, x - w / 2, y], [x + w / 2, y - h, x + w / 2, y]], i => clamp(w * 0.09, 0.8, 2.2) * (i ? 0.7 : 1.1), ink, { a: 0, b: 0, wob: 0.4, each: true });
    // rope round it here and there, where something was once tied up
    if (o.lash !== false && w > 12) for (let Y = y - w * 9; Y > y - h; Y -= w * 15) for (let i = 0; i < 4; i++) RING.rope(c, [x - w * 0.56, Y + i * w * 0.15 + w * 0.05, x, Y + i * w * 0.15 + w * 0.09, x + w * 0.56, Y + i * w * 0.15 - w * 0.03], w * 0.15);
    if (o.lamps !== false && w > 12) for (let i = 0; i < h / (w * 4.4); i++) { const Y = y - i * w * 4.4 - w * 2.6, d = i & 1 ? 1 : -1; Quill.line(c, [x + d * w * 0.46, Y, x + d * w * 0.8, Y - w * 0.08, x + d * w * 0.84, Y + w * 0.06], 1.4, RING.INK, { a: 0, b: 0 }); RING.bulb(c, x + d * w * 0.84, Y + w * 0.06, w * 0.12, '#ffdf98'); }
    if (o.foot === false) return; const B = Quill.path(q => { q.moveTo(x - w * 0.9, y); q.lineTo(x - w * 0.84, y - w * 0.34); q.quadraticCurveTo(x - w * 0.56, y - w * 0.5, x - w * 0.6, y - w * 0.86); q.lineTo(x + w * 0.6, y - w * 0.86); q.quadraticCurveTo(x + w * 0.56, y - w * 0.5, x + w * 0.84, y - w * 0.34); q.lineTo(x + w * 0.9, y); q.closePath(); }); Quill.form(c, B, '#8f7440', { seed: 4 }); Quill.lines(c, [[x - w * 0.84, y - w * 0.32, x + w * 0.84, y - w * 0.32], [x - w * 0.6, y - w * 0.72, x + w * 0.6, y - w * 0.72]], clamp(w * 0.06, 0.6, 1.4), ink, { a: 0, b: 0 }); if (w > 9) for (const d of [-0.6, 0, 0.6]) RING.knob(c, x + d * w, y - w * 0.16, w * 0.08, '#c8a862');
  },
  // the drum animals stand on: w wide, h high, its foot at (x, y): staves of painted wood between two iron hoops
  drum(c, x, y, w, h, o = {}) {
    const a = RING.T(o.a || '#c23a34'), b = RING.T(o.b || '#eeddb6'), top = w * 0.8, n = o.n || 6, ink = hexOf(Quill.inkOf(a, Quill.air)), B = RING.poly(x - top / 2, y - h, x + top / 2, y - h, x + w / 2, y, x - w / 2, y); QB.shadow(c, x, y, w * 0.56, 0.4); c.save(); B.on(c); c.clip(); const L = [], S = [];
    for (let i = 0; i < n; i++) { const u0 = -Math.cos(i / n * Math.PI), u1 = -Math.cos((i + 1) / n * Math.PI); Quill.fill(c, RING.poly(x + u0 * top / 2, y - h, x + u1 * top / 2, y - h, x + u1 * w / 2, y, x + u0 * w / 2, y), i & 1 ? b : a); L.push([x + u1 * top / 2, y - h, x + u1 * w / 2, y]); const X = x + (u0 + u1) * w * 0.225, r = (u1 - u0) * w * 0.14; if (h > 24) S.push([X, r, i & 1]); }
    Quill.dabs(c, [x - w / 2, y - h, w, h], [RING.lt(a, 0.35), RING.dk(b, 0.4), RING.dk(a, 0.35)], Math.round(10 + w * h / 160), { size: [h * 0.2, h * 0.7], ang: 1.57, turn: 0.1, a: 0.28, seed: 3 }); for (const [X, r, k] of S) if (k) this.star(c, X, y - h * 0.5, r, RING.dk('#3f6f6a', 0.1)); else { const D = RING.poly(X, y - h * 0.5 - r * 1.5, X + r * 0.7, y - h * 0.5, X, y - h * 0.5 + r * 1.5, X - r * 0.7, y - h * 0.5); Quill.fill(c, D, '#c8963a'); Quill.ink(c, D, 0.8, ink, {}); }
    const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, 'rgba(26,14,24,0.6)'); g.addColorStop(0.34, 'rgba(26,14,24,0.1)'); g.addColorStop(0.66, 'rgba(255,246,220,0.18)'); g.addColorStop(1, 'rgba(26,14,24,0.34)'); c.fillStyle = g; c.fillRect(x - w / 2, y - h, w, h); Quill.lines(c, L, clamp(h * 0.02, 0.7, 1.2), rgbaOf(ink, 0.8), { a: 0, b: 0, wob: 0.2 }); Quill.hatch(c, [x - w / 2, y - h, w * 0.4, h], { ang: 1.2, gap: 3.4, len: h * 0.24, w: 0.8, col: ink, a: 0.5, dens: X => clamp(1 - (X - x + w / 2) / w * 2.6, 0, 0.8) }); c.restore(); Quill.ink(c, B, clamp(h * 0.035, 1, 1.9), ink, { seed: 2 });
    for (const [Y, W2, t] of [[y - h, top + 10, clamp(h * 0.16, 5, 11)], [y - clamp(h * 0.14, 5, 9), w + 8, clamp(h * 0.14, 5, 9)]]) { const H1 = RING.box(x - W2 / 2, Y, W2, t, t * 0.4); Quill.form(c, H1, '#b98a3e', { w: 1.2, seed: W2 | 0, shade: 0.55, ang: 0 }); Quill.line(c, [x - W2 * 0.1, Y + t * 0.28, x + W2 * 0.42, Y + t * 0.28], Math.max(0.8, t * 0.16), 'rgba(255,244,208,0.85)', { wob: 0.1 }); for (let i = 0; i < W2 / 16; i++) RING.knob(c, x - W2 / 2 + 6 + i * (W2 - 12) / Math.max(1, Math.ceil(W2 / 16) - 1), Y + t * 0.58, t * 0.13, '#d8b568'); }
  },
  // a star as a sign painter does it: every point with a light and a dark side
  star(c, x, y, r, col0, rot = 0) {
    const col = RING.T(col0), P = Quill.path(g => { for (let i = 0; i < 10; i++) { const a = -1.5708 + rot + i * 0.6283, q = i & 1 ? r * 0.44 : r; if (i) g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); else g.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }); Quill.fill(c, P, col);
    if (r > 3) { c.fillStyle = RING.dk(col, 0.32); c.beginPath(); for (let i = 0; i < 5; i++) { const a = -1.5708 + rot + i * 1.2566, b = a - 0.6283; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(b) * r * 0.44, y + Math.sin(b) * r * 0.44); c.closePath(); } c.fill(); c.fillStyle = RING.lt(col, 0.36); c.beginPath(); for (const i of [0, 1]) { const a = -1.5708 + rot + i * 1.2566, b = a + 0.6283; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(b) * r * 0.44, y + Math.sin(b) * r * 0.44); c.closePath(); } c.fill(); }
    Quill.ink(c, P, clamp(r * 0.09, 0.5, 1.7), hexOf(Quill.inkOf(col, Quill.air)), { wob: 0.15 });
  },
  // a velvet curtain half: w x h, origin its top left; braid and tassels along the hem
  drape(c, w, h, col = '#a8303a') { col = RING.T(col); const f = clamp(h * 0.06, 8, 22); RING.cloth(c, w, h - f, col, Math.max(3, Math.round(w / 21)), Math.round(w + h) % 90 + 1, { hem: 3, trim: () => { RING.braid(c, 0, h - f * 2.7, w, f * 0.34, '#c8963a', 3); } }); RING.tassels(c, 1, w - 1, h - f - 1, f, '#c8963a', clamp(f * 0.36, 3, 7), 4); RING.braid(c, 0, h - f * 1.5, w, f * 0.55, '#c8963a', 5); },
  // the scalloped cloth along the front edge of a stage, w wide, origin its top left
  valance(c, w, d = 26) {
    const n = Math.max(2, Math.round(w / 36)), s = w / n; for (let i = 0; i < n; i++) { const col = i & 1 ? '#dcc79c' : '#963630', P = Quill.path(g => { g.moveTo(i * s, 0); g.lineTo((i + 1) * s, 0); g.lineTo((i + 1) * s, d * 0.5); g.quadraticCurveTo((i + 0.5) * s, d * 1.5, i * s, d * 0.5); g.closePath(); }); Quill.fill(c, P, col); RING.inside(c, P, () => { Quill.dabs(c, [i * s, 0, s, d], [RING.lt(col, 0.35), RING.dk(col, 0.35)], 7, { size: [d * 0.4, d * 0.9], ang: 1.57, turn: 0.2, a: 0.34, seed: i }); const L = []; for (const u of [0.24, 0.5, 0.78]) L.push([(i + u) * s, 0, (i + 0.5 + (u - 0.5) * 0.8) * s, d * R0(i, u)]); Quill.lines(c, L, 0.9, rgbaOf(RING.INK, 0.55), { a: 0, b: 0.6, seed: i }); Quill.hatch(c, [i * s, 0, s * 0.42, d], { ang: 1.25, gap: 3, len: d * 0.4, w: 0.75, col: RING.INK, a: 0.45, dens: 0.6, seed: i }); }); const e = [i * s, d * 0.5, (i + 0.25) * s, d * 0.88, (i + 0.5) * s, d, (i + 0.75) * s, d * 0.88, (i + 1) * s, d * 0.5]; Quill.line(c, e, clamp(d * 0.16, 2, 5), RING.INK, { smooth: true, a: 0, b: 0 }); Quill.line(c, e, clamp(d * 0.1, 1.2, 3.4), '#cc9c44', { smooth: true, a: 0, b: 0 }); RING.tassels(c, (i + 0.5) * s - d * 0.09, (i + 0.5) * s + d * 0.09, d * 1.02, d * 0.26, '#cc9c44', d * 0.07, i); RING.knob(c, (i + 0.5) * s, d * 1.02, clamp(d * 0.09, 1.4, 3)); }
    function R0(i, u) { return 0.6 + 0.3 * ((hash(i, Math.round(u * 100)) % 100) / 100); } const g = c.createLinearGradient(0, 0, 0, d); g.addColorStop(0, 'rgba(24,12,20,0.6)'); g.addColorStop(0.6, 'rgba(24,12,20,0)'); c.fillStyle = g; c.fillRect(0, 0, w, d); Quill.lines(c, Array.from({ length: n - 1 }, (_, i) => [(i + 1) * s, 0, (i + 1) * s, d * 0.5]), 1, RING.INK, { a: 0, b: 0 });
  },
  // a high platform on timber legs: w wide, legs `leg` long; origin the top left of its deck. Bolted posts, braces, a ladder
  deck(c, w, leg, o = {}) {
    const W1 = '#7c5a42'; for (const x of [14, w - 64]) { for (let y = 30, i = 0; y < leg - 40; y += 62, i++) { QB.beam(c, x + 3, y, x + 47, y + 62, 6, '#66483a', i + 3); QB.beam(c, x + 47, y, x + 3, y + 62, 6, '#745240', i + 9); RING.knob(c, x + 25, y + 31, 2.6, '#8f8a86'); } for (const d of [4, 46]) QB.beam(c, x + d, 22, x + d, leg, 11, W1, x + d | 0); for (let y = 30; y < leg - 20; y += 124) QB.beam(c, x - 4, y, x + 54, y, 8, '#8a6549', y); for (const d of [4, 46]) for (let y = 30; y < leg - 20; y += 124) RING.knob(c, x + d, y, 2.4, '#8f8a86'); Quill.form(c, RING.poly(x - 8, leg, x - 4, leg - 9, x + 54, leg - 9, x + 58, leg), '#5d5552', { w: 1.2 }); }
    if (o.ladder !== false) { const x = w / 2; for (const d of [-14, 14]) QB.beam(c, x + d, 22, x + d * 1.18, leg, 6, '#9a7350', d + 20); for (let y = 42; y < leg - 4; y += 17) { const e = 14 + 2.5 * y / leg; QB.beam(c, x - e, y, x + e, y, 4.6, '#b08a60', y); } }
    c.save(); c.translate(0, 13); this.valance(c, w, 27); c.restore(); QB.boards(c, 0, 3, w, 13, '#94694a', 7, { row: 13 }); Quill.ink(c, RING.box(0, 3, w, 13), 1.4, RING.INK, {}); const K = RING.box(-3, -2, w + 6, 8, 3); Quill.form(c, K, '#8f322e', { w: 1.3, ang: 0, shade: 0.3 }); Quill.line(c, [2, -0.2, w - 2, -0.2], 1.6, '#cf7a62', { wob: 0.3 }); RING.braid(c, -3, 5, w + 6, 3.4, '#c8963a', 3);
    for (const x of [-1, w + 1]) { QB.beam(c, x, 6, x, -42, 6.4, '#8d6243', 5); RING.braid(c, x - 4, -10, 8, 3, '#c8963a'); RING.knob(c, x, -46, 6); }
  },
  // a riveted iron frame with two lamps, where the ropes of a trapeze are tied: origin the middle of its underside
  rig(c, w = 120) {
    const I = '#54505a', ink = RING.INK, y0 = -18; for (let x = -w / 2 + 6; x < w / 2 - 14; x += 15) Quill.lines(c, [[x, -3, x + 7.5, y0 + 4], [x + 7.5, y0 + 4, x + 15, -3]], 4, ink, { a: 0, b: 0 }), Quill.lines(c, [[x, -3, x + 7.5, y0 + 4], [x + 7.5, y0 + 4, x + 15, -3]], 2.2, '#77727a', { a: 0, b: 0 }); for (const y of [y0, -5]) { Quill.form(c, RING.box(-w / 2, y, w, 5.4, 1), I, { w: 1.2, ang: 0, shade: 0.5 }); Quill.line(c, [-w / 2 + 3, y + 1.4, w / 2 - 3, y + 1.4], 0.9, 'rgba(230,226,220,0.6)', {}); for (let x = -w / 2 + 6; x < w / 2; x += 15) RING.knob(c, x, y + 2.8, 1.3, '#a39c96'); }
    for (const d of [-1, 1]) { Quill.form(c, RING.box(d * w * 0.46 - 5, y0 - 5, 10, 9, 2), '#6a5a4a', { w: 1.2 }); c.save(); c.strokeStyle = ink; c.lineWidth = 3.2; circleOn(c, d * w * 0.46, y0 - 8, 5); c.stroke(); c.strokeStyle = '#8a8482'; c.lineWidth = 1.6; c.stroke(); c.restore(); const x = d * w * 0.34; Quill.form(c, RING.poly(x - 6, 0, x + 6, 0, x + 13, 14, x - 13, 14), '#3f4a44', { w: 1.3 }); Quill.fill(c, RING.ell(x, 14, 11.6, 4), ink); Quill.fill(c, RING.ell(x, 14, 10.4, 3.1), '#f8dfa0'); Quill.fill(c, RING.ell(x + 2, 13.6, 5, 1.7), '#fff8e2'); }
  },
};
Quill.pens(P26, ['person', 'stands', 'bunting', 'bulbs', 'pole', 'drum', 'star', 'drape', 'valance', 'deck', 'rig']);

/* ---------- the inside of the big top ---------- */
Object.assign(RING, {
  // The roof from inside: gores of canvas, madder and midnight by turns, that run up to an iron ring at (ax, ay). The seams are sewn
  // with a thick hem, and every gore sags between them
  roof(c, w, h, ax, ay, A, B, seed = 1) {
    const n = 26, D = 1500, R = Brush.rng(seed), at = i => { const a = i / n * Math.PI; return [ax + Math.cos(a) * D, ay + Math.sin(a) * D, a]; }; c.fillStyle = B[1]; c.fillRect(0, 0, w, h); const seams = [], folds = [], stitch = [];
    for (let i = 0; i < n; i++) {
      const [x0, y0, a0] = at(i), [x1, y1, a1] = at(i + 1), [col, dark] = i & 1 ? A : B, g = c.createLinearGradient(ax + Math.cos(a0) * 420, ay + Math.sin(a0) * 420, ax + Math.cos(a1) * 420, ay + Math.sin(a1) * 420); g.addColorStop(0, dark); g.addColorStop(0.22, hexOf(qMix(dark, col, 0.6))); g.addColorStop(0.55, RING.lt(col, 0.1)); g.addColorStop(0.72, col); g.addColorStop(1, dark); c.fillStyle = g; c.beginPath(); c.moveTo(ax, ay); c.lineTo(x0, y0); c.lineTo(x1, y1); c.closePath(); c.fill();
      seams.push([ax + Math.cos(a0) * 30, ay + Math.sin(a0) * 30, x0, y0]); for (let k = 0; k < 5; k++) { const a = a0 + (a1 - a0) * R(0.14, 0.86), r = R(180, 700), l = R(60, 260); folds.push([ax + Math.cos(a) * r, ay + Math.sin(a) * r, ax + Math.cos(a + 0.004) * (r + l * 0.5), ay + Math.sin(a + 0.004) * (r + l * 0.5), ax + Math.cos(a) * (r + l), ay + Math.sin(a) * (r + l)]); }
      const s = a0 + 0.012; for (let r = 170; r < 1000; r += 13) stitch.push([ax + Math.cos(s) * r, ay + Math.sin(s) * r, ax + Math.cos(s) * (r + 7), ay + Math.sin(s) * (r + 7)]);
    }
    const ang = (x, y) => Math.atan2(y - ay, x - ax); Quill.dabs(c, [0, 0, w, h], [A[0], RING.lt(A[0], 0.2), A[1]], 90, { size: [40, 150], ang, turn: 0.03, a: 0.13, seed }); Quill.dabs(c, [0, 0, w, h], [B[0], RING.lt(B[0], 0.2), B[1]], 90, { size: [40, 150], ang, turn: 0.03, a: 0.13, seed: seed + 5 });
    Quill.lines(c, folds, 1, 'rgba(16,10,20,0.5)', { smooth: true, a: 0.5, b: 0.5, each: true }); Quill.lines(c, seams, 2.6, 'rgba(16,10,20,0.85)', { a: 0, b: 0, wob: 0.5, each: true }); Quill.lines(c, stitch, 0.9, 'rgba(226,204,160,0.4)', { wob: 0.1 });
    // a patch or two, sewn on by somebody in a hurry
    for (const [x, y, s, r] of [[214, 210, 30, 0.5], [702, 128, 24, -0.4], [838, 300, 34, -0.7]]) { c.save(); c.translate(x, y); c.rotate(r); const P = RING.box(-s / 2, -s * 0.4, s, s * 0.8, 2); Quill.fill(c, P, 'rgba(196,170,124,0.5)'); Quill.ink(c, P, 1, 'rgba(16,10,20,0.7)', { wob: 0.4 }); const T1 = []; for (let i = 0; i < 6; i++) for (const e of [-1, 1]) { T1.push([-s / 2 + (i + 0.5) * s / 6, e * s * 0.4 - 3, -s / 2 + (i + 0.5) * s / 6 + 1, e * s * 0.4 + 3]); } Quill.lines(c, T1, 0.9, 'rgba(236,214,168,0.7)', {}); c.restore(); }
  },
  // the great ring of lamps that hangs in the middle of the roof, seen from below: chains, an iron hoop, bulbs in tin shades
  crown(c, x, y, r) {
    for (const d of [-0.82, -0.3, 0.3, 0.82]) Quill.line(c, [x + d * r, y - r * 0.1, x + d * r * 0.2, y - r * 1.4], 2.6, '#15111c', { a: 0, b: 0 }); const E = q => Quill.path(g => g.ellipse(x, y, r * q, r * 0.19 * q, 0, 0, 6.2832));
    c.lineWidth = r * 0.062; c.strokeStyle = '#17121c'; E(1).on(c); c.stroke(); c.lineWidth = r * 0.032; c.strokeStyle = '#6d5c4e'; c.stroke(); c.lineWidth = r * 0.008; c.strokeStyle = '#d3b88a'; c.stroke(); for (let i = 0; i < 6; i++) { const a = i * 0.5236 + 0.2; Quill.line(c, [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.19, x - Math.cos(a) * r, y - Math.sin(a) * r * 0.19], 2, '#2b2229', { a: 0, b: 0 }); }
    const n = 18; for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + 0.17, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r * 0.19; Quill.fill(c, RING.poly(X - 2.4, Y, X + 2.4, Y, X + 7, Y + 5.4, X - 7, Y + 5.4), '#2d3a36'); RING.bulb(c, X, Y + 3, 2.6, '#ffdf98'); }
  },
  // the ring doors with the band on a balcony above them: a portal of carved wood, velvet, five animals who blow and drum
  ringDoor(c, x, y, s) {
    const w = s * 0.62, h = s * 0.82, col = '#8a3a34'; c.save(); c.translate(x, y); Quill.fill(c, RING.box(-w * 0.62, -h * 1.02, w * 1.24, h * 1.02), '#1a1119');
    for (const d of [-1, 1]) { c.save(); c.translate(d < 0 ? -w * 0.5 : w * 0.06, -h * 0.98); this.cloth(c, w * 0.44, h * 0.95, '#8f2f33', 5, 3 + d, { trim: () => this.braid(c, 0, h * 0.86, w * 0.44, h * 0.03) }); c.restore(); }
    for (const d of [-1, 1]) { const X = d * w * 0.62; Quill.form(c, this.box(X - s * 0.055, -h, s * 0.11, h), col, { w: 1.3 }); for (let i = 0; i < 5; i++) { P26.star(c, X, -h * (0.12 + i * 0.19), s * 0.028, '#d9a441'); } for (const v of [0, 0.96]) Quill.form(c, this.box(X - s * 0.075, -h * v - s * 0.045, s * 0.15, s * 0.045, 2), '#b98a3e', { w: 1.1 }); }
    // the band: from the belt up behind a painted front
    const Y = -h * 1.06; Quill.fill(c, this.box(-w * 0.8, Y - s * 0.46, w * 1.6, s * 0.4), '#211826'); const B = [['pig', -0.56, 'tuba'], ['bear', -0.28, 'drum'], ['sheep', 0, 'horn'], ['cat', 0.29, 'drum2'], ['frog', 0.56, 'tuba']], bs = s * 0.16;
    for (const [kind, u, what] of B) { this.bust(c, u * w, Y - s * 0.2, bs, kind, { coat: '#7a3432', hat: 'none', flip: u > 0.1 }); Quill.fill(c, this.box(u * w - bs * 0.4, Y - s * 0.2 - bs * 0.72, bs * 0.8, bs * 0.3, 1), '#34456a'); Quill.line(c, [u * w - bs * 0.46, Y - s * 0.2 - bs * 0.43, u * w + bs * 0.46, Y - s * 0.2 - bs * 0.43], 1.4, '#c8963a', { a: 0, b: 0 }); this.horn(c, u * w, Y - s * 0.12, bs, what, u > 0.1); }
    Quill.form(c, this.box(-w * 0.82, Y - s * 0.1, w * 1.64, s * 0.16), '#3c6a66', { w: 1.4, ang: 0 }); for (let i = 0; i < 9; i++) { const X = -w * 0.74 + i * w * 0.185; if (i & 1) P26.star(c, X, Y - s * 0.02, s * 0.034, '#e0b252'); else { Quill.fill(c, this.ell(X, Y - s * 0.02, s * 0.03, s * 0.046), '#8f3a34'); Quill.ink(c, this.ell(X, Y - s * 0.02, s * 0.03, s * 0.046), 0.8, RING.INK, {}); } } for (const v of [-0.115, 0.045]) { Quill.form(c, this.box(-w * 0.86, Y + s * v, w * 1.72, s * 0.03, 1), '#c8963a', { w: 1, ang: 0 }); } for (let i = 0; i < 12; i++) this.bulb(c, -w * 0.8 + i * w * 1.6 / 11, Y + s * 0.07, s * 0.013, '#ffdf98'); c.restore();
  },
  // a brass instrument (or a drum) at somebody's mouth: (x, y) = the chest, s = the size of the head
  horn(c, x, y, s, kind, flip) {
    c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); const b = '#c99a45', ink = RING.INK, T1 = (q, w) => { Quill.line(c, q, w + s * 0.12, ink, { smooth: true, a: 0, b: 0, wob: 0 }); Quill.line(c, q, w, b, { smooth: true, a: 0, b: 0, wob: 0 }); Quill.line(c, q.map((v, i) => v - (i & 1 ? w * 0.2 : 0)), w * 0.26, '#f3dc9c', { smooth: true, wob: 0 }); };
    if (kind === 'tuba') { T1([s * 0.2, -s * 0.2, s * 0.5, s * 0.3, s * 0.1, s * 0.62, -s * 0.36, s * 0.3, -s * 0.44, -s * 0.5], s * 0.2); const P = this.poly(-s * 0.56, -s * 0.44, -s * 1.02, -s * 1.12, -s * 0.02, -s * 1.12, -s * 0.34, -s * 0.44); Quill.form(c, P, b, { w: clamp(s * 0.06, 0.8, 1.6) }); Quill.fill(c, this.ell(-s * 0.52, -s * 1.12, s * 0.5, s * 0.14), '#5f4222'); Quill.ink(c, this.ell(-s * 0.52, -s * 1.12, s * 0.5, s * 0.14), clamp(s * 0.06, 0.8, 1.6), ink, {}); }
    else if (kind === 'horn') { T1([s * 0.14, -s * 0.16, s * 0.7, -s * 0.24, s * 1.2, -s * 0.36], s * 0.13); const P = this.poly(s * 1.1, -s * 0.42, s * 1.56, -s * 0.78, s * 1.62, -s * 0.1, s * 1.12, -s * 0.28); Quill.form(c, P, b, { w: clamp(s * 0.06, 0.8, 1.6) }); }
    else { const r = kind === 'drum' ? 0.72 : 0.46; Quill.form(c, this.box(-s * r, s * 0.1, s * r * 2, s * 0.6), '#34456a', { w: clamp(s * 0.06, 0.8, 1.6) }); const P = this.ell(0, s * 0.1, s * r, s * 0.18); Quill.fill(c, P, '#eadfc2'); Quill.ink(c, P, clamp(s * 0.07, 0.9, 1.6), ink, {}); for (const d of [-1, 1]) Quill.line(c, [d * s * 0.6, -s * 0.2, d * s * 0.12, s * 0.06], s * 0.09, '#d9bd88', { a: 0, b: 0 }); } c.restore();
  },
});
Backdrop.scene('w26top', {
  sky: RING.at(0, (c, w, h) => {
    RING.roof(c, w, h, w * 0.5, -190, ['#6b2f36', '#2f1722'], ['#33466a', '#161d33'], 3);
    // warm light from below, darkness up in the peak
    let g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(10,9,22,0.72)'); g.addColorStop(0.4, 'rgba(12,10,26,0.3)'); g.addColorStop(1, 'rgba(60,34,34,0.3)'); c.fillStyle = g; c.fillRect(0, 0, w, h); g = c.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, w * 0.62); g.addColorStop(0, 'rgba(255,214,150,0.13)'); g.addColorStop(0.5, 'rgba(255,214,150,0.03)'); g.addColorStop(1, 'rgba(8,8,20,0.4)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    RING.crown(c, w * 0.5, 20, 150);
  }),
  layers: [
    { par: 0.06, w: 1.5, tall: 60, paint: RING.at(0.05, (c, w, h, R, p) => {
      // the far side of the ring: benches up to the edge of the roof, stairs between them, the ring doors with the band over them
      const top = 292, W1 = '#2a1f2c'; c.fillStyle = '#16121f'; c.fillRect(0, top + 6, w, h); P26.stands(c, 0, w, 452, 9, 10, 31, 1.7, { every: w, wood: '#5b4038', steps: [w * 0.25, w * 0.75] });
      for (const X of [-w, 0, w]) { c.save(); c.translate(X, 0); // the side wall behind the last row, with the hem of the roof over it
        for (let i = 0; i < 24; i++) { const x = i * w / 24, P = Quill.path(g => { g.moveTo(x, top - 12); g.lineTo(x + w / 24, top - 12); g.lineTo(x + w / 24, top + 5); g.quadraticCurveTo(x + w / 48, top + 24, x, top + 5); g.closePath(); }), k = i & 1 ? '#2c3a58' : '#6b2f36'; Quill.fill(c, P, k); Quill.ink(c, P, 1, '#17111b', { seed: i }); Quill.line(c, [x, top + 5, x + w / 48, top + 15, x + w / 24, top + 5], 1.6, '#a98148', { smooth: true, a: 0, b: 0 }); } c.restore(); }
      RING.mist(c, w, 270, 470, '#14142c', 0.42, 0.7);
      // little oil lamps along the stairs' rails
      for (const u of [0.25, 0.75]) for (let r = 0; r < 9; r += 2) for (const d of [-1, 1]) p(u * w + d * 17, 12, X => { const Y = 452 - r * 17; Quill.line(c, [X, Y + 8, X, Y - 4], 1.6, '#17111b', { a: 0, b: 0 }); RING.bulb(c, X, Y - 3, 1.7, '#ffcf80', -1); });
      p(w * 0.5, 170, X => RING.ringDoor(c, X, 478, 124)); p(1, 170, X => RING.ringDoor(c, X, 478, 124)); c.fillStyle = '#2b1c22'; c.fillRect(0, 474, w, h);
      for (let i = 0; i < 30; i++) { const x = i * w / 30, k = i & 1 ? '#a99468' : '#74302f', P = RING.box(x, 476, w / 30, 26); Quill.fill(c, P, k); Quill.dabs(c, [x, 476, w / 30, 26], [RING.dk(k, 0.4)], 4, { size: [14, 30], a: 0.4, seed: i }); Quill.line(c, [x, 476, x, 502], 1.2, '#17111b', { a: 0, b: 0 }); } Quill.lines(c, [[0, 475, w, 475]], 5, '#17111b', { a: 0, b: 0, wob: 0 }); Quill.lines(c, [[0, 474.6, w, 474.6]], 2.6, '#b98a3e', { a: 0, b: 0, wob: 0 }); RING.mist(c, w, 470, 540, '#14142c', 0.6, 0.2);
    }) },
    { par: 0.13, w: 1.7, tall: 190, paint: RING.at(0, (c, w, h, R, p) => {
      // four poles that go up through the picture into the roof, with ropes, lamps and flags from one to the next
      for (let i = 0; i < 4; i++) { const x0 = (i + 0.5) / 4 * w, x1 = (i + 1.5) / 4 * w; for (const d of [0, -w]) { for (const [y, s] of [[-170, 60], [60, 40]]) RING.rope(c, [x0 + d, y - 20, (x0 + x1) / 2 + d, y + s, x1 + d, y - 20], 2.6, '#8f7650'); P26.bunting(c, x0 + d, 92, x1 + d, 92, 50, 17, 13); P26.bulbs(c, x0 + d, 196, x1 + d, 196, 64, 19, 2.5); } }
      for (let i = 0; i < 4; i++) p((i + 0.5) / 4 * w, 40, X => { P26.pole(c, X, 512, 712, 20, { lamps: false }); for (const Y of [90, 194]) { RING.braid(c, X - 13, Y - 4, 26, 8, '#b98a3e'); RING.knob(c, X + 14, Y, 4); RING.knob(c, X - 14, Y, 4); } });
      c.fillStyle = '#191421'; c.fillRect(0, 440, w, h - 440); P26.stands(c, 0, w, 494, 3, 17, 47, 1.55, { every: w, wood: '#7a553f' }); RING.mist(c, w, 420, 540, '#171630', 0.12, 0.44, 414);
      const n = 26; for (let i = 0; i < n; i++) { const x = i * w / n, k = i & 1 ? '#dcc79c' : '#8f3530'; Quill.fill(c, RING.box(x, 510, w / n, 40), k); Quill.dabs(c, [x, 510, w / n, 34], [RING.lt(k, 0.3), RING.dk(k, 0.35)], 7, { size: [14, 40], a: 0.36, seed: i }); if (i & 1) P26.star(c, x + w / n / 2, 527, 10, '#8f3530'); else P26.star(c, x + w / n / 2, 527, 7, '#d2a24c'); Quill.line(c, [x, 510, x, 540], 1.4, RING.INK, { a: 0, b: 0 }); } Quill.lines(c, [[0, 508, w, 508]], 7, RING.INK, { a: 0, b: 0, wob: 0 }); Quill.lines(c, [[0, 508, w, 508]], 4.6, '#b98a3e', { a: 0, b: 0, wob: 0 }); Quill.lines(c, [[0, 507, w, 507]], 1.2, '#f0d69a', { a: 0, b: 0, wob: 0 });
    }) },
  ],
  live(t, k, at) {
    const ch = P26.cheer, q0 = reduceMotion ? 0 : 1, c = Quill.raw(ctx);
    if (k === 0) { // magnesium flashes in the dark stands, from the first cameras
      for (let i = 0; i < 5 + ch * 12; i++) { const h = hash(i, Math.floor(t * 1.1 + i * 0.37)), u = (t * 1.1 + i * 0.37) % 1, q = at(h % 1440, 310 + (h >>> 12) % 130); if (q.on && u < 0.12) { c.fillStyle = `rgba(255,250,226,${0.85 - u * 6})`; c.beginPath(); for (let j = 0; j < 8; j++) { const a = j * 0.785 + i, r = j & 1 ? 1.8 : 5; c.lineTo(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r); } c.fill(); } }
      // two slow beams from the lamp ring
      for (let i = 0; i < 3; i++) { const a = Math.sin(t * 0.35 * q0 + i * 2.1) * 0.3 + (i - 1) * 0.42, x0 = W / 2 + (i - 1) * 130, y0 = 26, L = 640, g = c.createLinearGradient(x0, y0, x0 + Math.sin(a) * L, y0 + Math.cos(a) * L); g.addColorStop(0, 'rgba(255,232,186,0.17)'); g.addColorStop(0.8, 'rgba(255,232,186,0.03)'); g.addColorStop(1, 'rgba(255,232,186,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x0 - 5, y0); c.lineTo(x0 + Math.sin(a - 0.09) * L, y0 + Math.cos(a - 0.09) * L); c.lineTo(x0 + Math.sin(a + 0.09) * L, y0 + Math.cos(a + 0.09) * L); c.lineTo(x0 + 5, y0); c.closePath(); c.fill(); }
    }
    if (k === 1) RING.fans(t, 24, 1632, (i, h) => at(h % 1632, 478 - (i % 3) * 26), ch, 17);
  },
});
// people who jump up from their seats and wave, over a painted crowd: n of them, at(i, h) = where the head of one is now
Object.assign(RING, {
  fans(t, n, w, at, ch, s) {
    const q0 = reduceMotion ? 0 : 1; for (let i = 0; i < n; i++) {
      const h = hash(i, 911), q = at(i, h); if (!q.on || ch < 0.15 && i > n * 0.34) continue; const v = Math.max(0, Math.sin(t * (5 + h % 4) * q0 + i)) * (0.25 + ch), kind = this.KINDS[h % 10], coat = this.COATS[(h >>> 5) % 10], up = v > 0.12 || !q0, y = q.y - v * s * 0.6 - s * 0.24, k = s / 19 * q.s;
      const sp = this.sp('fan' + kind + coat + (up ? 1 : 0), 66, 68, 32, 66, c => LUCKD.guest(c, kind, { bust: true, mood: 'joy', coat, hat: 'none', arms: up ? [[-15, -40], [18, -42]] : [[-12, -9], [14, -9]] }), 1); if (sp === Quill.none) continue;
      ctx.save(); ctx.translate(q.x, y + 30 * k); ctx.scale(h & 64 ? -k : k, k); ctx.drawImage(sp, -sp.px / (_spriteScale * sp.k), -sp.py / (_spriteScale * sp.k), 66, 68); ctx.restore();
    }
  },
});
