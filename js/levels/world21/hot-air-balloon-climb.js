/* Pip & Bo - 21-1 Hot Air Balloon Climb (rebuilt Dec 2026; mode 'balloon'): one big balloon, one wide deck, two pairs of feet.
   Where you stand steers her: weight on the right drifts right, one on each side keeps her straight. Holding the action in the
   middle fires the burner (up); let go and she cools (down). Holding it at a sewing basket (left and right) patches a tear on
   that side: tears leak, and with three she sinks. No seats: anybody can do any job, and there are always more jobs than hands.
     The Fair          lift off from the meadow; a runaway kite makes the first tear
     The High Villages floating isles, a waterfall that cools you, geese that perch on the rail and peck (run at them)
     The Thunderhead   lightning marks its spot first: lean away. Then the big one hits: she falls until both sides are sewn
                       and the burner is lit again, and shoots out of the top of the storm
     Over the clouds   night, northern lights, comets
     Sunrise Harbour   both to an end of the deck, winch her in, walk off the pier
   Heights (alt) are px above the meadow. BL.lane is the good way up: stars lie on it and the brain follows it. */
'use strict';

const BL = {
  W: 1200, gy: 434 * T, half: 125, bagY: 190, bagR: 90, basket: 92, dock: 12300, rip: 7500, low: 6500, out: 7950,
  heatUp: 0.55, cool: 0.17, hover: 0.42, up: 300, down: 210, push: 330, vmax: 190,
  // where each part begins
  part: { village: 1250, storm: 4960, night: 8000, dawn: 10900 },
  // [height of its ground, x, w, look, depth, options]
  isles: [
    [1000, -80, 480, 'meadow', 190], [1040, 1060, 230, 'meadow', 130], [2015, 640, 650, 'meadow', 220, { crystal: '#ffd0f0' }],
    [2870, -80, 410, 'meadow', 180], [2900, 930, 360, 'meadow', 170], [3785, 460, 400, 'meadow', 190, { crystal: '#c9f4ff' }], [4760, -80, 520, 'meadow', 210],
    [5515, 470, 260, 'storm', 130, { crystal: '#b9c4ff' }], [6350, -80, 380, 'storm', 170], [6380, 800, 490, 'storm', 190, { crystal: '#b9c4ff' }],
    [8700, -80, 510, 'moon', 190], [8740, 900, 390, 'moon', 170, { crystal: '#a9e8ff' }], [9645, 560, 730, 'moon', 220], [10730, -80, 640, 'moon', 210, { crystal: '#d9c4ff' }],
    [11400, 430, 340, 'dawn', 170],
  ],
  // the rows of rock: [ground, depth, the middle of the way past it]
  rows: [[1000, 190, 760], [2015, 220, 300], [2870, 180, 630], [3785, 190, 240], [4760, 210, 660], [5515, 130, 900], [6380, 190, 550], [8740, 210, 665], [9645, 220, 290], [10730, 210, 870], [11400, 170, 985]],
};
BL.lane = [[0, 600], [380, 600], ...BL.rows.flatMap(([a, d, x], i) => [[a - d - 300, x], [a + 45, x], ...(i === 6 ? [[7000, 600], [8000, 600]] : [])]), [BL.dock - 420, 600], [BL.dock + 200, 600]];
const BL_LAND = Land.make(40, 438, m => {
  m.ground(0, 39, 434); m.clear(16, 434, 8, 2); m.put(4, 433, '1'); m.put(6, 433, '2');
  const r = 434 - BL.dock / T; m.fill(0, r, 16, 2, '%'); m.fill(24, r, 16, 2, '%'); m.put(33, r - 1, 'E');
});
(() => {
  const LV = LEVELS.find(l => l.name === 'Hot Air Balloon Climb');
  for (const k of ['map', 'rooms', 'jobs', 'jobOf', 'jobSwap', 'ownStep', 'ownHUD', 'noFalls', 'roomWord', 'signs', 'howTo', 'legend', 'noTime']) delete LV[k];
  Object.assign(LV, BL_LAND, {
    mode: 'balloon', drawn: true, big: true, respawn: 'safe', passPartners: true, noFalls: true, recordName: 'Hot Air Balloon Climb 2', theme: { terrain: 'meadow' },
    cam: { zoom: 1.12, min: 0.88, look: 0, pad: [120, 30], y: 0.5, leash: false },
    act: { label: 'burn' },
    legend: ['<b>Pip</b> <kbd>A</kbd><kbd>D</kbd> run (your weight steers) <kbd>W</kbd> jump <kbd>F</kbd> hold: burn, or sew a tear', '<b>Bo</b> <kbd>←</kbd><kbd>→</kbd> run (your weight steers) <kbd>↑</kbd> jump <kbd>/</kbd> hold: burn, or sew a tear'],
    howTo: ['Where you stand steers her. The burner is in the middle.', 'Hits tear the cloth: hold the action at a sewing basket to patch that side.'],
    tip: 'Lean left, lean right, burn, sew. More jobs than hands, so keep calling them out!',
    loadScene: 'w21morning',
    signs: [{ x: 28.4 * T, y: 434 * T, text: 'Your weight steers.\nHold the burner to rise.', post: true }],
  });
})();
Object.assign(Sfx.extra, {
  blFire() { this.noise(0.24, { f: 380, to: 160, vol: 0.075 }); this.noise(0.2, { f: 1300, to: 700, vol: 0.022 }); },
  blRip() { this.noise(0.34, { f: 2600, to: 420, vol: 0.13 }); this.tone(300, 0.2, 'sawtooth', 0.04, 90); },
  blSew() { this.noise(0.05, { f: 2400, to: 3200, vol: 0.03 }); this.tone(700, 0.05, 'triangle', 0.03, 900); },
  blPatch() { this.tone(520, 0.09, 'triangle', 0.07, 700); this.tone(780, 0.16, 'triangle', 0.07, 1040, 0.08); },
  blHonk() { this.tone(410, 0.1, 'sawtooth', 0.045, 320); this.tone(380, 0.13, 'sawtooth', 0.045, 290, 0.13); },
  blBolt() { this.noise(0.1, { f: 5000, to: 1800, vol: 0.16 }); this.noise(1.2, { f: 300, to: 60, vol: 0.18, at: 0.05 }); this.tone(48, 1, 'sawtooth', 0.05, 30, 0.05); },
  blWarn() { this.tone(1200, 0.07, 'square', 0.02); this.tone(1200, 0.07, 'square', 0.02, null, 0.16); },
  blBump() { this.tone(110, 0.16, 'triangle', 0.12, 60); this.noise(0.12, { f: 500, to: 200, vol: 0.09 }); },
  blComet() { this.noise(0.7, { f: 3000, to: 700, vol: 0.05 }); this.tone(1500, 0.6, 'sine', 0.02, 500); },
  blWinch() { this.noise(0.05, { f: 900, to: 500, vol: 0.05 }); this.tone(160, 0.05, 'square', 0.025, 130); },
  blHorn() { this.tone(98, 1.1, 'sawtooth', 0.05); this.tone(147, 1.1, 'sawtooth', 0.035); },
});

/* ---------- the skies ---------- */
// what one sees behind her on the way up. a..b: the heights over which it takes the place of the one before; q: land and light
// (js/levels/world21/sky-land.js); up: how far that land has sunk at a, and at the height `to`
const BL_SKY = [
  { a: 0, b: 1, q: ['valley', 'morning'], up: [0, 1800], to: 1800 },
  { a: 1540, b: 2050, q: ['seas', 'midday'], up: [-260, 420], to: 4900 },
  { a: 4400, b: 4960, q: ['tempest', 'storm'], up: [-60, 60], to: 5200 },
  { a: 4980, b: 5300, q: ['tempest', 'deep'], up: [6, 520], to: 7900 },
  { a: 7820, b: 8060, q: ['palace', 'moonlit'], up: [-190, 260], to: 11000 },
  { a: 10350, b: 11750, q: ['palace', 'firstlight'], up: [168, 420], to: 12600 },
];
// the layers of cloud she goes through
const BL_BANK = [[1690, 'day', 'midday'], [5010, 'storm', 'storm'], [7870, 'night', 'moonlit']];

MODES.balloon = {
  medals: { bronze: 'Land at Sunrise Harbour', goals: [{ key: 'time', gold: 220, silver: 350 }, { key: 'bumps', gold: 8, silver: 18, word: 'bump' }, { key: 'stars', gold: 0.6, more: true, pct: true, word: 'the stars' }] },
  medalValues: () => ({ bumps: G.mst.bumps, stars: Pickups.got / Math.max(1, Pickups.total) }),
  laneX(alt) { const L = BL.lane; for (let i = 1; i < L.length; i++) if (alt < L[i][0]) { const [a, x] = L[i - 1], [b, y] = L[i]; return x + (y - x) * clamp((alt - a) / (b - a), 0, 1); } return 600; },

  setup(st) {
    Object.assign(st, { x: 600, alt: 0, vx: 0, vy: 0, heat: 0, lean: 0, sway: 0, swv: 0, phase: 'ground', t: 0, burning: -1, fireT: 0, tears: [], patches: [], torn: [0, 0], sewn: 0, bumps: 0, inv: 0, zone: -1, geese: [], flock: 0, kite: null, bolt: null, boltT: 2.5, comet: null, cometT: 2, gust: 0, relit: 0, winch: 0, wet: 0, flames: 0, up: 0, hideMarks: true });
    st.deck = Movers.add({ x: 600 - BL.half, y: BL.gy, w: BL.half * 2, h: 14, kind: 'deck' }); st.deck.off = false;
    st.rocks = BL.isles.map(([a, x, w, , d]) => { const y = BL.gy - a; return [{ x, y: y - 2, w, h: 48 }, { x: x + w * 0.1, y: y + 46, w: w * 0.8, h: d * 0.45 }]; });
    // stars along the good way up, a few more where the risk is
    for (let a = 330; a < BL.dock - 300; a += 148) if (!(a > BL.low && a < BL.part.night) && Math.floor(a / 148) % 5 !== 4) Pickups.add('star', this.laneX(a), BL.gy - a - 130);
    for (let i = 0; i < 4; i++) { Pickups.add('star', 1015, BL.gy - 3590 - i * 75); Pickups.add('star', 270, BL.gy - 5420 - i * 60); Pickups.add('star', 215, BL.gy - 11300 - i * 70); }
    this.places(st); this.fair();
    HUD.chapter('The Fair', 'All aboard the big balloon');
  },

  // what stands on the isles, in the fair and at the harbour. a = a height above the meadow
  P: (l, x, a, box, key, f, o) => Props.add(l, x, BL.gy - a, box, key, f, o),
  tree(x, a, s, k, sd, leaf, trunk = '#6b523e') { this.P('back', x, a - 2, [-s * 0.66, -s * 1.14, s * 0.66, 10], 'blTr' + k + sd + s + leaf, c => SkyInk.qb(c, 'tree', 0, 0, s, { leaf, trunk }, sd, k), { sway: s > 90 ? 1 : 0.6 }); },
  house(x, a, s, k, roof, wall) { this.P('back', x, a, [-s * 0.72, -s * 1.2, s * 0.72, 8], 'blHo' + s + roof + k + (wall || ''), c => SkyInk.qb(c, 'house', 0, 0, s, { roof, wall }, k)); this.lit.push([x, a + s * 0.36, 1]); },
  spire(x, a, h, w, o) { this.P('back', x, a, [-w * 1.1, -h - w * 1.2, w * 1.1, 8], 'blSp' + h + w + (o.roof || '') + (o.lit || ''), c => { SkyInk.spire(Quill.raw(c), h, w, o); QB.stones(c, -w * 0.62, -8, w * 1.24, 10, '#a39a88', 3, { row: 5 }); }); if (o.lit) this.lit.push([x, a + h * 0.45, 1]); },
  folk(x, a, k, side = 0) { this.P('mid', x, a, [-26, -54, 26, 5], 'blFolk' + k, (c, t, q) => { const st = G.mst, d = st.x - q.x, near = Math.abs(st.deck.y - q.y) < 420; SkyFolk.folk(c, t, { k: q.k, look: side || (Math.abs(d) < 40 ? 0 : d > 0 ? 1 : -1), up: st.phase === 'moored' ? Math.abs(Math.sin(t * 5 + q.k)) : near && st.phase !== 'ground' ? undefined : 0.12 + 0.1 * Math.sin(t * 1.7 + q.x) }); }, { live: true, k }); },
  pole(x, a, h, flag) { this.P('back', x, a, [-12, -h - 12, 44, 4], 'blPole' + h + (flag || ''), c => BLart.pole(c, h, flag)); },
  bunting(x, a, w, sag, dy) { this.P('back', x, a, [-6, -24 + Math.min(0, dy), w + 6, sag + Math.max(0, dy) + 30], '', BLart.bunting, { live: true, w, sag, dy }); },
  wash(x, a, w, n) { this.pole(x, a, 58); this.pole(x + w, a, 58); this.P('back', x, a + 56, [-4, -6, w + 4, 50], '', BLart.washing, { live: true, w, n, sag: 7, dy: 0 }); },
  column(x, a, h, w, sd, broken) { this.P('back', x, a, [-w, -h - w, w, 6], 'blCo' + [h, w, sd, broken], c => SkyInk.column(Quill.raw(c), h, w, '#a7a49a', sd, broken)); },
  pond(x, a, s) { this.P('mid', x, a, [s > 0 ? -84 : -16, -18, s > 0 ? 16 : 84, 10], 'blPond' + s, c => BLart.pond(c, s)); },
  places(st) {
    const G1 = '#6f8a45', G2 = '#87994f', PI = '#55743f', S = '#5f6b52', N = '#5d7a68', D = '#a89a4c', B = '#c98f6a', R1 = '#a04c3a', R2 = '#8a6a44', R3 = '#4f6f7c', PAL = { meadow: 'meadow', storm: 'storm', moon: 'moon', dawn: 'dawn' }; this.lit = []; void st;
    BL.isles.forEach(([a, x, w, pal, d], i) => this.P('mid', x + w / 2, a, [-w / 2 - 14, -24, w / 2 + 14, d * 1.25 + 24], 'blIsle' + i, c => SkyInk.isle(Quill.raw(c), w, d, { P: PAL[pal], seed: i + 31, grass: 9, vines: Math.round(w / 90), flowers: pal === 'storm' ? null : pal === 'moon' ? ['#dfe2e8', '#b9b0c8'] : ['#e8dcae', '#c9785a', '#d8a850'] })));
    // the high villages
    this.house(50, 1000, 88, 3, R1); this.house(142, 1000, 66, 5, R2); this.wash(205, 1000, 86, 4); this.tree(338, 1000, 128, 'oak', 7, G2); this.folk(180, 1000, 2); this.folk(300, 1000, 5); this.pond(400, 1000, 1); this.tree(1150, 1040, 118, 'pine', 3, PI); this.folk(1100, 1040, 4); this.pole(1078, 1040, 84, '#b8604c');
    this.tree(676, 2015, 98, 'birch', 3, G1); this.house(764, 2015, 94, 6, R3); this.wash(826, 2015, 104, 5); this.P('back', 1020, 2015, [-46, -186, 46, 8], 'blMill', c => SkyInk.qb(c, 'windmill', 0, 0, 216, {}, null)); this.P('back', 1020, 2015, [-106, -240, 106, -28], 'blSails', (c, t) => { ctx.save(); ctx.translate(0, -134); ctx.rotate(reduceMotion ? 0.4 : t * 0.7); blitSprite(artSprite('blSail', 208, 208, 104, 104, k => SkyInk.qb(k, 'sails', 0, 0, 98, '#efe2c4', 0), 1.1), 0, 0); ctx.restore(); }, { live: true }); this.house(1150, 2015, 78, 2, R1); this.folk(876, 2015, 1); this.folk(966, 2015, 2); this.folk(1086, 2015, 4);
    this.spire(84, 2870, 214, 44, { roof: R1, col: '#d9caa8', seed: 4, flag: '#c99a3e' }); this.house(188, 2870, 74, 4, R3); this.tree(276, 2870, 92, 'oak', 4, G2); this.folk(136, 2870, 0); this.folk(238, 2870, 5); this.pond(930, 2900, -1); this.tree(1024, 2900, 108, 'oak', 9, G1); this.house(1118, 2900, 88, 7, R2); this.folk(1062, 2900, 2); this.folk(1174, 2900, 4);
    this.tree(516, 3785, 96, 'pine', 4, PI); this.tree(622, 3785, 150, 'oak', 6, D); this.house(728, 3785, 66, 8, R1); this.folk(566, 3785, 6); this.folk(676, 3785, 1); this.pond(860, 3785, 1);
    this.house(58, 4760, 94, 9, R3); this.tree(172, 4760, 156, 'oak', 5, G1); this.spire(290, 4760, 172, 38, { roof: R2, col: '#cfc2a6', seed: 6 }); this.tree(392, 4760, 98, 'pine', 6, PI); this.folk(236, 4760, 0); this.folk(346, 4760, 6);
    // in the thunderhead nobody lives any more
    this.column(520, 5515, 70, 15, 3, true); this.tree(604, 5515, 112, 'dead', 3, S, '#5a4d48'); this.column(684, 5515, 42, 15, 5, true); this.tree(150, 6350, 132, 'dead', 5, S, '#5a4d48'); this.column(226, 6350, 88, 16, 7, false); this.column(268, 6350, 56, 16, 8, true); this.column(880, 6380, 96, 17, 9, false); this.column(926, 6380, 60, 17, 10, true); this.tree(1010, 6380, 140, 'dead', 7, S, '#5a4d48'); this.P('back', 1110, 6380, [-54, -62, 54, 8], 'blRk', c => SkyInk.qb(c, 'rock', 0, 4, 48, { mid: '#77797c' }, 5));
    // over the clouds
    this.P('back', 176, 8700, [-74, -176, 74, 8], 'blObs', c => { c.scale(1.12, 1.12); BLart.observatory(c); }); this.lit.push([138, 8752, 1], [214, 8752, 1]); this.tree(52, 8700, 130, 'pine', 7, N); this.tree(300, 8700, 112, 'pine', 3, N); this.folk(262, 8700, 0); this.pond(430, 8700, 1); this.tree(962, 8740, 104, 'pine', 5, N); this.P('back', 1090, 8740, [-70, -128, 70, 8], 'blTem', c => SkyInk.temple(Quill.raw(c), 118, { col: '#c9c6bd', dome: '#5f7d84', lit: 1 })); this.lit.push([1090, 8768, 1.4]); this.folk(1022, 8740, 6);
    this.tree(642, 9645, 128, 'pine', 9, N); this.house(752, 9645, 82, 5, '#566a7c', '#c9c3b4'); this.house(850, 9645, 64, 3, '#7a5a52', '#c9c3b4'); this.wash(908, 9645, 88, 4); this.tree(1066, 9645, 148, 'pine', 4, N); this.folk(696, 9645, 2); this.folk(1140, 9645, 0); this.spire(104, 10730, 184, 42, { roof: '#566a7c', col: '#b9b6ae', lit: 1, seed: 8, flag: '#c9b06a' }); this.tree(222, 10730, 138, 'pine', 11, N); this.house(336, 10730, 78, 7, '#7a5a52', '#c9c3b4'); this.tree(434, 10730, 96, 'pine', 5, N); this.folk(280, 10730, 5); this.folk(394, 10730, 0); this.pond(560, 10730, 1);
    this.tree(500, 11400, 128, 'oak', 8, B); this.P('back', 612, 11400, [-66, -124, 66, 8], 'blTem2', c => SkyInk.temple(Quill.raw(c), 112, { col: '#e0cfae', dome: '#8a5f58' })); this.tree(714, 11400, 104, 'poplar', 5, D); this.folk(562, 11400, 6); this.folk(664, 11400, 4);
    // the harbour: two quays on rock, the light, the warehouse, a ship at its bollard
    const A = BL.dock; this.P('mid', -10, A, [-60, -8, 500, 250], 'blPierL', c => BLart.pier(c, 490, 'dawn')); this.P('mid', 1210, A, [-500, -8, 60, 250], 'blPierR', c => { c.scale(-1, 1); BLart.pier(c, 490, 'dawn'); }); this.P('back', 176, A, [-60, -350, 60, 8], 'blLight', c => BLart.lighthouse(c)); this.house(312, A, 88, 3, R3); this.P('back', 1092, A, [-88, -146, 88, 8], 'blHoR', c => SkyInk.qb(c, 'house', 0, 0, 122, { roof: R1, wall: '#e8d9b8' }, 6)); this.lit.push([1052, A + 44, 1], [1132, A + 44, 1]);
    for (const [x, s] of [[384, 30], [414, 25], [826, 31]]) this.P('back', x, A, [-24, -40, 24, 6], 'blCrate' + s, c => SkyInk.qb(c, 'crate', 0, 0, s)); this.P('back', 794, A, [-22, -40, 22, 6], 'blBar', c => SkyInk.qb(c, 'barrel', 0, 0, 33)); this.P('back', 856, A, [-14, -32, 14, 4], 'blBoll', c => BLart.bollard(c)); for (const x of [472, 728]) this.P('mid', x, A, [-20, -130, 20, 6], 'blMast', c => BLart.mast(c, 116)); [[252, 3], [352, 1], [440, 5], [762, 1], [892, 4], [958, 2], [1022, 0], [1172, 6], [92, 2]].forEach(([x, k]) => this.folk(x, A, k)); this.bunting(199, A + 238, 270, 44, 124); this.bunting(731, A + 116, 330, 40, 22);
    this.P('back', 902, A + 236, [-118, -100, 100, 24], 'blShip', (c, t) => { const y = Math.sin(t) * 5; ctx.save(); ctx.translate(0, y); blitSprite(artSprite('blShipA', 214, 122, 114, 96, k => BLart.airship(k, 1), 1.1), 0, 0); ctx.restore(); Quill.bare(() => BLart.rope(-50, 6 + y, -46, 200, 2, 0)); }, { live: true });
  },
  fair() {
    this.P('back', 100, 0, [-124, -196, 124, 12], 'blTent0', c => BLart.marquee(c, 0, 0.94)); this.P('back', 1112, 0, [-124, -196, 124, 12], 'blTent1', c => BLart.marquee(c, 1, 0.94)); for (const [x, k] of [[250, 0], [360, 1]]) this.P('back', x, 0, [-54, -100, 54, 6], 'blStall' + k, c => BLart.stall(c, k)); this.tree(1196, 0, 176, 'oak', 6, '#87994f');
    for (const [x, s] of [[980, 32], [1009, 25]]) this.P('back', x, 0, [-24, -40, 24, 6], 'blCrate' + s, c => SkyInk.qb(c, 'crate', 0, 0, s)); this.P('back', 956, 0, [-22, -40, 22, 6], 'blBar', c => SkyInk.qb(c, 'barrel', 0, 0, 33)); this.pole(188, 0, 172, '#3f6b7c'); this.pole(464, 0, 150, '#a8463a'); this.pole(736, 0, 150, '#c99a3e'); this.pole(1020, 0, 172, '#a8463a'); this.bunting(188, 170, 276, 30, 22); this.bunting(736, 148, 284, 30, -22); [[214, 2], [292, 4], [318, 1], [398, 0], [742, 5], [1046, 3], [930, 2], [768, 4], [1168, 6], [44, 5]].forEach(([x, k]) => this.folk(x, 0, k));
  },

  // where the cloth gives way: every time another place, and the patch goes on just there
  SPOTS: [[58, -30], [42, 8], [34, -66], [77, 0], [20, -30]],
  tear(st, side, big) { if (st.tears.length > 3) return; const n = st.torn[side > 0 ? 1 : 0]++, q = this.SPOTS[n % 5]; st.tears.push({ side, k: 0, x: side * (q[0] - (n > 4 ? 9 : 0)), y: q[1] + (n > 4 ? 13 : 0), big, t: 0 }); Sfx.play('blRip'); FX.shards(st.x + side * 70, st.deck.y - BL.bagY, 8, ['#b04a30', '#e8d9b6', '#3c6272'], 220); },
  bump(st, x, y, side, k = 1, soft) { if (st.inv > 0) return; st.inv = 1.7; st.bumps++; st.swv += side * 1.6; Sfx.play('blBump'); FX.hit(x, y, { k: 0.7 * k, col: '#ffffff' }); FX.word(['Bonk!', 'Oof!', 'Bump!'][st.bumps % 3], x, y - 24, '#ffffff', 22); if (!soft) this.tear(st, side); },

  pre(dt) {
    const st = G.mst, ps = G.players, d = st.deck; st.t += dt; st.inv = Math.max(0, st.inv - dt);
    const aboard = p => p.alive && p.x + p.w > d.x - 6 && p.x < d.x + d.w + 6 && p.y + p.h > d.y - 300 && p.y + p.h < d.y + 30, all = ps.every(aboard), free = st.phase === 'ground' || st.phase === 'moored';
    // who burns, who sews, where the weight is
    let burn = -1, w = 0; st.sew = [null, null]; if (st.phase === 'moored') { st.burning = -1; st.burnK = 0; }
    else for (const p of ps) {
      if (!p.alive || !aboard(p)) continue; const r = (p.x + p.w / 2 - st.x) / BL.half; w += clamp(r, -1, 1) * 0.5; if (!p.input.act || p.stun > 0 || p.y + p.h < d.y - 60) continue;
      if (Math.abs(r * BL.half) < 46) burn = p.id; else for (const s of [-1, 1]) if (Math.abs(r * BL.half - s * BL.basket) < 34) { const q = st.tears.find(t => t.side === s); if (q) { q.k += dt / (q.big ? 1 : 0.8); st.sew[p.id] = q; if (Math.random() < dt * 9) Sfx.play('blSew'); if (q.k >= 1) { st.tears.splice(st.tears.indexOf(q), 1); st.patches.push({ x: q.x, y: q.y, k: q.big ? 1.9 : 1.35, r: 1.57 + (st.sewn * 47 % 10 - 5) * 0.04, c: st.sewn % 5 }); st.sewn++; if (st.patches.length > 9) st.patches.shift(); st.heat = Math.min(1, st.heat + 0.1); Sfx.play('blPatch'); FX.glint(st.x + q.x, d.y - BL.bagY + q.y, '#ffffff', 14); FX.word('Sewn!', st.x + s * 60, d.y - BL.bagY + q.y, C.gold, 20); } } }
    }
    if (st.phase === 'rip' && burn >= 0) { if (st.tears.length) burn = -1; else { st.relit += dt / 0.7; if (Math.random() < dt * 20) FX.sparks(st.x, d.y - 74, 3, '#ffd76a', -1.57, 0.6, 160); if (st.relit >= 1) this.boost(st); else burn = -1; } }
    if (st.phase === 'ground' && !all) burn = -1; st.burning = burn; st.burnK = approach(st.burnK || 0, burn >= 0 || st.phase === 'boost' ? 1 : 0, dt * 7); st.lean += (w - st.lean) * Math.min(1, dt * 7);
    if (burn >= 0) { st.fireT -= dt; if (st.fireT < 0) { st.fireT = 0.2; Sfx.play('blFire'); } } else st.fireT = 0;
    st.heat = clamp(st.heat + (burn >= 0 ? BL.heatUp : -BL.cool * (st.wet > 0 ? 3 : 1)) * dt, 0, Math.max(0.12, 1 - st.tears.length * 0.2));
    if (st.phase === 'ground') { if (burn >= 0 && st.heat > 0.4) { st.phase = 'fly'; HUD.say('Up we go! Lean to steer.', 2.6); FX.word('Lift-off!', st.x, d.y - 60, C.gold, 34); confetti(st.x, d.y - 40, 50); Sfx.play('roundWin'); Cam.punch(0.05); } }
    if (!free) this.fly(st, dt);
    // heroes stay on the deck
    const v = -st.vy * dt; Movers.to(d, st.x - BL.half, BL.gy - st.alt); if (!free) for (const p of ps) if (p.alive) { p.x = clamp(p.x, d.x + 3, d.x + d.w - p.w - 3); if (p.y + p.h > d.y + 3) { p.y = d.y - p.h; p.vy = 0; } else if (st.phase === 'rip' && !p.onMover) p.y = Math.max(p.y, d.y - 130); }
    st.swv += (-st.sway * 9 - st.swv * 1.8 + (st.lean * 0.5 - st.vx * 0.0011) * 9) * dt; st.sway += st.swv * dt;
    // (torn, she drops faster than the camera follows: it looks down ahead of her)
    const drop = st.phase === 'rip' ? Math.max(0, -st.vy) * 0.4 : 0;
    Cam.lead = st.phase === 'moored' ? null : { x: st.x, y: d.y - (st.phase === 'ground' ? 330 : 360) + drop * 2 };
  },
  fly(st, dt) {
    const d = st.deck, dock = BL.dock, lim = BL.half + 14;
    if (st.phase === 'dock') { st.vx = 0; st.x += (600 - st.x) * Math.min(1, dt * 3); const goal = dock - 96 + 96 * st.winch; st.vy = (goal - st.alt) * 3; st.alt += st.vy * dt; this.moor(st, dt); return; }
    let vyT = st.heat > BL.hover ? (st.heat - BL.hover) * BL.up : (st.heat - BL.hover) * BL.down, ax = st.lean * BL.push;
    if (st.phase === 'rip') vyT = st.alt < BL.low + 90 ? -20 : -430 + (2 - Math.min(2, st.tears.length)) * 165; if (st.phase === 'boost') { vyT = 470; ax += (600 - st.x) * 1.5; if (st.alt > BL.out) this.reveal(st); }
    if (st.phase === 'fly' && st.alt > dock - 420) { ax += (600 - st.x) * 3 - st.vx * 2; vyT = Math.min(vyT, (dock - 90 - st.alt) * 0.9); vyT = Math.max(vyT, 34); if (st.alt > dock - 110) { st.phase = 'dock'; st.vx = 0; st.pull = [false, false]; HUD.chapter('Sunrise Harbour', 'One at each end: winch her in!'); Sfx.play('blHorn'); } }
    st.gust = 0; const A = st.alt; if (st.phase === 'fly') { if (A > 5200 && A < 7300) st.gust = Math.sin(st.t * 0.9) > 0.55 ? 1 : Math.sin(st.t * 0.9) < -0.55 ? -1 : 0; if (A > 10800 && A < 11700) st.gust = Math.sin(st.t * 0.7) > 0 ? 1 : -1; } ax += st.gust * 62;
    st.vy += (vyT - st.vy) * Math.min(1, dt * (st.phase === 'rip' || st.phase === 'boost' ? 3 : 1.5)); st.vx += ax * dt - st.vx * 0.95 * dt; st.vx = clamp(st.vx, -BL.vmax, BL.vmax); st.alt = Math.max(st.phase === 'fly' && st.alt < 60 ? 0 : 30, st.alt + st.vy * dt); st.x += st.vx * dt;
    if (st.x < lim || st.x > BL.W - lim) { st.x = clamp(st.x, lim, BL.W - lim); st.vx *= -0.3; }
    if (st.phase === 'fly') { this.hits(st); this.dangers(st, dt); if (st.alt > BL.rip && !st.ripped) { st.ripped = true; this.ripOpen(st); } }
  },
  // the balloon against the isles: the bag is a circle, the deck a box
  hits(st) {
    for (const rk of st.rocks) for (const r of rk) {
      const by = BL.gy - st.alt - BL.bagY, dy = BL.gy - st.alt; if (r.y > dy + 60 || r.y + r.h < by - 120) continue;
      const nx = clamp(st.x, r.x, r.x + r.w), ny = clamp(by, r.y, r.y + r.h), ex = st.x - nx, ey = by - ny, e = Math.hypot(ex, ey);
      if (e < BL.bagR) { const ux = e > 0.1 ? ex / e : 0, uy = e > 0.1 ? ey / e : 1, sp = -(st.vx * ux - st.vy * uy); st.x += ux * (BL.bagR - e); st.alt -= uy * (BL.bagR - e); if (uy > 0.5) st.vy = Math.min(st.vy, -46); if (Math.abs(ux) > 0.4) st.vx = ux * Math.max(70, Math.abs(st.vx) * 0.5); if (sp > 42) this.bump(st, nx, ny, nx < st.x ? -1 : 1, 1); }
      const l = st.x - BL.half - 4, q = st.x + BL.half + 4, top = dy - 6, bot = dy + 36; if (q > r.x && l < r.x + r.w && bot > r.y && top < r.y + r.h) {
        const up = bot - r.y, dn = r.y + r.h - top, lf = q - r.x, rt = r.x + r.w - l, m = Math.min(up, dn, lf, rt); if (m === up) { st.alt += up; st.vy = Math.max(st.vy, 0); } else if (m === dn) { st.alt -= dn; st.vy = Math.min(st.vy, -46); this.bump(st, st.x, r.y + r.h, 1, 0.8, true); } else { st.x += m === lf ? -lf : rt; if (Math.abs(st.vx) > 50) this.bump(st, m === lf ? r.x : r.x + r.w, dy, m === lf ? 1 : -1, 0.8, true); st.vx *= -0.4; }
      }
    }
    // the waterfall off the fourth isle
    const wy = BL.gy - 3785; if (Math.abs(st.x - 872) < 104 && BL.gy - st.alt - 280 < wy + 420 && BL.gy - st.alt > wy) { if (!st.wet) { Sfx.play('splash'); FX.word('Brrr! Burn!', st.x, BL.gy - st.alt - 60, '#dff6ff', 24); } st.wet = 0.7; if (Math.random() < 0.4) FX.splash(872 + (Math.random() - 0.5) * 60, BL.gy - st.alt - 270, 0.3); }
  },
  dangers(st, dt) {
    const A = st.alt, ps = G.players, d = st.deck; st.wet = Math.max(0, st.wet - dt);
    // a runaway kite: the first tear, on purpose
    if (!st.kite && A > 560) { st.kite = { x: Cam.view().x - 40, y: d.y - 330, t: 0 }; Sfx.play('blWarn'); } if (st.kite && !st.kite.done) { const k = st.kite, u = Math.min(1, (k.t += dt) / 1.5), tx = st.x - 74, ty = d.y - BL.bagY - 10; k.X = k.x + (tx - k.x) * u; k.Y = k.y + (ty - k.y) * u - Math.sin(u * 3.14) * 70; if (u >= 1) { k.done = true; this.tear(st, -1); st.swv += 1.4; FX.hit(tx, ty, { k: 0.5 }); HUD.say('A tear! Sew it at the basket under it.', 3.4); } }
    // geese
    const F = [2110, 4010, 8960, 11520]; if (F[st.flock] && A > F[st.flock]) { const n = st.flock++ ? 3 : 2; for (let i = 0; i < n; i++) st.geese.push({ s: i % 2 ? 1 : -1, r: i < 2 ? 1 : 0.56, X: Cam.view().x + (i % 2 ? Cam.view().w + 60 : -60) , Y: d.y - 380, t: -i * 0.5, peck: 0, st: 'in' }); Sfx.play('blHonk'); if (n === 2) HUD.say('Geese! Run at them.', 2.6); }
    for (const g of st.geese) {
      const tx = st.x + g.s * (g.r > 0.9 ? BL.half + 1 : 58), ty = d.y - (g.r > 0.9 ? 28 : 0); g.t += dt; if (g.st === 'in') { if (g.t < 0) continue; const u = Math.min(1, dt * 3); if (Math.hypot(tx - g.X, ty - g.Y) < 170) { g.X += st.vx * dt; g.Y -= st.vy * dt; } g.X += (tx - g.X) * u; g.Y += (ty - 6 - g.Y) * u; if (Math.hypot(tx - g.X, ty - g.Y) < 14) { g.st = 'sit'; g.peck = 0; Sfx.play('blHonk'); } }
      else if (g.st === 'sit') { g.X = tx; g.Y = ty; g.peck += dt; if (g.peck > 4) { g.peck = 0; this.tear(st, g.s); } for (const p of ps) if (p.alive && Math.abs(p.x + p.w / 2 - g.X) < 33 && p.y + p.h > d.y - 60) { g.st = 'off'; g.t = 0; Sfx.play('blHonk'); FX.leaves(g.X, g.Y - 14, 7, ['#e6dcc6', '#9a8f7e']); FX.word('Shoo!', g.X, g.Y - 40, C.gold, 22); } }
      else { g.X += g.s * 330 * dt; g.Y -= 210 * dt; }
    }
    st.geese = st.geese.filter(g => g.st !== 'off' || g.t < 2.4);
    // lightning: its place glows first
    if (A > 5650 && A < 7150) { st.boltT -= dt; if (!st.bolt && st.boltT < 0) { st.bolt = { x: clamp(st.x + st.vx * 0.5, 120, BL.W - 120), t: 0 }; Sfx.play('blWarn'); } }
    if (st.bolt) { const b = st.bolt; b.t += dt; if (b.t > 1.75 && !b.hit) { b.hit = true; Sfx.play('blBolt'); Lumen.flash('#dfe8ff', 0.6); fxShake(0.35); if (Math.abs(st.x - b.x) < 132) { st.zaps = (st.zaps || 0) + 1; /* (who is hit gets a longer rest) */ st.heat = Math.max(0, st.heat - 0.22); for (const p of ps) { p.stun = 0.45; FX.sparks(p.x + 11, p.y + 10, 8, '#ffe27a', null, 0, 240); } this.bump(st, st.x, d.y - 290, st.x < b.x ? 1 : -1, 1.3); } else if (Math.abs(st.x - b.x) < 215) FX.word('Phew!', st.x, d.y - 70, C.gold, 22); } if (b.t > 2.15) { st.bolt = null; st.boltT = 1.5 + Math.min(5, (st.zaps || 0) * 0.7); } }
    // comets
    if (A > 8250 && A < 10500) { st.cometT -= dt; if (!st.comet && st.cometT < 0) { const s = (st.nc = (st.nc || 0) + 1) % 2 ? 1 : -1, hit = 1.95, tx = st.x + st.vx * 0.9, ty = d.y - BL.bagY - Math.max(0, st.vy) * hit * 0.7, vx = s * 330, vy = 300; st.comet = { x: tx - vx * hit, y: ty - vy * hit, vx, vy, t: 0 }; Sfx.play('blComet'); } }
    if (st.comet) { const k = st.comet; k.t += dt; k.x += k.vx * dt; k.y += k.vy * dt; if (Math.random() < dt * 60) FX.sparks(k.x, k.y, 1, '#bfe6ff', null, 0, 60); if (!k.hit && Math.hypot(k.x - st.x, k.y - (d.y - BL.bagY)) < BL.bagR + 12) { k.hit = true; k.t = 9; FX.sparks(k.x, k.y, 22, '#d9f2ff', null, 0, 320); Lumen.flash('#bfe0ff', 0.3); this.bump(st, k.x, k.y, k.vx > 0 ? -1 : 1, 1.1); } if (k.t > 3.8) { st.comet = null; st.cometT = 1.5; } }
  },
  // the big one
  ripOpen(st) {
    st.phase = 'rip'; st.bolt = null; st.geese = []; st.tears = [{ side: -1, k: 0, x: -56, y: -34, big: true, t: 0 }, { side: 1, k: 0, x: 54, y: -4, big: true, t: 0 }]; st.relit = 0; st.heat = 0; st.vy = 60; const d = st.deck; st.big = { t: 0, x: st.x };
    Sfx.play('blBolt'); Sfx.play('blRip'); Lumen.flash('#ffffff', 0.85); FX.boom(st.x, d.y - 290, 0.8); FX.shards(st.x, d.y - 210, 26, ['#b04a30', '#e8d9b6', '#3c6272'], 420); fxShake(0.7); G.slow = 0.35; st.slowT = 0.55; for (const p of G.players) { p.vy = -420; p.onMover = null; p.offT = 0.1; p.stun = 0.35; } HUD.say('She is torn! Sew both sides, then light the burner!', 5);
  },
  boost(st) { const d = st.deck; st.phase = 'boost'; st.heat = 1; Sfx.play('blFire'); Sfx.play('roundWin'); FX.boom(st.x, d.y - 96, 0.7); FX.word('WHOOSH!', st.x, d.y - 110, '#ffd447', 42); Cam.punch(0.08); fxShake(0.4); Lumen.flash('#ffd98a', 0.4); },
  reveal(st) { st.phase = 'fly'; st.vy = 130; st.heat = 0.62; st.cometT = 3.2; HUD.chapter('Over the Clouds', 'Quiet. Then: comets!'); for (let i = 0; i < 22; i++) FX.smoke(st.x + _fxR(-300, 300), st.deck.y + _fxR(50, 150), 1, 'rgba(196,204,220,0.6)', _fxR(16, 44)); Sfx.play('star'); },
  moor(st, dt) {
    const ps = G.players, d = st.deck, at = s => ps.find(p => p.alive && p.input.act && Math.abs(p.x + p.w / 2 - (st.x + s * 100)) < 40), l = at(-1), r = at(1); st.pull = [!!l, !!r];
    if (l && r && l !== r) { st.winch = Math.min(1, st.winch + dt / 2.2); if (Math.random() < dt * 12) Sfx.play('blWinch'); } else st.winch = Math.max(0, st.winch - dt * 0.12);
    if (st.winch >= 1 && Math.abs(st.alt - BL.dock) < 3) { st.phase = 'moored'; st.alt = BL.dock; st.vy = 0; st.heat = 0.3; Movers.to(d, 600 - BL.half, BL.gy - BL.dock); Sfx.play('blHorn'); Sfx.play('roundWin'); confetti(480, d.y - 60, 40); confetti(720, d.y - 60, 40); FX.word('Moored!', 600, d.y - 80, C.gold, 34); Cam.show(120, d.y - 420, 960, 540, 2.6); G.spawnPts = [0, 1].map(k => ({ x: 740 + k * 40, y: d.y - PH })); }
  },
  step(dt) {
    const st = G.mst, d = st.deck, by = d.y - BL.bagY; if (st.slowT > 0) { st.slowT -= dt; if (st.slowT <= 0) G.slow = 1; }
    Pickups.step(); if (st.phase !== 'ground' && st.phase !== 'rip') for (const q of Pickups.list) if (!q.by && Math.abs(q.y - by) < 130 && (Math.hypot(q.x - st.x, q.y - by) < BL.bagR + 12 || (Math.abs(q.x - st.x) < BL.half && q.y > by && q.y < d.y))) { q.by = G.players[0]; Pickups.got++; FX.glint(q.x, q.y); FX.sparks(q.x, q.y, 6, '#ffe08a', null, 0, 190); Sfx.play('coin'); }
    for (const p of G.players) { p.pendingAct = false; p.hands = null; if (!p.alive) continue; const bu = st.burning === p.id, sw = st.sew && st.sew[p.id]; p.pose = null; if (bu || sw || (st.phase === 'dock' && p.input.act)) p.pose = 'hang'; p.mood = st.phase === 'rip' ? 'scared' : st.phase === 'boost' ? 'joy' : st.bolt && !st.bolt.hit && Math.abs(st.x - st.bolt.x) < 132 ? 'scared' : null; }
    for (const q of st.tears) { q.t += dt; if (Math.random() < dt * 14 && Cam.see(st.x, by, 100)) FX.smoke(st.x + q.x * 1.3, by + q.y, 1, 'rgba(255,255,255,0.5)', 7); }
    if (st.phase === 'rip' && Math.random() < dt * 30) FX.leaves(st.x + (Math.random() - 0.5) * 160, by, 1, ['#b04a30', '#e8d9b6', '#3c6272']); if (st.big) st.big.t += dt;
    const Z = [[BL.part.village, 'The High Villages', 'Mind the isles'], [BL.part.storm, 'The Thunderhead', 'Lightning shows its place first: lean away'], [BL.part.dawn, 'First Light', null]]; const z = Z[st.zn || 0]; if (z && st.alt > z[0]) { st.zn = (st.zn || 0) + 1; HUD.chapter(z[1], z[2] || ''); }
  },

  // ---------- drawing
  skyAt(alt) { let i = BL_SKY.length - 1; while (i > 0 && alt < BL_SKY[i].a) i--; const S = BL_SKY[i], up = q => q.up[0] + (q.up[1] - q.up[0]) * clamp((alt - q.a) / (q.to - q.a), 0, 1.2); return { S, up: up(S), P: BL_SKY[i - 1], upP: i ? up(BL_SKY[i - 1]) : 0, e: i ? clamp((alt - S.a) / (S.b - S.a), 0, 1) : 1 }; },
  backdrop() {
    const st = G.mst, V = Cam.view(), alt = Math.max(0, BL.gy - (V.y + V.h * 0.8)), q = this.skyAt(alt), cx = V.x + V.w / 2 - W / 2, t = reduceMotion ? 0 : G.clock, key = q.S.q[1] + Math.round(q.e * 30), L = n => SkyLand.LOOK[n].cloud, H0 = n => SkyLand.LOOK[n].high || L(n);
    if (st.lk !== key) { st.lk = key; Lumen.look(q.e < 1 && q.P ? SkyLand.mixLight(q.P.q[1], q.S.q[1], q.e) : SkyLand.light[q.S.q[1]]); }
    if (q.e < 1 && q.P) SkyLand.climb(q.P.q, q.upP, q.S.q, q.up, q.e, cx); else SkyLand.climb(q.S.q, q.up, null, 0, 0, cx);
    const inS = clamp((alt - 4860) / 340, 0, 1) * (1 - clamp((alt - 7780) / 200, 0, 1)), dark = clamp((alt - 7850) / 250, 0, 1);
    if (dark) SkyLand.aurora(t, 176, 0.85 * dark * (1 - clamp((alt - 10400) / 900, 0, 1)), cx);
    // other balloons far off, gulls below them
    if (inS < 0.4 && alt < 11700) for (let k = 0; k < 5; k++) { const h = hash(k, 77), x = ((h % 1180) + t * (6 + k) - cx * 0.14 + 1180) % 1180 - 100, y = ((h >>> 9) % 700 + alt * 0.2 + k * 190) % 900 - 170, n = dark > 0.5; if (y < -10 || y > H + 90) continue; ctx.save(); ctx.globalAlpha = 0.9 * (1 - inS * 2.4); blitSprite(artSprite('blFar' + k % 3 + n, 64, 92, 32, 86, c => { BLart.tiny(c, k); c = Quill.raw(c); c.globalCompositeOperation = 'source-atop'; c.fillStyle = n ? 'rgba(40,54,92,0.55)' : 'rgba(206,218,206,0.24)'; c.fillRect(-40, -100, 80, 120); }, 1.2), x, y + Math.sin(t * 0.6 + k) * 4); ctx.restore(); }
    if (alt < 4600) Quill.bare(() => { for (let i = 0; i < 7; i++) { const h = hash(i, 11), x = ((h % 1100) + t * (15 + i * 2)) % 1100 - 60, y = 90 + (h >>> 8) % 210 + (alt * 0.16 + i * 60) % 300; ctx.save(); ctx.translate(x, y); SkyFolk.gull(ctx, Math.sin(t * 5 + i * 2), 0.6 + (i % 3) * 0.15, 'rgba(58,66,76,0.75)'); ctx.restore(); } });
    // clouds going by
    const go = (n, pal, a) => { if (a > 0.01) { SkyLand.puffs(n, pal, cx, V.y, 0.24, 3, 0.8 * a, { size: 200, seed: 4, cell: [330, 230], drift: 3 }); SkyLand.puffs(n, pal, cx, V.y, 0.46, 3, 0.96 * a, { size: 320, seed: 9, cell: [520, 330], drift: 6 }); } };
    go('day', L('midday'), clamp((alt - 260) / 400, 0, 1) * (1 - clamp((alt - 4200) / 500, 0, 1))); go('night', L('moonlit'), 0.85 * dark * (1 - clamp((alt - 10700) / 700, 0, 1))); go('dawn', L('firstlight'), clamp((alt - 10700) / 700, 0, 1));
    // inside the storm: its walls, some of the heads lit from within
    if (inS > 0) this.storm(cx, V, t, inS);
    return true;
  },
  storm(cx, V, t, a) {
    const D = SkyLand.LOOK.deep.high, M = SkyLand.LOOK.deep.cloud, K = { lite: '#f3ead0', mid: '#aeb3b4', dark: '#4d5a68' }, lit = (i, j, h) => { const u = (t * 0.23 + (h % 97) / 97) % 1; return u > 0.13 ? 0 : 0.9 * (1 - u / 0.13) * (hash(Math.floor(t * 17), h % 50) % 3 ? 1 : 0.25); };
    SkyLand.puffs('stA', D, cx, V.y, 0.2, 10, a, { size: 460, seed: 5, cell: [330, 190], tall: 1.5, lit: reduceMotion ? null : lit, litPal: K, foot: false }); SkyLand.puffs('stB', M, cx, V.y, 0.38, 6, 0.9 * a, { size: 330, seed: 12, cell: [420, 260], tall: 1.3, lit: reduceMotion ? null : lit, litPal: K, drift: 10 }); SkyLand.puffs('stC', M, cx, V.y, 0.62, 3, 0.8 * a, { size: 240, seed: 21, cell: [460, 300], drift: 26 });
  },
  banks: (V, t, al) => SkyLand.banks(BL_BANK.map(([a, n, l]) => [BL.gy - a, n, SkyLand.LOOK[l].cloud]), V, t, al),
  // for the painters in the background: what comes later on the way (js/painters.js)
  pictures() {
    if (!SkyLand.listing()) return; SkyLand.soon(BL_SKY.map(q => q.q)); SkyLand.banks([[0, 'day'], [0, 'storm'], [0, 'night']].map(([y, n], i) => [y, n, SkyLand.LOOK[BL_BANK[i][2]].cloud]), { x: 0, y: 1e5, w: W, h: H }, 0, () => 1);
    const at = (a, set, c) => [600, BL.gy - a - 200, 1.05, st => { st.alt = a; st.x = 600; st.phase = 'fly'; st.deck.y = BL.gy - a; st.burnK = 1; if (set) set(st); }, c];
    SkyLand.later(this, [at(600, st => { st.kite = { X: 500, Y: st.deck.y - 200, t: 0.5 }; st.tears = [{ side: -1, k: 0.5, x: -58, y: 0 }, { side: 1, k: 0, x: 58, y: 0 }]; st.patches = [0, 1, 2, 3, 4].map(c => ({ x: c * 20 - 40, y: 0, r: 0, k: 1, c })); }), at(3000, st => { st.geese = [{ s: 1, r: 1, X: 700, Y: st.deck.y - 28, t: 1, peck: 0, st: 'sit' }, { s: -1, r: 1, X: 400, Y: st.deck.y - 200, t: 1, st: 'in' }]; }), at(6200, st => { st.bolt = { x: 600, t: 1 }; }, [0.3, 1.1]), at(8600, st => { st.comet = { x: 500, y: st.deck.y - 300, vx: 300, vy: 300, t: 0.5 }; }), at(11300), at(BL.dock, st => { st.phase = 'moored'; })]); this.gauge(G.mst);
  },
  back() {
    const t = G.clock; Props.draw('back'); this.banks(Cam.view(), t, () => 1); const y = BL.gy - BL.dock; if (!Cam.see(176, y - 200, 700)) return;
    // the harbour light goes round
    const X = 176, Y = y - 271; Quill.bare(() => { for (const s of [0, 3.14]) { const a = (reduceMotion ? 0.6 : t * 0.6) + s, w = Math.cos(a); if (Math.sin(a) < -0.2) continue; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(X, 0, X + w * 620, 0); g.addColorStop(0, 'rgba(255,232,170,0.2)'); g.addColorStop(1, 'rgba(255,232,170,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X, Y - 6); ctx.lineTo(X + w * 620, Y - 90); ctx.lineTo(X + w * 620, Y + 70); ctx.lineTo(X, Y + 6); ctx.closePath(); ctx.fill(); ctx.restore(); } }); Lumen.lamp(X, Y, 150, '#ffe08a', 0.6);
  },
  FALLS: [[872, 3785, 36, 430], [408, 1000, 13, 210], [922, 2900, 13, 200], [438, 8700, 13, 210], [568, 10730, 14, 230]],
  draw() {
    const st = G.mst, t = G.clock, z = reduceMotion ? 0 : 1; Props.draw('mid');
    // the falls: off the edge, thinner and thinner, and gone in mist
    for (const [x, a, w, h] of this.FALLS) { const y = BL.gy - a + 2; if (!Cam.see(x, y + h / 2, h)) continue; SkyLand.fall(x, y, w, h, t * z); Quill.bare(() => { const m = artSprite('blMist' + w + '_' + h, w * 9, h * 0.8, w * 4.5, h * 0.3, c => { c = Quill.raw(c); const R = Brush.rng(w); for (let i = 0; i < 60; i++) { const u = R(0, 1), l = w * R(1.6, 4), X = R(-1, 1) * w * (0.8 + u * 1.6), Y = (u - 0.3) * h * 0.6; c.save(); c.globalAlpha = R(0.14, 0.4) * (1 - u * 0.8) * Math.min(1, u * 4 + 0.2); c.translate(X, Y); c.rotate(R(-0.4, 0.4) + 1.2 * (1 - u)); c.drawImage(Quill.stamp(i % 3 ? '#f2f1e6' : '#cfdad8', 1 + i % 4), -l / 2, -l * 0.16, l, l * 0.32); c.restore(); } }, 1); for (const s of [0, 1]) { ctx.save(); ctx.globalAlpha = 0.55 + 0.2 * Math.sin(t * 1.3 * z + s * 3); ctx.translate(x + Math.sin(t * 0.7 * z + s * 2) * w * 0.3, y + h * 0.7 + s * 14); blitSprite(m, 0, 0); ctx.restore(); } }); }
    const night = st.alt > 4900 && st.alt < 11600; for (const [x, a, k] of this.lit) if (Cam.see(x, BL.gy - a, 90)) Lumen.lamp(x, BL.gy - a, (night ? 86 : 40) * k, '#ffc46a', night ? 0.5 : 0.2);
    if (Cam.see(BL.W / 2, BL.gy, 200)) blitSprite(artSprite('blBed', 264, 92, 132, 14, c => BLart.bed(c), 1.2), BL.W / 2, BL.gy);
    Pickups.draw(); if (st.bolt && !st.bolt.hit) this.warn(st.bolt, t);
    if (st.comet) { const k = st.comet, a = Math.atan2(k.vy, k.vx); if (k.t < 1.95) Quill.bare(() => { const u = Math.min(1, k.t * 2), x1 = k.x + k.vx * 2.6, y1 = k.y + k.vy * 2.6, nx = -Math.sin(a), ny = Math.cos(a), g = ctx.createLinearGradient(k.x, k.y, x1, y1); g.addColorStop(0, `rgba(226,236,232,${0.42 * u})`); g.addColorStop(1, 'rgba(226,236,232,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(k.x + nx * 7, k.y + ny * 7); ctx.quadraticCurveTo((k.x + x1) / 2 + nx * 2, (k.y + y1) / 2 + ny * 2, x1, y1); ctx.quadraticCurveTo((k.x + x1) / 2 - nx * 2, (k.y + y1) / 2 - ny * 2, k.x - nx * 7, k.y - ny * 7); ctx.fill(); ctx.fillStyle = `rgba(244,240,216,${0.8 * u})`; for (let i = 1; i < 9; i++) { const v = (i / 9 + t * 0.35) % 1, r = 2.6 * (1 - v); ctx.beginPath(); const X = k.x + (x1 - k.x) * v, Y = k.y + (y1 - k.y) * v; ctx.moveTo(X, Y - r * 2); ctx.lineTo(X + r * 0.5, Y); ctx.lineTo(X, Y + r * 2); ctx.lineTo(X - r * 0.5, Y); ctx.fill(); } }); if (!k.hit) { ctx.save(); ctx.translate(k.x, k.y); ctx.rotate(a); blitSprite(artSprite('blComet', 262, 66, 240, 33, c => BLart.comet(c), 1.4), 0, 0); ctx.restore(); Lumen.lamp(k.x, k.y, 130, '#dfeae6', 0.6); } }
    if (st.kite && !st.kite.done && st.kite.X) { ctx.save(); ctx.translate(st.kite.X, st.kite.Y); BLart.kite(t); ctx.restore(); }
    this.drawBalloon(st, t, z);
    for (const g of st.geese) if (g.st !== 'sit' && g.t > 0) { ctx.save(); ctx.translate(g.X, g.Y); ctx.scale((g.st === 'in' ? -g.s : g.s), 1); SkyFolk.goose(ctx, Math.sin(t * 11 + g.r * 5)); ctx.restore(); }
  },
  // where the lightning is going to strike: the air there glows, and sparks run up and down its edges
  warn(b, t) {
    const u = b.t / 1.75, V = Cam.view(), w = 100 - u * 14, k = 0.2 + u * 0.3 + (u > 0.6 && !reduceMotion ? 0.1 * Math.sin(t * 50) : 0), y0 = V.y - 10, y1 = V.y + V.h + 10; Quill.bare(() => { const g = ctx.createLinearGradient(b.x - w, 0, b.x + w, 0); g.addColorStop(0, `rgba(248,226,150,${k * 0.5})`); g.addColorStop(0.5, `rgba(252,238,186,${k})`); g.addColorStop(1, `rgba(248,226,150,${k * 0.5})`); ctx.fillStyle = g; ctx.fillRect(b.x - w, y0, w * 2, y1 - y0);
      const f = reduceMotion ? 1 : Math.floor(t * 11); ctx.lineJoin = 'miter'; for (const s of [-1, 1]) for (const [lw, col] of [[4.4, `rgba(44,38,48,${0.35 + u * 0.3})`], [1.9, `rgba(255,240,186,${0.6 + u * 0.4})`]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); for (let i = Math.floor(y0 / 24); i <= y1 / 24; i++) { if (hash(i >> 2, f + s) % 5 === 0) { ctx.moveTo(b.x + s * w, (i + 1) * 24); continue; } ctx.lineTo(b.x + s * w + (hash(i, f * 3 + s) % 15) - 7, i * 24); } ctx.stroke(); } });
    Lumen.lamp(b.x, V.y + 40, 240, '#ffeeb4', 0.3 + u * 0.4);
  },
  drawBalloon(st, t, z) {
    const d = st.deck, x = st.x, y = d.y, rip = st.phase === 'rip', air = 1 - st.tears.length * 0.035 - (rip ? 0.12 : 0), fl = rip ? Math.sin(t * 26) * 0.03 : st.tears.length * Math.sin(t * 15) * 0.006, sx = 1 + (1 - air) * 0.35 + fl, sy = air - fl, k = st.burnK || 0, dY = (1 - sy) * 40, R = (...q) => BLart.rope(...q), at = (X, Y) => [X * sx, -BL.bagY + dY + Y * sy];
    // everything above the deck swings round it. First the ropes at the back, then the bag
    ctx.save(); ctx.translate(x, y); ctx.rotate(st.sway * 0.16);
    ctx.save(); ctx.translate(0, -BL.bagY + dY); ctx.scale(sx, sy); blitSprite(artSprite('blBag', 206, 260, 103, 120, c => BLart.bag(c), 1.3), 0, 0);
    if (k > 0.02) Quill.bare(() => { ctx.save(); BLart.bagPath(ctx, 0.98); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, 96, 8, 0, 40, 150); g.addColorStop(0, `rgba(255,170,80,${0.42 * k})`); g.addColorStop(1, 'rgba(255,120,50,0)'); ctx.fillStyle = g; ctx.fillRect(-100, -110, 200, 230); ctx.restore(); });
    for (const q of st.patches) { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r); ctx.scale(q.k, q.k); blitSprite(artSprite('blPatch' + q.c, 34, 30, 17, 15, c => BLart.patch(c, q.c), 1.6), 0, 0); ctx.restore(); }
    for (const q of st.tears) { const s = q.big ? 1.7 : 1; ctx.save(); ctx.translate(q.x, q.y); ctx.scale(s * (1 - q.k * 0.3), s * (1 - q.k * 0.4)); blitSprite(artSprite('blTear', 32, 50, 16, 25, c => BLart.tear(c), 2.2), 0, 0); const f = Math.sin(t * 22 * z + q.y) * 7; Quill.bare(() => { ctx.beginPath(); ctx.moveTo(4, -12); ctx.quadraticCurveTo(14 * q.side + 4, -20 + f * 0.6, 24 * q.side + f * 0.5, -14 + f); ctx.quadraticCurveTo(14 * q.side + 6, -4 + f * 0.4, 10, 4); ctx.closePath(); ctx.fillStyle = '#e8d9b6'; ctx.fill(); ctx.strokeStyle = '#2a1c18'; ctx.lineWidth = 1.2; ctx.stroke(); }); ctx.restore(); }
    // the flame stands in the open skirt
    if (!rip || k > 0) { ctx.save(); Quill.bare(() => { BLart.mouth(ctx, -0.6); ctx.clip(); }); ctx.translate(0, 129); BLart.flame(t * z, k); ctx.restore(); } ctx.restore();
    // ropes from the net and the ring to the deck; over each basket a line for hoisting patches
    Quill.bare(() => {
      for (const s of [-1, 1]) { R(...at(s * 18, 126), s * 54, -2, 2); R(...at(s * 84, 30), s * (BL.half - 3), -2, 2.8, 4); const [px, py] = at(s * 80, 40), bx = s * BL.basket; R(bx - 5, -24, px - 4, py + 6, 1.2, 0, '#cbb488'); R(bx + 5, -24, px + 4, py + 6, 1.2, 0, '#cbb488'); ctx.fillStyle = '#8a5f3c'; ctx.strokeStyle = '#2a1c18'; ctx.lineWidth = 1.2; circle(px, py + 2, 5); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d9b870'; circle(px, py + 2, 1.7); ctx.fill(); }
    });
    for (const q of st.tears) if (q.k > 0.02) { const s = q.side, [px, py] = at(s * 80, 40), [ex, ey] = at(q.x, q.y), u = q.k, bx = s * BL.basket, v = Math.min(1, u / 0.6), w = clamp((u - 0.6) / 0.4, 0, 1), X = w > 0 ? px + (ex - px) * w : bx + (px - bx) * v, Y = w > 0 ? py + (ey - py) * w : -30 + (py + 30) * v; ctx.save(); ctx.translate(X, Y); ctx.rotate(1.57 * w + Math.sin(t * 9 * z) * 0.12); const e = st.sewn % 5, h = 0.8 + (q.big ? 1.1 : 0.55) * w; ctx.scale(h, h); blitSprite(artSprite('blPatch' + e, 34, 30, 17, 15, c => BLart.patch(c, e), 1.6), 0, 0); ctx.restore(); }
    ctx.restore(); Lumen.lamp(x, y - 84, 110 + k * 170, '#ffb04a', 0.28 + k * 0.4); for (const s of [-1, 1]) Lumen.lamp(x + s * (BL.half + 13), y - 42, 80, '#ffd08a', 0.45); if (st.alt > 4900) for (const p of G.players) Lumen.lamp(p.x + 11, p.y + 8, 66, '#fff0d8', st.alt > 11500 ? 0.3 : 0.6);
    blitSprite(artSprite('blDeck', 284, 152, 142, 78, c => BLart.deck(c), 1.3), x, y);
    for (const s of [-1, 1]) { ctx.save(); ctx.translate(x + s * (BL.half + 1), y); ctx.scale(s, 1); blitSprite(artSprite('blLant', 26, 74, 5, 66, c => BLart.lantern(c), 1.5), 0, 0); ctx.restore(); }
    // tied up at the harbour: two ropes from the masts, pulled tight at the winch
    if (st.phase === 'dock' || st.phase === 'moored') Quill.bare(() => { for (const [j, s] of [[0, -1], [1, 1]]) R(x + s * BL.half, y - 6, 600 + s * 128, BL.gy - BL.dock - 76, 3.4, st.phase === 'moored' || st.pull && st.pull[j] ? 4 : 26, '#cdb07c'); });
  },
  drawTop() {
    const st = G.mst, d = st.deck, t = G.clock, V = Cam.view(), alt = BL.gy - (V.y + V.h * 0.8), z = reduceMotion ? 0 : 1; blitSprite(artSprite('blRail', 270, 50, 135, 36, c => BLart.rail(c), 1.3), st.x, d.y);
    for (const g of st.geese) if (g.st === 'sit') { ctx.save(); ctx.translate(g.X, g.Y); ctx.scale(-g.s, 1); BLart.sitting(t * z + g.r * 3); ctx.restore(); }
    for (const p of G.players) if (p.alive && st.sew && st.sew[p.id]) HUD.meter(p.x + p.w / 2, p.y - 18, 34, st.sew[p.id].k, '#e9b84a'); if (st.phase === 'rip' && st.relit > 0) HUD.meter(st.x, d.y - 80, 40, st.relit, '#e8843a'); if (st.phase === 'dock') HUD.meter(st.x, d.y - 60, 60, st.winch, '#e9b84a');
    Props.draw('front');
    // she goes through thick cloud
    // (near the deck it thins out to wisps, so Pip and Bo always show; the thick bank is behind the balloon, see back())
    this.banks(V, t, y => 0.16 + 0.84 * clamp((Math.abs(d.y - 40 - y) - 150) / 220, 0, 1));
    const big = st.big && st.big.t < 0.35; if (st.bolt && st.bolt.hit || big) { const b = big ? st.big : st.bolt, u = big ? st.big.t / 0.35 : clamp((b.t - 1.75) / 0.4, 0, 1), f = reduceMotion ? 1 : Math.floor(t * 14); BLart.bolt(b.x, V.y - 20, big ? d.y - 284 : V.y + V.h + 20, f + 5, 1 - u * u * 0.8, big ? 1.5 : 1.15); Lumen.lamp(b.x, V.y + V.h / 2, 420, '#e6ecec', 0.9 * (1 - u)); }
    Quill.bare(() => {
      if (alt > 4800 && alt < 7850) { const a = clamp((alt - 4800) / 200, 0, 1) * clamp((7850 - alt) / 150, 0, 1), f = st.vy; for (const [w, col, n0, n1, l] of [[2.6, 'rgba(34,42,54,0.3)', 0, 46, 24], [1.2, 'rgba(196,206,208,0.5)', 46, 130, 21]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.globalAlpha = a; ctx.beginPath(); for (let i = n0; i < n1; i++) { const h = hash(i, 3), x = V.x + (((h % 1000) / 1000 * V.w + (st.gust * 90 - 40) * t * z) % V.w + V.w) % V.w, sp = 520 + h % 200 + f, y = V.y + ((((h >>> 10) % 1000) / 1000 * V.h + t * sp * z) % V.h + V.h) % V.h; ctx.moveTo(x, y); ctx.lineTo(x - st.gust * 9 + 3, y - Math.sign(sp || 1) * l); } ctx.stroke(); } ctx.globalAlpha = 1; }
      // wind: brushed strokes that thin out at both ends
      const streak = (x, y, x1, y1, w, bow, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y); const mx = (x + x1) / 2, my = (y + y1) / 2 + bow, l = Math.hypot(x1 - x, y1 - y) || 1, nx = -(y1 - y) / l * w, ny = (x1 - x) / l * w; ctx.quadraticCurveTo(mx + nx, my + ny, x1, y1); ctx.quadraticCurveTo(mx - nx, my - ny, x, y); ctx.fill(); };
      if (st.gust) for (let i = 0; i < 11; i++) { const y = V.y + (i + 0.5) / 11 * V.h, x = V.x - 120 + (((i * 173 + t * 560 * st.gust * z) % (V.w + 240)) + V.w + 240) % (V.w + 240); streak(x, y, x + 110 + i % 3 * 30, y + Math.sin(t * 3 + i) * 6, 1.9, -13, 'rgba(240,238,222,0.55)'); }
      if (Math.abs(st.vy) > 300) for (let i = 0; i < 26; i++) { const h = hash(i, 31), x = V.x + (h % 1000) / 1000 * V.w, y = V.y - 80 + ((((h >>> 9) % 1000) / 1000 * (V.h + 80) + t * st.vy * 3.2) % (V.h + 80) + V.h + 80) % (V.h + 80); streak(x, y, x, y + 60 + h % 50, 2, 0, 'rgba(244,240,224,0.5)'); }
    });
  },
  // how high: a carved gauge at the left edge, a small balloon climbs along it
  gauge(st) {
    const u = clamp(st.alt / BL.dock, 0, 1), y = 266; blitSprite(artSprite('blGauge', 36, 312, 18, 156, c => BLart.gauge(c, [[BL.part.village / BL.dock, 'cloud'], [BL.part.storm / BL.dock, 'bolt'], [BL.part.night / BL.dock, 'moon'], [0.985, 'sun']]), 2), 26, y); blitSprite(artSprite('blMini', 40, 56, 20, 52, c => { c.scale(0.55, 0.55); BLart.tiny(c, 0); }, 2.4), 26, y + 135 - 270 * u + 14);
  },
  hud() {
    const st = G.mst; HUD.count(0, c => PICKUP_ART.star(c, 0), Pickups.got, Pickups.total); if (G.mode !== 'play') return; const d = st.deck, P = G.players, cx = p => p.x + p.w / 2, ph = st.phase;
    if (ph !== 'ground') this.gauge(st);
    if (ph === 'ground') { if (!P.every(p => p.onMover === d)) { for (const p of P) if (p.onMover !== d) HUD.point(d.x + 125, d.y - 8, { id: p.id, text: 'All aboard!' }); } else for (const p of P) if (Math.abs(cx(p) - st.x) < 46) HUD.prompt(p.id, 'act', 'Hold: burn!'); else if (!P.some(q => Math.abs(cx(q) - st.x) < 46)) HUD.point(st.x, d.y - 78, {}); return; }
    if (ph === 'dock') { for (const s of [-1, 1]) if (!st.pull[s < 0 ? 0 : 1]) HUD.point(st.x + s * 100, d.y - 34, {}); for (const p of P) if (Math.abs(Math.abs(cx(p) - st.x) - 100) < 40) HUD.prompt(p.id, 'act', 'Hold: winch!'); return; }
    if (ph === 'moored') return;
    for (const p of P) { const r = cx(p) - st.x, side = r < 0 ? -1 : 1; if (Math.abs(r - side * BL.basket) < 34 && st.tears.some(q => q.side === side) && !st.sew[p.id]) HUD.prompt(p.id, 'act', 'Hold: sew!'); else if (Math.abs(r) < 46 && st.burning < 0 && ((ph === 'rip' && !st.tears.length) || (st.alt < 900 && st.heat < 0.6))) HUD.prompt(p.id, 'act', 'Hold: burn!'); }
    const seen = new Set(); for (const q of st.tears) if (!seen.has(q.side) && !st.sew.includes(q)) { seen.add(q.side); HUD.point(st.x + q.side * BL.basket, d.y - 30, { col: '#e8674a' }); } if (ph === 'rip' && !st.tears.length && st.burning < 0) HUD.point(st.x, d.y - 78, {});
  },
};
