/* Pip & Bo - World 35 Wizard Academy: the courtyard on graduation night, drawn with the pen (Dec 2026). More painters for WZK
   (js/levels/world35/ink-kit.js), kept together as WZK.court.

     front(c, x, y)            the great hall from outside: gable, rose window, coloured lights, towers. x: its middle, y: its foot
     gallery(c, n)             half n (0, 1) of the wall round the court, 520 wide: a balustrade at y 0 (where the school leans on it),
                               arches with a cloister behind them, down to y 150
     pupil(c, v, up, side)     one of the school, cut off at the balustrade at y 0. v: who (0..11), up: 1 = an arm in the air,
                               side: whose friend (0 Pip's rust scarf, 1 Bo's blue one, 2 a teacher)
     row(c, w, seed)           the heads of those who stand behind, in the dark
     yard(c, n)                half n of the paving, 520 wide, y 0 is where they walk
     slab(c, w)                a flagstone lifted out of the paving, w wide, a stone owl carved under it
     fount(c)                  the low wall and its fountain, foot at 0, 0          spout(c, f)   its water, 90 high, frame f (0..3)
     token(c, k)               a medal with a trick in it, 14 px round: frost, size, morph, door
     dais(c)                   the desk for the jar             carpet(c)   from 0, 0 down to y 112             rime(c)   ice underfoot */
'use strict';

WZK.court = (K => {
  const { INK, BRASS, OAK, IRON, T, path, oval, box, form, inside, line, lines, ink, lg, rg, lt, dk, pen, rod, ball, panel, stones, pillar, iron, gilt } = K, TAU = Math.PI * 2, rng = Brush.rng, X = {}, N = K.armoury;
  const STAIN = ['#b8503c', '#d8a040', '#4a7f96', '#5f8a5c', '#e8d8a8', '#c07a48'], WALL = '#9b9184', PALE = '#beb39c';
  const arch = (x, y, w, h, m = 0) => path([[x - w / 2 - m, y], [x - w / 2 - m, y - h * 0.56], [x - w / 2 - m, y - h * 0.9 - m, x, y - h - m * 1.3], [x + w / 2 + m, y - h * 0.9 - m, x + w / 2 + m, y - h * 0.56], [x + w / 2 + m, y]], true);
  const moulded = (c, fn, col, k = 1) => { for (const [m, w, cl] of [[7 * k, 15 * k, INK], [7 * k, 12.4 * k, col], [10.4 * k, 2.4 * k, lt(col, 0.4)], [5 * k, 1.1, rgbaOf(INK, 0.6)], [1.8 * k, 3.4 * k, dk(col, 0.4)]]) Quill.ink(c, fn(m), w, cl, { even: true, wob: 0.12 }); ink(c, fn(0), 1.5); };
  // a pinnacle with little curls up its edges, w wide, h high, its foot at (x, y)
  const spire = (c, x, y, w, h, col) => { form(c, path([[x - w / 2, y], [x - w * 0.06, y - h], [x + w * 0.06, y - h], [x + w / 2, y]]), col, { w: 1.1, size: [4, 12] }); for (let i = 1; i < 5; i++) for (const s of [-1, 1]) { const u = i / 5, X0 = x + s * w / 2 * (1 - u * 0.9), Y0 = y - h * u; form(c, path([[X0, Y0 + 2.6], [X0 + s * w * 0.3, Y0 + 1, X0 + s * w * 0.24, Y0 - 3.4], [X0 + s * w * 0.08, Y0 - 1.4, X0 - s, Y0 - 2.4]]), lt(col, 0.1), { w: 0.8, cross: false }); } ball(c, x, y - h - 2, w * 0.17, lt(col, 0.16), { w: 0.8 }); };

  /* ---------- the great hall ---------- */
  X.front = pen((c, x, y) => {
    const col = T(WALL); for (const [d, w, h, seed, roof, o] of [[-398, 62, 218, 9, '#5b7464', { side: 1 }], [404, 66, 244, 12, '#54697a', { side: -1 }], [-262, 88, 306, 4, '#54697a', { flag: '#c9983e', ivy: 1 }], [262, 88, 334, 7, '#83494a', { clock: true, flag: '#c9983e' }]]) K.tower(c, x + d, y, w, h, Object.assign({ wall: '#8a8178', roof, seed, lean: Math.sign(d) * 0.014, bend: Math.sign(d) * 22, rh: w * 1.55, glass: '#efc070', fog: '#46424a', fogK: 0.34 }, o));
    // the gable
    const G = path([[x - 184, y], [x - 184, y - 214], [x, y - 392], [x + 184, y - 214], [x + 184, y]]), q = Quill.cut(c, G); stones(q, x - 186, y - 396, 372, 400, WALL, 21, { row: 14, moss: 0.24 }); q.fillStyle = lg(q, x - 184, 0, x + 184, 0, 'rgba(34,28,40,0.5)', 'rgba(34,28,40,0.06)', 'rgba(255,224,176,0.2)'); q.fillRect(x - 190, y - 400, 380, 410); q.fillStyle = lg(q, 0, y - 220, 0, y, 'rgba(30,24,34,0)', 'rgba(30,24,34,0.5)'); q.fillRect(x - 190, y - 220, 380, 230); Quill.hatch(q, [x - 184, y - 390, 200, 390], { ang: -0.95, gap: 5, len: 20, w: 0.9, col: INK, a: 0.42, dens: (X1, Y1) => clamp((x - 60 - X1) / 130, 0, 0.8), seed: 6 }); Quill.glue(q); ink(c, G, 2);
    // the coping up the gable, with curls, and the founder's owl on top
    for (const s of [-1, 1]) { form(c, path([[x + s * 196, y - 206], [x, y - 398], [x, y - 384], [x + s * 184, y - 204]]), s < 0 ? dk(col, 0.06) : lt(col, 0.24), { w: 1.6, ang: s * 0.8 }); for (let i = 1; i < 9; i++) { const u = i / 9, X0 = x + s * 193 * u, Y0 = y - 397 + 190 * u; form(c, path([[X0 - s * 5, Y0 - 3], [X0 - s * 5, Y0 - 13, X0 + s * 3, Y0 - 14], [X0 + s * 12, Y0 - 13, X0 + s * 8, Y0 - 5], [X0 + s * 4, Y0 - 9, X0 + s * 3, Y0 + 2]]), lt(col, 0.12), { w: 1, cross: false }); } }
    K.stoneOwl(c, x, y - 393, 62, '#b0a692');
    // three stepped lights under the ridge
    for (const [d, h] of [[-20, 34], [0, 46], [20, 34]]) K.window(c, x + d, y - 324, 11, h, { glass: '#efc070', frame: PALE });
    CPEN.course(c, x - 184, y - 172, 368, 11, lt(col, 0.14), 4); ink(c, box(x - 184, y - 172, 368, 11), 1.2);
    // buttresses and their pinnacles
    for (const s of [-1, 1]) { const X0 = x + s * 180; stones(c, X0 - 17, y - 236, 34, 238, '#a2988a', 8 + s, { row: 13 }); K.dusk(c, X0 - 17, y - 236, 34, 238, s < 0 ? 'right' : 'left', 0.3); ink(c, box(X0 - 17, y - 236, 34, 238), 1.7); for (const Y0 of [y - 236, y - 132]) form(c, path([[X0 - 21, Y0 + 5], [X0 - 18, Y0 - 7], [X0 + 18, Y0 - 7], [X0 + 21, Y0 + 5]]), lt(col, 0.18), { w: 1.3, ang: 0, cross: false }); for (const [d, h] of [[-10, 44], [10, 44], [0, 66]]) spire(c, X0 + d, y - 242, d ? 11 : 18, h, lt(col, 0.1)); }
    // the rose
    const Y = y - 246, r = 60; for (const [m, w, cl] of [[9, 17, INK], [9, 14, PALE], [13, 2.6, lt(PALE, 0.5)], [6, 1.2, rgbaOf(INK, 0.6)], [1.6, 3, dk(PALE, 0.45)]]) Quill.ink(c, oval(x, Y, r + m), w, cl, { even: true, wob: 0.1 });
    const E = oval(x, Y, r); Quill.fill(c, E, T(PALE)); Quill.dabs(c, [x - r, Y - r, r * 2, r * 2], [lt(PALE, 0.3), dk(PALE, 0.24)], 50, { size: [6, 16], a: 0.4, turn: 3 }); const R = rng(5), at = (a, d) => [x + Math.cos(a) * d, Y + Math.sin(a) * d];
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12 - TAU / 4, w = 0.2, P = path([[...at(a - 0.1, 19)], [...at(a - w, 38)], [...at(a - w, 50), ...at(a, 54)], [...at(a + w, 50), ...at(a + w, 38)], [...at(a + 0.1, 19)]]), k = STAIN[i % 6]; Quill.fill(c, P, rg(c, x, Y, 14, 58, '#fff0c4', lt(k, 0.34), k)); inside(c, P, () => { const L = []; for (const d of [27, 36, 45]) { const b = d % 2 ? 0.06 : -0.06; L.push([...at(a - w * 1.1, d + b * 30), ...at(a + w * 1.1, d - b * 30)]); Quill.fill(c, path([[...at(a - w, d)], [...at(a + w, d - 3)], [...at(a + w, d + 5)], [...at(a - w, d + 7)]]), rgbaOf(hexOf(STAIN[(i + (d % 5)) % 6]), 0.6)); } lines(c, L, 1.1, '#2a1c1c', { a: 0, b: 0 }); }); ink(c, P, 1.5); const O = at(a + TAU / 24, 51), o = oval(O[0], O[1], 4.6); Quill.fill(c, o, lt(STAIN[(i + 3) % 6], 0.3)); ink(c, o, 1.2); }
    const m = oval(x, Y, 17); Quill.fill(c, m, rg(c, x + 4, Y - 5, 1, 18, '#fff6d8', '#f2cf84', '#c88f48')); N.charge(c, 'owl', x, Y, 13, '#4a3324'); ink(c, m, 2.4); ink(c, E, 2);
    // tall lights either side of the great door
    for (const d of [-126, -82, 82, 126]) K.window(c, x + d, y - 58, 27, 96, { stain: STAIN, seed: d + 200, frame: PALE }); K.window(c, x, y - 52, 62, 108, { stain: STAIN, seed: 5, frame: PALE, emblem: (g, a, b, k) => N.charge(g, 'cup', a, b, k, '#6a4a28') }); for (const d of [-44, 44]) { form(c, path([[x + d - 9, y - 96], [x + d + 9, y - 96], [x + d + 5, y - 82, x + d, y - 78], [x + d - 5, y - 82, x + d - 9, y - 96]]), lt(col, 0.2), { w: 1.1 }); K.stoneOwl(c, x + d, y - 97, 40, '#aaa08e'); }
  });

  /* ---------- the wall round the court ---------- */
  const COPE = '#aea48f', KIND = ['star', 'moon', 'owl', 'key'], CLOTH = ['#8f4a2e', '#4e6b50', '#2f5670', '#a07a34'];
  // evergreens on a string from (x0, y) to (x1, y), hanging s px, a bow at both ends
  const garland = (c, x0, x1, y, s, seed) => { const R = rng(seed), B = [], n = Math.round((x1 - x0) / 7), at = u => [x0 + (x1 - x0) * u, y + 4 * s * u * (1 - u)]; for (let i = 0; i <= n; i++) { const [a, b] = at(i / n); B.push([a, b + R(-1, 1), 4.6 + Math.sin(i / n * Math.PI) * 1.8, 0]); } QB.leaves(c, B, QB.pal({ leaf: '#56743f' }), { l: 5, seed }); for (let i = 1; i < 6; i++) { const [a, b] = at(i / 6); ball(c, a, b + 2, 2.2, i % 2 ? '#d8a548' : '#b4503a', { w: 0.7 }); } };
  X.gallery = pen((c, n) => {
    const w = 520, off = n * 520, q = 130, col = T(WALL); inside(c, box(-1, -14, w + 2, 168), () => {
      // the cloister behind: a wall with doors and lit windows, a lamp under every vault
      c.fillStyle = '#2a211f'; c.fillRect(-2, 34, w + 4, 118); stones(c, -2, 40, w + 4, 112, '#6d5f52', 7 + n, { row: 13 }); for (let i = 0; i < 4; i++) { const x = (i + 0.5) * q; if ((i + n) % 2) { const P = arch(x, 150, 40, 66); moulded(c, m => arch(x, 150, 40, 66, m), '#8a7a66', 0.6); const g = Quill.cut(c, P); QB.boards(g, x - 21, 82, 42, 70, '#6d452c', i + 4, { up: true, row: 9 }); Quill.glue(g); iron(c, [x - 19, 100, x + 6, 100], 2.6); iron(c, [x - 19, 134, x + 6, 134], 2.6); ball(c, x + 11, 120, 2.4, BRASS); ink(c, P, 1.7); } else K.window(c, x, 128, 26, 52, { glass: '#efc070', frame: '#8a7a66' }); }
      for (let i = 0; i < 4; i++) { const x = (i + 0.5) * q; c.fillStyle = rg(c, x, 76, 2, 74, 'rgba(255,204,122,0.5)', 'rgba(255,178,92,0.16)', 'rgba(24,14,14,0.36)'); c.fillRect(x - q / 2, 34, q, 118); K.lamp(c, x, 46, 26); } c.fillStyle = lg(c, 0, 34, 0, 70, 'rgba(16,10,12,0.66)', 'rgba(16,10,12,0)'); c.fillRect(-2, 34, w + 4, 40);
      // the wall in front with its arches cut out
      const g = Quill.cut(c, box(-2, 26, w + 4, 126)); stones(g, -2, 26, w + 4, 126, WALL, 3 + n * 4, { row: 13, moss: 0.3 }); g.fillStyle = lg(g, 0, 26, 0, 150, 'rgba(255,228,184,0.12)', 'rgba(30,24,34,0.05)', 'rgba(30,24,34,0.42)'); g.fillRect(-2, 26, w + 4, 126); g.save(); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 4; i++) Quill.fill(g, arch((i + 0.5) * q, 152, 88, 100), '#000'); g.restore(); Quill.glue(g);
      for (let i = 0; i < 4; i++) { const x = (i + 0.5) * q; moulded(c, m => arch(x, 151, 88, 100, m), T(PALE)); form(c, path([[x - 8, 41], [x + 8, 41], [x + 5.4, 57], [x - 5.4, 57]]), lt(PALE, 0.1), { w: 1.2 }); }
      // piers with the banners of the houses on them
      for (let i = 0; i <= 4; i++) { const x = i * q; pillar(c, x, 44, 152, 17, '#a99f8c', i + n * 5 + 2); }
      // the balustrade
      c.fillStyle = 'rgba(22,16,20,0.75)'; c.fillRect(-2, 6, w + 4, 21); K.balusters(c, 7, w, 27, 20, 13, T('#a69c88')); CPEN.course(c, -2, 26, w + 4, 9, T('#a69c88'), 5); line(c, [-3, 35.6, w + 3, 35.6], 1.5, INK, { a: 0, b: 0 }); line(c, [-3, 26, w + 3, 26], 1.3, INK, { a: 0, b: 0 }); c.fillStyle = 'rgba(20,14,20,0.4)'; c.fillRect(-2, 36, w + 4, 5);
      for (let i = 0; i <= 4; i++) { const x = i * q; form(c, box(x - 12, 6, 24, 21), T('#b0a692'), { w: 1.4, ang: 0 }); ink(c, box(x - 8, 10, 16, 13), 0.9); N.charge(c, 'star', x, 16.6, 4.6, '#7a705f', true); }
      CPEN.course(c, -2, -3, w + 4, 11, T(COPE), 6); c.fillStyle = lg(c, 0, -3, 0, 8, 'rgba(255,244,214,0.4)', 'rgba(60,44,40,0.3)'); c.fillRect(-2, -3, w + 4, 11); line(c, [-3, -3, w + 3, -3], 2, INK, { a: 0, b: 0 }); line(c, [-3, 8, w + 3, 8], 1.6, INK, { a: 0, b: 0 }); line(c, [-3, -1, w + 3, -1], 1.4, 'rgba(255,248,222,0.75)', { a: 0, b: 0 });
      for (let i = 0; i < 4; i++) garland(c, i * q + 10, (i + 1) * q - 10, 9, 14, i + n * 4 + 3);
      for (let i = 0; i <= 4; i++) { const x = i * q, k = i + n * 4; if (k === 4) continue; N.banner(c, x, 38, 30, 70, CLOTH[k % 4], KIND[k % 4]); iron(c, [x - 18, 38, x + 18, 38], 2.8); for (const s of [-1, 1]) ball(c, x + s * 18.4, 38, 2.2, BRASS, { w: 0.8 }); }
      // the pier in the middle stands behind the fountain: the founder's owl instead of a banner
      { const x = n ? 0 : w; form(c, path([[x - 13, 74], [x + 13, 74], [x + 8, 88, x, 92], [x - 8, 88, x - 13, 74]]), lt(PALE, 0.05), { w: 1.3 }); K.stoneOwl(c, x, 73, 50, '#b8ae9a'); }
      c.fillStyle = lg(c, 0, 118, 0, 152, 'rgba(24,18,26,0)', 'rgba(24,18,26,0.4)'); c.fillRect(-2, 118, w + 4, 34);
    });
  });

  /* ---------- the school ---------- */
  const WHO = [
    { skin: 0, hair: '#6b3a24', cut: 'braid', mood: 'kind' }, { skin: 4, hair: '#1f1a1a', cut: 'curl', mood: 'proud', specs: 1 }, { skin: 1, hair: '#3a2a20', cut: 'short', mood: 'kind' }, { skin: 3, hair: '#c98a44', cut: 'wild', mood: 'proud' }, { skin: 2, hair: '#241c1a', cut: 'long', mood: 'kind' }, { skin: 5, hair: '#8a5a30', cut: 'bun', mood: 'proud' },
    { skin: 0, hair: '#d8b06a', cut: 'long', mood: 'kind', specs: 1 }, { skin: 4, hair: '#241a18', cut: 'short', mood: 'kind' }, { skin: 2, hair: '#1f1a1a', cut: 'wild', mood: 'proud' }, { skin: 3, hair: '#7a2f20', cut: 'curl', mood: 'kind' }, { skin: 1, hair: '#e0d8c8', cut: 'short', beard: 0.6, old: 0.8, mood: 'kind' }, { skin: 0, hair: '#b8b0a2', cut: 'bun', old: 0.8, specs: 1, mood: 'proud' },
  ], HAT = ['#4a3b45', '#3f4a44', '#54452f', '#3c3f4c'], SCARF = [['#b85a30', '#e2b878'], ['#3a6a90', '#b8cfd4'], ['#8f7434', '#e0cc94']];
  X.pupil = pen((c, v, up, side) => {
    const o = WHO[v], [s0, s1] = SCARF[side], robe = T(side === 2 ? ['#5a4a3a', '#46564a'][v % 2] : ['#3d3a40', '#443a36', '#38403e'][v % 3]), hand = (x, y) => form(c, oval(x, y, 3.3, 3), K.SKIN[o.skin], { w: 1, cross: false });
    if (up) { form(c, path([[8, -15], [14, -24, 15, -37], [22, -37], [23, -20, 15, -5]]), robe, { w: 1.3 }); hand(18.6, -39); if (v % 3 === 0) { rod(c, [19, -34, 21, -64], 1.6, '#8a5a34', 3); const P = path([[21.4, -64], [32, -66, 42, -58], [34, -55, 23, -50]]); form(c, P, s0, { w: 1.2, ang: 0.2 }); N.charge(c, 'star', 28, -58.6, 3.8, s1, true); } else if (v % 3 === 1) { form(c, path([[16, -41], [15, -46, 17.4, -46]]), K.SKIN[o.skin], { w: 0.9, cross: false }); } else { c.save(); c.translate(20, -44); c.rotate(0.5); c.scale(0.62, 0.62); K.brim(c, 0, 0, 17, HAT[v % 4]); form(c, path([[-9.6, -1], [-7.6, -13, -4, -21], [-1, -28, 6, -27], [9, -27, 11, -24], [6, -24, 5.4, -20], [6, -11, 9.6, -1], [0, 2, -9.6, -1]]), HAT[v % 4], { w: 1.3 }); c.restore(); } }
    form(c, path([[-15, 3], [-15.6, -9, -9, -14.4], [-4, -17.6, 0, -17.4], [5, -17.6, 9.6, -14.4], [15.8, -9, 15, 3]]), robe, { w: 1.5, size: [5, 14] }); c.save(); c.translate(-0.6, -25); c.scale(0.86, 0.86); K.head(c, Object.assign({ seed: v + 3 }, o, up && v % 3 === 2 ? {} : { hat: HAT[v % 4] })); c.restore();
    if (!(o.beard)) { const S = path([[-8.4, -15.6], [0, -10.6, 8.2, -15.4], [10, -11, 7.6, -9.2], [0, -5.4, -8.6, -9.6], [-10.2, -12, -8.4, -15.6]]), E = path([[1.8, -9], [8, -10], [9.6, 1], [3.4, 2]]); for (const P of [E, S]) { form(c, P, s0, { w: 1.1, cross: false }); inside(c, P, () => { for (let i = -2; i < 4; i++) line(c, P === S ? [i * 5.2, -18, i * 4.6 - 1, -4] : [0, -5 + i * 4.4, 12, -6.4 + i * 4.4], 1.9, s1, { a: 0, b: 0, wob: 0 }); }); ink(c, P, 1); } }
    for (const s of up ? [-1] : [-1, 1]) { form(c, path([[s * 14.6, 2], [s * 16, -8, s * 10.6, -9.4], [s * 6.6, -6, s * 6.4, 2]]), robe, { w: 1.2 }); hand(s * 8, -1.6); }
    c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(38,30,42,0.22)'; c.fillRect(-60, -110, 160, 130); c.restore();   // (so that Pip and Bo stand out in front of them)
  });
  X.row = pen((c, w, seed) => { const R = rng(seed), n = Math.round(w / 27); for (let i = 0; i < n; i++) { const o = WHO[(i * 5 + seed) % 10]; c.save(); c.translate(14 + i * 27 + R(-4, 4), -R(24, 31)); c.scale(0.72, 0.72); if (i * 27 + 14 > w / 2) c.scale(-1, 1); form(c, path([[-17, 40], [-17, 17, 0, 13], [17, 17, 17, 40]]), '#352f34', { w: 1.4 }); K.head(c, Object.assign({ seed: i + 3 }, o, i % 4 ? { hat: HAT[(i + seed) % 4] } : {})); c.restore(); } c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(34,28,38,0.5)'; c.fillRect(-20, -90, w + 40, 100); c.restore(); });

  /* ---------- what they fight on ---------- */
  // paving with a duelling ring let into it for each side, in worn brass
  X.yard = pen((c, n) => {
    const RM = K.rooms, col = '#a59c88', x = n ? 755 - 480 : 285; c.fillStyle = '#2a2524'; c.fillRect(-1, 3, 522, 122); inside(c, box(-1, -14, 522, 140), () => {
      for (const X0 of n ? [-40, 440] : [0, 480]) { c.save(); c.translate(X0, 0); RM.flags(c, col, 17, '#4b4540'); c.restore(); }
      c.save(); c.translate(x, 58); c.scale(1, 0.24); for (const [r, w, cl] of [[166, 9, '#4a3a2c'], [166, 5.4, '#b8964e'], [148, 3.4, '#4a3a2c'], [148, 2, '#b8964e']]) Quill.ink(c, oval(0, 0, r), w, cl, { even: true }); const S = K.clockwork.starP(0, 0, 142, 0.46, 8); Quill.fill(c, S, n ? 'rgba(62,96,118,0.4)' : 'rgba(146,78,46,0.4)'); Quill.ink(c, S, 5.4, '#4a3a2c', { even: true }); Quill.ink(c, S, 3, '#b8964e', { even: true }); N.charge(c, n ? 'moon' : 'star', 0, 0, 44, '#b8964e', true); c.restore();
      const R = rng(9 + n); for (let i = 0; i < 44; i++) { const a = R(0, TAU), d = R(118, 172); Quill.dabs(c, [x + Math.cos(a) * d - 5, 58 + Math.sin(a) * d * 0.24 - 2, 12, 4], [dk(col, 0.1), dk(col, 0.24)], 2, { size: [4, 10], ang: 0, a: 0.6 }); }
      for (let i = 0; i < 12; i++) { const X0 = R(6, 514), Y = [25, 45, 73][i % 3]; QB.grass(c, X0 - 9, X0 + 9, () => Y + 2, 5, ['#5f7446', '#7f8f52', '#4a6238'], i + 3); }
      c.fillStyle = lg(c, 0, 40, 0, 118, 'rgba(24,18,24,0)', 'rgba(24,18,24,0.62)'); c.fillRect(-2, 40, 524, 90); for (const X0 of n ? [-40, 440] : [0, 480]) { c.save(); c.translate(X0, 0); RM.lipOf(c, '#c0b69e', 60); c.restore(); }
    });
  });
  X.slab = pen((c, w) => {
    const col = T('#9c9484'), h = w / 2, R = rng(w); // what came up with it: a broken bed of stone, and the owl's wings carved into it
    const P = path([[-h + 5, 13], [-h + 12, 22, -h + 26, 24], [-h + 40, 34, -34, 38], [-16, 58, 0, 60], [16, 58, 34, 38], [h - 40, 34, h - 26, 24], [h - 12, 22, h - 5, 13]]); form(c, P, dk(col, 0.26), { w: 1.8, size: [8, 22], ang: 1.2 });
    for (const s of [-1, 1]) for (let j = 2; j >= 0; j--) for (let i = 0; i < 6 - j; i++) { const x0 = s * (15 + i * (h - 34) / 5.4), y0 = 15 + j * 5.4 - i * 0.4, l = 17 - i * 1.7 + (2 - j); form(c, path([[x0 - s * 6, y0], [x0 + s * 6, y0 - 1], [x0 + s * 11, y0 + l * 0.7, x0 + s * 8, y0 + l], [x0 + s, y0 + l * 0.9, x0 - s * 6, y0]]), qMix(col, i % 2 ? '#d8cbb0' : '#5a5450', 0.16), { w: 1, cross: false, size: [3, 8] }); }
    form(c, path([[-15, 14], [-19, 26, -15, 38], [-10, 52, 0, 55], [10, 52, 15, 38], [19, 26, 15, 14]]), lt(col, 0.08), { w: 1.6 }); for (const s of [-1, 1]) { const E = oval(s * 6.6, 28, 6.2); form(c, E, lt(col, 0.24), { w: 1.2, cross: false }); ball(c, s * 6.2, 28.4, 2.9, '#4a4238', { w: 0.8 }); line(c, [s * 1.6, 20, s * 7, 18.6, s * 15, 15], 2.4, dk(col, 0.35), { smooth: true }); } form(c, path([[-3, 31], [0, 29, 3, 31], [1.6, 38, 0, 41], [-1.6, 38, -3, 31]]), '#c9a45a', { w: 1.1, cross: false }); lines(c, [[-7, 44, -4, 46.4, -1, 44], [1, 44, 4, 46.4, 7, 44], [-4, 49, 0, 51.4, 4, 49]], 1, rgbaOf(INK, 0.7), { smooth: true });
    // the flagstone itself, runes along its edge
    const g = Quill.cut(c, box(-h, 0, w, 15)); CPEN.course(g, -h, 0, w, 15, lt(col, 0.12), w % 7 + 2); g.fillStyle = lg(g, 0, 0, 0, 15, 'rgba(255,246,220,0.26)', 'rgba(40,30,34,0.3)'); g.fillRect(-h, 0, w, 15); Quill.glue(g); ink(c, box(-h, 0, w, 15), 2); line(c, [-h + 3, 2, h - 3, 2], 1.7, 'rgba(255,250,226,0.8)', { a: 0, b: 0 });
    const M = []; for (let x = -h + 14; x < h - 10; x += 14) { const k = Math.floor(R() * 4); if (k === 0) M.push([x, 4.4, x, 12], [x, 5, x + 4, 8]); else if (k === 1) M.push([x - 3, 12, x, 5, x + 3, 12]); else if (k === 2) M.push([x - 3, 5, x + 3, 11.6], [x + 3, 5, x - 3, 11.6]); else M.push([x, 4.6, x, 12], [x - 3, 8, x, 5, x + 3, 8]); } Quill.carve(c, M, 1.2, rgbaOf(INK, 0.8), { smooth: false }); for (const s of [-1, 1]) Quill.dabs(c, [s * h * 0.7 - 16, 12, 32, 9], ['#7d8a55', '#66784a'], 7, { size: [3, 8], a: 0.6, turn: 0.4 });
  });
  X.fount = pen(c => {
    const w = 100, h = 60, col = '#a39a89'; stones(c, -w / 2, -h, w, h, col, 8, { row: 15, moss: 0.4 }); K.dusk(c, -w / 2, -h, w, h, 'right', 0.28); ink(c, box(-w / 2, -h, w, h), 2.2);
    // a carved panel: the moon with a star in her arms
    const P = path([[-24, -7], [-24, -36], [-24, -49, 0, -50], [24, -49, 24, -36], [24, -7]]); form(c, P, dk(col, 0.12), { w: 1.5, ang: 0 }); inside(c, P, () => { c.fillStyle = lg(c, 0, -50, 0, -8, 'rgba(26,18,22,0.5)', 'rgba(26,18,22,0)'); c.fillRect(-26, -52, 52, 46); }); N.charge(c, 'moon', -2, -27, 15, lt(col, 0.36), true); N.charge(c, 'star', 9, -29, 5.6, lt(col, 0.4), true); ink(c, P, 1.7);
    form(c, path([[-w / 2 - 5, 0], [-w / 2 - 3, -9], [w / 2 + 3, -9], [w / 2 + 5, 0]]), lt(col, 0.06), { w: 1.6, ang: 0 }); form(c, path([[-w / 2 - 6, -h + 7], [-w / 2 - 6, -h - 2], [w / 2 + 6, -h - 2], [w / 2 + 6, -h + 7]]), lt(col, 0.2), { w: 1.8, ang: 0 }); line(c, [-w / 2 - 4, -h - 0.4, w / 2 + 4, -h - 0.4], 1.5, 'rgba(255,250,228,0.8)', { a: 0, b: 0 });
    // the shell with its water, a bronze owl's beak in the middle
    const S = path([[-40, -h - 18], [-36, -h - 5, -14, -h - 2], [14, -h - 2], [36, -h - 5, 40, -h - 18]]); form(c, S, '#b9b09c', { w: 1.9 }); const L = []; for (let i = -4; i <= 4; i++) L.push([i * 9.2, -h - 16, i * 6.6, -h - 8, i * 3, -h - 2.4]); Quill.carve(c, L, 1.1, rgbaOf(INK, 0.7)); const E = oval(0, -h - 18, 40, 5.4); Quill.fill(c, E, lg(c, -40, 0, 40, 0, '#3f7486', '#8fbcbc', '#4d8494')); lines(c, [[-24, -h - 18, -12, -h - 16.4, -2, -h - 17.6], [6, -h - 19.6, 16, -h - 18.4, 27, -h - 19]], 1.2, 'rgba(240,252,246,0.8)', { smooth: true }); ink(c, E, 1.7); form(c, path([[-5.4, -h - 17], [-3, -h - 28, 0, -h - 30], [3, -h - 28, 5.4, -h - 17]]), BRASS, { w: 1.3 });
  });
  // the wall of water, four pictures of it: a braided column that opens at the top and falls back
  X.spout = pen((c, f) => {
    const H0 = 90, R = rng(f + 3), P = path([[-7, 2], [-10, -H0 * 0.5, -13, -H0 * 0.78], [-18, -H0 * 1.02 - (f % 2) * 3, -31, -H0 * 0.86 + f % 3 * 2], [-29, -H0 * 1.12, -13, -H0 * 1.1], [-7, -H0 * 1.24 - (f % 3) * 2, 2, -H0 * 1.12], [12, -H0 * 1.22 + (f % 2) * 4, 16, -H0 * 1.06], [28, -H0 * 1.08, 30, -H0 * 0.84 + (f % 2) * 4], [18, -H0 * 0.98, 13, -H0 * 0.74], [10, -H0 * 0.5, 7, 2]]);
    Quill.fill(c, P, lg(c, 0, -H0 * 1.2, 0, 0, 'rgba(244,252,248,0.96)', 'rgba(170,212,214,0.9)', 'rgba(96,156,172,0.88)')); const L = [], M = []; for (let i = 0; i < 9; i++) { const x = -6 + i * 1.5, s = (x / 6), k = R(0.6, 1); L.push([x, -2, x * 1.4 + Math.sin(i + f * 1.6) * 2, -H0 * 0.45, x * 2 + s * 4, -H0 * k, x * 2.6 + s * 13, -H0 * (k + 0.06)]); if (i % 2) M.push([x + 0.6, -6 - i * 3, x * 1.4 + Math.sin(i * 2 + f) * 2, -H0 * 0.4, x * 2 + 1, -H0 * 0.7]); }
    inside(c, P, () => { Quill.lines(c, L, 1.2, 'rgba(40,86,104,0.65)', { smooth: true }); Quill.lines(c, M, 2.4, 'rgba(250,255,250,0.85)', { smooth: true }); }); ink(c, P, 1.5, '#2c5264');
    for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, u = ((i * 0.137 + f * 0.25) % 1), x = s * (13 + u * R(18, 34)), y = -H0 * (1.04 - u * u * 0.94); const D = oval(x, y, R(1.2, 2.6), R(1.8, 3.4), s * 0.4); Quill.fill(c, D, 'rgba(232,248,246,0.95)'); ink(c, D, 0.8, 'rgba(44,82,100,0.8)'); }
  });
  /* ---------- the tricks ---------- */
  const RIM = { frost: '#cfe0e0', size: '#7fb8a8', morph: '#9ab86a', door: '#c49a68' };
  X.token = pen((c, k) => {
    const E = oval(0, 0, 14.4), F2 = oval(0, 0, 11.4), col = { frost: '#4d7f94', size: '#3f6e66', morph: '#5a6e38', door: '#5a4636' }[k]; form(c, E, '#caa04e', { w: 1.6, size: [3, 8], cross: false }); Quill.fill(c, F2, rg(c, 4, -5, 1, 14, lt(col, 0.5), col, dk(col, 0.4))); ink(c, F2, 1.2); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.39; ball(c, Math.cos(a) * 13, Math.sin(a) * 13, 0.9, '#fff0c0', { w: 0.4 }); }
    if (k === 'frost') { const L = []; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.2, C = Math.cos(a), S = Math.sin(a); L.push([0, 0, C * 8.6, S * 8.6]); for (const [d, l] of [[4.4, 2.8], [6.6, 2]]) for (const q of [-0.9, 0.9]) L.push([C * d, S * d, C * d + Math.cos(a + q) * l, S * d + Math.sin(a + q) * l]); } lines(c, L, 2.6, INK, { a: 0, b: 0, wob: 0 }); lines(c, L, 1.3, '#f6fdfb', { a: 0, b: 0, wob: 0 }); }
    else if (k === 'size') { // a big hat and a tiny one
      const hat = (x, y, s, cl) => { c.save(); c.translate(x, y); c.scale(s, s); form(c, path([[-10, 0], [0, -4, 10, 0], [0, 4, -10, 0]]), cl, { w: 1.3, cross: false }); form(c, path([[-6, -1], [-3, -11, 1, -17], [6, -18, 8, -14], [4, -14, 4, -9], [5, -4, 6, -1], [0, 1.6, -6, -1]]), cl, { w: 1.3, cross: false }); c.restore(); }; hat(-2.6, 6.6, 0.78, '#e8dcb0'); hat(7, 6.8, 0.34, '#f0b05a'); }
    else if (k === 'morph') { form(c, oval(0, 3, 7.4, 5.4), '#a9c26a', { w: 1.1, cross: false }); for (const s of [-1, 1]) { form(c, oval(s * 4, -3, 3), '#b8cc78', { w: 1, cross: false }); Quill.fill(c, oval(s * 4.2, -3.1, 1.5), INK); } line(c, [-5, 3.4, 0, 6, 5, 3.4], 1.1, INK, { smooth: true }); }
    else { const P = path([[-5.6, 8], [-5.6, -2], [-5.6, -8, 0, -8.6], [5.6, -8, 5.6, -2], [5.6, 8]]); form(c, P, '#a8703e', { w: 1.3, ang: 1.57 }); lines(c, [[-1.8, -7, -1.8, 8], [1.9, -7, 1.9, 8]], 0.8, rgbaOf(INK, 0.7), { a: 0, b: 0 }); ball(c, 3.4, 1.4, 1.2, '#f2d484', { w: 0.6 }); }
  });
  X.RIM = RIM;

  /* ---------- graduation ---------- */
  X.dais = pen(c => { stones(c, -46, -46, 92, 46, '#a89e8a', 5, { row: 15 }); K.dusk(c, -46, -46, 92, 46, 'right', 0.3); ink(c, box(-46, -46, 92, 46), 2); form(c, path([[-54, 0], [-51, -8], [51, -8], [54, 0]]), T(PALE), { w: 1.6, ang: 0 }); form(c, box(-54, -56, 108, 11), lt(PALE, 0.1), { w: 1.7, ang: 0 }); const D = path([[-26, -56], [26, -56], [24, -24], [0, -14], [-24, -24]]); CPEN.cloth(c, D, [-26, -56, 52, 42], T('#7a3434'), { folds: 3, seed: 4 }); gilt(c, [-24, -26, 0, -16.6, 24, -26], 2); N.charge(c, 'cup', 0, -38, 10, '#e8d29a'); });
  // the long carpet out to the dais, narrower the further off it is
  X.carpet = pen(c => {
    const red = '#7d342e', at = (u, v) => [u * (120 + v * 96), 1 + v * 111], quad = (u, v0, v1) => path([at(-u, v0), at(u, v0), at(u, v1), at(-u, v1)]), P = quad(1, 0, 1); form(c, P, red, { w: 1.8, ang: 0, size: [14, 44], cross: false }); inside(c, P, () => {
      const L = []; for (let i = 0; i < 26; i++) { const v = Math.pow(i / 26, 1.5); L.push([...at(-1, v), ...at(1, v)]); } lines(c, L, 0.9, 'rgba(46,18,18,0.4)', { a: 0, b: 0 });
      for (const [u, w, cl] of [[0.95, 5, '#c79a4e'], [0.885, 1.8, '#2f4a50'], [0.8, 2, '#c79a4e']]) for (const d of [-1, 1]) line(c, [...at(u * d, 0), ...at(u * d, 1)], w, cl, { a: 1, b: 0 });
      [0.1, 0.34, 0.74].forEach((v, i) => { const [, y] = at(0, v), k = 0.5 + v * 0.75; c.save(); c.translate(0, y); c.scale(k, k * 0.3); const S = K.clockwork.starP(0, 0, 52, 0.46, 8); Quill.fill(c, S, i % 2 ? '#34585e' : '#c79a4e'); ink(c, S, 2.4); Quill.fill(c, K.clockwork.starP(0, 0, 27, 0.5, 8), i % 2 ? '#d8b878' : red); for (const d of [-1, 1]) { const Q = path([[d * 74, -18], [d * 106, 0], [d * 74, 18], [d * 60, 0]]); Quill.fill(c, Q, '#b98c46'); ink(c, Q, 2); } c.restore(); });
      c.fillStyle = lg(c, 0, 20, 0, 112, 'rgba(24,12,16,0)', 'rgba(24,12,16,0.4)'); c.fillRect(-230, 0, 460, 114);
    }); ink(c, P, 2);
  });
  // a patch of ice under somebody's feet, its middle at 0, 0
  X.rime = pen(c => { const P = path([[-36, 1], [-30, -4, -16, -3.6], [0, -6, 14, -3.8], [30, -4.6, 37, 0.6], [26, 5, 8, 4.4], [-12, 7, -36, 1]]); Quill.fill(c, P, lg(c, -36, 0, 36, 0, '#a9cdd6', '#eefaf8', '#bcdbe0')); lines(c, [[-20, -1, -4, 1, 6, -2], [4, 2, 16, 0, 24, 1]], 1, 'rgba(70,116,134,0.8)', { smooth: true }); ink(c, P, 1.3, '#4a7486'); for (const [x, h, a] of [[-31, 9, -0.4], [-24, 13, -0.1], [27, 12, 0.2], [33, 8, 0.5], [-13, 7, 0.1], [15, 7, -0.1]]) { c.save(); c.translate(x, 0); c.rotate(a); form(c, path([[-3, 1], [-1.4, -h], [1.6, -h * 0.9], [3, 1]]), '#cfe8ec', { w: 1, ink: '#4a7486', cross: false }); c.restore(); } });
  return X;
})(WZK);
