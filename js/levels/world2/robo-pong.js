/* Pip & Bo - 2-3 Robo Pong (rebuilt Dec 2026): Pip and Bo on a works cart with two lifts, each with a big bat, against Robo, who
   runs a toy factory. Pip guards the top half, Bo the bottom half (their halves overlap a little in the middle).

   Four courts with a chase between them:
     1 The Toy Workshop   a plain rally, then a wall of toy bricks, then crates on chains
     2 The Brick Bakery   shift bells, then steam rams, then two balls
     3 The Test Lab       a pair of portals, then fans, then the lights go out
     4 The Roof           Mega Robo: two giant hands to crack, rockets to hit back, and one giant ball to push home
   Behind Robo hang three lamps: every ball past him breaks one, and the court changes. Behind Pip and Bo hang five; lose
   them all and Robo wins the court (they come back on, and he gets one of his back).

   The bat swings (▶): a ball met in the swing is a SMASH, faster and hard to read. A ball that both bats meet at once in
   the middle turns to GOLD, and Robo can't stop that one. Moving while you hit bends the ball.

   All court positions are in px from the court's own left edge (RP.x0(c)); the balls, bricks and the rest live in G.mst.
   The pictures are in robo-pong-art.js (RPart) and robo-pong-robo.js (RoboArt), the places in js/backdrops/world2-pong-drawn.js,
   the computer partner in js/cpu/levels/world2/robo-pong.js. */
'use strict';

const RP = {
  paint: ['#b4503f', '#c99a3e', '#4f7a86', '#64885a', '#b9735a'],   // the toy blocks
  cw: 960, run: 4000, h: 600, x0: c => c * 4960,
  top: 84, bot: 548, mid: 316, over: 30,           // the walls, the line between the halves, how far a bat may cross it
  cart: 58, face: 96, padH: 78, padV: 560, padA: 7000,
  r: 10, v0: 500, up: 1.022, vmax: 860, ang: 50,
  robo: 846, roboH: 108, goal: 936,
  swing: 0.17, cool: 0.46,                         // secs a swing counts, and until the next one
  runV: 640, ours: 5, his: 3,
  name: ['The Toy Workshop', 'The Brick Bakery', 'The Test Lab', 'The Roof'],
  sub: ['Pip has the top half, Bo the bottom', 'Mind the steam rams', 'Nothing flies straight in here', 'He has built something big'],
  // how well he plays, court by court: px he misreads a plain ball by, more for a steep one, how fast he slides, how sharp he aims
  ai: [{ err: 34, steep: 36, v: 325, sharp: 0.3 }, { err: 33, steep: 36, v: 340, sharp: 0.4 }, { err: 32, steep: 35, v: 355, sharp: 0.5 }],
};
(() => {
  const LV = LEVELS.find(l => l.name === 'Robo Pong'); for (const k of ['pong', 'medals', 'switches', 'signs', 'rooms', 'title']) delete LV[k];
  Object.assign(LV, {
    mode: 'robopong', drawn: true, ownStep: true, noTiles: true, big: true, noFalls: true, recordName: 'Robo Pong 2', outfit: 'pongers', kind: 'team', scenes: ['toyshop', 'bakery', 'testlab', 'roofnight'],
    map: (() => { const w = Math.ceil((RP.x0(3) + RP.cw) / T), row = '.'.repeat(w), m = Array(20).fill(row); m[10] = '.12' + '.'.repeat(w - 3); return m; })(),
    cam: { zoom: 1, min: 0.9, leash: false }, theme: { scene: 'toyshop', look: { day: 1.04, sun: [150, 90], sunCol: '#ffe9b0', rays: 0.24, bloom: 0.2 } },
    music: 'blocks', tip: 'Keep the ball away from your lamps, and break all of Robo’s.',
    legend: { pip: '<kbd>W</kbd><kbd>S</kbd> up and down <kbd>D</kbd> swing', bo: '<kbd>↑</kbd><kbd>↓</kbd> up and down <kbd>→</kbd> swing' },
    howTo: ['Swing just as the ball arrives: SMASH!', 'Meet it together in the middle: a golden ball Robo can’t stop'],
  });
})();
if (typeof defineOutfit === 'function') defineOutfit('pongers', {
  pip: [['shirt', { col: '#ffffff', top: -8, collar: '#e8483a' }], ['visor', { col: '#ffd23f', band: '#ffd23f' }]],
  bo: [['shirt', { col: '#ffffff', top: -8, collar: '#3fbf6a' }], ['headband', { col: '#8ff0a8', tails: true, stripe: '#ffffff' }]],
});

Object.assign(Sfx.extra, {
  rpHit(p) { const k = p ? 1 : 1.26; this.tone(392 * k, 0.09, 'triangle', 0.09, 440 * k); this.noise(0.04, { f: 2400, to: 900, vol: 0.04 }); },
  rpSmash() { this.noise(0.18, { f: 3200, to: 300, vol: 0.13 }); this.tone(180, 0.24, 'sawtooth', 0.09, 620); this.tone(784, 0.14, 'triangle', 0.06, 1175, 0.03); },
  rpGold() { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.24, 'triangle', 0.075, f * 1.01, i * 0.035)); this.noise(0.24, { f: 4200, to: 700, vol: 0.08 }); },
  rpRobo() { this.tone(220, 0.08, 'square', 0.045, 165); this.tone(330, 0.05, 'square', 0.02); },
  rpPower() { this.tone(110, 0.3, 'sawtooth', 0.09, 440); this.noise(0.12, { f: 900, to: 2600, vol: 0.06 }); },
  rpWall() { this.tone(262, 0.05, 'triangle', 0.045, 240); },
  rpLamp() { this.noise(0.5, { f: 5200, to: 1400, vol: 0.13 }); this.tone(90, 0.4, 'triangle', 0.15, 40); [1568, 2093, 1760, 2637].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.03, null, 0.04 + i * 0.05)); },
  rpOurs() { this.noise(0.3, { f: 3000, to: 800, vol: 0.09 }); this.tone(330, 0.3, 'triangle', 0.09, 147); },
  rpBrick() { this.noise(0.09, { f: 1600, to: 420, vol: 0.09 }); this.tone(196, 0.07, 'square', 0.04, 120); },
  rpGong() { this.tone(311, 0.7, 'triangle', 0.09, 305); this.tone(466, 0.5, 'sine', 0.05, 460); this.tone(740, 0.2, 'sine', 0.03); },
  rpStomp() { this.tone(80, 0.24, 'triangle', 0.13, 36); this.noise(0.12, { f: 700, to: 120, vol: 0.08 }); },
  rpWarp() { this.tone(300, 0.26, 'sine', 0.07, 1300); this.tone(1300, 0.2, 'sine', 0.04, 500, 0.08); },
  rpCaps() { [659, 880, 1175].forEach((f, i) => this.tone(f, 0.1, 'triangle', 0.055, null, i * 0.05)); },
  rpBolt(k) { this.tone(880 * (k || 1), 0.06, 'triangle', 0.045, 1320 * (k || 1)); },
  rpHa() { for (let i = 0; i < 4; i++) this.tone(220 - i * 14, 0.1, 'square', 0.05, 160 - i * 10, i * 0.13); },
  rpEek() { this.tone(500, 0.4, 'square', 0.05, 1200); this.tone(740, 0.3, 'square', 0.03, 1700, 0.05); },
  rpRev() { this.tone(80, 0.9, 'sawtooth', 0.08, 330); this.noise(0.9, { f: 300, to: 1800, vol: 0.06 }); },
  rpLoad() { this.tone(96, 0.12, 'triangle', 0.05, 52); this.noise(0.07, { f: 520, to: 140, vol: 0.035 }); },
  rpBonk() { this.tone(150, 0.16, 'square', 0.08, 70); this.noise(0.1, { f: 900, to: 200, vol: 0.1 }); },
  rpRise() { this.tone(44, 1.8, 'sawtooth', 0.12, 88); this.noise(1.8, { f: 160, to: 640, vol: 0.12 }); },
  rpRoar() { this.tone(98, 0.8, 'sawtooth', 0.13, 62); this.tone(147, 0.7, 'square', 0.06, 80); this.noise(0.6, { f: 700, to: 160, vol: 0.12 }); },
  rpRocket() { this.noise(0.7, { f: 400, to: 1500, vol: 0.09 }); this.tone(140, 0.5, 'sawtooth', 0.04, 240); },
  rpCrack() { this.noise(0.14, { f: 2200, to: 300, vol: 0.13 }); this.tone(120, 0.14, 'square', 0.07, 60); },
  rpPush() { this.tone(70 + (G.mst.mega ? G.mst.mega.k : 0) * 160, 0.12, 'sawtooth', 0.05); },
  rpBoom() { this.noise(1.4, { f: 1400, to: 50, vol: 0.24 }); this.tone(60, 1.2, 'sawtooth', 0.16, 24); },
  rpDark() { this.tone(392, 0.9, 'triangle', 0.08, 98); this.noise(0.3, { f: 600, to: 100, vol: 0.05 }); },
});

MODES.robopong = {
  medals: { bronze: 'Beat Robo', goals: [{ key: 'time', gold: 280, silver: 450 }, { key: 'lost', gold: 5, silver: 12, word: 'lamp', text: n => `${n} or fewer lamps lost`, gap: (v, n) => `${v - n} fewer lamp${v - n === 1 ? '' : 's'} lost` }, { key: 'bolts', gold: 60, silver: 35, more: true, word: 'bolt' }] },
  medalValues() { return { lost: G.mst.lost, bolts: G.mst.bolts }; },
  stats() { const s = G.mst; return [['Longest rally', String(s.longest)], ['Smashes', String(s.smashes)], ['Golden balls', String(s.golds)]]; },
  legend: '<kbd>▲</kbd><kbd>▼</kbd> up and down <kbd>▶</kbd> swing',

  setup(st) {
    Object.assign(st, { hideMarks: true, c: 0, ph: 'in', t: 0, n: 0, his: RP.his, ours: RP.ours, lost: 0, bolts: 0, boltsAll: 0, smashes: 0, golds: 0, longest: 0, rally: 0, balls: [], caps: [], form: 0.9, dark: 0, darkOn: 0, hx: RP.cart, v: 0, tips: { move: 5, swing: 4, both: 4, dodge: 3 }, hurt: 0, serveTo: 0, flash: [], look: { x: 0, y: 0 }, beaten: 0 });
    st.pads = [0, 1].map(k => ({ k, y: k ? 432 : 200, vy: 0, sw: 9, cool: 0, sx: 0, hit: 0, big: 0, stun: 0, was: true }));
    st.robo = { x: RP.robo, y: RP.mid, vy: 0, h: RP.roboH, err: 0, mood: 'smug', mt: 0, hit: 0, dizzy: 0, glue: 0, say: '', sayT: 0, id: null, spin: 0, charge: 0 };
    this.arena(st); st.runs = [0, 1, 2].map(c => this.course(c)); st.boltsAll = st.runs.reduce((a, r) => a + r.bolts.length, 0); this.place(st, 0); this.cam(st, 0, true); RPart.dress && RPart.dress(st);
  },
  say(st, s, secs = 1.6) { st.robo.say = s; st.robo.sayT = secs; },
  mood(st, m, secs = 1.4) { st.robo.mood = m; st.robo.mt = secs; },
  wx: (st, x) => RP.x0(st.c) + x,

  // ---------- the courts: what stands in them after n of his lamps are broken
  arena(st) {
    if (st.c === st._oc && st.bricks) st.old = { bricks: st.bricks, crates: st.crates, gongs: st.gongs, hammers: st.hammers, portals: st.portals, fans: st.fans }; else st.old = null; st._oc = st.c; Object.assign(st, { bricks: [], crates: [], gongs: [], hammers: [], portals: null, fans: [], grow: 0, darkOn: 0 });
    if (st.c > 2) return; const c = st.c, n = st.n;
    if (c === 0 && n === 1) { const cols = RP.paint, cap = { 3: 'big', 9: 'twin', 14: 'glue', 6: 'big' }; for (let i = 0; i < 2; i++) for (let j = 0; j < 9; j++) { const id = i * 9 + j; st.bricks.push({ x: 470 + i * 34, y: RP.top + 6 + j * 50.4, w: 32, h: 48, hp: 1, col: cols[(i * 2 + j) % 5], cap: cap[id] || null, a: 0 }); } }
    if (c === 0 && n === 2) st.crates = [{ x: 420, w: 62, h: 62, a: 1.3, v: 0.9, y: 0 }, { x: 560, w: 62, h: 62, a: 3.9, v: 0.9, y: 0 }];
    if (c === 1) { if (n < 2) st.gongs = (n ? [[480, 316, 34]] : [[400, 190, 30], [560, 316, 34], [400, 442, 30]]).map(([x, y, r]) => ({ x, y, r, hit: 0 })); if (n >= 1) st.hammers = (n > 1 ? [[480, -1, 0]] : [[370, -1, 0], [590, 1, 1.7]]).map(([x, s, o]) => ({ x, s, o, w: 74, len: 120, d: 0 })); }
    if (c === 2) { if (n === 0) st.portals = { r: 46, a: { x: 420, y: 316 }, b: { x: 580, y: 316 } }; if (n === 1) st.fans = [{ x: 330, w: 120, s: 1 }, { x: 540, w: 120, s: -1 }]; if (n === 2) { st.darkOn = 1; st.gongs = [[480, 200, 30], [480, 432, 30]].map(([x, y, r]) => ({ x, y, r, hit: 0 })); Sfx.play('rpDark'); } }
  },
  movers(st, dt) {
    const t = st.time = (st.time || 0) + dt; st.grow = Math.min(1, st.grow + dt * 1.6); st.dark = approach(st.dark, st.darkOn && st.ph !== 'chase' ? 1 : 0, dt * 1.2);
    for (const q of st.crates) { const y = RP.mid - q.h / 2 + Math.sin(t * q.v + q.a) * 170; q.vy = (y - q.y) / dt; q.y = y; }
    for (const q of st.gongs) q.hit = Math.max(0, q.hit - dt * 2.4);
    // a hammer: waits, shivers, drops, rests, goes home
    for (const q of st.hammers) { const u = (t + q.o) % 3.4, was = q.d; q.d = u < 1.5 ? 0 : u < 2 ? 0.05 + Math.sin(t * 60) * 0.02 : u < 2.14 ? (u - 2) / 0.14 : u < 2.5 ? 1 : 1 - (u - 2.5) / 0.9; if (was < 0.97 && q.d >= 0.97) { Sfx.play('rpStomp'); const y = q.s < 0 ? RP.top + 34 : RP.bot - 34; for (const s of [-1, 1]) FX.smoke(this.wx(st, q.x + s * 44), y, 3, 'rgba(236,226,214,0.6)', 10); Cam.kick(0, q.s < 0 ? 5 : -5); } }
    if (st.portals) { st.portals.a.y = RP.mid + Math.sin(t * 0.7) * 150; st.portals.b.y = RP.mid - Math.sin(t * 0.7) * 150; }
  },
  // the solid boxes of the moment: { x, y, w, h, q, kind }
  solids(st) {
    const L = []; if (st.grow < 1) return L; for (const q of st.bricks) if (q.hp > 0) L.push({ x: q.x, y: q.y, w: q.w, h: q.h, q, kind: 'brick' }); for (const q of st.crates) L.push({ x: q.x, y: q.y, w: q.w, h: q.h, q, kind: 'crate' });
    for (const q of st.hammers) { const len = q.len + q.d * 100; L.push({ x: q.x - q.w / 2, y: q.s < 0 ? RP.top - 40 : RP.bot - len, w: q.w, h: len + 40, q, kind: 'hammer' }); } return L;
  },

  // ---------- the run between two courts: lanes with bolts to grab and stacks of bricks to dodge or smash
  course(c) {
    let s = 77 + c * 31; const R = (a, b) => { s = (s * 1103515245 + 12345) % 2147483648; return a + (b - a) * (s / 2147483648); }, r = { bolts: [], walls: [] }, X = RP.x0(c) + RP.cw;
    for (let i = 0; i < 9; i++) { const x = X + 360 + i * 390; for (const k of [0, 1]) { const lo = k ? RP.mid : RP.top, up = R(0, 1) < 0.5, solid = i % 4 === 2; if ((i + k) % 5 === 3) continue; const h = solid ? RP.mid - RP.top : 124; r.walls.push({ x: x + k * 70, y: solid || up ? lo : lo + 232 - h, w: 46, h, k, solid, up: up && !solid, hp: 1, col: R(0, 5) | 0, d: 0, v: 0 }); } }
    for (let i = 0; i < 14; i++) for (const k of [0, 1]) { const x = X + 250 + i * 262, lo = k ? RP.mid : RP.top, w = r.walls.find(q => q.k === k && !q.solid && Math.abs(q.x - x) < 150); r.bolts.push({ x, y: w ? (w.y === lo ? lo + 178 : lo + 54) : lo + 116 + Math.sin(i * 0.9 + k * 2 + c) * 66, k, got: 0 }); }
    return r;
  },
  // both heroes on their boards
  place(st, dt) {
    G.players.forEach((p, k) => { const q = st.pads[k], x = st.hx - 17 - PW / 2, y = q.y + (k ? 28 : 0) - PH; p.vx = 0; p.vy = 0; p.x = x; p.y = y; p.grounded = true; p.face = 1; p.hide = true; p.pendingJump = false; p.jumpBuf = 0; });
  },
  cam(st, dt, cut) {
    const L = st.look, b = st.balls[0], X = RP.x0(st.c); let x, w = 960, y = 45;
    if (st.ph === 'chase') { x = st.hx - 170 + st.v * 0.2; w = 980; }
    else { const tx = b && st.ph === 'play' ? clamp((b.x - 480) / 480, -1, 1) * 9 : 0, ty = b && st.ph === 'play' ? clamp((b.y - RP.mid) / 230, -1, 1) * 8 : 0; L.x += (tx - L.x) * Math.min(1, dt * 3); L.y += (ty - L.y) * Math.min(1, dt * 3); x = X + L.x; y += L.y; w = 960; if (st.ph === 'break') { const u = clamp((st.t - 0.2) / 0.9, 0, 1); x += 190 * u * u * (3 - 2 * u); } if (st.zoomT > 0) { w = 720; x = X + 240; y = clamp(st.robo.y - 200, 45, 180); } if (st.c === 3 && st.mega && st.mega.zoom) { w = 860; x = X + 100; y = 90; } }
    const h = w * H / W; Cam.shot = { x, y: clamp(y, 0, RP.h - h), w, h, t: 9 }; if (cut) { Cam.cx = x + w / 2; Cam.cy = Cam.shot.y + h / 2; Cam._z = W / w; }
  },

  // ---------- one tick
  step(dt) {
    const st = G.mst; st.t += dt; this.movers(st, dt); if (st.zoomT > 0) st.zoomT -= dt; st.hurt = Math.max(0, st.hurt - dt); this.robot(st, dt); this.bats(st, dt);
    for (const f of st.flash) f.t += dt; st.flash = st.flash.filter(f => f.t < 0.5);
    if (st.ph === 'in') { if (st.t > 0.1 && !st.told) { st.told = true; HUD.chapter(RP.name[st.c], RP.sub[st.c]); } if (st.t > (st.c === 3 ? 0.3 : 1.7)) { if (st.c === 3) this.rise(st); else this.go(st, 'serve'); } }
    else if (st.ph === 'serve') { if (st.t > (st.grow < 1 ? 9 : 0.75)) this.serve(st); }
    else if (st.ph === 'play') { this.fly(st, dt); if (st.ph === 'play' && !st.balls.length) this.go(st, 'serve'); }
    else if (st.ph === 'point') { this.fly(st, dt); if (st.t > (st.big ? 2 : 1.1)) { st.big = false; if (st.next) { st.next = false; st.n = Math.max(st.n, RP.his - st.his); this.arena(st); } if (st.his <= 0) this.breakOut(st); else if (st.ours <= 0) this.loseCourt(st); else this.go(st, st.balls.length ? 'play' : 'serve'); } }
    else if (st.ph === 'lost') { if (st.t > 2.3) { st.ours = RP.ours; if (st.c < 3) { st.his = Math.min(RP.his, st.his + 1); this.arena(st); this.go(st, 'serve'); } else { this.go(st, 'mega'); st.mega.wait = 1; for (const h of st.mega.hands) if (h.hp > 0) h.hp = Math.min(h.max, h.hp + 2); } } }
    else if (st.ph === 'break') { if (st.t > 2) { this.go(st, 'chase'); st.v = 60; Sfx.play('rpRev'); HUD.chapter('After him!', 'Grab the nuts, dodge or smash what he drops'); } }
    else if (st.ph === 'chase') this.chase(st, dt);
    else if (st.ph === 'mega') this.megaStep(st, dt);
    else if (st.ph === 'end') { if (st.t > 3.4 && !st.done) { st.done = true; levelClear(); return; } }
    this.place(st, dt); this.cam(st, dt);
  },
  go(st, ph) { st.ph = ph; st.t = 0; },

  // ---------- the bats
  bats(st, dt) {
    const free = st.ph !== 'end', chase = st.ph === 'chase';
    for (const q of st.pads) {
      const i = G.players[q.k].input, h = this.half(q), lo = (q.k ? RP.mid - (chase ? 0 : RP.over) : RP.top) + h, hi = (q.k ? RP.bot : RP.mid + (chase ? 0 : RP.over)) - h, dir = free && q.stun <= 0 ? (i.down ? 1 : 0) - (i.jump || i.up ? 1 : 0) : 0;
      q.vy = approach(q.vy, dir * RP.padV, RP.padA * dt); q.y += q.vy * dt; if (q.y < lo) { q.y = lo; q.vy = 0; } if (q.y > hi) { q.y = hi; q.vy = 0; }
      q.hit = Math.max(0, q.hit - dt * 4); q.big = Math.max(0, q.big - dt); q.stun = Math.max(0, q.stun - dt); q.sw += dt; q.cool -= dt; if (dir) st.tips.move -= dt;
      const press = i.right || i.act; if (press && !q.was && q.cool <= 0 && q.stun <= 0 && free) { q.sw = 0; q.cool = RP.cool; Sfx.play('whoosh'); } q.was = press; q.sx = q.sw < 0.06 ? q.sw / 0.06 * 24 : q.sw < RP.swing ? 24 : Math.max(0, 24 * (1 - (q.sw - RP.swing) / 0.12));
    }
  },
  half: q => (RP.padH * (q.big > 0 ? 1.55 : 1)) / 2,

  // ---------- the ball
  serve(st) {
    const a = (st.serveTo++ % 2 ? 1 : -1) * (10 + Math.random() * 14) * Math.PI / 180, two = st.c === 1 && st.n === 2; st.rally = 0;
    for (let i = 0; i < (two ? 2 : 1); i++) { const s = i ? -1 : 1; st.balls.push({ x: 690, y: RP.mid + (two ? s * 60 : 0), vx: Math.cos(a) * RP.v0 * 0.8, vy: Math.sin(a) * RP.v0 * 0.8 * s, sp: RP.v0 * 0.8, cv: 0, hot: 0, gold: 0, red: 0, first: true, last: -1, still: 0, port: 0, trail: [], id: Math.random() }); }
    Sfx.play('serve'); FX.ring(this.wx(st, 690), RP.mid, 40, '#ffffff', 4); this.go(st, 'play');
  },
  speed(b) { return Math.min(RP.vmax * (b.hot || b.gold ? 1.3 : 1), b.sp * (b.gold ? 1.7 : b.hot ? 1.5 : b.red ? 1.25 : 1)); },
  aimed(b) { const s = this.speed(b), m = Math.hypot(b.vx, b.vy) || 1; b.vx *= s / m; b.vy *= s / m; if (Math.abs(b.vx) < s * 0.42) { b.vx = (b.vx < 0 ? -1 : 1) * s * 0.42; b.vy = Math.sign(b.vy || 1) * s * 0.907; } },
  send(b, dir, deg) { const a = deg * Math.PI / 180, s = this.speed(b); b.vx = dir * Math.cos(a) * s; b.vy = Math.sin(a) * s; },
  fly(st, dt) {
    for (const b of st.balls.slice()) { b.still += dt; b.port = Math.max(0, b.port - dt); if (b.still > 9) { b.still = 0; b.vx = -Math.abs(b.vx || 300); b.vy = (Math.random() - 0.5) * 200; this.aimed(b); }
      if (st.grow >= 1) for (const f of st.fans) if (Math.abs(b.x - f.x) < f.w / 2) b.vy += f.s * (Math.sin(st.time * 0.8) > 0 ? 1 : -1) * 900 * dt;
      b.vy += b.cv * dt; b.cv *= Math.exp(-dt * 1.4); this.aimed(b);
      const n = Math.max(1, Math.ceil(Math.hypot(b.vx, b.vy) * dt / 5)); for (let i = 0; i < n; i++) if (this.ballSub(st, b, dt / n)) break;
      if ((G.tickN & 1) === 0) { b.trail.push([b.x, b.y]); if (b.trail.length > (b.hot || b.gold ? 22 : 11)) b.trail.shift(); } }
    for (const c of st.caps) { c.x -= 150 * dt; c.t += dt; for (const q of st.pads) if (!c.got && Math.abs(c.x - RP.face - q.sx) < 20 && Math.abs(c.y - q.y) < this.half(q) + 14) { c.got = true; this.power(st, c.kind, q); } if (c.x < 40) c.got = true; } st.caps = st.caps.filter(c => !c.got);
  },
  // a small step; true when the ball is gone
  ballSub(st, b, dt) {
    const r = RP.r, px = b.x; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.y < RP.top + r) { b.y = RP.top + r; b.vy = Math.abs(b.vy); b.cv *= -0.4; this.wall(st, b); } else if (b.y > RP.bot - r) { b.y = RP.bot - r; b.vy = -Math.abs(b.vy); b.cv *= -0.4; this.wall(st, b); }
    // things in the way
    for (const s of this.solids(st)) {
      const nx = clamp(b.x, s.x, s.x + s.w), ny = clamp(b.y, s.y, s.y + s.h), dx = b.x - nx, dy = b.y - ny; if (dx * dx + dy * dy > r * r) continue; if (b.gold && s.kind === 'brick') { this.brick(st, s.q); continue; } if (b.gold) continue;
      const ox = Math.min(Math.abs(b.x + r - s.x), Math.abs(s.x + s.w - b.x + r)), oy = Math.min(Math.abs(b.y + r - s.y), Math.abs(s.y + s.h - b.y + r));
      if (ox <= oy) { const sg = b.x < s.x + s.w / 2 ? -1 : 1; b.x = sg < 0 ? s.x - r : s.x + s.w + r; b.vx = sg * Math.abs(b.vx); } else { const sg = b.y < s.y + s.h / 2 ? -1 : 1; b.y = sg < 0 ? s.y - r : s.y + s.h + r; b.vy = sg * Math.abs(b.vy); }
      if (s.kind === 'brick') { this.brick(st, s.q); if (b.hot) for (const q of st.bricks) if (q.hp > 0 && Math.abs(q.x - s.q.x) < 40 && Math.abs(q.y - s.q.y) < 56 && q !== s.q) { this.brick(st, q); break; } } else { Sfx.play('rpWall'); FX.sparks(this.wx(st, nx), ny, 4, '#ffe6a8'); s.q.hit = 1; } this.aimed(b); break;
    }
    if (st.grow >= 1) for (const q of st.gongs) { const dx = b.x - q.x, dy = b.y - q.y, d = Math.hypot(dx, dy) || 1; if (d > q.r + r || b.gold) continue; const ux = dx / d, uy = dy / d, v = b.vx * ux + b.vy * uy; b.x = q.x + ux * (q.r + r + 0.5); b.y = q.y + uy * (q.r + r + 0.5); if (v < 0) { b.vx -= 2 * v * ux; b.vy -= 2 * v * uy; } b.sp = Math.min(RP.vmax, b.sp * 1.03); q.hit = 1; this.aimed(b); Sfx.play('rpGong'); FX.ring(this.wx(st, q.x), q.y, q.r + 34, '#ffd98a', 5); FX.sparks(this.wx(st, b.x), b.y, 5, '#ffe08a'); }
    if (st.portals && st.grow >= 1 && b.port <= 0 && !b.gold) for (const [m, o] of [[st.portals.a, st.portals.b], [st.portals.b, st.portals.a]]) if (Math.abs(b.x - m.x) < 9 && Math.abs(b.y - m.y) < st.portals.r) { const y = o.y + (b.y - m.y); FX.ring(this.wx(st, b.x), b.y, 40, m === st.portals.a ? '#5fd0ff' : '#ffae4a', 5); b.x = o.x + Math.sign(b.vx) * 10; b.y = clamp(y, RP.top + r, RP.bot - r); b.port = 0.25; b.trail.length = 0; FX.ring(this.wx(st, b.x), b.y, 40, m === st.portals.a ? '#ffae4a' : '#5fd0ff', 5); Sfx.play('rpWarp'); break; }
    // the bats
    if (b.vx < 0 && b.x < RP.face + 40) {
      const by = st.pads.filter(q => { const f = RP.face + q.sx; return q.stun <= 0 && b.x - r <= f && px - r > f - 26 && Math.abs(b.y - q.y) <= this.half(q) + r * 0.8; }); if (by.length) { this.bat(st, b, by); return false; }
    }
    if (st.c === 3) return this.megaBall(st, b, px);
    // Robo
    const R = st.robo, f = RP.robo; if (b.vx > 0 && b.x + r >= f && px + r < f + 14 && Math.abs(b.y - R.y) <= R.h / 2 + r * 0.8 && R.dizzy <= 0) { if (b.gold) { R.dizzy = 1.6; R.spin = 1; this.mood(st, 'dizzy', 1.6); FX.hit(this.wx(st, b.x), b.y, { k: 1.2, col: '#ffd447' }); FX.word('CLANG!', this.wx(st, f), R.y - 80, '#ffd447', 26); } else { this.roboHit(st, b); return false; } }
    if (b.x > RP.goal) { this.point(st, b); return true; }
    if (b.x < 34) { this.missed(st, b); return true; }
    return false;
  },
  wall(st, b) { Sfx.play('rpWall'); FX.sparks(this.wx(st, b.x), b.y, 3, b.hot ? '#ffb35a' : '#cfe6ff'); },
  brick(st, q) { if (q.hp <= 0) return; q.hp = 0; Sfx.play('rpBrick'); const x = this.wx(st, q.x + q.w / 2), y = q.y + q.h / 2; FX.shards(x, y, 9, [q.col, Brush.lite(q.col, 0.3), Brush.dark(q.col, 0.2)], 260); FX.smoke(x, y, 2, 'rgba(255,255,255,0.5)', 7); if (q.cap) st.caps.push({ kind: q.cap, x: q.x + 10, y: clamp(y, RP.top + 40, RP.bot - 40), t: 0 }); if (!st.bricks.some(o => o.hp > 0)) { FX.word('Wall down!', x, RP.mid - 60, '#ffd447', 28); } },
  power(st, kind, q) {
    Sfx.play('rpCaps'); const x = this.wx(st, RP.face + 30), W1 = { big: 'BIG BAT!', twin: 'TWO BALLS!', glue: 'GLUE!' }[kind]; FX.word(W1, x + 40, q.y - 50, '#ffd447', 24); FX.ring(x, q.y, 70, '#ffe08a', 6);
    if (kind === 'big') q.big = 14; if (kind === 'glue') { st.robo.glue = 6; this.mood(st, 'shock', 2); this.say(st, 'Yuck! Sticky!'); } if (kind === 'twin') { const b = st.balls[0]; if (b) st.balls.push(Object.assign({}, b, { x: RP.face + 20, y: q.y, vx: RP.v0, vy: b.vy > 0 ? -160 : 160, cv: 0, hot: 0, gold: 0, red: 0, trail: [], id: Math.random() })); }
  },

  // a bat (or both) meets the ball
  bat(st, b, by) {
    const gold = by.length > 1, q = gold ? by[0] : by[0], h = this.half(q) + RP.r, hot = by.some(o => o.sw < RP.swing), off = clamp((b.y - (gold ? RP.mid : q.y)) / h, -1, 1), x = this.wx(st, b.x);
    b.x = RP.face + Math.max(...by.map(o => o.sx)) + RP.r + 1; b.sp = Math.min(RP.vmax, b.sp * RP.up); b.still = 0; b.red = 0; b.first = false; b.hot = hot || gold ? 1 : 0; b.gold = gold ? 1 : 0; b.last = q.k; b.id = Math.random(); st.rally++; st.longest = Math.max(st.longest, st.rally); st.form += (1 - st.form) * 0.1;
    this.send(b, 1, gold ? off * 16 : off * RP.ang); b.cv = gold ? 0 : clamp(q.vy, -560, 560) * 0.9;
    for (const o of by) { o.hit = 1; rumble(o.k, hot ? 0.4 : 0.15, 0.5, hot ? 120 : 70); st.flash.push({ x: b.x, y: b.y, t: 0, k: gold ? 2 : hot ? 1 : 0 }); }
    if (gold) { st.golds++; st.tips.both--; Sfx.play('rpGold'); FX.hit(x, b.y, { k: 1.1, col: '#ffd447', dir: 0 }); FX.word('TOGETHER!', x + 90, b.y - 44, '#ffd447', 30); Cam.punch(0.05); hitStop(0.07); }
    else if (hot) { st.smashes++; st.tips.swing--; Sfx.play('rpSmash'); FX.hit(x, b.y, { k: 0.7, col: '#ff9a3c', dir: 0 }); if (st.smashes < 4 || st.smashes % 5 === 0) FX.word(st.smashes % 5 ? 'SMASH!' : st.smashes + ' SMASHES!', x + 60, b.y - 34, q.k ? '#9fc4ff' : '#ffb08a', 22); Cam.kick(-5, 0); hitStop(0.035); }
    else { Sfx.play('rpHit', q.k); FX.sparks(x, b.y, 6, PCOL[q.k], 0, 0.9, 220); }
  },
  missed(st, b) {
    st.balls = st.balls.filter(o => o !== b); st.ours--; st.lost++; st.form -= st.form * 0.1; st.hurt = 0.8; Sfx.play('rpOurs'); const x = this.wx(st, 26); FX.shards(x, b.y, 12, ['#ffe08a', '#ffffff', '#ffb84a'], 280); FX.flash(x, b.y, 60, '#fff0c0'); Cam.kick(9, 0); fxShake(0.18); rumble(0, 0.4, 0.3, 160); rumble(1, 0.4, 0.3, 160);
    this.mood(st, 'laugh', 1.4); if (Math.random() < 0.6) this.say(st, ['Ha! Ha!', 'Too slow!', 'Beep beep!', 'My point!'][st.lost % 4]); if (st.lost % 2) Sfx.play('rpHa'); if (st.ours <= 0) this.go(st, 'point'); else if (!st.balls.length && st.ph === 'play' && st.c < 3) this.go(st, 'point');
  },
  // past Robo: one of his lamps breaks and the court changes
  point(st, b) {
    st.balls = st.balls.filter(o => o !== b); const x = this.wx(st, RP.goal), y = this.lampY(st.his - 1); st.his--; Sfx.play('rpLamp'); FX.boom(x, y, 0.9); FX.shards(x, y, 22, ['#ffe9a8', '#eef4dc', '#c79a45', '#a8d890'], 420); FX.hit(x - 10, b.y, { k: 1.4, col: '#ffe08a' }); Lumen.flash('#fff0c0', 0.5); fxShake(0.35); hitStop(0.09); rumble(0, 0.3, 0.6, 200); rumble(1, 0.3, 0.6, 200);
    st.zoomT = 0.9; this.mood(st, st.his ? 'angry' : 'shock', 2.2); this.say(st, st.his === 2 ? 'My lamp!' : st.his === 1 ? 'Stop that!' : 'NOOO!', 1.8); st.robo.hurt = (st.robo.hurt || 0) + 1; st.balls = []; st.caps = []; st.big = true; this.go(st, 'point'); if (st.his > 0) st.next = true;
    for (const q of st.pads) q.cheer = 1.6;
  },
  lampY: i => [172, 316, 460][i],
  loseCourt(st) { this.go(st, 'lost'); st.balls = []; st.caps = []; this.mood(st, 'laugh', 2.4); this.say(st, 'I win! Again!', 2.2); Sfx.play('rpHa'); G.falls++; },

  // ---------- Robo
  // where the ball will cross x, bouncing off the walls (things in the way are not looked at)
  crosses(b, x) { const lo = RP.top + RP.r, sp = RP.bot - RP.r - lo; if (Math.abs(b.vx) < 1) return { y: b.y, t: 9, n: 0 }; const t = Math.max(0, (x - b.x) / b.vx), u = b.y + b.vy * t + b.cv * 0.5 * t * t * 0.6 - lo; let y = (u % (2 * sp) + 2 * sp) % (2 * sp); if (y > sp) y = 2 * sp - y; return { y: y + lo, t, n: Math.floor(Math.abs(u) / sp + (u < 0 ? 1 : 0)) }; },
  robot(st, dt) {
    const R = st.robo, A = RP.ai[Math.min(2, st.c)]; R.mt -= dt; R.sayT -= dt; if (R.mt <= 0) R.mood = st.his === 1 ? 'angry' : 'smug'; R.hit = Math.max(0, R.hit - dt * 4); R.dizzy -= dt; R.glue -= dt; R.spin = Math.max(0, R.spin - dt * 0.9);
    if (st.c === 3 || st.ph === 'chase') return; if (st.ph === 'break') { R.y += (RP.mid - R.y) * Math.min(1, dt * 4); R.vy = 0; const u = clamp(st.t / 0.9, 0, 1), v = Math.max(0, st.t - 1); R.x = RP.robo - 70 * u * (2 - u) + v * v * 1500; if (R.x > RP.robo + 8 && !st.burst) this.burst(st); return; } R.x += (RP.robo - R.x) * Math.min(1, dt * 6);
    let to = RP.mid + Math.sin(st.time * 1.3) * 40, best = null; if (st.ph === 'play') for (const b of st.balls) if (b.vx > 0) { const a = this.crosses(b, RP.robo - RP.r); if (!best || a.t < best.a.t) best = { b, a }; }
    if (best) {
      const { b, a } = best; if (R.id !== b.id) { R.id = b.id; const g = (Math.random() + Math.random() + Math.random() - 1.5) * 2 / 1.5, lvl = clamp(1 + (0.86 - st.form) * 4, 0.7, 2.6) * (1 + (RP.his - st.his) * -0.06); R.err = b.first ? g * 8 : g * (A.err + A.steep * Math.abs(b.vy / b.vx) + 12 * a.n) * (b.hot ? 1.9 : 1) * lvl * (1 + Math.min(16, st.rally) * 0.05); }
      to = a.y + R.err * (0.4 + 0.6 * clamp(1 - a.t, 0, 1)); R.charge = a.t < 0.6 && R.red ? 1 - a.t / 0.6 : 0;
    }
    const v = A.v * (R.glue > 0 ? 0.3 : 1) * (R.dizzy > 0 ? 0 : 1), w = clamp((to - R.y) * 9, -v, v); R.vy = approach(R.vy, w, 2600 * dt); R.y = clamp(R.y + R.vy * dt, RP.top + R.h / 2, RP.bot - R.h / 2);
  },
  roboHit(st, b) {
    const R = st.robo, A = RP.ai[st.c]; b.x = RP.robo - RP.r - 1; b.still = 0; b.hot = 0; b.gold = 0; b.sp = Math.min(RP.vmax, Math.max(RP.v0, b.sp * RP.up)); b.cv = 0; b.id = Math.random(); st.rally++; R.hit = 1; const red = R.red && !b.first; b.red = red ? 1 : 0;
    // the first return goes to one of them, gently; then he looks for the open spot
    let ty; if (b.first) ty = st.serveTo % 2 ? 200 + Math.random() * 40 : 392 + Math.random() * 40; else { let bd = -1; for (let i = 0; i < 3; i++) { const y = RP.top + 20 + Math.random() * (RP.bot - RP.top - 40), d = Math.min(...st.pads.map(q => Math.abs(q.y - y))) * (Math.random() < A.sharp ? 1 : 0.2) + Math.random() * 40; if (d > bd) { bd = d; ty = y; } } }
    const dx = RP.robo - RP.face, lo = RP.top + RP.r, hi = RP.bot - RP.r, via = !b.first && Math.random() < 0.3 ? (Math.random() < 0.5 ? 2 * lo - ty : 2 * hi - ty) : ty; let deg = Math.atan2(via - b.y, dx) * 180 / Math.PI; if (Math.abs(deg) > 46) deg = Math.atan2(ty - b.y, dx) * 180 / Math.PI; b.first = false; this.send(b, -1, 0); const s = this.speed(b), a = deg * Math.PI / 180; b.vx = -Math.cos(a) * s; b.vy = Math.sin(a) * s;
    R.red = st.his === 1 && Math.random() < 0.34; if (R.red) this.mood(st, 'angry', 3); Sfx.play(red ? 'rpPower' : 'rpRobo'); const x = this.wx(st, b.x); FX.sparks(x, b.y, red ? 14 : 6, red ? '#ff5a4a' : '#cfe0ff', 3.14, 0.9, 260); if (red) { FX.word('POW!', x - 60, b.y - 40, '#ff7a6a', 24); Cam.kick(5, 0); }
  },

  // ---------- he runs
  breakOut(st) { this.go(st, 'break'); this.say(st, 'You will never catch me!', 1.9); this.mood(st, 'shock', 4); Sfx.play('rpEek'); st.balls = []; st.caps = []; st.beaten++; st.burst = false; const n = st.n; st.n = 9; this.arena(st); st.n = n; },
  // his cart goes through the wall at the end of the court
  burst(st) { st.burst = true; const x = this.wx(st, 984); for (let i = 0; i < 3; i++) FX.smoke(x, 180 + i * 140, 5, 'rgba(226,212,190,0.7)', 18); FX.shards(x, RP.mid, 44, [['#96704a', '#7a5638', '#c9a06a'], ['#8f5544', '#a5614b', '#5b3730'], ['#c4dcd2', '#4b615e', '#eaf6ea']][st.c], 560); fxShake(0.5); Cam.kick(8, 0); Sfx.play('rpBoom'); },
  chase(st, dt) {
    const R = st.robo, end = RP.x0(st.c + 1) + RP.cart, d = end - st.hx, run = st.runs[st.c]; st.v = Math.min(approach(st.v, RP.runV, 520 * dt), Math.sqrt(Math.max(0, 2 * 700 * d)) + 30); st.hx = Math.min(end, st.hx + st.v * dt);
    // (he starts well ahead: he drives on at his own speed until they have caught up with him)
    R.x = Math.max(st.hx + 640 + Math.sin(st.t * 1.7) * 50 - RP.x0(st.c), R.x + 330 * dt); if (R.x > RP.step0()) R.x = RP.step0(); this.drops(st, run, dt); R.y = RP.mid + Math.sin(st.t * 2.3) * 120; if (st.t % 3 < dt && d > 1200) this.say(st, ['Catch me!', 'Mind your heads!', 'Whee!'][Math.floor(st.t / 3) % 3], 1.3);
    for (const q of st.pads) {
      const fx = st.hx + RP.face - RP.cart + q.sx, h = this.half(q);
      for (const b of run.bolts) if (!b.got && b.k === q.k && Math.abs(b.x - fx + 14) < 34 && Math.abs(b.y - q.y) < h + 12) { b.got = 1; st.bolts++; q.run = (q.run || 0) + 1; Sfx.play('rpBolt', 1 + Math.min(12, q.run) * 0.05); FX.glint(b.x, b.y, '#fff2b0'); FX.word('+1', b.x, b.y - 14, '#ffd447', 15); }
      for (const w of run.walls) { if (w.hp <= 0 || w.k !== q.k || w.d < 0.4) continue; if (fx < w.x || fx > w.x + w.w + 26 || q.y + h <= w.y + 5 || q.y - h >= w.y + w.h - 5) continue; w.hp = 0; const x = w.x + 20, cols = [RP.paint, ['#d8b480', '#e3c592', '#c99c6c', '#b98a5c', '#e8d0a4'], ['#7f9086', '#97a4a2', '#6d8c82', '#d8a63c', '#5d6a68']][x > RPart.gate(st.c) ? Math.min(2, st.c + 1) : st.c], smash = q.sw < RP.swing + 0.07;
        FX.shards(x, q.y, smash ? 26 : 14, [cols[w.col], '#efe2c2', cols[(w.col + 2) % 5]], smash ? 560 : 300); if (smash) { st.smashes++; Sfx.play('rpSmash'); FX.word('SMASH!', x + 30, q.y - 50, '#ffd447', 24); st.bolts += 2; FX.word('+2', x + 30, q.y + 30, '#ffd447', 17); Cam.kick(-6, 0); hitStop(0.03); } else { q.stun = 0.6; q.run = 0; const l = Math.min(3, st.bolts); st.bolts -= l; Sfx.play('rpBonk'); FX.word('BONK!', x, q.y - 50, '#ff8a7a', 24); if (l) FX.word('-' + l, x, q.y + 34, '#ff8a7a', 17); Cam.kick(-10, 0); fxShake(0.2); rumble(q.k, 0.5, 0.4, 180); } }
    }
    if (d < 1) { st.c++; st.n = 0; st.his = RP.his; st.ours = RP.ours; st.v = 0; st.hx = end; st.told = false; R.x = RP.robo; R.y = RP.mid; R.hurt = 0; R.red = false; this.arena(st); this.go(st, 'in'); this.mood(st, 'smug', 3); this.say(st, st.c === 3 ? '' : ['', 'Welcome to my kitchen!', 'Try THIS one!'][st.c] || '', 2); }
  },

  // the loads wait up under the ceiling and under the gallery; he lets them down behind him
  drops(st, run, dt) {
    const x = RP.x0(st.c) + st.robo.x + 130; for (const w of run.walls) { if (w.d >= 1 || x < w.x + 46) continue; w.v += 5.2 * dt; w.d += w.v * dt; if (w.d >= 1) { w.d = 1; if (Cam.see(w.x, w.y + w.h, 60)) { if (!w.up) FX.dust(w.x + 23, w.y + w.h, 0, 6, 'rgba(226,206,176,0.7)'); Sfx.play('rpLoad'); } } }
  },

  // ---------- court 4: Mega Robo. Two hands to crack (they play like two bats), rockets to send back, then the giant ball
  rise(st) {
    st.mega = { ph: 'rise', t: 0, y: 470, hands: [0, 1].map(k => ({ k, x: 652, y: k ? 440 : 192, vy: 0, h: 132, hp: 10, max: 10, hit: 0, dead: 0, id: null, err: 0 })), rock: [], wait: 0.4, cyc: 5, mouth: 0, eye: 0, k: 0.32, bx: 0, by: RP.mid, zoom: true, open: 0, roar: 0, hitT: 0 };
    st.robo.x = 900; this.go(st, 'mega'); Sfx.play('rpRise'); fxShake(0.4); HUD.chapter(RP.name[3], RP.sub[3]);
  },
  mph(st, ph) { st.mega.ph = ph; st.mega.t = 0; },
  megaStep(st, dt) {
    const M = st.mega; M.t += dt; M.mouth = Math.max(0, M.mouth - dt * 1.6); M.roar = Math.max(0, M.roar - dt); M.hitT = Math.max(0, M.hitT - dt * 3); for (const h of M.hands) { h.hit = Math.max(0, h.hit - dt * 4); if (h.hp <= 0) h.dead += dt; }
    if (M.ph === 'rise') { const u = clamp(M.t / 2.3, 0, 1); M.y = 470 * Math.pow(1 - u, 2); if (u < 1 && Math.floor(M.t * 5) !== Math.floor((M.t - dt) * 5)) { FX.smoke(this.wx(st, 640 + Math.random() * 300), 552, 3, 'rgba(210,200,230,0.6)', 16); fxShake(0.2); } if (M.t >= 2.3 && M.t - dt < 2.3) { M.roar = 1; M.mouth = 1; Sfx.play('rpRoar'); Cam.kick(-12, 0); fxShake(0.5); FX.word('MEGA ROBO!', this.wx(st, 720), 120, '#ff8a6a', 34); } if (M.t > 3.5) { M.zoom = false; this.mph(st, 'fight'); } return; }
    if (M.ph === 'fight') {
      const alive = M.hands.filter(h => h.hp > 0), hp = alive.reduce((a, h) => a + h.hp, 0); M.wait -= dt; if (!st.balls.length && M.wait <= 0) this.spit(st, 0); else if (st.balls.length === 1 && hp <= 8 && M.wait < -5) { M.wait = 0; this.spit(st, 1); }
      for (const h of alive) {
        const lo = (h.k ? RP.mid : RP.top) + h.h / 2, hi = (h.k ? RP.bot : RP.mid) - h.h / 2; let to = (lo + hi) / 2 + Math.sin(st.time * 1.6 + h.k * 2) * 24, best = null; for (const b of st.balls) if (b.vx > 0) { const a = this.crosses(b, 648); if ((a.y < RP.mid) === !h.k && (!best || a.t < best.a.t)) best = { b, a }; }
        if (best) { if (h.id !== best.b.id) { h.id = best.b.id; h.err = (Math.random() + Math.random() + Math.random() - 1.5) * 1.3 * (34 + 24 * Math.abs(best.b.vy / best.b.vx)) * (best.b.hot ? 1.5 : 1); } to = best.a.y + h.err; } const v = clamp((to - h.y) * 8, -300, 300); h.vy = approach(h.vy, v, 2200 * dt); h.y = clamp(h.y + h.vy * dt, lo, hi);
      }
      M.cyc -= dt; if (M.cyc <= 0) { M.cyc = hp <= 8 ? 4.2 : 6; const k = (M.shots = (M.shots || 0) + 1) % 2; M.rock.push({ x: 760, y: k ? 470 : 160, vx: -150, vy: 0, k, t: 0, back: null }); Sfx.play('rpRocket'); M.mouth = 1; FX.smoke(this.wx(st, 770), k ? 470 : 160, 8, 'rgba(255,220,200,0.7)', 12); }
      this.rockets(st, dt); this.fly(st, dt); if (st.ph !== 'mega') return;
      if (!alive.length) { st.balls = []; M.rock = []; this.mph(st, 'open'); M.roar = 1.2; Sfx.play('rpRoar'); fxShake(0.5); HUD.say('Both of you! Swing, swing, swing!', 3); st.ours = Math.max(st.ours, 3); } return;
    }
    if (M.ph === 'open') { M.open = clamp((M.t - 0.4) / 0.7, 0, 1); M.bx = 640; M.by = RP.mid; M.ball = clamp((M.t - 1) / 0.8, 0, 1); if (M.t > 1.9) { this.mph(st, 'push'); M.k = 0.34; M.grab = 0; } return; }
    if (M.ph === 'push') {
      // the giant ball: both bats on it, and every swing moves it on. It comes in to meet them first
      const to = 200 + M.k * 440; M.bx += (to - M.bx) * Math.min(1, dt * 4); M.by = RP.mid + Math.sin(M.t * 1.15) * 74; const on = st.pads.map(q => Math.abs(q.y - M.by) < this.half(q) + 46 && M.bx < 660), both = on[0] && on[1];
      st.pads.forEach((q, i) => { const inp = G.players[i].input; if (q.sw < dt * 1.5 && on[i]) { M.k += both ? 0.021 : 0.006; q.hit = 1; Sfx.play('rpPush'); FX.sparks(this.wx(st, M.bx - 50), q.y, 5, PCOL[i], 3.14, 1, 200); } if (on[i] && (inp.right || inp.act)) M.k += dt * (both ? 0.05 : 0.015); if (q.cool > 0.12) q.cool = 0.12; });
      M.on = on; M.k -= dt * (0.075 + (Math.sin(M.t * 2.1) > 0.75 ? 0.09 : 0)) * (M.t > 14 ? 0.6 : 1); st.hx += (RP.x0(3) + M.bx - 52 - (RP.face - RP.cart) - st.hx) * Math.min(1, dt * 9); if (Math.random() < 0.5) fxAdd({ kind: 'spark', x: this.wx(st, M.bx + 56), y: M.by + (Math.random() - 0.5) * 60, vx: -60 - Math.random() * 200, vy: (Math.random() - 0.5) * 300, life: 0.3, col: '#ff9a6a', size: 2, grav: 0 });
      if (M.k <= 0) { M.k = 0.34; st.ours = Math.max(1, st.ours - 1); st.lost++; FX.boom(this.wx(st, M.bx), M.by, 1.4); fxShake(0.5); Sfx.play('rpOurs'); M.bx = 640; this.go(st, 'mega'); }
      if (M.k >= 1) { this.mph(st, 'boom'); Sfx.play('rpGold'); M.zoom = true; if (!G.manual) G.slow = 0.35; FX.word('TOGETHER!', this.wx(st, 560), 200, '#ffd447', 44); } return;
    }
    if (M.ph === 'boom') {
      const X = this.wx(st, 800); M.bx = Math.min(800, M.bx + dt * 520); if (M.t > 0.5 && !M.b1) { M.b1 = true; Sfx.play('rpBoom'); FX.boom(X, RP.mid, 2.4); Lumen.flash('#fff4d0', 1); fxShake(0.9); FX.shards(X, RP.mid, 60, ['#8a9a98', '#b8863c', '#5d5a5c', '#a8483a'], 720); G.slow = 1; }
      if (M.t > 0.5) { M.y = Math.pow(Math.max(0, M.t - 1), 2) * 190; if (Math.floor(M.t * 6) !== Math.floor((M.t - dt) * 6) && M.t < 2.7) { FX.boom(X + (Math.random() - 0.5) * 220, 130 + Math.random() * 340, 0.7 + Math.random() * 0.6); fxShake(0.35); if (Math.floor(M.t * 6) % 3 === 0) Sfx.play('rpCrack'); } }
      st.hx += (RP.x0(3) + 300 - st.hx) * Math.min(1, dt * 2); if (M.t > 2.8) { this.mph(st, 'flag'); st.robo.x = 700; st.robo.y = -40; M.zoom = false; }
    } else if (M.ph === 'flag') {
      const R = st.robo; R.y = Math.min(502, R.y + dt * 210); this.mood(st, 'sad', 9); st.hx += (RP.x0(3) + 300 - st.hx) * Math.min(1, dt * 2); if (R.y >= 502 && !M.said) { M.said = true; this.say(st, 'Okay, okay! You win!', 5); Sfx.play('win'); for (let i = 0; i < 70; i++) confetti(this.wx(st, 200 + Math.random() * 560), 60 + Math.random() * 80); this.go(st, 'end'); for (const q of st.pads) q.cheer = 5; }
    }
  },
  // a ball out of his mouth
  spit(st, n) { const M = st.mega; M.mouth = 1; const to = (st.serveTo++ % 2 ? 210 : 420), s = RP.v0 * 0.86, a = Math.atan2(to - 204, 690); st.balls.push({ x: 780, y: 204, vx: -Math.cos(a) * s, vy: Math.sin(a) * s, sp: s, cv: 0, hot: 0, gold: 0, red: 0, first: true, last: -1, still: 0, port: 0, trail: [], id: Math.random() }); st.rally = 0; Sfx.play('serve'); FX.smoke(this.wx(st, 790), 206, 5, 'rgba(255,240,220,0.7)', 9); },
  rockets(st, dt) {
    const M = st.mega; for (const r of M.rock) {
      r.t += dt; if (r.back) { const h = r.back, a = Math.atan2(h.y - r.y, h.x + 20 - r.x), v = 640; r.vx = Math.cos(a) * v; r.vy = Math.sin(a) * v; if (r.x > h.x - 26) { r.gone = true; FX.boom(this.wx(st, r.x), r.y, 1.1); fxShake(0.3); this.crack(st, h, 3); } if (h.hp <= 0) r.gone = true; }
      else { r.vx = approach(r.vx, -250, 160 * dt); const ty = (r.k ? 432 : 200) + Math.sin(r.t * 2.2 + r.k) * 78; r.vy = clamp((ty - r.y) * 3, -150, 150); for (const q of st.pads) if (q.stun <= 0 && r.x < RP.face + q.sx + 22 && r.x > RP.face - 24 && Math.abs(r.y - q.y) < this.half(q) + 16) { const L = M.hands.filter(h => h.hp > 0); if (!L.length) break; r.back = L.reduce((a, h) => (Math.abs(h.y - r.y) < Math.abs(a.y - r.y) ? h : a)); q.hit = 1; Sfx.play('rpSmash'); FX.hit(this.wx(st, r.x), r.y, { k: 0.8, col: '#ffb35a', dir: 0 }); FX.word('RETURN TO ROBO!', this.wx(st, r.x + 90), r.y - 46, '#ffd447', 22); rumble(q.k, 0.5, 0.5, 140); hitStop(0.05); break; } }
      r.x += r.vx * dt; r.y += r.vy * dt; if (!r.back && r.x < 34) { r.gone = true; FX.boom(this.wx(st, 40), r.y, 1); this.missed(st, { x: 30, y: r.y }); if (st.ph !== 'mega') break; }
    } M.rock = M.rock.filter(r => !r.gone);
  },
  crack(st, h, d) {
    if (h.hp <= 0) return; h.hp -= d; h.hit = 1; st.mega.hitT = 1; const x = this.wx(st, h.x + 40); Sfx.play('rpCrack'); FX.shards(x, h.y, 6 + d * 3, ['#8a9a98', '#5d6a6c', '#e0b040'], 320); if (h.hp > 0) return;
    h.hp = 0; h.dead = 0.001; st.mega.roar = 1; Sfx.play('rpBoom'); FX.boom(x, h.y, 1.7); FX.shards(x, h.y, 40, ['#8a9a98', '#5d6a6c', '#a8483a', '#e0b040'], 620); Lumen.flash('#ffe9c0', 0.6); fxShake(0.6); hitStop(0.1); FX.word('CRASH!', x, h.y - 60, '#ffd447', 34); Cam.kick(-8, 0);
  },
  megaBall(st, b, px) {
    const M = st.mega, r = RP.r; if (b.x < 34) { this.missed(st, b); return true; }
    for (const h of M.hands) if (h.hp > 0 && b.vx > 0 && b.x + r >= h.x && px + r < h.x + 24 && Math.abs(b.y - h.y) <= h.h / 2 + r * 0.7) {
      const d = b.gold ? 4 : b.hot ? 2 : 1; b.x = h.x - r - 1; this.crack(st, h, d); b.first = true; this.megaBack(st, b); FX.word(d > 1 ? '-' + d : '-1', this.wx(st, h.x), h.y - 84, '#ffd447', 16 + d * 3); return false; }
    if (b.x > 772 && b.vx > 0) { b.x = 771; const L = M.hands.filter(h => h.hp > 0); FX.hit(this.wx(st, b.x), b.y, { k: 0.9, col: '#ffd447' }); FX.word('DONK!', this.wx(st, 760), b.y - 40, '#ffd447', 24); M.roar = 0.5; for (const h of L) this.crack(st, h, b.gold ? 2 : 1); this.megaBack(st, b); }
    return false;
  },
  megaBack(st, b) { b.hot = 0; b.gold = 0; b.red = 0; b.cv = 0; b.still = 0; b.sp = Math.min(RP.vmax, Math.max(RP.v0, b.sp * RP.up)); b.id = Math.random(); st.rally++; const y = RP.top + 30 + Math.random() * (RP.bot - RP.top - 60), a = clamp(Math.atan2(y - b.y, b.x - RP.face), -0.8, 0.8), s = this.speed(b); b.vx = -Math.cos(a) * s; b.vy = Math.sin(a) * s; Sfx.play('rpRobo'); },
};
RP.step0 = () => 4960 + RP.robo;

for (const h of ['backdrop', 'back', 'draw', 'drawTop', 'hud']) MODES.robopong[h] = function () { return Quill.bare(() => RPart[h](G.mst)); };
