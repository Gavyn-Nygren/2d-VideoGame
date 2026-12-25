/* Pip & Bo - World 30, Time Chase: the pen its ten eras are drawn with (Dec 2026). The look is js/quill.js's: warm ink that
   swells, gouache under it, hatching in the shadow, light from the upper right. This adds what the eras share: things made of
   brass, cloth, wood and stone, and people from any century.

     TimePen.sp(key, w, h, ox, oy, paint, k)   a picture that is painted once and kept (artSprite); paint gets the plain context
     TimePen.put(sp, x, y, turn, sx, sy)       laid down at (x, y)
   Shapes (a path of js/quill.js):
     TimePen.poly(x, y, ...)  TimePen.soft(x, y, ...)   corners, or a smooth outline through the points      TimePen.oval, TimePen.box
     TimePen.tube([x, y, ...], w)              a limb along a line: w wide, or w(u) at u = 0..1; its far end is round (cap), the near one
                                            too (round).  .P its outline, .L its middle
   Bodies, finished in one go (o.w: ink, o.seed):
     TimePen.metal(c, P, ramp, o)   ramp: TimePen.brass, copper, iron, steel, bronze, silver. o.v: lit from above, o.mark: engraving
     TimePen.cloth(c, P, col, o)    o.folds: [[x, y, ...], ...] creases, o.trim: a hem's colour along these lines [[...], ...]
     TimePen.wood(c, P, col, o)     o.ang: which way the grain runs      TimePen.board(c, x, y, w, h, col, seed)  one plank
     TimePen.rock(c, P, col, o)     a stone somebody dressed: o.moss, o.cracks
     TimePen.skin(c, P, col, o)
   Small things: TimePen.rivet, rope, gem, numeral (I V X cut with a chisel), text (a word painted with a brush)
     TimePen.man(c, o)              a person, feet at (0, 0), facing right (see there)
   Fire, smoke, people, portals and clocks: time-art.js */
'use strict';

const TimePen = {
  INK: '#241a1c',
  // dark ... light
  brass: ['#3f2817', '#74502a', '#ab7c38', '#cfa352', '#f0d696'], copper: ['#38170f', '#6e3220', '#a4522f', '#c97a4a', '#f0b98a'], iron: ['#1d1b20', '#3a373c', '#5f5b5e', '#8b8680', '#cfc7b6'], steel: ['#2f333b', '#5a606a', '#8d949a', '#bcc1c0', '#f1efe2'],
  bronze: ['#2f2416', '#5f4826', '#8f6f36', '#b9964e', '#e6cf92'], silver: ['#3a3a42', '#6c6d74', '#9fa1a2', '#cccbc4', '#f6f2e6'], white: ['#4c4a4e', '#8d8a86', '#c2bdb2', '#e2dccd', '#fbf6e8'], gold: ['#4a2c12', '#8a5a1e', '#c48f34', '#e6bd5c', '#fff0b8'],

  sp(key, w, h, ox, oy, paint, k = 1.6) { return artSprite('tp' + key, w, h, ox, oy, c => { const u = Quill.pure; Quill.pure = true; c = Quill.raw(c); c.lineJoin = c.lineCap = 'round'; try { paint(c); } finally { Quill.pure = u; } }, k); },
  put(sp, x, y, a = 0, sx = 1, sy = sx) { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); blitSprite(sp, 0, 0); ctx.restore(); },

  // ---------- shapes
  poly: (...q) => Quill.path(g => { g.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.closePath(); }),
  soft: (...q) => Quill.path(g => { const e = Quill.curve(q, true); g.moveTo(e[0], e[1]); for (let i = 2; i < e.length; i += 2) g._add(e[i], e[i + 1], 0); g.closePath(); }),
  // points [x, y] straight on, [cx, cy, x, y] in a curve
  P(pts) { return Quill.path(g => { pts.forEach((p, i) => (i ? (p.length > 4 ? g.bezierCurveTo(...p) : p.length > 2 ? g.quadraticCurveTo(...p) : g.lineTo(p[0], p[1])) : g.moveTo(p[0], p[1]))); g.closePath(); }); },
  oval: (x, y, a, b = a, r = 0) => Quill.path(g => g.ellipse(x, y, a, b, r, 0, 6.2832)),
  box: (x, y, w, h, r = 0) => Quill.path(g => (r ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h))),
  tube(q, w, cap = 1, round = 0) {
    const L = q.length > 4 ? Quill.curve(q) : q.slice(), n = L.length / 2, A = [], B = [], E = [], S0 = [];
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = L[b * 2] - L[a * 2], dy = L[b * 2 + 1] - L[a * 2 + 1], l = Math.hypot(dx, dy) || 1, r = (typeof w === 'function' ? w(i / (n - 1)) : w) / 2, nx = -dy / l * r, ny = dx / l * r; A.push(L[i * 2] + nx, L[i * 2 + 1] + ny); B.push(L[i * 2] - nx, L[i * 2 + 1] - ny);
      if (i === n - 1 && cap) for (let k = 1; k < 8; k++) { const t = k / 8 * 3.1416; E.push(L[i * 2] + nx * Math.cos(t) + dx / l * r * Math.sin(t), L[i * 2 + 1] + ny * Math.cos(t) + dy / l * r * Math.sin(t)); }
      if (!i && round) for (let k = 1; k < 6; k++) { const t = k / 6 * 3.1416; S0.push(L[0] - nx * Math.cos(t) - dx / l * r * Math.sin(t) * 0.7, L[1] - ny * Math.cos(t) - dy / l * r * Math.sin(t) * 0.7); }
    }
    return { L, P: Quill.path(g => { g.moveTo(A[0], A[1]); for (let i = 2; i < A.length; i += 2) g._add(A[i], A[i + 1], 0); for (let i = 0; i < E.length; i += 2) g._add(E[i], E[i + 1], 0); for (let i = B.length - 2; i >= 0; i -= 2) g._add(B[i], B[i + 1], 0); for (let i = 0; i < S0.length; i += 2) g._add(S0[i], S0[i + 1], 0); g.closePath(); }) };
  },

  // ---------- bodies
  metal(c, P, ramp, o = {}) {
    const b = P.box(), sd = o.seed || 1, m = Math.min(b[2], b[3]), ink = o.ink || this.INK, area = b[2] * b[3], R = Brush.rng(sd + 40), g = o.v ? c.createLinearGradient(b[0], b[1] + b[3], b[0] + m * 0.12, b[1]) : c.createLinearGradient(b[0], b[1] + b[3] * 0.12, b[0] + b[2], b[1]);
    [[0, 1], [0.1, 0], [0.32, 1], [0.52, 2], [0.68, 3], [0.77, 4], [0.86, 3], [0.95, 2], [1, 1]].forEach(([u, i]) => g.addColorStop(u, ramp[i])); P.on(c); c.fillStyle = g; c.fill(); c.save(); P.on(c); c.clip();
    if (m > 8) { Quill.dabs(c, b, [ramp[4], ramp[1], ramp[3], ramp[2]], Math.min(80, Math.round(area / 160) + 3), { size: [clamp(m * 0.3, 4, 40), clamp(m * 0.9, 9, 90)], ang: o.v ? 0 : 1.57, turn: 0.18, a: 0.2, seed: sd }); Quill.dabs(c, b, ['#4f5a44', '#33231c'], Math.min(22, Math.round(area / 900)), { size: [6, clamp(m * 0.6, 9, 44)], turn: 1.5, a: 0.18, seed: sd + 5 }); }
    if (m > 14) { const L = [], D = []; for (let i = 0; i < Math.min(60, area / 260); i++) { const x = b[0] + R() * b[2], y = b[1] + R() * b[3], l = R(3, 13), a = R(-0.25, 0.25) + (o.v ? 0 : R() < 0.7 ? 0 : 1.4); (i & 1 ? L : D).push([x, y, x + Math.cos(a) * l, y + Math.sin(a) * l]); } Quill.lines(c, L, 0.5, rgbaOf(ramp[4], 0.42), { wob: 0.1, seed: sd }); Quill.lines(c, D, 0.5, rgbaOf(ramp[0], 0.42), { wob: 0.1, seed: sd + 1 }); }
    if (o.mark) o.mark(b, ink); c.restore(); if (o.shade !== 0) Quill.shade(c, P, ink, { a: o.shade || 0.42, k: o.k === undefined ? 0.5 : o.k, seed: sd, gap: o.gap, cross: o.cross }); Quill.ink(c, P, o.w || clamp(0.7 + Math.sqrt(m) * 0.16, 0.8, 3.4), ink, { seed: sd, wob: clamp(m * 0.006, 0.05, 0.4) }); return P;
  },
  cloth(c, P, col, o = {}) {
    Quill.form(c, P, col, Object.assign({ ink: o.ink || Quill.inkOf(hexOf(col)), per: 60, a: 0.3, turn: 0.3, mark: (b, ink) => { if (o.pat) o.pat(b, ink); if (o.trim) { Quill.lines(c, o.trim[1], o.trim[2] || 2, o.trim[0], { smooth: true, a: 0, b: 0, wob: 0.1 }); } if (o.folds) { const w = o.fw || 1.1; Quill.lines(c, o.folds.map(q => q.map((v, i) => v + (i & 1 ? 0 : w * 1.4))), w * 1.6, rgbaOf(qMix(col, '#fff0d8', 0.45), 0.42), { smooth: true, seed: 3 }); Quill.lines(c, o.folds, w, rgbaOf(ink, 0.72), { smooth: true, seed: 4, a: 0.1, b: 0.5 }); } } }, o)); return P;
  },
  wood(c, P, col, o = {}) {
    const ang = o.ang || 0, sd = o.seed || 1, R = Brush.rng(sd + 17), co = Math.cos(ang), si = Math.sin(ang);
    Quill.form(c, P, col, Object.assign({ ang, turn: 0.1, per: 90, a: 0.32 }, o, { mark: (b, ink) => {
      const L = [], M = [], n = Math.min(60, Math.round((Math.abs(si) * b[2] + Math.abs(co) * b[3]) / (o.grain || 3.4) * Math.max(1, (Math.abs(co) * b[2] + Math.abs(si) * b[3]) / 90))); for (let i = 0; i < n; i++) { const x = b[0] + R() * b[2], y = b[1] + R() * b[3], l = R(14, 60), q = []; for (let k = 0; k <= 3; k++) { const d = (k / 3 - 0.5) * l, e = R(-0.8, 0.8); q.push(x + co * d - si * e, y + si * d + co * e); } (i % 3 ? L : M).push(q); }
      Quill.lines(c, M, 0.8, rgbaOf(qMix(col, '#ffe9c0', 0.5), 0.4), { smooth: true, seed: sd, a: 0.3, b: 0.4 }); Quill.lines(c, L, 0.6, rgbaOf(ink, 0.45), { smooth: true, seed: sd + 2, a: 0.3, b: 0.4 });
      if (b[2] * b[3] > 700) for (let i = 0; i < Math.min(5, b[2] * b[3] / 2400); i++) { const x = b[0] + R(0.1, 0.9) * b[2], y = b[1] + R(0.2, 0.8) * b[3], r = R(1.2, 2.4); c.save(); c.translate(x, y); c.rotate(ang); Quill.ink(c, TimePen.oval(0, 0, r * 2.1, r), 0.6, rgbaOf(ink, 0.6), { seed: i }); Quill.fill(c, TimePen.oval(0, 0, r, r * 0.5), rgbaOf(ink, 0.6)); c.restore(); }
      if (o.mark) o.mark(b, ink);
    } })); return P;
  },
  board(c, x, y, w, h, col, seed = 1, o = {}) { const n = Quill.n1(seed, 3.1) * 0.6, m = Quill.n1(seed, 7.7) * 0.6; return this.wood(c, this.poly(x + n, y + m * 0.6, x + w + m, y - n * 0.6, x + w - n, y + h + n * 0.5, x - m, y + h - m * 0.5), qMix(col, seed & 1 ? '#2a1a14' : '#ffe6b8', 0.05 + 0.07 * Math.abs(n)), Object.assign({ ang: w > h ? 0 : 1.57, seed }, o)); },
  rock(c, P, col, o = {}) {
    const sd = o.seed || 1, R = Brush.rng(sd + 9), b = P.box(), m = Math.min(b[2], b[3]);
    Quill.fill(c, P, col); c.save(); P.on(c); c.clip(); Quill.dabs(c, b, [qMix(col, '#fff4d8', 0.42), qMix(col, '#2a2430', 0.4), qMix(col, '#7c8470', 0.3), col, qMix(col, '#c49a6a', 0.25)], Math.min(200, 8 + b[2] * b[3] / 90), { size: [clamp(m * 0.16, 5, 26), clamp(m * 0.5, 9, 64)], turn: 1.4, a: 0.34, seed: sd });
    // the lit edge along the top, chips, pits and cracks
    const g = c.createLinearGradient(b[0], b[1] + b[3], b[0] + b[2] * 0.5, b[1]); g.addColorStop(0, 'rgba(34,26,38,0.42)'); g.addColorStop(0.5, 'rgba(34,26,38,0.08)'); g.addColorStop(1, 'rgba(255,240,208,0.3)'); c.fillStyle = g; c.fillRect(b[0], b[1], b[2], b[3]);
    const ink = Quill.inkOf(hexOf(col)), D = [], K = []; for (let i = 0; i < Math.min(70, b[2] * b[3] / 130); i++) { const x = b[0] + R() * b[2], y = b[1] + R() * b[3], r = R(0.5, 1.9); D.push([x - r, y, x, y + r * 0.7, x + r, y - r * 0.2]); } Quill.lines(c, D, 0.8, rgbaOf(ink, 0.55), { smooth: true }); Quill.lines(c, D.map(q => q.map((v, i) => v + (i & 1 ? 1 : 0.4))), 0.6, 'rgba(255,246,222,0.5)', { smooth: true });
    for (let i = 0; i < (o.cracks === undefined ? Math.round(m / 24) : o.cracks); i++) { let x = b[0] + R(0.1, 0.9) * b[2], y = b[1] + (i & 1 ? 0 : R(0.2, 0.7) * b[3]), a = R(0.9, 2.2); const q = [x, y]; for (let k = 0; k < 5; k++) { x += Math.cos(a) * m * R(0.05, 0.15); y += Math.sin(a) * m * R(0.05, 0.15); a += R(-0.8, 0.8); q.push(x, y); } K.push(q); } Quill.carve(c, K, 1, rgbaOf(ink, 0.75), { smooth: false });
    if (o.moss) Quill.dabs(c, [b[0], b[1] + (o.mossAt || 0) * b[3], b[2], b[3] * 0.3], [o.moss, qMix(o.moss, '#26301c', 0.4), qMix(o.moss, '#e6e2a0', 0.35)], Math.round(b[2] * (o.much || 0.5)), { size: [4, 11], turn: 0.7, a: 0.7, seed: sd + 3 }); if (o.mark) o.mark(b, ink); c.restore();
    Quill.shade(c, P, ink, { a: 0.5, k: o.k, seed: sd, gap: o.gap }); Quill.ink(c, P, o.w || clamp(0.8 + Math.sqrt(m) * 0.12, 0.9, 2.6), ink, { seed: sd, wob: clamp(m * 0.01, 0.1, 0.7) }); return P;
  },
  skin(c, P, col, o = {}) { Quill.form(c, P, col, Object.assign({ per: 20, a: 0.26, shade: 0.36, ink: '#3a2220' }, o)); return P; },

  // ---------- small things
  rivet(c, x, y, r = 1.6, ramp = this.brass) { c.fillStyle = 'rgba(24,12,12,0.5)'; c.beginPath(); c.arc(x - r * 0.3, y + r * 0.5, r * 1.25, 0, 6.3); c.fill(); c.fillStyle = ramp[1]; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); c.fillStyle = ramp[3]; c.beginPath(); c.arc(x + r * 0.16, y - r * 0.18, r * 0.66, 0, 6.3); c.fill(); c.fillStyle = ramp[4]; c.beginPath(); c.arc(x + r * 0.3, y - r * 0.34, r * 0.28, 0, 6.3); c.fill(); },
  // a rope along q: twisted strands, ink on both sides
  rope(c, q, w = 3, col = '#b0925e') {
    Quill.line(c, q, w + 1.4, '#2f211a', { smooth: true, a: 0, b: 0, wob: 0.15 }); Quill.line(c, q, w, col, { smooth: true, a: 0, b: 0, wob: 0.15 }); const D = Quill.dense(q.length > 4 ? Quill.curve(q) : q, Math.max(1.8, w * 0.7)), L = []; for (let i = 2; i < D.length - 2; i += 2) { const tx = D[i + 2] - D[i - 2], ty = D[i + 3] - D[i - 1], l = Math.hypot(tx, ty) || 1, nx = -ty / l * w * 0.44, ny = tx / l * w * 0.44; L.push([D[i] - nx - tx / l * w * 0.3, D[i + 1] - ny - ty / l * w * 0.3, D[i] + nx + tx / l * w * 0.3, D[i + 1] + ny + ty / l * w * 0.3]); } Quill.lines(c, L, w * 0.12 + 0.35, 'rgba(58,36,20,0.75)', { wob: 0, a: 0, b: 0 });
  },
  // I, V, X as a chisel or a brush makes them: the middle of the number at (x, y), h high
  numeral(c, s, x, y, h, col = this.INK, w = h * 0.13) {
    const adv = { I: 0.34, V: 0.72, X: 0.72 }, tw = [...s].reduce((a, k) => a + adv[k] * h, 0); let X = x - tw / 2; const T0 = [], T1 = [], S = []; for (const k of s) { const a = adv[k] * h, y0 = y - h / 2, y1 = y + h / 2; if (k === 'I') { T0.push([X + a / 2, y0, X + a / 2, y1]); S.push([X + a * 0.14, y0, X + a * 0.86, y0], [X + a * 0.14, y1, X + a * 0.86, y1]); } else if (k === 'V') { T0.push([X + a * 0.1, y0, X + a / 2, y1]); T1.push([X + a / 2, y1, X + a * 0.9, y0]); S.push([X - a * 0.06, y0, X + a * 0.3, y0], [X + a * 0.74, y0, X + a * 1.04, y0]); } else { T0.push([X + a * 0.1, y0, X + a * 0.9, y1]); T1.push([X + a * 0.88, y0, X + a * 0.12, y1]); S.push([X - a * 0.04, y0, X + a * 0.28, y0], [X + a * 0.72, y1, X + a * 1.04, y1]); } X += a; }
    const q = { wob: 0, a: 0, b: 0 }; Quill.lines(c, T0, w, col, q); Quill.lines(c, T1, w * 0.45, col, q); if (h > 6) Quill.lines(c, S, w * 0.4, col, q);
  },
  // a word painted by hand. It takes the look's own letters (js/quill.js); they are laid down one by one, a little unsteady
  text(c, s, x, y, h, col = this.INK, o = {}) {
    c.save(); Quill.letters(c); c.font = `${h}px "Lilita One", serif`; const f = Quill.face ? Quill.face(`${h}px "Lilita One", serif`) : 0; if (f) c.font = f; c.textBaseline = 'middle'; c.textAlign = 'left'; const sp = o.gap || 0, W0 = [...s].map(k => c.measureText(k).width + sp), tw = W0.reduce((a, b) => a + b, 0), k = o.max && tw > o.max ? o.max / tw : 1; c.translate(x, y); c.scale(k, 1); let X = -tw / 2; [...s].forEach((ch, i) => { const n = Quill.n1(7, i * 1.7 + h); c.save(); c.translate(X, n * h * 0.03); c.rotate(n * 0.02); if (o.cut) { c.fillStyle = 'rgba(255,240,208,0.5)'; c.fillText(ch, h * 0.03, h * 0.05); } c.fillStyle = col; c.fillText(ch, 0, 0); c.restore(); X += W0[i]; }); c.restore();
  },
  gem(c, x, y, r, col) { const P = this.oval(x, y, r); Quill.fill(c, P, col); c.fillStyle = 'rgba(20,10,20,0.35)'; c.beginPath(); c.arc(x - r * 0.25, y + r * 0.3, r * 0.62, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,250,235,0.85)'; c.beginPath(); c.ellipse(x + r * 0.32, y - r * 0.38, r * 0.3, r * 0.2, -0.6, 0, 6.3); c.fill(); Quill.ink(c, P, clamp(r * 0.24, 0.6, 1.4), this.INK, { wob: 0.05 }); },
  shadow(c, x, y, r, a = 0.34) { for (const [k, q] of [[1, 0.4], [0.72, 0.5]]) { c.fillStyle = `rgba(28,20,26,${a * q})`; c.beginPath(); c.ellipse(x, y, r * k, Math.max(2, r * 0.13 * k), 0, 0, 6.3); c.fill(); } },
};

/* TimePen.man(c, o): one of history's people, feet at (0, 0), facing right. o: { s: height in px, skin, hair, top, leg, shoe, sleeve: colour or 0 for a
   bare arm, robe: a long one (true) or its length 0..1, trim: a hem's colour, over: a mantle thrown over one shoulder, cloak: down the back, armor: a
   ramp of TimePen, apron, sash, belt, tie, vest, pose: idle cheer up pull point clap sit, step: -1 or 1 mid-stride, sleep, long: long hair, bun, beard,
   stache, old, hat: band laurel helm nose cap (with a peak) coif (without) beret hood straw bowler felt scarf, hatCol, band, crest, hold: (c) => what the front hand holds } */
TimePen.man = function (c, o) {
  const T = TimePen, s = o.s || 60, q = s / 100, W1 = clamp(0.95 / q, 1.1, 2.3), sk = o.skin || '#d9a27a', top = o.top || '#9a6a44', leg = o.leg || '#5a4636', hair = o.hair || '#4a3024', pose = o.pose || 'idle', I = T.INK, per = clamp(26 / q, 24, 90), up = pose === 'cheer' || pose === 'up';
  const f = (P, col, m) => Quill.form(c, P, col, Object.assign({ w: W1, per, gap: clamp(2 / q, 2.4, 5), ink: Quill.inkOf(hexOf(col)), a: 0.3 }, m)), ln = (L, w, col, m) => Quill.lines(c, L, w * W1, col, Object.assign({ smooth: true, a: 0.1, b: 0.3, wob: 0.1 }, m)), sk2 = hexOf(qMix(sk, '#6a2c22', 0.25)), far = col => hexOf(qMix(col, '#241c2c', 0.24));
  c.save(); c.scale(q, q); c.lineJoin = c.lineCap = 'round';
  const slv = o.sleeve === undefined ? top : o.sleeve, long = o.robe === true ? 1 : o.robe || 0, hem = -46 + 36 * long, sit = pose === 'sit';
  // an arm: shoulder, elbow, hand
  const arm = (x0, y0, x1, y1, x2, y2, back) => {
    const A = T.tube([x0, y0, x1, y1, x2, y2], u => 7.6 - u * 2.6), col = back ? far(sk) : sk; f(A.P, col, { shade: 0.35 }); const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, H = T.soft(x2 - uy * 3, y2 + ux * 3, x2 + ux * 5 - uy * 3.4, y2 + uy * 5 + ux * 3.4, x2 + ux * 8, y2 + uy * 8, x2 + ux * 5 + uy * 3.2, y2 + uy * 5 - ux * 3.2, x2 + uy * 2.8, y2 - ux * 2.8); f(H, col, { shade: 0.3 }); ln([[x2 + ux * 4 - uy, y2 + uy * 4 + ux, x2 + ux * 7 - uy, y2 + uy * 7 + ux], [x2 + ux * 4 + uy, y2 + uy * 4 - ux, x2 + ux * 7 + uy, y2 + uy * 7 - ux]], 0.45, rgbaOf(I, 0.7));
    const c0 = slv || top, sc = back ? far(c0) : c0, e = slv ? 0.8 : 0.3, Q = [x0, y0, x1, y1, x1 + dx * (e > 0.5 ? 0.62 : 0.02), y1 + dy * (e > 0.5 ? 0.62 : 0.02)]; if (!slv) { Q[2] = x0 + (x1 - x0) * 0.4; Q[3] = y0 + (y1 - y0) * 0.4; Q[4] = x0 + (x1 - x0) * 0.72; Q[5] = y0 + (y1 - y0) * 0.72; }
    const S = T.tube(Q, u => (slv ? 10 - u * 1.4 : 9.6 + u * 2), 0, 1); f(S.P, sc, {}); const m = S.L.length, ex = S.L[m - 2], ey = S.L[m - 1], qx = ex - S.L[m - 4], qy = ey - S.L[m - 3], ql = Math.hypot(qx, qy) || 1, r = slv ? 4.2 : 5.6; ln([[ex - qy / ql * r, ey + qx / ql * r, ex + qy / ql * r, ey - qx / ql * r]], 1.2, o.trim || rgbaOf(qMix(sc, '#f4e4c0', 0.45), 0.9), { a: 0, b: 0 }); if (slv) ln([[x1 - 3, y1 - 1, x1 + 1, y1 + 1.6], [x1 - 2, y1 + 3, x1 + 2.4, y1 + 3.4]], 0.5, rgbaOf(I, 0.6));
  };
  // ----- legs
  const lean = pose === 'pull' ? 0.36 : 0, st = o.step || 0;
  if (!sit) for (const d of [1, -1]) {
    const x0 = d * 4.6, a = pose === 'pull' ? (d > 0 ? 9 : -13) : st * d * -11, fx = x0 + a, k = x0 + a * 0.42 + (a || pose === 'pull' ? 2.6 : 0.6), bare = !o.leg || long, col = bare ? sk : leg, L = T.tube([x0, -48, k, -24, fx, -4], u => (bare ? 9 : 10.6) - u * (bare ? 4 : 3.6)); f(L.P, d > 0 ? far(col) : col, { ang: 1.57 });
    if (!bare) ln([[k - 3, -25, k + 2.4, -23]], 0.5, rgbaOf(I, 0.6)); const lift = a < 0 && st ? 1.4 : 0, F = T.soft(fx - 4, -7, fx + 2.6, -7.4, fx + 6, -3.4, fx + 10.4, -1.6, fx + 9.6, 0.8, fx - 4, 0.8, fx - 5, -3); c.save(); c.translate(0, -lift); f(F, o.shoe || '#4a3024', { shade: 0.3 }); if (bare) ln([[fx - 4.4, -9, fx + 2.6, -11], [fx - 4, -13, fx + 2.8, -15]], 0.7, o.shoe || '#4a3024'); c.restore();
  }
  c.translate(0, sit ? -2 : -46); c.rotate(lean); c.translate(0, sit ? 0 : 46);
  if (o.cloak) { const C = T.soft(-9, -80, -15, -66, -19 - st * 2, -36, -20, -10, -8, -8, 6, -12, 8, -60, 6, -80); f(C, o.cloak, { ang: 1.5 }); ln([[-12, -66, -15, -38, -15, -12], [-7, -62, -9, -36, -8, -12]], 0.7, rgbaOf(I, 0.6)); }
  // the far arm
  if (pose === 'pull') arm(6, -76, 18, -68, 30, -70, 1); else if (up) arm(-10, -76, -21, -86, pose === 'up' ? -17 : -23, pose === 'up' ? -110 : -102, 1); else if (pose !== 'clap') arm(-10, -75, -15.4, -61, sit ? -4 : -14, sit ? -50 : -47, 1);
  // ----- the body: tunic, coat or robe
  const w0 = o.armor ? 1.06 : 1, B = Quill.path(g => { g.moveTo(-4, -81.5); g.quadraticCurveTo(-13, -80, -14 * w0, -73); g.quadraticCurveTo(-11, -62, -10 * w0, -52); if (long) { g.quadraticCurveTo(-13, -36, -14 - long * 2, hem); g.quadraticCurveTo(-4, hem + 3, 1, hem + 0.6); g.quadraticCurveTo(8, hem + 3, 15 + long * 2, hem); g.quadraticCurveTo(13, -36, 10.4, -52); } else { g.lineTo(-11.6, sit ? -44 : -37); g.quadraticCurveTo(0, sit ? -41 : -33.6, 12, sit ? -44 : -37); g.lineTo(10.4 * w0, -52); } g.quadraticCurveTo(12, -62, 14 * w0, -73); g.quadraticCurveTo(12, -80, 6, -81.5); g.closePath(); }), yb = long ? hem : -37;
  const fold = [[-8, -72, -6, -62, -7, -54], [8, -71, 7, -62, 8, -54], [-6, -50, -8.6, (yb - 50) / 2, -9, yb - 1], [0, -50, -0.6, (yb - 50) / 2, 0.6, yb], [6, -50, 8, (yb - 50) / 2, 8.6, yb - 1]];
  f(B, top, { ang: 1.5, mark: () => { ln(fold, 0.9, rgbaOf(Quill.inkOf(hexOf(top)), 0.6)); if (o.trim) ln([[-16, hem - 2, -4, hem + 0.6, 1, hem - 1.6, 8, hem + 0.6, 17, hem - 2]], 2, o.trim, { a: 0, b: 0 }); if (o.sash) { ln([[-14, -78, 0, -64, 13, -48]], 5, '#2a1c1c', { a: 0, b: 0 }); ln([[-14, -78, 0, -64, 13, -48]], 4, o.sash, { a: 0, b: 0 }); } } });
  if (sit) { const L = T.soft(-11, -50, 2, -51, 17, -46, 19, -38, 12, -34, -9, -36); f(L, long ? top : leg, { ang: 0.1 }); }
  if (o.vest) { const V = T.poly(-12, -78, -4, -81, 1, -60, 6, -81, 13, -78, 11.4, -50, 4, -44, 0, -50, -4, -44, -10.4, -50); f(V, o.vest, { ang: 1.5 }); ln([[1, -60, 0.6, -50]], 0.6, I); for (const y of [-58, -54, -50]) T.gem(c, 2.6, y, 0.9, '#c9a050'); }
  if (o.tie) { ln([[1, -80, 0.4, -70, 1.4, -62]], 2, o.tie, { b: 0 }); }
  if (o.armor) { const A = Quill.path(g => { g.moveTo(-10, -80); g.quadraticCurveTo(1, -75, 11, -80); g.lineTo(14, -72); g.quadraticCurveTo(12, -60, 11, -50); g.quadraticCurveTo(1, -47, -10.6, -50); g.quadraticCurveTo(-12, -60, -13.4, -72); g.closePath(); }); T.metal(c, A, o.armor, { w: W1, seed: 3 }); ln([[-7, -66, -1, -63, 1, -70], [9, -66, 4, -63, 1, -70], [0.6, -62, 0.4, -52], [-5, -57, 0, -55.6, 6, -57]], 0.7, rgbaOf(I, 0.65)); for (let i = 0; i < 5; i++) { const x = -9.6 + i * 4.6, P = T.poly(x, -50, x + 4, -50, x + 4.6, -39, x - 0.4, -39); f(P, '#7a4a2e', { ang: 1.5, shade: 0.3 }); } }
  if (o.belt) { ln([[-10.6, -52.4, 0, -51, 10.8, -52.4]], 2.6, I, { a: 0, b: 0 }); ln([[-10.4, -52.4, 0, -51, 10.6, -52.4]], 1.8, o.belt, { a: 0, b: 0 }); T.gem(c, 2, -51.2, 1.7, '#c9a050'); }
  if (o.apron) { const A = T.poly(-7, -66, 7.6, -66, 10, -50, 11, long ? -20 : -34, -10, long ? -20 : -34, -9, -50); f(A, o.apron, { ang: 1.5, shade: 0.35 }); ln([[-4, -48, -5, -24], [4, -48, 5.6, -24]], 0.5, rgbaOf(I, 0.45)); }
  if (o.over) { const M = T.soft(-14, -77, -6, -82, 2, -76, 11, -62, 14, -50, 13, long ? -22 : -36, 4, long ? -18 : -33, -8, -40, -13, -56); f(M, o.over, { ang: 0.9 }); ln([[-11, -74, 0, -62, 10, -44], [-12, -66, -4, -54, 6, -36], [-12, -58, -6, -48, 0, -38]], 0.8, rgbaOf(Quill.inkOf(hexOf(o.over)), 0.65)); ln([[-6, -82, 2, -76, 11, -62, 14, -50]], 1, qMix(o.over, '#fff0d0', 0.5), {}); }
  // ----- the head
  const hx = 2, hy = -90; f(T.poly(-2.6, -78, -2.4, -84, 5, -84, 5.4, -78), sk2, { shade: 0 }); if (o.long) f(T.soft(hx - 10, hy - 6, hx - 13, hy + 4, hx - 12, hy + 15, hx - 5, hy + 17, hx + 2, hy + 8, hx - 2, hy - 4), hair, {}); if (o.bun) f(T.oval(hx - 11, hy - 3, 4.6), hair, {});
  const F = Quill.path(g => { g.moveTo(hx - 6.6, hy - 8); g.quadraticCurveTo(hx + 1, hy - 12, hx + 6.6, hy - 7.6); g.quadraticCurveTo(hx + 8.4, hy - 3, hx + 8, hy - 1); g.quadraticCurveTo(hx + 11.4, hy + 2, hx + 8.2, hy + 2.8); g.quadraticCurveTo(hx + 8.4, hy + 7.6, hx + 4, hy + 10); g.quadraticCurveTo(hx - 2, hy + 10.6, hx - 6.4, hy + 4); g.quadraticCurveTo(hx - 9, hy - 3, hx - 6.6, hy - 8); g.closePath(); }); f(F, sk, { shade: 0.36 }); c.fillStyle = 'rgba(178,66,48,0.24)'; c.beginPath(); c.ellipse(hx + 2, hy + 3.4, 2.8, 1.8, 0, 0, 6.3); c.fill(); f(T.oval(hx - 6, hy + 0.6, 2, 3, -0.2), sk2, { shade: 0, w: W1 * 0.7 });
  const br = o.old ? '#d8d0c0' : hair; for (const [x, w] of [[hx + 1.6, 1.7], [hx + 6.2, 1.3]]) { if (o.sleep) ln([[x - w * 1.2, hy - 1.4, x, hy - 0.4, x + w * 1.2, hy - 1.4]], 0.7, I); else { c.fillStyle = '#f5ecda'; c.beginPath(); c.ellipse(x, hy - 1.4, w * 1.15, 1.7, 0, 0, 6.3); c.fill(); c.fillStyle = '#241815'; c.beginPath(); c.ellipse(x + 0.5, hy - 1.2, 1, 1.35, 0, 0, 6.3); c.fill(); ln([[x - w * 1.3, hy - 2.2, x, hy - 3.2, x + w * 1.3, hy - 2.4]], 0.6, I); } ln([[x - w * 1.5, hy - 5 - (up ? 1 : 0), x + w * 1.4, hy - 5.6 - (up ? 0.6 : 0)]], 0.9, br); }
  if (up) { const M = T.soft(hx + 2, hy + 4.4, hx + 7.4, hy + 3.8, hx + 6.4, hy + 7.4, hx + 3.6, hy + 7.6); Quill.fill(c, M, '#5a201f'); Quill.ink(c, M, 0.5 * W1, I); } else ln([[hx + 2, hy + 5, hx + 4.4, hy + 6, hx + 7, hy + 4.8]], 0.6, I); if (o.old) ln([[hx - 2, hy + 1.4, hx, hy + 3], [hx + 0.4, hy - 7.6, hx + 5, hy - 8]], 0.4, rgbaOf(I, 0.6));
  if (o.beard) { const B2 = T.soft(hx - 6, hy + 2, hx - 1, hy + 4, hx + 3, hy + 3.4, hx + 8, hy + 3.4, hx + 8.8, hy + 8, hx + 6, hy + 15, hx + 1.6, hy + 18, hx - 4, hy + 13); f(B2, o.beard, { shade: 0.45 }); ln([[hx - 3, hy + 7, hx - 1, hy + 13], [hx + 1.4, hy + 8, hx + 2, hy + 16], [hx + 5.4, hy + 8, hx + 5, hy + 14]], 0.5, rgbaOf(I, 0.6)); ln([[hx + 2.4, hy + 5.8, hx + 4.6, hy + 6.8, hx + 6.8, hy + 5.6]], 0.8, '#5a2a22'); }
  if (o.stache) f(T.soft(hx + 5, hy + 2.6, hx + 1, hy + 3.4, hx - 2.4, hy + 6, hx + 2, hy + 5.8, hx + 5.4, hy + 4.6, hx + 9, hy + 5.8, hx + 11, hy + 4.6, hx + 8.4, hy + 2.8), o.stache, { shade: 0, w: W1 * 0.7 });
  // hair and hats
  const H = o.hat, hc = o.hatCol || '#a9823e', bald = H === 'helm' || H === 'nose' || H === 'hood' || H === 'scarf'; if (!bald && !o.bald) { const h2 = H && H !== 'band' && H !== 'laurel' ? 3 : 0, P = Quill.path(g => { g.moveTo(hx - 8, hy + 3); g.quadraticCurveTo(hx - 12, hy - 11 + h2, hx, hy - 13 + h2); g.quadraticCurveTo(hx + 8, hy - 13 + h2, hx + 8.2, hy - 5); g.quadraticCurveTo(hx + 4, hy - 9, hx, hy - 7.6); g.quadraticCurveTo(hx - 4, hy - 5, hx - 5.4, hy + 1); g.closePath(); }); f(P, hair, {}); ln([[hx - 7, hy - 2, hx - 5, hy - 8, hx + 2, hy - 11], [hx - 8.4, hy + 1, hx - 7.6, hy - 7, hx - 1, hy - 12]], 0.45, rgbaOf(qMix(hair, '#f4dcae', 0.4), 0.7)); }
  if (H === 'band') ln([[hx - 9, hy - 4, hx, hy - 8.6, hx + 8.2, hy - 6]], 1.7, hc, { a: 0, b: 0 });
  else if (H === 'laurel') for (let i = 0; i < 8; i++) { const a = -2.95 + i * 0.36; c.save(); c.translate(hx + Math.cos(a) * 9.6, hy - 1 + Math.sin(a) * 10); c.rotate(a + 1.9); f(T.soft(0, 0, 2, -3.4, 0, -7.6, -2, -3.4), i & 1 ? '#6b7f3c' : '#8c9a4c', { shade: 0, w: W1 * 0.6 }); c.restore(); }
  else if (H === 'helm') { if (o.crest) { const C = T.soft(hx - 11, hy + 8, hx - 17, hy - 4, hx - 13, hy - 18, hx - 1, hy - 22, hx + 9, hy - 17, hx + 9, hy - 12, hx - 2, hy - 13, hx - 9, hy - 4); f(C, o.crest, { ang: 1.2 }); const L = []; for (let i = 0; i < 9; i++) { const a = -3.3 + i * 0.27; L.push([hx - 1 + Math.cos(a) * 10, hy - 4 + Math.sin(a) * 10, hx - 1 + Math.cos(a) * 16, hy - 4 + Math.sin(a) * 17]); } ln(L, 0.5, rgbaOf(I, 0.6)); } const G = Quill.path(g => { g.moveTo(hx - 9.4, hy + 7); g.quadraticCurveTo(hx - 12, hy - 13, hx, hy - 14); g.quadraticCurveTo(hx + 10, hy - 13, hx + 10, hy - 3); g.lineTo(hx + 8.6, hy + 9); g.lineTo(hx + 5.4, hy + 9); g.lineTo(hx + 6, hy + 1); g.lineTo(hx + 7.4, hy - 3.6); g.lineTo(hx, hy - 3.8); g.lineTo(hx - 0.8, hy + 0.6); g.lineTo(hx + 1.4, hy + 9.6); g.lineTo(hx - 5, hy + 8.4); g.closePath(); }); T.metal(c, G, o.armor || T.bronze, { w: W1 }); }
  else if (H === 'nose') { const G = Quill.path(g => { g.moveTo(hx - 10, hy - 3); g.quadraticCurveTo(hx - 9, hy - 12, hx + 1, hy - 17); g.quadraticCurveTo(hx + 9, hy - 12, hx + 9.4, hy - 4.4); g.quadraticCurveTo(hx, hy - 6, hx - 10, hy - 3); g.closePath(); }); T.metal(c, G, T.steel, { w: W1 }); ln([[hx - 10, hy - 3.6, hx, hy - 6, hx + 9.6, hy - 4.6]], 1.8, '#8a6a34', { a: 0, b: 0 }); ln([[hx + 1, hy - 17, hx + 2.6, hy - 11, hx + 3, hy - 6]], 1.1, '#8a6a34', { a: 0, b: 0 }); f(T.poly(hx + 5, hy - 5, hx + 8.4, hy - 5, hx + 8.4, hy + 2.4, hx + 6, hy + 2.4), '#9aa0a2', { shade: 0, w: W1 * 0.7 }); }
  else if (H === 'cap') { f(T.soft(hx - 9.4, hy - 5, hx - 10, hy - 11, hx - 2, hy - 15.4, hx + 6, hy - 14, hx + 9, hy - 8, hx + 8, hy - 6), hc, {}); f(T.soft(hx + 4, hy - 8.4, hx + 11, hy - 7.6, hx + 14, hy - 5, hx + 5, hy - 6), far(hc), { shade: 0 }); T.gem(c, hx - 1, hy - 15, 1.1, hc); }
  else if (H === 'coif') { f(T.soft(hx - 10, hy - 3, hx - 10.6, hy - 10, hx - 5, hy - 15.4, hx + 2, hy - 15.6, hx + 8.4, hy - 11, hx + 9.4, hy - 6, hx, hy - 7.6), hc, {}); ln([[hx - 10.2, hy - 3.6, hx, hy - 7.4, hx + 9.4, hy - 6]], 2.6, far(hc), { a: 0, b: 0 }); ln([[hx - 5, hy - 13.6, hx - 4, hy - 9.4], [hx + 2, hy - 14, hx + 2.6, hy - 9.6]], 0.5, rgbaOf(I, 0.6)); }   // a close cap with a rolled brim, no peak
  else if (H === 'beret') { f(T.soft(hx - 9, hy - 5, hx - 18, hy - 9, hx - 14, hy - 15, hx - 2, hy - 17, hx + 9, hy - 13, hx + 9, hy - 7), hc, { ang: 0.3 }); ln([[hx - 9, hy - 5.4, hx, hy - 8, hx + 8.6, hy - 6.6]], 1.6, far(hc), { a: 0, b: 0 }); }
  else if (H === 'hood') { f(Quill.path(g => { g.moveTo(hx - 6, hy + 12); g.quadraticCurveTo(hx - 15, hy + 6, hx - 12, hy - 6); g.quadraticCurveTo(hx - 6, hy - 16, hx + 4, hy - 13); g.quadraticCurveTo(hx + 9.4, hy - 11, hx + 9, hy - 7); g.quadraticCurveTo(hx + 2, hy - 9, hx - 2, hy - 5); g.quadraticCurveTo(hx - 5, hy + 2, hx - 1, hy + 11); g.closePath(); }), hc, {}); ln([[hx - 9, hy - 6, hx - 4, hy - 10, hx + 3, hy - 11], [hx - 10, hy, hx - 7, hy - 6]], 0.5, rgbaOf(I, 0.6)); }
  else if (H === 'scarf') { f(Quill.path(g => { g.moveTo(hx - 4, hy + 10); g.quadraticCurveTo(hx - 13, hy + 4, hx - 10.6, hy - 6); g.quadraticCurveTo(hx - 5, hy - 14, hx + 3, hy - 12.6); g.quadraticCurveTo(hx + 8.6, hy - 11, hx + 9, hy - 6); g.quadraticCurveTo(hx + 2, hy - 9, hx - 2, hy - 5.6); g.quadraticCurveTo(hx - 5.6, hy, hx - 2, hy + 9); g.closePath(); }), hc, {}); ln([[hx - 3, hy + 9, hx + 1, hy + 12, hx, hy + 15], [hx - 3, hy + 9, hx - 5, hy + 14]], 1.5, hc); }
  else if (H === 'straw' || H === 'bowler' || H === 'felt') { const r = H === 'bowler' ? 11.4 : 14, B2 = T.soft(hx - r, hy - 6.4, hx - 4, hy - 9, hx + 5, hy - 9.4, hx + r, hy - 7.4, hx + 5, hy - 5.6, hx - 4, hy - 5), C = H === 'bowler' ? T.soft(hx - 7.6, hy - 8, hx - 7.4, hy - 15, hx, hy - 19, hx + 7.4, hy - 15.4, hx + 8, hy - 8.4, hx, hy - 7) : H === 'straw' ? T.poly(hx - 7.6, hy - 7.6, hx - 7, hy - 16, hx + 7, hy - 16.6, hx + 7.8, hy - 8) : T.soft(hx - 7, hy - 7, hx - 6.8, hy - 15, hx - 2, hy - 19, hx + 1, hy - 17, hx + 4, hy - 18.6, hx + 7, hy - 14, hx + 7.4, hy - 7); f(C, hc, {}); f(B2, hexOf(qMix(hc, '#f4e4c0', 0.16)), { ang: 0 }); ln([[hx - 7.4, hy - 9.4, hx, hy - 10.6, hx + 7.6, hy - 10]], 1.7, o.band || '#8a4338', { a: 0, b: 0 }); }
  if (o.hold) { c.save(); c.translate(pose === 'point' ? 34 : pose === 'pull' ? 34 : 14, pose === 'point' ? -84 : pose === 'pull' ? -72 : -46); o.hold(c); c.restore(); }
  // the near arm
  if (pose === 'pull') arm(8, -74, 20, -62, 34, -66); else if (up) arm(11, -76, 22, -86, pose === 'up' ? 18 : 24, pose === 'up' ? -112 : -103); else if (pose === 'point') arm(11, -75, 22, -77, 34, -85); else if (pose === 'clap') { arm(-7, -73, 2, -58, 15, -72, 1); arm(11, -75, 19, -59, 18, -74); } else arm(11, -75, 16, -61, sit ? 10 : 14.6, sit ? -48 : -47);
  c.restore();
};
