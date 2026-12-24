/* Pip & Bo - 33-3 Blizzard Whiteout: its paintings (js/levels/world33/blizzard-whiteout.js is the level).
     BLIZ.scene           'w33peaks' (a storm-blue dusk over a sea of peaks) and 'w33night' (the same place once the storm has
                          gone: stars, moon, northern lights)
     BLIZ.fog(k, lights)  the whiteout itself: a sheet of fog over the picture with a hole round every light
     BLIZ.flakes(k, ...)  snow in three depths, blown sideways
     BLIZ.art             the still pictures: camp, snowcat, ice, narwhal, yeti, sled, station ... */
'use strict';

const BLIZ = {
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
  // one billow of an avalanche: a lump of snow cloud, lit from the upper right (i picks one of four)
  billow(i) {
    return artSprite('bzbil' + i, 220, 220, 110, 110, c => {
      const R = Brush.rng(60 + i), B = [[0, 0, 74]]; for (let k = 0; k < 13; k++) { const a = k / 13 * 6.283 + R(-0.2, 0.2), q = R(46, 66); B.push([Math.cos(a) * q, Math.sin(a) * q, R(24, 42)]); }
      const all = (dx, dy, k, col) => { c.fillStyle = col; c.beginPath(); for (const [x, y, r] of B) { c.moveTo(x + dx + r * k, y + dy); c.arc(x + dx, y + dy, r * k, 0, 6.3); } c.fill(); };
      all(0, 0, 1, '#8ba9da'); all(3, -4, 0.95, '#b4caec'); for (const [x, y, r] of B) { const g = c.createRadialGradient(x + r * 0.35, y - r * 0.42, r * 0.1, x + r * 0.1, y - r * 0.12, r * 1.04); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#f6faff'); g.addColorStop(0.85, '#d3e2f6'); g.addColorStop(1, 'rgba(180,202,236,0)'); c.fillStyle = g; c.beginPath(); c.arc(x + 2, y - 3, r * 0.95, 0, 6.3); c.fill(); }
      const g = c.createLinearGradient(-60, 80, 50, -70); g.addColorStop(0, 'rgba(84,118,184,0.42)'); g.addColorStop(0.5, 'rgba(84,118,184,0)'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(-110, -110, 220, 220);
    });
  },
  // a boiling wall of snow: its front at x, its foot following foot(x), h high. The crest hangs over and keeps rolling down
  // the front. over: things drawn on the crest, between the back and the front billows
  avalanche(x, foot, h, t, over) {
    const V = Cam.view(); if (x < V.x - 160) return; const put = (i, X, Y, s, a = 0) => { ctx.save(); ctx.translate(X, Y); ctx.rotate(Math.sin(a) * 0.35); ctx.scale(s, s); blitSprite(this.billow(i & 3), 0, 0); ctx.restore(); }, L = V.x - 90;
    // the mass behind: everything to the left is snow
    const top = X => foot(X) - h * (0.9 + 0.07 * Math.sin(X * 0.013 + t * 3)) - clamp((x - 160 - X) * 0.12, 0, 60), g = ctx.createLinearGradient(0, foot(x) - h, 0, foot(x) + 120); g.addColorStop(0, '#eef4fd'); g.addColorStop(0.45, '#c3d5f0'); g.addColorStop(1, '#8ba9da'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(L, foot(L) + 14); for (let X = L; X < x - 90; X += 40) ctx.lineTo(X, top(X)); ctx.quadraticCurveTo(x - 10, foot(x) - h * 0.8, x - 34, foot(x - 34) + 14); for (let X = x - 60; X > L; X -= 40) ctx.lineTo(X, foot(X) + 14); ctx.closePath(); ctx.fill();
    // rows of billows: the top row rides along, the lower ones churn
    for (let X = Math.floor(L / 74) * 74 + ((t * 90) % 74), k = 0; X < x - 100; X += 74, k++) { const n = Math.floor((X - t * 90) / 74); put(n, X, top(X) + 34 + Math.sin(t * 5 + n * 2) * 8, 0.8 + (hash(n, 3) % 30) / 100, t * 2 + n); }
    for (let r = 0; r < 2; r++) for (let X = Math.floor(L / 88) * 88 + ((t * (60 - r * 25)) % 88); X < x - 70 - r * 10; X += 88) { const n = Math.floor((X - t * (60 - r * 25)) / 88) + r * 7; put(n, X, foot(X) - h * (0.5 - r * 0.3) + Math.sin(t * 4 + n) * 9, 0.86 + (hash(n, 5) % 24) / 100, t * 1.6 + n); }
    if (over) over();
    // the front: the crest leans out and tumbles down, over and over
    for (let k = 0; k < 13; k++) { const u = (k / 13 + t * 0.36) % 1, a = -1.05 + u * 2.35, X = x - 92 + Math.cos(a) * 92, Y = foot(X) - h * 0.42 + Math.sin(a) * h * 0.52; put(k * 3, X, Y, (0.5 + (k % 4) * 0.1) * (0.62 + 0.55 * Math.sin(Math.min(1, u * 1.15) * 3.14)), t * 2 + k * 2); }
    for (let k = 0; k < 10; k++) { const u = (k / 10 + t * 0.9) % 1, X = x - 130 + u * 170, Y = foot(X) - 14 - Math.sin(u * 3.14) * 30; put(k, X, Y, 0.26 + 0.24 * Math.sin(u * 3.14), t * 5 + k); }
    // chunks of snow and ice thrown ahead
    for (let i = 0; i < 20; i++) { const q = hash(i, 77), u = (q % 997 / 997 + t * (0.9 + i % 5 * 0.12)) % 1, X = x - 20 + u * 170, Y = foot(X) - h * 0.5 * ((q >>> 8) % 100 / 100 + 0.1) * (1 - u) - Math.sin(u * 3.14) * 80 - 8, r = 3 + (q >>> 14) % 8; ctx.fillStyle = i & 1 ? '#ffffff' : '#a9c4e8'; ctx.beginPath(); for (let j = 0; j < 6; j++) { const a = j * 1.047 + t * 5 + i; ctx.lineTo(X + Math.cos(a) * r * (0.7 + (q >>> j) % 4 * 0.12), Y + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); }
    if (Math.random() < 0.7) FX.dust(x + 20, foot(x + 20), -1, 1, '#ffffff');
  },
};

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

/* ---------- the still pictures ---------- */
BLIZ.art = (() => {
  const a = (c, k) => Brush.a(c, k), lite = (c, k) => Brush.lite(c, k), dark = (c, k) => Brush.dark(c, k), TAU = 6.2832;
  const blob = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
  const poly = (c, pts, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fill(); };
  // a cap of snow lying along the top of something, from x0 to x1
  const cap = (c, x0, x1, y, h, seed = 1) => { const R = Brush.rng(seed), n = Math.max(3, Math.round((x1 - x0) / 12)); const path = d => { c.beginPath(); c.moveTo(x0 - 3, y + 2); for (let i = 0; i <= n; i++) { const u = i / n, X = x0 + (x1 - x0) * u; c.lineTo(X, y - Math.sin(Math.PI * clamp(u, 0.08, 0.92)) * h + d - Math.sin(i * 1.9 + seed) * h * 0.12); } c.lineTo(x1 + 3, y + 2); for (let i = n; i >= 0; i--) { const X = x0 + (x1 - x0) * i / n; c.quadraticCurveTo(X + 5, y + 3 + R(1, 6), X, y + 1); } c.closePath(); }; path(1.4); c.fillStyle = '#a9c0e2'; c.fill(); path(0); c.fillStyle = '#ffffff'; c.fill(); };
  // fur: tufts laid like roof tiles from the bottom up over an ellipse
  const fur = (c, x, y, rx, ry, cols, seed, len = 18, n = 300, flow = 0) => {
    const R = Brush.rng(seed), pts = []; for (let i = 0; i < n; i++) { const q = R(0, TAU), r = Math.sqrt(R()); pts.push([Math.cos(q) * r, Math.sin(q) * r]); } for (let i = 0; i < n * 0.45; i++) { const q = i / (n * 0.45) * TAU; pts.push([Math.cos(q) * R(0.94, 1.03), Math.sin(q) * R(0.94, 1.03)]); }
    pts.sort((p, q) => q[1] - p[1]); blob(c, x, y, rx, ry, cols[1]);
    for (const [u, v] of pts) { const X = x + u * rx, Y = y + v * ry, L = len * R(0.7, 1.25), li = clamp(0.5 + u * 0.42 - v * 0.45 + R(-0.22, 0.22), 0, 1), col = li > 0.68 ? cols[2] : li > 0.34 ? cols[1] : cols[0], an = 1.571 - u * 0.5 + flow + R(-0.25, 0.25), w = L * 0.3; c.fillStyle = col; c.beginPath(); c.moveTo(X - Math.sin(an) * w, Y + Math.cos(an) * w); c.quadraticCurveTo(X + Math.cos(an) * L * 0.6 - Math.sin(an) * w * 0.8, Y + Math.sin(an) * L * 0.6 + Math.cos(an) * w * 0.8, X + Math.cos(an) * L, Y + Math.sin(an) * L); c.quadraticCurveTo(X + Math.cos(an) * L * 0.5 + Math.sin(an) * w * 0.8, Y + Math.sin(an) * L * 0.5 - Math.cos(an) * w * 0.8, X + Math.sin(an) * w, Y - Math.cos(an) * w); c.closePath(); c.fill(); }
  };
  const FUR = ['#8fb0dc', '#cfe2f7', '#ffffff'];
  return {
    fur, cap, poly, blob, FUR,
    // ----- base camp
    dome(c, col = '#e2574c', col2 = '#ffd873', s = 1) { // a dome tent, lit from inside; origin on the ground
      c.scale(s, s); blob(c, 0, 2, 100, 8, 'rgba(30,40,80,0.25)');
      const path = () => { c.beginPath(); c.moveTo(-88, 0); c.bezierCurveTo(-84, -62, -46, -92, 0, -94); c.bezierCurveTo(46, -92, 84, -62, 88, 0); c.closePath(); };
      path(); c.fillStyle = dark(col, 0.45); c.fill(); c.save(); path(); c.clip();
      const cols = [dark(col, 0.24), col, lite(col, 0.18), col2, lite(col, 0.18), col, dark(col, 0.12)]; for (let i = 0; i < 7; i++) { const u0 = i / 7 * 2 - 1, u1 = (i + 1) / 7 * 2 - 1; c.fillStyle = cols[i]; c.beginPath(); c.moveTo(0, -97); c.quadraticCurveTo(u0 * 74, -78, u0 * 92, 2); c.lineTo(u1 * 92, 2); c.quadraticCurveTo(u1 * 74, -78, 0, -97); c.fill(); c.strokeStyle = 'rgba(40,20,50,0.4)'; c.lineWidth = 1.4; c.stroke(); }
      let g = c.createRadialGradient(4, -26, 4, 4, -26, 78); g.addColorStop(0, 'rgba(255,236,170,0.95)'); g.addColorStop(0.5, 'rgba(255,196,100,0.4)'); g.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = g; c.fillRect(-92, -98, 184, 100);
      g = c.createLinearGradient(-90, 0, 90, 0); g.addColorStop(0, 'rgba(24,26,70,0.5)'); g.addColorStop(0.45, 'rgba(24,26,70,0)'); c.fillStyle = g; c.fillRect(-92, -98, 184, 100); c.restore();
      // the way in, rolled back
      c.fillStyle = '#5b3a24'; c.beginPath(); c.moveTo(-22, 0); c.quadraticCurveTo(-20, -52, 2, -58); c.quadraticCurveTo(24, -52, 28, 0); c.closePath(); c.fill(); g = c.createLinearGradient(0, -56, 0, 0); g.addColorStop(0, '#ffe9a8'); g.addColorStop(1, '#e8923f'); c.fillStyle = g; c.beginPath(); c.moveTo(-18, 0); c.quadraticCurveTo(-16, -48, 2, -54); c.quadraticCurveTo(21, -48, 24, 0); c.closePath(); c.fill(); c.fillStyle = 'rgba(90,40,30,0.55)'; c.fillRect(-6, -13, 22, 13); blob(c, 4, -20, 7, 7, 'rgba(90,40,30,0.55)');
      c.strokeStyle = dark(col, 0.3); c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(2, -57); c.quadraticCurveTo(26, -52, 31, -8); c.stroke();
      cap(c, -40, 44, -86, 12, 4); for (const s2 of [-1, 1]) { c.strokeStyle = '#d9c39a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(s2 * 62, -62); c.lineTo(s2 * 112, 0); c.stroke(); cap(c, s2 * 92 - 22, s2 * 92 + 22, 2, 14, 7 + s2); }
    },
    snowcat(c) { // a tracked snow truck, facing right; origin on the ground
      blob(c, 0, 3, 150, 9, 'rgba(30,40,80,0.3)');
      // tracks
      c.fillStyle = '#23283a'; rrOn(c, -128, -46, 238, 47, 23); c.fill(); c.strokeStyle = '#515a74'; c.lineWidth = 3; c.setLineDash([7, 6]); rrOn(c, -126, -44, 234, 43, 21); c.stroke(); c.setLineDash([]);
      for (const x of [-104, -62, -20, 24, 66, 88]) { blob(c, x, x === 88 ? -26 : -20, 15, 15, '#6c7690'); blob(c, x, x === 88 ? -26 : -20, 9, 9, '#aeb8cf'); blob(c, x, x === 88 ? -26 : -20, 4, 4, '#39415a'); }
      // body: orange with a cream stripe
      const g = c.createLinearGradient(0, -150, 0, -40); g.addColorStop(0, '#ffb14e'); g.addColorStop(0.55, '#f0862f'); g.addColorStop(1, '#b4552a'); c.fillStyle = '#5a2b26'; c.beginPath(); c.moveTo(-134, -46); c.lineTo(-134, -128); c.quadraticCurveTo(-132, -146, -112, -148); c.lineTo(38, -148); c.quadraticCurveTo(54, -146, 66, -110); c.lineTo(118, -100); c.quadraticCurveTo(130, -96, 130, -80); c.lineTo(130, -46); c.closePath(); c.fill(); c.fillStyle = g; c.beginPath(); c.moveTo(-131, -48); c.lineTo(-131, -127); c.quadraticCurveTo(-129, -143, -111, -145); c.lineTo(36, -145); c.quadraticCurveTo(51, -143, 63, -107); c.lineTo(116, -97); c.quadraticCurveTo(127, -93, 127, -79); c.lineTo(127, -48); c.closePath(); c.fill();
      c.fillStyle = '#fff3dc'; c.fillRect(-131, -82, 258, 9); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-128, -143, 162, 4);
      // windows, warm
      for (const [x, w] of [[-116, 40], [-68, 40]]) { c.fillStyle = '#4a2a2c'; rrOn(c, x - 3, -135, w + 6, 42, 7); c.fill(); const q = c.createLinearGradient(0, -132, 0, -96); q.addColorStop(0, '#ffedb0'); q.addColorStop(1, '#f7b25a'); c.fillStyle = q; rrOn(c, x, -132, w, 36, 5); c.fill(); c.fillStyle = 'rgba(255,255,255,0.5)'; poly(c, [x + 6, -98, x + 18, -131, x + 26, -131, x + 14, -98], 'rgba(255,255,255,0.4)'); }
      c.fillStyle = '#4a2a2c'; c.beginPath(); c.moveTo(-18, -136); c.lineTo(34, -136); c.quadraticCurveTo(44, -132, 54, -104); c.lineTo(-18, -104); c.closePath(); c.fill(); c.fillStyle = '#bfe3f7'; c.beginPath(); c.moveTo(-14, -132); c.lineTo(32, -132); c.quadraticCurveTo(40, -129, 48, -108); c.lineTo(-14, -108); c.closePath(); c.fill(); poly(c, [2, -109, 14, -131, 24, -131, 12, -109], 'rgba(255,255,255,0.75)');
      // head lamps, plough, roof rack
      blob(c, 122, -84, 8, 10, '#5a2b26'); blob(c, 124, -84, 6, 8, '#fff6cf'); c.fillStyle = '#39415a'; c.fillRect(126, -58, 16, 7); c.fillStyle = '#8f9ab5'; c.beginPath(); c.moveTo(142, -78); c.quadraticCurveTo(166, -40, 150, 0); c.lineTo(140, 0); c.quadraticCurveTo(150, -40, 134, -78); c.closePath(); c.fill(); c.fillStyle = '#d7deec'; c.beginPath(); c.moveTo(142, -78); c.quadraticCurveTo(156, -40, 146, 0); c.lineTo(140, 0); c.quadraticCurveTo(150, -40, 134, -78); c.closePath(); c.fill();
      Brush.beam(c, -112, -154, 22, -154, 5, '#8a5a35', 3); for (const [x, col] of [[-90, '#7a9a4a'], [-52, '#c4573f']]) { c.fillStyle = dark(col, 0.3); rrOn(c, x, -176, 34, 22, 9); c.fill(); c.fillStyle = col; rrOn(c, x, -177, 34, 18, 8); c.fill(); c.fillStyle = '#d9c39a'; c.fillRect(x + 8, -177, 3, 21); c.fillRect(x + 22, -177, 3, 21); } cap(c, -14, 34, -146, 9, 3); cap(c, 70, 118, -101, 8, 5);
      // the storm chasers' mark: a snowflake
      c.save(); c.translate(-10, -64); c.strokeStyle = '#fff3dc'; c.lineWidth = 2.4; for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -10); c.moveTo(-3, -7.6); c.lineTo(0, -5); c.lineTo(3, -7.6); c.stroke(); } c.restore();
    },
    brazier(c) { blob(c, 0, 1, 24, 4, 'rgba(30,40,80,0.3)'); for (const s of [-1, 0, 1]) Brush.beam(c, s * 15, 0, s * -5, -34, 4, '#4a4356', s + 3); c.fillStyle = '#2b2840'; c.beginPath(); c.moveTo(-20, -42); c.lineTo(20, -42); c.lineTo(13, -24); c.lineTo(-13, -24); c.closePath(); c.fill(); const g = c.createLinearGradient(-20, 0, 20, 0); g.addColorStop(0, '#4a4a66'); g.addColorStop(1, '#9a9ab8'); c.fillStyle = g; c.beginPath(); c.moveTo(-18, -40); c.lineTo(18, -40); c.lineTo(12, -26); c.lineTo(-12, -26); c.closePath(); c.fill(); for (let i = -1; i <= 1; i++) { c.fillStyle = '#ffb057'; c.beginPath(); c.moveTo(i * 9, -37); c.lineTo(i * 9 + 3.4, -32); c.lineTo(i * 9, -28); c.lineTo(i * 9 - 3.4, -32); c.closePath(); c.fill(); } for (const x of [-11, -2, 7]) { c.fillStyle = '#6b4630'; c.save(); c.translate(x + 2, -44); c.rotate(x * 0.05); rrOn(c, -9, -3, 18, 6, 3); c.fill(); c.restore(); } },
    lantern(c) { // a pole lamp of the trail: 118 high
      blob(c, 0, 1, 16, 4, 'rgba(30,40,80,0.3)'); cap(c, -17, 17, 2, 11, 3); Brush.beam(c, 0, 2, 0, -112, 6, '#6b4a36', 4); Brush.beam(c, -2, -108, 27, -108, 5, '#6b4a36', 5); for (const y of [-34, -66]) { c.fillStyle = '#e8713a'; c.fillRect(-3.4, y, 6.8, 9); } c.strokeStyle = '#2b2840'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(23, -106); c.lineTo(23, -99); c.stroke(); c.fillStyle = '#2b2840'; c.beginPath(); c.moveTo(14, -92); c.lineTo(23, -100); c.lineTo(32, -92); c.closePath(); c.fill(); c.fillRect(15, -73, 16, 4); cap(c, 13, 33, -93, 5, 3); cap(c, -6, 20, -110, 5, 2);
    },
    flag(c) { Brush.beam(c, 0, 2, 0, -56, 3, '#8a5a35', 2); poly(c, [1, -56, 27, -48, 1, -38], '#b43c2e'); poly(c, [1, -55, 24, -48, 1, -42], '#f2643f'); cap(c, -9, 9, 2, 7, 2); },
    // the trapped ship, far gone in the ice: 520 wide, 330 high; origin where the ice is
    ship(c) {
      const wood = '#7a4f3c', R = Brush.rng(4); c.save(); c.rotate(-0.09);
      for (const [x, h] of [[-120, 270], [40, 320], [170, 210]]) { Brush.beam(c, x, -60, x, -h, 9, '#6b4a3c', x); for (const [y, l] of [[h * 0.86, 0.5], [h * 0.62, 0.8]]) { const L = 78 * l; Brush.beam(c, x - L, -y, x + L, -y + 5, 5, '#6b4a3c', y); c.fillStyle = '#cdbfae'; c.beginPath(); c.moveTo(x - L + 6, -y + 3); c.lineTo(x + L - 6, -y + 7); c.quadraticCurveTo(x + L * 0.6, -y + 24, x + L * 0.32, -y + 30 + R(0, 20)); c.lineTo(x + L * 0.05, -y + 20); c.lineTo(x - L * 0.3, -y + 44 * l + 18); c.lineTo(x - L * 0.55, -y + 22); c.quadraticCurveTo(x - L * 0.9, -y + 24, x - L + 6, -y + 3); c.fill(); cap(c, x - L, x + L, -y, 6, y); for (let i = 0; i < 9; i++) { const q = x - L + i * L / 4.5; poly(c, [q - 2.4, -y + 4, q + 2.4, -y + 4, q, -y + 12 + (i * 7 % 13)], '#e6f3ff'); } } }
      c.strokeStyle = 'rgba(220,232,250,0.7)'; c.lineWidth = 1.6; for (const [x0, y0, x1, y1] of [[-250, -84, -120, -262], [-120, -262, 40, -312], [40, -312, 170, -206], [170, -206, 262, -104], [40, -312, 130, -70], [-120, -262, -40, -70]]) { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 16, x1, y1); c.stroke(); }
      c.beginPath(); c.moveTo(-262, -104); c.quadraticCurveTo(-140, -66, 0, -64); c.quadraticCurveTo(150, -62, 236, -112); c.lineTo(262, -108); c.quadraticCurveTo(236, 0, 170, 40); c.lineTo(-190, 40); c.quadraticCurveTo(-250, -10, -262, -104); c.closePath(); c.fillStyle = dark(wood, 0.45); c.fill(); c.save(); c.clip(); for (let i = 0; i < 10; i++) { const y = -96 + i * 15; c.strokeStyle = i & 1 ? wood : lite(wood, 0.14); c.lineWidth = 14; c.beginPath(); c.moveTo(-270, y); c.quadraticCurveTo(-120, y + 40, 0, y + 42); c.quadraticCurveTo(150, y + 42, 270, y - 6); c.stroke(); c.strokeStyle = 'rgba(30,18,40,0.45)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-270, y + 8); c.quadraticCurveTo(-120, y + 48, 0, y + 50); c.quadraticCurveTo(150, y + 50, 270, y + 2); c.stroke(); } const g = c.createLinearGradient(-260, 0, 260, 0); g.addColorStop(0, 'rgba(26,30,80,0.55)'); g.addColorStop(0.6, 'rgba(26,30,80,0.1)'); g.addColorStop(1, 'rgba(255,220,190,0.2)'); c.fillStyle = g; c.fillRect(-270, -130, 540, 200); c.restore();
      for (let i = 0; i < 7; i++) { const x = -190 + i * 58; blob(c, x, -34 - Math.abs(i - 3) * 3.4, 8, 8, '#3a2630'); blob(c, x, -34 - Math.abs(i - 3) * 3.4, 6, 6, i % 3 === 1 ? '#ffce7a' : '#4f5f86'); }
      cap(c, -258, -60, -84, 16, 2); cap(c, -40, 120, -62, 16, 5); cap(c, 140, 256, -98, 16, 8); c.restore();
      // the ice it sits in
      const R2 = Brush.rng(9); for (let i = 0; i < 16; i++) { const x = -270 + i * 36 + R2(-10, 10), h = R2(18, 62); poly(c, [x - 26, 20, x - 8 + R2(-8, 8), -h, x + 12, -h * 0.7, x + 30, 20], i & 1 ? '#8fb6e0' : '#a9cbee'); poly(c, [x - 8, -h, x + 12, -h * 0.7, x + 6, 20, x - 6, 20], '#dcecfb'); }
    },
    // ----- ice
    // a wall of ice the pick (blue, with a pick's marks) or only fire (clear hanging spikes) can open; w x h px, origin top left
    iceWall(c, w, h, seed) {
      // a stand of tall crystals, not a box: their feet fill the whole width, their heads end where they like
      const R = Brush.rng(seed), n = Math.max(3, Math.round(w / 17)), cr = [];
      for (let i = 0; i < n + 3; i++) { const back = i < 3, x = back ? w * (0.2 + 0.3 * i) : (i - 3 + 0.5) / n * w, t2 = back ? R(-26, -8) : R(-6, h * 0.22), q = back ? 17 : w / n * 0.72; cr.push([x, t2, q, back]); }
      for (const [x, top, q, back] of cr) { const lean = R(-5, 5), pts = [x - q - 2, h + 2, x - q, top + q * 1.5, x + lean - 1, top, x + q * 0.8 + lean, top + q * 0.9, x + q + 2, h + 2]; poly(c, pts.map((v, i) => (i & 1 ? v : v + (v < x ? -2 : 2))), '#1f4585'); const g = c.createLinearGradient(x - q, top, x + q, h); g.addColorStop(0, back ? '#3f7fc8' : '#7fc0f2'); g.addColorStop(0.5, back ? '#326bb2' : '#58a2e4'); g.addColorStop(1, '#2f6cb8'); poly(c, pts, g); poly(c, [x + lean - 1, top, x + q * 0.8 + lean, top + q * 0.9, x + q, h + 2, x + q * 0.18, h + 2], back ? 'rgba(150,206,246,0.4)' : 'rgba(216,242,255,0.62)'); c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - q, top + q * 1.5); c.lineTo(x + lean - 1, top); c.lineTo(x + q * 0.8 + lean, top + q * 0.9); c.stroke(); }
      for (let i = 0; i < w * h / 700; i++) { const x = R(3, w - 3), y = R(h * 0.25, h), s = R(8, 26); poly(c, [x, y - s, x + s * 0.4, y - s * 0.1, x + s * 0.1, y + s * 0.8, x - s * 0.34, y + s * 0.2], a(R.pick(['#ffffff', '#cfeaff', '#2b62aa']), R(0.12, 0.34))); }
      // where the pick has bitten: white stars
      for (let i = 0; i < 4; i++) { const x = w * (0.28 + 0.4 * (i & 1)), y = h * (0.36 + i * 0.16); c.strokeStyle = '#ffffff'; c.lineWidth = 2; for (let k = 0; k < 5; k++) { const q = k * 1.257 + i; c.beginPath(); c.moveTo(x + Math.cos(q) * 2, y + Math.sin(q) * 2); c.lineTo(x + Math.cos(q) * 8, y + Math.sin(q) * 8); c.stroke(); } }
      cap(c, -8, w * 0.42, h + 2, 13, 4); cap(c, w * 0.5, w + 9, h + 2, 11, 7);
    },
    spikes(c, w, h, seed) { // a curtain of hanging icicles with frost across: w x h, origin top left
      const R = Brush.rng(seed); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(230,247,255,0.95)'); g.addColorStop(1, 'rgba(150,214,245,0.55)');
      c.fillStyle = 'rgba(190,232,252,0.5)'; c.fillRect(0, 0, w, h); for (let i = 0; i < w / 5; i++) { const x = R(0, w), l = h * R(0.55, 1.04), q = R(5, 11); c.fillStyle = g; c.beginPath(); c.moveTo(x - q, 0); c.quadraticCurveTo(x - q * 0.5, l * 0.6, x, l); c.quadraticCurveTo(x + q * 0.5, l * 0.6, x + q, 0); c.closePath(); c.fill(); c.strokeStyle = 'rgba(70,130,190,0.5)'; c.lineWidth = 1; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + q * 0.36, 2); c.lineTo(x + 0.6, l * 0.7); c.stroke(); }
      for (let i = 0; i < w * h / 700; i++) { const x = R(0, w), y = R(0, h), r = R(5, 11); c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1.2; for (let k = 0; k < 6; k++) { const q = k * 1.047; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r); c.stroke(); } }
    },
    // the blue ice on a cliff face that the pick can climb: 40 wide, h high; origin at its foot, x = the wall's side
    face(c, h, seed) {
      const R = Brush.rng(seed), n = Math.ceil(h / 13), L = []; for (let i = 0; i <= n; i++) L.push([-9 - 5 * Math.sin(i * 0.9 + seed) - R(0, 6), -i * h / n]);
      const g = c.createLinearGradient(-22, 0, 14, 0); g.addColorStop(0, '#bfe6ff'); g.addColorStop(0.4, '#6db9f2'); g.addColorStop(1, '#3a86d0'); c.beginPath(); c.moveTo(16, 0); for (const [x, y] of L) c.lineTo(x, y); c.lineTo(16, -h - 4); c.closePath(); c.fillStyle = '#25508f'; c.save(); c.translate(-2, 0); c.fill(); c.restore(); c.fillStyle = g; c.fill(); c.save(); c.clip();
      for (let i = 0; i < h / 6; i++) { const y = -R(0, h), x = R(-20, 14); c.fillStyle = a(R.pick(['#ffffff', '#d6f0ff', '#2f74bc']), R(0.18, 0.5)); c.beginPath(); c.moveTo(x - R(2, 6), y - R(6, 18)); c.lineTo(x + R(2, 6), y - R(0, 8)); c.lineTo(x + R(-2, 3), y + R(10, 26)); c.closePath(); c.fill(); } c.restore();
      c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); L.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
      for (let i = 1; i < h / 34; i++) { const y = -i * 34 + R(-4, 4), x = -8 + R(-3, 3); c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 1.8; for (let k = 0; k < 4; k++) { const q = 2.2 + k * 0.62; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(q) * 8, y - Math.sin(q) * 8); c.stroke(); } }
      for (let i = 0; i < 7; i++) { const y = -h + 6 + i * R(8, 26), x = -14 + R(-4, 6), l = R(10, 24); poly(c, [x - 3.4, y, x + 3.4, y, x, y + l], '#e8f7ff'); }
    },
    column(c, h, seed, st = 0) { // a pillar of ice from roof to floor, 84 wide; origin on the floor. st 0..3 how broken it is
      const R = Brush.rng(seed); blob(c, 0, 2, 58, 7, 'rgba(20,30,80,0.4)'); const W2 = y => 24 + 20 * Math.pow(Math.abs(y / h - 0.45) * 1.9, 2.2) + 3 * Math.sin(y * 0.05 + seed), path = () => { c.beginPath(); for (let y = 0; y <= h; y += 10) c.lineTo(-W2(y), -y); for (let y = h; y >= 0; y -= 10) c.lineTo(W2(y) * 0.98, -y); c.closePath(); };
      path(); const g = c.createLinearGradient(-46, 0, 46, 0); g.addColorStop(0, '#2c62ac'); g.addColorStop(0.38, '#5fa8e6'); g.addColorStop(0.66, '#c6ecff'); g.addColorStop(0.8, '#8accf6'); g.addColorStop(1, '#3f82cc'); c.fillStyle = g; c.fill(); c.strokeStyle = '#1f4585'; c.lineWidth = 2; c.stroke(); c.save(); path(); c.clip();
      for (let i = 0; i < 80; i++) { const y = -R(0, h), x = R(-44, 44); poly(c, [x, y - R(8, 40), x + R(3, 9), y, x, y + R(10, 40), x - R(2, 6), y], a(R.pick(['#ffffff', '#dff5ff', '#2f74bc']), R(0.1, 0.4))); }
      for (let k = 0; k < st; k++) for (let q = 0; q < 5; q++) { let x = R(-10, 10), y = -46 + R(-14, 14) - k * 8, an = R(0, TAU); c.strokeStyle = q & 1 ? '#ffffff' : '#173a72'; c.lineWidth = 2.6 - k * 0.3; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 5 + k; j++) { an += R(-0.6, 0.6); c.lineTo(x += Math.cos(an) * 12, y += Math.sin(an) * 14); } c.stroke(); }
      c.restore(); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * (20 + i * 9), l = R(16, 44); poly(c, [x - 5, -h + 2, x + 5, -h + 2, x, -h + l], '#cfeaff'); } cap(c, -52, 52, 2, 16, seed);
    },
    // ----- the narwhal under the ice: 280 long, facing right; origin in its middle
    narwhal(c) {
      const R = Brush.rng(6), body = () => { c.beginPath(); c.moveTo(118, -6); c.bezierCurveTo(112, -44, 60, -50, 10, -46); c.bezierCurveTo(-50, -42, -92, -18, -122, -2); c.bezierCurveTo(-92, 26, -40, 42, 20, 42); c.bezierCurveTo(74, 42, 116, 28, 118, -6); c.closePath(); };
      // tail and fins
      const T2 = '#3f5a86'; c.fillStyle = T2; c.beginPath(); c.moveTo(-112, -2); c.quadraticCurveTo(-136, -30, -162, -34); c.quadraticCurveTo(-152, -12, -146, -2); c.quadraticCurveTo(-154, 14, -164, 34); c.quadraticCurveTo(-134, 26, -112, 2); c.closePath(); c.fill(); c.beginPath(); c.moveTo(30, 30); c.quadraticCurveTo(10, 66, -22, 72); c.quadraticCurveTo(-14, 44, 2, 30); c.closePath(); c.fill();
      body(); let g = c.createLinearGradient(0, -48, 0, 44); g.addColorStop(0, '#7f9cc8'); g.addColorStop(0.5, '#a9c2e2'); g.addColorStop(1, '#e8f2fb'); c.fillStyle = g; c.fill(); c.save(); body(); c.clip(); for (let i = 0; i < 260; i++) { const x = R(-120, 110), y = -44 + Math.pow(R(), 1.7) * 84; blob(c, x, y, R(1.4, 6), R(1, 4), a('#41598a', R(0.18, 0.62))); } c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(28, -36, 70, 7, 0.02, 0, TAU); c.fill(); c.restore(); c.strokeStyle = 'rgba(30,48,92,0.7)'; c.lineWidth = 2; body(); c.stroke();
      // face
      blob(c, 84, -8, 7, 8, '#ffffff'); blob(c, 86, -7, 4.6, 5.6, '#1c2440'); blob(c, 87.6, -9.4, 1.8, 1.8, '#ffffff'); c.strokeStyle = '#33476f'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(76, -21); c.lineTo(92, -17); c.stroke(); c.beginPath(); c.moveTo(114, 8); c.quadraticCurveTo(98, 18, 84, 11); c.stroke(); blob(c, 74, 6, 7, 4, 'rgba(255,140,160,0.4)');
      this.tusk(c, 112, -10, -0.12, 104);
    },
    tusk(c, x, y, rot, l) { c.save(); c.translate(x, y); c.rotate(rot); const g = c.createLinearGradient(0, -8, 0, 8); g.addColorStop(0, '#fffdf2'); g.addColorStop(1, '#cdb98f'); c.fillStyle = '#7d6a4c'; c.beginPath(); c.moveTo(-6, -9.4); c.lineTo(l + 4, 0); c.lineTo(-6, 9.4); c.closePath(); c.fill(); c.fillStyle = g; c.beginPath(); c.moveTo(-6, -7.6); c.lineTo(l, 0); c.lineTo(-6, 7.6); c.closePath(); c.fill(); c.strokeStyle = 'rgba(140,112,70,0.75)'; c.lineWidth = 1.8; for (let i = 0; i < l / 9; i++) { const u = i * 9 / l, q = 7.6 * (1 - u); c.beginPath(); c.moveTo(i * 9 - 4, -q); c.quadraticCurveTo(i * 9 + 5, 0, i * 9 + 2, q); c.stroke(); } c.restore(); },
    // ----- the yeti, in parts. Everything is drawn round its joints; it is about 300 high
    yBody(c) { // origin between the feet, on the ground
      blob(c, 0, 4, 120, 12, 'rgba(20,30,80,0.4)');
      for (const s of [-1, 1]) { fur(c, s * 46, -34, 40, 36, FUR, 11 + s, 16, 130); blob(c, s * 52 - 6, -9, 38, 13, '#6f86b8'); blob(c, s * 52 - 6, -11, 35, 11, '#8fa6d6'); for (let i = 0; i < 4; i++) blob(c, s * 52 - 32 + i * 15, -8, 6.5, 6, '#c3d2f0'); }
      fur(c, 0, -128, 98, 104, FUR, 5, 25, 620); // the belly, a softer cream
      const R = Brush.rng(8); blob(c, 2, -106, 58, 62, 'rgba(222,234,252,0.7)'); fur(c, 2, -106, 54, 56, ['#b4c9ea', '#e6f0fd', '#ffffff'], 9, 17, 190); void R;
    },
    yUp(c) { fur(c, 0, 26, 37, 48, FUR, 21, 20, 190); }, // the upper arm: from the shoulder at 0, 0 down to 74
    yLow(c) { // the lower arm and hand: from the elbow at 0, 0 down to 84
      fur(c, 0, 24, 31, 44, FUR, 22, 19, 160); blob(c, 0, 72, 29, 25, '#5f78ae'); blob(c, 1, 69, 27, 23, '#8fa6d6'); for (let i = 0; i < 4; i++) { blob(c, -21 + i * 14, 90, 7.6, 11, '#7f98cc'); blob(c, -21 + i * 14, 88, 6.6, 9, '#a9bde4'); } blob(c, 0, 70, 13, 11, '#c3d2f0'); fur(c, 0, 50, 32, 13, FUR, 23, 14, 70);
    },
    yHead(c) { // origin at the neck; the face looks left
      fur(c, 0, -52, 74, 62, FUR, 31, 22, 420);
      // horns
      for (const s of [-1, 1]) { c.save(); c.translate(s * 50, -96); c.scale(s, 1); const g = c.createLinearGradient(0, 0, 34, -34); g.addColorStop(0, '#7c6a5a'); g.addColorStop(1, '#f4e6c8'); c.fillStyle = '#4c3b3a'; c.beginPath(); c.moveTo(-15, 12); c.quadraticCurveTo(28, 10, 33, -40); c.quadraticCurveTo(12, -14, -15, -10); c.closePath(); c.fill(); c.fillStyle = g; c.beginPath(); c.moveTo(-13, 10); c.quadraticCurveTo(25, 8, 31, -35); c.quadraticCurveTo(11, -11, -13, -8); c.closePath(); c.fill(); c.strokeStyle = 'rgba(80,56,46,0.6)'; c.lineWidth = 1.6; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-8 + i * 9, 10 - i * 5); c.quadraticCurveTo(-3 + i * 8, 0 - i * 5, -10 + i * 10, -8 - i * 4); c.stroke(); } c.restore(); }
      // the bare blue face
      c.fillStyle = '#46619c'; c.beginPath(); c.ellipse(-10, -46, 52, 40, 0, 0, TAU); c.fill(); const g = c.createRadialGradient(-2, -60, 6, -10, -46, 54); g.addColorStop(0, '#9db6e8'); g.addColorStop(1, '#5b78b8'); c.fillStyle = g; c.beginPath(); c.ellipse(-10, -46, 49, 37, 0, 0, TAU); c.fill();
      fur(c, 0, -100, 58, 16, FUR, 33, 20, 110); for (const s of [-1, 1]) blob(c, -10 + s * 34, -34, 8, 5, 'rgba(255,150,170,0.5)'); c.fillStyle = '#2c3f70'; c.beginPath(); c.moveTo(-23, -46); c.quadraticCurveTo(-14, -56, -5, -46); c.quadraticCurveTo(-14, -36, -23, -46); c.fill(); blob(c, -17, -49, 3, 1.6, 'rgba(255,255,255,0.6)');
    },
    // ----- the sled: 118 long, facing right, origin on the snow under its middle
    sled(c) {
      c.strokeStyle = '#7d1f24'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-54, -3); c.lineTo(44, -3); c.quadraticCurveTo(66, -4, 66, -26); c.stroke(); c.strokeStyle = '#e8513f'; c.lineWidth = 3; c.beginPath(); c.moveTo(-54, -4); c.lineTo(44, -4); c.quadraticCurveTo(65, -5, 65, -26); c.stroke(); for (const x of [-42, -8, 28]) Brush.beam(c, x, -4, x + 3, -17, 5, '#8a5a35', x);
      Brush.boards(c, -58, -24, 112, 9, '#c98b4e', 6, { row: 9, nails: 5 }); c.fillStyle = 'rgba(255,240,200,0.5)'; c.fillRect(-57, -24, 110, 1.8); Brush.beam(c, -56, -22, -62, -52, 6, '#a8623c', 7); Brush.beam(c, -70, -50, -48, -53, 6, '#a8623c', 8);
      // a blanket roll behind, a lantern hook in front
      blob(c, -48, -31, 10, 9, '#2f6f5c'); blob(c, -48, -32, 7.6, 6.6, '#58a88a'); c.strokeStyle = '#d9c39a'; c.lineWidth = 1.8; c.beginPath(); c.arc(-48, -32, 4, 0, 5); c.stroke(); Brush.beam(c, 50, -20, 58, -48, 4, '#8a5a35', 9);
    },
    // ----- what stands on the slope
    barrier(c) { // logs and ice across the run: 84 wide, 118 high
      const R = Brush.rng(7); for (let i = 0; i < 7; i++) { const x = -40 + i * 13, h = R(64, 112); poly(c, [x - 13, 6, x - 5 + R(-5, 5), -h, x + 9, -h * 0.76, x + 15, 6], '#4f9fe0'); poly(c, [x - 5, -h, x + 9, -h * 0.76, x + 6, 6, x - 3, 6], '#bfe6ff'); } for (const y of [-26, -58]) { Brush.beam(c, -50, y, 50, y - 6, 15, '#a8623c', y + 90); cap(c, -48, 48, y - 11, 8, 3 - y); } for (let i = 0; i < 9; i++) { const x = -40 + i * 10; poly(c, [x - 3, -20, x + 3, -20, x, -6 + (i * 7) % 9], '#e8f7ff'); }
      c.fillStyle = '#2b2840'; circleOn(c, 0, -92, 17); c.fill(); c.fillStyle = PCOL[1]; circleOn(c, 0, -92, 14.5); c.fill(); BLIZ.pick(c, -7, -84, -0.7, 0.62);
    },
    arch(c) { // the frame an icicle curtain hangs in: 120 wide, 210 high
      for (const s of [-1, 1]) { Brush.beam(c, s * 46, 12, s * 40, -186, 15, '#7d5230', 6 + s); cap(c, s * 46 - 14, s * 46 + 14, 4, 12, 3); } Brush.beam(c, -66, -182, 66, -182, 18, '#8a5a35', 4); cap(c, -64, 64, -190, 15, 9); c.fillStyle = '#2b2840'; circleOn(c, 0, -196, 17); c.fill(); c.fillStyle = PCOL[0]; circleOn(c, 0, -196, 14.5); c.fill(); BLIZ.flame(c, 0, -190, 0.62);
    },
    hopSign(c, two) { Brush.beam(c, 0, 8, 0, -62, 7, '#7d5230', 3); Brush.boards(c, two ? -34 : -20, -106, two ? 68 : 40, 46, '#b5793f', 5, { row: 12 }); for (const [x, col] of two ? [[-15, PCOL[0]], [15, PCOL[1]]] : [[0, '#fff3dc']]) { poly(c, [x, -101, x + 12, -84, x + 5, -84, x + 5, -67, x - 5, -67, x - 5, -84, x - 12, -84], '#3a2430'); poly(c, [x, -98, x + 9, -86, x + 3.4, -86, x + 3.4, -69, x - 3.4, -69, x - 3.4, -86, x - 9, -86], col); } cap(c, two ? -34 : -20, two ? 34 : 20, -105, 8, 3); cap(c, -13, 13, 8, 12, 5); },
    // ----- the weather station
    hut(c) { // the walls of the station with its lift shaft: 780 wide, 372 high (its foot in the ground), origin at the ground, left edge
      const W1 = 780, H1 = 360, steel = '#5b6b8c'; c.fillStyle = '#1f2a48'; c.fillRect(0, -H1, W1, H1 + 14);
      for (let i = 0; i < 26; i++) { const x = i * 30, g = c.createLinearGradient(x, 0, x + 30, 0); g.addColorStop(0, '#51628a'); g.addColorStop(0.45, '#7d90b8'); g.addColorStop(1, '#46567c'); c.fillStyle = g; c.fillRect(x, -H1, 29, H1 + 12); } const R = Brush.rng(3); for (let i = 0; i < 90; i++) { const x = R(0, W1), y = -R(0, H1); c.fillStyle = a('#a8543a', R(0.06, 0.24)); c.beginPath(); c.ellipse(x, y, R(3, 14), R(8, 40), 0, 0, TAU); c.fill(); }
      for (const y of [-H1, -240, -120]) { c.fillStyle = '#33415f'; c.fillRect(0, y, W1, 14); c.fillStyle = '#93a4c6'; c.fillRect(0, y, W1, 3); for (let x = 12; x < W1; x += 26) blob(c, x, y + 8, 2, 2, '#b9c6de'); }
      void steel; const g = c.createLinearGradient(0, -H1, 0, 0); g.addColorStop(0, 'rgba(20,26,60,0)'); g.addColorStop(1, 'rgba(14,18,48,0.45)'); c.fillStyle = g; c.fillRect(0, -H1, W1, H1 + 12);
      for (const [x, y] of [[250, -200], [340, -200], [430, -200], [520, -200], [610, -200], [700, -200], [295, -84], [475, -84], [655, -84]]) { c.fillStyle = '#28324e'; rrOn(c, x - 27, y - 27, 54, 54, 27); c.fill(); c.fillStyle = '#a5b4d0'; rrOn(c, x - 24, y - 24, 48, 48, 24); c.fill(); const q = c.createRadialGradient(x, y + 6, 2, x, y, 20); q.addColorStop(0, '#fff0b8'); q.addColorStop(1, '#e8973f'); c.fillStyle = q; blob(c, x, y, 19, 19, q); c.fillStyle = 'rgba(80,40,40,0.6)'; if ((x + y) % 4 < 2) { blob(c, x - 4, y + 13, 7, 8, 'rgba(70,40,50,0.7)'); blob(c, x - 4, y + 2, 5, 5, 'rgba(70,40,50,0.7)'); } c.fillStyle = 'rgba(255,255,255,0.5)'; poly(c, [x - 13, y + 5, x - 2, y - 15, x + 4, y - 16, x - 8, y + 11], 'rgba(255,255,255,0.45)'); cap(c, x - 22, x + 22, y + 24, 8, x); }
      for (let i = 0; i < 24; i++) { const x = 10 + i * 33, l = 14 + (i * 17) % 34; poly(c, [x - 6, -H1 + 13, x + 6, -H1 + 13, x, -H1 + 13 + l], '#dff1ff'); }
    },
    beacon(c) { // the lamp house, unlit: 130 wide, 170 high; origin on the roof
      c.fillStyle = '#28324e'; c.fillRect(-54, -26, 108, 28); c.fillStyle = '#7d90b8'; c.fillRect(-52, -24, 104, 8); for (let x = -44; x < 50; x += 22) blob(c, x, -10, 3, 3, '#b9c6de'); for (const x of [-46, 46]) { c.fillStyle = '#c4573f'; c.fillRect(x - 5, -128, 10, 104); c.fillStyle = '#f28a5e'; c.fillRect(x - 5, -128, 3, 104); }
      const g = c.createLinearGradient(-42, 0, 42, 0); g.addColorStop(0, '#5f86b8'); g.addColorStop(0.5, '#d6f0ff'); g.addColorStop(1, '#6f98c8'); c.fillStyle = g; c.beginPath(); c.ellipse(0, -76, 34, 46, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(40,70,120,0.5)'; c.lineWidth = 2; for (let i = 1; i < 6; i++) { c.beginPath(); c.ellipse(0, -76, 34 - i * 5.4, 46 - i * 5, 0, 0, TAU); c.stroke(); }
      c.fillStyle = '#a63c2e'; c.beginPath(); c.moveTo(-66, -126); c.quadraticCurveTo(0, -190, 66, -126); c.closePath(); c.fill(); c.fillStyle = '#e2674c'; c.beginPath(); c.moveTo(-54, -130); c.quadraticCurveTo(0, -178, 40, -140); c.quadraticCurveTo(0, -152, -54, -130); c.fill(); c.fillStyle = '#28324e'; c.fillRect(-3, -196, 6, 36); blob(c, 0, -196, 6, 6, '#ffce7a'); cap(c, -52, 56, -136, 20, 6);
    },
    mast(c) { // the radio mast with its dish and spinning cups' post: 250 high
      const L = 250; c.lineCap = 'round'; for (const s of [-1, 1]) { c.strokeStyle = '#33415f'; c.lineWidth = 6; c.beginPath(); c.moveTo(s * 22, 0); c.lineTo(s * 5, -L); c.stroke(); c.strokeStyle = '#93a4c6'; c.lineWidth = 2.4; c.stroke(); } c.strokeStyle = '#6f82a8'; c.lineWidth = 2.6; for (let i = 0; i < 10; i++) { const y = -i * 25, w0 = 22 - i * 1.7, w1 = 22 - (i + 1) * 1.7; c.beginPath(); c.moveTo(-w0, y); c.lineTo(w1, y - 25); c.moveTo(w0, y); c.lineTo(-w1, y - 25); c.moveTo(-w1, y - 25); c.lineTo(w1, y - 25); c.stroke(); }
      c.save(); c.translate(8, -150); c.rotate(-0.5); c.fillStyle = '#33415f'; c.beginPath(); c.ellipse(26, 0, 17, 40, 0, 0, TAU); c.fill(); c.fillStyle = '#c9d6ea'; c.beginPath(); c.ellipse(29, 0, 14, 37, 0, 0, TAU); c.fill(); c.fillStyle = '#8ea2c4'; c.beginPath(); c.ellipse(33, 0, 9, 29, 0, 0, TAU); c.fill(); c.strokeStyle = '#33415f'; c.lineWidth = 3; c.beginPath(); c.moveTo(30, 0); c.lineTo(58, 0); c.stroke(); blob(c, 58, 0, 5, 5, '#f2643f'); c.restore();
    },
  };
})();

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
// the yeti, its feet at x, gy. o: arm [near, far] in turns from hanging (radians), or hand [[x, y], [x, y]] round its feet;
// look -1..1, head (tilt in degrees), jaw 0..1, lift (px), eyes 'open' 'shut' 'happy', s its size
BLIZ.yeti = (x, gy, o = {}) => {
  const A = BLIZ.art, s = o.s || 1, k = Math.max(1.01, Cam.on ? Cam.art() : 1), sp = (n, w, h, ox, oy) => artSprite('bzy' + n, w, h, ox, oy, A[n], k), t = reduceMotion ? 0 : G.clock, br = Math.sin(t * 2.1) * 2.2, arm = o.arm || [0.35, -0.35];
  ctx.save(); ctx.translate(x, gy - (o.lift || 0)); ctx.scale(s, s); if (o.rot) ctx.rotate(o.rot);
  const limb = (sx, sy, i) => {
    let hx, hy; if (o.hand && o.hand[i]) [hx, hy] = o.hand[i]; else { hx = sx - Math.sin(arm[i]) * 140; hy = sy + Math.cos(arm[i]) * 140; }
    const dx = hx - sx, dy = hy - sy, d = clamp(Math.hypot(dx, dy), 30, 152), a = Math.atan2(dy, dx), L1 = 74, L2 = 80, b = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)) * (i ? 1 : -1) * (o.bend || 1), ex = sx + Math.cos(a + b) * L1, ey = sy + Math.sin(a + b) * L1;
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(a + b - Math.PI / 2); blitSprite(sp('yUp', 110, 122, 55, 34), 0, 0); ctx.restore(); ctx.save(); ctx.translate(ex, ey); ctx.rotate(Math.atan2(hy - ey, hx - ex) - Math.PI / 2); blitSprite(sp('yLow', 100, 150, 50, 34), 0, 0); ctx.restore();
  };
  if (!o.noFar) limb(68, -192 + br, 1);
  blitSprite(sp('yBody', 260, 280, 130, 262), 0, 0);
  const front = o.hand && o.hand.over; if (!front) limb(-72, -190 + br, 0);
  ctx.save(); ctx.translate(-8 + (o.look || 0) * 8, -206 + br * 1.4); ctx.rotate((o.head || 0) * 0.0175); blitSprite(sp('yHead', 220, 190, 110, 152), 0, 0);
  // the face: eyes, brows, a big mouth
  const lx = (o.look || 0) * 6, eyes = o.eyes || 'open'; ctx.lineCap = 'round';
  for (const e of [-1, 1]) {
    const X = -16 + e * 19 + lx, Y = -60;
    if (eyes === 'open') { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(X, Y, 11, 12, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#ffd447'; circle(X + lx * 0.5, Y + 1.5, 7); ctx.fill(); ctx.fillStyle = '#1c2440'; circle(X + lx * 0.6, Y + 2, 4); ctx.fill(); ctx.fillStyle = '#ffffff'; circle(X + lx * 0.6 - 1.6, Y, 1.5); ctx.fill(); ctx.strokeStyle = '#eef5ff'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(X - 13, Y - 13 - (e < 0 ? 5 : -2)); ctx.lineTo(X + 13, Y - 13 - (e < 0 ? -2 : 5)); ctx.stroke(); }
    else { ctx.strokeStyle = '#22325c'; ctx.lineWidth = 4; ctx.beginPath(); if (eyes === 'happy') ctx.arc(X, Y + 5, 9, Math.PI * 1.1, Math.PI * 1.9); else ctx.arc(X, Y - 5, 9, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke(); }
  }
  const j = o.jaw || 0; ctx.fillStyle = '#22325c'; ctx.beginPath(); if (j > 0.05) ctx.ellipse(-14 + lx, -25 + j * 5, 20 + j * 8, 4 + j * 17, 0, 0, 6.3); else if (eyes === 'happy') { ctx.moveTo(-34 + lx, -30); ctx.quadraticCurveTo(-14 + lx, -10, 6 + lx, -30); ctx.quadraticCurveTo(-14 + lx, -22, -34 + lx, -30); } else ctx.ellipse(-14 + lx, -24, 18, 3, 0, 0, 6.3); ctx.fill();
  if (j > 0.3) { ctx.fillStyle = '#e8677a'; ctx.beginPath(); ctx.ellipse(-14 + lx, -14 + j * 7, 13, 6 * j, 0, 0, 6.3); ctx.fill(); }
  ctx.fillStyle = '#fff8e6'; for (const e of [-1, 1]) { const X = -14 + lx + e * 13, Y = -22 + j * 14; ctx.beginPath(); ctx.moveTo(X - 5, Y); ctx.lineTo(X + 5, Y); ctx.lineTo(X + e * 2, Y - 15 - j * 4); ctx.closePath(); ctx.fill(); }
  ctx.restore(); if (front) { limb(-72, -190 + br, 0); limb(68, -192 + br, 1); }
  ctx.restore();
};
LOST.push(() => { BLIZ._noise = null; });
