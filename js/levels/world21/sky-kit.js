/* Pip & Bo - World 21 sky kit (Dec 2026): what the Sky Kingdom levels are painted with.

   SkyVista.draw(name, look, camX, up)   a whole sky as a level's backdrop (call it from the mode's backdrop() hook and
     return true). The scenery strips of SkyVista.sets[name] are painted once in plain daylight; `look` lights them live, so
     one land can go from breakfast sun through a storm to sunset without a cut:
       sky: [top, middle, low, horizon]   sun: [x, y, radius, colour] or null   moon: true (a pale disc)   stars: 0..1
       haze: '#..'   the air's colour, thicker the farther off a strip is          fog: 0..1 how thick
       shade: ['#..', k]   a tint over all of the scenery (night, storm, sunset)
     SkyVista.mix(a, b, t)   a look between two looks. `camX` slides the strips, `up` (px) sinks them as the camera climbs.
   A set: [{ par, w (screens), up (how much it sinks, default par), paint(c, w, h, R, p) }, ...] far to near, clear background.
     A strip with glow: k is light (windows at night): no shade or haze, as strong as look.lit (0..1) times k.

   SkyArt: painters, origin noted at each. All of them are for artSprite / Props.add (paint once). */
'use strict';

const SkyVista = {
  sets: {}, cache: new Map(), oc: null,
  strips(name) {
    const sc = Math.max(1, Math.min(2.5, canvas.width / W)), k = name + '|' + sc; let b = this.cache.get(k);
    if (!b) {
      if (this.cache.size > 1) this.cache.delete(this.cache.keys().next().value);
      b = this.sets[name].map((L, i) => { const w = Math.round(W * (L.w || 1.6)); return { L, w, cv: Backdrop.pic(w, H, sc, c => L.paint(c, w, H, Brush.rng(301 + i * 41), (x, half, fn) => Brush.wrap(w, x, half, fn))) }; });
      this.cache.set(k, b);
    }
    return b;
  },
  mix(a, b, t) {
    if (t <= 0 || !b) return a; if (t >= 1) return b;
    const m = (x, y) => tMix(x, y, Math.round(t * 40) / 40), n = (x, y) => x + (y - x) * t, sa = a.sun || (b.sun && [b.sun[0], b.sun[1] + 260, b.sun[2], b.sun[3]]), sb = b.sun || (a.sun && [a.sun[0], a.sun[1] + 260, a.sun[2], a.sun[3]]);
    return { sky: a.sky.map((c, i) => m(c, b.sky[i])), sun: sa && [n(sa[0], sb[0]), n(sa[1], sb[1]), n(sa[2], sb[2]), m(sa[3], sb[3])], moon: t > 0.5 ? b.moon : a.moon, sunK: n(a.sun ? 1 : 0, b.sun ? 1 : 0), stars: n(a.stars || 0, b.stars || 0), lit: n(a.lit || 0, b.lit || 0), haze: m(a.haze, b.haze), fog: n(a.fog, b.fog), shade: [m(a.shade[0], b.shade[0]), n(a.shade[1], b.shade[1])] };
  },
  draw(name, K, camX, up = 0, live) {
    const b = this.strips(name), t = reduceMotion ? 0 : G.clock;
    let g = ctx.createLinearGradient(0, 0, 0, H); K.sky.forEach((c, i) => g.addColorStop([0, 0.36, 0.7, 1][i], c)); ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);
    if (K.stars > 0.02) for (let i = 0; i < 110; i++) { const h = hash(i, 5), x = h % W, y = (h >>> 10) % 400; ctx.globalAlpha = K.stars * (0.45 + 0.4 * Math.sin(t * 1.6 + i)) * (1 - y / 460); ctx.fillStyle = '#ffffff'; circle(x, y, i % 9 ? 0.9 : 1.7); ctx.fill(); }
    ctx.globalAlpha = 1;
    if (K.sun) {
      const [x, y0, r, col] = K.sun, y = y0 + up * 0.02, a = K.sunK === undefined ? 1 : K.sunK; ctx.globalAlpha = a;
      for (const [k, q] of [[8, 0.34], [3.6, 0.42]]) { g = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * k); g.addColorStop(0, rgbaOf(col, q)); g.addColorStop(0.5, rgbaOf(col, q * 0.3)); g.addColorStop(1, rgbaOf(col, 0)); ctx.fillStyle = g; ctx.fillRect(x - r * k, y - r * k, r * k * 2, r * k * 2); }
      g = ctx.createRadialGradient(x + r * 0.2, y - r * 0.25, 1, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, tTint(col, 0.6)); g.addColorStop(1, col); ctx.fillStyle = g; circle(x, y, r); ctx.fill();
      if (K.moon) { ctx.fillStyle = 'rgba(120,130,180,0.22)'; for (const [dx, dy, q] of [[-0.3, 0.1, 0.24], [0.25, 0.3, 0.16], [0.05, -0.38, 0.13]]) { circle(x + dx * r, y + dy * r, q * r); ctx.fill(); } }
      ctx.globalAlpha = 1;
    }
    const oc = this.oc || (this.oc = document.createElement('canvas')); if (oc.width !== canvas.width || oc.height !== canvas.height) { oc.width = canvas.width; oc.height = canvas.height; }
    const o = oc.getContext('2d'), s = canvas.width / W, n = b.length;
    b.forEach((q, i) => {
      const P = q.L.par, z = Cam.on ? 1 + (Cam.z - 1) * Math.min(1, P) * 0.7 : 1, ox = -((((camX || 0) * P + t * (q.L.drift || 0)) % q.w) + q.w) % q.w, dy = up * (q.L.up === undefined ? P : q.L.up), y = H - H * z + dy;
      if (y > H) return;
      if (q.L.glow) { ctx.globalAlpha = (K.lit || 0) * q.L.glow; if (ctx.globalAlpha > 0.01) for (let x = W / 2 + (ox - W / 2) * z; x < W; x += q.w * z) if (x + q.w * z > 0) ctx.drawImage(q.cv, x, y, q.w * z + 0.6, H * z); ctx.globalAlpha = 1; return; }
      o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, oc.width, oc.height); o.setTransform(s, 0, 0, s, 0, 0);
      for (let x = W / 2 + (ox - W / 2) * z; x < W; x += q.w * z) if (x + q.w * z > 0) o.drawImage(q.cv, x, y, q.w * z + 0.6, H * z);
      if (live) { ctx.save(); live(i, (X, Y) => { let x = W / 2 + (((X + ox) % q.w + q.w) % q.w - W / 2) * z; if (x > W + 200) x -= q.w * z; return { x, y: H + (Y - H) * z + dy, s: z, on: x > -200 && x < W + 200 }; }, t, o); ctx.restore(); }
      o.globalCompositeOperation = 'source-atop';
      if (K.shade[1] > 0.01) { o.fillStyle = rgbaOf(K.shade[0], K.shade[1]); o.fillRect(0, 0, W, H); }
      const far = 1 - i / Math.max(1, n), f = K.fog * far, hg = o.createLinearGradient(0, H * 0.25, 0, H); hg.addColorStop(0, rgbaOf(K.haze, f * 0.55)); hg.addColorStop(1, rgbaOf(K.haze, Math.min(1, f * 1.25))); o.fillStyle = hg; o.fillRect(0, 0, W, H);
      ctx.save(); const m = ctx.getTransform(), k = Math.abs(m.e) + Math.abs(m.f) > 1 ? 0.012 : 0; ctx.setTransform(1, 0, 0, 1, m.e, m.f); ctx.drawImage(oc, -k * oc.width, -k * oc.height, oc.width * (1 + 2 * k), oc.height * (1 + 2 * k)); ctx.restore(); // (a hair larger while the picture shakes, so its edges never show)
    });
  },
};

const SkyArt = {
  PAL: {
    meadow: { grass: '#8fdc62', grass2: '#3f9d52', soil: '#9b6a4e', rock: '#a598cf', rock2: '#7568a8', deep: '#443a78', fl: ['#fff6cf', '#ffd447', '#ff9fb8', '#ffffff'] },
    storm: { grass: '#7fae7c', grass2: '#3d6d62', soil: '#6d5a68', rock: '#7f86a8', rock2: '#565d84', deep: '#2a2f58', fl: ['#d7d2ff', '#ffffff'] },
    frost: { grass: '#ffffff', grass2: '#bcdcf6', soil: '#8fa9cf', rock: '#9fc2e8', rock2: '#6d92c8', deep: '#34508f', fl: [], snow: true },
    dusk: { grass: '#e6b85a', grass2: '#a8703f', soil: '#8a4f4f', rock: '#c98a9a', rock2: '#95597f', deep: '#4a2a5c', fl: ['#fff0c0', '#ffb0a0', '#ffffff'] },
  },
  // a floating island. Origin: the left end of the ground you stand on; w wide, hanging o.depth down
  isle(c, w, o = {}) {
    const R = Brush.rng(o.seed || 1), D = o.depth || Math.min(230, w * 0.46), P = Object.assign({}, this.PAL[o.pal || 'meadow'], o.cols), n = Math.max(6, Math.round(w / 30)), px = [], py = [];
    for (let i = 0; i <= n; i++) { const u = i / n, e = Math.pow(Math.sin(Math.PI * clamp(u, 0.012, 0.988)), 0.62); px.push(u * w + (i && i < n ? R(-7, 7) : i ? 5 : -5)); py.push(i && i < n ? 30 + D * e * (i % 2 ? R(0.8, 1.02) : R(0.62, 0.84)) : 22); }
    const path = () => { c.beginPath(); c.moveTo(-3, 3); c.lineTo(w + 3, 3); for (let i = n; i >= 0; i--) c.lineTo(px[i], py[i]); c.closePath(); };
    c.lineJoin = 'round'; path(); c.fillStyle = P.rock2; c.fill(); c.save(); path(); c.clip();
    // slabs of rock, the ones that face the sun lighter
    for (let i = 0; i < n; i++) {
      const lit = i % 2 ? 0.0 : 0.34, tx = px[i] + R(-8, 8), t2 = px[i + 1] + R(-8, 8);
      c.fillStyle = Brush.mix(P.rock2, P.rock, R(0.1, 0.4) + lit); c.beginPath(); c.moveTo(tx, 0); c.lineTo(t2, 0); c.lineTo(px[i + 1], py[i + 1] + 2); c.lineTo(px[i], py[i] + 2); c.closePath(); c.fill();
      for (let k = 0; k < 3 + D / 50; k++) { const yy = R(26, 24 + D * 0.85), xx = R(px[i], px[i + 1]), s = R(7, 20); c.fillStyle = Brush.a(R() < 0.55 ? Brush.lite(P.rock, 0.16) : P.deep, R(0.22, 0.46)); c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + s, yy + s * 0.2); c.lineTo(xx + s * 0.6, yy + s * 0.95); c.lineTo(xx - s * 0.25, yy + s * 0.6); c.closePath(); c.fill(); }
    }
    for (let k = 0; k < 3; k++) { c.strokeStyle = Brush.a(P.deep, 0.3); c.lineWidth = 2.4; c.beginPath(); for (let x = -6; x <= w + 6; x += 14) c.lineTo(x, 48 + k * D * 0.2 + Math.sin(x * 0.03 + k * 2 + (o.seed || 0)) * 6 + (x * 7 % 5)); c.stroke(); }
    let g = c.createLinearGradient(0, 20, 0, 30 + D); g.addColorStop(0, Brush.a(P.deep, 0)); g.addColorStop(0.45, Brush.a(P.deep, 0.28)); g.addColorStop(1, Brush.a(P.deep, 0.86)); c.fillStyle = g; c.fillRect(-10, 0, w + 20, D + 60);
    g = c.createLinearGradient(w - 60, 0, w + 4, 0); g.addColorStop(0, 'rgba(255,238,200,0)'); g.addColorStop(1, 'rgba(255,238,200,0.34)'); c.fillStyle = g; c.fillRect(w - 60, 0, 66, D * 0.7);
    // soil under the turf, with stones and roots
    c.fillStyle = P.soil; c.beginPath(); c.moveTo(-8, 0); for (let x = -8; x <= w + 8; x += 12) c.lineTo(x, 25 + Math.sin(x * 0.07 + (o.seed || 0)) * 4 + R(-2, 2)); c.lineTo(w + 8, 0); c.closePath(); c.fill();
    c.fillStyle = 'rgba(30,14,40,0.22)'; c.fillRect(-8, 12, w + 16, 6);
    for (let i = 0; i < w / 26; i++) { c.fillStyle = Brush.a(R() < 0.5 ? P.rock : Brush.lite(P.soil, 0.3), 0.85); c.beginPath(); c.ellipse(R(4, w - 4), R(17, 26), R(2, 5), R(1.6, 3.2), R(-0.4, 0.4), 0, 6.3); c.fill(); }
    c.restore(); path(); c.strokeStyle = Brush.a(P.deep, 0.75); c.lineWidth = 2; c.stroke();
    // what hangs below: roots, vines or icicles, crystals at the tip
    for (let i = 1; i < n; i++) {
      if (P.snow) { if (R() < 0.8) { const L = R(12, 34); c.fillStyle = 'rgba(226,244,255,0.92)'; c.beginPath(); c.moveTo(px[i] - 5, py[i] - 4); c.lineTo(px[i] + 5, py[i] - 4); c.lineTo(px[i] + R(-1, 1), py[i] + L); c.closePath(); c.fill(); c.fillStyle = 'rgba(120,170,230,0.6)'; c.beginPath(); c.moveTo(px[i] - 5, py[i] - 4); c.lineTo(px[i] - 1, py[i] - 4); c.lineTo(px[i], py[i] + L); c.closePath(); c.fill(); } }
      else if (R() < 0.6) { const L = R(14, 40), sx = px[i] + R(-6, 6), wv = R(-8, 8); c.strokeStyle = R() < 0.5 ? P.grass2 : Brush.mix(P.soil, P.deep, 0.4); c.lineWidth = R(1.6, 2.8); c.lineCap = 'round'; c.beginPath(); c.moveTo(sx, py[i] - 8); c.quadraticCurveTo(sx + wv, py[i] + L * 0.4, sx + wv * 0.4, py[i] + L); c.stroke(); if (c.strokeStyle === P.grass2) for (let k = 1; k < 4; k++) Brush.leaf(c, sx + wv * 0.7 * k / 4, py[i] + L * k / 4, 7, k & 1 ? 0.4 : 2.6, P.grass); }
    }
    if (o.crystal) for (let i = 2; i < n - 1; i += 3) this.crystal(c, px[i], py[i] - 5, R(18, 30), Math.PI + R(-0.3, 0.3), o.crystal);
    // the turf: a thick lip that hangs over the edge
    const lip = d => { c.beginPath(); c.moveTo(-7, 6); c.quadraticCurveTo(-8, -3, 1, -3); c.lineTo(w - 1, -3); c.quadraticCurveTo(w + 8, -3, w + 7, 6); for (let x = w + 7; x >= -7; x -= 9) c.quadraticCurveTo(x - 2, 9 + d + (hash(Math.round(x), o.seed || 1) % 9), x - 9, 8 + d * 0.6); c.closePath(); };
    lip(6); c.fillStyle = P.grass2; c.fill(); lip(0); c.fillStyle = P.grass; c.fill();
    c.strokeStyle = Brush.a('#ffffff', P.snow ? 0.9 : 0.45); c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -2); c.lineTo(w, -2); c.stroke();
    if (P.snow) { for (let i = 0; i < w / 40; i++) { const x = R(10, w - 10), s = R(10, 26); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(x, -1.5, s, R(3, 6), 0, 3.14, 6.29); c.fill(); } }
    else { Brush.grass(c, 1, w - 1, () => 0, 9, [P.grass2, P.grass, Brush.lite(P.grass, 0.3)], (o.seed || 1) + 2); if (P.fl.length) Brush.flowers(c, 6, w - 6, () => 0, P.fl, (o.seed || 1) + 5, o.fl || 42); }
  },
  crystal(c, x, y, s, a = 0, col = '#9fe8ff') {
    c.save(); c.translate(x, y); c.rotate(a);
    for (const [dx, h, r] of [[-s * 0.34, s * 0.62, -0.3], [s * 0.36, s * 0.7, 0.28], [0, s, 0]]) { c.save(); c.translate(dx, 0); c.rotate(r); const w = s * 0.17; c.fillStyle = Brush.mix(col, '#3a2f86', 0.35); c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w, -h * 0.72); c.lineTo(0, -h); c.lineTo(w, -h * 0.72); c.lineTo(w, 0); c.closePath(); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(-w * 0.2, 0); c.lineTo(-w * 0.2, -h * 0.78); c.lineTo(0, -h); c.lineTo(w, -h * 0.72); c.lineTo(w, 0); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.65)'; c.beginPath(); c.moveTo(w * 0.35, -h * 0.1); c.lineTo(w * 0.35, -h * 0.7); c.lineTo(w * 0.65, -h * 0.64); c.lineTo(w * 0.65, -h * 0.1); c.closePath(); c.fill(); c.restore(); }
    c.restore();
  },
  // a waterfall off an island's edge that turns to mist. Origin: the lip; live (moves)
  fall(c, t, w, h, col = '#dff4ff') {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, rgbaOf(col, 0.95)); g.addColorStop(0.55, rgbaOf(col, 0.6)); g.addColorStop(1, rgbaOf(col, 0)); c.fillStyle = g;
    c.beginPath(); c.moveTo(-w / 2, 0); c.quadraticCurveTo(-w * 0.62, h * 0.5, -w * 0.95, h); c.lineTo(w * 0.95, h); c.quadraticCurveTo(w * 0.62, h * 0.5, w / 2, 0); c.closePath(); c.fill();
    c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const u = (t * (0.7 + (i % 3) * 0.16) + i * 0.37) % 1, x = (i / 8 - 0.5) * w * (0.8 + u * 0.8); c.strokeStyle = `rgba(255,255,255,${0.75 * (1 - u)})`; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, u * h); c.lineTo(x * 1.04, u * h + 22); c.stroke(); }
  },
  // a sea of cloud tops: strip w wide, tops round y, solid below. For Vista strips and the level's own cloud floor
  sea(c, w, h, y, size, pal, seed, p) {
    const R = Brush.rng(seed), n = Math.ceil(w / (size * 0.42));
    for (let row = 0; row < 3; row++) {
      const yy = y + row * size * 0.17; c.fillStyle = Brush.mix(pal.mid, pal.dark, 0.3 + row * 0.15); c.fillRect(0, yy, w, h); for (let i = 0; i < n; i++) { const x = (i + R(0, 0.9)) / n * w, s = size * R(0.6, 1.15) * (1 - row * 0.08); p(x, s, X => Brush.cloud(c, X, yy + R(0, size * 0.05), s, pal, seed * 31 + i * 7 + row * 101)); }
      const g = c.createLinearGradient(0, yy - size * 0.03, 0, yy + size * 0.24); g.addColorStop(0, Brush.a(pal.mid, 0)); g.addColorStop(1, Brush.a(pal.dark, 0.55)); c.fillStyle = g; c.fillRect(0, yy - size * 0.03, w, size * 0.27);
    }
    const g = c.createLinearGradient(0, y + size * 0.4, 0, h); g.addColorStop(0, Brush.a(pal.mid, 0.9)); g.addColorStop(1, pal.lite); c.fillStyle = g; c.fillRect(0, y + size * 0.38, w, h);
  },
  // a towering heap of cloud, lit from the upper right. Origin: its foot's middle
  tower(c, x, y, w, h, pal, seed) {
    const R = Brush.rng(seed), bl = [], n = Math.round(46 + h * 0.12);
    for (let i = 0; i < n; i++) { const u = Math.pow(R(), 0.8), wide = (1 - u * u * 0.72) * (0.86 + 0.2 * Math.sin(u * 9 + seed)), s = R(-1, 1); bl.push([x + s * wide * w * 0.42, y - u * h * 0.9, w * (0.2 - u * 0.07) * R(0.7, 1.2), Math.abs(s), u]); }
    bl.sort((a, b) => b[3] * 0.7 + b[4] * 0.6 - a[3] * 0.7 - a[4] * 0.6);
    for (const [X, Y, r, s, u] of bl) { const k = clamp((X - x) / w + 0.5, 0, 1), g = c.createRadialGradient(X + r * 0.42, Y - r * 0.5, r * 0.08, X, Y, r); g.addColorStop(0, Brush.mix(pal.mid, pal.lite, 0.45 + k * 0.4 + u * 0.15)); g.addColorStop(0.55, Brush.mix(pal.mid, pal.lite, 0.1 + k * 0.4)); g.addColorStop(1, Brush.mix(pal.dark, pal.mid, 0.3 + k * 0.45 + u * 0.15)); c.fillStyle = g; circleOn(c, X, Y, r); c.fill(); }
  },
  // a rounded temple with a gold dome (far isles). Origin: its foot's middle, s = height
  temple(c, x, y, s, pal = {}) {
    const wall = pal.wall || '#fbf0e0', roof = pal.roof || '#f0b64a', w = s * 0.62; c.save(); c.translate(x, y);
    c.fillStyle = Brush.dark(wall, 0.18); c.fillRect(-w / 2 - 4, -s * 0.08, w + 8, s * 0.08); c.fillStyle = wall; c.fillRect(-w / 2, -s * 0.5, w, s * 0.44); c.fillStyle = Brush.dark(wall, 0.2); c.fillRect(-w / 2, -s * 0.5, w * 0.3, s * 0.44);
    for (let i = 0; i < 4; i++) { const X = -w * 0.38 + i * w * 0.25; c.fillStyle = Brush.dark(wall, 0.42); rrOn(c, X - w * 0.05, -s * 0.38, w * 0.1, s * 0.3, w * 0.05); c.fill(); }
    c.fillStyle = Brush.dark(roof, 0.25); c.fillRect(-w / 2 - 5, -s * 0.54, w + 10, s * 0.05); const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, Brush.dark(roof, 0.3)); g.addColorStop(0.65, Brush.lite(roof, 0.25)); g.addColorStop(1, roof); c.fillStyle = g; c.beginPath(); c.moveTo(-w * 0.46, -s * 0.54); c.bezierCurveTo(-w * 0.62, -s * 0.8, -w * 0.12, -s * 0.84, 0, -s); c.bezierCurveTo(w * 0.12, -s * 0.84, w * 0.62, -s * 0.8, w * 0.46, -s * 0.54); c.closePath(); c.fill(); c.restore();
  },
  // a little hot-air balloon far off. Origin: its basket
  balloon(c, x, y, s, a, b) {
    c.save(); c.translate(x, y); const r = s * 0.42; c.strokeStyle = 'rgba(70,50,60,0.8)'; c.lineWidth = Math.max(0.6, s * 0.014); for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * s * 0.08, -s * 0.02); c.lineTo(q * r * 0.4, -s * 0.36); c.stroke(); }
    c.fillStyle = '#8a5a35'; rrOn(c, -s * 0.1, -s * 0.02, s * 0.2, s * 0.14, s * 0.03); c.fill(); c.fillStyle = '#c98b4e'; c.fillRect(-s * 0.11, -s * 0.03, s * 0.22, s * 0.035);
    const bag = k => { c.beginPath(); c.moveTo(-r * 0.32 * k, -s * 0.32); c.bezierCurveTo(-r * 0.75 * k, -s * 0.5, -r * 1.05 * k, -s * 0.62, -r * k, -s * 0.8); c.bezierCurveTo(-r * 0.95 * k, -s * 1.28, r * 0.95 * k, -s * 1.28, r * k, -s * 0.8); c.bezierCurveTo(r * 1.05 * k, -s * 0.62, r * 0.75 * k, -s * 0.5, r * 0.32 * k, -s * 0.32); c.closePath(); };
    [[1, a], [0.72, b], [0.42, a], [0.14, b]].forEach(([k, col]) => { bag(k); c.fillStyle = col; c.fill(); });
    c.save(); bag(1); c.clip(); const g = c.createRadialGradient(r * 0.4, -s * 0.95, 2, 0, -s * 0.75, r * 1.5); g.addColorStop(0, 'rgba(255,255,240,0.5)'); g.addColorStop(0.4, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(50,20,80,0.5)'); c.fillStyle = g; c.fillRect(-r * 1.2, -s * 1.3, r * 2.4, s); c.restore(); c.restore();
  },
  // the friend's cloud: 96 wide, its top at 0. kind: soft | storm | ice. who: 0 Pip (sprout), 1 Bo (ears): who it carries
  pad(c, kind, who, w = 96) {
    const tint = who ? '#8fbaff' : '#ffb48c', deep = who ? '#5b86e0' : '#f0784a', S = kind === 'storm', lite = S ? Brush.mix(tint, '#ffffff', 0.35) : Brush.mix(tint, '#ffffff', 0.62), mid = S ? Brush.mix(tint, '#6a6f9a', 0.42) : Brush.mix(tint, '#ffffff', 0.2), dark = S ? Brush.mix(deep, '#33365f', 0.55) : Brush.mix(deep, '#ffffff', 0.08), h = w / 2;
    if (kind === 'ice') {
      { const E = [[-h - 5, 0], [h + 5, 0], [h - 4, 19], [h - 24, 18], [h - 36, 31], [8, 23], [-6, 34], [-24, 21], [-h + 20, 27], [-h + 4, 18]]; c.lineJoin = 'round'; c.fillStyle = c.strokeStyle = Brush.dark(deep, 0.45); c.lineWidth = 3; c.beginPath(); E.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); c.stroke(); } // a dark rim, so the ice reads against snow and haze
      c.fillStyle = Brush.mix(deep, '#dff6ff', 0.34); c.beginPath(); c.moveTo(-h, 2); c.lineTo(h, 2); c.lineTo(h - 9, 15); c.lineTo(h - 26, 13); c.lineTo(h - 36, 25); c.lineTo(8, 17); c.lineTo(-6, 28); c.lineTo(-24, 15); c.lineTo(-h + 20, 21); c.lineTo(-h + 8, 13); c.closePath(); c.fill(); c.save(); c.clip();
      c.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 6; i++) { const x = -h + 12 + i * w / 6; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 9, 0); c.lineTo(x - 5, 26); c.lineTo(x - 11, 26); c.closePath(); c.fill(); } c.fillStyle = Brush.a(deep, 0.35); c.fillRect(-h, 14, w, 16); c.restore();
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-h - 3, 4); c.quadraticCurveTo(-h - 3, -3, -h + 6, -2); c.lineTo(h - 6, -2); c.quadraticCurveTo(h + 3, -3, h + 3, 4); for (let x = h; x > -h; x -= 12) c.quadraticCurveTo(x - 4, 11, x - 12, 5); c.closePath(); c.fill(); c.fillStyle = Brush.a(tint, 0.6); c.fillRect(-h + 4, 3, w - 8, 2);
    } else {
      const bl = []; const n = Math.round(w / 15); for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1; bl.push([u * (h - 10), 11 + Math.abs(u) * -1.5, 11.5 - Math.abs(u) * 2.4 + (i % 2) * 1.6]); }
      const body = (dy, k) => { c.beginPath(); for (const [x, y, r] of bl) { c.moveTo(x + r * k, y + dy); c.arc(x, y + dy, r * k, 0, 6.3); } c.rect(-h + 8, 1 + dy, w - 16, 12); };
      c.fillStyle = dark; body(4, 1.04); c.fill(); c.fillStyle = mid; body(1.5, 1); c.fill(); c.fillStyle = lite; body(-0.4, 0.8); c.fill(); c.fillStyle = Brush.a('#ffffff', S ? 0.35 : 0.95); c.beginPath(); c.moveTo(-h + 6, 3); c.quadraticCurveTo(0, -4, h - 6, 3); c.quadraticCurveTo(0, 5, -h + 6, 3); c.fill();
      if (S) { c.strokeStyle = '#ffe27a'; c.lineWidth = 2.4; c.lineJoin = 'round'; for (const x of [-h * 0.55, h * 0.5]) { c.beginPath(); c.moveTo(x + 3, 14); c.lineTo(x - 2, 21); c.lineTo(x + 2, 21); c.lineTo(x - 2, 29); c.stroke(); } }
    }
    // whose cloud it is: their ears or sprout, their face
    const y = kind === 'ice' ? 9 : 10; if (who) for (const s of [-1, 1]) { c.fillStyle = deep; circleOn(c, s * (h - 13), 0, 6); c.fill(); c.fillStyle = '#ffc4d6'; circleOn(c, s * (h - 13), 0.4, 3); c.fill(); } else { Brush.leaf(c, h - 16, 1, 13, -0.7, '#66cf87'); Brush.leaf(c, h - 16, 1, 9, -2.3, '#4fb873'); }
    c.fillStyle = Brush.dark(deep, 0.55); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 6, y, 1.7, 2.5, 0, 0, 6.3); c.fill(); } c.strokeStyle = Brush.dark(deep, 0.55); c.lineWidth = 1.4; c.lineCap = 'round'; c.beginPath(); if (S) c.arc(0, y + 6, 2.6, 3.5, 5.9); else c.arc(0, y + 1.4, 2.6, 0.4, 2.7); c.stroke(); c.fillStyle = Brush.a(deep, 0.35); for (const s of [-1, 1]) { circleOn(c, s * 11, y + 2.6, 2.4); c.fill(); }
  },
  bird(c, t, s = 1, col = '#ffffff', wing = '#cfd8ee', beak = '#ffb03a') {
    const f = Math.sin(t * 9); c.save(); c.scale(s, s); c.lineJoin = 'round'; c.fillStyle = wing; c.beginPath(); c.moveTo(-3, -1); c.quadraticCurveTo(-9, -12 * f - 5, -4 - 8, -20 * f - 2); c.quadraticCurveTo(4, -12 * f - 4, 7, 0); c.closePath(); c.fill();
    c.fillStyle = col; c.beginPath(); c.ellipse(0, 1, 13, 6.4, -0.06, 0, 6.3); c.fill(); c.beginPath(); c.moveTo(-11, 1); c.lineTo(-22, -4); c.lineTo(-19, 4); c.closePath(); c.fill(); circleOn(c, 13, -3.4, 5); c.fill(); c.fillStyle = beak; c.beginPath(); c.moveTo(17, -4.6); c.lineTo(25, -2.6); c.lineTo(17, -1); c.closePath(); c.fill(); c.fillStyle = '#2a2140'; circleOn(c, 14.4, -4.4, 1.1); c.fill();
    c.fillStyle = tMix(col, wing, 0.35); c.beginPath(); c.moveTo(-4, 0); c.quadraticCurveTo(-7, -13 * f, -1, -22 * f); c.quadraticCurveTo(9, -10 * f, 7, 1); c.closePath(); c.fill(); c.restore();
  },
};
KEPT.push(SkyVista.cache);
