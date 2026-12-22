/* Pip & Bo - 41-3 Paper Dragon Flight: the painted room. Drawing only (three.js through K3D, inside the functions).

   The Reader's attic is a child's bedroom somebody painted by hand, one wall after the other: a land of evening hills with
   a castle, balloons and a sleeping dragon on the walls, a cream panelling below it, and on the sloping ceiling a night
   sky with stickers that glow in the dark (the stars, three constellations: the Dragon, the Teacup and Mog the cat).
   POPDRAGON_MURAL.wall(k)     the wall picture k (0 the long back wall, 1 the left side, 2 the right side, 3 the front)
   POPDRAGON_MURAL.ceiling()   { map, glow }: the boards, and what glows by itself on them
   POPDRAGON_MURAL.UNIT        pixels per unit of the room; a wall picture is WALLH units tall from the floor up
   Everything is painted once into a picture (js/brush.js has the painters) and lit by the room like the rest. */
'use strict';

const POPDRAGON_MURAL = (function () {
  const M = { UNIT: 5, WALLH: 236, DADO: 31 };
  const SKY = [[0, '#3c5c96'], [0.34, '#6d92c4'], [0.6, '#b9cfe0'], [0.78, '#f4dcc0'], [0.9, '#f6c79a'], [1, '#f6c79a']];
  const star = (c, x, y, r, n = 5, k = 0.45, turn = -Math.PI / 2) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = turn + i * Math.PI / n, q = i % 2 ? r * k : r; if (i) c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); else c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };

  // a hot-air balloon in stripes, r px from its middle to its side
  function balloon(c, x, y, r, a, b) {
    c.save(); c.translate(x, y);
    const body = () => { c.beginPath(); c.moveTo(-r * 0.24, r * 1.32); c.bezierCurveTo(-r * 0.5, r * 0.86, -r, r * 0.6, -r, 0); c.arc(0, 0, r, Math.PI, 0); c.bezierCurveTo(r, r * 0.6, r * 0.5, r * 0.86, r * 0.24, r * 1.32); c.closePath(); };
    body(); c.fillStyle = a; c.fill(); c.save(); body(); c.clip();
    c.fillStyle = b; for (const k of [-0.72, 0, 0.72]) { c.beginPath(); c.ellipse(k * r, r * 0.1, r * (0.22 - Math.abs(k) * 0.08), r * 1.4, -k * 0.3, 0, 6.3); c.fill(); }
    const g = c.createRadialGradient(r * 0.4, -r * 0.45, 0, 0, 0, r * 1.5); g.addColorStop(0, 'rgba(255,255,240,0.45)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(30,30,80,0.35)'); c.fillStyle = g; c.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.8);
    c.restore();
    c.strokeStyle = '#6a4a38'; c.lineWidth = Math.max(1.4, r * 0.04); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * r * 0.22, r * 1.32); c.lineTo(s * r * 0.17, r * 1.7); c.stroke(); }
    c.fillStyle = '#a8703f'; rrOn(c, -r * 0.22, r * 1.68, r * 0.44, r * 0.32, r * 0.07); c.fill(); c.fillStyle = '#d9a468'; c.fillRect(-r * 0.25, r * 1.66, r * 0.5, r * 0.09);
    c.restore();
  }
  // a castle on a hill: s = its height in px
  function castle(c, x, y, s) {
    const B = Brush, wall = { mid: '#e6dcc8', lite: '#f8f0de', dark: '#bfae9c', roof: '#d9695f' };
    for (const [dx, h, seed] of [[-0.42, 0.62, 3], [0.46, 0.7, 5], [-0.16, 0.86, 7], [0.2, 1, 9]]) B.tower(c, x + dx * s, y, h * s, wall, seed);
    B.stones(c, x - s * 0.44, y - s * 0.3, s * 0.92, s * 0.32, '#dccfba', 4, { round: 0.2, moss: 0 });
    c.fillStyle = '#7a5038'; c.beginPath(); c.moveTo(x - s * 0.07, y); c.lineTo(x - s * 0.07, y - s * 0.12); c.arc(x, y - s * 0.12, s * 0.07, Math.PI, 0); c.lineTo(x + s * 0.07, y); c.fill();
  }
  // a dragon asleep round a hilltop, its smoke in hearts
  function sleeper(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s / 100, s / 100);
    const g = c.createLinearGradient(0, -70, 0, 10); g.addColorStop(0, '#8fd08a'); g.addColorStop(1, '#4b9a78'); c.fillStyle = g;
    c.beginPath(); c.moveTo(-120, 4); c.bezierCurveTo(-150, -10, -158, -34, -138, -44); c.bezierCurveTo(-128, -30, -118, -22, -96, -24); c.bezierCurveTo(-70, -78, 20, -86, 52, -36); c.bezierCurveTo(66, -58, 104, -62, 122, -40); c.bezierCurveTo(140, -34, 150, -16, 134, -4); c.bezierCurveTo(110, 8, 60, 6, 40, 4); c.closePath(); c.fill();
    c.fillStyle = '#f6dfa0'; c.beginPath(); c.ellipse(-22, -8, 58, 14, 0, Math.PI, 0); c.fill();
    c.fillStyle = '#f2a65e'; for (let i = 0; i < 7; i++) { const u = i / 6, X = -86 + u * 128, Y = -34 - Math.sin(Math.PI * (0.18 + u * 0.72)) * 36; c.beginPath(); c.moveTo(X - 9, Y + 6); c.lineTo(X, Y - 14); c.lineTo(X + 10, Y + 5); c.fill(); }
    c.strokeStyle = '#2c5a50'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.arc(106, -30, 8, 0.25, Math.PI - 0.25); c.stroke(); c.beginPath(); c.arc(130, -16, 2, 0, 6.3); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.85)'; [[152, -40, 7], [168, -62, 10], [190, -92, 14]].forEach(([X, Y, r]) => { c.beginPath(); c.moveTo(X, Y + r); c.bezierCurveTo(X - r * 1.9, Y - r * 0.4, X - r * 0.8, Y - r * 1.5, X, Y - r * 0.5); c.bezierCurveTo(X + r * 0.8, Y - r * 1.5, X + r * 1.9, Y - r * 0.4, X, Y + r); c.fill(); });
    c.restore();
  }
  // old boards under the paint: a seam every 26 units, a little grain and a few worn patches
  function worn(c, w, h, seed, up = true) {
    const R = Brush.rng(seed), step = 26 * M.UNIT, n = Math.ceil((up ? w : h) / step);
    for (let i = 0; i < n; i++) {
      const at = i * step; c.fillStyle = 'rgba(40,24,40,0.3)'; if (up) c.fillRect(at, 0, 3, h); else c.fillRect(0, at, w, 3);
      c.fillStyle = 'rgba(255,248,230,0.16)'; if (up) c.fillRect(at + 3, 0, 2, h); else c.fillRect(0, at + 3, w, 2);
      c.fillStyle = `rgba(40,30,60,${R(0, 0.07)})`; if (up) c.fillRect(at, 0, step, h); else c.fillRect(0, at, w, step);
      for (let k = 0; k < 5; k++) { c.strokeStyle = 'rgba(50,30,40,0.09)'; c.lineWidth = R(1, 2.4); const o = at + R(10, step - 10), b = R(-14, 14); c.beginPath(); if (up) { c.moveTo(o, 0); c.bezierCurveTo(o + b, h * 0.3, o - b, h * 0.7, o, h); } else { c.moveTo(0, o); c.bezierCurveTo(w * 0.3, o + b, w * 0.7, o - b, w, o); } c.stroke(); }
    }
  }
  // the panelling along the foot of every wall, with a rail on top
  function dado(c, w, h) {
    const d = M.DADO * M.UNIT, y = h - d, g = c.createLinearGradient(0, y, 0, h); g.addColorStop(0, '#f2e8d2'); g.addColorStop(1, '#d8c8ae'); c.fillStyle = g; c.fillRect(0, y, w, d);
    for (let x = 0; x < w; x += 45) { c.fillStyle = 'rgba(110,84,70,0.42)'; c.fillRect(x, y + 14, 3, d); c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(x + 3, y + 14, 2, d); }
    c.fillStyle = 'rgba(40,24,40,0.28)'; c.fillRect(0, y + 14, w, 8);
    c.fillStyle = '#fbf4e2'; c.fillRect(0, y - 8, w, 22); c.fillStyle = '#ffffff'; c.fillRect(0, y - 8, w, 5); c.fillStyle = '#bba68c'; c.fillRect(0, y + 10, w, 4);
  }

  const LEN = [520, 244, 244, 520];
  M.wall = k => K3D.paint('pdMural' + k, LEN[k] * M.UNIT * (k === 3 ? 0.5 : 1), M.WALLH * M.UNIT * (k === 3 ? 0.5 : 1), (c, W, H) => {
    if (k === 3) { c.scale(0.5, 0.5); W *= 2; H *= 2; }
    const B = Brush, R = B.rng(41 + k * 7), foot = H - M.DADO * M.UNIT;
    B.sky(c, W, foot, SKY, { seed: 5 + k, streaks: 6 });
    c.fillStyle = '#fff4c8'; for (let i = 0; i < W / 26; i++) { const x = R(0, W), y = Math.pow(R(), 1.6) * foot * 0.5; star(c, x, y, R(4, 13), 5); c.globalAlpha = R(0.5, 1); c.fill(); } c.globalAlpha = 1;
    const cloud = { lite: '#fffaf2', mid: '#dfe4f2', dark: '#a9b8dc' };
    for (let i = 0; i < Math.round(W / 330); i++) B.cloud(c, R(0, W), foot * R(0.2, 0.62), R(220, 460), cloud, 11 + i + k * 20);
    if (k === 1) { c.fillStyle = '#fff1c0'; c.beginPath(); c.arc(W * 0.6, foot * 0.2, 74, 0, 6.3); c.fill(); c.fillStyle = SKY[0][1]; c.globalAlpha = 0.86; c.beginPath(); c.arc(W * 0.6 + 34, foot * 0.2 - 16, 62, 0, 6.3); c.fill(); c.globalAlpha = 1; }
    B.range(c, W, H, { base: foot - 170, amp: 430, n: Math.round(W / 330), col: '#8ea2cc', lite: '#c3cfe6', dark: '#7488b8', snow: '#ffffff', seed: 6 + k });
    const far = B.ridge(3 + k, W, foot - 230, 90, 3), mid = B.ridge(8 + k, W, foot - 130, 80, 4), near = B.ridge(12 + k, W, foot - 48, 46, 5);
    B.hill(c, W, H, far, { top: '#9cc5a8', bot: '#79a89c', rim: '#d2e8c0', tex: 'field' });
    for (let i = 0; i < W / 62; i++) { const x = R(0, W); B.tree(c, x, far(x) + 6, R(40, 76), { leaf: R.pick(['#7fb59a', '#8fc09a', '#6fa898']), trunk: '#6d5a5c' }, 40 + i, R.pick(['pine', 'oak', 'poplar'])); }
    if (k !== 1) castle(c, W * (k === 0 ? 0.47 : 0.6), far(W * (k === 0 ? 0.47 : 0.6)) + 12, 270);
    if (k !== 2) sleeper(c, W * (k === 0 ? 0.145 : 0.3), far(W * (k === 0 ? 0.145 : 0.3)) + 8, 120);
    B.hill(c, W, H, mid, { top: '#8ecb86', bot: '#5fa27c', rim: '#d8f0b0', tex: 'grass' });
    for (let i = 0; i < W / 84; i++) { const x = R(0, W); B.tree(c, x, mid(x) + 8, R(70, 150), { leaf: R.pick(['#6fbf72', '#8fcf70', '#f0a3b8', '#f3bd62', '#5fae84']), trunk: '#7a5642' }, 90 + i, R.pick(['oak', 'blossom', 'birch', 'poplar', 'oak'])); }
    for (let i = 0; i < Math.round(W / 700) + 1; i++) { const x = (i + R(0.25, 0.75)) * W / (Math.round(W / 700) + 1); B.house(c, x, mid(x) + 14, 96, { roof: R.pick(['#e0705a', '#5f86c8', '#e2a04c']) }, 5 + i); }
    B.hill(c, W, H, near, { top: '#a5d873', bot: '#6ab06c', rim: '#ecf8b0', tex: 'grass' });
    B.flowers(c, 0, W, near, ['#ff8f9c', '#ffe27a', '#ffffff', '#8fb6ff'], 7 + k, 22);
    for (let i = 0; i < W / 160; i++) { const x = R(0, W); B.bush(c, x, near(x) + 10, R(34, 60), { leaf: R.pick(['#5fae62', '#7cc46a']) }, 60 + i); }
    const cols = [['#e8635a', '#fff0d0'], ['#4f8fd8', '#ffe08a'], ['#f0a040', '#fff6e0'], ['#4fb08c', '#fdf0c0']];
    for (let i = 0; i < Math.round(W / 560); i++) { const q = R.pick(cols); balloon(c, (i + R(0.2, 0.8)) * 560, foot * R(0.24, 0.52), R(44, 78), q[0], q[1]); }
    c.strokeStyle = '#5a628a'; c.lineWidth = 4; c.lineCap = 'round'; for (let i = 0; i < W / 240; i++) { const x = R(0, W), y = foot * R(0.3, 0.6), s = R(9, 17); c.beginPath(); c.arc(x - s, y, s, -2.5, -0.5); c.stroke(); c.beginPath(); c.arc(x + s, y, s, -2.6, -0.6); c.stroke(); }
    worn(c, W, foot, 3 + k); dado(c, W, H);
  });

  // the ceiling: 520 x 300 units, 4 px a unit; `glow` paints only what shines by itself
  const LINES = [
    [[60, 150], [110, 118], [150, 146], [196, 112], [240, 130], [284, 96], [330, 108], [344, 78], [372, 92], [330, 108]],                              // the Dragon
    [[640, 90], [660, 170], [740, 170], [760, 90], [640, 90], [760, 104], [800, 112], [790, 150], [748, 150]],                                            // the Teacup
    [[1180, 210], [1160, 120], [1186, 76], [1210, 108], [1250, 108], [1274, 76], [1300, 120], [1280, 210], [1230, 226], [1180, 210]],                      // Mog
    [[1560, 130], [1620, 90], [1680, 130], [1740, 90], [1800, 130], [1740, 190], [1620, 190], [1560, 130]],                                                 // the Crown
  ];
  const sky = glow => (c, W, H) => {
    const B = Brush, R = B.rng(77);
    if (glow) { c.fillStyle = '#000000'; c.fillRect(0, 0, W, H); } else {
      const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#46679c'); g.addColorStop(0.5, '#38588e'); g.addColorStop(1, '#4b6ca6'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 26; i++) { const x = R(0, W), y = R(0, H), r = R(120, 340), q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, R.pick(['rgba(140,180,220,0.3)', 'rgba(110,190,190,0.24)', 'rgba(230,190,200,0.16)'])); q.addColorStop(1, 'rgba(120,160,210,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); }
      worn(c, W, H, 9);
    }
    const S = B.rng(78), G = '#c8ffa8', put = (x, y, r, a = 1) => {
      if (glow) { const q = c.createRadialGradient(x, y, 0, x, y, r * 2.6); q.addColorStop(0, `rgba(170,255,150,${0.34 * a})`); q.addColorStop(1, 'rgba(120,220,140,0)'); c.fillStyle = q; c.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); }
      c.globalAlpha = a; star(c, x, y, r, 5, 0.46, S(-0.6, 0.6)); c.fillStyle = glow ? G : '#e8f6cc'; c.fill(); c.globalAlpha = 1;
    };
    for (let i = 0; i < 430; i++) put(S(0, W), S(0, H), S() < 0.14 ? S(13, 22) : S(4, 10), S(0.55, 1));
    // the constellations, twice along the ceiling (between the rafters you catch pieces of them)
    for (const [ox, oy] of [[60, 150], [20, 560], [90, 900]]) LINES.forEach((L, i) => {
      const dx = ox + (i * 90 * (oy > 500 ? -1 : 1)) % 200, dy = oy;
      c.strokeStyle = glow ? 'rgba(150,235,150,0.5)' : 'rgba(232,246,204,0.55)'; c.lineWidth = 3; c.setLineDash([9, 8]); c.beginPath(); L.forEach(([x, y], n) => { if (n) c.lineTo(x + dx, y + dy); else c.moveTo(x + dx, y + dy); }); c.stroke(); c.setLineDash([]);
      for (const [x, y] of L) put(x + dx, y + dy, 13);
    });
    // a few big stickers: moons, ringed planets, comets
    for (let i = 0; i < 12; i++) {
      const x = (i + 0.5) * W / 12 + S(-30, 30), y = S(0.08, 0.92) * H, r = S(26, 44); c.fillStyle = glow ? '#b4f59a' : '#e8f6cc'; c.strokeStyle = c.fillStyle;
      if (i % 3 === 0) { c.beginPath(); c.arc(x, y, r, 0.6, 5.2); c.arc(x + r * 0.5, y - r * 0.28, r * 0.78, 4.7, 1.1, true); c.fill(); }
      else if (i % 3 === 1) { c.beginPath(); c.arc(x, y, r * 0.6, 0, 6.3); c.fill(); c.lineWidth = 6; c.beginPath(); c.ellipse(x, y, r * 1.15, r * 0.34, -0.4, 0, 6.3); c.stroke(); }
      else { star(c, x, y, r * 0.6); c.fill(); c.lineWidth = 5; for (const k of [-0.3, 0, 0.3]) { c.beginPath(); c.moveTo(x - r * 0.6, y + k * r); c.lineTo(x - r * (1.9 - Math.abs(k)), y + r * (0.5 + k)); c.stroke(); } }
    }
  };
  M.ceiling = () => ({ map: K3D.paint('pdCeil', 2080, 1200, sky(false)), glow: K3D.paint('pdCeilGlow', 2080, 1200, sky(true)) });
  return M;
})();
