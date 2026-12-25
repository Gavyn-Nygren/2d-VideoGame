/* Pip & Bo - 10-1 The Grand Collector (rebuilt Dec 2026): a robot as big as a house, who has stolen a piece of every world.
   One night, six places, one after the other (def.rooms with flowRooms; each is a room{n} block below):
     0 The Vault        sneak in, take the first piece back, and the wall behind you opens its eyes. Run!
     1 The Rotunda      each of his hands is after one of you. Stand together, then run: his fists hit each other
     2 Up the Giant     he gets up and walks off through the land. Climb him; hatches open when both hang on the rings
     3 Down the Hatch   he has swallowed you. A plate on a ball is a see-saw: throw each other up at the pepper till he sneezes
     4 Hold On!         he flies. You stand on his back and steer: run to his hat and he dives, to his boots and he climbs
     5 The Last Piece   his vacuum pulls at everything. Both hang on the levers, and he gets the biggest ball in the world
   Nine pieces come back in all (GC.pieces, st.got). Nobody is ever out: whoever is hit, caught or falls is back in a second
   or two, and it counts as a bonk for the medal. The pictures are in grand-collector-art.js (GCart) and
   js/backdrops/world10.js, the computer partner in js/cpu/levels/world10/grand-collector.js. */
'use strict';

const GC = {
  pieces: [['sunflower', '#ffd23f', 'Sunny Meadow'], ['brick', '#ff8f5a', 'Block Party'], ['flag', '#7fd36b', 'Fairway Fun'], ['glove', '#ff5f6d', 'Rumble Park'], ['car', '#4fc3d9', 'Road Trip'], ['cupcake', '#ff8fc7', 'Backyard Bash'], ['crown', '#ffc53d', 'Castle Quest'], ['cherry', '#e8475f', 'Lucky Casino'], ['volcano', '#ff9a3d', 'Great Escapes']],
  // 0: the hall, floor at row 19. [gate column, plate column]
  vault: { fy: 19 * T, case: 18 * T, gates: [[73, 68], [84, 79]], balcony: [60, 90], pit: [108, 123], slams: [128, 136, 143, 150], coins: [93, 98, 103], door: 162 },
  // 1: the round hall
  hall: { fy: 20 * T, cx: 600, half: 60, top: 292, need: 4 },
  // 2: his body: the belt, the rings of the two hatches, where the hand waits
  body: { belt: 59 * T, hatch: [{ x: [510, 690], y: 59 * T - 128 }, { x: [435, 765], y: 30 * T - 128 }], hand: 24 * T },
  // 3: his belly: the see-saw and the bags of pepper
  belly: { px: 600, py: 770, arm: 200, fy: 28 * T, sacks: [[352, 590], [452, 475], [398, 345], [848, 590], [748, 475], [802, 345], [522, 300], [678, 300]], v0: 780, v1: 1500 },
  // 4: his back: five pieces of it that you stand on; how far away the bells are
  sky: { cx: 600, half: 250, nose: 878, bells: [[2300, 230], [4700, 500], [7200, 250], [9900, 470], [12300, 300]], again: 1500 },
  // 5: his seat on the hill, the ball, the two levers
  hill: { fy: 16 * T, mouth: 1240, ball: 730, rings: [[590, 16 * T - 128], [870, 16 * T - 128]], crank: 6 },
};

WORLDS[9].kits = ['backdrops/world1-drawn.js'];   // (DrawnKit: air in front of a layer, fields, mist)
(() => {
  const R0 = Land.make(176, 24, m => {
    m.fill(0, 0, 1, 24, '#'); m.ground(1, GC.vault.pit[0] - 1, 19); m.ground(GC.vault.pit[1] + 1, 175, 19); m.put(4, 18, '1'); m.put(6, 18, '2'); m.fill(17, 17, 2, 2, '#');
    m.fill(33, 18, 2, 1, '#'); m.fill(39, 17, 2, 2, '#'); m.fill(46, 18, 2, 1, '#'); m.fill(48, 17, 2, 2, '#'); m.fill(50, 18, 2, 1, '#');
    m.fill(56, 17, 3, 1, '='); m.fill(60, 15, 31, 1, '#'); m.fill(59, 15, 1, 1, '='); for (const [g] of GC.vault.gates) { m.fill(g, 0, 1, 11, '#'); m.fill(g, 11, 1, 4, '#'); m.fill(g, 16, 1, 3, '#'); }
    [[107, 109, 17], [110, 112, 16], [113, 115, 15], [116, 118, 15], [119, 121, 16], [122, 124, 17]].forEach(([a, b, y]) => m.fill(a, y, b - a + 1, 1, '='));
    m.fill(131, 18, 2, 1, '#'); m.fill(139, 17, 2, 2, '#'); m.fill(147, 18, 1, 1, '#'); m.fill(GC.vault.door, 0, 2, 14, '#');
  });
  const R1 = Land.make(40, 24, m => { m.fill(0, 0, 1, 24, '#'); m.fill(39, 0, 1, 24, '#'); m.ground(1, 38, 20); m.put(13, 19, '1'); m.put(26, 19, '2'); m.fill(1, 16, 7, 1, '='); m.fill(32, 16, 7, 1, '='); });
  const R2 = Land.make(40, 86, m => {
    m.put(12, 79, '1'); m.put(27, 79, '2'); const P = (y, ...l) => l.forEach(([a, b]) => m.fill(a, y, b - a + 1, 1, '='));
    P(77, [15, 18], [21, 24]); P(74, [9, 13], [26, 30]); P(71, [15, 18], [21, 24]); P(65, [12, 16], [23, 27]); P(62, [8, 12], [27, 31], [18, 21]); P(59, [8, 31]);
    P(50, [6, 11], [28, 33]); P(47, [13, 17], [22, 26]); P(44, [18, 21], [8, 11], [28, 31]); P(38, [11, 15], [24, 28]); P(35, [17, 22]); P(33, [9, 13], [26, 30]); P(30, [10, 29]); P(27, [9, 12], [27, 30]);
  });
  const R3 = Land.make(40, 30, m => { m.fill(0, 0, 4, 30, '#'); m.fill(36, 0, 4, 30, '#'); m.ground(4, 35, 28); m.fill(4, 26, 6, 1, '='); m.fill(30, 26, 6, 1, '='); m.put(11, 27, '1'); m.put(28, 27, '2'); });
  const R4 = Land.make(40, 24, m => { m.put(17, 10, '1'); m.put(22, 10, '2'); });
  const R5 = Land.make(56, 20, m => { m.fill(0, 0, 17, 20, '#'); m.ground(17, 55, 16); m.put(18, 15, '1'); m.put(20, 15, '2'); });
  const cam = o => Object.assign({ zoom: 1.3, min: 0.8, look: 90, pad: [180, 130], leash: false, y: 0.6 }, o), run = '<kbd>◀</kbd><kbd>▶</kbd> run <kbd>▲</kbd> jump';
  Object.assign(LEVELS.find(l => l.name === 'The Grand Collector'), {
    mode: 'collector', drawn: true, big: true, noTiles: true, ownArt: ['='], noFalls: true, flowRooms: true, stomp: false, recordName: 'The Grand Collector 2', music: 'boss', scenes: ['c10vault', 'c10dome', 'c10walk', 'c10sky', 'c10sky2', 'c10dawn'],
    tip: 'He stole a piece of every world. Get all nine back, together!',
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>S</kbd> let go', bo: '<kbd>←</kbd><kbd>→</kbd> run <kbd>↑</kbd> jump <kbd>↓</kbd> let go' },
    howTo: ['He is far too big to fight. Trick him!', 'Nobody is ever out: a bonk only costs you a medal'],
    rooms: [
      Object.assign(R0, { title: 'The Vault', sub: 'Shhh...', cam: cam({ zoom: 1.15, look: 110, y: 0.7 }), theme: { scene: 'c10vault' } }),
      Object.assign(R1, { title: 'The Rotunda', sub: 'Stand together, then run!', cam: cam({ zoom: 0.95, y: 0.74 }), theme: { scene: 'c10dome' } }),
      Object.assign(R2, { title: 'Up the Giant', sub: 'He is going for a walk. Climb!', cam: cam({ zoom: 1.12, look: 30, y: 0.62 }), theme: { scene: 'c10walk' } }),
      Object.assign(R3, { title: 'Down the Hatch', sub: 'Throw each other at the pepper', cam: cam({ zoom: 0.95, min: 0.62, look: 20, pad: [260, 190] }) }),
      Object.assign(R4, { title: 'Hold On!', sub: 'Run to his hat to dive, to his boots to climb', cam: cam({ zoom: 0.8 }), theme: { scene: 'c10sky' } }),
      Object.assign(R5, { title: 'The Last Piece', sub: 'Grab the levers!', cam: cam({ zoom: 0.95, min: 0.7, look: 40, y: 0.72 }), theme: { scene: 'c10dawn' } }),
    ],
  });
})();

Object.assign(Sfx.extra, {
  gcWake() { this.tone(70, 1.1, 'sawtooth', 0.12, 130); this.noise(0.9, { f: 200, to: 900, vol: 0.09 }); [880, 660, 880, 660].forEach((f, i) => this.tone(f, 0.16, 'square', 0.03, null, 0.3 + i * 0.18)); },
  gcRoar() { this.tone(98, 0.9, 'sawtooth', 0.13, 62); this.tone(147, 0.7, 'square', 0.05, 80); this.noise(0.7, { f: 700, to: 160, vol: 0.1 }); },
  gcStep() { this.noise(0.22, { f: 220, to: 50, vol: 0.13 }); this.tone(60, 0.26, 'sine', 0.13, 34); },
  gcSlam() { this.noise(0.26, { f: 600, to: 70, vol: 0.18 }); this.tone(82, 0.3, 'triangle', 0.16, 36); },
  gcLock() { this.tone(330, 0.09, 'square', 0.03, 440); this.tone(440, 0.12, 'square', 0.03, 660, 0.1); },
  gcClang() { for (const [f, v, d] of [[311, 0.12, 0.9], [466, 0.09, 0.8], [740, 0.06, 0.6], [1245, 0.03, 0.4]]) this.tone(f, d, 'triangle', v, f * 0.99); this.noise(0.1, { f: 4000, to: 900, vol: 0.12 }); },
  gcPiece() { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.26, 'triangle', 0.08, null, i * 0.07)); this.tone(1568, 0.6, 'sine', 0.05, null, 0.36); },
  gcGrab() { this.tone(520, 0.14, 'sine', 0.08, 240); this.noise(0.08, { f: 900, to: 300, vol: 0.08 }); },
  gcToss() { this.tone(240, 0.3, 'sine', 0.09, 900); },
  gcCoin() { this.noise(0.4, { f: 300, to: 420, vol: 0.07 }); },
  gcGate() { this.noise(0.3, { f: 900, to: 300, vol: 0.09 }); this.tone(150, 0.25, 'square', 0.03, 220); },
  gcRing() { this.tone(660, 0.1, 'triangle', 0.07, 990); this.noise(0.05, { f: 2600, vol: 0.05 }); },
  gcHatch() { this.noise(0.5, { f: 1200, to: 300, vol: 0.1 }); this.tone(110, 0.5, 'sawtooth', 0.06, 220); },
  gcSteam() { this.noise(1.2, { f: 1500, to: 2600, vol: 0.05 }); },
  gcSwat() { this.noise(0.3, { f: 400, to: 1800, vol: 0.09 }); },
  gcGulp() { this.tone(300, 0.5, 'sine', 0.15, 70); this.tone(140, 0.3, 'sine', 0.12, 60, 0.35); },
  gcSaw(k) { this.tone(200 + 60 * k, 0.24, 'sine', 0.09, 480 + 160 * k); this.noise(0.06, { f: 500, vol: 0.08 }); },
  gcPuff() { this.noise(0.4, { f: 2200, to: 900, vol: 0.09 }); this.tone(392, 0.18, 'triangle', 0.06, 588); },
  gcAah(k) { this.tone(180 + k * 60, 0.6, 'sawtooth', 0.06, 260 + k * 90); this.noise(0.5, { f: 500, to: 1600, vol: 0.05 }); },
  gcChoo() { this.noise(0.8, { f: 3200, to: 200, vol: 0.24 }); this.tone(500, 0.5, 'sawtooth', 0.12, 60); },
  gcBell() { for (const [f, v, d] of [[196, 0.16, 1.8], [392, 0.09, 1.4], [523, 0.05, 1], [1047, 0.03, 0.7]]) this.tone(f, d, 'sine', v, f * 0.996); this.noise(0.08, { f: 1800, vol: 0.1 }); },
  gcMiss() { [330, 294, 262].forEach((f, i) => this.tone(f, 0.14, 'square', 0.035, null, i * 0.12)); },
  gcThunder() { this.noise(1.3, { f: 240, to: 50, vol: 0.11 }); this.tone(55, 0.9, 'sine', 0.08, 30); },
  gcFall() { this.tone(900, 2, 'sine', 0.08, 110); },
  gcSuck() { this.noise(0.9, { f: 260, to: 700, vol: 0.06 }); },
  gcSwell(k) { this.tone(90 + 40 * k, 0.4, 'sawtooth', 0.08, 130 + 70 * k); },
  gcBoom() { this.noise(1.1, { f: 1400, to: 50, vol: 0.26 }); this.tone(70, 0.9, 'triangle', 0.18, 28); },
  gcTiny() { this.tone(1200, 0.08, 'square', 0.03, 1500); this.tone(1000, 0.1, 'square', 0.03, 1300, 0.12); },
});
PICKUP_ART.treasure = (c, t) => Quill.bare(() => { const k = Math.cos(t * 2.6); ctx.save(); if (Math.abs(k) < 0.999) ctx.scale(Math.max(0.16, Math.abs(k)), 1); blitSprite(artSprite('gctreasure', 26, 26, 13, 13, c => { c = Quill.raw(c); const O = (r, x = 0, y = 0) => GCbot.oval(x, y, r); GCbot.metal(c, O(9.6), GCbot.brass, { seed: 5, w: 1.7 }); Quill.ink(c, O(7), 0.9, 'rgba(58,32,16,0.8)', {}); const S = Quill.path(g => { for (let i = 0; i < 10; i++) { const a = -1.571 + i * 0.6283, d = i & 1 ? 2.3 : 5.2; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d); } g.closePath(); }); Quill.fill(c, S, '#f0d696'); Quill.ink(c, S, 0.9, GCbot.INK, {}); }, 2), 0, 0); ctx.restore(); });

MODES.collector = {
  legend: '<kbd>◀</kbd><kbd>▶</kbd> run <kbd>▲</kbd> jump <kbd>▼</kbd> let go',
  medals: { bronze: 'Bring all nine pieces home', goals: [{ key: 'time', gold: 270, silver: 420 }, { key: 'bonks', gold: 8, silver: 24, word: 'bonk' }, { key: 'treasure', gold: 60, silver: 35, more: true, word: 'treasure' }] },
  medalValues() { return { bonks: G.mst.bonks, treasure: Pickups.got }; },
  stats() { return [['Treasure', Pickups.got + ' of ' + Pickups.total], ['Bonks', G.mst.bonks]]; },
  resultTitle: () => 'You beat the Grand Collector!',

  setup(st) { Object.assign(st, { bonks: 0, got: [], fly: [], holds: [null, null], noGrab: [0, 0], safe: [null, null], hurtT: [0, 0], f: { mood: 'sleep', lx: 0, ly: 0, jaw: 0, say: null, hurt: 0 }, wipe: null, wx: 0 }); this.enter(st, 0); },
  room(n) { this.enter(G.mst, n); },
  enter(st, n) { st.r = n; st.t = 0; st.holds = [null, null]; st.noGrab = [0, 0]; st.hurtT = [0, 0]; st.birds = []; st.smoke = []; st.safe = G.level.spawns.map(s => ({ x: s.x, y: s.y })); Pickups.list = []; st.f.say = null; ['v', 'h', 'b', 'c', 's', 'e'].forEach((k, i) => { st[k] = i === n ? { t: 0 } : null; }); this['room' + n](st, true); },
  // on to the next place; the picture closes his way first (GCart.wipe)
  leave(st, kind) { if (st.wipe && !st.wipe.out) return; st.wipe = { kind, t: 0, out: false }; },
  // (closed until the painters in the background have the next place)
  wipeStep(st, dt) { const w = st.wipe; if (!w) return; if (w.out && w.t < 0.04 && Painters.busy() && (w.hold = (w.hold || 0) + 1) < 100) { G.freeze = Math.max(G.freeze || 0, 0.05); return; } w.t += dt; if (!w.out && w.t >= 0.55) { w.out = true; w.t = 0; nextRoom(); } else if (w.out && w.t >= 0.6) st.wipe = null; },
  feet: p => p.y + PH, mid: p => p.x + PW / 2,
  at(x, y) { const r = G.level.grid[Math.floor(y / T)]; return (r && r[Math.floor(x / T)]) || '.'; },
  under(x, y) { for (let ty = Math.max(0, Math.floor((y - 4) / T)); ty < G.level.rows; ty++) { const c = this.at(x, ty * T + 2); if (c === '#' || c === '=') return ty * T; } return G.level.rows * T; },
  face(st, mood, secs = 0) { st.f.mood = mood; st.f.moodT = secs; },
  say(st, s, secs = 2) { st.f.say = { s, t: secs }; },
  gems(pts) { for (const [x, y] of pts) Pickups.add('treasure', x, y, { r: 18 }); },
  row(n, x0, y0, x1, y1, up) { Pickups.line('treasure', n, x0, y0, x1, y1, up); for (const q of Pickups.list) q.r = 18; },

  // one of the nine comes home: it flies up to its place at the top of the picture
  piece(st, x, y) { const i = st.got.length; if (i > 8) return; st.got.push(0); st.fly.push({ i, x: Cam.sx(x), y: Cam.sy(y), t: 0 }); Sfx.play('gcPiece'); FX.ring(x, y, 90, GC.pieces[i][1], 7, 0.5); FX.sparks(x, y, 30, '#ffe9a8', null, 0, 420); Lumen.flash('#fff1c8', 0.45); Cam.punch(0.07); rumble(0, 0.4, 0.6, 220); rumble(1, 0.4, 0.6, 220); },
  bonk(st, p, vx, vy, word, o = {}) { if (!p.alive || st.hurtT[p.id] > 0 || st.holds[p.id] && !o.held || st.birds.some(b => b.id === p.id)) return false; st.holds[p.id] = null; st.hurtT[p.id] = o.safe || 1.5; st.noGrab[p.id] = 0.5; st.bonks++; p.vx = vx; this.fling(p, vy); p.stun = Math.max(p.stun, o.stun === undefined ? 0.45 : o.stun); p.sx = 1.4; p.sy = 0.6; Sfx.play('stomp'); FX.hit(this.mid(p), p.y + 12, { k: 0.7 }); if (word) FX.word(word, this.mid(p), p.y - 26, '#fff1c8', 24); rumble(p.id, 0.8, 0.5, 200); return true; },
  // drawn puffs of smoke, steam and fire (GCart.smokes paints them): n of them from (x, y), going out in every direction at up to v
  puffs(st, x, y, n, kind = 'steam', size = 0.4, v = 60, life = 0.8) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = Math.sqrt(Math.random()) * v; st.smoke.push({ x: x + Math.cos(a) * 6, y: y + Math.sin(a) * 6, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 20, a, t: 0, life: life * (0.6 + Math.random() * 0.7), size: size * (0.6 + Math.random() * 0.7), kind }); } },
  // thrown up: a jump pressed at the same moment must not turn the throw into an ordinary jump
  fling(p, vy) { p.vy = vy; p.grounded = false; p.offT = 0.06; p.jumping = false; p.coyote = 0; p.jumpBuf = 0; p.pendingJump = false; p.onMover = null; },
  // a hero kept in one place (on a ring, in his hand): put there before and after the engine's own step
  pin(p, x, y, pose) { p.x = x - PW / 2; p.y = y; p.vx = p.vy = 0; p.grounded = false; p.coyote = 0; p.jumpBuf = 0; p.pendingJump = false; p.onMover = null; if (pose) heroPose(p.id, pose); },
  // a tin bird brings back whoever fell: to the side of their friend, or to where they last stood
  bird(st, p) { if (st.birds.some(b => b.id === p.id)) return; st.holds[p.id] = null; st.bonks++; st.birds.push({ id: p.id, t: 0, x: this.mid(p), y: p.y }); Sfx.play('gcToss'); },
  birdTo(st, b) { const o = G.players[1 - b.id], ok = o.alive && !st.birds.some(q => q.id === o.id) && (o.grounded || st.holds[o.id]); if (st.r === 4) { const s = st.s; return [GC.sky.cx + (b.id ? 60 : -60), s.y - 90]; } if (ok) b.to = [clamp(this.mid(o) + (b.id ? 26 : -26), 45, G.level.cols * T - 45), o.y - 70]; else if (!b.to) { const q = st.safe[b.id]; b.to = [q.x + PW / 2, q.y - 60]; } return b.to; },
  birdStep(st, dt) { for (const b of st.birds) { const p = G.players[b.id], to = this.birdTo(st, b); b.t += dt; const k = clamp(b.t / 1.05, 0, 1), e = k * k * (3 - 2 * k); b.cx = b.x + (to[0] - b.x) * e; b.cy = b.y + (to[1] - b.y) * e - Math.sin(k * 3.14) * 40; this.pin(p, b.cx, b.cy, 'hang'); if (k >= 1) { b.done = true; p.vy = 60; st.hurtT[p.id] = 0.8; this.puffs(st, b.cx, b.cy, 4, 'steam', 0.24, 40, 0.5); } } st.birds = st.birds.filter(b => !b.done); },
  // rings to hang on: list of [x, y]; both held at once is what most of them wait for
  ringStep(st, rings) {
    rings.forEach(([x, y, dn = 0], i) => { for (const p of G.players) { if (!p.alive || st.holds[p.id] || st.noGrab[p.id] > 0 || p.stun > 0 || st.birds.some(b => b.id === p.id) || st.holds.some(h => h && h.i === i)) continue; if (!p.grounded && Math.abs(this.mid(p) - x) < 32 + dn / 3 && Math.abs(p.y - y - dn) < 28) { st.holds[p.id] = { i, x, y, dy: dn }; Sfx.play('gcRing'); FX.ring(x, y, 30, PCOL[p.id], 4); } } });
    // (down lets go. Jump doesn't, or whoever jumps again and again to reach a ring loses it at once; only from a lever that is done)
    for (const p of G.players) { const h = st.holds[p.id]; if (!h) continue; if (p.pendingJump && !(h.free && st.r === 5 && st.e.crank[h.i] >= 1)) p.pendingJump = false; if (p.input.down || p.pendingJump) { const j = p.pendingJump; st.holds[p.id] = null; st.noGrab[p.id] = 0.4; p.vy = j ? -420 : 40; p.pendingJump = false; continue; } h.free = true; this.pin(p, h.x, h.y + (h.dy || 0), 'hang'); }
  },

  // ---------- every step
  pre(dt) {
    const st = G.mst; for (const k of [0, 1]) { st.noGrab[k] -= dt; st.hurtT[k] -= dt; } this.birdStep(st, dt); for (const p of G.players) { const h = st.holds[p.id]; if (h && !h.free && p.pendingJump) p.pendingJump = false; } if (this['pre' + st.r]) this['pre' + st.r](st, dt);
  },
  step(dt) {
    const st = G.mst, f = st.f; st.t += dt; this.wipeStep(st, dt); if (G.mode !== 'play') return; Pickups.step(); for (const q of st.fly) q.t += dt; for (const q of st.smoke) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - 2.4 * dt; q.vy = q.vy * (1 - 2.4 * dt) - 30 * dt; } st.smoke = st.smoke.filter(q => q.t < q.life); for (const q of st.fly) if (q.t > 1.5 && !st.got[q.i]) { st.got[q.i] = 1; Sfx.play('gcRing'); } st.fly = st.fly.filter(q => q.t < 1.55);
    if (f.moodT > 0 && (f.moodT -= dt) <= 0) f.mood = 'angry'; if (f.say && (f.say.t -= dt) <= 0) f.say = null; f.jaw = approach(f.jaw, f.say || f.mood === 'roar' || f.open ? 1 : 0, dt * 6); f.hurt = Math.max(0, f.hurt - dt * 2);
    for (const p of G.players) if (p.alive && p.grounded && p.tileGround && !st.holds[p.id]) st.safe[p.id] = { x: p.x, y: p.y }; this['room' + st.r](st, false, dt); const L = G.level; for (const p of G.players) if (p.alive && p.y > L.rows * T - 6 && !st.wipe) this.bird(st, p);
  },
  look(st, x, y, dt) { const f = st.f; f.lx += (x - f.lx) * Math.min(1, dt * 4); f.ly += (y - f.ly) * Math.min(1, dt * 4); },

  // ---------- 0 The Vault
  room0(st, first, dt) {
    const V = GC.vault, v = st.v, fy = V.fy; if (first) {
      Object.assign(v, { ph: 'sneak', fx: 3 * T, sp: 0, gates: V.gates.map(([x, p]) => ({ x, p, up: 0, lo: 0 })), slams: [], coins: [], nS: 0, nC: 0, held: null, door: 0, crumble: 0 }); this.face(st, 'sleep');
      this.row(5, 30 * T, fy - 26, 36.2 * T, fy - 26, 70); this.row(4, 43 * T, fy - 20, 45 * T, fy - 20, 0); this.gems([[49 * T, 15.6 * T], [47 * T, 16.7 * T], [51 * T, 16.7 * T]]); this.row(4, 61 * T, 14 * T, 66 * T, 14 * T, 0); this.row(4, 61 * T, 18 * T, 66 * T, 18 * T, 0); this.row(3, 75 * T, 14 * T, 77.4 * T, 14 * T, 0); this.row(3, 75 * T, 18 * T, 77.4 * T, 18 * T, 0); this.row(4, 86 * T, 14 * T, 91 * T, 13.4 * T, 0); this.row(3, 95 * T, 16 * T, 100 * T, 16 * T, 14); for (const [x, y] of [[108.5, 16], [111.5, 15], [114.5, 14], [117.5, 14], [120.5, 15], [123.5, 16]]) Pickups.add('treasure', x * T, y * T, { r: 18 }); this.row(5, 133 * T, 18 * T, 143 * T, 15.6 * T, 0); this.row(5, 150 * T, 18.2 * T, 158 * T, 18.2 * T, 0); return;
    }
    v.t += dt; const P = G.players.filter(p => p.alive), free = P.filter(p => !st.birds.some(b => b.id === p.id) && !(v.held && v.held.id === p.id)), lead = Math.max(...P.map(p => p.x)), last = free.length ? Math.min(...free.map(p => p.x)) : lead; for (const p of P) p.mood = v.ph === 'sneak' ? null : v.ph === 'wake' ? 'scared' : p.x - v.fx < 260 ? 'scared' : 'wow';
    if (v.ph === 'sneak') { Cam.show(1 * T, 0, 960, 640, 0.3); this.look(st, (this.mid(P[0]) - V.case) / 300, 0.4, dt); const p = P.find(p => Math.abs(this.mid(p) - V.case) < 44 && p.y < 16.6 * T && p.y > 13.6 * T); if (p) { v.ph = 'wake'; v.t = 0; this.piece(st, V.case, 15.6 * T); Cam.show(2 * T, 0, 32 * T, 24 * T * 0.95, 2.7); for (const q of P) q.stun = Math.max(q.stun, 0.6); } return; }
    if (v.ph === 'wake') {
      const at = s => v.t >= s && v.t - dt < s; if (at(0.5)) { this.face(st, 'wake'); Sfx.play('gcWake'); fxShake(0.35); } if (at(1.15)) { this.face(st, 'roar'); this.say(st, 'MINE!', 1.5); Sfx.play('gcRoar'); fxShake(0.6); Lumen.flash('#ffb0a0', 0.3); } if (v.t > 0.5 && Math.random() < dt * 26) FX.shards((9 + Math.random() * 18) * T, 60 + Math.random() * 120, 2, ['#a98142', '#5c4022', '#d6ae5c'], 120); v.crumble = clamp((v.t - 0.5) / 1.6, 0, 1);
      if (at(2.2)) { v.ph = 'run'; v.t = 0; v.fx = Math.min(14 * T, last - 300); this.face(st, 'angry'); Sfx.play('gcSlam'); fxShake(0.7); for (let i = 0; i < 14; i++) FX.dust((6 + i * 1.6) * T, fy, 1, 3); } return;
    }
    // he comes after them, faster when they are far ahead
    const gap = last - v.fx, want = v.ph === 'out' ? 0 : v.held ? 30 : gap > 560 ? 330 : gap > 380 ? 262 : gap > 300 ? 214 : gap > 220 ? 182 : 142; v.sp = approach(v.sp, want, 420 * dt); v.fx += v.sp * dt; Cam.lead = v.ph === 'run' ? { x: Math.max(v.fx + 10, last - 330), y: fy - 120 } : null; this.look(st, 0.9, 0.3, dt); if (Math.floor(v.fx / 170) !== Math.floor((v.fx - v.sp * dt) / 170)) { Sfx.play('gcStep'); fxShake(0.16); Cam.kick(0, 4); FX.dust(v.fx - 30, fy, 1, 6); }
    // caught: up to his eye, a good look, and he throws you on (he wants to run some more)
    if (!v.held && v.ph === 'run') { const p = free.find(p => p.x < v.fx + 34 && st.hurtT[p.id] <= 0); if (p) { v.held = { id: p.id, t: 0, x: this.mid(p), y: p.y }; st.bonks++; Sfx.play('gcGrab'); this.say(st, ['Gotcha!', 'Ooh, shiny!', 'What is this?'][st.bonks % 3], 1.2); } }
    if (v.held) { const h = v.held, p = G.players[h.id]; h.t += dt; const k = clamp(h.t / 0.4, 0, 1), x = h.x + (v.fx - 40 - h.x) * k, y = h.y + (250 - h.y) * k + Math.sin(h.t * 16) * 5 * k; this.pin(p, x, y, 'hang'); p.mood = 'scared'; if (h.t > 1.25) { v.held = null; const o = other(p); p.x = Math.max(v.fx + 60, (o.alive ? o.x : v.fx) - 40); for (let n = 0; n < 20 && [p.x - 6, p.x + PW + 6].some(x => [204, 234, 300].some(y => this.at(x, y) === '#')); n++) p.x += 8; p.y = 200; p.vx = 330; p.vy = -260; p.stun = 0.25; st.hurtT[h.id] = 1.4; Sfx.play('gcToss'); this.face(st, 'laugh', 1.2); } }
    // gates: a plate in one lane opens the gate in the other
    for (const g of v.gates) { for (const p of free) { const on = p.grounded && Math.abs(this.mid(p) - (g.p + 0.5) * T) < 26; if (on && Math.abs(this.feet(p) - 15 * T) < 4 && !g.lo) { g.lo = 0.01; this.openGate(g, 16, 3); } if (on && Math.abs(this.feet(p) - fy) < 4 && !g.up) { g.up = 0.01; this.openGate(g, 11, 4); } } for (const k of ['up', 'lo']) if (g[k]) g[k] = Math.min(1, g[k] + dt * 4); if (v.fx > g.x * T - 190 && (!g.up || !g.lo)) { if (!g.lo) this.openGate(g, 16, 3); if (!g.up) this.openGate(g, 11, 4); g.up = g.up || 0.01; g.lo = g.lo || 0.01; Sfx.play('gcSlam'); fxShake(0.4); FX.shards(g.x * T, 15 * T, 26, ['#c8a45a', '#8a6a3a', '#5f5b5e'], 420); } }
    // big coins roll out of his pockets, and his other hand comes down ahead (it has to be done with one place before it goes to the next)
    if (v.nC < V.coins.length && lead > V.coins[v.nC] * T) { v.nC++; v.coins.push({ x: v.fx - 30, y: fy - 27, a: 0 }); Sfx.play('gcCoin'); this.say(st, 'Catch!', 1); }
    for (const c of v.coins) { c.x += 400 * dt; c.a += 400 / 27 * dt; const g = this.at(c.x, fy + 4) === '#'; if (!g) { c.vy = (c.vy || 0) + 1600 * dt; c.y += c.vy * dt; } for (const p of free) if (Math.abs(this.mid(p) - c.x) < 32 && Math.abs(p.y + 13 - c.y) < 36) this.bonk(st, p, 300, -360, 'Clonk!'); } v.coins = v.coins.filter(c => c.y < 800 && c.x < 126 * T);
    if (v.nS < V.slams.length && lead > V.slams[v.nS] * T && v.slams.every(s => s.t > 1.05)) { v.nS++; const x = lead + 170; v.slams.push({ x, y: this.under(x, 12 * T), t: 0 }); Sfx.play('gcLock'); }
    for (const s of v.slams) { s.t += dt; if (s.t >= 0.85 && !s.hit) { s.hit = true; Sfx.play('gcSlam'); fxShake(0.45); FX.dust(s.x, s.y, 0, 16); for (const p of free) if (Math.abs(this.mid(p) - s.x) < 72 && this.feet(p) > s.y - 90) this.bonk(st, p, Math.sign(this.mid(p) - s.x || 1) * 220, -330, 'Squish!'); } } v.slams = v.slams.filter(s => s.t < 2.1);
    if (lead > 138 * T && v.ph === 'run') v.door = Math.min(0.72, v.door + dt / 8);
    if (v.ph === 'run' && P.length === 2 && !v.held && !st.birds.length && last > (V.door + 2.4) * T) { v.ph = 'out'; v.t = 0; this.say(st, 'Come BACK here!', 2); } if (v.ph === 'out') { v.door = Math.min(1, v.door + dt * 5); if (v.t > 0.35 && v.t - dt <= 0.35) { Sfx.play('gcClang'); fxShake(0.7); Cam.kick(10, 0); } if (v.t > 1.1) this.leave(st, 'hand'); }
  },
  openGate(g, y, h) { for (let i = 0; i < h; i++) G.level.grid[y + i][g.x] = '.'; Sfx.play('gcGate'); FX.sparks(g.x * T + 15, (y + h) * T, 10, '#ffe08a'); },

  // ---------- 1 The Rotunda: a hand for each of you
  room1(st, first, dt) {
    const K = GC.hall, h = st.h; if (first) { Object.assign(h, { ph: 'in', t: 0, n: 0, slams: 0, hands: [0, 1].map(k => ({ k, x: k ? 860 : 340, y: K.top, ty: K.fy, hit: 0 })), waves: [], drop: null, sweep: null, belly: 0, broke: 0 }); this.face(st, 'angry'); this.gems([[4 * T, 15 * T], [6 * T, 15 * T], [34 * T, 15 * T], [36 * T, 15 * T]]); return; }
    h.t += dt; Cam.show(clamp((G.players[0].x + G.players[1].x) / 2 - 522, 0, 134), 68, 1066, 600, 0.3); const P = G.players, at = s => h.t >= s && h.t - dt < s, go = ph => { h.ph = ph; h.t = 0; }; this.look(st, clamp((P[0].x + P[1].x) / 2 - K.cx, -500, 500) / 500, 0.8, dt); for (const q of h.hands) q.hit = Math.max(0, q.hit - dt * 1.4); h.belly = approach(h.belly, (h.ph === 'dizzy' && h.n % 2 === 0) || h.drop ? 1 : 0, dt * 3); if (h.gone) for (const p of P) if (p.y > 690) { p.y = 690; p.vy = 0; }
    for (const p of P) p.mood = h.ph === 'dizzy' ? 'happy' : h.ph === 'lock' ? 'scared' : null; const near = Math.abs(P[0].x - P[1].x) < 78 && Math.abs(P[0].y - P[1].y) < 70; h.near = near;
    const clang = (a, b) => { h.n++; h.slams = 0; h.miss = 0; h.cx = (a.x + b.x) / 2; const y = (a.y + b.y) / 2; a.hit = b.hit = 1; Sfx.play('gcClang'); hitStop(0.12); fxShake(0.75); FX.ring(h.cx, y, 150, '#fff1c8', 10, 0.45); FX.sparks(h.cx, y, 40, '#ffd76a', null, 0, 560); FX.word('CLANG!', h.cx, y - 60, '#ffd447', 44); Lumen.flash('#fff1c8', 0.5); st.f.hurt = 1; this.face(st, 'dizzy'); this.say(st, ['Ow! My thumbs!', 'OUCH! My other thumbs!', 'Stop that!', 'That does it!'][h.n - 1], 2); go('dizzy'); };
    const follow = (q, sp, wob) => { const p = P[q.k], x = clamp(this.mid(p), 90, 1110); q.x += clamp(x - q.x, -sp * dt, sp * dt); q.y += (K.top + Math.sin(h.t * 3 + q.k * 2) * wob - q.y) * Math.min(1, dt * 6); };
    if (h.ph === 'in') { if (at(0.2)) this.say(st, 'You are in MY hands now!', 2.2); for (const q of h.hands) follow(q, 200, 10); if (h.t > 1.6) go('hover'); }
    else if (h.ph === 'hover') { const fast = 380 + h.n * 70; for (const q of h.hands) follow(q, fast, 10); if (h.t > (h.slams ? 1.5 : 2) - h.n * 0.12) { if (h.n % 2 && P.some(p => this.feet(p) > K.fy - 10)) { go('wind'); h.got = false; Sfx.play('gcLock'); this.say(st, 'Hold STILL!', 1.4); } else if (h.n > 1 && h.slams === 1) { h.slams++; go('sweep'); h.sweep = { d: Math.random() < 0.5 ? 1 : -1, x: 0 }; h.sweep.x = h.sweep.d > 0 ? -140 : 1340; Sfx.play('gcLock'); } else { go('lock'); Sfx.play('gcLock'); for (const q of h.hands) { q.lx = q.x; q.ty = this.under(q.x, P[q.k].y); } } } }
    else if (h.ph === 'lock') { for (const q of h.hands) { q.x = q.lx + Math.sin(h.t * 70) * 3; q.y = K.top - Math.min(1, h.t / 0.3) * 34; } if (h.t > 0.62) go('slam'); }
    else if (h.ph === 'slam') {
      const [a, b] = h.hands, clash = Math.abs(a.lx - b.lx) < K.half * 2 - 12 && Math.abs(a.ty - b.ty) < 50, k = Math.min(1, h.t / 0.15); for (const q of h.hands) { q.x = q.lx; q.y = K.top - 34 + (q.ty - 58 - K.top + 34) * (clash ? k * 0.62 : k * k); }
      if (clash && k >= 1) { clang(a, b); return; }
      if (k >= 1) { h.slams++; Sfx.play('gcSlam'); fxShake(0.4); Cam.kick(0, 9); for (const q of h.hands) { FX.dust(q.x, q.ty, 0, 14); for (const d of [-1, 1]) if (q.ty === K.fy) h.waves.push({ x: q.x + d * 50, d, t: 0 }); for (const p of P) if (Math.abs(this.mid(p) - q.x) < K.half + 6 && this.feet(p) > q.ty - 60 && this.feet(p) < q.ty + 6) { this.bonk(st, p, Math.sign(this.mid(p) - q.x || (p.id ? 1 : -1)) * 260, -300, 'Splat!'); } } go('rest'); }
    }
    else if (h.ph === 'rest') { if (h.t > 0.85) go('hover'); }
    // both fists slide in along the floor, and meet in the middle if nobody is in between (the third time they meet all the same)
    else if (h.ph === 'wind') { for (const q of h.hands) { const x = q.k ? 1140 : 60; q.x += (x - q.x) * Math.min(1, dt * 6); q.y += (K.fy - 48 - q.y) * Math.min(1, dt * 6); } if (h.t > 1.15) { go('clap'); Sfx.play('gcSwat'); } }
    else if (h.ph === 'clap') { const [a, b] = h.hands, sp = 500 + h.n * 45; a.x += sp * dt; b.x -= sp * dt; a.y = b.y = K.fy - 48; if (Math.random() < dt * 40) FX.dust(a.x - 50, K.fy, -1, 1), FX.dust(b.x + 50, K.fy, 1, 1); for (const q of h.hands) for (const p of P) if (Math.abs(this.mid(p) - q.x) < 52 && this.feet(p) > K.fy - 46 && this.bonk(st, p, (q.k ? -1 : 1) * 260, -420, 'Boof!')) h.got = true; if (b.x - a.x < K.half * 2 - 4) { if (h.got && (h.miss = (h.miss || 0) + 1) < 3) { this.say(st, 'Got you!', 1.2); this.face(st, 'laugh', 1.2); go('rest'); h.t = 0.35; } else clang(a, b); return; } }
    else if (h.ph === 'sweep') { const s = h.sweep, q = h.hands[s.d > 0 ? 0 : 1], o = h.hands[s.d > 0 ? 1 : 0]; follow(o, 300, 10); if (h.t < 0.9) { q.x += (s.d > 0 ? 40 - q.x : 1160 - q.x) * Math.min(1, dt * 6); q.y += (K.fy - 48 - q.y) * Math.min(1, dt * 6); s.x = q.x; } else { if (at(0.9)) Sfx.play('gcSwat'); q.x += s.d * 620 * dt; q.y = K.fy - 48; for (const p of P) if (Math.abs(this.mid(p) - q.x) < 62 && this.feet(p) > K.fy - 54) this.bonk(st, p, s.d * 380, -330, 'Whoosh!'); if ((s.d > 0 && q.x > 1190) || (s.d < 0 && q.x < 10)) { h.sweep = null; go('hover'); h.slams++; } } }
    else if (h.ph === 'dizzy') {
      for (const q of h.hands) { const s = q.k ? 1 : -1; q.x += ((h.cx + s * 170) - q.x) * Math.min(1, dt * 5); q.y += (K.top - 10 + Math.sin(h.t * 22 + q.k) * 7 - q.y) * Math.min(1, dt * 5); }
      if (h.n < K.need && h.n % 2) { if (h.t > 1.7) { this.face(st, 'angry'); go('hover'); } } else if (st.got.length < 1 + h.n / 2) { if (at(0.7)) { h.drop = { x: K.cx, y: 380, vx: (Math.random() < 0.5 ? -1 : 1) * 120, vy: -420, i: st.got.length }; Sfx.play('gcHatch'); } }
      else if (h.n < K.need) { this.face(st, 'angry'); go('hover'); }
      else if (h.t > 1.3) { go('break'); this.face(st, 'roar'); this.say(st, 'ENOUGH!', 2); Sfx.play('gcRoar'); }
    }
    else if (h.ph === 'break') { for (const q of h.hands) { const s = q.k ? 1 : -1, up = h.t < 1; q.x += (K.cx + s * 150 - q.x) * Math.min(1, dt * 6); q.y = up ? q.y + (170 - q.y) * Math.min(1, dt * 6) : Math.min(K.fy + 60, q.y + 2600 * dt); } if (at(1.18)) { Sfx.play('gcBoom'); fxShake(1); hitStop(0.08); h.broke = 0.01; for (let i = 0; i < 12; i++) FX.shards(100 + i * 90, K.fy, 8, ['#c8b48a', '#8a7a68', '#ffd76a'], 520); } if (h.broke) { h.broke += dt; if (h.broke > 0.5 && !h.gone) { h.gone = true; for (let y = 20; y < 24; y++) for (let x = 1; x < 39; x++) G.level.grid[y][x] = '.'; for (let y = 16; y < 17; y++) for (let x = 1; x < 39; x++) G.level.grid[y][x] = '.'; Sfx.play('gcFall'); } if (h.broke > 0.8) this.leave(st, 'dust'); } }
    // rings run along the floor from where a fist came down
    for (const w of h.waves) { w.t += dt; w.x += w.d * 330 * dt; for (const p of P) if (w.t < 1 && p.grounded && Math.abs(this.mid(p) - w.x) < 13 && Math.abs(this.feet(p) - K.fy) < 6) this.bonk(st, p, w.d * 160, -380, 'Whoop!', { stun: 0.2 }); } h.waves = h.waves.filter(w => w.t < 1 && w.x > 30 && w.x < 1170);
    // how his fists are turned: upright, or on their side along the floor (and they stay like that as long as they rest there)
    for (const q of h.hands) { const s = q.k ? 1 : -1, side = h.ph === 'wind' || h.ph === 'clap' || (h.sweep && q === h.hands[h.sweep.d > 0 ? 0 : 1]), a = side ? s * 1.5708 : h.ph === 'rest' ? q.a || 0 : h.ph === 'dizzy' ? s * 0.5 : 0; q.a = (q.a || 0) + (a - (q.a || 0)) * Math.min(1, dt * 9); }
    // over two heroes who stand together the fists hang side by side, not one inside the other (q.off: only how they are drawn)
    { const [a, b] = h.hands, d = b.x - a.x; if (Math.abs(d) > 24 || !h.sg) h.sg = d < 0 ? -1 : 1; const o = Math.abs(a.y - b.y) < 90 ? Math.max(0, 126 - Math.abs(d)) / 2 * h.sg : 0; a.off = approach(a.off || 0, -o, dt * 420); b.off = approach(b.off || 0, o, dt * 420); }
    if (h.drop) { const d = h.drop; d.vy += 1100 * dt; d.x += d.vx * dt; d.y += d.vy * dt; if (d.y > K.fy - 20) { d.y = K.fy - 20; d.vy *= -0.55; d.vx *= 0.8; if (Math.abs(d.vy) > 60) Sfx.play('gcRing'); } d.x = clamp(d.x, 80, 1120); const p = P.find(p => Math.abs(this.mid(p) - d.x) < 32 && Math.abs(p.y + 13 - d.y) < 40); if (p && d.vy > -200) { h.drop = null; this.piece(st, d.x, d.y - 10); this.face(st, 'sad', 1.2); } }
  },

  // ---------- 2 Up the Giant: he walks, they climb
  room2(st, first, dt) {
    const B = GC.body, b = st.b; if (first) {
      Object.assign(b, { t: 0, wait: 0, dn: [0, 0], boots: [0, 1].map(i => Movers.add({ x: i ? 690 : 270, y: 80 * T, w: 240, h: 16, kind: 'boot', i })), knees: [0, 1].map(i => Movers.add({ x: i ? 705 : 345, y: 68 * T, w: 150, h: 14, thin: true, kind: 'knee', i })), hatch: [0, 0], open: [0, 0], steam: 0, swat: null, nSw: 4, pads: [], hand: Movers.add({ x: 470, y: B.hand, w: 260, h: 18, kind: 'hand', off: true }), lift: 0, walk: 0, bugs: [[17, 71, 1], [23, 62, -1], [14, 47, 1], [26, 33, -1]].map(([x, y, d]) => ({ x: x * T, y: y * T, d, t: 0 })) }); this.face(st, 'angry');
      this.row(3, 15.5 * T, 76 * T, 18.5 * T, 76 * T); this.row(3, 21.5 * T, 76 * T, 24.5 * T, 76 * T); this.gems([[11 * T, 73 * T], [29 * T, 73 * T], [17 * T, 70 * T], [23 * T, 70 * T], [14 * T, 64 * T], [26 * T, 64 * T], [20 * T, 61 * T], [10 * T, 61 * T], [30 * T, 61 * T], [9 * T, 55 * T], [31 * T, 55 * T], [15 * T, 46 * T], [25 * T, 46 * T], [10 * T, 43 * T], [30 * T, 43 * T], [20 * T, 40 * T], [13 * T, 37 * T], [27 * T, 37 * T], [20 * T, 34 * T], [11 * T, 32 * T], [29 * T, 32 * T]]); return;
    }
    const P = G.players, at = s => b.t >= s && b.t - dt < s; b.t += dt; b.walk += dt; this.look(st, 0, 1, dt); if (at(0.5)) this.say(st, 'I am going OUT. Shoo!', 2.2); for (const p of P) p.mood = null;
    if (Math.floor(b.walk / 1.2) !== Math.floor((b.walk - dt) / 1.2)) { Sfx.play('gcStep'); fxShake(0.14); Cam.kick(0, 6); const m = b.boots[Math.floor(b.walk / 1.2) & 1]; for (const d of [-90, 0, 110]) FX.dust(m.x + 120 + d, 2546, 0, 4); }
    // the belt runs under their feet, one way and then the other
    b.belt = Math.sin(b.t * 0.7) > 0 ? 1 : -1; for (const p of P) if (p.alive && p.grounded && Math.abs(this.feet(p) - B.belt) < 3 && !st.holds[p.id]) moveX(p, b.belt * 58 * dt, true);
    // two hatches: both rings at once, a good pull, and it springs open
    for (const k of [0, 1]) { if (b.open[k]) { b.open[k] = Math.min(1, b.open[k] + dt * 3); continue; } const H2 = B.hatch[k]; if (!P.some(p => p.y < H2.y + 330)) continue; const both = st.holds[0] && st.holds[1]; b.hatch[k] = both ? b.hatch[k] + dt : Math.max(0, b.hatch[k] - dt * 2); for (const h of st.holds) if (h) h.dy = (both ? Math.sin(b.t * 30) * 2 + b.hatch[k] * 10 : 0) + b.dn[h.i]; if (both && b.hatch[k] > 0.8) { b.open[k] = 0.01; st.holds = [null, null]; st.noGrab = [0.8, 0.8]; for (const p of P) { p.vy = -260; } Sfx.play('gcHatch'); fxShake(0.5); this.piece(st, 600, H2.y + 10); st.f.hurt = 1; this.face(st, 'shock', 1.6); this.say(st, k ? 'My pocket watch!' : 'My showcase!', 2); this.puffs(st, 600, H2.y + 60, 16, 'steam', 0.7, 190, 0.9); if (!k) { b.steam = 0.01; Sfx.play('gcSteam'); } else { b.lift = 0.01; } } }
    // steam from under the belt carries them up past the glass
    if (b.steam) { b.steam += dt; for (const p of P) if (p.alive && p.y > 50 * T - 12 && p.y < B.belt && (Math.abs(this.mid(p) - 270) < 46 || Math.abs(this.mid(p) - 930) < 46) && p.stun <= 0) { if (p.grounded) this.fling(p, -120); p.vy = approach(p.vy, -470, 5200 * dt); p.jumping = false; } }
    // the big coat button throws them up
    for (const p of P) if (p.alive && p.grounded && Math.abs(this.mid(p) - 600) < 56 && Math.abs(this.feet(p) - 44 * T) < 3) { this.fling(p, -950); p.sx = 0.7; p.sy = 1.4; b.btn = 1; Sfx.play('gcSaw', 2); FX.ring(600, 44 * T, 60, '#ffd76a', 5); } b.btn = Math.max(0, (b.btn || 0) - dt * 3);
    // he dusts himself off
    const low = P.reduce((a, p) => (p.y > a.y ? p : a)), hi = P.reduce((a, p) => (p.y < a.y ? p : a)); if (!b.swat && !b.lift && hi.y < 57 * T && (b.nSw -= dt) <= 0) { const p = Math.random() < 0.5 ? low : hi; if (p.y < 57 * T && !st.holds[p.id]) { b.swat = { y: this.feet(p), d: this.mid(p) < 600 ? 1 : -1, t: 0 }; Sfx.play('gcLock'); this.say(st, ['Shoo!', 'Itchy!', 'Dust!'][Math.floor(b.t) % 3], 1.1); } else b.nSw = 0.6; }
    if (b.swat) { const s = b.swat; s.t += dt; s.x = s.d > 0 ? -140 + Math.max(0, s.t - 1.15) * 900 : 1340 - Math.max(0, s.t - 1.15) * 900; if (s.t >= 1.15 && s.t - dt < 1.15) Sfx.play('gcSwat'); if (s.t > 1.15) for (const p of P) if (p.alive && Math.abs(this.mid(p) - s.x) < 74 && this.feet(p) > s.y - 74 && p.y < s.y - 4) this.bonk(st, p, s.d * 330, -260, 'Achoo!', { stun: 0.3 }); if (s.t > 2.9) { b.swat = null; b.nSw = 4.6; } }
    // little wind-up beetles
    for (const q of b.bugs) { if (q.dead) { q.dead += dt; continue; } q.t += dt; const nx = q.x + q.d * 46 * dt; if (this.at(nx + q.d * 14, q.y + 4) !== '=') q.d *= -1; else q.x = nx; for (const p of P) if (p.alive && Math.abs(this.mid(p) - q.x) < 24 && this.feet(p) > q.y - 22 && this.feet(p) < q.y + 8) { if (p.vy > 60 && !p.grounded && this.feet(p) < q.y - 4) { q.dead = 0.01; p.vy = -520; p.jumping = false; Sfx.play('stomp'); FX.shards(q.x, q.y - 8, 12, ['#5a8270', '#cfa352', '#7d5233'], 260); Pickups.add('treasure', q.x, q.y - 46, { r: 20 }); } else this.bonk(st, p, Math.sign(this.mid(p) - q.x || 1) * 200, -300, 'Ouch!', { stun: 0.25 }); } }
    // whoever is far below gets a lift
    if (!b.go) for (const p of P) { const o = other(p); if (p.alive && p.y - o.y > 480 && (o.grounded || st.holds[o.id]) && !st.birds.length && !st.holds[p.id]) this.bird(st, p); }
    // his own hand comes to fetch them
    if (b.lift) { const m = b.hand; m.off = false; if (b.lift < 1) { b.lift = Math.min(1, b.lift + dt * 0.9); if (b.lift === 1) this.say(st, 'Hop on. Snack time!', 2.4); } else if (b.go) { b.go += dt; if (b.go > 3 && !b.gulp) { b.gulp = 0.01; st.f.open = true; } if (b.gulp) { b.gulp += dt; if (b.gulp > 0.75 && b.gulp - dt <= 0.75) { Sfx.play('gcGulp'); st.f.open = false; this.leave(st, 'gulp'); } } } else if (P.every(p => p.alive && p.onMover === m)) { b.go = 0.01; Sfx.play('gcRoar'); this.face(st, 'laugh'); } }
  },
  pre2(st, dt) {
    const B = GC.body, b = st.b, w = Math.sin(b.walk * 2.618); const v = Math.cos(b.walk * 2.618); b.boots.forEach((m, i) => Movers.to(m, i ? 690 - v * 36 : 270 + v * 36, 80 * T + (i ? -w : w) * 26)); b.knees.forEach((m, i) => Movers.to(m, i ? 705 - v * 20 : 345 + v * 20, 68 * T + (i ? -w : w) * 40)); 
    // one hero hangs there and the other one doesn't get up to the free ring: after 8 s its chain comes down to them
    const one = !st.holds[0] !== !st.holds[1] && !b.lift, at = one ? (st.holds[0] || st.holds[1]).i : -1; b.wait = one ? b.wait + dt : st.holds[0] ? b.wait : 0; b.dn = b.dn.map((d, i) => approach(d, one && i !== at && b.wait > 8 ? 54 : 0, dt * (one ? 26 : 80)));
    if (!b.lift) this.ringStep(st, B.hatch[b.open[0] ? 1 : 0].x.map((x, i) => [x, B.hatch[b.open[0] ? 1 : 0].y, b.dn[i]]).filter(() => !b.open[b.open[0] ? 1 : 0]));
    if (b.lift) { const m = b.hand, e = b.lift * b.lift * (3 - 2 * b.lift); if (!b.go) Movers.to(m, 470 + (1 - e) * 760, B.hand + 60 * (1 - e)); else { const u = clamp((b.go - 0.3) / 2.6, 0, 1), q = u * u * (3 - 2 * u); Movers.to(m, 470, B.hand - q * 330); if (b.gulp) for (const p of G.players) { const k = clamp(b.gulp / 0.7, 0, 1); this.pin(p, 600 + (p.id ? 30 : -30) * (1 - k), B.hand - 330 - PH - Math.sin(k * 3.14) * 60 - 30 * k, 'cheer'); p.mood = 'scared'; } } }
  },

  // ---------- 3 Down the Hatch: a see-saw, pepper, and a very big sneeze
  room3(st, first, dt) {
    const K = GC.belly, c = st.c; if (first) { Object.assign(c, { t: 0, a: -1, side: -1, v: K.v0, ends: [-1, 1].map(s => Movers.add({ x: K.px + s * K.arm - 74, y: K.py, w: 148, h: 14, kind: 'end', s })), mid: Movers.add({ x: K.px - 126, y: K.py, w: 252, h: 14, kind: 'mid' }), sacks: K.sacks.map(([x, y]) => ({ x, y, t: 0 })), n: 0, junk: [], nj: 6, idle: 0, was: [null, null], vy: [0, 0], ph: 'play', fog: 0 }); this.gems([[290, 640], [910, 640], [290, 470], [910, 470], [470, 330], [730, 330], [420, 230], [780, 230], [540, 500], [660, 500]]); return; }
    c.t += dt; const P = G.players; for (const p of P) p.mood = c.ph === 'sneeze' ? 'scared' : !p.grounded && p.vy < -300 ? 'happy' : null;
    if (c.ph === 'play') {
      // someone lands on an end: the other end goes up, and so does whoever stands there
      for (const p of P) { const m = c.ends.find(m => p.onMover === m); if (m && c.was[p.id] !== m && c.vy[p.id] > 240) this.saw(st, m.s, p); c.was[p.id] = m || null; c.vy[p.id] = p.vy > 0 ? p.vy : 0; } const near = Math.max(...c.sacks.map(q => (q.t ? 0 : q.y))); c.low = Math.max(K.v0, Math.sqrt(4000 * Math.max(0, 674 - near)) + 70); c.idle += dt; c.v = Math.max(c.low, c.idle > 2.6 ? approach(c.v, K.v0, 300 * dt) : c.v);
      c.since = (c.since || 0) + dt; const ease = clamp((c.since - 18) * 2, 0, 70); /* (a sack nobody gets for a long time is easier to touch) */ for (const q of c.sacks) if (!q.t) { const p = P.find(p => Math.abs(this.mid(p) - q.x) < 36 + ease && Math.abs(p.y + 13 - q.y) < 42 + ease * 0.5); if (p) { q.t = 0.01; c.n++; c.since = 0; Sfx.play('gcPuff'); FX.word(['Pepper!', 'Ah...', 'Aah...', 'Aaah...', 'AAAH...', 'AAAAH...'][Math.min(5, c.n - 1)], q.x, Math.max(q.y - 44, Cam.view().y + 96), '#ffe9b0', 20 + c.n * 3); if (c.n > 1) Sfx.play('gcAah', c.n * 0.4); fxShake(0.1 + c.n * 0.05); c.fog = Math.min(1, c.fog + 0.16); } } else q.t += dt;
      // he is still eating
      c.nj -= dt; if (c.nj <= 0 && c.n > 0) { c.nj = 7.5; const s = c.side * -1; c.junk.push({ x: K.px + s * K.arm, y: -60, vy: 120, k: c.junk.length + Math.floor(c.t), t: 0, s }); Sfx.play('gcLock'); }
      for (const j of c.junk) { j.t += dt; if (j.t < 0.9) continue; j.vy += 1300 * dt; j.y += j.vy * dt; if (j.done) { j.x += j.vx * dt; continue; } const m = c.ends[j.s < 0 ? 0 : 1]; if (j.y > m.y - 24) { j.done = true; j.vy = -460; j.vx = j.s * 150; fxShake(0.4); Sfx.play('gcSlam'); FX.dust(j.x, m.y, 0, 8); for (const p of P) if (p.onMover === m || (Math.abs(this.mid(p) - j.x) < 46 && Math.abs(this.feet(p) - m.y) < 40)) this.bonk(st, p, -j.s * 160, -420, 'Bonk!'); c.v = Math.min(K.v1, c.v + 260); this.saw(st, j.s, null); } } c.junk = c.junk.filter(j => j.y < 1000);
      for (const p of P) if (p.alive && p.grounded && Math.abs(this.feet(p) - K.fy) < 3 && c.vy[p.id] > 300) c.vy[p.id] = 0;
      if (c.n >= c.sacks.length) { c.ph = 'sneeze'; c.t = 0; Sfx.play('gcAah', 1); FX.word('Ah...', 600, 330, '#fff1c8', 40); }
    } else {
      const at = s => c.t >= s && c.t - dt < s; if (at(0.9)) { Sfx.play('gcAah', 2.4); FX.word('AAAH...', 600, Cam.view().y + 190, '#fff1c8', 54); } if (at(1.9)) { Sfx.play('gcChoo'); fxShake(1); Lumen.flash('#ffffff', 0.7); FX.word('CHOOOO!', 600, 380, '#ffd447', 80); this.piece(st, 600, 560); st.fly[st.fly.length - 1].y = 330; }
      for (const p of P) { const a = c.t * 5 + p.id * 3.14, k = clamp(c.t / 0.9, 0, 1); if (c.t < 1.9) { if (!c.from) c.from = P.map(q => [this.mid(q), q.y]); this.pin(p, c.from[p.id][0] + (600 + Math.cos(a) * 90 - c.from[p.id][0]) * k, c.from[p.id][1] + (560 + Math.sin(a) * 46 - c.from[p.id][1]) * k, 'cheer'); } else this.pin(p, 600 + Math.cos(a) * 60, 560 - (c.t - 1.9) * 1700, 'cheer'); } if (c.t > 2.15) this.leave(st, 'choo');
    }
    c.a = approach(c.a, c.side, dt * 14);
  },
  // an end goes down
  saw(st, s, p) { const c = st.c, up = c.ends[s < 0 ? 1 : 0]; if (c.side !== s || p) { for (const q of G.players) if (q !== p && q.alive && q.onMover === up && q.stun <= 0) { this.fling(q, -c.v); q.sx = 0.6; q.sy = 1.5; c.was[q.id] = null; const k = (c.v - GC.belly.v0) / (GC.belly.v1 - GC.belly.v0); Sfx.play('gcSaw', k * 5); FX.ring(this.mid(q), up.y, 40 + k * 30, '#fff1c8', 5); if (k > 0.5) FX.word(k > 0.95 ? 'WHEEE!' : 'Whee!', this.mid(q), up.y - 70, PCOL[q.id], 22); c.v = Math.min(GC.belly.v1, c.v + 115); c.idle = 0; rumble(q.id, 0.3, 0.6, 120); } c.side = s; } },
  pre3(st) { const K = GC.belly, c = st.c, d = c.a * 40; Movers.to(c.ends[0], c.ends[0].x, K.py - d); Movers.to(c.ends[1], c.ends[1].x, K.py + d); },

  // ---------- 4 Hold On!: they steer him with their weight
  room4(st, first, dt) {
    const K = GC.sky, s = st.s; if (first) { Object.assign(s, { t: 0, y: 330, vy: 0, tilt: 0, d: 0, sp: 260, segs: [0, 1, 2, 3, 4].map(i => Movers.add({ x: K.cx - 250 + i * 100, y: 340, w: 101, h: 16, kind: 'seg', i })), bells: K.bells.map(([d, y]) => ({ d, y, hit: 0 })), n: 0, planes: [], np: 7, slap: null, ns: 10, birds: [], fall: 0, lurch: 0 }); this.face(st, 'angry'); const L = K.bells; let x0 = 700, y0 = 340; for (const [d, y] of L) { for (let i = 1; i <= 9; i++) { const u = i / 10; s.birds.push({ d: x0 + (d - x0) * u, y: y0 + (y - y0) * (u * u * (3 - 2 * u)) - 36, got: false }); } x0 = d; y0 = y; } Pickups.total += s.birds.length; return; }
    s.t += dt; const P = G.players, at = q => s.t >= q && s.t - dt < q; if (at(0.6)) this.say(st, 'Get OFF my coat!', 2.2); s.sp = approach(s.sp, s.fall ? 380 : 340, 60 * dt); s.d += s.sp * dt; s.lurch = Math.max(0, s.lurch - dt * 1.6); for (const p of P) { p.mood = s.fall ? 'scared' : s.lurch > 0.3 ? 'wow' : Math.abs(s.vy) > 150 ? 'wow' : null; }
    if (s.fall) { s.fall += dt; s.slap = null; s.vy = Math.min(420, s.vy + 260 * dt); s.tilt = approach(s.tilt, 0.42, dt * 0.35); s.y += s.vy * dt * 0.5; if (Math.random() < dt * 26) { const x = Math.random() * 520 - 260; this.puffs(st, K.cx + x, s.y + s.tilt * x + 20, 1, 'soot', 0.75, 30, 1.1); const q = st.smoke[st.smoke.length - 1]; q.vx -= 210; q.vy -= 50; } if (s.fall > 2.1) this.leave(st, 'crash'); return; }
    // where do they stand?
    const on = P.filter(p => p.alive && p.onMover && p.onMover.kind === 'seg'), lean = on.length ? on.reduce((a, p) => a + clamp((this.mid(p) - K.cx) / (K.half - 40), -1, 1), 0) / 2 : 0; s.lean = lean; s.tilt = approach(s.tilt, lean * 0.2, dt * 0.5); s.vy = approach(s.vy, lean * 330, 560 * dt); if ((s.y < 150 && s.vy < 0) || (s.y > 590 && s.vy > 0)) s.vy = approach(s.vy, 0, 2200 * dt); s.y = clamp(s.y + s.vy * dt, 130, 610);
    // the treasure in the air
    for (const q of s.birds) if (!q.got) { const x = K.cx + q.d - s.d; if (x < -60) continue; const p = P.find(p => p.alive && Math.abs(this.mid(p) - x) < 34 && Math.abs(p.y + 13 - q.y) < 42); if (p || (Math.abs(x - 850) < 30 && Math.abs(q.y - s.y + 20) < 50)) { q.got = true; Pickups.got++; FX.glint(x, q.y); FX.sparks(x, q.y, 6, '#ffe08a'); Sfx.play('coin'); } }
    // the bells: his head goes BONG
    for (const b of s.bells) if (!b.hit) { const x = K.cx + b.d - s.d, ny = s.y + s.tilt * 270; if (x < K.nose + 20 && x > K.nose - 60 && Math.abs(ny - 6 - b.y) < 82) { b.hit = 0.01; s.n++; s.vy *= -0.3; s.lurch = 1; Sfx.play('gcBell'); hitStop(0.12); fxShake(0.8); Cam.kick(-12, 0); FX.ring(x, b.y, 170, '#ffe9a8', 10, 0.5); FX.sparks(x, b.y, 34, '#ffd76a', null, 0, 520); FX.word('BONG!', x - (s.n & 1 ? 156 : 262), b.y - 96, '#ffd447', 50); st.f.hurt = 1; this.face(st, 'dizzy', 2); for (const p of P) if (p.grounded) this.fling(p, -300); if (s.n === 1) s.hat = { x: x - 40, y: ny - 70, vx: -220, vy: -420, a: 0 }; if (s.n === 2 || s.n === 4) this.piece(st, x - 60, b.y); if (s.n === K.bells.length) { s.fall = 0.01; this.say(st, 'Uh-oh...', 2); Sfx.play('gcFall'); this.face(st, 'shock'); } else this.say(st, ['My HAT!', 'My HEAD!', 'Who puts bells up HERE?', 'Not my best side!'][s.n - 1], 1.8); } else if (x < K.nose - 90) { b.d += K.again; b.y = b.y > 380 ? 240 : 500; b.miss = (b.miss || 0) + 1; Sfx.play('gcMiss'); this.say(st, 'Ha! Missed!', 1.4); this.face(st, 'laugh', 1.6); if (b.miss > 1) b.easy = true; for (const o of s.bells) if (o !== b && !o.hit && o.d > b.d - K.again) o.d += K.again; } } else b.hit += dt;
    if (s.bells.some(b => !b.hit && b.easy && K.cx + b.d - s.d < 1500)) { const b = s.bells.find(b => !b.hit); b.y += clamp(s.y - b.y, -60 * dt, 60 * dt); }
    // in the storm the wind pushes everybody towards his boots, and then lets go
    s.storm = approach(s.storm || 0, s.n === 2 || s.n === 3 ? 1 : 0, dt * 0.6); s.dawn = approach(s.dawn || 0, s.n < 3 ? 0 : 1, dt * 0.36); s.flash = Math.max(0, (s.flash || 0) - dt * 1.6); if (s.storm > 0.6 && (s.nf = (s.nf || 3) - dt) <= 0) { s.nf = 4 + Math.random() * 3; s.flash = 1; Sfx.play('gcThunder'); } s.gust = s.storm > 0.6 ? Math.max(0, Math.sin(s.t * 1.15)) : 0; if (s.gust > 0.02) for (const p of P) if (p.alive && !st.birds.some(b => b.id === p.id)) moveX(p, -92 * s.gust * dt, true); if (s.hat) { const q = s.hat; q.vy += 700 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a -= dt * 5; if (q.y > 1100) s.hat = null; }
    // paper planes with a grudge, and a hand that feels about on his back
    s.np -= dt; if (s.np <= 0) { s.np = 5.4 - s.n * 0.7; s.planes.push({ x: 1290, t: 0, hit: false }); Sfx.play('gcSwat'); } for (const q of s.planes) { q.t += dt; q.x -= (300 + s.n * 30) * dt; const k = (q.x - K.cx) / 250; q.y = s.y + s.tilt * clamp(q.x - K.cx, -260, 330) - 14 - (Math.abs(k) > 1.3 ? (Math.abs(k) - 1.3) * 40 : 0); for (const p of P) if (p.alive && Math.abs(this.mid(p) - q.x) < 24 && Math.abs(p.y + 13 - q.y) < 22) this.bonk(st, p, -200, -340, 'Pow!', { stun: 0.2 }); } s.planes = s.planes.filter(q => q.x > -80);
    s.ns -= dt; if (!s.slap && s.ns <= 0) { const p = P[Math.floor(Math.random() * 2)]; if (p.alive && p.onMover) { s.slap = { x: clamp(this.mid(p), 380, 800), t: 0 }; Sfx.play('gcLock'); } } if (s.slap) { const q = s.slap; q.t += dt; q.y = s.y + s.tilt * (q.x - K.cx); if (q.t >= 0.95 && q.t - dt < 0.95) { Sfx.play('gcSlam'); s.lurch = 0.6; s.vy += 90; fxShake(0.3); for (const p of P) if (p.alive && Math.abs(this.mid(p) - q.x) < 58 && this.feet(p) > q.y - 60) this.bonk(st, p, Math.sign(this.mid(p) - q.x || 1) * 230, -360, 'Slap!', { stun: 0.3 }); } if (q.t > 1.6) { s.slap = null; s.ns = 7 - s.n; } }
    for (const p of P) if (p.alive && p.y > s.y + 190 && !st.birds.some(b => b.id === p.id)) this.bird(st, p);
  },
  pre4(st) { const K = GC.sky, s = st.s; for (const m of s.segs) Movers.to(m, m.x, s.y + s.tilt * (m.x + 50 - K.cx) + (s.lurch > 0 ? Math.sin(s.t * 40 + m.i) * 5 * s.lurch : 0)); 
    // his back goes up and down fast: whoever stood above it a moment ago can't end up below it
    s.above = s.above || [0, 0]; for (const p of G.players) { const y = s.y + s.tilt * (clamp(this.mid(p), K.cx - 250, K.cx + 250) - K.cx), rel = this.feet(p) - y; if (p.alive && s.above[p.id] < 12 && rel > 0 && rel < 90 && p.vy > -40 && !st.birds.some(b => b.id === p.id)) { p.y = y - PH; p.vy = Math.max(0, p.vy); s.above[p.id] = 0; } else s.above[p.id] = rel; }
    for (const p of G.players) if (s.fall && !st.birds.length) { this.pin(p, K.cx + (p.id ? 90 : -90), s.y + s.tilt * (p.id ? 90 : -90) - PH - 2, 'hang'); } else if (p.alive && p.x < 336) p.x = 336; else if (p.alive && p.x > 838) p.x = 838; },

  // ---------- 5 The Last Piece
  room5(st, first, dt) {
    const K = GC.hill, e = st.e; if (first) { Object.assign(e, { t: 0, ph: 'in', cyc: 0, suck: 0, crank: [0, 0], junk: [], nj: 1.2, ball: { x: K.ball, y: K.fy - 74, vx: 0, a: 0 }, swell: 0, tiny: null, out: [] }); this.face(st, 'angry'); this.gems([[21 * T, 15 * T], [23 * T, 12 * T], [25.6 * T, 12 * T], [31 * T, 15 * T], [33 * T, 15 * T]]); return; }
    e.t += dt; const P = G.players, at = s => e.t >= s && e.t - dt < s, wide = () => Cam.show(400, -150, 1280, 720, 0.3); this.look(st, -0.8, 0.5, dt);
    if (e.ph === 'in') { if (e.t < 1.7) Cam.show(1000, -70, 680, 382, 0.3); else wide(); if (at(2.2)) this.say(st, 'Then I will have EVERYTHING!', 2.4); if (at(2.4)) { e.ph = 'suck'; e.t = 0; Sfx.play('gcRoar'); st.f.open = true; } return; }
    if (e.ph === 'suck') {
      wide();
      e.cyc += dt; const u = e.cyc % 5.4, on = u < 3.8; if (on && u - dt < 0) Sfx.play('gcSuck'); if (on && Math.floor(u / 0.8) !== Math.floor((u - dt) / 0.8)) Sfx.play('gcSuck'); e.suck = approach(e.suck, on ? 1 : 0, dt * 2.5); for (const p of P) p.mood = st.holds[p.id] ? 'fierce' : e.suck > 0.5 ? 'scared' : null;
      for (const p of P) if (p.alive && !st.holds[p.id] && !st.birds.some(b => b.id === p.id) && !e.out.some(o => o.id === p.id)) { moveX(p, e.suck * (p.grounded ? 105 : 125) * dt, true); if (p.x > K.mouth - 40) { st.bonks++; e.out.push({ id: p.id, t: 0 }); Sfx.play('gcGulp'); this.say(st, 'Yuck!', 1.2); st.hurtT[p.id] = 3; } }
      for (const o of e.out) { o.t += dt; const p = G.players[o.id], k = clamp((o.t - 0.5) / 1.1, 0, 1); if (k <= 0) this.pin(p, K.mouth + 60, 380, 'cheer'); else { if (!o.pop) { o.pop = true; Sfx.play('gcToss'); this.puffs(st, 1430, 40, 8, 'steam', 0.5, 90, 0.7); } this.pin(p, 1430 + (640 - 1430) * k, 60 + (K.fy - 120 - 60) * k * k - Math.sin(k * 3.14) * 130, 'cheer'); } if (k >= 1) { o.done = true; p.vy = 0; } } e.out = e.out.filter(o => !o.done);
      // things fly past on their way in
      e.nj -= dt; if (e.nj <= 0 && e.suck > 0.6) { e.nj = 0.95; e.junk.push({ x: 460, y: K.fy - 24 - [0, 0, 74, 130, 0, 96][e.junkN = ((e.junkN || 0) + 1) % 6], k: Math.floor(e.t * 7) % 7, a: 0, v: 300 }); } for (const j of e.junk) { j.v += 90 * dt; j.x += j.v * dt * (0.4 + 0.6 * e.suck); j.a += dt * 4; for (const p of P) if (p.alive && Math.abs(this.mid(p) - j.x) < 26 && Math.abs(p.y + 13 - j.y) < 27 && !e.out.some(o => o.id === p.id)) this.bonk(st, p, 180, -260, 'Bonk!', { stun: 0.25, held: true, safe: 1.8 }); } e.junk = e.junk.filter(j => j.x < K.mouth + 30);
      // the levers: hang on, and they come down notch by notch
      for (const p of P) { const h = st.holds[p.id]; if (h) { const k = h.i, was = e.crank[k]; e.crank[k] = Math.min(1, was + dt / K.crank); h.dy = e.crank[k] * 34; if (Math.floor(e.crank[k] * 8) !== Math.floor(was * 8)) { Sfx.play('gcRing'); fxShake(0.08); } } } if (e.crank[0] >= 1 && e.crank[1] >= 1) { e.ph = 'roll'; e.t = 0; st.holds = [null, null]; st.noGrab = [99, 99]; for (const p of P) p.vy = -300; Sfx.play('gcHatch'); fxShake(0.6); FX.shards(K.ball, K.fy - 160, 24, ['#8b8680', '#ffd76a'], 380); FX.word('Loose!', K.ball, K.fy - 190, '#ffd447', 36); }
    } else if (e.ph === 'roll') {
      e.suck = 1; const b = e.ball; b.vx = Math.min(720, b.vx + 420 * dt); b.x += b.vx * dt; b.a += b.vx / 74 * dt; wide(); for (const p of P) { p.mood = 'wow'; if (p.x > 960) moveX(p, -260 * dt, true); if (Math.abs(this.mid(p) - b.x) < 80 && this.mid(p) > b.x - 10) moveX(p, 200 * dt, true); } if (at(0.5)) this.say(st, 'Wait... not THAT!', 2); if (b.x > K.mouth - 50) { e.ph = 'swell'; e.t = 0; b.x = K.mouth - 50; Sfx.play('gcClang'); fxShake(0.8); this.face(st, 'shock'); st.f.open = false; e.suck = 0; FX.word('PLOP!', K.mouth - 40, 240, '#fff1c8', 44); }
    } else if (e.ph === 'swell') {
      e.swell = clamp(e.t / 2.2, 0, 1); Cam.show(400, -220, 1280, 800, 0.3); for (const p of P) p.mood = 'scared'; for (const k of [0.3, 0.8, 1.3, 1.8]) if (at(k)) { Sfx.play('gcSwell', k * 2); fxShake(0.2 + k * 0.2); } if (e.t > 2.4) { e.ph = 'boom'; e.t = 0; Sfx.play('gcBoom'); fxShake(1); hitStop(0.14); Lumen.flash('#ffffff', 1); FX.flash(1400, 260, 300, '#fff2c4', 0.2); FX.ring(1400, 260, 330, '#ffd98a', 18, 0.42); FX.sparks(1400, 260, 70, '#ffcf5a', null, 0, 900); this.puffs(st, 1400, 270, 16, 'crash', 0.7, 420, 1.5); this.puffs(st, 1400, 260, 20, 'fire', 1.5, 460, 0.75); FX.word('KA-BOOM!', 1180, 170, '#ffd447', 70); for (let i = 0; i < 10; i++) FX.shards(1330 + i * 16, 180 + i * 20, 12, ['#d8a04a', '#a5762f', '#fff6e6', '#ff7a5c', '#8fe0ff'], 800); this.piece(st, 1330, 260); e.tiny = { x: 1400, y: 120, vy: -300, st: 'fall' }; e.bits = GC.pieces.map((q, i) => ({ i, a: -2.7 + i * 0.28, t: 0 })); Cam.show(700, -60, 980, 551, 2.6); }
    } else {
      // it was only a very small robot in a very big suit
      const q = e.tiny; if (e.t > 2.6) Cam.show(1130, 226, 540, 304, 0.4); if (q.st === 'fall') { q.vy = Math.min(120, q.vy + 500 * dt); q.y += q.vy * dt; if (q.y >= K.fy) { q.y = K.fy; q.st = 'sit'; q.t = 0; Sfx.play('gcTiny'); FX.dust(q.x, K.fy, 0, 5); } } else { q.t += dt; const t2 = s => q.t >= s && q.t - dt < s; if (t2(0.7)) this.say(st, 'Hello.', 1.3); if (t2(2)) this.say(st, 'I just wanted nice things...', 2.2); if (t2(4.3)) { this.say(st, '...and somebody to show them to.', 2.4); } if (t2(5.4)) Sfx.play('win'); if (q.t > 2.2 && q.t < 7) q.wave = true; }
      for (const p of P) { p.mood = 'happy'; const tx = 1300 - (p.id ? 0 : 60); if (e.t > 1.2 && Math.abs(this.mid(p) - tx) > 8) { const d = Math.sign(tx - this.mid(p)); moveX(p, d * 200 * dt, true); p.vx = d * 200; p.face = d; } else if (e.t > 1.2) { p.face = 1; p.vx = 0; if (q.st === 'sit' && q.t > 4.4) heroPose(p.id, 'cheer'); } } if (q.t > 7.2) { levelClear(); } else if (e.t > 0.4 && Math.random() < dt * 5) { const x = 700 + Math.random() * 800, y = 40 + Math.random() * 200, col = GC.pieces[Math.floor(Math.random() * 9)][1]; FX.ring(x, y, 60, col, 4, 0.5); FX.sparks(x, y, 20, col); }
    }
  },
  pre5(st) { const K = GC.hill, e = st.e; if (e.ph === 'suck' && !e.out.length) this.ringStep(st, K.rings); else if (e.ph === 'suck') this.ringStep(st, K.rings); if (e.ph === 'boom' && e.t > 1.2) for (const p of G.players) { for (const k in p.input) if (typeof p.input[k] === 'boolean') p.input[k] = false; p.pendingJump = false; } },
};
for (const h of ['backdrop', 'back', 'draw', 'drawTop', 'hud', 'pictures']) MODES.collector[h] = function () { return GCart[h](G.mst); };
MODES.collector.softOf = q => Quill.bare(() => GCart.softOf(q));
