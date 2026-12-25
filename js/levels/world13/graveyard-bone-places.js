/* Pip & Bo - 13-2 Graveyard Bone Hunt, everything that stands and moves in the level (rules: graveyard-bone-hunt.js; the band, the
   dog, Old Hush and the giant: graveyard-bone-art.js; the painters of the things: graveyard-bone-things.js; what is behind:
   graveyard-bone-skies.js).
     GBHset.dress(st)   props and lamps, place by place         GBHset.<thing>(st)   what moves: mounds, gates, stones ...
     MODES.bonehunt     draw, back, drawTop, backdrop, hud      GBHlight             the light of each place */
'use strict';

PICKUP_ART.gbbone = (c, t) => {
  c.save(); c.rotate(-0.7 + Math.sin(t * 2) * 0.16); const P = k => { const r = 3.5 + k, q = 2 + k; c.beginPath(); c.moveTo(-7, -q); c.lineTo(7, -q); c.arc(8.6, -2.9, r, 2.6, 0.9); c.arc(8.6, 2.9, r, -0.9, -2.6); c.lineTo(-7, q); c.arc(-8.6, 2.9, r, -0.5, 4.04); c.arc(-8.6, -2.9, r, 2.2, 6.8); c.closePath(); };
  c.fillStyle = '#2f2422'; P(1.7); c.fill(); c.fillStyle = '#c9b48a'; P(0); c.fill(); c.save(); c.translate(-0.4, -0.9); c.scale(0.94, 0.8); c.fillStyle = '#f6ecd2'; P(-0.2); c.fill(); c.restore();
  c.strokeStyle = 'rgba(70,50,40,0.6)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-3, -0.6); c.lineTo(0, 0.6); c.lineTo(1.6, -0.4); c.moveTo(-9.4, -4.2); c.lineTo(-8.2, -2.4); c.moveTo(9.6, 3); c.lineTo(8.2, 1.6); c.stroke(); c.restore();
};

// the colours of light: lamps and candles, ghosts and what they made, the players' two
const GBHset = {
  LAMP: '#ffc070', GHOST: '#c3dcb4', two: ['#e59457', '#7fb0d0'], sp: GBHart.sp, see: (x, y, m) => Cam.see(x, y, m),
  text(s, x, y, size, col) { ctx.font = '700 ' + size + 'px Almendra, "Lilita One", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = GBHart.D; ctx.fillText(s, x + 1.6, y + 2); ctx.fillStyle = col; ctx.fillText(s, x, y); },

  // ---------- everything that stands still, place by place (columns; y = the ground there)
  dress(st) {
    const S = this, A = GBHpen, gy = GBH.gy, L = st.lamps = [], LAMP = S.LAMP, GHOST = S.GHOST, lamp = (c, y, r, col = LAMP, k = 1) => L.push([c * T, y, r, col, k]), P = (layer, c, y, box, key, fn, o) => Props.add(layer, c * T, y, box, 'gb' + key, GBHart.pen(fn), o), at = P;
    const tree = (layer, c, s, seed, o, y = gy) => P(layer, c, y + 6, [-s * 0.8, -s * 1.25, s * 0.8, 14], 'tr' + seed + '_' + Math.round(s), q => SPOOK.tree(q, 0, 0, s, seed, o), { sway: 0.5 });
    const stone = (c, s, seed, o, y = gy, layer = 'back') => P(layer, c, y + 5, [-s * 0.7, -s * 1.2, s * 0.7, 12], 'st' + seed + '_' + s + (o ? o.col : ''), q => SPOOK.stone(q, 0, 0, s, seed, o || { col: '#8d8a80' }));
    const fence = (c0, c1, y = gy, s = 46) => P('back', c0, y + 4, [-10, -s * 1.4, (c1 - c0) * T + 10, 12], 'fe' + c0, q => SPOOK.fence(q, 0, (c1 - c0) * T, 0, s, c0 | 0)), post = (c, h = 96, y = gy, col = LAMP) => { P('back', c, y, [-22, -h - 20, 22, 10], 'lp' + h, q => SPOOK.lamp(q, 0, 0, h)); lamp(c, y - h * 0.8 - 16, 190, col, 0.9); };
    const pump = (c, r, seed, lit, y = gy, layer = 'back') => { P(layer, c, y - r * 0.62, [-r * 1.6, -r * 1.8, r * 1.6, r * 1.4], 'pu' + r + '_' + seed + (lit ? 'l' : ''), q => SPOOK.pumpkin(q, 0, 0, r, { face: seed % 5, seed, lit })); if (lit && r > 14) lamp(c, y - r, r * 6, '#ff9a3c', 0.6); };
    const cand = (c, n, seed, y = gy) => { P('back', c, y, [-n * 8 - 6, -32, n * 8 + 6, 8], 'ca' + n + '_' + seed, q => A.candles(q, n, seed)); const R = Brush.rng(seed); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 11 + R(-2, 2), s = R(9, 24); st.flames.push([c * T + x, y + 2 - s, 8]); } lamp(c, y - 20, 90 + n * 8, '#ffb45a', 0.6); }; st.flames = [];
    const block = (c, r, w, h, seed, o) => P('mid', c, r * T, [-8, -12, w * T + 8, h * T + 6], 'bl' + seed, q => A.block(q, w * T, h * T, seed, o)), quiet = (c, s, y = gy) => at('back', c, y, [-56, -84, 56, 10], 'q' + s, q => A.quiet(q, s));
    const warm = { col: '#8a7f76' }, cool = { col: '#7f8a80' }, moon = { col: '#969486' }, bark = '#4d3f38';
    // 1 the old gate
    tree('back', 1.6, 330, 3, { col: bark, leaf: '#b5652e' }); fence(-0.4, 4.2); at('back', 7, gy + 4, [-120, -210, 120, 14], 'arch', q => A.arch(q)); lamp(4.3, gy - 146, 170); lamp(9.7, gy - 146, 170); at('back', 11.4, gy, [-58, -128, 58, 12], 'poster', q => A.poster(q, 1)); fence(13, 20.6);
    stone(2.6, 44, 1); stone(13, 58, 4); stone(16.6, 50, 6); stone(18.9, 40, 7); stone(20.3, 62, 9); cand(16.4, 5, 3); pump(3.4, 13, 2, 1); pump(9.2, 17, 1, 1); pump(20.4, 12, 3); tree('back', 20.6, 250, 11, { col: bark, leaf: '#a35428' });
    block(23, 21, 1, 2, 23, warm); at('mid', 25, 19 * T, [-22, -14, 172, 152], 'crypt', q => A.crypt(q)); lamp(27.5, 22.4 * T, 150, GHOST, 0.7); block(30, 22, 1, 4, 30, warm); block(31, 24, 1, 2, 31, warm); at('back', 24, gy - 28, [-60, -150, 60, 8], 'an24', q => A.angel(q, 120, 2, '#a39c92'));
    stone(32.4, 46, 12, null, 26 * T); cand(32, 4, 5, 26 * T); at('back', 34.4, 26 * T, [-24, -38, 26, 8], 'mu34', q => { QB.mushroom(q, -8, 4, 26, { cap: '#a3593a' }, 2); QB.mushroom(q, 9, 4, 18, { cap: '#b87a48' }, 3); });
    tree('back', 36.6, 300, 14, { col: bark, leaf: '#a8512c', face: 2 }); post(37.1, 90); at('mid', 38, 8 * T, [-44, -50, 104, 486], 'gateh', q => A.gatehouse(q)); lamp(37.4, 20.6 * T, 140, LAMP, 0.5); lamp(40.6, 20.6 * T, 140, LAMP, 0.5);
    stone(42.8, 56, 16); stone(44.3, 42, 17); stone(48.8, 60, 19); fence(40.6, 52.4); pump(45, 16, 4, 1); pump(50.4, 22, 0, 1); pump(51.4, 13, 2); cand(43.6, 4, 7); post(51.8, 100);
    // 2 the lane: two graves lie open in it
    block(53, 23, 1, 1, 53, warm); at('back', 54.7, gy, [-62, -84, 62, 12], 'sg55', q => A.sign(q, 'to the band', 100)); at('back', 58.7, gy + 2, [-70, -104, 104, 10], 'cart', q => A.cart(q)); lamp(58.6, gy - 60, 140, '#ff9a3c', 0.7);
    at('mid', 60, 23 * T, [-8, -10, 98, 36], 'hayA', q => { A.hay(q, 44, 30, 3); q.translate(46, 0); A.hay(q, 44, 30, 4); }); at('mid', 61, 22 * T, [-8, -10, 38, 34], 'hayB', q => A.hay(q, 30, 30, 5)); at('mid', 67, 23 * T, [-16, -18, 78, 38], 'heap', q => A.heap(q));
    for (const [c, k] of [[74, 3], [92, 8]]) at('back', c, gy, [-2, 0, 92, 420], 'grave' + k, q => A.grave(q, 90, 420, k));
    const cornRow = (c0, c1) => { for (let c = c0; c < c1; c += 1.05) { const k = Math.round(c * 7) % 9; at('back', c, gy + 6, [-50, -136, 50, 8], 'co' + k, q => { const r = Brush.rng(k + 3); SPOOK.patch.corn(q, -6, 0, 88 + (k % 4) * 8, r, ['#a08a44', '#8a7c3e', '#b0904c']); SPOOK.patch.corn(q, 9, 0, 78 + (k % 3) * 10, r, ['#8f7440', '#a48a4c', '#a87a3e']); }, { sway: 1.6 }); } }; cornRow(63.6, 66.8); cornRow(69.4, 73.2); cornRow(78.4, 82.4); cornRow(84.8, 87.6); cornRow(89.4, 91.2);
    st.straws = [[65, 0], [80.2, 1], [90.6, 2]].map(([c, k]) => [c * T, gy + 4, k]); block(83, 22, 1, 2, 83, warm); at('mid', 88, 23 * T, [-6, -8, 38, 36], 'crate88', q => QB.crate(q, 15, 30, 31, { wood: '#96683f' })); block(97, 23, 1, 1, 97, { col: '#958c7a' });
    pump(56.9, 14, 3, 1); pump(72.4, 20, 1, 1); pump(78, 24, 4, 1); pump(86, 18, 2, 1); pump(95.8, 15, 0, 1); post(76.9, 100); post(96, 100); at('back', 105, gy, [-70, -110, 70, 12], 'dogh', q => A.doghouse(q)); fence(99, 104, gy, 34); fence(106.6, 111.4, gy, 34); at('back', 109.6, gy, [-30, -30, 30, 10], 'bowl', q => A.bowl(q)); at('mid', 112, 8 * T, [-44, -50, 104, 486], 'gatey', q => A.gateyard(q)); lamp(111.4, 19.6 * T, 140, LAMP, 0.45); lamp(114.6, 19.6 * T, 140, GHOST, 0.35); tree('back', 100.2, 280, 21, { col: bark, leaf: '#b0622c' });
    // 3 the dancing stones and the drums, where the graveyard has sunk into the marsh
    const willow = (c, s, seed, y = gy, layer = 'back') => P(layer, c, y + 8, [-s * 0.72, -s * 1.08, s * 0.72, 14], 'wi' + seed, q => A.willow(q, s, seed), { sway: 1.2 }), reed = (c, s, seed, y = gy, layer = 'back') => P(layer, c, y + 8, [-s * 0.6, -s * 1.2, s * 0.6, 12], 're' + seed + '_' + s, q => QB.reeds(q, 0, 0, s, { mid: '#6d7a45', dark: '#46543a', lite: '#a09a5a' }, seed), { sway: 2 });
    willow(117.4, 330, 5); quiet(120, 'NO DANCING'); for (const [c, s, k] of [[114.6, 60, 1], [119.8, 74, 2], [121.4, 52, 3], [141.4, 66, 4], [144, 46, 5], [148, 58, 6]]) reed(c, s, k); stone(115.6, 50, 31, cool); stone(142, 40, 33, cool); cand(143.9, 3, 9); post(114.4, 96); post(148.3, 96); willow(152.4, 300, 7, 18 * T); stone(155, 48, 35, cool, 18 * T); quiet(155.3, 'NO DRUMS', 18 * T); reed(149.6, 50, 7, 18 * T); post(157.6, 86, 18 * T); post(171.5, 86, 18 * T); reed(173.8, 54, 8, 18 * T); stone(176.4, 52, 37, cool, 18 * T); tree('back', 176.2, 250, 24, { col: '#453e38', face: 2 }, 18 * T); reed(179.4, 44, 9, 20 * T); reed(181, 50, 10, 22 * T);
    // stones that have sunk and dance no more, up to their necks in the water
    for (const [c, s, k, y] of [[123, 54, 41, gy + 92], [128.6, 60, 42, gy + 104], [134.6, 50, 43, gy + 96], [140, 58, 44, gy + 108], [160.6, 50, 45, 18 * T + 126], [168, 56, 46, 18 * T + 132]]) stone(c, s, k, cool, y); for (const [c, s, k, y] of [[126, 60, 11, gy + 88], [131.8, 52, 12, gy + 88], [137.6, 64, 13, gy + 88], [164.4, 58, 14, 18 * T + 118]]) reed(c, s, k, y);
    // 4 the garden he keeps
    quiet(183.6, 'SILENCE'); for (const [c, k] of [[186.4, 1], [194.6, 2], [202.6, 3], [210.2, 4]]) at('back', c, gy + 2, [-54, -156, 54, 14], 'an' + k, q => A.angel(q, 138, k, '#b8b5a6', k % 2 ? 1 : -1)); for (const [c, k] of [[191.8, 1], [199.4, 2], [207.6, 3]]) at('back', c, gy + 2, [-34, -126, 34, 8], 'to' + k, q => A.topiary(q, k)); for (const c of [188, 196.2, 203.9]) at('back', c, gy + 2, [-38, -86, 38, 8], 'urn', q => A.urn(q)); for (const c of [184.9, 193.1, 201, 209]) at('back', c, gy + 2, [-50, -36, 50, 8], 'bench', q => A.bench(q));
    for (const [c, k] of [[189, 1], [197, 2], [205, 3]]) at('mid', c, 23 * T, [-10, -14, 40, 38], 'hed' + k, q => { A.hedge(q, 0, 30, 30, 29, '#4f6a4a', k); A.roses(q, 3, 27, 3, 22, 7, k, 3, 4.4); }); for (const c of [185.6, 198.2, 206.4, 212.6]) post(c, 104, gy, '#ffe0a0'); stone(212, 64, 41, moon);
    at('mid', 222, 12 * T, [-14, -14, 74, 366], 'wall222', q => { A.block(q, 60, 360, 222, moon); A.ivy(q, 12, 6, 220, 3); A.ivy(q, 46, 6, 150, 5); QB.boards(q, 6, 232, 48, 56, '#a3a89a', 4, { row: 28 }); HOLLOW.word(q, 'DEAD', 30, 252, 16, '#2f3a42'); HOLLOW.word(q, 'END', 30, 278, 16, '#2f3a42'); for (const [x, y] of [[9, 236], [51, 236], [9, 284], [51, 284]]) QB.ball(q, x, y, 1.6, '#4a4448', 1); });
    // the wall that shuts the garden off; the shaft comes up behind its last post
    at('back', 224, 20 * T, [-6, -40, 28 * T + 40, 124], 'yardwall', q => { const w = 28 * T; HOLLOW.masonry(q, 0, w, 14, 122, 18, '#7f7b6f', 6, { moss: 0.5 }); for (let x = 0; x < w; x += 140) { A.jamb(q, x + 56, 6, 26, 116, '#8d897c'); A.panel(q, x + 51, 0, 36, 9, '#a39f90'); QB.ball(q, x + 69, -8, 8, '#a39f90', x % 7); } A.panel(q, -4, 10, w + 8, 9, '#a39f90'); GBHart.moss(q, 0, w, () => 11, 7, 5); for (let i = 0; i < 9; i++) A.ivy(q, 30 + i * 93, 14, 50 + (i * 37) % 50, i + 3); for (let i = 0; i < 6; i++) HOLLOW.iron(q, [20 + i * 140, 12, 20 + i * 140, -16], 3, i); });
    // 5 the catacombs and the shaft
    const base = GBH.base, hang = (c, h, col = LAMP, y = 29 * T) => { at('back', c, y, [-22, -6, 22, h + 14], 'ch' + h + col, q => A.chain(q, h, col)); lamp(c, y + h - 16, 210, col, 0.85); }, sar = (c, k) => at('back', c, base, [-64, -42, 64, 8], 'sar', q => A.sarco(q)), stand = (c, h = 78) => { at('back', c, base, [-38, -h - 34, 38, 8], 'sd' + h, q => A.stand(q, h)); for (const x of [-26, 0, 26]) st.flames.push([c * T + x, base - h - (x ? 14 : 21), 9]); lamp(c, base - h - 20, 200, '#ffb45a', 0.95); }, pile = (c, n, k, layer = 'back', y = base) => at(layer, c, y + 3, [-n * 9 - 24, -66, n * 9 + 24, 12], 'pi' + n + '_' + k, q => A.skullpile(q, n, k));
    sar(209.6); sar(225.6); hang(212.4, 60, GHOST); hang(218.6, 44); hang(226.4, 60, GHOST); hang(234, 40); hang(243, 40, GHOST); hang(251, 56); stand(207.4); stand(220.6, 88); pile(212.2, 7, 1); pile(217.6, 5, 2); pile(249.8, 4, 4); for (const [c, a0, a1] of [[206.05, 0, 1.57], [227.6, 1.57, 3.14], [251.9, 1.57, 3.14]]) at('back', c, 29 * T, [-90, -4, 90, 90], 'web' + c, q => SPOOK.web(q, 0, 0, 78, a0, a1));
    at('mid', 252, 29 * T, [-10, -14, 70, 186], 'lint', q => { A.block(q, 60, 180, 252, { col: '#8a7258', flat: 1 }); A.panel(q, -5, 164, 70, 17, '#a88c68', { w: 1.6 }); }); at('back', 238, base + 270, [-330, -520, 330, 14], 'beast', q => A.beast(q)); at('mid', 252, 20 * T, [-10, -24, 40, 124], 'w252', q => { A.block(q, 30, 120, 254, { col: '#8d897c' }); QB.ball(q, 15, -9, 10, '#a39f90', 3); A.ivy(q, 14, 4, 90, 8); }); stand(256.4, 60); hang(256, 60, LAMP, 24 * T); pile(260.2, 3, 6);
    // two ledges built into the wall of the shaft, on corbels
    const ledge = (c, r, key, right) => at('mid', c, r * T, [-12, -10, 102, 74], key, q => { HOLLOW.masonry(q, 0, 90, 4, 34, 15, '#8a7258', c); A.shadeX(q, 0, 4, 90, 30, 0.4, 0.14); A.panel(q, -4, -2, 98, 9, '#a88c68', { w: 1.6 }); for (const x of [8, 37, 66]) { q.save(); q.translate(x, 32); A.block(q, 16, 20, c + x, { col: '#96795a', flat: 1 }); q.restore(); GBHart.form(q, HOLLOW.path([[x + 1, 52], [x + 15, 52], [x + 13, 60, x + 8, 61, x + 3, 60, x + 1, 52]]), '#86694c', { w: 1.3, size: [3, 9] }); } A.panel(q, -3, 31, 96, 6, '#96795a', { w: 1.3 }); GBHart.pl(q, [30, 0, 33, 12, 28, 24], 1.1); }); ledge(254, 34, 'ledA', 0); ledge(259, 29, 'ledB', 1);
    // 6 the valley
    const far = { col: '#8d9088' }; for (const [c, s, k] of [[263.6, 60, 51], [266.8, 48, 52], [277.4, 66, 53], [279, 44, 54], [288.4, 70, 56], [293, 52, 57], [300.8, 62, 58], [306.6, 50, 59], [312, 66, 60]]) stone(c, s, k, far); post(263, 110, gy); quiet(266.3, 'HE SLEEPS'); tree('back', 281, 420, 61, { col: '#453e3a', leaf: '#8a5a34' }); tree('back', 295.4, 480, 62, { col: '#453e3a', face: 2 }); tree('back', 307.4, 440, 63, { col: '#453e3a', leaf: '#8a5a34' }); fence(262.4, 267.4); fence(277, 284); at('mid', 284, 17 * T, [-14, -36, 74, 220], 'endw', q => A.endwall(q)); fence(286, 292);
    for (const c of [278, 291, 303]) at('front', c, gy + 26, [-70, -88, 70, 10], 'fs' + c, q => { SPOOK.stone(q, -20, 0, 68, c, { col: '#5a5b58' }); SPOOK.stone(q, 24, 0, 50, c + 3, { col: '#5a5b58' }); });
    for (const w of GBH.way) if (w.k === 's') for (const e of [-1, 1]) at('back', (w.x + e * 100) / T, gy, [-14, -440, 14, 12], 'pole', q => A.pole(q)); else at('back', (w.x + 286) / T, gy + 6, [-120, -806, 120, 16], 'trunk', q => A.trunk(q));
    st.v = { t: G.clock, hx: 0, hy: 0, hk: 0, flip: 0, bk: 1, was: 'gbgate', now: 'gbgate' };
  },
};

/* ---------- the light of each place: how much is left of the day, where it comes from, what colour the air is ---------- */
const GBHlight = {
  gbgate: { day: 0.98, sun: [250, 420], sunCol: '#ffc890', rays: 0.16, haze: 0.04, hazeCol: '#c98a5a', shadowTint: '#2a2030', lightTint: '#ffe8c8', mist: 0.08, mistCol: '#d0ac90' },
  gblane: { day: 0.98, sun: [634, 252], sunCol: '#ffe2b0', rays: 0.1, haze: 0.04, hazeCol: '#a89a78', shadowTint: '#26242c', lightTint: '#fff0d0', mist: 0.08, mistCol: '#c0b898' },
  gbmarsh: { day: 0.95, sun: [634, 252], sunCol: '#f4f0c8', rays: 0.16, haze: 0.05, hazeCol: '#8a9a78', shadowTint: '#1c2a28', lightTint: '#faf8e0', mist: 0.18, mistCol: '#b8c4a0' },
  gbgarden: { day: 1, sun: [634, 252], sunCol: '#fff2d8', rays: 0.14, haze: 0.04, hazeCol: '#a8a898', shadowTint: '#24262e', lightTint: '#fff6e4', mist: 0.1, mistCol: '#c4c6b8' },
  gbcrypt: { day: 0.76, sun: [480, 200], sunCol: '#ffd8a0', rays: 0, haze: 0.02, hazeCol: '#8a7a5a', shadowTint: '#201414', lightTint: '#ffe8c8', mist: 0.05, mistCol: '#a09a7a' },
  gbvalley: { day: 0.98, sun: [634, 214], sunCol: '#fff0d0', rays: 0.16, haze: 0.04, hazeCol: '#98a4a4', shadowTint: '#1e2632', lightTint: '#f8f4e8', mist: 0.14, mistCol: '#c0c8c4' },
  gbsky: { day: 0.98, sun: [634, 214], sunCol: '#fff4d8', rays: 0.14, haze: 0.03, hazeCol: '#a0b0b0', shadowTint: '#1c2632', lightTint: '#faf8ec', mist: 0.06, mistCol: '#c0ccc8' },
  mix(a, b, k) { const o = {}; for (const q in b) o[q] = typeof b[q] === 'number' ? a[q] + (b[q] - a[q]) * k : Array.isArray(b[q]) ? b[q].map((v, i) => a[q][i] + (v - a[q][i]) * k) : Brush.mix(a[q], b[q], k); return o; },
};

/* ---------- what moves ---------- */
Object.assign(GBHset, {
  // the pictures of what moves: name (what it depends on) -> [w, h, ox, oy, painter]
  pic(k, n = 0) {
    const A = GBHpen, sp = GBHart.sp, D = GBH; switch (k) {
      case 'sarco': return sp('sarco', 130, 60, 65, 44, c => A.sarco(c)); case 'lid': return sp('lid', 140, 44, 70, 28, c => A.lid(c)); case 'plank': return sp('plank', 160, 30, 20, 8, c => A.plank(c, 120)); case 'lid2': return sp('lid2', 124, 30, 25, 8, c => A.plank(c, 72)); case 'hole': return sp('hole', 116, 40, 58, 20, c => A.hole(c)); case 'mound': return sp('mound', 130, 66, 65, 50, c => A.mound(c)); case 'spark': return sp('spark', 30, 30, 15, 15, c => Quill.lines(c, [0, 1, 2, 3].map(i => { const q = i * 1.57 + 0.4; return [Math.cos(q) * 4, Math.sin(q) * 4, Math.cos(q) * 11, Math.sin(q) * 11]; }), 2, '#ffe9b8', { a: 0.3, b: 0.4 }));
      case 'bars': return sp('bars' + n, 80, n + 30, 10, 10, c => A.bars(c, n)); case 'tomb': return sp('dance' + n, 96, 156, 48, 16, c => A.tomb(c, n)); case 'lift': return sp('lift', 80, 214, 40, 10, c => A.lift(c)); case 'rune': return sp('rune0', 74, 22, 37, 12, c => A.rune(c)); case 'mark': return sp('dmark' + n, 30, 30, 15, 13, c => A.drumMark(c, n)); case 'drum': return sp('drum' + n, 100, 72, 50, 58, c => A.drum(c, n)); case 'slab': return sp('slab8', 270, 180, 15, 20, c => A.slab8(c));
      case 'key': return sp('key' + n, 84, 40, 42, 14, c => A.key(c, n)); case 'ropes': return sp('ropes' + n, 60, n + 20, 30, 8, c => A.ropes(c, n)); case 'tuba': return sp('tuba', 120, 84, 60, 66, c => A.tuba(c)); case 'note': return sp('note' + n, 40, 44, 14, 24, c => A.noteIn(c, n >> 3, ['#e8b860', '#a8c898', '#d98a70', '#8fb4c4', '#e59457', '#7fb0d0', '#e6d9b0'][n & 7])); case 'roll': return sp('roll', 74, 80, 37, 42, c => SPOOK.pumpkin(c, 0, 0, 20, { face: 2, seed: 5, lit: 1 }));
      case 'marsh': return sp('marsh' + n, D.pits[n][1] - D.pits[n][0], 330, 0, 4, c => A.marsh(c, D.pits[n][1] - D.pits[n][0], 326, n)); case 'chasm': return sp('chasm', D.pits[4][1] - D.pits[4][0], 330, 0, 0, c => A.chasm(c, D.pits[4][1] - D.pits[4][0], 330)); case 'mist': return sp('mist', 220, 70, 110, 35, c => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(206,210,180,0.5)'); g.addColorStop(0.5, 'rgba(196,202,174,0.2)'); g.addColorStop(1, 'rgba(196,202,174,0)'); c.scale(108, 33); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); }, 1);
      case 'hump': return sp('hump', 460, 130, 230, 104, c => A.hump(c)); case 'bough': return sp('bough', 460, 200, 396, 100, c => A.bough(c)); case 'paper': return sp('paper' + n, 30, 46, 15, 10, c => A.paper(c, n));
      case 'tower': return sp('tower', 420, 750, 210, 262, c => A.tower(c)); case 'floor': return sp('towerfl', 280, 54, 140, 16, c => A.towerFloor(c)); case 'clock': return sp('clock', 150, 150, 75, 75, c => A.clock(c)); case 'hand': return sp('hand' + n, 24, 64, 12, 52, c => A.handOf(c, n, n > 30 ? 4 : 5.4)); case 'wheel': return sp('wheel', 130, 130, 65, 65, c => A.bellWheel(c)); case 'bell': return sp('bell', 130, 110, 65, 14, c => SPOOK.bell(c, 0, 4, 74)); case 'grip': return sp('grip' + n, 24, 34, 12, 17, c => A.grip(c, n));
      case 'car': { const q = D.car[n], h = 446 - q.y; return sp('car' + q.kind, q.w + 80, h + 44, 40, 24, c => A.carBody(c, q)); } case 'whl': return sp('whl' + n, n * 2 + 18, n * 2 + 18, n + 9, n + 9, c => A.wheelIn(c, n)); case 'cofl': return sp('cofl', 84, 34, 8, 18, c => A.cofLid(c)); case 'pipe': return sp('pipeE', 70, 36, 35, 22, c => A.pipeE(c)); case 'engine': return sp('engine', 460, 390, 40, 310, c => A.engine(c)); case 'rail': return sp('rail', 88, 28, 0, 4, c => A.rail(c)); case 'riser': return sp('riser', 520, 260, 35, 250, c => A.riser(c));
      case 'bulb': return sp('bulb' + n, 40, 40, 20, 20, c => { const col = ['#ffd98a', '#c3dcb4', '#e8a878', '#6a5a50'][n]; if (n < 3) HOLLOW.glow(c, 0, 0, 18, col, 0.7); Quill.fill(c, HOLLOW.oval(0, 0, 4.6, 4.6), col); GBHart.ink(c, HOLLOW.oval(0, 0, 4.6, 4.6), 1.3); if (n < 3) Quill.fill(c, HOLLOW.oval(1.2, -1.4, 1.5, 1.3), '#fffbe8'); });
      case 'spade': return sp('spade' + n, 32, 62, 16, 27, c => A.spade(c, n)); case 'beater': return sp('beater' + n, 16, 32, 8, 27, c => A.beater(c, n)); case 'silence': return sp('silence' + n, 300, 640, 200, 10, c => A.silence(c, n + 3, [{ lite: '#c4c8c4', mid: '#8f9a9e', dark: '#5c666e' }, { lite: '#98a0a4', mid: '#6a747c', dark: '#424c56' }][n])); case 'sea': return sp('sea', 380, 150, 190, 96, c => QB.cloud(c, 0, 40, 330, { lite: '#d8dcd0', mid: '#a3b0b4', dark: '#6a7c88' }, 5));
    }
  },
  rows: { gbgate: 28, gblane: 28, gbmarsh: 28, gbgarden: 28, gbcrypt: 43, gbvalley: 28, gbsky: 14 },
  // which open air is behind (the crypt is a room of its own: it shows only through the hall, see backdrop)
  hall: [206 * T, 29 * T, 253 * T, 48 * T],
  place(st, more = 0) { if (st.sv > 60) return 'gbsky'; if (st.ph !== 'walk') return 'gbvalley'; const V = Cam.view(), c = (V.x + V.w / 2) / T + more; return c < 51.8 ? 'gbgate' : c < 113.6 ? 'gblane' : c < 180.6 ? 'gbmarsh' : c < 238 ? 'gbgarden' : 'gbvalley'; },
  // the open country behind; at the border of two places the next one sweeps in (G.camX as backdrop() sets it)
  openAir(st) { const v = st.v, rows = G.level.rows, draw = n => () => { G.level.rows = this.rows[n]; Backdrop.draw(n); }; if (v.bk < 1) HOLLOW.sweep(draw(v.was), draw(v.now), v.bk, v.back); else draw(v.now)(); G.level.rows = rows; },
  glow(x, y, r, col, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, Brush.a(col, a * 0.8)); g.addColorStop(0.5, Brush.a(col, a * 0.24)); g.addColorStop(1, Brush.a(col, 0)); ctx.fillStyle = g; circle(x, y, r); ctx.fill(); },
  put(k, x, y, n, a = 0, sx = 1, sy = 1) { GBHart.at(this.pic(k, n), x, y, a, sx, sy); },
  // a rope or a chain between points, drawn live: a pen line under a lighter one
  rope(q, w, col) { const go = () => { ctx.beginPath(); ctx.moveTo(q[0], q[1]); if (q.length === 6) ctx.quadraticCurveTo(q[2], q[3], q[4], q[5]); else for (let i = 2; i < q.length; i += 2) ctx.lineTo(q[i], q[i + 1]); ctx.stroke(); }; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = GBHart.D; ctx.lineWidth = w + 2; go(); ctx.strokeStyle = col; ctx.lineWidth = w; go(); ctx.strokeStyle = 'rgba(255,240,204,0.35)'; ctx.lineWidth = w * 0.3; go(); },

  mounds(st) {
    const t = G.clock; for (const d of st.digs) {
      if (!this.see(d.x, d.y, 90)) continue; const lid = d.kind === 'xylo' || d.kind === 'horn', k = d.k, on = d.on && !d.done, sh = on ? Math.sin(t * 46) * 1.6 : 0;
      if (lid) { // a stone box that knocks from inside
        const kn = d.done ? 0 : Math.max(0, Math.sin(t * 9)) * (Math.sin(t * 1.7) > 0.1 ? 3 : 0); if (d.done) { this.glow(d.x, d.y - 34, 60, this.GHOST, 0.45); Lumen.lamp(d.x, d.y - 40, 160, this.GHOST, 0.8); } this.put('sarco', d.x, d.y); const u = d.done ? Math.min(1, d.done * 2.4) : 0; this.put('lid', d.x + k * 26 * (1 - u) + u * 52 + sh, d.y - 33 - kn - k * 3 * (1 - u) - u * 25 - Math.sin(u * 3.14) * 40, 0, k * 0.05 * (1 - u) + (kn ? Math.sin(t * 37) * 0.016 : 0) + u * 1.02); continue; // (it ends up leaning on the box)
      }
      if (d.done) { this.put('hole', d.x, d.y); continue; }
      const h = 1 - k * 0.72, wig = on ? 0 : Math.max(0, Math.sin(t * 2.3 + d.x)) * Math.sin(t * 21) * 0.08, A = GBHart; ctx.save(); ctx.translate(d.x + sh, d.y); // what sticks out
      ctx.save(); ctx.translate(0, -23 * h - 2 - k * 13); ctx.rotate(wig); const wave = Math.sin(t * 5 + d.x) * 0.35;
      if (d.kind === 'skull') { ctx.rotate(-0.22); if (k > 0.35) A.at(A.skull('bones'), 0, 15 - k * 4); blitSprite(A.hat('bones'), 0, 4); }
      else if (d.kind === 'ribs') A.at(A.ribs('bones'), -3, -4, 1.2);
      else if (d.kind === 'arms') for (const e of [-1, 1]) { ctx.save(); ctx.translate(e * 13, 9); ctx.rotate(e * 0.22 + wave * (e > 0 ? 1 : 0.3)); A.at(A.bone(20, 4.4), 0, -24); A.at(A.hand(), 0, -27, 3.14); ctx.restore(); }
      else if (d.kind === 'legs') for (const e of [-1, 1]) { ctx.save(); ctx.translate(e * 10, 10); ctx.rotate(e * 0.3 + wave * 0.25 * e); A.at(A.bone(18, 5), 0, -20); A.at(A.shoe('bones'), 0, -22, -1.5); ctx.restore(); }
      else { ctx.scale(1.15, 1.15); PICKUP_ART.gbbone(ctx, 0.2 + d.x); ctx.translate(6, 3); ctx.rotate(1.5); PICKUP_ART.gbbone(ctx, 1); }
      ctx.restore(); ctx.scale(1 + k * 0.16, h); if (d.kind === 'b') ctx.scale(0.72, 0.8); this.put('mound', 0, 0); ctx.restore();
      if (on) { ctx.save(); ctx.lineCap = 'round'; for (const [w, c, a] of [[6, GBHart.D, 1], [3, '#f0cc80', k]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(d.x, d.y - 76, 13, -1.57, -1.57 + 6.283 * a); ctx.stroke(); } ctx.restore(); } else if (d.kind !== 'b' && (t * 0.9 + d.x) % 1 < 0.5) { const a = Math.sin(((t * 0.9 + d.x) % 1) * 6.28); ctx.globalAlpha = a; this.put('spark', d.x + 30, d.y - 40, 0, 0, 0.5 + a * 0.5, 0.5 + a * 0.5); ctx.globalAlpha = 1; }
    }
  },
  // the coffin lids that lie over the two graves (they stand on end at the edge and fall across)
  planks(st) { for (const m of st.planks) if (m.k > 0 && this.see(m.x + 60, m.y, 180)) { const u = m.k * m.k; this.put('plank', m.x, m.y, 0, (1 - u) * -1.62); } for (const m of st.boards) if (m.k > 0 && this.see(m.x + 45, m.y, 120)) { const u = 1 - m.k * m.k; this.put('lid2', m.x + (m.w - 72) / 2, m.y - u * 120, 0, u * -0.5); } },
  // the bars in the two arches
  gates(st) {
    for (const [q, k, y0, h] of [[GBH.gate, st.gate, 21 * T, 90], [GBH.gate2, st.gate2, 20 * T, 120]]) {
      const x = q.c * T; if (k >= 1 || !this.see(x + 30, y0, 200)) continue; const up = (1 - Math.pow(1 - k, 2)) * (h - 6); ctx.save(); ctx.beginPath(); ctx.rect(x - 4, y0 - 4, 68, h + 6); ctx.clip(); this.put('bars', x, y0 - up, h); ctx.restore();
    }
  },
  stones(st) {
    const t = G.clock, b = st.beatN || 0; for (const m of st.stones) if (this.see(m.hx, 720, 160) && m.k > 0.01) {
      const x = m.x + 28 + (m.shake ? Math.sin(t * 50) * 1.6 : 0), y = m.y, up = m.k > 0.9, sq = up && !m.shake ? 1 + Math.sin(b * 6.283) * 0.02 : 1; ctx.save(); ctx.translate(x, y); ctx.scale(sq, 1); this.put('tomb', 0, 0, m.i);
      const wink = m.shake, ey = 46, oval = (X, Y, a, c) => { ctx.beginPath(); ctx.ellipse(X, Y, a, c, 0, 0, 6.3); ctx.fill(); }; ctx.fillStyle = '#211a1b'; for (const e of [-1, 1]) oval(e * 10, ey, 5.4, wink ? 1.8 : 6.6); if (!wink) { ctx.fillStyle = '#e9d38a'; for (const e of [-1, 1]) oval(e * 10 + Math.sin(t * 2) * 1.6, ey + 1, 2.4, 2.6); } ctx.fillStyle = '#211a1b'; oval(0, ey + 17, wink ? 6 : 10, up && !wink ? 3 + Math.abs(Math.sin(b * 3.1416)) * 6 : 3); ctx.strokeStyle = 'rgba(33,26,27,0.7)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.beginPath(); for (const e of [-1, 1]) { ctx.moveTo(e * 15, ey - (wink ? 5 : 12)); ctx.quadraticCurveTo(e * 10, ey - (wink ? 8 : 15), e * 5, ey - (wink ? 4 : 11)); } ctx.stroke(); ctx.restore();
    }
  },
  lifts(st) {
    for (const m of st.lifts) if (this.see(m.x + 26, m.y, 160)) {
      const x = m.x + 26, y = m.y, on = m.k > 0.05; if (!m.g && !on) { this.put('rune', x, 720); continue; } ctx.save(); if (!m.g) { ctx.beginPath(); ctx.rect(x - 40, y - 20, 80, Math.max(0, 722 - y + 20)); ctx.clip(); }
      this.put('lift', x, y); ctx.globalAlpha = 0.45 + 0.55 * clamp(st.drumK[m.g], 0, 1); this.put('mark', x, y + 34, m.g, 0, 0.9, 0.9); ctx.restore();
    }
  },
  drums(st) {
    const t = G.clock; for (const q of st.drums) if (this.see(q.x, q.y, 90)) {
      const col = this.two[q.g], h = q.hit; if (q.on) { this.glow(q.x, q.y - 20, 54, col, 0.45); Lumen.lamp(q.x, q.y - 24, 170, col, 0.8); } this.put('drum', q.x, q.y, q.g, 0, 1 + h * 0.07, 1 - h * 0.09);
      if (q.on) for (let i = 0; i < 2; i++) { const u = (t * 2 + i * 0.5) % 1; ctx.strokeStyle = Brush.a(col, 1 - u); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(q.x, q.y - 40 - u * 22, 26 + u * 12, 7 + u * 3, 0, 3.5, 5.9); ctx.stroke(); }
    }
  },
  // what fills a pit, in front of what rises out of it: marsh water, or the dark of the chasm (the two graves need nothing)
  deeps(st) {
    const t = reduceMotion ? 0 : G.clock, V = Cam.view(); GBH.pits.forEach(([x0, x1, y], i) => {
      if (i < 2 || x1 < V.x || x0 > V.x + V.w || y + 420 < V.y || y > V.y + V.h) return; const w = x1 - x0, top = y + [0, 0, 74, 104, 90][i]; ctx.save(); ctx.beginPath(); ctx.rect(x0, y - 60, w, 700); ctx.clip();
      if (i === 4) { this.put('chasm', x0, top); ctx.fillStyle = '#140e0f'; ctx.fillRect(x0, top + 328, w, 400); for (let k = 0; k < 9; k++) this.put('mist', x0 - 80 + (((k * 83 + t * (k % 2 ? 11 : -8)) % (w + 160)) + w + 160) % (w + 160), top + 66 + (k % 3) * 30 + Math.sin(t * 0.7 + k) * 5); }
      else {
        this.put('marsh', x0, top, i); ctx.fillStyle = '#121a1a'; ctx.fillRect(x0, top + 324, w, 400); ctx.lineCap = 'round'; ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(206,214,170,0.42)'; ctx.beginPath(); for (let k = 0, n = Math.ceil(w / 46); k < n; k++) { const X = x0 + ((k * 46 + t * (6 + k % 3 * 4)) % (w + 40)) - 20, Y = top + 7 + (k * 29 % 54), l = 8 + Math.sin(t * 1.3 + k) * 5; ctx.moveTo(X, Y); ctx.lineTo(X + l, Y); } ctx.stroke();
        for (const m of i === 2 ? st.stones : st.lifts) if ((m.kind === 'stone' ? m.k > 0.03 : m.g) && m.x > x0 && m.x < x1) { const X = m.x + m.w / 2, q = Math.min(1, m.k * 1.4) || 0.4; for (const r of [0, 1]) { const u = (t * 0.6 + r * 0.5 + m.i * 0.3) % 1; ctx.strokeStyle = 'rgba(214,222,180,' + (1 - u) * 0.5 * q + ')'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(X, top + 3, 30 + u * 20, 3 + u * 3, 0, 0, 6.3); ctx.stroke(); } }
        for (let k = 0; k < 4; k++) this.put('mist', x0 + (((k * 170 + t * 9) % (w + 200)) + w + 200) % (w + 200) - 100, top - 8 + Math.sin(t * 0.6 + k * 2) * 5);
      }
      ctx.restore();
    });
  },
  // the slab he stamps on: it trembles, candle light and dust come up through the cracks, and it is gone
  slab(st) {
    const q = st.hole; if (q.k || !this.see(217.7 * T, 24 * T, 260)) return; const t = G.clock, k = clamp(q.t, 0, 1), x = 214 * T + (q.t > 0 ? Math.sin(t * 60) * 2 * k : 0), y = 24 * T + (q.t > 0 ? k * 5 : 0); this.put('slab', x, y);
    if (k > 0) { ctx.save(); ctx.lineJoin = 'round'; for (const [w, col] of [[2 + k * 7, 'rgba(24,16,16,' + Math.min(1, k * 2) + ')'], [k * 3.4, 'rgba(255,214,140,' + k + ')']]) { ctx.strokeStyle = col; ctx.lineWidth = w; for (const p of GBHpen.CR) { ctx.beginPath(); for (let i = 0; i < p.length; i += 2) ctx.lineTo(x + p[i], y + p[i + 1]); ctx.stroke(); } } ctx.restore(); Lumen.lamp(217.7 * T, y + 20, 280, '#ffd08a', k * 0.8); }
  },
  // her bones hang over the chasm as keys, let down on ropes from the vault: his orange, hers blue
  bars(st) {
    const t = G.clock, top = 29 * T; for (const m of st.barsM) {
      if (m.k < 0.02 || !this.see(m.x + 24, m.y - 150, 290)) continue; const id = m.i % 2, col = this.two[id], x = m.x + m.w / 2, y = m.y, next = !m.played && m.i < st.bars, L = Math.round(GBH.bars[m.i].y - top - 2), r = m.hit * 0.03 * Math.sin(t * 40); ctx.save(); ctx.beginPath(); ctx.rect(x - 60, top - 2, 120, 420); ctx.clip(); this.put('ropes', x, y - L - 2, L, r * 0.2); ctx.restore(); if (next) this.glow(x, y + 4, 44 + Math.sin(t * 6) * 4, col, 0.5);
      this.put('key', x, y, id, r); if (m.played) { ctx.fillStyle = 'rgba(255,246,220,' + (0.1 + m.hit * 0.5) + ')'; rr(x - 20, y, 40, 10.4, 3); ctx.fill(); } if (m.k > 0.5) Lumen.lamp(x, y - 10, 100, col, next ? 0.8 : 0.35);
    }
  },
  // brass horns in the shaft and the breath that carries you
  breath(x, y, top, w, a, t, n) { const g = ctx.createLinearGradient(0, y, 0, top); g.addColorStop(0, 'rgba(255,236,190,' + 0.42 * a + ')'); g.addColorStop(1, 'rgba(255,240,206,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w * 0.75, y); ctx.quadraticCurveTo(x - w * 1.2, (y + top) / 2, x - w, top); ctx.lineTo(x + w, top); ctx.quadraticCurveTo(x + w * 1.2, (y + top) / 2, x + w * 0.75, y); ctx.fill(); ctx.strokeStyle = 'rgba(255,248,226,0.8)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; for (let k = 0; k < n; k++) { const u = (t * 1.5 + k / n) % 1, Y = y - 6 - u * (y - top - 20), q = w * (0.6 + u * 0.36), s = k % 2 ? 1 : -1; ctx.globalAlpha = Math.sin(u * 3.14) * a * 0.8; ctx.beginPath(); ctx.moveTo(x - q * s, Y); ctx.bezierCurveTo(x - q * 0.4 * s, Y - 13, x + q * 0.5 * s, Y + 1, x + q * s, Y - 9); ctx.stroke(); } ctx.globalAlpha = 1; },
  horns(st) {
    const t = G.clock; if (!this.see(257.5 * T, 32 * T, 420)) return; GBH.air.forEach(([c, r0, r1], i) => {
      const x = c * T, y = r0 * T, on = MODES.bonehunt.airOn(st, i), top = r1 * T, v = st.v; v['a' + i] = approach(v['a' + i] || 0, on ? 1 : 0, v.dt * 6); const a = v['a' + i];
      if (a > 0.02) { this.breath(x, y - 34, top - 40, 32, a, t, 7); for (let k = 0; k < 3; k++) { const u = (t * 0.8 + k * 0.37) % 1; this.note(x + Math.sin(u * 9 + k) * 16, y - 50 - u * (y - top - 20), 0.8, k, 0, Math.sin(u * 3.14) * a); } Lumen.lamp(x, y - 60, 190, '#ffd88a', 0.7 * a); }
      this.put('tuba', x, y, 0, 0, 1 + a * 0.05 * Math.sin(t * 40), 1 + a * 0.04);
    });
  },
  // a note of brass. kind odd: a quaver, even: two under one bar. col 0 gold 1 moss 2 clay 3 slate 4 his 5 hers 6 bone
  note(x, y, s, kind, col = 0, a = 1) { ctx.save(); ctx.globalAlpha *= clamp(a, 0, 1); this.put('note', x, y, (kind & 1) * 8 + col, 0, s, s); ctx.restore(); },

  // ---------- the band, the dog, the pumpkins
  spots: { bones: [225, -58], drum: [150, -66], xylo: [306, -52], horn: [392, -34], dog: [62, 0] },
  band(st, hero) {
    const t = G.clock, v = st.v, beat = st.t / GBH.beat, sq = st.cars[6], look = st.hush.on && st.hush.ph === 'look';
    for (const b of st.band) {
      let x = b.x, y = b.y; if (b.stage) { const q = this.spots[b.id]; x = sq.x + q[0]; y = sq.y + q[1] + (1 - clamp(st.tr.k, 0, 1)) * -40; x -= (1 - this.trainE(st)) * 1500; } b.pl = approach(b.pl || 0, look && !b.stage ? 1 : 0, v.dt * (look ? 7 : 3)); if (!this.see(x, y - 30, 120)) continue; const going = b.still < 0.08 && !b.hop, pop = b.pop > 0 ? Math.sin(Math.min(1, b.pop) * 3.14) : 0, play = !going && !b.hop && b.pl < 0.2, joy = b.stage;
      ctx.save(); ctx.translate(x, y - pop * 26); ctx.scale((b.face || 1) * (joy ? 1.35 : 1.08), joy ? 1.35 : 1.08); if (b.id === 'dog') GBHart.dog({ run: going ? t * 17 : null, sit: !going && !b.hop, wag: 1 }); else GBHart.skel({ who: b.id, b: b.pl > 0.5 ? 0 : beat, walk: going ? t * 15 : null, pile: b.pl, air: b.hop ? Math.sin(clamp(b.hop.t / b.hop.T, 0, 1) * 3.14) : pop * 0.5, has: b.id === 'bones' ? { head: st.mr.head, ribs: st.mr.ribs, arms: st.mr.arms, legs: st.mr.legs } : null, play, look: look ? 0 : Math.sin(t * 0.8) * 0.7 }); ctx.restore();
      if (play && b.id !== 'dog' && !look && (b.id !== 'bones' || st.mr.head)) { const u = (beat * 0.5 + b.id.length * 0.23) % 1; this.note(x + (b.face || 1) * 20 + Math.sin(u * 6) * 8, y - 60 - u * 34, 0.62, b.id.length + Math.floor(beat * 0.5), { bones: 1, drum: 0, xylo: 2, horn: 3 }[b.id], Math.sin(u * 3.14) * 0.9); }
    }
    const f = st.mr.fly; if (f && st.band[0]) { const b = st.band[0], u = clamp(f.t / 0.6, 0, 1), x = f.x + (b.x - f.x) * u, y = f.y + (b.y - 26 - f.y) * u - Math.sin(u * 3.14) * 90; ctx.save(); ctx.translate(x, y); ctx.rotate(u * 12); if (f.kind === 'ribs') blitSprite(GBHart.ribs('bones'), 0, -10); else for (const e of [-1, 1]) GBHart.at(GBHart.bone(f.kind === 'arms' ? 20 : 24, f.kind === 'arms' ? 4 : 5), e * 8, -10, e * 0.3); ctx.restore(); }
  },
  dog(st) { const d = st.dog, t = G.clock; if (d.ph === 'none' || d.ph === 'pal' || !this.see(d.x, d.y, 90)) return; const mv = d.ph === 'run' || d.ph === 'leap' || (d.ph === 'yard' && Math.abs(d.vx) > 30); ctx.save(); ctx.translate(d.x, d.y); ctx.scale((d.dir || 1) * 1.25, 1.25); if (d.ph === 'leap') ctx.rotate(-0.3 + d.t); GBHart.dog({ run: mv ? t * 21 : null, sit: d.ph === 'give', wag: 1, leg: d.ph !== 'give' || d.t < 0.6 }); ctx.restore(); if (d.ph === 'yard' && d.t > 14 && !mv) this.note(d.x + 20, d.y - 50, 0.5, 1, 6, 0.5 + 0.5 * Math.sin(t * 5)); },
  rolls(st) { for (const q of st.rolls) if (!q.out && this.see(q.x, q.y, 60)) { ctx.fillStyle = 'rgba(24,16,18,0.32)'; ctx.beginPath(); ctx.ellipse(q.x, q.y + q.r, 17, 4, 0, 0, 6.3); ctx.fill(); this.put('roll', q.x, q.y, 0, q.a); Lumen.lamp(q.x, q.y, 90, '#ffa040', 0.6); } },

  // ---------- Old Hush in the garden and over the valley
  hush(st) {
    const v = st.v, h = st.hush, sh = st.sh, g = st.g, t = G.clock, ps = G.players, mx = (ps[0].x + ps[1].x) / 2 + 11, garden = h.on || (st.hole.t >= 0 && st.hole.t < 1.25), sky = ['stride'].includes(st.ph) && g.t > 0.4; v.hk = approach(v.hk, garden || sky ? 1 : 0, v.dt * 2.4); if (v.hk <= 0 || st.sv > 0) { v.hx = 0; return; }
    let x, y, s = 0.86, look = sh.look, flip = 0; if (garden) { x = st.hole.t >= 0 ? 218 * T : clamp(mx + 70, GBH.hush[0] + 40, GBH.hush[1] - 20); y = GBH.gy - 158 + (st.hole.t > 0 ? -30 + Math.pow(clamp(st.hole.t, 0, 1), 6) * 70 : 0); flip = h.ph === 'away' && st.hole.t < 0; if (st.hole.t >= 0) look = 0.6; } else { const z = g.zs[g.zs.length - 1], side = z ? z.s : v.side || 1; v.side = side; x = g.x + side * 372; y = g.y - 40; flip = side < 0; look = sh.puff; s = 0.8; }
    if (!v.hx || Math.abs(v.hx - x) > 900) { v.hx = x + (sky ? 260 : 0); v.hy = y - 60; } v.hx += (x - v.hx) * Math.min(1, v.dt * (sky ? 3 : 2.4)); v.hy += (y - v.hy) * Math.min(1, v.dt * 3); v.flip = approach(v.flip, flip ? 1 : 0, v.dt * 8);
    const Y = v.hy + Math.sin(t * 1.6) * 8; if (garden && look > 0.5 && st.hole.t < 0) { const a = GBH.hush[0], b = GBH.hush[1]; GBHart.beam(v.hx - 10, Y - 34, GBH.gy + 4, Math.max(a - 40, v.hx - 330), Math.min(b + 40, v.hx + 250), (look - 0.5) * 2); Lumen.lamp(v.hx, Y, 380, '#fff2b0', 0.45 * look); }
    ctx.save(); ctx.translate(v.hx, Y); ctx.globalAlpha = v.hk * 0.96; const w = Math.cos(v.flip * 3.1416); ctx.scale(Math.abs(w) < 0.12 ? 0.12 * Math.sign(w || 1) : w, 1); GBHart.hush({ look, shh: sky ? 0 : st.hole.t >= 0 ? 0 : h.ph === 'away' ? 0 : Math.max(look, 0.5), s }); ctx.restore(); Lumen.lamp(v.hx + 50, Y + 40, 170, '#e0e8dc', 0.5 * v.hk);
    if (garden && h.ph === 'warn' && h.on) { const u = h.t / GBH.warn; ctx.save(); ctx.translate(v.hx, Y - 118); ctx.scale(1 + Math.sin(u * 3.14) * 0.3, 1 + Math.sin(u * 3.14) * 0.3); this.text('!', 0, 0, 52, '#f0cc80'); ctx.restore(); }
  },
});

/* ---------- the giant's walk, the bell tower, the ghost train, the concert ---------- */
Object.assign(GBHset, {
  giant(st) {
    const g = st.g, t = G.clock; if (g.gone || !this.see(g.x, g.y + 200, 420)) return; if (st.ph === 'walk' || g.k < 0.4) { ctx.globalAlpha = 1 - clamp(g.k * 3, 0, 1); this.put('hump', g.x, GBH.gy); ctx.globalAlpha = 1; } // still a hill, with stones on it: the earth round his head
    ctx.save(); ctx.translate(g.x, g.y); GBHart.bert({ k: g.k, step: g.step, sleepy: g.sleepy, nap: g.nap, yawn: g.yawn }); ctx.restore(); if (g.k > 0.4) { Lumen.lamp(g.x, g.y + 176, 220, '#ffb45a', 0.6); if (!g.nap) Lumen.lamp(g.x + 60, g.y + 46, 150, '#ffd27a', 0.6 * (1 - g.sleepy / 4)); }
    if (st.ph === 'rise') this.mud(g, t); if (g.nap) for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; ctx.globalAlpha = Math.sin(u * 3.14); this.text('Z', g.x + 90 + u * 40, g.y - 10 - u * 70, 18 + u * 20, '#e6dcc2'); ctx.globalAlpha = 1; }
  },
  mud(g, t) { for (let i = 0; i < 14; i++) { const u = (t * 0.9 + i * 0.0713) % 1, x = g.x - 150 + (i * 137) % 300; ctx.fillStyle = ['#5a4636', '#6b5a48', '#4a4438'][i % 3]; ctx.strokeStyle = GBHart.D; ctx.lineWidth = 1.2; ctx.globalAlpha = 1 - u; ctx.save(); ctx.translate(x + (i % 3 - 1) * u * 40, GBH.gy - 200 * g.k + u * 210 * g.k); ctx.rotate(t * 3 + i); ctx.beginPath(); ctx.moveTo(-6, -3); ctx.lineTo(-1, -6); ctx.lineTo(6, -3); ctx.lineTo(5, 4); ctx.lineTo(-3, 5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } ctx.globalAlpha = 1; },
  way(st) {
    const g = st.g, t = G.clock; for (const w of GBH.way) {
      if (!this.see(w.x, 300, 420)) continue; const hit = g.hit.has(w); if (w.k === 'b') { this.put('bough', w.x + 264, 134, 0, hit ? 0.14 + Math.sin(t * 12) * 0.05 : Math.sin(t * 0.8) * 0.01, 0.76, 0.76); continue; }
      const y = 300, sag = 44, at = []; for (let i = 0; i < 6; i++) { const e = i < 3 ? -1 : 1, u = hit ? (i % 3 + 1) / 3.4 : (i + 0.5) / 6; at.push(hit ? [w.x + e * (100 - u * 16) + Math.sin(t * 2.4 + e) * 16 * u, y + u * 100] : [w.x - 100 + u * 200, y + sag * 4 * u * (1 - u)]); }
      if (hit) for (const e of [-1, 1]) this.rope([w.x + e * 100, y, w.x + e * 92 + Math.sin(t * 3 + e) * 8, y + 60, w.x + e * 84 + Math.sin(t * 2.4 + e) * 16, y + 100], 1.6, '#8f7a5a'); else this.rope([w.x - 100, y, w.x, y + sag * 2, w.x + 100, y], 1.6, '#8f7a5a');
      at.forEach(([x, Y], i) => { this.put('paper', x, Y + 6, i % 3, Math.sin(t * 1.6 + i) * 0.12); if (i % 2) Lumen.lamp(x, Y + 18, 90, ['#ffcf6a', '#ff9a5a', '#d6dcae'][i % 3], 0.5); });
    }
    for (const w of g.crows) { ctx.save(); ctx.translate(w.x, w.y); GBHart.crow(0, 0, t + w.x * 0.001); ctx.restore(); }
    for (const z of g.zs) { this.glow(z.x, z.y || 0, 36, '#efe6c0', 0.4); GBHart.moth(z.x, z.y || 0, t + z.k * 0.3, z.s > 0 ? -1 : 1); Lumen.lamp(z.x, z.y || 0, 70, '#efe6c0', 0.5); }
  },

  tower(st) {
    const f = st.floor, D = GBH.tower, t = G.clock; if (f.off) return; const x = f.x + D.w / 2, y = D.y, dx = f.x - D.x; if (!this.see(x, y, 420)) return; this.put('tower', x, y); this.put('floor', x, y);
    // the clock below the floor
    const cy = y + 104, mid = st.ph !== 'tower' && st.ph !== 'stride' && st.ph !== 'rise', m = mid ? 0 : -0.5 + (st.bell.hits || 0) * 0.075; this.put('clock', x, cy); this.put('hand', x, cy, 28, m / 12); this.put('hand', x, cy, 44, m); Lumen.lamp(x, cy, 170, '#ffe2a0', 0.7 + (mid ? 0.3 : 0));
    // the bell on its wheel, two ropes
    const b = st.bell, bx = x, by = y - 134; this.put('wheel', bx, by, 0, b.th * 0.9); this.put('bell', bx, by, 0, b.th * 0.9); if (b.hits) this.glow(bx, by + 44, 60 + b.hits * 12, '#ffe6a0', 0.06 * b.hits);
    GBH.tower.rope.forEach((r, k) => { const X = r + dx, side = b.side === k && st.ph === 'tower' && !b.pulled, pull = (b.yank || [0, 0])[k] || 0, top = by + (k ? 1 : -1) * b.th * 40, len = y - 26 - top + pull * 12 - (k ? -1 : 1) * b.th * 14, c = this.two[k]; this.rope([bx + (k ? 46 : -46), by, X, by + 8, X, by + 9, X, top + len], 3, side ? c : '#a8875a'); if (side) { this.glow(X, top + len - 6, 34, c, 0.6); Lumen.lamp(X, top + len, 110, c, 0.8); } this.put('grip', X, top + len - 7, k); });
  },

  // ---------- the ghost train
  train(st) {
    if (!['midnight', 'board', 'depart', 'train', 'show', 'bow'].includes(st.ph) || st.tr.k <= 0) return; const t = G.clock, off = (this.trainE(st) - 1) * 1500, roll = (st.scroll + off) / 17, V = Cam.view(), last = st.cars[6], ex = last.x + last.w + 34 + off, run = clamp(st.sv / 500, 0, 1);
    // pale rails that lay themselves out in front of it and end in mist
    const x0 = Math.max(V.x - 90, 9690), x1 = Math.min(V.x + V.w, ex + 900); for (let x = x0 - (((x0 + st.scroll) % 88) + 88) % 88; x < x1; x += 88) { if (x < x0 - 88) continue; ctx.globalAlpha = clamp((ex + 880 - x) / 420, 0, 1) * clamp((x - 9640) / 120 + run, 0, 1) * 0.86; this.put('rail', x, 446); } ctx.globalAlpha = 1; for (let k = 0, n = Math.ceil((x1 - x0) / 190) + 1; k < n; k++) this.put('mist', x0 + (((k * 190 - st.scroll * 1.1 + t * 8) % (n * 190)) + n * 190) % (n * 190), 470 + Math.sin(t + k) * 4, 0, 0, 1.4, 0.8);
    for (const m of st.cars) {
      if (m.off && (st.ph !== 'midnight')) continue; const q = m.q, x = m.x + off, y = m.y; if (!this.see(x + m.w / 2, y + 90, m.w / 2 + 180)) continue; const h = 446 - q.y; ctx.save(); ctx.translate(x, y); if (m.fall) ctx.rotate(-m.fall * 0.2);
      this.put('car', 0, 0, m.i); for (const w of m.w > 260 ? [34, 78, m.w - 78, m.w - 34] : [38, m.w - 38]) this.put('whl', w, h - 14, 17, roll);
      if (q.kind === 'caboose') { this.rope([4, 58, -22, 58, -22, 60], 2.4, '#5c585c'); ctx.save(); ctx.translate(-22, 92); blitSprite(this.sp('redlamp', 40, 60, 20, 46, c => SPOOK.lantern(c, 0, 0, 1, '#ff8a5a')), 0, 0); ctx.restore(); Lumen.lamp(x - 22, y + 74, 110, '#ff8a5a', 0.6); }
      if (q.kind === 'coffins') for (const l of st.lids) this.coffin(l, q, t); if (q.kind === 'clock') { const cx = m.w / 2, pe = Math.sin(t * 3.1) * 0.4; ctx.save(); ctx.translate(cx, 118); ctx.rotate(pe); this.rope([0, 0, 0, 54], 2.6, '#b98b3c'); blitSprite(this.sp('bob', 34, 34, 17, 17, c => QB.ball(c, 0, 0, 13, '#b98b3c', 4)), 0, 64); ctx.restore(); this.put('hand', cx, 70, 20, t * 0.8); this.put('hand', cx, 70, 32, t * 9.6); }
      if (q.kind === 'organ') MODES.bonehunt.pipes.forEach((c, i) => this.pipe(c * T, MODES.bonehunt.pipeOn(st, i), t, st, i, x, y)); ctx.restore(); if (['caboose', 'saloon', 'clock'].includes(q.kind)) Lumen.lamp(x + m.w / 2, y + 70, 170, '#ffd27a', 0.6); Lumen.lamp(x + m.w / 2, y + h, 150, this.GHOST, 0.3);
    }
    this.engine(st, ex, roll, t, run);
  },
  coffin(l, q, t) { const x = l.x - q.x, u = l.t % 2.1, near = u > 1.15 && u < 1.7, sh = near ? Math.sin(t * 60) * 1.6 : 0; ctx.save(); ctx.translate(x + sh, 0); ctx.fillStyle = '#1a1214'; rr(-30, -5, 60, 8, 3); ctx.fill(); if (l.pop > 0) { this.glow(0, -6, 44, this.GHOST, l.pop * 0.7); this.put('cofl', 30 - Math.cos(l.pop * 1.25) * 62, -4 - Math.sin(l.pop * 1.25) * 62, 0, l.pop * 1.25); GBHart.at(GBHart.skull('drum'), 0, -8 - l.pop * 12); } else this.put('cofl', -31, near ? -Math.abs(Math.sin(t * 24)) * 4 : 0); ctx.restore(); },
  pipe(x, on, t, st, i, X, Y) { const v = st.v, k = v['p' + i] = approach(v['p' + i] || 0, on ? 1 : 0, v.dt * 7); if (k > 0.02) { this.breath(x, -8, -170, 27, k, t, 4); Lumen.lamp(X + x, Y - 40, 120, '#ffe8c0', 0.5 * k); } this.put('pipe', x, 0); },
  // the engine: a skull with a lamp in its mouth
  engine(st, x, roll, t, run) {
    if (!this.see(x + 160, 330, 420)) return; this.put('engine', x, 446); for (const w of [36, 108, 180]) this.put('whl', x + w, 446 - 26, 29, roll * 0.6); this.put('whl', x + 262, 446 - 14, 17, roll); const a = roll * 0.6; this.rope([x + 36 + Math.cos(a) * 14, 420 + Math.sin(a) * 14, x + 180 + Math.cos(a) * 14, 420 + Math.sin(a) * 14], 5, '#a08a54');
    const ey = 446 - 103; for (const [dx, r] of [[281, 13], [309, 10]]) { this.glow(x + dx, ey, r * 2.4, '#ffe6a0', 0.7); ctx.fillStyle = '#fff2c4'; circle(x + dx, ey, r * 0.56); ctx.fill(); } Lumen.lamp(x + 300, 350, 330, '#ffe6a8', 1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(x + 300, 0, x + 700, 0); g.addColorStop(0, 'rgba(255,232,170,0.26)'); g.addColorStop(1, 'rgba(255,232,170,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x + 316, 336); ctx.lineTo(x + 720, 250); ctx.lineTo(x + 720, 470); ctx.lineTo(x + 316, 366); ctx.fill(); ctx.restore();
    for (let i = 0; i < 22; i++) { const u = (t * 0.5 + i / 22) % 1, s = 26 + u * 76, X = x + 230 - u * (90 + run * 560) + Math.sin(i * 2.4) * 16 * u, Y = 206 - u * 96 + Math.sin(i * 4 + t) * 10; ctx.globalAlpha = Math.min(1, u * 8) * (1 - u) * 0.8; ctx.drawImage(softPuff(i % 2 ? '#d8dccc' : '#a0a89c'), X - s, Y - s, s * 2, s * 2); } ctx.globalAlpha = 1;
  },
  bats(st) { const t = G.clock; for (const b of st.bat) { ctx.save(); ctx.translate(b.x, b.y); ctx.scale(-1, 1); SPOOK.patch.bat(0, 0, 20, t + b.x * 0.001); ctx.restore(); Lumen.lamp(b.x, b.y, 60, '#ffe08a', 0.4); } },
  // the silence that eats the train, with his face in it
  silence(st) {
    const c = st.cloud, v = st.v, t = G.clock; v.ck = approach(v.ck || 0, c.on ? 1 : 0, v.dt * 1.4); if (v.ck <= 0.01) return; const V = Cam.view(), x = c.x - (1 - v.ck) * 240; ctx.save(); ctx.globalAlpha = v.ck; const L = V.x - 20; if (x > L) { ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'rgba(128,128,128,0.9)'; ctx.fillRect(L, V.y - 10, x - L - 20, V.h + 20); ctx.globalCompositeOperation = 'source-over'; const g = ctx.createLinearGradient(x - 420, 0, x, 0); g.addColorStop(0, 'rgba(58,66,74,0.97)'); g.addColorStop(0.7, 'rgba(84,94,102,0.88)'); g.addColorStop(1, 'rgba(140,150,154,0.4)'); ctx.fillStyle = g; ctx.fillRect(L, V.y - 10, x - L - 26, V.h + 20); }
    for (const [n, q, sp] of [[1, 76, 0.5], [0, 10, 0.8]]) for (let i = -1; i < Math.ceil(V.h / 560) + 1; i++) this.put('silence', x - q + Math.sin(t * sp + n) * 9, V.y - (((V.y + n * 260) % 560) + 560) % 560 + i * 560 + Math.sin(t * sp * 0.7 + n) * 8, n);
    ctx.translate(x - 116, clamp(V.y + V.h * 0.42, 60, 330) + Math.sin(t * 1.4) * 8); ctx.scale(-1, 1); GBHart.hush({ look: 0.75, shh: 1, s: 1.5 }); ctx.restore(); Lumen.lamp(x - 60, V.y + V.h * 0.4, 200, '#e0e8e0', 0.6 * v.ck);
  },
  // below the rails: cloud, so that the still valley is out of sight
  below(st) { if (!['depart', 'train', 'show', 'bow'].includes(st.ph)) return; const V = Cam.view(), t = reduceMotion ? 0 : G.clock, k = clamp(st.sv / 260, 0, 1), y = 510; if (V.y + V.h < y - 60 || k <= 0) return; ctx.save(); ctx.globalAlpha = k; const g = ctx.createLinearGradient(0, y - 10, 0, y + 90); g.addColorStop(0, 'rgba(120,138,146,0)'); g.addColorStop(0.5, 'rgba(108,126,136,0.96)'); g.addColorStop(1, '#6a7c88'); ctx.fillStyle = g; ctx.fillRect(V.x - 10, y - 10, V.w + 20, 900); for (const r of [0, 1]) for (let i = 0; i < 6; i++) { const w = 6 * 250; this.put('sea', V.x - 260 + (((i * 250 + r * 125 - st.scroll * (0.8 + r * 0.3)) % w) + w) % w, y + 34 + r * 62 + Math.sin(t + i) * 4); } ctx.restore(); },

  // ---------- the concert
  concert(st) {
    if (!['board', 'depart', 'train', 'show', 'bow'].includes(st.ph)) return; const s = st.show, m = st.cars[6], x = m.x, y = m.y; if (!this.see(x + 225, y, 420)) return;
    // risers behind, an arch of bulbs, two spots
    this.put('riser', x, y); for (let i = 0; i < 13; i++) { const u = (i + 0.5) / 13; this.put('bulb', x + 14 + u * 423, y - 190 - 4 * u * (1 - u) * 41, (Math.floor(st.t / GBH.beat) + i) % 3 ? i % 3 : 3); }
    if (st.ph === 'show' || st.ph === 'bow') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [k, X] of GBH.spot.entries()) { const col = k ? '#a8c8dc' : '#ffc890', sx = x + (k ? 330 : 120), g = ctx.createLinearGradient(0, y - 210, 0, y); g.addColorStop(0, Brush.a(col, 0.3)); g.addColorStop(1, Brush.a(col, 0.06)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(sx - 7, y - 212); ctx.lineTo(sx + 7, y - 212); ctx.lineTo(X + 46, y); ctx.lineTo(X - 46, y); ctx.fill(); } ctx.restore(); }
    for (const [k, X] of GBH.spot.entries()) { const col = this.two[k], h = s['h' + k] || 0; ctx.fillStyle = GBHart.D; ctx.beginPath(); ctx.ellipse(X, y, 35.6, 6.4, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = Brush.mix(col, '#ffffff', h * 0.6); ctx.beginPath(); ctx.ellipse(X, y - 0.8, 33, 5, 0, 0, 6.3); ctx.fill(); Lumen.lamp(X, y - 30, 120, col, 0.5 + h * 0.5); }
    Lumen.lamp(x + 225, y - 120, 300, '#ffe0b0', 0.5);
  },
  // the notes sail in along two strings that are tied to the posts of the arch, to the ring over each player's head
  path: u => [u * 88 - Math.sin(u * 3.1416) * 16, -Math.pow(u, 1.25) * 98],
  notes(st) {
    if (st.ph !== 'show') return; const s = st.show, y = GBH.stage.y - 92; for (const k of [0, 1]) { const X = GBH.spot[k], col = this.two[k], d = k ? 1 : -1, h = s['h' + k] || 0, go = () => { ctx.beginPath(); for (let i = 0; i <= 14; i++) { const q = this.path(i / 14); ctx.lineTo(X + d * q[0], y + q[1]); } ctx.stroke(); }; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(42,32,34,0.6)'; ctx.lineWidth = 3.4; go(); ctx.strokeStyle = Brush.a(col, 0.8); ctx.lineWidth = 1.5; go(); for (const [w, c] of [[6.4, GBHart.D], [3.6, s.both ? col : '#9a958a']]) { ctx.strokeStyle = c; ctx.lineWidth = w; circle(X, y, 17 + h * 5); ctx.stroke(); } }
    for (const q of s.q) { const X = GBH.spot[q.i], d = q.i ? 1 : -1, u = clamp(q.t / 1.35, -0.2, 1), q2 = this.path(Math.max(0, u)), x = X + d * q2[0], yy = y + q2[1] + (u < 0 ? -u * 110 : 0), near = Math.abs(q.t) < 0.24; if (near) this.glow(x, yy, 32, this.two[q.i], 0.7); this.note(x, yy, 1.25 + (near ? 0.25 : 0), q.i, q.two ? 0 : 4 + q.i, u < 0 ? 1 + u * 4 : 1); }
  },
  fan(st) { // Old Hush at the concert: cross at first, then a tapping foot, then his triangle
    if (st.ph !== 'show' && st.ph !== 'bow') return; const s = st.show, v = st.v, t = G.clock, j = st.ph === 'bow' ? 1 : clamp(s.hits / GBH.notes, 0, 1) * 0.45; v.joy = approach(v.joy || 0, j, v.dt * 0.8); v.fx = approach(v.fx === undefined ? -260 : v.fx, st.ph === 'bow' ? 24 : -66, v.dt * 190); const x = GBH.stage.x + v.fx, bob = v.joy > 0.6 ? -Math.abs(Math.sin(t * 6)) * 16 : Math.sin(t * 1.6) * 6, wd = st.ph === 'show' ? s.wind : 0; ctx.save(); ctx.translate(x, GBH.stage.y - 116 + bob); ctx.scale(-1, 1); if (v.joy > 0.6) ctx.rotate(Math.sin(t * 3.14) * 0.14); GBHart.hush({ joy: v.joy, look: wd > 0 ? 0.7 : 0, shh: wd > 0 ? 1 : 0, s: 0.86 }); ctx.restore(); Lumen.lamp(x, GBH.stage.y - 120, 180, '#eceadc', 0.6);
  },
});

Object.assign(MODES.bonehunt, {
  dress(st) { GBHset.dress(st); },
  backdrop() {
    const st = G.mst, S = GBHset, v = st.v, t = G.clock, was = G.camX, rows = G.level.rows; v.dt = clamp(t - v.t, 0, 0.1); v.t = t; let want = S.place(st); const L = G.level.def.scenes, from = L.indexOf(v.now);
    if (v.fresh === undefined) v.was = v.now = want; else if (want !== v.now && v.bk >= 1 && (L.indexOf(want) > from || S.place(st, 4) !== v.now)) { v.back = L.indexOf(want) < from; v.was = v.now; v.now = want; v.bk = 0; } // (going back: four columns later, so that it never flutters)
    v.fresh = false; v.bk = Math.min(1, v.bk + v.dt / 1.3);
    const V = Cam.view(), h = S.hall, q = [h[0], h[1], h[2], h[3]].map((n, i) => (i % 2 ? Cam.sy(n) : Cam.sx(n))), inside = q[0] < W && q[2] > 0 && q[1] < H, open = !inside || V.y < 28 * T || V.x + V.w > 253 * T || V.x < 206 * T, draw = n => { G.level.rows = S.rows[n]; Backdrop.draw(n); };
    G.camX = (was || 0) + st.scroll; if (open) S.openAir(st); if (inside) { ctx.save(); ctx.beginPath(); ctx.rect(q[0], q[1], q[2] - q[0], H + 10 - q[1]); ctx.clip(); draw('gbcrypt'); ctx.restore(); }
    G.level.rows = rows; G.camX = was; const deep = Math.max(...G.players.map(p => (p.x > 205 * T && p.x < 262 * T ? (p.y / T - 26) / 5 : 0))); v.deep = approach(v.deep || 0, clamp(deep, 0, 1), v.dt * 1.6); Lumen.look(GBHlight.mix(GBHlight.mix(GBHlight[v.was], GBHlight[v.now], v.bk), GBHlight.gbcrypt, v.deep)); return true;
  },
  back() { Props.draw('back'); const st = G.mst, t = G.clock; for (const [x, y, k] of st.straws) if (Cam.see(x, y - 60, 90)) SPOOK.patch.straw(x, y, { seed: k, s: 1.06 }); for (const [x, y, s] of st.flames) if (Cam.see(x, y, 20)) SPOOK.flame(ctx, x, y, s, t + x); },
  pictures() { // for the background painters (js/painters.js): everything that comes up later in the level, once
    const st = G.mst, S = GBHset, was = ctx.globalAlpha; ctx.globalAlpha = 0; if (Painters.on) for (const n of G.level.def.scenes) Backdrop.get(n); GBHart.reels(); for (const k of ['sarco', 'lid', 'plank', 'lid2', 'hole', 'mound', 'spark', 'lift', 'rune', 'slab', 'tuba', 'roll', 'chasm', 'mist', 'hump', 'bough', 'tower', 'floor', 'clock', 'wheel', 'bell', 'pipe', 'cofl', 'engine', 'rail', 'riser', 'sea']) S.pic(k);
    for (const [k, l] of [['bars', [90, 120]], ['tomb', st.stones.map(m => m.i)], ['mark', [0, 1]], ['drum', [0, 1]], ['key', [0, 1]], ['ropes', GBH.bars.map(b => Math.round(b.y - S.hall[1] - 2))], ['note', [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14]], ['marsh', [2, 3]], ['paper', [0, 1, 2]], ['hand', [20, 32, 28, 44]], ['grip', [0, 1]], ['car', GBH.car.map((q, i) => i)], ['whl', [17, 29]], ['bulb', [0, 1, 2, 3]], ['spade', [0, 1]], ['beater', [0, 1]], ['silence', [0, 1]]]) for (const n of l) S.pic(k, n);
    for (let t = 0; t < 1; t += 0.05) SPOOK.patch.bat(0, 0, 16, t); ctx.globalAlpha = was;
  },
  draw() {
    const st = G.mst, S = GBHset, V = Cam.view(); // (the pen line along the world's upper edge: sky over it, down to a whole pixel or a hairline shows)
    if (V.y < 4 && V.x > 300 * T) { const was = G.camX, px = canvas.height / H; ctx.save(); ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0); ctx.beginPath(); ctx.rect(0, 0, W, Math.ceil(Cam.sy(5) * px) / px); ctx.clip(); G.camX = (was || 0) + st.scroll; S.openAir(st); G.camX = was; ctx.restore(); }
    S.mute(st); for (const [x, y, r, col, k] of st.lamps) if (Cam.see(x, y, r + 40)) Lumen.lamp(x, y, r, col, k);
    S.train(st); S.concert(st); S.tower(st); S.way(st); S.giant(st); S.hush(st); S.fan(st); S.stones(st); S.lifts(st); S.gates(st); S.planks(st); S.bars(st); S.slab(st); Props.draw('mid'); S.horns(st); S.mounds(st); S.drums(st); S.band(st); S.dog(st); S.rolls(st); S.bats(st); Pickups.draw();
  },
  drawTop() {
    const st = G.mst, S = GBHset, v = st.v; S.deeps(st); S.below(st); S.silence(st); S.notes(st); S.tools(st); Props.draw('front');
    ctx.save(); ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0); const look = st.hush.on ? st.sh.look : 0; if (look > 0.3) { ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'rgba(128,128,128,' + (look - 0.3) * 1.1 + ')'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
    const near = v.bk < 0.5 ? v.was : v.now; if (!(v.deep > 0.3) && near !== 'gbsky') { const rows = G.level.rows, was = G.camX; G.level.rows = S.rows[near]; G.camX = (was || 0) + st.scroll; ctx.globalAlpha = Math.abs(v.bk - 0.5) * 2; for (const q of Backdrop.get(near).front) Backdrop.strip(q); G.level.rows = rows; G.camX = was; } ctx.restore();
  },
  hud() {
    const st = G.mst, D = GBH, ps = G.players, H = HUD; H.count(0, c => { c.save(); c.scale(0.86, 0.86); PICKUP_ART.gbbone(c, 0); c.restore(); }, Pickups.got, Pickups.total); if (G.mode !== 'play') return; const g = st.g, b = st.bell, sh = st.show;
    for (const p of ps) {
      if (!p.alive) continue; const s = st.s[p.id], x = GBHu.cx(p), y = GBHu.feet(p); if (s.m !== 'free') continue; const d = st.digs.find(d => !d.done && Math.abs(x - d.x) < 44 && Math.abs(y - d.y) < 8), f = st.s[1 - p.id].m === 'drum' ? GBHu.cx(ps[1 - p.id]) : -999, q = st.drums.find(q => Math.abs(x - q.x) < 34 && Math.abs(y - q.y) < 8 && Math.abs(f - q.x) > 44);   // (not where the friend is drumming: one is enough)
      const quiet = st.hush.on && st.hush.n < 3 && st.hush.ph !== 'away' && x > D.hush[0] && x < D.hush[1];
      if (quiet) H.prompt(p.id, [], 'Stand still!'); else if (q && !(d && Math.abs(x - d.x) < Math.abs(x - q.x))) H.prompt(p.id, 'act', 'Hold: drum'); else if (d) H.prompt(p.id, 'act', 'Hold: dig');
      if (st.ph === 'stride') { if (g.nap > 0 && g.head.on[p.id]) H.prompt(p.id, 'act', 'Wake him!'); else if ((st.swats || 0) < 6 && g.zs.some(z => Math.abs(z.x - x) < 120 && Math.abs(z.y - p.y - 13) < 44)) H.prompt(p.id, 'act', 'Swat!'); }
      if (st.ph === 'tower' && b.at && b.at[b.side] === p.id && !b.pulled && b.hits < 5) H.prompt(p.id, 'act', 'Pull!');
    }
    // (the arrow over the giant never covers the counters at the top right)
    if (st.ph === 'walk') { const nx = st.barsM.find(m => !m.played && m.i < st.bars); if (nx && nx.i < 4) H.point(nx.x + nx.w / 2, nx.y - 8, { id: nx.i % 2 }); if (st.lead > 262 * T && !ps.every(p => g.head.on[p.id])) { const V = Cam.view(), low = Cam.sy(g.y) > 240, px = low ? g.x : clamp(V.x + (W - 215) / W * V.w, g.x - 90, g.x); if (low || Cam.sx(px) < W - 200) H.point(px, g.y - 34, { text: 'Hop on' }); } if (st.dog.ph === 'yard') H.point(st.dog.x, st.dog.y - 62); }
    if (st.ph === 'tower' && b.at) b.at.forEach((i, k) => { if (i < 0) H.point(D.tower.rope[k] + st.floor.x - D.tower.x, D.tower.y - 70, { text: HUD.title ? '' : 'Rope' }); }); if (st.ph === 'board' && !ps.every(p => p.alive && st.cars[0].on[p.id])) H.point(D.car[0].x + 100, D.car[0].y - 10, { text: 'All aboard' });
    if (st.ph === 'show') { H.count(1, c => { c.save(); c.scale(0.7, 0.7); GBHset.note(0, 0, 1, 0, 0); c.restore(); }, sh.hits, D.notes); if (!sh.both) D.spot.forEach((x, k) => { if ((sh.at || [-1, -1])[k] < 0) H.point(x, D.stage.y - 34, { text: 'One each' }); }); else for (const q of sh.q) if (sh.hits < 4 && q.t < 0.3 && q.t > -0.2) H.prompt(sh.at[q.i], 'act', 'Play!'); }
  },
});
Object.assign(GBHset, {
  // the music holds its breath while he looks
  mute(st) { const v = st.v, on = st.hush.on && st.hush.ph !== 'away' && st.hush.ph !== 'warn', k = Music.trk; if (!k || !Music.ctx() || (v.muted === on && v.mt === k)) return; v.muted = on; v.mt = k; if (on || v.wasOn) k.out.gain.setTargetAtTime(k.vol * (on ? 0.02 : k.duck || 1), Music.ctx().currentTime, on ? 0.03 : 0.12); v.wasOn = on; },
  // what they hold: a spade, two drumsticks, a bone to swat with; a dream, a bubble
  tools(st) {
    const t = G.clock; for (const p of G.players) {
      if (!p.alive) continue; const s = st.s[p.id], x = p.x + p.w / 2, y = p.y + p.h, id = p.id, col = this.two[id];
      if (s.m === 'dig') { const f = -s.side, k = Math.sin(t * 24 + id * 2); ctx.save(); ctx.translate(x + f * 8, y - 13 + k * 3); ctx.scale(f, 1); this.put('spade', 0, 0, id, 0.62 + k * 0.42); ctx.restore(); }
      else if (s.m === 'drum') for (const e of [-1, 1]) this.put('beater', x + 10 + e * 5, y - 18, id, 1.15 - Math.max(0, Math.sin(t * 25.13 + (e > 0 ? 0 : 3.14))) * 0.9);
      else if (s.m === 'zzz') { this.glow(x, y - 13, 34, '#efe6c0', 0.4); for (let i = 0; i < 3; i++) { const u = (s.t * 0.9 + i / 3) % 1; ctx.globalAlpha = Math.sin(u * 3.14); this.text('z', x + 12 + u * 16, y - 34 - u * 28, 13 + u * 9, '#f4ecd4'); } ctx.globalAlpha = 1; }
      else if (s.m === 'hush') { const r = 27 + Math.sin(t * 7) * 1.4, g = ctx.createRadialGradient(x + 8, y - 23, 3, x, y - 13, r); g.addColorStop(0, 'rgba(255,255,246,0.4)'); g.addColorStop(0.6, 'rgba(200,212,206,0.14)'); g.addColorStop(1, 'rgba(226,232,222,0.55)'); ctx.fillStyle = g; circle(x, y - 13, r); ctx.fill(); ctx.strokeStyle = 'rgba(42,32,34,0.6)'; ctx.lineWidth = 2.4; ctx.stroke(); ctx.strokeStyle = '#eef0e4'; ctx.lineWidth = 1.2; ctx.stroke(); }
      const w = st.swing[id]; if (w > 0) { const f = p.face || 1, u = 1 - clamp(w / 0.2, 0, 1), a = -2.1 + u * 2.7; ctx.save(); ctx.translate(x + f * 5, y - 14); ctx.scale(f, 1); ctx.globalAlpha = 0.65 * (1 - u); ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 32, a - 1.1, a); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke(); ctx.globalAlpha = 1; ctx.rotate(a + 1.57); ctx.translate(0, -20); ctx.rotate(1.57); ctx.scale(1.35, 1.35); PICKUP_ART.gbbone(ctx, 0.36); ctx.restore(); }
    }
  },
});
GBHset.trainE = st => 1 - Math.pow(1 - clamp(st.tr.k, 0, 1), 3);
