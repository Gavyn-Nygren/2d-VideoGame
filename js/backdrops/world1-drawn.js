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
});
DrawnKit.sheep = (t, x, y, s, k) => { const g = Math.sin(t * 0.5 + k) > 0 ? 1 : 0, sp = artSprite('qsheep' + g, 30, 20, 14, 16, c0 => { const c = Quill.raw(c0), ink = '#33292a'; Quill.lines(c, [[-4, -4, -4.4, 0], [-1.6, -4, -1.8, 0], [3, -4, 3.2, 0], [5, -4, 5.4, 0]], 1.3, ink, { a: 0, b: 0 }); const P = Quill.path(q => { q.moveTo(-7, -5); q.quadraticCurveTo(-8.6, -8, -5.6, -9); q.quadraticCurveTo(-4, -11.6, -1.4, -10.4); q.quadraticCurveTo(1, -12, 3, -10.2); q.quadraticCurveTo(6.6, -10.4, 6.6, -7.4); q.quadraticCurveTo(7.8, -4.6, 5, -3.6); q.quadraticCurveTo(1, -2.4, -2, -3.4); q.quadraticCurveTo(-6, -2.6, -7, -5); q.closePath(); }); Quill.fill(c, P, '#efe6d2'); Quill.shade(c, P, ink, { gap: 1.7, a: 0.5, k: 0.6 }); Quill.ink(c, P, 0.9, ink, { seed: 2, wob: 0.1 }); const F = Quill.path(q => q.ellipse(8.4, -6.8 + g * 2, 2.5, 1.8, 0.5 + g * 0.5, 0, 6.3)); Quill.fill(c, F, '#4a3c3a'); Quill.ink(c, F, 0.7, ink, {}); }, 1.5); ctx.save(); ctx.translate(x, y); ctx.scale(k & 1 ? -s : s, s); blitSprite(sp, 0, 0); ctx.restore(); };

// ---------- pieces the next three scenes share
Object.assign(DrawnKit, {
  // a whole painted sky as one picture, for the skies that fade in while a level goes on. a = how strong
  skyIn(key, a, stops, o) { if (a <= 0) return; const sp = artSprite('qsky' + key, W, H, 0, 0, c => DrawnKit.pure(() => QB.sky(Quill.raw(c), W, H, stops, o))()), g = ctx.globalAlpha; ctx.globalAlpha = g * Math.min(1, a); ctx.drawImage(sp, 0, 0, W, H); ctx.globalAlpha = g; },
  cloudPic(key, w, pal, seed) { return artSprite('qcl' + key, w * 1.3, w * 0.7, w * 0.65, w * 0.62, c => DrawnKit.pure(() => QB.cloud(Quill.raw(c), 0, 0, w, pal, seed))()); },
  // an old barn: gable end to the front, its long roof going off to the left. s = about its height
  barn(c, x, y, s, wall = '#9a4a38', roof = '#6f5a4c') {
    const w = s * 0.46, h = s * 0.46, ink = hexOf(Quill.inkOf(wall, Quill.air)), L = s * 0.95, R = Brush.rng(5), lw = clamp(s * 0.011, 0.7, 1.6);
    QB.shadow(c, x - L * 0.4, y, w + L * 0.6, 0.28);
    const face = Quill.path(g => { g.moveTo(x - w, y); g.lineTo(x - w, y - h); g.lineTo(x - w * 0.62, y - h * 1.6); g.lineTo(x, y - h * 1.95); g.lineTo(x + w * 0.62, y - h * 1.6); g.lineTo(x + w, y - h); g.lineTo(x + w, y); g.closePath(); }), side = Quill.path(g => { g.moveTo(x - w, y); g.lineTo(x - w - L, y - s * 0.02); g.lineTo(x - w - L, y - h * 0.96); g.lineTo(x - w, y - h); g.closePath(); });
    Quill.fill(c, side, qMix(wall, '#2b1c2a', 0.36)); c.save(); side.on(c); c.clip(); const V = []; for (let i = 0; i < L / (s * 0.045); i++) V.push([x - w - i * s * 0.045, y - h * 1.02, x - w - i * s * 0.045, y + 1]); Quill.lines(c, V, lw * 0.7, rgbaOf(ink, 0.6), { wob: 0.3, seed: 3 }); for (let i = 0; i < 3; i++) { c.fillStyle = rgbaOf(ink, 0.8); c.fillRect(x - w - L * (0.22 + i * 0.28), y - h * 0.66, s * 0.09, s * 0.11); } c.restore(); Quill.ink(c, side, lw, ink, { seed: 4 });
    Quill.fill(c, face, wall); c.save(); face.on(c); c.clip(); Quill.dabs(c, [x - w, y - h * 2, w * 2, h * 2], [qMix(wall, '#e0a070', 0.4), qMix(wall, '#3a2028', 0.4), wall], Math.round(s * 0.9), { size: [s * 0.12, s * 0.4], ang: 1.57, turn: 0.06, a: 0.5, seed: 2 }); const F = []; for (let i = 0; i < w * 2 / (s * 0.05); i++) F.push([x - w + i * s * 0.05 + R(-0.4, 0.4), y - h * 2, x - w + i * s * 0.05 + R(-0.4, 0.4), y]); Quill.lines(c, F, lw * 0.75, rgbaOf(ink, 0.62), { wob: 0.4, seed: 9 });
    Quill.hatch(c, [x - w, y - h * 2, w, h * 2], { ang: -0.95, gap: clamp(s * 0.03, 2, 4), len: s * 0.09, w: 0.8, col: ink, a: 0.4, dens: X => clamp((x - X) / w * 0.9, 0, 0.8), seed: 6 }); c.fillStyle = rgbaOf(hexOf(ink), 0.34); c.fillRect(x - w, y - h * 1.02, w * 2, s * 0.03); c.restore();
    // the big doors with their braces, one a little open; the hay loft with its beam and rope
    const dw = s * 0.17, dh = s * 0.32, trim = '#dccaa6'; c.fillStyle = rgbaOf(ink, 0.9); c.fillRect(x - dw, y - dh, dw * 2, dh); for (const [x0, w1] of [[x - dw, dw * 0.96], [x + dw * 0.24, dw * 0.76]]) { const P = Quill.path(g => g.rect(x0, y - dh, w1, dh)); Quill.fill(c, P, qMix(wall, '#5a2c28', 0.3)); Quill.lines(c, [[x0, y, x0 + w1, y - dh], [x0, y - dh, x0 + w1, y]], s * 0.022, trim, { a: 0, b: 0, wob: 0.2 }); Quill.lines(c, [[x0, y - dh, x0 + w1, y - dh], [x0, y - 1, x0 + w1, y - 1], [x0, y, x0, y - dh], [x0 + w1, y, x0 + w1, y - dh]], s * 0.024, trim, { a: 0, b: 0, wob: 0.2 }); Quill.ink(c, P, lw * 0.8, ink, { seed: 7 }); }
    const lo = Quill.path(g => g.rect(x - s * 0.08, y - h * 1.5, s * 0.16, s * 0.18)); Quill.fill(c, lo, '#3a2422'); c.save(); lo.on(c); c.clip(); for (let i = 0; i < 26; i++) Quill.line(c, [x + R(-0.09, 0.09) * s, y - h * 1.5 + s * 0.19, x + R(-0.09, 0.09) * s, y - h * 1.5 + s * R(0.07, 0.12)], lw * 1.3, R.pick(['#d3ab56', '#b98d3e', '#ead08a']), { wob: 0 }); c.restore(); Quill.ink(c, lo, s * 0.018, trim, { seed: 3, even: true }); Quill.line(c, [x, y - h * 1.66, x + s * 0.13, y - h * 1.63], s * 0.022, '#5a4030', { a: 0, b: 0 }); Quill.line(c, [x + s * 0.12, y - h * 1.62, x + s * 0.12, y - h * 1.25], lw * 0.8, ink, {});
    // the roof: shingles, thick at the edge
    const up = Quill.path(g => { g.moveTo(x, y - h * 2.03); g.lineTo(x - w * 0.66, y - h * 1.66); g.lineTo(x - w * 0.66 - L, y - h * 1.6); g.lineTo(x - L * 1.02, y - h * 1.98); g.closePath(); }), lowR = Quill.path(g => { g.moveTo(x - w * 0.66, y - h * 1.66); g.lineTo(x - w * 1.1, y - h * 0.94); g.lineTo(x - w * 1.1 - L, y - h * 0.9); g.lineTo(x - w * 0.66 - L, y - h * 1.6); g.closePath(); });
    for (const [P, k] of [[lowR, 0.12], [up, -0.18]]) { const col = k > 0 ? qMix(roof, '#2b2028', k * 1.6) : qMix(roof, '#e8c79a', -k), b = P.box(); Quill.fill(c, P, col); c.save(); P.on(c); c.clip(); Quill.dabs(c, b, [qMix(col, '#e8c79a', 0.35), qMix(col, '#2b2028', 0.35)], Math.round(s * 0.4), { size: [s * 0.1, s * 0.3], a: 0.45, turn: 0.1, seed: 5 }); const S = []; for (let j = 0; j < b[3] / (s * 0.045); j++) { const Y = b[1] + j * s * 0.045; S.push([b[0], Y, b[0] + b[2], Y + R(-0.6, 0.6)]); for (let i = 0; i < b[2] / (s * 0.05); i++) S.push([b[0] + (i + (j & 1) * 0.5) * s * 0.05, Y, b[0] + (i + (j & 1) * 0.5) * s * 0.05, Y + s * 0.045]); } Quill.lines(c, S, lw * 0.6, rgbaOf(ink, 0.55), { wob: 0.2, seed: 8 }); c.restore(); Quill.ink(c, P, lw * 1.1, ink, { seed: 11 }); }
    const E = [x - w * 1.12, y - h * 0.92, x - w * 0.66, y - h * 1.66, x, y - h * 2.03, x + w * 0.66, y - h * 1.66, x + w * 1.12, y - h * 0.92]; Quill.line(c, E, s * 0.052, ink, { a: 0, b: 0, wob: 0 }); Quill.line(c, E, s * 0.034, qMix(roof, '#e8c79a', 0.25), { a: 0, b: 0, wob: 0 }); Quill.ink(c, face, lw * 0.8, ink, { seed: 12 });
  },
  silo(c, x, y, s) { const w = s * 0.17, ink = hexOf(Quill.inkOf('#b49a78', Quill.air)), P = Quill.path(g => { g.moveTo(x - w, y); g.lineTo(x - w, y - s * 0.78); g.lineTo(x + w, y - s * 0.78); g.lineTo(x + w, y); g.closePath(); }), D = Quill.path(g => { g.moveTo(x - w * 1.08, y - s * 0.77); g.bezierCurveTo(x - w, y - s * 1.02, x + w, y - s * 1.02, x + w * 1.08, y - s * 0.77); g.closePath(); }); Quill.fill(c, P, '#c2a884'); c.save(); P.on(c); c.clip(); Quill.dabs(c, [x - w, y - s * 0.8, w * 2, s * 0.8], ['#dcc7a2', '#94795c'], 26, { size: [w, w * 2.4], a: 0.4, turn: 0.1, seed: 3 }); const L = []; for (let j = 0; j < 14; j++) L.push([x - w, y - j * s * 0.058, x, y - j * s * 0.058 + 2.4, x + w, y - j * s * 0.058]); Quill.lines(c, L, 0.9, rgbaOf(ink, 0.62), { smooth: true, wob: 0.2 }); c.restore(); Quill.shade(c, P, ink, { gap: 2.6, a: 0.55 }); Quill.ink(c, P, 1.1, ink, { seed: 4 }); Quill.fill(c, D, '#8a6a58'); Quill.shade(c, D, ink, { gap: 2.2, a: 0.6 }); Quill.ink(c, D, 1.2, ink, { seed: 5 }); },
});

/* ---------- 'orchard*': 1-2. The end of a hot afternoon in the apple country. The higher the camera climbs, the further the
   land sinks into the dusk ---------- */
Backdrop.scene('orchard*', {
  sky(c, w, h) { DrawnKit.pure(() => QB.sky(c, w, h, [[0, '#6b93a6'], [0.28, '#a9bfae'], [0.52, '#eed7a0'], [0.76, '#ecb673'], [1, '#dc935c']], { sun: [770, 212, 38, '#f3bd62'], seed: 14 }))(); },
  clouds: { n: 8, y: [60, 250], w: [120, 340], pal: { lite: '#fff0cd', mid: '#ecd0a2', dark: '#b18f86' }, speed: 5, par: 0.04, seed: 5 },
  layers: [
    { par: 0.05, w: 1.5, paint: DrawnKit.at(0.5, (c, w, h) => { QB.range(c, w, h, { base: 384, amp: 124, n: 9, col: '#b7a08f', lite: '#dfc6a0', dark: '#95827c', haze: '#eccb98', seed: 9 }); }) },
    { par: 0.12, w: 1.6, paint: DrawnKit.at(0.4, (c, w, h, R, p) => {
      const f = Brush.ridge(17, w, 366, 26, 4); QB.hill(c, w, h, f, { top: '#c6b47a', bot: '#c2a866', rim: '#f0dda4', seed: 3 });
      for (let i = 0; i < 46; i++) { const x = R(0, w); p(x, 30, X => QB.tree(c, X, f(x) + 3, R(20, 34), { leaf: '#9d9563', trunk: '#8a7460' }, i, i % 4 ? 'oak' : 'poplar')); }
      DrawnKit.fields(c, w, f, [[9, 24], [26, 44], [46, 70]], ['#d0b469', '#b7a860', '#c9a75e', '#a89d58'], 6, p, '#938a4f');
      for (let r = 0; r < 3; r++) for (let i = 0; i < 40; i++) { const x = (i + (r & 1) * 0.5) / 40 * w, y = f(x) + 58 + r * 17; p(x, 24, X => QB.tree(c, X, y, 25 + r * 5, { leaf: ['#a39a55', '#958f4c', '#878745'][r], trunk: '#7a624e' }, i + r * 50, 'oak')); } DrawnKit.mist(c, w, 400, 500, '#edcf94', 0.5);
    }) },
    { par: 0.24, w: 1.8, paint: DrawnKit.at(0.18, (c, w, h, R, p) => {
      const f = Brush.ridge(37, w, 420, 22, 3); QB.hill(c, w, h, f, { top: '#b3a653', bot: '#7d7f3e', rim: '#efda8c', tex: 'grass', seed: 7 }); DrawnKit.fields(c, w, f, [[40, 66], [70, 112]], ['#c8a550', '#a39a48', '#b89345', '#8e8c42'], 11, p, '#6c7236');
      p(w * 0.31, 60, X => DrawnKit.silo(c, X - 34, f(w * 0.31) + 6, 142)); p(w * 0.24, 190, X => DrawnKit.barn(c, X + 14, f(w * 0.24) + 8, 128)); p(w * 0.64, 60, X => QB.windmill(c, X, f(w * 0.64) + 4, 104, {}, null)); p(w * 0.73, 40, X => QB.house(c, X, f(w * 0.73) + 5, 50, { roof: '#9a5038', wall: '#e3cda0' }, 7));
      for (let i = 0; i < 24; i++) { const x = (i + 0.5) / 24 * w; if (Math.abs(x - w * 0.225) < 128 || Math.abs(x - w * 0.66) < 80) continue; p(x, 60, X => QB.tree(c, X, f(x) + 12, R(62, 88), { leaf: R.pick(['#8b8d40', '#99964a', '#7c843c']), fruit: '#b8452c', trunk: '#6a4b38' }, i + 60, 'oak')); }
      for (let i = 0; i < 5; i++) { const x = w * (0.4 + i * 0.028); p(x, 20, X => DrawnKit.stack(c, X, f(x) + 26 + (i % 2) * 9, 20)); }
      for (const [a, b] of [[0.36, 0.52], [0.8, 0.93]]) QB.fence(c, a * w, b * w, x => f(x) + 26, 15, '#a07f58', 2);
    }) },
    { par: 0.42, w: 2, paint: DrawnKit.at(0.05, (c, w, h, R, p) => {
      const f = Brush.ridge(47, w, 470, 20, 3); QB.hill(c, w, h, f, { top: '#969042', bot: '#575f2c', rim: '#e6cf76', tex: 'grass', seed: 8 });
      for (let i = 0; i < 9; i++) { const x = (i + 0.5) / 9 * w; p(x, 140, X => { QB.tree(c, X, f(x) + 9, R(190, 236), { leaf: R.pick(['#737c33', '#838a3a', '#677432']), fruit: '#bb402b', trunk: '#5f4434' }, i + 120, 'oak'); if (i % 3 === 1) OrchardKit.ladder(c, X + 34, f(x) + 8, 116, -0.2); if (i % 3 !== 2) OrchardKit.basket(c, X - 44, f(x) + 9, 28, i); }); }
      for (let i = 0; i < 16; i++) { const x = R(0, w); p(x, 40, X => (i % 3 ? QB.bush(c, X, f(x) + 12, R(28, 50), { leaf: R.pick(['#747b35', '#828439']), berry: i % 4 ? null : '#a8452f' }, i + 9) : QB.fern(c, X, f(x) + 12, R(24, 38), { leaf: '#7f8a3a' }, i))); }
      QB.grass(c, 0, w, x => f(x) + 5, 12, ['#666c30', '#868539', '#d0b456'], 4); QB.flowers(c, 0, w, x => f(x) + 9 + (x * 7 % 23), ['#f4e4ba', '#d99b3b', '#b9563a', '#f4e4ba'], 6, 34);
    }) },
  ],
  liveSky() { DrawnKit.skyIn('dusk', Quill.coming(skyClimb(1500, 3000)), [[0, '#34406a'], [0.3, '#6e6186'], [0.55, '#c47f74'], [0.78, '#eaa963'], [1, '#f3cd86']], { sun: [700, 392, 46, '#ffd68a'], stars: 90, seed: 5 }); },
  live(t, k, at) {
    if (k === 3) { const u = Quill.coming(skyClimb(1750, 2350)); if (u > 0) for (let j = 0; j < 4; j++) { // over the land lies a sea of cloud, once you are up there
      const P = [['#e2b39b', '#c48d86', '#8f6570'], ['#efc7a0', '#d9a088', '#a67277'], ['#f8dfb6', '#e8bd96', '#bd8b7e'], ['#fdf0d2', '#f2d6ab', '#cda288']][j], go = Cam.x * (0.08 + j * 0.05) + t * (3 + j * 2), n0 = Math.floor(go / 170), y = H - 84 + j * 40 + (1 - u) * 190;
      ctx.fillStyle = P[1]; ctx.fillRect(0, y + 2, W, H - y); for (let i = -1; i < 8; i++) { const v = ((n0 + i) * 7 + j * 3 + 700) % 5; blitSprite(artSprite('qSea' + j + v, 470, 230, 235, 190, c => DrawnKit.pure(() => QB.cloud(Quill.raw(c), 0, 0, 300 + v * 26, { lite: P[0], mid: P[1], dark: P[2] }, v * 5 + j * 11 + 2))()), i * 170 - (go - n0 * 170) + (v % 3) * 16, y + 10 + (v % 2) * 12); }
    } }
    if (k === 1) BackLife.birds(t, 8, 130, 12, 'rgba(58,40,42,0.6)');
    if (k === 2) { const w = W * 1.8, f = Brush.ridge(37, w, 420, 22, 3); let q = at(w * 0.64, f(w * 0.64) + 4 - 104 * 0.62); if (q.on) DrawnKit.sails(q, 0, 48, t * 0.5, '#f1ddb4'); q = at(w * 0.73 + 13, f(w * 0.73) - 40); if (q.on) BackLife.smoke(t, q.x, q.y, 0.7 * q.s, '246,226,196'); for (let i = 0; i < 4; i++) { const x = w * (0.41 + i * 0.026); q = at(x, f(x) + 30 + (i % 3) * 7); if (q.on) DrawnKit.sheep(t, q.x, q.y, 0.85 * q.s, i); } }
  },
});

// ---------- old stonework: arches, temples, waterfalls
Object.assign(DrawnKit, {
  // the wedge stones of an arch round (x, y), from radius r0 to r1 and from angle a0 to a1
  voussoirs(c, x, y, r0, r1, a0, a1, n, col, seed = 1, gap = 0.012) {
    const R = Brush.rng(seed + 20), m = QB.T(col), ink = hexOf(QB.ink(m)), d = (a1 - a0) / n, lw = clamp((r1 - r0) * 0.05, 0.6, 1.5); for (let i = 0; i < n; i++) {
      const a = a0 + d * i + gap, b = a0 + d * (i + 1) - gap, q0 = r0 + R(-0.8, 0.8), q1 = r1 + R(-1.4, 1.4), at = (t, r) => [x + Math.cos(t) * r, y + Math.sin(t) * r], P = Quill.path(g => { g.moveTo(...at(a, q0)); g.lineTo(...at(a, q1)); g._add(...at((a + b) / 2, q1 + 0.6), 0); g.lineTo(...at(b, q1)); g.lineTo(...at(b, q0)); g._add(...at((a + b) / 2, q0), 0); g.closePath(); }), t = (a + b) / 2, on = Math.cos(t) * 0.53 - Math.sin(t) * 0.85, base = qMix(on > 0 ? qMix(m, '#fff0cf', on * 0.2) : qMix(m, '#2b2230', -on * 0.3), R() < 0.5 ? '#8f98a4' : '#94836a', R(0, 0.24));
      Quill.fill(c, P, base); c.save(); P.on(c); c.clip(); const [mx, my] = at(t, (r0 + r1) / 2), l = r1 - r0; Quill.dabs(c, [mx - l * 0.6, my - l * 0.6, l * 1.2, l * 1.2], [qMix(base, '#fff0cf', 0.35), qMix(base, '#2b2230', 0.35)], 7, { size: [l * 0.3, l * 0.9], a: 0.36, turn: 1.4, seed: seed + i }); c.strokeStyle = rgbaOf('#fff0cf', 0.35); c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, q1 - 1.4, a, b); c.stroke(); c.strokeStyle = rgbaOf(ink, 0.3); c.lineWidth = l * 0.22; c.beginPath(); c.arc(x, y, q0 + l * 0.08, a, b); c.stroke(); c.restore(); if (l > 12) Quill.shade(c, P, ink, { seed: seed + i, a: 0.45, k: 0.5, cross: false }); Quill.ink(c, P, lw, ink, { seed: seed + i, wob: 0.25 });
    }
  },
  // a gate of the old people: two piers, a whole round arch on them, and what is left of the wall it stood in, stepped where
  // the stones have come down (they lie at its foot). s: about 1.45 times that high
  arch(c, x, y, s, col, seed = 1) {
    const R = Brush.rng(seed + 9), G1 = QB.pal({ leaf: '#7a8a52' }), ink = hexOf(QB.ink(QB.T(col))), Y0 = y - s * 0.86, row = s * 0.1, fl = seed & 1 ? 1 : -1, near = Quill.air < 0.3; for (const d of [-1, 1]) QB.shadow(c, x + d * s * 0.375, y, s * 0.2, 0.34);
    // the wall over the arch, course by course, less of it on one side. [from, to] of each course as parts of the half width
    const W2 = s * 0.475, C2 = [[-1, 1], [-1, 1], [-1, 0.94], [-1, 0.62], [-0.96, 0.2], [-0.8, -0.16], [-0.62, -0.36]], P = Quill.path(g => { C2.forEach(([a, b], i) => { const x0 = x + Math.min(a * fl, b * fl) * W2 + R(-2, 2), x1 = x + Math.max(a * fl, b * fl) * W2 + R(-2, 2), y1 = Y0 - i * row; g.rect(x0, y1 - row, x1 - x0, row + 0.5); }); });
    c.save(); P.on(c); c.clip(); c.beginPath(); c.rect(x - s, y - s * 2, s * 2, s * 2); c.arc(x, Y0, s * 0.45, 0, 6.3); c.clip('evenodd'); QB.stones(c, x - W2 - 4, Y0 - row * 7, W2 * 2 + 8, row * 7 + 1, col, seed + 3, { round: true, moss: 1, row }); c.fillStyle = 'rgba(30,24,32,0.22)'; c.fillRect(x - W2 - 4, Y0 - row * 7, W2 * 0.4, row * 8); c.restore();
    { const L = []; C2.forEach(([a, b], i) => { const y1 = Y0 - i * row, up = C2[i + 1] || [0, 0], A = a * fl, B = b * fl; for (const [v, u] of [[A, up[0] * fl], [B, up[1] * fl]]) { const X = x + v * W2; if (Math.hypot(X - x, y1 - row / 2 - Y0) > s * 0.45) L.push([X, y1, X, y1 - row]); if (Math.abs(v - u) > 0.02) L.push([X, y1 - row, x + u * W2, y1 - row]); } if (!C2[i + 1]) L.push([x + A * W2, y1 - row, x + B * W2, y1 - row]); }); Quill.lines(c, L, clamp(s * 0.008, 0.8, 1.8), ink, { a: 0, b: 0, seed, wob: 0.7 }); }
    for (const d of [-1, 1]) { const h = s * 0.86, X = x + d * s * 0.375; QB.stones(c, X - s * 0.1, y - h, s * 0.2, h + 1, col, seed + d, { round: true, moss: 1.2, row: s * 0.1 }); for (const [Y, w, q] of [[y - h - s * 0.012, 0.27, 0.05], [y - s * 0.05, 0.26, 0.055]]) { QB.stones(c, X - s * w / 2, Y, s * w, s * q, qMix(QB.T(col), '#fff0cf', 0.14), seed + 7, { row: s * q, moss: 0 }); Quill.lines(c, [[X - s * w / 2, Y, X + s * w / 2, Y], [X - s * w / 2, Y + s * q, X + s * w / 2, Y + s * q], [X - s * w / 2, Y, X - s * w / 2, Y + s * q], [X + s * w / 2, Y, X + s * w / 2, Y + s * q]], clamp(s * 0.007, 0.8, 1.6), ink, { a: 0, b: 0, seed }); } Quill.lines(c, [[X - s * 0.1, y, X - s * 0.1, y - h], [X + s * 0.1, y, X + s * 0.1, y - h]], clamp(s * 0.007, 0.8, 1.6), ink, { a: 0, b: 0, seed }); }
    this.voussoirs(c, x, Y0, s * 0.275, s * 0.45, 3.1416, 6.2832, 13, col, seed);
    // moss on every ledge, ivy that climbs the taller side and hangs over the arch
    const ledge = []; C2.forEach(([a, b], i) => { const up = C2[i + 1] || [0, 0], y1 = Y0 - (i + 1) * row; for (const [v, u] of [[a, up[0]], [b, up[1]]]) if (Math.abs(v - u) > 0.05) ledge.push([x + v * fl * W2, x + u * fl * W2, y1]); }); for (const [cl, n, k] of [[G1.dark, 60, 0], [G1.mid, 60, 1.4], [G1.lite, 26, 2.6]]) { c.fillStyle = cl; c.beginPath(); for (const [xa, xb, yy] of ledge) for (let i = 0; i < n * Math.abs(xb - xa) / s * 4; i++) { const X = xa + (xb - xa) * R(); QB.leafTo(c, X, yy + R(-1, 4) - k * 0.5, R(2.6, 6) * clamp(s / 150, 0.5, 1), R(0.7, 2.4), 0.5); } c.fill(); }
    if (near) { for (let i = 0; i < 5; i++) { const [xa, xb, yy] = ledge[i % ledge.length]; QThings.vine(c, xa + (xb - xa) * R(0.1, 0.9), yy + 2, R(0.16, 0.4) * s, R); } for (let i = 0; i < 4; i++) QThings.vine(c, x - fl * s * R(0.42, 0.5), Y0 - row * R(1, 4), R(0.4, 0.85) * s, R); }
    // the stones that fell
    for (let i = 0; i < 4; i++) { const X = x + fl * s * [0.62, 0.52, 0.72, 0.2][i], q = s * [0.1, 0.075, 0.06, 0.055][i]; c.save(); c.translate(X, y - q * 0.3); c.rotate(R(-0.5, 0.5)); QB.shadow(c, 0, q * 0.42, q * 0.9, 0.3); const B = Quill.path(g => { g.moveTo(-q * 0.8, q * 0.4); g.lineTo(-q * 0.74, -q * 0.42); g.lineTo(q * 0.66, -q * 0.46); g.lineTo(q * 0.8, q * 0.42); g.closePath(); }); Quill.form(c, B, QB.T(col), { seed: seed + i, w: clamp(s * 0.007, 0.8, 1.6), size: [q * 0.3, q], cross: false }); c.restore(); }
    for (const d of [-1, 1]) QB.grass(c, x + d * s * 0.375 - s * 0.15, x + d * s * 0.375 + s * 0.15, () => y + 1, 8, [G1.dark, G1.mid, G1.lite], seed + d);
  },
  // a step temple, stairs up its middle, lamps still burning in it. s = about its height
  temple(c, x, y, s, col, lit, seed = 1) {
    const R = Brush.rng(seed + 60), ink = hexOf(Quill.inkOf(col, Quill.air)), n = 5, lw = clamp(s * 0.005, 0.6, 1.3), W2 = i => s * (0.62 - i * 0.1), h = s * 0.155, green = QB.pal({ leaf: '#7c8d66' }); for (let i = 0; i < n; i++) {
      const w = W2(i), y1 = y - i * h, y0 = y1 - h, P = Quill.path(g => { g.moveTo(x - w, y1); g.lineTo(x - w * 0.965, y0); g.lineTo(x + w * 0.965, y0); g.lineTo(x + w, y1); g.closePath(); }); Quill.fill(c, P, col); c.save(); P.on(c); c.clip(); Quill.dabs(c, [x - w, y0, w * 2, h], [qMix(col, '#fff0cf', 0.36), qMix(col, '#2b3040', 0.3), col], Math.round(w / 6), { size: [s * 0.06, s * 0.24], a: 0.42, turn: 0.2, seed: seed + i }); c.fillStyle = rgbaOf(ink, 0.26); c.fillRect(x - w, y0, w * 0.7, h); c.fillStyle = 'rgba(255,238,206,0.3)'; c.fillRect(x + w * 0.62, y0, w * 0.4, h); c.fillStyle = rgbaOf(ink, 0.32); c.fillRect(x - w, y0 + h * 0.13, w * 2, h * 0.09);
      const N = 9 - i, L = []; for (let k = 0; k < N; k++) { const X = x - w * 0.86 + k * w * 1.72 / (N - 1); if (Math.abs(X - x) < s * 0.12) continue; const a = s * 0.022; c.fillStyle = rgbaOf(ink, 0.6); c.beginPath(); c.moveTo(X - a, y1 - h * 0.08); c.lineTo(X - a, y0 + h * 0.5); c.quadraticCurveTo(X, y0 + h * 0.28, X + a, y0 + h * 0.5); c.lineTo(X + a, y1 - h * 0.08); c.closePath(); c.fill(); if ((k * 7 + i * 3 + seed) % 11 === 0) { c.fillStyle = rgbaOf(lit, 0.95); c.fillRect(X - a * 0.6, y0 + h * 0.5, a * 1.2, h * 0.36); } L.push([X - a * 1.6, y1, X - a * 1.6, y0 + h * 0.24], [X + a * 1.6, y1, X + a * 1.6, y0 + h * 0.24]); } Quill.lines(c, L, lw * 0.8, rgbaOf(ink, 0.55), { seed: 4 }); const J = []; for (let k = 0; k < w / 6; k++) { const X = x + R(-1, 1) * w, Y = y0 + R(0.25, 0.95) * h; J.push([X, Y, X + R(3, 8), Y]); } Quill.lines(c, J, 0.6, rgbaOf(ink, 0.45), {}); c.restore();
      Quill.shade(c, P, ink, { gap: clamp(s * 0.014, 2, 3.6), a: 0.5, k: 0.42, cross: false, seed: seed + i }); Quill.ink(c, P, lw * 1.2, ink, { seed: seed + i, wob: 0.5 }); Quill.line(c, [x - w, y0 - 1.4, x + w, y0 - 1.4], clamp(s * 0.014, 1.2, 3), qMix(col, '#fff0cf', 0.4), { a: 0.02, b: 0.02, seed: i }); Quill.line(c, [x - w - 1, y0 - 2.6, x + w + 1, y0 - 2.6], lw, ink, { a: 0.02, b: 0.02, seed: i + 5 });
    }
    // the stairs, and the little house on the top with its fire
    const T2 = y - n * h, sw = s * 0.075, St = Quill.path(g => { g.moveTo(x - sw * 1.25, y); g.lineTo(x - sw, T2); g.lineTo(x + sw, T2); g.lineTo(x + sw * 1.25, y); g.closePath(); }); Quill.fill(c, St, qMix(col, '#fff0cf', 0.2)); const S = []; for (let Y = y - 2; Y > T2; Y -= clamp(s * 0.016, 2.2, 5)) S.push([x - sw * 1.2, Y, x + sw * 1.2, Y]); Quill.lines(c, S, lw * 0.8, rgbaOf(ink, 0.7), { seed: 2 }); Quill.ink(c, St, lw * 1.2, ink, { seed: 6 });
    const H2 = Quill.path(g => { g.moveTo(x - s * 0.12, T2); g.lineTo(x - s * 0.105, T2 - s * 0.13); g.lineTo(x - s * 0.13, T2 - s * 0.13); g.lineTo(x - s * 0.07, T2 - s * 0.2); g.lineTo(x + s * 0.07, T2 - s * 0.2); g.lineTo(x + s * 0.13, T2 - s * 0.13); g.lineTo(x + s * 0.105, T2 - s * 0.13); g.lineTo(x + s * 0.12, T2); g.closePath(); }); Quill.fill(c, H2, col); Quill.shade(c, H2, ink, { gap: 2.2, a: 0.55 }); Quill.ink(c, H2, lw * 1.2, ink, { seed: 9 }); c.fillStyle = rgbaOf(ink, 0.9); c.fillRect(x - s * 0.034, T2 - s * 0.1, s * 0.068, s * 0.1); const g = c.createRadialGradient(x, T2 - s * 0.04, 1, x, T2 - s * 0.04, s * 0.14); g.addColorStop(0, rgbaOf(lit, 0.95)); g.addColorStop(0.3, rgbaOf(lit, 0.4)); g.addColorStop(1, rgbaOf(lit, 0)); c.fillStyle = g; c.fillRect(x - s * 0.16, T2 - s * 0.2, s * 0.32, s * 0.34);
    // bushes that have found a hold on its steps
    for (let i = 0; i < 15; i++) { const k = R.int(0, 4), X = x + R.sign() * W2(k) * R(0.3, 0.98), Y = y - k * h; for (const [cl, m, d] of [[green.dark, 16, 0], [green.mid, 14, -1], [green.lite, 7, -2]]) { c.fillStyle = cl; c.beginPath(); for (let q = 0; q < m; q++) QB.leafTo(c, X + R(-1, 1) * s * 0.034, Y + d - R(0, 0.03) * s, s * R(0.012, 0.024), R(-2.6, -0.5), 0.5); c.fill(); } if (i % 3 === 0) Quill.line(c, [X, Y, X + R(-2, 2), Y + h * R(0.4, 1.1)], lw, green.dark, { b: 0.8, wob: 0.8 }); }
  },
  // a thread of water coming down a rock face
  // a table mountain, sheer all round, woods on its top, scree at its foot; a notch in the rim where its water comes over
  mesa(c, x, y0, y1, w, p, seed = 1) {
    const R = Brush.rng(seed * 7 + 3), n = Quill.n1, H = y1 - y0, foot = y1 - H * 0.24, l = x - w / 2, r = x + w / 2, rim = X => y0 + n(seed, X * 0.05) * 5 + (Math.abs(X - x) < 11 ? 7 : 0) + Math.pow(Math.abs(X - x) / (w / 2), 4) * 12, side = (v, d) => (d < 0 ? l : r) + d * (v * v * w * 0.05 + n(seed + d * 3, v * 6) * 5), T1 = []; for (let X = l; X <= r + 0.1; X += w / 22) T1.push(X, rim(X)); const S = []; for (let i = 1; i <= 7; i++) S.push([side(i / 7, 1), y0 + 12 + (foot - y0 - 12) * i / 7, side(i / 7, -1)]);
    const P = Quill.path(g => { g.moveTo(T1[0], T1[1]); for (let i = 2; i < T1.length; i += 2) g.lineTo(T1[i], T1[i + 1]); for (const q of S) g.lineTo(q[0], q[1]); g.quadraticCurveTo(r + w * 0.14, y1 - H * 0.1, r + w * 0.42, y1); g.lineTo(l - w * 0.42, y1); g.quadraticCurveTo(l - w * 0.14, y1 - H * 0.1, S[6][2], S[6][1]); for (let i = 5; i >= 0; i--) g.lineTo(S[i][2], S[i][1]); g.closePath(); }), ink = Quill.inkOf(p.dark), HA = [], CR = [], RI = [];
    Quill.fill(c, P, p.col); c.save(); P.on(c); c.clip(); const m = Math.round(w / 17), xs = [l - 8]; for (let i = 1; i < m; i++) xs.push(l + (i + R(-0.32, 0.32)) * w / m); xs.push(r + 10);
    for (let i = 0; i < m; i++) { const a = xs[i], b = xs[i + 1], k = a + (b - a) * R(0.35, 0.62), t = i / m, low = foot + R(-8, 10), wob = v => n(seed + i, v * 0.06) * 3.4, face = (u, v, col, al) => { c.fillStyle = rgbaOf(hexOf(col), al); c.beginPath(); c.moveTo(u, y0 - 4); for (let y = y0; y <= low; y += 12) c.lineTo(u + wob(y), y); for (let y = low; y >= y0; y -= 12) c.lineTo(v + wob(y + 40), y); c.closePath(); c.fill(); }; face(a, k, p.dark, 0.72 - t * 0.34); face(k, b, p.lite, 0.2 + t * 0.55); const L = [], M = []; for (let y = y0 + 4; y <= low; y += 12) { L.push(b + wob(y), y); M.push(k + wob(y), y); } (R() < 0.8 ? CR : RI).push(L); RI.push(M); for (let y = y0 + 8; y < low; y += 5.4) if (R() < 0.8) HA.push([a + 1, y + 4, k - R(0, (k - a) * 0.6), y - R(0, 5)]); if (R() < 0.7) { const y = R(y0 + 20, low - 14); CR.push([a, y, k, y + R(-2, 4), b, y + R(-4, 4)]); } }
    c.fillStyle = rgbaOf(hexOf(p.dark), 0.4); c.beginPath(); c.moveTo(l - w, y1 + 4); for (let X = l - w * 0.4; X <= r + w * 0.4; X += 9) c.lineTo(X, foot + 7 + Math.abs(X - x) * 0.16 + n(seed + 9, X * 0.1) * 6); c.lineTo(r + w, y1 + 4); c.fill(); for (let i = 0; i < w * 0.5; i++) { const X = R(l - w * 0.3, r + w * 0.3), y = foot + 10 + Math.abs(X - x) * 0.16 + R(0, H * 0.18); HA.push([X, y, X + (X < x ? -1 : 1) * R(4, 12), y + R(4, 10)]); }
    const g = c.createLinearGradient(0, y0 + H * 0.45, 0, y1); g.addColorStop(0, rgbaOf(hexOf(p.haze), 0)); g.addColorStop(1, rgbaOf(hexOf(p.haze), 0.85)); Quill.lines(c, HA, 0.7, rgbaOf(hexOf(ink), 0.42), { seed, wob: 0.2 }); Quill.lines(c, RI, 0.8, rgbaOf(hexOf(ink), 0.4), { seed: seed + 1, wob: 0.4 }); Quill.lines(c, CR, 1.1, rgbaOf(hexOf(ink), 0.7), { seed: seed + 2, wob: 0.4 }); c.fillStyle = g; c.fillRect(l - w, y0, w * 3, H + 4); c.restore();
    Quill.lines(c, [[...T1, ...S.flatMap(q => [q[0], q[1]])], [...S].reverse().flatMap(q => [q[2], q[1]]).concat(T1[0], T1[1])], 1.2, rgbaOf(hexOf(ink), 0.8), { seed: seed + 4, wob: 0.4, a: 0.05, b: 0.3 });
    // the woods on top
    for (const [col, k, d] of [[qMix(p.wood, p.dark, 0.35), 1, 0], [p.wood, 0.8, -1.4], [qMix(p.wood, p.lite, 0.4), 0.45, -3]]) { c.fillStyle = hexOf(col); c.beginPath(); for (let X = l + 3; X < r - 2; X += 3.4) { if (Math.abs(X - x) < 7) continue; const s = (3.4 + 3.4 * Math.abs(n(seed + 20, X * 0.16))) * k, y = rim(X) + 1 + d; c.moveTo(X + s, y - s * 0.6); c.ellipse(X + R(-1, 1), y - s * 0.6, s, s * 0.95, 0, 0, 6.3); } c.fill(); }
  },
  fall(c, x, y0, y1, w, seed = 1) { const R = Brush.rng(seed + 4), L = [], D = []; for (let i = 0; i < w * 1.6; i++) { const X = x + R(-0.5, 0.5) * w, a = y0 + R(0, 0.5) * (y1 - y0), l = (y1 - y0) * R(0.2, 0.6); (i % 3 ? L : D).push([X, a, X + R(-1, 1), a + l * 0.5, X + R(-2, 2), Math.min(y1, a + l)]); } const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(246,242,226,0.75)'); g.addColorStop(1, 'rgba(246,242,226,0.25)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - w * 0.36, y0); c.lineTo(x + w * 0.36, y0); c.lineTo(x + w * 0.62, y1); c.lineTo(x - w * 0.62, y1); c.fill(); Quill.lines(c, D, 0.8, 'rgba(70,92,108,0.5)', { seed }); Quill.lines(c, L, 1.4, 'rgba(255,252,240,0.85)', { seed: seed + 2 }); Quill.dabs(c, [x - w * 1.6, y1 - 10, w * 3.2, 14], ['#f6f0dc'], 12, { size: [w * 0.8, w * 2.4], a: 0.4, turn: 0.1, seed }); },
});

/* ---------- 'ruins*': 1-3. The blue hour before sunrise in a deep valley: two old peoples' temples in the mist, lamps still
   burning, water coming down everywhere. G.mst.dawn (0..1) brings the morning ---------- */
Backdrop.scene('ruins*', {
  sky(c, w, h) { DrawnKit.pure(() => QB.sky(c, w, h, [[0, '#22364b'], [0.28, '#43617a'], [0.52, '#7f9ba2'], [0.72, '#cfc0a6'], [0.86, '#e8bd92'], [1, '#dd9d78']], { moon: [196, 92, 21, '#cfd8d4'], stars: 130, seed: 22 }))(); },
  clouds: { n: 7, y: [80, 270], w: [140, 380], pal: { lite: '#f0ccaa', mid: '#a3a9ae', dark: '#566a80' }, speed: 4, par: 0.03, seed: 12 },
  layers: [
    { par: 0.05, w: 1.6, paint: DrawnKit.at(0.42, (c, w, h, R, p) => { QB.range(c, w, h, { base: 372, amp: 170, n: 8, col: '#6f8798', lite: '#b9bdb0', dark: '#4e667b', haze: '#bfbfae', seed: 15 }); for (const [u, y, m] of [[0.18, 236, 210], [0.47, 262, 170], [0.82, 226, 236]]) p(u * w, m, X => { DrawnKit.mesa(c, X, y, 412, m, { col: '#7f8f98', dark: '#4f6678', lite: '#c9c4ae', haze: '#bfbfae', wood: '#5c7660' }, Math.round(u * 50)); DrawnKit.fall(c, X, y + 5, 404, 15, Math.round(u * 50)); }); }) },
    { par: 0.13, w: 1.7, paint: DrawnKit.at(0.3, (c, w, h, R, p) => {
      const f = Brush.ridge(23, w, 398, 30, 4);
      p(w * 0.3, 160, X => DrawnKit.temple(c, X, f(w * 0.3) + 12, 236, '#8d9793', '#ffbf6a', 1)); p(w * 0.78, 160, X => DrawnKit.temple(c, X, f(w * 0.78) + 12, 196, '#87948f', '#ffbf6a', 2)); p(w * 0.55, 60, X => DrawnKit.arch(c, X, f(w * 0.55) + 8, 74, '#8d9793', 4));
      QB.hill(c, w, h, f, { top: '#7f9582', bot: '#7d958c', rim: '#cdceaa', tex: 'grass', seed: 3 }); for (let i = 0; i < 52; i++) { const x = (i + R(0, 1)) / 52 * w; p(x, 40, X => QB.tree(c, X, f(x) + 10 + (i % 3) * 14, R(44, 78), { leaf: R.pick(['#5f7c6c', '#6b8772', '#577266']), trunk: '#596064' }, i, i % 4 ? 'oak' : 'palm')); } DrawnKit.mist(c, w, 366, 500, '#d9d2bc', 0.8);
    }) },
    { par: 0.26, w: 1.9, paint: DrawnKit.at(0.14, (c, w, h, R, p) => {
      const f = Brush.ridge(31, w, 440, 24, 3); p(w * 0.14, 130, X => DrawnKit.arch(c, X, f(w * 0.14) + 14, 170, '#96988c', 3)); p(w * 0.58, 130, X => DrawnKit.arch(c, X, f(w * 0.58) + 14, 200, '#96988c', 8));
      for (let i = 0; i < 20; i++) { const x = (i + R(0.1, 0.9)) / 20 * w; if (Math.abs(x - w * 0.14) < 70 || Math.abs(x - w * 0.58) < 80) continue; p(x, 90, X => QB.tree(c, X, f(x) + 14, R(96, 176), { leaf: R.pick(['#4a6a58', '#547560', '#42604f', '#61805e']), trunk: '#4e4c48' }, i + 30, R.pick(['oak', 'oak', 'willow', 'palm']))); }
      QB.hill(c, w, h, f, { top: '#5d7a58', bot: '#3d5c4e', rim: '#c0c48e', tex: 'grass', seed: 5 }); for (let i = 0; i < 18; i++) { const x = R(0, w); p(x, 34, X => (i % 3 ? QB.bush(c, X, f(x) + 12, R(26, 44), { leaf: '#547055' }, i) : QB.fern(c, X, f(x) + 12, R(24, 36), { leaf: '#5f7f5a' }, i))); } DrawnKit.mist(c, w, 430, 540, '#d5cdb6', 0.62);
    }) },
    { par: 0.44, w: 2.1, paint: DrawnKit.at(0.03, (c, w, h, R, p) => {
      const f = Brush.ridge(43, w, 492, 20, 3); for (let i = 0; i < 7; i++) { const x = (i + R(0.25, 0.75)) / 7 * w; p(x, 150, X => QB.tree(c, X, f(x) + 12, R(230, 320), { leaf: R.pick(['#365446', '#3f5f4a', '#2f4b42']), trunk: '#41382f' }, i + 80, i % 3 === 1 ? 'willow' : 'oak')); }
      for (const u of [0.22, 0.7]) p(u * w, 60, X => { c.save(); c.translate(X, f(u * w) + 8); TCart.column(c, 128, u < 0.5 ? 2 : 3); c.restore(); }); p(w * 0.46, 80, X => QB.rock(c, X, f(w * 0.46) + 16, 60, { mid: '#7f8580', moss: '#6b8050' }, 5));
      QB.hill(c, w, h, f, { top: '#4b6844', bot: '#263f38', rim: '#aab36c', tex: 'grass', seed: 6 }); for (let i = 0; i < 26; i++) { const x = R(0, w); p(x, 40, X => QB.fern(c, X, f(x) + 8, R(22, 40), { leaf: R.pick(['#5a7a4e', '#48664a']) }, i)); } QB.grass(c, 0, w, x => f(x) + 5, 12, ['#3a5540', '#55704a', '#93a060'], 4); QB.flowers(c, 0, w, x => f(x) + 10 + (x * 7 % 23), ['#e6e0cc', '#c9b078', '#a98a9a'], 6, 46);
    }) },
  ],
  liveSky() {
    const k = Quill.coming(clamp((G.mst && G.mst.dawn) || 0, 0, 1)); if (k <= 0) return; DrawnKit.skyIn('dawn', k, [[0, '#6596b0'], [0.3, '#9dc0c4'], [0.52, '#e6dcc4'], [0.72, '#f5cda2'], [1, '#e5a07a']], { seed: 9 });
    const sp = artSprite('qdawnsun', 660, 660, 330, 330, c => DrawnKit.pure(() => QB.orb(Quill.raw(c), 0, 0, 40, '#f6c66e'))()); ctx.save(); ctx.globalAlpha = k; blitSprite(sp, 690, 430 - 240 * k); for (let i = 0; i < 6; i++) { const w = 190 + (i * 67) % 150, x = ((i * 263 + G.clock * (5 + i % 3) - (G.camX || 0) * 0.03) % (W + 460) + W + 460) % (W + 460) - 230; blitSprite(DrawnKit.cloudPic('dawn' + i, w, { lite: '#fff6df', mid: '#f0dcbc', dark: '#b9aeb0' }, i + 3), x, 88 + (i * 97) % 190); } ctx.restore();
  },
  live(t, k) {
    if (k === 0) BackLife.birds(t, 7, 150, 11, 'rgba(32,38,48,0.55)');
    if (k === 2) for (let i = 0; i < 5; i++) { const x = ((i * 260 + t * (7 + i * 2)) % (W + 520)) - 260, y = 408 + (i % 3) * 32; ctx.save(); ctx.globalAlpha = 0.34; ctx.translate(x, y); ctx.scale(3.6, 0.55); ctx.drawImage(softPuff('#e6dfca'), -80, -60, 160, 120); ctx.restore(); }
    const d = clamp((G.mst && G.mst.dawn) || 0, 0, 1); if (d > 0) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = d * [0.2, 0.3, 0.42, 0.46][k]; const g = ctx.createLinearGradient(0, 130, 0, 340), q = ['#ffcfa4', '#f8cf9c', '#efd092', '#e6c886'][k]; g.addColorStop(0, q + '00'); g.addColorStop(1, q); ctx.fillStyle = g; ctx.fillRect(0, 130, W, H); ctx.restore(); }
  },
});

/* ---------- 'alps*': 1-4. High mountains on a clear cold morning: great peaks, pine woods, farms on the last green slopes.
   Up at the summit the valley lies under a sea of cloud; G.mst.gold (0..1) brings the evening ---------- */
Object.assign(DrawnKit, {
  // a great peak near enough to see how it is built: buttresses that run down from the ridge, snow on what faces up, bare
  // rock where it is too steep, blue shade on the far side of each
  alp(c, x, base, w, hh, seed, q) {
    QB.peak(c, x, base, w, hh, seed, q); const R = Brush.rng(seed + 500), top = base - hh, line = hexOf(q.line || qMix(q.dark, '#2c3440', 0.5)), rock = hexOf(q.dark), pale = hexOf(q.lite), blue = hexOf(qMix(q.snow, q.dark, 0.5)), half = u => w * 0.5 * Math.pow(u, 1.18), snowTo = (q.snowTo || 0.4) + 0.1, L1 = [], L2 = [];
    c.save(); c.beginPath(); c.moveTo(x, top + 3); for (const s of [1, -1]) for (let i = s > 0 ? 1 : 12; s > 0 ? i <= 12 : i > 0; i -= -s) c.lineTo(x + s * half(i / 12) * 0.93, top + hh * i / 12 + 3); c.closePath(); c.clip();
    for (let k = 0; k < (q.spurs || 9); k++) {
      const u0 = 0.04 + 0.6 * k / (q.spurs || 9) + R(-0.02, 0.03), side = k & 1 ? 1 : -1, d = side * R(0.25, 1), sx = x - w * 0.1 * u0 + R(-0.5, 0.5) * half(u0) * 0.5, sy = top + hh * u0, len = R(0.24, 0.46) * (1.15 - u0), n = 8, P = [], Q = []; let off = 0;
      for (let i = 0; i <= n; i++) { const v = i / n; off = off * 0.5 + R(-1, 1) * w * 0.012; const X = sx + d * w * 0.24 * len * 2.4 * v + off, Y = sy + hh * len * v; P.push(X, Y); const f = w * 0.055 * Math.sin(3.1416 * Math.pow(v, 0.7)) * (1.2 - u0) + R(0, 1) * w * 0.008; Q.push([X - f - w * 0.004, Y + f * 0.5]); }
      const facet = () => { c.beginPath(); for (let i = 0; i < P.length; i += 2) c.lineTo(P[i], P[i + 1]); for (const p of Q.slice().reverse()) c.lineTo(p[0], p[1]); c.closePath(); }, g = c.createLinearGradient(0, top, 0, top + hh); g.addColorStop(0, blue); g.addColorStop(Math.max(0.02, snowTo - 0.12), blue); g.addColorStop(Math.min(0.98, snowTo + 0.06), rock); g.addColorStop(1, rock); c.globalAlpha = 0.86; c.fillStyle = q.snow ? g : rock; facet(); c.fill(); c.globalAlpha = 1;
      c.save(); facet(); c.clip(); Quill.hatch(c, [Math.min(P[0], P[P.length - 2]) - w * 0.1, sy, w * 0.34, hh * len], { ang: 2.1, gap: clamp(hh * 0.018, 2.6, 5), len: hh * 0.06, w: clamp(hh * 0.004, 0.55, 1), col: line, a: 0.5, dens: 0.7, seed: seed + k }); c.restore();
      L1.push(P); L2.push(P.map((v, i) => v + (i & 1 ? 0 : w * 0.007)));
    }
    Quill.lines(c, L2, clamp(hh * 0.012, 1.4, 3.4), rgbaOf(q.snow ? '#fffaf0' : pale, 0.75), { a: 0.1, b: 0.7, seed, wob: 0.5 }); Quill.lines(c, L1, clamp(hh * 0.0075, 0.8, 1.9), rgbaOf(line, 0.72), { a: 0.05, b: 0.6, seed, wob: 0.6 });
    // crags that stand out of the snow
    for (let i = 0; i < (q.crags || 22); i++) { const u = R(0.1, 0.66), X = x + R(-0.86, 0.86) * half(u), Y = top + hh * u, s = hh * R(0.014, 0.05), P = Quill.path(g => { g.moveTo(X - s * 0.7, Y + s * 0.7); g.lineTo(X - s * 0.3, Y - s * 0.7); g.lineTo(X + s * 0.1, Y - s * 0.3); g.lineTo(X + s * 0.45, Y - s); g.lineTo(X + s * 0.8, Y + s * 0.5); g.lineTo(X + s * 0.2, Y + s * 1.1); g.closePath(); }); Quill.fill(c, P, rgbaOf(X < x ? rock : hexOf(q.col), 0.85)); Quill.lines(c, [[X - s * 0.3, Y - s * 0.7, X - s * 0.4, Y + s * 0.5], [X + s * 0.45, Y - s, X + s * 0.3, Y + s * 0.7], [X, Y - s * 0.2, X - s * 0.05, Y + s]], clamp(s * 0.12, 0.5, 1.3), rgbaOf(line, 0.7), { seed: i + 3 }); }
    const m = c.createLinearGradient(0, base - hh * 0.42, 0, base); m.addColorStop(0, rgbaOf(hexOf(q.haze), 0)); m.addColorStop(1, rgbaOf(hexOf(q.haze), 0.94)); c.fillStyle = m; c.fillRect(x - w, base - hh * 0.42, w * 2, hh * 0.42 + 4); c.restore();
  },
});
Backdrop.scene('alps*', {
  sky(c, w, h) { DrawnKit.pure(() => QB.sky(c, w, h, [[0, '#4f7d9e'], [0.3, '#84acbe'], [0.56, '#bfd3d2'], [0.78, '#e8e5d2'], [1, '#efd7b2']], { sun: [812, 92, 28, '#f8dc9a'], seed: 6 }))(); },
  clouds: { n: 8, y: [60, 260], w: [110, 350], pal: { lite: '#fffaee', mid: '#e0e3e0', dark: '#a0b0bc' }, speed: 6, par: 0.04, seed: 4 },
  layers: [
    { par: 0.035, w: 1.5, tall: 30, paint(c, w, h, R, p) {
      const F = { col: '#9fb3c0', dark: '#8499ab', lite: '#cdd5d3', snow: '#fbf8ee', haze: '#d3dcd8', spurs: 5, crags: 10 }, N = { col: '#8297aa', dark: '#5f778f', lite: '#bac6c9', snow: '#fffcf2', haze: '#cfdad8', spurs: 11, crags: 30, snowTo: 0.46 };
      DrawnKit.at(0.52, () => { for (const [u, ww, hh, s] of [[0.12, 420, 230, 3], [0.36, 380, 200, 5], [0.62, 440, 240, 7], [0.86, 400, 216, 9]]) p(u * w, ww, X => DrawnKit.alp(c, X, 404, ww, hh, s, F)); })();
      DrawnKit.at(0.32, () => { for (const [u, ww, hh, s] of [[0.24, 470, 300, 12], [0.5, 340, 190, 14], [0.74, 520, 330, 16], [0.99, 420, 230, 18]]) p(u * w, ww, X => DrawnKit.alp(c, X, 434, ww, hh, s, N)); })(); DrawnKit.mist(c, w, 330, 440, '#d8e1dc', 1);
    } },
    { par: 0.1, w: 1.7, tall: 40, paint: DrawnKit.at(0.26, (c, w, h, R, p) => {
      const Q = { col: '#758a95', dark: '#52697b', lite: '#aebbb9', snow: '#fdf9ec', haze: '#a9bfb2', spurs: 11, crags: 26, snowTo: 0.34 }; for (const [u, ww, hh, s] of [[0.08, 420, 190, 23], [0.33, 520, 250, 25], [0.6, 380, 170, 27], [0.83, 500, 230, 29]]) p(u * w, ww, X => DrawnKit.alp(c, X, 432, ww, hh, s, Q));
      const f = Brush.ridge(16, w, 366, 34, 4); for (let i = 0; i < 90; i++) { const x = R(0, w); p(x, 30, X => QB.tree(c, X, f(x) + 6, R(30, 56), { leaf: R.pick(['#6a8a80', '#5d7d77', '#76947f']), trunk: '#5f6a68' }, i, 'pine')); }
      QB.hill(c, w, h, f, { top: '#8ba389', bot: '#93a98c', rim: '#ced8b4', tex: 'grass', seed: 3 }); for (let i = 0; i < 70; i++) { const x = R(0, w); p(x, 30, X => QB.tree(c, X, f(x) + R(14, 60), R(30, 52), { leaf: R.pick(['#64847a', '#587870', '#6f8e7a']), trunk: '#5f6a68' }, i + 90, 'pine')); } DrawnKit.mist(c, w, 396, 530, '#d6dfd2', 0.86);
    }) },
    { par: 0.21, w: 1.9, tall: 60, paint: DrawnKit.at(0.13, (c, w, h, R, p) => {
      const Q = { col: '#6c7a80', dark: '#475863', lite: '#a3aca6', snow: '#f7f4e8', haze: '#8ba37e', spurs: 12, crags: 34, snowTo: 0.26 }; for (const [u, ww, hh, s] of [[0.2, 380, 210, 33], [0.72, 460, 250, 35]]) p(u * w, ww, X => DrawnKit.alp(c, X, 444, ww, hh, s, Q));
      const f = Brush.ridge(36, w, 404, 34, 3); for (let i = 0; i < 62; i++) { const x = R(0, w); p(x, 40, X => QB.tree(c, X, f(x) + 6, R(46, 86), { leaf: R.pick(['#4c6f55', '#587a57', '#42644f']), trunk: '#54493c' }, i, 'pine')); }
      QB.hill(c, w, h, f, { top: '#98a85f', bot: '#6d864a', rim: '#dcdd9a', tex: 'grass', seed: 7 }); DrawnKit.fields(c, w, f, [[18, 40], [46, 80]], ['#a9b160', '#bdb468', '#8ea055', '#a3aa58'], 8, p, '#5f7a48');
      for (const [u, s, k, r] of [[0.1, 46, 3, '#9a5a44'], [0.42, 54, 5, '#7d5b48'], [0.475, 40, 8, '#94523e'], [0.9, 50, 9, '#6d6a66']]) p(u * w, 60, X => { c.save(); c.translate(X, f(u * w) + 7); BCart.chalet(c, s * 1.6, k, { roof: r }); c.restore(); });
      for (const [a, b] of [[0.26, 0.38], [0.52, 0.62]]) QB.fence(c, a * w, b * w, x => f(x) + 16, 13, '#9a7d58', 2);
      for (let i = 0; i < 24; i++) { const x = R(0, w), y = f(x) + R(28, 90); if (Math.abs(x - w * 0.445) < 70 || Math.abs(x - w * 0.31) < 70) continue; p(x, 40, X => QB.tree(c, X, y, R(44, 74), { leaf: R.pick(['#4a6d50', '#567a54']), trunk: '#54493c' }, i + 200, 'pine')); }
    }) },
    { par: 0.4, w: 2.1, tall: 60, paint: DrawnKit.at(0.04, (c, w, h, R, p) => {
      const f = Brush.ridge(46, w, 462, 30, 3); for (let i = 0; i < 20; i++) { const x = (i + R(0.1, 0.8)) / 20 * w; p(x, 100, X => QB.tree(c, X, f(x) + 8, R(130, 230), { leaf: R.pick(['#365a45', '#41664a', '#2f5242']), trunk: '#4b3a30' }, i + 20, 'pine')); }
      for (let i = 0; i < 9; i++) { const x = R(0, w); p(x, 60, X => QB.rock(c, X, f(x) + 12, R(34, 66), { mid: '#8d9190', moss: '#7d914c' }, i + 3)); }
      QB.hill(c, w, h, f, { top: '#74893f', bot: '#43603a', rim: '#cdd07e', tex: 'grass', seed: 8 }); QB.grass(c, 0, w, x => f(x) + 5, 11, ['#46633a', '#637d3f', '#a5ad58'], 4); QB.flowers(c, 0, w, x => f(x) + 8 + (x * 7 % 23), ['#f6f0de', '#d9ab48', '#8f86a8', '#b8685a'], 6, 34);
    }) },
  ],
  liveSky(t) {
    const k = Quill.coming(clamp((G.mst && G.mst.gold) || 0, 0, 1)); if (k <= 0) return; DrawnKit.skyIn('gold', k, [[0, '#5b6f92'], [0.3, '#b98f82'], [0.55, '#e3ad78'], [0.78, '#f2cd8c'], [1, '#f6dfa8']], { sun: [690, 250, 38, '#ffe6a8'], seed: 12 }); ctx.save(); ctx.globalAlpha = k;
    for (let i = 0; i < 6; i++) { const w = 190 + (i * 67) % 150, x = ((i * 263 + t * (5 + i % 3) - (G.camX || 0) * 0.03) % (W + 460) + W + 460) % (W + 460) - 230; blitSprite(DrawnKit.cloudPic('gold' + i, w, { lite: '#ffedc8', mid: '#e8bd90', dark: '#a87f80' }, i + 3), x, 96 + (i * 97) % 170); } ctx.restore();
  },
  live(t, k, at) {
    if (k === 1) BackLife.birds(t, 6, 130, 12, 'rgba(48,42,44,0.6)');
    if (k === 2) { const w = W * 1.9, f = Brush.ridge(36, w, 404, 34, 3); for (let i = 0; i < 6; i++) { const x = w * (0.28 + i * 0.018), q = at(x, f(x) + 26 + (i % 3) * 8); if (q.on) DrawnKit.sheep(t, q.x, q.y, 0.9 * q.s, i); } const q = at(w * 0.42 + 15, f(w * 0.42) - 58); if (q.on) BackLife.smoke(t, q.x, q.y, 0.7 * q.s, '240,232,214'); }
    const up = Cam.on ? Cam.mapH() - H / Cam.z - Cam.y : 0, hi = Quill.coming(clamp((up - 780) / 420, 0, 1)); if (hi > 0 && k >= 1) for (let i = 0; i < 8; i++) { const wd = 300 + (i * 71) % 200, sp = [0, 0.05, 0.11, 0.2][k], x = ((i * 190 + k * 97 + t * (4 + k * 3) - (G.camX || 0) * sp) % (W + 700) + W + 700) % (W + 700) - 350, y = [0, 452, 510, 575][k] + (i * 37 % 40) - hi * 26; ctx.globalAlpha = hi * [0, 0.85, 0.92, 1][k]; blitSprite(DrawnKit.cloudPic('sea' + i, wd, { lite: '#fffaf0', mid: '#e4e7e4', dark: '#a6b5c1' }, i + 13), x, y); } ctx.globalAlpha = 1;
    const g = clamp((G.mst && G.mst.gold) || 0, 0, 1); if (g > 0) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = g * [0.4, 0.5, 0.6, 0.6][k]; const q = ctx.createLinearGradient(0, 100, 0, H); q.addColorStop(0, 'rgba(232,170,110,0)'); q.addColorStop(0.4, '#e8a868'); q.addColorStop(1, '#efc27e'); ctx.fillStyle = q; ctx.fillRect(0, 100, W, H - 100); ctx.restore(); }
  },
});
