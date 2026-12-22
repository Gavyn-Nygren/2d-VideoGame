/* Pip & Bo - World 40 Colossus March: colour and life for the desert of Part 1 (sky, oasis, camp, sphinx, caravan). */
'use strict';

/* Between the far dunes and the running ground. All of it is scenery: nobody stands on it.
     IRON_ART.desertSky(g, k)        the painter's sky over the paper: teal above, peach at the horizon, gold sand below
                                     (k 0..1 how far along the march: the afternoon turns to evening)
     IRON_ART.oasis()  .camp(k)  .sphinx()   sheets, anchored at the middle of their foot
     IRON_ART.caravan(g, x, y, t, n) n camels with coloured loads walking to the left, their people beside them (live)
     IRON_ART.kite(g, x, y, t, i)    a paper kite on its string over the camp (live)
     IRON_ART.dustDevil(g, x, y, t)  a small whirl of sand wandering by (live)
     IRON_ART.balloon(g, x, y, t, s, i)  a striped balloon with somebody waving from the basket (live, Part 2) */

const IRON_CLOTH = ['#c9503a', '#3f8f86', '#e2a93a', '#4d7fa3', '#b4603e'];
IRON_ART.desertSky = (g, k) => {
  const mix = (a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',');
  const q = g.createLinearGradient(0, 0, 0, H);
  q.addColorStop(0, `rgb(${mix([146, 198, 200], [122, 158, 178])})`); q.addColorStop(0.3, `rgb(${mix([206, 224, 206], [214, 190, 172])})`);
  q.addColorStop(0.52, `rgb(${mix([255, 226, 180], [255, 188, 140])})`); q.addColorStop(0.62, `rgb(${mix([252, 220, 172], [250, 196, 148])})`); q.addColorStop(1, `rgb(${mix([246, 208, 156], [240, 186, 138])})`);
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = q; g.fillRect(0, 0, W, H); g.restore();
};
// a date palm in ink and wash: a leaning ringed trunk, drooping fronds, dates
function ironPalm(d, x, y, h, lean, s = 1) {
  const tx = x + lean, ty = y - h;
  const trunk = [[x - 5 * s, y], [x + lean * 0.35 - 4 * s, y - h * 0.5], [tx - 3 * s, ty], [tx + 3 * s, ty], [x + lean * 0.35 + 4 * s, y - h * 0.5], [x + 5 * s, y]];
  d.shape(trunk, { fill: '#b98a56', w: 1.4, curve: true });
  for (let i = 1; i < h / 8; i++) { const k = i * 8 / h, cx = x + lean * k * (0.7 + 0.3 * k); d.stroke([[cx - 4 * s, y - i * 8 + 1], [cx, y - i * 8 - 1.5], [cx + 4 * s, y - i * 8 + 1]], { w: 0.7, curve: true, sh: 0, alpha: 0.7 }); }
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i + 0.5) / 9 * Math.PI, L = (34 + d.r() * 12) * s, ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.55 + 15 * s * Math.abs(Math.cos(a)) + 4 * s, mx = tx + Math.cos(a) * L * 0.5, my = ty + Math.sin(a) * L * 0.62 - 6 * s;
    d.wash([[tx, ty - 2], [mx - 1, my - 5 * s], [ex, ey], [mx + 1, my + 6 * s]], i % 2 ? '#6f9a52' : '#4f7f4a', { alpha: 0.85, off: 0.6 });
    d.stroke([[tx, ty], [mx, my], [ex, ey]], { w: 1.3, curve: true, p: [1, 0.8, 0.2] });
    for (let j = 1; j < 7; j++) { const u = j / 7, qx = (1 - u) * (1 - u) * tx + 2 * u * (1 - u) * mx + u * u * ex, qy = (1 - u) * (1 - u) * ty + 2 * u * (1 - u) * my + u * u * ey; d.stroke([[qx, qy], [qx + Math.cos(a) * 5 * s, qy + 8 * s * (1 - u * 0.4)]], { w: 0.7, sh: 0, alpha: 0.8 }); }
  }
  for (let i = 0; i < 5; i++) d.ellipse(tx - 5 * s + i * 2.6 * s, ty + 6 * s + (i % 2) * 3 * s, 2 * s, 2.6 * s, { fill: '#a8552e', w: 0.8 });
}
IRON_ART.oasis = () => {
  const key = 'iron:desert:oasis';
  if (!SKETCH.has(key)) SKETCH.sheet(key, 420, 200, d => {
    const y = 180, pool = SKETCH.ell(210, y - 6, 128, 13, 30);
    d.wash(SKETCH.ell(210, y - 5, 160, 20, 30), '#8fae62', { alpha: 0.75, off: 1.5, blooms: 2 });
    ironPalm(d, 92, y - 8, 96, -16, 1); ironPalm(d, 128, y - 13, 118, 14, 1.08); ironPalm(d, 318, y - 11, 104, 20, 1); ironPalm(d, 286, y - 15, 74, -8, 0.8);
    d.solid(pool, { kind: 'dawn' });
    d.wash(pool, '#4fa3a8', { alpha: 0.85, off: 0.8, blooms: 2 });
    for (let i = 0; i < 9; i++) { const x = 100 + d.r() * 210, w = 14 + d.r() * 26; d.stroke([[x, y - 12 + d.r() * 12], [x + w, y - 12 + d.r() * 12]], { w: 1, col: '#f6ecd4', sh: 0, alpha: 0.85 }); }
    d.outline(pool, { w: 1.5, curve: true, c: [210, y - 6] });
    // reeds and a jar at the edge
    for (let i = 0; i < 26; i++) { const x = 70 + d.r() * 280, by = y - 2 + d.r() * 10, h = 10 + d.r() * 16; d.stroke([[x, by], [x + 2, by - h * 0.6], [x + (d.r() - 0.4) * 9, by - h]], { w: 1.1, curve: true, sh: 0, col: '#40603a', p: [1, 0.7, 0.2] }); }
    d.shape([[240, y + 6], [236, y - 8], [242, y - 16], [250, y - 16], [256, y - 8], [252, y + 6]], { fill: '#c9724c', w: 1.3, curve: true });
  }, { ox: 210, oy: 180, seed: 4710 });
  return key;
};
IRON_ART.camp = (k = 0) => {
  const key = 'iron:desert:camp:' + k;
  if (!SKETCH.has(key)) SKETCH.sheet(key, 440, 190, d => {
    const y = 172;
    // tents: striped cloth over poles, a dark doorway, guy ropes, a pennant
    const tent = (x, w, h, c1, c2) => {
      const top = [x, y - h], L = [x - w / 2, y], R = [x + w / 2, y];
      d.solid([L, [x - w * 0.28, y - h * 0.62], top, [x + w * 0.28, y - h * 0.62], R], { kind: 'dawn' });
      for (let i = 0; i < 8; i++) {
        const u0 = i / 8, u1 = (i + 1) / 8, bx0 = L[0] + (R[0] - L[0]) * u0, bx1 = L[0] + (R[0] - L[0]) * u1, m = u => x - w * 0.28 + w * 0.56 * u, my = y - h * 0.6;
        d.wash([[bx0, y], [m(u0), my], [x, y - h], [m(u1), my], [bx1, y]], i % 2 ? c1 : c2, { alpha: 0.85, off: 0.5 });
        if (i) d.stroke([[x, y - h], [m(u0), my], [bx0, y]], { w: 0.8, sh: 0, alpha: 0.7 });
      }
      d.outline([L, [x - w * 0.28, y - h * 0.6], top, [x + w * 0.28, y - h * 0.6], R], { w: 1.8, corner: 40 });
      // the scalloped edge where the roof meets the walls
      for (let i = 0; i < 8; i++) { const a = x - w * 0.28 + w * 0.07 * i; d.stroke([[a, y - h * 0.6], [a + w * 0.035, y - h * 0.6 + 6], [a + w * 0.07, y - h * 0.6]], { w: 1.1, curve: true, sh: 0 }); }
      d.spot([[x - w * 0.09, y], [x - w * 0.03, y - h * 0.46], [x + w * 0.03, y - h * 0.46], [x + w * 0.1, y]], { spread: 0.2 });
      d.stroke([[x, y - h], [x, y - h - 16]], { w: 1.4 }); d.shape([[x, y - h - 16], [x + 17, y - h - 12], [x, y - h - 7]], { fill: c1, w: 1.1, corner: 30 });
      d.line(L[0], y, L[0] - 12, y + 4, { w: 0.8 }); d.line(R[0], y, R[0] + 12, y + 4, { w: 0.8 });
    };
    tent(96, 118, 92, k ? '#3f8f86' : '#c9503a', '#f1dfb8'); tent(328, 134, 104, k ? '#c9503a' : '#4d7fa3', '#f1dfb8'); tent(212, 92, 66, '#e2a93a', k ? '#b4603e' : '#f1dfb8');
    // rugs, jars and baskets out for sale, a cooking pot over a fire
    d.shape([[132, y + 4], [186, y + 3], [178, y - 5], [140, y - 5]], { fill: '#b8452f', w: 1.1, corner: 30 }); for (let i = 0; i < 5; i++) d.line(142 + i * 8, y - 4, 140 + i * 9, y + 3, { w: 0.9, col: '#f1dfb8', ov: 0 });
    for (const [x, s, c] of [[256, 1, '#c9724c'], [270, 0.8, '#3f8f86'], [282, 1.1, '#b98a56']]) d.shape([[x - 7 * s, y + 3], [x - 9 * s, y - 9 * s], [x - 3 * s, y - 18 * s], [x + 3 * s, y - 18 * s], [x + 9 * s, y - 9 * s], [x + 7 * s, y + 3]], { fill: c, w: 1.2, curve: true });
    // people looking up at the giant, pointing
    for (const [x, c, s] of [[160, '#3f8f86', 1], [300, '#c9503a', 1], [386, '#e2a93a', 0.8], [30, '#4d7fa3', 0.9]]) {
      d.shape([[x - 7 * s, y + 3], [x - 5 * s, y - 16 * s], [x + 5 * s, y - 16 * s], [x + 8 * s, y + 3]], { fill: c, w: 1.2, curve: false, corner: 30 });
      d.ellipse(x + 0.5, y - 21 * s, 4.6 * s, 5 * s, { fill: '#a86f46', w: 1.1 }); d.stroke([[x - 5 * s, y - 23 * s], [x, y - 28 * s], [x + 5.5 * s, y - 23 * s]], { w: 2.4, curve: true, col: '#f6ecd4', sh: 0 });
      d.stroke([[x - 3 * s, y - 13 * s], [x - 11 * s, y - 22 * s]], { w: 1.6 });
    }
  }, { ox: 220, oy: 172, seed: 4730 + k });
  return key;
};
IRON_ART.sphinx = () => {
  const key = 'iron:desert:sphinx';
  if (!SKETCH.has(key)) SKETCH.sheet(key, 380, 210, d => {
    const y = 196, sand = '#d9ac6a', hat = (pts, a, t) => d.hatch(pts, { a, gap: 3, w: 0.6, alpha: 0.6, tone: t });
    const body = [[92, y], [96, y - 62], [150, y - 86], [250, y - 88], [322, y - 72], [346, y - 30], [350, y]];
    d.solid(body, { kind: 'dawn' }); d.shape(body, { fill: sand, w: 1.9, curve: true }); hat(body, 70, (x, yy) => 0.2 + (yy - y + 90) / 90);
    for (let i = 0; i < 5; i++) d.stroke([[120 + i * 44, y - 74 + (i % 2) * 5], [124 + i * 44, y - 34], [118 + i * 44, y - 2]], { w: 0.8, curve: true, sh: 0, alpha: 0.55 });
    const paw = [[20, y], [20, y - 18], [34, y - 24], [130, y - 24], [140, y]];
    d.solid(paw, { kind: 'dawn' }); d.shape(paw, { fill: '#e3bb7c', w: 1.7, corner: 40 }); for (const px of [30, 40, 50]) d.stroke([[px, y - 2], [px - 1, y - 13]], { w: 1, sh: 0 });
    // the striped head cloth, and a calm face with a chip out of the nose
    const cloth = [[62, y - 62], [72, y - 128], [96, y - 160], [132, y - 162], [156, y - 132], [172, y - 56], [148, y - 52], [140, y - 84], [90, y - 84], [84, y - 56]];
    d.solid(cloth, { kind: 'dawn' }); d.shape(cloth, { fill: '#c98f4e', w: 1.8, corner: 40 });
    for (let i = 0; i < 6; i++) { d.stroke([[70 + i * 1.5, y - 70 - i * 13], [84 + i, y - 73 - i * 13]], { w: 2.6, col: '#3f8f86', sh: 0, alpha: 0.85 }); d.stroke([[146 + i * 0.5, y - 66 - i * 12], [164 - i * 3, y - 63 - i * 12]], { w: 2.6, col: '#3f8f86', sh: 0, alpha: 0.85 }); }
    const face = [[86, y - 84], [84, y - 118], [96, y - 138], [126, y - 140], [142, y - 118], [138, y - 84], [114, y - 68]];
    d.solid(face, { kind: 'dawn' }); d.shape(face, { fill: '#e8c48a', w: 1.6, curve: true }); hat(face, 60, x => (x - 100) / 50);
    for (const ex of [100, 125]) { d.stroke([[ex - 8, y - 113], [ex, y - 118], [ex + 8, y - 113]], { w: 1.6, curve: true }); d.spot(SKETCH.ell(ex, y - 111, 3, 3, 10), { spread: 0.2 }); d.stroke([[ex - 9, y - 123], [ex, y - 127], [ex + 8, y - 124]], { w: 1.8, curve: true }); }
    d.stroke([[112, y - 112], [108, y - 100], [115, y - 98]], { w: 1.4, curve: true }); d.stroke([[102, y - 88], [112, y - 85], [124, y - 89]], { w: 1.6, curve: true });
    d.stroke([[150, y - 86], [170, y - 70], [166, y - 50], [184, y - 34]], { w: 1.2, sh: 0 });
    const drift = [[-6, y + 8], [60, y - 6], [160, y - 3], [270, y - 12], [390, y + 8]]; d.solid(drift, { kind: 'dawn' }); d.wash(drift, '#e2b877', { alpha: 0.8, off: 1 }); d.stroke(drift, { w: 1.2, curve: true, sh: 0 });
  }, { ox: 190, oy: 196, seed: 4750 });
  return key;
};
IRON_ART.caravan = (g, x, y, t, n) => {
  const d = SKETCH.live(g, 4600, SKETCH.boil());
  for (let i = 0; i < n; i++) {
    const cx = x + i * 92, w = t * 3.4 + i * 1.7, bob = Math.sin(w * 2) * 1.6, by = y - 34 + bob, c = IRON_CLOTH[i % 5];
    const fill = (pts, col, curve) => { g.fillStyle = col; g.beginPath(); (curve ? SKETCH.spline(pts, true, 3) : pts).forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); };
    for (const [lx, ph, back] of [[-15, 0, 1], [15, 2.6, 1], [-11, 3.1, 0], [19, 5.6, 0]]) { const s = Math.sin(w + ph) * 7, lift = Math.max(0, Math.cos(w + ph)) * 4; d.stroke([[cx + lx, by + 6], [cx + lx + s * 0.4 - 1, by + 19], [cx + lx + s, y - lift]], { w: back ? 3 : 3.8, col: back ? '#8a6238' : '#a87a48', curve: true, sh: 0 }); }
    const body = [[cx - 24, by + 2], [cx - 18, by - 9], [cx - 7, by - 12], [cx + 1, by - 25], [cx + 10, by - 12], [cx + 22, by - 8], [cx + 26, by + 2], [cx + 14, by + 9], [cx - 14, by + 9]];
    const neck = [[cx - 20, by - 6], [cx - 32, by - 4], [cx - 40, by - 20], [cx - 42, by - 30], [cx - 54, by - 28], [cx - 55, by - 33], [cx - 42, by - 39], [cx - 36, by - 34], [cx - 33, by - 20], [cx - 24, by - 14], [cx - 16, by - 10]];
    fill(neck, '#c79a62', true); fill(body, '#c79a62', true);
    d.outline(neck, { w: 1.3, curve: true, c: [cx - 36, by - 20] }); d.outline(body, { w: 1.5, curve: true, c: [cx, by] });
    // the blanket, its load, and the tail
    const rug = [[cx - 9, by - 14], [cx + 1, by - 26], [cx + 11, by - 14], [cx + 13, by + 5], [cx - 11, by + 5]];
    fill(rug, c); d.outline(rug, { w: 1.2, corner: 30 }); d.line(cx - 10, by - 2, cx + 12, by - 2, { w: 1.4, col: '#f6ecd4', ov: 0 });
    if (i % 2) for (const s of [-1, 1]) { const b = SKETCH.ell(cx + 1 + s * 9, by - 20, 8, 6, 12); fill(b, IRON_CLOTH[(i + 2) % 5]); d.outline(b, { w: 1.1, curve: true }); }
    d.stroke([[cx + 25, by - 1], [cx + 30, by + 6 + Math.sin(w) * 2], [cx + 28, by + 13]], { w: 1.2, curve: true, sh: 0 });
    d.spot(SKETCH.ell(cx - 47, by - 34, 1.4, 1.4, 6), { spread: 0.1 });
    if (i < n - 1) d.stroke([[cx + 26, by - 2], [cx + 36, by + 4], [cx + 40, by - 24]], { w: 0.8, curve: true, sh: 0, alpha: 0.8 });
    // its keeper, walking in front of every second camel, robe blowing
    if (i % 2 === 0) {
      const px = cx - 66, s = Math.sin(w * 1.1) * 4, robe = [[px - 6 - s * 0.4, y], [px - 5, y - 22], [px + 5, y - 22], [px + 10 + s * 0.6, y - 1]];
      fill(robe, IRON_CLOTH[(i + 1) % 5]); d.outline(robe, { w: 1.2, corner: 30 }); const hd = SKETCH.ell(px, y - 28, 5, 5.4, 12); fill(hd, '#9a6440'); d.outline(hd, { w: 1.1, curve: true });
      d.stroke([[px - 5, y - 30], [px, y - 35], [px + 6, y - 30], [px + 9, y - 22]], { w: 2.6, curve: true, col: '#f6ecd4', sh: 0 }); d.line(px - 10, y - 32, px - 13, y, { w: 1.4 });
    }
  }
};
IRON_ART.kite = (g, x, y, t, i) => {
  const d = SKETCH.live(g, 4640 + i, SKETCH.boil()), kx = x + Math.sin(t * 0.7 + i) * 16, ky = y + Math.sin(t * 1.1 + i * 2) * 9, a = Math.sin(t * 0.9 + i) * 0.25, R = (u, v) => [kx + u * Math.cos(a) - v * Math.sin(a), ky + u * Math.sin(a) + v * Math.cos(a)];
  const P = [R(0, -17), R(12, 0), R(0, 19), R(-12, 0)];
  g.fillStyle = IRON_CLOTH[i % 5]; g.beginPath(); P.forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill();
  d.outline(P, { w: 1.4, corner: 30 }); d.line(P[0][0], P[0][1], P[2][0], P[2][1], { w: 0.8 }); d.line(P[1][0], P[1][1], P[3][0], P[3][1], { w: 0.8 });
  const tail = []; for (let k = 0; k < 6; k++) tail.push([P[2][0] + k * 5, P[2][1] + k * 7 + Math.sin(t * 5 - k + i) * 3]);
  d.stroke(tail, { w: 1, curve: true, sh: 0 }); for (let k = 1; k < 6; k += 2) d.stroke([[tail[k][0] - 4, tail[k][1] - 2], [tail[k][0] + 4, tail[k][1] + 2]], { w: 2.4, col: IRON_CLOTH[(i + k) % 5], sh: 0 });
};
IRON_ART.dustDevil = (g, x, y, t) => {
  const d = SKETCH.live(g, 4660, SKETCH.boil());
  for (let k = 0; k < 8; k++) { const h = k * 13, w = 7 + k * 4.4, sx = x + Math.sin(t * 1.6 + k * 0.5) * (3 + k * 1.2), a0 = t * 7 + k * 0.8; d.stroke(SKETCH.ell(sx, y - h, w, 4 + k * 0.6, 14, 0, a0, a0 + 4.4), { w: 1.4 - k * 0.09, curve: true, sh: 0, col: '#a8763c', alpha: 0.75 - k * 0.06, p: [0.2, 1, 0.2] }); }
};
IRON_ART.balloon = (g, x, y, t, s, i) => {
  const d = SKETCH.live(g, 4690 + i, SKETCH.boil()), c1 = IRON_CLOTH[i % 5], c2 = '#f1dfb8';
  g.save(); g.translate(x + Math.sin(t * 0.23 + i * 2) * 22, y + Math.sin(t * 0.6 + i) * 6); g.rotate(Math.sin(t * 0.5 + i) * 0.03); g.scale(s, s);
  const edge = u => { const p = []; for (let k = 0; k <= 12; k++) { const v = k / 12, w = 44 * Math.sin(Math.PI * Math.min(1, 0.06 + v * 0.86)) * (v > 0.62 ? 1 - (v - 0.62) * 0.55 : 1); p.push([w * u, -100 + v * 92]); } return p; };
  for (let k = 0; k < 7; k++) { const a = edge(-1 + k * 2 / 7), b = edge(-1 + (k + 1) * 2 / 7).reverse(); g.fillStyle = k % 2 ? c2 : c1; g.beginPath(); a.concat(b).forEach((p, j) => (j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.fill(); if (k) d.stroke(a, { w: 0.9, curve: true, sh: 0, alpha: 0.7 }); }
  // shade down the side away from the sun
  g.save(); g.globalCompositeOperation = 'multiply'; const q = g.createLinearGradient(-44, 0, 44, 0); q.addColorStop(0, 'rgba(96,104,140,0.55)'); q.addColorStop(0.6, 'rgba(96,104,140,0)'); g.fillStyle = q; g.beginPath(); edge(-1).concat(edge(1).reverse()).forEach((p, j) => (j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.fill(); g.restore();
  d.outline(edge(-1).concat(edge(1).reverse()), { w: 1.6, curve: true, c: [0, -60] });
  for (const u of [-1, 1]) d.line(u * 14, -9, u * 8, 12, { w: 0.9 });
  const bk = [[-9, 12], [9, 12], [7, 25], [-7, 25]]; g.fillStyle = '#b98a56'; g.beginPath(); bk.forEach((p, j) => (j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.fill(); d.outline(bk, { w: 1.4, corner: 30 }); d.line(-8, 18, 8, 18, { w: 0.8 });
  const hd = SKETCH.ell(-1, 5, 4, 4.4, 10); g.fillStyle = '#a86f46'; g.beginPath(); hd.forEach((p, j) => (j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.fill(); d.outline(hd, { w: 1, curve: true });
  const wv = Math.sin(t * 7 + i) * 0.5; d.stroke([[3, 11], [8, 4], [9 + wv * 6, -4]], { w: 1.8, curve: true, sh: 0 });
  g.restore();
};
// everything in its place along the march (off = how far this layer has slid)
IRON_ART.desertLife = (g, off, t) => {
  const see = (x, w) => x - off > -w && x - off < W + w;
  // the caravans pass behind everything, smaller and higher up the sand
  for (const [x, n] of [[1000, 4], [2900, 5], [4700, 4]]) { const cx = x - t * 9 % 900; if (see(cx, 520)) { g.save(); g.translate(cx - off, 414); g.scale(0.74, 0.74); IRON_ART.caravan(g, 0, 0, t, n); g.restore(); } }
  for (const [x, y] of [[330, 432], [2540, 434], [3900, 434]]) if (see(x, 220)) SKETCH.blit(g, IRON_ART.oasis(), x - off, y);
  if (see(1690, 200)) SKETCH.blit(g, IRON_ART.sphinx(), 1690 - off, 434);
  for (const [x, k] of [[1130, 0], [3140, 1]]) if (see(x, 260)) {
    SKETCH.blit(g, IRON_ART.camp(k), x - off, 428);
    for (let i = 0; i < 3; i++) { const kx = x - off - 120 + i * 120, ky = 215 + (i % 2) * 34; SKETCH.live(g, 4680 + i, SKETCH.boil()).stroke([[kx, ky + 14], [kx + 14, ky + 90], [x - off - 60 + i * 50, 420]], { w: 0.6, curve: true, sh: 0, alpha: 0.6 }); IRON_ART.kite(g, kx, ky, t, i + k * 2); }
  }
  for (const x of [620, 2020, 2750, 3560]) { const dx = x + Math.sin(t * 0.21 + x) * 90; if (see(dx, 80)) IRON_ART.dustDevil(g, dx - off, 436, t + x); }
  // warm air in front of it all, so Pip and Bo stand out from the crowd
  const q = g.createLinearGradient(0, 300, 0, 450); q.addColorStop(0, 'rgba(250,222,176,0)'); q.addColorStop(0.7, 'rgba(250,222,176,0.3)'); q.addColorStop(1, 'rgba(250,222,176,0.42)');
  g.fillStyle = q; g.fillRect(0, 300, W, 150);
};
