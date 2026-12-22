/* Pip & Bo - 17-1 Temple Doors (rebuilt Dec 2026): one long run through a temple that is awake.
   1 The Jaguar Gate    over the lily pond to a stone jaguar. One stands on its paw and the jaws open for the other, who
                        does the same from the inside.
   2 The Hall of Eyes   stone faces that open their eyes now and then: whoever moves is sneezed back down the hall. The
                        doors slide shut slowly, so the two of you plan each dash around the eyes.
   3 The Sinking Hall   slabs that go down under your feet and a swinging blade. The stone on each shore holds it all still
                        for a friend; the brave just run.
   4 The Flooding Well  the floor gives way. Up again through two hatches, one holds and one climbs, with the water behind.
   5 The Stone Serpent  (the peak) the water throws them out on the roof, and the temple's guardian comes after them:
                        doors to open together and slam behind them, a bridge to hold, a floor that crumbles.
   6 The Sun Door       both on the sun stones until the last light reaches the serpent.
   One map, one camera. Painters shared by World 17: js/levels/world17/jungle-kit.js. */
'use strict';

const TD = {
  gy: 24 * T, ry: 16 * T,
  idols: [{ x: 54.5, a: 48.6, b: 61.4 }, { x: 75.5, a: 69.4, b: 81.6 }, { x: 92.5, a: 86.6, b: 98.2 }],
  slabs: [103.1, 107.7, 112.3, 123.2, 128, 132.8], blades: [109.4, 130], plates: [100, 119, 139],
  trap: [147, 152], shaft: [145, 154], hatch: [[36, 'I'], [30, 'K']], planks: [39, 33, 27],
  doors: { A: { x: 36, y: 24, t: 1.5 }, B: { x: 64, y: 24 }, C: { x: 84, y: 24 }, S: { x: 179, y: 16 } },
  slam: 199, crumble: [204, 214], sunX: [222, 229], out: 234, rest: [160, 181.4, 201.2, 217.6],
};
const TD_LAND = Land.make(240, 48, m => {
  // 1 the pond and the jaguar
  m.ground(0, 8, 24); m.ground(9, 15, 30); m.ground(16, 239, 24); m.put(3, 23, '1'); m.put(5, 23, '2');
  m.fill(20, 23, 5, 1); m.fill(21, 22, 3, 1); m.put(29, 23, 'a'); m.fill(34, 0, 5, 20, '%'); m.fill(36, 20, 1, 4, 'A'); m.put(42, 23, 'a'); m.put(45, 23, 'F');
  // 2 the hall of eyes
  m.fill(39, 0, 108, 14); m.wall(38, 14, 116, 10, 't');
  for (const [x, w] of [[46, 4], [58, 4], [67, 4], [80, 2], [87, 3], [97, 3], [106, 7], [117, 5], [126, 8], [141, 3]]) m.open(x, 15, w, 7);
  for (const [x, ch] of [[64, 'B'], [84, 'C']]) { m.fill(x - 1, 14, 3, 6); m.fill(x, 20, 1, 4, ch); }
  m.put(60, 23, 'b'); m.put(67, 23, 'b'); m.put(72, 23, 'c'); m.fill(77, 21, 4, 1, '='); m.put(79, 20, 'c'); m.put(87, 23, 'j'); m.put(100, 23, 'F');
  // 3 the sinking hall
  m.clear(102, 24, 15, 7); m.clear(122, 24, 16, 7); m.wall(102, 24, 15, 7, 't'); m.wall(122, 24, 16, 7, 't'); for (const x of TD.plates) m.put(x, 23, 'd');
  // 4 the well
  m.clear(145, 25, 10, 17); m.wall(145, 24, 10, 18, 't'); m.fill(147, 24, 6, 1, '%');
  for (const [y, ch] of TD.hatch) { m.fill(145, y, 10, 1); m.fill(148, y, 4, 1, ch); } for (const y of TD.planks) m.fill(148, y, 4, 1, '=');
  m.put(145, 41, 'h'); m.put(154, 35, 'h'); m.put(145, 35, 'i'); m.put(154, 29, 'i');
  // 5 the roof
  m.fill(153, 16, 87, 8); m.ground(157, 239, 16); m.put(159, 15, 'F'); m.fill(164, 15, 2, 1); m.fill(168, 14, 2, 2);
  m.put(177, 15, 'e'); m.fill(173, 13, 4, 1, '='); m.put(174, 12, 'e'); m.fill(178, 6, 3, 6); m.fill(179, 12, 1, 4, 'S');
  m.clear(186, 16, 8, 6); m.fill(186, 21, 8, 1, '^'); m.fill(186, 16, 8, 1, 'W'); m.put(183, 15, 'f'); m.put(196, 15, 'f');
  m.fill(198, 6, 3, 6); m.clear(204, 16, 11, 6); m.fill(204, 21, 11, 1, '^'); m.fill(204, 16, 11, 1, '%');
  // 6 the sun door
  m.put(218, 15, 'F'); m.put(222, 15, 'g'); m.put(229, 15, 'g'); m.fill(233, 4, 3, 8); m.fill(234, 12, 1, 4, '%'); m.wall(235, 6, 5, 10, 'g'); m.fill(239, 0, 1, 16); m.fill(236, 4, 4, 2); m.put(235, 15, 'E');
});

(() => {
  const LV = LEVELS.find(l => l.name === 'Temple Doors');
  for (const k of ['map', 'signs', 'medals', 'rooms', 'noFalls', 'ownHUD', 'act', 'legend']) delete LV[k];
  Object.assign(LV, TD_LAND, {
    mode: 'temple', big: true, respawn: 'safe', recordName: 'Temple Doors 2', ownArt: 'ABCSIKW', music: 'temple',
    cam: { zoom: 1.45, min: 0.78, look: 100, pad: [170, 110], y: 0.68 },
    theme: { scene: 'w17jungle', terrain: 'w17temple' }, scenes: ['w17jungle', 'w17hall', 'w17roof'],
    tip: 'One of you holds the stone, the other goes. The temple is awake: keep moving, except when it looks at you!',
    switches: {
      A: { plate: 'a', type: 'gate', hold: 1.1 }, B: { plate: 'b', type: 'gate', hold: 1.6 }, C: { plate: 'c', type: 'gate', all: true, hold: 3.4 },
      I: { plate: 'h', type: 'gate', hold: 0.9 }, K: { plate: 'i', type: 'gate', hold: 0.9 }, S: { plate: 'e', type: 'gate', all: true, hold: Infinity }, W: { plate: 'f', type: 'bridge', hold: 0.8 },
    },
    signs: [
      { x: 26.4 * T, y: TD.gy, text: 'Stand on the paw\nand it opens wide', post: true, size: 17 },
      { x: 47 * T, y: TD.gy, text: 'Eyes open?\nFreeze!', post: true, size: 17 },
      { x: 97.6 * T, y: TD.gy, text: 'Hold it still\nfor your friend', post: true, size: 17 },
    ],
  });
})();

Object.assign(Sfx.extra, {
  tdStone(k) { this.noise(0.4, { f: 240 * (k || 1), to: 120, vol: 0.09 }); this.tone(62 * (k || 1), 0.35, 'triangle', 0.08, 44); },
  tdThud() { this.noise(0.22, { f: 420, to: 90, vol: 0.13 }); this.tone(74, 0.24, 'sine', 0.13, 38); },
  tdEyes() { this.tone(330, 0.22, 'sine', 0.05, 494); this.tone(494, 0.3, 'triangle', 0.04, 660); },
  tdAchoo() { this.noise(0.5, { f: 900, to: 2600, vol: 0.12 }); this.tone(210, 0.3, 'sawtooth', 0.05, 90); },
  tdBlade() { this.noise(0.3, { f: 900, to: 2200, vol: 0.05 }); },
  tdRoar() { this.noise(1, { f: 420, to: 130, vol: 0.14 }); this.tone(92, 0.9, 'sawtooth', 0.09, 48); this.tone(138, 0.7, 'square', 0.03, 66); },
  tdSlither() { this.noise(0.3, { f: 200, to: 130, vol: 0.07 }); this.tone(48, 0.25, 'sawtooth', 0.03, 40); },
  tdRush() { this.noise(1.1, { f: 300, to: 1800, vol: 0.12 }); },
  tdSun() { [0, 4, 7, 12, 16].forEach((n, i) => { this.tone(392 * Math.pow(2, n / 12), 0.7, 'triangle', 0.05, null, i * 0.07); }); },
});

/* ---------- paintings ---------- */
const TDart = {
  // the jaguar's head round the gate: origin in the middle of its mouth, on the ground. The mouth (150 wide, 122 high) stays open
  jaguar(c) {
    const S = '#a59c6c', D = Brush.dark(S, 0.4), L = Brush.lite(S, 0.24), J = '#4fb79a', K = '#23302a';
    // the stepped temple it is built into
    for (const [w, y, h] of [[430, -330, 70], [360, -400, 74], [286, -470, 74]]) { Brush.stones(c, -w / 2, y, w, h, Brush.dark(S, 0.06), w, { row: 17, moss: 1 }); c.fillStyle = D; c.fillRect(-w / 2 - 6, y - 8, w + 12, 9); c.fillStyle = L; c.fillRect(-w / 2 - 6, y - 10, w + 12, 4); for (let i = 0; i < w / 62; i++) JK.glyph(c, i % 6, -w / 2 + 34 + i * 62, y + h / 2 + 3, 15, Brush.a(J, 0.8)); }
    for (const s of [-1, 1]) { Brush.stones(c, s * 178 - 38, -262, 76, 264, S, 7 + s, { row: 18, moss: 1.2 }); c.fillStyle = D; c.fillRect(s * 178 - 44, -270, 88, 10); c.fillStyle = L; c.fillRect(s * 178 - 44, -272, 88, 4); for (let i = 0; i < 3; i++) JK.glyph(c, (i * 2 + (s > 0 ? 1 : 0)) % 6, s * 178, -214 + i * 74, 20, Brush.a(J, 0.9)); }
    // ears, skull, cheeks
    const blob = (pts, a, b) => { c.beginPath(); pts.forEach((p, i) => (i ? c.quadraticCurveTo(...p) : c.moveTo(...p))); c.closePath(); c.fillStyle = K; c.fill(); c.strokeStyle = K; c.lineWidth = 6; c.lineJoin = 'round'; c.stroke(); const g = c.createLinearGradient(-120, -330, 120, -80); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fill(); };
    for (const s of [-1, 1]) { blob([[s * 62, -300], [s * 78, -366, s * 126, -356], [s * 150, -322, s * 122, -270]], L, S); c.fillStyle = '#7a4a40'; c.beginPath(); c.moveTo(s * 84, -300); c.quadraticCurveTo(s * 96, -340, s * 122, -336); c.quadraticCurveTo(s * 132, -314, s * 114, -286); c.closePath(); c.fill(); }
    blob([[-138, -132], [-154, -250, -104, -304], [0, -346, 104, -304], [154, -250, 138, -132], [128, -92, 92, -118], [84, -150, 0, -150], [-84, -150, -92, -118], [-128, -92, -138, -132]], L, S);
    c.save(); c.clip(); const R = Brush.rng(5); for (let i = 0; i < 90; i++) { c.fillStyle = Brush.a(R() < 0.5 ? K : '#fff6cf', R(0.05, 0.13)); circleOn(c, R(-150, 150), R(-340, -90), R(2, 9)); c.fill(); }
    // rosettes
    for (const [x, y, r] of [[-104, -262, 15], [104, -262, 15], [-118, -214, 13], [118, -214, 13], [-44, -308, 12], [44, -308, 12], [0, -322, 9], [-126, -160, 11], [126, -160, 11], [-84, -288, 9], [84, -288, 9]]) { c.strokeStyle = 'rgba(58,40,34,0.75)'; c.lineWidth = r * 0.42; c.setLineDash([r * 1.1, r * 0.5]); circleOn(c, x, y, r); c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(58,40,34,0.35)'; circleOn(c, x, y, r * 0.4); c.fill(); } c.restore();
    // brows and eye holes (the level lights them)
    for (const s of [-1, 1]) { c.fillStyle = K; c.beginPath(); c.moveTo(s * 22, -232); c.quadraticCurveTo(s * 60, -274, s * 100, -240); c.quadraticCurveTo(s * 66, -212, s * 22, -232); c.closePath(); c.fill(); c.strokeStyle = L; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * 16, -240); c.quadraticCurveTo(s * 58, -286, s * 108, -248); c.stroke(); c.strokeStyle = J; c.lineWidth = 3; c.beginPath(); c.moveTo(s * 34, -214); c.quadraticCurveTo(s * 70, -200, s * 104, -222); c.stroke(); }
    // nose and muzzle
    c.fillStyle = K; c.beginPath(); c.moveTo(-34, -208); c.lineTo(34, -208); c.quadraticCurveTo(30, -178, 0, -170); c.quadraticCurveTo(-30, -178, -34, -208); c.fill(); c.fillStyle = '#8a4a42'; c.beginPath(); c.moveTo(-28, -204); c.lineTo(28, -204); c.quadraticCurveTo(24, -182, 0, -175); c.quadraticCurveTo(-24, -182, -28, -204); c.fill(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-20, -202, 34, 4);
    for (const s of [-1, 1]) { c.fillStyle = Brush.lite(S, 0.34); c.beginPath(); c.ellipse(s * 46, -160, 48, 30, s * 0.12, 0, 6.3); c.fill(); c.fillStyle = 'rgba(40,40,30,0.55)'; for (let i = 0; i < 6; i++) { circleOn(c, s * (24 + (i % 3) * 17), -168 + (i > 2 ? 15 : 0), 2.4); c.fill(); } }
    // the mouth: gums, the upper teeth, the long fangs beside the way in, the lower jaw as a doorstep
    c.fillStyle = '#7e3a3c'; c.beginPath(); c.moveTo(-92, -122); c.quadraticCurveTo(0, -152, 92, -122); c.lineTo(84, -112); c.quadraticCurveTo(0, -138, -84, -112); c.closePath(); c.fill();
    const tooth = (x, y, w, h) => { c.fillStyle = K; c.beginPath(); c.moveTo(x - w / 2 - 2, y - 2); c.lineTo(x + w / 2 + 2, y - 2); c.quadraticCurveTo(x + w * 0.3, y + h * 0.7, x, y + h + 3); c.quadraticCurveTo(x - w * 0.3, y + h * 0.7, x - w / 2 - 2, y - 2); c.fill(); const g = c.createLinearGradient(x - w / 2, y, x + w / 2, y); g.addColorStop(0, '#cfc39a'); g.addColorStop(0.6, '#fff8e0'); g.addColorStop(1, '#d8cba2'); c.fillStyle = g; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.quadraticCurveTo(x + w * 0.3, y + h * 0.7, x, y + h); c.quadraticCurveTo(x - w * 0.3, y + h * 0.7, x - w / 2, y); c.fill(); };
    for (const s of [-1, 1]) tooth(s * 74, -122, 24, 58); for (let i = -2; i <= 2; i++) tooth(i * 22, -131 + Math.abs(i) * 3, 17, 15);
    for (const s of [-1, 1]) { Brush.stones(c, s * 92 - 17, -62, 34, 64, S, 14 + s, { row: 15, moss: 1 }); c.fillStyle = '#efe6c0'; c.beginPath(); c.moveTo(s * 92 - 13, -62); c.quadraticCurveTo(s * 92, -112, s * 92 + s * 4, -100); c.quadraticCurveTo(s * 92 + 10, -80, s * 92 + 13, -62); c.closePath(); c.fill(); c.fillStyle = 'rgba(120,96,60,0.4)'; c.fillRect(s * 92 - 13, -68, 26, 6); }
    // creepers all over
    for (let i = 0; i < 9; i++) JK.vine(c, -200 + i * 50 + R(-10, 10), -322 + R(-120, 10), -206 + i * 50 + R(-14, 14), R(-240, -120) - (Math.abs(i - 4) < 3 ? 110 : 0), 0, i, '#4e9a45'); for (let i = 0; i < 90; i++) { const u = R(); Brush.leaf(c, R(-230, 230), -334 - u * 140, R(8, 15), R(0, 6.28), R.pick(['#4e8b3f', '#6aa94a', '#3b7440', '#86c05a'])); }
  },
  slab(c) {
    // a sliding door, 34 wide, 126 high, its foot at 0
    Brush.stones(c, -17, -126, 34, 126, '#9c946b', 11, { row: 21, moss: 0.3 }); c.fillStyle = 'rgba(20,32,28,0.55)'; c.fillRect(-17, -126, 3, 126); c.fillRect(14, -126, 3, 126); c.fillStyle = '#3a4a40'; rrOn(c, -14, -92, 28, 46, 5); c.fill(); c.fillStyle = '#c9c08c'; c.fillRect(-17, -128, 34, 5); c.fillStyle = '#5d5a42'; c.fillRect(-17, -7, 34, 7); c.fillStyle = 'rgba(255,255,220,0.35)'; c.fillRect(-13, -122, 2, 112);
  },
  sinker(c) { Brush.stones(c, 0, 0, 90, 22, '#a89f72', 21, { row: 11, moss: 0.6 }); c.fillStyle = '#d8cf9c'; rrOn(c, 0, -1, 90, 6, 3); c.fill(); c.fillStyle = '#86b84a'; for (let i = 0; i < 9; i++) { circleOn(c, 4 + i * 10.4, 1, 3 + i % 3); c.fill(); } JK.glyph(c, 5, 45, 13, 7, '#4fb79a'); c.fillStyle = 'rgba(20,32,28,0.4)'; c.fillRect(0, 19, 90, 3); },
  blade(c) {
    // the pendulum: pivot at 0, 0, its blade 262 below
    Brush.beam(c, 0, 0, 0, 236, 9, '#7d5230', 4); c.fillStyle = '#c9a24c'; for (const y of [6, 70, 134, 198]) { rrOn(c, -7, y, 14, 7, 2); c.fill(); }
    c.save(); c.translate(0, 250); c.fillStyle = '#2f3a40'; c.beginPath(); c.moveTo(-15, -26); c.lineTo(15, -26); c.quadraticCurveTo(44, -14, 46, 10); c.quadraticCurveTo(0, 48, -46, 10); c.quadraticCurveTo(-44, -14, -15, -26); c.fill(); const g = c.createLinearGradient(0, -24, 0, 36); g.addColorStop(0, '#8fa3a6'); g.addColorStop(0.6, '#cfdcdc'); g.addColorStop(1, '#f7ffff'); c.fillStyle = g; c.beginPath(); c.moveTo(-13, -23); c.lineTo(13, -23); c.quadraticCurveTo(39, -12, 42, 9); c.quadraticCurveTo(0, 42, -42, 9); c.quadraticCurveTo(-39, -12, -13, -23); c.fill(); c.fillStyle = 'rgba(40,60,66,0.4)'; c.beginPath(); c.moveTo(-38, 8); c.quadraticCurveTo(0, 26, 38, 8); c.quadraticCurveTo(0, 18, -38, 8); c.fill(); JK.glyph(c, 0, 0, -4, 13, '#b5762c'); c.restore();
  },
  lily(c) { c.fillStyle = 'rgba(16,50,40,0.35)'; c.beginPath(); c.ellipse(0, 5, 37, 6, 0, 0, 6.3); c.fill(); c.fillStyle = '#2f7d3f'; c.beginPath(); c.ellipse(0, 1.5, 37, 6.4, 0, 0, 6.3); c.fill(); c.fillStyle = '#5fb84a'; c.beginPath(); c.ellipse(0, -1, 36, 5.6, 0, 0, 6.3); c.fill(); c.strokeStyle = '#a6e070'; c.lineWidth = 1.2; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(0, -1); c.lineTo(i * 11, -1 + (3.6 - Math.abs(i)) * (i & 1 ? 1 : -1)); c.stroke(); } c.fillStyle = '#ff9fd0'; for (let i = 0; i < 5; i++) { Brush.leaf(c, 24, -4, 9, -2.6 + i * 0.52, i & 1 ? '#ffc2e2' : '#ff8cc4'); } c.fillStyle = '#ffd447'; circleOn(c, 24, -5, 2); c.fill(); },
  altar(c) { Brush.stones(c, -30, -44, 60, 46, '#a59c6c', 8, { row: 12, moss: 0.7 }); c.fillStyle = '#5d5a42'; c.fillRect(-36, -50, 72, 8); c.fillStyle = '#d8cf9c'; c.fillRect(-36, -53, 72, 4); JK.glyph(c, 0, 0, -22, 13, '#7fe0b4'); },
  idol(c) { c.save(); c.scale(0.27, 0.27); JK.idolHead(c, 100, '#ffc53d', { jade: '#fff0a0', seed: 2 }); c.restore(); },
  // the sun dial: 0, 0 is its middle; r 92
  dial(c) {
    c.fillStyle = '#3a2a30'; circleOn(c, 0, 0, 104); c.fill(); const g = c.createRadialGradient(-20, -30, 10, 0, 0, 104); g.addColorStop(0, '#f0cd86'); g.addColorStop(1, '#a8733c'); c.fillStyle = g; circleOn(c, 0, 0, 100); c.fill(); c.strokeStyle = '#5c3a2c'; for (const [r, w] of [[96, 3], [72, 5], [44, 4]]) { c.lineWidth = w; circleOn(c, 0, 0, r); c.stroke(); } c.strokeStyle = 'rgba(255,240,190,0.6)'; c.lineWidth = 2; for (const r of [93, 69, 41]) { circleOn(c, 0, 0, r); c.stroke(); }
    for (let i = 0; i < 12; i++) { const a = i * 0.5236; JK.glyph(c, i % 6, Math.cos(a) * 84, Math.sin(a) * 84, 9, '#5c3a2c'); c.fillStyle = '#5c3a2c'; c.save(); c.rotate(a + 0.26); c.beginPath(); c.moveTo(50, -7); c.lineTo(66, 0); c.lineTo(50, 7); c.closePath(); c.fill(); c.restore(); }
    JK.glyph(c, 0, 0, 0, 32, '#5c3a2c');
  },
  arch(c) {
    // a broken arch of the roof gallery, 300 wide, 260 high
    for (const s of [-1, 1]) JK.column(c, s * 118, -190, 2, 40, '#b98a5c', 4 + s, { glow: '#ffe9a0', at: 0.45, vine: 0.6 });
    c.strokeStyle = '#7e5a44'; c.lineWidth = 34; c.beginPath(); c.moveTo(-118, -204); c.quadraticCurveTo(-60, -262, 14, -258); c.stroke(); c.strokeStyle = '#cfa06c'; c.lineWidth = 26; c.beginPath(); c.moveTo(-118, -206); c.quadraticCurveTo(-60, -264, 12, -260); c.stroke(); c.strokeStyle = 'rgba(90,56,48,0.6)'; c.lineWidth = 2; for (let i = 0; i < 7; i++) { const u = i / 6, x = (1 - u) * (1 - u) * -118 + 2 * u * (1 - u) * -60 + u * u * 12, y = (1 - u) * (1 - u) * -206 + 2 * u * (1 - u) * -264 + u * u * -260; c.beginPath(); c.moveTo(x - 4, y - 13); c.lineTo(x + 4, y + 13); c.stroke(); }
    Brush.stones(c, 88, -222, 62, 30, '#b98a5c', 8, { row: 14 }); JK.vine(c, -96, -250, 6, -236, 60, 3, '#7d9a3f'); JK.vine(c, 2, -250, 6, -150, 0, 5, '#7d9a3f');
  },
  // the serpent's head, looking right; its neck joins at 0, 0. pal: stone or gold
  head(P) { return c => {
    const { m, l, d, k, j } = P;
    for (let i = 0; i < 7; i++) { const a = -2.75 + i * 0.27; c.save(); c.translate(-14, -14); c.rotate(a); c.fillStyle = k; rrOn(c, 8, -10, 74 - Math.abs(i - 3) * 5, 20, 9); c.fill(); const g = c.createLinearGradient(10, 0, 76, 0); g.addColorStop(0, d); g.addColorStop(1, i & 1 ? j : l); c.fillStyle = g; rrOn(c, 10, -7.6, 69 - Math.abs(i - 3) * 5, 15.2, 7); c.fill(); c.fillStyle = Brush.a(k, 0.4); c.fillRect(14, -1, 50, 2); c.restore(); }
    c.lineJoin = 'round'; c.beginPath(); c.moveTo(-34, 22); c.quadraticCurveTo(-46, -26, -8, -42); c.quadraticCurveTo(30, -54, 60, -34); c.quadraticCurveTo(104, -26, 116, -2); c.quadraticCurveTo(116, 14, 100, 14); c.lineTo(20, 16); c.quadraticCurveTo(0, 34, -34, 22); c.closePath(); c.fillStyle = k; c.fill(); c.strokeStyle = k; c.lineWidth = 6; c.stroke();
    let g = c.createLinearGradient(0, -50, 0, 26); g.addColorStop(0, l); g.addColorStop(0.55, m); g.addColorStop(1, d); c.fillStyle = g; c.fill(); c.save(); c.clip();
    c.strokeStyle = Brush.a(k, 0.4); c.lineWidth = 2; for (let y = -38; y < 30; y += 13) { c.beginPath(); c.moveTo(-50, y); c.lineTo(120, y + 5); c.stroke(); for (let x = -46 + (y & 1 ? 11 : 0); x < 118; x += 23) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 1, y + 13); c.stroke(); } } c.fillStyle = Brush.a(j, 0.8); c.beginPath(); c.moveTo(-40, -8); c.quadraticCurveTo(20, 6, 112, 2); c.lineTo(112, 9); c.quadraticCurveTo(20, 14, -40, 0); c.fill(); c.restore();
    c.fillStyle = k; c.beginPath(); c.ellipse(34, -22, 17, 12, 0.1, 0, 6.3); c.fill(); c.strokeStyle = l; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(10, -30); c.quadraticCurveTo(34, -48, 62, -26); c.stroke(); c.fillStyle = k; c.beginPath(); c.ellipse(102, -12, 5, 3.6, 0.4, 0, 6.3); c.fill();
    for (const [x, h] of [[92, 26], [72, 13], [56, 11], [40, 10]]) { c.fillStyle = '#fff6da'; c.beginPath(); c.moveTo(x - 6, 12); c.lineTo(x + 6, 12); c.quadraticCurveTo(x + 2, 12 + h * 0.6, x, 12 + h); c.quadraticCurveTo(x - 4, 12 + h * 0.6, x - 6, 12); c.fill(); }
  }; },
  jawPart(P) { return c => { const { m, l, d, k } = P; c.beginPath(); c.moveTo(-10, -4); c.lineTo(74, -8); c.quadraticCurveTo(92, -4, 84, 10); c.quadraticCurveTo(40, 26, -8, 16); c.closePath(); c.fillStyle = k; c.fill(); c.strokeStyle = k; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke(); const g = c.createLinearGradient(0, -8, 0, 22); g.addColorStop(0, m); g.addColorStop(1, d); c.fillStyle = g; c.fill(); c.fillStyle = '#7e3a3c'; c.beginPath(); c.moveTo(-4, -4); c.lineTo(74, -8); c.lineTo(76, -3); c.lineTo(-4, 3); c.fill(); for (const x of [72, 58, 44, 30]) { c.fillStyle = '#fff6da'; c.beginPath(); c.moveTo(x - 5, -5); c.lineTo(x + 5, -6); c.lineTo(x, -5 - (x > 70 ? 17 : 9)); c.closePath(); c.fill(); } c.fillStyle = l; c.fillRect(4, 9, 60, 2.4); }; },
  seg(P, i) { return c => {
    // one ring of its body, r 34
    const { m, l, d, k, j } = P; c.fillStyle = k; circleOn(c, 0, 0, 36); c.fill(); const g = c.createRadialGradient(8, -14, 4, 0, 0, 36); g.addColorStop(0, l); g.addColorStop(0.5, m); g.addColorStop(1, d); c.fillStyle = g; circleOn(c, 0, 0, 33); c.fill(); c.save(); c.clip(); c.strokeStyle = Brush.a(k, 0.45); c.lineWidth = 2.2; for (const x of [-20, 0, 20]) { c.beginPath(); c.moveTo(x, -36); c.quadraticCurveTo(x + 8, 0, x, 36); c.stroke(); } c.beginPath(); c.moveTo(-36, 10); c.lineTo(36, 10); c.stroke(); c.fillStyle = Brush.a(j, 0.85); c.fillRect(-36, -4, 72, 5); c.restore(); if (i === 0) JK.glyph(c, 5, 0, -16, 9, k); c.fillStyle = l; c.beginPath(); c.moveTo(-9, -31); c.lineTo(0, -46); c.lineTo(9, -31); c.closePath(); c.fill(); c.strokeStyle = k; c.lineWidth = 2; c.stroke();
  }; },
};
const TD_STONE = { m: '#8c9a78', l: '#cdd6a4', d: '#4a5c4e', k: '#1e2b28', j: '#46b79a' }, TD_GOLD = { m: '#f0b53c', l: '#fff0ac', d: '#b06a24', k: '#5a3018', j: '#ffdf74' };

// the walls of the well: the great serpent carved in them wakes as the water climbs, and jaguar mouths pour it in
Object.assign(TDart, {
  relief(c) { // 0, 0 = the well's edge at the top of the room; 520 wide, 500 high
    const P = [[60, 486], [150, 492], [270, 470], [380, 452], [452, 410], [440, 352], [352, 326], [230, 322], [130, 300], [92, 246], [140, 200], [250, 188], [364, 176], [424, 130], [392, 76], [300, 58], [204, 66], [120, 84]], pts = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < 12; k++) { const t = k / 12, q = j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t); pts.push([q(0), q(1)]); } }
    const N = pts.length, r = i => 9 + 25 * Math.min(1, i / N * 1.5), run = (dr, dx, dy, col) => { c.fillStyle = col; for (let i = 0; i < N; i++) { circleOn(c, pts[i][0] + dx, pts[i][1] + dy, Math.max(0.5, r(i) + dr)); c.fill(); } };
    run(9, 0, 2, 'rgba(8,20,20,0.55)'); run(4, 0, 0, '#1d2c28'); run(0, 0, 0, '#6f7a58'); run(-3, 2, -3, '#98a072'); run(-10, 1, -1, '#838c64'); c.lineCap = 'round'; for (let i = 6; i < N - 4; i += 5) { const [x, y] = pts[i], [x2, y2] = pts[i + 1], a = Math.atan2(y2 - y, x2 - x), R = r(i) - 4; c.strokeStyle = 'rgba(28,44,36,0.55)'; c.lineWidth = 2.4; c.beginPath(); c.arc(x - Math.cos(a) * R * 0.5, y - Math.sin(a) * R * 0.5, R, a - 1.1, a + 1.1); c.stroke(); c.strokeStyle = 'rgba(214,214,160,0.4)'; c.lineWidth = 1.2; c.beginPath(); c.arc(x - Math.cos(a) * R * 0.5 - 1.6, y - Math.sin(a) * R * 0.5 - 1.6, R, a - 0.9, a + 0.9); c.stroke(); }
    // the head, seen from the side, jaws at the well
    c.save(); c.translate(104, 86); for (const [k, col] of [[6, '#1d2c28'], [0, '#8f9a6c']]) { c.fillStyle = c.strokeStyle = col; c.lineWidth = k * 2; c.lineJoin = 'round'; c.beginPath(); c.moveTo(34, -40); c.quadraticCurveTo(-10, -58, -54, -30); c.quadraticCurveTo(-82, -16, -84, 2); c.lineTo(-30, 8); c.lineTo(-76, 26); c.quadraticCurveTo(-60, 50, -6, 46); c.quadraticCurveTo(34, 44, 40, 20); c.closePath(); if (k) c.stroke(); c.fill(); } c.fillStyle = 'rgba(224,226,170,0.5)'; c.beginPath(); c.ellipse(-26, -34, 34, 8, 0.24, 0, 6.3); c.fill(); c.fillStyle = '#eef0c8'; for (const [x, y, d] of [[-74, 3, 13], [-58, 5, 9], [-44, 7, 8], [-64, 24, -11], [-48, 19, -8]]) { c.beginPath(); c.moveTo(x - 5, y); c.lineTo(x + 5, y); c.lineTo(x, y + d); c.fill(); } c.fillStyle = '#1d2c28'; c.beginPath(); c.ellipse(-24, -16, 15, 11, 0.2, 0, 6.3); c.fill(); for (let i = 0; i < 6; i++) { const a = -2.3 + i * 0.42; c.save(); c.translate(30, -10); c.rotate(a + 1.571); c.fillStyle = '#1d2c28'; c.beginPath(); c.ellipse(0, -66, 12, 34, 0, 0, 6.3); c.fill(); c.fillStyle = i & 1 ? '#5f8f7c' : '#a59c6c'; c.beginPath(); c.ellipse(0, -66, 8.6, 30, 0, 0, 6.3); c.fill(); c.restore(); } c.restore();
  },
  mouth(c) { // a jaguar's mouth to pour from, looking right
    c.fillStyle = '#16231f'; rrOn(c, -6, -34, 50, 66, 12); c.fill(); const g = c.createLinearGradient(0, -30, 0, 30); g.addColorStop(0, '#d8cf9c'); g.addColorStop(1, '#7f8058'); c.fillStyle = g; rrOn(c, -4, -31, 45, 60, 10); c.fill(); c.fillStyle = '#a59c6c'; c.beginPath(); c.moveTo(2, -28); c.lineTo(8, -42); c.lineTo(18, -30); c.fill(); c.fillStyle = '#16231f'; c.beginPath(); c.ellipse(20, -16, 6, 4.4, 0.3, 0, 6.3); c.fill(); c.fillStyle = '#7fe4f0'; circleOn(c, 21, -16, 2.6); c.fill(); c.fillStyle = '#16231f'; rrOn(c, 14, -4, 32, 24, 7); c.fill(); c.fillStyle = '#f2ecc8'; for (const x of [22, 34]) { c.beginPath(); c.moveTo(x - 4, -4); c.lineTo(x + 4, -4); c.lineTo(x, 7); c.fill(); } for (let i = 0; i < 3; i++) { c.fillStyle = '#4a4e38'; circleOn(c, 4 + (i & 1) * 6, -6 + i * 10, 2.4); c.fill(); }
  },
});

MODES.temple = {
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump', bo: '<kbd>←</kbd><kbd>→</kbd> move <kbd>↑</kbd> jump' },
  medals: { bronze: 'Both reach the golden shrine', goals: [{ key: 'time', gold: 150, silver: 240 }, { key: 'bananas', gold: 34, silver: 22, more: true, word: 'golden banana' }, { key: 'falls', gold: 3, silver: 8, word: 'fall' }] },
  medalValues() { return { bananas: Pickups.got }; },
  stats() { return [['Golden bananas', Pickups.got + ' of ' + Pickups.total]]; },

  setup(st, L) {
    const gy = TD.gy; Object.assign(st, { part: -1, look: 0, door: {}, gone: [], idol: TD.idols.map((q, i) => ({ ...q, t: i * 0.7, open: 0, seen: 0, gust: 0 })), froz: 0, phase: 0, trap: 'set', trapT: 0, best: 0, gey: 0, chase: 'sleep', k: 0, ct: 0, bash: 0, hits: 0, slam: 0, sun: 0, done: 0, gate: 0, mango: 0, crumb: [], bit: 0 });
    for (const k of 'ABCSIK') st.door[k] = 0; st.bridge = 0;
    st.lily = [10.2, 13.3].map((x, i) => Movers.add({ kind: 'lily', i, x: x * T, y: gy + 14, w: 66, h: 10, dip: 0, thin: true }));
    st.slab = TD.slabs.map(x => Movers.add({ kind: 'slab', x: x * T, y: gy, w: 90, h: 22, t: 0, d: 0 }));
    st.disc = Movers.add({ kind: 'disc', x: 147 * T, y: 44 * T, w: 6 * T, h: 18, off: true });
    Pools.add({ x: 9 * T - 2, y: gy + 20, w: 7 * T + 4, h: 170 }); Pools.add({ x: 102 * T - 2, y: gy + 66, w: 15 * T + 4, h: 150 }); Pools.add({ x: 122 * T - 2, y: gy + 66, w: 16 * T + 4, h: 150 });
    st.well = Pools.add({ x: 145 * T, y: 44 * T, w: 10 * T, h: 2 * T });
    st.snake = { x: 151 * T, y: 26 * T, a: -1.2, jaw: 0, v: 0, trail: [] };
    const B = (n, x0, y0, x1, y1, up = 0) => Pickups.line('banana', n, x0 * T, y0 * T, x1 * T, y1 * T, up);
    B(3, 10.8, 22.4, 14.6, 22.4, 26); B(3, 21.6, 21, 23.4, 21); B(2, 51, 22.8, 53, 22.8); B(2, 77.6, 19.6, 80, 19.6); B(3, 89, 22.8, 95.6, 22.8, 60); B(3, 104.6, 21.8, 113.8, 21.8); B(3, 124.7, 21.8, 134.3, 21.8); B(2, 147, 37.6, 152.8, 37.6); B(2, 147, 31.6, 152.8, 31.6); B(2, 147, 26, 152.8, 26); B(2, 164.7, 13.6, 169, 12.2); B(2, 174.6, 11.2, 176.4, 11.2); B(4, 187, 14.8, 193, 14.8); B(4, 205, 14.6, 213.6, 14.6, 14); B(3, 224, 14.8, 227, 14.8, 30);
    this.dress(gy);
  },

  dress(gy) {
    const ry = TD.ry, P = (l, x, y, box, key, paint, o) => Props.add(l, x * T, y, box, 'td' + key, paint, o);
    const G1 = { leaf: '#3f9a4a' }, G2 = { leaf: '#5fb24a' }, giant = (x, h, w, s, lf) => P('back', x, gy + 6, [-w * 5, -h - w * 3, w * 5, 14], 'giant' + s, c => JK.giant(c, 0, 0, h, w, { leaf: lf || '#3f8f4c', trunk: '#7a5a44' }, s), { sway: 0.4 });
    const fe = (x, y, s, sd, l = 'mid') => P(l, x, y + 3, [-s * 1.3, -s * 1.3, s * 1.3, 8], 'fern' + s + sd, c => Brush.fern(c, 0, 0, s, { leaf: '#4fae52' }, sd)), bu = (x, y, s, sd, l = 'back', pal = G1) => P(l, x, y + 4, [-s * 1.4, -s * 1.5, s * 1.4, 8], 'bush' + s + sd, c => Brush.bush(c, 0, 0, s, pal, sd)), rk = (x, y, s, sd) => P('back', x, y + 3, [-s * 1.4, -s * 1.4, s * 1.4, 8], 'rock' + s + sd, c => Brush.rock(c, 0, 0, s, { moss: '#6fae5c' }, sd));
    const col = (x, y, h, w, sd, o = {}, l = 'back', tint = '#8f9a78') => P(l, x, y + 2, [-w, -h - 12, w, 10], 'col' + h + w + sd + tint, c => JK.column(c, 0, -h, 0, w, tint, sd, o)), palm = (x, s, sd) => P('back', x, gy + 4, [-s * 0.7, -s * 1.15, s * 0.7, 10], 'palm' + s + sd, c => Brush.tree(c, 0, 0, s, { leaf: '#56b04c', trunk: '#7d6246' }, sd, 'palm'), { sway: 1.4 });
    // 1 the forest
    giant(1.4, 330, 44, 1); giant(18.4, 400, 50, 2, '#4a9c50'); palm(7.6, 190, 3); palm(25.6, 220, 6); bu(5.4, gy, 38, 1); bu(16.8, gy, 34, 3, 'back', G2); bu(27.6, gy, 40, 4); fe(8.2, gy, 34, 1); fe(16.4, gy, 40, 2); fe(25.4, gy, 34, 3); fe(31, gy, 40, 5); rk(19.4, gy, 28, 2); rk(30.8, gy, 34, 6); col(24.8, gy, 120, 34, 2, { moss: 1.2 }); col(20.2, gy, 74, 34, 5, { moss: 1.4, band: 0 });
    P('back', 5, gy + 4, [-60, -90, 60, 10], 'headA', c => JK.idolHead(c, 60, '#93906c', { seed: 1 })); for (const x of [9.1, 15.8]) P('front', x, gy + 8, [-46, -70, 46, 10], 'reed' + x, c => Brush.reeds(c, 0, 0, 48, {}, 3), { sway: 3 });
    P('mid', 36.5, gy, [-262, -500, 262, 8], 'jaguar', TDart.jaguar);
    // 2, 3 the halls: columns, pots, roots through the roof
    for (const [x, sd] of [[50.4, 3], [66.4, 4], [70.4, 6], [87.6, 7], [97.2, 2], [104.8, 5], [115, 8], [124, 3], [136.4, 9], [142.4, 4]]) col(x, gy + (x > 102 && x < 117 || x > 122 && x < 138 ? 200 : 0), 300 + (x > 102 && x < 117 || x > 122 && x < 138 ? 200 : 0), 42, sd, { vine: 0.4, glow: '#9df0c4', moss: 0.9 }, 'back', '#6f8f78');
    TD.idols.forEach((q, i) => P('back', q.x, gy - 16, [-140, -262, 140, 24], 'idol' + i, c => { Brush.stones(c, -96, -4, 192, 22, '#6f8f78', 4 + i, { row: 11, moss: 1 }); JK.idolHead(c, 184, ['#93a07a', '#9c9468', '#86a08c'][i], { seed: i }); }));
    for (const [x, s] of [[44, 1], [57.4, 2], [82, 3], [88.6, 4], [100.8, 5], [120.4, 6], [140, 7], [143.6, 2]]) P('mid', x, gy + 1, [-26, -44, 26, 8], 'pot' + s, c => TDart.pot ? TDart.pot(c, s) : 0);
    for (let i = 0; i < 26; i++) { const x = 40.5 + i * 4.05, len = 26 + (i * 37) % 74; P('mid', x, 14 * T - 4, [-26, -6, 26, len + 14], 'hang' + i, c => JK.vine(c, 0, -4, (i % 3 - 1) * 8, len, 0, i, '#4c9a48'), { sway: 2 }); }
    for (const x of [48.4, 62, 86.4, 101.4, 121.4, 138.6, 156.4]) fe(x, gy, 26 + (x * 7 | 0) % 10, (x | 0) % 5);
    // 4 the well: its altar and the room over it
    P('mid', 150, gy, [-40, -60, 40, 6], 'altar', TDart.altar); for (const [x, y] of [[145.6, 42], [154.2, 42], [145.5, 36], [154.4, 30]]) fe(x, y * T, 22, 4);
    // 5, 6 the roof
    for (const [x, s] of [[163, 1], [184, 2], [209, 3], [218.6, 4]]) P('back', x, ry + 2, [-150, -300, 150, 10], 'arch', TDart.arch);
    for (const [x, h, sd] of [[172, 150, 3], [190, 96, 5], [196.6, 190, 7], [202.8, 120, 2], [231.4, 230, 6], [215.6, 80, 8]]) col(x, ry, h, 40, sd, { vine: 0.5, glow: '#ffe9a0', band: h > 100 ? 1 : 0 }, 'back', '#b98a5c');
    for (const x of [158.2, 166.8, 181.8, 194.6, 203, 216.4, 220, 231]) fe(x, ry, 26 + x % 9, x % 5 | 0); for (const x of [161.4, 177.4, 185, 202, 217.4, 232]) bu(x, ry, 28, x % 6 | 0, 'back', { leaf: '#8a9a45' });
    P('back', 225.5, ry - 150, [-110, -110, 110, 110], 'dial', TDart.dial); P('back', 225.5, ry, [-60, -60, 60, 8], 'dialfoot', c => { Brush.stones(c, -46, -52, 92, 54, '#b98a5c', 6, { row: 13, moss: 0.6 }); });
    P('mid', 238.2, ry - 74, [-30, -40, 30, 20], 'gidol', TDart.idol); P('mid', 238.2, ry, [-40, -80, 40, 6], 'shrine', c => { Brush.stones(c, -20, -74, 40, 76, '#d9a94e', 4, { row: 13, moss: 0 }); c.fillStyle = '#fff0ac'; c.fillRect(-26, -78, 52, 6); });
  },

  // ---------- 2 the eyes
  eyes(st, dt) {
    for (const q of st.idol) {
      const near = G.players.some(p => p.alive && p.x > (q.a - 8) * T && p.x < (q.b + 4) * T && p.y > 13 * T && p.y < 25 * T); q.gust = Math.max(0, q.gust - dt * 1.6); q.seen -= dt;
      if (near) q.t += dt; else if (q.t > 2.3 || q.t < 0) q.t = 0.3;
      const was = q.on; if (q.t > 3.6) q.t = 0; q.warn = q.t > 1.75 && q.t < 2.3; q.on = q.t >= 2.3; q.open = approach(q.open, q.on ? 1 : q.warn ? 0.22 + 0.1 * Math.sin(q.t * 40) : 0, dt * 9); if (q.on && !was) Sfx.play('tdEyes');
      if (!q.on || q.t < 2.46) continue;
      for (const p of G.players) { const x = (p.x + p.w / 2) / T; if (!p.alive || p.stun > 0 || x < q.a || x > q.b || p.y < 14 * T || p.y > 25 * T) continue; if (Math.abs(p.vx) < 26 && p.grounded) continue;
        p.vx = -430; p.carryVx = -200; p.vy = -250; p.stun = 0.75; p.knockT = 0.5; q.gust = 1; q.seen = 1.2; Sfx.play('tdAchoo'); FX.word('ACHOO!', q.x * T, TD.gy - 150, '#c9ffd8', 26); FX.leaves(q.x * T, TD.gy - 60, 18); FX.smoke(q.x * T, TD.gy - 60, 6, 'rgba(210,255,220,0.6)', 14); Cam.kick(-8, 0); st.sneezes = (st.sneezes || 0) + 1; }
    }
  },
  // ---------- 3 slabs and blades
  sinking(st, dt) {
    const L = G.level, held = L.plates.some(p => p.letter === 'd' && p.down); if (held !== st.held) { if (dt && st.held !== undefined && G.players.some(p => p.x > 96 * T && p.x < 142 * T)) Sfx.play(held ? 'tdThud' : 'tdStone', 1.4); st.held = held; }
    st.froz = approach(st.froz, held ? 1 : 0, dt * 3); if (!held) st.phase += dt * 1.9;
    st.blade = TD.blades.map((x, i) => { const free = Math.sin(st.phase + i * 1.3) * 0.86, a = free + (1.22 * (free < 0 ? -1 : 1) - free) * st.froz; return { x: x * T, a, bx: x * T + Math.sin(a) * 256, by: 14 * T + Math.cos(a) * 256, v: Math.cos(st.phase + i * 1.3) }; });
    if (!held) for (const b of st.blade) { if (Math.abs(b.a) < 0.05 && !b.w && !reduceMotion && Math.abs(G.players[0].x - b.x) < 400 && !(st.whT > 0)) { Sfx.play('tdBlade'); st.whT = 0.4; } for (const p of G.players) if (p.alive && !(p.stun > 0) && Math.hypot(p.x + p.w / 2 - b.bx, p.y + p.h / 2 - b.by) < 42) { p.vx = Math.sign(b.v) * 420; p.carryVx = p.vx; p.vy = -300; p.stun = 0.6; p.knockT = 0.5; Sfx.play('bonk'); FX.hit(p.x + 11, p.y + 13, { k: 0.8, dir: b.v > 0 ? 0 : 3.14 }); } }
    st.whT = (st.whT || 0) - dt;
    for (const m of st.slab) { const on = m.on[0] || m.on[1]; if (held) { m.d = approach(m.d, 0, dt * 70); m.t = 0; } else if (on) { m.t += dt; if (m.t > 0.5) m.d = Math.min(120, m.d + dt * (40 + m.t * 50)); else if (Math.random() < dt * 20) FX.dust(m.x + Math.random() * 90, TD.gy + 20, 0, 1); } else { m.t = Math.max(0, m.t - dt * 2); if (m.t <= 0) m.d = approach(m.d, 0, dt * 80); } Movers.to(m, m.x, TD.gy + m.d); }
  },

  // ---------- 4 the well
  floor(st, open) { const g = G.level.grid; for (let x = TD.trap[0]; x <= TD.trap[1]; x++) g[24][x] = open ? '.' : '%'; for (const y of TD.planks) for (let x = 148; x < 152; x++) g[y][x] = open === 1 ? '.' : '='; },
  wellStep(st, dt) {
    const ps = G.players, L = G.level, W2 = st.well, feet = p => p.y + p.h, inn = p => p.x > 146 * T && p.x < 153 * T;
    if (st.trap === 'set') { if (ps.every(p => p.alive && p.grounded && p.x > 147 * T && p.x + p.w <= 153 * T + 1 && p.y < 25 * T)) { st.trap = 'grab'; st.trapT = 0; Sfx.play('tdStone'); } return; }
    if (st.trap === 'grab') { st.trapT += dt; if (st.trapT > 0.25 && st.trapT < 1) { fxShake(0.12); if (Math.random() < dt * 30) FX.dust((147 + Math.random() * 6) * T, TD.gy, 0, 2); } if (st.trapT > 0.95) { st.trap = 'fall'; st.trapT = 0; this.floor(st, 1); for (let i = 0; i < 6; i++) FX.shards((147.5 + i) * T, TD.gy + 14, 5, ['#a59c6c', '#d8cf9c', '#5d5a42'], 240); Sfx.play('tdThud'); fxShake(0.4); FX.word('Whoops!', 150 * T, TD.gy - 40, '#ffd447', 26); ps.forEach(p => { p.vx = 0; p.stun = 0.2; }); } return; }
    if (st.trap === 'fall') { st.trapT += dt; L.sw.I.keep = L.sw.K.keep = 0.3; ps.forEach((p, i) => { if (p.alive && feet(p) > 25 * T && feet(p) < 41 * T) { p.x += clamp((148.7 + i * 1.8) * T - p.x, -120 * dt, 120 * dt); p.vy = Math.min(p.vy, 760); } }); if (st.trapT > 0.4 && ps.every(p => p.alive && feet(p) > 41.5 * T && p.grounded)) { st.trap = 'climb'; st.trapT = 0; this.floor(st, 2); L.sw.I.keep = L.sw.K.keep = 0; st.well.y = 44 * T; st.best = 0; Cam.kick(0, 10); HUD.chapter('The Flooding Well', 'Hold the hatch, climb, then the other way round'); } return; }
    if (st.trap === 'climb') {
      st.trapT += dt; const low = Math.max(...ps.map(p => (p.alive ? feet(p) : 0))), all = r => ps.every(p => p.alive && p.grounded && feet(p) <= r * T + 2); if (st.best < 1 && all(36)) st.best = 1; if (st.best < 2 && all(30)) st.best = 2;
      const gap = W2.y - low, v = st.trapT < 1.2 ? 26 : clamp(13 + gap * 0.075, 12, 38); W2.y = Math.max(24 * T + 24, W2.y - v * dt); W2.h = 42 * T - W2.y; if (Math.random() < dt * 8) FX.bubbles((145.5 + Math.random() * 9) * T, W2.y + 20, 1); st.gurT = (st.gurT || 0) - dt; if (st.gurT <= 0) { st.gurT = 1.6; Sfx.play('tdSlither'); }
      if (all(24)) { st.trap = 'disc'; st.trapT = 0; Sfx.play('tdRush'); } return;
    }
    if (st.trap === 'disc') {
      st.trapT += dt; W2.y += (24 * T + 6 - W2.y) * Math.min(1, dt * 2.5); W2.h = 42 * T - W2.y; const m = st.disc; if (m.off) { m.y = 27 * T; if (!ps.some(p => p.alive && inn(p) && feet(p) > 24 * T + 3 && p.y < 28 * T)) m.off = false; }
      const both = m.on[0] && m.on[1]; Movers.to(m, m.x, m.y + (24 * T + Math.sin(st.trapT * 3) * 2 - m.y) * Math.min(1, dt * 4)); st.wait = both ? (st.wait || 0) + dt : 0; if (Math.random() < dt * (both ? 40 : 8)) FX.bubbles((147.5 + Math.random() * 5) * T, 24 * T, 1); if (both) fxShake(0.05); if (st.wait > 0.7) { st.trap = 'geyser'; st.trapT = 0; st.gv = 0; Sfx.play('tdRush'); fxShake(0.45); Cam.kick(0, -12); FX.word('WHOOOSH!', 150 * T, 22 * T, '#c4f0ff', 28); } return;
    }
    if (st.trap === 'geyser') { st.trapT += dt; const m = st.disc; st.gv = Math.min(620, st.gv + 900 * dt); const top = 16 * T - 4, y = m.off ? top : Math.max(top, m.y - st.gv * dt); if (y === top && !st.up) { st.up = true; ps.forEach((p, i) => { if (m.on[i]) { p.vy = -420; p.onMover = null; p.vx = 120; } }); FX.splash(150 * T, top, 2.4); Sfx.play('splash'); } Movers.to(m, m.x, y); if (Math.random() < dt * 60) FX.splash((147.3 + Math.random() * 5.4) * T, y + 16, 0.25); if (st.up) { // whoever slipped back in rides the jet itself
        const low = ps.filter(p => p.alive && inn(p) && feet(p) > 16 * T - 6 && !m.on[p.id]); m.off = low.length > 0 && !m.on[0] && !m.on[1]; for (const p of low) { p.vy = Math.min(p.vy, -560); if (feet(p) < 17.4 * T) p.vx = Math.max(p.vx, 190); if (Math.random() < dt * 40) FX.splash(p.x + p.w / 2, feet(p) + 8, 0.35); } }
      if (ps.every(p => p.alive && p.x > 153.2 * T && feet(p) <= 16 * T + 2)) { st.trap = 'out'; st.trapT = 0; m.off = true; } return; }
    if (st.trap === 'out') { st.trapT += dt; st.disc.y += 500 * dt; }
  },
  drown(st, p) {
    // the water got one of them: both back to the last hatch they made it through
    Pools.splash(p.x + p.w / 2, st.well, 1.6); FX.word('Glug!', p.x, st.well.y - 20, '#c4f0ff', 24); const r = [42, 36, 30][st.best]; G.players.forEach(q => { G.safe[q.id] = null; G.spawnPts[q.id] = { x: (148.6 + q.id * 1.6) * T, y: r * T - PH }; if (st.best) G.spawnPts[q.id].x = (145.4 + q.id * 7.4) * T; }); kill(p); const o = other(p); if (o.alive) { kill(o); G.falls--; } st.well.y = r * T + 110; st.trapT = 0;
  },

  // ---------- 5 the serpent
  coil(s, x, y) { s.x = x; s.y = y; s.trail = []; for (let i = 0; i < 120; i++) s.trail.push([x - i * 5, y + Math.sin(i * 0.12) * 14 + Math.min(90, i * 1.2)]); },
  cells(ch, k) { const g = G.level.grid, x = k === 'S' ? 179 : TD.slam; for (let y = 12; y < 16; y++) g[y][x] = ch; },
  restart(st) {
    // back to the start of this stretch, with the serpent where it was then
    const L = G.level, s = st.snake, g = L.grid; for (const q of st.crumb) g[16][q.x] = '%'; st.crumb = []; st.bash = 0; st.hits = 0; st.ct = 0; st.sun = Math.min(st.sun, 0); s.jaw = 0; s.v = 0;
    if (st.k === 0) { this.coil(s, 151 * T, 25 * T); s.trail = []; st.chase = 'rise'; L.sw.S.keep = 0; } if (st.k === 1) { this.cells('S', 'S'); L.sw.S.keep = 0; this.coil(s, 172 * T, 13 * T); st.chase = 'bash'; st.ct = -0.6; } if (st.k === 2) { this.cells('%', 'Z'); st.slam = 1; this.coil(s, 192 * T, 13 * T); st.chase = 'bash'; st.ct = -0.6; } if (st.k === 3) { this.coil(s, 210 * T, 11 * T); st.chase = 'rear'; st.ct = -1; }
  },
  caught(st, p) {
    if (st.chase === 'caught') return; st.chase = 'caught'; st.ct = 1; FX.hit(p.x + 11, p.y + 13, { k: 1.4, col: '#a6f0c8' }); FX.word('CHOMP!', p.x, p.y - 34, '#ffd447', 28); hitStop(0.09); Sfx.play('stomp'); st.snake.jaw = 0;
    G.players.forEach(q => { G.safe[q.id] = null; G.spawnPts[q.id] = { x: (TD.rest[st.k] + q.id * 1.4) * T, y: TD.ry - PH }; }); kill(p); const o = other(p); if (o.alive) { kill(o); G.falls--; }
  },
  serpent(st, dt) {
    const s = st.snake, ps = G.players, L = G.level, ry = TD.ry, live = ps.filter(p => p.alive), last = Math.min(...ps.map(p => (p.alive ? p.x : 1e9))), lead = Math.max(...live.map(p => p.x), 0), hit = r => live.find(p => Math.hypot(p.x + p.w / 2 - (s.x + 40), p.y + p.h / 2 - (s.y + 6)) < r), C2 = st.chase;
    st.roarT = (st.roarT || 0) - dt; if (C2 === 'sleep') { if (st.trap === 'out') { st.chase = 'rise'; st.ct = 0; s.trail = []; Sfx.play('tdStone', 0.7); HUD.chapter('The Stone Serpent', 'RUN!'); Cam.show(144 * T, 6 * T, 24 * T, 13.5 * T, 1.7); } return; }
    if (C2 === 'gold') return;
    st.ct += dt; const go = (x, y, k) => { const nx = s.x + (x - s.x) * k, ny = s.y + (y - s.y) * k; s.x = nx; s.y = ny; };
    // the body follows where the head has been
    const t0 = s.trail[0]; if (!t0 || Math.hypot(s.x - t0[0], s.y - t0[1]) > 5) { s.trail.unshift([s.x, s.y]); if (s.trail.length > 170) s.trail.pop(); }
    const bob = Math.sin(G.time * 7) * 9;
    if (C2 === 'rise') { s.x = 151 * T + Math.sin(st.ct * 3) * 8; s.y = 26 * T - Math.min(1, st.ct / 1.1) * 14.2 * T; s.jaw = clamp((st.ct - 0.8) * 4, 0, 1); if (st.ct < 1 && Math.random() < dt * 40) FX.splash((148 + Math.random() * 5) * T, 24 * T, 0.5); if (st.ct > 0.9 && !(st.roared === st.k + 1)) { st.roared = st.k + 1; Sfx.play('tdRoar'); fxShake(0.5); FX.leaves(158 * T, 12 * T, 20, ['#d98a3a', '#ffb95a', '#8a9a45']); } if (st.ct > 1.75) { st.chase = 'hunt'; s.v = 90; st.roared = 0; } return; }
    if (C2 === 'caught') { st.ct -= 2 * dt; go(s.x + 30, ry - 60, dt); if (st.ct <= 0) this.restart(st); return; }
    if (C2 === 'rear') {
      const u = clamp((st.ct + 1) / 1, 0, 1); go(214 * T, 8.6 * T + bob, dt * 2.6); s.jaw = 0.4 + 0.4 * Math.sin(st.ct * 5); if (st.ct > 1 && st.roared !== 9) { st.roared = 9; Sfx.play('tdRoar'); fxShake(0.35); }
      // both on the sun stones: the dial turns, and the light comes nearer
      const on = L.plates.filter(q => q.letter === 'g' && q.down).length; st.sunOn = on; if (on === 2) st.sun = Math.min(1, st.sun + dt / 2.4); else st.sun = Math.max(0, st.sun - dt * 0.12); if (on === 2) { st.humT = (st.humT || 0) - dt; if (st.humT <= 0) { st.humT = 0.35; Sfx.tone(330 + st.sun * 330, 0.3, 'triangle', 0.05); } }
      if (st.sun >= 1) { this.turnGold(st); return; } if (st.ct > 8.5) { st.chase = 'strike'; st.ct = 0; Sfx.play('tdRoar'); } return;
    }
    if (C2 === 'strike') { const p = live.length ? live.reduce((a, b) => (a.x < b.x ? a : b)) : null; if (p) go(p.x, p.y, dt * 5); s.jaw = 1; const h = hit(60); if (h) this.caught(st, h); else if (st.ct > 3) { st.chase = 'rear'; st.ct = 1; } return; }
    if (C2 === 'bash') {
      // three knocks on the shut door, then through it
      const dx = (st.k === 1 ? 179 : TD.slam) * T, per = 1.15, u = (st.ct % per) / per, n = Math.floor(st.ct / per); if (st.ct < 0) { s.jaw = 0.5; return; } const at = dx - 104; s.y += (13.4 * T + bob * 0.4 - s.y) * Math.min(1, dt * 6); s.x = at - Math.sin(Math.min(1, u / 0.72) * Math.PI) * 74 + (u > 0.72 ? (u - 0.72) / 0.28 * 6 : 0); s.jaw = u < 0.6 ? 0.7 : 0.05;
      if (n > st.hits - 1 && u > 0.7 && st.hits < n + 1) { st.hits = n + 1; fxShake(0.3); Cam.kick(9, 0); Sfx.play('tdThud'); FX.dust(dx, 13 * T, 1, 8); FX.shards(dx + 10, 13 * T, 7, ['#a59c6c', '#d8cf9c', '#5d5a42'], 260); if (st.hits >= 3) { this.cells('.', st.k === 1 ? 'S' : 'Z'); FX.shards(dx + 14, 13 * T, 26, ['#a59c6c', '#d8cf9c', '#5d5a42', '#4fb79a'], 460); FX.smoke(dx + 14, 14 * T, 12, 'rgba(220,200,170,0.7)', 16); Sfx.play('tdRoar'); fxShake(0.45); FX.word('CRASH!', dx + 20, 11 * T, '#ffd447', 30); st.chase = 'hunt'; s.v = 130; } } return;
    }
    // on the hunt: never so far behind that it is dull, never so close that one slip is the end
    if (C2 === 'hunt') {
      const gap = last - s.x - 60, want = clamp(100 + gap * 0.2, 96, 176); s.v += clamp(want - s.v, -200 * dt, 120 * dt); s.x += s.v * dt; const ty = ry - 74 + bob * 1.2; s.y += (ty - s.y) * Math.min(1, dt * 3.4); s.jaw = 0.35 + 0.35 * Math.sin(G.time * 9) + (gap < 120 ? 0.3 : 0); st.slT = (st.slT || 0) - dt; if (st.slT <= 0) { st.slT = 0.42; Sfx.play('tdSlither'); fxShake(0.05); } if (Math.random() < dt * 26) FX.dust(s.x - 30, ry, -1, 2); if (st.roarT <= 0) { st.roarT = 4.4; Sfx.play('tdRoar'); }
      for (let x = Math.floor((s.x - 20) / T); x <= (s.x + 90) / T; x++) for (const [bx, by] of [[164, 15], [165, 15], [168, 14], [168, 15], [169, 14], [169, 15]]) if (x === bx && L.grid[by][bx] === '#' && s.x + 60 > bx * T) { if (!(st.crT > 0)) { FX.dust(bx * T, by * T, 1, 3); st.crT = 0.3; } } st.crT = (st.crT || 0) - dt;
      const h = hit(58) || live.find(p => p.x + p.w < s.x + 10 && p.x > 157 * T); if (h) { this.caught(st, h); return; }
    }
    // doors that slam behind the two of them
    const past = x => ps.every(p => p.alive && p.x > x * T);
    if (st.k === 0 && past(180.6)) { st.k = 1; L.sw.S.keep = 0; this.shut(st, 179); } if (st.k === 1 && past(200.6)) { st.k = 2; this.cells('%', 'Z'); st.slam = 0.01; this.shut(st, TD.slam); } if (st.k === 2 && past(215.8)) { st.k = 3; st.chase = 'rear'; st.ct = -1.4; st.roared = 0; HUD.chapter('The Sun Door', 'Both of you, on the sun stones!'); }
  },
  shut(st, x) { Sfx.play('tdThud'); fxShake(0.3); FX.dust((x + 0.5) * T, TD.ry, 0, 10); FX.word('SLAM!', (x + 1) * T, 11 * T, '#fff', 24); st.chase = 'bash'; st.ct = -Math.max(0.2, ((x * T - 104) - st.snake.x) / 420); st.hits = 0; const s = st.snake; st.pull = [s.x, s.y]; if (s.x > x * T - 104) s.x = x * T - 104; },
  crumble(st, dt) {
    const g = G.level.grid; if (st.k >= 2 && st.chase !== 'caught') for (const p of G.players) if (p.alive && p.grounded && Math.abs(p.y + p.h - TD.ry) < 3) for (const cx of [p.x + 3, p.x + p.w - 3]) { const x = Math.floor(cx / T); if (x >= TD.crumble[0] && x <= TD.crumble[1] && !st.crumb.some(q => q.x === x)) { st.crumb.push({ x, t: 0, y: 0, v: 0 }); Sfx.play('tdStone', 1.6); } }
    for (const q of st.crumb) { q.t += dt; if (q.t < 0.42 && Math.random() < dt * 14) FX.dust((q.x + 0.5) * T, TD.ry + 26, 0, 1); if (q.t >= 0.42) { if (g[16][q.x] === '%') { g[16][q.x] = '.'; FX.shards((q.x + 0.5) * T, TD.ry + 14, 4, ['#b98a5c', '#7e5a44'], 160); } q.v += 1500 * dt; q.y += q.v * dt; } }
  },
  turnGold(st) {
    const s = st.snake; st.chase = 'gold'; st.done = 0.001; s.jaw = 0.9; Sfx.play('tdSun'); Lumen.flash('#fff0b0', 0.4); FX.ring(s.x + 30, s.y, 190, '#fff0a0', 10, 0.7); FX.sparks(s.x, s.y, 50, '#ffe08a', null, 0, 520); for (let i = 0; i < 12; i++) { const q = s.trail[i * 9]; if (q) FX.glint(q[0], q[1], '#fff6c8'); } hitStop(0.1); fxShake(0.3); HUD.chapter('Asleep again!', 'The sun door is open'); Cam.show(208 * T, 4 * T, 31 * T, 15 * T, 2); G.slow = 0.45; st.slowT = 0.5;
    const g = G.level.grid; for (let y = 12; y < 16; y++) g[y][TD.out] = '.';
  },

  pre(dt) {
    const st = G.mst, L = G.level, gy = TD.gy; if (st.slowT > 0) { st.slowT -= dt; if (st.slowT <= 0) G.slow = 1; }
    for (const m of st.lily) { const on = m.on[0] || m.on[1]; m.dip += ((on ? 7 : 0) - m.dip) * Math.min(1, dt * 7); Movers.to(m, m.x, gy + 13 + m.dip + Math.sin(G.time * 1.6 + m.i * 2) * 1.6); }
    if (L.plates.some(p => p.letter === 'j' && p.down)) L.sw.C.keep = Math.max(L.sw.C.keep, 1.4);   // (the bird door opens from the far side too)
    this.sinking(st, dt); this.wellStep(st, dt); this.serpent(st, dt); if (G.mode !== 'play') return;
    for (const k of 'ABCSIK') { const s = L.sw[k], h = s.hold, u = s.on ? (s.keep >= h || !isFinite(h) ? 1 : 0.34 + 0.66 * clamp(s.keep / h, 0, 1)) : 0, was = st.door[k]; st.door[k] = approach(was, u, dt * (u > was ? 4 : u ? 3 : 9)); if (u === 0 && was > 0.3 && st.door[k] < was) { if (st['sh' + k] !== 1) { st['sh' + k] = 1; const d = TD.doors[k]; if (d && Cam.see(d.x * T, d.y * T, 60)) { Sfx.play('tdThud'); FX.dust((d.x + 0.5) * T, d.y * T, 0, 6); fxShake(0.08); } } } else if (u === 1) { if (st['sh' + k] !== 0) { st['sh' + k] = 0; Sfx.play('tdStone'); } } }
    st.bridge = approach(st.bridge, L.sw.W.on ? 1 : 0, dt * 5); if (st.done) st.gate = Math.min(1, st.gate + dt * 0.9);
  },
  step(dt) {
    const st = G.mst, ps = G.players; Pickups.step(); Pools.step({ onIn: (p, q) => { if (q === st.well) { if (st.trap === 'climb') this.drown(st, p); else if (st.trap !== 'set' && st.trap !== 'grab' && st.trap !== 'fall') p.vy = Math.min(p.vy, -260); return; } Pools.splash(p.x + p.w / 2, q, 1.2); kill(p); } });
    this.eyes(st, dt); this.crumble(st, dt);
    if (st.trap === 'grab' || st.trap === 'fall') st.mango = Math.min(1, st.mango + dt * 1.6);
    const far = Math.max(...ps.map(p => (p.alive ? p.x : 0))) / T, at = [0, 44.4, 98.6, 141.5], names = [['The Jaguar Gate', 'One holds the stone, the other goes'], ['The Hall of Eyes', 'Freeze when they look'], ['The Sinking Hall', 'Hold it still, or run for it'], null];
    for (let i = st.part + 1; i < at.length; i++) if (far > at[i]) { st.part = i; if (names[i]) HUD.chapter(...names[i]); }
    ps.forEach(p => { const run = st.chase === 'hunt' || st.chase === 'bash' || st.chase === 'rise'; p.mood = !p.alive ? null : st.trap === 'fall' ? 'scared' : run ? 'wow' : st.done ? 'happy' : null; if (st.trap === 'fall' && p.alive) p.gaze = null; p.pose = st.trap === 'fall' && !p.grounded ? 'climb' : null; });
  },
  onKill(p) { const st = G.mst; if (p.y > 21 * T && ['hunt', 'bash', 'rear'].includes(st.chase) === false) return; },

  // ---------- drawing
  backdrop() {
    if (artPlain()) return false; const wx = 36.5 * T, inY = 13.5 * T;
    JK.scene('w17jungle', TD.gy, -1e5, -1e5, wx, 1e5); JK.scene('w17hall', TD.gy, wx, inY, 153 * T, 1e5); JK.scene('w17roof', TD.ry, wx, -1e5, 153 * T, inY); JK.scene('w17roof', TD.ry, 153 * T, -1e5, 1e5, 1e5); return true;
  },
  back() { Props.draw('back'); this.live(); },
  live() {
    // the idols' eyes and the light in them
    const st = G.mst; for (const q of st.idol) { const x = q.x * T, y = TD.gy - 16, w = 184, h = w * 1.12; if (!Cam.see(x, y - 80, 260)) continue;
      for (const s of [-1, 1]) { const ex = x + s * w * 0.21, ey = y - h * 0.535, o = q.open; if (o > 0.02) { ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, 23, Math.max(1.5, 14 * o), 0, 0, 6.3); ctx.fillStyle = q.on ? '#eaffc8' : '#8fe0a8'; ctx.fill(); ctx.clip(); ctx.fillStyle = q.on ? '#2fae7a' : '#1f6a54'; const p = G.players.reduce((a, b) => (Math.abs(a.x - x) < Math.abs(b.x - x) ? a : b)), dx = clamp((p.x - x) / 30, -9, 9); circle(ex + dx, ey + 2, 10); ctx.fill(); ctx.fillStyle = '#0d1f1a'; circle(ex + dx, ey + 2, 5); ctx.fill(); ctx.restore(); if (q.on) Lumen.lamp(ex, ey, 120, '#b8ffb0', 0.7 * o); } ctx.fillStyle = '#3f4a3a'; if (o < 0.9) { ctx.beginPath(); ctx.rect(ex - 25, ey - 15, 50, 15 * (1 - o)); ctx.fill(); ctx.fillStyle = '#7f8a66'; ctx.fillRect(ex - 25, ey - 15 + 15 * (1 - o) - 3, 50, 3); } }
      if (q.on || q.open > 0.3) { const a = 0.15 * q.open; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, y - 120, 0, TD.gy); g.addColorStop(0, `rgba(200,255,170,${a})`); g.addColorStop(1, `rgba(200,255,170,${a * 0.5})`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 40, y - 112); ctx.lineTo(x + 40, y - 112); ctx.lineTo(q.b * T, TD.gy); ctx.lineTo(q.a * T, TD.gy); ctx.closePath(); ctx.fill(); ctx.restore(); }
    }
    for (const x of [40.6, 48.2, 62.4, 70, 82.6, 96.4, 101, 118.3, 139.8, 144.4]) JK.torch(x * T, 19.6 * T, 1.1); for (const [x, y] of [[145.7, 39.6], [154.3, 39.6], [145.7, 33.4], [154.3, 33.4], [145.7, 27], [154.3, 27]]) JK.torch(x * T, y * T, 0.85, { cols: ['#2f9fc0', '#7fe4f0', '#eaffff'], lamp: '#7fe0ff' });
  },
  draw() {
    const st = G.mst, L = G.level, gy = TD.gy, ry = TD.ry, ps = G.players, sp = (k, w, h, ox, oy, f, z = Math.max(1.01, Cam.cfg.zoom)) => artSprite('td' + k, w, h, ox, oy, f, z), put = (s, x, y, a = 0, sx = 1, sy = 1) => { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); blitSprite(s, 0, 0); ctx.restore(); };
    this.sp = sp; this.put = put; this.lightUp(st);
    for (const m of st.lily) put(sp('lily', 80, 34, 40, 20, TDart.lily), m.x + 33, m.y + 1);
    // the lure on the altar, until Mango takes it
    if (st.mango < 0.3) { const s = sp('gid', 54, 60, 27, 46, TDart.idol); put(s, 150 * T, gy - 52 + Math.sin(G.clock * 2) * 1.5); Lumen.lamp(150 * T, gy - 70, 110, '#ffd873', 0.8); }
    // the serpent behind the walls it breaks
    if (st.chase !== 'sleep') this.drawSnake(st);
    // floors that move
    for (const m of st.slab) { const sh = m.t > 0 && m.t < 0.5 && !st.held ? Math.sin(G.clock * 60) * 1.6 : 0; put(sp('slab', 96, 34, 3, 8, TDart.sinker), m.x + sh, m.y); if (st.froz > 0.1) { ctx.globalAlpha = st.froz * 0.8; ctx.strokeStyle = '#8ff0c8'; ctx.lineWidth = 2; rr(m.x, m.y, 90, 20, 4); ctx.stroke(); ctx.globalAlpha = 1; } }
    const cell = (x, y, dy = 0) => { ctx.save(); ctx.translate(x * T, y * T + dy); const s = x > 156 ? sp('cellR' + x % 3, 34, 38, 2, 4, c => { Brush.stones(c, 0, 0, 30, 30, '#c49a56', 30 + x % 3, { row: 15, moss: 0 }); c.fillStyle = '#efcf8c'; c.fillRect(0, 0, 30, 4); c.fillStyle = 'rgba(60,30,30,0.6)'; c.beginPath(); c.moveTo(8, 4); c.lineTo(13, 13); c.lineTo(9, 20); c.lineTo(15, 30); c.lineTo(12, 30); c.lineTo(7, 20); c.lineTo(11, 13); c.closePath(); c.fill(); }) : sp('cellA' + x % 3, 34, 38, 2, 4, c => { Brush.stones(c, 0, 0, 30, 30, '#a59c6c', 40 + x % 3, { row: 15, moss: 0.3 }); c.fillStyle = '#d8cf9c'; c.fillRect(0, 0, 30, 4); JK.glyph(c, x % 6, 15, 17, 8, '#5d7a62'); }); blitSprite(s, 0, 0); ctx.restore(); };
    if (st.trap === 'set' || st.trap === 'grab') for (let x = TD.trap[0]; x <= TD.trap[1]; x++) cell(x, 24, st.trap === 'grab' ? Math.sin(G.clock * 70 + x) * 1.6 : 0);
    for (let x = TD.crumble[0]; x <= TD.crumble[1]; x++) { const q = st.crumb.find(q => q.x === x); if (!q) cell(x, 16); else if (q.y < 200) cell(x, 16, q.y + (q.t < 0.42 ? Math.sin(G.clock * 70 + x) * 2 : 0)); }
    // the bridge folds up out of the wall
    if (Cam.see(190 * T, ry, 260)) { const e = st.bridge, w = 8 * T * e; if (e > 0.02) { ctx.save(); ctx.beginPath(); ctx.rect(186 * T, ry - 30, 8 * T, 70); ctx.clip(); for (const s of [0, 1]) { const x0 = s ? 194 * T - w / 2 : 186 * T - 120 + w / 2; put(sp('bridge', 124, 26, 2, 4, c => { Brush.stones(c, 0, 0, 120, 18, '#c49a56', 12, { row: 9, moss: 0 }); c.fillStyle = '#f0cd86'; c.fillRect(0, -1, 120, 4); for (let i = 0; i < 4; i++) JK.glyph(c, i + 1, 15 + i * 30, 10, 5, '#5c3a2c'); }), x0, ry); } ctx.restore(); } else { ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,230,160,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(186 * T + 2, ry + 2, 8 * T - 4, 14); ctx.setLineDash([]); } }
    this.drawWell(st, sp, put); Props.draw('mid'); this.drawDoors(st, sp, put);
    if (Cam.see(36.5 * T, gy - 230, 200)) { const o = 0.35 + 0.65 * st.door.A; for (const s of [-1, 1]) { ctx.fillStyle = `rgba(255,${200 + 40 * o | 0},120,${o})`; ctx.beginPath(); ctx.ellipse(36.5 * T + s * 61, gy - 238, 22, 4 + 9 * o, s * 0.1, 0, 6.3); ctx.fill(); ctx.fillStyle = '#23302a'; ctx.beginPath(); ctx.ellipse(36.5 * T + s * 61 + 3, gy - 238, 4, 3 + 8 * o, 0, 0, 6.3); ctx.fill(); Lumen.lamp(36.5 * T + s * 61, gy - 238, 80, '#ffcf6a', 0.5 * o); } }
    for (const b of st.blade || []) if (Cam.see(b.bx, b.by, 340)) { put(sp('blade', 110, 310, 55, 6, TDart.blade), b.x, 14 * T, -b.a); ctx.fillStyle = '#5d5a42'; circle(b.x, 14 * T, 13); ctx.fill(); ctx.fillStyle = '#c9a24c'; circle(b.x, 14 * T, 8); ctx.fill(); if (!st.held && Math.abs(b.v) > 0.7 && !reduceMotion) { ctx.strokeStyle = 'rgba(230,250,250,0.25)'; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(b.x, 14 * T, 262, 1.571 - b.a, 1.571 - b.a + 0.16 * Math.sign(b.v), b.v < 0); ctx.stroke(); } }
    if (st.sun > 0 || st.chase === 'rear' || st.done) this.drawSun(st, ry);
    Pickups.draw(); Pools.draw(); this.drawDisc(st, sp, put); this.drawMango(st);
  },
  drawWell(st, sp, put) {
    if (!Cam.see(150 * T, 33 * T, 620)) return; const W2 = st.well, top = 24 * T, k = st.trap === 'climb' || st.trap === 'disc' || st.trap === 'geyser' ? clamp((42 * T - W2.y) / (18 * T), 0, 1) : st.trap === 'out' ? 1 : 0, t = G.clock, rush = st.trap === 'climb', x0 = 155 * T + 14, y0 = 25 * T, live = 0.7 + 0.3 * Math.sin(t * 5);
    put(sp('relief', 530, 540, 10, 20, TDart.relief), x0, y0); put(sp('relief2', 540, 540, 520, 20, c => { c.scale(-1, 1); c.save(); c.beginPath(); c.rect(-8, 210, 540, 320); c.clip(); TDart.relief(c); c.restore(); }), 145 * T - 14, y0);
    // the signs down both sides light up one by one as the water passes them, then the eye opens
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { if (i > 3) continue; const y = y0 + 470 - i * 88, x = s < 0 ? 145 * T - 44 : 155 * T + 40, on = W2.y < y + 20 && k > 0; ctx.fillStyle = '#16231f'; circle(x, y, 20); ctx.fill(); ctx.fillStyle = on ? '#2f6f68' : '#4a5a48'; circle(x, y, 17); ctx.fill(); JK.glyph(ctx, (i + (s > 0 ? 3 : 0)) % 6, x, y, 11, on ? '#a8fff0' : '#8a9270'); if (on) Lumen.lamp(x, y, 90, '#7fe4f0', 0.42 * live); }
    // a glow creeps up its coils, just ahead of the water
    for (const [lx, ly, r] of [[330, 440, 300], [190, 320, 260], [360, 190, 280], [250, 60, 270]]) { const on = 0.34 + 0.5 * k * clamp((y0 + ly + 190 - W2.y) / 160, 0, 1); Lumen.lamp(x0 + lx, y0 + ly, r, '#b9e8a8', on); if (ly > 200) Lumen.lamp(145 * T - 14 - lx, y0 + ly, r, '#b9e8a8', on); }
    const ex = x0 + 80, ey = y0 + 70, o = clamp((k - 0.3) * 2.2, 0, 1); if (o > 0) { ctx.save(); ctx.translate(ex, ey); ctx.rotate(0.2); ctx.fillStyle = '#c8ffb0'; ctx.beginPath(); ctx.ellipse(0, 0, 12, 9 * o, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#123a2c'; const p = G.players[0], d = clamp((p.y - ey) / 60, -4, 4); ctx.beginPath(); ctx.ellipse(-4, d * o, 2.8, 7 * o, 0, 0, 6.3); ctx.fill(); ctx.restore(); Lumen.lamp(ex, ey, 170, '#a6ffb8', 0.7 * o * live); }
    // what pours in
    for (const [i, y] of [26.6, 32.6, 38.4].entries()) { const s = i & 1 ? -1 : 1, x = s > 0 ? 145 * T - 4 : 155 * T + 4, Y = y * T; put(sp('mouth', 60, 90, 10, 48, TDart.mouth), x, Y, 0, s, 1); const to = Math.min(W2.y + 4, 42 * T); if (!rush || to < Y + 24) continue; const d = to - Y - 8, X1 = x + s * (40 + Math.min(54, 16 + d * 0.16)); ctx.lineCap = 'butt'; for (const [w, c] of [[17, 'rgba(70,170,206,0.7)'], [11, 'rgba(160,230,244,0.85)'], [4, 'rgba(245,255,255,0.95)']]) { ctx.strokeStyle = c; ctx.lineWidth = w + Math.sin(t * 22 + i) * 1.4; ctx.beginPath(); ctx.moveTo(x + s * 34, Y + 9); ctx.quadraticCurveTo(X1, Y + 12, X1, Y + 30 + d * 0.3); ctx.lineTo(X1, to); ctx.stroke(); } for (let j = 0; j < 7; j++) { const u = (t * 2 + j / 7) % 1; ctx.fillStyle = `rgba(240,253,255,${0.8 * (1 - u)})`; circle(X1 + (j - 3) * 7 * u * 1.6, to - Math.sin(u * 3.14) * 20, 5 - u * 3); ctx.fill(); } }
  },
  drawDoors(st, sp, put) {
    const L = G.level, slab = sp('door', 40, 136, 20, 130, TDart.slab); for (const [k, x, y] of [['A', 36, 24], ['B', 64, 24], ['C', 84, 24], ['S', 179, 16], ['Z', TD.slam, 16], ['Q', TD.out, 16]]) {
      if (!Cam.see((x + 0.5) * T, (y - 2) * T, 160)) continue; if (k === 'S' && L.grid[13][179] === '.') continue; if (k === 'Z' && L.grid[13][TD.slam] === '.' && st.k > 1) continue; const u = k === 'Z' ? (st.k > 1 ? 0 : 0.9) : k === 'Q' ? st.gate : st.door[k], X = (x + 0.5) * T, Y = y * T;
      ctx.save(); ctx.beginPath(); ctx.rect(X - 26, Y - 124, 52, 126); ctx.clip(); const sh = st.chase === 'bash' && ((k === 'S' && st.k === 1) || (k === 'Z' && st.k === 2)) ? st.hits : 0; put(slab, X + (sh ? Math.sin(G.clock * 50) * 0.8 : 0), Y - u * 118); ctx.translate(X, Y - u * 118);
      const pl = L.sw[k] ? L.sw[k].plate : null, col = pl ? LETTER_COL[pl] : '#ffd873'; JK.glyph(ctx, { A: 0, B: 1, C: 2, S: 4, Z: 5, Q: 0 }[k], 0, -69, 11, col); if (sh) { ctx.strokeStyle = 'rgba(20,28,24,0.85)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; for (let i = 0; i < sh * 3; i++) { const h = hash(i, 5), a = h % 628 / 100; ctx.beginPath(); ctx.moveTo((h >> 6) % 12 - 6, -60 + (h >> 9) % 30 - 15); ctx.lineTo(Math.cos(a) * 16, -60 + Math.sin(a) * 40); ctx.stroke(); } } ctx.restore();
      if (u > 0.02 && u < 0.99 && L.sw[k] && L.sw[k].on) for (let i = 0; i < 4; i++) { ctx.fillStyle = i / 4 < (u - 0.3) / 0.7 ? '#ffe08a' : 'rgba(30,40,36,0.8)'; circle(X - 15 + i * 10, Y - 132, 3.6); ctx.fill(); }
    }
    // hatches: two leaves that drop into the walls beside them
    for (const [r, k] of TD.hatch) { if (!Cam.see(150 * T, r * T, 300)) continue; const u = st.door[k], s = sp('hatch', 64, 36, 2, 3, c => { Brush.stones(c, 0, 0, 60, 26, '#a59c6c', 9, { row: 13, moss: 0.2 }); c.fillStyle = '#d8cf9c'; c.fillRect(0, 0, 60, 4); JK.glyph(c, 3, 30, 15, 8, '#5d7a62'); }); ctx.save(); ctx.beginPath(); ctx.rect(148 * T, r * T - 6, 4 * T, 44); ctx.clip(); put(s, 148 * T - 60 * u, r * T); ctx.save(); ctx.translate(152 * T + 60 * u, r * T); ctx.scale(-1, 1); blitSprite(s, 0, 0); ctx.restore(); ctx.restore(); }
  },
  drawSnake(st) {
    const s = st.snake, gold = st.chase === 'gold', P = gold ? TD_GOLD : TD_STONE, g = gold ? 'G' : '', sp = this.sp, put = this.put; const N2 = Math.min(17, Math.floor(s.trail.length / 7)); ctx.save(); if (st.chase === 'rise' || st.k === 0) { ctx.beginPath(); ctx.rect(145 * T, -400, 95 * T, 24 * T + 400 + 6); ctx.clip(); }
    for (let i = N2; i >= 1; i--) { const q = s.trail[Math.min(s.trail.length - 1, i * 7)], w = gold ? 0 : Math.sin(G.clock * 6 - i * 0.7) * 5, k = 1.04 - i * 0.034; put(sp('seg' + g + (i % 3 ? 1 : 0), 80, 90, 40, 50, TDart.seg(P, i % 3)), q[0] - 14, q[1] + w + 6, 0, k, k); }
    const a = clamp((s.y - (s.trail[12] ? s.trail[12][1] : s.y)) / 160, -0.7, 0.5), J = clamp(s.jaw, 0, 1.1); ctx.translate(s.x, s.y); ctx.rotate(a); ctx.save(); ctx.translate(10, 14); ctx.rotate(0.1 + J * 0.5); blitSprite(sp('jaw' + g, 112, 60, 18, 28, TDart.jawPart(P)), 0, 0); ctx.restore(); ctx.rotate(-J * 0.16); blitSprite(sp('head' + g, 230, 150, 106, 104, TDart.head(P)), 0, 0);
    ctx.fillStyle = gold ? '#fff6d0' : '#d8ffb0'; ctx.beginPath(); ctx.ellipse(36, -21, 11, gold ? 2.5 : 8, 0.1, 0, 6.3); ctx.fill(); if (!gold) { ctx.fillStyle = '#16402f'; ctx.beginPath(); ctx.ellipse(39, -21, 2.8, 7.4, 0.1, 0, 6.3); ctx.fill(); } ctx.restore(); Lumen.lamp(s.x + 36, s.y - 20, gold ? 190 : 120, gold ? '#ffd873' : '#a6ffb8', gold ? 0.7 : 0.8);
  },
  drawSun(st, ry) {
    const x = 225.5 * T, y = ry - 150, k = st.done ? 1 : st.sun, s = st.snake; ctx.save(); ctx.translate(x, y); ctx.rotate(k * 3.1416 + G.clock * 0.02); ctx.strokeStyle = '#fff3c0'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -64); ctx.stroke(); ctx.fillStyle = '#fff3c0'; circle(0, -70, 8); ctx.fill(); ctx.restore(); ctx.strokeStyle = C.gold; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y, 58, -1.571, -1.571 + 6.283 * k); ctx.stroke(); Lumen.lamp(x, y, 150 + 80 * k, '#ffd873', 0.4 + 0.6 * k);
    if (k > 0.05 || st.done) { const a = st.done ? Math.max(0.12, 0.6 - (st.gate || 0) * 0.5) : 0.1 + 0.26 * k; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(x, y, s.x, s.y); g.addColorStop(0, `rgba(255,236,160,${a})`); g.addColorStop(1, `rgba(255,220,120,${a * (st.done ? 1 : k)})`); ctx.fillStyle = g; const u = st.done ? 1 : k, ex = x + (s.x + 20 - x) * u, ey = y + (s.y - y) * u; ctx.beginPath(); ctx.moveTo(x, y - 12); ctx.lineTo(ex, ey - 52 * u - 6); ctx.lineTo(ex, ey + 52 * u + 6); ctx.lineTo(x, y + 12); ctx.closePath(); ctx.fill(); ctx.restore(); }
  },
  drawDisc(st, sp, put) {
    const m = st.disc; if (st.trap === 'disc' || st.trap === 'geyser' || (st.trap === 'out' && m.y < 26 * T)) {
      if (st.trap !== 'disc') { const y0 = m.y + 14, y1 = 24 * T + 8, g = ctx.createLinearGradient(147 * T, 0, 153 * T, 0); g.addColorStop(0, 'rgba(150,226,244,0.55)'); g.addColorStop(0.5, 'rgba(225,250,255,0.9)'); g.addColorStop(1, 'rgba(120,206,236,0.55)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(148 * T, y0); for (let i = 0; i <= 8; i++) { const u = i / 8; ctx.lineTo(148 * T - 6 * u + Math.sin(G.clock * 16 + i * 1.7) * 5, y0 + (y1 - y0) * u); } for (let i = 8; i >= 0; i--) { const u = i / 8; ctx.lineTo(152 * T + 6 * u + Math.sin(G.clock * 15 + i * 2.1) * 5, y0 + (y1 - y0) * u); } ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { const x = (148.4 + i * 0.64) * T, u = (G.clock * 2.4 + i * 0.37) % 1; ctx.beginPath(); ctx.moveTo(x, y1 - (y1 - y0) * u); ctx.lineTo(x, y1 - (y1 - y0) * Math.min(1, u + 0.16)); ctx.stroke(); } }
      put(sp('disc', 190, 34, 5, 6, c => { Brush.stones(c, 0, 0, 180, 20, '#a59c6c', 5, { row: 10, moss: 0.3 }); c.fillStyle = '#d8cf9c'; rrOn(c, 0, -1, 180, 6, 3); c.fill(); for (let i = 0; i < 6; i++) JK.glyph(c, i, 15 + i * 30, 12, 6, '#4fb79a'); }), m.x, m.y);
    }
  },
  drawMango(st) {
    // Mango the monkey: waves at the pond, cannot resist the golden face, and sits on the sleeping serpent at the end
    const t = G.clock, gy = TD.gy; if (st.part < 1) JK.monkey(22.4 * T, 22 * T + 1, 1, t, { arm: 1 }); else if (st.part === 1) JK.monkey(101 * T, gy + 1, 1, t, { arm: 0.6, flip: true });
    if (st.trap === 'set') JK.monkey(152.3 * T, gy + 1, 1, t, { arm: Math.max(0, Math.sin(t * 2)), flip: true }); else if (st.mango < 1) { const u = st.mango, x = u < 0.3 ? 152.3 - u / 0.3 * 2 : 150.3 + (u - 0.3) * 9, y = u < 0.3 ? -Math.sin(u / 0.6 * Math.PI) * 58 : -58 - (u - 0.3) * 620; JK.monkey(x * T, gy + y, 1, t, { arm: 1, flip: u < 0.3 }); if (u > 0.3) this.put(this.sp('gid', 54, 60, 27, 46, TDart.idol), x * T + 12, gy + y - 40); }
    if (st.done) JK.monkey(st.snake.x + 26, st.snake.y - 42, 1, t, { arm: 1 });
  },
  drawTop() {
    const st = G.mst; if (!this.sp) return; Props.draw('front');
    // light falling into the well room, spray
    if (Cam.see(150 * T, 18 * T, 300)) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; JK.shaft(151.5 * T, 4 * T, 70, 149 * T, 24 * T, 100, 0.2, '255,214,150'); ctx.restore(); } for (const x of [57, 78, 110, 128]) if (Cam.see(x * T, 18 * T, 240)) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; JK.shaft((x + 2.4) * T, 14 * T, 18, (x - 1.4) * T, 24 * T, 66, 0.12, '206,255,206'); ctx.restore(); }
    const cx = Cam.x + W / Cam.z / 2; JK.near(cx < 38 * T ? 'w17jungle' : cx < 157 * T ? 'w17hall' : 'w17roof', cx < 157 * T ? TD.gy : TD.ry);
  },
  lightUp(st) {
    const cx = Cam.x + W / Cam.z / 2, cy = Cam.y + H / Cam.z / 2; let q;
    if (cx < 38 * T) q = { dayCol: '#fffbe8', sun: [742, 96], sunCol: '#f6ffc0', rays: 0.5, mist: 0.14, mistCol: '#d8f0c0', shadowTint: '#12382f' };
    else if (cx < 156 * T && cy > 25.4 * T) q = { day: 0.66, dayCol: '#a8dcee', sun: [480, -60], sunCol: '#bff0ff', rays: 0.12, mist: 0.24, mistCol: '#5aa6c4', mistY: 330, shadowTint: '#08263a', caustics: 0.14, vignette: 0.3, bloom: 0.36 };
    else if (cx < 156 * T) q = { day: 0.78, dayCol: '#d2f0dc', sun: [560, -40], sunCol: '#e2ffc8', rays: 0.24, mist: 0.24, mistCol: '#7fbfa4', shadowTint: '#0c2c2c', vignette: 0.38, bloom: 0.36 };
    else if (!st.done) q = { day: 0.98, dayCol: '#ffe6cc', sun: [650, 200], sunCol: '#ffb870', rays: 0.5, mist: 0.16, mistCol: '#ffb98a', shadowTint: '#3a1c4a', lightTint: '#ffe0b8', vignette: 0.3 };
    else q = { day: 0.98, dayCol: '#ffeccc', sun: [650, 200], sunCol: '#ffdf90', rays: 0.7, mist: 0.12, mistCol: '#ffdf9a', shadowTint: '#4a2c3a', lightTint: '#fff0c0', vignette: 0.22 };
    JK.light(st, q);
  },
  hud() {
    const st = G.mst, L = G.level, ps = G.players; HUD.count(0, c => { c.scale(1.05, 1.05); PICKUP_ART.banana(c, 0); }, Pickups.got, Pickups.total); if (G.mode !== 'play') return;
    const near = (a, b) => ps.every(p => p.alive && p.x > a * T && p.x < b * T);
    if (!st.pawed) { if (L.sw.A.on) st.pawed = true; else if (near(24, 36)) HUD.point(29.5 * T, 23 * T, { text: 'Stand here' }); }
    if (st.trap === 'set' && ps.some(p => p.x > 141 * T)) HUD.point(150 * T, 21.2 * T, { text: 'Both of you?' });
    if (st.trap === 'disc' && !(st.disc.on[0] && st.disc.on[1])) HUD.point(150 * T, 23.4 * T, { text: 'Both on' });
    if (st.chase === 'rear') for (const pl of L.plates) if (pl.letter === 'g' && !pl.down) HUD.point((pl.x + 0.5) * T, 15 * T, {});
  },
};
TDart.pot = (c, s) => { const h = [30, 38, 26, 34, 40, 30, 36, 28][s % 8], w = h * 0.42, col = ['#b0703f', '#9c5f4a', '#c28a4c'][s % 3]; c.fillStyle = 'rgba(16,24,22,0.35)'; c.beginPath(); c.ellipse(0, 1, w * 1.2, 4, 0, 0, 6.3); c.fill(); const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, Brush.dark(col, 0.45)); g.addColorStop(0.65, col); g.addColorStop(1, Brush.lite(col, 0.3)); c.fillStyle = g; c.beginPath(); c.moveTo(-w * 0.5, 0); c.quadraticCurveTo(-w * 1.3, -h * 0.5, -w * 0.5, -h * 0.86); c.lineTo(-w * 0.62, -h); c.lineTo(w * 0.62, -h); c.lineTo(w * 0.5, -h * 0.86); c.quadraticCurveTo(w * 1.3, -h * 0.5, w * 0.5, 0); c.closePath(); c.fill(); c.strokeStyle = '#f0d9a0'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(-w * 0.9 + i * w * 0.225, -h * 0.52 + (i & 1 ? 3 : -3)); c.stroke(); c.fillStyle = Brush.dark(col, 0.6); c.beginPath(); c.ellipse(0, -h, w * 0.5, 2.6, 0, 0, 6.3); c.fill(); };
