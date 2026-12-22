/* Pip & Bo - World 39 Crystal Caverns: the painted caves (Dec 2026). Loads after cave-kit.js, before the levels.

   Everything is on CAVE.art (A below). The painters take a canvas `c`, paint a finished thing from a seed and are meant to be
   kept in pictures (Lens.pic, a Crag's `grow`, a backdrop layer), never called every frame. The live ones say so.
     A.crystal(c, x, y, h, ang, col, seed, o)   one big facetted crystal from its base at x, y, leaning ang; o.w (width / h), o.dim 0..1
     A.bunch(c, x, y, s, col, seed, o)          a fan of crystals, s = the tallest; o.n, o.spread, o.lean
     A.stalactite(c, x, y, len, w, pal, seed)   hanging from y (len < 0: standing up)
     A.floor(c, w, h, f, pal, seed)             cave rock below the line f;  A.roof(c, w, f, pal, seed) above it. pal { lit, mid, dark, rim }
     A.wall(c, w, h, pal, seed)                 a sheet of rock with torn sides, to stand between two caves
     A.column(c, x, y0, y1, w, pal, seed)       a dripstone pillar from floor to ceiling
     A.shroom(c, x, y, s, pal, seed)            a giant glow-mushroom; pal { cap, gill, stem, kind 0..2 }; returns { x, top, w, hem } of its cap
     A.trestle / A.lantern / A.cart / A.wheel   the old mine's timber and iron
     A.front(name, camX, up, z)                 its blurred things close to the glass, over the level
     A.scene(name, camX, up, z)                 a painted backdrop (below) for a level with its own camera: camX the picture's left
                                                edge in the level, up how far it has climbed, z its zoom
   Backdrops: 'c39mine' timber galleries, 'c39crystal' the Crystal Cavern, 'c39grove' the glow-mushroom wood, 'c39deep' the
     fire under the world, 'c39hall' the golem's hall.
   Live:
     A.worm(st, ...)     see "the worm" below: A.wormHead(x, y, r, t, o), A.wormBody(path, r, t, o)
     A.glow(x, y, r, col, a)   a soft light painted with lighter (only for small things; lamps are Lumen.lamp)
     A.gem(x, y, r, t, col)    a turning cut gem to pick up
     A.springShroom(key, s, pal, seed, squash, k)   a glow-mushroom to bounce on, its cap's middle at 0, 0; squash = A.spring(t0, now) */
'use strict';

(() => {
  const K = CAVE, TAU = Math.PI * 2, B = Brush, A = (K.art = {});
  const mix = B.mix, lite = B.lite, a_ = B.a, dk = (c, t) => tMix(c, '#071018', t);
  A.GEM = { teal: '#3fe0cf', gold: '#ffc94d', rose: '#ff7fa8', ice: '#bfeaff', green: '#7fe36c', amber: '#ff9f43', blue: '#5aa8ff' };
  A.GEMS = ['teal', 'gold', 'rose', 'ice', 'green', 'amber', 'blue'].map(k => A.GEM[k]);
  // cave rock by place: lit side, body, dark, rim light
  A.ROCK = {
    mine: { lit: '#8d7a66', mid: '#5c4f49', dark: '#241f28', rim: '#ffcf8a' }, crystal: { lit: '#5f93a0', mid: '#35596a', dark: '#0f2233', rim: '#9ff5ea' },
    grove: { lit: '#5c8f7c', mid: '#2f5a55', dark: '#0d2329', rim: '#b9ffd0' }, deep: { lit: '#8c5a50', mid: '#553440', dark: '#1c1220', rim: '#ffb066' }, hall: { lit: '#8fa0a0', mid: '#53666e', dark: '#16222c', rim: '#c8fff4' },
  };

  /* ---------- crystals ---------- */
  A.crystal = (c, x, y, h, ang, col, seed = 1, o = {}) => {
    const R = B.rng(seed + 3), w = h * (o.w || R(0.24, 0.34)), dim = o.dim || 0, base = dim ? mix(col, '#0c2030', dim) : col;
    const tip = h * R(0.2, 0.3), sk = R(-0.16, 0.16) * w, l = -w / 2, r = w / 2, m1 = R(-0.24, -0.08) * w, m2 = R(0.16, 0.32) * w, top = -h, sh = -h + tip, d = [R(-0.05, 0.05), R(0, 0.08), R(-0.04, 0.06), R(0, 0.1)].map(v => v * h);
    const poly = (pts, f) => { c.fillStyle = f; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); };
    const g = (a, b, k0, k1) => { const q = c.createLinearGradient(0, 0, 0, -h); q.addColorStop(0, a); q.addColorStop(k0 || 0.4, mix(a, b, 0.45)); q.addColorStop(k1 || 1, b); return q; };
    c.save(); c.translate(x, y); c.rotate(ang || 0); c.lineJoin = 'round';
    // three long faces, dark to light, and their tips
    poly([[l, 0], [l, sh + d[0]], [m1, sh + d[1]], [m1, 0]], g(dk(base, 0.72), mix(base, '#123048', 0.35)));
    poly([[m1, 0], [m1, sh + d[1]], [m2, sh + d[2]], [m2, 0]], g(dk(base, 0.56), lite(base, 0.12)));
    poly([[m2, 0], [m2, sh + d[2]], [r, sh + d[3]], [r, 0]], g(dk(base, 0.62), mix(base, '#1b4a68', 0.16)));
    poly([[l, sh + d[0]], [sk, top], [m1, sh + d[1]]], mix(base, '#16384e', 0.3)); poly([[m1, sh + d[1]], [sk, top], [m2, sh + d[2]]], lite(base, 0.42)); poly([[m2, sh + d[2]], [sk, top], [r, sh + d[3]]], lite(base, 0.08));
    // what hangs inside: veils, a bright core, a few flaws
    c.save(); c.beginPath(); for (const p of [[l, 0], [l, sh + d[0]], [sk, top], [r, sh + d[3]], [r, 0]]) c.lineTo(p[0], p[1]); c.closePath(); c.clip(); c.globalCompositeOperation = 'lighter';
    const q = c.createRadialGradient(m2 * 0.3, -h * 0.55, 0, m2 * 0.3, -h * 0.55, h * 0.5); q.addColorStop(0, a_(lite(base, 0.35), 0.42 * (1 - dim))); q.addColorStop(1, a_(base, 0)); c.fillStyle = q; c.fillRect(l, -h, w, h);
    for (let i = 0; i < 5; i++) { const yy = -h * R(0.15, 0.85), ww = w * R(0.12, 0.3), xx = R(l, r - ww); c.fillStyle = a_('#ffffff', R(0.05, 0.16) * (1 - dim * 0.7)); c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + ww, yy - h * R(0.05, 0.12)); c.lineTo(xx + ww * R(0.6, 1), yy - h * R(0.14, 0.28)); c.lineTo(xx + ww * 0.1, yy - h * R(0.08, 0.16)); c.closePath(); c.fill(); }
    c.restore();
    // the edges catch the light
    const edge = (pts, al, lw) => { c.strokeStyle = a_('#ffffff', al * (1 - dim * 0.75)); c.lineWidth = Math.max(0.6, lw); c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); };
    c.lineCap = 'round'; edge([[m1, -h * 0.12], [m1, sh + d[1]], [sk, top]], 0.55, w * 0.035); edge([[m2, -h * 0.1], [m2, sh + d[2]], [sk, top]], 0.8, w * 0.05); edge([[m1, sh + d[1]], [m2, sh + d[2]], [r, sh + d[3]]], 0.45, w * 0.03); edge([[r - w * 0.02, -h * 0.25], [r - w * 0.02, sh + d[3]], [sk, top]], 0.35, w * 0.03);
    edge([[l, sh + d[0]], [m1, sh + d[1]]], 0.25, w * 0.025);
    c.strokeStyle = a_(dk(base, 0.8), 0.55); c.lineWidth = Math.max(0.7, w * 0.035); c.beginPath(); c.moveTo(l, 0); c.lineTo(l, sh + d[0]); c.lineTo(sk, top); c.stroke();
    c.restore();
  };
  A.bunch = (c, x, y, s, col, seed = 1, o = {}) => {
    const R = B.rng(seed + 7), n = o.n || R.int(5, 8), sp = o.spread === undefined ? 0.95 : o.spread, L = [];
    for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, k = 1 - Math.abs(u) * 0.52 - R(0, 0.22); L.push([x + u * s * 0.34 + R(-3, 3), s * Math.max(0.24, k), u * sp * 0.62 + R(-0.1, 0.1) + (o.lean || 0), R.int(1, 9999)]); }
    if (o.halo !== 0) { const g = c.createRadialGradient(x, y - s * 0.4, 0, x, y - s * 0.4, s * 1.15); g.addColorStop(0, a_(col, 0.3 * (o.halo || 1) * (1 - (o.dim || 0)))); g.addColorStop(1, a_(col, 0)); c.fillStyle = g; c.fillRect(x - s * 1.2, y - s * 1.6, s * 2.4, s * 2.4); }
    L.sort((p, q) => p[1] - q[1]).reverse(); const big = L.slice(0, Math.ceil(n * 0.4)), small = L.slice(big.length);
    for (const p of [...big, ...small]) A.crystal(c, p[0], y + s * 0.05, p[1], p[2], R() < 0.18 && o.alt ? o.alt : col, p[3], { dim: o.dim });
  };
  // a stone that hangs or stands, ringed by a thousand years of drips
  A.stalactite = (c, x, y, len, w, pal, seed = 1) => {
    const R = B.rng(seed + 13), d = Math.sign(len), L = Math.abs(len), n = Math.max(6, Math.round(L / 9)), bend = R(-0.12, 0.12) * w, pt = [];
    for (let i = 0; i <= n; i++) { const u = i / n; pt.push([u * L * d, w * 0.5 * Math.pow(1 - u, 0.72) * (1 + (i % 2 ? 0.09 : -0.05) + R(-0.05, 0.05)) + (u < 1 ? 0.8 : 0), bend * u * u]); }
    c.save(); c.translate(x, y); c.beginPath(); pt.forEach((p, i) => { const a = -p[1] * (i ? 1 : 1.35) + p[2]; i ? c.lineTo(a, p[0]) : c.moveTo(a, p[0] - d * 5); }); for (let i = n; i >= 0; i--) c.lineTo(pt[i][1] * (i ? 1 : 1.35) + pt[i][2], pt[i][0] - (i ? 0 : d * 5)); c.closePath();
    const g = c.createLinearGradient(-w * 0.55, 0, w * 0.55, 0); g.addColorStop(0, pal.dark); g.addColorStop(0.42, pal.mid); g.addColorStop(0.72, pal.lit); g.addColorStop(0.9, pal.mid); g.addColorStop(1, dk(pal.mid, 0.4)); c.fillStyle = g; c.fill(); c.save(); c.clip();
    for (let i = 1; i < n; i++) { const p = pt[i]; c.strokeStyle = a_(i & 1 ? pal.dark : lite(pal.lit, 0.25), 0.2 * Math.min(1, i / n * 3)); c.lineWidth = R(0.8, 2.2); c.beginPath(); c.ellipse(p[2], p[0], p[1] * 1.05, p[1] * 0.26, 0, 0, Math.PI); c.stroke(); }
    const f = c.createLinearGradient(0, 0, 0, len); f.addColorStop(0, a_(pal.mid, 0.85)); f.addColorStop(0.3, a_(pal.dark, 0.18)); f.addColorStop(1, a_(pal.rim, 0.34)); c.fillStyle = f; c.fillRect(-w, Math.min(0, len) - 6, w * 2, L + 12); c.restore();
    c.strokeStyle = a_(pal.rim, 0.5); c.lineWidth = Math.max(0.8, w * 0.045); c.beginPath(); for (let i = 1; i < n; i++) c.lineTo(pt[i][1] * 0.9 + pt[i][2], pt[i][0]); c.stroke(); c.restore();
  };

  /* ---------- rock ---------- */
  // planes of broken rock inside a clip: big ones first, each with a lit upper right side
  const planes = (c, x0, y0, x1, y1, pal, seed, n) => {
    const R = B.rng(seed + 31);
    for (let i = 0; i < n; i++) {
      const s = R(16, 74) * (1 - i / n * 0.6), x = R(x0, x1), y = R(y0, y1), m = R.int(5, 7), ro = R(0, 6), P = []; for (let k = 0; k < m; k++) { const q = ro + k / m * TAU; P.push([x + Math.cos(q) * s * R(0.6, 1.05), y + Math.sin(q) * s * R(0.75, 1.3)]); }
      const up = R() < 0.5; const g = c.createLinearGradient(x + s * 0.6, y - s, x - s * 0.4, y + s); g.addColorStop(0, a_(up ? pal.lit : pal.mid, R(0.2, 0.42))); g.addColorStop(1, a_(pal.dark, R(0.16, 0.4))); c.fillStyle = g; c.beginPath(); P.forEach((p, k) => (k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill();
      if (R() < 0.6) { c.strokeStyle = a_(pal.rim, R(0.06, 0.2)); c.lineWidth = R(0.8, 1.8); c.beginPath(); c.moveTo(P[m - 1][0], P[m - 1][1]); c.lineTo(P[0][0], P[0][1]); c.lineTo(P[1][0], P[1][1]); c.stroke(); }
      if (R() < 0.3) { c.strokeStyle = a_(pal.dark, 0.5); c.lineWidth = R(0.8, 2); c.beginPath(); c.moveTo(P[2][0], P[2][1]); c.lineTo(x + R(-6, 6), y + R(-6, 6)); c.lineTo(P[3][0], P[3][1] + s * 0.5); c.stroke(); }
    }
  };
  const under = (c, w, h, f, pal, seed, dir) => {
    const s = 9; c.save(); c.beginPath(); c.moveTo(-20, dir > 0 ? h + 30 : -900); for (let x = -20; x <= w + 20; x += s) c.lineTo(x, f(x) + Math.sin(x * 0.19 + seed) * 2.6 + Math.sin(x * 0.071 + seed * 2) * 4); c.lineTo(w + 20, dir > 0 ? h + 30 : -900); c.closePath();
    let lo = 1e9, hi = -1e9; for (let x = 0; x <= w; x += 30) { const y = f(x); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    const y0 = dir > 0 ? lo : hi, y1 = dir > 0 ? h : Math.min(0, hi - 330), g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, pal.mid); g.addColorStop(0.45, mix(pal.mid, pal.dark, 0.55)); g.addColorStop(1, pal.dark); c.fillStyle = g; c.fill(); c.clip();
    // (rock that repeats every w px: what crosses an end is painted at both)
    const n = Math.round(w * Math.abs(y1 - y0) / 5200); planes(c, 0, Math.min(y0, y1) - 10, w, Math.max(y0, y1), pal, seed, n);
    for (let k = 0; k < 4; k++) { c.strokeStyle = a_(pal.rim, [0.05, 0.09, 0.16, 0.5][k]); c.lineWidth = [30, 17, 8, 2.4][k]; c.beginPath(); for (let x = -20; x <= w + 20; x += s) c.lineTo(x, f(x) + Math.sin(x * 0.19 + seed) * 2.6 + Math.sin(x * 0.071 + seed * 2) * 4); c.stroke(); }
    c.restore();
  };
  // a sheet of rock from 0, 0 to w, h with torn left and right sides (the wall between two caves)
  A.wall = (c, w, h, pal, seed = 1) => {
    const R = B.rng(seed + 17), L = [], Q = []; for (let i = 0; i <= 14; i++) { L.push([R(4, 70) + Math.abs(i - 7) * -4 + 24, i / 14 * h]); Q.push([w - R(4, 70) + Math.abs(i - 7) * 4 - 24, i / 14 * h]); }
    const P = () => { c.beginPath(); L.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); for (let i = 14; i >= 0; i--) c.lineTo(Q[i][0], Q[i][1]); c.closePath(); };
    c.save(); const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, pal.dark); g.addColorStop(0.5, mix(pal.mid, pal.dark, 0.45)); g.addColorStop(1, pal.dark); c.fillStyle = g; P(); c.fill(); c.clip(); planes(c, 0, 0, w, h, pal, seed, Math.round(w * h / 3600));
    for (let i = 0; i < 7; i++) { let x = R(0, w), y = R(0, h); c.strokeStyle = a_(pal.dark, 0.6); c.lineWidth = R(2, 5); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += R(-40, 40); y += R(20, 60); c.lineTo(x, y); } c.stroke(); }
    for (const [k, lw] of [[0.1, 26], [0.2, 12], [0.6, 3]]) { c.strokeStyle = a_(pal.rim, k); c.lineWidth = lw; P(); c.stroke(); } c.restore();
  };
  A.floor = (c, w, h, f, pal, seed = 1) => under(c, w, h, f, pal, seed, 1);
  A.roof = (c, w, f, pal, seed = 1) => under(c, w, 0, f, pal, seed, -1);
  A.column = (c, x, y0, y1, w, pal, seed = 1) => {
    const R = B.rng(seed + 41), n = 26, L = [], P = [], h = y1 - y0; for (let i = 0; i <= n; i++) { const u = i / n, k = 0.42 + Math.pow(Math.abs(u - 0.52) * 2, 2.1) * 0.72; L.push(-w * 0.5 * k * R(0.9, 1.1)); P.push(w * 0.5 * k * R(0.9, 1.1)); }
    c.save(); c.translate(x, y0); c.beginPath(); L.forEach((v, i) => (i ? c.lineTo(v, i / n * h) : c.moveTo(v * 1.25, 0))); for (let i = n; i >= 0; i--) c.lineTo(P[i], i / n * h); c.closePath();
    const g = c.createLinearGradient(-w * 0.55, 0, w * 0.55, 0); g.addColorStop(0, pal.dark); g.addColorStop(0.4, pal.mid); g.addColorStop(0.7, pal.lit); g.addColorStop(0.88, pal.mid); g.addColorStop(1, pal.dark); c.fillStyle = g; c.fill(); c.clip();
    for (let i = 0; i < 16; i++) { const u = R(-0.5, 0.5); c.strokeStyle = a_(R() < 0.5 ? pal.dark : lite(pal.lit, 0.2), R(0.12, 0.34)); c.lineWidth = R(1, 5); c.beginPath(); for (let k = 0; k <= n; k += 2) c.lineTo(u * w * (0.42 + Math.pow(Math.abs(k / n - 0.52) * 2, 2.1) * 0.72) * 1.8 + Math.sin(k + i) * 1.6, k / n * h); c.stroke(); }
    for (let i = 1; i < n; i++) { const m = R.int(3, 5), W0 = P[i] - L[i], y = (i + R(-0.3, 0.3)) / n * h; for (let k = 0; k < m; k++) { if (R() < 0.45) continue; const xx = L[i] + (k + 0.5) / m * W0, ww = W0 / m * R(0.8, 1.2), dd = R(0.03, 0.09) * h; const q = c.createLinearGradient(0, y, 0, y + dd); q.addColorStop(0, a_(lite(pal.lit, 0.12), 0.34)); q.addColorStop(1, a_(pal.mid, 0)); c.fillStyle = q; c.beginPath(); c.moveTo(xx - ww / 2, y); c.quadraticCurveTo(xx, y - w * 0.05, xx + ww / 2, y); c.quadraticCurveTo(xx + ww * 0.3, y + dd * 0.7, xx, y + dd); c.quadraticCurveTo(xx - ww * 0.3, y + dd * 0.7, xx - ww / 2, y); c.fill(); c.strokeStyle = a_(pal.dark, 0.22); c.lineWidth = 1.4; c.beginPath(); c.moveTo(xx - ww / 2, y + 2); c.quadraticCurveTo(xx - ww * 0.3, y + dd * 0.7, xx, y + dd); c.stroke(); } }
    c.strokeStyle = a_(pal.rim, 0.4); c.lineWidth = Math.max(1, w * 0.022); c.beginPath(); P.forEach((v, i) => c.lineTo(v - w * 0.02, i / n * h)); c.stroke(); c.restore();
  };

  /* ---------- the glow-mushroom wood ---------- */
  A.shroom = (c, x, y, s, pal = {}, seed = 1) => {
    const R = B.rng(seed + 51), cap = pal.cap || '#1f9f92', gill = pal.gill || '#b9ffe6', stem = pal.stem || '#4f8a80', kind = pal.kind === undefined ? seed % 3 : pal.kind; // (0 a dome, 1 a wide parasol, 2 a tall bell)
    const w = s * [R(0.62, 0.78), R(0.85, 1.1), R(0.42, 0.54)][kind], ch = w * [R(0.42, 0.52), R(0.24, 0.32), R(0.85, 1.05)][kind], lean = R(-0.14, 0.14) * s, tx = x + lean, ty = y - s + (kind === 2 ? ch * 0.5 : 0), sw = s * R(0.045, 0.07), gy = ch * (kind === 2 ? 0.08 : 0.14);
    // the stem: a soft tube lit from its own cap
    let g = c.createLinearGradient(x - sw * 1.4, 0, x + sw * 1.6, 0); g.addColorStop(0, dk(stem, 0.55)); g.addColorStop(0.5, stem); g.addColorStop(0.82, lite(stem, 0.4)); g.addColorStop(1, dk(stem, 0.3)); c.fillStyle = g;
    c.beginPath(); c.moveTo(x - sw * 2, y + 6); c.bezierCurveTo(x - sw * 0.8, y - s * 0.2, tx - sw * 1.1, y - s * 0.5, tx - sw * 0.85, ty); c.lineTo(tx + sw * 0.85, ty); c.bezierCurveTo(tx + sw * 1.1, y - s * 0.5, x + sw * 0.9, y - s * 0.2, x + sw * 2, y + 6); c.closePath(); c.fill();
    c.save(); c.clip(); for (let i = 0; i < 8; i++) { c.strokeStyle = a_(R() < 0.5 ? dk(stem, 0.6) : gill, R(0.12, 0.3)); c.lineWidth = R(0.7, 2); const u = R(-0.9, 0.9); c.beginPath(); c.moveTo(x + u * sw * 1.8, y + 4); c.quadraticCurveTo(x + u * sw + lean * 0.4, y - s * 0.5, tx + u * sw * 0.8, ty); c.stroke(); }
    g = c.createLinearGradient(0, ty, 0, ty + s * 0.62); g.addColorStop(0, a_(gill, 0.95)); g.addColorStop(0.4, a_(gill, 0.34)); g.addColorStop(1, a_(gill, 0)); c.fillStyle = g; c.fillRect(x - s, ty, s * 2, s * 0.62); c.restore();
    // a torn skirt, but for the bells
    if (kind !== 2) { const ry = ty + s * 0.13; c.fillStyle = mix(stem, gill, 0.55); c.beginPath(); c.moveTo(tx - sw * 0.95, ry); c.lineTo(tx + sw * 0.95, ry); for (let i = 0; i <= 6; i++) { const u = 1 - i / 3; c.lineTo(tx + u * sw * 2.1, ry + sw * (i & 1 ? 1.9 : 1.3)); } c.closePath(); c.fill(); c.strokeStyle = a_(dk(stem, 0.5), 0.4); c.lineWidth = 1; c.stroke(); }
    // the lit gills under it
    c.save(); c.beginPath(); c.ellipse(tx, ty + gy * 0.4, w * 0.5, gy * 1.5 + w * 0.04, 0, 0, TAU); g = c.createRadialGradient(tx, ty + gy, sw * 0.4, tx, ty + gy * 0.5, w * 0.5); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, lite(gill, 0.25)); g.addColorStop(0.8, mix(gill, cap, 0.25)); g.addColorStop(1, mix(cap, gill, 0.3)); c.fillStyle = g; c.fill(); c.clip();
    const ng = Math.round(clamp(w / 4, 20, 60)); for (let i = 0; i < ng; i++) { const q = i / ng * TAU; c.strokeStyle = a_(dk(cap, 0.35), 0.4); c.lineWidth = Math.max(0.7, w * 0.006); c.beginPath(); c.moveTo(tx + Math.cos(q) * sw * 1.1, ty + gy * 0.6 + Math.sin(q) * sw * 0.4); c.lineTo(tx + Math.cos(q) * w * 0.52, ty + gy * 0.4 + Math.sin(q) * (gy * 1.5 + w * 0.05)); c.stroke(); } c.restore();
    // the cap: light shows through its hem
    const top = ty - ch, k1 = [0.78, 0.55, 0.62][kind], k2 = [0.98, 1, 1][kind], kx = [0.24, 0.3, 0.1][kind];
    const edge = () => { c.beginPath(); c.moveTo(tx - w * 0.51, ty + gy * 0.5); c.bezierCurveTo(tx - w * 0.5, ty - ch * k1, tx - w * kx, ty - ch * k2, tx, top); c.bezierCurveTo(tx + w * kx, ty - ch * k2, tx + w * 0.5, ty - ch * k1, tx + w * 0.51, ty + gy * 0.5); };
    edge(); const nh = 9; for (let i = 1; i <= nh; i++) { const u = 0.51 - i / nh * 1.02; c.quadraticCurveTo(tx + (u + 0.056) * w, ty + gy * (1.9 - Math.abs(u) * 2), tx + u * w, ty + gy * (1 - Math.abs(u) * 0.9)); } c.closePath();
    g = c.createLinearGradient(tx + w * 0.2, top, tx - w * 0.14, ty + gy); g.addColorStop(0, lite(cap, 0.34)); g.addColorStop(0.3, cap); g.addColorStop(0.72, dk(cap, 0.34)); g.addColorStop(1, mix(cap, gill, 0.3)); c.fillStyle = g; c.fill(); c.save(); c.clip();
    for (let i = 0; i < 16; i++) { const u = i / 15 * 2 - 1; c.strokeStyle = a_(i & 1 ? dk(cap, 0.5) : lite(cap, 0.4), 0.13); c.lineWidth = w * 0.02; c.beginPath(); c.moveTo(tx + u * w * 0.08, top); c.quadraticCurveTo(tx + u * w * 0.46, ty - ch * 0.75, tx + u * w * 0.52, ty + gy); c.stroke(); }
    g = c.createLinearGradient(0, ty - ch * 0.32, 0, ty + gy); g.addColorStop(0, a_(gill, 0)); g.addColorStop(1, a_(gill, 0.6)); c.fillStyle = g; c.fillRect(tx - w, ty - ch * 0.32, w * 2, ch * 0.32 + gy * 2);
    for (let i = 0; i < 15; i++) { const u = R(-0.46, 0.46), v = R(0.12, 0.95) * (1 - u * u * 3.2), r = w * R(0.008, 0.034) * (1.1 - Math.abs(u)); if (v < 0.05) continue; const px = tx + u * w, py = ty - v * ch; const q = c.createRadialGradient(px, py, 0, px, py, r * 3.2); q.addColorStop(0, a_(gill, 0.6)); q.addColorStop(1, a_(gill, 0)); c.fillStyle = q; c.fillRect(px - r * 4, py - r * 4, r * 8, r * 8); c.fillStyle = lite(gill, 0.5); c.beginPath(); c.ellipse(px, py, r, r * 0.72, u * 0.9, 0, TAU); c.fill(); }
    c.fillStyle = a_('#ffffff', 0.16); c.beginPath(); c.ellipse(tx + w * 0.17, ty - ch * 0.74, w * 0.12, ch * 0.09, 0.4, 0, TAU); c.fill(); c.restore();
    c.strokeStyle = a_(lite(cap, 0.6), 0.6); c.lineWidth = Math.max(0.8, s * 0.007); c.beginPath(); c.moveTo(tx + w * 0.505, ty + gy * 0.4); c.bezierCurveTo(tx + w * 0.5, ty - ch * k1, tx + w * kx, ty - ch * k2, tx, top); c.stroke();
    return { x: tx, top, w, hem: ty };
  };
  // soft light under a mushroom or round a lantern, painted in
  const halo = (c, x, y, r, col, al) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, a_(col, al)); g.addColorStop(0.4, a_(col, al * 0.35)); g.addColorStop(1, a_(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  A.halo = halo;

  /* ---------- the old mine ---------- */
  A.lantern = (c, x, y, s, lit = true) => {
    if (lit) halo(c, x, y + s * 0.5, s * 3.4, '#ffbe5a', 0.5);
    c.strokeStyle = '#2b2420'; c.lineWidth = s * 0.08; c.beginPath(); c.arc(x, y + s * 0.08, s * 0.2, Math.PI, 0); c.stroke();
    c.fillStyle = '#3a312c'; rrOn(c, x - s * 0.26, y + s * 0.08, s * 0.52, s * 0.16, s * 0.05); c.fill(); rrOn(c, x - s * 0.3, y + s * 0.82, s * 0.6, s * 0.16, s * 0.05); c.fill();
    const g = c.createRadialGradient(x, y + s * 0.55, 0, x, y + s * 0.55, s * 0.4); g.addColorStop(0, lit ? '#fffbe0' : '#6a6a70'); g.addColorStop(0.5, lit ? '#ffd261' : '#4a4a55'); g.addColorStop(1, lit ? '#f08a2c' : '#34343e'); c.fillStyle = g; rrOn(c, x - s * 0.21, y + s * 0.23, s * 0.42, s * 0.6, s * 0.1); c.fill();
    c.strokeStyle = '#2b2420'; c.lineWidth = s * 0.05; for (const u of [-0.21, 0, 0.21]) { c.beginPath(); c.moveTo(x + u * s, y + s * 0.22); c.lineTo(x + u * s, y + s * 0.84); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(x + s * 0.1, y + s * 0.3, s * 0.04, s * 0.4);
  };
  A.trestle = (c, x, y, w, h, seed = 1, o = {}) => {
    const R = B.rng(seed + 61), wood = o.wood || '#8a5e3a', t = o.t || Math.max(8, w * 0.085);
    B.beam(c, x - w / 2 - t * 0.2, y - h * 0.98 + t * 0.6, x - w / 2 + t * R(-0.3, 0.1), y + 4, t, dk(wood, 0.12), seed); B.beam(c, x + w / 2 + t * 0.2, y - h * 0.98 + t * 0.6, x + w / 2 - t * R(-0.3, 0.1), y + 4, t, wood, seed + 1);
    B.beam(c, x - w / 2 + t, y - h + t * 3.6, x - w / 2 + t * 3.4, y - h + t * 0.9, t * 0.6, dk(wood, 0.2), seed + 3); B.beam(c, x + w / 2 - t, y - h + t * 3.6, x + w / 2 - t * 3.4, y - h + t * 0.9, t * 0.6, dk(wood, 0.1), seed + 4);
    B.beam(c, x - w / 2 - t * 1.4, y - h + t * 0.5 + R(-2, 2), x + w / 2 + t * 1.4, y - h + t * 0.5 + R(-2, 2), t * 1.15, lite(wood, 0.06), seed + 2);
    c.fillStyle = '#2a2522'; for (const u of [-1, 1]) for (const v of [0.25, 0.8]) { circleOn(c, x + u * w / 2, y - h + t * v, t * 0.1); c.fill(); }
  };
  A.wheel = (c, x, y, r, seed = 1) => {
    c.save(); c.translate(x, y); c.lineCap = 'round'; for (const [q, col] of [[r * 0.13, '#241c1a'], [r * 0.09, '#6b5142'], [r * 0.03, '#a98a6a']]) { c.strokeStyle = col; c.lineWidth = q; circleOn(c, 0, 0, r * 0.94); c.stroke(); }
    for (let i = 0; i < 8; i++) { c.save(); c.rotate(i / 8 * TAU + seed); for (const [q, col] of [[0.075, '#241c1a'], [0.045, '#7a5c46']]) { c.strokeStyle = col; c.lineWidth = r * q; c.beginPath(); c.moveTo(0, r * 0.1); c.lineTo(0, r * 0.9); c.stroke(); } c.restore(); }
    c.fillStyle = '#4a3a30'; circleOn(c, 0, 0, r * 0.16); c.fill(); c.fillStyle = '#b89a78'; circleOn(c, r * 0.03, -r * 0.03, r * 0.07); c.fill(); c.restore();
  };
  // an ore cart, wheels on y: iron tub, rivets, rust, a heap of what it carries
  A.cart = (c, x, y, s, o = {}) => {
    const w = s, h = s * 0.5, wr = s * 0.13, top = y - wr * 1.7 - h; c.save(); c.translate(x, 0);
    if (o.load) for (let i = 0; i < 7; i++) A.crystal(c, (i - 3) * w * 0.12, top + h * 0.3, s * (0.3 + (i * 37 % 10) / 40), (i - 3) * 0.17, o.load[i % o.load.length], i + 3);
    const P = () => { c.beginPath(); c.moveTo(-w * 0.52, top); c.lineTo(w * 0.52, top); c.lineTo(w * 0.4, top + h); c.quadraticCurveTo(0, top + h * 1.12, -w * 0.4, top + h); c.closePath(); };
    let g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, '#33292c'); g.addColorStop(0.35, '#6c5a56'); g.addColorStop(0.72, '#a08778'); g.addColorStop(1, '#5a4a47'); c.fillStyle = g; P(); c.fill(); c.save(); P(); c.clip();
    const R = B.rng(77); for (let i = 0; i < 26; i++) { c.fillStyle = a_(R() < 0.6 ? '#b8622e' : '#2a2024', R(0.12, 0.34)); c.beginPath(); c.ellipse(R(-w / 2, w / 2), R(top, top + h), R(3, w * 0.11), R(2, w * 0.06), 0, 0, TAU); c.fill(); }
    g = c.createLinearGradient(0, top, 0, top + h); g.addColorStop(0, 'rgba(255,230,190,0.18)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,8,16,0.55)'); c.fillStyle = g; c.fillRect(-w, top, w * 2, h * 1.2);
    for (const u of [-0.3, 0, 0.3]) { c.strokeStyle = 'rgba(20,14,18,0.55)'; c.lineWidth = s * 0.02; c.beginPath(); c.moveTo(u * w * 1.1, top); c.lineTo(u * w * 0.9, top + h * 1.1); c.stroke(); } c.restore();
    c.fillStyle = '#7d6a62'; rrOn(c, -w * 0.56, top - s * 0.045, w * 1.12, s * 0.09, s * 0.03); c.fill(); c.fillStyle = 'rgba(255,236,205,0.5)'; c.fillRect(-w * 0.54, top - s * 0.04, w * 1.08, s * 0.016);
    for (let i = 0; i < 9; i++) { c.fillStyle = '#2a2226'; circleOn(c, (i / 8 - 0.5) * w * 1.02, top + s * 0.005, s * 0.013); c.fill(); }
    c.fillStyle = '#2a2226'; rrOn(c, -w * 0.42, y - wr * 1.9, w * 0.84, wr * 0.75, 3); c.fill();
    if (!o.noWheels) for (const u of [-0.27, 0.27]) A.cartWheel(c, u * w, y - wr, wr, 0); c.restore();
  };
  A.cartWheel = (c, x, y, r, a) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#1d181c'; circleOn(c, 0, 0, r); c.fill(); c.strokeStyle = '#8d7b72'; c.lineWidth = r * 0.16; circleOn(c, 0, 0, r * 0.86); c.stroke(); c.strokeStyle = '#6a5a55'; c.lineWidth = r * 0.16; for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, r * 0.8); c.stroke(); } c.fillStyle = '#c8b19a'; circleOn(c, 0, 0, r * 0.22); c.fill(); c.restore(); };
  // rails on sleepers along y = f(x)
  A.rails = (c, x0, x1, f, s = 1) => {
    for (let x = Math.ceil(x0 / 26) * 26; x < x1; x += 26) { const y = f(x), a = Math.atan2(f(x + 6) - f(x - 6), 12); c.save(); c.translate(x, y + 5 * s); c.rotate(a); c.fillStyle = '#2b1e1a'; rrOn(c, -7, -2, 15, 9 * s, 2); c.fill(); c.fillStyle = (hash(x, 7) & 1) ? '#7b5536' : '#6a472e'; rrOn(c, -7, -3, 14, 7 * s, 2); c.fill(); c.fillStyle = 'rgba(255,226,180,0.28)'; c.fillRect(-6, -3, 12, 1.2); c.restore(); }
    for (const [o, w, col] of [[1.5, 5.5, '#1d1a20'], [0, 4, '#8f8a90'], [-1.2, 1.4, '#e9e4e0']]) { c.strokeStyle = col; c.lineWidth = w * s; c.beginPath(); for (let x = x0; x <= x1 + 8; x += 8) c.lineTo(x, f(x) + o * s); c.stroke(); }
  };

  /* ---------- small live things ---------- */
  A.glow = (x, y, r, col, al = 0.5) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const sp = artSprite('c39glow' + col, 128, 128, 64, 64, c => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 64); g.addColorStop(0, a_(col, 0.9)); g.addColorStop(0.3, a_(col, 0.34)); g.addColorStop(1, a_(col, 0)); c.fillStyle = g; c.fillRect(-64, -64, 128, 128); }); ctx.globalAlpha *= al; ctx.drawImage(sp, x - r, y - r, r * 2, r * 2); ctx.restore(); };
  // a cut gem: it turns by sliding its facets; a twinkle now and then
  A.gem = (x, y, r, t, col = A.GEM.gold, o = {}) => {
    const k = Math.cos(t * 2.2 + x * 0.02), yy = y + Math.sin(t * 2.6 + x * 0.03) * 2.5; if (o.glow !== 0) A.glow(x, yy, r * 3.1, col, 0.55);
    ctx.save(); ctx.translate(x, yy); const w = r * (0.86 + 0.14 * Math.abs(k)), tp = -r * 0.42, m = k * w * 0.42;
    const P = (pts, f) => { ctx.fillStyle = f; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fill(); };
    P([[-w, tp + r * 0.2], [-w * 0.55, -r * 0.86], [w * 0.55, -r * 0.86], [w, tp + r * 0.2], [0, r * 1.02]], dk(col, 0.35));
    P([[-w * 0.55, -r * 0.86], [w * 0.55, -r * 0.86], [w * 0.36 + m * 0.3, tp + r * 0.22], [-w * 0.36 + m * 0.3, tp + r * 0.22]], lite(col, 0.62)); P([[w * 0.55, -r * 0.86], [w, tp + r * 0.2], [w * 0.36 + m * 0.3, tp + r * 0.22]], lite(col, 0.28)); P([[-w * 0.55, -r * 0.86], [-w, tp + r * 0.2], [-w * 0.36 + m * 0.3, tp + r * 0.22]], col);
    P([[-w * 0.36 + m * 0.3, tp + r * 0.22], [w * 0.36 + m * 0.3, tp + r * 0.22], [0, r * 1.02]], lite(col, 0.12)); P([[w * 0.36 + m * 0.3, tp + r * 0.22], [w, tp + r * 0.2], [0, r * 1.02]], mix(col, '#0a2030', 0.28));
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = Math.max(0.7, r * 0.09); ctx.beginPath(); ctx.moveTo(-w * 0.5, -r * 0.8); ctx.lineTo(w * 0.5, -r * 0.8); ctx.stroke();
    const q = (t * 0.7 + x * 0.013) % 2.4; if (q < 0.4) { const z = Math.sin(q / 0.4 * Math.PI) * r * 0.75; ctx.fillStyle = '#ffffff'; ctx.translate(w * 0.5, -r * 0.72); ctx.rotate(q * 2); ctx.beginPath(); for (let i = 0; i < 8; i++) { const rr_ = i & 1 ? z * 0.16 : z; ctx.lineTo(Math.cos(i * TAU / 8) * rr_, Math.sin(i * TAU / 8) * rr_); } ctx.fill(); }
    ctx.restore();
  };
  // a mushroom to land on: its cap's middle at 0, 0, pressed flat by `squash` (A.spring gives it, t0 = when it was hit)
  const caps = new Map(); A.spring = (t0, now) => { const u = now - (t0 || -9); return u > 0 && u < 1.2 ? Math.exp(-u * 4.5) * Math.cos(u * 22) : 0; };
  A.springShroom = (key, s, pal, seed, squash = 0, k = 1.3) => {
    let q = caps.get(key); if (!q) { const cv = document.createElement('canvas'); cv.width = cv.height = 4; q = A.shroom(cv.getContext('2d'), 0, 0, s, pal, seed); caps.set(key, q); }
    ctx.save(); ctx.translate(-q.x, 0); ctx.scale(1 + squash * 0.12, 1 - squash * 0.3); ctx.translate(0, -q.top); Lens.pic('cs' + key, 0, 0, [q.x - q.w * 0.6 - 20, q.top - 20, q.x + q.w * 0.6 + 20, 20], c => A.shroom(c, 0, 0, s, pal, seed), k); ctx.restore(); return q;
  };
  const asCam = (camX, up, z, fn) => { const keep = [Cam.on, Cam.x, Cam.y, Cam.z, G.camX]; G.camX = camX; Cam.on = true; Cam.z = z; Cam.x = camX; Cam.y = Cam.mapH() - H / z - up; fn(); [Cam.on, Cam.x, Cam.y, Cam.z, G.camX] = keep; };
  A.scene = (name, camX, up = 0, z = 1) => asCam(camX, up, z, () => Backdrop.draw(name));
  A.front = (name, camX, up = 0, z = 1) => asCam(camX, up, z, () => { for (const q of Backdrop.get(name).front) Backdrop.strip(q); });

  /* ---------- the painted caves ---------- */
  const ridge = (s, w, y, amp, n) => B.ridge(s, w, y, amp, n), P_ = A.ROCK, G_ = A.GEM;
  const haze = (p, col, k) => ({ lit: mix(p.lit, col, k), mid: mix(p.mid, col, k), dark: mix(p.dark, col, k * 0.8), rim: mix(p.rim, col, k * 0.4) });
  const cave = (c, w, h, stops, lights) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [k, col] of stops) g.addColorStop(k, col); c.fillStyle = g; c.fillRect(0, 0, w, h); for (const [x, y, r, col, al] of lights) halo(c, x * w, y * h, r, col, al); };
  const shafts = (c, w, h, list, col) => { c.save(); c.globalCompositeOperation = 'lighter'; for (const [x, w0, w1, l, al] of list) { const g = c.createLinearGradient(0, 0, 0, l); g.addColorStop(0, a_(col, al)); g.addColorStop(1, a_(col, 0)); c.fillStyle = g; c.beginPath(); c.moveTo(x * w - w0, -10); c.lineTo(x * w + w0, -10); c.lineTo(x * w + w1 - l * 0.2, l); c.lineTo(x * w - w1 - l * 0.2, l); c.closePath(); c.fill(); } c.restore(); };
  // stones hanging along a roof line, standing along a floor line
  const teeth = (c, p, R, w, f, n, len, wid, pal, up) => { for (let i = 0; i < n; i++) { const x = (i + R(0.1, 0.9)) / n * w, l = R(len[0], len[1]), q = l * R(wid[0], wid[1]), s = R.int(1, 9999); p(x, q * 1.4, X => A.stalactite(c, X, f(x) + (up ? 14 : -16), up ? -l - 14 : l + 16, q, pal, s)); } };

  Backdrop.scene('c39crystal', {
    sky(c, w, h) { cave(c, w, h, [[0, '#06202e'], [0.45, '#0f5563'], [0.72, '#2a9a98'], [1, '#0d3d4c']], [[0.62, 0.56, 420, '#9dfff0', 0.5], [0.2, 0.7, 300, '#ffd9a0', 0.2]]); shafts(c, w, h, [[0.66, 16, 74, 470, 0.34], [0.78, 9, 40, 400, 0.26], [0.36, 12, 60, 430, 0.2], [0.93, 7, 34, 380, 0.2]], '#c9fff4'); },
    layers: [
      { par: 0.05, w: 1.5, blur: 1.6, paint(c, w, h, R, p) {
        const pal = haze(P_.crystal, '#48b3b0', 0.62), f = ridge(5, w, 410, 40, 5), q = ridge(8, w, 96, 60, 4);
        for (let i = 0; i < 15; i++) { const x = (i + R(0.1, 0.9)) / 15 * w, s = R(120, 300), sd = R.int(1, 999), l = R(-0.5, 0.5); p(x, s, X => A.crystal(c, X, f(x) + 14, s, l, mix(R.pick([G_.teal, G_.ice, G_.teal, G_.gold]), '#4fc0ba', 0.45), sd, { dim: 0.12, w: 0.3 })); }
        A.floor(c, w, h, f, pal, 3); teeth(c, p, R, w, q, 26, [30, 130], [0.2, 0.34], pal); A.roof(c, w, q, pal, 4);
      } },
      { par: 0.13, w: 1.7, blur: 0.9, paint(c, w, h, R, p) {
        const pal = haze(P_.crystal, '#2b8c92', 0.4), f = ridge(15, w, 436, 34, 4), q = ridge(18, w, 78, 56, 4);
        for (let i = 0; i < 5; i++) { const x = (i + R(0.2, 0.8)) / 5 * w, s = R.int(1, 999), wd = R(70, 130); p(x, wd, X => A.column(c, X, q(x) - 20, f(x) + 14, wd, pal, s)); }
        for (let i = 0; i < 13; i++) { const x = (i + R(0, 1)) / 13 * w, s = R(110, 250), sd = R.int(1, 999), col = R.pick([G_.teal, G_.teal, G_.rose, G_.gold, G_.ice]); p(x, s, X => A.bunch(c, X, f(x) + 10, s, col, sd, { dim: 0.16, n: 6 })); }
        teeth(c, p, R, w, q, 30, [26, 120], [0.18, 0.3], pal); A.roof(c, w, q, pal, 14); A.floor(c, w, h, f, pal, 13);
        for (let i = 0; i < 6; i++) { const x = R(0, w), s = R(60, 130), sd = R.int(1, 999), l = R(-0.4, 0.4), col = R.pick([G_.teal, G_.gold, G_.rose]); p(x, s, X => { c.save(); c.translate(X, q(x) - 6); c.scale(1, -1); A.bunch(c, 0, 0, s, col, sd, { dim: 0.14, n: 5, lean: l * 0.4 }); c.restore(); }); }
      } },
      { par: 0.28, w: 2, paint(c, w, h, R, p) {
        const pal = haze(P_.crystal, '#17566a', 0.2), f = ridge(25, w, 474, 28, 4), q = ridge(28, w, 44, 38, 4);
        for (let i = 0; i < 3; i++) { const x = (i + R(0.2, 0.8)) / 3 * w, s = R.int(1, 999), wd = R(110, 170); p(x, wd, X => A.column(c, X, q(x) - 20, f(x) + 14, wd, pal, s)); }
        for (let i = 0; i < 9; i++) { const x = (i + R(0, 1)) / 9 * w, s = R(90, 190), sd = R.int(1, 999), col = R.pick([G_.teal, G_.gold, G_.rose, G_.ice, G_.green]); p(x, s * 1.2, X => A.bunch(c, X, f(x) + 10, s, col, sd, { n: 7, alt: G_.ice })); }
        teeth(c, p, R, w, q, 24, [30, 110], [0.18, 0.3], pal); A.roof(c, w, q, pal, 24); A.floor(c, w, h, f, pal, 23); teeth(c, p, R, w, f, 16, [16, 60], [0.3, 0.44], pal, true);
      } },
    ],
    front: [{ par: 1.5, w: 3, blur: 3, paint(c, w, h, R, p) { for (let i = 0; i < 6; i++) { const x = (i + R(0.1, 0.9)) / 6 * w, s = R(70, 130), sd = R.int(1, 999), col = R.pick([G_.teal, G_.gold, G_.rose]); p(x, s * 1.4, X => { B.rock(c, X, h + 40, s * 1.3, { mid: '#12303e' }, sd); A.bunch(c, X + s * 0.3, h + 16, s, col, sd, { dim: 0.42, n: 5, halo: 0 }); }); } } }],
    live(t, k, at) { if (k !== 1) return; ctx.fillStyle = '#eafffb'; for (let i = 0; i < 26; i++) { const q = at((i * 263) % (W * 1.7), 120 + (i * 97) % 330), u = Math.sin(t * (0.7 + i % 4 * 0.3) + i * 2.4); if (!q.on || u < 0.72) continue; const z = (u - 0.72) / 0.28 * 4.5; ctx.globalAlpha = 0.9; ctx.beginPath(); for (let j = 0; j < 8; j++) { const r = j & 1 ? z * 0.18 : z; ctx.lineTo(q.x + Math.cos(j * TAU / 8) * r, q.y + Math.sin(j * TAU / 8) * r); } ctx.fill(); } ctx.globalAlpha = 1; },
  });

  Backdrop.scene('c39mine', {
    sky(c, w, h) { cave(c, w, h, [[0, '#17131a'], [0.5, '#4a3630'], [0.75, '#8a5f3c'], [1, '#2a1e20']], [[0.7, 0.55, 380, '#ffc878', 0.5], [0.18, 0.5, 260, '#ffb060', 0.26]]); shafts(c, w, h, [[0.74, 12, 60, 420, 0.2], [0.3, 8, 40, 360, 0.12]], '#ffe6b8'); },
    layers: [
      { par: 0.05, w: 1.5, blur: 1.5, paint(c, w, h, R, p) {
        const pal = haze(P_.mine, '#a8754a', 0.55), f = ridge(6, w, 404, 30, 4), q = ridge(9, w, 110, 40, 4);
        // far galleries: a railway on trestles across the hollow, lamps in the dark mouths
        for (const [y, s] of [[300, 0.5], [216, 0.36]]) { for (let x = 0; x < w; x += 96 * s * 2) B.beam(c, x, y, x + 12 * s, h, 11 * s, mix('#6a4a34', '#a8754a', 0.4), x); for (let x = 0; x < w; x += 96 * s * 2) { c.strokeStyle = a_('#7a543a', 0.8); c.lineWidth = 5 * s; c.beginPath(); c.moveTo(x, y + 90 * s); c.lineTo(x + 192 * s, y + 8); c.moveTo(x, y + 8); c.lineTo(x + 192 * s, y + 90 * s); c.stroke(); } B.boards(c, 0, y - 5 * s, w, 14 * s, mix('#7a543a', '#c08a58', 0.35), 5); }
        for (let i = 0; i < 9; i++) { const x = R(0, w), y = R.pick([286, 206, 330]); p(x, 50, X => A.lantern(c, X, y - 22, 11)); }
        A.floor(c, w, h, f, pal, 3); teeth(c, p, R, w, q, 18, [16, 60], [0.3, 0.5], pal); A.roof(c, w, q, pal, 4);
      } },
      { par: 0.14, w: 1.7, blur: 0.8, paint(c, w, h, R, p) {
        const pal = haze(P_.mine, '#6e4c3a', 0.36), f = ridge(16, w, 438, 26, 4), q = ridge(19, w, 84, 34, 4);
        p(w * 0.3, 150, X => { A.wheel(c, X, 236, 92, 0.2); B.beam(c, X - 6, 236, X - 90, 470, 18, '#6b4a34', 2); B.beam(c, X + 6, 236, X + 90, 470, 18, '#7a5439', 3); c.strokeStyle = '#2a201d'; c.lineWidth = 3; c.beginPath(); c.moveTo(X + 86, 236); c.lineTo(X + 86, 480); c.moveTo(X - 86, 236); c.lineTo(X - 220, 80); c.stroke(); });
        for (let i = 0; i < 6; i++) { const x = (i + 0.7) / 6 * w, s = R.int(1, 99), hh = R(210, 270); if (Math.abs(x - w * 0.3) < 130) continue; p(x, 120, X => { A.trestle(c, X, f(x) + 8, 128, hh, s, { wood: '#7d583c' }); A.lantern(c, X + 22, f(x) - hh + 30, 20); }); }
        for (let i = 0; i < 5; i++) { const x = R(0, w), s = R(40, 80), sd = R.int(1, 99); p(x, s, X => A.bunch(c, X, f(x) + 8, s, R.pick([G_.gold, G_.teal]), sd, { dim: 0.25, n: 5 })); }
        A.roof(c, w, q, pal, 14); A.floor(c, w, h, f, pal, 13);
      } },
      { par: 0.3, w: 2, paint(c, w, h, R, p) {
        const pal = P_.mine, f = ridge(26, w, 476, 20, 4), q = ridge(29, w, 40, 26, 4);
        for (let i = 0; i < 4; i++) { const x = (i + 0.5) / 4 * w, s = R.int(1, 99); p(x, 190, X => { A.trestle(c, X, f(x) + 10, 210, 372, s, { wood: '#8f6544', t: 22 }); A.lantern(c, X + (i & 1 ? 40 : -46), f(x) - 344, 34); }); }
        p(w * 0.36, 90, X => A.cart(c, X, f(w * 0.36) + 6, 112, { load: [G_.teal, G_.gold, G_.ice] })); p(w * 0.86, 70, X => { B.barrel(c, X - 30, f(w * 0.86) + 6, 54, {}); B.crate(c, X + 24, f(w * 0.86) + 7, 48, {}); B.crate(c, X + 16, f(w * 0.86) - 40, 36, {}); });
        A.roof(c, w, q, pal, 24); teeth(c, p, R, w, q, 14, [18, 54], [0.34, 0.5], pal); A.floor(c, w, h, f, pal, 23);
        for (let i = 0; i < 9; i++) { const x = R(0, w), s = R(18, 40), sd = R.int(1, 99); p(x, s, X => B.rock(c, X, f(x) + 10, s, { mid: '#7b695c', moss: '#6f8a4a' }, sd)); }
      } },
    ],
    front: [{ par: 1.5, w: 3, blur: 3, paint(c, w, h, R, p) { for (let i = 0; i < 5; i++) { const x = (i + R(0.1, 0.9)) / 5 * w, s = R(70, 120), sd = R.int(1, 999); p(x, s * 1.4, X => { B.rock(c, X, h + 46, s * 1.5, { mid: '#2c2226' }, sd); if (i & 1) B.beam(c, X - 60, h + 10, X + 70, h - 30, 22, '#4a3324', sd); }); } } }],
    live(t, k, at) { if (k !== 2) return; const w = W * 2; for (let i = 0; i < 4; i++) { const q = at((i + 0.5) / 4 * w + (i & 1 ? 40 : -46), 150); if (q.on) A.glow(q.x, q.y, 120 * (1 + Math.sin(t * 9 + i * 3) * 0.02 + Math.sin(t * 3.7 + i) * 0.03), '#ffb75a', 0.3); } },
  });

  Backdrop.scene('c39grove', {
    sky(c, w, h) { cave(c, w, h, [[0, '#04141d'], [0.42, '#0a3640'], [0.72, '#237a6c'], [1, '#0c2c30']], [[0.4, 0.62, 430, '#a8ffb8', 0.4], [0.86, 0.5, 280, '#ffb0c8', 0.2]]); shafts(c, w, h, [[0.52, 14, 70, 450, 0.24], [0.2, 8, 44, 400, 0.18]], '#e6ffd8'); },
    layers: [
      { par: 0.05, w: 1.5, blur: 1.7, paint(c, w, h, R, p) {
        const pal = haze(P_.grove, '#2f8577', 0.6), f = ridge(7, w, 412, 34, 4), q = ridge(10, w, 80, 50, 4);
        for (const x of [w * 0.2, w * 0.68]) p(x, 60, X => { const g = c.createLinearGradient(X - 24, 0, X + 24, 0); g.addColorStop(0, 'rgba(200,255,240,0.15)'); g.addColorStop(0.5, 'rgba(235,255,250,0.75)'); g.addColorStop(1, 'rgba(200,255,240,0.15)'); c.fillStyle = g; c.fillRect(X - 22, q(x) - 10, 44, f(x) - q(x) + 30); halo(c, X, f(x), 90, '#eafff6', 0.5); });
        for (let i = 0; i < 20; i++) { const x = (i + R(0, 1)) / 20 * w, s = R(80, 210), sd = R.int(1, 999), col = R.pick(['#54c4ae', '#6fcf9a', '#7ab8c8', '#d898a8']); p(x, s * 0.6, X => A.shroom(c, X, f(x) + 10, s, { cap: mix(col, '#3f9a86', 0.45), gill: '#d2ffe0', stem: '#5fa594' }, sd)); }
        A.floor(c, w, h, f, pal, 3); teeth(c, p, R, w, q, 20, [20, 90], [0.2, 0.34], pal); A.roof(c, w, q, pal, 4);
      } },
      { par: 0.13, w: 1.7, blur: 0.9, paint(c, w, h, R, p) {
        const pal = haze(P_.grove, '#1c5f58', 0.34), f = ridge(17, w, 442, 30, 4), q = ridge(20, w, 54, 40, 4);
        for (let i = 0; i < 11; i++) { const x = (i + R(0.1, 0.9)) / 11 * w, s = R(170, 340), sd = R.int(1, 999), col = R.pick(['#1fae9c', '#3cb56a', '#2f93b8', '#e06a86', '#e8a13c']); p(x, s * 0.6, X => { A.shroom(c, X, f(x) + 10, s, { cap: mix(col, '#1f6a62', 0.3), gill: '#c6ffe0', stem: '#3f7f74' }, sd); halo(c, X, f(x) - s * 0.86, s * 0.6, '#c8ffe0', 0.2); }); }
        for (let i = 0; i < 26; i++) { const x = R(0, w), l = R(40, 190); p(x, 8, X => { c.strokeStyle = a_('#7fd6a8', 0.5); c.lineWidth = 1.6; c.beginPath(); c.moveTo(X, q(x) - 6); c.quadraticCurveTo(X + 8, q(x) + l * 0.5, X + 2, q(x) + l); c.stroke(); for (let k = 0.3; k < 1; k += 0.16) { halo(c, X + 4, q(x) + l * k, 7, '#d8ffc8', 0.8); } }); }
        A.roof(c, w, q, pal, 14); A.floor(c, w, h, f, pal, 13);
      } },
      { par: 0.3, w: 2, paint(c, w, h, R, p) {
        const pal = haze(P_.grove, '#1a4a48', 0.12), f = ridge(27, w, 478, 24, 4), q = ridge(30, w, 28, 26, 4);
        for (let i = 0; i < 7; i++) { const x = (i + R(0.1, 0.9)) / 7 * w, s = R(200, 390), sd = R.int(1, 999), col = R.pick(['#17a394', '#e2577c', '#efa531', '#2f8fc0', '#46b35c']); p(x, s * 0.6, X => { A.shroom(c, X, f(x) + 12, s, { cap: col, gill: '#d0ffe8', stem: '#3b7670' }, sd); halo(c, X, f(x) - s * 0.86, s * 0.55, '#d8fff0', 0.16); }); }
        for (let i = 0; i < 22; i++) { const x = R(0, w), s = R(24, 70), sd = R.int(1, 999); p(x, s, X => A.shroom(c, X, f(x) + 10, s, { cap: R.pick(['#17a394', '#e2577c', '#efa531', '#46b35c']) }, sd)); }
        for (let i = 0; i < 16; i++) { const x = R(0, w), s = R(26, 60), sd = R.int(1, 999); p(x, s, X => B.fern(c, X, f(x) + 9, s, { leaf: '#2f8a5a' }, sd)); }
        A.roof(c, w, q, pal, 24); teeth(c, p, R, w, q, 16, [20, 70], [0.22, 0.34], pal); A.floor(c, w, h, f, pal, 23);
      } },
    ],
    front: [{ par: 1.5, w: 3, blur: 3, paint(c, w, h, R, p) { for (let i = 0; i < 7; i++) { const x = (i + R(0.1, 0.9)) / 7 * w, s = R(80, 130), sd = R.int(1, 999); p(x, s, X => { if (i % 2) B.fern(c, X, h + 14, s, { leaf: '#14484a' }, sd); else A.shroom(c, X, h + 40, s, { cap: R.pick(['#0f5f5a', '#7a2f48', '#7a5220']), gill: '#8fd8bc', stem: '#1d4a4a' }, sd); }); } } }],
    live(t, k) { if (k !== 1) return; for (let i = 0; i < 34; i++) { const x = ((i * 137 + Math.sin(t * 0.3 + i) * 40 - G.camX * (0.1 + i % 3 * 0.06)) % (W + 40) + W + 40) % (W + 40) - 20, y = 90 + ((i * 71 - t * (7 + i % 5 * 3)) % 400 + 400) % 400; A.glow(x, y, 5 + i % 3 * 2, i % 4 ? '#c9ffb8' : '#ffd6a0', 0.5 + 0.4 * Math.sin(t * 2 + i)); } },
  });

  Backdrop.scene('c39deep', {
    sky(c, w, h) { cave(c, w, h, [[0, '#120a14'], [0.4, '#4a1d26'], [0.72, '#c4502a'], [0.86, '#ffa040'], [1, '#7a2a1e']], [[0.5, 0.86, 520, '#ffd070', 0.6], [0.86, 0.5, 260, '#ff8a4a', 0.3]]); },
    layers: [
      { par: 0.05, w: 1.5, blur: 1.6, paint(c, w, h, R, p) {
        const pal = haze(P_.deep, '#c05a38', 0.5), f = ridge(8, w, 418, 28, 4), q = ridge(11, w, 90, 50, 4);
        for (const x of [w * 0.14, w * 0.5, w * 0.8]) p(x, 60, X => { const g = c.createLinearGradient(X - 20, 0, X + 20, 0); g.addColorStop(0, 'rgba(255,120,40,0)'); g.addColorStop(0.5, '#ffe28a'); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.fillRect(X - 20, q(x) - 10, 40, f(x) - q(x) + 30); halo(c, X, f(x), 130, '#ffd070', 0.55); });
        for (let i = 0; i < 26; i++) { const x = (i + R(0, 0.9)) / 26 * w, l = R(40, 210), q = l * R(0.3, 0.46), sd = R.int(1, 9999); p(x, q * 1.4, X => A.stalactite(c, X, f(x) + 16, -l, q, pal, sd)); }
        A.floor(c, w, h, f, pal, 3); teeth(c, p, R, w, q, 22, [20, 110], [0.2, 0.34], pal); A.roof(c, w, q, pal, 4);
      } },
      { par: 0.14, w: 1.7, blur: 0.8, paint(c, w, h, R, p) {
        const pal = haze(P_.deep, '#8a3a30', 0.26), f = ridge(18, w, 452, 26, 4), q = ridge(21, w, 60, 44, 4);
        for (let i = 0; i < 4; i++) { const x = (i + R(0.2, 0.8)) / 4 * w, s = R.int(1, 999), wd = R(80, 140); p(x, wd, X => A.column(c, X, q(x) - 20, f(x) + 14, wd, pal, s)); }
        for (let g = 0; g < 7; g++) { const x0 = R(0, w); for (let i = 0; i < 6; i++) { const x = x0 + i * 22, hh = R(40, 170) * (1 - Math.abs(i - 2.5) / 5), tone = R(0, 0.4); p(x, 24, X => { const G1 = c.createLinearGradient(X, 0, X + 23, 0); G1.addColorStop(0, mix(pal.mid, pal.dark, 0.5 + tone)); G1.addColorStop(0.7, mix(pal.lit, pal.mid, tone)); G1.addColorStop(1, pal.dark); c.fillStyle = G1; c.fillRect(X, f(x) - hh, 23, hh + 50); c.fillStyle = a_(pal.rim, 0.5); c.beginPath(); c.moveTo(X, f(x) - hh); c.lineTo(X + 6, f(x) - hh - 5); c.lineTo(X + 18, f(x) - hh - 5); c.lineTo(X + 23, f(x) - hh); c.closePath(); c.fill(); }); } }
        for (let i = 0; i < 8; i++) { const x = R(0, w), s = R(50, 130), sd = R.int(1, 999); p(x, s, X => A.bunch(c, X, f(x) + 10, s, R.pick([G_.amber, G_.gold, G_.rose]), sd, { dim: 0.12, n: 6 })); }
        teeth(c, p, R, w, q, 20, [24, 110], [0.2, 0.32], pal); A.roof(c, w, q, pal, 14); A.floor(c, w, h, f, pal, 13);
      } },
      { par: 0.3, w: 2, paint(c, w, h, R, p) {
        const pal = haze(P_.deep, '#3a1a22', 0.12), f = ridge(28, w, 486, 22, 4), q = ridge(31, w, 26, 28, 4);
        for (let i = 0; i < 8; i++) { const x = (i + R(0, 1)) / 8 * w, s = R(70, 170), sd = R.int(1, 999); p(x, s, X => A.bunch(c, X, f(x) + 10, s, R.pick([G_.amber, G_.gold, G_.rose, G_.amber]), sd, { n: 6, alt: G_.gold })); }
        teeth(c, p, R, w, q, 18, [24, 90], [0.2, 0.32], pal); A.roof(c, w, q, pal, 24); A.floor(c, w, h, f, pal, 23); teeth(c, p, R, w, f, 14, [20, 74], [0.3, 0.44], pal, true);
      } },
    ],
    front: [{ par: 1.5, w: 3, blur: 3, paint(c, w, h, R, p) { for (let i = 0; i < 6; i++) { const x = (i + R(0.1, 0.9)) / 6 * w, s = R(70, 130), sd = R.int(1, 999); p(x, s * 1.4, X => { B.rock(c, X, h + 44, s * 1.4, { mid: '#2a141c' }, sd); if (i % 2) A.bunch(c, X, h + 16, s * 0.8, G_.amber, sd, { dim: 0.45, n: 5, halo: 0 }); }); } } }],
    live(t, k) { if (k !== 1) return; for (let i = 0; i < 36; i++) { const x = ((i * 149 + Math.sin(t * 0.9 + i) * 26 - G.camX * 0.2) % (W + 40) + W + 40) % (W + 40) - 20, y = 540 - ((i * 83 + t * (34 + i % 6 * 13)) % 520); A.glow(x, y, 3 + i % 3 * 1.6, '#ffb45a', 0.9); } },
  });
  // the hall under the shaft: pillars somebody carved, with signs that still glow, over a lake of fire
  const pillar = (c, x, y0, y1, w, pal, seed, glow) => {
    const R = B.rng(seed + 81), h = y1 - y0, bh = w * 0.62, n = Math.ceil(h / bh); c.save();
    for (let i = 0; i < n; i++) { const y = y1 - (i + 1) * bh, k = 1 + R(-0.05, 0.05), ww = w * k, g = c.createLinearGradient(x - ww / 2, 0, x + ww / 2, 0); g.addColorStop(0, pal.dark); g.addColorStop(0.42, pal.mid); g.addColorStop(0.76, pal.lit); g.addColorStop(1, mix(pal.mid, pal.dark, 0.5)); c.fillStyle = g; const o = R(-3, 3); rrOn(c, x - ww / 2 + o, y + 1, ww, bh - 2, w * 0.05); c.fill(); c.strokeStyle = a_(pal.dark, 0.7); c.lineWidth = Math.max(1, w * 0.02); c.stroke(); c.fillStyle = a_(pal.rim, 0.22); c.fillRect(x - ww * 0.44 + o, y + 2, ww * 0.88, Math.max(1, w * 0.02)); if (R() < 0.3) { c.strokeStyle = a_(pal.dark, 0.6); c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + R(-0.3, 0.3) * w, y); c.lineTo(x + R(-0.3, 0.3) * w, y + bh * 0.5); c.lineTo(x + R(-0.3, 0.3) * w, y + bh); c.stroke(); } if (glow && i % 3 === 1 && A.rune) { halo(c, x, y + bh / 2, w * 0.6, '#6ff0de', 0.4 * glow); A.rune(c, x, y + bh / 2, w * 0.17, (i + seed) % 4, a_('#b9fff2', glow), 0.15); } }
    for (const [yy, kk] of [[y1 - w * 0.2, 1.3], [y1 - w * 0.36, 1.16]]) { const ww = w * kk, g = c.createLinearGradient(x - ww / 2, 0, x + ww / 2, 0); g.addColorStop(0, pal.dark); g.addColorStop(0.7, pal.lit); g.addColorStop(1, pal.mid); c.fillStyle = g; rrOn(c, x - ww / 2, yy, ww, w * 0.2, 3); c.fill(); c.strokeStyle = a_(pal.dark, 0.6); c.stroke(); } c.restore();
  };
  A.pillar = pillar;
  const firefall = (c, x, y0, y1, w) => { const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, 'rgba(255,120,40,0)'); g.addColorStop(0.5, '#ffe28a'); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.fillRect(x - w, y0, w * 2, y1 - y0); halo(c, x, y1, w * 7, '#ffd070', 0.55); };
  Backdrop.scene('c39hall', {
    sky(c, w, h) { cave(c, w, h, [[0, '#0a1f2b'], [0.42, '#1b4d58'], [0.7, '#5a7466'], [0.86, '#e08a48'], [1, '#6a2a22']], [[0.5, 0.9, 540, '#ffc070', 0.6], [0.7, 0.18, 380, '#7ff0e0', 0.24]]); shafts(c, w, h, [[0.6, 22, 90, 520, 0.24], [0.76, 10, 46, 430, 0.16], [0.3, 12, 60, 470, 0.16]], '#c9fff4'); },
    layers: [
      { par: 0.05, w: 1.5, tall: 520, blur: 1.6, paint(c, w, h, R, p) {
        const pal = haze(P_.hall, '#6fa79a', 0.55), f = ridge(7, w, 430, 22, 4); for (let i = 0; i < 9; i++) { const x = (i + 0.5 + R(-0.2, 0.2)) / 9 * w, wd = R(44, 72), s = R.int(1, 99); p(x, wd, X => pillar(c, X, -520, f(x) + 10, wd, pal, s, 0.35)); } for (const x of [w * 0.22, w * 0.66]) p(x, 40, X => firefall(c, X, -520, f(x) + 12, 15));
        // arches between them, and a stair going down into the light
        for (let i = 0; i < 5; i++) { const x = (i + 0.3) / 5 * w, r = R(60, 90); p(x, r + 20, X => { c.strokeStyle = a_(pal.mid, 0.9); c.lineWidth = 20; c.beginPath(); c.arc(X, f(x) - 90, r, Math.PI, 0); c.lineTo(X + r, f(x) + 20); c.moveTo(X - r, f(x) - 90); c.lineTo(X - r, f(x) + 20); c.stroke(); c.strokeStyle = a_(pal.rim, 0.4); c.lineWidth = 2; c.beginPath(); c.arc(X, f(x) - 90, r + 9, Math.PI, 0); c.stroke(); }); } A.floor(c, w, h, f, pal, 3);
      } },
      { par: 0.13, w: 1.7, tall: 900, blur: 0.8, paint(c, w, h, R, p) {
        const pal = haze(P_.hall, '#3f7a7c', 0.3), f = ridge(17, w, 456, 26, 4); for (let i = 0; i < 5; i++) { const x = (i + R(0.25, 0.75)) / 5 * w, wd = R(86, 124), s = R.int(1, 99), top = i % 3 === 1 ? f(x) - R(150, 260) : -900; p(x, wd, X => pillar(c, X, top, f(x) + 14, wd, pal, s, 0.75)); }
        for (let i = 0; i < 7; i++) { const x = R(0, w), s = R(50, 120), sd = R.int(1, 999); p(x, s, X => A.bunch(c, X, f(x) + 10, s, R.pick([G_.teal, G_.ice, G_.teal, G_.gold]), sd, { dim: 0.14, n: 6 })); } for (let i = 0; i < 12; i++) { const x = R(0, w), s = R(26, 70), sd = R.int(1, 99); p(x, s, X => B.rock(c, X, f(x) + 10, s, { mid: mix(pal.mid, pal.lit, 0.3) }, sd)); } A.floor(c, w, h, f, pal, 13);
      } },
      { par: 0.29, w: 2, paint(c, w, h, R, p) {
        const pal = haze(P_.hall, '#22424c', 0.16), f = ridge(27, w, 490, 20, 4); for (let i = 0; i < 9; i++) { const x = (i + R(0, 1)) / 9 * w, s = R(60, 150), sd = R.int(1, 999); if (i % 3 === 0) p(x, 90, X => { c.save(); c.translate(X, f(x) + 10); c.rotate(R(-0.16, 0.16)); pillar(c, 0, -R(90, 190), 0, 74, pal, sd % 90, 0.9); c.restore(); }); else p(x, s, X => A.bunch(c, X, f(x) + 10, s, R.pick([G_.teal, G_.ice, G_.gold, G_.teal]), sd, { n: 6, alt: G_.gold })); } A.floor(c, w, h, f, pal, 23); teeth(c, p, R, w, f, 12, [20, 60], [0.3, 0.44], pal, true);
      } },
    ],
    front: [{ par: 1.5, w: 3, blur: 3, paint(c, w, h, R, p) { for (let i = 0; i < 5; i++) { const x = (i + R(0.1, 0.9)) / 5 * w, s = R(70, 130), sd = R.int(1, 999); p(x, s * 1.4, X => { B.rock(c, X, h + 44, s * 1.4, { mid: '#1c2c34' }, sd); if (i % 2) A.bunch(c, X, h + 16, s * 0.8, G_.teal, sd, { dim: 0.45, n: 5, halo: 0 }); }); } } }],
    live(t, k) { if (k !== 1) return; for (let i = 0; i < 34; i++) { const x = ((i * 149 + Math.sin(t * 0.7 + i) * 26 - G.camX * 0.2) % (W + 40) + W + 40) % (W + 40) - 20, y = 540 - ((i * 83 + t * (22 + i % 6 * 9)) % 520); A.glow(x, y, 3 + i % 3 * 1.6, i % 3 ? '#ffb45a' : '#8ff5e8', 0.8); } },
  });
})();
