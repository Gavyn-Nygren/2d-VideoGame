/* Pip & Bo - 33-3 Blizzard Whiteout: its paintings (js/levels/world33/blizzard-whiteout.js is the level).
     BLIZ.scene           'w33peaks' (a storm-blue dusk over a sea of peaks) and 'w33night' (the same place once the storm has
                          gone: stars, moon, northern lights)
     BLIZ.fog(k, lights)  the whiteout itself: a sheet of fog over the picture with a hole round every light
     BLIZ.flakes(k, ...)  snow in three depths, blown sideways
     BLIZ.art             the still pictures: camp, snowcat, ice, narwhal, yeti, sled, station ... */
'use strict';

Object.assign(BLIZ, {
  // ---------- the storm
  _fog: null, _noise: null,
  noise() {
    if (this._noise) return this._noise;
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 200; const c = cv.getContext('2d'), R = Brush.rng(5);
    for (let i = 0; i < 150; i++) { const x = R(0, 512), y = R(0, 200), rx = R(50, 150), ry = R(6, 26), a = R(0.05, 0.22), lite = R() < 0.6; for (const X of [x - 512, x, x + 512]) { c.save(); c.translate(X, y); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, lite ? `rgba(236,244,255,${a})` : `rgba(74,98,142,${a})`); g.addColorStop(1, lite ? 'rgba(236,244,255,0)' : 'rgba(74,98,142,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 6.3); c.fill(); c.restore(); } }
    return (this._noise = cv);
  },
  // k 0..1 how thick; lights: [x, y, r, strength] in the level's coordinates; col the fog's colour. Drawn over the whole picture
  fog(k, lights, wind = 1, top = '#8ea4c8', low = '#c3cfe2') {
    if (k < 0.02) return;
    const w = 320, h = 180, F = this._fog || (this._fog = Object.assign(document.createElement('canvas'), { width: w, height: h })), c = F.getContext('2d'), t = reduceMotion ? 0 : G.clock, q = w / W;
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, w, h);
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, rgbaOf(top, k)); g.addColorStop(1, rgbaOf(low, k)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const N = this.noise(); c.globalCompositeOperation = 'source-atop';
    for (const [sp, s, a, y] of [[34, 0.9, 0.9, -8], [95, 1.35, 0.75, -40]]) { c.globalAlpha = a; const W2 = 512 * s, x = -((((t * sp * wind + (Cam.on ? Cam.x : 0) * 0.35 * s * q) % W2) + W2) % W2); for (let X = x; X < w; X += W2) c.drawImage(N, X, y, W2, 200 * s); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'destination-out';
    for (const [x, y, r, s = 1] of lights) {
      const X = Cam.sx(x) * q, Y = Cam.sy(y) * q, R = r * (Cam.on ? Cam.z : 1) * q; if (X < -R || X > w + R || Y < -R || Y > h + R) continue;
      const e = c.createRadialGradient(X, Y, 0, X, Y, R); e.addColorStop(0, `rgba(0,0,0,${s})`); e.addColorStop(0.42, `rgba(0,0,0,${s * 0.8})`); e.addColorStop(0.75, `rgba(0,0,0,${s * 0.3})`); e.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = e; c.fillRect(X - R, Y - R, R * 2, R * 2);
    }
    c.globalCompositeOperation = 'source-over';
    ctx.save(); const s = canvas.width / W; ctx.setTransform(s, 0, 0, s, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(F, 0, 0, W, H); ctx.restore();
  },
  // snow in the air. depth 0 far (behind the level), 1 the level's own, 2 close to the lens
  flakes(depth, k, wind = 1, vx = 0) {
    if (k <= 0) return; const t = reduceMotion ? G.clock * 0.25 : G.clock, z = Cam.on ? Cam.z : 1, camx = Cam.on ? Cam.x : 0, camy = Cam.on ? Cam.y : 0;
    const [n, par, sp, fall, len, lw, col] = [[260, 0.25, 170, 70, 5, 1.4, 'rgba(226,237,255,0.6)'], [190, 1, 330, 130, 9, 2.1, 'rgba(250,253,255,0.85)'], [34, 1.7, 620, 210, 26, 5.5, 'rgba(255,255,255,0.5)']][depth];
    ctx.save(); const s = canvas.width / W; ctx.setTransform(s, 0, 0, s, 0, 0); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath();
    const m = Math.round(n * k), ww = W + 80, hh = H + 60, v = sp * wind + vx * par * 0.4, sl = clamp(Math.hypot(v, fall) / 330, 0.35, 3) * len, a = Math.atan2(fall, -v), dx = Math.cos(a) * sl, dy = Math.sin(a) * sl;
    for (let i = 0; i < m; i++) {
      const h = hash(i, depth * 91 + 7), u = 0.7 + (h % 97) / 160, sway = Math.sin(t * 1.7 + (h % 63)) * 12;
      const x = ((((h % 4096) / 4096 * ww - t * v * u - camx * par * z) % ww) + ww) % ww - 40, y = ((((h >>> 12) % 4096 / 4096 * hh + t * fall * u - camy * par * z + sway) % hh) + hh) % hh - 30;
      ctx.moveTo(x, y); ctx.lineTo(x + dx * u, y + dy * u);
    }
    ctx.stroke(); ctx.restore();
  },
});

/* ---------- the scenes (js/backdrop.js loads after the levels, so they are made on the first look) ---------- */
BLIZ.scenes = () => {
  BLIZ.scenes = () => {};
  // pine woods along a ridge
  const pines = (c, w, R, p, f, n, lo, hi, pal, seed) => { for (let i = 0; i < n; i++) { const x = R(0, w); p(x, hi * 0.6, X => Brush.tree(c, X, f(x) + 8, R(lo, hi), pal, i + seed, 'pine')); } };
  const layers = night => {
    const K = night ? { a: '#4b63a8', al: '#8ea6e0', ad: '#33457f', ah: '#2c3d74', s: '#c4d4f6', b: '#3b5292', bl: '#7f9ad6', bd: '#28396e', bh: '#22316a', s2: '#aebfe8', h1: '#3a4f8e', h2: '#22315f', r1: '#8fa8e0', p1: '#2b4274', h3: '#2f437e', h4: '#182449', r2: '#7f98d2', p2: '#1c2d5a' }
      : { a: '#6d86b4', al: '#a9bfe0', ad: '#51699a', ah: '#8ea3c4', s: '#dfe8f6', b: '#51699b', bl: '#8fa9d2', bd: '#3a4f80', bh: '#6d84ae', s2: '#cbd8ee', h1: '#8ea4c8', h2: '#5a7099', r1: '#dbe6f6', p1: '#445c86', h3: '#6e86b0', h4: '#36486f', r2: '#c5d4ec', p2: '#2d4168' };
    return [
      { par: 0.04, w: 1.5, blur: 0.9, paint(c, w, h) { Brush.range(c, w, h, { base: 392, amp: 230, n: 6, col: K.a, lite: K.al, dark: K.ad, haze: K.ah, snow: K.s, snowTo: 0.62, seed: 12 }); } },
      { par: 0.09, w: 1.7, blur: 0.5, paint(c, w, h) { Brush.range(c, w, h, { base: 440, amp: 190, n: 7, col: K.b, lite: K.bl, dark: K.bd, haze: K.bh, snow: K.s2, snowTo: 0.5, seed: 23 }); } },
      { par: 0.18, w: 1.8, paint(c, w, h, R, p) {
        const f = Brush.ridge(31, w, 438, 34, 3); pines(c, w, R, p, f, 80, 34, 74, { leaf: K.p1, trunk: '#33415f', snow: '#f4f9ff' }, 5); Brush.hill(c, w, h, f, { top: K.h1, bot: K.h2, rim: K.r1, tex: 'snow', seed: 6 });
        // far-off huts with a light on
        for (const u of [0.22, 0.71]) p(u * w, 40, X => { Brush.house(c, X, f(u * w) + 5, 34, { wall: '#6b5a5e', roof: '#dfe8f6' }, 3); c.fillStyle = '#ffce7a'; c.fillRect(X - 5, f(u * w) - 8, 5, 6); });
      } },
      { par: 0.36, w: 2, paint(c, w, h, R, p) {
        const f = Brush.ridge(47, w, 480, 34, 3); pines(c, w, R, p, f, 30, 90, 176, { leaf: K.p2, trunk: '#2a3350', snow: '#f4f9ff' }, 60); Brush.hill(c, w, h, f, { top: K.h3, bot: K.h4, rim: K.r2, tex: 'snow', seed: 8 });
        for (let i = 0; i < 8; i++) { const x = R(0, w); p(x, 50, X => Brush.rock(c, X, f(x) + 12, R(26, 50), { mid: K.bd, snow: '#f4f9ff' }, i + 4)); }
      } },
    ];
  };
  Backdrop.scene('w33peaks', {
    sky(c, w, h) { Brush.sky(c, w, h, [[0, '#1b2750'], [0.3, '#3a5486'], [0.56, '#7f97bd'], [0.74, '#c9c6d2'], [0.86, '#f0cfc0'], [1, '#e8b9ae']], { sun: [716, 372, 20, '#ffcfa0'], seed: 6, streaks: 14 }); },
    clouds: { n: 6, y: [60, 210], w: [200, 430], pal: { lite: '#b9c7de', mid: '#8ea2c4', dark: '#5f7499' }, speed: 26, par: 0.05, seed: 8 },
    layers: layers(false),
  });
  Backdrop.scene('w33night', {
    sky(c, w, h) { Brush.sky(c, w, h, [[0, '#070d2a'], [0.4, '#132250'], [0.7, '#27407c'], [1, '#4a6cae']], { stars: 420, moon: [742, 96, 30, '#f4f1ff'], seed: 9, streaks: 0 }); },
    liveSky(t) {
      // northern lights: three curtains of thin rays that sway
      ctx.globalCompositeOperation = 'lighter';
      for (const [y0, col, col2, sp, ph, a] of [[150, '110,255,190', '90,160,255', 0.22, 0, 0.17], [104, '120,240,255', '190,120,255', 0.16, 2, 0.13], [196, '150,255,150', '80,220,200', 0.28, 4, 0.12]]) {
        for (let i = 0; i < 74; i++) { const u = i / 73, x = u * (W + 60) - 30, w = Math.sin(u * 5.1 + t * sp + ph) * 34 + Math.sin(u * 11.7 - t * sp * 1.7 + ph) * 13, h = 74 + 46 * Math.sin(u * 23 + t * 0.9 + ph) + 40 * Math.sin(u * 7 + t * 0.35), y = y0 + w, k = a * (0.55 + 0.45 * Math.sin(u * 16 - t * 0.7 + ph)); if (k < 0.015) continue; const g = ctx.createLinearGradient(0, y - h, 0, y + 22); g.addColorStop(0, `rgba(${col2},0)`); g.addColorStop(0.62, `rgba(${col2},${k * 0.7})`); g.addColorStop(0.93, `rgba(${col},${k * 1.5})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(x, y - h, 14.6, h + 22); }
      }
      ctx.globalCompositeOperation = 'source-over';
    },
    layers: layers(true),
  });
};

/* ---------- things drawn live ---------- */
// a flame, its foot at x, y; k its size
BLIZ.flame = (c, x, y, k = 1, t = G.clock) => {
  const f = reduceMotion ? 0 : Math.sin(t * 17 + x) * 1.6 + Math.sin(t * 29 + x * 2) * 1.1;
  for (const [col, w, h] of [['#e8552f', 9, 27], ['#ffa23f', 6.6, 20], ['#fff0b0', 3.8, 12]]) { c.fillStyle = col; c.beginPath(); c.moveTo(x - w * k, y); c.quadraticCurveTo(x - w * 1.1 * k, y - h * 0.5 * k, x + f * k, y - (h + f) * k); c.quadraticCurveTo(x + w * 1.1 * k, y - h * 0.5 * k, x + w * k, y); c.quadraticCurveTo(x, y + 3 * k, x - w * k, y); c.fill(); }
};
// Bo's ice pick, held at x, y (the lower end of its handle), pointing up when rot is 0
BLIZ.pick = (c, x, y, rot, k = 1) => {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); c.lineCap = 'round'; c.strokeStyle = '#3a2430'; c.lineWidth = 5.6; c.beginPath(); c.moveTo(0, 6); c.lineTo(0, -25); c.stroke(); c.strokeStyle = '#c98b4e'; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#58a88a'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(0, 5); c.lineTo(0, -3); c.stroke();
  c.fillStyle = '#28324e'; c.beginPath(); c.moveTo(-13, -22); c.quadraticCurveTo(0, -34, 20, -17); c.quadraticCurveTo(4, -24, -10, -17); c.closePath(); c.fill(); c.fillStyle = '#d6e2f2'; c.beginPath(); c.moveTo(-11, -22.4); c.quadraticCurveTo(0, -31.6, 17, -18.6); c.quadraticCurveTo(3, -26, -9, -19); c.closePath(); c.fill(); c.restore();
};
LOST.push(() => { BLIZ._noise = null; });
