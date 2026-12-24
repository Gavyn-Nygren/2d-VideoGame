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
  // one pile of beds through the whole mountain: rust, cream, plum and orange, with thin bands of chalk and iron between them
  const bands = [['#f0cf9c', 9, 118, 0.62], ['#6e2f30', 5, 40, 0.5], ['#e8a868', 14, 150, 0.4], ['#f4dcb0', 5, 34, 0.6], ['#59262c', 11, 170, 0.42], ['#d98a52', 20, 128, 0.34]];
  TERRAINS.canyon = { body: 'rock', cut: 'gorge', rim: 'gorge', pure: true, col: '#ab5a3c', col2: '#83402f', deep: '#331720', stone: '#d9935f', top: 'sand', grass: '#e9b57c', grass2: '#b8744a', flowers: [], under: '', cutting: { B: 52, W: 78, big: 250, fold: 0.34, seed: 5, tints: ['#cf8450', '#8c3f35', '#d9a26c'], bands } };
  TERRAINS.canyonback = { body: 'rock', cut: 'gorge', pure: true, col: '#8f5146', col2: '#6d3a37', deep: '#3a1d29', stone: '#b0705a', top: 'none', grass: '#8a4a3a', grass2: '#6a3430', flowers: [], under: '', cutting: { B: 52, W: 78, big: 300, fold: 0.6, seed: 5, contrast: 0.92, tints: ['#7b4138', '#5a2c31', '#8a5444'], bands: bands.map(([c, h, s, a]) => [hexOf(qMix(c, '#4a2430', 0.42)), h, s, a * 0.62]) } };
  TERRAINS.mineback = { body: 'rock', cut: 'gorge', pure: true, col: '#5d4452', col2: '#44303e', deep: '#1b1322', stone: '#7d5f68', top: 'none', grass: '#5a4048', grass2: '#46303a', flowers: [], under: '', cutting: { B: 60, W: 62, big: 210, fold: 0.8, seed: 9, contrast: 1, tints: ['#4c3645', '#3a2937', '#5e4549'], bands: [['#8a6470', 7, 210, 0.3], ['#241828', 9, 160, 0.4]] } };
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
  medals: { bronze: 'Catch the helicopter', goals: [{ key: 'time', gold: 170, silver: 270 }, { key: 'gauges', gold: 48, silver: 28, more: true, word: 'rain gauge' }, { key: 'falls', gold: 3, silver: 9, word: 'fall' }] },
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

  // ---------- small helpers
  mid: p => [p.x + p.w / 2, p.y + p.h / 2],
  say(st, k, secs = 9e9) { if (st.told[k] > G.time) return false; st.told[k] = G.time + secs; return true; },
  hOf: p => (FF.F * T - (p.y + p.h)) / T,             // how high a hero's feet are, in tiles
  // the water's surface at x (in the first part it has a front, with a breaker on it)
  surf(st, x) { const w = st.W; if (w.mode === 'wait') return 1e9; if (w.mode === 'front') return x > w.front ? 1e9 : w.y - 104 * Math.exp(-(w.front - x) / 170); return w.y; },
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
    if (st.roofGo) { const y = Math.min(r.y, W.y - 24); if (y !== r.y) Movers.to(r, 59.6 * T + (FF.y(23) - y) * 0.095 + Math.sin((FF.y(23) - y) / 100.27) * 22, Math.max(y, FF.y(44) - 2)); } else if (both(r)) { st.roofGo = true; Sfx.play('ffWave'); fxShake(0.3); HUD.chapter('Hold On!', 'The flood is your lift'); st.part = Math.max(st.part, 3); }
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
    const g = st.gey, t = st.tub; g.on = false; g.done = true; g.out = 0; t.off = true; g.fx = t.x; g.fy = t.y; g.fvx = -120; g.fvy = -560; Sfx.play('ffGeyser'); Sfx.play('ffBreak'); fxShake(0.8); Cam.punch(0.1); Lumen.flash('#eafcff', 0.45); for (let i = 0; i < 6; i++) FX.splash((157 + Math.random() * 10) * T, FF.y(123.5 + Math.random() * 3), 1.4 + Math.random());
    st.fly = 0.01; G.players.forEach((p, k) => { if (!p.alive) return; p.vx = (174 * T + k * 40 - p.x) / 1.02; p.vy = -1010; p.jumping = false; p.knockT = 0; p.stun = 1.12; p.carryVx = p.vx; p.grounded = false; p.onMover = null; p.offT = 0.1; p.coyote = 0; }); st.cp = 8; st.part = 7; st.W.y = FF.y(100); st.W.mode = 'valley';
  },

  // ---------- the flood
  flood(st, dt) {
    const W = st.W, ps = G.players, live = ps.filter(p => p.alive), low = live.length ? Math.max(...live.map(p => p.y + p.h)) : FF.y(FF.cps[st.cp][1]), tail = live.length ? Math.min(...live.map(p => p.x)) : FF.cps[st.cp][0] * T; W.t += dt; W.roar -= dt;
    if (W.mode === 'wait') { if (W.t > 2.6 || ps.some(p => p.x > 15 * T)) { W.mode = 'front'; W.front = Math.min(-60, tail - 640); W.t = 0; Sfx.play('ffWave'); fxShake(0.35); HUD.chapter('Flash Flood!', 'Run!'); st.part = 1; } return; }
    if (W.roar <= 0) { W.roar = 1; const d = W.mode === 'front' ? tail - W.front : W.y - low; Sfx.play('ffRoar', clamp(1.3 - d / 520, 0.35, 1.3)); }
    if (W.mode === 'front') { const d = tail - W.front; W.front += clamp(150 + (d - 190) * 0.6, 120, 330) * dt; if (Math.random() < dt * 26) FX.splash(W.front - 10, this.surf(st, W.front - 8) + 10, 0.8, '#e9f4ee'); if (W.front > 80.8 * T) { W.mode = 'rise'; W.v = 0; W.y = FF.y(2.2); Sfx.play('ffWave'); fxShake(0.4); FX.splash(81 * T, FF.y(4), 3.4, '#e9f4ee'); FX.splash(78 * T, FF.y(3), 2.6, '#e9f4ee'); } return; }
    if (W.mode === 'valley') return;
    // rising: quick while it is far below the lower one of them, slow when it is close
    let cap = -1e9; if (!st.roofGo && st.cp >= 3) cap = FF.y(23) + 8; if (st.roofGo && st.cp < 5) cap = FF.y(44) + 24; if (st.lift.y <= FF.y(72) + 1) cap = FF.y(69); if (st.gey.on) cap = st.tub.y + 128;
    let v = clamp((W.y - low - 165) * 0.6, 17, 300); if (st.roofGo && W.y > FF.y(44) + 26) v = W.y > st.roof.y + 36 ? 340 : 112; if (st.gey.on) v = 900; W.v += (v - W.v) * Math.min(1, dt * 3); W.y = Math.max(W.y - W.v * dt, cap); if (W.y <= cap) W.v = 0;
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
    const s = Math.floor((d.x / T - FF.dam[0]) / 4); for (let i = 0; i <= Math.min(s, 11); i++) if (!d.down[i]) { d.down[i] = G.time || 0.01; this.seg(i, '.'); const x = (FF.dam[0] + i * 4 + 2) * T; if (!(FF.dam[0] + i * 4 >= 201 && FF.dam[0] + i * 4 <= 210)) st.chunks.push({ kind: 'seg', x, y: FF.y(124), vx: 14, vy: 30, a: 0, va: i & 1 ? 0.16 : -0.14, t: 0, n: i }); Sfx.play('ffRumble'); Sfx.play('ffBreak'); fxShake(0.38); FX.dust(x, FF.y(124), 0, 14, 'rgba(214,214,206,0.8)'); FX.shards(x, FF.y(124), 14, ['#c9c6ba', '#8f8d88', '#e9e6da'], 300); }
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
    if (W.mode === 'front') { z = 1.12; look = 40; Cam.lead = { x: Math.max(W.front - 30, mx - 520), y: FF.y(3) }; } else if (st.win) { z = 0.76; y = 0.44; Cam.lead = { x: st.heli.x - 210, y: st.heli.y - 96 }; } else if (st.gey.on) { z = 1.06; y = 0.6; look = 0; Cam.lead = { x: 162 * T, y: st.tub.y - 270 }; } else if (st.fly) { z = 0.95; Cam.lead = { x: 176 * T, y: FF.y(124) }; } else if (pt >= 7) { z = 1.08; look = 110; y = 0.6; if (mx > 212 * T) Cam.lead = { x: st.heli.x + 40, y: st.heli.y - 30 }; }
    else if (st.roofGo && st.cp < 4) { z = 1.12; y = 0.62; Cam.lead = { x: 63.5 * T, y: st.roof.y - 270 }; } else if (st.cp === 5 && st.lift.y > FF.y(71.5)) { z = 1.16; y = 0.62; Cam.lead = { x: 101.5 * T, y: st.lift.y - 260 }; } else if (st.tr.on && st.cp === 6) { z = 1.12; look = 110; Cam.lead = { x: mx - 170, y: FF.y(72) }; } else if (W.mode === 'rise') Cam.lead = { x: mx, y: Math.min(W.y + 34, low + 250) };
    this.look(st, dt);
    c.zoom += (z - c.zoom) * Math.min(1, dt * 1.6); c.y += (y - c.y) * Math.min(1, dt * 1.6); c.look += (look - c.look) * Math.min(1, dt * 2);
  },
};

/* ---------- what it looks like ---------- */
Object.assign(MODES.floodclimb, {
  sp(k, box, f) { const [l, u, r, b] = box; return artSprite('ff' + k, r - l, b - u, -l, -u, f, Math.max(1.01, Cam.art())); },
  put(s, x, y, a = 0, sx = 1, sy = 1) { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); blitSprite(s, 0, 0); ctx.restore(); },
  GOATS: [[70.6, 44], [153.4, 72], [224.6, 124]],

  dress(st) {
    const A = FLOOD.art, P = (l, x, h, box, key, paint, o) => Props.add(l, x * T, FF.y(h), box, 'ff' + key, paint, o), S = Brush;
    const cactus = (x, h, s, k, l = 'back') => P(l, x, h, [-s * 0.5, -s * 1.12, s * 0.5, 8], 'cac' + s + k, c => A.cactus(c, s, k)), agave = (x, h, s, k, l = 'mid') => P(l, x, h, [-s * 1.2, -s * 1.1, s * 1.2, 8], 'aga' + s + k, c => A.agave(c, s, k)), shrub = (x, h, s, k, l = 'mid') => P(l, x, h, [-s * 1.3, -s * 1.3, s * 1.3, 8], 'shr' + s + k, c => A.shrub(c, s, k));
    const rock = (x, h, s, k, l = 'back') => P(l, x, h - 0.1, [-s * 1.5, -s * 1.5, s * 1.5, 10], 'roc' + s + k, c => S.rock(c, 0, 0, s, { mid: '#b8603f', lite: '#eaa572', dark: '#6b3230' }, k)), sign = (x, h, w, col) => P('mid', x, h, [-32, -86, 32, 6], 'sig' + w, c => A.sign(c, w, col));
    const stal = (x, h, len, w, k) => P('back', x, h, [-w * 1.5, -8, w * 1.5, len + 6], 'sta' + len + k, c => A.stal(c, len, w, k)), cry = (x, h, s, k, flip) => { P('back', x, h, [-s * 1.1, -s * 1.3, s * 1.1, s * 1.3], 'cry' + s + k + (flip ? 'f' : ''), c => { if (flip) c.scale(1, -1); A.crystal(c, s, k); }); st.lit.push([x * T, FF.y(h) + (flip ? 1 : -1) * s * 0.6, s * 2.5, '#6fe6dc', 0.5]); };
    const lantern = (x, h, l = 'mid') => { P(l, x, h, [-12, -24, 12, 14], 'lantern', A.lantern); st.lit.push([x * T, FF.y(h) + 2, 190, '#ffbe6a', 0.75, 1]); };
    st.lit = [];
    // 1 the Dry Wash: a dusty road through the canyon, with warnings nobody read
    cactus(1.4, 0, 150, 3); cactus(13.4, 0, 120, 4); cactus(22.4, 0, 170, 5); cactus(30.4, 0, 110, 6); cactus(61.4, 0, 180, 7); cactus(73.4, 0, 130, 9); cactus(78, 0, 96, 12); rock(3.4, 0, 30, 3); rock(17.2, 0, 24, 5); rock(36.2, 0, 44, 7); rock(57.6, 0, 40, 9); rock(70.4, 0, 26, 11); rock(80.6, 0, 34, 13);
    for (const [x, s, k] of [[7.6, 26, 2], [14.8, 20, 3], [23.8, 28, 4], [29.2, 22, 5], [35.4, 24, 6], [59.4, 26, 7], [65, 22, 8], [71.8, 28, 9], [76.2, 22, 10]]) agave(x, 0, s, k); for (const [x, k] of [[2.4, 2], [12.2, 3], [16.4, 4], [27.8, 5], [32, 6], [48.6, 7], [58.4, 8], [63.2, 9], [69, 10], [75, 11], [79.4, 12]]) shrub(x, 0, 24 + k % 3 * 6, k);
    sign(15.8, 0, 'WASH'); sign(28.6, 0, 'SLOW'); sign(72.6, 0, 'WET?'); P('mid', 46, 0, [-24, -46, 24, 6], 'barrelw', c => S.barrel(c, 0, 0, 36, { wood: '#9a5b3c' })); P('back', 46.8, 0, [-170, -150, 170, 6], 'glyphs', A.glyphs);
    P('mid', 68.4, 1, [-60, -60, 60, 6], 'wheel', c => { c.save(); c.translate(0, -22); c.rotate(0.3); c.strokeStyle = '#6b4630'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 24, 0, 6.3); c.stroke(); c.lineWidth = 3.4; for (let i = 0; i < 8; i++) { c.rotate(0.785); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 23); c.stroke(); } FLOOD.blob(c, 0, 0, 6, 6, '#9a6540'); c.restore(); });
    lantern(40.4, 8.3); lantern(52.6, 8.3); for (const [x, l, k] of [[38.4, 34, 3], [44, 50, 4], [49.4, 38, 5], [55.4, 46, 6], [60.6, 30, 7], [66.4, 40, 8]]) stal(x, x > 57 ? 19 : 9, l, 20, k);
    // 2 Red Rock: a village in the shade, the pit with the stepping stones, the shelf with the old barn
    P('back', 97.4, 8, [-210, -170, 190, 8], 'ruin', A.ruin); P('back', 125.4, 10, [-210, -170, 190, 8], 'ruin', A.ruin); P('back', 91.6, 23, [-210, -170, 190, 8], 'ruin', A.ruin); for (const [x, h] of [[96.6, 11.6], [98.8, 9.6], [124.6, 13.6], [90.8, 26.6], [96, 25.6]]) st.lit.push([x * T, FF.y(h), 90, '#ffb454', 0.5, 0.7]);
    agave(86.6, 8, 24, 21); agave(103, 8, 20, 22); shrub(89.4, 8, 26, 23); agave(117.6, 10, 24, 24); shrub(129, 10, 26, 25); agave(98.4, 23, 22, 26); shrub(85.4, 23, 24, 27); rock(119.4, 10, 30, 28); rock(87.6, 23, 24, 29); lantern(88, 13.4, 'back'); lantern(120.4, 15, 'back'); lantern(86.4, 27.6, 'back');
    for (const [x, h, l, k] of [[86, 20, 40, 11], [92.6, 20, 56, 12], [97.4, 20, 36, 13], [101.4, 33, 70, 14], [107.6, 33, 54, 15], [113.4, 33, 84, 16], [120, 33, 60, 17], [127, 33, 76, 18], [94, 33, 44, 19]]) stal(x, h, l, 24, k);
    P('back', 64.4, 23, [-150, -190, 150, 8], 'barn', c => { // the walls the roof came off
      for (const [x, w, h] of [[-128, 74, 118], [-54, 108, 128], [54, 74, 112]]) { S.boards(c, x, -h, w, h, '#a8433a', x + 200, { up: true, row: 14, nails: 1 }); c.fillStyle = 'rgba(56,16,30,0.35)'; c.fillRect(x, -h, w, 6); } c.fillStyle = '#4a1a24'; rrOn(c, -38, -96, 76, 98, 3); c.fill(); c.strokeStyle = '#f4ead2'; c.lineWidth = 6; c.strokeRect(-38, -96, 76, 96); c.beginPath(); c.moveTo(38, -96); c.lineTo(94, -92); c.lineTo(94, 0); c.lineTo(38, 0); c.closePath(); c.fillStyle = '#8f3630'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(40, -94); c.lineTo(92, -2); c.moveTo(92, -90); c.lineTo(40, -2); c.stroke(); for (const [x, y] of [[-108, -70], [108, -64]]) { c.fillStyle = '#ffcf7a'; c.fillRect(x - 11, y, 22, 24); c.strokeStyle = '#f4ead2'; c.lineWidth = 4; c.strokeRect(x - 11, y, 22, 24); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 24); c.stroke(); }
      for (const x of [-128, -92, -54, 54, 90, 126]) S.beam(c, x, 4, x + 2, -140 - (x * 7 % 30), 9, '#6b3a30', 5); for (const [x, y, r] of [[-20, -12, 20], [8, -10, 17]]) { FLOOD.blob(c, x, y - 4, r, r * 0.84, '#c9983f'); c.strokeStyle = '#f0cf74'; c.lineWidth = 2; for (let i = 1; i < 5; i++) { c.beginPath(); c.ellipse(x, y - 4, r * i / 5, r * 0.84 * i / 5, 0, 0, 6.3); c.stroke(); } } });
    st.lit.push([60.8 * T, FF.y(25), 80, '#ffbe6a', 0.5], [68 * T, FF.y(24.8), 80, '#ffbe6a', 0.5]); for (const [x, k] of [[58.4, 31], [70.8, 32]]) shrub(x, 23, 24, k);
    // 3 up the chimney: ladders of roots, a nest; 4 the Lucky Goat mine
    for (const [h, k] of [[27, 1], [33.4, 2], [39, 3]]) P('mid', 58, h, [-6, -30, 50, 40], 'nest' + k, c => { S.fern(c, 2, 6, 34, { leaf: '#6f9a52' }, k); for (let i = 0; i < 5; i++) S.leaf(c, 0, 0, 24 + i * 4, -0.5 + i * 0.4, i & 1 ? '#7fae5a' : '#4f7a48'); });
    agave(74.6, 44, 26, 41); shrub(69.6, 44, 26, 42); cactus(79, 44, 90, 43); P('mid', 75.6, 44, [-24, -46, 24, 6], 'barrelw', c => S.barrel(c, 0, 0, 36, { wood: '#9a5b3c' })); P('mid', 77, 44, [-60, -80, 60, 6], 'orecart', A.cart); P('mid', 81.4, 44, [-110, -224, 110, 10], 'portal', A.portal); lantern(79.6, 48.9);
    for (const x of [87.6, 92.2, 96.2]) P('back', x, 44, [-70, -184, 70, 8], 'frame', A.frame); lantern(89.8, 48.3); lantern(94.4, 48.3); cry(90.4, 44, 30, 3); cry(95.2, 44, 24, 5); P('mid', 88.8, 44, [-30, -50, 30, 6], 'tools', c => { S.crate(c, -4, 0, 28, {}, 4); S.beam(c, 14, 0, 6, -44, 5, '#8a5a3a', 3); c.strokeStyle = '#8b91a8'; c.lineWidth = 5; c.beginPath(); c.moveTo(-10, -38); c.quadraticCurveTo(6, -52, 22, -36); c.stroke(); });
    P('back', 89.6, 44, [-240, -8, 230, 6], 'rails', c => { for (let x = -230; x < 226; x += 20) { c.fillStyle = '#5a3a2c'; rrOn(c, x, -3, 12, 5, 2); c.fill(); } c.fillStyle = '#8b91a8'; c.fillRect(-232, -6, 460, 3); c.fillStyle = '#c4c9d8'; c.fillRect(-232, -6, 460, 1.2); });
    // the shaft: guide rails, frames every few yards, a wheel at the top
    P('back', 101.5, 80, [-160, -10, 160, 1180], 'shaft', c => { for (const s of [-1, 1]) { c.fillStyle = '#3a3448'; c.fillRect(s * 112 - 5, 0, 10, 1170); c.fillStyle = '#6b7088'; c.fillRect(s * 112 - 5, 0, 3, 1170); for (let y = 40; y < 1170; y += 60) { c.fillStyle = '#2a2433'; c.fillRect(s * 112 - 8, y, 16, 6); } } for (let y = 90; y < 1160; y += 180) { S.beam(c, -132, y, 132, y, 13, '#6b4636', y); S.beam(c, -126, y + 60, -84, y + 4, 8, '#6b4636', y + 1); S.beam(c, 126, y + 60, 84, y + 4, 8, '#6b4636', y + 2); } });
    for (const h of [47, 56, 63.6, 70.4]) for (const s of [-1, 1]) if ((h * 10 | 0) % 2 === (s > 0 ? 0 : 1) || h > 70) lantern(101.5 + s * 3.5, h, 'back');
    // ... and what the rock beside it hides: bones, shells, gold, a geode, and somebody's bedroom
    const deep = (x, h, w, u, k, f, li) => { P('mid', x, h, [-w, -u, w, u], 'deep' + k, f); for (const [dx, dy, r, col, a, d] of li) st.lit.push([x * T + dx, FF.y(h) + dy, r, col, a, d]); };
    deep(91, 60.4, 176, 110, 'dino', A.dino, [[96, -30, 210, '#ffc98a', 0.75, 0.95], [-50, 10, 220, '#e89a64', 0.55, 0.85]]); deep(111.6, 63, 140, 76, 'den', A.den, [[-10, -8, 210, '#ffbe6a', 0.8, 0.95]]); deep(110.6, 56.6, 100, 72, 'geode', A.geode, [[0, 0, 190, '#6fe6dc', 0.7, 0.9]]); P('mid', 111.2, 64.2, [-12, -24, 12, 14], 'lantern', A.lantern);
    for (const [x, h, k, s] of [[91, 54.6, 3, 1], [91.4, 68.6, 8, 1], [111.4, 51.6, 5, 1], [91.2, 76.4, 11, 1], [92, 39.4, 14, 1], [78.6, 38.6, 17, 1]]) deep(x, h, 126, 88, 'vein' + k, c => A.vein(c, k), [[s * 40, 0, 190, '#ffcf6b', 0.55, 0.75]]); for (const [x, h, r] of [[94.6, 65.6, 22], [88.6, 64.8, 15], [94.8, 52, 18], [108.2, 60, 15], [114.6, 59.6, 21], [94.2, 72.6, 24], [89.4, 73, 16], [115.6, 53.8, 16], [85.4, 39.6, 22], [84, 37.8, 14], [97, 37.6, 18], [73, 39, 20]]) P('mid', x, h, [-r - 4, -r - 4, r + 4, r + 4], 'shell' + r, c => A.shell(c, r));
    // ... and under the first steps of the way: ants moving house, a swimmer in the stone, rabbits, more gold
    const warm = (dx, dy, r) => [dx, dy, r, '#ffc98a', 0.7, 0.92]; deep(25, -4.2, 160, 90, 'swim1', A.swimmer, [warm(-60, 0, 180), warm(80, 0, 180)]); deep(48, -4, 160, 90, 'ants1', A.ants, [warm(-70, 0, 170), warm(60, 0, 180)]); deep(71, -4.2, 160, 90, 'swim2', c => { c.scale(-1, 1); A.swimmer(c); }, [warm(-70, 0, 180), warm(60, 0, 180)]);
    deep(54.4, 22.6, 140, 100, 'burrow', A.burrow, [warm(-10, -50, 170), warm(20, 34, 180)]); deep(54.6, 28.6, 126, 88, 'vein21', c => A.vein(c, 21), [[30, 0, 190, '#ffcf6b', 0.55, 0.75]]); deep(69.4, 20.4, 70, 50, 'geode2', c => { c.scale(0.62, 0.62); A.geode(c); }, [[0, 0, 150, '#6fe6dc', 0.7, 0.9]]);
    for (const [x, h, k] of [[36, -3.6, 22], [60, -4.4, 23]]) deep(x, h, 126, 88, 'vein' + k, c => A.vein(c, k), [[20, 0, 190, '#ffcf6b', 0.55, 0.75]]); for (const [x, h, r] of [[32, -2.6, 13], [41.4, -5, 20], [55, -2.6, 15], [65, -3, 22], [16, -3, 19], [79, -3, 17], [52, 17.6, 17], [57, 18.4, 12], [51.4, 32, 19]]) P('mid', x, h, [-r - 4, -r - 4, r + 4, r + 4], 'shell' + r, c => A.shell(c, r));
    // 5 the great cave under the mountain
    for (const [x, h, l, k] of [[109, 86, 70, 21], [113.6, 86, 100, 22], [118.4, 89, 60, 23], [124.4, 89, 130, 24], [129.4, 89, 80, 25], [135.6, 89, 120, 26], [141.4, 89, 70, 27], [146.6, 86, 104, 28], [151, 86, 60, 29]]) stal(x, h, l, 30, k); for (const [x, h, s, k, f] of [[111.4, 86, 60, 7, 1], [121.4, 89, 84, 9, 1], [132.4, 89, 70, 11, 1], [143.6, 89, 64, 13, 1], [149, 86, 50, 15, 1]]) cry(x, h, s, k, f);
    P('back', 128, 66, [-700, -330, 700, 40], 'pillars', c => { const R = S.rng(9); for (let i = 0; i < 9; i++) { const x = -620 + i * 156 + R(-30, 30), w = R(26, 56), h = R(90, 300); FLOOD.poly(c, [x - w, 40, x - w * 0.5, -h * 0.5, x - w * 0.26, -h, x + w * 0.26, -h, x + w * 0.56, -h * 0.45, x + w, 40], FLOOD.lin(c, x - w, 0, x + w, 0, [[0, '#2c1e2e'], [0.6, '#54394a'], [1, '#7c5660']])); c.fillStyle = 'rgba(255,220,200,0.12)'; for (let k = 0; k < 6; k++) c.fillRect(x - w * 0.5, -h * 0.9 + k * h * 0.16, w, 3); } });
    for (const x of [111.6, 124.4, 137.4, 146.4]) { P('mid', x, 72, [-16, -90, 40, 6], 'tpost', c => { S.beam(c, 0, 4, 0, -76, 8, '#8a5a3a', 4); S.beam(c, -2, -72, 26, -72, 7, '#8a5a3a', 5); }, { deck: Math.floor(x) }); }
    cry(151.6, 72, 34, 17); P('mid', 150.8, 72, [-24, -46, 24, 6], 'crate', c => S.crate(c, 0, 0, 34, {}, 3)); lantern(152.4, 78, 'back');
    // 6 the geyser's shaft
    for (const [h, s, k] of [[79, 40, 21], [101.6, 52, 23], [122, 34, 27]]) cry(155.4, h, s, k); for (const [h, s, k] of [[90, 48, 22], [111, 40, 24]]) cry(168.6, h, s, k); for (const [x, h, k] of [[157.6, 84, 1], [166.4, 95, 2], [157.4, 106, 3], [166.6, 116, 4]]) { stal(x, h, 40, 24, 40 + k); P('mid', x + (x < 160 ? 2.6 : -2.6), h + 2, [-40, -44, 40, 10], 'fern' + k, c => S.fern(c, 0, 4, 36, { leaf: '#6f9a52' }, k)); }
    P('back', 162, 74, [-200, -160, 200, 8], 'glyphs', A.glyphs);
    // 7 the dam
    for (const [x, k] of [[172.6, 51], [175.6, 52]]) { cactus(x, 124, 70, k); } agave(174.4, 124, 24, 53); shrub(171.6, 124, 24, 54); sign(176.2, 124, 'DAM'); 
    P('mid', 220, 124, [-24, -46, 24, 6], 'crate', c => S.crate(c, 0, 0, 34, {}, 3), { seg: 10 }); P('mid', 218.4, 124, [-24, -46, 24, 6], 'coneb', c => { for (const x of [-10, 9]) { FLOOD.poly(c, [x - 9, 0, x - 2, -26, x + 2, -26, x + 9, 0], '#ff7a3a'); c.fillStyle = '#fff6e4'; c.fillRect(x - 5.6, -14, 11.2, 5); c.fillStyle = '#c24f22'; c.fillRect(x - 11, -3, 22, 4); } }, { seg: 10 });
  },

  // things that change slowly: how dark it is, thunder, which sky
  look(st, dt) {
    const live = G.players.filter(p => p.alive), n = live.length || 1, x = live.reduce((a, p) => a + p.x, 0) / n / T, h = live.reduce((a, p) => a + this.hOf(p), 0) / n, to = !live.length ? st.dk || 0 : st.part >= 7 ? 0 : x > 153 && h > 60 ? clamp(0.5 - (h - 74) / 90, 0, 0.5) : x > 83 && h > 40 ? 0.66 : x > 83 ? 0.2 : x > 37 && x < 57 && h < 10 ? 0.4 : 0;
    st.dk = (st.dk || 0) + (to - (st.dk || 0)) * Math.min(1, dt * 1.8); st.damK = clamp((st.damK || 0) + (st.part >= 7 ? dt * 1.5 : -dt), 0, 1);
    const l = st.lightning; l.t += dt; l.next -= dt; if (l.next <= 0) { l.next = 5 + Math.random() * 6; l.t = 0; l.x = 0.15 + Math.random() * 0.7; l.seed = 1 + Math.floor(Math.random() * 900); if (st.dk < 0.3) Lumen.flash('#dfe8ff', 0.16); st.boom = 0.5; } if (st.boom > 0) { st.boom -= dt; if (st.boom <= 0) Sfx.play('ffRumble'); }
    for (const [i, [gx, gh]] of this.GOATS.entries()) if (live.some(p => Math.abs(p.x - gx * T) < 130 && Math.abs(p.y + p.h - FF.y(gh)) < 90) && this.say(st, 'goat' + i)) { Sfx.play('ffGoat'); st.goatT = G.time; FX.word('Meh.', gx * T, FF.y(gh) - 74, '#fff6e4', 18); }
    if (st.win > 0.8 && this.say(st, 'goat9')) { Sfx.play('ffGoat', 1.2); FX.word('Meh.', st.heli.x + 60, st.heli.y - 60, '#fff6e4', 20); }
  },
  outside(x, y) { const h = FF.F - y / T, c = x / T; return c >= 177 ? true : c >= 82 ? h > 124 : c > 69 ? h > 44 : c > 58 ? h > 23 : c > 36 ? h > 50 : true; },

  backdrop() {
    FLOOD.scenes(); const st = G.mst, V = Cam.view(), h = FF.F - (V.y + V.h * 0.5) / T, was = Cam.y, sink = up => { Cam.y = Cam.mapH() - H / Cam.z - up; }, k = st.damK || 0;
    if (k < 1) { sink(-150 + clamp(h / 60, 0, 1.4) * 560); Backdrop.draw('w33canyon'); } if (k > 0) { ctx.globalAlpha = k; sink(150 + clamp((h - 124) / 20, -0.6, 1.5) * 160); Backdrop.draw('w33dam'); ctx.globalAlpha = 1; } Cam.y = was; return true;
  },
  back() {
    const st = G.mst, t = reduceMotion ? 0 : G.clock; Props.draw('back');
    for (const [x, y, r, col, k] of st.lit) if (Cam.see(x, y, r)) Lumen.lamp(x, y, r, col, k * (0.94 + Math.sin(t * 7 + x) * 0.06));
  },
  // the crane, until the ground goes from under it
  drawCrane(st) {
    const s = FF.sw[1], d = st.dam.down[9], u = d ? Math.max(0, G.time - d) : 0; if (u > 2.6) return; const bx = s.x * T + 214, by = FF.y(124); ctx.save(); ctx.translate(bx, by + u * u * 190); ctx.rotate(-Math.min(1.5, u * u * 0.6)); blitSprite(this.sp('crane', [-100, -190, 320, 260], FLOOD.art.crane), -214, FF.y(s.h) - by); ctx.restore();
  },
  // the dam's face, and the lake that comes through wherever it is gone
  damBack(st, t) {
    const y = FF.y(124), V = Cam.view(), A = FLOOD.art, wy = st.W.y; for (let i = 0; i < 13; i++) {
      const c0 = FF.dam[0] + i * 4, x = (c0 + 2) * T; if (x < V.x - 90 || x > V.x + V.w + 90) continue; const wide = i === 12 ? 2 : 4, cells = []; for (let c = c0; c < c0 + wide; c++) if (c < FF.gap2[0] || c > FF.gap2[1]) cells.push(c);
      if (st.dam.down[i] || cells.length < wide) { const a = cells.length && !st.dam.down[i] ? (c0 < FF.gap2[0] ? FF.gap2[0] : c0) : c0, b = cells.length && !st.dam.down[i] ? (c0 < FF.gap2[0] ? c0 + wide : FF.gap2[1] + 1) : c0 + wide, age = st.dam.down[i] ? Math.min(1, (G.time - st.dam.down[i]) * 1.6) : 1; if (b > a) { const X0 = a * T - 1, w = (b - a) * T + 2; ctx.fillStyle = FLOOD.lin(ctx, 0, y + 6, 0, y + 48, [[0, '#f2c79a'], [0.35, '#8fb4b4'], [1, '#4d868d']]); ctx.fillRect(X0, y + 6, w, 44); ctx.fillStyle = 'rgba(255,240,214,0.75)'; for (let q = 0; q < w / 15; q++) { const hq = hash(q, i + 21); ctx.fillRect(X0 + (hq % 1000) / 1000 * (w - 22), y + 9 + (hq >>> 10) % 32 + Math.sin(t * 2 + q) * 1.4, 10 + (hq >>> 16) % 14, 1.8); } ctx.fillStyle = '#3f7484'; ctx.fillRect(X0, y + 46, w, 700 * age); FLOOD.fall((a + b) / 2 * T, y + 40, y + 40 + (wy - y - 40) * age, (b - a) * T + 16, t, i + 3); for (let q = 0; q < w / 16; q++) FLOOD.blob(ctx, X0 + q * 16 + 6, y + 42 + Math.sin(t * 6 + q * 2) * 2.4, 11, 5.4, q & 1 ? '#f6f1e2' : '#cfe0d8'); } }
      if (st.dam.down[i] || !cells.length) continue; ctx.save(); ctx.beginPath(); const l = cells[0] * T, r = (cells[cells.length - 1] + 1) * T, jag = cells.length < 4; if (!jag) ctx.rect(l - 0.6, y - 60, r - l + 1.2, 900); else { const left = i === 9, X = left ? l : r, s = left ? 1 : -1, far = left ? r : l; ctx.moveTo(far + s * 0.6, y - 60); ctx.lineTo(X, y - 60); for (let k = 0; k < 24; k++) ctx.lineTo(X + s * (k ? 4 + hash(k, i + 9) % 20 : 0), y + k * 34); ctx.lineTo(far + s * 0.6, y + 800); ctx.closePath(); } ctx.clip(); blitSprite(this.sp('dam' + i % 4, [-62, -30, 62, 732], c => A.dam(c, i % 4)), x, y); if (st.dam.on) this.cracks(st, i, x, y); ctx.restore();
      if (jag) { const X = (i === 9 ? cells[0] : cells[cells.length - 1] + 1) * T, s = i === 9 ? -1 : 1; ctx.strokeStyle = '#7a4a34'; ctx.lineWidth = 3; ctx.lineCap = 'round'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(X - s * 8, y + 16 + k * 15); ctx.quadraticCurveTo(X + s * 8, y + 14 + k * 15, X + s * (14 + k * 3), y + 22 + k * 17 + (k & 1) * 6); ctx.stroke(); } }
      blitSprite(this.sp('rail' + (cells.length < 4 ? i : ''), [-62, -30, 62, 2], c => { c.beginPath(); c.rect(cells[0] * T - x, -40, cells.length * T, 50); c.clip(); A.rail(c); }), x, y);
      if (i % 2 === 1 && i !== 7) { blitSprite(this.sp('post', [-10, -128, 44, 4], A.post), x - 30, y - 20); Lumen.lamp(x - 8, y - 128, 210, '#ffe2a8', 0.8); }
    }
  },
  // cracks that run ahead of the fall, with water already squirting out of them
  cracks(st, i, x, y) {
    const d = clamp(1.25 - (x - st.dam.x) / 420, 0, 1); if (d <= 0) return; const R = Brush.rng(i * 7 + 3); ctx.strokeStyle = '#2a2440'; ctx.lineJoin = 'round'; for (let k = 0; k < 5; k++) { let X = x + R(-50, 50), Y = y + 6 + k * 34; ctx.lineWidth = 4 * d; ctx.beginPath(); ctx.moveTo(X, Y); for (let j = 0; j < 8 * d; j++) ctx.lineTo(X += R(-22, 22), Y += R(8, 30)); ctx.stroke(); if (d > 0.5 && Math.random() < 0.25) FX.splash(X, Y, 0.3, '#e9f4ee'); }
  },

  draw() {
    const st = G.mst, ps = G.players, L = G.level, A = FLOOD.art, t = reduceMotion ? 0 : G.clock, see = (x, y, m) => Cam.see(x, y, m), W = st.W, sf = x => this.surf(st, x), dark = Math.max(0, st.dk);
    // water that finds its own way down, everywhere
    for (const [x, h0, h1, w, k] of [[72.4, 33, 23.4, 26, 1], [59, 19, 0, 20, 2], [116.6, 33, 10, 44, 3], [122.6, 33, 10, 18, 4], [119.4, 89, 68, 60, 5], [132.4, 89, 68, 54, 6], [146, 86, 68, 26, 7], [107.4, 86, 68, 34, 8], [170, 122, 72, 22, 9]]) FLOOD.fall(x * T, FF.y(h0), Math.min(FF.y(h1), st.W.mode === 'rise' ? st.W.y : 1e9), w, t, k);
    if (st.part >= 7 || Cam.see(180 * T, FF.y(120), 500)) { this.damBack(st, t); this.drawCrane(st); } for (const q of Props.list) if (q.seg) q.hide = !!st.dam.down[q.seg];
    for (const q of Props.list) if (q.deck) { q.hide = L.grid[FF.row(72)][q.deck] !== '%'; if (!q.hide && see(q.x, q.y, 200)) { blitSprite(this.sp('lantern', [-12, -24, 12, 14], A.lantern), q.x + 22, q.y - 48); Lumen.lamp(q.x + 22, q.y - 46, 200, '#ffbe6a', 0.8); } }
    // the van they came in, until the water has it
    if (W.mode === 'wait' || W.front < 60) { blitSprite(this.sp('van', [-100, -126, 100, 10], A.van), 5.2 * T, FF.y(0)); Lumen.lamp(8.2 * T, FF.y(1.1), 150, '#fff0c0', 0.7); }
    Props.draw('mid'); this.drawTrestle(st, L, see, t);
    // goats
    this.GOATS.forEach(([x, h], i) => { if (see(x * T, FF.y(h), 100) && !(i === 2 && st.on.heli)) this.put(this.sp('goat', [-36, -74, 44, 4], A.goat), x * T, FF.y(h) + 1, 0, i & 1 ? -1 : 1, 1 + Math.sin(t * 2.4 + i) * 0.015); });
    this.drawBlocks(st, see, t); this.drawRopes(st, see, t);
    for (const m of st.crumbs) if (see(m.x, m.y + (m.fy || 0), 120)) { const g = m.gone > 0 ? 1 : m.grow === undefined ? 1 : m.grow; this.put(this.sp('crumb', [-56, -8, 56, 42], A.crumb), m.x + 48 + (m.t > 0 && !m.gone ? Math.sin(m.t * 60) * (1 + m.t * 1.6) : 0), m.y + (m.fy || 0), m.gone > 0 ? (m.fy || 0) * 0.0006 : 0, g, g); }
    this.drawLift(st, see, t);
    // the barn roof
    const r = st.roof; if (see(r.x + 100, r.y, 220)) { const X = r.x + r.w / 2, a = st.roofGo && r.y > FF.y(43.6) ? Math.sin(t * 2.1) * 0.03 : 0, S = this.sp('roof', [-116, -18, 116, 44], A.roof); if (!st.roofGo) for (const s of [-1, 1]) { ctx.fillStyle = '#5a2420'; ctx.fillRect(X + s * 70 - 6, r.y + 8, 12, 8); } this.put(S, X, r.y, a); this.put(this.sp('vane', [-30, -84, 30, 4], A.vane), X + 88, r.y, a, Math.cos(t * 1.6 + Math.sin(t * 3)) > 0 ? 1 : -1, 1); }
    // whatever is rolling, falling, breaking off
    for (const b of st.rolls) if (!b.gone && see(b.x, b.y, 160)) { if (b.kind === 'boulder') this.put(this.sp('bould', [-50, -50, 50, 50], c => A.boulder(c, 45)), b.x, b.y, b.a); else if (b.kind === 'cart') { this.put(this.sp('orecart', [-42, -74, 42, 6], A.cart), b.x, b.y + 26, b.fall ? 0.7 : Math.sin(b.x * 0.05) * 0.05); } else { this.put(this.sp('truck', [-64, -92, 60, 10], A.truck), b.x, b.y + 40, (G.time % 100) * 0 + (b.vy + 330) * 0.0011); } }
    for (const c of st.chunks) if (see(c.x, c.y, 500)) { if (c.kind === 'plank') { this.put(this.sp('deck' + c.n % 3, [-18, -8, 18, 24], q => A.deck(q, c.n % 3)), c.x, c.y - 6, c.a); if (c.n % 5 === 0) this.put(this.sp('legs', [-60, 6, 60, 204], A.legs), c.x + 8, c.y, c.a * 0.4); } else if (c.kind === 'cart') this.put(this.sp('orecart', [-42, -74, 42, 6], A.cart), c.x, c.y + 26, c.a); else { ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.a); blitSprite(this.sp('dam' + c.n % 4, [-62, -30, 62, 732], q => A.dam(q, c.n % 4)), 0, 0); blitSprite(this.sp('rail', [-62, -30, 62, 2], A.rail), 0, 0); if (c.n % 2 === 1 && c.n !== 7) blitSprite(this.sp('post', [-10, -128, 44, 4], A.post), -30, -20); ctx.restore(); } }
    for (const b of st.rocks) this.put(this.sp('rock', [-24, -24, 24, 24], c => A.boulder(c, 18, 7)), b.x, b.y + (b.t < 0.75 ? Math.sin(b.t * 70) * 2 : 0), b.a);
    Pickups.draw();
    // the flood, over all of that
    if (W.mode === 'front') { const X = W.front; FLOOD.debris(st, t, sf); FLOOD.sea(sf, t, X - 40); FLOOD.breaker(X, FF.y(0) - 4, 208, t); } else if (W.mode !== 'wait') { if (W.mode === 'rise' && !st.gey.on) FLOOD.debris(st, t, sf); FLOOD.sea(W.y, t); }
    // the cave's own river, under the trestle; the pool the geyser stands in
    if (st.part >= 7 && see(162 * T, FF.y(120), 700) && !st.fly) FLOOD.sea(FF.y(122.4), t, 171 * T);
    this.drawTub(st, see, t); if (st.part >= 7) this.drawHeli(st, t); void ps; void dark;
  },
  drawBlocks(st, see, t) {
    const A = FLOOD.art; for (const b of st.blocks) {
      if (b.hp <= 0) continue; const x = (b.x + b.w / 2) * T + (b.hit > 0 ? Math.sin(b.hit * 90) * 4 : 0), y = FF.y(b.h), dmg = 1 - b.hp / b.max; if (!see(x, y - 40, 180)) continue; const lean = dmg * 0.12;
      if (b.kind === 'fence') { this.put(this.sp('gate', [-60, -170, 60, 6], c => A.gate(c, 30, 120)), x, y, lean); if (Math.sin(t * 7) > 0) Lumen.lamp(x, y - 134, 90, '#ff8a3a', 0.8); }
      else if (b.kind === 'boulder') this.put(this.sp('bould', [-50, -50, 50, 50], c => A.boulder(c, 45)), x, y - 44, dmg * 0.25);
      else if (b.kind === 'boards') this.put(this.sp('boards', [-50, -190, 50, 8], c => A.boards(c, 30, 180)), x, y, lean * 0.4);
      else if (b.kind === 'cart') this.put(this.sp('orecart', [-42, -74, 42, 6], A.cart), x, y, 0);
      else { this.put(this.sp('truck', [-64, -92, 60, 10], A.truck), x, y, -lean); const a = t * 7; Lumen.lamp(x - 2 + Math.cos(a) * 20, y - 82, 130, '#ff9a4a', 0.8); }
      if (dmg > 0 && b.kind === 'boulder') { ctx.strokeStyle = '#4a1c28'; ctx.lineWidth = 2.6; const R = Brush.rng(b.hp + 3); for (let i = 0; i < dmg * 8; i++) { let X = x + R(-26, 26), Y = y - 44 + R(-26, 26); ctx.beginPath(); ctx.moveTo(X, Y); for (let j = 0; j < 3; j++) ctx.lineTo(X += R(-12, 12), Y += R(-12, 12)); ctx.stroke(); } }
    }
  },
  rope(x0, y0, x1, y1, sag = 0) { ctx.lineCap = 'round'; const go = () => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag, x1, y1); ctx.stroke(); }; ctx.strokeStyle = '#4a2f26'; ctx.lineWidth = 5.4; go(); ctx.strokeStyle = '#f2d79a'; ctx.lineWidth = 3.2; go(); ctx.setLineDash([3, 6]); ctx.strokeStyle = '#b98a4a'; ctx.lineWidth = 2; go(); ctx.setLineDash([]); },
  hookArt(x, y, a = 0) { this.put(this.sp('hook', [-14, -16, 14, 12], c => { c.strokeStyle = '#2a2838'; c.lineCap = 'round'; c.lineWidth = 6; const g = () => { c.beginPath(); c.moveTo(0, 10); c.lineTo(0, -8); c.moveTo(-10, -2); c.quadraticCurveTo(-9, -12, 0, -11); c.quadraticCurveTo(9, -12, 10, -2); c.stroke(); }; g(); c.strokeStyle = '#c4c9d8'; c.lineWidth = 3; g(); }), x, y, a); },
  ring(x, y) { this.put(this.sp('ring', [-14, -10, 14, 24], c => { c.fillStyle = '#4b4f63'; rrOn(c, -9, -8, 18, 9, 3); c.fill(); c.strokeStyle = '#3a2a30'; c.lineWidth = 7; c.beginPath(); c.arc(0, 10, 8.4, 0, 6.3); c.stroke(); c.strokeStyle = '#ffc53d'; c.lineWidth = 4; c.stroke(); }), x, y); },
  drawRopes(st, see, t) {
    const r = FF.rope, on = st.on, pip = G.players[0], aim = pip.alive && st.hookT <= 0 ? this.aim(st, pip) : null, ty = FF.y(r.top);
    // the ring on the cliff's edge, and the rope down from it
    if (see(r.x, ty + 100, 320)) { this.ring(r.x + 24, ty - 8); if (on.rope) { ctx.save(); this.rope(r.x + 24, ty + 2, r.x + 2, ty + 4, -8); ctx.restore(); const s = st.up[0] || st.up[1] ? Math.sin(t * 9) * 2 : Math.sin(t * 1.6) * 2.4; this.rope(r.x + 1, ty + 4, r.x + s, FF.y(r.foot) - 14, 0); for (let i = 0; i < 6; i++) { ctx.fillStyle = '#b98a4a'; ctx.beginPath(); ctx.ellipse(r.x + 1 + s * i / 6, ty + 30 + i * 34, 5, 4, 0, 0, 6.3); ctx.fill(); } this.hookArt(r.x + 24, ty + 1, 0.6); } }
    // the two rings to swing from
    FF.sw.forEach((s, i) => { const x = s.x * T, y = FF.y(s.h); if (!see(x, y + 140, 420) || (i && st.dam.down[9])) return; if (!i) { ctx.fillStyle = '#4b4f63'; ctx.fillRect(x - 3, FF.y(33) - 2, 6, y - FF.y(33) - 2); } this.ring(x, y - 10); if (!on.sw[i]) return; const [bx, by] = this.tip(st, i, s.L); this.hookArt(x, y + 6, 3.14); this.rope(x, y + 6, bx, by, 0); for (const d of [s.L - 6, s.L - 42]) { const [kx, ky] = this.tip(st, i, d); ctx.fillStyle = '#4a2f26'; circle(kx, ky, 7.4); ctx.fill(); ctx.fillStyle = '#f2d79a'; circle(kx, ky, 5.4); ctx.fill(); } });
    // what the hook would catch now
    if (aim) { const k = 0.5 + 0.5 * Math.sin(t * 6), x = aim.x, y = aim.y; ctx.strokeStyle = `rgba(255,240,190,${0.55 + 0.4 * k})`; ctx.lineWidth = 3; ctx.setLineDash([9, 7]); ctx.lineDashOffset = -t * 26; circle(x, y + (aim.k === 'sw' || aim.k === 'rope' ? 0 : 0), 22 + k * 3); ctx.stroke(); ctx.setLineDash([]); }
  },
  drawLift(st, see, t) {
    const l = st.lift, x = l.x + l.w / 2, y = l.y; if (!see(x, y, 700)) return; const A = FLOOD.art, top = FF.y(80); ctx.strokeStyle = '#17131f'; ctx.lineWidth = 4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * 60, y - 118); ctx.lineTo(x + s * 10, top + 26); ctx.stroke(); } ctx.strokeStyle = '#8b91a8'; ctx.lineWidth = 1.6; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * 60, y - 118); ctx.lineTo(x + s * 10, top + 26); ctx.stroke(); }
    this.put(this.sp('wheel', [-34, -34, 34, 34], c => { c.strokeStyle = '#2a2433'; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 25, 0, 6.3); c.stroke(); c.strokeStyle = '#8b91a8'; c.lineWidth = 5; c.stroke(); c.lineWidth = 4; for (let i = 0; i < 6; i++) { c.rotate(1.047); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 24); c.stroke(); } FLOOD.blob(c, 0, 0, 6, 6, '#ffc53d'); }), x, top + 30, st.crank * 0.5);
    this.put(this.sp('lift', [-140, -130, 140, 32], A.lift), x, y + (l.stop > 0 ? Math.sin(l.stop * 70) * 2 : 0)); // the crank
    ctx.save(); ctx.translate(l.x + 46, y - 34); ctx.rotate(st.crank); ctx.strokeStyle = '#2a2433'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.stroke(); ctx.strokeStyle = '#c4c9d8'; ctx.lineWidth = 3.6; ctx.stroke(); for (const s of [-1, 1]) { ctx.fillStyle = '#e2574c'; circle(s * 15, 0, 4.6); ctx.fill(); } ctx.fillStyle = '#ffc53d'; circle(0, 0, 4.4); ctx.fill(); ctx.restore();
    this.put(this.sp('lantern', [-12, -24, 12, 14], A.lantern), x, y - 92, Math.sin(t * 2.2) * 0.1); Lumen.lamp(x, y - 90, 230, '#ffbe6a', 0.9);
    // beams jammed across the shaft
    for (const b of st.beams) { const by = FF.y(b.h); if (b.hp > 0) { if (!see(x, by, 200)) continue; const S = this.sp('jam' + (b.i & 1), [-150, -40, 150, 46], c => { const s = b.i & 1 ? -1 : 1; Brush.beam(c, -136, 14 * s, 136, -8 * s, 26, '#7a4a34', 5); Brush.beam(c, -120, -14 * s, 70, 20 * s, 15, '#8f5a3a', 6); c.fillStyle = '#4b4f63'; rrOn(c, s * 46 - 7, -18, 14, 36, 3); c.fill(); FLOOD.poly(c, [-20 * s, -8, -4 * s, -20, 6 * s, -6, 20 * s, -16, 14 * s, 8, -8 * s, 10], '#c98f5a'); }); this.put(S, x, by); } else if (b.fall < 1.4) { const u = b.fall; for (const s of [-1, 1]) this.put(this.sp('jamh', [-74, -20, 74, 20], c => Brush.beam(c, -66, 0, 66, 0, 24, '#7a4a34', 5)), x + s * (64 + u * 14), by + 760 * u * u - 60 * u, s * u * 2.6); } }
    // water through the walls
    FF.jets.forEach(([h, d], i) => { const j = st.jetOn[i]; if (!j) return; const X = d > 0 ? 97 * T - 4 : 106 * T + 4, Y = FF.y(h) + 6, k = j < 0.15 ? j / 0.15 : j > 2.2 ? Math.max(0.22, 1 - (j - 2.2) * 2) : 1, len = 262 * k; ctx.fillStyle = '#17121f'; ctx.beginPath(); ctx.ellipse(X + d * 3, Y, 8, 15, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = FLOOD.lin(ctx, X, 0, X + d * len, 0, [[0, 'rgba(92,158,172,0.95)'], [0.5, 'rgba(150,204,206,0.8)'], [1, 'rgba(214,236,232,0)']]); ctx.beginPath(); ctx.moveTo(X, Y - 9); for (let q = 0; q <= 8; q++) ctx.lineTo(X + d * len * q / 8, Y - 9 - q * 1.6 * k + q * q * 1.2 * (1.2 - k) + Math.sin(t * 30 + q * 2) * 2.4); for (let q = 8; q >= 0; q--) ctx.lineTo(X + d * len * q / 8, Y + 9 + q * 2.4 + q * q * 1.5 * (1.2 - k) + Math.sin(t * 27 + q * 2) * 2.4); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; for (let q = 0; q < 5; q++) { const u = (t * 3.4 + q / 5) % 1; ctx.beginPath(); ctx.moveTo(X + d * len * u * 0.8, Y - 6 + q * 3); ctx.lineTo(X + d * len * Math.min(1, u * 0.8 + 0.18), Y - 6 + q * 3.4); ctx.stroke(); } });
  },
  drawTrestle(st, L, see, t) {
    if (!see(128 * T, FF.y(72), 900)) return; const A = FLOOD.art, r = FF.row(72), y = FF.y(72), g = L.grid[r]; void t;
    for (let c = 108; c <= 149; c += 5) if (g[c] === '%' && see(c * T, y, 160)) blitSprite(this.sp('legs', [-60, 6, 60, 204], A.legs), (c + 0.5) * T, y);
    for (let c = FF.tr[0]; c <= FF.tr[1]; c++) if (g[c] === '%' && see(c * T, y, 40)) { const d = c * T - st.tr.x, sh = st.tr.on && d < 150 ? Math.sin(G.clock * 50 + c) * 2.4 * (1 - d / 150) : 0; blitSprite(this.sp('deck' + c % 3, [-18, -8, 18, 24], q => A.deck(q, c % 3)), (c + 0.5) * T, y + sh); }
    for (const [a, b] of FF.trGaps) for (const [X, s] of [[a * T, 1], [(b + 1) * T, -1]]) if (g[s > 0 ? a - 1 : b + 1] === '%') this.put(this.sp('snap', [-6, -8, 34, 26], c => { Brush.beam(c, -4, 13, 24, 17, 8, '#8a5a3a', 4); FLOOD.poly(c, [0, 1, 20, 3, 13, 6, 26, 9, 0, 10], '#9a6540'); c.strokeStyle = '#a4aac0'; c.lineWidth = 3; c.beginPath(); c.moveTo(-4, -2); c.quadraticCurveTo(14, -3, 24, 9); c.stroke(); }), X, y, 0, s, 1);
  },
  drawTub(st, see, t) {
    const b = st.tub, g = st.gey, A = FLOOD.art; if (g.out !== undefined && !b.gone) { g.out += DT; }
    if (g.done && st.fly <= 0 && !see(g.fx, g.fy, 400)) return; const x = (g.done ? g.fx : b.x) + b.w / 2, y = g.done ? g.fy : b.y; if (!see(x, y, 700)) return; const k = g.on ? clamp((g.t - 1.1) * 2, 0, 1) : g.done ? 1 : 0;
    if (k > 0) { // the column of water under it
      const V = Cam.view(), top = g.done ? FF.y(121) - Math.max(0, 1.6 - (st.fly || 1.6)) * 260 : y + 16, bot = Math.min(V.y + V.h + 20, FF.y(60)), X = g.done ? 162 * T : x; ctx.fillStyle = FLOOD.lin(ctx, X - 90, 0, X + 90, 0, [[0, 'rgba(150,196,200,0.5)'], [0.25, 'rgba(226,242,238,0.95)'], [0.7, 'rgba(255,255,255,0.98)'], [1, 'rgba(150,196,200,0.5)']]); ctx.beginPath(); for (let i = 0; i <= 14; i++) { const q = top + (bot - top) * i / 14; ctx.lineTo(X - 70 - i * 3 + Math.sin(q * 0.04 + t * 16) * 9, q); } for (let i = 14; i >= 0; i--) { const q = top + (bot - top) * i / 14; ctx.lineTo(X + 70 + i * 3 + Math.sin(q * 0.037 + t * 15 + 1) * 9, q); } ctx.closePath(); ctx.fill();
      ctx.lineCap = 'round'; for (let i = 0; i < 22; i++) { const h = hash(i, 17), u = 1 - (t * (1.5 + h % 5 * 0.12) + h % 100 / 100) % 1, q = top + (bot - top) * u, xx = X - 62 + h % 124; ctx.strokeStyle = i % 3 ? 'rgba(120,176,186,0.55)' : 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2 + h % 4; ctx.beginPath(); ctx.moveTo(xx, q); ctx.lineTo(xx, q + 34 + h % 50); ctx.stroke(); }
      for (let i = 0; i < 16; i++) { const h = hash(i, 29), u = (t * 1.7 + i / 16) % 1, s = i & 1 ? 1 : -1; FLOOD.blob(ctx, X + s * (54 + u * 62), top + 8 - Math.sin(u * 3.1) * 26 + u * u * 90, 15 - u * 8 + h % 6, 12 - u * 6 + h % 5, `rgba(250,253,250,${0.85 * (1 - u)})`); } Lumen.lamp(X, top + 60, 300, '#cfeee8', 0.4);
    }
    if (g.done && st.fly <= 0) return; const a = (g.tilt || 0) * 0.16 + (g.on && g.t < 1.15 ? Math.sin(t * 40) * 0.03 : 0) + (g.done ? g.out * 2.4 : 0); this.tubA = a; this.put(this.sp('tubb', [-104, -30, 104, 14], c => A.tub(c, false)), x, y, a);
  },
  drawHeli(st, t) {
    const h = st.heli, x = h.x, y = h.y, A = FLOOD.art; if (!Cam.see(x, y, 560)) return; const lean = st.win > 0 ? 0.07 : Math.sin(h.t * 0.9 + 1) * 0.03;
    // the light it holds on the crest, and the ladder
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const lx = x - 62, ly = y - 4, tx = st.win > 0 ? x - 330 : 222 * T + Math.sin(t * 0.8) * 50, ty = FF.y(124); ctx.fillStyle = FLOOD.lin(ctx, lx, ly, tx, ty, [[0, 'rgba(255,244,210,0.34)'], [1, 'rgba(255,244,210,0.02)']]); ctx.beginPath(); ctx.moveTo(lx - 5, ly); ctx.lineTo(lx + 5, ly); ctx.lineTo(tx + 80, ty); ctx.lineTo(tx - 80, ty); ctx.fill(); ctx.restore(); Lumen.lamp(tx, ty - 20, 190, '#fff0cc', 0.55);
    if (st.on.heli) { const n = 17, sw = Math.sin(t * 1.7) * 5, X = i => x - 8 + sw * (i / n) ** 2, Y = i => y + 4 + i * 18; ctx.lineCap = 'round'; for (const [col, w] of [['#4a2f26', 5], ['#f2d79a', 2.6]]) { ctx.strokeStyle = col; ctx.lineWidth = w; for (const s of [-11, 11]) { ctx.beginPath(); for (let i = 0; i <= n; i++) ctx.lineTo(X(i) + s, Y(i)); ctx.stroke(); } for (let i = 1; i <= n; i++) { ctx.beginPath(); ctx.moveTo(X(i) - 11, Y(i)); ctx.lineTo(X(i) + 11, Y(i)); ctx.stroke(); } } }
    else { ctx.fillStyle = '#d9b06a'; for (let i = 0; i < 4; i++) { rr(x - 24, y + 4 + i * 7, 32, 8, 4); ctx.fill(); } ctx.strokeStyle = '#4a2f26'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x - 8, y + 34); ctx.stroke(); this.ring(x - 8, y + 36); }
    ctx.save(); ctx.translate(x, y); ctx.rotate(lean); blitSprite(this.sp('heli', [-100, -112, 230, 24], A.heli), 0, 0); ctx.save(); ctx.beginPath(); ctx.rect(-14, -62, 36, 46); ctx.clip(); const up = st.on.heli ? 0 : 40; ctx.translate(-10, -14 + up); ctx.scale(0.82, 0.82); blitSprite(this.sp('goat', [-36, -74, 44, 4], A.goat), 0, 0); ctx.fillStyle = '#e2574c'; ctx.beginPath(); ctx.arc(22, -52, 7, 0, 6.3); ctx.fill(); ctx.restore();
    // rotors
    const s = Math.cos(t * 34); ctx.globalAlpha = 0.28; ctx.fillStyle = '#dfe6f2'; ctx.beginPath(); ctx.ellipse(7, -101, 176, 9, 0, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = '#3a4258'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(7 - 172 * s, -101); ctx.lineTo(7 + 172 * s, -101); ctx.stroke(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#dfe6f2'; circle(206, -74, 25); ctx.fill(); ctx.globalAlpha = 1; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(206 - 24 * Math.cos(t * 40), -74 - 24 * Math.sin(t * 40)); ctx.lineTo(206 + 24 * Math.cos(t * 40), -74 + 24 * Math.sin(t * 40)); ctx.stroke(); ctx.restore(); if (Math.sin(t * 5) > 0.4) Lumen.lamp(x + 214, y - 98, 70, '#ff6a5a', 0.9); Lumen.lamp(x - 60, y - 2, 60, '#fff0cc', 0.9);
  },

  drawTop() {
    const st = G.mst, ps = G.players, [pip, bo] = ps, t = reduceMotion ? 0 : G.clock, A = FLOOD.art, V = Cam.view(), g = st.gey, b = st.tub;
    // the tub's near side, so they stand in it
    if ((!g.done || st.fly > 0) && Cam.see((g.done ? g.fx : b.x) + 90, g.done ? g.fy : b.y, 400)) this.put(this.sp('tubf', [-104, -14, 104, 62], c => A.tub(c, true)), (g.done ? g.fx : b.x) + b.w / 2, g.done ? g.fy : b.y, this.tubA || 0);
    // Pip's hook: in hand, or on its way
    if (pip.alive) {
      const f = pip.face || 1, hx = pip.x + pip.w / 2 + f * (st.throwT > 0 ? 16 : 13), hy = pip.y + pip.h - (st.throwT > 0 ? 22 : 11), s = st.shot;
      if (s) { const u = s.t < s.d ? s.t / s.d : s.q ? 1 : Math.max(0, 1 - (s.t - s.d) / 0.22), x = s.x0 + (s.x1 - s.x0) * u, y = s.y0 + (s.y1 - s.y0) * u; this.rope(hx, hy, x, y, 22 * (1 - u) + (s.q ? 0 : 12)); this.hookArt(x, y, Math.atan2(s.y1 - s.y0, s.x1 - s.x0) + 1.57); }
      else if (!st.sw[0] && !st.up[0]) { ctx.strokeStyle = '#4a2f26'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(hx + f * 5, hy + 8, hx - f * 5, hy + 10); ctx.stroke(); ctx.strokeStyle = '#f2d79a'; ctx.lineWidth = 1.8; ctx.stroke(); ctx.save(); ctx.translate(hx, hy); ctx.scale(0.72, 0.72); this.hookArt(0, -4, f * 0.35); ctx.restore(); }
    }
    if (st.kickT > 0.1 && bo.alive) { const f = bo.face || 1, u = 1 - (st.kickT - 0.1) / 0.2, x = bo.x + bo.w / 2 + f * (8 + Math.sin(u * 3.1) * 14), y = bo.y + bo.h - 9; ctx.strokeStyle = '#3f8f4c'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bo.x + bo.w / 2, bo.y + bo.h - 8); ctx.lineTo(x, y); ctx.stroke(); ctx.fillStyle = '#5b3a24'; ctx.beginPath(); ctx.ellipse(x + f * 3, y, 7, 5, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = `rgba(255,246,220,${0.9 - u * 0.8})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(bo.x + bo.w / 2, y, 34, f > 0 ? -0.7 : Math.PI - 0.5, f > 0 ? 0.5 : Math.PI + 0.7); ctx.stroke(); }
    Props.draw('front');
    // the dark, and what lights it
    if (st.dk > 0.02) { const li = []; for (const q of st.lit) if (q[5] !== undefined || q[4] >= 0.5) li.push([q[0], q[1], q[2] * 0.95, q[5] || 0.6]); if (pip.alive) li.push([pip.x + 11, pip.y + 10, 130, 0.85]); if (bo.alive) { li.push([bo.x + 11, bo.y + 6, 170, 1]); li.push([bo.x + 11 + (bo.face || 1) * 130, bo.y + 4, 170, 0.9]); } li.push([st.lift.x + st.lift.w / 2, st.lift.y - 70, 260, 1]); for (const q of Props.list) if (q.deck && !q.hide) li.push([q.x + 22, q.y - 46, 220, 1]); if (st.dk < 0.62 && st.part < 7) li.push([82 * T - 200, FF.y(3), 330, 1], [82 * T - 160, FF.y(46), 300, 1], [35 * T, FF.y(3), 260, 1], [58.5 * T, FF.y(3), 260, 1]); FLOOD.dark(st.dk, li); }
    if (bo.alive && st.dk > 0.1) { const f = bo.face || 1, x = bo.x + bo.w / 2 + f * 6, y = bo.y - 3, k = Math.min(1, st.dk * 1.6); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const q = ctx.createRadialGradient(x, y, 4, x, y, 260); q.addColorStop(0, `rgba(255,240,200,${0.3 * k})`); q.addColorStop(1, 'rgba(255,230,180,0)'); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(x, y - 2); ctx.lineTo(x + f * 260, y - 62); ctx.lineTo(x + f * 260, y + 74); ctx.closePath(); ctx.fill(); ctx.restore(); Lumen.lamp(x + f * 60, y + 4, 200, '#ffeec4', 0.7 * k); }
    // water between them and the lens, right along the surface
    if (st.W.mode === 'rise' && !g.on) { ctx.save(); ctx.globalAlpha = 0.5; const y = st.W.y + 26; if (y < V.y + V.h && FLOOD.cells(y)) { ctx.clip(); ctx.fillStyle = '#cfe6de'; for (let i = 0; i < 14; i++) { const h = hash(i, 61), x = V.x + ((h % 1200) + t * 150) % (V.w + 120) - 60; ctx.beginPath(); ctx.ellipse(x, y + 14 + h % 30 + Math.sin(t * 3 + i) * 4, 34 + h % 40, 3 + h % 4, 0, 0, 6.3); ctx.fill(); } } ctx.restore(); }
    // rain, wherever there is sky
    ctx.lineCap = 'round'; const k = st.part >= 7 ? 0.5 : 1; for (let i = 0; i < 90 * k; i++) { const h = hash(i, 5), z = 0.6 + h % 5 * 0.14, x = V.x + (((h % 1999) / 1999 * (V.w + 160) - V.x * 0.3 * z - t * 190 * z) % (V.w + 160) + V.w + 160) % (V.w + 160) - 80, y = V.y + (((h >>> 11) % 997 / 997 * (V.h + 80) + t * 860 * z) % (V.h + 80)) - 40; if (!this.outside(x, y)) continue; ctx.strokeStyle = `rgba(226,238,246,${0.2 + z * 0.24})`; ctx.lineWidth = z * 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5.4 * z, y + 24 * z); ctx.stroke(); }
    if (st.gey.done && st.fly) { g.fvy += 900 * DT; g.fx += g.fvx * DT; g.fy += g.fvy * DT; }
  },

  hud() {
    const st = G.mst, [pip, bo] = G.players; HUD.count(0, c => PICKUP_ART.gauge(c, 0), Pickups.got, Pickups.total); if (G.mode !== 'play' || st.win) return; const near = (p, x, y, r) => p.alive && Math.hypot(p.x + p.w / 2 - x, p.y + p.h / 2 - y) < r, hang = st.sw;
    const q = pip.alive && st.hookT <= 0 && !hang[0] ? this.aim(st, pip) : null; if (q) HUD.prompt(0, 'act', q.k === 'beam' ? 'Hook the beam' : q.k === 'heli' ? 'Hook the ladder' : 'Throw the hook');
    for (const b of st.blocks) if (b.hp > 0 && near(bo, (b.x + b.w / 2) * T, FF.y(b.h + 0.6), 110 + b.w * 12)) HUD.prompt(1, 'act', b.kind === 'cart' || b.kind === 'truck' ? 'Kick it off' : 'Kick');
    if (st.on.rope) G.players.forEach((p, k) => { if (p.alive && Math.abs(p.x + p.w / 2 - FF.rope.x) < 60 && this.hOf(p) < 6 && this.hOf(p) > -0.5) HUD.prompt(k, 'jump', 'Hold to climb'); });
    [0, 1].forEach(k => { if (hang[k] && hang[k].i < 2) HUD.prompt(k, 'jump', 'Let go'); });
    if (st.cp === 3 && !st.roofGo) G.players.forEach((p, k) => { if (p.alive && !st.roof.on[k]) HUD.point(63.4 * T, st.roof.y - 34, { id: k }); });
    const l = st.lift; if (st.cp >= 4 && st.cp < 6 && l.y > FF.y(72) + 1) { if (bo.alive && l.on[1]) { if (st.canCrank) { if (!bo.input.act) HUD.prompt(1, 'act', l.on[0] ? 'Hold to crank' : 'Wait for Pip'); } else HUD.point(l.x + 46, l.y - 54, { id: 1 }); } else if (bo.alive && bo.x > 86 * T) HUD.point(l.x + 46, l.y - 54, { id: 1 }); if (pip.alive && !l.on[0] && pip.x > 86 * T) HUD.point(l.x + 170, l.y - 34, { id: 0 }); }
    if (st.cp >= 7 && !st.gey.on && !st.gey.done) G.players.forEach((p, k) => { if (p.alive && !st.tub.on[k]) HUD.point(st.tub.x + (k ? 116 : 60), st.tub.y - 40, { id: k }); }); if (st.gey.on && st.gey.t < 5) G.players.forEach((p, k) => HUD.prompt(k, ['left', 'right'], 'Lean'));
    if (st.on.heli) G.players.forEach((p, k) => { if (p.alive && !hang[k] && p.x > 214 * T) HUD.prompt(k, 'jump', 'Jump for it!'); });
  },
});

STORMCHASE.defs.floodclimb = Object.assign({
  name: 'Flash Flood Climb', world: 32, kind: 'team', mode: 'floodclimb', recordName: 'Flash Flood Climb 2', drawn: true, big: true, outfit: 'w33flood', scenes: ['w33canyon', 'w33dam'],
  cam: { zoom: 1.24, min: 0.74, look: 70, pad: [170, 110], y: 0.5 },
  theme: { terrain: 'canyon', look: { dayCol: '#f1dcc6', sun: [742, 300], sunCol: '#ffc27a', rays: 0.1, haze: 0.06, mist: 0.1, mistCol: '#8fa6ad', bloom: 0.34, shadowTint: '#1c2244', lightTint: '#ffe6c4', sat: 1.15, vignette: 0.32, shadow: 0.38 } },
  act: { label: 'hook', labels: ['hook', 'kick'] },
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> walk <kbd>W</kbd> jump, climb a rope <kbd>F</kbd> throw the hook', bo: '<kbd>←</kbd><kbd>→</kbd> walk <kbd>↑</kbd> jump, climb a rope <kbd>/</kbd> kick, hold it to crank' },
  tip: 'The water won’t stop rising! Pip hooks ropes, Bo kicks things out of the way. Get to the top of the dam!',
  medals: MODES.floodclimb.medals,
}, FF_LAND);
