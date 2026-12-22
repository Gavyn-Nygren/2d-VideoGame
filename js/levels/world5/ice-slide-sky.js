/* Pip & Bo - Level 5-3 Ice Slide: what is far away. Six painted backdrops from the top of the mountain at dawn, through the
   ice caves inside it, down to the fjord under the northern lights, the light of each (ICE_LIGHT), and where one ends and
   the next begins (iceZones). The rules are in ice-slide.js, everything near is in ice-slide-view.js and ice-slide-cast.js. */
'use strict';

/* ---------- painters ---------- */
// a pine with snow on its branches; x, y = its foot, s = its height
function icePine(c, x, y, s, seed = 1, o = {}) {
  const R = Brush.rng(seed * 7 + 3), leaf = o.leaf || '#3f7a78', snow = o.snow || '#f4faff', shade = o.shade || '#a9c4e4', n = Math.max(4, Math.round(s / 16)), lean = R(-0.03, 0.03) * s;
  c.fillStyle = o.trunk || '#4d3b45'; c.fillRect(x - s * 0.03, y - s * 0.16, s * 0.06, s * 0.18);
  for (let i = 0; i < n; i++) {
    const u = i / n, yb = y - s * (0.1 + 0.8 * u), w = s * 0.27 * (1 - u * 0.86), h = s * 0.8 / n * 1.7, X = x + lean * u;
    const tier = (k, dy) => { c.beginPath(); c.moveTo(X, yb - h + dy); const m = 5; for (let j = 0; j <= m; j++) { const q = j / m; c.lineTo(X + w * k * (1 - 2 * q), yb + dy + (j % 2 ? -h * 0.1 : h * 0.12) - Math.sin(q * 3.1416) * -h * 0.1); } c.closePath(); };
    c.fillStyle = Brush.dark(leaf, 0.34); tier(1, 0); c.fill(); c.fillStyle = leaf; tier(0.86, -h * 0.07); c.fill();
    c.fillStyle = shade; c.beginPath(); c.moveTo(X, yb - h); c.quadraticCurveTo(X - w * 0.7, yb - h * 0.42, X - w * 0.94, yb - h * 0.02); c.quadraticCurveTo(X - w * 0.45, yb - h * 0.26, X - w * 0.1, yb - h * 0.12); c.quadraticCurveTo(X + w * 0.4, yb - h * 0.3, X + w * 0.86, yb - h * 0.06); c.quadraticCurveTo(X + w * 0.5, yb - h * 0.52, X, yb - h); c.fill();
    c.fillStyle = snow; c.beginPath(); c.moveTo(X, yb - h); c.quadraticCurveTo(X - w * 0.66, yb - h * 0.5, X - w * 0.88, yb - h * 0.1); c.quadraticCurveTo(X - w * 0.3, yb - h * 0.42, X + w * 0.05, yb - h * 0.32); c.quadraticCurveTo(X + w * 0.36, yb - h * 0.46, X, yb - h); c.fill();
  }
}
// a cluster of crystals growing up from x, y
function iceCrystals(c, x, y, s, col, R, n = 5, up = 1) {
  const q = []; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0; q.push([u, R(0.55, 1) * (1 - Math.abs(u) * 0.4), R(0.12, 0.2)]); } q.sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]));
  for (const [u, h, w] of q) {
    c.save(); c.translate(x + u * s * 0.34, y); c.rotate(u * 0.62 * up + (up < 0 ? 3.1416 : 0)); const W2 = w * s, L = h * s, g = c.createLinearGradient(0, 0, 0, -L); g.addColorStop(0, Brush.dark(col, 0.5)); g.addColorStop(0.55, col); g.addColorStop(1, Brush.lite(col, 0.55)); c.fillStyle = g; c.beginPath(); c.moveTo(-W2 / 2, 4); c.lineTo(-W2 * 0.56, -L * 0.72); c.lineTo(0, -L); c.lineTo(W2 * 0.56, -L * 0.78); c.lineTo(W2 / 2, 4); c.closePath(); c.fill();
    c.fillStyle = Brush.a(Brush.dark(col, 0.45), 0.5); c.beginPath(); c.moveTo(W2 * 0.14, 4); c.lineTo(W2 * 0.12, -L * 0.66); c.lineTo(0, -L); c.lineTo(W2 * 0.56, -L * 0.78); c.lineTo(W2 / 2, 4); c.closePath(); c.fill();
    c.fillStyle = Brush.a('#ffffff', 0.55); c.beginPath(); c.moveTo(-W2 * 0.38, -L * 0.1); c.lineTo(-W2 * 0.42, -L * 0.7); c.lineTo(-W2 * 0.16, -L * 0.82); c.lineTo(-W2 * 0.2, -L * 0.14); c.closePath(); c.fill(); c.strokeStyle = Brush.a('#ffffff', 0.7); c.lineWidth = Math.max(0.7, s * 0.012); c.beginPath(); c.moveTo(-W2 * 0.56, -L * 0.72); c.lineTo(0, -L); c.lineTo(W2 * 0.56, -L * 0.78); c.moveTo(0, -L); c.lineTo(W2 * 0.12, -L * 0.66); c.stroke(); c.restore();
  }
}
// a wall of ice: hundreds of flat faces, lighter towards `glow` spots [x, y, r, colour]
function iceFacets(c, w, y0, y1, cell, P, R, glow = [], wrap = true) {
  const nx = Math.round(w / cell), ny = Math.ceil((y1 - y0) / cell) + 1, cw = w / nx, pts = [], at = (i, j) => { const q = pts[j][((i % nx) + nx) % nx], t = Math.floor(i / nx); return [q[0] + t * w, q[1], q[2]]; };
  for (let j = 0; j <= ny; j++) { pts.push([]); for (let i = 0; i < nx; i++) pts[j].push([(i + R(-0.38, 0.38)) * cw, y0 + (j + R(-0.38, 0.38)) * cell, R()]); }
  const tri = (a, b, d) => {
    const x = (a[0] + b[0] + d[0]) / 3, y = (a[1] + b[1] + d[1]) / 3, v = (y - y0) / (y1 - y0); let k = 0.2 + 0.62 * ((a[2] * 0.5 + b[2] * 0.3 + d[2] * 0.2)) - v * 0.12, col = Brush.mix(P.deep, P.mid, clamp(k * 1.3, 0, 1));
    for (const [gx, gy, r, gc] of glow) { let dx = Math.abs(x - gx); if (wrap) dx = Math.min(dx, w - dx); const q = 1 - Math.hypot(dx, (y - gy) * 0.8) / r; if (q > 0) col = Brush.mix(col, gc, clamp(q * q * 1.1 + q * (k - 0.4) * 0.7, 0, 0.92)); }
    c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 0.8; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.closePath(); c.fill(); c.stroke();
    if (a[2] > 0.82) { c.strokeStyle = Brush.a(P.lite, 0.4); c.lineWidth = 1; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
  };
  for (let j = 0; j < ny; j++) for (let i = -1; i <= nx; i++) { const a = at(i, j), b = at(i + 1, j), d = at(i, j + 1), e = at(i + 1, j + 1); if ((i + j) & 1) { tri(a, b, d); tri(b, e, d); } else { tri(a, b, e); tri(a, e, d); } }
}
// a pillar of ice from the roof to the floor
function icePillar(c, x, y0, y1, w, P, R) {
  const L = [], Q = [], n = 9, a = R(0, 6); for (let i = 0; i <= n; i++) { const u = i / n, k = 0.42 + 0.58 * Math.pow(Math.abs(u * 2 - 1), 2.2), wob = Math.sin(i * 1.7 + a) * w * 0.05; L.push([x - w * k / 2 + wob, y0 + (y1 - y0) * u]); Q.push([x + w * k / 2 + wob * 0.6, y0 + (y1 - y0) * u]); }
  const path = () => { c.beginPath(); c.moveTo(L[0][0], L[0][1]); for (let i = 1; i <= n; i++) c.quadraticCurveTo(L[i - 1][0], (L[i - 1][1] + L[i][1]) / 2, L[i][0], L[i][1]); for (let i = n; i >= 0; i--) c.lineTo(Q[i][0], Q[i][1]); c.closePath(); };
  const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, P.mid); g.addColorStop(0.28, P.lite); g.addColorStop(0.5, P.mid); g.addColorStop(1, P.deep); path(); c.fillStyle = g; c.fill(); c.save(); c.clip();
  for (let i = 0; i < 9; i++) { const u = R(-0.45, 0.45); c.strokeStyle = i % 2 ? Brush.a('#ffffff', R(0.1, 0.35)) : Brush.a(P.deep, R(0.15, 0.4)); c.lineWidth = R(1, w * 0.06); c.beginPath(); for (let k = 0; k <= n; k++) { const q = k / n, m = 0.42 + 0.58 * Math.pow(Math.abs(q * 2 - 1), 2.2); c.lineTo(x + w * m * u + Math.sin(k * 1.7 + a) * w * 0.05, y0 + (y1 - y0) * q); } c.stroke(); }
  c.restore(); c.strokeStyle = Brush.a('#ffffff', 0.6); c.lineWidth = 1.6; c.beginPath(); L.forEach((p, i) => (i ? c.lineTo(p[0] + 1, p[1]) : c.moveTo(p[0] + 1, p[1]))); c.stroke();
}
// a hem of icicles hanging from the line y = f(x)
function iceFringe(c, x0, x1, f, len, P, R) {
  for (let x = x0; x < x1;) { const w = R(5, 13) * (len / 40), l = len * R(0.25, 1) * (R() < 0.2 ? 1.5 : 1), y = f(x); const g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, P.mid); g.addColorStop(0.5, P.lite); g.addColorStop(1, '#ffffff'); c.fillStyle = g; c.beginPath(); c.moveTo(x - w * 0.6, y - 3); c.lineTo(x + w * 0.6, y - 3); c.quadraticCurveTo(x + w * 0.16, y + l * 0.5, x, y + l); c.quadraticCurveTo(x - w * 0.24, y + l * 0.4, x - w * 0.6, y - 3); c.fill(); c.strokeStyle = Brush.a('#ffffff', 0.75); c.lineWidth = Math.max(0.6, w * 0.12); c.beginPath(); c.moveTo(x - w * 0.28, y); c.lineTo(x - w * 0.05, y + l * 0.7); c.stroke(); x += w * R(0.8, 2.6); }
}

/* ---------- 1. the top of the mountain at dawn ---------- */
Backdrop.scene('ice1', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#3c6fbe'], [0.3, '#7fa6dc'], [0.52, '#d9c3dc'], [0.68, '#ffcfa8'], [0.84, '#ffe2b0'], [1, '#fff0cc']], { sun: [716, 268, 30, '#ffc46a'], streaks: 9, seed: 4 }); },
  clouds: { n: 6, y: [80, 240], w: [120, 330], pal: { lite: '#fff4e2', mid: '#ffd9bc', dark: '#b59cc4' }, speed: 4, par: 0.03, seed: 9 },
  layers: [
    { par: 0.04, w: 1.5, blur: 0.8, below: '#b9c6e2', paint(c, w, h) { Brush.range(c, w, h, { base: 392, amp: 190, n: 7, col: '#8d9fca', lite: '#ffcfae', dark: '#6f84b8', haze: '#d5cbe0', snow: '#ffeede', snowTo: 0.62, seed: 14 }); } },
    { par: 0.09, w: 1.6, below: '#9db4da', paint(c, w, h, R, p) { // a sea of mist in the valley, the nearer peaks
      Brush.range(c, w, h, { base: 446, amp: 176, n: 6, col: '#6f8bbd', lite: '#ffc8a2', dark: '#4f6ba2', haze: '#a9b9dd', snow: '#fff6ec', snowTo: 0.7, seed: 27 });
      for (let i = 0; i < 26; i++) { const x = R(0, w), y = R(424, 500), r = R(50, 130); p(x, r, X => { const g = c.createRadialGradient(X, y, 0, X, y, r); g.addColorStop(0, 'rgba(255,240,228,0.5)'); g.addColorStop(1, 'rgba(255,240,228,0)'); c.fillStyle = g; c.save(); c.translate(0, y * 0.72); c.scale(1, 0.28); c.beginPath(); c.arc(X, y, r, 0, 6.3); c.fill(); c.restore(); }); }
    } },
    { par: 0.2, w: 1.8, below: '#8aa6d4', paint(c, w, h, R, p) { // slopes with pines, huts with lit windows
      const f = Brush.ridge(16, w, 418, 36, 3); for (let i = 0; i < 90; i++) { const x = R(0, w); p(x, 24, X => icePine(c, X, f(x) + 7, R(26, 58), i, { leaf: '#5d84a6', snow: '#f3eef2', shade: '#a4b6d8', trunk: '#5a6288' })); }
      Brush.hill(c, w, h, f, { top: '#e8ecf8', bot: '#9db7de', rim: '#fff2e0', tex: 'snow', seed: 4 });
      for (const [u, s] of [[0.2, 40], [0.26, 30], [0.68, 46], [0.93, 32]]) p(u * w, 60, X => { const y = f(u * w) + 5; Brush.house(c, X, y, s, { roof: '#f2f7ff', wall: '#9a6248', trim: '#5c3a34' }, Math.round(u * 40)); c.fillStyle = '#ffd98a'; c.fillRect(X - s * 0.2, y - s * 0.3, s * 0.12, s * 0.12); c.fillRect(X + s * 0.06, y - s * 0.3, s * 0.12, s * 0.12); });
      for (let i = 0; i < 26; i++) { const x = R(0, w); p(x, 40, X => icePine(c, X, f(x) + 18 + (i % 4) * 9, R(50, 84), i + 200, { leaf: '#4a7a92', snow: '#fbf6f6', shade: '#a9bfe0', trunk: '#4d4c6c' })); }
    } },
    { par: 0.44, w: 2, tall: 60, below: '#7f9ccc', paint(c, w, h, R, p) {
      const f = Brush.ridge(46, w, 486, 24, 3); for (let i = 0; i < 26; i++) { const x = (i + R(0.1, 0.9)) / 26 * w; p(x, 60, X => icePine(c, X, f(x) + 12, R(100, 210), i + 60, { leaf: R.pick(['#35667a', '#2f5f70', '#3f7280']), snow: '#ffffff', shade: '#a6bfe4', trunk: '#443a50' })); }
      Brush.hill(c, w, h, f, { top: '#f2f5fd', bot: '#86a4d4', rim: '#fff6e8', tex: 'snow', seed: 8 }); for (let i = 0; i < 9; i++) { const x = R(0, w); p(x, 40, X => { Brush.rock(c, X, f(x) + 14, R(20, 42), { mid: '#8290b4' }, i + 3); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(X, f(x) - 4, 13, 4, 0, 0, 6.3); c.fill(); }); }
    } },
  ],
  live(t, k, at) {
    if (k === 1) { // the cable car over the valley
      const w = W * 1.6; ctx.strokeStyle = 'rgba(60,70,110,0.55)'; ctx.lineWidth = 1; const A = at(0, 330), y = X => A.y + 18 * Math.sin((X - A.x) / 300); ctx.beginPath(); for (let x = -20; x <= W + 20; x += 30) ctx.lineTo(x, y(x)); ctx.stroke();
      for (let i = 0; i < 4; i++) { const x = ((i * w / 4 + t * 16 + A.x) % w + w) % w - 200, yy = y(x); ctx.save(); ctx.translate(x, yy); ctx.strokeStyle = '#4a5078'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 10); ctx.stroke(); ctx.fillStyle = i % 2 ? '#d9564a' : '#f0b13a'; rr(-9, 10, 18, 14, 4); ctx.fill(); ctx.fillStyle = '#ffeab8'; ctx.fillRect(-6.5, 12.5, 5.5, 5.5); ctx.fillRect(1, 12.5, 5.5, 5.5); ctx.fillStyle = 'rgba(30,24,60,0.25)'; ctx.fillRect(-9, 20, 18, 3); ctx.restore(); }
      BackLife.birds(t, 6, 176, 11, 'rgba(60,60,100,0.6)');
    }
    if (k === 2) { const w = W * 1.8, f = Brush.ridge(16, w, 418, 36, 3); for (const [u, s] of [[0.2, 40], [0.68, 46]]) { const q = at(u * w + s * 0.2, f(u * w) - s * 0.72); if (q.on) BackLife.smoke(t, q.x, q.y, 0.8 * q.s); } }
  },
});

/* ---------- 2, 3 and 4: inside the mountain ---------- */
function iceCave(name, P, o) {
  Backdrop.scene(name, {
    sky(c, w, h, R) { iceFacets(c, w, -20, h + 20, 74, P, R, o.glow.map(g => [g[0] * w, g[1], g[2], g[3]]), false); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, Brush.a(P.deep, 0.75)); g.addColorStop(0.3, Brush.a(P.deep, 0)); g.addColorStop(0.75, Brush.a(P.deep, 0.05)); g.addColorStop(1, Brush.a(P.deep, 0.6)); c.fillStyle = g; c.fillRect(0, 0, w, h); },
    layers: [
      { par: 0.1, w: 1.5, blur: 0.7, below: P.deep, paint(c, w, h, R, p) { // galleries going deeper into the ice
        const m = { deep: Brush.mix(P.deep, P.mid, 0.3), mid: Brush.mix(P.mid, P.lite, 0.18), lite: P.lite };
        for (let i = 0; i < 9; i++) { const x = (i + R(0.2, 0.8)) / 9 * w; p(x, 80, X => icePillar(c, X, -10, h + 10, R(46, 110), m, R)); }
        const f = Brush.ridge(12, w, 74, 34, 5), g = Brush.ridge(19, w, 440, 26, 4); c.fillStyle = m.deep; c.beginPath(); c.moveTo(0, -5); for (let x = 0; x <= w; x += 12) c.lineTo(x, f(x)); c.lineTo(w, -5); c.fill(); iceFringe(c, 0, w, f, 46, m, R);
        c.beginPath(); c.moveTo(0, h + 5); for (let x = 0; x <= w; x += 12) c.lineTo(x, g(x)); c.lineTo(w, h + 5); const G2 = c.createLinearGradient(0, 410, 0, h); G2.addColorStop(0, m.lite); G2.addColorStop(0.16, m.mid); G2.addColorStop(1, m.deep); c.fillStyle = G2; c.fill();
        for (let i = 0; i < 16; i++) { const x = R(0, w), s = R(20, 56); p(x, 40, X => iceCrystals(c, X, g(x) + 5, s, R.pick(o.gems), R, 3 + (i % 3))); }
      } },
      { par: 0.26, w: 1.8, below: P.deep, paint(c, w, h, R, p) {
        for (let i = 0; i < 5; i++) { const x = (i + R(0.25, 0.75)) / 5 * w; p(x, 120, X => icePillar(c, X, -10, h + 10, R(80, 170), P, R)); }
        const f = Brush.ridge(32, w, 44, 30, 6), g = Brush.ridge(39, w, 488, 24, 5); c.fillStyle = Brush.dark(P.deep, 0.12); c.beginPath(); c.moveTo(0, -5); for (let x = 0; x <= w; x += 12) c.lineTo(x, f(x)); c.lineTo(w, -5); c.fill(); iceFringe(c, 0, w, f, 78, P, R);
        for (let i = 0; i < 9; i++) { const x = R(0, w), s = R(60, 120); p(x, 80, X => iceCrystals(c, X, g(x) + 12, s, R.pick(o.gems), R, 4 + (i % 3))); }
        c.beginPath(); c.moveTo(0, h + 5); for (let x = 0; x <= w; x += 12) c.lineTo(x, g(x)); c.lineTo(w, h + 5); const G2 = c.createLinearGradient(0, 460, 0, h); G2.addColorStop(0, P.lite); G2.addColorStop(0.12, P.mid); G2.addColorStop(1, P.deep); c.fillStyle = G2; c.fill();
        if (o.more) o.more(c, w, h, R, p, g);
      } },
    ],
    live(t, k, at) {
      if (k === 0 && o.shafts) { ctx.globalCompositeOperation = 'lighter'; const w = W * 1.5; for (const [u, wd, a] of o.shafts) { const q = at(u * w, 0), sw = 0.75 + 0.25 * Math.sin(t * 0.5 + u * 20); const g = ctx.createLinearGradient(0, -20, 0, H * 0.95); g.addColorStop(0, Brush.a(o.shaftCol, a * sw)); g.addColorStop(0.7, Brush.a(o.shaftCol, a * 0.35 * sw)); g.addColorStop(1, Brush.a(o.shaftCol, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(q.x - wd * 0.3, -20); ctx.lineTo(q.x + wd * 0.3, -20); ctx.lineTo(q.x + wd * 1.1 - 120, H); ctx.lineTo(q.x - wd * 0.9 - 120, H); ctx.closePath(); ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; }
      if (k === 1) for (let i = 0; i < 26; i++) { const x = ((i * 137.3 + t * (5 + i % 4) - (G.camX || 0) * 0.3) % (W + 40) + W + 40) % (W + 40) - 20, y = (i * 71.7 + Math.sin(t * 0.4 + i) * 22 + t * 7) % H, a = 0.25 + 0.55 * Math.max(0, Math.sin(t * 1.6 + i * 2.1)); ctx.fillStyle = 'rgba(235,250,255,' + a.toFixed(2) + ')'; circle(x, y, 1 + (i % 3) * 0.5); ctx.fill(); }
      if (o.live) o.live(t, k, at);
    },
  });
}
iceCave('ice2', { deep: '#0f3f78', mid: '#3a8fcf', lite: '#b4ecff' }, { glow: [[0.3, 90, 330, '#d8f8ff'], [0.86, 250, 250, '#8fd8fa']], gems: ['#7fd0f5', '#5bb4ea', '#a8e8ff', '#66c4e6'], shafts: [[0.12, 90, 0.2], [0.34, 130, 0.24], [0.62, 70, 0.18], [0.84, 110, 0.2]], shaftCol: '#dff6ff' });
iceCave('ice3', { deep: '#0c4a5e', mid: '#2f9fae', lite: '#b8f7ea' }, { glow: [[0.62, 190, 360, '#fff2c8'], [0.1, 300, 240, '#7fe8dc']], gems: ['#7fe8d8', '#58c8d0', '#c8fff0', '#ffe09a'], shafts: [[0.4, 150, 0.2], [0.7, 90, 0.16]], shaftCol: '#fff0c4' });
iceCave('ice4', { deep: '#17285e', mid: '#3f63b4', lite: '#bcd8ff' }, { glow: [[0.24, 260, 260, '#5f9fe0'], [0.78, 180, 260, '#6fb0e8']], gems: ['#ff8fa0', '#ffc26a', '#7ff0c8', '#7fd4ff', '#ffe58a', '#ff9f7a'], shaftCol: '#ffffff',
  live(t, k, at) { if (k !== 1) return; for (let i = 0; i < 7; i++) { const q = at(W * 1.8 * (i + 0.4) / 7, 430 + (i * 53) % 60), a = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.9 + i * 1.9)); if (q.on) { ctx.strokeStyle = 'rgba(255,255,255,' + (a * 0.85).toFixed(2) + ')'; ctx.lineWidth = 1.4; const r = 3 + 6 * a; ctx.beginPath(); ctx.moveTo(q.x - r, q.y); ctx.lineTo(q.x + r, q.y); ctx.moveTo(q.x, q.y - r); ctx.lineTo(q.x, q.y + r); ctx.stroke(); } } } });

/* ---------- 5. the yeti's den: ice in firelight, and all it has collected ---------- */
iceCave('ice5', { deep: '#1c2547', mid: '#55699a', lite: '#ffdcae' }, { glow: [[0.3, 430, 330, '#ffb06a'], [0.82, 460, 260, '#f0965a']], gems: ['#8fa8d8', '#ffc890', '#7f96cc'], shaftCol: '#ffd9a0',
  more(c, w, h, R, p, g) { // lines of fish to dry, skis, sledges, a pile of bones, hats, a traffic light it thinks is a pet
    for (const u of [0.12, 0.52]) p(u * w, 190, X => { const y = 216; c.strokeStyle = '#6a4a3a'; c.lineWidth = 5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(X + s * 130, y - 14); c.lineTo(X + s * 138, 500); c.stroke(); } c.strokeStyle = '#d8c4a0'; c.lineWidth = 2; c.beginPath(); c.moveTo(X - 131, y); c.quadraticCurveTo(X, y + 34, X + 131, y); c.stroke();
      for (let i = 0; i < 8; i++) { const q = (i + 0.5) / 8, fx = X - 131 + 262 * q, fy = y + 68 * q * (1 - q) * 1.0 + 2; c.save(); c.translate(fx, fy); c.fillStyle = i % 2 ? '#9fb0cc' : '#c89a86'; c.beginPath(); c.ellipse(0, 20, 6, 16, 0, 0, 6.3); c.fill(); c.beginPath(); c.moveTo(0, 32); c.lineTo(-7, 44); c.lineTo(7, 44); c.fill(); c.fillStyle = 'rgba(255,240,220,0.5)'; c.beginPath(); c.ellipse(-2, 18, 2, 10, 0, 0, 6.3); c.fill(); c.fillStyle = '#1c2547'; circleOn(c, 2, 10, 1.4); c.fill(); c.restore(); } });
    for (const [u, col] of [[0.31, '#e0584a'], [0.335, '#e8b04a'], [0.8, '#5fae9a'], [0.82, '#e0584a']]) p(u * w, 30, X => { const y = g(u * w); c.save(); c.translate(X, y + 8); c.rotate(u < 0.5 ? 0.14 : -0.12); c.fillStyle = Brush.dark(col, 0.2); rrOn(c, -4, -128, 8, 132, 4); c.fill(); c.fillStyle = col; rrOn(c, -4, -128, 5, 132, 3); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(-4, -70, 8, 9); c.restore(); });
    for (const u of [0.42, 0.7, 0.94]) p(u * w, 70, X => { const y = g(u * w) + 6; for (let i = 0; i < 9; i++) { c.save(); c.translate(X + R(-40, 40), y - R(0, 18)); c.rotate(R(-1.2, 1.2)); c.fillStyle = i % 2 ? '#e8dcc8' : '#cdbba4'; rrOn(c, -13, -2.4, 26, 4.8, 2); c.fill(); for (const s of [-1, 1]) { circleOn(c, s * 13, -2.2, 3.6); c.fill(); circleOn(c, s * 13, 2.2, 3.6); c.fill(); } c.restore(); } });
  },
  live(t, k, at) { if (k !== 1) return; for (const u of [0.24, 0.62, 0.9]) { const q = at(u * W * 1.8, 470); if (!q.on) continue; const f = 0.85 + 0.15 * Math.sin(t * 11 + u * 30) * Math.sin(t * 7.3); ctx.fillStyle = '#4a3040'; ctx.beginPath(); ctx.ellipse(q.x, q.y + 6, 26, 7, 0, 0, 6.3); ctx.fill(); for (const [col, w, h, d] of [['#e8502a', 15, 46, 0], ['#ff9a3a', 11, 34, 1.6], ['#ffe28a', 6, 20, 3]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(q.x - w, q.y + 4); ctx.quadraticCurveTo(q.x - w * 1.1, q.y - h * 0.4, q.x + Math.sin(t * 9 + d) * 5, q.y - h * f); ctx.quadraticCurveTo(q.x + w * 1.1, q.y - h * 0.35, q.x + w, q.y + 4); ctx.fill(); } } } });

/* ---------- 6. the fjord under the northern lights ---------- */
Backdrop.scene('ice6', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#08163c'], [0.35, '#15356c'], [0.62, '#2f6a94'], [0.82, '#6fa8b4'], [1, '#a8cfc8']], { stars: 260, moon: [150, 92, 26, '#eef4ff'], streaks: 3, seed: 8 }); },
  liveSky(t) { // the northern lights: three curtains of thin rays
    ctx.globalCompositeOperation = 'lighter';
    [['#4dffb4', 176, 190, 0.34, 0], ['#6fe4ff', 128, 150, 0.2, 2.1], ['#b8ff8a', 222, 120, 0.2, 4.4]].forEach(([col, y0, len, a, ph], j) => { for (let x = -10; x < W + 10; x += 9) { const u = x / W, y = y0 + 34 * Math.sin(u * 5 + t * 0.22 + ph) + 16 * Math.sin(u * 13 - t * 0.31 + ph), k = Math.max(0, 0.55 + 0.45 * Math.sin(u * 21 + t * 0.7 + ph * 3) * Math.sin(u * 8 - t * 0.4)), l = len * (0.7 + 0.5 * k); const g = ctx.createLinearGradient(0, y - l, 0, y + 40); g.addColorStop(0, Brush.a(col, 0)); g.addColorStop(0.6, Brush.a(col, a * (0.25 + 0.75 * k))); g.addColorStop(0.8, Brush.a(col, a * 1.5 * (0.25 + 0.75 * k))); g.addColorStop(1, Brush.a(col, 0)); ctx.fillStyle = g; ctx.fillRect(x, y - l, 9.5, l + 40); } });
    ctx.globalCompositeOperation = 'source-over';
  },
  layers: [
    { par: 0.05, w: 1.5, blur: 0.7, below: '#2f5a80', paint(c, w, h) { Brush.range(c, w, h, { base: 392, amp: 172, n: 7, col: '#3f5f96', lite: '#a8dcd8', dark: '#2a4478', haze: '#5f94ac', snow: '#d5ecf4', snowTo: 0.66, seed: 33 }); } },
    { par: 0.12, w: 1.6, below: '#1f4468', paint(c, w, h, R, p) { // the fjord with a village on its shore
      Brush.range(c, w, h, { base: 432, amp: 122, n: 6, col: '#2c4a80', lite: '#8fd0d0', dark: '#1d3262', haze: '#3f6f90', snow: '#b9d8ea', snowTo: 0.56, seed: 41, fill: false }); const g = c.createLinearGradient(0, 424, 0, h); g.addColorStop(0, '#5fa8b4'); g.addColorStop(0.25, '#2f6a90'); g.addColorStop(1, '#163a64'); c.fillStyle = g; c.fillRect(0, 424, w, h); for (let i = 0; i < 190; i++) { const u = R(), y = 427 + 110 * u * u; c.fillStyle = Brush.a(i % 3 ? '#a8ffe0' : '#dff4ff', R(0.08, 0.34)); c.fillRect(R(0, w), y, 8 + 36 * u, 0.8 + 1.4 * u); }
      for (const u of [0.18, 0.66]) for (let i = 0; i < 9; i++) { const x = u * w + (i - 4) * 21 + R(-5, 5); p(x, 16, X => { const s = R(13, 21); Brush.house(c, X, 428, s, { roof: '#dfeaf6', wall: R.pick(['#a8483c', '#c08a3c', '#4a7a8a', '#d8d0c4']), trim: '#2a2c48' }, i + 3); if (i % 3 !== 1) { c.fillStyle = '#ffd98a'; c.fillRect(X - s * 0.16, 428 - s * 0.32, s * 0.16, s * 0.16); c.fillStyle = 'rgba(255,217,138,0.4)'; c.fillRect(X - s * 0.14, 431, s * 0.1, 10); } }); }
    } },
    { par: 0.3, w: 1.9, below: '#35588a', paint(c, w, h, R, p) { const f = Brush.ridge(52, w, 470, 26, 3); for (let i = 0; i < 46; i++) { const x = R(0, w); p(x, 50, X => icePine(c, X, f(x) + 10, R(54, 130), i + 20, { leaf: R.pick(['#1f4458', '#24506a', '#1b3d52']), snow: '#cfe6f2', shade: '#7fa4c8', trunk: '#1f2440' })); } Brush.hill(c, w, h, f, { top: '#bcd4ec', bot: '#42679c', rim: '#dff8f4', tex: 'snow', seed: 6 }); } },
  ],
  live(t, k, at) { if (k === 1) for (let i = 0; i < 2; i++) { const w = W * 1.6, q = at((0.42 + i * 0.4) * w + Math.sin(t * 0.05 + i) * 60, 452 + i * 12); if (!q.on) continue; ctx.save(); ctx.translate(q.x, q.y + Math.sin(t + i) * 1.2); ctx.scale(q.s, q.s); ctx.fillStyle = '#7a3a34'; ctx.beginPath(); ctx.moveTo(-17, -5); ctx.lineTo(18, -5); ctx.lineTo(12, 3); ctx.lineTo(-13, 3); ctx.fill(); ctx.fillStyle = '#e8e2d4'; ctx.fillRect(-9, -13, 12, 8); ctx.fillStyle = '#ffd98a'; ctx.fillRect(-7, -11, 3, 3); ctx.fillRect(-2, -11, 3, 3); ctx.strokeStyle = '#3a3454'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(8, -5); ctx.lineTo(8, -24); ctx.stroke(); ctx.fillStyle = 'rgba(255,217,138,0.35)'; ctx.fillRect(-7, 5, 10, 7); ctx.restore(); } },
});

/* ---------- the light, and where each place begins ---------- */
const ICE_LIGHT = [
  { day: 1, dayCol: '#fff0e4', sunCol: '#ffd29a', sun: [716, 268], rays: 0.16, soft: 0.3, haze: 0.05, hazeCol: '#ffd9c0', mist: 0, shadow: 0.34, rim: 0.4, bevel: 0.22, deep: 0.1, bloom: 0.2, sat: 1.12, contrast: 1.04, vignette: 0.14, shadowTint: '#2c3f86', lightTint: '#ffeed4' },
  { day: 0.98, dayCol: '#e2f4ff', sunCol: '#e4f8ff', sun: [330, -30], rays: 0.14, soft: 0.3, haze: 0.04, hazeCol: '#8fd8fa', mist: 0.03, shadow: 0.36, rim: 0.4, bevel: 0.22, deep: 0.1, bloom: 0.2, sat: 1.12, contrast: 1.05, vignette: 0.2, shadowTint: '#103a78', lightTint: '#e8fbff' },
  { day: 0.98, dayCol: '#e8fff8', sunCol: '#fff0c4', sun: [600, 60], rays: 0.14, soft: 0.3, haze: 0.04, hazeCol: '#a8f0e4', mist: 0.04, shadow: 0.36, rim: 0.4, bevel: 0.22, deep: 0.1, bloom: 0.2, sat: 1.12, contrast: 1.05, vignette: 0.2, shadowTint: '#0c4458', lightTint: '#fff6dc' },
  { day: 0.92, dayCol: '#d8e4ff', sunCol: '#dff0ff', sun: [480, 20], rays: 0.04, soft: 0.3, haze: 0.04, hazeCol: '#5f86d0', mist: 0.02, shadow: 0.38, rim: 0.42, bevel: 0.22, deep: 0.1, bloom: 0.24, sat: 1.14, contrast: 1.06, vignette: 0.24, shadowTint: '#141f58', lightTint: '#e8f4ff' },
  { day: 0.86, dayCol: '#ffe6d0', sunCol: '#ffc890', sun: [420, 420], rays: 0, soft: 0.3, haze: 0.04, hazeCol: '#c08060', mist: 0.02, shadow: 0.4, rim: 0.42, bevel: 0.22, deep: 0.12, bloom: 0.24, sat: 1.1, contrast: 1.06, vignette: 0.26, shadowTint: '#1c1f50', lightTint: '#ffe4c0' },
  { day: 0.94, dayCol: '#d0e8ff', sunCol: '#dff4ff', sun: [150, 92], rays: 0.03, soft: 0.3, haze: 0.04, hazeCol: '#4f90a8', mist: 0.03, shadow: 0.36, rim: 0.46, bevel: 0.22, deep: 0.1, bloom: 0.22, sat: 1.12, contrast: 1.05, vignette: 0.2, shadowTint: '#0c2454', lightTint: '#e0fff4' },
];
// [x where it begins, scene, light, the height range of the camera there]
const iceZones = () => iceZones.list || (iceZones.list = (() => { const X = k => ICE_ROOMS[k].x * T, R = ICE_RIDES; return [[-1e9, 'ice1', 0], [R[0].mouth, 'ice2', 1], [X(2), 'ice3', 2], [X(2) + ICE_ROOMS[2].w * T, 'ice4', 3], [R[2].x1 - 4 * T, 'ice5', 4], [R[3].mouth, 'ice6', 5]]; })());
function iceMixLook(a, b, k) { if (k <= 0) return a; const o = {}; for (const f in a) o[f] = typeof a[f] === 'number' ? a[f] + (b[f] - a[f]) * k : Array.isArray(a[f]) ? a[f].map((v, i) => v + (b[f][i] - v) * k) : Brush.mix(a[f], b[f], k); return o; }
function iceBackdrop() {
  const V = Cam.view(), Z = iceZones(), sx = x => (x - V.x) * W / V.w, mid = V.x + V.w / 2, mapH = Cam.mapH, up = clamp((G.level.rows * T - V.y - V.h) * 0.02, 0, 150); let i = Z.findIndex((z, n) => n === Z.length - 1 || Z[n + 1][0] > mid);
  Cam.mapH = () => Cam.y + H / Cam.z + up; // (the map is a whole mountain high: the scenery would sink out of the picture)
  try { for (let n = 0; n < Z.length; n++) { const a = sx(Z[n][0]), b = n + 1 < Z.length ? sx(Z[n + 1][0]) : 1e9; if (b <= 0 || a >= W) continue; ctx.save(); ctx.beginPath(); ctx.rect(Math.max(0, a), 0, Math.min(W, b) - Math.max(0, a), H); ctx.clip(); Backdrop.draw(Z[n][1]); ctx.restore(); } } finally { Cam.mapH = mapH; }
  const nx = Z[i + 1], k = nx ? clamp((mid - nx[0]) / 500 + 0.5, 0, 1) : 0, pv = Z[i], q = i > 0 ? clamp(0.5 - (mid - pv[0]) / 500, 0, 1) : 0; Lumen.look(nx && k > 0 ? iceMixLook(ICE_LIGHT[pv[2]], ICE_LIGHT[nx[2]], k) : q > 0 ? iceMixLook(ICE_LIGHT[pv[2]], ICE_LIGHT[Z[i - 1][2]], q) : ICE_LIGHT[pv[2]]); return true;
}
