/* Pip & Bo - Backdrops for World 1 (see js/backdrop.js for how a scene is written). 'meadow' (1-1) is in js/backdrop.js. */
'use strict';

/* ---------- 'orchard': 1-2. The end of a hot afternoon: rows of apple trees, a red barn, ladders and full baskets. The
   higher the camera climbs, the further the land sinks and the more the sky turns to sunset ---------- */
const skyClimb = (from, to) => clamp(((Cam.on ? Cam.mapH() - H / Cam.z - Cam.y : 0) - from) / (to - from), 0, 1);
Backdrop.scene('orchard', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#4f86c9'], [0.3, '#93b9d8'], [0.55, '#f3dcae'], [0.76, '#ffc583'], [1, '#ffab66']], { sun: [770, 212, 40, '#ffd27a'], seed: 14 }); },
  clouds: { n: 8, y: [60, 250], w: [120, 340], pal: { lite: '#fff4dc', mid: '#ffd9ae', dark: '#c79aa6' }, speed: 5, par: 0.04, seed: 5 },
  layers: [
    { par: 0.05, w: 1.5, blur: 0.8, paint(c, w, h) { Brush.range(c, w, h, { base: 384, amp: 120, n: 9, col: '#b495ac', lite: '#e6bfae', dark: '#94799c', haze: '#f2c3a0', seed: 9 }); } },
    { par: 0.12, w: 1.6, blur: 0.6, paint(c, w, h, R, p) {
      const f = Brush.ridge(17, w, 366, 26, 4);
      Brush.hill(c, w, h, f, { top: '#c9b878', bot: '#a9a35e', rim: '#ffe9ae', tex: 'field', seed: 3 });
      // far rows of trees, in lines over the hills
      for (let r = 0; r < 4; r++) for (let i = 0; i < 40; i++) { const x = (i + (r & 1) * 0.5) / 40 * w, y = f(x) + 10 + r * 15; p(x, 20, X => Brush.tree(c, X, y, 21 + r * 5, { leaf: ['#9aa257', '#8b9a4f', '#7f9348', '#748c42'][r], trunk: '#7a5a4a' }, i + r * 50, 'oak')); }
    } },
    { par: 0.24, w: 1.8, paint(c, w, h, R, p) {
      const f = Brush.ridge(37, w, 420, 22, 3);
      Brush.hill(c, w, h, f, { top: '#b9bd55', bot: '#6f8a3a', rim: '#fff0a0', tex: 'grass', seed: 7 });
      p(w * 0.2, 130, X => OrchardKit.barn(c, X, f(w * 0.2) + 6, 118)); p(w * 0.31, 60, X => Brush.tower(c, X, f(w * 0.31) + 6, 116, { wall: '#c9a48a', roof: '#8d4a3c' }, 4)); p(w * 0.64, 60, X => Brush.windmill(c, X, f(w * 0.64) + 4, 104, { wall: '#ecd3b0' }, null)); p(w * 0.73, 40, X => Brush.house(c, X, f(w * 0.73) + 5, 48, { roof: '#a8503c', wall: '#f1d9b4' }, 7));
      for (let i = 0; i < 22; i++) { const x = (i + 0.5) / 22 * w; if (Math.abs(x - w * 0.22) < 110 || Math.abs(x - w * 0.66) < 80) continue; p(x, 50, X => Brush.tree(c, X, f(x) + 12, R(60, 82), { leaf: R.pick(['#7f9c3e', '#8fa744', '#6d9040']), fruit: '#d8452f', trunk: '#6b4a3a' }, i + 60, 'oak')); }
      for (const [a, b] of [[0.36, 0.52], [0.8, 0.93]]) Brush.fence(c, a * w, b * w, x => f(x) + 26, 15, '#d9b48a', 2);
    } },
    { par: 0.42, w: 2, paint(c, w, h, R, p) {
      const f = Brush.ridge(47, w, 470, 20, 3);
      for (let i = 0; i < 9; i++) { const x = (i + 0.5) / 9 * w; p(x, 120, X => { Brush.tree(c, X, f(x) + 9, R(190, 236), { leaf: R.pick(['#6d9a34', '#7fa63c', '#5d8f38']), fruit: '#e2452c', trunk: '#6b4636' }, i + 120, 'oak'); if (i % 3 === 1) OrchardKit.ladder(c, X + 34, f(x) + 8, 116, -0.2); if (i % 3 !== 2) OrchardKit.basket(c, X - 44, f(x) + 9, 26, i); }); }
      Brush.hill(c, w, h, f, { top: '#93ab3f', bot: '#4d7434', rim: '#f6f08a', tex: 'grass', seed: 8 });
      Brush.grass(c, 0, w, x => f(x) + 3, 11, ['#6f8f35', '#97ad42', '#d4cf62'], 4); Brush.flowers(c, 0, w, x => f(x) + 6 + (x * 7 % 23), ['#fff6cf', '#ffcf47', '#ff9f7a', '#ffffff'], 6, 34);
    } },
  ],
  liveSky() {
    // up in the tree the day ends: rose, then violet, the first stars, a big low sun
    const k = skyClimb(1500, 3000); if (k <= 0) return;
    ctx.globalAlpha = k; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a3a86'); g.addColorStop(0.34, '#8a559c'); g.addColorStop(0.62, '#ee7f7a'); g.addColorStop(0.84, '#ffb765'); g.addColorStop(1, '#ffd98a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const R = Brush.rng(5); for (let i = 0; i < 90; i++) { const x = R(0, W), y = R(0, H * 0.42), r = R(0.5, 1.5); ctx.fillStyle = `rgba(255,250,230,${(0.3 + 0.6 * R()) * (1 - y / (H * 0.42)) * (0.7 + 0.3 * Math.sin(G.clock * 2 + i))})`; circle(x, y, r); ctx.fill(); }
    const s = ctx.createRadialGradient(700, 392, 40, 700, 392, 300); s.addColorStop(0, 'rgba(255,226,150,0.8)'); s.addColorStop(0.3, 'rgba(255,196,120,0.34)'); s.addColorStop(1, 'rgba(255,160,120,0)'); ctx.fillStyle = s; ctx.fillRect(380, 60, 640, H - 60); ctx.fillStyle = '#fff1c4'; circle(700, 392, 54); ctx.fill();
    ctx.globalAlpha = 1;
  },
  live(t, k, at) {
    if (k === 3) { const u = skyClimb(1750, 2350); if (u > 0) for (let j = 0; j < 4; j++) { const x0 = -(Cam.x * (0.08 + j * 0.05) + t * (3 + j * 2)) % 150, y = H - 128 + j * 40 + (1 - u) * 190; ctx.fillStyle = ['#e59ba0', '#f5b7a2', '#ffd0ae', '#ffe6c6'][j]; ctx.beginPath(); ctx.moveTo(-20, H + 10); for (let i = 0; i < 10; i++) { const x = x0 + i * 150 - 80, r = 52 + ((i + j * 3 + 90 - Math.floor((Cam.x * (0.08 + j * 0.05) + t * (3 + j * 2)) / 150)) % 4) * 9; ctx.lineTo(x - r, y + 30); ctx.arc(x, y + 24, r, Math.PI, 0); } ctx.lineTo(W + 20, H + 10); ctx.closePath(); ctx.fill(); } }
    if (k === 1) BackLife.birds(t, 8, 130, 12, 'rgba(70,44,70,0.5)');
    if (k === 2) { const w = W * 1.8, f = Brush.ridge(37, w, 420, 22, 3); let q = at(w * 0.64, f(w * 0.64) + 4 - 104 * 0.62); if (q.on) Brush.sails(ctx, q.x, q.y, 48 * q.s, '#ffeccb', t * 0.5); q = at(w * 0.73 + 13, f(w * 0.73) - 40); if (q.on) BackLife.smoke(t, q.x, q.y, 0.7 * q.s, '255,236,214'); for (let i = 0; i < 4; i++) { const x = w * (0.41 + i * 0.026); q = at(x, f(x) + 30 + (i % 3) * 7); if (q.on) BackLife.sheep(t, q.x, q.y, 0.85 * q.s, i); } }
  },
  // over the land lies a sea of cloud, once you are up there (live runs after each layer; the last one draws it)
  front: [{ par: 1.5, w: 2.6, blur: 2.4, paint(c, w, h, R, p) {
    for (let i = 0; i < 5; i++) { const x = (i + R(0.2, 0.8)) / 5 * w; p(x, 120, X => { for (let k = 0; k < 7; k++) Brush.leaf(c, X + (k - 3) * 9, h + 18, R(40, 70), -1.57 + (k - 3) * 0.27, R.pick(['#4b5a22', '#5b6a28', '#3f5122'])); }); }
  } }],
});

// farm things the orchard and its backdrop share
const OrchardKit = {
  barn(c, x, y, s) {
    c.save(); c.translate(x, y); const w = s * 0.62, h = s * 0.46; c.fillStyle = 'rgba(40,20,30,0.25)'; c.beginPath(); c.ellipse(0, 0, w * 1.15, 5, 0, 0, 6.3); c.fill();
    c.save(); c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w, -h); c.lineTo(-w * 0.62, -h * 1.62); c.lineTo(0, -h * 1.95); c.lineTo(w * 0.62, -h * 1.62); c.lineTo(w, -h); c.lineTo(w, 0); c.closePath(); c.clip(); Brush.boards(c, -w, -h * 2, w * 2, h * 2, '#b8472f', 5, { up: true, row: s * 0.055 }); const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, 'rgba(50,16,40,0.45)'); g.addColorStop(0.7, 'rgba(255,220,160,0.12)'); c.fillStyle = g; c.fillRect(-w, -h * 2, w * 2, h * 2); c.restore();
    c.strokeStyle = '#fff0d4'; c.lineWidth = s * 0.022; c.strokeRect(-s * 0.17, -s * 0.31, s * 0.34, s * 0.31); c.beginPath(); c.moveTo(-s * 0.17, 0); c.lineTo(s * 0.17, -s * 0.31); c.moveTo(s * 0.17, 0); c.lineTo(-s * 0.17, -s * 0.31); c.moveTo(0, 0); c.lineTo(0, -s * 0.31); c.stroke();
    c.fillStyle = '#4a2430'; rrOn(c, -s * 0.09, -s * 0.62, s * 0.18, s * 0.17, s * 0.02); c.fill(); c.fillStyle = '#ffd27a'; c.fillRect(-s * 0.07, -s * 0.5, s * 0.14, s * 0.05); c.stroke();
    c.lineWidth = s * 0.05; c.lineJoin = 'round'; for (const [col, d] of [['#6a3530', 0], ['#e8b48a', -s * 0.018]]) { c.strokeStyle = col; c.lineWidth = d ? s * 0.018 : s * 0.055; c.beginPath(); c.moveTo(-w * 1.07, -h * 0.9 + d); c.lineTo(-w * 0.64, -h * 1.66 + d); c.lineTo(0, -h * 2.02 + d); c.lineTo(w * 0.64, -h * 1.66 + d); c.lineTo(w * 1.07, -h * 0.9 + d); c.stroke(); }
    c.restore();
  },
  ladder(c, x, y, len, a) { c.save(); c.translate(x, y); c.rotate(a); for (const s of [-1, 1]) Brush.beam(c, s * 8, 0, s * 5, -len, 4, '#c99a62', 3 + s); for (let i = 1; i < len / 12; i++) { const u = i * 12 / len; Brush.beam(c, -8 + 3 * u, -i * 12, 8 - 3 * u, -i * 12, 3, '#b98452', i); } c.restore(); },
  // a woven basket heaped with apples
  basket(c, x, y, s, seed = 1) {
    const R = Brush.rng(seed + 3); c.fillStyle = 'rgba(30,20,40,0.25)'; c.beginPath(); c.ellipse(x, y + 1, s * 0.6, s * 0.07, 0, 0, 6.3); c.fill();
    for (let j = 0; j < 3; j++) for (let i = 0; i < 6 - j; i++) this.apple(c, x + (i - (5 - j) / 2) * s * 0.17 + R(-1, 1), y - s * (0.6 + j * 0.13), s * 0.12, R.pick(['#e0402f', '#e8572f', '#c93a2c', '#e8a53a']));
    const g = c.createLinearGradient(x - s / 2, 0, x + s / 2, 0); g.addColorStop(0, '#7d4d2a'); g.addColorStop(0.7, '#d39a58'); g.addColorStop(1, '#b67c41'); c.fillStyle = g; c.beginPath(); c.moveTo(x - s * 0.5, y - s * 0.56); c.lineTo(x + s * 0.5, y - s * 0.56); c.lineTo(x + s * 0.4, y); c.lineTo(x - s * 0.4, y); c.closePath(); c.fill();
    c.save(); c.clip(); for (let j = 0; j < 6; j++) for (let i = 0; i < 11; i++) { c.fillStyle = (i + j) & 1 ? 'rgba(70,36,20,0.4)' : 'rgba(255,226,170,0.22)'; c.fillRect(x - s * 0.52 + i * s * 0.1, y - s * 0.56 + j * s * 0.1, s * 0.09, s * 0.08); } c.restore();
    c.fillStyle = '#6b4426'; rrOn(c, x - s * 0.54, y - s * 0.61, s * 1.08, s * 0.1, s * 0.05); c.fill(); c.fillStyle = '#e3ad69'; c.fillRect(x - s * 0.5, y - s * 0.6, s, s * 0.03);
  },
  apple(c, x, y, r, col) {
    c.save(); c.translate(x, y); const lobes = (k, dx, dy) => { c.beginPath(); c.moveTo(dx, dy - r * 0.72 * k); c.bezierCurveTo(dx + r * 0.5 * k, dy - r * 1.12 * k, dx + r * 1.12 * k, dy - r * 0.7 * k, dx + r * k, dy); c.bezierCurveTo(dx + r * 0.95 * k, dy + r * 0.7 * k, dx + r * 0.42 * k, dy + r * 1.05 * k, dx, dy + r * 0.86 * k); c.bezierCurveTo(dx - r * 0.42 * k, dy + r * 1.05 * k, dx - r * 0.95 * k, dy + r * 0.7 * k, dx - r * k, dy); c.bezierCurveTo(dx - r * 1.12 * k, dy - r * 0.7 * k, dx - r * 0.5 * k, dy - r * 1.12 * k, dx, dy - r * 0.72 * k); c.closePath(); };
    c.fillStyle = Brush.dark(col, 0.45); lobes(1.05, 0, 0); c.fill();
    const g = c.createRadialGradient(r * 0.3, -r * 0.42, r * 0.05, 0, 0, r * 1.15); g.addColorStop(0, Brush.lite(col, 0.5)); g.addColorStop(0.35, col); g.addColorStop(1, Brush.dark(col, 0.38)); c.fillStyle = g; lobes(0.98, 0, 0); c.fill();
    if (r > 12) {
      c.save(); lobes(0.96, 0, 0); c.clip(); const R = Brush.rng(4); for (let i = 0; i < 90; i++) { const a = R(-1, 1); c.strokeStyle = Brush.a(R() < 0.5 ? '#ffd27a' : '#8c1f24', R(0.1, 0.3)); c.lineWidth = r * R(0.02, 0.05); c.beginPath(); c.moveTo(a * r * 0.3, -r * 0.75); c.quadraticCurveTo(a * r * 1.25, -r * 0.2, a * r * 0.7, r * R(0.2, 0.95)); c.stroke(); } for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,236,190,0.5)'; circleOn(c, R(-0.9, 0.9) * r, R(-0.7, 0.9) * r, r * 0.018); c.fill(); }
      const d = c.createRadialGradient(0, -r * 0.8, 0, 0, -r * 0.8, r * 0.4); d.addColorStop(0, 'rgba(60,20,20,0.7)'); d.addColorStop(1, 'rgba(60,20,20,0)'); c.fillStyle = d; c.fillRect(-r, -r * 1.2, r * 2, r); c.restore();
    }
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-r * 0.46, -r * 0.36, r * 0.2, r * 0.12, -0.7, 0, 6.3); c.fill();
    c.strokeStyle = '#5b3a24'; c.lineWidth = Math.max(1, r * 0.12); c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -r * 0.66); c.quadraticCurveTo(r * 0.02, -r * 1.02, r * 0.18, -r * 1.28); c.stroke(); if (r > 5) Brush.leaf(c, r * 0.06, -r * 1.02, r * 0.95, -0.35, '#6fb04a'); c.restore();
  },
};
