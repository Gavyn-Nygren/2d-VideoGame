/* Pip & Bo - Backdrops for 2-4 Crown Keep: a castle built of toy bricks, five rooms from the yard to the roof (Dec 2026).
   KeepKit paints the castle's parts, for these scenes and for the level's own floors and props (crown-keep-art.js). */
'use strict';

const KeepKit = {
  // a wall of toy bricks, laid in rows; o: { bw, bh, v: how much the bricks differ, studs: studs on the top row }
  wall(c, x, y, w, h, col, seed = 1, o = {}) {
    const bw = o.bw || 30, bh = o.bh || 15, v = o.v === undefined ? 0.1 : o.v, R = Brush.rng(seed + 500), n = Math.ceil(h / bh), d = Brush.dark(col, 0.34), l = Brush.lite(col, 0.34); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = col; c.fillRect(x, y, w, h);
    for (let j = 0; j < n; j++) for (let q = x - (j & 1 ? bw / 2 : 0); q < x + w; q += bw) { const k = R(-v, v), yy = y + j * bh; if (R() < 0.7) { c.fillStyle = k < 0 ? Brush.dark(col, -k) : Brush.lite(col, k); c.fillRect(q, yy, bw, bh); } c.fillStyle = Brush.a(l, 0.55); c.fillRect(q + 1, yy + 1, bw - 2, Math.max(1, bh * 0.11)); c.fillStyle = Brush.a(d, 0.6); c.fillRect(q, yy + bh - Math.max(1, bh * 0.1), bw, Math.max(1, bh * 0.1)); c.fillRect(q + bw - 1.2, yy, 1.2, bh); }
    c.restore(); if (o.studs) this.studs(c, x, y, w, col, bw);
  },
  studs(c, x, y, w, col, bw = 30, s = 4) { const n = Math.max(1, Math.round(w / (bw / 2))), q = w / n; for (let i = 0; i < n; i++) { const X = x + (i + 0.22) * q; c.fillStyle = Brush.dark(col, 0.12); c.fillRect(X, y - s, q * 0.56, s + 0.5); c.fillStyle = Brush.lite(col, 0.42); c.fillRect(X, y - s, q * 0.56, 1.3); c.fillStyle = Brush.dark(col, 0.36); c.fillRect(X + q * 0.46, y - s, q * 0.1, s); } },
  // the teeth on top of a wall
  teeth(c, x, y, w, s, col, seed = 1) { const n = Math.max(2, Math.round(w / (s * 1.7))), q = w / n; for (let i = 0; i < n; i++) { this.wall(c, x + (i + 0.16) * q, y - s, q * 0.68, s + 1, col, seed + i, { bw: s, bh: s / 2 }); this.studs(c, x + (i + 0.16) * q, y - s, q * 0.68, col, s, s * 0.16); } },
  // a pointed roof of bricks, row by row, with a flag
  roof(c, x, y, w, h, col, flag) { const n = Math.max(4, Math.round(h / 13)), bh = h / n; for (let i = 0; i < n; i++) { const k = 1 - i / n, ww = Math.max(6, w * k); this.wall(c, x - ww / 2, y - (i + 1) * bh, ww, bh + 0.6, i % 3 === 2 ? Brush.lite(col, 0.12) : col, i + 3, { bw: 22, bh, v: 0.06 }); } const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, 'rgba(30,10,50,0.28)'); g.addColorStop(0.55, 'rgba(30,10,50,0)'); g.addColorStop(1, 'rgba(255,240,200,0.18)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x, y - h); c.lineTo(x + w / 2, y); c.fill(); if (flag) { const s = Math.max(16, w * 0.4); c.strokeStyle = '#5a4a5a'; c.lineWidth = Math.max(1.4, s * 0.07); c.beginPath(); c.moveTo(x, y - h + 4); c.lineTo(x, y - h - s); c.stroke(); c.fillStyle = flag; c.beginPath(); c.moveTo(x, y - h - s); c.quadraticCurveTo(x + s * 0.5, y - h - s * 1.12, x + s, y - h - s * 0.74); c.quadraticCurveTo(x + s * 0.5, y - h - s * 0.62, x, y - h - s * 0.46); c.fill(); } },
  slit(c, x, y, s, lit) { c.fillStyle = 'rgba(30,14,50,0.5)'; rrOn(c, x - s * 0.26 - 2, y - s * 0.5 - 2, s * 0.52 + 4, s + 4, s * 0.28); c.fill(); c.fillStyle = lit ? '#ffe08a' : '#3a3560'; rrOn(c, x - s * 0.26, y - s * 0.5, s * 0.52, s, s * 0.26); c.fill(); if (!lit) { c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x - s * 0.18, y - s * 0.3, s * 0.1, s * 0.6); } },
  // a round tower; o: { roof: colour, flag, win: rows of windows, lit, hz: a colour to fade into, k }
  tower(c, x, y, w, h, col, seed = 1, o = {}) {
    const f = q => (o.hz ? Brush.mix(q, o.hz, o.k || 0.4) : q), C1 = f(col); this.wall(c, x - w / 2, y - h, w, h, C1, seed, { bw: Math.max(14, w / 4), bh: Math.max(8, w / 8) }); const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, 'rgba(40,20,70,0.38)'); g.addColorStop(0.4, 'rgba(40,20,70,0)'); g.addColorStop(0.8, 'rgba(255,244,210,0.2)'); g.addColorStop(1, 'rgba(40,20,70,0.16)'); c.fillStyle = g; c.fillRect(x - w / 2, y - h, w, h);
    const n = o.win === undefined ? Math.floor(h / (w * 0.8)) : o.win; for (let i = 0; i < n; i++) for (const s of w > 70 ? [-0.24, 0.24] : [0]) this.slit(c, x + s * w, y - h + w * (0.5 + i * 0.8), w * 0.24, o.lit && (seed * 7 + i * 3 + (s > 0 ? 1 : 0)) % 3 === 0); const top = y - h; this.wall(c, x - w * 0.6, top - w * 0.12, w * 1.2, w * 0.18, Brush.lite(C1, 0.08), seed + 2, { bw: w / 5, bh: w * 0.09 }); if (o.roof) this.roof(c, x, top - w * 0.1, w * 1.24, w * 1.15, f(o.roof), o.flag && f(o.flag)); else this.teeth(c, x - w * 0.6, top - w * 0.12, w * 1.2, w * 0.17, C1, seed); return top;
  },
  crown(c, x, y, s, col = '#ffd447') { c.fillStyle = col; c.beginPath(); c.moveTo(x - s, y + s * 0.6); c.lineTo(x - s * 1.08, y - s * 0.5); c.lineTo(x - s * 0.5, y); c.lineTo(x, y - s * 0.8); c.lineTo(x + s * 0.5, y); c.lineTo(x + s * 1.08, y - s * 0.5); c.lineTo(x + s, y + s * 0.6); c.closePath(); c.fill(); },
  // cloth hanging from a rod, a crown on it
  banner(c, x, y, w, h, col, tail = 0.16) { c.fillStyle = 'rgba(30,10,40,0.25)'; c.fillRect(x - w / 2 + 4, y + 4, w, h * 0.9); const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, i & 1 ? Brush.lite(col, 0.12) : Brush.dark(col, 0.14)); c.fillStyle = g; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.lineTo(x, y + h * (1 - tail)); c.lineTo(x - w / 2, y + h); c.closePath(); c.fill(); c.strokeStyle = '#ffd98a'; c.lineWidth = Math.max(1.2, w * 0.05); c.stroke(); this.crown(c, x, y + h * 0.4, w * 0.24, '#ffd98a'); c.fillStyle = '#8a5a34'; rrOn(c, x - w * 0.6, y - w * 0.07, w * 1.2, w * 0.13, w * 0.05); c.fill(); c.fillStyle = '#ffcf5a'; for (const s of [-1, 1]) { circleOn(c, x + s * w * 0.6, y, w * 0.08); c.fill(); } },
  // a tall window of coloured glass
  glass(c, x, y, w, h, seed = 1) {
    const R = Brush.rng(seed + 70), cols = ['#ff7a5c', '#ffd25e', '#6fd0ea', '#7fd08a', '#c58cf0', '#ff9dbb', '#7f9cff'], arch = (m) => { c.beginPath(); c.moveTo(x - w / 2 - m, y + m); c.lineTo(x - w / 2 - m, y - h + w * 0.6); c.quadraticCurveTo(x - w / 2 - m, y - h - m, x, y - h - w * 0.24 - m); c.quadraticCurveTo(x + w / 2 + m, y - h - m, x + w / 2 + m, y - h + w * 0.6); c.lineTo(x + w / 2 + m, y + m); c.closePath(); }; arch(9); c.fillStyle = '#4a2f4a'; c.fill(); arch(4); c.fillStyle = '#caa06a'; c.fill(); c.save(); arch(0); c.clip(); const nx = 4, ny = Math.round(h / (w / nx)) + 2, q = w / nx;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const X = x - w / 2 + i * q, Y = y - (j + 1) * q, a = R.pick(cols), b = R.pick(cols); c.fillStyle = a; c.fillRect(X, Y, q, q); c.fillStyle = b; c.beginPath(); if ((i + j) & 1) { c.moveTo(X, Y); c.lineTo(X + q, Y); c.lineTo(X, Y + q); } else { c.moveTo(X + q, Y); c.lineTo(X + q, Y + q); c.lineTo(X, Y); } c.fill(); } c.strokeStyle = 'rgba(60,34,70,0.75)'; c.lineWidth = 2.4; for (let i = 1; i < nx; i++) { c.beginPath(); c.moveTo(x - w / 2 + i * q, y); c.lineTo(x - w / 2 + i * q, y - h - w); c.stroke(); } for (let j = 1; j < ny; j++) { c.beginPath(); c.moveTo(x - w / 2, y - j * q); c.lineTo(x + w / 2, y - j * q); c.stroke(); } c.fillStyle = 'rgba(60,34,70,0.8)'; circleOn(c, x, y - h * 0.62, w * 0.34); c.fill(); c.fillStyle = '#fff1c0'; circleOn(c, x, y - h * 0.62, w * 0.3); c.fill(); this.crown(c, x, y - h * 0.62, w * 0.17, '#e8932a'); const g = c.createLinearGradient(x - w / 2, y - h, x + w / 2, y); g.addColorStop(0, 'rgba(255,255,255,0.4)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(60,20,90,0.35)'); c.fillStyle = g; c.fillRect(x - w, y - h * 1.4, w * 2, h * 1.5); c.restore();
  },
  column(c, x, y0, y1, w, col) { const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, Brush.dark(col, 0.45)); g.addColorStop(0.6, col); g.addColorStop(0.8, Brush.lite(col, 0.2)); g.addColorStop(1, Brush.dark(col, 0.25)); c.fillStyle = g; c.fillRect(x - w / 2, y0, w, y1 - y0); c.fillStyle = Brush.a(Brush.dark(col, 0.5), 0.5); for (let y = y1 - 24; y > y0; y -= 26) c.fillRect(x - w / 2, y, w, 2); for (const [y, h] of [[y0, w * 0.4], [y1 - w * 0.4, w * 0.4]]) { this.wall(c, x - w * 0.7, y, w * 1.4, h, Brush.lite(col, 0.1), 3, { bw: w * 0.47, bh: h / 2 }); } },
};

/* ---------- 1 The Gate Yard: a sunny morning, the whole castle behind you ---------- */
Backdrop.scene('gateyard', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#58a8ec'], [0.5, '#a9dcf6'], [0.8, '#e9f6e4'], [1, '#fff0c8']], { sun: [230, 84, 40, '#fff6d0'] }); },
  clouds: { n: 6, y: [60, 215], w: [120, 290], pal: { lite: '#ffffff', mid: '#e8f1fb', dark: '#b4cbe8' }, speed: 5, par: 0.04 },
  layers: [
    { par: 0.06, w: 1.4, blur: 0.8, paint(c, w, h, R, p) {
      Brush.range(c, w, h, { base: 372, amp: 120, seed: 5, col: '#8fb6dc', haze: '#cfe8e6', snow: '#ffffff', snowTo: 0.3 }); let f = Brush.ridge(9, w, 392, 22, 3); Brush.hill(c, w, h, f, { top: '#a9d59a', bot: '#d4ecc0', rim: '#eef8cc', tex: 'grass', seed: 3 });
      for (let i = 0; i < 14; i++) { const x = (i + R(0, 0.8)) / 14 * w; p(x, 40, X => (i % 4 ? BlockKit.tree(c, X, f(x) + 6, R(30, 52), '#86c08a', i) : BlockKit.tower(c, X, f(x) + 6, 26, R(24, 46), R.pick(BlockKit.cols), i, { haze: '#cfe8e0', k: 0.5, roof: 1 }))); } p(w * 0.86, 70, X => Brush.windmill(c, X, f(w * 0.86) + 6, 96, { wall: '#f4e4d0', roof: '#d98a7a' }, 0.6));
    } },
    { par: 0.14, w: 1.5, blur: 0.25, paint(c, w, h, R, p) {
      const hz = '#cfe4ee', k = 0.26, S = '#e6c690', G1 = '#c3c6d6', y = 470, f = q => Brush.mix(q, hz, k), T1 = (x, tw, th, col, roof, flag, s) => p(x, 160, X => KeepKit.tower(c, X, y, tw, th, col, s, { roof, flag, hz, k }));
      // the keep in the middle of it, tower behind tower
      T1(w * 0.5, 150, 300, S, 0, 0, 4); T1(w * 0.43, 70, 350, G1, '#e8563f', '#ffd25e', 5); T1(w * 0.57, 70, 350, G1, '#e8563f', '#ffd25e', 6); p(w * 0.5, 90, X => { KeepKit.tower(c, X, y - 296, 84, 70, G1, 8, { roof: '#4f7fe0', flag: '#ff7a5c', hz, k, win: 1 }); KeepKit.glass(c, X, y - 150, 54, 78, 3); KeepKit.banner(c, X - 50, y - 270, 24, 74, f('#ff7f48')); KeepKit.banner(c, X + 50, y - 270, 24, 74, f('#639cff')); });
      T1(w * 0.28, 84, 220, S, '#4f7fe0', '#ff7a5c', 9); T1(w * 0.72, 84, 220, S, '#4f7fe0', '#ff7a5c', 10); T1(w * 0.08, 92, 250, G1, '#e8563f', '#ffd25e', 11); T1(w * 0.92, 92, 250, G1, '#e8563f', '#ffd25e', 12);
      // the long wall in front
      KeepKit.wall(c, 0, y - 104, w, 150, f('#ddbb84'), 20, { bw: 34, bh: 16 }); KeepKit.teeth(c, 0, y - 104, w, 26, f('#ddbb84'), 21); c.fillStyle = 'rgba(70,40,80,0.16)'; c.fillRect(0, y - 78, w, 7); for (let i = 0; i < 9; i++) p((i + 0.5) / 9 * w, 30, X => KeepKit.slit(c, X, y - 42, 30, false));
      p(w * 0.5, 100, X => { c.fillStyle = f('#8a5a4a'); c.beginPath(); c.moveTo(X - 58, y + 40); c.lineTo(X - 58, y - 46); c.arc(X, y - 46, 58, Math.PI, 0); c.lineTo(X + 58, y + 40); c.fill(); c.fillStyle = f('#4a3350'); c.beginPath(); c.moveTo(X - 46, y + 40); c.lineTo(X - 46, y - 44); c.arc(X, y - 44, 46, Math.PI, 0); c.lineTo(X + 46, y + 40); c.fill(); c.strokeStyle = f('#b98a5a'); c.lineWidth = 6; for (let q = -36; q <= 36; q += 18) { c.beginPath(); c.moveTo(X + q, y - 84); c.lineTo(X + q, y - 20); c.stroke(); } for (const q of [-66, -44, -22]) { c.beginPath(); c.moveTo(X - 46, y + q + 2); c.lineTo(X + 46, y + q + 2); c.stroke(); } });
    } },
    { par: 0.3, w: 1.7, paint(c, w, h, R, p) {
      const f = Brush.ridge(14, w, 474, 8, 3); Brush.hill(c, w, h, f, { top: '#8fca62', bot: '#5fa050', rim: '#d8f090', tex: 'grass', seed: 8 }); for (const [u, a, b] of [[0.1, '#ff7f48', '#fff3dc'], [0.33, '#ffd25e', '#ff9d7a'], [0.68, '#639cff', '#fff3dc'], [0.9, '#7fd08a', '#fff3dc']]) p(u * w, 110, X => Brush.tent(c, X, f(u * w) + 14, 118, { a, b }));
      for (const u of [0.21, 0.47, 0.55, 0.79]) p(u * w, 60, X => BlockKit.tree(c, X, f(u * w) + 14, 78, '#58ab50', u * 60 | 0)); for (const u of [0.02, 0.27, 0.62, 0.84]) p(u * w, 40, X => { for (let i = 0; i < 3; i++) BlockKit.brick(c, X - 30 + i * 21, f(u * w) + 16, 20, 14, R.pick(BlockKit.cols), 2, 3); BlockKit.brick(c, X - 18, f(u * w) + 2, 20, 14, R.pick(BlockKit.cols), 2, 3); });
    } },
  ],
});

/* ---------- 2 The Great Hall: coloured windows, long banners, the king and queen of last year ---------- */
Backdrop.scene('greathall', {
  sky(c, w, h) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#4a2438'); g.addColorStop(1, '#a8563f'); c.fillStyle = g; c.fillRect(0, 0, w, h); },
  layers: [
    { par: 0.05, w: 1.3, blur: 0.5, paint(c, w, h, R, p) {
      KeepKit.wall(c, 0, 0, w, h, '#a05a50', 5, { bw: 36, bh: 18, v: 0.07 }); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(46,18,54,0.66)'); g.addColorStop(0.6, 'rgba(90,36,50,0.15)'); g.addColorStop(1, 'rgba(60,20,50,0.4)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 5; i++) p((i + 0.5) / 5 * w, 90, X => KeepKit.glass(c, X, 372, 92, 236, i * 3 + 2));
    } },
    { par: 0.12, w: 1.4, blur: 0.2, paint(c, w, h, R, p) {
      // the wooden panels under the windows, with the portraits
      Brush.boards(c, 0, 400, w, 150, '#8a4a3c', 4, { up: true, row: 36, nails: 0 }); Brush.boards(c, 0, 392, w, 14, '#c98a4a', 6, { row: 14, nails: 0 }); c.fillStyle = 'rgba(40,10,40,0.3)'; c.fillRect(0, 406, w, 6);
      for (let i = 0; i < 6; i++) p(i / 6 * w, 60, X => { KeepKit.column(c, X, 40, 548, 46, '#c98a72'); KeepKit.banner(c, X, 96, 40, 150, i & 1 ? '#639cff' : '#ff7f48'); });
      for (let i = 0; i < 6; i++) p((i + 0.5) / 6 * w, 60, X => { const k = i % 3; c.fillStyle = '#4a2338'; rrOn(c, X - 38, 420, 76, 92, 6); c.fill(); c.fillStyle = '#ffcf5a'; rrOn(c, X - 35, 423, 70, 86, 5); c.fill(); c.fillStyle = ['#7a4a6a', '#3f6a7a', '#6a5a3a'][k]; c.fillRect(X - 28, 430, 56, 72); c.save(); c.beginPath(); c.rect(X - 28, 430, 56, 72); c.clip(); const col = ['#ff7f48', '#639cff', '#c9cfdd'][k]; c.fillStyle = '#c8202a'; circleOn(c, X, 514, 34); c.fill(); c.fillStyle = col; rrOn(c, X - 17, 454, 34, 34, 13); c.fill(); if (k === 1) for (const s of [-1, 1]) { circleOn(c, X + s * 14, 456, 7); c.fill(); } c.fillStyle = '#ffffff'; for (const s of [-1, 1]) { circleOn(c, X + s * 7, 468, 5.4); c.fill(); } c.fillStyle = '#2a1c36'; for (const s of [-1, 1]) { circleOn(c, X + s * 7 + 1.4, 469, 2.4); c.fill(); } c.strokeStyle = '#2a1c36'; c.lineWidth = 2; c.beginPath(); c.arc(X, 475, 5, 0.3, 2.8); c.stroke(); KeepKit.crown(c, X, 450, 14); c.restore(); });
      ToyKit.fog(c, w, 430, 540, '#6a2438', 0.5);
    } },
  ],
  live(t, k) { if (k !== 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const x = (i + 0.5) * 260 - (G.camX || 0) * 0.05, a = 0.07 + 0.02 * Math.sin(t * 0.7 + i), g = ctx.createLinearGradient(x, 150, x - 170, 540); g.addColorStop(0, `rgba(255,220,160,${a * 1.6})`); g.addColorStop(1, 'rgba(255,190,150,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 40, 150); ctx.lineTo(x + 40, 150); ctx.lineTo(x - 90, 545); ctx.lineTo(x - 270, 545); ctx.fill(); } ctx.restore(); },
});

/* ---------- 3 The Slime Cellar: vaults, barrels, pipes, and it glows ---------- */
Backdrop.scene('slimecellar', {
  sky(c, w, h) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#141a30'); g.addColorStop(0.6, '#1f4040'); g.addColorStop(1, '#4f9040'); c.fillStyle = g; c.fillRect(0, 0, w, h); },
  layers: [
    { par: 0.05, w: 1.3, blur: 0.8, paint(c, w, h, R, p) {
      KeepKit.wall(c, 0, 0, w, h, '#3f5a66', 7, { bw: 40, bh: 20 }); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(12,14,34,0.72)'); g.addColorStop(0.65, 'rgba(20,50,52,0.3)'); g.addColorStop(1, 'rgba(110,190,60,0.35)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) p((i + 0.5) / 4 * w, 160, X => { c.fillStyle = '#101a2a'; c.beginPath(); c.moveTo(X - 120, 560); c.lineTo(X - 120, 270); c.arc(X, 270, 120, Math.PI, 0); c.lineTo(X + 120, 560); c.fill(); const q = c.createLinearGradient(0, 160, 0, 540); q.addColorStop(0, '#16283a'); q.addColorStop(1, '#3f7a44'); c.fillStyle = q; c.beginPath(); c.moveTo(X - 106, 560); c.lineTo(X - 106, 272); c.arc(X, 272, 106, Math.PI, 0); c.lineTo(X + 106, 560); c.fill(); for (let j = 0; j < 3; j++) for (let m = 0; m < 3 - j; m++) Brush.barrel(c, X - 62 + m * 62 + j * 31, 500 - j * 52, 56, { wood: '#4f6a5a' }); });
      for (let i = 0; i <= 4; i++) p(i / 4 * w, 50, X => KeepKit.column(c, X, 150, 560, 60, '#4a6a72'));
    } },
    { par: 0.13, w: 1.4, blur: 0.2, paint(c, w, h, R, p) {
      ToyKit.pipe(c, [[-10, 96], [w * 0.24, 96], [w * 0.24, 200], [w * 0.52, 200], [w * 0.52, 70], [w * 0.8, 70], [w * 0.8, 150], [w + 10, 150]], 24, '#8a6a4a'); ToyKit.pipe(c, [[w * 0.36, -10], [w * 0.36, 320]], 16, '#5f8a7a'); ToyKit.pipe(c, [[w * 0.68, -10], [w * 0.68, 280]], 18, '#a8704a');
      for (const [u, y] of [[0.36, 324], [0.68, 284]]) p(u * w, 40, X => { c.fillStyle = '#84c83e'; c.beginPath(); c.moveTo(X - 9, y); c.quadraticCurveTo(X - 11, y + 60, X - 6, 560); c.lineTo(X + 7, 560); c.quadraticCurveTo(X + 10, y + 60, X + 9, y); c.fill(); c.fillStyle = 'rgba(240,255,180,0.35)'; c.fillRect(X - 4, y, 3, 560 - y); });
      for (const [u, s] of [[0.06, 1], [0.45, 0.8], [0.9, 1.1]]) p(u * w, 70, X => { for (const [dx, k, col] of [[-26, 0.8, '#9fe8ff'], [6, 1.1, '#c8ff8a'], [34, 0.7, '#ffb0e0']]) Brush.mushroom(c, X + dx * s, 540, 56 * k * s, { cap: col }, dx); }); ToyKit.fog(c, w, 380, 540, '#7fd04a', 0.4);
    } },
  ],
  live(t, k, at) { if (k !== 1) return; for (let i = 0; i < 14; i++) { const u = (t * 0.12 + i * 0.171) % 1, x = (i * 137 + Math.sin(t * 0.8 + i) * 24) % (W + 60); ctx.fillStyle = `rgba(200,255,140,${0.55 * Math.sin(u * 3.14)})`; circle(x, 540 - u * 420, 1.6 + i % 3); ctx.fill(); } for (const u of [0.24, 0.52, 0.8]) for (let q = 0; q < 2; q++) { const d = at(u * W * 1.4, 210), f = (t * 0.7 + u * 7 + q * 0.5) % 1; if (d.on) { ctx.fillStyle = '#b8f45a'; ctx.beginPath(); ctx.ellipse(d.x, d.y + f * f * 330, 3, 5 + f * 3, 0, 0, 6.3); ctx.fill(); } } },
});

/* ---------- 4 The Clock Tower: behind the big glass face, late in the day ---------- */
Backdrop.scene('clocktower', {
  sky(c, w, h) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5a3a5a'); g.addColorStop(0.6, '#d8804a'); g.addColorStop(1, '#ffc070'); c.fillStyle = g; c.fillRect(0, 0, w, h); },
  layers: [
    { par: 0.05, w: 1.3, blur: 0.5, paint(c, w, h, R, p) {
      KeepKit.wall(c, 0, 0, w, h, '#a8705a', 9, { bw: 36, bh: 18 }); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(50,24,60,0.7)'); g.addColorStop(1, 'rgba(110,50,50,0.35)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      // the face of the clock from behind: the light comes through it, the numbers read backwards
      const X = w * 0.385, Y = 268, r = 226; c.fillStyle = '#3f2438'; circleOn(c, X, Y, r + 22); c.fill(); c.fillStyle = '#d8a04a'; circleOn(c, X, Y, r + 14); c.fill(); c.fillStyle = '#6a3a3a'; circleOn(c, X, Y, r + 4); c.fill(); const q = c.createRadialGradient(X - 50, Y - 40, 20, X, Y, r); q.addColorStop(0, '#fffbe0'); q.addColorStop(0.5, '#ffe3a0'); q.addColorStop(1, '#ffae62'); c.fillStyle = q; circleOn(c, X, Y, r); c.fill();
      c.save(); circleOn(c, X, Y, r); c.clip(); for (let i = 0; i < 9; i++) BlockKit.tower(c, X - 210 + i * 54, Y + 250, 44, 90 + (i * 53) % 90, '#e8a070', i + 2, { haze: '#ffd090', k: 0.6 }); c.restore(); c.strokeStyle = 'rgba(110,60,50,0.5)'; c.lineWidth = 5; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(X + Math.cos(i * 0.5236) * r, Y + Math.sin(i * 0.5236) * r); c.lineTo(X - Math.cos(i * 0.5236) * r, Y - Math.sin(i * 0.5236) * r); c.stroke(); } circleOn(c, X, Y, r * 0.62); c.stroke();
      c.fillStyle = '#6a3440'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i * 0.5236 - 1.5708; c.save(); c.translate(X - Math.cos(a) * r * 0.82, Y + Math.sin(a) * r * 0.82); c.scale(-1, 1); c.font = '38px "Lilita One", "Arial Rounded MT Bold", sans-serif'; c.fillText(String(i), 0, 0); c.restore(); }
    } },
    { par: 0.12, w: 1.4, blur: 0.15, paint(c, w, h, R, p) {
      for (const [x0, y0, x1, y1] of [[0, 34, w, 34], [0, 520, w, 520]]) Brush.beam(c, x0, y0, x1, y1, 26, '#7a4a3c', 3); for (let i = 0; i < 5; i++) { const x = i / 4 * w; Brush.beam(c, x, 0, x, 550, 28, '#7a4a3c', i + 6); if (i < 4) { Brush.beam(c, x + 12, 150, x + 120, 40, 15, '#8a5a44', i); Brush.beam(c, x + w / 4 - 12, 150, x + w / 4 - 120, 40, 15, '#8a5a44', i + 9); } }
      for (const u of [0.2, 0.8]) p(u * w, 60, X => { c.strokeStyle = '#5a3a3a'; c.lineWidth = 6; c.beginPath(); c.moveTo(X, 40); c.lineTo(X, 84); c.stroke(); const g = c.createLinearGradient(X - 46, 0, X + 46, 0); g.addColorStop(0, '#9a5a2a'); g.addColorStop(0.6, '#ffcf6a'); g.addColorStop(1, '#c98a3a'); c.fillStyle = g; c.beginPath(); c.moveTo(X - 14, 84); c.quadraticCurveTo(X - 26, 92, X - 28, 124); c.quadraticCurveTo(X - 30, 150, X - 48, 164); c.lineTo(X + 48, 164); c.quadraticCurveTo(X + 30, 150, X + 28, 124); c.quadraticCurveTo(X + 26, 92, X + 14, 84); c.fill(); c.fillStyle = '#7a4a2a'; c.fillRect(X - 48, 160, 96, 7); circleOn(c, X, 174, 9); c.fill(); });
      ToyKit.fog(c, w, 420, 540, '#8a4440', 0.5);
    } },
  ],
  // the wheels that turn behind the wood
  live(t, k, at) { if (k !== 0) return; for (const [u, y, r, n, col, v] of [[0.06, 160, 74, 14, '#c98a4a', 0.4], [0.15, 262, 46, 10, '#a86a5a', -0.62], [0.05, 372, 88, 16, '#8f6a7a', 0.33], [0.68, 130, 58, 12, '#a86a5a', -0.5], [0.75, 240, 82, 15, '#c98a4a', 0.38], [0.68, 380, 64, 12, '#8f6a7a', -0.48], [0.88, 330, 48, 10, '#c98a4a', 0.6]]) { const q = at(u * W * 1.3, y); if (!q.on) continue; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(t * v); blitSprite(artSprite('ckgear' + r + col, r * 2 + 8, r * 2 + 8, r + 4, r + 4, c => { ToyKit.gear(c, 0, 0, r, n, col); c.strokeStyle = 'rgba(60,24,40,0.5)'; c.lineWidth = 3; circleOn(c, 0, 0, r * 0.3); c.stroke(); }), 0, 0); ctx.restore(); }
    const X = at(W * 1.3 * 0.385, 268); ctx.save(); ctx.translate(X.x, X.y); ctx.fillStyle = '#5a2a3a'; for (const [a, l, w] of [[-t * 0.5, 176, 12], [-t * 0.07 + 2, 112, 17]]) { ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-w / 2, 26); ctx.lineTo(-w * 0.7, -l * 0.8); ctx.lineTo(0, -l); ctx.lineTo(w * 0.7, -l * 0.8); ctx.lineTo(w / 2, 26); ctx.fill(); ctx.restore(); } ctx.fillStyle = '#d8a04a'; circle(0, 0, 17); ctx.fill(); ctx.fillStyle = '#5a2a3a'; circle(0, 0, 8); ctx.fill(); ctx.restore(); },
});

/* ---------- 5 The Royal Roof: night over the brick town, fireworks for whoever wins ---------- */
Backdrop.scene('royalroof', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#141a44'], [0.45, '#3f3a7a'], [0.75, '#a85a86'], [1, '#ffa878']], { stars: 90 }); const X = 720, Y = 118, g = c.createRadialGradient(X, Y, 50, X, Y, 190); g.addColorStop(0, 'rgba(255,240,200,0.4)'); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.fillRect(X - 200, Y - 120, 400, 330); const m = c.createRadialGradient(X - 20, Y - 22, 8, X, Y, 66); m.addColorStop(0, '#fffdf0'); m.addColorStop(1, '#f0dcb8'); c.fillStyle = m; circleOn(c, X, Y, 64); c.fill(); c.fillStyle = 'rgba(190,160,150,0.4)'; for (const [x, y, r] of [[-22, -14, 13], [18, 10, 17], [6, -34, 8], [-14, 30, 10], [36, -18, 7]]) { circleOn(c, X + x, Y + y, r); c.fill(); } },
  clouds: { n: 4, y: [235, 330], w: [110, 230], pal: { lite: '#a87aae', mid: '#6d5596', dark: '#43377a' }, speed: 6, par: 0.04 },
  layers: [
    { par: 0.06, w: 1.4, blur: 0.8, paint(c, w, h, R, p) { Brush.range(c, w, h, { base: 420, amp: 110, seed: 8, col: '#54488a', haze: '#a8608e' }); for (let i = 0; i < 24; i++) { const x = (i + R(0, 0.8)) / 24 * w; p(x, 50, X => BlockKit.tower(c, X, 480, R(28, 50), R(30, 92), R.pick(['#6a4f8a', '#7a5a92', '#8a5a86']), i, { haze: '#a8648a', k: 0.35, lit: 0.4, roof: i % 3 ? 1 : 0 })); } ToyKit.fog(c, w, 400, 540, '#ff9d78', 0.5); } },
    { par: 0.15, w: 1.5, blur: 0.2, paint(c, w, h, R, p) {
      const hz = '#7a4f86', k = 0.3; for (const [u, tw, th, roof, s] of [[0.06, 96, 330, '#c84a5a', 3], [0.24, 74, 230, '#4a5ac0', 4], [0.42, 62, 180, '#c84a5a', 5], [0.6, 80, 220, '#4a5ac0', 6], [0.78, 70, 270, '#c84a5a', 7], [0.95, 100, 340, '#4a5ac0', 8]]) p(u * w, 130, X => KeepKit.tower(c, X, 560, tw, th, '#8a78ac', s, { roof, flag: '#ffcf5a', lit: true, hz, k })); KeepKit.wall(c, 0, 470, w, 90, '#6a5a94', 4, { bw: 34, bh: 16 }); KeepKit.teeth(c, 0, 470, w, 24, '#6a5a94', 9); ToyKit.fog(c, w, 440, 540, '#3a2a5a', 0.4);
    } },
  ],
  // far fireworks, one after the other
  live(t, k, at) { if (k !== 0) return; for (let i = 0; i < 3; i++) { const T1 = t * 0.42 + i * 0.37, u = T1 % 1, n = Math.floor(T1), x = 90 + hash(n, i + 3) % 780, y = 70 + hash(n, i + 9) % 170, col = ['#ffd25e', '#ff8a7a', '#8fe0ff', '#c8ff9a'][hash(n, i) % 4]; if (u < 0.3) { ctx.fillStyle = 'rgba(255,240,200,0.8)'; circle(x, 470 - (470 - y) * (u / 0.3), 1.8); ctx.fill(); } else { const q = (u - 0.3) / 0.7, r = 62 * (1 - Math.pow(1 - q, 3)); ctx.fillStyle = col; ctx.globalAlpha = (1 - q) * 0.9; for (let j = 0; j < 22; j++) { const a = j * 0.2856 * 2, m = j & 1 ? r : r * 0.62; circle(x + Math.cos(a) * m, y + Math.sin(a) * m + q * q * 26, 1.9 * (1 - q * 0.5)); ctx.fill(); } ctx.globalAlpha = 1; } } },
});
