/* Pip & Bo - The scenery of World 40's loading screen (js/loading.js; loadScene in 40-1's definition): the desert of its first
   part, in the same ink and watercolour (js/levels/world40/ink-chase.js), with a boot of the giant between two dunes. */
'use strict';

Backdrop.scene('ironmarch', {
  sky(c, w, h) { ICH.sky(c, w, h); },
  layers: [
    { par: 0.03, w: 1.5, paint(c, w, h, R, p) { for (const [x, y, s, sd] of [[190, 118, 210, 3], [610, 176, 140, 5], [1010, 104, 240, 8], [1330, 190, 120, 4]]) p(x, s, X => IL.cloud(c, X, y, s, sd, { h: 0.34 })); } },
    { par: 0.09, w: 1.5, paint(c, w, h, R, p) { c.save(); c.translate(0, 196); ICH.far(c, w, 380, p); c.restore(); } },
    // it has just been here: a boot as high as a house, and the leg going up out of the picture
    { par: 0.16, w: 2, paint(c, w, h, R, p) {
      p(1010, 260, X => {
        c.save(); c.translate(X - 150, 384); c.scale(0.5, 0.5);
        c.save(); c.translate(172, -212);
        for (const [x, w, col] of [[-90, 16, '#c9c6b8'], [72, 16, '#c9c6b8'], [-44, 88, '#747b80']]) IR.cyl(c, x, -760, w, 300, col, { seed: 6, rust: 0.6 });
        GT.paintShin(c); IR.cyl(c, -78, -500, 146, 40, IR.col.brass, { seed: 9, rust: 0.4 }); c.restore();
        GT.paintFoot(c, 0); c.restore();
      });
    } },
    { par: 0.24, w: 2, paint(c, w, h, R, p) { c.save(); c.translate(0, 236); ICH.mid(c, w, 340, p); c.restore(); } },
    { par: 0.55, w: 2, paint(c, w, h, R, p) { c.save(); c.translate(0, 274); ICH.near(c, w, 300, p); c.restore(); } },
  ],
});
