/* Pip & Bo - World 25 Zombie Acres: the big things in the farm's yard, drawn with the pen (Dec 2026). Loads after acre-pen.js.
   Same rules as there: painted once, plain context, origin = the ground under the middle of the thing. What turns or burns
   (the wind pump's wheel, the weathercock, the lamps) is drawn live by zf-scene.js at the spots named here. */
'use strict';

Object.assign(AP, {
  /* ---------- the barn: 372 wide, 262 high. Doors open, the old name over them ---------- */
  barn(c) {
    const w = 186, e = 126, col = '#8a4a39', ink = this.ink(col), F = this.poly(-w, 2, -w, -e, -w * 0.66, -204, 0, -258, w * 0.66, -204, w, -e, w, 2), R = Brush.rng(8);
    QB.shadow(c, 0, 2, w * 1.05, 0.4);
    // the front: upright boards whose red paint has gone thin
    Quill.fill(c, F, col);
    this.inside(c, F, d => {
      QB.boards(d, -w, -262, w * 2, 266, col, 5, { up: true, row: 12.4, nails: 0 });
      for (let i = 0; i < 62; i++) { const x = -w + Math.floor(R() * 30) * 12.4 + 1.2, y = R(-240, -20), l = R(18, 90), bare = R() < 0.62; d.globalAlpha = R(0.16, 0.5); d.drawImage(Quill.stamp(bare ? R.pick(['#a58d74', '#8f7e6c', '#b29a7e']) : R.pick(['#5a2c26', '#a85a44']), R.int(1, 4)), x, y, 10, l * 0.2); d.save(); d.translate(x + 5, y); d.rotate(1.57); d.drawImage(Quill.stamp(bare ? '#a8947c' : '#6b332b', R.int(1, 4)), 0, -5, l, 10); d.restore(); } d.globalAlpha = 1;
      const N = []; for (const y of [-232, -208, -150, -119, -70, -14]) for (let x = -w + 6.2; x < w; x += 12.4) N.push([x + R(-1, 1), y + R(-1, 1)]); d.fillStyle = 'rgba(34,22,20,0.8)'; for (const [x, y] of N) { d.beginPath(); d.arc(x, y, 0.9, 0, 6.3); d.fill(); }
      const S = []; for (let i = 0; i < 40; i++) { const x = R(-w, w), y = R(-120, -90); S.push([x, y, x + R(-1, 1), y + R(14, 60)]); } Quill.lines(d, S, 1.2, 'rgba(44,24,22,0.4)', { a: 0, b: 0.9, seed: 4 });
      // the shade under the eaves and at the foot
      Quill.hatch(d, [-w, -262, w * 2, 160], { ang: -0.95, gap: 4, len: 20, w: 1.1, col: ink, a: 0.6, seed: 3, dens: (x, y) => { const u = Math.abs(x) / w, roof = u < 0.66 ? -258 + u / 0.66 * 54 : -204 + (u - 0.66) / 0.34 * 78; return clamp(1 - (y - roof) / 44, 0, 1); } });
      Quill.hatch(d, [-w, -120, 70, 122], { ang: -0.95, gap: 4.4, len: 18, w: 1, col: ink, a: 0.5, seed: 9, dens: x => clamp(1 - (x + w) / 66, 0, 0.9) }); QB.stones(d, -w, -13, w * 2, 16, '#8f877a', 6, { row: 8, moss: 1.4 });
    });
    // boards that have gone: dark, with a ray of lamplight behind some
    for (const [x, y, b, h, l] of [[-161, -100, 11, 58, 0], [-149, -84, 11, 40, 0], [124, -112, 11, 74, 1], [87, -196, 11, 36, 0], [-112, -178, 11, 26, 1]]) { const P = this.poly(x, y, x + b * 0.5, y + 4, x + b, y - 2, x + b, y + h, x + b * 0.45, y + h - 5, x, y + h + 2); Quill.fill(c, P, '#1f1719'); if (l) this.inside(c, P, d => this.lit(d, x + b / 2, y + h * 0.6, h * 0.5, '#e09a48', 0.8)); Quill.ink(c, P, 1.3, ink, { seed: x & 63 }); }
    this.barnInside(c, ink); this.barnDoors(c); c.save(); c.translate(0, -13); this.barnLoft(c, ink); c.restore();
    // the old name; somebody has been at it with a brush
    { const P = this.poly(-88, -146, 87, -148, 88, -127, -87, -125); QB.boards(c, -88, -148, 176, 23, '#c8b592', 14, { row: 11.5, nails: 0 }); this.letters(c, 'SUNNY  ACRES', 0, -136, 16.5, 'rgba(66,42,34,0.86)'); Quill.shade(c, P, '#4a3626', { a: 0.35, k: 0.4, gap: 3 }); Quill.ink(c, P, 1.5, '#3a2820', { seed: 5 }); this.rivets(c, [[-82, -137], [82, -137]], 1.5);
      const red = '#7c2f2c'; Quill.line(c, [-73, -133, -44, -139, -12, -134, -4, -138], 4.4, red, { smooth: true, a: 0.04, b: 0.3, wob: 0.6 }); c.save(); c.translate(-45, -159); c.rotate(-0.07); { const N = this.poly(-45, -10, 41, -11, 47, -3, 43, 10, -43, 11, -47, 3); Quill.fill(c, N, 'rgba(36,18,16,0.45)'); c.translate(0.6, -1.6); QB.boards(c, -45, -10.6, 90, 21, '#a89a7c', 23, { row: 21, nails: 0 }); Quill.ink(c, N, 1.5, '#33231c', { seed: 7 }); this.rivets(c, [[-39, -5], [-38, 5], [38, -5.6], [37, 5]], 1.5, '#6f6a64'); } this.letters(c, 'ZOMBIE', 0, 0.6, 16.5, red, { under: 'rgba(40,16,16,0.35)' }); c.restore(); Quill.lines(c, [[-66, -152, -66, -143], [-43, -153, -42.6, -140], [-22, -154, -22, -146]], 1.7, red, { a: 0, b: 0.4 }); }
    // corner boards, and the roof's thick edge with its shingles
    for (const s of [-1, 1]) QB.beam(c, s * (w - 4), 0, s * (w - 4), -e, 8, '#c9b491', 3 + s);
    const roof = [[-w - 15, -e + 8], [-w * 0.68, -210], [0, -266], [w * 0.68, -210], [w + 15, -e + 8]];
    for (let k = 0; k < 4; k++) {
      const [ax, ay] = roof[k], [bx, by] = roof[k + 1], l = Math.hypot(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax); c.save(); c.translate(ax, ay); c.rotate(a);
      QB.boards(c, -4, 0, l + 8, 11, '#c2ac88', 20 + k, { row: 11, nails: 0 }); Quill.ink(c, this.box(-4, 0, l + 8, 11), 1.4, '#3a2820', { seed: k });
      for (let x = -10, i = 0; x < l + 6; i++) { const b = R(9, 14), t = R(9, 12), m = qMix(R.pick(['#5d5550', '#6d6258', '#4d4745', '#75695a']), '#7f7a4c', R() < 0.2 ? 0.5 : 0), P = this.poly(x, 2, x + 0.6, -t, x + b - 0.6, -t + R(-1, 1), x + b, 2 + R(-1, 1.6)); Quill.fill(c, P, m); Quill.lines(c, [[x + b * 0.3, -t + 2, x + b * 0.32, 0], [x + b * 0.66, -t + 3, x + b * 0.64, -1]], 0.7, 'rgba(30,22,22,0.5)'); c.fillStyle = 'rgba(255,238,206,0.28)'; c.fillRect(x + 1, -t + 0.6, b - 2, 1.6); Quill.ink(c, P, 1.1, '#2a2020', { seed: i + k * 40, wob: 0.2 }); x += b; }
      c.restore();
    }
    Quill.form(c, this.poly(-7, -278, 7, -278, 10, -262, -10, -262), '#6d6258', { w: 1.4 });
    // a lamp on a bent iron arm over the doors is hung by barnDoors(); a swallow's nest under the gable; ivy, red already
    Quill.form(c, this.soft(20, -238, 31, -238, 30, -229, 25, -226, 20, -230), '#7d6448', { w: 1.1 }); this.straw(c, 20, -239, 9, 3, 5, 3);
    this.ivy(c, -w + 5, 0, 150, 3); this.ivy(c, w - 8, 0, 64, 7);
    // what stands along the wall
    c.save(); c.translate(-164, 2); this.barrel(c, 40, '#76563a', 1); c.restore(); AP.rod(c, [-w + 9, -e + 8, -w + 11, -60, -170, -46], 3, 4, '#6d6a66');
    c.save(); c.translate(158, 2); this.churn(c, 34); c.restore(); c.save(); c.translate(176, 3); this.churn(c, 28); c.restore();
    c.save(); c.translate(139, -25); c.rotate(0.1); this.wheel(c, 27, 10); c.restore(); this.tufts(c, -w - 6, -84, 3, 13, 2); this.tufts(c, 84, w + 8, 3, 13, 3);
  },
  // through the doors: posts, a loft floor, bales, a pitchfork, the lantern's light
  barnInside(c, ink) {
    const D = this.box(-78, -114, 156, 116); Quill.fill(c, D, '#2a1e1e');
    this.inside(c, D, d => {
      const g = d.createLinearGradient(0, -114, 0, 2); g.addColorStop(0, '#1d1517'); g.addColorStop(0.6, '#3d2a22'); g.addColorStop(1, '#5c4029'); d.fillStyle = g; d.fillRect(-80, -116, 160, 120); const V = []; for (let x = -76; x < 80; x += 9) V.push([x, -114, x + 0.5, 2]); Quill.lines(d, V, 1, 'rgba(18,11,12,0.7)', { a: 0, b: 0 });
      this.lit(d, 0, -78, 92, '#e8a04c', 0.62);
      for (const x of [-52, 52]) QB.beam(d, x, 2, x, -116, 8, '#6b4a31', x & 7); QB.beam(d, -80, -92, 80, -92, 8, '#6b4a31', 4); QB.beam(d, -52, -66, -30, -90, 5, '#6b4a31', 5); QB.beam(d, 52, -66, 30, -90, 5, '#6b4a31', 6);
      for (const [x, y, w, h, s] of [[-78, 2, 46, 28, 1], [-70, -26, 40, 25, 2], [30, 2, 48, 28, 3], [38, -26, 40, 24, 4], [-30, 2, 38, 24, 5]]) this.bale(d, x, y, w, h, s);
      Quill.lines(d, [[19, 0, 27, -62]], 2.4, '#7c5a3a', { a: 0, b: 0 }); Quill.lines(d, [[23, -62, 32, -63], [24, -62, 24.6, -76], [28, -63, 29, -77], [32, -63, 33.6, -76]], 1.5, '#8d8b88', { a: 0, b: 0.3 });
      // tack on the back wall: a horse collar, a coil of rope, a scythe
      Quill.ink(d, this.disc(-32, -76, 7, 10), 3.2, '#5c3a26'); Quill.ink(d, this.disc(-32, -76, 7, 10), 1.2, '#96683f'); Quill.lines(d, [[44, -84, 40, -58]], 2, '#6d5138', { a: 0, b: 0 }); Quill.line(d, [44, -84, 32, -86, 24, -79], 2.4, '#8d8b88', { smooth: true, a: 0, b: 0.8 });
      this.rope(d, [0, -92, 0, -84], 1.4); Quill.hatch(d, [-80, -116, 160, 34], { ang: -0.9, gap: 3.6, len: 18, w: 1.1, col: '#140d0e', a: 0.6, dens: (x, y) => clamp(1 - (y + 114) / 30, 0, 1) });
    });
    c.save(); c.translate(0, -84); this.lantern(c, 1); c.restore(); Quill.ink(c, D, 1.6, ink);
  },
  // the doors run on a rail; each a frame, planks and a cross
  barnDoors(c) {
    this.rod(c, [-176, -119, 176, -119], 4, 3, '#5c5856'); for (const x of [-168, -98, 98, 168]) { Quill.form(c, this.disc(x, -117, 4.4), '#5c5856', { w: 1.1, shade: 0 }); Quill.lines(c, [[x, -116, x, -108]], 3, '#3a3434', { a: 0, b: 0 }); }
    for (const s of [-1, 1]) {
      c.save(); c.translate(s * 122, s > 0 ? 0.6 : 0); c.rotate(s > 0 ? 0.012 : 0); const col = '#94503d'; QB.boards(c, -42, -112, 84, 112, col, 11 + s, { up: true, row: 12, nails: 0 }); Quill.dabs(c, [-40, -110, 80, 108], ['#a8927a', '#5f2e28'], 26, { size: [16, 44], ang: 1.57, turn: 0.08, a: 0.3, seed: 6 + s });
      const f = '#cbb894'; QB.beam(c, -37, -5, 37, -107, 7, f, 4 + s); QB.beam(c, -37, -107, 37, -5, 7, f, 6 + s); for (const x of [-38, 38]) QB.beam(c, x, 0, x, -112, 8, f, 8 + s); for (const y of [-4, -56, -108]) QB.beam(c, -42, y, 42, y, 8, f, y & 15); Quill.ink(c, this.box(-42, -112, 84, 112), 1.7, '#3a2420', { seed: 3 }); Quill.shade(c, this.box(-42, -112, 84, 112), '#3a2420', { a: 0.3, k: 0.4, gap: 4.4 });
      this.rivets(c, [[-38, -108], [38, -108], [-38, -4], [38, -4], [-38, -56], [38, -56]], 1.4); Quill.line(c, [-s * 30, -62, -s * 30, -46], 3, '#2f2a2c', { a: 0, b: 0 }); c.restore();
    }
  },
  // the hatch of the hay loft, its shutters open, the beam with a block and tackle over it
  barnLoft(c, ink) {
    const P = this.box(-28, -212, 56, 54); Quill.fill(c, P, '#2b1f1e'); this.inside(c, P, d => { this.lit(d, 0, -184, 44, '#e8a44e', 0.85); for (const x of [-20, 20]) QB.beam(d, x, -158, x, -214, 5, '#6b4a31', 3); const H = this.soft(-34, -154, -26, -176, -8, -182, 8, -174, 22, -180, 34, -168, 34, -150, -34, -150); Quill.fill(d, H, '#b98f42'); this.straw(d, -28, -182, 56, 26, 44, 2); Quill.hatch(d, [-28, -212, 56, 20], { ang: -0.9, gap: 3.4, len: 12, w: 1, col: '#140d0e', a: 0.6 }); }); Quill.ink(c, P, 1.6, ink);
    for (const s of [-1, 1]) { const x0 = s < 0 ? -55 : 29; QB.boards(c, x0, -211, 26, 52, '#94503d', 8 + s, { up: true, row: 9, nails: 0 }); for (const y of [-203, -167]) QB.beam(c, x0, y, x0 + 26, y, 5, '#cbb894', s + 5); Quill.ink(c, this.box(x0, -211, 26, 52), 1.4, '#3a2420'); }
    QB.beam(c, -32, -157, 32, -157, 7, '#cbb894', 7); this.straw(c, -26, -158, 48, 5, 12, 6);
    QB.beam(c, 0, -262, 0, -222, 9, '#6b4a31', 2); Quill.form(c, this.disc(0, -219, 6.4), '#6d6660', { w: 1.3 }); this.rivets(c, [[0, -219]], 1.6); this.rope(c, [5, -219, 6, -196], 1.8); this.rope(c, [-5, -219, -6, -172, -8, -158], 1.8); Quill.line(c, [6, -196, 6, -190, 10, -186, 6, -182, 2.4, -185], 2.4, '#3a3434', { smooth: true, a: 0, b: 0.2 });
  },
  lantern(c, lit) { // hangs from (0, 0)
    const g = this.poly(-5, 6, 5, 6, 6, 18, -6, 18); Quill.ink(c, Quill.path(q => q.arc(0, 5, 5.4, 3.3, 6.1)), 1.3, '#2f2a2c', { even: true }); if (lit) this.lit(c, 0, 13, 26, '#ffc46a', 0.6); Quill.fill(c, g, lit ? '#ffd98a' : '#5d6a70'); if (lit) { Quill.fill(c, this.soft(-1.8, 16.5, -2, 13, 0, 8.6, 2, 13, 1.8, 16.5), '#fff6d8'); } Quill.ink(c, g, 1, '#2f2a2c'); this.iron(c, this.poly(-6.4, 6.4, 0, 1.6, 6.4, 6.4), '#5c5856', { w: 1 }); this.iron(c, this.round(-7, 17.4, 14, 3.4, 1), '#5c5856', { w: 1 }); Quill.lines(c, [[-1.8, 6, -2, 18], [2, 6, 2.2, 18]], 0.8, '#2f2a2c', { a: 0, b: 0 });
  },
  // the weathercock that turns on the barn's ridge: a tin rooster over an arrow, its spindle at (0, 0)
  cock(c) {
    this.rod(c, [0, 2, 0, -20], 1.8, 2); this.rod(c, [-18, -13, 17, -13], 1.6, 3); this.iron(c, this.poly(15, -17, 25, -13, 15, -9), '#7d6a45', { w: 1.1 }); this.iron(c, this.poly(-16, -13, -24, -18, -21, -13, -24, -8), '#7d6a45', { w: 1.1 });
    this.iron(c, this.soft(-6, -20, -13, -27, -17, -37, -10, -36, -7, -29, 0, -30, 4, -38, 10, -39, 12, -34, 8, -25, 3, -20), '#6c5a44', { w: 1.4, rust: 0.5 }); this.iron(c, this.poly(4, -38, 5, -43, 7.4, -40, 9.4, -43.4, 11, -38), '#84392f', { w: 1 }); this.iron(c, this.poly(11.6, -36.6, 16, -35, 11.4, -33.6), '#a88b52', { w: 0.9 }); Quill.fill(c, this.disc(8.6, -35.6, 0.9), '#1f1718'); Quill.lines(c, [[-8, -30, -12, -34], [-5, -24, 2, -25, 4, -28]], 1, '#241a18', { smooth: true }); this.iron(c, this.disc(0, 0, 3.4, 2.6), '#6c6a68', { w: 1 });
  },
  // a creeper going up a wall from (x, y)
  ivy(c, x, y, h, seed = 1) {
    const R = Brush.rng(seed * 13 + 5), q = [x, y]; for (let v = 14; v < h; v += 14) q.push(x + Math.sin(v * 0.06 + seed) * 7 * (1 - v / h) + R(-2, 2), y - v); const S = [q]; for (let i = 0; i < h / 16; i++) { const v = R(0.05, 0.86) * h, s = R.sign(); S.push([x, y - v, x + s * R(6, 14), y - v - R(4, 12), x + s * R(12, 26) * (1 - v / h * 0.5), y - v - R(8, 26)]); } Quill.lines(c, S, 1.7, '#4c3a2c', { smooth: true, a: 0, b: 0.7, seed });
    for (const [col, n, k] of [['#4d2620', 0.62, 1.15], ['#8a3a28', 0.7, 1], ['#b85a30', 0.55, 0.92], ['#cf8a3c', 0.22, 0.8]]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < h * n; i++) { const u = R(), b = 25 * (1 - u * 0.72), X = x + Math.sin(u * h * 0.06 + seed) * 6 + R(-b, b) * R(0.4, 1), Y = y - u * h * 1.04 - R(0, 6); QB.leafTo(c, X, Y, R(5, 9) * k, R(0.7, 2.5), 0.62); } c.fill(); }
  },

  /* ---------- the silo: 88 wide, 330 high ---------- */
  silo(c) {
    const w = 42, h = 246, col = '#9b958a', P = this.poly(-w, 2, -w, -h, w, -h, w, 2), ink = this.ink(col); QB.shadow(c, 0, 2, w * 1.1, 0.4); Quill.fill(c, P, col);
    this.inside(c, P, d => {
      const R = Brush.rng(4), J = [], K = []; for (let y = -h, k = 0; y < 2; y += 11, k++) { J.push([-w, y + 2, 0, y + 5, w, y + 2]); for (let x = -w - (k & 1) * 6; x < w; x += 12) { const u = x / w, X = Math.sin(clamp(u, -1, 1) * 1.45) / Math.sin(1.45) * w; K.push([X, y + 2, X, y + 13]); if (R() < 0.3) { d.fillStyle = rgbaOf(R.pick(['#7d776c', '#b5ad9c', '#857c6a', '#a89c86']), 0.45); d.fillRect(X, y + 3, 11, 9.6); } } }
      Quill.dabs(d, [-w, -h, w * 2, h], ['#bdb5a4', '#77716a', '#8f8268'], 70, { size: [14, 40], ang: 1.57, turn: 0.2, a: 0.26 }); Quill.lines(d, K, 0.8, 'rgba(48,40,40,0.4)', { a: 0, b: 0 }); Quill.lines(d, J, 0.9, 'rgba(48,40,40,0.5)', { smooth: true, a: 0, b: 0 });
      const g = d.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, 'rgba(34,24,32,0.6)'); g.addColorStop(0.45, 'rgba(34,24,32,0.08)'); g.addColorStop(0.75, 'rgba(255,238,204,0.26)'); g.addColorStop(1, 'rgba(34,24,32,0.3)'); d.fillStyle = g; d.fillRect(-w, -h, w * 2, h + 4); Quill.hatch(d, [-w, -h, 40, h], { ang: -0.95, gap: 4.2, len: 16, w: 1, col: ink, a: 0.5, dens: x => clamp(1 - (x + w) / 38, 0, 1) });
      const S = []; for (let i = 0; i < 26; i++) { const x = R(-w, w), y = R(-h, -40); S.push([x, y, x + R(-1, 1), y + R(16, 60)]); } Quill.lines(d, S, 1.6, 'rgba(96,58,38,0.32)', { a: 0, b: 0.9 });
      this.letters(d, 'ACRES', -6, -196, 21, 'rgba(110,48,40,0.78)'); d.globalAlpha = 0.5; Quill.dabs(d, [-w, -210, w * 2, 26], ['#9b958a', '#b5ad9c'], 16, { size: [8, 22], ang: 1.57, a: 0.6 }); d.globalAlpha = 1; });
    for (let y = -h + 16; y < -6; y += 27) { const H = Quill.path(g => { g.moveTo(-w - 1, y); g.quadraticCurveTo(0, y + 7, w + 1, y); g.lineTo(w + 1, y + 3.4); g.quadraticCurveTo(0, y + 10.4, -w - 1, y + 3.4); g.closePath(); }); Quill.fill(c, H, '#7a4c33'); Quill.ink(c, H, 0.8, '#33211b', { seed: y & 31 }); Quill.line(c, [6, y + 5.4, 22, y + 5, 36, y + 2.4], 0.9, 'rgba(240,206,160,0.6)', { smooth: true }); }
    Quill.ink(c, P, 1.8, ink, { seed: 2 });
    // the ladder in its cage, up to the hatch
    for (const x of [15, 27]) this.rod(c, [x, 0, x, -h - 6], 2, x); const U = []; for (let y = -8; y > -h; y -= 9) U.push([15, y, 27, y]); Quill.lines(c, U, 1.7, '#2f2a2c', { a: 0, b: 0 }); for (let y = -70; y > -h; y -= 34) Quill.line(c, [12, y, 21, y + 5, 31, y], 1.6, '#3a3434', { smooth: true, a: 0, b: 0 });
    // a dome of tin sheets with a cap, and a hatch where a sheet is missing
    const D = Quill.path(g => { g.moveTo(-w - 4, -h + 2); g.quadraticCurveTo(-w * 0.86, -h - 62, 0, -h - 70); g.quadraticCurveTo(w * 0.86, -h - 62, w + 4, -h + 2); g.quadraticCurveTo(0, -h + 10, -w - 4, -h + 2); g.closePath(); }); this.iron(c, D, '#8a8780', { v: 1, rust: 0.5, w: 1.8, seed: 5 }); const Rb = []; for (const u of [-0.8, -0.46, -0.14, 0.2, 0.54, 0.84]) Rb.push([u * (w + 4), -h + 5 - Math.abs(u) * 3, u * w * 0.9, -h - 34 + Math.abs(u) * 8, u * w * 0.3, -h - 68 + Math.abs(u) * 6]); Quill.lines(c, Rb, 1.1, 'rgba(38,30,32,0.7)', { smooth: true, a: 0, b: 0 }); const Hh = this.poly(-19, -h - 34, -8, -h - 40, -7, -h - 16, -21, -h - 13); Quill.fill(c, Hh, '#1f1719'); Quill.ink(c, Hh, 1.2, ink); this.iron(c, this.poly(-7, -h - 66, 7, -h - 66, 5, -h - 80, -5, -h - 80), '#6d6a66', { w: 1.3 });
    this.tufts(c, -w - 8, w + 8, 3, 15, 6); this.ivy(c, -w + 8, 0, 74, 9);
  },

  /* ---------- the wind pump: its wheel turns live at (0, -236) ---------- */
  pump(c) {
    QB.shadow(c, 0, 2, 46, 0.36); const at = (s, u) => [s * (36 - 30 * u), -236 * u], n = 6; this.rod(c, [0, 0, 0, -230], 3.4, 3, '#6d6660');
    for (const d of [0.86, 1]) for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, [x0, y0] = at(-d, a), [x1, y1] = at(d, b), [x2, y2] = at(d, a), [x3, y3] = at(-d, b); if (d === 1) { Quill.lines(c, [[x0, y0, x1, y1], [x2, y2, x3, y3]], 2, '#3f3531', { a: 0, b: 0 }); QB.beam(c, x3, y3, x1, y1, 4.4 - i * 0.3, '#77614a', i + 3); } }
    for (const s of [-1, 1]) { const [x0, y0] = at(s, 0), [x1, y1] = at(s, 1); QB.beam(c, x0, y0 + 2, x1, y1, 6.6, '#7f684e', 6 + s); }
    QB.beam(c, -15, -214, 15, -214, 5, '#8a7050', 4); const T0 = []; for (let y = -10; y > -210; y -= 10) { const u = -y / 236; T0.push([36 - 30 * u - 7, y, 36 - 30 * u + 1, y]); } Quill.lines(c, T0, 1.6, '#3f3531', { a: 0, b: 0 });
    // a round tank on the ground, a pipe into it, a drip
    const K = this.round(-31, -24, 62, 26, 3); this.iron(c, K, '#7d837f', { v: 1, rust: 0.8, seed: 3, w: 1.5 }); for (const y of [-18, -8]) Quill.line(c, [-31, y, 0, y + 2, 31, y], 1.2, 'rgba(40,34,34,0.7)', { smooth: true, a: 0, b: 0 }); const W0 = this.disc(0, -24, 30, 4); Quill.fill(c, W0, '#44606a'); Quill.lines(c, [[-20, -24, -6, -23], [4, -25, 20, -24]], 1, 'rgba(222,238,238,0.7)'); Quill.ink(c, W0, 1.2, this.INK); this.rod(c, [0, -46, 12, -46, 13, -34], 3, 6, '#6d6660'); this.tufts(c, -44, 44, 3, 12, 5);
  },
  // the wheel, its axle at (0, 0): tin blades, two of them gone, one bent
  sails(c) {
    const R = Brush.rng(6), n = 14; Quill.ink(c, this.disc(0, 0, 30), 2, '#4a4240', { even: true }); Quill.ink(c, this.disc(0, 0, 15), 1.5, '#4a4240', { even: true });
    for (let i = 0; i < n; i++) { if (i === 4 || i === 9) { c.save(); c.rotate(i * 6.2832 / n); Quill.lines(c, [[0, 0, 0, -32]], 1.6, '#4a4240', { a: 0, b: 0 }); c.restore(); continue; } c.save(); c.rotate(i * 6.2832 / n + (i === 11 ? 0.1 : 0)); const P = this.poly(-2.6, -9, -8.6, -45, 0, -48.6, 7.6, -46, 3, -9); this.iron(c, P, i % 3 ? '#8f8f88' : '#9d978a', { v: 1, rust: R() < 0.5 ? 0.7 : 0.2, w: 1.1, seed: i, sh: 0.4 }); Quill.lines(c, [[0.4, -10, 0, -46]], 0.7, 'rgba(40,34,34,0.5)'); c.restore(); }
    Quill.form(c, this.disc(0, 0, 8.4), '#8a4636', { w: 1.4 }); this.rivets(c, [[0, 0]], 2.2); this.rivets(c, [0, 1, 2, 3, 4].map(i => [Math.cos(i * 1.257) * 5.4, Math.sin(i * 1.257) * 5.4]), 0.8);
  },

  /* ---------- the road's side: an old pick-up with its nose down in the ditch, looking at the farm (to the left) ---------- */
  truck(c) {
    const col = '#5f7d78', ink = this.ink(col); QB.shadow(c, 0, 5, 92, 0.42); c.save(); c.rotate(-0.05);
    const tyre = (x, y, r, flat) => { const P = flat ? this.soft(x - r, y - r * 0.2, x - r * 0.8, y - r, x, y - r * 1.2, x + r * 0.8, y - r, x + r, y - r * 0.2, x + r * 1.05, y + r * 0.62, x, y + r * 0.7, x - r * 1.05, y + r * 0.62) : this.disc(x, y, r); Quill.form(c, P, '#2d2828', { w: 1.6 }); const T0 = []; for (let a = 0; a < 6.2; a += 0.34) T0.push([x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82, x + Math.cos(a) * r * 0.97, y + Math.sin(a) * r * 0.97]); if (!flat) Quill.lines(c, T0, 1.3, '#4d4542'); this.iron(c, this.disc(x, y, r * 0.52), '#8d8578', { rust: 1.2, w: 1.1 }); Quill.form(c, this.disc(x, y, r * 0.2), '#5c5450', { w: 0.9, shade: 0 }); };
    this.iron(c, this.poly(-82, -20, 82, -18, 80, -10, -80, -11), '#3f3836', { w: 1.3 });
    // the bed, with a crate of pumpkins in it
    for (const [x, r, s] of [[36, 11, 3], [55, 13, 5], [72, 9, 8]]) { c.save(); c.translate(x, -42); this.pumpkin(c, r, s, { air: 1 }); c.restore(); } QB.boards(c, 26, -46, 62, 30, '#7d6248', 9, { row: 10, nails: 0 }); Quill.ink(c, this.box(26, -46, 62, 30), 1.5, this.INK); for (const x of [28, 56, 86]) QB.beam(c, x, -14, x, -50, 4.6, '#6d543c', x & 7);
    // the cab, round-shouldered, the glass starred
    const cab = Quill.path(g => { g.moveTo(-24, -14); g.lineTo(-25, -46); g.quadraticCurveTo(-19, -82, -4, -84); g.lineTo(15, -84); g.quadraticCurveTo(25, -83, 26, -72); g.lineTo(27, -14); g.closePath(); }); this.iron(c, cab, col, { rust: 1, w: 1.8, seed: 4 });
    const win = this.poly(-18, -48, -11, -75, 6, -76, 6, -48), win2 = this.poly(11, -76, 20, -75, 21, -48, 11, -48); for (const P of [win, win2]) { Quill.fill(c, P, '#2c3a3e'); c.save(); P.on(c); c.clip(); c.fillStyle = 'rgba(190,212,210,0.32)'; c.beginPath(); c.moveTo(-18, -48); c.lineTo(-2, -78); c.lineTo(5, -78); c.lineTo(-10, -46); c.fill(); c.restore(); Quill.ink(c, P, 1.3, ink); } Quill.lines(c, [[-6, -62, -15, -66], [-6, -62, 2, -70], [-6, -62, 4, -58], [-6, -62, -10, -50], [-6, -62, -16, -56], [-10, -64, -6, -68, -1, -65, 0, -60, -5, -57, -11, -59, -10, -64]], 0.9, 'rgba(226,240,238,0.85)', { a: 0, b: 0.4 });
    Quill.line(c, [-22, -44, 24, -44], 1.1, ink); Quill.line(c, [8, -46, 8, -16], 1.1, ink); Quill.line(c, [-2, -38, 5, -38], 2.2, '#b5ada0', { a: 0, b: 0 }); this.letters(c, 'ACRES', -9, -29, 8, 'rgba(232,218,184,0.7)');
    // bonnet, grille, wings and lamps
    const nose = Quill.path(g => { g.moveTo(-25, -50); g.lineTo(-60, -47); g.quadraticCurveTo(-76, -45, -78, -32); g.lineTo(-78, -14); g.lineTo(-24, -14); g.closePath(); }); this.iron(c, nose, col, { rust: 1.1, w: 1.8, seed: 7 }); Quill.lines(c, [[-26, -40, -72, -37], [-62, -30, -40, -31], [-62, -26, -40, -27], [-62, -22, -40, -23]], 1.1, ink, { a: 0.05, b: 0.2 }); const G2 = []; for (let y = -34; y < -16; y += 3.6) G2.push([-79, y, -71, y - 0.4]); Quill.lines(c, G2, 1.6, '#c3bbaa', { a: 0, b: 0 });
    for (const [x, r] of [[-52, 24], [57, 24]]) { const P = Quill.path(g => { g.moveTo(x - r, -8); g.quadraticCurveTo(x - r * 0.96, -34, x, -35); g.quadraticCurveTo(x + r * 0.96, -34, x + r, -8); g.lineTo(x + r * 0.72, -8); g.quadraticCurveTo(x + r * 0.6, -25, x, -25.5); g.quadraticCurveTo(x - r * 0.6, -25, x - r * 0.72, -8); g.closePath(); }); this.iron(c, P, qMix(col, '#3a2c28', 0.15), { rust: 1.2, w: 1.5, seed: x & 15 }); } tyre(-52, -5, 16.5, 1); tyre(57, -6, 16.5);
    Quill.form(c, this.disc(-76, -40, 6.4), '#9a948a', { w: 1.2, shade: 0 }); Quill.fill(c, this.disc(-77.6, -40, 4.6), '#ffeab0'); Quill.ink(c, this.disc(-77.6, -40, 4.6), 0.9, this.INK); this.iron(c, this.round(-88, -18, 10, 6, 2), '#a39c90', { w: 1.1 }); c.restore(); this.tufts(c, -96, 92, 6, 19, 7); this.tufts(c, -84, -30, 6, 26, 8);
  },
  /* ---------- a tractor the grass has grown round ---------- */
  tractor(c) {
    const col = '#8f4a34', ink = this.ink(col); QB.shadow(c, 0, 2, 66, 0.4);
    const wheel = (x, r) => { Quill.form(c, this.disc(x, -r + 3, r), '#2d2828', { w: 1.8 }); const L = []; for (let a = 0; a < 6.25; a += 0.33) L.push([x + Math.cos(a) * r * 0.74, 3 - r + Math.sin(a) * r * 0.74, x + Math.cos(a + 0.16) * r, 3 - r + Math.sin(a + 0.16) * r]); Quill.lines(c, L, 2.2, '#544c48', { a: 0, b: 0 }); this.iron(c, this.disc(x, 3 - r, r * 0.6), '#b18a42', { rust: 1.3, w: 1.3 }); const S = []; for (let i = 0; i < 6; i++) S.push([x, 3 - r, x + Math.cos(i * 1.047) * r * 0.56, 3 - r + Math.sin(i * 1.047) * r * 0.56]); Quill.lines(c, S, 1.6, 'rgba(58,38,24,0.75)', { a: 0, b: 0 }); Quill.form(c, this.disc(x, 3 - r, r * 0.17), '#5c5450', { w: 1, shade: 0 }); };
    this.iron(c, this.poly(-54, -24, 30, -26, 30, -18, -52, -16), '#4a4240', { w: 1.3 }); this.rod(c, [-38, -50, -38, -84, -36, -90], 4.4, 5, '#5c5450'); this.rod(c, [-22, -50, -22, -66], 3, 6, '#5c5450');
    const P = Quill.path(g => { g.moveTo(-58, -26); g.lineTo(-60, -46); g.quadraticCurveTo(-58, -53, -46, -54); g.lineTo(2, -57); g.lineTo(6, -28); g.closePath(); }); this.iron(c, P, col, { rust: 1.2, w: 1.7, seed: 3 }); const V = []; for (let x = -54; x < -44; x += 3.2) V.push([x, -48, x, -30]); Quill.lines(c, V, 1.5, '#2d2220', { a: 0, b: 0 }); Quill.lines(c, [[-40, -44, -4, -46], [-40, -36, -4, -38]], 1.1, ink); this.letters(c, 'OLD BESS', -21, -40.6, 7, 'rgba(234,214,170,0.75)');
    this.rod(c, [2, -48, 14, -62], 2.6, 7); Quill.ink(c, this.disc(15, -63, 3.4, 8.4, 0.5), 2.2, '#2f2a2c', { even: true }); this.iron(c, this.soft(24, -44, 40, -45, 47, -50, 50, -66, 46, -68, 42, -52, 34, -49, 24, -49), '#5c5450', { rust: 0.8, w: 1.3 }); this.rod(c, [32, -28, 32, -46], 3, 2);
    wheel(34, 31); wheel(-42, 17); this.iron(c, Quill.path(g => { g.moveTo(2, -34); g.quadraticCurveTo(8, -66, 36, -66); g.lineTo(36, -60); g.quadraticCurveTo(14, -60, 9, -34); g.closePath(); }), col, { rust: 1, w: 1.4, seed: 8 }); this.tufts(c, -66, 74, 3, 25, 4); this.vine(c, -60, 20, 0, 5);
  },
});

Object.assign(AP, {
  /* ---------- the graveyard ---------- */
  // the old family vault: columns, a pediment with a carved skull, an iron door that stands ajar and something green behind it
  crypt(c) {
    const col = '#8d8f8c', ink = this.ink(col), R = Brush.rng(12); QB.shadow(c, 0, 3, 72, 0.42); for (const [w, y] of [[66, 2], [59, -5]]) { const P = this.box(-w, y - 7, w * 2, 9); QB.stones(c, -w, y - 7, w * 2, 9, '#7f817e', w, { row: 9, moss: 2 }); Quill.ink(c, P, 1.4, ink, { seed: w }); }
    const W0 = this.box(-50, -92, 100, 82); QB.stones(c, -50, -92, 100, 82, '#7b7e80', 7, { row: 11, moss: 1.6 }); Quill.ink(c, W0, 1.5, ink);
    const D = Quill.path(g => { g.moveTo(-19, -10); g.lineTo(-19, -54); g.quadraticCurveTo(-19, -74, 0, -76); g.quadraticCurveTo(19, -74, 19, -54); g.lineTo(19, -10); g.closePath(); }); Quill.form(c, Quill.path(g => { g.moveTo(-26, -10); g.lineTo(-26, -56); g.quadraticCurveTo(-25, -82, 0, -84); g.quadraticCurveTo(25, -82, 26, -56); g.lineTo(26, -10); g.closePath(); }), '#a3a49c', { w: 1.4, seed: 4 });
    Quill.fill(c, D, '#141418'); this.inside(c, D, d => { this.lit(d, 2, -20, 44, '#7fc98a', 0.55); Quill.lines(d, [[-16, -10, -4, -20, 16, -22], [-12, -16, 14, -28]], 1.4, 'rgba(190,226,190,0.28)'); for (const [x, y] of [[-6, -48], [0.4, -48.4], [9, -38], [13.6, -38.3]]) { d.fillStyle = 'rgba(228,240,160,0.95)'; d.beginPath(); d.arc(x, y, 1.3, 0, 6.3); d.fill(); } }); Quill.ink(c, D, 1.6, ink);
    // the door, pushed open from inside
    c.save(); c.translate(-19, 0); c.transform(0.6, -0.1, 0, 1, 0, 0); for (const x of [2, 9, 16, 23, 30, 37]) this.rod(c, [x, -8, x, -58 - Math.sin(x / 38 * 3.14) * 13], 2.4, x, '#565458'); for (const y of [-14, -40]) this.rod(c, [0, y, 38, y], 2.6, 3, '#565458'); Quill.ink(c, this.disc(20, -27, 6), 1.8, '#1f1a1b', { even: true }); c.restore();
    for (const s of [-1, 1]) { const P = Quill.path(g => { g.moveTo(s * 42 - 7, -12); g.quadraticCurveTo(s * 42 - 5, -50, s * 42 - 6, -88); g.lineTo(s * 42 + 6, -88); g.quadraticCurveTo(s * 42 + 5, -50, s * 42 + 7, -12); g.closePath(); }); Quill.form(c, P, '#a9aaa2', { w: 1.5, ang: 1.57, turn: 0.06, seed: 3 + s }); Quill.lines(c, [-2.6, 0.4, 3.2].map(q => [s * 42 + q, -14, s * 42 + q * 0.8, -86]), 0.8, 'rgba(48,44,48,0.5)', { a: 0, b: 0 }); for (const [y, w] of [[-10, 10], [-90, 10]]) { const Q = this.round(s * 42 - w, y - 5, w * 2, 6.4, 1.6); Quill.form(c, Q, '#9c9d96', { w: 1.3 }); } }
    const beam = this.box(-60, -106, 120, 13); Quill.form(c, beam, '#9c9d96', { w: 1.6, seed: 5 }); this.letters(c, 'REST A WHILE', 0, -99, 8.6, '#3c3a3e', { under: 'rgba(240,236,220,0.4)' });
    const pd = this.poly(-66, -106, 0, -140, 66, -106); Quill.form(c, pd, '#8f918c', { w: 1.8, seed: 9, mark: () => { Quill.hatch(c, [-60, -140, 120, 36], { ang: -0.9, gap: 4, len: 14, w: 1, col: ink, a: 0.5, dens: x => clamp(0.5 - x / 90, 0, 1) }); } }); for (const s of [-1, 1]) QB.limb(c, [s * 68, -107, s * 33, -125, 0, -143], 6, 6, '#a9aaa2', 5 + s, { gnarl: 0.2 });
    // a skull and two bones over the door
    const sk = this.soft(-7, -120, 0, -126, 7, -120, 6, -115, 3.6, -112, -3.6, -112, -6, -115); Quill.form(c, sk, '#b9b8ac', { w: 1.1 }); for (const s of [-1, 1]) { c.fillStyle = '#38343a'; c.beginPath(); c.ellipse(s * 2.7, -118, 1.7, 2, 0, 0, 6.3); c.fill(); Quill.line(c, [s * 9, -110, s * 20, -114], 2.4, '#a5a498', { a: 0, b: 0 }); } const ch = this.poly(-3, -140, 3, -140, 2, -148, 9, -149, 9, -155, 3, -155, 3, -163, -3, -163, -3, -155, -9, -155, -9, -149, -2, -148); Quill.form(c, ch, '#a3a49c', { w: 1.3 });
    // cracks, moss, a creeper
    Quill.lines(c, [[30, -92, 34, -78, 28, -66, 33, -52], [-34, -30, -30, -44, -35, -56], [-40, -126, -33, -116, -36, -109]], 1.3, ink, { a: 0, b: 0.8 }); this.ivy(c, 50, -10, 92, 4); this.tufts(c, -72, 74, 5, 15, 3);
  },
  // a grave stone, s high. k: 0 round, 1 cross, 2 broken, 3 a slab with an angel's wings, 4 a small one for a dog
  grave(c, s, k, words) {
    const col = ['#8f938f', '#9b978c', '#868b90', '#a09f97', '#94908a'][k % 5], ink = this.ink(col), R = Brush.rng(k * 9 + 4), w = s * 0.34; QB.shadow(c, 0, 1, w * 1.5, 0.36); let P;
    if (k === 1) P = this.poly(-w * 0.36, 2, -w * 0.3, -s * 0.56, -w, -s * 0.55, -w * 1.04, -s * 0.78, -w * 0.3, -s * 0.77, -w * 0.34, -s, w * 0.32, -s * 1.01, w * 0.3, -s * 0.78, w, -s * 0.79, w * 1.02, -s * 0.55, w * 0.32, -s * 0.56, w * 0.4, 2);
    else if (k === 2) P = this.poly(-w, 2, -w * 0.98, -s * 0.66, -w * 0.5, -s * 0.78, -w * 0.3, -s * 0.62, w * 0.1, -s * 0.72, w * 0.36, -s * 0.5, w * 0.98, -s * 0.42, w, 2);
    else P = Quill.path(g => { g.moveTo(-w, 2); g.lineTo(-w * 0.98, -s * 0.66); g.quadraticCurveTo(-w * 0.9, -s * 0.98, 0, -s); g.quadraticCurveTo(w * 0.9, -s * 0.98, w * 0.98, -s * 0.66); g.lineTo(w, 2); g.closePath(); });
    if (k !== 1) { c.save(); c.translate(-w * 0.2, -1); Quill.fill(c, P, qMix(col, '#1f1a22', 0.55)); Quill.ink(c, P, 1.2, ink, { seed: 8 }); c.restore(); }
    Quill.form(c, P, col, { w: 1.5, ang: 1.4, seed: k + 2 });
    if (k === 0 || k === 3) Quill.ink(c, Quill.path(g => { g.moveTo(-w * 0.76, -2); g.lineTo(-w * 0.76, -s * 0.62); g.quadraticCurveTo(-w * 0.7, -s * 0.86, 0, -s * 0.88); g.quadraticCurveTo(w * 0.7, -s * 0.86, w * 0.76, -s * 0.62); g.lineTo(w * 0.76, -2); }), 0.8, rgbaOf(ink, 0.6), { seed: 4 });
    if (k === 3) for (const d of [-1, 1]) Quill.lines(c, [0, 1, 2, 3].map(i => [0, -s * 0.74 + i, d * w * (0.34 + i * 0.05), -s * (0.84 - i * 0.05), d * w * (0.6 - i * 0.06), -s * (0.74 - i * 0.05)]), 1, rgbaOf(ink, 0.8), { smooth: true, a: 0, b: 0.4 });
    if (k !== 1) { this.letters(c, words || 'R.I.P.', 0, -s * (k === 2 ? 0.36 : k === 3 ? 0.55 : 0.6), s * 0.22, rgbaOf(ink, 0.85), { under: 'rgba(244,240,224,0.35)' }); Quill.lines(c, [0.36, 0.26].map(q => [-w * 0.56, -s * q * (k === 2 ? 0.6 : 1), w * 0.5, -s * q * (k === 2 ? 0.6 : 1) + 0.4]), 0.9, rgbaOf(ink, 0.55), { wob: 0.4 }); }
    Quill.line(c, [w * R(0.2, 0.7), -s * 0.7, w * R(0, 0.5), -s * 0.5, w * R(0.3, 0.8), -s * 0.34], 1, ink, { a: 0, b: 0.8 }); c.fillStyle = 'rgba(112,128,70,0.75)'; c.beginPath(); for (let i = 0; i < s * 0.7; i++) { const X = R(-w, w), Y = R() < 0.6 ? -R(0, s * 0.18) : -s * R(0.7, 0.95) * (k === 2 ? 0.7 : 1); QB.leafTo(c, X, Y, R(1.6, 3.4), R(0, 6), 0.6); } c.save(); c.clip(); c.restore(); if (k !== 1) c.fill(); this.tufts(c, -w * 1.4, w * 1.4, 2, s * 0.26, k + 3);
  },
  // where one of them came out: a hole, the earth thrown up, a hand that is still looking for the rest
  openGrave(c, hand) {
    const E = this.soft(-34, 3, -26, -7, -12, -13, 2, -10, 10, -4, 22, 3), col = '#6b4630'; QB.shadow(c, 0, 2, 40, 0.36); const H = this.disc(20, 0, 22, 4.6); Quill.fill(c, H, '#1c1312'); Quill.ink(c, H, 1.3, this.INK); Quill.form(c, E, col, { w: 1.6, ang: 0.1, seed: 5 }); const R = Brush.rng(5); for (let i = 0; i < 13; i++) { const x = R(-32, 40), y = -Math.max(0, 10 - Math.abs(x + 10) * 0.42) * R(0.2, 1); QB.ball(c, x, y, R(1.4, 3.6), R.pick(['#7f583c', '#5a3a28', '#8c8578']), i); }
    if (hand) { const s = '#8fa07c', ar = this.tube([20, 2, 21, -8, 18, -16], u => 5.4 - u * 1.4); Quill.form(c, ar.P, s, { w: 1.2 }); for (const [a, l] of [[-2.5, 7], [-2.05, 8.6], [-1.6, 9], [-1.15, 8], [-0.3, 5.6]]) { const F = this.tube([18, -17, 18 + Math.cos(a) * l * 0.6, -17 + Math.sin(a) * l * 0.6, 18 + Math.cos(a + 0.25) * l, -17 + Math.sin(a + 0.25) * l], u => 2.3 - u * 0.7); Quill.form(c, F.P, s, { w: 0.9, shade: 0.3 }); } QB.beam(c, -20, 0, -15, -44, 3, '#7c5a3a', 3); this.iron(c, this.poly(-26, -2, -14, -2, -15, 8, -20, 12, -25, 8), '#77736e', { rust: 0.6, w: 1.1 }); }
    this.tufts(c, -40, -30, 3, 10, 2); this.tufts(c, 40, 50, 3, 10, 5);
  },
  // the graveyard's railings along f(x), a gate post with a stone ball at both ends; gone: [a, b] a gap where the gate hangs loose
  ironFence(c, x0, x1, f, gone) {
    const R = Brush.rng(7), col = '#4c4a4e', V = []; for (const h of [11, 33]) for (let x = x0; x < x1 - 1; x += 11) { if (gone && x + 11 > gone[0] && x < gone[1]) continue; this.rod(c, [x, f(x) - h, x + 11, f(x + 11) - h], 2.6, 2, col); }
    for (let x = x0; x <= x1; x += 11) { if (gone && x > gone[0] && x < gone[1]) continue; const y = f(x), l = 41 + R(-2, 3), a = R() < 0.14 ? R(-0.2, 0.2) : R(-0.02, 0.02); if (R() < 0.05) continue; this.rod(c, [x, y + 1, x + a * l, y - l], 2.3, x & 31, col); const P = this.poly(x + a * l - 3.4, y - l, x + a * l, y - l - 9.6, x + a * l + 3.4, y - l, x + a * l, y - l + 3); Quill.fill(c, P, col); Quill.ink(c, P, 0.9, '#1f1a1b'); V.push([x, y]); }
    if (gone) { for (const x of gone) { const y = f(x); QB.stones(c, x - 7, y - 54, 14, 56, '#8d8f8c', x & 31, { row: 9, moss: 1.5 }); Quill.ink(c, this.box(x - 7, y - 54, 14, 56), 1.5, '#2f2a2c'); Quill.form(c, this.round(x - 10, y - 60, 20, 7, 2), '#9c9d96', { w: 1.3 }); Quill.form(c, this.disc(x, y - 67, 7), '#9c9d96', { w: 1.3 }); }
      const [a] = gone, y = f(a); c.save(); c.translate(a + 8, y - 2); c.rotate(0.13); c.transform(0.66, 0, 0, 1, 0, 0); for (let x = 2; x < 42; x += 8) this.rod(c, [x, 0, x, -38 - Math.sin(x / 42 * 3.14) * 8], 2.3, x, col); for (const h of [-6, -30]) this.rod(c, [0, h, 42, h], 2.6, 3, col); c.restore(); }
  },
  /* ---------- the field ---------- */
  // corn from last summer, h high
  corn(c, h, seed = 1) {
    const R = Brush.rng(seed * 7 + 1), col = R.pick(['#a98a48', '#96793e', '#9c9150', '#b39655']), ln = R(-7, 7), st = QB.limb(c, [0, 1, ln * 0.2, -h * 0.4, ln, -h], 4, 2, col, seed, { gnarl: 0.6 });
    for (let i = 0; i < 7; i++) { const u = 0.1 + i * 0.125, s = i & 1 ? 1 : -1, x = ln * u * u, y = -h * u, l = h * R(0.26, 0.4), dr = R(0.3, 1), m = qMix(col, R() < 0.4 ? '#7a8148' : '#d6bb74', R(0.1, 0.6)), P = Quill.path(g => { g.moveTo(x, y); g.bezierCurveTo(x + s * l * 0.35, y - l * 0.42, x + s * l * 0.7, y - l * 0.3, x + s * l, y + l * 0.3 * dr); g.bezierCurveTo(x + s * l * 0.66, y - l * 0.12, x + s * l * 0.3, y - l * 0.2, x, y + h * 0.035); g.closePath(); }); Quill.fill(c, P, m); Quill.line(c, [x, y + 1, x + s * l * 0.4, y - l * 0.27, x + s * l * 0.96, y + l * 0.26 * dr], 0.7, 'rgba(70,48,28,0.6)', { smooth: true }); Quill.ink(c, P, 0.9, this.ink(m), { seed: i, wob: 0.2 }); }
    if (seed % 3) { const y = -h * 0.52, P = this.soft(3, y + 5, 2, y - 5, 6, y - 13, 10, -h * 0.5 - 6, 9, y + 3); Quill.form(c, P, '#d7a53c', { w: 1, shade: 0.35 }); Quill.lines(c, [[4, y + 2, 7, y - 10], [6.4, y + 3, 9, y - 8]], 0.7, 'rgba(100,60,20,0.6)'); const H = this.soft(1, y + 8, 0, y - 2, 4, y - 3, 7, y + 6); Quill.form(c, H, '#b9a766', { w: 0.9, shade: 0.3 }); }
    const T0 = []; for (let i = -3; i <= 3; i++) T0.push([ln, -h + 2, ln + i * 2.4, -h - 7, ln + i * 5, -h - 13 + Math.abs(i) * 2.6]); Quill.lines(c, T0, 1.3, '#c8a75c', { smooth: true, a: 0, b: 0.5, seed });
  },
  // the scarecrow: a coat on a cross of poles, straw at the cuffs, a sack for a head, a crow that isn't scared
  scarecrow(c) {
    QB.shadow(c, 0, 2, 16, 0.3); QB.beam(c, 0, 4, 1, -112, 6, '#7a5b3e', 3); QB.beam(c, -47, -79, 47, -76, 5, '#7a5b3e', 5); for (const s of [-1, 1]) this.straw(c, s * 48 - 5, -86, 10, 14, 15, s + 4); this.straw(c, -15, -34, 28, 9, 26, 7);
    const coat = '#59606a', P = this.poly(-14, -90, -45, -86, -46, -70, -22, -67, -19, -40, -24, -26, -12, -30, -4, -24, 5, -31, 15, -25, 23, -30, 18, -44, 21, -66, 46, -67, 45, -84, 14, -89); Quill.form(c, P, coat, { w: 1.7, ang: 1.5, turn: 0.3, seed: 4 }); Quill.lines(c, [[0, -88, 1, -28], [-14, -86, -5, -70, 0, -62], [14, -86, 6, -70, 1, -62]], 1.4, this.ink(coat), { a: 0, b: 0.2 }); Quill.lines(c, [[-30, -84, -26, -70], [-19, -62, -13, -44, -17, -32], [30, -82, 26, -70], [16, -60, 11, -44, 14, -32], [-8, -56, -7, -40]], 1, rgbaOf(this.ink(coat), 0.8), { smooth: true }); this.rivets(c, [[3, -56], [3.4, -47], [3.6, -38]], 1.3, '#b99a5a');
    for (const [x, y, w, h, m] of [[-15, -54, 10, 10, '#8a4a36'], [9, -44, 8, 9, '#a08a56']]) { const q = this.poly(x, y, x + w, y - 1, x + w + 1, y + h, x - 1, y + h + 1); Quill.form(c, q, m, { w: 1 }); Quill.lines(c, [[x + 1, y - 2, x + 1, y + 2], [x + w * 0.5, y - 2, x + w * 0.5, y + 2], [x + w - 2, y - 3, x + w - 2, y + 1], [x + 2, y + h - 1, x + 2, y + h + 3], [x + w - 1, y + h - 1, x + w - 1, y + h + 2]], 0.9, '#e2d2a8', { a: 0, b: 0 }); }
    const S = this.soft(-13, -100, -12, -112, 0, -119, 12, -112, 13, -100, 7, -91, -7, -91); Quill.form(c, S, '#bfa36e', { w: 1.6, seed: 6 }); Quill.lines(c, [[-9, -92, 9, -92]], 2.4, '#7c5a36', { a: 0, b: 0 }); for (const s of [-1, 1]) { Quill.lines(c, [[s * 5 - 2.4, -106, s * 5 + 2.4, -101.6], [s * 5 + 2.4, -106, s * 5 - 2.4, -101.6]], 1.6, '#2f2320', { a: 0, b: 0 }); } Quill.line(c, [-8, -96, -3, -94.6, 3, -95.4, 8, -97.4], 1.4, '#2f2320', { smooth: true }); Quill.lines(c, [-6, -2, 2, 6].map(x => [x, -97.6, x + 0.4, -93.4]), 0.9, '#2f2320', { a: 0, b: 0 }); this.straw(c, -14, -95, 27, 5, 16, 9);
    Quill.form(c, this.soft(-25, -110, -10, -114, 10, -115, 25, -112, 12, -107, -12, -106), '#8a7048', { w: 1.4 }); Quill.form(c, this.soft(-12, -112, -11, -126, -2, -131, 9, -127, 12, -113, 0, -110), '#967a4e', { w: 1.5 }); Quill.line(c, [-12, -114, 0, -112, 12, -115], 3.4, '#6d3a30', { smooth: true, a: 0, b: 0 }); Quill.lines(c, [[4, -128, 9, -134], [7, -126, 13, -130]], 1.1, '#c9a24c');
    // the crow on his arm
    const K = this.soft(26, -80, 30, -90, 37, -95, 43, -91, 41, -84, 34, -78, 22, -72); Quill.form(c, K, '#35333c', { w: 1.2 }); Quill.fill(c, this.poly(42, -92, 50, -90, 42, -88.6), '#b9935a'); Quill.ink(c, this.poly(42, -92, 50, -90, 42, -88.6), 0.8, this.INK); c.fillStyle = '#e8d9b0'; c.beginPath(); c.arc(39.4, -91, 1, 0, 6.3); c.fill();
  },
  // a board on a leaning post
  board(c, words, w, h) {
    QB.shadow(c, 0, 2, 12, 0.3); QB.beam(c, 0, 4, -2, -h - 14, 6, '#7a5b3e', 4); c.save(); c.translate(-1, -h); c.rotate(-0.06); const n = words.length; QB.boards(c, -w / 2, -11 * n, w, 13 * n + 4, '#a5845a', 9, { row: 13, nails: 1 }); Quill.ink(c, this.box(-w / 2, -11 * n, w, 13 * n + 4), 1.6, '#3a2820', { seed: 4 }); words.forEach((q, i) => this.letters(c, q[0], 0, -11 * n + 10 + i * 14, q[1], '#5a2a24')); c.restore(); this.tufts(c, -14, 14, 3, 13, 4);
  },
});
