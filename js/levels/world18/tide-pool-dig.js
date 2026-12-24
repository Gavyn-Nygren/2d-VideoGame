/* Pip & Bo - 18-3 Tide Pool Dig (rebuilt Dec 2026): one treasure hunt from low tide to sunset. Pip has the shovel, Bo has
   the bucket, all the way.
   1 X marks the spot   Pip digs, the sea runs into the hole, Bo bails. Up comes the chest, and out of the sand comes King
                        Pinch, who thinks it is his.
   2 The rock pools     dig through the dune; carry water to the dry basin until the raft floats up the cliff.
   3 The tide flats     big waves roll in: behind a rock or on top of it.
   4 The wreck          a hold full of water and a hull full of holes. Pip bangs boards over the leaks, Bo bails, and under
                        the last puddle there is only sand.
   5 The grotto         King Pinch snores on his gold. Softly now.
   6 The flood          (the peak) the sea breaks in and the gold boat shoots up the shaft: Pip digs through the ceilings, Bo
                        keeps it afloat, and claws come up from below.
   7 King Pinch         a bucket in the face, and a hole under his feet. Three times.
   One map, one camera. '%' is what Pip can dig: sand (it slides down as soon as nothing holds it, TIDE.loose), or the boards
   of an old floor with sand on it (TIDE.boards, two blows each). The pictures: js/levels/world18/tide-pool-dig-art.js. */
'use strict';

const TIDE = {
  gy: 20 * T, pit: [15, 17], raft: [42, 47], hold: [101, 107], plug: [103, 105], shaft: [134, 139], layers: [32, 26, 20, 14],
  rocks: [66, 74, 82], flat: [64, 91], arena: [157, 191], pond: { sup: [34, 36], A: [158, 159], B: [189, 190] }, gate: 193,
  // the two rocks with a cleft full of sand and a way through at their foot, and the seam in the wall of the basin (well below
  // the raft when it is up: nobody walks into it on the way out): [first column, last, first row, last]
  dune: [25, 27, 11, 19], arch: [61, 62, 11, 19], seam: [48, 49, 16, 18],
};
TIDE.loose = [TIDE.dune, TIDE.arch, TIDE.seam];
TIDE.boards = (x, y) => y === 29 && x >= TIDE.plug[0] && x <= TIDE.plug[1] || x >= TIDE.shaft[0] && x <= TIDE.shaft[1] && TIDE.layers.includes(y - 1);
const TIDE_LAND = Land.make(218, 48, m => {
  // 1 the beach, the X, the dune
  m.ground(0, 41, 20); m.put(4, 19, '1'); m.put(6, 19, '2'); m.fill(15, 20, 3, 3, '%');
  m.wall(23, 11, 7, 9, 'r'); m.fill(23, 11, 7, 6); m.fill(25, 11, 3, 9, '%');
  // 2 the pools and the raft
  m.fill(30, 18, 2, 2); m.fill(32, 16, 10, 4); m.clear(34, 16, 3, 1); m.clear(42, 0, 6, 27); m.ground(42, 47, 27); for (const y of [24, 21, 18]) m.put(42, y, '='); m.ground(48, 91, 20); m.fill(48, 13, 9, 7); m.fill(48, 16, 2, 3, '%'); m.fill(57, 16, 2, 4);
  // 3 the flats
  m.wall(60, 11, 4, 9, 'r'); m.fill(60, 11, 4, 6); m.fill(61, 11, 2, 9, '%'); for (const x of TIDE.rocks) m.fill(x, 17, 2, 3, 'W'); m.clear(69, 20, 3, 1); m.clear(78, 20, 3, 1);
  // 4 the wreck
  m.ground(92, 146, 12); m.clear(92, 8, 18, 22); m.fill(92, 8, 18, 2, 'W'); m.fill(92, 10, 2, 7, 'W'); m.ground(92, 100, 20); m.fill(94, 20, 7, 1, 'W'); m.fill(100, 21, 1, 9, 'W'); m.fill(108, 10, 2, 20, 'W');
  m.ground(101, 107, 27); m.fill(103, 27, 3, 3, '%'); m.fill(106, 24, 2, 1, '='); m.fill(101, 22, 1, 1, '='); m.fill(101, 24, 1, 1, '=');
  // 5 the grotto
  m.clear(103, 30, 3, 4); m.clear(97, 34, 43, 8); m.fill(97, 34, 3, 3); m.fill(97, 40, 2, 2); m.fill(113, 41, 2, 1); m.fill(119, 41, 1, 1); m.fill(121, 41, 1, 1); m.fill(128, 34, 6, 3);
  // 6 the shaft
  m.clear(134, 0, 6, 42); for (const y of TIDE.layers) m.fill(134, y, 6, 2, '%');
  // 7 the sunset beach
  m.ground(147, 150, 16); m.ground(151, 217, 20); m.fill(161, 20, 27, 2, '%'); for (const k of ['A', 'B']) m.clear(TIDE.pond[k][0], 20, 2, 1); m.fill(TIDE.gate, 9, 1, 11, 'G'); m.put(210, 19, 'E');
});

(() => {
  const LV = LEVELS.find(l => l.name === 'Tide Pool Dig');
  for (const k of ['rooms', 'map', 'signs', 'noFalls', 'ownHUD', 'jobs', 'jobOf', 'jobSwap', 'roomWord']) delete LV[k];
  Object.assign(LV, TIDE_LAND, {
    mode: 'tidedig', drawn: true, big: true, respawn: 'safe', recordName: 'Tide Pool Dig 3', ownArt: 'WG=', music: 'shanty', noFalls: true, passPartners: true,
    act: { label: 'dig', labels: ['dig', 'bucket'] },
    cam: { zoom: 1.45, min: 0.8, look: 90, pad: [170, 110], y: 0.66 },
    theme: {
      scene: 'tpShore', life: '', motes: '', water: { top: '#b4d6cc', mid: '#4b939c', deep: '#1f4a58' },
      terrain: { base: 'beach', body: 'rock', cut: 'cliff', pure: true, col: '#a78c6c', col2: '#7f6850', deep: '#3a2c2c', stone: '#cdb48c', top: 'sand', grass: '#e6cd98', grass2: '#bd9860', flowers: [], under: '', cutting: { tufts: 0 }, walls: { cave: { body: 'rock', cut: 'cliff', pure: true, col: '#7d6a56', col2: '#5f5044', deep: '#2a2224', stone: '#978063', top: 'none', under: '' } } },
    }, scenes: ['tpShore', 'tpGrotto', 'tpSunset'], loadScene: 'tpShore',
    jobs: { digger: { title: 'Digger', act: 'dig', legend: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump', howTo: ['Hold dig to dig sand, in front of you, under you or over you.'] }, bailer: { title: 'Bailer', act: 'bucket', legend: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump', howTo: ['Scoop water up, turn, and throw it where you want it.'] } }, jobOf: ['digger', 'bailer'],
    tip: 'Pip digs, Bo bails! Follow the crab that stole the treasure: through the pools, the wreck and the grotto.',
    switches: { W: { plate: 'z', type: 'gate' }, G: { plate: 'y', type: 'gate' } },
    signs: [{ x: 39.6 * T, y: 16 * T, text: 'Fill it up and\nthe raft floats', post: true, size: 17 }, { x: 106.4 * T, y: 42 * T, text: 'Shhh!\nTiptoe...', post: true, size: 17 }],
  });
})();

Object.assign(Sfx.extra, {
  tpDig(k) { this.noise(0.09, { f: 1500 * (k || 1), to: 500, vol: 0.075 }); this.tone(180 * (k || 1), 0.06, 'triangle', 0.035, 110); },
  tpGlug() { [240, 190, 260].forEach((f, i) => this.tone(f, 0.09, 'sine', 0.05, f * 0.7, i * 0.08)); },
  tpScoop() { this.noise(0.16, { f: 500, to: 1500, vol: 0.07 }); this.tone(320, 0.12, 'sine', 0.04, 620); },
  tpThrow() { this.noise(0.24, { f: 1700, to: 500, vol: 0.08 }); },
  tpWave() { this.noise(1.5, { f: 260, to: 1300, vol: 0.13 }); },
  tpKing() { this.tone(110, 0.5, 'sawtooth', 0.07, 70); this.tone(165, 0.4, 'square', 0.03, 92); this.noise(0.4, { f: 500, to: 150, vol: 0.08 }); },
  tpHaha() { [180, 150, 180, 130].forEach((f, i) => this.tone(f, 0.13, 'sawtooth', 0.05, f * 0.8, i * 0.15)); },
  tpClack() { this.tone(900, 0.04, 'square', 0.04, 500); this.tone(620, 0.05, 'square', 0.035, 300, 0.05); },
  tpSlam() { this.noise(0.3, { f: 380, to: 80, vol: 0.16 }); this.tone(66, 0.28, 'sine', 0.14, 36); },
  tpSnore() { this.noise(0.8, { f: 160, to: 320, vol: 0.05 }); this.tone(62, 0.7, 'sawtooth', 0.02, 84); },
  tpNail() { this.tone(520, 0.05, 'square', 0.04, 260); this.noise(0.06, { f: 1800, to: 600, vol: 0.07 }); },
  tpWin() { [0, 4, 7, 12, 16, 19].forEach((n, i) => this.tone(294 * Math.pow(2, n / 12), 0.4, 'triangle', 0.05, null, i * 0.08)); },
});

MODES.tidedig = {
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump <kbd>F</kbd> hold to dig', bo: '<kbd>←</kbd><kbd>→</kbd> move <kbd>↑</kbd> jump <kbd>/</kbd> scoop, then throw' },
  medals: { bronze: 'Win the treasure back from King Pinch', goals: [{ key: 'time', gold: 170, silver: 270 }, { key: 'coins', gold: 48, silver: 34, more: true, word: 'doubloon' }, { key: 'ouch', gold: 4, silver: 10, word: 'knock' }] },
  medalValues() { return { coins: Pickups.got, ouch: G.mst.ouch }; },
  stats() { const s = G.mst; return [{ label: 'Doubloons', value: Pickups.got + ' of ' + Pickups.total }, { label: 'Sand dug', value: s.dug + ' heaps' }, { label: 'Buckets', value: String(s.buckets) }, { label: 'Knocked over', value: String(s.ouch) }]; },

  setup(st, L) {
    const gy = TIDE.gy; Object.assign(st, { part: -1, at: 0, dug: 0, buckets: 0, ouch: 0, bucket: 0, blobs: [], tool: [0, 0], cool: [0, 0], wave: { t: 3.2, x: null, foam: 0 }, chest: null, k: { x: 21.5 * T, y: gy, s: 'none', t: 0, face: 1, tilt: 0, sink: 1, up: [0, 0], open: 0.3, round: 0, dig: 0, wet: 0, look: 0 }, noise: 0, leaks: [{ x: 95.7, y: 17.4, t: 0, hit: 0 }, { x: 98.6, y: 15.9, t: 0, hit: 0 }], flood: null, gateU: 0, prev: [0, 0], crack: {}, drop: {}, slideT: 0, clods: [], cross: 0 });
    const pool = (x0, x1, y, h) => Pools.add({ x: x0 * T, y, w: (x1 - x0 + 1) * T, h });
    st.pit = { x0: 15, x1: 17, d: 0, floor: 20, take: 17, pool: pool(15, 17, 23 * T, 0) };
    st.sup = { x0: 34, x1: 36, endless: true, pool: pool(34, 36, 16 * T + 9, 21) };
    st.bas = { x0: 42, x1: 47, d: 26, floor: 27, take: 0, give: 60, pool: pool(42, 47, 26 * T, T) };
    st.hold = { x0: 101, x1: 107, d: 176, floor: 27, take: 19, pool: pool(101, 107, 21 * T, 6 * T) };
    st.pa = { x0: 158, x1: 159, endless: true, pool: pool(158, 159, 20 * T + 8, 22) }; st.pb = { x0: 189, x1: 190, endless: true, pool: pool(189, 190, 20 * T + 8, 22) };
    st.tide = [{ x0: 69, x1: 71, endless: true, pool: pool(69, 71, 20 * T + 8, 22) }, { x0: 78, x1: 80, endless: true, pool: pool(78, 80, 20 * T + 8, 22) }];
    st.wat = [st.pit, st.sup, st.bas, st.hold, st.pa, st.pb, ...st.tide]; st.cave = Pools.add({ x: 97 * T, y: 42 * T, w: 31 * T, h: 0 }); st.cave2 = Pools.add({ x: 128 * T, y: 42 * T, w: 6 * T, h: 0 }); st.shaft = Pools.add({ x: 134 * T, y: 42 * T, w: 6 * T, h: 0 });
    st.raft = Movers.add({ kind: 'raft', x: 42 * T, y: 26 * T, w: 180, h: 14 }); st.boat = Movers.add({ kind: 'boat', x: 134.5 * T, y: 42 * T - 24, w: 150, h: 20 });
    const B = (n, x0, y0, x1, y1, up = 0) => Pickups.line('doubloon', n, x0 * T, y0 * T, x1 * T, y1 * T, up);
    B(3, 9, 18.8, 12, 18.8, 20); B(3, 25.5, 18.6, 27.5, 18.6); B(3, 30.6, 16.4, 35, 13.6, 24); B(4, 49, 16.5, 49, 18.5); B(4, 51, 11.8, 55.6, 11.8, 16); B(2, 61.5, 18.6, 62.5, 18.6); for (const x of TIDE.rocks) B(2, x + 0.5, 15.8, x + 1.5, 15.8); B(3, 86, 18.8, 90, 18.8); B(2, 95.4, 18.8, 97.4, 18.8); B(3, 104.5, 28, 104.5, 32); B(3, 109, 40.8, 111.6, 40.8); B(3, 115.8, 40.6, 118, 40.6); B(3, 123, 40.8, 127, 40.8); for (const y of [30, 24, 18]) B(3, 135.4, y, 138.6, y); B(4, 142, 6.4, 151, 6.4, 60);
    st.crabs = [[51, 55.4, 13], [68, 73, 20], [76.6, 81.6, 20], [85, 91, 20], [196, 203, 20], [198, 206, 20]].map(([a, b, y], i) => ({ a: a * T, b: b * T, x: (a + b) / 2 * T, y: y * T, d: i & 1 ? 1 : -1, s: 'walk', t: 0, friend: i > 3, coin: i > 3 ? null : (Pickups.add('doubloon', 0, 0), Pickups.list[Pickups.list.length - 1]) }));
    Pickups.total += 6; // (what the king will spill, two each time he goes over)
    this.dress(gy);
  },
  // ---------- the shovel
  sandAt: (x, y) => tile(x, y) === '%',
  dig(st, p) {
    if (p.x > 150 * T) return false; st.digT = G.time;
    // in front (two high), then what is right over the head (on the boat: as far as the ceiling), then under the feet (whatever he
    // stands on, be it by a hair: or he digs for ever and doesn't come down)
    const cx = p.x + p.w / 2, r = Math.floor((p.y + p.h - 4) / T), c = Math.floor(cx / T), f = p.face, front = Math.floor((cx + f * 25) / T), S = this.sandAt; let hit = null; const down = p.input.down;
    if (!down) { if (S(front, r)) hit = [[front, r], [front, r - 1]]; else if (S(front, r - 1)) hit = [[front, r - 1]]; else { for (let y = r - 1; y >= r - (p.onMover ? 5 : 3) && !hit; y--) { if (S(c, y)) hit = [[c, y]]; else if ('#W'.includes(tile(c, y))) break; } } }
    if (!hit) for (const x of [c, Math.floor(p.x / T), Math.floor((p.x + p.w - 0.01) / T)]) if (!hit && S(x, r + 1)) hit = [[x, r + 1]];
    // in the hole: nothing left in front or below, so he turns round
    if (!hit && st.at < 1 && !down) for (const y of [r, r - 1]) if (!hit && S(c - f, y) && c - f >= 15 && c - f <= 17) { hit = [[c - f, y]]; p.face = -f; }
    // the treasure first: the way on is the crab's, and he hasn't come yet
    if (hit && st.at < 1 && hit[0][0] >= TIDE.dune[0]) { if (!(st.firstT > G.time)) { st.firstT = G.time + 2; Sfx.play('tpDig', 0.5); FX.word('First dig at the X!', p.x - 20, p.y - 26, '#fff2c8', 22); FX.dust(cx + f * 22, p.y + p.h - 12, 0, 3, 'rgba(226,200,150,0.7)'); } return true; }
    if (!hit) return false; const W0 = st.pit, inPit = hit[0][0] >= 15 && hit[0][0] <= 17 && hit[0][1] >= 20 && hit[0][1] < 23, k = inPit ? W0 : hit[0][1] >= 27 && hit[0][1] < 30 && hit[0][0] > 100 && hit[0][0] < 108 ? st.hold : null;
    if (k && (inPit ? k.pool.y < hit[0][1] * T - 24 : k.d > 26)) { if (!(st.glugT > G.time)) { st.glugT = G.time + 1.1; Sfx.play('tpGlug'); FX.word('Glug! Too deep', p.x + 11, p.y - 20, '#bfeeff', 18); FX.bubbles(cx, p.y + 20, 6); } return true; }
    let n = 0; for (const [x, y] of hit) if (S(x, y)) { n++; if (TIDE.boards(x, y)) { this.board(st, x, y); continue; } st.dug++; this.loose(x, y); }
    if (n) { Sfx.play('tpDig', 0.9 + Math.random() * 0.3); if (inPit) { let deep = 20; for (let x = 15; x < 18; x++) for (let y = 20; y < 23; y++) if (tile(x, y) !== '%') deep = Math.max(deep, y + 1); W0.floor = deep; } } return n > 0;
  },
  // a cell of sand comes apart
  loose(x, y, n = 5) { const X = (x + 0.5) * T, Y = (y + 0.5) * T; G.level.grid[y][x] = '.'; FX.shards(X, Y, n, ['#e6cd98', '#c9a468', '#f3e2b8'], 210); FX.dust(X, Y + 10, 0, 2, 'rgba(226,200,150,0.8)'); },
  // a board of the old floors: one blow cracks it, the next breaks it, and the sand that lay on it comes down
  board(st, x, y) {
    const k = x + ',' + y, X = (x + 0.5) * T, Y = (y + 0.8) * T; if (!st.crack[k]) { st.crack[k] = 1; Sfx.play('tpNail'); FX.shards(X, Y, 4, ['#b98b57', '#8a5f3e'], 170); return; }
    G.level.grid[y][x] = '.'; st.dug++; Sfx.play('crack'); FX.shards(X, Y, 8, ['#b98b57', '#8a5f3e', '#d9b07c'], 260); if (this.sandAt(x, y - 1) && !TIDE.boards(x, y - 1) && y !== 29) { G.level.grid[y - 1][x] = '.'; st.clods.push({ x: X, y: (y - 0.5) * T, vy: 60 }); }
  },
  // sand that nothing holds slides down, row by row. It never buries anybody: over a head it comes apart
  slide(st, dt) {
    const g = G.level.grid, F = st.flood; if ((st.slideT -= dt) <= 0) {
      st.slideT = 0.065; for (const [x0, x1, y0, y1] of TIDE.loose) for (let x = x0; x <= x1; x++) for (let y = y1 - 1; y >= y0; y--) if (g[y][x] === '%' && g[y + 1][x] === '.') {
        if (G.players.some(p => p.alive && p.x + p.w > x * T + 1 && p.x < (x + 1) * T - 1 && p.y + p.h > (y + 1) * T + 1 && p.y < (y + 2) * T)) { this.loose(x, y, 7); continue; }
        g[y][x] = '.'; g[y + 1][x] = '%'; st.drop[x + ',' + (y + 1)] = G.time; if (g[y + 2] && g[y + 2][x] !== '.') { FX.dust((x + 0.5) * T, (y + 2) * T - 3, 0, 2, 'rgba(226,200,150,0.7)'); if (!(st.thudT > G.time)) { st.thudT = G.time + 0.12; Sfx.play('tpDig', 0.6); } }
      }
    }
    // Bo can't dig. If the sand in the cleft lies so low that nobody can climb out and Bo has dropped in, or if Bo stands before it
    // and Pip went over the top, it runs out at its foot by itself
    const [a, b, y0, y1] = TIDE.arch, [pip, bo] = G.players, N = p => (p.x + p.w / 2) / T, x = N(bo), feet = (bo.y + bo.h) / T, left = [a, b].filter(c => g[y1][c] === '%'); let top = y1; for (const c of left) while (top > y0 && g[top - 1][c] === '%') top--;
    const shut = left.length && bo.alive && (x > a && x < b + 1 ? feet > y0 + 0.1 && top > y0 + 3 : x > a - 2.4 && x < a && feet > y0 + 3 && N(pip) > b + 1.6);
    st.ebb = shut ? (st.ebb || 0) + dt : 0; if (st.ebb > 1.2) { st.ebb -= 0.3; for (const c of left) this.loose(c, y1, 3); Sfx.play('tpDig', 0.5); }
    for (const c of st.clods) { c.vy += 1100 * dt; c.y += c.vy * dt; const on = G.players.some(p => p.alive && Math.abs(p.x + p.w / 2 - c.x) < 24 && c.y > p.y - 10 && c.y < p.y + p.h), deep = F ? F.by - 6 : 1e9; if (on || c.y > deep) { c.dead = true; Sfx.play('tpDig', 0.7); FX.shards(c.x, c.y, 9, ['#e6cd98', '#c9a468', '#f3e2b8'], 200); FX.dust(c.x, c.y, 0, 4, 'rgba(226,200,150,0.8)'); if (F && !on) F.leak = Math.min(0.94, F.leak + 0.012); } } st.clods = st.clods.filter(c => !c.dead);
  },
  // ---------- the bucket
  scoop(st, p) {
    const cx = p.x + p.w / 2, f = p.y + p.h; for (const q of st.wat) { if (cx < q.x0 * T - 40 || cx > (q.x1 + 1) * T + 40 || f < q.pool.y - (q === st.hold || q === st.bas ? 230 : q === st.pit ? 120 : 60) || f > q.floor * T + 40 || (q.take === 0 && !q.endless) || (!q.endless && q.d < 5)) continue; if (!q.endless) q.d = Math.max(0, q.d - q.take); st.bucket = 1; st.buckets++; Sfx.play('tpScoop'); FX.splash(clamp(cx + p.face * 14, q.x0 * T + 8, (q.x1 + 1) * T - 8), q.pool.y, 0.5); return true; } return false;
  },
  throwIt(st, p) { st.bucket = 0; Sfx.play('tpThrow'); st.blobs.push({ x: p.x + p.w / 2 + p.face * 14, y: p.y + 2, vx: p.face * 330 + p.vx * 0.4, vy: -230, t: 0, tr: [] }); },
  blobs(st, dt) {
    for (const b of st.blobs) {
      b.t += dt; b.vy += 1050 * dt; if (b.x > 42 * T && b.x < 48 * T && b.y > 13 * T && b.vx > 0) b.vx *= 1 - dt * 7; b.x += b.vx * dt; b.y += b.vy * dt; if (Math.random() < dt * 34) fxAdd({ kind: 'drop', x: b.x - b.vx * 0.05 * Math.random(), y: b.y + (Math.random() - 0.5) * 14, vx: b.vx * (0.25 + 0.5 * Math.random()), vy: b.vy * 0.3 - 90 * Math.random(), life: 0.3 + 0.2 * Math.random(), col: '#bff0ff', size: 1.8 + 1.8 * Math.random(), grav: 900 });
      const k = st.k, q = st.wat.find(q => b.x > q.x0 * T && b.x < (q.x1 + 1) * T && b.y > q.pool.y), hitK = ['walk', 'raise', 'stuck', 'sleep'].includes(k.s) && Math.abs(b.x - k.x) < 78 && b.y > k.y - 128 && b.y < k.y; const cr = st.crabs.find(c => c.s === 'walk' && !c.friend && Math.hypot(c.x - b.x, c.y - 12 - b.y) < 30);
      if (hitK) { b.dead = true; this.splashKing(st); } else if (cr) { b.dead = true; this.flip(st, cr, Math.sign(b.vx)); } else if (q) { b.dead = true; Pools.splash(b.x, q.pool, 1.1); if (q.give) { q.d = Math.min(q.d + q.give, 11 * T + 4); st.basN = (st.basN || 0) + 1; st.basT = G.time; } else if (!q.endless) q.d += q.take; } else if ('#%WG'.includes(tile(Math.floor(b.x / T), Math.floor(b.y / T)))) { b.dead = true; Sfx.play('splash'); }
      if (b.dead) { FX.splash(b.x, b.y, 0.9); FX.ring(b.x, b.y, 34, '#d8f8ff', 4, 0.3); }
    } st.blobs = st.blobs.filter(b => !b.dead && b.t < 3);
  },
  flip(st, c, d) { c.s = 'flip'; c.t = 0; c.vy = -240; c.d = d || 1; Sfx.play('bonk'); FX.hit(c.x, c.y - 12, { k: 0.4 }); if (c.coin) { c.coin.r = 18; } },
  ouch(st, p, vx, vy, stun = 0.6) { if (p.stun > 0 || !p.alive || st.safe && st.safe[p.id] > G.time) return; p.vx = vx; p.carryVx = vx * 0.4; p.vy = vy; p.stun = stun; p.knockT = stun * 0.7; p.grounded = false; st.ouch++; (st.safe = st.safe || [0, 0])[p.id] = G.time + stun + 1; Sfx.play('bonk'); rumble(p.id, 0.4, 0.6, 160); FX.hit(p.x + 11, p.y + 13, { k: 0.7 }); },

  // ---------- King Pinch
  splashKing(st) { const k = st.k; if (k.s === 'sleep') { st.noise = 1; return; } k.s = 'daze'; k.t = 0; k.wet = 1; st.kT = G.time; k.up = [0, 0]; Sfx.play('splash'); Sfx.play('tpKing'); FX.word('PTHBBT!', k.x, k.y - 150, '#bff0ff', 28); fxShake(0.12); hitStop(0.05); FX.splash(k.x, k.y - 90, 1.6); },
  kingStep(st, dt) {
    const k = st.k, ps = G.players, gy = TIDE.gy; k.t += dt; k.wet = Math.max(0, k.wet - dt * 0.3); const near = ps.filter(p => p.alive).sort((a, b) => Math.abs(a.x - k.x) - Math.abs(b.x - k.x)), tg = near.length ? near[k.pick || 0] || near[0] : ps[0], tx = tg.x + tg.w / 2;
    if (k.s === 'steal') {
      // up out of the sand, the chest in his claw, down again
      const u = k.t; k.sink = u < 0.5 ? 1 - u * 2 : u < 2.5 ? 0 : Math.min(1, (u - 2.5) * 2); k.open = 0.3; k.up = [u > 0.6 && u < 2.7 ? 1 : 0, 0.3 + 0.2 * Math.sin(u * 9)]; k.look = u < 1.2 ? -1 : 1; if (u < 0.5 && Math.random() < dt * 60) FX.dust(k.x + (Math.random() - 0.5) * 120, gy, 0, 2, 'rgba(226,200,150,0.8)'); if (!k.ha && u > 1.1) { k.ha = 1; Sfx.play('tpHaha'); FX.word('MINE! HA HA!', k.x, gy - 170, '#ffd447', 28); } if (u > 3) { k.s = 'none'; st.at = 1; st.chest = null; HUD.chapter('After him!', 'Pip digs, Bo carries the water'); } return;
    }
    if (k.s === 'sleep') { k.sink = 0; if ((k.sn = (k.sn || 0) - dt) < 0 && Math.abs(ps[0].x - k.x) < 700) { k.sn = 2.4; Sfx.play('tpSnore'); fxAdd({ kind: 'word', str: 'Z', x: k.x + 40, y: k.y - 130, vx: 16, vy: -40, life: 1.8, col: '#d8fff4', size: 24, grav: 0, drag: 0.2 }); } return; }
    if (k.s === 'none' || k.s === 'gone') return;
    if (k.s === 'grump') { k.up = [Math.sin(k.t * 14), Math.cos(k.t * 14)]; if (k.t > 1.7) { k.s = 'sleep'; k.up = [0, 0]; } return; }
    if (k.s === 'rise') { k.sink = Math.max(0, 1 - k.t / 0.7); k.up = [k.t > 0.6 ? 1 : 0, k.t > 0.6 ? 1 : 0]; if (!k.ha2 && k.t > 0.7) { k.ha2 = 1; Sfx.play('tpKing'); fxShake(0.4); FX.word('GIVE IT BACK!', k.x, gy - 170, '#ffd447', 30); } if (k.t > 1.9) { k.s = 'walk'; k.t = 0; } return; }
    if (!st.done) Cam.show(156.4 * T, gy - 445, 35.6 * T, 600, 0.2);
    const R = k.round, A = TIDE.arena;
    if (k.s === 'walk') { k.sink = Math.max(0, k.sink - dt * 3); k.up = [0.15 + 0.1 * Math.sin(k.t * 8), 0.15 + 0.1 * Math.cos(k.t * 8)]; const d = Math.sign(tx - k.x); k.face = d || 1; if (Math.abs(tx - k.x) > 60) k.x += d * (62 + R * 16) * dt; k.x = clamp(k.x, (A[0] + 4.5) * T, (A[1] - 4) * T); k.look = d; if ((k.st = (k.st || 0) - dt) < 0) { k.st = 0.3; Sfx.play('tpClack'); } if (k.t > 1.5 - R * 0.2) { k.t = 0; k.n = (k.n || 0) + 1; k.pick = k.n & 1; if (R && k.n % 2 === 0) { k.s = 'burrow'; Sfx.play('tpDig', 0.5); } else { k.s = 'raise'; k.tx = tx; k.side = tx > k.x ? 1 : 0; Sfx.play('tpKing'); } } }
    else if (k.s === 'raise') { const D = 1.02 - R * 0.13, u = k.t / D; if (u < 0.55) k.tx += clamp(tx - k.tx, -190 * dt, 190 * dt); k.tx = clamp(k.tx, k.x - 210, k.x + 210); k.side = k.tx > k.x ? 1 : 0; k.up = [0, 0]; k.up[k.side] = Math.min(1, u * 2.4); k.open = 0.7; if (u >= 1) { k.s = 'stuck'; k.t = 0; Sfx.play('tpSlam'); fxShake(0.35); Cam.kick(0, 9); FX.ring(k.tx, gy - 6, 90, '#ffe9b0', 7, 0.4); FX.dust(k.tx, gy, 0, 14, 'rgba(226,200,150,0.8)'); for (const p of ps) if (p.alive && Math.abs(p.x + p.w / 2 - k.tx) < 48 && p.y + p.h > gy - 46) this.ouch(st, p, Math.sign(p.x + 11 - k.tx || 1) * 330, -330); } }
    else if (k.s === 'stuck') { k.up = [0, 0]; k.up[k.side] = -1; if (k.t > 1.5 - R * 0.15) { k.s = 'walk'; k.t = 0; } }
    else if (k.s === 'burrow') { k.sink = Math.min(1, k.t * 2.4); if (k.t > 0.45 && k.t < 2) { k.x += clamp(tx - k.x, -(230 + R * 20) * dt, (230 + R * 20) * dt); if (Math.random() < dt * 40) FX.dust(k.x, gy, 0, 2, 'rgba(226,200,150,0.8)'); } if (k.t > 2.55 - R * 0.15) { k.s = 'burst'; k.t = 0; Sfx.play('tpSlam'); fxShake(0.35); FX.shards(k.x, gy, 26, ['#e6cd98', '#c9a468', '#f3e2b8'], 420); for (const p of ps) if (p.alive && Math.abs(p.x + p.w / 2 - k.x) < 74 && p.y + p.h > gy - 70) this.ouch(st, p, Math.sign(p.x + 11 - k.x || 1) * 300, -520, 0.8); } }
    else if (k.s === 'burst') { k.sink = Math.max(0, 1 - k.t * 5); k.up = [1, 1]; if (k.t > 0.7) { k.s = 'walk'; k.t = 0.2; } }
    else if (k.s === 'daze') { k.sink = Math.max(0, k.sink - dt * 3); k.up = [0.35 + 0.2 * Math.sin(k.t * 13), 0.35 + 0.2 * Math.cos(k.t * 13)]; k.tilt = Math.sin(k.t * 7) * 0.05 + k.dig * 0.22 * (k.ds || 1); if (k.t > 5) { k.s = 'walk'; k.t = 0; k.dig = 0; k.tilt = 0; } }
    else if (k.s === 'flip') { k.tilt = Math.min(Math.PI, k.tilt + dt * 9); if (k.t > 2.3) { k.tilt = 0; if (k.round >= 3) { k.s = 'beaten'; k.t = 0; k.up = [0, 0]; } else { k.s = 'walk'; k.t = 0.4; FX.dust(k.x, gy, 0, 10); } } }
    else if (k.s === 'beaten') { k.sink = 0; k.tilt = 0; k.up = [0.2, k.t > 1 ? 0.6 + 0.3 * Math.sin(k.t * 6) : 0]; if (!st.done && k.t > 0.7) this.win(st); }
  },
  digKing(st, p) {
    const k = st.k; st.kT = G.time; k.dig += 0.145; k.ds = p.x + 11 > k.x ? 1 : -1; Sfx.play('tpDig', 0.8); FX.shards(k.x + k.ds * 50, TIDE.gy - 4, 9, ['#e6cd98', '#c9a468', '#f3e2b8'], 260); fxShake(0.06);
    if (k.dig >= 1) { k.dig = 0; k.round++; k.s = 'flip'; k.t = 0; k.wet = 0; Sfx.play('tpSlam'); Sfx.play('tpKing'); hitStop(0.09); fxShake(0.45); Cam.punch(0.07); FX.word(['Timber!', 'Again!', 'KING OVERBOARD!'][k.round - 1] || 'Whoa!', k.x, TIDE.gy - 170, '#ffd447', 32); FX.dust(k.x, TIDE.gy, 0, 18, 'rgba(226,200,150,0.8)'); st.rain = (st.rain || 0) + 1; }
  },
  win(st) { st.done = 0.001; Sfx.play('tpWin'); HUD.chapter('All right, all right!', 'King Pinch would rather come to the party'); st.chest = { x: st.k.x - 130, y: TIDE.gy, open: 1, t: 0 }; G.level.sw.G.keep = Infinity; for (let y = 9; y < 20; y++) G.level.grid[y][TIDE.gate] = '.'; for (let i = 0; i < 30; i++) fxAdd({ kind: 'dot', x: st.chest.x, y: TIDE.gy - 40, vx: (Math.random() - 0.5) * 380, vy: -200 - Math.random() * 340, life: 1.3, col: i & 1 ? '#ffc53d' : '#fff0a0', size: 4, grav: 760 }); },

  // ---------- the gold boat
  floodStart(st) { const F = st.flood = { t: 0, by: 42 * T - 24, leak: 0, stop: 0, claw: null, cl: 4.5, n: 0, near: 0 }; st.at = 6; F.t = 0; Sfx.play('tpKing'); Sfx.play('tpWave'); fxShake(0.6); HUD.chapter('The Flood!', 'Pip: dig the ceiling! Bo: bail the boat!'); st.k.s = 'gone'; FX.word('WHO’S THERE?!', st.k.x, st.k.y - 150, '#ffd447', 30); st.k.up = [1, 1]; },
  floodReset(st) { const F = st.flood, g = G.level.grid; for (const y of TIDE.layers) if (!F.tries || (y + 2) * T <= F.by) for (let x = 134; x < 140; x++) { g[y][x] = '%'; g[y + 1][x] = '%'; } st.crack = {}; st.clods = []; Object.assign(F, { by: 37 * T, leak: 0, stop: 0, claw: null, cl: 5, t: 3, tries: Math.min(4, (F.tries || 0) + 1) }); st.ouch++; // (each time the sea is a little more patient, and from the second time on the ceilings they came through stay open)
    FX.word('GLUG GLUG!', 137 * T, 35 * T, '#bff0ff', 30); Sfx.play('tpGlug'); Lumen.flash('#7fd8f0', 0.3); G.players.forEach((p, i) => { p.x = (135.6 + i * 1.8) * T; p.y = F.by - PH; p.vx = p.vy = 0; p.stun = 0.4; }); this.floodMove(st); },
  floodMove(st) { const F = st.flood; Movers.to(st.boat, 134.5 * T, F.by + Math.sin(G.time * 2.4) * 1.5); const wy = F.by + 9; st.shaft.y = wy; st.shaft.h = 42 * T - wy; st.cave.y = Math.max(wy, 34.4 * T); st.cave.h = 42 * T - st.cave.y; st.cave2.y = Math.max(wy, 37.1 * T); st.cave2.h = 42 * T - st.cave2.y; },
  floodStep(st, dt) {
    const F = st.flood, ps = G.players, m = st.boat; F.t += dt; if (F.fly !== undefined) return this.fly(st, dt); if (F.t < 1.2) { if (Math.random() < dt * 40) FX.splash((98 + Math.random() * 30) * T, 42 * T, 0.7); return; }
    // nobody is left below
    for (const p of ps) if (p.alive && (p.x + p.w < 134 * T || p.y > F.by + 40)) { p.x = (p.id ? 137.6 : 135.6) * T; p.y = F.by - PH - 4; p.vy = 0; }
    const g = G.level.grid, L = TIDE.layers.find(y => (y + 2) * T <= F.by - 30 && [0, 1].some(d => g[y + d].slice(134, 140).includes('%'))), left = L === undefined ? 0 : [0, 1].reduce((n, d) => n + g[L + d].slice(134, 140).filter(c => c === '%').length, 0), roof = L === undefined ? -1e9 : (L + 2) * T + 44; F.left = left; F.layer = L;
    if (left && left <= 3 && F.by <= roof + 14) { for (const d of [0, 1]) for (let x = 134; x < 140; x++) if (g[L + d][x] === '%') { g[L + d][x] = '.'; FX.shards((x + 0.5) * T, (L + d + 0.5) * T, 7, d ? ['#b98b57', '#8a5f3e', '#d9b07c'] : ['#e6cd98', '#c9a468'], 300); } Sfx.play('tpSlam'); fxShake(0.2); FX.word('Through!', 137 * T, (L + 1) * T, '#ffd447', 26); }
    const v = 34 + 8 * TIDE.layers.filter(y => (y + 2) * T > F.by).length; F.by = Math.max(left > 3 || left && F.by > roof ? roof : -1e9, F.by - v * dt * (F.t < 3 ? 2.2 : 1)); const stuck = left && F.by <= roof + 1; F.stop = stuck ? F.stop + dt : Math.max(0, F.stop - dt * 2); if (stuck && F.stop > 1.5 && Math.random() < dt * 6) FX.bubbles((134.5 + Math.random() * 5) * T, F.by, 2);
    F.leak = Math.min(1, F.leak + dt * 0.1 / (1 + 0.4 * (F.tries || 0))); if (F.stop > 9 + 4 * (F.tries || 0) || F.leak >= 1) { this.floodReset(st); return; }
    // claws from below
    F.cl -= dt; if (!F.claw && F.cl <= 0 && F.by < 34 * T && F.by > 14 * T) { const p = ps[F.n++ & 1], s = p.x + p.w / 2 > 137 * T ? 1 : 0; F.claw = { s, t: 0, hit: false }; Sfx.play('tpClack'); }
    if (F.claw) { const C2 = F.claw, x = (C2.s ? 138.2 : 135.8) * T; C2.t += dt; C2.x = x; if (C2.t < 1.15) { if (Math.random() < dt * 40) FX.bubbles(x + (Math.random() - 0.5) * 50, F.by + 8, 1); } else if (!C2.hit) { C2.hit = true; Sfx.play('tpSlam'); fxShake(0.22); FX.splash(x, F.by, 1.5); F.leak = Math.min(0.96, F.leak + 0.08); for (const p of ps) if (p.alive && Math.abs(p.x + p.w / 2 - x) < 42 && p.y + p.h > F.by - 50) this.ouch(st, p, C2.s ? -170 : 170, -230, 0.55); } if (C2.t > 1.8) { F.claw = null; F.cl = 4.6; } }
    this.floodMove(st); Cam.show(137 * T - 285, F.by - 205, 570, 320, 0.15); if (Math.random() < dt * 50) { const d = Math.random() < 0.5 ? -1 : 1; fxAdd({ kind: 'drop', x: m.x + 75 + d * 78, y: F.by + 10, vx: d * 30, vy: -90 - Math.random() * 110, life: 0.5, col: '#d8f8ff', size: 3.4, grav: 700 }); }
    if (F.by <= 13.4 * T) { F.fly = 0; F.x0 = m.x; F.y0 = m.y; Sfx.play('tpWave'); Sfx.play('tpWin'); fxShake(0.5); FX.word('WHEEEE!', 137 * T, 9 * T, '#ffd447', 34); st.at = 7; }
  },
  fly(st, dt) {
    const F = st.flood, m = st.boat, D = 2.3; F.fly += dt; const u = Math.min(1, F.fly / D), x = F.x0 + (161 * T - F.x0) * Math.pow(u, 1.15), y = F.y0 + (TIDE.gy - 30 - F.y0) * u * u * 0.9 + (TIDE.gy - 30 - F.y0) * 0.1 * u - Math.sin(u * Math.PI) * 285; Movers.to(m, x, y); st.shaft.y = Math.max(12.4 * T, F.y0 - 20 * u); st.shaft.h = 42 * T - st.shaft.y; if (u < 0.45) { if (Math.random() < dt * 16) FX.splash(137 * T + (Math.random() - 0.5) * 90, 12 * T, 0.7); } if (Math.random() < dt * 40) fxAdd({ kind: 'drop', x: x + 75, y: y + 30, vx: -60, vy: 40, life: 0.6, col: '#d8f8ff', size: 4, grav: 500 });
    G.players.forEach((p, i) => { if (u < 1) { p.x = x + 34 + i * 58; p.y = y - PH; p.vx = 0; p.vy = 0; p.onMover = m; p.grounded = true; p.pose = 'cheer'; } });
    if (u >= 1 && !F.land) { F.land = 1; Sfx.play('tpSlam'); fxShake(0.5); Cam.kick(0, 12); FX.dust(x + 75, TIDE.gy, 0, 24, 'rgba(226,200,150,0.8)'); FX.shards(x + 75, TIDE.gy - 8, 24, ['#ffc53d', '#fff0a0', '#c98a4e'], 420); st.at = 8; const k = st.k; k.s = 'wait'; k.t = 0; }
  },

  pre(dt) {
    const st = G.mst, ps = G.players; if (st.at === 6 || st.at === 7) this.floodStep(st, dt); if (G.mode !== 'play') return;
    const b = st.bas; Movers.to(st.raft, st.raft.x, b.floor * T - (b.vis || b.d) - 6 + Math.sin(G.time * 1.8) * 1.5);
    // buoyancy: they bob with their heads out, and can jump from there
    for (const p of ps) { p.pose = null; if (!p.alive) continue; const cx = p.x + p.w / 2, f = p.y + p.h, q = Pools.list.find(q => q.h > 14 && cx > q.x && cx < q.x + q.w && f > q.y + 17 && p.y < q.y + q.h + 4); if (!q || p.onMover) continue; const d = f - q.y; p.vy -= dt * (2000 + (d - 17) * 95 + p.vy * 7); if (d < 38) p.coyote = Math.max(p.coyote, 0.06); if (!p.grounded) p.pose = 'swim'; p.vx *= 1 - dt * 1.5; }
  },
  step(dt) {
    const st = G.mst, ps = G.players, L = G.level, gy = TIDE.gy, N = p => (p.x + p.w / 2) / T; Pickups.step(); Pools.step({ onIn: (p, q) => { if (!(p.wetT > G.time)) { Pools.splash(p.x + p.w / 2, q, 0.8); } p.wetT = G.time + 0.4; } });
    // who walks up to the gold boat steps aboard (its deck is a little higher than the floor: nobody stands in its middle)
    if (st.at === 5) for (const p of ps) if (p.alive && p.grounded && !p.onMover && p.y + p.h > st.boat.y + 2 && p.x + p.w > st.boat.x + 6 && p.x < st.boat.x + st.boat.w - 6) { p.vy = -330; p.grounded = false; Sfx.play('tpDig', 0.5); }
    if (st.at < 6 && ps.every(p => p.alive && st.boat.on[p.id])) this.floodStart(st);
    // the tools
    ps.forEach((p, i) => {
      st.cool[i] -= dt; st.tool[i] = Math.max(0, st.tool[i] - dt * 6); const tap2 = p.pendingAct, held = p.input.act; if (tap2) p.pendingAct = false; if (!p.alive || p.stun > 0 || st.cool[i] > 0 || !(tap2 || held && !i)) return;
      if (tap2 && this.swat(st, p)) { st.tool[i] = 1; st.cool[i] = 0.2; return; }
      if (!i) { const k = st.k, lk = st.leaks.find(q => !(q.fix > 0) && Math.abs(N(p) - q.x) < 1.3 && p.y + p.h > 17 * T && p.y + p.h < 21 * T); st.cool[i] = st.at < 1 ? 0.3 : 0.17; st.tool[i] = 1; if (k.s === 'daze' && Math.abs(p.x + 11 - k.x) < 112 && p.y + p.h > gy - 40 && st.at === 8) this.digKing(st, p); // (also from the beached boat)
         else if (lk && st.at === 4) { lk.hit++; Sfx.play('tpNail'); FX.sparks(lk.x * T, lk.y * T, 4); if (lk.hit >= 2) { lk.hit = 0; lk.fix = 9; } } else if (!this.dig(st, p) && tap2) Sfx.play('tpDig', 1.6); return; }
      if (st.at === 6) { if (st.flood.t > 1.2) { st.cool[i] = 0.27; st.tool[i] = 1; st.flood.leak = Math.max(0, st.flood.leak - 0.135); st.buckets++; Sfx.play('tpScoop'); const d = N(p) > 137 ? 1 : -1; for (let q = 0; q < 6; q++) fxAdd({ kind: 'drop', x: p.x + 11, y: p.y, vx: d * (90 + Math.random() * 160), vy: -160 - Math.random() * 90, life: 0.6, col: '#bff0ff', size: 4, grav: 900 }); } return; }
      st.cool[i] = 0.26; st.tool[i] = 1; if (st.bucket) this.throwIt(st, p); else if (!this.scoop(st, p)) Sfx.play('tpThrow');
    });
    this.slide(st, dt); this.blobs(st, dt); this.kingStep(st, dt); if (st.cross || tile(16, 20) !== '%') st.cross = Math.min(1, st.cross + dt * 1.6); this.waters(st, dt); this.crabStep(st, dt);
    // where the story is
    const far = Math.max(...ps.map(p => (p.alive ? N(p) : 0))), back = Math.min(...ps.map(p => N(p))), low = ps.every(p => p.alive && p.y > 33 * T);
    // Pip dug through higher up and Bo can't follow, or stands shut in between two columns of it: the rest of the sand slides down
    for (const [x0, x1, y0, y1] of [TIDE.dune, TIDE.arch]) if (far > x1 + 3 && back < x1 + 1 && back > x0 - 9 && [y1 - 1, y1].some(y => L.grid[y].slice(x0, x1 + 1).includes('%'))) {
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) if (tile(x, y) === '%') { L.grid[y][x] = '.'; FX.shards((x + 0.5) * T, (y + 0.5) * T, 5, ['#e6cd98', '#c9a468', '#f3e2b8'], 210); }
      FX.dust((x0 + x1 + 1) / 2 * T, (y1 + 1) * T, 0, 12, 'rgba(226,200,150,0.8)'); Sfx.play('tpSlam'); fxShake(0.2);
    }
    if (st.at === 1 && far > 31) { st.at = 2; HUD.chapter('The Rock Pools', 'Fill the basin, float the raft'); } if (st.at === 2 && far > 60) { st.at = 3; HUD.chapter('The Tide Flats', 'Big waves! Hide behind a rock'); } if (st.at === 3 && back > 93) { st.at = 4; HUD.chapter('The Wreck', 'Pip: board up the leaks. Bo: bail!'); } if (st.at === 4 && low) { st.at = 5; const k = st.k; k.s = 'sleep'; k.x = 125 * T; k.y = 42 * T; k.sink = 0; k.t = 0; HUD.chapter('The Grotto', 'Shhh... he’s asleep'); }
    if (st.at === 4 && !st.whoosh && [103, 104, 105].some(x => [27, 28, 29].every(y => tile(x, y) !== '%'))) { st.whoosh = 1; for (let x = 103; x < 106; x++) for (let y = 27; y < 30; y++) if (tile(x, y) === '%') L.grid[y][x] = '.'; Sfx.play('tpWave'); fxShake(0.35); FX.word('WHOOOSH!', 104.5 * T, 25 * T, '#bff0ff', 30); }
    if (st.at === 5) this.tiptoe(st, dt); if (st.at === 8) { const k = st.k; if (k.s === 'wait' && k.t > 0.9 || (k.s === 'wait' && (k.t += dt) > 0.9)) { k.s = 'rise'; k.t = 0; k.x = 176 * T; k.y = gy; k.sink = 1; HUD.chapter('King Pinch', 'Bo: splash his face! Pip: dig under him!'); } }
    if (st.at === 8) for (const p of ps) if (p.x < 151.3 * T) { p.x = 151.3 * T; p.vx = Math.max(0, p.vx); }
    if (st.rain) { st.rain--; Pickups.total -= 2; for (let i = 0; i < 2; i++) { const q = Pickups.list.length; Pickups.line('doubloon', 1, st.k.x + (i ? 90 : -90), gy - 40, st.k.x + (i ? 90 : -90), gy - 40); } }
    if (st.done) { if (st.done < 0.5) Cam.shot = null; st.done += dt; st.gateU = Math.min(1, st.gateU + dt); }
    ps.forEach((p, i) => { const k = st.k, fl = st.at === 6; p.mood = !p.alive ? null : p.stun > 0 ? 'wow' : st.done ? 'happy' : fl ? (st.flood.leak > 0.7 || st.flood.stop > 4 ? 'scared' : 'fierce') : st.at === 7 ? 'happy' : k.s === 'steal' ? 'wow' : ['raise', 'burrow'].includes(k.s) && Math.abs(p.x - (k.tx || k.x)) < 120 ? 'scared' : null; if (st.at === 5 && !(p.vy < -20) && p.grounded && Math.abs(p.vx) < 130 && N(p) > 110) p.pose = p.pose || 'crouch'; });
  },
  swat(st, p) { const cx = p.x + p.w / 2, c = st.crabs.find(c => c.s === 'walk' && !c.friend && Math.abs(c.x - cx - p.face * 16) < 38 && Math.abs(c.y - p.y - p.h) < 30); if (!c) return false; this.flip(st, c, p.face); return true; },
  crabStep(st, dt) {
    for (const c of st.crabs) { c.t += dt; if (c.y0 === undefined) c.y0 = c.y; { const wet = x => '.~'.includes(tile(Math.floor(x / T), Math.round(c.y0 / T))), wade = wet(c.x - 10) && wet(c.x + 10) ? 19 : 0; c.y += clamp(c.y0 + wade - c.y, -110 * dt, 110 * dt); } if (c.s === 'walk') { c.x += c.d * (c.friend ? 26 : 46) * dt; if (c.x < c.a) c.d = 1; if (c.x > c.b) c.d = -1; if (c.coin) { c.coin.x = c.x; c.coin.y = c.y - 40; c.coin.r = -40; } if (!c.friend) for (const p of G.players) if (p.alive && Math.abs(p.x + 11 - c.x) < 24 && p.y + p.h > c.y - 22 && p.y < c.y) { if (p.vy > 60 && p.y + p.h < c.y - 6) { p.vy = -430; this.flip(st, c, 1); } else this.ouch(st, p, Math.sign(p.x + 11 - c.x || 1) * 230, -260, 0.35); } } else if (c.s === 'flip') { if (c.coin) { c.coin.x = c.x; c.coin.y = c.y - 34 - Math.min(20, c.t * 60); } if (c.t > 3.2) { c.s = c.coin && !c.coin.off ? 'flip' : 'gone'; if (c.s === 'gone') FX.dust(c.x, c.y, 0, 6); } } }
  },
  tiptoe(st, dt) {
    const k = st.k; st.noise = Math.max(0, st.noise - dt * 0.2); G.players.forEach((p, i) => { const was = st.prev[i]; st.prev[i] = p.vy; const x = (p.x + 11) / T; if (k.s === 'sleep' && p.grounded && was > 330 && x > 110 && x < 134) { const n = clamp((was - 330) / 700, 0.08, 0.42); st.noise += n; FX.ring(p.x + 11, p.y + p.h, 30 + n * 90, '#ffe9b0', 3, 0.4); } });
    if (st.noise >= 1 && k.s === 'sleep') { st.noise = 0; k.s = 'grump'; k.t = 0; Sfx.play('tpKing'); fxShake(0.3); FX.word('WHO’S THERE?', k.x, k.y - 150, '#ffd447', 26); for (const p of G.players) if (p.alive && p.x > 111 * T && !p.onMover) this.ouch(st, p, -420, -280, 0.7); }
  },
  waters(st, dt) {
    const ps = G.players, W0 = st.wave, P0 = st.pit, gy = TIDE.gy; W0.t -= dt; W0.foam = Math.max(0, W0.foam - dt * 0.8);
    // the first hole: every wave runs into it
    if (st.at === 0) {
      if (P0.floor > 20) P0.t = (P0.t || 0) + dt; const ease = clamp(1 - ((P0.t || 0) - 16) / 26, 0.22, 1); // the tide goes out: a slow bucket gets there too
      if (W0.t <= 0) { W0.t = 5.2; W0.foam = 1; Sfx.play('tpWave'); if (P0.floor > 20 && !st.chest) { P0.d = Math.min((P0.floor - 20) * T - 6, P0.d + 26 * ease); FX.splash(15.4 * T, gy, 0.8); } } if (P0.floor > 20 && !st.chest) P0.d = Math.min((P0.floor - 20) * T - 6, P0.d + dt * ease * (9 + 8 * (P0.floor - 20)));
      let left = 0; for (let x = 15; x < 18; x++) for (let y = 20; y < 23; y++) if (tile(x, y) === '%') left++; if (left <= 1 && !st.chest) { for (let x = 15; x < 18; x++) for (let y = 20; y < 23; y++) G.level.grid[y][x] = '.'; P0.floor = 23; st.chest = { x: 16.5 * T, y: 23 * T, t: 0, open: 0 }; Sfx.play('tpWin'); FX.word('TREASURE!', 16.5 * T, 17 * T, '#ffd447', 30); }
      const q = st.chest; if (q && !q.held) { q.t += dt; const u = Math.min(1, q.t / 0.7); q.y = 23 * T - u * 5.4 * T + Math.sin(u * 3.14) * -26; P0.d = Math.min(3 * T - 8, P0.d + dt * 60); if (q.t > 1.3) { q.held = true; const k = st.k; k.s = 'steal'; k.t = 0; Sfx.play('tpSlam'); fxShake(0.4); Cam.show(12 * T, 9 * T, 18 * T, 13 * T, 2.6); } }
    } else if (P0.floor && st.at > 0) P0.d = Math.max(P0.d, 3 * T - 8);
    P0.pool.y = P0.floor * T - P0.d; P0.pool.h = P0.d;
    const b = st.bas; b.vis = b.vis === undefined ? b.d : b.vis + clamp(b.d - b.vis, -90 * dt, 42 * dt); b.pool.y = b.floor * T - b.vis; b.pool.h = b.vis; const row = Math.floor((b.pool.y + 8) / T), open = x => [0, 1, 2, 3, 4].some(i => row + i > 13 && row + i < 19 && tile(x, row + i) === '.'); b.pool.w = (6 + (open(48) ? 1 : 0) + (open(48) && open(49) ? 1 : 0)) * T;
    // the wreck: leaks run until a board is on them
    const H0 = st.hold; if (st.whoosh) { H0.d = Math.max(0, H0.d - dt * 260); if (st.at === 4) for (const p of ps) if (p.x > 101 * T && p.y > 20 * T && p.y < 30 * T) p.x += clamp(104.5 * T - p.x - 11, -160 * dt, 160 * dt); } else if (st.at === 4) { for (const q of st.leaks) { q.fix = Math.max(0, (q.fix || 0) - dt); if (!q.fix) { H0.d = Math.min(188, H0.d + dt * 8); if (Math.random() < dt * 26) fxAdd({ kind: 'drop', x: q.x * T, y: q.y * T, vx: 60 + Math.random() * 70, vy: -30, life: 0.6, col: '#bff0ff', size: 4, grav: 700 }); } } } H0.pool.y = H0.floor * T - H0.d; H0.pool.h = H0.d;
    // the flats: a wave from the right (whoever has been washed away gets a longer calm)
    if (st.at === 3) { const inF = ps.some(p => p.x > 62 * T && p.x < 92 * T); if (W0.x === null) { if (inF) { W0.next = (W0.next === undefined ? 2.6 : W0.next) - dt; if (W0.next < 1.3 && !W0.warn) { W0.warn = true; Sfx.play('tpWave'); HUD.say('A big wave!', 1.2); } if (W0.next <= 0) { W0.x = 92 * T; W0.warn = false; W0.next = 5 + Math.min(3, (W0.hits || 0) * 0.75); } } } else {
      const was = W0.x; W0.x -= 430 * dt; for (const r of TIDE.rocks) if (was > (r + 2) * T && W0.x <= (r + 2) * T) { FX.splash((r + 1) * T, 17 * T, 2); fxShake(0.12); Sfx.play('splash'); } if (Math.random() < dt * 60) fxAdd({ kind: 'drop', x: W0.x, y: gy - 50, vx: -200, vy: -120 - Math.random() * 120, life: 0.6, col: '#e8fcff', size: 4, grav: 800 });
      for (const p of ps) { const x = (p.x + 11) / T; if (p.alive && Math.abs(p.x + 11 - W0.x) < 24 && p.y + p.h > gy - 50 && !TIDE.rocks.some(r => x > r - 2.4 && x < r + 0.2)) { this.ouch(st, p, -430, -210, 0.7); Pools.wave(p.x, 100); W0.hits = (W0.hits || 0) + 1; } } if (W0.x < 65 * T) { W0.x = null; FX.splash(64.4 * T, gy - 20, 1.4); } } }
  },
  onKill() {},

  hud() {
    const st = G.mst, ps = G.players, k = st.k; HUD.count(0, c => PICKUP_ART.doubloon(c, 0), Pickups.got, Pickups.total); if (G.mode !== 'play') return; const N = p => (p.x + p.w / 2) / T, [a, b] = ps;
    if (st.at === 0 && !st.chest) { const by = Math.abs(N(a) - 16.5) < 2, idle = G.time - (st.digT || 0) > 2; if (st.dug < 3 || !by) HUD.point(16.5 * T, 19 * T, { text: 'X marks the spot' }); else if (idle) { let s = null; for (let y = 22; y > 19; y--) for (let x = 15; x < 18; x++) if (tile(x, y) === '%') s = [x, y]; if (s) HUD.point((s[0] + 0.5) * T, s[1] * T, { col: PCOL[0] }); } if (by && (st.dug < 3 || idle)) HUD.prompt(0, 'act', 'Hold to dig'); if (st.pit.d > 14 && Math.abs(N(b) - 16.5) < 4) HUD.prompt(1, 'act', st.bucket ? 'Throw it away' : 'Scoop'); }
    if (st.at === 1 && N(a) > 22 && tile(TIDE.dune[1], 19) === '%') HUD.prompt(0, 'act', 'Hold to dig through'); if (st.at === 2 && st.bas.d < 10 * T) { if (!st.bucket && N(b) > 32 && N(b) < 38) HUD.prompt(1, 'act', 'Scoop'); if (st.bucket && N(b) > 39) HUD.prompt(1, 'act', 'Throw it in'); if ((st.basN || 0) < 3 || G.time - st.basT > 4 || N(b) > 41.8) HUD.point(st.bucket ? 44.5 * T : 35.5 * T, st.bucket ? 18 * T : 15 * T, { col: PCOL[1] }); }
    if ((st.at === 2 || st.at === 3) && st.bas.vis > 10.3 * T) ps.forEach((p, i) => { if (N(p) > 32 && N(p) < 50.4 && p.y + p.h > 13 * T + 4) HUD.point((N(p) < 41 ? 44 : 49.4) * T, 12.4 * T, { col: PCOL[i], text: N(p) < 41 ? '' : 'Up and over' }); });
    if (st.at === 4 && !st.whoosh) { if (st.hold.d < 24) HUD.point(104.5 * T, 26 * T, { text: 'Dig here', col: PCOL[0] }); if (N(a) > 102.7 && N(a) < 106.3 && a.y > 23 * T) HUD.prompt(0, 'act', st.hold.d < 27 ? 'Hold to dig' : 'Wait for Bo');  const l = st.leaks.find(q => !q.fix && Math.abs(N(a) - q.x) < 1.3); if (l) HUD.prompt(0, 'act', 'Board it up'); if (N(b) > 98.6) HUD.prompt(1, 'act', st.bucket ? 'Throw it out' : 'Scoop'); }
    if (st.at === 5) { if (st.noise > 0.03) HUD.meter(k.x, k.y - 172, 90, Math.min(1, st.noise), st.noise > 0.6 ? '#ff5f5f' : C.gold); HUD.point(137 * T, 39.6 * T, { text: 'Both aboard' }); }
    if (st.at === 6 && st.flood.t > 1.2) { const F = st.flood; if (F.left > 3) { HUD.prompt(0, 'act', 'Hold to dig up!'); if (F.stop > 1) { const g = G.level.grid; let c = null; for (const y of [F.layer + 1, F.layer]) for (let x = 134; x < 140; x++) if (g[y][x] === '%' && (!c || Math.abs(x + 0.5 - N(a)) < Math.abs(c - N(a)) && y > F.layer)) c = x + 0.5; if (c && Math.abs(c - N(a)) > 0.8) HUD.point(c * T, (F.layer + 2) * T + 16, { col: PCOL[0] }); } } if (F.leak > 0.35) HUD.prompt(1, 'act', 'Bail!'); HUD.meter(b.x + 11, b.y - 52, 54, F.leak, F.leak > 0.7 ? '#ff5f5f' : '#7fd8f4'); if (F.stop > 2) HUD.meter(137 * T, F.by - 74, 90, 1 - F.stop / (9 + 4 * (F.tries || 0)), '#ff8a5c'); }
    if (st.at === 8 && k.s !== 'wait' && !st.done) { const say = k.round < 2 || G.time - (st.kT || 0) > 6; // (again when it has been a while)
      const cb = b.x + b.w / 2, dk = Math.abs(cb - k.x), pond = [st.pa, st.pb].some(q => cb > q.x0 * T - 40 && cb < (q.x1 + 1) * T + 40); if (k.s === 'daze' && Math.abs(a.x + a.w / 2 - k.x) < 110) HUD.prompt(0, 'act', 'Hold to dig'); if (say) { if (!st.bucket && pond) HUD.prompt(1, 'act', 'Scoop'); else if (st.bucket && ['walk', 'raise', 'stuck'].includes(k.s)) { if (dk > 215) HUD.point(k.x, TIDE.gy - 170, { col: PCOL[1], text: 'Splash him' }); else HUD.prompt(1, 'act', 'Throw it at him'); } } }
    if (st.at === 8 && k.s !== 'wait' && !st.done) { if (k.s === 'daze') HUD.point(k.x, TIDE.gy - 200, { text: 'Dig under him', col: PCOL[0] }); else if (!st.bucket && k.s !== 'flip') for (const q of [158.9, 189.9]) HUD.point(q * T, TIDE.gy - 20, { col: PCOL[1], text: k.round ? '' : 'Water' }); }
    if (st.done > 1.5) HUD.point(211 * T, 17 * T, {});
  },
};
