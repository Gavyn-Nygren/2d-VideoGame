/* Pip & Bo - 21-3 Cloud Bridge Builder (rebuilt Dec 2026; mode 'cloudbridge'): you can't stand on your own clouds, only on
   your friend's. ACTION puffs a cloud for your FRIEND: in front of their feet when they stand, under their feet when they are
   in the air, a step up when there is a wall (spot()). It melts after a few seconds. Three puffs, they fill up again.
   1 Breakfast Isles   a pelican sits on the rope bridge and snaps it; from here on you build the way for each other.
   2 The Rain Tower    storm clouds are bouncy: juggle your friend up the shaft to ring the storm bell. The bell calls a warm
                       wind that carries both of you to the top.
   3 Frost Drift       clouds freeze: long and slippery, and gusts push them (and you) about.
   4 The Sky Whale     she carries you over the cloud sea and dives twice: up on each other's clouds until she is back.
   5 The Old Causeway  the evening sun melts it behind you; the gaps are yours. A fall takes both back to its start.
   Painted with cloud-art.js (CBart), balloon-art.js, kite-art.js and the sky kit (sky-land.js).
   Big map + moving camera; pads, whale, causeway are Movers (js/stage.js, `only`). Shared with the brain: spot, edge, reach, need. */
'use strict';

const CB = {
  tower: { x0: 84 * T, x1: 97 * T, floor: 46 * T, bell: [90.5 * T, 7 * T], ledges: [[84, 87, 38], [93, 96, 30], [84, 87, 22], [93, 98, 16]] },
  whale: { x0: 171 * T, x1: 263 * T - 460, y: 20 * T + 8, w: 450, dives: [0.2, 0.6] },
  way: { x: 272 * T, y: 20 * T, bits: [[4, 0], [2], [3, -30], [2], [4, -75], [3], [3, -30, 1], [2], [3, -60], [2], [2, -20], [3], [2, -50]], ck: [265 * T, 262 * T] },
  kinds: { soft: { w: 96, life: 6 }, storm: { w: 92, life: 5 }, ice: { w: 126, life: 8.5 }, sun: { w: 96, life: 2.6 } },
  jumpUp: 95,
  sky: { dawn: ['seas', 'morning'], storm: ['tempest', 'storm'], frost: ['snows', 'frosty'], gold: ['palace', 'amber'], dusk: ['seas', 'sunset'] },   // the far land and its light in each part
  springs: [[9.4, 48, 74, 13, 210, 'meadow'], [52.6, 41, 84, 13, 210, 'meadow'], [103.6, 46, 96, 14, 200, 'storm'], [163.4, 20, 92, 13, 210, 'frost'], [391, 18, 110, 15, 230, 'dusk']],   // x, y of the ground, how far down in the rock, how wide, how long, whose rock
  seaY: x => (x < 99 * T ? 55.6 * T : 28.6 * T),
};
CB.way.end = CB.way.x + CB.way.bits.reduce((a, b) => a + b[0], 0) * 90;   // 272 + 105 = column 377
CB.home = 378;                                                            // the castle isle's first column
const CB_ISLES = [ // [x, y, w (tiles), rock, depth px]
  [0, 48, 16, 'meadow', 240], [28, 47, 10, 'meadow', 170], [46, 41, 13, 'meadow', 210], [76, 46, 31, 'storm', 330],
  [99, 16, 10, 'frost', 200], [118, 19, 9, 'frost', 170], [137, 15, 6, 'frost', 150], [154, 20, 17, 'frost', 250],
  [263, 20, 9, 'dusk', 190], [CB.home, 18, 28, 'dusk', 300],
];
const CB_LAND = Land.make(406, 62, m => {
  for (const [x, y, w] of CB_ISLES) m.fill(x, y, w, 2, '%');
  m.put(4, 47, '1'); m.put(6, 47, '2');
  // the tower: walls, a doorway at the foot, a window door at the top, planks to rest on
  m.fill(82, 0, 2, 42, '%'); m.fill(97, 0, 2, 46, '%'); m.clear(97, 12, 2, 4); m.fill(97, 12, 2, 4, 'Z');
  for (const [a, b, y] of CB.tower.ledges) m.fill(a, y, Math.min(b, 96) - a + 1, 1, '=');
  m.put(CB.home + 16, 17, 'E');
});
(() => {
  const LV = LEVELS.find(l => l.name === 'Cloud Bridge Builder');
  for (const k of ['map', 'rooms', 'jobs', 'jobOf', 'jobSwap', 'ownStep', 'ownHUD', 'noFalls', 'roomWord', 'signs', 'howTo', 'legend', 'noTime']) delete LV[k];
  Object.assign(LV, CB_LAND, {
    mode: 'cloudbridge', drawn: true, big: true, loadScene: 'w21seas', respawn: 'safe', passPartners: true, recordName: 'Cloud Bridge Builder 2', ownArt: 'Z',
    cam: { zoom: 1.32, min: 0.8, look: 110, pad: [180, 120], y: 0.62 },
    act: { label: 'puff' },
    legend: ['<b>Pip</b> <kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>F</kbd> puff a cloud for Bo', '<b>Bo</b> <kbd>←</kbd><kbd>→</kbd> run <kbd>↑</kbd> jump <kbd>/</kbd> puff a cloud for Pip'],
    howTo: ['Your clouds only hold your friend. Theirs hold you.', 'A cloud lands in front of your friend’s feet, or right under them when they jump.'],
    tip: 'Build the way for each other, one cloud at a time. They melt, so keep moving!',
    switches: { Z: { plate: 'j', type: 'gate' } },
    signs: [
      { x: 10 * T, y: 48 * T, text: 'Your clouds hold\nonly your friend', post: true },
      { x: 34.6 * T, y: 47 * T, text: 'Jump, and the cloud\ncomes under you', post: true },
      { x: 79.2 * T, y: 46 * T, text: 'Storm clouds\nbounce!', post: true },
      { x: 268 * T, y: 20 * T, text: 'It melts. Run!', post: true },
    ],
  });
})();

Object.assign(Sfx.extra, {
  cbPuff() { this.noise(0.16, { f: 700, to: 1900, vol: 0.07 }); this.tone(330, 0.1, 'sine', 0.045, 520); },
  cbPad() { this.noise(0.12, { f: 900, to: 400, vol: 0.05 }); this.tone(520, 0.1, 'triangle', 0.045, 780); },
  cbMelt() { this.noise(0.2, { f: 2600, to: 900, vol: 0.02 }); },
  cbBoing() { this.tone(180, 0.22, 'triangle', 0.1, 540); this.tone(90, 0.12, 'sine', 0.07, 150); },
  cbSnap() { this.noise(0.1, { f: 2400, to: 500, vol: 0.12 }); this.tone(150, 0.1, 'square', 0.05, 60); },
  cbBell() { for (const [f, v, d] of [[196, 0.13, 2.4], [392, 0.07, 1.8], [497, 0.05, 1.4], [790, 0.035, 0.9]]) this.tone(f, d, 'sine', v); this.noise(0.05, { f: 3000, to: 1500, vol: 0.08 }); },
  cbWhale() { this.tone(120, 0.9, 'sine', 0.12, 210); this.tone(240, 0.7, 'sine', 0.05, 380, 0.35); this.tone(180, 0.9, 'sine', 0.08, 90, 0.8); },
  cbGust() { this.noise(1.1, { f: 420, to: 1000, vol: 0.07 }); },
  cbThunder() { this.noise(0.9, { f: 240, to: 60, vol: 0.14 }); this.tone(52, 0.8, 'sawtooth', 0.04, 32); },
  cbHonk() { this.tone(420, 0.09, 'sawtooth', 0.04, 330); this.tone(390, 0.12, 'sawtooth', 0.04, 300, 0.12); },
});

MODES.cloudbridge = {
  medals: { bronze: 'Reach the Cloud Castle', goals: [{ key: 'time', gold: 165, silver: 280 }, { key: 'falls', gold: 5, silver: 15, word: 'fall' }, { key: 'stars', gold: 0.5, more: true, pct: true, word: 'the stars' }] },
  medalValues: () => ({ stars: Pickups.got / Math.max(1, Pickups.total) }),

  setup(st) {
    const wy = CB.way;
    Object.assign(st, { part: -1, puffs: [3, 3], fly: [], pads: [], vx0: [0, 0], show: [0, 0], ask: [0, 0], look: 'dawn', from: 'dawn', lt: 1, gust: { t: -3, d: 1, k: 0 }, bridge: 0, bt: 0, rung: false, bellA: 0, bellV: 0, up: 0, gate: 0, bolt: 0, boltT: 2, geese: [], way: null, front: 0, done: false, back: [null, null], fell: [false, false], draft: [0, 0], dk: 0 });
    st.lift = Movers.add({ x: 65 * T, y: 44 * T, w: 5 * T, h: 14, kind: 'isle' });
    st.whale = Movers.add({ x: CB.whale.x0, y: CB.whale.y, w: CB.whale.w, h: 20, kind: 'whale', off: true });
    Object.assign(st.whale, { st: 'away', t: 0, dip: 320, v: 0, dive: '', dn: 0, spout: 0, blink: 3 });
    st.bits = []; let x = wy.x, y = wy.y; for (const [n, dy, rest] of wy.bits) { if (dy === undefined) { x += n * 90; continue; } for (let i = 0; i < n; i++) st.bits.push(Movers.add({ x: x + i * 90, y: y + dy, w: 90, h: 16, kind: 'way', i: st.bits.length, melt: 0, rest })); x += n * 90; } st.rest = st.bits.filter(m => m.rest); st.ck = 0;
    // stars
    const L = (n, a, b, c, d, u) => Pickups.line('star', n, a * T, b * T, c * T, d * T, u);
    L(4, 18, 47.2, 26, 46.6, 20); L(3, 39.6, 46.2, 43.6, 46.2, 0); L(2, 45, 44, 45.2, 41, 0); L(3, 48.6, 38.4, 56.4, 38.4, 0); L(3, 60.6, 40.2, 64, 40.2, 0); L(3, 71.4, 40.4, 75, 43, 20); L(2, 85.6, 36.6, 85.6, 33, 0); L(2, 94.4, 28.6, 94.4, 25, 0); L(2, 85.6, 20.6, 85.6, 17, 0);
    L(4, 110, 15.2, 117, 15.2, 0); L(4, 128, 18.2, 136, 14.4, 20); L(4, 144.4, 14.2, 153, 17, 40); L(4, 187, 15, 197, 15, 50); L(3, 206, 17.6, 212, 17.6, 60); L(4, 226, 14.6, 236, 14.6, 50); L(5, 275, 18.4, 292, 17.2, 0); L(5, 300, 15.6, 322, 17, 0); L(5, 336, 16.6, 356, 16.4, 0); L(4, 362, 17, 374, 16, 30);
    // the islands and what stands on them
    const P = (l, x, y, box, key, f, o) => Props.add(l, x * T, y * T, box, key, f, o);
    const FL = { meadow: ['#e8dcae', '#c9785a', '#d8a850'], dusk: ['#e6cf9a', '#b8604c'] };
    CB_ISLES.forEach(([x, y, w, pal, d], i) => P('mid', x + w / 2, y, [-w * T / 2 - 18, -26, w * T / 2 + 18, d * 1.25 + 26], 'cbIsle' + i, c => SkyInk.isle(Quill.raw(c), w * T, d, { P: SkyInk.ROCK[pal], seed: i + 41, grass: 9, vines: pal === 'frost' ? 0 : Math.round(w / 3), flowers: FL[pal] })));
    CB.springs.forEach(([x, y, d, , , pal]) => P('mid', x, y + d / T, [-34, -36, 34, 18], 'cbSpring' + pal, c => CBart.spring(c, SkyInk.ROCK[pal])));
    const G1 = { leaf: '#6f8a48', trunk: '#6b523e' }, G2 = { leaf: '#8a9a4c', trunk: '#74583f' }, F = { leaf: '#5d7a6c', trunk: '#5c4a44', snow: 1 }, D = { leaf: '#b0713e', trunk: '#5c4038' }, S = { leaf: '#5d6b48', trunk: '#4c4442' }, ink = SkyInk.qb;
    const tr = (x, y, s, k, sd, p, l = 'back') => P(l, x, y + 0.1, [-s * 0.62, -s * 1.12, s * 0.62, 8], 'cbTree' + k + sd + s + p.leaf, c => ink(c, 'tree', 0, 0, s, p, sd, k), { sway: s > 90 ? 1 : 0.6 }), bu = (x, y, s, sd, p) => P('back', x, y + 0.1, [-s * 1.4, -s * 1.5, s * 1.4, 8], 'cbBush' + s + sd + p.leaf, c => ink(c, 'bush', 0, 0, s, p, sd)), rk = (x, y, s, sd, mid) => P('back', x, y + 0.1, [-s * 1.4, -s * 1.4, s * 1.4, 8], 'cbRock' + s + sd + mid, c => ink(c, 'rock', 0, 0, s, { mid }, sd)), sheep = (x, y, k) => P('mid', x, y, [-26, -38, 34, 4], 'cbSheep' + k, (c, t) => CBart.graze(t, k), { live: true });
    P('back', 3.6, 48.1, [-92, -160, 92, 10], 'cbHome', c => ink(c, 'house', 0, 0, 112, { wall: '#e2d2ac', roof: '#a05a42' }, 4)); tr(8.6, 48, 150, 'oak', 4, G2); tr(0.8, 48, 120, 'poplar', 2, G1); bu(6.6, 48, 24, 3, G1); bu(12, 48, 22, 5, G2);
    tr(30, 47, 170, 'oak', 6, G2); tr(37, 47, 92, 'birch', 3, G1); rk(32, 47, 24, 4, '#a39a88'); sheep(31.6, 47, 1); sheep(36.2, 47, 2);
    P('back', 52.4, 38.4, [-70, -128, 70, 86], 'cbMill', c => KTart.tower(c, 80, 1)); P('back', 52.4, 38.4, [-90, -90, 90, 90], 'cbSails', (c, t) => { for (let k = 0; k < 4; k++) { ctx.save(); ctx.rotate(t * 0.6 + k * 1.5708); blitSprite(artSprite('cbSail', 96, 52, 8, 10, g => { g.scale(0.88, 0.88); KTart.sail(g, 92); }, 1.3), 0, 0); ctx.restore(); } blitSprite(artSprite('ktHub', 36, 36, 18, 18, g => KTart.hub(g), 1.3), 0, 0); }, { live: true }); tr(47.6, 41, 96, 'pine', 4, G1); tr(57.4, 41, 130, 'oak', 9, G1); bu(56, 41, 26, 7, G2); sheep(49.8, 41, 3);
    tr(77.4, 46, 150, 'dead', 3, S); bu(80.6, 46, 26, 9, S); rk(101.6, 46, 40, 5, '#7c7d80'); tr(104.4, 46, 130, 'dead', 6, S);
    tr(103, 16, 120, 'pine', 3, F); tr(107.4, 16, 84, 'pine', 5, F); rk(105.4, 16, 26, 2, '#93a0ac'); tr(120, 19, 110, 'pine', 7, F); P('back', 124.4, 19.1, [-40, -72, 40, 8], 'cbCairn', c => CBart.cairn(c));
    tr(139, 15, 96, 'pine', 9, F); rk(141.6, 15, 24, 8, '#93a0ac'); P('back', 157.4, 20.1, [-84, -96, 84, 10], 'cbIgloo', c => CBart.igloo(c)); tr(161.6, 20, 140, 'pine', 11, F); rk(165.4, 20, 30, 6, '#93a0ac'); P('mid', 168.6, 20, [-30, -124, 84, 10], 'cbStop', c => CBart.stop(c));
    tr(264.2, 20, 120, 'oak', 5, D); bu(271, 20, 24, 3, D);
    const h = CB.home; P('back', h + 17, 18.1, [-296, -580, 340, 10], 'cbCastle', c => { c.scale(0.86, 0.86); CBart.castle(c); }); for (const [x, s, k] of [[1.6, 130, 4], [5.6, 90, 6], [27, 120, 8]]) tr(h + x, 18, s, 'poplar', k, D); bu(h + 3.6, 18, 22, 4, D); for (const x of [4, 9.4, 24.4]) P('mid', h + x, 18.1, [-15, -90, 15, 6], 'cbLamp', c => CBart.wayLamp(c), { lamp: 1 });
    // the tower. (Its far wall lets the sky through at the windows; where the ways go in and out one looks into the thick of the wall)
    for (const [Y, l] of [[0, 480], [480, 480], [960, 420]]) P('back', 84, Y / T, [0, -1, 13 * T, l + 1], 'cbShaft' + Y, c => { c.beginPath(); c.rect(-1, -2, 13 * T + 2, l + 4); c.clip(); CBart.shaft(c, Y, l + 24); });
    P('back', 90.5, 1.6, [-205, -24, 205, 82], 'cbBeam', c => CBart.beam(c)); const wall = (x, y, rows) => { let at = 0; for (const l of rows) { P('mid', x, y + at / T, [-10, -2, 70, l + 2], 'cbWall' + x + y + at, c => CBart.wall(c, l, x + y + at)); at += l; } };
    wall(82, 0, [432, 432, 396]); wall(97, 0, [360]); wall(97, 16, [432, 468]); P('mid', 82, 42, [-10, -12, 70, 122], 'cbDoor', c => CBart.passage(c, 1)); P('mid', 97, 12, [-10, -12, 70, 122], 'cbDoorR', c => CBart.passage(c, 0));
    HUD.chapter('Breakfast Isles', 'Puff clouds for each other');
  },

  // ---------- where clouds go (shared with the brain and the prompts)
  kind(p) { const x = p.x + p.w / 2, st = G.mst; return x > CB.tower.x0 && x < CB.tower.x1 && p.y < CB.tower.floor && !st.rung ? 'storm' : x > 99 * T && x < 171 * T ? 'ice' : x > 262 * T ? 'sun' : 'soft'; },
  free(x, y, w) { const r0 = Math.floor((y - 1) / T), r1 = Math.floor((y + 11) / T); for (let c = Math.floor((x + 3) / T); c <= Math.floor((x + w - 3) / T); c++) for (let r = r0; r <= r1; r++) if ('%#Z'.includes(tile(c, r)) && !(tile(c, r) === 'Z' && G.level.sw.Z.on)) return false; return true; },
  // the end of what p stands on, the way d; null if a wall comes first or there is no end near
  edge(p, d) {
    const m = p.onMover, fy = p.y + p.h; if (m) return { x: d > 0 ? m.x + m.w : m.x, y: m.y };
    const row = Math.floor((fy + 2) / T); let c = Math.floor((p.x + p.w / 2) / T); if (!'%#='.includes(tile(c, row))) c = Math.floor((p.x + (d > 0 ? p.w : 0)) / T) - 0;
    if (!'%#='.includes(tile(c, row))) c = Math.floor((p.x + (d > 0 ? 0 : p.w)) / T);
    for (let k = 0; k < 16; k++, c += d) { if ('%#'.includes(tile(c, row - 1))) return null; if (!'%#='.includes(tile(c, row))) return { x: d > 0 ? c * T : (c + 1) * T, y: fy }; }
    return null;
  },
  // something to step or jump on beyond that end: { x0, x1, y } or null
  reach(p, d, far = 128) {
    const e = this.edge(p, d), fy = p.y + p.h; if (!e) return null; let b = null; const near = v => (d > 0 ? v - e.x : e.x - v);
    for (const m of Movers.list) { if (m === p.onMover || m.off || (m.only !== undefined && m.only !== p.id) || m.life < 0.35) continue; const a = near(d > 0 ? m.x : m.x + m.w), z = near(d > 0 ? m.x + m.w : m.x); if (z > 20 && a < far + Math.min(0, m.y - fy) * 0.35 && m.y > fy - CB.jumpUp && m.y < fy + 260 && (!b || a < b.a)) b = { a, x0: m.x, x1: m.x + m.w, y: m.y, m }; }
    for (let k = 0; k * T < far + T; k++) { const c = Math.floor((e.x + d * (k * T + 3)) / T), a = Math.max(0, near(d > 0 ? c * T : (c + 1) * T)); if (a > far || (b && a >= b.a)) break; for (let r = Math.floor((fy - CB.jumpUp) / T) + 1; r <= Math.floor((fy + 260) / T); r++) if ('%#='.includes(tile(c, r)) && !'%#'.includes(tile(c, r - 1)) && Math.abs(r * T - fy) > -1) { return { a, x0: d > 0 ? c * T : (c - 3) * T, x1: d > 0 ? (c + 4) * T : (c + 1) * T, y: r * T }; } }
    return b;
  },
  // under an isle? No cloud saves them there
  below(p) { const c = Math.floor((p.x + p.w / 2) / T), r = Math.floor(p.y / T); for (let k = 1; k < 8; k++) if ('%#'.includes(tile(c, r - k)) && r - k > 0) return true; return false; },
  // far below the way (saved from a fall)? From there clouds lead up, not along underneath
  low(p) { const x = p.x + p.w / 2, L = CB_ISLES; if (x > CB.tower.x0 && x < CB.tower.x1) return false; let y = 0; for (let i = 0; i < L.length; i++) if (x < (L[i][0] + L[i][2]) * T || i === L.length - 1) { y = L[i][1]; if (i && x < L[i][0] * T) y = Math.max(y, L[i - 1][1]); break; } return p.y + p.h > (y + 2.7) * T && !this.below(p); },
  // where the next cloud for p would land: { x, y, w } or null
  spot(p) {
    const st = G.mst, kn = this.kind(p), W0 = CB.kinds[kn].w, d = p.face || 1, cx = p.x + p.w / 2, fy = p.y + p.h, mine = st.pads.filter(q => q.only === p.id && !q.off);
    const at = (x, y, w) => (this.free(x, y, w) ? { x, y, w, kn } : null);
    if (!p.grounded) { if (this.below(p)) return null; const x = cx + p.vx * 0.13 - W0 / 2, y = fy + 9 + clamp(p.vy * 0.09, 0, 56); for (const k of [0, 18, -18, 36, -36, 54, -54, 72, -72]) { const q = at(x + k, y, W0); if (q) return q; } return null; }
    const e = this.edge(p, d), whale = p.onMover && p.onMover.kind === 'whale', shaft = kn === 'storm' && !p.onMover;
    if (e && !whale && !shaft && Math.abs(e.x - cx) < 330 && !this.low(p)) {
      let ex = e.x; for (let j = 0; j < 3; j++) { const q = Movers.list.find(q => !q.off && (q.only === undefined || q.only === p.id) && Math.abs((d > 0 ? q.x : q.x + q.w) - ex) < 16 && Math.abs(q.y - e.y) < 12); if (!q) break; ex = d > 0 ? q.x + q.w : q.x; }
      for (let w = W0; w >= 36; w -= 12) { const q = at(d > 0 ? ex + 2 : ex - w - 2, e.y, w); if (q) { if (w < W0 && '%#'.includes(tile(Math.floor((d > 0 ? ex + 8 : ex - 8) / T), Math.floor((e.y + 3) / T)))) break; return q; } }
    }
    for (let k = 1; k < 4; k++) { const y = fy - 74 * k; if (mine.some(q => Math.abs(q.y - y) < 40 && q.x < cx + 70 && q.x + q.w > cx - 70)) continue; for (const dx of [whale ? 64 : d * 34, d * 14, 0, -d * 20, -d * 40]) { const q = at(cx + dx - W0 / 2, y, W0); if (q) return q; } return null; }
    return null;
  },
  // is p stuck without a cloud right now?
  need(p) {
    const st = G.mst, wh = st.whale; if (!p.alive || st.done) return false;
    const x = p.x + p.w / 2, shaft = x > CB.tower.x0 && x < CB.tower.x1 && !st.rung;
    if (!p.grounded || (x > 74 * T && x < 82 * T && p.y < 42 * T)) return false;
    if (shaft) return p.y > 8 * T && !st.pads.some(q => q.only === p.id && Math.abs(q.x + q.w / 2 - x) < 110 && q.y < p.y + p.h + 4 && q.y > p.y - 90);
    if (p.onMover === wh) return wh.dive === 'warn' && !st.pads.some(q => q.only === p.id && q.life > 2);
    if (p.onMover && wh.st === 'ride' && x > CB.whale.x0 && x < 263 * T) return wh.dive !== '' && p.onMover.life < 1.7 && !this.reach(p, 1);
    const d = p.onMover && p.onMover.life !== undefined ? p.face : 1; if (p.face !== d) return false;
    const row = Math.floor((p.y + p.h - 3) / T), wc = Math.floor((p.x + (d > 0 ? p.w + 26 : -26)) / T);
    if (this.low(p) || ('%#'.includes(tile(wc, row)) && '%#'.includes(tile(wc, row - 3)))) return !st.pads.some(q => q.only === p.id && q.y < p.y + p.h - 20 && q.y > p.y + p.h - 100 && Math.abs(q.x + q.w / 2 - x) < 100);
    const e = this.edge(p, d); if (!e) return false;
    const run = d > 0 ? e.x - (p.x + p.w) : p.x - e.x; return run < 70 + Math.abs(p.vx) * 0.45 && !this.reach(p, d);
  },
  flying(id) { return G.mst.fly.some(f => f.to === id); },
  puff(st, p) {
    const o = other(p); if (st.puffs[p.id] < 1) { st.dry = p.id; Sfx.play('cbMelt'); return; }
    if (!o.alive || !this.spot(o)) return;
    st.puffs[p.id]--; st.show[p.id] = 0.4; if (Math.abs(o.x - p.x) > 20 && p.grounded && Math.abs(p.vx) < 20) p.face = o.x > p.x ? 1 : -1; const d = Math.hypot(o.x - p.x, o.y - p.y);
    st.fly.push({ x0: p.x + p.w / 2 + p.face * 14, y0: p.y + 10, to: o.id, t: 0, T: 0.1 + Math.min(d, 900) / 1900 }); p.sx = 1.16; p.sy = 0.86; Sfx.play('cbPuff'); FX.smoke(p.x + p.w / 2 + p.face * 18, p.y + 10, 3, 'rgba(255,255,255,0.85)', 6);
  },
  drop(st, q) { q.off = true; const i = Movers.list.indexOf(q); if (i >= 0) Movers.list.splice(i, 1); st.pads.splice(st.pads.indexOf(q), 1); FX.smoke(q.x + q.w / 2, q.y + 8, 6, rgbaOf(q.only ? '#b9d3ff' : '#ffd2b8', 0.8), 11); if (Cam.see(q.x, q.y, 60)) Sfx.play('cbMelt'); },

  // ---------- before the heroes move: everything that carries them
  pre(dt) {
    const st = G.mst, ps = G.players, wh = st.whale, c = CB.whale; ps.forEach((p, k) => { st.vx0[k] = p.vx; });
    Movers.to(st.lift, st.lift.x, 41.5 * T + Math.sin(G.time * 0.8) * 85);
    // wind over the frozen isles: a warning, then a push
    const cold = ps.some(p => p.alive && p.x > 108 * T && p.x < 160 * T), g = st.gust; if (cold) { g.t += dt; if (g.t > 0 && !g.on) { g.on = true; g.d = g.n % 2 ? -1 : 1; g.n = (g.n || 0) + 1; Sfx.play('cbGust'); } if (g.t > 2) { g.t = -3.2; g.on = false; } } g.k = approach(g.k, cold && g.t > 0.35 ? g.d : 0, dt * 2.5); st.gx = (st.gx || 0) + g.k * 240 * dt;
    for (const q of st.pads) if (q.kind === 'ice' && g.k) Movers.to(q, this.free(q.x + g.k * 40 * dt, q.y, q.w) ? q.x + g.k * 40 * dt : q.x, q.y);
    if (g.k) for (const p of ps) if (p.alive && p.x > 108 * T && p.x < 160 * T && !(p.onMover && p.onMover.kind === 'ice')) moveX(p, g.k * (p.grounded ? 22 : 64) * dt, true);
    this.whaleStep(st, dt);
  },
  // drops off the top of her fountain, h over her back. She carries them along, and they end in the grass there
  spray(q, x, h, n) { for (let i = 0; i < n; i++) { const g = 760, vy = _fxR(-150, -20), y = h * _fxR(0.75, 1), d = y - 4; fxAdd({ kind: 'drop', x: x + _fxR(-14, 14), y: q.y - y, vx: (q.v || 0) + _fxR(-95, 95), vy, life: Math.min(1.2, (-vy + Math.sqrt(vy * vy + 2 * g * Math.max(4, d))) / g), col: i % 3 ? '#e4f2f2' : '#a9ccd6', size: _fxR(1.2, 2.6), grav: g }); } },
  whaleStep(st, dt) {
    const q = st.whale, c = CB.whale, ps = G.players, sea = CB.seaY(c.x0); q.t += dt; q.blink -= dt; if (q.blink < -0.12) q.blink = 2 + (q.t * 7 % 3);
    if (q.st === 'away') { if (ps.some(p => p.alive && p.x > 154 * T)) { q.st = 'rise'; q.t = 0; Sfx.play('cbWhale'); { const x = Math.max(145 * T, Math.min(155 * T, ...ps.map(p => (p.alive ? p.x - 3 * T : 1e9)))), w = 189 * T - x; /* (both of them stay in the picture) */ Cam.show(x, 21.2 * T - w * 0.28, w, w * 0.5625, 2.4); } HUD.chapter('The Sky Whale', 'Hop on!'); } return; }
    if (q.st === 'rise') { q.dip = approach(q.dip, 0, 210 * dt); q.off = q.dip > 40; if (q.dip > 100 && Math.random() < dt * 40) FX.smoke(q.x - 80 + Math.random() * (q.w + 200), sea + 30 + Math.random() * 26, 2, 'rgba(255,253,244,0.8)', 14 + Math.random() * 12); if (q.dip === 0) q.st = 'wait'; }
    if (q.st === 'wait') { const on = p => p.alive && p.onMover === q && p.x > q.x + 24, all = ps.some(on) && ps.every(p => on(p) || (p.alive && p.x > q.x + q.w + 90)); /* (somebody who hopped on ahead over clouds is not waited for: she swims after them) */ q.board = all ? (q.board || 0) + dt : 0; if (q.board > 0.45) { q.st = 'ride'; q.v = 0; Sfx.play('cbWhale'); st.geese = [0.09, 0.43, 0.5, 0.83, 0.9].map(u => ({ u, on: false, x: 0, y: 0 })); } }
    if (q.st === 'ride') {
      const u = (q.x - c.x0) / (c.x1 - c.x0), late = ps.some(p => p.alive && p.onMover !== q && p.x < q.x + 40), want = late ? 0 : u > 0.985 ? 26 : /* (she waits for whoever is behind her) */ q.dive === 'under' || q.dive === 'sink' ? 66 : q.dive ? 88 : 138; q.v = approach(q.v, Math.min(want, 20 + (c.x1 - q.x) * 1.2), 90 * dt);
      if (!q.dive && q.dn < 2 && u > c.dives[q.dn]) { q.dive = 'warn'; q.dt = 0; q.dn++; Sfx.play('cbWhale'); HUD.say('She is going to dive! Up on a cloud!', 2.6); FX.word('Going down!', q.x + q.w / 2 + 300, q.y - 26, '#c4e6ff', 22); }
      if (q.dive) { q.dt += dt; if (q.dive === 'warn' && q.dt > 1.9) { q.dive = 'sink'; q.dt = 0; } if (q.dive === 'sink') { q.dip = Math.min(330, q.dip + (60 + q.dt * 520) * dt); if (q.dip >= 330) { q.dive = 'under'; q.dt = 0; } } if (q.dive === 'under' && q.dt > 1.7) { q.dive = 'up'; q.dt = 0; Sfx.play('cbWhale'); } if (q.dive === 'up') { q.dip = approach(q.dip, 0, 260 * dt); if (q.dip === 0) { q.dive = ''; } } }
      const was = q.off; q.off = q.y + 8 > sea; if (q.off !== was) { for (let i = 0; i < 16; i++) FX.smoke(q.x - 80 + (i + Math.random()) * (q.w + 200) / 16, sea + 26 + Math.random() * 30, 2, 'rgba(255,250,235,0.85)', 14 + Math.random() * 12); fxShake(0.2); Sfx.play('splash'); }
      // the blowhole
      const hx = q.x + q.w / 2 + 150; q.spout = q.dive || u > 0.95 ? 0 : (q.spout + dt) % 3.6; const sp = q.spout > 2.7; if (sp) { if (Math.random() < dt * 60) this.spray(q, hx, Math.sin((q.spout - 2.7) / 0.9 * 3.14) * 150, 5); for (const p of ps) if (p.alive && p.onMover === q && Math.abs(p.x + p.w / 2 - hx) < 22) { p.vy = -880; p.jumping = false; p.onMover = null; p.offT = 0.05; Sfx.play('cbBoing'); this.spray(q, hx, 40, 14); p.sx = 0.7; p.sy = 1.35; } }
      for (const g of st.geese) { if (!g.on && !g.gone && u > g.u) { g.on = true; g.x = Cam.view().x + Cam.view().w + 40; g.y = q.y - 16; Sfx.play('cbHonk'); } if (g.on) { g.x -= 210 * dt; if (g.x < Cam.view().x - 60) { g.on = false; g.gone = true; } if (!(g.hit > 0)) for (const p of ps) if (p.alive && Math.abs(p.x + p.w / 2 - g.x) < 24 && Math.abs(p.y + p.h / 2 - g.y) < 21) { g.hit = 1; p.vx = -230; p.vy = -190; p.stun = 0.3; FX.hit(g.x, g.y, { k: 0.5, col: '#ffffff' }); FX.leaves(g.x, g.y, 6, ['#ffffff', '#cfd8ee']); Sfx.play('bonk'); Sfx.play('cbHonk'); } if (g.hit) g.hit -= dt; } }
      if ((u >= 0.999 || c.x1 - q.x < 1.5) && ps.every(p => p.alive && (p.onMover === q || p.x > q.x + q.w - 40))) { q.st = 'there'; Sfx.play('cbWhale'); }
    }
    const x = q.st === 'ride' ? Math.min(c.x1, q.x + q.v * dt) : q.x, bob = Math.sin(q.t * 1.1) * 3; Movers.to(q, x, c.y + q.dip + bob);
  },

  step(dt) {
    const st = G.mst, ps = G.players, L = G.level; Pickups.step();
    for (const p of ps) {
      const id = p.id, cx = p.x + p.w / 2; st.puffs[id] = Math.min(3, st.puffs[id] + dt / 0.75); st.show[id] = Math.max(0, st.show[id] - dt);
      if (p.pendingAct) { p.pendingAct = false; if (p.alive) this.puff(st, p); }
      if (!p.alive) { const h = this.home(p); if (h) G.safe[id] = { x: h.x, y: h.y }; continue; }
      const m = p.onMover; if (m && m.kind === 'ice') p.vx = st.vx0[id] + (p.vx - st.vx0[id]) * 0.2;
      if (m && m.life !== undefined && !m.was[id]) { m.dip = 1; if (m.kind === 'storm') { p.vy = -860; p.jumping = false; p.onMover = null; p.grounded = false; p.tileGround = false; p.offT = 0.05; p.coyote = 0; p.sx = 0.72; p.sy = 1.34; m.bounces = (m.bounces || 0) + 1; if (m.bounces > 1) m.life = Math.min(m.life, 0.25); Sfx.play('cbBoing'); FX.ring(cx, m.y + 4, 40, '#ffe27a', 4, 0.3); FX.sparks(cx, m.y + 8, 6, '#ffe27a', 1.57, 1, 160); } else Sfx.play('cbPad'); }
      if (m && m.was) m.was[id] = true;
      if (p.y > CB.seaY(cx) + 14) { FX.smoke(cx, CB.seaY(cx), 12, 'rgba(255,255,255,0.9)', 18); FX.word('Poof!', cx, CB.seaY(cx) - 20, '#ffffff', 22); kill(p); }
    }
    for (const q of st.pads) for (const p of ps) if (p.onMover !== q) q.was[p.id] = false;
    // puffs on their way
    for (let i = st.fly.length - 1; i >= 0; i--) {
      const f = st.fly[i], p = ps[f.to]; f.t += dt; const q = p.alive && this.spot(p); if (q) f.q = q; if (!f.q) { st.fly.splice(i, 1); continue; }
      const u = Math.min(1, f.t / f.T); f.x = f.x0 + (f.q.x + f.q.w / 2 - f.x0) * u; f.y = f.y0 + (f.q.y + 6 - f.y0) * u - Math.sin(u * 3.14) * 26; if (Math.random() < dt * 50) FX.smoke(f.x, f.y, 1, 'rgba(255,255,255,0.7)', 6);
      if (f.t >= f.T) { st.fly.splice(i, 1); this.land(st, p, f.q); }
    }
    for (const q of st.pads.slice()) { q.life -= dt; q.age += dt; q.dip = Math.max(0, q.dip - dt * 3); if (q.life <= 0) this.drop(st, q); }
    this.bridgeStep(st, dt); this.towerStep(st, dt); this.wayStep(st, dt);
    if (!st.high && ps.every(p => p.alive && p.x > 100 * T)) { // (from here nobody comes back into the tower)
       st.high = true; Cam.lock({ x: 94 * T, y: 0, w: (L.cols - 94) * T, h: 32 * T }); }
    // the parts
    const far = Math.max(...ps.map(p => (p.alive ? p.x : 0))) / T, names = [null, ['The Rain Tower', 'Bounce your friend up to the storm bell'], ['Frost Drift', 'Clouds freeze here, and the wind pushes'], null, ['The Old Causeway', 'The evening sun is melting it']], at = [0, 77, 99.5, 172, 262.5], looks = ['dawn', 'storm', 'frost', 'gold', 'dusk'];
    for (let i = st.part + 1; i < 5; i++) if (far > at[i] && (i !== 2 || st.rung)) { st.part = i; if (i) { st.from = st.look; st.look = looks[i]; st.lt = 0; } if (names[i]) HUD.chapter(...names[i]); }
    st.lt = Math.min(1, st.lt + dt / 2.2);
    ps.forEach((p, k) => { const nd = this.need(p); st.ask[k] = nd ? st.ask[k] + dt : 0; p.mood = p.alive && st.front > 0 && !st.done && p.x < st.front + 260 ? 'scared' : null; });
  },
  land(st, p, q) {
    if (q.kn !== 'storm' || !p.grounded) { /* one spot, one cloud: a second one there only freshens the first */ const same = st.pads.find(o => o.only === p.id && Math.abs(o.y - q.y) < 14 && Math.abs(o.x + o.w / 2 - q.x - q.w / 2) < 30); if (same) { same.life = same.max; same.age = 0; return; } }
    const mine = st.pads.filter(o => o.only === p.id); if (mine.length > 3) this.drop(st, mine.find(o => p.onMover !== o));
    const life = CB.kinds[q.kn].life * (q.kn === 'sun' ? 1 + Math.min(1, (st.tries || 0) * 0.13) * 1.2 : 1), m = Movers.add({ x: q.x, y: q.y, w: q.w, h: 12, thin: true, only: p.id, kind: q.kn, life, max: life, age: 0, dip: 0, was: [false, false] }); st.pads.push(m);
    Sfx.play('cbPad'); FX.smoke(q.x + q.w / 2, q.y + 10, 7, 'rgba(255,255,255,0.85)', 12); FX.ring(q.x + q.w / 2, q.y + 8, 44, rgbaOf(PCOL[p.id], 0.9), 3, 0.28);
    if (!p.grounded && p.vy > 330) { FX.word('Caught!', p.x + p.w / 2, p.y - 24, C.gold, 20); }
  },
  bridgeStep(st, dt) {
    if (st.bridge === 0) { if (G.players.some(p => p.alive && p.x > 8.4 * T)) { st.bridge = 1; st.bt = 0; Cam.show(9 * T, 38.6 * T, 24 * T, 13.5 * T, 2.1); } return; }
    if (st.bridge === 1) { st.bt += dt; if (st.bt > 0.95) { st.bridge = 2; st.bt = 0; Sfx.play('cbSnap'); Sfx.play('cbHonk'); FX.hit(21.5 * T, 47.6 * T, { k: 0.9, col: '#ffd9a0' }); FX.shards(21.5 * T, 47.8 * T, 14, ['#c98b4e', '#8a5a35', '#ffd9a0'], 300); FX.word('SNAP!', 21.5 * T, 44.6 * T, '#ffd447', 30); } return; }
    if (st.bt < 6) st.bt += dt;
  },
  towerStep(st, dt) {
    const t = CB.tower, [bx, by] = t.bell, L = G.level, ps = G.players, near = ps.some(p => p.alive && p.x > 76 * T && p.x < 99 * T);
    st.bellV += (-st.bellA * 26 - st.bellV * (st.rung ? 0.5 : 1.4)) * dt; st.bellA += st.bellV * dt; st.gate = approach(st.gate, st.rung ? 1 : 0, dt * 1.4); L.sw.Z.keep = st.rung ? 1e9 : 0;
    if (!st.rung) {
      if (near) { st.boltT -= dt; if (st.boltT < 0) { st.boltT = 3 + (G.time * 13 % 3); st.bolt = 0.5; Lumen.flash('#cfdcff', 0.42); Sfx.play('cbThunder'); st.bx = Cam.view().x + (G.time * 97 % 1) * Cam.view().w; } }
      for (const p of ps) if (p.alive && Math.abs(p.x + p.w / 2 - bx) < 50 && p.y < by + 6 && p.y > by - 70) {
        st.rung = true; st.up = 0; st.draft = [0, 0]; st.bellV = 5.4; p.vy = 60; Sfx.play('cbBell'); hitStop(0.1); FX.hit(bx, by, { k: 1.8, col: '#ffe08a' }); FX.word('BONG!', bx, by + 40, '#ffd447', 40); Lumen.flash('#fff2c8', 0.75); fxShake(0.5); HUD.say('The bell wakes the warm wind!', 3); for (const q of st.pads.slice()) this.drop(st, q); st.from = st.look; st.look = 'frost'; st.lt = 0;
      }
      // nobody is left behind at the foot, out of the picture: a gust of the storm carries the lower one after the friend
      const df = st.draft, inn = p => p.alive && p.x > t.x0 - 4 && p.x < t.x1 - 10 && p.y < t.floor;
      ps.forEach((p, k) => {
        const o = ps[1 - k], gap = p.y - o.y; if (!inn(p) || !inn(o) || gap < 4 * T) { df[k] = 0; return; }
        if (!df[k]) { if (gap < 10 * T) return; df[k] = 1; Sfx.play('cbGust'); if (!st.drafted) { st.drafted = true; HUD.say('The storm wind carries up whoever is left behind!', 3); } }
        p.vy = Math.max(-470, Math.min(p.vy, 0) - 3500 * dt); p.jumping = false; if (Math.random() < dt * 30) FX.leaves(p.x + _fxR(-30, 50), p.y + 46, 1, ['#dfe8ff', '#a9b8d8', '#fff2b8']);
      });
      st.dk = approach(st.dk, df[0] || df[1] ? 1 : 0, dt * 3);
    } else {
      st.up += dt; const lift = near && st.up > 0.5; if (lift) { if (Math.random() < dt * 26) FX.leaves(t.x0 + 20 + Math.random() * 350, Cam.view().y + Cam.view().h - 10, 1, ['#fff2b8', '#ffd1e6', '#c9f0a0']); if (st.up < 0.52) Sfx.play('cbGust'); }
      for (const p of ps) if (p.alive && lift && p.x > t.x0 - 4 && p.x < t.x1 - 10) { const hov = 14.3 * T; if (p.y > hov) { p.vy = Math.max(-430, Math.min(p.vy, 0) - 2000 * dt - 1500 * dt); } else { p.vy -= 2000 * dt; p.vy += (clamp((hov - 20 - p.y) * 5, -90, 90) - p.vy) * Math.min(1, dt * 6); } p.jumping = false; }
      if (st.bellV * st.bellA < 0 && Math.abs(st.bellA) > 0.16 && st.up < 3 && (st.bongT = (st.bongT || 0) - dt) < 0) { st.bongT = 0.6; Sfx.play('cbBell'); }
    }
    st.bolt = Math.max(0, st.bolt - dt);
  },
// the melting causeway: front is where the sun has got to. The gatehouse half way never melts; a fall goes back to it
  wayReset(st) { const x = st.ck ? st.rest[0].x : 0; for (const m of st.bits) if (m.x >= x) { m.off = false; m.melt = 0; } st.front = 0; st.wt = 0; },
  wayStep(st, dt) {
    const ps = G.players, wy = CB.way, r = st.rest; if (st.done) return; const rx = r[0].x, re = r[2].x + 90;
    if (!st.ck && ps.every(p => p.alive && p.x > rx + 4 && p.grounded)) { st.ck = 1; st.front = Math.max(st.front, rx - 260); Sfx.play('pickup'); FX.glint((rx + re) / 2, r[0].y - 120); FX.word('Halfway!', (rx + re) / 2, r[0].y - 90, C.gold, 26); }
    // (the sun waits until both are on the way, or one has run far ahead: a friend who stood and looked would pay for it)
    const line = st.ck ? re : wy.x; if (!st.front) { if (ps.every(p => p.alive && p.x > (st.ck ? rx : 264.5 * T)) && (ps.every(p => p.x > line) || ps.some(p => p.x > line + 520))) { st.wt = (st.wt || 0) + dt; if (st.wt > 0.15) { st.front = st.ck ? rx - 250 : 262 * T; Sfx.play('cbGust'); fxShake(0.15); } } return; }
    const last = Math.min(...ps.map(p => (p.alive ? p.x : 1e9))), soft = Math.min(1, (st.tries || 0) * 0.13), v = clamp(96 + (last - st.front) * 0.36, 118, 232) * (1 - 0.62 * soft); /* (who falls again and again gets a slower sun) */ if (last < 1e8) st.front += v * dt;
    if (Math.random() < dt * 30 && Cam.see(st.front, wy.y, 80)) FX.smoke(st.front + Math.random() * 40, wy.y - 30 + Math.random() * 40, 1, 'rgba(255,214,150,0.7)', 14);
    for (const m of st.bits) if (!m.off && !m.rest && m.x + m.w * 0.6 < st.front) { m.melt += dt; if (m.melt > 0.5) { m.off = true; FX.smoke(m.x + 45, m.y + 10, 9, 'rgba(255,226,200,0.9)', 18); FX.shards(m.x + 45, m.y + 4, 5, ['#fff0e0', '#e6c3c2'], 160); Sfx.play('cbMelt'); } }
    if (ps.every(p => p.alive && p.x > wy.end)) { st.done = true; HUD.chapter('The Cloud Castle', 'You made it'); Sfx.play('roundWin'); Cam.show((CB.home - 3) * T, 1.4 * T, 32 * T, 18 * T, 3); }
  },
  onKill(p) {
    const st = G.mst, q = st.whale, o = other(p); st.fly = st.fly.filter(f => f.to !== p.id);
    if (q.st === 'ride') p.respawnT = Math.max(p.respawnT, 0.8); st.back[p.id] = Object.assign({}, G.safe[p.id] || G.spawnPts[p.id]);
    if (st.front && !st.done) { st.fell = [true, true]; st.tries = (st.tries || 0) + 1; this.wayReset(st); const r = st.rest[0]; G.spawnPts = [0, 1].map(k => (st.ck ? { x: r.x + 14 + k * 44, y: r.y - PH - 2 } : { x: (265 + k * 1.6) * T, y: 20 * T - PH })); G.safe = [null, null]; if (o.alive) { kill(o); G.falls--; } for (const m of st.pads.slice()) this.drop(st, m); }
  },
  // where p comes back: { x, y }, or null for the last safe spot. The camera is told while they are still away (step), or it would
  // make room at the old spot far behind and push the friend off whatever they stand on
  home(p) {
    const st = G.mst, q = st.whale, o = other(p), was = st.back[p.id] || p;
    if (st.done) return { x: (CB.home + 1.5 + p.id * 1.6) * T, y: 18 * T - PH };
    if (st.front || st.fell[p.id]) return null; // (the melting way: onKill has set the spot for both)
    if ((q.st === 'ride' || q.st === 'there') && was.x < 262 * T) return { x: q.x + q.w / 2 - 40 + p.id * 40, y: Math.min(q.y, CB.whale.y) - PH - 4, whale: true };
    if (was.x < 262 * T && o.alive) { // never left far behind: back on the isle nearest to the friend
      const I = CB_ISLES.filter(q => q[0] * T + 40 < o.x).pop(), x = I ? clamp(o.x - 60, (I[0] + 1.5) * T, (I[0] + Math.min(I[2], 16) - 2.5) * T) : 0; if (I && x > was.x + 240) return { x, y: I[1] * T - PH };
    }
    return st.high && was.x < 100 * T ? { x: (100.5 + p.id * 1.6) * T, y: 16 * T - PH } : null;
  },
  onRespawn(p) {
    const st = G.mst, q = st.whale, h = this.home(p); st.back[p.id] = null; st.fell[p.id] = false; if (!h) return; p.x = h.x; p.y = h.y; p.onMover = null;
    if (h.whale && (q.off || q.dive)) { /* she is under: a cloud of their own to wait on */ const m = Movers.add({ x: p.x - 40, y: CB.whale.y - 74, w: 96, h: 12, thin: true, only: p.id, kind: 'soft', life: 4.6, max: 4.6, age: 0, dip: 0, was: [false, false] }); st.pads.push(m); p.y = m.y - PH - 2; }
  },

  // ---------- drawing
  backdrop() {
    const st = G.mst, V = Cam.view(), [setA, a] = CB.sky[st.from], [setB, b] = CB.sky[st.look], e = st.lt, key = a + b + Math.round(e * 30); if (st.lk !== key) { st.lk = key; Lumen.look(e < 1 ? SkyLand.mixLight(a, b, Math.round(e * 30) / 30) : SkyLand.light[b]); }
    SkyLand.draw([setA, a], [setB, b], e, V.x + V.w / 2 - W / 2, clamp(CB.seaY(V.x + V.w / 2) - 13 * T - V.y, -60, 900) * 0.6, (i, at) => {
      const t = reduceMotion ? 0 : G.clock; if (i === 0 && st.part !== 1) Quill.bare(() => { for (let k = 0; k < 6; k++) { const h = hash(k, 11), x = ((h % 1100) + t * (14 + k * 2)) % 1100 - 60; ctx.save(); ctx.translate(x, 110 + (h >>> 8) % 170); SkyFolk.gull(ctx, Math.sin(t * 5 + k * 2), 0.6 + (k % 3) * 0.14, 'rgba(58,62,74,0.7)'); ctx.restore(); } });
      // far off another of her kind goes by
      if (i === 1 && (st.part === 0 || st.part === 2)) { const q = at(860 + t * 7, 372); if (q.on) { ctx.save(); ctx.globalAlpha *= 0.72; ctx.translate(q.x, q.y + Math.sin(t * 0.5) * 12); ctx.scale(0.2, 0.2); this.whaleArt(t * 0.7); ctx.restore(); } }
    });
    if (st.bolt > 0 && st.part === 1) { const x = clamp(Cam.sx(st.bx || 0), 80, W - 80); BLart.bolt(x, -10, 505, (reduceMotion ? 1 : Math.floor(G.clock * 14)) + 5, Math.min(1, st.bolt * 2.4), 1.1); }
    return true;
  },
  // what the painters in the background should know of besides the start
  pictures() {
    if (!SkyLand.listing()) return; SkyLand.soon(Object.values(CB.sky)); for (const q of Object.values(CB.sky)) for (const f of [false, true]) this.sea(q[1], f); for (const k of [0, 1]) this.spout(k); const pads = (st, kind, x, y) => { for (const id of [0, 1]) { st.pads.push({ x: x * T + id * 150, y: y * T, w: CB.kinds[kind].w, kind, only: id, life: 4, max: 5, age: 1, dip: 0 }); st.fly.push({ x: x * T, y: (y - 3) * T, to: id }); } }, look = (st, i, k) => { st.part = i; st.look = st.from = k; st.lt = 1; };
    SkyLand.later(this, [
      [20 * T, 44 * T, 1, st => { st.bridge = 1; st.bt = 0.2; st.show = [1, 1]; st.puffs = [1.5, 1.5]; pads(st, 'soft', 18, 44); }], [90 * T, 38 * T, 1, st => { look(st, 1, 'storm'); st.bolt = 0.4; pads(st, 'storm', 86, 36); }], [90 * T, 8 * T, 1, st => { look(st, 1, 'storm'); }], [90 * T, 20 * T, 1, st => { look(st, 1, 'frost'); st.rung = true; st.up = 2; }], [122 * T, 12 * T, 1, st => { look(st, 2, 'frost'); st.gust.k = 1; pads(st, 'ice', 128, 12); }],
      ...[[2.3, ''], [3.2, ''], [0, 'warn']].map(([sp, dive]) => [CB.whale.x0 + 400, 18 * T, 0.9, st => { look(st, 3, 'gold'); const q = st.whale; q.st = 'ride'; q.dip = 0; q.off = false; q.x = CB.whale.x0 + 180; q.y = CB.whale.y; q.spout = sp; q.dive = dive; st.geese = [{ on: true, x: q.x + 500, y: q.y - 30, u: 0.1 }]; }]),
      [300 * T, 17 * T, 1, st => { look(st, 4, 'dusk'); st.front = 296 * T; pads(st, 'sun', 304, 14); }], [325 * T, 16 * T, 1, st => look(st, 4, 'dusk')], [(CB.home + 14) * T, 12 * T, 0.8, st => look(st, 4, 'dusk')],
    ]);
  },
  sea(n, front) { return artSprite('cbFloor' + n + (front ? 'f' : 'b'), 1280, 440, 0, 116, c => CBart.floor(c, front ? 5 : 13, SkyLand.LOOK[n].cloud), 1); },
  // the sea of cloud this level falls into: one row behind the heroes, one in front. Its colours go with the light
  floor(front) {
    const st = G.mst, V = Cam.view(), y = CB.seaY(V.x + V.w * 0.5) + (front ? 58 : 6); if (y - 120 > V.y + V.h) return; const t = reduceMotion ? 0 : G.clock, o = front ? t * 9 : -t * 6, x0 = Math.floor((V.x - o) / 1280) * 1280 + o, Y = y + Math.sin(t * 0.7 + (front ? 2 : 0)) * 3;
    const row = (k, al) => { if (al < 0.01) return; const n = CB.sky[k][1], sp = this.sea(n, front); ctx.save(); ctx.globalAlpha *= al; for (let x = x0; x < V.x + V.w; x += 1279.6) blitSprite(sp, x, Y); ctx.restore(); };
    if (st.lt < 1 && st.from !== st.look) row(st.from, Math.min(1, 2 - st.lt * 2)); row(st.look, st.from === st.look ? 1 : Math.min(1, st.lt * 2));
  },
  back() {
    Props.draw('back'); this.floor(false); const st = G.mst, [bx, by] = CB.tower.bell;
    if (Cam.see(bx, by, 200)) { ctx.save(); ctx.translate(bx, by - 92); ctx.rotate(st.bellA); blitSprite(artSprite('cbClap', 20, 40, 10, 32, c => { Quill.line(c, [0, -30, 0, 0], 3, '#4a3626', { a: 0, b: 0 }); SkyInk.qb(c, 'ball', 0, 0, 7.4, '#6b4a2c', 3); }, 1.3), -st.bellA * 40, 98); blitSprite(artSprite('cbBell', 120, 112, 60, 100, c => CBart.bell(c), 1.4), 0, 92); ctx.restore(); if (!st.rung) Lumen.lamp(bx, by, 150, '#ffd27a', 0.5); }
  },
  draw() {
    const st = G.mst, t = G.clock, z = reduceMotion ? 0 : 1, wf = st.whale.x > 215 * T; if (!wf) this.drawWhale(st, t);
    this.drawBridge(st, t); Props.draw('mid'); if (wf) this.drawWhale(st, t);
    for (const [x, y, d, w, h] of CB.springs) if (Cam.see(x * T, y * T + d + h / 2, 260)) SkyLand.fall(x * T, y * T + d, w, h, t * z);
    // the little island that rides up and down
    const q = st.lift; if (Cam.see(q.x + 75, q.y, 160)) blitSprite(artSprite('cbLift', 186, 200, 93, 60, c => { c = Quill.raw(c); SkyInk.qb(c, 'tree', 46, 3, 46, { leaf: '#8a9a4c', trunk: '#74583f' }, 3, 'birch'); SkyInk.isle(c, 150, 100, { P: SkyInk.ROCK.meadow, seed: 71, grass: 8, vines: 2, flowers: ['#e8dcae', '#c9785a'] }); }, 1.32), q.x + 75, q.y);
    // the causeway
    for (const m of st.bits) if (!m.off && Cam.see(m.x + 45, m.y, 110)) { const k = m.melt / 0.5, lamp = m.i % 2 === 0 && !m.rest; ctx.save(); ctx.globalAlpha = 1 - k * 0.55; ctx.translate(m.x + (k ? Math.sin(t * 60 + m.i) * 2 * k : 0), m.y + k * 9); if (lamp) blitSprite(artSprite('cbWayLamp', 32, 96, 16, 90, c => CBart.wayLamp(c), 1.32), 45, 2); blitSprite(artSprite('cbWay' + m.i % 3, 156, 90, 33, 10, c => CBart.way(c, m.i % 3), 1.32), 0, 0); ctx.restore(); if (lamp) Lumen.lamp(m.x + 45, m.y - 58, 95, '#ffc46a', 0.55); }
    if (st.gate < 1 && Cam.see(98 * T, 14 * T, 200)) { ctx.save(); ctx.beginPath(); ctx.rect(96.6 * T, 12 * T + 9, 3 * T, 4 * T); ctx.clip(); blitSprite(artSprite('cbGate', 72, 128, 36, 2, c => CBart.gate(c), 1.32), 98 * T, 12 * T - st.gate * 122); ctx.restore(); }
    { const r = st.rest[1]; if (Cam.see(r.x, r.y - 60, 260)) { blitSprite(artSprite('cbGateh', 320, 270, 140, 262, c => CBart.gatehouse(c), 1.32), r.x + 45, r.y); for (const d of [-98, 98]) Lumen.lamp(r.x + 45 + d, r.y - 82, 80, '#ffc46a', 0.45); } }
    // clouds: a faint outline of where the next one would go, and those that are there
    for (const p of G.players) { const o = other(p); if (st.ask[p.id] > 0.15 && st.puffs[o.id] >= 1 && !this.flying(p.id)) { const s = this.spot(p); if (s) Quill.bare(() => { ctx.save(); ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.setLineDash([7, 7]); ctx.lineDashOffset = -t * 20 * z; for (const [d, col] of [[1.6, 'rgba(40,36,50,0.4)'], [0, 'rgba(255,252,240,0.95)']]) { ctx.globalAlpha = 0.55 + 0.25 * Math.sin(t * 6); ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(s.x + 4, s.y + d); ctx.lineTo(s.x + s.w - 4, s.y + d); const n = 4, l = s.w / n; for (let i = n; i > 0; i--) ctx.quadraticCurveTo(s.x + (i - 0.5) * l, s.y + 30 + d, s.x + (i - 1) * l + 2, s.y + 13 + d); ctx.closePath(); ctx.stroke(); } ctx.restore(); }); } }
    for (const m of st.pads) { const a = Math.min(1, m.age * 7), left = m.life / m.max, k = Math.min(1, left * 2), h = a < 1 ? 0.5 + a * 0.62 : 1 + 0.04 * Math.sin(t * 2 + m.x), wob = m.life < 1.1 ? Math.sin(t * 34) * 1.6 * z : 0, w = CB.kinds[m.kind].w; ctx.save(); ctx.globalAlpha = Math.min(1, 0.35 + left * 1.6); ctx.translate(m.x + m.w / 2 + wob, m.y + m.dip * 5 + Math.sin(t * 1.8 + m.x) * 0.8); ctx.scale(m.w / w * (0.84 + 0.16 * k) * (1 + m.dip * 0.08), h * (0.62 + 0.38 * k) * (1 - m.dip * 0.22)); blitSprite(artSprite('cbPad' + m.kind + m.only, w + 28, 66, w / 2 + 14, 18, c => CBart.pad(c, m.kind, m.only, w), 1.32), 0, 0); ctx.restore(); if (m.life < 2.4 && Math.random() < 0.12) fxAdd({ kind: 'drop', x: m.x + Math.random() * m.w, y: m.y + 20, vx: 0, vy: 40, life: 0.5, col: m.only ? '#c3d6e6' : '#f0d6c0', size: 2, grav: 500 }); }
    Pickups.draw();
    for (const g of st.geese) if (g.on) { ctx.save(); ctx.translate(g.x, g.y); ctx.scale(-1.1, 1.1); SkyFolk.goose(ctx, Math.sin(t * 11 + g.u * 9)); ctx.restore(); }
    for (const f of st.fly) if (f.x) blitSprite(artSprite('cbPuff' + f.to, 36, 28, 18, 14, c => CBart.puff(c, f.to), 1.32), f.x, f.y);
    if (Cam.see((CB.home + 17) * T, 17 * T, 500)) for (const [x, y] of [[4, 16], [9.4, 16], [24.4, 16], [17, 16]]) Lumen.lamp((CB.home + x) * T, y * T, 110, '#ffb95c', 0.5);
  },
  drawBridge(st, t) {
    if (!Cam.see(21.5 * T, 48 * T, 420)) return; const z = reduceMotion ? 0 : 1, x0 = 16 * T, x1 = 28 * T, y0 = 48 * T, y1 = 47 * T, sag = u => y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * (st.bridge === 1 && st.bt > 0.5 ? 26 + Math.sin(t * 40) * 3 * z : 16), col = '#c2a26c', plank = (i, x, y, a) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); blitSprite(artSprite('cbPlank' + i % 3, 24, 14, 12, 7, c => CBart.plank(c, i % 3), 1.4), 0, 0); ctx.restore(); };
    const post = () => { for (const [x, y] of [[x0 - 8, y0], [x1 + 8, y1]]) blitSprite(artSprite('cbPost', 30, 72, 15, 60, c => CBart.post(c), 1.32), x, y); };
    if (st.bridge < 2) {
      Quill.bare(() => { for (let i = 0; i < 6; i++) for (const [h, w] of [[42, 2], [0, 2.6]]) { const p = k => { const u = k / 6; return [x0 - 8 + (x1 - x0 + 16) * u, sag(u) - h * (1 - 0.35 * Math.sin(u * Math.PI)) - (h ? 0 : 2)]; }, a = p(i), b = p(i + 1); BLart.rope(...a, ...b, w, 1.4, col); } for (let i = 0; i < 19; i += 3) { const u = (i + 0.5) / 19, x = x0 + (x1 - x0) * u, y = sag(u); BLart.rope(x, y, x, y - 42 * (1 - 0.35 * Math.sin(u * Math.PI)), 1.3, 0, col); } });
      for (let i = 0; i < 19; i++) { const u = (i + 0.5) / 19; plank(i, x0 + (x1 - x0) * u, sag(u), Math.atan((sag(u + 0.03) - sag(u - 0.03)) / ((x1 - x0) * 0.06))); }
    } else { // two halves hang from their posts, along the rock
      const s = Math.min(1, st.bt * 1.6), a = 1.42 * s + Math.sin(st.bt * 5) * 0.12 * Math.exp(-st.bt * 0.7) + Math.sin(t * 1.1) * 0.012 * z; for (const [x, y, d] of [[x0, y0, 1], [x1, y1, -1]]) { ctx.save(); ctx.translate(x + d * 4, y - 1); ctx.scale(d, 1); ctx.rotate(a); Quill.bare(() => { BLart.rope(0, 0, 154, 0, 2.4, 2, col); BLart.rope(-42 * Math.sin(a), -42 * Math.cos(a), 118, 6, 1.9, 12, col); for (const X of [36, 82]) BLart.rope(X, 0, X - 3, -13 + X * 0.1, 1.2, 0, col); }); for (let i = 0; i < 8; i++) if (i !== 5) plank(i, 12 + i * 18.4, 0, (i % 3 - 1) * 0.12); ctx.restore(); }
    }
    post();
    const b = st.bridge, u = st.bt; if (b === 1 || (b === 2 && u < 3)) { const px = 21.5 * T + (b === 2 ? u * 150 : 0), py = b === 1 ? sag(0.5) - Math.max(0, 0.5 - u) * 700 : sag(0.5) - 30 - u * 130 + Math.sin(u * 3) * 10, fly = b === 2 || u < 0.45, f = Math.sin(t * 16); ctx.save(); ctx.translate(px, py); blitSprite(artSprite('cbPelican', 160, 108, 54, 100, c => CBart.pelican(c), 1.32), 0, 0); ctx.translate(4, -30); if (fly) { ctx.rotate(0.5 + f * 0.75); ctx.scale(1, 0.75 + 0.25 * Math.abs(f)); } else { ctx.rotate(-0.24); ctx.scale(0.56, 0.86); } blitSprite(artSprite('cbPelWing', 116, 50, 94, 28, c => CBart.pelWing(c), 1.32), 0, 0); ctx.restore(); }
  },
  // the whale without what stands on her; origin: the middle of her back
  whaleArt(t) { ctx.save(); ctx.translate(-296, 80); ctx.rotate(Math.sin(t * 1.5) * 0.2 * (reduceMotion ? 0 : 1)); blitSprite(artSprite('cbTail', 142, 140, 104, 70, c => CBart.tail(c), 1.32), 0, 0); ctx.restore(); blitSprite(artSprite('cbWhale', 712, 244, 342, 22, c => CBart.whale(c), 1.32), 0, 0); },
  spout(k) { return artSprite('cbSpout' + k, 150, 190, 75, 184, c => CBart.spout(c, k), 1.3); },
  drawWhale(st, t) {
    const q = st.whale, x = q.x + q.w / 2, y = q.y, z = reduceMotion ? 0 : 1; if (q.st === 'away' || !Cam.see(x, y, 520)) return;
    ctx.save(); ctx.translate(x, y); blitSprite(artSprite('cbWhaleTop', 470, 150, 236, 138, c => CBart.whaleTop(c), 1.32), 0, 0); this.whaleArt(t);
    // her eye follows the heroes; she closes it before she dives
    const p = G.players[0], a = Math.atan2(p.y - y - 80, p.x - x - 240), lid = q.blink < 0 ? 1 : q.dive === 'warn' ? 0.62 : 0.3; ctx.save(); ctx.translate(240, 80); blitSprite(artSprite('cbEye', 28, 24, 14, 12, c => CBart.eye(c), 1.6), 0, 0); blitSprite(artSprite('cbIris', 18, 18, 9, 9, c => CBart.iris(c), 1.6), Math.cos(a) * 3.6, Math.sin(a) * 2.6); ctx.translate(0, -11); ctx.scale(1.02, lid); blitSprite(artSprite('cbLid', 34, 24, 17, 2, c => { c.translate(0, 14); CBart.lid(c); }, 1.6), 0, 0); ctx.restore();
    if (q.spout > 2.7) { const u = (q.spout - 2.7) / 0.9, h = Math.sin(u * 3.14); ctx.save(); ctx.translate(150, -6); ctx.scale(0.8 + 0.2 * h, Math.max(0.05, h)); blitSprite(this.spout(Math.floor(t * 9) % 2), 0, 0); ctx.restore(); } else if (q.spout > 2.1) Quill.bare(() => { for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? 'rgba(246,250,248,0.95)' : 'rgba(150,186,200,0.9)'; circle(141 + i * 6, -8 - Math.abs(Math.sin(t * 12 + i)) * 12, 2.6); ctx.fill(); } });
    ctx.restore(); Lumen.lamp(x + 37, y - 41, 110, '#ffcf7a', 0.5); void z;
  },
  drawTop() {
    const st = G.mst, t = G.clock, q = st.whale, z = reduceMotion ? 0 : 1; if (q.st !== 'away' && Cam.see(q.x + 200, q.y, 500)) { ctx.save(); ctx.translate(q.x + q.w / 2 + 96, q.y + 118); ctx.rotate(Math.sin(t * 1.3 + 1) * 0.2 * z); blitSprite(artSprite('cbFin', 148, 128, 114, 8, c => CBart.fin(c), 1.32), 0, 0); ctx.restore(); }
    for (const p of G.players) if (p.alive) {
      // the brass cloud horn while they puff, and their puffs left
      if (st.show[p.id] > 0) { const f = p.face || 1; ctx.save(); ctx.translate(p.x + p.w / 2 + f * 11, p.y + 14); ctx.scale(f, 1); blitSprite(artSprite('cbHorn', 28, 28, 5, 14, c => CBart.horn(c), 1.6), 0, 0); ctx.restore(); }
      const n = st.puffs[p.id]; if (n < 2.98) for (let i = 0; i < 3; i++) { const k = clamp(n - i, 0, 1), X = p.x + p.w / 2 + (i - 1) * 12, Y = p.y - 18; Quill.bare(() => { ctx.fillStyle = 'rgba(28,24,34,0.5)'; circle(X, Y, 5); ctx.fill(); }); if (k > 0.05) { ctx.save(); ctx.globalAlpha *= k >= 1 ? 1 : 0.6; ctx.translate(X, Y); ctx.scale(0.42 * k, 0.42 * k); blitSprite(artSprite('cbPuff' + (1 - p.id), 36, 28, 18, 14, c => CBart.puff(c, 1 - p.id), 1.32), 0, 0); ctx.restore(); } }
    }
    Props.draw('front'); this.floor(true); const V = Cam.view(); // weather close to the lens
    const wisp = (k, x, y, a, s, rot, f) => { ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(f * s, s); blitSprite(artSprite('cbGust' + k, 130, 34, 65, 19, c => CBart.gust(c, k), 1.2), 0, 0); ctx.restore(); };
    if (st.part === 1 && !st.rung) Quill.bare(() => { for (const [n, w, col, v, sd] of [[60, 1, 'rgba(206,216,222,0.34)', 520, 3], [26, 1.7, 'rgba(226,232,234,0.42)', 760, 5]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i < n; i++) { const h = hash(i, sd), y = V.y + ((h >>> 10) % 1000 / 1000 * V.h + t * z * (v + h % 200)) % (V.h + 40) - 20, x = V.x + (h % 1000) / 1000 * V.w; ctx.moveTo(x, y); ctx.lineTo(x - 5 * w, y + 20 * w); } ctx.stroke(); } });
    if (st.part === 2) { Quill.bare(() => { for (let i = 0; i < 70; i++) { const h = hash(i, 9), x = V.x + (((h % 1000) / 1000 * V.w + ((st.gx || 0) + 18 * t) * (i % 2 ? 1 : 0.8) * z + Math.sin(t + i) * 12) % V.w + V.w) % V.w, y = V.y + ((h >>> 10) % 1000 / 1000 * V.h + t * z * (26 + h % 30)) % V.h, r = 1 + h % 3 * 0.7; ctx.fillStyle = 'rgba(70,92,116,0.3)'; circle(x + 0.7, y + 0.8, r); ctx.fill(); ctx.fillStyle = 'rgba(255,255,252,0.94)'; circle(x, y, r); ctx.fill(); } }); if (st.gust.k) for (let i = 0; i < 9; i++) wisp(i % 3, V.x + (((i * 173 + t * z * 620 * st.gust.d) % (V.w + 160)) + V.w + 160) % (V.w + 160) - 80, V.y + (i + 0.5) / 9 * V.h, 0.85 * Math.abs(st.gust.k), 0.9 + i % 3 * 0.2, Math.sin(t * 3 + i) * 0.06, st.gust.d); }
    const wind = st.rung ? (st.up > 0.5 ? 1 : 0) : st.dk; if (wind > 0.02 && st.part <= 2 && Cam.see(90.5 * T, V.y + 200, 400)) for (let i = 0; i < 12; i++) { const y = V.y + V.h - ((i * 137 + t * z * 420) % (V.h + 100)); if (y < 45 * T) wisp(i % 3, CB.tower.x0 + 24 + i * 31 + Math.sin(t * 2 + i) * 6, y, 0.6 * wind, 0.7, -1.57, i & 1 ? 1 : -1); }
    // the melting light rolls in from the left
    if (st.front && !st.done && st.front > V.x - 200) { const x = st.front; Quill.bare(() => { const g = ctx.createLinearGradient(x - 260, 0, x + 60, 0); g.addColorStop(0, 'rgba(255,186,92,0.24)'); g.addColorStop(0.75, 'rgba(255,220,146,0.42)'); g.addColorStop(1, 'rgba(255,236,186,0)'); ctx.fillStyle = g; ctx.fillRect(V.x - 10, V.y, x + 60 - V.x + 10, V.h); }); Lumen.lamp(x, CB.way.y - 30, 200, '#ffb04a', 0.5); }
  },
  hud() {
    const st = G.mst; HUD.count(0, c => PICKUP_ART.star(c, 0), Pickups.got, Pickups.total); if (G.mode !== 'play') return;
    for (const p of G.players) { const o = other(p); if (p.alive && o.alive && st.ask[o.id] > (st.part < 1 ? 0.35 : 1.3) && st.puffs[p.id] >= 1 && !this.flying(o.id)) HUD.prompt(p.id, 'act', 'Cloud for ' + NAMES[o.id] + '!'); }
    if (st.part === 1 && !st.rung) HUD.point(CB.tower.bell[0], CB.tower.bell[1] + 12, {});
    const q = st.whale; if (q.st === 'wait') for (const p of G.players) if (p.alive && p.onMover !== q) HUD.point(q.x + 120, q.y - 6, { id: p.id, text: 'All aboard!' });
  },
};
