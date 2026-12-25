/* Pip & Bo - 2-1 Brick by Brick (rebuilt Dec 2026): a day on the building site of an old town that is
   put together from big pegged blocks. Bo drives the crane along its rail
   and drops falling-block pieces; Pip crosses the site on whatever they turn into, and knocks away what is in the way.
   1 Wet Concrete        pits to bridge
   2 The Big Wall        steps up a wall, while little nibbler robots chew at them (and eat a heap that shuts the way)
   3 The Wrecking Ball   it smashes across the road; bricks in its way take a hit or two and make it dizzy: hop over then
   4 The Bucket          Pip rides in the crane's bucket over the dock, hops out to let the flood gate down, hops back in
   5 Chomper             a digger with a big mouth comes after Pip: bridge the pits fast, or drop a brick on its head
   6 Topping Out         fly the golden roof (and Pip) to the top of the new town hall
   Bricks are '%' cells with their looks in st.cell. The pictures are in brick-by-brick-art.js, the backdrop is 'blocktown*'
   (js/backdrops/world2-drawn.js). */
'use strict';

const BY = {
  g: 19, rail: 2.4 * T, cabY: 3.4 * T, gy: 19 * T,
  pits: [[26, 35], [46, 60], [200, 208], [215, 224], [231, 242], [250, 262]], // the concrete
  wall: { x0: 80, x1: 95, row: 10 }, ball: [{ x: 112 * T, ph: 0 }, { x: 131 * T, ph: 2.2 }], ballL: 15.4 * T, ballR: 44, ballA: 0.95, ballW: 1.95,
  shaft: [151, 190], towers: [[160, 161, 13], [173, 174, 15]], shutter: [173, 7, 15], plinth: [167, 169, 17],
  hall: [281, 290, 11], roofW: 8 * T,
  masonry: { body: 'rock', cut: 'masonry', cutting: { row: 25, weeds: 0.05, moss: '#6f7d4e', gone: 0.01 }, col: '#b3a68c', col2: '#8d8170', deep: '#3b3436', stone: '#cbbfa4', top: 'slab', grass: '#c4b99e', grass2: '#8f8571' },
  // the falling pieces: cells in an n x n box, and their colour
  kinds: { I: [[[0, 1], [1, 1], [2, 1], [3, 1]], 4, '#6ea5a6'], O: [[[0, 0], [1, 0], [0, 1], [1, 1]], 2, '#dcae58'], T: [[[0, 1], [1, 1], [2, 1], [1, 0]], 3, '#8c5f74'], S: [[[1, 0], [2, 0], [0, 1], [1, 1]], 3, '#7ba27a'], Z: [[[0, 0], [1, 0], [1, 1], [2, 1]], 3, '#b9553f'], L: [[[0, 1], [1, 1], [2, 1], [2, 0]], 3, '#cf8346'], J: [[[0, 0], [0, 1], [1, 1], [2, 1]], 3, '#5c7397'] },
};
POOL_KINDS.concrete = { top: '#cfc8b6', mid: '#a39c8d', deep: '#6a645c', foam: '#e6e0cf', drop: '#b3ab9a', a: 1 };
PICKUP_ART.hexbolt = c => BYart.bolt(c); // ('bolt' is World 27's)

const BY_LAND = Land.make(312, 27, m => {
  const g = BY.g; m.ground(0, 150, g); m.ground(191, 311, g); for (const [a, b] of BY.pits) { m.clear(a, g, b - a + 1, 2); }
  m.put(3, g - 1, '1'); m.put(5, g - 1, '2'); m.fill(BY.wall.x0, BY.wall.row, BY.wall.x1 - BY.wall.x0 + 1, g - BY.wall.row, '#');
  for (const [a, b, y] of BY.towers) m.fill(a, y, b - a + 1, 27 - y, '#'); m.fill(BY.plinth[0], BY.plinth[2], 3, 27 - BY.plinth[2], '#'); m.fill(BY.shutter[0], BY.shutter[1], 2, BY.shutter[2] - BY.shutter[1], '%');
  m.fill(BY.hall[0], BY.hall[2], BY.hall[1] - BY.hall[0] + 1, g - BY.hall[2], '%');
});

(() => {
  const LV = LEVELS.find(l => l.name === 'Brick by Brick');
  for (const k of ['map', 'signs', 'medals', 'switches', 'build']) delete LV[k];
  Object.assign(LV, BY_LAND, {
    mode: 'brickyard', drawn: true, big: true, respawn: 'safe', recordName: 'Brick by Brick 2', ownArt: '%', outfit: 'builders', passPartners: true,
    cam: { zoom: 1.2, min: 0.7, look: 70, pad: [190, 62], y: 0.5, leash: false },
    theme: { scene: 'blocktown', terrain: { base: 'meadow', pure: true, col: '#94694a', col2: '#6f4d38', deep: '#33232a', stone: '#a89a86', grass: '#8d9548', grass2: '#525c30', flowers: ['#efe4c6', '#d9a544'],
      // the old quay on both sides of the dock and the piers in it, and the rampart of the Big Wall, are masons' work
      joint: true, by: [[80, BY.masonry], [96, {}], [144, BY.masonry], [192, {}]] }, water: { top: '#b9c7b2', mid: '#5f7f7c', deep: '#27403f', foam: '#e9ead6' }, look: { day: 1, dayCol: '#fff3dc', sunCol: '#ffe9b0', rays: 0.24, mist: 0.05, bloom: 0.2 } },
    music: 'blocks',
    tip: 'Bo drives the crane and drops bricks. Pip crosses the building site on them!',
    jobs: {
      runner: { title: 'Builder', legend: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>S</kbd> hammer', howTo: ['Cross on the bricks your partner drops', 'The hammer knocks bricks away'] },
      crane: { title: 'Crane driver', legend: '<kbd>A</kbd><kbd>D</kbd> drive <kbd>W</kbd> turn it <kbd>S</kbd> drop it', howTo: ['Drop bricks where your partner needs them', 'Not on their head!'] },
    },
    job: ['runner', 'crane'],
    signs: [
      { x: 5 * T, y: BY.gy, text: 'Crane this way', post: true, size: 15 }, { x: 21.6 * T, y: BY.gy, text: 'Fresh concrete\nDo not swim', post: true }, { x: 64.4 * T, y: BY.gy, text: 'Watch out for\nnibblers', post: true },
      { x: 100.6 * T, y: BY.gy, text: 'Wrecking ball!\nWhen it bounces, hop over', post: true }, { x: 147.9 * T, y: BY.gy, text: 'Bucket stop', post: true, size: 16 }, { x: 195.2 * T, y: BY.gy, text: 'Do not feed\nthe digger', post: true }, { x: 267.2 * T, y: BY.gy, text: 'New town hall\nNeeds a roof', post: true },
    ],
  });
})();
if (typeof defineOutfit === 'function') defineOutfit('builders', {
  pip: [['hardhat', { col: '#ffd23e' }], ['vest', { col: '#d8f04a' }], ['belt', { col: '#7a4a2c' }]],
  bo: [['hardhat', { col: '#ffffff' }], ['overalls', { col: '#ff8a2e', pocket: true }]],
});

Object.assign(Sfx.extra, {
  byThud() { this.tone(110, 0.16, 'triangle', 0.13, 60); this.noise(0.09, { f: 700, to: 200, vol: 0.07 }); this.tone(330, 0.04, 'square', 0.02, 220); },
  byDrop() { this.noise(0.1, { f: 2400, to: 900, vol: 0.035 }); this.tone(520, 0.05, 'square', 0.025, 380); },
  byTurn() { this.tone(660, 0.045, 'square', 0.028, 880); },
  byNew() { this.tone(300, 0.05, 'triangle', 0.035, 420); },
  byMotor() { this.tone(82, 0.16, 'sawtooth', 0.012, 90); },
  byHammer() { this.tone(900, 0.035, 'square', 0.04, 500); this.noise(0.04, { f: 3000, to: 1200, vol: 0.05 }); },
  byBreak() { this.noise(0.18, { f: 1800, to: 500, vol: 0.09 }); this.tone(260, 0.08, 'square', 0.04, 120); },
  byBall() { this.tone(70, 0.4, 'sawtooth', 0.12, 38); this.noise(0.28, { f: 900, to: 120, vol: 0.14 }); },
  byWhoosh() { this.noise(0.4, { f: 260, to: 900, vol: 0.035 }); },
  byClang() { this.tone(420, 0.35, 'triangle', 0.08, 400); this.tone(1130, 0.25, 'sine', 0.05, 1100); },
  byButton() { this.tone(500, 0.06, 'square', 0.05); this.tone(750, 0.12, 'square', 0.05, 750, 0.07); },
  byShutter() { this.noise(0.8, { f: 700, to: 300, vol: 0.06 }); this.tone(140, 0.7, 'sawtooth', 0.03, 60); },
  byRoar() { this.tone(92, 0.7, 'sawtooth', 0.13, 48); this.tone(138, 0.6, 'square', 0.05, 66, 0.04); this.noise(0.6, { f: 700, to: 160, vol: 0.12 }); },
  byChomp() { this.tone(180, 0.07, 'square', 0.08, 70); this.noise(0.08, { f: 1500, to: 400, vol: 0.1 }); this.tone(120, 0.08, 'square', 0.07, 60, 0.12); },
  byEngine() { this.tone(56, 0.14, 'sawtooth', 0.035, 50); this.noise(0.08, { f: 260, to: 160, vol: 0.02 }); },
  byGlub() { for (let i = 0; i < 4; i++) this.tone(220 - i * 26, 0.12, 'sine', 0.07, 120 - i * 14, i * 0.17); },
  bySqueak() { this.tone(1500, 0.07, 'square', 0.03, 600); this.tone(800, 0.1, 'triangle', 0.05, 200, 0.05); },
  byFire() { this.noise(0.35, { f: 2600, to: 300, vol: 0.09 }); this.tone(1200, 0.3, 'triangle', 0.03, 300); },
});

/* ---------- rules ---------- */
MODES.brickyard = {
  medals: { bronze: 'The golden roof is on', goals: [{ key: 'time', gold: 150, silver: 240 }, { key: 'bolts', gold: 34, silver: 20, more: true, word: 'bolt' }, { key: 'falls', gold: 3, silver: 8, word: 'accident' }] },
  medalValues() { return { bolts: Pickups.got }; },
  stats() { return [['Golden bolts', Pickups.got + ' of ' + Pickups.total], ['Bricks dropped', String(G.mst.dropped)]]; },
  mid: p => p.x + p.w / 2, feet: p => p.y + p.h,
  key: (x, y) => y * 1000 + x,
  get run() { return G.players[0]; }, get drv() { return G.players[1]; },

  setup(st) {
    Object.assign(st, {
      part: 0, t: 0, eve: 0, cell: {}, fall: [], dropped: 0, zone: 'blocks',
      cab: { x: 9 * T, y: BY.gy - 8, v: 0, in: false, up: 0, sw: 0, sv: 0 }, piece: null, next: 'O', bag: [], wait: 0.6, prev: {},
      balls: BY.ball.map(b => ({ x0: b.x, ph: b.ph, x: b.x, y: 0, hot: 0, cd: 0, dizzy: 0 })), nibs: [], nibT: 3, jam: 0, jamT: 0, far: 0, box: 0, out: null, ham: 0, hamCd: 0,
      bucket: { m: Movers.add({ kind: 'bucket', x: 0, y: 0, w: 104, h: 12, off: true }), y: 8 * T, on: false, k: 0 }, gate: 0, pressed: false,
      dig: { mode: 'under', x: 184 * T, y: 30 * T, t: 0, jaw: 0, stun: 0, sink: 0, v: 0, kind: 0, pit: 2 }, roof: { m: Movers.add({ kind: 'roof', x: 274.6 * T - 80, y: BY.gy - 89, w: 160, h: 12, off: true }), on: false, done: 0, y: 0 }, fire: 0,
    });
    st.next = this.deal(st); const L = (n, x0, y0, x1, y1, up) => Pickups.line('hexbolt', n, x0 * T, y0 * T, x1 * T, y1 * T, up);
    L(3, 28, 17.4, 33.5, 17.4, 50); L(5, 48, 17.4, 58.5, 17.4, 60); L(3, 71, 14.4, 77, 11.6, 0); L(4, 84, 8.8, 92, 8.8, 0); L(2, 105, 16.6, 119, 16.6, 0); L(2, 124.6, 16.6, 138, 16.6, 0); L(4, 154, 14, 160.8, 10.4, 30); L(3, 164, 13.4, 168.4, 15.4, 0); L(4, 172, 10.4, 184, 13, 40); for (const [a, b] of BY.pits.slice(2)) L(3, a + 2, 17.2, b - 1, 17.2, 40);
    for (const x of [30, 53, 74, 88, 112, 131, 147, 210, 236, 256]) Pickups.add('hexbolt', x * T, BY.cabY + 34, { only: 1, r: 26 });
    for (const [a, b] of BY.pits) Pools.add({ kind: 'concrete', x: a * T - 3, y: (BY.g + 1) * T + 9, w: (b - a + 1) * T + 6, h: T + 10 }); Pools.add({ x: 151 * T - 3, y: 24 * T, w: 40 * T + 6, h: 120 });
    Cam.lock({ x: 0, y: 12, w: 312 * T, h: 27 * T - 12 }); this.dress();
  },
  deal(st) { if (!st.bag.length) { st.bag = ['I', 'O', 'T', 'L', 'J', 'O', 'I', 'L', 'S', 'T', 'J']; for (let i = st.bag.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [st.bag[i], st.bag[j]] = [st.bag[j], st.bag[i]]; } } return st.bag.pop(); },

  // the site: what stands in the yard, on the quay, in the dock. Everything has its foot on the ground (or in the water)
  dress() {
    const gy = BY.gy, top = BY.wall.row * T, K = TownKit, A = BYart, P = (l, x, y, box, key, paint, o) => Props.add(l, x * T, y, box, 'by' + key, paint, o), far = (x, y, box, key, air, fn) => P('back', x, y, box, key, c => DrawnKit.at(air, () => fn(Quill.raw(c)))());
    const thing = (x, s, key, fn, y = gy + 3) => far(x, y, [-s * 1.4, -s * 1.5, s * 1.4, 7], key, 0, fn), stack = (x, s, col, n, y) => thing(x, s, 'stk' + s + col + n, c => K.brickStack(c, 0, 0, s, col, n), y), lamp = (x, y = gy) => P('mid', x, y + 1, [-6, -56, 22, 4], 'lant', c => A.lantern(c));
    // the masts that carry the crane's runway: on the ground, on the rampart, and one on a pier of its own in the dock
    for (const x of [14.6, 40, 68, 93, 114.8, 144.6, 170, 198.4, 212, 228, 246, 274.6, 300]) { const deep = x === 170 ? 132 : 0, y = deep ? 27 * T - deep : x === 93 ? top + 4 : gy + 4, h = Math.round(y - BY.rail); P('back', x, y, [-68, -h - 4, 68, deep + 8], 'mast' + h + 'd' + deep, c => A.pylon(c, h, deep)); }
    // houses, done and half done, on the other side of the road
    const house = (x, w, h, o, n) => far(x, gy + 3, [-w * 0.86, -h - w * 1.1, w * 0.62, 8], 'hs' + n + w + 'x' + h, 0.1, c => K.building(c, 0, 0, w, h, o, n)), works = (x, w, h, o, n, y = gy + 3) => far(x, y, [-w * 0.78, -h - w * 0.5, w * 0.66, 8], 'wk' + n + w + 'x' + h, 0.1, c => K.works(c, 0, 0, w, h, o, n)), iron = (x, w, h, n, y = gy + 3) => far(x, y, [-w * 0.66, -h - 70, w * 0.62, 8], 'fr' + n + w + 'x' + h, 0.1, c => K.skeleton(c, 0, 0, w, h, {}, n));
    house(1, 144, 240, { roof: 'steps', kind: 'brick', wall: '#a9604a', arch: 1, shop: '#4f7a72', lit: 0.06 }, 4); iron(43, 130, 210, 5); works(62.6, 150, 250, { wall: '#a9684e' }, 8); iron(86.4, 200, 104, 7, top + 3); house(148, 118, 284, { roof: 'mansard', kind: 'render', wall: '#d8c7a4', shutter: '#5b7a72', lit: 0.05 }, 5); iron(210.4, 140, 224, 11); works(227, 130, 236, { wall: '#b98a62' }, 9); house(303.4, 170, 268, { roof: 'dome', kind: 'stone', wall: '#cdb98f', shop: '#a8503f', lit: 0.2 }, 6); house(309.4, 130, 220, { roof: 'steps', kind: 'brick', wall: '#9a5546', arch: 1, lit: 0.2 }, 7);
    // trees that were there before
    const tree = (x, s, kind, n) => far(x, gy + 3, [-s * 0.62, -s * 1.12, s * 0.62, 7], 'tr' + kind + s + n, 0, c => K.topiary(c, 0, 0, s, { leaf: ['#66803f', '#738a45', '#5a7640'][n % 3], trunk: '#5f4836' }, kind, n)); tree(37.4, 150, 'free', 4); tree(76.6, 108, 'box', 2); tree(107.2, 170, 'free', 5); tree(193, 128, 'tiers', 8); tree(244.2, 160, 'free', 10); tree(264.4, 116, 'ball', 11); tree(293.4, 150, 'box', 12); tree(297, 116, 'cone', 13);
    // the yard: heaps, timber, pipes, blocks waiting, a mixer or two
    const heap = (x, s, col, n) => thing(x, s, 'hp' + s + col, c => K.heap(c, 0, 0, s, col, n, { spade: 1 })), pipes = (x, r) => thing(x, r * 4, 'pp' + r, c => K.pipes(c, 0, 0, r)), timber = (x, s, n) => thing(x, s, 'tm' + s + n, c => K.timber(c, 0, 0, s, n)), mixer = x => P('back', x, gy + 3, [-46, -92, 48, 6], 'mixer', c => A.mixer(c)), hut = (x, s, col, n) => thing(x, s, 'hut' + s + n, c => K.hut(c, 0, 0, s, col, n)), barrow = x => thing(x, 58, 'brw', c => K.barrow(c, 0, 0, 58)), rail = (x, y) => P('mid', x, y || gy + 1, [-40, -44, 40, 4], 'trst', c => DrawnKit.pure(() => K.trestle(Quill.raw(c), 0, 0, 52))());
    mixer(18.2); stack(24.4, 40, '#dcae58', 2); pipes(43.6, 15); timber(73, 52, 3); stack(82.6, 46, '#b9553f', 3, top + 3); barrow(89.6); Props.list[Props.list.length - 1].y = top + 3; rail(78.8 + 2.2, top + 1); hut(130.6, 96, '#74857a', 3); heap(126.6, 58, '#c9a56c', 2); stack(111.4, 44, '#5c7397', 4); pipes(134.8, 14); barrow(149 - 5.6); stack(194, 40, '#cf8346', 5); mixer(247.6); timber(226.2, 46, 6); stack(214, 36, '#7ba27a', 7); heap(268.9, 40, '#9d968a', 4);
    for (const x of [25.2, 36.3, 45.3, 61.3, 199.4, 209.3, 214.4, 225.3, 230.4, 243.3, 249.4, 263.3]) lamp(x);
    // the two wrecking cranes stand behind the road, their booms hold the balls
    for (const b of BY.ball) P('back', b.x / T, 2 * T, [-24, -14, 372, gy - 2 * T + 12], 'wreck', c => A.wrecker(c, gy + 3 - 2 * T, 1));
    // pits: boards behind the concrete, a timber lip on both sides
    for (const [a, b] of BY.pits) { const w = (b - a + 1) * T; P('back', a, gy, [-6, -2, w + 6, 2 * T + 8], 'form' + w, c => A.formwork(c, w, 2 * T + 6, w % 7)); P('mid', a, gy, [-34, -14, w + 34, 2 * T + 6], 'lip' + w, c => A.lip(c, w)); P('front', a, gy, [-6, 74, w + 6, 92], 'bed' + w, c => A.bed(c, w)); }
    // the dock
    const [q0, q1] = BY.shaft, n = 4, w = (q1 - q0 + 1) * T / n; for (let k = 0; k < n; k++) P('back', q0 + k * w / T, gy, [-20, -26, w + (k === n - 1 ? 2 : 0), 8 * T], 'quay' + k, c => A.quay(c, w, 8 * T, k, 5 * T)); P('back', q1 + 1, gy, [-20, -26, 20, 8 * T], 'quayend', c => { c.save(); c.beginPath(); c.rect(-20, -30, 20, 9 * T); c.clip(); A.quay(c, 40, 8 * T, 4, 5 * T); c.restore(); });
    for (const [x, d] of [[155.6, 1], [181.4, -1]]) P('back', x, 24 * T + 2, [-60, -44, 60, 14], 'boat' + d, (c, t) => { const sp = artSprite('byboat', 120, 60, 60, 44, z => A.boat(z)); c.save(); c.translate(0, Math.sin(t * 1.3 + x) * 2); c.rotate(Math.sin(t * 0.9 + x) * 0.03); c.scale(d, 1); blitSprite(sp, 0, 0); c.restore(); }, { live: true });
    const [s0, y0, y1] = BY.shutter; P('mid', s0 + 1, y1 * T, [-62, -(y1 - y0) * T - 60, 62, 12], 'gfr', c => { A.gateFrame(c, (y1 - y0) * T); DrawnKit.pure(() => TownKit.cornice(Quill.raw(c), -42, 42, -2, 9, '#c4b99e', { dentils: 0 }))(); });
    // the hall, its flags, the trestles the roof waits on
    P('mid', BY.hall[0], BY.hall[2] * T, [-16, -12, 316, (BY.g - BY.hall[2]) * T + 8], 'hall', c => A.hall(c)); P('back', 274.6, gy + 1, [-140, -20, 140, 8], 'bear', c => A.bearers(c));
    for (const x of [279.8, 291.9]) { P('mid', x, gy + 1, [-14, -94, 14, 6], 'bpole', c => A.flagpole(c)); P('mid', x, gy, [-4, -90, 40, -40], 'bflag', (c, t) => { for (let i = 0; i < 11; i++) { c.fillStyle = i % 4 < 2 ? '#c98f36' : '#4f7a72'; c.fillRect(2 + i * 3, -80 + Math.sin(t * 4 + i * 0.55) * (0.6 + i * 0.22), 3.4, 24 - Math.max(0, i - 8) * 5); } }, { live: true }); }
  },

  // ---------- bricks
  solid(x, y) { return y >= 27 || x < 0 || x >= 312 || (y >= 0 && G.level.grid[y][x] !== '.' && G.level.grid[y][x] !== '1' && G.level.grid[y][x] !== '2'); },
  fits(cells, x, y) { return cells.every(([a, b]) => !this.solid(x + a, y + b)); },
  turned(cells, n) { return cells.map(([a, b]) => [n - 1 - b, a]); },
  land(cells, x, y) { let r = y; while (r < 27 && this.fits(cells, x, r + 1)) r++; return r; },
  // where a brick comes to rest: one that would hang over the edge of the Big Wall slides off and comes down beside it: [column, row]
  rest(cells, x, y) {
    const r = this.land(cells, x, y), e = BY.wall.x0, over = cells.filter(([a]) => x + a < e); if (x < e - 4 || !over.length || over.length === cells.length || over.some(([a, b]) => this.solid(x + a, r + b + 1))) return [x, r];
    const k = Math.max(...cells.map(c => c[0])) + x - e + 1; return this.fits(cells, x - k, r) ? [x - k, this.land(cells, x - k, r)] : [x, r];
  },
  put(st, q) {
    const has = (a, b) => q.cells.some(c => c[0] === a && c[1] === b); q.id = st.dropped;
    for (const [a, b] of q.cells) { const x = q.x + a, y = q.row + b; if (y < 0) continue; G.level.grid[y][x] = '%'; st.cell[this.key(x, y)] = { col: q.col, m: (has(a, b - 1) ? 1 : 0) | (has(a + 1, b) ? 2 : 0) | (has(a, b + 1) ? 4 : 0) | (has(a - 1, b) ? 8 : 0), hp: 2, off: 0, id: q.id }; FX.dust((x + 0.5) * T, (y + 1) * T, 0, 2); }
    Sfx.play('byThud'); fxShake(0.12); Cam.kick(0, 4);
    for (const p of Pools.list) if (p.kind === 'concrete' && q.x * T < p.x + p.w && (q.x + 3) * T > p.x && (q.row + 3) * T > p.y) Pools.splash((q.x + 1.5) * T, p, 1.1);
  },
  // knock one cell: it cracks, then goes, and what stood on it drops down a step
  hit(st, x, y, n = 1) {
    const k = this.key(x, y), q = st.cell[k]; if (!q) return false; q.hp -= n; FX.shards((x + 0.5) * T, (y + 0.5) * T, 5, [q.col, Brush.lite(q.col, 0.5)], 160); if (q.hp > 0) { q.shake = 0.25; Sfx.play('crack'); return true; }
    delete st.cell[k]; G.level.grid[y][x] = '.'; FX.shards((x + 0.5) * T, (y + 0.5) * T, 14, [q.col, Brush.lite(q.col, 0.5), Brush.dark(q.col, 0.3)], 280); Sfx.play('byBreak');
    for (const [dx, dy, bit] of [[0, -1, 4], [1, 0, 8], [0, 1, 1], [-1, 0, 2]]) { const o = st.cell[this.key(x + dx, y + dy)]; if (o && o.id === q.id) o.m &= ~bit; }
    this.settle(st, x); this.loose(st, x); return true;
  },
  // a piece near column x that nothing holds up any more comes down too
  loose(st, x) {
    for (let k = 0; k < 6; k++) {
      const held = {}, cols = {}; for (let a = x - 5; a <= x + 5; a++) for (let r = 0; r < 27; r++) { const o = st.cell[this.key(a, r)]; if (!o) continue; (cols[o.id] = cols[o.id] || new Set()).add(a); const u = st.cell[this.key(a, r + 1)]; if (r === 26 || (u ? u.id !== o.id : this.solid(a, r + 1))) held[o.id] = true; }
      const id = Object.keys(cols).find(i => !held[i]); if (!id) return; for (const a of cols[id]) this.settle(st, a);
    }
  },
  // a brick that comes down on the builder breaks on the hard hat (nobody ends up inside one)
  hardHat(st) {
    const p = this.run; if (!p.alive) return; for (let y = Math.floor((p.y + 5) / T); y <= Math.floor((p.y + p.h - 5) / T); y++) for (let x = Math.floor((p.x + 5) / T); x <= Math.floor((p.x + p.w - 5) / T); x++) if (st.cell[this.key(x, y)]) { this.hit(st, x, y, 9); FX.word('Bonk!', this.mid(p), p.y - 30, '#ffe08a', 20); fxShake(0.1); return; }
  },
  // everything in this column drops as far as it can
  settle(st, x) {
    let free = 26; for (let r = 26; r >= 0; r--) { const k = this.key(x, r), o = st.cell[k]; if (!o) { if (this.solid(x, r)) free = r - 1; continue; } if (free > r) { const n = free - r; delete st.cell[k]; G.level.grid[r][x] = '.'; st.cell[this.key(x, free)] = o; G.level.grid[free][x] = '%'; o.off -= n * T; o.id = -1 - x; o.m &= 5; const l = st.cell[this.key(x - 1, r)], e = st.cell[this.key(x + 1, r)]; if (l) l.m &= ~2; if (e) e.m &= ~8; if (!st.cell[this.key(x, free - 1)] || free === 0) o.m &= ~1; const under = st.cell[this.key(x, free + 1)]; if (!under || under.id !== o.id) o.m &= ~4; } free--; }
    for (let r = 26; r > 0; r--) { const o = st.cell[this.key(x, r)], u = st.cell[this.key(x, r - 1)]; if (o && !u) o.m &= ~1; if (u && !o) u.m &= ~4; }
    return true;
  },

  // ---------- the crane
  craneStep(st, dt) {
    const c = st.cab, d = this.drv, r = this.run, i = d.input, pr = st.prev; if (!d.alive) return;
    if (!c.in) { if (Math.abs(this.mid(d) - c.x) < 20 && d.grounded) { c.in = true; Sfx.play('byMotor'); FX.word('All aboard!', c.x, c.y - 100, '#ffe08a', 20); } return; }
    c.up = Math.min(1, c.up + dt * 0.75); const e = c.up * c.up * (3 - 2 * c.up); c.y = BY.gy - 8 + (BY.cabY + 40 - BY.gy + 8) * e;
    const edge = i.jump && !pr.jump, dn = i.down && !pr.down, B = st.bucket, lift = st.zone === 'bucket' && B.on || st.zone === 'roof' && st.roof.on; st.prev = { jump: i.jump, down: i.down };
    if (c.up >= 1) {
      const want = (i.right ? 1 : 0) - (i.left ? 1 : 0), top = lift ? 200 : 330; c.v += clamp(want * top - c.v, -1500 * dt, 1500 * dt); if (Math.abs(c.v) > 60) { st.mot = (st.mot || 0) - dt; if (st.mot <= 0) { st.mot = 0.15; Sfx.play('byMotor'); } }
      const rx = this.mid(r), was = c.x, a = clamp(st.zone === 'bucket' && B.on ? 143 * T : rx - 11 * T, 3 * T, 309 * T), b = st.zone === 'bucket' && B.on ? 194 * T : clamp(rx + 17 * T, 3 * T, 309 * T); c.x += c.v * dt; if (c.x < a) { c.x = Math.min(a, c.x + 420 * dt); c.v = Math.max(c.v, 0); } if (c.x > b) { c.x = Math.max(b, c.x - 420 * dt); c.v = Math.min(c.v, 0); } c.rv = (c.x - was) / dt;
    }
    const acc = (c.rv || 0) - (c.lv || 0); c.lv = c.rv || 0; c.sv += (-c.sw * 60 - c.sv * 3.2) * dt - acc * 0.0022; c.sw = clamp(c.sw + c.sv * dt, -0.5, 0.5);
    d.x = c.x - d.w / 2; d.y = c.y - 24 - d.h; d.vx = d.vy = 0; d.face = r.x > d.x ? 1 : -1; d.grounded = false; d.coyote = 0; d.jumpBuf = 0; d.pendingJump = false; heroPose(d.id, 'sit');
    Cam.lead = { x: c.x, y: 1.3 * T }; if (c.up < 1) return;
    // what hangs on the hook
    if (st.zone === 'blocks') {
      if (!st.piece) { st.wait -= dt; if (st.wait <= 0) { const k = BY.kinds[st.next]; st.piece = { kind: st.next, cells: k[0].map(q => q.slice()), n: k[1], col: k[2], a: 0 }; st.next = this.deal(st); Sfx.play('byNew'); } }
      const q = st.piece; if (q) {
        q.a = Math.min(1, q.a + dt * 5); q.spin = Math.max(0, (q.spin || 0) - dt * 9); if (edge) { q.cells = this.turned(q.cells, q.n); q.spin = 1; Sfx.play('byTurn'); }
        const col = this.colOf(st); q.x = col; q.top = Math.round((c.y + 62) / T); q.fit = this.fits(q.cells, col, q.top) && !q.cells.some(([a]) => col + a > 265 && col + a < 293); /* (not where the roof waits, nor on the hall) */ q.row = null; if (q.fit) [q.x, q.row] = this.rest(q.cells, col, q.top);
        if (dn && q.a >= 1) { if (q.fit) { st.fall.push({ cells: q.cells, n: q.n, col: q.col, x: col, y: c.y + 62, v: 260, row: 0 }); st.piece = null; st.wait = st.part === 5 ? 0.28 : 0.5; st.dropped++; Sfx.play('byDrop'); } else { q.no = 0.3; Sfx.play('bonk'); } }
        if (q.no) q.no = Math.max(0, q.no - dt);
      }
    } else if (st.piece) { st.piece = null; st.wait = 0.3; }
    if (st.zone === 'bucket') this.bucketStep(st, dt, i); if (st.zone === 'roof') this.roofStep(st, dt, i);
  },
  colOf(st) { const q = st.piece, xs = q.cells.map(c => c[0]), a = Math.min(...xs), b = Math.max(...xs); return Math.round(st.cab.x / T - (a + b + 1) / 2); },
  fallStep(st, dt) {
    const r = this.run; st.fall = st.fall.filter(q => {
      if (q.ox) { q.ox = Math.max(0, q.ox - 260 * dt); return true; } // (sliding off the wall)
      q.v = Math.min(980, q.v + 2300 * dt); const ny = q.y + q.v * dt; let row = Math.floor(ny / T);
      // onto the digger's head
      const D = st.dig; if (D.mode === 'chase' && q.cells.some(([a, b]) => (q.x + a + 0.5) * T > D.x - 120 && (q.x + a + 0.5) * T < D.x + 150 && ny + (b + 1) * T > D.y - 176)) { D.stun = 1.7; D.v = 0; Sfx.play('byClang'); fxShake(0.3); FX.word('BONK!', D.x + 60, D.y - 230, '#ffe08a', 28); FX.shards((q.x + 1) * T, D.y - 180, 24, [q.col, '#fff'], 320); return false; }
      if (!this.fits(q.cells, q.x, row + 1)) { let y = row; while (y > 0 && !this.fits(q.cells, q.x, y)) y--; const [nx] = this.rest(q.cells, q.x, y); if (nx !== q.x) { q.ox = (q.x - nx) * T; q.x = nx; q.y = y * T; q.v = 120; Sfx.play('byThud'); return true; } q.row = y; const hitR = r.alive && q.cells.some(([a, b]) => rectHit(r, (q.x + a) * T + 2, (y + b) * T + 2, T - 4, T - 4)); if (hitR) this.squash(st, r); this.put(st, q); return false; }
      q.y = ny; if (r.alive && q.cells.some(([a, b]) => rectHit(r, (q.x + a) * T + 5, ny + b * T + 5, T - 10, T - 10))) { if (r.grounded) this.squash(st, r); else { r.vy = Math.max(r.vy, q.v * 0.8); } }
      return true;
    });
    for (const k in st.cell) { const q = st.cell[k]; if (q.off < 0) { q.fv = (q.fv || 0) + 1500 * dt; q.off = Math.min(0, q.off + q.fv * dt); if (!q.off) q.fv = 0; } if (q.shake) q.shake = Math.max(0, q.shake - dt); }
  },
  squash(st, p) { Sfx.play('squash', p.id); FX.word('SQUASH!', this.mid(p), p.y - 26, '#ffb3a0', 26); const f = this.feet(p); kill(p); st.flat = { x: this.mid(p), y: f, t: 0.75 }; },

  // ---------- the hammer
  hammerStep(st, dt) {
    const p = this.run; st.hamCd -= dt; st.ham = Math.max(0, st.ham - dt * 4.5); if (!p.alive || !p.input.down || st.hamCd > 0 || p.stun > 0 || st.bucket.m.on[0]) return; st.hamCd = 0.3; st.ham = 1; const f = p.face, cx = this.mid(p), row = Math.floor((p.y + 13) / T);
    const x = Math.floor((cx + f * 26) / T), spots = [[x, row], [x, row - 1], [Math.floor(cx / T), row + 1]]; for (const [a, b] of spots) if (st.cell[this.key(a, b)]) { this.hit(st, a, b); Sfx.play('byHammer'); FX.hit((a + 0.5) * T - f * 12, (b + 0.5) * T, { k: 0.45, col: '#fff3c0' }); return; }
    const n = st.nibs.find(n => !n.feast && Math.abs(n.x - cx - f * 24) < 34 && Math.abs(n.y - this.feet(p)) < 30); if (n) this.pop(st, n); Sfx.play('whoosh');
  },
  pop(st, n) { n.dead = 1; Sfx.play('bySqueak'); FX.smoke(n.x, n.y - 14, 7, 'rgba(220,255,240,0.8)', 14); FX.shards(n.x, n.y - 16, 12, ['#2fa58c', '#a5f2d6', '#ffffff'], 240); FX.word('Pop!', n.x, n.y - 44, '#a5f2d6', 18); },
  nibStep(st, dt) {
    const r = this.run, x = this.mid(r); if (st.part === 2) { st.nibT -= dt; if (st.nibT <= 0 && !st.nibs.length && x < 80 * T) { const near = Object.keys(st.cell).some(k => { const c = k % 1000; return c > 64 && c < 80; }); st.nibT = 9; if (near) { st.nibs.push({ x: 62.4 * T, y: BY.gy, v: 1, bite: 0, t: 0 }); FX.dust(62.4 * T, BY.gy, 0, 8); Sfx.play('bySqueak'); } } }
    this.jamStep(st, dt); st.nibs = st.nibs.filter(n => {
      n.t += dt; if (n.feast) return this.eatStep(st, n, dt); const c = Math.floor((n.x + 16) / T), row = BY.g - 1, wall = st.cell[this.key(c, row)]; if (r.alive && Math.abs(x - n.x) < 25) { const f = this.feet(r); if (r.vy > 60 && f > n.y - 34 && f < n.y - 8) { r.vy = -430; r.grounded = false; this.pop(st, n); return false; } if (f > n.y - 20 && !r.stun && r.grounded) { r.vx = Math.sign(x - n.x || 1) * 230; r.vy = -190; r.stun = 0.25; Sfx.play('bonk'); FX.word('Nip!', x, r.y - 14, '#a5f2d6', 16); } }
      if (n.dead) return false; if (wall) { n.bite += dt; if (n.bite > 1.5) { n.bite = 0; n.ate = (n.ate || 0) + 1; this.hit(st, c, row, 2); Sfx.play('byChomp'); if (n.ate > 1) { FX.word('Burp!', n.x, n.y - 44, '#a5f2d6', 18); FX.smoke(n.x, n.y - 14, 5, 'rgba(220,255,240,0.7)', 12); return false; } } } else { n.bite = 0; n.x += 52 * dt; } return n.x < 79 * T;
    });
  },
  // ----- a heap that shuts the way. Bricks can't be taken back, so a crane driver who misses now and then could pile them up until
  // nobody gets any further. After a while a swarm of nibblers eats the heap: down to steps at the wall, down to two bricks at the first pits.
  stepsAt(x) { const o = G.mst.out; return o && o.x === x ? o.h : x > 79 ? 9 : x < 62 ? 2 : x < 72 ? 1 : 7 - 2 * Math.floor((79 - x) / 2); }, // how high each column may stay
  highAt(x) { let y = 2; while (y < 27 && !this.solid(x, y)) y++; return BY.g - y; },
  tooHigh(st) { const L = []; for (let x = st.part === 1 ? 16 : 62; x < (st.part === 1 ? 62 : 84); x++) if (this.highAt(x) > this.stepsAt(x)) L.push(x); return L; },
  // the columns (from 61 on) a person can get to from column c: 3 bricks up at a time, less over a gap
  reach(c) {
    const a = 61, H = [], q = [c - a], seen = {}; for (let x = a; x <= 80; x++) H.push(this.highAt(x)); seen[q[0]] = true;
    while (q.length) { const i = q.shift(); for (const d of [1, -1]) for (let k = 1; k < 4; k++) { const j = i + d * k; if (H[j] === undefined) break; if (!seen[j] && H[j] - H[i] <= 4 - k) { seen[j] = true; q.push(j); } if (H[j] >= H[i]) break; } } return seen;
  },
  // is there a way up the wall from where the builder stands (or, when they are in a hole under the bricks, from the ground in front)?
  wayUp() { const r = this.run, c = Math.floor(this.mid(r) / T); return !!this.reach(c > 60 && c < 81 && Math.abs((BY.g - this.highAt(c)) * T - this.feet(r)) < 8 ? c : 61)[19]; },
  jamStep(st, dt) {
    const r = this.run, x = this.mid(r), one = st.part === 1; if (!one && st.part !== 2 || !one && r.grounded && x > 80 * T) { st.jam = 0; return; } if ((st.jamT -= dt) > 0) return; st.jamT = 0.5; if (st.nibs.some(n => n.feast)) return;
    if (one && r.grounded && x > st.far + 2 * T) { st.far = x; st.jam = 0; } if (!one && st.far) st.far = st.jam = 0; st.jam += !one && this.wayUp() ? 0.2 : 0.5; st.out = null;
    // in a hole between high bricks for long, and no hammer: the brick beside them goes down to a step
    const c = Math.floor(x / T), h = this.highAt(c); st.box = !one && r.alive && c > 61 && c < 80 && this.feet(r) < (BY.g - h) * T + 8 && Object.keys(this.reach(c)).length < 4 ? st.box + 0.5 : 0; if (st.box > 14) { st.box = 0; st.out = { x: c - 1, h: h + 2 }; st.jam = 99; }
    if (st.jam > 45 && (st.out || this.tooHigh(st).reduce((n, x) => n + this.highAt(x) - this.stepsAt(x), 0) > 4)) { st.jam = 15; const x0 = one ? Math.max(8 * T, Math.min(Cam.view().x - 30, x - 8 * T)) : 62.2 * T; for (let i = 0; i < (st.out ? 3 : 6); i++) st.nibs.push({ x: x0 - i * 1.1 * T, y: BY.gy, v: 1, bite: 0, t: 0, a: 0, d: 1, feast: true, full: i % 3 === 0 }); Sfx.play('bySqueak'); HUD.say(st.out ? 'Walled in! The nibblers eat a way out' : 'Too many bricks! Here come the hungry nibblers', 4); }
  },
  // one of the swarm (light enough for wet concrete): up and over the bricks to a column that is too high, and brick by brick down with it
  eatStep(st, n, dt) {
    const top = x => (BY.g - Math.max(0, this.highAt(x))) * T; if (n.c === undefined || this.highAt(n.c) <= this.stepsAt(n.c)) { const L = this.tooHigh(st), free = L.filter(x => !st.nibs.some(o => o !== n && o.c === x)), near = (free.length ? free : L).sort((a, b) => Math.abs(a * T - n.x) - Math.abs(b * T - n.x)); n.c = near[0]; }
    if (n.c === undefined || n.t > 24) { if (n.full) FX.word('Burp!', n.x, n.y - 44, '#a5f2d6', 18); FX.smoke(n.x, n.y - 14, 5, 'rgba(220,255,240,0.7)', 12); Sfx.play('bySqueak'); return false; }
    const d = (n.c + 0.5) * T - n.x, here = Math.abs(d) < 3, y = top(Math.floor(n.x / T)), q = here ? y : Math.min(y, top(Math.floor((n.x + Math.sign(d) * 18) / T))); if (!here) n.d = Math.sign(d); n.y += clamp(q - n.y, -420 * dt, 620 * dt); n.a = approach(n.a, !here && n.y > q + 6 ? 1 : 0, dt * 9);
    if (!here) { n.bite = 0; if (n.y < q + 6) n.x += clamp(d, -230 * dt, 230 * dt); } else if (Math.abs(n.y - y) < 6 && (n.bite += dt) > 0.36) { n.bite = 0.01; this.hit(st, n.c, Math.round(y / T), 9); Sfx.play('byChomp'); } return true;
  },

  // ---------- the wrecking balls
  // bricks make it dizzy: for a while it swings at half speed, which is the time to hop over the bricks and run
  ballTurn(b, t) { const d = Math.min(t, b.dizzy); return BY.ballW * (d * 0.5 + t - d); }, // how far its swing gets in t seconds
  ballStep(st, dt) {
    const r = this.run; st.balls.forEach((b, i) => {
      if (Math.abs(this.mid(r) - b.x0) > 26 * T && !Cam.see(b.x0, 10 * T, 500)) return; const was = Math.cos(b.ph); b.ph += this.ballTurn(b, dt); b.dizzy = Math.max(0, b.dizzy - dt); b.cd -= dt; b.hot = Math.max(0, b.hot - dt * 3); const a = BY.ballA * Math.sin(b.ph), ox = b.x, py = 2 * T; b.x = b.x0 + Math.sin(a) * BY.ballL; b.y = py + Math.cos(a) * BY.ballL; b.a = a; const dir = Math.sign(b.x - ox); if (was * Math.cos(b.ph) < 0 && Cam.see(b.x, b.y, 300)) Sfx.play('byWhoosh');
      const R = BY.ballR; if (b.cd <= 0) { let hit = 0; for (let y = Math.floor((b.y - R) / T); y <= Math.floor((b.y + R) / T); y++) for (let x = Math.floor((b.x - R) / T); x <= Math.floor((b.x + R) / T); x++) { if (!st.cell[this.key(x, y)]) continue; const nx = clamp(b.x, x * T, (x + 1) * T), ny = clamp(b.y, y * T, (y + 1) * T); if (Math.hypot(nx - b.x, ny - b.y) < R && hit < 3) { hit++; this.hit(st, x, y); } } if (hit) { b.ph = Math.PI - b.ph; b.cd = 0.25; b.hot = 1; b.dizzy = 1.8; Sfx.play('byBall'); fxShake(0.32); Cam.kick(dir * 8, 0); FX.boom(b.x + dir * R * 0.8, b.y, 0.5); FX.word('CRASH!', b.x, b.y - 70, '#ffe08a', 24); } }
      if (r.alive && r.stun <= 0 && Math.hypot(clamp(b.x, r.x, r.x + r.w) - b.x, clamp(b.y, r.y, r.y + r.h) - b.y) < R - 3) { const home = b.x0 - 6.6 * T; Sfx.play('byBall'); FX.hit(this.mid(r), r.y + 10, { k: 1.2, col: '#ffe08a' }); FX.word('POW!', this.mid(r), r.y - 30, '#ffb3a0', 28); fxShake(0.3); hitStop(0.06); r.stun = 0.75; r.vy = -520; r.vx = clamp((home - this.mid(r)) / 0.62, -640, 640); r.grounded = false; G.falls++; rumble(r.id, 0.8, 0.5, 200); }
    });
  },

  // ---------- the bucket over the shaft
  bucketStep(st, dt, i) {
    const B = st.bucket, m = B.m, c = st.cab, r = this.run; if (!B.on) { B.on = true; B.y = c.y + 120; B.vy = 0; B.x = c.x; m.off = false; } B.k = Math.min(1, B.k + dt * 2);
    const w = 104, want = (i.down ? 1 : 0) - (i.jump ? 1 : 0); B.vy += clamp(want * 210 - B.vy, -1200 * dt, 1200 * dt); let ny = clamp(B.y + B.vy * dt, 8.4 * T, BY.gy - 13), nx = c.x; const free = (x, y) => { const a = Math.floor((x - w / 2) / T), b = Math.floor((x + w / 2) / T), t0 = Math.floor((y - 40) / T), t1 = Math.floor((y + 11) / T); for (let q = t0; q <= t1; q++) for (let z = a; z <= b; z++) if (this.solid(z, q)) return false; return true; };
    if (!free(nx, B.y)) { const bump = Math.abs(c.v) > 40; nx = B.x; c.x = B.x; if (bump) { Sfx.play('byClang'); FX.hit(B.x + Math.sign(c.v) * 56, B.y - 10, { k: 0.6, col: '#fff3c0' }); Cam.kick(Math.sign(c.v) * 5, 0); } c.v = bump ? -c.v * 0.35 : 0; } if (!free(nx, ny)) { ny = B.y; B.vy = 0; }
    B.x = nx; B.y = ny; Movers.to(m, B.x - w / 2, B.y);
    if (st.gate < 1 && !st.pressed) { const [a, b, y] = BY.plinth; if (r.alive && r.tileGround && Math.abs(this.feet(r) - y * T) < 3 && Math.abs(this.mid(r) - (a + b + 1) / 2 * T) < 22) { st.pressed = true; Sfx.play('byButton'); Sfx.play('byShutter'); HUD.say('The flood gate is going down!', 2.4); Cam.show(158 * T, 6 * T, 26 * T, 14.6 * T, 1.6); } }
  },
  gateStep(st, dt) { if (!st.pressed || st.gate >= 1) return; const [x, y0, y1] = BY.shutter, n0 = Math.floor(st.gate * (y1 - y0)); st.gate = Math.min(1, st.gate + dt * 0.8); for (let k = n0; k < Math.floor(st.gate * (y1 - y0) + 1e-6); k++) for (const q of [x, x + 1]) G.level.grid[y0 + k][q] = '.'; if (Math.random() < dt * 30) FX.sparks((x + Math.random() * 2) * T, y1 * T, 2, '#ffe08a', null, 0, 160); },

  // ---------- Chomper
  // the crash of its jaws brings down every heap on the road ahead, column by column: whoever starts again there has a way on
  // (a wild crane driver could close it for good: the digger only eats what it gets to, and it never gets past the builder)
  waveStep(st, dt) {
    const W = st.dig.wave; if (!W) return; W.t += dt; while (W.t > 0) { W.t -= 0.035; const c = W.c++; let n = 0; for (let y = BY.g - 1; y > 2; y--) { const k = this.key(c, y), q = st.cell[k]; if (!q) continue; delete st.cell[k]; G.level.grid[y][c] = '.'; if (n++ < 5) FX.shards((c + 0.5) * T, (y + 0.5) * T, 6, [q.col, Brush.lite(q.col, 0.5), Brush.dark(q.col, 0.3)], 240); for (const [dx, dy, bit] of [[1, 0, 8], [0, 1, 1], [-1, 0, 2]]) { const o = st.cell[this.key(c + dx, y + dy)]; if (o && o.id === q.id) o.m &= ~bit; } }
      if (n) { FX.dust((c + 0.5) * T, BY.gy, 0, 2); Sfx.play('byBreak'); fxShake(0.08); this.loose(st, c); } if (c >= W.to) { st.dig.wave = null; return; } }
  },
  digStep(st, dt) {
    const D = st.dig, r = this.run, x = this.mid(r); D.t += dt; D.jaw = Math.max(0, D.jaw - dt * 3); this.waveStep(st, dt);
    if (D.mode === 'under') { if (st.part === 5) { D.mode = 'rise'; D.t = 0; Sfx.play('byRoar'); Cam.show(182 * T, 4 * T, 34 * T, 19 * T, 2.1); } return; }
    if (D.mode === 'rise') { const u = clamp(D.t / 1.5, 0, 1); D.y = 30 * T + (BY.gy - 30 * T) * (1 - Math.pow(1 - u, 3)); D.x = 187 * T; fxShake(0.12); if (Math.random() < dt * 60) FX.shards(191 * T, BY.gy, 2, ['#c98f58', '#a56d42', '#e6b872'], 260); if (D.t > 1.5 && !D.r) { D.r = true; D.jaw = 1; Sfx.play('byRoar'); fxShake(0.5); FX.ring(D.x + 110, D.y - 120, 220, '#ffffff', 6, 0.6); } if (D.t > 2.3) { D.mode = 'chase'; D.t = 0; } return; }
    if (D.mode === 'chase') {
      const [pa, pb] = BY.pits[5], front = D.x + 135, gap = x - front; D.stun = Math.max(0, D.stun - dt); const pit = BY.pits.findIndex(q => x < q[1] * T); if (pit > D.pit) { D.pit = pit; D.kind = Math.max(0, D.kind - 1); } const want = D.stun > 0 ? 0 : clamp(44 + gap * 0.19, 46, 210) * (1 - D.kind * 0.15); /* (it takes its time after every bite, less so with every pit they get over) */ D.v += (want - D.v) * Math.min(1, dt * 3); D.x += D.v * dt; st.eng = (st.eng || 0) - dt; if (st.eng <= 0) { st.eng = 0.14; Sfx.play('byEngine'); } if (Math.random() < dt * 9) FX.smoke(D.x - 92, D.y - 206, 1, 'rgba(70,70,90,0.5)', 12);
      if (D.v > 20 && Math.random() < dt * 20) FX.dust(D.x - 120 + Math.random() * 180, D.y, -1, 1); if (D.v > 20 && D.t % 0.9 < dt) D.jaw = 1;
      for (let c = Math.floor((D.x - 40) / T); c <= Math.floor((D.x + 120) / T); c++) for (let y = BY.g - 7; y < BY.g; y++) if (st.cell[this.key(c, y)]) { this.hit(st, c, y, 2); D.jaw = 1; if (Math.random() < 0.3) Sfx.play('byChomp'); }
      if (r.alive && x < front - 8 && this.feet(r) > D.y - 190) { D.jaw = 1; Sfx.play('byChomp'); FX.word('CHOMP!', x, r.y - 40, '#ffb3a0', 30); D.wave = { c: Math.floor((D.x - 40) / T), to: Math.floor(x / T) + 9, t: 0 }; kill(r); D.kind = Math.min(4, D.kind + 1); D.x = Math.max(187 * T, Math.min(D.x, (G.safe[0] ? G.safe[0].x : x) - 135 - (10 + D.kind * 2) * T)); D.v = 0; D.stun = Math.max(D.stun, 1.2); }
      if (x > (pb + 1.4) * T && r.grounded) D.go = true; if (D.go) D.v = Math.max(D.v, 230); if (D.x > (pa + 5) * T) { if (D.go) { D.mode = 'sink'; D.t = 0; Pools.list.filter(q => q.kind === 'concrete')[5].glub = true; Sfx.play('byRoar'); fxShake(0.5); FX.word('Uh oh.', D.x + 60, D.y - 240, '#ffffff', 26); for (let i = 0; i < 6; i++) Pools.splash((pa + 1 + i * 2) * T, Pools.list[5], 1.8); } else { D.x = (pa + 5) * T; } }
      return;
    }
    if (D.mode === 'sink') { const u = clamp(D.t / 2.4, 0, 1); D.y = BY.gy + u * 74; D.x += (((BY.pits[5][0] + 7) * T) - D.x) * Math.min(1, dt * 2); if (D.t % 0.5 < dt && u < 1) { Pools.splash(D.x - 100 + Math.random() * 230, Pools.list[5], 0.9); } if (!D.g2 && u > 0.2) { D.g2 = true; Sfx.play('byGlub'); } D.stone = clamp((D.t - 2.2) / 1, 0, 1); if (D.stone >= 1 && !D.s2) { D.s2 = true; Sfx.play('byClang'); FX.word('Set like stone!', D.x, D.y - 230, '#e8ebf2', 22); FX.glint && FX.glint(D.x + 60, D.y - 180); } }
  },

  // ---------- the golden roof
  roofStep(st, dt, i) {
    const R = st.roof, m = R.m, c = st.cab; if (R.done) return; if (!R.on) { if (Math.abs(c.x - (m.x + m.w / 2)) < 20) { R.on = true; R.y = m.y; R.vy = 0; R.lx = c.x; Sfx.play('byClang'); c.v = 0; R.dx = 0; } return; }
    const want = (i.down ? 1 : 0) - (i.jump ? 1 : 0), H0 = BY.hall, cx = (H0[0] + H0[1] + 1) / 2 * T, w = 148; R.vy += clamp(want * 190 - R.vy, -1000 * dt, 1000 * dt); let ny = clamp(R.y + R.vy * dt, 6.6 * T, BY.gy - 89), x = c.x; const over = x + w > H0[0] * T && x - w < (H0[1] + 1) * T, floor = H0[2] * T - 89;
    if (over && ny > floor + 4 && R.y > floor + 6) { c.x = x = R.lx; if (Math.abs(c.v) > 40) { Sfx.play('byClang'); Cam.kick(5, 0); } c.v = -c.v * 0.3; } if (over && ny >= floor && R.y <= floor + 6) { ny = floor; if (Math.abs(x - cx) < 26) { R.done = 1; c.v = 0; x = cx; Sfx.play('byThud'); Sfx.play('roundWin'); fxShake(0.4); for (let k = 0; k < 10; k++) FX.dust((H0[0] + k) * T, H0[2] * T, k < 5 ? -1 : 1, 3); FX.word('It fits!', cx, floor - 70, '#ffe08a', 34); for (const p of G.players) p.mood = 'happy'; } }
    R.lx = x; R.y = ny; Movers.to(m, x - m.w / 2, ny);
  },

  pre(dt) { const st = G.mst; this.craneStep(st, dt); this.digStep(st, dt); if (st.roof.done) this.endStep(st, dt); },
  endStep(st, dt) { const R = st.roof, was = R.done; R.done += dt; st.fire -= dt; if (st.fire <= 0) { st.fire = 0.22; const V = Cam.view(), x = V.x + (0.1 + Math.random() * 0.8) * V.w, y = V.y + (0.1 + Math.random() * 0.35) * V.h, c = BlockKit.cols[Math.random() * 8 | 0]; FX.sparks(x, y, 34, [c, '#ffffff'], null, 0, 380); FX.ring(x, y, 90, c, 4, 0.5); Lumen.flash && Lumen.flash(c, 0.1); Sfx.play('byFire'); } for (const p of G.players) heroPose(p.id, 'cheer'); if (was < 1.4 && R.done >= 1.4) { const c = (BY.hall[0] + BY.hall[1] + 1) / 2 * T; confetti(c - 60, 6 * T); confetti(c + 60, 6 * T); } if (R.done > 3.9) levelClear(); },
  step(dt) {
    const st = G.mst, r = this.run, x = this.mid(r) / T; st.t += dt; Pickups.step(); this.fallStep(st, dt); this.hammerStep(st, dt); this.nibStep(st, dt); this.hardHat(st); if (x > 92 && x < 146) this.ballStep(st, dt); this.gateStep(st, dt); if (st.flat) { st.flat.t -= dt; if (st.flat.t <= 0) st.flat = null; }
    Pools.step({ onIn: (p, q) => { if (p.id) return; Pools.splash(this.mid(p), q, 1.3); if (q.kind === 'concrete') FX.word('Splorch!', this.mid(p), q.y - 34, '#e8ebf2', 22); kill(p); } }); if (G.mode !== 'play') return;
    const part = !st.cab.in ? 0 : st.part < 1 ? 1 : st.part; if (part !== st.part) { st.part = part; HUD.chapter('Wet Concrete', 'Drop bricks to make a way across'); }
    if (r.alive && r.grounded) {
      if (st.part === 1 && x > 62) { st.part = 2; HUD.chapter('The Big Wall', 'Build steps, and mind the nibblers'); Cam.show(60 * T, 2 * T, 36 * T, 20 * T, 2); }
      if (st.part === 2 && x > 97) { st.part = 3; HUD.chapter('The Wrecking Ball', 'Wait behind the bricks. When the ball bounces off, hop over!'); Cam.show(98 * T, 2 * T, 34 * T, 19 * T, 2.2); }
      if (st.part === 3 && x > 143) { st.part = 4; st.zone = 'bucket'; HUD.chapter('The Bucket', 'Lower it, hop in, hold on'); setJobs(['rider', 'lifter']); }
      if (st.part === 4 && x > 191.6 && !st.bucket.m.on[0]) { st.part = 5; st.zone = 'blocks'; st.bucket.on = false; st.bucket.m.off = true; st.wait = 0.2; setJobs(null); HUD.chapter('Chomper!', 'Run! Bricks on its head slow it down'); Lumen.look({ dayCol: '#ffe2c0', sunCol: '#ffd08a', lightTint: '#ffe6c4', shadowTint: '#3a2350' }); }
      if (st.part === 5 && st.dig.mode === 'sink' && st.dig.t > 3) { st.part = 6; st.zone = 'roof'; st.roof.m.off = false; HUD.chapter('Topping Out', 'Fly the golden roof to the top'); setJobs(['rider', 'lifter']); }
    }
    st.eve = approach(st.eve, st.part >= 6 ? 1 : st.part >= 5 ? 0.55 : 0, dt * 0.16); if (!st.roof.done) r.mood = st.part === 5 && st.dig.mode !== 'sink' ? 'scared' : null; this.drv.mood = st.dig.mode === 'rise' ? 'wow' : null;
  },
  // back on firm ground: never inside a brick, never next to the digger
  onRespawn(p) {
    if (p.id) return; const st = G.mst, D = st.dig;
    // the bricks they last stood on are gone (or they were down in the concrete): the nearest place that still holds them
    const row = c => { let y = 2; while (y < 27 && !this.solid(c, y)) y++; return y <= BY.g + 1 ? y : 0; }, c = Math.floor(this.mid(p) / T);
    // (looked at right under the feet, and with no bricks over the head: a cave under a pile is no place to come back to, on top of it is)
    const c0 = Math.floor(p.x / T), c1 = Math.floor((p.x + p.w - 0.1) / T), under = Math.round(this.feet(p) / T), held = this.solid(c0, under) || this.solid(c1, under); let roof = false; for (let y = 0; y < under; y++) if (st.cell[this.key(c0, y)] || st.cell[this.key(c1, y)]) roof = true;
    if (this.feet(p) > (BY.g + 1) * T + 4 || !held || roof) for (let k = 0; k < 40; k++) { const q = [c - k, c + k].find(row); if (q === undefined) continue; p.x = (q + 0.5) * T - p.w / 2; p.y = row(q) * T - p.h; G.safe[0] = { x: p.x, y: p.y }; if (D.mode === 'chase') D.x = Math.max(187 * T, Math.min(D.x, p.x - 135 - 9 * T)); break; }
    for (let k = 0; k < 14; k++) { const c0 = Math.floor(p.x / T), c1 = Math.floor((p.x + p.w - 0.1) / T), a = Math.floor(p.y / T), b = Math.floor((p.y + p.h - 0.1) / T); let bad = false; for (let y = a; y <= b; y++) for (let x = c0; x <= c1; x++) if (this.solid(x, y)) bad = true; if (!bad) break; p.y = a * T - p.h; }
  },

  // ---------- drawing
  sprite(k, w, h, ox, oy, f) { return artSprite('by2' + k, w, h, ox, oy, f, Math.max(1.01, Cam.cfg.zoom)); },
  place(s, x, y, a = 0, sx = 1, sy = 1) { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); blitSprite(s, 0, 0); ctx.restore(); },
  cellPic(col, m) { return this.sprite('c' + col + m, 32, 38, 1, 7, c => BYart.cell(c, col, m)); },
  pieceAt(cells, col, x, y, al = 1) { const has = (a, b) => cells.some(c => c[0] === a && c[1] === b); ctx.globalAlpha = al; for (const [a, b] of [...cells].sort((p, q) => q[1] - p[1])) blitSprite(this.cellPic(col, (has(a, b - 1) ? 1 : 0) | (has(a + 1, b) ? 2 : 0) | (has(a, b + 1) ? 4 : 0) | (has(a - 1, b) ? 8 : 0)), x + a * T, y + b * T); ctx.globalAlpha = 1; },
  back() { Props.draw('back'); },
  draw() {
    const st = G.mst, t = G.clock, c = st.cab, V = Cam.view(), art = BYart; Props.draw('mid');
    // the second crane's balls
    if (Cam.see(121 * T, 10 * T, 900)) for (const b of st.balls) { const py = 2 * T, L = Math.hypot(b.x - b.x0, b.y - py) || 1; const ch = this.sprite('chain', 12, 72, 6, 4, q => art.chain(q)), a = Math.atan2(b.x - b.x0, b.y - py); ctx.save(); ctx.translate(b.x0, py + 14 * Math.cos(a)); ctx.rotate(-a); for (let d = L - 66 - 64; d > -64; d -= 64) blitSprite(ch, 0, d); ctx.restore(); ctx.fillStyle = 'rgba(30,24,50,0.22)'; ctx.beginPath(); ctx.ellipse(b.x, BY.gy - 1, Math.max(8, 44 - (BY.gy - b.y) * 0.08), 6, 0, 0, 6.3); ctx.fill(); const dz = b.dizzy > 0; this.place(this.sprite(dz ? 'ballDz' : 'ball', 96, 114, 48, 66, q => art.ball(q, BY.ballR, dz)), b.x, b.y, -(b.a || 0) * 0.8, 1 + b.hot * 0.08, 1 - b.hot * 0.08);
      if (dz) for (let i = 0; i < 3; i++) { const a = G.time * 5 + i * 2.09; ctx.save(); ctx.translate(b.x + Math.cos(a) * 46, b.y - 50 + Math.sin(a) * 10); ctx.scale(0.8, 0.8); PICKUP_ART.star(ctx, G.time); ctx.restore(); } }
    // Chomper comes behind the bricks
    this.drawDigger(st, t);
    // the bricks
    const g = G.level.grid; for (let y = Math.min(26, Math.ceil((V.y + V.h) / T)); y >= Math.max(0, Math.floor(V.y / T) - 1); y--) for (let x = Math.max(0, Math.floor(V.x / T)); x <= Math.min(311, Math.ceil((V.x + V.w) / T)); x++) { const q = st.cell[this.key(x, y)]; if (!q) continue; const dx = q.shake ? Math.sin(t * 70) * 2 * q.shake * 4 : 0; blitSprite(this.cellPic(q.col, q.m), x * T + dx, y * T + q.off); if (q.hp < 2) blitSprite(this.sprite('crack', 34, 36, 2, 3, c => art.crack(c)), x * T + dx, y * T + q.off); }
    for (const q of st.fall) { this.pieceAt(q.cells, q.col, q.x * T + (q.ox || 0), q.y); if (q.ox) continue; ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; for (const [a, b] of q.cells) if (!q.cells.some(z => z[0] === a && z[1] === b - 1)) for (const o of [8, 22]) { ctx.beginPath(); ctx.moveTo((q.x + a) * T + o, q.y + b * T - 8); ctx.lineTo((q.x + a) * T + o, q.y + b * T - 8 - Math.min(60, q.v * 0.07)); ctx.stroke(); } }
    // the shutter and its button
    if (st.gate < 1 && Cam.see(174 * T, 11 * T, 300)) { const [x, y0, y1] = BY.shutter, h = (y1 - y0) * T; ctx.strokeStyle = '#2a1f1a'; ctx.lineWidth = 2; ctx.beginPath(); for (const s of [13, 47]) { ctx.moveTo(x * T + s, y0 * T - 42); ctx.lineTo(x * T + s, y0 * T + h * st.gate); } ctx.stroke(); ctx.save(); ctx.beginPath(); ctx.rect(x * T - 4, y0 * T - 4, 68, h + 4); ctx.clip(); blitSprite(this.sprite('shut', 64, h + 6, 2, 2, q => art.shutter(q, h)), x * T, y0 * T + h * st.gate); ctx.restore(); }
    if (Cam.see(168.5 * T, 17 * T, 100)) blitSprite(this.sprite('btn' + (st.pressed ? 1 : 0), 50, 30, 25, 26, q => art.button(q, st.pressed)), 168.5 * T, BY.plinth[2] * T);
    const nib = (e, o) => this.sprite('nib' + e + o, 66, 58, 36, 48, q => art.nib(q, e, o)); if (Quill.scouting) { for (let i = 0; i < 8; i++) nib(i & 1, i >> 1); this.sprite('ballDz', 96, 114, 48, 66, q => art.ball(q, BY.ballR, true)); }
    for (const n of st.nibs) { const e = Math.floor(n.t * 7) & 1, o = n.bite > 0 ? Math.round(Math.abs(Math.sin(n.t * 18)) * 3) : 0; if (n.feast) this.place(nib(e, o), n.x + n.d * n.a * 15, n.y, -1.5 * n.a * n.d, n.d); else blitSprite(nib(e, o), n.x, n.y); }
    Pools.draw(); Pickups.draw();
    // rail, trolley, cable, cabin
    const w = 480; for (let i = Math.floor(V.x / w); i <= Math.floor((V.x + V.w) / w); i++) blitSprite(this.sprite('rail', w + 2, 40, 1, 20, q => art.rail(q, w)), i * w, BY.rail);
    this.drawCrane(st, t); if (st.flat) { const p = this.run, q = st.flat; ctx.fillStyle = PCOL[0]; ctx.strokeStyle = '#7a2412'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(q.x, q.y - 4, 24, 4.5, 0, 0, 6.3); ctx.fill(); ctx.stroke(); for (const s of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(q.x + s * 7, q.y - 5, 4.6, 2.4, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#1b1e33'; circle(q.x + s * 7, q.y - 5, 1.4); ctx.fill(); } }
  },
  drawCrane(st, t) {
    const c = st.cab, art = BYart; const x = c.x, y = c.y; blitSprite(this.sprite('trol', 80, 40, 40, 24, q => art.trolley(q)), x, BY.rail + 6);
    { const h = Math.max(0, y - 84 - BY.rail); ctx.fillStyle = '#3a3030'; ctx.fillRect(x - 7, BY.rail + 10, 14, h); ctx.fillStyle = '#8a7a5c'; ctx.fillRect(x - 5.4, BY.rail + 10, 10.8, h); ctx.fillStyle = 'rgba(255,240,206,0.5)'; ctx.fillRect(x + 1.6, BY.rail + 10, 2, h); } blitSprite(this.sprite('cabB', 96, 100, 48, 86, q => art.cab(q, false)), x, y);
    const q = st.piece, bk = st.bucket, rf = st.roof;
    if (q && c.up >= 1) {
      // where it will land
      const xs = q.cells.map(z => z[0]), ys = q.cells.map(z => z[1]), r = this.run, bad = q.row !== null && q.row !== undefined && r.alive && q.cells.some(([a, b]) => rectHit(r, (q.x + a) * T + 4, (q.row + b) * T + 4, T - 8, T - 8)); if (q.fit) { const x0 = (q.x + Math.min(...xs)) * T, x1 = (q.x + Math.max(...xs) + 1) * T, y1 = (q.row + Math.max(...ys) + 1) * T; const gr = ctx.createLinearGradient(0, y + 90, 0, y1); gr.addColorStop(0, bad ? 'rgba(255,90,90,0)' : 'rgba(255,255,255,0)'); gr.addColorStop(1, bad ? 'rgba(255,70,70,0.34)' : 'rgba(255,255,255,0.26)'); ctx.fillStyle = gr; ctx.fillRect(x0, y + 90, x1 - x0, Math.max(0, y1 - y - 90)); ctx.save(); ctx.globalAlpha = 0.5 + 0.12 * Math.sin(t * 6); for (const [a, b] of q.cells) { ctx.fillStyle = bad ? '#ff5a5a' : q.col; rr((q.x + a) * T + 2, (q.row + b) * T + 2, T - 4, T - 4, 4); ctx.fill(); } ctx.globalAlpha = 1; ctx.strokeStyle = bad ? '#ff3a3a' : '#ffffff'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); for (const [a, b] of q.cells) ctx.strokeRect((q.x + a) * T + 3, (q.row + b) * T + 3, T - 6, T - 6); ctx.setLineDash([]); ctx.restore(); if (bad) { ctx.fillStyle = '#eb3c50'; circle(this.mid(r), r.y - 26, 11); ctx.fill(); text('!', this.mid(r), r.y - 25, 17, '#fff', 'center'); } }
      const e = q.a * q.a * (3 - 2 * q.a); ctx.save(); ctx.translate(x, y + 6); ctx.rotate(-c.sw); ctx.strokeStyle = '#33364a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 26 * e); ctx.stroke(); blitSprite(this.sprite('hook', 40, 30, 20, 12, z => art.hook(z)), 0, 30 * e); ctx.translate(0, 48 * e); ctx.scale(e, e); const w = (Math.min(...xs) + Math.max(...xs) + 1) / 2 * T, h = (Math.min(...ys) + Math.max(...ys) + 1) / 2 * T, th = (Math.max(...ys) - Math.min(...ys) + 1) * T / 2; ctx.translate(0, th); if (q.spin) ctx.rotate(-q.spin * 1.5708); if (q.no) ctx.translate(Math.sin(t * 60) * 4, 0); this.pieceAt(q.cells, q.col, -w, -h); ctx.restore();
    } else if (bk.on || Quill.scouting) this.drawBucket(st, false); else if (st.zone === 'roof') { ctx.strokeStyle = '#33364a'; ctx.lineWidth = 3; const m = rf.m, cx = m.x + m.w / 2; if (rf.on) for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * 10, y + 6); ctx.lineTo(cx + s * 70, m.y + 4); ctx.stroke(); } else { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 40); ctx.stroke(); blitSprite(this.sprite('hook', 40, 30, 20, 12, z => art.hook(z)), x, y + 40); } }
    if (Cam.see(rf.m.x + 80, rf.m.y, 400)) { const cx = rf.m.x + rf.m.w / 2; blitSprite(this.sprite('roof', 330, 100, 165, 6, z => art.roof(z, 240)), cx, rf.m.y); if (st.zone === 'roof') Lumen.lamp(cx, rf.m.y + 30, 190, '#ffd76a', 0.4); if (rf.done) { const u = clamp((rf.done - 1) * 3, 0, 1), h = 66 * u; ctx.fillStyle = '#5b4a52'; ctx.fillRect(cx + 40, rf.m.y - h, 4, h); if (u >= 1) { for (let i = 0; i < 12; i++) { ctx.fillStyle = i & 1 ? PCOL[0] : PCOL[1]; ctx.fillRect(cx + 44 + i * 4, rf.m.y - 64 + Math.sin(t * 6 + i * 0.55) * 3, 4.4, 28); } } } }
  },
  drawBucket(st, front) { const B = st.bucket, m = B.m, x = m.x + m.w / 2; if (!B.on && !Quill.scouting) return; const e = B.k; if (!front) { ctx.strokeStyle = '#33364a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(st.cab.x, st.cab.y); ctx.lineTo(x, m.y - 92); ctx.moveTo(x, m.y - 92); ctx.lineTo(x - 56, m.y - 14); ctx.moveTo(x, m.y - 92); ctx.lineTo(x + 56, m.y - 14); ctx.stroke(); blitSprite(this.sprite('hook', 40, 30, 20, 12, z => BYart.hook(z)), x, m.y - 96); } ctx.globalAlpha = e; blitSprite(this.sprite('buck' + (front ? 1 : 0), 126, 64, 63, 48, z => BYart.bucket(z, front)), x, m.y); ctx.globalAlpha = 1; },
  drawDigger(st, t) {
    const D = st.dig, all = Quill.scouting; if (!all && (D.mode === 'under' || !Cam.see(D.x, D.y - 100, 340))) return; const art = BYart, move = D.mode === 'chase' && D.v > 8, bob = move ? Math.sin(t * 22) * 1.6 : 0, S = all ? 0.5 : D.stone || 0; ctx.save();   // (all: the painters look for every picture of it)
    if (D.mode === 'sink') { ctx.beginPath(); ctx.rect(D.x - 400, D.y - 400, 800, BY.gy + 34 - (D.y - 400)); ctx.clip(); }
    ctx.translate(D.x, D.y + bob); const open = D.stun > 0 ? 0.32 : D.jaw * 0.5 + (move ? 0.12 + 0.08 * Math.sin(t * 9) : 0.1); const body = k => { this.place(this.sprite('jaw' + k, 180, 96, 24, 44, c => art.jaw(c, k)), 22, -88, open + 0.02); blitSprite(this.sprite('dig' + k, 312, 256, 136, 238, c => art.digger(c, k)), 0, 0); }; if (S < 1) body(0); if (S > 0) { ctx.globalAlpha = S; body(1); ctx.globalAlpha = 1; }
    if (S < 1) { blitSprite(this.sprite('tread', 230, 70, 154, 62, c => art.tread(c)), 0, 0); const wh = this.sprite('wheel', 32, 32, 16, 16, c => art.wheel(c)); for (let i = 0; i < 6; i++) this.place(wh, -122 + i * 32.6, -28, D.x * 0.06 + i); ctx.fillStyle = '#241c1c'; for (let i = 0; i < 12; i++) { const u = ((i * 18 + D.x) % 216 + 216) % 216; ctx.fillRect(-150 + u, -4, 9, 5); ctx.fillRect(66 - u, -61, 9, 5); } }
    // the eyes are headlamps
    if (all) for (const look of [0, 1, 2]) for (const dead of [false, true]) this.sprite('eye' + look + dead, 44, 44, 22, 22, c => art.eye(c, look, dead));
    const look = D.stun > 0 ? 1 : D.mode === 'sink' ? 2 : 0, dead = S > 0.5; for (const [ex, k] of [[58, 1], [98, 0.82]]) { this.place(this.sprite('eye' + look + dead, 44, 44, 22, 22, c => art.eye(c, look, dead)), ex, -178, 0, k, k); if (!look && !dead) this.place(this.sprite('brow' + k, 50, 34, 25, 16, c => art.brow(c, k < 1)), ex, -192); if (S < 0.5) Lumen.lamp(D.x + ex, D.y - 178, 130, '#ffe0a0', 0.6); }
    if (D.stun > 0) for (let i = 0; i < 4; i++) { const a = t * 5 + i * 1.57; ctx.save(); ctx.translate(70 + Math.cos(a) * 62, -226 + Math.sin(a) * 12); PICKUP_ART.star(ctx, t); ctx.restore(); } ctx.restore();
  },
  drawTop() {
    const st = G.mst, c = st.cab, p = this.run; blitSprite(this.sprite('cabF', 144, 100, 48, 86, q => BYart.cab(q, true)), c.x, c.y); if (st.bucket.on || Quill.scouting) this.drawBucket(st, true); Props.draw('front');
    // the next brick is on the slate at the cabin's side
    if (st.zone === 'blocks' && c.up >= 1) { const k = BY.kinds[st.next]; blitSprite(this.sprite('next' + st.next, 40, 40, 20, 20, z => BYart.chalk(z, k[0], k[2])), c.x + 68, c.y - 46); }
    // the hammer
    if (p.alive && st.ham > 0) { const a = -1.9 + (1 - st.ham) * 2.7; ctx.save(); ctx.translate(this.mid(p) + p.face * 8, p.y + 12); ctx.scale(p.face, 1); ctx.rotate(a + 1.57); blitSprite(this.sprite('ham', 30, 46, 15, 38, q => BYart.hammer(q)), 0, 0); ctx.restore(); }
  },
  hud() {
    const st = G.mst, r = this.run, c = st.cab; HUD.count(0, q => PICKUP_ART.hexbolt(q, 0), Pickups.got, Pickups.total);
    if (!c.in) HUD.point(c.x, c.y - 92, { id: 1 }); if (st.zone === 'bucket') { const B = st.bucket; if (!B.m.on[0] && this.mid(r) < 151 * T && B.on) HUD.point(B.x, B.y - 50, { id: 0 }); if (!st.pressed && this.mid(r) > 151 * T) HUD.point(168.5 * T, BY.plinth[2] * T - 26, { id: 0 }); if (this.mid(r) > 176 * T && this.mid(r) < 191 * T) HUD.point(193 * T, BY.gy - 20, {}); }
    if (st.zone === 'roof' && !st.roof.done) { if (!st.roof.on) HUD.point(st.roof.m.x + 80, st.roof.m.y - 14, { id: 1 }); else HUD.point((BY.hall[0] + BY.hall[1] + 1) / 2 * T, BY.hall[2] * T - 20, {}); }
  },
};
LEVELS.find(l => l.name === 'Brick by Brick').jobs.rider = { title: 'Rider', legend: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump', howTo: ['Hop on and hold on'] };
LEVELS.find(l => l.name === 'Brick by Brick').jobs.lifter = { title: 'Crane driver', legend: '<kbd>A</kbd><kbd>D</kbd> drive <kbd>W</kbd> up <kbd>S</kbd> down', howTo: ['Fly your partner across'] };
