/* Pip & Bo - 1-2 Boost Me Up (rebuilt Dec 2026): bring a lost chick home, up a giant apple tree, one on the other's head.
   1 Orchard Wall    a boost up a wall; the one on top rolls a giant apple down as a step for the other.
   2 Bramble Lane    one pair of tin boots: whoever wears them wades through the thorns with the other riding on their
                     head, hopping over low boughs and past swinging beehives.
   3 The Big Tree    boost, kick a rope ladder down, "ride a jump" up to a springy bough that throws both of you up, right
                     past a giant cat that is fast asleep.
   4 The Cat!        it wakes and climbs after you, and the boughs go to pieces under it. Knock apples on its nose.
   5 The Last Bough  it pounces, the bough bends to breaking... and whips you both up into the sky, to the nest.
   Head stacking is this level's whole idea (other levels don't use it for walls). Backdrop: js/backdrops/world1.js. */
'use strict';

const BMU = {
  gy: 112 * T, tree: 88 * T,
  wall: [17, 21], lane: [33, 61], boots: { x: 28.6 * T, y: 111.1 * T },
  low: [[38, 2], [46, 4], [55, 2]], stone: [52, 1],                 // Bramble Lane: low boughs (row 110) and a rock to hop
  hives: [{ x: 43 * T, f: 0 }, { x: 59.6 * T, f: 1.6 }], hiveLen: 150, hiveW: 2.35,
  spring: { x: 96 * T, y: 102 * T, w: 120 },
  // the boughs of the tree: [first column, last column, row]. They are planks you can jump up through
  boughs: [[90, 95, 102], [82, 101, 93], [76, 82, 90], [83, 88, 87], [88, 97, 84], [80, 94, 80], [90, 97, 77], [97, 103, 74], [88, 95, 71], [81, 90, 68], [79, 93, 64], [90, 97, 61], [82, 88, 58], [75, 81, 55], [83, 90, 52], [91, 96, 49], [84, 97, 46]],
  // rope ladders: rolled up at the top until somebody up there kicks the peg. [peg column, row it hangs from, rungs' column, rungs]
  ladders: [[72.6, 108, 70, [110]], [93.4, 80, 95, [82]], [80.6, 64, 78, [66]]],
  checks: [[88, 93], [86, 64], [101, 46]],                         // where the chase goes on from, if the cat gets you
  hang: [[89.3, 84.9], [86.4, 69.2], [89.8, 55.6]],                 // big apples over the trunk, to drop on the cat
  last: { x: 98 * T, y: 46 * T, w: 360 },
  nest: { x: 101 * T, y: 12 * T },
  half: y => 62 + clamp((y / T - 40) / 72, 0, 1.05) * 118,          // half the trunk's width at this height
  hiveAt(h, t) { const a = 0.52 * Math.sin(t * this.hiveW + h.f); return [h.x + Math.sin(a) * this.hiveLen, 104.8 * T + Math.cos(a) * this.hiveLen, a]; },
};
const BMU_LAND = Land.make(114, 117, m => {
  m.ground(0, 113, 112); m.put(4, 111, '1'); m.put(6, 111, '2'); m.fill(11, 111, 2, 1, '%');
  m.fill(17, 108, 5, 4, '%');
  for (const [x, w] of BMU.low) m.fill(x, 110, w, 1, '%'); m.fill(BMU.stone[0], 111, BMU.stone[1], 1, '%');
  m.fill(71, 108, 43, 4, '%');
  for (const [a, b, y] of BMU.boughs) m.fill(a, y, b - a + 1, 1, '=');
  m.fill(88, 12, 26, 1, '=');
});

(() => {
  const LV = LEVELS.find(l => l.name === 'Boost Me Up');
  for (const k of ['map', 'signs', 'medals', 'switches', 'key']) delete LV[k];
  Object.assign(LV, BMU_LAND, {
    mode: 'boostmeup', drawn: true, big: true, respawn: 'safe', recordName: 'Boost Me Up 2', ownArt: '=', outfit: 'orchard',
    cam: { zoom: 1.4, min: 0.78, look: 80, pad: [170, 120], y: 0.62, leash: false },
    theme: { scene: 'orchard', terrain: { base: 'meadow', pure: true, col: '#89593a', col2: '#684130', deep: '#33212a', stone: '#b09a7e', grass: '#9a9340', grass2: '#585c2b', flowers: ['#f1e2bd', '#d99a3c', '#b4533a', '#e2c46a'] }, water: { lilies: true, top: '#d3c79c', mid: '#7d8f7a', deep: '#33443e' },
      look: { dayCol: '#fff0da', sunCol: '#ffd08a', rays: 0.3, lightTint: '#ffe8c4', shadowTint: '#37242e', haze: 0.03, hazeCol: '#f0b878' } },
    tip: 'Hop on your friend’s head. Then jump again!',
    signs: [
      { x: 14.4 * T, y: BMU.gy, text: 'Stand on your\nfriend’s head!', post: true },
      { x: 26 * T, y: BMU.gy, text: 'One pair\nof boots', post: true },
      { x: 66.2 * T, y: BMU.gy, text: 'Shhh...', post: true, size: 19 },
      { x: 79.4 * T, y: 108 * T, text: 'Jump together,\nthen jump again', post: true },
    ],
  });
})();

Object.assign(Sfx.extra, {
  bmuChirp(p) { const k = p || 1; this.tone(2100 * k, 0.05, 'sine', 0.045, 2900 * k); this.tone(2500 * k, 0.06, 'sine', 0.04, 3200 * k, 0.07); },
  bmuMeow() { this.tone(420, 0.18, 'sawtooth', 0.05, 720); this.tone(720, 0.5, 'sawtooth', 0.05, 260, 0.16); this.noise(0.4, { f: 1400, to: 500, vol: 0.02 }); },
  bmuGrowl() { this.tone(74, 0.5, 'sawtooth', 0.045, 58); this.noise(0.5, { f: 200, to: 120, vol: 0.05 }); },
  bmuCreak() { this.tone(210, 0.3, 'sawtooth', 0.022, 140); this.tone(320, 0.22, 'square', 0.01, 180, 0.08); },
  bmuTwang() { this.tone(120, 0.45, 'triangle', 0.13, 520); this.tone(240, 0.35, 'square', 0.03, 900, 0.03); this.noise(0.25, { f: 700, to: 3000, vol: 0.06 }); },
  bmuSnap(p) { this.noise(0.14, { f: 1500, to: 380, vol: 0.09 }); this.tone(170 * (p || 1), 0.09, 'square', 0.03, 70); },
  bmuRoll() { this.noise(0.4, { f: 240, to: 110, vol: 0.08 }); this.tone(60, 0.3, 'sine', 0.08, 44); },
  bmuRustle() { this.noise(0.09, { f: 2600, to: 1500, vol: 0.022 }); },
  bmuBonk() { this.tone(300, 0.12, 'square', 0.06, 110); this.noise(0.1, { f: 900, to: 300, vol: 0.08 }); },
});
if (typeof defineOutfit === 'function') defineOutfit('orchard', {   // apple pickers
  pip: [['sunhat', { col: '#eccb74', band: '#c8452f' }], ['overalls', { col: '#5f7f3c', pocket: true }]],
  bo: [['flatcap', { col: '#a9824e' }], ['neckerchief', { col: '#ffe08a' }], ['belt', { col: '#8a5a32', pouch: '#8a5a32' }]],
});
PICKUP_ART.goldapple = (c, t) => QThings.pickup('goldapple', c, t || 0);

/* the paintings are in js/levels/world1/boost-me-up-art.js */

MODES.boostmeup = {
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump', bo: '<kbd>←</kbd><kbd>→</kbd> move <kbd>↑</kbd> jump' },
  medals: { bronze: 'Bring the chick home', goals: [{ key: 'time', gold: 130, silver: 210 }, { key: 'apples', gold: 38, silver: 24, more: true, word: 'apple' }, { key: 'falls', gold: 3, silver: 8, word: 'fall' }] },
  medalValues() { return { apples: Pickups.got }; },
  stats() { return [['Apples', Pickups.got + ' of ' + Pickups.total]]; },

  setup(st, L) {
    const S = BMU.spring, B = BMU.last;
    Object.assign(st, {
      part: 0, t: 0, boots: null, dry: [null, null], cp: -1, broke: [], fly: null, home: null, crackT: 0, hiveHit: [0, 0],
      apple: { x: 20.4 * T, y: 108 * T - 50, a: 0, vx: 0, vy: 0, on: 'hang' },
      pegs: BMU.ladders.map(([x, row, col, rungs]) => ({ x: x * T, y: row * T, col, rungs, open: false, u: 0 })),
      spring: { m: Movers.add({ kind: 'spring', x: S.x, y: S.y, w: S.w, h: 12 }), sag: 0, hold: 0, whip: 0 },
      bough: { m: Movers.add({ kind: 'last', x: B.x, y: B.y, w: B.w, h: 14 }), bend: 0 },
      hang: BMU.hang.map(([x, y]) => ({ x: x * T, y: y * T, y0: y * T, vy: 0, on: 'hang', a: 0 })),
      chick: { x: 9 * T, y: BMU.gy - 470, vy: 0, on: null, u: 1, fx: 0, fy: 0, want: 0, down: 0, chirp: 2, flap: 1 },
      cat: { mode: 'sleep', x: 106.4 * T, y: 108 * T - 40, v: 0, t: 0, ph: 0, lx: 0, ly: 0, rot: 0, bonkT: 0, growl: 0 },
    });
    const A = (n, x0, y0, x1, y1, up = 0) => Pickups.line('apple', n, x0 * T, y0 * T, x1 * T, y1 * T, up);
    A(3, 8.4, 110.9, 12, 109.6, 26); A(2, 17.9, 106.9, 19.1, 106.9); A(3, 22.8, 108.4, 24, 110.6, 0);
    for (const [x, w] of BMU.low) A(w > 2 ? 2 : 1, x + (w > 2 ? 1 : 1), 108.7, x + w - 1, 108.7); A(1, 41, 109.4, 41, 109.4); A(1, 50.4, 109.4, 50.4, 109.4); A(1, 58, 109.4, 58, 109.4);
    A(2, 74.4, 107, 76, 107); A(2, 91.4, 101, 93.4, 101); A(4, 98, 99.4, 98, 94.6); A(2, 84, 92, 86, 92);
    for (const [x, y] of [[77.4, 89], [79.4, 89], [85, 86], [93, 83], [90, 79], [84.6, 79], [95.6, 76], [100, 73], [101.6, 73], [90, 70], [84, 67], [87, 63], [82, 63], [94, 60], [84.4, 57], [77.6, 54], [86, 51], [93.6, 48]]) A(1, x, y, x, y);
    for (let i = 0; i < 7; i++) for (const s of [0, 1]) Pickups.add('goldapple', (s ? 106 : 97.5) * T + Math.sin(i * 0.95 + s * 2.4) * 62, (41.5 - i * 4.1) * T, { gold: true });
    this.dress(); this.falling = null;
  },

  dress() {
    const gy = BMU.gy, my = 108 * T, art = BMUart, P = (l, x, y, box, key, paint, o) => Props.add(l, x, y, box, 'bmu' + key, paint, o), G1 = { leaf: '#7f9c3e', fruit: '#dd4530' }, G2 = { leaf: '#92a946', fruit: '#e2602f' }, G3 = { leaf: '#66873a' };
    const tr = (x, y, s, seed, pal, kind = 'oak') => P('back', x * T, y * T + 4, [-s * 0.62, -s * 1.15, s * 0.62, 12], 'tree' + kind + s + seed, c => Brush.tree(c, 0, 0, s, pal, seed, kind), { sway: 1 });
    const bu = (x, y, s, seed, pal = G3) => P('back', x * T, y * T + 3, [-s * 1.4, -s * 1.5, s * 1.4, 8], 'bush' + s + seed, c => Brush.bush(c, 0, 0, s, pal, seed)), fe = (x, y, s, seed) => P('mid', x * T, y * T + 2, [-s * 1.2, -s * 1.3, s * 1.2, 6], 'fern' + s + seed, c => Brush.fern(c, 0, 0, s, { leaf: '#6f8f3a' }, seed));
    const bk = (x, y, s, seed) => P('mid', x * T, y * T + 2, [-s * 0.7, -s * 1.3, s * 0.7, 6], 'bk' + s + seed, c => OrchardKit.basket(c, 0, 0, s, seed)), cr = (x, y, s, seed) => P('mid', x * T, y * T + 2, [-s * 0.7, -s * 1.2, s * 0.7, 6], 'cr' + s + seed, c => Brush.crate(c, 0, 0, s, {}, seed)), mu = (x, y, s, seed, cap) => P('mid', x * T, y * T + 2, [-s, -s * 1.3, s, 6], 'mu' + s + seed, c => Brush.mushroom(c, 0, 0, s, { cap }, seed));
    // the orchard before the wall: rows of trees, a picker's ladder, baskets
    tr(2.4, 112, 250, 3, G1); tr(9.2, 112, 290, 7, G2); tr(24.7, 112, 290, 12, G1); tr(31, 112, 260, 5, G2); bu(6.4, 112, 26, 3); bu(15.6, 112, 24, 6); bu(23.6, 112, 26, 9); fe(3.4, 112, 22, 2); fe(24.4, 112, 24, 5);
    P('back', 10.9 * T, gy + 3, [-80, -200, 60, 10], 'ladder', c => OrchardKit.ladder(c, 0, 0, 178, -0.22)); bk(7.8, 112, 38, 2); bk(23.2, 112, 34, 5); cr(1.8, 112, 34, 2); cr(1.6, 110.9, 28, 5); P('back', 14 * T, gy + 5, [-150, -60, 150, 8], 'fence', c => Brush.fence(c, -146, 96, () => 0, 36, '#a8774a', 3));
    P('mid', 11 * T, 111 * T, [-14, -12, 76, 34], 'stump', c => { Brush.boards(c, 0, 0, 60, 30, '#a8703f', 3, { up: true, row: 12 }); c.fillStyle = '#5b3a24'; c.fillRect(-2, 6, 64, 4); c.fillRect(-2, 21, 64, 4); c.fillStyle = '#d9a566'; rrOn(c, -4, -3, 68, 7, 3); c.fill(); });
    P('mid', BMU.wall[0] * T, my, [-14, -22, 166, 126], 'wall', art.wall);
    // Bramble Lane: old leaning trees, hives on their boughs
    // (the low boughs grow out of three stout old trunks: the limb first, so that the trunk stands in front of where it begins)
    const old = pal => Object.assign({ girth: 1.75 }, pal); for (const [x, w] of BMU.low) P('back', x * T, 110 * T, [-90, -40, w * T + 90, 50], 'lowl' + x, c => art.lowLimb(c, w * T, x === 55 ? -1 : 1));
    tr(35.2, 112, 230, 8, G3); tr(47, 112, 210, 5, G3); tr(41.7, 112, 290, 21, old(G1)); tr(51.7, 112, 280, 14, old(G2)); tr(53.3, 112, 250, 9, old(G3)); tr(61.6, 112, 290, 16, G1); tr(66, 112, 220, 4, G2);
    for (const [i, h] of BMU.hives.entries()) { const x0 = (i ? 61.6 : 41.7) * T - h.x; P('back', h.x, 104.8 * T, [-130, -50, 130, 140], 'hb' + i, c => art.hiveArm(c, x0, 112 * T - 104.8 * T - 96)); }
    for (const [x, w] of BMU.low) P('mid', x * T, 110 * T, [-90, -50, w * T + 90, 44], 'low' + x, c => art.lowBough(c, w * T, x, x === 55 ? -1 : 1));
    P('mid', BMU.stone[0] * T, 112 * T, [-14, -40, 46, 8], 'stone', c => Brush.stones(c, 0, -30, 30, 32, '#a8988c', 4, { round: true, moss: 1.5, row: 15 }));
    for (let i = 0; i < 6; i++) { const w = (BMU.lane[1] - BMU.lane[0] + 1) * T / 6; P('mid', BMU.lane[0] * T + i * w, gy + 2, [-24, -50, w + 60, 8], 'br' + i, c => art.brambles(c, w, 11 + i, false)); P('front', BMU.lane[0] * T + i * w, gy + 5, [-24, -40, w + 60, 8], 'brf' + i, c => art.brambles(c, w, 31 + i, true)); }
    // the crown's heaps of leaves [column, row, which of three]; each grows on an arm of its own, out of the trunk
    const heaps = [[76, 99, 0], [100, 97.4, 1], [73.6, 92, 2], [104, 90, 0], [78, 84.6, 1], [101, 81, 2], [73, 79, 0], [106, 74.6, 1], [77.6, 71.4, 2], [100.6, 67, 0], [73.6, 64, 1], [102.8, 59.4, 2], [79, 58, 0], [72, 53.4, 1], [99, 52.4, 2], [78, 47, 0],
      [88, 40, 1], [82, 41.6, 2], [94, 41.4, 0], [85.4, 35.6, 0], [91.6, 35.8, 2], [88.4, 31.6, 1]];
    const arm = (x, y, k) => { const X = x * T, Y = y * T, d = Math.sign(X - BMU.tree), y0 = Y + 84 + k * 26, x0 = BMU.tree + d * (BMU.half(y0) - 16), w = Math.round(Math.abs(X - x0)), h = Math.round(y0 - Y); if (w > 60) P('back', x0, y0, [d > 0 ? -40 : -w - 130, -h - 130, d > 0 ? w + 130 : 40, 60], 'arm' + d + w + h, c => { c.scale(d, 1); art.arm(c, w, h, k + w % 7); }); };
    for (const [x, y, k] of heaps) arm(x, y, k);
    // the foot of the giant tree
    P('mid', 71 * T, my, [-10, -14, 1300, 130], 'roots', art.rootMound);
    for (let y = 34; y < 112; y += 20) P('back', BMU.tree, y * T, [-210, 0, 210, 654], 'trunk' + y, c => art.trunk(c, y * T));
    P('back', BMU.tree, my + 4, [-340, -210, 340, 12], 'flare', art.flare);
    mu(77.6, 108, 34, 2, '#d9503f'); mu(78.6, 108, 22, 5, '#e08a3a'); mu(112.2, 108, 24, 3, '#d9503f'); fe(74, 108, 26, 4); fe(98.6, 108, 26, 6); fe(110.6, 108, 28, 8); bu(73, 108, 26, 14); bu(111.6, 108, 34, 15); bu(67.8, 112, 28, 18); fe(64, 112, 26, 7); bk(65.2, 112, 34, 9);
    // the crown: heaps of leaves behind the boughs on both sides, thin enough to see the sky between
    const heap = (x, y, w, h, k, l = 'back') => P(l, x * T, y * T, [-w * 0.62, -h * 0.64, w * 0.62, h * 0.64], 'heap' + w + h + k, c => art.leaves(c, w, h, k), { sway: 1.4 });
    for (const [x, y, k] of heaps) heap(x, y, 340, 250, k);
    // who lives in it
    for (const [x, y] of [[84.8, 77], [90.6, 66.4], [87, 55.6]]) P('back', x * T, y * T, [-24, -26, 24, 26], 'sq', art.squirrel, { live: true });
    for (const [x, y, col, on] of [[80, 91.8, '#c8553d', 90], [96, 79.4, '#4f8fa8', 77], [76.6, 56.8, '#e0a83a', 55]]) P('back', x * T, y * T, [-24, -76, 24, 34], 'bh' + col, c => { c.strokeStyle = '#4a3a28'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, (on - y) * T + 12); c.lineTo(0, -18); c.stroke(); Brush.boards(c, -14, -8, 28, 32, '#e0b47c', 3, { up: true, row: 9 }); c.fillStyle = Brush.dark(col, 0.3); c.beginPath(); c.moveTo(-22, -5); c.lineTo(0, -26); c.lineTo(22, -5); c.closePath(); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(-20, -8); c.lineTo(0, -26); c.lineTo(20, -8); c.closePath(); c.fill(); c.fillStyle = '#3a2230'; circleOn(c, 0, 5, 6); c.fill(); c.strokeStyle = '#8a5a35'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 16); c.lineTo(0, 21); c.stroke(); });
    P('back', 98.6 * T, 55.4 * T, [-60, -60, 90, 150], 'kite', (c, t) => { c.save(); c.rotate(0.4 + Math.sin(t * 1.3) * 0.05); for (const [p, col] of [[[0, -46, 32, 0, 0, 0], '#ff8a5c'], [[0, -46, -32, 0, 0, 0], '#e2574c'], [[-32, 0, 0, 56, 0, 0], '#3fa9b8'], [[32, 0, 0, 56, 0, 0], '#6fd0d8']]) { c.fillStyle = col; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]); c.lineTo(p[4], p[5]); c.closePath(); c.fill(); } c.strokeStyle = '#fff0d0'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 56); for (let i = 0; i < 12; i++) c.lineTo(Math.sin(i * 0.8 + t * 3) * 7, 56 + i * 7); c.stroke(); c.restore(); }, { live: true });
    P('back', BMU.tree, 90.5 * T, [-60, -70, 60, 70], 'owl', (c, t) => { const q = [...G.players].sort((a, b) => Math.abs(a.y - 90 * T) - Math.abs(b.y - 90 * T))[0]; art.owl(c, t, { lx: clamp((q.x - BMU.tree) / 160, -1, 1), ly: clamp((q.y - 90 * T) / 160, -1, 1) }); }, { live: true });
    // the nest over the clouds
    P('mid', 88 * T, 12 * T, [-120, -100, 900, 130], 'cloudF', c => art.cloudFloor(c, 780, 4)); for (const [x, y, w, s] of [[90, 16, 260, 3], [108, 18, 300, 8], [98, 21, 340, 5], [86, 26, 240, 2], [109, 28, 260, 6], [84, 38, 220, 9], [110, 37, 240, 4]]) P('back', x * T, y * T, [-w * 0.7, -w * 0.5, w * 0.7, w * 0.4], 'cl' + w + s, c => Brush.cloud(c, 0, 0, w, { lite: '#fff0d8', mid: '#ffcaa8', dark: '#c888a0' }, s));
    P('mid', BMU.nest.x, BMU.nest.y + 27, [-260, -90, 260, 60], 'nestB', c => art.nest(c, false)); P('front', BMU.nest.x, BMU.nest.y + 27, [-260, -80, 260, 60], 'nestF', c => art.nest(c, true));
  },

  // ---------- small helpers
  feet: p => p.y + p.h, mid: p => p.x + p.w / 2,
  up(p, row) { return p.alive && p.grounded && this.feet(p) <= row * T + 3; },
  set(x, y, ch) { G.level.grid[y][x] = ch; },
  inLane(p) { const c = this.mid(p) / T; return c > BMU.lane[0] && c < BMU.lane[1] + 1; },

  chickStep(st, dt) {
    const k = st.chick, ps = G.players; k.chirp -= dt; if (k.chirp <= 0) { k.chirp = 4 + Math.random() * 4; k.flap = 1; Sfx.play('bmuChirp', 0.9 + Math.random() * 0.25); } k.flap = Math.max(0, k.flap - dt * 1.2);
    if (k.mode === 'home') return;
    if (k.on === null) { // it fell out of its nest: bounce, bounce, up on somebody's head
      k.vy += 900 * dt; k.vy = Math.min(k.vy, 420); k.y += k.vy * dt; k.flap = 1; if (k.y > BMU.gy) { k.y = BMU.gy; k.down++; k.vy = -230 / k.down; FX.dust(k.x, k.y, 0, 4); FX.leaves(k.x, k.y - 10, 4, ['#93b346', '#c9672f']); Sfx.play(k.down === 1 ? 'boing' : 'bmuChirp', 1.2); if (k.down > 2) { k.on = 0; k.u = 0; k.fx = k.x; k.fy = k.y; } } else if (!k.down && Math.random() < dt * 20) FX.leaves(k.x, k.y - 20, 1, ['#93b346', '#7fa03c']); return;
    }
    // it likes to sit on top: whoever is higher up
    const p = ps[k.on], o = other(p); let go = null; if (!p.alive && o.alive) go = o.id; else if (p.alive && o.alive && this.feet(o) < this.feet(p) - 16) { k.want += dt; if (k.want > (o.onPartner ? 0.12 : 0.55)) go = o.id; } else k.want = 0;
    if (go !== null && k.u >= 1) { k.on = go; k.u = 0; k.fx = k.x; k.fy = k.y; k.want = 0; k.flap = 1; Sfx.play('bmuChirp', 1.15); }
    const q = ps[k.on]; if (!q.alive) return; const tx = this.mid(q), ty = q.y - 4; k.u = Math.min(1, k.u + dt * 2.6); if (k.u < 1) { k.x = k.fx + (tx - k.fx) * k.u; k.y = k.fy + (ty - k.fy) * k.u - Math.sin(k.u * 3.14) * 46; k.flap = 1; } else { k.x = tx; k.y = ty; }
  },

  appleStep(st, dt) {
    const a = st.apple, r = 30; if (a.on === 'set') return;
    if (a.on === 'hang') { const p = G.players.find(p => p.alive && this.feet(p) <= 108 * T + 3 && Math.abs(this.mid(p) - a.x) < 40); if (p) { a.on = 'roll'; a.vx = -70; a.vy = -60; Sfx.play('bmuSnap'); FX.leaves(a.x, a.y - 34, 12, ['#93b346', '#7fa03c', '#c9672f']); FX.word('Timber!', a.x, a.y - 60, '#ffe08a', 20); } return; }
    a.vx = Math.max(-190, a.vx - 200 * dt); a.vy += 1500 * dt; a.x += a.vx * dt; a.y += a.vy * dt; const floor = a.x > BMU.wall[0] * T - 6 ? 108 * T - r : BMU.gy - r;
    if (a.x < 16 * T) { a.x = 16 * T; a.vx = 0; }
    for (const p of G.players) if (p.alive && this.feet(p) > 109 * T && p.x + p.w > 15 * T - 2 && p.x < 17 * T) { p.x = Math.max(p.x - 260 * dt, 15 * T - p.w - 2); p.vx = Math.min(p.vx, 0); }
    if (a.y > floor) { const v = a.vy; a.y = floor; a.vy = v > 160 ? -v * 0.3 : 0; if (v > 200) { FX.dust(a.x, a.y + r, 0, 10); fxShake(0.16); Sfx.play('stomp'); } if (a.x <= 16 * T && v < 160) { a.on = 'set'; a.a = Math.round(a.a / 6.2832) * 6.2832 - 0.12; for (const x of [15, 16]) for (const y of [110, 111]) this.set(x, y, '%'); for (const p of G.players) if (p.alive && this.feet(p) > 110 * T + 2 && p.x + p.w > 15 * T && p.x < 17 * T) p.x = 15 * T - p.w; Sfx.play('land'); } }
    a.a += a.vx * dt / r;
  },

  laneStep(st, dt) {
    const ps = G.players, b = BMU.boots;
    if (st.boots === null) for (const p of ps) if (p.alive && Math.abs(this.mid(p) - b.x) < 24 && Math.abs(this.feet(p) - 112 * T) < 30) { st.boots = p.id; FX.glint(b.x, b.y - 10); FX.ring(b.x, b.y - 8, 44, '#eef3fb', 4); st.bootsT = G.time; Sfx.play('key'); break; }
    for (const p of ps) {
      if (!p.alive) continue; const lane = this.inLane(p), low = this.feet(p) > BMU.gy - 9, wear = st.boots === p.id;
      const by = this.mid(p) / T; if (p.tileGround && !(low && by > BMU.lane[0] - 0.8 && by < BMU.lane[1] + 1.8)) st.dry[p.id] = { x: p.x, y: p.y }; // (well clear of the thorns, or you come back into them)
      if (lane && wear) { if (Math.abs(p.vx) > 150) p.vx = 150 * Math.sign(p.vx); if (p.grounded && Math.abs(p.vx) > 40) { st.clink = (st.clink || 0) - dt; if (st.clink <= 0) { st.clink = 0.24; FX.sparks(this.mid(p) + p.face * 8, BMU.gy - 6, 2, '#fff3c0', -1.57, 1, 130); FX.leaves(this.mid(p), BMU.gy - 14, 1, ['#7b8a3c', '#93482f']); Sfx.play('bmuRustle'); } } }
      if (lane && low && !wear) { G.safe[p.id] = st.dry[p.id] && Object.assign({}, st.dry[p.id]); FX.word('Ouch!', this.mid(p), p.y - 16, '#ffb3a0', 20); FX.leaves(this.mid(p), BMU.gy - 12, 8, ['#7b8a3c', '#93482f', '#6e4152']); kill(p); continue; }
      // the beehives swing at the height of the one on top
      st.hiveHit[p.id] -= dt; for (const h of BMU.hives) { const [x, y, a] = BMU.hiveAt(h, G.time); if (st.hiveHit[p.id] <= 0 && Math.abs(this.mid(p) - x) < 31 && Math.abs(p.y + p.h / 2 - y) < 34) { st.hiveHit[p.id] = 1; const d = Math.sign(this.mid(p) - x) || 1; p.vx = d * 270; p.vy = -230; p.stun = Math.max(p.stun, 0.3); st.buzz = { t: 1.6, id: p.id }; Sfx.play('bonk'); FX.hit(x + d * 20, y, { k: 0.6, col: '#ffd070' }); FX.word('Bzzz!', x, y - 34, '#ffd447', 20); } }
    }
    if (st.buzz) { st.buzz.t -= dt; if (st.buzz.t <= 0) st.buzz = null; }
    this.bootsBack(st, dt);
  },
  // The one in the boots walked on and left the other behind, at the start or on a low bough? After a moment on the far side
  // they kick the boots back in a high arc, and the other wades across alone. Nobody has to walk the whole lane again
  bootsBack(st, dt) {
    const w = G.players[st.boots], o = w && other(w), end = (BMU.lane[1] + 1) * T, b = st.kick;
    if (!w || st.cat.mode !== 'sleep' || !w.alive || !o.alive || o.onPartner || this.mid(w) < end + 6 || this.mid(o) > end) { st.left = 0; st.kick = null; return; }
    if (!b) { st.left = (st.left || 0) + dt; if (st.left > 2.6 && w.grounded && o.grounded) { st.kick = { t: 0, x: this.mid(w), y: this.feet(w) }; w.vy = -240; Sfx.play('boing', 1.2); FX.dust(this.mid(w), this.feet(w), 0, 5); FX.word('Catch!', this.mid(w), w.y - 24, '#ffe08a', 19); } return; }
    b.t += dt; if (Math.random() < dt * 30) { const [x, y] = this.kickAt(b, o); FX.glint(x, y); }
    if (b.t >= 1.1) { st.kick = null; st.left = 0; st.boots = o.id; st.bootsT = G.time; FX.ring(this.mid(o), this.feet(o) - 8, 44, '#eef3fb', 4); FX.glint(this.mid(o), this.feet(o) - 10); Sfx.play('key'); }
  },
  kickAt(b, o) { const u = Math.min(1, b.t / 1.1), x = this.mid(o), y = this.feet(o); return [b.x + (x - b.x) * u, b.y + (y - b.y) * u - Math.sin(u * 3.1416) * 190, u];
  },
  onRespawn(p) {
    const st = G.mst, o = other(p); if (st.cat.mode !== 'sleep' || !o.alive) return;
    // knocked off in Bramble Lane: straight back on top of your friend
    const c = this.mid(o) / T; if (st.boots === o.id && c > BMU.lane[0] - 2 && c < BMU.lane[1] + 2 && this.feet(o) > 110 * T) { p.x = o.x; p.y = o.y - p.h - 6; p.vx = o.vx; }
  },

  ladderStep(st, dt) {
    for (const g of st.pegs) { g.u = approach(g.u, g.open ? 1 : 0, dt * 3.4); if (g.open) continue;
      if (G.players.some(p => p.alive && p.grounded && Math.abs(this.feet(p) - g.y) < 4 && Math.abs(this.mid(p) - g.x) < 17)) { g.open = true; for (const r of g.rungs) if (G.level.grid[r][g.col] === '.') this.set(g.col, r, '='); Sfx.play('bmuRoll'); FX.dust(g.x, g.y, 0, 5); FX.word('Climb up!', g.x, g.y - 46, '#fff3dc', 17); } }
  },

  springStep(st, dt) {
    const s = st.spring, m = s.m, S = BMU.spring; if (m.off) return; const n = (m.on[0] ? 1 : 0) + (m.on[1] ? 1 : 0);
    if (s.whip > 0) { s.whip -= dt; s.sag = approach(s.sag, -26, 1700 * dt); } else { const goal = n === 2 ? 128 : n ? 92 : 0; if (n && s.n !== n) Sfx.play('bmuCreak'); s.sag = approach(s.sag, goal, (n === 2 ? 95 : n ? 165 : 330) * dt); }
    s.n = n; Movers.to(m, S.x, S.y + s.sag);
    if (n === 2 && s.sag > 125) s.hold += dt; else s.hold = 0;
    if (s.hold > 0.28) { s.hold = 0; s.whip = 0.35; this.toss(93 * T - 64); FX.word('BOING!', m.x + 60, m.y - 60, '#ffe08a', 30); FX.leaves(m.x + 60, m.y, 24); Sfx.play('bmuTwang'); fxShake(0.25); Cam.kick(0, -9); st.cat.peek = 1.8; }
  },
  // throw both heroes up so that their feet come to height y
  toss(y) { for (const p of G.players) if (p.alive) { p.vy = -Math.sqrt(2 * PHYS.g * Math.max(60, this.feet(p) - y)); p.grounded = false; p.jumping = false; p.onMover = null; p.onPartner = false; p.coyote = 0; p.offT = 0.25; p.sx = 0.6; p.sy = 1.5; } },

  // ---------- the cat
  breakRows(st) {
    // the boughs behind it go to pieces
    const c = st.cat, L = G.level; st.crackT -= DT; for (let r = Math.max(47, Math.floor((c.y - 26) / T)); r < 105; r++) { for (let x = 72; x < 108; x++) if (L.grid[r][x] === '=') { st.broke.push([x, r]); this.set(x, r, '.'); if (Math.abs(x * T - c.x) < 520) { FX.shards(x * T + 15, r * T + 8, 3, ['#a87650', '#6b4438', '#d99a62'], 300); if (x & 1) FX.leaves(x * T + 15, r * T, 2); } if (st.crackT <= 0) { st.crackT = 0.12; Sfx.play('bmuSnap', 0.8 + Math.random() * 0.5); fxShake(0.12); } } }
    if (!st.spring.m.off && c.y < 103 * T) st.spring.m.off = true;
  },
  catReset(st) {
    const c = st.cat, row = BMU.checks[st.cp][1]; c.y = (row + (st.cp === 2 ? 9 : 14.5)) * T; c.x = BMU.tree; c.rot = 0; c.v = 0; c.t = -0.7; c.mode = 'climb'; st.bough.bend = 0; G.slow = 1;
    st.broke = st.broke.filter(([x, r]) => { if (r * T < c.y - 60) { this.set(x, r, '='); return false; } return true; });
    for (const h of st.hang) if (h.y0 < c.y - 120 && h.on === 'gone') { h.on = 'hang'; h.y = h.y0; h.vy = 0; }
  },
  caught(st, p) {
    const c = st.cat; c.mode = 'bat'; c.t = 0.7; c.side = Math.sign(this.mid(p) - c.x) || 1; hitStop(0.09); FX.hit(this.mid(p), p.y, { k: 1.4, col: '#ffd873' }); FX.word('SWAT!', this.mid(p), p.y - 34, '#ffd447', 28); Sfx.play('bmuMeow');
    G.players.forEach(q => { const [x, y] = BMU.checks[st.cp]; G.safe[q.id] = null; G.spawnPts[q.id] = { x: x * T + (q.id ? 24 : -24) - PW / 2, y: y * T - PH }; });
    kill(p); const o = other(p); if (o.alive) { kill(o); G.falls--; }
  },
  catStep(st, dt) {
    const c = st.cat, ps = G.players, live = ps.filter(p => p.alive), low = live.length ? live.reduce((a, p) => (this.feet(p) > this.feet(a) ? p : a)) : null, mx = low ? this.mid(low) : c.x, fy = low ? this.feet(low) : c.y - 300; c.bonkT = Math.max(0, c.bonkT - dt); c.peek = Math.max(0, (c.peek || 0) - dt);
    const eye = (x, y) => { c.lx += (clamp((x - c.x) / 170, -1, 1) - c.lx) * Math.min(1, dt * 6); c.ly += (clamp((y - c.y) / 200, -1, 0.6) - c.ly) * Math.min(1, dt * 6); };
    if (low) eye(mx, fy);
    if (c.mode === 'sleep') { c.z = (c.z || 0) - dt; if (c.z <= 0 && !(c.peek > 0)) { c.z = 1.3; if (Cam.see(c.x, c.y, 60)) FX.word('z', c.x - 80 + Math.random() * 12, c.y - 50, '#e8e0f4', 18); } if (live.length === 2 && live.every(p => this.up(p, 93))) { c.mode = 'wake'; c.t = 0; st.cp = 0; Cam.show(85 * T, 94 * T, 28 * T, 15.75 * T, 2.7); } return; }
    if (c.mode === 'wake') {
      const was = c.t; c.t += dt; if (was < 0.9 && c.t >= 0.9) { Sfx.play('bmuMeow'); FX.dust(c.x, 108 * T, 0, 16); fxShake(0.3); }
      if (c.t > 0.9) { const u = clamp((c.t - 0.9) / 0.6, 0, 1); c.x = (106.4 + (88 - 106.4) * u) * T; c.y = 108 * T - 60 - Math.sin(u * 3.14) * 130 - u * 20; if (u >= 1 && !c.grab) { c.grab = true; FX.dust(c.x - 80, c.y, -1, 8); FX.dust(c.x + 80, c.y, 1, 8); fxShake(0.35); Sfx.play('stomp'); } }
      if (c.t > 2.3) { c.mode = 'climb'; c.t = 0; HUD.chapter('The Cat!', 'Climb!'); Sfx.play('bmuGrowl'); } return;
    }
    if (c.mode === 'bat') { c.t -= dt; if (c.t <= 0) this.catReset(st); return; }
    if (c.mode === 'slip') { c.t -= dt; c.y += (120 + 260 * Math.max(0, c.t)) * dt; c.ph += dt * 14; if (c.t <= 0) { c.mode = 'climb'; c.v = 0; c.t = -0.3; } }
    if (c.mode === 'climb') {
      c.t += dt; const gap = c.y - fy; if (c.t > 0 && low) { const want = gap > 470 ? 170 : gap > 250 ? 52 : 17; c.v += (want - c.v) * Math.min(1, dt * 3); } else c.v *= 1 - dt * 4;
      c.y -= c.v * dt; c.ph += c.v * dt / 26 + dt * 0.7; c.x += (BMU.tree + clamp(mx - BMU.tree, -70, 70) - c.x) * Math.min(1, dt * 1.6); c.growl -= dt; if (c.growl <= 0) { c.growl = 1.7; if (gap < 420) { Sfx.play('bmuGrowl'); fxShake(0.06); } }
      this.breakRows(st);
      if (live.length === 2 && live.every(p => this.up(p, 46))) { c.mode = 'stalk'; c.t = 0; st.cp = 2; }
    }
    if (c.mode === 'climb' || c.mode === 'slip') { for (const p of live) if ((Math.abs(this.mid(p) - c.x) < 150 && this.feet(p) > c.y - 66) || this.feet(p) > c.y - 6) return this.caught(st, p); }
    if (c.mode === 'stalk') {
      const ty = 46 * T + 8; if (c.y > ty) { c.y = Math.max(ty, c.y - 300 * dt); c.ph += dt * 11; c.x += (BMU.tree - 20 - c.x) * dt * 3; this.breakRows(st); return; }
      if (!c.t) { Sfx.play('bmuGrowl'); fxShake(0.2); } c.t += dt; c.ph += dt * 2; if (c.t > 0.8) c.x += 30 * dt; const m = st.bough.m;
      for (const p of live) if (this.feet(p) > c.y + 90 || (this.mid(p) - c.x < 118 && this.feet(p) > c.y - 74)) return this.caught(st, p);
      if (c.t > 1.1 && live.length === 2 && m.on[0] && m.on[1] && live.every(p => this.mid(p) > BMU.last.x + 60)) { c.mode = 'pounce'; c.t = 0; c.x0 = c.x; c.y0 = c.y; Sfx.play('bmuMeow'); G.slow = 0.6; Cam.show(90 * T, 38 * T, 24 * T, 13.5 * T, 2.2); }
      return;
    }
    if (c.mode === 'pounce') {
      const B = BMU.last, b = st.bough, was = c.t; c.t += dt; const u = clamp(c.t / 0.55, 0, 1), tx = B.x + 90, ty = B.y + b.bend - 40; if (u < 1) { c.x = c.x0 + (tx - c.x0) * u; c.y = c.y0 + (ty - c.y0) * u - Math.sin(u * 3.14) * 150; c.rot = Math.sin(u * 3.14) * 0.3; }
      else { if (was < 0.55) { FX.leaves(tx, B.y, 26); FX.dust(tx, B.y, 0, 12); fxShake(0.4); Sfx.play('stomp'); Sfx.play('bmuCreak'); } b.bend = approach(b.bend, 150, 175 * dt); const sl = Math.max(0, c.t - 1.0); c.x = tx - sl * sl * 60; c.y = ty + sl * sl * 90; c.rot = Math.sin(c.t * 30) * 0.03 - sl * 0.12; if (Math.random() < dt * 30) FX.shards(c.x + (Math.random() - 0.5) * 160, B.y + b.bend, 1, ['#d99a62', '#a87650'], 160); if (Math.floor(c.t * 4) !== Math.floor(was * 4)) Sfx.play('bmuCreak'); }
      for (const p of live) { const x = clamp(p.x, B.x + 185, B.x + B.w - p.w - 6); if (x !== p.x) { p.x = x; p.vx = 0; } }
      if (c.t > 1.65) { // the claws let go, the bough comes back
        c.mode = 'fall'; c.t = 0; c.vy = -160; G.slow = 1; Sfx.play('bmuTwang'); Sfx.play('bmuMeow'); FX.word('WHEEE!', B.x + 260, B.y - 40, '#ffe08a', 32); FX.leaves(B.x + 200, B.y + 40, 40); fxShake(0.4); st.fly = { t: 0, done: [false, false] }; st.part = 5; HUD.chapter('Up, up and home!', 'Steer through the golden apples'); this.toss(B.y - 400); Lumen.look({ dayCol: '#f6e2e4', sunCol: '#ffb27a', rays: 0.4 }); }
      return;
    }
    if (c.mode === 'fall') { c.t += dt; c.vy += 1300 * dt; c.y += c.vy * dt; c.x -= 60 * dt; c.rot -= dt * 1.7; st.bough.bend = Math.sin(c.t * 16) * 34 * Math.exp(-c.t * 2.4); if (c.y > 100 * T) { c.mode = 'gone'; Sfx.play('stomp'); } }
  },
  hangStep(st, dt) {
    const c = st.cat; for (const h of st.hang) {
      if (h.on === 'hang') { const p = G.players.find(p => p.alive && Math.hypot(this.mid(p) - h.x, p.y + 13 - h.y) < 34); if (p) { h.on = 'drop'; h.vy = -40; Sfx.play('bmuSnap', 1.3); FX.leaves(h.x, h.y - 16, 8); } }
      else if (h.on === 'drop') { h.vy += 1100 * dt; h.y += h.vy * dt; h.a += dt * 5; if ((c.mode === 'climb' || c.mode === 'slip') && h.y > c.y - 74 && h.y < c.y + 80 && Math.abs(h.x - c.x) < 175) { h.on = 'gone'; c.mode = 'slip'; c.t = 1; c.bonkT = 1.5; c.v = 0; FX.hit(h.x, c.y - 70, { k: 1.1, col: '#ff9a72' }); FX.shards(h.x, c.y - 80, 14, ['#e8473c', '#fff0c8', '#c93a2c'], 340); FX.word('BONK!', c.x, c.y - 120, '#ffe08a', 30); Sfx.play('bmuBonk'); Sfx.play('bmuMeow'); } else if (h.y > h.y0 + 1500) h.on = 'gone'; }
    }
  },

  pre(dt) {
    const st = G.mst; this.springStep(st, dt); const B = BMU.last; Movers.to(st.bough.m, B.x, B.y + (st.fly ? 0 : st.bough.bend));
    if (st.fly) { const f = st.fly; f.t += dt; for (const p of G.players) { if (!p.alive) continue; p.x = clamp(p.x, 90 * T, 111 * T); if (f.done[p.id]) continue; p.vy = -(300 + 700 * Math.exp(-1.5 * f.t)); p.jumping = false; if (this.feet(p) < 12 * T - 74) { f.done[p.id] = true; p.vy = -180; } if (Math.random() < dt * 40) FX.trail(p); } }
  },
  step(dt) {
    const st = G.mst, ps = G.players, live = ps.filter(p => p.alive); st.t += dt;
    for (const q of Pickups.step()) if (q.gold) FX.sparks(q.x, q.y, 8, '#ffe58a', null, 0, 260);
    this.chickStep(st, dt); this.appleStep(st, dt); this.laneStep(st, dt); if (G.mode !== 'play') return; this.ladderStep(st, dt); this.catStep(st, dt); this.hangStep(st, dt);
    const c = st.cat; if (c.mode === 'climb' || c.mode === 'slip') BMU.checks.forEach(([, r], i) => { if (i > st.cp && i < 2 && live.some(p => this.up(p, r))) { st.cp = i; FX.word('Checkpoint', BMU.checks[i][0] * T, r * T - 60, '#fff3dc', 18); Sfx.play('flag'); } });
    // keep the cat's face in the picture while it is close
    const lowY = live.length ? Math.max(...live.map(p => this.feet(p))) : 0; Cam.lead = st.fly && !st.home && live.length ? { x: 101 * T, y: Math.max(8 * T, Math.min(...live.map(p => p.y)) - 330) } : (c.mode === 'climb' || c.mode === 'slip' || c.mode === 'bat') && live.length ? { x: BMU.tree, y: Math.min(c.y + 20, lowY + 330) } : null;
    // a new part begins when the first of them gets there
    const far = Math.max(...ps.map(p => (p.alive ? this.mid(p) : 0)));
    if (st.part === 0) { st.part = 1; HUD.chapter('Orchard Wall', 'Somebody fell out of a nest'); }
    if (st.part === 1 && far > 27 * T) { st.part = 2; HUD.chapter('Bramble Lane', 'One wades, one rides'); }
    if (st.part === 2 && far > 64 * T) { st.part = 3; HUD.chapter('The Big Tree', 'Home is right at the top'); Cam.show(74 * T, 90 * T, 36 * T, 20.25 * T, 2.4); }
    if (st.part === 3 && c.mode === 'climb') { st.part = 4; Lumen.look({ dayCol: '#ffe2d0', sunCol: '#ffa868' }); }
    // both in the nest: the end
    if (st.fly && !st.home && live.length === 2 && live.every(p => st.fly.done[p.id] && p.grounded)) { st.home = { t: 0 }; const k = st.chick; k.mode = 'home'; k.fx = k.x; k.fy = k.y; Sfx.play('bmuChirp', 1.2); }
    if (st.home) { const h = st.home, k = st.chick, was = h.t; h.t += dt; const u = clamp(h.t / 0.55, 0, 1); k.x = k.fx + (BMU.nest.x + 56 - k.fx) * u; k.y = k.fy + (BMU.nest.y - 6 - k.fy) * u - Math.sin(u * 3.14) * 60; if (h.t > 0.55) k.y -= Math.abs(Math.sin(h.t * 9)) * 9; for (const s of [1.25, 1.9]) if (was < s && h.t >= s) { confetti(BMU.nest.x - 90, BMU.nest.y - 120); confetti(BMU.nest.x + 90, BMU.nest.y - 120); Sfx.play('bmuChirp', 0.8); } if (h.t > 2.7) { levelClear(); return; } }
    ps.forEach(p => { if (!p.alive) return; const near = c.mode !== 'sleep' && c.mode !== 'wake' && c.y - this.feet(p) < 300 && c.mode !== 'fall' && c.mode !== 'gone'; p.mood = st.home ? 'happy' : st.fly ? 'wow' : near ? 'scared' : null; });
  },
  onKill() {},

  // ---------- drawing
  back() { Props.draw('back'); },
  draw() {
    const st = G.mst, L = G.level, t = G.clock, art = BMUart, z = Math.max(1.01, Cam.cfg.zoom), sp = (k, w, h, ox, oy, f) => artSprite('bmu2' + k, w, h, ox, oy, f, z), put = (s, x, y, a = 0, sx = 1, sy = 1) => { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); blitSprite(s, 0, 0); ctx.restore(); }, T2 = BMU.tree;
    Object.assign(this, { sp, put });
    const c = st.cat; if (c.mode === 'sleep' || (c.mode === 'wake' && c.t < 0.9)) this.drawSleeper(st, t);
    // boughs, with the limbs that carry them
    BMU.boughs.forEach(([a, b, row], i) => {
      const y = row * T; if (!Cam.see((a + b + 1) / 2 * T, y, 420)) return; const x0 = a * T, w = (b - a + 1) * T, mid = x0 + w / 2, side = mid < T2 - 90 ? 1 : mid > T2 + 90 ? -1 : 0, half = BMU.half(y + 50), whole = L.grid[row][a] === '=';
      if (side) { const from = T2 - side * (half - 12), to = side > 0 ? x0 + w - 8 : x0 + 8, len = Math.abs(from - to); if ((from - to) * side > 6) { ctx.save(); ctx.translate(from, y); if (side > 0) ctx.scale(-1, 1); const k = Math.round(len / 10) * 10; ctx.scale(len / k, 1); blitSprite(sp('limb' + k, k + 50, 120, 24, 10, c => art.limb(c, k, 62)), 0, 0); ctx.restore(); } }
      if (whole) put(sp('bough' + i, w + 116, 104, 58, 38, c => art.bough(c, w, side, i + 1)), x0, y);
    });
    // the two boughs that move: the springy one and the last one
    for (const [q, key, x0, row] of [[st.spring, 'spr', 95.4, 102], [st.bough, 'last', 97.4, 46]]) { const m = q.m; if (m.off || !Cam.see(m.x + m.w / 2, m.y, 520)) continue; const y = m === st.bough.m && st.fly ? BMU.last.y + st.bough.bend : m.y, d = y - row * T; if (Math.abs(d) > 3) { for (const [w, col, o] of [[26, art.bark[3], 13], [20, art.bark[0], 12], [6, art.bark[2], 5]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0 * T - 20, row * T + o); ctx.bezierCurveTo(x0 * T + 18, row * T + o, m.x - 4, y + o, m.x + 26, y + o); ctx.stroke(); } } put(sp(key, m.w + 116, 104, 58, 38, c => art.bough(c, m.w, -1, key.length + 20)), m.x, y); }
    Props.draw('mid');
    // rope ladders and their pegs
    for (const g of st.pegs) { if (!Cam.see(g.x, g.y, 200)) continue; const x = (g.col + 0.5) * T, down = (g.rungs[g.rungs.length - 1] - g.y / T + 1.4) * T, l = 16 + (down - 16) * g.u; if (L.grid[g.rungs[0]][g.col] === '=' || !g.open) { ctx.strokeStyle = '#e0c48c'; ctx.lineWidth = 3; ctx.beginPath(); for (const s of [-12, 12]) { ctx.moveTo(x + s, g.y + 2); ctx.lineTo(x + s, g.y + l); } ctx.moveTo(x, g.y + 1); ctx.lineTo(g.x, g.y - 8); ctx.stroke(); for (let y = 15; y < l; y += 15) { ctx.fillStyle = '#6b4430'; rr(x - 16, g.y + y - 2, 32, 6, 3); ctx.fill(); ctx.fillStyle = '#d9a566'; rr(x - 16, g.y + y - 2.4, 32, 3, 1.5); ctx.fill(); } if (g.u < 1) { ctx.fillStyle = '#b98a50'; circle(x, g.y + l + 4, 11 * (1 - g.u * 0.7)); ctx.fill(); ctx.strokeStyle = '#7d5230'; ctx.lineWidth = 2; for (const r of [4, 8]) { circle(x, g.y + l + 4, r * (1 - g.u * 0.7)); ctx.stroke(); } } } ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(g.open ? 0.9 : 0); ctx.fillStyle = '#5b3a24'; rr(-5, -24, 10, 26, 4); ctx.fill(); ctx.fillStyle = '#d99a5c'; rr(-3.4, -23, 6, 24, 3); ctx.fill(); ctx.fillStyle = '#c8452f'; rr(-6, -20, 12, 6, 2.5); ctx.fill(); ctx.restore(); }
    // hives on their ropes
    for (const h of BMU.hives) { const [x, y, a] = BMU.hiveAt(h, G.time); if (!Cam.see(x, y, 200)) continue; ctx.strokeStyle = '#6b4a30'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(h.x, 104.8 * T + 8); ctx.lineTo(x, y - 20); ctx.stroke(); put(sp('hive', 64, 74, 32, 28, art.hive), x, y, a * 0.8); for (let i = 0; i < 5; i++) { const e = t * (2.4 + i * 0.3) + i * 1.9; ctx.save(); ctx.translate(x + Math.cos(e) * (34 + i * 5), y + Math.sin(e * 1.4) * 24); if (Math.sin(e) > 0) ctx.scale(-1, 1); art.bee(ctx, t + i); ctx.restore(); } }
    if (st.boots === null && Cam.see(BMU.boots.x, BMU.boots.y, 60)) { ctx.fillStyle = 'rgba(255,240,190,0.35)'; circle(BMU.boots.x, BMU.gy - 14, 24 + Math.sin(t * 4) * 2); ctx.fill(); put(sp('boots', 40, 26, 20, 21, art.boots), BMU.boots.x, BMU.gy); }
    if (st.kick) { const [x, y, u] = this.kickAt(st.kick, other(G.players[st.boots])); put(sp('boots', 40, 26, 20, 21, art.boots), x, y, -u * 12.566); }
    // the giant apple
    const a = st.apple; if (Cam.see(a.x, a.y, 90)) { if (a.on === 'hang') { ctx.strokeStyle = '#5b3a24'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a.x + 96, a.y - 40); ctx.quadraticCurveTo(a.x + 40, a.y - 78, a.x + 5, a.y - 36); ctx.stroke(); } const s = sp('big', 84, 96, 42, 56, c => OrchardKit.apple(c, 0, 0, 30, '#e2402c')); put(s, a.x, a.y, a.on === 'hang' ? Math.sin(t * 1.7) * 0.06 : a.a); }
    if (c.mode !== 'sleep' && !(c.mode === 'wake' && c.t < 0.9) && c.mode !== 'gone') this.drawCat(st, t);
    for (const h of st.hang) if (h.on !== 'gone' && Cam.see(h.x, h.y, 60)) { if (h.on === 'hang') { ctx.strokeStyle = '#5b3a24'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(h.x + 26, h.y - 66); ctx.quadraticCurveTo(h.x + 14, h.y - 40, h.x + 2, h.y - 22); ctx.stroke(); } put(sp('hang', 56, 64, 28, 38, c => OrchardKit.apple(c, 0, 0, 19, '#e2402c')), h.x, h.y, h.on === 'hang' ? Math.sin(t * 2 + h.x) * 0.1 : h.a); }
    Pickups.draw();
    // up in the nest: two more chicks, and somebody big and relieved
    if (Cam.see(BMU.nest.x, BMU.nest.y, 420)) { for (const [i, x] of [[0, 96], [1, 138]]) { ctx.save(); ctx.translate(BMU.nest.x + x, BMU.nest.y - 6 - Math.abs(Math.sin(t * 5 + i * 2)) * (st.home ? 12 : 4)); ctx.scale(i ? -1.1 : 1.1, 1.1); art.chick(ctx, t + i, Math.sin(t * 16 + i) * 0.4); ctx.restore(); } if (st.home) { const u = clamp(st.home.t / 1.2, 0, 1), e = 1 - (1 - u) * (1 - u); ctx.save(); ctx.translate(BMU.nest.x + 760 - 568 * e, BMU.nest.y - 3 - 217 * (1 - e)); art.mother(ctx, t, { fly: 1 - e, happy: u >= 1 }); ctx.restore(); } }
  },
  drawSleeper(st, t) {
    const c = st.cat, x = 106.4 * T, y = 108 * T + 3; if (!Cam.see(x, y, 260)) return; const br = 1 + Math.sin(t * 1.7) * 0.022, up = c.mode === 'wake' ? clamp(c.t / 0.5, 0, 1) : c.peek > 0 ? 0.35 * Math.min(1, c.peek * 3) : 0;
    this.put(this.sp('sleep', 340, 172, 170, 156, BMUart.catSleep), x, y, 0, 1, br); ctx.save(); ctx.translate(x - 104, y - 48 - up * 34); ctx.rotate(-0.16 * (1 - up)); ctx.scale(0.62, 0.62); blitSprite(this.sp('head', 280, 260, 140, 156, BMUart.catHead), 0, 0); BMUart.catFace(ctx, { lx: -0.6, ly: -0.9, open: c.mode === 'wake' && c.t > 0.5 ? 0.5 : 0, wide: up, shut: up > 0.2 ? 0 : 1, t }); ctx.restore();
  },
  drawCat(st, t) {
    const c = st.cat, art = BMUart; if (!Cam.see(c.x, c.y + 80, 520)) return; const near = c.mode === 'climb' ? clamp(1 - (c.ly + 0.4) * 1.4, 0, 1) : 1, hurt = c.bonkT > 0 || c.mode === 'fall', arms = c.mode === 'pounce' || c.mode === 'fall' || c.mode === 'wake';
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot); const sway = Math.sin(c.ph) * 0.05;
    art.tail(ctx, 40, 330, 230, t, 36); ctx.save(); ctx.rotate(sway * 0.7); blitSprite(this.sp('body', 330, 370, 165, 8, art.catBody), 0, 46); ctx.restore();
    const paw = this.sp('paw', 72, 220, 36, 48, art.catPaw), bat = c.mode === 'bat' ? Math.sin(clamp(c.t / 0.7, 0, 1) * 3.14) : 0;
    for (const s of [-1, 1]) { const u = Math.sin(c.ph + (s > 0 ? 3.14 : 0)), hit = bat && c.side === s ? bat : 0; ctx.save(); ctx.translate(s * (104 + hit * 60 + (arms ? 10 : 0)), -26 + u * 46 * (arms ? 0.1 : 1) - hit * 120 - (arms ? 76 : 0) + (hurt && !arms ? 30 : 0)); ctx.rotate(s * (0.12 + hit * 0.5) + (hurt ? Math.sin(t * 24) * 0.14 : 0)); blitSprite(paw, 0, 0); ctx.restore(); }
    ctx.rotate(sway + c.lx * 0.1); ctx.translate(c.lx * 14, -Math.abs(Math.sin(c.ph)) * 5); blitSprite(this.sp('head', 280, 260, 140, 156, art.catHead), 0, 0); art.catFace(ctx, { lx: c.lx, ly: c.ly, open: hurt ? 0.8 : c.mode === 'climb' ? near * (0.35 + 0.25 * Math.sin(t * 5)) : c.mode === 'stalk' ? 0 : 0.8, wide: c.mode === 'stalk' ? 1 : 0.45 + 0.4 * near, shut: hurt ? 2 : 0, t }); ctx.restore();
    if (c.bonkT > 0) for (let i = 0; i < 4; i++) { const e = t * 5 + i * 1.57; ctx.save(); ctx.translate(c.x + Math.cos(e) * 86, c.y - 104 + Math.sin(e) * 18); PICKUP_ART.star(ctx, t + i); ctx.restore(); }
  },
  drawTop() {
    const st = G.mst, t = G.clock, art = BMUart; if (!this.sp) return;
    // the boots, on whoever took them, as long as they are in the orchard
    if (st.boots !== null && !st.kick && st.part < 3) { const p = G.players[st.boots]; if (p.alive) { const w = p.grounded && Math.abs(p.vx) > 20 ? Math.sin(p.x * 0.12) * 2.4 : 0; for (const s of [-1, 1]) { ctx.fillStyle = '#4a4f5c'; rr(this.mid(p) + s * 6 - 5.4, p.y + p.h - 9 + s * w * 0.6, 11, 9.4 - Math.abs(w) * 0.3, 3); ctx.fill(); ctx.fillStyle = '#dfe6f2'; rr(this.mid(p) + s * 6 - 4.4, p.y + p.h - 8 + s * w * 0.6, 8, 6, 2); ctx.fill(); } } }
    if (st.buzz && G.players[st.buzz.id].alive) { const p = G.players[st.buzz.id]; for (let i = 0; i < 6; i++) { const e = t * 9 + i * 1.05; ctx.save(); ctx.translate(this.mid(p) + Math.cos(e) * 24, p.y + 4 + Math.sin(e * 1.3) * 16); art.bee(ctx, t + i); ctx.restore(); } }
    const k = st.chick, fl = k.flap > 0.3 || k.on === null ? Math.sin(t * 30) * 0.8 : 0; if (Cam.see(k.x, k.y, 40)) { const f = k.on !== null && G.players[k.on].face < 0 ? -1 : 1; ctx.save(); ctx.translate(k.x, k.y); ctx.scale(f * 1.08, 1.08); art.chick(ctx, t, fl); ctx.restore(); }
    Props.draw('front');
    // the wind of the flight
    if (st.fly && !st.home && st.fly.t < 3.2) { const V = Cam.view(); ctx.strokeStyle = 'rgba(255,250,235,0.35)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; for (let i = 0; i < 16; i++) { const h = hash(i, 9), x = V.x + (h % 1000) / 1000 * V.w, u = ((h >>> 10) % 100 / 100 + t * (1.4 + i % 3 * 0.3)) % 1, y = V.y + u * (V.h + 120) - 60; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 46); ctx.stroke(); } }
  },
  hud() {
    const st = G.mst, ps = G.players, L = G.level; HUD.count(0, c => { c.save(); c.scale(0.95, 0.95); PICKUP_ART.apple(c); c.restore(); }, Pickups.got, Pickups.total);
    const [p, o] = ps; if (!p.alive || !o.alive) return; const hi = this.feet(p) < this.feet(o) ? p : o, lo = other(hi);
    if (hi.onPartner && hi.grounded && st.part < 5) { const x = this.mid(hi); if (st.part <= 1 ? x > 14 * T && x < 17 * T : st.part === 3 && x > 69 * T && x < 71.4 * T) HUD.prompt(hi.id, 'jump', 'Up!'); }
    if (st.apple.on === 'hang' && this.up(hi, 108) && this.mid(hi) < 22 * T && this.feet(lo) > 110 * T) HUD.point(st.apple.x, st.apple.y - 32, { id: hi.id });
    if (st.boots === null && st.part === 2) HUD.point(BMU.boots.x, BMU.gy - 34);
    if (st.boots !== null && G.time - st.bootsT > 0.5 && st.part === 2 && !hi.onPartner && !this.inLane(p) && !this.inLane(o) && this.mid(ps[1 - st.boots]) < BMU.lane[0] * T) HUD.prompt(1 - st.boots, 'jump', 'Hop on top!');
    for (const g of st.pegs) if (!g.open && this.up(hi, g.y / T) && this.feet(hi) > g.y - 40 && this.feet(lo) > g.y + 30 && Math.abs(this.mid(hi) - g.x) < 500) HUD.point(g.x, g.y - 26, { id: hi.id });
    if (st.spring.n === 1 && st.cat.mode === 'sleep') HUD.point(st.spring.m.x + 60, st.spring.m.y, { id: st.spring.m.on[0] ? 1 : 0 });
    if (st.cat.mode === 'stalk' && st.cat.t > 0) for (const q of ps) if (this.mid(q) < BMU.last.x + 60) HUD.point(BMU.last.x + 270, BMU.last.y - 20);
  },
};
