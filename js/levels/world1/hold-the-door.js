/* Pip & Bo - 1-1 Hold the Door (rebuilt Dec 2026): one long walk through the meadow, always "one holds, the other goes".
   1 The Meadow Gate   a stream to hop, then a gatehouse: one stands on the button, the other walks through and does the
                       same from the far side.
   2 Mill Creek        a drawbridge the same way, with fish that leap at whoever crosses.
   3 The Big Balloon   hop on the bellows and the balloon rises with your friend in the basket; a second bellows up top.
   4 Run!              both step on their pads, the farm gates open, and a giant hay bale breaks loose behind them. Two
                       lanes: each lane's buttons open the other lane's gates. At the end, dive into the ditch.
   5 The Old Windmill  the bale is a stepping stone in the pond. The sails spin too fast to ride until somebody holds the
                       brake; ride a basket up to the tower, then hold the brake up there for your friend.
   This level is the example for the big moving-camera levels: Land + Props + Movers + Pickups + Pools (js/stage.js). */
'use strict';

const HTD = {
  gy: 26 * T,                                   // the meadow's ground
  basket: { x: 93 * T + 8, w: 104, top: 16 * T - 8 },    // the balloon's basket: how high it may rise
  bellows: [[88 * T, 26 * T], [102 * T, 16 * T]],
  pads: [[125, 19], [125, 15]],                 // the chase starts from here: Bo's lane below, Pip's above
  bale: { r: 95, x0: 111.4 * T, ditch: [180 * T, 184 * T], edge: 188 * T, rest: 193.5 * T },
  hub: { x: 213 * T, y: 445, r: 290 },
  // where the bale's foot runs: along the corners of the steps
  slope: x => (x < 122 * T ? 16 * T : x > 170 * T ? 26 * T : 20 * T + (x - 122 * T) / 8),
};
const HTD_LAND = Land.make(240, 34, m => {
  // 1 the meadow and the gatehouse
  m.ground(0, 1, 15); m.ground(2, 2, 19); m.ground(0, 18, 26); m.fill(9, 25, 8, 1); m.fill(11, 24, 4, 1);
  m.ground(19, 22, 32); m.ground(23, 51, 26); m.fill(27, 25, 4, 1);
  m.fill(37, 13, 5, 10, '%'); m.wall(37, 21, 5, 6, 'b'); m.fill(39, 23, 1, 3, 'A');
  m.put(4, 25, '1'); m.put(6, 25, '2'); m.put(33, 25, 'a'); m.put(45, 25, 'a'); m.put(43, 25, 'F');
  // 2 the creek
  m.put(49, 25, 'b'); m.ground(52, 63, 32); m.fill(52, 26, 12, 1, 'X'); m.ground(64, 97, 26); m.put(67, 25, 'b'); m.put(70, 25, 'F');
  m.fill(74, 25, 8, 1); m.fill(76, 24, 4, 1);
  // 3 the cliff
  m.ground(98, 121, 16); m.put(105, 15, 'F');
  // 4 the farm lanes: steps of one down every eight columns, planks four above
  for (let k = 0; k < 6; k++) { const x = 122 + k * 8; m.ground(x, x + 7, 20 + k); m.fill(x, 16 + k, 8, 1, '='); }
  m.fill(122, 16, 2, 1, '.'); m.fill(122, 19, 1, 1, '%');                                   // the way down, with a crate to climb back up
  m.fill(139, 18, 3, 1, '.'); m.fill(151, 19, 3, 1, '.');
  for (const x of [133, 151, 159]) m.fill(x, 19 + Math.floor((x - 122) / 8), 1, 1, '%');   // logs to hop
  m.put(125, 19, 'g'); m.put(125, 15, 'g'); m.fill(128, 17, 1, 3, 'S'); m.fill(128, 12, 1, 4, 'S');
  m.put(136, 16, 'c'); m.fill(143, 19, 1, 3, 'B');
  m.put(148, 22, 'd'); m.fill(156, 16, 1, 4, 'C');
  m.put(158, 19, 'e'); m.fill(166, 22, 1, 3, 'D');
  m.ground(170, 187, 26); m.clear(180, 26, 4, 3); m.wall(180, 26, 4, 3, 'e');
  // 5 the pond, the mill and the tower
  m.ground(188, 198, 32); m.ground(199, 239, 26); m.put(200, 25, 'F'); m.put(205, 25, 'f');
  for (const [x, w] of [[19, 4], [52, 12], [188, 11]]) m.wall(x, 27, w, 7, 'e');
  m.fill(225, 15, 15, 11, '%'); m.put(228, 14, 'f'); m.put(233, 14, 'E');
});

(() => {
  const LV = LEVELS.find(l => l.name === 'Hold the Door');
  for (const k of ['map', 'signs', 'medals']) delete LV[k];
  Object.assign(LV, HTD_LAND, {
    mode: 'holdthedoor', big: true, respawn: 'safe', recordName: 'Hold the Door 2', ownArt: 'AXSBCD',
    cam: { zoom: 1.45, min: 0.78, look: 100, pad: [170, 110], y: 0.7 },
    theme: { scene: 'meadow', terrain: 'meadow' },
    tip: 'One of you holds, the other goes. Then swap ends!',
    switches: {
      A: { plate: 'a', type: 'gate' }, X: { plate: 'b', type: 'bridge' },
      S: { plate: 'g', type: 'gate', all: true, hold: Infinity },
      B: { plate: 'c', type: 'gate', hold: 5 }, C: { plate: 'd', type: 'gate', hold: 5 }, D: { plate: 'e', type: 'gate', hold: 5 },
    },
    signs: [
      { x: 30 * T, y: HTD.gy - T, text: 'Stand on the button\nto lift the gate', post: true },
      { x: 47.2 * T, y: HTD.gy, text: 'Hold the bridge!', post: true },
      { x: 85.6 * T, y: HTD.gy, text: 'Hop on the bellows', post: true },
      { x: 119.4 * T, y: 16 * T, text: 'One low,\none high', post: true },
      { x: 177.4 * T, y: HTD.gy, text: 'Ditch!', post: true, size: 19 },
      { x: 208.7 * T, y: HTD.gy, text: 'Sail brake', post: true },
    ],
  });
})();

Object.assign(Sfx.extra, {
  htdPump() { this.noise(0.22, { f: 500, to: 180, vol: 0.09 }); this.tone(150, 0.12, 'sine', 0.06, 90); },
  htdRoar() { this.noise(0.5, { f: 260, to: 120, vol: 0.06 }); this.tone(52, 0.4, 'sawtooth', 0.035, 44); },
  htdCrack(p) { this.noise(0.12, { f: 1800, to: 500, vol: 0.09 }); this.tone(190 * (p || 1), 0.08, 'square', 0.03, 90); },
  htdBrake() { this.tone(740, 0.35, 'sawtooth', 0.02, 420); this.noise(0.3, { f: 3000, to: 1400, vol: 0.03 }); },
  htdFire() { this.noise(0.35, { f: 700, to: 300, vol: 0.05 }); },
});

/* ---------- paintings ---------- */
const HTDart = {
  gatehouse(c) {
    // origin: the middle of the passage, on the ground. The passage (150 wide, 90 high) stays open
    const S = '#b3a69c';
    c.fillStyle = 'rgba(30,20,50,0.25)'; c.beginPath(); c.ellipse(0, 2, 96, 6, 0, 0, 6.3); c.fill();
    Brush.stones(c, -75, -390, 150, 300, S, 5, { moss: 1.4 });
    // buttresses beside the passage are only paint: the way through stays wide
    for (const s of [-1, 1]) { Brush.stones(c, s * 75 - 9, -330, 18, 330, Brush.dark(S, 0.1), 7 + s, { row: 13, round: true }); c.fillStyle = Brush.dark(S, 0.35); c.fillRect(s * 75 - 12, -334, 24, 6); c.fillStyle = Brush.lite(S, 0.3); c.fillRect(s * 75 - 12, -336, 24, 3); }
    // the arch
    for (let i = 0; i < 11; i++) { const p = (u, r0, r1) => { const a = Math.PI * (1 + u / 11); return [Math.cos(a) * r0, -84 + Math.sin(a) * r1]; }, q = [p(i, 68, 14), p(i + 1, 68, 14), p(i + 1, 88, 46), p(i, 88, 46)]; c.fillStyle = i === 5 ? '#e2d5c6' : Brush.mix('#c9bcaf', '#a39792', (i * 7 % 5) / 5); c.beginPath(); for (const [x, y] of q) c.lineTo(x, y); c.closePath(); c.fill(); c.strokeStyle = 'rgba(42,24,56,0.65)'; c.lineWidth = 1.4; c.lineJoin = 'round'; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(q[3][0] * 0.97, q[3][1] + 2.4); c.lineTo(q[2][0] * 0.97, q[2][1] + 2.4); c.stroke(); }
    // a shield over the arch: an orange and a blue half
    c.save(); c.translate(0, -150); c.fillStyle = '#3a2a40'; const sh = r => { c.beginPath(); c.moveTo(-r, -r); c.lineTo(r, -r); c.lineTo(r, r * 0.2); c.quadraticCurveTo(r * 0.8, r * 1.1, 0, r * 1.5); c.quadraticCurveTo(-r * 0.8, r * 1.1, -r, r * 0.2); c.closePath(); }; sh(24); c.fill(); sh(21); c.save(); c.clip(); c.fillStyle = C.pip; c.fillRect(-24, -24, 24, 60); c.fillStyle = C.bo; c.fillRect(0, -24, 24, 60); c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(-24, -24, 48, 9); c.restore(); c.strokeStyle = '#ffd873'; c.lineWidth = 2.4; sh(21); c.stroke(); c.restore();
    // windows, warm inside
    for (const [x, y, w, h] of [[-38, -250, 20, 40], [38, -250, 20, 40], [0, -330, 24, 34]]) {
      c.fillStyle = '#5a4b4a'; rrOn(c, x - w / 2 - 4, y - h / 2 - 5, w + 8, h + 10, 6); c.fill(); c.save(); c.beginPath(); c.moveTo(x - w / 2, y + h / 2); c.lineTo(x - w / 2, y - h * 0.2); c.quadraticCurveTo(x, y - h * 0.75, x + w / 2, y - h * 0.2); c.lineTo(x + w / 2, y + h / 2); c.closePath(); c.clip(); const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, '#4a2f3a'); g.addColorStop(1, '#f4a94c'); c.fillStyle = g; c.fillRect(x - w, y - h, w * 2, h * 2); c.strokeStyle = '#3a2a2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x, y + h); c.moveTo(x - w, y); c.lineTo(x + w, y); c.stroke(); c.restore();
      c.fillStyle = '#7a6a64'; c.fillRect(x - w / 2 - 6, y + h / 2 + 3, w + 12, 5); c.fillStyle = '#6fae4c'; for (let i = 0; i < 5; i++) { circleOn(c, x - w / 2 + i * w / 4, y + h / 2 + 1, 4.4); c.fill(); } for (let i = 0; i < 4; i++) { c.fillStyle = ['#ff7f8e', '#ffd447', '#ffffff', '#ff9fd0'][i]; circleOn(c, x - w / 2 + 2 + i * w / 3.6, y + h / 2 - 2.5 + (i & 1) * 2, 2); c.fill(); }
    }
    // the parapet
    c.fillStyle = Brush.dark(S, 0.4); c.fillRect(-90, -396, 180, 10); for (let i = 0; i < 9; i++) { c.fillStyle = Brush.dark(S, 0.3); c.beginPath(); c.moveTo(-86 + i * 20, -388); c.lineTo(-74 + i * 20, -388); c.lineTo(-78 + i * 20, -374); c.lineTo(-86 + i * 20, -374); c.closePath(); c.fill(); }
    Brush.stones(c, -92, -412, 184, 18, Brush.lite(S, 0.08), 9, { moss: 0, row: 9 }); for (let i = 0; i < 5; i++) Brush.stones(c, -92 + i * 39, -436, 28, 25, Brush.lite(S, 0.1), 20 + i, { moss: 0.5, row: 12 });
    // roof lantern and flagpoles
    for (const s of [-1, 1]) { c.fillStyle = '#6b4a36'; c.fillRect(s * 64 - 2, -500, 4, 66); c.fillStyle = '#ffd873'; circleOn(c, s * 64, -502, 4.5); c.fill(); }
    // ivy
    const R = Brush.rng(77); for (let i = 0; i < 150; i++) { const u = R(), x = -72 + u * 40 + R(-10, 10) - u * 20, y = -92 - u * 230 + R(-12, 12); Brush.leaf(c, x, y, R(6, 11), R(0, 6.28), R.pick(['#4e8b3f', '#6aa94a', '#3b7440', '#86c05a'])); }
  },
  flag(c, t, q) { const f = reduceMotion ? 0 : t * 4 + q.x; c.fillStyle = q.col; c.beginPath(); c.moveTo(2, 0); for (let i = 0; i <= 8; i++) c.lineTo(2 + i * 5.4, Math.sin(f - i * 0.75) * i * 0.7 + i * 0.6); for (let i = 8; i >= 0; i--) c.lineTo(2 + i * 5.4 - (i === 4 ? 0 : 0), 24 - i * 0.9 + Math.sin(f - i * 0.75 + 0.3) * i * 0.7); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.moveTo(2, 2); for (let i = 0; i <= 8; i++) c.lineTo(2 + i * 5.4, 2 + Math.sin(f - i * 0.75) * i * 0.7 + i * 0.6); for (let i = 8; i >= 0; i--) c.lineTo(2 + i * 5.4, 7 + Math.sin(f - i * 0.75) * i * 0.7 + i * 0.5); c.fill(); },
  portcullis(c) {
    // 22 wide, 112 high, foot at 0
    for (const y of [-100, -74, -48, -22]) { c.fillStyle = '#3b3446'; rrOn(c, -13, y - 3.5, 26, 7, 2); c.fill(); c.fillStyle = '#8d8799'; c.fillRect(-12, y - 3, 24, 1.8); }
    for (const x of [-9, 0, 9]) { c.fillStyle = '#4a4356'; rrOn(c, x - 2.6, -116, 5.2, 108, 1.5); c.fill(); c.fillStyle = '#a7a1b5'; c.fillRect(x + 0.4, -115, 1.4, 106); c.fillStyle = '#ffc53d'; c.beginPath(); c.moveTo(x - 4, -9); c.lineTo(x + 4, -9); c.lineTo(x, 0); c.closePath(); c.fill(); }
    for (const y of [-100, -74, -48, -22]) for (const x of [-9, 0, 9]) { c.fillStyle = '#d7d2e0'; circleOn(c, x, y, 1.9); c.fill(); c.fillStyle = 'rgba(40,30,60,0.5)'; circleOn(c, x - 0.6, y + 0.7, 0.9); c.fill(); }
  },
  leaf(c) {
    // one leaf of the drawbridge: 180 long from its hinge at 0, 0, its walking side up
    Brush.boards(c, 0, 0, 180, 13, '#b5793f', 3, { row: 13, nails: 0 }); for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(42,20,40,0.55)'; c.fillRect(i * 20 + 19, 0, 1.4, 13); c.fillStyle = 'rgba(255,235,190,0.4)'; c.fillRect(i * 20 + 1, 0.4, 17, 1.6); }
    Brush.beam(c, 0, 18, 176, 17, 8, '#7d5230', 4); for (const x of [30, 92, 154]) { c.fillStyle = '#3b3446'; rrOn(c, x - 4, -1, 8, 24, 2); c.fill(); c.fillStyle = '#9b95a8'; c.fillRect(x - 3, 0, 1.6, 22); for (const y of [4, 18]) { c.fillStyle = '#d7d2e0'; circleOn(c, x, y, 1.6); c.fill(); } }
  },
  bridgePost(c) { Brush.stones(c, -19, -86, 38, 92, '#a89c96', 31, { round: true, row: 13 }); c.fillStyle = '#8a7d78'; c.fillRect(-23, -92, 46, 9); c.fillStyle = '#d3c8bf'; c.fillRect(-23, -94, 46, 3.4); c.fillStyle = '#6b4a36'; c.beginPath(); c.moveTo(-25, -93); c.lineTo(0, -122); c.lineTo(25, -93); c.closePath(); c.fill(); for (let j = 0; j < 4; j++) for (let i = 0; i < 6 - j; i++) { c.fillStyle = (i + j) & 1 ? '#c75f43' : '#d9744f'; rrOn(c, -22 + j * 4 + i * 7.6, -101 - j * 7, 8, 9, 3); c.fill(); } c.fillStyle = '#3b3446'; circleOn(c, 0, -64, 8); c.fill(); c.fillStyle = '#8d8799'; circleOn(c, 0, -64, 5.4); c.fill(); c.fillStyle = '#3b3446'; circleOn(c, 0, -64, 2); c.fill(); },
  fish(c) { c.fillStyle = '#c4532f'; c.beginPath(); c.moveTo(-13, 0); c.lineTo(-25, -10); c.quadraticCurveTo(-21, 0, -25, 10); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-6, -8); c.quadraticCurveTo(0, -18, 8, -8); c.closePath(); c.fill(); const g = c.createLinearGradient(0, -11, 0, 11); g.addColorStop(0, '#ff9a4d'); g.addColorStop(0.55, '#f2743a'); g.addColorStop(1, '#ffe3b8'); c.fillStyle = g; c.beginPath(); c.ellipse(1, 0, 18, 10.5, 0, 0, 6.3); c.fill(); c.strokeStyle = 'rgba(140,50,30,0.5)'; c.lineWidth = 1; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-9 + i * 5, 0, 5, -1, 1); c.stroke(); } c.fillStyle = '#e8622f'; c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(-8, 8, -10, 14); c.quadraticCurveTo(2, 12, 5, 4); c.closePath(); c.fill(); c.fillStyle = '#fff'; circleOn(c, 11, -3, 4.4); c.fill(); c.fillStyle = '#2a1838'; circleOn(c, 12.3, -3, 2.3); c.fill(); c.fillStyle = '#fff'; circleOn(c, 13, -3.9, 0.8); c.fill(); c.strokeStyle = '#7c2c1c'; c.lineWidth = 1.6; c.beginPath(); c.arc(17, 3, 3, 2.2, 4.2); c.stroke(); },
  balloon(c) {
    // origin: the mouth of the bag; the bag stands above it, 250 wide
    const w = 125, h = 292, Y = u => -8 - u * h, rad = u => (u > 0.56 ? w * Math.sqrt(Math.max(0, 1 - ((u - 0.56) / 0.44) ** 2)) : 15 + (w - 15) * Math.sin(u / 0.56 * 1.5708) ** 1.1), bag = k => { c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo(-rad(i / 40) * k, Y(i / 40)); for (let i = 40; i >= 0; i--) c.lineTo(rad(i / 40) * k, Y(i / 40)); c.closePath(); };
    bag(1); c.fillStyle = '#7a2436'; c.fill(); c.save(); bag(0.992); c.clip(); const cols = ['#e2574c', '#fff0d0', '#ffb93d', '#fff0d0', '#e2574c', '#fff0d0', '#3fa9b8'];
    [1, 0.82, 0.58, 0.32, 0.1].forEach((k, i) => { bag(k); c.fillStyle = cols[i]; c.fill(); c.strokeStyle = 'rgba(80,24,50,0.35)'; c.lineWidth = 1.5; c.stroke(); });
    // a band of badges round its middle
    c.fillStyle = 'rgba(63,120,150,0.95)'; c.beginPath(); c.moveTo(-w - 4, -172); c.quadraticCurveTo(0, -138, w + 4, -172); c.lineTo(w + 4, -210); c.quadraticCurveTo(0, -176, -w - 4, -210); c.closePath(); c.fill(); c.strokeStyle = '#ffd873'; c.lineWidth = 3; c.beginPath(); c.moveTo(-w - 4, -172); c.quadraticCurveTo(0, -138, w + 4, -172); c.moveTo(-w - 4, -210); c.quadraticCurveTo(0, -176, w + 4, -210); c.stroke();
    for (let i = -2; i <= 2; i++) { const x = i * 46 * (1 - Math.abs(i) * 0.06), y = -174 - i * i * 4.2 + 1; c.save(); c.translate(x, y); c.scale(1 - Math.abs(i) * 0.16, 1); c.fillStyle = i & 1 ? C.bo : C.pip; circleOn(c, 0, 0, 12); c.fill(); c.strokeStyle = '#fff6e2'; c.lineWidth = 2.4; c.stroke(); c.fillStyle = '#fff6e2'; circleOn(c, -3.6, -2, 2); c.fill(); circleOn(c, 3.6, -2, 2); c.fill(); c.strokeStyle = '#fff6e2'; c.lineWidth = 1.8; c.beginPath(); c.arc(0, 1, 5, 0.5, 2.6); c.stroke(); c.restore(); }
    let g = c.createRadialGradient(52, -230, 10, 0, -170, 190); g.addColorStop(0, 'rgba(255,250,225,0.55)'); g.addColorStop(0.35, 'rgba(255,240,200,0.1)'); g.addColorStop(0.6, 'rgba(60,20,70,0.05)'); g.addColorStop(1, 'rgba(50,16,70,0.55)'); c.fillStyle = g; c.fillRect(-w - 10, -h - 20, w * 2 + 20, h + 30);
    g = c.createLinearGradient(0, -90, 0, 0); g.addColorStop(0, 'rgba(255,190,90,0)'); g.addColorStop(1, 'rgba(255,190,90,0.55)'); c.fillStyle = g; c.fillRect(-w, -90, w * 2, 92); c.restore();
    c.fillStyle = '#7a2436'; rrOn(c, -17, -9, 34, 9, 3); c.fill(); c.fillStyle = '#ffd873'; c.fillRect(-16, -8, 32, 2.4);
  },
  basketBack(c) { Brush.boards(c, -52, -30, 104, 34, '#8a5a35', 12, { row: 8, nails: 0 }); c.fillStyle = 'rgba(30,14,40,0.45)'; c.fillRect(-52, -30, 104, 34); },
  basket(c) {
    c.translate(0, 9); c.scale(1, 0.82);
    // the front of the basket: 104 wide, from -22 to 16 round its floor
    const g = c.createLinearGradient(-52, 0, 52, 0); g.addColorStop(0, '#8f5f33'); g.addColorStop(0.7, '#cf9552'); g.addColorStop(1, '#b67c41'); c.fillStyle = '#5b3a24'; rrOn(c, -53, -21, 106, 39, 7); c.fill(); c.fillStyle = g; rrOn(c, -51, -20, 102, 36, 6); c.fill(); c.save(); c.clip();
    for (let j = 0; j < 6; j++) for (let i = 0; i < 18; i++) { const x = -54 + i * 6.2 + (j & 1 ? 3.1 : 0), y = -17 + j * 6; c.fillStyle = 'rgba(70,36,20,0.55)'; rrOn(c, x, y + 1.4, 5.4, 4.6, 2); c.fill(); c.fillStyle = 'rgba(255,220,160,' + (0.22 + (i + j) % 3 * 0.07) + ')'; rrOn(c, x, y, 5.4, 3.4, 1.7); c.fill(); } c.restore();
    c.fillStyle = '#6b4426'; rrOn(c, -55, -25, 110, 8, 4); c.fill(); c.fillStyle = '#e3ad69'; rrOn(c, -54, -25, 108, 3.4, 1.7); c.fill(); c.fillStyle = '#6b4426'; rrOn(c, -53, 13, 106, 6, 3); c.fill();
    for (const x of [-34, 34]) { c.fillStyle = '#d9c39a'; c.beginPath(); c.ellipse(x, 6, 7, 10, 0, 0, 6.3); c.fill(); c.fillStyle = '#b89b6c'; c.beginPath(); c.ellipse(x - 1.6, 8, 5, 7.6, 0, 0, 6.3); c.fill(); c.strokeStyle = '#6b4a36'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, -4); c.lineTo(x, -18); c.stroke(); }
  },
  bellowsTop(c) { Brush.boards(c, -33, -9, 66, 9, '#c98b4e', 9, { row: 9, nails: 0 }); c.fillStyle = '#ffc53d'; for (const x of [-24, 0, 24]) { circleOn(c, x, -4.5, 2.2); c.fill(); } c.strokeStyle = '#5b3a24'; c.lineWidth = 1.3; rrOn(c, -33, -9, 66, 9, 2.5); c.stroke(); },
  bale(c) {
    const r = HTD.bale.r, R = Brush.rng(8), straw = ['#f7d774', '#e9bf55', '#fbe59a', '#d9a63f', '#efc95f'];
    for (let i = 0; i < 420; i++) { const a = R(0, 6.28), q = r - R(2, 16), b = a + R(-0.2, 0.2); c.strokeStyle = R.pick(straw); c.lineWidth = R(1.2, 2.6); c.lineCap = 'round'; c.beginPath(); c.moveTo(Math.cos(a) * q, Math.sin(a) * q); c.lineTo(Math.cos(b) * (r + R(0, 9)), Math.sin(b) * (r + R(0, 9))); c.stroke(); }
    c.fillStyle = '#e3b64e'; circleOn(c, 0, 0, r - 4); c.fill();
    // rolled up layers: soft bands of straw, thick with stalks that point every way
    for (let q = 10; q < r - 2; q += 9.5) { c.strokeStyle = 'rgba(150,98,34,0.4)'; c.lineWidth = 2.6; c.beginPath(); for (let a = 0; a <= 6.4; a += 0.13) c.lineTo(Math.cos(a) * (q + a * 1.5 + Math.sin(a * 9 + q) * 1.1), Math.sin(a) * (q + a * 1.5 + Math.sin(a * 9 + q) * 1.1)); c.stroke(); }
    for (let i = 0; i < 1500; i++) { const a = R(0, 6.28), q = Math.sqrt(R()) * (r - 5), l = R(5, 15), t = a + 1.57 + R(-0.55, 0.55); c.strokeStyle = Brush.a(R() < 0.2 ? R.pick(['#a8742c', '#8fa04a', '#b98534']) : R.pick(straw), R(0.55, 0.95)); c.lineWidth = R(0.9, 2); c.beginPath(); c.moveTo(Math.cos(a) * q - Math.cos(t) * l / 2, Math.sin(a) * q - Math.sin(t) * l / 2); c.lineTo(Math.cos(a) * q + Math.cos(t) * l / 2, Math.sin(a) * q + Math.sin(t) * l / 2); c.stroke(); }
    for (let i = 0; i < 9; i++) { const a = R(0, 6.28), q = R(20, r - 14); c.fillStyle = R.pick(['#ff7f6a', '#ffffff', '#7fa0ff']); for (let k = 0; k < 5; k++) { circleOn(c, Math.cos(a) * q + Math.cos(k * 1.257) * 2.6, Math.sin(a) * q + Math.sin(k * 1.257) * 2.6, 2); c.fill(); } c.fillStyle = '#ffd447'; circleOn(c, Math.cos(a) * q, Math.sin(a) * q, 1.5); c.fill(); }
    // twine round its rim
    c.strokeStyle = '#a34a34'; c.lineWidth = 4; circleOn(c, 0, 0, r - 13); c.stroke(); c.strokeStyle = '#e8836a'; c.lineWidth = 1.6; c.setLineDash([5, 3]); circleOn(c, 0, 0, r - 13.6); c.stroke(); c.setLineDash([]);
  },
  baleLight(c) { const r = HTD.bale.r + 4, g = c.createRadialGradient(r * 0.36, -r * 0.42, r * 0.1, 0, 0, r); g.addColorStop(0, 'rgba(255,250,210,0.5)'); g.addColorStop(0.45, 'rgba(255,240,190,0.04)'); g.addColorStop(0.75, 'rgba(60,24,40,0.2)'); g.addColorStop(1, 'rgba(50,18,50,0.55)'); c.fillStyle = g; circleOn(c, 0, 0, r); c.fill(); },
  cart(c) {
    // the hay cart on the cliff, its tail to the right; origin on the ground under its middle
    for (const s of [-1, 1]) { c.save(); c.translate(s * 58, -25); c.strokeStyle = '#4c2f20'; c.lineWidth = 7; circleOn(c, 0, 0, 23); c.stroke(); c.strokeStyle = '#b5793f'; c.lineWidth = 3.6; c.stroke(); for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.strokeStyle = '#8a5a35'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(4, 0); c.lineTo(21, 0); c.stroke(); } c.fillStyle = '#ffc53d'; circleOn(c, 0, 0, 5); c.fill(); c.fillStyle = '#8a5a35'; circleOn(c, 0, 0, 2.4); c.fill(); c.restore(); }
    Brush.boards(c, -98, -52, 196, 16, '#a8623c', 6, { row: 8 }); Brush.beam(c, -98, -40, -160, -6, 7, '#8a5a35', 3); for (const x of [-92, -40, 14]) Brush.beam(c, x, -48, x - 4, -96, 7, '#8a5a35', 5); Brush.boards(c, -100, -92, 118, 12, '#c0774a', 8, { row: 12 }); Brush.boards(c, -100, -74, 118, 10, '#b56c42', 9, { row: 10 });
  },
  fence(c) { // a farm gate, seen a little from the front: 118 high, 34 wide. Foot at 0
    Brush.boards(c, -17, -112, 34, 112, '#c98b4e', 6, { up: true, row: 11.4, nails: 0 }); for (let i = 0; i < 3; i++) { c.fillStyle = '#e3ad69'; c.beginPath(); c.moveTo(-17 + i * 11.4, -111); c.lineTo(-11.3 + i * 11.4, -119); c.lineTo(-5.6 + i * 11.4, -111); c.closePath(); c.fill(); }
    Brush.beam(c, -14, -14, 14, -98, 8, '#a8623c', 5); for (const y of [-100, -12]) { Brush.boards(c, -19, y - 6, 38, 12, '#a8623c', y + 200, { row: 12 }); }
    c.strokeStyle = 'rgba(60,30,30,0.6)'; c.lineWidth = 1.2; c.strokeRect(-17, -112, 34, 112);
  },
  log(c) { c.fillStyle = 'rgba(30,20,50,0.25)'; c.beginPath(); c.ellipse(0, 1, 27, 4, 0, 0, 6.3); c.fill(); const g = c.createLinearGradient(0, -30, 0, 0); g.addColorStop(0, '#b07a4c'); g.addColorStop(1, '#5e3b28'); c.fillStyle = g; rrOn(c, -21, -30, 46, 30, 13); c.fill(); c.strokeStyle = 'rgba(50,26,24,0.5)'; c.lineWidth = 1.2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-6, -26 + i * 4.6); c.quadraticCurveTo(8, -28 + i * 4.8, 23, -24 + i * 4); c.stroke(); } c.fillStyle = '#6b4630'; c.beginPath(); c.ellipse(-9, -15, 12, 15, 0, 0, 6.3); c.fill(); c.fillStyle = '#e6bd86'; c.beginPath(); c.ellipse(-9, -15, 10, 12.8, 0, 0, 6.3); c.fill(); c.strokeStyle = '#a8703f'; for (const k of [0.75, 0.5, 0.25]) { c.beginPath(); c.ellipse(-9, -15, 10 * k, 12.8 * k, 0, 0, 6.3); c.stroke(); } for (let i = 0; i < 9; i++) { c.fillStyle = i & 1 ? '#6fae4c' : '#8cc85e'; circleOn(c, 2 + i * 2.4, -29 + (i % 3), 3); c.fill(); } },
  posts(c, _t, q) { },
  mill(c) {
    // the windmill's body: 445 -> the hub 335 above the ground. origin on the ground
    const h = 372, X = u => 96 - u * 34; c.fillStyle = 'rgba(30,20,50,0.25)'; c.beginPath(); c.ellipse(0, 3, 118, 7, 0, 0, 6.3); c.fill();
    c.save(); c.beginPath(); c.moveTo(-X(0), 0); c.lineTo(-X(1), -h); c.lineTo(X(1), -h); c.lineTo(X(0), 0); c.closePath(); c.clip(); c.fillStyle = '#efe2c8'; c.fillRect(-120, -h, 240, h);
    const R = Brush.rng(12); for (let i = 0; i < 260; i++) { c.fillStyle = Brush.a(R.pick(['#ffffff', '#c9b48f', '#d8c7a4']), R(0.08, 0.3)); c.beginPath(); c.ellipse(R(-96, 96), -R(0, h), R(4, 18), R(2, 6), 0, 0, 6.3); c.fill(); }
    for (const y of [-96, -200, -296]) { for (let i = -3; i <= 3; i++) Brush.beam(c, i * 30 * (1 + y * 0.0009), y, i * 30 * (1 + y * 0.0009) + (i & 1 ? 16 : -16), y - 96, 6, '#7d5230', i + 9); Brush.beam(c, -110, y, 110, y, 11, '#8a5a35', y); }
    Brush.stones(c, -110, -66, 220, 70, '#a89c96', 44, { row: 14 });
    let g = c.createLinearGradient(-100, 0, 100, 0); g.addColorStop(0, 'rgba(40,20,64,0.55)'); g.addColorStop(0.5, 'rgba(40,20,64,0.08)'); g.addColorStop(0.72, 'rgba(255,240,200,0.18)'); g.addColorStop(1, 'rgba(40,20,64,0.16)'); c.fillStyle = g; c.fillRect(-120, -h, 240, h); c.restore();
    // door and windows
    c.fillStyle = '#5b3a24'; rrOn(c, -25, -64, 50, 64, 20); c.fill(); c.save(); rrOn(c, -21, -60, 42, 62, 17); c.clip(); Brush.boards(c, -21, -60, 42, 62, '#c0623f', 5, { up: true, row: 9 }); c.restore(); c.fillStyle = '#ffc53d'; circleOn(c, 12, -28, 3); c.fill();
    for (const [x, y, s] of [[-34, -142, 15], [34, -142, 15], [0, -236, 16]]) { c.fillStyle = '#7d5230'; rrOn(c, x - s - 4, y - s - 5, s * 2 + 8, s * 2 + 10, 5); c.fill(); const w = c.createLinearGradient(0, y - s, 0, y + s); w.addColorStop(0, '#ffe9a8'); w.addColorStop(1, '#f0a04a'); c.fillStyle = w; rrOn(c, x - s, y - s, s * 2, s * 2, 3); c.fill(); c.strokeStyle = '#7d5230'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - s); c.lineTo(x, y + s); c.moveTo(x - s, y); c.lineTo(x + s, y); c.stroke(); c.fillStyle = '#c0623f'; for (const d of [-1, 1]) { rrOn(c, x + d * (s + 9) - 5, y - s - 2, 10, s * 2 + 4, 2); c.fill(); } c.fillStyle = '#6fae4c'; for (let i = 0; i < 6; i++) { circleOn(c, x - s + i * s * 0.4, y + s + 5, 4.4); c.fill(); c.fillStyle = i & 1 ? '#6fae4c' : '#ff8fa0'; } }
    // the cap: thatch
    c.fillStyle = '#5b3a24'; rrOn(c, -76, -h - 6, 152, 14, 6); c.fill(); g = c.createLinearGradient(-80, 0, 80, 0); g.addColorStop(0, '#8a5a35'); g.addColorStop(0.7, '#e0ac5c'); g.addColorStop(1, '#b98544'); c.fillStyle = g; c.beginPath(); c.moveTo(-84, -h); c.quadraticCurveTo(-74, -h - 96, 0, -h - 112); c.quadraticCurveTo(74, -h - 96, 84, -h); c.closePath(); c.fill(); c.save(); c.clip(); for (let i = 0; i < 170; i++) { const x = R(-84, 84), y = -h - R(-4, 110); c.strokeStyle = R.pick(['rgba(255,232,170,0.5)', 'rgba(90,52,30,0.4)']); c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x * 1.08, y + R(10, 20)); c.stroke(); } c.restore(); c.fillStyle = '#ffd873'; circleOn(c, 0, -h - 116, 7); c.fill();
  },
  sail(c) {
    // one arm, from the hub out along +x, 290 long
    const r = HTD.hub.r; Brush.beam(c, 0, 0, r - 4, 0, 13, '#9c6a40', 2); c.save(); c.beginPath(); c.rect(52, 7, r - 74, 60); c.clip(); const g = c.createLinearGradient(0, 7, 0, 67); g.addColorStop(0, '#fff8e6'); g.addColorStop(1, '#e8d3ac'); c.fillStyle = g; c.fillRect(52, 7, r, 60); c.fillStyle = 'rgba(226,87,76,0.85)'; for (let i = 0; i < 3; i++) c.fillRect(78 + i * 74, 7, 30, 60); c.restore();
    for (let i = 0; i <= 9; i++) Brush.beam(c, 52 + i * (r - 74) / 9, 4, 52 + i * (r - 74) / 9, 70, 3.6, '#8a5a35', i); for (const y of [7, 37, 68]) Brush.beam(c, 50, y, r - 20, y, 4.4, '#8a5a35', y);
  },
  tower(c) {
    // the look-out tower on the right: 450 wide, 330 high (its foot in the ground), origin at its top left corner
    Brush.stones(c, 0, 0, 450, 336, '#b3a69c', 61, { moss: 1.2, row: 17 }); Brush.stones(c, -8, -2, 466, 20, '#c9bdb1', 62, { row: 10, moss: 0 }); c.fillStyle = 'rgba(40,20,64,0.35)'; c.fillRect(-4, 18, 458, 5); for (let i = 0; i < 16; i++) { c.fillStyle = '#8f847e'; c.beginPath(); c.moveTo(4 + i * 29, 18); c.lineTo(20 + i * 29, 18); c.lineTo(15 + i * 29, 34); c.lineTo(9 + i * 29, 34); c.closePath(); c.fill(); }
    for (const [x, y] of [[70, 130], [210, 130], [350, 130], [140, 230], [280, 230]]) { c.fillStyle = '#5a4b4a'; rrOn(c, x - 15, y - 30, 30, 58, 14); c.fill(); const g = c.createLinearGradient(0, y - 26, 0, y + 24); g.addColorStop(0, '#5a3642'); g.addColorStop(1, '#f4a94c'); c.fillStyle = g; rrOn(c, x - 10, y - 25, 20, 48, 10); c.fill(); c.strokeStyle = '#3a2a2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 25); c.lineTo(x, y + 23); c.stroke(); c.fillStyle = '#8f847e'; c.fillRect(x - 18, y + 26, 36, 6); }
    const R = Brush.rng(79); for (let i = 0; i < 260; i++) { const u = R(), x = 6 + R(0, 60) * (1 - u) + R(-6, 6), y = 330 - u * 280; Brush.leaf(c, x, y, R(7, 12), R(0, 6.28), R.pick(['#4e8b3f', '#6aa94a', '#3b7440', '#86c05a'])); }
  },
  gondola(c) { c.fillStyle = '#4c2f20'; c.beginPath(); c.moveTo(-45, 0); c.lineTo(45, 0); c.lineTo(36, 24); c.lineTo(-36, 24); c.closePath(); c.fill(); c.save(); c.beginPath(); c.moveTo(-43, 1); c.lineTo(43, 1); c.lineTo(34.6, 22); c.lineTo(-34.6, 22); c.closePath(); c.clip(); Brush.boards(c, -45, 0, 90, 24, '#d08a4c', 4, { row: 8, nails: 0 }); c.restore(); c.fillStyle = '#ffc53d'; rrOn(c, -47, -3, 94, 5, 2.5); c.fill(); c.fillStyle = '#fff0b0'; c.fillRect(-45, -2.6, 90, 1.5); for (const x of [-40, 40]) { c.fillStyle = '#6b4a36'; c.fillRect(x - 1.6, -46, 3.2, 46); } },
  roof(c) { c.fillStyle = '#7a2436'; c.beginPath(); c.moveTo(-50, 0); c.quadraticCurveTo(0, -30, 50, 0); c.closePath(); c.fill(); for (let i = 0; i < 6; i++) { c.fillStyle = i & 1 ? '#fff0d0' : '#e2574c'; c.beginPath(); c.moveTo(-49 + i * 16.4, -0.5); c.quadraticCurveTo(-41 + i * 16.4, 8, -32.8 + i * 16.4, -0.5); const x0 = -49 + i * 16.4, x1 = x0 + 16.4; c.lineTo(x1 * 0.4, -14.5 + Math.abs(x1) * 0.1); c.lineTo(x0 * 0.4, -14.5 + Math.abs(x0) * 0.1); c.closePath(); c.fill(); } },
  scarecrow(c, t) { const w = reduceMotion ? 0 : Math.sin(t * 1.6) * 0.04; c.save(); c.rotate(w); Brush.beam(c, 0, 0, 0, -86, 6, '#8a5a35', 2); Brush.beam(c, -36, -58, 36, -62, 5, '#8a5a35', 3); c.fillStyle = '#4b7bb0'; c.beginPath(); c.moveTo(-15, -64); c.lineTo(15, -66); c.lineTo(19, -24); c.lineTo(-18, -22); c.closePath(); c.fill(); c.fillStyle = '#d9744f'; for (const s of [-1, 1]) { c.save(); c.translate(s * 12, -60); c.rotate(s * 0.05); c.fillRect(s > 0 ? 0 : -24, -6, 24, 13); c.restore(); } c.fillStyle = '#e8bb52'; for (const x of [-38, 38]) for (let i = 0; i < 5; i++) c.fillRect(x - 5 + i * 2.4, -60, 1.6, 12 + (i % 3) * 3); c.fillStyle = '#ffd98a'; circleOn(c, 0, -80, 14); c.fill(); c.fillStyle = '#5b3a24'; circleOn(c, -5, -82, 2); c.fill(); circleOn(c, 5, -82, 2); c.fill(); c.strokeStyle = '#5b3a24'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, -78, 6, 0.4, 2.7); c.stroke(); c.fillStyle = '#8a5a35'; c.beginPath(); c.ellipse(0, -90, 22, 4.6, 0, 0, 6.3); c.fill(); c.beginPath(); c.moveTo(-13, -91); c.lineTo(-7, -110); c.lineTo(9, -108); c.lineTo(13, -91); c.closePath(); c.fill(); c.fillStyle = '#e2574c'; c.fillRect(-13, -96, 26, 4); c.restore(); },
};

MODES.holdthedoor = {
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump', bo: '<kbd>←</kbd><kbd>→</kbd> move <kbd>↑</kbd> jump' },
  medals: { bronze: 'Both reach the tower door', goals: [{ key: 'time', gold: 210, silver: 330 }, { key: 'apples', gold: 24, silver: 14, more: true, word: 'apple' }, { key: 'falls', gold: 2, silver: 6, word: 'fall' }] },
  medalValues() { return { apples: Pickups.got }; },
  stats() { return [['Apples', Pickups.got + ' of ' + Pickups.total]]; },

  setup(st, L) {
    const B = HTD.basket, gy = HTD.gy;
    Object.assign(st, { part: 0, h: 0, want: 0, flame: 0, wait: 0, vyWas: [0, 0], leaf: 0, port: 0, gates: { S: 0, B: 0, C: 0, D: 0 }, fish: [55.5, 60.4].map((x, i) => ({ x: x * T, t: -1.2 - i * 1.7, y: 0 })), ang: 0.5, spin: 1.3, tilt: 1, broke: [] });
    st.basket = Movers.add({ kind: 'basket', x: B.x, y: gy - 14, w: B.w, h: 14 });
    st.bel = HTD.bellows.map(([x, y]) => Object.assign(Movers.add({ kind: 'bellows', x: x - 3, y: y - 30, w: 66, h: 10 }), { rest: y - 30, dip: 0, was: [false, false] }));
    st.gon = [0, 1, 2, 3].map(i => Movers.add({ kind: 'gondola', i, x: 0, y: 0, w: 90, h: 12, off: true }));
    st.raft = Movers.add({ kind: 'raft', x: HTD.bale.rest - 66, y: gy + 200, w: 132, h: 20, off: true });
    this.baleReset(st);
    this.sails(st, 0);
    Pools.add({ x: 19 * T - 2, y: gy + 18, w: 4 * T + 4, h: 170 }); Pools.add({ x: 52 * T - 2, y: gy + 22, w: 12 * T + 4, h: 170 }); Pools.add({ x: 188 * T - 2, y: gy + 18, w: 11 * T + 4, h: 170 });
    // apples: a trail to follow, and some for the brave
    const A = (n, x0, y0, x1, y1, up) => Pickups.line('apple', n, x0 * T, y0 * T, x1 * T, y1 * T, up);
    A(3, 11.6, 23.2, 14.4, 23.2, 0); A(3, 18.6, 24.6, 23.4, 24.6, 50); A(3, 55, 24.9, 61, 24.9, 0); A(3, 76.5, 23.2, 79.5, 23.2, 0); A(1, 95, 13.4, 95, 13.4, 0); A(3, 110, 15, 114, 15, 0);
    A(3, 138.6, 17, 142.4, 17, 34); A(2, 151.5, 21.4, 152.6, 20.6, 0); A(3, 150.6, 18, 154.4, 18, 34); A(2, 172, 24.9, 175, 24.9, 0); A(1, 193.5, 22.6, 193.5, 22.6, 0);
    const Hb = HTD.hub; for (const a of [-2.0, -1.57, -1.14]) Pickups.add('apple', Hb.x + Math.cos(a) * Hb.r, Hb.y + Math.sin(a) * Hb.r - 26);
    this.dress(gy);
  },

  // the scenery that stands in the level
  dress(gy) {
    const P = (l, x, y, box, key, paint, o) => Props.add(l, x, y, box, 'htd' + key, paint, o), art = HTDart, tr = (x, y, s, kind, seed, pal, l = 'back') => P(l, x * T, y * T + 4, [-s * 0.62, -s * 1.15, s * 0.62, 12], 'tree' + kind + s + seed, c => Brush.tree(c, 0, 0, s, pal || {}, seed, kind), { sway: 1 });
    const G1 = { leaf: '#5fa84a' }, G2 = { leaf: '#7fbf4e' }, G3 = { leaf: '#3f8a4a' }, bl = { leaf: '#ff9fc0' }, bu = (x, y, s, seed, pal = G1, l = 'back') => P(l, x * T, y * T + 3, [-s * 1.4, -s * 1.5, s * 1.4, 8], 'bush' + s + seed, c => Brush.bush(c, 0, 0, s, pal, seed));
    const rk = (x, y, s, seed) => P('back', x * T, y * T + 3, [-s * 1.4, -s * 1.4, s * 1.4, 8], 'rock' + s + seed, c => Brush.rock(c, 0, 0, s, {}, seed)), fe = (x, y, s, seed) => P('mid', x * T, y * T + 2, [-s * 1.2, -s * 1.3, s * 1.2, 6], 'fern' + s + seed, c => Brush.fern(c, 0, 0, s, {}, seed)), re = (x, y, s, seed) => P('front', x * T, y * T, [-s, -s * 1.4, s, 8], 'reed' + s + seed, c => Brush.reeds(c, 0, 0, s, {}, seed), { sway: 3 });
    // 1 the meadow
    tr(7.4, 26, 250, 'oak', 3, G1); tr(17.6, 26, 170, 'birch', 5, G2); tr(26, 26, 210, 'blossom', 4, bl); tr(35, 26, 180, 'poplar', 9, G3); bu(3, 26, 34, 2); bu(15.6, 26, 30, 5, G2); bu(24.6, 26, 28, 6); rk(23.7, 26, 22, 3); fe(10.4, 25, 26, 2); fe(24.3, 26, 24, 8); re(18.5, 26, 40, 1); re(23.4, 26, 46, 2);
    P('back', 21 * T, gy + 5, [-150, -60, 150, 8], 'fence1', c => { Brush.fence(c, -146, -62, () => 0, 38, '#b98a5c', 2); Brush.fence(c, 66, 146, () => 0, 38, '#b98a5c', 5); });
    // the gatehouse
    P('mid', 39.5 * T, gy, [-104, -512, 104, 8], 'gatehouse', art.gatehouse); for (const s of [-1, 1]) P('mid', 39.5 * T + s * 64, gy - 498, [0, -10, 50, 34], 'flag', art.flag, { live: true, col: s < 0 ? C.pip : C.bo });
    // 2 the creek and the miller's cottage
    tr(50.6, 26, 190, 'willow', 6, G2); re(51.5, 26, 48, 3); re(64.6, 26, 52, 4); re(63.9, 26, 38, 5); for (const x of [51.2, 64.8]) P('back', x * T, gy, [-30, -126, 30, 8], 'post', art.bridgePost);
    P('back', 71.6 * T, gy + 4, [-150, -230, 150, 10], 'house', c => Brush.house(c, 0, 0, 170, { wall: '#f3e3c4', roof: '#c75f43' }, 4)); tr(84, 26, 230, 'oak', 8, G1); tr(66.8, 26, 150, 'pine', 3, G3); bu(68.8, 26, 26, 7, G2); bu(75.3, 25, 26, 11); P('mid', 73 * T, gy + 2, [-22, -44, 22, 6], 'barrel', c => Brush.barrel(c, 0, 0, 38, {}, 1)); P('mid', 68.6 * T, gy + 2, [-24, -40, 24, 6], 'crate', c => Brush.crate(c, 0, 0, 32, {}, 2)); fe(81, 25, 26, 3);
    // 3 the cliff
    tr(91.2, 26, 160, 'pine', 5, G3); tr(100, 16, 240, 'pine', 7, G3); tr(108.6, 16, 200, 'oak', 11, G2); tr(116, 16, 170, 'poplar', 2, G3); bu(97.2, 26, 34, 13); rk(96.8, 26, 40, 8); bu(118, 16, 30, 3); P('mid', 114.6 * T, 16 * T, [-60, -120, 60, 8], 'crow', art.scarecrow, { live: true });
    P('mid', 109.2 * T, 16 * T, [-166, -110, 110, 8], 'cart', art.cart);
    // 4 the farm: trees and crops behind the lanes, posts under the planks
    for (const [x, s, k, sd, p] of [[124, 190, 'oak', 13, G1], [132, 150, 'birch', 4, G2], [139, 220, 'blossom', 7, bl], [147, 170, 'poplar', 3, G3], [154, 230, 'oak', 5, G2], [162, 180, 'pine', 9, G3], [172, 240, 'oak', 15, G1], [186, 170, 'birch', 8, G2]]) tr(x, 20 + clamp(Math.floor((x - 122) / 8), 0, 6), s, k, sd, p);
    for (let k = 0; k < 6; k++) for (const dx of [1, 6]) { const x = 122 + k * 8 + dx; P('back', x * T, (20 + k) * T + 4, [-12, -124, 40, 8], 'prop' + dx, c => { Brush.beam(c, 0, 0, 0, -108, 9, '#8a5a35', dx); Brush.beam(c, 0, -84, 26, -106, 6, '#7d5230', dx + 1); }); }
    P('mid', 122.5 * T, 20 * T + 2, [-24, -40, 24, 6], 'crate', c => Brush.crate(c, 0, 0, 31, {}, 2));
    for (const x of [133, 151, 159]) P('mid', (x + 0.5) * T, (20 + Math.floor((x - 122) / 8)) * T, [-30, -36, 30, 8], 'log', art.log);
    // 5 the pond and the mill
    re(187.6, 26, 50, 7); re(199.4, 26, 54, 8); tr(200.6, 26, 200, 'willow', 9, G2);  bu(219, 26, 38, 6); tr(222.2, 26, 180, 'birch', 12, G2);
    P('back', HTD.hub.x, gy + 2, [-130, -505, 130, 12], 'mill', art.mill); P('mid', 225 * T, 15 * T, [-14, -8, 464, 340], 'tower', art.tower); for (const [x, col] of [[226.2, C.pip], [238.6, C.bo]]) { P('mid', x * T, 15 * T, [-8, -128, 8, 6], 'pole', c => { c.fillStyle = '#6b4a36'; c.fillRect(-2.4, -120, 4.8, 122); c.fillStyle = '#ffd873'; circleOn(c, 0, -122, 5); c.fill(); }); P('mid', x * T, 15 * T - 118, [0, -10, 50, 34], 'flag', art.flag, { live: true, col }); }
    P('mid', 236.4 * T, 15 * T + 2, [-22, -44, 22, 6], 'barrel', c => Brush.barrel(c, 0, 0, 38, {}, 1)); P('mid', 218.9 * T, gy + 2, [-24, -40, 24, 6], 'crate', c => Brush.crate(c, 0, 0, 32, {}, 2)); P('mid', 217.6 * T, gy + 2, [-22, -44, 22, 6], 'barrel', c => Brush.barrel(c, 0, 0, 38, {}, 1));
  },

  // ---------- the hay bale
  baleReset(st) {
    const L = G.level, b = HTD.bale;
    st.chase = st.chase === 'done' ? 'done' : 'wait'; st.bt = 0; st.bale = { x: b.x0, y: 16 * T - b.r - 52, vx: 0, vy: 0, a: 0.4 };
    for (const [x, y, ch] of st.broke || []) L.grid[y][x] = ch; st.broke = [];
    for (const k of 'SBCD') if (L.sw[k]) { L.sw[k].keep = 0; }
    Cam.lead = null;
  },
  caught(st, p) {
    st.chase = 'caught'; st.bt = 1; hitStop(0.09); FX.hit(p.x + p.w / 2, p.y + p.h / 2, { k: 1.4, col: '#ffd873' }); FX.shards(p.x, p.y, 16, ['#e8bb52', '#c8922f', '#fff0b0'], 380); FX.word('SPLAT!', p.x, p.y - 34, '#ffd447', 26);
    // both start the run again; it counts as one fall
    const spot = [[125, 15], [125, 19]]; G.players.forEach(q => { G.safe[q.id] = null; G.spawnPts[q.id] = { x: (spot[q.id][0] - 2) * T, y: (spot[q.id][1] + 1) * T - PH }; }); kill(p); const o = other(p); if (o.alive) { kill(o); G.falls--; }
  },
  smash(st, x) {
    // everything of wood the bale rolls over goes to pieces
    const L = G.level, b = HTD.bale, c0 = Math.floor((x - b.r * 0.4) / T);
    for (let c = c0 - 1; c <= c0 + 2; c++) for (let y = Math.max(0, Math.floor((st.bale.y - b.r) / T)); y < Math.floor((st.bale.y + b.r) / T) + 1; y++) {
      const ch = L.grid[y] && L.grid[y][c]; if (!ch || !(ch === '=' || 'SBCD'.includes(ch))) continue;
      st.broke.push([c, y, ch]); L.grid[y][c] = '.'; FX.shards(c * T + 15, y * T + 8, ch === '=' ? 5 : 7, ['#c98b4e', '#8a5a35', '#ffd9a0'], 300); FX.dust(c * T + 15, y * T + 10, 0, 2);
      if (!(st.crackT > 0)) { Sfx.play('htdCrack', 0.8 + Math.random() * 0.5); st.crackT = 0.09; }
    }
  },
  chaseStep(st, dt) {
    const b = HTD.bale, q = st.bale, ps = G.players, L = G.level; st.crackT = (st.crackT || 0) - dt;
    if (st.chase === 'wait') { if (L.sw.S.on) { st.chase = 'loose'; st.bt = 0; Cam.show(103 * T, 7 * T, 27 * T, 15 * T, 1.15); HUD.chapter('Run!', 'The hay bale is loose'); Sfx.play('htdCrack', 0.6); } return; }
    if (st.chase === 'caught') { st.bt -= dt; if (st.bt <= 0) this.baleReset(st); else { q.x += 60 * dt; q.a += 0.6 * dt; } return; }
    if (st.chase === 'loose') { st.bt += dt; q.a = 0.4 + Math.sin(st.bt * 26) * 0.035; if (st.bt > 0.55) { st.chase = 'roll'; q.vx = 40; q.vy = -60; Sfx.play('boing'); } return; }
    if (st.chase === 'roll') {
      const last = Math.min(...ps.map(p => (p.alive ? p.x : q.x + 400))), gap = last - q.x, want = q.x > b.ditch[0] - 60 ? 215 : clamp(118 + gap * 0.35, 150, 232);
      q.vx += clamp(want - q.vx, -160 * dt, 260 * dt); q.x += q.vx * dt; q.a += q.vx * dt / b.r;
      // its foot: down the steps, bump over logs, sag into the ditch
      let foot = HTD.slope(q.x); const mid = (b.ditch[0] + b.ditch[1]) / 2, dx = Math.abs(q.x - mid); if (dx < 62) foot += 22 * Math.cos(dx / 62 * 1.57);
      const falling = q.x > b.edge + 8; q.vy += 1500 * dt; q.y += q.vy * dt;
      if (!falling && q.y > foot - b.r) { const hit = q.vy; q.y = foot - b.r; q.vy = hit > 130 ? -hit * 0.28 : 0; if (hit > 170) { FX.dust(q.x, foot, 0, 14); fxShake(Math.min(0.32, hit / 1500)); Sfx.play('stomp'); Cam.kick(0, 7); } }
      if (!falling) { this.smash(st, q.x); st.dustT = (st.dustT || 0) - dt; if (st.dustT <= 0) { st.dustT = 0.05; FX.dust(q.x - 24, foot, -1, 2); FX.leaves(q.x + 20, q.y - 40, 1, ['#e8bb52', '#c8922f']); fxShake(0.05); } st.roarT = (st.roarT || 0) - dt; if (st.roarT <= 0) { st.roarT = 0.32; Sfx.play('htdRoar'); } }
      if (Math.random() < dt * 5 && !falling) { const cx = q.x + 60; for (const x of [133, 151, 159]) if (Math.abs(q.x - (x + 0.5) * T) < 20 && q.vy > -20) q.vy = -190; }
      for (const p of ps) if (p.alive && Math.hypot(p.x + p.w / 2 - q.x, p.y + p.h / 2 - q.y) < b.r + 5) { this.caught(st, p); return; }
      Cam.lead = { x: Math.max(q.x - 40, last - 470), y: q.y + 40 };
      if (q.x > b.edge + 60 && q.y > 26 * T - 34) { st.chase = 'float'; st.bt = 0; Cam.lead = null; const pool = Pools.list[2]; for (const s of [-60, 0, 60]) Pools.splash(q.x + s, pool, 2.6); FX.word('SPLOOSH!', q.x, 24 * T, '#c4f0ff', 28); fxShake(0.4); st.freed = true; q.vy = 120; L.flags.length; Sfx.play('roundWin'); }
      return;
    }
    if (st.chase === 'float') { st.bt += dt; const k = Math.min(1, st.bt / 1.4), y = 26 * T - 26 + b.r + Math.sin(st.bt * 5) * 16 * Math.exp(-st.bt * 1.4); q.x += (b.rest - q.x) * Math.min(1, dt * 2.4); q.y += (y - q.y) * Math.min(1, dt * 5); q.a += (Math.round(q.a / 1.05) * 1.05 - q.a) * dt; if (k >= 1) { st.chase = 'done'; } }
    if (st.chase === 'done' || st.chase === 'float') { const m = st.raft; m.off = st.bt < 0.5; st.bt += st.chase === 'done' ? dt : 0; const load = m.on[0] || m.on[1] ? 5 : 0; st.load = (st.load || 0) + (load - (st.load || 0)) * Math.min(1, dt * 5); if (st.chase === 'done') q.y = 26 * T - 26 + b.r + st.load + Math.sin(st.bt * 1.7) * 1.8; Movers.to(m, q.x - m.w / 2, q.y - b.r + 5); }
  },

  // ---------- the sails
  sails(st, dt) {
    const Hb = HTD.hub, L = G.level, held = L.plates.some(p => p.letter === 'f' && p.down);
    if (held !== st.held) { st.held = held; if (dt) Sfx.play(held ? 'htdBrake' : 'whoosh'); }
    st.spin += ((held ? 0.36 : 1.5) - st.spin) * Math.min(1, dt * (held ? 2.4 : 1.6)); st.ang -= st.spin * dt;
    // too fast: the baskets swing right over and nobody can stand in them
    st.tilt = approach(st.tilt, st.spin > 0.62 ? 1 : 0, dt * 2.6);
    for (const m of st.gon) { const a = st.ang + m.i * Math.PI / 2, was = m.off; m.off = st.tilt > 0.5; if (m.off && !was) for (const p of G.players) if (p.onMover === m) { p.vy = -220; p.onMover = null; FX.word('Whoa!', p.x, p.y - 20, '#fff', 18); } m.a = a; Movers.to(m, Hb.x + Math.cos(a) * Hb.r - m.w / 2, Hb.y + Math.sin(a) * Hb.r); }
  },

  pre(dt) {
    const st = G.mst, L = G.level, ps = G.players, B = HTD.basket, gy = HTD.gy;
    // bellows and balloon
    st.bel.forEach((m, i) => {
      for (const k of [0, 1]) { if (m.on[k] && !m.was[k]) { const f = clamp(st.vyWas[k] / 560, 0.25, 1); m.dip = 1; st.want = Math.min(gy - 14 - B.top - 0, st.want + 14 + 34 * f); st.wait = 0.5; st.flame = 1; Sfx.play('htdPump'); Sfx.play('htdFire'); FX.smoke(m.x + (i ? -6 : m.w + 6), m.y + 16, 4, 'rgba(255,255,255,0.7)', 6); } m.was[k] = m.on[k]; }
      m.dip = Math.max(m.on[0] || m.on[1] ? 0.35 : 0, m.dip - dt * 3.4); Movers.to(m, m.x, m.rest + m.dip * 15);
    });
    ps.forEach((p, k) => { st.vyWas[k] = p.grounded ? 0 : p.vy; });
    st.wait -= dt; st.flame = Math.max(0, st.flame - dt * 1.8); const full = gy - 14 - B.top, rid = st.basket.on[0] || st.basket.on[1];
    if (st.wait <= 0) st.want = Math.max(0, st.want - (rid ? 13 : 70) * dt);
    st.h += clamp(st.want - st.h, -120 * dt, 150 * dt); st.top = st.h > full - 14;
    Movers.to(st.basket, B.x, gy - 14 - st.h);
    this.chaseStep(st, dt); if (G.mode !== 'play') return;
    this.sails(st, dt);
    // the gates' own movement for the pictures
    st.port = approach(st.port, L.sw.A.on ? 1 : 0, dt * 3.2); st.leaf = approach(st.leaf, L.sw.X.on ? 1 : 0, dt * 4); for (const k in st.gates) st.gates[k] = approach(st.gates[k], L.sw[k].on ? 1 : 0, dt * 5);
  },
  step(dt) {
    const st = G.mst, ps = G.players, x = Math.min(...ps.map(p => p.x)), far = Math.max(...ps.map(p => p.x)); Pickups.step(); Pools.step();
    // the fish of Mill Creek leap in turn while somebody is on the bridge
    for (const f of st.fish) {
      f.t += dt; const near = ps.some(p => p.alive && p.x > 51 * T && p.x < 65 * T); if (f.t > 2.7) f.t = near ? -0.7 : 2.6; if (f.t < 0 && f.t > -0.7 && Math.random() < dt * 14) FX.bubbles(f.x, HTD.gy + 22, 2);
      const D = 1.25; if (f.t >= 0 && f.t < D) { const u = f.t / D, y = HTD.gy + 40 - Math.sin(u * Math.PI) * 142; if (!f.up) { f.up = true; Pools.splash(f.x, Pools.list[1], 0.8); } f.vy = -Math.cos(u * Math.PI); f.y = y; f.on = true; for (const p of ps) if (p.alive && !(f.hit > 0) && Math.hypot(p.x + p.w / 2 - f.x, p.y + p.h / 2 - y) < 26) { f.hit = 1; p.vy = -230; p.vx = p.x + p.w / 2 < f.x ? -240 : 240; p.stun = Math.max(p.stun, 0.28); Sfx.play('bonk'); FX.hit(f.x, y, { k: 0.5, col: '#c4f0ff' }); } } else { if (f.on) { f.on = false; f.up = false; Pools.splash(f.x, Pools.list[1], 0.7); } }
      f.hit = (f.hit || 0) - dt;
    }
    // a new part begins when the first of them gets there
    const at = [0, 44 * T, 84 * T, 118 * T, 199 * T], names = [['The Meadow Gate', 'One holds, the other goes'], ['Mill Creek', 'Mind the fish'], ['The Big Balloon', 'Pump your friend up'], null, ['The Old Windmill', 'Brake the sails, ride a basket']];
    for (let i = st.part + 1; i < at.length; i++) if (far > at[i] && ps.some(p => p.alive && p.x > at[i])) { st.part = i; if (names[i]) HUD.chapter(...names[i]); if (i === 4 && !st.shown) { st.shown = true; Cam.show(196 * T, 1 * T, 46 * T, 27 * T, 2.2); } }
    if (st.part === 0 && !st.hello) { st.hello = true; HUD.chapter(...names[0]); }
    // (the bale behind them, the sails turning them over)
    ps.forEach(p => { p.mood = st.chase === 'roll' && p.alive ? (p.x > 179 * T ? 'scared' : 'wow') : null; });
  },
  onKill(p) { const st = G.mst; if (st.chase === 'roll' || st.chase === 'loose') this.caught(st, other(p)); },

  // ---------- drawing
  back() { Props.draw('back'); if (Cam.see(39.5 * T, 24 * T, 200)) for (const x of [37.9, 41.1]) { const f = 0.85 + 0.15 * Math.sin(G.clock * 11 + x); ctx.fillStyle = '#4c2f20'; ctx.fillRect(x * T - 2, 24.2 * T, 4, 16); ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.ellipse(x * T, 24 * T, 4.2, 8 * f, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#fff3b8'; ctx.beginPath(); ctx.ellipse(x * T, 24.1 * T, 2, 4.4 * f, 0, 0, 6.3); ctx.fill(); } },
  draw() {
    const st = G.mst, gy = HTD.gy, L = G.level, sp = (k, w, h, ox, oy, f, z = Math.max(1.01, Cam.cfg.zoom)) => artSprite('htd2' + k, w, h, ox, oy, f, z), put = (s, x, y, a = 0, sx = 1, sy = 1) => { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); blitSprite(s, 0, 0); ctx.restore(); };
    this.sp = sp; this.put = put;
    for (const x of [37.9, 41.1]) Lumen.lamp(x * T, 24 * T, 120, '#ffb057', 0.75);
    // the drawbridge
    if (Cam.see(58 * T, gy, 420)) { const lf = sp('leaf', 184, 30, 2, 4, HTDart.leaf), e = st.leaf, a = -(1 - (e < 0.5 ? 2 * e * e : 1 - 2 * (1 - e) * (1 - e))) * 1.32; for (const s of [1, -1]) { ctx.save(); ctx.translate(s > 0 ? 52 * T : 64 * T, gy); ctx.scale(s, 1); ctx.save(); ctx.rotate(a); blitSprite(lf, 0, 0); ctx.restore(); const ex = Math.cos(a) * 154, ey = Math.sin(a) * 154; ctx.strokeStyle = '#3b3446'; ctx.lineWidth = 3; ctx.setLineDash([5, 3]); ctx.beginPath(); ctx.moveTo(-24, -64); ctx.quadraticCurveTo((ex - 24) / 2, (ey - 64) / 2 + 8 + e * 14, ex, ey); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); } }
    // the portcullis slides up into the gatehouse
    if (Cam.see(39.5 * T, gy, 200)) { ctx.save(); ctx.beginPath(); ctx.rect(37 * T, gy - 90, 5 * T, 92); ctx.clip(); put(sp('port', 30, 120, 15, 118, HTDart.portcullis), 39.5 * T, gy - 84 * st.port); ctx.restore(); }
    // the bale on its cart goes behind the cart's boards
    if (st.chase === 'wait' || st.chase === 'loose' || st.chase === 'caught') this.drawBale(st);
    Props.draw('mid');
    // farm gates: they drop into the ground
    const g = sp('gate', 34, 130, 17, 126, HTDart.fence); for (const [k, x, y, h] of [['S', 128, 20, 90], ['S', 128, 16, 118], ['B', 143, 22, 90], ['C', 156, 20, 118], ['D', 166, 25, 90]]) { if (st.broke.some(b => b[0] === x) || !Cam.see(x * T, y * T, 200)) continue; const u = st.gates[k], col = LETTER_COL[L.sw[k].plate]; ctx.save(); ctx.beginPath(); ctx.rect(x * T - 10, y * T - h - 14, 50, h + 14); ctx.clip(); ctx.translate((x + 0.5) * T, y * T + u * (h - 6)); if (h < 100) ctx.scale(1, h / 118); blitSprite(g, 0, 0); ctx.fillStyle = col; circle(0, -58, 6.5); ctx.fill(); ctx.strokeStyle = 'rgba(40,20,40,0.6)'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore(); }
    // bellows
    for (const m of st.bel) { const y = m.y, base = m.rest + 30, x = m.x + m.w / 2, H2 = base - y - 9; ctx.fillStyle = '#5b3a24'; rr(m.x + 1, base - 7, m.w - 2, 7, 2.5); ctx.fill(); for (let i = 0; i < 3; i++) { const yy = y + 8 + i * H2 / 3, hh = H2 / 3; ctx.fillStyle = i & 1 ? '#8c2f3d' : '#a83c46'; ctx.beginPath(); ctx.moveTo(m.x + 7, yy); ctx.quadraticCurveTo(m.x - 1, yy + hh / 2, m.x + 7, yy + hh); ctx.lineTo(m.x + m.w - 7, yy + hh); ctx.quadraticCurveTo(m.x + m.w + 1, yy + hh / 2, m.x + m.w - 7, yy); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,200,170,0.28)'; ctx.fillRect(m.x + 8, yy + 0.6, m.w - 16, 1.4); } put(sp('belT', 70, 14, 35, 11, HTDart.bellowsTop), x, y + 9); }
    // the hose from both bellows to the burner is a wire on the cliff's face; the balloon
    if (Cam.see(95 * T, 18 * T, 560)) this.drawBalloon(st, sp, put, false);
    Pickups.draw();
    // sails: behind the heroes, baskets with a front half in drawTop
    if (Cam.see(HTD.hub.x, HTD.hub.y, 760)) {
      const Hb = HTD.hub, arm = sp('sail', 300, 84, 6, 8, HTDart.sail); for (let i = 0; i < 4; i++) put(arm, Hb.x, Hb.y, st.ang + i * Math.PI / 2);
      ctx.fillStyle = '#4c2f20'; circle(Hb.x, Hb.y, 21); ctx.fill(); ctx.fillStyle = '#c98b4e'; circle(Hb.x, Hb.y, 17); ctx.fill(); ctx.fillStyle = '#ffc53d'; circle(Hb.x, Hb.y, 9); ctx.fill(); ctx.fillStyle = '#fff0b0'; circle(Hb.x + 2, Hb.y - 3, 3); ctx.fill();
      for (const m of st.gon) { const x = m.x + m.w / 2; ctx.save(); ctx.translate(x, m.y - 46); ctx.rotate(st.tilt * (Math.PI * 0.72 + Math.sin(G.clock * 9 + m.i) * 0.25)); ctx.translate(0, 46); blitSprite(sp('roof', 104, 50, 52, 38, HTDart.roof), 0, -46); blitSprite(sp('gon', 98, 78, 49, 48, HTDart.gondola), 0, 0); ctx.restore(); }
      // the brake rope from the buttons to the hub
      ctx.strokeStyle = 'rgba(70,40,40,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(205.5 * T, gy - 6); ctx.quadraticCurveTo(208 * T, gy - 110, Hb.x - 30, Hb.y + 60); ctx.stroke(); if (st.spin < 0.7) { ctx.fillStyle = 'rgba(255,190,90,0.8)'; for (let i = 0; i < 3; i++) { const a = Math.random() * 6.28; circle(Hb.x + Math.cos(a) * 24, Hb.y + Math.sin(a) * 24, 1.6); ctx.fill(); } }
    }
    if (st.chase === 'float' || st.chase === 'done') this.drawBale(st);
    Pools.draw();
    for (const f of st.fish) if (f.on) put(sp('fish', 56, 42, 30, 22, HTDart.fish), f.x, f.y, Math.atan2(-f.vy * 1.6, 0.7) * -1);
  },
  drawBale(st) { const q = st.bale, b = HTD.bale; if (!Cam.see(q.x, q.y, 260)) return; if (st.chase !== 'float' && st.chase !== 'done') { const f = HTD.slope(q.x); ctx.fillStyle = 'rgba(30,20,50,0.22)'; ctx.beginPath(); ctx.ellipse(q.x, f + 2, 70, 7, 0, 0, 6.3); if (st.chase === 'roll') ctx.fill(); } this.put(this.sp('bale', 214, 214, 107, 107, HTDart.bale), q.x, q.y, q.a); this.put(this.sp('baleL', 202, 202, 101, 101, HTDart.baleLight), q.x, q.y); },
  drawBalloon(st, sp, put, front) {
    const m = st.basket, x = m.x + m.w / 2 + (reduceMotion ? 0 : Math.sin(G.clock * 1.1) * 0), y = m.y, sw = reduceMotion ? 0 : Math.sin(G.clock * 1.2) * 0.02;
    if (!front) {
      put(sp('balloon', 262, 312, 131, 308, HTDart.balloon), x, y - 104, sw, 1 + st.flame * 0.025, 1 + st.flame * 0.015);
      ctx.strokeStyle = '#6b4a36'; ctx.lineWidth = 2; for (const s of [-1, 1]) for (const k of [49, 34]) { ctx.beginPath(); ctx.moveTo(x + s * k, y - 24); ctx.lineTo(x + s * 14 - sw * 40, y - 106); ctx.stroke(); }
      ctx.fillStyle = '#4a4356'; rr(x - 9, y - 92, 18, 9, 3); ctx.fill(); const f = Math.max(0.25, st.flame), h = (16 + 30 * f) * (0.9 + Math.random() * 0.2); ctx.fillStyle = 'rgba(255,150,50,0.9)'; ctx.beginPath(); ctx.moveTo(x - 7, y - 92); ctx.quadraticCurveTo(x - 9, y - 92 - h * 0.5, x, y - 92 - h); ctx.quadraticCurveTo(x + 9, y - 92 - h * 0.5, x + 7, y - 92); ctx.fill(); ctx.fillStyle = '#fff3b8'; ctx.beginPath(); ctx.moveTo(x - 3.6, y - 92); ctx.quadraticCurveTo(x, y - 92 - h * 1.1, x + 3.6, y - 92); ctx.fill(); Lumen.lamp(x, y - 104, 150 + 120 * f, '#ffb057', 0.5 + 0.6 * f);
      put(sp('basB', 108, 40, 54, 32, HTDart.basketBack), x, y);
    } else put(sp('bas', 114, 48, 57, 28, HTDart.basket), x, y);
  },
  drawTop() {
    const st = G.mst; if (!this.sp) return; if (Cam.see(95 * T, 18 * T, 560)) this.drawBalloon(st, this.sp, this.put, true);
    if (st.chase === 'roll') this.drawBale(st);
    Props.draw('front');
  },
  hud() {
    const st = G.mst, L = G.level, ps = G.players; HUD.count(0, (c) => { c.scale(1.1, 1.1); PICKUP_ART.apple(c, 0); }, Pickups.got, Pickups.total);
    if (G.mode !== 'play') return;
    const on = (l, x) => L.plates.some(p => p.letter === l && p.down && (x == null || p.x === x)), zone = p => p.x;
    // the first time each thing is there to do, show the button for it; never again once it was done
    st.bel.forEach((m, i) => ps.forEach(p => { if (p.alive && st.h < 150 && !st.top && st.basket.on[1 - p.id] && m.on[p.id]) HUD.prompt(p.id, 'jump', 'Pump!'); else if (p.alive && !m.on[p.id] && st.basket.on[1 - p.id] && Math.abs(p.x - m.x) < 260 && Math.abs(p.y - m.y) < 120) HUD.point(m.x + m.w / 2, m.y - 8, { id: p.id }); }));
    ps.forEach(p => { if (p.alive && st.basket.on[p.id] && st.top) HUD.prompt(p.id, 'right', 'Hop off'); });
    if (st.chase === 'wait' && ps.every(p => p.alive && p.x > 110 * T)) L.plates.filter(q => q.letter === 'g' && !q.down).forEach(q => HUD.point(q.x * T + 15, q.y * T + 8, {}));
    if (st.chase === 'roll' && Math.max(...ps.map(p => p.x)) > 166 * T && ps.some(p => p.alive && p.x < 180 * T)) HUD.point(182 * T, 26 * T + 10, { text: 'Dive in!' });
    ps.forEach(p => { if (p.alive && p.x > 199 * T && p.y > 20 * T && !p.onMover) { const o = other(p); if (on('f') && !on('f', 205)) HUD.point(HTD.hub.x, HTD.gy - 60, { id: p.id }); } });
  },
};
