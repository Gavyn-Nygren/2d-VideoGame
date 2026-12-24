/* Pip & Bo - Level 7-3 Laser Vault (team): a night heist, to win the Moonstone back.

   Pip has the lamp: only its light shows the hidden lasers. Bo has the mirror: it throws light and lasers on. Hold the
   button to raise yours, up and down to aim it. One long way through the vault: down a shaft on two ropes, the hall of the
   lion gate, two rooms of light locks, the night watch, the great round door, the treasure, and the alarm: a ride on the
   rolling Moonstone, out through the window and into the moat.
   The light itself is js/levels/world7/vault-light.js (BEAMS); painting: vault-places.js, vault-art.js, vault-cast.js. */
'use strict';

const VLT = {
  fl: 32 * T, rope: { xs: [315, 465], y0: 100, v: 100, fast: 1.8, swing: 74, end: 32 * T - PH },
  lamp: { max: 390, far: 700, half: 0.3, n: 27, lo: -40, hi: 82 }, mirror: { half: 23, off: 17, lo: -40, hi: 86 }, keep: 5,   // s the tool keeps its angle after it is let go
  duckH: 14, slow: 92, stun: 0.62, safe: 1.35,
  guard: { v: 54, reach: 222, half: 0.27, see: 0.55, shine: 0.4, blind: 3.5, proud: 2.8 }, mouse: { x0: 185.4 * T, x1: 203.6 * T, v: 168 },
  gem: { x: 232.5 * T, r: 62 }, ride: { x0: 7420, v: 345, out: 14900 }, cps: [124.4, 143.6, 163.4, 180.6],
  // the big vases: whoever ducks in one can't be seen (Pip's and Bo's of each pair)
  vases: [[127, 129.1], [145.95, 148.05], [163, 165.1], [179, 181.1]].map((v, i) => v.map(x => ({ x: x * T, y: (i === 1 ? 30 : 32) * T }))),
};
// the way the Moonstone rolls: pieces of floor [x0, y0, x1, y1]; it flies where one ends above the next
const VLT_ROAD = [[6900, 960, 7620, 960], [7620, 960, 8080, 1050], [8080, 1050, 8420, 1050], [8420, 1050, 8640, 1010], [8640, 1090, 9400, 1170], [9400, 1170, 9720, 1126], [9720, 1216, 10700, 1290], [10700, 1290, 10960, 1250], [10960, 1330, 12300, 1420], [12300, 1420, 14300, 1470], [14300, 1470, 14600, 1456], [14600, 1456, 14900, 1380]];
const vltSS = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, vltMix = (a, b, u) => a + (b - a) * u, vltCx = p => p.x + p.w / 2, vltFt = p => p.y + p.h;
const vltRoad = x => { for (const [x0, y0, x1, y1] of VLT_ROAD) if (x < x1) return x < x0 ? y0 : vltMix(y0, y1, vltSS((x - x0) / (x1 - x0))); return 1760; };
// what waits along the ride: [kind, x]. lo: jump, hi: duck, pins: guards in a row, gate: an iron gate
const VLT_RIDE = [['lo', 7800], ['hi', 8180], ['pins', 8880, 3], ['lo', 9180], ['hi', 9480], ['gate', 9640], ['lo', 10080, 1], ['hi', 10360, 1], ['lo', 10620, 1], ['pins', 11300, 4], ['gate', 11620], ['pins', 12420, 3], ['lo', 12980, 1], ['hi', 13280, 1], ['gate', 13480], ['lo', 13760], ['hi', 14060], ['pins', 14380, 6]];

const VLT_LAND = Land.make(560, 60, m => {
  // the roof and the shaft
  m.fill(0, 8, 8, 14); m.fill(18, 8, 44, 14); m.fill(0, 22, 2, 38); m.put(9, 5, '1'); m.put(15, 5, '2');
  // the hall of the lion gate
  m.ground(0, 183, 32); m.fill(60, 22, 2, 6); m.fill(60, 28, 2, 4, '%');
  // the tall room of the owl, the room of the red light
  m.fill(62, 8, 21, 6); m.fill(83, 8, 2, 20); m.fill(83, 28, 2, 4, '%'); m.fill(85, 8, 22, 10); m.fill(107, 8, 2, 20); m.fill(107, 28, 2, 4, '%');
  // plinths
  m.fill(109, 8, 13, 12); m.fill(111, 30, 2, 2); m.fill(115, 29, 3, 3); m.fill(120, 30, 2, 2);
  // the night watch
  m.fill(122, 8, 60, 11); m.fill(145, 30, 4, 2, '%'); m.fill(149, 27, 13, 1, '='); m.fill(182, 8, 2, 19);
  // the great round door
  m.ground(184, 246, 32); m.fill(184, 8, 21, 7); m.fill(205, 8, 6, 12); m.fill(205, 20, 6, 12, '%');
  // the treasure
  m.fill(211, 8, 34, 5); m.fill(216, 31, 6, 1); m.fill(227, 31, 12, 1); m.fill(229, 30, 8, 1); m.fill(244, 13, 3, 13); m.fill(244, 26, 3, 6, '%'); m.fill(247, 8, 1, 10); m.ground(247, 253, 32);
});

{
  const LV = LEVELS.find(l => l.name === 'Laser Vault'); for (const k of ['rooms', 'jobs', 'jobOf', 'jobSwap', 'ownStep', 'ownHUD', 'map']) delete LV[k];
  Object.assign(LV, VLT_LAND, {
    mode: 'moonvault', big: true, respawn: 'safe', recordName: 'Laser Vault 2', switches: {}, signs: [], noFalls: true, passPartners: true, stomp: false, outfit: 'burglars',
    cam: { zoom: 1.4, min: 0.74, look: 90, pad: [170, 110], y: 0.76 }, act: { label: 'raise' }, scenes: ['vltroof', 'vltmoat'], loadScene: 'vltroof',
    theme: { scene: 'vltroof', motes: '', life: '', stoneLook: '', terrain: { base: 'castle', body: 'blocks', col: '#535f60', col2: '#424c4e', deep: '#191b20', stone: '#75827f', top: 'slab', grass: '#b8974f', grass2: '#7d6434', under: '' }, look: { rays: 0.05 } },
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>S</kbd> duck', bo: '<kbd>←</kbd><kbd>→</kbd> run <kbd>↑</kbd> jump <kbd>↓</kbd> duck', pad: 'stick: run, duck, <span data-glyph="jump"></span> jump, <span data-glyph="a"></span> hold:' },
    tip: 'Pip\'s lamp shows the hidden lasers. Bo\'s mirror sends light and lasers back.',
    howTo: ['Hold the button to raise your tool, then aim it with up and down.', 'Dazzle the guards, open the great door and take the Moonstone.'],
  });
}

MODES.moonvault = {
  test: { VLT, RIDE: VLT_RIDE }, testAt: null,
  medals: { bronze: 'Get away with the Moonstone', goals: [{ key: 'time', gold: 170, silver: 260 }, { key: 'loot', gold: 0.7, silver: 0.4, more: true, pct: true, word: 'loot' }, { key: 'slips', gold: 5, silver: 13, word: 'slip' }] },
  medalValues() { const st = G.mst; return { time: G.time, loot: Pickups.total ? Pickups.got / Pickups.total : 0, slips: st.n.slip }; },
  stats() { const st = G.mst; return [{ label: 'Loot', value: Pickups.got + ' / ' + Pickups.total }, { label: 'Slips', value: st.n.slip }]; },

  /* ---------- the vault ---------- */
  setup() {
    const st = G.mst, F = VLT.fl; Object.assign(st, { part: 'rope', t: 0, clock: 0, rs: 77, n: { slip: 0, pins: 0 }, beams: [], eyes: [], doors: {}, guards: [], fan: null, mir: { on: false, half: VLT.mirror.half }, said: {}, ball: null, lift: 0, alarm: 0, owl: null, far: 0,
      hero: [0, 1].map(k => ({ tilt: 0, hold: false, ht: 0, off: 9, duck: false, inv: 0, zapT: 0, caught: 0, cp: 0, rx: VLT.rope.xs[k], sx: 0, sv: 0, y: VLT.rope.y0 + k * 46, jh: 0, jv: 0, ox: k ? 17 : -17, was: 0, rate: 0 })) });
    const bar = (x0, y0, x1, y1, o) => { const l = Math.hypot(x1 - x0, y1 - y0); st.beams.push(Object.assign({ x: x0, y: y0, dx: (x1 - x0) / l, dy: (y1 - y0) / l, max: l, w: 2, on: 1, heat: 0, vis: [], pts: [], ghost: 0, seed: st.beams.length }, o)); return st.beams[st.beams.length - 1]; }, t = T;
    // the shaft: seen, and the ropes swing round them
    bar(8 * t, 340, 342, 340, { side: 1, posts: 1 }); bar(18 * t, 440, 438, 440, { side: -1, posts: 1 }); bar(8 * t, 540, 330, 556, { side: 1, posts: 1 }); bar(18 * t, 540, 450, 556, { side: -1, posts: 1 }); bar(338, 648, 442, 648, { side: 0, posts: 4 });
    // the hall: a wire, a high one, a blinker, a wanderer; then the lion
    const lo = (x, y = F, o) => bar(x - 34, y - 15, x + 34, y - 15, Object.assign({ hid: 1, posts: 2, floor: y }, o)), hi = (x, y = F, o) => bar(x - 38, y - 21, x + 38, y - 21, Object.assign({ hid: 1, posts: 3, floor: y }, o));
    lo(24.5 * t); hi(30 * t); bar(35.5 * t, 22 * t, 35.5 * t, F, { hid: 1, posts: 1, per: [1.25, 1.35, 0] }); lo(40.5 * t, F, { roam: [39 * t, 42 * t, 0.9] });
    st.lion = { x: 60 * t, y: F - 34, heat: 0, o: 0, beam: bar(60 * t - 8, F - 16, 45.6 * t, F - 16, { w: 4, thick: 1, lion: 1 }) };
    // the owl's tall room: the lamp alone does not reach the eye
    const eye = (x, y, door, o) => st.eyes.push(Object.assign({ x, y, r: 30, c: 0, door, kind: 'owl' }, o)); eye(75.5 * t, 16.6 * t, 'owl'); hi(65.8 * t); bar(80.4 * t, 14 * t, 80.4 * t, F, { hid: 1, posts: 1, per: [1.1, 1.5, 0.6] });
    // the room of the red light: a crystal feeds it while it is lit; the lock is wax
    st.gems = [{ x: 90.2 * t, y: 24.4 * t, r: 24, c: 0, cx: 90.2 * t, cy: 18 * t, beam: bar(96.5 * t, 18 * t + 16, 96.5 * t, F, { w: 4, thick: 1, on: 0, fed: 1 }) }]; st.locks = [{ x: 106.7 * t, y: 26.4 * t, r: 30, c: 0, door: 'wax' }]; lo(102 * t, F, { roam: [100.4 * t, 103.6 * t, 1.1] });
    // the plinths
    bar(116.5 * t, 20 * t, 116.5 * t, 29 * t, { hid: 1, posts: 1, per: [1.1, 1.5, 0] }); bar(121 * t, 20 * t, 121 * t, 30 * t, { hid: 1, posts: 1, per: [1.1, 1.5, 1.2] });
    // the night watch
    const guard = (a, b, o) => st.guards.push(Object.assign({ x: (a + b) / 2 * t, x0: a * t, x1: b * t, y: F, dir: -1, s: 'walk', t: 0, see: [0, 0], shine: 0, ph: 0, seed: st.guards.length, up: 0 }, o));
    guard(134, 141.5); guard(151, 160, { x: 159 * t }); guard(155, 156, { y: 27 * t, s: 'sleep', dir: 1 }); guard(168.6, 176.4, { x: 170 * t, cap: 1 });
    // the great door: a swinging crystal, three locks, a clockwork mouse
    st.gems.push({ x: 190 * t, y: 23.6 * t, r: 24, c: 0, cx: 190 * t, cy: 15 * t, len: 8.6 * t, sw: 0.29, beam: bar(196.5 * t, 15 * t + 16, 196.5 * t, F, { w: 4, thick: 1, on: 0, fed: 1 }) }); for (const y of [19.4, 24.8, 29.6]) st.locks.push({ x: 204.6 * t, y: y * t, r: 32, c: 0, door: 'great' }); st.mouse = { x: VLT.mouse.x1, dir: -1, wait: 0, on: false };
    // the treasure: beams that blink on both sides of the stone
    bar(226.2 * t, 13 * t, 226.2 * t, F, { posts: 1, per: [1.2, 1.3, 0] }); bar(239.6 * t, 13 * t, 239.6 * t, F, { posts: 1, per: [1.2, 1.3, 1.25] }); st.stone = { x: VLT.gem.x, y: 30 * t - VLT.gem.r, a: 0 };
    for (const b of st.beams) if (b.roam) { b.bx = b.x; b.x = b.roam[0] - 34; }
    this.loot(st); st.road = VLT_RIDE.map(([k, x, n]) => k === 'pins' ? { k, x, hit: 0, men: Array.from({ length: n }, (_, i) => ({ x: x + i * 34, y: vltRoad(x + i * 34), vx: 0, vy: 0, a: 0, down: 0 })) } : { k, x, hid: n, y: vltRoad(x) - VLT.gem.r * 2 - (k === 'lo' ? 8 : k === 'hi' ? 20 : 0), hit: 0, vis: 0 });
    G.players.forEach((p, k) => { p.x = VLT.rope.xs[k] - 11; p.y = st.hero[k].y; p.vx = p.vy = 0; G.spawnPts[k] = { x: p.x, y: p.y }; }); HUD.chapter('Down the Skylight', 'Swing round the lasers'); if (this.testAt) this.skip(st, this.testAt); this.light(st); VLTA.setup(st);
  },
  // for looking at a part without playing up to it: MODES.moonvault.testAt = 'lion' | 'owl' | 'wax' | 'watch' | 'door' | 'gold' | 'ride'
  skip(st, to) {
    const x = { lion: 44, owl: 62.8, wax: 86, watch: 122.4, door: 184.6, gold: 212, ride: 230 }[to] * T; st.part = 'vault'; st.t = 9; G.players.forEach((p, k) => { p.x = x + k * 34; p.y = (to === 'ride' ? 30 : 32) * T - PH; }); for (const d of { lion: [], owl: ['lion'], wax: ['lion', 'owl'], watch: ['lion', 'owl', 'wax'], door: ['lion', 'owl', 'wax'], gold: ['lion', 'owl', 'wax', 'great'], ride: ['lion', 'owl', 'wax', 'great'] }[to]) { this.open(st, d); st.doors[d].o = 1; } if (st.doors.lion) st.lion.beam.on = 0; for (const e of st.eyes) if (st.doors[e.door]) e.c = e.done = 1; for (const l of st.locks) if (st.doors[l.door]) l.c = l.done = 1; for (const h of st.hero) h.cp = x; if (to === 'ride') this.liftOff(st);
  },
  loot(st) {
    const t = T, F = VLT.fl, P = (k, n, x0, y0, x1, y1, up) => n < 2 ? Pickups.add(k, x0, y0) : Pickups.line(k, n, x0, y0, x1, y1, up); P('coin', 3, 385, 330, 385, 430); P('coin', 2, 285, 480, 300, 540); P('coin', 3, 535, 330, 500, 440); P('coin', 3, 385, 600, 385, 720); P('coin', 3, 420, 600, 420, 720);
    P('coin', 3, 23.4 * t, F - 66, 25.6 * t, F - 66, 14); P('gem', 1, 33 * t, F - 40, 0, 0); P('coin', 3, 40.4 * t, F - 62, 42.6 * t, F - 62, 14); P('gem', 1, 52 * t, F - 96, 0, 0); P('goblet', 1, 68.5 * t, F - 22, 0, 0); P('coin', 4, 76 * t, F - 90, 79 * t, F - 90, 20); P('goblet', 1, 88 * t, F - 90, 0, 0); P('coin', 3, 101 * t, F - 80, 103 * t, F - 80, 14);
    P('gem', 1, 112 * t, 30 * t - 40, 0, 0); P('gem', 1, 118.8 * t, 28.4 * t - 40, 0, 0); P('coin', 3, 113.2 * t, 30 * t - 60, 114.6 * t, 29 * t - 84, 0); P('coin', 4, 137 * t, F - 20, 142 * t, F - 20); P('coin', 5, 151 * t, 27 * t - 24, 160 * t, 27 * t - 24); P('goblet', 1, 153.4 * t, 27 * t - 72, 0, 0); P('gem', 1, 158 * t, F - 20, 0, 0); P('coin', 3, 162.6 * t, F - 92, 165.8 * t, F - 92, 14); P('coin', 4, 170 * t, F - 20, 177 * t, F - 20);
    P('coin', 4, 187 * t, F - 84, 201 * t, F - 84); P('goblet', 1, 213.5 * t, F - 22, 0, 0); P('gem', 3, 217 * t, 31 * t - 24, 221 * t, 31 * t - 24); P('crown', 1, 224.4 * t, F - 86, 0, 0); P('gem', 2, 236 * t, 30 * t - 90, 238 * t, 31 * t - 70); P('goblet', 1, 242 * t, F - 22, 0, 0);
    const at = (k, x, u) => Pickups.add(k, x, vltRoad(x) - VLT.gem.r * 2 - u, { r: 24 }); for (const [x, n, u, k] of [[7760, 3, 78, 'coin'], [8360, 3, 40, 'gem'], [8640, 4, 60, 'coin'], [9140, 3, 78, 'coin'], [9560, 2, 34, 'gem'], [9760, 3, 70, 'coin'], [10040, 3, 78, 'coin'], [10580, 3, 78, 'coin'], [10960, 4, 70, 'gem'], [11460, 4, 34, 'coin'], [12100, 4, 34, 'coin'], [12600, 3, 78, 'gem'], [12940, 3, 78, 'coin'], [13720, 3, 78, 'coin'], [14620, 4, 44, 'gem']]) for (let i = 0; i < n; i++) at(k, x + i * 42, u);
  },
  rnd(st) { st.rs = (st.rs * 16807 + 11) % 2147483647; return (st.rs % 10000) / 10000; },
  say(st, key, ...a) { if (st.said[key]) return; st.said[key] = 1; HUD.chapter(...a); },
  DOORS: { lion: [60, 28, 2, 4], owl: [83, 28, 2, 4], wax: [107, 28, 2, 4], great: [205, 20, 6, 12], chute: [244, 26, 3, 6] },
  open(st, k) { if (st.doors[k]) return; st.doors[k] = { o: 0, t: 0 }; const [x, y, w, h] = this.DOORS[k]; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) G.level.grid[j][i] = '.'; vltFx('open', { k, x: (x + w / 2) * T, y: (y + h / 2) * T }); },

  /* ---------- before the heroes move: ropes, tools, ducking ---------- */
  pre(dt) {
    const st = G.mst; st.t += dt; st.clock += dt; G.players.forEach((p, k) => {
      const h = st.hero[k], i = p.input; h.inv = Math.max(0, h.inv - dt); h.zapT = Math.max(0, h.zapT - dt); p.pendingAct = false; if (h.caught > 0) { this.jail(st, p, h, dt); return; } if (st.part === 'rope' && !h.free) { this.rope(st, p, h, dt); return; } if (st.part !== 'vault' && st.part !== 'rope') { this.onBall(st, p, h, dt); return; }
      this.tool(st, p, h, i.act && p.alive && p.stun <= 0 && !h.duck, dt); if (h.hold) { const s = (i.jump ? 1 : 0) - (i.down ? 1 : 0); this.aim(st, h, k, s, dt); p.pendingJump = false; p.jumpBuf = 0; i.jump = i.down = false; if (Math.abs(p.vx) > VLT.slow) p.vx = Math.sign(p.vx) * VLT.slow; }
      const dh = PH - VLT.duckH, want = i.down && p.grounded && p.stun <= 0; if (want && !h.duck) { h.duck = true; p.h = VLT.duckH; p.y += dh; Sfx.play('vltDuck'); } else if (h.duck && (!want || p.pendingJump)) { if (!BEAMS.tile(p.x + 2, p.y - dh) && !BEAMS.tile(p.x + p.w - 2, p.y - dh)) { h.duck = false; p.h = PH; p.y -= dh; } else { p.pendingJump = false; p.jumpBuf = 0; } } const V0 = h.vase; h.vase = h.duck && Math.abs(p.vx) < 30 ? VLT.vases.flat().find(v => Math.abs(v.x - vltCx(p)) < 17 && Math.abs(v.y - vltFt(p)) < 8) || null : null; if (h.vase !== V0 && (h.vase || V0)) { if (h.vase) { p.x = h.vase.x - p.w / 2; p.vx = 0; } vltFx('vase', { x: (h.vase || V0).x, y: (h.vase || V0).y, k: h.vase ? 1 : 0, id: k }); } if (h.duck) { i.down = false; if (Math.abs(p.vx) > 110) p.vx = Math.sign(p.vx) * 110; }
    }); if (st.part === 'lift' || st.part === 'ride' || st.part === 'fly' || st.part === 'float') this.ride(st, dt);
  },
  tool(st, p, h, on, dt) { if (on && !h.hold) { h.hold = true; h.ht = 0; if (h.off > VLT.keep) h.tilt = 0; Sfx.play(p.id ? 'vltMirror' : 'vltLamp'); } else if (!on && h.hold) { h.hold = false; h.off = 0; } if (h.hold) h.ht += dt; else { h.off += dt; if (h.off > VLT.keep) h.tilt = approach(h.tilt, 0, dt * 90); } },
  // up and down turn it: slowly at first, so a small tap is a small turn; near something it can light it settles by itself
  aim(st, h, k, s, dt) {
    const Q = k ? VLT.mirror : VLT.lamp; if (s) { h.rate = Math.min(84, (h.dir === s ? h.rate : 20) + dt * 130); h.dir = s; h.tilt = clamp(h.tilt + s * h.rate * dt, Q.lo, Q.hi); h.rest = 0; if (Math.floor(h.tilt / 8) !== h.click) { h.click = Math.floor(h.tilt / 8); Sfx.play('vltClick'); } } else { h.rate = 0; h.dir = 0; h.rest = (h.rest || 0) + dt; const want = this.settle(st, k); if (want !== null && h.rest > 0.08) h.tilt = approach(h.tilt, want, dt * 14); }
  },
  // the tilt that would hit the nearest target dead on, if the light is already close to it
  settle(st, k) {
    const h = st.hero[k], p = G.players[k], m = st.mir, off = (x0, y0, dx, dy, x, y) => Math.atan2(dx * (y - y0) - dy * (x - x0), dx * (x - x0) + dy * (y - y0)); let best = null, d = 0.16; const see = (a, s) => { if (Math.abs(a) < d) { d = Math.abs(a); best = h.tilt + s * a * 57.3; } };
    if (k === 0) { const L = this.lampAt(p, h); for (const g of st.gems) if (!st.doors[g.door]) see(off(L.x, L.y, Math.cos(L.a), Math.sin(L.a), g.x, g.y), -(p.face || 1)); return best; }
    const targets = [...st.eyes.filter(e => !e.done), ...st.locks.filter(l => !l.done)]; for (const b of st.beams) if (b.hitM && b.on && b.pts.length > 2) { const [x0, y0] = b.pts[1], [x1, y1] = b.pts[2], l = Math.hypot(x1 - x0, y1 - y0) || 1; for (const e of b.lion ? [{ x: b.x, y: b.y }] : targets) see(off(x0, y0, (x1 - x0) / l, (y1 - y0) / l, e.x, e.y) * 0.5, -(p.face || 1)); } if (st.fan && st.fan.dir && st.fan.ref.length) for (const e of targets) if (e.kind === 'owl') see(off(st.fan.hx, st.fan.hy, st.fan.dir[0], st.fan.dir[1], e.x, e.y) * 0.5, -(p.face || 1)); return best;
  },
  lampAt(p, h) { const f = p.face || 1, a = -h.tilt * Math.PI / 180, y = p.y + p.h - (h.duck ? 9 : 17); return { x: vltCx(p) + f * 15, y, a: f > 0 ? a : Math.PI - a }; },
  setMirror(st) { const p = G.players[1], h = st.hero[1], m = st.mir, f = p.face || 1, a = h.tilt * Math.PI / 180; m.on = h.hold && p.alive && h.caught <= 0 && !h.vase; m.nx = f * Math.cos(a); m.ny = -Math.sin(a); m.x = vltCx(p) + m.nx * VLT.mirror.off; m.y = p.y + 6 + m.ny * VLT.mirror.off; },

  rope(st, p, h, dt) {
    const i = p.input, R = VLT.rope, s = (i.right ? 1 : 0) - (i.left ? 1 : 0); if (h.zapT > 0) { h.sv += Math.sin(st.clock * 30) * 30; } else h.sv += s * 760 * dt; h.sv += -h.sx * 7.5 * dt; h.sv *= Math.exp(-2.1 * dt); h.sx = clamp(h.sx + h.sv * dt, -R.swing, R.swing); if (Math.abs(h.sx) >= R.swing) h.sv *= -0.3; if (s) p.face = s;
    const v = h.zapT > 0 ? -34 : R.v * (i.down ? R.fast : i.jump ? 0.45 : 1) * Math.min(1, st.t / 0.7); h.y += v * dt; p.pendingJump = false; p.jumpBuf = 0; if (h.y >= R.end) { h.free = true; h.y = R.end; p.y = R.end; p.vx = 0; p.vy = 0; h.cp = p.x; Sfx.play('vltLand'); if (st.hero.every(q => q.free)) { st.part = 'vault'; st.t = 0; HUD.chapter('The Lion Gate', 'Pip\'s light shows what is hidden'); } return; } this.put(p, h.rx + h.sx, h.y + PH);
  },
  put(p, x, ft) { p.x = x - p.w / 2; p.y = ft - p.h; p.vx = p.vy = 0; p.offT = 0.1; p.grounded = false; p.pendingJump = false; p.jumpBuf = 0; p.input.jump = p.input.left = p.input.right = p.input.down = false; G.safe[p.id] = null; },
  // caught by a guard: into the sack, and out again a little way back
  jail(st, p, h, dt) { const was = h.caught; h.caught -= dt; h.hold = false; if (was > 0.5 && h.caught <= 0.5) { p.h = PH; h.duck = false; p.x = h.cp - 11; p.y = VLT.fl - PH - 4; vltFx('poof', { x: h.cp, y: p.y + 10, id: p.id }); } this.put(p, vltCx(p), vltFt(p)); if (h.caught <= 0) { h.inv = 1; p.offT = 0; } },

  /* ---------- after the heroes moved ---------- */
  step(dt) {
    const st = G.mst; this.light(st, dt); for (const q of Pickups.step()) vltFx('loot', { x: q.x, y: q.y, kind: q.kind, by: q.by.id }); if (st.part === 'vault' || st.part === 'rope') { this.zaps(st, dt); this.locks(st, dt); this.guards(st, dt); this.mouse(st, dt); this.stone(st, dt); this.places(st); } for (const k in st.doors) { const d = st.doors[k]; d.t += dt; d.o = Math.min(1, d.o + dt / (k === 'great' ? 2.6 : 0.8)); }
    for (const b of st.beams) { b.ghost = Math.max(0, b.ghost - dt); b.heat = Math.max(0, b.heat - dt * 2); } this.view(st, dt);
  },
  // every ray of light, once a step
  light(st, dt = 0) {
    for (const [q, H0] of G.players.map((v, i) => [v, st.hero[i]])) H0.lifts = !!st.doors.great && H0.hold && Math.abs(vltCx(q) - st.stone.x) < 112 && Math.abs(vltFt(q) - 30 * T) < 34; this.setMirror(st); const p = G.players[0], h = st.hero[0], L = this.lampAt(p, h), Q = VLT.lamp; st.fan = p.alive && h.caught <= 0 && h.zapT < 0.3 && !h.vase && !(h.lifts && st.part === 'vault') && st.part !== 'float' ? BEAMS.fan(L.x, L.y, L.a, Q.half, Q.n, st.part === 'ride' ? 460 : Q.max, Q.far, st.mir) : null;
    for (const b of st.beams) {
      if (b.roam) { const [a, c, w] = b.roam, x = vltMix(a, c, 0.5 - 0.5 * Math.cos(st.clock * w)); b.vx = x - 34 - b.x; b.x = x - 34; } if (b.per && !b.dead) { const T0 = b.per[0] + b.per[1], u = (st.clock + b.per[2]) % T0; b.on = u < b.per[0] ? 1 : 0; b.warn = u > T0 - 0.4; } if (!b.on) { b.pts = []; b.hitM = false; if (!b.vis.some(v => v > 0.01)) continue; }
      if (b.on) { const near = Math.abs(b.x - G.players[0].x) < 1100 || Math.abs(b.x - G.players[1].x) < 1100; if (!near) { b.pts = []; continue; } const q = BEAMS.trace(b.x, b.y, b.dx, b.dy, b.max, st.mir); b.pts = q.pts; b.hitM = q.hit; }
      if (b.hid) { const n = Math.ceil(b.max / 9), w = st.fan; for (let i = 0; i <= n; i++) { const d = Math.min(b.max, i * 9), k = b.on && w ? BEAMS.lit(w, b.x + b.dx * d, b.y + b.dy * d) : 0; b.vis[i] = Math.max(k, (b.vis[i] || 0) - dt / 0.8); } }
    }
  },
  zaps(st, dt) {
    G.players.forEach((p, k) => { const h = st.hero[k]; if (!p.alive || h.inv > 0 || h.caught > 0) return; const r = { x: p.x + 4, y: p.y + 3, w: p.w - 8, h: p.h - 4 }; for (const b of st.beams) { if (!b.on) continue; for (let i = 1; i < b.pts.length; i++) if (BEAMS.box(b.pts[i - 1][0], b.pts[i - 1][1], b.pts[i][0], b.pts[i][1], r)) { this.zap(st, p, h, b, b.pts[i - 1], b.pts[i]); return; } } });
  },
  zap(st, p, h, b, a, c) {
    st.n.slip++; h.zapT = 0.75; h.inv = VLT.safe; if (b) b.ghost = 3; vltFx('zap', { x: vltCx(p), y: p.y + 12, id: p.id }); if (st.part === 'rope' && !h.free) { h.sv = (b && b.side ? b.side : p.id ? 1 : -1) * 210; return; } if (h.duck) { h.duck = false; p.h = PH; p.y -= PH - VLT.duckH; }
    const vx = a && Math.abs(c[0] - a[0]) < 12 ? Math.sign(vltCx(p) - a[0]) || -1 : p.vx < -30 ? 1 : -1; p.stun = VLT.stun; p.vx = vx * 250; p.vy = -330; p.grounded = false; h.hold = false; h.off = 0;
  },

  /* ---------- light locks, the lion, the doors ---------- */
  locks(st, dt) {
    const on = b => b.on && b.pts.length > 2, hits = (e, r) => st.beams.some(b => b.thick && on(b) && b.pts.some((q, i) => i > 1 && BEAMS.seg(e.x, e.y, b.pts[i - 1][0], b.pts[i - 1][1], q[0], q[1]) < r));
    const L = st.lion; if (!st.doors.lion) { const back = on(L.beam) && L.beam.pts.some((q, i) => i > 1 && BEAMS.seg(L.beam.x, L.beam.y, L.beam.pts[i - 1][0], L.beam.pts[i - 1][1], q[0], q[1]) < 30); L.hot = back; L.heat = clamp(L.heat + (back ? dt / 1.5 : -dt / 2.5), 0, 1); if (back) vltFx('sizzle', { x: L.beam.x, y: L.beam.y }); if (L.heat >= 1) { L.beam.on = 0; L.beam.dead = 1; this.open(st, 'lion'); vltFx('lionout', { x: L.beam.x, y: L.beam.y }); } }
    for (const e of st.eyes) { if (e.done) continue; const v = BEAMS.lit(st.fan, e.x, e.y); e.lit = v > 0; if (v) vltFx('hum', { x: e.x, y: e.y, k: e.c }); e.c = clamp(e.c + (v ? dt / 0.9 : -dt / 2), 0, 1); if (e.c >= 1) { e.done = 1; vltFx('owl', e); this.open(st, e.door); } }
    for (const g of st.gems) { const w = !!(st.doors.great && g.sw || st.doors.wax && !g.sw); if (g.sw) { g.a = Math.sin(st.clock * 1.12) * g.sw; g.x = g.cx + Math.sin(g.a) * g.len; g.y = g.cy + Math.cos(g.a) * g.len; } const v = !w && BEAMS.lit(st.fan, g.x, g.y); g.lit = v > 0; g.c = clamp(g.c + (v ? dt / 0.35 : -dt / 0.7), 0, 1); const was = g.beam.on; g.beam.on = g.c > 0.4 ? 1 : 0; if (g.beam.on !== was) vltFx(g.beam.on ? 'fire' : 'dim', { x: g.beam.x, y: g.beam.y }); }
    for (const l of st.locks) { if (l.done) continue; const v = hits(l, l.r); l.lit = v; if (v) vltFx('melt', { x: l.x, y: l.y, k: l.c }); l.c = clamp(l.c + (v ? dt / 1.35 : -dt / 9), 0, 1); if (l.c >= 1) { l.done = 1; vltFx('lock', l); if (!st.mouse.on && l.door === 'great') { st.mouse.on = true; vltFx('mouse', st.mouse); } if (st.locks.every(q => q.door !== l.door || q.done)) { this.open(st, l.door); if (l.door === 'great') { st.mouse.on = false; vltFx('mouseout', st.mouse); } } } }
  },
  places(st) {
    const x = Math.max(...G.players.map(vltCx)), t = T; if (x > 61.5 * t) this.say(st, 'owl', 'The Sleepy Owl', 'Bounce Pip\'s light up with Bo\'s mirror'); if (x > 85.5 * t) this.say(st, 'wax', 'Red Hot', 'Pip feeds the laser, Bo aims it at the lock'); if (x > 121 * t) this.say(st, 'watch', 'The Night Watch', 'Dazzle them, or show them the mirror'); if (x > 184.5 * t) this.say(st, 'door', 'The Great Door', 'Three locks. Keep the light on the swinging crystal'); if (x > 211.5 * t) this.say(st, 'gold', 'The Moonstone', 'Lift it together, one on each side');
    G.players.forEach((p, k) => { const h = st.hero[k]; if (p.grounded && h.caught <= 0) for (const c of VLT.cps) if (vltCx(p) > c * t && h.cp < c * t) h.cp = c * t; });
  },

  /* ---------- the night watch ---------- */
  guards(st, dt) {
    const Q = VLT.guard; for (const g of st.guards) {
      if (Math.abs(g.x - G.players[0].x) > 1300 && Math.abs(g.x - G.players[1].x) > 1300) continue; g.t += dt; const hx = g.x + g.dir * 9, hy = g.y - 40; g.hx = hx; g.hy = hy;
      if (g.s === 'sleep') continue; if (g.s === 'walk') { const v = g.cap ? 76 : Q.v; g.x += g.dir * v * dt; g.ph += dt * v * 0.11; if (g.x > g.x1 || g.x < g.x0) { g.x = clamp(g.x, g.x0, g.x1); g.s = 'turn'; g.t = 0; } } else if (g.s === 'turn' && g.t > 0.9) { g.dir *= -1; g.s = 'walk'; g.t = 0; } else if (g.s === 'grab' && g.t > 1.3) { g.s = 'walk'; g.t = 0; } else if (g.s === 'blind') { g.x = clamp(g.x + Math.sin(st.clock * 3 + g.seed) * 16 * dt, g.x0, g.x1); if (g.t > Q.blind) { g.s = 'walk'; g.t = 0; } } else if (g.s === 'proud' && g.t > Q.proud) { g.s = 'walk'; g.t = 0; }
      if (g.s === 'blind' || g.s === 'grab') { g.shine = 0; g.see = [0, 0]; continue; }
      // light in his eyes
      const F = st.fan; let sx = null; if (F && BEAMS.lit(F, hx + g.dir * 4, hy)) sx = BEAMS.lit(F, hx + g.dir * 4, hy, 'ref') ? st.mir.x : F.x; const face = sx !== null && (sx - g.x) * g.dir > 0; if (g.cap) { if (face && !g.cool) vltFx('cool', { x: hx, y: hy }); g.cool = face ? 1 : Math.max(0, (g.cool || 0) - dt); } else g.shine = clamp(g.shine + (face ? dt / Q.shine : -dt), 0, 1); if (g.shine >= 1) { g.s = 'blind'; g.t = 0; g.shine = 0; vltFx('dazzle', { x: hx, y: hy }); continue; }
      const la = g.dir > 0 ? 0.13 : Math.PI - 0.13, see = (x, y) => { const dx = x - hx, dy = y - hy, l = Math.hypot(dx, dy), a = Math.atan2(dy, dx) - la; return l < Q.reach && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < Q.half + 0.05 && BEAMS.ray(hx, hy, dx / l, dy / l, l) > l - 4; };
      // his own lovely face
      if (st.mir.on && see(st.mir.x, st.mir.y) && st.mir.nx * g.dir < -0.35) { if (g.s !== 'proud') vltFx('proud', { x: hx, y: hy }); g.s = 'proud'; g.t = 0; g.see = [0, 0]; continue; } if (g.s === 'proud') continue;
      G.players.forEach((p, k) => { const h = st.hero[k]; if (!p.alive || h.caught > 0 || h.inv > 0 || h.vase) { g.see[k] = 0; return; } const v = see(vltCx(p), p.y + p.h * 0.4) || see(vltCx(p), p.y + p.h - 3), touch = Math.abs(vltCx(p) - g.x) < 24 && Math.abs(vltFt(p) - g.y) < 46; if (v && !g.see[k]) vltFx('huh', { x: hx, y: hy }); g.see[k] = clamp(g.see[k] + (v ? dt / Q.see : -dt * 1.6), 0, 1); if (touch || g.see[k] >= 1) { this.caught(st, g, p, k); } });
    }
  },
  caught(st, g, p, k) { const h = st.hero[k]; st.n.slip++; h.caught = 1.25; h.vase = null; h.inv = 2; g.s = 'grab'; g.t = 0; g.see = [0, 0]; g.dir = Math.sign(vltCx(p) - g.x) || g.dir; h.hold = false; if (h.duck) { h.duck = false; p.h = PH; p.y -= PH - VLT.duckH; } vltFx('caught', { x: vltCx(p), y: p.y + 10, gx: g.x, gy: g.y - 40, id: k }); },
  mouse(st, dt) { const m = st.mouse, Q = VLT.mouse; if (!m.on) return; if (m.wait > 0) { m.wait -= dt; return; } m.x += m.dir * Q.v * dt; if (m.x > Q.x1 || m.x < Q.x0) { m.x = clamp(m.x, Q.x0, Q.x1); m.dir *= -1; m.wait = 1.5; vltFx('squeak', { x: m.x, y: VLT.fl - 8 }); } G.players.forEach((p, k) => { const h = st.hero[k]; if (p.alive && h.inv <= 0 && Math.abs(vltCx(p) - m.x) < 22 && vltFt(p) > VLT.fl - 15) this.zap(st, p, h, null); }); },

  /* ---------- the Moonstone ---------- */
  stone(st, dt) {
    if (!st.doors.great) return; const s = st.stone, side = d => G.players.some((p, k) => p.alive && st.hero[k].hold && st.hero[k].caught <= 0 && Math.abs(vltFt(p) - 30 * T) < 34 && Math.abs(vltCx(p) - s.x - d * 78) < 34), l = side(-1), r = side(1); st.sides = [l, r]; const was = st.lift; st.lift = clamp(st.lift + (l && r ? dt / 1.1 : -dt / 0.7), 0, 1); if (l && r) { vltFx('strain', { x: s.x, y: 30 * T, k: st.lift }); } s.y = 30 * T - VLT.gem.r - st.lift * 16; if (st.lift >= 1 && was < 1) this.liftOff(st);
  },
  liftOff(st) { st.part = 'lift'; st.t = 0; st.alarm = 0.01; st.beams.forEach(b => { b.dead = 1; b.on = 0; b.per = null; }); st.ball = { x: st.stone.x, y: 30 * T - VLT.gem.r, vx: 0, vy: -330, a: 0, air: true }; st.hero.forEach((h, k) => { const p = G.players[k]; h.fx = vltCx(p); h.fy = vltFt(p); h.hold = false; h.duck = false; h.caught = 0; p.h = PH; h.ox = vltCx(p) < st.stone.x ? -17 : 17; }); if (st.hero[0].ox === st.hero[1].ox) st.hero[1].ox = -st.hero[0].ox; HUD.chapter('Alarm!', 'Ride the Moonstone out of here'); vltFx('alarm', { x: st.stone.x, y: 28 * T }); },
  // on top of the rolling stone: everybody jumps and ducks for themselves
  onBall(st, p, h, dt) {
    const B = st.ball, i = p.input, R = VLT.gem.r, k = p.id, live = st.part === 'ride' || st.part === 'fly'; h.hold = live && !!i.act && h.zapT <= 0; if (h.hold && !h.wasHold) Sfx.play(k ? 'vltMirror' : 'vltLamp'); h.wasHold = h.hold; const duck = live && i.down && h.jh <= 0 && h.zapT <= 0; if (duck && !h.duck) Sfx.play('vltDuck'); h.duck = duck; p.h = duck ? VLT.duckH : PH;
    if (live) { if ((p.pendingJump || i.jump && !h.wasJ) && h.jh <= 0 && h.zapT <= 0) { h.jv = 560; h.jh = 0.1; Sfx.play('jump', k); } h.wasJ = i.jump; const s = (i.right ? 1 : 0) - (i.left ? 1 : 0), o = st.hero[1 - k]; h.ox = clamp(h.ox + s * 90 * dt, -36, 36); if (!s) h.ox += (Math.sign(h.ox - o.ox || (k ? 1 : -1)) * 17 - h.ox) * Math.min(1, dt * 2); } if (h.jh > 0) { h.jh += h.jv * dt; h.jv -= 1700 * dt; if (h.jh <= 0) { h.jh = 0; h.jv = 0; Sfx.play('vltLand'); } }
    const u = st.part === 'lift' ? vltSS((st.t - 0.15) / 0.8) : 1, tx = B.x + h.ox, ty = B.y - Math.sqrt(R * R - h.ox * h.ox) + 2 - Math.max(0, h.jh), x = vltMix(h.fx === undefined ? tx : h.fx, tx, u), y = vltMix(h.fy === undefined ? ty : h.fy, ty, u) - Math.sin(u * Math.PI) * 90; this.put(p, x, y); p.face = k && h.hold && st.owl && st.owl.s !== 'off' ? -1 : 1; p.vx = 0; h.tilt = k && h.hold && st.owl ? clamp(Math.atan2(p.y + 10 - st.owl.y, vltCx(p) - st.owl.x) * -57.3 * -1, -10, 60) : 4; if (h.tilt < 0) h.tilt = 0;
  },
  ride(st, dt) {
    const B = st.ball, R = VLT.gem.r; st.alarm += dt; if (st.part === 'float') { B.x += 26 * dt; B.y = 1652 + Math.sin(st.clock * 2) * 5 - R * 0.35; B.a += 0.1 * dt; if (st.t > 3) levelClear(); return; }
    if (st.part === 'lift') { if (st.t > 0.9 && !st.doors.chute) this.open(st, 'chute'); if (st.t > 1.5) { st.part = 'ride'; st.t = 0; } }
    const v = st.part === 'lift' ? clamp((st.t - 0.8) * 220, 0, 150) : VLT.ride.v; B.vx = approach(B.vx, v, dt * 300); B.x += B.vx * dt; B.a += B.vx / R * dt; const f = B.x < 7100 ? (B.x < 237 * T ? 30 : B.x < 239 * T ? 31 : 32) * T : vltRoad(B.x); if (!B.air && f - R > B.y + 7) { B.air = true; B.vy = 0; if (st.part === 'ride') vltFx('hop', B); } if (B.air) { B.vy += 1500 * dt; B.y += B.vy * dt; if (B.y >= f - R) { B.y = f - R; B.air = false; vltFx('bump', { x: B.x, y: f, k: clamp(B.vy / 600, 0.2, 1.2) }); B.vy = 0; } } else B.y = f - R;
    if (st.part === 'ride') { this.roadThings(st, dt); this.owlStep(st, dt); if (B.x > VLT.ride.out) { st.part = 'fly'; st.t = 0; B.air = true; B.vy = -560; st.owl = null; vltFx('window', { x: B.x + 20, y: B.y }); } } else if (st.part === 'fly') { B.vx = 330; if (B.y > 1640 - R * 0.4 && B.vy > 0) { st.part = 'float'; st.t = 0; vltFx('moat', { x: B.x, y: 1650 }); } }
  },
  roadThings(st, dt) {
    const B = st.ball, R = VLT.gem.r; for (const q of st.road) { if (q.x < B.x - 700 || q.x > B.x + 1100) continue;
      if (q.k === 'pins') { if (!q.hit && B.x + R > q.x - 6) { q.hit = 1; st.n.pins += q.men.length; vltFx('strike', { x: q.x, y: q.men[0].y - 60, n: q.men.length }); q.men.forEach((m, i) => { m.vx = 380 + i * 60 + this.rnd(st) * 160; m.vy = -420 - this.rnd(st) * 330; m.down = 0.01; }); } for (const m of q.men) if (m.down) { m.down += dt; m.vy += 1100 * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.a += dt * 9; } }
      else if (q.k === 'gate') { if (!q.hit && B.x + R > q.x) { q.hit = 0.01; vltFx('gate', { x: q.x, y: vltRoad(q.x) - 90 }); } if (q.hit) q.hit += dt; }
      else { if (q.hid) q.vis = Math.max(q.vis - dt / 0.8, Math.hypot(q.x - B.x, q.y - B.y) < 330 ? 1 : st.fan && BEAMS.lit(st.fan, q.x, q.y) || BEAMS.lit(st.fan, q.x - 30, q.y) ? 1 : 0); G.players.forEach((p, k) => { const h = st.hero[k]; if (h.inv > 0) return; if (BEAMS.box(q.x - 36, q.y, q.x + 36, q.y, { x: p.x + 4, y: p.y + 3, w: p.w - 8, h: p.h - 3 })) { q.ghost = 1; this.zapBall(st, k, q.x, q.y); } }); } }
  },
  zapBall(st, k) { const h = st.hero[k], p = G.players[k]; st.n.slip++; h.zapT = 0.75; h.inv = 1.2; h.jv = 330; h.jh = Math.max(h.jh, 0.1); vltFx('zap', { x: vltCx(p), y: p.y + 12, id: k }); },
  // the clockwork owl of the watch: it takes aim along a thin line, then fires. The mirror sends it home; ducking helps too
  owlStep(st, dt) {
    const B = st.ball; let O = st.owl; if (!O) { if (B.x > 11780 && B.x < 12500 && !st.owlGone) { O = st.owl = { x: B.x - 620, y: B.y - 260, s: 'in', t: 0, hp: 2, a: 0, fire: 0 }; vltFx('owlin', O); } else return; } O.t += dt; const tx = B.x - 285 + Math.sin(st.clock * 2.3) * 14, ty = B.y - 150 + Math.sin(st.clock * 3.1) * 10; if (O.s === 'off') { O.vy += 900 * dt; O.x += O.vx * dt; O.y += O.vy * dt; O.r = (O.r || 0) + dt * 8; if (O.t > 2) { st.owl = null; st.owlGone = true; } return; }
    O.x += (tx - O.x) * Math.min(1, dt * 3.4); O.y += (ty - O.y) * Math.min(1, dt * 3.4); if (O.s === 'in' && O.t > 1) { O.s = 'aim'; O.t = 0; } const y = B.y - VLT.gem.r - 21; O.tx = B.x; O.ty = y; if (O.s === 'aim' && O.t > 1.25) { O.s = 'fire'; O.t = 0; O.done = 0; vltFx('owlfire', O); }
    if (O.s === 'fire') { const l = Math.hypot(O.tx - O.x, O.ty - O.y), dx = (O.tx - O.x) / l, dy = (O.ty - O.y) / l; O.pts = [[O.x + dx * 20, O.y + dy * 20], [O.x + dx * 900, O.y + dy * 900]]; const m = st.mir, q = m.on ? BEAMS.meet(O.x, O.y, dx, dy, Object.assign({}, m, { half: 34 })) : null; if (q) { O.pts = [O.pts[0], [O.x + dx * q.d, O.y + dy * q.d], [O.x, O.y]]; if (!O.done && O.t > 0.1) { O.done = 1; O.hp--; vltFx('owlhit', O); if (O.hp <= 0) { O.s = 'off'; O.t = 0; O.vx = 120; O.vy = -260; vltFx('owldown', O); return; } } } else G.players.forEach((p, k) => { const h = st.hero[k]; if (h.inv <= 0 && BEAMS.box(...O.pts[0], ...O.pts[1], { x: p.x + 4, y: p.y + 2, w: p.w - 8, h: p.h - 6 })) this.zapBall(st, k); }); if (O.t > 0.5) { O.s = B.x > 13500 ? 'leave' : 'aim'; O.t = 0; O.pts = null; } }
    if (O.s === 'leave') { O.y -= 300 * dt; if (O.t > 1) { st.owl = null; st.owlGone = true; } }
  },

  /* ---------- the picture ---------- */
  view(st, dt) {
    const ps = G.players, t = T, x = (vltCx(ps[0]) + vltCx(ps[1])) / 2, f = Cam.cfg; Cam.lead = null; f.zoom = 1.4; if (st.part === 'rope') { const y = Math.max(st.hero[0].y, st.hero[1].y), w = 800; Cam.show(390 - w / 2, clamp(y - 170, 0, 32 * t - w * H / W + 100), w, w * H / W, 0.3); return; }
    if (st.ball) { const B = st.ball, w = st.part === 'lift' ? 900 : st.part === 'fly' || st.part === 'float' ? 1010 : 940, h = w * H / W, up = st.part === 'ride' || st.part === 'fly' ? 1 : 0; st.cx = st.cx === undefined ? B.x - 100 : st.cx + (B.x + (st.part === 'float' ? 0 : 200) - st.cx) * Math.min(1, dt * 3); const gy = st.part === 'fly' ? 1500 : B.air && st.part === 'ride' ? vltRoad(B.x + 60) : st.part === 'float' ? 1622 : vltRoad(Math.max(6950, B.x + 120)); st.cy = st.cy === undefined ? gy : st.cy + (gy - st.cy) * Math.min(1, dt * 3.2); Cam.show(st.cx - w / 2, st.cy - h * 0.76, w, h, 0.3); return; }
    if (x > 62.4 * t && x < 84 * t) { if (!st.doors.owl) Cam.show(61 * t, 14.6 * t, 34 * t * 1.03, 34 * t * 1.03 * H / W, 0.35); else f.zoom = 1.2; } else if (x > 85 * t && x < 108 * t) f.zoom = 1.18; else if (x > 121 * t && x < 183 * t) f.zoom = 1.2; else if (x > 183.6 * t && x < 211 * t) Cam.show(182.6 * t, 14.2 * t, 32.4 * t * 1.03, 32.4 * t * 1.03 * H / W, 0.35); else if (x > 211 * t) f.zoom = 1.12;
  },
  onKill(p) { const h = G.mst.hero[p.id]; G.safe[p.id] = null; G.spawnPts[p.id] = { x: h.cp || 390, y: VLT.fl - PH - 6 }; },
  pictures() { VLTA.pictures(G.mst); },
  backdrop() { return VLTA.backdrop(G.mst); }, back() { VLTA.back(G.mst); }, draw() { VLTA.draw(G.mst); }, drawTop() { VLTA.top(G.mst); }, hud() { VLTA.hud(G.mst); },
};
const vltFx = (k, o) => { if (typeof vltShow === 'function') vltShow(k, o); };
