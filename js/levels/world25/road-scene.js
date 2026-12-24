/* Pip & Bo - 25-1 Defend the Heart: the road to the farm on the first evening, the scenery of the loading screen
   (def.loadScene). Nothing in it comes round again: the strips are as long as the two can run while the level opens. */
'use strict';

{
  // paint with this much air in front of it (the painters in the background don't have World 1's DrawnKit)
  const pen = (air, fn) => (c, w, h) => { const a = Quill.air, u = Quill.pure; Quill.air = air; Quill.pure = true; try { fn(c, w, h); } finally { Quill.air = a; Quill.pure = u; } };
  const BASE = 398, strip = (L, par, fn) => ({ par, w: (L.x1 - L.x0) / 960, paint: pen(L.air, (c, w, h) => { c.save(); c.translate(-L.x0, BASE); fn(c, L); c.restore(); c.fillStyle = '#5f673c'; c.fillRect(0, BASE + 30, w, h - BASE - 30); }) });
  const ROAD = { x0: -900, x1: 1100, air: 0.05 }, at = (c, x, y, k, fn) => { c.save(); c.translate(x, y); c.scale(k, k); fn(); c.restore(); };
  Backdrop.scene('zfroad', {
    sky: pen(0, (c, w, h) => QB.sky(c, w, h, [[0, '#6b99bb'], [0.34, '#abc5ca'], [0.62, '#ecdab0'], [0.8, '#e9c184'], [1, '#d9a468']], { sun: [706, 232, 26, '#f8d890'], seed: 5 })),
    clouds: { n: 5, y: [70, 210], w: [130, 300], pal: { lite: '#fdf6e8', mid: '#e2d8cc', dark: '#b3a9ae' }, speed: 5, par: 0.04 },
    layers: [
      ...[0.04, 0.1, 0.2, 0.36].map((par, i) => strip(AV.LAND[i], par, (c, L) => L.paint(c))),
      strip(ROAD, 0.62, c => {
        const f = () => 4, DRY = [['#6b6a38', '#7b763e'], ['#8f8446', '#a2924e'], ['#b8a35c', '#a58a48']];
        QB.tree(c, -810, 6, 210, { leaf: '#a84c2e', trunk: '#584a42' }, 4, 'oak'); QB.fence(c, -900, -560, f, 40, '#7d6349', 3); at(c, -690, 4, 1, () => AP.hay(c, 27, 4)); for (const [x, r, sd] of [[-640, 14, 2], [-612, 18, 5], [-586, 12, 7]]) at(c, x, 5, 1, () => AP.pumpkin(c, r, sd, sd === 5 ? { face: 1, lit: 1 } : {}));
        at(c, -470, 4, 1.05, () => AP.board(c, [['ZOMBIE', 13], ['ACRES', 13]], 74, 40)); QB.tree(c, -350, 6, 190, { trunk: '#584a42' }, 7, 'dead'); AP.ironFence(c, -300, -90, f, [-220, -150]); for (const [x, s, k, w] of [[-268, 33, 0, 'R.I.P.'], [-186, 36, 3, 'AGNES'], [-120, 30, 2, 'OOPS']]) at(c, x, 4, 1, () => AP.grave(c, s, k, w));
        at(c, 40, 4, 1, () => AP.tractor(c)); QB.fence(c, 130, 420, f, 40, '#7d6349', 9); QB.tree(c, 210, 6, 220, { leaf: '#c8923c', trunk: '#584a42' }, 11, 'oak'); at(c, 330, 4, 1, () => AP.pump(c)); at(c, 330, 4 - 236, 1, () => AP.sails(c));
        const R = Brush.rng(33); for (let row = 0; row < 2; row++) for (let i = 0; i < 26; i++) { const x = 480 + i * 13 + row * 6 + R(-2, 2); if (row && x > 560 && x < 620) continue; at(c, x, 6 + row * 2, 1, () => AP.corn(c, R(84, 118) - row * 12, i * 2 + row + 1)); } at(c, 590, 6, 1, () => AP.scarecrow(c));
        QB.fence(c, 850, 1100, f, 40, '#7d6349', 12); QB.tree(c, 960, 6, 200, { leaf: '#8f4129', trunk: '#584a42' }, 15, 'oak'); at(c, 890, 5, 1, () => AP.pumpkin(c, 17, 9, {}));
        c.fillStyle = '#6d6a3c'; c.fillRect(-900, 5, 2000, 40); QB.grass(c, -900, 1100, () => 8, 15, DRY, 6);
      }),
    ],
  });
}
