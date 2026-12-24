/* Pip & Bo - World 27 Robot Factory: scenery (backdrops, ground looks and painters shared by its levels, Dec 2026; drawn with
   the pen of js/levels/world27/iron-pen.js since the hand-drawn version).
   P27 paints on any canvas c, like js/brush.js; paint once into a picture (Props.add, artSprite, a backdrop layer).
   Backdrops: w27yard (27-3's scrapyard in the storm; P27.flash = 0..1 is a lightning flash) and w27morn (the same yard at
   sunrise). Ground: w27mud (trodden cinders with scrap in it), w27plate (steel floor). Pool kind: goo. */
'use strict';

/* ---------- ground ---------- */
TERRAINS.w27mud = { body: 'w27scrap', col: '#57504a', col2: '#3d3836', deep: '#17141a', stone: '#8b867c', top: 'slab', grass: '#857d70', grass2: '#544e48', flowers: [], under: '', round: 3, pure: true };
TERRAINS.w27plate = { body: 'w27iron', col: '#5c6467', col2: '#434a50', deep: '#16151c', stone: '#98a09c', top: 'none', grass: '#a0a49a', grass2: '#666c6a', flowers: [], under: '', round: 3, pure: true };
// cinders trodden hard, with bits of machines in them: cogs, pipes, plates, springs, a wheel
TERRAIN_BODIES.w27scrap = (c0, t, each) => {
  const c = Quill.raw(c0), cols = [qMix(t.col, '#c9a878', 0.24), t.col2, qMix(t.col, t.stone, 0.3), qMix(t.col, '#7a4a32', 0.4)], ink = hexOf(QLand.ink(t)), B = Quill.brush(c), L = [], D = [];
  each(2, 1, (x, y, h) => { const R = Brush.rng(h & 0xfffff); for (let i = 0; i < 6; i++) B.dab(x + R(0, 60), y + R(0, 30), R(-0.2, 0.2), R(30, 84), 0.32, R.pick(cols), R.int(1, 4), R(0.24, 0.5)); for (let i = 0; i < 9; i++) D.push([x + R(0, 60), y + R(0, 30), R(0.6, 2)]); if (h % 3 === 0) L.push([x, y + R(8, 26), x + 22, y + R(6, 24), x + 46 + R(0, 24), y + R(6, 26)]); }); B.done();
  c.fillStyle = rgbaOf(ink, 0.5); c.beginPath(); for (const [x, y, r] of D) { c.moveTo(x + r, y); c.lineTo(x, y + r * 0.7); c.lineTo(x - r, y); c.lineTo(x, y - r * 0.7); } c.fill(); Quill.lines(c, L, 1, rgbaOf(ink, 0.4), { smooth: true, wob: 0.5, seed: 4 });
  each(4, 3, (x, y, h) => { if (h % 4 === 0) return; const R = Brush.rng(h & 0xfffff), s = R(7, 14), k = R.pick([0, 1, 2, 4, 5, 7, 8, 11, 2, 4]), col = hexOf(qMix(R.pick(['#8a6a4a', '#7d8482', '#8a4a38', '#a08450', '#5f7a70']), t.col, 0.42)); c.save(); c.translate(x + R(22, 98), y + R(20, 72)); c.rotate(R(-1.2, 1.2)); c.fillStyle = rgbaOf(hexOf(t.deep), 0.4); c.beginPath(); c.ellipse(-1.5, 3, s * 1.3, s * 0.8, 0, 0, 6.3); c.fill(); P27.bit(c, k, s, col, R); c.restore(); });
};
// iron plates over a brick vault
TERRAIN_BODIES.w27iron = (c0, t, each, [x0, y0, x1, y1]) => {
  const c = Quill.raw(c0), ink = hexOf(QLand.ink(t)), B = Quill.brush(c), L = [], Li = [], N = []; each(2, 1, (x, y, h) => { const R = Brush.rng(h & 0xfffff); for (let i = 0; i < 5; i++) B.dab(x + R(0, 60), y + R(0, 30), (h >>> 7) % 5 ? R(-0.1, 0.1) : 1.57, R(28, 100), 0.3, R.pick([qMix(t.col, '#fff0cf', 0.24), t.col2, qMix(t.col, '#7a4a32', 0.34), t.col]), R.int(1, 4), R(0.2, 0.42)); }); B.done();
  each(6, 4, (x, y, h) => { L.push([x, y, x + 180, y], [x, y, x, y + 120]); Li.push([x + 3, y + 2, x + 177, y + 2], [x + 178, y + 4, x + 178, y + 116]); for (let i = 0; i < 6; i++) N.push([x + 15 + i * 30, y + 8], [x + 15 + i * 30, y + 112]); for (let i = 1; i < 4; i++) N.push([x + 8, y + i * 30], [x + 172, y + i * 30]); if (h % 3 === 0) IW.streaks(c, [x + 14, y + 10, 150, 90], h & 63, 6, 0.4); if (h % 5 === 1) P27.vented(c, x + 54, y + 38, 72, 44); });
  Quill.lines(c, L, 1.7, rgbaOf(ink, 0.85), { wob: 0.25, seed: 2, a: 0.02, b: 0.03, each: true }); Quill.lines(c, Li, 1, 'rgba(255,240,208,0.26)', { wob: 0.25, seed: 3, each: true }); for (const [x, y] of N) IW.rivet(c, x, y, 2.1, hexOf(t.col)); void x0; void y0; void x1; void y1;
};
Quill.WATER.goo = { top: '#c9cf7a', mid: '#7c8f3c', deep: '#2b3a24', foam: '#e9e6b0', line: '#1c2618', a: 0.97, lamp: '#b7cf62' };   // waste oil and verdigris
POOL_KINDS.goo = { top: '#c9cf7a', mid: '#7c8f3c', deep: '#2b3a24', foam: '#e9e6b0', drop: '#a5b455', a: 0.95, lamp: '#b7cf62' };
PICKUP_ART.bolt = (c, t) => Quill.bare(() => { ctx.save(); ctx.rotate(Math.sin(t * 1.7) * 0.5 + 0.5); blitSprite(IW.sp('nut', 26, 26, 13, 13, g => IW.hex(g, 0, 0, 9.6, '#cf9f45', 0), 1.6), 0, 0); ctx.restore(); });

/* ---------- painters ---------- */
const P27 = {
  // FX.word that stays inside the picture and below the bars at its top (`st.bar`: how far those reach down, in px). What
  // happens well outside the picture keeps its word there
  say(str, x, y, col, size = 20) {
    const z = Cam.z || 1, X = Cam.sx(x), Y = Cam.sy(y), m = 14 + String(str).length * size * z * 0.25; if (!Cam.on || X < -90 || X > W + 90 || Y < -220 || Y > H + 60) return FX.word(str, x, y, col, size);
    const top = (G.mst.bar || 8) + size * z * 0.42 + 32 * z; FX.word(str, x + (clamp(X, m, W - m) - X) / z, y + (Math.max(Y, top) - Y) / z, col, size);
  },
  // The painters in the background only know the scene the level opens with. This names the later ones for them (painted when
  // Backdrop.warm() asks for the next one), and the small pictures of what moves in them (cogs, rotors, crowds). Without it the
  // page paints a whole hall in the middle of play. Called from `pictures()`
  lively(names) {
    const at = () => ({ x: W / 2, y: 200, on: true }); if (Painters.on) { Painters.aside = true; try { for (const n of names) Backdrop.get(n); } finally { Painters.aside = false; } }
    for (const n of names) { const S = SCENES[n]; if (!S) continue; try { if (S.liveSky) S.liveSky(0); for (let k = 0; k < S.layers.length; k++) if (S.live) S.live(0, k, at); } catch (e) { console.warn('painter: lively ' + n + ': ' + e.message); } }
  },
  flash: 0,
  // sheet metal, lit from above
  sheet(c, x, y, w, h, col, r = 3) { IW.skin(c, IW.box(x, y, w, h, Math.min(r, w * 0.3, h * 0.3)), col, { vol: h < 42 && h < w * 0.4 ? 'y' : w < 42 && w < h * 0.4 ? 'x' : 'flat', seed: 1 + (Math.round(Math.abs(x) + w * 3 + h) & 63) }); },
  rust(c, x, y, w, h, seed, n = 10) { IW.streaks(c, [x, y, w, h], seed, n, 0.5); },
  rivets(c, x0, y0, x1, y1, n, col) { IW.rivets(c, x0, y0, x1, y1, n, col && col[0] === '#' ? col : '#8a8578', 2); },
  stripes(c, x, y, w, h, s = 14) { IW.stripes(c, x, y, w, h, s); },
  tyre(c, x, y, r) { IW.tyre(c, x, y, r); },
  // a louvred air vent in a wall
  vented(c, x, y, w, h) { IW.skin(c, IW.box(x - 5, y - 5, w + 10, h + 10, 3), IW.GUN, { seed: 5 }); IW.grille(c, IW.box(x, y, w, h, 2), Math.max(3, Math.round(h / 8)), IW.SLATE); IW.studs(c, x - 5, y - 5, w + 10, h + 10, 2.6, w, IW.STEEL, 1.4); },
  // one piece of scrap, about s big, round 0, 0
  bit(c, k, s, col, R) {
    const E = { wear: 0.6, seed: R.int(1, 60) };
    if (k === 0) { const P = IW.poly([[-s, -s * 0.42], [s * 0.2, -s * 0.56], [s, -s * 0.24], [s * 0.86, s * 0.46], [-s * 0.1, s * 0.3], [-s * 0.92, s * 0.54]]); IW.skin(c, P, col, E); if (s > 7) IW.rivets(c, -s * 0.76, s * 0.26, s * 0.62, s * 0.18, 4, col, clamp(s * 0.09, 0.9, 2)); }
    else if (k === 1) { IW.ring(c, 0, 0, s * 0.52, s * 0.76, col); const L = []; for (let i = 0; i < 4; i++) { const a = i * 0.785 + 0.3; L.push([Math.cos(a) * s * 0.56, Math.sin(a) * s * 0.56, -Math.cos(a) * s * 0.56, -Math.sin(a) * s * 0.56]); } Quill.lines(c, L, clamp(s * 0.1, 0.8, 2), IW.ink(col), { a: 0, b: 0, wob: 0.1 }); }
    else if (k === 2) { IW.pipe(c, [[-s * 1.5, 0], [s * 1.5, 0]], s * 0.46, col); const O = IW.round(s * 1.5, 0, s * 0.1, s * 0.23); Quill.fill(c, O, IW.T('#1c181c')); Quill.ink(c, O, IW.lw(s * 0.5), IW.ink(col), { even: true, wob: 0 }); IW.skin(c, IW.box(-s * 1.62, -s * 0.34, s * 0.2, s * 0.68, 1), col, { shade: 0, wear: 0 }); }
    else if (k === 3) { const P = Quill.path(g => { g.moveTo(-s * 0.8, s); g.lineTo(-s * 0.8, -s * 0.1); g.quadraticCurveTo(-s * 0.7, -s, -s * 0.1, -s); g.lineTo(s * 0.76, -s); g.lineTo(s * 0.8, s); g.closePath(); }), O = Quill.path(g => { g.moveTo(-s * 0.56, -s * 0.12); g.quadraticCurveTo(-s * 0.46, -s * 0.78, 0, -s * 0.78); g.lineTo(s * 0.56, -s * 0.78); g.lineTo(s * 0.58, -s * 0.12); g.closePath(); }); IW.skin(c, P, col, E); Quill.fill(c, O, IW.T('#241f24')); Quill.ink(c, O, IW.lw(s), IW.ink(col), { wob: 0.1 }); Quill.line(c, [s * 0.3, s * 0.2, s * 0.62, s * 0.2], clamp(s * 0.1, 0.8, 2), IW.T(IW.BRASS), { a: 0, b: 0 }); }
    else if (k === 4) { c.save(); c.rotate(0.3); IW.gear(c, s * 0.86, 9 + R.int(0, 4), col, { spokes: 5 }); c.restore(); }
    else if (k === 5) IW.spring(c, -s * 1.1, 0, s * 1.1, 0, s * 0.72, 6, col);
    else if (k === 6) { IW.skin(c, IW.box(-s * 1.2, -s * 0.66, s * 2.4, s * 1.32, s * 0.3), col, Object.assign({ vol: 'y' }, E)); for (const u of [-0.8, 0, 0.8]) IW.rivets(c, s * u, -s * 0.52, s * u, s * 0.52, 5, col, clamp(s * 0.06, 0.7, 1.8)); }
    else if (k === 7) IW.girder(c, -s * 1.7, 0, s * 1.7, 0, s * 0.62, col, E.seed);
    else if (k === 8) IW.tyre(c, 0, 0, s * 0.8, col);
    else if (k === 9) { IW.skin(c, IW.box(-s * 0.8, -s * 0.9, s * 1.6, s * 1.8, s * 0.24), hexOf(qMix(col, IW.BRASS, 0.5)), E); IW.grille(c, IW.box(-s * 0.62, -s * 0.66, s * 1.24, s * 1.4, s * 0.14), 6, IW.STEEL, { up: 1 }); }
    else if (k === 10) { const P = IW.poly([[-s * 0.6, -s * 0.7], [s * 0.6, -s * 0.7], [s * 0.46, s * 0.7], [-s * 0.46, s * 0.7]]); IW.skin(c, P, col, Object.assign({ vol: 'x' }, E)); const O = IW.round(0, -s * 0.7, s * 0.6, s * 0.17); Quill.fill(c, O, IW.T('#241f24')); Quill.ink(c, O, IW.lw(s), IW.ink(col), { wob: 0 }); c.strokeStyle = IW.ink(col); c.lineWidth = clamp(s * 0.07, 0.7, 1.6); c.beginPath(); c.arc(0, -s * 0.66, s * 0.62, 3.3, 6.1); c.stroke(); }
    else { const h = s * 0.24; IW.skin(c, IW.box(-s * 1.7, -h * 1.5, s * 3.4, h * 3, 1), IW.dim(col, 0.25), { vol: 0, wear: 0 }); for (const d of [-1, 1]) IW.skin(c, IW.box(-s * 1.7, d > 0 ? h * 0.8 : -h * 1.8, s * 3.4, h, 0.8), col, { vol: 'y', shade: 0, wear: 0.4 }); }
  },
  // a wreck of a motor car from about 1925, seen from its right side, in the box 0, 0, w, h: its roof is where one can stand.
  // kind 0 saloon, 1 delivery van, 2 little round one, 3 lorry with its load
  car(c, w, h, col, kind = 0, seed = 1) {
    const r = h * 0.225, wy = h - r, X = u => u * w, Y = u => u * h, fr = X(0.81), re = X(0.2), dk = IW.dim(col, 0.5), ink = IW.ink(col), R = Brush.rng(seed * 13 + kind), gone = seed % 3 === 0, L = [];
    IW.skin(c, IW.box(X(0.07), Y(0.68), X(0.86), h * 0.13, 1), IW.GUN, { vol: 'y', wear: 0 });
    if (gone) { IW.skin(c, IW.box(fr - 13, h - r * 1.1, 26, r * 0.55, 1), IW.WOOD, { vol: 'y', wear: 0, seed: 3 }); IW.skin(c, IW.box(fr - 11, h - r * 0.56, 23, r * 0.56, 1), '#6a4630', { vol: 'y', wear: 0, seed: 5 }); IW.ring(c, fr, wy - r * 0.25, r * 0.16, r * 0.42, IW.GUN); } // (it stands on blocks: somebody took that wheel)
    else IW.tyre(c, fr, wy, r, '#a08a62'); IW.tyre(c, re, wy, r, '#a08a62');
    const nose = g => { g.lineTo(X(0.9), Y(0.44)); g.quadraticCurveTo(X(0.93), Y(0.45), X(0.93), Y(0.5)); g.lineTo(X(0.93), Y(0.72)); }, P = Quill.path(g => {
      if (kind === 1) { g.moveTo(X(0.02), Y(0.72)); g.lineTo(X(0.018), Y(0.05)); g.quadraticCurveTo(X(0.02), 1, X(0.05), 1); g.lineTo(X(0.74), 1); g.quadraticCurveTo(X(0.78), 1.4, X(0.785), Y(0.12)); g.lineTo(X(0.79), Y(0.42)); nose(g); }
      else if (kind === 2) { g.moveTo(X(0.03), Y(0.72)); g.quadraticCurveTo(X(0.02), Y(0.4), X(0.09), Y(0.26)); g.quadraticCurveTo(X(0.15), 1, X(0.32), 1); g.lineTo(X(0.58), 1); g.quadraticCurveTo(X(0.7), 2, X(0.72), Y(0.4)); g.quadraticCurveTo(X(0.86), Y(0.4), X(0.92), Y(0.52)); g.lineTo(X(0.93), Y(0.72)); }
      else if (kind === 3) { g.moveTo(X(0.5), Y(0.72)); g.lineTo(X(0.49), 3); g.quadraticCurveTo(X(0.49), 1, X(0.52), 1); g.lineTo(X(0.745), 1); g.quadraticCurveTo(X(0.77), 2, X(0.77), Y(0.12)); g.lineTo(X(0.775), Y(0.42)); nose(g); }
      else { g.moveTo(X(0.05), Y(0.72)); g.quadraticCurveTo(X(0.02), Y(0.6), X(0.03), Y(0.42)); g.lineTo(X(0.05), Y(0.08)); g.quadraticCurveTo(X(0.055), 1, X(0.1), 1); g.lineTo(X(0.72), 1); g.quadraticCurveTo(X(0.755), 1, X(0.755), Y(0.1)); g.lineTo(X(0.75), Y(0.42)); nose(g); } g.closePath(); });
    if (kind === 3) { // its load, under a tarpaulin that is roped down, on a bed of planks
      const G = Quill.path(g => { g.moveTo(X(0.02), Y(0.5)); g.quadraticCurveTo(X(0.012), Y(0.12), X(0.06), 2); g.quadraticCurveTo(X(0.2), 0.5, X(0.3), 1.4); g.quadraticCurveTo(X(0.42), 0.4, X(0.465), 2); g.lineTo(X(0.47), Y(0.5)); g.closePath(); }); Quill.form(c, G, IW.T('#8d7a58'), { ink: IW.ink('#8d7a58'), seed: 4 }); Quill.lines(c, [[X(0.13), 1, X(0.11), Y(0.5)], [X(0.31), 1, X(0.33), Y(0.5)], [X(0.02), Y(0.24), X(0.2), Y(0.3), X(0.47), Y(0.22)]], 1.5, IW.T('#4a3a2a'), { a: 0, b: 0, wob: 0.4 });
      for (const y of [0.48, 0.6]) IW.skin(c, IW.box(X(0.008), Y(y), X(0.48), h * 0.115, 1), IW.WOOD, { vol: 'y', wear: 0, seed: 7 }); Quill.lines(c, [0.05, 0.25, 0.45].map(u => [X(u), Y(0.46), X(u), Y(0.73)]), 3.2, ink, { a: 0, b: 0, wob: 0 }); }
    IW.skin(c, P, col, { seed: seed + 2, wear: 0.8, grime: 0.8, ang: 0, mark: (b, k, g) => { Quill.lines(g, [[0, Y(0.44), X(0.95), Y(0.44)]], 1.3, rgbaOf(k, 0.8), { wob: 0.2 }); Quill.lines(g, [[0, Y(0.465), X(0.95), Y(0.465)]], 1, 'rgba(255,240,208,0.4)', { wob: 0.2 }); IW.streaks(g, [2, h * 0.4, w * 0.9, h * 0.4], seed, 9, 0.55); const E = QForm.n2(seed, 2); g.fillStyle = 'rgba(24,18,30,0.24)'; g.beginPath(); g.ellipse(X(0.3 + E * 0.2), Y(0.6), w * 0.09, h * 0.08, 0.3, 0, 6.3); g.fill(); if (kind === 1) IW.word(g, ['PIES', 'BOLTS', 'MILK'][seed % 3], X(0.3), Y(0.29), h * 0.3, IW.CREAM, { worn: IW.T(col) }); } });
    // bonnet with its louvres, the cab's edge
    for (let i = 0; i < 6; i++) L.push([X(0.8) + i * w * 0.017, Y(0.51), X(0.8) + i * w * 0.017, Y(0.63)]); Quill.lines(c, L, 1.2, rgbaOf(ink, 0.85), { a: 0.1, b: 0.1, wob: 0.1 }); Quill.lines(c, [[X(kind === 2 ? 0.73 : 0.765), Y(0.44), X(kind === 2 ? 0.73 : 0.765), Y(0.72)]], 1.3, ink, { wob: 0.1 });
    // windows: old glass, one of them broken
    const win = kind === 1 ? [[0.63, 0.755]] : kind === 2 ? [[0.17, 0.4], [0.44, 0.67]] : kind === 3 ? [[0.55, 0.73]] : [[0.1, 0.37], [0.42, 0.68]]; win.forEach(([a, b], i) => { const lean = kind === 2 ? (i ? -0.06 : 0.07) : 0, Q = IW.poly([[X(a + (i || lean < 0 ? 0 : lean)), Y(0.12)], [X(b + (i ? lean : 0)), Y(0.12)], [X(b), Y(0.38)], [X(a), Y(0.38)]]); Quill.fill(c, Q, IW.T('#2a2c36')); c.save(); Q.on(c); c.clip(); c.fillStyle = 'rgba(190,206,200,0.3)'; c.beginPath(); c.moveTo(X(a + 0.05), Y(0.4)); c.lineTo(X(a + 0.13), Y(0.1)); c.lineTo(X(a + 0.19), Y(0.1)); c.lineTo(X(a + 0.11), Y(0.4)); c.fill(); c.restore(); if ((i + seed) % 2) { const cx = X((a + b) / 2), cy = Y(0.24), Z = []; for (let k = 0; k < 7; k++) { const q = k * 0.9 + 0.2; Z.push([cx, cy, cx + Math.cos(q) * 4, cy + Math.sin(q) * 3, cx + Math.cos(q + 0.2) * R(7, 13), cy + Math.sin(q + 0.2) * R(5, 8)]); } c.save(); Q.on(c); c.clip(); Quill.lines(c, Z, 0.8, 'rgba(226,232,220,0.8)', { wob: 0.1, a: 0, b: 0.6 }); c.restore(); } Quill.ink(c, Q, 1.6, ink, { seed: i + 3, wob: 0.15 }); });
    if (kind === 0) Quill.lines(c, [[X(0.395), Y(0.06), X(0.395), Y(0.7)], [X(0.7), Y(0.06), X(0.7), Y(0.7)]], 1.1, rgbaOf(ink, 0.9), { wob: 0.2 }); if (kind !== 1) Quill.lines(c, [[X(kind === 3 ? 0.7 : 0.43), Y(0.52), X(kind === 3 ? 0.735 : 0.475), Y(0.52)]], 2, IW.T(IW.BRASS), { a: 0, b: 0, wob: 0 });
    // mudguards and the running board between them, the radiator, a lamp on its stalk, the bumper
    const G = (x, b) => Quill.path(g => { const q = r * 1.38; g.moveTo(x - q, wy + r * 0.24); g.bezierCurveTo(x - q, wy - q * 0.86, x - q * 0.5, wy - q, x + q * 0.05, wy - q); g.bezierCurveTo(x + q * 0.66, wy - q, x + q * 0.92, wy - q * 0.5, x + q * 1.02, wy + (b ? r * 0.1 : r * 0.42)); g.lineTo(x + q * 0.84, wy + (b ? r * 0.12 : r * 0.42)); g.bezierCurveTo(x + q * 0.7, wy - q * 0.5, x + q * 0.46, wy - q * 0.74, x + q * 0.03, wy - q * 0.76); g.bezierCurveTo(x - q * 0.5, wy - q * 0.76, x - q * 0.76, wy - q * 0.5, x - q * 0.8, wy + r * 0.24); g.closePath(); });
    IW.skin(c, IW.box(re + r * 1.2, wy + r * 0.2, fr - re - r * 2.4, h * 0.06, 1), IW.GUN, { vol: 'y', wear: 0.4 }); IW.skin(c, G(re, 0), dk, { vol: 'flat', wear: 0.5, seed: 5 }); IW.skin(c, G(fr, 1), dk, { vol: 'flat', wear: 0.5, seed: 6 });
    IW.skin(c, IW.box(X(0.915), Y(0.42), w * 0.034, h * 0.32, 1.5), IW.BRASS, { vol: 'x' }); Quill.line(c, [X(0.9), Y(0.68), X(0.945), Y(0.58)], 2, ink, { a: 0, b: 0 }); IW.lens(c, X(0.957), Y(0.52), h * 0.075, { on: seed % 2, rim: IW.BRASS }); IW.skin(c, IW.box(X(0.962), wy - r * 0.16, w * 0.032, r * 0.42, 1), IW.STEEL, { shade: 0 }); IW.skin(c, IW.box(X(0.002), wy - r * 0.16, w * 0.03, r * 0.42, 1), IW.STEEL, { shade: 0 });
  },
  // a car pressed into a block: folded sheets, held by two bands
  bale(c, w, h, col, seed = 1) {
    const R = Brush.rng(seed), n = 6; Quill.fill(c, IW.box(1, 1, w - 2, h - 2, 3), IW.dim(col, 0.6)); for (let i = 0; i < n; i++) { const y = 1.5 + i * (h - 3) / n, hh = (h - 3) / n + 1.4, q = i % 3 === 1 ? '#7f8582' : i % 3 === 2 ? IW.dim(col, 0.24) : col, T0 = [], B0 = []; for (let x = 1.5; x <= w - 1.4; x += (w - 3) / 7) { T0.push([x, y + (i ? R(-2, 2) : 0)]); B0.push([x, y + hh + (i < n - 1 ? R(-2, 2) : 0)]); } IW.skin(c, IW.poly([...T0, ...B0.reverse()]), hexOf(q), { vol: 'y', seed: seed + i, wear: 0.8, grime: 0.7 }); }
    IW.streaks(c, [4, 4, w - 8, h - 14], seed, 7, 0.6); IW.lens(c, w * 0.8, h * 0.42, 5, { rim: IW.STEEL }); IW.ring(c, w * 0.22, h * 0.68, 4.4, 7.6, '#8f8a7c'); IW.skin(c, IW.box(w * 0.42, h * 0.22, w * 0.22, h * 0.13, 1), IW.CREAM, { shade: 0, wear: 0 }); for (const u of [0.31, 0.7]) { IW.skin(c, IW.box(w * u, -0.6, 4.4, h + 0.8, 0.6), IW.STEEL, { vol: 'x', shade: 0, wear: 0 }); IW.skin(c, IW.box(w * u - 1.6, h * 0.44, 7.6, 6, 1), IW.GUN, { shade: 0, wear: 0 }); }
  },
  // an iron goods box: ribbed walls in a frame, a painted name that has seen better days
  container(c, w, h, col, seed = 1, o = {}) {
    const ink = IW.ink(col), L = [], Li = [], names = ['No. 27', 'BOLT & CO', 'NORTH LINE', 'COGS', 'STAR IRON', 'R. W.'], big = w > 100 && h > 40;
    IW.skin(c, IW.box(0, 0, w, h, 2), col, { seed: seed + 3, wear: 0, grime: 0.9, ang: 1.57, mark: (b, k, g) => { for (let x = 13; x < w - 12; x += 10.5) { g.fillStyle = 'rgba(26,18,34,0.3)'; g.fillRect(x, 6, 3.4, h - 12); g.fillStyle = 'rgba(255,240,208,0.2)'; g.fillRect(x + 3.4, 6, 1.8, h - 12); L.push([x, 7, x + 0.4, h - 7]); Li.push([x + 3.6, 7, x + 3.8, h - 7]); } Quill.lines(g, L, 1.1, rgbaOf(k, 0.75), { wob: 0.25, seed }); Quill.lines(g, Li, 0.7, rgbaOf(k, 0.4), { wob: 0.25, seed: seed + 1 }); if (big && !o.bare) { const nm = names[seed % 6], s = Math.min(h * 0.42, w * 1.24 / nm.length); IW.word(g, nm, w / 2, h * 0.5, s, IW.CREAM, { worn: IW.T(col) }); } IW.streaks(g, [6, 6, w - 12, h - 18], seed + 3, Math.round(w * h / 1100), 0.6); if (o.dent) { g.fillStyle = 'rgba(24,18,30,0.34)'; g.beginPath(); g.ellipse(w * 0.3, h * 0.6, 26, 14, 0.3, 0, 6.3); g.fill(); Quill.lines(g, [[w * 0.3 - 22, h * 0.6 + 8, w * 0.3 - 4, h * 0.6 - 6, w * 0.3 + 20, h * 0.6 - 3], [w * 0.3 - 4, h * 0.6 - 6, w * 0.3 + 2, h * 0.6 + 12]], 1.2, rgbaOf(k, 0.8), { wob: 0.4 }); } } });
    for (const y of [0, h - 6.6]) IW.skin(c, IW.box(0, y, w, 6.6, 1), IW.dim(col, 0.2), { vol: 'y', wear: 0.7, seed: 4 + y }); for (const x of [0, w - 7.6]) IW.skin(c, IW.box(x, 0, 7.6, h, 1), IW.dim(col, 0.2), { vol: 'x', wear: 0.5, seed: 6 }); for (const [x, y] of [[-0.5, -0.5], [w - 9, -0.5], [-0.5, h - 9], [w - 9, h - 9]]) { IW.skin(c, IW.box(x, y, 9.6, 9.6, 1), '#8a8a80', { shade: 0, wear: 0 }); c.fillStyle = ink; c.beginPath(); c.arc(x + 4.8, y + 4.8, 2, 0, 6.3); c.fill(); }
  },
  // a red drum of petrol
  gas(c, w, h) {
    IW.skin(c, IW.box(1, 2, w - 2, h - 2, 5), '#a8372c', { vol: 'x', seed: 4, mark: (b, k, g) => IW.streaks(g, [3, 4, w - 6, h * 0.6], 6, 5, 0.5) }); for (const u of [0.04, 0.27, 0.7, 0.93]) IW.skin(c, IW.box(0, h * u, w, h * 0.06, 1.6), '#8f2f28', { vol: 'x', shade: 0, wear: 0.4 }); IW.skin(c, IW.box(w * 0.62, -2, 8, 5, 1), IW.BRASS, { shade: 0, wear: 0 });
    const P = IW.poly([[w / 2, h * 0.3], [w / 2 + h * 0.19, h * 0.49], [w / 2, h * 0.68], [w / 2 - h * 0.19, h * 0.49]]), F = Quill.path(g => { const x = w / 2, y = h * 0.6, s = h * 0.2; g.moveTo(x, y); g.bezierCurveTo(x - s * 0.7, y, x - s * 0.55, y - s * 0.7, x - s * 0.12, y - s); g.quadraticCurveTo(x + s * 0.02, y - s * 0.72, x + s * 0.24, y - s * 0.84); g.bezierCurveTo(x + s * 0.7, y - s * 0.4, x + s * 0.5, y, x, y); g.closePath(); }); Quill.fill(c, P, IW.T(IW.CREAM)); Quill.ink(c, P, 1.3, IW.ink('#8a3028'), { wob: 0.1 }); Quill.fill(c, F, IW.T('#c8452c')); Quill.ink(c, F, 0.9, IW.ink('#8a3028'), { wob: 0 });
  },
  // the wrecking ball: forged in two halves, with an eye on top; in the box 0, 0, 2r, 2r + 6
  ball(c, r) {
    const x = r, y = r + 4, q = r - 4; IW.skin(c, IW.box(r - 12, -1, 24, 15, 4), IW.GUN, { vol: 'x', seed: 2 }); c.fillStyle = IW.T('#1c181c'); c.beginPath(); c.ellipse(r, 6, 6.4, 3.8, 0, 0, 6.3); c.fill();
    IW.skin(c, IW.round(x, y, q), '#565d62', { vol: 'ball', seed: 4, wear: 0, mark: (b, k, g) => { const R = Brush.rng(4), N = []; for (let i = 0; i < 16; i++) { const a = R(0, 6.3), e = R(0.15, 0.8) * r, X = x + Math.cos(a) * e, Y = y + Math.sin(a) * e; g.fillStyle = 'rgba(22,16,26,0.34)'; g.beginPath(); g.ellipse(X, Y, R(2, 5), R(1.4, 3), a, 0, 6.3); g.fill(); N.push([X - 3, Y + 1.6, X, Y + 3, X + 3, Y + 1.8]); } Quill.lines(g, N, 0.9, 'rgba(255,240,208,0.4)', { smooth: true, wob: 0 }); IW.streaks(g, [r * 0.5, r * 0.6, r, r], 5, 7, 0.4); } });
    const S = [], Z = []; for (let i = 0; i <= 14; i++) { const u = i / 14 * 2 - 1; S.push(x + u * q, y + Math.sqrt(1 - u * u) * q * 0.2); Z.push(x + u * q, y + Math.sqrt(1 - u * u) * q * 0.2 + 4.4); } Quill.lines(c, [S, Z], 1.6, IW.ink('#565d62'), { a: 0, b: 0, wob: 0.1 }); for (let i = 1; i < 8; i++) { const u = i / 8 * 2 - 1; IW.rivet(c, x + u * q * 0.98, y + Math.sqrt(1 - u * u) * q * 0.2 + 9.4, 2.4, '#7a8284'); }
  },
  // the big battery: a glass jar of copper plates in acid, between two iron caps (its glow is drawn by the level)
  battery(c, w, h) {
    const G = IW.box(6, 12, w - 12, h - 24, 2); Quill.fill(c, G, IW.T('#2f3f3c')); c.save(); G.on(c); c.clip(); for (let i = 0; i < 5; i++) IW.skin(c, IW.box(11 + i * (w - 26) / 4.6, 16, 5.6, h - 34, 1), i & 1 ? IW.COPPER : '#8f9690', { vol: 'x', shade: 0, wear: 0 }); c.restore(); IW.glass(c, G, { col: '#9fb890', a: 0.26 }); for (const x of [5, w - 10]) IW.skin(c, IW.box(x, 11, 5.4, h - 22, 1), IW.BRASS, { vol: 'x', shade: 0 });
    for (const y of [0, h - 15]) IW.plate(c, 0, y, w, 15, IW.SLATE, { vol: 'y', seed: 3 + y, rv: 14, r: 3 }); IW.stripes(c, 4, h - 6.6, w - 8, 5, 6); for (const [x, q] of [[w * 0.3, IW.BRASS], [w * 0.7, IW.COPPER]]) { IW.skin(c, IW.box(x - 6, -5, 12, 6, 1.4), q, { vol: 'x', shade: 0, wear: 0 }); }
  },
  // a heap of scrap on the ground at y, from x to x + w. pal: { d: its depth, m: what most of it is made of, pop: [painted bits] }
  heap(c, x, y, w, h, seed, pal) {
    const R = Brush.rng(seed), f = u => Math.pow(Math.sin(clamp(u, 0, 1) * 3.1416), 0.7) * h * (0.86 + 0.14 * Math.sin(u * 17 + seed)), P = Quill.path(g => { g.moveTo(x + 3, y); for (let i = 1; i < 26; i++) g.lineTo(x + w * i / 26, y - f(i / 26) * 0.94 + R(-3, 3)); g.lineTo(x + w - 3, y); g.closePath(); }), D = IW.T(pal.d), far = Quill.air > 0.24;
    Quill.fill(c, P, D); c.save(); P.on(c); c.clip(); Quill.dabs(c, [x, y - h, w, h], [qMix(D, IW.T(pal.m), 0.4), qMix(D, '#120e14', 0.4), qMix(D, IW.T('#8a4a30'), 0.3)], Math.min(90, Math.round(w * h / 420)), { size: [14, 50], turn: 1.4, a: 0.4, seed }); c.restore();
    const d = (far ? 17 : 13.5) + h / 90, L = []; for (let X = x + d; X < x + w - d * 0.6; X += d) for (let Y = y - d * 0.4; Y > y - f((X - x) / w); Y -= d) L.push([X + R(-0.45, 0.45) * d, Y + R(-0.45, 0.45) * d, clamp((y - Y) / (f((X - x) / w) || 1), 0, 1), R(0, 1), R.int(1, 1e6)]); L.sort((a, b) => a[1] - b[1]);
    for (const [X, Y, v, q, sd] of L) { const S = Brush.rng(sd), s = Math.min(S(5.5, 14) * (0.75 + h / 420), (y - Y) * 0.8 + 5), k = [0, 0, 1, 2, 2, 3, 4, 5, 6, 7, 8, 0, 10, 11, 11, 4, 2, 6, 11, 9][S.int(0, 19)], col = hexOf(qMix(hexOf(qMix(S() < 0.36 ? S.pick(pal.pop) : pal.m, S.pick(['#8a5136', '#5a5450', '#9a8a68']), S(0.05, 0.5))), pal.d, S(0, 0.22) + (1 - v) * 0.3)); c.save(); c.translate(X, Y); c.rotate(S(-0.9, 0.9)); this.bit(c, k, s, col, S); c.restore(); void q; }
  },
  lattice(c, x, y, w, h, col) { if (h > w) IW.girder(c, x + w / 2, y, x + w / 2, y + h, w, col, 2); else IW.girder(c, x, y + h / 2, x + w, y + h / 2, h, col, 2); },
  // a tower crane far away, standing at (x, y): mast, jib, counterweight, cab, stays and its hook
  tower(c, x, y, h, col, dir = 1) {
    const D = dir, ink = IW.ink(col), t = h * 0.05, b = y - h, lw = IW.lw(h * 0.1); for (const s of [-1, 1]) Quill.line(c, [x + s * h * 0.09, y, x + s * h * 0.026, y - h * 0.16], lw * 1.6, ink, { a: 0, b: 0 }); IW.girder(c, x, y, x, b, h * 0.052, col, 3); IW.girder(c, x - D * h * 0.24, b + t / 2, x + D * h * 0.72, b + t / 2, t, col, 4); IW.girder(c, x, b, x, b - h * 0.12, h * 0.034, col, 5);
    Quill.lines(c, [[x, b - h * 0.12, x + D * h * 0.5, b], [x, b - h * 0.12, x + D * h * 0.26, b], [x, b - h * 0.12, x - D * h * 0.21, b], [x + D * h * 0.52, b + t, x + D * h * 0.52, b + h * 0.36], [x + D * h * 0.54, b + t, x + D * h * 0.535, b + h * 0.36]], lw * 0.8, ink, { a: 0, b: 0, wob: 0.2 }); IW.skin(c, IW.box(x - D * h * 0.23 - h * 0.05, b + t * 0.8, h * 0.1, h * 0.085, 1), IW.dim(col, 0.2), { seed: 3 }); IW.skin(c, IW.box(x + D * h * 0.03 - (D < 0 ? h * 0.09 : 0), b + t * 0.8, h * 0.09, h * 0.075, 2), IW.lit(col, 0.12), { seed: 5 }); c.fillStyle = IW.T('#f0d08a'); c.fillRect(x + D * h * 0.055 - (D < 0 ? h * 0.045 : 0), b + t * 1.1, h * 0.045, h * 0.03);
    IW.skin(c, IW.box(x + D * h * 0.5 - h * 0.006, b + h * 0.34, h * 0.05, h * 0.03, 1), col, { shade: 0 }); c.strokeStyle = ink; c.lineWidth = lw; c.beginPath(); c.arc(x + D * h * 0.52 + h * 0.012, b + h * 0.388, h * 0.016, -1.4, 2.6); c.stroke();
  },
  // a works on the skyline: brick halls with saw-tooth roofs, tall chimneys, rows of windows with some light in them
  works(c, x, y, s, col, lit, R) {
    const n = 3 + R.int(0, 2), w = s * 0.5, ink = IW.ink(col), chim = 2 + R.int(0, 1), t = IW.T(col); for (let i = 0; i < chim; i++) { const X = x + (i + R(0.2, 0.8)) / chim * n * w, H2 = s * R(1.35, 2), P = IW.poly([[X - s * 0.085, y], [X - s * 0.052, y - H2], [X + s * 0.052, y - H2], [X + s * 0.085, y]]); IW.skin(c, P, '#8a5444', { vol: 'x', ang: 1.57, seed: i + 2 }); IW.skin(c, IW.box(X - s * 0.07, y - H2 - s * 0.05, s * 0.14, s * 0.07, 1), '#6e4438', { vol: 'x', shade: 0 }); const L = []; for (let k = 1; k < H2 / 9; k++) L.push([X - s * 0.07, y - k * 9, X + s * 0.07, y - k * 9]); Quill.lines(c, L, 0.6, rgbaOf(ink, 0.35), { wob: 0.2 }); }
    for (let i = 0; i < n; i++) { const X = x + i * w, P = IW.poly([[X, y], [X, y - s * 0.62], [X + w * 0.24, y - s * 0.9], [X + w, y - s * 0.62], [X + w, y]]); IW.skin(c, P, hexOf(qMix(col, '#8a5a48', 0.3 + (i & 1) * 0.12)), { seed: i + 3, wear: 0, ang: 0 }); const Q = IW.poly([[X + w * 0.04, y - s * 0.64], [X + w * 0.24, y - s * 0.86], [X + w * 0.24, y - s * 0.64]]); Quill.fill(c, Q, IW.T(lit)); Quill.ink(c, Q, IW.lw(20), ink, { wob: 0.1 }); for (let j = 0; j < 2; j++) for (let k = 0; k < 3; k++) { const q = IW.box(X + w * (0.12 + k * 0.29), y - s * (0.5 - j * 0.24), w * 0.17, s * 0.13); Quill.fill(c, q, R() < 0.4 ? IW.T(lit) : IW.dim('#3c4450', 0.2)); Quill.ink(c, q, IW.lw(12), ink, { wob: 0.1 }); } } void t;
  },
  // (the old look lit things from behind with this. The pen has its own light)
  rim() {},
  // an old oil drum with a fire in it: warm light down to the ground
  drum(x, y, t, a = 1) {
    if (a > 0.05) IW.flame(x, y - 42, 27, 46, t, a, x); blitSprite(IW.sp('firedrum', 46, 60, 23, 54, c => { IW.skin(c, IW.box(-17, -44, 34, 45, 3), '#7a4a34', { vol: 'x', seed: 4, mark: (b, k, g) => IW.streaks(g, [-14, -40, 28, 30], 7, 9, 0.7) }); for (const Y of [-45, -31, -16, -2]) IW.skin(c, IW.box(-18, Y, 36, 3.4, 1), '#5f3a2c', { vol: 'x', shade: 0, wear: 0.3 }); for (const [X, Y, r] of [[-9, -24, 2.6], [2, -22, 2.8], [10, -25, 2.2], [-4, -9, 2.4], [7, -8, 2.6]]) { c.fillStyle = '#e8963c'; c.beginPath(); c.arc(X, Y, r, 0, 6.3); c.fill(); c.strokeStyle = IW.ink('#7a4a34'); c.lineWidth = 1; c.stroke(); } }, 1.3), x, y);
    if (a > 0.05) { Lumen.lamp(x, y - 64, 250, '#f2a85c', (0.8 + 0.07 * Math.sin(t * 11 + x)) * a); if (Math.random() < 0.05 && !Quill.scouting) FX.glint(x + Math.random() * 26 - 13, y - 80 - Math.random() * 40, '#ffc27a', 3); }
  },
  // the long rail the crane runs on, hung under a lattice beam: a piece of width w
  rail(c, w) { IW.girder(c, -8, -10, w + 8, -10, 54, '#5a6468', 5); IW.skin(c, IW.box(-6, 19, w + 12, 15, 0), '#6c7577', { vol: 'y', seed: 3, wear: 0.7 }); IW.stripes(c, -6, 24, w + 12, 6, 9, { ink: 0 }); Quill.lines(c, [[-6, 23.6, w + 6, 23.6], [-6, 30.2, w + 6, 30.2]], 1, IW.ink('#4a4a4a'), { a: 0, b: 0 }); for (let x = 30; x < w; x += 60) { IW.skin(c, IW.box(x - 5, 14, 10, 8, 1), IW.GUN, { shade: 0, wear: 0 }); IW.rivet(c, x, 18, 1.9, IW.STEEL); } },
  post(c, h) { IW.girder(c, 0, 0, 0, h - 14, 40, '#5a6468', 7); IW.plate(c, -34, h - 20, 68, 22, '#5d676a', { vol: 'y', rv: 14, seed: 6 }); IW.stripes(c, -31, h - 8, 62, 8, 9); IW.plate(c, -28, -6, 56, 16, '#5d676a', { vol: 'y', rv: 12, seed: 8 }); },
  mast(c, h) { IW.skin(c, IW.poly([[-7, 0], [-3.6, -h], [3.6, -h], [7, 0]]), '#4d565a', { vol: 'x', ang: 1.57, seed: 4 }); IW.skin(c, IW.box(-13, -8, 26, 10, 2), '#4d565a', { vol: 'y', seed: 5 }); for (let y = -h * 0.25; y > -h + 10; y -= h * 0.2) IW.skin(c, IW.box(-7, y, 14, 4, 1), '#5d676a', { shade: 0, wear: 0 }); Quill.lines(c, [[-26, -h - 4, 0, -h + 26], [26, -h - 4, 0, -h + 26]], 3, IW.ink('#4d565a'), { a: 0, b: 0 }); IW.skin(c, IW.box(-35, -h - 8, 70, 9, 2), '#4d565a', { vol: 'y', seed: 6 }); for (const x of [-22, 0, 22]) IW.lens(c, x, -h - 17, 11, { on: 1, rim: '#7f7a68' }); },
};
/* A painter called from code that isn't written with the pen gets its colours toned; then all of them paint on the plain canvas. */
IW.own = (kit, names) => { for (const k of names) { const f = kit[k]; kit[k] = function (c, ...a) { const u = Quill.pure; if (!u) a = a.map(v => (typeof v === 'string' && v[0] === '#' ? Quill.tone(v) : v)); Quill.pure = true; try { return f.call(kit, Quill.raw(c), ...a); } finally { Quill.pure = u; } }; } return kit; };
IW.own(P27, ['sheet', 'rust', 'rivets', 'stripes', 'tyre', 'vented', 'bit', 'car', 'bale', 'container', 'gas', 'ball', 'battery', 'heap', 'lattice', 'tower', 'works', 'rail', 'post', 'mast']);

/* ---------- the scrapyard: the same place in a storm at night, and in the morning after ---------- */
const w27Yard = (P, o) => ({
  sky: DrawnKit.pure((c, w, h, R) => {
    QB.sky(c, w, h, P.sky, o.sun ? { sun: [610, 372, 30, '#f7d79a'], seed: 4 } : { moon: [700, 92, 25, '#e9e2c8'], seed: 6 });
    // banks of cloud, piled up in the storm, torn open in the morning
    const L = o.sun ? [[130, 150, 300], [470, 96, 250], [860, 170, 280], [300, 268, 200], [900, 300, 190]] : [[80, 96, 360], [420, 60, 400], [930, 84, 380], [250, 178, 420], [640, 206, 380], [900, 250, 400], [40, 270, 380], [480, 306, 360]]; L.forEach(([x, y, s], i) => QB.cloud(c, x + R(-20, 20), y, s, P.clouds[i % P.clouds.length], i * 5 + 3, { foot: !!o.sun, tall: o.sun ? 1 : 0.8 }));
  }),
  layers: [
    { par: 0.05, w: 1.5, blur: 0, paint: CQ.at(0.5, P.haze, P.far, (c, w, h, R, p) => {
      for (let i = 0; i < 6; i++) p((i + 0.5) / 6 * w, 240, X => P27.works(c, X - 110, 446, 74 + (i * 31) % 47, ['#7a5a50', '#6a6664', '#80604e'][i % 3], P.lit, Brush.rng(i * 9 + 4)));
      IW.form(c, IW.box(-5, 442, w + 10, h), '#6a625c', { shade: 0, seed: 4 }); DrawnKit.mist(c, w, 330, 470, P.haze, 0.62);
    }) },
    { par: 0.14, w: 1.7, blur: 0, paint: CQ.at(0.3, P.haze, P.mid, (c, w, h, R, p) => {
      for (const [u, s, d] of [[0.14, 330, 1], [0.62, 380, -1]]) p(u * w, 330, X => P27.tower(c, X, 474, s, d > 0 ? '#8a5444' : '#6d7472', d));
      for (let i = 0; i < 5; i++) p((i + 0.3) / 5 * w, 220, X => P27.heap(c, X - 200, 486, 400, 110 + (i * 37) % 70, 11 + i * 7, { d: '#3a3432', m: '#77726a', pop: P.pop })); IW.form(c, IW.box(-5, 480, w + 10, h), '#4a4440', { shade: 0, seed: 7 }); DrawnKit.mist(c, w, 400, 540, P.haze, 0.42);
    }) },
    { par: 0.3, w: 1.9, blur: 0, paint: CQ.at(0.12, P.haze, P.near, (c, w, h, R, p) => {
      for (let i = 0; i < 4; i++) p((i + 0.5) / 4 * w, 260, X => P27.heap(c, X - 210, 520, 420, 96 + (i * 53) % 60, 41 + i * 5, { d: '#332d2c', m: '#7c766c', pop: P.pop }));
      for (const [u, n, k] of [[0.02, 3, 1], [0.3, 2, 2], [0.53, 4, 4], [0.8, 3, 5]]) p(u * w, 110, X => { for (let j = 0; j < n; j++) { c.save(); c.translate(X - 74 + (j * 17 + k * 9) % 22, 512 - (j + 1) * 46); P27.container(c, 138, 45, ['#8f4436', '#4a7472', '#b0813c', '#54657e', '#6c7a4a'][(j + k) % 5], k * 7 + j); c.restore(); } });
      for (const u of [0.18, 0.44, 0.7, 0.93]) p(u * w, 50, X => { c.save(); c.translate(X, 512); P27.mast(c, 210); c.restore(); });
      // the fence round the yard: wire netting between posts, two strands of barbed wire over it
      IW.form(c, IW.box(-5, 509, w + 10, h), '#3c3634', { shade: 0, seed: 9 }); const N = [], ink = IW.ink('#5a5a56'), n = Math.round(w / 9), d = w / n; for (let i = -4; i < n + 1; i++) N.push([i * d, 514, i * d + 26, 484], [i * d + 26, 514, i * d, 484]); Quill.lines(c, N, 0.8, rgbaOf(ink, 0.7), { a: 0, b: 0, wob: 0.15 }); Quill.lines(c, [[-4, 484, w + 4, 484], [-4, 477, w + 4, 477], [-4, 470, w + 4, 470]], 1.3, ink, { a: 0, b: 0, wob: 0.6 }); const m = Math.round(w / 96); for (let i = 0; i < m; i++) p((i + 0.5) * w / m, 8, X => { IW.skin(c, IW.box(X - 2.6, 466, 5.2, 48, 1), '#6a655c', { vol: 'x', shade: 0, wear: 0, seed: i }); });
    }) },
  ],
  live(t, k, at) {
    const fl = o.sun ? 0 : P27.flash, c = Quill.raw(ctx);
    if (k === 0) { for (let i = 0; i < 5; i++) { const q = at(120 + i * 260, 330 - (i * 37) % 60); if (q.on) { const g = ctx.globalAlpha; ctx.globalAlpha = g * (o.sun ? 0.55 : 0.4); CQ.steam(q.x, q.y, t * 0.6 + i, 1.1, 'smoke'); ctx.globalAlpha = g; } }
      if (!o.sun) { const n = Math.floor(t / 2.7), u = t / 2.7 - n, h = hash(n, 31); if (u < 0.11 && !reduceMotion) { const x0 = 80 + h % 800; P27.zap(ctx, x0, 60, x0 + (h >>> 9) % 160 - 80, 400, h, 1.6, 1 - u * 8); c.fillStyle = `rgba(214,222,214,${0.14 * (1 - u * 8)})`; c.fillRect(0, 0, W, H); } // lightning far inside the clouds: a patch of them glows from within, flickers and dies
        for (let i = 0; i < 3; i++) { const T0 = t / (1.7 + i * 0.9) + i * 0.4, N = Math.floor(T0), v = (T0 - N) * (1.7 + i * 0.9), q = hash(N, 7 + i); if (v > 0.7) continue; const b = (reduceMotion ? 0.3 : 0.5) * Math.exp(-v * 5) * (reduceMotion ? 1 : 0.7 + 0.3 * Math.cos(v * 46)), x = 60 + q % 860, y = 60 + (q >>> 9) % 190, r = 150 + (q >>> 17) % 130, g = c.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, `rgba(238,236,214,${b})`); g.addColorStop(0.35, `rgba(178,196,200,${b * 0.62})`); g.addColorStop(1, 'rgba(120,140,160,0)'); c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = g; c.translate(x, y); c.scale(1.5, 0.75); c.translate(-x, -y); c.fillRect(x - r, y - r, r * 2, r * 2); c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
        if (fl > 0) { c.fillStyle = `rgba(214,224,222,${0.26 * fl})`; c.fillRect(0, 0, W, H); } } }
    if (k === 1) for (const [x, y] of [[245, 142], [1012, 92], [640, 100]]) { const q = at(x, y); if (q.on && Math.sin(t * 3 + x) > 0) { c.fillStyle = 'rgba(210,80,56,0.25)'; c.beginPath(); c.arc(q.x, q.y, 7, 0, 6.3); c.fill(); c.fillStyle = '#d9583e'; c.beginPath(); c.arc(q.x, q.y, 2.4, 0, 6.3); c.fill(); } }
    if (k === 2 && !o.sun) for (const u of [0.18, 0.44, 0.7, 0.93]) { const q = at(u * 1824, 285); if (!q.on) continue; const g = c.createLinearGradient(q.x, q.y, q.x, q.y + 220); g.addColorStop(0, 'rgba(246,214,150,0.3)'); g.addColorStop(1, 'rgba(246,206,140,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(q.x - 28, q.y); c.lineTo(q.x - 120, q.y + 220); c.lineTo(q.x + 120, q.y + 220); c.lineTo(q.x + 28, q.y); c.closePath(); c.fill(); }
  },
});
// a bolt of lightning from one point to another
P27.zap = (c, x0, y0, x1, y1, seed, w = 3, a = 1) => {
  c = Quill.raw(c); const R = Brush.rng(seed & 0xffff), pts = [[x0, y0]], n = Math.max(4, Math.round(Math.hypot(x1 - x0, y1 - y0) / 30)); for (let i = 1; i < n; i++) { const u = i / n; pts.push([x0 + (x1 - x0) * u + R(-17, 17), y0 + (y1 - y0) * u + R(-9, 9)]); } pts.push([x1, y1]); c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; const twigs = [];
  for (let i = 2; i < pts.length - 1; i += 3) { let [x, y] = pts[i]; const s = R() < 0.5 ? -1 : 1, q = [[x, y]]; for (let j = 0; j < 4; j++) { x += s * R(6, 22); y += R(8, 26); q.push([x, y]); } twigs.push(q); }
  for (const [k, col] of [[5, `rgba(150,172,196,${0.2 * a})`], [2.4, `rgba(206,218,220,${0.5 * a})`], [1, `rgba(255,253,240,${a})`]]) { c.strokeStyle = col; c.beginPath(); c.lineWidth = w * k; pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.lineWidth = w * k * 0.5; c.beginPath(); for (const q of twigs) q.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); } c.restore();
};
Backdrop.scene('w27yard', w27Yard({ sky: [[0, '#1f2a3a'], [0.34, '#33465a'], [0.62, '#5b7280'], [0.84, '#8c998e'], [1, '#a59c80']], clouds: [{ lite: '#a9b6b4', mid: '#5d6f7c', dark: '#2c394a' }, { lite: '#8c9ca4', mid: '#4c5e70', dark: '#243040' }], haze: '#566a78', lit: '#f0cb84', far: 0.62, mid: 0.44, near: 0.24, pop: ['#8f4436', '#b0813c', '#4a7472'] }, {}));
Backdrop.scene('w27morn', w27Yard({ sky: [[0, '#7d9fb2'], [0.32, '#b6c9c0'], [0.56, '#ead7ab'], [0.76, '#eebd8c'], [1, '#e2a07a']], clouds: [{ lite: '#fff2d6', mid: '#eccaa6', dark: '#b3949a' }, { lite: '#fbe6c4', mid: '#deb79e', dark: '#a3899a' }], haze: '#e0bf9c', lit: '#fbe3a8', far: 0.56, mid: 0.36, near: 0.14, pop: ['#a84c38', '#c4923f', '#4f807c'] }, { sun: true }));
