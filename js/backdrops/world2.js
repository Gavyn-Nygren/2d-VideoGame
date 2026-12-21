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
