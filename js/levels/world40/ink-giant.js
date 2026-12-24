/* Pip & Bo - World 40 Colossus March: GT, the Iron Colossus itself, limb by limb (ink-kit.js, ink-iron.js).
   One giant all the way through: weathered grey iron over a warm riveted frame, brass at the joints, copper pipes, rust where the
   rain runs, small doors, ladders and signs where Tick & Sons went about their work. All pictures are kept (IW.sp).
     GT.foot(k)     a boot, 594 x 248 (heel at 0, sole at 0, toe to the right). k: 0 the left one, 1 the right one with the chain
     GT.shin()      what stands on it: the ankle's middle is its origin (172, -212 on the foot), it goes on up out of the picture */
'use strict';

const GT = {
  // the lames over the instep: overlapping plates that slide over each other as the foot bends
  lame(c, x0, y0, x1, y1, h, col, sd) { // from its foot (x0, y0) over to (x1, y1)
    const P = IW.path(g => { g.moveTo(x0, y0); g.bezierCurveTo(x0 + 4, y0 - h * 0.7, x1 - 26, y1 - 8, x1, y1); g.lineTo(x1 + 24, y1 + 16); g.bezierCurveTo(x1 + 6, y1 + 26, x0 + 62, y0 - h * 0.5, x0 + 62, y0); g.closePath(); });
    IR.plate(c, P, col, { riv: 15, r: 2, in: 7, seed: sd, d: 10, k: 0.4, rust: 0.5 }); return P;
  },
  foot(k) { return IW.sp('foot' + k, 700, 330, 56, 300, c => this.paintFoot(c, k), 1.35); },
  paintFoot(c, k) {
      const I = IR.col, warm = '#8d8579', R = Brush.rng(5 + k);
      // the far side of the sole and the dark under the plates
      IR.pipe(c, [34, -30, 40, -150, 120, -196], 20, I.copper, { seed: 3, at: [0.4] });
      // the heel: a tall counter with the chain's eye bolt at its back
      const heel = IW.path(g => { g.moveTo(4, -24); g.bezierCurveTo(-10, -90, 6, -150, 44, -178); g.bezierCurveTo(90, -206, 150, -196, 176, -160); g.lineTo(206, -24); g.closePath(); });
      IR.plate(c, heel, '#7f8688', { riv: 17, r: 2.3, in: 9, seed: 11 + k, d: 26, rust: 0.8, len: 24 });
      // the eye bolt
      const eb = IW.box(-14, -62, 26, 40, 4); IR.plate(c, eb, I.dark, { riv: 0, seed: 4, d: 6 }); const eye = Quill.path(g => { g.ellipse(-22, -40, 17, 17, 0, 0, 6.2832); g.moveTo(-13, -40); g.ellipse(-22, -40, 9, 9, 0, 6.2832, 0, true); }); IW.body(c, eye); IW.wash(c, eye, I.brass, { bloom: 0 }); IW.shadow(c, eye, '#4a3020', { d: 6, a: 0.6 }); IW.pen(c, eye, 1.9, { seed: 6 });
      // the instep, lame over lame from the ankle down to the toe
      const L = [[196, -30, 226, -212, 150, warm], [250, -28, 292, -190, 140, I.iron], [306, -26, 352, -164, 124, warm], [360, -26, 408, -140, 104, I.iron]];
      const inst = IW.path(g => { g.moveTo(150, -26); g.lineTo(190, -206); g.bezierCurveTo(280, -206, 380, -160, 452, -120); g.lineTo(480, -26); g.closePath(); }); IW.body(c, inst); IW.wash(c, inst, '#4d4c58', { seed: 9 }); IW.pen(c, inst, 2, { seed: 9 });
      for (let i = 3; i >= 0; i--) { const q = L[i], P = IW.path(g => { const [x0, y0, x1, y1] = q; g.moveTo(x0 - 26, y0); g.bezierCurveTo(x0 - 30, y0 - 92, x1 - 58, y1 + 22, x1 - 18, y1 + 1); g.bezierCurveTo(x1 + 14, y1 + 2, x1 + 40, y1 + 12, x1 + 64, y1 + 27); g.bezierCurveTo(x1 + 34, y1 + 52, x0 + 56, y0 - 70, x0 + 56, y0); g.closePath(); }); c.save(); c.translate(3, 0); const z = IW.over(c, P.box(), 8); z.translate(7, 3); Quill.fill(z, P, 'rgba(26,20,36,0.5)'); z._lay(1); c.restore(); IR.plate(c, P, q[5], { riv: 15, r: 2.1, in: 7.5, seed: 20 + i + k * 7, d: 13, rust: 0.6, len: 20 }); }
      // the toe cap, scuffed bright at the front
      const toe = IW.path(g => { g.moveTo(404, -24); g.bezierCurveTo(396, -104, 440, -156, 498, -146); g.bezierCurveTo(566, -134, 604, -84, 592, -24); g.closePath(); });
      IR.plate(c, toe, '#9a8f7e', { riv: 16, r: 2.4, in: 10, seed: 33 + k, d: 30, rust: 0.9, len: 26, mark: g => { const b = IW.path(q => { q.moveTo(512, -150); q.bezierCurveTo(566, -132, 600, -84, 596, -20); q.lineTo(560, -20); q.bezierCurveTo(566, -80, 548, -118, 500, -138); q.closePath(); }); IW.wash(g, b, '#d9d2bd', { a: 0.75, seed: 4, bloom: 2 }); } });
      const cap = IW.path(g => { g.moveTo(470, -147); g.bezierCurveTo(486, -110, 490, -60, 484, -26); g.lineTo(500, -26); g.bezierCurveTo(508, -64, 506, -112, 488, -149); g.closePath(); }); IR.plate(c, cap, I.brass, { riv: 0, seed: 5, d: 5, rust: 0 }); IR.row(c, 481, -136, 493, -36, 15, 1.9, I.brass);
      IW.white(c, [[520, -128, 556, -104, 574, -72], [560, -96, 578, -66]], 2.6, 0.75, { smooth: true });
      // somebody's mooring rings, a small door, a gauge, a sign
      IR.hatchway(c, 92, -122, 52, 66, '#8f8a80', { seed: 7, wheel: k ? I.green : I.red }); IR.ladder(c, 74, -168, -26, 16, '#5a5f68', 3);
      IR.gauge(c, 170, -52, 14, { needle: 0.3 + k * 0.3, seed: 3 });
      IR.pipe(c, [178, -30, 230, -48, 300, -44, 380, -52, 430, -40], 9, I.copper, { seed: 8, at: [0.25, 0.5, 0.75] });
      IR.sign(c, 548, -56, 60, 34, [k ? 'RIGHT' : 'LEFT'], { rot: 0.03, seed: 3 + k, col: '#e8d9b0', ink: '#2f4a50' }); IR.sign(c, 306, -84, 66, 30, k ? ['MIND THE', 'HEEL'] : ['TICK & SONS', 'giants to order'], { rot: -0.05, seed: 8, small: !k });
      // the sole: a slab with an iron tyre and treads
      const sole = IW.path(g => { g.moveTo(-2, -30); g.lineTo(560, -30); g.bezierCurveTo(590, -34, 606, -30, 606, -18); g.bezierCurveTo(604, -8, 592, -3, 582, 0); g.lineTo(4, 0); g.bezierCurveTo(-8, -4, -8, -24, -2, -30); g.closePath(); });
      IR.plate(c, sole, '#5d5a5c', { riv: 0, seed: 14, d: 10, rust: 0.8, shade: 0.7, k: 0.55, len: 16 }); IW.white(c, [[8, -27, 300, -26.4, 560, -27]], 1.6, 0.6); IR.row(c, 10, -20, 590, -20, 22, 2.2, I.warm, 6);
      const T1 = []; for (let x = 16; x < 584; x += 27) T1.push([x, -13, x - 2, -1], [x + 12, -13, x + 10, -1]); IW.lines(c, T1, 2, IW.INK, { wob: 0.4 });
      // sand caught on the ledges, stones in the tread, and a bush it trod on a while ago
      for (const [x, y, w] of [[214, -31, 50], [330, -31, 40], [430, -30, 34], [120, -31, 44], [560, -31, 28]]) { const P = IW.path(g => { g.moveTo(x - w / 2, y + 2); g.quadraticCurveTo(x - w * 0.2, y - 7, x, y - 6); g.quadraticCurveTo(x + w * 0.3, y - 5, x + w / 2, y + 2); g.closePath(); }); IW.body(c, P); IW.wash(c, P, IW.C.sand, { bloom: 0 }); IW.pen(c, P, 0.9, { seed: x }); } IW.spatter(c, 300, -34, 260, 60, IW.a('#c79055', 0.6), 4, 1.1);
      if (k) { c.save(); c.translate(262, -2); c.rotate(-0.5); IR.sign(c, -20, -7, 46, 15, ['OASIS 2 m'], { riv: 0, seed: 2, col: '#c9a26a', ink: '#4a2f20' }); c.restore(); }
  },
  shin() { return IW.sp('shin', 330, 560, 160, 470, c => this.paintShin(c), 1.35); },
  paintShin(c) {
    const I = IR.col; // two ram rods behind, the post, the greave in front, the ball of the ankle
    for (const [x, w, a] of [[-86, 26, 0.02], [84, 26, -0.03]]) { c.save(); c.translate(x, 0); c.rotate(a); IR.cyl(c, -w * 0.28, -200, w * 0.56, 262, '#c9c6b8', { seed: 4, rust: 0.2 }); IR.cyl(c, -w / 2, -480, w, 320, I.brass, { seed: 5, bands: [30, 160, 300], rust: 0.3 }); c.restore(); }
    IR.cyl(c, -44, -480, 88, 470, '#747b80', { seed: 7, bands: [90, 250, 420], bw: 16, rust: 1 }); IR.pipe(c, [36, -480, 40, -330, 62, -250, 58, -120, 34, -40], 13, I.copper, { seed: 9, at: [0.3, 0.6] });
    const gr = IW.path(g => { g.moveTo(-60, -480); g.bezierCurveTo(-78, -330, -70, -190, -48, -96); g.quadraticCurveTo(0, -70, 34, -100); g.bezierCurveTo(46, -200, 50, -340, 44, -480); g.closePath(); }); { const z = IW.over(c, gr.box(), 10); z.translate(8, 6); Quill.fill(z, gr, 'rgba(26,20,36,0.45)'); z._lay(1); }
    IR.plate(c, gr, '#8a9091', { riv: 18, r: 2.4, in: 10, seed: 21, d: 24, rust: 1.1, len: 26 }); IR.ladder(c, -8, -470, -120, 18, '#565c66', 5); IR.sign(c, -6, -214, 62, 26, ['NO CLIMBING'], { seed: 6, rot: 0.04 }); IR.porthole(c, -24, -300, 10, '#f0b448', { seed: 3 });
    const B = IW.ell(0, 0, 58); IR.plate(c, B, I.brass, { riv: 0, seed: 31, d: 26, rust: 0.5 }); IR.rim(c, IW.ell(0, 0, 58), 9, 17, 2.4, I.brass); IR.boltHead(c, 0, 0, 19, I.iron, 0.2); IW.white(c, [[14, -48, 36, -36, 46, -20]], 2.6, 0.8, { smooth: true });
  },

  // ----- the arms. A fist stands on its knuckles at (0, 0): 124 wide, 90 high, what stands on it stands at y -90; `side` is where the
  // forearm comes from. style 0 the giant's own iron, 1 a spare in red lead
  STYLE: [{ a: '#868b93', b: '#8f8578', c: '#6b6a78' }, { a: '#b0604a', b: '#a87a5c', c: '#74505a' }],
  fist(side, k = 0) { return IW.sp('fist' + side + k, 190, 160, 95, 128, c => { if (side < 0) { c.save(); c.scale(-1, 1); } this.paintFist(c, k, side < 0); if (side < 0) c.restore(); }, 1.35); },
  paintFist(c, k = 0, flip = false) { // painted with the arm on the right
    const S = this.STYLE[k], I = IR.col; // the cuff
    IR.plate(c, IW.poly([34, -96, 74, -104, 80, -34, 44, -30]), I.brass, { riv: 13, r: 1.9, in: 7, seed: 3, d: 9, rust: 0.4 });
    // the back of the hand: a plate from the knuckles to the wrist, its top is where they run
    const B = IW.path(g => { g.moveTo(-50, -52); g.bezierCurveTo(-54, -80, -44, -91, -28, -91); g.lineTo(44, -91); g.quadraticCurveTo(56, -88, 56, -70); g.lineTo(54, -20); g.quadraticCurveTo(50, -8, 36, -8); g.lineTo(-30, -8); g.closePath(); }); IR.plate(c, B, S.a, { riv: 0, seed: 5 + k, d: 18, rust: 0.7, len: 18 });
    // four fingers side by side, knuckles to the ground: three joints each, the far ones first
    for (let i = 3; i >= 0; i--) { const x = -56 + i * 23, u = i % 2 ? 1 : 0; const f = (q, col, sd) => { const P = IW.path(q); IR.plate(c, P, col, { riv: 0, seed: sd, d: 6, rust: 0.5, w: 2 }); }; f(g => { g.moveTo(x - 1, -60); g.quadraticCurveTo(x - 4, -76, x + 11, -77); g.quadraticCurveTo(x + 25, -76, x + 23, -60); g.lineTo(x + 22, -34); g.lineTo(x, -34); g.closePath(); }, i % 2 ? S.b : S.a, 20 + i); f(g => { g.moveTo(x - 2, -36); g.lineTo(x + 24, -36); g.lineTo(x + 23, -8); g.quadraticCurveTo(x + 21, 2 - u, x + 11, 2 - u); g.quadraticCurveTo(x, 2 - u, x - 1, -8); g.closePath(); }, i % 2 ? S.a : S.b, 30 + i); const K = IW.ell(x + 11, -35, 7.4, 7); IW.thing(c, K, I.brass, { w: 1.5, d: 3 }); IR.rivets(c, [x + 11, -35], 2.2, I.iron); IW.white(c, [[x + 6, -73, x + 17, -72.5]], 1.5, 0.75); }
    // the thumb lies across them
    const T1 = IW.path(g => { g.moveTo(40, -58); g.bezierCurveTo(20, -66, -8, -62, -22, -50); g.bezierCurveTo(-34, -40, -30, -24, -16, -24); g.bezierCurveTo(4, -26, 22, -30, 44, -26); g.closePath(); }); IR.plate(c, T1, S.b, { riv: 0, seed: 41, d: 9, rust: 0.6, w: 2.2 }); IW.lines(c, [[8, -61, 5, -44, 8, -28], [13, -62, 10, -44, 13, -28]], 1.6, IW.INK, { smooth: true }); const N = IW.path(g => { g.moveTo(-24, -44); g.quadraticCurveTo(-30, -34, -20, -30); g.quadraticCurveTo(-10, -34, -12, -46); g.closePath(); }); IW.thing(c, N, '#d9d2bd', { w: 1.3, d: 3 }); IR.boltHead(c, 38, -42, 8, I.brass);
    IW.white(c, [[-36, -88, 38, -88.4]], 2, 0.8); IR.row(c, -30, -83, 42, -83, 15, 1.8, S.a);
    c.save(); if (flip) c.scale(-1, 1); c.save(); c.translate(flip ? -10 : 10, -12); c.fillStyle = 'rgba(246,232,196,0.9)'; c.textAlign = 'center'; c.font = '700 11px "Almendra", serif'; if (k) c.fillText('SPARE', 0, 0); c.restore(); c.restore();
  },
  // the forearm along a line l long from the back of the hand (0, 0) to the elbow (l, 0); its top is that line
  // (kept in a few lengths and stretched the last little bit)
  armLen: l => clamp(Math.round(l / 32) * 32, 32, 320),
  forearm(l, k = 0) { const n = this.armLen(l); return IW.sp('forearm' + n + '_' + k, n + 60, 110, 30, 20, c => { const S = this.STYLE[k], I = IR.col; IR.pipe(c, [0, 62, n * 0.3, 74, n * 0.7, 72, n, 58], 9, I.copper, { seed: 4, at: [0.5] }); IR.cyl(c, -4, 44, n + 8, 16, '#c9c6b8', { lie: true, seed: 3, rust: 0.2 }); const P = IW.path(g => { g.moveTo(-10, 0); g.lineTo(n + 10, 0); g.lineTo(n + 12, 42); g.quadraticCurveTo(n * 0.5, 64, -8, 46); g.closePath(); }); IR.plate(c, P, S.a, { riv: 17, r: 2.1, in: 8, seed: 8 + k, d: 16, rust: 0.9, len: 18 }); for (const u of n > 170 ? [0.3, 0.72] : [0.5]) IR.plate(c, IW.poly([n * u - 9, -3, n * u + 9, -3, n * u + 8, 57, n * u - 8, 57]), I.brass, { riv: 0, seed: n * u | 0, d: 5, rust: 0.4, w: 1.9 }); IW.white(c, [[4, 2.2, n * 0.4, 2], [n * 0.5, 2.2, n - 4, 2]], 1.8, 0.8); if (n > 170) { IR.hatchway(c, n * 0.4, 14, 40, 28, '#8f8a80', { seed: 3 }); IR.gauge(c, n * 0.52 + 24, 27, 9, { needle: 0.4, seed: 6 }); } }, 1.3); },
  // the elbow: a brass drum with a flat step on it, 80 wide, the step's middle is (0, 0)
  elbow() { return IW.sp('elbow', 130, 130, 65, 24, c => { const D = IW.ell(0, 44, 46, 46); IR.plate(c, D, IR.col.brass, { riv: 16, r: 2.4, in: 9, seed: 4, d: 20, rust: 0.6 }); IR.boltHead(c, 0, 46, 16, IR.col.iron, 0.3); const P = IW.box(-41, 0, 82, 13, 3); IR.plate(c, P, IR.col.dark, { riv: 13, r: 1.6, in: 6, seed: 5, d: 4, w: 2, rust: 0.5 }); IW.white(c, [[-36, 1.8, 34, 1.6]], 1.5, 0.8); }, 1.3); },
  // the pin that holds the elbow together: a gold ring on a bolt. It comes out by a third for each pull
  pin() { return IW.sp('elbowpin', 44, 96, 22, 40, c => { IR.cyl(c, -5, -10, 10, 60, '#d9d5c6', { seed: 2, rust: 0, r: 1 }); IW.lines(c, [0, 1, 2, 3].map(i => [-5, 2 + i * 9, 5, -1 + i * 9]), 1.2, IW.a(IW.INK, 0.8)); const E = Quill.path(g => { g.ellipse(0, -22, 14, 14, 0, 0, 6.2832); g.moveTo(7.6, -22); g.ellipse(0, -22, 7.6, 7.6, 0, 6.2832, 0, true); }); IW.body(c, E); IW.wash(c, E, '#f2b632', { bloom: 0, rim: 0.6 }); IW.shadow(c, E, '#8a4a18', { d: 5, a: 0.6 }); IW.pen(c, E, 1.9, {}); IW.white(c, [[3, -34, 10, -29]], 1.8, 0.9); }, 1.4); },
  // the upper arm: a ram that slides in a sleeve, from the elbow (x0, y0) up to the shoulder (x1, y1)
  ramRod() { return IW.sp('armrod', 640, 40, 10, 20, c => { IR.cyl(c, 0, -13, 620, 26, '#cbc8ba', { lie: true, seed: 5, rust: 0.2, r: 2 }); IW.lines(c, Array.from({ length: 15 }, (_, i) => [30 + i * 40, -12, 33 + i * 40, 0, 30 + i * 40, 12]), 1, IW.a(IW.INK, 0.45), { smooth: true }); }, 1.1); },
  sleeve(k = 0) { return IW.sp('armsleeve' + k, 230, 92, 10, 46, c => { const S = this.STYLE[k]; IR.cyl(c, 0, -31, 210, 62, S.a, { lie: true, seed: 6 + k, rust: 1 }); for (const x of [2, 96, 196]) { const P = IW.box(x - 4, -36, 16, 72, 3); IR.plate(c, P, IR.col.brass, { riv: 0, seed: x, d: 5, w: 1.9, rust: 0.4 }); IR.row(c, x + 4, -30, x + 4, 30, 12, 1.7, IR.col.brass); } if (!k) IR.gauge(c, 54, 0, 14, { needle: 0.6, seed: 3 }); }, 1.2); },
  pauldron(k = 0) { return IW.sp('pauldron' + k, 300, 280, 150, 140, c => { const P = IW.ell(0, 0, 128, 118), S = this.STYLE[k]; IR.plate(c, P, S.b, { riv: 21, r: 3, in: 11, seed: 7, d: 40, rust: 1 }); IR.plate(c, IW.ell(2, 0, 88, 80), S.a, { riv: 18, r: 2.4, in: 9, seed: 8, d: 26, rust: 0.8 }); IR.boltHead(c, 2, 0, 32, IR.col.brass, 0.4); }, 1.2); },
  upper(x0, y0, x1, y1, k = 0) { const a = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0); ctx.save(); ctx.translate(x1, y1); ctx.rotate(a + Math.PI); ctx.beginPath(); ctx.rect(-10, -60, l + 14, 120); ctx.clip(); IW.put(this.ramRod(), Math.min(0, l - 620), 0); IW.put(this.sleeve(k), 20, 0); ctx.restore(); },
  // a whole arm: knuckles (fx, fy), elbow step (ex, ey), shoulder (sx, sy). The forearm's top runs from the back of the hand to the step
  arm(fx, fy, ex, ey, sx, sy, side, k = 0, o = {}) { const ax = fx + side * 50, ay = fy - 90, bx = o.to ? o.to[0] : ex - side * 40, by = o.to ? o.to[1] : ey, a = Math.atan2(by - ay, bx - ax), l = Math.hypot(bx - ax, by - ay); this.upper(ex + side * 26, ey + 40, sx, sy, k); ctx.save(); ctx.translate(ax, ay); ctx.rotate(side > 0 ? a : a + Math.PI); ctx.scale(side, 1); IW.put(this.forearm(l, k), 0, 0, 0, l / this.armLen(l), 1); ctx.restore(); IW.put(this.fist(side, k), fx, fy, o.rot || 0); if (!o.to) IW.put(this.elbow(), ex, ey); else IW.put(this.elbow(), ex, ey, 0, 0.9); },

  // ----- the head: an iron helmet with one lantern eye. The eye's middle is (0, 0)
  head() { return IW.sp('head', 460, 520, 230, 300, c => { const I = IR.col; // neck, ears, helmet
    IR.cyl(c, -92, 96, 184, 116, '#5c5a68', { seed: 3, bands: [16, 46, 76, 104], bw: 15, bcol: '#7a7680', rust: 1 }); for (const s of [-1, 1]) { IR.cyl(c, s > 0 ? 168 : -206, -60, 38, 92, I.brass, { seed: 5 + s, lie: true, rust: 0.5 }); IR.plate(c, IW.ell(s * 200, -14, 16, 52), '#8f8578', { riv: 14, r: 2, in: 7, seed: 9 + s, d: 8 }); }
    const H1 = IW.path(g => { g.moveTo(-170, 40); g.bezierCurveTo(-196, -120, -130, -238, 0, -240); g.bezierCurveTo(130, -238, 196, -120, 170, 40); g.bezierCurveTo(164, 96, 120, 124, 96, 130); g.lineTo(-96, 130); g.bezierCurveTo(-120, 124, -164, 96, -170, 40); g.closePath(); }); IR.plate(c, H1, '#8a8c93', { riv: 22, r: 3, in: 12, seed: 12, d: 54, rust: 0.9, len: 26 });
    const g = Quill.cut(c, H1); IW.lines(g, [[-184, -84, -90, -98, 0, -102, 90, -98, 184, -84], [-60, -240, -76, -160, -78, -99], [60, -240, 76, -160, 78, -99]], 2, IW.INK, { smooth: true }); IR.row(g, -160, -78, 160, -78, 20, 2.4, I.iron); Quill.glue(g); // brow, jaw
    IR.plate(c, IW.path(q => { q.moveTo(-126, -46); q.quadraticCurveTo(0, -98, 126, -46); q.lineTo(118, -22); q.quadraticCurveTo(0, -72, -118, -22); q.closePath(); }), '#a08c70', { riv: 17, r: 2.3, in: 8, seed: 14, d: 9, rust: 0.5 }); const M = IW.path(q => { q.moveTo(-88, 62); q.quadraticCurveTo(0, 48, 88, 62); q.lineTo(76, 112); q.quadraticCurveTo(0, 122, -76, 112); q.closePath(); }); IW.body(c, M); IW.wash(c, M, '#3a2a30', { to: '#c8602e', dir: [0, 50, 0, 124], bloom: 0 }); const m = Quill.cut(c, M); for (let i = 0; i < 11; i++) { const x = -80 + i * 16; IR.cyl(m, x - 4, 44, 8, 84, '#8f8a82', { seed: i, rust: 0.5, r: 1 }); } Quill.glue(m); IW.pen(c, M, 2.8, {}); IR.rim(c, IW.path(q => { q.moveTo(-98, 54); q.quadraticCurveTo(0, 38, 98, 54); q.lineTo(84, 120); q.quadraticCurveTo(0, 131, -84, 120); q.closePath(); }), 1, 22, 2.4, I.brass);
    // the lantern: a deep brass ring
    const E = IW.ell(0, 0, 58, 56); IR.plate(c, E, I.brass, { riv: 15, r: 2.4, in: 8, seed: 16, d: 16, rust: 0.4 }); Quill.fill(c, IW.ell(0, 0, 43, 41), '#4a2c20'); IW.pen(c, IW.ell(0, 0, 43, 41), 2.2, {}); IR.sign(c, 122, 22, 44, 20, ['No. 1'], { rot: 0.1, seed: 9, chip: 0, riv: 0 }); IR.pipe(c, [-150, 60, -132, 20, -140, -40, -120, -90], 10, I.copper, { seed: 4 }); IW.white(c, [[60, -224, 116, -178, 150, -112]], 4, 0.6, { smooth: true });
  }, 1.25); },
  lens(k) { return IW.sp('lens' + k, 90, 90, 45, 45, c => { const P = IW.ell(0, 0, 40, 38); Quill.fill(c, P, ['#ffcf62', '#f0803c', '#8a7a62'][k]); IW.wash(c, P, ['#ffdf8a', '#f59a50', '#a5947a'][k], { bloom: 0, rim: 1.4 }); for (const r of [30, 20, 10]) Quill.ink(c, IW.ell(0, 0, r, r * 0.95), 1, 'rgba(110,56,20,0.55)', { even: true }); const F = IW.ell(0, 0, 13); Quill.fill(c, F, k === 2 ? '#c4b290' : '#fff8df'); IW.white(c, [[10, -28, 24, -18, 29, -4]], 4, 0.9, { smooth: true }); IW.pen(c, P, 2, {}); }, 1.3); },
  lid(up) { return IW.sp('eyelid' + (up ? 1 : 0), 110, 60, 55, up ? 48 : 12, c => { const P = IW.path(g => { if (up) { g.moveTo(-45, 0); g.bezierCurveTo(-42, -30, -22, -44, 0, -44); g.bezierCurveTo(22, -44, 42, -30, 45, 0); g.closePath(); } else { g.moveTo(-45, 0); g.bezierCurveTo(-42, 30, -22, 42, 0, 42); g.bezierCurveTo(22, 42, 42, 30, 45, 0); g.closePath(); } }); IR.plate(c, P, '#9a7b52', { riv: 0, seed: 3, d: 8, rust: 0.4 }); IW.lines(c, [[-44, up ? -4 : 4, 44, up ? -4 : 4]], 1.2); }, 1.3); },
  // the whole head at (x, y): lx, ly where it looks (-1..1), shut 0..1, k which light, rot
  face(x, y, lx, ly, shut, k = 0, rot = 0) { if (Quill.scouting) { this.lens(0); this.lens(1); this.lens(2); this.lid(0); this.lid(1); } ctx.save(); ctx.translate(x, y); ctx.rotate(rot); IW.put(this.head(), 0, 0); ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 43, 41, 0, 0, 6.3); ctx.clip(); IW.put(this.lens(k), lx * 7, ly * 6); IW.put(this.lid(true), 0, -34 + shut * 28); IW.put(this.lid(false), 0, 36 - shut * 26); ctx.restore(); ctx.restore(); },
};
