/* Pip & Bo - The backdrops of World 1 as a pen and a brush draw them (js/quill.js; Dec 2026). A scene called 'name*' takes the
   place of 'name' in a level with  drawn: true.  Same places and the same land lines as before, but composed like the pages
   of an old travel book: pale, thin-lined distance, farmland you can walk through with your eyes, dark trees close by. */
'use strict';

const DrawnKit = {
  // paint a layer with this much air in front of it, colours taken as they are
  at(air, fn) { return (c, w, h, R, p) => { const a = Quill.air, u = Quill.pure; Quill.air = air; Quill.pure = true; try { fn(c, w, h, R, p); } finally { Quill.air = a; Quill.pure = u; } }; },
  pure(fn) { return this.at(0, fn); },
  // farmland on the slope under f: strips of crops, each with its furrows, hedges between them. rows: [[from, to], ...] px under f
  fields(c, w, f, rows, cols, seed, p, hedge) {
    const R = Brush.rng(seed), ink = Quill.air; rows.forEach(([d0, d1], j) => { let x = R(0, 60); while (x < w - 40) {
      const wd = Math.min(w - x, R(70, 190) * (0.7 + j * 0.3)), x0 = x, sl = R(-26, 26), col = R.pick(cols), kind = R.int(0, 3), sd = R.int(1, 999); x += wd + 3; p(x0 + wd / 2, wd / 2 + 40, X => {
        const o = X - x0 - wd / 2, P = Quill.path(g => { g.moveTo(x0 + o, f(x0) + d0); for (let i = 1; i <= 6; i++) g.lineTo(x0 + o + wd * i / 6, f(x0 + wd * i / 6) + d0); g.lineTo(x0 + o + wd + sl, f(x0 + wd) + d1); for (let i = 5; i >= 0; i--) g.lineTo(x0 + o + wd * i / 6 + sl, f(x0 + wd * i / 6) + d1); g.closePath(); }), S = Brush.rng(sd), yy = f(x0 + wd / 2); Quill.fill(c, P, col); c.save(); P.on(c); c.clip(); Quill.dabs(c, [x0 + o - 30, yy + d0 - 24, wd + 60, d1 - d0 + 48], [qMix(col, '#fff0b8', 0.34), qMix(col, '#3c4a34', 0.24), col], Math.round(wd / 5), { size: [18, 60], a: 0.4, turn: 0.1, seed: sd });
        const L = [], ik = hexOf(Quill.inkOf(col, ink)); if (kind < 2) for (let i = 0; i <= wd / 5.5; i++) { const u = i * 5.5 / wd; L.push([x0 + o + u * wd, f(x0 + u * wd) + d0, x0 + o + u * wd + sl + (u - 0.5) * 24, f(x0 + u * wd) + d1]); } else if (kind === 2) for (let i = 1; i < (d1 - d0) / 3.4; i++) { const v = i * 3.4 / (d1 - d0), q = []; for (let k = 0; k <= 6; k++) q.push(x0 + o + wd * k / 6 + sl * v, f(x0 + wd * k / 6) + d0 + (d1 - d0) * v); L.push(q); } else for (let i = 0; i < wd * (d1 - d0) / 80; i++) { const u = S(0, 1), v = S(0.05, 1), X2 = x0 + o + u * wd + sl * v, Y = f(x0 + u * wd) + d0 + (d1 - d0) * v; L.push([X2, Y, X2 + S(-1, 1), Y - S(2, 4)]); }
        Quill.lines(c, L, 0.8, rgbaOf(ik, 0.42), { wob: 0.4, seed: sd, a: 0.1, b: 0.1 }); if (kind === 3 && j) for (let i = 0; i < wd / 46; i++) DrawnKit.stack(c, x0 + o + S(0.1, 0.9) * wd, yy + (d0 + d1) / 2 + 3, 9 + j * 3); c.restore();
        // the hedge along its foot and its far side
        const G = QB.pal({ leaf: hedge }), H1 = []; for (let i = 0; i < wd / 2.2; i++) { const u = S(0, 1), s = 3 + j * 1.3; H1.push([x0 + o + u * wd + sl, f(x0 + u * wd) + d1 + S(-1, 1), s * S(0.7, 1.4)]); } for (let i = 0; i < (d1 - d0) / 2.4; i++) { const v = S(0, 1), s = 2.4 + j * 1.2; H1.push([x0 + o + wd + sl * v, f(x0 + wd) + d0 + (d1 - d0) * v, s * S(0.7, 1.4)]); }
        for (const [cl, k, dy] of [[G.deep, 1.15, 0.8], [G.dark, 1, 0], [G.mid, 0.7, -1], [G.lite, 0.36, -1.8]]) { c.fillStyle = cl; c.beginPath(); for (const [a, b, r] of H1) { c.moveTo(a + r * k, b + dy); c.ellipse(a + dy * -0.4, b + dy, r * k, r * k * 0.8, 0, 0, 6.3); } c.fill(); }
      }); } });
  },
  // a haystack with its pole
  stack(c, x, y, s) { const P = Quill.path(g => { g.moveTo(x - s * 0.5, y); g.quadraticCurveTo(x - s * 0.6, y - s * 0.6, x, y - s * 1.15); g.quadraticCurveTo(x + s * 0.6, y - s * 0.6, x + s * 0.5, y); g.quadraticCurveTo(x, y + s * 0.12, x - s * 0.5, y); g.closePath(); }), ink = hexOf(Quill.inkOf('#c9a44e', Quill.air)); Quill.fill(c, P, '#d3b063'); Quill.shade(c, P, ink, { gap: 2, a: 0.6, k: 0.65 }); Quill.ink(c, P, 1, ink, { seed: Math.round(x) & 63 }); Quill.lines(c, [[x, y - s * 1.1, x + 0.4, y - s * 1.36]], 1, ink, { a: 0, b: 0 }); },
  // a castle on its crag: s = height of the keep. Towers [dx, width, height, roof?]
  castle(c, x, y, s, wall, roof, seed = 1) {
    const R = Brush.rng(seed), ink = hexOf(Quill.inkOf(wall, Quill.air)), T0 = (dx, w, h, top) => {
      const X = x + dx * s, W2 = w * s, H2 = h * s, P = Quill.path(g => g.rect(X - W2 / 2, y - H2, W2, H2 + s * 0.1)); Quill.fill(c, P, wall); c.save(); P.on(c); c.clip(); c.fillStyle = rgbaOf(ink, 0.24); c.fillRect(X - W2 / 2, y - H2, W2 * 0.42, H2 + 9); c.fillStyle = 'rgba(255,240,208,0.3)'; c.fillRect(X + W2 * 0.2, y - H2, W2 * 0.4, H2 + 9); Quill.hatch(c, [X - W2 / 2, y - H2, W2 * 0.6, H2], { gap: 2.6, len: 6, w: 0.6, ang: -0.95, col: ink, a: 0.5, dens: 0.6, seed }); const B = []; for (let i = 0; i < H2 / 3; i++) { const bx = X + R(-0.5, 0.4) * W2, by = y - R(0, 1) * H2; B.push([bx, by, bx + 3, by]); } Quill.lines(c, B, 0.6, rgbaOf(ink, 0.5), {}); c.restore(); Quill.ink(c, P, 0.9, ink, { seed, wob: 0.3 });
      if (top) { const C2 = Quill.path(g => { g.moveTo(X - W2 * 0.68, y - H2 + 1); g.quadraticCurveTo(X - W2 * 0.2, y - H2 - W2 * 0.9, X, y - H2 - W2 * 1.9); g.quadraticCurveTo(X + W2 * 0.2, y - H2 - W2 * 0.9, X + W2 * 0.68, y - H2 + 1); g.closePath(); }); Quill.fill(c, C2, roof); Quill.shade(c, C2, ink, { gap: 2, a: 0.6 }); Quill.ink(c, C2, 1, ink, { seed }); Quill.lines(c, [[X, y - H2 - W2 * 1.9, X, y - H2 - W2 * 2.4]], 0.8, ink, { a: 0, b: 0 }); c.fillStyle = '#b8543c'; c.beginPath(); c.moveTo(X, y - H2 - W2 * 2.4); c.lineTo(X + W2 * 0.7, y - H2 - W2 * 2.25); c.lineTo(X, y - H2 - W2 * 2.05); c.fill(); }
      else { const M = Quill.path(g => { const n = Math.max(3, Math.round(W2 / 6)); for (let i = 0; i < n; i++) g.rect(X - W2 * 0.55 + i * W2 * 1.1 / n, y - H2 - 3.6, W2 * 0.7 / n, 4); }); Quill.fill(c, M, wall); Quill.ink(c, M, 0.8, ink, {}); }
      const N = Math.round(H2 / 16); c.fillStyle = rgbaOf(ink, 0.85); for (let i = 0; i < N; i++) c.fillRect(X + W2 * (i & 1 ? 0.12 : -0.14), y - H2 + 7 + i * 15, 1.5, 3.8);
    };
    T0(-0.5, 0.16, 0.62, 1); T0(0.52, 0.15, 0.56, 1); T0(0, 0.92, 0.34); T0(-0.2, 0.2, 0.86, 1); T0(0.24, 0.17, 0.72, 1); T0(0.03, 0.26, 0.6); T0(-0.33, 0.1, 0.48, 1);
    const g = Quill.path(q => { q.moveTo(x - s * 0.06, y + 2); q.lineTo(x - s * 0.06, y - s * 0.1); q.quadraticCurveTo(x, y - s * 0.19, x + s * 0.06, y - s * 0.1); q.lineTo(x + s * 0.06, y + 2); q.closePath(); }); Quill.fill(c, g, rgbaOf(ink, 0.85));
  },
  // a crag: a stack of rock with grass on its shoulders
  crag(c, x, y, w, h, rock, grass, seed) {
    const R = Brush.rng(seed), L = [], n = 9; for (let i = 0; i <= n; i++) { const u = i / n; L.push([x - w * 0.5 + w * u, y - h * Math.pow(Math.sin(3.1416 * clamp(u * 0.86 + 0.07, 0, 1)), 0.55) * R(0.86, 1.05)]); } const P = Quill.path(g => { g.moveTo(x - w * 0.72, y + 8); L.forEach(q => g.lineTo(q[0], q[1])); g.lineTo(x + w * 0.74, y + 8); g.closePath(); }), ink = hexOf(Quill.inkOf(rock, Quill.air)); Quill.fill(c, P, rock); c.save(); P.on(c); c.clip(); Quill.dabs(c, [x - w * 0.7, y - h, w * 1.4, h], [qMix(rock, '#fff0cf', 0.35), qMix(rock, '#2b3040', 0.32), rock], 60, { size: [10, 40], ang: 1.4, turn: 0.4, a: 0.42, seed }); const G = []; for (let i = 0; i < 44; i++) { const X = x + R(-0.62, 0.62) * w, Y = y - R(0.05, 0.9) * h, l = h * R(0.1, 0.34); G.push([X, Y, X + R(-3, 3), Y + l * 0.5, X + R(-5, 3), Y + l]); } Quill.lines(c, G, 0.9, rgbaOf(ink, 0.6), { wob: 0.6, seed }); Quill.hatch(c, [x - w * 0.7, y - h, w * 0.8, h + 8], { ang: -1, gap: 3.2, len: 10, w: 0.7, col: ink, a: 0.5, dens: X => clamp(0.9 - (X - x + w * 0.6) / (w * 0.9), 0, 0.8), seed }); c.restore(); Quill.ink(c, P, 1.2, ink, { seed, wob: 0.6 });
    const g = QB.pal({ leaf: grass }); for (const [cl, m, d] of [[g.dark, 120, 2], [g.mid, 130, 0], [g.lite, 60, -1]]) { c.fillStyle = cl; c.beginPath(); for (let i = 0; i < m; i++) { const u = R(0, 1) * n, k = Math.min(n - 1, Math.floor(u)), v = u - k; QB.leafTo(c, L[k][0] + (L[k + 1][0] - L[k][0]) * v, L[k][1] + (L[k + 1][1] - L[k][1]) * v + R(-1, 5) + d, R(3, 6), R(0.8, 2.4), 0.5); } c.fill(); }
  },
  // a mist lying low over a layer
  mist(c, w, y0, y1, col, a) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, rgbaOf(col, 0)); g.addColorStop(1, rgbaOf(col, a)); c.fillStyle = g; c.fillRect(0, y0, w, H); },
  // turning mill sails as one picture, painted once
  sails(q, dy, r, ang, col) { const sp = artSprite('qsails' + col + r, r * 2.3, r * 2.3, r * 1.15, r * 1.15, c => { Quill.pure = true; QB.sails(Quill.raw(c), 0, 0, r, col, 0); Quill.pure = false; }, 1.4); ctx.save(); ctx.translate(q.x, q.y + dy); ctx.scale(q.s, q.s); ctx.rotate(ang); blitSprite(sp, 0, 0); ctx.restore(); },
};

/* ---------- 'meadow*': 1-1. Late morning over old farmland: a castle on its crag, a village, a river, great oaks ---------- */
Backdrop.scene('meadow*', {
  sky(c, w, h) { DrawnKit.pure(() => QB.sky(c, w, h, [[0, '#6f9db3'], [0.3, '#97bcc2'], [0.56, '#cddcc9'], [0.78, '#f0e3bd'], [1, '#efcf9b']], { sun: [812, 96, 30, '#f6cf83'], seed: 4 }))(); },
  clouds: { n: 7, y: [80, 240], w: [120, 350], pal: { lite: '#fffaea', mid: '#e3e3da', dark: '#a7b4ba' }, speed: 5, par: 0.04 },
  layers: [
    { par: 0.05, w: 1.5, paint: DrawnKit.at(0.5, (c, w, h) => { QB.range(c, w, h, { base: 366, amp: 176, n: 7, col: '#9fb2ba', lite: '#cdd3c9', dark: '#8196a4', haze: '#d5dccb', snow: '#fbf5e6', seed: 5 }); }) },
    { par: 0.12, w: 1.6, paint: DrawnKit.at(0.42, (c, w, h, R, p) => {
      const f = Brush.ridge(16, w, 350, 26, 4); QB.hill(c, w, h, f, { top: '#a9b795', bot: '#b9c39d', rim: '#d9dfb8', seed: 3 }); for (let i = 0; i < 70; i++) { const x = R(0, w); if (Math.abs(x - w * 0.36) < 90) continue; p(x, 30, X => QB.tree(c, X, f(x) + 4, R(26, 46), { leaf: '#839a82', trunk: '#7d7a6e' }, i, i % 5 ? 'pine' : 'oak')); }
      p(w * 0.36, 150, X => { DrawnKit.crag(c, X, f(w * 0.36) + 10, 168, 66, '#a8a696', '#93a679', 4); DrawnKit.castle(c, X + 2, f(w * 0.36) - 46, 92, '#cfc5ae', '#8f6a62', 3); });
      const g = Brush.ridge(26, w, 388, 14, 3); QB.hill(c, w, h, g, { top: '#a3b482', bot: '#b0bb85', rim: '#dadda9', seed: 4 }); for (let i = 0; i < 64; i++) { const x = R(0, w); p(x, 30, X => QB.tree(c, X, g(x) + 5 + (i % 3) * 5, R(24, 42), { leaf: '#7c9468', trunk: '#75695a' }, i + 200, i % 4 ? 'oak' : 'poplar')); }
      DrawnKit.fields(c, w, g, [[10, 24], [24, 44]], ['#c9c07a', '#a9b56f', '#bfae6c', '#97a869'], 5, p, '#7f9460'); DrawnKit.mist(c, w, 380, 470, '#e6e3c4', 0.55);
    }) },
    { par: 0.24, w: 1.8, paint: DrawnKit.at(0.2, (c, w, h, R, p) => {
      const f = Brush.ridge(36, w, 412, 24, 3); QB.hill(c, w, h, f, { top: '#a5b066', bot: '#7f9450', rim: '#dfdc94', tex: 'grass', seed: 7 });
      DrawnKit.fields(c, w, f, [[12, 30], [32, 58], [60, 96]], ['#cdb75f', '#a3ad57', '#b89f52', '#8b9f4e', '#c4ab58', '#94a35a'], 8, p, '#5f7a3e');
      // the river comes down between them, and a lane with it
      p(w * 0.5, 150, X => { const y = f(w * 0.5), P = Quill.path(g => { g.moveTo(X - 4, y + 3); g.bezierCurveTo(X + 34, y + 16, X + 40, y + 26, X - 6, y + 36); g.bezierCurveTo(X - 60, y + 50, X - 40, y + 72, X + 26, y + 96); g.lineTo(X + 74, y + 130); g.lineTo(X + 2, y + 130); g.bezierCurveTo(X - 30, y + 96, X - 110, y + 60, X - 34, y + 34); g.bezierCurveTo(X + 14, y + 22, X + 12, y + 14, X - 8, y + 4); g.closePath(); }); Quill.fill(c, P, '#a9c3bd'); c.save(); P.on(c); c.clip(); Quill.dabs(c, [X - 90, y, 180, 130], ['#dde4cc', '#86a8aa', '#f3ecc9'], 60, { size: [14, 46], a: 0.5, turn: 0.05, seed: 5 }); const L = []; for (let i = 0; i < 34; i++) { const a = X + R(-80, 70), b = y + R(4, 128); L.push([a, b, a + R(6, 18), b + 0.5]); } Quill.lines(c, L, 0.8, 'rgba(70,96,100,0.5)', { seed: 3 }); c.restore(); Quill.ink(c, P, 1.2, hexOf(Quill.inkOf('#6d7a4a', 0.2)), { seed: 6 }); });
      p(w * 0.18, 70, X => QB.house(c, X, f(w * 0.18) + 6, 54, { roof: '#a05a42' }, 3)); p(w * 0.235, 40, X => QB.house(c, X, f(w * 0.235) + 7, 42, { roof: '#8a6a52', wall: '#e0cda6' }, 5)); p(w * 0.142, 40, X => QB.house(c, X, f(w * 0.142) + 9, 38, { roof: '#97503c', wall: '#e6d6b2' }, 9)); p(w * 0.205, 40, X => DrawnKit.castle(c, X, f(w * 0.205) + 5, 1, '#d8c9a8', '#7c5a50', 2));
      p(w * 0.62, 70, X => QB.windmill(c, X, f(w * 0.62) + 4, 112, {}, null)); p(w * 0.69, 40, X => QB.house(c, X, f(w * 0.69) + 6, 46, { roof: '#a86a48' }, 7));
      for (let i = 0; i < 30; i++) { const x = R(0, w); if (Math.abs(x - w * 0.62) < 50 || Math.abs(x - w * 0.19) < 104 || Math.abs(x - w * 0.5) < 60) continue; p(x, 50, X => (i % 3 ? QB.tree(c, X, f(x) + 6 + (i % 4) * 5, R(44, 78), { leaf: R.pick(['#6f8a45', '#7e9450', '#657f44', '#8f9a4c']), trunk: '#6b523e' }, i + 60, R.pick(['oak', 'poplar', 'birch', 'oak'])) : QB.bush(c, X, f(x) + 8, R(24, 40), { leaf: '#6f8745' }, i))); }
      for (const [a, b] of [[0.28, 0.42], [0.74, 0.86]]) QB.fence(c, a * w, b * w, x => f(x) + 16, 14, '#9a7a56', 2);
    }) },
    { par: 0.42, w: 2, paint: DrawnKit.at(0.06, (c, w, h, R, p) => {
      const f = Brush.ridge(46, w, 462, 26, 3); QB.hill(c, w, h, f, { top: '#87994a', bot: '#566f38', rim: '#d3d182', tex: 'grass', seed: 8 });
      for (let i = 0; i < 13; i++) { const x = (i + R(0.1, 0.8)) / 13 * w; p(x, 110, X => QB.tree(c, X, f(x) + 8, R(130, 214), { leaf: R.pick(['#5f7a38', '#6d853d', '#546f3a', '#7d8c3e']), fruit: i % 5 === 0 ? '#b5402f' : null, trunk: R.pick(['#5d4636', '#6a5040']) }, i + 20, R.pick(['oak', 'oak', 'birch', 'poplar']))); }
      for (let i = 0; i < 20; i++) { const x = R(0, w); p(x, 40, X => (i % 4 === 3 ? QB.fern(c, X, f(x) + 9, R(26, 40), { leaf: '#64803e' }, i) : QB.bush(c, X, f(x) + 9, R(40, 70), { leaf: R.pick(['#5c7738', '#6b8440']), berry: i % 3 ? null : '#b04a3c' }, i + 9))); }
      for (let i = 0; i < 6; i++) { const x = R(0, w); p(x, 30, X => QB.rock(c, X, f(x) + 14, R(20, 40), { mid: '#a39c90', moss: '#7f934c' }, i + 3)); }
      QB.grass(c, 0, w, x => f(x) + 5, 12, ['#56703a', '#71873f', '#b0b45c'], 4); QB.flowers(c, 0, w, x => f(x) + 10 + (x * 7 % 23), ['#f3ead2', '#d9ab48', '#b85a4a', '#8d7fa6', '#f3ead2'], 6, 30);
    }) },
  ],
  live(t, k, at) {
    if (k === 1) BackLife.birds(t, 7, 150, 13, 'rgba(48,42,44,0.62)');
    if (k === 2) { const w = W * 1.8, f = Brush.ridge(36, w, 412, 24, 3); let q = at(w * 0.62, f(w * 0.62) + 4 - 112 * 0.62); if (q.on) DrawnKit.sails(q, 0, 52, t * 0.5, '#efe2c4'); q = at(w * 0.18 + 12, f(w * 0.18) - 50); if (q.on) BackLife.smoke(t, q.x, q.y, 0.7 * q.s, '240,232,214'); for (let i = 0; i < 5; i++) { const x = w * (0.31 + i * 0.022 + (i % 2) * 0.01); q = at(x, f(x) + 26 + (i % 3) * 8); if (q.on) DrawnKit.sheep(t, q.x, q.y, 0.9 * q.s, i); } }
  },
  front: [{ par: 1.5, w: 2.6, blur: 1.1, paint: DrawnKit.at(0, (c, w, h, R, p) => {
    for (let i = 0; i < 6; i++) { const x = (i + R(0.2, 0.8)) / 6 * w; p(x, 130, X => { for (let k = 0; k < 9; k++) (k & 1 ? QB.frond : QB.leaf).call(QB, c, X + (k - 4) * 9, h + 18, R(44, 80), -1.57 + (k - 4) * 0.24, R.pick(['#2c4326', '#35502b', '#243a24']), k & 1 ? k : undefined); }); }
  }) }],
});
DrawnKit.sheep = (t, x, y, s, k) => { const g = Math.sin(t * 0.5 + k) > 0 ? 1 : 0, sp = artSprite('qsheep' + g, 30, 20, 14, 16, c0 => { const c = Quill.raw(c0), ink = '#33292a'; Quill.lines(c, [[-4, -4, -4.4, 0], [-1.6, -4, -1.8, 0], [3, -4, 3.2, 0], [5, -4, 5.4, 0]], 1.3, ink, { a: 0, b: 0 }); const P = Quill.path(q => { q.moveTo(-7, -5); q.quadraticCurveTo(-8.6, -8, -5.6, -9); q.quadraticCurveTo(-4, -11.6, -1.4, -10.4); q.quadraticCurveTo(1, -12, 3, -10.2); q.quadraticCurveTo(6.6, -10.4, 6.6, -7.4); q.quadraticCurveTo(7.8, -4.6, 5, -3.6); q.quadraticCurveTo(1, -2.4, -2, -3.4); q.quadraticCurveTo(-6, -2.6, -7, -5); q.closePath(); }); Quill.fill(c, P, '#efe6d2'); Quill.shade(c, P, ink, { gap: 1.7, a: 0.5, k: 0.6 }); Quill.ink(c, P, 0.9, ink, { seed: 2, wob: 0.1 }); const F = Quill.path(q => q.ellipse(8.4, -6.8 + g * 2, 2.5, 1.8, 0.5 + g * 0.5, 0, 6.3)); Quill.fill(c, F, '#4a3c3a'); Quill.ink(c, F, 0.7, ink, {}); }, 1.5); ctx.save(); ctx.translate(x, y); ctx.scale(k & 1 ? -s : s, s); blitSprite(sp, 0, 0); ctx.restore(); };
