/* Pip & Bo - World 35-1 Moonwick Academy, class 5 "Shape Shifting": its pictures, drawn with the pen (December 2026).
   The rules are in wiz-morph.js; nothing here changes them. It is a clear night with a great pale moon over the school's
   garden: clipped hedges, rose arches and fountains, moonflowers that open as the two walk by, the deep maze where the
   hedge bear sleeps, and then the whole valley from above, on the back of a dragon. The plants, the animals and the parts
   of the dragon are painted in ink-garden.js (WZK.garden).
     WZMORPH.animal(shape, x, y, f, col, t, o)   the SHIFTER as frog, fish or bat, its feet at (x, y). col: '#ff9a3c' Pip's,
                                     '#5aa8ff' Bo's (they keep their hat), anything else: just the animal
                                     o: floating, vx, vy, air, wet, k (size)
     WZMORPH.dragon(x, y, id, o)     the dragon, the middle of its body at (x, y). o: s, aim -1..1, fire 0..1, ride (id on
                                     its back), vy, flap, face, hurt */
'use strict';

const WZMORPH = (() => {
  const { TAU, B, A, lin, rad, disc, put, glow, castle, tower } = WZA, K = WIZMORPH, F = K.floor, Z = WZK, Y = Z.garden, X = Z.crypt;
  const { INK, BRASS, sp, path, oval, box, form, inside, line, lines, lg, rg, lt, dk, ball, panel, rod, iron } = Z, inkOn = Z.ink, bare = fn => Quill.bare(fn);
  const MOON = [250, 130, 62]; // the same in all three skies, which fade into each other
  const HEDGE = '#4f7a56', BEAR = '#4a7048', STONE = ['#8f978f', '#9aa198', '#b3b7ae', '#76857c'];

  /* ---------- the night ---------- */
  function moon(c, x, y, r, col = '#f6e8c4') {
    c.fillStyle = rad(c, x, y, r * 0.9, r * 3.6, [0, A(col, 0.32)], [0.2, A(col, 0.13)], [1, A(col, 0)]); c.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); const E = oval(x, y, r); Quill.fill(c, E, rg(c, x + r * 0.34, y - r * 0.36, r * 0.1, r * 1.5, '#fffaf0', col, dk(col, 0.26)));
    inside(c, E, () => { const R = B.rng(8); for (const [a, b, q, z] of [[-0.3, -0.2, 0.42, 0.3], [0.25, 0.3, 0.36, 0.24], [-0.1, 0.55, 0.4, 0.18], [0.3, -0.42, 0.24, 0.16]]) Quill.fill(c, oval(x + a * r, y + b * r, q * r, z * r, 0.4), 'rgba(150,130,104,0.2)'); for (let i = 0; i < 15; i++) { const a = x + R(-0.8, 0.7) * r, b = y + R(-0.8, 0.8) * r, q = r * R(0.05, 0.17); Quill.fill(c, oval(a, b, q), 'rgba(150,130,104,0.3)'); line(c, [a - q, b + q * 0.2, a - q * 0.2, b + q, a + q * 0.9, b + q * 0.5], 0.9, 'rgba(255,252,236,0.8)', { smooth: true, a: 0.3, b: 0.3 }); line(c, [a - q * 0.8, b - q * 0.5, a, b - q, a + q * 0.8, b - q * 0.6], 0.8, 'rgba(90,76,66,0.6)', { smooth: true, a: 0.3, b: 0.3 }); } Quill.hatch(c, [x - r, y - r, r * 2, r * 2], { ang: 2.2, gap: 4, len: r * 0.3, w: 0.8, col: '#5f5650', a: 0.4, dens: (a, b) => clamp((-(a - x) + (b - y)) / r * 0.7 - 0.1, 0, 0.8) }); }); inkOn(c, E, 1.4, 'rgba(60,56,66,0.7)');
  }
  function nightSky(c, w, h, S, seed, n = 210) {
    c.fillStyle = lin(c, 0, 0, 0, h, ...S); c.fillRect(0, 0, w, h); const R = B.rng(seed); Quill.dabs(c, [0, 0, w, h * 0.7], [S[0], S[1], qMix(hexOf(S[1]), '#9fc4c8', 0.2)], 90, { size: [70, 190], a: 0.16, seed });
    c.save(); c.translate(w * 0.36, h * 0.2); c.rotate(-0.32); for (let i = 0; i < 46; i++) { const x = R(-560, 560), y = R(-1, 1) * R(6, 60), q = R(20, 74); c.fillStyle = rad(c, x, y, 0, q, A(R.pick(['#8fb8c4', '#b4cfc8', '#e6d8bc']), 0.06), 'rgba(0,0,0,0)'); c.fillRect(x - q, y - q, q * 2, q * 2); } c.restore();
    for (let i = 0; i < n; i++) { const x = R(0, w), y = R(0, h * 0.7) * R(0.3, 1), q = R() < 0.09 ? R(1.2, 1.9) : R(0.5, 1); c.fillStyle = A(R.pick(['#ffffff', '#f6e8cc', '#d4ecf4']), R(0.4, 1) * (1 - y / h)); c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); if (q > 1.5) { const L = [[x - q * 3, y, x + q * 3, y], [x, y - q * 3.6, x, y + q * 3.6]]; lines(c, L, 0.7, 'rgba(255,248,226,0.6)', { a: 0.8, b: 0.8 }); } }
  }
  const veil = (c, w, y0, y1, h, col, a) => { c.fillStyle = lin(c, 0, y0, 0, y1, A(col, 0), A(col, a)); c.fillRect(0, y0, w, h - y0); };
  // rows of clipped hedge along the whole width of a layer
  const rows = (c, w, R, p, y, foot, o) => { for (let x = o.x0 || -40; x < w - 20;) { const q = R(...o.w), hh = R(...o.h), a = x; p(a, q + 10, b => Z.hedge(c, b + q / 2, foot, q, foot - y + hh, Math.round(a) + 7, { col: o.col, l: o.l, rose: o.rose })); x += q + R(...o.gap); } };
  Backdrop.scene('mwGarden', {
    sky(c, w, h) { nightSky(c, w, h, ['#0c1a34', '#1f4460', '#4a7f8c', '#a3bfa8'], 5); moon(c, ...MOON); },
    clouds: { n: 5, y: 150, w: 250, pal: { lite: '#cbdcd8', mid: '#6f94a2', dark: '#34556c' }, speed: 3, par: 0.02 },
    layers: [
      { par: 0.045, w: 1.5, blur: 0.8, paint(c, w, h, R, p) {
        const f = B.ridge(4, w, 372, 34, 3); B.hill(c, w, h, f, { top: '#4f7f7e', bot: '#2a5460', rim: '#a4cdbc', tex: '' }); castle(c, 430, 386, 400, { wall: '#6b8492', roofs: ['#3a5c74', '#4a6a72', '#3f5a70'], glass: '#f2c878', far: true, fog: '#4a7680', fogK: 0.4, line: 0.35, lit: 0.8 });
        for (let i = 0; i < 20; i++) { const x = R(0, w); p(x, 40, a => Y.cypress(c, a, f(x) + 14, 40 + (i % 5) * 9, '#3f6a6e', i + 2, { back: 0.4, l: 3 })); } veil(c, w, 330, 470, h, '#8fb8b4', 0.4); } },
      { par: 0.11, w: 1.8, blur: 0.4, paint(c, w, h, R, p) { // the maze: terraces of clipped hedges
        for (let j = 0; j < 3; j++) { const k = 0.82 + j * 0.18; rows(c, w, R, p, 392 + j * 26, 426 + j * 26, { x0: j * 47 - 40, w: [80 * k, 190 * k], h: [26 * k, 40 * k], gap: [16, 40], col: j < 2 ? '#42706e' : '#3f6d62', l: 3.4, rose: j === 2 ? '#c0868a' : null }); }
        for (const [x, s, z] of [[210, 92, 0], [560, 104, 1], [880, 90, 2], [1290, 110, 0], [1610, 96, 1]]) p(x, 90, a => { if (z === 0) Y.swan(c, a, 400, s, '#447472', 6, { l: 3.4 }); else if (z === 1) Y.rabbit(c, a, 402, s, '#447472', 9, { f: -1, l: 3.4 }); else Y.cypress(c, a, 404, s * 1.4, '#40706e', 4, { l: 3.4 }); });
        for (const x of [372, 742, 1090, 1470]) p(x, 40, a => Y.lamp(c, a, 474, 125)); veil(c, w, 380, 480, h, '#5f9490', 0.3); } },
      { par: 0.24, w: 2, paint(c, w, h, R, p) {
        for (const [x, z] of [[150, 0], [470, 1], [800, 2], [1130, 3], [1440, 0], [1760, 4]]) p(x, 150, a => { if (z === 0) Y.fountain(c, a, 440, 150); else if (z === 2) Y.rabbit(c, a, 436, 170, '#46705a', 12, { rose: 6 }); else if (z === 3) Y.swan(c, a, 436, 170, '#46705a', 17, { f: -1, rose: 6 }); else if (z === 4) Y.cypress(c, a + 108, 470, 210, '#3f6856', 3); });
        rows(c, w, R, p, 452, 500, { x0: -30, w: [120, 240], h: [44, 64], gap: [-10, 26], col: '#416a55', l: 4.6, rose: '#c97f84' });
        for (const [x, q, h1, z] of [[470, 150, 246, 5], [1760, 140, 232, 8]]) p(x, 150, a => Y.roseArch(c, a, 500, q, h1, '#46705a', z));
        for (const x of [310, 640, 975, 1290, 1610, 1890]) p(x, 60, a => Y.lamp(c, a, 490, 170)); } },
    ],
    live(t, k, at) {
      if (k === 1) for (const x of [372, 742, 1090, 1470]) { const p = at(x + 16, 357); if (p.on) glow(p.x, p.y, 22, '#ffcf7a', 0.34); }
      if (k === 2) { for (const x of [310, 640, 975, 1290, 1610, 1890]) { const p = at(x + 22, 333); if (p.on) glow(p.x, p.y, 34, '#ffcf7a', 0.34 + 0.05 * Math.sin(t * 3 + x)); }
        for (const x of [150, 1440]) { const p = at(x, 299); if (!p.on) continue; ctx.strokeStyle = 'rgba(232,246,244,0.8)'; ctx.lineCap = 'round'; ctx.lineWidth = 1.7; for (let i = 0; i < 7; i++) { const u = (t * 1.3 + i / 7) % 1, d = i % 2 ? 1 : -1, a = p.x + d * u * 34, b = p.y - Math.sin(u * 2.4) * 34 + u * 20; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(a + d * 3, b + 5 * (u - 0.4)); ctx.stroke(); } }
        midges(t, at, 22, 5, 250, 190); }
    },
  });
  const midges = (t, at, n, seed, y, dy) => { for (let i = 0; i < n; i++) { const h = hash(i, seed), p = at((h % 1920 + Math.sin(t * 0.4 + i) * 40), y + (h >>> 8) % dy + Math.sin(t * 0.9 + i * 2) * 14), a = Math.max(0, Math.sin(t * 1.6 + i * 1.9)); if (p.on && a > 0.05) { glow(p.x, p.y, 8, '#ffe28a', a * 0.5); ctx.fillStyle = A('#fff6cc', a); disc(ctx, p.x, p.y, 1.4); ctx.fill(); } } };
  // the high hedges of the maze, and where an owl has made its hole in each: [x, w, height]
  const HIGH = [[-20, 330, 250], [390, 250, 196], [720, 360, 270], [1160, 230, 206], [1450, 280, 246]];
  Backdrop.scene('mwHedge', {
    sky(c, w, h) { nightSky(c, w, h, ['#0d1f3e', '#2a5674', '#6a9ba0', '#c6cfaa'], 9, 150); moon(c, ...MOON); },
    layers: [
      { par: 0.06, w: 1.6, blur: 0.9, paint(c, w, h, R, p) { // old trees, far off, in the ground mist
        for (let i = 0; i < 15; i++) { const x = (i + R(0.1, 0.9)) * w / 15, s = R(210, 330); p(x, 150, a => QB.tree(c, a, 440, s, { leaf: '#54848a', trunk: '#3f5f6c' }, i + 3, i % 4 === 3 ? 'pine' : 'oak')); } veil(c, w, 250, 470, h, '#b4cdb8', 0.55); } },
      { par: 0.13, w: 1.8, blur: 0.35, paint(c, w, h, R, p) {
        HIGH.forEach(([x, q, hh], i) => p(x, q + 20, a => { Z.hedge(c, a + q / 2, 520, q, hh + 70, i + 30, { col: '#3f6f74', l: 4.4 }); const X0 = a + q * 0.5, Y0 = 450 - hh * 0.56; Quill.fill(c, oval(X0, Y0, 24, 21), 'rgba(16,34,42,0.75)'); Quill.fill(c, oval(X0, Y0 + 1, 20, 17), '#101f28'); for (let j = 0; j < 22; j++) { const u = j * TAU / 22; QB.leaf(c, X0 + Math.cos(u) * 22, Y0 + Math.sin(u) * 19, 9, u + 2.4, j % 3 ? '#4f8284' : '#6b9c94'); } const L = []; for (let j = 0; j < 7; j++) L.push([X0 - 17 + j * 4, Y0 + 13 + (j % 2) * 3, X0 - 5 + j * 4, Y0 + 15 - (j % 3) * 2]); lines(c, L, 1.4, '#9a8460', { a: 0, b: 0.2 }); })); veil(c, w, 380, 500, h, '#7fa8a4', 0.35); } },
      { par: 0.25, w: 2, paint(c, w, h, R, p) {
        for (const [x, s, z] of [[90, 400, 3], [700, 440, 5], [1330, 410, 8]]) p(x, 230, a => QB.tree(c, a, 470, s, { leaf: '#3f6f5c', trunk: '#4a5550' }, z, 'oak'));
        for (const [x, z] of [[400, 0], [1010, 1], [1660, 2]]) p(x, 120, a => (z === 0 ? Y.swan(c, a, 440, 180, '#406c5a', 11) : z === 1 ? Y.rabbit(c, a, 440, 190, '#406c5a', 5, { f: -1 }) : Y.cat(c, a, 440, 180, '#406c5a', 21)));
        rows(c, w, R, p, 456, 504, { x0: -30, w: [130, 250], h: [50, 84], gap: [-10, 60], col: '#3a6555', l: 4.6, rose: '#b8767c' });
        for (const x of [250, 880, 1500, 1850]) p(x, 80, a => { for (const [d, y, s, l] of [[-28, 484, 52, -0.1], [40, 486, 42, 0.14], [8, 490, 76, 0.04]]) X.shroom(c, a + d, y, s, s * 0.72, '#6f9c8c', { lean: l }); }); } },
    ],
    live(t, k, at) {
      if (k === 1) HIGH.forEach(([x, q, hh], i) => { const p = at(x + q * 0.5, 450 - hh * 0.56); if (!p.on) return; const s = Math.sin(t * 0.7 + x), n = s > 0.96 ? 1 : 0, v = Math.sin(t * 0.33 + i * 2) > 0.2 ? 1 : 0; blitSprite(owlArt(n, v), p.x, p.y + 15); });
      if (k === 2) { for (const x of [250, 880, 1500, 1850]) { const p = at(x + 8, 430); if (p.on) glow(p.x, p.y, 40, '#8fdcc4', 0.2 + 0.05 * Math.sin(t * 2 + x)); } midges(t, at, 26, 9, 200, 230); }
    },
  });
  const owlArt = (blink, v) => sp('mowl' + blink + v, 40, 44, 20, 36, c => { inside(c, oval(0, -15, 19, 17), () => Z.owl(c, 0, 5, 36, { col: '#8a7a66', turn: v ? 0.35 : -0.3, shut: blink })); }, 1.8);
  const cottage = Z.pen((c, x, y, s, i) => {
    const w = s * 0.94, h = s * 0.56, col = ['#8f8478', '#9a866c', '#7f8884'][i % 3], roof = ['#4a6474', '#8a5448', '#56705c'][i % 3], lw = clamp(s * 0.03, 0.7, 1.5); panel(c, x + s * 0.18, y - s * 1.16, s * 0.15, s * 0.5, '#8a6a5a', { w: lw }); Z.stones(c, x - w / 2, y - h, w, h, col, i + 3, { row: clamp(s * 0.12, 5, 10) }); inkOn(c, box(x - w / 2, y - h, w, h), lw);
    for (const d of [-0.26, 0.22]) Z.window(c, x + d * s, y - h * 0.26, s * 0.16, s * 0.24, { glass: '#f2c878', lit: 1, frame: lt(col, 0.2) }); panel(c, x - s * 0.08, y - h * 0.62, s * 0.17, h * 0.62, '#6b4c38', { w: lw * 0.8 }); CPEN.pitch(c, path([[x - s * 0.62, y - h * 0.9], [x - s * 0.36, y - s * 1.06], [x + s * 0.36, y - s * 1.06], [x + s * 0.62, y - h * 0.9]]), y - s * 1.06, y - h * 0.9, roof, i + 2, clamp(s * 0.1, 3.4, 8)); Z.dusk(c, x - w / 2, y - h, w * 0.4, h, 'left', 0.4);
  });
  Backdrop.scene('mwValley', {
    sky(c, w, h) { nightSky(c, w, h, ['#0b1732', '#25486a', '#648f9c', '#cbc6a0'], 13, 260); moon(c, ...MOON); },
    clouds: { n: 6, y: 250, w: 300, pal: { lite: '#e6e4d6', mid: '#8cabb0', dark: '#466a80' }, speed: 5, par: 0.03 },
    layers: [
      { par: 0.04, w: 1.4, blur: 0.7, paint(c, w, h, R, p) { B.range(c, w, h, { base: 392, amp: 120, n: 5, col: '#557886', lite: '#a9c4c4', dark: '#34526a', snow: '#e4ece6', seed: 6 }); veil(c, w, 320, 440, h, '#c4cdb4', 0.4); } },
      { par: 0.1, w: 1.7, blur: 0.35, paint(c, w, h, R, p) { // the lake with the moon in it, the school and the village on its shore
        c.fillStyle = lin(c, 0, 388, 0, 470, '#a3bfb4', '#5a8a98', '#33566c'); c.fillRect(0, 388, w, 160); const L = [], M = []; for (let i = 0; i < 190; i++) { const y = R(391, 462), q = R(8, 60) * (y - 370) / 70, x = R(0, w); (i % 3 ? L : M).push([x, y, x + q * 0.5, y + R(-1, 1), x + q, y]); } lines(c, L, 1, 'rgba(236,240,222,0.55)', { smooth: true, a: 0.5, b: 0.5 }); lines(c, M, 1.1, 'rgba(38,62,78,0.6)', { smooth: true, a: 0.5, b: 0.5 });
        const f = B.ridge(9, w, 432, 40, 4); p(1140, 300, a => castle(c, a, f(1140) + 14, 420, { wall: '#728690', roofs: ['#40606f', '#7a5450', '#4a6c66'], glass: '#f2c878', far: true, fog: '#5a868c', fogK: 0.3, lit: 0.8 }));
        for (let i = 0; i < 34; i++) { const x = R(0, w), s = R(15, 26); if (Math.abs(x - 1140) < 190) continue; p(x, 60, a => { if (i % 3 === 0) cottage(c, a, f(x) + 7, s * 1.35, i); else QB.tree(c, a, f(x) + 9, s * 2.4, { leaf: i % 2 ? '#476f66' : '#3f6a6a', trunk: '#3c4e50' }, i, i % 2 ? 'poplar' : 'oak'); }); } B.hill(c, w, h, f, { top: '#4a7a6c', bot: '#26504f', rim: '#a4cbb0', tex: 'grass' }); } },
      { par: 0.2, w: 2, paint(c, w, h, R, p) {
        const f = B.ridge(3, w, 474, 26, 5); for (let i = 0; i < 16; i++) { const x = (i + 0.5) * w / 16 + R(-20, 20); p(x, 110, a => { if (i % 5 === 2) cottage(c, a, f(x) + 8, 56, i); else if (i % 5 === 4) Y.lamp(c, a, f(x) + 6, 70); else QB.tree(c, a, f(x) + 9, R(80, 130), { leaf: '#3f6a56', trunk: '#3f4a44' }, i + 20, i % 2 ? 'oak' : 'poplar'); }); }
        for (let i = 0; i < 9; i++) { const x = R(0, w), q = R(70, 130); p(x, 90, a => Z.hedge(c, a, f(x) + 14, q, 38, i + 60, { col: '#43705a', l: 3.8, rose: '#c0868a' })); } B.hill(c, w, h, f, { top: '#3f6c58', bot: '#1f4442', rim: '#8fbf98', tex: 'grass' }); } },
    ],
    live(t, k, at) {
      if (k === 1) { const L = []; for (let i = 0; i < 16; i++) { const y = 396 + i * 4.4, q = 34 - i * 0.6 + Math.sin(t * 2.2 + i * 1.7) * 12, d = Math.sin(t * 1.3 + i) * 5; L.push([250 - q + d, y, 250 + q + d, y]); } bare(() => { ctx.lineCap = 'round'; L.forEach((q, i) => { ctx.strokeStyle = A('#fbecc8', 0.55 - i * 0.024); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[2], q[3]); ctx.stroke(); }); }); }
    },
  });
  const LOOK = [
    { day: 1.02, dayCol: '#dcecf0', sun: [250, 130], sunCol: '#fff0c8', rays: 0.1, haze: 0.05, hazeCol: '#5a8f96', shadowTint: '#0c2440', lightTint: '#f0fbec', bloom: 0.18, vignette: 0.34, sat: 1.12 },
    { day: 1.02, dayCol: '#dcece8', sun: [250, 130], sunCol: '#ffe9b8', rays: 0.12, haze: 0.05, hazeCol: '#7aa8a8', shadowTint: '#0c2844', lightTint: '#f6fbe6', bloom: 0.18, vignette: 0.32, sat: 1.1 },
    { day: 0.98, dayCol: '#dce8ec', sun: [250, 130], sunCol: '#fff2cc', rays: 0.08, haze: 0.05, hazeCol: '#8ab0b4', shadowTint: '#0e2846', lightTint: '#fff8e4', bloom: 0.18, vignette: 0.28, sat: 1.12 }];
  function backdrop(st) {
    const ph = st.ph; if (!ph.obs) return false; const x = st.cam.x + 480, a = clamp((x - ph.obs[6].sx + 260) / 420, 0, 1), b = clamp((x - ph.x0 - 60) / 420, 0, 1), s = b > 0.5 ? 2 : a > 0.5 ? 1 : 0;
    if (ph._look !== s) { ph._look = s; Lumen.look(LOOK[s]); }
    return WZA.back(b > 0 ? (b < 1 ? [['mwHedge', 1], ['mwValley', b]] : 'mwValley') : a > 0 ? (a < 1 ? [['mwGarden', 1], ['mwHedge', a]] : 'mwHedge') : 'mwGarden', st.cam.x, ph.fl ? (240 - ph.fl.y) * 0.16 : 0);
  }

  /* ---------- the ground ---------- */
  // what gardeners lose in a flower bed, and a mole's front door
  const lost = [
    c => { form(c, path([[-9, -7], [9, -7], [8, 7, 0, 7], [-8, 7, -9, -7]]), '#cfd3c6', { w: 1.3 }); line(c, [9, -5, 15, -4, 13, 2, 7, 3], 1.8, '#cfd3c6', { smooth: true, a: 0, b: 0 }); line(c, [-7, -4, 7, -4], 1, '#6a7f94', { a: 0.1, b: 0.1 }); },
    c => { const P = path([[-10, -2], [-16, -7, -15, -1], [-18, 5, -10, 3], [10, 3], [18, 6, 15, 0], [17, -6, 10, -2]]); form(c, P, '#cfc6aa', { w: 1.2, size: [3, 8] }); },
    c => { Quill.fill(c, oval(0, 0, 14, 13), '#1c1916'); form(c, path([[-8, -9], [8, -9], [9, 10], [-9, 10]]), '#7d5638', { w: 1.3 }); line(c, [-2.6, -8, -2.6, 9], 0.8, rgbaOf(INK, 0.6), { a: 0, b: 0 }); line(c, [3, -8, 3, 9], 0.8, rgbaOf(INK, 0.6), { a: 0, b: 0 }); Quill.fill(c, oval(0, -3, 3.4), '#f0c070'); inkOn(c, oval(0, -3, 3.4), 1); ball(c, 6, 3, 1.2, BRASS, { w: 0.4 }); },
    c => { rod(c, [-3, 0, 14, 1], 2.4, '#9aa0a0', 2); form(c, oval(-9, 0, 6.6, 4.4), '#9aa0a0', { w: 1.1, cross: false }); },
    c => { form(c, path([[-8, -10], [2, -10], [3, 0], [13, 3], [13, 8], [-9, 8]]), '#6b5138', { w: 1.3 }); line(c, [-9, 6, 13, 6], 1.1, INK, { a: 0, b: 0 }); lines(c, [[-2, -7, 2, -6], [-2, -4, 2, -3], [-1, -1, 4, 0]], 0.8, '#c9b48a', { a: 0, b: 0 }); }];
  const TW = 480, soilArt = k => sp('msoil' + k, TW + 2, 150, 1, 22, c => {
    const R = B.rng(k + 5), LG = k === 3 ? '#3f6650' : k === 1 ? '#557f58' : '#527c56'; c.fillStyle = lg(c, 0, 0, 0, 128, '#5f5546', '#40413c', '#22292c'); c.fillRect(-1, 0, TW + 2, 130); Quill.dabs(c, [-1, 6, TW + 2, 122], ['#6f624e', '#4d4a40', '#363a38', '#7d6e56'], 130, { size: [16, 54], a: 0.42, turn: 0.4, seed: k });
    for (let i = 0; i < 34; i++) { const x = R(12, TW - 12), y = R(24, 124), q = R(3, 9.5); form(c, oval(x, y, q, q * R(0.55, 0.8), R(-0.4, 0.4)), R.pick(['#7f8078', '#5e625e', '#94897a']), { w: 0.9, size: [2, 7], cross: false }); }
    const L = []; for (let i = 0; i < 13; i++) { const x = R(24, TW - 24), d = R(-26, 26); L.push([x, 6, x + d * 0.5, R(24, 40), x + d, R(48, 84), x + d * 1.5, R(84, 100)]); } lines(c, L, 2.6, '#2c241c', { smooth: true, a: 0, b: 0.8 }); lines(c, L, 1.3, '#8a7450', { smooth: true, a: 0, b: 0.8 });
    [70, 200, 330, 430].forEach((x, i) => { c.save(); c.translate(x, R(54, 78)); const z = (i + k * 2) % 5; c.rotate(z === 2 ? 0 : R(-0.6, 0.6)); lost[z](c); c.restore(); }); c.fillStyle = lg(c, 0, 40, 0, 130, 'rgba(14,20,30,0)', 'rgba(14,20,30,0.6)'); c.fillRect(-1, 40, TW + 2, 90);
    if (k === 1) { QThings.turf(c, -1, TW + 1, k + 2, 12, LG, dk(LG, 0.5)); for (let x = 0; x < TW; x += 60) X.slab(c, x + 29, 9, R(47, 56), 11, '#a4a89c', x + 3); QB.grass(c, 0, TW, () => 9, 6, [dk(LG, 0.3), LG, lt(LG, 0.3)], k + 3); }
    else { QThings.turf(c, -1, TW + 1, k + 2, 11, LG, dk(LG, 0.5)); QB.grass(c, 0, TW, () => 1.5, 10, [dk(LG, 0.34), LG, lt(LG, 0.3)], k + 3); for (let i = 0; i < 15; i++) { const x = R(8, TW - 8), h = R(5, 11), col = R.pick(k === 2 ? ['#dfd6c0', '#c9a888'] : k === 3 ? ['#9fb0a0', '#c2b490'] : ['#c78f94', '#dfd6c0', '#cdb072']); line(c, [x, 2, x + 1, -h], 1, '#4f6c44', { a: 0, b: 0 }); for (let j = 0; j < 5; j++) { const a = j * 1.257 + i; Quill.fill(c, oval(x + 1 + Math.cos(a) * 1.9, -h - 1 + Math.sin(a) * 1.7, 1.5, 1.2, a), j % 2 ? col : lt(col, 0.3)); } Quill.fill(c, oval(x + 1, -h - 1, 0.9), '#8a6a30'); } }
  }, 1.3);
  const partAt = (ph, x) => { for (let i = 0; i < 12; i++) if (x < ph.obs[i].x1) return ph.obs[i].part; return 4; };
  function ground(st, X0, X1) {
    const ph = st.ph; for (const r of ph.shSolids) { if (r.kind !== 'floor' || r.x1 < X0 || r.x0 > X1) continue; ctx.save(); ctx.beginPath(); ctx.rect(r.x0, F - 22, r.x1 - r.x0, 200); ctx.clip(); const a = Math.max(r.x0, X0); for (let i = Math.floor(a / TW); i * TW < Math.min(r.x1, X1); i++) blitSprite(soilArt([0, 1, 2, 3, 0][partAt(ph, i * TW + 240)]), i * TW, F); ctx.restore(); }
    for (const pl of ph.pools.concat(ph.bogs)) for (const [x, f] of [[pl.x0, -1], [pl.x1, 1]]) if (x > X0 - 40 && x < X1 + 40) put(rimArt(), x, F, 1, 0, f); // dressed stone at the water's edge
  }
  const rimArt = () => sp('mrim', 44, 134, 8, 16, c => { for (let i = 6; i >= 0; i--) { const w = i ? 19 - (i % 2) * 4 : 27; X.slab(c, w / 2, i * 18 + 14, w, i ? 18 : 17, i ? '#6f7a76' : '#a8aca0', i + 3); } Z.dusk(c, 0, 20, 20, 104, 'down', 0.45); Z.leaf(c, [[5, 17, 6, 0], [13, 19, 5, 2]], '#54784c', { l: 4 }); }, 1.6);
  // moonflowers: shut until someone has walked by
  const bloomArt = (k, v) => sp('mbloom' + k + v, 52, 66, 26, 58, c => Y.bloom(c, ['#e8dcc0', '#cf9a9c', '#a8bfcc'][v], k), 1.7);
  function blooms(st, X0, X1, t) {
    const ph = st.ph, S = ph.shSolids, wake = ph.fl && ph.fl.mode === 'fin' ? 1 : 0; ph._far = Math.max(ph._far || 0, ph.fl ? ph.fl.x + 60 : Math.max(...G.players.map(p => p.x + st.cam.x)) + 30);
    for (let i = Math.floor(X0 / 46); i * 46 < X1 + 40; i++) {
      const h = hash(i, 21), x = i * 46 + h % 30; if (h % 5 > 2 && !wake) continue; let y = F + 2; if (ph.pools.some(q => x > q.x0 - 26 && x < q.x1 + 26) || ph.bogs.some(q => x > q.x0 - 16 && x < q.x1 + 16)) continue;
      const on = S.find(r => (r.kind === 'bank' || r.kind === 'block') && x > r.x0 + 8 && x < r.x1 - 8); if (on) y = on.y0 + 2; else if (S.some(r => ['hedge', 'belfry', 'ledge', 'thorns'].includes(r.kind) && x > r.x0 - 14 && x < r.x1 + 14)) continue;
      const k = clamp((ph._far - x) / 70, 0, 1), s = (0.62 + (h >>> 5) % 40 / 100) * (1 + wake * 0.25), v = (h >>> 9) % 3; if (k > 0.1) glow(x, y - 34 * s, 19 * s * k, ['#ffe9b0', '#ffc0c4', '#bfe0ec'][v], 0.2 * k); put(bloomArt(k > 0.4 ? 1 : 0, v), x, y, s * (k > 0.4 && k < 1 ? 0.8 + 0.35 * Math.sin(k * 3) : 1), Math.sin(t * 1.4 + i) * 0.05, h & 64 ? 1 : -1);
    }
  }

  /* ---------- the garden wall the CASTER walks on: an arcade, each part of the garden with its own ---------- */
  const BAY = 240, H1 = F - K.walk;
  const bayArt = k => sp('mbay' + k, BAY + 44, 296, 22, 22, c => {
    const st = STONE[k], R = B.rng(k + 11), arch = path([[10, H1 + 2], [10, 62], [16, 32, 60, 29], [BAY / 2, 27], [BAY - 60, 29], [BAY - 16, 32, BAY - 10, 62], [BAY - 10, H1 + 2]], true);
    if (k < 3) { // stone: a slim pillar at each end of the bay, a flat arch between them
      for (const x of [0, BAY]) Z.pillar(c, x, 30, H1 + 2, 19, dk(st, 0.12), k + 3); const Q = Quill.cut(c, box(-1, 12, BAY + 2, 56)); Z.stones(Q, -1, 12, BAY + 2, 56, dk(st, 0.1), k + 6, { row: 13, moss: 0.3 }); Z.dusk(Q, -1, 12, BAY + 2, 30, 'up', 0.5); Q.globalCompositeOperation = 'destination-out'; Quill.fill(Q, path([[10, 90], [10, 62], [16, 32, 60, 29], [BAY / 2, 27], [BAY - 60, 29], [BAY - 16, 32, BAY - 10, 62], [BAY - 10, 90]]), '#000'); Quill.fill(Q, box(-3, 48, 13, 30), '#000'); Quill.fill(Q, box(BAY - 10, 48, 14, 30), '#000'); Q.globalCompositeOperation = 'source-over'; Quill.glue(Q);
      inkOn(c, path([[10, 50], [18, 32, 60, 29], [BAY / 2, 27], [BAY - 60, 29], [BAY - 18, 32, BAY - 10, 50]], true), 1.7); const V = []; for (let i = 1; i < 12; i++) { const x = 10 + i * (BAY - 20) / 12, u = Math.abs(i - 6) / 6, y = 27 + u * u * u * 16; V.push([x, y, x + (i - 6) * 0.7, y - 9]); } lines(c, V, 1, rgbaOf(INK, 0.7), { a: 0, b: 0.2 }); void arch;
    }
    if (k === 0) { // climbing roses
      CPEN.ivy(c, 3, H1, H1 - 40, 26, 4, ['#35513c', '#4a6d48', '#5f8452', '#86a468']); CPEN.ivy(c, BAY - 2, H1, H1 - 40, 26, 9, ['#35513c', '#4a6d48', '#5f8452', '#86a468']); const L = []; for (let i = 0; i < 26; i++) { const u = i / 25, d = Math.pow(Math.abs(u - 0.5) * 2, 3); L.push([u * BAY, 30 + d * 20 + R(-5, 6), R(6, 10), R(-2, 4)]); } Z.leaf(c, L, '#54784e', { l: 5, seed: 6 });
      for (let i = 0; i < 13; i++) { const u = R(0, 1); Y.rose(c, u * BAY, 32 + Math.pow(Math.abs(u - 0.5) * 2, 3) * 22 + R(-5, 7), R(4.4, 6.6), R.pick(['#b8646a', '#d8b0a4', '#a84c50']), i); } for (let i = 0; i < 8; i++) Y.rose(c, (i % 2 ? BAY : 0) + R(-8, 8), R(70, 210), R(4, 5.6), R.pick(['#b8646a', '#d8b0a4']), i + 20);
    } else if (k === 1) { // the aqueduct: water out of a carved shell
      const x = BAY / 2, S = path([[x - 5, 42], [x - 20, 38, x - 19, 25], [x - 17, 14, x, 13], [x + 17, 14, x + 19, 25], [x + 20, 38, x + 5, 42]]); form(c, S, '#b4b4a4', { w: 1.6, size: [4, 11] }); const L = []; for (let i = -3; i <= 3; i++) L.push([x + i * 1.2, 41, x + i * 3.6, 30, x + i * 5.4, 17 + Math.abs(i)]); lines(c, L, 1.1, rgbaOf(INK, 0.65), { smooth: true, a: 0, b: 0.3 }); form(c, path([[x - 6, 38], [x + 6, 38], [x + 5, 46], [x - 5, 46]]), '#8a8f84', { w: 1.3 }); Quill.fill(c, oval(x, 44.6, 3.6, 1.8), '#1c2a30');
      CPEN.ivy(c, 2, H1 - 6, 100, 22, 7, ['#35513c', '#4a6d48', '#5f8452', '#86a468']); Z.leaf(c, [[-6, 50, 7, 0], [4, 58, 6, 2], [BAY - 3, 54, 8, 1], [BAY + 5, 66, 6, 3], [BAY - 4, 74, 6, 0]], '#54784e', { l: 4.6, hang: 0.6 });
    } else if (k === 2) { // white marble: the moon through its month, cut in the stone
      for (let i = 0; i < 5; i++) { const x = BAY / 2 + (i - 2) * 40, y = 21.5, r = 6.4, M = oval(x, y, r); form(c, M, '#d8d4c2', { w: 1.1, cross: false }); if (i !== 2) inside(c, M, () => { Quill.fill(c, oval(x + (i - 2) * -3.4, y, r), 'rgba(50,54,62,0.62)'); }); inkOn(c, M, 1.1); }
    } else if (k === 3) { // hedge arches, dark and old
      const P = [[-14, H1 + 2], [-14, 12], [BAY + 14, 12], [BAY + 14, H1 + 2], [BAY - 10, H1 + 2], [BAY - 10, 86], [BAY - 34, 50], [BAY / 2, 34], [34, 50], [10, 86], [10, H1 + 2]]; Y.clipped(c, P, '#3c6148', { box: true, seed: 5, q: 11, l: 5, rose: 9, roses: ['#a86a64', '#c9b490'] });
    }
    // the walk itself
    Z.stones(c, 0, 0, BAY, 17, lt(st, 0.14), k + 9, { row: 17 }); Z.dusk(c, 0, 9, BAY, 8, 'down', 0.4); c.fillStyle = 'rgba(255,248,226,0.5)'; c.fillRect(0, 0.6, BAY, 1.6); line(c, [-1, 0, BAY + 1, 0], 1.7, INK, { a: 0, b: 0 }); line(c, [-1, 17, BAY + 1, 17], 2, INK, { a: 0, b: 0 }); const T2 = []; for (let i = 0; i < 6; i++) T2.push([R(6, BAY - 6), R(17, 22), R(4, 7), R(-2, 2)]); Z.leaf(c, T2, '#557a4c', { l: 4, hang: 0.5, seed: k + 2 });
  }, 1.4);
  const lampArt = on => sp('mlamp' + on, 60, 82, 30, 74, c => Z.lampPost(c, 0, 0, 62, on), 1.8);
  const trickle = i => sp('mtrick' + i, 20, 60, 10, 4, c => { const R = B.rng(i + 3), L = []; for (let j = 0; j < 5; j++) { const x = R(-3, 3), y = R(0, 14); L.push([x * 0.5, y, x, y + R(18, 34), x * 1.3, y + R(36, 46)]); } lines(c, L, 2.6, 'rgba(160,198,204,0.75)', { smooth: true, a: 0.1, b: 0.6 }); lines(c, L, 1.1, 'rgba(246,250,240,0.9)', { smooth: true, a: 0.2, b: 0.6 }); }, 1.8);
  function arcade(st, X0, X1, t) {
    const ph = st.ph, end = ph.wallEnd; ctx.save(); ctx.beginPath(); ctx.rect(X0, 0, Math.min(X1, end) - X0, 540); ctx.clip();
    for (let i = Math.floor(X0 / BAY) - 1; i * BAY < Math.min(X1, end) + 20; i++) { if (i < -1) continue; const x = i * BAY, k = Math.min(3, partAt(ph, x + 120)); blitSprite(bayArt(k), x, K.walk); if (k === 1) for (let j = 0; j < 4; j++) { const u = (t * 1.5 + j / 4) % 1; ctx.globalAlpha = Math.min(1, (1 - u) * 2.4) * Math.min(1, u * 6 + 0.4); put(trickle(j), x + BAY / 2, K.walk + 44 + u * u * 74, 0.7 + u * 0.7); ctx.globalAlpha = 1; } }
    ctx.restore(); if (end > X0 - 60 && end < X1 + 60) blitSprite(turretArt(), end, K.walk);
  }
  const turretArt = () => sp('mturret', 124, 330, 72, 60, c => { Z.stones(c, -46, 0, 58, H1 + 2, '#8a938c', 4, { row: 19, moss: 0.6 }); Z.round(c, -46, 0, 58, H1 + 2, 1); inkOn(c, box(-46, 0, 58, H1 + 9), 2); for (const y of [96, 180]) Z.window(c, -17, y + 22, 18, 38, { glass: '#f2c878', lit: 1, frame: '#a4a898' }); CPEN.ivy(c, -40, H1, 200, 40, 5, ['#35513c', '#4a6d48', '#5f8452', '#86a468']); X.slab(c, -17, 17, 80, 20, '#a4a898', 3); X.slab(c, 12, -3, 17, 17, '#9aa092', 5); }, 1.4);
  function wallLamps(st, X0, X1, t) { const ph = st.ph, cx = G.players[ph.cast].x + st.cam.x; ph._lamp = Math.max(ph._lamp || 0, ph.fl ? 1e9 : cx + 14); for (let x = 60; x < ph.wallEnd - 40; x += 240) if (x > X0 - 80 && x < X1 + 80) { const on = x < ph._lamp; if (on) { glow(x, K.walk - 53, 34, '#ffc86a', 0.26); Lumen.lamp(x, K.walk - 50, 160, '#ffb85a', 0.42); } blitSprite(lampArt(on ? 1 : 0), x, K.walk + 1); } }

  /* ---------- the obstacles ---------- */
  const hedgeArt = v => sp('mhedge' + v, 140, 236, 70, 220, c => {
    if (v % 2) Y.rabbit(c, 0, -124, 64, '#5a8458', 8 + v, { f: -1, l: 4 }); else Y.swan(c, -4, -124, 68, '#5a8458', 5 + v, { l: 4 }); Y.clipped(c, [[-25, 3], [-25, -126], [-20, -134], [20, -134], [25, -126], [25, 3]], HEDGE, { box: true, seed: 4 + v, q: 9, l: 5, rose: 5 }); QB.grass(c, -30, 30, () => 3, 8, ['#3a5a40', '#55794e', '#7d9a62'], v + 3);
  }, 1.7);
  const ivyCols = ['#35513c', '#4a6d48', '#5f8452', '#86a468'];
  // a wall with a round-headed hole in it; a bat is cut in the stone over the hole, with a lamp beside it
  function holedWall(o, h, t, X0, X1) {
    if (h.x1 < X0 - 60 || h.x0 > X1 + 60) return; const w = h.x1 - h.x0, topH = Math.round(h.y0 - K.under), low = Math.round(F - h.y1);
    blitSprite(sp('mwt' + w + '_' + topH, w + 60, topH + 30, 34, 8, c => { const R = B.rng(w + topH), L = []; Z.stones(c, 0, 0, w, topH, '#98a098', 5, { row: 18, moss: 0.4 }); Z.round(c, 0, 0, w, topH, 0.8); lines(c, [[0, -2, 0, topH], [w, -2, w, topH]], 2, INK, { a: 0, b: 0 }); for (let i = 0; i < 9; i++) { const u = R(0, 1); L.push([R(-4, w * 0.8), 4 + u * u * topH * 0.42, R(6, 9), R(-2, 3)]); } if (topH > 50) Z.leaf(c, L, '#557a50', { l: 5, hang: 0.6, seed: 4 }); X.slab(c, w / 2, topH + 1, w + 13, 13, '#b0b2a4', 4); if (topH > 46) { panel(c, w / 2 - 15, topH - 36, 30, 20, '#a8aa9c', { w: 1.3 }); Quill.fill(c, bat(w / 2, topH - 27, 12), '#33363a'); line(c, [w / 2 - 12, topH - 18.4, w / 2 + 12, topH - 18.4], 0.9, 'rgba(255,248,226,0.6)', { a: 0.2, b: 0.2 }); } iron(c, [0, topH - 34, -16, topH - 38, -18, topH - 30], 2, 4, '#454a50'); }, 1.6), h.x0, K.under);
    blitSprite(sp('mwl' + w + '_' + low, w + 40, low + 30, 20, 12, c => { Z.stones(c, 0, 0, w, low, '#8d958d', 9, { row: 18, moss: 0.7 }); Z.round(c, 0, 0, w, low, 0.8); Z.dusk(c, 0, low * 0.5, w, low * 0.5, 'down', 0.35); lines(c, [[0, 0, 0, low + 3], [w, 0, w, low + 3]], 2, INK, { a: 0, b: 0 }); X.slab(c, w / 2, 9, w + 13, 11, '#b4b6a8', 6); QB.grass(c, -5, w + 5, () => low + 2, 8, ['#3a5a40', '#55794e', '#7d9a62'], 3); }, 1.6), h.x0, h.y1);
    if (!o.done) glow(h.x0 - 18, h.y0 - 14, 24, '#ffc86a', 0.3); put(hangLamp(o.done ? 0 : 1), h.x0 - 18, h.y0 - 30, 1, Math.sin(t * 1.6 + h.x) * 0.06);
  }
  const bat = (x, y, r) => path([[x, y - r * 0.28], [x - r * 0.2, y - r * 0.5], [x - r * 0.26, y - r * 0.1], [x - r * 0.7, y - r * 0.5, x - r, y - r * 0.1], [x - r * 0.72, y - r * 0.02, x - r * 0.62, y + r * 0.3], [x - r * 0.38, y + r * 0.1, x, y + r * 0.56], [x + r * 0.38, y + r * 0.1, x + r * 0.62, y + r * 0.3], [x + r * 0.72, y - r * 0.02, x + r, y - r * 0.1], [x + r * 0.7, y - r * 0.5, x + r * 0.26, y - r * 0.1], [x + r * 0.2, y - r * 0.5]]);
  const hangLamp = on => sp('mhang' + on, 40, 44, 20, 6, c => Z.lamp(c, 0, 0, 24, '#f0c070', on), 1.9);
  // a block of old masonry with a lawn on top; the high ones have niches with masters of the school in them
  const slabArt = (w, h, k) => sp('mslab' + k + w + '_' + h, w + 40, h + 50, 20, 32, c => {
    const st = STONE[k]; Z.stones(c, 0, 0, w, h + 2, st, w, { row: 20, moss: 0.6 }); Z.round(c, 0, 0, w, h, 0.5); Z.dusk(c, 0, h * 0.5, w, h * 0.5 + 2, 'down', 0.42);
    if (w > 120 && h > 60) { const n = Math.floor(w / 74); for (let i = 0; i < n; i++) { const x = (i + 0.5) * w / n, N = path([[x - 17, h - 18], [x - 17, h - 54], [x - 17, h - 74, x, h - 74], [x + 17, h - 74, x + 17, h - 54], [x + 17, h - 18]]); Quill.fill(c, N, '#262c30'); if (i % 2 === 0) inside(c, N, () => X.bust(c, x, h - 18, 50, '#8d948c', i)); else { panel(c, x - 8, h - 30, 16, 12, '#a0644a', { w: 1.2 }); Z.leaf(c, [[x - 5, h - 36, 7, 0], [x + 5, h - 37, 7, 2], [x, h - 44, 7, 3]], '#587c4e', { l: 4 }); Y.rose(c, x, h - 45, 4.6, '#b8646a', i); Y.rose(c, x + 6, h - 37, 4, '#d8b0a4', i + 3); } inkOn(c, N, 1.7); X.slab(c, x, h - 14, 42, 7, lt(st, 0.12), i + 2); } }
    lines(c, [[0, 0, 0, h + 3], [w, 0, w, h + 3]], 2, INK, { a: 0, b: 0 }); if (k < 2) { c.save(); c.translate(0, 1); QThings.turf(c, -4, w + 4, w + k, 11, '#527c56', '#2f4a34'); c.restore(); QB.grass(c, -4, w + 4, () => 2, 10, ['#3a5a40', '#55794e', '#7d9a62'], k + 8); } else X.slab(c, w / 2, 9, w + 11, 12, '#bcbdb0', w);
  }, 1.5);
  // an old master who fell in, long ago
  const sunkArt = () => sp('msunk', 110, 120, 50, 80, c => { c.rotate(-0.34); X.bust(c, 0, 30, 92, '#6f8c88', 0); c.fillStyle = 'rgba(40,96,104,0.3)'; Z.leaf(c, [[-14, -30, 6, 0], [-18, -10, 6, 1], [8, 8, 7, 2], [-6, 14, 6, 1]], '#4a7a62', { l: 4 }); }, 1.6);
  const weirArt = () => sp('mweir', 80, 120, 24, 20, c => { Z.stones(c, 0, 0, 32, 76, '#8f978f', 3, { row: 15, moss: 0.9 }); Z.round(c, 0, 0, 32, 76, 0.7); c.fillStyle = lg(c, 0, 26, 0, 76, 'rgba(30,72,86,0)', 'rgba(30,72,86,0.66)'); c.fillRect(0, 26, 32, 50); inkOn(c, box(0, 0, 32, 80), 2); X.slab(c, 16, 6, 42, 12, '#b0b4a6', 5); Z.leaf(c, [[2, 10, 6, 0], [28, 12, 7, 1], [22, 18, 5, 2]], '#557a50', { l: 4, hang: 0.7 }); }, 1.6);

  /* ---------- water ---------- */
  const WA = { deep: '#3a6472', mid: '#7fa9ae', lite: '#cfe0da', foam: '#f4f3e6', line: '#294650' };
  const poolArt = w => sp('mpool' + w, w, 118, 0, 0, c => {
    c.fillStyle = lg(c, 0, 0, 0, 112, '#6fa3a6', '#3f7484', '#254c60', '#16303f'); c.fillRect(0, 0, w, 118); Quill.dabs(c, [0, 4, w, 100], ['#7fb0ae', '#335f70', '#4f8590'], Math.round(w / 3), { size: [24, 80], a: 0.3, turn: 0.12, seed: 4 }); const R = B.rng(w);
    for (let i = 0; i < 5; i++) { const x = R(0, w); Quill.fill(c, path([[x, 0], [x + R(16, 40), 0], [x - R(10, 40), 112], [x - R(50, 80), 112]]), lg(c, 0, 0, 0, 112, 'rgba(236,246,222,0.2)', 'rgba(236,246,222,0)')); }
    for (let i = 0; i < w / 30; i++) { const x = R(8, w - 8), l = R(24, 58), D = R.pick(['#3f6f56', '#54845e', '#345e52']); for (let j = 0; j < 3; j++) { const d = R(-9, 9), q = [x + j * 4, 114, x + j * 4 + d * 0.2, 114 - l * 0.5, x + j * 4 + d, 114 - l * R(0.7, 1)]; line(c, q, 4.4, '#1c343a', { smooth: true, a: 0, b: 0.7 }); line(c, q, 2.8, D, { smooth: true, a: 0, b: 0.7 }); } }
    for (let i = 0; i < w / 8; i++) { const q = R(4, 11); form(c, oval(R(0, w), 109 + R(-3, 6), q, q * 0.62), R.pick(['#5d726f', '#7d8a80', '#4a5e60', '#93917c']), { w: 1, size: [3, 8], cross: false }); } for (let i = 0; i < w / 60; i++) { const x = R(14, w - 14); form(c, oval(x, 103, 4, 2.6, 0.3), '#c9a040', { w: 0.8, cross: false }); }
    const L = []; for (let i = 0; i < w / 9; i++) { const x = R(0, w), y = R(8, 60), l = R(12, 50); L.push([x, y, x + l * 0.5, y + R(-2, 2), x + l, y]); } lines(c, L, 1, 'rgba(214,234,224,0.4)', { smooth: true, a: 0.5, b: 0.5 });
  }, 1.3);
  const padArt = v => sp('mlily' + v, 64, 44, 32, 28, c => Y.lily(c, v), 1.8), KOI = [{ skin: '#c8743c', back: '#a04c2c', belly: '#ecdcb8' }, { skin: '#dcd4bc', back: '#c05a3a', belly: '#f4ecd4' }, { skin: '#c9a040', back: '#8f6a2c', belly: '#ecdcb0' }];
  const koiArt = i => sp('mkoi' + i, 90, 60, 52, 32, c => { c.save(); c.translate(-15, 0); Y.TAIL(c, KOI[i]); c.restore(); Y.FISH(c, KOI[i]); }, 1.3);
  const surf = (x, t) => F + 3 + Math.sin(x * 0.05 + t * 2.2) * 1.6 + Math.sin(x * 0.11 - t * 3.1) * 1;
  function pool(ph, pl, t) {
    const w = Math.round(pl.x1 - pl.x0), o = ph.obs.find(q => q.pool === pl); ctx.save(); ctx.beginPath(); ctx.moveTo(pl.x0, 545); for (let x = pl.x0; x <= pl.x1; x += 8) ctx.lineTo(x, surf(x, t)); ctx.lineTo(pl.x1, 545); ctx.closePath(); ctx.clip(); blitSprite(poolArt(w), pl.x0, F);
    ctx.globalAlpha = 0.72; for (let i = 0; i < 3; i++) { const u = ((t * (0.05 + i * 0.014) + i * 0.37) % 1), x = pl.x0 + 20 + (w - 40) * (i % 2 ? 1 - u : u), y = F + 74 + i * 9 + Math.sin(t + i * 2) * 5; if (!o || !o.pike) put(koiArt(i), x, y, 0.42, Math.sin(t * 5 + i) * 0.06, i % 2 ? -1 : 1); } ctx.globalAlpha = 1;
    bare(() => { for (let i = 0; i < 7; i++) { const u = (t * 0.35 + i / 7) % 1, x = pl.x0 + ((hash(i, w) % w)); ctx.strokeStyle = 'rgba(236,248,240,0.55)'; ctx.lineWidth = 1.1; disc(ctx, x + Math.sin(t * 2 + i) * 3, F + 104 - u * 92, 1.6 + (i % 3)); ctx.stroke(); } });
    if (o && o.kind === 'moat') blitSprite(sunkArt(), o.sx + 217, F + 76); ctx.restore();
    if (o && o.kind === 'moat') blitSprite(weirArt(), o.sx + 320, F - 26);
  }
  // what lies over the water: a sheen, the bright line of the surface, lily pads
  function waterTop(ph, pl, t) {
    bare(() => { ctx.fillStyle = 'rgba(96,150,156,0.16)'; ctx.fillRect(pl.x0, F + 4, pl.x1 - pl.x0, 110); ctx.lineCap = 'round'; for (const [d, w, col] of [[1.4, 4.4, 'rgba(34,62,74,0.7)'], [0, 2.4, 'rgba(244,246,232,0.92)'], [6, 1.2, 'rgba(206,230,224,0.4)']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let x = pl.x0; x <= pl.x1; x += 8) ctx.lineTo(x, surf(x, t) + d); ctx.stroke(); } }); Lumen.warp(pl.x0, F + 6, pl.x1 - pl.x0, 104, 0.6, 'water');
    for (let i = 0; i < 4; i++) { const x = pl.x0 + 30 + (hash(i, Math.round(pl.x0)) % Math.max(20, pl.x1 - pl.x0 - 60)); if (ph.jets.some(j => x > j.x0 - 24 && x < j.x1 + 24) || i > (pl.x1 - pl.x0) / 90) continue; put(padArt(i % 2), x, surf(x, t) - 1, 0.86, Math.sin(t * 1.7 + i) * 0.05, i % 3 ? 1 : -1); }
  }
  // the great jet of the fountain: a fall that falls upwards, a mushroom of foam on top, and what comes down again
  function jet(j, t, front) {
    const x = (j.x0 + j.x1) / 2, w = (j.x1 - j.x0), y0 = j.y0, y1 = F + 6; if (!front) { bare(() => { ctx.save(); ctx.globalAlpha = 0.86; const cx = G.mst.cam.x; ctx.translate(cx, y0 + y1); ctx.scale(1, -1); QWater.fall(x - cx, y0, y1 + 4, w * 0.9, t * 1.2, WA, { splash: false }); ctx.restore(); }); return; }
    bare(() => { for (let i = 0; i < 12; i++) { const u = (t * 1.1 + i / 12) % 1, d = ((i * 7) % 12 / 5.5 - 1), a = x + d * (w * 0.4 + u * 36), b = y0 - 6 - Math.sin(u * 2.7) * 24 * (1 - Math.abs(d) * 0.4) + u * u * 82; QWater.foam(a, b, 11 - u * 7, i, WA, Math.min(1, (1 - u) * 2.2), Math.sin(i + t) * 0.4); } for (let i = 0; i < 8; i++) { QWater.foam(x + (i / 7 - 0.5) * w * 1.24, y0 - 5 - Math.sin(i / 7 * Math.PI) * 12 + Math.sin(t * 9 + i * 2) * 2.4, 12 + Math.sin(t * 7 + i) * 1.6, i, WA); QWater.foam(x + (i / 7 - 0.5) * w * 1.36, y1 - 1 + Math.sin(t * 8 + i * 3) * 2, 9 + Math.sin(t * 9 + i * 1.3) * 1.6, i + 2, WA); } });
  }
  const pikeArt = m => sp('mpike' + m, 140, 64, 70, 32, c => Y.pike(c, m), 1.9);
  function pike(k, t, now) { const nap = k.mode === 'nap', bite = now - (k.bite || -9) < 0.35; put(pikeArt(!nap && (bite || Math.sin(t * 9) > 0.1) ? 1 : 0), k.x, k.y + Math.sin(t * (nap ? 1.4 : 7)) * 2, bite ? 1.2 : 0.92, nap ? 0.1 : Math.sin(t * 11) * 0.06, k.face); if (nap) for (let i = 0; i < 2; i++) { const u = (t * 0.4 + i / 2) % 1; ctx.globalAlpha = 1 - u; text('z', k.x + 34 + u * 12, k.y - 16 - u * 32, 11 + u * 6, '#f4f3e6', 'center', 'body'); ctx.globalAlpha = 1; } }
  // the bog: thick and brown, alive with bubbles; three of its own toads watch from the mud
  const bogArt = w => sp('mbog' + w, w, 126, 0, 10, c => { const R = B.rng(6), P = path([[0, 116], [0, 6], ...Array.from({ length: Math.ceil(w / 24) + 1 }, (_, i) => [Math.min(w, i * 24), 5 + Math.sin(i * 1.7) * 1.6]), [w, 116]]); Quill.fill(c, P, lg(c, 0, 0, 0, 112, '#83794a', '#5c5232', '#38301f', '#211e18')); inside(c, P, () => { Quill.dabs(c, [0, 4, w, 100], ['#8f8652', '#4a4428', '#6f6a3e', '#33301f'], Math.round(w / 2.4), { size: [26, 90], a: 0.4, turn: 0.1, seed: 3 }); const L = [], D = []; for (let i = 0; i < w / 7; i++) { const x = R(0, w), y = R(12, 96), l = R(14, 60); (i % 2 ? L : D).push([x, y, x + l * 0.5, y + R(-2.4, 2.4), x + l, y]); } lines(c, L, 1.3, 'rgba(196,186,120,0.45)', { smooth: true, a: 0.5, b: 0.5 }); lines(c, D, 1.4, 'rgba(28,24,16,0.6)', { smooth: true, a: 0.5, b: 0.5 }); }); line(c, Array.from({ length: Math.ceil(w / 24) + 1 }, (_, i) => [Math.min(w, i * 24), 5 + Math.sin(i * 1.7) * 1.6]).flat(), 2.4, INK, { smooth: true, a: 0, b: 0 }); line(c, Array.from({ length: Math.ceil(w / 24) + 1 }, (_, i) => [Math.min(w, i * 24), 7 + Math.sin(i * 1.7) * 1.6]).flat(), 1.3, 'rgba(214,204,140,0.8)', { smooth: true, a: 0.1, b: 0.1 }); }, 1.3);
  const reedArt = () => sp('mreed', 90, 110, 45, 100, c => { const R = B.rng(5), L = []; for (let i = 0; i < 17; i++) { const x = R(-28, 28), h = R(34, 76); L.push([x, 4, x + R(-3, 3), -h * 0.5, x + R(-14, 14), -h]); } lines(c, L, 4, INK, { smooth: true, a: 0, b: 0.85 }); lines(c, L, 2.5, i => ['#5f7a48', '#7f8f54', '#4a6648'][i % 3], { smooth: true, a: 0, b: 0.85, each: true }); for (const [x, h] of [[-14, 70], [3, 84], [18, 62]]) { rod(c, [x * 0.7, 4, x, -h], 1.6, '#7a7a48', 3); form(c, oval(x, -h + 5, 3.2, 9), '#6b4630', { w: 1.1, size: [2, 5] }); line(c, [x, -h - 4, x, -h - 11], 1.2, INK, { a: 0, b: 0.5 }); } }, 1.6);
  const bubble = m => sp('mbub' + m, 30, 24, 15, 16, c => { if (m) { lines(c, [[-9, 0, -11, -4], [-4, -2, -5, -8], [4, -2, 5, -8], [9, 0, 11, -4]], 1.6, '#c9bd7c', { a: 0, b: 0.5 }); line(c, [-10, 1, 0, 3, 10, 1], 1.4, '#c9bd7c', { smooth: true, a: 0.3, b: 0.3 }); return; } form(c, path([[-9, 0], [-9, -11, 0, -11], [9, -11, 9, 0]]), '#8f8650', { w: 1.3, size: [2, 6], cross: false }); Quill.fill(c, oval(3, -7, 2.4, 1.5, 0.5), 'rgba(250,244,206,0.85)'); }, 2);
  const toadArt = () => sp('mtoad', 60, 50, 30, 38, c => { const Q = Quill.cut(c, box(-29, -36, 58, 40)); X.toad(Q, 0, 11, 42, '#6f7a48', 1); Quill.glue(Q); line(c, [-22, 3, -8, 5, 8, 5, 22, 3], 1.6, 'rgba(214,204,140,0.8)', { smooth: true, a: 0.3, b: 0.3 }); }, 1.8);
  function bog(o, t) {
    const { x0, x1 } = o.bog, w = Math.round(x1 - x0); blitSprite(bogArt(w), x0, F); for (const x of [x0 + 8, x1 - 8]) put(reedArt(), x, F + 6, 1, Math.sin(t * 1.1 + x) * 0.03, x > x0 + 20 ? -1 : 1);
    for (let i = 0; i < 9; i++) { const u = (t * (0.4 + (i % 3) * 0.12) + i * 0.29) % 1, x = x0 + 34 + hash(i, 31) % (w - 68), r = (0.4 + (i % 5) * 0.14) * Math.min(1, u * 1.6); if (o.stools.some(s => Math.abs(s.mid - x) < 24)) continue; if (u < 0.86) put(bubble(0), x, F + 6, r); else { ctx.globalAlpha = (1 - u) * 7; put(bubble(1), x, F + 6, r + (u - 0.86) * 3); ctx.globalAlpha = 1; } }
    for (const s of o.stools) { const q = s.bob < 0.6 ? Math.exp(-s.bob * 6) * Math.cos(s.bob * 26) : 0, y = s.y0 + 5 * Math.max(-0.4, q), x = s.mid; ctx.save(); ctx.translate(x, y); ctx.scale(1 + q * 0.09, 1 - q * 0.12); blitSprite(stoolArt(Math.round(s.x1 - s.x0), Math.round(F + 14 - s.y0)), 0, 0); ctx.restore(); }
    for (const [x, s] of [[o.sx + 264, 1], [o.sx + 434, -1], [o.sx + 604, -1]]) put(toadArt(), x, F + 7 - Math.max(0, Math.sin(t * 1.1 + x)) * 4, 1, 0, s);
  }
  // a toadstool broad and flat enough to land on
  const stoolArt = (w, h) => sp('mstool' + w + '_' + h, w + 44, h + 56, w / 2 + 22, 36, c => {
    const r = w / 2 + 6, S = path([[-13, 8], [-9, h * 0.6, -18, h], [18, h], [9, h * 0.6, 13, 8]]); form(c, S, '#cfc3a2', { w: 1.8, size: [5, 16], ang: 1.5 }); const L = []; for (let i = -4; i <= 4; i++) L.push([i * 2.6, 14, i * 2, h * 0.55, i * 3.4, h - 3]); inside(c, S, () => lines(c, L, 0.8, rgbaOf(INK, 0.45), { smooth: true, a: 0.1, b: 0.4 })); form(c, path([[-14, 16], [-20, 24, -17, 29], [-8, 25, 0, 28], [8, 25, 17, 29], [20, 24, 14, 16]]), '#ddd2b2', { w: 1.3, size: [3, 9] }); Z.dusk(c, -20, h - 26, 40, 26, 'down', 0.5);
    const U = path([[-r, 9], [0, 22, r, 9], [0, 12, -r, 9]]); Quill.fill(c, path([[-r, 8], [0, 25, r, 8]]), '#a98f74'); const g = []; for (let i = -9; i <= 9; i++) g.push([i * 1.2, 15, i * r * 0.105, 11 + (1 - Math.abs(i) / 9) * 4]); lines(c, g, 0.8, rgbaOf(INK, 0.6), { a: 0, b: 0 }); line(c, [-r, 9, 0, 19, r, 9], 1.6, INK, { smooth: true, a: 0, b: 0 }); void U;
    const C = path([[-r, 10], [-r + 1, -7, -w * 0.3, -3], [0, -3, 0, -3], [w * 0.3, -3], [r - 1, -7, r, 10], [r * 0.5, 14, 0, 14], [-r * 0.5, 14, -r, 10]]); form(c, C, '#a8463c', { w: 2, size: [8, 22], ang: 0.1, mark: () => { for (const [x, y, q] of [[-0.38, 3, 5.6], [-0.12, 7, 6.6], [0.17, 2, 5], [0.38, 6, 6], [-0.24, -1, 3], [0.05, -1, 3]]) { Quill.fill(c, oval(x * w, y, q * 1.2, q * 0.62, x * 0.4), '#e6dabc'); line(c, [x * w - q, y + q * 0.4, x * w, y + q * 0.7, x * w + q, y + q * 0.3], 0.9, rgbaOf(INK, 0.6), { smooth: true, a: 0.2, b: 0.2 }); } } });
  }, 1.7);
  const draughtArt = () => sp('mdand', 120, 74, 60, 64, c => { for (const [x, h, r] of [[-32, 34, 10], [-8, 48, 13], [20, 40, 11], [40, 26, 8]]) { line(c, [x * 0.6, 2, x * 0.7, -h * 0.5, x, -h], 2.8, INK, { smooth: true, a: 0, b: 0.2 }); line(c, [x * 0.6, 2, x * 0.7, -h * 0.5, x, -h], 1.5, '#7f9660', { smooth: true, a: 0, b: 0.2 }); QB.leaf(c, x * 0.6, 1, 17, x < 0 ? -2.6 : -0.5, '#557a4c'); const L = []; for (let i = 0; i < 26; i++) { const a = i * TAU / 26, q = r * (i % 2 ? 1 : 0.8); L.push([x, -h, x + Math.cos(a) * q, -h + Math.sin(a) * q]); for (const d of [-0.2, 0.2]) L.push([x + Math.cos(a) * q * 0.8, -h + Math.sin(a) * q * 0.8, x + Math.cos(a + d) * q * 1.1, -h + Math.sin(a + d) * q * 1.1]); } lines(c, L, 0.8, 'rgba(244,240,222,0.9)', { a: 0, b: 0 }); ball(c, x, -h, 2, '#8a6a44', { w: 0.6 }); } }, 1.7);
  const seedArt = () => sp('mseed', 24, 26, 12, 14, c => { const L = [[0, 0, 0.6, 7]]; for (const a of [-1, -0.5, 0, 0.5, 1]) L.push([0, 0, Math.sin(a) * 8, -Math.cos(a) * 8]); lines(c, L, 0.9, 'rgba(248,244,226,0.95)', { a: 0, b: 0.2 }); Quill.fill(c, oval(0.7, 8, 1.1, 2), '#7a5c3c'); }, 2);
  // the warm air in front of the high hole: seeds that float up
  function draught(o, t) { const h = o.holes[0], x = h.x0 - 58; put(draughtArt(), x, F + 3); for (let i = 0; i < 16; i++) { const u = (t * 0.34 + i / 16) % 1, q = Math.sin(t * 1.6 + i * 2.2) * 16; ctx.globalAlpha = Math.sin(u * Math.PI) * 0.95; put(seedArt(), x + ((i * 37) % 80 - 40) + q, F - 40 - u * 176, 0.9, Math.cos(t * 1.6 + i * 2.2) * 0.3); } ctx.globalAlpha = 1; bare(() => { ctx.strokeStyle = 'rgba(255,240,208,0.24)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; for (let i = 0; i < 5; i++) { const a = x - 40 + i * 20; ctx.beginPath(); for (let y = 0; y < 90; y += 10) ctx.lineTo(a + Math.sin(y * 0.09 + t * 5 + i) * 5, F - 70 - y - ((t * 60 + i * 23) % 50)); ctx.stroke(); } }); }
  // a ring in the air where the next animal is needed
  function ring(x, y, shape, t, big) { const k = 1 + Math.sin(t * 6) * 0.06; ctx.save(); ctx.globalAlpha = big ? 1 : 0.6; WZA.sigil(x, y, 25 * k, 'morph', t, 0.9); ctx.restore(); animal(shape, x, y + (shape === 'frog' ? 9 : 7), 1, '#ff8fd0', t, { k: 0.74 }); }
  const discArt = () => sp('mpad', 96, 34, 48, 14, c => { form(c, path([[-37, 0], [-37, 7], [-34, 13, 0, 13.4], [34, 13, 37, 7], [37, 0]]), '#7c847c', { w: 1.7, size: [6, 18] }); const E = oval(0, 0, 37, 7.6); form(c, E, '#b8baac', { w: 1.6, size: [6, 18], cross: false }); inkOn(c, oval(0, 0, 29, 5.6), 1); const M = Quill.path(p => { for (let i = 0; i <= 14; i++) { const a = 0.7 + i * (TAU - 1.4) / 14; p.lineTo(Math.cos(a) * 14, Math.sin(a) * 3.2); } for (let i = 14; i >= 0; i--) { const a = 0.95 + i * (TAU - 1.9) / 14; p.lineTo(5 + Math.cos(a) * 10, Math.sin(a) * 2.4); } p.closePath(); }); form(c, M, '#c9a050', { w: 0.9, cross: false }); }, 1.9);
  const bellFrame = () => sp('mbellf', 100, 140, 50, 130, c => { for (const d of [-1, 1]) { QB.beam(c, d * 25, 0, d * 23, -92, 7, '#6b4c36', 3 + d); X.slab(c, d * 25, 3, 18, 8, '#8f978f', 4); } QB.beam(c, -31, -92, 31, -92, 8, '#76543a', 7); for (const d of [-1, 1]) QB.beam(c, d * 23, -72, d * 11, -90, 4, '#6b4c36', 5); CPEN.pitch(c, path([[-38, -96], [-17, -119], [17, -119], [38, -96]]), -119, -96, '#56707c', 4, 7); CPEN.ridge(c, -18, 18, -119, '#6d6a64', 3); }, 1.7);
  const bellArt = () => sp('mbell', 56, 64, 28, 8, c => { line(c, [0, -6, 0, 3], 3, INK, { a: 0, b: 0 }); CPEN.bell(c, 34, '#a9803a'); }, 1.9);
  function bell(o, t, now) { const y = o.pad.y, k = o.ringT != null ? Math.exp(-(now - o.ringT) * 1.4) : 0, a = Math.sin((now - (o.ringT || 0)) * 11) * 0.7 * k + (o.done ? 0 : Math.sin(t * 2) * 0.04); blitSprite(bellFrame(), o.rope, y); if (!o.done) glow(o.rope, y - 70, 28, '#ffd98a', 0.2 + 0.1 * Math.sin(t * 5)); put(bellArt(), o.rope, y - 84, 1, a); const x = o.rope + Math.sin(-a) * 36; bare(() => { ctx.lineCap = 'round'; for (const [w, col] of [[3.6, INK], [1.9, '#b89a6a']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y - 46); ctx.quadraticCurveTo(o.rope + 4, y - 36, o.rope + 2, y - 25); ctx.stroke(); } }); put(tassel(), o.rope + 2, y - 26); }
  const tassel = () => sp('mtass', 16, 24, 8, 3, c => { ball(c, 0, 1.6, 3.2, '#a8443a', { w: 1 }); form(c, path([[-3, 4], [3, 4], [4.6, 15], [-4.6, 15]]), '#a8443a', { w: 1, size: [2, 5], ang: 1.5 }); lines(c, [[-1.6, 6, -2.4, 14], [1.4, 6, 2, 14]], 0.7, rgbaOf(INK, 0.7), { a: 0, b: 0 }); }, 2);
  const railArt = h => sp('mgate' + h, 48, h + 26, 24, h + 14, c => { const L = []; for (const x of [-10, 0, 10]) { iron(c, [x, 0, x, -h + 5], 4, x + 20, '#4a5054'); form(c, path([[x - 4.4, -h + 7], [x - 3, -h - 1, x, -h - 9], [x + 3, -h - 1, x + 4.4, -h + 7]]), '#b08c48', { w: 1.2, cross: false }); } for (const y of [-10, -h * 0.5, -h + 17]) iron(c, [-14, y, 14, y], 4.6, y + 99, '#565c60'); for (const y of [-h * 0.5 - 13]) for (const s of [-1, 1]) L.push([0, y + 12, s * 7, y + 6, s * 6, y - 3, s * 2, y - 2]); lines(c, L, 2.2, INK, { smooth: true, a: 0, b: 0.2 }); }, 1.7);
  // a gate sinks into the ground (or the wall) once it is open
  function gate(x, y0, y1, open) { if (open >= 1) return; const h = Math.round(y1 - y0); ctx.save(); ctx.beginPath(); ctx.rect(x - 30, y0 - 20, 60, h + 20); ctx.clip(); blitSprite(railArt(h), x, y1 + h * open * open); ctx.restore(); }

  /* ---------- thorns ---------- */
  // brambles as high as a house: thick at the root, thinner towards the top, which is out of the picture
  const thornArt = (w, v) => sp('mthorn' + w + v, w + 110, 670, w / 2 + 55, 20, c => {
    const R = B.rng(v + 3); for (let i = 0; i < 6; i++) Y.cane(c, R(-0.6, 0.6) * w, 655, R(-0.4, 0.4) * w, -30, R(7, 10), R.pick(['#4a332c', '#553a30']), i + v * 9); const L = []; for (let i = 0; i < 30; i++) L.push([R(-0.5, 0.5) * w, R(0, 640), R(7, 12), R(-4, 4)]); Z.leaf(c, L, '#3f5f48', { l: 6, seed: v }); for (let i = 0; i < 6; i++) Y.cane(c, R(-0.52, 0.52) * w, 655, R(-0.32, 0.32) * w, -30, R(11, 16), R.pick(['#6b4638', '#7a5040', '#5f3e34']), i + 20 + v * 9); const M = []; for (let i = 0; i < 16; i++) M.push([R(-0.46, 0.46) * w, R(0, 640), R(6, 10), R(-2, 4)]); Z.leaf(c, M, '#52785a', { l: 6, seed: v + 4 }); for (let i = 0; i < 11; i++) Y.rose(c, R(-0.4, 0.4) * w, R(20, 620), R(8, 11), R.pick(['#a83c40', '#8f2f38']), i);
  }, 1.3);
  const burntArt = () => sp('mburnt', 130, 60, 65, 20, c => { const R = B.rng(4); for (let i = 0; i < 7; i++) { const x = -46 + i * 15, l = R(12, 28); form(c, path([[x - 8, -14], [x + 8, -14], [x + R(-4, 6), l]]), '#33241f', { w: 1.4, size: [3, 9] }); line(c, [x - 1, -10, x + 1, l * 0.5], 1.2, '#c8622c', { a: 0.2, b: 0.6 }); } }, 1.5);
  function curtain(q, t) {
    const S = thornArt(70, 1), g = WIZDRAGON.gap * Math.min(1, q.burnt * 1.2), y0 = -96; if (g < 4) put(S, q.x, y0); else { for (const [a, b] of [[-100, q.y - g], [q.y + g, 560]]) { ctx.save(); ctx.beginPath(); ctx.rect(q.x - 90, a, 180, b - a); ctx.clip(); put(S, q.x, y0); ctx.restore(); } }
    if (g >= 4) { for (const [y, d] of [[q.y - g, 1], [q.y + g, -1]]) { ctx.save(); ctx.translate(q.x, y); ctx.scale(1, d); blitSprite(burntArt(), 0, 0); ctx.restore(); if (q.burnt < 1) for (let i = 0; i < 6; i++) { const x = q.x - 40 + i * 16; glow(x, y, 11, '#ff8a3a', 0.4 + 0.2 * Math.sin(t * 9 + i)); WZA.flame(x, y + d * 6, 34 * (1 - q.burnt * 0.5), t, i); } } if (q.burnt < 1) Lumen.lamp(q.x, q.y, 240, '#ff9a4a', 0.9); return; }
    // the red knot: a rose bud that smoulders
    const k = 1 + Math.sin(t * 4) * 0.05; glow(q.x, q.y, 62, '#ff6a4a', 0.34 + 0.1 * Math.sin(t * 4)); put(knotArt(), q.x, q.y, k, Math.sin(t * 1.3) * 0.06); Lumen.lamp(q.x, q.y, 170, '#ff6a4a', 0.55);
  }
  const knotArt = () => sp('mknot', 124, 124, 62, 62, c => { for (let i = 0; i < 9; i++) { c.save(); c.rotate(i * TAU / 9); form(c, path([[24, -8], [40, -4, 50, 3], [38, 6, 24, 9]]), '#b08a68', { w: 1.5 }); c.restore(); } for (let j = 0; j < 3; j++) { const n = 7 - j, r = 37 - j * 10; for (let i = 0; i < n; i++) { c.save(); c.rotate(i * TAU / n + j * 0.5); form(c, path([[0, -4], [r * 0.4, -r * 0.7, r * 0.92, -r * 0.5], [r * 1.16, 0, r * 0.84, r * 0.46], [r * 0.4, r * 0.5, 0, 4]]), ['#7a2028', '#a8303a', '#cf5a3e'][j], { w: 1.6, size: [5, 14] }); c.restore(); } } ball(c, 0, 0, 8, '#f0b050', { w: 1.2 }); const s = []; for (let k = 0; k < 12; k++) s.push(Math.cos(k * 0.9) * k * 0.6, Math.sin(k * 0.9) * k * 0.6); line(c, s, 1.2, '#7a2a1c', { smooth: true, a: 0, b: 0.2 }); }, 1.7);

  /* ---------- the hedge bear: clipped by a gardener long ago, and never clipped since ---------- */
  const bearBody = () => sp('mbearb', 300, 200, 145, 166, c => { Y.clipped(c, [[-112, -26], [-122, -72], [-96, -116], [-44, -132], [6, -122], [52, -138], [96, -116], [114, -72], [96, -26], [40, -10], [-60, -8]], BEAR, { seed: 6, q: 17, l: 7, rose: 5, roses: ['#c97a72', '#e2cfae'] }); QB.grass(c, -86, 88, x => -122 - Math.sin((x + 30) / 50) * 9, 13, ['#5f8a54', '#86a868', '#4a7048'], 5); }, 1.4);
  const thorn = (c, x, y, l, a, w = 5) => { c.save(); c.translate(x, y); c.rotate(a); form(c, path([[-w, 0], [-w * 0.4, l * 0.6, w * 0.7, l], [w * 0.9, l * 0.5, w, 0]]), '#d8c8a0', { w: 1.2, cross: false }); c.restore(); };
  const bearLeg = () => sp('mbearl', 88, 116, 44, 22, c => { Y.clipped(c, [[-25, 0], [-22, -15], [22, -15], [27, 4], [24, 48], [34, 66], [30, 77], [-26, 77], [-28, 52]], BEAR, { seed: 9, q: 13, l: 6 }); for (const x of [6, 17, 28]) thorn(c, x, 70, 13, -0.5, 4); }, 1.4);
  const bearHead = m => sp('mbearh' + m, 190, 176, 84, 100, c => {
    for (const x of [-38, 26]) Y.clipped(c, [[x - 18, -40], [x - 20, -62], [x, -76], [x + 20, -62], [x + 16, -38]], BEAR, { seed: x + 60, q: 9, l: 5 }); Y.clipped(c, [[-58, -6], [-54, -42], [-20, -60], [26, -56], [52, -34], [60, -4], [50, 26], [8, 42], [-38, 34]], BEAR, { seed: 13, q: 14, l: 6 });
    if (m) { const M = path([[2, 14], [40, 2, 74, 10], [70, 44, 36, 50], [10, 46, 2, 14]]); Quill.fill(c, M, '#2c1518'); inside(c, M, () => { form(c, oval(38, 44, 24, 10), '#a85a50', { w: 1.2, cross: false }); }); inkOn(c, M, 2); for (const [x, y, l, a] of [[12, 14, 13, 0.1], [24, 11, 10, 0], [50, 8, 11, 0], [63, 9, 15, -0.1], [22, 44, -10, 0], [52, 42, -11, 0]]) thorn(c, x, y, Math.abs(l), l < 0 ? Math.PI : a, 3.6); }
    Y.clipped(c, [[8, 4], [12, -16], [38, -25], [64, -18], [77, 0], [62, m ? 12 : 20], [28, m ? 12 : 22]], '#6a9058', { seed: 17, q: 9, l: 5, foot: false }); form(c, path([[50, -10], [50, -20, 62, -21], [76, -20, 75, -9], [70, -1, 62, -1], [52, -2, 50, -10]]), '#33292a', { w: 1.6, size: [3, 8] }); Quill.fill(c, oval(65, -16, 5, 2, 0.1), 'rgba(255,244,220,0.5)'); if (!m) line(c, [62, -1, 60, 9, 48, 13, 32, 11], 2.6, INK, { smooth: true, a: 0, b: 0.3 });
    // the hollows its eyes glow in
    for (const [x, a, b] of [[2, 13, 10], [37, 9, 8]]) { Quill.fill(c, oval(x, -26, a, b, 0.1), '#121a16'); QB.leaf(c, x - a * 1.1, -36, a * 2.2, x < 9 ? 0.42 : 0.2, '#6f955c'); QB.leaf(c, x - a, -33, a * 1.9, 0.3, '#4f7a4c'); }
    // a nest between the ears, and a wren in it
    const L = []; for (let i = 0; i < 26; i++) L.push([-30 + (i % 13) * 3.4, -62 + (i % 4) * 3, -16 + (i % 13) * 3, -56 - (i % 3) * 5]); form(c, path([[-30, -68], [-26, -52, -8, -52], [10, -52, 15, -68]]), '#7a5c3c', { w: 1.4 }); lines(c, L, 1.3, '#b0905c', { a: 0, b: 0.2 }); form(c, path([[-20, -66], [-18, -82, -6, -81], [6, -80, 5, -66]]), '#9a7048', { w: 1.3, size: [3, 8] }); form(c, path([[3, -76], [13, -73], [3, -71]]), '#c79a40', { w: 0.9, cross: false }); Quill.fill(c, oval(0, -76, 1.6), INK); line(c, [-19, -72, -29, -84], 3.4, '#7a5638', { a: 0, b: 0.2 });
  }, 1.4);
  function bear(b, t) {
    const nap = b.mode === 'nap', wake = b.mode === 'wake', run = b.mode === 'run', sc = b.mode === 'scared', lick = b.mode === 'lick', f = sc ? -1 : 1, st = b.step * TAU * 0.5 + (sc ? t * 13 : 0), bob = run || sc ? Math.abs(Math.sin(st)) * 6 : Math.sin(t * 1.6) * 2, rise = nap ? 34 : wake ? 34 * (1 - clamp(b.t / 0.5, 0, 1)) - Math.sin(clamp(b.t / 0.9, 0, 1) * Math.PI) * 22 : 0, open = wake || b.mode === 'growl' || lick || (run && Math.sin(t * 5) > 0.3);
    ctx.save(); ctx.translate(b.x - 40, F + 2); if (sc) ctx.translate(Math.sin(t * 50) * 1.5, 0); ctx.scale(f, 1); WZA.shade(0, 0, 230, 0.34); ctx.beginPath(); ctx.rect(-260, -420, 620, 423); ctx.clip(); const leg = (x, k, d) => put(bearLeg(), x + (nap ? 0 : Math.sin(st + k) * 16), -72 + rise * 0.6 - Math.max(0, Math.cos(st + k)) * (run || sc ? 12 : 0), d, nap ? 0.5 : Math.sin(st + k) * 0.26);
    leg(-62, 1.4, 0.86); leg(56, 4.4, 0.86); put(bearBody(), 0, 2 + rise - bob, 1, nap ? 0.02 : Math.sin(st) * 0.02); leg(-84, 0, 1); leg(76, 3.1, 1);
    const hx = 104, hy = -108 + rise * 1.7 - bob * 1.3 + (wake ? Math.sin(t * 40) * 2 : 0); ctx.save(); ctx.translate(hx, hy); ctx.rotate(nap ? 0.22 : wake ? -0.2 : lick ? 0.12 : Math.sin(st + 0.6) * 0.05); blitSprite(bearHead(open ? 1 : 0), 0, 0);
    if (lick && b.t < 0.5) bare(() => { ctx.fillStyle = '#b86a5e'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(26, 32); ctx.quadraticCurveTo(64, 50, 96, 22 - b.t * 60); ctx.quadraticCurveTo(104, 40, 78, 54); ctx.quadraticCurveTo(50, 60, 26, 42); ctx.closePath(); ctx.fill(); ctx.stroke(); });
    if (!nap) for (const [x, r] of [[3, 7], [37, 5]]) { glow(x, -25, r * 2.6, '#ffd27a', 0.42); put(emberEye(sc ? 1 : 0), x, -25, r / 7); }
    ctx.restore(); if (nap) for (let i = 0; i < 3; i++) { const u = (t * 0.3 + i / 3) % 1; ctx.globalAlpha = Math.sin(u * Math.PI); text('Z', 150 + u * 26, -110 - u * 60, 16 + u * 12, '#f0f0dc', 'center', 'body'); ctx.globalAlpha = 1; }
    ctx.restore(); if (run || sc) for (let i = 0; i < 6; i++) { const u = (t * 1.4 + i / 6) % 1; ctx.globalAlpha = 1 - u; put(leafBit(i % 2), b.x - 40 - f * (60 + u * 130), F - 20 - Math.sin(u * 3) * 60 - (i % 3) * 18, 1, t * 5 + i); ctx.globalAlpha = 1; }
  }
  const emberEye = v => sp('meye' + v, 24, 24, 12, 12, c => { Quill.fill(c, v ? oval(0, 0, 7) : path([[-7.4, -2], [-3, 6.4, 7, 3], [6, -5, -7.4, -2]]), rg(c, 0, 0, 0.5, 8, '#fff4c4', '#eebb50', '#b8702a')); Quill.fill(c, v ? oval(1, 0, 1.8, 2) : oval(1, 0, 1.4, 3.6), '#1c1410'); }, 2.4);
  const leafBit = v => sp('mleaf' + v, 24, 16, 12, 8, c => QB.leaf(c, -8, 0, 16, 0, v ? '#7fa060' : '#557a4c'), 2);

  /* ---------- frog, fish and bat ---------- */
  const heroOf = col => (col === '#ff9a3c' ? 0 : col === '#5aa8ff' ? 1 : -1), SCARF = ['#cf6f34', '#4a7eb8', null];
  const FR = [0, 1, 2].map(v => ({ skin: '#7f9a4a', back: '#56703a', belly: '#e4dcae', scarf: SCARF[v] })), FI = [{ skin: '#cc6c34', back: '#974424', belly: '#efdfb6' }, { skin: '#4f82b4', back: '#2f5784', belly: '#e0e4d4' }, { skin: '#c9a040', back: '#8f6a2c', belly: '#ecdcb0' }], BT = [{ skin: '#8a5a40', back: '#b0693c', belly: '#dcb88c', scarf: SCARF[0] }, { skin: '#6a5c60', back: '#5a7898', belly: '#c9bca8', scarf: SCARF[1] }, { skin: '#6d5648', back: '#8a6a58', belly: '#cdb494' }];
  const frogArt = (pose, v) => sp('mfrog' + pose + v, 96, 80, 48, 60, c => Y.FROG(c, FR[v], pose === 'leap'), 2.2), fishBody = v => sp('mfishb' + v, 80, 62, 38, 32, c => Y.FISH(c, FI[v]), 2.2), fishTail = v => sp('mfisht' + v, 52, 50, 42, 25, c => Y.TAIL(c, FI[v]), 2.2), finArt = v => sp('mfin' + v, 24, 18, 18, 4, c => Y.FIN(c, FI[v]), 2.2), batBody = v => sp('mbatb' + v, 64, 66, 32, 38, c => Y.BAT(c, BT[v]), 2.2), batWing = v => sp('mbatw' + v, 64, 62, 8, 42, c => Y.WING(c, BT[v]), 2.2);
  function animal(shape, x, y, f, col, t, o = {}) {
    const id = heroOf(col), v = id < 0 ? 2 : id, k = (o.k || 1), vx = o.vx || 0, vy = o.vy || 0, hat = (hx, hy, s, r) => { if (id < 0) return; ctx.save(); ctx.translate(hx, hy); ctx.rotate(r); WZA.hat(id, 0, 0, s, 4, false); ctx.restore(); };
    ctx.save(); ctx.translate(x, y); ctx.scale((f || 1) * k, k);
    if (shape === 'frog') {
      const sq = o.air ? 0 : Math.max(0, Math.sin(t * 5)) * 0.05, a = o.air ? clamp(vy / 1400, -0.5, 0.5) : 0; ctx.translate(0, o.air ? -4 : 1); ctx.rotate(a); ctx.scale((1 + sq) * (o.air ? 0.98 : 1), (1 - sq) * (o.air ? 1.02 : 1)); blitSprite(frogArt(o.air ? 'leap' : 'sit', v), -2, 0); hat(6, -33, 0.4, 0.04);
      if (o.floating) bare(() => { ctx.strokeStyle = 'rgba(240,206,120,0.9)'; ctx.lineWidth = 1.8; disc(ctx, 0, -12, 24 + Math.sin(t * 10) * 3); ctx.stroke(); });
    } else if (shape === 'fish') {
      const land = o.land, a = o.wet || o.air ? clamp(vy / 420, -0.9, 0.9) * (vx * (f || 1) >= -20 ? 1 : 0.4) : land ? Math.sin(t * 14) * 0.24 : 0; ctx.translate(0, -8); ctx.rotate(a); put(fishTail(v), -15, 0, 1, Math.sin(t * (land ? 22 : 10 + Math.abs(vx) * 0.04)) * 0.42); blitSprite(fishBody(v), 0, 0); put(finArt(v), 4, 5, 1, 0.4 + Math.sin(t * 9) * 0.4); hat(12, -13, 0.34, 0.24);
    } else if (shape === 'bat') {
      const w = Math.sin(t * (o.flap != null ? 22 : 13)), up = o.still ? 0.5 : w; ctx.translate(0, -13 + (o.still ? 2 : 0)); ctx.rotate(clamp(vx * (f || 1) / 900, -0.2, 0.2)); for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 7, -3); ctx.scale(d, 1); ctx.rotate(o.still ? 0.9 : -0.1 - up * 0.6); ctx.scale(o.still ? 0.6 : 1, 0.7 + 0.3 * Math.abs(up)); blitSprite(batWing(v), 0, 0); ctx.restore(); } blitSprite(batBody(v), 0, 0); hat(1, -13, 0.36, 0.05);
    }
    ctx.restore();
  }

  /* ---------- the dragon ---------- */
  const DR = [{ hide: '#b8603a', back: '#8a3f2a', belly: '#e0cd9c', wing: '#4f8a84', spine: '#c99a44' }, { hide: '#5f86ae', back: '#3f5f88', belly: '#dccb9c', wing: '#c08a3c', spine: '#a85a48' }];
  const part = (n, w, h, ox, oy, z = 1.6) => { const k = 'd' + n[0].toUpperCase() + n.slice(1); return (v, a) => sp('mdr' + n + v + (a || 0), w, h, ox, oy, c => Y[k](c, DR[v], a), z); };
  const wingArt = part('wing', 220, 200, 34, 164), dHead = part('head', 150, 110, 70, 72, 1.8), dJaw = part('jaw', 90, 46, 16, 18, 1.8), dBody = part('body', 150, 110, 72, 58), dRing = part('ring', 64, 62, 32, 31), dSpine = part('spine', 34, 30, 20, 22), dTip = part('tip', 64, 56, 14, 28), dLeg = part('leg', 80, 56, 46, 20);
  // rings of skin along the points [x, y, r], the last one first: neck and tail
  const tube = (Q, id, spine) => { const n = Q.length; for (let i = n - 1; i >= 0; i--) { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(n - 1, i + 1)], d = Math.atan2(b[1] - a[1], b[0] - a[0]), f = b[0] < a[0] ? -1 : 1, [x, y, r] = Q[i]; ctx.save(); ctx.translate(x, y); ctx.scale(f, 1); ctx.rotate(f < 0 ? Math.PI - d : d); if (spine && i % 2) put(dSpine(id), 0, -r + 2, 0.4 + r / 34); ctx.scale(Math.max(0.3, r / 25), r / 22); blitSprite(dRing(id), 0, 0); ctx.restore(); } };
  function dragon(x, y, id, o = {}) {
    const t = G.clock, s = o.s || 1, vy = clamp((o.vy || 0) / 300, -1, 1), fl = o.flap != null ? o.flap : t * 7, w = Math.sin(fl), bob = -w * 5, tail = [], neck = []; ctx.save(); ctx.translate(x, y + bob); ctx.scale(s * (o.face || 1), s); ctx.rotate(vy * 0.2);
    const wing = (far, a, b) => { ctx.save(); ctx.translate(a, b); ctx.scale(-1, 1); ctx.rotate((far ? 0.34 : 0.12) - w * 0.32); ctx.scale(far ? 0.8 : 0.92, (w > 0 ? 0.36 + 0.64 * w : 0.36 + w * 0.92) * (far ? 0.84 : 0.94)); blitSprite(wingArt(id, far ? 1 : 0), 0, 0); ctx.restore(); };
    wing(true, 20, -26); for (let i = 0; i <= 18; i++) { const u = i / 18; tail.push([-36 - u * 122, 2 + Math.sin(t * 3.4 - u * 4.6) * 20 * u - vy * 26 * u, 23 * Math.pow(1 - u, 0.9) + 4]); } const e = tail[18], q = Math.atan2(e[1] - tail[16][1], e[0] - tail[16][0]); put(dTip(id), e[0], e[1], 0.92, q); tube(tail, id, true);
    for (const [a, b, r, d] of [[-30, 20, 0.7, 1], [26, 22, 0.4, 0.86]]) put(dLeg(id), a, b, d, r + Math.sin(t * 7 + a) * 0.08); // legs tucked up
    for (let i = 0; i <= 8; i++) { const u = i / 8; neck.push([30 + u * 28, -7 - u * 27 - Math.sin(u * 3) * 3, 25 - u * 9]); } tube(neck, id, true); blitSprite(dBody(id), 0, 0);
    wing(false, 8, -20); if (o.ride != null) { const h = o.hero || {}; wizDrawHero(o.ride, -20, -28, Object.assign({ face: 1, vx: 60, tilt: -vy * 0.1, hands: [[5, -10], [15, -14 + (o.aim || 0) * 7]] }, h)); }
    ctx.save(); ctx.translate(62, -38); ctx.rotate((o.aim || 0) * 0.46 + Math.sin(t * 3) * 0.03 - vy * 0.14); const m = o.fire > 0 ? 0.5 : 0.08 + Math.max(0, Math.sin(t * 2)) * 0.05; put(dJaw(id), -2, 12, 1, m); blitSprite(dHead(id), 0, 0); ctx.save(); ctx.translate(-1, -28); ctx.rotate(-0.24); WZA.hat(id, 0, 0, 0.62, 5, false); ctx.restore(); if (o.fire > 0) { glow(66, 14, 38 * o.fire, '#ffb04a', 0.6); ctx.save(); ctx.translate(58, 12); ctx.rotate(1.5708); WZA.flame(0, 0, 50 * o.fire + 14, t, 2); ctx.restore(); } ctx.restore();
    ctx.restore();
  }

  /* ---------- the flight: lamps to light, snapdragons, thorns, the great lantern ---------- */
  const LC = ['#cf7a4a', '#cfa04a', '#6f9f92', '#b86a72'];
  const lampOn = (v, on) => sp('msky' + v + on, 76, 96, 38, 46, c => { iron(c, [0, -38, 0, -28], 1.8, 3); Y.paper(c, 56, 62, LC[v], on, 1); }, 1.7);
  // every garden lamp hangs from a tall iron crook
  const crookArt = h => sp('mcrook' + h, 70, h + 24, 24, h + 14, c => { iron(c, [0, 4, 0, -h + 22], 5.4, 3, '#454a50'); iron(c, [0, -h + 24, 2, -h + 2, 18, -h - 5, 30, -h + 6, 30, -h + 14], 4, 4, '#454a50'); iron(c, [0, -h + 46, 12, -h + 40, 16, -h + 26, 10, -h + 16], 2.4, 5, '#454a50'); for (const y of [0, -h * 0.34, -h * 0.66]) form(c, path([[-6, y + 3], [-4.6, y - 4], [4.6, y - 4], [6, y + 3]]), '#5a5f62', { w: 1.2, cross: false }); Z.leaf(c, [[-4, -2, 7, 0], [5, 0, 6, 1], [1, -14, 5, 2]], '#52784e', { l: 4.6 }); }, 1.5);
  function skyLantern(l, i, t) { const h = Math.round(F + 4 - (l.y - 50)); blitSprite(crookArt(h), l.x - 30, F + 4); if (l.lit) { glow(l.x, l.y, 56, '#ffcf7a', 0.34); Lumen.lamp(l.x, l.y, 210, '#ffb85a', 0.7); } const a = Math.sin(t * 1.1 + i) * (l.lit ? 0.09 : 0.05); ctx.save(); ctx.translate(l.x, l.y - 38); ctx.rotate(a); blitSprite(lampOn(i % 4, l.lit ? 1 : 0), 0, 38); ctx.restore(); }
  const snapHead = m => sp('msnap' + m, 130, 124, 65, 76, c => Y.snap(c, m), 1.6), snapLeaf = () => sp('msleaf', 84, 40, 8, 20, c => QB.leaf(c, 0, 0, 68, 0, '#52784e'), 1.6);
  function snapdragon(n, t) {
    const x = n.x, y = n.y + (n.mode === 'shake' ? Math.sin(t * 60) * 3 : 0), up = n.mode === 'up', off = n.mode === 'off', sw = up ? 0 : Math.sin(t * 1.6 + n.i) * 8; bare(() => { ctx.lineCap = 'round'; for (const [w, col, d] of [[13, INK, 0], [9.4, '#557a4a', 0], [2.6, 'rgba(214,226,160,0.6)', 2.4], [2, 'rgba(24,40,26,0.45)', -2.6]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x + d, F + 4); ctx.bezierCurveTo(x - 24 + d, F - 30, x + 26 + sw + d, (y + F) / 2, x + sw + d, y + 24); ctx.stroke(); } });
    put(snapLeaf(), x, F, 0.9, -2.5); put(snapLeaf(), x, F, 0.9, -0.6); put(snapHead(up && n.t > 0.05 ? 1 : 0), x + sw, y + (off ? 10 : 0), off ? 0.8 : 1, off ? 0.7 : sw * 0.012); if (n.mode === 'shake') text('!', x, y - 74, 30, '#fff4d8', 'center', 'title');
  }
  const greatArt = on => sp('mgreat' + on, 290, 350, 145, 170, c => { iron(c, [0, -150, 0, -108], 4, 3); Y.paper(c, 214, 246, '#c0583c', on, 1); }, 1.4);
  function great(g, t, fin) { const x = g.x, y = g.y, k = g.hits / 3, on = g.hits >= 3; // it hangs between two towers of the old gate
    for (const d of [-1, 1]) put(gateTower(), x + d * 215, F + 2, 1, 0, d); blitSprite(chainArt(), x, 74);
    const z = 0.84 * (1 + (g.t < 0.4 ? Math.sin(g.t * 16) * 0.05 * (1 - g.t / 0.4) : 0)), a = Math.sin(t * 0.9) * 0.03; if (k > 0) { glow(x, y, 100 + 50 * k, '#ffcf7a', 0.14 + k * 0.14); Lumen.lamp(x, y, 220 + 200 * k, '#ffc06a', 0.4 + k * 0.3); } put(greatArt(on ? 1 : 0), x, y, z, a); if (!on && k > 0) { ctx.globalAlpha = k * 0.75; put(greatArt(1), x, y, z, a); ctx.globalAlpha = 1; }
    if (fin != null) bare(() => { for (let i = 0; i < 12; i++) { const b = i * TAU / 12 + t * 0.2, r = 130 + 330 * Math.min(1, fin * 0.7); ctx.fillStyle = 'rgba(255,236,170,0.045)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(b - 0.07) * r, y + Math.sin(b - 0.07) * r); ctx.lineTo(x + Math.cos(b + 0.07) * r, y + Math.sin(b + 0.07) * r); ctx.fill(); } });
    if (!on) WZA.pips(x, y + 122, 3, g.hits, '#ffcf5a'); }
  const chainArt = () => sp('mchain', 430, 60, 215, 20, c => { const L = [], f = u => [-205 + 410 * u, Math.sin(u * Math.PI) * 11]; for (let i = 0; i < 41; i++) { const [x, y] = f((i + 0.5) / 41); const E = i % 2 ? oval(x, y, 6.6, 3.8) : oval(x, y, 6, 1.7); inkOn(c, E, 3.4); inkOn(c, E, 1.6, '#8f8c84'); } for (const u of [0.18, 0.34, 0.66, 0.82]) { const [x, y] = f(u); iron(c, [x, y, x, y + 9], 1.4, 3); c.save(); c.translate(x, y + 21); Y.paper(c, 22, 24, LC[Math.round(u * 9) % 4], 1, 0); c.restore(); } void L; }, 1.5);
  const gateTower = () => sp('mgtower', 200, 490, 95, 468, c => tower(c, 0, 0, 92, 300, { wall: '#99a196', roof: '#56707c', glass: '#f2c878', seed: 4, ivy: '#557a50', bend: 16, rh: 120, flag: '#a8443a' }), 1.4);
  function shot(s, t) { const a = Math.atan2(s.vy, s.vx); glow(s.x, s.y, 30, '#ffa04a', 0.4); ctx.save(); ctx.translate(s.x + Math.cos(a) * 14, s.y + Math.sin(a) * 14); ctx.rotate(a - Math.PI / 2); WZA.flame(0, 0, 58, t, Math.round(s.t * 20) & 7); ctx.restore(); bare(() => { ctx.fillStyle = '#fff6d8'; disc(ctx, s.x, s.y, 5.4); ctx.fill(); }); Lumen.lamp(s.x, s.y, 160, '#ffa04a', 0.65); }
  // the far end of the garden, for the flight: rows of clipped hedge along the ground, and lamp posts
  const rowArt = v => sp('mrow' + v, 280, 112, 20, 98, c => { const w = 210 + v * 14, h = [36, 54, 42][v]; if (v === 1) Y.rabbit(c, 96, -h + 5, 44, '#5a8458', 5, { l: 4 }); Z.hedge(c, w / 2, 8, w, h + 6, v + 70, { col: HEDGE, l: 5, rose: ['#b8646a', '#c9a07a', '#cdb6a4'][v] }); QB.grass(c, 0, w, () => 8, 9, ['#3a5a40', '#55794e', '#7d9a62'], v + 3); }, 1.4);
  function meadow(ph, X0, X1, t, fin) { for (let i = Math.floor((X0 - 300) / 330); i * 330 < X1 + 40; i++) { const x = i * 330 + hash(i, 6) % 60; if (x < ph.x0 + 40) continue; if (!ph.fl || !ph.fl.snaps.some(n => n.x > x - 50 && n.x < x + 270)) blitSprite(rowArt(((i % 3) + 3) % 3), x, F + 4); const lx = x + 262, on = fin || (ph.fl && ph.fl.x > lx - 40); if (on) glow(lx, F - 51, 32, '#ffc86a', 0.26); blitSprite(lampArt(on ? 1 : 0), lx, F + 3); } }

  /* ---------- fireflies ---------- */
  const flyArt = v => sp('mfly' + v, 26, 22, 13, 11, c => { for (const s of [-1, 1]) { c.save(); c.translate(0.6, -1.6); c.rotate(s * (v ? 0.9 : 0.45) - 1.5708); Quill.fill(c, oval(5, 0, 5.4, 2.2), 'rgba(232,240,232,0.6)'); inkOn(c, oval(5, 0, 5.4, 2.2), 0.6, 'rgba(50,50,56,0.7)'); c.restore(); } form(c, oval(3.2, 0.2, 3.4, 1.9), '#4a3a2c', { w: 0.8, cross: false }); Quill.fill(c, oval(-2.6, 0.6, 4, 2.7), rg(c, -3, 0.6, 0.4, 4, '#fffbe0', '#f8dc78', '#d09a30')); inkOn(c, oval(-2.6, 0.6, 4, 2.7), 0.6, 'rgba(90,60,20,0.8)'); }, 2.6);
  // those under water sit dry in a bubble of air
  const airArt = () => sp('mair', 34, 34, 17, 17, c => { const E = oval(0, 0, 13); Quill.fill(c, E, rg(c, 4, -5, 1, 15, 'rgba(250,250,232,0.5)', 'rgba(220,240,236,0.12)', 'rgba(230,244,240,0.4)')); inkOn(c, E, 1.1, 'rgba(236,246,238,0.9)'); line(c, [3, -9.4, 8, -6.4, 9.6, -1], 1.8, 'rgba(255,255,246,0.95)', { smooth: true, a: 0.3, b: 0.4 }); line(c, [-8, 5, -4, 8.6, 0, 9.6], 1, 'rgba(255,255,246,0.7)', { smooth: true, a: 0.3, b: 0.4 }); }, 2.2);
  function firefly(x, y, t, k = 1) { const a = 0.75 + 0.25 * Math.sin(t * 6 + x); glow(x - 2, y, 13 * k, '#ffe27a', 0.5 * a); put(flyArt(Math.sin(t * 40 + x) > 0 ? 1 : 0), x, y, 1.05 * k, Math.sin(t * 1.3 + x) * 0.25); }
  function flies(ph, X0, X1, t) { let n = 0; for (const f of ph.flies) { if (f.got) { n++; continue; } if (f.x > X0 - 20 && f.x < X1 + 20) { const x = f.x + Math.sin(t * 1.7 + f.y) * 3, y = f.y + Math.cos(t * 2.1 + f.x) * 3, wet = f.y > F; firefly(x, y, t, wet ? 0.9 : 1.1); if (wet) put(airArt(), x, y, 1 + Math.sin(t * 3 + f.x) * 0.03); } } const T = ph.trail; if (T.length) for (let i = 0; i < Math.min(14, n); i++) { const p = T[Math.min(T.length - 1, 16 + i * 8)]; firefly(p[0] + Math.sin(t * 2.3 + i * 2.1) * (12 + i % 11), p[1] - 14 + Math.cos(t * 2.9 + i * 1.7) * (12 + i % 9), t + i, 0.62); } }

  /* ---------- the hooks ---------- */
  function back(st) {
    const ph = st.ph, t = G.clock, X0 = st.cam.x - 20, X1 = st.cam.x + W + 20; if (!ph.obs) return; Lumen.mark(); const fin = ph.fl && ph.fl.mode === 'fin' ? ph.fl.t : null;
    if (X0 < ph.wallEnd + 60) arcade(st, X0, X1, t); for (const pl of ph.pools) if (pl.x1 > X0 && pl.x0 < X1) pool(ph, pl, t); for (const o of ph.obs) if (o.bog && o.bog.x1 > X0 && o.bog.x0 < X1) bog(o, t); ground(st, X0, X1);
    for (const j of ph.jets) if (j.x1 > X0 - 40 && j.x0 < X1 + 40) jet(j, t, false); if (ph.fl) { if (X1 > ph.fl.great.x - 330) great(ph.fl.great, t, fin); } if (X1 > ph.x0) meadow(ph, X0, X1, t, fin != null);
  }
  function things(st) {
    const ph = st.ph, t = G.clock, X0 = st.cam.x - 40, X1 = st.cam.x + W + 40, now = ph.t; if (!ph.obs) return;
    for (const r of ph.shSolids) { if (r.x1 < X0 || r.x0 > X1) continue; const w = Math.round(r.x1 - r.x0), h = Math.round(r.y1 - r.y0); if (r.kind === 'hedge') { WZA.shade((r.x0 + r.x1) / 2, F, 70, 0.3); blitSprite(hedgeArt(r.seed % 4), (r.x0 + r.x1) / 2, F); } else if (r.kind === 'bank') blitSprite(slabArt(w, h, 1), r.x0, r.y0); else if (r.kind === 'block') blitSprite(slabArt(w, h, 0), r.x0, r.y0); else if (r.kind === 'ledge') blitSprite(slabArt(w, h, 2), r.x0, r.y0); else if (r.kind === 'sill') put(sillArt(), r.x1, r.y0); }
    if (ph.bear.mode === 'nap' && ph.bear.x < X1 + 160) bear(ph.bear, t);
    for (const o of ph.obs) {
      if (o.x1 < X0 - 60 || o.sx > X1 + 60) continue; for (const h of o.holes) holedWall(o, h, t, X0, X1); const live = ph.ob === o.k && !o.done;
      if (o.pike) pike(o.pike, t, now); if (o.kind === 'leap') draught(o, t); if (o.pad) { blitSprite(discArt(), (o.pad.x0 + o.pad.x1) / 2, o.pad.y + 1); if (live) glow((o.pad.x0 + o.pad.x1) / 2, o.pad.y - 6, 40, '#dff4ff', 0.24 + 0.1 * Math.sin(t * 3)); }
      if (o.rope) bell(o, t, now); if (o.gate) { const k = o.done ? clamp((now - o.openT) / 0.5, 0, 1) : 0; gate(o.gate.x0 + 8, K.walk - 84, K.walk, k); gate(o.fence.x0 + 4, K.under + 40, F, o.shutT == null ? k : 1 - clamp((now - o.shutT) / 0.4, 0, 1)); }
      if (live && o.ring) { const s = ph.shape; if (s !== 'bat' && s !== 'fish') ring(o.ring.x, o.ring.y, 'bat', t, s === 'frog'); if (o.ring2 && s === 'bat') ring(o.ring2.x, o.ring2.y, 'fish', t, true); }
      if (o.wall) { put(thornArt(110, 2), o.wall.x0 + 45, -110); if (ph.thorn && !ph.fl) glow(o.wall.x0 + 40, F - 150, 80, '#ff6a4a', 0.12); }
    }
    if (ph.bear.mode !== 'nap' && ph.bear.x > X0 - 260 && ph.bear.x < X1 + 160 && !(ph.fl && ph.fl.mode !== 'rise')) bear(ph.bear, t);
    if (X0 < ph.wallEnd) wallLamps(st, X0, X1, t); blooms(st, X0, X1, t); if (ph.fl) { ph.fl.lanterns.forEach((l, i) => { if (l.x > X0 - 40 && l.x < X1 + 40) skyLantern(l, i, t); }); for (const c of ph.fl.curtains) if (c.x > X0 - 90 && c.x < X1 + 90) curtain(c, t); for (const n of ph.fl.snaps) if (n.x > X0 - 80 && n.x < X1 + 80) snapdragon(n, t); }
    // the CASTER points the wand at the partner; the spell flies
    if (!ph.fl) { const ca = G.players[ph.cast], sh = G.players[ph.shift], dx = sh.x - ca.x, dy = sh.y - ca.y - 10; const tip = WZA.cast(ca, Math.atan2(dy, dx), 'morph', ph.castT < 0.3 ? 1.5 : 0.7); if (ph.castT < 0.26) ph._beam = [tip.x + st.cam.x, tip.y + st.cam.y]; }
  }
  const sillArt = () => sp('msill', 96, 54, 74, 12, c => { QB.beam(c, -54, 5, 2, 5, 9, '#8a6040', 3); form(c, path([[-40, 10], [-2, 10], [-2, 34], [-10, 24, -40, 14]]), '#6b4a34', { w: 1.6 }); line(c, [-36, 13, -14, 22, -5, 30], 1, rgbaOf(INK, 0.6), { smooth: true, a: 0.1, b: 0.3 }); }, 1.7);
  function top(st) {
    const ph = st.ph, t = G.clock, X0 = st.cam.x - 40, X1 = st.cam.x + W + 40; if (!ph.obs) return; const sh = G.players[ph.shift], x = sh.x + sh.w / 2 + st.cam.x, y = sh.y + sh.h + st.cam.y, col = sh.id === 0 ? '#ff9a3c' : '#5aa8ff';
    if (ph.fl) { flies(ph, X0, X1, t); flight(st, ph.fl, t); return; }
    if (ph.shape !== 'plain') { const wet = !!wizMorphInPool(ph, x, y - 2), k = ph.turnT < 0.3 ? 0.6 + ph.turnT * 1.33 + Math.sin(ph.turnT * 20) * 0.12 : 1.12; animal(ph.shape, x, y, sh.face || 1, col, t, { floating: ph.float > 0, vx: sh.vx, vy: sh.vy, air: !sh.grounded && !wet, wet: wet || !!wizMorphInJet(ph, x, y - 2), land: sh.grounded && !wet, still: ph.shape === 'bat' && sh.grounded, k, flap: 1 }); }
    for (const pl of ph.pools) if (pl.x1 > X0 && pl.x0 < X1) waterTop(ph, pl, t); for (const j of ph.jets) if (j.x1 > X0 - 60 && j.x0 < X1 + 60) jet(j, t, true); flies(ph, X0, X1, t);
    if (ph.castT < 0.26 && ph._beam) WZA.beam(ph._beam[0], ph._beam[1], x, y - 12, 'morph', t, 1.1 - ph.castT * 2); if (ph.castT < 0.45) { WZA.sigil(x, y - 12, 26 + ph.castT * 50, 'morph', t * 3, 1 - ph.castT / 0.45); }
    if (ph.padT < 0.6) WZA.sigil(x, y, 34 + ph.padT * 40, 'frost', t, 1 - ph.padT / 0.6, 0.24);
  }
  function flight(st, fl, t) {
    const ph = st.ph, id = ph.shift, up = fl.mode === 'rise', k = up ? clamp(fl.t / 0.5, 0.2, 1) : 1; for (const s of fl.shots) shot(s, t); if (up && !fl.ride) wizDrawHero(ph.cast, fl.cx, fl.cy + 13, { air: true, mood: 'scared', pose: 'cheer' });
    if (up && fl.t < 0.7) { WZA.sigil(fl.x, fl.y, 60 + fl.t * 160, 'morph', t * 2, 1 - fl.t / 0.7); glow(fl.x, fl.y, 130, '#ffc8a0', 0.4 * (1 - fl.t / 0.7)); }
    ctx.save(); if (fl.inv > 0 && Math.sin(t * 40) > 0) ctx.globalAlpha = 0.6; dragon(fl.x, fl.y, id, { s: 0.92 * (up ? k * (1 + Math.sin(Math.min(1, fl.t) * 9) * 0.06) : 1), aim: fl.aim, fire: fl.fireT < 0.2 ? 1 - fl.fireT * 3 : 0, vy: fl.vy, ride: fl.ride ? ph.cast : null, flap: t * (fl.boost > 0 ? 17 : up ? 14 : 7.4), face: fl.back ? -1 : 1, hero: { mood: fl.mode === 'fin' ? 'happy' : undefined } }); ctx.restore();
  }
  // the wand's dial: three animals on dark glass, the chosen one big; when it goes wild, a fourth one
  function hud(st) {
    const ph = st.ph, big = wizBig(), z = big ? 1.35 : 1, t = G.clock; if (!ph.obs || ph.fl) return; const ca = G.players[ph.cast], q = ph.thorn, wild = q && q.mode === 'spin', found = q && q.mode === 'ready'; let x = Cam.sx(ca.x + ca.w / 2) + 78 * z, y = Cam.sy(ca.y) + 2 * z; if (x > W - 80 * z) x = Cam.sx(ca.x + ca.w / 2) - 78 * z;
    const need = ph.gold ? ph.goldNeed : null, sx = wild ? Math.sin(t * 50) * 2 : 0; ctx.save(); ctx.translate(x + sx, y); ctx.scale(z, z); WZA.pill(-64, -23, 128, 44, 15);
    if (found) { const k = 1 + Math.sin(t * 7) * 0.06; glow(0, -2, 52, '#ffb04a', 0.6); ctx.save(); ctx.scale(0.3 * k, 0.3 * k); dragon(-6, 8, ph.shift, { flap: t * 6 }); ctx.restore(); ctx.restore(); return; }
    WIZMORPH.shapes.forEach((s, i) => { const X = (i - 1) * 41, sel = i === ph.dial; if (need === s && Math.sin(t * 8) > 0) glow(X, -1, 24, '#ffd23f', 0.7); if (sel) bare(() => { ctx.fillStyle = 'rgba(240,206,130,0.2)'; disc(ctx, X, -1, 18); ctx.fill(); ctx.strokeStyle = '#d9a94c'; ctx.lineWidth = 2.2; ctx.stroke(); }); ctx.globalAlpha = sel ? 1 : 0.62; animal(s, X - (s === 'frog' ? 1 : 0), 9 + (s === 'bat' ? 3 : 0) + (sel ? 1 : -1), 1, '#ff8fd0', t, { k: (sel ? 0.66 : 0.5) * (s === 'fish' ? 0.86 : s === 'bat' ? 0.8 : 1), wet: true }); ctx.globalAlpha = 1; }); ctx.restore();
  }
  // (for the painters in the background: pictures that show only now and then, asked for by pictures.js)
  function all() { for (const k of [0, 1]) for (const v of [0, 1]) owlArt(k, v); for (const v of [0, 1, 2]) { for (const p of ['sit', 'leap']) frogArt(p, v); fishBody(v); fishTail(v); finArt(v); batBody(v); batWing(v); } for (const k of [0, 1]) { hangLamp(k); pikeArt(k); bearHead(k); emberEye(k); leafBit(k); snapHead(k); greatArt(k); for (let v = 0; v < 4; v++) lampOn(v, k); } snapLeaf(); burntArt(); thornArt(70, 1); thornArt(110, 2); knotArt(); chainArt(); gateTower();
    for (const id of [0, 1]) for (const f of [0, 1]) dragon(0, 0, id, { fire: f }); }
  function crooks(H) { for (const h of H) crookArt(h); }
  return { all, crooks, frogArt, backdrop, back, things, top, hud, animal, dragon, moon, nightSky, veil, lilyArt: padArt, koiArt, discArt, tassel };
})();
