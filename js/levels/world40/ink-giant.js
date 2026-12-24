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
  foot(k) {
    return IW.sp('foot' + k, 700, 330, 56, 300, c => {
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
    }, 1.35);
  },
  shin() {
    return IW.sp('shin', 330, 520, 160, 470, c => {
      const I = IR.col; // two ram rods behind, the post, the greave in front, the ball of the ankle
      for (const [x, w, a] of [[-86, 26, 0.02], [84, 26, -0.03]]) { c.save(); c.translate(x, 0); c.rotate(a); IR.cyl(c, -w * 0.28, -200, w * 0.56, 190, '#c9c6b8', { seed: 4, rust: 0.2 }); IR.cyl(c, -w / 2, -480, w, 320, I.brass, { seed: 5, bands: [30, 160, 300], rust: 0.3 }); IR.boltHead(c, 0, -8, 11, I.dark); c.restore(); }
      IR.cyl(c, -44, -480, 88, 470, '#747b80', { seed: 7, bands: [90, 250, 420], bw: 16, rust: 1 }); IR.pipe(c, [36, -480, 40, -330, 62, -250, 58, -120, 34, -40], 13, I.copper, { seed: 9, at: [0.3, 0.6] });
      const gr = IW.path(g => { g.moveTo(-60, -480); g.bezierCurveTo(-78, -330, -70, -190, -48, -96); g.quadraticCurveTo(0, -70, 34, -100); g.bezierCurveTo(46, -200, 50, -340, 44, -480); g.closePath(); }); { const z = IW.over(c, gr.box(), 10); z.translate(8, 6); Quill.fill(z, gr, 'rgba(26,20,36,0.45)'); z._lay(1); }
      IR.plate(c, gr, '#8a9091', { riv: 18, r: 2.4, in: 10, seed: 21, d: 24, rust: 1.1, len: 26 }); IR.ladder(c, -8, -470, -120, 18, '#565c66', 5); IR.sign(c, -6, -214, 62, 26, ['NO CLIMBING'], { seed: 6, rot: 0.04 }); IR.porthole(c, -24, -300, 10, '#f0b448', { seed: 3 });
      const B = IW.ell(0, 0, 58); IR.plate(c, B, I.brass, { riv: 0, seed: 31, d: 26, rust: 0.5 }); IR.rim(c, IW.ell(0, 0, 58), 9, 17, 2.4, I.brass); IR.boltHead(c, 0, 0, 19, I.iron, 0.2); IW.white(c, [[14, -48, 36, -36, 46, -20]], 2.6, 0.8, { smooth: true });
    }, 1.35);
  },
};
