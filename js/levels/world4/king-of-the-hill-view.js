/* Pip & Bo - Level 4-1 King of the Hill: how it looks. A shrine in the crater of a volcano island, from dawn to the
   eruption (one time of day a round), a stadium of animals cut into the crater wall, five hills of carved stone, the sun
   wheel that keeps the score. The rules are in king-of-the-hill.js, the hills in king-of-the-hill-arenas.js. */
'use strict';

/* ---------- behind the hill: one painted scene, five times of day ---------- */
const KOTH_SKIES = [
  { sky: [[0, '#3f6fb8'], [0.3, '#8fb2dc'], [0.5, '#ffd9b0'], [0.62, '#ffb98a'], [1, '#ffe4c0']], sun: [690, 292, 30, '#ffd08a'], cl: ['#fff2e0', '#ffcfb0', '#c994a4'], sea: ['#ffd2a4', '#7fa4c8', '#3f6a9c'], far: '#8f8fb8', cone: ['#a88a9c', '#7a6488', '#c8a8a8'], jun: ['#5f9a78', '#3f7a68', '#a8cf8a'], wall: '#c49a86', leaf: '#6aa85a', streak: '#ff9a5a', glow: 0.35,
    look: { day: 1.06, dayCol: '#fff0e2', sunCol: '#ffd2a0', sun: [690, 292], rays: 0.12, haze: 0.05, hazeCol: '#ffcfae', shadow: 0.4, bloom: 0.18, mist: 0.04, mistCol: '#ffe2cc', vignette: 0.18, shadowTint: '#3c2f66', lightTint: '#ffeccc', sat: 1.08 } },
  { sky: [[0, '#1f78cc'], [0.35, '#5fb4ea'], [0.6, '#bfe6f2'], [1, '#f2f4dc']], sun: [250, 96, 32, '#fff0b0'], cl: ['#ffffff', '#e6f0fb', '#a4bfe0'], sea: ['#c4f0ee', '#3fb4c8', '#1f7aa8'], far: '#7fa8c0', cone: ['#9a8a8c', '#6f6070', '#c8bcae'], jun: ['#4fa85a', '#2f8050', '#b4e07a'], wall: '#cfae8c', leaf: '#5fb84c', streak: '#ff8a4a', glow: 0.25,
    look: { day: 1.1, dayCol: '#fffaf0', sunCol: '#fff0c4', sun: [250, 96], rays: 0.1, haze: 0.04, hazeCol: '#d8f0f0', shadow: 0.42, bloom: 0.16, mist: 0, vignette: 0.15, shadowTint: '#2f3a78', lightTint: '#fff6d8', sat: 1.12 } },
  { sky: [[0, '#4a3f8c'], [0.28, '#b8648c'], [0.48, '#ff9a6a'], [0.64, '#ffc87a'], [1, '#ffe6a8']], sun: [560, 304, 38, '#ffd070'], cl: ['#ffdcb0', '#ff9c80', '#94568a'], sea: ['#ffce80', '#d8808a', '#6a4a8c'], far: '#a0608a', cone: ['#a4647c', '#6f4270', '#ff9a70'], jun: ['#7a7a58', '#4f5a54', '#e0b060'], wall: '#d08f74', leaf: '#8a9a4c', streak: '#ff8040', glow: 0.5,
    look: { day: 1.04, dayCol: '#ffe6d2', sunCol: '#ffbe7a', sun: [560, 304], rays: 0.14, haze: 0.05, hazeCol: '#ffae80', shadow: 0.44, bloom: 0.2, mist: 0, vignette: 0.2, shadowTint: '#3f2560', lightTint: '#ffe0b0', sat: 1.1 } },
  { sky: [[0, '#070d2a'], [0.36, '#13245a'], [0.62, '#2f4f86'], [0.8, '#5f84a8'], [1, '#86a8b8']], stars: 200, moon: [250, 118, 34, '#e8eef8'], cl: ['#8fa4d0', '#4f6298', '#26305f'], sea: ['#a8c8d8', '#2f5486', '#142a56'], far: '#33487c', cone: ['#46507c', '#2a305c', '#7a88b0'], jun: ['#2f5f5c', '#1c4048', '#5f948a'], wall: '#7c7494', leaf: '#3f7a5c', streak: '#ff8a4a', glow: 0.9,
    look: { day: 0.92, dayCol: '#c8d6ff', sunCol: '#d8e4ff', sun: [250, 118], rays: 0.04, haze: 0.04, hazeCol: '#3a5a90', shadow: 0.4, bloom: 0.22, mist: 0.03, mistCol: '#a8c0e8', vignette: 0.24, shadowTint: '#0e1a44', lightTint: '#dfe9ff', sat: 1.1 } },
  { sky: [[0, '#1c0f26'], [0.3, '#54203a'], [0.54, '#b03a34'], [0.7, '#f0703a'], [1, '#ffb45c']], cl: ['#c05a48', '#6a2c3c', '#2a1428'], sea: ['#ff9a50', '#8a3040', '#3a1530'], far: '#5a2440', cone: ['#5c2c40', '#34182e', '#ff7a40'], jun: ['#54383a', '#321f2c', '#c0603c'], wall: '#96605c', leaf: '#6f6a44', streak: '#ffc45a', glow: 1.3,
    look: { day: 0.98, dayCol: '#ffd8c4', sunCol: '#ff9a5a', sun: [480, 250], rays: 0.06, haze: 0.04, hazeCol: '#c04830', shadow: 0.42, bloom: 0.22, mist: 0, vignette: 0.24, shadowTint: '#2a1034', lightTint: '#ffd8a8', sat: 1.08 } },
];
const KOTH_SEATS = [[322, 0], [404, 1]]; // the two rows of the stands: where their parapet starts
KOTH_SKIES.forEach((q, n) => Backdrop.scene('koth' + (n + 1), {
  sky(c, w, h) { Brush.sky(c, w, h, q.sky, { sun: q.sun, moon: q.moon, stars: q.stars, streaks: 7, seed: 5 + n }); },
  clouds: { n: 6, y: [60, 210], w: [130, 330], pal: { lite: q.cl[0], mid: q.cl[1], dark: q.cl[2] }, speed: n === 4 ? 16 : 5, par: 0.03, seed: 7 + n },
  layers: [
    { par: 0.04, w: 1.4, paint(c, w, h, R, p) { // the sea and its islands
      Brush.range(c, w, h, { base: 322, amp: 46, n: 6, col: q.far, lite: Brush.lite(q.far, 0.2), dark: Brush.dark(q.far, 0.2), seed: 6 }); const g = c.createLinearGradient(0, 318, 0, 460); g.addColorStop(0, q.sea[0]); g.addColorStop(0.2, q.sea[1]); g.addColorStop(1, q.sea[2]); c.fillStyle = g; c.fillRect(0, 318, w, h - 318);
      for (let i = 0; i < 170; i++) { const u = R(), y = 320 + 130 * u * u; c.fillStyle = Brush.a(i % 3 ? q.sea[0] : q.sea[2], R(0.15, 0.5)); c.fillRect(R(0, w), y, 8 + 34 * u, 0.8 + 1.6 * u); }
    } },
    { par: 0.1, w: 1.9, paint(c, w, h, R) { // the big volcano, and its little sister
      for (const [x, W2, top, k] of [[w * 0.72, 250, 214, 0.35], [w * 0.36, 430, 96, 0]]) {
        const y1 = 470, L = u => x - 34 - (W2 - 34) * Math.pow(u, 1.55), Rr = u => x + 34 + (W2 - 34) * Math.pow(u, 1.55), path = () => { c.beginPath(); c.moveTo(x - 34, top); for (let i = 0; i <= 14; i++) c.lineTo(L(i / 14), top + (y1 - top) * i / 14); for (let i = 14; i >= 0; i--) c.lineTo(Rr(i / 14), top + (y1 - top) * i / 14); c.quadraticCurveTo(x + 12, top + 12, x - 34, top); c.closePath(); };
        const g = c.createLinearGradient(x - W2 * 0.7, 0, x + W2 * 0.7, 0); g.addColorStop(0, Brush.mix(q.cone[1], q.far, k)); g.addColorStop(0.55, Brush.mix(q.cone[0], q.far, k)); g.addColorStop(1, Brush.mix(q.cone[2], q.far, k)); path(); c.fillStyle = g; c.fill(); c.save(); c.clip();
        for (let i = 0; i < 46; i++) { const a = R(-1, 1), u0 = R(0, 0.5), u1 = u0 + R(0.15, 0.5), X = u => x + a * (34 + (W2 - 34) * Math.pow(u, 1.55)), Y = u => top + (y1 - top) * u; c.strokeStyle = Brush.a(i % 2 ? q.cone[1] : q.cone[2], R(0.18, 0.5)); c.lineWidth = R(2, 8); c.lineCap = 'round'; c.beginPath(); c.moveTo(X(u0), Y(u0)); c.quadraticCurveTo(X((u0 + u1) / 2) + R(-10, 10), Y((u0 + u1) / 2), X(u1), Y(u1)); c.stroke(); }
        if (!k) for (const a of [-0.3, 0.12, 0.44]) for (const [lw, col, al] of [[15, q.streak, 0.16 + 0.1 * q.glow], [6, q.streak, 0.4 + 0.3 * Math.min(1, q.glow)], [2.4, '#fff0b8', 0.4 * Math.min(1, q.glow) + 0.2]]) { const R2 = Brush.rng(9 + a * 10); c.strokeStyle = Brush.a(col, al); c.lineWidth = lw; c.beginPath(); for (let i = 0; i <= 12; i++) { const u = i / 12 * (0.55 + Math.abs(a)); c.lineTo(x + a * (34 + (W2 - 34) * Math.pow(u, 1.55)) + R2(-6, 6), top + 6 + (y1 - top) * u); } c.stroke(); }
        const g2 = c.createLinearGradient(0, 260, 0, y1); g2.addColorStop(0, Brush.a(q.sea[0], 0)); g2.addColorStop(1, Brush.a(q.sea[0], 0.5)); c.fillStyle = g2; c.fillRect(x - W2, 200, W2 * 2, 300); c.restore();
        c.fillStyle = Brush.dark(q.cone[1], 0.35); c.beginPath(); c.ellipse(x, top + 3, 33, 6, 0, 0, 6.3); c.fill(); c.fillStyle = Brush.a(q.streak, 0.85); c.beginPath(); c.ellipse(x, top + 5, 26, 3.6, 0, 0, 6.3); c.fill();
      }
    } },
    { par: 0.24, w: 1.7, paint(c, w, h, R, p) { // the jungle, a temple in it, a waterfall
      const f = Brush.ridge(12, w, 330, 44, 4), f2 = Brush.ridge(22, w, 372, 30, 4);
      for (let i = 0; i < 40; i++) { const x = R(0, w); p(x, 40, X => Brush.tree(c, X, f(x) + 8, R(38, 74), { leaf: Brush.mix(q.jun[0], q.sea[0], 0.2), trunk: Brush.dark(q.wall, 0.4) }, i, i % 3 ? 'palm' : 'oak')); } Brush.hill(c, w, h, f, { top: Brush.mix(q.jun[0], q.sea[0], 0.14), bot: q.jun[1], rim: q.jun[2], tex: 'grass', seed: 3 });
      p(w * 0.22, 120, X => { for (let i = 0; i < 6; i++) Brush.stones(c, X - 84 + i * 14, f(w * 0.22) + 6 - i * 19, 168 - i * 28, 20, Brush.mix(q.wall, q.sea[0], 0.2), 4 + i, { row: 10, moss: 0.3 }); const y = f(w * 0.22) - 112; Brush.stones(c, X - 22, y, 44, 26, Brush.mix(q.wall, q.sea[0], 0.15), 3, { row: 9 }); c.fillStyle = Brush.dark(q.wall, 0.6); c.fillRect(X - 7, y + 8, 14, 18); });
      p(w * 0.8, 60, X => { const y = f(w * 0.8) + 4; c.fillStyle = 'rgba(235,250,255,0.85)'; c.beginPath(); c.moveTo(X - 9, y); c.lineTo(X + 10, y); c.lineTo(X + 15, y + 96); c.lineTo(X - 15, y + 96); c.fill(); c.strokeStyle = Brush.a(q.sea[1], 0.6); c.lineWidth = 2; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(X + i * 4, y + 2); c.lineTo(X + i * 6, y + 94); c.stroke(); } });
      for (let i = 0; i < 46; i++) { const x = R(0, w); p(x, 50, X => Brush.tree(c, X, f2(x) + 10, R(52, 104), { leaf: R.pick([q.jun[0], q.jun[1], Brush.lite(q.jun[0], 0.12)]), trunk: Brush.dark(q.wall, 0.5) }, i + 60, i % 5 < 3 ? 'palm' : 'oak')); } Brush.hill(c, w, h, f2, { top: q.jun[0], bot: q.jun[1], rim: q.jun[2], tex: 'grass', seed: 5 });
    } },
    { par: 0.5, w: 1.5, tall: 40, paint(c, w, h, R, p) { kothStands(c, w, h, R, p, q); } },
  ],
  live(t, k, at) {
    if (k === 0) BackLife.birds(t, 8, 120, 15, Brush.a(q.cone[1], 0.6));
    if (k === 1) { // smoke from the top; in the last round the whole sky of it
      const o = at(960 * 1.9 * 0.36, 96); if (o.x > -400 && o.x < W + 400) { const big = n === 4; for (let i = 0; i < (big ? 26 : 13); i++) { const u = dpModK(t * (big ? 0.11 : 0.05) + i / (big ? 26 : 13), 1), x = o.x + Math.sin(i * 2.4 + t * 0.2) * 12 * u + u * (big ? 160 : 90), y = o.y - u * (big ? 230 : 120), r = (big ? 14 : 9) + u * (big ? 62 : 34); ctx.fillStyle = Brush.a(big ? (u < 0.24 ? '#ff8a40' : '#3a1c2c') : q.cl[1], (big ? 0.5 : 0.36) * Math.sin(Math.min(1, u * 5) * 1.57) * (1 - u)); circle(x, y, r); ctx.fill(); }
        if (big) { for (let i = 0; i < 34; i++) { const h = hash(i, 5) % 997 / 997, u = dpModK(t * (0.5 + 0.3 * h) + h * 9, 1), a = -1.57 + (h - 0.5) * 1.5, v = 150 + 130 * (hash(i, 6) % 97 / 97), x = o.x + Math.cos(a) * v * u, y = o.y + Math.sin(a) * v * u * 1.5 + 230 * u * u; ctx.fillStyle = u < 0.4 ? '#fff0a8' : u < 0.7 ? '#ffb04a' : '#ff6a3a'; circle(x, y, 3.4 * (1 - u * 0.6)); ctx.fill(); } } Lumen.lamp(o.x, o.y, 120 + 90 * q.glow, q.streak, 0.25 + 0.3 * q.glow); }
    }
    if (k === 3) kothFans(t, at, q);
  },
}));
const dpModK = (x, w) => ((x % w) + w) % w;

// the stands: two rows cut into the crater wall, with arches, banners, vines and palms along the rim
function kothStands(c, w, h, R, p, q) {
  const B = Brush, f = B.ridge(31, w, 246, 16, 5), col = q.wall, dk = k => B.dark(col, k);
  for (let i = 0; i < 26; i++) { const x = (i + R(0, 0.8)) / 26 * w; p(x, 60, X => B.tree(c, X, f(x) + 14, R(70, 130), { leaf: R.pick([q.leaf, B.dark(q.leaf, 0.12), B.lite(q.leaf, 0.12)]), trunk: '#7a5a44' }, i + 5, i % 3 ? 'palm' : 'oak')); } for (let i = 0; i < 40; i++) { const x = R(0, w); p(x, 40, X => B.bush(c, X, f(x) + 12, R(24, 46), { leaf: B.dark(q.leaf, R(0, 0.2)) }, i)); }
  c.save(); c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 12) c.lineTo(x, f(x) + (hash(x, 3) % 7)); c.lineTo(w, h); c.closePath(); c.clip(); B.stones(c, 0, 220, w, h - 220, dk(0.1), 21, { row: 26, moss: 0.35 }); const g = c.createLinearGradient(0, 230, 0, h); g.addColorStop(0, B.a('#fff0d0', 0.16)); g.addColorStop(0.4, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(24,10,36,0.6)'); c.fillStyle = g; c.fillRect(0, 210, w, h); c.restore();
  for (const [y, row] of KOTH_SEATS) {
    c.fillStyle = dk(0.55); c.fillRect(0, y - 52, w, 54); const n = Math.round(w / 90); for (let i = 0; i < n; i++) { const x = (i + 0.5) * w / n; c.fillStyle = dk(0.72); bhArch(c, y - 46, y + 2, x, 66); c.fill(); } for (let i = 0; i < n; i++) { const x = i * w / n; p(x, 16, X => { B.stones(c, X - 9, y - 54, 18, 58, col, i + row * 9, { row: 14 }); c.fillStyle = B.lite(col, 0.25); rrOn(c, X - 13, y - 58, 26, 8, 3); c.fill(); }); }
    // the front of the row: a carved parapet
    B.stones(c, 0, y, w, 27, B.lite(col, 0.06), 40 + row, { row: 27, moss: 0.2 }); c.fillStyle = B.lite(col, 0.4); c.fillRect(0, y - 1, w, 4); c.fillStyle = 'rgba(30,12,40,0.4)'; c.fillRect(0, y + 25, w, 6);
    for (let x = 15, i = 0; x < w; x += 30, i++) { c.strokeStyle = dk(0.4); c.lineWidth = 2; c.beginPath(); if (i % 4 === 3) { circleOn(c, x, y + 14, 7); c.stroke(); circleOn(c, x, y + 14, 2.4); c.fillStyle = q.streak; c.fill(); } else { c.moveTo(x - 10, y + 20); c.lineTo(x - 10, y + 9); c.lineTo(x + 6, y + 9); c.lineTo(x + 6, y + 18); c.lineTo(x - 3, y + 18); c.lineTo(x - 3, y + 14); c.stroke(); } }
    for (let i = 0; i < 14; i++) { const x = (i + 0.5) / 14 * w + 22, k = (i + row) % 2, cl = k ? ['#3f78d8', '#8fbcff'] : ['#e85a34', '#ffb27a']; p(x, 24, X => { c.fillStyle = B.dark(cl[0], 0.3); c.beginPath(); c.moveTo(X - 14, y + 3); c.lineTo(X + 14, y + 3); c.lineTo(X + 14, y + 40); c.lineTo(X, y + 52); c.lineTo(X - 14, y + 40); c.fill(); c.fillStyle = cl[0]; c.beginPath(); c.moveTo(X - 12, y + 3); c.lineTo(X + 12, y + 3); c.lineTo(X + 12, y + 38); c.lineTo(X, y + 49); c.lineTo(X - 12, y + 38); c.fill(); c.fillStyle = cl[1]; circleOn(c, X, y + 21, 7); c.fill(); c.fillStyle = cl[0]; circleOn(c, X, y + 21, 3.6); c.fill(); }); }
  }
  for (let i = 0; i < 24; i++) { const x = R(0, w), y = R.pick([246, 350, 432]); c.strokeStyle = B.dark(q.leaf, 0.2); c.lineWidth = 2.4; const l = R(26, 74); p(x, 20, X => { c.beginPath(); c.moveTo(X, y); c.quadraticCurveTo(X + 6, y + l / 2, X - 3, y + l); c.stroke(); for (let k = 0; k < l / 8; k++) B.leaf(c, X + (k & 1 ? 3 : -2), y + k * 8, 9, k & 1 ? 0.5 : 2.6, k % 3 ? q.leaf : B.lite(q.leaf, 0.2)); }); }
}
// one fan, down to the waist: monkey, toucan, iguana, sloth. up: arms and flag in the air
function kothFan(kind, team, up) {
  return artSprite('kothFan' + kind + team + (up ? 1 : 0), 64, 74, 32, 62, c => {
    const T1 = team ? ['#3f78d8', '#9cc4ff'] : ['#e85a34', '#ffb98a'], P = [['#7a4e36', '#a8704a', '#f0cda4'], ['#2a2c3c', '#4a4e64', '#fff6e4'], ['#3f8f4a', '#79c65c', '#d8f0a0'], ['#8a7460', '#b59c80', '#e8d6bc']][kind], ink = '#2c1c2c', arm = (x, y, x1, y1) => { c.lineCap = 'round'; c.strokeStyle = ink; c.lineWidth = 9; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x * 1.5, (y + y1) / 2, x1, y1); c.stroke(); c.strokeStyle = P[0]; c.lineWidth = 6.4; c.stroke(); c.fillStyle = P[2]; circleOn(c, x1, y1, 4); c.fill(); };
    if (up) { c.strokeStyle = '#6b4a30'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(20, -30); c.lineTo(25, -60); c.stroke(); c.fillStyle = T1[0]; c.beginPath(); c.moveTo(25, -60); c.lineTo(3, -55); c.lineTo(23, -46); c.fill(); arm(11, -12, 20, -32); arm(-11, -12, -20, -34); } else { arm(12, -12, 17, 1); arm(-12, -12, -17, 1); }
    c.fillStyle = ink; rrOn(c, -15, -21, 30, 34, 12); c.fill(); c.fillStyle = P[0]; rrOn(c, -13.4, -19.4, 26.8, 34, 11); c.fill(); c.fillStyle = P[2]; c.beginPath(); c.ellipse(0, 2, 8, 12, 0, 0, 6.3); c.fill(); c.fillStyle = T1[0]; rrOn(c, -14, -19, 28, 8, 4); c.fill(); c.fillStyle = T1[1]; c.fillRect(-6, -19, 4, 8); c.fillRect(4, -19, 4, 8);
    if (kind === 0) for (const s of [-1, 1]) { c.fillStyle = ink; circleOn(c, s * 14, -30, 6.4); c.fill(); c.fillStyle = P[2]; circleOn(c, s * 14, -30, 4); c.fill(); } if (kind === 2) { c.fillStyle = '#e8b43a'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-10 + i * 5, -40); c.lineTo(-7.5 + i * 5, -50 + Math.abs(i - 2) * 2.4); c.lineTo(-5 + i * 5, -40); c.fill(); } }
    c.fillStyle = ink; circleOn(c, 0, -30, 14.4); c.fill(); const g = c.createLinearGradient(-10, -44, 8, -18); g.addColorStop(0, P[1]); g.addColorStop(1, P[0]); c.fillStyle = g; circleOn(c, 0, -30, 12.8); c.fill();
    if (kind === 0 || kind === 3) { c.fillStyle = P[2]; c.beginPath(); c.ellipse(-4, -31, 6, 6.6, 0, 0, 6.3); c.ellipse(4, -31, 6, 6.6, 0, 0, 6.3); c.ellipse(0, -25, 8.4, 5.6, 0, 0, 6.3); c.fill(); } if (kind === 3) { c.fillStyle = '#6a5648'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 5.4, -30, 4.6, 2.8, s * 0.5, 0, 6.3); c.fill(); } }
    if (kind === 1) { c.fillStyle = P[2]; c.beginPath(); c.ellipse(0, -28, 9.6, 9, 0, 0, 6.3); c.fill(); } for (const s of [-1, 1]) { c.fillStyle = '#ffffff'; circleOn(c, s * 4.6, -32, 3.4); c.fill(); c.fillStyle = ink; circleOn(c, s * 4.2, -31.6, 1.9); c.fill(); }
    if (kind === 1) { c.fillStyle = ink; c.beginPath(); c.moveTo(-6, -29); c.quadraticCurveTo(0, -34, 7, -29); c.quadraticCurveTo(8, -16, 0, up ? -9 : -12); c.quadraticCurveTo(-7, -18, -6, -29); c.fill(); c.fillStyle = '#ffa23a'; c.beginPath(); c.moveTo(-4.6, -28); c.quadraticCurveTo(0, -32, 5.6, -28); c.quadraticCurveTo(6, -18, 0, -13); c.quadraticCurveTo(-5, -18, -4.6, -28); c.fill(); }
    else if (up) { c.fillStyle = '#7a2434'; c.beginPath(); c.arc(0, -25.6, 4.6, 0, 3.14); c.fill(); } else { c.strokeStyle = ink; c.lineWidth = 1.5; c.beginPath(); c.arc(0, -27, 4, 0.4, 2.7); c.stroke(); }
  }, 1.5);
}
function kothFans(t, at, q) {
  const st = G.mst, f = st && st.fans || [0.2, 0.2]; for (const [y, row] of KOTH_SEATS) for (let i = 0; i < 34; i++) {
    const h = hash(i, 40 + row), x = (i + 0.5) * 1440 / 34 + (h % 9) - 4, o = at(x, y); if (!o.on || h % 11 === 0) continue; const team = (i + (h >>> 4) % 2) % 2, k = f[team], up = k > 0.18 + (h >>> 7) % 10 * 0.04, jump = up ? Math.abs(Math.sin(t * (8 + h % 4) + h)) * 10 * Math.min(1, k * 1.6) : Math.max(0, Math.sin(t * 1.6 + h)) * 1.4;
    ctx.save(); ctx.beginPath(); ctx.rect(o.x - 40, o.y - 90 * o.s, 80, 90 * o.s); ctx.clip(); ctx.translate(o.x, o.y + (7 - jump) * o.s); ctx.scale(0.72 * o.s, 0.72 * o.s); if (up) ctx.rotate(Math.sin(t * 7 + h) * 0.08); blitSprite(kothFan((h >>> 9) % 4, team, up), 0, 0); ctx.restore();
  }
  // fire bowls between the arches
  for (let i = 0; i < 8; i++) { const o = at(i * 180 + 90, 404); if (!o.on) continue; kothFlame(o.x, o.y - 4 * o.s, 0.9 * o.s, i, q.streak); }
}
// a flame in a stone bowl, its foot at (x, y)
function kothFlame(x, y, s, seed, col = '#ff9a3c', bowl = true) {
  if (Quill.on()) return KothArt.fire(x, y, s, seed, PCOL.indexOf(col));
  const t = reduceMotion ? 0 : G.clock; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (bowl) blitSprite(artSprite('kothBowl', 40, 30, 20, 24, c => { c.fillStyle = '#3f2a34'; c.beginPath(); c.moveTo(-15, -16); c.quadraticCurveTo(-12, -4, -6, -2); c.lineTo(-8, 2); c.lineTo(8, 2); c.lineTo(6, -2); c.quadraticCurveTo(12, -4, 15, -16); c.fill(); c.fillStyle = '#b08468'; c.beginPath(); c.moveTo(-13, -15); c.quadraticCurveTo(-10, -5, -5, -3.4); c.lineTo(5, -3.4); c.quadraticCurveTo(10, -5, 13, -15); c.fill(); c.fillStyle = '#ffcf5a'; c.fillRect(-13, -15.6, 26, 2.6); c.fillStyle = '#3fb49c'; for (const X of [-6, 0, 6]) { circleOn(c, X, -9, 1.7); c.fill(); } }, 1.6), 0, 0);
  for (const [k, h, cl] of [[1, 26, Brush.dark(col, 0.12)], [0.7, 19, col], [0.4, 12, '#ffe27a'], [0.2, 7, '#fffbe0']]) { const a = Math.sin(t * 9 + seed * 2 + k * 3) * 3, b = Math.sin(t * 13 + seed) * 2; ctx.fillStyle = cl; ctx.beginPath(); ctx.moveTo(-11 * k, -14); ctx.quadraticCurveTo(-13 * k, -20 - h * 0.3, a * 0.6 - 2 * k, -15 - h - b); ctx.quadraticCurveTo(12 * k + a * 0.4, -21 - h * 0.35, 11 * k, -14); ctx.fill(); } ctx.restore();
  Lumen.lamp(x, y - 22 * s, 120 * s, col, 0.42 + 0.06 * Math.sin(t * 11 + seed * 3));
}

/* ---------- the sun wheel: ten stones a side, one for every second ---------- */
function kothWheelArt() {
  return artSprite('kothWheel', 260, 260, 130, 130, c => {
    const B = Brush, rays = 20; for (let i = 0; i < rays; i++) { const a = i / rays * 6.283, r = i & 1 ? 118 : 127; c.save(); c.rotate(a); c.fillStyle = '#6a4020'; c.beginPath(); c.moveTo(94, -13); c.lineTo(r, 0); c.lineTo(94, 13); c.fill(); c.fillStyle = i & 1 ? '#3fb49c' : '#f0b83c'; c.beginPath(); c.moveTo(94, -10); c.lineTo(r - 5, 0); c.lineTo(94, 10); c.fill(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.moveTo(94, -10); c.lineTo(r - 5, 0); c.lineTo(94, -2); c.fill(); c.restore(); }
    c.fillStyle = '#4a2f34'; circleOn(c, 0, 0, 101); c.fill(); const g = c.createRadialGradient(-20, -30, 10, 0, 0, 100); g.addColorStop(0, '#e6bf98'); g.addColorStop(1, '#a87862'); c.fillStyle = g; circleOn(c, 0, 0, 98); c.fill(); c.fillStyle = '#5a3a3c'; circleOn(c, 0, 0, 92); c.fill(); c.fillStyle = '#7a5450'; circleOn(c, 0, 0, 66); c.fill();
    c.fillStyle = '#4a2f34'; circleOn(c, 0, 0, 62); c.fill(); const g2 = c.createRadialGradient(-14, -20, 6, 0, 0, 62); g2.addColorStop(0, '#ffe08a'); g2.addColorStop(0.7, '#e8a83c'); g2.addColorStop(1, '#b8742c'); c.fillStyle = g2; circleOn(c, 0, 0, 58); c.fill();
    c.strokeStyle = '#8a521c'; c.lineWidth = 3; circleOn(c, 0, 0, 50); c.stroke(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; c.fillStyle = i & 1 ? '#3fb49c' : '#c8503c'; circleOn(c, Math.cos(a) * 54, Math.sin(a) * 54, 2.6); c.fill(); }
    // its face
    c.fillStyle = '#8a521c'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 5, -14); c.lineTo(s * 32, -21); c.lineTo(s * 33, -14); c.lineTo(s * 7, -7); c.fill(); c.beginPath(); c.ellipse(s * 18, -3, 10, 6.6, 0, 0, 6.3); c.fill(); } c.beginPath(); c.moveTo(-5, -4); c.lineTo(5, -4); c.lineTo(9, 13); c.lineTo(-9, 13); c.fill(); c.fillStyle = '#ffdc80'; c.beginPath(); c.moveTo(-3, -4); c.lineTo(3, -4); c.lineTo(6, 10); c.lineTo(-6, 10); c.fill();
    c.fillStyle = '#8a521c'; rrOn(c, -22, 19, 44, 13, 5); c.fill(); c.fillStyle = '#fff0c0'; for (let i = 0; i < 6; i++) c.fillRect(-19 + i * 6.6, 21, 5, 9); for (const s of [-1, 1]) { c.fillStyle = '#c8503c'; circleOn(c, s * 34, 12, 5.6); c.fill(); }
  }, 1.35);
}
function kothWheel(st) {
  if (Quill.on()) return KothArt.wheelLive(st);
  const E = KOTH_EV.sun, t = G.clock, sites = st.sites.length > 1; let x = st.hx, y = st.sumTop - 96, s = 0.92, wob = 0; if (sites) s = 0.8;
  if (st.sunFly > 0 && st.sunAt) { const u = 1 - st.sunFly / E.fly, k = u * u * (3 - 2 * u), a = st.sunAt; x = a[0] + (a[2] - a[0]) * k; y = a[1] + (a[3] - a[1]) * k - 96 - Math.sin(u * Math.PI) * 110; wob = u * 6.283 * Math.sign(a[2] - a[0] || 1); s = 0.8 + 0.14 * Math.sin(u * Math.PI); } else if (sites && st.sunT > E.stay - E.warn && !reduceMotion) { x += Math.sin(t * 50) * 2.4; y += Math.cos(t * 43) * 2; }
  if (st.arena === 'shrink') wob = 0.1 * st.fallN + Math.sin(t * 1.3) * 0.02; if (sites) y += Math.sin(t * 1.4) * 4;
  if (!sites) { // it stands on two carved posts
    blitSprite(artSprite('kothPosts', 150, 90, 75, 80, c => { for (const s2 of [-1, 1]) { Brush.stones(c, s2 * 52 - 11, -64, 22, 66, '#b08468', 5 + s2, { row: 16, moss: 0.2 }); c.fillStyle = '#f0b83c'; c.fillRect(s2 * 52 - 13, -66, 26, 5); c.fillRect(s2 * 52 - 13, -30, 26, 4); } }, 1.35), st.hx, st.sumTop); }
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.save(); ctx.rotate(wob); blitSprite(kothWheelArt(), 0, 0); ctx.restore();
  // ten stones each: Pip's climb the left side, Bo's the right
  for (const k of [0, 1]) for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (k ? -1 : 1) * (0.16 + i * 0.296), f = clamp(st.meter[k] / st.target * 10 - i, 0, 1), on = f > 0, cx = Math.cos(a) * 79, cy = Math.sin(a) * 79; ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); ctx.fillStyle = '#2f1f2a'; rr(-10.5, -10, 21, 20, 4); ctx.fill(); if (on) { ctx.fillStyle = PDARK[k]; rr(-9, -8.6, 18, 17.2, 3.4); ctx.fill(); ctx.fillStyle = PCOL[k]; rr(-9, -8.6, 18 * f, 17.2, 3.4); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.4)'; rr(-7, -7, Math.max(1, 14 * f), 4, 2); ctx.fill(); } else { ctx.fillStyle = 'rgba(255,240,220,0.1)'; rr(-9, -8.6, 18, 17.2, 3.4); ctx.fill(); } ctx.restore(); }
  // its eyes glow in the colour of whoever scores
  const c = st.state === 0 || st.state === 1 ? PCOL[st.state] : st.state === 2 ? PCOL[Math.floor(t * 8) % 2] : '#fff0c0'; for (const q of [-1, 1]) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(q * 18, -3, 7, 4.4, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#ffffff'; circle(q * 18 + Math.sin(t * 0.8) * 2, -3.4, 2); ctx.fill(); } ctx.restore();
  Lumen.lamp(x, y, st.sunFly > 0 ? 260 : 190, st.state >= 0 && st.state < 2 ? PCOL[st.state] : '#ffd88a', st.sunFly > 0 ? 0.8 : 0.3);
  if (sites && st.sunFly <= 0) { ctx.save(); const g = ctx.createLinearGradient(0, y, 0, st.sumTop); g.addColorStop(0, 'rgba(255,226,140,0.42)'); g.addColorStop(1, 'rgba(255,226,140,0.05)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 50, y + 20); ctx.lineTo(x + 50, y + 20); ctx.lineTo(st.zoneX1, st.sumTop); ctx.lineTo(st.zoneX0, st.sumTop); ctx.fill(); ctx.restore(); }
}

/* ---------- the hill ---------- */
const KOTH_STONE = { classic: ['#c89a78', '#5f9a4c'], springs: ['#9aa48c', '#5fae54'], mitts: ['#c08a70', '#7a9a4c'], gold: ['#a89cae', '#5f9a78'], shrink: ['#9a6a62', '#8a7a4c'] };
// a face carved into the stone: brow, eyes (lit live), nose, a mouth lava runs out of
function kothMask(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); const D = '#4f3034', A = '#d8ac86', L = '#f4d4ac', T1 = '#3fb49c', G1 = '#f0b83c', box = (X, Y, w, h, r, k) => { c.fillStyle = D; rrOn(c, X - 2.4, Y - 2.4, w + 4.8, h + 4.8, r + 2); c.fill(); c.fillStyle = k; rrOn(c, X, Y, w, h, r); c.fill(); c.fillStyle = 'rgba(255,255,255,0.22)'; rrOn(c, X + 2, Y + 1.6, w - 4, 3.4, 1.6); c.fill(); c.fillStyle = 'rgba(60,20,40,0.2)'; rrOn(c, X + 1, Y + h - 5, w - 2, 4, 2); c.fill(); };
  for (const q of [-1, 1]) { box(q * 62 - 13, -30, 26, 52, 8, '#b8866c'); c.fillStyle = G1; circleOn(c, q * 62, -4, 9); c.fill(); c.fillStyle = D; circleOn(c, q * 62, -4, 4); c.fill(); } box(-50, -48, 100, 98, 14, A); for (let i = 0; i < 7; i++) box(-48 + i * 14, -64 + (i % 2) * 4, 11, 20, 4, i & 1 ? T1 : G1);
  c.fillStyle = D; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 5, -22); c.lineTo(q * 44, -33); c.lineTo(q * 45, -24); c.lineTo(q * 7, -13); c.fill(); rrOn(c, q * 25 - 15, -19, 30, 17, 6); c.fill(); } box(-9, -18, 18, 30, 6, L); c.fillStyle = D; rrOn(c, -34, 17, 68, 30, 8); c.fill(); c.fillStyle = '#fff2d0'; for (const q of [-26, -13, 0, 13, 26]) { c.beginPath(); c.moveTo(q - 5, 17); c.lineTo(q + 5, 17); c.lineTo(q, 27); c.fill(); }
  c.strokeStyle = T1; c.lineWidth = 3; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 44, 2); c.lineTo(q * 34, 8); c.lineTo(q * 44, 14); c.stroke(); } c.restore();
}
const KOTH_MASKS = { classic: [[16, 9.4, 0.92]], springs: [[16, 8.6, 0.8]], mitts: [[7.6, 10.2, 0.62], [24.4, 10.2, 0.62]], gold: [[7, 8.6, 0.72], [25, 8.6, 0.72]], shrink: [[16, 8.4, 1]] };
const KOTH_FIRES = { classic: [[8, 9], [24, 9], [11.4, 7], [20.6, 7]], springs: [[5.5, 6], [26.5, 6]], mitts: [[4, 10], [28, 10], [9.5, 6], [22.5, 6]], gold: [[3.5, 9], [28.5, 9], [12.5, 10], [19.5, 10]], shrink: [[11.5, 5], [20.5, 5], [7.5, 7], [24.5, 7]] };
function kothHillArt(name) {
  if (Quill.on()) return KothArt.pic('Hill' + name, 1010, 560, 25, 40, c => KothArt.hill(c, name), 1.35);
  return artSprite('kothHill' + name, 1010, 560, 25, 40, c => {
    const B = Brush, rows = KOTH_HILLS[name], [col, moss] = KOTH_STONE[name], sol = (x, y) => (y > 11 ? y < 16 && rows[11][x] === '#' : y >= 0 && x >= 0 && x < 32 && rows[y][x] === '#') && !(name === 'shrink' && y === 4 && (x < 15 || x > 16)), R = B.rng(name.length * 7);
    const runs = []; for (let y = 0; y < 16; y++) for (let x = 0; x < 32; x++) if (sol(x, y)) { let e = x; while (sol(e, y)) e++; runs.push([x, e, y]); x = e; }
    c.save(); c.beginPath(); for (const [a, b, y] of runs) c.rect(a * T, y * T, (b - a) * T, T + 0.6); c.clip(); for (const [a, b, y] of runs) B.stones(c, a * T, y * T, (b - a) * T, T, y > 11 ? B.dark(col, 0.18 + (y - 12) * 0.05) : col, y * 5 + a + name.length, { row: T, moss: y > 9 ? 0.4 : 0.12 });
    for (const [a, b, y] of runs) if (y > 3 && y < 12) for (let x = a; x < b; x++) { // a carved band on every other step
      const X = x * T + 15, Y = y * T + 16; if ((y + (name === 'gold' ? 1 : 0)) % 2) { c.strokeStyle = B.a(B.dark(col, 0.5), 0.55); c.lineWidth = 2.4; c.beginPath(); c.moveTo(X - 11, Y + 8); c.lineTo(X - 11, Y - 5); c.lineTo(X + 8, Y - 5); c.lineTo(X + 8, Y + 5); c.lineTo(X - 3, Y + 5); c.lineTo(X - 3, Y + 1); c.stroke(); c.strokeStyle = B.a(B.lite(col, 0.5), 0.35); c.lineWidth = 1.2; c.beginPath(); c.moveTo(X - 9.6, Y + 8); c.lineTo(X - 9.6, Y - 3.6); c.lineTo(X + 6, Y - 3.6); c.stroke(); } else if (x % 4 === 2) { c.fillStyle = B.dark(col, 0.45); circleOn(c, X, Y, 8); c.fill(); c.fillStyle = x % 8 === 2 ? '#3fb49c' : '#f0b83c'; circleOn(c, X, Y, 5.6); c.fill(); c.fillStyle = 'rgba(255,255,255,0.4)'; circleOn(c, X - 1.6, Y - 1.8, 1.8); c.fill(); }
    }
    const g = c.createLinearGradient(0, 4 * T, 0, 16 * T); g.addColorStop(0, 'rgba(255,244,214,0.16)'); g.addColorStop(0.4, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(28,8,36,0.62)'); c.fillStyle = g; c.fillRect(0, 0, 960, 480);
    // the foot glows from the lava
    const l = c.createLinearGradient(0, 11.4 * T, 0, 14 * T); l.addColorStop(0, 'rgba(255,120,50,0)'); l.addColorStop(1, 'rgba(255,110,40,0.34)'); c.fillStyle = l; for (const [x, w] of name === 'mitts' ? [[-10, 50], [350, 45], [565, 45], [920, 50]] : [[-10, 50], [920, 50]]) c.fillRect(x, 330, w, 160);
    // cracks with fire in them
    for (let i = 0; i < 9; i++) { let x = R(1, 31) * T, y = R(11.6, 14) * T; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += R(-16, 16); y += R(8, 20); c.lineTo(x, y); } c.strokeStyle = 'rgba(40,12,30,0.8)'; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#ff8a3c'; c.lineWidth = 2; c.stroke(); } c.restore();
    for (const m of KOTH_MASKS[name]) kothMask(c, m[0] * T, m[1] * T, m[2]);
    if (name === 'springs') for (const x of [16]) { c.fillStyle = '#4a4038'; c.beginPath(); c.ellipse(x * T, 4 * T + 2, 26, 6, 0, 0, 6.3); c.fill(); }
    // the steps: a slab with a gold edge on everything you can stand on, moss, ferns and flowers in the corners
    for (const [a, b, y] of runs) { let x = a; while (x < b) { if (sol(x, y - 1)) { x++; continue; } let e = x; while (e < b && !sol(e, y - 1)) e++; const l0 = x * T - (sol(x - 1, y) ? 0 : 5), r0 = e * T + (sol(e, y) ? 0 : 5), Y = y * T; c.fillStyle = 'rgba(30,10,36,0.34)'; c.fillRect(l0 + 2, Y + 9, r0 - l0 - 4, 5); c.fillStyle = B.dark(col, 0.5); rrOn(c, l0 - 1, Y - 1, r0 - l0 + 2, 12, 4); c.fill(); const g3 = c.createLinearGradient(0, Y, 0, Y + 10); g3.addColorStop(0, B.lite(col, 0.55)); g3.addColorStop(1, B.lite(col, 0.08)); c.fillStyle = g3; rrOn(c, l0, Y, r0 - l0, 10, 3); c.fill(); c.fillStyle = '#e8b03a'; c.fillRect(l0 + 3, Y + 6.4, r0 - l0 - 6, 1.8); c.strokeStyle = B.a(B.dark(col, 0.5), 0.5); c.lineWidth = 1.2; for (let q = Math.ceil(l0 / 45) * 45 + (y % 2) * 20; q < r0 - 4; q += 45) { c.beginPath(); c.moveTo(q, Y + 1); c.lineTo(q, Y + 9); c.stroke(); }
      const top = y === Math.min(...runs.map(q => q[2])); if (!top) { for (let i = 0; i < (e - x) * 2.2; i++) { const X = R(l0 + 6, r0 - 6), w = R(6, 20); c.fillStyle = i % 2 ? moss : B.lite(moss, 0.22); c.beginPath(); c.ellipse(X, Y + 1, w * 0.6, 3, 0, 0, 6.3); c.fill(); if (i % 3 === 0) { c.beginPath(); c.moveTo(X - 3, Y + 2); c.quadraticCurveTo(X, Y + R(12, 24), X + 2, Y + 2); c.fill(); } } if (R() < 0.8) B.fern(c, (R() < 0.5 && !sol(x - 1, y - 1) ? e * T - 16 : sol(x - 1, y - 1) ? x * T + 11 : e * T - 12), Y + 2, R(16, 26), { leaf: moss }, y + a); if (R() < 0.5) B.flowers(c, l0 + 12, r0 - 12, () => Y + 1, ['#ff8fb0', '#ffd447', '#ffffff', '#8fe0f0'], y, 34); } x = e; } }
    for (const [a, b, y] of runs) { c.fillStyle = 'rgba(30,10,36,0.42)'; if (!sol(a - 1, y)) c.fillRect(a * T, y * T + 10, 3, 20); if (!sol(b, y)) { c.fillRect(b * T - 6, y * T + 10, 6, 20); } }
  }, 1.35);
}
// planks: a rope bridge over the lava, or slabs of stone on carved heads
function kothPlanks(st) {
  if (Quill.on()) return KothArt.planks(st);
  const rows = KOTH_HILLS[st.arena], t = G.clock; for (let y = 0; y < 12; y++) for (let x = 0; x < 32; x++) {
    if (rows[y][x] !== '=') continue; let e = x; while (rows[y][e] === '=') e++; const X = (KOTH_X + x) * T, Y = (KOTH_Y + y) * T, w = (e - x) * T;
    if (st.arena === 'mitts') { const n = Math.round(w / 14), on = G.players.filter(p => p.alive && p.grounded && Math.abs(p.y + p.h - Y) < 3 && p.x + p.w > X && p.x < X + w), sag = i => { let d = 5 * Math.sin(i / n * Math.PI); for (const p of on) d += 5 * Math.max(0, 1 - Math.abs(X + (i + 0.5) * w / n - p.x - 11) / 70); return Math.min(d, 9) + Math.sin(t * 2 + i * 0.5) * 0.7; };
      for (const side of [0, 1]) { const dy = side ? 0 : -26; ctx.strokeStyle = '#5a3a24'; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i <= n; i++) ctx.lineTo(X + i * w / n, Y + dy + sag(i) + (side ? 5 : 0)); ctx.stroke(); ctx.strokeStyle = '#e0b878'; ctx.lineWidth = 2.6; ctx.stroke(); if (!side) for (let i = 1; i < n; i += 2) { ctx.strokeStyle = '#a87c4c'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(X + i * w / n, Y - 26 + sag(i)); ctx.lineTo(X + i * w / n, Y + sag(i)); ctx.stroke(); } }
      const sp = artSprite('kothBoard', 18, 14, 9, 2, c => { c.fillStyle = '#4a2c1c'; rrOn(c, -6.6, -1, 13.2, 11, 2.4); c.fill(); c.fillStyle = '#b87a48'; rrOn(c, -5.6, 0, 11.2, 8.4, 2); c.fill(); c.fillStyle = '#e0ac74'; rrOn(c, -5, 0.6, 10, 2.2, 1); c.fill(); c.strokeStyle = '#8a5430'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-4, 5); c.lineTo(4, 5.6); c.stroke(); }, 1.6); for (let i = 0; i < n; i++) blitSprite(sp, X + (i + 0.5) * w / n, Y + sag(i + 0.5));
      for (const s of [0, 1]) blitSprite(artSprite('kothPost', 26, 60, 13, 48, c => { Brush.beam(c, 0, 8, 0, -38, 11, '#8a5a38'); c.fillStyle = '#f0b83c'; circleOn(c, 0, -40, 6.4); c.fill(); c.fillStyle = '#3fb49c'; circleOn(c, 0, -40, 3); c.fill(); }, 1.6), X + (s ? w + 7 : -7), Y);
    } else blitSprite(artSprite('kothSlab' + (e - x), w + 24, 70, 12, 8, c => { const B = Brush; for (const q of [w * 0.2, w * 0.8]) { c.fillStyle = '#4f3034'; c.beginPath(); c.moveTo(q - 15, 8); c.lineTo(q + 15, 8); c.lineTo(q + 10, 38); c.quadraticCurveTo(q, 48, q - 10, 38); c.fill(); c.fillStyle = '#b8866c'; c.beginPath(); c.moveTo(q - 12.6, 8); c.lineTo(q + 12.6, 8); c.lineTo(q + 8.4, 37); c.quadraticCurveTo(q, 45, q - 8.4, 37); c.fill(); c.fillStyle = '#4f3034'; for (const s of [-1, 1]) { circleOn(c, q + s * 5, 20, 3); c.fill(); } c.fillRect(q - 5, 30, 10, 3); c.fillStyle = '#ffb04a'; for (const s of [-1, 1]) { circleOn(c, q + s * 5, 20, 1.6); c.fill(); } } c.fillStyle = '#4f3034'; rrOn(c, -7, -1, w + 14, 15, 5); c.fill(); B.stones(c, -5, 0, w + 10, 12, '#c89a78', 3 + w, { row: 12, moss: 0.4 }); c.fillStyle = '#f4d8b4'; rrOn(c, -4, 0, w + 8, 3, 1.4); c.fill(); c.fillStyle = '#e8b03a'; c.fillRect(-4, 9, w + 8, 2); B.grass(c, 0, w, () => 1.5, 6, ['#5f9a4c', '#8fc85c'], w); }, 1.35), X, Y); x = e;
  }
}
// where you score: a band of light, a fire bowl at each end, and more for whoever is behind
function kothDrawZone(st) {
  const hx = st.hx, top = st.sumTop, x0 = st.zoneX0 + st.zx, x1 = st.zoneX1 - st.zx, state = st.state, flick = Math.floor(G.clock * 8) % 2, live = !(st.sunFly > 0); if (!live) return;
  const col = state === 0 || state === 1 ? PCOL[state] : state === 2 ? PCOL[flick] : '#fff0c0'; ctx.save(); const g = ctx.createLinearGradient(0, top - 58, 0, top); g.addColorStop(0, Brush.a(col, 0)); g.addColorStop(1, Brush.a(col, state === -1 ? 0.16 : 0.34)); ctx.fillStyle = g; ctx.fillRect(x0, top - 58, x1 - x0, 58); ctx.fillStyle = Brush.a(col, state === -1 ? 0.6 : 0.95); ctx.fillRect(x0, top - 1, x1 - x0, 5); ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(x0, top - 1, x1 - x0, 1.4);
  if (state === 0 || state === 1) for (let i = 0; i < 9; i++) { const u = dpModK(G.clock * 0.7 + i * 0.37, 1), h = hash(i, 12) % 100 / 100; ctx.fillStyle = Brush.a(i & 1 ? '#ffffff' : col, 0.8 * (1 - u)); circle(x0 + 6 + h * (x1 - x0 - 12), top - 4 - u * 60, 2.6 * (1 - u) + 0.6); ctx.fill(); } ctx.restore(); Lumen.lamp(hx, top - 16, (x1 - x0) * 0.7 + 40, col, state === -1 ? 0.16 : 0.34);
  const sx0 = st.zoneX0, sx1 = st.zoneX1; for (const k of [0, 1]) { // the zone of whoever is behind reaches further (gold)
    const ext = kothCbExt(k, st.pl[k].drawB); if (ext < 2) continue; ctx.save(); ctx.globalAlpha = 0.35 + 0.45 * st.pl[k].drawB; const segs = []; for (const [a, b] of [[x0 - ext, x0], [x1, x1 + ext]]) { const ia = Math.max(a, sx0), ib = Math.min(b, sx1); if (ib - ia > 0.5) segs.push([ia, ib, st.fallN ? top + T : top]); if (a < sx0) segs.push([a, Math.min(b, sx0), top + T]); if (b > sx1) segs.push([Math.max(a, sx1), b, top + T]); }
    for (const [a, b, y] of segs) { ctx.fillStyle = C.gold; ctx.fillRect(a, y, b - a, 5); ctx.fillStyle = PCOL[k]; for (let x = a + 6; x < b - 3; x += 12) ctx.fillRect(x, y + 1, 4, 3); } ctx.restore();
  }
  for (const x of [x0 - 1, x1 + 1]) kothFlame(x, top + 2, 0.56, x, state === 0 || state === 1 ? PCOL[state] : state === 2 ? PCOL[flick] : '#ffb04a');
}
function kothDrawHill(st) {
  const X = KOTH_X * T, Y = KOTH_Y * T, t = G.clock, E = KOTH_EV; kothPlanks(st); blitSprite(kothHillArt(st.arena), X, Y);
  if (st.arena === 'shrink') { const c0 = Math.round(st.zoneX0 / T), blk = Quill.on() ? KothArt.pic('Blk', 44, 44, 7, 7, c => KothArt.loose(c), 1.5) : artSprite('kothBlk', 44, 44, 7, 7, c => { Brush.stones(c, 0, 0, T, T, '#a8746a', 4, { row: T }); c.fillStyle = '#f0d0a8'; rrOn(c, -2, 0, T + 4, 9, 3); c.fill(); c.fillStyle = '#e8b03a'; c.fillRect(0, 6, T, 2); c.strokeStyle = '#4a2030'; c.lineWidth = 2; c.beginPath(); c.moveTo(8, 9); c.lineTo(14, 18); c.lineTo(10, 30); c.moveTo(14, 18); c.lineTo(24, 24); c.stroke(); }, 1.5);
    for (let i = st.fallN; i < 2; i++) { const w = E.crumble[i] - G.match.roundT, sh = w < E.crumbleWarn && !reduceMotion ? Math.sin(t * 60) * 2 : 0; for (const x of [c0 + i, Math.round(st.zoneX1 / T) - 1 - i]) { blitSprite(blk, x * T + sh, st.sumTop); if (sh && G.tickN % 8 === 0) FX.dust(x * T + 15, st.sumTop + 28, 0, 1); } }
    for (const q of st.falls) { if (q.y > st.lavaY + 40) continue; ctx.save(); ctx.translate(q.x + 15, q.y + 15); ctx.rotate(q.r); ctx.translate(-15, -15); blitSprite(blk, 0, 0); ctx.restore(); } }
  // eyes in the stone that follow the fight, and lava from the mouths
  const cc = st.state === 0 || st.state === 1 ? PCOL[st.state] : '#ffb04a', px = (G.players[0].x + G.players[1].x) / 2 + 11, py = (G.players[0].y + G.players[1].y) / 2;
  for (const [mx, my, s] of KOTH_MASKS[st.arena]) { if (Quill.on()) { KothArt.eyes(st, mx, my, s, cc, px, py); continue; } const x = X + mx * T, y = Y + my * T, dx = clamp((px - x) / 200, -1, 1), dy = clamp((py - y) / 200, -1, 1); for (const q of [-1, 1]) { ctx.fillStyle = Brush.a(cc, 0.9); rr(x + (q * 25 - 12) * s, y - 17 * s, 24 * s, 13 * s, 5 * s); ctx.fill(); ctx.fillStyle = '#fffbe8'; circle(x + (q * 25 + dx * 6) * s, y + (-10.5 + dy * 2.4) * s, 4 * s); ctx.fill(); } Lumen.lamp(x, y - 8 * s, 90 * s, cc, 0.3);
    const m = Math.max(st.fans[0], st.fans[1]), g = ctx.createLinearGradient(0, y + 27 * s, 0, y + 46 * s); g.addColorStop(0, '#7a2430'); g.addColorStop(1, '#ffb347'); ctx.fillStyle = g; rr(x - 31 * s, y + 28 * s, 62 * s, 17 * s, 6 * s); ctx.fill(); if (m > 0.7) FX.smoke(x, y + 30 * s, 1, 'rgba(255,170,90,0.35)', 10); Lumen.lamp(x, y + 38 * s, 110 * s, '#ff8a3c', 0.4); }
  for (const [fx, fy] of KOTH_FIRES[st.arena]) { const y = Y + fy * T; if (y < st.lavaY - 6) kothFlame(X + fx * T, y + 1, 0.8, fx); }
  for (const sp of st.springs) kothVent(sp.x, sp.y, clamp(sp.t / 0.5, 0, 1), 1, sp.x); if (st.arena === 'springs') { const v = st.vent; kothVent(st.hx, st.sumTop, v.on > 0 ? 1 : 0, 1.5, 3, v.t < E.vent.warn ? 1 - v.t / E.vent.warn : 0); }
  for (const q of st.bombs) { const k = 1 - q.t / E.bomb.warn; ctx.save(); ctx.globalAlpha = 0.35 + 0.5 * k; ctx.strokeStyle = '#ffde7a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(q.x, q.y, E.bomb.r * (1.5 - 0.5 * k), 9 * (1.5 - 0.5 * k), 0, 0, 6.3); ctx.stroke(); ctx.fillStyle = 'rgba(255,90,50,0.35)'; ctx.beginPath(); ctx.ellipse(q.x, q.y, E.bomb.r * k, 9 * k, 0, 0, 6.3); ctx.fill(); ctx.restore(); }
}
// a hole that steams: k how hard it blows, warn it is about to
function kothVent(x, y, k, s, seed, warn = 0) {
  if (Quill.on()) return KothArt.ventLive(x, y, k, s, seed, warn);
  const t = G.clock; blitSprite(artSprite('kothVent', 70, 30, 35, 18, c => { c.fillStyle = '#4a3a34'; c.beginPath(); c.moveTo(-28, 4); c.quadraticCurveTo(-20, -11, -12, -12); c.lineTo(12, -12); c.quadraticCurveTo(20, -11, 28, 4); c.fill(); c.fillStyle = '#c8b090'; c.beginPath(); c.moveTo(-25, 3); c.quadraticCurveTo(-18, -9, -11, -10); c.lineTo(11, -10); c.quadraticCurveTo(18, -9, 25, 3); c.fill(); c.fillStyle = '#7fd8c8'; for (const q of [-17, 17]) { circleOn(c, q, -3, 2.4); c.fill(); } c.fillStyle = '#3a2430'; c.beginPath(); c.ellipse(0, -10, 11, 3.6, 0, 0, 6.3); c.fill(); c.fillStyle = '#ff8a3c'; c.beginPath(); c.ellipse(0, -9.4, 7.4, 2, 0, 0, 6.3); c.fill(); }, 1.6), x, y);
  const n = 7; for (let i = 0; i < n; i++) { const u = dpModK(t * (0.5 + 1.6 * k + warn) + i / n + seed * 0.13, 1), h = (30 + 190 * k + 30 * warn) * s; ctx.fillStyle = 'rgba(238,250,255,' + (0.34 + 0.4 * k) * (1 - u) + ')'; circle(x + Math.sin(u * 7 + i * 2 + t) * (3 + 8 * u), y - 10 - u * h, (4 + u * (12 + 14 * k)) * s * 0.9); ctx.fill(); }
  if (warn > 0) { ctx.strokeStyle = 'rgba(255,90,60,' + (0.5 + 0.5 * Math.sin(t * 24)) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y, 30, 6, 0, 0, 6.3); ctx.stroke(); }
}

/* ---------- the fighters ---------- */
function kothStarPath(x, y, r, ri) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? ri : r; ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); }
  ctx.closePath();
}
// a cartoon boxing glove centred on (x, y), pointing `face`; sc 1 = a fist about 20 px wide
function kothDrawGlove(x, y, sc, face, id, o = {}) {
  const sx = o.sx || 1, sy = o.sy || 1;
  ctx.save(); ctx.translate(x, y); ctx.rotate((o.rot || 0) * face); ctx.scale(face * sc * sx, sc * sy);
  const lw = 2 / sc;
  const base = o.gold ? C.gold : PDARK[id], light = o.gold ? '#fff0b0' : PCOL[id], line = o.gold ? C.goldDark : 'rgba(28,26,54,0.65)';
  if (o.glow > 0) { ctx.fillStyle = 'rgba(255,197,61,' + o.glow + ')'; circle(0, 0, 16); ctx.fill(); }
  if (Quill.on()) {
    KothArt.gloveLive(o, id); if (o.star) { kothStarPath(-11, 0, 4.6, 2); ctx.fillStyle = C.gold; ctx.fill(); }
    if (o.white > 0) { ctx.globalAlpha *= o.white; ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.ellipse(0, -0.5, 10.5, 9.5, 0, 0, 6.3); ctx.fill(); }
    ctx.restore(); return;
  }
  // cuff behind the fist: cream with a stripe in the player's colour
  ctx.fillStyle = '#fff3e0'; rr(-16, -6.5, 10, 13, 3); ctx.fill();
  ctx.fillStyle = o.gold ? C.goldDark : PCOL[id]; ctx.fillRect(-12.5, -6.5, 2.6, 13);
  ctx.strokeStyle = line; ctx.lineWidth = lw * 0.8; rr(-16, -6.5, 10, 13, 3); ctx.stroke();
  // the fist
  ctx.fillStyle = base; ctx.beginPath(); ctx.ellipse(0, 0.5, 10.5, 9.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = light; ctx.beginPath(); ctx.ellipse(-1, -2.5, 7.5, 5.5, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(0, 0.5, 10.5, 9.5, 0, 0, Math.PI * 2); ctx.stroke();
  // thumb on top, curled forward
  ctx.fillStyle = base; ctx.beginPath(); ctx.ellipse(1.5, -7.5, 5.5, 3.4, -0.15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = line; ctx.lineWidth = lw * 0.85; ctx.stroke();
  // knuckle crease and a shine
  ctx.strokeStyle = 'rgba(28,26,54,0.3)'; ctx.lineWidth = lw * 0.8; ctx.beginPath(); ctx.arc(3, 1.5, 5.5, -1.1, 1.2); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-3.5, -3.5, 2.6, 1.6, -0.5, 0, Math.PI * 2); ctx.fill();
  if (o.star) { kothStarPath(-11, 0, 4.6, 2); ctx.fillStyle = C.gold; ctx.fill(); ctx.strokeStyle = C.goldDark; ctx.lineWidth = lw * 0.6; ctx.stroke(); }
  if (o.white > 0) { ctx.globalAlpha = o.white; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0, 0.5, 10.5, 9.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.restore();
}
// the shared charge ring (CRITIQUE C2) + the player's glove: resting, puffing up, punching (on a spring), wobbling
function kothDrawFighter(p, s, st) {
  const cxp = p.x + p.w / 2, cy = p.y + p.h / 2, w = p.w * p.sx, h = p.h * p.sy, by = p.y + p.h;
  const charging = s.hold >= 0, full = charging && s.charge >= 1, warn = full && s.autoT >= KOTH.fullHold - KOTH.warnT;
  const flash10 = Math.floor(G.clock * 20) % 2 === 0; // 10 Hz white/gold
  // charge ring around the body (only once the hold is past the tap time)
  if (charging && s.hold >= KOTH.tapT) {
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(28,26,54,0.35)'; circle(cxp, cy, 20); ctx.stroke();
    let col = full ? C.gold : PCOL[p.id];
    if (full && s.fullT >= 0 && s.fullT < 0.1) col = '#ffffff';
    if (warn) col = flash10 ? '#ffffff' : C.gold;
    ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(cxp, cy, 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * s.charge); ctx.stroke();
  }
  // glove size: mitts x comeback x (bouncy) charge, capped
  const base = (st.twist === 'mitts' ? KOTH.mitts.draw : 1) * (1 + KOTH.cbDraw * s.drawB);
  let sc = Math.min(KOTH.drawMax, base * Math.max(0.6, s.gs));
  const face = p.face, gold = s.gold || (s.punchGold && s.punchT < 0.3);
  const restX = cxp + face * (w / 2 + 3), restY = by - h * 0.42 + Math.sin(G.clock * Math.PI * 6) * 1;
  let gx = restX, gy = restY, rot = 0, sx = 1, sy = 1, glow = 0, white = 0;
  const reach = kothReach(p.id, s.power), ext = s.punchT < 0.05 ? s.punchT / 0.05 : s.punchT < KOTH.activeT ? 1 : Math.max(0, 1 - (s.punchT - KOTH.activeT) / 0.12);
  if (charging) {
    // wound up behind the back (so the face stays visible) and puffing up: it breathes faster and wobbles more the fuller it gets
    gx = cxp - face * (w / 2 - 2 + 8 * (sc - 1)); gy = restY - 3;
    const wob = 0.04 + 0.08 * s.charge, f = 8 + 14 * s.charge;
    sx = 1 + wob * Math.sin(G.clock * f); sy = 1 - wob * Math.sin(G.clock * f);
    if (full) {
      glow = 0.35 + 0.35 * (0.5 + 0.5 * Math.sin(G.clock * Math.PI * 16));
      if (!reduceMotion) { const sh = warn ? 3 : 1.5; gx += (Math.random() * 2 - 1) * sh; gy += (Math.random() * 2 - 1) * sh; }
      if (s.fullT >= 0 && s.fullT < 0.1) white = 0.8;
      if (warn) white = flash10 ? 0.75 : 0;
    }
  } else if (ext > 0) {
    // the punch: the glove shoots out on a spring
    const tx = cxp + face * (p.w / 2 + reach - 9 * sc);
    gx = restX + (face > 0 ? Math.max(0, tx - restX) : Math.min(0, tx - restX)) * ext;
    sx = 1 + 0.25 * ext * (s.power >= 0.4 ? 1 : 0.4); sy = 1 - 0.12 * ext;
  } else if (s.wob > 0) {
    // a big miss: the glove droops and sways
    gy = restY + 6; rot = 0.7 + 0.35 * Math.sin(G.clock * 22);
  }
  // spring arm while punching
  if (!charging && ext > 0.05) {
    const x0 = cxp + face * (w / 2 - 2), x1 = gx - face * 12 * sc, n = 6, len = x1 - x0;
    if (Math.abs(len) > 3) {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const [lw, col] of [[4.5, 'rgba(28,26,54,0.55)'], [2.2, '#e9e6f5']]) {
        ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x0, gy);
        for (let i = 1; i < n; i++) ctx.lineTo(x0 + len * i / n, gy + (i % 2 ? -4.5 : 4.5));
        ctx.lineTo(x1, gy); ctx.stroke();
      }
    }
    if (s.power >= 0.4) {
      ctx.strokeStyle = PCOL[p.id]; ctx.lineWidth = 2.5; ctx.globalAlpha = 0.8 * ext;
      for (const dy of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(gx - face * (16 * sc + 4), gy + dy * sc * 0.8); ctx.lineTo(gx - face * (16 * sc + 18 + Math.abs(dy)), gy + dy * sc * 0.8); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
  }
  if (full || gold) Lumen.lamp(gx, gy, 90 * sc, C.gold, 0.4 + 0.3 * glow);
  kothDrawGlove(gx, gy, sc, face, p.id, { gold, star: s.b >= 0.3, glow, white, rot, sx, sy });
  // sparkles: half charge and up, and on a loaded golden glove
  if ((charging && s.charge >= 0.5) || s.gold) {
    ctx.fillStyle = s.gold ? '#fff6c8' : '#ffffff';
    for (let i = 0; i < 3; i++) {
      const a = G.clock * 5 + i * 2.1, r = 15 * sc;
      const x = gx + Math.cos(a) * r, y = gy + Math.sin(a) * r * 0.8, z = 1.6 + 1.2 * Math.abs(Math.sin(G.clock * 9 + i));
      ctx.beginPath(); ctx.moveTo(x, y - z * 2); ctx.lineTo(x + z * 0.6, y); ctx.lineTo(x, y + z * 2); ctx.lineTo(x - z * 0.6, y); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - z * 2, y); ctx.lineTo(x, y + z * 0.6); ctx.lineTo(x + z * 2, y); ctx.lineTo(x, y - z * 0.6); ctx.closePath(); ctx.fill();
    }
  }
  // wobble: little dizzy swirls over the glove
  if (s.wob > 0 && !charging) {
    ctx.strokeStyle = 'rgba(28,26,54,0.55)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(gx + (i ? 5 : -5) * face, gy - 14 * sc - i * 3, 3, G.clock * 12 + i, G.clock * 12 + i + 4.5); ctx.stroke(); }
  }
}
function kothDrawPickup(g) {
  const bob = Math.sin(G.clock * 3) * 4;
  ctx.fillStyle = 'rgba(255,215,90,0.3)'; circle(g.x, g.y + bob, 20 + Math.sin(G.clock * 5) * 2); ctx.fill();
  kothDrawGlove(g.x + 3, g.y + bob, 1.05, 1, 0, { gold: true, rot: Math.sin(G.clock * 2) * 0.2 });
  ctx.fillStyle = '#fff6c8';
  for (let i = 0; i < 3; i++) {
    const a = G.clock * 3 + i * 2.1, x = g.x + Math.cos(a) * 22, y = g.y + bob + Math.sin(a) * 16, z = 1.5 + Math.abs(Math.sin(G.clock * 7 + i)) * 1.5;
    ctx.beginPath(); ctx.moveTo(x, y - z * 2); ctx.lineTo(x + z * 0.6, y); ctx.lineTo(x, y + z * 2); ctx.lineTo(x - z * 0.6, y); ctx.closePath(); ctx.fill();
  }
}

/* ---------- the hooks ---------- */
Object.assign(MODES.koth, {
  backdrop() { const st = G.mst, n = clamp(st.round || 1, 1, 5) - 1; Backdrop.draw('koth' + (n + 1)); Lumen.look(KOTH_SKIES[n].look); if (G.slow < 1 && G.clock > (st.slowEnd || 0)) G.slow = 1; return true; },
  back() { if (!G.mst.pl) return; if (Quill.on()) KothArt.rim(G.mst); kothWheel(G.mst); },
  draw() {
    const st = G.mst; if (!st.pl) return; if (G.mode === 'paused') st.sawPause = true; Cam.lead = { x: st.hx, y: st.sumTop + 6 }; kothDrawHill(st); kothDrawZone(st); if (st.gold) kothDrawPickup(st.gold);
    for (const p of G.players) { const s = st.pl[p.id]; if (G.match && G.match.end && G.match.end.winner === p.id) { p.pose = 'cheer'; p.mood = 'happy'; } else { p.pose = null; p.mood = s.hot > 0 || s.hurt < 0.6 ? 'scared' : s.hold >= KOTH.tapT ? 'fierce' : null; } }
  },
  drawTop() {
    const st = G.mst; if (!st.pl) return; W4.scout(this, st2 => KothArt.later(st2)); for (const p of G.players) if (p.alive) kothDrawFighter(p, st.pl[p.id], st);
    for (const q of st.stars) { ctx.save(); ctx.globalAlpha = clamp((q.life - q.t) / 0.3, 0, 1); ctx.translate(q.x, q.y); ctx.rotate(q.rot); kothStarPath(0, 0, 7.4, 3.2); ctx.fillStyle = C.gold; ctx.fill(); ctx.strokeStyle = C.goldDark; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); }
    Pools.draw(); if (Quill.on()) KothArt.lava(); const t = G.clock, v = Cam.view(); for (const q of st.bombs) { if (Quill.on()) { KothArt.bombLive(q); continue; } const k = q.t / KOTH_EV.bomb.warn, x = q.x + 150 * k, y = q.y - 560 * k; Lumen.lamp(x, y, 130, '#ff8a3c', 0.8); for (let i = 5; i >= 0; i--) { ctx.fillStyle = ['#fff0a8', '#ffc45a', '#ff8a3c', '#e8503a', '#8a3040', '#4a2434'][i]; ctx.globalAlpha = 1 - i * 0.15; circle(x + i * 7, y - i * 24, 13 - i * 1.6); ctx.fill(); } ctx.globalAlpha = 1; ctx.fillStyle = '#4a2030'; circle(x, y, 12); ctx.fill(); ctx.fillStyle = '#ff9a4a'; circle(x - 2, y - 2, 6); ctx.fill(); }
    // what the air carries: petals, seeds, sparks, fireflies, ash
    const n = clamp(st.round || 1, 1, 5) - 1; for (let i = 0; i < (n === 4 ? 46 : 20); i++) { const h = hash(i, 90) % 997 / 997, h2 = hash(i, 91) % 991 / 991, up = n === 4 || n === 3, x = v.x + dpModK(h * 1700 + t * (up ? 14 : 26) * (0.5 + h2) - v.x * 0.5, v.w + 60) - 30, y = v.y + dpModK(h2 * 1100 + t * (up ? -34 : 20) * (0.5 + h) - v.y * 0.5, v.h + 60) - 30, k = 0.5 + 0.5 * Math.sin(t * (2 + h * 3) + i); ctx.fillStyle = n === 4 ? (i % 3 ? 'rgba(255,170,80,' + (0.5 + 0.4 * k) + ')' : 'rgba(40,20,30,0.6)') : n === 3 ? 'rgba(220,255,150,' + 0.85 * k * k + ')' : i % 2 ? 'rgba(255,190,205,0.8)' : 'rgba(255,240,190,0.8)'; ctx.save(); ctx.translate(x, y); ctx.rotate(t + i); ctx.beginPath(); ctx.ellipse(0, 0, n < 3 ? 4 : 2, n < 3 ? 2 : 2, 0, 0, 6.3); ctx.fill(); ctx.restore(); }
  },
  // the hill's name and what it does, on the round card
  roundLines() { const st = G.mst, tw = KOTH_TWISTS[st.twist]; if (!st.pl || !tw) return null; return !st.sd ? [tw.name, tw.hint] : [KOTH_TWISTS.sd.name, st.twist !== 'classic' ? 'First to ' + KOTH.sdTarget + ' seconds · ' + tw.name : KOTH_TWISTS.sd.hint]; },
  hud() {
    const st = G.mst, m = G.match; if (!st.pl || !m) return; const big = hudBig();
    kothMeters(st, big);
    if (m.phase === 'live' && m.round === 1) for (const p of G.players) if (!st.megas[p.id] && p.stun <= 0 && m.roundT > 1 && m.roundT < 9) HUD.prompt(p.id, 'act', m.roundT < 4.5 ? 'Punch' : 'Hold: MEGA punch');
    for (const q of st.pops) kothDrawPop(q, big);
  },
});
// two bars either side of the clock: seconds on the hill
function kothMeters(st, big) {
  const y = big ? 60 : 49, h = big ? 28 : 22, w = big ? 190 : 170, gap = big ? 52 : 40, live = G.match.phase === 'live'; for (const k of [0, 1]) {
    const s = st.pl[k], f = clamp(st.meter[k] / st.target, 0, 1), on = st.state === k && live, x = k ? W / 2 + gap : W / 2 - gap - w, cb = s.drawB > 0.05; const rd = Quill.on() ? 5 : h / 2; if (Quill.on()) Quill.tag(x, y, w, h); else { ctx.fillStyle = 'rgba(23,25,29,0.82)'; rr(x, y, w, h, rd); ctx.fill(); } if (on || f > 0.7) { ctx.strokeStyle = Brush.a(on ? '#ffffff' : PCOL[k], on ? 0.9 : 0.5 + 0.4 * Math.sin(G.clock * 12)); ctx.lineWidth = 2; rr(x, y, w, h, rd); ctx.stroke(); }
    const n = 10, bw = (w - 54 - 9) / n, bx = k ? x + 44 : x + 10; for (let i = 0; i < n; i++) { const j = k ? i : n - 1 - i, u = clamp(f * n - i, 0, 1), X = bx + j * (bw + 1); ctx.fillStyle = 'rgba(255,255,255,0.13)'; rr(X, y + 5, bw, h - 10, 2); ctx.fill(); if (u > 0) { ctx.fillStyle = PCOL[k]; rr(k ? X : X + bw * (1 - u), y + 5, bw * u, h - 10, 2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(k ? X : X + bw * (1 - u), y + 6, bw * u, 2); } }
    text(String(Math.floor(st.meter[k] + 1e-6)), k ? x + 24 : x + w - 24, y + h / 2 + 1, big ? 22 : 18, on ? '#ffffff' : C.paper, 'center'); const rate = (st.hot ? KOTH.hotMul : 1) * (1 + (KOTH.cbRate - 1) * s.b); if (rate > 1.05 && live) text('×' + (Math.round(rate * 10) / 10), k ? x + w + 8 : x - 8, y + h / 2 + 1, big ? 19 : 15, C.gold, k ? 'left' : 'right');
  }
}
// a word that rises and fades. One that would lie on another (a punch into a wall: BAM! and SPLAT!) stands above it, or
// under it where there is no room, and stays there
function kothDrawPop(q, big) {
  const f = q.t / q.life, sc = (q.big ? (q.t < 0.15 ? 0.4 + 4.6 * q.t : 1 + 0.15 * Math.max(0, 1 - (q.t - 0.15) / 0.1)) : 1) * (big ? 1.3 : 1), size = q.size * (big ? 1.3 : 1);
  const X = W4.midX(Cam.sx(q.x), q.txt, q.size * sc); let Y = clamp(Cam.sy(q.y), 112, H - 30) - q.rise * f;
  if (q.dy == null) {
    q.dy = 0; const wide = W4.half(q.txt, size) - 14, on = y => G.mst.pops.find(o => o !== q && o.Y != null && Math.abs(o.X - X) < wide + W4.half(o.txt, o.high) - 6 && Math.abs(o.Y - y) < (size + o.high) * 0.55);
    for (const up of [-1, 1]) { let y = Y, o; for (let n = 0; n < 4 && (o = on(y)); n++) y = o.Y + up * (size + o.high) * 0.6; if (y > 90 && !on(y)) { q.dy = y - Y; break; } }
  }
  Y += q.dy; q.X = X; q.Y = Y; q.high = size; ctx.save(); ctx.globalAlpha = clamp((q.life - q.t) / 0.25, 0, 1); bigText(q.txt, X, Y, q.size, q.col, sc); ctx.restore();
}
