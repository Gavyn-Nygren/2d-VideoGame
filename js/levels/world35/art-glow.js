/* Pip & Bo - World 35-1 Moonwick Academy, class 4 "Light Spell": its pictures (December 2026). The rules are in
   wiz-glow.js. The cellars under the school at midnight, painted in full and then drowned in the dark: only light shows
   them. Three places: the coal cellar (warm brick, embers, moonlight down the coal holes), the old well (moss, water that
   shines from below, glowcaps) and the crypt of lost homework (blue stone, stone wizards, towers of paper).

   HOW THE DARK WORKS. back() paints the wall and everything that stands on it, things() what is played on, top() the dark
   and then all that shines by itself. The dark is one small picture (the size of the view / 2) with holes in it, made once
   a frame in night(): the wand, candles, torches, posts, lantern rooms, glowcaps, the furnaces. It is laid over the wall
   first (before Lumen.mark) and over the front things last (source-atop: only where they are), so Lumen still knows what
   is wall and what is not. */
'use strict';

const WZGLOW = (() => {
  const { TAU, INK, B, A, dark, spr, lin, star, disc, put, glow } = WZA, K = WIZGLOW, F = K.floor, Z = WZK, { sp, path, oval, box, form, inside, line, lines, lg, rg, lt, dk, ball, panel, rod, iron } = Z, inkOn = Z.ink, X = Z.crypt, { rack, boiler, vaults, pipe, valve } = Z.cellar;
  const P = [
    { wall: '#9a6850', arch: '#b08868', far: '#7d5442', floor: '#8a7464', tint: [20, 9, 12], moss: 0, row: 17 },
    { wall: '#6d8f86', arch: '#8fae9e', far: '#4f746c', floor: '#74948a', tint: [2, 17, 24], moss: 0.8, row: 19 },
    { wall: '#7f849c', arch: '#a3a8bc', far: '#636880', floor: '#8d91a8', tint: [9, 10, 32], moss: 0, row: 23 },
  ];
  const EMBER = ['#fff0b8', '#e08a38', '#6a2416'], partAt = x => clamp(Math.floor(x / K.len), 0, 2), end = K.parts[2].end, pits = K.parts.flatMap(q => q.pits);
  const mist = (c, w, h, a, b, d) => { c.fillStyle = lg(c, 0, 0, 0, h, a, b, d); c.fillRect(-2, -2, w + 4, h + 4); };

  /* ---------- far away: the vaults behind the wall ---------- */
  const FAR = [
    (c, w, h) => { // brick vaults: beer for the kitchens, the furnace that heats the school, a hill of coal under its chute
      vaults(c, w, h, 3, P[0].far, { top: 70, fog: '#2a1410', seed: 4, row: 16 }, (c2, x, q, i) => {
        c2.fillStyle = lg(c2, 0, 60, 0, h, '#1c100e', '#3a211a', '#4a2c20'); c2.fillRect(x - q / 2, 40, q, h); Z.stones(c2, x - q / 2, 40, q, h - 40, '#5a3c30', i + 9, { row: 14 }); Z.dusk(c2, x - q / 2, 40, q, h - 40, 'up', 0.6);
        if (i === 0) for (let r = 0; r < 4; r++) { for (let k = 0; k < 4 - (r % 2); k++) Z.cellar.tun(c2, x - 114 + (r % 2) * 38 + k * 76, h - 6 - r * 70, 35, k % 2 ? '#7d5238' : '#8a5c3c', r * 4 + k, { tap: false, brand: false }); }
        if (i === 1) { for (const e of [-1, 1]) pipe(c2, [[x + e * 60, 200], [x + e * 60, 130], [x + e * 200, 130]], 15, '#7d5a48'); boiler(c2, x, h + 4, 220, h - 150, '#8a5438', { fire: EMBER }); }
        if (i === 2) { c2.fillStyle = lg(c2, 0, 80, 0, h, 'rgba(160,190,230,0.55)', 'rgba(160,190,230,0.04)'); const L = path([[x + 40, 60], [x + 104, 60], [x + 60, h], [x - 130, h]]); Quill.fill(c2, L, c2.fillStyle); form(c2, path([[x + 20, 96], [x + 124, 96], [x + 108, 150], [x + 36, 150]]), '#4b4a50', { w: 2 }); X.heap(c2, x - 6, h + 4, 300, 230, 6); }
      }); mist(c, w, h, 'rgba(30,12,10,0.3)', 'rgba(70,34,20,0.12)', 'rgba(30,12,10,0.24)'); },
    (c, w, h) => { // a cistern: rows of thin columns that fade away over still water, a well shaft full of moon
      c.fillStyle = lg(c, 0, 0, 0, h, '#0f2a30', '#22504f', '#3a7a74'); c.fillRect(0, 0, w, h); const R = B.rng(8);
      for (const [n, s, col, y, fog] of [[9, 0.5, '#3f7470', 170, 0.62], [6, 0.8, '#4a7f78', 130, 0.4], [4, 1.2, P[1].far, 80, 0.16]]) { const q = w / n; for (let i = 0; i < n; i++) { const x = (i + 0.5) * q, bw = 26 * s; Z.pillar(c, x, y, h - 70 + s * 50, bw, col, i + n); }
        const V = Quill.path(p => { p.rect(-4, -4, w + 8, y + 52 * s + 4); }), g = Quill.cut(c, box(-4, -4, w + 8, y + 60 * s + 8)); Z.stones(g, -4, -4, w + 8, y + 62 * s, col, n, { row: 14 * s + 3, moss: 0.4 }); g.globalCompositeOperation = 'destination-out'; for (let i = -1; i <= n; i++) { const a = (i + 0.5) * q + bwOf(s), b = (i + 1.5) * q - bwOf(s); Quill.fill(g, path([[a, y + 90 * s], [a, y + 10 * s], [a + 6, y - 60 * s, (a + b) / 2, y - 62 * s], [b - 6, y - 60 * s, b, y + 10 * s], [b, y + 90 * s]]), '#000'); } g.globalCompositeOperation = 'source-over'; Quill.glue(g);
        for (let i = -1; i <= n; i++) { const a = (i + 0.5) * q + bwOf(s), b = (i + 1.5) * q - bwOf(s); inkOn(c, path([[a, y + 60 * s], [a, y + 10 * s], [a + 6, y - 60 * s, (a + b) / 2, y - 62 * s], [b - 6, y - 60 * s, b, y + 10 * s], [b, y + 60 * s]], true), 1 + s * 0.8); }
        c.fillStyle = 'rgba(28,72,76,' + fog + ')'; c.fillRect(-2, -2, w + 4, h + 4); }
      const x = 600; c.fillStyle = lg(c, 0, 40, 0, h, 'rgba(214,240,240,0.5)', 'rgba(190,232,232,0.02)'); c.beginPath(); c.moveTo(x - 54, 0); c.lineTo(x + 54, 0); c.lineTo(x + 140, h); c.lineTo(x - 140, h); c.closePath(); c.fill(); line(c, [x + 6, -4, x + 6, 246], 3, '#7a6444', { a: 0, b: 0 }); Z.barrel(c, x + 6, 296, 40, 42, '#7a5a40', 3); iron(c, [x - 12, 256, x + 6, 236, x + 24, 256], 2.4, 3);
      c.fillStyle = lg(c, 0, h - 70, 0, h, 'rgba(120,200,192,0.5)', 'rgba(30,80,84,0.7)'); c.fillRect(-2, h - 70, w + 4, 74); const L = []; for (let i = 0; i < 60; i++) { const X1 = R(0, w), Y = h - 66 + R(0, 60), l = R(10, 46); L.push([X1, Y, X1 + l, Y]); } lines(c, L, 1.2, 'rgba(214,246,238,0.5)', { a: 0.5, b: 0.5 }); X.roots(c, w / 2, 0, w * 0.9, 130, 34, 5); },
    (c, w, h) => { // a rib vault with niches for the old headmasters, a rose window full of moon
      Z.stones(c, -2, -2, w + 4, h + 4, P[2].far, 6, { row: 21 }); mist(c, w, h, 'rgba(12,12,34,0.62)', 'rgba(20,22,50,0.2)', 'rgba(12,12,34,0.3)');
      for (let i = 0; i < 3; i++) { const x = 200 + i * 400;
        if (i === 1) { CPEN_rose(c, x, 196, 96); c.fillStyle = lg(c, 0, 200, 0, h, 'rgba(180,206,240,0.34)', 'rgba(180,206,240,0.02)'); c.beginPath(); c.moveTo(x - 84, 230); c.lineTo(x + 84, 230); c.lineTo(x + 40, h); c.lineTo(x - 250, h); c.closePath(); c.fill(); X.tomb(c, x, h + 6, 230, 120, '#7f849c', 1); }
        else { const N = path([[x - 86, h + 4], [x - 86, 210], [x - 82, 112, x, 92], [x + 82, 112, x + 86, 210], [x + 86, h + 4]]), O = path([[x - 100, h + 4], [x - 100, 208], [x - 96, 96, x, 74], [x + 96, 96, x + 100, 208], [x + 100, h + 4]]); form(c, O, '#8b90a8', { w: 2, ang: 0.3 }); Quill.fill(c, N, lg(c, x - 86, 0, x + 86, 0, '#14162c', '#2c3052', '#1c1e3a')); inkOn(c, N, 2); X.statue(c, x, h - 4, 296, '#8b90a8', i); Z.dusk(c, x - 84, 100, 168, h, 'down', 0.3); } }
      for (let i = 0; i < 3; i++) for (const e of [-1, 1]) { const x = 200 + i * 400, q = [x + e * 200, h + 10, x + e * 200, 300, x + e * 196, 190, x + e * 120, 60, x, -14]; line(c, q, 32, '#2a2c44', { smooth: true, a: 0, b: 0 }); line(c, q, 27, '#7a7f98', { smooth: true, a: 0, b: 0 }); line(c, q.map((v, k) => (k & 1 ? v : v + 5)), 5, 'rgba(206,212,236,0.45)', { smooth: true, a: 0, b: 0 }); line(c, q.map((v, k) => (k & 1 ? v : v - 7)), 4, 'rgba(24,24,48,0.45)', { smooth: true, a: 0, b: 0 }); } },
  ].map(fn => Z.pen(fn));
  const bwOf = s => 13 * s * 1.1;
  // a round window: twelve petals of old glass in stone, moonlight behind it
  function CPEN_rose(c, x, y, r) { const pal = ['#8fb0cc', '#5f86ac', '#c9d8e0', '#7a9cbc', '#a8a0c0']; form(c, oval(x, y, r * 1.2), '#9ba0b6', { w: 2.2 }); Quill.fill(c, oval(x, y, r * 1.03), '#1c1e34'); for (let k = 0; k < 12; k++) { const a = k * TAU / 12, m = a + TAU / 24, S = path([[x + Math.cos(m) * r * 0.36, y + Math.sin(m) * r * 0.36], [x + Math.cos(a + 0.04) * r * 0.8, y + Math.sin(a + 0.04) * r * 0.8], [x + Math.cos(m - 0.1) * r * 1.02, y + Math.sin(m - 0.1) * r * 1.02, x + Math.cos(m) * r, y + Math.sin(m) * r], [x + Math.cos(m + 0.1) * r * 1.02, y + Math.sin(m + 0.1) * r * 1.02, x + Math.cos(a + TAU / 12 - 0.04) * r * 0.8, y + Math.sin(a + TAU / 12 - 0.04) * r * 0.8]]); form(c, S, pal[k * 2 % 5], { w: 1.8, ang: m }); }
    form(c, oval(x, y, r * 0.32), '#dcd6b8', { w: 2.4 }); const St = Quill.path(p => { for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, q = (j % 2 ? 0.11 : 0.25) * r; p.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } p.closePath(); }); form(c, St, Z.BRASS, { w: 1.3 }); inkOn(c, oval(x, y, r * 1.04), 2.4); }

  /* ---------- things that stand on the wall side (foot at 0, 0) ---------- */
  const PAN = ['#8a5a44', '#6f8a62', '#b88a44', '#5f7f8a', '#8a4a4a', '#a89a70'];
  const PROP = {
    heap: [170, 100, c => { X.heap(c, 0, 0, 160, 62, 5); rod(c, [44, -100, 34, -60, 22, -26], 6, '#7d5a3a', 4); rod(c, [36, -103, 53, -98], 6, '#7d5a3a', 5); form(c, path([[10, -34], [34, -26], [30, -6, 20, 0], [6, -10, 10, -34]]), '#77757c', { w: 1.7 }); }],
    cart: [140, 100, c => X.tub(c, 0, 0, 118)],
    barrels: [140, 130, c => { Z.barrel(c, -29, 0, 48, 60, '#7c5539', 1); Z.barrel(c, 29, 0, 48, 60, '#6d4a34', 2); Z.barrel(c, 1, -60, 48, 56, '#85603f', 3); }],
    furnace: [130, 190, c => { pipe(c, [[-10, -100], [-10, -186]], 13, '#4f4d54'); boiler(c, 0, 0, 104, 116, '#5d5a62', { fire: EMBER }); }],
    jars: [150, 160, c => rack(c, -64, 0, 128, 150, 3, null, PAN, '#7a5236')],
    wellhead: [170, 180, c => { for (const e of [-1, 1]) QB.beam(c, e * 52, -40, e * 50, -136, 11, '#7a5a40', e + 3); rod(c, [-60, -112, 60, -112], 9, '#8a6848', 2); for (let i = 0; i < 6; i++) line(c, [-12 + i * 5, -118, -10 + i * 5, -106], 2.6, '#a68c5e', { a: 0, b: 0 }); iron(c, [60, -112, 72, -112, 72, -96, 80, -96], 3.6, 3); line(c, [6, -108, 6, -78], 2, '#a68c5e', { a: 0, b: 0 }); Z.barrel(c, 6, -54, 26, 25, '#6d4a34', 4);
      const Rf = path([[-80, -126], [-50, -170], [50, -170], [80, -126]]); CPEN.pitch(c, Rf, -170, -126, '#7d4c40', 4, 9); QB.beam(c, -54, -170, 54, -170, 7, '#6a4a36', 5); QB.beam(c, -82, -125, 82, -125, 7, '#6a4a36', 6); Z.stones(c, -62, -50, 124, 52, '#7f9d92', 8, { row: 14, moss: 0.9 }); inkOn(c, box(-62, -50, 124, 50), 2); X.slab(c, 0, -48, 138, 13, '#9ab4a6', 4); }],
    stal: [140, 140, c => { for (const [x, w, h, s] of [[-40, 34, 70, 1], [34, 40, 96, 2], [-4, 46, 128, 3], [58, 22, 40, 4], [-60, 18, 28, 5]]) X.spike(c, x, 0, w, h, '#7fa394', s); }],
    column: [110, 180, c => { const q = Quill.cut(c, path([[-24, 0], [-24, -140], [-12, -150], [-4, -138], [8, -158], [16, -142], [24, -146], [24, 0]])); Z.stones(q, -26, -160, 52, 162, '#8aa89c', 12, { row: 20, moss: 0.8 }); Quill.glue(q); Z.round(c, -24, -150, 48, 150, 1.1); inkOn(c, path([[-24, 0], [-24, -140], [-12, -150], [-4, -138], [8, -158], [16, -142], [24, -146], [24, 0]]), 2); X.slab(c, 0, 0, 68, 18, '#8aa89c', 3); X.slab(c, 0, -18, 58, 8, '#9ab4a6', 5); CPEN.ivy(c, -14, 0, 118, 30, 3); }],
    frogs: [140, 80, c => { X.slab(c, -38, 0, 50, 15, '#7f9d92', 2); X.slab(c, 34, 0, 62, 24, '#8aa89c', 3); X.toad(c, -36, -14, 46, '#8a7844', 1); X.toad(c, 36, -23, 62, '#6f8447', -1); QB.grass && QB.grass(c, -62, 66, () => 1, 11, ['#3f5a34', '#5a7a42', '#7f9a55'], 3); }],
    tomb: [180, 120, c => { X.tomb(c, 0, 0, 160, 80, '#8f95ae', 0); X.sheets(c, 40, -80, 44, 3, 3); Z.lampPost && line(c, [0, 0, 0, 0], 0.1); }],
    bust: [90, 180, c => X.bust(c, 0, 0, 160, '#8f95ae', 3)],
    papers: [150, 170, c => { X.sheets(c, -44, 0, 44, 10, 3); X.sheets(c, 48, 0, 40, 7, 5); X.sheets(c, 2, 0, 46, 15, 8); const P1 = path([[-58, -96], [-30, -104], [-27, -92], [-55, -84]]); form(c, P1, '#ebe0c0', { w: 1.2, ang: 0 }); lines(c, [[-53, -94, -36, -98], [-52, -90, -40, -93]], 0.8, '#8a3a34', { a: 0.1, b: 0.1 }); }],
    desk: [160, 156, c => { for (const y of [-104, -84, -66]) panel(c, -15, y, 30, 8, '#7a5236', { w: 1.3 }); for (const x of [-17, 13]) panel(c, x, -112, 5, 112, '#6b4630', { w: 1.4 }); for (const x of [-14.5, 15.5]) form(c, oval(x, -114, 4), '#8a6040', { w: 1.2 }); Z.table(c, 0, 0, 124, 54, '#6b4630'); X.sheets(c, 40, -54, 32, 5, 6); X.sheets(c, -42, -54, 30, 8, 9); // somebody left in a hurry, long ago: the essay, the quill in its pot, the hat
      form(c, path([[-20, -54], [-16, -58], [18, -58], [22, -54]]), '#ebe0c0', { w: 1.1, ang: 0 }); form(c, path([[6, -58], [7, -68], [17, -68], [18, -58]]), '#3a4450', { w: 1.1 }); line(c, [12, -66, 20, -82, 32, -92], 3.4, '#d9cfb8', { smooth: true, a: 0, b: 0.8 }); line(c, [12, -66, 21, -82, 33, -92], 0.9, INK, { smooth: true, a: 0, b: 0.4 }); form(c, path([[-36, -106], [-27, -113, -24, -131], [-20, -144, -7, -140], [-13, -132, -8, -114], [0, -112, 5, -103], [-14, -100, -36, -106]]), '#4a5468', { w: 1.5 }); line(c, [-25, -118, -17, -114, -8, -117], 2.6, '#8f7440', { smooth: true, a: 0, b: 0 }); }],
    scrolls: [130, 160, c => { panel(c, -56, -150, 112, 150, '#6b4630', { w: 2 }); c.fillStyle = '#1c1412'; c.fillRect(-48, -142, 96, 134); const R = B.rng(3); for (let j = 0; j < 5; j++) { for (let i = 0; i < 6; i++) if (R() < 0.88) { const x = -39 + i * 15.6, y = -124 + j * 26.6, O = oval(x, y, 7.2); form(c, O, R.pick(['#e2d4ae', '#cdbb94', '#d6c69e']), { w: 1.1, cross: false }); inkOn(c, oval(x + 0.4, y, 3.6), 0.8, '#7a6242'); c.fillStyle = '#3a2c22'; c.beginPath(); c.arc(x + 0.4, y, 1.3, 0, TAU); c.fill(); if (R() < 0.4) line(c, [x, y + 6, x + 2, y + 13], 1.6, '#8a3a34', { a: 0, b: 0.3 }); } QB.beam(c, -50, -114 + j * 26.6, 50, -114 + j * 26.6, 5, '#7a5236', j); } panel(c, -61, -158, 122, 9, '#7a5236', { w: 1.6 }); }],
  };
  const LIST = [['heap', 'barrels', 'cart', 'furnace', 'jars', 'heap', 'barrels'], ['column', 'stal', 'wellhead', 'frogs', 'stal', 'column'], ['bust', 'papers', 'tomb', 'desk', 'scrolls', 'bust', 'papers']];
  const prop = k => { const [w, h, fn] = PROP[k]; return sp('gl' + k, w + 24, h + 24, w / 2 + 12, h + 14, fn, 1.6); };

  /* ---------- the near wall, the floor, what stands on it ---------- */
  const links = (c, x, y0, y1, r = 3.4) => { for (let y = y0, i = 0; y < y1; y += r * 2.4, i++) { const O = oval(x, y + r * 1.4, i % 2 ? r * 0.36 : r, r * 1.6); inkOn(c, O, r * 0.95); inkOn(c, O, r * 0.4, '#8a868c'); } };
  // one bay of the wall (430 wide): a pillar, an arch to the vaults behind, a cornice
  const archOf = d => path([[74 - d, 10], [74 - d, -178], [74 - d, -332 - d, 228, -332 - d], [382 + d, -332 - d, 382 + d, -178], [382 + d, 10]]);
  const bay = k => sp('glbay' + k, 432, 472, 1, 471, c => {
    const q = P[k], O = archOf(18), I = archOf(0), g = Quill.cut(c, box(-1, -472, 432, 474)); Z.stones(g, -1, -472, 432, 474, q.wall, k + 21, { row: q.row, moss: q.moss }); Z.dusk(g, -1, -472, 432, 330, 'up', 0.6);
    Quill.fill(g, O, Z.T(q.arch)); g.save(); O.on(g); g.clip(); Quill.dabs(g, [50, -360, 360, 370], [lt(q.arch, 0.3), dk(q.arch, 0.35)], 90, { size: [8, 24], a: 0.4, turn: 3, seed: k + 2 }); g.restore(); g.globalCompositeOperation = 'destination-out'; Quill.fill(g, I, '#000'); g.globalCompositeOperation = 'source-over'; Quill.glue(g);
    const L = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * (1 + i / 14), e = Math.cos(a), f = Math.sin(a); L.push([228 + e * 154, -178 + f * 154, 228 + e * 172, -178 + f * 172]); } for (let y = -152; y < 0; y += 26) L.push([56, y, 74, y], [382, y, 400, y]); lines(c, L, 1.4, 'rgba(24,14,18,0.75)', { a: 0, b: 0 }); inkOn(c, O, 1.8); inkOn(c, I, 2.4); form(c, path([[214, -326], [242, -326], [248, -358], [208, -358]]), lt(q.arch, 0.1), { w: 1.8 });
    c.save(); const sh = lg(c, 74, 0, 100, 0, 'rgba(10,6,10,0.6)', 'rgba(10,6,10,0)'); c.fillStyle = sh; c.fillRect(74, -178, 26, 178); c.restore(); Z.pillar(c, 17, -474, 2, 34, lt(q.wall, 0.14), k + 4);
    // the bay's own bit: chains and a hook, hanging roots and ivy, a cobweb with its keeper
    if (k === 0) for (const [x, l] of [[126, 128], [330, 84]]) { links(c, x, -472, -472 + l); iron(c, [x, -472 + l, x, -462 + l, x + 9, -452 + l, x, -442 + l, x - 9, -450 + l], 4, 3, '#77757c'); }
    if (k === 1) { X.roots(c, 228, -472, 400, 120, 20, 5); CPEN.ivy(c, 404, 0, 250, 40, 4); }
    if (k === 2) { const x = 36, y = -444, L2 = []; for (let i = 0; i < 6; i++) { const a = 0.06 + i * 0.29; L2.push([x, y, x + Math.cos(a) * 112, y + Math.sin(a) * 112]); } for (let r = 22; r < 108; r += 16) for (let i = 0; i < 5; i++) { const a = 0.06 + i * 0.29, b = a + 0.29, m = (a + b) / 2; L2.push([x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(m) * r * 0.88, y + Math.sin(m) * r * 0.88, x + Math.cos(b) * r, y + Math.sin(b) * r]); } lines(c, L2, 0.9, 'rgba(214,220,236,0.5)', { smooth: true, a: 0, b: 0 }); line(c, [x + 66, y + 58, x + 66, y + 96], 0.8, 'rgba(214,220,236,0.7)', { a: 0, b: 0 }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) line(c, [x + 66, y + 100, x + 66 + s * 9, y + 88 + i * 6, x + 66 + s * 13, y + 98 + i * 6], 1.2, '#1c1620', { a: 0, b: 0.5 }); form(c, oval(x + 66, y + 104, 5.6, 7), '#3a3040', { w: 1.1 }); ball(c, x + 66, y + 96, 3.4, '#3a3040', { w: 0.9 }); } });
  const slabs = k => sp('glfloor' + k, 514, 152, 1, 7, c => { const q = P[k], R = B.rng(k + 2); Z.stones(c, -1, 10, 514, 136, q.floor, k + 31, { row: 27, moss: q.moss }); Z.dusk(c, -1, 14, 514, 132, 'down', 0.85);
    for (let x = 0, i = 0; x < 512; i++) { const w = i > 6 ? 512 - x : Math.min(512 - x, R(58, 84)); X.slab(c, x + w / 2, 17, w - 0.6, 17, lt(q.floor, 0.14 + R(0, 0.14)), i + k * 9); x += w; }
    if (q.moss) { for (let i = 0; i < 7; i++) { const x = 20 + i * 70 + R(0, 30), w = R(20, 46); QB.grass(c, x, x + w, () => 2, R(5, 9), ['#3f5a34', '#5a7a42', '#7f9a55'], 4); } CPEN_drips(c, R); } });
  const CPEN_drips = (c, R) => { const L = []; for (let i = 0; i < 22; i++) { const x = R(0, 512), l = R(8, 26); L.push([x, 14, x + R(-3, 3), 14 + l * 0.6, x + R(-3, 3), 14 + l]); } lines(c, L, 2.4, '#54743f', { smooth: true, a: 0, b: 0.8 }); };
  // what a ledge is: h high, w wide (its top is where they stand)
  const ledge = (k, w, h) => sp('glled' + [k, w, h], w + 40, h + 34, w / 2 + 20, h + 16, c => {
    const x = -w / 2, tall = h > 120;
    if (k === 0) { // crates, or a stand of boards with barrels and coal on it
      if (tall) { for (const s of [-1, 1]) QB.beam(c, s * (w / 2 - 9), 0, s * (w / 2 - 9), -h + 4, 11, '#6d4a34', s + 3); for (let j = 1; j < 3; j++) QB.beam(c, x + 2, -h + 16 + j * 50, w / 2 - 2, -h + 16 + j * 50, 9, '#7a5236', j); for (const [s, a, b] of [[1, -h + 60, -h + 16], [-1, -h + 60, -h + 16]]) QB.beam(c, s * (w / 2 - 10), a, s * (w / 2 - 40), b, 7, '#6d4a34', s + 8);
        for (let j = 0; j < 3; j++) { const Y = j === 2 ? 0 : -h + 11 + (j + 1) * 50; if (j % 2) { Z.barrel(c, -18, Y, 32, 37, '#7c5539', 1); Z.barrel(c, 18, Y, 30, 34, '#6d4a34', 2); } else { Z.crate(c, -14, Y, 42, 33, j + 2, '#85603f'); X.heap(c, 26, Y, 34, 19, j + 3); } } }
      else { const q = (w - 10) / 2, bh = h - 10; for (let j = 0; j < 2; j++) Z.crate(c, x + 5 + q / 2 + j * q, 0, q - 1, bh, j + 5, j ? '#7d5a40' : '#8a6444'); }
      QB.beam(c, x - 4, -h + 7, w / 2 + 4, -h + 7, 14, '#9a7248', 7); }
    if (k === 1) { // a mossy pier with a wide head
      const q = tall ? 0.33 : 0.4, W2 = w * q * 2, P1 = box(-W2 / 2, -h + 18, W2, h - 18), g = Quill.cut(c, P1); Z.stones(g, -W2 / 2, -h + 18, W2, h - 16, '#7f9d92', h, { row: 18, moss: 0.9 }); Quill.glue(g); Z.round(c, -W2 / 2, -h + 18, W2, h - 18, 1.1); inkOn(c, P1, 2);
      const m = Math.min(h * 0.5, 54); X.gargoyle(c, 0, -h * 0.52, m, '#8aa89c', { shut: 1 }); X.slab(c, 0, 0, W2 + 18, 13, '#7f9d92', 2); X.slab(c, 0, -h + 27, W2 + 20, 11, '#8aa89c', 3); X.slab(c, 0, -h + 17, w, 17, '#9ab4a6', h);
      QB.grass(c, x + 3, w / 2 - 3, () => -h + 2, 7, ['#3f5a34', '#5a7a42', '#7f9a55'], 5); const L = [], R = B.rng(h); for (let X1 = x + 6; X1 < w / 2 - 4; X1 += R(9, 17)) L.push([X1, -h + 4, X1 + R(-2, 2), -h + 12, X1 + R(-3, 3), -h + R(18, 34)]); lines(c, L, 2.6, '#54743f', { smooth: true, a: 0, b: 0.8 }); }
    if (k === 2) { if (tall) { // folios nobody took back, homework between the pages
        const R = B.rng(9); for (let j = 0, Y = 0; j < 6; j++) { const last = j === 5, bh = last ? h + Y : (h / 6) * (j % 2 ? 0.9 : 1.1), q = last ? w : w - R(4, 22), X1 = -q / 2 + (last ? 0 : R(-5, 5)), col = Z.COVER[(j * 2 + 1) % Z.COVER.length], s = j % 2 ? 1 : -1, bk = s > 0 ? X1 + q : X1; Y -= bh; const PG = box(X1 + (s > 0 ? 4 : 8), Y + 3, q - 12, bh - 6); Quill.fill(c, PG, lg(c, 0, Y, 0, Y + bh, '#cbb98c', '#e6dab6', '#a99870')); const L = []; for (let v = Y + 6; v < Y + bh - 4; v += 2.2) L.push([X1 + 7, v, X1 + q - 9, v + R(-0.4, 0.4)]); lines(c, L, 0.6, 'rgba(96,74,50,0.6)', { a: 0, b: 0 });
          for (const y of [Y, Y + bh - 5]) form(c, box(X1, y, q, 5), col, { w: 1.4, ang: 0, cross: false }); form(c, path([[bk, Y], [bk + s * 7, Y + bh * 0.3, bk + s * 7, Y + bh * 0.7, bk, Y + bh], [bk - s * 9, Y + bh], [bk - s * 9, Y]]), col, { w: 1.7, ang: 1.5 }); for (const u of [0.24, 0.5, 0.76]) line(c, [bk - s * 8, Y + bh * u, bk + s * 4, Y + bh * u], 2, '#b8924c', { a: 0, b: 0 }); if (j % 3 === 1) Quill.fill(c, path([[X1 + 20, Y + bh * 0.4], [X1 + 6 - s * 2, Y + bh * 0.4 + 2], [X1 - 6, Y + bh * 0.5 + 6], [X1 - 2, Y + bh * 0.5 + 9], [X1 + 20, Y + bh * 0.55]]), '#e2d4ae'); } }
      else X.tomb(c, 0, 0, w, h, '#8f95ae', Math.round(h) & 1); }
  }, 1.6);
  // the gate's keeper: a horned stone head at the ceiling, the iron comes out of its mouth
  const keeper = k => sp('glkeep' + k, 140, 330, 70, 312, c => { const q = P[k].wall, g = Quill.cut(c, box(-28, -312, 56, 220)); Z.stones(g, -28, -312, 56, 222, lt(q, 0.1), k + 8, { row: 20, moss: P[k].moss }); Quill.glue(g); Z.round(c, -28, -312, 56, 220, 1); inkOn(c, box(-28, -314, 56, 222), 2.2); X.slab(c, 0, -92, 76, 12, lt(q, 0.16), 3); X.gargoyle(c, 0, -60, 92, lt(q, 0.2)); }, 1.6);
  const bars = () => sp('gliron', 64, 262, 32, 252, c => { for (const x of [-9, 0, 9]) { iron(c, [x, -250, x, -7], 6, 4 + x); form(c, path([[x - 4.6, -9], [x + 4.6, -9], [x, 4]]), '#8a868c', { w: 1.1, cross: false }); } for (let y = -236; y < -10; y += 38) { panel(c, -15, y, 30, 8, '#66636a', { w: 1.4 }); for (const x of [-9, 0, 9]) ball(c, x, y + 4, 1.7, '#a29ea4', { w: 0.6 }); } }, 1.6);
  const deck = w => sp('gldeck' + w, w + 20, 44, 10, 14, c => { QB.boards(c, 0, 0, w, 14, '#8a6444', 4, { up: true, row: 17 }); inkOn(c, box(0, 0, w, 14), 1.8); c.fillStyle = 'rgba(255,240,206,0.35)'; c.fillRect(1, 0.6, w - 2, 1.8); for (const x of [8, w - 17]) { panel(c, x, -2, 9, 18, '#66636a', { w: 1.3 }); ball(c, x + 4.5, 3, 1.5, '#a29ea4', { w: 0.6 }); ball(c, x + 4.5, 11, 1.5, '#a29ea4', { w: 0.6 }); } }, 1.6);
  const leverArt = () => sp('gllever', 64, 42, 32, 34, c => { panel(c, -21, -12, 42, 13, '#5a575e', { w: 1.7 }); for (const x of [-15, 15]) ball(c, x, -6, 2, '#a29ea4', { w: 0.7 }); form(c, path([[-12, -11], [-12, -25, 0, -25], [12, -25, 12, -11]]), Z.BRASS, { w: 1.6 }); line(c, [-6, -13, 0, -22, 6, -13], 1.4, INK, { smooth: true, a: 0, b: 0 }); }, 1.8);
  const arm = () => sp('glarm', 34, 64, 17, 52, c => { iron(c, [0, 1, 0, -32], 5.6, 3, '#7a777e'); ball(c, 0, -37, 7.4, '#b8772e', { w: 1.6 }); }, 1.8);
  const lantern = (col, v = 0) => sp('gllan' + col + v, 72, 74, 36, 6, c => { if (v) { iron(c, [0, 0, 0, 10], 2.2, 3, Z.BRASS); form(c, path([[-6, 9], [6, 9], [8, 15], [-8, 15]]), Z.BRASS, { w: 1.2 }); const O = oval(0, 28, 13.5, 13); Quill.fill(c, O, rg(c, 2, 26, 1, 14, '#fff6dc', lt(col, 0.4), Z.T(col))); lines(c, [[-9, 18, -12.6, 28, -8, 39], [0, 15, 0, 41], [9, 18, 12.6, 28, 8, 39]], 1.1, 'rgba(60,36,24,0.7)', { smooth: true, a: 0, b: 0 }); inkOn(c, O, 1.7); form(c, path([[-7, 40], [7, 40], [4, 46], [-4, 46]]), Z.BRASS, { w: 1.2 }); } else Z.lamp(c, 0, -2, 46, col, 1); }, 1.8);
  // a lantern room: a snug in the dark, panelled. 240 wide, foot of the left wall at (0, 0)
  const snug = k => sp('glsnug' + k, 290, 334, 25, 322, c => { QB.boards(c, 0, -320, 240, 322, '#7d573c', k + 2, { up: true, row: 26 }); Z.dusk(c, 0, -320, 240, 200, 'up', 0.45); for (let i = 0; i < 4; i++) panel(c, 6 + i * 57, -92, 54, 82, '#6b4630', { w: 1.5 }); panel(c, 0, -102, 240, 11, '#85603f', { w: 1.6 }); panel(c, 0, -10, 240, 11, '#5f3f2b', { w: 1.6 });
    // a stove with a kettle, a shelf of tins, a chair somebody else has taken
    pipe(c, [[52, -84], [52, -320]], 7, '#4b4a50'); const S = path([[24, -6], [22, -60], [24, -74, 52, -76], [80, -74, 82, -60], [80, -6]]); form(c, S, '#55525a', { w: 2 }); const D = path([[36, -20], [36, -44], [38, -54, 52, -54], [66, -54, 68, -44], [68, -20]]); Quill.fill(c, D, rg(c, 52, -30, 2, 24, '#ffe7a4', '#e08a38', '#7a2f1c')); for (const x of [44, 52, 60]) iron(c, [x, -20, x, -53], 2.6, x); inkOn(c, D, 2); for (const x of [32, 72]) panel(c, x - 4, -7, 8, 8, '#3f3d44', { w: 1.2 }); panel(c, 18, -80, 68, 6, '#66636a', { w: 1.4 });
    const KT = path([[34, -82], [28, -100, 44, -104], [60, -104], [76, -100, 70, -82]]); form(c, KT, '#a8623c', { w: 1.6 }); line(c, [70, -92, 80, -96, 82, -106], 4, INK, { smooth: true, a: 0, b: 0.2 }); line(c, [70, -92, 80, -96, 82, -105], 2, '#b8744a', { smooth: true, a: 0, b: 0.2 }); iron(c, [40, -103, 42, -118, 62, -118, 64, -103], 2.4, 3); ball(c, 52, -106, 2.4, '#3f3d44');
    for (const e of [30, 104]) Z.bracket(c, e, -170, 14, 18, e < 60 ? 1 : -1); panel(c, 18, -178, 98, 7, '#85603f', { w: 1.5 }); const R = B.rng(k + 5); for (let x = 28; x < 110; x += 17) { if (R() < 0.5) Z.cellar.crock(c, x, -178, 15, R(19, 27), R.pick(PAN), R.int(0, 5)); else Z.jar(c, x, -178, R(20, 28), R.pick(PAN), 'leaf', x); }
    Z.rug(c, 128, -3, 176, 7, k ? '#8a6a34' : '#4a5f6c'); Z.armchair(c, 178, 0, 104, k ? '#3f6068' : '#7d3f36', -1); Z.cat(c, 176, -40, 52, k ? '#cfc4b0' : '#a5703f');
    // the round window onto nothing but earth, and who digs there
    form(c, oval(176, -168, 34), '#85603f', { w: 2 }); const O = oval(176, -168, 25); Quill.fill(c, O, '#3a2a20'); inside(c, O, () => { Quill.dabs(c, [150, -194, 52, 52], ['#5a4230', '#2a1e18', '#6a5038'], 26, { size: [6, 16], a: 0.6, turn: 3 }); for (const [x, y, r] of [[160, -176, 3], [192, -182, 4], [166, -154, 3]]) form(c, oval(x, y, r * 1.3, r), '#8a7f74', { w: 0.8, cross: false }); form(c, Quill.shaggy(path([[160, -140], [160, -164, 178, -164], [196, -164, 196, -140]]), 3, 1.4, 3), '#4a4248', { w: 1.4 }); form(c, path([[172, -158], [170, -166, 178, -167], [186, -166, 184, -158], [178, -153, 172, -158]]), '#c08a80', { w: 1.1, cross: false }); for (const e of [-1, 1]) { form(c, path([[178 + e * 8, -146], [178 + e * 19, -152, 178 + e * 17, -143], [178 + e * 12, -138, 178 + e * 8, -146]]), '#c08a80', { w: 1, cross: false }); } }); inkOn(c, O, 2);
    for (const x of [0, 240]) QB.beam(c, x, 1, x, -322, 20, '#5f3f2b', x + 3); QB.beam(c, -8, -314, 248, -314, 14, '#6b4630', 9); }, 1.6);

  /* ---------- the dark ---------- */
  let cv = null, g2 = null; const Q = 0.5, HOLE = wipeable({});
  // a round hole: full to `a` of its radius, gone at 1
  const hole = a => HOLE[a] || (HOLE[a] = (() => { const q = document.createElement('canvas'); q.width = q.height = 160; const c = q.getContext('2d'), g = c.createRadialGradient(80, 80, 0, 80, 80, 80); g.addColorStop(0, '#000'); for (let i = 0; i <= 10; i++) { const u = i / 10; g.addColorStop(a + (1 - a) * u, 'rgba(0,0,0,' + Math.pow(1 - u, 1.7).toFixed(3) + ')'); } c.fillStyle = g; c.fillRect(0, 0, 160, 160); return q; })());
  const near = (x, V, cx, m = 90) => x > cx + V.x - m && x < cx + V.x + V.w + m;
  // how much of the whole place shines: the end of the class
  function glory(ph) { if (!ph.done) return 0; if (ph._doneAt == null) ph._doneAt = G.clock; return clamp((G.clock - ph._doneAt) * 0.9, 0, 1); }
  function night(st) {
    const ph = st.ph, V = Cam.view(), cx = st.cam.x, t = G.clock, w = Math.ceil(W * Q), h = Math.ceil(H * Q); if (!cv) { cv = document.createElement('canvas'); g2 = cv.getContext('2d'); }
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const s = w / V.w, X = x => (x - cx - V.x) * s, Y = y => (y - st.cam.y - V.y) * s, g = g2;
    const u = (cx + V.x + V.w / 2) / K.len - 0.5, i = clamp(Math.floor(u), 0, 1), f = clamp((u - i - 0.42) / 0.16, 0, 1), a = P[i].tint, b = P[i + 1].tint, c = a.map((q, n) => Math.round(q + (b[n] - q) * f));
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(' + c.join() + ',' + (0.85 * (1 - glory(ph) * 0.92)) + ')'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out';
    const cut = (x, y, r, k, q = 0.1) => { if (!near(x, V, cx, r)) return; g.globalAlpha = k; g.drawImage(hole(q), X(x) - r * s, Y(y) - r * s, r * 2 * s, r * 2 * s); };
    // the wand: bright to its rim, a breath of light past it
    const o = wizGlowCenter(ph), R = wizGlowR(ph), lt = G.players[ph.light], fd = G.players[ph.find]; o.x += cx; o.y += st.cam.y;
    const wob = 1 + 0.012 * Math.sin(t * 9) + 0.01 * Math.sin(t * 23); cut(o.x, o.y, R * 1.12 * wob, 1, 0.74); cut(o.x, o.y, R * 2.3, 0.5, 0); cut(lt.x + cx + 11, lt.y + 14, 60, 0.9, 0.3); cut(fd.x + cx + 11, fd.y + 14, 40, 0.5, 0.2);
    for (const q of ph.torches) if (q.lit) cut(q.x, F - K.torch.up - 16, K.torch.r * 1.35 * (0.97 + 0.03 * Math.sin(t * 11 + q.x)), 0.95, 0.4);
    for (const q of ph.posts) if (q.lit) cut(q.x, F - 60, 84, 0.85, 0.2);
    for (const q of ph.caps) { const l = capLit(q); cut(q.x, F - 24, 40 + 52 * l, 0.35 + 0.6 * l, 0.3); }
    for (const q of ph._cand || []) if (q.k > 0.05) cut(q.x, q.y - 22, 62 * q.k, 0.8, 0.12);
    for (const q of ph._prop || []) if (q.k === 'furnace') cut(q.x, F - 48, 110 + 5 * Math.sin(t * 7), 0.8, 0.1);
    for (const pt of K.parts) if (pt.room) { const m = (pt.room[0] + pt.room[1]) / 2; if (near(m, V, cx, 260)) { g.globalAlpha = 0.96; g.drawImage(hole(0.62), X(m - 178), Y(F - 420), 356 * s, 560 * s); g.fillRect(X(pt.room[0] + 6), Y(F - 316), 228 * s, 400 * s); } }
    { const c0 = st.hm; cut(c0.x, c0.y - 20, 88, 0.85, 0.25); } g.globalAlpha = 1;
  }
  const lay = (st, op) => { const V = Cam.view(); ctx.save(); ctx.globalCompositeOperation = op; ctx.drawImage(cv, st.cam.x + V.x - 0.5, st.cam.y + V.y - 0.5, V.w + 1, V.h + 1); ctx.restore(); };
  const capLit = q => (q.t > 0 ? clamp(q.t * 1.2, 0, 1) : 0);

  /* ---------- once: where candles, props and mice are ---------- */
  // where the arch over (x, y) ends, if there is no wall behind that spot: what is there has to hang or stand
  const under = (x, y) => { const d = Math.abs(((x % 430) + 430) % 430 - 228); return d < 148 && y > F - 178 - Math.sqrt(154 * 154 - d * d) + 6 ? F - 178 - Math.sqrt(154 * 154 - d * d) : 0; };
  function dress(ph) {
    ph._prop = []; ph._cand = []; const R = B.rng(35);
    const free = (x, m) => !ph.pits.some(p => x > p.x0 - m && x < p.x1 + m) && !ph.solids.some(r => (r.kind === 'ledge' || r.kind === 'gate') && x > r.x0 - m && x < r.x1 + m) && !ph.torches.some(q => Math.abs(q.x - x) < m * 0.6) && !ph.posts.some(q => Math.abs(q.x - x) < m * 0.7) && !K.parts.some(q => q.room && x > q.room[0] - m && x < q.room[1] + m) && Math.abs(x - end - 40) > 130;
    K.parts.forEach((pt, k) => { let i = k; for (let x = pt.x0 + 175; x < pt.x1 - 30; x += 24) { const w = PROP[LIST[k][i % LIST[k].length]][0] / 2; if (free(x, w - 4)) { ph._prop.push({ k: LIST[k][i++ % LIST[k].length], x: x + 4, flip: R.sign() }); x += w * 2 + 6; } }
      for (let x = pt.x0 + 130, j = 0; x < pt.x1 - 60; x += R(105, 165), j++) { if (pt.room && x > pt.room[0] - 30) break; if (ph.gates.some(q => Math.abs(q.x - x) < 44) || ph.torches.some(q => Math.abs(q.x - x) < 26)) continue; const led = ph.solids.find(r => r.kind === 'ledge' && x > r.x0 - 8 && x < r.x1 + 8 && r.y0 < F - 40), y = F - [118, 176, 146, 206][j % 4]; if (led && y > led.y0 - 40) continue; ph._cand.push({ x, y, v: j % 3, n: 1 + (j * 7) % 3, k: 0, on: false, top: under(x, y) }); } });
  }

  /* ---------- the wall side ---------- */
  function backdrop(st) {
    const ph = st.ph; if (!ph.solids) return false; if (!ph._look) { ph._look = 1; Lumen.look({ day: 0.9, dayCol: '#e8ecff', sunOff: true, rays: 0, haze: 0, soft: 0.45, shadow: 0.5, shadowTint: '#0c0a20', lightTint: '#fff0d0', bloom: 0.2, vignette: 0.34, mist: 0.04 }); }
    // each place has its own vaults; they change behind the panelled wall of the lantern room between them
    const V = Cam.view(), cx = st.cam.x + V.x, cam = { x: cx, y: 0 };
    for (let i = 0; i < 3; i++) { const x0 = i ? i * K.len - 120 - st.cam.x : -9999, x1 = i < 2 ? (i + 1) * K.len - 120 - st.cam.x : 9999; if (x1 < V.x || x0 > V.x + V.w) continue; ctx.save(); ctx.beginPath(); ctx.rect(Math.max(x0, -50), -200, Math.min(x1, W + 200) - Math.max(x0, -50), H + 400); ctx.clip(); WZA.wall('glfar' + i, 1200, 560, 0.5, cam, FAR[i]); ctx.restore(); } return true;
  }
  // the flash: strokes of light, long and short, that shoot out to the edge of what it reaches (u: 0..1)
  function rays(x, y, R, u, col, k) {
    const e = 1 - (1 - u) * (1 - u); ctx.fillStyle = col; ctx.beginPath();
    for (let i = 0; i < 52; i++) { if (i % 3 === 0 ? k : !k) continue; const h = hash(i, 21), a = (i + (h % 7) * 0.09) * TAU / 52, r1 = R * (0.42 + 0.68 * e) * (0.9 + (h >>> 4) % 9 * 0.018), l = (R * (0.14 + (h >>> 8) % 8 * 0.035)) * (1 - u * 0.8), w = (k ? 3.4 : 2.4) * (1 - u) + 0.5, C = Math.cos(a), S = Math.sin(a), m = r1 - l * 0.3; ctx.moveTo(x + C * r1, y + S * r1); ctx.lineTo(x + C * m - S * w, y + S * m + C * w); ctx.lineTo(x + C * (r1 - l), y + S * (r1 - l)); ctx.lineTo(x + C * m + S * w, y + S * m - C * w); ctx.closePath(); }
    ctx.fill();
  }
  function back(st) {
    const ph = st.ph, V = Cam.view(), cx = st.cam.x, t = G.clock; if (!ph._cand) dress(ph); const x0 = cx + V.x, x1 = x0 + V.w;
    for (let i = Math.max(0, Math.floor(x0 / 430)); i * 430 < x1; i++) { const x = i * 430, k = partAt(x + 215); if (x > K.parts[2].x1) break; blitSprite(bay(k), x, F + 1); }
    for (const pt of K.parts) if (pt.room && pt.room[1] > x0 - 40 && pt.room[0] < x1 + 40) blitSprite(snug(partAt(pt.x0)), pt.room[0], F + 1);
    for (const q of ph._prop) if (near(q.x, V, cx, 100)) { WZA.shade(q.x, F, PROP[q.k][0] * 0.9, 0.4); put(prop(q.k), q.x, F + 1, 1, 0, q.k === 'tomb' || q.k === 'papers' ? 1 : q.flip); if (q.k === 'furnace') for (const d of [-9, 5]) WZA.flame(q.x + d * q.flip, F - 14, 20, t, d + 20); }
    // brackets with candles
    for (const q of ph._cand) if (near(q.x, V, cx, 60)) { if (q.top) blitSprite(sp('glhang' + q.n + '-' + Math.round(q.y - q.top), 70, Math.round(q.y - q.top) + 40, 35, Math.round(q.y - q.top) + 20, c => { const w = 18 + q.n * 9, l = Math.round(q.y - q.top); links(c, 0, -l, -62); for (const e of [-1, 1]) iron(c, [0, -60, e * w * 0.5, -44, e * w * 0.5, 2], 2, 3); ball(c, 0, -60, 3, '#8a868c', { w: 1 }); form(c, path([[-w / 2 - 2, 0], [w / 2 + 2, 0], [w * 0.3, 9, 0, 9], [-w * 0.3, 9, -w / 2 - 2, 0]]), '#66636a', { w: 1.3 }); }, 1.6), q.x, q.y); else blitSprite(sp('glbrack' + q.n, 64, 40, 32, 6, c => { const w = 14 + q.n * 8; iron(c, [-2, 6, -1, 22, 9, 22, 12, 14, 6, 11], 3, 4); iron(c, [-w * 0.4, 5, -2, 18], 2.6, 5); panel(c, -w / 2 - 2, 0, w + 4, 6, '#66636a', { w: 1.3 }); }, 1.6), q.x, q.y); for (let j = 0; j < q.n; j++) put(WZA.candleArt((q.v + j) % 3), q.x + (j - (q.n - 1) / 2) * 11, q.y, 0.8); }
    for (const q of ph.torches) if (near(q.x, V, cx, 60) && under(q.x, F - 140)) blitSprite(sp('glstand', 60, 150, 30, 140, c => { iron(c, [0, 0, 0, -132], 4.6, 3); for (const e of [-1, 1]) iron(c, [0, -16, e * 10, -12, e * 17, 1], 3.4, 4); iron(c, [0, -4, 0, -20], 4, 6); ball(c, 0, -74, 3.6, '#77757c', { w: 1.1 }); ball(c, 0, -18, 3.4, '#77757c', { w: 1.1 }); }, 1.6), q.x, F + 1);
    for (const d of ph.drips) if (near(d.x, V, cx, 60)) stones2(d);
    night(st); if (Lumen._live) { lay(st, 'source-over'); } Lumen.mark();
  }

  /* ---------- the play side ---------- */
  function things(st) {
    const ph = st.ph, V = Cam.view(), cx = st.cam.x, t = G.clock, x0 = cx + V.x - 40, x1 = cx + V.x + V.w + 40; ctx.lineJoin = 'round';
    // pits first: their walls, and what waits at the bottom
    for (const p of ph.pits) { if (p.x1 < x0 || p.x0 > x1) continue; const w = p.x1 - p.x0, k = p.part, X = p.x0; ctx.save(); ctx.beginPath(); ctx.rect(X, F, w, 200); ctx.clip(); blitSprite(sp('glpit' + k + w, w + 2, 132, 1, 1, c => { Z.stones(c, -1, -1, w + 2, 132, dk(P[k].wall, 0.25), 4, { row: 16, moss: P[k].moss }); Z.dusk(c, -1, -1, w + 2, 100, 'down', 0.9); c.fillStyle = lg(c, 0, 0, w, 0, 'rgba(6,4,14,0.8)', 'rgba(6,4,14,0)', 'rgba(6,4,14,0.8)'); c.fillRect(-1, -1, w + 2, 132); }), X, F);
      Quill.bare(() => { ctx.fillStyle = k === 1 ? '#2c777a' : '#0c0a18'; ctx.beginPath(); ctx.moveTo(X, F + 200); for (let q = 0; q <= 10; q++) ctx.lineTo(X + w * q / 10, F + 74 + Math.sin(t * 2.2 + q * 1.1) * 2.4); ctx.lineTo(X + w, F + 200); ctx.closePath(); ctx.fill(); ctx.strokeStyle = k === 1 ? '#c8ece2' : '#5a5c88'; ctx.lineWidth = 1.8; ctx.stroke(); ctx.lineWidth = 1; ctx.globalAlpha = 0.6; ctx.beginPath(); for (let q = 0; q < 5; q++) { const a = X + ((q * 37 + t * 9) % w), y = F + 80 + q * 7; ctx.moveTo(a, y); ctx.lineTo(a + 14 + q * 3, y); } ctx.stroke(); }); ctx.restore(); }
    for (const r of ph.solids) if (r.kind === 'floor' && r.x1 > x0 && r.x0 < x1) { ctx.save(); ctx.beginPath(); ctx.rect(r.x0, F - 10, r.x1 - r.x0, 174); ctx.clip(); for (let i = Math.floor(Math.max(r.x0, x0) / 512); i * 512 < Math.min(r.x1, x1); i++) { const a = i * 512, k = partAt(a + 256); blitSprite(slabs(k), a, F); } ctx.restore(); Quill.bare(() => { ctx.strokeStyle = INK; ctx.lineWidth = 2.2; for (const x of [r.x0, r.x1]) if (x > 0 && x < K.parts[2].x1) { ctx.beginPath(); ctx.moveTo(x, F); ctx.lineTo(x, F + 130); ctx.stroke(); } }); }
    // ledges, gates and the chain from each lever to what it moves
    for (const r of ph.solids) if (r.kind === 'ledge' && r.x1 > x0 && r.x0 < x1) { const m = (r.x0 + r.x1) / 2; WZA.shade(m, F, (r.x1 - r.x0) * 1.1, 0.4); blitSprite(ledge(partAt(m), Math.round(r.x1 - r.x0), Math.round(F - r.y0)), m, F); }
    for (const q of ph.levers) if (near(q.x, V, cx, 200)) chain(q, t);
    for (const q of ph.gates) if (near(q.x, V, cx, 80)) { const x = q.x + K.gate.w / 2, u = q.open ? 1 : q.rising > 0 ? 1 - q.rising / K.gateRise : 0, up = u * u * (3 - 2 * u) * 206; ctx.save(); ctx.beginPath(); ctx.rect(x - 40, F - 208, 80, 222); ctx.clip(); const j = u > 0 && u < 1 ? Math.sin(t * 60) * 1.2 : 0; blitSprite(bars(), x + j, F - 2 - up); ctx.restore(); blitSprite(keeper(q.part), x, F - 180); if (!q.open) WZA.shade(x, F, 44, 0.4); }
    for (const p of ph.pits) if (p.x1 > x0 && p.x0 < x1) bridge(p, ph.t);
    for (const q of ph.levers) if (near(q.x, V, cx, 60)) { blitSprite(leverArt(), q.x, q.y + 1); q._a = (q._a == null ? -0.75 : q._a) + ((q.pulled ? 0.8 : -0.75) - (q._a == null ? -0.75 : q._a)) * 0.22; put(arm(), q.x, q.y - 12, 1, q._a); }
    for (const q of ph.torches) if (near(q.x, V, cx, 200)) { const y = F - 140; if (q.lit) { const u = clamp((ph.t - q.at) * 2.4, 0, 1); WZA.torch(q.x, y, t, u); if (u < 1) glow(q.x, y - 20, 120 * (1 - u) + 40, '#ffd08a', 0.8 * (1 - u)); } else blitSprite(WZA.torchArt(), q.x, y); }
    for (const q of ph.posts) if (near(q.x, V, cx, 60)) WZA.flag(q.x, F, q.lit, '#ffb84a');
    for (const q of ph.caps) if (near(q.x, V, cx, 60)) caps(q, t, false);
    for (const d of ph.drips) if (near(d.x, V, cx, 40)) drip(d, ph, t);
    for (const pt of K.parts) if (pt.room && pt.room[1] > x0 && pt.room[0] < x1) for (const [i, [x, y, c, v]] of [[30, 250, '#e8b45a', 0], [76, 276, '#7fa8c0', 1], [122, 254, '#d08a5a', 1], [168, 284, '#e8c878', 0], [212, 250, '#d8b05a', 1]].entries()) { const X = pt.room[0] + x, a = Math.sin(t * 1.4 + i * 1.7) * 0.06; ctx.save(); ctx.translate(X, F - 314); ctx.rotate(a); Quill.bare(() => { ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 314 - y); ctx.stroke(); }); blitSprite(lantern(c, v), 0, 314 - y); ctx.restore(); glow(X - Math.sin(a) * 90, F - y + 28, 40, c, 0.26); if (i % 2 === 0) Lumen.lamp(X, F - y + 30, 190, c, 0.6); }
    finish(ph, V, cx, t);
  }
  // the chain from a lever to what it moves: links that run while the gate rises
  const LINK = v => sp('gllink' + v, 14, 10, 7, 5, c => { const O = oval(0, 0, 4.6, v ? 1.4 : 3); inkOn(c, O, 3); inkOn(c, O, 1.3, '#a29ea4'); }, 2);
  function chain(q, t) { const g = q.gate, p = q.pit; if (p && q.pulled) return; const x = g ? g.x + 8 : p.x1 + 4, y = g ? F - 270 : F - 112, x0 = q.x + 12, y0 = q.y - 4, mx = (x0 + x) / 2, my = (y0 + y) / 2 + 16, l = Math.hypot(x - x0, y - y0), n = Math.max(2, Math.round(l / 6.6)), run = q.pulled && !(g && g.open) ? (t * 60 / 6.6) % 2 / n : 0; for (let i = 0; i < n; i++) { const u = clamp(i / n + run, 0, 1), v = 1 - u, X1 = v * v * x0 + 2 * u * v * mx + u * u * x, Y1 = v * v * y0 + 2 * u * v * my + u * u * y; put(LINK(i & 1), X1, Y1, 1, Math.atan2(v * (my - y0) + u * (y - my), v * (mx - x0) + u * (x - mx))); } }
  function bridge(p, now) { // it stands up on the far side, falls over the pit and bounces once
    const w = Math.round(p.x1 - p.x0 + 8), e = p.down ? now - p.at : 0, u = p.down ? Math.min(1, e / 0.42) : 0, b = p.down && e > 0.42 ? Math.abs(Math.sin((e - 0.42) * 14)) * 0.1 * Math.exp(-(e - 0.42) * 5) : 0, a = Math.PI / 2 * (1 - u * u) + b;
    if (p.down && e > 0.4 && !p._hit) { p._hit = 1; puff(p.x0 - G.mst.cam.x, F, 6, 'rgba(230,220,200,0.8)'); }
    for (const x of [p.x1 + 6]) { rrB(x, 118); } ctx.save(); ctx.translate(p.x1 + 4, F); ctx.rotate(a); blitSprite(deck(w), -w, 0); ctx.restore();
    const ex = p.x1 + 4 - Math.cos(a) * w * 0.9, ey = F - Math.sin(a) * w * 0.9; Quill.bare(() => { ctx.strokeStyle = INK; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(p.x1 + 6, F - 112); ctx.quadraticCurveTo((p.x1 + 6 + ex) / 2 - 3, (F - 112 + ey) / 2 + 8 * (1 - u), ex, ey); ctx.stroke(); ctx.strokeStyle = '#a68c5e'; ctx.lineWidth = 1.7; ctx.stroke(); }); }
  function rrB(x, h) { blitSprite(sp('glpole' + h, 50, h + 24, 25, h + 14, c => { QB.beam(c, 0, 0, 0, -h, 11, '#7a5a40', 3); panel(c, -12, -9, 24, 10, '#66636a', { w: 1.4 }); panel(c, -8, -h + 4, 16, 7, '#66636a', { w: 1.2 }); ball(c, 0, -h - 4, 7, '#a8803c', { w: 1.5 }); }, 1.6), x, F); }
  // glowcaps: dull while they are thirsty, bright once they have drunk the wand's light
  const capArt = (k, on) => sp('glcap' + k + on, 110, 84, 55, 74, c => { if (on) Z.glow(c, 0, -34, 39, '#9adfd0', 0.5); for (const [x, h, w, a] of [[[-24, 30, 26, -0.1], [5, 56, 40, 0.04], [33, 24, 22, 0.14]], [[-17, 54, 38, -0.06], [19, 34, 30, 0.1]], [[-29, 22, 22, -0.14], [-5, 38, 30, 0], [25, 58, 38, 0.06]]][k]) X.shroom(c, x, 0, h, w, on ? '#58b8b0' : '#4f7f84', { lean: a, stem: on ? '#dff0dc' : '#9fb0a2' }); }, 1.8);
  function caps(q, t, top) { const l = capLit(q), s = 1 + (l > 0.9 ? Math.sin(t * 4 + q.x) * 0.02 : 0); if (!top) { put(capArt(q.k, 0), q.x, F + 1, s); if (l > 0) { ctx.save(); ctx.globalAlpha = l; put(capArt(q.k, 1), q.x, F + 1, s); ctx.restore(); } return; } if (l <= 0) { glow(q.x, F - 26, 34, '#3ac8d0', 0.12); return; } glow(q.x, F - 34, 58, '#7fd8c8', 0.16 * l); Lumen.lamp(q.x, F - 50, 150, '#5af0e0', 0.36 * l); Quill.bare(() => { for (let i = 0; i < 6; i++) { const u = (t * 0.3 + i / 6 + q.x) % 1; ctx.fillStyle = 'rgba(214,246,232,' + (l * (1 - u) * 0.9).toFixed(2) + ')'; circle(q.x + Math.sin(i * 3 + t) * 22, F - 40 - u * 50, 1.3); ctx.fill(); } }); }
  const stones2 = d => blitSprite(sp('gldrip', 80, 100, 40, 14, c => { for (const [x, w, l, q] of [[-17, 18, 44, 3], [18, 20, 54, 4], [0, 28, 80, 5]]) X.spike(c, x, -8, w, -l, '#7fa394', q); X.slab(c, 0, 2, 66, 14, '#7f9d92', 3); }), d.x, Cam.view().y + 60);
  function drip(d, ph, t) {
    if (d.state === 'warn') Quill.bare(() => { const u = (t * 2) % 1; ctx.strokeStyle = 'rgba(200,240,255,' + (1 - u) + ')'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(d.x, F - 2, 10 + u * 24, 3 + u * 5, 0, 0, TAU); ctx.stroke(); }); }
  const chand = () => sp('glchand', 210, 130, 105, 66, c => { iron(c, [0, -60, 0, 30], 7, 3, '#a8803c'); for (const [r, y] of [[42, -20], [74, 2]]) { for (const e of [-1, 1]) { iron(c, [0, y - 30, e * r * 0.55, y - 26, e * r, y], 3, 4, '#a8803c'); } const O = oval(0, y, r, r * 0.17); inkOn(c, O, 8); inkOn(c, O, 5, '#a8803c'); inkOn(c, oval(0, y - 1, r, r * 0.17), 1.4, 'rgba(255,236,180,0.7)'); }
    for (const x of [-69, -39, 39, 69]) { form(c, path([[x - 9, -1], [x - 7, 6, x, 6], [x + 7, 6, x + 9, -1]]), '#b98f48', { w: 1.3 }); form(c, box(x - 4, -20, 8, 20), '#e8dcc0', { w: 1.2 }); line(c, [x - 3, -20, x - 3, -13], 2, '#f6eeda', { a: 0, b: 0.4 }); } ball(c, 0, 34, 7, '#a8803c', { w: 1.6 }); for (let i = -4; i <= 4; i++) { const Y = 12 - Math.abs(i); form(c, path([[i * 15, Y], [i * 15 + 3.4, Y + 9], [i * 15, Y + 20], [i * 15 - 3.4, Y + 9]]), '#b9ccd0', { w: 0.9, cross: false }); } }, 1.6);
  // the way out: a tall door, and over it the great chandelier that catches light when they are through
  function finish(ph, V, cx, t) {
    if (!near(end, V, cx, 260)) return; WZA.door(end + 78, F, 84, 128, '#7a5a3a'); const k = glory(ph), x = end - 40, y = F - 214 + Math.sin(t * 1.1) * 1.5; for (let q = 0; q < 28; q++) put(LINK(q & 1), x, y - 64 - q * 6.6, 1.3, Math.PI / 2); blitSprite(chand(), x, y); if (k > 0) { for (let i = 0; i < 4; i++) WZA.flame(x + [-69, -39, 39, 69][i], y - 26, 26 * k, t, i); glow(x, y - 20, 200 * k, '#ffe2a0', 0.16); Lumen.lamp(x, y - 10, 620, '#ffe2a0', 0.5 * k); }
  }

  /* ---------- the dark, and what shines in it ---------- */
  // two pale eyes in the dark
  const eye = (x, y, s, look = 0, shut = 0) => Quill.bare(() => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s * (1 - shut * 0.92)); for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 3, 3); ctx.quadraticCurveTo(d * 7, -9, d * 20, -8); ctx.quadraticCurveTo(d * 18, 6, d * 3, 3); ctx.closePath(); ctx.fillStyle = '#ece6c6'; ctx.fill(); ctx.strokeStyle = 'rgba(16,12,28,0.8)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.beginPath(); ctx.ellipse(d * 11 + look * 2.6, -1.6, 1.7, 4.2, 0, 0, TAU); ctx.fillStyle = '#0c0a1c'; ctx.fill(); } ctx.restore(); });
  function top(st) {
    const ph = st.ph, V = Cam.view(), cx = st.cam.x, t = G.clock, dt = 1 / 60, o = wizGlowCenter(ph), R = wizGlowR(ph), lt = G.players[ph.light], fd = G.players[ph.find], k = glory(ph); o.x += cx; o.y += st.cam.y;
    lay(st, 'source-atop');
    for (const q of ph.caps) if (near(q.x, V, cx, 80)) caps(q, t, true);
    for (const p of ph.pits) if (p.part && near((p.x0 + p.x1) / 2, V, cx, 60)) { const m = (p.x0 + p.x1) / 2; if (p.part === 1) { glow(m, F + 78, 66, '#3ad8d8', 0.4); Lumen.lamp(m, F + 60, 130, '#4ae8e0', 0.45); } else if (Math.sin(t * 0.8 + p.x0) > -0.3) eye(m, F + 66 + Math.sin(t) * 2, 0.62, Math.sign(lt.x + cx - m), Math.sin(t * 2.7 + p.x0) > 0.94 ? 1 : 0); }
    // candles: the wand's light sets them burning, and they stay lit
    for (const q of ph._cand || []) { if (!near(q.x, V, cx, 60)) continue; if (!q.on && (k > 0.3 || o.x > q.x + 60 || Math.hypot(q.x - o.x, q.y - 20 - o.y) < R)) { q.on = true; q.k = 0; } if (q.on) { q.k = Math.min(1, q.k + dt * 3); for (let j = 0; j < q.n; j++) { const h = [26, 34, 20][(q.v + j) % 3] * 0.8, X = q.x + (j - (q.n - 1) / 2) * 11; WZA.flame(X, q.y - h - 1, 13 * q.k, t, j + (q.x & 3)); } glow(q.x, q.y - 28, 34 * q.k, '#ffb45a', 0.4); if (Math.abs(q.x - o.x) < 420) Lumen.lamp(q.x, q.y - 28, 110, '#ffb45a', 0.42 * q.k); } }
    // the wand
    const tip = WZA.cast(lt, ph.raise > 20 ? -1.45 : ph.raise < -10 ? 0.5 : -0.75, 'glow', ph.flashT > 0 ? 1.6 : 1); tip.x += cx; tip.y += st.cam.y; const up = clamp(Math.abs(ph.raise) / 60, 0, 1), w = { x: tip.x + (o.x - tip.x) * up, y: tip.y + (o.y - 14 - tip.y) * up };
    if (ph.raise > 24) WZA.beam(tip.x, tip.y, w.x, w.y, 'glow', t, 0.42);
    Quill.bare(() => {
    const pw = ph.snuff > 0 ? 0.25 : 1, r = (ph.flashT > 0 ? 30 : 17) * pw; glow(w.x, w.y, r * 2.4, '#ffd88a', 0.24); ctx.fillStyle = '#fffdf0'; star(ctx, w.x, w.y, r * 0.8, 0.4, 4, t * 1.4); ctx.fill(); star(ctx, w.x, w.y, r * 0.55, 0.4, 4, -t * 2 + 0.6); ctx.fillStyle = '#ffd86a'; ctx.fill(); disc(ctx, w.x, w.y, r * 0.22); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.save(); ctx.globalAlpha = (ph.gold > 0 ? 0.42 : 0.2) * (1 - k); ctx.strokeStyle = ph.gold > 0 ? '#ffd23f' : '#fff0c0'; ctx.lineWidth = 1.6; ctx.setLineDash([3, 9]); ctx.lineDashOffset = -t * 9; ctx.beginPath(); ctx.arc(o.x, o.y, R * 0.95, 0, TAU); ctx.stroke(); ctx.restore(); WZA.motes(o.x, o.y, R * 0.8, 'glow', t * 0.5, 9, 0.6); Lumen.lamp(o.x, o.y - 46, R * 2.6, ph.gold > 0 ? '#ffc860' : '#ffd898', ph.flashT > 0 ? 1.1 : 0.5 * pw);
    if (ph.flashT > 0) { const u = 1 - ph.flashT / K.flash.t; ctx.save(); ctx.globalAlpha = 1 - u; rays(o.x, o.y, R, u, '#ffd86a', 1); rays(o.x, o.y, R, u, '#fffbe8', 0); for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + 0.2, q = R * (0.35 + 0.7 * Math.sqrt(u)); star(ctx, o.x + Math.cos(a) * q, o.y + Math.sin(a) * q, 8 * (1 - u) + 1, 0.3, 4, a + t * 3); ctx.fillStyle = i % 2 ? '#fffbe8' : '#ffd86a'; ctx.fill(); } ctx.restore(); }
    });
    for (const d of ph.drips) if (d.state === 'drop' && near(d.x, V, cx, 30)) { const u = (ph.t * 1100 + d.x) % 300; Quill.bare(() => { ctx.fillStyle = '#d8ecec'; ctx.beginPath(); ctx.ellipse(d.x, V.y + 130 + u, 3, 7, 0, 0, TAU); ctx.fill(); }); glow(d.x, V.y + 130 + u, 16, '#a8d8e0', 0.4); }
    // levers wait with a glint
    for (const q of ph.levers) if (!q.pulled && near(q.x, V, cx, 30)) { const X = q.x + Math.sin(-0.75) * 37, Y = q.y - 12 - Math.cos(0.75) * 37, u = 0.5 + 0.5 * Math.sin(t * 4 + q.x); glow(X, Y, 17, '#ffb84a', 0.3 + 0.35 * u); Quill.bare(() => { ctx.fillStyle = 'rgba(255,240,190,' + (0.5 + 0.5 * u) + ')'; star(ctx, X, Y, 3 + 4 * u, 0.3, 4, t); ctx.fill(); }); }
    for (const q of ph.gates) if (near(q.x, V, cx, 40)) { const x = q.x + 8, y = F - 180 - 64, on = q.open || q.rising > 0; Quill.bare(() => { for (const s of [-1, 1]) { ctx.fillStyle = on ? '#a8dc9a' : '#eeb058'; ctx.beginPath(); ctx.ellipse(x + s * 18.6, y, on ? 5 : 4.4, on ? 4 : 2.6, s * 0.3, 0, TAU); ctx.fill(); ctx.fillStyle = '#1a1214'; ctx.beginPath(); ctx.ellipse(x + s * 18.6, y, 1.1, on ? 3.4 : 2.4, 0, 0, TAU); ctx.fill(); } }); for (const s of [-1, 1]) glow(x + s * 19, y, 13, on ? '#7fd08a' : '#e8953a', 0.4); }
    for (const s of ph.shadows) blob(s, t);
    for (const m of ph.moths) moth(m, t);
    // eyes in the crypt that come and go, long before it wakes
    if (ph.part === 2 && !ph.big.on && !ph.done && ph.big.flee == null) { const u = (t * 0.16) % 1, a = clamp(Math.sin(u * Math.PI) * 3 - 1, 0, 1), n = Math.floor(t * 0.16), x = cx + V.x + V.w * (0.2 + 0.6 * ((n * 0.37) % 1)); if (Math.abs(x - o.x) > R + 40 && a > 0) { ctx.save(); ctx.globalAlpha = a; eye(x, F - 190 - (n % 3) * 26, 1.5, Math.sign(o.x - x), Math.abs(u - 0.5) < 0.02 ? 1 : 0); ctx.restore(); } }
    if (ph.big.on || (ph.big.flee != null && ph._doneAt != null && G.clock - ph._doneAt < 1.6)) big(ph, V, cx, t, o);
    if (ph.snuff > 0) { for (let i = 0; i < 4; i++) { const u = (t * 0.8 + i / 4) % 1; WZA.puff(w.x + Math.sin(t * 3 + i * 2) * 6, w.y - 6 - u * 34, 4 + u * 9, i, (1 - u) * 0.6, '#a9c0cc'); } }
    if (!ph.findLit && !ph.done) { ctx.save(); ctx.globalAlpha = 0.5; eye(fd.x + cx + 11 + (fd.face || 1) * 2, fd.y + 11, 0.4, fd.face || 1); ctx.restore(); }
  }
  // what lives down here: scraps of the dark. A torn drop of ink that runs on its own rags; four pictures of the run
  const shade4 = f => sp('glblob' + f, 80, 64, 40, 54, c => {
    const q = Math.sin(f * TAU / 4), r = Math.cos(f * TAU / 4), P1 = path([[-22, 0], [-26, -14, -14, -26], [-6, -36, 6 + q * 2, -40 - q * 3], [16 + q * 2, -46 - q * 2, 21 + q * 3, -37], [15, -38, 13, -31], [22, -22, 19, -8], [21, -4, 25 + r * 3, 0], [17, 1, 15, -3], [12, 0, 9 - q * 3, 3], [6, 0, 5, -3], [1, 1, -3 + r * 3, 3], [-6, 0, -7, -3], [-11, 1, -14 + q * 3, 3], [-16, 0, -17, -3], [-20, 1, -22, 0]]);
    form(c, P1, '#1b1930', { ink: '#0a0814', w: 1.6, size: [5, 16], ang: 1.1, mark: () => { Quill.dabs(c, [4, -40, 18, 34], ['#4a5080', '#363a64'], 12, { size: [5, 13], ang: 1.4, a: 0.6 }); } });
    lines(c, [[20, -9, 21, -22, 12, -31], [17, -40, 8, -40, -4, -33], [14, -8, 15, -18, 10, -25]], 1.2, 'rgba(150,164,216,0.8)', { smooth: true, a: 0.4, b: 0.6 }); lines(c, [[-16, -6, -19, -14, -12, -24], [-9, -6, -11, -14, -6, -22], [-2, -6, -3, -12, 0, -18]], 0.9, 'rgba(110,122,176,0.55)', { smooth: true, a: 0.4, b: 0.6 }); }, 1.9);
  function blob(s, t) { const a = s.dead ? Math.max(0, s.dead / 0.4) : 1, f = Math.sign(s.vx || 1), n = (Math.floor(t * 11 + (s.eye || 0)) % 4 + 4) % 4; ctx.save(); ctx.translate(s.x, F + 1); ctx.globalAlpha = a; ctx.scale(f * (2 - a), a); blitSprite(shade4(n), 0, 0); ctx.restore(); if (!s.dead) eye(s.x + f * 5, F - 21, 0.52, f, Math.sin(t * 3 + s.eye) > 0.96 ? 1 : 0); }
  const mothArt = f => sp('glmoth' + f, 84, 72, 42, 34, c => { const q = [1, 0.5][f]; for (const s of [-1, 1]) { c.save(); c.scale(s * q, 1); const W2 = path([[1, 0], [14, 2, 22, 12], [24, 24, 14, 26], [6, 22, 1, 7]]), W1 = path([[1, -5], [10, -26, 32, -27], [38, -26, 34, -16], [31, -4, 22, 2], [10, 5, 1, 2]]); form(c, W2, '#cdb27c', { w: 1.2, size: [4, 10], ang: 0.8 }); form(c, W1, '#c79a52', { w: 1.4, size: [4, 12], ang: -0.4 }); inside(c, W1, () => { lines(c, [[4, -8, 18, -13, 33, -20], [4, -4, 18, -6, 30, -9], [5, -1, 16, 0, 24, 0]], 0.8, 'rgba(90,56,30,0.75)', { smooth: true, a: 0, b: 0.4 }); line(c, [31, -28, 27, -14, 19, 3], 2.6, 'rgba(120,70,40,0.6)', { smooth: true, a: 0, b: 0 }); }); form(c, oval(19, -12, 4.2), '#5f3a2a', { w: 0.9, cross: false }); Quill.fill(c, oval(19, -12, 2), '#e8d9ae'); form(c, oval(12, 14, 3), '#7a4c34', { w: 0.8, cross: false }); c.restore(); }
    form(c, Quill.shaggy(path([[-4.6, -8], [0, -12, 4.6, -8], [5, 4, 0, 15], [-5, 4, -4.6, -8]]), 2.4, 1, 3), '#d9c8a0', { w: 1.1, size: [3, 7] }); lines(c, [[-4, 2, 0, 3.6, 4, 2], [-3.4, 6, 0, 7.6, 3.4, 6], [-2, 10, 0, 11, 2, 10]], 0.8, '#8a6a44', { smooth: true, a: 0, b: 0 }); for (const s of [-1, 1]) { line(c, [s, -10, s * 5, -18, s * 12, -19], 1.1, INK, { smooth: true, a: 0, b: 0.5 }); const L = []; for (let i = 1; i < 6; i++) L.push([s * (1 + i * 2), -11 - i * 1.7, s * (3 + i * 2.2), -9 - i * 1.4]); lines(c, L, 0.6, INK, { a: 0, b: 0.4 }); } }, 1.8);
  function moth(m, t) { glow(m.x, m.y, 34, '#f0cf8a', 0.3); put(mothArt(Math.floor(t * 14) & 1), m.x, m.y, 0.9, Math.sin(m.a) * 0.3); Lumen.lamp(m.x, m.y, 90, '#ffe08a', 0.4); }
  // the big one: the dark itself rolls in like smoke, with long hands and two eyes that burn
  const MURK = [{ deep: '#07060f', mid: '#0f0d1e', lite: '#1c1c38', foam: '#2b2f58', line: '#04030a', dry: true }, { deep: '#0a0916', mid: '#171630', lite: '#31355e', foam: '#6a74ac', line: '#05040c', dry: true }];
  const hand = () => sp('glhand', 130, 70, 14, 35, c => { const P1 = path([[-10, -13], [30, -10, 62, -7], [70, -15, 84, -21], [98, -24, 108, -20], [94, -18, 82, -10], [96, -12, 114, -6], [98, -5, 84, -3], [96, 1, 110, 9], [94, 7, 80, 3], [84, 10, 92, 20], [78, 14, 68, 6], [30, 11, -10, 14]]); form(c, P1, '#17162e', { ink: '#07060f', w: 1.7, ang: 0.1, size: [8, 24], mark: () => Quill.dabs(c, [0, -18, 90, 16], ['#3a3f6c', '#2a2d52'], 14, { size: [10, 24], ang: 0, a: 0.55 }) }); lines(c, [[4, -9, 34, -7, 62, -4.6], [70, -12, 84, -18, 100, -20], [82, -7, 96, -9, 108, -6.4], [82, 0, 94, 2, 104, 6]], 1.1, 'rgba(150,164,216,0.75)', { smooth: true, a: 0.4, b: 0.6 }); }, 1.7);
  const face = v => sp('glface' + v, 190, 170, 95, 80, c => { // v: 0 hunting, 1 it blinks, 2 the light hurts it
    for (const s of [-1, 1]) { const E = v === 1 ? path([[s * 12, -6], [s * 34, -8, s * 62, -20], [s * 36, -2, s * 12, -6]]) : v === 2 ? path([[s * 12, 0], [s * 30, -14, s * 62, -10], [s * 36, -4, s * 12, 0]]) : path([[s * 12, 0], [s * 18, -28, s * 66, -34], [s * 60, 4, s * 30, 9], [s * 18, 9, s * 12, 0]]); if (v < 2) Z.glow(c, s * 38, -10, 46, '#c9d2f0', 0.3); Quill.fill(c, E, lg(c, 0, -34, 0, 10, '#fff8dc', '#e4dcb4', '#a8a48c')); inside(c, E, () => { Quill.hatch(c, [Math.min(s * 12, s * 66), -36, 56, 46], { ang: s > 0 ? -0.6 : -2.5, gap: 4, len: 12, w: 0.7, col: '#6a6448', a: 0.5 }); if (!v) { Quill.fill(c, oval(s * 34, -12, 5.4, 15, s * 0.1), '#0a0814'); c.fillStyle = '#fffbe8'; c.fillRect(s * 34 + 1, -20, 2, 4); } }); inkOn(c, E, 2, '#05040c'); line(c, [s * 6, -2, s * 20, -36, s * 74, -44], 5, '#0b0a18', { smooth: true, a: 0.2, b: 0.6 }); lines(c, [[s * 16, 14, s * 34, 16, s * 56, 6], [s * 22, 20, s * 36, 21, s * 50, 15]], 1.2, 'rgba(130,142,196,0.5)', { smooth: true, a: 0.3, b: 0.6 }); }
    const M = v === 2 ? path([[-30, 48], [0, 40, 30, 48], [0, 60, -30, 48]]) : path([[-46, 34], [-30, 44, 0, 42], [30, 44, 46, 34], [44, 62, 24, 74], [0, 82, -24, 74], [-44, 62, -46, 34]]); Quill.fill(c, M, '#030208'); inside(c, M, () => { for (let i = -5; i <= 5; i++) { const x = i * 8.6, l = 9 + (i * i * 5) % 8; for (const [y, d] of v === 2 ? [[44, 0.4]] : [[41 - Math.abs(i) * 0.8, 1], [78 - i * i * 0.7, -1]]) Quill.fill(c, path([[x - 3.6, y - d], [x + 3.6, y - d], [x + 0.6, y + l * d]]), '#d8d2b4'); } }); inkOn(c, M, 1.6, 'rgba(120,132,188,0.8)'); }, 1.6);
  function big(ph, V, cx, t) {
    const b = ph.big, u = b.on ? 0 : clamp((G.clock - ph._doneAt) / 1.4, 0, 1), L = cx + V.x - 30, X0 = b.x - u * u * 700, T0 = V.y - 20; if (X0 < L - 60) return; const ow = b.push > 0 || u > 0;
    const edge = y => X0 - 30 + Math.sin(y * 0.021 + t * 1.8) * 13 + Math.sin(y * 0.055 - t * 2.9) * 6 + Math.pow((y - T0) / (F - T0), 2) * 24;
    glow(X0 + 6, F - 130, 160, '#4a5090', 0.22);
    // hands that feel along the wall and the floor
    for (let i = 0; i < 5; i++) { const y = F - 20 - i * 62, a = Math.sin(t * 1.7 + i * 1.9) * 0.34 - 0.1 + (i - 1) * 0.05, l = (0.72 + 0.3 * Math.sin(t * 2.3 + i * 1.7)) * (ow ? 0.5 : 1); ctx.save(); ctx.translate(edge(y) - 14, y); ctx.rotate(a); ctx.scale(l, 0.9 * (i & 1 ? -1 : 1)); blitSprite(hand(), 0, 0); ctx.restore(); }
    Quill.bare(() => { ctx.beginPath(); ctx.moveTo(L, T0); for (let y = T0; y <= F + 4; y += 14) ctx.lineTo(edge(y) - 14, y); ctx.lineTo(L, F + 4); ctx.closePath(); ctx.fillStyle = lin(ctx, X0 - 280, 0, X0 + 20, 0, '#05040b', '#0a0916', '#12112a'); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.rect(L - 60, T0 - 60, X0 - L + 400, F + 4 - T0 + 60); ctx.clip();
      for (let i = 0; i < 12; i++) { const y = F - ((i * 47 + t * 16) % (F - T0 + 60)), x = X0 - 120 - (i * 53) % 150; if (x > L - 40) QWater.foam(x, y, 44 + (i % 3) * 10, i % 6, MURK[0], 0.75, Math.sin(t * 0.5 + i) * 0.3); }
      for (let i = 0; i < 13; i++) { const h = F - T0 + 70, y = F + 14 - ((i * h / 13 + t * 22) % h), r = 30 + (i * 7 % 4) * 5 + Math.sin(t * 1.4 + i) * 3; QWater.foam(edge(y) - 22, y, r, i % 6, MURK[1], 1, Math.sin(t * 0.7 + i * 2) * 0.4); }
      ctx.restore(); });
    const ey = F - 172 + Math.sin(t * 1.3) * 7, ex = X0 - 92; Lumen.lamp(ex, ey, 130, '#dfe4ff', 0.6); put(face(ow ? 2 : Math.sin(t * 1.9) > 0.97 ? 1 : 0), ex, ey, 1, Math.sin(t * 0.9) * 0.04);
  }

  function hud(st) {
    const ph = st.ph, z = wizBig() ? 1.4 : 1, lt = G.players[ph.light]; if (st.cut) return;
    // the flash charge over the LIGHT
    const x = Cam.sx(lt.x + lt.w / 2), y = Cam.sy(lt.y) - 42 * z, w = 48 * z, h = 7 * z, k = ph.flashCool > 0 ? 1 - ph.flashCool / (K.flash.rest + K.flash.t) : 1; WZA.pill(x - w / 2 - 4, y - 4, w + 8, h + 8, 7); ctx.fillStyle = k >= 1 ? '#ffe066' : 'rgba(255,224,102,0.5)'; rr(x - w / 2, y, Math.max(4, w * k), h, 3); ctx.fill(); if (k >= 1) glow(x + w / 2, y + h / 2, 14, '#ffe066', 0.4 + 0.2 * Math.sin(G.clock * 6));
    // grabs so far (three is lights out)
    for (const p of G.players) { const n = ph.grabs[p.id].filter(t0 => ph.t - t0 < K.grab.win).length; if (n) WZA.pips(Cam.sx(p.x + p.w / 2), Cam.sy(p.y + p.h) + 12, 3, n, '#a8b0ff'); }
    if (ph.gold > 0) text('Gold candle ' + Math.ceil(ph.gold) + 's', W / 2, H - 22, 14 * z, C.gold, 'center', 'body');
  }
  // (for the painters in the background: pictures that show only now and then, asked for by pictures.js)
  function all() { for (const K of MURK) for (let i = 0; i < 6; i++) QWater.lump(i, K); for (let f = 0; f < 4; f++) shade4(f); for (const k of [0, 1, 2]) { capArt(k, 0); capArt(k, 1); face(k); } mothArt(0); mothArt(1); hand(); }
  return { all, shade4, backdrop, back, things, top, hud, bay, slabs, prop, ledge, big, blob, eye, keeper, bars, deck, lantern };
})();
