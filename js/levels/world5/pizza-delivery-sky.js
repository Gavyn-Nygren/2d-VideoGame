/* Pip & Bo - Level 5-2 Pizza Delivery: what lies behind the round, from the golden hour to night.
     pizza1 the bay in the golden hour   pizza2 vineyards and the sea at sunset   pizza3 the old town at dusk, lanterns rising
     pizza4 a sea of roofs under the moon   pizza5 high over the lit town
   The clock tower stands in every one of them and comes closer: that is where the last order goes. */
'use strict';

const PIZ_ART = {
  walls: ['#f0cf8e', '#e2a06a', '#efe0c0', '#e6b09a', '#c9cfa8', '#f3d9a6', '#d98f6c', '#dfd3c4', '#a9c4c4', '#eab8a0'],
  roofs: ['#b8573a', '#a84a34', '#c26a42', '#9a4634', '#b0603c'],
  // a house of the town seen from far away: x the middle, y the foot. lit: how many of the windows glow
  far(c, x, y, w, h, R, o = {}) {
    const tint = o.tint || '#8890b8', k = o.k || 0, wall = Brush.mix(R.pick(this.walls), tint, k), roof = Brush.mix(R.pick(this.roofs), tint, k * 0.9), side = Brush.dark(wall, 0.24), kind = o.kind === undefined ? R.int(0, 6) : o.kind, x0 = x - w / 2, y0 = y - h;
    const g = c.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, side); g.addColorStop(0.75, wall); g.addColorStop(1, Brush.lite(wall, 0.16)); c.fillStyle = g; c.fillRect(x0, y0, w, h + (o.foot === undefined ? 40 : o.foot));
    c.fillStyle = Brush.a(Brush.dark(wall, 0.5), 0.14); c.fillRect(x0, y0, w, h * 0.07);
    const nx = Math.max(1, Math.round(w / 11)), ny = Math.max(1, Math.round(h / 15)); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (R() < 0.14) continue; const wx = x0 + (i + 0.5) / nx * w, wy = y0 + (j + 0.55) / ny * h, ww = Math.min(4.6, w / nx * 0.4), wh = ww * 1.55, on = R() < (o.lit || 0); c.fillStyle = on ? '#ffd27a' : Brush.dark(wall, 0.52); c.fillRect(wx - ww / 2, wy - wh / 2, ww, wh); if (!on) { c.fillStyle = Brush.mix(R.pick(['#5f8a78', '#6a86a0', '#a4653f']), tint, k); c.fillRect(wx - ww / 2 - 1.5, wy - wh / 2, 1.4, wh); c.fillRect(wx + ww / 2 + 0.2, wy - wh / 2, 1.4, wh); } }
    c.fillStyle = Brush.dark(roof, 0.28); if (kind < 4) { const rh = Math.min(w * 0.32, 14 + w * 0.08); c.beginPath(); c.moveTo(x0 - 2, y0 + 1); c.lineTo(x0 + w * 0.22, y0 - rh); c.lineTo(x0 + w * 0.8, y0 - rh); c.lineTo(x0 + w + 2, y0 + 1); c.fill(); c.fillStyle = roof; c.beginPath(); c.moveTo(x0 + w * 0.12, y0 - 0.5); c.lineTo(x0 + w * 0.28, y0 - rh); c.lineTo(x0 + w * 0.8, y0 - rh); c.lineTo(x0 + w + 2, y0 - 0.5); c.fill(); c.strokeStyle = Brush.a(Brush.dark(roof, 0.4), 0.35); c.lineWidth = 0.7; c.beginPath(); for (let i = 1; i < w / 4; i++) { c.moveTo(x0 + i * 4, y0); c.lineTo(x0 + w * 0.22 + i * 4 * 0.58, y0 - rh); } c.stroke(); if (R() < 0.6) { c.fillStyle = Brush.dark(wall, 0.3); c.fillRect(x0 + w * R(0.3, 0.65), y0 - rh - 6, 4, 9); } }
    else if (kind === 4) { c.fillRect(x0 - 1.5, y0 - 3, w + 3, 4); c.fillStyle = Brush.mix('#5a9a5a', tint, k); for (let i = 0; i < w / 5; i++) { circleOn(c, x0 + 3 + i * 5, y0 - 4, R(1.6, 3)); c.fill(); } }
    else if (kind === 5) { c.beginPath(); c.moveTo(x0 - 1, y0 + 1); c.lineTo(x, y0 - w * 0.7); c.lineTo(x0 + w + 1, y0 + 1); c.fill(); c.fillStyle = roof; c.beginPath(); c.moveTo(x - w * 0.1, y0 + 1); c.lineTo(x, y0 - w * 0.7); c.lineTo(x0 + w + 1, y0 + 1); c.fill(); }
    else { c.fillStyle = Brush.mix('#4f9088', tint, k * 0.8); c.beginPath(); c.ellipse(x, y0 + 1, w * 0.46, w * 0.5, 0, Math.PI, 0); c.fill(); c.fillStyle = 'rgba(255,255,255,0.2)'; c.beginPath(); c.ellipse(x + w * 0.12, y0 + 1, w * 0.16, w * 0.42, 0, Math.PI, 0); c.fill(); c.fillStyle = Brush.dark(wall, 0.2); c.fillRect(x - 2, y0 - w * 0.5 - 6, 4, 8); }
  },
  // the clock tower, s px high, foot at y
  tower(c, x, y, s, o = {}) {
    const wall = o.wall || '#d9b98c', w = s * 0.2, g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, Brush.dark(wall, 0.36)); g.addColorStop(0.7, wall); g.addColorStop(1, Brush.lite(wall, 0.2)); c.fillStyle = g; c.fillRect(x - w / 2, y - s * 0.78, w, s * 0.78 + 30);
    for (const k of [0.2, 0.42, 0.62, 0.78]) { c.fillStyle = Brush.lite(wall, 0.1); c.fillRect(x - w * 0.58, y - s * k, w * 1.16, s * 0.018); c.fillStyle = Brush.a(Brush.dark(wall, 0.5), 0.5); c.fillRect(x - w * 0.5, y - s * k + s * 0.018, w, s * 0.01); }
    c.fillStyle = Brush.dark(wall, 0.55); for (const k of [0.1, 0.3, 0.5]) for (const q of [-0.22, 0.22]) { rrOn(c, x + q * w - w * 0.07, y - s * k - s * 0.03, w * 0.14, s * 0.055, w * 0.07); c.fill(); }
    c.fillStyle = o.face || '#fff3d2'; circleOn(c, x, y - s * 0.7, w * 0.36); c.fill(); c.strokeStyle = Brush.dark(wall, 0.55); c.lineWidth = Math.max(1, s * 0.009); c.stroke(); c.beginPath(); c.moveTo(x, y - s * 0.7); c.lineTo(x, y - s * 0.7 - w * 0.27); c.moveTo(x, y - s * 0.7); c.lineTo(x + w * 0.18, y - s * 0.7 + w * 0.06); c.stroke();
    c.fillStyle = Brush.dark(wall, 0.16); c.fillRect(x - w * 0.62, y - s * 0.815, w * 1.24, s * 0.04); c.fillStyle = g; for (const q of [-0.42, 0, 0.42]) c.fillRect(x + q * w - w * 0.07, y - s * 0.93, w * 0.14, s * 0.12); c.fillRect(x - w * 0.52, y - s * 0.94, w * 1.04, s * 0.025);
    c.fillStyle = o.roof || '#4f8a80'; c.beginPath(); c.moveTo(x - w * 0.56, y - s * 0.935); c.quadraticCurveTo(x - w * 0.3, y - s * 1.02, x, y - s * 1.16); c.quadraticCurveTo(x + w * 0.3, y - s * 1.02, x + w * 0.56, y - s * 0.935); c.fill(); c.fillStyle = 'rgba(255,255,255,0.16)'; c.beginPath(); c.moveTo(x + w * 0.1, y - s * 0.935); c.quadraticCurveTo(x + w * 0.12, y - s * 1.03, x, y - s * 1.16); c.quadraticCurveTo(x + w * 0.3, y - s * 1.02, x + w * 0.56, y - s * 0.935); c.fill(); c.fillStyle = '#e8b23f'; circleOn(c, x, y - s * 0.85, w * 0.1); c.fill();
  },
  // a town on a hill: rows of houses under the line f, back to front. o: { rows, dy, w, h, k, lit, tint, trees }
  town(c, w, f, R, p, o) {
    for (let j = 0; j < o.rows; j++) for (let x = R(0, 20); x < w; ) { const bw = R(o.w[0], o.w[1]), bh = R(o.h[0], o.h[1]), X = x + bw / 2, y = f(X) + j * o.dy + R(-4, 4); if (o.gap && o.gap(X, j)) { x += bw; continue; } p(X, bw, q => (R() < (o.trees || 0.12) ? Brush.tree(c, q, y + 8, bh * R(0.8, 1.3), { leaf: Brush.mix('#4a7d4e', o.tint, (o.k || 0) * 0.8) }, j * 40 + Math.floor(R(0, 99)), R.pick(['poplar', 'oak', 'poplar'])) : this.far(c, q, y, bw, bh, R, o))); x += bw * R(0.86, 1.25); }
  },
  // (plain paint, no pen: hatching would cut the light on the water into boxes)
  sea(c0, w, h, y0, cols, glint, x, R, wide = 120) { const c = Quill.raw(c0), T = q => (Quill.on() ? Quill.tone(q) : q), g = c.createLinearGradient(0, y0, 0, h); cols.forEach((q, i) => g.addColorStop(i / (cols.length - 1), T(q))); c.fillStyle = g; c.fillRect(0, y0, w, h - y0); for (let i = 0; i < 620; i++) { const u = R(), y = y0 + 2 + (h - y0) * u * u, near = R() < 0.6, X = near ? x + R(-1, 1) * R(0, 1) * (wide * 0.3 + wide * 1.7 * u) : R(0, w), l = 7 + 30 * u + R(0, 10); c.fillStyle = Brush.a(T(near ? glint : i & 1 ? '#ffffff' : cols[cols.length - 1]), near ? R(0.25, 0.75) : R(0.06, 0.24)); c.beginPath(); c.ellipse(X + l / 2, y, l / 2, 0.5 + 0.9 * u, 0, 0, 6.3); c.fill(); } },
  boat(x, y, s, sail, t, lamp) { ctx.save(); ctx.translate(x, y + Math.sin(t * 1.1 + x * 0.05) * 1.2 * s); ctx.rotate(Math.sin(t * 0.9 + x * 0.03) * 0.03); ctx.scale(s, s); ctx.fillStyle = '#7a4a34'; ctx.beginPath(); ctx.moveTo(-17, -4); ctx.lineTo(19, -5); ctx.quadraticCurveTo(14, 4, 8, 4); ctx.lineTo(-11, 4); ctx.fill(); ctx.fillStyle = '#f0e4cc'; ctx.fillRect(-15, -5, 32, 1.6); ctx.strokeStyle = '#5a3a2c'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(1, -4); ctx.lineTo(1, -42); ctx.stroke(); if (sail) { ctx.fillStyle = sail; ctx.beginPath(); ctx.moveTo(2.5, -40); ctx.quadraticCurveTo(20, -24, 17, -9); ctx.lineTo(2.5, -8); ctx.fill(); ctx.fillStyle = 'rgba(255,250,235,0.9)'; ctx.beginPath(); ctx.moveTo(0, -36); ctx.quadraticCurveTo(-12, -20, -13, -9); ctx.lineTo(0, -9); ctx.fill(); } if (lamp) { ctx.fillStyle = '#ffd98a'; circle(-9, -9, 2.2); ctx.fill(); } ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-22, 5, 44, 1.2); ctx.restore(); },
  paperLantern(x, y, s, t, k) { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 0.8 + k) * 0.08); ctx.scale(s, s); const g = ctx.createLinearGradient(0, -8, 0, 7); g.addColorStop(0, '#e8774a'); g.addColorStop(1, '#ffdf94'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-5, -8); ctx.quadraticCurveTo(0, -12, 5, -8); ctx.lineTo(6, 6); ctx.lineTo(-6, 6); ctx.fill(); ctx.fillStyle = '#fff4c4'; circle(0, 5, 1.8); ctx.fill(); ctx.restore(); },
};

/* ---------- 1 the bay ---------- */
Backdrop.scene('pizza1', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#4d9cc9'], [0.3, '#8fc4d4'], [0.5, '#f3dcae'], [0.64, '#ffc98a'], [1, '#ffdca8']], { sun: [664, 214, 30, '#ffd27a'], streaks: 10, seed: 4 }); },
  clouds: { n: 7, y: [60, 190], w: [120, 300], pal: { lite: '#fff4dc', mid: '#f6cfa8', dark: '#c79a9c' }, speed: 4, par: 0.03 },
  layers: [
    { par: 0.04, w: 1.5, blur: 0.8, paint(c, w, h) { Brush.range(c, w, h, { base: 322, amp: 92, n: 7, col: '#9fb0c0', lite: '#e8cfae', dark: '#8596b0', haze: '#f2d4a8', seed: 12 }); } },
    { par: 0.1, w: 1.6, paint(c, w, h, R, p) { // the open bay, a headland with a lighthouse
      PIZ_ART.sea(c, w, h, 312, ['#f0c48c', '#8fb9b4', '#3f8f9c', '#1f6a80'], '#fff0c0', w * 0.44, R, 150);
      p(w * 0.8, 250, X => { c.fillStyle = '#8a9a78'; c.beginPath(); c.moveTo(X - 230, 332); c.quadraticCurveTo(X - 150, 318, X - 110, 290); c.quadraticCurveTo(X - 40, 262, X + 30, 276); c.quadraticCurveTo(X + 130, 286, X + 240, 332); c.fill(); c.fillStyle = 'rgba(255,226,160,0.35)'; c.beginPath(); c.moveTo(X - 110, 290); c.quadraticCurveTo(X - 40, 262, X + 30, 276); c.quadraticCurveTo(X - 40, 276, X - 130, 312); c.fill(); for (let i = 0; i < 16; i++) Brush.tree(c, X - 90 + i * 14 + R(-5, 5), 294 + R(-8, 14), R(16, 30), { leaf: R.pick(['#6d8a5e', '#7d9566']) }, i, R.pick(['pine', 'poplar', 'oak'])); for (let i = 0; i < 7; i++) PIZ_ART.far(c, X + 60 + i * 19, 304 + i * 3, R(12, 17), R(12, 20), R, { k: 0.2, tint: '#d8b89a' });
        c.fillStyle = '#f6ead2'; c.beginPath(); c.moveTo(X - 152, 316); c.lineTo(X - 147, 242); c.lineTo(X - 135, 242); c.lineTo(X - 130, 316); c.fill(); c.fillStyle = '#d2583f'; for (const k of [256, 280, 304]) c.fillRect(X - 150, k, 18, 9); c.fillStyle = '#3a4460'; c.fillRect(X - 149, 238, 16, 4); c.fillStyle = '#ffe6a0'; c.fillRect(X - 146, 229, 10, 9); c.fillStyle = '#d2583f'; c.beginPath(); c.moveTo(X - 149, 229); c.lineTo(X - 141, 220); c.lineTo(X - 133, 229); c.fill(); });
    } },
    { par: 0.22, w: 1.9, below: '#4a6a60', paint(c, w, h, R, p) { // the town climbs its hill across the water, the clock tower on top
      const f = x => { const u = ((x / w) % 1 + 1) % 1, b = v => Math.exp(-Math.pow((u - v) / 0.115, 2)), s = 412 - 176 * b(0.36) - 74 * b(0.6) - 40 * b(0.12); return s; };
      c.fillStyle = '#7d8a62'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 6) c.lineTo(x, Math.min(424, f(x) + 6)); c.lineTo(w, h); c.fill(); for (let i = 0; i < 26; i++) { const x = R(0.16, 0.74) * w; Brush.tree(c, x, f(x) + 8, R(24, 44), { leaf: R.pick(['#5f7f4e', '#6f8c55']) }, i, R.pick(['poplar', 'oak'])); }
      PIZ_ART.tower(c, w * 0.36, f(w * 0.36) + 10, 142, { wall: '#e0b98a' });
      PIZ_ART.town(c, w, x => f(x) + 14, R, p, { rows: 7, dy: 24, w: [22, 40], h: [22, 44], k: 0.1, tint: '#e0a878', lit: 0.05, gap: (x, j) => f(x) + 14 + j * 24 > 424 || f(x) > 404 });
      PIZ_ART.sea(c, w, h, 428, ['#6fa4a0', '#2f7f8c', '#1a5a70'], '#ffe6b0', w * 0.75, R, 260); c.fillStyle = '#c9ab84'; c.fillRect(0, 422, w * 0.76, 8); c.fillStyle = 'rgba(60,40,50,0.3)'; c.fillRect(0, 429, w * 0.76, 3);
      for (let i = 0; i < 24; i++) { const x = R(0.02, 0.74) * w; c.fillStyle = R.pick(['#e8e0cc', '#c75a40', '#3f7f9a', '#e0a83f']); c.beginPath(); c.moveTo(x - 9, 430); c.lineTo(x + 10, 429); c.lineTo(x + 6, 436); c.lineTo(x - 6, 436); c.fill(); c.strokeStyle = '#6a4a3a'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, 430); c.lineTo(x, 408 - R(0, 10)); c.stroke(); }
    } },
  ],
  live(t, k, at) {
    if (k === 0) BackLife.birds(t, 8, 150, 14, 'rgba(90,70,90,0.5)');
    if (k === 1) { const w = W * 1.6; for (let i = 0; i < 6; i++) { const q = at(((0.05 + i * 0.17) * w + t * (3 + i % 3) * (i & 1 ? 1 : -1) + w * 9) % w, 340 + (i * 37 % 60)); if (q.on) PIZ_ART.boat(q.x, q.y, (0.5 + (i * 37 % 60) / 90) * q.s, ['#e8774a', '#fff0d0', '#d8a03a'][i % 3], t); } }
    if (k === 2) for (let i = 0; i < 3; i++) { const q = at(W * 1.9 * (0.28 + i * 0.09), 300 + i * 34); if (q.on) BackLife.smoke(t + i * 2, q.x, q.y, 0.5 * q.s, '255,240,220'); }
  },
});

/* ---------- 2 sunset over the vineyards ---------- */
Backdrop.scene('pizza2', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#3f6aa8'], [0.24, '#8a8fb8'], [0.42, '#f0a884'], [0.58, '#ff9a5c'], [0.7, '#ffc070'], [1, '#ffd890']], { sun: [560, 262, 46, '#ff9a4a'], streaks: 14, seed: 9 }); },
  clouds: { n: 8, y: [50, 230], w: [120, 380], pal: { lite: '#ffd8a8', mid: '#e89a84', dark: '#8a6a94' }, speed: 5, par: 0.03 },
  layers: [
    { par: 0.05, w: 1.5, blur: 0.8, paint(c, w, h) { Brush.range(c, w, h, { base: 330, amp: 128, n: 8, col: '#a87a8c', lite: '#ffb888', dark: '#7a5f88', haze: '#ffb07a', seed: 44 }); } },
    { par: 0.12, w: 1.7, paint(c, w, h, R, p) { // hills with villages, an aqueduct in front of the sea
      PIZ_ART.sea(c, w, h, 322, ['#ffb070', '#c98a80', '#6a6a90'], '#ffe2a0', w * 0.4, R, 170); const f = Brush.ridge(66, w, 322, 40, 4); Brush.hill(c, w, h, x => f(x) + 26 * Math.max(0, Math.cos(x / w * 6.283 - 0.8 * 6.283 + 3.1416)), { top: '#b08a62', bot: '#8a6a60', rim: '#ffcf8a', seed: 2 });
      for (let i = 0; i < 40; i++) { const x = R(0, w); p(x, 24, X => Brush.tree(c, X, f(x) + R(8, 26), R(22, 44), { leaf: R.pick(['#8a7a4e', '#77704c', '#9a8450']), trunk: '#5a4244' }, i, R.pick(['poplar', 'poplar', 'oak', 'pine']))); } for (const [u, n] of [[0.16, 9], [0.56, 7], [0.84, 8]]) for (let i = 0; i < n; i++) { const x = (u + (i - n / 2) * 0.012) * w; p(x, 20, X => PIZ_ART.far(c, X, f(x) + 12 + (i % 3) * 7, R(15, 24), R(18, 32), R, { k: 0.22, tint: '#c07a6a', lit: 0.2 })); }
      p(w * 0.36, 260, X => { const y = f(w * 0.36) + 30; for (let j = 0; j < 2; j++) for (let i = -8; i < 9; i++) { c.fillStyle = Brush.mix('#d8a478', '#8a5f68', j * 0.12); const ax = X + i * 26, ay = y - 62 + j * 30; c.fillRect(ax - 4, ay, 8, 40); c.fillRect(ax - 13, ay - 3, 27, 7); c.beginPath(); c.arc(ax + 13, ay + 17, 13, Math.PI, 0); c.arc(ax + 13, ay + 17, 9, 0, Math.PI, true); c.fill(); } });
    } },
    { par: 0.26, w: 1.9, below: '#4a4a42', paint(c, w, h, R, p) { // vineyards in rows, a farm, cypress lanes, the tower on its hill
      const f = Brush.ridge(76, w, 352, 34, 3); p(w * 0.7, 120, X => { c.fillStyle = '#8a7050'; c.beginPath(); c.ellipse(X, f(w * 0.7) + 36, 190, 88, 0, Math.PI, 0); c.fill(); PIZ_ART.tower(c, X, f(w * 0.7) - 40, 150, { wall: '#d89a70', face: '#ffe9b0', roof: '#5f8078' }); for (let j = 0; j < 4; j++) for (let i = 0; i < 9 + j * 2; i++) PIZ_ART.far(c, X + (i - 4 - j) * 25 + R(-4, 4), f(w * 0.7) - 30 + j * 20 + Math.abs(i - 4 - j) * 5, R(20, 30), R(22, 38), R, { k: 0.12, tint: '#b0705a', lit: 0.22 }); });
      Brush.hill(c, w, h, f, { top: '#a89a52', bot: '#6a6f42', rim: '#ffe08a', tex: 'field', seed: 5 }); for (let i = 0; i < 9; i++) { const x0 = i / 9 * w + 20; p(x0, 90, X => { c.save(); c.translate(X, f(x0) + 24); c.transform(1, (f(x0 + 40) - f(x0 - 40)) / 80, 0, 1, 0, 0); for (let r = 0; r < 6; r++) for (let q = 0; q < 14; q++) { const s = 2.2 + r * 0.5; c.fillStyle = R.pick(['#6f7f3a', '#86923f', '#5c6f38']); circleOn(c, (q - 7) * (9 + r * 1.4) + r * 5, r * 10, s); c.fill(); if (R() < 0.2) { c.fillStyle = '#7a3a5a'; circleOn(c, (q - 7) * (9 + r * 1.4) + r * 5 + 1, r * 10 + 1.5, 1.1); c.fill(); } } c.restore(); }); }
      for (let i = 0; i < 30; i++) { const x = (i < 14 ? 0.1 + i * 0.014 : R(0, 1)) * w; if (Math.abs(x - w * 0.7) < 90) continue; p(x, 20, X => Brush.tree(c, X, f(x) + 8, R(44, 76), { leaf: R.pick(['#4f6a3a', '#5d7440', '#45603a']), trunk: '#4a3434' }, i + 9, i < 14 ? 'poplar' : R.pick(['poplar', 'oak', 'pine']))); } p(w * 0.42, 60, X => { PIZ_ART.far(c, X, f(w * 0.42) + 8, 54, 34, R, { kind: 0, lit: 0.4, foot: 2 }); PIZ_ART.far(c, X + 40, f(w * 0.42) + 8, 28, 52, R, { kind: 5, lit: 0.3, foot: 2 }); });
    } },
  ],
  live(t, k, at) {
    if (k === 0) BackLife.birds(t, 9, 130, -12, 'rgba(70,40,70,0.55)');
    if (k === 1) { const w = W * 1.7; for (let i = 0; i < 3; i++) { const q = at((0.3 + i * 0.13) * w + Math.sin(t * 0.05 + i) * 60, 338 + i * 4); if (q.on) PIZ_ART.boat(q.x, q.y, 0.45 * q.s, '#a8586a', t); } }
    if (k === 2) { const w = W * 1.9; let q = at(w * 0.43, 296); if (q.on) BackLife.smoke(t, q.x, q.y, 0.7 * q.s, '255,214,180'); for (let i = 0; i < 2; i++) { const b = at((0.2 + i * 0.36) * w + t * 7, 130 + i * 46 + Math.sin(t * 0.3 + i) * 8); if (b.on) { ctx.save(); ctx.translate(b.x, b.y); ctx.scale(b.s, b.s); for (let j = 0; j < 6; j++) { ctx.fillStyle = [['#e8573f', '#ffe2b0'], ['#3f8a8a', '#ffcf6a']][i][j & 1]; ctx.beginPath(); ctx.ellipse(0, 0, 24 * Math.cos(j / 6 * 1.57), 28, 0, 0, Math.PI * 2); ctx.fill(); } ctx.strokeStyle = '#5a3a3a'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-11, 24); ctx.lineTo(-5, 38); ctx.moveTo(11, 24); ctx.lineTo(5, 38); ctx.stroke(); ctx.fillStyle = '#8a5a34'; ctx.fillRect(-6, 37, 12, 8); ctx.fillStyle = '#ffd27a'; circle(0, 30, 2 + Math.sin(t * 20) * 0.5); ctx.fill(); ctx.restore(); } } }
  },
});

/* ---------- 3 the old town at dusk, lanterns rising ---------- */
Backdrop.scene('pizza3', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#16285c'], [0.3, '#3a4f8c'], [0.5, '#8a6a90'], [0.64, '#e08a78'], [0.78, '#ffb884'], [1, '#ffc890']], { stars: 90, streaks: 8, seed: 15 }); },
  clouds: { n: 6, y: [80, 240], w: [120, 320], pal: { lite: '#f0a890', mid: '#9a7498', dark: '#4a4f84' }, speed: 4, par: 0.03 },
  layers: [
    { par: 0.05, w: 1.5, blur: 0.7, paint(c, w, h) { Brush.range(c, w, h, { base: 334, amp: 110, n: 7, col: '#5f5f90', lite: '#c88a90', dark: '#45507e', haze: '#d08a84', seed: 27 }); } },
    { par: 0.14, w: 1.6, paint(c, w, h, R, p) { const f = Brush.ridge(86, w, 296, 42, 3); PIZ_ART.tower(c, w * 0.52, f(w * 0.52) + 14, 176, { wall: '#a88484', face: '#ffe9a8', roof: '#3f6a78' }); PIZ_ART.town(c, w, f, R, p, { rows: 8, dy: 25, w: [22, 40], h: [30, 62], k: 0.42, tint: '#5a5a8c', lit: 0.27, trees: 0.08 }); c.fillStyle = '#4a4a78'; c.fillRect(0, 512, w, h); } },
    { par: 0.32, w: 1.9, below: '#2c2f58', paint(c, w, h, R, p) { const f = Brush.ridge(92, w, 362, 28, 3); p(w * 0.24, 80, X => { PIZ_ART.far(c, X, f(w * 0.24), 84, 74, R, { kind: 6, k: 0.3, tint: '#4f4f84', lit: 0.3 }); PIZ_ART.far(c, X + 58, f(w * 0.24), 24, 118, R, { kind: 5, k: 0.3, tint: '#4f4f84', lit: 0.2 }); }); PIZ_ART.town(c, w, f, R, p, { rows: 5, dy: 34, w: [38, 66], h: [50, 104], k: 0.34, tint: '#454a80', lit: 0.27, trees: 0.12 }); } },
  ],
  live(t, k, at) {
    if (k === 2) return; const n = k ? 13 : 9, w = W * (k ? 1.6 : 1.5); for (let i = 0; i < n; i++) { const u = ((t * (0.012 + (i % 4) * 0.004) + i * 0.137) % 1), q = at((i * 0.618 % 1) * w + Math.sin(t * 0.2 + i) * 20 + u * 60, 400 - u * 420); if (q.on) PIZ_ART.paperLantern(q.x, q.y, (k ? 0.95 : 0.55) * q.s, t, i); }
  },
});

/* ---------- 4 a sea of roofs under the moon ---------- */
Backdrop.scene('pizza4', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#0a1538'], [0.34, '#1c3568'], [0.62, '#3f6090'], [0.8, '#7f8aa4'], [1, '#a89a9c']], { stars: 260, moon: [196, 150, 50, '#fff2d0'], streaks: 5, seed: 21 }); },
  clouds: { n: 5, y: [120, 260], w: [140, 340], pal: { lite: '#8fa2c8', mid: '#5a709e', dark: '#2f4474' }, speed: 5, par: 0.03 },
  layers: [
    { par: 0.05, w: 1.5, blur: 0.7, paint(c, w, h, R) { Brush.range(c, w, h, { base: 332, amp: 96, n: 6, col: '#33507f', lite: '#7f98c0', dark: '#243c6a', haze: '#5f7aa4', seed: 31 }); for (let i = 0; i < 90; i++) { c.fillStyle = Brush.a(R.pick(['#ffd27a', '#ffe6b0']), R(0.4, 0.9)); c.fillRect(R(0, w), R(326, 360), 1.6, 1.6); } } },
    { par: 0.13, w: 1.6, paint(c, w, h, R, p) { const f = Brush.ridge(96, w, 318, 38, 3); p(w * 0.66, 90, X => PIZ_ART.tower(c, X, f(w * 0.66) + 20, 236, { wall: '#8088a4', face: '#fff0b8', roof: '#3a6474' })); PIZ_ART.town(c, w, f, R, p, { rows: 7, dy: 27, w: [26, 44], h: [30, 66], k: 0.62, tint: '#33487c', lit: 0.25, trees: 0.07 }); c.fillStyle = '#26386a'; c.fillRect(0, 512, w, h); } },
    { par: 0.33, w: 1.9, below: '#16244a', paint(c, w, h, R, p) { const f = Brush.ridge(99, w, 372, 26, 3); p(w * 0.4, 80, X => { PIZ_ART.far(c, X, f(w * 0.4), 96, 80, R, { kind: 6, k: 0.5, tint: '#2a3c70', lit: 0.25 }); PIZ_ART.far(c, X - 64, f(w * 0.4), 26, 124, R, { kind: 5, k: 0.5, tint: '#2a3c70', lit: 0.2 }); }); PIZ_ART.town(c, w, f, R, p, { rows: 7, dy: 34, w: [44, 74], h: [50, 104], k: 0.52, tint: '#26386a', lit: 0.25, trees: 0.06 }); } },
  ],
  live(t, k, at) {
    if (k === 0) { for (let i = 0; i < 7; i++) { const u = ((t * 0.009 + i * 0.17) % 1), q = at((i * 0.618 % 1) * W * 1.5, 380 - u * 420); if (q.on) PIZ_ART.paperLantern(q.x, q.y, 0.5 * q.s, t, i); } }
    if (k === 2) for (let i = 0; i < 5; i++) { const q = at(W * 1.9 * (0.1 + i * 0.19), 276 + (i % 3) * 14); if (q.on) BackLife.smoke(t + i * 1.7, q.x, q.y, 0.8 * q.s, '190,204,230'); }
  },
});

/* ---------- 5 high over the lit town ---------- */
Backdrop.scene('pizza5', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#070f2c'], [0.4, '#142a5c'], [0.7, '#2f5288'], [0.86, '#5f7ca6'], [1, '#8a94ac']], { stars: 420, moon: [196, 150, 50, '#fff2d0'], streaks: 4, seed: 33 }); },
  clouds: { n: 5, y: [250, 350], w: [160, 380], pal: { lite: '#9ab0d4', mid: '#5f78a8', dark: '#324a7c' }, speed: 6, par: 0.04 },
  layers: [
    { par: 0.04, w: 1.4, paint(c, w, h, R, p) { PIZ_ART.sea(c, w, h, 382, ['#6f8ab0', '#2f4f84', '#16305f'], '#fff0c8', w * 0.16, R, 130); p(w * 0.62, 260, X => { c.fillStyle = '#2a3f6c'; c.beginPath(); c.moveTo(X - 260, 400); c.quadraticCurveTo(X - 100, 372, X, 356); c.quadraticCurveTo(X + 120, 366, X + 270, 400); c.fill(); for (let i = 0; i < 60; i++) { c.fillStyle = Brush.a('#ffd98a', R(0.4, 0.95)); c.fillRect(X + R(-190, 200), R(376, 398), 1.7, 1.7); } c.fillStyle = '#dfe6f2'; c.fillRect(X - 236, 372, 6, 24); c.fillStyle = '#ffe9a8'; c.fillRect(X - 236, 367, 6, 5); }); } },
    { par: 0.1, w: 1.5, paint(c, w, h, R, p) { // the town from above: streets of light between the roofs
      const g = c.createLinearGradient(0, 430, 0, h); g.addColorStop(0, '#2c4272'); g.addColorStop(1, '#141f44'); c.fillStyle = g; const f = Brush.ridge(12, w, 432, 12, 3); c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, f(x)); c.lineTo(w, h); c.fill();
      for (let j = 0; j < 7; j++) { const y = 440 + j * j * 1.7 + j * 6, s = 0.55 + j * 0.2; for (let x = R(0, 12); x < w; x += R(15, 25) * s) { const bw = R(12, 20) * s, bh = R(8, 17) * s; p(x, bw, X => { if (R() < 0.12) Brush.tree(c, X, y + 4, bh * 1.4, { leaf: '#2c4a56' }, j * 30 + Math.floor(x), 'oak'); else PIZ_ART.far(c, X, y + 4, bw, bh, R, { k: 0.6, tint: '#26386a', lit: 0.3 }); }); } if (j < 6) for (let x = 0; x < w; x += 11 * s) { c.fillStyle = Brush.a('#ffd98a', R(0.5, 0.95)); circleOn(c, x + R(-2, 2), y + 7 + 2 * s, 0.9 * s); c.fill(); } }
    } },
  ],
  live(t, k, at) {
    if (k === 0) { const q = at(W * 1.4 * 0.62 - 233, 369); if (q.on) { const a = Math.sin(t * 0.5) * 0.9; ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(q.x, q.y, q.x + 330 * Math.sign(a || 1), q.y - 30); g.addColorStop(0, 'rgba(255,240,190,0.42)'); g.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x + 330 * a, q.y - 46); ctx.lineTo(q.x + 330 * a, q.y - 8); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; } }
    if (k === 1) for (let i = 0; i < 12; i++) { const u = ((t * (0.014 + (i % 4) * 0.004) + i * 0.143) % 1), q = at((i * 0.618 % 1) * W * 1.5 + Math.sin(t * 0.3 + i) * 16, 440 - u * 470); if (q.on) PIZ_ART.paperLantern(q.x, q.y, (0.6 + (i % 3) * 0.2) * q.s, t, i); }
  },
});

/* ---------- the light, and where each evening hour begins ---------- */
const PIZ_LIGHT = [
  { day: 1, dayCol: '#fff0dc', sunCol: '#ffd088', sun: [664, 214], rays: 0.2, soft: 0.34, haze: 0.05, hazeCol: '#ffe0b0', mist: 0, shadow: 0.34, rim: 0.42, bevel: 0.2, deep: 0.08, bloom: 0.16, sat: 1.1, contrast: 1.04, vignette: 0.12, shadowTint: '#3a3f6c', lightTint: '#fff0d4' },
  { day: 0.98, dayCol: '#ffe2cc', sunCol: '#ffa860', sun: [560, 262], rays: 0.2, soft: 0.32, haze: 0.05, hazeCol: '#ffb888', mist: 0, shadow: 0.36, rim: 0.46, bevel: 0.2, deep: 0.08, bloom: 0.18, sat: 1.1, contrast: 1.04, vignette: 0.14, shadowTint: '#3a2f60', lightTint: '#ffe6c4' },
  { day: 0.86, dayCol: '#ffe0d8', sunCol: '#ffb08a', sun: [480, 380], rays: 0.03, soft: 0.34, haze: 0.04, hazeCol: '#c88a88', mist: 0, shadow: 0.36, rim: 0.4, bevel: 0.2, deep: 0.1, bloom: 0.22, sat: 1.12, contrast: 1.05, vignette: 0.2, shadowTint: '#1f2458', lightTint: '#ffeacc' },
  { day: 0.78, dayCol: '#d8e2ff', sunCol: '#fff0cc', sun: [250, 118], rays: 0.02, soft: 0.34, haze: 0.04, hazeCol: '#5f7aa8', mist: 0, shadow: 0.38, rim: 0.5, bevel: 0.2, deep: 0.1, bloom: 0.24, sat: 1.12, contrast: 1.05, vignette: 0.22, shadowTint: '#0f1a48', lightTint: '#fff0d4' },
  { day: 0.8, dayCol: '#dfe6ff', sunCol: '#fff0cc', sun: [196, 150], rays: 0.03, soft: 0.34, haze: 0.03, hazeCol: '#5f7aa8', mist: 0, shadow: 0.36, rim: 0.5, bevel: 0.2, deep: 0.08, bloom: 0.24, sat: 1.12, contrast: 1.05, vignette: 0.2, shadowTint: '#0f1a48', lightTint: '#fff0d4' },
];
// [x where it has come up fully, scene]; over the 620 px before, one fades into the next
const pizHours = () => pizHours.list || (pizHours.list = (() => { const P = k => PIZ_ROUND.R.parts.find(q => q.key === k).x; return [[-1e9, 'pizza1'], [P('tram') + 900, 'pizza2'], [P('festival') + 500, 'pizza3'], [P('roofs') + 300, 'pizza4'], [P('tower') + 260, 'pizza5']]; })());
// how far the evening has come (0 the golden hour .. 4), and night 0..1 for lamps and windows
function pizHour(x) { const Z = pizHours(); let i = 0; while (i < Z.length - 1 && x >= Z[i + 1][0] - 620) i++; return i ? i - 1 + clamp((x - Z[i][0] + 620) / 620, 0, 1) : 0; }
const pizNight = h => clamp((h - 0.7) / 1.6, 0, 1);
function pizMixLook(a, b, k) { if (k <= 0) return a; const o = {}; for (const f in a) o[f] = typeof a[f] === 'number' ? a[f] + (b[f] - a[f]) * k : Array.isArray(a[f]) ? a[f].map((v, i) => v + (b[f][i] - v) * k) : Brush.mix(a[f], b[f], k); return o; }
function pizBackdrop(st) {
  const V = Cam.view(), h = pizHour(V.x + V.w / 2), i = Math.min(3, Math.floor(h)), k = h - i, mapH = Cam.mapH, F = st.lift, R = st.R, up = F ? clamp((R.lift.y0 - F.y) / R.lift.h, 0, 1) : 0, Z = pizHours();
  const sink = up * 150 + clamp((R.stops[0].y - V.y - V.h * 0.64) * 0.012, 0, 26); Cam.mapH = () => Cam.y + H / Cam.z + sink;   // (the map is a whole hill high: the scenery would sink out of the picture)
  try { if (k < 1) Backdrop.draw(Z[i][1]); if (k > 0) { ctx.save(); ctx.globalAlpha = k; Backdrop.draw(Z[i + 1][1]); ctx.restore(); } } finally { Cam.mapH = mapH; }
  Lumen.look(pizMixLook(PIZ_LIGHT[i], PIZ_LIGHT[i + 1], k)); return true;
}
