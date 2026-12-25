/* Pip & Bo - Level preview for World 10, The Grand Collector (rebuilt Dec 2026). A little trailer in the boss's own art
   (GCart and GCbot, js/levels/world10/): the run out of his vault, the ride on his back into a bell, and the ball that was
   one thing too many. pw10Shot runs the game's painters small: the lens and the light list are borrowed for the moment. */
'use strict';

// one shot: fn draws in the level's own units, with the picture w units wide and its top left corner at x, y
const pw10Shot = (v, x, y, w, fn) => v.game(() => {
  const keep = { on: Cam.on, x: Cam.x, y: Cam.y, z: Cam.z }, A = GCart, own = { hx: A.hx, hs: A.hs, mouth: A.mouth, planks: A.planks }, lamp = Lumen.lamp;
  Object.assign(Cam, { on: true, x, y, z: W / w }); Lumen.lamp = () => {}; A.planks = () => {};
  ctx.save(); ctx.scale(v.W / w, v.W / w); ctx.translate(-x, -y); try { fn(A); } finally { ctx.restore(); Object.assign(Cam, keep); Object.assign(A, own); Lumen.lamp = lamp; }
});
const pw10State = (got, mood, more) => Object.assign({ got: Array(got).fill(1), holds: [null, null], f: { mood, lx: 0.8, ly: 0.2, jaw: 0, say: null, hurt: 0 } }, more);
const pw10Key = (v, L, q) => { let i = 0; while (i < L.length - 2 && q > L[i + 1][0]) i++; return v.lerp(L[i][1], L[i + 1][1], v.clamp((q - L[i][0]) / (L[i + 1][0] - L[i][0]), 0, 1)); };
const pw10Hop = (q, a, len, h) => (q > a && q < a + len ? Math.sin((q - a) / len * Math.PI) * h : 0);

definePreview('The Grand Collector', {
  blurb: 'He is as big as a castle, and he stole a piece of every world. Run from him, climb him, and fly him into the bells!',
  loop: 10.4, still: 1.7,
  draw(v, t) {
    const c = v.ctx, V = GC.vault, B = 3.1, C = 6.5;
    if (t < B) {
      // out of the vault, with his gloves right behind them
      const w = 760, run = 1330 + t * 235, x = run - 250, y = 192, k = v.W / w, F = (V.fy - y) * k; v.scene('c10vault', x * k, { y: 0 });
      pw10Shot(v, x, y, w, A => { const st = pw10State(1, 'angry', { v: { ph: 'run', fx: run - 60 + Math.sin(t * 2) * 26, crumble: 1, gates: V.gates.map(() => ({ up: 0, lo: 0 })), coins: [], slams: [], held: null, door: 0 } }); st.f.jaw = 0.5 + 0.4 * Math.sin(t * 6); A.hx = st.v.fx - 110; A.hs = 1.1; A.back0(st, t); A.front0(st, t); });
      for (const id of [1, 0]) { const hx = (id ? 206 : 262) + Math.sin(t * 1.7 + id) * 8, h = pw10Hop(t, id ? 0.8 : 1.5, 0.6, 38) + pw10Hop(t, id ? 2.2 : 2.5, 0.6, 32); v.hero(id, hx, F - h, { s: 0.86, face: 1, vx: 220, air: h > 1, vy: h > 1 ? -80 : 0, mood: id ? 'scared' : 'fierce' }); }
      const u = v.clamp(1 - t / 0.3, 0, 1); if (u > 0) { c.fillStyle = `rgba(26,14,24,${u})`; c.fillRect(0, 0, v.W, v.H); }
    } else if (t < C) {
      // on his back, over the clouds: lean to steer, and mind the bell. (He does not mind the bell)
      const q = t - B, hit = 1.75, w = 1180, x = 60, sy = pw10Key(v, [[0, 250], [1.5, 330], [3.4, 316]], q), tilt = pw10Key(v, [[0, 0.05], [0.7, 0.11], [1.5, 0.02], [1.8, -0.05], [2.4, 0]], q), y = sy - 300, d = (q - hit) * 330, k = v.W / w; v.scene('c10sky', 300 + q * 80, { y: 0 });
      pw10Shot(v, x, y, w, A => { const st = pw10State(q > hit ? 7 : 6, q > hit ? 'dizzy' : 'angry', { s: { y: sy, tilt, lean: 0, d, bells: [{ d: 278, y: 330, hit: q > hit ? q - hit : 0 }], birds: [], planes: [], n: 1, storm: 0, gust: 0, fall: 0, lurch: q > hit ? Math.max(0, 1 - (q - hit) * 2) : 0 } }); st.f.jaw = q > hit ? 0.8 : 0.2; A.back4(st, t); A.top4(st, t); });
      const spot = (wx, up) => [(wx - x) * k, (sy + (wx - 600) * tilt - y) * k - up]; for (const id of [0, 1]) { const wx = pw10Key(v, id ? [[0, 640], [0.7, 790], [1.4, 690], [3.4, 660]] : [[0, 540], [0.7, 730], [1.4, 600], [3.4, 560]], q), h = pw10Hop(q, hit, 0.7, 34 + id * 8), [hx, hy] = spot(wx, h); v.hero(id, hx, hy, { s: 0.66, face: q > 0.7 && q < 1.4 ? -1 : 1, vx: q < 1.4 ? 160 : 0, air: h > 1, mood: q > hit ? 'happy' : 'fierce', pose: q > hit + 0.8 ? 'cheer' : undefined }); }
      if (q > hit) { const u = v.clamp((q - hit) / 1.1, 0, 1), e = v.ease.out(u); v.label('BONG!', 236, 34 - u * 8, 24, '#ffd447'); v.game(() => GCart.put(GCart.pieceSp(6), v.lerp(170, 132, e), v.lerp(110, 44, e), Math.sin(t * 6) * 0.2, 0.7 + e * 0.35)); }
    } else {
      // one thing too many
      const q = t - C, sw = 0.75, bang = 1.75, w = q < bang + 0.9 ? 1040 : v.lerp(1040, 640, v.ease.inOut(v.seg(q, bang + 0.9, bang + 1.4))), k = v.W / w, fy = GC.hill.fy, y = fy + 74 - w * 9 / 16, x = 1650 - w, F = (fy - y) * k; v.scene('c10dawn', 330, { y: 0 });
      const e = { ph: q < sw ? 'roll' : q < bang ? 'swell' : 'boom', t: q - (q < sw ? 0 : q < bang ? sw : bang), crank: [1, 1], suck: q < sw ? 1 : 0, swell: v.clamp((q - sw) / (bang - sw), 0, 1), ball: { x: v.lerp(700, 1190, (q / sw) ** 1.6), y: fy - 74, a: q * 7 }, junk: [], bits: GC.pieces.map((p, i) => ({ i, a: -2.7 + i * 0.28 })), tiny: { x: 1400, y: Math.min(fy, 170 + Math.max(0, q - bang) * 310), st: 170 + (q - bang) * 310 < fy ? 'fall' : 'sit', wave: q > bang + 1.5 } };
      pw10Shot(v, x, y, w, A => { const st = pw10State(8, q < sw ? 'angry' : 'shock', { e }); st.f.jaw = q < sw ? 1 : 0; A.back5(st, t); });
      for (const id of [0, 1]) { const wx = pw10Key(v, [[0, id ? 850 : 780], [bang, id ? 830 : 760], [bang + 1.3, id ? 1290 : 1210], [4, id ? 1290 : 1210]], q), h = pw10Hop(q, bang, 0.6, 26); v.hero(id, (wx - x) * k, F - h, { s: v.lerp(0.66, 0.98, v.clamp((1040 - w) / 400, 0, 1)), face: 1, vx: q > bang && q < bang + 1.3 ? 200 : 0, air: h > 1, mood: q < bang ? 'scared' : 'happy', pose: q > bang + 1.5 ? 'cheer' : undefined }); }
      if (q > bang && q < bang + 1.1) { const u = (q - bang) / 1.1, bx = (1400 - x) * k, by = (260 - y) * k; v.game(() => { const g = ctx.globalAlpha; for (let i = 0; i < 20; i++) { const a = i * 2.4, r = (16 + (i % 5) * 17) * v.ease.out(u) * 1.5, fire = i % 2; ctx.globalAlpha = g * (1 - (fire ? Math.min(1, u * 1.5) : u) ** 2); GCart.put(GCart.soft(fire ? 'fire' : 'soot'), bx + Math.cos(a) * r, by + Math.sin(a) * r * 0.8, a + u, 0.3 + (i % 3) * 0.12 + u * 0.35); } ctx.globalAlpha = g; }); v.label('KA-BOOM!', bx - 34, 44 - u * 8, 30, '#ffd447'); if (u < 0.12) { c.fillStyle = `rgba(255,255,255,${1 - u / 0.12})`; c.fillRect(0, 0, v.W, v.H); } }
    }
    // his glove pulls the picture shut, then a sneeze of dust
    const wipe = (kind, at) => { const u = t - at; if (u > -0.42 && u < 0.45) v.game(() => { ctx.save(); ctx.scale(v.W / W, v.W / W); GCart.wipe({ wipe: { kind, out: u > 0, t: u > 0 ? u * 1.22 : (u + 0.42) * 1.2 } }, t); ctx.restore(); }); }; wipe('hand', B); wipe('dust', C); const end = v.seg(t, 10.05, 10.4); if (end > 0) { c.fillStyle = `rgba(26,14,24,${end})`; c.fillRect(0, 0, v.W, v.H); }
  },
});
