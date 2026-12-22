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
                         (and the bridge smacks the tail down behind you: BOING). SEESAW.ride, sledStep() and what draws it.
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
    theme: { scene: 'castledusk', terrain: { base: 'castle', col: '#948a9e', col2: '#756b83', deep: '#2b2036', stone: '#b3a8b8' }, look: { sun: [300, 330], sunCol: '#ffc987', lightTint: '#ffe0b4', shadowTint: '#3a1f52', rays: 0.3 } },
    tip: 'Jump on the high end to send your partner flying!',
    howTo: ['One stands on the low end, the other jumps on the high end.', 'Jump at the moment of the BOING to fly even higher.', 'On the sliding plank: both to the back to hop, both to the front to duck.'],
    signs: [
      { x: 18.9 * T, y: 90 * T, text: 'Stand here', post: true, size: 17 },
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

/* ---------- paintings ---------- */
const SEESAWart = {
  plank(half) { return c => {
    const w = half * 2 + 8; Brush.boards(c, -w / 2, 0, w, 11, '#b97a45', 7, { row: 11, nails: 0 }); c.fillStyle = 'rgba(255,232,180,0.5)'; c.fillRect(-w / 2, 0, w, 1.8); c.fillStyle = 'rgba(50,22,30,0.4)'; c.fillRect(-w / 2, 8.6, w, 2.4);
    for (const s of [-1, 1]) { const X = s * (w / 2 - 25); c.fillStyle = '#3b3446'; rrOn(c, X - 25, -3.4, 50, 6, 3); c.fill(); c.fillStyle = s < 0 ? '#e2574c' : '#4f86d8'; rrOn(c, X - 23.4, -3.6, 46.8, 3.6, 1.8); c.fill(); c.fillStyle = 'rgba(255,255,255,0.45)'; rrOn(c, X - 21, -3.1, 42, 1.2, 0.6); c.fill(); }
    for (const x of [-half * 0.52, -half * 0.2, half * 0.2, half * 0.52]) { c.fillStyle = '#4a4356'; rrOn(c, x - 4, -1.6, 8, 14, 1.6); c.fill(); c.fillStyle = '#958da3'; c.fillRect(x - 3, -1, 1.4, 12.6); c.fillStyle = '#d9d3e2'; circleOn(c, x, 5.4, 1.6); c.fill(); }
  }; },
  stand(h) { return c => {
    c.fillStyle = 'rgba(26,14,34,0.3)'; c.beginPath(); c.ellipse(0, 1, 27, 4, 0, 0, 6.3); c.fill();
    Brush.beam(c, -20, 0, -3, -h + 2, 8, '#8a5a35', 3); Brush.beam(c, 20, 0, 3, -h + 2, 8, '#8a5a35', 5); Brush.beam(c, -14, -7, 14, -7, 5, '#7d5230', 6);
    c.fillStyle = '#3b3446'; circleOn(c, 0, -h + 5, 9); c.fill(); c.fillStyle = '#d9a548'; circleOn(c, 0, -h + 5, 6.6); c.fill(); c.fillStyle = '#fff0b0'; circleOn(c, 1.6, -h + 3, 2.2); c.fill();
  }; },
  hay(c) { // 120 wide, 60 high: three bales
    const bale = (x, y, w, h, s) => { const R = Brush.rng(s); c.fillStyle = '#9a6a24'; rrOn(c, x, y, w, h, 5); c.fill(); c.save(); rrOn(c, x + 1, y + 1, w - 2, h - 2, 5); c.clip(); c.fillStyle = '#dcae4a'; c.fillRect(x, y, w, h); for (let i = 0; i < w * h / 13; i++) { const q = x + R(0, w), z = y + R(0, h), a = R(-0.35, 0.35), l = R(5, 13); c.strokeStyle = R.pick(['#f7dc82', '#eac25c', '#b98534', '#fbe9a8', '#cf9d3e']); c.lineWidth = R(0.8, 1.8); c.beginPath(); c.moveTo(q, z); c.lineTo(q + Math.cos(a) * l, z + Math.sin(a) * l); c.stroke(); } c.fillStyle = 'rgba(60,24,50,0.25)'; c.fillRect(x, y + h * 0.7, w, h * 0.3); c.fillStyle = 'rgba(255,248,210,0.35)'; c.fillRect(x, y, w, 3); c.restore(); for (const k of [0.27, 0.73]) { c.fillStyle = '#a34a34'; c.fillRect(x + w * k - 1.6, y, 3.2, h); c.fillStyle = '#e8836a'; c.fillRect(x + w * k - 0.6, y, 1, h); } for (let i = 0; i < 12; i++) { const q = x + R(0, w); c.strokeStyle = '#eac25c'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(q, y + 1); c.lineTo(q + R(-5, 5), y - R(2, 6)); c.stroke(); } };
    bale(0, 30, 60, 31, 3); bale(60, 30, 60, 31, 5); bale(8, 0, 52, 30, 7); bale(60, 0, 58, 30, 9);
  },
  scaffold(c) { for (const x of [4, 116]) Brush.beam(c, x, 150, x, -34, 8, '#8a5a35', x + 1); Brush.beam(c, 4, 60, 116, 8, 5, '#7d5230', 4); Brush.beam(c, 4, 8, 116, 60, 5, '#7d5230', 5); Brush.beam(c, 0, -30, 120, -30, 6, '#8a5a35', 7); c.fillStyle = '#e2574c'; for (let i = 0; i < 6; i++) { c.fillStyle = i & 1 ? '#fff0d0' : '#e2574c'; c.beginPath(); c.moveTo(8 + i * 18, -27); c.lineTo(26 + i * 18, -27); c.lineTo(17 + i * 18, -14); c.closePath(); c.fill(); } },
  crane(c) { // its mast at 0, 0; the arm reaches 340 to the left
    Brush.beam(c, 0, 0, 0, -118, 12, '#8a5a35', 2); Brush.beam(c, -346, -108, 26, -108, 11, '#9c6a40', 3); Brush.beam(c, -4, -62, -74, -106, 8, '#7d5230', 4); Brush.beam(c, 0, -118, -190, -110, 4, '#5b3a24', 5); c.fillStyle = '#3b3446'; circleOn(c, -330, -104, 10); c.fill(); c.fillStyle = '#8d8799'; circleOn(c, -330, -104, 6.5); c.fill(); c.fillStyle = '#3b3446'; circleOn(c, -330, -104, 2.4); c.fill(); Brush.barrel(c, 18, 0, 30, {}, 1); c.fillStyle = '#4a4356'; rrOn(c, -9, -26, 18, 24, 3); c.fill();
  },
  sack(c) { // hangs by its neck at 0, 0
    const g = c.createLinearGradient(-26, 0, 26, 0); g.addColorStop(0, '#7d6238'); g.addColorStop(0.65, '#d8bb80'); g.addColorStop(1, '#a88a55'); c.fillStyle = '#4f3a22'; c.beginPath(); c.moveTo(-7, 0); c.bezierCurveTo(-42, 16, -36, 62, -22, 64); c.lineTo(22, 64); c.bezierCurveTo(36, 62, 42, 16, 7, 0); c.closePath(); c.fill(); c.fillStyle = g; c.beginPath(); c.moveTo(-6, 2); c.bezierCurveTo(-39, 18, -33, 60, -21, 62); c.lineTo(21, 62); c.bezierCurveTo(33, 60, 39, 18, 6, 2); c.closePath(); c.fill();
    c.save(); c.clip(); c.strokeStyle = 'rgba(90,64,34,0.35)'; c.lineWidth = 0.8; for (let i = 0; i < 24; i++) { c.beginPath(); c.moveTo(-40, i * 3); c.lineTo(40, i * 3 + 2); c.moveTo(-40 + i * 4, 0); c.lineTo(-42 + i * 4, 66); c.stroke(); } c.restore(); c.fillStyle = '#5b3a24'; c.font = '700 15px "Lilita One", sans-serif'; c.textAlign = 'center'; c.fillText('100', 0, 43); c.strokeStyle = '#8a3a34'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-8, 4); c.lineTo(8, 4); c.stroke(); for (const s of [-1, 1]) { c.fillStyle = '#d8bb80'; c.beginPath(); c.moveTo(0, 1); c.lineTo(s * 13, -11); c.lineTo(s * 4, -9); c.closePath(); c.fill(); }
  },
  weight(c) { // the clock's brass weight, by its ring at 0, 0
    c.strokeStyle = '#6b4a1c'; c.lineWidth = 4; circleOn(c, 0, 5, 6); c.stroke(); const g = c.createLinearGradient(-24, 0, 24, 0); g.addColorStop(0, '#8a5f1e'); g.addColorStop(0.4, '#d9a548'); g.addColorStop(0.66, '#ffeaa0'); g.addColorStop(1, '#a87628'); c.fillStyle = '#5c3e12'; rrOn(c, -25, 10, 50, 74, 9); c.fill(); c.fillStyle = g; rrOn(c, -23, 12, 46, 70, 8); c.fill(); c.fillStyle = 'rgba(92,62,18,0.65)'; for (const y of [22, 68]) c.fillRect(-23, y, 46, 4); c.save(); c.translate(0, 47); CASTLE.crest(c, -1, 13, 'rgba(92,62,18,0.7)'); c.restore();
  },
  hammer(c) { // its axle at 0, 0; the arm hangs down 118 with the head at the end
    Brush.beam(c, 0, -20, 0, 104, 9, '#8a5a35', 3); const g = c.createLinearGradient(0, 92, 0, 126); g.addColorStop(0, '#c9c2d6'); g.addColorStop(0.5, '#7b748b'); g.addColorStop(1, '#4a4558'); c.fillStyle = '#2c2636'; rrOn(c, -35, 90, 70, 36, 6); c.fill(); c.fillStyle = g; rrOn(c, -33, 92, 66, 32, 5); c.fill(); c.fillStyle = '#d9a548'; for (const x of [-26, 20]) c.fillRect(x, 92, 6, 32); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-31, 94, 62, 3); c.fillStyle = '#3b3446'; circleOn(c, 0, 0, 13); c.fill(); c.fillStyle = '#d9a548'; circleOn(c, 0, 0, 9); c.fill(); c.fillStyle = '#5c3e12'; circleOn(c, 0, 0, 3.4); c.fill();
  },
  bob(c) { // the pendulum's end: a brass disc under a little deck, 96 wide. 0, 0 = the deck's middle, on top
    const g = c.createRadialGradient(12, 24, 4, 0, 42, 44); g.addColorStop(0, '#fff2b8'); g.addColorStop(0.35, '#e8b85a'); g.addColorStop(1, '#94651f'); c.fillStyle = '#4f340f'; circleOn(c, 0, 42, 42); c.fill(); c.fillStyle = g; circleOn(c, 0, 42, 39.5); c.fill(); c.strokeStyle = 'rgba(92,62,18,0.6)'; c.lineWidth = 2.4; circleOn(c, 0, 42, 30); c.stroke(); c.save(); c.translate(0, 45); CASTLE.crest(c, -1, 18, 'rgba(92,62,18,0.55)'); c.restore(); Brush.boards(c, -48, 0, 96, 12, '#b97a45', 4, { row: 12, nails: 0 }); c.fillStyle = '#ffc53d'; c.fillRect(-48, -1.4, 96, 2.6); for (const x of [-42, 42]) { c.fillStyle = '#3b3446'; rrOn(c, x - 5, -2, 10, 16, 2); c.fill(); c.fillStyle = '#8d8799'; c.fillRect(x - 3.6, -1, 1.6, 14); }
  },
  pan(c) { c.fillStyle = '#4f340f'; c.beginPath(); c.moveTo(-43, 0); c.lineTo(43, 0); c.quadraticCurveTo(38, 17, 18, 18); c.lineTo(-18, 18); c.quadraticCurveTo(-38, 17, -43, 0); c.fill(); const g = c.createLinearGradient(-42, 0, 42, 0); g.addColorStop(0, '#94651f'); g.addColorStop(0.62, '#f2c766'); g.addColorStop(1, '#b98431'); c.fillStyle = g; c.beginPath(); c.moveTo(-41, 1); c.lineTo(41, 1); c.quadraticCurveTo(36, 15, 17, 16); c.lineTo(-17, 16); c.quadraticCurveTo(-36, 15, -41, 1); c.fill(); c.fillStyle = '#ffedb0'; rrOn(c, -43, -2.4, 86, 4, 2); c.fill(); c.fillStyle = '#6b4a1c'; for (const x of [-26, 0, 26]) { circleOn(c, x, 8, 2); c.fill(); } },
  clock(c) { // the back of the great clock face, the sun behind it. radius 205
    const r = 205; c.fillStyle = '#3a2a3c'; circleOn(c, 0, 0, r + 17); c.fill(); const rim = c.createLinearGradient(-r, r, r, -r); rim.addColorStop(0, '#7a5320'); rim.addColorStop(0.6, '#d9a548'); rim.addColorStop(1, '#fff0b0'); c.strokeStyle = rim; c.lineWidth = 14; circleOn(c, 0, 0, r + 7); c.stroke();
    const g = c.createRadialGradient(-60, 40, 10, 0, 0, r); g.addColorStop(0, '#fff6cf'); g.addColorStop(0.4, '#ffd58a'); g.addColorStop(0.8, '#f29a62'); g.addColorStop(1, '#c4646a'); c.fillStyle = g; circleOn(c, 0, 0, r); c.fill();
    c.save(); circleOn(c, 0, 0, r); c.clip(); c.strokeStyle = 'rgba(110,60,60,0.5)'; c.lineWidth = 2.4; for (let i = 0; i < 24; i++) { const a = i * 0.2618; c.beginPath(); c.moveTo(Math.cos(a) * 52, Math.sin(a) * 52); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.stroke(); } for (const q of [52, 112, 152]) { c.lineWidth = q === 152 ? 4 : 2.6; circleOn(c, 0, 0, q); c.stroke(); }
    // panes of coloured glass
    for (let i = 0; i < 24; i++) { const a = i * 0.2618; c.fillStyle = ['rgba(226,87,76,0.34)', 'rgba(255,214,110,0.12)', 'rgba(79,134,216,0.34)', 'rgba(255,214,110,0.12)'][i % 4]; c.beginPath(); c.arc(0, 0, 151, a + 0.02, a + 0.24); c.arc(0, 0, 113, a + 0.24, a + 0.02, true); c.closePath(); c.fill(); }
    // the numbers, seen from behind
    const N = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']; c.fillStyle = '#4c2c3e'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 31px Georgia, serif'; N.forEach((s, i) => { const a = -1.5708 - i * 0.5236; c.save(); c.translate(Math.cos(a) * 177, Math.sin(a) * 177); c.rotate(a + 1.5708); c.scale(-1, 1); c.fillText(s, 0, 0); c.restore(); }); c.restore();
  },
  hand(l, w) { return c => { c.fillStyle = '#33202f'; c.beginPath(); c.moveTo(-w, 16); c.lineTo(w, 16); c.lineTo(w * 0.6, -l * 0.62); c.lineTo(w * 2, -l * 0.7); c.lineTo(0, -l); c.lineTo(-w * 2, -l * 0.7); c.lineTo(-w * 0.6, -l * 0.62); c.closePath(); c.fill(); circleOn(c, 0, 0, 14); c.fill(); c.fillStyle = '#d9a548'; circleOn(c, 0, 0, 7); c.fill(); }; },
  frame(c) { // the beams the great bell hangs from, 360 wide
    Brush.beam(c, -190, 0, 190, 0, 20, '#7d5230', 3); Brush.beam(c, -186, 4, -120, -80, 13, '#6b4426', 4); Brush.beam(c, 186, 4, 120, -80, 13, '#6b4426', 5); Brush.beam(c, -60, -2, -60, -100, 13, '#6b4426', 6); Brush.beam(c, 60, -2, 60, -100, 13, '#6b4426', 7); for (const x of [-150, -60, 60, 150]) { c.fillStyle = '#3b3446'; rrOn(c, x - 6, -13, 12, 26, 2); c.fill(); c.fillStyle = '#a7a1b5'; circleOn(c, x, 0, 2.4); c.fill(); }
  },
  glass(c) { // the skylight: 270 wide, its foot at 0, 0 (left end)
    for (let i = 0; i < 9; i++) { const x = i * 30, u0 = i / 9 * 3.1416, u1 = (i + 1) / 9 * 3.1416, X0 = 135 - Math.cos(u0) * 135, X1 = 135 - Math.cos(u1) * 135, Y0 = -Math.sin(u0) * 58, Y1 = -Math.sin(u1) * 58; for (let k = 0; k < 3; k++) { const a = k / 3, b = (k + 1) / 3; c.fillStyle = ['#ff9d8a', '#ffe08a', '#9fd0ff', '#c9f0b0'][(i + k * 2) % 4]; c.globalAlpha = 0.62; c.beginPath(); c.moveTo(X0, Y0 * a); c.lineTo(X1, Y1 * a); c.lineTo(X1, Y1 * b); c.lineTo(X0, Y0 * b); c.closePath(); c.fill(); c.globalAlpha = 1; c.strokeStyle = '#4a3a52'; c.lineWidth = 2; c.stroke(); } }
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(176, -38, 30, 5, 0.3, 0, 6.3); c.fill();
  },
  gargoyle(c) { // sits with its feet at 0, 0 and looks left; 58 high
    const S = '#8f889c', d = Brush.dark(S, 0.45), l = Brush.lite(S, 0.35); c.fillStyle = d; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 9, -38); c.quadraticCurveTo(s * 42, -68, s * 40, -24); c.quadraticCurveTo(s * 31, -32, s * 27, -20); c.quadraticCurveTo(s * 20, -29, s * 14, -15); c.closePath(); c.fill(); c.strokeStyle = l; c.lineWidth = 1; c.beginPath(); c.moveTo(s * 10, -37); c.quadraticCurveTo(s * 30, -52, s * 39, -28); c.stroke(); }
    const g = c.createLinearGradient(-20, 0, 24, -50); g.addColorStop(0, Brush.dark(S, 0.25)); g.addColorStop(0.6, S); g.addColorStop(1, l); c.fillStyle = d; c.beginPath(); c.ellipse(0, -17, 22, 19, 0, 0, 6.3); c.fill(); c.fillStyle = g; c.beginPath(); c.ellipse(0, -18, 20, 17.4, 0, 0, 6.3); c.fill();
    for (const s of [-1, 1]) { c.fillStyle = d; c.beginPath(); c.moveTo(s * 8 - 4, -52); c.lineTo(s * 19 - 4, -69); c.lineTo(s * 16 - 4, -45); c.closePath(); c.fill(); } c.fillStyle = d; circleOn(c, -4, -41, 18.4); c.fill(); c.fillStyle = g; circleOn(c, -4, -41.6, 16.8); c.fill();
    c.fillStyle = '#ffd45c'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-5 + s * 2.5, -42); c.lineTo(-5 + s * 13, -48); c.lineTo(-5 + s * 11, -39.6); c.closePath(); c.fill(); } c.fillStyle = '#2c1c2c'; circleOn(c, -12.4, -42.5, 1.9); c.fill(); circleOn(c, 2, -42.5, 1.9); c.fill(); c.strokeStyle = d; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-17, -49); c.lineTo(-7, -44.6); c.moveTo(8, -49); c.lineTo(-2, -44.6); c.stroke();
    c.fillStyle = '#2c1c2c'; c.beginPath(); c.ellipse(-5, -32.5, 8, 3.4, 0, 0, 6.3); c.fill(); c.fillStyle = '#fff6e2'; for (const x of [-10, 0]) { c.beginPath(); c.moveTo(x - 2, -34.6); c.lineTo(x + 2, -34.6); c.lineTo(x, -29.6); c.closePath(); c.fill(); } for (const s of [-1, 1]) { c.fillStyle = d; rrOn(c, s * 11 - 7, -7, 14, 7.6, 3); c.fill(); c.fillStyle = S; rrOn(c, s * 11 - 6, -7, 12, 5.6, 2.6); c.fill(); }
    c.fillStyle = 'rgba(110,150,80,0.55)'; for (const [x, y, r] of [[14, -30, 4], [9, -24, 3], [-14, -10, 3.4], [17, -52, 3]]) { circleOn(c, x, y, r); c.fill(); }
  },
  roofs(s) { return c => {
    // a slab of roof and wall, its walking edge at y = 0; what stands on it goes up to -150
    const w = (s.x1 - s.x0 + 1) * T, h = s.h * T, hall = s.k.startsWith('hall'), blue = s.k === 'blue' || s.k === 'last', col = blue ? '#4f62ac' : '#c4553f';
    if (hall) { Brush.stones(c, 0, 0, w, h, '#a297ab', 11, { row: 15, moss: 0.8 }); Brush.stones(c, -5, -2, w + 10, 13, '#c4bac8', 12, { row: 12, moss: 0 }); c.fillStyle = 'rgba(30,16,44,0.4)'; c.fillRect(0, 11, w, 4); c.save(); c.translate(6, -2); CASTLE.crenel(c, w - 12, 5, '#9d92a8'); c.restore(); if (s.k === 'hall2') for (const x of [120, 330]) { Brush.beam(c, x, 0, x, -128, 5, '#6b4a36', 3); c.fillStyle = '#ffd873'; circleOn(c, x, -131, 4.6); c.fill(); } return; }
    // what stands on the ridge: chimneys, dormer windows, a weathercock
    if (s.k === 'red') { Brush.stones(c, 150, -74, 34, 80, '#b3786a', 4, { row: 9, moss: 0 }); Brush.stones(c, 145, -80, 44, 9, '#d39a86', 5, { row: 9, moss: 0 }); for (const x of [156, 170]) { c.fillStyle = '#7a4a3c'; rrOn(c, x - 4, -92, 11, 14, 2); c.fill(); } for (const x of [64, 292]) dorm(x, '#c4553f'); }
    if (s.k === 'red2') { for (const x of [226]) dorm(x, '#c4553f'); Brush.beam(c, 60, 0, 60, -96, 4, '#4a4356', 2); c.fillStyle = '#4a4356'; c.beginPath(); c.ellipse(60, -108, 15, 9, 0, 0, 6.3); c.fill(); c.beginPath(); c.moveTo(71, -110); c.lineTo(86, -127); c.lineTo(83, -101); c.closePath(); c.fill(); circleOn(c, 46, -118, 6); c.fill(); c.fillStyle = '#e2574c'; circleOn(c, 45, -125, 3); c.fill(); c.fillStyle = '#ffc53d'; c.beginPath(); c.moveTo(41, -119); c.lineTo(33, -116); c.lineTo(41, -114); c.closePath(); c.fill(); }
    function dorm(x, rc) { c.fillStyle = '#efd9bd'; c.fillRect(x - 20, -44, 40, 46); c.fillStyle = Brush.dark(rc, 0.35); c.beginPath(); c.moveTo(x - 30, -40); c.lineTo(x, -72); c.lineTo(x + 30, -40); c.closePath(); c.fill(); c.fillStyle = rc; c.beginPath(); c.moveTo(x - 4, -40); c.lineTo(x, -72); c.lineTo(x + 30, -40); c.closePath(); c.fill(); c.save(); c.translate(x, -6); CASTLE.window(c, 17, 27); c.restore(); }
    Brush.stones(c, 8, 60, w - 16, h - 60, '#a297ab', s.x0, { row: 16, moss: 0.8 }); c.fillStyle = 'rgba(30,14,44,0.5)'; c.fillRect(8, 60, w - 16, 16);
    CASTLE.roof(c, w, 66, col, s.x0); for (let x = 46; x < w - 30; x += 78) { c.save(); c.translate(x, 178); CASTLE.window(c, 26, 52); c.restore(); }
    for (let x = 85; x < w - 40; x += 156) { c.save(); c.translate(x, 100); CASTLE.banner(c, 34, 92, blue ? '#3f6fc4' : '#c8453c', blue ? 1 : 0); c.restore(); }
    Brush.stones(c, 2, 226, w - 4, 15, '#bdb3c2', 6, { row: 13, moss: 0 }); c.fillStyle = 'rgba(30,14,44,0.4)'; c.fillRect(6, 241, w - 12, 6);
  }; },
  // a piece of the long roof, 120 wide. 0, 0 = its left edge, at the height of the roof in its middle
  run(i) { return c => {
    const R = SEESAW.ride, f = seesawRoof, X = R.x0 + i * 120, Y = f(X + 60), g0 = R.gaps[0], g1 = R.gaps[1], sec = X + 60 < g0[1] ? 0 : X + 60 < g1[1] ? 1 : 2;
    const from = [R.x0, g0[1], g1[1]][sec], to = [g0[0], g1[0], R.x1 + 4][sec], col = ['#c4553f', '#4b9484', '#4f62ac'][sec], mixA = ['#e8935a', '#a9d3a0', '#8fa4e0'][sec], mixB = ['#6b2c40', '#24505a', '#2e3570'][sec];
    c.save(); c.beginPath(); c.rect(-0.3, -200, 120.6, 960); c.clip(); c.translate(-X, -Y); const deep = sec === 2 ? 640 : 420; const a = Math.max(from, X), b = Math.min(to, X + 120); if (b <= a) { c.restore(); return; }
    // what stands on the ridge: windows, flags, a weathercock, washing. A little veiled, so what is in the way stands out
    const deco = ['dorm', '', 'flags', 'line', '', 'dorm', 'cock', '', 'dorm', 'flags', ''][i % 11], dx = X + 60, dy = f(dx) + 6; if (deco && dx > from + 50 && dx < to - 50 && !R.way.some(w => Math.abs(w[1] - dx) < 150)) {
      if (deco === 'dorm') { c.fillStyle = '#d9c0ae'; c.fillRect(dx - 24, dy - 50, 48, 60); c.fillStyle = Brush.dark(col, 0.4); c.beginPath(); c.moveTo(dx - 35, dy - 46); c.lineTo(dx, dy - 82); c.lineTo(dx + 35, dy - 46); c.closePath(); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(dx - 5, dy - 46); c.lineTo(dx, dy - 82); c.lineTo(dx + 35, dy - 46); c.closePath(); c.fill(); c.save(); c.translate(dx, dy - 6); CASTLE.window(c, 20, 31); c.restore(); }
      else if (deco === 'flags') { for (const q of [-50, 50]) { Brush.beam(c, dx + q, f(dx + q) + 8, dx + q, f(dx + q) - 88, 3.6, '#6b4a56', i); c.fillStyle = '#d9a548'; circleOn(c, dx + q, f(dx + q) - 90, 3.6); c.fill(); } const h = x => { const u = (x - dx + 50) / 100; return f(dx - 50) * (1 - u) + f(dx + 50) * u - 84 + Math.sin(u * Math.PI) * 22; }; c.strokeStyle = 'rgba(60,34,50,0.8)'; c.lineWidth = 1.4; c.beginPath(); for (let x = dx - 50; x <= dx + 50; x += 5) c.lineTo(x, h(x)); c.stroke(); for (let k = 0; k < 7; k++) { const x = dx - 42 + k * 14; c.fillStyle = ['#d9705c', '#e8c07a', '#7f9ad0'][k % 3]; c.beginPath(); c.moveTo(x - 6, h(x - 6)); c.lineTo(x + 6, h(x + 6)); c.lineTo(x, h(x) + 15); c.closePath(); c.fill(); } }
      else if (deco === 'line') { for (const q of [-52, 52]) Brush.beam(c, dx + q, f(dx + q) + 8, dx + q, f(dx + q) - 74, 4, '#6b4a56', i); c.strokeStyle = 'rgba(60,34,50,0.8)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(dx - 52, f(dx - 52) - 70); c.quadraticCurveTo(dx, dy - 62, dx + 52, f(dx + 52) - 70); c.stroke(); for (let k = 0; k < 4; k++) { const x = dx - 34 + k * 22, y = dy - 68 - Math.abs(k - 1.5) * 2; c.fillStyle = ['#efe0d6', '#d9907c', '#efe0d6', '#8fa8cc'][k]; if (k & 1) { rrOn(c, x - 7, y, 14, 25, 2); c.fill(); } else { c.beginPath(); c.moveTo(x - 9, y); c.lineTo(x + 9, y); c.lineTo(x + 7, y + 20); c.lineTo(x + 1.6, y + 20); c.lineTo(x, y + 8); c.lineTo(x - 1.6, y + 20); c.lineTo(x - 7, y + 20); c.closePath(); c.fill(); } } }
      else { Brush.beam(c, dx, dy, dx, dy - 84, 3.6, '#4a4356', 2); c.fillStyle = '#4a4356'; c.beginPath(); c.moveTo(dx - 24, dy - 87); c.lineTo(dx + 14, dy - 87); c.lineTo(dx + 14, dy - 93); c.lineTo(dx + 27, dy - 85); c.lineTo(dx + 14, dy - 77); c.lineTo(dx + 14, dy - 83); c.lineTo(dx - 24, dy - 83); c.closePath(); c.fill(); c.beginPath(); c.ellipse(dx - 3, dy - 100, 11, 7, 0, 0, 6.3); c.fill(); circleOn(c, dx + 7, dy - 109, 4.6); c.fill(); }
      c.fillStyle = 'rgba(214,150,170,0.16)'; c.globalCompositeOperation = 'source-atop'; c.fillRect(X, dy - 140, 120, 160); c.globalCompositeOperation = 'source-over';
    }
    // the wall under the eaves, softly gone further down
    const band = (y0, y1, l, r) => { c.beginPath(); c.moveTo(l, f(l) + y0); for (let x = l; x <= r; x += 10) c.lineTo(x, f(x) + y0); c.lineTo(r, f(r) + y0); c.lineTo(r, f(r) + y1); for (let x = r; x >= l; x -= 10) c.lineTo(x, f(x) + y1); c.lineTo(l, f(l) + y1); c.closePath(); };
    const wa = Math.max(from + 9, X - 1), wb = Math.min(to - 9, X + 121), hang = Math.abs(f(X + 120) - f(X)) + 20;
    if (wb > wa) {
      c.save(); band(52, deep, wa, wb); c.clip(); const top = Math.min(f(wa), f(wb)) + 40, h = deep + hang;
      if (sec === 1) { c.fillStyle = '#e6cfb4'; c.fillRect(wa, top, wb - wa, h); for (let x = Math.floor(X / 60) * 60; x <= X + 120; x += 60) { Brush.beam(c, x, top, x, top + h, 9, '#7d5230', x % 7); Brush.beam(c, x, f(x) + 96, x + 60, f(x + 60) + 172, 7, '#8a5a35', x % 5); } for (const q of [92, 178, 268]) Brush.beam(c, X - 6, f(X - 6) + q, X + 126, f(X + 126) + q, 9, '#7d5230', q); }
      else Brush.stones(c, wa, top, wb - wa, h, sec ? '#9a94b4' : '#a297ab', 20 + i, { row: 16, moss: 0.7 });
      if (i % 2 === 0) for (const q of sec === 2 ? [152, 292, 432] : [152, 292]) { c.save(); c.translate(X + 60, f(X + 60) + q); CASTLE.window(c, sec === 1 ? 24 : 28, sec === 1 ? 38 : 56); c.restore(); } else if (sec !== 1) { c.save(); c.translate(X + 60, f(X + 60) + 86); CASTLE.banner(c, 34, 96, sec ? '#3f6fc4' : '#c8453c', sec ? 1 : 0); c.restore(); }
      c.fillStyle = 'rgba(30,14,44,0.13)'; for (let q = 72; q < 112; q += 8) { band(40, q, wa - 2, wb + 2); c.fill(); } c.restore();
      c.save(); c.globalCompositeOperation = 'destination-out'; const fd = c.createLinearGradient(0, Y + deep - 150, 0, Y + deep - 10); fd.addColorStop(0, 'rgba(0,0,0,0)'); fd.addColorStop(1, '#000'); c.fillStyle = fd; c.fillRect(X - 2, Y + deep - 150, 124, 360); c.restore();
    }
    // the tiles: rows that follow the roof
    c.save(); band(0, 68, a, b); c.clip(); c.fillStyle = Brush.dark(col, 0.55); c.fillRect(X - 4, Y - 140, 128, 420);
    for (let j = 6; j >= 0; j--) for (let k = Math.floor(X / 15) - 1; k <= (X + 120) / 15 + 1; k++) { const x = k * 15 + (j & 1 ? 7.5 : 0), y = f(x + 7) + j * 12, r = hash(k, j * 7 + 3), q = Brush.mix(col, r & 1 ? mixA : mixB, (r >>> 4) % 32 / 100); c.fillStyle = Brush.dark(q, 0.45); rrOn(c, x + 0.4, y - 4, 14.2, 18, 6); c.fill(); c.fillStyle = q; rrOn(c, x + 0.9, y - 5, 13.2, 16.6, 6); c.fill(); c.fillStyle = Brush.a(Brush.lite(q, 0.55), 0.5); c.beginPath(); c.ellipse(x + 9.3, y + 5, 3.6, 1.8, 0, 0, 6.3); c.fill(); if (r % 23 === 0) { c.fillStyle = 'rgba(120,150,80,0.55)'; circleOn(c, x + 7, y + 4, 3); c.fill(); } }
    for (const [y, al] of [[44, 0.16], [56, 0.2]]) { c.fillStyle = `rgba(40,14,50,${al})`; band(y, 70, a, b); c.fill(); } c.restore();
    for (let k = Math.floor(X / 21) - 1; k <= (X + 120) / 21 + 1; k++) { const x = k * 21; if (x < from - 6 || x > to - 12) continue; const q = Brush.mix(col, '#ffcf9a', 0.1 + hash(k, 9) % 18 / 100), th = Math.atan2(f(x + 21) - f(x), 21); c.save(); c.translate(x, f(x)); c.rotate(th); c.fillStyle = Brush.dark(q, 0.5); rrOn(c, -1, -6, 25, 12, 6); c.fill(); c.fillStyle = q; rrOn(c, 0, -6.4, 23, 9.6, 5); c.fill(); c.fillStyle = 'rgba(255,245,220,0.5)'; rrOn(c, 3, -5.2, 15, 2, 1); c.fill(); c.restore(); }
    for (const e of [from, to]) if (e > X - 14 && e < X + 134 && e !== R.x1 + 4) { const x = e + (e === from ? 5 : -5); Brush.beam(c, x, f(x) - 5, x, f(x) + 74, 11, '#7d5230', 3); c.fillStyle = '#d9a548'; circleOn(c, x, f(x) + 74, 6); c.fill(); }
    c.restore();
  }; },
  stump(c) { Brush.stones(c, -16, 0, 32, 34, '#b3786a', 17, { row: 9, moss: 0.3 }); Brush.stones(c, -21, -3, 42, 9, '#d39a86', 18, { row: 9, moss: 0 }); c.fillStyle = '#3b3446'; rrOn(c, -25, 31, 50, 7, 3); c.fill(); c.fillStyle = '#a7a1b5'; rrOn(c, -23, 31.6, 46, 2, 1); c.fill(); circleOn(c, 0, 0, 5); c.fillStyle = '#3b3446'; c.fill(); },
  // three chimney pots in a row, 66 high: 0, 0 = the roof under the middle one
  pots(c) {
    Brush.stones(c, -40, -26, 80, 40, '#b3786a', 31, { row: 10, moss: 0.3 }); Brush.stones(c, -45, -31, 90, 9, '#e0ab92', 32, { row: 9, moss: 0 });
    for (const [x, h] of [[-26, 33], [0, 38], [26, 31]]) { const g = c.createLinearGradient(x - 10, 0, x + 10, 0); g.addColorStop(0, '#9c4a30'); g.addColorStop(0.35, '#f0905e'); g.addColorStop(1, '#8a3e2a'); c.fillStyle = '#5a2a24'; c.beginPath(); c.moveTo(x - 10.6, -29); c.lineTo(x - 8.6, -29 - h); c.lineTo(x + 8.6, -29 - h); c.lineTo(x + 10.6, -29); c.closePath(); c.fill(); c.fillStyle = g; c.beginPath(); c.moveTo(x - 9.4, -30); c.lineTo(x - 7.6, -28 - h); c.lineTo(x + 7.6, -28 - h); c.lineTo(x + 9.4, -30); c.closePath(); c.fill(); c.fillStyle = '#fff0d8'; c.fillRect(x - 8.6, -16 - h, 17.2, 6); c.fillStyle = '#5a2a24'; rrOn(c, x - 11.4, -33 - h, 22.8, 7, 3); c.fill(); c.fillStyle = '#f0905e'; rrOn(c, x - 10.4, -32.6 - h, 20.8, 4.6, 2.2); c.fill(); }
  },
  // a covered footbridge from roof to roof, seen from its end: its underside at y = 0, 112 wide
  bridge(c) {
    Brush.boards(c, -52, -58, 104, 54, '#c08a52', 12, { row: 10 }); for (const x of [-52, 0, 52]) Brush.beam(c, x, -2, x, -62, 8, '#7d5230', x + 60); Brush.beam(c, -60, -3, 60, -3, 11, '#6b4426', 3); Brush.beam(c, -58, -60, 58, -60, 8, '#7d5230', 4);
    for (const x of [-26, 26]) { c.fillStyle = '#4c2f20'; rrOn(c, x - 14, -47, 28, 30, 4); c.fill(); const g = c.createLinearGradient(0, -46, 0, -18); g.addColorStop(0, '#fff0b8'); g.addColorStop(1, '#ffb45c'); c.fillStyle = g; rrOn(c, x - 11.6, -44.6, 23.2, 25.2, 3); c.fill(); c.strokeStyle = '#4c2f20'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, -45); c.lineTo(x, -19); c.moveTo(x - 12, -32); c.lineTo(x + 12, -32); c.stroke(); }
    c.save(); c.translate(0, -92); c.fillStyle = '#6b2c40'; c.beginPath(); c.moveTo(-70, 32); c.lineTo(-46, -6); c.lineTo(46, -6); c.lineTo(70, 32); c.closePath(); c.fill(); c.clip(); for (let j = 3; j >= 0; j--) for (let k = -6; k < 6; k++) { const x = k * 14 + (j & 1 ? 7 : 0), y = -5 + j * 10, r = hash(k + 20, j), q = Brush.mix('#c4553f', r & 1 ? '#e8935a' : '#6b2c40', r % 30 / 100); c.fillStyle = Brush.dark(q, 0.4); rrOn(c, x, y - 3, 13.4, 16, 5); c.fill(); c.fillStyle = q; rrOn(c, x + 0.6, y - 4, 12.2, 14, 5); c.fill(); } c.restore();
    // a red and white edge: mind your head
    for (let k = 0; k < 10; k++) { c.fillStyle = k & 1 ? '#fff0d8' : '#e2574c'; c.fillRect(-60 + k * 12, 1.4, 12, 6); } c.strokeStyle = '#4c2f20'; c.lineWidth = 1.4; c.strokeRect(-60, 1.4, 120, 6);
  },
  bridgeLegs(c) { for (const x of [-46, 46]) { Brush.beam(c, x, -60, x, 70, 9, '#5f3f3a', x + 50); Brush.beam(c, x, 6, x + (x < 0 ? 26 : -26), -20, 6, '#5f3f3a', x + 51); } },
  parapet(c) { CASTLE.crenel(c, 62, 9, '#bdb3c2'); Brush.stones(c, -3, -3, 66, 9, '#c4bac8', 10, { row: 9, moss: 0 }); },
  chimney(c) { Brush.stones(c, 0, 0, 60, 92, '#b3786a', 21, { row: 11, moss: 0.4 }); Brush.stones(c, -6, -3, 72, 13, '#d39a86', 22, { row: 12, moss: 0 }); c.fillStyle = 'rgba(40,14,34,0.4)'; c.fillRect(-2, 10, 64, 4); },
  cart(c) { // the hay cart's front, 200 wide, its bed's edge at y = 34 below the hay's top. 0, 0 = the hay's top, left end
    for (const x of [38, 162]) { c.save(); c.translate(x, 44); c.strokeStyle = '#4c2f20'; c.lineWidth = 8; circleOn(c, 0, 0, 22); c.stroke(); c.strokeStyle = '#c98b4e'; c.lineWidth = 4; c.stroke(); for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.strokeStyle = '#8a5a35'; c.lineWidth = 4; c.beginPath(); c.moveTo(4, 0); c.lineTo(20, 0); c.stroke(); } c.fillStyle = '#ffc53d'; circleOn(c, 0, 0, 5); c.fill(); c.restore(); }
    Brush.boards(c, -6, 14, 212, 28, '#b56c42', 6, { row: 9.5 }); for (const x of [-4, 66, 132, 198]) Brush.beam(c, x + 2, 46, x + 2, 6, 7, '#8a5a35', x + 9); c.fillStyle = '#e2574c'; for (let i = 0; i < 11; i++) { c.fillStyle = i & 1 ? '#fff0d0' : '#e2574c'; c.beginPath(); c.arc(4 + i * 19.2, 15, 9.6, 0, 3.1416); c.fill(); }
  },
  straw(k) { return c => { const R = Brush.rng(k ? 31 : 8), y = k ? 6 : 0; c.fillStyle = k ? '#d8a744' : '#c08f36'; c.beginPath(); c.moveTo(-2, 34); for (let i = 0; i <= 20; i++) c.lineTo(i * 10, y + 7 - Math.sin(i / 20 * 3.14) * 15 + R(-3, 3)); c.lineTo(202, 34); c.closePath(); c.fill(); for (let i = 0; i < 520; i++) { const x = R(0, 200), q = Math.sin(x / 200 * 3.14) * 15, z = y + 7 - q + R(-5, 27 + q), a = R(-0.8, 0.8) - (R() < 0.3 ? 1.5 : 0), l = R(6, 16); c.strokeStyle = R.pick(['#f7dc82', '#eac25c', '#b98534', '#fbe9a8', '#cf9d3e']); c.lineWidth = R(0.9, 2); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, z); c.lineTo(x + Math.cos(a) * l, z + Math.sin(a) * l); c.stroke(); } }; },
};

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
    st.pend = Movers.add({ kind: 'bob', x: 47 * T, y: 72 * T, w: 96, h: 12 }); st.pans = [0, 1, 2, 3].map(i => Movers.add({ kind: 'pan', i, x: 59.4 * T - 43, y: 60 * T, w: 86, h: 12 }));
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

  dress(gy) {
    const P = (l, x, y, box, key, paint, o) => Props.add(l, x, y, box, 'saw' + key, paint, o), art = SEESAWart, win = (x, y, w, h) => P('back', x * T, y * T, [-w, -h * 1.2, w, h * 0.12 + 6], 'win' + w + h, c => CASTLE.window(c, w, h)), ban = (x, y, w, h, col, who, l = 'back') => P(l, x * T, y * T, [-w / 2 - 12, -8, w / 2 + 12, h + 6], 'ban' + w + col + who, c => CASTLE.banner(c, w, h, col, who), { sway: 1.6 });
    const tree = (x, y, s, kind, seed, leaf, l = 'back') => P(l, x * T, y * T + 4, [-s * 0.62, -s * 1.15, s * 0.62, 12], 'tree' + kind + s, c => Brush.tree(c, 0, 0, s, { leaf }, seed, kind), { sway: 1 });
    // 1 the courtyard
    tree(1, 90, 230, 'oak', 3, '#6f8a4a'); tree(20.4, 90, 170, 'poplar', 5, '#557a4c'); P('back', 4.4 * T, gy + 4, [-150, -210, 150, 10], 'house', c => Brush.house(c, 0, 0, 160, { wall: '#efd6b0', roof: '#a8505a', glass: '#ffd98a' }, 4)); P('back', 12.6 * T, gy + 4, [-110, -170, 110, 10], 'house2', c => Brush.house(c, 0, 0, 128, { wall: '#e3c3b0', roof: '#5f62a4', glass: '#ffd98a' }, 9));
    P('mid', 6 * T, 88 * T, [-6, -10, 128, 64], 'hay', art.hay); P('back', 7 * T, 85 * T + 4, [-8, -44, 128, 156], 'scaf', art.scaffold); P('back', 23.4 * T, 80 * T, [-352, -126, 40, 6], 'crane', art.crane);
    for (const [x, s] of [[17.4, 34], [20.2, 30]]) P('mid', x * T, gy + 2, [-24, -44, 24, 6], 'bar' + s, c => Brush.barrel(c, 0, 0, s)); P('mid', 0.2 * T, gy + 2, [-24, -44, 24, 6], 'crate', c => Brush.crate(c, 0, 0, 34));
    ban(24, 82, 62, 190, '#c8453c', -1, 'mid'); for (let i = 0; i < 1; i++) P('mid', 21 * T, 80 * T, [-8, -34, 160, 8], 'cren', c => { c.translate(4, 0); CASTLE.crenel(c, 146, 8); });
    // the way into the tower
    P('back', 27 * T, 80 * T, [-34, -130, 34, 4], 'arch', c => { c.fillStyle = 'rgba(30,14,40,0.55)'; c.fillRect(-30, -120, 60, 120); });
    // 2 the clockwork
    P('back', 46.6 * T, 52.4 * T, [-226, -226, 226, 226], 'clock', art.clock);
    for (const [x, y] of [[32.5, 69], [31, 56], [31, 35], [58, 31], [31, 24], [59, 22]]) P('back', x * T, y * T, [-40, -156, 40, 12], 'slit' + (x === 32.5), c => { const w = x === 32.5 ? 45 : 30; c.strokeStyle = '#c0b7c4'; c.lineWidth = 7; c.strokeRect(-w, -150, w * 2, 150); c.strokeStyle = '#5f566b'; c.lineWidth = 2; c.strokeRect(-w - 4, -154, w * 2 + 8, 158); c.strokeStyle = 'rgba(58,40,60,0.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -150); c.lineTo(0, 0); for (let k = 1; k < 4; k++) { c.moveTo(-w, -k * 38); c.lineTo(w, -k * 38); } c.stroke(); });
    win(52, 69, 34, 70); win(41, 79, 34, 66); win(57, 79, 34, 66); ban(46.2, 63, 60, 170, '#3f6fc4', 1); ban(36.6, 49.6, 44, 120, '#c8453c', 0); ban(53.6, 43, 44, 110, '#3f6fc4', 1);
    for (const [x, y, w] of [[43.4, 80, 40], [50.6, 80, 34], [44.6, 71, 0], [56.4, 60, 0]]) if (w) P('mid', x * T, y * T + 2, [-30, -50, 30, 6], 'cr' + w, c => Brush.crate(c, 0, 0, w)); P('mid', 60.6 * T, 71 * T + 2, [-22, -44, 22, 6], 'oil', c => Brush.barrel(c, 0, 0, 34, { wood: '#6f7f95' }));
    // 3 the bell hall
    for (const [x, y0, y1] of [[41.8, 14, 40], [54.2, 14, 40], [29, 62, 80], [48, 62, 71.4]]) P('back', x * T, y0 * T, [-60, -4, 60, (y1 - y0) * T + 4], 'post' + y0 + y1, c => { const h = (y1 - y0) * T; Brush.beam(c, 0, 0, 0, h, 15, '#6b4a3c', 3); for (let y = 70; y < h - 60; y += 210) { Brush.beam(c, 0, y + 46, -46, y, 8, '#5f4236', y); Brush.beam(c, 0, y + 46, 46, y, 8, '#5f4236', y + 1); Brush.beam(c, -54, y - 3, 54, y - 3, 9, '#6b4a3c', y + 2); } });
    for (const [x, y, l] of [[45.4, 14, 420], [50.6, 14, 520], [37.6, 14, 330]]) P('back', x * T, y * T, [-8, 0, 8, l + 12], 'rope' + l, c => { c.strokeStyle = '#3a2a30'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, l); c.stroke(); c.strokeStyle = '#b8935c'; c.lineWidth = 3; c.setLineDash([5, 3]); c.stroke(); c.setLineDash([]); c.fillStyle = '#c8453c'; rrOn(c, -5, l - 44, 10, 40, 4); c.fill(); c.fillStyle = '#ffd873'; circleOn(c, 0, l, 5); c.fill(); }, { sway: 2 });
    for (const [x, y, s] of [[34.6, 40, 0.8], [60.8, 40, 1]]) P('mid', x * T, y * T + (x < 40 ? -58 : 2), [-22, -44, 22, 6], 'bl' + s, c => Brush.barrel(c, 0, 0, 34 * s));
    P('back', 48 * T, 14.4 * T, [-200, -110, 200, 20], 'frame', art.frame); ban(36, 24, 54, 160, '#c8453c', 0); ban(55, 24, 54, 160, '#3f6fc4', 1); win(48, 37, 52, 110); win(40.8, 34.6, 34, 70); win(55.2, 34.6, 34, 70);
    // 6 the square: houses, tents, trees, lanterns
    P('back', 280.4 * T, gy + 4, [-160, -230, 160, 10], 'house3', c => Brush.house(c, 0, 0, 176, { wall: '#f0d6b4', roof: '#b5586a', glass: '#ffe28a' }, 7)); P('back', 291.0 * T, gy + 4, [-160, -230, 160, 10], 'house4', c => Brush.house(c, 0, 0, 160, { wall: '#e3c3b0', roof: '#5f62a4', glass: '#ffe28a' }, 11)); tree(286, 90, 210, 'oak', 8, '#6f8a4a'); tree(295.4, 90, 230, 'oak', 12, '#557a4c');
    P('mid', 292.6 * T, gy + 4, [-70, -120, 70, 8], 'tent', c => Brush.tent(c, 0, 0, 104, { a: '#e2574c', b: '#fff3dc' })); P('mid', 279.6 * T, gy + 2, [-24, -44, 24, 6], 'bar34', c => Brush.barrel(c, 0, 0, 34));
  },

  // ---------- launches
  land(st, b, p, k, v) {
    const u = (seesawCx(p) - b.x) / b.half, s = Math.sign(u), fell = st.fly[k]; if (Math.abs(u) < 0.2 || b.t * s > 0.35 || v < 230 || b.slam) return;
    const strong = v >= 580 || !!fell, now = G.time; let H = strong ? b.H : 90;
    if (b.plank) H = 0; else if (b.chain) { H = strong ? (fell && now - b.lastT < 4 ? Math.min(620, b.last + 86) : b.H) : 90; }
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
    else if (any) { let load = 0; ps.forEach((p, k) => { if (b.on[k]) load += clamp((seesawCx(p) - b.x) / b.half, -1, 1); }); if (Math.abs(load) > 0.06) b.t = approach(b.t, clamp(load * 2.2, -1, 1), dt * (b.plank ? 4.2 : 2.8)); }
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
      if (st.kick[k]) { if (p.grounded || !p.alive || p.vy > 650) st.kick[k] = 0; else p.vx = st.kick[k]; }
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
    if (ps.every(p => p.alive && p.onMover === st.hay)) st.hayT += dt; if (st.hayT > 0.35 && !st.done) { st.done = 0.01; Sfx.play('win'); for (let i = 0; i < 60; i++) confetti(SEESAW.hay.x + Math.random() * 200, SEESAW.hay.top - 20); Cam.punch(0.08); }
    if (st.done) { st.done += dt; ps.forEach(p => { p.mood = 'happy'; p.pose = 'cheer'; }); if (st.done > 1.5) levelClear(); }
  },

  // ---------- the great bell
  greatBell(st, dt) {
    const g = st.gb, ps = G.players, b = st.b4; g.t += dt;
    if (g.state === 'hang') { if (st.bells.every(q => q.rung)) { g.state = 'sway'; g.t = 0; HUD.say('The great bell is coming loose. Both on the same end!', 4); Sfx.play('seesawCrack'); } }
    else if (g.state === 'sway') {
      g.a = Math.sin(g.t * 3.1) * Math.min(0.42, g.t * 0.2); if (Math.floor(g.t / 1.01) !== Math.floor((g.t - dt) / 1.01)) { Sfx.play('seesawGong'); fxShake(0.14); FX.dust(g.x + (Math.random() - 0.5) * 200, g.y, 0, 6); FX.shards(g.x, g.y, 5, ['#8a5a35', '#c98b4e'], 120); }
      const on = (p, k) => b.on[k] || (b.on[1 - k] && p.grounded && Math.abs(p.x - ps[1 - k].x) < 24), side = s => ps.every((p, k) => p.alive && on(p, k) && (seesawCx(p) - b.x) * s > b.half * 0.25), s = side(-1) ? -1 : side(1) ? 1 : 0; g.both = s ? (g.both || 0) + dt : 0;
      if (g.both > 0.45 && g.t > 1.2) { g.state = 'fall'; g.side = -s; g.v = 0; g.t = 0; g.x0 = g.x; Sfx.play('seesawCrack'); FX.shards(g.x, g.y, 18, ['#8a5a35', '#c98b4e', '#d9c39a'], 260); fxShake(0.3); Cam.show(36 * T, 13 * T, 24 * T, 28 * T, 0.75); }
    } else if (g.state === 'fall') {
      g.v += 1700 * dt; g.y += g.v * dt; g.x = g.x0 + g.side * (b.half - 26) * Math.min(1, g.t / 0.7); g.a = approach(g.a, 0, dt); ps.forEach(p => { p.vx = 0; p.gaze = [0, -1]; });
      if (g.y + 186 >= b.fl - 52) { g.state = 'done'; g.t = 0; b.t = g.side; b.slam = null; this.move(b, ps); FX.boom(g.x, b.fl - 20, 1.3); FX.shards(g.x, b.fl, 30, ['#a79fae', '#756b83', '#c98b4e'], 520); hitStop(0.12); Sfx.play('seesawGong'); Sfx.play('seesawBoing', 0.6); fxShake(0.6); G.level.key = null; ps.forEach((p, k) => { this.launch(st, p, 7.6 * T + k * 14, 0); }); st.shot = 0.001; }
    } else if (g.state === 'done') {
      g.y = Math.min(b.fl - 176, g.y + 200 * dt); g.rot = approach(g.rot, g.side * 0.2, dt * 2);
      if (!st.glass && ps.some(p => p.y < 13 * T)) { st.glass = true; Sfx.play('seesawGlass'); FX.flash(43 * T, 12 * T, 160, '#fff6d8', 0.2); FX.shards(42 * T, 12 * T, 34, ['#ff9d8a', '#ffe08a', '#9fd0ff', '#c9f0b0', '#ffffff'], 620); FX.shards(45 * T, 12 * T, 30, ['#ff9d8a', '#ffe08a', '#9fd0ff', '#ffffff'], 520); fxShake(0.35); hitStop(0.05); }
      if (st.glass && !st.chase && g.t > 1.5) { st.chase = 'run'; st.front = 24 * T; HUD.chapter('Run!', 'The tower is coming down'); Sfx.play('seesawRumble'); }
    }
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

  // ---------- drawing
  back() {
    const st = G.mst, t = reduceMotion ? 0 : st.ang, sp = (k, r, n, col, sk) => artSprite('sawg' + k, r * 2 + 8, r * 2 + 8, r + 4, r + 4, c => CASTLE.gear(c, r, n, col, { spokes: sk }), 1.3), put = (s, x, y, a) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); blitSprite(s, 0, 0); ctx.restore(); };
    Lumen.look({ day: 1 - st.inn * 0.22, dayCol: st.inn > 0.5 ? '#efdcff' : '#ffffff', rays: 0.3 * (1 - st.inn), haze: 0.06 * (1 - st.inn) });
    if (st.inn > 0.05) for (const p of G.players) if (p.alive) Lumen.lamp(p.x + PW / 2, p.y + PH / 2, 150, '#ffe0b4', 0.62 * st.inn); // (a little light goes with them, so they are found in the dark tower)
    Props.draw('back');
    if (Cam.see(46 * T, 62 * T, 760)) {
      // the clock's hands, and its wheels behind and beside it
      const X = 46.6 * T, Y = 52.4 * T; put(artSprite('sawh1', 60, 160, 30, 130, SEESAWart.hand(120, 7), 1.3), X, Y, -t * 0.12 - 0.9); put(artSprite('sawh2', 60, 200, 30, 176, SEESAWart.hand(168, 5), 1.3), X, Y, -t * 0.7);
      for (const [k, r, n, col, sk, x, y, v] of [['a', 118, 22, '#b98a3e', 6, 34.6, 73.6, 0.35], ['b', 70, 13, '#8d8799', 5, 40.6, 76.6, -0.59], ['c', 92, 17, '#c08a4a', 5, 57.2, 65.4, 0.42], ['d', 52, 10, '#d9a548', 4, 52.6, 67.4, -0.71], ['e', 60, 11, '#8d8799', 5, 31.4, 60.6, 0.6], ['f', 44, 9, '#d9a548', 4, 34.8, 62.4, -0.73], ['c', 92, 17, '#c08a4a', 5, 54.6, 48.6, -0.3]]) if (Cam.see(x * T, y * T, r + 20)) put(sp(k, r, n, col, sk), x * T, y * T, t * v);
      Lumen.lamp(X, Y, 330, '#ffc27a', 0.8);
      // the chains the pans hang on
      CASTLE.chain(59.4 * T, 50.4 * T, 59.4 * T, 71.6 * T, 1.2, '#b98a3e'); CASTLE.chain(60.8 * T, 50.4 * T, 60.8 * T, 71.6 * T, 0.9, '#6b6478'); put(sp('d', 52, 10, '#d9a548', 4), 60.1 * T, 50 * T, -t * 1.5);
      for (const [x, y] of [[29, 74.6], [44.8, 75], [60.8, 75.6], [36, 57.4], [55.4, 57.6], [30, 45]]) CASTLE.torch(x * T, y * T, 1);
      if (!Lumen.on() || true) CASTLE.shaft(32.5 * T, 65 * T, 80, 300, 0.5, 1);
    }
    if (Cam.see(48 * T, 28 * T, 700)) { for (const [x, y] of [[35, 33.6], [60.4, 33.6], [37, 21], [59, 21]]) CASTLE.torch(x * T, y * T, 1.05); CASTLE.shaft(31 * T, 31 * T, 54, 330, 0.55, 1); CASTLE.shaft(43 * T, 12.6 * T, 200, 520, st.glass ? 0.8 : 0.45, 1, '255,220,170'); Lumen.lamp(43 * T, 14 * T, 260, '#ffd49a', 0.7); }
    if (st.bats !== undefined && st.bats < 4) { ctx.fillStyle = 'rgba(40,24,50,0.9)'; for (let i = 0; i < 9; i++) { const u = st.bats * (0.7 + i * 0.05), x = 48 * T + Math.sin(i * 2.4 + u * 2.2) * (80 + u * 130), y = 22 * T - 60 - u * 40 + Math.cos(i * 1.7 + u * 3) * 60, f = Math.sin(st.bats * 26 + i) * 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 7, y - 8 - f, x - 15, y - f); ctx.quadraticCurveTo(x - 9, y + 1 - f * 0.4, x, y + 5); ctx.quadraticCurveTo(x + 9, y + 1 - f * 0.4, x + 15, y - f); ctx.quadraticCurveTo(x + 7, y - 8 - f, x, y); ctx.fill(); } }
  },
  beam(b) {
    if (!Cam.see(b.x, b.y, 320)) return; const pl = artSprite('sawp' + b.half, b.half * 2 + 20, 30, b.half + 10, 8, SEESAWart.plank(b.half), 1.35), ang = Math.atan(b.rise * b.t / b.half) + Math.sin(G.clock * 40) * 0.012 * b.wob;
    if (b.sled) { // on its chimney, then with the piece of it that broke off
      const sl = G.mst.sl, th = Math.atan(b.tan || 0), sh = sl.state === 'crack' ? Math.sin(G.clock * 60) * 2 : 0, st = artSprite('sawstump', 60, 60, 30, 8, SEESAWart.stump, 1.35); ctx.save(); ctx.translate(b.x + sh, b.y + 12 + b.fy); if (sl.state === 'go') ctx.rotate(th); if (b.dead) ctx.rotate(-b.fa * 0.6); blitSprite(st, 0, 0); ctx.restore();
      const a = Math.atan(b.rise * b.t / b.half + (b.tan || 0)) + Math.sin(G.clock * 40) * 0.02 * b.wob; ctx.save(); ctx.translate(b.x + sh, b.y + b.fy); ctx.rotate(a + b.fa); blitSprite(pl, 0, 0); ctx.restore(); return;
    }
    if (b.plank) { ctx.save(); ctx.translate(b.x, b.y + 11 + b.fy); if (b.dead) ctx.rotate(b.fa * 0.4); const s = artSprite('sawpost', 44, 640, 22, 4, c => { Brush.stones(c, -13, 6, 26, 630, '#b3786a', 17, { row: 11, moss: 0.4, round: true }); Brush.stones(c, -19, 2, 38, 10, '#d39a86', 18, { row: 10, moss: 0 }); c.fillStyle = '#3b3446'; circleOn(c, 0, 1, 6); c.fill(); }, 1.35); blitSprite(s, 0, 0); ctx.restore(); }
    else if (!b.dead) blitSprite(artSprite('saws' + b.stand, 60, b.stand + 20, 30, b.stand + 12, SEESAWart.stand(b.stand), 1.35), b.x, b.fl);
    ctx.save(); ctx.translate(b.x, b.y + b.fy); ctx.rotate(ang + b.fa); blitSprite(pl, 0, 0); ctx.restore();
  },
  // the long roof in pieces, and what is in the way
  roofRun(st) {
    const sl = st.sl, art = SEESAWart, R = SEESAW.ride, pic = i => artSprite('sawrun' + i, 122, R.x0 + i * 120 + 60 > R.gaps[1][1] ? 830 : 610, 1, 178, art.run(i), 1.35);
    // (painted ahead of time, one piece now and then, while they are still in the tower)
    if (st.part >= 1 && st.warm < sl.bits.length && ++st.tick % 14 === 0) pic(st.warm++);
    if (!Cam.see((R.x0 + R.x1) / 2, 900, 2900)) return;
    for (const w of sl.way) if (w.k === 'duck' && Cam.see(w.x, w.y - 60, 200) && st.front < w.x) { ctx.save(); ctx.translate(w.x, w.y - 58); blitSprite(artSprite('sawlegs', 130, 150, 65, 66, art.bridgeLegs, 1.35), 0, 0); ctx.restore(); }
    for (const c of sl.bits) { if (c.state === 'fall' && c.y > 1000) continue; const y = seesawRoof(c.x + 60); if (!Cam.see(c.x + 60, y + 120 + c.y, 420)) continue; ctx.save(); ctx.translate(c.x + 60 + (c.state === 'shake' ? Math.sin(G.clock * 70 + c.x) * 2 : 0), y + c.y); if (c.a) ctx.rotate(c.a); blitSprite(pic(c.i), -60, 0); ctx.restore(); }
    for (const w of sl.way) {
      if (!Cam.see(w.x, w.y - 60, 200)) continue; const fall = Math.max(0, st.front - w.x), y = w.y + fall * fall * 0.02;
      if (w.k === 'pot') { if (w.done !== 2) { ctx.save(); ctx.translate(w.x, y); ctx.rotate(Slope.slope(seesawRoof, w.x) * 0.8); blitSprite(artSprite('sawpots', 100, 100, 50, 80, art.pots, 1.35), 0, 0); ctx.restore(); } else { ctx.save(); ctx.translate(w.x, y); ctx.beginPath(); ctx.rect(-50, -30, 100, 60); ctx.clip(); blitSprite(artSprite('sawpots', 100, 100, 50, 80, art.pots, 1.35), 0, 0); ctx.restore(); } }
      else { const k = (w.done === 2 || w.hit) && w.t < 1 ? Math.sin(w.t * 34) * 0.08 * (1 - w.t) : 0; ctx.save(); ctx.translate(w.x, y - 58 - (w.hit && w.t < 0.3 ? Math.sin(w.t / 0.3 * 3.14) * 9 : 0)); ctx.rotate(k + (w.done === 2 ? 0.05 : 0)); blitSprite(artSprite('sawbridge', 150, 124, 75, 108, art.bridge, 1.35), 0, 0); ctx.restore(); if (!fall) Lumen.lamp(w.x, w.y - 92, 130, '#ffcf8a', 0.6); }
    }
  },
  draw() {
    const st = G.mst, art = SEESAWart, sp = (k, w, h, ox, oy, f) => artSprite('saw' + k, w, h, ox, oy, f, 1.35), put = (s, x, y, a = 0) => { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); blitSprite(s, 0, 0); ctx.restore(); };
    this.roofRun(st);
    // the falling roofs, in columns
    for (const c of st.cols) {
      if (c.state === 'fall' && c.y > 1100) continue; const x = c.x * T, w = c.w * T, y = c.s.y * T, W2 = (c.s.x1 - c.s.x0 + 1) * T, H2 = c.s.h * T; if (!Cam.see(x + w / 2, y + H2 / 2 + c.y, H2 * 1.5 + 200)) continue;
      const s = sp('roof' + c.s.k, W2 + 24, H2 + 162, 12, 156, art.roofs(c.s)), sh = c.state === 'shake' ? Math.sin(G.clock * 70 + x) * 2 : 0, e0 = c.x === c.s.x0 ? 12 : 0, e1 = c.x + c.w > c.s.x1 ? 12 : 0.4;
      ctx.save(); ctx.translate(x + w / 2 + sh, y + c.y + (c.state === 'fall' ? H2 / 2 : 0)); if (c.a) ctx.rotate(c.a); if (c.state === 'fall') ctx.translate(0, -H2 / 2); ctx.beginPath(); ctx.rect(-w / 2 - e0, -156, w + e0 + e1, H2 + 162); ctx.clip(); blitSprite(s, c.s.x0 * T - x - w / 2, 0); ctx.restore();
    }
    if (!st.stackDown && Cam.see(3060, 430, 200)) blitSprite(sp('chim', 80, 104, 10, 8, art.chimney), 3030, 390);
    for (const [x, y, id] of [[52, 12, 0], [59, 12, 1], [275.6, 42, 1], [271.7, 42, 0]]) { const up = st.cols.find(c => c.x <= x && c.x + 2 > x); if (up && up.state === 'ok' && Cam.see(x * T, y * T, 200)) { if (y === 42) { ctx.fillStyle = '#6b4a36'; ctx.fillRect(x * T - 2, y * T - 130, 4, 130); ctx.fillStyle = '#ffd873'; circle(x * T, y * T - 132, 5); ctx.fill(); } ctx.save(); ctx.translate(x * T, y * T - 126); HTDart.flag(ctx, G.clock, { x, col: id ? C.bo : C.pip }); ctx.restore(); } }
    if (Cam.see(276.6 * T, 42 * T, 160) && st.sl.state !== 'end') blitSprite(sp('parap', 74, 44, 6, 34, art.parapet), 275.9 * T, 42 * T);
    Props.draw('mid');
    // the skylight
    if (Cam.see(43.5 * T, 12 * T, 260)) { ctx.fillStyle = '#4a3a52'; if (!st.sky.off) { ctx.fillRect(39 * T, 12 * T, 270, 9); ctx.fillStyle = '#8b7a96'; ctx.fillRect(39 * T, 12 * T, 270, 2.4); if (st.glass) { ctx.strokeStyle = '#4a3a52'; ctx.lineWidth = 3; for (const [a, b] of [[0, -20], [30, -34], [240, -30], [270, -16]]) { ctx.beginPath(); ctx.moveTo(39 * T + a, 12 * T); ctx.lineTo(39 * T + a + 6, 12 * T + b); ctx.stroke(); } } else blitSprite(sp('glass', 274, 66, 2, 62, art.glass), 39 * T, 12 * T); } }
    // seesaws and what hits them
    const w1 = st.wts[0], w2 = st.wts[1], rope = (x, y0, y1) => { ctx.strokeStyle = '#4c2f20'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); ctx.strokeStyle = '#c9a872'; ctx.lineWidth = 1.6; ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]); };
    if (Cam.see(w1.x, w1.y, 400)) { if (w1.state !== 'fall' && w1.state !== 'down') rope(w1.x, 80 * T - 104, w1.y + 2); put(sp('sack', 90, 84, 45, 14, art.sack), w1.x, w1.y, w1.state === 'up' && !reduceMotion ? Math.sin(G.clock * 1.4) * 0.05 : 0); }
    if (Cam.see(w2.x, w2.y, 400)) { ctx.fillStyle = '#3b3446'; circle(w2.x, 42.2 * T, 11); ctx.fill(); ctx.fillStyle = '#d9a548'; circle(w2.x, 42.2 * T, 7); ctx.fill(); if (w2.state !== 'fall' && w2.state !== 'down') CASTLE.chain(w2.x, 42.4 * T, w2.x, w2.y + 4, 1); put(sp('wt', 60, 94, 30, 4, art.weight), w2.x, w2.y); }
    for (const w of st.wts) { const L = w.lever; if (!Cam.see(L.x, L.y, 60)) continue; ctx.save(); ctx.translate(L.x, L.y - 5); ctx.rotate(-0.6 + L.a * 1.2); ctx.fillStyle = '#3b3446'; rr(-3, -34, 6, 34, 2); ctx.fill(); ctx.fillStyle = L.on ? '#8fd957' : '#e2574c'; circle(0, -36, 8); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; circle(2, -39, 2.4); ctx.fill(); ctx.restore(); ctx.fillStyle = '#4a4356'; rr(L.x - 17, L.y - 11, 34, 12, 4); ctx.fill(); ctx.fillStyle = '#8d8799'; rr(L.x - 15, L.y - 10, 30, 3, 1.5); ctx.fill(); }
    for (const b of st.beams) this.beam(b);
    // the clock's hammer, its frame, the pendulum, the pans
    if (Cam.see(33 * T, 74 * T, 420)) { const hx = st.b2.x - 80 - 118 * 0.0, hy = 80 * T - 34 - 24 - 126; put(sp('ham', 80, 156, 40, 24, art.hammer), hx, hy, st.ham.a); ctx.fillStyle = '#3b3446'; }
    if (Cam.see(49 * T, 68 * T, 460)) { const m = st.pend, x = m.x + 48, y = m.y; ctx.save(); ctx.translate(49 * T, 62 * T); ctx.rotate(-st.pa); ctx.fillStyle = '#5c3e12'; ctx.fillRect(-5, 0, 10, 284); ctx.fillStyle = '#d9a548'; ctx.fillRect(-3.4, 0, 6.8, 284); ctx.fillStyle = '#ffedb0'; ctx.fillRect(1, 0, 1.6, 284); ctx.restore(); ctx.fillStyle = '#3b3446'; circle(49 * T, 62 * T + 4, 12); ctx.fill(); ctx.fillStyle = '#d9a548'; circle(49 * T, 62 * T + 4, 7); ctx.fill(); put(sp('bob', 104, 92, 52, 4, art.bob), x, y); }
    for (const m of st.pans) if (!m.off && Cam.see(m.x + 43, m.y, 90)) { ctx.strokeStyle = '#8a6a30'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(m.x + 6, m.y); ctx.lineTo(m.x + 43, m.y - 44); ctx.lineTo(m.x + 80, m.y); ctx.stroke(); put(sp('pan', 92, 26, 46, 4, art.pan), m.x + 43, m.y); }
    // bells
    if (Cam.see(48 * T, 27 * T, 760)) {
      for (const b of st.bells) { ctx.strokeStyle = '#6b4a36'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(b.x + (b.x > 1440 ? 40 : -40), 15 * T); ctx.lineTo(b.x, b.y - 26); ctx.stroke(); put(sp('bell' + (b.rung ? 1 : 0), 64, 64, 32, 6, c => CASTLE.bell(c, 50, b.rung ? '#ffc53d' : '#8d8799')), b.x, b.y - 26, b.a * 0.5); if (b.rung) Lumen.lamp(b.x, b.y, 90, '#ffd06a', 0.5); else if (st.bells.find(q => !q.rung) === b) { ctx.strokeStyle = `rgba(255,224,138,${0.5 + 0.4 * Math.sin(G.clock * 5)})`; ctx.lineWidth = 2.5; circle(b.x, b.y, 38 + Math.sin(G.clock * 5) * 3); ctx.stroke(); } }
      const g = st.gb; if (g.state === 'hang' || g.state === 'sway') CASTLE.chain(48 * T, 14.4 * T, g.x, g.y + 6, 1.6, '#8d8799'); put(sp('great', 220, 226, 110, 14, c => CASTLE.bell(c, 190, '#c98f3a')), g.x, g.y, g.a + g.rot);
    }
    // the gargoyle
    if (!st.stackDown && Cam.see(st.garg.x, st.garg.y, 160)) { const g = st.garg, on = g.state === 'sit' && st.gw > 0 ? Math.sin(G.clock * 50) * 0.05 : 0; put(sp('garg', 96, 84, 48, 76, art.gargoyle), g.x, g.y, g.a + on); }
    // the hay cart, its back half
    if (Cam.see(SEESAW.hay.x + 100, SEESAW.gy, 400)) { put(sp('straw0', 220, 66, 8, 26, art.straw(0)), SEESAW.hay.x, SEESAW.hay.top); this.crowd(st); }
    Pickups.draw();
  },
  // townsfolk round the cart: they wait, look up, and cheer
  crowd(st) {
    const t = G.clock, up = st.leap[0] || st.leap[1], x0 = SEESAW.hay.x, gy = SEESAW.gy; for (let i = 0; i < 8; i++) {
      const x = x0 + [-88, -56, -24, 232, 262, 290, 322, 352][i], j = st.done ? Math.abs(Math.sin(t * 7 + i * 1.3)) * 16 : up ? Math.abs(Math.sin(t * 5 + i)) * 4 : Math.sin(t * 1.4 + i) * 0.8, s = 0.9 + (i % 3) * 0.1, col = ['#7c5aa8', '#4f9a7a', '#d9a548', '#a8505a', '#5f86b8', '#8a9a4a', '#b86a9a', '#4a7a9a'][i], f = x < x0 ? 1 : -1; ctx.save(); ctx.translate(x, gy - j); ctx.scale(s * f, s);
      ctx.fillStyle = 'rgba(26,14,34,0.25)'; ctx.beginPath(); ctx.ellipse(0, j / s + 1, 12, 3, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = Brush.dark(col, 0.3); rr(-10, -26, 20, 26, 7); ctx.fill(); ctx.fillStyle = col; rr(-9, -26, 17, 25, 7); ctx.fill(); ctx.fillStyle = '#f3cfa4'; circle(0, -34, 10); ctx.fill(); ctx.fillStyle = ['#8a5a35', '#e8c86a', '#4a3a44'][i % 3]; if (i & 1) { ctx.beginPath(); ctx.arc(0, -36, 10.4, 3.1, 6.3); ctx.fill(); } else { ctx.fillStyle = Brush.lite(col, 0.2); ctx.beginPath(); ctx.moveTo(-12, -39); ctx.lineTo(1, -56); ctx.lineTo(12, -39); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = '#2a1a2c'; const ey = up || st.done ? -37 : -34; circle(3, ey, 1.5); ctx.fill(); circle(-2.6, ey, 1.5); ctx.fill(); if (!up && !st.done) { ctx.strokeStyle = '#2a1a2c'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(0.4, -31.4, 2.6, 0.3, 2.8); ctx.stroke(); } if (up || st.done) { ctx.beginPath(); ctx.ellipse(0.6, -30.4, 2.4, st.done ? 2.6 : 1.8, 0, 0, 6.3); ctx.fill(); }
      ctx.strokeStyle = Brush.dark(col, 0.15); ctx.lineWidth = 4.4; ctx.lineCap = 'round'; ctx.beginPath(); for (const d of [-1, 1]) { ctx.moveTo(d * 8, -20); if (st.done) ctx.lineTo(d * 15, -38 + Math.sin(t * 9 + i + d) * 3); else ctx.lineTo(d * 11, -9); } ctx.stroke(); ctx.restore();
    }
    for (let i = 0; i < 9; i++) { const u = i / 8, x = 278.6 * T + u * 15.6 * T, y = gy - 148 + Math.sin(u * 3.14) * 34; if (i) { ctx.strokeStyle = 'rgba(60,34,50,0.8)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x - 15.6 * T / 8, gy - 148 + Math.sin((i - 1) / 8 * 3.14) * 34); ctx.lineTo(x, y); ctx.stroke(); } ctx.fillStyle = ['#ff9d6a', '#ffd873', '#8fd0ff'][i % 3]; ctx.beginPath(); ctx.ellipse(x, y + 13, 8, 10, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = 'rgba(255,255,230,0.75)'; ctx.beginPath(); ctx.ellipse(x, y + 14, 4, 6, 0, 0, 6.3); ctx.fill(); if (i & 1) Lumen.lamp(x, y + 13, 110, '#ffcf8a', 0.6); }
  },
  drawTop() {
    const st = G.mst; if (Cam.see(SEESAW.hay.x + 100, SEESAW.gy, 400)) { blitSprite(artSprite('sawstraw1', 220, 66, 8, 26, SEESAWart.straw(1), 1.35), SEESAW.hay.x, SEESAW.hay.top + 3); blitSprite(artSprite('sawcart', 230, 90, 12, 8, SEESAWart.cart, 1.35), SEESAW.hay.x, SEESAW.hay.top); }
    // a wheel close to the lens in the clockwork
    if (Cam.on && st.inn > 0.05 && Cam.see(46 * T, 66 * T, 520)) { const t = reduceMotion ? 0 : st.ang; ctx.save(); ctx.globalAlpha = 0.92 * st.inn; ctx.translate(28.4 * T, 82.7 * T); ctx.rotate(t * 0.3); blitSprite(artSprite('sawfront', 176, 176, 88, 88, c => CASTLE.gear(c, 84, 15, '#4a3a4c', { spokes: 5 }), 1.3), 0, 0); ctx.restore(); }
  },
  hud() {
    const st = G.mst, ps = G.players; HUD.count(0, c => { c.scale(1.05, 1.05); PICKUP_ART.gem(c, 0); }, Pickups.got, Pickups.total); if (G.mode !== 'play') return;
    if (st.part === 2 && st.gb.state === 'hang') HUD.count(1, c => { c.translate(0, -9); c.scale(0.36, 0.36); CASTLE.bell(c, 50, '#ffc53d'); }, st.bells.filter(b => b.rung).length, st.bells.length);
    // the low end needs somebody; and the moment to jump
    const own = (b, s) => ps.findIndex((p, k) => b.on[k] && (seesawCx(p) - b.x) * s > b.half * 0.25);
    for (const b of [st.b1, st.b3, st.b4]) { const lo = b.home, hi = -lo, k = own(b, lo); if (k >= 0) { const o = ps[1 - k], s = Math.sign(seesawCx(o) - b.x), near = o.alive && !o.grounded && o.vy > 100 && Math.abs(seesawCx(o) - b.x) < b.half + 40 && s === hi; if (near) HUD.prompt(k, 'jump', 'Now!'); else if (o.alive && !st.fly[1 - k] && !b.on[1 - k] && Math.abs(seesawFeet(o) - b.fl) < 220 && G.time < 60) HUD.point(b.x + hi * (b.half - 12), seesawSurf(b, b.x + hi * b.half) - 8, { id: 1 - k }); } }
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
