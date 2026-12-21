/* Pip & Bo - Backdrops of World 2, Block Party: a whole town built of toy bricks.
     'blocktown'  2-1: a sunny building site at the edge of town: brick towers, cranes, half-built houses, block trees.
                  G.mst.eve (0..1) turns it to a golden evening.
   BlockKit paints the bricks, towers, cranes, frames and trees for them (and for the levels' own props). */
'use strict';

const BlockKit = {
  cols: ['#ff7a5c', '#ffb84a', '#ffe06a', '#7fd08a', '#5cc2e0', '#7f9cff', '#c58cf0', '#ff9dbb'],
  // one big toy brick with studs on top (x, y = its lower left corner)
  brick(c, x, y, w, h, col, studs = 0, sh = h * 0.16) {
    const d = Brush.dark(col, 0.34), l = Brush.lite(col, 0.4); if (studs) { const sw = w / studs; for (let i = 0; i < studs; i++) { const sx = x + sw * (i + 0.2); c.fillStyle = Brush.dark(col, 0.16); c.fillRect(sx, y - h - sh, sw * 0.6, sh + 1); c.fillStyle = l; c.fillRect(sx, y - h - sh, sw * 0.6, Math.max(1, sh * 0.35)); c.fillStyle = d; c.fillRect(sx + sw * 0.48, y - h - sh, sw * 0.12, sh); } }
    const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, Brush.lite(col, 0.1)); g.addColorStop(0.7, col); g.addColorStop(1, Brush.dark(col, 0.2)); c.fillStyle = g; c.fillRect(x, y - h, w, h); c.fillStyle = l; c.fillRect(x, y - h, w, Math.max(1, h * 0.09)); c.fillStyle = Brush.a(d, 0.7); c.fillRect(x, y - Math.max(1, h * 0.09), w, Math.max(1, h * 0.09)); c.fillRect(x + w - Math.max(1, w * 0.012), y - h, Math.max(1, w * 0.012), h);
  },
  // a tower of bricks with windows; o: { lit: share of lit windows, haze: colour, k: 0..1 how hazy, roof }
  tower(c, x, y, w, h, col, seed = 1, o = {}) {
    const R = Brush.rng(seed + 200), hz = q => (o.haze ? Brush.mix(q, o.haze, o.k || 0) : q), fh = Math.max(14, w * R(0.26, 0.34)), n = Math.max(2, Math.round(h / fh)), alt = hz(Brush.mix(col, R.pick(this.cols), 0.55)), main = hz(col), win = hz('#35406e'), lit = hz('#ffe7a0'), cols = Math.max(2, Math.round(w / (fh * 0.8)));
    for (let i = 0; i < n; i++) {
      const yy = y - i * fh, b = i % 5 === 4 ? alt : main; this.brick(c, x - w / 2, yy, w, fh, b, i === n - 1 ? cols : 0, fh * 0.22);
      if (i % 5 !== 4) for (let k = 0; k < cols; k++) { const ww = w / cols, wx = x - w / 2 + k * ww + ww * 0.22, wy = yy - fh * 0.78; c.fillStyle = Brush.dark(b, 0.3); c.fillRect(wx - 1, wy - 1, ww * 0.56 + 2, fh * 0.56 + 2); c.fillStyle = R() < (o.lit || 0.14) ? lit : win; c.fillRect(wx, wy, ww * 0.56, fh * 0.56); c.fillStyle = 'rgba(255,255,255,0.28)'; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + ww * 0.3, wy); c.lineTo(wx, wy + fh * 0.4); c.fill(); }
      else { c.fillStyle = 'rgba(255,255,255,0.22)'; for (let k = 0; k < cols * 2; k++) c.fillRect(x - w / 2 + (k + 0.25) * w / cols / 2, yy - fh * 0.62, w / cols / 4, fh * 0.24); }
    }
    const ty = y - n * fh - fh * 0.2, roof = o.roof === undefined ? R.int(0, 4) : o.roof, s = w * 0.5; if (roof === 1) { c.fillStyle = hz('#8a5a45'); c.fillRect(x - s * 0.34, ty - s * 0.34, s * 0.08, s * 0.36); c.fillRect(x + s * 0.26, ty - s * 0.34, s * 0.08, s * 0.36); this.brick(c, x - s * 0.44, ty - s * 0.3, s * 0.88, s * 0.62, hz('#d98a5a')); c.fillStyle = hz('#7d4a3e'); c.beginPath(); c.moveTo(x - s * 0.54, ty - s * 0.92); c.lineTo(x, ty - s * 1.36); c.lineTo(x + s * 0.54, ty - s * 0.92); c.fill(); }
    else if (roof === 2) { this.brick(c, x - w * 0.3, ty, w * 0.6, fh, alt, Math.max(2, cols - 1)); c.fillStyle = hz('#5b6488'); c.fillRect(x - 1.4, ty - fh * 3, 2.8, fh * 2); c.fillStyle = hz('#ff5a5a'); circleOn(c, x, ty - fh * 3, 3); c.fill(); }
    else if (roof === 3) { c.fillStyle = alt; c.beginPath(); c.arc(x, ty + 2, w * 0.36, Math.PI, 0); c.fill(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.arc(x - w * 0.1, ty, w * 0.2, Math.PI, 4.4); c.fill(); }
    else if (roof === 4) for (const k of [-0.3, 0, 0.3]) this.tree(c, x + k * w, ty + 3, w * 0.42, hz('#79c46a'), seed + k * 10);
    return ty;
  },
  // a tree made of cubes
  tree(c, x, y, s, col = '#6cbf5c', seed = 1) {
    const R = Brush.rng(seed + 31); this.brick(c, x - s * 0.07, y, s * 0.14, s * 0.4, '#9a6440'); const row = (w, yy, h, n, k) => this.brick(c, x - w / 2 + R(-0.02, 0.02) * s, yy, w, h, k ? Brush.lite(col, k) : col, n, h * 0.18);
    row(s * 0.62, y - s * 0.32, s * 0.24, 0, 0); row(s * 0.74, y - s * 0.54, s * 0.22, 4, 0.06); row(s * 0.5, y - s * 0.76, s * 0.2, 3, 0.14);
  },
  // a lattice from (x0, y0) to (x1, y1)
  truss(c, x0, y0, x1, y1, w, col) {
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(L / (w * 1.15))); c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0)); c.lineCap = 'round'; const seg = (lw, k) => { c.strokeStyle = k; c.lineWidth = lw; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(0, s * w / 2); c.lineTo(L, s * w / 2); } for (let i = 0; i < n; i++) { const a = i / n * L, b = (i + 1) / n * L; c.moveTo(a, -w / 2); c.lineTo(b, w / 2); c.moveTo(b, -w / 2); c.lineTo(a, w / 2); } c.stroke(); };
    seg(w * 0.2, Brush.dark(col, 0.42)); c.translate(0, -w * 0.03); seg(w * 0.11, col); c.restore();
  },
  // a tower crane, s px high, its long arm to the side dir
  crane(c, x, y, s, col, dir = 1) {
    this.truss(c, x, y, x, y - s, s * 0.055, col); const ty = y - s; this.truss(c, x - dir * s * 0.24, ty, x + dir * s * 0.72, ty, s * 0.045, col); c.strokeStyle = Brush.dark(col, 0.3); c.lineWidth = Math.max(1, s * 0.006); c.beginPath(); c.moveTo(x, ty - s * 0.13); c.lineTo(x + dir * s * 0.6, ty); c.moveTo(x, ty - s * 0.13); c.lineTo(x - dir * s * 0.22, ty); c.stroke(); this.truss(c, x, ty, x, ty - s * 0.13, s * 0.035, col);
    this.brick(c, x - dir * s * 0.24 - s * 0.05, ty + s * 0.09, s * 0.1, s * 0.08, '#8b93a8'); this.brick(c, x + (dir > 0 ? s * 0.02 : -s * 0.1), ty + s * 0.08, s * 0.08, s * 0.075, Brush.lite(col, 0.2)); c.fillStyle = '#9fdcf0'; c.fillRect(x + (dir > 0 ? s * 0.05 : -s * 0.09), ty + s * 0.02, s * 0.04, s * 0.035);
  },
  // the bare frame of a building going up, with a few walls in
  frame(c, x, y, w, h, col, seed = 1) {
    const R = Brush.rng(seed + 77), n = Math.round(h / (w * 0.3)), fh = h / n, k = 3; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) if (R() < 0.62 - i / n * 0.6) { this.brick(c, x - w / 2 + j * w / k, y - i * fh, w / k, fh, R.pick([col, Brush.lite(col, 0.2), Brush.mix(col, '#ffe06a', 0.4)])); if (R() < 0.6) { c.fillStyle = '#3c4674'; c.fillRect(x - w / 2 + (j + 0.28) * w / k, y - i * fh - fh * 0.76, w / k * 0.44, fh * 0.5); } }
    c.fillStyle = '#c9803e'; for (let j = 0; j <= k; j++) c.fillRect(x - w / 2 + j * w / k - w * 0.014, y - h, w * 0.028, h); for (let i = 0; i <= n; i++) { c.fillStyle = '#e09a50'; c.fillRect(x - w * 0.53, y - i * fh - w * 0.016, w * 1.06, w * 0.032); }
    for (let j = 0; j <= k; j++) { c.fillStyle = '#b06a30'; c.fillRect(x - w / 2 + j * w / k - w * 0.008, y - h - w * 0.12, w * 0.016, w * 0.12); }
  },
  sand(c, x, y, s, col = '#e6b872') { const g = c.createLinearGradient(x - s, y - s * 0.6, x + s, y); g.addColorStop(0, Brush.lite(col, 0.25)); g.addColorStop(1, Brush.dark(col, 0.28)); c.fillStyle = g; c.beginPath(); c.moveTo(x - s, y); c.quadraticCurveTo(x - s * 0.4, y - s * 0.24, x - s * 0.12, y - s * 0.62); c.quadraticCurveTo(x + s * 0.06, y - s * 0.72, x + s * 0.22, y - s * 0.52); c.quadraticCurveTo(x + s * 0.5, y - s * 0.2, x + s, y); c.fill(); const R = Brush.rng(s | 0); for (let i = 0; i < 40; i++) { const u = R(-0.8, 0.8); c.fillStyle = Brush.a(R() < 0.5 ? '#fff2cc' : '#8a5a34', 0.4); circleOn(c, x + u * s, y - R(0, 0.5) * s * (1 - Math.abs(u)), 1.2); c.fill(); } },
  cone(c, x, y, s) { c.fillStyle = '#c4431e'; rrOn(c, x - s * 0.42, y - s * 0.12, s * 0.84, s * 0.12, s * 0.03); c.fill(); const g = c.createLinearGradient(x - s * 0.3, 0, x + s * 0.3, 0); g.addColorStop(0, '#ff9a4a'); g.addColorStop(1, '#e0561e'); c.fillStyle = g; c.beginPath(); c.moveTo(x - s * 0.28, y - s * 0.11); c.lineTo(x - s * 0.06, y - s); c.lineTo(x + s * 0.06, y - s); c.lineTo(x + s * 0.28, y - s * 0.11); c.fill(); c.fillStyle = '#fff6ea'; for (const [a, b] of [[0.3, 0.46], [0.62, 0.76]]) { const wa = s * (0.28 - a * 0.23), wb = s * (0.28 - b * 0.23); c.beginPath(); c.moveTo(x - wa, y - s * a); c.lineTo(x - wb, y - s * b); c.lineTo(x + wb, y - s * b); c.lineTo(x + wa, y - s * a); c.fill(); } },
};

Backdrop.scene('blocktown', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#3f9ae0'], [0.45, '#8fd2f2'], [0.72, '#d9f0ec'], [1, '#fff0cc']], { sun: [170, 118, 34, '#fff0b0'], seed: 5 }); },
  clouds: { n: 7, y: [60, 250], w: [130, 340], pal: { lite: '#ffffff', mid: '#e6f1fb', dark: '#a9c9e6' }, speed: 6, par: 0.03, seed: 9 },
  layers: [
    { par: 0.06, w: 1.7, blur: 0.8, paint(c, w, h, R, p) {
      for (let i = 0; i < 26; i++) { const x = (i + R(0, 0.8)) / 26 * w, hh = R(70, 210), ww = R(34, 62), col = R.pick(BlockKit.cols); p(x, 60, X => BlockKit.tower(c, X, 446, ww, hh, col, i + 3, { haze: '#b9dcee', k: 0.62 })); }
      for (const u of [0.24, 0.63, 0.9]) p(u * w, 160, X => BlockKit.crane(c, X, 440, 250 + (u * 97 % 1) * 40, '#c9d3d8', u > 0.5 ? -1 : 1)); const g = c.createLinearGradient(0, 300, 0, 460); g.addColorStop(0, 'rgba(222,240,238,0)'); g.addColorStop(1, 'rgba(232,242,232,0.85)'); c.fillStyle = g; c.fillRect(0, 300, w, 240);
    } },
    { par: 0.15, w: 1.9, blur: 0.4, paint(c, w, h, R, p) {
      for (let i = 0; i < 17; i++) { const x = (i + R(0.05, 0.75)) / 17 * w, hh = R(90, 240), ww = R(52, 88), col = R.pick(BlockKit.cols); p(x, 80, X => BlockKit.tower(c, X, 486, ww, hh, col, i + 40, { haze: '#a9d2e6', k: 0.3, lit: 0.18 })); }
      const g = c.createLinearGradient(0, 380, 0, 500); g.addColorStop(0, 'rgba(236,244,226,0)'); g.addColorStop(1, 'rgba(240,244,216,0.7)'); c.fillStyle = g; c.fillRect(0, 380, w, 160);
    } },
    { par: 0.3, w: 2.2, paint(c, w, h, R, p) {
      const f = Brush.ridge(12, w, 474, 14, 3); p(w * 0.12, 230, X => BlockKit.crane(c, X, f(w * 0.12) + 6, 330, '#ffb52e', 1)); p(w * 0.62, 230, X => BlockKit.crane(c, X, f(w * 0.62) + 6, 290, '#ff7a4a', -1));
      p(w * 0.3, 110, X => BlockKit.frame(c, X, f(w * 0.3) + 6, 170, 230, '#ff9d6a', 1)); p(w * 0.78, 110, X => BlockKit.frame(c, X, f(w * 0.78) + 6, 150, 180, '#7fc6ea', 2)); p(w * 0.94, 90, X => BlockKit.tower(c, X, f(w * 0.94) + 6, 112, 210, '#ffcf5a', 71)); p(w * 0.46, 90, X => BlockKit.tower(c, X, f(w * 0.46) + 6, 124, 170, '#8fd39a', 72, { roof: 4 })); p(w * 0.2, 80, X => BlockKit.tower(c, X, f(w * 0.2) + 6, 90, 130, '#ff93a8', 73));
      Brush.hill(c, w, h, f, { top: '#a7cf78', bot: '#6f9c62', rim: '#e9f5b8', tex: 'grass', seed: 7 }); for (let i = 0; i < 22; i++) { const x = (i + R(0, 0.9)) / 22 * w; p(x, 50, X => BlockKit.tree(c, X, f(x) + R(4, 16), R(44, 82), R.pick(['#6cbf5c', '#86cc5e', '#58ab62', '#ffb25e']), i)); }
    } },
    { par: 0.5, w: 2.3, paint(c, w, h, R, p) {
      const f = Brush.ridge(31, w, 508, 10, 3); for (const [u, s] of [[0.08, 86], [0.41, 60], [0.72, 96]]) p(u * w, 110, X => BlockKit.sand(c, X, f(u * w) + 10, s, u > 0.5 ? '#c9a27c' : '#ecc27a'));
      for (let i = 0; i < 12; i++) { const x = (i + R(0.1, 0.9)) / 12 * w; p(x, 80, X => BlockKit.tree(c, X, f(x) + 10, R(96, 150), R.pick(['#58ab50', '#4b9c58', '#7abf4e']), i + 60)); }
      p(w * 0.27, 90, X => { const y = f(w * 0.27) + 8; BlockKit.brick(c, X - 72, y, 144, 66, '#4fb0dc', 8, 7); c.fillStyle = '#2f3b62'; c.fillRect(X - 54, y - 50, 34, 24); c.fillRect(X + 18, y - 50, 34, 24); c.fillStyle = '#ffe9a6'; c.fillRect(X - 51, y - 47, 28, 18); c.fillStyle = '#f4f7fb'; c.fillRect(X - 10, y - 48, 20, 48); }); p(w * 0.57, 80, X => { const y = f(w * 0.57) + 8; for (const [dx, dy, col] of [[-44, 0, '#d9dee8'], [0, 0, '#c6ccda'], [44, 0, '#d9dee8'], [-22, -30, '#c6ccda'], [22, -30, '#d9dee8']]) { c.fillStyle = Brush.dark(col, 0.35); circleOn(c, X + dx, y - 20 + dy, 20); c.fill(); c.fillStyle = col; circleOn(c, X + dx, y - 20 + dy, 18); c.fill(); c.fillStyle = '#4a5270'; circleOn(c, X + dx, y - 20 + dy, 12); c.fill(); } });
      Brush.fence(c, 0, w, f, 34, '#ffb04a', 5); Brush.hill(c, w, h, f, { top: '#d9a866', bot: '#8e6442', rim: '#ffe2a6', tex: 'sand', seed: 4 }); for (let i = 0; i < 9; i++) { const x = R(0, w); p(x, 20, X => BlockKit.cone(c, X, f(x) + 6, 26)); }
    } },
  ],
  liveSky(t) {
    const k = clamp((G.mst && G.mst.eve) || 0, 0, 1); if (!k) return; ctx.globalAlpha = k; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4a55a8'); g.addColorStop(0.4, '#c77ab0'); g.addColorStop(0.68, '#ffab78'); g.addColorStop(1, '#ffe09a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); const s = ctx.createRadialGradient(640, 372, 20, 640, 372, 300); s.addColorStop(0, 'rgba(255,240,180,0.95)'); s.addColorStop(1, 'rgba(255,190,120,0)'); ctx.fillStyle = s; ctx.fillRect(330, 70, 630, 470); ctx.fillStyle = '#fff3c4'; circle(640, 372, 46); ctx.fill(); ctx.globalAlpha = 1;
  },
  live(t, k, at) {
    if (k === 0) BackLife.birds(t, 6, 130, 5, 'rgba(60,80,120,0.5)');
    // loads swinging under the two near cranes
    if (k === 2) for (const [u, s, d, col] of [[0.12, 330, 1, '#5cc2e0'], [0.62, 290, -1, '#ffe06a']]) { const w = W * 2.2, q = at(2, u * w + d * s * (0.5 + 0.14 * Math.sin(t * 0.3 + u * 9)), 480 - s); if (!q.on) continue; const L = (70 + 26 * Math.sin(t * 0.4 + u * 20)) * q.s, a = Math.sin(t * 1.1 + u * 7) * 0.09; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(a); ctx.strokeStyle = '#4a4f6a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, L); ctx.stroke(); BlockKit.brick(ctx, -20 * q.s, L + 18 * q.s, 40 * q.s, 18 * q.s, col, 4, 4 * q.s); ctx.restore(); }
    const e = clamp((G.mst && G.mst.eve) || 0, 0, 1); if (e > 0) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = e * 0.7; const g = ctx.createLinearGradient(0, 120, 0, 380); g.addColorStop(0, '#c0508000'); g.addColorStop(1, '#d06a50'); ctx.fillStyle = g; ctx.fillRect(0, 120, W, H); ctx.restore(); }
  },
  front: [{ par: 1.5, w: 3, blur: 2.6, paint(c, w, h, R, p) { for (const u of [0.12, 0.5, 0.86]) p(u * w, 90, X => BlockKit.cone(c, X, h + 34, 104)); p(0.3 * w, 160, X => { for (let i = 0; i < 5; i++) { c.fillStyle = i & 1 ? '#f4f0e6' : '#e0602e'; c.fillRect(X - 130 + i * 52, h - 40, 52, 22); } c.fillStyle = '#6a5a5a'; c.fillRect(X - 110, h - 18, 10, 30); c.fillRect(X + 100, h - 18, 10, 30); }); } }],
});

/* ---------- 2-2 Sky Tower paints its own sky, because it goes from the street up to the stars: SkyTowerSky.draw(up, o).
   up = how many px the camera has climbed; o: { eve: 0..1 night has come, storm: 0..1 }. Strips are painted once ---------- */
const SkyTowerSky = {
  key: '', p: null,
  stops: [[-200, '#ffe9c0'], [60, '#d5eef0'], [300, '#86cdf4'], [640, '#4f9fe8'], [860, '#8fa8ea'], [980, '#ffbe8a'], [1080, '#f08a92'], [1230, '#9a5fae'], [1420, '#46408c'], [1640, '#20235a'], [1900, '#0e1030'], [2600, '#060718']],
  build() {
    const k = canvas.width + ''; if (this.p && this.key === k) return this.p; this.key = k; const sc = clamp(canvas.width / W, 1, 2), P = this.p = {};
    P.sky = Backdrop.pic(4, 1400, 1, c => { const g = c.createLinearGradient(0, 1400, 0, 0); for (const [u, col] of this.stops) g.addColorStop((u + 200) / 2800, col); c.fillStyle = g; c.fillRect(0, 0, 4, 1400); });
    const city = (w, h, n, seed, wr, hr, haze, kh, lit) => Backdrop.pic(w, h, sc, c => { const R = Brush.rng(seed), L = []; for (let i = 0; i < n; i++) L.push([(i + R(0, 0.7)) / n * w, R(wr[0], wr[1]), R(hr[0], hr[1]), R.pick(BlockKit.cols), i]); L.sort((a, b) => b[2] - a[2]); for (const [x, tw, th, col, i] of L) Brush.wrap(w, x, 90, X => BlockKit.tower(c, X, h, tw, th, lit ? Brush.mix(col, '#1c2050', 0.66) : col, i + seed, { haze: lit ? '#1a1f52' : haze, k: kh, lit: lit ? 0.42 : 0.1 })); const g = c.createLinearGradient(0, h * 0.55, 0, h); g.addColorStop(0, Brush.a(lit ? '#3a3f86' : haze, 0)); g.addColorStop(1, Brush.a(lit ? '#3a3f86' : haze, 0.75)); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, 0, w, h); });
    P.far = [0, 1].map(l => city(1300, 380, 30, 3, [36, 64], [80, 260], '#c9e4f0', 0.55, l)); P.mid = [0, 1].map(l => city(1500, 460, 17, 9, [80, 128], [110, 330], '#d8ecf2', 0.24, l));
    P.sea = [0, 1].map(k2 => Backdrop.pic(1500, 520, Math.min(sc, 1.5), c => { const R = Brush.rng(30 + k2); for (let r = 0; r < 4; r++) for (let i = 0; i < 9 - r; i++) { const x = (i + R(0, 0.8)) / (9 - r) * 1500, cw = R(250, 420) * (0.8 + r * 0.16), y = 150 + r * 92 + R(-24, 24); Brush.wrap(1500, x, 260, X => Brush.cloud(c, X, y, cw, k2 ? { lite: '#fff6ea', mid: '#ffd9cc', dark: '#b58fc0' } : { lite: '#ffffff', mid: '#ffe9e2', dark: '#c0a8d8' }, r * 9 + i + k2 * 40)); } const g = c.createLinearGradient(0, 360, 0, 520); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = g; c.fillRect(0, 360, 1500, 160); }));
    P.puffs = [0, 1, 2].map(i => Backdrop.pic(300, 170, sc, c => Brush.cloud(c, 150, 140, 220 + i * 24, { lite: '#ffffff', mid: '#e8f3fc', dark: '#aecbe8' }, i * 5 + 2)));
    P.moon = Backdrop.pic(220, 220, sc, c => { const R = Brush.rng(5), g = c.createRadialGradient(130, 80, 10, 110, 110, 92); g.addColorStop(0, '#fffdf0'); g.addColorStop(0.7, '#f2e8cc'); g.addColorStop(1, '#c9b8b0'); const h = c.createRadialGradient(110, 110, 80, 110, 110, 110); h.addColorStop(0, 'rgba(255,248,220,0.35)'); h.addColorStop(1, 'rgba(255,248,220,0)'); c.fillStyle = h; c.fillRect(0, 0, 220, 220); c.fillStyle = g; circleOn(c, 110, 110, 86); c.fill(); c.save(); circleOn(c, 110, 110, 86); c.clip(); for (let i = 0; i < 22; i++) { const x = R(30, 190), y = R(30, 190), r = R(4, 17); c.fillStyle = 'rgba(176,156,150,0.45)'; circleOn(c, x, y, r); c.fill(); c.strokeStyle = 'rgba(255,255,248,0.6)'; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, r, 0.8, 3.6); c.stroke(); } c.restore(); });
    P.ring = Backdrop.pic(240, 150, sc, c => { const g = c.createLinearGradient(80, 30, 160, 120); g.addColorStop(0, '#ffd9a0'); g.addColorStop(1, '#d0688a'); const ring = a => { c.strokeStyle = 'rgba(255,226,190,0.85)'; c.lineWidth = 7; c.beginPath(); c.ellipse(120, 75, 92, 22, -0.3, a, a + 3.14); c.stroke(); c.strokeStyle = 'rgba(226,150,170,0.8)'; c.lineWidth = 3; c.beginPath(); c.ellipse(120, 75, 78, 17, -0.3, a, a + 3.14); c.stroke(); }; ring(3.14); c.fillStyle = g; circleOn(c, 120, 75, 46); c.fill(); c.save(); circleOn(c, 120, 75, 46); c.clip(); c.strokeStyle = 'rgba(255,240,210,0.35)'; c.lineWidth = 6; for (const y of [48, 66, 88, 104]) { c.beginPath(); c.moveTo(70, y + 8); c.quadraticCurveTo(120, y + 4, 170, y - 10); c.stroke(); } c.restore(); ring(0); });
    P.aur = Backdrop.pic(8, 200, 1, c => { const g = c.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, 'rgba(120,255,214,0)'); g.addColorStop(0.75, 'rgba(120,255,200,0.55)'); g.addColorStop(1, 'rgba(180,120,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 8, 200); });
    const cols = [['#ff6a78', '#fff'], ['#ffd046', '#ff9d45'], ['#62cf78', '#fff6d0']]; P.ball = cols.map(([a, b]) => Backdrop.pic(70, 100, sc, c => { c.save(); c.beginPath(); c.moveTo(24, 70); c.bezierCurveTo(0, 48, 2, 4, 35, 4); c.bezierCurveTo(68, 4, 70, 48, 46, 70); c.closePath(); c.clip(); for (let i = 0; i < 5; i++) { c.fillStyle = i & 1 ? b : a; c.beginPath(); c.ellipse(35, 38, 34 - i * 7.5, 38, 0, 0, 6.3); c.fill(); } const g = c.createLinearGradient(0, 0, 70, 0); g.addColorStop(0, 'rgba(40,20,80,0.3)'); g.addColorStop(0.6, 'rgba(255,255,255,0.1)'); c.fillStyle = g; c.fillRect(0, 0, 70, 80); c.restore(); c.strokeStyle = '#8a5a34'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(26, 70); c.lineTo(29, 84); c.moveTo(44, 70); c.lineTo(41, 84); c.stroke(); c.fillStyle = '#8a5a34'; rrOn(c, 27, 83, 16, 12, 3); c.fill(); c.fillStyle = '#c98f5a'; rrOn(c, 28, 84, 14, 4, 2); c.fill(); }));
    const R = Brush.rng(77); P.stars = Array.from({ length: 170 }, () => [R(0, W), R(0, H), R(0.5, 1.9), R(0, 6.28), R(0.6, 2.4), R.pick(['#ffffff', '#ffe9c0', '#cfe0ff'])]); return P;
  },
  draw(up, o = {}) {
    const P = this.build(), t = reduceMotion ? 0 : G.clock, cam = G.camX || 0, z = Cam.z || 1, eve = o.eve || 0, u = up + eve * Math.max(0, 1700 - up), I = (cv, w, h, x, y, a = 1) => { if (a <= 0.01 || y > H || y + h < 0) return; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(cv, x, y, w, h); ctx.globalAlpha = 1; };
    ctx.imageSmoothingEnabled = true; { const span = 620, top = u + span - 60, y = (2600 - top) / 2800 * 1400, h = span / 2800 * 1400; ctx.drawImage(P.sky, 0, clamp(y, 0, 1400 - h), 4, h, 0, 0, W, H); }
    const row = (cv, w, h, par, y, a) => { let x = -((cam * par + 900) % w); for (; x < W; x += w) I(cv, w, h, x, y, a); };
    // stars, moon, a far planet and northern lights
    const n = clamp((u - 1000) / 380, 0, 1); if (n > 0) {
      for (const [x, y, r, ph, sp, col] of P.stars) { const a = n * (0.45 + 0.55 * Math.sin(t * sp + ph)); if (a > 0.05) { ctx.globalAlpha = a; ctx.fillStyle = col; circle(x, y, r); ctx.fill(); } } ctx.globalAlpha = 1;
      const k = clamp((u - 1250) / 300, 0, 1); if (k > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let b = 0; b < 2; b++) for (let i = 0; i < 64; i++) { const x = i * 15.6 - 12, s = Math.sin(i * 0.17 + t * 0.35 + b * 2) + Math.sin(i * 0.07 - t * 0.22 + b); ctx.globalAlpha = k * (0.2 + 0.16 * Math.sin(i * 0.4 + t * 1.3 + b * 3)); ctx.drawImage(P.aur, x, 40 + b * 74 + s * 26, 17, 170 + s * 20); } ctx.restore(); }
      I(P.moon, 200, 200, 690, 330 - Math.min(1, n) * 290 + (1 - n) * 200, n); I(P.ring, 170, 106, 96, 120 - clamp((u - 1300) / 400, 0, 1) * 60, k);
      const m = t % 5.2; if (m < 0.7 && k > 0.4 && t) { const sx = 180 + (Math.floor(t / 5.2) * 317) % 560, x = sx + m * 420, y = 40 + m * 190; const g = ctx.createLinearGradient(x, y, x - 90, y - 41); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.strokeStyle = g; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 90, y - 41); ctx.stroke(); }
    }
    // the sun over the street
    if (u < 900) { const y = 120 + up * 0.18, a = 1 - eve; const g = ctx.createRadialGradient(780, y, 20, 780, y, 170); g.addColorStop(0, `rgba(255,248,214,${0.95 * a})`); g.addColorStop(0.2, `rgba(255,240,190,${0.4 * a})`); g.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = g; ctx.fillRect(560, y - 220, 400, 440); }
    if (eve < 0.9) P.puffs.forEach((cv, i) => { for (let q = 0; q < 2; q++) { const x = ((t * (6 + i * 3) + i * 340 + q * 610 - cam * 0.1) % 1260 + 1260) % 1260 - 290; I(cv, 300, 170, x, 40 + i * 74 + q * 30 + up * 0.22 - (q ? 260 : 0), 0.95 * (1 - eve) * (1 - n * 0.72)); } });
    row(P.far[0], 1300, 380, 0.12, H - 380 + up * 0.26, 1 - eve); if (eve > 0) row(P.far[1], 1300, 380, 0.12, H - 380 + up * 0.26, eve);
    P.ball.forEach((cv, i) => { const x = 130 + i * 330 + Math.sin(t * 0.3 + i * 2) * 26, y = 360 - i * 210 + Math.sin(t * 0.7 + i) * 9 + up * 0.55 - 160; I(cv, 70 - i * 6, 100 - i * 8, x, y, 1 - eve); });
    row(P.mid[0], 1500, 460, 0.3, H - 440 + up * 0.52, 1 - eve); if (eve > 0) row(P.mid[1], 1500, 460, 0.3, H - 440 + up * 0.52, eve);
    // the sea of clouds: it comes down past you, then lies below you
    if (up > 380) { const y = Math.min(-430 + (up - 480) * 1.35, 330 + Math.max(0, up - 1043) * 0.22), dim = eve ? 1 - eve * 0.25 : 1; row(P.sea[0], 1500, 520, 0.16, y - 60, dim); row(P.sea[1], 1500, 520, 0.36, y + 30, dim); const low = y + 400; if (up > 700 && low < H) { const k = clamp((up - 700) / 250, 0, 1), g = ctx.createLinearGradient(0, low - 60, 0, low + 40); g.addColorStop(0, 'rgba(236,196,214,0)'); g.addColorStop(1, `rgba(236,196,214,${k})`); ctx.fillStyle = g; ctx.fillRect(0, low - 60, W, H - low + 61); } }
    const s = o.storm || 0; if (s > 0) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(38,40,84,${0.78 * s})`); g.addColorStop(1, `rgba(84,72,128,${0.42 * s})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  },
};
