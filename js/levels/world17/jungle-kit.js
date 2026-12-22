/* Pip & Bo - World 17 kit (Dec 2026): what the four jungle levels share. Painters (JK), backdrops for js/backdrop.js,
   ground materials and pickups. Paint only: no rules live here.

     JK.giant(c, x, y, h, w, pal, seed)      a jungle giant: buttress roots, a tall trunk, creepers, a wide crown
     JK.vine(c, x0, y0, x1, y1, sag, seed)   a hanging or slung creeper with leaves
     JK.pyramid(c, x, y, s, col, o)          a stepped temple; JK.column(c, x, top, bot, w, col, seed)
     JK.glyph(c, i, x, y, r, col)            six carved signs: sun moon bird fish flower snake
     JK.idolHead(c, w, col, o)               a carved face (o.eye: 0 shut .. 1 open is painted live by the level)
     JK.torch(x, y, k)  JK.splash(...)       live things (draw them every frame on ctx)
   Backdrops: w17jungle (morning forest), w17hall (inside a temple), w17roof (sunset over the treetops),
   w17gorge (cliffs and waterfalls), w17canopy (high in the crowns), w17cave (behind the falls), w17summit (over the clouds). */
'use strict';

Object.assign(TERRAINS, {
  w17temple: { body: 'blocks', col: '#8f8a63', col2: '#6d6b4b', deep: '#1a2520', stone: '#bdb582', carve: 'rgba(120,214,180,0.5)', top: 'moss', grass: '#93c552', grass2: '#44803a', flowers: [], under: 'roots' },
  w17wall: { body: 'blocks', col: '#5d7a66', col2: '#48604f', deep: '#0f1f20', stone: '#87a184', carve: 'rgba(150,230,190,0.35)', top: 'none', flowers: [], under: '' },
  w17gold: { body: 'blocks', col: '#c49a56', col2: '#9d7440', deep: '#3b2028', stone: '#f0cd86', carve: 'rgba(255,240,170,0.6)', top: 'moss', grass: '#c6c757', grass2: '#7e8a35', flowers: [], under: 'roots' },
  w17earth: { body: 'earth', col: '#7d5b3c', col2: '#5f432c', deep: '#231a24', stone: '#93957f', top: 'grass', grass: '#7fcf4a', grass2: '#2f7d3f', flowers: ['#ff7f6a', '#ffd447', '#ff9fd0', '#ffffff'], under: 'roots' },
  w17cliff: { body: 'rock', col: '#74705f', col2: '#57564a', deep: '#1b2326', stone: '#9c9a80', top: 'grass', grass: '#86cf55', grass2: '#33803f', flowers: ['#ffd447', '#ff9fd0', '#ffffff'], under: 'roots' },
});
TERRAIN_BACKS.t = 'w17wall'; TERRAIN_BACKS.g = 'w17gold';

const JK = {
  giant(c, x, y, h, w, pal = {}, seed = 1) {
    const R = Brush.rng(seed + 31), tr = pal.trunk || '#7a5a44', lf = pal.leaf || '#3f8f4c', top = y - h, bend = R(-0.4, 0.4) * w;
    const g = c.createLinearGradient(x - w * 0.6, 0, x + w * 0.6, 0); g.addColorStop(0, Brush.dark(tr, 0.5)); g.addColorStop(0.6, tr); g.addColorStop(1, Brush.lite(tr, 0.24));
    // boughs behind the trunk
    c.lineCap = 'round'; for (const [a, l, u] of [[-2.7, 1.5, 0.9], [-0.45, 1.6, 0.86], [-2.2, 1.3, 0.97], [-0.95, 1.4, 0.96]]) { const bx = x + bend * u, by = y - h * u; c.strokeStyle = Brush.dark(tr, 0.2); c.lineWidth = w * 0.24; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + Math.cos(a) * w * l * 0.8, by + Math.sin(a) * w * l * 0.3, bx + Math.cos(a) * w * l * 1.5, by + Math.sin(a) * w * l); c.stroke(); }
    c.fillStyle = g; c.beginPath(); c.moveTo(x - w * 1.5, y + 2); c.quadraticCurveTo(x - w * 0.6, y - h * 0.05, x - w * 0.46, y - h * 0.2); c.lineTo(x - w * 0.34 + bend, top); c.lineTo(x + w * 0.34 + bend, top); c.lineTo(x + w * 0.46, y - h * 0.2); c.quadraticCurveTo(x + w * 0.62, y - h * 0.05, x + w * 1.6, y + 2); c.closePath(); c.fill();
    // buttress ridges, bark, knots
    for (const [s, k] of [[-0.95, 0.12], [-0.4, 0.2], [0.3, 0.18], [0.95, 0.11]]) { c.strokeStyle = Brush.a(Brush.dark(tr, 0.55), 0.5); c.lineWidth = w * 0.07; c.beginPath(); c.moveTo(x + s * w, y); c.quadraticCurveTo(x + s * w * 0.4, y - h * k * 0.5, x + s * w * 0.24, y - h * k * 1.6); c.stroke(); c.strokeStyle = Brush.a(Brush.lite(tr, 0.35), 0.35); c.lineWidth = w * 0.035; c.beginPath(); c.moveTo(x + s * w + w * 0.07, y); c.quadraticCurveTo(x + s * w * 0.4 + w * 0.06, y - h * k * 0.5, x + s * w * 0.24 + w * 0.05, y - h * k * 1.6); c.stroke(); }
    for (let i = 0; i < 16; i++) { const u = R(0.12, 0.95), dx = R(-0.32, 0.3) * w; c.strokeStyle = Brush.a(R() < 0.5 ? Brush.dark(tr, 0.45) : Brush.lite(tr, 0.3), 0.35); c.lineWidth = Math.max(0.7, w * 0.03); c.beginPath(); c.moveTo(x + dx + bend * u, y - h * u); c.lineTo(x + dx + bend * u + R(-2, 2), y - h * (u + R(0.03, 0.1))); c.stroke(); }
    if (pal.moss !== 0) for (let i = 0; i < 26; i++) { const u = R(0, 0.75); c.fillStyle = Brush.a(R.pick([Brush.lite(lf, 0.2), lf]), 0.55); circleOn(c, x - w * R(0.18, 0.44) + bend * u, y - h * u, w * R(0.02, 0.07)); c.fill(); }
    // the crown: broad, in tiers
    if (pal.crown !== 0) { const P = { deep: Brush.dark(lf, 0.55), dark: Brush.dark(lf, 0.3), mid: lf, lite: Brush.lite(lf, 0.24) }, B = [], sp = w * (pal.spread || 3.2); for (let i = 0; i < 24; i++) { const u = R(-1, 1); B.push([x + bend + u * sp, top - w * (0.3 + 1.15 * Math.cos(u * 1.4)) * R(0.2, 1), w * R(0.5, 0.86)]); }
      B.sort((p, q) => q[1] - p[1]); for (const [bx, by, r] of B) { c.fillStyle = P.deep; Brush.clump(c, bx, by + r * 0.24, r * 1.06, 9); c.fill(); } for (const [bx, by, r] of B) { c.fillStyle = P.dark; Brush.clump(c, bx, by, r, 9); c.fill(); c.fillStyle = P.mid; Brush.clump(c, bx + r * 0.16, by - r * 0.24, r * 0.72, 8); c.fill(); c.fillStyle = P.lite; Brush.clump(c, bx + r * 0.3, by - r * 0.42, r * 0.36, 7); c.fill(); }
      for (let i = 0; i < 7; i++) { const u = R(-0.9, 0.9); JK.vine(c, x + bend + u * sp, top - w * 0.1, x + bend + u * sp + R(-6, 6), top + w * R(0.9, 2.6), 0, seed + i, lf); } }
  },
  vine(c, x0, y0, x1, y1, sag, seed = 1, col = '#4f9a48') {
    const R = Brush.rng(seed + 7), mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag, P = u => [(1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * mx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * my + u * u * y1], L = Math.hypot(x1 - x0, y1 - y0) + Math.abs(sag);
    for (const [lw, cc] of [[3.4, Brush.dark(col, 0.5)], [1.7, Brush.dark(col, 0.12)]]) { c.strokeStyle = cc; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.stroke(); }
    for (let i = 1; i < L / 13; i++) { const [px, py] = P(i / (L / 13)), s = i & 1 ? 1 : -1; Brush.leaf(c, px, py, R(7, 12), (s > 0 ? 0.5 : 2.6) + R(-0.4, 0.4), R.pick([col, Brush.lite(col, 0.2), Brush.dark(col, 0.2)])); }
  },
  pyramid(c, x, y, s, col, o = {}) {
    const n = o.n || 6, lt = o.lite || Brush.lite(col, 0.24), dk = Brush.dark(col, 0.26), H2 = s * 0.62;
    for (let i = 0; i < n; i++) { const w = s * (1 - i / n * 0.72), y1 = y - i * H2 / n, h = H2 / n + 1; c.fillStyle = dk; c.fillRect(x - w / 2, y1 - h, w, h); c.fillStyle = col; c.fillRect(x - w * 0.14, y1 - h, w * 0.64, h); c.fillStyle = lt; c.fillRect(x - w / 2, y1 - h, w, Math.max(1, h * 0.14)); c.fillRect(x + w * 0.46, y1 - h, w * 0.04, h); c.fillStyle = Brush.a(dk, 0.5); for (let k = 0; k < 9; k++) c.fillRect(x - w / 2 + (k + 0.5) * w / 9, y1 - h * 0.66, w * 0.035, h * 0.42); }
    c.fillStyle = Brush.lite(col, 0.12); c.beginPath(); c.moveTo(x - s * 0.09, y); c.lineTo(x + s * 0.09, y); c.lineTo(x + s * 0.055, y - H2); c.lineTo(x - s * 0.055, y - H2); c.closePath(); c.fill(); c.strokeStyle = Brush.a(dk, 0.6); c.lineWidth = Math.max(0.6, s * 0.004); for (let i = 1; i < 16; i++) { c.beginPath(); c.moveTo(x - s * 0.085, y - H2 * i / 16); c.lineTo(x + s * 0.085, y - H2 * i / 16); c.stroke(); }
    const tw = s * 0.24, ty = y - H2; c.fillStyle = dk; c.fillRect(x - tw / 2, ty - s * 0.13, tw, s * 0.13); c.fillStyle = col; c.fillRect(x - tw * 0.2, ty - s * 0.13, tw * 0.7, s * 0.13); c.fillStyle = o.door || Brush.dark(col, 0.6); c.fillRect(x - tw * 0.14, ty - s * 0.09, tw * 0.28, s * 0.09); c.fillStyle = lt; c.fillRect(x - tw * 0.6, ty - s * 0.155, tw * 1.2, s * 0.03); c.fillStyle = col; c.fillRect(x - tw * 0.4, ty - s * 0.21, tw * 0.8, s * 0.055);
    if (o.moss) { const R = Brush.rng(9); for (let i = 0; i < 60; i++) { const k = R.int(0, n - 1), w = s * (1 - k / n * 0.72); c.fillStyle = Brush.a(o.moss, 0.7); circleOn(c, x + R(-0.5, 0.5) * w, y - (k + 1) * H2 / n + R(-1, 3), s * R(0.006, 0.02)); c.fill(); } }
  },
  glyph(c, i, x, y, r, col) {
    c.save(); c.translate(x, y); c.scale(r, r); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 0.17; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
    if (i === 0) { c.arc(0, 0, 0.45, 0, 6.3); c.stroke(); for (let k = 0; k < 8; k++) { const a = k * 0.7854; c.beginPath(); c.moveTo(Math.cos(a) * 0.66, Math.sin(a) * 0.66); c.lineTo(Math.cos(a) * 0.95, Math.sin(a) * 0.95); c.stroke(); } c.beginPath(); c.arc(0, 0, 0.16, 0, 6.3); c.fill(); }
    if (i === 1) { c.arc(0, 0, 0.8, 0.7, 5.4); c.quadraticCurveTo(-0.32, 0, 0.6, 0.52); c.stroke(); }
    if (i === 2) { c.moveTo(-0.8, 0.5); c.quadraticCurveTo(-0.2, 0.6, 0.1, 0); c.quadraticCurveTo(0.2, -0.6, 0.6, -0.5); c.lineTo(0.95, -0.2); c.moveTo(0.1, 0); c.quadraticCurveTo(-0.2, -0.7, -0.9, -0.5); c.quadraticCurveTo(-0.6, -0.1, -0.2, 0.2); c.stroke(); }
    if (i === 3) { c.ellipse(-0.15, 0, 0.62, 0.38, 0, 0, 6.3); c.moveTo(0.45, 0); c.lineTo(0.92, -0.4); c.lineTo(0.92, 0.4); c.closePath(); c.stroke(); c.beginPath(); c.arc(-0.42, -0.06, 0.1, 0, 6.3); c.fill(); }
    if (i === 4) { for (let k = 0; k < 5; k++) { const a = k * 1.2566 - 1.57; c.moveTo(Math.cos(a) * 0.5 + 0.34, Math.sin(a) * 0.5); c.arc(Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.34, 0, 6.3); } c.stroke(); c.beginPath(); c.arc(0, 0, 0.16, 0, 6.3); c.fill(); }
    if (i === 5) { c.moveTo(-0.9, 0.7); c.lineTo(-0.9, 0.2); c.lineTo(-0.3, 0.2); c.lineTo(-0.3, -0.3); c.lineTo(0.3, -0.3); c.lineTo(0.3, 0.3); c.lineTo(0.85, 0.3); c.lineTo(0.85, -0.6); c.stroke(); c.beginPath(); c.arc(0.85, -0.74, 0.2, 0, 6.3); c.fill(); }
    c.restore();
  },
  column(c, x, top, bot, w, col, seed = 1, o = {}) {
    const R = Brush.rng(seed + 17), h = bot - top; c.save(); Brush.stones(c, x - w / 2, top, w, h, col, seed, { round: true, row: Math.max(9, w * 0.42), moss: o.moss === undefined ? 0.6 : o.moss });
    for (const [u, k] of [[0, 1.4], [0.06, 1.18], [0.94, 1.18], [1, 1.45]]) { const yy = top + h * u, hh = w * 0.2; c.fillStyle = Brush.dark(col, 0.42); rrOn(c, x - w * k / 2, yy - hh / 2, w * k, hh, 3); c.fill(); c.fillStyle = Brush.lite(col, 0.16); rrOn(c, x - w * k / 2 + 1, yy - hh / 2, w * k - 2, hh * 0.6, 3); c.fill(); }
    if (o.band !== 0) { const y = top + h * (o.at || 0.3), hh = w * 0.8; c.fillStyle = Brush.dark(col, 0.32); c.fillRect(x - w * 0.54, y - hh / 2, w * 1.08, hh); c.fillStyle = Brush.a(Brush.lite(col, 0.3), 0.5); c.fillRect(x - w * 0.54, y - hh / 2, w * 1.08, 2); JK.glyph(c, R.int(0, 5), x, y + 1, w * 0.27, o.glow || Brush.lite(col, 0.5)); }
    if (o.vine) JK.vine(c, x - w * 0.4, top + h * 0.02, x + w * 0.3, top + h * o.vine, w * 0.2, seed, '#4c8f45'); c.restore();
  },
  // a carved face, w wide and about 1.15 w high, its chin at 0, 0. The eye holes stay dark: the level lights them
  idolHead(c, w, col = '#8f8a63', o = {}) {
    const h = w * 1.12, lt = Brush.lite(col, 0.28), dk = Brush.dark(col, 0.36), dd = Brush.dark(col, 0.68), jade = o.jade || '#4fb79a'; c.save(); c.lineJoin = 'round';
    // headdress of feathers
    for (let i = -5; i <= 5; i++) { const a = -1.57 + i * 0.2, r = w * (0.62 - Math.abs(i) * 0.012), x0 = Math.cos(a) * w * 0.3, y0 = -h * 0.78 + Math.sin(a) * w * 0.12; c.save(); c.translate(x0, y0); c.rotate(a); const g = c.createLinearGradient(0, 0, r * 0.62, 0); g.addColorStop(0, dk); g.addColorStop(1, i & 1 ? jade : lt); c.fillStyle = dd; rrOn(c, -4, -w * 0.062, r * 0.64, w * 0.124, w * 0.06); c.fill(); c.fillStyle = g; rrOn(c, -4, -w * 0.052, r * 0.62, w * 0.1, w * 0.05); c.fill(); c.fillStyle = Brush.a(dd, 0.5); c.fillRect(0, -1, r * 0.5, 2); c.fillStyle = i & 1 ? '#ffd873' : jade; circleOn(c, r * 0.52, 0, w * 0.028); c.fill(); c.restore(); }
    const box = (x, y, ww, hh, r, a, b) => { c.fillStyle = dd; rrOn(c, x - 2, y - 1, ww + 4, hh + 4, r + 1); c.fill(); const g = c.createLinearGradient(x, y, x + ww, y + hh); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; rrOn(c, x, y, ww, hh, r); c.fill(); c.fillStyle = Brush.a('#ffffff', 0.22); rrOn(c, x + 2, y + 1.5, ww - 4, Math.max(1.5, hh * 0.05), 1); c.fill(); };
    for (const s of [-1, 1]) { box(s * w * 0.5 - w * 0.09, -h * 0.66, w * 0.18, h * 0.42, w * 0.06, dk, col); c.fillStyle = jade; circleOn(c, s * w * 0.5, -h * 0.24, w * 0.07); c.fill(); c.fillStyle = dd; circleOn(c, s * w * 0.5, -h * 0.24, w * 0.03); c.fill(); }
    box(-w * 0.44, -h * 0.84, w * 0.88, h * 0.84, w * 0.1, col, dk); c.save(); rrOn(c, -w * 0.44, -h * 0.84, w * 0.88, h * 0.84, w * 0.1); c.clip(); Brush.stones(c, -w * 0.46, -h * 0.86, w * 0.92, h * 0.88, col, 5, { row: w * 0.13, moss: 1 }); c.restore();
    box(-w * 0.44, -h * 0.84, w * 0.88, h * 0.15, w * 0.04, lt, col); for (let i = 0; i < 5; i++) JK.glyph(c, (i + (o.seed || 0)) % 6, (i - 2) * w * 0.17, -h * 0.765, w * 0.05, Brush.a(jade, 0.95));
    // brow, sockets, nose, cheeks
    for (const s of [-1, 1]) { c.fillStyle = dd; rrOn(c, s * w * 0.21 - w * 0.15, -h * 0.62, w * 0.3, h * 0.17, w * 0.05); c.fill(); c.fillStyle = dk; c.beginPath(); c.moveTo(s * w * 0.03, -h * 0.58); c.lineTo(s * w * 0.4, -h * 0.68); c.lineTo(s * w * 0.41, -h * 0.61); c.lineTo(s * w * 0.04, -h * 0.52); c.closePath(); c.fill(); c.fillStyle = Brush.a(jade, 0.55); rrOn(c, s * w * 0.3 - w * 0.07, -h * 0.4, w * 0.14, h * 0.035, 3); c.fill(); rrOn(c, s * w * 0.3 - w * 0.05, -h * 0.345, w * 0.1, h * 0.03, 3); c.fill(); }
    box(-w * 0.075, -h * 0.58, w * 0.15, h * 0.24, w * 0.04, lt, dk); c.fillStyle = dd; for (const s of [-1, 1]) { circleOn(c, s * w * 0.035, -h * 0.355, w * 0.017); c.fill(); }
    // the mouth: a dark hole with square teeth
    if (o.mouth !== 0) { c.fillStyle = dd; rrOn(c, -w * 0.26, -h * 0.27, w * 0.52, h * 0.2, w * 0.05); c.fill(); c.fillStyle = '#0d1413'; rrOn(c, -w * 0.23, -h * 0.25, w * 0.46, h * 0.16, w * 0.04); c.fill(); for (let i = 0; i < 6; i++) { c.fillStyle = Brush.mix('#e8dfb8', col, 0.3); rrOn(c, -w * 0.22 + i * w * 0.075, -h * 0.25, w * 0.062, h * 0.05, 2); c.fill(); if (i & 1) { rrOn(c, -w * 0.22 + i * w * 0.075, -h * 0.13, w * 0.062, h * 0.04, 2); c.fill(); } } }
    const R = Brush.rng(3 + (o.seed || 0)); for (let i = 0; i < 46; i++) { const u = R(); Brush.leaf(c, -w * 0.42 + R(-0.06, 0.12) * w + u * u * w * 0.24, -h * 0.84 + u * h * 0.7, w * R(0.03, 0.055), R(0, 6.28), R.pick(['#4e8b3f', '#6aa94a', '#3b7440', '#86c05a'])); }
    c.restore();
  },
  torch(x, y, k = 1, o = {}) {
    if (!Cam.see(x, y, 60)) return; const t = G.clock, f = reduceMotion ? 1 : 0.86 + 0.14 * Math.sin(t * 12 + x) + 0.06 * Math.sin(t * 27 + x * 2); ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.fillStyle = '#3d2a24'; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.lineTo(3, 20); ctx.lineTo(-3, 20); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#c9a24c'; rr(-8, -3, 16, 5, 2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-7, -2.6, 14, 1.2);
    const fl = (w, h, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-w, -2); ctx.quadraticCurveTo(-w * 1.25, -h * 0.5, Math.sin(t * 9 + x) * 2.4, -h * f); ctx.quadraticCurveTo(w * 1.25, -h * 0.5, w, -2); ctx.closePath(); ctx.fill(); }; const cs = o.cols || ['#f0662a', '#ffb347', '#fff3b8']; fl(6.4, 27, cs[0]); fl(4.4, 20, cs[1]); fl(2.3, 12, cs[2]); ctx.restore();
    Lumen.lamp(x, y - 8 * k, 150 * k, o.lamp || '#ffae58', (o.k || 0.85) * f);
  },
  // light falling from a hole in the roof, over the level (soft, a few motes in it)
  shaft(x0, y0, w0, x1, y1, w1, a = 0.16, col = '255,246,200') { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0 - w0, y0); ctx.lineTo(x0 + w0, y0); ctx.lineTo(x1 + w1, y1); ctx.lineTo(x1 - w1, y1); ctx.closePath(); ctx.fill(); },
  parrot(x, y, t, col = '#e8483a', col2 = '#ffd23f', s = 1, fly = true) { ctx.save(); ctx.translate(x, y); ctx.scale(s, Math.abs(s)); const f = fly ? Math.sin(t * 13) : 0.8; ctx.fillStyle = '#2f7fd0'; ctx.beginPath(); ctx.moveTo(-6, 2); ctx.lineTo(-22, 7); ctx.lineTo(-20, 1); ctx.closePath(); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, 9, 5.6, -0.15, 0, 6.3); ctx.fill(); circle(8, -4.4, 4.6); ctx.fill(); ctx.fillStyle = '#fff'; circle(9.4, -4.8, 2.2); ctx.fill(); ctx.fillStyle = '#1c1a36'; circle(10, -4.8, 1); ctx.fill(); ctx.fillStyle = '#2b2840'; ctx.beginPath(); ctx.moveTo(12, -6); ctx.quadraticCurveTo(17, -4.6, 13, 0); ctx.closePath(); ctx.fill(); ctx.fillStyle = col2; ctx.beginPath(); ctx.moveTo(-3, -2); ctx.quadraticCurveTo(-4, -10 * f - 2, -11, -13 * f); ctx.quadraticCurveTo(2, -10 * f, 5, -1); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#2f7fd0'; ctx.beginPath(); ctx.moveTo(-5, -5 * f); ctx.lineTo(-12, -13 * f); ctx.lineTo(-3, -10 * f); ctx.closePath(); ctx.fill(); ctx.restore(); },
  // Mango the monkey: sitting or hanging by the tail (o.hang), o.arm 0..1 pointing or waving
  monkey(x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); const F = '#8f5a2f', F2 = '#6f4222', S = '#f2cf9a', b = Math.sin(t * 2.4) * 0.8;
    ctx.strokeStyle = F2; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(8, -5); ctx.quadraticCurveTo(22, -2 + b * 2, 20, -16); ctx.quadraticCurveTo(19, -24, 13, -20); ctx.stroke();
    ctx.fillStyle = F2; ctx.beginPath(); ctx.ellipse(-6, -2, 5, 3.4, 0, 0, 6.3); ctx.ellipse(6, -2, 5, 3.4, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = F; ctx.beginPath(); ctx.ellipse(0, -11, 9.4, 11, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = S; ctx.beginPath(); ctx.ellipse(0.6, -9, 5.6, 7.6, 0, 0, 6.3); ctx.fill();
    const arm = (sx, a) => { ctx.strokeStyle = F2; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sx * 7, -17); ctx.lineTo(sx * 7 + Math.cos(a) * 13, -17 + Math.sin(a) * 13); ctx.stroke(); ctx.fillStyle = S; circle(sx * 7 + Math.cos(a) * 14, -17 + Math.sin(a) * 14, 2.4); ctx.fill(); }; arm(-1, 2.2); arm(1, o.arm ? -0.2 - o.arm * 0.9 + Math.sin(t * 9) * 0.25 * o.arm : 0.9);
    ctx.translate(0, -26 + b * 0.4); ctx.fillStyle = F; circle(-9.4, 0, 4.4); ctx.fill(); circle(9.4, 0, 4.4); ctx.fill(); ctx.fillStyle = S; circle(-9.6, 0.2, 2.4); ctx.fill(); circle(9.6, 0.2, 2.4); ctx.fill(); ctx.fillStyle = F; circle(0, 0, 9.6); ctx.fill(); ctx.fillStyle = S; ctx.beginPath(); ctx.ellipse(-3, -1.6, 4.4, 5, 0, 0, 6.3); ctx.ellipse(3, -1.6, 4.4, 5, 0, 0, 6.3); ctx.ellipse(0, 4, 6.4, 4.4, 0, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#2a1838'; for (const e of [-3, 3]) { circle(e, -1.6, 1.8); ctx.fill(); } ctx.fillStyle = '#fff'; for (const e of [-3.6, 2.4]) { circle(e, -2.3, 0.7); ctx.fill(); } ctx.strokeStyle = '#7a3a22'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(0, 3.6, 3.4, 0.3, 2.84); ctx.stroke(); ctx.strokeStyle = F2; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-1, -9.4); ctx.lineTo(-2.4, -13); ctx.moveTo(1, -9.6); ctx.lineTo(2, -13); ctx.stroke(); ctx.restore();
  },
};

PICKUP_ART.banana = (c, t) => { c.save(); c.rotate(Math.sin(t * 2.2) * 0.16 - 0.3); c.fillStyle = '#a86a10'; c.beginPath(); c.moveTo(-8.4, -5); c.quadraticCurveTo(-7, 8, 7.6, 6.4); c.quadraticCurveTo(9.6, 5, 7.4, 3); c.quadraticCurveTo(-2, 3.4, -4.6, -6.4); c.closePath(); c.fill(); c.fillStyle = '#ffc928'; c.beginPath(); c.moveTo(-7.8, -5.4); c.quadraticCurveTo(-6.4, 6.6, 7.2, 5.4); c.quadraticCurveTo(8.4, 4.4, 6.8, 3); c.quadraticCurveTo(-2.4, 3, -5, -6.2); c.closePath(); c.fill(); c.strokeStyle = '#fff3b0'; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, -3); c.quadraticCurveTo(-4.6, 3.4, 3.6, 4); c.stroke(); c.fillStyle = '#6b4a1a'; c.beginPath(); c.arc(-6.4, -6, 1.7, 0, 6.3); c.arc(7.8, 4.4, 1.2, 0, 6.3); c.fill(); c.restore(); };
PICKUP_ART.mango = c => { c.fillStyle = '#b8461f'; c.beginPath(); c.ellipse(0.4, 1.6, 8, 9, 0.35, 0, 6.3); c.fill(); const g = c.createLinearGradient(-6, -6, 7, 8); g.addColorStop(0, '#ff6b4a'); g.addColorStop(0.55, '#ffb52e'); g.addColorStop(1, '#ffe06a'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 1, 7.4, 8.4, 0.35, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,255,255,0.65)'; c.beginPath(); c.ellipse(-3, -2.6, 1.6, 2.6, 0.5, 0, 6.3); c.fill(); Brush.leaf(c, 0.6, -7, 9, -0.4, '#4fae4a'); };

/* ---------- backdrops ---------- */
Backdrop.scene('w17jungle', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#2f9fb4'], [0.34, '#86d2b8'], [0.62, '#e9f0b4'], [1, '#fbf3cf']], { sun: [742, 96, 34, '#ffe89a'], seed: 4 }); },
  clouds: { n: 5, y: [70, 190], w: [130, 300], speed: 5, par: 0.04, pal: { lite: '#fffdf0', mid: '#dff2df', dark: '#a6d3c6' } },
  layers: [
    { par: 0.05, w: 1.5, blur: 0.9, paint(c, w, h, R, p) { Brush.range(c, w, h, { base: 360, amp: 210, n: 6, col: '#7fc3b4', lite: '#a9dcc6', dark: '#63aaa2', haze: '#bfe6cb', seed: 12 }); for (const u of [0.3, 0.78]) { const x = u * w, g = c.createLinearGradient(0, 210, 0, 380); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0.1)'); c.fillStyle = g; c.fillRect(x, 226, 7, 150); c.fillRect(x + 10, 250, 4, 120); } } },
    { par: 0.12, w: 1.6, blur: 0.6, paint(c, w, h, R, p) {
      p(w * 0.36, 160, X => JK.pyramid(c, X, 398, 270, '#9fae88', { lite: '#d3dcae', moss: '#79b87c', door: '#4f7468' })); p(w * 0.82, 90, X => JK.pyramid(c, X, 392, 150, '#96b096', { lite: '#c6dcb8', moss: '#79b87c' }));
      const f = Brush.ridge(16, w, 376, 24, 4); for (let i = 0; i < 90; i++) { const x = R(0, w), s = R(24, 46); p(x, 40, X => { c.fillStyle = ['#5fae92', '#6fbb94', '#52a088'][i % 3]; Brush.clump(c, X, f(x) + 8, s * 0.6, 9); c.fill(); c.fillStyle = 'rgba(230,255,200,0.28)'; Brush.clump(c, X + s * 0.1, f(x) + 2, s * 0.32, 8); c.fill(); }); }
      for (let i = 0; i < 9; i++) { const x = R(0, w); p(x, 40, X => Brush.tree(c, X, f(x) + 14, R(70, 104), { leaf: '#5aa988', trunk: '#5f8a78' }, i, 'palm')); }
      Brush.hill(c, w, h, x => f(x) + 12, { top: '#6cb893', bot: '#5aa883', rim: '#b9e8b4', seed: 3 });
    } },
    { par: 0.25, w: 1.8, paint(c, w, h, R, p) {
      const f = Brush.ridge(36, w, 430, 18, 3); for (let i = 0; i < 9; i++) { const x = (i + R(0.2, 0.8)) / 9 * w; p(x, 170, X => JK.giant(c, X, f(x) + 10, R(230, 330), R(20, 32), { trunk: '#5e7d66', leaf: R.pick(['#46986c', '#53a56c', '#3d8c68']), spread: 3 }, i + 2)); }
      for (let i = 0; i < 40; i++) { const x = R(0, w); p(x, 40, X => (i % 4 === 0 ? Brush.fern(c, X, f(x) + 14, R(40, 66), { leaf: '#4a9c62' }, i) : Brush.bush(c, X, f(x) + 12, R(34, 58), { leaf: R.pick(['#3f8f5c', '#4c9f60']) }, i))); }
      Brush.hill(c, w, h, x => f(x) + 6, { top: '#4c9f60', bot: '#357f54', rim: '#b2ec8c', tex: 'grass', seed: 7 });
    } },
    { par: 0.44, w: 2, paint(c, w, h, R, p) {
      const f = Brush.ridge(46, w, 474, 18, 3); for (let i = 0; i < 7; i++) { const x = (i + R(0.2, 0.8)) / 7 * w; p(x, 260, X => JK.giant(c, X, f(x) + 12, R(400, 520), R(34, 52), { trunk: '#5b5140', leaf: R.pick(['#2f7f46', '#3a8d48']), spread: 2.6 }, i + 12)); }
      for (let i = 0; i < 6; i++) { const a = R(0, w), b = a + R(180, 320); p(a, 340, X => JK.vine(c, X, R(20, 90), X + b - a, R(20, 110), R(60, 130), i, '#3f8f48')); }
      for (let i = 0; i < 26; i++) { const x = R(0, w); p(x, 60, X => (i % 3 === 0 ? Brush.fern(c, X, f(x) + 14, R(60, 96), { leaf: '#3c9150' }, i) : i % 3 === 1 ? Brush.bush(c, X, f(x) + 12, R(46, 76), { leaf: '#35854a', berry: i % 2 ? '#ff7f9c' : null }, i) : Brush.tree(c, X, f(x) + 12, R(110, 160), { leaf: '#3f9a50', trunk: '#5b4a3a' }, i, 'palm'))); }
      Brush.hill(c, w, h, f, { top: '#3f8f48', bot: '#24603c', rim: '#c4f07c', tex: 'grass', seed: 8 }); Brush.grass(c, 0, w, x => f(x) + 3, 12, ['#2c7a3e', '#4ba04a', '#86cf55'], 4); Brush.flowers(c, 0, w, x => f(x) + 6 + (x * 7 % 23), ['#ff7f6a', '#ffd447', '#ff9fd0', '#ffffff'], 6, 40);
    } },
  ],
  live(t, k) { if (k === 1) BackLife.birds(t, 6, 150, 16, 'rgba(40,90,80,0.6)'); if (k === 2) for (let i = 0; i < 3; i++) { const x = ((i * 390 + t * (34 + i * 7) - (G.camX || 0) * 0.3) % 1300 + 1300) % 1300 - 150; JK.parrot(x, 130 + i * 46 + Math.sin(t * 1.3 + i * 2) * 18, t + i, ['#e8483a', '#3f8fe0', '#3fbf6a'][i], '#ffd23f', 0.8); } },
  front: [{ par: 1.5, w: 2.6, blur: 2.2, paint(c, w, h, R, p) { for (let i = 0; i < 6; i++) { const x = (i + R(0.2, 0.8)) / 6 * w; p(x, 170, X => { for (let k = 0; k < 7; k++) Brush.leaf(c, X + (k - 3) * 12, h + 20, R(56, 98), -1.57 + (k - 3) * 0.3, R.pick(['#123f2a', '#1a5232', '#0f3626'])); }); } for (let i = 0; i < 5; i++) { const x = (i + R(0.1, 0.9)) / 5 * w; p(x, 150, X => { for (let k = 0; k < 6; k++) Brush.leaf(c, X + (k - 2.5) * 14, -16, R(44, 84), 1.57 + (k - 2.5) * 0.28, R.pick(['#12402a', '#184c30', '#0f3626'])); }); } } }],
});

Backdrop.scene('w17hall', {
  sky(c, w, h) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1c4a48'); g.addColorStop(0.5, '#2f6b5f'); g.addColorStop(1, '#1b3f42'); c.fillStyle = g; c.fillRect(0, 0, w, h); const r = c.createRadialGradient(w * 0.55, h * 0.2, 10, w * 0.55, h * 0.3, h * 0.9); r.addColorStop(0, 'rgba(214,255,206,0.6)'); r.addColorStop(0.5, 'rgba(130,214,170,0.18)'); r.addColorStop(1, 'rgba(130,214,170,0)'); c.fillStyle = r; c.fillRect(0, 0, w, h); },
  layers: [
    { par: 0.06, w: 1.5, blur: 1, paint(c, w, h, R, p) {
      // the far wall: a great carved sun over a stair, a window to the forest
      Brush.stones(c, 0, 0, w, h, '#4f8070', 21, { row: 26, moss: 0.4 }); c.fillStyle = 'rgba(20,60,60,0.35)'; c.fillRect(0, 0, w, h);
      for (const u of [0.24, 0.74]) p(u * w, 150, X => { c.save(); c.translate(X, 200); c.fillStyle = '#355f58'; circleOn(c, 0, 0, 122); c.fill(); c.strokeStyle = '#9fd6ae'; c.globalAlpha = 0.75; for (const [r, lw] of [[118, 6], [92, 3], [54, 4]]) { c.lineWidth = lw; circleOn(c, 0, 0, r); c.stroke(); } for (let i = 0; i < 12; i++) { const a = i * 0.5236; JK.glyph(c, i % 6, Math.cos(a) * 73, Math.sin(a) * 73, 12, '#a9dcae'); c.lineWidth = 3; c.beginPath(); c.moveTo(Math.cos(a) * 122, Math.sin(a) * 122); c.lineTo(Math.cos(a) * 146, Math.sin(a) * 146); c.stroke(); } c.globalAlpha = 1; JK.glyph(c, 0, 0, 0, 40, '#d8ffc0'); c.restore(); });
      for (const u of [0.49, 0.99]) p(u * w, 80, X => { const g = c.createLinearGradient(0, 60, 0, 330); g.addColorStop(0, '#fdffdc'); g.addColorStop(1, '#8fd6a0'); c.fillStyle = '#2f5a50'; rrOn(c, X - 50, 50, 100, 292, 46); c.fill(); c.save(); rrOn(c, X - 40, 60, 80, 276, 38); c.clip(); c.fillStyle = g; c.fillRect(X - 50, 50, 100, 300); for (let i = 0; i < 12; i++) { c.fillStyle = ['#7cc88e', '#5fae7a', '#a6dfa0'][i % 3]; Brush.clump(c, X + (i % 5 - 2) * 22, 330 - (i % 3) * 26, 30, 9); c.fill(); } c.restore(); });
    } },
    { par: 0.16, w: 1.6, blur: 0.6, paint(c, w, h, R, p) {
      for (let i = 0; i < 6; i++) { const x = (i + 0.5) / 6 * w; p(x, 80, X => { JK.column(c, X, 30, h - 40, 44, '#54796a', i + 3, { vine: 0.5, glow: '#a6f0c0', moss: 0.8 }); }); const x2 = i / 6 * w; p(x2, 150, X => { c.strokeStyle = '#48695c'; c.lineWidth = 26; c.beginPath(); c.moveTo(X - 128, 64); c.quadraticCurveTo(X, 6, X + 128, 64); c.stroke(); c.strokeStyle = 'rgba(190,240,190,0.4)'; c.lineWidth = 3; c.beginPath(); c.moveTo(X - 128, 52); c.quadraticCurveTo(X, -6, X + 128, 52); c.stroke(); }); }
      for (let i = 0; i < 6; i++) { const x = i / 6 * w; p(x, 70, X => { c.fillStyle = '#365c52'; c.fillRect(X - 34, h - 104, 68, 80); c.save(); c.translate(X, h - 104); JK.idolHead(c, 62, '#5b8070', { seed: i, jade: '#7fe0b4' }); c.restore(); }); }
      c.fillStyle = '#2f544c'; c.fillRect(0, h - 48, w, 60); c.fillStyle = 'rgba(190,240,190,0.35)'; c.fillRect(0, h - 48, w, 3);
    } },
    { par: 0.36, w: 2, paint(c, w, h, R, p) {
      for (let i = 0; i < 4; i++) { const x = (i + R(0.35, 0.65)) / 4 * w; p(x, 140, X => { JK.column(c, X, -20, h + 6, 84, '#6c8468', i + 9, { vine: 0.6, at: 0.42, glow: '#b8f5c0', moss: 1.2 }); }); }
      for (let i = 0; i < 9; i++) { const x = R(0, w); p(x, 60, X => (i % 3 ? Brush.fern(c, X, h - 22, R(54, 90), { leaf: '#3f8f5c' }, i) : Brush.rock(c, X, h - 18, R(50, 80), { mid: '#6f8068', moss: '#6fae5c' }, i))); }
      for (let i = 0; i < 9; i++) { const x = R(0, w); p(x, 20, X => JK.vine(c, X, -6, X + R(-10, 10), R(60, 210), 0, i, '#438a4c')); }
      c.fillStyle = '#2b4a3f'; c.fillRect(0, h - 26, w, 40); for (let i = 0; i < 60; i++) { c.fillStyle = R.pick(['#3b6a4a', '#4f8a50', '#2f5a42']); circleOn(c, R(0, w), h - 24 + R(-4, 6), R(4, 12)); c.fill(); }
    } },
  ],
  live(t, k) { if (k === 1) for (let i = 0; i < 9; i++) { const u = (t * 0.03 + i * 0.113) % 1, x = (i * 173 + Math.sin(t * 0.4 + i) * 40) % W; ctx.globalAlpha = Math.sin(u * 3.14) * 0.8; ctx.fillStyle = '#e8ffb0'; circle(x, 440 - u * 330, 1.6); ctx.fill(); ctx.globalAlpha = 1; } if (k === 0) { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const x = ((i * 300 - (G.camX || 0) * 0.08) % 1200 + 1200) % 1200 - 120, a = 0.07 + 0.03 * Math.sin(t * 0.7 + i * 2); const g = ctx.createLinearGradient(0, 0, 0, 470); g.addColorStop(0, `rgba(210,255,200,${a * 2})`); g.addColorStop(1, 'rgba(210,255,200,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, -10); ctx.lineTo(x + 60, -10); ctx.lineTo(x - 60, 480); ctx.lineTo(x - 190, 480); ctx.closePath(); ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; } },
  front: [{ par: 1.5, w: 2.6, blur: 2.4, paint(c, w, h, R, p) { for (let i = 0; i < 5; i++) { const x = (i + R(0.2, 0.8)) / 5 * w; p(x, 150, X => { for (let k = 0; k < 6; k++) Brush.leaf(c, X + (k - 2.5) * 12, h + 18, R(46, 84), -1.57 + (k - 2.5) * 0.3, R.pick(['#0c2a24', '#123a2c'])); }); } for (let i = 0; i < 6; i++) { const x = R(0, w); p(x, 20, X => JK.vine(c, X, -8, X + R(-14, 14), R(50, 120), 0, i, '#123a2c')); } } }],
});

Backdrop.scene('w17roof', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#4a4fa6'], [0.26, '#b06aa6'], [0.5, '#ff9a6b'], [0.7, '#ffd183'], [1, '#fff0bd']], { sun: [650, 268, 46, '#ffd98a'], seed: 9, streaks: 14 }); },
  clouds: { n: 7, y: [70, 230], w: [120, 340], speed: 6, par: 0.04, pal: { lite: '#ffe3b8', mid: '#f7a98e', dark: '#a8699c' } },
  layers: [
    { par: 0.05, w: 1.5, blur: 1, paint(c, w, h) { Brush.range(c, w, h, { base: 380, amp: 120, n: 7, col: '#b0709c', lite: '#f0a08c', dark: '#8f5c98', haze: '#f3a987', seed: 22 }); } },
    { par: 0.12, w: 1.7, blur: 0.5, paint(c, w, h, R, p) {
      p(w * 0.2, 130, X => JK.pyramid(c, X, 420, 230, '#a8627c', { lite: '#ffc08a', door: '#5a2f5c' })); p(w * 0.63, 90, X => JK.pyramid(c, X, 416, 160, '#a8627c', { lite: '#ffc08a', door: '#5a2f5c' })); p(w * 0.9, 60, X => JK.pyramid(c, X, 412, 100, '#b06a80', { lite: '#ffc08a' }));
      const f = Brush.ridge(16, w, 404, 14, 5); for (let i = 0; i < 150; i++) { const x = R(0, w), s = R(20, 44); p(x, 40, X => { c.fillStyle = ['#8a4f74', '#97587a', '#7c486f'][i % 3]; Brush.clump(c, X, f(x) + R(0, 26), s * 0.6, 9); c.fill(); c.fillStyle = 'rgba(255,190,120,0.45)'; Brush.clump(c, X + s * 0.12, f(x) - 4, s * 0.28, 8); c.fill(); }); } c.fillStyle = '#7c486f'; c.fillRect(0, 426, w, 140);
      // the river, burning in the sun
      c.fillStyle = '#ffd98f'; c.beginPath(); c.moveTo(w * 0.36, 426); c.bezierCurveTo(w * 0.42, 440, w * 0.34, 456, w * 0.46, 480); c.lineTo(w * 0.52, 480); c.bezierCurveTo(w * 0.4, 456, w * 0.47, 440, w * 0.375, 426); c.closePath(); c.fill();
    } },
    { par: 0.26, w: 1.8, paint(c, w, h, R, p) {
      const f = Brush.ridge(26, w, 452, 16, 4); for (let i = 0; i < 90; i++) { const x = R(0, w), s = R(46, 88); p(x, 80, X => { const y = f(x) + R(0, 40); c.fillStyle = '#3f2c55'; Brush.clump(c, X, y + 4, s * 0.58, 10); c.fill(); c.fillStyle = ['#5c3c62', '#67446a', '#533a62'][i % 3]; Brush.clump(c, X, y, s * 0.54, 10); c.fill(); c.fillStyle = 'rgba(255,160,104,0.55)'; Brush.clump(c, X + s * 0.14, y - s * 0.2, s * 0.24, 8); c.fill(); }); }
      for (let i = 0; i < 6; i++) { const x = R(0, w); p(x, 60, X => Brush.tree(c, X, f(x) + 30, R(120, 170), { leaf: '#6b4664', trunk: '#4a3052' }, i, 'palm')); }
      c.fillStyle = '#42305a'; c.fillRect(0, h - 34, w, 40);
    } },
    { par: 0.46, w: 2.1, paint(c, w, h, R, p) {
      for (let i = 0; i < 6; i++) { const x = (i + R(0.2, 0.8)) / 6 * w, k = i % 3; p(x, 120, X => { const top = [250, 330, 180][k]; JK.column(c, X, top, h + 10, 58, '#a87a64', i + 5, { vine: 0.7, glow: '#ffdf9a', at: 0.4 }); if (k === 1) { c.save(); c.translate(X + 8, top - 6); c.rotate(0.12); Brush.stones(c, -40, -18, 80, 20, '#a87a64', 4, { row: 10 }); c.restore(); } }); }
      for (let i = 0; i < 22; i++) { const x = R(0, w); p(x, 60, X => (i & 1 ? Brush.bush(c, X, h - 8, R(50, 84), { leaf: '#6d5a4c' }, i) : Brush.fern(c, X, h - 8, R(60, 92), { leaf: '#7a6a4a' }, i))); }
      c.fillStyle = '#4b3a44'; c.fillRect(0, h - 14, w, 20);
    } },
  ],
  live(t, k) { if (k === 1) BackLife.birds(t, 9, 190, 18, 'rgba(70,30,70,0.7)'); },
  front: [{ par: 1.5, w: 2.6, blur: 2.4, paint(c, w, h, R, p) { for (let i = 0; i < 6; i++) { const x = (i + R(0.2, 0.8)) / 6 * w; p(x, 160, X => { for (let k = 0; k < 7; k++) Brush.leaf(c, X + (k - 3) * 12, h + 20, R(50, 90), -1.57 + (k - 3) * 0.3, R.pick(['#2a1636', '#38203c'])); }); } } }],
});

/* ---------- high in the canopy: one painter, many times of day ---------- */
const _canopy = (name, P) => Backdrop.scene(name, {
  sky(c, w, h) { Brush.sky(c, w, h, P.sky, { sun: P.sun, seed: 7, streaks: P.streaks || 6 }); if (P.stars) { const R = Brush.rng(3); for (let i = 0; i < 130; i++) { c.fillStyle = `rgba(255,255,235,${R(0.3, 0.95)})`; circleOn(c, R(0, w), R(0, h * 0.6), R(0.5, 1.5)); c.fill(); } } },
  clouds: { n: 6, y: [60, 210], w: [130, 330], speed: P.wind || 5, par: 0.04, pal: P.cloud },
  layers: [
    { par: 0.05, w: 1.6, below: P.haze, blur: 0.9, paint(c, w, h, R, p) {
      Brush.range(c, w, h, { base: 330, amp: 190, n: 6, col: P.far[0], lite: P.far[1], dark: P.far[2], haze: P.haze, seed: 31 });
      for (const u of [0.22, 0.63, 0.9]) { const x = u * w, g = c.createLinearGradient(0, 200, 0, 400); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0.05)'); c.fillStyle = g; c.fillRect(x, 230 + u * 30, 8, 170); c.fillRect(x + 11, 256 + u * 30, 4, 130); }
      const f = Brush.ridge(12, w, 380, 18, 5); for (let i = 0; i < 80; i++) { const x = R(0, w), s = R(26, 52); p(x, 40, X => { c.fillStyle = P.far[i % 3]; Brush.clump(c, X, f(x) + R(0, 40), s * 0.6, 9); c.fill(); c.fillStyle = P.rim; Brush.clump(c, X + s * 0.12, f(x) - 6, s * 0.26, 8); c.fill(); }); } const g = c.createLinearGradient(0, 380, 0, h); g.addColorStop(0, Brush.a(P.haze, 0)); g.addColorStop(0.6, P.haze); c.fillStyle = g; c.fillRect(0, 380, w, h);
    } },
    { par: 0.14, w: 1.8, below: P.haze, blur: 0.5, paint(c, w, h, R, p) {
      // far giants, their crowns level with us, rope bridges and huts between them
      for (let i = 0; i < 9; i++) { const x = (i + R(0.25, 0.75)) / 9 * w; p(x, 130, X => { const g = c.createLinearGradient(X - 20, 0, X + 20, 0); g.addColorStop(0, Brush.dark(P.trunk[0], 0.2)); g.addColorStop(1, Brush.lite(P.trunk[0], 0.2)); c.fillStyle = g; c.beginPath(); c.moveTo(X - 12, 60); c.lineTo(X + 12, 60); c.lineTo(X + 20, h); c.lineTo(X - 20, h); c.fill(); }); }
      for (let i = 0; i < 5; i++) { const x = (i + 0.5) / 5 * w; p(x, 180, X => { const y = 300 + (i % 3) * 34; c.strokeStyle = Brush.dark(P.trunk[0], 0.35); c.lineWidth = 2; c.beginPath(); c.moveTo(X - 130, y - 14); c.quadraticCurveTo(X, y + 22, X + 130, y - 14); c.moveTo(X - 130, y); c.quadraticCurveTo(X, y + 40, X + 130, y); c.stroke(); for (let k = -6; k < 7; k++) { const u = k / 6.5, yy = y + 20 * (1 - u * u); c.fillStyle = Brush.dark(P.trunk[0], 0.2); c.fillRect(X + u * 130 - 5, yy - 1, 10, 4); c.fillRect(X + u * 130, yy - 16, 1.4, 16); } if (i % 2 === 0) { c.fillStyle = Brush.dark(P.trunk[0], 0.25); c.fillRect(X - 26, y - 46, 52, 40); c.fillStyle = P.leaf[0]; c.beginPath(); c.moveTo(X - 40, y - 42); c.lineTo(X, y - 82); c.lineTo(X + 40, y - 42); c.fill(); c.fillStyle = P.glow; rrOn(c, X - 15, y - 36, 11, 14, 5); c.fill(); rrOn(c, X + 5, y - 36, 11, 14, 5); c.fill(); } }); }
      for (let i = 0; i < 120; i++) { const x = R(0, w), s = R(34, 74), y = R(-20, 120) + 40 * Math.sin(x * 0.013); p(x, 60, X => { c.fillStyle = P.leaf[i % 3]; Brush.clump(c, X, y, s * 0.6, 10); c.fill(); c.fillStyle = P.rim; Brush.clump(c, X + s * 0.14, y - s * 0.18, s * 0.26, 8); c.fill(); }); }
      const g = c.createLinearGradient(0, 330, 0, h); g.addColorStop(0, Brush.a(P.haze, 0)); g.addColorStop(1, Brush.a(P.haze, 0.9)); c.fillStyle = g; c.fillRect(0, 330, w, h);
    } },
    { par: 0.32, w: 2, paint(c, w, h, R, p) {
      for (let i = 0; i < 6; i++) { const x = (i + R(0.25, 0.75)) / 6 * w, s = R(26, 42); p(x, 260, X => { const g = c.createLinearGradient(X - s, 0, X + s, 0); g.addColorStop(0, Brush.dark(P.trunk[1], 0.4)); g.addColorStop(0.65, P.trunk[1]); g.addColorStop(1, Brush.lite(P.trunk[1], 0.3)); c.lineCap = 'round'; c.strokeStyle = Brush.dark(P.trunk[1], 0.15); for (const d of [-1, 1]) { c.lineWidth = s * 0.55; c.beginPath(); c.moveTo(X, 190 + i * 9); c.quadraticCurveTo(X + d * 80, 150 + i * 6, X + d * 210, 120 + i * 9); c.stroke(); } c.fillStyle = g; c.beginPath(); c.moveTo(X - s * 0.7, -10); c.lineTo(X + s * 0.7, -10); c.quadraticCurveTo(X + s * 0.8, 300, X + s * 1.3, h); c.lineTo(X - s * 1.3, h); c.quadraticCurveTo(X - s * 0.8, 300, X - s * 0.7, -10); c.fill(); for (let k = 0; k < 14; k++) { c.strokeStyle = Brush.a(k & 1 ? '#000000' : Brush.lite(P.trunk[1], 0.5), 0.22); c.lineWidth = 1.6; const q = R(-0.6, 0.6) * s, y = R(0, h - 40); c.beginPath(); c.moveTo(X + q, y); c.quadraticCurveTo(X + q + 4, y + 20, X + q, y + R(30, 60)); c.stroke(); } for (let k = 0; k < 6; k++) { const y = 230 + k * 50 + R(-14, 14), d = k & 1 ? 1 : -1, q = s * R(0.26, 0.42), e = X + d * s * (0.74 + 0.5 * Math.pow(y / h, 2)); c.fillStyle = 'rgba(255,240,210,0.7)'; c.beginPath(); c.ellipse(e, y, q, q * 0.34, 0, 0, 3.15); c.fill(); c.fillStyle = k % 3 ? Brush.lite(P.trunk[1], 0.35) : P.pop; c.beginPath(); c.ellipse(e, y, q, q * 0.62, 0, 3.1, 6.32); c.fill(); } }); }
      for (let i = 0; i < 14; i++) { const x = R(0, w); p(x, 40, X => JK.vine(c, X, -8, X + R(-20, 20), R(120, 330), 0, i, P.leaf[1])); } for (let i = 0; i < 5; i++) { const x = R(0, w), b = R(200, 330); p(x, 340, X => JK.vine(c, X, R(60, 130), X + b, R(60, 130), R(70, 150), i + 20, P.leaf[1])); }
      for (let i = 0; i < 110; i++) { const x = R(0, w), s = R(50, 100), y = R(-40, 70) + 30 * Math.sin(x * 0.011 + 2); p(x, 90, X => { c.fillStyle = Brush.dark(P.leaf[1 + (i % 2)], 0.22); Brush.clump(c, X, y + 5, s * 0.6, 11); c.fill(); c.fillStyle = P.leaf[1 + (i % 2)]; Brush.clump(c, X, y, s * 0.55, 11); c.fill(); c.fillStyle = P.rim; Brush.clump(c, X + s * 0.16, y + s * 0.1, s * 0.2, 8); c.fill(); }); }
    } },
  ],
  live(t, k) {
    if (k === 1 && !P.stars) { BackLife.birds(t, 6, 170, 16, P.bird || 'rgba(40,90,80,0.6)'); for (let i = 0; i < 3; i++) { const x = ((i * 390 + t * (34 + i * 7) - (G.camX || 0) * 0.2) % 1300 + 1300) % 1300 - 150; JK.parrot(x, 190 + i * 50 + Math.sin(t * 1.3 + i * 2) * 18, t + i, ['#e8483a', '#3f8fe0', '#3fbf6a'][i], '#ffd23f', 0.75); } }
    if (P.stars && k > 0) { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const x = ((i * 137 + Math.sin(t * 0.5 + i) * 40 - (G.camX || 0) * (0.1 + k * 0.08)) % 1000 + 1000) % 1000 - 20, y = 120 + (i * 71) % 380 + Math.sin(t * 0.8 + i * 2) * 20, a = Math.max(0, Math.sin(t * 1.6 + i * 1.9)); ctx.fillStyle = `rgba(214,255,130,${0.75 * a})`; circle(x, y, 1.6 + (i % 3) * 0.6); ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; }
  },
  front: [{ par: 1.4, w: 2.8, blur: 3, paint(c, w, h, R, p) { for (let i = 0; i < 5; i++) { const x = (i + R(0.1, 0.9)) / 5 * w; p(x, 150, X => { for (let k = 0; k < 6; k++) Brush.leaf(c, X + (k - 2.5) * 14, -20, R(44, 84), 1.57 + (k - 2.5) * 0.28, R.pick(P.near)); }); } } }],
});
_canopy('w17canopy', { sky: [[0, '#2aa3c4'], [0.3, '#7fd6cf'], [0.6, '#e6f5be'], [1, '#fff6d4']], sun: [700, 110, 36, '#ffeea6'], cloud: { lite: '#fffef2', mid: '#e0f5e6', dark: '#a9dccd' }, far: ['#86cbb4', '#a8dfc4', '#6fb8a6'], haze: '#d9f3cf', rim: 'rgba(240,255,170,0.34)', trunk: ['#7fa88c', '#6b6a4c'], leaf: ['#63b684', '#3f9a55', '#57ad4e'], glow: '#fff3a8', pop: '#ff9a6b', near: ['#14472c', '#1c5a34', '#0f3a26'] });
_canopy('w17canopyDusk', { sky: [[0, '#5a4aa0'], [0.26, '#d06a94'], [0.5, '#ff9e68'], [0.75, '#ffd488'], [1, '#fff0c0']], sun: [660, 250, 50, '#ffe09a'], streaks: 12, cloud: { lite: '#ffe6bc', mid: '#f8a88c', dark: '#a8689a' }, far: ['#b8789c', '#e09a90', '#9c6496'], haze: '#f7b98c', rim: 'rgba(255,214,130,0.42)', trunk: ['#9a6a80', '#6e4650'], leaf: ['#a8705e', '#8a6a3a', '#a8823c'], glow: '#fff0a0', pop: '#ff7a5a', bird: 'rgba(80,30,70,0.7)', near: ['#2f1836', '#40223c', '#261430'] });
_canopy('w17canopyNight', { sky: [[0, '#0c1440'], [0.4, '#1f3f7a'], [0.75, '#3f7f96'], [1, '#7fc0a8']], sun: [690, 104, 34, '#eef4ff'], stars: true, wind: 26, cloud: { lite: '#8fa6d8', mid: '#50659e', dark: '#26305e' }, far: ['#2f5a78', '#44789a', '#254a68'], haze: '#4a8a92', rim: 'rgba(170,220,255,0.3)', trunk: ['#33566a', '#2a3448'], leaf: ['#2f6a6c', '#1f5450', '#2a6450'], glow: '#ffdf80', pop: '#7fe0ff', near: ['#06121f', '#0b1c2c', '#081626'] });
_canopy('w17canopyBloom', { sky: [[0, '#3f8fe0'], [0.35, '#8fcdf4'], [0.7, '#ffe3ea'], [1, '#fff3ea']], sun: [250, 96, 34, '#fff6d8'], cloud: { lite: '#ffffff', mid: '#ffe6ee', dark: '#c3c8ec' }, far: ['#a9b7dc', '#c9cdea', '#94a5d0'], haze: '#fbdfe8', rim: 'rgba(255,244,248,0.5)', trunk: ['#a08a9c', '#7a5a58'], leaf: ['#f0a9c4', '#e884ab', '#f6bfd0'], glow: '#fff3a8', pop: '#ffffff', near: ['#8f3f66', '#a54e74', '#7a3458'] });
_canopy('w17canopyMist', { sky: [[0, '#3d7f8f'], [0.35, '#86bcb8'], [0.7, '#d3e8d8'], [1, '#f2f6e4']], sun: [480, 120, 44, '#fbffee'], streaks: 16, wind: 12, cloud: { lite: '#f2faf4', mid: '#c3dcd6', dark: '#7fa9ab' }, far: ['#7fb0b0', '#a5cbc6', '#6a9ca0'], haze: '#d5e8de', rim: 'rgba(236,255,240,0.3)', trunk: ['#6d948e', '#465a50'], leaf: ['#4f8f86', '#2f6f5f', '#3f8068'], glow: '#fff0b0', pop: '#ffb84f', near: ['#0d302f', '#143e3a', '#0a2828'] });
// cliffs, waterfalls and rainbows: the great falls
Backdrop.scene('w17gorge', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#2f8fd8'], [0.36, '#86d0ee'], [0.7, '#def6ee'], [1, '#f6fff0']], { sun: [250, 90, 34, '#fff6c8'], seed: 14 }); for (const [r, col] of [[330, '#ff8f8f'], [322, '#ffc27a'], [314, '#fff09a'], [306, '#a4f0a8'], [298, '#9adcff'], [290, '#c8b0ff']]) { c.strokeStyle = Brush.a(col, 0.34); c.lineWidth = 9; c.beginPath(); c.arc(w * 0.62, 480, r, Math.PI, 0); c.stroke(); } },
  clouds: { n: 6, y: [50, 170], w: [140, 320], speed: 7, par: 0.04, pal: { lite: '#ffffff', mid: '#e4f6fb', dark: '#b4d9e8' } },
  layers: [
    { par: 0.06, w: 1.6, blur: 0.8, paint(c, w, h, R, p) { _cliffs(c, w, h, R, p, { n: 7, top: [170, 270], wide: [90, 150], col: '#8fb6ae', lite: '#c4e0c4', leaf: '#8fc99a', fall: 16 }); } },
    { par: 0.15, w: 1.8, blur: 0.3, paint(c, w, h, R, p) { _cliffs(c, w, h, R, p, { n: 6, top: [150, 290], wide: [110, 180], col: '#6f9a8c', lite: '#b0d0a4', leaf: '#5fae72', fall: 30 }); } },
    { par: 0.32, w: 2, paint(c, w, h, R, p) { _cliffs(c, w, h, R, p, { n: 4, top: [220, 350], wide: [100, 150], col: '#6a7a62', lite: '#aab98a', leaf: '#46984e', fall: 44, trees: 1 }); for (let i = 0; i < 26; i++) { const x = R(0, w); p(x, 70, X => { const g = c.createRadialGradient(X, h - 4, 4, X, h - 4, 70); g.addColorStop(0, 'rgba(255,255,255,0.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(X - 70, h - 74, 140, 80); }); } } },
  ],
  live(t, k) {
    if (k === 0) BackLife.birds(t, 8, 150, 15, 'rgba(50,80,110,0.6)');
    if (k === 1) for (let i = 0; i < 2; i++) { const x = ((i * 610 + t * 30 - (G.camX || 0) * 0.2) % 1300 + 1300) % 1300 - 150; JK.parrot(x, 170 + i * 70 + Math.sin(t * 1.3 + i * 2) * 18, t + i, ['#e8483a', '#3f8fe0'][i], '#ffd23f', 0.8); }
    ctx.fillStyle = 'rgba(255,255,255,0.10)'; for (let i = 0; i < 5; i++) { const x = ((i * 260 + t * (12 + k * 8) - (G.camX || 0) * 0.1) % 1300 + 1300) % 1300 - 170; ctx.beginPath(); ctx.ellipse(x, 420 + k * 30 + Math.sin(t * 0.5 + i) * 10, 150, 26, 0, 0, 6.3); ctx.fill(); }
  },
  front: [{ par: 1.4, w: 2.8, blur: 3, paint(c, w, h, R, p) { for (let i = 0; i < 4; i++) { const x = (i + R(0.1, 0.9)) / 4 * w; p(x, 150, X => { for (let k = 0; k < 6; k++) Brush.leaf(c, X + (k - 2.5) * 14, -20, R(40, 76), 1.57 + (k - 2.5) * 0.28, R.pick(['#17502f', '#1f6238', '#113f28'])); }); } } }],
});
function _cliffs(c, w, h, R, p, o) {
  for (let i = 0; i < o.n; i++) { const x = (i + R(0.2, 0.8)) / o.n * w, s = R(o.wide[0], o.wide[1]), top = R(o.top[0], o.top[1]); p(x, s * 1.5, X => {
    const g = c.createLinearGradient(X - s, 0, X + s, 0); g.addColorStop(0, Brush.dark(o.col, 0.28)); g.addColorStop(0.35, o.lite); g.addColorStop(1, Brush.dark(o.col, 0.1)); c.fillStyle = g; c.beginPath(); c.moveTo(X - s * 1.12, h); c.lineTo(X - s * 1.02, top + 90); c.lineTo(X - s * 0.86, top + 60); c.lineTo(X - s * 0.8, top); c.lineTo(X + s * 0.7, top - 8); c.lineTo(X + s * 0.84, top + 50); c.lineTo(X + s, top + 76); c.lineTo(X + s * 1.1, h); c.fill();
    for (let k = 0; k < 16; k++) { c.strokeStyle = k & 1 ? Brush.a(Brush.dark(o.col, 0.4), 0.4) : Brush.a('#ffffff', 0.18); c.lineWidth = 2; const a = X + R(-0.9, 0.9) * s, y = top + R(20, 160); c.beginPath(); c.moveTo(a, y); c.lineTo(a + R(-6, 6), y + R(30, 90)); c.stroke(); } for (let k = 0; k < 5; k++) { c.fillStyle = Brush.a(Brush.lite(o.leaf, 0.1), 0.7); c.beginPath(); c.ellipse(X + R(-0.7, 0.7) * s, top + R(50, 220), R(12, 30), 5, 0, 0, 6.3); c.fill(); }
    // the fall
    if (i % 2 === 0) { const fx = X + R(-0.2, 0.2) * s, fw = o.fall * R(0.8, 1.3), q = c.createLinearGradient(fx - fw, 0, fx + fw, 0); q.addColorStop(0, 'rgba(190,232,244,0.9)'); q.addColorStop(0.5, 'rgba(255,255,255,0.97)'); q.addColorStop(1, 'rgba(170,220,240,0.9)'); c.fillStyle = q; c.beginPath(); c.moveTo(fx - fw, top - 4); c.lineTo(fx + fw, top - 4); c.lineTo(fx + fw * 1.25, h); c.lineTo(fx - fw * 1.25, h); c.fill(); for (let k = 0; k < 12; k++) { c.strokeStyle = k & 1 ? 'rgba(120,190,220,0.4)' : 'rgba(255,255,255,0.8)'; c.lineWidth = R(1, 3); const a = fx + R(-0.9, 0.9) * fw; c.beginPath(); c.moveTo(a, top + R(0, 60)); c.lineTo(a, h); c.stroke(); } }
    for (let k = 0; k < 13; k++) { const a = X + (k / 12 * 2 - 1) * s * 0.86; c.fillStyle = Brush.dark(o.leaf, 0.16); Brush.clump(c, a, top + 6, s * 0.17, 9); c.fill(); c.fillStyle = o.leaf; Brush.clump(c, a, top, s * 0.15, 9); c.fill(); c.fillStyle = 'rgba(240,255,190,0.4)'; Brush.clump(c, a + 3, top - 5, s * 0.07, 7); c.fill(); } if (o.trees) for (let k = 0; k < 3; k++) Brush.tree(c, X + (k - 1) * s * 0.5, top + 4, R(80, 130), { leaf: o.leaf, trunk: '#6a5a48' }, i * 3 + k, 'palm'); else if (i % 3 === 1) Brush.tree(c, X, top + 4, s * 0.6, { leaf: o.leaf, trunk: '#6a7a68' }, i, 'palm');
  }); }
}

// behind the great falls: a dripping cavern with old paintings, glow-worms and water light
Backdrop.scene('w17cave', {
  sky(c, w, h) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0a1f2a'); g.addColorStop(0.55, '#1b5560'); g.addColorStop(1, '#0d2c36'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (const [x, y, r, col] of [[0.62, 0.5, 320, '130,240,230'], [0.2, 0.72, 240, '90,200,220']]) { const q = c.createRadialGradient(w * x, h * y, 8, w * x, h * y, r); q.addColorStop(0, `rgba(${col},0.55)`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(0, 0, w, h); } },
  layers: [
    { par: 0.05, w: 1.5, below: '#0c2a34', blur: 1, paint(c, w, h, R, p) {
      // openings where daylight comes through more falling water
      for (const [u, y, r, H2] of [[0.2, 300, 70, 210], [0.55, 270, 96, 260], [0.86, 330, 60, 170]]) p(u * w, 130, X => { const g = c.createLinearGradient(0, y - 140, 0, y + H2); g.addColorStop(0, '#d8fffb'); g.addColorStop(1, '#4fa8b0'); c.fillStyle = '#123c48'; c.beginPath(); c.ellipse(X, y, r + 16, r * 1.7 + 14, 0, 0, 6.3); c.fill(); c.fillStyle = g; c.beginPath(); c.ellipse(X, y, r, r * 1.7, 0, 0, 6.3); c.fill(); c.save(); c.clip(); for (let i = 0; i < 22; i++) { c.fillStyle = `rgba(255,255,255,${R(0.2, 0.7)})`; c.fillRect(X + R(-r, r), y - 200, R(2, 9), 400); } c.restore(); const q = c.createLinearGradient(0, y + r, 0, h); q.addColorStop(0, 'rgba(180,255,250,0.4)'); q.addColorStop(1, 'rgba(180,255,250,0)'); c.fillStyle = q; c.beginPath(); c.moveTo(X - r * 0.8, y + r); c.lineTo(X + r * 0.8, y + r); c.lineTo(X + r * 1.9, h); c.lineTo(X - r * 1.9, h); c.fill(); });
      for (let i = 0; i < 40; i++) { const x = R(0, w), l = R(30, 120), b = R(8, 22); p(x, 30, X => { c.fillStyle = '#14414c'; c.beginPath(); c.moveTo(X - b, 0); c.lineTo(X + b, 0); c.lineTo(X + R(-3, 3), l); c.fill(); }); }
    } },
    { par: 0.13, w: 1.7, below: '#0c2a34', blur: 0.4, paint(c, w, h, R, p) {
      const f = Brush.ridge(9, w, 420, 34, 4), roof = Brush.ridge(5, w, 78, 30, 4); for (const [up, col] of [[1, '#1c4c58'], [0, '#1c4c58']]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, up ? 0 : h); for (let x = 0; x <= w; x += 8) c.lineTo(x, up ? roof(x) : f(x)); c.lineTo(w, up ? 0 : h); c.fill(); c.strokeStyle = 'rgba(140,240,230,0.5)'; c.lineWidth = 2.4; c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, up ? roof(x) : f(x)); c.stroke(); }
      // standing slabs with paintings on them: hands, a sun, hunters, a great frog
      for (let i = 0; i < 5; i++) p((i + 0.5) / 5 * w, 130, X => { const g = c.createLinearGradient(X - 90, 0, X + 90, 0); g.addColorStop(0, '#2a6470'); g.addColorStop(1, '#143a46'); c.fillStyle = g; c.beginPath(); c.moveTo(X - 96, h); c.quadraticCurveTo(X - 108, 260, X - 70, 196); c.quadraticCurveTo(X, 158, X + 76, 206); c.quadraticCurveTo(X + 104, 280, X + 92, h); c.fill(); c.strokeStyle = 'rgba(160,250,236,0.4)'; c.lineWidth = 2; c.stroke(); c.save(); c.translate(X, 300); c.strokeStyle = c.fillStyle = ['#e08a4a', '#f0c070', '#e0664a'][i % 3]; c.globalAlpha = 0.85; c.lineWidth = 5; c.lineCap = 'round';
        if (i % 5 === 0) { circleOn(c, 0, 0, 26); c.stroke(); for (let k = 0; k < 12; k++) { const a = k * 0.5236; c.beginPath(); c.moveTo(Math.cos(a) * 34, Math.sin(a) * 34); c.lineTo(Math.cos(a) * 50, Math.sin(a) * 50); c.stroke(); } }
        else if (i % 5 === 1) for (const [x, y] of [[-34, -20], [22, 4], [-20, 46], [36, -50]]) { circleOn(c, x, y, 9); c.fill(); for (let k = 0; k < 5; k++) { const a = -2.6 + k * 0.52; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 19, y + Math.sin(a) * 19); c.stroke(); } }
        else if (i % 5 === 2) { c.beginPath(); c.ellipse(0, 10, 44, 30, 0, 0, 6.3); c.stroke(); for (const s of [-1, 1]) { circleOn(c, s * 24, -26, 12); c.stroke(); c.beginPath(); c.moveTo(s * 40, 26); c.lineTo(s * 62, 6); c.lineTo(s * 58, 46); c.stroke(); } c.beginPath(); c.arc(0, 4, 26, 0.3, 2.84); c.stroke(); }
        else if (i % 5 === 3) for (const x of [-36, 4, 40]) { circleOn(c, x, -20, 6); c.fill(); c.beginPath(); c.moveTo(x, -12); c.lineTo(x, 14); c.lineTo(x - 9, 32); c.moveTo(x, 14); c.lineTo(x + 9, 32); c.moveTo(x - 14, -2); c.lineTo(x + 16, -8); c.stroke(); c.beginPath(); c.moveTo(x + 16, -34); c.lineTo(x + 16, 22); c.stroke(); }
        else { c.beginPath(); for (let a = 0; a < 16; a += 0.3) c.lineTo(Math.cos(a) * a * 3, Math.sin(a) * a * 3); c.stroke(); } c.restore(); });
      for (let i = 0; i < 26; i++) { const x = R(0, w); p(x, 30, X => Brush.mushroom(c, X, f(x) + 8, R(16, 34), { cap: R.pick(['#4fe0cc', '#5fb8f0', '#7ff0a0']) }, i)); }
    } },
    { par: 0.3, w: 2, below: '#0a222c', paint(c, w, h, R, p) {
      for (let i = 0; i < 16; i++) { const x = R(0, w), l = R(80, 240), b = R(20, 44); p(x, 60, X => { const g = c.createLinearGradient(X - b, 0, X + b, 0); g.addColorStop(0, '#2f6470'); g.addColorStop(1, '#0c2832'); c.fillStyle = g; c.beginPath(); c.moveTo(X - b, -4); c.quadraticCurveTo(X - b * 0.4, l * 0.4, X, l); c.quadraticCurveTo(X + b * 0.5, l * 0.4, X + b, -4); c.fill(); c.strokeStyle = 'rgba(150,245,232,0.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X - b + 3, 0); c.quadraticCurveTo(X - b * 0.4 + 2, l * 0.4, X, l); c.stroke(); }); }
      for (let i = 0; i < 12; i++) { const x = R(0, w), l = R(60, 170), b = R(24, 50); p(x, 60, X => { const g = c.createLinearGradient(X - b, 0, X + b, 0); g.addColorStop(0, '#2a5c68'); g.addColorStop(1, '#0a2630'); c.fillStyle = g; c.beginPath(); c.moveTo(X - b, h + 4); c.quadraticCurveTo(X - b * 0.4, h - l * 0.4, X, h - l); c.quadraticCurveTo(X + b * 0.5, h - l * 0.4, X + b, h + 4); c.fill(); }); }
      for (let i = 0; i < 12; i++) { const x = R(0, w); p(x, 30, X => JK.vine(c, X, -6, X + R(-10, 10), R(90, 260), 0, i, '#2f7a62')); }
    } },
  ],
  live(t, k) {
    if (k === 0) for (let i = 0; i < 40; i++) { const x = (i * 97 + 30) % 960, y = 20 + (i * 53) % 130, a = 0.35 + 0.5 * Math.sin(t * 1.2 + i * 1.7); if (a < 0) continue; ctx.strokeStyle = `rgba(170,255,230,${a * 0.35})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + Math.sin(t + i) * 2, y); ctx.stroke(); ctx.fillStyle = `rgba(190,255,235,${a})`; circle(x + Math.sin(t + i) * 2, y, 1.7); ctx.fill(); }
    if (k === 1) for (let i = 0; i < 5; i++) { const u = (t * 0.09 + i * 0.21) % 1, x = -40 + u * 1040, y = 170 + i * 34 + Math.sin(t * 2.6 + i * 2) * 26, f = Math.sin(t * 17 + i); ctx.fillStyle = '#0a1c26'; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 9, y - 9 * f - 3, x - 18, y - 4 * f); ctx.quadraticCurveTo(x - 9, y + 1, x, y + 5); ctx.quadraticCurveTo(x + 9, y + 1, x + 18, y - 4 * f); ctx.quadraticCurveTo(x + 9, y - 9 * f - 3, x, y); ctx.fill(); }
  },
  front: [],
});
// the top of the world: table mountains standing in a sea of cloud, a low sun
Backdrop.scene('w17summit', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#3a62b8'], [0.28, '#9a86c8'], [0.5, '#f7a487'], [0.72, '#ffd596'], [1, '#fff2cc']], { sun: [250, 262, 48, '#fff0b4'], seed: 19, streaks: 16 }); for (const [r, col] of [[290, '#ff8f8f'], [282, '#ffc27a'], [274, '#fff09a'], [266, '#a4f0a8'], [258, '#9adcff'], [250, '#c8b0ff']]) { c.strokeStyle = Brush.a(col, 0.3); c.lineWidth = 9; c.beginPath(); c.arc(w * 0.66, 450, r, Math.PI, 0); c.stroke(); } },
  clouds: { n: 7, y: [60, 210], w: [130, 340], speed: 8, par: 0.04, pal: { lite: '#fff0d4', mid: '#f9c4a8', dark: '#b88ab0' } },
  layers: [
    { par: 0.05, w: 1.6, below: '#f6cdb4', blur: 0.9, paint(c, w, h, R, p) { _tepui(c, w, h, R, p, { n: 6, top: [230, 320], wide: [60, 120], col: '#b88aa8', lite: '#f7c0a0', leaf: '#b8a088', fall: 5 }); _cloudSea(c, w, h, R, p, 430, ['#ffe6c8', '#f7c4b0', '#d8a0b8']); } },
    { par: 0.13, w: 1.8, below: '#f3c6b0', blur: 0.4, paint(c, w, h, R, p) { _tepui(c, w, h, R, p, { n: 4, top: [230, 330], wide: [100, 170], col: '#96688a', lite: '#ffc08a', leaf: '#8f9a5c', fall: 12, trees: 1 }); _cloudSea(c, w, h, R, p, 456, ['#fff0d8', '#fad0b4', '#d8a4bc']); } },
    { par: 0.3, w: 2, below: '#f0c0b0', paint(c, w, h, R, p) { _cloudSea(c, w, h, R, p, 492, ['#fffaf0', '#ffdcc0', '#dcacc4']); } },
  ],
  live(t, k) { if (k === 1) { BackLife.birds(t, 9, 190, 17, 'rgba(90,40,80,0.65)'); for (let i = 0; i < 3; i++) { const x = ((i * 420 + t * (38 + i * 6)) % 1300 + 1300) % 1300 - 150; JK.parrot(x, 150 + i * 56 + Math.sin(t * 1.4 + i * 2) * 20, t + i, ['#e8483a', '#3f8fe0', '#ffb02e'][i], '#ffd23f', 0.9); } } },
  front: [],
});
function _tepui(c, w, h, R, p, o) {
  for (let i = 0; i < o.n; i++) { const x = (i + R(0.2, 0.8)) / o.n * w, s = R(o.wide[0], o.wide[1]), top = R(o.top[0], o.top[1]); p(x, s * 1.4, X => {
    const g = c.createLinearGradient(X - s, 0, X + s, 0); g.addColorStop(0, o.lite); g.addColorStop(0.42, Brush.mix(o.lite, o.col, 0.6)); g.addColorStop(1, Brush.dark(o.col, 0.22)); c.fillStyle = g; c.beginPath(); c.moveTo(X - s * 1.24, h); c.lineTo(X - s * 1.06, top + 110); c.lineTo(X - s * 0.96, top + 30); c.lineTo(X - s * 0.92, top); c.lineTo(X + s * 0.88, top + 6); c.lineTo(X + s, top + 40); c.lineTo(X + s * 1.1, top + 120); c.lineTo(X + s * 1.3, h); c.fill();
    c.save(); c.clip(); for (let k = 0; k < 30; k++) { const a = X + R(-1, 1) * s, y = top + R(6, 60); c.strokeStyle = k & 1 ? Brush.a(Brush.dark(o.col, 0.4), 0.35) : 'rgba(255,240,210,0.3)'; c.lineWidth = R(2, 6); c.beginPath(); c.moveTo(a, y); c.lineTo(a + R(-8, 8), y + R(60, 190)); c.stroke(); } c.restore();
    const fx = X + R(-0.4, 0.4) * s, q = c.createLinearGradient(0, top, 0, top + 230); q.addColorStop(0, 'rgba(255,255,255,0.95)'); q.addColorStop(1, 'rgba(255,255,255,0.1)'); c.fillStyle = q; c.fillRect(fx, top, o.fall, 230); c.fillRect(fx + o.fall * 1.6, top + 6, o.fall * 0.5, 200);
    for (let k = 0; k < 18; k++) { const a = X + (k / 17 * 2 - 1) * s * 0.92; c.fillStyle = Brush.dark(o.leaf, 0.2); Brush.clump(c, a, top + 4, s * 0.09 + 3, 8); c.fill(); c.fillStyle = o.leaf; Brush.clump(c, a, top - 1, s * 0.08 + 3, 8); c.fill(); c.fillStyle = 'rgba(255,240,170,0.5)'; Brush.clump(c, a - 2, top - 4, s * 0.04 + 1, 7); c.fill(); } if (o.trees) for (let k = 0; k < 4; k++) Brush.tree(c, X + (k - 1.5) * s * 0.42, top + 4, R(36, 58), { leaf: o.leaf }, i + k, k & 1 ? 'palm' : 'oak');
  }); }
}
function _cloudSea(c, w, h, R, p, y0, cols) {
  c.fillStyle = cols[1]; c.fillRect(0, y0 + 14, w, h - y0); for (let row = 0; row < 3; row++) for (let i = 0; i < 34; i++) { const x = R(0, w), y = y0 + row * 22 + R(-8, 8), r = R(22, 52); p(x, 60, X => { c.fillStyle = cols[2]; circleOn(c, X + 3, y + 9, r); c.fill(); }); p(x, 60, X => { const g = c.createLinearGradient(0, y - r, 0, y + r); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); c.fillStyle = g; circleOn(c, X, y, r); c.fill(); }); }
}

// a scene behind only part of the level (box: x0, y0, x1, y1 in the level's own px), as if the ground there were the bottom
// of the map: levels that go from a forest into a temple and out on its roof change scenes at the walls between
JK.scene = (name, floorY, x0 = -1e5, y0 = -1e5, x1 = 1e5, y1 = 1e5) => {
  const X0 = clamp(Cam.sx(x0), 0, W), X1 = clamp(Cam.sx(x1), 0, W), Y0 = clamp(Cam.sy(y0), 0, H), Y1 = clamp(Cam.sy(y1), 0, H); if (X1 - X0 < 1 || Y1 - Y0 < 1) return false;
  const was = Cam.mapH; Cam.mapH = () => Math.max(floorY + 120, Cam.y + H / Cam.z); ctx.save(); ctx.beginPath(); ctx.rect(X0, Y0, X1 - X0, Y1 - Y0); ctx.clip(); Backdrop.draw(name); ctx.restore(); Cam.mapH = was; return true;
};
// for levels up in the leaves: draws with every layer's top edge kept on or over the top of the picture, however high the
// camera climbs or however far it pulls back, so the leaf roof never shows where its painting ends
JK.treetops = fn => { const was = Backdrop.spot; Backdrop.spot = function (par, wide) { const q = was.call(this, par, wide); q.s = Math.max(1, q.s); q.oy = Math.min(q.oy, H * q.s - H); return q; }; try { fn(); } finally { Backdrop.spot = was; } };
// what stands close to the lens in that scene
JK.near = (name, floorY) => { if (!Cam.on || artPlain()) return; const was = Cam.mapH; Cam.mapH = () => Math.max(floorY + 120, Cam.y + H / Cam.z); ctx.save(); ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0); for (const q of Backdrop.get(name).front) Backdrop.strip(q); ctx.restore(); Cam.mapH = was; };
// glide from one light to the next (call every frame with the light of the place the camera is in)
JK.light = (st, to) => { const a = st._lk || (st._lk = Object.assign({}, LUMEN_BASE, to)), k = st._lk0 === G.level ? 0.05 : 1; st._lk0 = G.level; for (const q in LUMEN_BASE) { const b = to[q] === undefined ? LUMEN_BASE[q] : to[q]; if (typeof b === 'number') a[q] += (b - a[q]) * k; else if (Array.isArray(b)) a[q] = a[q].map((v, i) => v + (b[i] - v) * k); else if (b && a[q]) a[q] = Brush.mix(a[q], b, k); else a[q] = b; } Lumen.look(a); };

SONGS.temple = {
  bpm: 112, vol: 0.27, root: 50, scale: 'dorian', form: ['A', 'A', 'B', 'A2', 'C', 'B'],
  inst: { lead: 'flute', bass: 'bass', arp: 'marimba', pad: 'softpad' }, oct: { lead: 1 },
  bass: '0 . . 0 . 2 0 .', arp: '0 2 1 2 0 2 3 2 0 2 1 2 3 2 1 2',
  drums: { D: 'x..x..x.x..x..x.', e: '..x...x...x..xx.', z: 'x.x.x.x.x.x.x.x.' },
  sec: {
    A: { ch: [0, 0, 3, 6], lead: ['0 - 2 4 - 2 0 -', '4 - 6 7 - 6 4 -', '5 - 3 5 7 - 5 -', '6 - 4 3 1 - - .'] },
    A2: { ch: [0, 3, 6, 0], lead: ['7 - 9 11 - 9 7 -', '10 - 9 7 - 5 3 -', '8 - 6 8 10 - 8 6', '7 - - 4 0 - - .'] },
    B: { ch: [3, 6, 0, 4], lead: ['7 5 3 5 7 - 10 -', '8 6 3 6 8 - 10 -', '11 - 9 7 9 - 7 4', '8 - 6 4 1 - - .'], drums: { k: 'x...x...x...x...', D: 'x..x..x.x..x..x.', e: '..x..xx...x..xxx', z: 'xxxxxxxxxxxxxxxx' } },
    C: { ch: [0, 5, 3, 4], lead: ['. . 4 - 7 - . .', '. . 5 - 9 - . .', '. . 3 - 7 - 5 -', '4 - 6 - 8 - - -'], drums: { t: 'x.....x.x.......', e: '..x...x...x...x.' } },
  },
};
