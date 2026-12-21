/* Pip & Bo - 33-2 Flash Flood Climb (rebuilt Dec 2026): a wall of water comes down the canyon and does not stop rising.
   One long way up on a big map, the same jobs all the way: Pip throws a grappling hook (action, aimed for you), Bo kicks and
   cranks (action). Whatever stands in the water is swept off and comes back beside the other one; the flood is always close.

   Parts (st.part): 1 the Dry Wash, 2 Red Rock (ledges, a boulder, crumbling shelves, a swing), 3 the Chimney (an old barn
   roof floats up it on the flood), 4 the Old Mine (a lift: Bo cranks, Pip clears the beams), 5 the Trestle (it falls down
   behind them), 6 the Geyser (a tub shot up a shaft; both lean to steer it), 7 the Dam (it goes, piece by piece) and a
   helicopter to catch. Heights are h = tiles above the canyon floor: FF.y(h) is that height in px, FF.row(h) the map row
   whose top it is. Pictures: flood-art.js (FLOOD). Computer partner: js/cpu/levels/world33/flash-flood-climb.js. */
'use strict';

const FF = {
  F: 162, cols: 246, rows: 174, y: h => (162 - h) * T, row: h => 162 - h,
  rope: { x: 82 * T - 13, foot: 0, top: 8 },          // the first climb
  sw: [{ x: 78, h: 31.2, L: 286 }, { x: 208.5, h: 132.2, L: 286 }], // the two swings: ring (tiles), length in px
  crumbs: [[111.5, 12.7], [106, 15.3], [110, 17.9], [104.5, 20.5]],
  beams: [52, 58.5, 65], jets: [[50, 1], [55.4, -1], [61.8, 1], [68, -1]],
  lift: { x: 97 * T + 4, w: 9 * T - 8, h0: 44, h1: 72 },
  tr: [106, 149], trGaps: [[118, 120], [131, 133]],
  tub: { x: 159 * T, w: 6 * T }, juts: [[154, 84, 8], [163, 95, 8], [154, 106, 8], [163, 116, 8]],
  dam: [177, 226], gap2: [203, 213], heli: { x: 230.4, h: 134.6 },
  cps: [[9, 0], [87, 8], [90, 23], [62, 23], [77, 44], [100, 44], [108, 72], [152, 72], [180, 124], [195, 124], [216, 124]],
};
const FF_LAND = Land.make(FF.cols, FF.rows, m => {
  const f = (x0, x1, h0, h1, ch) => m.fill(x0, FF.row(h1), x1 - x0 + 1, h1 - h0, ch), cut = (x0, x1, h0, h1) => m.clear(x0, FF.row(h1), x1 - x0 + 1, h1 - h0), back = (x0, x1, h0, h1, ch) => m.wall(x0, FF.row(h1), x1 - x0 + 1, h1 - h0, ch), F = FF.row(0);
  m.ground(0, FF.cols - 1, F); f(18, 20, 0, 1); f(33, 34, 0, 1); f(51, 54, 0, 1); f(66, 67, 0, 1);
  // the arch over the wash and the shelf that sticks out of it
  f(36, 57, 9, 50); f(58, 71, 19, 23); back(36, 57, 0, 9, 'c');
  // the mountain, with the red alcove, the chimney's other wall, the mine, the great cave and the geyser's shaft cut into it
  f(82, 176, 0, 124); f(69, 83, 33, 44); cut(82, 130, 8, 33); cut(109, 115, 0, 8); f(110, 114, 3, 5); f(116, 130, 8, 10); f(84, 99, 20, 23);
  back(82, 130, 8, 33, 'c'); back(109, 115, 0, 8, 'c');
  cut(82, 96, 44, 50); cut(97, 105, 41, 80); cut(106, 153, 66, 86); cut(116, 144, 86, 89); back(82, 96, 44, 50, 'k'); back(97, 105, 41, 80, 'k'); back(106, 153, 66, 89, 'k');
  f(106, 149, 71, 72, '%'); for (const [a, b] of FF.trGaps) cut(a, b, 71, 72); f(150, 155, 66, 72);
  cut(154, 170, 72, 124); cut(156, 168, 60, 72); back(154, 170, 60, 122, 'c'); for (const [x, h, w] of FF.juts) f(x, x + w - 1, h, h + 2);
  // the dam's crest, and the valley it holds back
  for (let r = 0; r < FF.rows; r++) m.fill(177, r, FF.cols - 177, 1, '.'); f(177, FF.dam[1], 122, 124, '%'); cut(FF.gap2[0], FF.gap2[1], 122, 124);
  m.put(9, F - 1, '1'); m.put(11, F - 1, '2');
});
// red rock, and the walls behind it (js/terrain.js loads after the levels, so this waits for the first setup)
FF.rock = () => {
  TERRAINS.canyon = { body: 'rock', col: '#b8603f', col2: '#8d4230', deep: '#35171f', stone: '#dd8f5e', top: 'sand', grass: '#eeb27a', grass2: '#c87a4c', flowers: [], under: 'roots' };
  TERRAINS.canyonback = { body: 'rock', col: '#7c3f35', col2: '#5f2c2b', deep: '#2a1420', stone: '#9a5744', top: 'none', grass: '#8a4a3a', grass2: '#6a3430', flowers: [], under: '' };
  TERRAINS.mineback = { body: 'rock', col: '#4b3542', col2: '#382634', deep: '#171020', stone: '#6a4b55', top: 'none', grass: '#5a4048', grass2: '#46303a', flowers: [], under: '' };
  TERRAIN_BACKS.c = 'canyonback'; TERRAIN_BACKS.k = 'mineback';
};

// the gear: Pip in a yellow life vest and a climber's helmet, Bo in a green poncho and a miner's helmet with a lamp
defineOutfit('w33flood', {
  pip: [['lifevest', { col: '#ffd447' }], ['w33rope', { col: '#fff0b8' }], ['helmet', { col: '#f4f1e4', stripe: '#3f9e8c' }]],
  bo: [['shirt', { col: '#4f9e58' }], ['belt', { col: '#5b3a24' }], ['hardhat', { col: '#e9ddb8', lamp: true }]],
});
PICKUP_ART.gauge = (c, t) => { c.save(); c.rotate(Math.sin((t || 0) * 2.2) * 0.12); c.fillStyle = 'rgba(30,20,40,0.35)'; rrOn(c, -5.6, -11, 12.4, 23, 5); c.fill(); c.fillStyle = '#e8f6f4'; rrOn(c, -5.6, -11.6, 11.2, 22, 4.6); c.fill(); c.fillStyle = '#2f9fc4'; rrOn(c, -3.8, -2, 7.6, 11, 3); c.fill(); c.fillStyle = '#7fe0f0'; c.fillRect(-3.8, -2.6, 7.6, 2.2); c.fillStyle = '#ffb03a'; rrOn(c, -7, -13.4, 14, 4.6, 2); c.fill(); c.strokeStyle = 'rgba(40,60,80,0.65)'; c.lineWidth = 1; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(1, -6 + i * 3.6); c.lineTo(3.8, -6 + i * 3.6); c.stroke(); } c.fillStyle = 'rgba(255,255,255,0.85)'; c.fillRect(-3.6, -8, 1.6, 14); c.restore(); };

Object.assign(Sfx.extra, {
  ffHook() { this.noise(0.12, { f: 1200, to: 3000, vol: 0.07 }); this.tone(520, 0.12, 'triangle', 0.04, 900); },
  ffClink() { this.tone(1900, 0.07, 'square', 0.022, 1500); this.tone(2600, 0.14, 'triangle', 0.045, 2200, 0.03); },
  ffKick() { this.noise(0.12, { f: 500, to: 160, vol: 0.13 }); this.tone(130, 0.12, 'square', 0.05, 70); },
  ffBreak() { this.noise(0.3, { f: 1500, to: 260, vol: 0.14 }); for (let i = 0; i < 3; i++) this.tone(300 - i * 60, 0.09, 'square', 0.035, 120, i * 0.05); },
  ffRoar(p) { const k = p || 1; this.noise(1.1, { f: 300, to: 460, vol: 0.085 * k }); this.tone(52, 1, 'sine', 0.05 * k, 44); },
  ffWave() { this.noise(1.6, { f: 200, to: 1500, vol: 0.15 }); this.tone(60, 1.5, 'sawtooth', 0.05, 38); },
  ffRumble() { this.noise(0.7, { f: 160, to: 80, vol: 0.13 }); this.tone(44, 0.6, 'sine', 0.07, 34); },
  ffCreak() { this.tone(170, 0.28, 'sawtooth', 0.03, 120); this.tone(120, 0.3, 'square', 0.018, 150, 0.08); },
  ffCrank() { this.tone(420, 0.04, 'square', 0.03, 300); },
  ffJet() { this.noise(0.8, { f: 2200, to: 900, vol: 0.09 }); },
  ffGeyser() { this.noise(2.2, { f: 240, to: 2600, vol: 0.17 }); this.tone(70, 1.8, 'sawtooth', 0.06, 200); },
  ffChop() { this.noise(0.06, { f: 240, to: 120, vol: 0.07 }); },
  ffGoat(p) { const k = p || 1; for (let i = 0; i < 5; i++) this.tone((420 + (i & 1) * 50) * k, 0.07, 'sawtooth', 0.04, 380 * k, i * 0.065); },
  ffDam() { this.noise(2.6, { f: 140, to: 900, vol: 0.2 }); this.tone(40, 2.4, 'sawtooth', 0.09, 26); },
});

MODES.floodclimb = {
  medals: { bronze: 'Catch the helicopter', goals: [{ key: 'time', gold: 190, silver: 300 }, { key: 'gauges', gold: 40, silver: 24, more: true, word: 'rain gauge' }, { key: 'falls', gold: 3, silver: 9, word: 'fall' }] },
  medalValues() { return { gauges: Pickups.got }; },
  stats() { return [['Rain gauges', Pickups.got + ' of ' + Pickups.total]]; },

  setup(st) {
    FF.rock();
    Object.assign(st, {
      part: 0, cp: 0, hookT: 0, kickT: 0, swing: 0, throwT: 0, shot: null, on: { rope: false, sw: [false, false], heli: false }, up: [null, null], sw: [null, null], offT: [0, 0], ropeA: [0, 0],
      W: { mode: 'wait', front: -900, y: FF.y(2.2), v: 0, t: 0, roar: 0, waves: [] }, blocks: [], rolls: [], rocks: [], chunks: [], rockT: 1.2, crank: 0, beams: FF.beams.map((h, i) => ({ i, h, hp: 1, fall: 0 })), jetOn: [],
      gey: { on: false, t: 0, v: 0, tilt: 0, bump: 0, done: false }, tr: { on: false, x: 0 }, dam: { on: false, x: 0, t: 0, down: {} }, heli: { x: FF.heli.x * T, y: FF.y(FF.heli.h), t: 0, a: 0 }, win: 0, told: {}, lightning: { t: 9, next: 4, x: 0.6, seed: 3 },
    });
    const block = (kind, x, h, w, hh, hp) => { const b = { kind, x, h, w, hh, hp, max: hp, hit: 0, n: st.blocks.length }; st.blocks.push(b); this.block(b, '%'); return b; };
    block('fence', 25, 0, 1, 4, 3); block('boulder', 104, 8, 3, 3, 3); block('boards', 85, 44, 1, 6, 3); block('cart', 125, 72, 2, 2, 2); block('truck', 190, 124, 3, 3, 4);
    st.crumbs = FF.crumbs.map(([x, h], i) => Movers.add({ kind: 'crumb', x: x * T - 48, y: FF.y(h), w: 96, h: 14, home: FF.y(h), i, t: 0, gone: 0 }));
    st.roof = Movers.add({ kind: 'roof', x: 59.6 * T, y: FF.y(23) - 16, w: 7 * T, h: 14 });
    st.lift = Movers.add({ kind: 'lift', x: FF.lift.x, y: FF.y(44), w: FF.lift.w, h: 12, stop: 0 });
    st.tub = Movers.add({ kind: 'tub', x: FF.tub.x, y: FF.y(72), w: FF.tub.w, h: 14, vx: 0 });
    const P = (n, x0, h0, x1, h1, up = 0) => Pickups.line('gauge', n, x0 * T, FF.y(h0) - 18, x1 * T, FF.y(h1) - 18, up);
    P(3, 15, 1, 23, 1, 40); P(3, 31, 0.4, 36, 0.4, 46); P(3, 43, 0, 47, 0); P(3, 63, 1, 70, 1, 40); P(3, 81.6, 2.6, 81.6, 6.4); P(2, 94, 8, 98, 8); P(2, 112.5, 10, 112.5, 10); P(3, 119, 10, 126, 10); for (const [x, h] of FF.crumbs) P(1, x, h + 0.5, x, h + 0.5);
    P(3, 75, 23.5, 81, 23.5, -40); P(4, 63, 28, 63, 40); P(2, 74, 44, 78, 44); P(2, 90, 44, 93, 44); P(4, 101.5, 49, 101.5, 68); P(3, 117.5, 72.6, 121.5, 72.6, 50); P(3, 130.5, 72.6, 134.5, 72.6, 50); P(3, 141, 72, 146, 72);
    P(3, 167, 84, 167, 89); P(3, 157.6, 95, 157.6, 100); P(3, 167, 106, 167, 110); P(2, 157.6, 117, 157.6, 120); P(3, 183, 124, 187, 124); P(3, 198, 124, 201, 124); P(3, 205.5, 124.5, 211, 124.5, -40); P(2, 218, 124, 221, 124);
    this.dress(st);
  },
  block(b, ch) { const L = G.level; for (let j = 0; j < b.hh; j++) for (let i = 0; i < b.w; i++) L.grid[FF.row(b.h + b.hh) + j][b.x + i] = ch; },
  dress() {},

  // ---------- small helpers
  mid: p => [p.x + p.w / 2, p.y + p.h / 2],
  say(st, k, secs = 9e9) { if (st.told[k] > G.time) return false; st.told[k] = G.time + secs; return true; },
  hOf: p => (FF.F * T - (p.y + p.h)) / T,             // how high a hero's feet are, in tiles
  // the water's surface at x (in the first part it has a front, with a breaker on it)
  surf(st, x) { const w = st.W; if (w.mode === 'wait') return 1e9; if (w.mode === 'front') return x > w.front ? 1e9 : w.y - 78 * Math.exp(-(w.front - x) / 150); return w.y; },
  // what the hook can go for right now
  targets(st) {
    const out = [], o = st.on, W = st.W; if (!o.rope) out.push({ k: 'rope', x: 82 * T + 26, y: FF.y(8) - 40, r: 470 }); FF.sw.forEach((s, i) => { if (!o.sw[i]) out.push({ k: 'sw', i, x: s.x * T, y: FF.y(s.h), r: 430 }); });
    for (const b of st.beams) if (b.hp > 0 && st.lift.y - FF.y(b.h) < 330) out.push({ k: 'beam', b, x: FF.lift.x + FF.lift.w * (b.i & 1 ? 0.68 : 0.34), y: FF.y(b.h) + 10, r: 420 });
    if (!o.heli && st.part >= 7) out.push({ k: 'heli', x: st.heli.x - 8, y: st.heli.y + 52, r: 480 }); void W; return out;
  },
  aim(st, p) { const [x, y] = this.mid(p); let b = null, bd = 1e9; for (const q of this.targets(st)) { const d = Math.hypot(q.x - x, q.y - y); if (d < q.r && d < bd) { bd = d; b = q; } } return b; },
  throwHook(st, p) {
    const [x, y] = this.mid(p), q = this.aim(st, p); st.hookT = 0.55; st.throwT = 0.25; Sfx.play('ffHook'); if (q) p.face = q.x < x ? -1 : 1;
    const tx = q ? q.x : x + p.face * 190, ty = q ? q.y : y - 130; st.shot = { x0: x, y0: y - 6, x1: tx, y1: ty, t: 0, d: clamp(Math.hypot(tx - x, ty - y) / 1500, 0.12, 0.3), q, back: 0 };
  },
  hooked(st, q) {
    Sfx.play('ffClink'); FX.sparks(q.x, q.y, 14, '#ffe08a'); FX.ring(q.x, q.y, 26, '#fff0b8', 4); if (q.k === 'rope') st.on.rope = true;
    if (q.k === 'sw') { st.on.sw[q.i] = true; st.ropeA[q.i] = 0; }
    if (q.k === 'beam') { q.b.hp = 0; q.b.fall = 0.01; Sfx.play('ffBreak'); FX.shards(q.x, q.y, 22, ['#a8703f', '#6b4630', '#d9a46a'], 340); FX.dust(q.x, q.y, 0, 10); fxShake(0.2); hitStop(0.04); FX.word('Clear!', q.x, q.y - 20, '#ffe08a', 22); }
    if (q.k === 'heli') { st.on.heli = true; Sfx.play('roundWin'); HUD.say('Jump for the ladder!', 3); }
  },
  kick(st, p) {
    st.kickT = 0.3; st.swing = 0.24; Sfx.play('whoosh'); const x = p.x + p.w / 2 + p.face * 24, y = p.y + p.h / 2;
    for (const b of st.blocks) if (b.hp > 0 && x > b.x * T - 10 && x < (b.x + b.w) * T + 10 && y > FF.y(b.h + b.hh) - 6 && y < FF.y(b.h) + 4) {
      b.hp--; b.hit = 0.16; hitStop(b.hp ? 0.04 : 0.08); fxShake(b.hp ? 0.14 : 0.32); Sfx.play('ffKick'); const col = b.kind === 'boulder' ? ['#dd8f5e', '#b8603f', '#8d4230'] : b.kind === 'truck' ? ['#ffd447', '#d8dce0', '#59616c'] : ['#a8703f', '#6b4630', '#d9a46a']; FX.hit(x, y, { k: 0.7, col: col[0] }); FX.shards(x, y, 9, col, 260);
      if (b.hp <= 0) this.smash(st, b, col); return true;
    }
    return false;
  },
  smash(st, b, col) {
    const cx = (b.x + b.w / 2) * T, cy = FF.y(b.h + b.hh / 2); this.block(b, '.'); Sfx.play('ffBreak'); Cam.punch(0.05); FX.shards(cx, cy, 26, col, 420); FX.dust(cx, FF.y(b.h), 1, 14);
    if (b.kind === 'boulder') { st.rolls.push({ kind: 'boulder', x: cx, y: cy, vx: 190, vy: 0, a: 0, r: 45, stop: 112.5 * T, land: FF.y(8) + 45 }); FX.word('Heave!', cx, cy - 60, '#ffe08a', 26); }
    if (b.kind === 'cart') { st.rolls.push({ kind: 'cart', x: cx, y: FF.y(72) - 26, vx: 330, vy: 0, a: 0, r: 26 }); }
    if (b.kind === 'truck') { st.rolls.push({ kind: 'truck', x: cx, y: FF.y(124) - 40, vx: 150, vy: -330, a: 0, r: 40, free: true }); FX.word('Off you go!', cx, cy - 70, '#ffe08a', 26); }
  },
  bump(p, dir, v) { if (p.stun > 0 || (p.safeT || 0) > G.time) return; p.vx = dir * v; p.vy = -260; p.jumping = false; p.knockT = 0.3; p.stun = 0.5; p.safeT = G.time + 1.2; FX.hit(p.x + p.w / 2, p.y + p.h / 2, { k: 0.9, col: '#fff0d8' }); hitStop(0.05); Sfx.play('bonk'); },

  // ---------- ropes: hold jump beside one to climb it; swinging ropes are caught in passing and left with a jump
  climb(st, p, dt) {
    const k = p.id, r = FF.rope; st.up[k] = null; if (!p.alive || p.stun > 0 || !st.on.rope) return; const feet = p.y + p.h, ty = FF.y(r.top), cx = p.x + p.w / 2;
    if (Math.abs(cx - r.x) < 26 && feet > ty - 2 && feet < FF.y(r.foot) + 4 && p.input.jump && (!p.grounded || p.vy <= 0)) {
      p.jumping = false; p.vx = 0; p.x += clamp(r.x - 12 - p.x - p.w / 2 + 6, -120 * dt, 120 * dt); p.vy = -190 - PHYS.g * dt; st.up[k] = 'rope'; if (feet < ty + 7) { p.y = ty - p.h - 1; p.x = 82 * T - p.w + 6; p.vy = -190; p.vx = 170; }
    }
  },
  tip(st, i, d) { const s = FF.sw[i], a = st.ropeA[i]; return [s.x * T + Math.sin(a) * d, FF.y(s.h) + Math.cos(a) * d]; },
  hang(st, p, dt) {
    const k = p.id, s = st.sw[k]; st.offT[k] -= dt; if (!p.alive) { st.sw[k] = null; return; }
    const cx = p.x + p.w / 2, cy = p.y + 4, o = st.sw[1 - k];
    if (!s) {
      if (st.offT[k] > 0 || p.stun > 0.1) return;
      for (let i = 0; i < 2; i++) if (st.on.sw[i]) for (const d of [FF.sw[i].L - 6, FF.sw[i].L - 42]) { const [x, y] = this.tip(st, i, d); if (Math.hypot(x - cx, y - cy) < 25 && !(o && o.i === i && Math.abs(o.d - d) < 20)) { st.sw[k] = { i, d }; p.pendingJump = false; Sfx.play('ffCreak'); FX.dust(cx, cy, 0, 4); return; } }
      if (st.on.heli) { const x = st.heli.x - 8, y0 = st.heli.y + 60; if (Math.abs(x - cx) < 26 && cy > y0 && cy < y0 + 240) { st.sw[k] = { i: 9, d: o && o.i === 9 && Math.abs(o.d - (cy - y0)) < 44 ? (o.d > 120 ? o.d - 50 : o.d + 50) : clamp(cy - y0, 40, 220) }; p.pendingJump = false; Sfx.play('ffClink'); FX.word('Got it!', x, cy - 30, '#ffe08a', 24); } }
      return;
    }
    p.stun = 0.02; p.jumping = false; p.grounded = false;
    if (s.i === 9) { p.x = st.heli.x - 8 - p.w / 2; p.y = st.heli.y + 60 + s.d; p.vx = 0; p.vy = -PHYS.g * dt; return; }
    const [x, y] = this.tip(st, s.i, s.d), wx = p.x, w = st.ropeV[s.i]; p.x = x - p.w / 2; p.y = y - 4; p.vx = 0; p.vy = -PHYS.g * dt; if (Math.abs(p.x - wx) > 0.2) p.face = p.x > wx ? 1 : -1;
    if (p.pendingJump) { p.pendingJump = false; st.sw[k] = null; st.offT[k] = 0.7; p.stun = 0; const a = st.ropeA[s.i]; p.vx = clamp(w * s.d * Math.cos(a) * 1.15, -330, 330); p.vy = -430; p.y -= 2; p.carryVx = p.vx; Sfx.play('jump', k); FX.dust(cx, cy, 0, 4); }
  },

  pre(dt) {
    const st = G.mst, ps = G.players, [pip, bo] = ps; st.heli.t += dt;
    // the hanging ropes swing by themselves, steadily
    st.ropeV = [0, 0]; for (let i = 0; i < 2; i++) if (st.on.sw[i]) { st['ph' + i] = (st['ph' + i] || 0) + dt; const u = st['ph' + i], A = 0.74 * Math.min(1, u / 1.4); st.ropeV[i] = A * 2.35 * Math.cos(u * 2.35); st.ropeA[i] = A * Math.sin(u * 2.35); }
    for (const p of ps) { this.climb(st, p, dt); this.hang(st, p, dt); }
    if (pip.pendingAct) { pip.pendingAct = false; if (pip.alive && st.hookT <= 0 && !(pip.stun > 0.1)) this.throwHook(st, pip); }
    if (bo.pendingAct) { bo.pendingAct = false; if (bo.alive && st.kickT <= 0 && !(bo.stun > 0.1) && !st.canCrank) this.kick(st, bo); }
    this.movers(st, dt);
  },

  // ---------- what moves: crumbling shelves, the barn roof, the lift, the tub
  movers(st, dt) {
    const ps = G.players, live = ps.filter(p => p.alive), W = st.W;
    for (const m of st.crumbs) {
      if (m.gone > 0) { m.gone -= dt; m.fallV = (m.fallV || 0) + 1500 * dt; m.fy = (m.fy || 0) + m.fallV * dt; if (m.gone <= 0) { m.off = false; m.t = 0; m.fy = 0; m.fallV = 0; m.grow = 0; } continue; }
      m.grow = Math.min(1, (m.grow === undefined ? 1 : m.grow) + dt * 4); if (m.on[0] || m.on[1] || m.t > 0) { if (!m.t) Sfx.play('ffCreak'); m.t += dt; if (Math.random() < dt * 16) FX.dust(m.x + Math.random() * m.w, m.y + 14, 0, 1); if (m.t > 1.15) { m.gone = 2; m.off = true; Sfx.play('ffBreak'); FX.shards(m.x + m.w / 2, m.y + 8, 12, ['#dd8f5e', '#b8603f', '#8d4230'], 200); } }
    }
    // the roof: stands on the shelf until both are on it and the flood comes for it
    const r = st.roof, both = m => ps.every((p, k) => !p.alive || m.on[k]) && (m.on[0] || m.on[1]);
    if (st.roofGo) { const y = Math.min(r.y, W.y - 12); if (y !== r.y) Movers.to(r, 59.6 * T + (FF.y(23) - y) * 0.095 + Math.sin((FF.y(23) - y) / 100.27) * 22, Math.max(y, FF.y(44) - 2)); } else if (both(r)) { st.roofGo = true; Sfx.play('ffWave'); fxShake(0.3); HUD.chapter('Hold On!', 'The flood is your lift'); st.part = Math.max(st.part, 3); }
    // the lift: Bo at the crank, both aboard; a beam in the way stops it
    const l = st.lift, bo = ps[1], near = l.on[1] && Math.abs(bo.x + bo.w / 2 - (l.x + 46)) < 44, top = FF.y(FF.lift.h1); st.canCrank = near && l.y > top + 0.5; const beam = st.beams.find(b => b.hp > 0 && l.y - FF.y(b.h) < 66 && l.y > FF.y(b.h)), on = both(l), turning = st.canCrank && bo.input.act && on && !beam;
    l.stop = Math.max(0, l.stop - dt); if (turning) { const y = Math.max(top, l.y - 78 * dt); Movers.to(l, l.x, y); st.crank += dt * 7; if ((st.crank % 1.6) < dt * 7) Sfx.play('ffCrank'); if (y <= top) { Sfx.play('room'); fxShake(0.1); } } else { Movers.to(l, l.x, l.y); if (st.canCrank && bo.input.act && beam && l.stop <= 0) { l.stop = 0.5; Sfx.play('ffKick'); fxShake(0.12); FX.dust(l.x + l.w / 2, l.y - 60, 0, 6); } }
    st.cranking = turning;
    // the tub on the geyser: it goes where the two of them lean
    const t = st.tub, g = st.gey; if (!g.on && !g.done && both(t) && live.every(p => p.grounded)) { g.on = true; g.t = 0; Sfx.play('ffRumble'); HUD.chapter('The Geyser', 'Lean together to steer'); st.part = Math.max(st.part, 6); }
    if (g.on) {
      g.t += dt; const was = g.t - dt; if (g.t < 1.15) { fxShake(0.08); if (Math.random() < dt * 30) FX.splash(t.x + Math.random() * t.w, t.y + 16, 0.4); } else {
        if (was < 1.15) { Sfx.play('ffGeyser'); fxShake(0.7); Cam.punch(0.08); FX.splash(t.x + 20, t.y + 16, 2.6); FX.splash(t.x + t.w - 20, t.y + 16, 2.6); }
        g.v = Math.min(150, g.v + 320 * dt); let lean = 0, n = 0; for (const p of live) if (t.on[p.id]) { lean += (p.x + p.w / 2 - t.x - t.w / 2) / 56; n++; } lean = n ? clamp(lean / n, -1.15, 1.15) : 0; if (Math.abs(lean) < 0.12) lean = 0; g.tilt += (lean - g.tilt) * Math.min(1, dt * 5); g.vx = (g.vx || 0) + (lean * 175 - (g.vx || 0)) * Math.min(1, dt * 3.4); g.bump = Math.max(0, g.bump - dt);
        const hit = (x, y) => { for (let X = x + 3; X < x + t.w; X += 14) for (let Y = y - 44; Y < y + 16; Y += 14) if (tile(Math.floor(X / T), Math.floor(Y / T)) === '#') return X; return 0; };
        let ny = t.y - g.v * dt, nx = clamp(t.x + g.vx * dt, 154 * T + 4, 171 * T - t.w - 4); const h = hit(t.x, ny); if (h) { ny = t.y; if (g.bump <= 0) { g.bump = 0.6; fxShake(0.35); Sfx.play('ffKick'); FX.sparks(h, t.y - 44, 16, '#ffe08a'); FX.shards(h, t.y - 40, 10, ['#dd8f5e', '#8d4230'], 260); } g.v = 20; const free = h < 162 * T ? 1 : -1; nx = t.x + free * 64 * dt; } if (hit(nx, ny)) { nx = t.x; g.vx = 0; }
        Movers.to(t, nx, ny); if (t.y <= FF.y(122.6)) this.burst(st);
      }
    } else if (!g.done) Movers.to(t, t.x, FF.y(72) + Math.sin(G.time * 2) * 1.5);
  },
  // out of the top of the mountain, in slow motion, and down on the dam
  burst(st) {
    const g = st.gey, t = st.tub; g.on = false; g.done = true; g.out = 0; t.off = true; g.fx = t.x; g.fy = t.y; g.fvx = -120; g.fvy = -560; Sfx.play('ffGeyser'); Sfx.play('ffBreak'); fxShake(0.8); Cam.punch(0.1); Lumen.flash('#eafcff', 0.45); for (let i = 0; i < 7; i++) FX.splash((156 + i * 2.3) * T, FF.y(124), 3);
    st.fly = 0.01; G.players.forEach((p, k) => { if (!p.alive) return; p.vx = (174 * T + k * 40 - p.x) / 1.02; p.vy = -1010; p.jumping = false; p.knockT = 0; p.stun = 1.12; p.carryVx = p.vx; p.grounded = false; p.onMover = null; p.offT = 0.1; p.coyote = 0; }); st.cp = 8; st.part = 7; st.W.y = FF.y(100); st.W.mode = 'valley';
  },

  // ---------- the flood
  flood(st, dt) {
    const W = st.W, ps = G.players, live = ps.filter(p => p.alive), low = live.length ? Math.max(...live.map(p => p.y + p.h)) : FF.y(FF.cps[st.cp][1]), tail = live.length ? Math.min(...live.map(p => p.x)) : FF.cps[st.cp][0] * T; W.t += dt; W.roar -= dt;
    if (W.mode === 'wait') { if (W.t > 2.6 || ps.some(p => p.x > 15 * T)) { W.mode = 'front'; W.front = Math.min(-60, tail - 640); W.t = 0; Sfx.play('ffWave'); fxShake(0.35); HUD.chapter('Flash Flood!', 'Run!'); st.part = 1; } return; }
    if (W.roar <= 0) { W.roar = 1; const d = W.mode === 'front' ? tail - W.front : W.y - low; Sfx.play('ffRoar', clamp(1.3 - d / 520, 0.35, 1.3)); }
    if (W.mode === 'front') { const d = tail - W.front; W.front += clamp(150 + (d - 190) * 0.6, 120, 330) * dt; if (Math.random() < dt * 26) FX.splash(W.front - 10, this.surf(st, W.front - 8) + 10, 0.8, '#e9f4ee'); if (W.front > 84 * T) { W.mode = 'rise'; W.v = 0; W.y = FF.y(2.2); Sfx.play('ffWave'); fxShake(0.4); FX.splash(81 * T, FF.y(4), 3.4, '#e9f4ee'); FX.splash(78 * T, FF.y(3), 2.6, '#e9f4ee'); } return; }
    if (W.mode === 'valley') return;
    // rising: quick while it is far below the lower one of them, slow when it is close
    let cap = -1e9; if (!st.roofGo && st.cp >= 3) cap = FF.y(23) + 8; if (st.roofGo && st.cp < 5) cap = FF.y(44) + 12; if (st.lift.y <= FF.y(72) + 1) cap = FF.y(69); if (st.gey.on) cap = st.tub.y + 22;
    let v = clamp((W.y - low - 165) * 0.6, 17, 300); if (st.roofGo && W.y > FF.y(44) + 14) v = W.y > st.roof.y + 24 ? 340 : 112; if (st.gey.on) v = 900; W.v += (v - W.v) * Math.min(1, dt * 3); W.y = Math.max(W.y - W.v * dt, cap); if (W.y <= cap) W.v = 0;
  },
  cpNow(st) {
    const ps = G.players, c = i => { if (st.cp < i) st.cp = i; }; for (const p of ps) if (p.alive && !st.cp) st.far = Math.max(st.far || 0, p.x / T); const any = f => ps.some(p => p.alive && (p.grounded || p.onMover) && f(p.x / T, this.hOf(p)));
    if (any((x, h) => x > 82 && x < 100 && h > 7.9 && h < 9)) { c(1); st.part = Math.max(st.part, 2); } if (any((x, h) => x > 83 && x < 98 && h > 22.9 && h < 24)) c(2); if (any((x, h) => x > 57 && x < 72 && h > 22.9 && h < 25)) c(3); if (any((x, h) => x > 68 && x < 97 && h > 43.9 && h < 46)) c(4); if (st.lift.on[0] && st.lift.on[1]) { c(5); st.part = Math.max(st.part, 4); }
    if (any((x, h) => x > 105.5 && x < 116 && h > 71.9)) c(6); if (any((x, h) => x > 149.5 && x < 156 && h > 71.9 && h < 74)) c(7); if (st.part >= 7) { if (any((x, h) => x > 193.5 && h > 123)) c(9); if (any((x, h) => x > 213.8 && h > 123)) c(10); }
  },
  washAt: st => [9, 28, 57, 72].filter(c => c <= (st.far || 0) + 0.5).pop() || 9,
  // where a hero who was swept off comes back
  spot(st, p) {
    const o = other(p), k = p.id, c = FF.cps[st.cp], at = (x, y) => ({ x, y }); if (o.alive && st.sw[1 - k] && st.sw[1 - k].i === 9) return at(st.heli.x - 20, st.heli.y + 90);
    if (st.cp >= 5 && st.cp < 6 && st.lift.y > FF.y(72)) return at(st.lift.x + (k ? 40 : 130), st.lift.y - 40); if (st.gey.on) return at(st.tub.x + (k ? 110 : 50), st.tub.y - 40); if (st.roofGo && st.cp < 4) return at(st.roof.x + (k ? 120 : 60), st.roof.y - 40);
    if (o.alive && (o.grounded || o.onMover) && !(o.onMover && o.onMover.kind === 'crumb')) { const x = o.x + (k ? 6 : -6); if (o.onMover || tile(Math.floor((x + 11) / T), Math.floor((o.y + o.h + 4) / T)) !== '.') return at(x, o.y - 26); }
    if (st.cp === 6 && st.tr.on) { let x = Math.max(108, Math.ceil(st.tr.x / T) + 4, o.alive ? Math.floor(o.x / T) : 0); while (x < 152 && G.level.grid[FF.row(72)][x] === '.') x++; return at(x * T + 4, FF.y(72) - (G.level.grid[FF.row(73)][x] === '%' ? 90 : 30)); }
    if (st.part >= 7) { let x = c[0]; const f = st.dam.x / T; while (x < f + 5 && x < FF.dam[1] - 1) x++; if (x >= 202 && x <= 213) x = 215; return at(Math.min(x, FF.dam[1] - 1) * T + k * 20, FF.y(124) - 30); }
    return at((st.cp ? c[0] : this.washAt(st)) * T + k * 24, FF.y(c[1]) - 30);
  },
  onKill(p) {
    const st = G.mst, o = other(p); st.sw[p.id] = null; if (st.up) st.up[p.id] = null; if (!o.alive) this.retry(st);
  },
  onRespawn(p) { p.safeT = G.time + 1; },
  // both gone at once: the water falls back a little, whatever fell down stands again
  retry(st) {
    const W = st.W, c = FF.cps[st.cp]; if (W.mode === 'front') W.front = this.washAt(st) * T - 640; else if (W.mode === 'rise') { W.y = Math.max(W.y, FF.y(st.cp === 5 ? 0 : c[1]) + 190); if (st.cp === 5) W.y = Math.max(W.y, st.lift.y + 190); W.v = 0; }
    if (st.gey.on) { Object.assign(st.gey, { on: false, t: 0, v: 0, vx: 0, tilt: 0 }); Movers.to(st.tub, FF.tub.x, FF.y(72)); W.y = FF.y(69); }
    if (st.cp === 6 && st.tr.on) { st.tr.on = false; for (let i = FF.tr[0]; i <= FF.tr[1]; i++) if (!FF.trGaps.some(g => i >= g[0] && i <= g[1])) G.level.grid[FF.row(72)][i] = '%'; }
    if (st.part >= 7) { st.dam.x = (c[0] - 5) * T; st.dam.t = -0.6; for (const s in st.dam.down) if (+s * 4 + FF.dam[0] >= c[0] - 5) { delete st.dam.down[s]; this.seg(+s, '%'); } }
  },
  seg(s, ch) { const L = G.level, c0 = FF.dam[0] + s * 4; for (let c = c0; c < Math.min(c0 + 4, FF.dam[1] + 1); c++) if (!(c >= FF.gap2[0] && c <= FF.gap2[1])) for (const r of [FF.row(124), FF.row(123)]) L.grid[r][c] = ch; },

  step(dt) {
    const st = G.mst, ps = G.players, L = G.level, W = st.W; st.hookT -= dt; st.kickT -= dt; st.swing = Math.max(0, st.swing - dt); st.throwT = Math.max(0, st.throwT - dt); for (const b of st.blocks) b.hit = Math.max(0, b.hit - dt); for (const b of st.beams) if (b.fall) b.fall += dt;
    if (st.fly) { st.fly += dt; if (isLive() && !G.manual) G.slow = st.fly < 1 ? 0.42 : 1; if (st.fly > 1.6) { st.fly = 0; if (!G.manual) G.slow = 1; } }
    if (st.shot) { const s = st.shot; s.t += dt; if (s.t >= s.d && !s.done) { s.done = true; if (s.q) { if (s.q.k !== 'beam' || s.q.b.hp > 0) this.hooked(st, s.q); } else Sfx.play('stomp'); } if (s.t > s.d + (s.q ? 0.05 : 0.22)) st.shot = null; }
    this.flood(st, dt); this.cpNow(st); Pickups.step();
    // swept away
    for (const p of ps) { if (!p.alive || (st.sw[p.id] && st.sw[p.id].i === 9)) continue; const y = st.part >= 7 && !st.fly && p.x < 171 * T ? FF.y(123) : this.surf(st, p.x + p.w / 2); if (p.y + p.h > y + 15) { FX.splash(p.x + p.w / 2, Math.min(y, p.y + p.h) + 6, 1.8, '#e9f4ee'); Sfx.play('splash'); kill(p); } }
    for (const p of ps) if (!p.alive) G.spawnPts[p.id] = this.spot(st, p);
    this.rollStep(st, dt); this.rockStep(st, dt); this.jets(st, dt); this.trestle(st, dt); this.damStep(st, dt); this.heliStep(st, dt); this.mood(st, dt); void L; void W;
  },
  rollStep(st, dt) {
    for (const b of st.rolls) {
      if (b.done) continue; b.x += b.vx * dt; b.a += b.vx * dt / b.r;
      if (b.kind === 'boulder') { if (b.x > 109 * T) { b.vy += 1500 * dt; b.y += b.vy * dt; b.vx = Math.max(60, b.vx - 60 * dt); } if (Math.random() < dt * 20) FX.dust(b.x, b.y + b.r, -1, 1); if (b.y > b.land) { b.done = true; b.y = b.land; b.x = b.stop; for (let c = 111; c <= 113; c++) for (let r = FF.row(8); r < FF.row(5); r++) G.level.grid[r][c] = '%'; Sfx.play('ffRumble'); Sfx.play('stomp'); fxShake(0.5); Cam.kick(0, 10); FX.dust(b.x, FF.y(8), 0, 20); FX.word('A stepping stone!', b.x, FF.y(12), '#ffe08a', 22); } }
      else if (b.kind === 'cart') { const c = Math.floor(b.x / T); if (b.y > FF.y(72) - 27 && c < 156 && !b.fall) { b.y = FF.y(72) - 26 - (FF.trGaps.some(g => c >= g[0] && c <= g[1]) ? 8 : 0); if (Math.random() < dt * 30) FX.sparks(b.x, FF.y(72), 2, '#ffd76a', 3.4, 0.5, 200); } if (b.x > 156.5 * T) { b.fall = true; b.vy += 1500 * dt; b.y += b.vy * dt; b.vx = 90; if (b.y > FF.y(69)) { b.done = true; b.gone = true; FX.splash(b.x, FF.y(69), 2.2); Sfx.play('splash'); } } }
      else { b.vy += 1100 * dt; b.y += b.vy * dt; if (b.y > st.W.y) { b.done = true; b.gone = true; FX.splash(b.x, st.W.y, 3); Sfx.play('splash'); } }
    }
  },
  // stones that come down the chimney while they float up it: dust first, then the stone
  rockStep(st, dt) {
    if (st.roofGo && st.roof.y > FF.y(41)) { st.rockT -= dt; if (st.rockT <= 0) { const p = G.players[Math.floor(G.time * 3) & 1], q = p.alive ? p : other(p); st.rockT = 1.15; st.rocks.push({ x: clamp(q.x + q.w / 2, 59.5 * T, 67.5 * T), y: Cam.view().y - 20, vy: 0, t: 0, a: 0 }); Sfx.play('ffCreak'); } }
    for (const b of st.rocks) { b.t += dt; if (b.t < 0.75) { b.y = Math.max(st.roof.y - 330, FF.y(50)); if (Math.random() < dt * 26) FX.dust(b.x + (Math.random() - 0.5) * 26, b.y, 0, 1); continue; } b.vy += 900 * dt; b.y += b.vy * dt; b.a += dt * 6; for (const p of G.players) if (p.alive && Math.hypot(p.x + p.w / 2 - b.x, p.y + p.h / 2 - b.y) < 29) { b.dead = true; this.bump(p, p.x + p.w / 2 < b.x ? -1 : 1, 150); } if (b.y > st.roof.y - 8) b.dead = true; if (b.dead) { FX.shards(b.x, b.y, 12, ['#dd8f5e', '#b8603f', '#8d4230'], 260); Sfx.play('stomp'); } } st.rocks = st.rocks.filter(b => !b.dead);
  },
  // water bursting through the walls of the lift shaft pushes whoever is in it
  jets(st, dt) {
    const l = st.lift; FF.jets.forEach(([h, d], i) => { const y = FF.y(h); if (!st.jetOn[i] && l.y < y + 120 && l.on.some(Boolean)) { st.jetOn[i] = 0.01; Sfx.play('ffJet'); Sfx.play('ffBreak'); fxShake(0.2); FX.shards((d > 0 ? 97 : 106) * T, y, 14, ['#6a4b55', '#4b3542'], 300); } if (!st.jetOn[i]) return; st.jetOn[i] += dt; if (st.jetOn[i] > 2.6) return; for (const p of G.players) if (p.alive && p.x > 96 * T && p.x < 106 * T && Math.abs(p.y + 13 - y - 6) < 24) { p.vx += d * 1500 * dt; if (Math.random() < dt * 20) FX.splash(p.x + 11, p.y + 13, 0.3); } });
  },
  trestle(st, dt) {
    const t = st.tr, ps = G.players, live = ps.filter(p => p.alive), L = G.level, r = FF.row(72); if (st.cp < 6 || st.cp > 7) return;
    if (!t.on) { if (st.cp === 6 && live.length && live.every(p => p.x > 110 * T && this.hOf(p) > 70)) { t.on = true; t.x = 105 * T; Sfx.play('ffBreak'); Sfx.play('ffRumble'); fxShake(0.4); HUD.chapter('Run!', 'The trestle is going'); st.part = Math.max(st.part, 5); } return; }
    if (t.x > 150 * T) return; const tail = live.length ? Math.min(...live.map(p => p.x)) : t.x, was = Math.floor(t.x / T); t.x += clamp(130 + (tail - t.x - 150) * 0.7, 90, 300) * dt; for (let c = was; c < Math.floor(t.x / T); c++) if (c >= FF.tr[0] && c <= FF.tr[1] && L.grid[r][c] === '%') { L.grid[r][c] = '.'; st.chunks.push({ kind: 'plank', x: (c + 0.5) * T, y: FF.y(72) + 6, vx: (hash(c, 3) % 60) - 30, vy: -40, a: 0, va: (hash(c, 5) % 7) - 3, t: 0, n: c }); if (c % 3 === 0) { Sfx.play('ffBreak'); fxShake(0.18); } const q = st.blocks.find(b => b.kind === 'cart' && b.hp > 0 && c >= b.x); if (q) { q.hp = 0; this.block(q, '.'); st.chunks.push({ kind: 'cart', x: q.x * T + 30, y: FF.y(72) - 26, vx: 20, vy: -60, a: 0, va: 1, t: 0, n: 0 }); } FX.dust((c + 0.5) * T, FF.y(72), 0, 4); }
  },
  // the dam goes: a crack runs along it behind them and every stretch it reaches slides away
  damStep(st, dt) {
    const d = st.dam, ps = G.players, live = ps.filter(p => p.alive); for (const c of st.chunks) { c.t += dt; c.vy += (c.kind === 'seg' ? 520 : 900) * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.va * dt; if (!c.wet && c.y > (st.part >= 7 ? st.W.y : FF.y(69))) { c.wet = true; FX.splash(c.x, st.part >= 7 ? st.W.y : FF.y(69), c.kind === 'seg' ? 4 : 0.8, '#e9f4ee'); } } st.chunks = st.chunks.filter(c => c.t < (c.kind === 'seg' ? 3 : 1.7));
    if (st.part < 7) return; if (!d.on) { if (live.some(p => p.x > 176 * T && p.grounded)) { d.on = true; d.x = 172 * T; d.t = -0.9; Sfx.play('ffDam'); fxShake(0.6); HUD.chapter('The dam is going!'); } return; }
    d.t += dt; if (d.t < 0) return; const tail = live.length ? Math.min(...live.map(p => p.x)) : d.x, end = st.win > 0 ? 9e9 : 216 * T; d.x = Math.min(end, d.x + (st.win > 0 ? 900 : clamp(120 + (tail - d.x - 210) * 0.65, 84, 330)) * dt);
    const s = Math.floor((d.x / T - FF.dam[0]) / 4); for (let i = 0; i <= Math.min(s, 12); i++) if (!d.down[i]) { d.down[i] = G.time || 0.01; this.seg(i, '.'); const x = (FF.dam[0] + i * 4 + 2) * T; if (!(FF.dam[0] + i * 4 >= 201 && FF.dam[0] + i * 4 <= 210)) st.chunks.push({ kind: 'seg', x, y: FF.y(124), vx: 14, vy: 30, a: 0, va: i & 1 ? 0.16 : -0.14, t: 0, n: i }); Sfx.play('ffRumble'); Sfx.play('ffBreak'); fxShake(0.38); FX.dust(x, FF.y(124), 0, 14, 'rgba(214,214,206,0.8)'); FX.shards(x, FF.y(124), 14, ['#c9c6ba', '#8f8d88', '#e9e6da'], 300); }
  },
  heliStep(st, dt) {
    const h = st.heli, a = st.sw[0], b = st.sw[1]; if (st.part < 7) return; if (Math.floor(h.t * 9) !== Math.floor((h.t - dt) * 9) && Math.abs(G.players[0].x - h.x) < 700) Sfx.play('ffChop');
    if (!st.win) { h.x = FF.heli.x * T + Math.sin(h.t * 0.9) * 10; h.y = FF.y(FF.heli.h) + Math.sin(h.t * 1.7) * 7; if (a && b && a.i === 9 && b.i === 9) { st.win = 0.01; Sfx.play('ffDam'); Sfx.play('roundWin'); fxShake(0.9); HUD.chapter('Up and away!'); } return; }
    st.win += dt; const k = Math.min(1, st.win / 1.4); h.x += 70 * k * dt; h.y -= 86 * k * dt; if (st.win > 4.2 && !st.over) { st.over = true; levelClear(); }
  },
  mood(st, dt) {
    const ps = G.players, W = st.W, pt = st.part; ps.forEach((p, k) => { p.pose = null; p.hands = null; const s = st.sw[k]; if (s) p.pose = 'hang'; else if (st.up[k]) p.pose = 'climb'; if (p.pose) p._poseT = undefined; const y = this.surf(st, p.x); p.mood = st.win ? 'happy' : st.fly || st.gey.on ? 'wow' : p.y + p.h > y - 130 || (W.mode === 'front' && p.x - W.front < 220) || pt === 5 || pt === 7 ? 'scared' : null; });
    // the camera: a glimpse of the water below, more room on the wild rides
    const c = Cam.cfg, live = ps.filter(p => p.alive); let z = 1.24, y = 0.5, look = 70; Cam.lead = null; if (!live.length) return; const mx = live.reduce((a, p) => a + p.x, 0) / live.length, low = Math.max(...live.map(p => p.y + p.h));
    if (W.mode === 'front') { z = 1.12; look = 40; Cam.lead = { x: Math.max(W.front - 30, mx - 520), y: FF.y(3) }; } else if (st.win) { z = 1; y = 0.5; Cam.lead = { x: st.heli.x - 330, y: FF.y(118) }; } else if (st.gey.on) { z = 1.12; y = 0.66; look = 0; Cam.lead = { x: 162 * T, y: st.tub.y - 330 }; } else if (st.fly) { z = 0.95; Cam.lead = { x: 176 * T, y: FF.y(124) }; } else if (pt >= 7) { z = 1.08; look = 110; y = 0.6; if (mx > 212 * T) Cam.lead = { x: st.heli.x + 40, y: st.heli.y - 30 }; }
    else if (st.roofGo && st.cp < 4) { z = 1.12; y = 0.62; Cam.lead = { x: 63.5 * T, y: st.roof.y - 270 }; } else if (st.cp === 5 && st.lift.y > FF.y(71.5)) { z = 1.16; y = 0.62; Cam.lead = { x: 101.5 * T, y: st.lift.y - 260 }; } else if (st.tr.on && st.cp === 6) { z = 1.12; look = 110; Cam.lead = { x: mx - 170, y: FF.y(72) }; } else if (W.mode === 'rise') Cam.lead = { x: mx, y: Math.min(W.y + 34, low + 250) };
    c.zoom += (z - c.zoom) * Math.min(1, dt * 1.6); c.y += (y - c.y) * Math.min(1, dt * 1.6); c.look += (look - c.look) * Math.min(1, dt * 2);
  },
};

STORMCHASE.defs.floodclimb = Object.assign({
  name: 'Flash Flood Climb', world: 32, kind: 'team', mode: 'floodclimb', recordName: 'Flash Flood Climb 2', big: true, outfit: 'w33flood',
  cam: { zoom: 1.24, min: 0.74, look: 70, pad: [170, 110], y: 0.5 },
  theme: { terrain: 'canyon', look: { dayCol: '#f1dcc6', sun: [742, 300], sunCol: '#ffc27a', rays: 0.1, haze: 0.06, mist: 0.1, mistCol: '#8fa6ad', bloom: 0.34, shadowTint: '#1c2244', lightTint: '#ffe6c4', sat: 1.15, vignette: 0.32, shadow: 0.38 } },
  act: { label: 'hook', labels: ['hook', 'kick'] },
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> walk <kbd>W</kbd> jump, hold it to climb a rope <kbd>F</kbd> throw the hook', bo: '<kbd>←</kbd><kbd>→</kbd> walk <kbd>↑</kbd> jump, hold it to climb a rope <kbd>/</kbd> kick, hold it to crank' },
  tip: 'The water won’t stop rising! Pip hooks ropes, Bo kicks things out of the way. Get to the top of the dam!',
  medals: MODES.floodclimb.medals,
}, FF_LAND);
