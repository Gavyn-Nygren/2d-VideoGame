/* Pip & Bo - 13-4 Broomstick Race: every thing on the five courses, one painter each, drawn with the pen of js/quill.js (Dec 2026).
   BROOMart.<thing>(c, ...) paints a picture once; 0, 0 is its foot in the middle unless it says so. C0 = the course (its colours).
   What it is for: nothing on a course hangs in the air by itself. Hoops are carried by bats or hang on a rope, potions hang under
   paper sky lanterns, a log lies in the forks of two trees, bells hang in arches, a web in the fork of a tree, and a wall's upper
   half stands on the back wall of its window. The courses and the race: broomstick-race.js. The skies: broom-skies.js. */
'use strict';

const BROOMart = (() => {
  const H = HOLLOW, P = H.path, O = H.oval, TAU = Math.PI * 2, { D, BRASS, form, ink, pl, moss, vine } = GBHart, { panel, shadeX } = GBHpen, WOOD = '#6b4a34', rng = Brush.rng;
  const lines = (c, L, w, col = rgbaOf(D, 0.7), o) => Quill.lines(c, L, w, col, o || { a: 0, b: 0.2 }), clip = (c, G, fn) => { c.save(); G.on(c); c.clip(); fn(); c.restore(); };
  const fall = (c, x, y, w, h, a = 0.45) => { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(20,14,18,' + a + ')'); g.addColorStop(1, 'rgba(20,14,18,0)'); c.fillStyle = g; c.fillRect(x, y, w, h); };
  const edges = (c, w, y0, y1, k = 1.8) => lines(c, [[-w / 2, y0, -w / 2, y1], [w / 2, y0, w / 2, y1]], k, D, { a: 0, b: 0, wob: 0.4 });

  // a steep roof like a witch's hat, shingled. w = the width of the walls under it, 0, 0 = the middle of the eaves
  const roof = (c, w, h, col, seed = 1, o = {}) => {
    const e = w * 0.66, half = y => { let a = 0, b = 1; for (let i = 0; i < 14; i++) { const t = (a + b) / 2; if (6 * (1 - t) * (1 - t) - 0.48 * h * t * (1 - t) - h * t * t > y) a = t; else b = t; } const t = (a + b) / 2; return e * (1 - t) * (1 - t) + 0.4 * w * t * (1 - t); };
    const G = P([[-e, 6], [-w * 0.2, -h * 0.24, 0, -h], [w * 0.2, -h * 0.24, e, 6], [0, -7, -e, 6]]);
    form(c, G, col, { w: 2, ang: 1.4, size: [10, 34], a: 0.36, seed, mark: () => { const S = [], V = [], r0 = o.row || 12; for (let r = 0; r * r0 < h * 0.86; r++) { const y = -r * r0, b = half(y) * 1.02, q = [], n = Math.max(1, Math.round(b * 2 / r0)); for (let i = 0; i <= n * 4; i++) { const x = -b + b * 2 * i / n / 4; q.push(x, y - Math.abs(Math.cos(i / 4 * Math.PI)) * 3.6 + (1 - (x / e) * (x / e)) * -5); } S.push(q); for (let i = 0; i <= n; i++) { const x = -b + b * 2 * (i + (r & 1) * 0.5) / n; if (Math.abs(x) < b) V.push([x, y - 5, x * 0.94, y - r0 - 5]); } } lines(c, S, 1.2, rgbaOf(D, 0.6)); lines(c, V, 0.9, rgbaOf(D, 0.45)); } });
    pl(c, [2, -h + 5, w * 0.2, -h * 0.28, e - 4, 3], 1.8, 'rgba(255,232,190,0.55)', { smooth: true }); moss(c, -e * 0.9, -e * 0.2, x => 1 - (1 - (x / e) * (x / e)) * 6, 6, seed);
    if (o.top !== 0) { H.iron(c, [0, -h + 4, 0, -h - 26], 3, 3); QB.ball(c, 0, -h - 2, 4.4, BRASS, 2); if (o.top === 'cat') { const K = P([[-14, -h - 26], [-12, -h - 36, -4, -h - 35], [2, -h - 36, 5, -h - 44], [6, -h - 49], [9, -h - 46], [12, -h - 49], [13, -h - 42, 10, -h - 38], [12, -h - 30, 10, -h - 26]]); Quill.fill(c, K, '#2c2628'); ink(c, K, 1); Quill.line(c, [-13, -h - 28, -22, -h - 36, -17, -h - 46], 2.4, '#2c2628', { smooth: true, a: 0, b: 0.4 }); H.iron(c, [-18, -h - 25, 18, -h - 25], 2, 3); } else { H.iron(c, [-10, -h - 16, 12, -h - 16], 2.4, 4); QB.ball(c, 0, -h - 28, 3, BRASS, 1); } }
  };

  const A = {
    // ---------- masonry
    wall(c, w, h, top, i, C0) {
      const s = C0.stone, lite = qMix(s, '#efe2c4', 0.26); H.masonry(c, -w / 2, w / 2, -h, 0, 17, s, i * 7 + Math.round(w), { moss: 0.4 }); shadeX(c, -w / 2, -h, w, h, 0.56, 0.2); if (!i) { const g = c.createLinearGradient(0, -Math.min(h, 200), 0, 0); g.addColorStop(0, 'rgba(24,18,18,0)'); g.addColorStop(1, 'rgba(24,18,18,0.45)'); c.fillStyle = g; c.fillRect(-w / 2, -h, w, h); } edges(c, w, -h, 0);
      for (let y = -h + 58; y < -64; y += 170) SPOOK.window(c, 0, y, 14, 32, hash(Math.round(y), i) % 3 > 0, { arch: 1, sill: 0 });
      if (h > 60) { vine(c, -w * 0.38, -h + 4, Math.min(h * 0.6, 90), i + 3); vine(c, w * 0.42, -h + 6, Math.min(h * 0.4, 56), i + 6); }
      if (top) { for (let k = 0; k < 3; k++) { const X = -w / 2 - 6 + k * (w + 12 - 18) / 2; c.save(); c.translate(X, -h - 22); H.masonry(c, 0, 18, 0, 22, 11, s, k + 3); c.restore(); lines(c, [[X, -h - 22, X, -h], [X + 18, -h - 22, X + 18, -h]], 1.4, D, { a: 0, b: 0 }); panel(c, X - 2, -h - 26, 22, 6, lite, { w: 1.2 }); } moss(c, -w / 2 - 6, w / 2 + 6, () => -h - 5, 5, i + 2); }
      panel(c, -w / 2 - 8, -h - 5, w + 16, 12, lite, { w: 1.6 }); if (i) panel(c, -w / 2 - 8, -9, w + 16, 12, lite, { w: 1.6 }); fall(c, -w / 2, -h + 7, w, 10);
    },
    // the back wall of the window one flies through: it carries what is above
    opening(c, w, h, C0) {
      const s = qMix(C0.stone, '#241a18', 0.52), lite = qMix(C0.stone, '#efe2c4', 0.1); H.masonry(c, -w / 2 + 3, w / 2 - 3, -h - 6, 8, 16, s, 9); shadeX(c, -w / 2 + 3, -h - 6, w - 6, h + 14, 0.5, 0.05); fall(c, -w / 2 + 3, -h - 4, w - 6, 40, 0.6); edges(c, w - 6, -h - 6, 8, 1.5);
      for (const e of [-1, 1]) { const G = P([[e * (w / 2 - 2), -h - 4], [e * (w / 2 - 2), -h + 30], [e * w * 0.32, -h + 8, 0, -h + 4], [0, -h - 4]]); form(c, G, lite, { w: 1.2, size: [5, 14] }); }
      H.iron(c, [0, -h * 0.4, 0, -h * 0.4 - 16], 3, 3); H.iron(c, [-7, -h * 0.4 - 16, 7, -h * 0.4 - 16], 2.6, 3); H.glow(c, 0, -h * 0.4 - 26, w * 0.7, '#ffc878', 0.5);
    },
    // an oak gate on chains, spiked below. 0, 0 = its lower edge
    gate(c, h) { panel(c, -10, -h - 8, 20, h - 1, qMix(WOOD, '#241816', 0.35), { w: 1.4 }); H.pole(c, [-7, -h - 8, -7, -6], 6, WOOD, 3); H.pole(c, [7, -h - 8, 7, -6], 6, WOOD, 5); for (let y = -14; y > -h - 6; y -= 24) { panel(c, -12, y - 6, 24, 11, qMix(WOOD, '#a8805a', 0.24), { w: 1.3 }); for (const x of [-7, 7]) QB.ball(c, x, y - 0.5, 1.8, '#5a5658', 1); } for (const x of [-7, 0, 7]) { const G = P([[x - 3.2, -9], [x + 3.2, -9], [x, 5]]); Quill.fill(c, G, '#6e6a6a'); ink(c, G, 1.2); } },

    // ---------- the bell towers
    belfryBack(c, w, h, C0) {
      const s = qMix(C0.stone, '#2a201e', 0.36), x = w / 2 - 10; for (const e of [-1, 1]) { panel(c, e * x - 8, -h - 6, 16, h + 14, s, { w: 1.6 }); for (let y = -h + 16; y < 0; y += 22) lines(c, [[e * x - 8, y, e * x + 8, y + 0.8]], 1, rgbaOf(D, 0.5)); panel(c, e * x - 11, -h * 0.98, 22, 9, qMix(s, '#efe2c4', 0.2), { w: 1.2 }); QB.beam(c, e * (x - 7), -h + 40, e * (x - 34), -h + 10, 7, WOOD, 4 + e); }
      QB.beam(c, -x, -h + 6, x, -h + 6, 12, WOOD, 3); for (let i = -3; i <= 3; i++) H.iron(c, [i * (x - 8) / 3.6, 2, i * (x - 8) / 3.6, -24], 2.2, i + 5); H.iron(c, [-x + 8, -25, x - 8, -25], 3, 3);
    },
    belfryLow(c, w, h, C0) {
      const s = C0.stone, lite = qMix(s, '#efe2c4', 0.26); this.wall(c, w, h, false, 2, Object.assign({}, C0)); for (const e of [-1, 1]) for (let y = -h + 24; y < -20; y += 44) panel(c, e > 0 ? w / 2 - 15 : -w / 2 - 3, y, 18, 21, qMix(s, '#efe2c4', 0.14), { w: 1.2 });
      if (h > 150) { c.save(); c.translate(0, -h + 74); c.scale(w / 250, w / 250); GBHpen.clock(c); GBHpen.handOf(c, 44, 7); c.rotate(2.1); GBHpen.handOf(c, 30, 9); c.restore(); } else SPOOK.window(c, 0, -h + 52, 24, 40, true, { arch: 1 });
      for (const e of [-1, 0, 1]) form(c, P([[e * w * 0.42 - 6, -h + 8], [e * w * 0.42 + 6, -h + 8], [e * w * 0.42 + 4, -h + 19, e * w * 0.42 - 5, -h + 23]]), s, { w: 1.2, size: [3, 8] }); panel(c, -w * 0.62, -h - 8, w * 1.24, 17, lite, { w: 1.8 }); moss(c, -w * 0.6, w * 0.6, () => -h - 8, 7, 4); vine(c, -w * 0.5, -h + 6, 80, 5); vine(c, w * 0.52, -h + 8, 46, 9);
    },
    belfryTop(c, w, h, C0) { QB.beam(c, -w * 0.56, 2, w * 0.56, 2, 11, WOOD, 5); roof(c, w, h, C0.town[1][0], Math.round(w)); },
    // a bell on its rod: 0, 0 = what it swings on
    bellOn(c, L, s) { H.iron(c, [0, 0, 0, L + 4], 5, 3); QB.ball(c, 0, 0, 6, '#5a5658', 1); SPOOK.bell(c, 0, L, s * 1.15); },
    // what is left of a cloister: two piers and the arch the bell hangs in. h = how high the bell hangs, w from pier to pier
    arcade(c, w, h, C0, seed = 1) {
      const s = qMix(C0.stone, '#2a2422', 0.16), a = w / 2 - 13, y0 = -h + 74; GBHsky.vault(c, a, y0 + 26, y0, 70, 20, s, seed); for (const e of [-1, 1]) { const x = e * w / 2; c.save(); c.translate(x, 0); H.masonry(c, -14, 14, y0 + 24, 6, 17, s, seed + e + 4, { moss: 0.3 }); shadeX(c, -14, y0 + 24, 28, -y0 - 18, 0.5, 0.18); edges(c, 28, y0 + 24, 6, 1.7); panel(c, -20, y0 + 16, 40, 11, qMix(s, '#efe2c4', 0.24), { w: 1.4 }); panel(c, -20, -16, 40, 24, s, { w: 1.5 }); vine(c, -10, y0 + 26, 110, seed + e + 3); c.restore(); }
      for (const e of [-1, 1]) moss(c, e > 0 ? 16 : -w * 0.36, e > 0 ? w * 0.36 : -16, x => -h - 16 + x * x / a / a * 60, 6, seed + e + 2); const K = P([[-13, -h - 24], [13, -h - 24], [9, -h + 6], [-9, -h + 6]]); form(c, K, qMix(s, '#efe2c4', 0.24), { w: 1.5, size: [5, 14] }); H.iron(c, [-5, -h + 4, -5, -h + 12, 5, -h + 12, 5, -h + 4], 2.6, 3);
    },

    // ---------- the lantern strings
    lampPost(c, l) { H.pole(c, [0, 6, 1.5, -l * 0.5, 0, -l], 9, WOOD, 5); H.iron(c, [-7, -l + 14, 7, -l + 14], 3, 3); QB.ball(c, 0, -l - 4, 5, '#8a6a46', 2); moss(c, -7, 7, () => 2, 6, 3); },
    // what hangs on the string: 0, 0 = the string
    hanging(c, k, f) { if (k) { SPOOK.lantern(c, 0, 40, 1, k === 1 ? '#ffd27a' : '#ffb870'); pl(c, [0, 0, 0, 9], 1.6); } else { pl(c, [0, 0, 1, 8], 1.8, '#5a4a34', { a: 0, b: 0 }); SPOOK.pumpkin(c, 0, 24, 13, { face: f, seed: f }); } },

    // ---------- the mills
    mill(c, h, seed, C0) {
      const col = qMix(C0.town[0][seed % C0.town[0].length], '#7a5c42', 0.4), G = P([[-50, 8], [-31, -h], [31, -h], [50, 8]]), s = Quill.cut(c, G); QB.boards(s, -54, -h, 108, h + 10, col, seed, { row: 14 }); Quill.glue(s); const F = P([[-52, 10], [-46, -h * 0.24], [46, -h * 0.24], [52, 10]]); clip(c, F, () => H.masonry(c, -56, 56, -h * 0.24, 12, 15, C0.stone, seed, { moss: 0.5 })); clip(c, G, () => shadeX(c, -50, -h, 100, h + 10, 0.6, 0.2)); ink(c, G, 2.2); panel(c, -49, -h * 0.24 - 4, 98, 8, qMix(WOOD, '#a8805a', 0.2), { w: 1.4 });
      SPOOK.window(c, 0, -h * 0.74, 17, 24, true); SPOOK.window(c, -5, -h * 0.48, 18, 25, seed % 2 === 0); const K = P([[-16, 9], [-16, -h * 0.15], [-15, -h * 0.21, 0, -h * 0.21], [15, -h * 0.21, 16, -h * 0.15], [16, 9]]); form(c, K, '#5f3f2c', { w: 1.8, ang: 1.57, size: [5, 20] }); lines(c, [[-6, 8, -6, -h * 0.2], [5, 8, 5, -h * 0.2]], 1, rgbaOf(D, 0.6)); QB.ball(c, 10, -h * 0.08, 2, BRASS, 1);
      SPOOK.pumpkin(c, 34, -4, 13, { face: seed % 5, seed }); vine(c, -34, -h * 0.9, 90, seed); moss(c, -52, 52, () => 6, 8, seed);
      const R = P([[-43, 5 - h], [-36, -40 - h, 0, -44 - h], [36, -40 - h, 43, 5 - h], [0, -4 - h, -43, 5 - h]]); form(c, R, C0.town[1][1 % C0.town[1].length], { w: 2, size: [8, 26], a: 0.36, mark: () => lines(c, [1, 2, 3].map(i => { const b = 43 - i * i * 3.2; return [-b, 3 - h - i * 10, 0, -5 - h - i * 10, b, 3 - h - i * 10]; }), 1.1, rgbaOf(D, 0.55), { smooth: true }) }); QB.ball(c, 0, -h - 46, 4, BRASS, 2);
    },
    // a sail lying along +x from the hub at 0, 0
    sail(c, L) {
      const G = P([[36, 5], [L - 2, 4], [L, 27], [L * 0.6, 21, 36, 26]]); H.cloth(c, G, '#d8c8a2', { size: [10, 34], w: 1.6 }); QB.beam(c, 0, 0, L + 2, 0, 8, WOOD, 3); const N = []; for (let i = 0; i <= 6; i++) N.push([36 + (L - 38) * i / 6, -4, 36 + (L - 38) * i / 6, 27]); Quill.lines(c, N, 3.8, D, { a: 0, b: 0 }); Quill.lines(c, N, 2.2, '#8a6446', { a: 0, b: 0 }); pl(c, [36, 15, L, 15], 1.4, rgbaOf(D, 0.55));
      const q = L * 0.56; form(c, P([[q, 8], [q + 17, 7], [q + 18, 20], [q + 1, 21]]), '#8d6a46', { w: 1.1, size: [3, 10] }); lines(c, [[q - 2, 11, q + 3, 11], [q + 15, 10, q + 20, 10], [q - 1, 18, q + 4, 18], [q + 15, 17, q + 20, 17]], 1, '#efe0bc');
    },
    hub(c, clock) { SPOOK.gear(c, 0, 0, 22, 10, clock ? '#a9823f' : '#7a5638'); },

    // ---------- the great clock: a tower one flies in front of; its hands are the danger
    hand(c, L) { const G = P([[-10, -6], [L * 0.6, -5], [L * 0.62, -24, L * 0.74, -21], [L * 0.8, -20, L * 0.84, -6], [L, 0], [L * 0.84, 6], [L * 0.8, 20, L * 0.74, 21], [L * 0.62, 24, L * 0.6, 5], [-10, 6]]); form(c, G, '#5d4a34', { w: 2.4, ang: 0, size: [10, 34], a: 0.4 }); const K = O(L * 0.725, 0, L * 0.05, 9); Quill.fill(c, K, '#e8d6a4'); ink(c, K, 1.6); pl(c, [0, -3, L * 0.6, -2.4], 1.6, 'rgba(255,236,190,0.75)'); },
    clock(c, h, C0) {
      const s = C0.stone, w = 340, top = -h - 190, lite = qMix(s, '#efe2c4', 0.26); H.masonry(c, -w / 2, w / 2, top, 10, 24, qMix(s, '#2a2422', 0.14), 12, { moss: 0.3 }); shadeX(c, -w / 2, top, w, h + 200, 0.6, 0.16);
      for (const e of [-1, 1]) { const x = e > 0 ? w / 2 - 32 : -w / 2; H.masonry(c, x, x + 32, top, 10, 26, lite, 7 + e, { moss: 0.3 }); lines(c, [[x, top, x, 10], [x + 32, top, x + 32, 10]], 2, D, { a: 0, b: 0 }); } for (const x of [-64, 0, 64]) { SPOOK.window(c, x, -h + 262, 24, 46, x !== 0, { arch: 1 }); if (h > 420) SPOOK.window(c, x, -h + 370, 24, 46, x === 0, { arch: 1 }); }
      panel(c, -w / 2 - 20, top - 22, w + 40, 26, lite, { w: 2.4 }); fall(c, -w / 2, top + 4, w, 26, 0.6); for (let x = -w / 2 + 8; x < w / 2; x += 40) form(c, P([[x, top + 4], [x + 18, top + 4], [x + 15, top + 18, x + 4, top + 22]]), s, { w: 1.3, size: [4, 12] }); c.save(); c.translate(0, top - 22); roof(c, w * 1.04, 104, C0.town[1][0], 4, { row: 18 }); c.restore();
      c.save(); c.translate(0, -h); form(c, O(0, 0, 202, 202), s, { w: 2.6, size: [20, 60] }); const T = []; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; T.push([Math.cos(a) * 184, Math.sin(a) * 184, Math.cos(a) * 201, Math.sin(a) * 201]); } lines(c, T, 1.6, rgbaOf(D, 0.65), { a: 0, b: 0 }); c.scale(2.84, 2.84); GBHpen.clock(c); c.restore(); H.glow(c, 0, -h, 200, '#ffe6ac', 0.4); for (const [x, l] of [[-w / 2 + 10, 240], [-w / 2 + 44, 130], [w / 2 - 12, 190]]) GBHpen.ivy(c, x, top + 8, l, l);
    },

    // ---------- the wood
    // a dead trunk that has broken off at l; it pulls a face
    stump(c, w, l, seed, C0) {
      const [col, moss0] = C0.bark, R = rng(seed * 13 + 1); for (const e of [-1, 1]) { const y = -l * R(0.5, 0.7); QB.limb(c, [0, y + 14, e * w * 0.7, y + 2, e * w * 0.98, y - 34], w * 0.24, w * 0.1, col, seed + e + 3, { gnarl: 1 }); QB.limb(c, [e * w * 0.84, y - 6, e * w * 1.14, y - 18], w * 0.08, 2, col, seed + e, { gnarl: 1 }); }
      const t = H.trunk(c, 0, 12, w * 0.84, -l + 18, col, seed, { moss: moss0, burr: 1, lean: 0, eye: l > 150 ? l - 74 : 0, glow: '#f0d27a' }), a = t.half(1), x = t.mid(1), wood = qMix(col, '#f0cc94', 0.6), G = P([[x - a, -l + 30], [x - a * 0.96, -l + 10], [x - a * 0.6, -l - 1], [x - a * 0.34, -l + 13], [x + a * 0.06, -l - 5], [x + a * 0.36, -l + 11], [x + a * 0.68, -l + 1], [x + a, -l + 14], [x + a, -l + 30], [x, -l + 37, x - a, -l + 30]]); form(c, G, wood, { w: 1.8, ang: 1.57, size: [6, 20], a: 0.4 }); lines(c, [[x - a * 0.6, -l + 8, x - a * 0.52, -l + 28], [x - a * 0.2, -l + 12, x - a * 0.2, -l + 31], [x + a * 0.1, -l + 4, x + a * 0.14, -l + 32], [x + a * 0.6, -l + 10, x + a * 0.56, -l + 29]], 1.1, rgbaOf(D, 0.6));
      for (const [e, u, k] of [[1, 0.36, 1], [1, 0.31, 0.7], [-1, 0.27, 0.9], [1, 0.22, 0.8]]) { const X = e * t.half(u) * 0.94, Y = 12 - (l - 6) * u, b = w * 0.2 * k, F = P([[X - e * b * 0.5, Y], [X + e * b * 0.4, Y - b * 0.7, X + e * b, Y], [X + e * b * 0.4, Y + b * 0.4, X - e * b * 0.5, Y + b * 0.2]]); form(c, F, '#b98a54', { w: 1.3, ang: 0, size: [4, 12] }); pl(c, [X - e * b * 0.3, Y - b * 0.1, X + e * b * 0.8, Y - b * 0.06], 1.2, 'rgba(255,236,196,0.8)'); } vine(c, -w * 0.3, -l + 26, 70, seed);
    },
    // a dead limb that hangs down out of the leaves. 0, 0 = where it comes out, l = down to its broken end
    bough(c, w, l, seed, C0) {
      const [col, moss0] = C0.bark, wood = qMix(col, '#f0cc94', 0.6), R = rng(seed * 11 + 3); for (const [e, u] of [[-1, 0.5], [1, 0.66]]) { QB.limb(c, [e * w * 0.2, l * u - 16, e * w * 0.7, l * u + 2, e * w * 1.1, l * u + 28], w * 0.2, 3, col, seed + e, { gnarl: 1.3 }); for (let i = 0; i < 6; i++) { c.fillStyle = ['#5f6a38', '#8a7a3c', '#a8682f'][i % 3]; c.beginPath(); QB.leafTo(c, e * w * (0.8 + i * 0.06), l * u + 8 + i * 4, R(9, 14), R(0.6, 2.4), 0.42); c.fill(); } }
      const G = P([[-w * 0.36, l - 34], [-w * 0.33, l - 13], [-w * 0.18, l - 18], [-w * 0.02, l], [w * 0.1, l - 15], [w * 0.26, l - 8], [w * 0.32, l - 34]]); form(c, G, wood, { w: 1.7, ang: 1.57, size: [6, 18], a: 0.4 }); lines(c, [[-w * 0.2, l - 34, -w * 0.2, l - 20], [0, l - 34, -w * 0.02, l - 8], [w * 0.18, l - 32, w * 0.2, l - 13]], 1, rgbaOf(D, 0.6)); QB.limb(c, [0, -24, w * 0.05, l * 0.3, -w * 0.05, l * 0.7, 0, l - 26], w * 1.02, w * 0.74, col, seed + 5, { gnarl: 0.9 });
      const L = []; for (let i = 0; i < l / 9; i++) { const y = R(0, l - 50), x = R(-0.36, 0.36) * w; L.push([x, y, x + R(-3, 3), y + R(8, 16), x + R(-3, 3), y + R(20, 44)]); } lines(c, L, 1.3, rgbaOf(D, 0.55), { smooth: true, a: 0.2, b: 0.2 }); const y1 = l * 0.45; for (const [cl, m] of [[qMix(moss0, '#161c18', 0.45), 1], [moss0, 0.7], [qMix(moss0, '#f0e6a0', 0.35), 0.3]]) { c.fillStyle = cl; c.beginPath(); for (let i = 0; i < l * 0.9 * m; i++) QB.leafTo(c, R(-0.5, -0.1) * w, R(-0.1, 0.9) * l, R(4, 8), R(0.8, 2.3), 0.5); c.fill(); } for (const [x, u, k] of [[-0.3, 0.3, 90], [0.3, 0.2, 120], [0.05, 0.6, 70]]) vine(c, x * w, y1 * u * 2, k, seed + k);
    },
    // the leaves of the wood's roof: a piece 420 wide that lies over its neighbours. 0, 0 = the middle of its lower edge
    canopy(c, seed) {
      const R = rng(seed * 17 + 5), f = x => -16 - Math.cos(x / 210 * Math.PI) * 14 * (seed & 1 ? 1 : -0.6) - Math.sin(x * 0.05 + seed) * 7; Quill.fill(c, P([[-232, -430], [232, -430], [232, -60], [160, -34, 80, -40], [0, -26, -90, -42], [-170, -34, -232, -60]]), '#23291b'); for (let i = 0; i < 9; i++) { const x = R(-190, 190); QB.limb(c, [x, -442, x + R(-30, 30), -240, x + R(-90, 90), f(x) - R(20, 60)], R(12, 24), 3, '#453a2c', i + seed, { gnarl: 1.2 }); }
      for (const [cl, n, d, l0, l1] of [['#2c3520', 520, 360, 16, 28], ['#3f4c29', 420, 190, 14, 25], ['#5a6834', 330, 100, 12, 22], ['#7d8844', 170, 56, 11, 19], ['#a8a457', 60, 34, 9, 15]]) { c.fillStyle = cl; c.beginPath(); for (let i = 0; i < n; i++) { const x = R(-222, 222); QB.leafTo(c, x, f(x) - Math.pow(R(), 1.3) * d, R(l0, l1), R(0.5, 2.6), 0.42); } c.fill(); } const L = []; for (let i = 0; i < 70; i++) { const x = R(-216, 216), y = f(x) - R(0, 60), a = R(0.8, 2.3), l = R(9, 16); L.push([x, y, x + Math.cos(a) * l, y + Math.sin(a) * l]); } lines(c, L, 0.8, rgbaOf(D, 0.5)); for (let i = 0; i < 6; i++) { const x = R(-190, 190); vine(c, x, f(x) - 14, R(36, 100), seed + i * 3); }
    },
    // the tree a log lies on: it goes up behind it (front: the prong and the ropes in front of it). l = up to the log's lower side
    crutch(c, l, C0, front) {
      const [col, moss0] = C0.bark; if (front) { QB.limb(c, [-4, -l + 40, 20, -l + 4, 22, -l - 44], 26, 13, col, 9, { gnarl: 1 }); QB.limb(c, [21, -l - 30, 40, -l - 58], 8, 3, col, 4, { gnarl: 1 }); for (const y of [-l + 12, -l + 20]) H.rope(c, [-24, y - 4, 0, y + 3, 26, y - 5], 4, '#a98f62', y | 0); return; }
      H.trunk(c, 0, 12, 46, -l - 20, col, 8, { moss: moss0, burr: 2, lean: 0 }); QB.limb(c, [-2, -l - 6, -22, -l - 120, -30, -l - 236], 30, 9, col, 5, { gnarl: 1 }); QB.limb(c, [-26, -l - 190, 4, -l - 226, 20, -l - 262], 9, 2, col, 6, { gnarl: 1.3 }); QB.limb(c, [-29, -l - 214, -58, -l - 250], 7, 2, col, 7, { gnarl: 1.3 });
    },
    // a hollow log, its left end at 0, 0 (the middle of the hole): the inside, and the near rims
    logIn(c, L, w, C0) {
      const [col] = C0.bark, dk = qMix(col, '#17110f', 0.62), G = P([[6, -w - 6], [L - 6, -w - 6], [L - 6, w + 6], [6, w + 6]]), g = c.createLinearGradient(0, -w, 0, w); g.addColorStop(0, qMix(dk, '#0e0a0a', 0.6)); g.addColorStop(0.6, dk); g.addColorStop(1, qMix(dk, '#0e0a0a', 0.3)); G.on(c); c.fillStyle = g; c.fill(); for (const e of [0, 1]) { const q = c.createLinearGradient(e ? L : 0, 0, e ? L - 110 : 110, 0); q.addColorStop(0, 'rgba(226,214,160,0.34)'); q.addColorStop(1, 'rgba(226,214,160,0)'); c.fillStyle = q; c.fillRect(6, -w - 4, L - 12, w * 2 + 8); }
      const R = rng(L), S = [], T = []; for (let i = 0; i < L / 5; i++) { const x = R(8, L - 110), y = R(-w, w), l = R(40, 120); (i % 3 ? S : T).push([x, y, x + l * 0.5, y + R(-4, 4), x + l, y + R(-2, 2)]); } lines(c, S, 1.4, 'rgba(12,8,8,0.6)', { smooth: true, a: 0.2, b: 0.2 }); lines(c, T, 1.2, rgbaOf(qMix(col, '#e8c890', 0.5), 0.4), { smooth: true, a: 0.2, b: 0.2 });
      for (let i = 0; i < 4; i++) { const x = L * (0.14 + i * 0.24) + R(-14, 14), q = R(9, 15); form(c, O(x, R(-20, 26), q, q * 1.25), dk, { w: 1.2, size: [4, 10] }); } for (let i = 0; i < 8; i++) { const x = R(0.06, 0.94) * L, s = R(14, 26); H.glow(c, x, w - s * 0.5, s * 1.4, '#f0c880', 0.35); QB.mushroom(c, x, w + 4, s, { cap: i & 1 ? '#b9743e' : '#c79a58' }, i); }
    },
    logOut(c, L, w, C0) {
      const [col, moss0] = C0.bark, R = rng(L + 3), wood = qMix(col, '#f0cc94', 0.55); for (const s of [-1, 1]) { const y = s * (w + 12), G = P([[3, y - 15], [L / 2, y - 15 + s * 4, L - 3, y - 15], [L + 6, y, L - 3, y + 15], [L / 2, y + 15 + s * 4, 3, y + 15], [-6, y, 3, y - 15]]); form(c, G, s < 0 ? qMix(col, '#e8c890', 0.16) : qMix(col, '#1c1412', 0.2), { w: 2, ang: 0, size: [12, 46], a: 0.4, seed: 4 + s }); const S = [], T = []; for (let i = 0; i < L / 6; i++) { const x = R(4, L - 80), Y = y + R(-12, 12), l = R(24, 76); (i % 3 ? S : T).push([x, Y, x + l * 0.4, Y + R(-3, 3), x + l, Y + R(-1, 1)]); } lines(c, S, 1.6, rgbaOf(D, 0.6), { smooth: true, a: 0.2, b: 0.3 }); lines(c, T, 1.1, rgbaOf(wood, 0.6), { smooth: true, a: 0.2, b: 0.3 }); }
      for (const x of [5, L - 5]) { const E = O(x, 0, 12, w + 14); ink(c, E, 9.4, D); ink(c, E, 6.4, wood); ink(c, O(x, 0, 9.6, w + 11), 1, rgbaOf(D, 0.6)); ink(c, O(x, 0, 14, w + 16), 1.1, rgbaOf('#fff0cc', 0.5)); }
      moss(c, 6, L - 6, x => -w - 26 + Math.sin(x * 0.03) * 2, 13, 6, [qMix(moss0, '#161c18', 0.45), moss0, qMix(moss0, '#f0e6a0', 0.4)]); for (const u of [0.18, 0.42, 0.74]) QB.fern(c, L * u, -w - 24, 34 + u * 10, { leaf: '#66753c' }, u * 20 | 0); for (const u of [0.3, 0.6]) QB.mushroom(c, L * u, -w - 24, 22, { cap: '#a9683a' }, u * 9 | 0); for (let i = 0; i < 9; i++) vine(c, R(0.05, 0.95) * L, w + 24, R(30, 74), i + 4);
    },
    // a dead tree with a web in its fork. h = up to the middle of the web, r = the web
    webTree(c, h, r, C0) {
      const [col, moss0] = C0.bark; H.trunk(c, 0, 12, 28, -h + r * 1.28, col, r, { moss: moss0, burr: 1, lean: 0 }); for (const e of [-1, 1]) { QB.limb(c, [0, -h + r * 1.5, e * r * 0.8, -h + r * 1.06, e * r * 1.16, -h + r * 0.2, e * r * 1.08, -h - r * 0.7, e * r * 0.72, -h - r * 1.24], 20, 4, col, r + e, { gnarl: 1 }); QB.limb(c, [e * r * 1.14, -h - r * 0.2, e * r * 1.5, -h - r * 0.7, e * r * 1.62, -h - r * 1.1], 7, 2, col, r + e + 4, { gnarl: 1.2 }); QB.limb(c, [e * r * 1.02, -h + r * 0.7, e * r * 1.46, -h + r * 0.4], 7, 2, col, r + e + 6, { gnarl: 1.2 }); }
    },
    web(c, r) { lines(c, [0.2, 0.9, 2.2, 2.9, 3.6, 5.8, 1.57].map(q => [Math.cos(q) * r * 0.9, Math.sin(q) * r * 0.9, Math.cos(q) * r * 1.18, Math.sin(q) * r * 1.18]), 1, 'rgba(240,236,222,0.85)', { a: 0, b: 0 }); SPOOK.web(c, 0, 0, r * 1.12, 0, 6.283, 13); QB.ball(c, r * 0.24, r * 0.16, 5, '#3a3032', 2); lines(c, [[r * 0.24 - 3, r * 0.16, r * 0.24 - 9, r * 0.16 - 6, r * 0.24 - 11, r * 0.16 + 3], [r * 0.24 + 3, r * 0.16, r * 0.24 + 9, r * 0.16 - 6, r * 0.24 + 11, r * 0.16 + 3], [r * 0.24 - 3, r * 0.16 + 2, r * 0.24 - 8, r * 0.16 + 9], [r * 0.24 + 3, r * 0.16 + 2, r * 0.24 + 8, r * 0.16 + 9]], 1.3, D); },
    // an owl on the wing: f of 8 drawings of one beat
    owl(c, s, f) {
      const u = Math.sin(f / 8 * TAU), W = e => P([[e * s * 0.34, -s * 0.34], [e * s * 1.1, -s * 0.95 - u * s * 0.66, e * s * 1.95, -s * 0.12 - u * s * 0.84], [e * s * 1.7, s * 0.1 - u * s * 0.66, e * s * 1.52, s * 0.02 - u * s * 0.52], [e * s * 1.4, s * 0.3 - u * s * 0.44, e * s * 1.18, s * 0.14 - u * s * 0.3], [e * s * 1.04, s * 0.44 - u * s * 0.2, e * s * 0.8, s * 0.26 - u * s * 0.12], [e * s * 0.6, s * 0.46, e * s * 0.36, s * 0.34]]); for (const e of [-1, 1]) { form(c, W(e), e > 0 ? '#9c7a56' : '#7f6246', { w: 1.6, ang: e > 0 ? 0.7 : 2.4, size: [6, 18], a: 0.4 }); lines(c, [1, 2, 3, 4].map(i => [e * s * (0.5 + i * 0.12), -s * 0.24 - u * s * 0.1 * i, e * s * (0.66 + i * 0.24), s * 0.16 - u * s * 0.15 * i]), 1.1, rgbaOf(D, 0.55)); }
      const B = P([[-s * 0.62, -s * 0.98], [0, -s * 0.66, s * 0.62, -s * 0.98], [s * 0.86, s * 0.1, s * 0.4, s * 0.78], [0, s, -s * 0.4, s * 0.78], [-s * 0.86, s * 0.1, -s * 0.62, -s * 0.98]]); form(c, B, '#a08058', { w: 1.8, ang: 1.5, size: [6, 18], a: 0.38 }); const T = O(0, s * 0.34, s * 0.38, s * 0.44); Quill.fill(c, T, '#e0cba0'); lines(c, [0, 1, 2, 3, 4, 5, 6].map(i => [-s * 0.22 + (i % 3) * s * 0.2, s * (0.1 + Math.floor(i / 3) * 0.2), -s * 0.14 + (i % 3) * s * 0.2, s * (0.18 + Math.floor(i / 3) * 0.2), -s * 0.06 + (i % 3) * s * 0.2, s * (0.1 + Math.floor(i / 3) * 0.2)]), 1.2, '#8a6a46', { smooth: true });
      for (const e of [-1, 1]) { const E = O(e * s * 0.29, -s * 0.38, s * 0.31, s * 0.31); Quill.fill(c, E, '#e8d8b0'); lines(c, [0, 1, 2, 3, 4, 5, 6, 7].map(i => [e * s * 0.29 + Math.cos(i * 0.785) * s * 0.23, -s * 0.38 + Math.sin(i * 0.785) * s * 0.23, e * s * 0.29 + Math.cos(i * 0.785) * s * 0.3, -s * 0.38 + Math.sin(i * 0.785) * s * 0.3]), 0.8, rgbaOf(D, 0.5)); ink(c, E, 1.1); Quill.fill(c, O(e * s * 0.27, -s * 0.38, s * 0.2, s * 0.2), '#d9962e'); ink(c, O(e * s * 0.27, -s * 0.38, s * 0.2, s * 0.2), 0.9); Quill.fill(c, O(e * s * 0.23, -s * 0.37, s * 0.1, s * 0.11), '#1a1214'); Quill.fill(c, O(e * s * 0.23 + 1, -s * 0.42, s * 0.035, s * 0.035), '#fff8e4'); }
      const N = P([[-s * 0.1, -s * 0.26], [s * 0.1, -s * 0.26], [0, 0]]); Quill.fill(c, N, '#c88a3a'); ink(c, N, 1); for (const e of [-1, 1]) lines(c, [[e * s * 0.16, s * 0.84, e * s * 0.1, s * 1.02], [e * s * 0.16, s * 0.84, e * s * 0.24, s * 1.0]], 2.2, '#b5803a');
    },

    // ---------- the fair ground of the last course: a pumpkin head on a spring in a box
    jackBox(c) { QB.crate(c, 0, 6, 74, { wood: '#8a5a3c' }); for (const x of [-22, 22]) form(c, P([[x - 7, -24], [x, -36], [x + 7, -24], [x, -12]]), x < 0 ? '#c99a4a' : '#a8483a', { w: 1.2, size: [3, 10] }); form(c, P([[-38, -66], [-46, -98, -52, -108], [-60, -104], [-52, -88, -40, -62]]), '#7a4e34', { w: 1.6, size: [6, 18] }); H.iron(c, [38, -34, 52, -34, 52, -48], 3.4, 3); QB.ball(c, 52, -50, 5, '#a8483a', 2); moss(c, -40, 40, () => 2, 6, 5); },
    // one coil of the spring
    coil(c, front) { // one turn of a spring, from (-15, 0) round to (-15, 24): the half that is seen in front, or the one behind
      const q = []; for (let i = 0; i <= 14; i++) { const u = i / 14 * Math.PI; q.push((front ? -15 : 15) * Math.cos(u), front ? 12 * i / 14 + Math.sin(u) * 4 : 12 + 12 * i / 14 - Math.sin(u) * 4); } const L = (w, col, d = 0) => Quill.line(c, q.map((v, i) => (i & 1 ? v + d : v)), w, col, { a: 0, b: 0, wob: 0, smooth: true });
      if (front) { L(6, D); L(3.8, '#9a9288'); L(1.1, '#efe6d0', -0.9); } else { L(5.4, D); L(3.2, '#5f5a58'); }
    },
    jack(c, s, f) { SPOOK.pumpkin(c, 0, 0, s, { face: f, seed: s + f }); form(c, P([[-s * 0.7, s * 0.72], [-s * 0.4, s * 1.16], [-s * 0.14, s * 0.84], [s * 0.1, s * 1.2], [s * 0.34, s * 0.84], [s * 0.62, s * 1.12], [s * 0.74, s * 0.7], [0, s * 1.0, -s * 0.7, s * 0.72]]), '#a8483a', { w: 1.3, size: [4, 12] }); },

    // ---------- up in the storm: 3 the grumpy cloud, 7 the pad below that the lightning strikes
    thunder(c, s) { c.save(); c.scale(1, 1.3); QB.cloud(c, 0, 26, 150, s === 3 ? { lite: '#a49a90', mid: '#5c5450', dark: '#28242a' } : { lite: '#857a72', mid: '#443e40', dark: '#1e1b20' }, s === 3 ? 6 : 4); c.restore(); },

    // ---------- what one catches
    // a flask of something, hanging under a paper sky lantern. 0, 0 = the middle of the flask
    potion(c, col) {
      const lamp = P([[-9, -40], [-17, -50, -15, -66], [-12, -78, 0, -79], [12, -78, 15, -66], [17, -50, 9, -40]]), paper = qMix(col, '#f0d8a4', 0.62), g = c.createRadialGradient(0, -46, 2, 0, -58, 26); H.glow(c, 0, -56, 34, '#ffd894', 0.4); g.addColorStop(0, '#fff3cc'); g.addColorStop(0.55, paper); g.addColorStop(1, qMix(paper, '#5a3020', 0.35)); lamp.on(c); c.fillStyle = g; c.fill(); lines(c, [[-5, -40, -8, -58, -4, -78], [5, -40, 8, -58, 4, -78], [-15, -58, 0, -55, 15, -58]], 0.8, rgbaOf('#5a3020', 0.6), { smooth: true, a: 0, b: 0 }); ink(c, lamp, 1.3); panel(c, -9.6, -42, 19.2, 3.6, WOOD, { w: 0.9 }); lines(c, [[-8, -38, -2, -25], [8, -38, 2, -25]], 1.1, '#3a2a22', { a: 0, b: 0 });
      const F = P([[-5, -18], [5, -18], [5, -9], [19, -2, 16, 18, 0, 18], [-16, 18, -19, -2, -5, -9]]); Quill.fill(c, F, '#c9ccc0'); clip(c, F, () => { const q = c.createLinearGradient(0, -3, 0, 18); q.addColorStop(0, qMix(col, '#fff2cc', 0.42)); q.addColorStop(1, qMix(col, '#2a1418', 0.24)); c.fillStyle = q; c.fillRect(-20, -1, 40, 22); lines(c, [[-17, -1, 0, 1, 17, -1]], 1.2, 'rgba(255,250,228,0.9)', { smooth: true, a: 0, b: 0 }); for (const [x, y, r] of [[-5, 7, 2.2], [4, 11, 1.7], [2, 4, 1.3]]) Quill.fill(c, O(x, y, r, r), 'rgba(255,250,230,0.8)'); }); ink(c, F, 1.6); pl(c, [-10, -1, -12, 6, -8, 13], 1.8, 'rgba(255,255,246,0.9)', { smooth: true }); panel(c, -5.4, -25, 10.8, 8, '#a87a4c', { w: 1.2 }); lines(c, [[-6, -14, 6, -14]], 1.6, '#7d3a34', { a: 0, b: 0 });
    },
    // a hoop of plaited straw seen from the side, half of it (part -1 the far half, 1 the near one)
    ring(c, part, col) {
      const q = (k, ph) => { const o = []; for (let i = 0; i <= 26; i++) { const u = i / 26, a = part < 0 ? Math.PI / 2 + u * Math.PI : -Math.PI / 2 + u * Math.PI, w = Math.sin(u * Math.PI * 7 + ph) * k; o.push(Math.cos(a) * (14 + w), Math.sin(a) * (45 + w)); } return o; }, dim = part < 0 ? 0.3 : 0, straw = qMix(qMix('#e0b050', col, 0.3), '#3a2418', dim); Quill.line(c, q(0, 0), 9.4, D, { a: 0, b: 0, smooth: true }); Quill.line(c, q(0, 0), 7, straw, { a: 0, b: 0, smooth: true }); Quill.line(c, q(2.2, 0), 1.8, qMix(straw, '#fff2c4', 0.6), { a: 0, b: 0, smooth: true }); Quill.line(c, q(2.2, 3.14), 1.4, qMix(straw, '#5a3418', 0.6), { a: 0, b: 0, smooth: true });
      if (part > 0) { for (const s of [-1, 1]) SPOOK.pumpkin(c, 0, s * 47, 8.6, { face: 0 }); for (const y of [-24, 0, 24]) { const x = Math.sqrt(1 - y * y / 2025) * 14; panel(c, x - 5, y - 3, 10, 6, '#a8483a', { w: 1 }); } H.iron(c, [0, -55, 0, -60], 2, 3); }
    },

    // ---------- the finish: a pumpkin as big as a house on its bed of straw, its mouth wide open at 0, 0
    home(c, part) {
      const n = 9, X = u => -168 + 336 * u, M = Quill.path(g => { g.moveTo(X(0), -34); for (let i = 1; i <= n * 2; i++) { const u = i / n / 2; g.lineTo(X(u), -34 - Math.sin(u * 3.1416) * 62 + (i % 2 ? 24 : 0)); } for (let i = n * 2; i >= 0; i--) { const u = i / n / 2; g.lineTo(X(u), -20 + Math.sin(u * 3.1416) * 134 - (i % 2 ? 24 : 0)); } g.closePath(); });
      if (part < 0) { const G = O(0, 14, 176, 116), g = c.createRadialGradient(0, 26, 8, 0, 20, 176); g.addColorStop(0, '#fff6d4'); g.addColorStop(0.45, '#f2c266'); g.addColorStop(1, '#a8521f'); G.on(c); c.fillStyle = g; c.fill(); const S = []; for (let i = 0; i < 22; i++) { const x = -160 + i * 15; S.push([x, -90 + Math.abs(x) * 0.5, x * 1.04, 10, x * 0.96, 118 - Math.abs(x) * 0.5]); } lines(c, S, 1.6, 'rgba(140,66,22,0.4)', { smooth: true, a: 0.2, b: 0.2 }); for (const [x, h] of [[-60, 34], [-20, 50], [30, 42], [70, 28]]) { SPOOK.candle(c, x, 104, h); H.glow(c, x, 96 - h, 50, '#fff0c0', 0.5); SPOOK.flame(c, x, 103 - h, 15, x); } return; }
      SPOOK.pumpkin(c, 0, -30, 260, { face: -1, seed: 3 }); const flesh = '#dfa24c', E = [-1, 1].map(e => P([[e * 34, -118], [e * 86, -206], [e * 142, -112], [e * 88, -96, e * 34, -118]])); for (const G of [M, ...E]) { ink(c, G, 22, D); ink(c, G, 17, flesh); ink(c, G, 7, qMix(flesh, '#fff0c0', 0.5)); } c.save(); c.globalCompositeOperation = 'destination-out'; M.on(c); c.fill(); c.restore(); ink(c, M, 3, '#5a2a12'); for (const [i, G] of E.entries()) { const x = (i ? 1 : -1) * 86, g = c.createRadialGradient(x, -128, 4, x, -140, 72); g.addColorStop(0, '#fff6d4'); g.addColorStop(0.6, '#f4c868'); g.addColorStop(1, '#c9762a'); G.on(c); c.fillStyle = g; c.fill(); ink(c, G, 3, '#5a2a12'); }
    },
    // what it stands on: a knoll with straw, small pumpkins, candles and a sign. 0, 0 = the ground under its middle, h = up to its foot
    knoll(c, h) {
      const f = x => -h * Math.pow(Math.max(0, Math.cos(clamp(x / 420, -1, 1) * 1.5708)), 0.8) - 12, G = Quill.path(g => { g.moveTo(-430, 60); for (let x = -426; x <= 426; x += 12) g.lineTo(x, f(x)); g.lineTo(430, 60); g.closePath(); }); form(c, G, '#5d4c38', { w: 2.2, size: [20, 70], a: 0.4, turn: 0.4 }); const R = rng(8); for (let i = 0; i < 30; i++) { const x = R(-360, 360), r = R(3, 8); form(c, O(x, f(x) + R(16, 70), r * 1.3, r), i % 2 ? '#8d857a' : '#776c60', { w: 0.9, size: [3, 8] }); } moss(c, -420, 420, f, 18, 6);
      for (const [cl, n] of [['#8a6a34', 420], ['#c09a4e', 420], ['#e6cb84', 220]]) { const L = []; for (let i = 0; i < n; i++) { const x = R(-345, 345), a = R(-0.5, 0.5) + (R() < 0.5 ? 3.14 : 0), l = R(14, 40), y = f(x) - R(-10, 26) * (1 - Math.abs(x) / 380); L.push([x, y, x + Math.cos(a) * l, y + Math.sin(a) * l * 0.6 + 3]); } lines(c, L, 2, cl, { a: 0.1, b: 0.4 }); }
      for (const [x, r, k] of [[-310, 24, 1], [-262, 17, 2], [282, 26, 3], [334, 16, 0], [-352, 14, 4]]) SPOOK.pumpkin(c, x, f(x) - r * 0.6, r, { face: k, seed: k + 3 }); for (const x of [-226, -212, 236, 250]) { const s = 20 + (x & 7); SPOOK.candle(c, x, f(x) + 2, s); SPOOK.flame(c, x, f(x) + 1 - s, 9, x); }
      const sx = -392, sy = f(sx) + 6; for (const e of [-24, 24]) H.pole(c, [sx + e, sy + 8, sx + e, sy - 92], 7, WOOD, 3 + e); QB.boards(c, sx - 46, sy - 90, 92, 34, '#8a6446', 5, { row: 80 }); H.word(c, 'FINISH', sx, sy - 65, 25, '#33211a', 82);
    },
  };
  // every painter works with the plain pen and pure colours, wherever it is called from
  const B = {}; for (const k in A) B[k] = (c, ...a) => GBHart.pen(q => A[k](q, ...a))(c); return B;
})();
