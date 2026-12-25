/* Pip & Bo - World 32 Superhero City: what the loading screen shows (Dec 2026, the redraw). js/loading.js puts a scene behind the
   two runners; these are the city at the hour a level begins, inked like the levels. A level picks one with loadScene.
     scenes 'w32noon', 'w32dusk', 'w32night'
   WORLDS[31].runner(id, l)       the hero's costume for the run (merged into what heroDraw gets)
   WORLDS[31].loadLand(l, res, lap, w)   the roof they run along instead of the dark meadow: one lap repeats, the vent to leap over is in its middle */
'use strict';

(() => {
  const K = HEROCITY, I = INKER, T = K.city, INK = I.INK, TAU = Math.PI * 2, hs = I.hs;
  // (the painters give a pen of their own: the city is inked with the bare one)
  const on = (c, fn) => K.onto(Quill.raw(c), () => { ctx.save(); fn(); ctx.restore(); });
  const row = (par, wide, top, tier, L, seed, hz) => ({ par, w: wide, paint(c, w, h) { on(c, () => T.row(0, w, h + 20, h - top[0], h - top[1], { L, tier, seed, haze: hz, w: [46, 78, 132][tier] })); } });
  const scene = (L, sky, seed) => ({ sky(c) { on(c, () => T.sky(L, sky)); }, layers: [row(0.05, 1.3, [330, 190], 0, L, seed, 0.6), row(0.16, 1.5, [390, 240], 1, L, seed + 7, 0.5), row(0.42, 1.8, [450, 350], 2, L, seed + 3, 0.25)], live() {} });
  Backdrop.scene('w32noon', scene('noon', { sun: [700, 90, 34], clouds: [[180, 170, 330, 96], [620, 230, 360, 110], [930, 130, 260, 76]], horizon: 440 }, 4));
  Backdrop.scene('w32dusk', scene('dusk', { sun: [430, 300, 60], clouds: [[150, 150, 320, 90], [540, 110, 260, 70], [860, 210, 340, 100]], horizon: 460 }, 9));
  Backdrop.scene('w32night', scene('night', { moon: [690, 130, 62], stars: 170, clouds: [[230, 200, 340, 92], [560, 260, 300, 84], [900, 230, 280, 80]], horizon: 460 }, 15));

  const HOUR = { w32noon: ['#9a5a44', '#c9b48e', '#15111b'], w32dusk: ['#7c4048', '#c98f6a', '#2a1430'], w32night: ['#3a4468', '#7a86a8', '#0d0f24'] };
  WORLDS[31].runner = (id, l) => { const kit = { subway: ['speed', 'strong'], bridge: ['stretch', 'strong'], roofchase: ['web', 'ghost'], punchout: ['champ', 'champ'] }[l.mode] || ['plain', 'plain']; return { art: K.heroArt(id, kit[id]), outfit: null, cape: { face: 1, v: 0.85, up: 0, rag: kit[id] === 'ghost' } }; };
  WORLDS[31].loadLand = (l, res, lap, w) => {
    const [brick, stone, dark] = HOUR[l.loadScene] || HOUR.w32dusk, h = 180, cv = document.createElement('canvas'); cv.width = Math.ceil(w * res); cv.height = Math.ceil(h * res); const c = cv.getContext('2d'); c.scale(res, res); c.lineJoin = 'round';
    const lit = I.lt(stone, 0.25), sh = I.dk(brick, 0.5, dark);
    // (one lap is painted by itself and copied on whole pixels, or a hair-thin line shows at every joint)
    const one = document.createElement('canvas'); one.width = Math.ceil(lap * res) + 1; one.height = cv.height; const g = one.getContext('2d'); g.scale(res, res); g.lineJoin = 'round';
    on(g, () => {
      // the roof's edge: a coping of stone, brick under it with windows, all of it repeating after one lap
      ctx.fillStyle = brick; ctx.fillRect(0, 40, lap + 1, h); I.bricks(0, 44, lap + 1, h - 44, brick, { bw: lap / 40, bh: 9, seed: 3, d: () => 0.2, lw: 1 }); I.wash(0, 40, lap, h, [[0, rgbaOf(dark, 0.05)], [1, rgbaOf(dark, 0.72)]]); I.tone(0, 40, lap, 74, rgbaOf(dark, 0.75), (x, y) => clamp(1 - (y - 40) / 32, 0, 0.8), { cell: 5 });
      for (let i = 0; i < 6; i++) { const x = (i + 0.5) * lap / 6; ctx.fillStyle = INK; ctx.fillRect(x - 25, 84, 50, 66); ctx.fillStyle = sh; ctx.fillRect(x - 21, 88, 42, 58); ctx.fillStyle = rgbaOf(stone, 0.28); ctx.fillRect(x - 21, 88, 42, [10, 30, 0, 18, 44, 6][i]); /* (blinds; no light in them: the level's name is written over this wall) */ I.lines([[x, 86, x, 148], [x - 22, 116, x + 22, 116]], 3, { a: 1, b: 1, wob: 0.4 }); I.lines([[x - 30, 152, x + 30, 152]], 6, { a: 1, b: 1, col: INK }); I.lines([[x - 28, 151, x + 28, 151]], 2.6, { a: 1, b: 1, col: stone }); }
      ctx.fillStyle = INK; ctx.fillRect(0, 22, lap + 1, 24); ctx.fillStyle = stone; ctx.fillRect(0, 25, lap + 1, 17); ctx.fillStyle = lit; ctx.fillRect(0, 25, lap + 1, 4); I.tone(0, 30, lap, 43, rgbaOf(dark, 0.5), (x, y) => clamp((y - 30) / 16, 0, 0.6), { cell: 4 });
      for (let i = 0; i < 12; i++) I.lines([[(i + 0.5) * lap / 12, 25, (i + 0.5) * lap / 12, 42]], 1.8, { a: 1, b: 1 }); for (let i = 0; i < 9; i++) I.crack((i + 0.2 + 0.5 * hs(i)) * lap / 9, 30, 9, 1.2 + hs(i + 4), { w: 1.2 });
    });
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (let o = 0; o < w; o += lap) c.drawImage(one, Math.round(o * res), 0); c.restore();
    on(c, () => {
      // the vent, a low hood of sheet metal
      for (let o = -lap; o < w; o += lap) { const x = o + lap * 0.5; if (x < -40 || x > w + 40) continue; const m = '#8f979c'; I.box(x - 18, 9, 36, 17, m, { sh: 11, lw: 2.2 }); I.lines([[x - 12, 13, x + 5, 13], [x - 12, 17, x + 5, 17], [x - 12, 21, x + 5, 21]], 1.6, { a: 1, b: 1 }); I.shape([[x - 23, 9.5], [x - 16, 2.5], [x + 16, 2.5], [x + 23, 9.5]], I.lt(m, 0.2), { lw: 2.2, sh: 9 }); } });
    cv.style.width = w + 'px'; cv.style.height = h + 'px'; return cv;
  };
})();
