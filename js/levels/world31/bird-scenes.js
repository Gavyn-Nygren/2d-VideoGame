/* Pip & Bo - The views of 31-3 Bird Attack Dash as a pen and a brush draw them (Dec 2026).
     gdnVeg   the kitchen garden in the late morning: rows of beans, cabbages like houses, a fork as tall as a mast
     gdnTop   up in the old cherry tree in the evening, the garden far below
     gdnSky   over the garden on a robin's back: beds, hedges, the pond, the village, tree tops passing under them
   They stand beside those of garden-scenes.js (GARD). A scene called 'name*' takes the place of 'name' in a drawn level. */
'use strict';

(() => {
  const K = DrawnKit, B = GARD, sky = (stops, o) => (c, w, h) => K.pure(() => QB.sky(c, w, h, stops, o))(), P = BIRD.pic;
  // a kept picture standing in the distance: the haze lies over it
  const far = (c, sp, x, y, s, haze, a) => { const k = s / (_spriteScale * (sp.k || 1)), cv = document.createElement('canvas'); cv.width = sp.width; cv.height = sp.height; const d = cv.getContext('2d'); d.drawImage(sp, 0, 0); if (a) { d.globalCompositeOperation = 'source-atop'; d.globalAlpha = a; d.fillStyle = haze; d.fillRect(0, 0, cv.width, cv.height); } Quill.raw(c).drawImage(cv, x - sp.px * k, y - sp.py * k, sp.width * k, sp.height * k); };
  const rows = (c, w, y0, y1, n, col, seed) => { const L = [], R = Brush.rng(seed); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, y = y0 + (y1 - y0) * u * u; for (let x = R(0, 60); x < w; x += R(60, 150)) L.push([x, y + R(-2, 2), x + R(26, 50), y + R(-2, 2), x + R(60, 110), y + R(-2, 2)]); } Quill.lines(c, L, 2.2, col, { smooth: true, seed, a: 0.3, b: 0.4 }); };

  Backdrop.scene('gdnVeg*', {
    sky: sky([[0, '#5f9ab8'], [0.36, '#97c0c6'], [0.62, '#d6e0c6'], [0.82, '#f2e2b2'], [1, '#eccb8e']], { sun: [770, 92, 34, '#f8dc92'], seed: 23 }),
    clouds: { n: 6, y: [56, 180], w: [150, 380], pal: { lite: '#fffaec', mid: '#e8e4d6', dark: '#afb8b8' }, speed: 5, par: 0.03 },
    layers: [
      { par: 0.04, w: 1.5, tall: 60, paint: K.at(0.44, (c, w, h, R, p) => {
        const f = Brush.ridge(41, w, 392, 12, 3); for (let i = 0; i < 9; i++) p((i + R(0.1, 0.9)) / 9 * w, 170, X => QB.tree(c, X, f(X) + 8, R(170, 260), { leaf: R.pick(['#9fb287', '#b0b98a', '#8ea888']), trunk: '#8a7e68' }, i + 41, R.pick(['oak', 'oak', 'poplar']))); B.land(c, w, h, f, '#b7bf8e', '#a9b486', '#e2dfae', 3);
        p(w * 0.26, 250, X => B.cottage(c, X, 424, 280, { wall: '#e2d0ae', roof: '#a5695a', glass: '#b0c4c2', shutter: '#8a9c8a', leaf: '#8a9a6c' }, 5, '#cfa090')); p(w * 0.72, 220, X => B.greenhouse(c, X, 430, 190, 4)); p(w * 0.5, 100, X => B.skep(c, X, 432, 84, '#c8a662', 3)); p(w * 0.93, 130, X => B.shed(c, X, 430, 130, '#a89478', '#8a7a70', 4)); B.mist(c, w, 330, 450, '#eee6c4', 0.7);
      }) },
      { par: 0.13, w: 1.8, paint: K.at(0.24, (c, w, h, R, p) => {
        GQ.planks(c, w, 352, h, 50, '#b8a07c', 24); const f = Brush.ridge(42, w, 436, 9, 3); for (let i = 0; i < 8; i++) { const x = (i + R(0.25, 0.75)) / 8 * w; p(x, 130, X => (i % 4 === 2 ? GQ.can(c, X - 20, f(x) + 14, 150, '#7f9f9c') : i % 4 === 0 ? GQ.sunflower(c, X, f(x) + 14, R(230, 290), { col: '#d8a848', stem: '#8fa468' }, i + 2) : B.beans(c, X, f(x) + 16, R(250, 310), '#8aa268', '#b86a58', i + 3))); }
        QB.hill(c, w, h, f, { top: '#b0946a', bot: '#9a8058', rim: '#e4cf9c', tex: 'grass', seed: 3 }); rows(c, w, 452, 536, 5, 'rgba(110,84,58,0.45)', 5); for (let i = 0; i < 16; i++) { const x = (i + R(0.2, 0.8)) / 16 * w; p(x, 70, X => far(c, P.lettuce(i % 2), X, f(x) + 26 + (i % 3) * 8, R(0.26, 0.36), '#cfd2a4', 0.36)); } B.mist(c, w, 400, 500, '#ece2b4', 0.5);
      }) },
      { par: 0.29, w: 2, paint: K.at(0.11, (c, w, h, R, p) => {
        const f = Brush.ridge(43, w, 464, 9, 3), hz = '#d2cf9a'; for (let i = 0; i < 9; i++) { const x = (i + R(0.25, 0.75)) / 9 * w, m = i % 4; p(x, 210, X => (m === 0 ? far(c, P.beans(i % 3), X, f(x) + 14, 0.7, hz, 0.2) : m === 1 ? far(c, P.carrot(i % 2), X, f(x) + 14, 0.62, hz, 0.18) : m === 2 ? GQ.sunflower(c, X, f(x) + 14, R(300, 370), { col: '#d8a040', stem: '#7f9650' }, i + 4) : far(c, P.cabbage(i >> 2 & 1), X, f(x) + 18, 0.6, hz, 0.18))); } p(w * 0.47, 90, X => far(c, P.fork(), X, f(w * 0.47) + 24, 0.62, hz, 0.12));
        QB.hill(c, w, h, f, { top: '#97744e', bot: '#77583c', rim: '#d8b880', tex: 'grass', seed: 5 }); rows(c, w, 480, 538, 4, 'rgba(70,44,32,0.5)', 9); GQ.moss(c, 0, w, x => f(x) + 6, 9, '#8d9a52', 5);
      }) },
      { par: 0.52, w: 2.2, paint: K.at(0.02, (c, w, h, R, p) => {
        const f = Brush.ridge(45, w, 504, 8, 3); for (let i = 0; i < 12; i++) { const x = (i + R(0.1, 0.9)) / 12 * w, m = i % 5; p(x, 150, X => (m === 0 ? far(c, P.lettuce(i % 2), X, f(x) + 14, 0.72, '#c8c48c', 0.05) : m === 2 ? far(c, P.carrot(i % 2), X, f(x) + 14, 0.46, '#c8c48c', 0.05) : m === 3 ? GQ.lion(c, X, f(x) + 12, R(90, 140), { col: '#d8a83c' }, i + 2) : GQ.tuft(c, X, f(x) + 12, R(60, 110), 6, R.pick(['#5f7f3c', '#708f44', '#547238']), i))); }
        QB.hill(c, w, h, f, { top: '#7a5a3e', bot: '#4f3828', rim: '#c29a68', tex: 'grass', seed: 7 }); GQ.moss(c, 0, w, x => f(x) + 6, 11, '#7a8c42', 9);
      }) },
    ],
    live(t, k, at) { if (k === 0) { const q = at(this.layers[0].w * W * 0.26 + 66, 172); if (q.on) B.smoke(t, q.x, q.y, 0.9); } if (k === 2) B.flutter(t, 5, 0.3, 150, 380); },
    front: [B.lens(['#4a5e2c', '#5a6e34', '#3a4c26'], 110, 7)],
  });

  // ---------- a bough of the cherry tree along (x0, y0) .. (x1, y1): big leaves on both sides, cherries hanging in pairs
  const limb = (c, x0, y0, x1, y1, t, o) => {
    const R = Brush.rng(o.seed * 17 + 3), sag = o.sag || 14, at = u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * 3.14) * sag], q = []; for (let i = 0; i <= 8; i++) q.push(...at(i / 8)); const leaf = (u, k, s) => { const [x, y] = at(u), a = s * (k % 2 ? 1 : -1) * R(0.5, 1.5) + (x1 > x0 ? 0 : 3.14); GQ.leafOn(c, x + R(-10, 10), y + R(-6, 6), R(0.7, 1.1) * o.l, a, R.pick(o.cols), k & 31, 0.5, { droop: 0.2, teeth: 0.07 }); };
    for (let k = 0; k < o.n * 0.45; k++) leaf(R(0.03, 1), k, 1); QB.limb(c, q, t, t * 0.42, o.wood, o.seed); for (let i = 1; i < 6; i++) { const [x, y] = at(i / 6), d = i & 1 ? 1 : -1; QB.limb(c, [x, y, x + 26, y + d * o.l * 0.5, x + 60, y + d * o.l * 0.8], t * 0.22, 1.6, o.wood, i); }
    for (let k = 0; k < (o.fruit || 0); k++) { const [x, y] = at(0.12 + (k + R(0.1, 0.7)) / o.fruit * 0.8), r = o.r; for (const d of [-1, 1]) { const X = x + d * r * 1.15, Y = y + r * (4.4 + (d > 0 ? 0.5 : 0)); Quill.line(c, [x, y, x + d * r * 0.4, y + r * 2, X, Y - r * 0.8], Math.max(1.2, r * 0.18), '#75803e', { smooth: true, a: 0, b: 0 }); BIRDQ.cherryOn(c, X, Y, r, k + 3 + d, false); } } for (let k = 0; k < o.n * 0.55; k++) leaf(R(0.03, 1), k + 50, 1);
  };
  // a limb of the tree from under the picture to over it, with the boughs that grow out of it: [where 0 low .. 1 high, side, length, rise]
  const crown = (c, x, h, t, lean, L, seed, o) => {
    const at = u => { const y = h + 60 - (h + 130) * u; return [x + lean * (h - y) * 0.8 + Math.sin(u * 4 + seed) * 26, y]; }, q = []; for (let i = 0; i <= 10; i++) q.push(...at(i / 10));
    L.forEach(([u, d, n, up], i) => { const [X, Y] = at(u); limb(c, X, Y, X + d * n, Y + up, o.t * (1 - u * 0.2), { seed: seed + i, l: o.l, n: Math.round(n / o.l * 9), cols: o.cols, wood: o.wood, fruit: 3 + (i + seed) % 3, r: o.r, sag: -10 }); }); QB.limb(c, q, t, t * 0.55, o.wood, seed);
    const R = Brush.rng(seed + 5); for (const [u, d] of L) { const [X, Y] = at(u); for (let i = 0; i < 4; i++) GQ.leafOn(c, X + d * (t * 0.3 + i * 12), Y + R(-14, 14), o.l * R(0.7, 1), (d > 0 ? 0 : 3.14) + R(-0.9, 0.9), R.pick(o.cols), i + seed, 0.5, { droop: 0.2, teeth: 0.07 }); }
  };
  // the garden from above: a bed as a piece of cloth with its rows, a clipped hedge round it
  const bed = (c, x, y, W2, H2, cols, n, hedge, seed) => {
    const R = Brush.rng(seed * 7 + 1), G = Quill.path(g => { g.moveTo(x - W2 * 0.475, y); g.lineTo(x + W2 * 0.475, y); g.lineTo(x + W2 * 0.515, y + H2); g.lineTo(x - W2 * 0.515, y + H2); g.closePath(); }); Quill.fill(c, G, cols[0]); const k = Quill.cut(c, G); for (let i = 0; i < n; i++) { const u = (i + 0.6) / n, yy = y + H2 * u * u * 0.94 + 2, r = 1.6 + u * H2 * 0.075; for (let X = x - W2 * 0.56; X < x + W2 * 0.56; X += r * 1.5) { const col = cols[1 + (i + (R() < 0.2 ? 1 : 0)) % (cols.length - 1)]; k.fillStyle = rgbaOf(hexOf(qMix(col, '#2c2830', 0.45)), 0.8); k.beginPath(); k.ellipse(X - r * 0.2, yy + r * 0.34, r, r * 0.5, 0, 0, 6.3); k.fill(); k.fillStyle = hexOf(qMix(col, '#fff0c4', R(0, 0.3))); k.beginPath(); k.ellipse(X, yy, r * R(0.7, 1), r * R(0.4, 0.62), 0, 0, 6.3); k.fill(); } }
    c = Quill.glue(k); Quill.ink(c, G, 1, 'rgba(70,52,50,0.6)', { seed }); if (hedge) { const t = Math.max(2.4, H2 * 0.13), dk = hexOf(qMix(hedge, '#2a2c34', 0.4)), lt = hexOf(qMix(hedge, '#f8dc94', 0.4)); for (const [x0, y0, x1, y1, a, b] of [[x - W2 * 0.482, y, x + W2 * 0.482, y, 0.7, 0.7], [x - W2 * 0.482, y, x - W2 * 0.522, y + H2, 0.7, 1.1], [x + W2 * 0.482, y, x + W2 * 0.522, y + H2, 0.7, 1.1], [x - W2 * 0.522, y + H2, x + W2 * 0.522, y + H2, 1.1, 1.1]]) { const m = Math.max(4, Math.round(Math.hypot(x1 - x0, y1 - y0) / (t * 0.62))); for (const [cl, dx, dy, s] of [[dk, -0.12, 0.3, 1], [hedge, 0, 0, 0.92], [lt, 0.2, -0.3, 0.48]]) { c.fillStyle = cl; c.beginPath(); for (let i = 0; i <= m; i++) { const u = i / m, r = t * (a + (b - a) * u) * s * (0.85 + 0.3 * hash(i, seed) % 100 / 100), X = x0 + (x1 - x0) * u + dx * t, Y = y0 + (y1 - y0) * u + dy * t; c.moveTo(X + r, Y); c.ellipse(X, Y, r, r * 0.8, 0, 0, 6.3); } c.fill(); } } }
  };
  const SKY = [[0, '#4f5a86'], [0.28, '#9a7494'], [0.5, '#d8917a'], [0.68, '#f0b97e'], [0.84, '#f8d99a'], [1, '#f6e2ae']], CLOUD = { lite: '#fde0b6', mid: '#d99a8a', dark: '#80607f' };

  Backdrop.scene('gdnTop*', {
    sky: sky(SKY, { sun: [690, 214, 46, '#fbd688'], seed: 31 }),
    clouds: { n: 6, y: [80, 280], w: [190, 440], pal: CLOUD, speed: 5, par: 0.04 },
    layers: [
      { par: 0.05, w: 1.6, tall: 40, paint: K.at(0.1, (c, w, h, R, p) => {
        const f = Brush.ridge(51, w, 428, 12, 3); for (let i = 0; i < 12; i++) p(R(0, w), 60, X => QB.tree(c, X, f(X) + 8, R(34, 66), { leaf: R.pick(['#a08c62', '#b09a68', '#94805f']), trunk: '#7a6258' }, i + 50, i % 3 ? 'oak' : 'poplar')); B.land(c, w, h, f, '#c0aa72', '#a49660', '#f0d494', 3); p(w * 0.32, 60, X => B.cottage(c, X, 452, 76, { wall: '#dcb894', roof: '#8c5450', glass: '#f8d68c', shutter: '#7c6c60', leaf: '#94835a' }, 3, '')); p(w * 0.78, 60, X => QB.house(c, X, 446, 58, { wall: '#cfa88c', roof: '#7c566a', glass: '#f8d68c', shutter: '#7c6c60' }, 5));
        const S = [['#a8a462', '#8f9a50', '#b8b468'], ['#9a7a58', '#8a9a50', '#a4ac5c'], ['#a49c5c', '#c87a70', '#e0b85c', '#f0dcb8'], ['#94744f', '#d08a48', '#8a9a50'], ['#a8a462', '#9880a8', '#b89ab0']]; for (const [n, y, H2, o] of [[11, 462, 26, 0], [8, 498, 42, 0.4]]) for (let i = 0; i < n; i++) { const W2 = w / n * 0.86, x = ((i + 0.5 + o) / n * w) % w; p(x, W2 * 0.7, X => bed(c, X, y, W2, H2, S[(i * 3 + n) % 5], 4, i % 2 ? '#74784a' : '#80804a', i + n)); } B.mist(c, w, 390, 450, '#f4cc90', 0.3);
      }) },
      { par: 0.19, w: 1.9, tall: 60, paint: K.at(0.27, (c, w, h, R, p) => { const o = { cols: ['#a09a5c', '#8f8c54', '#b8a864', '#7f844f'], wood: '#84695c', l: 58, r: 10, t: 24 }; p(w * 0.24, 430, X => crown(c, X, h, 54, 0.16, [[0.3, 1, 330, -60], [0.44, -1, 300, -40], [0.68, 1, 270, 20], [0.8, -1, 330, -10]], 3, o)); p(w * 0.74, 430, X => crown(c, X, h, 48, -0.2, [[0.24, -1, 310, -50], [0.52, 1, 330, -50], [0.74, -1, 260, 30]], 8, o)); }) },
      { par: 0.42, w: 2.4, tall: 60, paint: K.at(0.08, (c, w, h, R, p) => { const o = { cols: ['#6c7c3c', '#849048', '#5a6c38', '#9a9a4c'], wood: '#5e463c', l: 90, r: 16, t: 38 }; p(w * 0.3, 560, X => crown(c, X, h, 96, -0.24, [[0.2, 1, 430, -20], [0.82, -1, 420, 40]], 13, o)); p(w * 0.8, 560, X => crown(c, X, h, 84, 0.3, [[0.16, -1, 400, 10], [0.86, 1, 380, 50]], 19, o)); }) },
    ],
    live(t, k) { if (k === 0) BackLife.birds(t, 7, 150, 16, 'rgba(70,42,66,0.55)', 1.1); if (k === 1) B.seeds(t, 6, 0.2, 13, 0.8, 120, 440); },
  });

  Backdrop.scene('gdnSky*', {
    sky: sky(SKY, { sun: [720, 236, 50, '#fbd688'], seed: 35 }),
    clouds: { n: 6, y: [64, 270], w: [210, 500], pal: CLOUD, speed: 7, par: 0.05 },
    layers: [
      { par: 0.07, w: 1.7, tall: 40, paint: K.at(0.04, (c, w, h, R, p) => {
        const f0 = Brush.ridge(61, w, 352, 20, 3), f = Brush.ridge(62, w, 380, 5, 3); QB.hill(c, w, h, f0, { top: '#b39a86', bot: '#c0a284', rim: '#ecc49c', tex: 'grass', seed: 2 }); for (let i = 0; i < 20; i++) p(R(0, w), 40, X => QB.tree(c, X, f(X) + 6, R(24, 46), { leaf: R.pick(['#a88e64', '#b89c68', '#98845f']), trunk: '#7a6258' }, i + 60, i % 4 ? 'oak' : 'poplar')); B.land(c, w, h, f, '#bda868', '#7f8a4c', '#f0d896', 3);
        // the village: a church, a few roofs, their smoke
        p(w * 0.22, 90, X => B.cottage(c, X, 404, 84, { wall: '#dcb894', roof: '#8c5450', glass: '#f8d68c', shutter: '#7c6c60', leaf: '#94835a' }, 3, '')); for (const [u, s, r] of [[0.3, 50, '#7c566a'], [0.66, 58, '#96604e'], [0.71, 44, '#80586a'], [0.77, 52, '#8c5450']]) p(w * u, 50, X => QB.house(c, X, 398, s, { wall: '#d4ac8e', roof: r, glass: '#f8d68c', shutter: '#7c6c60' }, Math.round(u * 40)));
        p(w * 0.735, 40, X => { QB.stones(c, X - 9, 330, 18, 68, '#b8a08c', 4); Quill.form(c, Quill.path(g => { g.moveTo(X - 12, 331); g.lineTo(X, 292); g.lineTo(X + 12, 331); g.closePath(); }), '#75606e', { seed: 3 }); });
        const S = [['#8a6648', '#8f9a50', '#6f8444'], ['#96a052', '#d08a80', '#e4bc58', '#f0e0c0'], ['#9a7450', '#d08c44', '#7f9248'], ['#8a9850', '#9a80b0', '#c494ac'], ['#a4a858', '#acb060', '#bcbc6c'], ['#80604a', '#a85e6c', '#8a9850'], ['#b4ac5c', '#e4c468', '#c8a44e']], H3 = ['#66703c', '#747a40', '#5c683a'];
        for (const [n, y, H2, o] of [[17, 402, 14, 0], [13, 422, 24, 0.4], [9, 454, 38, 0.15], [6, 502, 58, 0.6]]) for (let i = 0; i < n; i++) { const W2 = w / n * 0.84, x = ((i + 0.5 + o) / n * w) % w; if (n === 9 && i === 4) continue; p(x, W2 * 0.7, X => bed(c, X, y, W2, H2, S[(i * 3 + n) % 7], n > 13 ? 3 : n > 9 ? 4 : 6, H3[(i + n) % 3], i + n * 3)); }
        // the pond with its reeds, a boat no longer than a match
        p((4.65 / 9) * w % w, 110, X => { const q = Quill.path(g => { g.moveTo(X - 96, 474); g.bezierCurveTo(X - 84, 452, X - 20, 458, X + 10, 454); g.bezierCurveTo(X + 70, 448, X + 108, 462, X + 98, 478); g.bezierCurveTo(X + 84, 496, X + 10, 490, X - 20, 493); g.bezierCurveTo(X - 70, 497, X - 104, 490, X - 96, 474); g.closePath(); }); Quill.fill(c, q, '#e8b98c'); let k = Quill.cut(c, q); const g = k.createLinearGradient(0, 454, 0, 494); g.addColorStop(0, '#f8dca4'); g.addColorStop(1, '#8a7f96'); k.fillStyle = g; k.fillRect(X - 110, 446, 220, 60); Quill.lines(k, [[X - 70, 474, X - 10, 472], [X, 482, X + 60, 480], [X - 40, 486, X + 4, 487], [X + 20, 466, X + 74, 465]], 1.4, 'rgba(255,244,214,0.8)', { a: 0.3, b: 0.3 }); c = Quill.glue(k); Quill.ink(c, q, 1.6, '#5c4a4c', { seed: 4 }); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, x0 = X + Math.cos(a) * 100, y0 = 474 + Math.sin(a) * 21; Quill.line(c, [x0, y0 + 3, x0 + R(-2, 3), y0 - R(6, 13)], 1.6, R.pick(['#66703c', '#80844a']), { a: 0, b: 0.8 }); } Quill.form(c, Quill.path(g2 => { g2.moveTo(X + 20, 472); g2.quadraticCurveTo(X + 34, 480, X + 50, 471); g2.quadraticCurveTo(X + 34, 474, X + 20, 472); g2.closePath(); }), '#96604e', { seed: 2, w: 1 }); });
        for (let i = 0; i < 18; i++) p(R(0, w), 40, X => { const y = 418 + (i % 4) * 34; QB.shadow(c, X - 8, y + 4, 16 + (i % 4) * 5, 0.28); QB.tree(c, X, y + 4, 24 + (i % 4) * 14, { leaf: R.pick(['#84813f', '#9a9248', '#727a40']), trunk: '#5c4640' }, i + 80, i % 5 ? 'oak' : 'poplar'); }); B.mist(c, w, 350, 400, '#f6cf94', 0.3);
      }) },
      { par: 0.26, w: 2, paint: K.at(0.24, (c, w, h, R, p) => { for (let i = 0; i < 5; i++) { const x = (i + R(0.2, 0.8)) / 5 * w; p(x, 230, X => QB.cloud(c, X, 120 + (i * 137) % 250, 270 + (i % 3) * 60, CLOUD, i + 9)); } }) },
      { par: 0.6, w: 2.3, paint: K.at(0.06, (c, w, h, R, p) => { for (let i = 0; i < 8; i++) { const x = (i + R(0.1, 0.9)) / 8 * w, s = 190 + (i % 3) * 46; p(x, 220, X => QB.tree(c, X, h + s * 0.62, s * 1.25, { leaf: R.pick(['#6c7638', '#848644', '#5c6a38']), trunk: '#5a443c' }, i + 31, 'oak')); } }) },
    ],
    live(t, k, at) { if (k === 0) { BackLife.birds(t, 9, 160, 18, 'rgba(70,42,66,0.55)', 1.2); for (const [u, y] of [[0.22, 330], [0.66, 350], [0.3, 352]]) { const q = at(this.layers[0].w * W * u + 14, y); if (q.on) B.smoke(t, q.x, q.y, 0.42, '#f6dcb8', 0.4); } } },
  });
})();
