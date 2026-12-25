/* Pip & Bo - World 37 Medieval Tournament: what hangs behind the title while a level loads (js/loading.js, loadScene in each
   level's definition): the level's own sky, far land and near land, painted by the same painters as in play. */
'use strict';
(() => {
  // one of the levels' places as a Backdrop scene. far, mid: { len, paint(c, xa, xb) }, from: where its picture begins
  const scene = (name, sky, far, mid, from = 0) => Backdrop.scene(name, {
    sky(c) { const g = Quill.raw(c); g.save(); g.translate(0, 0); sky(g); g.restore(); },
    layers: [[far, 0.1], [mid, 0.24]].filter(q => q[0]).map(([L, par]) => ({ par, w: Math.min(L.len, 1920) / W, tall: 130, paint(c, w) { const g = Quill.raw(c); g.save(); g.translate(-from, 0); L.paint(g, from, from + w); g.restore(); } })),
  });
  const M = TOURNEY.realm.scenes, J = TOURNEY.joust.scenes, V = TOURNEY.siege, T = TOURNEY.lists.places;
  scene('w37town', M[0].sky, M[0].far, M[0].mid);
  scene('w37camp', J[0].sky, J[0].far, J[0].mid);
  scene('w37siege', c => V.sky(c, 0), null, { len: 1500, paint: V.mid }, 600);
  scene('w37lists', T[0].sky, T[0].far, T[0].mid);
})();
