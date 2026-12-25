/* Pip & Bo - 2-4 Crown Keep (Dec 2026): the old castle over the builders' town, one room higher every round, and
   one crown between two.

   Whoever wears the crown fills their bar: 12 seconds of wearing it wins the round (at the bell: whoever wore it longer).
   The crown never stays long: after 5 seconds on one head it hops off by itself, so a round is never just one grab.
   Stomp the wearer to steal it. ▼ in the air is a SLAM: straight down and fast, a stomp if it lands on a head, and near
   enough it shakes the crown loose. The rooms' own trouble knocks the crown loose too. A loose crown bounces about, and
   when nobody fetches it for 6 seconds it hops on by itself.

   Every round is another room with another crown and another danger (CROWN.rooms):
     1 The Gate Yard    the Heavy Crown (slow, low jumps)      guns that aim at the wearer; kettledrums; a drawbridge
     2 The Great Hall   the Feather Crown (hold ▲ to float)    suits of armour on the march; steam from the organs; chandeliers
     3 The Slime Cellar the Frog Crown (it hops by itself)     slime that rises; barrels and a loose crown float up on it
     4 The Clock Tower  the Rocket Crown (jump again in the air)  the clock's cuckoo; planks on a big wheel
     5 The Royal Roof   the Dragon Crown (a trail of fire)     a dragon that burns whole rows of planks away
   Everything is in level pixels (40 x 22 tiles a room). The pictures are in crown-keep-art.js (CKart: what holds each plank up is
   drawn there, so a plank that moves here has to move there) and crown-keep-folk.js (KeepFolk), the computer player in
   js/cpu/levels/world2/crown-keep.js. */
'use strict';

const CROWN = {
  need: 12, reign: 5, cols: 40, rows: 22, floor: 570,   // secs to win a round, and on one head at a time; the room; the ground (row 19)
  slam: 820, reach: 62,                              // how fast a slam falls, how near a miss still shakes the crown
  G: 1500,                                           // how heavy a loose crown is
  water: 612, wheel: { x: 600, y: 330, r: 138, w: 92 },
  rooms: [
    { name: 'The Gate Yard', sub: 'The Heavy Crown: slow, with small jumps', scene: 'gateyard', crown: { kind: 'gold', run: 0.76, jump: 0.86 }, at: [600, 60], spawn: [[7, 18], [32, 18]],
      pads: [[3, 18, 1080], [36, 18, 1080]], map: { 7: [[15, 24]], 9: [[9, 15], [24, 30]], 11: [[1, 7], [32, 38]], 13: [[8, 14], [25, 31]], 15: [[15, 24]], 17: [[9, 13], [26, 30]] }, holes: [[17, 22]] },
    { name: 'The Great Hall', sub: 'The Feather Crown: hold jump to float', scene: 'greathall', crown: { kind: 'feather', run: 0.86, jump: 1 }, at: [600, 60], spawn: [[8, 16], [31, 16]],
      map: { 7: [[15, 24]], 10: [[1, 7], [17, 22], [32, 38]], 13: [[10, 14], [25, 29]], 14: [[1, 4], [35, 38]], 16: [[17, 22]], 17: [[6, 11], [28, 33]] } },
    { name: 'The Slime Cellar', sub: 'The Frog Crown: it hops all by itself', scene: 'slimecellar', crown: { kind: 'frog', run: 0.95, jump: 1.08 }, at: [600, 40], spawn: [[5, 16], [34, 16]],
      map: { 5: [[17, 22]], 8: [[9, 14], [25, 30]], 11: [[3, 8], [31, 36], [17, 22]], 14: [[9, 15], [24, 30]], 17: [[3, 9], [30, 36], [16, 23]] } },
    { name: 'The Clock Tower', sub: 'The Rocket Crown: jump again in the air', scene: 'clocktower', crown: { kind: 'rocket', run: 0.86, jump: 0.96 }, at: [600, 40], spawn: [[5, 18], [34, 18]],
      map: { 4: [[16, 23]], 7: [[7, 13], [26, 32]], 10: [[1, 7], [32, 38]], 13: [[7, 13], [26, 32]], 16: [[1, 7], [32, 38]], 17: [[17, 22]] } },
    { name: 'The Royal Roof', sub: 'The Dragon Crown: fire at your heels', scene: 'royalroof', crown: { kind: 'dragon', run: 0.94, jump: 1 }, at: [600, 40], spawn: [[8, 18], [31, 18]], open: 4,
      map: { 7: [[15, 24]], 10: [[8, 13], [26, 31]], 13: [[2, 7], [32, 37], [16, 23]], 16: [[9, 14], [25, 30]] } },
  ],
  // a room as a level's map: walls at the sides, the ground from row 19 down
  grid(r) { const m = Array.from({ length: this.rows }, () => Array(this.cols).fill('.')), o = r.open || 0; for (let y = 0; y < this.rows; y++) if (!o) m[y][0] = m[y][this.cols - 1] = '#'; for (let y = 19; y < this.rows; y++) for (let x = o; x < this.cols - o; x++) m[y][x] = '#'; for (const [a, b] of r.holes || []) for (let y = 19; y < this.rows; y++) for (let x = a; x <= b; x++) m[y][x] = '.'; for (const y in r.map) for (const [a, b] of r.map[y]) for (let x = a; x <= b; x++) m[y][x] = '='; return m; },
};

(() => {
  const m = CROWN.grid(CROWN.rooms[0]), [[ax, ay], [bx, by]] = CROWN.rooms[0].spawn; m[ay][ax] = '1'; m[by][bx] = '2';
  Object.assign(LEVELS.find(l => l.name === 'Crown Keep'), {
    mode: 'crownkeep', drawn: true, big: true, noTiles: true, map: m.map(r => r.join('')), match: { bestOf: 5, roundTime: 60 }, scenes: CROWN.rooms.map(r => r.scene),
    cam: { zoom: 1.32, min: 0.8, look: 40, pad: [190, 130], leash: false, y: 0.54 }, theme: { scene: 'gateyard', terrain: { base: 'castle', col: '#93836c', col2: '#75695c', top: 'none' }, look: { day: 1.04, sun: [742, 92], sunCol: '#ffe9b8', rays: 0.24, bloom: 0.2 } }, music: 'blocks',
    tip: 'Wear the crown for 12 seconds. Stomp the wearer to steal it!',
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>S</kbd> in the air: slam', bo: '<kbd>←</kbd><kbd>→</kbd> run <kbd>↑</kbd> jump <kbd>↓</kbd> in the air: slam' },
    howTo: ['After 5 seconds the crown hops off, so be ready to catch it again', 'Every round has a new room, a new crown and a new danger', 'A slam right next to the wearer shakes the crown loose'],
  });
})();

Object.assign(Sfx.extra, {
  ckTake() { [659, 988, 1319].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.07, null, i * 0.05)); },
  ckSteal() { [523, 784, 1047, 1568].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.075, f * 1.02, i * 0.04)); this.noise(0.12, { f: 3000, to: 600, vol: 0.08 }); },
  ckLoose() { this.tone(1175, 0.22, 'triangle', 0.07, 494); this.tone(1568, 0.1, 'sine', 0.04, 1200, 0.05); },
  ckClink() { this.tone(1760, 0.05, 'triangle', 0.035, 1500); },
  ckSlam() { this.noise(0.16, { f: 700, to: 90, vol: 0.16 }); this.tone(110, 0.2, 'triangle', 0.13, 44); },
  ckDive() { this.tone(880, 0.16, 'sine', 0.05, 220); },
  ckDrum() { this.tone(130, 0.3, 'triangle', 0.17, 58); this.noise(0.07, { f: 900, to: 300, vol: 0.09 }); this.tone(330, 0.2, 'sine', 0.05, 660, 0.02); },
  ckFuse() { this.noise(0.9, { f: 3400, to: 5200, vol: 0.03 }); },
  ckCannon() { this.noise(0.3, { f: 900, to: 90, vol: 0.14 }); this.tone(90, 0.3, 'triangle', 0.13, 38); },
  ckBridge() { for (let i = 0; i < 6; i++) this.noise(0.05, { f: 1500 - i * 90, vol: 0.05, delay: i * 0.09 }); this.tone(90, 0.5, 'sawtooth', 0.04, 130); },
  ckHorn() { this.tone(349, 0.2, 'sawtooth', 0.05); this.tone(349, 0.12, 'sawtooth', 0.05, null, 0.24); this.tone(466, 0.5, 'sawtooth', 0.06, null, 0.4); },
  ckMarch() { this.noise(0.04, { f: 600, to: 200, vol: 0.05 }); },
  ckSteam() { this.noise(1, { f: 1600, to: 2600, vol: 0.05 }); [262, 330, 392].forEach(f => this.tone(f, 0.9, 'triangle', 0.03)); },
  ckGloop() { this.tone(90, 0.7, 'sine', 0.11, 180); this.tone(140, 0.4, 'sine', 0.07, 60, 0.25); },
  ckBlorp() { this.tone(160, 0.22, 'sine', 0.13, 520); this.noise(0.14, { f: 700, to: 200, vol: 0.07 }); },
  ckHop() { this.tone(196, 0.13, 'sine', 0.06, 420); },
  ckCuckoo() { this.tone(784, 0.2, 'triangle', 0.1, 770); this.tone(622, 0.34, 'triangle', 0.1, 610, 0.26); this.noise(0.2, { f: 500, to: 150, vol: 0.1 }); },
  ckCreak() { this.noise(0.5, { f: 420, to: 900, vol: 0.05 }); this.tone(100, 0.4, 'square', 0.02, 140); },
  ckRocket() { this.noise(0.35, { f: 500, to: 2400, vol: 0.1 }); this.tone(220, 0.3, 'sawtooth', 0.05, 660); },
  ckRoar() { this.tone(110, 1, 'sawtooth', 0.13, 58); this.tone(165, 0.8, 'square', 0.05, 80); this.noise(0.9, { f: 800, to: 150, vol: 0.12 }); },
  ckFire() { this.noise(1.2, { f: 700, to: 1700, vol: 0.13 }); },
  ckHot() { this.tone(700, 0.16, 'square', 0.05, 1200); this.noise(0.1, { f: 3000, vol: 0.04 }); },
  ckNear(k) { this.tone(392 * (k || 1), 0.1, 'triangle', 0.05); this.tone(587 * (k || 1), 0.12, 'triangle', 0.04, null, 0.05); },
  ckGate() { this.noise(0.4, { f: 400, to: 80, vol: 0.13 }); this.tone(70, 0.3, 'triangle', 0.13, 36); },
});

MODES.crownkeep = {
  legend: '<kbd>◀</kbd><kbd>▶</kbd> run <kbd>▲</kbd> jump <kbd>▼</kbd> in the air: slam',
  setup(st) { Object.assign(st, { r: 0, score: [0, 0], steals: [0, 0], slams: [0, 0], held: [0, 0], longest: [0, 0], run: 0, tips: 4 }); },
  // ---------- a new round, a new room
  resetRound(n, info) {
    const st = G.mst, L = G.level, r = (n - 1) % CROWN.rooms.length, R = CROWN.rooms[r]; Object.assign(st, { r, room: R, t: 0, score: [0, 0], near: [0, 0], zones: [], run: 0, last: -1, ev: 5.2, shots: 0, hurtT: [0, 0], slam: [false, false], downWas: [true, true], boost: [true, true], fires: [], fx: [] });
    L.grid = CROWN.grid(R); L.spawns = R.spawn.map(([x, y]) => ({ x: x * T + 4, y: (y + 1) * T - PH })); G.spawnPts = L.spawns.map(s => ({ ...s })); G.players.forEach((p, k) => { p.x = L.spawns[k].x; p.y = L.spawns[k].y; p.face = k ? -1 : 1; p.runK = p.jumpK = 1; });
    st.cr = { x: R.at[0], y: R.at[1], vx: 0, vy: 0, by: null, inv: 0, lock: [0, 0], fly: 0, spin: 0, rest: false };
    Movers.reset(); ['yard', 'hall', 'cellar', 'clock', 'roof'].forEach((k, i) => { st[k] = i === r ? {} : null; }); this['room' + r](st, true); if (Cam.on) Cam.reset(); G.particles = []; this.navKey = null;
  },
  roundLines() { const R = G.mst.room; return R ? [R.name, R.sub] : null; },
  go() { const st = G.mst; st.cr.vy = 40; Sfx.play('ckHorn'); },
  // ---------- the crown
  wearer(st) { return st.cr.by === null ? null : G.players[st.cr.by]; },
  take(st, p, steal) { const c = st.cr, was = c.by; c.by = p.id; c.inv = steal ? 1 : 0.5; c.fly = 0; st.run = 0; st.last = p.id; st.held[p.id]++; const x = p.x + PW / 2; Sfx.play(steal ? 'ckSteal' : 'ckTake'); FX.ring(x, p.y, 46, C.gold, 5); FX.sparks(x, p.y - 6, 14, '#ffe08a'); rumble(p.id, 0.4, 0.5, 120); if (steal) { st.steals[p.id]++; FX.word('STOLEN!', x, p.y - 34, p.id ? '#9fc4ff' : '#ffb08a', 26); Cam.punch(0.05); } else if (was === null && st.t > 1) FX.word('Mine!', x, p.y + 44, p.id ? '#9fc4ff' : '#ffb08a', 18); st.fires = []; },
  // knock it off someone's head
  loose(st, p, vx, vy) { const c = st.cr; if (c.by !== p.id) return; c.by = null; c.x = p.x + PW / 2; c.y = p.y - 8; c.vx = vx; c.vy = vy; c.rest = false; c.lock = [0.12, 0.12]; c.lock[p.id] = 0.75; c.inv = 0; st.run = 0; Sfx.play('ckLoose'); },
  // trouble hits someone: a push, a moment of stars, and the crown comes off
  hurt(st, p, vx, vy, word, o = {}) { if (!p.alive || st.hurtT[p.id] > 0) return false; st.hurtT[p.id] = o.safe || 1.1; const w = st.cr.by === p.id; this.loose(st, p, clamp(vx * 0.4, -170, 170) + (Math.random() - 0.5) * 80, -520); knock(p, vx, vy, o.stun === undefined ? 0.45 : o.stun, 0.4); p.sx = 1.4; p.sy = 0.6; st.slam[p.id] = false; if (word) FX.word(word, p.x + PW / 2, p.y - 30, '#fff1c8', w ? 26 : 21); rumble(p.id, 0.8, 0.5, 180); return true; },
  // it has had enough of this head: up and away, towards the middle
  hop(st, p) { this.loose(st, p, (p.x < 600 ? 1 : -1) * (90 + Math.random() * 150), st.room.crown.kind === 'feather' ? -400 : -680); st.cr.lock[p.id] = 0.5; FX.word('Hop!', p.x + PW / 2, p.y - 36, '#ffe08a', 24); FX.sparks(p.x + PW / 2, p.y - 6, 10, '#ffe08a'); },
  home(st) { const c = st.cr; c.by = null; c.fly = 0.001; c.fx = clamp(c.x, 30, 1170); c.fy = clamp(c.y, 20, 640); c.vx = c.vy = 0; c.rest = false; },
  crownStep(st, dt) {
    const c = st.cr, light = st.room.crown.kind === 'feather'; c.inv = Math.max(0, c.inv - dt); c.lock[0] -= dt; c.lock[1] -= dt; c.spin += dt * c.vx * 0.05;
    if (c.fly > 0) { c.fly += dt / 1.1; const u = clamp(c.fly, 0, 1), e = u * u * (3 - 2 * u); c.x = c.fx + (st.room.at[0] - c.fx) * e; c.y = c.fy + (150 - c.fy) * e - Math.sin(u * 3.14) * 90; if (u >= 1) { c.fly = 0; c.vy = 0; } return; }
    if (c.by !== null) { const p = G.players[c.by]; c.x = p.x + PW / 2; c.y = p.y + PH - PH * p.sy - 9; return; }
    // nobody comes for it: it gets bored and hops off towards the middle
    c.idle = Math.abs(c.vx) + Math.abs(c.vy) < 60 ? (c.idle || 0) + dt : 0; if (c.idle > 6) { c.idle = 0; c.vx = (c.x < 600 ? 1 : -1) * (120 + Math.random() * 120); c.vy = light ? -260 : -480; c.y -= 2; Sfx.play('ckLoose'); FX.sparks(c.x, c.y, 8, '#ffe08a'); }
    c.vy = Math.min(c.vy + CROWN.G * (light ? 0.35 : 1) * dt, light ? 130 : 700); if (light) c.vx += Math.cos(st.t * 3) * 260 * dt;
    let nx = c.x + c.vx * dt; if (this.at(nx + Math.sign(c.vx) * 11, c.y) === '#' || nx < 24 || nx > CROWN.cols * T - 24) { c.vx *= -0.6; nx = c.x; } c.x = nx;
    const y0 = c.y + 9, y1 = y0 + c.vy * dt; let top = null; if (c.vy > 0) { const ty = Math.floor(y1 / T), ch = this.at(c.x, y1); if ((ch === '#' || ch === '=') && y0 <= ty * T + 2) top = ty * T; for (const m of Movers.list) if (!m.off && c.x > m.x && c.x < m.x + m.w && y0 <= m.y + 5 && y1 >= m.y) top = m.y; }
    if (top !== null) { c.y = top - 9; if (c.vy > 90) { c.vy *= -0.5; c.vx *= 0.75; Sfx.play('ckClink'); FX.glint(c.x, c.y); } else { c.vy = 0; c.vx *= Math.pow(0.02, dt); } } else c.y = y1 - 9;
    // it floats: the slime carries it up, where you can jump out for it, instead of swallowing it
    const S = st.cellar; if (S && S.y < 580 && c.y > S.y - 9) { if (c.vy > 90) { FX.splash(c.x, S.y, 0.5, '#b8f060'); Sfx.play('ckBlorp'); } c.y = Math.max(S.y - 9, c.y - 260 * dt); c.vy = 0; c.vx *= Math.pow(0.3, dt); }
    if (c.y > CROWN.rows * T + 30 || (c.y > 632 && !st.room.open)) { this.home(st); return; }
    // who touches it first has it
    const on = G.players.filter(p => p.alive && p.stun <= 0 && c.lock[p.id] <= 0 && rectHit(p, c.x - 14, c.y - 12, 28, 23)); if (on.length) this.take(st, on.length === 2 && Math.hypot(on[1].x + PW / 2 - c.x, on[1].y + PH / 2 - c.y) < Math.hypot(on[0].x + PW / 2 - c.x, on[0].y + PH / 2 - c.y) ? on[1] : on.length === 2 && Math.random() < 0.5 ? on[1] : on[0]);
  },
  // ---------- the heroes: how the crown feels, and the slam
  pre(dt) {
    const st = G.mst; if (!st.cr) return; const k = st.room.crown; st.zones = st.zones.filter(z => (z.t -= dt) > -z.dur);
    for (const p of G.players) {
      const inp = p.input, on = st.cr.by === p.id; st.hurtT[p.id] -= dt; p.runK = on ? k.run : 1; p.jumpK = on ? k.jump : 1; if (!p.alive) continue;
      if (p.grounded) { st.boost[p.id] = true; if (st.slam[p.id]) this.land(st, p); } const down = inp.down && !st.downWas[p.id]; st.downWas[p.id] = inp.down;
      if (down && !p.grounded && p.stun <= 0 && !st.slam[p.id] && p.dropT <= 0) { st.slam[p.id] = true; p.jumping = false; p.vy = Math.max(p.vy, 260); p.vx *= 0.35; p.sx = 0.75; p.sy = 1.3; Sfx.play('ckDive'); }
      if (st.slam[p.id]) { p.vy = Math.min(CROWN.slam, p.vy + 5200 * dt); p.vx *= Math.pow(0.1, dt); if (p.stun > 0) st.slam[p.id] = false; }
      if (!on) continue;
      if (k.kind === 'feather' && inp.jump && p.vy > 62 && !st.slam[p.id]) { p.vy = 62; st.float = 1; }
      if (k.kind === 'rocket' && p.pendingJump && !p.grounded && p.coyote <= 0 && st.boost[p.id] && p.stun <= 0) { p.pendingJump = false; st.boost[p.id] = false; st.slam[p.id] = false; p.vy = -600; p.jumping = true; p.sx = 0.7; p.sy = 1.35; Sfx.play('ckRocket'); FX.smoke(p.x + PW / 2, p.y + PH, 8, 'rgba(255,240,220,0.8)', 9); FX.sparks(p.x + PW / 2, p.y + PH, 10, '#ffb84a', 1.57, 0.4, 300); }
      if (k.kind === 'frog') { st.hop = p.grounded && p.stun <= 0 ? (st.hop || 0) + dt : 0; if (st.hop > 0.045) { st.hop = 0; p.vy = -PHYS.jumpV * k.jump; p.grounded = false; p.jumping = false; p.offT = 0.05; p.sx = 0.75; p.sy = 1.3; Sfx.play('ckHop'); FX.dust(p.x + PW / 2, p.y + PH, 0, 3, 'rgba(180,240,120,0.6)'); } p.jumpBuf = 0; p.pendingJump = false; }
    }
    this['pre' + st.r] && this['pre' + st.r](st, dt);
  },
  // a slam lands: a miss close by still shakes the crown off
  land(st, p) { st.slam[p.id] = false; const o = other(p), x = p.x + PW / 2, y = p.y + PH; st.slams[p.id]++; p.stun = Math.max(p.stun, 0.16); p.sx = 1.45; p.sy = 0.6; Sfx.play('ckSlam'); FX.dust(x, y, 0, 12); FX.ring(x, y - 2, 40, '#fff1c8', 4, 0.26); fxShake(0.16); Cam.kick(0, 6); if (o.alive && o.stun <= 0 && Math.abs(o.x + PW / 2 - x) < CROWN.reach && Math.abs(o.y + PH - y) < 26 && st.hurtT[o.id] <= 0 && st.cr.inv <= 0) { const d = Math.sign(o.x - p.x) || 1; this.hurt(st, o, d * 210, -260, 'Whoa!', { stun: 0.3 }); } },
  onStomp(p, o) { const st = G.mst; st.slam[p.id] = false; if (st.cr.by === o.id && st.cr.inv <= 0) this.take(st, p, true); },
  onKill(p) { const st = G.mst; if (st.cr.by === p.id) { st.cr.x = p.x; st.cr.y = 600; this.home(st); } },
  onRespawn(p) { G.mst.hurtT[p.id] = 1; },
  step(dt) {
    const st = G.mst; if (!st.cr) return; st.t += dt; st.float = Math.max(0, (st.float || 0) - dt * 5); this['room' + st.r](st, false, dt); this.faces(st); if (G.match.phase !== 'live') return; this.crownStep(st, dt); const c = st.cr; Cam.lead = c.by === null ? { x: c.x, y: clamp(c.y, 60, 560) } : null;
    if (c.by !== null) { const k = c.by; st.score[k] += dt; st.run += dt; st.longest[k] = Math.max(st.longest[k], st.run); const left = CROWN.need - st.score[k]; if (left < 3 && Math.ceil(left) !== st.near[k]) { st.near[k] = Math.ceil(left); if (left > 0) Sfx.play('ckNear', 1 + (3 - st.near[k]) * 0.12); } if (left <= 0) { st.score[k] = CROWN.need; matchRoundEnd(k, NAMES[k] + ' keeps the crown!'); } else if (st.run >= CROWN.reign) this.hop(st, G.players[k]); }
  },
  // faces: proud under the crown, hungry for it, worried when it is nearly over
  faces(st) { const c = st.cr, e = G.match.phase === 'end' && G.match.end; for (const p of G.players) { const o = other(p), d = Math.abs(p.x - o.x) + Math.abs(p.y - o.y); p.mood = !p.alive || p.stun > 0 ? null : e ? (e.winner === p.id ? 'happy' : 'sad') : c.by === p.id ? (d < 90 ? 'scared' : 'happy') : c.by === o.id ? (st.score[o.id] > CROWN.need - 3 ? 'scared' : 'fierce') : null; } },
  // the last round: the winner keeps the crown on, rockets go up all over the castle
  party(st, dt) { const w = G.match.end.matchWinner; if (w < 0) return; if (st.cr.by === null) { st.cr.by = w; st.cr.fly = 0; } st.pop = (st.pop || 0) - dt; if (st.pop <= 0) { st.pop = 0.2; const p = G.players[w], x = p.x + (Math.random() - 0.5) * 620, y = clamp(p.y - 60 - Math.random() * 170, 30, 560), col = ['#ffd25e', '#ff8a7a', '#8fe0ff', '#c8ff9a'][Math.random() * 4 | 0]; FX.ring(x, y, 60, col, 4, 0.5); FX.sparks(x, y, 22, col); Lumen.flash(col, 0.12); Sfx.play('ckClink'); } },
  idle(dt) { const st = G.mst; if (!st.cr) return; if (G.match.phase === 'end') { this.faces(st); if (G.match.end.final) this.party(st, dt); this['room' + st.r](st, false, dt); if (st.cr.by === null) this.crownStep(st, dt); else { const p = G.players[st.cr.by]; st.cr.x = p.x + PW / 2; st.cr.y = p.y + PH - PH * p.sy - 9; } } },
  timeUp() { const s = G.mst.score.map(v => Math.round(v * 10)); return s[0] === s[1] ? -1 : { winner: s[0] > s[1] ? 0 : 1, reason: 'Wore it longer!' }; },
  tiebreak() { const st = G.mst; return st.last < 0 ? { winner: Math.random() < 0.5 ? 0 : 1, reason: 'A lucky coin!' } : { winner: st.last, reason: 'Wore it last!' }; },
  stats() { const s = G.mst; return [{ label: 'Crowns stolen', values: s.steals.map(String) }, { label: 'Longest reign', values: s.longest.map(v => v.toFixed(1) + ' s') }, { label: 'Slams', values: s.slams.map(String) }]; },
  // somewhere trouble is about to be (the picture warns, the computer keeps away): t secs from now, for dur secs
  zone(st, x0, y0, x1, y1, t, dur) { const z = { x0, y0, x1, y1, t, t0: t, dur }; st.zones.push(z); return z; },
  target(st) { return this.wearer(st) || G.players[(st.shots = (st.shots || 0) + 1) % 2]; },

  // ---------- 1 The Gate Yard: two guns on the wall, a bridge over the moat, drums that throw you up
  room0(st, first, dt) {
    const Y = st.yard; if (first) { Object.assign(Y, { shots: [], bridge: Movers.add({ x: 510, y: 570, w: 180, h: 14, kind: 'bridge' }), up: 0, bt: 9, drum: [0, 0], n: 0 }); return; }
    for (const p of G.players) if (p.alive) CROWN.rooms[0].pads.forEach(([x, y, v], i) => { const px = p.x + PW / 2; if (p.grounded && Math.abs(px - (x + 0.5) * T) < 24 && Math.abs(p.y + PH - (y + 1) * T) < 3) { p.vy = -v; p.grounded = false; p.jumping = false; p.offT = 0.05; p.sx = 0.7; p.sy = 1.4; Y.drum[i] = 1; st.slam[p.id] = false; Sfx.play('ckDrum'); FX.ring(px, 565, 40, '#ffe08a', 4); } }); Y.drum = Y.drum.map(v => Math.max(0, v - dt * 3)); this.wet(st, dt);
    if (G.match.phase !== 'live') return;
    // the bridge: down 9 s, a rattle, up 5 s
    Y.bt -= dt; const was = Y.up; if (Y.bt <= 0 && Y.st !== 'up') { Y.st = 'up'; Y.bt = 5; Sfx.play('ckBridge'); for (const p of G.players) if (p.alive && p.onMover === Y.bridge) { p.vy = -520; p.vx = p.x + PW / 2 < 600 ? -240 : 240; p.grounded = false; p.offT = 0.05; p.knockT = 0.4; } } else if (Y.bt <= 0) { Y.st = 'down'; Y.bt = 9; Sfx.play('ckBridge'); } Y.up = clamp(Y.up + (Y.st === 'up' ? dt * 3 : -dt * 1.6), 0, 1); Y.bridge.off = Y.up > 0.06; if (was > 0.06 && !Y.bridge.off) { FX.dust(600, 570, 0, 14); fxShake(0.12); Sfx.play('ckSlam'); }
    st.ev -= dt; if (st.ev <= 0) { Y.n++; st.ev = Y.n > 2 ? 4.6 : 6.4; for (let i = 0; i < (Y.n > 3 ? 2 : 1); i++) { const p = i ? other(this.target(st)) : this.target(st); Y.shots.push({ x: p.x + PW / 2, y: 570, t: 1.5 + i * 0.35, id: p.id, lock: false }); } Sfx.play('ckFuse'); }
    for (const s of Y.shots) {
      s.t -= dt; const p = G.players[s.id]; if (s.t > 0.62) { s.x += clamp(p.x + PW / 2 - s.x, -300 * dt, 300 * dt); s.y = this.under(s.x, p.y + PH); } else if (!s.lock) { s.lock = true; Sfx.play('ckCannon'); this.zone(st, s.x - 62, s.y - 70, s.x + 62, s.y + 8, s.t, 0.12); }
      if (s.t <= 0 && !s.done) { s.done = true; FX.boom(s.x, s.y - 8, 0.75); FX.shards(s.x, s.y - 6, 14, ['#a4967e', '#8c8172', '#6f5c48', '#c9bca2'], 380); for (const q of G.players) if (q.alive && Math.abs(q.x + PW / 2 - s.x) < 56 && q.y + PH > s.y - 66 && q.y < s.y + 8) this.hurt(st, q, (Math.sign(q.x + PW / 2 - s.x) || 1) * 250, -420, 'BOOM!'); }
    } Y.shots = Y.shots.filter(s => !s.done);
  },
  at(x, y) { const r = G.level.grid[Math.floor(y / T)]; return (r && r[Math.floor(x / T)]) || '.'; },
  // the first thing to stand on under a spot
  under(x, y) { for (let ty = Math.floor((y - 4) / T); ty < CROWN.rows; ty++) { const c = tile(clamp(Math.floor(x / T), 0, CROWN.cols - 1), ty); if (c === '#' || c === '=') return ty * T; } return 570; },
  wet(st) { for (const p of G.players) if (p.alive && p.y + PH > CROWN.water + 6 && p.x > 480 && p.x < 720) { FX.splash(p.x + PW / 2, CROWN.water, 1.3); Sfx.play('splash'); st.hurtT[p.id] = 0; const d = p.x + PW / 2 < 600 ? -1 : 1; this.hurt(st, p, d * 200, -780, 'Splash!', { stun: 0.35 }); p.offT = 0.05; } },

  // ---------- 2 The Great Hall: suits of armour on the march, steam from the organ pipes, chandeliers to ride
  room1(st, first, dt) {
    const Q = st.hall; if (first) { Object.assign(Q, { lamps: [390, 810].map((x, i) => ({ x, i, m: Movers.add({ x: x - 52, y: 262, w: 104, h: 12, thin: true, kind: 'lamp' }) })), knights: [], jets: [270, 600, 930].map((x, i) => ({ x, y: i === 1 ? 480 : 510, on: 0 })), jt: 2.5, j: 0, n: 0 }); return; }
    for (const p of G.players) if (p.alive) Q.jets.forEach(j => { if (j.on > 0.3 && Math.abs(p.x + PW / 2 - j.x) < 30 && p.y > 130 && p.y + PH < j.y + 4 && p.stun <= 0 && !st.slam[p.id]) { p.vy = approach(p.vy, -400, 5600 * dt); if (p.grounded) { p.grounded = false; p.offT = 0.05; } p.jumping = false; } });
    Q.jt -= dt; for (const j of Q.jets) j.on = Math.max(0, j.on - dt); if (Q.jt <= 0) { const j = Q.jets[[1, 0, 2, 1, 2, 0][Q.j++ % 6]]; j.on = 3.1; Q.jt = 3.7; Sfx.play('ckSteam'); }
    if (G.match.phase !== 'live') return; st.ev -= dt;
    if (st.ev <= 0) { const p = this.target(st), d = p.x + PW / 2 > 600 ? -1 : 1; Q.n++; st.ev = 11.5; Q.horn = 1.1; Q.dir = d; Sfx.play('ckHorn'); this.zone(st, 30, 514, 1170, 580, 1.1, 8); }   // (the low planks are clear of their helmets)
    if (Q.horn > 0) { Q.horn -= dt; if (Q.horn <= 0) for (let i = 0; i < 3; i++) Q.knights.push({ m: Movers.add({ x: (Q.dir > 0 ? 34 : 1132) - Q.dir * i * 74, y: 524, w: 34, h: 12, thin: true, kind: 'knight' }), d: Q.dir, i }); }
    for (const k of Q.knights) for (const p of G.players) if (p.alive && p.onMover !== k.m && rectHit(p, k.m.x + 2, k.m.y + 9, k.m.w - 4, 36) && p.y + PH > k.m.y + 12 && k.m.x > 20 && k.m.x < 1150) { if (this.hurt(st, p, k.d * 260, -330, 'Clank!')) { Sfx.play('ckSlam'); FX.hit(p.x + PW / 2, p.y + 12, { k: 0.6 }); } }
    if (Q.knights.length && Math.floor(st.t * 5) !== Math.floor((st.t - dt) * 5)) Sfx.play('ckMarch'); Q.knights = Q.knights.filter(k => { if (k.m.x > -120 - 0 && k.m.x < 1290) return true; Movers.list = Movers.list.filter(m => m !== k.m); return false; });
  },
  pre1(st, dt) { const Q = st.hall; for (const q of Q.lamps) { const a = Math.sin(st.t * 1.35 + q.i * 3.1416) * 0.3, len = 262; Movers.to(q.m, q.x + Math.sin(a) * len - 52, Math.cos(a) * len); q.a = a; } for (const k of Q.knights) Movers.to(k.m, k.m.x + k.d * 165 * dt, 524 - Math.abs(Math.sin(st.t * 10 + k.i)) * 2); },

  // ---------- 3 The Slime Cellar: up it comes, barrels and all
  room2(st, first, dt) {
    const S = st.cellar; if (first) { Object.assign(S, { t: 0, y: 588, barrels: [330, 600, 870].map((x, i) => ({ x, i, m: Movers.add({ x: x - 34, y: 540, w: 68, h: 14, kind: 'barrel', thin: true }) })), warn: 0 }); return; }
    if (G.match.phase === 'live') S.t += dt; const u = S.t % 14, up = u < 5 ? 0 : u < 6.4 ? 0 : u < 9.2 ? (u - 6.4) / 2.8 : u < 11.4 ? 1 : 1 - (u - 11.4) / 2.6; S.warn = u > 5 && u < 6.4 ? 1 : 0; S.up = up; const e = up * up * (3 - 2 * up); S.y = 588 - e * 150 + Math.sin(st.t * 2) * 2; if (u >= 5 && u - dt < 5) { Sfx.play('ckGloop'); fxShake(0.2); this.zone(st, 30, 420, 1170, 640, 1.4, 7); }
    if (Math.random() < dt * (S.warn ? 40 : 7)) { const x = 40 + Math.random() * 1120; fxAdd({ kind: 'bub', x, y: S.y + 2, vx: 0, vy: -30, life: 0.7, col: '#d8ff9a', size: 2 + Math.random() * 4, grav: -40, drag: 1 }); }
    for (const p of G.players) if (p.alive && p.y + PH > S.y + 7 && S.y < 584) { p.y = Math.min(p.y, S.y - PH + 4); FX.splash(p.x + PW / 2, S.y, 1.1, '#b8f060'); Sfx.play('ckBlorp'); st.hurtT[p.id] = 0; this.hurt(st, p, (Math.random() - 0.5) * 160, -760, 'Blorp!', { stun: 0.22, safe: 0.3 }); p.offT = 0.05; }
  },
  pre2(st) { const S = st.cellar; for (const b of S.barrels) Movers.to(b.m, b.x - 34 + Math.sin(st.t * 0.7 + b.i * 2) * 26, Math.min(536, S.y - 24) + (S.y < 580 ? Math.sin(st.t * 3 + b.i) * 3 : 0)); },

  // ---------- 4 The Clock Tower: planks on a wheel, and a cuckoo the size of a cart
  room3(st, first, dt) {
    const K = st.clock, w = CROWN.wheel; if (first) { Object.assign(K, { a: 0, w: 0.6, planks: [0, 1, 2, 3].map(i => ({ i, m: Movers.add({ x: 0, y: 0, w: w.w, h: 12, thin: true, kind: 'plank' }) })), bird: null, n: 0 }); this.pre3(st, 0); return; }
    if (G.match.phase !== 'live') return; const B = K.bird; st.ev -= dt;
    if (!B && st.ev <= 0) { const p = this.target(st), side = p.x + PW / 2 < 600 ? 0 : 1, y = [120, 210, 300, 390, 480, 570].reduce((a, q) => (Math.abs(q - p.y - PH) < Math.abs(a - p.y - PH) ? q : a)); K.bird = { side, y, t: 0, len: 0 }; K.n++; Sfx.play('ckCreak'); this.zone(st, side ? 640 : 30, y - 66, side ? 1170 : 560, y + 6, 1.15, 0.9); }
    if (B) { B.t += dt; const t = B.t - 1.15, was = B.len; B.len = t < 0 ? 0 : t < 0.2 ? t / 0.2 * 500 : t < 0.85 ? 500 : Math.max(0, 500 - (t - 0.85) * 620); if (t >= 0 && was === 0 && B.len > 0) { Sfx.play('ckCuckoo'); fxShake(0.25); Cam.kick(B.side ? -9 : 9, 0); FX.word('CUCKOO!', B.side ? 1040 : 160, B.y - 92, '#ffe08a', 28); }
      if (B.len > 30 && t < 0.85) for (const p of G.players) { const tip = B.side ? 1170 - B.len : 30 + B.len, x0 = B.side ? tip : 30, x1 = B.side ? 1170 : tip; if (p.alive && p.x + PW > x0 && p.x < x1 && p.y + PH > B.y - 56 && p.y < B.y - 6) { if (this.hurt(st, p, B.side ? -430 : 430, -330, 'Bonk!')) FX.hit(p.x + PW / 2, p.y + 12, { k: 0.9 }); } } if (t > 1.7) { K.bird = null; st.ev = K.n > 2 ? 3.6 : 5.2; } }
  },
  pre3(st, dt) { const K = st.clock, w = CROWN.wheel; K.w = Math.floor(st.t / 13) % 2 ? approach(K.w, -0.6, dt * 0.8) : approach(K.w, 0.6, dt * 0.8); K.a += K.w * dt; for (const q of K.planks) { const a = K.a + q.i * 1.5708; Movers.to(q.m, w.x + Math.cos(a) * w.r - w.w / 2, w.y + Math.sin(a) * w.r); } },

  // ---------- 5 The Royal Roof: the dragon burns a row, and its planks are gone for a while
  room4(st, first, dt) {
    const D = st.roof; if (first) { Object.assign(D, { pass: null, burnt: [], n: 0 }); return; } const c = st.cr;
    for (const f of st.fires) f.t -= dt; st.fires = st.fires.filter(f => f.t > 0); for (const p of G.players) if (p.alive && p.grounded && c.by !== p.id && p.stun <= 0 && st.hurtT[p.id] <= 0) { const f = st.fires.find(f => f.t < 1.4 && Math.abs(f.x - p.x - PW / 2) < 17 && Math.abs(f.y - p.y - PH) < 6); if (f) { f.t = 0; Sfx.play('ckHot'); this.hurt(st, p, -p.vx * 0.5, -430, 'Hot! Hot!', { stun: 0.2, safe: 0.7 }); } }
    if (c.by !== null) { const p = G.players[c.by]; if (p.grounded && !p.onMover && (!D.f || Math.abs(D.f - p.x) > 74)) { D.f = p.x; st.fires.push({ x: p.x + PW / 2, y: p.y + PH, t: 1.6, s: Math.random() }); if (st.fires.length > 12) st.fires.shift(); } }
    for (const b of D.burnt) { b.t -= dt; if (b.t <= 0) { for (let x = b.x0; x <= b.x1; x++) G.level.grid[b.row][x] = '='; b.back = 1; FX.ring((b.x0 + b.x1 + 1) * 15, b.row * T, 60, '#ffe08a', 4); Sfx.play('ckClink'); } } D.burnt = D.burnt.filter(b => b.t > 0);
    if (G.match.phase !== 'live') return; st.ev -= dt; const P = D.pass;
    if (!P && st.ev <= 0) { const p = this.target(st), rows = [570, 480, 390, 300, 210], y = rows.reduce((a, q) => (Math.abs(q - p.y - PH) < Math.abs(a - p.y - PH) ? q : a)); D.n++; D.pass = { y, d: D.n % 2 ? 1 : -1, t: 0, x: 0 }; Sfx.play('ckRoar'); this.zone(st, 0, y - 62, 1200, y + 6, 1.7, 1.5); }
    if (P) { P.t += dt; const t = P.t - 1.7; P.x = P.d > 0 ? -260 + Math.max(0, t) * 1050 : 1460 - Math.max(0, t) * 1050; if (t >= 0 && t - dt < 0) { Sfx.play('ckFire'); fxShake(0.4); }
      if (t > 0 && t < 1.6) { const front = P.x + P.d * 90; for (const p of G.players) if (p.alive && Math.abs(p.x + PW / 2 - front) < 85 && p.y + PH > P.y - 52 && p.y < P.y) this.hurt(st, p, P.d * 240, -520, 'Hot! Hot!'); const row = P.y / T; for (const [a, b] of (CROWN.rooms[4].map[row] || [])) if (!D.burnt.some(q => q.row === row && q.x0 === a) && (front - (a + b + 1) * 15) * P.d > 0) { for (let x = a; x <= b; x++) G.level.grid[row][x] = '.'; D.burnt.push({ row, x0: a, x1: b, t: 6 }); Sfx.play('rpBrick'); FX.shards((a + b + 1) * 15, P.y, 26, ['#e08a3c', '#6f4c34', '#a5734a'], 260); } }
      if (t > 1.75) { D.pass = null; st.ev = D.n > 2 ? 3.4 : 5; } }
  },
};
for (const h of ['backdrop', 'back', 'draw', 'drawTop', 'hud']) MODES.crownkeep[h] = function () { if (G.mst.cr) return Quill.bare(() => CKart[h](G.mst)); };
