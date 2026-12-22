/* Pip & Bo - 18-3 Tide Pool Dig (rebuilt Dec 2026): one treasure hunt from low tide to sunset. Pip has the shovel, Bo has
   the bucket, all the way.
   1 X marks the spot   Pip digs, the sea runs into the hole, Bo bails. Up comes the chest, and out of the sand comes King
                        Pinch, who thinks it is his.
   2 The rock pools     dig through the dune; carry water to the dry basin until the raft floats up the cliff.
   3 The tide flats     big waves roll in: behind a rock or on top of it.
   4 The wreck          a hold full of water and a hull full of holes. Pip bangs boards over the leaks, Bo bails, and under
                        the last puddle there is only sand.
   5 The grotto         King Pinch snores on his gold. Softly now.
   6 The flood          (the peak) the sea breaks in and the gold boat shoots up the shaft: Pip digs through the ceilings, Bo
                        keeps it afloat, and claws come up from below.
   7 King Pinch         a bucket in the face, and a hole under his feet. Three times.
   One map, one camera. Painters shared by World 18: js/levels/world18/pirate-kit.js. '%' is sand Pip can dig. */
'use strict';

const TIDE = {
  gy: 20 * T, pit: [15, 17], raft: [42, 47], hold: [101, 107], plug: [103, 105], shaft: [134, 139], layers: [32, 26, 20, 14],
  rocks: [66, 74, 82], flat: [64, 91], arena: [157, 191], pond: { sup: [34, 36], A: [158, 159], B: [189, 190] }, gate: 193,
};
const TIDE_LAND = Land.make(218, 48, m => {
  // 1 the beach, the X, the dune
  m.ground(0, 41, 20); m.put(4, 19, '1'); m.put(6, 19, '2'); m.fill(15, 20, 3, 3, '%'); m.fill(26, 13, 3, 7, '%');
  // 2 the pools and the raft
  m.fill(30, 18, 2, 2); m.fill(32, 16, 10, 4); m.clear(34, 16, 3, 1); m.clear(42, 0, 6, 27); m.ground(42, 47, 27); for (const y of [24, 21, 18]) m.put(42, y, '='); m.ground(48, 91, 20); m.fill(48, 13, 9, 7); m.fill(48, 14, 2, 5, '%'); m.fill(57, 16, 2, 4);
  // 3 the flats
  m.fill(61, 14, 2, 6, '%'); for (const x of TIDE.rocks) m.fill(x, 17, 2, 3); m.clear(69, 20, 3, 1); m.clear(78, 20, 3, 1);
  // 4 the wreck
  m.ground(92, 146, 12); m.clear(92, 8, 18, 22); m.fill(92, 8, 18, 2, 'W'); m.fill(92, 10, 2, 7, 'W'); m.ground(92, 100, 20); m.fill(94, 20, 7, 1, 'W'); m.fill(100, 21, 1, 9, 'W'); m.fill(108, 10, 2, 20, 'W');
  m.ground(101, 107, 27); m.fill(103, 27, 3, 3, '%'); m.fill(106, 24, 2, 1, '='); m.fill(101, 22, 1, 1, '='); m.fill(101, 24, 1, 1, '=');
  // 5 the grotto
  m.clear(103, 30, 3, 4); m.clear(97, 34, 43, 8); m.fill(97, 34, 3, 3); m.fill(97, 40, 2, 2); m.fill(113, 41, 2, 1); m.fill(119, 41, 1, 1); m.fill(121, 41, 1, 1); m.fill(128, 34, 6, 3);
  // 6 the shaft
  m.clear(134, 0, 6, 42); for (const y of TIDE.layers) m.fill(134, y, 6, 2, '%');
  // 7 the sunset beach
  m.ground(147, 150, 16); m.ground(151, 217, 20); m.fill(161, 20, 27, 2, '%'); for (const k of ['A', 'B']) m.clear(TIDE.pond[k][0], 20, 2, 1); m.fill(TIDE.gate, 9, 1, 11, 'G'); m.put(210, 19, 'E');
});

(() => {
  const LV = LEVELS.find(l => l.name === 'Tide Pool Dig');
  for (const k of ['rooms', 'map', 'signs', 'noFalls', 'ownHUD', 'jobs', 'jobOf', 'jobSwap', 'roomWord']) delete LV[k];
  Object.assign(LV, TIDE_LAND, {
    mode: 'tidedig', big: true, respawn: 'safe', recordName: 'Tide Pool Dig 2', ownArt: 'WG', music: 'shanty', noFalls: true, passPartners: true,
    act: { label: 'dig', labels: ['dig', 'bucket'] },
    cam: { zoom: 1.45, min: 0.8, look: 90, pad: [170, 110], y: 0.66 },
    theme: { scene: 'w18shore', terrain: 'w18shore', life: '', motes: 'dust' }, scenes: ['w18shore', 'w18hold', 'w18grotto', 'w18sunset'],
    jobs: { digger: { title: 'Digger', act: 'dig', legend: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump', howTo: ['Hold dig to dig sand, in front of you, under you or over you.'] }, bailer: { title: 'Bailer', act: 'bucket', legend: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump', howTo: ['Scoop water up, turn, and throw it where you want it.'] } }, jobOf: ['digger', 'bailer'],
    tip: 'Pip digs, Bo bails! Follow the crab that stole the treasure: through the pools, the wreck and the grotto.',
    switches: { W: { plate: 'z', type: 'gate' }, G: { plate: 'y', type: 'gate' } },
    signs: [{ x: 39.6 * T, y: 16 * T, text: 'Fill it up and\nthe raft floats', post: true, size: 17 }, { x: 106.4 * T, y: 42 * T, text: 'Shhh!\nTiptoe...', post: true, size: 17 }],
  });
})();

Object.assign(Sfx.extra, {
  tpDig(k) { this.noise(0.09, { f: 1500 * (k || 1), to: 500, vol: 0.075 }); this.tone(180 * (k || 1), 0.06, 'triangle', 0.035, 110); },
  tpGlug() { [240, 190, 260].forEach((f, i) => this.tone(f, 0.09, 'sine', 0.05, f * 0.7, i * 0.08)); },
  tpScoop() { this.noise(0.16, { f: 500, to: 1500, vol: 0.07 }); this.tone(320, 0.12, 'sine', 0.04, 620); },
  tpThrow() { this.noise(0.24, { f: 1700, to: 500, vol: 0.08 }); },
  tpWave() { this.noise(1.5, { f: 260, to: 1300, vol: 0.13 }); },
  tpKing() { this.tone(110, 0.5, 'sawtooth', 0.07, 70); this.tone(165, 0.4, 'square', 0.03, 92); this.noise(0.4, { f: 500, to: 150, vol: 0.08 }); },
  tpHaha() { [180, 150, 180, 130].forEach((f, i) => this.tone(f, 0.13, 'sawtooth', 0.05, f * 0.8, i * 0.15)); },
  tpClack() { this.tone(900, 0.04, 'square', 0.04, 500); this.tone(620, 0.05, 'square', 0.035, 300, 0.05); },
  tpSlam() { this.noise(0.3, { f: 380, to: 80, vol: 0.16 }); this.tone(66, 0.28, 'sine', 0.14, 36); },
  tpSnore() { this.noise(0.8, { f: 160, to: 320, vol: 0.05 }); this.tone(62, 0.7, 'sawtooth', 0.02, 84); },
  tpNail() { this.tone(520, 0.05, 'square', 0.04, 260); this.noise(0.06, { f: 1800, to: 600, vol: 0.07 }); },
  tpWin() { [0, 4, 7, 12, 16, 19].forEach((n, i) => this.tone(294 * Math.pow(2, n / 12), 0.4, 'triangle', 0.05, null, i * 0.08)); },
});

/* ---------- paintings ---------- */
const TideArt = {
  // one cell of sand. m: which sides are open (1 up, 2 right, 4 down, 8 left)
  sand(m, v) { return c => {
    const R = Brush.rng(v * 31 + m), r = 8, tl = m & 1 && m & 8 ? r : 0, tr = m & 1 && m & 2 ? r : 0, br = m & 4 && m & 2 ? r : 0, bl = m & 4 && m & 8 ? r : 0;
    const P = (k, o) => { const u = -(m & 1 ? k : o), R2 = 30 + (m & 2 ? k : o), d = 30 + (m & 4 ? k : m & 16 ? 17 : o), l = -(m & 8 ? k : o); c.beginPath(); c.moveTo(l + tl, u); c.lineTo(R2 - tr, u); c.quadraticCurveTo(R2, u, R2, u + tr); c.lineTo(R2, d - br); c.quadraticCurveTo(R2, d, R2 - br, d); if (m & 16) for (let x = 30; x >= 0; x -= 3) c.lineTo(x, d - 3 + Math.sin(x * 0.2094 * 2) * 2.4); c.lineTo(l + bl, d); c.quadraticCurveTo(l, d, l, d - bl); c.lineTo(l, u + tl); c.quadraticCurveTo(l, u, l + tl, u); c.closePath(); };
    if (m & 15) { P(1.8, 0); c.fillStyle = '#9a6538'; c.fill(); } P(0, 0.6); c.fillStyle = '#f1cb85'; c.fill(); c.save(); c.clip();
    for (let i = 0; i < 26; i++) { c.fillStyle = R() < 0.5 ? 'rgba(160,104,56,0.4)' : 'rgba(255,248,214,0.6)'; circleOn(c, R(0, 30), R(0, 46), R(0.5, 1.3)); c.fill(); } for (let i = 0; i < 3; i++) { const y = 9 + i * 15; c.strokeStyle = i & 1 ? 'rgba(255,240,196,0.55)' : 'rgba(196,136,76,0.4)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-1, y); c.quadraticCurveTo(7.5, y - 4, 15, y); c.quadraticCurveTo(22.5, y + 4, 31, y); c.stroke(); } if (v === 1) PSEA.shell(c, 21, 24, 5, '#ffd9c4', 2); if (v === 3) { c.fillStyle = '#c9a07a'; circleOn(c, 9, 20, 3); c.fill(); c.fillStyle = '#e8cba6'; circleOn(c, 10, 19, 1.6); c.fill(); }
    if (m & 1) { c.fillStyle = '#fff0c0'; c.fillRect(-1, 0, 32, 4); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(-1, 0, 32, 1.6); } if (m & 8) { c.fillStyle = 'rgba(110,60,40,0.28)'; c.fillRect(0, 0, 4, 48); } if (m & 4) { c.fillStyle = 'rgba(110,60,40,0.32)'; c.fillRect(0, 25, 30, 5); } if (m & 16) { const g = c.createLinearGradient(0, 24, 0, 46); g.addColorStop(0, 'rgba(120,66,40,0)'); g.addColorStop(1, 'rgba(120,66,40,0.45)'); c.fillStyle = g; c.fillRect(-1, 24, 32, 26); } c.restore();
  }; },
  shovel(c) { c.lineCap = 'round'; c.strokeStyle = '#4a2a1c'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, -17); c.lineTo(0, 7); c.stroke(); c.strokeStyle = '#b5793f'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(0, -17); c.lineTo(0, 7); c.stroke(); c.strokeStyle = '#4a2a1c'; c.lineWidth = 5; c.beginPath(); c.moveTo(-5, -19); c.lineTo(5, -19); c.stroke(); c.strokeStyle = '#d9a05b'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-5, -19); c.lineTo(5, -19); c.stroke(); c.fillStyle = '#2f3448'; c.beginPath(); c.moveTo(-7.6, 4); c.lineTo(7.6, 4); c.quadraticCurveTo(8, 15, 0, 22); c.quadraticCurveTo(-8, 15, -7.6, 4); c.fill(); const g = c.createLinearGradient(-6, 0, 6, 0); g.addColorStop(0, '#8d99b4'); g.addColorStop(0.7, '#eef4ff'); g.addColorStop(1, '#a9b5cc'); c.fillStyle = g; c.beginPath(); c.moveTo(-5.8, 5.6); c.lineTo(5.8, 5.6); c.quadraticCurveTo(6.2, 14, 0, 19.6); c.quadraticCurveTo(-6.2, 14, -5.8, 5.6); c.fill(); },
  bucket(full) { return c => { c.strokeStyle = '#4a3a4a'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 8.6, Math.PI, 0); c.stroke(); c.fillStyle = '#5a2430'; c.beginPath(); c.moveTo(-10, -1.6); c.lineTo(10, -1.6); c.lineTo(7.6, 14); c.lineTo(-7.6, 14); c.fill(); const g = c.createLinearGradient(-9, 0, 9, 0); g.addColorStop(0, '#c0303f'); g.addColorStop(0.65, '#ff7a6a'); g.addColorStop(1, '#d8404a'); c.fillStyle = g; c.beginPath(); c.moveTo(-8.6, 0); c.lineTo(8.6, 0); c.lineTo(6.6, 12.6); c.lineTo(-6.6, 12.6); c.fill(); c.fillStyle = '#ffd766'; c.fillRect(-8, 3.4, 16, 2.2); c.fillStyle = full ? '#8fe6f7' : '#4a1c28'; c.beginPath(); c.ellipse(0, -0.8, 8.6, 2.6, 0, 0, 6.3); c.fill(); if (full) { c.fillStyle = '#e8fcff'; c.beginPath(); c.ellipse(2, -1.6, 4, 1, 0, 0, 6.3); c.fill(); } }; },
  raft(c) { for (let i = 0; i < 3; i++) { const y = 3 + i * 7; const g = c.createLinearGradient(0, y - 5, 0, y + 6); g.addColorStop(0, '#d9a76a'); g.addColorStop(1, '#7a4a2c'); c.fillStyle = '#4a2a1e'; rrOn(c, -1.5, y - 5.5, 183, 12, 6); c.fill(); c.fillStyle = g; rrOn(c, 0, y - 4, 180, 9, 4.5); c.fill(); c.fillStyle = '#f0cf98'; for (const x of [4, 176]) { circleOn(c, x, y, 4); c.fill(); } } c.strokeStyle = '#5a3a24'; c.lineWidth = 5; for (const x of [28, 90, 152]) { c.beginPath(); c.moveTo(x, -3); c.lineTo(x, 24); c.stroke(); } c.strokeStyle = '#e8cf9a'; c.lineWidth = 2.6; for (const x of [28, 90, 152]) { c.beginPath(); c.moveTo(x, -3); c.lineTo(x, 24); c.stroke(); } },
  // things the rock has kept: 0, 0 in the middle
  fossil(c, k, s) {
    c.save(); c.scale(s / 24, s / 24); c.rotate(0.3); c.lineCap = 'round'; c.fillStyle = 'rgba(40,20,20,0.35)'; c.beginPath(); c.ellipse(0, 2, 32, 25, 0, 0, 6.3); c.fill(); const B = '#e9d3a6', D = '#8f6f4c';
    if (k === 'ammonite') { c.fillStyle = '#b98f5e'; circleOn(c, 0, 0, 23); c.fill(); for (const [w, col] of [[8, D], [5, B]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i < 60; i++) { const a = i * 0.27, r = 2 + i * 0.32; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); } c.strokeStyle = 'rgba(110,76,48,0.7)'; c.lineWidth = 1.6; for (let i = 0; i < 18; i++) { const a = i * 0.349; c.beginPath(); c.moveTo(Math.cos(a) * 15, Math.sin(a) * 15); c.lineTo(Math.cos(a + 0.12) * 22, Math.sin(a + 0.12) * 22); c.stroke(); } }
    else if (k === 'bones') { for (const [w, col] of [[6.5, D], [3.6, B]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-26, 0); c.quadraticCurveTo(0, -5, 22, 0); for (let i = 0; i < 6; i++) { const x = -20 + i * 6; c.moveTo(x, -2); c.quadraticCurveTo(x - 4, -10, x - 8, -14 + Math.abs(i - 3) * 1.6); c.moveTo(x, -2); c.quadraticCurveTo(x - 4, 7, x - 8, 12 - Math.abs(i - 3) * 1.6); } c.moveTo(-26, 0); c.lineTo(-34, -10); c.moveTo(-26, 0); c.lineTo(-34, 9); c.stroke(); } c.fillStyle = B; c.strokeStyle = D; c.lineWidth = 1.6; c.beginPath(); c.moveTo(14, -10); c.quadraticCurveTo(38, -8, 40, 2); c.quadraticCurveTo(28, 10, 14, 8); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#5a4030'; circleOn(c, 27, -2, 2.6); c.fill(); }
    else { PSEA.chest(c, 0, 14, 38, 0); }
    c.restore();
  },
  // the gold boat, 150 wide; 0, 0 is its deck's left end
  boat(c) { c.save(); c.beginPath(); c.rect(-20, -40, 190, 44); c.clip(); PSEA.hoard(c, 75, 8, 112, 24, 5); c.restore(); const P = k => { c.beginPath(); c.moveTo(-14 - k, -12 - k); c.quadraticCurveTo(-2, 2, 8, 2); c.lineTo(142, 2); c.quadraticCurveTo(152, 2, 164 + k, -12 - k); c.quadraticCurveTo(158, 34 + k, 128, 36 + k); c.lineTo(24, 36 + k); c.quadraticCurveTo(-8, 34 + k, -14 - k, -12 - k); c.closePath(); }; P(2.4); c.fillStyle = '#3a1c1c'; c.fill(); P(0); c.save(); c.clip(); Brush.boards(c, -20, -14, 190, 54, '#a8623a', 6, { row: 11, nails: 0 }); const g = c.createLinearGradient(0, 0, 0, 38); g.addColorStop(0, 'rgba(255,230,180,0.25)'); g.addColorStop(1, 'rgba(40,10,30,0.5)'); c.fillStyle = g; c.fillRect(-20, -14, 190, 54); c.fillStyle = '#e0a83a'; c.fillRect(-20, 4, 190, 5); c.fillStyle = '#fff0b0'; c.fillRect(-20, 4, 190, 1.5); c.restore(); for (const x of [-12, 162]) PSEA.coin(c, x, -12, 6); },
  hull(c) {
    // the wreck outside: keel to the left, planks and a figurehead over the way in; 0, 0 = the ground at column 92
    c.save(); c.beginPath(); c.moveTo(-96, -330); c.quadraticCurveTo(-60, -190, -14, -96); c.lineTo(4, -92); c.lineTo(4, -362); c.lineTo(560, -372); c.lineTo(560, -300); c.lineTo(60, -300); c.lineTo(60, -90); c.lineTo(-6, -90); c.lineTo(-30, -60); c.lineTo(-22, -30); c.lineTo(-36, 0); c.lineTo(-64, 0); c.quadraticCurveTo(-90, -170, -150, -330); c.closePath(); c.fillStyle = '#3a1f22'; c.fill(); c.clip(); Brush.boards(c, -170, -380, 740, 390, '#8f5434', 9, { row: 19, nails: 1 }); for (const y of [-346, -318]) { c.fillStyle = '#e0a83a'; c.fillRect(-170, y, 740, 7); c.fillStyle = '#ffe08a'; c.fillRect(-170, y, 740, 2); } const g = c.createLinearGradient(-150, 0, 60, 0); g.addColorStop(0, 'rgba(255,220,160,0.25)'); g.addColorStop(1, 'rgba(30,10,30,0.35)'); c.fillStyle = g; c.fillRect(-170, -380, 760, 400); c.fillStyle = 'rgba(80,150,110,0.55)'; for (let i = 0; i < 26; i++) { const R = hash(i, 3); Brush.clump(c, -130 + R % 180, -6 - (R >> 8) % 90, 5 + (R >> 14) % 9, 7); c.fill(); } c.restore();
    for (let i = 0; i < 6; i++) { c.fillStyle = '#6b3c2a'; c.beginPath(); c.moveTo(-34 + (i % 2) * 9, -88 + i * 15); c.lineTo(6 + (i * 13) % 20, -84 + i * 15); c.lineTo(-30, -74 + i * 15); c.fill(); }
    c.save(); c.translate(-128, -334); PSEA.star(c, -6, -18, 25, '#ffd766', 0); c.restore();
  },
  mast(c) { c.save(); c.rotate(0.1); Brush.boards(c, -9, -330, 18, 336, '#7a4a30', 3, { row: 18, nails: 0 }); c.fillStyle = '#4a2a20'; rrOn(c, -120, -262, 240, 11, 5); c.fill(); c.fillStyle = '#e8dcc0'; c.beginPath(); c.moveTo(-112, -252); c.lineTo(112, -252); c.quadraticCurveTo(126, -170, 100, -120); c.lineTo(74, -146); c.lineTo(52, -92); c.lineTo(20, -138); c.lineTo(-16, -84); c.lineTo(-44, -140); c.lineTo(-84, -104); c.quadraticCurveTo(-122, -170, -112, -252); c.fill(); c.fillStyle = 'rgba(150,110,90,0.3)'; for (let i = 0; i < 6; i++) c.fillRect(-100 + i * 38, -250, 6, 120); c.save(); c.translate(0, -186); c.scale(0.9, 0.9); c.fillStyle = 'rgba(60,40,60,0.75)'; Brush.clump(c, 0, 0, 26, 10); c.fill(); c.fillStyle = '#e8dcc0'; for (const k of [-10, 10]) { circleOn(c, k, -3, 6.4); c.fill(); } c.fillRect(-9, 12, 18, 3); c.restore(); c.fillStyle = '#2f2438'; c.beginPath(); c.moveTo(9, -330); c.quadraticCurveTo(44, -344, 82, -322); c.quadraticCurveTo(44, -316, 9, -296); c.fill(); c.restore(); },
  skeletonKey(c) { c.fillStyle = '#ffc53d'; circleOn(c, 0, -8, 6); c.fill(); c.fillRect(-2, -4, 4, 14); },
  // King Pinch: his shell (0, 0 between his feet), 156 wide; crown on
  king(c) {
    const col = '#e2443c', D = '#5a1430'; const S = k => { c.beginPath(); c.moveTo(-76 - k, -52); c.quadraticCurveTo(-70, -112 - k, 0, -116 - k); c.quadraticCurveTo(70, -112 - k, 76 + k, -52); c.quadraticCurveTo(58, -14 + k, 0, -12 + k); c.quadraticCurveTo(-58, -14 + k, -76 - k, -52); c.closePath(); }; S(4); c.fillStyle = D; c.fill(); S(0); const g = c.createRadialGradient(24, -96, 8, 0, -60, 96); g.addColorStop(0, '#ff9a72'); g.addColorStop(0.45, col); g.addColorStop(1, '#9a2440'); c.fillStyle = g; c.fill(); c.save(); c.clip(); const R = Brush.rng(4); for (let i = 0; i < 34; i++) { c.fillStyle = R() < 0.5 ? 'rgba(255,200,150,0.35)' : 'rgba(110,20,50,0.28)'; circleOn(c, R(-74, 74), R(-116, -40), R(2, 7)); c.fill(); } c.fillStyle = '#ffd9a8'; c.beginPath(); c.moveTo(-70, -34); c.quadraticCurveTo(0, -56, 70, -34); c.quadraticCurveTo(50, -8, 0, -8); c.quadraticCurveTo(-50, -8, -70, -34); c.fill(); c.strokeStyle = 'rgba(180,90,60,0.5)'; c.lineWidth = 2.4; for (let i = -3; i < 4; i++) { c.beginPath(); c.moveTo(i * 18, -44); c.quadraticCurveTo(i * 15, -24, i * 13, -10); c.stroke(); } c.restore();
    c.fillStyle = 'rgba(255,240,220,0.75)'; c.beginPath(); c.ellipse(34, -98, 24, 6, 0.28, 0, 6.3); c.fill(); for (const [x, y, r] of [[-50, -84, 9], [-34, -98, 6], [58, -72, 7]]) { c.fillStyle = '#c9b8a8'; c.beginPath(); c.moveTo(x - r, y + 4); c.lineTo(x - r * 0.5, y - r); c.lineTo(x + r * 0.5, y - r); c.lineTo(x + r, y + 4); c.fill(); c.fillStyle = '#5a4a58'; c.beginPath(); c.ellipse(x, y - r, r * 0.5, r * 0.22, 0, 0, 6.3); c.fill(); }
    // the crown
    c.save(); c.translate(-6, -114); c.rotate(-0.08); c.fillStyle = '#8a5210'; c.beginPath(); c.moveTo(-27, 4); c.lineTo(-31, -27); c.lineTo(-15, -13); c.lineTo(0, -34); c.lineTo(15, -13); c.lineTo(31, -27); c.lineTo(27, 4); c.closePath(); c.fill(); c.fillStyle = '#ffc53d'; c.beginPath(); c.moveTo(-24, 2); c.lineTo(-27, -21); c.lineTo(-14, -9); c.lineTo(0, -29); c.lineTo(14, -9); c.lineTo(27, -21); c.lineTo(24, 2); c.closePath(); c.fill(); c.fillStyle = '#fff0a8'; c.fillRect(-24, -4, 48, 3); PSEA.gem(c, 0, -10, 5.4, '#3fd0ff'); PSEA.gem(c, -16, -5, 3.4, '#5fe08a'); PSEA.gem(c, 16, -5, 3.4, '#ff4f9f'); c.restore();
  },
  // a claw, its wrist at 0, 0, opening upward. jaw 0: the big half, 1: the small one
  claw(j) { return c => { const D = '#5a1430'; c.lineJoin = 'round'; const P = () => { c.beginPath(); if (j) { c.moveTo(-2, -20); c.quadraticCurveTo(-34, -30, -32, -76); c.quadraticCurveTo(-20, -56, -6, -46); c.quadraticCurveTo(8, -36, 6, -18); } else { c.moveTo(-16, 2); c.quadraticCurveTo(-34, -22, -10, -36); c.quadraticCurveTo(12, -44, 6, -92); c.quadraticCurveTo(48, -72, 38, -30); c.quadraticCurveTo(34, 0, 10, 8); } c.closePath(); }; P(); c.fillStyle = D; c.strokeStyle = D; c.lineWidth = 7; c.stroke(); c.fill(); P(); const g = c.createLinearGradient(-30, 0, 40, -60); g.addColorStop(0, '#b02a40'); g.addColorStop(0.6, '#f0533f'); g.addColorStop(1, '#ff9a72'); c.fillStyle = g; c.fill(); c.fillStyle = '#ffe9cc'; for (let i = 0; i < 4; i++) { circleOn(c, j ? -22 + i * 6.5 : 4 + (i & 1), j ? -56 + i * 5 : -80 + i * 11, 3.6); c.fill(); } if (!j) { c.fillStyle = 'rgba(255,240,220,0.6)'; c.beginPath(); c.ellipse(26, -44, 5, 16, 0.2, 0, 6.3); c.fill(); } }; },
  board(c) { Brush.boards(c, -24, -8, 48, 15, '#c98a4e', 3, { row: 15, nails: 0 }); c.fillStyle = '#3a2430'; for (const x of [-18, 18]) { circleOn(c, x, 0, 2.4); c.fill(); } },
  gate(c) { for (let i = 0; i < 3; i++) { Brush.boards(c, 1 + i * 10, -330 + (i & 1) * 16, 9, 332 - (i & 1) * 16, '#a87a50', i, { row: 200, nails: 0 }); c.fillStyle = '#a87a50'; c.beginPath(); c.moveTo(1 + i * 10, -329 + (i & 1) * 16); c.lineTo(5.5 + i * 10, -344 + (i & 1) * 16); c.lineTo(10 + i * 10, -329 + (i & 1) * 16); c.fill(); } c.strokeStyle = '#e8cf9a'; c.lineWidth = 4; for (const y of [-280, -170, -50]) { c.beginPath(); c.moveTo(-1, y); c.lineTo(32, y + 5); c.stroke(); } PSEA.skull(c, 15, -196, 34, '#efe6d2'); },
};

MODES.tidedig = {
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump <kbd>F</kbd> hold to dig', bo: '<kbd>←</kbd><kbd>→</kbd> move <kbd>↑</kbd> jump <kbd>/</kbd> scoop, then throw' },
  medals: { bronze: 'Win the treasure back from King Pinch', goals: [{ key: 'time', gold: 170, silver: 270 }, { key: 'coins', gold: 48, silver: 34, more: true, word: 'doubloon' }, { key: 'ouch', gold: 4, silver: 10, word: 'knock' }] },
  medalValues() { return { coins: Pickups.got, ouch: G.mst.ouch }; },
  stats() { const s = G.mst; return [['Doubloons', Pickups.got + ' of ' + Pickups.total], ['Sand dug', s.dug + ' heaps'], ['Buckets', String(s.buckets)], ['Knocked over', String(s.ouch)]]; },

  setup(st, L) {
    const gy = TIDE.gy; Object.assign(st, { part: -1, at: 0, dug: 0, buckets: 0, ouch: 0, bucket: 0, blobs: [], tool: [0, 0], cool: [0, 0], wave: { t: 3.2, x: null, foam: 0 }, chest: null, k: { x: 21.5 * T, y: gy, s: 'none', t: 0, face: 1, tilt: 0, sink: 1, up: [0, 0], open: 0.3, round: 0, dig: 0, wet: 0, look: 0 }, noise: 0, leaks: [{ x: 95.7, y: 17.4, t: 0, hit: 0 }, { x: 98.6, y: 15.9, t: 0, hit: 0 }], flood: null, gateU: 0, prev: [0, 0] });
    const pool = (x0, x1, y, h) => Pools.add({ x: x0 * T, y, w: (x1 - x0 + 1) * T, h });
    st.pit = { x0: 15, x1: 17, d: 0, floor: 20, take: 17, pool: pool(15, 17, 23 * T, 0) };
    st.sup = { x0: 34, x1: 36, endless: true, pool: pool(34, 36, 16 * T + 9, 21) };
    st.bas = { x0: 42, x1: 47, d: 26, floor: 27, take: 0, give: 60, pool: pool(42, 47, 26 * T, T) };
    st.hold = { x0: 101, x1: 107, d: 176, floor: 27, take: 19, pool: pool(101, 107, 21 * T, 6 * T) };
    st.pa = { x0: 158, x1: 159, endless: true, pool: pool(158, 159, 20 * T + 8, 22) }; st.pb = { x0: 189, x1: 190, endless: true, pool: pool(189, 190, 20 * T + 8, 22) };
    st.tide = [{ x0: 69, x1: 71, endless: true, pool: pool(69, 71, 20 * T + 8, 22) }, { x0: 78, x1: 80, endless: true, pool: pool(78, 80, 20 * T + 8, 22) }];
    st.wat = [st.pit, st.sup, st.bas, st.hold, st.pa, st.pb, ...st.tide]; st.cave = Pools.add({ x: 97 * T, y: 42 * T, w: 31 * T, h: 0 }); st.cave2 = Pools.add({ x: 128 * T, y: 42 * T, w: 6 * T, h: 0 }); st.shaft = Pools.add({ x: 134 * T, y: 42 * T, w: 6 * T, h: 0 });
    st.raft = Movers.add({ kind: 'raft', x: 42 * T, y: 26 * T, w: 180, h: 14 }); st.boat = Movers.add({ kind: 'boat', x: 134.5 * T, y: 42 * T - 24, w: 150, h: 20 });
    const B = (n, x0, y0, x1, y1, up = 0) => Pickups.line('doubloon', n, x0 * T, y0 * T, x1 * T, y1 * T, up);
    B(3, 9, 18.8, 12, 18.8, 20); B(2, 26.6, 18.6, 28.4, 18.6); B(3, 30.6, 16.4, 35, 13.6, 24); B(4, 49, 15.5, 49, 18.5); B(4, 51, 11.8, 55.6, 11.8, 16); B(2, 61.5, 18.6, 62.5, 18.6); for (const x of TIDE.rocks) B(2, x + 0.5, 15.8, x + 1.5, 15.8); B(3, 86, 18.8, 90, 18.8); B(2, 95.4, 18.8, 97.4, 18.8); B(3, 104.5, 28, 104.5, 32); B(3, 109, 40.8, 111.6, 40.8); B(3, 115.8, 40.6, 118, 40.6); B(3, 123, 40.8, 127, 40.8); for (const y of [30, 24, 18]) B(3, 135.4, y, 138.6, y); B(4, 142, 6.4, 151, 6.4, 60);
    st.crabs = [[51, 56, 13], [68, 73, 20], [76.6, 81.6, 20], [85, 91, 20], [196, 203, 20], [198, 206, 20]].map(([a, b, y], i) => ({ a: a * T, b: b * T, x: (a + b) / 2 * T, y: y * T, d: i & 1 ? 1 : -1, s: 'walk', t: 0, friend: i > 3, coin: i > 3 ? null : (Pickups.add('doubloon', 0, 0), Pickups.list[Pickups.list.length - 1]) }));
    Pickups.total += 6; // (what the king will spill, two each time he goes over)
    this.dress(gy);
  },
  dress(gy) {
    const P = (l, x, y, box, key, paint, o) => Props.add(l, x * T, y, box, 'tp' + key, paint, o), palm = (x, y, s, sd) => P('back', x, y + 4, [-s * 0.7, -s * 1.15, s * 0.7, 10], 'palm' + s + sd, c => PSEA.palm(c, 0, 0, s, sd), { sway: 1.4 }), rock = (x, y, s, sd, o = { moss: '#7fbf8a' }) => P('back', x, y + 4, [-s * 1.4, -s * 1.4, s * 1.4, 8], 'rock' + s + sd, c => Brush.rock(c, 0, 0, s, o, sd));
    const life = (l, x, y, s, k, col, sd = 1) => P(l, x, y, [-s * 1.3, -s * 1.5, s * 1.3, s * 0.5], k + s + col + sd, c => PSEA[k](c, 0, 0, s, col, sd));
    // 1 the beach
    palm(2, gy, 250, 2); palm(12.4, gy, 210, 5); palm(23.6, gy, 270, 3); rock(8.6, gy, 30, 2); rock(20, gy, 24, 5); life('mid', 10.4, gy + 5, 10, 'star', '#ff8a5c', 2); life('mid', 13.2, gy, 9, 'shell', '#ffc9d8', 1); life('mid', 24.6, gy, 11, 'shell', '#ffe0b0', 3);
    P('back', 5.4, gy, [-70, -100, 80, 10], 'camp', c => { Brush.barrel(c, -40, 2, 48); Brush.crate(c, 6, 2, 40); c.strokeStyle = '#6b4630'; c.lineWidth = 5; c.beginPath(); c.moveTo(44, 2); c.lineTo(44, -92); c.stroke(); c.fillStyle = '#2f2438'; c.beginPath(); c.moveTo(46, -90); c.quadraticCurveTo(66, -98, 78, -84); c.quadraticCurveTo(64, -78, 46, -58); c.fill(); });
    // 2 the pools
    for (const [x, k, col, s] of [[32.6, 'anemone', '#c86bff', 24], [37.4, 'coral', '#ff6f8f', 34], [40, 'urchin', '#5a3a8a', 15], [41.2, 'star', '#ffb347', 9]]) life('mid', x, 16 * T, s, k, col, x | 0); rock(33.4, 16 * T, 24, 3); rock(41, 16 * T, 20, 4); palm(54, 13 * T, 230, 6); palm(50.4, 13 * T, 170, 1); rock(52, 13 * T, 26, 2); for (const [x, y, k, col, s] of [[42.6, 27, 'coral', '#ff9a5a', 40], [46.8, 27, 'anemone', '#5fd0ff', 26], [44.8, 27, 'coral', '#c86bff', 32]]) life('back', x, y * T, s, k, col, x | 0);
    // 3 the flats
    for (const x of TIDE.rocks) { life('front', x + 0.1, gy, 20, 'anemone', x % 4 ? '#ff7ab0' : '#7fe0c0', x); life('mid', x + 1.8, 18.6 * T, 9, 'star', '#ff8a5c', x); } for (const [x, k, col, s] of [[64.4, 'coral', '#ff6f8f', 28], [69.4, 'coral', '#ffb347', 26], [71.4, 'urchin', '#5a3a8a', 14], [76.4, 'shell', '#ffc9d8', 11], [78.6, 'anemone', '#c86bff', 22], [80.4, 'coral', '#5fd0ff', 24], [86, 'star', '#ff8a5c', 10], [88.6, 'shell', '#ffe0b0', 12]]) life('mid', x, gy + (k === 'coral' || k === 'anemone' || k === 'urchin' ? (x > 68 && x < 82 ? 28 : 0) : 3), s, k, col, x | 0); palm(59.8, gy, 190, 4); rock(87.4, gy, 34, 6);
    // 4 the wreck: hull, masts over the deck, things in the hold
    P('back', 98, 8 * T, [-170, -380, 170, 20], 'mast', TideArt.mast); P('back', 106, 8 * T, [-170, -380, 170, 20], 'mastB', TideArt.mast); P('mid', 92, gy, [-180, -400, 570, 16], 'hull', TideArt.hull);
    P('back', 99, gy, [-60, -80, 60, 8], 'cannon', c => PSEA.cannon(c, 0, 0, 62)); P('mid', 94.8, gy, [-30, -60, 30, 8], 'barrel', c => Brush.barrel(c, 0, 0, 42)); P('front', 101.6, 27 * T, [-40, -50, 40, 8], 'sunk', c => { c.rotate(0.2); Brush.barrel(c, 0, 0, 34); }); P('front', 107, 27 * T, [-40, -50, 40, 8], 'sunk2', c => { Brush.crate(c, 0, 0, 30); });
    // 5 the grotto
    const fy = 42 * T, H2 = (x, y, w, h, sd) => P('mid', x, y + 3, [-w / 2 - 14, -h - 40, w / 2 + 14, 8], 'hoard' + w + h + sd, c => PSEA.hoard(c, 0, 0, w, h, sd)); H2(100.6, fy, 90, 26, 2); H2(114, fy, 96, 40, 3); H2(119.5, fy, 50, 38, 5); H2(121.5, fy, 50, 38, 6); H2(130, fy, 130, 44, 7); H2(126, fy, 90, 20, 8); for (const [x, s, col, y] of [[99.5, 50, '#5fe0e8', 40], [107.6, 62, '#b77dff', 42], [111.6, 34, '#5fe0e8', 42], [117, 48, '#6ff0b0', 42], [124, 40, '#b77dff', 42], [132.8, 64, '#5fe0e8', 42]]) P('back', x, y * T, [-s, -s * 1.2, s, 8], 'cry' + s + col, c => PSEA.crystal(c, 0, 0, s, col, s)); for (const [x, y, s, col] of [[102, 34, 44, '#b77dff'], [111, 34, 56, '#5fe0e8'], [122, 34, 40, '#6ff0b0'], [130.6, 37, 30, '#b77dff']]) P('back', x, y * T, [-s, -8, s, s * 1.2], 'cryD' + s + col, c => { c.scale(1, -1); PSEA.crystal(c, 0, 0, s, col, s); }); P('back', 125, fy, [-150, -210, 150, 8], 'skullG', c => PSEA.skull(c, 0, 0, 180, '#5f7f88'));
    for (let i = 0; i < 8; i++) { const x = i & 1 ? 134 : 140, y = 13.6 + i * 2.5; P('mid', x, y * T, [-26, -26, 26, 26], 'wallcry' + i % 4, c => { c.rotate(i & 1 ? 1.57 : -1.57); PSEA.crystal(c, 0, 0, 20, ['#5fe0e8', '#b77dff'][(i >> 1) & 1], i); }); }
    for (const [x, y, k, s2] of [[130.6, 32, 'ammonite', 24], [131.4, 26.4, 'bones', 34], [129.4, 20.4, 'boot', 26], [131.8, 16, 'ammonite', 18], [142.8, 35, 'bones', 30], [142.4, 29.4, 'boot', 24], [143.4, 24, 'ammonite', 28], [142, 18.6, 'bones', 26], [130, 36, 'boot', 20]]) P('mid', x, y * T, [-s2 * 1.6, -s2 * 1.4, s2 * 1.6, s2 * 1.4], 'fos' + k + s2, c => TideArt.fossil(c, k, s2));
    // 7 the sunset beach
    palm(145, 12 * T, 200, 2); palm(154, gy, 250, 3); palm(164.6, gy, 220, 5); palm(179, gy, 260, 2); palm(191.4, gy, 210, 6); rock(156, gy, 28, 1); rock(172, gy, 30, 4); life('mid', 160.6, gy + 4, 10, 'star', '#ff8a5c', 1); life('mid', 187.6, gy + 2, 11, 'shell', '#ffc9d8', 2);
    palm(196.4, gy, 230, 4); palm(206, gy, 260, 1); palm(214.6, gy, 220, 3); P('back', 204, gy, [-150, -150, 150, 10], 'party', c => { for (const [x, w] of [[-90, 100], [70, 110]]) { Brush.boards(c, x - w / 2, -36, w, 9, '#b5793f', 3, { row: 9 }); c.fillStyle = '#7a4a30'; for (const k of [-1, 1]) c.fillRect(x + k * w * 0.4 - 4, -28, 8, 30); for (let i = 0; i < 4; i++) { const X = x - w * 0.36 + i * w * 0.24; if (i & 1) { c.fillStyle = '#e8563f'; Brush.clump(c, X, -46, 10, 8); c.fill(); c.fillStyle = '#ffd766'; circleOn(c, X, -56, 4); c.fill(); } else { c.fillStyle = '#7fcf6a'; c.beginPath(); c.ellipse(X, -44, 9, 9, 0, 0, 6.3); c.fill(); c.fillStyle = '#fff0dc'; c.beginPath(); c.ellipse(X, -51, 7, 3, 0, 0, 6.3); c.fill(); c.strokeStyle = '#ff6f8f'; c.lineWidth = 2; c.beginPath(); c.moveTo(X, -50); c.lineTo(X + 6, -64); c.stroke(); } } } });
  },

  // ---------- the shovel
  sandAt: (x, y) => tile(x, y) === '%',
  dig(st, p) {
    if (p.x > 150 * T) return false;
    // in front (two high), then what is right over the head (on the boat: as far as the ceiling), then under the feet
    const cx = p.x + p.w / 2, r = Math.floor((p.y + p.h - 4) / T), c = Math.floor(cx / T), f = p.face, front = Math.floor((cx + f * 25) / T), S = this.sandAt; let hit = null; const down = p.input.down;
    if (!down) { if (S(front, r)) hit = [[front, r], [front, r - 1]]; else if (S(front, r - 1)) hit = [[front, r - 1]]; else { for (let y = r - 1; y >= r - (p.onMover ? 5 : 3) && !hit; y--) { if (S(c, y)) hit = [[c, y]]; else if ('#W'.includes(tile(c, y))) break; } } }
    if (!hit) for (const x of [c, Math.floor((p.x + 3) / T), Math.floor((p.x + p.w - 3) / T)]) if (!hit && S(x, r + 1)) hit = [[x, r + 1]];
    if (!hit) return false; const W0 = st.pit, inPit = hit[0][0] >= 15 && hit[0][0] <= 17 && hit[0][1] >= 20 && hit[0][1] < 23, k = inPit ? W0 : hit[0][1] >= 27 && hit[0][1] < 30 && hit[0][0] > 100 && hit[0][0] < 108 ? st.hold : null;
    if (k && (inPit ? k.pool.y < hit[0][1] * T - 24 : k.d > 26)) { if (!(st.glugT > G.time)) { st.glugT = G.time + 1.1; Sfx.play('tpGlug'); FX.word('Glug! Too deep', p.x + 11, p.y - 20, '#bfeeff', 18); FX.bubbles(cx, p.y + 20, 6); } return true; }
    let n = 0; for (const [x, y] of hit) if (S(x, y)) { G.level.grid[y][x] = '.'; n++; st.dug++; const X = (x + 0.5) * T, Y = (y + 0.5) * T; FX.shards(X, Y, 5, ['#f6d592', '#e0b06a', '#fff0c0'], 210); FX.dust(X, Y + 10, 0, 2, 'rgba(240,210,150,0.8)'); }
    if (n) { Sfx.play('tpDig', 0.9 + Math.random() * 0.3); if (inPit) { let deep = 20; for (let x = 15; x < 18; x++) for (let y = 20; y < 23; y++) if (tile(x, y) !== '%') deep = Math.max(deep, y + 1); W0.floor = deep; } } return n > 0;
  },
  // ---------- the bucket
  scoop(st, p) {
    const cx = p.x + p.w / 2, f = p.y + p.h; for (const q of st.wat) { if (cx < q.x0 * T - 40 || cx > (q.x1 + 1) * T + 40 || f < q.pool.y - (q === st.hold || q === st.bas ? 230 : q === st.pit ? 120 : 60) || f > q.floor * T + 40 || (q.take === 0 && !q.endless) || (!q.endless && q.d < 5)) continue; if (!q.endless) q.d = Math.max(0, q.d - q.take); st.bucket = 1; st.buckets++; Sfx.play('tpScoop'); FX.splash(clamp(cx + p.face * 14, q.x0 * T + 8, (q.x1 + 1) * T - 8), q.pool.y, 0.5); return true; } return false;
  },
  throwIt(st, p) { st.bucket = 0; Sfx.play('tpThrow'); st.blobs.push({ x: p.x + p.w / 2 + p.face * 14, y: p.y + 2, vx: p.face * 330 + p.vx * 0.4, vy: -230, t: 0, tr: [] }); },
  blobs(st, dt) {
    for (const b of st.blobs) {
      b.t += dt; b.vy += 1050 * dt; if (b.x > 42 * T && b.x < 48 * T && b.y > 13 * T && b.vx > 0) b.vx *= 1 - dt * 7; b.x += b.vx * dt; b.y += b.vy * dt; if (Math.random() < dt * 60) fxAdd({ kind: 'drop', x: b.x, y: b.y, vx: b.vx * 0.4, vy: b.vy * 0.3, life: 0.4, col: '#bff0ff', size: 3, grav: 900 });
      const k = st.k, q = st.wat.find(q => b.x > q.x0 * T && b.x < (q.x1 + 1) * T && b.y > q.pool.y), hitK = ['walk', 'raise', 'stuck', 'sleep'].includes(k.s) && Math.abs(b.x - k.x) < 78 && b.y > k.y - 128 && b.y < k.y; const cr = st.crabs.find(c => c.s === 'walk' && !c.friend && Math.hypot(c.x - b.x, c.y - 12 - b.y) < 30);
      if (hitK) { b.dead = true; this.splashKing(st); } else if (cr) { b.dead = true; this.flip(st, cr, Math.sign(b.vx)); } else if (q) { b.dead = true; Pools.splash(b.x, q.pool, 1.1); if (q.give) q.d = Math.min(q.d + q.give, 11 * T + 4); else if (!q.endless) q.d += q.take; } else if ('#%WG'.includes(tile(Math.floor(b.x / T), Math.floor(b.y / T)))) { b.dead = true; Sfx.play('splash'); }
      if (b.dead) { FX.splash(b.x, b.y, 0.9); FX.ring(b.x, b.y, 34, '#d8f8ff', 4, 0.3); }
    } st.blobs = st.blobs.filter(b => !b.dead && b.t < 3);
  },
  flip(st, c, d) { c.s = 'flip'; c.t = 0; c.vy = -240; c.d = d || 1; Sfx.play('bonk'); FX.hit(c.x, c.y - 12, { k: 0.4 }); if (c.coin) { c.coin.r = 18; } },
  ouch(st, p, vx, vy, stun = 0.6) { if (p.stun > 0 || !p.alive || st.safe && st.safe[p.id] > G.time) return; p.vx = vx; p.carryVx = vx * 0.4; p.vy = vy; p.stun = stun; p.knockT = stun * 0.7; p.grounded = false; st.ouch++; (st.safe = st.safe || [0, 0])[p.id] = G.time + stun + 1; Sfx.play('bonk'); rumble(p.id, 0.4, 0.6, 160); FX.hit(p.x + 11, p.y + 13, { k: 0.7 }); },

  // ---------- King Pinch
  splashKing(st) { const k = st.k; if (k.s === 'sleep') { st.noise = 1; return; } k.s = 'daze'; k.t = 0; k.wet = 1; k.up = [0, 0]; Sfx.play('splash'); Sfx.play('tpKing'); FX.word('PTHBBT!', k.x, k.y - 150, '#bff0ff', 28); fxShake(0.12); hitStop(0.05); FX.splash(k.x, k.y - 90, 1.6); },
  kingStep(st, dt) {
    const k = st.k, ps = G.players, gy = TIDE.gy; k.t += dt; k.wet = Math.max(0, k.wet - dt * 0.3); const near = ps.filter(p => p.alive).sort((a, b) => Math.abs(a.x - k.x) - Math.abs(b.x - k.x)), tg = near.length ? near[k.pick || 0] || near[0] : ps[0], tx = tg.x + tg.w / 2;
    if (k.s === 'steal') {
      // up out of the sand, the chest in his claw, down again
      const u = k.t; k.sink = u < 0.5 ? 1 - u * 2 : u < 2.5 ? 0 : Math.min(1, (u - 2.5) * 2); k.open = 0.3; k.up = [u > 0.6 && u < 2.7 ? 1 : 0, 0.3 + 0.2 * Math.sin(u * 9)]; k.look = u < 1.2 ? -1 : 1; if (u < 0.5 && Math.random() < dt * 60) FX.dust(k.x + (Math.random() - 0.5) * 120, gy, 0, 2, 'rgba(240,210,150,0.8)'); if (!k.ha && u > 1.1) { k.ha = 1; Sfx.play('tpHaha'); FX.word('MINE! HA HA!', k.x, gy - 170, '#ffd447', 28); } if (u > 3) { k.s = 'none'; st.at = 1; st.chest = null; HUD.chapter('After him!', 'Pip digs, Bo carries the water'); } return;
    }
    if (k.s === 'sleep') { k.sink = 0; if ((k.sn = (k.sn || 0) - dt) < 0 && Math.abs(ps[0].x - k.x) < 700) { k.sn = 2.4; Sfx.play('tpSnore'); fxAdd({ kind: 'word', str: 'Z', x: k.x + 40, y: k.y - 130, vx: 16, vy: -40, life: 1.8, col: '#d8fff4', size: 24, grav: 0, drag: 0.2 }); } return; }
    if (k.s === 'none' || k.s === 'gone') return;
    if (k.s === 'grump') { k.up = [Math.sin(k.t * 14), Math.cos(k.t * 14)]; if (k.t > 1.7) { k.s = 'sleep'; k.up = [0, 0]; } return; }
    if (k.s === 'rise') { k.sink = Math.max(0, 1 - k.t / 0.7); k.up = [k.t > 0.6 ? 1 : 0, k.t > 0.6 ? 1 : 0]; if (!k.ha2 && k.t > 0.7) { k.ha2 = 1; Sfx.play('tpKing'); fxShake(0.4); FX.word('GIVE IT BACK!', k.x, gy - 170, '#ffd447', 30); } if (k.t > 1.9) { k.s = 'walk'; k.t = 0; } return; }
    if (!st.done) Cam.show(156.4 * T, gy - 445, 35.6 * T, 600, 0.2);
    const R = k.round, A = TIDE.arena;
    if (k.s === 'walk') { k.sink = Math.max(0, k.sink - dt * 3); k.up = [0.15 + 0.1 * Math.sin(k.t * 8), 0.15 + 0.1 * Math.cos(k.t * 8)]; const d = Math.sign(tx - k.x); k.face = d || 1; if (Math.abs(tx - k.x) > 60) k.x += d * (62 + R * 16) * dt; k.x = clamp(k.x, (A[0] + 4.5) * T, (A[1] - 4) * T); k.look = d; if ((k.st = (k.st || 0) - dt) < 0) { k.st = 0.3; Sfx.play('tpClack'); } if (k.t > 1.5 - R * 0.2) { k.t = 0; k.n = (k.n || 0) + 1; k.pick = k.n & 1; if (R && k.n % 2 === 0) { k.s = 'burrow'; Sfx.play('tpDig', 0.5); } else { k.s = 'raise'; k.tx = tx; k.side = tx > k.x ? 1 : 0; Sfx.play('tpKing'); } } }
    else if (k.s === 'raise') { const D = 1.02 - R * 0.13, u = k.t / D; if (u < 0.55) k.tx += clamp(tx - k.tx, -190 * dt, 190 * dt); k.tx = clamp(k.tx, k.x - 210, k.x + 210); k.side = k.tx > k.x ? 1 : 0; k.up = [0, 0]; k.up[k.side] = Math.min(1, u * 2.4); k.open = 0.7; if (u >= 1) { k.s = 'stuck'; k.t = 0; Sfx.play('tpSlam'); fxShake(0.35); Cam.kick(0, 9); FX.ring(k.tx, gy - 6, 90, '#ffe9b0', 7, 0.4); FX.dust(k.tx, gy, 0, 14, 'rgba(240,210,150,0.8)'); for (const p of ps) if (p.alive && Math.abs(p.x + p.w / 2 - k.tx) < 48 && p.y + p.h > gy - 46) this.ouch(st, p, Math.sign(p.x + 11 - k.tx || 1) * 330, -330); } }
    else if (k.s === 'stuck') { k.up = [0, 0]; k.up[k.side] = -1; if (k.t > 1.5 - R * 0.15) { k.s = 'walk'; k.t = 0; } }
    else if (k.s === 'burrow') { k.sink = Math.min(1, k.t * 2.4); if (k.t > 0.45 && k.t < 2) { k.x += clamp(tx - k.x, -(230 + R * 20) * dt, (230 + R * 20) * dt); if (Math.random() < dt * 40) FX.dust(k.x, gy, 0, 2, 'rgba(240,210,150,0.8)'); } if (k.t > 2.55 - R * 0.15) { k.s = 'burst'; k.t = 0; Sfx.play('tpSlam'); fxShake(0.35); FX.shards(k.x, gy, 26, ['#f6d592', '#e0b06a', '#fff0c0'], 420); for (const p of ps) if (p.alive && Math.abs(p.x + p.w / 2 - k.x) < 74 && p.y + p.h > gy - 70) this.ouch(st, p, Math.sign(p.x + 11 - k.x || 1) * 300, -520, 0.8); } }
    else if (k.s === 'burst') { k.sink = Math.max(0, 1 - k.t * 5); k.up = [1, 1]; if (k.t > 0.7) { k.s = 'walk'; k.t = 0.2; } }
    else if (k.s === 'daze') { k.sink = Math.max(0, k.sink - dt * 3); k.up = [0.35 + 0.2 * Math.sin(k.t * 13), 0.35 + 0.2 * Math.cos(k.t * 13)]; k.tilt = Math.sin(k.t * 7) * 0.05 + k.dig * 0.22 * (k.ds || 1); if (k.t > 5) { k.s = 'walk'; k.t = 0; k.dig = 0; k.tilt = 0; } }
    else if (k.s === 'flip') { k.tilt = Math.min(Math.PI, k.tilt + dt * 9); if (k.t > 2.3) { k.tilt = 0; if (k.round >= 3) { k.s = 'beaten'; k.t = 0; k.up = [0, 0]; } else { k.s = 'walk'; k.t = 0.4; FX.dust(k.x, gy, 0, 10); } } }
    else if (k.s === 'beaten') { k.sink = 0; k.tilt = 0; k.up = [0.2, k.t > 1 ? 0.6 + 0.3 * Math.sin(k.t * 6) : 0]; if (!st.done && k.t > 0.7) this.win(st); }
  },
  digKing(st, p) {
    const k = st.k; k.dig += 0.145; k.ds = p.x + 11 > k.x ? 1 : -1; Sfx.play('tpDig', 0.8); FX.shards(k.x + k.ds * 50, TIDE.gy - 4, 9, ['#f6d592', '#e0b06a', '#fff0c0'], 260); fxShake(0.06);
    if (k.dig >= 1) { k.dig = 0; k.round++; k.s = 'flip'; k.t = 0; k.wet = 0; Sfx.play('tpSlam'); Sfx.play('tpKing'); hitStop(0.09); fxShake(0.45); Cam.punch(0.07); FX.word(['Timber!', 'Again!', 'KING OVERBOARD!'][k.round - 1] || 'Whoa!', k.x, TIDE.gy - 170, '#ffd447', 32); FX.dust(k.x, TIDE.gy, 0, 18, 'rgba(240,210,150,0.8)'); st.rain = (st.rain || 0) + 1; }
  },
  win(st) { st.done = 0.001; Sfx.play('tpWin'); HUD.chapter('All right, all right!', 'King Pinch would rather come to the party'); st.chest = { x: st.k.x - 130, y: TIDE.gy, open: 1, t: 0 }; G.level.sw.G.keep = Infinity; for (let y = 9; y < 20; y++) G.level.grid[y][TIDE.gate] = '.'; FX.ring(st.k.x, TIDE.gy - 60, 150, '#fff0a0', 9, 0.6); for (let i = 0; i < 30; i++) fxAdd({ kind: 'dot', x: st.chest.x, y: TIDE.gy - 40, vx: (Math.random() - 0.5) * 380, vy: -200 - Math.random() * 340, life: 1.3, col: i & 1 ? '#ffc53d' : '#fff0a0', size: 4, grav: 760 }); },

  // ---------- the gold boat
  floodStart(st) { const F = st.flood = { t: 0, by: 42 * T - 24, leak: 0, stop: 0, claw: null, cl: 4.5, n: 0, near: 0 }; st.at = 6; F.t = 0; Sfx.play('tpKing'); Sfx.play('tpWave'); fxShake(0.6); HUD.chapter('The Flood!', 'Pip: dig the ceiling! Bo: bail the boat!'); st.k.s = 'gone'; FX.word('WHO’S THERE?!', st.k.x, st.k.y - 150, '#ffd447', 30); st.k.up = [1, 1]; },
  floodReset(st) { const F = st.flood, g = G.level.grid; for (const y of TIDE.layers) for (let x = 134; x < 140; x++) { g[y][x] = '%'; g[y + 1][x] = '%'; } Object.assign(F, { by: 37 * T, leak: 0, stop: 0, claw: null, cl: 5, t: 3 }); st.ouch++; FX.word('GLUG GLUG!', 137 * T, 35 * T, '#bff0ff', 30); Sfx.play('tpGlug'); Lumen.flash('#7fd8f0', 0.3); G.players.forEach((p, i) => { p.x = (135.6 + i * 1.8) * T; p.y = F.by - PH; p.vx = p.vy = 0; p.stun = 0.4; }); this.floodMove(st); },
  floodMove(st) { const F = st.flood; Movers.to(st.boat, 134.5 * T, F.by + Math.sin(G.time * 2.4) * 1.5); const wy = F.by + 9; st.shaft.y = wy; st.shaft.h = 42 * T - wy; st.cave.y = Math.max(wy, 34.4 * T); st.cave.h = 42 * T - st.cave.y; st.cave2.y = Math.max(wy, 37.1 * T); st.cave2.h = 42 * T - st.cave2.y; },
  floodStep(st, dt) {
    const F = st.flood, ps = G.players, m = st.boat; F.t += dt; if (F.fly !== undefined) return this.fly(st, dt); if (F.t < 1.2) { if (Math.random() < dt * 40) FX.splash((98 + Math.random() * 30) * T, 42 * T, 0.7); return; }
    // nobody is left below
    for (const p of ps) if (p.alive && (p.x + p.w < 134 * T || p.y > F.by + 40)) { p.x = (p.id ? 137.6 : 135.6) * T; p.y = F.by - PH - 4; p.vy = 0; }
    const g = G.level.grid, L = TIDE.layers.find(y => (y + 2) * T <= F.by - 30 && [0, 1].some(d => g[y + d].slice(134, 140).includes('%'))), left = L === undefined ? 0 : [0, 1].reduce((n, d) => n + g[L + d].slice(134, 140).filter(c => c === '%').length, 0), roof = L === undefined ? -1e9 : (L + 2) * T + 44; F.left = left; F.layer = L;
    if (left && left <= 3 && F.by <= roof + 14) { for (const d of [0, 1]) for (let x = 134; x < 140; x++) if (g[L + d][x] === '%') { g[L + d][x] = '.'; FX.shards((x + 0.5) * T, (L + d + 0.5) * T, 7, ['#f6d592', '#e0b06a'], 300); } Sfx.play('tpSlam'); fxShake(0.2); FX.word('Through!', 137 * T, (L + 1) * T, '#ffd447', 26); }
    const v = 34 + 8 * TIDE.layers.filter(y => (y + 2) * T > F.by).length; F.by = Math.max(left > 3 || left && F.by > roof ? roof : -1e9, F.by - v * dt * (F.t < 3 ? 2.2 : 1)); const stuck = left && F.by <= roof + 1; F.stop = stuck ? F.stop + dt : Math.max(0, F.stop - dt * 2); if (stuck && F.stop > 1.5 && Math.random() < dt * 6) FX.bubbles((134.5 + Math.random() * 5) * T, F.by, 2);
    F.leak = Math.min(1, F.leak + dt * 0.1); if (F.stop > 9 || F.leak >= 1) { this.floodReset(st); return; }
    // claws from below
    F.cl -= dt; if (!F.claw && F.cl <= 0 && F.by < 34 * T && F.by > 14 * T) { const p = ps[F.n++ & 1], s = p.x + p.w / 2 > 137 * T ? 1 : 0; F.claw = { s, t: 0, hit: false }; Sfx.play('tpClack'); }
    if (F.claw) { const C2 = F.claw, x = (C2.s ? 138.2 : 135.8) * T; C2.t += dt; C2.x = x; if (C2.t < 1.15) { if (Math.random() < dt * 40) FX.bubbles(x + (Math.random() - 0.5) * 50, F.by + 8, 1); } else if (!C2.hit) { C2.hit = true; Sfx.play('tpSlam'); fxShake(0.22); FX.splash(x, F.by, 1.5); F.leak = Math.min(0.96, F.leak + 0.08); for (const p of ps) if (p.alive && Math.abs(p.x + p.w / 2 - x) < 42 && p.y + p.h > F.by - 50) this.ouch(st, p, C2.s ? -170 : 170, -230, 0.55); } if (C2.t > 1.8) { F.claw = null; F.cl = 4.6; } }
    this.floodMove(st); Cam.show(137 * T - 285, F.by - 205, 570, 320, 0.15); if (Math.random() < dt * 50) { const d = Math.random() < 0.5 ? -1 : 1; fxAdd({ kind: 'drop', x: m.x + 75 + d * 78, y: F.by + 10, vx: d * 30, vy: -90 - Math.random() * 110, life: 0.5, col: '#d8f8ff', size: 3.4, grav: 700 }); }
    if (F.by <= 13.4 * T) { F.fly = 0; F.x0 = m.x; F.y0 = m.y; Sfx.play('tpWave'); Sfx.play('tpWin'); fxShake(0.5); FX.word('WHEEEE!', 137 * T, 9 * T, '#ffd447', 34); st.at = 7; }
  },
  fly(st, dt) {
    const F = st.flood, m = st.boat, D = 2.3; F.fly += dt; const u = Math.min(1, F.fly / D), x = F.x0 + (161 * T - F.x0) * Math.pow(u, 1.15), y = F.y0 + (TIDE.gy - 30 - F.y0) * u * u * 0.9 + (TIDE.gy - 30 - F.y0) * 0.1 * u - Math.sin(u * Math.PI) * 285; Movers.to(m, x, y); st.shaft.y = Math.max(12.4 * T, F.y0 - 20 * u); st.shaft.h = 42 * T - st.shaft.y; if (u < 0.45) { if (Math.random() < dt * 70) FX.splash(137 * T + (Math.random() - 0.5) * 90, 12 * T, 0.7); } if (Math.random() < dt * 40) fxAdd({ kind: 'drop', x: x + 75, y: y + 30, vx: -60, vy: 40, life: 0.6, col: '#d8f8ff', size: 4, grav: 500 });
    G.players.forEach((p, i) => { if (u < 1) { p.x = x + 34 + i * 58; p.y = y - PH; p.vx = 0; p.vy = 0; p.onMover = m; p.grounded = true; p.pose = 'cheer'; } });
    if (u >= 1 && !F.land) { F.land = 1; Sfx.play('tpSlam'); fxShake(0.5); Cam.kick(0, 12); FX.dust(x + 75, TIDE.gy, 0, 24, 'rgba(240,210,150,0.8)'); FX.shards(x + 75, TIDE.gy - 8, 24, ['#ffc53d', '#fff0a0', '#c98a4e'], 420); st.at = 8; const k = st.k; k.s = 'wait'; k.t = 0; }
  },

  pre(dt) {
    const st = G.mst, ps = G.players; if (st.at === 6 || st.at === 7) this.floodStep(st, dt); if (G.mode !== 'play') return;
    const b = st.bas; Movers.to(st.raft, st.raft.x, b.floor * T - (b.vis || b.d) - 6 + Math.sin(G.time * 1.8) * 1.5);
    // buoyancy: they bob with their heads out, and can jump from there
    for (const p of ps) { p.pose = null; if (!p.alive) continue; const cx = p.x + p.w / 2, f = p.y + p.h, q = Pools.list.find(q => q.h > 14 && cx > q.x && cx < q.x + q.w && f > q.y + 17 && p.y < q.y + q.h + 4); if (!q || p.onMover) continue; const d = f - q.y; p.vy -= dt * (2000 + (d - 17) * 95 + p.vy * 7); if (d < 38) p.coyote = Math.max(p.coyote, 0.06); if (!p.grounded) p.pose = 'swim'; p.vx *= 1 - dt * 1.5; }
  },
  step(dt) {
    const st = G.mst, ps = G.players, L = G.level, gy = TIDE.gy, N = p => (p.x + p.w / 2) / T; Pickups.step(); Pools.step({ onIn: (p, q) => { if (!(p.wetT > G.time)) { Pools.splash(p.x + p.w / 2, q, 0.8); } p.wetT = G.time + 0.4; } });
    if (st.at < 6 && ps.every(p => p.alive && st.boat.on[p.id])) this.floodStart(st);
    // the tools
    ps.forEach((p, i) => {
      st.cool[i] -= dt; st.tool[i] = Math.max(0, st.tool[i] - dt * 6); const tap2 = p.pendingAct, held = p.input.act; if (tap2) p.pendingAct = false; if (!p.alive || p.stun > 0 || st.cool[i] > 0 || !(tap2 || held && !i)) return;
      if (tap2 && this.swat(st, p)) { st.tool[i] = 1; st.cool[i] = 0.2; return; }
      if (!i) { const k = st.k, lk = st.leaks.find(q => !(q.fix > 0) && Math.abs(N(p) - q.x) < 1.3 && p.y + p.h > 17 * T && p.y + p.h < 21 * T); st.cool[i] = st.at < 1 ? 0.3 : 0.17; st.tool[i] = 1; if (k.s === 'daze' && Math.abs(p.x + 11 - k.x) < 112 && p.y + p.h > gy - 20 && st.at === 8) this.digKing(st, p); else if (lk && st.at === 4) { lk.hit++; Sfx.play('tpNail'); FX.sparks(lk.x * T, lk.y * T, 4); if (lk.hit >= 2) { lk.hit = 0; lk.fix = 9; } } else if (!this.dig(st, p) && tap2) Sfx.play('tpDig', 1.6); return; }
      if (st.at === 6) { if (st.flood.t > 1.2) { st.cool[i] = 0.27; st.tool[i] = 1; st.flood.leak = Math.max(0, st.flood.leak - 0.135); st.buckets++; Sfx.play('tpScoop'); const d = N(p) > 137 ? 1 : -1; for (let q = 0; q < 6; q++) fxAdd({ kind: 'drop', x: p.x + 11, y: p.y, vx: d * (90 + Math.random() * 160), vy: -160 - Math.random() * 90, life: 0.6, col: '#bff0ff', size: 4, grav: 900 }); } return; }
      st.cool[i] = 0.26; st.tool[i] = 1; if (st.bucket) this.throwIt(st, p); else if (!this.scoop(st, p)) Sfx.play('tpThrow');
    });
    this.blobs(st, dt); this.kingStep(st, dt); this.waters(st, dt); this.crabStep(st, dt);
    // where the story is
    const far = Math.max(...ps.map(p => (p.alive ? N(p) : 0))), back = Math.min(...ps.map(p => N(p))), low = ps.every(p => p.alive && p.y > 33 * T);
    // Pip dug through higher up and Bo can't follow: the rest of the sand slides down
    for (const [x0, x1, y0, y1] of [[26, 28, 13, 19], [61, 62, 14, 19]]) if (far > x1 + 3 && back < x0 && back > x0 - 9 && [...'01'].some(k => tile(x0 + +k, y1) === '%')) {
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) if (tile(x, y) === '%') { L.grid[y][x] = '.'; FX.shards((x + 0.5) * T, (y + 0.5) * T, 5, ['#f6d592', '#e0b06a', '#fff0c0'], 210); }
      FX.dust((x0 + x1 + 1) / 2 * T, (y1 + 1) * T, 0, 12, 'rgba(240,210,150,0.8)'); Sfx.play('tpSlam'); fxShake(0.2);
    }
    if (st.at === 1 && far > 31) { st.at = 2; HUD.chapter('The Rock Pools', 'Fill the basin, float the raft'); } if (st.at === 2 && far > 60) { st.at = 3; HUD.chapter('The Tide Flats', 'Big waves! Hide behind a rock'); } if (st.at === 3 && back > 93) { st.at = 4; HUD.chapter('The Wreck', 'Pip: board up the leaks. Bo: bail!'); } if (st.at === 4 && low) { st.at = 5; const k = st.k; k.s = 'sleep'; k.x = 125 * T; k.y = 42 * T; k.sink = 0; k.t = 0; HUD.chapter('The Grotto', 'Shhh... he’s asleep'); }
    if (st.at === 4 && !st.whoosh && [103, 104, 105].some(x => [27, 28, 29].every(y => tile(x, y) !== '%'))) { st.whoosh = 1; for (let x = 103; x < 106; x++) for (let y = 27; y < 30; y++) if (tile(x, y) === '%') L.grid[y][x] = '.'; Sfx.play('tpWave'); fxShake(0.35); FX.word('WHOOOSH!', 104.5 * T, 25 * T, '#bff0ff', 30); }
    if (st.at === 5) this.tiptoe(st, dt); if (st.at === 8) { const k = st.k; if (k.s === 'wait' && k.t > 0.9 || (k.s === 'wait' && (k.t += dt) > 0.9)) { k.s = 'rise'; k.t = 0; k.x = 176 * T; k.y = gy; k.sink = 1; HUD.chapter('King Pinch', 'Bo: splash his face! Pip: dig under him!'); } }
    if (st.at === 8) for (const p of ps) if (p.x < 151.3 * T) { p.x = 151.3 * T; p.vx = Math.max(0, p.vx); }
    if (st.rain) { st.rain--; Pickups.total -= 2; for (let i = 0; i < 2; i++) { const q = Pickups.list.length; Pickups.line('doubloon', 1, st.k.x + (i ? 90 : -90), gy - 40, st.k.x + (i ? 90 : -90), gy - 40); } }
    if (st.done) { if (st.done < 0.5) Cam.shot = null; st.done += dt; st.gateU = Math.min(1, st.gateU + dt); }
    ps.forEach((p, i) => { const k = st.k, fl = st.at === 6; p.mood = !p.alive ? null : p.stun > 0 ? 'wow' : st.done ? 'happy' : fl ? (st.flood.leak > 0.7 || st.flood.stop > 4 ? 'scared' : 'fierce') : st.at === 7 ? 'happy' : k.s === 'steal' ? 'wow' : ['raise', 'burrow'].includes(k.s) && Math.abs(p.x - (k.tx || k.x)) < 120 ? 'scared' : null; if (st.at === 5 && !(p.vy < -20) && p.grounded && Math.abs(p.vx) < 130 && N(p) > 110) p.pose = p.pose || 'crouch'; });
  },
  swat(st, p) { const cx = p.x + p.w / 2, c = st.crabs.find(c => c.s === 'walk' && !c.friend && Math.abs(c.x - cx - p.face * 16) < 38 && Math.abs(c.y - p.y - p.h) < 24); if (!c) return false; this.flip(st, c, p.face); return true; },
  crabStep(st, dt) {
    for (const c of st.crabs) { c.t += dt; if (c.s === 'walk') { c.x += c.d * (c.friend ? 26 : 46) * dt; if (c.x < c.a) c.d = 1; if (c.x > c.b) c.d = -1; if (c.coin) { c.coin.x = c.x; c.coin.y = c.y - 40; c.coin.r = -40; } if (!c.friend) for (const p of G.players) if (p.alive && Math.abs(p.x + 11 - c.x) < 24 && p.y + p.h > c.y - 22 && p.y < c.y) { if (p.vy > 60 && p.y + p.h < c.y - 6) { p.vy = -430; this.flip(st, c, 1); } else this.ouch(st, p, Math.sign(p.x + 11 - c.x || 1) * 230, -260, 0.35); } } else if (c.s === 'flip') { if (c.coin) { c.coin.x = c.x; c.coin.y = c.y - 34 - Math.min(20, c.t * 60); } if (c.t > 3.2) { c.s = c.coin && !c.coin.off ? 'flip' : 'gone'; if (c.s === 'gone') FX.dust(c.x, c.y, 0, 6); } } }
  },
  tiptoe(st, dt) {
    const k = st.k; st.noise = Math.max(0, st.noise - dt * 0.2); G.players.forEach((p, i) => { const was = st.prev[i]; st.prev[i] = p.vy; const x = (p.x + 11) / T; if (k.s === 'sleep' && p.grounded && was > 330 && x > 110 && x < 134) { const n = clamp((was - 330) / 700, 0.08, 0.42); st.noise += n; FX.ring(p.x + 11, p.y + p.h, 30 + n * 90, '#ffe9b0', 3, 0.4); } });
    if (st.noise >= 1 && k.s === 'sleep') { st.noise = 0; k.s = 'grump'; k.t = 0; Sfx.play('tpKing'); fxShake(0.3); FX.word('WHO’S THERE?', k.x, k.y - 150, '#ffd447', 26); for (const p of G.players) if (p.alive && p.x > 111 * T && !p.onMover) this.ouch(st, p, -420, -280, 0.7); }
  },
  waters(st, dt) {
    const ps = G.players, W0 = st.wave, P0 = st.pit, gy = TIDE.gy; W0.t -= dt; W0.foam = Math.max(0, W0.foam - dt * 0.8);
    // the first hole: every wave runs into it
    if (st.at === 0) {
      if (P0.floor > 20) P0.t = (P0.t || 0) + dt; const ease = clamp(1 - ((P0.t || 0) - 16) / 26, 0.22, 1); // the tide goes out: a slow bucket gets there too
      if (W0.t <= 0) { W0.t = 5.2; W0.foam = 1; Sfx.play('tpWave'); if (P0.floor > 20 && !st.chest) { P0.d = Math.min((P0.floor - 20) * T - 6, P0.d + 26 * ease); FX.splash(15.4 * T, gy, 0.8); } } if (P0.floor > 20 && !st.chest) P0.d = Math.min((P0.floor - 20) * T - 6, P0.d + dt * ease * (9 + 8 * (P0.floor - 20)));
      let left = 0; for (let x = 15; x < 18; x++) for (let y = 20; y < 23; y++) if (tile(x, y) === '%') left++; if (left <= 1 && !st.chest) { for (let x = 15; x < 18; x++) for (let y = 20; y < 23; y++) G.level.grid[y][x] = '.'; P0.floor = 23; st.chest = { x: 16.5 * T, y: 23 * T, t: 0, open: 0 }; Sfx.play('tpWin'); FX.word('TREASURE!', 16.5 * T, 17 * T, '#ffd447', 30); }
      const q = st.chest; if (q && !q.held) { q.t += dt; const u = Math.min(1, q.t / 0.7); q.y = 23 * T - u * 5.4 * T + Math.sin(u * 3.14) * -26; P0.d = Math.min(3 * T - 8, P0.d + dt * 60); if (q.t > 1.3) { q.held = true; const k = st.k; k.s = 'steal'; k.t = 0; Sfx.play('tpSlam'); fxShake(0.4); Cam.show(12 * T, 9 * T, 18 * T, 13 * T, 2.6); } }
    } else if (P0.floor && st.at > 0) P0.d = Math.max(P0.d, 3 * T - 8);
    P0.pool.y = P0.floor * T - P0.d; P0.pool.h = P0.d;
    const b = st.bas; b.vis = b.vis === undefined ? b.d : b.vis + clamp(b.d - b.vis, -90 * dt, 42 * dt); b.pool.y = b.floor * T - b.vis; b.pool.h = b.vis; const row = Math.floor((b.pool.y + 8) / T), open = x => [0, 1, 2, 3, 4].some(i => row + i > 13 && row + i < 19 && tile(x, row + i) === '.'); b.pool.w = (6 + (open(48) ? 1 : 0) + (open(48) && open(49) ? 1 : 0)) * T;
    // the wreck: leaks run until a board is on them
    const H0 = st.hold; if (st.whoosh) { H0.d = Math.max(0, H0.d - dt * 260); if (st.at === 4) for (const p of ps) if (p.x > 101 * T && p.y > 20 * T && p.y < 30 * T) p.x += clamp(104.5 * T - p.x - 11, -160 * dt, 160 * dt); } else if (st.at === 4) { for (const q of st.leaks) { q.fix = Math.max(0, (q.fix || 0) - dt); if (!q.fix) { H0.d = Math.min(188, H0.d + dt * 8); if (Math.random() < dt * 26) fxAdd({ kind: 'drop', x: q.x * T, y: q.y * T, vx: 60 + Math.random() * 70, vy: -30, life: 0.6, col: '#bff0ff', size: 4, grav: 700 }); } } } H0.pool.y = H0.floor * T - H0.d; H0.pool.h = H0.d;
    // the flats: a wave from the right
    if (st.at === 3) { const inF = ps.some(p => p.x > 62 * T && p.x < 92 * T); if (W0.x === null) { if (inF) { W0.next = (W0.next === undefined ? 2.6 : W0.next) - dt; if (W0.next < 1.3 && !W0.warn) { W0.warn = true; Sfx.play('tpWave'); HUD.say('A big wave!', 1.2); } if (W0.next <= 0) { W0.x = 92 * T; W0.warn = false; W0.next = 5; } } } else {
      const was = W0.x; W0.x -= 430 * dt; for (const r of TIDE.rocks) if (was > (r + 2) * T && W0.x <= (r + 2) * T) { FX.splash((r + 1) * T, 17 * T, 2); fxShake(0.12); Sfx.play('splash'); } if (Math.random() < dt * 60) fxAdd({ kind: 'drop', x: W0.x, y: gy - 50, vx: -200, vy: -120 - Math.random() * 120, life: 0.6, col: '#e8fcff', size: 4, grav: 800 });
      for (const p of ps) { const x = (p.x + 11) / T; if (p.alive && Math.abs(p.x + 11 - W0.x) < 24 && p.y + p.h > gy - 50 && !TIDE.rocks.some(r => x > r - 2.4 && x < r + 0.2)) { this.ouch(st, p, -430, -210, 0.7); Pools.wave(p.x, 100); } } if (W0.x < 63 * T) W0.x = null; } }
  },
  onKill() {},

  // ---------- drawing
  backdrop() {
    if (artPlain()) return false; const st = G.mst, late = st.at >= 6; PSEA.scene(late ? 'w18sunset' : 'w18shore', TIDE.gy, -1e5, -1e5, 92.5 * T, 1e5); PSEA.scene(late ? 'w18sunset' : 'w18shore', TIDE.gy, 92.5 * T, -1e5, 110 * T, 8.6 * T); PSEA.scene(late ? 'w18sunset' : 'w18shore', TIDE.gy, 110 * T, -1e5, 143 * T, 12.4 * T); PSEA.scene('w18hold', TIDE.gy, 92.5 * T, 8.6 * T, 110 * T, 31 * T); PSEA.scene('w18grotto', 42 * T, 92.5 * T, 31 * T, 143 * T, 1e5); PSEA.scene('w18grotto', 42 * T, 110 * T, 12.4 * T, 143 * T, 31 * T); PSEA.scene('w18sunset', TIDE.gy, 143 * T, -1e5, 1e5, 1e5); return true;
  },
  back() { Props.draw('back'); const st = G.mst; if (st.k.s === 'sleep' || st.k.s === 'grump' || st.k.s === 'gone' && st.flood && st.flood.t < 2) this.drawKing(st); for (const [x, y] of [[96.8, 10], [101.8, 10], [106.6, 10], [110, 34]]) if (Cam.see(x * T, y * T, 120)) PSEA.lantern(x * T, y * T, 1); for (const [x, y] of [[196, 14.4], [200, 13.8], [204, 14.4], [208, 13.8]]) if (Cam.see(x * T, y * T, 120)) PSEA.lantern(x * T, y * T, 0.9, ['#ff7a9a', '#ffd766', '#7fe0a8', '#8fc8ff'][x / 4 % 4 | 0]); },
  sp: (k, w, h, ox, oy, f, z = Math.max(1.01, Cam.cfg.zoom)) => artSprite('tp' + k, w, h, ox, oy, f, z),
  put(s, x, y, a = 0, sx = 1, sy = 1) { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); blitSprite(s, 0, 0); ctx.restore(); },
  draw() {
    const st = G.mst, L = G.level, g = L.grid, gy = TIDE.gy, V = Cam.view(), sp = this.sp, put = this.put, t = G.clock; this.lightUp(st);
    // the X, until it is dug
    // sand
    const x0 = Math.max(0, Math.floor(V.x / T)), x1 = Math.min(L.cols - 1, Math.ceil((V.x + V.w) / T)), y0 = Math.max(0, Math.floor(V.y / T)), y1 = Math.min(L.rows - 1, Math.ceil((V.y + V.h) / T)), so = (x, y) => '#%W'.includes(tile(x, y)); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y][x] === '%') { const m = (so(x, y - 1) ? 0 : 1) | (so(x + 1, y) ? 0 : 2) | (so(x, y + 1) ? 0 : 4) | (so(x - 1, y) ? 0 : 8) | ('#W'.includes(tile(x, y + 1)) ? 16 : 0), v = (x * 7 + y * 13) % 9; blitSprite(sp('sand' + m + '_' + v, 38, 56, 4, 4, TideArt.sand(m, v)), x * T, y * T); }
    if (tile(16, 20) === '%') { ctx.strokeStyle = '#8f1f2f'; ctx.lineWidth = 11; ctx.lineCap = 'round'; for (const [w, c] of [[11, '#7a1a2c'], [7, '#ff4a4a']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(15.75 * T, gy + 5); ctx.lineTo(17.25 * T, gy + 21); ctx.moveTo(17.25 * T, gy + 5); ctx.lineTo(15.75 * T, gy + 21); ctx.stroke(); } }
    // the wreck's wood
    if (Cam.see(100 * T, 18 * T, 560)) { const W2 = (x, y, w, h, sd) => blitSprite(sp('wd' + w + 'x' + h, w * T + 4, h * T + 4, 2, 2, c => { Brush.boards(c, 0, 0, w * T, h * T, '#8a5234', sd, { row: 15, nails: 1 }); c.fillStyle = 'rgba(255,214,160,0.45)'; c.fillRect(0, 0, w * T, 3); c.fillStyle = 'rgba(40,14,24,0.4)'; c.fillRect(0, h * T - 4, w * T, 4); }), x * T, y * T); W2(92, 8, 18, 2, 3); W2(94, 20, 7, 1.55, 4); W2(100, 21, 1, 9, 5); W2(108, 10, 2, 20, 6); }
    Props.draw('mid');
    if (Cam.see(TIDE.gate * T, gy, 340) && st.gateU < 1) put(sp('gate', 40, 350, 4, 346, TideArt.gate), TIDE.gate * T, gy + st.gateU * 330);
    this.drawLeaks(st); this.drawChest(st); if (!['sleep', 'grump', 'gone', 'none', 'wait'].includes(st.k.s)) this.drawKing(st);
    if (Cam.see(st.raft.x + 90, st.raft.y, 160)) put(sp('raft', 192, 34, 6, 8, TideArt.raft), st.raft.x, st.raft.y);
    const m = st.boat; if (Cam.see(m.x + 75, m.y, 200)) { const F = st.flood, a = st.at === 7 && F.fly < 2.3 ? (F.fly / 2.3 - 0.45) * 0.5 : F && st.at === 6 ? Math.sin(t * 2) * 0.03 : 0; ctx.save(); ctx.translate(m.x + 75, m.y); ctx.rotate(a); blitSprite(sp('boat', 200, 90, 98, 44, c => { c.translate(-75, 0); TideArt.boat(c); }), 0, 0); if (F && st.at === 6 && F.leak > 0.02) { ctx.fillStyle = 'rgba(120,214,240,0.8)'; rr(-66, 2 - F.leak * 17, 132, F.leak * 17, 3); ctx.fill(); ctx.fillStyle = '#e8fcff'; ctx.fillRect(-66, 1 - F.leak * 17, 132, 2); } ctx.restore(); Lumen.lamp(m.x + 75, m.y - 10, 130, '#ffd873', 0.6); }
    for (const c of st.crabs) if (c.s !== 'gone' && Cam.see(c.x, c.y, 60)) { PSEA.crab(c.x, c.y, c.friend ? 22 : 24, t + c.a, { walk: c.s === 'walk', flip: c.s === 'flip', up: c.s === 'walk', look: c.d, col: c.friend ? ['#ff9a5a', '#7fc8ff'][c.d > 0 ? 1 : 0] : null }); }
    Pickups.draw(); if (st.flood && st.flood.claw && st.flood.claw.t > 0.7) { const C2 = st.flood.claw, u = clamp((C2.t - 1.05) / 0.12, 0, 1) * (1 - clamp((C2.t - 1.5) / 0.3, 0, 1)); this.drawClaw(C2.x, st.flood.by + 70 - u * 96, 0, C2.s ? 1 : -1, C2.hit ? 0.1 : 0.9, 0.95); }
    Pools.draw(); this.drawWaves(st); if (st.whoosh && st.hold.d > 4) { const x = 104.5 * T; ctx.fillStyle = 'rgba(160,226,244,0.75)'; rr(x - 34 + Math.sin(t * 20) * 3, 27 * T, 68, 15 * T, 20); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 5; i++) ctx.fillRect(x - 28 + i * 13, 27 * T + ((t * 900 + i * 90) % 400), 4, 60); }
    if (st.at >= 7 && st.flood.fly < 2.6) { const x = 137 * T, a = 1 - clamp((st.flood.fly - 1) / 1.6, 0, 1); const w = 74 * a, top = Math.min(12 * T, Math.max(3 * T, st.boat.y + 20)); const q = ctx.createLinearGradient(x - w, 0, x + w, 0); q.addColorStop(0, 'rgba(150,226,244,0.5)'); q.addColorStop(0.5, 'rgba(230,250,255,0.9)'); q.addColorStop(1, 'rgba(120,206,236,0.5)'); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(x - w, 13 * T); ctx.quadraticCurveTo(x - w * 0.6, top + 40, x - w * 1.3, top); ctx.lineTo(x + w * 1.3, top); ctx.quadraticCurveTo(x + w * 0.6, top + 40, x + w, 13 * T); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.92)'; for (let i = 0; i < 13; i++) { const u = i / 12 * 2 - 1; circle(x + u * w * 1.42, top + 6 + u * u * 20 + Math.sin(t * 15 + i * 2) * 5, (15 - u * u * 6) * (0.4 + a * 0.6)); ctx.fill(); } ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 6; i++) ctx.fillRect(x - w * 0.6 + i * w * 0.22, top + 20 + (t * -700 + i * 77) % 90, 5, 70); }
  },
  drawLeaks(st) { if (st.at > 4 || !Cam.see(97 * T, 17 * T, 300)) return; for (const q of st.leaks) { const x = q.x * T, y = q.y * T; ctx.fillStyle = '#1d1220'; ctx.beginPath(); ctx.moveTo(x - 13, y - 3); ctx.lineTo(x - 3, y - 8); ctx.lineTo(x + 11, y - 4); ctx.lineTo(x + 7, y + 6); ctx.lineTo(x - 9, y + 6); ctx.fill(); if (st.at === 4 && !q.fix) { const s = Math.sin(G.clock * 22) * 2; ctx.strokeStyle = 'rgba(150,226,244,0.85)'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 34, y + 2 + s, x + 44, TIDE.gy - 2); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke(); } if (q.fix > 0) this.put(this.sp('board', 54, 24, 27, 12, TideArt.board), x, y + (q.fix < 2 ? Math.sin(G.clock * 40) * 1.5 : 0), q.x > 97 ? 0.2 : -0.2); } },
  drawChest(st) { const q = st.chest, k = st.k; if (!q) { return; } let x = q.x, y = q.y; if (k.s === 'steal' && k.t > 0.45) { const u = clamp((k.t - 0.45) / 0.3, 0, 1); x = q.x + (k.x - 74 - q.x) * u; y = q.y + (TIDE.gy - 128 + k.sink * 140 - q.y) * u; } if (st.done) { const u = Math.min(1, st.done * 2); y = TIDE.gy - Math.sin(u * 3.14) * 50; } this.put(this.sp('chest' + (q.open ? 1 : 0), 90, 90, 45, 80, c => PSEA.chest(c, 0, 0, 62, q.open)), x, y); Lumen.lamp(x, y - 20, 130, '#ffd873', 0.8); },
  drawClaw(x, y, a, s, open, k = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s * k, k); blitSprite(this.sp('claw0', 100, 120, 44, 104, TideArt.claw(0)), 0, 0); ctx.save(); ctx.translate(-2, -20); ctx.rotate(-open * 0.7); ctx.translate(2, 20); blitSprite(this.sp('claw1', 60, 100, 46, 90, TideArt.claw(1)), 0, 0); ctx.restore(); ctx.restore(); },
  drawKing(st) {
    const k = st.k, x = k.x, gy = k.y, t = G.clock, sleep = k.s === 'sleep', walk = k.s === 'walk', D = '#5a1430'; if (k.sink >= 1 && k.s !== 'burrow') return;
    if (k.s === 'burrow' && k.sink >= 1) { const j = Math.sin(t * 40) * 2; blitSprite(this.sp('mound', 170, 50, 85, 44, c => { for (const [w, h, col] of [[80, 34, '#9a6538'], [78, 31, '#f0c980'], [50, 24, '#fbe2a6']]) { c.fillStyle = col; c.beginPath(); c.moveTo(-w, 3); c.quadraticCurveTo(-w * 0.4, -h * 1.5, 0, -h); c.quadraticCurveTo(w * 0.4, -h * 1.3, w, 3); c.fill(); } }), x + j, gy); return; }
    const dy = k.sink * 170, bob = sleep ? Math.sin(t * 1.4) * 3 : Math.sin(t * (walk ? 14 : 5)) * 2.4, tilt = k.tilt || 0; ctx.save(); if (k.sink > 0) { ctx.beginPath(); ctx.rect(x - 400, gy - 500, 800, 502); ctx.clip(); } ctx.translate(x, gy + dy); if (tilt > 1) { ctx.translate(0, -60 - 50 * Math.min(1, (tilt - 1) / 1.6)); ctx.rotate(tilt); ctx.translate(0, 48); } else ctx.rotate(tilt);
    // legs, arms, shell
    ctx.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const w = tilt > 1 ? Math.sin(t * 18 + i * 2 + s) * 14 : walk ? Math.sin(t * 16 + i * 2.1 + (s > 0 ? 1.5 : 0)) * 7 : 0, xa = s * (46 + i * 9), xb = s * (76 + i * 17); for (const [lw, c] of [[15, D], [10, '#e2443c']]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(xa, -36); ctx.quadraticCurveTo(xb, -62 + i * 9, xb + s * 6 + w, -5); ctx.stroke(); } }
    const arm = s => { const i = s > 0 ? 1 : 0, u = k.up[i]; let ax = s * 104, ay = -50, a = s * 0.25; if (u >= 0) { ax = s * (104 + u * 6); ay = -50 - u * 92; a = s * (0.3 + u * 0.12); } if (k.s === 'raise' && i === k.side) { ax = (k.tx - x) * 0.8; ay = -140 - 20 * Math.sin(k.t * 20) * 0.1; a = s * 0.2 + 3.14 * clamp(k.t * 3 - 0.6, 0, 1) * s; } if (k.s === 'stuck' && i === k.side) { ax = k.tx - x; ay = -64; a = 3.14; } if (sleep) { ax = s * 92; ay = -16; a = s * 1.3; } for (const [lw, c] of [[24, D], [17, '#d23a40']]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(s * 58, -64 + bob); ctx.quadraticCurveTo(s * 98, -60 + ay * 0.2, ax, ay); ctx.stroke(); } this.drawClaw(ax, ay, a, s, k.s === 'raise' && i === k.side ? 0.9 : 0.2 + 0.2 * Math.sin(t * 6 + s), 0.86); };
    arm(-1); arm(1); blitSprite(this.sp('king', 180, 176, 90, 160, TideArt.king), 0, bob);
    // eyes on stalks, a mouth
    const shut = sleep || k.s === 'daze', by = bob - 104; for (const s of [-1, 1]) { const ex = s * 25 + (k.look || 0) * 3, ey = by - 36 + Math.sin(t * 3 + s) * 2 + (sleep ? 20 : 0); ctx.strokeStyle = D; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(s * 21, by + 6); ctx.lineTo(ex, ey); ctx.stroke(); ctx.strokeStyle = '#ff7a5a'; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = D; circle(ex, ey, 15.5); ctx.fill(); ctx.fillStyle = shut ? '#ff8a6a' : '#fffaf0'; circle(ex, ey, 13); ctx.fill(); if (shut) { ctx.strokeStyle = D; ctx.lineWidth = 3; ctx.beginPath(); if (sleep) ctx.arc(ex, ey - 2, 8, 0.3, 2.84); else { ctx.moveTo(ex - 7, ey - 6); ctx.lineTo(ex + 6, ey); ctx.lineTo(ex - 7, ey + 6); } ctx.stroke(); } else { ctx.fillStyle = '#241320'; circle(ex + (k.look || 0) * 4.5, ey + 1, 6); ctx.fill(); ctx.fillStyle = '#ffffff'; circle(ex + (k.look || 0) * 4.5 + 2, ey - 1.6, 2); ctx.fill(); if (!st.done) { ctx.strokeStyle = D; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(ex - s * 13, ey - 14); ctx.lineTo(ex + s * 9 * -1 * -1, ey - 8 - 6); ctx.stroke(); } } }
    const my = bob - 58; ctx.fillStyle = '#4a0f28'; ctx.beginPath(); if (st.done) { ctx.moveTo(-22, my - 6); ctx.quadraticCurveTo(0, my + 26, 22, my - 6); ctx.quadraticCurveTo(0, my + 4, -22, my - 6); } else if (sleep) ctx.ellipse(0, my + 2, 9 + Math.sin(t * 1.4) * 3, 7, 0, 0, 6.3); else { const o = k.s === 'raise' || k.s === 'steal' || k.s === 'rise' ? 15 : 6; ctx.ellipse(0, my + 2, 23, o, 0, 0, 6.3); } ctx.fill(); if (!sleep && !st.done) { ctx.fillStyle = '#fff6e0'; for (const u of [-13, -4, 5]) ctx.fillRect(u, my - 6, 7, 6); }
    if (k.wet > 0) { ctx.fillStyle = `rgba(170,232,248,${0.5 * k.wet})`; for (let i = 0; i < 9; i++) { const u = (t * 1.2 + i * 0.3) % 1; circle(-60 + i * 15, -100 + u * 80, 4); ctx.fill(); } } if (k.s === 'daze') for (let i = 0; i < 4; i++) { const a = t * 4 + i * 1.57; ctx.fillStyle = '#ffd766'; ctx.beginPath(); const X = Math.cos(a) * 52, Y = -176 + Math.sin(a) * 12; for (let j = 0; j < 10; j++) { const q = j * 0.628 + a, r = j & 1 ? 4 : 9; ctx.lineTo(X + Math.cos(q) * r, Y + Math.sin(q) * r); } ctx.fill(); }
    ctx.restore();
    if (k.dig > 0) { ctx.fillStyle = '#b07a44'; ctx.beginPath(); ctx.ellipse(x + k.ds * 40, gy + 2, 30 + 40 * k.dig, 5 + 7 * k.dig, 0, 0, 6.3); ctx.fill(); HUD.meter(x, gy - 200, 80, k.dig); }
    if (k.s === 'raise') { const u = clamp(k.t, 0, 1); ctx.strokeStyle = `rgba(255,70,70,${0.5 + 0.4 * Math.sin(t * 24)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(k.tx, gy, 48, 10, 0, 0, 6.3); ctx.stroke(); ctx.fillStyle = `rgba(60,10,40,${0.3 * u})`; ctx.fill(); }
  },
  drawWaves(st) {
    const W0 = st.wave, gy = TIDE.gy, t = G.clock; if (st.at === 0 && W0.foam > 0) { const u = Math.sin(W0.foam * 3.14); ctx.fillStyle = `rgba(170,232,246,${0.6 * u})`; ctx.beginPath(); ctx.moveTo(-20, gy); const X = 20 * T * u; for (let x = -20; x <= X; x += 12) ctx.lineTo(x, gy - 9 * (1 - x / (X + 40)) - 2 + Math.sin(x * 0.05 + t * 6) * 2); ctx.lineTo(X + 16, gy); ctx.fill(); ctx.strokeStyle = `rgba(255,255,255,${0.9 * u})`; ctx.lineWidth = 3; ctx.stroke(); }
    if (st.at === 3 && W0.x !== null) { const x = W0.x, w = 190; const g = ctx.createLinearGradient(0, gy - 70, 0, gy); g.addColorStop(0, '#bff0fa'); g.addColorStop(0.4, '#4fc0dc'); g.addColorStop(1, '#2380b4'); ctx.save(); ctx.beginPath(); ctx.rect(62.9 * T, gy - 200, 29.2 * T, 202); ctx.clip(); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 14, gy + 2); ctx.quadraticCurveTo(x + 10, gy - 34, x - 30, gy - 52); ctx.quadraticCurveTo(x - 6, gy - 82, x + 34, gy - 62); ctx.quadraticCurveTo(x + w * 0.6, gy - 30, x + w * 2, gy + 2); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 32, gy - 48); ctx.quadraticCurveTo(x - 6, gy - 80, x + 40, gy - 58); ctx.quadraticCurveTo(x + 80, gy - 40, x + 130, gy - 22); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i < 9; i++) { circle(x - 34 + i * 9 + Math.sin(t * 20 + i) * 3, gy - 50 + Math.cos(t * 17 + i * 2) * 5 - i, 6 - i * 0.4); ctx.fill(); } ctx.restore(); }
  },
  drawTop() {
    const st = G.mst, t = G.clock; Props.draw('front');
    // the shovel and the bucket in their hands
    const sh = this.sp('shovel', 26, 52, 13, 25, TideArt.shovel), bu = this.sp('bucket' + st.bucket, 30, 34, 15, 14, TideArt.bucket(st.bucket));
    G.players.forEach((p, i) => { if (!p.alive) return; const s = st.tool[i], x = p.x + p.w / 2, y = p.y + p.h, f = p.face; if (!i) this.put(sh, x + f * (13 + s * 7), y - 11 - s * 2, f * (0.5 + Math.sin(s * 3.14) * 1.5), f, 1); else this.put(bu, x + f * (14 + s * 6), y - 17 - Math.sin(s * 3.14) * 9, f * -s * 1.2, 1, 1); });
    for (const b of st.blobs) { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx)); ctx.fillStyle = 'rgba(90,190,226,0.9)'; ctx.beginPath(); ctx.ellipse(-4, 0, 20, 11, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#c8f4ff'; ctx.beginPath(); ctx.ellipse(2, -3, 12, 5, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#ffffff'; circle(9, -4, 2.6); ctx.fill(); ctx.restore(); }
    // Polly, who has the map
    const px = st.at === 0 ? 20.4 : st.at < 3 ? 40.6 : st.at === 3 ? 82.6 : st.at === 4 ? 96.2 : st.done ? 202 : null; if (px) JK.parrot(px * T, (st.at === 0 ? 19.1 : st.at < 3 ? 16 : st.at === 3 ? 17 : st.at === 4 ? 20 : 18.8) * T - 12, 1.1, t);
    if (Cam.see(137 * T, 24 * T, 700) && st.at < 7) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; JK.shaft(137 * T, 12 * T, 70, 137 * T, 40 * T, 90, 0.16, '190,250,255'); ctx.restore(); }
    const cx = Cam.x + W / Cam.z / 2; if (cx < 88 * T) PSEA.near(st.at >= 6 ? 'w18sunset' : 'w18shore', TIDE.gy);
  },
  lightUp(st) {
    const cx = Cam.x + W / Cam.z / 2, cy = Cam.y + H / Cam.z / 2; let q;
    if (cx < 93 * T && st.at < 6) q = { dayCol: '#fffbe8', sun: [742, 88], sunCol: '#fff6cc', rays: 0.4, mist: 0.08, mistCol: '#d8f0f4', shadowTint: '#1f3a5a', vignette: 0.2 };
    else if (cx > 143 * T || st.at >= 7) q = { day: 0.98, dayCol: '#ffe8d0', sun: [560, 330], sunCol: '#ffc890', rays: 0.5, mist: 0.12, mistCol: '#ffb990', shadowTint: '#3a1c4a', lightTint: '#ffe4c0', vignette: 0.28 };
    else if (cy < 30 * T && cx < 111 * T) q = { day: 0.72, dayCol: '#ffe0c0', sun: [300, -40], sunCol: '#ffe0a8', rays: 0.3, mist: 0.16, mistCol: '#c99a72', shadowTint: '#2a1430', vignette: 0.4 };
    else q = { day: 0.66, dayCol: '#a8e8ee', sun: [480, -60], sunCol: '#bff6ff', rays: 0.14, mist: 0.2, mistCol: '#4aa6b4', shadowTint: '#081f3a', caustics: 0.16, vignette: 0.44, bloom: 0.34 };
    JK.light(st, q);
  },
  hud() {
    const st = G.mst, ps = G.players, k = st.k; HUD.count(0, c => PICKUP_ART.doubloon(c, 0), Pickups.got, Pickups.total); if (G.mode !== 'play') return; const N = p => (p.x + p.w / 2) / T, [a, b] = ps;
    if (st.at === 0 && !st.chest) { if (st.dug < 3) { HUD.point(16.5 * T, 19 * T, { text: 'X marks the spot' }); if (Math.abs(N(a) - 16.5) < 2) HUD.prompt(0, 'act', 'Hold to dig'); } if (st.pit.d > 14 && Math.abs(N(b) - 16.5) < 4) HUD.prompt(1, 'act', st.bucket ? 'Throw it away' : 'Scoop'); }
    if (st.at === 1 && N(a) > 23 && tile(26, 19) === '%') HUD.prompt(0, 'act', 'Dig through'); if (st.at === 2 && st.bas.d < 10 * T) { if (!st.bucket && N(b) > 32 && N(b) < 38) HUD.prompt(1, 'act', 'Scoop'); if (st.bucket && N(b) > 39) HUD.prompt(1, 'act', 'Throw it in'); if (st.buckets < 8) HUD.point(st.bucket ? 44.5 * T : 35.5 * T, st.bucket ? 18 * T : 15 * T, { col: PCOL[1] }); }
    if (st.at === 4 && !st.whoosh) { if (st.hold.d < 24) HUD.point(104.5 * T, 26 * T, { text: 'Dig here', col: PCOL[0] }); const l = st.leaks.find(q => !q.fix && Math.abs(N(a) - q.x) < 1.3); if (l) HUD.prompt(0, 'act', 'Board it up'); if (N(b) > 98.6) HUD.prompt(1, 'act', st.bucket ? 'Throw it out' : 'Scoop'); }
    if (st.at === 5) { if (st.noise > 0.03) HUD.meter(k.x, k.y - 172, 90, Math.min(1, st.noise), st.noise > 0.6 ? '#ff5f5f' : C.gold); HUD.point(137 * T, 39.6 * T, { text: 'Both aboard' }); }
    if (st.at === 6 && st.flood.t > 1.2) { const F = st.flood; if (F.left > 3) HUD.prompt(0, 'act', 'Dig up!'); if (F.leak > 0.35) HUD.prompt(1, 'act', 'Bail!'); HUD.meter(b.x + 11, b.y - 52, 54, F.leak, F.leak > 0.7 ? '#ff5f5f' : '#7fd8f4'); if (F.stop > 2) HUD.meter(137 * T, F.by - 74, 90, 1 - F.stop / 9, '#ff8a5c'); }
    if (st.at === 8 && k.s !== 'wait' && !st.done) { if (k.s === 'daze') HUD.point(k.x, TIDE.gy - 200, { text: 'Dig under him', col: PCOL[0] }); else if (!st.bucket && k.s !== 'flip') for (const q of [158.9, 189.9]) HUD.point(q * T, TIDE.gy - 20, { col: PCOL[1], text: k.round ? '' : 'Water' }); }
    if (st.done > 1.5) HUD.point(211 * T, 17 * T, {});
  },
};
