/* Pip & Bo - 7-2 Seesaw Climb (rebuilt Dec 2026): up a bell tower and over the roofs, always with a seesaw under you.
   1 The Castle Wall     one stands on the low end, the other jumps on the high end: BOING. Up there a lever drops a sandbag
                         on the seesaw for the one who stayed behind.
   2 The Clockwork       the clock's hammer hits a seesaw on every beat, the pendulum carries you over, a chain of pans lifts
                         you to the jump-off for a big launch past the clock's face.
   3 The Bell Hall       keep bouncing each other: every landing throws the other one higher, up to six bells. Then the
                         great bell breaks loose, hits the seesaw and shoots both of you out through the roof.
   4 Run!                the tower comes down behind you. Planks tip over chimneys, a grumpy gargoyle throws you over a gap.
   5 The Seesaw Sled     the third plank breaks off, chimney and all, and slides down a long, long roof with both of you on it:
                         both at the back lifts the nose over the chimney pots, both at the front ducks under the footbridges
                         (and the bridge smacks the tail down behind you: BOING). SEESAW.ride and sledStep().
   6 The Leap            the sled hits the last tower's wall and throws you off, down into the hay.
   A seesaw is a "beam" here: SEESAW_beam() below, surface = seesawSurf(b, x). Its movers follow the players, one each. */
'use strict';

const SEESAW = {
  gy: 90 * T, big: 1.16, // (a SUPER launch goes this much higher)
  slabs: [               // what comes down in the chase: roofs in columns two tiles wide. x0, x1 (tiles), top row, rows deep
    { x0: 26, x1: 38, y: 12, h: 2, k: 'hall' }, { x0: 48, x1: 63, y: 12, h: 2, k: 'hall2' }, { x0: 72, x1: 83, y: 14, h: 18, k: 'red' },
    { x0: 91, x1: 102, y: 16, h: 16, k: 'blue' }, { x0: 112, x1: 123, y: 17, h: 15, k: 'red2' }, { x0: 271, x1: 277, y: 42, h: 13, k: 'last', stay: true },
  ],
  spots: [[50, 12], [73, 14], [92, 16], [113, 17], [271.6, 42]],   // where a fall in the chase puts you back
  E: 139,                // (so many columns the last tower and the square stand further along than the roofs would need)
  hay: { x: 282.6 * T, w: 200, top: 90 * T - 62 },
  // the sled's ride: the long roof as [x, y, slope] points, the streets it flies over, and what is in the way.
  // 'pot': the nose must be up. 'duck': the nose must be down
  ride: {
    x0: 3780, x1: 8130, up: 50, wall: 8290,
    pts: [[3780, 552, 0], [3900, 556, 0.05], [4250, 596, 0.16], [4800, 682, 0.15], [5200, 742, 0.1], [5330, 750, 0], [5430, 764, 0.25], [5570, 816, 0.42], [5720, 862, 0.18], [6300, 930, 0.1], [6800, 975, 0.08], [7100, 990, 0], [7200, 982, -0.12], [7330, 1004, 0.42], [7500, 1100, 0.7], [7700, 1222, 0.45], [7860, 1260, 0.02], [8130, 1260, 0], [8400, 1260, 0]],
    gaps: [[5330, 5550], [7210, 7390]],
    way: [['pot', 4460], ['duck', 5060], ['pot', 5880], ['duck', 6420], ['pot', 7010]],
  },
};
const SEESAW_LAND = Land.make(297, 100, m => {
  // 1 the courtyard and the wall
  m.ground(0, 20, 90); m.put(1, 89, '1'); m.put(3, 89, '2'); m.fill(6, 88, 4, 2, '%'); m.fill(7, 85, 4, 1, '=');
  m.ground(21, 27, 80);
  // the tower: walls, floors, ledges
  m.ground(28, 63, 80); m.fill(26, 14, 2, 62); m.fill(62, 14, 2, 66); m.wall(26, 14, 38, 66, 'b');
  for (const [x, y, w, h] of [[30, 30, 2, 5], [57, 26, 2, 5], [30, 20, 2, 4], [58, 18, 2, 4], [31, 64, 3, 5], [30, 52, 2, 4]]) m.open(x, y, w, h);
  m.fill(39, 71, 5, 2); m.fill(54, 71, 8, 2); m.fill(35, 60, 22, 2); m.fill(53, 53, 4, 1); m.fill(28, 47, 13, 2);
  m.fill(31, 44, 4, 1, '='); m.fill(28, 42, 3, 1, '=');
  // 3 the bell hall
  m.fill(33, 40, 29, 2); m.fill(34, 38, 2, 2); m.fill(36, 36, 4, 4);
  // 4 the roofs ('%': painted here, and they fall)
  for (const s of SEESAW.slabs) { m.fill(s.x0, s.y, s.x1 - s.x0 + 1, s.h, '%'); if (s.h > 2) m.ground(s.x0, s.x1, s.y + s.h); }
  m.fill(101, 13, 2, 3, '%');
  m.ground(278, 296, 90);
});

(() => {
  const LV = LEVELS.find(l => l.name === 'Seesaw Climb');
  Object.assign(LV, SEESAW_LAND, {
    mode: 'seesaw', big: true, respawn: 'safe', recordName: 'Seesaw Climb 2', switches: {},
    cam: { zoom: 1.35, min: 0.72, look: 100, pad: [160, 105], y: 0.6 },
    loadScene: 'castledusk', theme: { scene: 'castledusk', terrain: { base: 'castle', cut: 'masonry', pure: true, cutting: { row: 21, plain: true, gone: 0, weeds: 0.05, moss: '#66753f' }, walls: { castle: { cut: 'masonry', pure: true, cutting: { row: 25, gone: 0, weeds: 0.012, moss: '#55613a' }, col: '#a3917a', col2: '#85745f', deep: '#2c2226', stone: '#b9a68a' } }, col: '#a3937b', col2: '#85755f', deep: '#33282a', stone: '#c4b394', grass: '#cbbb99', grass2: '#8d7b5f', under: '' }, look: { sun: [300, 330], sunCol: '#ffc987', lightTint: '#ffe0b4', shadowTint: '#33222e', rays: 0.3 } },
    tip: 'Jump on the high end to send your partner flying!',
    howTo: ['One stands on the low end, the other jumps on the high end.', 'Jump at the moment of the BOING to fly even higher.', 'On the sliding plank: both to the back to hop, both to the front to duck.'],
    signs: [
      { x: 19.9 * T, y: 90 * T, text: 'Stand\nhere', post: true, size: 16 },
      { x: 39.6 * T, y: 80 * T, text: 'Hop on for\nthe hammer', post: true, size: 16 },
      { x: 58.6 * T, y: 40 * T, text: 'Ring all six!', post: true, size: 17 },
      { x: 273.6 * T, y: 42 * T, text: 'Hay below.\nLeap!', post: true, size: 18 },
    ],
  });
})();

Object.assign(Sfx.extra, {
  seesawBoing(k) { k = k || 1; this.tone(150 * k, 0.34, 'sine', 0.11, 620 * k); this.tone(300 * k, 0.22, 'triangle', 0.05, 900 * k); this.noise(0.09, { f: 900, to: 300, vol: 0.1 }); },
  seesawThud() { this.tone(90, 0.16, 'sine', 0.12, 45); this.noise(0.1, { f: 500, to: 160, vol: 0.1 }); },
  seesawTick() { this.tone(1500, 0.03, 'square', 0.016, 1100); }, seesawTock() { this.tone(980, 0.04, 'square', 0.018, 700); },
  seesawLever() { this.tone(300, 0.07, 'square', 0.04, 180); this.tone(520, 0.1, 'triangle', 0.05, 780, 0.07); },
  seesawBell(k) { const f = 440 * (k || 1); [1, 2.01, 2.76, 5.4].forEach((m, i) => this.tone(f * m, 1.5 / (1 + i * 0.7), 'sine', 0.085 / (1 + i))); },
  seesawGong() { [1, 1.5, 2.02, 2.7, 4.1].forEach((m, i) => this.tone(98 * m, 2.6 / (1 + i * 0.4), 'sine', 0.13 / (1 + i * 0.6))); this.noise(0.5, { f: 1200, to: 120, vol: 0.16 }); },
  seesawCrack() { this.noise(0.14, { f: 2200, to: 400, vol: 0.12 }); this.tone(220, 0.1, 'square', 0.04, 80); },
  seesawRumble() { this.noise(0.6, { f: 220, to: 70, vol: 0.11 }); },
  seesawGlass() { for (let i = 0; i < 6; i++) this.tone(1500 + Math.random() * 2400, 0.16, 'triangle', 0.035, 900, i * 0.035); this.noise(0.3, { f: 5200, to: 2200, vol: 0.09 }); },
  seesawSlide(k) { this.noise(0.24, { f: 1500 * (k || 1), to: 700 * (k || 1), vol: 0.045 }); },
  seesawSnort() { this.tone(140, 0.2, 'sawtooth', 0.04, 90); this.noise(0.16, { f: 700, to: 300, vol: 0.05 }); },
});

const seesawCx = p => p.x + p.w / 2, seesawFeet = p => p.y + p.h;
// the beam's top at x
const seesawSurf = (b, x) => b.y + (b.t * b.rise + (b.tan || 0) * b.half) * clamp((x - b.x) / b.half, -1, 1);
// the long roof the sled slides down
const seesawRoof = x => { const P = SEESAW.ride.pts; if (x <= P[0][0]) return P[0][1]; let i = 1; while (i < P.length - 1 && x > P[i][0]) i++; const [x0, y0, a] = P[i - 1], [x1, y1, b] = P[i], h = x1 - x0, u = Math.min(1, (x - x0) / h); return y0 + u * h * a + u * u * (3 * (y1 - y0) - h * (2 * a + b)) + u * u * u * (2 * (y0 - y1) + h * (a + b)); };
const seesawGap = x => SEESAW.ride.gaps.some(g => x > g[0] && x < g[1]);
// o: x, fl (the floor under it), half (half its length), home (-1: its left end rests low), H (px above the floor a launch
// goes), kick (sideways speed of a launch), chain (every landing throws higher), plank (a bridge: no launches)
function seesawBeam(st, o) {
  const b = Object.assign({ rise: 24, stand: 28, t: o.home, on: [false, false], idle: 9, slam: null, last: 0, lastT: -9, wob: 0, dead: false, fy: 0, fv: 0, fa: 0 }, o);
  if (b.y === undefined) b.y = b.fl - b.stand;
  b.m = [0, 1].map(() => Movers.add({ kind: 'beam', b, x: 0, y: b.y, w: 30, h: 8, off: true })); st.beams.push(b); return b;
}

MODES.seesaw = {
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump', bo: '<kbd>←</kbd><kbd>→</kbd> move <kbd>↑</kbd> jump' },
  medals: { bronze: 'Both land in the hay', goals: [{ key: 'time', gold: 125, silver: 195 }, { key: 'gems', gold: 38, silver: 24, more: true, word: 'gem' }, { key: 'falls', gold: 3, silver: 8, word: 'fall' }] },
  medalValues() { return { gems: Pickups.got }; },
  stats() { const st = G.mst; return [['Gems', Pickups.got + ' of ' + Pickups.total], ['Super launches', String(st.supers)], ['Highest flight', Math.round(st.best / T) + ' m'], ['Bumps on the sled', String(st.bumps)]]; },

  setup(st) {
    const gy = SEESAW.gy;
    Object.assign(st, { part: 0, beams: [], vyWas: [0, 0], jp: [9, 9], late: [null, null], fly: [null, null], kick: [0, 0], supers: 0, best: 0, tick: 0, inn: 0, chase: null, front: 0, leap: [false, false], hayT: 0, done: 0, bells: [], ang: 0, bumps: 0, tumble: [0, 0], warm: 0 });
    st.b1 = seesawBeam(st, { x: 15.5 * T, fl: gy, half: 92, home: 1, H: 365 });
    st.b2 = seesawBeam(st, { x: 33 * T, fl: 80 * T, half: 96, home: 1, H: 338 });
    st.b3 = seesawBeam(st, { x: 46.5 * T, fl: 60 * T, half: 106, home: -1, H: 448 });
    st.b4 = seesawBeam(st, { x: 48 * T, fl: 40 * T, half: 140, home: 1, rise: 30, stand: 34, H: 190, chain: true });
    st.p1 = seesawBeam(st, { x: 1920 + 135, y: 346, half: 126, home: -1, rise: 22, plank: true }); st.p2 = seesawBeam(st, { x: 2520 + 105, y: 406, half: 126, home: -1, rise: 22, plank: true });
    st.b5 = seesawBeam(st, { x: 97.5 * T, fl: 16 * T, half: 76, home: -1, rise: 22, stand: 26, H: 305, kick: 535 });
    st.p3 = seesawBeam(st, { x: 3720 + 135, y: 496, half: 126, home: -1, rise: 22, plank: true, sled: true });
    // the sled: 'wait' (still a plank on its chimney), 'crack', 'go', 'end'
    const R = SEESAW.ride; st.sl = { state: 'wait', t: 0, v: 0, hop: 0, hd: 1, wait: 0, spark: 0, way: R.way.map(([k, x]) => ({ k, x, y: seesawRoof(x), done: 0, t: 0 })), bits: [] };
    for (let x = R.x0, i = 0; x < R.x1; x += 120, i++) st.sl.bits.push({ i, x, state: 'ok', t: 0, y: 0, v: 0, a: 0, va: 0 });
    // sandbag and clock weight, each let go by a lever up where the first one lands
    const wt = (kind, b, s, y0, lx, ly, bot) => ({ kind, b, s, x: b.x + s * (b.half - 16), y0, y: y0, v: 0, state: 'up', t: 0, bot, lever: { x: lx, y: ly, on: false, a: 0 }, wait: 0 });
    st.wts = [wt('sack', st.b1, -1, 80 * T - 70, 23.2 * T, 80 * T, 64), wt('weight', st.b3, 1, 43.4 * T, 37 * T, 47 * T, 84)];
    st.ham = { b: st.b2, s: -1, t: 0, P: 2.6, a: 0 };
    st.pend = Movers.add({ kind: 'bob', x: 47 * T, y: 72 * T, w: 96, h: 12 }); st.pans = [0, 1, 2, 3].map(i => Movers.add({ kind: 'pan', i, x: 1739, y: 60 * T, w: 108, h: 12 }));
    this.works(st, 0);
    st.bells = [[1560, 985], [1318, 900], [1560, 818], [1318, 735], [1560, 650], [1318, 570]].map(([x, y], i) => ({ x, y, i, rung: false, a: 0, v: 0 }));
    st.gb = { x: 48 * T, y: 14.6 * T, a: 0, v: 0, state: 'hang', t: 0, rot: 0 };
    st.sky = Movers.add({ kind: 'sky', x: 39 * T, y: 12 * T, w: 9 * T, h: 12 }); st.hay = Movers.add({ kind: 'hay', x: SEESAW.hay.x, y: SEESAW.hay.top, w: SEESAW.hay.w, h: 20 });
    st.garg = { x: 3060, y: 390, state: 'sit', t: 0, a: 0 };
    st.cols = []; for (const s of SEESAW.slabs) for (let x = s.x0; x <= s.x1; x += 2) st.cols.push({ s, x, w: Math.min(2, s.x1 - x + 1), state: 'ok', t: 0, y: 0, v: 0, a: 0 });
    // gems: up every flight, and a line to steer down the leap
    const A = (n, x0, y0, x1, y1, up) => Pickups.line('gem', n, x0 * T, y0 * T, x1 * T, y1 * T, up || 0);
    A(1, 8.6, 84.2, 8.6, 84.2); A(3, 18.6, 86, 19.4, 80.6); A(2, 24.6, 79, 25.8, 79); A(3, 36.2, 77.5, 37, 71.5); A(3, 47, 69.6, 51, 69.6, 26); A(2, 59.4, 66.5, 59.4, 57.5); A(3, 43, 56, 41.6, 48.6);
    A(1, 43.7, 21.4, 43.7, 21.4); A(1, 52.3, 21.4, 52.3, 21.4); A(3, 43.8, 19, 43.8, 13.6); A(3, 66.2, 9.8, 70.6, 10.4, 30); A(3, 85.5, 11.8, 89.8, 12.6, 30); A(4, 99.4, 8.6, 109, 9.4, 80); A(3, 126, 14.6, 130.4, 15.6, 30); A(9, 279.8, 48, 286, 80);
    for (const [x, y] of [[5210, 594], [5250, 526], [5294, 526], [5330, 610], [6570, 818], [6612, 748], [6660, 732], [6704, 806]]) Pickups.add('gem', x, y); A(3, 180, 21.8, 184.6, 23.6, 30); A(4, 241.4, 28.8, 248, 32, 24);
    this.dress(gy);
  },

  // ---------- launches
  land(st, b, p, k, v) {
    const u = (seesawCx(p) - b.x) / b.half, s = Math.sign(u), fell = st.fly[k]; if (Math.abs(u) < 0.2 || b.t * s > 0.35 || v < 230 || b.slam) return;
    const strong = v >= 580 || !!fell, now = G.time; let H = strong ? b.H : 90;
    if (b.plank) H = 0; else if (b.chain) { // (a chain that broke off goes on near the next bell: the plank has warmed up)
      const warm = b.H + 68 * st.bells.filter(q => q.rung).length; H = strong ? Math.min(620, fell && now - b.lastT < 4 ? Math.max(b.last + 86, warm) : warm) : 90;
    }
    b.slam = { s, H, by: p, strong }; if (!b.plank) { FX.hit(seesawCx(p), seesawFeet(p), { k: strong ? 0.7 : 0.3, col: '#ffe0a0', dir: 1.57 }); Sfx.play('seesawThud'); if (!strong) FX.word('Higher!', seesawCx(p), p.y - 26, PCOL[k], 17); }
  },
  fire(st, b, q) {
    b.wob = 1; if (!q.H) return;
    for (const p of G.players) {
      const u = (seesawCx(p) - b.x) / b.half, k = p.id; if (!p.alive || p === q.by || u * -q.s < 0.12 || u * -q.s > 1.12 || seesawFeet(p) > b.fl + 6 || seesawFeet(p) < b.fl - 130 || (!b.on[k] && p.vy > 260)) continue;
      const sup = q.H > 100 && st.jp[k] < 0.17, H = q.H * (sup ? SEESAW.big : 1); this.launch(st, p, b.fl - H, b.kick || 0); if (q.H > 100) { b.last = q.H; b.lastT = G.time; }
      if (sup) this.sup(st, p); else if (q.H > 100) st.late[k] = { t: 0.16, H: q.H };
      Sfx.play('seesawBoing', clamp(0.7 + q.H / 420, 0.7, 2)); FX.ring(seesawCx(p), seesawFeet(p), 40, '#ffe9b0', 5); FX.dust(seesawCx(p), b.fl, 0, 8);
    }
  },
  sup(st, p) { st.supers++; if (!(G.time - st.supT < 0.2)) FX.word('SUPER!', seesawCx(p), p.y - 24, '#ffd447', 24); st.supT = G.time; FX.sparks(seesawCx(p), seesawFeet(p), 18, '#ffe08a', -1.57, 0.6, 420); Sfx.play('coin'); },
  launch(st, p, apexY, kick) {
    const h = Math.max(24, seesawFeet(p) - apexY); p.vy = -Math.sqrt(2 * PHYS.g * h); p.jumping = false; p.grounded = false; p.onMover = null; p.coyote = 0; p.jumpBuf = 0; p.offT = 0.1; p.sx = 0.7; p.sy = 1.4;
    st.kick[p.id] = kick; if (kick) p.vx = kick; st.fly[p.id] = { t: 0, y0: seesawFeet(p) }; rumble(p.id, 0.5, 0.6, 160);
  },

  // the machines: hammer, pendulum, pans
  works(st, dt) {
    const h = st.ham, t0 = h.t % h.P; h.t += dt; const u = h.t % h.P, near = G.players.some(p => p.alive && p.x > 27 * T && p.x < 63 * T && p.y > 42 * T);
    // it lifts slowly and drops fast
    h.a = u < h.P - 0.16 ? 1.05 * Math.min(1, u / (h.P * 0.62)) : 1.05 * (1 - Math.pow((u - h.P + 0.16) / 0.16, 2));
    if (dt && u < t0) { h.hit = true; if (near) { Sfx.play('seesawThud'); FX.dust(h.b.x + h.s * h.b.half, h.b.fl - 20, 0, 5); fxShake(0.1); } if (h.b.t * h.s < 0.35 && !h.b.slam) h.b.slam = { s: h.s, H: h.b.H, by: null, strong: true }; }
    if (dt && near && Math.floor(h.t / 0.65) !== Math.floor((h.t - dt) / 0.65)) Sfx.play(Math.floor(h.t / 0.65) & 1 ? 'seesawTick' : 'seesawTock');
    st.pa = Math.sin(h.t * 1.42) * 0.5; Movers.to(st.pend, 49 * T + Math.sin(st.pa) * 252 - 48, 62.4 * T + Math.cos(st.pa) * 280);
    const y0 = 71.4 * T, span = 630, d = span / 4; for (const m of st.pans) { const y = y0 - ((h.t * 80 + m.i * d) % span), wrap = y > m.y + 100; if (wrap) { m.off = true; for (const p of G.players) if (p.onMover === m) p.onMover = null; } Movers.to(m, m.x, y); m.off = m.y < 50.6 * T || m.y > y0 - 2; }
  },
  beamPre(st, b, dt) {
    const ps = G.players;
    if (b.dead) { for (const m of b.m) m.off = true; b.fv += 1300 * dt; b.fy += b.fv * dt; b.fa += b.fr * dt; return; }
    const any = b.on[0] || b.on[1]; b.idle = any ? 0 : b.idle + dt; b.wob = Math.max(0, b.wob - dt * 2.4);
    if (b.slam) { b.t = approach(b.t, b.slam.s, dt / 0.036); if (b.t === b.slam.s) { const q = b.slam; b.slam = null; this.move(b, ps); this.fire(st, b, q); return; } }
    else if (any) { let load = 0; ps.forEach((p, k) => { if (b.on[k]) load += clamp((seesawCx(p) - b.x) / b.half, -1, 1); }); if (Math.abs(load) > 0.06) b.t = approach(b.t, clamp(load * 2.2, -1, 1), dt * (b.plank ? 4.2 : 2.8)); else if (!b.plank && b.on[0] && b.on[1]) b.t = approach(b.t, 0, dt * 0.8); } // (two of the same weight: it comes level)
   
    else if (b.idle > 0.9) b.t = approach(b.t, b.home, dt * 1.7);
    this.move(b, ps);
  },
  move(b, ps) {
    ps.forEach((p, k) => {
      const m = b.m[k], cx = seesawCx(p), off = !p.alive || Math.abs(cx - b.x) > b.half + 7; if (off) { m.off = true; return; }
      const y = seesawSurf(b, cx), f = seesawFeet(p); m.off = false; m.x = cx - 15;
      if (p.onMover === m) Movers.to(m, m.x, y);
      else {
        m.y = y; const up = f - y;
        if (b.sled && !p.grounded) { const was = b.rel ? b.rel[k] : -1; if (was <= 1 && up > 0 && up < 26 && p.vy > (b.vy || 0) - 40) p.y = y - p.h - 0.2; } if (p.grounded && !b.on[k] && up > 0 && up <= 12.5 && p.vy >= 0) { p.y = y - p.h; p.onMover = m; b.on[k] = true; }
      }
    });
    if (b.sled) b.rel = ps.map(p => seesawFeet(p) - seesawSurf(b, seesawCx(p)));
  },
  wtStep(st, w, dt) {
    const b = w.b, L = w.lever, ps = G.players; L.a = approach(L.a, L.on ? 1 : 0, dt * 6);
    if (!L.on) for (const p of ps) if (p.alive && Math.abs(seesawCx(p) - L.x) < 20 && Math.abs(seesawFeet(p) - L.y) < 30) { L.on = true; Sfx.play('seesawLever'); FX.sparks(L.x, L.y - 26, 10, '#ffe08a'); FX.word('Clank!', L.x, L.y - 50, '#ffe9b0', 18); }
    const low = ps.some((p, k) => b.on[k] && (seesawCx(p) - b.x) * -w.s > b.half * 0.3), high = ps.some((p, k) => b.on[k] && (seesawCx(p) - b.x) * w.s > 0);
    if (w.state === 'up') { w.wait = L.on && low && !high && b.t * w.s < -0.5 && ps.some(p => p.alive && seesawFeet(p) < b.fl - 200) ? w.wait + dt : 0; if (w.wait > 0.45) { w.state = 'fall'; w.v = 0; Sfx.play('whoosh'); } }
    else if (w.state === 'fall') { w.v += 1900 * dt; w.y += w.v * dt; if (w.y + w.bot >= seesawSurf(b, w.x)) { w.state = 'down'; w.t = 0; b.slam = { s: w.s, H: b.H, by: null, strong: true }; FX.hit(w.x, w.y + w.bot, { k: 1.1, col: '#ffe0a0' }); FX.dust(w.x, b.fl, 0, 14); Sfx.play('seesawThud'); } }
    else if (w.state === 'down') { w.t += dt; w.y = seesawSurf(b, w.x) - w.bot; if (w.t > 0.9) w.state = 'lift'; }
    else { w.y -= 330 * dt; if (w.y <= w.y0) { w.y = w.y0; w.state = 'up'; w.wait = 0; } }
  },

  pre(dt) {
    const st = G.mst, ps = G.players; st.ang += dt;
    ps.forEach((p, k) => {
      st.vyWas[k] = p.grounded ? 0 : p.vy; st.jp[k] = p.pendingJump ? 0 : st.jp[k] + dt; const q = st.late[k];
      if (q) { q.t -= dt; if (p.pendingJump) { p.pendingJump = false; p.vy = -Math.sqrt(p.vy * p.vy + 2 * PHYS.g * q.H * (SEESAW.big - 1)); this.sup(st, p); st.late[k] = null; } else if (q.t <= 0) st.late[k] = null; }
      if (st.kick[k]) { if (p.grounded || !p.alive || p.vy > 650) st.kick[k] = 0; else if (st.gb.state === 'done' && !st.chase && p.y < 12 * T) { st.kick[k] = 0; p.vx *= 0.2; } else p.vx = st.kick[k]; }
      const f = st.fly[k]; if (f) { f.t += dt; if (p.vy < -320 && f.t < 0.9 && Math.floor(f.t * 40) !== Math.floor((f.t - dt) * 40)) FX.trail(p); }
    });
    this.works(st, dt); for (const w of st.wts) this.wtStep(st, w, dt); if (st.sl.state === 'go') this.slide(st, dt);
    for (const b of st.beams) this.beamPre(st, b, dt);
    if (st.chase) this.chaseStep(st, dt);
  },
  step(dt) {
    const st = G.mst, ps = G.players; Pickups.step();
    // who came down on a seesaw, and how hard
    for (const b of st.beams) ps.forEach((p, k) => { const on = p.alive && !!p.onMover && p.onMover.b === b; if (on && !b.on[k]) this.land(st, b, p, k, st.vyWas[k]); b.on[k] = on; });
    ps.forEach((p, k) => { const f = st.fly[k]; if (f) { st.best = Math.max(st.best, f.y0 - seesawFeet(p)); if (p.grounded && f.t > 0.1 || !p.alive) st.fly[k] = null; } p.mood = f ? 'wow' : st.leap[k] && !p.grounded ? 'scared' : st.chase === 'run' && p.alive ? 'scared' : null; });
    // bells
    for (const b of st.bells) { b.v += (-b.a * 60 - b.v * 1.2) * dt; b.a += b.v * dt; for (const p of ps) if (p.alive && Math.abs(seesawCx(p) - b.x) < 44 && Math.abs(p.y + 8 - b.y) < 32 && p.x > 30 * T && !(b.cd > 0)) { b.cd = 0.5; b.v += (p.x + 11 < b.x ? 1 : -1) * 7; Sfx.play('seesawBell', [1, 1.125, 1.25, 1.5, 1.667, 2][b.i]); FX.ring(b.x, b.y, 60, '#ffe08a', 5, 0.5); if (!b.rung) { b.rung = true; FX.sparks(b.x, b.y, 18, '#ffd447'); FX.word(['Ding!', 'Dong!', 'Ding!', 'Dong!', 'DING!', 'DONG!'][b.i], b.x, b.y - 34, '#ffd447', 24); hitStop(0.05); st.bats = 0; } } b.cd = (b.cd || 0) - dt; }
    this.greatBell(st, dt);
    if (st.bats !== undefined) st.bats += dt;
    // parts
    const far = p => p.alive ? p : null, tops = ps.filter(far), names = [['The Castle Wall', 'Jump on the high end'], ['The Clockwork', 'Everything here moves'], ['The Bell Hall', 'Bounce each other higher'], null, null];
    const zone = p => (p.x > 62 * T || p.y < 14 * T ? 3 : p.y + p.h <= 40 * T + 2 && p.x > 32 * T && p.x < 62 * T ? 2 : p.x > 25.4 * T ? 1 : 0), z = Math.max(0, ...tops.map(zone));
    if (st.part === 0 && !st.hello) { st.hello = true; HUD.chapter(...names[0]); } if (z > st.part) { st.part = z; if (names[z]) HUD.chapter(...names[z]); if (z === 1) Cam.show(28 * T, 60 * T, 34 * T, 21 * T, 1.5); if (z === 2) Cam.show(33 * T, 13 * T, 29 * T, 29 * T, 1.9); }
    // light: dusky in the tower, golden outside
    const inn = p => p.x > 27 * T && p.x < 62 * T && p.y > 13 * T && p.y < 80 * T; st.inn = approach(st.inn, tops.length && inn(tops[0]) ? 1 : 0, dt * 1.6);
    // a fast flight or a long fall: the picture keeps up
    if (tops.some(p => Math.abs(p.vy) > 640)) { const w = Cam.want(), dn = Math.max(...tops.map(p => p.vy)) > 700 ? 90 : 0; Cam.cy += (w.cy + dn - Cam.cy) * Math.min(1, dt * 11); }
    // the leap and the hay
    ps.forEach((p, k) => {
      if (!st.leap[k] && p.alive && p.x > 278 * T - 4 && !p.grounded && p.y < 60 * T) { st.leap[k] = true; Sfx.play('whoosh'); FX.word('Leap!', p.x, p.y - 26, '#ffe9b0', 24); }
      if (st.leap[k] && !p.grounded && p.vy > 500 && Math.random() < dt * 40) FX.trail(p, 'rgba(255,240,210,0.5)');
      if (p.alive && p.onMover === st.hay && !st['hay' + k]) { st['hay' + k] = true; FX.leaves(p.x, SEESAW.hay.top, 34, ['#f7dc82', '#eac25c', '#cf9d3e', '#fbe9a8']); FX.dust(p.x, SEESAW.hay.top, 0, 12, 'rgba(240,210,130,0.8)'); FX.word('FLOMP!', p.x, p.y - 26, '#ffd447', 26); fxShake(0.24); Sfx.play('seesawThud'); Sfx.play('boing'); }
      else if (p.alive && st.leap[k] && p.grounded && p.onMover !== st.hay && !st['oof' + k]) { st['oof' + k] = true; p.stun = 0.5; FX.word('Oof!', p.x, p.y - 26, '#fff', 20); fxShake(0.2); Sfx.play('stomp'); }
    });
    const inHay = p => p.alive && p.grounded && p.x + p.w > SEESAW.hay.x && p.x < SEESAW.hay.x + SEESAW.hay.w && seesawFeet(p) > SEESAW.hay.top - 90; if (ps.some(p => p.onMover === st.hay) && ps.every(inHay)) st.hayT += dt; // (one on the other's head is in the hay too)
    if (st.hayT > 0.35 && !st.done) { st.done = 0.01; Sfx.play('win'); for (let i = 0; i < 60; i++) confetti(SEESAW.hay.x + Math.random() * 200, SEESAW.hay.top - 20); Cam.punch(0.08); }
    if (st.done) { st.done += dt; ps.forEach(p => { p.mood = 'happy'; p.pose = 'cheer'; }); if (st.done > 1.5) levelClear(); }
  },

  // ---------- the great bell
  greatBell(st, dt) {
    const g = st.gb, ps = G.players, b = st.b4; g.t += dt;
    if (g.state === 'hang') { if (st.bells.every(q => q.rung)) { g.state = 'sway'; g.t = 0; Cam.show(33 * T, 13 * T, 29 * T, 33 * T, 0.8); /* (the seesaw stays clear of the words) */ HUD.say('The great bell is coming loose. Both on the same end!', 4); Sfx.play('seesawCrack'); } }
    else if (g.state === 'sway') {
      g.a = Math.sin(g.t * 3.1) * Math.min(0.42, g.t * 0.2); if (Math.floor(g.t / 1.01) !== Math.floor((g.t - dt) / 1.01)) { Sfx.play('seesawGong'); fxShake(0.14); FX.dust(g.x + (Math.random() - 0.5) * 200, g.y, 0, 6); FX.shards(g.x, g.y, 5, ['#8a5a35', '#c98b4e'], 120); }
      const on = (p, k) => b.on[k] || (b.on[1 - k] && Math.abs(p.x - ps[1 - k].x) < 30 && seesawFeet(p) > ps[1 - k].y - 60), side = s => ps.every((p, k) => p.alive && on(p, k) && (seesawCx(p) - b.x) * s > b.half * 0.25), s = side(-1) ? -1 : side(1) ? 1 : 0; g.both = s ? (g.both || 0) + dt : Math.max(0, (g.both || 0) - dt * 1.5); // (on the other's head, or hopping there, is on this end too)
     
      if (g.both > 0.45 && g.t > 1.2) { g.state = 'fall'; g.side = -s; g.v = 0; g.t = 0; g.x0 = g.x; Sfx.play('seesawCrack'); FX.shards(g.x, g.y, 18, ['#8a5a35', '#c98b4e', '#d9c39a'], 260); fxShake(0.3); Cam.show(33 * T, 13 * T, 29 * T, 33 * T, 0.75); }
    } else if (g.state === 'fall') {
      g.v += 1700 * dt; g.y += g.v * dt; g.x = g.x0 + g.side * (b.half - 26) * Math.min(1, g.t / 0.7); g.a = approach(g.a, 0, dt); ps.forEach(p => { p.vx = 0; p.gaze = [0, -1]; });
      if (g.y + 186 >= b.fl - 52) { g.state = 'done'; g.t = 0; b.t = g.side; b.slam = null; this.move(b, ps); FX.boom(g.x, b.fl - 20, 1.3); FX.shards(g.x, b.fl, 30, ['#a79fae', '#756b83', '#c98b4e'], 520); hitStop(0.12); Sfx.play('seesawGong'); Sfx.play('seesawBoing', 0.6); fxShake(0.6); G.level.key = null; this.shoot(st, b, ps); st.shot = 0.001; }
    } else if (g.state === 'done') {
      // (whoever is still down here: the bell rocks on the plank and throws once more)
      const left = ps.filter(p => p.alive && p.grounded && p.y > 14 * T && seesawFeet(p) < 42 * T && p.x > 32 * T && p.x < 62 * T); g.miss = left.length && g.t > 1 ? (g.miss || 0) + dt : 0;
      if (g.miss > 0.7) { g.miss = 0; b.wob = 1; fxShake(0.4); Sfx.play('seesawGong'); Sfx.play('seesawBoing', 0.6); FX.dust(g.x, b.fl, 0, 12); this.shoot(st, b, left); }
      g.y = Math.min(b.fl - 176, g.y + 200 * dt); g.rot = approach(g.rot, g.side * 0.2, dt * 2);
      if (!st.glass && ps.some(p => p.y < 13 * T)) { st.glass = true; Sfx.play('seesawGlass'); FX.flash(43 * T, 12 * T, 160, '#fff6d8', 0.2); FX.shards(42 * T, 12 * T, 34, ['#ff9d8a', '#ffe08a', '#9fd0ff', '#c9f0b0', '#ffffff'], 620); FX.shards(45 * T, 12 * T, 30, ['#ff9d8a', '#ffe08a', '#9fd0ff', '#ffffff'], 520); fxShake(0.35); hitStop(0.05); }
      if (st.glass && !st.chase && g.t > 1.5) { st.chase = 'run'; st.front = 24 * T; HUD.chapter('Run!', 'The tower is coming down'); Sfx.play('seesawRumble'); }
    }
  },

  // the great bell shoots them out through the roof: side by side, so nobody bumps their head on the other one's feet
  shoot(st, b, who) {
    const [p, q] = who; if (q && Math.abs(p.x - q.x) < 26) { const m = clamp((p.x + q.x) / 2, b.x - b.half + 4, b.x + b.half - 26), l = p.x <= q.x ? p : q, r = l === p ? q : p; l.x = m - 13; r.x = m + 13; l.y = r.y = Math.max(l.y, r.y) - 1; }
    // (from the right end the way out through the glass is up and to the left)
    who.forEach(p => { this.launch(st, p, 7.6 * T + p.id * 14, seesawCx(p) > 47.6 * T ? (46 * T - seesawCx(p)) / 0.58 : 0); });
  },

  // ---------- the chase over the roofs
  chaseStep(st, dt) {
    const ps = G.players, last = Math.min(...ps.map(p => (p.alive ? p.x : G.spawnPts[p.id].x))), sl = st.sl, end = sl.state === 'wait' || sl.state === 'crack' ? 122 * T : SEESAW.ride.x1;
    if (st.chase === 'run') {
      const gap = last - st.front; st.front = sl.state === 'go' ? Math.max(st.front, approach(st.front, st.p3.x - 430, 560 * dt)) : Math.min(end, st.front + clamp(80 + gap * 0.3, 90, sl.state === 'end' ? 420 : 216) * dt); if (st.front >= SEESAW.ride.x1 && ps.every(p => p.x > 270 * T)) st.chase = 'over';
      st.rum = (st.rum || 0) - dt; if (st.rum <= 0) { st.rum = 0.5; Sfx.play('seesawRumble'); } if (gap < 620) fxShake(0.05);
    }
    for (const c of st.cols) {
      const x = c.x * T, mid = x + c.w * 15;
      if (c.state === 'ok') { if (!c.s.stay && st.front > x - 10) { c.state = 'shake'; c.t = 0; FX.dust(mid, c.s.y * T, 0, 5, 'rgba(200,180,190,0.8)'); } }
      else if (c.state === 'shake') { c.t += dt; if (c.t > 0.3) { c.state = 'fall'; c.v = 40; c.va = (hash(c.x, 5) % 100 - 50) * 0.012; this.tiles(c, false); Sfx.play('seesawCrack'); FX.shards(mid, c.s.y * T + 10, 9, ['#c4553f', '#a297ab', '#756b83', '#e8935a'], 340); FX.smoke(mid, c.s.y * T + 30, 7, 'rgba(190,170,186,0.7)', 16); fxShake(0.16); } }
      else if (c.state === 'fall' && c.y < 1500) { c.v += 1300 * dt; c.y += c.v * dt; c.a += c.va * dt; }
    }
    for (const b of [st.p1, st.p2, st.b5]) if (!b.dead && st.front > b.x) { b.dead = true; b.fy = 0; b.fv = 0; b.fa = 0; b.fr = -0.8; Sfx.play('seesawCrack'); FX.shards(b.x, b.y, 14, ['#c98b4e', '#8a5a35'], 320); }
    if (st.front > 42 * T && !st.sky.off) { st.sky.off = true; FX.shards(43 * T, 12 * T, 12, ['#4a3a52'], 300); }
    if (st.front > 101 * T && !st.stackDown) { st.stackDown = true; this.stack(false); FX.shards(3060, 430, 20, ['#b3786a', '#d39a86'], 340); }
    // one is down in the square, the other still up on the roofs: the picture goes with the one who is running (and pulls nobody along)
    for (const p of ps) { const o = ps[1 - p.id]; if (p.alive && o.alive && o.x > 278 * T && o.x - p.x > 900) { const v = 34 * T; Cam.show(p.x - v * 0.42, seesawFeet(p) - 11.5 * T, v, v * H / W, 0.25); } }
    // too deep to come back up
    for (const p of ps) if (p.alive && p.x > 25 * T && p.x < 278 * T - 4 && seesawFeet(p) > (p.x > 3860 ? seesawRoof(p.x) + 330 : (p.x > 64 * T ? 29 : 22) * T)) kill(p);
    this.sledStep(st, dt);
    // the gargoyle who hates being looked at
    const g = st.garg, b = st.b5; g.t += dt;
    if (g.state === 'sit') { const on = ps.filter((p, k) => b.on[k] && seesawCx(p) < b.x + 12), o = ps.filter(p => p.alive && Math.abs(p.x - b.x) < 420); st.gw = on.length ? (st.gw || 0) + dt : 0; if (st.gw > (on.length === 2 ? 0.16 : o.length === 2 ? 1.1 : 0.35)) { g.state = 'jump'; g.t = 0; Sfx.play('seesawSnort'); } }
    else if (g.state === 'jump') { const u = g.t / 0.4; g.x = 3060 - 66 * u; g.y = 390 - Math.sin(u * 1.9) * 52 + u * u * 84; g.a = -u * 0.5; if (u >= 1) { g.state = 'down'; g.t = 0; g.a = 0; if (!b.dead) { b.slam = { s: 1, H: b.H, by: null, strong: true }; FX.hit(g.x, g.y, { k: 1.2, col: '#ffe0a0' }); fxShake(0.26); Sfx.play('seesawThud'); } } }
    else if (g.state === 'down') { g.x = b.x + b.half - 12; g.y = seesawSurf(b, g.x); if (g.t > 0.55) { g.state = 'back'; g.t = 0; } }
    else { const u = Math.min(1, g.t / 0.45); g.x = b.x + b.half - 12 + (3060 - b.x - b.half + 12) * u; g.y = 480 - 90 * u - Math.sin(u * 3.14) * 40; if (u >= 1) { g.state = 'sit'; g.t = 0; st.gw = 0; } }
  },
  // ---------- the seesaw sled
  // before the heroes move: the sled goes on along the roof and takes everybody with it, also those in the air
  slide(st, dt) {
    const b = st.p3, sl = st.sl, R = SEESAW.ride, x0 = b.x, y0 = b.y; sl.t += dt;
    const u = clamp((b.x - 3855) / 3300, 0, 1), th = Slope.slope(seesawRoof, b.x, 20), want = 300 + 120 * u + Math.max(0, th) * 330;
    sl.v = approach(sl.v, want, dt * (sl.v < want ? 420 : 160)); b.x += sl.v * dt;
    if (sl.hop > 0) { sl.hop = Math.max(0, sl.hop - dt / sl.hd); if (!sl.hop) { FX.dust(b.x, seesawRoof(b.x), 0, 9); FX.shards(b.x, seesawRoof(b.x) - 4, 6, ['#c4553f', '#e8935a'], 260); Sfx.play('seesawThud'); fxShake(0.14); } }
    b.y = seesawRoof(b.x) - R.up - 84 * Math.sin((1 - sl.hop) * Math.PI) * (sl.hop > 0 ? 1 : 0); b.tan = approach(b.tan || 0, Math.tan(th), dt * 2.4); b.vy = (b.y - y0) / dt; b.fl = b.y + 30;
    for (const p of G.players) if (p.alive && !st.leap[p.id]) p.x += b.x - x0;
    // what is in the way: the nose gets there first
    const nose = b.x + b.half * 0.95;
    for (const w of sl.way) {
      if (w.done) { w.t += dt; continue; }
      if (nose < w.x - (w.k === 'pot' ? 40 : 52)) break;
      const ok = w.k === 'pot' ? b.t < -0.3 : b.t > 0.3; w.done = ok ? 1 : 2; w.t = 0;
      if (ok && w.k === 'pot') { sl.hop = 1; sl.hd = (b.half * 2 + 90) / sl.v; Sfx.play('whoosh'); FX.word('Hop!', b.x, b.y - 74, '#ffe9b0', 24); }
      else if (ok) { FX.word('Duck!', b.x + 60, b.y - 74, '#ffe9b0', 24); w.smack = true; }
      else this.bump(st, w);
    }
    // the footbridge presses the tail down once the middle is past it: up goes the nose, and who stands there
    for (const w of sl.way) if (w.smack && b.x > w.x + 30) { w.smack = false; if (b.t > 0.1) { b.slam = { s: -1, H: 172, by: null, strong: true }; FX.hit(w.x - 20, b.y - 26, { k: 0.8, col: '#ffe0a0' }); w.t = 0; w.hit = true; Sfx.play('seesawThud'); fxShake(0.2); } }
    // the end: the last tower's wall
    if (b.x > R.wall - 30) this.sledEnd(st);
  },
  bump(st, w) {
    const b = st.p3, sl = st.sl; st.bumps++; sl.v *= 0.32; b.wob = 1; hitStop(0.07); fxShake(0.4); Sfx.play('seesawCrack'); Sfx.play('seesawThud');
    if (w.k === 'pot') { FX.hit(w.x, w.y - 40, { k: 1.1, col: '#ffe0a0' }); FX.shards(w.x, w.y - 40, 24, ['#d9774f', '#b3786a', '#f0a070', '#8a5040'], 460); FX.smoke(w.x, w.y - 30, 6, 'rgba(190,160,170,0.6)', 14); }
    else { FX.hit(w.x - 40, w.y - 76, { k: 1.1, col: '#ffe0a0' }); FX.shards(w.x - 30, w.y - 90, 22, ['#c98b4e', '#8a5a35', '#efd9bd'], 420); }
    FX.word(w.k === 'pot' ? 'CRASH!' : 'BONK!', b.x, b.y - 80, '#ff9d6a', 26); for (const p of G.players) if (p.alive && b.on[p.id]) { this.launch(st, p, seesawFeet(p) - 74, 0); p.vx = w.k === 'pot' ? 60 : -120; rumble(p.id, 0.8, 0.8, 220); }
    if (st.bumps < 3) HUD.say(w.k === 'pot' ? 'At the pots: both to the back, so the nose goes up!' : 'At a footbridge: both to the front, so the nose goes down!', 3);
  },
  sledEnd(st) {
    const b = st.p3, sl = st.sl, R = SEESAW.ride; sl.state = 'end'; sl.t = 0; b.dead = true; b.fy = 0; b.fv = -260; b.fa = 0; b.fr = 2.6; b.on = [false, false]; G.slow = 1;
    FX.boom(R.wall, b.y + 20, 1.2); FX.shards(R.wall - 20, b.y + 10, 30, ['#c98b4e', '#8a5a35', '#b3786a', '#a297ab'], 560); hitStop(0.12); fxShake(0.6); Sfx.play('seesawCrack'); Sfx.play('seesawThud'); Sfx.play('seesawBoing', 0.7);
    const H = SEESAW.hay; for (const p of G.players) if (p.alive && p.x > 7600 && seesawFeet(p) < 48 * T) { const k = p.id, x = H.x + H.w / 2 + (k ? 34 : -34); this.launch(st, p, R.pts[R.pts.length - 1][1] - 270 - k * 26, clamp((x - seesawCx(p)) / 0.92, 120, 460)); rumble(k, 1, 1, 320); }
    for (const p of G.players) if (!p.alive) G.spawnPts[p.id] = { x: 271.8 * T + p.id * 26, y: 42 * T - PH };
  },
  sledStep(st, dt) {
    const ps = G.players, b = st.p3, sl = st.sl, R = SEESAW.ride, near = ps.filter(p => p.alive && p.x > 3700 && p.x < R.x1 + 60);
    if (sl.state === 'wait') {
      // both of them on it (or one of them for a long time): it breaks off
      const n = b.on.filter(Boolean).length; sl.wait = n === 2 ? sl.wait + dt : n ? sl.wait + dt * 0.03 : 0; if (sl.wait > 0.22) { sl.state = 'crack'; sl.t = 0; b.wob = 1; Sfx.play('seesawCrack'); FX.shards(b.x, b.y + 40, 14, ['#b3786a', '#8a5a35'], 260); HUD.chapter('The Seesaw Sled', 'Lean back to hop, lean forward to duck'); }
    } else if (sl.state === 'crack') {
      sl.t += dt; fxShake(0.06); if (sl.t > 0.55) { sl.state = 'go'; sl.t = 0; b.rise = 40; b.home = 0; b.fl = b.y + 30; Sfx.play('seesawThud'); Sfx.play('whoosh'); FX.dust(b.x, seesawRoof(b.x), 0, 12); FX.word('CRACK!', b.x, b.y - 70, '#ffd447', 28); fxShake(0.35); hitStop(0.05); }
    } else if (sl.state === 'go') {
      const air = sl.hop > 0 || seesawGap(b.x), y = seesawRoof(b.x);
      // the picture runs ahead of the sled, and opens up for the great drop
      const wd = (b.x > 6900 ? 42 : 35) * T, hh = wd * H / W; Cam.show(b.x - wd * 0.33 + sl.v * 0.22, b.y - hh * (b.x > 7060 && b.x < 7700 ? 0.42 : 0.56), wd, hh, 0.3);
      if (!air) { sl.spark += dt * sl.v; if (sl.spark > 26) { sl.spark = 0; FX.sparks(b.x - 14, y - 4, 2, '#ffd06a', 3.5, 0.5, 300); if (Math.random() < 0.4) FX.shards(b.x - 20, y - 4, 1, ['#c4553f', '#5f9a86', '#4f62ac'].slice(b.x < 5400 ? 0 : b.x < 7300 ? 1 : 2, b.x < 5400 ? 1 : b.x < 7300 ? 2 : 3), 240); if (Math.random() < 0.5) FX.dust(b.x - 22, y - 2, -40, 1); } sl.snd = (sl.snd || 0) - dt; if (sl.snd <= 0) { sl.snd = 0.2; Sfx.play('seesawSlide', 0.7 + sl.v / 900); } }
      // over the edge: a breath of slow motion before the great drop
      if (!sl.lip && b.x > 7170) { sl.lip = 0.55; HUD.chapter('Hold on!', ''); } if (sl.lip > 0) { sl.lip -= dt; G.slow = sl.lip > 0 ? 0.5 : 1; if (sl.lip <= 0) sl.lip = -1; }
      for (const g of R.gaps) { const n = 'land' + g[1]; if (b.x > g[1] && !sl[n]) { sl[n] = true; FX.dust(b.x, y, 0, 14); FX.shards(b.x, y - 6, 12, ['#5f9a86', '#4f62ac', '#e8c9a0'], 380); fxShake(0.3); Sfx.play('seesawThud'); b.wob = 1; } }
      for (const p of ps) if (!p.alive) G.spawnPts[p.id] = { x: b.x - 11 + (p.id ? 30 : -30), y: b.y - 120 };
    }
    // off the sled: the tiles are springy, back up you go
    ps.forEach((p, k) => {
      st.tumble[k] = Math.max(0, st.tumble[k] - dt); const cx = seesawCx(p), y = seesawRoof(cx); if (!p.alive || cx < R.x0 || cx > R.x1 || !st.chase) return;
      const bx = sl.state === 'end' ? R.x1 + 60 : b.x, d = bx - cx; if (st.tumble[k]) { if (!p.grounded) p.x += clamp(d * 2.4, -240, 240) * dt; else st.tumble[k] = 0; }
      if (seesawFeet(p) > y - 1 && seesawFeet(p) < y + 60 && p.vy >= 0 && !seesawGap(cx)) { p.y = y - p.h - 1; p.vy = -Math.sqrt(2 * PHYS.g * (Math.abs(d) > 200 ? 170 : 124)); p.jumping = false; p.grounded = false; p.coyote = 0; p.offT = 0.1; st.tumble[k] = 1.1; p.sx = 1.3; p.sy = 0.7; FX.word('Whoops!', cx, y - 50, PCOL[k], 18); FX.shards(cx, y - 4, 7, ['#e8935a', '#c4553f'], 280); FX.dust(cx, y, 0, 5); Sfx.play('boing'); }
    });
    // the long roof comes down behind them too
    for (const c of sl.bits) {
      const mid = c.x + 60; if (c.state === 'ok') { if (st.front > c.x + 20 && sl.state !== 'wait') { c.state = 'shake'; c.t = 0; } }
      else if (c.state === 'shake') { c.t += dt; if (c.t > 0.22) { c.state = 'fall'; c.v = 40; c.va = (hash(c.i, 5) % 100 - 50) * 0.01; const y = seesawRoof(mid); if (!seesawGap(mid)) { if (c.i % 2) Sfx.play('seesawCrack'); FX.shards(mid, y + 10, 8, ['#c4553f', '#a297ab', '#756b83', '#e8935a'], 340); FX.smoke(mid, y + 40, 5, 'rgba(190,170,186,0.7)', 18); fxShake(0.1); } } }
      else if (c.y < 1300) { c.v += 1300 * dt; c.y += c.v * dt; c.a += c.va * dt; }
    }
    void near;
  },
  tiles(c, on) { const G2 = G.level.grid; for (let y = c.s.y; y < c.s.y + c.s.h; y++) for (let x = c.x; x < c.x + c.w; x++) G2[y][x] = on ? '%' : '.'; },
  stack(on) { const G2 = G.level.grid; for (let y = 13; y < 16; y++) for (let x = 101; x < 103; x++) G2[y][x] = on ? '%' : '.'; },
  onKill(p) {
    const st = G.mst; if (!st.chase || st.leap[p.id]) return; if (st.sl.state === 'go' || st.sl.state === 'crack') { G.safe[p.id] = null; return; }
    // back to the last roof they stood on, and the crumbling edge steps back with them
    const far = Math.max(p.x, G.safe[p.id] ? G.safe[p.id].x : 0); let s = SEESAW.spots[0]; for (const q of SEESAW.spots) if (q[0] * T <= Math.max(G.safe[p.id] ? G.safe[p.id].x + 30 : 0, s[0] * T)) s = q;
    // (a partner who is ahead waits on a later roof: come back there, not two roofs behind)
    const o = G.players[1 - p.id]; if (o && o.alive) for (const q of SEESAW.spots) if (q[0] * T <= o.x && q[0] > s[0]) s = q;
    G.safe[p.id] = null; G.spawnPts[p.id] = { x: s[0] * T + p.id * 26, y: s[1] * T - PH }; this.rebuild(st, s[0] * T - 420); void far;
  },
  rebuild(st, x) {
    if (st.front <= x) return; st.front = x;
    for (const c of st.cols) if (c.state !== 'ok' && c.x * T > x + 10) { Object.assign(c, { state: 'ok', t: 0, y: 0, v: 0, a: 0 }); this.tiles(c, true); }
    for (const b of st.beams) if (b.dead && !b.sled && b.x > x) Object.assign(b, { dead: false, fy: 0, fv: 0, fa: 0, t: b.home, on: [false, false], slam: null }); if (st.stackDown && x < 101 * T) { st.stackDown = false; this.stack(true); } if (x < 42 * T) st.sky.off = false;
  },

  // (what it looks like: seesaw-art.js)
  hud() {
    const st = G.mst, ps = G.players; HUD.count(0, c => { c.scale(1.05, 1.05); PICKUP_ART.gem(c, 0); }, Pickups.got, Pickups.total); if (G.mode !== 'play') return;
    if (st.part === 2 && st.gb.state === 'hang') HUD.count(1, c => { c.translate(0, -9); c.scale(0.36, 0.36); CASTLE.bell(c, 50, '#ffc53d'); }, st.bells.filter(b => b.rung).length, st.bells.length);
    // the low end needs somebody; and the moment to jump
    const own = (b, s) => ps.findIndex((p, k) => b.on[k] && (seesawCx(p) - b.x) * s > b.half * 0.25);
    for (const b of [st.b1, st.b3, st.b4]) { const lo = b.home, hi = -lo, k = own(b, lo); if (k >= 0) { const o = ps[1 - k], s = Math.sign(seesawCx(o) - b.x), near = o.alive && !o.grounded && o.vy > 100 && (b.fl - seesawFeet(o)) / o.vy < 0.4 && Math.abs(seesawCx(o) - b.x) < b.half + 40 && s === hi; /* (just before the BOING, not the whole way down) */ if (near) HUD.prompt(k, 'jump', 'Now!'); else if (o.alive && !st.fly[1 - k] && !b.on[1 - k] && Math.abs(seesawFeet(o) - b.fl) < 220 && G.time < 60) HUD.point(b.x + hi * (b.half - 12), seesawSurf(b, b.x + hi * b.half) - 8, { id: 1 - k }); } }
    for (const w of st.wts) if (w.lever.on && w.state === 'up') ps.forEach((p, k) => { if (p.alive && seesawFeet(p) > w.b.fl - 170 && seesawFeet(p) < w.b.fl + 10 && Math.abs(p.x - w.b.x) < 460 && !w.b.on[k]) HUD.point(w.b.x - w.s * (w.b.half - 14), w.b.fl - 12, { id: k }); });
    for (const w of st.wts) if (!w.lever.on) ps.forEach((p, k) => { if (p.alive && Math.abs(seesawFeet(p) - w.lever.y) < 40 && Math.abs(p.x - w.lever.x) < 260) HUD.point(w.lever.x, w.lever.y - 42, { id: k }); });
    if (st.gb.state === 'sway') { const s = ps.some((p, k) => st.b4.on[k] && seesawCx(p) > st.b4.x) && !ps.some((p, k) => st.b4.on[k] && seesawCx(p) < st.b4.x) ? 1 : -1; HUD.point(st.b4.x + s * (st.b4.half - 24), st.b4.fl - 40, { text: 'Both here!' }); }
    if (st.chase === 'run' && st.garg.state === 'sit') ps.forEach((p, k) => { if (p.alive && p.x > 91 * T && p.x < 100 * T && !st.b5.on[k]) HUD.point(st.b5.x - st.b5.half + 16, 16 * T - 10, { id: k }); });
    // the sled: the end where both should be, until they are there
    const sl = st.sl, sb = st.p3; if (sl.state === 'go') {
      const i = sl.way.findIndex(w => !w.done), w = sl.way[i]; if (w && w.x - sb.x < 760) { const s = w.k === 'pot' ? -1 : 1, there = sb.t * s > 0.35 && ps.every((p, k) => !sb.on[k] || (seesawCx(p) - sb.x) * s > 0); if (!there) { const x = sb.x + s * (sb.half - 22); HUD.point(x, seesawSurf(sb, x) - 44, { text: i < 2 ? (s < 0 ? 'Both back here!' : 'Both to the front!') : '' }); } }
    } else if (sl.state === 'wait' && st.chase) ps.forEach((p, k) => { if (p.alive && p.x > 113 * T && p.x < 3800 && !sb.on[k] && sb.on[1 - k]) HUD.point(sb.x - 30, sb.y - 10, { id: k }); });
    ps.forEach((p, k) => { if (st.leap[k] && !p.grounded && p.y < 84 * T && p.y > 48 * T) HUD.point(SEESAW.hay.x + 100, SEESAW.hay.top - 6, { id: k }); });
  },
};
