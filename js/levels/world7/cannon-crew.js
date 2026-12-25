/* Pip & Bo - 7-1 Cannon Crew (rebuilt Dec 2026): a siege from the back of a giant tortoise.
   Lord Honk, king of the geese, has flown off with the crown and hides in his castles. Shelly the tortoise carries the
   cannon to him. One of you sits at the gun, up and down aims it, the action fires; the other runs over the deck, brings
   balls to the brass funnel (up to three wait in it) and swats what the geese throw. Whoever likes can hop off and change.
   1 The front gate    a watchtower on stilts, two towers and a gate
   2 The moat          chain shots from the mast cut the drawbridge down. The geese drop bombs: put them in the cannon
   3 The domino towers a flying door is in the way. A catapult throws anvils and cheese, and they can be shot back
   4 The flying castle the last castle tears loose and hangs from six teams of geese. Cut the ropes. Then only one ball is left:
                       the loader climbs into the cannon and is fired at Lord Honk
   Between the castles Shelly walks on over the rubble, and golden eggs hang from balloons.
   Walls: siege-stone.js (RUIN). Looks: siege-art.js, siege-places.js. */
'use strict';

const CANNON = {
  V: 920, g: 900, cool: 0.4, cap: 3, aMin: -32, aMax: 84, walk: 178,
  // the deck on Shelly's back: x from, x to, height over the ground (x is counted from the tip of her tail)
  tail: [-14, 80, 118], main: [62, 330, 176], mast: [92, 190, 262], gun: [322, 208], seat: 284, funnel: 232, pile: 24, rack: 141, barrel: 66, nose: 420,
  eggG: 700, swat: 0.2, fuse: 5, ropes: [[24, 0, -104, -318], [58, 0, -34, -352], [122, 0, 66, -384], [154, 0, 176, -388], [226, 0, 268, -350], [262, 0, 344, -306]],
};
// what the cannon can swallow: r how fat, e how much it breaks, blast
const CANNON_SHOTS = {
  iron: { r: 11, e: 2.4 }, chain: { r: 10, e: 1.6, reach: 36 }, bomb: { r: 11, e: 0.1, blast: 78 }, anvil: { r: 16, e: 13 }, cheese: { r: 17, e: 12, roll: true }, pea: { r: 5, e: 0 },
};
// where Shelly stops, the ground there, how much the picture shows (w), how often something is thrown, what is thrown
const CANNON_STOPS = [
  { x: 60, g: 760, w: 1080, every: 3.7, air: ['egg'], name: 'The Front Gate', sub: 'Lord Honk took the crown. Get it back' },
  { x: 1500, g: 776, w: 1080, every: 3.3, air: ['egg'], name: 'The Moat', sub: 'Chain shots cut ropes and chains' },
  { x: 2060, g: 776, w: 1080, every: 3, air: ['egg', 'bomb', 'bomb'], name: 'The Bell Court', sub: 'Their bombs fit in your cannon' },
  { x: 3640, g: 750, w: 1130, every: 3.2, air: ['egg', 'cheese', 'bomb', 'anvil'], name: 'The Domino Towers', sub: 'Whatever they throw, shoot it back' },
  { x: 5260, g: 660, w: 1170, every: 2.6, air: ['bomb', 'egg', 'egg'], name: 'The Flying Castle', sub: 'Cut the ropes of the six goose teams' },
];
const CANNON_MOAT = [1980, 2120, 800], CANNON_KEEP = { x: 4650, w: 276 }, CANNON_CLIFF = 5706;
const CANNON_LAND = Land.make(216, 30, m => { m.ground(0, 215, 29); m.put(6, 18, '1'); m.put(10, 18, '2'); });

const cannonMix = (a, b, u) => a + (b - a) * u, cannonSS = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, cannonCx = p => p.x + p.w / 2, cannonFt = p => p.y + p.h;
// the ground, without the rubble on it. (st: the drawbridge, the hole where the castle stood)
function cannonGround(x, st) {
  if (x < 1230) return 760; if (x < 1480) return cannonMix(760, 776, cannonSS((x - 1230) / 250)); if (x > CANNON_MOAT[0] && x < CANNON_MOAT[1]) return st && st.bridge.a >= 1 ? 774 : 850;
  if (x < 3180) return 776; if (x < 3580) return cannonMix(776, 750, cannonSS((x - 3180) / 400));
  if (x < 4940) { const u = (x - CANNON_KEEP.x + 14) / (CANNON_KEEP.w + 28); return 750 + (st && st.keep && st.keep.up ? 40 * Math.sin(Math.PI * clamp(u, 0, 1)) : 0); }
  if (x < 5340) return cannonMix(750, 660, cannonSS((x - 4940) / 400)); return x < CANNON_CLIFF ? 660 : 1700;
}
// where a throw from (x0, y0) must start to land at (x1, y1) t seconds later
const cannonLob = (x0, y0, x1, y1, t, g) => [(x1 - x0) / t, (y1 - y0) / t - g * t / 2];

/* ---------- the castles ---------- */
function cannonBuild(st) {
  const tower = (x, y, w, h, o = {}) => { // a shaft, a wider ring on top, a pointed roof or battlements
    const b = RUIN.make(Object.assign({ x, y, seed: x }, o)); RUIN.wall(b, 0, w, 0, h, { holes: o.holes || [], sw: o.sw || 22, sh: o.sh || 14 }); const k = o.ring === undefined ? 7 : o.ring; RUIN.wall(b, -k, w + k, h, h + 26, { sw: 24, sh: 13 }); let u = h + 26;
    if (o.roof) { const W2 = w + k * 2 + 6; for (let i = 0; i < o.roof; i++) { const q = (i + 0.35) / o.roof, a = -k - 3 + W2 / 2 * q, c = w + k + 3 - W2 / 2 * q; RUIN.wall(b, a, c, u, u + 13, { sw: 26, sh: 13, m: 'roof' }); u += 13; } b.roofH = o.roof * 13; } else for (let i = -k; i < w + k - 8; i += 26) RUIN.block(b, i, u, 15, 14);
    b.kind = o.kind || 'tower'; b.shaft = h; b.ring = k; return RUIN.done(b);
  };
  // a flag: its pole goes down through the roof into the middle of the walls (at height `foot`): the stone there holds it
  const flag = (stop, b, x, foot) => { const top = b.stones.filter(s => x >= s.x - 1 && x <= s.x + s.w + 1).sort((a, c) => a.y - c.y)[0]; const near = q => Math.hypot(q.x + q.w / 2 - x, (-(q.y + q.h / 2) - foot) * 1.2), hold = b.stones.filter(q => q.m !== 'roof').sort((a, c) => near(a) - near(c)).slice(0, b.slim ? 2 : 4); st.flags.push({ stop, b, hold, many: b.stones.filter(s => s.y + s.h <= -foot).length, x, y: top.y, h: 46, foot, down: null, sway: st.flags.length }); };
  const egg = (stop, b, x, up) => { let s = null, d = 1e9; for (const q of b.stones) { const e = Math.hypot(q.x + q.w / 2 - x, -(q.y + q.h) - up + 8); if (e < d) { d = e; s = q; } } st.eggs.push({ stop, b, s, x, y: -up, t: 0 }); };
  const goose = (stop, b, x, role) => { const s = b.stones.filter(s => x >= s.x - 1 && x <= s.x + s.w + 1).sort((a, c) => a.y - c.y)[0]; st.geese.push({ stop, b, s, x, y: s.y, role: role || 'throw', wind: 0, off: 0, hop: 0, seed: st.geese.length }); };

  // 1: a watchtower on stilts, the gatehouse
  const w = RUIN.make({ x: 612, y: 760, seed: 3, noLeft: true, kind: 'watch' });
  for (const x of [2, 52]) for (let i = 0; i < 4; i++) RUIN.block(w, x, i * 29, 11, 29, 'wood'); RUIN.block(w, 13, 52, 39, 8, 'wood');
  for (let i = 0; i < 4; i++) RUIN.block(w, -10 + i * 21.5, 116, 21.5, 10, 'wood'); for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) RUIN.block(w, 2 + i * 20.4, 126 + r * 13, 20.4, 13, 'wood');
  [[-8, 80], [4, 57], [17, 31]].forEach(([x, ww], i) => { for (let k = 0; k < 3 - i; k++) RUIN.block(w, x + k * ww / (3 - i), 165 + i * 12, ww / (3 - i), 12, 'roof'); }); RUIN.done(w); flag(0, w, 32, 138);
  const t1 = tower(772, 760, 76, 154, { holes: [[27, 49, 84, 118]], roof: 5 }), cu = RUIN.make({ x: 850, y: 760, seed: 12, kind: 'gate' }), t2 = tower(938, 760, 82, 210, { holes: [[30, 52, 60, 92], [30, 52, 136, 170]], roof: 6 });
  RUIN.wall(cu, 0, 86, 0, 112, { holes: [[21, 65, 0, 74]] }); for (let i = 0; i < 4; i++) for (let r = 0; r < 2; r++) RUIN.block(cu, 21 + i * 11, r * 37, 11, 37, 'wood'); for (let i = 0; i < 4; i++) RUIN.block(cu, 1 + i * 23, 112, 14, 13); RUIN.done(cu);
  flag(0, t1, 38, 70); flag(0, t2, 41, 112); egg(0, t1, 38, 84); egg(0, t2, 41, 136); goose(0, w, 60); goose(0, t1, 76); goose(0, cu, 8); goose(0, cu, 76); goose(0, t2, 86);

  // 2: the gate tower with its drawbridge, a long wall, the corner tower
  const g = tower(2126, 776, 92, 186, { holes: [[24, 68, 0, 76], [36, 58, 116, 146]], kind: 'bridge' }), lw = RUIN.make({ x: 2220, y: 776, seed: 41, kind: 'long' }), t3 = tower(2372, 776, 88, 224, { holes: [[33, 55, 74, 106], [33, 55, 150, 184]], roof: 6 });
  RUIN.wall(lw, 0, 150, 0, 126, { holes: [[26, 38, 62, 92], [69, 81, 62, 92], [112, 124, 62, 92]] }); for (let i = 0; i < 6; i++) RUIN.block(lw, 1 + i * 26, 126, 16, 14); RUIN.done(lw);
  flag(1, g, 46, 96); flag(1, lw, 87, 50); flag(1, t3, 44, 128); egg(1, g, 47, 116); egg(1, t3, 44, 150); goose(1, g, 0); goose(1, g, 90); goose(1, lw, 34); goose(1, lw, 114); goose(1, t3, -4); goose(1, t3, 92);
  st.bridge = { b: g, a: 0, v: 0, cut: false, hinge: [2122, 774], len: 146, chains: [[2124, 594], [2132, 594]] };

  // 2: the great hall, the belfry, a round tower
  const hl = RUIN.make({ x: 2636, y: 776, seed: 51, kind: 'hall' }), bf = tower(2806, 776, 86, 236, { holes: [[17, 69, 176, 230], [32, 54, 60, 94]], kind: 'belfry', roof: 5 }), t5 = tower(2940, 776, 92, 178, { holes: [[34, 58, 92, 126]], roof: 7, kind: 'round' });
  RUIN.wall(hl, 0, 134, 0, 92, { holes: [[18, 40, 30, 66], [56, 78, 30, 66], [94, 116, 30, 66]] }); for (let i = 0; i < 6; i++) RUIN.wall(hl, -8 + i * 11, 142 - i * 11, 92 + i * 12, 104 + i * 12, { sw: 26, sh: 12, m: 'roof' }); RUIN.done(hl);
  flag(2, hl, 67, 78); flag(2, bf, 43, 130); flag(2, t5, 46, 80); egg(2, hl, 67, 30); egg(2, t5, 46, 92); goose(2, hl, 6); goose(2, hl, 128); goose(2, bf, 2); goose(2, t5, 4); goose(2, t5, 94); st.bell = { b: bf, x: 2849, y: 776 - 226, a: 0, w: 0, cd: 0, n: 0, s: bf.stones.filter(q => Math.abs(q.x + q.w / 2 - 43) < 15 && Math.abs(-(q.y + q.h) - 232) < 9)[0] };

  // 3: four thin towers in a row, a stout one with the powder in its cellar
  const D = [[4142, 44, 126], [4228, 46, 170], [4316, 48, 212], [4408, 50, 252]].map(([x, W2, h], i) => tower(x, 750, W2, h, { slim: true, ring: 5, roof: i & 1 ? 4 : 0, sw: 18, kind: 'thin', noLeft: true, holes: [[W2 / 2 - 6, W2 / 2 + 6, h - 40, h - 16]] }));
  const p = tower(4510, 750, 98, 112, { holes: [[26, 72, 14, 48]], kind: 'stout' }); D.forEach(b => flag(3, b, b.w / 2 - 2, b.shaft * 0.45)); flag(3, p, 49, 74); egg(3, D[1], 23, 130); egg(3, D[3], 25, 212); goose(3, D[0], 6); goose(3, D[1], 0); goose(3, D[2], 40); goose(3, p, 4); goose(3, p, 92);
  for (const [x, u] of [[37, 14], [60, 14], [48, 31]]) st.kegs.push({ b: p, x: p.x + x, y: 750 - u, s: p.stones.find(s => x >= s.x && x <= s.x + s.w && Math.abs(-(s.y) - 14) < 2) || p.stones[0] });

  // 4: the keep that will fly off
  const K = RUIN.make({ x: CANNON_KEEP.x, y: 750, seed: 77, kind: 'keep', hard: true, solid: false }), kw = (a, c, u0, u1, h) => RUIN.wall(K, a, c, u0, u1, { sw: 25, sh: 15, holes: h || [] });
  kw(52, 224, 0, 135, [[72, 94, 74, 104], [180, 202, 74, 104], [112, 164, 0, 60]]); kw(0, 52, 0, 165, [[15, 37, 96, 128]]); kw(224, 276, 0, 195, [[239, 261, 126, 158]]); kw(-6, 58, 165, 180); kw(218, 282, 195, 210); kw(102, 174, 135, 225, [[126, 150, 165, 200]]); kw(96, 180, 225, 240);
  const cone = (a, c, u, n) => { for (let i = 0; i < n; i++) { const q = (i + 0.35) / n * (c - a) / 2; RUIN.wall(K, a + q, c - q, u + i * 13, u + 13 + i * 13, { sw: 26, sh: 13, m: 'roof' }); } }; cone(-10, 62, 180, 4); cone(214, 286, 210, 4); cone(92, 184, 240, 5); for (const x of [62, 88, 186, 206]) RUIN.block(K, x, 135, 14, 14);
  RUIN.done(K); st.keep = { b: K, x: K.x, y: 750, up: false, t: 0, rot: 0, sink: 0, left: 6, gone: false }; egg(4, K, 83, 74); egg(4, K, 191, 74); egg(4, K, 250, 126); goose(4, K, 80); goose(4, K, 196); goose(4, K, 20, 'look');
}

MODES.cannon = {
  medals: { bronze: 'Win back the crown', goals: [{ key: 'time', gold: 200, silver: 320 }, { key: 'eggs', gold: 12, silver: 7, more: true, word: 'golden egg' }, { key: 'splats', gold: 6, silver: 14, word: 'splat' }] },
  medalValues() { return { eggs: G.mst.n.egg, splats: G.mst.n.splat }; },
  stats() { const n = G.mst.n; return [['Golden eggs', n.egg + ' / ' + G.mst.eggAll], ['Shots', String(n.shots)], ['Stones knocked out', String(n.stone)], ['Swatted back', String(n.swat)], ['Splats', String(n.splat)]]; },
  testStop: 0, test: { CANNON, STOPS: CANNON_STOPS },

  setup(st) {
    const i = this.testStop, S = CANNON_STOPS[i];
    Object.assign(st, { stop: i, phase: 'fight', t: 0, clock: 0, seat: -1, balls: [], air: [], items: [], geese: [], flags: [], eggs: [], kegs: [], ropes: [], flyers: [], floats: [], yolk: [], raid: null, door: null, honk: null, last: null, thr: 4.5, rs: 7, relief: 5,
      n: { egg: 0, splat: 0, shots: 0, stone: 0, swat: 0 }, tor: { x: S.x, y: S.g, v: 0, ph: 0, rec: 0, mood: '', moodT: 0, hurt: 0, tilt: 0, duck: 0 }, gun: { a: 24, av: 0, load: ['iron'], cool: 0, kick: 0, pop: 0, eat: 0 }, racks: 1, rackT: 0,
      hero: [0, 1].map(k => ({ carry: null, fuse: 0, swing: 0, cd: 0, act: false, off: 0, face: 0, lock: true })), fire: null });
    Pools.add({ x: CANNON_MOAT[0], y: CANNON_MOAT[2], w: CANNON_MOAT[1] - CANNON_MOAT[0], h: 90, kind: 'water' });
    RUIN.reset(Math.ceil(CANNON_LAND.map[0].length * T / RUIN.cw), x => cannonGround(x, st), x => (x > CANNON_MOAT[0] && x < CANNON_MOAT[1] && st.bridge && st.bridge.a < 1 ? CANNON_MOAT[2] : x > CANNON_CLIFF ? 1400 : 0));
    cannonBuild(st); this.hooks(st); const tr = st.tor; ['tail', 'main', 'mast'].forEach(k => { const [a, b, h] = CANNON[k]; st['m' + k] = Movers.add({ kind: k, x: tr.x + a, y: tr.y - h, w: b - a, h: 10 }); });
    // golden eggs under balloons, along the road
    const B = (list, stop) => { for (const [x, y] of list) st.floats.push({ stop, x, y, by: 0, seed: st.floats.length }); }; B([[1110, 470], [1310, 380], [1490, 500], [1690, 400]], 0); B([[3160, 480], [3380, 380], [3600, 520], [3830, 390]], 2); B([[4940, 450], [5160, 330], [5420, 400]], 3);
    st.eggAll = st.eggs.length + st.floats.length;
    for (const b of RUIN.list) if (b.kind !== 'keep') { const k = b.x < 1200 ? 0 : b.x < 2500 ? 1 : b.x < 3200 ? 2 : 3; b.stop = k; if (k < i) for (const s of b.stones) { s.on = false; b.left = 0; } } st.flags = st.flags.filter(f => f.stop >= i); st.geese = st.geese.filter(f => f.stop >= i); st.eggs = st.eggs.filter(f => f.stop >= i); st.floats = st.floats.filter(f => f.stop >= i); if (i > 1) st.bridge.a = 1;
    G.players.forEach((p, k) => { p.x = tr.x + (k ? 120 : CANNON.seat - 11); p.y = tr.y - 176 - PH; p.vx = p.vy = 0; p.face = 1; G.spawnPts[k] = { x: p.x, y: p.y }; }); st.seat = 0;
    if (i === 4) { this.liftOff(st); Object.assign(st.keep, { t: 9 }); st.keep.b.x = 5940; st.keep.b.y = 500; } this.enter(st, true); this.view(st, 0.6);
  },
  hooks(st) {
    const on = RUIN.on; on.out = (b, s, x, y, q, first) => { st.n.stone++; cannonFx('stone', { x, y, b, s, q, first }); }; on.crack = (b, s, x, y) => cannonFx('crack', { x, y, b }); on.clang = (b, s, x, y) => cannonFx('clang', { x, y, b });
    on.fall = c => { cannonFx('topple', { x: c.x, y: c.y, c }); if (c.b.kind === 'keep') return; const S = c.stones.length; if (S > 16) { this.mood(st, 'wow', 1.6); if (st.dom && st.clock - st.dom.at < 2.2) st.dom.n++; else st.dom = { n: 1, at: 0 }; st.dom.at = st.clock; if (st.dom.n >= 3) cannonFx('domino', { x: c.x, y: c.y - 160, n: st.dom.n }); } };
    on.burst = (c, x, y) => cannonFx('crash', { x, y, k: c.stones.length / 40, b: c.b }); on.splash = (x, y, q) => cannonFx('splash', { x, y, k: q.s.w * q.s.h / 300 }); on.land = q => cannonFx('thud', q); on.ram = (b, x) => cannonFx('ram', { x, y: b.y - 40, b });
  },
  rnd(st) { st.rs = (st.rs * 16807 + 11) % 2147483647; return (st.rs % 10000) / 10000; },
  mood(st, m, t) { st.tor.mood = m; st.tor.moodT = t; },
  left(st) { return st.stop === 4 ? st.keep.left : st.flags.filter(f => f.stop === st.stop && !f.down).length + (st.stop === 1 && !st.bridge.cut ? 1 : 0); },
  enter(st, first) {
    const S = CANNON_STOPS[st.stop]; Object.assign(st, { phase: 'fight', t: 0, thr: first ? 5 : 3, relief: 4 }); HUD.chapter(S.name, S.sub); if (st.stop === 0) st.honk = { x: 893, y: 760 - 126, b: 'gate', t: 0, s: 'stand' };
    if (st.stop === 1) st.honk = { x: 2295, y: 776 - 126, b: 'long', t: 0, s: 'stand' }; if (st.stop === 2) st.honk = { x: 2703, y: 776 - 164, b: 'hall', t: 0, s: 'stand' }; if (st.stop === 3) { st.honk = { x: 0, y: 0, b: 'keep', t: 0, s: 'stand' }; st.door = { x: 4080, y: 600, hp: 3, t: 0, hit: 0 }; } if (st.stop === 4 && !(st.honk && st.honk.b === 'keep')) st.honk = { x: 0, y: 0, b: 'keep', t: 0, s: 'stand' };
  },
  view(st, secs) {
    const tr = st.tor, S = CANNON_STOPS[st.stop], N = CANNON_STOPS[Math.min(4, st.stop + 1)]; let x = tr.x - 44, w = S.w, g = S.g + 58;
    if (st.phase === 'walk') { const u = clamp((tr.x - S.x) / (N.x - S.x), 0, 1), e = Math.sin(Math.PI * clamp(u * 1.06 - 0.03, 0, 1)); w = cannonMix(S.w, N.w, cannonSS(u)) - 90 * Math.sqrt(Math.max(0, e)); x = tr.x - 44 + 30 * e; g = tr.y + 58; }
    if (st.phase === 'lift') { const e = cannonSS(st.t / 1.2); x += 130 * e; w += 60 * e; } if (st.phase === 'fire' && st.fire.s === 'fly') { x += 30; } const h = w * H / W; Cam.show(x, Math.max(0, g - h), w, h, secs || 0.4);
  },

  /* ---------- every step, before the heroes move ---------- */
  pre(dt) {
    const st = G.mst, tr = st.tor, ps = G.players; st.t += dt; st.clock += dt; if (st.tor.moodT > 0 && (tr.moodT -= dt) <= 0) tr.mood = '';
    let want = 0; if (st.phase === 'walk') { const to = CANNON_STOPS[st.stop + 1].x, d = to - tr.x; want = Math.min(CANNON.walk, Math.max(24, d * 1.1)) * clamp(st.t - 0.2, 0, 1); if (d < 0.8) { tr.x = to; st.stop++; want = tr.v = 0; this.enter(st); } }
    tr.v = approach(tr.v, want, dt * 260); tr.x += tr.v * dt; tr.ph += tr.v * dt * 0.021; tr.rec = Math.max(0, tr.rec - dt * 3.2); tr.hurt = Math.max(0, tr.hurt - dt); tr.duck = approach(tr.duck, st.gun.a < 8 ? 1 : 0, dt * 4);
    const g1 = cannonGround(tr.x + 90, st), g2 = cannonGround(tr.x + 290, st), gy = Math.min(850, (g1 + g2) / 2); tr.y += (gy - tr.y) * Math.min(1, dt * 9); tr.tilt += (clamp((g2 - g1) / 200, -0.3, 0.3) - tr.tilt) * Math.min(1, dt * 6);
    const bob = tr.v > 4 ? Math.sin(tr.ph * 2) * 2.4 : 0, rec = Math.sin(tr.rec * Math.PI) * 7; for (const k of ['tail', 'main', 'mast']) { const [a, , h] = CANNON[k]; Movers.to(st['m' + k], tr.x + a - rec, tr.y - h + bob); }
    if (st.phase === 'walk' || st.phase === 'won') { RUIN.ram(tr.x + CANNON.nose - 6, 200); RUIN.flatten(tr.x - 40, tr.x + CANNON.nose - 30); }
    ps.forEach((p, k) => { if (st.fire && st.fire.id === k && st.fire.s !== 'home') return; const h = st.hero[k]; if (st.seat === k) this.sit(st, p, h, dt); else this.onDeck(st, p, h, dt); });
    if (st.fire) this.firePre(st, dt);
  },
  sit(st, p, h, dt) {
    const g = st.gun, i = matchFrozen() || G.mode !== 'play' ? NO_INPUT : p.input, up = i.jump || i.up, dn = i.down; if (h.lock) { if (!up && !dn && !i.act) h.lock = false; }
    const v = h.lock || p.stun > 0 || st.raid && st.raid.s === 'sit' ? 0 : (up ? 1 : 0) - (dn ? 1 : 0); g.av = v ? approach(g.av, v * 92, dt * (Math.sign(g.av) === v || !g.av ? 210 : 900)) : 0; if (v && Math.abs(g.av) < 16) g.av = 16 * v; const was = g.a; g.a = clamp(g.a + g.av * dt, CANNON.aMin, CANNON.aMax); if (Math.floor(was / 6) !== Math.floor(g.a / 6)) Sfx.play('cannonCrank');
    const act = !h.lock && i.act && p.stun <= 0; if (act && !h.act) this.fireGun(st, p, true); else if (act && !g.load.length && !(st.fire && st.fire.s === 'in')) this.fireGun(st, p, false); h.act = i.act;
    const away = (i.left ? -1 : 0) + (i.right ? 1 : 0); h.off = away && !h.lock && !st.fire ? h.off + dt : 0; p.pendingJump = p.pendingAct = false; p.jumpBuf = 0;
    if (h.off > 0.24) { st.seat = -1; h.off = 0; h.cd = 0.3; p.x -= 30; p.vx = -120; Sfx.play('cannonHop'); return; } p.x = st.tor.x + CANNON.seat - p.w / 2; p.vx = 0; p.face = 1; if (cannonFt(p) < st.mmain.y - 30) p.vy = Math.max(p.vy, 0);
  },
  onDeck(st, p, h, dt) {
    const tr = st.tor, x0 = tr.x + CANNON.tail[0] + 2, x1 = tr.x + (st.seat >= 0 ? CANNON.seat - 40 : CANNON.main[1] - 20); if (!p.alive) return; if (p.x < x0) { p.x = x0; if (p.vx < 0) p.vx = 0; } if (p.x > x1) { p.x = x1; if (p.vx > 0) p.vx = 0; } if (tr.v > 4 && !p.onMover) p.x += tr.v * dt;
    // (never under the deck)
    const m = p.x + p.w > st.mmain.x + 20 ? st.mmain : st.mtail; if (cannonFt(p) > m.y + 7 && !(m === st.mmain && p.x + p.w < st.mmain.x + 44)) { p.y = m.y - p.h - 1; p.vy = Math.min(0, p.vy); }
  },

  /* ---------- the cannon ---------- */
  muzzle(st, k = 1) { const a = st.gun.a * Math.PI / 180, tr = st.tor, L = CANNON.barrel * k; return { x: tr.x + CANNON.gun[0] + Math.cos(a) * L, y: tr.y - CANNON.gun[1] - Math.sin(a) * L, a }; },
  fireGun(st, p, fresh) {
    const g = st.gun, F = st.fire; if (g.cool > 0 || st.raid && st.raid.s === 'sit') { if (fresh) Sfx.play('cannonClick'); return; } const m = this.muzzle(st);
    if (F && F.s === 'in') { if (!fresh || F.t < 0.5) return; Object.assign(F, { s: 'fly', t: 0, x: m.x, y: m.y, vx: Math.cos(m.a) * CANNON.V * 0.88, vy: -Math.sin(m.a) * CANNON.V * 0.88, rot: 0 }); g.cool = 1; g.kick = 1; st.tor.rec = 1; cannonFx('boom', { x: m.x, y: m.y, a: m.a, type: 'hero' }); return; }
    const type = g.load.shift() || 'pea'; if (type === 'pea') { if (st.phase === 'fire' && st.fire && st.fire.s === 'wait') return; g.cool = 0.17; g.pop = 1; } else { g.cool = CANNON.cool; g.kick = 1; st.tor.rec = 1; st.n.shots++; p.sx = 1.15; p.sy = 0.86; if (st.stop < 4) this.mood(st, 'ouch', 0.35); }
    const Q = CANNON_SHOTS[type], v = type === 'pea' ? 1.06 : 1; st.balls.push({ type, x: m.x, y: m.y, vx: Math.cos(m.a) * CANNON.V * v, vy: -Math.sin(m.a) * CANNON.V * v, r: Q.r, e: Q.e * (st.t > 80 ? 1.7 : 1), t: 0, rot: 0, pea: type === 'pea', by: p.id }); cannonFx('boom', { x: m.x, y: m.y, a: m.a, type });
  },
  // the way a shot would go: [[x, y], ...] until it meets something, and what that is
  path(st, a, type, max = 2.2) {
    const L = CANNON.barrel, r = a * Math.PI / 180, V = CANNON.V * (type === 'hero' ? 0.88 : 1), S = CANNON_SHOTS[type] || CANNON_SHOTS.iron, q = { x: st.tor.x + CANNON.gun[0] + Math.cos(r) * L, y: st.tor.y - CANNON.gun[1] - Math.sin(r) * L, vx: Math.cos(r) * V, vy: -Math.sin(r) * V, r: S.r, t: 0 }, out = [], dt = 1 / 120, one = S.blast || S.roll || type === 'hero' || type === 'pea';
    for (let i = 1; q.t < max; i++) { q.t += dt; q.vy += CANNON.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (i & 1) out.push([q.x, q.y]); const h = RUIN.touch(q.x, q.y, q.r); if (h) return { pts: out, hit: h, x: q.x, y: q.y, t: q.t }; const f = type === 'cheese' ? cannonGround(q.x, st) : RUIN.top(q.x), w = RUIN.wet(q.x); if (w && q.y > w || q.x > st.tor.x + 1260 || q.y > f - q.r && (one || this.skid(q, f, dt) > 1)) break; } return { pts: out, hit: null, x: q.x, y: q.y, t: q.t };
  },
  // a ball meets the ground or a heap of stones: it skips once and goes on, ploughing through what lies there; how often it has come down
  skid(q, f, dt) { q.y = f - q.r; if (q.t - (q.down || -1) > 0.12) { q.falls = (q.falls || 0) + 1; q.vy *= -0.34; q.vx *= q.falls > 1 ? 0.6 : 0.8; } else { q.vy = Math.min(q.vy, 0); q.vx *= Math.exp(-2.4 * dt); } q.down = q.t; return q.falls; },
  ballStep(st, q, dt) {
    q.t += dt; q.px = q.x; q.py = q.y; q.vy += CANNON.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += dt * (q.type === 'chain' ? 17 : q.type === 'anvil' ? 6 : q.vx * 0.03); const S = CANNON_SHOTS[q.type], reach = S.reach || q.r + 4, live = !q.spent;
    if (q.spent && q.t > (q.end || (q.end = q.t + 0.9))) { q.dead = true; cannonFx('poof', q); return; }
    if (live) {
      for (const f of st.air) if (!f.dead && !f.back && Math.hypot(f.x - q.x, f.y - q.y) < reach + 13) { f.dead = true; cannonFx(f.kind === 'bomb' ? 'burstair' : 'crackegg', f); if (q.pea) { q.dead = true; return; } }
      for (const f of st.floats) if (!f.by && Math.hypot(f.x - q.x, f.y - 26 - q.y) < reach + 21) { this.gotEgg(st, f, f.x, f.y); if (q.pea) { q.dead = true; return; } }
      for (const g of st.geese) if (!g.off && Math.hypot(g.b.x + g.x - q.x, g.b.y + g.y - 14 - q.y) < reach + 14) { this.scare(st, g, q.vx); if (q.pea) { q.dead = true; return; } }
      const R = st.raid; if (R && R.s !== 'off' && R.s !== 'sit' && Math.hypot(R.x - q.x, R.y - 14 - q.y) < reach + 15) { this.shoo(st, 1); if (q.pea) { q.dead = true; return; } } for (const f of st.flyers) if (!f.off && Math.hypot(f.x - q.x, f.y - q.y) < reach + 16) { f.off = 0.01; f.egg = false; cannonFx('honk', f); if (q.pea) { q.dead = true; return; } }
      const D = st.door; if (D && D.hp > 0 && Math.abs(q.x - D.x) < 13 + q.r && Math.abs(q.y - D.y) < 52 + (S.reach ? 14 : q.r)) { if (q.pea) { q.dead = true; Sfx.play('cannonTick'); return; } const n = S.blast || q.type === 'anvil' || q.type === 'cheese' ? 3 : 1; D.hp -= n; D.hit = 1; cannonFx(D.hp > 0 ? 'doorhit' : 'doorbreak', D); if (S.blast) { this.blast(st, q.x, q.y, S.blast); q.dead = true; return; } if (n < 3 && D.hp > 0) { q.vx *= -0.2; q.vy *= 0.4; q.spent = true; return; } }
      if (!q.pea) {
        if (S.reach) for (const f of st.flags) if (!f.down && !q.dead && f.stop === st.stop) { const x = f.b.x + f.x, y1 = f.b.y + f.y, y = clamp(q.y, y1 - f.h, y1); if (Math.hypot(q.x - x, q.y - y) < reach) { this.flagDown(st, f, q.vx * 0.5, -160); cannonFx('wrap', q); q.dead = true; return; } }
        for (const e of st.eggs) if (!e.by && !(e.b.hard) && Math.hypot(e.b.x + e.x - q.x, e.b.y + e.y - 10 - q.y) < reach + 8) this.gotEgg(st, e, e.b.x + e.x, e.b.y + e.y - 10);
        for (const k of st.kegs) if (!k.dead && Math.hypot(k.x - q.x, k.y - 9 - q.y) < reach + 8) k.lit = k.lit || 0.05;
        const L = st.bell; if (L.s && !L.off && st.stop === 2 && Math.hypot(L.x - q.x, L.y + 22 - q.y) < q.r + 20 && L.cd <= 0) { this.ring(st, q); q.vx *= -0.3; q.spent = true; return; }
        const B = st.bridge; if (!B.cut && st.stop === 1) { const [x0, y0] = this.bridgeTip(st), [x1, y1] = B.chains[0]; if (S.reach && cannonSeg(q.x, q.y, x0, y0, x1, y1) < reach) { B.cut = true; cannonFx('cut', q); } else if (cannonSeg(q.x, q.y, x0, y0, B.hinge[0], B.hinge[1]) < q.r + 6) { if (S.blast) { this.blast(st, q.x, q.y, S.blast); q.dead = true; return; } cannonFx('plank', q); q.vx *= -0.25; q.spent = true; return; } }
        if (S.reach) for (const r of st.ropes) if (!r.cut && r.on >= 1) { const [x0, y0, x1, y1] = this.rope(st, r); if (cannonSeg(q.x, q.y, x0, y0, x1, y1) < reach + 3 || Math.hypot(q.x - x1, q.y - y1 + 8) < reach + 20) { this.cutRope(st, r, q); q.cuts = (q.cuts || 0) + 1; if (q.cuts > 1) { q.spent = true; q.end = q.t + 0.8; q.vx *= 0.4; break; } } }
        if (st.honk && st.honk.s === 'stand' && st.honk.b === 'keep' && st.stop === 4) { const k = this.honkAt(st); if (Math.hypot(k.x - q.x, k.y - 20 - q.y) < 30 && !st.honk.jump) { st.honk.jump = 1; cannonFx('honk', k); } }
      }
      if (S.blast) { if (RUIN.touch(q.x, q.y, q.r) || q.y > RUIN.top(q.x) - 4) { this.blast(st, q.x, q.y, S.blast); q.dead = true; return; } }
      else if (q.pea) { const h = RUIN.touch(q.x, q.y, q.r); if (h) { q.dead = true; cannonFx('peahit', { x: q.x, y: q.y, b: h.b }); return; } }
      else RUIN.hit(q);
    }
    else if (!q.pea && RUIN.touch(q.x, q.y, q.r) && !RUIN.touch(q.px, q.py, q.r)) { q.x = q.px; q.vx *= -0.25; } // (skipped once off the ground a ball still hits; after that it only bounces off)
    const w = RUIN.wet(q.x); if (w && q.y > w) { q.dead = true; if (w < 1000) cannonFx('splash', { x: q.x, y: w, k: q.pea ? 0.3 : 1.4 }); return; } const f = S.roll ? cannonGround(q.x, st) : RUIN.top(q.x);
    if (q.y > f - q.r) { if (q.pea) { q.dead = true; cannonFx('peahit', q); return; } if (S.roll && !q.spent) { q.y = f - q.r; if (q.vy > 200) cannonFx('thud2', q); q.vy = -Math.max(0, q.vy) * 0.16; q.vx = Math.max(q.vx, 390); if (q.t > 4) { q.spent = true; } } else { if (q.vy > 140) cannonFx('thud2', q); if (this.skid(q, f, dt) > 1 && !q.spent) { q.spent = true; q.end = q.t + 1.1; } } }
    if (q.x > st.tor.x + 1400 || q.x < st.tor.x - 200) q.dead = true;
  },
  blast(st, x, y, r) {
    RUIN.boom(x, y, r); cannonFx('blast', { x, y, r }); for (const k of st.kegs) if (!k.dead && Math.hypot(k.x - x, k.y - y) < r) k.lit = k.lit || 0.12; for (const g of st.geese) if (!g.off && Math.hypot(g.b.x + g.x - x, g.b.y + g.y - y) < r + 20) this.scare(st, g, g.b.x + g.x - x);
    for (const f of st.flags) if (!f.down && f.stop === st.stop && Math.hypot(f.b.x + f.x - x, f.b.y + f.y - 20 - y) < r * 0.8) this.flagDown(st, f, 120, -300); for (const e of st.eggs) if (!e.by && !e.b.hard && Math.hypot(e.b.x + e.x - x, e.b.y + e.y - y) < r * 0.8) this.gotEgg(st, e, e.b.x + e.x, e.b.y + e.y);
    for (const q of st.ropes) if (!q.cut && q.on >= 1) { const [x0, y0, x1, y1] = this.rope(st, q); if (cannonSeg(x, y, x0, y0, x1, y1) < r * 0.6) this.cutRope(st, q, { x, y }); } if (st.door && st.door.hp > 0 && Math.hypot(st.door.x - x, st.door.y - y) < r + 20) { st.door.hp = 0; cannonFx('doorbreak', st.door); }
  },
  flagDown(st, f, vx, vy) { if (f.down) return; f.down = { x: f.b.x + f.x, y: f.b.y + f.y, vx, vy, a: 0, w: 2 + this.rnd(st) * 3, t: 0 }; cannonFx('flag', { x: f.down.x, y: f.down.y - 40, left: this.left(st) }); if (!this.left(st)) st.t = Math.min(st.t, 9e9); },
  gotEgg(st, e, x, y) { if (e.by) return; e.by = 1; e.t = 0; e.fx = x; e.fy = y; st.n.egg++; cannonFx('egg', { x, y }); },
  scare(st, g, vx) { if (g.off) return; g.off = 0.01; g.vx = (vx > 0 ? 1 : -1) * (120 + this.rnd(st) * 90); g.vy = -140; cannonFx('honk', { x: g.b.x + g.x, y: g.b.y + g.y - 14 }); },

  /* ---------- after the heroes moved ---------- */
  step(dt) {
    const st = G.mst, g = st.gun, tr = st.tor; g.cool -= dt; g.kick = Math.max(0, g.kick - dt * 3.4); g.pop = Math.max(0, g.pop - dt * 9); g.eat = Math.max(0, g.eat - dt * 4); RUIN.step(dt);
    for (const q of st.balls) this.ballStep(st, q, dt); st.balls = st.balls.filter(q => !q.dead); G.players.forEach((p, k) => this.crew(st, p, st.hero[k], dt)); this.airStep(st, dt); this.gooseStep(st, dt); this.thingStep(st, dt); if (st.keep.up) this.keepStep(st, dt); if (st.door) this.doorStep(st, dt); this.raidStep(st, dt);
    if (st.phase === 'fight' && !this.left(st) && !(st.bridge.cut && st.bridge.a < 1 && st.stop === 1)) { if (st.stop < 4) { st.phase = 'won'; st.t = 0; cannonFx('won', { x: tr.x + 400, y: tr.y - 220 }); this.mood(st, 'happy', 3); this.honkOff(st); } }
    if (st.phase === 'won' && st.t > (RUIN.chunks.length ? 9 : 1.5)) { if (st.stop === 3) { st.phase = 'lift'; st.t = 0; this.liftOff(st); } else { st.phase = 'walk'; st.t = 0; } } if (st.phase === 'lift' && st.t > 5) { st.phase = 'walk'; st.t = 0; } if (st.phase === 'fire') this.fireStep(st, dt); this.view(st);
  },
  // the hero on the deck: takes, loads, swats, sits down
  crew(st, p, h, dt) {
    h.swing = Math.max(0, h.swing - dt); h.cd -= dt; h.face = Math.max(0, h.face - dt); const k = p.id, tr = st.tor, act = p.alive && G.mode === 'play' && p.input.act && !matchFrozen(), fresh = act && !h.act; if (st.seat !== k) h.act = act; p.pendingAct = false; if (st.seat === k || !p.alive || st.fire && st.fire.id === k && st.fire.s !== 'home') { return; }
    if (h.lock && !act) h.lock = false; const x = cannonCx(p) - tr.x, up = tr.y - cannonFt(p), main = Math.abs(up - 176) < 26, busy = p.stun > 0;
    if (h.carry === 'bomb') { h.fuse -= dt; if (h.fuse <= 0) { h.carry = null; this.deckBoom(st, cannonCx(p), p.y - 10); } } if (busy) { if (h.carry) { if (h.carry !== 'iron' && h.carry !== 'chain') st.items.push({ kind: h.carry, x, up: main ? 176 : up > 220 ? 262 : 118, fuse: h.fuse || 9, t: 0.3 }); h.carry = null; } return; }
    if (!h.carry) {
      const i = st.items.findIndex(q => q.t > 0.25 && Math.abs(q.x - x) < 25 && Math.abs(q.up - up) < 34); if (i >= 0) { const q = st.items[i]; st.items.splice(i, 1); h.carry = q.kind; h.fuse = q.fuse; cannonFx('take', { x: cannonCx(p), y: p.y, kind: q.kind }); }
      else if (Math.abs(x - CANNON.pile) < 24 && up < 150) { h.carry = 'iron'; cannonFx('take', { x: cannonCx(p), y: p.y, kind: 'iron' }); } else if (st.stop > 0 && st.racks > 0 && Math.abs(x - CANNON.rack) < 26 && up > 236) { h.carry = 'chain'; st.racks--; st.rackT = st.stop === 4 ? 1.6 : 3.2; cannonFx('take', { x: cannonCx(p), y: p.y, kind: 'chain' }); }
    } else if (h.carry === 'iron' && st.stop > 0 && st.racks > 0 && Math.abs(x - CANNON.rack) < 20 && up > 250 && up < 268) { h.carry = 'chain'; st.racks--; st.rackT = 3; cannonFx('take', { x: cannonCx(p), y: p.y, kind: 'chain' }); }
    if (h.carry && main && Math.abs(x - CANNON.funnel) < 27 && // (so wide that it works beside somebody who stands right there)
       st.gun.load.length < CANNON.cap && !(st.fire)) { st.gun.load.push(h.carry); st.gun.eat = 1; cannonFx('load', { x: tr.x + CANNON.funnel, y: tr.y - 230, kind: h.carry, n: st.gun.load.length }); h.carry = null; p.sy = 0.85; p.sx = 1.12; }
    const F = st.fire; if (F && F.s === 'wait' && main && Math.abs(x - CANNON.funnel) < 24 && st.seat >= 0) { Object.assign(F, { s: 'in', t: 0, id: k }); h.carry = null; cannonFx('climbin', { x: tr.x + CANNON.funnel, y: tr.y - 230 }); return; }
    if (fresh && !h.lock) { if (st.seat < 0 && main && Math.abs(x - CANNON.seat) < 34) { // (what they carry goes into the funnel, or down on the deck if it is full; a ball or a chain rolls back to its place)
      if (h.carry) { if (st.gun.load.length < CANNON.cap && !F) { st.gun.load.push(h.carry); st.gun.eat = 1; cannonFx('load', { x: tr.x + CANNON.funnel, y: tr.y - 230, kind: h.carry, n: st.gun.load.length }); } else if (h.carry !== 'iron' && h.carry !== 'chain') st.items.push({ kind: h.carry, x: 200, up: 176, fuse: h.carry === 'bomb' ? h.fuse : 9999, t: 0 }); h.carry = null; }
      st.seat = k; h.lock = true; Sfx.play('cannonHop'); return; } if (h.cd <= 0) { h.swing = CANNON.swat; h.cd = 0.34; cannonFx('swing', { x: cannonCx(p), y: p.y + 8, id: k }); } }
    if (h.swing > 0) this.swat(st, p, h);
    for (const f of st.floats) if (!f.by && Math.abs(f.x - cannonCx(p)) < 26 && Math.abs(f.y - p.y - 13) < 30) this.gotEgg(st, f, f.x, f.y);
  },
  swat(st, p, h) {
    const x = cannonCx(p), y = p.y + 8; for (const f of st.air) if (!f.dead && !f.back && Math.hypot(f.x - x, f.y - y) < 50) { f.back = 1; f.vx = 560 + this.rnd(st) * 120; f.vy = -380 - this.rnd(st) * 80; f.t = 0; st.n.swat++; cannonFx('swat', f); }
    const R = st.raid; if (R && R.s !== 'off' && Math.hypot(R.x - x, R.y - 14 - y) < 54) this.shoo(st, x < R.x ? 1 : -1);
  },
  deckBoom(st, x, y) { cannonFx('deckboom', { x, y }); st.n.splat++; st.tor.hurt = 1; this.mood(st, 'ouch', 1.1); for (const p of G.players) if (p.alive && Math.abs(cannonCx(p) - x) < 74 && Math.abs(p.y - y) < 80) { p.stun = st.seat === p.id ? 0.7 : 1; st.hero[p.id].face = 2.6; st.hero[p.id].sooty = true; if (st.seat !== p.id) { p.vy = -380; p.vx = (cannonCx(p) < x ? -1 : 1) * 120; p.onMover = null; p.grounded = false; p.offT = 0.1; } } st.items = st.items.filter(q => q.kind !== 'bomb' || q.fuse > 0); },

  /* ---------- eggs, bombs, anvils and cheese in the air ---------- */
  throwAt(st, x, y, kind) {
    const tr = st.tor, L = G.players.find(p => p.alive && p.id !== st.seat) || G.players[1], who = this.rnd(st), heavy = kind === 'anvil' || kind === 'cheese'; let X, up; if (kind === 'egg' && who < 0.2 && st.seat >= 0) { X = CANNON.seat; up = 190; } else if (kind === 'egg' && who < 0.62) { X = clamp(cannonCx(L) - tr.x, 0, 250); up = X < 62 ? 130 : 190; } else { X = 80 + this.rnd(st) * 130; up = 180; }
    const t = 1.45 + this.rnd(st) * 0.25, tx = tr.x + X + tr.v * t, [vx, vy] = cannonLob(x, y, tx, tr.y - up, t, CANNON.eggG); st.air.push({ kind, x, y, vx, vy, rot: 0, t: 0, to: X, up, heavy, land: t }); cannonFx('throw', { x, y, kind });
  },
  airStep(st, dt) {
    const tr = st.tor; for (const f of st.air) {
      f.t += dt; f.vy += (f.back ? CANNON.g : CANNON.eggG) * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += dt * (f.kind === 'anvil' ? 3 : 7);
      if (f.back) { const h = RUIN.touch(f.x, f.y, 9); if (f.kind === 'bomb' && (h || f.y > RUIN.top(f.x) - 6)) { f.dead = true; this.blast(st, f.x, f.y, 64); } else if (h || f.y > RUIN.top(f.x) - 6) { f.dead = true; if (f.kind === 'cheese' || f.kind === 'anvil') st.balls.push({ type: f.kind, x: f.x - 10, y: f.y, vx: f.vx, vy: f.vy, r: 15, e: 8, t: 0, rot: 0 }); else cannonFx('crackegg', f); } for (const g of st.geese) if (!g.off && !f.dead && Math.hypot(g.b.x + g.x - f.x, g.b.y + g.y - 14 - f.y) < 28) { this.scare(st, g, 1); if (f.kind === 'egg') { f.dead = true; cannonFx('crackegg', f); } } const D = st.door; if (D && D.hp > 0 && Math.abs(f.x - D.x) < 24 && Math.abs(f.y - D.y) < 60) { D.hp -= f.kind === 'egg' ? 0 : 3; D.hit = 1; f.dead = true; cannonFx(D.hp > 0 ? 'crackegg' : 'doorbreak', D); } if (f.t > 4) f.dead = true; continue; }
      for (const p of G.players) if (!f.dead && p.alive && !(p.stun > 0) && !(st.fire && st.fire.id === p.id) && Math.abs(cannonCx(p) - f.x) < 19 && f.y > p.y - 10 && f.y < p.y + 24) {
        if (f.kind === 'bomb' && st.seat !== p.id && !st.hero[p.id].carry) { f.dead = true; st.hero[p.id].carry = 'bomb'; st.hero[p.id].fuse = CANNON.fuse; cannonFx('take', { x: f.x, y: f.y, kind: 'bomb' }); break; }
        if (f.kind !== 'egg') break; f.dead = true; const h = st.hero[p.id]; h.face = 2.4; h.sooty = false; p.stun = st.seat === p.id ? 0.55 : 0.6; st.n.splat++; h.carry = null; cannonFx('splat', { x: cannonCx(p), y: p.y + 6, id: p.id });
      }
      if (f.dead) continue; const x = f.x - tr.x, up = tr.y - f.y; let deck = 0; if (f.vy > 0) { if (x > CANNON.mast[0] && x < CANNON.mast[1] && up < 266 && up > 244) deck = 262; else if (x > CANNON.main[0] && x < CANNON.main[1] && up < 184 && up > 150) deck = 176; else if (x > CANNON.tail[0] && x < CANNON.tail[1] && up < 126 && up > 96) deck = 118; }
      if (deck) { f.dead = true; if (f.kind === 'egg') { st.yolk.push({ x, up: deck, t: 0 }); if (st.yolk.length > 9) st.yolk.shift(); cannonFx('yolk', { x: f.x, y: tr.y - deck }); } else { st.items.push({ kind: f.kind, x: clamp(x, 14, 250), up: deck, fuse: f.kind === 'bomb' ? CANNON.fuse : 9999, t: 0 }); cannonFx('ondeck', { x: f.x, y: tr.y - deck, kind: f.kind }); if (f.heavy) for (const p of G.players) if (p.alive && p.grounded && st.seat !== p.id) { p.vy = -300; p.onMover = null; p.grounded = false; p.offT = 0.1; } } }
      if (f.y > 1100) f.dead = true;
    }
    st.air = st.air.filter(f => !f.dead);
    for (const q of st.items) { q.t += dt; if (q.kind === 'bomb') { q.fuse -= dt; if (q.fuse <= 0) this.deckBoom(st, tr.x + q.x, tr.y - q.up - 10); } } st.items = st.items.filter(q => q.fuse > 0); const J = st.items.filter(q => q.kind !== 'bomb'); if (J.length > 2) st.items.splice(st.items.indexOf(J[0]), 1);
  },

  /* ---------- geese ---------- */
  gooseStep(st, dt) {
    const tr = st.tor, S = CANNON_STOPS[st.stop]; for (const g of st.geese) { g.hop = Math.max(0, g.hop - dt * 3); if (g.off) { g.off += dt; g.fx = (g.fx === undefined ? g.b.x + g.x : g.fx) + g.vx * dt; g.fy = (g.fy === undefined ? g.b.y + g.y : g.fy) + g.vy * dt; g.vy -= 60 * dt; g.vx *= 1 + dt * 0.5; continue; } if (!g.s.on) { this.scare(st, g, 1); continue; } if (g.wind > 0) { g.wind -= dt; if (g.wind <= 0) this.throwAt(st, g.b.x + g.x - 12, g.b.y + g.y - 30, g.kind); } } st.geese = st.geese.filter(g => g.off < 4);
    if (st.phase === 'fight' && this.left(st) > 0) {
      st.thr -= dt; if (st.thr <= 0) { st.thr = S.every * (0.8 + this.rnd(st) * 0.5) * (1 + (st.hero.some(h => h.face > 0) ? 0.4 : 0)); const live = st.geese.filter(g => g.stop === st.stop && !g.off && g.role === 'throw' && g.wind <= 0), kind = S.air[Math.floor(this.rnd(st) * S.air.length)]; if (kind === 'cheese' || kind === 'anvil') { st.cat = { t: 0, kind }; Sfx.play('cannonCreak'); } else if (live.length) { const g = live[Math.floor(this.rnd(st) * live.length)]; g.wind = 0.75; g.kind = kind; cannonFx('windup', { x: g.b.x + g.x, y: g.b.y + g.y - 30 }); } else this.flock(st, 3); }
    }
    if (st.cat) { st.cat.t += dt; if (st.cat.t > 0.8 && st.cat.kind) { const k = st.keep.b; this.throwAt(st, k.x - 6, 750 - 196, st.cat.kind); st.cat.kind = null; } if (st.cat.t > 2) st.cat = null; }
    if (st.phase === 'walk') { st.relief -= dt; if (st.relief <= 0) { st.relief = 4.6; this.flock(st, 3); } }
    for (const f of st.flyers) { f.t += dt; if (f.off) { f.off += dt; f.x += f.vx * 1.5 * dt; f.y -= 170 * dt; continue; } f.x += f.vx * dt; f.y = f.y0 + Math.sin(f.t * 3 + f.i) * 6; if (f.egg && f.x < tr.x + f.at + 18) { f.egg = false; st.air.push({ kind: f.kind, x: f.x, y: f.y + 12, vx: f.vx * 0.4 + tr.v * 0.6, vy: 40, rot: 0, t: 0 }); cannonFx('throw', { x: f.x, y: f.y, kind: f.kind }); } } st.flyers = st.flyers.filter(f => f.x > tr.x - 260 && f.off < 3 && f.y > -80);
    const H = st.honk; if (H) { H.t += dt; H.jump = Math.max(0, (H.jump || 0) - dt); if (H.s === 'stand' && H.b !== 'keep') { const b = RUIN.list.find(b => b.kind === H.b && b.stop === st.stop); if (b && !RUIN.find(H.x, H.y + 8)) this.honkOff(st); } if (H.s === 'flee') { H.vx += 90 * dt; H.vy = approach(H.vy, -70, 260 * dt); H.x += H.vx * dt; H.y += H.vy * dt; } }
  },
  honkOff(st) { const H = st.honk; if (!H || H.s !== 'stand' || H.b === 'keep') return; H.s = 'flee'; H.vx = 60; H.vy = -210; cannonFx('honkflee', H); },
  flock(st, n) { const tr = st.tor, kind = st.stop > 0 && this.rnd(st) < 0.4 ? 'bomb' : 'egg', y = tr.y - 400 - this.rnd(st) * 40; for (let i = 0; i < n; i++) st.flyers.push({ i, x: tr.x + 1130 + i * 46, y, y0: y - Math.abs(i - 1) * 22, vx: -(230 - tr.v * 0.4), t: 0, egg: i !== 1 || kind === 'egg', kind: i === 1 ? 'egg' : kind, at: 60 + this.rnd(st) * 160 + i * 20, off: 0 }); Sfx.play('cannonGeese'); },
  // a goose that sits down on the gunner's head: no aiming and no firing until it is shooed off
  raidStep(st, dt) {
    const tr = st.tor; if (!st.raid) { if (st.phase === 'fight' && st.stop > 0 && this.left(st) > 0) { st.raidT = (st.raidT === undefined ? 14 : st.raidT) - dt; if (st.raidT <= 0) { st.raidT = 17; st.raid = { s: 'in', t: 0, x: tr.x + 900, y: tr.y - 470, x0: tr.x + 900, y0: tr.y - 470 }; cannonFx('honk', st.raid); } } return; }
    const R = st.raid; R.t += dt; const sx = tr.x + CANNON.seat + 1, sy = tr.y - 176 - PH - 3; if (R.s === 'in') { const u = cannonSS(R.t / 2.3); R.x = cannonMix(R.x0, sx, u); R.y = cannonMix(R.y0, sy, u) + Math.sin(u * Math.PI) * 60; if (R.t > 2.3) { R.s = 'sit'; R.t = 0; cannonFx('honk', R); } }
    else if (R.s === 'sit') { R.x = sx; R.y = sy; if (R.t > 8) this.shoo(st, 1); } else { R.x += R.vx * dt; R.y -= 210 * dt; if (R.t > 2.4) st.raid = null; }
  },
  shoo(st, d) { const R = st.raid; if (!R || R.s === 'off') return; if (R.s === 'sit') st.n.swat++; R.s = 'off'; R.t = 0; R.vx = 260 * d; cannonFx('shoo', R); },

  /* ---------- flags, golden eggs, powder, the drawbridge, the flying door ---------- */
  // the great bell: every DONG shakes the mortar out of the whole court
  ring(st, q) { const L = st.bell; L.cd = 0.8; L.n++; L.w = 5.5; cannonFx('dong', { x: L.x, y: L.y + 20, n: L.n }); for (const b of RUIN.list) if (b.stop === 2 && b.left > 0) for (const s of b.stones) if (s.on) { s.hp -= 0.24; if (s.hp <= 0) RUIN.loose(b, s, (RUIN.rnd(1) - 0.5) * 60, -30, RUIN.rnd(2) * 0.5); } for (const g of st.geese) if (g.stop === 2 && !g.off) this.scare(st, g, 1); for (const f of st.air) if (f.kind === 'egg') { f.dead = true; cannonFx('crackegg', f); } this.mood(st, 'ouch', 1.4); },
  bridgeTip(st) { const B = st.bridge, a = -1.5708 - B.a * 1.5708, L = B.len; return [B.hinge[0] + Math.cos(a) * L, B.hinge[1] + Math.sin(a) * L]; },
  thingStep(st, dt) {
    const L = st.bell; L.cd -= dt; L.w += (-L.a * 60 - L.w * 1.1) * dt; L.a += L.w * dt; if (!L.off && L.s && !L.s.on) { L.off = 1; L.vy = 0; } if (L.off === 1) { L.vy += 900 * dt; L.y += L.vy * dt; L.x += 40 * dt; if (L.y > RUIN.top(L.x) - 44) { L.off = 2; cannonFx('dong', { x: L.x, y: L.y, n: 9 }); } }
    if (st.racks < 1 && st.stop > 0) { st.rackT -= dt; if (st.rackT <= 0) { st.racks = 1; cannonFx('rack', { x: st.tor.x + CANNON.rack, y: st.tor.y - 290 }); } }
    for (const f of st.flags) if (f.down) { const d = f.down; d.t += dt; if (d.rest) continue; d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.a += d.w * dt; if (d.y > RUIN.top(d.x)) { d.y = RUIN.top(d.x); d.rest = true; d.a = 1.35; } } else if (!f.hold.some(s => s.on) || f.b.stones.reduce((n, s) => n + (s.on && s.y + s.h <= -f.foot ? 1 : 0), 0) < f.many * 0.4) this.flagDown(st, f, 50, -120);
    for (const e of st.eggs) if (!e.by) { if (!e.s.on && !(e.b.hard)) this.gotEgg(st, e, e.b.x + e.x, e.b.y + e.y - 8); } else e.t += dt; for (const e of st.floats) if (e.by) e.t += dt;
    for (const k of st.kegs) if (!k.dead) { if (!k.s.on || k.b.left < 10) k.lit = k.lit || 0.1; if (k.lit && (k.lit -= dt) <= 0) { k.dead = true; this.blast(st, k.x, k.y - 8, 96); } }
    const B = st.bridge; if (!B.cut && B.b.left < 26) B.cut = true; if (!B.cut && !RUIN.find(B.chains[1][0] + 8, B.chains[1][1] + 6) && st.stop === 1) B.cut = true; if (B.cut && B.a < 1) { B.v += (0.4 + 5.4 * Math.sin(B.a * 1.57 + 0.1)) * dt; B.a += B.v * dt; if (B.a >= 1) { B.a = 1; if (B.v > 0.9) { B.v *= -0.22; B.a = 0.999; if (!B.slam) { B.slam = 1; cannonFx('slam', { x: B.hinge[0] - 120, y: 776 }); } } else B.v = 0; } }
  },
  doorStep(st, dt) { const D = st.door; D.t += dt; D.hit = Math.max(0, D.hit - dt * 3); if (D.hp > 0) { D.y = 592 + Math.sin(D.t * 1.25) * 96; D.x = 4086 + Math.sin(D.t * 0.8) * 10; } else { D.fall = (D.fall || 0) + dt; } },

  /* ---------- the flying castle ---------- */
  liftOff(st) { const K = st.keep; K.up = true; K.t = 0; K.b.hard = false; K.b.fly = true; K.vx = K.vy = 0; const tie = x => K.b.stones.reduce((y, s) => (s.on && s.x < x + 3 && s.x + s.w > x - 3 ? Math.min(y, s.y) : y), -60) + 5; st.ropes = CANNON.ropes.map(([x, , gx, gy], i) => ({ i, q: [x, tie(x), gx, gy], cut: 0, on: 0, seed: i * 3 })); cannonFx('lift', { x: K.x + 138, y: 750 }); this.mood(st, 'wow', 4); },
  // rope r: from the castle to its geese
  rope(st, r) { const b = st.keep.b, [ax, ay, gx, gy] = r.q, s = Math.sin(st.clock * 2.1 + r.i * 1.7) * 9, k = 1 - Math.min(1, r.on), R = this.kAt(st, ax, ay); return [R[0], R[1], b.x + gx + s + k * (gx - 130) * 2.4, b.y + gy + Math.cos(st.clock * 1.7 + r.i) * 7 - k * 420]; },
  kAt(st, x, y) { const b = st.keep.b, a = st.keep.rot, X = x - 138, Y = y + 110, c = Math.cos(a), n = Math.sin(a); return [b.x + 138 + X * c - Y * n, b.y - 110 + X * n + Y * c]; },
  keepStep(st, dt) {
    const K = st.keep, b = K.b, t = K.t += dt; if (K.gone) return; for (const r of st.ropes) { r.on = Math.min(1, r.on + (t > 0.9 + r.i * 0.16 ? dt * 0.9 : 0)); if (r.cut) r.cut += dt; } let x, y; const o = st.clock;
    if (t < 9 && st.stop === 3) { const u = cannonSS((t - 2.3) / 3.4); x = 4650 + (t < 2.4 ? Math.sin(t * 60) * 2 * Math.min(1, t) : 0) + u * 330; y = 750 - cannonSS((t - 1.8) / 2.6) * 290; if (st.phase === 'walk') { x = Math.max(x, st.tor.x + 700); } } else { x = st.stop === 4 ? 5930 + Math.sin(o * 0.52) * 130 : Math.max(b.x, st.tor.x + 700); y = 502 + Math.sin(o * 0.83) * 34 + K.sink; if (st.stop === 3) y = 452 + Math.sin(o) * 16; }
    if (K.left <= 0) { K.vy += 620 * dt; b.vy = K.vy; b.y += K.vy * dt; K.rot += K.rv * dt; b.x += 26 * dt; if (b.y > 900 && !K.gone) { K.gone = true; for (const s of b.stones) s.on && RUIN.rnd(1) < 0.55 && RUIN.loose(b, s, (RUIN.rnd(2) - 0.5) * 420, -500 - RUIN.rnd(3) * 420); b.left = 0; for (const s of b.stones) s.on = false; b.vx = b.vy = 0; cannonFx('keepcrash', { x: b.x + 138, y: 700 }); } return; }
    const ox = b.x, oy = b.y, k = Math.min(1, dt * (t < 9 ? 9 : 1.6)); b.x += (x - b.x) * k; b.y += (y - b.y) * k; b.vx = (b.x - ox) / dt; b.vy = (b.y - oy) / dt; let tq = 0; for (const r of st.ropes) if (r.cut) tq += r.q[0] < 138 ? -1 : 1; K.rot += (tq * 0.05 + Math.sin(o * 1.3) * 0.015 - K.rot) * Math.min(1, dt * 2.2);
  },
  cutRope(st, r, q) { if (r.cut) return; r.cut = 0.01; const [x0, y0, x1, y1] = this.rope(st, r); r.fx = x1; r.fy = y1; const K = st.keep; K.left--; K.sink += 13; K.b.y += 7; cannonFx('rope', { x: (x0 + x1) / 2, y: (y0 + y1) / 2, left: K.left, gx: x1, gy: y1 }); if (K.left <= 0) { K.vy = 0; K.rv = 0.16; st.t = 0; st.phase = 'fire'; st.fire = { s: 'fall', t: 0, id: -1 }; const k = this.honkAt(st); Object.assign(st.honk, { s: 'float', x: k.x, y: k.y, t: 0 }); cannonFx('keepfall', { x: K.b.x + 138, y: K.b.y }); this.mood(st, 'wow', 3); } },
  honkAt(st) { const H = st.honk; if (H.b === 'keep' && H.s === 'stand') { const q = this.kAt(st, 78, -149); return { x: q[0], y: q[1] - Math.sin((H.jump || 0) * 3.14) * 24 }; } return { x: H.x, y: H.y }; },

  /* ---------- fire Bo (or Pip)! ---------- */
  firePre(st, dt) {
    const F = st.fire, tr = st.tor; if (F.id < 0) return; const p = G.players[F.id]; p.pendingJump = false; p.jumpBuf = 0; p.stun = 0; if (F.s === 'in') { const m = this.muzzle(st, 0.86); p.x = m.x - p.w / 2; p.y = m.y - p.h / 2; p.vx = p.vy = 0; p.offT = 0.1; p.onMover = null; }
    if (F.s === 'fly' || F.s === 'grab' || F.s === 'back') { p.x = F.x - p.w / 2; p.y = F.y - p.h / 2; p.vx = p.vy = 0; p.offT = 0.1; p.onMover = null; p.grounded = false; }
  },
  fireStep(st, dt) {
    const F = st.fire, tr = st.tor, H = st.honk; F.t += dt; const at = t => F.t >= t && F.t - dt < t; if (H.s === 'float') { const o = H.t, u = cannonSS(F.s === 'fall' ? F.t / 2.4 : 1), X = 5972 + Math.sin(o * 0.62) * 120, Y = 330 + Math.sin(o * 1.1) * 52; H.x += (X - H.x) * Math.min(1, dt * 2.2 * u); H.y += (Y - H.y) * Math.min(1, dt * 2.2 * u); }
    if (F.s === 'fall') { if (at(2.6)) { F.s = 'wait'; F.t = 0; st.gun.load = []; st.items = st.items.filter(q => q.kind === 'none'); for (const h of st.hero) h.carry = null; HUD.chapter('One ball left: ' + (st.seat === 1 ? 'Pip!' : 'Bo!'), 'Climb into the cannon'); cannonFx('honklaugh', H); } return; }
    if (F.s === 'in') { if (st.seat < 0 || F.t > 25) { F.s = 'wait'; F.id = -1; F.t = 0; } return; }
    if (F.s === 'fly') {
      F.vy += CANNON.g * dt; F.x += F.vx * dt; F.y += F.vy * dt; F.rot = Math.atan2(F.vy, F.vx); if (Math.hypot(F.x - H.x, F.y - H.y + 8) < 52) { F.s = 'grab'; F.t = 0; H.s = 'spin'; H.vx = 210; H.vy = -260; cannonFx('grab', { x: H.x, y: H.y, id: F.id }); this.mood(st, 'happy', 9); return; }
      if (F.y > 760 || F.x > tr.x + 1240 || F.x > H.x + 120 && F.vy > 0) { F.s = 'back'; F.t = 0; F.x0 = clamp(F.x, tr.x + 500, tr.x + 1000); F.y0 = Math.min(F.y, 520); st.n.splat++; cannonFx('miss', F); } return;
    }
    if (F.s === 'back') { const u = cannonSS(F.t / 2.1); F.x = cannonMix(F.x0, tr.x + 170, u); F.y = cannonMix(F.y0, tr.y - 300, u) - Math.sin(u * 3.14) * 150; if (F.t > 2.1) { F.s = 'wait'; F.t = 0; F.id = -1; } return; }
    if (F.s === 'grab' || F.s === 'end') st.gun.a += (3 - st.gun.a) * Math.min(1, dt * 5);
    if (F.s === 'grab') { H.vy += 500 * dt; H.x += H.vx * dt; H.y += H.vy * dt; const u = cannonSS((F.t - 0.25) / 2.4); if (F.x1 === undefined) { F.x1 = F.x; F.y1 = F.y; } F.x = cannonMix(F.x1, tr.x + 378, u) + Math.sin(F.t * 4) * 14 * (1 - u); F.y = cannonMix(F.y1, tr.y - 238, u) - Math.sin(u * 3.14) * 60; if (at(2.75)) { F.s = 'end'; F.t = 0; cannonFx('end', { x: F.x, y: F.y }); } return; }
    if (F.s === 'end') { const p = G.players[F.id]; p.x = tr.x + 378 - 11; p.y = tr.y - 238 - 13; p.vx = p.vy = 0; p.offT = 0.1; F.x = p.x + 11; F.y = p.y + 13; if (F.t > 2.2) levelClear(); }
  },

  onKill(p) { const st = G.mst; st.hero[p.id].carry = null; G.safe[p.id] = null; G.spawnPts[p.id] = { x: st.tor.x + 120 + p.id * 40, y: st.tor.y - 176 - PH - 20 }; },
  pictures() { for (const b of RUIN.list) for (const q of SIEGEA.holes(b)) SIEGEA.lit(q); SIEGEA.pictures(); castleSkies(G.level.def.scenes); },
  backdrop() { return SIEGEA.backdrop(G.mst); }, back() { SIEGEA.back(G.mst); }, draw() { SIEGEA.draw(G.mst); }, drawTop() { SIEGEA.top(G.mst); }, hud() { SIEGEA.hud(G.mst); },
};
// how far (x, y) is from the line (x0, y0) - (x1, y1)
function cannonSeg(x, y, x0, y0, x1, y1) { const dx = x1 - x0, dy = y1 - y0, u = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - x0 - dx * u, y - y0 - dy * u); }
const cannonFx = (k, o) => { if (typeof siegeFx === 'function') siegeFx(k, o); };

{
  const LV = LEVELS.find(l => l.name === 'Cannon Crew'); for (const k of ['rooms', 'jobs', 'jobOf', 'jobSwap', 'ownStep', 'ownHUD', 'map']) delete LV[k];
  Object.assign(LV, CANNON_LAND, {
    mode: 'cannon', big: true, respawn: 'safe', recordName: 'Cannon Crew 2', switches: {}, signs: [], noFalls: true, tagLift: 18, stomp: false, outfit: 'cannoneers',
    cam: { zoom: 1.1, min: 0.6, look: 0, pad: [120, 90], leash: false }, act: { label: 'fire / swat' }, scenes: ['siegemorning', 'siegenoon', 'siegegold', 'siegesky'], loadScene: 'siegemorning',
    theme: { scene: 'siegemorning', motes: '', life: '', terrain: { base: 'meadow', top: 'none', under: '' }, look: { rays: 0.2, bloom: 0.34 } },
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump, aim up <kbd>S</kbd> aim down', bo: '<kbd>←</kbd><kbd>→</kbd> run <kbd>↑</kbd> jump, aim up <kbd>↓</kbd> aim down', pad: 'stick: run, aim, <span data-glyph="jump"></span> jump, <span data-glyph="a"></span> fire / swat,' },
    tip: 'One aims and fires, the other feeds the cannon. Knock down every flag!',
    howTo: ['Bring balls, bombs and cheese to the brass funnel.', 'Swat eggs and geese away with the same button. To swap jobs, run off the seat.'],
  });
}
