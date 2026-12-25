/* Pip & Bo - 1-4 Rope, Chain & Bungee (rebuilt Dec 2026): over a whole mountain, tied together all the way. What you are
   tied with changes on the way up, and each cord is a different way to move.
   1 Goat Gorge       a ROPE: one holds, one dangles and climbs back. A bridge that drops its planks, gaps to jump together,
                      Gus the goat (he butts you off; the rope saves you), and a rope lift: one goes down so the other goes up.
   2 The Old Mill     a CHAIN: stiff, so you swing round each other. Hold your friend out for the crank, leapfrog over the
                      mill race (over the top, or underneath where a cog is in the way) and ride the great wheel.
   3 Eagle Cliffs     a BUNGEE: bounce down for the lost eagle chick, bring it home, then pull it tight and fling
                      yourselves over the gaps, one past the other.
   4 The Summit       up the steps (Gus kicks snowballs down), a long rope for the way down, and a big bell that wants to
                      be rung together. That was a bad idea:
   5 The Avalanche    run! To the end of the mountain, and off it. The eagle has not forgotten you: she catches the cord
                      and flies you home over the valley, into a haystack.
   Pictures: js/levels/world1/rope-chain-bungee-art.js. Backdrop scene 'alps' in js/backdrops/world1.js. */
'use strict';

const BC = {
  bridge: 16 * T, planks: 8, bridgeY: 46 * T,
  lanes: [{ x0: 47 * T, x1: 58 * T, y: 49 * T }, { x0: 61 * T, x1: 73 * T, y: 48 * T }],
  lift: { a: 74.5 * T, b: 2352, y: 36.2 * T, ra: 48 * T - 58, rb: 48 * T - 34, rise: 292, top: 39 * T },
  post: [84.5 * T, 151 * T, 245.6 * T],
  mill: { y: 39 * T, edge: 2780, step: 140, n: 6, water: 39 * T + 190, crank: { x: 2898, y: 39 * T - 46 }, box: { x: 90.2 * T, y: 39 * T }, cogs: [{ x: 3130, y: 39 * T - 138, r: 46 }] },
  wheel: { x: 4114, y: 37 * T, r: 200, n: 6, pw: 80 },
  drop: { x0: 159 * T, x1: 165 * T, y: 31 * T, y1: 28 * T, twig: { x: 161.7 * T, y: 31 * T + 170 }, nest: { x: 171.5 * T, y: 28 * T } },
  gaps: [[186, 193], [202, 209], [218, 225]],
  steps: { x0: 225 * T, x1: 242 * T, top: 17 * T }, bell: { x: 252 * T, y: 17 * T, pull: 64 },
  cliff: 355 * T, cliffY: 34 * T, hay: { x: 473 * T, y: 58 * T }, home: 466 * T,
  len: { rope: 120, chain: 140, bungee: 110, run: 200 },
};
const BC_LAND = Land.make(500, 74, m => {
  m.ground(0, 15, 46); m.put(4, 45, '1'); m.put(6, 45, '2'); m.ground(24, 28, 46); m.ground(33, 35, 47); m.ground(40, 42, 48); m.ground(47, 57, 49); m.ground(61, 72, 48); m.ground(76, 78, 48); m.ground(79, 92, 39);
  m.ground(124, 128, 39); m.fill(139, 31, 7, 1, '='); m.ground(146, 158, 31); m.ground(165, 185, 28); m.ground(193, 201, 27); m.ground(209, 217, 26);
  for (const [a, b, y] of [[225, 229, 25], [230, 233, 23], [234, 237, 21], [238, 241, 19], [242, 262, 17], [263, 271, 19], [275, 284, 21], [285, 292, 23], [296, 307, 26], [312, 321, 29], [322, 329, 31], [333, 354, 34], [466, 499, 58]]) m.ground(a, b, y);
});

(() => {
  const LV = LEVELS.find(l => l.name === 'Rope, Chain & Bungee');
  for (const k of ['map', 'signs', 'medals', 'switches', 'rooms', 'title']) delete LV[k];
  Object.assign(LV, BC_LAND, {
    mode: 'bigclimb', drawn: true, big: true, respawn: 'safe', recordName: 'Rope, Chain & Bungee 2', ownArt: '=', outfit: 'climbers', passPartners: true, cord: 'rope', tether: BC.len.rope,
    cam: { zoom: 1.34, min: 0.72, look: 110, pad: [180, 120], y: 0.6, leash: false },
    theme: {
      scene: 'alps', look: { day: 1, dayCol: '#f6f4ea', sunCol: '#ffeec2', rays: 0.2, mist: 0.08, mistCol: '#dfe6e2', shadowTint: '#2a3444', bloom: 0.3 }, water: { top: '#a4bfc0', mid: '#54808c', deep: '#1f3a48' },
      terrain: { base: 'meadow', body: 'rock', cut: 'cliff', pure: true, col: '#a29d94', col2: '#7d7a76', deep: '#343539', stone: '#c4beb1', grass: '#8a9a48', grass2: '#4d6632', by: [
        [160, { col: '#98a0a4', col2: '#747c84', deep: '#303844', stone: '#bcc2c0', grass: '#9ca468', grass2: '#5f7450' }],
        [208, { col: '#92a1ae', col2: '#6f7f90', deep: '#2d3a4a', stone: '#bdc8ce', top: 'snow', grass: '#f6f4ea', grass2: '#b4c4d0', flowers: [], under: 'icicles' }],
        [464, { col: '#93694a', col2: '#73503a', deep: '#3a2622', stone: '#a5937c', body: 'earth', seams: [466] }]] },
    },
    tip: 'You are tied together. Hold your friend, swing your friend, fling your friend.',
    signs: [
      { x: 12.6 * T, y: 46 * T, text: 'Old bridge.\nDon’t stop!', post: true },
      { x: 26 * T, y: 46 * T, text: 'Jump\ntogether', post: true, size: 19 },
      { x: 66.6 * T, y: 48 * T, text: 'One down,\none up', post: true },
      { x: 86.6 * T, y: 39 * T, text: 'Hold your friend\nout for the crank', post: true },
      { x: 156 * T, y: 31 * T, text: 'Jump at the bottom\nof a bounce', post: true },
      { x: 180.6 * T, y: 28 * T, text: 'Walk apart, then\njump: TWANG!', post: true },
      { x: 247.4 * T, y: 17 * T, text: 'Please do not\nring the bell', post: true },
    ],
  });
})();
if (typeof defineOutfit === 'function') defineOutfit('climbers', {
  pip: [['backpack', { col: '#8a5a32', strap: '#5b3a24' }], ['belt', { col: '#5b3a24', pouch: '#ffd447' }], ['beanie', { col: '#d8432f', trim: '#fff1d6', stripe: '#fff1d6', pom: '#fff1d6' }], ['scarf', { col: '#ffd447', stripe: '#d8432f' }]],
  bo: [['backpack', { col: '#4f7a4a', strap: '#2f4f34' }], ['belt', { col: '#5b3a24', pouch: '#cfd6e4' }], ['headband', { col: '#fff1d6' }], ['goggles', { up: true, lens: '#ffd98a', frame: '#3a3450' }], ['neckerchief', { col: '#3fae72' }]],
});

Object.assign(Sfx.extra, {
  bcCreak() { this.tone(210, 0.12, 'sawtooth', 0.016, 170); this.noise(0.08, { f: 700, to: 300, vol: 0.03 }); },
  bcClack() { this.noise(0.06, { f: 1500, to: 500, vol: 0.06 }); this.tone(170, 0.08, 'square', 0.03, 110); },
  bcMeh(p) { const k = p || 1; for (let i = 0; i < 5; i++) this.tone((330 + (i & 1) * 46) * k, 0.07, 'sawtooth', 0.03, (300 + (i & 1) * 40) * k, i * 0.065); },
  bcButt() { this.noise(0.16, { f: 420, to: 90, vol: 0.14 }); this.tone(120, 0.18, 'square', 0.05, 60); },
  bcSwap() { [392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.05, null, i * 0.06)); this.noise(0.12, { f: 2600, to: 900, vol: 0.03 }); },
  bcLink() { for (let i = 0; i < 4; i++) this.tone(1500 + (i * 337) % 700, 0.05, 'square', 0.012, 900, i * 0.035); },
  bcGear() { this.tone(98, 0.5, 'sawtooth', 0.03, 131); this.noise(0.4, { f: 300, to: 700, vol: 0.05 }); },
  bcTwang(p) { const k = p || 1; this.tone(130 * k, 0.5, 'sawtooth', 0.05, 520 * k); this.tone(262 * k, 0.34, 'triangle', 0.06, 1046 * k); for (let i = 0; i < 4; i++) this.tone(196 * k, 0.07, 'sine', 0.05, 170 * k, 0.1 + i * 0.07); },
  bcPeep() { this.tone(1900, 0.07, 'triangle', 0.035, 2500); this.tone(2200, 0.08, 'triangle', 0.03, 2800, 0.1); },
  bcScree() { this.tone(1750, 0.55, 'sawtooth', 0.028, 980); this.tone(1780, 0.55, 'square', 0.012, 1000); this.noise(0.5, { f: 3200, to: 1800, vol: 0.02 }); },
  bcFlap() { this.noise(0.2, { f: 420, to: 160, vol: 0.07 }); },
  bcDong(p) { const k = p || 1; for (const [f, v, d] of [[131, 0.13, 1.7], [196, 0.07, 1.3], [330, 0.05, 1], [523, 0.03, 0.8], [786, 0.016, 0.5]]) this.tone(f * k, d, 'sine', v, f * k * 0.996); this.noise(0.05, { f: 1800, to: 500, vol: 0.05 }); },
  bcCrack() { this.noise(0.14, { f: 5200, to: 700, vol: 0.16 }); this.noise(1.1, { f: 180, to: 60, vol: 0.16 }); this.tone(60, 1, 'sine', 0.1, 38); },
  bcRumble() { this.noise(0.5, { f: 170, to: 110, vol: 0.09 }); this.tone(46, 0.5, 'sine', 0.07, 40); },
  bcPoof() { this.noise(0.3, { f: 900, to: 200, vol: 0.1 }); },
});
PICKUP_ART.edelweiss = (c, t) => { c.save(); c.rotate(Math.sin((t || 0) * 1.6) * 0.16); QThings.pickup('edelweiss', c, 0); c.restore(); };

MODES.bigclimb = {
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> move and swing <kbd>W</kbd> jump and climb <kbd>S</kbd> drop', bo: '<kbd>←</kbd><kbd>→</kbd> move and swing <kbd>↑</kbd> jump and climb <kbd>↓</kbd> drop' },
  medals: { bronze: 'Both land in the hay', goals: [{ key: 'time', gold: 160, silver: 260 }, { key: 'flowers', gold: 44, silver: 28, more: true, word: 'flower' }, { key: 'falls', gold: 4, silver: 12, word: 'fall' }] },
  medalValues() { return { flowers: Pickups.got }; },
  stats() { return [['Mountain flowers', Pickups.got + ' of ' + Pickups.total], ['Time in the air', Math.round(G.mst.air) + ' s']]; },

  // ---------- set up
  setup(st, L) {
    const W0 = BC.wheel, M0 = BC.mill;
    Object.assign(st, {
      t: 0, part: 0, air: 0, cp: null, cpT: 0, hops: [null, null], gold: 0,
      planks: Array.from({ length: BC.planks }, (_, i) => ({ i, t: -1, a: 0, sag: 0, m: Movers.add({ kind: 'plank', x: BC.bridge + i * T, y: BC.bridgeY, w: T, h: 10 }) })),
      goat: { x: BC.lanes[0].x1 - 60, y: BC.lanes[0].y, f: -1, st: 'graze', t: 0, lane: 0, runs: 0, v: 0, sq: 0, hit: [0, 0], show: true },
      lift: { ph: 0, l: null, r: null, u: 0, a: BC.lift.ra, b: BC.lift.rb, sw: [0, 0], cd: [0, 0], spin: 0, k: 0 },
      swap: 0, crank: { st: 'hook', t: 0, x: M0.crank.x, y: M0.crank.y }, mill: 0, posts: Array.from({ length: M0.n }, (_, i) => ({ i, up: 0, m: Movers.add({ kind: 'post', thin: true, off: true, x: M0.edge + (i + 1) * M0.step - 30, y: M0.water, w: 60, h: 14 }) })),
      cogA: 0, cogHit: 0, wheelA: 0.3, wheelV: 0, pads: Array.from({ length: W0.n }, (_, i) => ({ i, m: Movers.add({ kind: 'pad', thin: true, x: 0, y: 0, w: W0.pw, h: 12 }) })),
      chick: { st: 'lost', by: null, x: BC.drop.twig.x, y: BC.drop.twig.y, t: 0, hop: 0 }, eagle: { st: 'nest', x: BC.drop.nest.x + 64, y: BC.drop.nest.y, t: 0, flap: 0, f: -1, gust: 0 },
      fling: null, flung: 0, balls: [], ballT: 0, bell: { a: 0, v: 0, n: 0, last: [-9, -9], done: false, t: 0 }, av: { on: false, x: 0, v: 0, t: 0 }, fly: null, end: null,
    });
    this.tie('rope'); this.wheelStep(st, 0);
    const F = (...pts) => { for (const [x, y] of pts) Pickups.add('edelweiss', x * T, y * T); }, arc = (n, x0, x1, y, up) => Pickups.line('edelweiss', n, x0 * T, y * T, x1 * T, y * T, up);
    arc(3, 18, 22, 44.6, 0); arc(3, 29.6, 32.4, 44.6, 34); arc(3, 36.6, 39.4, 45.6, 34); F([53, 45.2], [66.5, 44]);
    for (let i = 0; i < 3; i++) { Pickups.add('edelweiss', BC.lift.a + (i & 1 ? 22 : -22), BC.lift.ra + 110 + i * 76); Pickups.add('edelweiss', BC.lift.b - 14 + (i & 1 ? 12 : -30), BC.lift.rb - 64 - i * 80); }
    // round the posts: on the way the swing goes
    for (const [k, a] of [[1, -1.1], [1, -2], [2, 1.57], [3, 1.57], [4, -1.57], [5, -1.57], [6, -1.1]]) Pickups.add('edelweiss', M0.edge + k * M0.step + Math.cos(a) * 140, M0.y - 13 + Math.sin(a) * 140);
    F([142, 29.4], [161.8, 34.2], [161.8, 29.2]); for (const [a, b] of BC.gaps) Pickups.line('edelweiss', 3, (a + 0.4) * T, 23.4 * T - (a > 200 ? 30 : 0) - (a > 215 ? 30 : 0), (b - 0.4) * T, 23.4 * T - (a > 200 ? 30 : 0) - (a > 215 ? 30 : 0), 26);
    F([248, 13.9], [256, 13.9]); arc(3, 272, 275, 17.4, 24); arc(3, 293, 296, 20.6, 24); arc(3, 308, 312, 23, 26); arc(2, 330.4, 332.6, 28, 16);
    for (let i = 0; i < 9; i++) { const u = 0.13 + i * 0.09, x = BC.cliff + u * (BC.home - BC.cliff); Pickups.add('edelweiss', x, this.flyY(x) + 92 + [-70, -70, 0, 70, 70, 0, -70, 0, 60][i], { r: 24 }); }
    Pools.add({ x: 93 * T - 4, y: M0.water, w: 31 * T + 8, h: 1000 }); Pools.add({ x: 129 * T - 4, y: M0.water, w: 17 * T + 8, h: 1000 }); Pools.add({ x: 16 * T - 4, y: 66 * T, w: 31 * T + 8, h: 260 }); Pools.add({ x: 58 * T - 4, y: 66 * T, w: 3 * T + 8, h: 260 }); Pools.add({ x: 73 * T - 4, y: 66 * T, w: 3 * T + 8, h: 260 });
    Cam.lock({ x: 0, y: 14, w: 500 * T, h: 74 * T - 14 }); BCart.dress(st);
  },
  tie(type, len) { const d = G.level.def; d.cord = type; d.tether = len || BC.len[type]; G.ropeLen = d.tether; G.held = null; G.stretch = 0; G.climbing = false; G.climbHold = 0; },
  loose() { G.level.def.tether = 0; G.held = null; G.stretch = 0; G.taut = false; G.climbing = false; },
  mid: p => p.x + p.w / 2, feet: p => p.y + p.h, cy: p => p.y + p.h / 2,
  // the top of the land in column x
  land(x) { const c = clamp(Math.floor(x / T), 0, 499), g = G.level.grid; for (let y = 0; y < 74; y++) if (g[y][c] === '#') return y * T; return 80 * T; },
  flyY(x) { const u = clamp((x - BC.cliff) / (BC.home - BC.cliff), 0, 1); return 30 * T + u * u * (3 - 2 * u) * 20.5 * T + Math.sin(u * 9.4) * 46 * (1 - u); },
  // move a hero along a small arc of our own (off a rope end, onto a ledge)
  hop(id, x1, y1, h, secs, then) { const p = G.players[id]; G.mst.hops[id] = { x0: p.x, y0: p.y, x1: x1 - p.w / 2, y1: y1 - p.h, h, t: 0, T: secs, then }; Sfx.play('jump', id); },
  hopStep(st, dt) { st.hops.forEach((h, id) => { if (!h) return; const p = G.players[id]; if (!p.alive) { st.hops[id] = null; return; } h.t += dt; const u = Math.min(1, h.t / h.T); p.x = h.x0 + (h.x1 - h.x0) * u; p.y = h.y0 + (h.y1 - h.y0) * u - Math.sin(u * Math.PI) * h.h; p.vx = p.vy = 0; p.face = h.x1 > h.x0 ? 1 : -1; if (u >= 1) { st.hops[id] = null; FX.dust(this.mid(p), this.feet(p), 0, 5); if (h.then) h.then(); } }); },

  // the last place where both stood safely: that is where you come back
  mark(st, dt) {
    const ok = p => p.alive && p.grounded && !st.hops[p.id] && (p.tileGround || (p.onMover && p.onMover.kind === 'post')), [a, b] = G.players;
    if (ok(a) && ok(b) && !st.fling && Math.abs(this.feet(a) - this.feet(b)) < 100 && Math.abs(a.x - b.x) < 250) { st.cpT += dt; if (st.cpT > 0.12) {
      // with a gap between them the bungee would pull both in as soon as they are back: then both come back where the one behind stood
      const [l, r] = a.x < b.x ? [a, b] : [b, a]; let gap = false; if (G.level.def.cord === 'bungee') for (let x = l.x + 11; x < r.x + 11; x += T / 2) { const c = Math.floor(x / T), y0 = Math.floor((Math.min(this.feet(a), this.feet(b)) - 8) / T); let ok = false; for (let y = y0; y < y0 + 5; y++) if (tile(c, y) && !'. '.includes(tile(c, y))) ok = true; if (!ok) gap = true; }
      st.cp = gap ? [a, b].map(p => ({ x: l.x - (p === l ? 0 : 12), y: l.y })) : [{ x: a.x, y: a.y }, { x: b.x, y: b.y }];
    } } else st.cpT = 0;
  },
  onKill() {
    const st = G.mst; if (st.cp) st.cp.forEach((s, i) => { G.safe[i] = Object.assign({}, s); }); st.fling = null; st.hops = [null, null]; G.held = null; G.stretch = 0;
    for (const q of st.planks) if (q.t >= 0) q.t = Math.max(q.t, 2.4);   // (the chick on your head holds on tight)
    if (st.lift.ph < 9 && st.lift.ph > 0 || st.lift.l !== null || st.lift.r !== null) { Object.assign(st.lift, { ph: 0, l: null, r: null, u: 0, a: BC.lift.ra, b: BC.lift.rb }); this.tie('rope'); }
    if (st.av.on && !st.fly) st.av.back = true;
  },
  onRespawn() { const st = G.mst; G.ropeLen = G.level.def.tether; if (st.av.back && st.cp) { st.av.x = Math.min(st.av.x, Math.min(st.cp[0].x, st.cp[1].x) - 430); st.av.back = false; } },

  // ---------- 1 the gorge
  bridgeStep(st, dt) {
    const near = G.players.some(p => p.alive && p.x < 24 * T && p.x > 15 * T); for (const q of st.planks) {
      const m = q.m, on = m.on[0] || m.on[1]; q.sag += ((on ? 1 : 0) - q.sag) * Math.min(1, dt * 12); if (!near && st.part > 0 && Math.abs(Cam.x - m.x) > 1600) continue;
      if (on && q.t < 0) { q.t = 0; Sfx.play('bcCreak'); } if (q.t >= 0) { const was = q.t; q.t += dt; if (was < 0.3 && q.t >= 0.3) { m.off = true; Sfx.play('bcClack'); FX.shards(m.x + 15, m.y + 6, 4, ['#a8703f', '#7a4c2c'], 90); q.v = 0; } if (q.t > 0.3 && q.t < 3) { q.v = (q.v || 0) + (Math.cos(q.a) * 15 - q.v * 1.6) * dt; q.a += q.v * dt; } if (q.t > 3) { q.a = Math.max(0, q.a - dt * 4); if (q.a <= 0 && !G.players.some(p => p.alive && Math.abs(this.mid(p) - m.x - 15) < 40 && Math.abs(this.feet(p) - m.y) < 30)) { q.t = -1; m.off = false; } } }
    }
  },
  goatStep(st, dt) {
    const g = st.goat; g.t += dt; g.sq = Math.max(0, g.sq - dt * 3); g.hit = g.hit.map(v => Math.max(0, v - dt)); if (g.st === 'gone') return;
    if (g.st === 'leap') { const u = Math.min(1, g.t / g.T); g.x = g.x0 + (g.x1 - g.x0) * u; g.y = g.y0 + (g.y1 - g.y0) * u - Math.sin(u * Math.PI) * g.h; if (u >= 1) { g.st = g.next || 'graze'; g.t = 0; } return; }
    if (g.lane > 1) return; const L = BC.lanes[g.lane], live = G.players.filter(p => p.alive && this.mid(p) > L.x0 - 40 && this.mid(p) < L.x1 + 30 && Math.abs(this.feet(p) - L.y) < 130), past = G.players.every(p => p.alive && this.mid(p) > L.x1 - (g.lane ? 74 : 50) && p.grounded);
    if ((past || G.players.every(p => this.mid(p) > L.x1 + 40)) && g.st !== 'charge') { g.lane++; g.runs = 0; if (g.lane === 1) this.leap(g, BC.lanes[1].x1 - 90, BC.lanes[1].y, 130, 0.9, 'graze'); else this.leap(g, 82 * T, BC.lift.top, 130, 1.1, 'watch'); Sfx.play('bcMeh'); return; }
    const near = live.length ? live.reduce((a, b) => (Math.abs(this.mid(a) - g.x) < Math.abs(this.mid(b) - g.x) ? a : b)) : null;
    if (g.st === 'graze') { if (near && g.t > (g.runs ? 0.9 : 0.1) && live.length === 2) { g.st = 'mark'; g.t = 0; g.f = this.mid(near) < g.x ? -1 : 1; Sfx.play('bcMeh'); } }
    else if (g.st === 'mark') { if (near) g.f = this.mid(near) < g.x ? -1 : 1; if (Math.random() < dt * 14) FX.dust(g.x - g.f * 12, g.y, -g.f, 2); if (g.t > 0.85) { g.st = 'charge'; g.t = 0; g.v = 120; g.runs++; } }
    else if (g.st === 'charge') { g.v = Math.min(350, g.v + 900 * dt); g.x += g.f * g.v * dt; if (Math.random() < dt * 20) FX.dust(g.x - g.f * 20, g.y, -g.f, 1); if (g.f < 0 ? g.x < L.x0 + 26 : g.x > L.x1 - 26) { g.x = clamp(g.x, L.x0 + 26, L.x1 - 26); g.st = 'skid'; g.t = 0; FX.dust(g.x + g.f * 16, g.y, g.f, 8); } }
    else if (g.st === 'skid') { if (g.t > 0.7) { g.st = 'graze'; g.t = 0; g.f = -g.f; } }
    for (const p of live) {
      const dx = this.mid(p) - g.x, f = this.feet(p); if (Math.abs(dx) > 34 || f < g.y - 52 || p.y > g.y || g.hit[p.id] > 0) continue;
      if (p.vy > 60 && f < g.y - 24) { g.hit[p.id] = 0.4; g.sq = 1; p.vy = -790; p.jumping = false; p.grounded = false; p.sx = 0.75; p.sy = 1.3; Sfx.play('boing', p.id); Sfx.play('bcMeh', 1.25); FX.word('MEH!', g.x, g.y - 60, '#fff1d6', 18); FX.dust(g.x, g.y, 0, 6); }
      else if (g.st === 'charge') { g.hit[p.id] = 1; p.vx = g.f * 340; p.vy = -330; p.grounded = false; p.offT = 0.05; p.stun = Math.max(p.stun, 0.55); p.knockT = 0.4; g.butts = (g.butts || 0) + 1; Sfx.play('bcButt'); FX.hit(this.mid(p), this.cy(p), { k: 0.8, col: '#fff1d6', dir: g.f > 0 ? -0.6 : -2.5 }); FX.word('BONK!', this.mid(p), p.y - 18, '#ffe49a', 24); }
    }
  },
  leap(g, x, y, h, T0, next) { Object.assign(g, { st: 'leap', t: 0, x0: g.x, y0: g.y, x1: x, y1: y, h, T: T0, next, f: x > g.x ? 1 : -1 }); },
  liftStep(st, dt) {
    const l = st.lift, B = BC.lift, ps = G.players; if (l.ph > 3) return; l.cd = l.cd.map(v => v - dt); const spin = (d) => { l.spin += d / 20; };
    const hang = (id, x, y, k) => { const p = ps[id], inp = p.input, w = (inp.right ? 1 : 0) - (inp.left ? 1 : 0); l.sw[k] += (w * (k ? 22 : 26) - l.sw[k]) * Math.min(1, dt * 5); p.x = Math.min(x + l.sw[k] - p.w / 2, k ? 79 * T - p.w - 1 : 1e9); p.y = y + 4; p.vx = p.vy = 0; p.grounded = false; p.coyote = 0; p.jumpBuf = 0; p.jumping = false; if (w) p.face = w; };
    if (l.ph === 0) {
      for (const p of ps) { if (!p.alive || l.cd[p.id] > 0 || l.l === p.id || l.r === p.id) continue; const x = this.mid(p);
        if (l.l === null && Math.abs(x - B.a) < 22 && Math.abs(p.y - l.a) < 34 && !p.grounded) { l.l = p.id; Sfx.play('bcClack'); FX.glint(B.a, l.a); }
        else if (l.r === null && Math.abs(x - B.b) < 13 && Math.abs(p.y - l.b) < 34) { l.r = p.id; Sfx.play('bcClack'); FX.glint(B.b, l.b); } }
      for (const k of ['l', 'r']) if (l[k] !== null && ps[l[k]].input.down) { l.cd[l[k]] = 0.6; l[k] = null; }
      if (l.l !== null) hang(l.l, B.a, l.a, 0); if (l.r !== null) hang(l.r, B.b, l.b, 1);
      // fell in while your friend holds a ring: climb out along the rope
      for (const p of ps) { const o = other(p); p.dangT = p.alive && !p.grounded && !st.hops[p.id] && l.l !== p.id && l.r !== p.id && (l.l === o.id || l.r === o.id) && this.feet(p) > 48 * T + 18 ? (p.dangT || 0) + dt : 0; if (p.dangT > 0.35 && (p.input.jump || p.input.up)) { p.dangT = 0; this.hop(p.id, 77 * T, 48 * T, 26, 0.55); } }
      if (l.l !== null && l.r !== null) { l.ph = 1; l.u = 0; this.loose(); Sfx.play('bcGear'); HUD.chapter('Going down, going up'); }
      return;
    }
    if (l.ph === 1) { const v = dt / 2.5 * (0.35 + 0.9 * Math.sin(Math.min(1, l.u + 0.12) * Math.PI)); l.u = Math.min(1, l.u + v); spin(v * B.rise); l.a = B.ra + l.u * B.rise; l.b = B.rb - l.u * B.rise; hang(l.l, B.a, l.a, 0); if (l.r !== null) hang(l.r, B.b, l.b, 1); st.crk = (st.crk || 0) - dt; if (st.crk < 0) { st.crk = 0.3; Sfx.play('bcCreak'); } if (l.u >= 1) { l.ph = 2; this.hop(l.r, 81 * T, B.top, 40, 0.42); FX.word('Up!', B.b, B.top - 60, '#ffe49a', 20); } return; }
    if (l.ph === 2) {
      const r = ps[l.r], q = ps[l.l]; if (!st.hops[l.r]) { if (r.x < 79 * T + 2) { r.x = 79 * T + 2; r.vx = Math.max(0, r.vx); } } const pull = !st.hops[l.r] && r.input.right && !r.input.left ? 1 : 0, climb = q.input.jump || q.input.up ? 1 : 0; if (pull && this.mid(r) > 82.4 * T) { r.x = 82.4 * T - r.w / 2; r.vx = 0; }
      l.pull = pull; const v = (pull * 150 + climb * 150) * dt; l.a -= v; spin(-v); if (v) { st.crk = (st.crk || 0) - dt; if (st.crk < 0) { st.crk = 0.16; Sfx.play('bcLink'); } } hang(l.l, B.a, l.a, 0); if (l.a <= B.top - 74) { l.ph = 3; this.hop(l.l, 80.4 * T, B.top, 46, 0.5, () => { l.ph = 9; l.l = l.r = null; this.tie('rope'); Sfx.play('ding'); FX.word('Together!', 81 * T, B.top - 70, '#ffe49a', 20); }); }
    }
  },

  // ---------- 2 the mill
  millStep(st, dt) {
    const M0 = BC.mill, k = st.crank, H0 = G.held; if (G.players.every(p => this.mid(p) < 78 * T || this.mid(p) > 160 * T)) { if (st.part !== 2) return; }
    if (k.st === 'hook') { const p = G.players.find(p => p.alive && Math.hypot(this.mid(p) - k.x, this.cy(p) - k.y) < 26); if (p) { k.st = 'fly'; k.t = 0; Sfx.play('key'); FX.glint(k.x, k.y); FX.sparks(k.x, k.y, 14, '#ffd76a'); FX.word('Got it!', k.x, k.y - 26, '#ffe49a', 20); } }
    else if (k.st === 'fly') { k.t += dt; const u = Math.min(1, k.t / 0.7); k.x = M0.crank.x + (M0.box.x - M0.crank.x) * u; k.y = M0.crank.y + (M0.box.y - 34 - M0.crank.y) * u - Math.sin(u * Math.PI) * 60; if (u >= 1) { k.st = 'in'; k.t = 0; Sfx.play('bcClack'); Sfx.play('bcGear'); HUD.chapter('The mill wakes up', 'Swing round each other, post to post'); Cam.show(88 * T, 24 * T, 40 * T, 22.5 * T, 2.2); } }
    else k.t += dt;
    st.mill = approach(st.mill, k.st === 'in' ? 1 : 0, dt * 0.6); st.cogA += dt * 1.1 * st.mill;
    for (const q of st.posts) { const was = q.up; q.up = approach(q.up, k.st === 'in' && k.t > 0.35 + q.i * 0.24 ? 1 : 0, dt * 2.2); if (was < 1 && q.up >= 1) { Sfx.play('bcClack'); } if (was === 0 && q.up > 0) Pools.splash(q.m.x + 30, Pools.list[0], 1.2); const e = 1 - Math.pow(1 - q.up, 3), back = q.up > 0 && q.up < 1 ? Math.sin(q.up * Math.PI) * -8 : 0; q.m.off = q.up < 0.98; Movers.to(q.m, q.m.x, M0.water + 20 + (M0.y - M0.water - 20) * e + back); }
    // climbed all the way up under your friend's feet: they pull you up beside them (a post and a paddle have no wall to climb)
    { const o = H0 && G.players[1 - H0.hanger], m = o && o.onMover, p = H0 && G.players[H0.hanger], ok = m && (m.kind === 'post' || m.kind === 'pad') && !st.hops[p.id] && H0.len < CHAIN.minLen + 4 && this.feet(p) > this.feet(o) + 6 && (p.input.jump || p.input.up); st.pullT = ok ? (st.pullT || 0) + dt : 0;
      if (st.pullT > 0.12) { st.pullT = 0; const c = m.x + m.w / 2, X = this.mid(o), R0 = m.w / 2 + 8, s = this.mid(p) >= X ? 1 : -1, d = Math.abs(X + s * 24 - c) <= R0 ? s : -s; this.hop(p.id, clamp(X + d * 24, c - R0, c + R0), m.y, 10, 0.24); }
      // against the cliff they left from the chain is too long to swing up: hold up and you climb the rock, back onto the ledge
      if (p && m && m.kind === 'post' && !st.hops[p.id] && this.mid(p) < 93 * T + 15 && this.feet(p) > M0.y + 4 && (p.input.jump || p.input.up) && !p.input.right) { p.y -= 130 * dt; const dx = this.mid(p) - this.mid(o), dy = this.cy(p) - this.cy(o); H0.len = Math.min(BC.len.chain, Math.hypot(dx, dy)); H0.th = Math.atan2(dy, dx); H0.w = 0; if (this.feet(p) < M0.y + 34) this.hop(p.id, 93 * T - 18, M0.y, 14, 0.3); }
      // the same at the far side, below the great wheel's ledge: pressed against its rock with right and up held, you climb it
      if (p && m && m.kind === 'post' && !st.hops[p.id] && this.mid(p) > 123 * T + 10 && this.mid(p) < 124 * T && this.feet(p) > M0.y + 4 && p.input.right && (p.input.jump || p.input.up)) { p.y -= 130 * dt; const dx = this.mid(p) - this.mid(o), dy = this.cy(p) - this.cy(o); H0.len = Math.min(BC.len.chain, Math.hypot(dx, dy)); H0.th = Math.atan2(dy, dx); H0.w = 0; if (this.feet(p) < M0.y + 34) this.hop(p.id, 124 * T + 18, M0.y, 14, 0.3); } }
    // just over a post and no longer going up: you sink onto it, also with a sideways key still held (it would keep you floating there)
    if (H0) { const p = G.players[H0.hanger], q = st.posts.find(q => !q.m.off && Math.abs(this.mid(p) - q.m.x - 30) < 34), up = p.input.jump || p.input.up; st.sinkT = q && !up && this.feet(p) < q.m.y + 2 && this.feet(p) > q.m.y - 64 ? (st.sinkT || 0) + dt : 0; 
      // (over your friend's own post the key says which way. Else holding right on a short chain kept you floating to the left of them)
      const own = q && G.players[1 - H0.hanger].onMover === q.m, kx = (p.input.right ? 1 : 0) - (p.input.left ? 1 : 0); if (st.sinkT > 0.12) H0.w += (own && kx || Math.sign(Math.cos(H0.th) || 1)) * 22 * dt; }
    // a cog in the way
    st.cogHit -= dt; if (H0 && st.mill > 0.2) { const p = G.players[H0.hanger]; for (const c of M0.cogs) if (Math.hypot(this.mid(p) - c.x, this.cy(p) - c.y) < c.r + 15 && st.cogHit <= 0) { st.cogHit = 0.5; H0.w = -H0.w * 0.9 || -1; p.stun = Math.max(p.stun, 0.3); Sfx.play('clank'); FX.hit(this.mid(p), this.cy(p), { k: 0.7, col: '#ffd98a' }); FX.word('CLONK!', this.mid(p), p.y - 14, '#ffd98a', 20); } }
  },
  wheelStep(st, dt) { const w = BC.wheel; st.wheelV = approach(st.wheelV, 0.56 * st.mill, dt * 0.4); st.wheelA += st.wheelV * dt; for (const q of st.pads) { const a = st.wheelA + q.i * 6.28319 / w.n; Movers.to(q.m, w.x + Math.cos(a) * w.r - w.pw / 2, w.y + Math.sin(a) * w.r); } },

  // ---------- 3 the cliffs
  chickStep(st, dt) {
    const c = st.chick, e = st.eagle, N0 = BC.drop.nest; c.t += dt; e.t += dt; e.gust = Math.max(0, e.gust - dt);
    if (c.st === 'lost') { const p = G.players.find(p => p.alive && Math.abs(this.mid(p) - c.x) < 25 && Math.abs(this.cy(p) - c.y) < (c.eager > 3 ? 92 : 34)); /* (somebody swings by for the fourth time and can't reach it, held from the far side: it jumps) */ const by = G.players.some(p => p.alive && !p.grounded && Math.abs(this.mid(p) - c.x) < 60 && Math.abs(this.cy(p) - c.y) < 105); if (c.by1 && !by) c.eager = (c.eager || 0) + 1; c.by1 = by; if (p) { c.jx = c.x - this.mid(p); c.jy = c.y - p.y + 12; c.st = 'ride'; c.by = p.id; c.t = 0; Sfx.play('bcPeep'); FX.word('Peep!', c.x, c.y - 24, '#fff3a8', 20); FX.sparks(c.x, c.y, 10, '#fff3a8'); FX.leaves(c.x, c.y, 6, ['#ffffff', '#e8dcc0']); } else if (Math.random() < dt * 0.5 && G.players.some(p => Math.abs(this.mid(p) - c.x) < 420)) Sfx.play('bcPeep'); }
    else if (c.st === 'ride') { const p = G.players[c.by]; c.x = this.mid(p); c.y = p.y - 12; if (p.grounded && Math.abs(c.x - N0.x) < 70) { c.st = 'hop'; c.t = 0; c.x0 = c.x; c.y0 = c.y; Sfx.play('bcPeep'); } }
    else if (c.st === 'hop') { const u = Math.min(1, c.t / 0.6); c.x = c.x0 + (N0.x - c.x0) * u; c.y = c.y0 + (N0.y - 74 - c.y0) * u - Math.sin(u * Math.PI) * 40; if (u >= 1) { c.st = 'home'; c.t = 0; e.st = 'glad'; e.t = 0; Sfx.play('bcScree'); Sfx.play('ding'); FX.word('Home!', N0.x, N0.y - 130, '#ffe49a', 26); for (const d of [-20, 0, 20]) FX.glint(N0.x + d, N0.y - 90); } }
    // she sits on her cliff and lets nobody past until her chick is back
    if (e.st === 'nest') { for (const p of G.players) if (p.alive && this.mid(p) > e.x - 74 && this.mid(p) < 184 * T) { p.vx = Math.max(-330, Math.min(p.vx, 0) - 2600 * dt); if (e.gust <= 0) { e.gust = 0.7; Sfx.play('bcFlap'); Sfx.play('bcScree'); } } if (e.gust > 0 && Math.random() < dt * 40) FX.smoke(e.x - 40, e.y - 20 - Math.random() * 60, 1, 'rgba(255,255,255,0.5)', 6); }
    else if (e.st === 'glad' && e.t > 1.5) { e.st = 'off'; e.t = 0; e.x0 = e.x; e.y0 = e.y - 60; Sfx.play('bcFlap'); }
    else if (e.st === 'off') { e.x = e.x0 + e.t * 260; e.y = e.y0 - e.t * 190; if (e.t > 4) e.st = 'gone'; }
  },
  // stretch the bungee, both on the ground, and jump: you fly to your friend and as far again past them
  flingStep(st, dt) {
    const ps = G.players, f = st.fling, d = G.level.def; if (d.cord !== 'bungee' || st.fly) return;
    // the kick comes back while you hang. Pressed against a wall you neither land nor get the cord slack, and dangled there for good
    for (const p of ps) { p.hangT = p.alive && !p.grounded && !p.kickReady ? (p.hangT || 0) + dt : 0; if (p.hangT > 1.4) { p.kickReady = true; p.hangT = 0; } }
    if (!f) for (const p of ps) { const o = other(p), dx = this.mid(o) - this.mid(p), want = p.pendingJump || p.jumpBuf > 0; if (!p.alive || !o.alive || !p.grounded || !o.grounded || p.stun > 0 || !want || Math.abs(dx) < 196 || Math.abs(o.y - p.y) > 80) continue;
      const s = Math.sign(dx), v = clamp((Math.abs(dx) + 250) / 0.72, 560, 740); st.fling = { id: p.id, d: s, v, t: 0 }; st.flung++; p.pendingJump = false; p.jumpBuf = 0; p.coyote = 0; p.grounded = false; p.offT = 0.06; p.vx = s * v; p.vy = -770; p.jumping = false; p.face = s; p.sx = 1.4; p.sy = 0.7; d.tether = 262; Sfx.play('bcTwang', p.id ? 1.12 : 1); rumble(p.id, 0.6, 0.5, 140); FX.dust(this.mid(p), this.feet(p), -s, 10); FX.ring(this.mid(p), this.cy(p), 70, '#ff8cc0', 6, 0.35); FX.word('TWANG!', (this.mid(p) + this.mid(o)) / 2, p.y - 46, '#ffb0d4', 26); Cam.punch(0.05); return; }
    if (!f) return; f.t += dt; const p = ps[f.id], brake = f.d > 0 ? p.input.left && !p.input.right : p.input.right && !p.input.left; if (!p.alive || (p.grounded && f.t > 0.08) || f.t > 1.15 || (f.t > 0.2 && Math.abs(p.vx) < 60)) { st.fling = null; d.tether = BC.len.bungee; if (p.alive && p.grounded) { p.vx *= 0.35; FX.dust(this.mid(p), this.feet(p), f.d, 8); } return; }
    f.v = brake ? Math.max(260, f.v - 1500 * dt) : f.v; p.vx = f.d * f.v; if (Math.random() < dt * 50) FX.trail(p);
  },

  // ---------- 4 the summit
  ballStep(st, dt) {
    const g = st.goat, S = BC.steps, lo = G.players.filter(p => p.alive && this.mid(p) > S.x0 - 30 && this.mid(p) < S.x1 - 10), on = lo.length && !st.av.on;
    if (g.st === 'top') { g.f = -1; if (on) { st.ballT -= dt; if (st.ballT <= 0) { st.ballT = 2.3; g.t = 0; st.balls.push({ x: g.x - 30, y: g.y - 16, vx: -150, vy: -60, r: 15, a: 0, hit: [false, false] }); Sfx.play('bcMeh'); Sfx.play('bcPoof'); FX.smoke(g.x - 26, g.y - 10, 5, 'rgba(255,255,255,0.9)', 6); } } if (lo.some(p => this.mid(p) > S.x1 - 100 && this.feet(p) < 20 * T) || G.players.some(p => p.alive && this.mid(p) > S.x1)) { this.leap(g, BC.bell.x + 8, BC.bell.y - 176, 60, 0.9, 'bell'); Sfx.play('bcMeh', 1.1); } }
    st.balls = st.balls.filter(b => { b.vy += 1500 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt / b.r; b.r = Math.min(24, b.r + dt * 3.4); const y = this.land(b.x) - b.r; if (b.y > y && b.y < y + 60) { if (b.vy > 160) FX.smoke(b.x, y + b.r, 3, 'rgba(255,255,255,0.8)', 5); b.y = y; b.vy = -b.vy * 0.34; if (Math.abs(b.vy) < 40) b.vy = 0; }
      for (const p of G.players) if (p.alive && !b.hit[p.id] && Math.hypot(this.mid(p) - b.x, this.cy(p) - b.y) < b.r + 11) { b.hit[p.id] = true; p.vx = -260; p.vy = -230; p.stun = Math.max(p.stun, 0.45); p.knockT = 0.3; p.snow = 2; b.dead = true; Sfx.play('bonk'); FX.word('Splat!', b.x, b.y - 30, '#e6f3ff', 20); } if (b.dead || b.x < 219 * T) { FX.shards(b.x, b.y, 10, ['#ffffff', '#d6e8fa'], 180); FX.smoke(b.x, b.y, 7, 'rgba(255,255,255,0.9)', 8); Sfx.play('bcPoof'); return false; } return true; });
  },
  bellStep(st, dt) {
    const b = st.bell, B = BC.bell; b.v += (-b.a * 15 - b.v * (b.done ? 0.7 : 0.9)) * dt; b.a += b.v * dt; if (b.done) return;
    for (const p of G.players) { const at = p.alive && Math.abs(Math.abs(this.mid(p) - B.x) - B.pull) < 40 && this.feet(p) > B.y - 130; p.atBell = at; if (at && !p.grounded && p.vy < -300 && p.wasG) { b.last[p.id] = st.t; if (st.t - b.last[1 - p.id] < 0.3) { b.last = [-9, -9]; b.n++; const s = b.v >= 0 ? 1 : -1; b.v = s * (2.2 + b.n * 1.5); Sfx.play('bcDong', 1.5 - b.n * 0.17); FX.ring(B.x, B.y - 120, 90 + b.n * 50, '#ffe49a', 6, 0.5); FX.word(['Ding!', 'Dong!', 'BONG!'][b.n - 1], B.x, B.y - 190, '#ffe49a', 22 + b.n * 7); fxShake(0.05 * b.n); if (b.n >= 3) { b.done = true; st.av.arm = 0.001; Sfx.play('bcDong', 0.8); for (const q of [1, 2, 3]) FX.ring(B.x, B.y - 120, 160 * q, '#ffffff', 5, 0.5 + q * 0.2); Cam.show(236 * T, 1 * T, 32 * T, 18 * T, 2.6); } } } p.wasG = p.grounded; }
  },
  avStep(st, dt) {
    const a = st.av, ps = G.players, g = st.goat; if (a.arm) { const was = a.arm; a.arm += dt; const hit = s => was < s && a.arm >= s; if (hit(0.75)) { FX.word('...', BC.bell.x, BC.bell.y - 200, '#ffffff', 30); } if (hit(1.15)) { Sfx.play('bcCrack'); fxShake(0.5); for (const p of ps) p.mood = 'scared'; } if (hit(1.9)) { a.on = true; a.arm = 0; a.x = 236 * T; a.v = 120; HUD.chapter('AVALANCHE!', 'Run for it. Together!'); Sfx.play('bcRumble'); this.leap(g, a.x + 260, BC.bell.y - 40, 50, 0.8, 'surf'); } }
    if (!a.on || st.fly) { if (st.fly && a.on) { a.x += a.v * dt; a.v = Math.min(420, a.v + 200 * dt); if (a.x > BC.cliff + 60) a.fall = (a.fall || 0) + dt; a.x = Math.min(a.x, BC.cliff + 40); } return; }
    a.t += dt; const lv = ps.filter(p => p.alive); if (!lv.length) return; const back = Math.min(...lv.map(p => this.mid(p))), gap = back - a.x; a.v += (clamp(70 + (gap - 150) * 0.95, 95, 330) - a.v) * Math.min(1, dt * 3); a.x += a.v * dt; a.snd = (a.snd || 0) - dt; if (a.snd <= 0) { a.snd = 0.34; Sfx.play('bcRumble'); } if (Math.random() < dt * 30) fxShake(0.03);
    if (g.st === 'surf') { g.x += (a.x + 66 - g.x) * Math.min(1, dt * 4); g.y += (this.avY(a.x + 40) - 34 - g.y) * Math.min(1, dt * 7); g.f = 1; }
    for (const p of lv) if (this.mid(p) < a.x + 14) { FX.smoke(this.mid(p), this.cy(p), 16, 'rgba(255,255,255,0.95)', 14); FX.word('FLUMP!', this.mid(p), p.y - 30, '#ffffff', 28); Sfx.play('bcPoof'); p.snow = 3; other(p).snow = 3; kill(p); break; }
    for (const p of lv) { if (Math.random() < dt * 16 && p.grounded) FX.smoke(this.mid(p), this.feet(p) - 2, 1, 'rgba(255,255,255,0.8)', 5); }
    if (ps.some(p => p.alive && this.mid(p) > BC.cliff + 4) && G.mode === 'play') this.catchThem(st);
  },
  // the height of the snow's crest: it follows the land under it
  avY(x) { const st = G.mst, y0 = this.land(x), y = Math.min(y0, 80 * T) > 60 * T ? this.land(x - 120) : y0; st.avYs = st.avYs === undefined ? y : st.avYs + (y - st.avYs) * 0.06; return st.avYs - 74; },

  // ---------- 5 home by air
  catchThem(st) {
    this.loose(); const [a, b] = G.players; st.fling = null; const x = Math.max(this.mid(a), this.mid(b)); st.fly = { st: 'swoop', t: 0, x, y: BC.cliffY - 40, off: 0, ov: 0, from: [{ x: a.x, y: a.y }, { x: b.x, y: b.y }], th: [0.3, -0.3], om: [0, 0], ex: x - 420, ey: BC.cliffY - 420 }; st.eagle.st = 'carry'; st.eagle.t = 0; st.goldOn = true; Sfx.play('bcScree'); for (const p of G.players) { p.alive = true; p.stun = 0; } Cam.show(BC.cliff - 200, BC.cliffY - 330, 34 * T, 19 * T, 1.3); FX.word('AAAAH!', x, BC.cliffY - 90, '#ffffff', 28);
    Lumen.look({ day: 1, dayCol: '#fff0d6', sunCol: '#ffe09a', rays: 0.4, mist: 0.06 });
  },
  flyStep(st, dt) {
    const f = st.fly, ps = G.players, e = st.eagle; if (!f) return; f.t += dt; st.goat.st === 'surf' && this.leap(st.goat, BC.cliff - 60, BC.cliffY, 60, 1, 'edge');
    if (f.st === 'swoop') { const u = Math.min(1, f.t / 0.85), s = u * u * (3 - 2 * u), dip = Math.sin(u * Math.PI); e.x = f.x - 460 + 520 * u; e.y = BC.cliffY - 420 + 500 * s + dip * 60; e.f = 1; ps.forEach((p, i) => { const a = f.from[i]; p.x = a.x + (f.x + (i ? 34 : -34) - 11 - a.x) * s + 60 * s; if (p.x < BC.cliff + 1) { a.u = u; a.y = p.y = Math.min(BC.cliffY - p.h, a.y + 900 * dt * f.t); } const w = clamp((u - (a.u || 0)) / (1 - (a.u || 0) || 1), 0, 1); p.y = a.y + (BC.cliffY + 180 - a.y) * w * w; p.vx = p.vy = 0; p.grounded = false; }); if (u >= 1) { f.st = 'fly'; f.t = 0; f.x = e.x; f.y = e.y; f.vx = 250; Sfx.play('bcFlap'); Sfx.play('bcScree'); FX.word('Gotcha!', e.x, e.y - 60, '#ffe49a', 28); hitStop(0.08); HUD.chapter('She remembers you', 'Up and down: jump and drop'); FX.leaves(e.x, e.y, 10, ['#ffffff', '#d8c8a8', '#8a5a3a']); } return; }
    if (f.st === 'fly') {
      f.vx = approach(f.vx, 345, dt * 120); f.x += f.vx * dt; let up = 0; for (const p of ps) { up += (p.input.down ? 1 : 0) - (p.input.jump || p.input.up ? 1 : 0); } f.ov += (up * 95 - f.ov) * Math.min(1, dt * 4); f.off = clamp(f.off + f.ov * dt, -110, 110); const near = clamp((BC.home - f.x) / 300, 0, 1), base = this.flyY(f.x); f.y += (base + f.off * near - f.y) * Math.min(1, dt * 5); e.x = f.x; e.y = f.y; e.flap = (e.flap || 0) + dt * (up < 0 ? 9 : up > 0 ? 3 : 6); st.fl = (st.fl || 0) - dt; if (st.fl <= 0) { st.fl = up > 0 ? 1.1 : 0.62; Sfx.play('bcFlap'); }
      this.dangle(st, f, dt); if (f.x > BC.hay.x - 150) { f.st = 'drop'; f.t = 0; f.from = ps.map(p => ({ x: p.x, y: p.y })); Sfx.play('bcScree'); }
      return;
    }
    if (f.st === 'drop') { const u = Math.min(1, f.t / 0.62); ps.forEach((p, i) => { p.x = f.from[i].x + (BC.hay.x + (i ? 26 : -26) - 11 - f.from[i].x) * u; p.y = f.from[i].y + (BC.hay.y - 62 - f.from[i].y) * u - Math.sin(u * Math.PI) * 30; p.vx = p.vy = 0; p.grounded = false; }); e.x += 300 * dt; e.y -= 150 * dt * f.t; e.flap += dt * 8; if (u >= 1) { f.st = 'hay'; f.t = 0; Sfx.play('bcPoof'); Sfx.play('roundWin'); fxShake(0.25); FX.leaves(BC.hay.x, BC.hay.y - 60, 46, ['#ffd86a', '#e8b23e', '#fff0a8', '#c98a2c']); FX.smoke(BC.hay.x, BC.hay.y - 50, 14, 'rgba(255,226,140,0.8)', 14); FX.word('FOOMP!', BC.hay.x, BC.hay.y - 150, '#ffe49a', 32); } return; }
    if (f.st === 'hay') { const g = st.goat; e.x += 320 * dt; e.y -= 130 * dt; e.flap += dt * 7; ps.forEach((p, i) => { const pop = clamp((f.t - 0.8 - i * 0.25) / 0.25, 0, 1); p.x = BC.hay.x + (i ? 30 : -30) - 11; p.y = BC.hay.y - 78 - pop * 26 + Math.sin(f.t * 9 + i) * (pop > 0.9 ? 1.5 : 0); p.vx = p.vy = 0; p.grounded = true; p.mood = 'happy'; if (pop > 0 && !f['p' + i]) { f['p' + i] = true; Sfx.play('pop', i); FX.leaves(this.mid(p), p.y, 12, ['#ffd86a', '#e8b23e']); if (i) for (const q of ps) confetti(this.mid(q), q.y - 40); } }); if (f.t > 1.3 && !f.goat) { f.goat = true; g.x = BC.hay.x + 330; g.y = BC.hay.y; this.leap(g, BC.hay.x + 128, BC.hay.y, 70, 0.8, 'eat'); g.f = -1; Sfx.play('bcMeh'); } if (f.t > 3.1) levelClear(); }
  },
  dangle(st, f, dt) { G.players.forEach((p, i) => { const inp = p.input, push = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), rest = (i ? -1 : 1) * -0.24; f.om[i] += (-(f.th[i] - rest) * 11 - f.om[i] * 1.5 + push * 6 + (st.t * 0 + Math.sin(st.t * 2.1 + i * 2) * 0.7)) * dt; f.th[i] = clamp(f.th[i] + f.om[i] * dt, -1.1, 1.1); const L0 = 74; p.x = f.x + (i ? 12 : -12) + Math.sin(f.th[i]) * L0 - p.w / 2; p.y = f.y + 26 + Math.cos(f.th[i]) * L0; p.vx = 0; p.vy = 0; p.grounded = false; p.face = push || 1; }); },

  // ---------- each step
  pre(dt) {
    const st = G.mst; this.bridgeStep(st, dt); this.millStep(st, dt); this.wheelStep(st, dt); this.flingStep(st, dt);
    for (const p of G.players) if (st.fly || st.hops[p.id] || (st.lift.ph < 9 && (st.lift.l === p.id || (st.lift.r === p.id && st.lift.ph < 2)))) { p.vx = p.vy = 0; p.pendingJump = false; p.jumpBuf = 0; }
  },
  step(dt) {
    const st = G.mst, ps = G.players, d = G.level.def; st.t += dt; if (ps.some(p => p.alive && !p.grounded)) st.air += dt;
    this.liftStep(st, dt); this.hopStep(st, dt); this.flyStep(st, dt); if (G.mode !== 'play') return;
    Pickups.step(); Pools.step(); if (G.mode !== 'play') return; this.goatStep(st, dt); this.chickStep(st, dt); this.ballStep(st, dt); this.bellStep(st, dt); this.avStep(st, dt); this.mark(st, dt);
    for (const p of ps) { p.snow = Math.max(0, (p.snow || 0) - dt); if (p.alive && !st.fly && p.x > 146 * T && this.feet(p) > (p.x > 263 * T ? 52 : 49) * T) kill(p); }
    st.gold = approach(st.gold, st.goldOn ? 1 : 0, dt * 0.3); st.swap = Math.max(0, st.swap - dt);
    // a kick at the bottom of a bounce sends you where you push, and high enough for the far ledge
    if (d.cord === 'bungee') for (const p of ps) { if (p.kickReady === false && p.wasReady && p.vy < -600) { const w = (p.input.right ? 1 : 0) - (p.input.left ? 1 : 0); p.vy = -940; p.vx = w * 170; FX.ring(this.mid(p), this.feet(p), 40, '#ff8cc0', 4, 0.3); } p.wasReady = p.kickReady; }
    // the cord changes at the two huts
    const all = ps.every(p => p.alive), x0 = Math.min(...ps.map(p => this.mid(p))), x1 = Math.max(...ps.map(p => this.mid(p)));
    if (st.part === 0 && st.t > 0.4) { st.part = 1; HUD.chapter('Goat Gorge', 'A rope: one holds, one climbs'); }
    if (all && st.part === 1 && x0 > BC.post[0] && ps.every(p => p.grounded)) { st.part = 2; this.change(st, 'chain', 'The Old Mill', 'A chain is stiff: swing round your friend'); }
    if (all && st.part === 2 && x0 > BC.post[1] && ps.every(p => p.grounded)) { st.part = 3; this.change(st, 'bungee', 'Eagle Cliffs', 'A bungee: bounce, stretch and fly'); st.goat.st = 'top'; st.goat.x = BC.steps.x1 + 34; st.goat.y = BC.steps.top; st.goat.f = -1; }
    if (all && st.part === 3 && x0 > BC.post[2] && ps.every(p => p.grounded)) { st.part = 4; this.change(st, 'rope', 'The Summit', 'A long rope for the way down', BC.len.run); }
    if (st.part === 2 && st.goat.st === 'watch' && st.mill > 0.6) st.goat.st = 'wheel'; if (st.goat.st === 'wheel') { const m = st.pads[4].m; st.goat.x = m.x + m.w / 2; st.goat.y = m.y; st.goat.f = -1; }
    Cam.lead = st.av.on && !st.fly ? { x: st.av.x + 30, y: x1 > 0 ? Math.min(...ps.map(p => p.y)) - 40 : 0 } : null;
    ps.forEach(p => { p.mood = !p.alive ? null : st.fly ? (st.fly.st === 'fly' || st.fly.st === 'hay' ? 'happy' : 'wow') : st.av.on || st.av.arm > 1.1 ? 'scared' : st.fling && st.fling.id === p.id ? 'wow' : !p.grounded && p.vy > 420 ? 'scared' : null; if (st.fling && st.fling.id === p.id || (st.fly && st.fly.st === 'fly')) heroPose(p.id, 'cheer'); });
  },
  change(st, type, title, sub, len) { this.tie(type, len); st.fling = null; /* (someone thrown by the bungee may still be in the air) */ st.swap = 1; Sfx.play('bcSwap'); if (type === 'chain') Sfx.play('bcLink'); const [a, b] = G.players, x = (this.mid(a) + this.mid(b)) / 2, y = (this.cy(a) + this.cy(b)) / 2; FX.ring(x, y, 110, '#ffe49a', 6, 0.5); for (const p of G.players) FX.sparks(this.mid(p), this.cy(p), 10, type === 'chain' ? '#e4e6f2' : '#ff8cc0'); HUD.chapter(title, sub); },

  // ---------- drawing (the pictures are in rope-chain-bungee-art.js)
  back() { BCart.back(G.mst); }, cord() { BCart.cord(G.mst); }, draw() { BCart.draw(G.mst); }, drawTop() { BCart.top(G.mst); }, hud() { BCart.hud(G.mst); },
};
