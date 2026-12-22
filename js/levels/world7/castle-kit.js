/* Pip & Bo - Castle kit: painters and backdrops the four Castle Quest levels share (Dec 2026).
   Painters draw once on any canvas `c` (use them through Props.add or artSprite); the ones that take no `c` draw live.
     CASTLE.gear(c, r, teeth, col)     a clockwork wheel round 0, 0           CASTLE.bell(c, w, col)   a bell hung at 0, 0
     CASTLE.banner(c, w, h, col, who)  a hanging banner (who: 0 a sprout, 1 a pair of ears, -1 a crown)
     CASTLE.window(c, w, h, glow)      an arched window, its foot at 0, 0     CASTLE.wall(c, x, y, w, h, seed)  stones + a trim
     CASTLE.crenel(c, w, seed)         battlements along the top of a wall    CASTLE.roof(c, w, h, col, seed)   a tiled roof
     CASTLE.torch(x, y, s)             a burning torch, with its light        CASTLE.shaft(x, y, w, l, a)       a beam of sun */
'use strict';

const CASTLE = {
  STONE: '#a79fae', IRON: '#4a4558', BRASS: '#d9a548', WOOD: '#a8703f', RED: '#c8453c', BLUE: '#3f6fc4',
  gear(c, r, n, col = '#d9a548', o = {}) {
    const dk = Brush.dark(col, 0.5), lt = Brush.lite(col, 0.4), th = o.tooth || r * 0.13;
    const path = (k, d) => { c.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, s = 6.2832 / n; for (const [u, q] of [[0.04, 0], [0.14, 1], [0.44, 1], [0.54, 0]]) c.lineTo(Math.cos(a + s * u) * (r - th * (1 - q)) * k + d, Math.sin(a + s * u) * (r - th * (1 - q)) * k + d * 1.3); } c.closePath(); };
    c.fillStyle = 'rgba(26,14,34,0.4)'; path(1, r * 0.03 + 1); c.fill('evenodd'); c.fillStyle = dk; path(1, 0); c.fill();
    const g = c.createLinearGradient(-r * 0.6, r, r * 0.6, -r); g.addColorStop(0, Brush.dark(col, 0.32)); g.addColorStop(0.55, col); g.addColorStop(1, lt); c.fillStyle = g; path(0.975, 0); c.fill();
    c.strokeStyle = Brush.a(dk, 0.75); c.lineWidth = Math.max(1.4, r * 0.022); circleOn(c, 0, 0, r * 0.8); c.stroke(); c.strokeStyle = Brush.a(lt, 0.7); c.lineWidth = Math.max(1, r * 0.012); circleOn(c, 0.8, 1, r * 0.78); c.stroke();
    // windows between the spokes
    const m = o.spokes || 5; c.save(); c.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < m; i++) { const a = i / m * 6.2832, b = a + 6.2832 / m, w0 = 0.2, r0 = r * 0.3, r1 = r * 0.68; c.beginPath(); c.arc(0, 0, r1, a + w0 * 0.55, b - w0 * 0.55); c.arc(0, 0, r0, b - w0 * 1.2, a + w0 * 1.2, true); c.closePath(); c.fill(); }
    c.restore();
    for (let i = 0; i < m; i++) { const a = i / m * 6.2832, b = a + 6.2832 / m, w0 = 0.2, r0 = r * 0.3, r1 = r * 0.68; c.beginPath(); c.arc(0, 0, r1, a + w0 * 0.55, b - w0 * 0.55); c.arc(0, 0, r0, b - w0 * 1.2, a + w0 * 1.2, true); c.closePath(); c.strokeStyle = Brush.a(dk, 0.9); c.lineWidth = Math.max(1.4, r * 0.03); c.stroke(); }
    // rivets, hub, scratches
    for (let i = 0; i < m * 2; i++) { const a = i / (m * 2) * 6.2832 + 0.12, x = Math.cos(a) * r * 0.74, y = Math.sin(a) * r * 0.74; c.fillStyle = dk; circleOn(c, x, y, r * 0.03); c.fill(); c.fillStyle = lt; circleOn(c, x + r * 0.006, y - r * 0.008, r * 0.018); c.fill(); }
    c.fillStyle = dk; circleOn(c, 0, 0, r * 0.21); c.fill(); c.fillStyle = g; circleOn(c, 0, 0, r * 0.185); c.fill(); c.fillStyle = dk; circleOn(c, 0, 0, r * 0.09); c.fill(); c.fillStyle = lt; circleOn(c, r * 0.02, -r * 0.025, r * 0.045); c.fill();
    const R = Brush.rng(n * 7); c.strokeStyle = Brush.a(dk, 0.22); c.lineWidth = 0.8; for (let i = 0; i < 26; i++) { const a = R(0, 6.28), q = r * R(0.7, 0.94); c.beginPath(); c.arc(0, 0, q, a, a + R(0.06, 0.26)); c.stroke(); }
  },
  bell(c, w, col = '#d9a548') {
    // its crown at 0, 0; the mouth is w wide, 0.98 w below
    const h = w * 0.98, dk = Brush.dark(col, 0.55), lt = Brush.lite(col, 0.45), shape = k => { c.beginPath(); c.moveTo(-w * 0.16 * k, h * 0.1); c.bezierCurveTo(-w * 0.36 * k, h * 0.16, -w * 0.3 * k, h * 0.62, -w * 0.5 * k, h * 0.93); c.quadraticCurveTo(0, h * 1.03, w * 0.5 * k, h * 0.93); c.bezierCurveTo(w * 0.3 * k, h * 0.62, w * 0.36 * k, h * 0.16, w * 0.16 * k, h * 0.1); c.closePath(); };
    c.strokeStyle = dk; c.lineWidth = w * 0.07; c.beginPath(); c.arc(0, h * 0.07, w * 0.08, 2.6, 6.8); c.stroke();
    c.fillStyle = '#2c2333'; circleOn(c, 0, h * 0.97, w * 0.1); c.fill(); c.fillStyle = '#6f667c'; circleOn(c, w * 0.02, h * 0.95, w * 0.06); c.fill();
    shape(1.03); c.fillStyle = dk; c.fill(); shape(1); const g = c.createLinearGradient(-w * 0.5, 0, w * 0.5, 0); g.addColorStop(0, Brush.dark(col, 0.42)); g.addColorStop(0.35, col); g.addColorStop(0.66, lt); g.addColorStop(0.8, col); g.addColorStop(1, Brush.dark(col, 0.2)); c.fillStyle = g; c.fill();
    c.save(); shape(1); c.clip(); for (const [y, t] of [[0.24, 0.018], [0.68, 0.02], [0.8, 0.045]]) { c.strokeStyle = Brush.a(dk, 0.65); c.lineWidth = w * t; c.beginPath(); c.moveTo(-w * 0.6, h * y); c.quadraticCurveTo(0, h * (y + 0.09), w * 0.6, h * y); c.stroke(); c.strokeStyle = Brush.a(lt, 0.6); c.lineWidth = w * t * 0.4; c.beginPath(); c.moveTo(-w * 0.6, h * (y + 0.022)); c.quadraticCurveTo(0, h * (y + 0.112), w * 0.6, h * (y + 0.022)); c.stroke(); }
    c.fillStyle = Brush.a(dk, 0.5); for (let i = -2; i <= 2; i++) { const x = i * w * 0.13, y = h * (0.5 + 0.03 * (4 - i * i) / 4); c.beginPath(); for (let k = 0; k < 10; k++) { const a = -1.5708 + k * 0.6283, q = w * (k & 1 ? 0.018 : 0.04); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }
    c.fillStyle = 'rgba(255,255,240,0.5)'; c.beginPath(); c.ellipse(w * 0.14, h * 0.36, w * 0.03, h * 0.17, 0.1, 0, 6.3); c.fill(); c.restore();
  },
  crest(c, who, s, col) {
    c.fillStyle = col; c.strokeStyle = col; c.lineWidth = s * 0.14; c.lineCap = 'round';
    if (who === 0) { c.beginPath(); c.moveTo(0, s * 0.6); c.lineTo(0, -s * 0.05); c.stroke(); for (const d of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(d * s * 0.2, -s * 0.62, d * s * 0.72, -s * 0.6); c.quadraticCurveTo(d * s * 0.66, -s * 0.02, 0, 0); c.fill(); } }
    else if (who === 1) { for (const d of [-1, 1]) { circleOn(c, d * s * 0.42, -s * 0.36, s * 0.24); c.fill(); } rrOn(c, -s * 0.56, -s * 0.34, s * 1.12, s * 0.92, s * 0.3); c.fill(); }
    else { c.beginPath(); c.moveTo(-s * 0.62, s * 0.45); c.lineTo(-s * 0.7, -s * 0.4); c.lineTo(-s * 0.32, -s * 0.02); c.lineTo(0, -s * 0.6); c.lineTo(s * 0.32, -s * 0.02); c.lineTo(s * 0.7, -s * 0.4); c.lineTo(s * 0.62, s * 0.45); c.closePath(); c.fill(); }
  },
  banner(c, w, h, col, who = -1) {
    // hangs from 0, 0 (its rail's middle)
    c.fillStyle = 'rgba(26,14,34,0.3)'; c.beginPath(); c.moveTo(-w / 2 + 4, 3); c.lineTo(w / 2 + 4, 3); c.lineTo(w / 2 + 4, h + 3); c.lineTo(4, h * 0.86 + 3); c.lineTo(-w / 2 + 4, h + 3); c.closePath(); c.fill();
    const p = d => { c.beginPath(); c.moveTo(-w / 2 + d, 0); c.lineTo(w / 2 - d, 0); c.lineTo(w / 2 - d, h - d * 1.8); c.lineTo(0, h * 0.86 - d * 1.2); c.lineTo(-w / 2 + d, h - d * 1.8); c.closePath(); };
    p(0); const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, i & 1 ? Brush.lite(col, 0.12) : Brush.dark(col, 0.2)); c.fillStyle = g; c.fill();
    c.strokeStyle = '#ffd873'; c.lineWidth = Math.max(1.4, w * 0.05); p(w * 0.07); c.stroke(); c.save(); c.translate(0, h * 0.4); this.crest(c, who, w * 0.32, '#ffe9b0'); c.restore();
    c.fillStyle = '#5b3a24'; rrOn(c, -w / 2 - 6, -5, w + 12, 7, 3); c.fill(); c.fillStyle = '#c98b4e'; c.fillRect(-w / 2 - 4, -4.4, w + 8, 2); c.fillStyle = '#ffd873'; for (const s of [-1, 1]) { circleOn(c, s * (w / 2 + 6), -1.5, 4); c.fill(); }
  },
  window(c, w, h, glow = ['#ffe6a0', '#f2924a']) {
    const arch = d => { c.beginPath(); c.moveTo(-w / 2 - d, d * 0.5); c.lineTo(-w / 2 - d, -h * 0.62); c.quadraticCurveTo(-w / 2 - d, -h * 0.86, 0, -h - d * 1.1); c.quadraticCurveTo(w / 2 + d, -h * 0.86, w / 2 + d, -h * 0.62); c.lineTo(w / 2 + d, d * 0.5); c.closePath(); };
    arch(w * 0.17); c.fillStyle = '#5f566b'; c.fill(); arch(w * 0.12); c.fillStyle = '#c0b7c4'; c.fill(); arch(w * 0.02); c.fillStyle = '#3a3044'; c.fill();
    c.save(); arch(0); c.clip(); const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, glow[0]); g.addColorStop(1, glow[1]); c.fillStyle = g; c.fillRect(-w, -h * 1.2, w * 2, h * 1.4);
    c.strokeStyle = 'rgba(58,40,60,0.85)'; c.lineWidth = Math.max(1, w * 0.035); c.beginPath(); for (let i = -6; i < 12; i++) { c.moveTo(-w / 2, -i * w * 0.32); c.lineTo(w / 2, -i * w * 0.32 - w * 0.62); c.moveTo(w / 2, -i * w * 0.32); c.lineTo(-w / 2, -i * w * 0.32 - w * 0.62); } c.stroke();
    c.lineWidth = w * 0.08; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -h * 1.1); c.moveTo(-w, -h * 0.6); c.lineTo(w, -h * 0.6); c.stroke(); c.restore();
    c.fillStyle = '#8b8295'; rrOn(c, -w * 0.72, 0, w * 1.44, h * 0.06 + 3, 2); c.fill(); c.fillStyle = '#d6cfd8'; c.fillRect(-w * 0.7, 0, w * 1.4, 1.8);
  },
  wall(c, x, y, w, h, seed = 1, col = '#a79fae', o = {}) {
    Brush.stones(c, x, y, w, h, col, seed, Object.assign({ row: 16, moss: 0.6 }, o)); if (o.trim === false) return;
    Brush.stones(c, x - 7, y, w + 14, 14, Brush.lite(col, 0.16), seed + 1, { row: 13, moss: 0 }); c.fillStyle = 'rgba(30,16,44,0.4)'; c.fillRect(x - 5, y + 14, w + 10, 4);
  },
  crenel(c, w, seed = 1, col = '#a79fae') {
    // merlons standing on y = 0, from x = 0 to w
    const n = Math.max(2, Math.round(w / 46)), s = w / (n - 0.42); for (let i = 0; i < n; i++) { const x = i * s, mw = s * 0.58; Brush.stones(c, x, -26, mw, 27, col, seed + i, { row: 12, moss: 0.3 }); c.fillStyle = Brush.lite(col, 0.4); rrOn(c, x - 2, -30, mw + 4, 6, 2); c.fill(); c.fillStyle = 'rgba(30,16,44,0.35)'; c.fillRect(x, -24.5, mw, 2.4); }
  },
  // a roof of round tiles in the box 0..w, 0..h, its ridge along the top
  roof(c, w, h, col = '#c4553f', seed = 1) {
    const R = Brush.rng(seed + 70), rh = 12, tw = 15; c.save(); c.beginPath(); c.rect(-5, 0, w + 10, h); c.clip(); c.fillStyle = Brush.dark(col, 0.55); c.fillRect(-5, 0, w + 10, h);
    for (let j = Math.ceil(h / rh); j >= 0; j--) for (let i = -1; i <= w / tw + 1; i++) { const x = i * tw + (j & 1 ? tw / 2 : 0) - 4, y = j * rh, q = Brush.mix(col, R() < 0.5 ? '#e8935a' : '#6b2c40', R(0, 0.32)); c.fillStyle = Brush.dark(q, 0.45); rrOn(c, x + 0.4, y - 4, tw - 0.8, rh + 6, 6); c.fill(); c.fillStyle = q; rrOn(c, x + 0.9, y - 5, tw - 1.8, rh + 4.6, 6); c.fill(); c.fillStyle = Brush.a(Brush.lite(q, 0.55), 0.5); c.beginPath(); c.ellipse(x + tw * 0.62, y + rh * 0.42, 3.6, 1.8, 0, 0, 6.3); c.fill(); if (R() < 0.05) { c.fillStyle = 'rgba(120,150,80,0.55)'; circleOn(c, x + 7, y + 4, 3); c.fill(); } }
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,230,180,0.2)'); g.addColorStop(0.4, 'rgba(40,14,50,0)'); g.addColorStop(1, 'rgba(40,14,50,0.42)'); c.fillStyle = g; c.fillRect(-5, 0, w + 10, h); c.restore();
    for (let i = 0; i < w / 21; i++) { const q = Brush.mix(col, '#ffcf9a', 0.1 + R(0, 0.18)); c.fillStyle = Brush.dark(q, 0.5); rrOn(c, -6 + i * 21, -6, 25, 12, 6); c.fill(); c.fillStyle = q; rrOn(c, -5 + i * 21, -6.4, 23, 9.6, 5); c.fill(); c.fillStyle = 'rgba(255,245,220,0.5)'; rrOn(c, -2 + i * 21, -5.2, 15, 2, 1); c.fill(); }
  },
  torch(x, y, s = 1, k = 1) {
    const t = G.clock, f = 0.86 + 0.14 * Math.sin(t * 13 + x) + 0.06 * Math.sin(t * 29 + y);
    ctx.fillStyle = '#2f2736'; rr(x - 2.4 * s, y + 1, 4.8 * s, 15 * s, 2 * s); ctx.fill(); ctx.fillStyle = '#7b6f86'; rr(x - 5.4 * s, y - 1.4 * s, 10.8 * s, 4.6 * s, 2 * s); ctx.fill();
    for (const [col, w, h, d] of [['rgba(255,120,48,0.92)', 6, 17, 0], ['#ffb93d', 4.3, 12, 0.5], ['#fff6c8', 2.1, 6.4, 0.9]]) { const sw = Math.sin(t * 9 + x + d) * 1.6 * s; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - w * s, y - 1); ctx.quadraticCurveTo(x - w * 1.15 * s, y - h * 0.5 * s * f, x + sw, y - h * s * f); ctx.quadraticCurveTo(x + w * 1.15 * s, y - h * 0.5 * s * f, x + w * s, y - 1); ctx.quadraticCurveTo(x, y + 3 * s, x - w * s, y - 1); ctx.fill(); }
    Lumen.lamp(x, y - 8 * s, 150 * s, '#ffa24d', 0.8 * f * k);
  },
  // sun falling in through a window: a soft slanting beam with dust in it
  shaft(x, y, w, l, a = 0.6, dir = -1, col = '255,214,150') {
    const dx = dir * l * 0.62; ctx.save(); const g = ctx.createLinearGradient(x, y, x + dx, y + l); g.addColorStop(0, `rgba(${col},${0.42 * a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w * 0.8 + dx, y + l); ctx.lineTo(x - w * 0.8 + dx, y + l); ctx.closePath(); ctx.fill();
    const t = reduceMotion ? 0 : G.clock; for (let i = 0; i < 9; i++) { const h = hash(i, Math.round(x)), u = ((h % 100) / 100 + t * (0.02 + (h >>> 8) % 10 * 0.004)) % 1, v = ((h >>> 12) % 100) / 100 - 0.5; ctx.fillStyle = `rgba(255,246,214,${0.75 * a * Math.sin(u * 3.14)})`; circle(x + dx * u + v * w * (1 + u * 0.5) + Math.sin(t + i) * 4, y + l * u, 1 + (h >>> 20) % 3 * 0.4); ctx.fill(); } ctx.restore();
  },
  // a line of chain links from (x0, y0) to (x1, y1)
  chain(x0, y0, x1, y1, s = 1, col = '#5d566b') { const l = Math.hypot(x1 - x0, y1 - y0), n = Math.round(l / (8 * s)), a = Math.atan2(y1 - y0, x1 - x0); ctx.save(); ctx.translate(x0, y0); ctx.rotate(a); ctx.strokeStyle = '#231d2c'; ctx.lineWidth = 3.6 * s; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(l, 0); ctx.globalAlpha = 0.5; ctx.stroke(); ctx.globalAlpha = 1; ctx.strokeStyle = col; ctx.lineWidth = 1.7 * s; for (let i = 0; i < n; i++) { const x = (i + 0.5) * l / n; if (i & 1) { ctx.beginPath(); ctx.moveTo(x - 4.4 * s, 0); ctx.lineTo(x + 4.4 * s, 0); ctx.stroke(); } else { ctx.beginPath(); ctx.ellipse(x, 0, 5 * s, 2.7 * s, 0, 0, 6.3); ctx.stroke(); } } ctx.restore(); },
};

/* ---------- 'castledusk': a castle town at sunset, seen from its walls and roofs (7-2) ---------- */
Backdrop.scene('castledusk', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#3c3f8f'], [0.26, '#8a5fa8'], [0.5, '#e8808a'], [0.7, '#ffb56e'], [0.86, '#ffdf9a'], [1, '#ffe9b8']], { sun: [250, 338, 44, '#ffe27a'], stars: 40, seed: 14 }); },
  clouds: { n: 8, y: [60, 290], w: [120, 380], pal: { lite: '#ffe0b8', mid: '#f29a92', dark: '#8a62a4' }, speed: 4, par: 0.04, seed: 5 },
  layers: [
    { par: 0.05, w: 1.5, blur: 0.8, paint(c, w, h) { Brush.range(c, w, h, { base: 400, amp: 170, n: 8, col: '#9a6fa6', lite: '#f0a890', dark: '#75549a', haze: '#f0a08c', snow: '#ffe3c8', seed: 15 }); } },
    { par: 0.11, w: 1.6, blur: 0.5, paint(c, w, h, R, p) {
      const f = Brush.ridge(16, w, 392, 22, 4); for (let i = 0; i < 70; i++) { const x = R(0, w); p(x, 30, X => Brush.tree(c, X, f(x) + 9, R(24, 46), { leaf: '#7a5a86', trunk: '#5a4468' }, i, i % 3 ? 'pine' : 'oak')); }
      for (const [u, s] of [[0.2, 120], [0.24, 150], [0.29, 128], [0.7, 110], [0.735, 136]]) p(u * w, 60, X => Brush.tower(c, X, f(u * w) + 8, s, { wall: '#a07ba0', roof: '#7a4f86', glass: '#ffdf8a' }, u * 100));
      c.fillStyle = '#93719a'; p(0.245 * w, 90, X => c.fillRect(X - 70, f(0.245 * w) - 38, 150, 60)); p(0.717 * w, 70, X => c.fillRect(X - 40, f(0.717 * w) - 32, 80, 50));
      Brush.hill(c, w, h, f, { top: '#94688e', bot: '#8a5f88', rim: '#ffc09a', seed: 3 });
    } },
    { par: 0.2, w: 1.9, paint(c, w, h, R, p) {
      // the town: rows of gabled houses with lit windows
      const f = Brush.ridge(38, w, 446, 14, 3), rf = ['#a8505a', '#8a4a78', '#c0654e', '#6b4f8c', '#b5586a'];
      for (let r = 0; r < 3; r++) for (let i = 0; i < 24; i++) { const x = (i + R(0.1, 0.9)) / 24 * w; p(x, 60, X => (i % 9 === 4 && r === 0 ? Brush.tower(c, X, f(x) + 8 + r * 22, R(118, 158), { wall: '#b088a0', roof: R.pick(rf) }, i) : Brush.house(c, X, f(x) + 10 + r * 24, R(44, 66) + r * 6, { wall: Brush.mix('#f0c8a8', '#9a7096', 0.3 - r * 0.1 + R(0, 0.12)), roof: R.pick(rf), glass: '#ffe28a' }, i + r * 40))); }
      Brush.hill(c, w, h, x => f(x) + 60, { top: '#7a4f74', bot: '#5a3b62', rim: '#e8967a', seed: 6 });
    } },
    { par: 0.38, w: 2.1, paint(c, w, h, R, p) {
      // the castle's own outer walls and towers
      const col = '#8d7793', y = 440; Brush.stones(c, 0, y, w, h - y, col, 4, { row: 15, moss: 0.4 }); for (let i = 0; i < w / 40; i++) { Brush.stones(c, i * 40, y - 20, 24, 21, Brush.lite(col, 0.08), i + 9, { row: 10, moss: 0 }); c.fillStyle = '#f0b09a'; c.fillRect(i * 40 + 1, y - 21, 23, 2); }
      for (const [u, tw, th, rc] of [[0.12, 88, 250, '#a8434e'], [0.4, 70, 190, '#4f5fae'], [0.66, 96, 280, '#a8434e'], [0.9, 70, 170, '#4f5fae']]) p(u * w, 90, X => { Brush.stones(c, X - tw / 2, h - th, tw, th, Brush.lite(col, 0.06), u * 90, { round: true, row: 14 }); Brush.stones(c, X - tw / 2 - 7, h - th - 12, tw + 14, 18, Brush.lite(col, 0.18), 3, { row: 9, moss: 0 }); c.fillStyle = Brush.dark(rc, 0.3); c.beginPath(); c.moveTo(X - tw / 2 - 14, h - th - 10); c.lineTo(X, h - th - 20 - tw * 1.15); c.lineTo(X + tw / 2 + 14, h - th - 10); c.closePath(); c.fill(); c.fillStyle = rc; c.beginPath(); c.moveTo(X - tw * 0.1, h - th - 10); c.lineTo(X, h - th - 20 - tw * 1.15); c.lineTo(X + tw / 2 + 14, h - th - 10); c.closePath(); c.fill(); for (const dy of [44, 104]) { c.save(); c.translate(X, h - th + dy + 16); CASTLE.window(c, 17, 32); c.restore(); } });
      for (let i = 0; i < 12; i++) { const x = R(0, w); p(x, 60, X => Brush.bush(c, X, h + 12, R(80, 140), { leaf: '#5a4a6b' }, i)); }
    } },
  ],
  live(t, k, at) {
    if (k === 0) BackLife.birds(t, 8, 190, 14, 'rgba(60,30,80,0.7)', 1.1);
    if (k === 2) for (let i = 0; i < 4; i++) { const q = at(W * (0.2 + i * 0.44), 392 + (i % 2) * 14); if (q.on) BackLife.smoke(t + i * 3, q.x, q.y, 0.7 * q.s, '240,190,190'); }
  },
});
