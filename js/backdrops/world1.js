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
    if (k === 3) { const u = skyClimb(1750, 2350); if (u > 0) for (let j = 0; j < 4; j++) {
      const P = [['#f7bdae', '#e59ba0', '#b8748c'], ['#ffd2b4', '#f5b7a2', '#cc8a94'], ['#ffe8c8', '#ffd0ae', '#e0a094'], ['#fffaea', '#ffe6c6', '#f0b89e']][j], go = Cam.x * (0.08 + j * 0.05) + t * (3 + j * 2), n0 = Math.floor(go / 170), y = H - 84 + j * 40 + (1 - u) * 190;
      ctx.fillStyle = P[1]; ctx.fillRect(0, y + 2, W, H - y); for (let i = -1; i < 8; i++) { const v = ((n0 + i) * 7 + j * 3 + 700) % 5; blitSprite(artSprite('orchSea' + j + v, 470, 230, 235, 190, c => Brush.cloud(c, 0, 0, 300 + v * 26, { lite: P[0], mid: P[1], dark: P[2] }, v * 5 + j * 11 + 2)), i * 170 - (go - n0 * 170) + (v % 3) * 16, y + 10 + (v % 2) * 12); }
    } }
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
  apple(c, x, y, r, col) { if (Quill.on()) return QThings.fruit(c, x, y, r, Quill.pure ? col : Quill.tone(col));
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

/* ---------- 'ruins': 1-3. Before sunrise in a deep green valley: two old peoples' temples standing in the mist, waterfalls
   far off. G.mst.dawn (0..1) brings the sun up over it ---------- */
const RuinKit = {
  // a slender step-pyramid temple with a lit window or two
  temple(c, x, y, s, col, lit, seed = 1) {
    if (Quill.on()) return DrawnKit.temple(Quill.raw(c), x, y, s, hexOf(QB.T(col)), lit, seed);
    const R = Brush.rng(seed + 60), n = 5; for (let i = 0; i < n; i++) { const w = s * (0.62 - i * 0.1), h = s * 0.17, yy = y - i * h; const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, Brush.dark(col, 0.3)); g.addColorStop(0.75, col); g.addColorStop(1, Brush.lite(col, 0.25)); c.fillStyle = g; c.fillRect(x - w, yy - h, w * 2, h + 1); c.fillStyle = Brush.a(Brush.lite(col, 0.5), 0.5); c.fillRect(x - w - 2, yy - h, w * 2 + 4, 2); c.fillStyle = Brush.a(Brush.dark(col, 0.5), 0.35); for (let k = 0; k < 7 - i; k++) { const q = x - w * 0.8 + k * w * 1.6 / (6 - i || 1); c.fillRect(q - s * 0.018, yy - h * 0.75, s * 0.036, h * 0.62); } }
    c.fillStyle = Brush.dark(col, 0.55); c.fillRect(x - s * 0.05, y - s * 0.17, s * 0.1, s * 0.17); for (let i = 0; i < 3; i++) { c.fillStyle = Brush.a(i & 1 ? '#8ecbff' : lit, 0.8); circleOn(c, x + (i - 1) * s * 0.11, y - s * (0.6 + (i === 1 ? 0.13 : 0)), s * 0.016); c.fill(); }
    for (let i = 0; i < 16; i++) { c.fillStyle = Brush.a(R.pick(['#4f8a6a', '#3d7460']), 0.7); circleOn(c, x + R(-0.6, 0.6) * s, y - R(0, 0.75) * s * (1 - Math.abs(R(-0.3, 0.3))), R(0.012, 0.034) * s); c.fill(); }
  },
  // a broken arch with roots over it
  arch(c, x, y, s, col, seed = 1) {
    if (Quill.on()) return DrawnKit.arch(Quill.raw(c), x, y, s, col, seed);
    const R = Brush.rng(seed + 9); for (const d of [-1, 1]) { const h = d < 0 ? s : s * 0.86; Brush.stones(c, x + d * s * 0.36 - s * 0.1, y - h, s * 0.2, h, col, seed + d, { round: true, moss: 1.4, row: s * 0.1 }); }
    c.save(); c.beginPath(); c.arc(x, y - s * 0.84, s * 0.48, Math.PI, Math.PI * 1.78); c.arc(x, y - s * 0.84, s * 0.27, Math.PI * 1.78, Math.PI, true); c.closePath(); c.clip(); Brush.stones(c, x - s * 0.5, y - s * 1.34, s, s * 0.54, col, seed + 5, { round: true, moss: 2, row: s * 0.1 }); c.restore();
    for (let i = 0; i < 26; i++) { const a = R(3.2, 5.4), q = s * R(0.42, 0.52), px = x + Math.cos(a) * q, py = y - s * 0.84 + Math.sin(a) * q; c.strokeStyle = Brush.a('#3c6b50', 0.8); c.lineWidth = 1.6; const l = R(0.06, 0.36) * s; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + R(-4, 4), py + l / 2, px + R(-3, 3), py + l); c.stroke(); for (let k = 0; k < l; k += 7) Brush.leaf(c, px + R(-2, 2), py + k, R(5, 9), R(0.6, 2.5), R.pick(['#4f8a5c', '#6aa568', '#3d7458'])); }
  },
};
Backdrop.scene('ruins', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#2f3b78'], [0.32, '#6a6cae'], [0.56, '#c79fbe'], [0.74, '#f6c3ac'], [1, '#ffe0ae']], { stars: 70, seed: 22 }); },
  clouds: { n: 7, y: [70, 270], w: [140, 380], pal: { lite: '#ffdccb', mid: '#d3a7c4', dark: '#8276ab' }, speed: 4, par: 0.03, seed: 12 },
  layers: [
    { par: 0.05, w: 1.6, blur: 0.9, paint(c, w, h, R, p) {
      Brush.range(c, w, h, { base: 372, amp: 170, n: 8, col: '#8d86b4', lite: '#d3b1c8', dark: '#6b6a9c', haze: '#e6b7bd', seed: 15 });
      for (const u of [0.18, 0.47, 0.82]) p(u * w, 40, X => { for (const [ww, a] of [[15, 0.4], [8, 0.7], [3, 0.9]]) { const g = c.createLinearGradient(0, 270, 0, 420); g.addColorStop(0, `rgba(255,250,255,${a})`); g.addColorStop(1, 'rgba(255,250,255,0)'); c.fillStyle = g; c.fillRect(X - ww / 2, 268, ww, 152); } });
    } },
    { par: 0.13, w: 1.7, blur: 0.7, paint(c, w, h, R, p) {
      const f = Brush.ridge(23, w, 398, 30, 4);
      p(w * 0.3, 160, X => RuinKit.temple(c, X, f(w * 0.3) + 12, 230, '#8b7fae', '#ffb35c', 1)); p(w * 0.78, 160, X => RuinKit.temple(c, X, f(w * 0.78) + 12, 190, '#8b7fae', '#ffb35c', 2));
      Brush.hill(c, w, h, f, { top: '#8fa1b0', bot: '#5f7f92', rim: '#dcc6d0', tex: '', seed: 3 }); for (let i = 0; i < 46; i++) { const x = (i + R(0, 1)) / 46 * w; p(x, 40, X => Brush.tree(c, X, f(x) + 10 + (i % 3) * 14, R(44, 74), { leaf: R.pick(['#6f93a0', '#64879a', '#7fa0a4']), trunk: '#5f6787' }, i, i % 4 ? 'oak' : 'palm')); }
      const g = c.createLinearGradient(0, 360, 0, 520); g.addColorStop(0, 'rgba(255,214,200,0)'); g.addColorStop(1, 'rgba(255,220,205,0.75)'); c.fillStyle = g; c.fillRect(0, 360, w, 200);
    } },
    { par: 0.26, w: 1.9, blur: 0.4, paint(c, w, h, R, p) {
      const f = Brush.ridge(31, w, 440, 24, 3);
      p(w * 0.14, 130, X => RuinKit.arch(c, X, f(w * 0.14) + 14, 170, '#8f9aa6', 3)); p(w * 0.58, 130, X => RuinKit.arch(c, X, f(w * 0.58) + 14, 200, '#8f9aa6', 8));
      for (let i = 0; i < 20; i++) { const x = (i + R(0.1, 0.9)) / 20 * w; p(x, 90, X => Brush.tree(c, X, f(x) + 14, R(96, 176), { leaf: R.pick(['#44777a', '#3c6a70', '#548886']), trunk: '#4a5068' }, i + 30, i % 5 === 2 ? 'palm' : 'oak')); }
      Brush.hill(c, w, h, f, { top: '#5d8c80', bot: '#33616a', rim: '#cfd8b6', tex: 'grass', seed: 5 }); const g = c.createLinearGradient(0, 420, 0, 540); g.addColorStop(0, 'rgba(240,214,214,0)'); g.addColorStop(1, 'rgba(240,214,214,0.6)'); c.fillStyle = g; c.fillRect(0, 420, w, 130);
    } },
    { par: 0.44, w: 2.1, paint(c, w, h, R, p) {
      const f = Brush.ridge(43, w, 492, 20, 3);
      for (let i = 0; i < 7; i++) { const x = (i + R(0.25, 0.75)) / 7 * w; p(x, 150, X => Brush.tree(c, X, f(x) + 12, R(230, 320), { leaf: R.pick(['#2f6460', '#2a5858', '#38706a']), trunk: '#3a3a52' }, i + 80, i % 3 === 1 ? 'willow' : 'oak')); }
      for (const u of [0.22, 0.7]) p(u * w, 60, X => { const y = f(u * w) + 8; Brush.stones(c, X - 17, y - 120, 34, 124, '#7f8a96', 7, { round: true, moss: 1.6, row: 22 }); c.fillStyle = '#6b7686'; c.fillRect(X - 24, y - 130, 48, 13); c.fillStyle = Brush.a(u < 0.5 ? C.pip : C.bo, 0.8); circleOn(c, X, y - 84, 6); c.fill(); });
      Brush.hill(c, w, h, f, { top: '#3f7a66', bot: '#214a52', rim: '#b8d59a', tex: 'grass', seed: 6 }); for (let i = 0; i < 26; i++) { const x = R(0, w); p(x, 40, X => Brush.fern(c, X, f(x) + 8, R(22, 40), { leaf: R.pick(['#4c8f70', '#3a7a66']) }, i)); }
    } },
  ],
  liveSky(t) {
    const k = clamp((G.mst && G.mst.dawn) || 0, 0, 1); if (k <= 0) return; ctx.globalAlpha = k; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3f9be8'); g.addColorStop(0.42, '#a4dcf6'); g.addColorStop(0.7, '#fff0cc'); g.addColorStop(1, '#ffdca6'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const y = 420 - 240 * k, s = ctx.createRadialGradient(690, y, 30, 690, y, 330); s.addColorStop(0, 'rgba(255,244,190,0.95)'); s.addColorStop(0.25, 'rgba(255,226,150,0.45)'); s.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = s; ctx.fillRect(340, 0, 620, H); ctx.fillStyle = '#fffbe6'; circle(690, y, 42); ctx.fill();
    for (let i = 0; i < 6; i++) { const w = 190 + (i * 67) % 150, x = ((i * 263 + t * (5 + i % 3) - (G.camX || 0) * 0.03) % (W + 460) + W + 460) % (W + 460) - 230, cy = 88 + (i * 97) % 190; blitSprite(artSprite('dawncloud' + i, w * 1.3, w * 0.7, w * 0.65, w * 0.62, c => Brush.cloud(c, 0, 0, w, { lite: '#ffffff', mid: '#e8f1fc', dark: '#b9cfee' }, i + 3)), x, cy); } ctx.globalAlpha = 1;
  },
  live(t, k) {
    if (k === 0) BackLife.birds(t, 7, 150, 11, 'rgba(50,44,90,0.5)');
    if (k === 2) for (let i = 0; i < 5; i++) { const x = ((i * 260 + t * (7 + i * 2)) % (W + 520)) - 260, y = 408 + (i % 3) * 32; ctx.save(); ctx.globalAlpha = 0.3; ctx.translate(x, y); ctx.scale(3.6, 0.55); ctx.drawImage(softPuff('#fbe6e2'), -80, -60, 160, 120); ctx.restore(); }
    const d = clamp((G.mst && G.mst.dawn) || 0, 0, 1); if (d > 0) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = d * [0.9, 0.7, 0.8, 0.6][k]; const g = ctx.createLinearGradient(0, 130, 0, 340); g.addColorStop(0, ['#4fb4ff00', '#7fd8c800', '#b8f07a00', '#f4f08a00'][k]); g.addColorStop(1, ['#4fb4ff', '#7fd8c8', '#b8f07a', '#f4f08a'][k]); ctx.fillStyle = g; ctx.fillRect(0, 130, W, H); ctx.restore(); }
  },
  front: [{ par: 1.5, w: 2.8, blur: 2.6, paint(c, w, h, R, p) { for (let i = 0; i < 6; i++) { const x = (i + R(0.2, 0.8)) / 6 * w; p(x, 130, X => { for (let k = 0; k < 6; k++) Brush.frond(c, X, h + 24, R(90, 150), -1.57 + (k - 2.5) * 0.34, '#1d4246', i * 7 + k); }); } } }],
});

/* ---------- 'alps': the big mountain of 1-4. Snow peaks over forest and alpine meadows. As the camera climbs, the valley
   sinks away under a sea of cloud, and G.mst.gold (0..1) turns the whole range gold for the way home ---------- */
const AlpsKit = {
  // one great peak: rock with a sunny and a shady side, ribs of rock between fields of snow
  peak(c, x, base, w, hh, seed, q) {
    const R = Brush.rng(seed), top = base - hh, side = (d, n) => { const p = []; for (let i = 0; i <= n; i++) { const u = i / n; p.push([x + d * w * (0.5 * Math.pow(u, 1.25)) + (i && i < n ? R(-1, 1) * w * 0.022 : 0), top + hh * u + (i && i < n ? R(-1, 1) * hh * 0.022 : 0)]); } return p; };
    const l = side(-1, 9), r = side(1, 9), mid = []; for (let i = 0; i <= 9; i++) mid.push([x + (i ? (i & 1 ? 1 : -1) * w * R(0.02, 0.07) * (0.4 + i / 9) - w * 0.012 * i : 0), top + hh * i / 9]);
    const poly = (P, f) => { c.fillStyle = f; c.beginPath(); P.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.fill(); }, grad = (a, b) => { const g = c.createLinearGradient(0, top, 0, base); g.addColorStop(0, a); g.addColorStop(0.75, b); g.addColorStop(1, q.haze); return g; };
    poly([...l, ...r.slice().reverse()], grad(q.dark, q.col)); poly([...mid, ...r.slice().reverse()], grad(q.lite, q.col));
    c.save(); c.beginPath(); [...l, ...r.slice().reverse()].forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.clip();
    // snow: it lies thick at the top and runs down in tongues between the ribs
    for (const [d, col] of [[-1, q.shade], [1, q.snow]]) { c.fillStyle = col; c.beginPath(); c.moveTo(x, top - 4); mid.slice(0, 5).forEach(([a, b]) => c.lineTo(a, b)); const n = 6, y0 = top + hh * 0.42; for (let i = 0; i <= n; i++) { const u = i / n, X = mid[4][0] + (d * w * 0.34 - (mid[4][0] - x)) * u, k = hh * R(0.05, 0.2); c.lineTo(X - d * w * 0.02, y0 + k + hh * 0.1 * u); c.lineTo(X + d * w * 0.016, y0 - hh * R(0.05, 0.12) + hh * 0.1 * u); } c.lineTo(x + d * w * 0.6, y0); c.lineTo(x + d * w * 0.1, top - 6); c.closePath(); c.fill(); }
    // ribs of bare rock, and long streaks of snow further down
    for (let i = 0; i < 26; i++) { const u = R(0.12, 0.62), d = R(-1, 1), X = x + d * w * 0.5 * Math.pow(u, 1.25) * 0.86, y = top + hh * u, s = hh * R(0.03, 0.1); c.fillStyle = Brush.a(d > 0 ? q.col : q.dark, R(0.4, 0.85)); c.beginPath(); c.moveTo(X, y - s); c.lineTo(X + s * 0.5 * (d > 0 ? 1 : -0.4), y + s * 0.4); c.lineTo(X + s * 0.18, y + s); c.lineTo(X - s * 0.3, y + s * 0.2); c.fill(); }
    for (let i = 0; i < 24; i++) { const u = R(0.5, 0.86), d = R(-1, 1), X = x + d * w * 0.5 * Math.pow(u, 1.25) * 0.9, y = top + hh * u, s = hh * R(0.04, 0.13); c.fillStyle = Brush.a(d > 0 ? q.snow : q.shade, R(0.3, 0.8) * (1.1 - u)); c.beginPath(); c.moveTo(X, y - s); c.quadraticCurveTo(X + d * s * 0.3, y, X + d * s * 0.7, y + s); c.quadraticCurveTo(X + d * s * 0.1, y + s * 0.3, X, y - s); c.fill(); }
    const g = c.createLinearGradient(0, base - hh * 0.4, 0, base); g.addColorStop(0, Brush.a(q.haze, 0)); g.addColorStop(1, q.haze); c.fillStyle = g; c.fillRect(x - w, base - hh * 0.4, w * 2, hh * 0.4 + 2); c.restore();
  },
};
Backdrop.scene('alps', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#1f6fcc'], [0.3, '#4fa3e6'], [0.58, '#a5d8f4'], [0.8, '#e6f3f4'], [1, '#fdf0d4']], { sun: [812, 92, 30, '#ffeeb0'], seed: 4 }); },
  clouds: { n: 8, y: [60, 260], w: [100, 340], pal: { lite: '#ffffff', mid: '#e8f0fb', dark: '#a8c2e6' }, speed: 6, par: 0.04 },
  liveSky(t) {
    const k = clamp((G.mst && G.mst.gold) || 0, 0, 1); if (k <= 0) return; ctx.globalAlpha = k; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4a78c8'); g.addColorStop(0.34, '#e6a888'); g.addColorStop(0.62, '#ffce82'); g.addColorStop(1, '#fff0c0'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const s = ctx.createRadialGradient(690, 250, 24, 690, 250, 330); s.addColorStop(0, 'rgba(255,248,210,0.95)'); s.addColorStop(0.2, 'rgba(255,226,150,0.5)'); s.addColorStop(1, 'rgba(255,210,130,0)'); ctx.fillStyle = s; ctx.fillRect(340, 0, 620, H); ctx.fillStyle = '#fffbe2'; circle(690, 250, 38); ctx.fill();
    for (let i = 0; i < 6; i++) { const w = 190 + (i * 67) % 150, x = ((i * 263 + t * (5 + i % 3) - (G.camX || 0) * 0.03) % (W + 460) + W + 460) % (W + 460) - 230; blitSprite(artSprite('goldcloud' + i, w * 1.3, w * 0.7, w * 0.65, w * 0.62, c => Brush.cloud(c, 0, 0, w, { lite: '#fff2d2', mid: '#ffcf9c', dark: '#d08a92' }, i + 3)), x, 96 + (i * 97) % 170); } ctx.globalAlpha = 1;
  },
  layers: [
    { par: 0.035, w: 1.5, blur: 0.5, tall: 30, paint(c, w, h, R, p) {
      const F = { col: '#8fb0de', dark: '#7596ca', lite: '#b4cdec', snow: '#f4f9ff', shade: '#bcd3f0', haze: '#d3e6f4' }, N = { col: '#6f92c8', dark: '#5072ae', lite: '#9ab8e0', snow: '#ffffff', shade: '#a9c6ec', haze: '#cfe4f2' };
      for (const [u, ww, hh, s] of [[0.12, 420, 230, 3], [0.36, 380, 200, 5], [0.62, 440, 240, 7], [0.86, 400, 216, 9]]) p(u * w, ww, X => AlpsKit.peak(c, X, 400, ww, hh, s, F));
      for (const [u, ww, hh, s] of [[0.24, 470, 300, 12], [0.5, 340, 190, 14], [0.74, 520, 330, 16], [0.99, 420, 230, 18]]) p(u * w, ww, X => AlpsKit.peak(c, X, 430, ww, hh, s, N));
      const g = c.createLinearGradient(0, 330, 0, 440); g.addColorStop(0, 'rgba(214,232,244,0)'); g.addColorStop(1, '#d6e8f4'); c.fillStyle = g; c.fillRect(0, 330, w, h - 330);
    } },
    { par: 0.1, w: 1.7, blur: 0.4, tall: 40, paint(c, w, h, R, p) {
      const Q = { col: '#6d8fae', dark: '#4d6d94', lite: '#93b0c4', snow: '#f7fbff', shade: '#abc6e4', haze: '#93bcb4' }; for (const [u, ww, hh, s] of [[0.08, 420, 190, 23], [0.33, 520, 250, 25], [0.6, 380, 170, 27], [0.83, 500, 230, 29]]) p(u * w, ww, X => AlpsKit.peak(c, X, 430, ww, hh, s, Q));
      const f = Brush.ridge(16, w, 366, 34, 4); for (let i = 0; i < 150; i++) { const x = R(0, w); p(x, 30, X => Brush.tree(c, X, f(x) + 12, R(30, 58), { leaf: R.pick(['#5a9a92', '#4f8d8a', '#66a598']), trunk: '#4f7378' }, i, 'pine')); }
      Brush.hill(c, w, h, f, { top: '#74b196', bot: '#7fbf98', rim: '#c4e8c0', seed: 3 }); const k = c.createLinearGradient(0, 400, 0, 540); k.addColorStop(0, 'rgba(206,232,226,0)'); k.addColorStop(1, 'rgba(206,232,226,0.85)'); c.fillStyle = k; c.fillRect(0, 400, w, 150);
    } },
    { par: 0.21, w: 1.9, blur: 0, tall: 60, paint(c, w, h, R, p) {
      const Q = { col: '#66788e', dark: '#495a78', lite: '#94a3ae', snow: '#eef6fb', shade: '#a6bddb', haze: '#6fae7c' }; for (const [u, ww, hh, s] of [[0.2, 380, 210, 33], [0.72, 460, 250, 35]]) p(u * w, ww, X => AlpsKit.peak(c, X, 440, ww, hh, s, Q));
      const f = Brush.ridge(36, w, 404, 34, 3); for (let i = 0; i < 90; i++) { const x = R(0, w); p(x, 40, X => Brush.tree(c, X, f(x) + 10, R(44, 86), { leaf: R.pick(['#3f8a64', '#4c9a68', '#357a62']), trunk: '#4a5a50' }, i, 'pine')); }
      Brush.hill(c, w, h, f, { top: '#8acb62', bot: '#58a85a', rim: '#e2f79e', tex: 'field', seed: 7 });
      for (const [u, s, k, r] of [[0.1, 46, 3, '#c4573f'], [0.42, 54, 5, '#8a4538'], [0.475, 40, 8, '#c4573f'], [0.9, 50, 9, '#6f7fa8']]) p(u * w, 60, X => { c.save(); c.translate(X, f(u * w) + 5); BCart.chalet(c, s * 1.5, k, { roof: r }); c.restore(); });
      for (const [a, b] of [[0.26, 0.38], [0.52, 0.62]]) Brush.fence(c, a * w, b * w, x => f(x) + 16, 12, '#d9c29a', 2);
      for (let i = 0; i < 24; i++) { const x = R(0, w), y = f(x) + R(28, 90); p(x, 40, X => Brush.tree(c, X, y, R(40, 70), { leaf: R.pick(['#3f8a5c', '#4c9a60']), trunk: '#4a5a50' }, i + 200, 'pine')); }
    } },
    { par: 0.4, w: 2.1, tall: 60, paint(c, w, h, R, p) {
      const f = Brush.ridge(46, w, 462, 30, 3); for (let i = 0; i < 20; i++) { const x = (i + R(0.1, 0.8)) / 20 * w; p(x, 100, X => Brush.tree(c, X, f(x) + 8, R(130, 230), { leaf: R.pick(['#2b7452', '#33805a', '#246a50']), trunk: '#4b3a34' }, i + 20, 'pine')); }
      for (let i = 0; i < 9; i++) { const x = R(0, w); p(x, 60, X => Brush.rock(c, X, f(x) + 10, R(30, 60), { mid: '#8f98a8', moss: '#7fb868' }, i + 3)); }
      Brush.hill(c, w, h, f, { top: '#5fae4c', bot: '#2f7f4a', rim: '#d5f58c', tex: 'grass', seed: 8 }); Brush.grass(c, 0, w, x => f(x) + 3, 10, ['#3f8f45', '#5cac4a', '#8ccf62'], 4); Brush.flowers(c, 0, w, x => f(x) + 6 + (x * 7 % 23), ['#ffffff', '#ffd447', '#ff9fb8', '#8fb0ff'], 6, 40);
    } },
  ],
  live(t, k, at) {
    if (k === 1) BackLife.birds(t, 6, 130, 12);
    if (k === 2) { const w = W * 1.9, f = Brush.ridge(36, w, 404, 34, 3); for (let i = 0; i < 6; i++) { const x = w * (0.28 + i * 0.018), q = at(x, f(x) + 26 + (i % 3) * 8); if (q.on) BackLife.sheep(t, q.x, q.y, 0.85 * q.s, i); } const q = at(w * 0.42 + 13, f(w * 0.42) - 40); if (q.on) BackLife.smoke(t, q.x, q.y, 0.7 * q.s); }
    // up high the valley lies under a sea of cloud
    const up = Cam.on ? Cam.mapH() - H / Cam.z - Cam.y : 0, hi = clamp((up - 780) / 420, 0, 1); if (hi > 0 && k >= 1) for (let i = 0; i < 8; i++) { const wd = 300 + (i * 71) % 200, sp = [0, 0.05, 0.11, 0.2][k], x = ((i * 190 + k * 97 + t * (4 + k * 3) - (G.camX || 0) * sp) % (W + 700) + W + 700) % (W + 700) - 350, y = [0, 452, 510, 575][k] + (i * 37 % 40) - hi * 26; ctx.globalAlpha = hi * [0, 0.85, 0.92, 1][k]; blitSprite(artSprite('cloudsea' + i, wd * 1.3, wd * 0.62, wd * 0.65, wd * 0.56, c => Brush.cloud(c, 0, 0, wd, { lite: '#ffffff', mid: '#e9f1fb', dark: '#b4cbea' }, i + 13)), x, y); } ctx.globalAlpha = 1;
    const g = clamp((G.mst && G.mst.gold) || 0, 0, 1); if (g > 0 && k === 3) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = g * 0.75; const q = ctx.createLinearGradient(0, 100, 0, H); q.addColorStop(0, 'rgba(255,190,110,0)'); q.addColorStop(0.4, '#ffb060'); q.addColorStop(1, '#ffd07a'); ctx.fillStyle = q; ctx.fillRect(0, 100, W, H - 100); ctx.restore(); }
  },
});
