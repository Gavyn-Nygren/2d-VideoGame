/* Pip & Bo - 7-4 Bumper Cars: the five places, painted (Dec 2026). The level is seen from above with everything standing up
   (north = up the picture), 1440 x 840, the island's middle at 720, 420. Painted with js/brush.js, CASTLE and YARD.

     BUMP.pic(place, 'set')    the land around the water, with a hole where the water is      BUMP.set[place](c)
     BUMP.pic(place, 'top')    the island's floor, unbroken (the level cuts it into tiles)    BUMP.top[place](c)
     BUMP.liquid(place)        the moving water / lava under it all, live
     BUMP.fans[place]          who watches: [x, y, animal, side] on the stands; BUMP.floats[place]: [x, y, animal, side, craft] */
'use strict';

const BUMP = {
  look: {
    yard: { sun: [820, 40], rays: 0.1, shadow: 0.2, haze: 0, soft: 0, deep: 0.12, bevel: 0.25, shadowTint: '#2b2f6a', vignette: 0.24 },
    ice: { day: 0.94, dayCol: '#e2ecff', sun: [160, 40], sunCol: '#ffd9c0', rays: 0.12, shadow: 0.2, haze: 0, soft: 0, deep: 0.12, bevel: 0.25, shadowTint: '#2a2f7a', lightTint: '#fff0e8', vignette: 0.28 },
    fair: { day: 0.6, dayCol: '#b9b6ff', sun: [480, -200], rays: 0, shadow: 0.2, haze: 0, soft: 0, deep: 0.1, bevel: 0.25, shadowTint: '#1a1448', lightTint: '#ffe6c0', bloom: 0.36, vignette: 0.36 },
    garden: { sun: [840, 30], rays: 0.16, shadow: 0.2, haze: 0, soft: 0, deep: 0.12, bevel: 0.25, shadowTint: '#1f3f5a', lightTint: '#fff6cc', sat: 1.12, vignette: 0.2 },
    dragon: { day: 0.7, dayCol: '#ffd2c0', sun: [480, 900], rays: 0, shadow: 0.2, haze: 0, soft: 0, deep: 0.12, bevel: 0.25, shadowTint: '#2a0f2c', lightTint: '#ffe0b0', bloom: 0.38, vignette: 0.38 },
  },
  deep: { yard: '#1c5f97', ice: '#174a78', fair: '#131b4a', garden: '#1b6f78', dragon: '#7a1c10' },
  // the water: deep, mid, light line, how strong the lines are, drift
  water: { yard: ['#1d6aa6', '#3fa3d6', '#dff6ff', 0.5, 9], ice: ['#143f70', '#3d7fae', '#e6f6ff', 0.34, 4], fair: ['#121a4c', '#273a86', '#9fc0ff', 0.4, 7], garden: ['#15686f', '#3aa79a', '#dcffe6', 0.45, 6], dragon: ['#8f1f0e', '#e8541c', '#ffd35a', 0.95, 5] },
  // the sides of the floor, and its lit rim
  face: { yard: ['#a5865a', '#6d5238', '#fff3d2'], ice: ['#8fc6e4', '#3f7fae', '#ffffff'], fair: ['#8a5630', '#4a2a22', '#ffd98a'], garden: ['#8a6844', '#4d3a2c', '#d8f0a0'], dragon: ['#4a3a4c', '#1f1524', '#ffb35a'] },
  cache: new Map(),
  pic(place, part) {
    const key = place + part + canvas.width; let q = this.cache.get(key); if (q) return q;
    for (const k of [...this.cache.keys()]) if (this.cache.size > 3 && !k.startsWith(place)) this.cache.delete(k);
    const res = Math.min(2, Math.max(1, canvas.width / W) * 1.35);
    q = part === 'set' ? Backdrop.pic(1440, 840, res, c => { this.set[place](c); }) : Backdrop.pic(940, 420, res, c => { c.translate(-250, -210); this.top[place](c); }); this.cache.set(key, q); return q;
  },
  // a seamless picture of light lines on water (or cracks in a lava crust), made once from scattered points
  cells(kind) {
    const key = 'cells' + kind; let q = this.cache.get(key); if (q) return q; const n = 200, R = Brush.rng(kind === 'lava' ? 9 : 4), P = []; for (let i = 0; i < 34; i++) P.push([R(0, n), R(0, n)]);
    q = document.createElement('canvas'); q.width = q.height = n; const c = q.getContext('2d'), im = c.createImageData(n, n), d = im.data;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let a = 1e9, b = 1e9; for (const [px, py] of P) { let dx = Math.abs(px - x), dy = Math.abs(py - y); if (dx > n / 2) dx = n - dx; if (dy > n / 2) dy = n - dy; const s = dx * dx + dy * dy; if (s < a) { b = a; a = s; } else if (s < b) b = s; }
      const e = Math.sqrt(b) - Math.sqrt(a), i = (y * n + x) * 4, k = kind === 'lava' ? clamp((e - 3.5) / 5, 0, 1) : clamp(1 - e / 5.5, 0, 1); d[i] = d[i + 1] = d[i + 2] = 255; if (kind === 'lava') { const s = clamp(Math.sqrt(a) / 26, 0, 1); d[i] = 96 - 50 * (1 - s); d[i + 1] = 26 - 10 * (1 - s); d[i + 2] = 26; } d[i + 3] = 255 * (kind === 'lava' ? k * 0.86 : k * k);
    }
    c.putImageData(im, 0, 0); this.cache.set(key, q); return q;
  },
  liquid(place) {
    const v = Cam.view(), [lo, mid, li, k, sp] = this.water[place], t = reduceMotion ? 0 : G.clock, lava = place === 'dragon'; ctx.save(); const g = ctx.createRadialGradient(720, 430, 120, 720, 430, 640); g.addColorStop(0, lava ? '#ffb23a' : mid); g.addColorStop(1, lo); if (lava) g.addColorStop(0.5, '#f2661e'); ctx.fillStyle = g; ctx.fillRect(v.x, v.y, v.w, v.h);
    const kind = lava ? 'lava' : 'water', key = 'pat' + kind + li; let pt = this.cache.get(key); if (!pt) { let cv = this.cells(kind); if (!lava) { const q = document.createElement('canvas'); q.width = q.height = 200; const c = q.getContext('2d'); c.drawImage(cv, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = li; c.fillRect(0, 0, 200, 200); cv = q; } pt = ctx.createPattern(cv, 'repeat'); this.cache.set(key, pt); }
    for (const [s, dx, dy, a] of lava ? [[1.5, sp, 2, 1]] : [[1.05, sp, sp * 0.5, k * 0.6], [0.72, -sp * 0.8, sp * 0.35, k * 0.42]]) { ctx.save(); ctx.globalAlpha = a; ctx.translate((dx * t) % (200 * s), (dy * t + Math.sin(t * 0.7) * 3) % (140 * s)); ctx.scale(s, s * 0.7); ctx.fillStyle = pt; ctx.fillRect((v.x - 420) / s, (v.y - 420) / (s * 0.7), (v.w + 840) / s, (v.h + 840) / (s * 0.7)); ctx.restore(); }
    ctx.restore();
  },
  // ---------- pieces
  // the ring of land round the water: tex(c) fills it. n = how wobbly its shore is; face = [colour, dark] of the bank the north shore shows
  land(c, face, seed, tex, o = {}) {
    const R = Brush.rng(seed), n = o.n || 0, h = o.h || 18, pts = [], x0 = o.x0 || 178, x1 = 1440 - (o.x0 || 178), y0 = o.y0 || 176, y1 = o.y1 || 692, r = o.r || 74, m = 120, f = R(0, 6), f2 = R(0, 6);
    for (let i = 0; i < m; i++) { const a = i / m * 6.2832, ca = Math.cos(a), sa = Math.sin(a), k = o.pow || 7, u = 1 / (Math.abs(ca) ** k + Math.abs(sa) ** k) ** (1 / k), w = 1 + n * (Math.sin(a * 5 + f) * 0.6 + Math.sin(a * 11 + f2) * 0.4); pts.push([(x0 + x1) / 2 + ca * u * (x1 - x0) / 2 * w, (y0 + y1) / 2 + sa * u * (y1 - y0) / 2 * w]); } void r;
    const path = dy => { c.beginPath(); c.rect(-10, -10, 1460, 860); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1] + dy) : c.moveTo(p[0], p[1] + dy))); c.closePath(); };
    path(h + 7); c.fillStyle = 'rgba(8,10,40,0.28)'; c.fill('evenodd'); c.save(); path(h); c.clip('evenodd'); if (face.tex) face.tex(c); else { c.fillStyle = face[0]; c.fillRect(0, 0, 1440, 840); } c.restore();
    c.save(); path(0); c.clip('evenodd'); tex(c); c.restore(); c.save(); path(0); c.strokeStyle = face.rim || Brush.a('#ffffff', 0.5); c.lineWidth = 2.6; c.stroke(); c.translate(0, -2.4); c.strokeStyle = 'rgba(20,14,40,0.24)'; c.lineWidth = 2; c.stroke(); c.restore(); return pts;
  },
  shade(c, x, y, rx, ry, a = 0.26) { c.fillStyle = `rgba(20,14,46,${a})`; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.3); c.fill(); },
  // battlements along a line, seen from the yard: merlons with a top and a front
  merlons(c, x0, y0, x1, y1, col, seed) { const l = Math.hypot(x1 - x0, y1 - y0), n = Math.round(l / 44), side = Math.abs(x1 - x0) < Math.abs(y1 - y0); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, w = side ? 20 : 27; this.shade(c, x - 5, y + 3, w * 0.7, 6); Brush.stones(c, x - w / 2, y - 18, w, 19, col, seed + i, { row: 9, moss: 0.3 }); c.fillStyle = Brush.lite(col, 0.34); rrOn(c, x - w / 2 - 1.5, y - 25, w + 3, 9, 2); c.fill(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x - w / 2, y - 24.4, w, 2); } },
  // a round tower seen from the front, its top open to the sky
  bastion(c, x, y, r, h, col, seed, flag) {
    this.shade(c, x - 12, y + 2, r * 1.15, r * 0.36); c.save(); c.beginPath(); c.ellipse(x, y, r, r * 0.3, 0, 0, 3.1416); c.lineTo(x - r, y - h); c.lineTo(x + r, y - h); c.closePath(); c.clip(); Brush.stones(c, x - r, y - h, r * 2, h + r * 0.4, col, seed, { row: 12, moss: 0.7, round: true }); c.restore();
    c.fillStyle = Brush.lite(col, 0.2); c.beginPath(); c.ellipse(x, y - h, r + 4, r * 0.34, 0, 0, 6.3); c.fill(); c.fillStyle = Brush.dark(col, 0.45); c.beginPath(); c.ellipse(x, y - h, r - 5, r * 0.25, 0, 0, 6.3); c.fill(); c.fillStyle = Brush.dark(col, 0.2); c.beginPath(); c.ellipse(x, y - h + 3, r - 7, r * 0.2, 0, 0, 6.3); c.fill();
    for (let i = 0; i < 7; i++) { const a = 0.25 + i / 6 * 2.64, mx = x + Math.cos(a) * r, my = y - h + Math.sin(a) * r * 0.32; Brush.stones(c, mx - 6, my - 13, 12, 15, Brush.lite(col, 0.06), seed + i, { row: 7, moss: 0 }); c.fillStyle = Brush.lite(col, 0.42); c.fillRect(mx - 6.6, my - 14.6, 13.2, 3); }
    if (flag) { c.strokeStyle = '#5a4236'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x, y - h - 62); c.stroke(); c.fillStyle = flag; c.beginPath(); c.moveTo(x, y - h - 60); c.quadraticCurveTo(x + 22, y - h - 66, x + 44, y - h - 52); c.quadraticCurveTo(x + 24, y - h - 46, x, y - h - 38); c.fill(); }
  },
  // worn paving: odd-sized slabs fitted together, seen from above
  flags(c, x, y, w, h, col, seed, sz = 40, o = {}) {
    const R = Brush.rng(seed + 7), nx = Math.ceil(w / sz) + 2, ny = Math.ceil(h / (sz * 0.8)) + 2, P = []; for (let j = 0; j <= ny; j++) { P.push([]); for (let i = 0; i <= nx; i++) P[j].push([x + (i - 0.5) * sz + R(-0.3, 0.3) * sz + (j & 1 ? sz * 0.3 : 0), y + (j - 0.5) * sz * 0.8 + R(-0.24, 0.24) * sz]); }
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = Brush.dark(col, 0.42); c.fillRect(x, y, w, h); c.lineJoin = 'round';
    const slab = (q, k) => { const mx = q.reduce((a, p) => a + p[0], 0) / q.length, my = q.reduce((a, p) => a + p[1], 0) / q.length, b = Brush.mix(col, R() < 0.5 ? (o.a || '#8f8578') : (o.b || '#f3e6cc'), R(0.02, 0.34)), sh = (d, dy) => { c.beginPath(); q.forEach(([X, Y]) => { const l = Math.hypot(X - mx, Y - my) || 1; c.lineTo(X - (X - mx) / l * d, Y - (Y - my) / l * d + dy); }); c.closePath(); };
      for (const [d, dy, cc] of [[4, 0.8, Brush.dark(b, 0.2)], [4.6, -0.4, Brush.lite(b, 0.24)], [5.4, 0.4, b]]) { sh(d, dy); c.fillStyle = cc; c.strokeStyle = cc; c.lineWidth = 3; c.fill(); c.stroke(); } for (let i = 0; i < 4; i++) { c.fillStyle = Brush.a(R() < 0.5 ? '#ffffff' : '#2a1838', R(0.05, 0.16)); circleOn(c, mx + R(-0.3, 0.3) * sz, my + R(-0.26, 0.26) * sz, R(0.7, 2.4)); c.fill(); } if (R() < 0.08) { c.strokeStyle = Brush.a('#2a1838', 0.32); c.lineWidth = 1; c.beginPath(); c.moveTo(q[0][0] + 5, q[0][1] + 6); c.lineTo(mx + R(-5, 5), my); c.lineTo(q[k][0] - 6, q[k][1] - 5); c.stroke(); } };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = P[j][i], b = P[j][i + 1], d = P[j + 1][i + 1], e = P[j + 1][i]; if (R() < 0.16) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = [(e[0] + d[0]) / 2, (e[1] + d[1]) / 2]; slab([a, m, n, e], 2); slab([m, b, d, n], 2); } else slab([a, b, d, e], 2); }
    if (o.moss) for (let i = 0; i < w * h / 6000 * o.moss; i++) { const p = R.pick(P[R.int(0, ny)]), n = R.int(4, 9); for (let k = 0; k < n; k++) { c.fillStyle = Brush.a(R.pick(['#6d9a4c', '#86b35a', '#4e7d45']), 0.5); circleOn(c, p[0] + R(-9, 9), p[1] + R(-6, 6), R(1.2, 3.4)); c.fill(); } } c.restore();
  },
  // a wooden stand for the crowd, its foot at x, y, facing south
  stand(c, x, y, w, rows, a, b, seed) {
    this.shade(c, x + w / 2 - 8, y + 2, w * 0.54, 12, 0.3); for (let r = rows - 1; r >= 0; r--) { const Y = y - 14 - r * 22; Brush.boards(c, x, Y, w, 16, r & 1 ? '#a5713e' : '#b9834c', seed + r, { row: 8 }); c.fillStyle = 'rgba(30,14,30,0.45)'; c.fillRect(x, Y - 7, w, 7.4); c.fillStyle = Brush.a('#fff0c8', 0.35); c.fillRect(x, Y, w, 1.6); }
    for (let i = 0; i < Math.round(w / 26); i++) { const X = x + i * w / Math.round(w / 26), sw = w / Math.round(w / 26); c.fillStyle = i & 1 ? a : b; c.beginPath(); c.moveTo(X, y - 12); c.lineTo(X + sw, y - 12); c.lineTo(X + sw, y + 1); c.quadraticCurveTo(X + sw / 2, y + 9, X, y + 1); c.fill(); } c.fillStyle = Brush.lite(a, 0.35); c.fillRect(x, y - 13, w, 2.4);
  },
  speck(c, x, y, w, h, n, cols, seed, s = [0.6, 2]) { const R = Brush.rng(seed); for (let i = 0; i < n; i++) { c.fillStyle = Brush.a(R.pick(cols), R(0.12, 0.4)); circleOn(c, x + R(0, w), y + R(0, h), R(s[0], s[1])); c.fill(); } },

  // ---------- the land around
  set: {
    yard(c) {
      const S = '#b3a8a4', pts = BUMP.land(c, { tex: k => Brush.stones(k, 0, 0, 1440, 840, '#8d8291', 5, { row: 12, moss: 1.2 }), rim: 'rgba(255,248,226,0.75)' }, 3, k => {
        BUMP.flags(k, 0, 100, 1440, 740, '#bfae92', 8, 46, { moss: 1.1 }); BUMP.speck(k, 0, 0, 1440, 840, 900, ['#ffffff', '#6b5a4a', '#8fae5a'], 4);
      }); void pts;
      // the keep across the north side
      Brush.stones(c, 0, -10, 1440, 118, S, 11, { row: 17, moss: 0.8 }); c.fillStyle = 'rgba(30,20,60,0.3)'; c.fillRect(0, 104, 1440, 12); Brush.stones(c, 0, 84, 1440, 13, Brush.lite(S, 0.2), 12, { row: 12, moss: 0 });
      for (const x of [96, 208, 446, 994, 1232, 1344]) { c.save(); c.translate(x, 70); CASTLE.window(c, 22, 42, ['#9fd0ee', '#4f86b8']); c.restore(); }
      for (const [x, col, who] of [[152, '#e2643a', 0], [388, '#e2643a', 0], [1052, '#3f6fc4', 1], [1288, '#3f6fc4', 1]]) { c.save(); c.translate(x, 12); CASTLE.banner(c, 34, 78, col, who); c.restore(); }
      for (const [x, k] of [[300, 0], [1140, 1]]) { BUMP.bastion(c, x, 126, 40, 108, '#a99da2', 20 + k); }
      // ivy climbing it
      for (const [x, s] of [[30, 1], [500, 0.8], [936, 1], [1410, 0.9]]) { const R = Brush.rng(x); for (let i = 0; i < 90; i++) Brush.leaf(c, x + R(-44, 44) * s, 104 - R(0, 96) * s * (1 - Math.abs(R(-0.6, 0.6))), R(5, 9), R(0, 6.3), R.pick(['#5f9a4c', '#7cb85a', '#3f7a45'])); }
      // the gate and the royal box above it
      Brush.stones(c, 616, -10, 208, 130, '#bdb1a8', 31, { row: 15, moss: 0.3 }); c.fillStyle = '#241c30'; c.beginPath(); c.moveTo(672, 122); c.lineTo(672, 82); c.quadraticCurveTo(720, 40, 768, 82); c.lineTo(768, 122); c.fill(); c.strokeStyle = '#6b6478'; c.lineWidth = 4; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(680 + i * 16, 122); c.lineTo(680 + i * 16, 62); c.stroke(); } for (const y of [82, 102]) { c.beginPath(); c.moveTo(672, y); c.lineTo(768, y); c.stroke(); }
      c.strokeStyle = '#e0d6cc'; c.lineWidth = 9; c.beginPath(); c.moveTo(668, 122); c.lineTo(668, 82); c.quadraticCurveTo(720, 36, 772, 82); c.lineTo(772, 122); c.stroke(); c.fillStyle = '#c83f3c'; c.fillRect(622, 4, 196, 26); for (let i = 0; i < 8; i++) { c.fillStyle = i & 1 ? '#ffd873' : '#c83f3c'; c.beginPath(); c.arc(634 + i * 24.6, 30, 12.3, 0, 3.15); c.fill(); }
      // the drawbridge, down on the water
      BUMP.shade(c, 712, 196, 66, 9, 0.35); Brush.boards(c, 668, 122, 104, 66, '#a5713e', 5, { row: 11 }); for (const x of [668, 768]) { c.fillStyle = '#4a4558'; c.fillRect(x, 122, 5, 66); }
      // stands
      BUMP.stand(c, 330, 168, 262, 3, '#e2643a', '#fff0d6', 3); BUMP.stand(c, 848, 168, 262, 3, '#3f6fc4', '#fff0d6', 4);
      // the walls at the sides, with their towers
      BUMP.merlons(c, 166, 218, 166, 640, S, 40); BUMP.merlons(c, 1274, 218, 1274, 640, S, 60);
      for (const [x, y, f] of [[74, 330, '#e2643a'], [74, 610, '#ffd34a'], [1366, 330, '#3f6fc4'], [1366, 610, '#ffd34a']]) BUMP.bastion(c, x, y, 46, 74, '#b9adab', x + y, f);
      for (const [x, y] of [[36, 420], [58, 446], [1402, 420], [1380, 448], [30, 720], [1410, 720]]) Brush.barrel(c, x, y, 34); for (const [x, y] of [[112, 470], [1330, 500]]) Brush.crate(c, x, y, 28);
      for (const [x, y, s] of [[118, 200, 56], [1326, 198, 60], [24, 238, 80], [1418, 240, 80], [108, 742, 70], [1334, 742, 70]]) Brush.bush(c, x, y, s, { leaf: '#5f9a4c' }, x);
      BUMP.merlons(c, 210, 744, 1230, 744, '#a39894', 80); YARD.bunting(c, 60, 256, 60, 500, 0); for (const [a, b] of [[210, 470], [470, 720], [720, 970], [970, 1230]]) YARD.bunting(c, a, 716, b, 716, 14);
    },
    ice(c) {
      BUMP.land(c, { tex: k => { const g = k.createLinearGradient(0, 170, 0, 230); g.addColorStop(0, '#a9d4ee'); g.addColorStop(1, '#5a93c4'); k.fillStyle = g; k.fillRect(0, 0, 1440, 840); }, rim: '#ffffff' }, 7, k => {
        const g = k.createLinearGradient(0, 0, 0, 840); g.addColorStop(0, '#cfe0f6'); g.addColorStop(0.4, '#eef5ff'); g.addColorStop(1, '#d3e0f5'); k.fillStyle = g; k.fillRect(0, 0, 1440, 840); const R = Brush.rng(5);
        for (let i = 0; i < 120; i++) { const x = R(0, 1440), y = R(110, 840), r = R(30, 100); const q = k.createRadialGradient(x + r * 0.2, y - r * 0.2, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,0.5)'); q.addColorStop(0.6, 'rgba(180,200,236,0.16)'); q.addColorStop(1, 'rgba(180,200,236,0)'); k.fillStyle = q; k.fillRect(x - r, y - r, r * 2, r * 2); }
        for (const [x0, y0, x1, y1] of [[70, 250, 130, 640], [1370, 240, 1310, 650], [300, 770, 1100, 760]]) for (let i = 0; i < 34; i++) { const u = i / 33, s = i & 1 ? 5 : -5; k.fillStyle = 'rgba(120,150,205,0.5)'; k.beginPath(); k.ellipse(x0 + (x1 - x0) * u + s, y0 + (y1 - y0) * u + s * 0.6, 3.4, 2.4, 0, 0, 6.3); k.fill(); }
        BUMP.speck(k, 0, 0, 1440, 840, 500, ['#ffffff', '#9fc0ea'], 6);
      }, { n: 0.014, pow: 5 });
      const S = '#8f98b8', snow = (x, y, w, h = 9) => { c.fillStyle = '#ffffff'; rrOn(c, x, y - h * 0.6, w, h, h * 0.45); c.fill(); c.fillStyle = 'rgba(150,176,226,0.6)'; rrOn(c, x + 2, y + h * 0.12, w - 4, h * 0.28, 2); c.fill(); };
      Brush.stones(c, 0, -10, 1440, 112, S, 21, { row: 17, moss: 0 }); const g = c.createLinearGradient(0, 0, 0, 102); g.addColorStop(0, 'rgba(120,150,220,0.35)'); g.addColorStop(1, 'rgba(40,40,100,0.16)'); c.fillStyle = g; c.fillRect(0, 0, 1440, 104);
      Brush.stones(c, 0, 74, 1440, 13, Brush.lite(S, 0.18), 22, { row: 12, moss: 0 }); snow(-6, 74, 1452, 11); { const R = Brush.rng(9); for (let i = 0; i < 130; i++) { const x = R(0, 1440), l = R(7, 24); const q = c.createLinearGradient(0, 86, 0, 86 + l); q.addColorStop(0, '#ffffff'); q.addColorStop(1, 'rgba(160,214,246,0.7)'); c.fillStyle = q; c.beginPath(); c.moveTo(x - 3, 86); c.lineTo(x + 3, 86); c.lineTo(x, 86 + l); c.fill(); } }
      for (const x of [120, 246, 520, 920, 1194, 1320]) { c.save(); c.translate(x, 62); CASTLE.window(c, 22, 40, ['#ffe6a0', '#f2924a']); c.restore(); snow(x - 18, 66, 36, 7); }
      for (const [x, k] of [[380, 0], [1060, 1]]) { BUMP.bastion(c, x, 122, 44, 104, '#99a2c0', 25 + k); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(x, 19, 42, 12, 0, 0, 6.3); c.fill(); }
      // an igloo stand in the middle, tiers of snow for the crowd
      for (const [x, w] of [[430, 210], [800, 210]]) for (let r = 2; r >= 0; r--) { const y = 150 - r * 21; c.fillStyle = '#9fbce6'; rrOn(c, x + r * 8, y, w - r * 16, 20, 5); c.fill(); for (let i = 0; i < (w - r * 16) / 26; i++) { c.fillStyle = i & 1 ? '#dceafb' : '#cbdef6'; rrOn(c, x + r * 8 + i * 26 + 1, y + 3, 24, 15, 3); c.fill(); } snow(x + r * 8 - 2, y, w - r * 16 + 4, 8); }
      BUMP.shade(c, 712, 160, 66, 12); { const q = c.createRadialGradient(738, 96, 6, 720, 130, 74); q.addColorStop(0, '#ffffff'); q.addColorStop(0.6, '#d6e6fa'); q.addColorStop(1, '#96b2e0'); c.fillStyle = q; c.beginPath(); c.arc(720, 156, 58, 3.1416, 0); c.fill(); c.strokeStyle = 'rgba(110,146,206,0.7)'; c.lineWidth = 1.6; for (const k of [18, 34, 48]) { c.beginPath(); c.ellipse(720, 156 - k, Math.sqrt(58 * 58 - k * k), 4, 0, 0, 3.15); c.stroke(); } for (let i = 0; i < 16; i++) { const y = 156 - [2, 20, 36][i % 3], x = 676 + i * 5.8; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 13); c.stroke(); } c.fillStyle = '#c0d4f2'; c.beginPath(); c.arc(720, 158, 25, 3.1416, 0); c.fill(); c.fillStyle = '#26335e'; c.beginPath(); c.arc(720, 158, 18, 3.1416, 0); c.fill(); }
      const P = { leaf: '#4c7f7a', trunk: '#5a4a5a' }; for (const [x, y, s] of [[40, 190, 130], [108, 214, 96], [18, 330, 140], [96, 392, 90], [30, 520, 150], [104, 590, 100], [44, 716, 150], [1400, 190, 130], [1330, 216, 96], [1422, 340, 140], [1346, 404, 92], [1408, 530, 150], [1336, 600, 100], [1398, 716, 150], [214, 186, 80], [1232, 186, 84]]) { BUMP.shade(c, x - 8, y, s * 0.32, s * 0.08); Brush.tree(c, x, y, s, P, x + y, 'pine'); const R = Brush.rng(x + 1); for (let i = 0; i < 15; i++) { const k = R(0.12, 0.9), w = s * 0.24 * k; c.fillStyle = 'rgba(255,255,255,0.92)'; c.beginPath(); c.ellipse(x + R(-1, 1) * w, y - s * (1 - k * 0.86), s * 0.055 * (0.6 + k), s * 0.02, R(-0.3, 0.3), 0, 6.3); c.fill(); } }
      for (const [x, y, s] of [[150, 300, 40], [138, 660, 46], [1296, 300, 40], [1300, 660, 46], [620, 772, 40], [860, 786, 34]]) Brush.rock(c, x, y, s, { col: '#8e95b8', snow: '#ffffff' }, x);
      Brush.boards(c, 520, 758, 78, 10, '#a5713e', 3); for (const x of [530, 588]) { c.fillStyle = '#6b4630'; c.fillRect(x - 2, 762, 4, 20); } c.fillStyle = '#c83f3c'; rrOn(c, 548, 742, 30, 17, 5); c.fill(); c.fillStyle = '#fff3dc'; c.fillRect(548, 750, 30, 3.4);
    },
    fair(c) {
      const S = '#7f6f8f'; BUMP.land(c, { tex: k => Brush.stones(k, 0, 0, 1440, 840, '#6d6184', 5, { row: 12, moss: 0.5 }), rim: 'rgba(255,220,150,0.75)' }, 13, k => {
        BUMP.flags(k, 0, 90, 1440, 750, '#8f7788', 18, 34, { a: '#6a5a80', b: '#c9a59a' }); const R = Brush.rng(8); for (let i = 0; i < 230; i++) { k.save(); k.translate(R(0, 1440), R(110, 840)); k.rotate(R(0, 6.3)); k.fillStyle = Brush.a(R.pick(['#ffd34a', '#ff7a5a', '#6fd0c0', '#f2a0d0', '#fff3dc']), 0.75); k.fillRect(-3, -1.5, 6, 3); k.restore(); }
      });
      // the town behind, then a row of striped tents
      { const g = c.createLinearGradient(0, 0, 0, 110); g.addColorStop(0, '#2a2560'); g.addColorStop(1, '#5a3f7a'); c.fillStyle = g; c.fillRect(0, -10, 1440, 120); for (let i = 0; i < 17; i++) Brush.house(c, 30 + i * 88, 102, 88 + (i * 37 % 26), { wall: ['#8a6f94', '#7a6a9c', '#9a7488'][i % 3], roof: ['#6a3f6a', '#4f4a8a', '#7a4458'][i % 3], glass: i % 3 ? '#ffd27a' : '#3f3866' }, i); }
      const T2 = [[84, 170, 150, '#d8484a'], [250, 158, 132, '#3f9a8e'], [420, 160, 150, '#e0a03a'], [1018, 160, 150, '#c84f8a'], [1190, 158, 132, '#d8484a'], [1356, 170, 150, '#3f8fc0']];
      for (const [x, y, s, a] of T2) { BUMP.shade(c, x - 8, y + 2, s * 0.56, 9, 0.35); Brush.tent(c, x, y, s, { a, b: '#fff0d2' }); c.fillStyle = 'rgba(40,16,46,0.75)'; c.beginPath(); c.moveTo(x - s * 0.1, y); c.lineTo(x, y - s * 0.32); c.lineTo(x + s * 0.1, y); c.fill(); }
      // the merry-go-round in the middle
      BUMP.shade(c, 712, 172, 110, 13, 0.4); Brush.boards(c, 620, 152, 200, 20, '#b9834c', 3, { up: true, row: 14 }); for (let i = 0; i < 7; i++) { const x = 634 + i * 28.6; c.strokeStyle = '#ffd873'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 152); c.lineTo(x, 78); c.stroke(); if (i % 2 === 1) { const y = 122 + (i % 4) * 4, col = ['#f2b0c0', '#fff3dc', '#9fd0e8'][(i >> 1) % 3]; c.fillStyle = col; c.beginPath(); c.ellipse(x, y, 17, 9, 0, 0, 6.3); c.fill(); c.beginPath(); c.moveTo(x + 9, y - 2); c.lineTo(x + 17, y - 21); c.lineTo(x + 26, y - 15); c.lineTo(x + 16, y + 3); c.fill(); c.fillStyle = '#c83f5a'; rrOn(c, x - 7, y - 10, 13, 7, 3); c.fill(); c.strokeStyle = col; c.lineWidth = 4; for (const d of [-10, -4, 6, 12]) { c.beginPath(); c.moveTo(x + d, y + 5); c.lineTo(x + d + (d > 0 ? 4 : -4), y + 17); c.stroke(); } } }
      for (let i = 0; i < 12; i++) { c.fillStyle = i & 1 ? '#d8484a' : '#fff0d2'; const a = (i / 12 - 0.5), b = ((i + 1) / 12 - 0.5); c.beginPath(); c.moveTo(720, 14); c.lineTo(720 + a * 224, 72); c.lineTo(720 + b * 224, 72); c.fill(); c.beginPath(); c.arc(720 + (a + b) / 2 * 224, 72, 9.4, 0, 3.15); c.fill(); } c.fillStyle = '#ffd873'; circleOn(c, 720, 12, 6); c.fill();
      // booths at the sides
      const booth = (x, y, a, b, sg) => { BUMP.shade(c, x - 8, y + 2, 62, 10, 0.4); Brush.boards(c, x - 50, y - 34, 100, 34, '#8a5a3f', x, { row: 9 }); c.fillStyle = '#2a1a36'; c.fillRect(x - 46, y - 70, 92, 38); for (const d of [-48, 44]) { c.fillStyle = '#c98b4e'; c.fillRect(x + d, y - 74, 5, 74); } for (let i = 0; i < 8; i++) { c.fillStyle = i & 1 ? a : b; const X = x - 58 + i * 14.5; c.beginPath(); c.moveTo(X + 5, y - 92); c.lineTo(X + 17, y - 92); c.lineTo(X + 14.5, y - 66); c.arc(X + 7.25, y - 66, 7.25, 0, 3.15); c.fill(); } for (let i = 0; i < 5; i++) { c.fillStyle = ['#ffd34a', '#ff7a5a', '#6fd0c0', '#f2a0d0', '#9fb8ff'][(i + sg) % 5]; circleOn(c, x - 32 + i * 16, y - 44, 6.4); c.fill(); c.fillStyle = 'rgba(255,255,255,0.6)'; circleOn(c, x - 30 + i * 16, y - 46, 2); c.fill(); } };
      booth(72, 330, '#d8484a', '#fff0d2', 0); booth(64, 480, '#3f9a8e', '#fff0d2', 2); booth(78, 636, '#e0a03a', '#fff0d2', 1); booth(1368, 330, '#3f6fc4', '#fff0d2', 3); booth(1378, 480, '#c84f8a', '#fff0d2', 1); booth(1362, 636, '#d8484a', '#fff0d2', 4);
      for (const [x, y] of [[158, 262], [150, 560], [1282, 262], [1290, 560], [236, 744], [1204, 744], [560, 752], [880, 752], [560, 178], [880, 178]]) Brush.lamp(c, x, y, 84, { col: '#2f2648', glow: '#ffe08a' });
      for (const [x, y, k] of [[150, 410, 1], [1292, 410, 2], [420, 770, 3], [1010, 772, 4]]) { Brush.barrel(c, x, y, 30); Brush.crate(c, x + (k & 1 ? 26 : -26), y + 4, 24); }
      BUMP.merlons(c, 280, 806, 1160, 806, S, 90);
    },
    garden(c) {
      const hedge = (x, y, w, h, seed, d = 20) => { BUMP.shade(c, x + w / 2 - 8, y + h + 3, w * 0.54, 9, 0.3); const R = Brush.rng(seed); c.fillStyle = '#2f6a3c'; rrOn(c, x, y, w, h, 8); c.fill(); for (let i = 0; i < w * (h - d) / 26; i++) { const u = R(3, w - 3), v = R(3, h - d); Brush.leaf(c, x + u, y + v, R(5, 8), R(0, 6.3), R.pick(['#5fae4c', '#7cc85a', '#4c9a48', '#93d86a'])); } for (let i = 0; i < w * d / 26; i++) Brush.leaf(c, x + R(3, w - 3), y + h - R(1, d), R(5, 8), R(0, 6.3), R.pick(['#2f6f3e', '#3b8246', '#27603a'])); c.fillStyle = 'rgba(230,255,170,0.24)'; c.fillRect(x + 4, y + 1, w - 8, 4); };
      BUMP.land(c, { tex: k => Brush.stones(k, 0, 0, 1440, 840, '#a89a84', 5, { row: 12, moss: 1.4 }), rim: 'rgba(255,255,230,0.8)' }, 23, k => {
        for (let i = 0; i < 40; i++) { k.fillStyle = i & 1 ? '#7cc05a' : '#6cb14f'; k.save(); k.translate(i * 40, 0); k.beginPath(); k.moveTo(0, 0); k.lineTo(40, 0); k.lineTo(-20, 840); k.lineTo(-60, 840); k.fill(); k.restore(); } BUMP.speck(k, 0, 0, 1440, 840, 1800, ['#b8e070', '#3f8a44', '#ffffff'], 6, [0.6, 1.6]);
        k.strokeStyle = '#e8d6ac'; k.lineWidth = 46; k.lineJoin = 'round'; k.strokeRect(92, 214, 1256, 560); k.strokeStyle = 'rgba(150,116,74,0.4)'; k.lineWidth = 2; k.strokeRect(69, 191, 1302, 606); k.strokeRect(115, 237, 1210, 514); BUMP.speck(k, 60, 180, 1320, 640, 900, ['#ffffff', '#a88a5a'], 7, [0.8, 2]);
      }, { n: 0.012, pow: 5 });
      // palace wall with arches of roses, hedges, topiary
      Brush.stones(c, 0, -10, 1440, 84, '#efdcc0', 14, { row: 18, moss: 0.2 }); Brush.stones(c, 0, 58, 1440, 13, '#fff0d8', 15, { row: 12, moss: 0 }); c.fillStyle = 'rgba(60,40,70,0.24)'; c.fillRect(0, 71, 1440, 6);
      for (let i = 0; i < 12; i++) { const x = 60 + i * 120; c.save(); c.translate(x, 54); CASTLE.window(c, 30, 48, ['#bfe6f6', '#6fa8d0']); c.restore(); }
      for (const [x, w] of [[0, 300], [330, 250], [860, 250], [1140, 300]]) hedge(x, 78, w, 64, x + 3);
      for (const x of [614, 826]) { Brush.stones(c, x - 15, 40, 30, 92, '#f5e6cc', x, { row: 13, moss: 0.2, round: true }); c.fillStyle = '#fff8e6'; c.fillRect(x - 19, 36, 38, 8); } c.strokeStyle = '#3f8246'; c.lineWidth = 17; c.beginPath(); c.moveTo(614, 40); c.quadraticCurveTo(720, -34, 826, 40); c.stroke(); { const R = Brush.rng(5); for (let i = 0; i < 150; i++) { const u = R(0, 1), x = 614 + 212 * u, y = 40 - 74 * 2 * u * (1 - u) + R(-10, 10); if (i % 3) Brush.leaf(c, x, y, R(5, 9), R(0, 6.3), R.pick(['#5fae4c', '#7cc85a'])); else { c.fillStyle = R.pick(['#f2688a', '#ff9ab0', '#fff0f2']); circleOn(c, x, y, R(3, 5.4)); c.fill(); c.fillStyle = 'rgba(160,30,70,0.45)'; circleOn(c, x, y, 1.5); c.fill(); } } }
      // a fountain stair in the arch
      for (let i = 0; i < 4; i++) Brush.stones(c, 640 - i * 6, 84 + i * 15, 160 + i * 12, 15, i & 1 ? '#efdcc0' : '#f8ead2', 30 + i, { row: 14, moss: 0.1 });
      BUMP.stand(c, 340, 170, 230, 2, '#e88aa8', '#fff8e6', 7); BUMP.stand(c, 870, 170, 230, 2, '#7cc0e0', '#fff8e6', 8);
      const topi = (x, y, k, s) => { BUMP.shade(c, x - 6, y + 2, 26 * s, 7 * s); c.fillStyle = '#c4744a'; c.beginPath(); c.moveTo(x - 15 * s, y - 20 * s); c.lineTo(x + 15 * s, y - 20 * s); c.lineTo(x + 11 * s, y + 2); c.lineTo(x - 11 * s, y + 2); c.fill(); c.fillStyle = '#e09468'; c.fillRect(x - 17 * s, y - 24 * s, 34 * s, 6 * s); const R = Brush.rng(x + y), ball = (X, Y, r) => { c.fillStyle = '#2f6a3c'; circleOn(c, X, Y, r); c.fill(); for (let i = 0; i < r * r / 5; i++) { const a = R(0, 6.3), q = Math.sqrt(R(0, 1)) * r; Brush.leaf(c, X + Math.cos(a) * q, Y + Math.sin(a) * q, 5, R(0, 6.3), Math.sin(a) * q + Math.cos(a) * q * -0.4 < 0 ? R.pick(['#7cc85a', '#93d86a', '#5fae4c']) : R.pick(['#3b8246', '#2f6f3e'])); } }; if (k === 0) { ball(x, y - 42 * s, 21 * s); ball(x, y - 74 * s, 14 * s); ball(x, y - 95 * s, 9 * s); } else { ball(x, y - 44 * s, 20 * s); ball(x + 4 * s, y - 74 * s, 14 * s); ball(x - 3 * s, y - 94 * s, 5 * s); ball(x + 9 * s, y - 95 * s, 5 * s); } };
      topi(200, 182, 0, 0.9); topi(1240, 182, 1, 0.9); topi(150, 330, 1, 1); topi(150, 560, 0, 1); topi(1290, 330, 0, 1); topi(1290, 560, 1, 1);
      for (const [x, y, w, h] of [[-10, 250, 70, 130], [-10, 440, 70, 130], [-10, 640, 74, 150], [1380, 250, 70, 130], [1380, 440, 70, 130], [1376, 640, 74, 150]]) hedge(x, y, w, h, x + y + 99);
      { const R = Brush.rng(12); for (const [x, y, n] of [[110, 690, 26], [1330, 690, 26], [210, 800, 30], [1220, 800, 30], [240, 150, 14], [1200, 150, 14]]) for (let i = 0; i < n; i++) { const X = x + R(-60, 60), Y = y + R(-16, 16), col = R.pick(['#ff7a9a', '#ffd34a', '#ffffff', '#c89af0', '#ff9a4a']); Brush.leaf(c, X, Y + 3, 6, R(0, 6.3), '#4c9a48'); c.fillStyle = col; for (let k = 0; k < 5; k++) { circleOn(c, X + Math.cos(k * 1.257) * 3, Y + Math.sin(k * 1.257) * 3, 2.2); c.fill(); } c.fillStyle = '#fff0a0'; circleOn(c, X, Y, 1.7); c.fill(); } }
      hedge(280, 772, 300, 54, 44); hedge(860, 772, 300, 54, 45);
    },
    dragon(c) {
      const rock = (k, x, y, w, h, seed, col) => { const R = Brush.rng(seed); k.fillStyle = col; k.fillRect(x, y, w, h); for (let i = 0; i < w * h / 700; i++) { const X = x + R(0, w), Y = y + R(0, h), r = R(12, 40), q = Brush.mix(col, R() < 0.5 ? '#6b4a52' : '#1d1424', R(0.1, 0.5)); k.fillStyle = q; k.beginPath(); for (let j = 0; j < 7; j++) { const a = j / 7 * 6.28; k.lineTo(X + Math.cos(a) * r * R(0.7, 1.1), Y + Math.sin(a) * r * 0.7 * R(0.7, 1.1)); } k.closePath(); k.fill(); k.strokeStyle = Brush.a('#ffb080', 0.14); k.lineWidth = 1.4; k.beginPath(); k.moveTo(X - r * 0.6, Y - r * 0.4); k.lineTo(X + r * 0.4, Y - r * 0.5); k.stroke(); } };
      BUMP.land(c, { tex: k => { rock(k, 0, 0, 1440, 840, 3, '#33202c'); const g = k.createLinearGradient(0, 170, 0, 216); g.addColorStop(0, 'rgba(255,120,40,0)'); g.addColorStop(1, 'rgba(255,130,40,0.75)'); k.fillStyle = g; k.fillRect(0, 0, 1440, 330); }, rim: 'rgba(255,170,80,0.75)' }, 33, k => { rock(k, 0, 0, 1440, 840, 9, '#4f3a4a'); const g = k.createRadialGradient(720, 430, 420, 720, 430, 820); g.addColorStop(0, 'rgba(255,120,50,0.34)'); g.addColorStop(0.5, 'rgba(120,30,40,0.1)'); g.addColorStop(1, 'rgba(14,6,24,0.55)'); k.fillStyle = g; k.fillRect(0, 0, 1440, 840); }, { n: 0.03, pow: 4.5, x0: 184 });
      // the cave wall, old pillars, hanging spikes
      rock(c, 0, -10, 1440, 100, 14, '#3a2836'); { const g = c.createLinearGradient(0, 0, 0, 100); g.addColorStop(0, 'rgba(10,4,20,0.7)'); g.addColorStop(1, 'rgba(255,110,50,0.16)'); c.fillStyle = g; c.fillRect(0, -10, 1440, 104); const R = Brush.rng(6); for (let i = 0; i < 40; i++) { const x = R(0, 1440), l = R(20, 64), w = R(7, 17); const q = c.createLinearGradient(x - w, 0, x + w, 0); q.addColorStop(0, '#22141f'); q.addColorStop(1, '#6a4a55'); c.fillStyle = q; c.beginPath(); c.moveTo(x - w, -4); c.lineTo(x + w, -4); c.lineTo(x + R(-3, 3), l); c.fill(); } }
      for (const [x, h] of [[70, 150], [250, 130], [1190, 130], [1370, 150]]) { BUMP.shade(c, x - 8, 164, 36, 9, 0.4); Brush.stones(c, x - 22, 160 - h, 44, h, '#7a6470', x, { row: 16, moss: 0, round: true }); for (const y of [160 - h, 150]) { Brush.stones(c, x - 28, y, 56, 12, '#94808a', x + y, { row: 11, moss: 0 }); } }
      // heaps of treasure (this is what it sleeps on)
      const heap = (x, y, w, h, seed) => { const R = Brush.rng(seed); BUMP.shade(c, x - 6, y + 2, w * 0.56, h * 0.14, 0.45); c.fillStyle = '#8a5418'; c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x - w * 0.2, y - h * 1.02, x, y - h); c.quadraticCurveTo(x + w * 0.24, y - h * 0.94, x + w / 2, y); c.fill(); for (let i = 0; i < w * h / 34; i++) { const u = R(-1, 1), v = R(0, 1) * (1 - Math.abs(u) ** 1.7), X = x + u * w / 2, Y = y - v * h, q = R(0, 1); c.fillStyle = q < 0.2 ? '#fff0a8' : q < 0.6 ? '#ffc93f' : '#d9912a'; c.beginPath(); c.ellipse(X, Y, 4.6, R(1.8, 3.8), R(-0.6, 0.6), 0, 6.3); c.fill(); c.strokeStyle = 'rgba(110,56,10,0.6)'; c.lineWidth = 0.8; c.stroke(); } for (let i = 0; i < w / 26; i++) { const X = x + R(-0.36, 0.36) * w, Y = y - R(0.15, 0.7) * h, s = R(5, 9), col = R.pick(['#e8485a', '#4fc0e8', '#6fd87a', '#c88af0']); c.fillStyle = Brush.dark(col, 0.3); c.beginPath(); c.moveTo(X - s, Y - s * 0.3); c.lineTo(X, Y + s); c.lineTo(X + s, Y - s * 0.3); c.lineTo(X + s * 0.5, Y - s * 0.9); c.lineTo(X - s * 0.5, Y - s * 0.9); c.fill(); c.fillStyle = Brush.lite(col, 0.4); c.beginPath(); c.moveTo(X - s * 0.4, Y - s * 0.3); c.lineTo(X, Y + s * 0.8); c.lineTo(X + s * 0.4, Y - s * 0.3); c.lineTo(X, Y - s * 0.8); c.fill(); } };
      heap(410, 170, 250, 92, 1); heap(1030, 170, 250, 92, 2); heap(720, 168, 330, 74, 3); heap(70, 330, 190, 90, 4); heap(1372, 330, 190, 90, 5); heap(56, 640, 210, 120, 6); heap(1388, 640, 210, 120, 7); heap(300, 826, 240, 70, 8); heap(1140, 826, 240, 70, 9);
      for (const [x, y] of [[92, 268], [1350, 584], [330, 124]]) { c.fillStyle = '#5a3418'; rrOn(c, x - 30, y - 20, 60, 26, 3); c.fill(); c.fillStyle = '#8a5630'; rrOn(c, x - 28, y - 18, 56, 22, 2); c.fill(); c.fillStyle = '#7a4a28'; c.beginPath(); c.moveTo(x - 30, y - 24); c.quadraticCurveTo(x, y - 60, x + 30, y - 24); c.fill(); c.fillStyle = '#ffd34a'; c.fillRect(x - 5, y - 24, 10, 12); c.fillRect(x - 30, y - 24, 60, 4); }
      for (const [x, y] of [[146, 470], [1294, 470], [560, 770], [880, 770]]) { BUMP.shade(c, x - 6, y + 2, 24, 7, 0.4); c.strokeStyle = '#2a2230'; c.lineWidth = 5; for (const d of [-13, 0, 13]) { c.beginPath(); c.moveTo(x + d * 0.6, y - 26); c.lineTo(x + d, y); c.stroke(); } c.fillStyle = '#2a2230'; c.beginPath(); c.ellipse(x, y - 34, 24, 13, 0, 0, 3.15); c.lineTo(x - 24, y - 36); c.lineTo(x + 24, y - 36); c.fill(); c.fillStyle = '#5a4c60'; c.beginPath(); c.ellipse(x, y - 36, 24, 7, 0, 0, 6.3); c.fill(); c.fillStyle = '#ff8a2a'; c.beginPath(); c.ellipse(x, y - 36, 19, 5, 0, 0, 6.3); c.fill(); }
      for (const [x, y, s] of [[150, 214, 54], [1296, 216, 54], [150, 588, 60], [1292, 720, 60], [170, 742, 54], [700, 812, 44]]) Brush.rock(c, x, y, s, { col: '#5d4656' }, x + y);
      // a knight's lost things
      c.save(); c.translate(1130, 208); c.rotate(-0.5); c.restore(); c.strokeStyle = '#c9d0de'; c.lineWidth = 5; c.beginPath(); c.moveTo(196, 806); c.lineTo(244, 772); c.stroke(); c.strokeStyle = '#d9a548'; c.lineWidth = 6; c.beginPath(); c.moveTo(196, 788); c.lineTo(212, 806); c.stroke();
    },
  },

  // ---------- the floors (level coordinates; the island is about 270..1170 x 230..610)
  spots(c, homes, ringCol) { for (const k of [0, 1]) { const x = 720 + (k ? homes : -homes), col = k ? '#4f86e8' : '#ff7a3c'; c.save(); c.translate(x, 420); c.globalAlpha = 0.9; c.strokeStyle = ringCol; c.lineWidth = 7; circleOn(c, 0, 0, 35); c.stroke(); c.strokeStyle = col; c.lineWidth = 4; circleOn(c, 0, 0, 35); c.stroke(); c.globalAlpha = 0.75; c.translate(0, 4); CASTLE.crest(c, k, 21, col); c.restore(); } },
  wear(c, a = 0.3) { const g = c.createRadialGradient(760, 380, 60, 720, 420, 520); g.addColorStop(0, `rgba(255,244,214,${a * 0.7})`); g.addColorStop(0.5, 'rgba(255,244,214,0)'); g.addColorStop(1, `rgba(40,22,70,${a})`); c.fillStyle = g; c.fillRect(240, 200, 960, 440); },
  top: {
    yard(c) {
      const R = Brush.rng(4); BUMP.flags(c, 250, 210, 940, 420, '#dcc398', 6, 44, { moss: 0.9, a: '#b99a6c', b: '#fff2d4' });
      // a round mosaic of stones about the fountain
      const cols = ['#f0dfba', '#e3cda0', '#d9bd8c', '#c97a55', '#5f8fae']; c.fillStyle = '#8d7350'; circleOn(c, 720, 420, 172); c.fill();
      for (let r = 0; r < 7; r++) { const q = 50 + r * 17.4, n = Math.round(q * 0.42); for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + r * 0.3, b = a + 6.2832 / n - 0.035 * 50 / q * 1.4, col = r === 6 ? (i % 4 < 2 ? cols[3] : cols[0]) : r === 3 ? (i % 6 < 3 ? cols[4] : cols[0]) : Brush.mix(R.pick(cols.slice(0, 3)), '#ffffff', R(0, 0.14)); c.fillStyle = col; c.beginPath(); c.arc(720, 420, q + 16, a, b); c.arc(720, 420, q + 1, b, a, true); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.2; c.beginPath(); c.arc(720, 420, q + 14.6, a + 0.02, b - 0.02); c.stroke(); } }
      // paths of darker stone to both homes, puddles, daisies in the joints
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) for (const d of [-1, 0, 1]) { c.fillStyle = Brush.mix('#c99a6a', '#f0d8a8', R(0, 0.6)); rrOn(c, 720 + s * (196 + i * 26) - 12, 420 + d * 20 - 9, 24, 18, 4); c.fill(); }
      for (const [x, y, w] of [[470, 330, 38], [930, 520, 46], [610, 560, 30], [880, 290, 26]]) { c.fillStyle = 'rgba(94,140,170,0.5)'; c.beginPath(); c.ellipse(x, y, w, w * 0.42, 0.1, 0, 6.3); c.fill(); c.fillStyle = 'rgba(230,248,255,0.55)'; c.beginPath(); c.ellipse(x + w * 0.2, y - w * 0.1, w * 0.4, w * 0.12, 0.1, 0, 6.3); c.fill(); }
      for (let i = 0; i < 60; i++) { const x = R(300, 1140), y = R(240, 600); Brush.leaf(c, x, y, 6, R(0, 6.3), '#6f9a4c'); if (i % 3 === 0) { c.fillStyle = '#fff'; circleOn(c, x + 4, y - 3, 2.4); c.fill(); c.fillStyle = '#ffd34a'; circleOn(c, x + 4, y - 3, 1); c.fill(); } }
      BUMP.spots(c, 300, '#f4e6c4'); BUMP.wear(c, 0.26);
    },
    ice(c) {
      const R = Brush.rng(8), g = c.createRadialGradient(780, 350, 30, 720, 420, 480); g.addColorStop(0, '#f2fbff'); g.addColorStop(0.5, '#c3e6f7'); g.addColorStop(1, '#8cc4e6'); c.fillStyle = g; c.fillRect(250, 210, 940, 420);
      // deep blue shapes and frozen fish under it
      for (let i = 0; i < 26; i++) { const x = R(280, 1160), y = R(240, 600), r = R(20, 70); const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(70,140,196,0.3)'); q.addColorStop(1, 'rgba(70,140,196,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
      for (const [x, y, a, col] of [[430, 330, 0.3, '#ff9a5a'], [1000, 500, 2.7, '#ffd34a'], [860, 300, 0.9, '#ff7a8a'], [560, 540, -0.4, '#6fd0c0']]) { c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = 0.42; c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 20, 9, 0, 0, 6.3); c.fill(); c.beginPath(); c.moveTo(-16, 0); c.lineTo(-30, -9); c.lineTo(-30, 9); c.fill(); c.fillStyle = '#26335e'; circleOn(c, 11, -2, 2); c.fill(); c.restore(); }
      // cracks and skate lines
      const crack = (x, y, a, l) => { for (let i = 0; i < 7 && l > 6; i++) { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l * 0.8; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke(); c.strokeStyle = 'rgba(60,120,180,0.4)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y + 1.6); c.lineTo(X, Y + 1.6); c.stroke(); if (R() < 0.5 && l > 14) crack(X, Y, a + R.sign() * R(0.6, 1.2), l * 0.62); x = X; y = Y; a += R(-0.6, 0.6); l *= R(0.75, 1); } };
      for (let i = 0; i < 15; i++) crack(R(300, 1140), R(250, 590), R(0, 6.3), R(20, 38)); c.lineCap = 'round'; for (let i = 0; i < 70; i++) { c.strokeStyle = `rgba(255,255,255,${R(0.25, 0.6)})`; c.lineWidth = R(0.8, 1.8); const x = R(290, 1150), y = R(240, 600), r = R(30, 130), a = R(0, 6.3); c.beginPath(); c.ellipse(x, y, r, r * 0.7, 0, a, a + R(0.3, 1.2)); c.stroke(); }
      // the great snowflake cut in the middle
      c.save(); c.translate(720, 420); for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * 1.0472); for (const [col, w, d] of [['rgba(62,120,186,0.55)', 8, 1.6], ['#ffffff', 5, 0]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(0, d); c.lineTo(112, d); for (const [q, l] of [[34, 22], [62, 30], [88, 18]]) { c.moveTo(q + l * 0.8, -l + d); c.lineTo(q, d); c.lineTo(q + l * 0.8, l + d); } c.stroke(); } c.restore(); } c.fillStyle = '#ffffff'; circleOn(c, 0, 0, 12); c.fill(); c.restore();
      for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, x = 720 + Math.cos(a) * 428 * R(0.9, 1.03), y = 420 + Math.sin(a) * 178 * R(0.88, 1.04), r = R(20, 50); const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,0.95)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
      BUMP.spots(c, 285, '#ffffff');
    },
    fair(c) {
      Brush.boards(c, 250, 210, 940, 420, '#a8703f', 9, { row: 21 }); const R = Brush.rng(3);
      // a harlequin carpet painted on the boards, a ring of gold where the gloves reach
      const a = ['#b83f52', '#f0dcb4', '#2f8a86']; c.save(); c.beginPath(); c.rect(250, 210, 940, 420); c.clip(); c.globalAlpha = 0.8; for (let j = -6; j <= 6; j++) for (let i = -9; i <= 9; i++) { const x = 720 + i * 52 + (j & 1 ? 26 : 0), y = 420 + j * 34; c.fillStyle = a[((i + (j >> 1)) % 3 + 3) % 3]; c.beginPath(); c.moveTo(x, y - 32); c.lineTo(x + 24.6, y); c.lineTo(x, y + 32); c.lineTo(x - 24.6, y); c.fill(); } c.restore();
      c.save(); c.globalAlpha = 0.5; for (let i = 0; i < 700; i++) { c.fillStyle = R() < 0.5 ? '#6b3f26' : '#d9a05f'; c.fillRect(R(250, 1190), R(210, 630), R(8, 46), R(0.6, 1.5)); } c.restore();
      for (const [r, col, w] of [[184, '#4a2436', 13], [184, '#ffcf5a', 8], [170, '#4a2436', 3], [60, '#4a2436', 9], [60, '#ffcf5a', 5]]) { c.strokeStyle = col; c.lineWidth = w; circleOn(c, 720, 420, r); c.stroke(); } for (let i = 0; i < 24; i++) { const q = i / 24 * 6.283; c.fillStyle = '#4a2436'; circleOn(c, 720 + Math.cos(q) * 184, 420 + Math.sin(q) * 184, 5); c.fill(); c.fillStyle = '#fff6d0'; circleOn(c, 720 + Math.cos(q) * 184, 420 + Math.sin(q) * 184, 3.2); c.fill(); }
      for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) { const q = k * 3.1416 + i * 0.42 + 0.3, x = 720 + Math.cos(q) * 116, y = 420 + Math.sin(q) * 116; c.save(); c.translate(x, y); c.rotate(q + 1.5708); c.fillStyle = 'rgba(255,240,190,0.85)'; c.beginPath(); c.moveTo(14, 0); c.lineTo(-8, -13); c.lineTo(-3, 0); c.lineTo(-8, 13); c.fill(); c.restore(); }
      BUMP.spots(c, 330, '#fff0d2'); BUMP.wear(c, 0.34);
    },
    garden(c) {
      const R = Brush.rng(7); for (let i = 0; i < 26; i++) { const g = c.createLinearGradient(0, 210, 0, 630); g.addColorStop(0, i & 1 ? '#9ad668' : '#83c456'); g.addColorStop(1, i & 1 ? '#7fc054' : '#6bad47'); c.fillStyle = g; c.fillRect(250 + i * 37, 210, 37.4, 420); } BUMP.speck(c, 250, 210, 940, 420, 2600, ['#c8f08a', '#4a9444', '#ffffff'], 5, [0.5, 1.5]); for (let i = 0; i < 900; i++) { const x = R(250, 1190), y = R(210, 630); c.strokeStyle = Brush.a(R() < 0.5 ? '#4f9a44' : '#c6ee8a', 0.55); c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + R(-2, 2), y - R(3, 6)); c.stroke(); }
      // gravel: a ring round the statue and the lanes that lead to the ramps
      const gravel = d => { c.beginPath(); c.arc(720, 420, 100 + d, 0, 6.3); c.fill(); for (const [x0, x1, y, h] of [[290, 632, 420, 30], [808, 1150, 420, 30], [390, 462, 345, 43], [618, 760, 345, 43], [680, 822, 495, 43], [978, 1050, 495, 43], [390, 440, 385, 40], [1000, 1050, 455, 40], [440, 680, 485, 40], [760, 1000, 355, 40]]) { rrOn(c, x0 - d, y - h - d, x1 - x0 + d * 2, h * 2 + d * 2, 16); c.fill(); } };
      c.fillStyle = '#8f7444'; gravel(4); c.fillStyle = '#f4e8c6'; gravel(2); c.fillStyle = '#e6d5a8'; gravel(0); c.fillStyle = '#7fbf55'; circleOn(c, 720, 420, 47); c.fill(); c.strokeStyle = '#c9b48a'; c.lineWidth = 5; circleOn(c, 720, 420, 48); c.stroke();
      { const tmp = R; for (let i = 0; i < 1500; i++) { const x = tmp(290, 1150), y = tmp(300, 540); c.fillStyle = Brush.a(tmp.pick(['#ffffff', '#b8986a', '#8f744c']), 0.4); circleOn(c, x, y, tmp(0.6, 1.7)); c.fill(); } }
      // flower knots in the corners and round the statue
      const rose = (x, y, r, n, cols) => { for (let i = 0; i < n; i++) { const a = R(0, 6.3), q = Math.sqrt(R(0, 1)) * r, X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q * 0.8; Brush.leaf(c, X, Y + 2, 6, R(0, 6.3), '#4c9a48'); c.fillStyle = R.pick(cols); circleOn(c, X, Y, R(2, 3.6)); c.fill(); c.fillStyle = 'rgba(255,250,200,0.9)'; circleOn(c, X, Y, 1); c.fill(); } };
      rose(720, 420, 40, 90, ['#ff7a9a', '#ffb0c4', '#fff0f4']); for (const [x, y] of [[420, 565], [1020, 275], [560, 275], [880, 565], [700, 270], [740, 572], [330, 300], [1110, 540]]) rose(x, y, 24, 30, ['#ffd34a', '#ff9a5a', '#ffffff', '#c89af0']);
      // the ponds' stone rims
      for (const [x, y] of [[480, 300], [840, 450]]) { Brush.stones(c, x - 9, y - 9, 138, 108, '#d8cbb2', x, { row: 10, moss: 0.6 }); c.fillStyle = '#1b6f78'; c.fillRect(x, y, 120, 90); }
      BUMP.spots(c, 375, '#fff8e0'); BUMP.wear(c, 0.2);
    },
    dragon(c) {
      const R = Brush.rng(5), s = 23, col = '#5d4a5c'; c.fillStyle = '#251722'; c.fillRect(250, 210, 940, 420);
      for (let j = 0; j < 14; j++) for (let i = 0; i < 25; i++) { const x = 250 + i * s * 1.732 + (j & 1 ? s * 0.866 : 0), y = 206 + j * s * 1.5, q = Brush.mix(col, R() < 0.5 ? '#8a6a72' : '#33222f', R(0, 0.5)); const hex = (r, dy) => { c.beginPath(); for (let k = 0; k < 6; k++) { const a = k * 1.0472 + 0.5236; c.lineTo(x + Math.cos(a) * r, y + dy + Math.sin(a) * r); } c.closePath(); }; hex(s - 1.6, 0); c.fillStyle = Brush.dark(q, 0.35); c.fill(); hex(s - 3, -1.4); const g = c.createLinearGradient(x - s, y + s, x + s, y - s); g.addColorStop(0, Brush.dark(q, 0.2)); g.addColorStop(1, Brush.lite(q, 0.12)); c.fillStyle = g; c.fill(); if (R() < 0.13) { c.strokeStyle = 'rgba(255,120,50,0.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - 9, y - 6); c.lineTo(x, y + 2); c.lineTo(x + 6, y - 3); c.lineTo(x + 11, y + 7); c.stroke(); } }
      // a gold dragon laid into the floor, biting its tail
      for (const [w, cc] of [[17, '#5a2f18'], [12, '#d99a34'], [5, '#ffd873']]) { c.strokeStyle = cc; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 80; i++) { const a = -0.9 + i / 80 * 5.6, r = 128 + Math.sin(a * 7) * 7; c.lineTo(720 + Math.cos(a) * r * 1.25, 420 + Math.sin(a) * r); } c.stroke(); }
      for (let i = 0; i < 26; i++) { const a = -0.7 + i / 26 * 5.2, r = 141 + Math.sin(a * 7) * 7; c.save(); c.translate(720 + Math.cos(a) * r * 1.25, 420 + Math.sin(a) * r); c.rotate(a); c.fillStyle = '#ffcf5a'; c.beginPath(); c.moveTo(-3, -6); c.lineTo(9, 0); c.lineTo(-3, 6); c.fill(); c.restore(); }
      c.save(); c.translate(720 + Math.cos(-0.98) * 160, 420 + Math.sin(-0.98) * 130); c.rotate(0.65); for (const [q, cc] of [[1.16, '#5a2f18'], [1, '#ffcf5a']]) { c.fillStyle = cc; c.beginPath(); c.moveTo(-20 * q, -13 * q); c.quadraticCurveTo(12 * q, -20 * q, 30 * q, -4 * q); c.lineTo(20 * q, 3 * q); c.lineTo(30 * q, 9 * q); c.quadraticCurveTo(6 * q, 20 * q, -20 * q, 12 * q); c.closePath(); c.fill(); } c.fillStyle = '#c8303a'; circleOn(c, 6, -6, 3.4); c.fill(); c.restore();
      for (let i = 0; i < 90; i++) { const a = R(0, 6.3), x = 720 + Math.cos(a) * R(300, 440), y = 420 + Math.sin(a) * R(140, 190); c.fillStyle = 'rgba(20,8,20,0.5)'; c.beginPath(); c.ellipse(x - 1, y + 2, 5, 3, 0, 0, 6.3); c.fill(); c.fillStyle = R() < 0.5 ? '#ffc93f' : '#e8a22e'; c.beginPath(); c.ellipse(x, y, 4.6, 3.2, 0, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,250,200,0.8)'; c.beginPath(); c.ellipse(x + 1, y - 1, 1.8, 0.9, 0, 0, 6.3); c.fill(); }
      BUMP.spots(c, 300, '#2a1826'); BUMP.wear(c, 0.32);
    },
  },

  // ---------- who watches
  fans: {
    yard: [[352, 156, 'bear', 0], [392, 134, 'cat', 0], [430, 156, 'bunny', 0], [470, 112, 'pig', 0], [505, 156, 'frog', 0], [545, 134, 'duck', 0], [574, 156, 'fox', 0], [368, 112, 'sheep', 0], [866, 156, 'fox', 1], [902, 134, 'frog', 1], [944, 156, 'cat', 1], [984, 112, 'bear', 1], [1020, 156, 'duck', 1], [1058, 134, 'bunny', 1], [1092, 156, 'pig', 1], [1078, 112, 'sheep', 1], [112, 300, 'pig', 0], [116, 540, 'cat', 0], [1326, 420, 'bear', 1], [1330, 590, 'frog', 1]],
    ice: [[448, 156, 'bear', 0], [492, 135, 'bunny', 0], [536, 156, 'fox', 0], [580, 135, 'sheep', 0], [614, 156, 'cat', 0], [824, 156, 'pig', 1], [866, 135, 'duck', 1], [908, 156, 'bunny', 1], [952, 135, 'cat', 1], [990, 156, 'bear', 1], [536, 114, 'frog', 0], [908, 114, 'frog', 1], [142, 470, 'fox', 0], [152, 560, 'pig', 0], [1296, 460, 'sheep', 1], [1290, 548, 'fox', 1], [560, 752, 'bear', 0]],
    fair: [[330, 184, 'cat', 0], [372, 178, 'fox', 0], [500, 184, 'pig', 0], [540, 190, 'bunny', 0], [596, 186, 'bear', 0], [848, 186, 'duck', 1], [906, 190, 'frog', 1], [946, 184, 'sheep', 1], [1086, 180, 'cat', 1], [1124, 186, 'bear', 1], [130, 376, 'sheep', 0], [134, 516, 'frog', 0], [144, 672, 'fox', 0], [1310, 376, 'pig', 1], [1306, 516, 'bunny', 1], [1296, 676, 'cat', 1]],
    garden: [[362, 156, 'bunny', 0], [404, 134, 'pig', 0], [446, 156, 'cat', 0], [490, 134, 'fox', 0], [540, 156, 'duck', 0], [892, 156, 'frog', 1], [934, 134, 'bear', 1], [980, 156, 'sheep', 1], [1024, 134, 'cat', 1], [1074, 156, 'bunny', 1], [98, 420, 'bear', 0], [108, 470, 'duck', 0], [1340, 420, 'fox', 1], [1330, 470, 'pig', 1], [676, 140, 'sheep', 0], [764, 140, 'sheep', 1]],
    dragon: [],
  },
  floats: {
    yard: [[222, 230, 'duck', 0, 'boat'], [1216, 640, 'frog', 1, 'boat'], [440, 664, 'bunny', 0, 'ring'], [1010, 210, 'pig', 1, 'ring'], [690, 668, 'cat', 1, 'boat']],
    ice: [[232, 250, 'bear', 0, 'floe'], [1210, 610, 'bunny', 1, 'floe'], [520, 668, 'cat', 0, 'floe'], [960, 666, 'fox', 1, 'floe']],
    fair: [[226, 440, 'cat', 0, 'boat'], [1214, 380, 'fox', 1, 'boat'], [560, 668, 'bear', 0, 'boat'], [900, 664, 'sheep', 1, 'boat']],
    garden: [[222, 250, 'frog', 0, 'pad'], [1220, 600, 'duck', 1, 'pad'], [470, 668, 'frog', 1, 'pad'], [930, 662, 'bunny', 1, 'boat'], [540, 352, 'duck', 0, null], [900, 502, 'duck', 1, null]],
    dragon: [[226, 420, 'pig', 0, 'pot'], [1214, 440, 'sheep', 1, 'pot'], [430, 668, 'bear', 0, 'pot'], [1000, 666, 'cat', 1, 'pot'], [300, 214, 'frog', 0, 'pot'], [1146, 214, 'fox', 1, 'pot']],
  },
};
KEPT.push(BUMP.cache);
