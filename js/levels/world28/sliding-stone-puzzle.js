/* Pip & Bo - 28-3 Sliding Stone Puzzle (rebuilt Dec 2026): push carved stones to match the pictures, and the old pyramid
   wakes up. One long side view (big map, moving camera), always "push the stones home":
   1 The Dig           push a stone to the wall to climb it, then both shove the sphinx block onto the cracked slab. It
                       breaks, and everything falls into the pyramid.
   2 Hall of Pictures  three stones, three places in the floor under a huge wall picture. The bird is heavy (both push),
                       the others are one-hero jobs. When all are home the picture comes alive and a whole wall lifts.
   3 The Sunbeam       two mirror stones on two ledges and a heavy one below bend a beam of sunlight to the door's eye.
   4 Sand!             the door slams, sand pours in and rises. Climb: a stone for a step, a pillar pushed over for a
                       bridge, two stones into the walls, and a geyser of sand throws both out of the top.
   5 The Pharaoh       two heavy stones open the giant's eyes; his hands lift the pair through the roof into the dawn.
   Stones: hero pushes by walking against one, pulls by holding the action and stepping back. Heavy = both heroes (one
   behind the other, or one pushing and one pulling). They slide a tile at a time and fall when nothing is under them;
   the tiles they stand on are '%' in the grid, so running, jumping and the computer's path finding know them. A stone
   that ends up somewhere useless crumbles and comes back at its start. */
'use strict';

const SSP = {
  O: 46, L: 41, F2: 64, F4: 41, F5: 34, ROOF: 12,        // floors (rows): the dig, its ledge, the halls, the sand shaft's top, the chamber, the roof
  // stones: w = size in tiles, need = heroes to move it, x0..x1 = columns it may be in and y = lowest row it may stand on
  stones: [
    { id: 'step', g: 'wave', x: 9, y: 44, w: 2, need: 1, x0: 6, x1: 16, y1: 46 },
    { id: 'sphinx', g: 'cat', x: 21, y: 38, w: 3, need: 2, x0: 18, x1: 31, y1: 80 },
    { id: 'bird', g: 'bird', x: 43, y: 61, w: 3, need: 2, x0: 34, x1: 82, y1: 64 },
    { id: 'sun', g: 'sun', x: 38, y: 62, w: 2, need: 1, x0: 33, x1: 82, y1: 64 },
    { id: 'eye', g: 'eye', x: 75, y: 57, w: 2, need: 1, x0: 33, x1: 80, y1: 64 },
    { id: 'm1', g: 'mirror', x: 98, y: 56, w: 2, need: 1, x0: 90, x1: 101, y1: 58 },
    { id: 'm2', g: 'mirror', x: 114, y: 56, w: 2, need: 1, x0: 108, x1: 117, y1: 58 },
    { id: 'm3', g: 'mirror', x: 104, y: 61, w: 3, need: 2, x0: 101, x1: 120, y1: 64 },
    { id: 'foot', g: 'reed', x: 142, y: 62, w: 2, need: 1, x0: 131, x1: 150, y1: 64 },
    { id: 'ram', g: 'scarab', x: 148, y: 51, w: 3, need: 2, x0: 143, x1: 153, y1: 54 },
    { id: 'left', g: 'snake', x: 135, y: 39, w: 2, need: 1, x0: 129, x1: 140, y1: 41 },
    { id: 'right', g: 'snake', x: 150, y: 39, w: 2, need: 1, x0: 145, x1: 158, y1: 41 },
    { id: 'day', g: 'sun', x: 129, y: 31, w: 3, need: 2, x0: 125, x1: 150, y1: 34 },
    { id: 'night', g: 'moon', x: 167, y: 31, w: 3, need: 2, x0: 150, x1: 174, y1: 34 },
  ],
  // where they belong: sink = it goes down into the floor; otherwise it locks where it is
  homes: [
    { id: 'bird', x: 49, y: 64, sink: true }, { id: 'sun', x: 57, y: 64, sink: true }, { id: 'eye', x: 66, y: 64, sink: true },
    { id: 'm1', x: 93, y: 58 }, { id: 'm2', x: 111, y: 58 }, { id: 'm3', x: 111, y: 64 }, { id: 'foot', x: 138, y: 64 }, { id: 'step', x: 15, y: 46 },
    { id: 'left', x: 130, y: 41 }, { id: 'right', x: 156, y: 41 }, { id: 'day', x: 135, y: 34, sink: true }, { id: 'night', x: 161, y: 34, sink: true },
  ],
  beam: { x: 94 * T, y0: 46 * T, eye: { x: 125 * T, y0: 61 * T, y1: 64 * T } },
  shaft: { x0: 131 * T, x1: 158 * T },
  face: { x: 152.5 * T, y: 34 * T },
};
const SSP_LAND = Land.make(192, 74, m => {
  const { O, L, F2, F4, F5, ROOF } = SSP;
  // 1 the dig: a low camp, the ledge, the cracked slab over the old shaft
  m.ground(0, 16, O); m.ground(17, 31, L); m.put(3, O - 1, '1'); m.put(5, O - 1, '2');
  // the pyramid, seen from outside as big steps
  for (let x = 32; x < 192; x++) m.ground(x, x, x <= 176 ? Math.max(ROOF, L - Math.floor((x - 32) / 7) * 2) : ROOF + (x - 176) * 2);
  m.fill(32, L - 9, 3, 9);
  m.clear(21, L, 10, F2 - L); m.fill(21, L, 10, 2, '%'); m.fill(20, L, 1, F2 - L);
  // 2 the hall of pictures
  m.clear(21, F2 - 14, 63, 14); m.fill(31, F2 - 14, 4, 4); m.wall(19, L + 1, 13, 24, 'Z'); m.wall(20, F2 - 15, 66, 16, 'V');
  m.fill(22, F2 - 1, 8, 1); m.fill(24, F2 - 2, 4, 1); m.put(33, F2 - 1, 'F');
  m.text(72, F2 - 5, '======='); m.fill(81, F2 - 2, 2, 2);
  m.fill(84, F2 - 14, 2, 14, 'W');
  // 3 the sunbeam
  m.clear(86, F2 - 18, 39, 18); m.wall(85, F2 - 19, 42, 20, 'U'); m.put(87, F2 - 1, 'F');
  m.text(87, F2 - 3, '=='); m.fill(90, F2 - 6, 12, 1); m.clear(92, F2, 6, 5); m.fill(92, F2 + 4, 6, 1, '^'); m.wall(92, F2, 6, 5, 'U');
  m.text(103, F2 - 4, '=='); m.fill(108, F2 - 6, 10, 1); m.text(111, F2 - 6, '=='); m.clear(93, F2 - 19, 2, 1); m.text(119, F2 - 3, '==');
  m.fill(125, F2 - 10, 2, 10, 'V');
  // 4 the sand shaft
  m.clear(127, F2 - 10, 4, 10); m.clear(131, F4, 27, F2 - F4); m.clear(130, F4 - 4, 28, 4); m.wall(126, F4 - 5, 33, F2 - F4 + 6, 'Q'); m.put(128, F2 - 1, 'F');
  m.fill(131, F2 - 5, 7, 2); m.fill(140, F2 - 5, 15, 1, '='); m.fill(155, F2 - 7, 3, 1); m.fill(143, F2 - 10, 11, 2); m.fill(143, F2 - 22, 2, 12, '%');
  m.fill(131, F2 - 15, 3, 1); m.fill(136, F2 - 17, 3, 1, '='); m.fill(141, F2 - 20, 4, 1, '='); m.fill(149, F2 - 18, 3, 1, '=');
  m.fill(130, F4, 11, 1); m.fill(145, F4, 13, 1);
  // 5 the pharaoh's chamber
  m.clear(124, F5 - 17, 51, 17); m.wall(123, F5 - 18, 53, 19, 'N'); m.put(166, ROOF - 1, 'E');
});
const SSP_DEF = Object.assign({ drawn: true,
  name: 'Sliding Stone Puzzle', world: 27, kind: 'team', mode: 'stonepuzzle', big: true, respawn: 'safe', recordName: 'Sliding Stone Puzzle 2', passPartners: false, ownArt: 'WV',
  cam: { zoom: 1.45, min: 0.74, look: 90, pad: [170, 110], y: 0.66 },
  theme: { terrain: 'w28tomb', scene: 'w28hall', sun: 'rgba(255, 244, 200, 0)' }, scenes: ['w28dusk', 'w28hall', 'w28dawn'],
  tip: 'Push the stones to match the pictures. Big ones need you both!',
  act: { label: 'pull' },
  switches: { W: { plate: 'y', type: 'gate' }, V: { plate: 'z', type: 'gate' } },
  signs: [
    { x: 6.6 * T, y: SSP.O * T, text: 'Push!', post: true },
    { x: 19 * T, y: SSP.L * T, text: 'Heavy: push\ntogether', post: true, size: 16 },
    { x: 36.6 * T, y: SSP.F2 * T, text: 'Match the\npicture', post: true, size: 16 },
    { x: 89.2 * T, y: SSP.F2 * T, text: 'Bend the light', post: true, size: 16 },
  ],
}, SSP_LAND);

POOL_KINDS.w28sand = { top: '#ffe3a4', mid: '#e0a95e', deep: '#8a4f2c', foam: '#fff0c8', drop: '#f0c883', a: 1 };
Object.assign(PICKUP_ART, {
  scarab(c, t) { const w = Math.sin(t * 9) * 0.25; for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.rotate(-0.5 + w); c.fillStyle = 'rgba(200,250,255,0.75)'; c.beginPath(); c.ellipse(8.5, -2, 7, 3.4, 0.2, 0, 6.3); c.fill(); c.restore(); } c.fillStyle = '#0f5a5f'; c.beginPath(); c.ellipse(0, 1.8, 6.6, 8.4, 0, 0, 6.3); c.fill(); c.fillStyle = '#22b8a8'; c.beginPath(); c.ellipse(0, 1, 5.8, 7.4, 0, 0, 6.3); c.fill(); c.fillStyle = '#ffd86e'; c.beginPath(); c.arc(0, -6.6, 3.8, 3.14, 6.29); c.fill(); c.strokeStyle = '#0f5a5f'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -5); c.lineTo(0, 8); c.moveTo(-5.4, -3); c.quadraticCurveTo(0, -1, 5.4, -3); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-2.6, -1.4, 1.5, 2.6, 0.4, 0, 6.3); c.fill(); },
});
Object.assign(Sfx.extra, {
  sspGrind() { this.noise(0.24, { f: 240, to: 170, vol: 0.075 }); this.tone(58, 0.2, 'sawtooth', 0.02, 50); },
  sspThud(k = 1) { this.noise(0.3, { f: 300, to: 70, vol: 0.13 * k }); this.tone(74, 0.32, 'sine', 0.13 * k, 34); },
  sspHome() { this.tone(196, 0.5, 'triangle', 0.07); this.tone(294, 0.5, 'triangle', 0.06, null, 0.09); this.tone(392, 0.7, 'triangle', 0.06, null, 0.18); this.noise(0.4, { f: 200, to: 90, vol: 0.09 }); },
  sspBeam() { this.tone(660, 0.6, 'sine', 0.05, 1320); this.tone(990, 0.7, 'sine', 0.03, 1760, 0.08); },
  sspRumble() { this.noise(0.9, { f: 130, to: 80, vol: 0.12 }); this.tone(44, 0.8, 'sawtooth', 0.045, 38); },
  sspSand() { this.noise(0.6, { f: 2600, to: 2200, vol: 0.022 }); },
  sspWake() { this.tone(82, 1.4, 'sawtooth', 0.05, 110); this.tone(123, 1.4, 'sawtooth', 0.035, 165, 0.05); this.noise(1.2, { f: 200, to: 120, vol: 0.1 }); },
});

/* ---------- paintings ---------- */
const SSPart = {
  // a carved stone, n tiles square, origin its top left corner. lit: its picture glows
  stone(c, n, g, lit) {
    const w = n * T, heavy = n > 2, col = heavy ? '#c08a58' : '#d9ab6c', R = Brush.rng(n * 7 + g.length);
    c.fillStyle = '#3a1d1a'; rrOn(c, 0.4, 0.4, w - 0.8, w - 0.8, 6); c.fill(); const q = c.createLinearGradient(0, 0, w * 0.3, w); q.addColorStop(0, Brush.lite(col, 0.34)); q.addColorStop(0.35, col); q.addColorStop(1, Brush.dark(col, 0.36)); c.fillStyle = q; rrOn(c, 2, 2, w - 4, w - 4.6, 5); c.fill(); c.save(); c.clip();
    for (let i = 0; i < n * n * 10; i++) { c.fillStyle = Brush.a(R() < 0.5 ? '#fff0cc' : '#5b2a20', R(0.08, 0.26)); c.beginPath(); c.ellipse(R(0, w), R(0, w), R(0.6, 3), R(0.5, 1.6), 0, 0, 6.3); c.fill(); } c.restore();
    c.fillStyle = 'rgba(255,246,214,0.62)'; rrOn(c, 5, 2.6, w - 10, 2, 1); c.fill(); c.fillRect(2.8, 6, 1.5, w - 14);
    // the carved panel
    const m = heavy ? 12 : 8.5; c.fillStyle = lit ? '#8a4a1e' : '#8f5f3a'; rrOn(c, m, m, w - m * 2, w - m * 2, 5); c.fill(); c.fillStyle = lit ? '#c4711f' : '#b57d48'; rrOn(c, m + 2, m + 2.6, w - m * 2 - 3, w - m * 2 - 3.6, 4); c.fill(); c.strokeStyle = 'rgba(255,240,205,0.4)'; c.lineWidth = 1.2; rrOn(c, m, m, w - m * 2, w - m * 2, 5); c.stroke();
    if (heavy) { for (const [x, y] of [[7, 7], [w - 7, 7], [7, w - 7], [w - 7, w - 7]]) { c.fillStyle = '#5a3418'; circleOn(c, x, y, 4.6); c.fill(); c.fillStyle = '#e9b949'; circleOn(c, x, y - 0.5, 3.6); c.fill(); c.fillStyle = '#fff0b0'; circleOn(c, x - 1, y - 1.6, 1.2); c.fill(); } }
    if (g === 'mirror') {
      // a polished bronze mirror across the block, top left to bottom right
      c.lineCap = 'round'; c.strokeStyle = '#3a1d1a'; c.lineWidth = 10; c.beginPath(); c.moveTo(m, m); c.lineTo(w - m, w - m); c.stroke(); c.strokeStyle = '#d99a34'; c.lineWidth = 7.4; c.stroke(); c.strokeStyle = lit ? '#fffbe0' : '#ffe9a8'; c.lineWidth = 2.8; c.beginPath(); c.moveTo(m + 2, m - 0.6); c.lineTo(w - m + 1, w - m - 2.4); c.stroke();
    } else { P28.glyph(c, g, w / 2 + 1, w / 2 + 1.4, w / 46, 'rgba(255,240,205,0.35)', 2.6); P28.glyph(c, g, w / 2, w / 2, w / 46, lit ? '#fff2b8' : '#4a2418', lit ? 3.2 : 2.8); }
  },
  slot(c, n, g) {
    // the place in the floor where a stone belongs, seen in the cut of the ground: origin its top left corner
    const w = n * T; c.fillStyle = '#e9b949'; rrOn(c, -4, -1, w + 8, w + 6, 5); c.fill(); c.fillStyle = '#7a4a1c'; rrOn(c, -4, w - 2, w + 8, 7, 3); c.fill(); const q = c.createLinearGradient(0, 0, 0, w); q.addColorStop(0, '#160a14'); q.addColorStop(1, '#3a1f22'); c.fillStyle = q; c.fillRect(0, 0, w, w); P28.glyph(c, g, w / 2, w / 2, w / 46, 'rgba(255,205,110,0.62)', 2.4); for (const [x, y] of [[-1, 6], [w + 1, 6], [-1, w - 6], [w + 1, w - 6]]) { c.fillStyle = '#fff0b0'; circleOn(c, x, y, 1.5); c.fill(); }
    // the bronze lid you walk on
    for (let i = 0; i < w / 10; i++) { c.fillStyle = i & 1 ? '#c98a2e' : '#e9b949'; rrOn(c, i * 10 + 0.5, -1.5, 9, 6, 1.5); c.fill(); c.fillStyle = 'rgba(255,255,225,0.6)'; c.fillRect(i * 10 + 2, -0.8, 6, 1.1); }
  },
  // the great picture over the three places: 26 tiles wide, 10 high; origin its bottom middle
  mural(c) {
    const w = 780, h = 300, x = -w / 2, y = -h, R = Brush.rng(5); c.fillStyle = '#5a2f20'; rrOn(c, x - 12, y - 12, w + 24, h + 24, 6); c.fill(); c.fillStyle = '#e9b949'; rrOn(c, x - 8, y - 8, w + 16, h + 16, 5); c.fill(); c.fillStyle = '#a8742c'; rrOn(c, x - 3, y - 3, w + 6, h + 6, 4); c.fill();
    const g = c.createLinearGradient(0, y, 0, 0); g.addColorStop(0, '#24406e'); g.addColorStop(0.45, '#c87a52'); g.addColorStop(0.68, '#f0c27c'); g.addColorStop(1, '#e0a860'); c.fillStyle = g; c.fillRect(x, y, w, h);
    for (let i = 0; i < 60; i++) { c.fillStyle = Brush.a('#fff0c0', R(0.4, 0.9)); const X = x + R(8, w - 8), Y = y + R(8, 80), s = R(1.2, 3); for (let k = 0; k < 4; k++) { c.save(); c.translate(X, Y); c.rotate(k * 0.785); c.fillRect(-s, -0.4, s * 2, 0.8); c.restore(); } }
    P28.pyramid(c, x + 130, -72, 210, 112, { lite: '#f3c983', dark: '#b06a44' }); P28.pyramid(c, x + 250, -72, 130, 68, { lite: '#e9b96f', dark: '#a05c40' }); P28.pyramid(c, x + 660, -72, 180, 96, { lite: '#f3c983', dark: '#b06a44' });
    for (const [X, s] of [[330, 84], [372, 66], [556, 78], [720, 92]]) Brush.tree(c, x + X, -70, s, { leaf: '#3f8a60', trunk: '#8a5030' }, X, 'palm');
    // the river, in painted zigzags
    c.fillStyle = '#2f8f96'; c.fillRect(x, -74, w, 74); for (let j = 0; j < 5; j++) { c.strokeStyle = j & 1 ? '#8fd8cc' : '#1f6a78'; c.lineWidth = 2.6; c.beginPath(); for (let i = 0; i <= w / 13; i++) c.lineTo(x + i * 13, -64 + j * 14 + (i & 1 ? -4 : 4)); c.stroke(); }
    for (let i = 0; i < 26; i++) { const X = x + (i < 13 ? i * 9 : w - (i - 13) * 9) + R(-3, 3); c.strokeStyle = '#2f6a40'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(X, 0); c.quadraticCurveTo(X + R(-5, 5), -40, X + R(-8, 8), -R(60, 96)); c.stroke(); c.fillStyle = '#7a4a24'; }
    // worn: chips out of the plaster
    for (let i = 0; i < 44; i++) { c.fillStyle = Brush.a(R.pick(['#a87a4c', '#c4935a', '#8a5a38']), R(0.3, 0.75)); c.beginPath(); const X = x + R(0, w), Y = y + R(0, h), s = R(2, 12); for (let k = 0; k < 7; k++) c.lineTo(X + Math.cos(k * 0.9) * s * R(0.6, 1.2), Y + Math.sin(k * 0.9) * s * R(0.4, 0.8)); c.closePath(); c.fill(); }
  },
  boat(c) {
    // the sun boat: 220 long, origin on the water line, middle
    c.fillStyle = '#7a2f22'; c.beginPath(); c.moveTo(-124, -54); c.quadraticCurveTo(-96, 6, -40, 8); c.lineTo(52, 8); c.quadraticCurveTo(104, 4, 128, -62); c.quadraticCurveTo(98, -22, 48, -18); c.lineTo(-48, -18); c.quadraticCurveTo(-92, -20, -124, -54); c.closePath(); c.fill(); c.strokeStyle = '#f0c55a'; c.lineWidth = 3; c.stroke(); for (let i = -4; i <= 4; i++) { c.fillStyle = i & 1 ? '#2f8f96' : '#e9b949'; circleOn(c, i * 17, -5, 4.6); c.fill(); }
    for (const [X, col] of [[-62, C.pip], [70, C.bo]]) { c.fillStyle = '#4a2018'; rrOn(c, X - 13, -46, 26, 30, 7); c.fill(); c.fillStyle = col; rrOn(c, X - 11, -44, 22, 27, 6); c.fill(); c.fillStyle = '#fff6e2'; circleOn(c, X - 1, -33, 4); c.fill(); circleOn(c, X + 7, -33, 4); c.fill(); c.fillStyle = '#2a1420'; circleOn(c, X + 0.6, -33, 1.9); c.fill(); circleOn(c, X + 8.4, -33, 1.9); c.fill(); c.strokeStyle = '#8a5a2a'; c.lineWidth = 3; c.beginPath(); c.moveTo(X + 8, -26); c.lineTo(X + 34, 22); c.stroke(); }
    c.strokeStyle = '#4a2018'; c.lineWidth = 4; c.beginPath(); c.moveTo(4, -16); c.lineTo(4, -104); c.stroke(); c.fillStyle = '#f7e6c0'; c.beginPath(); c.moveTo(-34, -100); c.lineTo(42, -100); c.quadraticCurveTo(52, -62, 46, -34); c.lineTo(-38, -34); c.quadraticCurveTo(-28, -66, -34, -100); c.closePath(); c.fill(); c.fillStyle = '#c4573f'; for (const k of [0, 1, 2]) c.fillRect(-32, -92 + k * 20, 76, 7);
  },
  bracket(c) { P28.bracket(c); },
  // the great door with an eye: 60 x 300, origin its top left
  eyeDoor(c, h = 300, eye = true) {
    Brush.stones(c, 0, 0, 60, h, '#8f7a78', 31, { moss: 0, row: 25 }); c.fillStyle = 'rgba(20,10,24,0.35)'; c.fillRect(0, 0, 8, h); c.fillStyle = '#e9b949'; for (const y of [0, h - 10]) { c.fillRect(0, y, 60, 10); } c.fillStyle = '#a8742c'; for (const y of [7, h - 3]) c.fillRect(0, y, 60, 3); P28.frieze(c, 4, 30, 52, 40, 3); P28.frieze(c, 4, h - 78, 52, 40, 9); if (!eye) for (let i = 0; i < 3; i++) P28.glyph(c, ['bird', 'sun', 'eye'][i], 30, h * 0.32 + i * 52, 1, '#4a2a20', 2.8);
  },
  cracked(c, w) {
    // the slab over the shaft, w wide, 60 deep
    c.fillStyle = '#3a1d1a'; c.fillRect(0, 0, w, 60); const R = Brush.rng(9); let x = 0, i = 0; while (x < w) { const b = Math.min(w - x, R(38, 74)), t = (i++ & 1) * 3, q = c.createLinearGradient(0, t, 0, 60); q.addColorStop(0, '#efcf96'); q.addColorStop(0.25, '#d0a064'); q.addColorStop(1, '#8a5a38'); c.fillStyle = q; c.save(); c.translate(x + b / 2, 28); c.rotate(R(-0.02, 0.02)); rrOn(c, -b / 2 + 1.4, -27 + t * 0.4, b - 2.8, 52, 4); c.fill(); c.fillStyle = 'rgba(255,250,220,0.6)'; c.fillRect(-b / 2 + 4, -26 + t * 0.4, b - 8, 2); c.restore(); x += b; }
    c.strokeStyle = '#3a1d1a'; c.lineCap = 'round'; for (let k = 0; k < 13; k++) { let X = R(10, w - 10), Y = R(0, 14); c.lineWidth = R(1, 3); c.beginPath(); c.moveTo(X, Y); for (let j = 0; j < 5; j++) { X += R(-16, 16); Y += R(5, 13); c.lineTo(X, Y); } c.stroke(); }
  },
  pillar(c) {
    // the tall column to push over: 60 wide, 360 high, foot at the middle bottom
    P28.column(c, 0, 0, 360, 48, 3, { col: '#d9ab6c' });
  },
  // the pharaoh: a face as big as a house. 360 wide, 440 high; origin at the bottom middle
  face(c) {
    const st = '#c4935a', R = Brush.rng(21), sh = (f, fill, lw = 3) => { c.beginPath(); f(); c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = '#4a2418'; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); };
    // striped headcloth
    const cloth = () => { c.moveTo(-104, -430); c.quadraticCurveTo(0, -486, 104, -430); c.quadraticCurveTo(178, -330, 186, -150); c.lineTo(172, 0); c.lineTo(-172, 0); c.lineTo(-186, -150); c.quadraticCurveTo(-178, -330, -104, -430); }; sh(cloth, '#e9b949', 5); c.save(); c.beginPath(); cloth(); c.closePath(); c.clip(); for (let i = 0; i < 17; i++) { c.fillStyle = '#2b6f86'; c.beginPath(); c.moveTo(-200, -470 + i * 30); c.quadraticCurveTo(0, -520 + i * 32, 200, -470 + i * 30); c.lineTo(200, -457 + i * 30); c.quadraticCurveTo(0, -507 + i * 32, -200, -457 + i * 30); c.closePath(); c.fill(); }
    let g = c.createLinearGradient(-190, 0, 190, 0); g.addColorStop(0, 'rgba(40,14,34,0.62)'); g.addColorStop(0.3, 'rgba(40,14,34,0)'); g.addColorStop(0.75, 'rgba(255,240,190,0.2)'); g.addColorStop(1, 'rgba(40,14,34,0.4)'); c.fillStyle = g; c.fillRect(-200, -500, 400, 500); c.restore();
    // the face
    const face = () => { c.moveTo(-98, -352); c.quadraticCurveTo(0, -392, 98, -352); c.quadraticCurveTo(122, -230, 96, -130); c.quadraticCurveTo(58, -56, 0, -50); c.quadraticCurveTo(-58, -56, -96, -130); c.quadraticCurveTo(-122, -230, -98, -352); }; g = c.createLinearGradient(-110, 0, 120, 0); g.addColorStop(0, '#8a5a38'); g.addColorStop(0.55, st); g.addColorStop(1, '#ecc68a'); sh(face, g, 4); c.save(); c.beginPath(); face(); c.closePath(); c.clip(); for (let i = 0; i < 200; i++) { c.fillStyle = Brush.a(R() < 0.5 ? '#5b2a20' : '#fff0c8', R(0.05, 0.16)); c.beginPath(); c.ellipse(R(-110, 110), R(-380, -50), R(2, 14), R(1, 5), 0, 0, 6.3); c.fill(); } c.strokeStyle = 'rgba(74,36,24,0.5)'; c.lineWidth = 1.8; for (const y of [-300, -208, -128]) { c.beginPath(); c.moveTo(-120, y); c.lineTo(120, y + 3); c.stroke(); } c.restore();
    // brow band with a rearing snake, ears, nose, beard
    sh(() => { c.moveTo(-104, -352); c.quadraticCurveTo(0, -396, 104, -352); c.lineTo(103, -330); c.quadraticCurveTo(0, -372, -103, -330); }, '#f0c55a'); sh(() => { c.moveTo(-13, -372); c.quadraticCurveTo(-26, -414, 0, -432); c.quadraticCurveTo(26, -414, 13, -372); }, '#3fa08a'); c.fillStyle = '#fff0b0'; circleOn(c, -6, -412, 3); c.fill(); circleOn(c, 6, -412, 3); c.fill();
    for (const s of [-1, 1]) { sh(() => { c.moveTo(s * 104, -266); c.quadraticCurveTo(s * 142, -286, s * 136, -236); c.quadraticCurveTo(s * 126, -196, s * 104, -204); }, st); c.strokeStyle = '#4a2418'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * 20, -282); c.quadraticCurveTo(s * 54, -302, s * 86, -274); c.stroke(); c.strokeStyle = '#2b6f86'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#6a3f2a'; c.beginPath(); c.ellipse(s * 50, -240, 34, 21, 0, 0, 6.3); c.fill(); c.strokeStyle = '#2b4a66'; c.lineWidth = 6; c.beginPath(); c.moveTo(s * 82, -236); c.lineTo(s * 104, -230); c.stroke(); }
    sh(() => { c.moveTo(-11, -252); c.lineTo(-25, -176); c.quadraticCurveTo(0, -160, 25, -176); c.lineTo(11, -252); }, '#d9ab6c'); c.fillStyle = '#5b3020'; c.beginPath(); c.ellipse(-11, -174, 5, 3, 0, 0, 6.3); c.ellipse(11, -174, 5, 3, 0, 0, 6.3); c.fill();
    sh(() => { c.moveTo(-22, -62); c.lineTo(-16, 0); c.lineTo(16, 0); c.lineTo(22, -62); }, '#2b6f86'); c.strokeStyle = '#f0c55a'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-20, -54 + i * 12); c.lineTo(20, -54 + i * 12); c.stroke(); }
  },
  hand(c) {
    // an open stone palm, 150 wide, palm up: origin the middle of the palm's top. Its arm is drawn under it
    const g = c.createLinearGradient(-75, 0, 75, 0); g.addColorStop(0, '#8a5a38'); g.addColorStop(0.6, '#c4935a'); g.addColorStop(1, '#ecc68a'); c.fillStyle = g; c.strokeStyle = '#4a2418'; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-80, -16); c.quadraticCurveTo(-74, -2, -62, 0); c.lineTo(64, 0); c.quadraticCurveTo(76, -4, 84, -22); c.quadraticCurveTo(96, -14, 88, 8); c.quadraticCurveTo(66, 42, 32, 46); c.lineTo(-32, 46); c.quadraticCurveTo(-72, 38, -90, 2); c.quadraticCurveTo(-96, -18, -80, -16); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 2; for (const x of [-46, -16, 14, 44]) { c.beginPath(); c.moveTo(x, 8); c.quadraticCurveTo(x + 2, 22, x * 0.8, 32); c.stroke(); } c.fillStyle = 'rgba(255,246,214,0.6)'; c.fillRect(-60, 1.6, 122, 2.4); c.fillStyle = '#e9b949'; rrOn(c, -36, 44, 72, 13, 3); c.fill(); c.stroke();
  },
  arm(c) { const g = c.createLinearGradient(-30, 0, 30, 0); g.addColorStop(0, '#7a4a30'); g.addColorStop(0.6, '#b98650'); g.addColorStop(1, '#dcb077'); c.fillStyle = g; c.fillRect(-28, 0, 56, 100); c.strokeStyle = '#4a2418'; c.lineWidth = 3; c.beginPath(); c.moveTo(-28, 0); c.lineTo(-28, 100); c.moveTo(28, 0); c.lineTo(28, 100); c.stroke(); c.lineWidth = 1.6; for (const y of [18, 68]) { c.beginPath(); c.moveTo(-28, y); c.lineTo(28, y); c.stroke(); } c.fillStyle = '#2b6f86'; c.fillRect(-26.4, 26, 53, 9); c.fillStyle = '#e9b949'; c.fillRect(-26.4, 37, 53, 5); },
};

MODES.stonepuzzle = {
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> walk, push <kbd>W</kbd> jump', bo: '<kbd>←</kbd><kbd>→</kbd> walk, push <kbd>↑</kbd> jump' },
  medals: { bronze: 'Ride the giant’s hands into the dawn', goals: [{ key: 'time', gold: 165, silver: 260 }, { key: 'scarabs', gold: 24, silver: 14, more: true, word: 'scarab' }, { key: 'falls', gold: 3, silver: 8, word: 'fall' }] },
  medalValues() { return { scarabs: Pickups.got }; },
  stats() { return [['Scarabs', Pickups.got + ' of ' + Pickups.total]]; },

  setup(st, L) {
    Object.assign(st, { part: 0, S: [], open: { W: 0, V: 0 }, crash: 0, sand: 0, alive: 0, beam: [], lit: {}, eyeT: 0, geyser: 0, face: [0, 0], hands: 0, up: 0, broke: false, tip: 0, tipOn: false, drops: [], shut: 0 });
    for (const q of SSP.stones) { const s = Object.assign({}, q, { X: q.x * T, Y: q.y * T, tx: q.x, ty: q.y, vy: 0, dir: 0, mode: 'rest', sink: 0, lit: 0, strain: 0, m: Movers.add({ x: q.x * T, y: q.y * T, w: q.w * T, h: q.w * T, stone: true }) }); st.S.push(s); this.put(s, '%'); }
    st.hand = Movers.add({ x: SSP.face.x - 75, y: SSP.F5 * T + 60, w: 150, h: 20, off: true });
    st.pool = Pools.add({ x: SSP.shaft.x0 - 30, y: SSP.F2 * T + 40, w: SSP.shaft.x1 - SSP.shaft.x0 + 60, h: 60, kind: 'w28sand' });
    const A = (n, x0, y0, x1, y1, up = 0) => Pickups.line('scarab', n, x0 * T, y0 * T, x1 * T, y1 * T, up), F = SSP.F2;
    A(3, 11.5, 42.5, 14.5, 42.5); A(2, 24, 38.6, 27, 38.6); A(3, 34.5, F - 1, 38, F - 1); A(3, 52, F - 3.6, 56, F - 3.6, 24); A(2, 73.5, F - 6, 77, F - 6); A(1, 81.9, F - 5.2, 81.9, F - 5.2);
    A(2, 91, F - 7, 96, F - 7); A(2, 103.4, F - 5, 104.6, F - 5); A(2, 115.5, F - 7, 117, F - 7); A(2, 119.4, F - 4, 120.6, F - 4);
    A(2, 132, F - 6, 135, F - 6); A(2, 145, F - 6, 149, F - 6); A(1, 156.5, F - 8, 156.5, F - 8); A(1, 132, F - 16, 132, F - 16); A(1, 137.5, F - 18, 137.5, F - 18); A(1, 150.5, F - 19, 150.5, F - 19);
    A(2, 143, SSP.F5 - 3, 146, SSP.F5 - 3, 20); A(2, 157, SSP.F5 - 3, 160, SSP.F5 - 3, 20);
    this.dress();
  },
  dress() {
    const { O, L, F2, F4, F5, ROOF } = SSP, P = (l, x, y, box, key, paint, o) => Props.add(l, x * T, y * T, box, 'ssp' + key, paint, o), col = (x, y, h, w, sd, l = 'back', pal) => P(l, x, y, [-w, -h - 6, w, 8], 'col' + h + '_' + w + '_' + sd, c => P28.column(c, 0, 0, h, w, sd, pal));
    // 1 the camp
    P('back', 4.2, O, [-90, -90, 90, 8], 'tent1', c => P28.tent(c, 0, 0, 84)); P('back', 12.6, O, [-80, -80, 80, 8], 'tent2', c => P28.tent(c, 0, 0, 70, '#d9c0a0', '#3f7f98'));
    for (const [x, s, k] of [[1, 190, 3], [8.6, 230, 5], [16, 170, 8]]) P('back', x, O, [-s * 0.6, -s * 1.1, s * 0.6, 8], 'palm' + s, c => Brush.tree(c, 0, 4, s, { leaf: '#6f7a58', trunk: '#7a4a42' }, k, 'palm'), { sway: 1 });
    P('mid', 1.6, O, [-22, -40, 22, 6], 'crate', c => Brush.crate(c, 0, 0, 34)); P('mid', 7.7, O, [-20, -40, 20, 6], 'jar1', c => P28.jar(c, 0, 0, 36, 1)); P('mid', 14.2, O, [-20, -40, 20, 6], 'jar2', c => P28.jar(c, 0, 0, 30, 2)); P('back', 18.6, L, [-60, -30, 60, 6], 'rub1', c => P28.rubble(c, 0, 0, 90, 3));
    P('back', 25.4, L, [-120, -300, 120, 8], 'guard', c => { P28.guardian(c, -8, 2, 286, { col: '#b5764e' }, 3); c.fillStyle = 'rgba(90,40,50,0.3)'; }); col(20.4, L, 190, 30, 1); col(31, L, 240, 34, 2);
    // the shaft: broken edges, roots of light
    P('mid', 26, F2, [-150, -96, 150, 10], 'heap', c => P28.sandheap(c, 0, 2, 280, 66, 3));
    // 2 the hall
    const mx = 59; P('back', mx, F2 - 2, [-410, -330, 410, 20], 'mural', SSPart.mural);
    for (const [x, s] of [[36.5, 1], [42.6, 2], [75.4, 3], [81.6, 4]]) col(x, F2, 410, 46, s); for (const x of [39.6, 45.2, 73, 78.6]) P('back', x, F2 - 6.4, [-12, -12, 12, 28], 'brk', P28.bracket);
    P('back', 34.6, F2, [-70, -170, 70, 8], 'g2', c => P28.guardian(c, 0, 0, 160, {}, 5)); P('mid', 32, F2, [-70, -30, 70, 6], 'rub2', c => P28.rubble(c, 0, 0, 90, 6)); for (const [x, k] of [[70, 3], [71, 4], [83.4, 5]]) P('mid', x, F2, [-22, -44, 22, 6], 'jar' + k, c => P28.jar(c, 0, 0, 34 + k * 2, k));
    for (const x of [73.2, 77.8]) P('back', x, F2, [-14, -152, 14, 6], 'shelfpost', c => { P28.column(c, 0, 0, 148, 16, 7); });
    // 3 the mirror room
    for (const [x, s] of [[88.6, 5], [99.8, 6], [106.6, 7], [118.8, 8]]) col(x, F2, 530, 54, s, 'back', { col: '#7f8ca4', bands: ['#2f6f8f', '#c4a04a', '#8a4f5a'] }); for (const [x, sx] of [[103.2, 1], [122.4, -1]]) P('back', x, F2, [-120, -290, 120, 8], 'g3' + sx, c => { c.scale(sx, 1); P28.guardian(c, 0, 0, 270, { col: '#74829c', gold: '#d9a63f', blue: '#2f5f7f', eye: '#ffd86e' }, 6); });
    for (const [x, y] of [[90.5, 58], [101.3, 58], [108.6, 58], [117.3, 58]]) P('back', x, y, [-16, -8, 16, 190], 'strut', c => { P28.column(c, 0, 180, 176, 18, 9, { col: '#74829c', bands: ['#2f6f8f', '#c4a04a', '#8a4f5a'] }); });
    P('mid', 112.5, F2, [-46, -8, 46, 14], 'dish', c => { c.fillStyle = '#8a5a1c'; rrOn(c, -42, -5, 84, 10, 4); c.fill(); c.fillStyle = '#e9b949'; rrOn(c, -40, -5, 80, 5, 2); c.fill(); });
    // 4 the shaft of sand
    for (const [x, y, h, s] of [[134, F2 - 5, 190, 1], [151.6, F2 - 10, 250, 2], [148, F2, 200, 3]]) col(x, y, h, 38, s, 'back', { col: '#a8684a', bands: ['#2f7f86', '#e0a83f', '#d9b98a'] }); for (const [x, y] of [[132.6, F2 - 8], [156.4, F2 - 11], [133, F2 - 19], [155, F2 - 17], [137, F4 - 2.4], [149, F4 - 2.4]]) P('back', x, y, [-12, -12, 12, 28], 'brk', P28.bracket);
    for (const [x, y] of [[134.6, 47], [148.6, 60], [139, 56]]) P('back', x, y, [-90, -30, 90, 30], 'fr' + y, c => P28.frieze(c, -84, -26, 168, 52, y, { bg: '#b87a54' }));
    // 5 the chamber
    P('back', SSP.face.x / T, F5, [-200, -492, 200, 8], 'face', SSPart.face); for (const [x, s] of [[126.4, 11], [139.6, 12], [167.4, 13], [173, 14]]) col(x, F5, 500, 52, s); for (const x of [134.8, 143.2, 161.8, 170.2]) P('back', x, F5 - 6.6, [-12, -12, 12, 28], 'brk', P28.bracket);
    for (const [x, w, k] of [[126, 120, 1], [172.4, 120, 2], [149.4, 70, 3], [156, 70, 4]]) P(k < 3 ? 'back' : 'mid', x, F5 + 0.1, [-w / 2 - 8, -w * 0.34, w / 2 + 8, 6], 'gold' + k, c => P28.treasure(c, 0, 0, w, k));
    // the rooftop
    P('mid', 159.4, ROOF, [-30, -190, 30, 8], 'ob1', c => P28.obelisk(c, 0, 0, 180, 4)); P('mid', 170.4, ROOF, [-30, -190, 30, 8], 'ob2', c => P28.obelisk(c, 0, 0, 180, 5));
  },

  // ---------- stones
  put(s, ch) { const g = G.level.grid; for (let y = s.ty; y < s.ty + s.w; y++) for (let x = s.tx; x < s.tx + s.w; x++) if (g[y] && x >= 0 && x < g[0].length) g[y][x] = ch; },
  free(s, tx, ty) { for (let y = ty; y < ty + s.w; y++) for (let x = tx; x < tx + s.w; x++) { if (x >= s.tx && x < s.tx + s.w && y >= s.ty && y < s.ty + s.w) continue; const c = tile(x, y); if (solidFor(c, G.players[0])) return false; } return true; },
  held(s) { for (let x = s.tx; x < s.tx + s.w; x++) { const c = tile(x, s.ty + s.w); if (c === '=' || solidFor(c, G.players[0])) return true; } return false; },
  // who is moving this stone, and which way: { dir, n, who }
  movers(s) {
    let best = { dir: 0, n: 0, who: [] };
    for (const dir of [1, -1]) {
      const who = [], mv = p => (p.input.right ? 1 : 0) - (p.input.left ? 1 : 0), ok = p => p.alive && p.grounded && p.stun <= 0 && mv(p) === dir && p.y + p.h > s.Y + 6 && p.y + p.h <= s.Y + s.w * T + 3 && p.y + p.h > s.Y + s.w * T - 34;
      for (const p of G.players) if (ok(p)) { const gap = dir > 0 ? s.X - (p.x + p.w) : p.x - (s.X + s.w * T), pull = dir > 0 ? p.x - (s.X + s.w * T) : s.X - (p.x + p.w); if (Math.abs(gap) < 4) who.push([p, 'push']); else if (p.input.act && Math.abs(pull) < 7) who.push([p, 'pull']); }
      if (who.length === 1 && who[0][1] === 'push') { const a = who[0][0], b = other(a); if (ok(b) && Math.abs(dir > 0 ? a.x - (b.x + b.w) : b.x - (a.x + a.w)) < 6) who.push([b, 'push']); }
      if (who.length > best.n) best = { dir, n: who.length, who };
    }
    return best;
  },
  stoneStep(st, dt) {
    const L = G.level;
    for (const s of st.S) {
      s.strain = Math.max(0, s.strain - dt * 4); s.lit = approach(s.lit, s.home || s.glow ? 1 : 0, dt * 2);
      if (s.mode === 'sink') { const k = s.sink; s.sink = Math.min(1, s.sink + dt * 1.5); if (k < 1 && Math.random() < 0.5) FX.dust(s.X + Math.random() * s.w * T, (s.ty + s.w) * T, 0, 1, 'rgba(240,206,150,0.8)'); if (k < 1 && s.sink >= 1) { fxShake(0.24); Sfx.play('sspHome'); FX.ring(s.X + s.w * 15, (s.ty + s.w) * T, 90, '#ffe08a', 7, 0.6); Cam.kick(0, 6); this.landed(st, s); } continue; }
      if (s.mode === 'gone') { s.wait -= dt; if (s.wait <= 0) { Object.assign(s, { mode: 'rest', tx: s.x, ty: s.y, X: s.x * T, Y: s.y * T, vy: 0, dir: 0 }); if (G.players.some(p => p.alive && rectHit(p, s.X, s.Y, s.w * T, s.w * T))) { s.mode = 'gone'; s.wait = 0.5; continue; } this.put(s, '%'); s.m.off = false; Movers.to(s.m, s.X, s.Y); FX.dust(s.X + s.w * 15, s.Y + s.w * T, 0, 14); Sfx.play('sspThud', 0.5); } continue; }
      if (s.mode === 'fall') {
        s.vy = Math.min(1100, s.vy + 1900 * dt); let ny = s.Y + s.vy * dt; const row = Math.floor((ny + s.w * T) / T); let hit = false;
        for (let x = s.tx; x < s.tx + s.w; x++) { const c = tile(x, row); if ((c === '=' && s.Y + s.w * T <= row * T + 1) || solidFor(c, G.players[0])) hit = true; }
        if (hit) { ny = (row - s.w) * T; s.ty = row - s.w; const v = s.vy; s.vy = 0; s.mode = 'rest'; s.Y = ny; this.put(s, '%'); Movers.to(s.m, s.X, s.Y); if (v > 200) { Sfx.play('sspThud', s.w > 2 ? 1.3 : 0.9); fxShake(Math.min(0.5, v / 1500)); Cam.kick(0, 8); FX.dust(s.X + s.w * 15, s.Y + s.w * T, 0, 18, 'rgba(240,206,150,0.8)'); FX.shards(s.X + s.w * 15, s.Y + s.w * T - 4, 9, ['#c4935a', '#efcf96', '#8a5a38'], 260); } this.rest(st, s); }
        else { s.Y = ny; Movers.to(s.m, s.X, s.Y); }
        for (const p of G.players) if (p.alive && s.vy > 160 && s.id !== 'sphinx' && rectHit(p, s.X + 5, s.Y + 6, s.w * T - 10, s.w * T - 4)) { FX.word('Squash!', p.x, p.y - 20, '#ffe08a', 20); kill(p); }
        continue;
      }
      if (s.home && !s.free) continue;
      const M = this.movers(s), can = M.n >= s.need;
      if (s.mode === 'slide') {
        const v = s.w > 2 ? 118 : 138, to = s.tx * T, d = s.dir * v * dt; s.X += d; const done = s.dir > 0 ? s.X >= to : s.X <= to; if (done) s.X = to; Movers.to(s.m, s.X, s.Y);
        s.gr = (s.gr || 0) - dt; if (s.gr <= 0) { s.gr = 0.2; Sfx.play('sspGrind'); FX.dust(s.dir > 0 ? s.X : s.X + s.w * T, s.Y + s.w * T, -s.dir, 2, 'rgba(240,206,150,0.7)'); if (s.w > 2) fxShake(0.05); }
        if (done) { s.mode = 'rest'; if (!this.held(s)) { this.put(s, '.'); s.mode = 'fall'; s.vy = 0; } else this.rest(st, s); }
        else { this.escort(s, M); continue; }
      }
      if (s.mode === 'rest') {
        if (!this.held(s)) { this.put(s, '.'); s.mode = 'fall'; s.vy = 0; continue; }
        if (M.n && !can) { s.strain = 1; s.want = M.dir; if (Math.random() < dt * 6) FX.dust(M.dir > 0 ? s.X : s.X + s.w * T, s.Y + s.w * T, -M.dir, 1); }
        if (can && !(s.home && !s.free) && this.free(s, s.tx + M.dir, s.ty) && !G.players.some(p => p.alive && !M.who.some(w => w[0] === p) && rectHit(p, s.X + M.dir * T + 1, s.Y + 2, s.w * T - 2, s.w * T - 3))) { this.put(s, '.'); s.tx += M.dir; this.put(s, '%'); s.dir = M.dir; s.mode = 'slide'; this.escort(s, M); }
      }
    }
  },
  // pushers walk right behind the moving stone, pullers right in front of it
  escort(s, M) {
    const v = s.w > 2 ? 118 : 138;
    for (const [p, how] of M.who) { p.pushing = { t: 0.1, how }; }
    for (const p of G.players) if (p.alive && p.y + p.h > s.Y + 4 && p.y < s.Y + s.w * T - 3) {
      const l = s.X - p.w, r = s.X + s.w * T, mid = p.x + p.w / 2 < s.X + s.w * 15;
      if (mid && p.x > l) { p.x = l; p.vx = Math.min(p.vx, s.dir * v); } else if (!mid && p.x < r) { p.x = r; p.vx = Math.max(p.vx, s.dir * v); }
      const pl = M.who.find(w => w[0] === p && w[1] === 'pull'); if (pl) { p.x = s.dir > 0 ? r : l; p.vx = 0; }
    }
  },
  // it came to rest: is this its place? or somewhere it can never leave?
  rest(st, s) {
    const h = SSP.homes.find(h => h.id === s.id), row = s.ty + s.w;
    if (s.id === 'sphinx' && row > SSP.L + 4) { this.crumble(s); s.wait = Infinity; Sfx.play('sspThud', 1.6); fxShake(0.6); Cam.kick(0, 12); for (let i = 0; i < 4; i++) FX.shards(s.X + s.w * 15 + (i - 1.5) * 24, s.Y + 60, 14, ['#c4935a', '#efcf96', '#8a5a38', '#e9b949'], 420); FX.smoke(s.X + s.w * 15, s.Y + 70, 16, 'rgba(240,206,150,0.8)', 26); return; }
    if (h && !s.home && h.x === s.tx && h.y === row) { s.home = true; FX.sparks(s.X + s.w * 15, row * T - 4, 18, '#ffe08a', -1.57, 1.2, 260); if (h.sink) { s.mode = 'sink'; s.sink = 0; this.put(s, '.'); s.m.off = true; Sfx.play('sspRumble'); } else { Sfx.play('sspHome'); hitStop(0.04); fxShake(0.12); FX.ring(s.X + s.w * 15, s.Y + s.w * 15, 60, '#ffe08a', 5, 0.4); this.landed(st, s); } return; }
    if (row > s.y1 || s.tx < s.x0 || s.tx + s.w - 1 > s.x1) this.crumble(s);
  },
  crumble(s) { this.put(s, '.'); s.m.off = true; s.mode = 'gone'; s.wait = 0.8; FX.shards(s.X + s.w * 15, s.Y + s.w * 15, 22, ['#c4935a', '#efcf96', '#8a5a38'], 320); FX.smoke(s.X + s.w * 15, s.Y + s.w * 20, 8, 'rgba(240,206,150,0.7)', 14); Sfx.play('sspThud', 0.7); },
  is(st, id) { const s = st.S.find(q => q.id === id); return s.home && (s.mode !== 'sink' || s.sink >= 1); },
  landed(st, s) {
    FX.word(['Click!', 'It fits!', 'Yes!'][st.S.filter(q => q.home).length % 3], s.X + s.w * 15, s.Y - 8, '#ffe08a', 22);
    if (['bird', 'sun', 'eye'].every(k => this.is(st, k)) && !st.alive) { st.alive = 0.01; Cam.show(44 * T, 48 * T, 42 * T, 17.4 * T, 3.4); Sfx.play('roundWin'); }
    if (this.is(st, 'left') && this.is(st, 'right') && !st.geyser) { st.geyser = 0.01; Sfx.play('sspRumble'); }
    if (s.id === 'day' || s.id === 'night') { st.eyes = (st.eyes || 0) + 1; Sfx.play('sspWake'); fxShake(0.4); this.pebbles(st, 131, 172, SSP.F5 - 17, 16); }
  },
  pebbles(st, x0, x1, row, n) { for (let i = 0; i < n; i++) st.drops.push({ x: (x0 + Math.random() * (x1 - x0)) * T, y: row * T, vy: Math.random() * 60, r: 2 + Math.random() * 5, a: Math.random() * 6 }); },

  // the beam: down from the roof, turned by every mirror it meets
  trace(st) {
    let x = SSP.beam.x, y = SSP.beam.y0, dx = 0, dy = 1; const pts = [[x, y]], lit = {}, E = SSP.beam.eye;
    for (let n = 0, hop = 0; n < 900 && hop < 6; n++) {
      const s = st.S.find(s => s.g === 'mirror' && s.mode !== 'gone' && !lit[s.id] && x > s.X + 1 && x < s.X + s.w * T - 1 && y > s.Y && y < s.Y + s.w * T);
      if (s) { const w = s.w * T, k = dy ? (x - s.X) : (y - s.Y); if (dy) y = s.Y + k; else x = s.X + k; lit[s.id] = 1; pts.push([x, y]); [dx, dy] = [dy, dx]; hop++; x += dx * 2; y += dy * 2; continue; }
      if (dx > 0 && x >= E.x - 2 && y > E.y0 && y < E.y1) { lit.eye = 1; break; }
      const c = tile(Math.floor(x / T), Math.floor(y / T)); if (c === '#' || c === 'V' && !G.level.sw.V.on) break;
      x += dx * 6; y += dy * 6; if (x > 126 * T || y > (SSP.F2 + 4) * T) break;
    }
    pts.push([x, y]); st.beam = pts; return lit;
  },

  pre(dt) {
    const st = G.mst, L = G.level, ps = G.players, { F2, F4, F5, ROOF } = SSP;
    ps.forEach(p => { if (p.pushing && (p.pushing.t -= dt) <= 0) p.pushing = null; });
    this.stoneStep(st, dt); if (G.mode !== 'play') return;
    // the sphinx block reaches the cracked slab: down goes everything
    const sp = st.S[1]; if (!st.crash && sp.mode === 'rest' && sp.tx >= 25) { st.crash = 0.01; Sfx.play('htdCrack', 0.6); Sfx.play('sspRumble'); fxShake(0.3); }
    if (st.crash > 0 && st.crash < 9) {
      const was = st.crash; st.crash += dt; if (was < 0.7) { fxShake(0.1 + was * 0.2); if (Math.random() < dt * 30) FX.dust((21 + Math.random() * 10) * T, SSP.L * T, 0, 2); }
      if (was < 0.7 && st.crash >= 0.7) { for (let y = SSP.L; y < SSP.L + 2; y++) for (let x = 21; x < 31; x++) { L.grid[y][x] = '.'; FX.shards(x * T + 15, y * T + 10, 4, ['#efcf96', '#c4935a', '#8a5a38'], 300); } FX.boom((sp.tx + 1.5) * T, SSP.L * T, 0.6); Sfx.play('sspThud', 1.4); HUD.chapter('Whoa!', 'Into the pyramid'); for (const p of ps) if (p.alive && p.y > 30 * T && p.x > 20 * T) p.mood = 'scared'; st.fell = true; }
    }
    // the wall behind the picture
    if (st.alive) { st.alive += dt; if (st.alive > 1.5 && !L.sw.W.keep) { L.sw.W.keep = Infinity; Sfx.play('sspRumble'); fxShake(0.3); } }
    st.open.W = approach(st.open.W, L.sw.W.on ? 1 : 0, dt * 0.9); st.open.V = approach(st.open.V, L.sw.V.on ? 1 : 0, dt * 0.9);
    // light
    const lit = this.trace(st); for (const s of st.S) if (s.g === 'mirror') { if (lit[s.id] && !s.glow) { Sfx.play('sspBeam'); FX.glint(s.X + s.w * 15, s.Y + s.w * 15, '#fff6c8', 26); } s.glow = !!lit[s.id]; }
    st.eyeT = approach(st.eyeT, lit.eye ? 1 : 0, dt * 1.1); if (st.eyeT >= 1 && !L.sw.V.keep) { L.sw.V.keep = Infinity; Sfx.play('sspRumble'); Sfx.play('roundWin'); fxShake(0.35); Cam.show(104 * T, 50 * T, 28 * T, 15.6 * T, 1.8); }
    this.sandStep(st, dt); this.chamber(st, dt);
  },

  sandStep(st, dt) {
    const L = G.level, ps = G.players, { F2, F4, F5 } = SSP, q = st.pool;
    if (!st.sand) { if (ps.every(p => p.alive && p.x > 138.2 * T && p.y > 50 * T)) { st.sand = 1; st.level = F2 * T + 34; for (let y = F2 - 10; y < F2; y++) for (let x = 129; x < 131; x++) L.grid[y][x] = '%'; st.shut = 0.001; Sfx.play('sspThud', 1.5); fxShake(0.5); FX.dust(130 * T, F2 * T, 0, 20); HUD.chapter('Sand!', 'Up, up, up'); } return; }
    st.shut = Math.min(1, st.shut + dt * 6);
    // the pillar: once the ram touches it, over it goes
    const ram = st.S.find(s => s.id === 'ram'); if (!st.tipOn && ram.tx === 145 && ram.mode === 'rest') { st.tipOn = true; Sfx.play('htdCrack', 0.5); for (let y = F2 - 22; y < F2 - 10; y++) for (let x = 143; x < 145; x++) L.grid[y][x] = '.'; ram.home = true; }
    if (st.tipOn && st.tip < 1) { st.tipV = (st.tipV || 0.12) + dt * (0.4 + st.tip * 5); st.tip += st.tipV * dt; if (st.tip >= 1) { st.tip = 1; for (let x = 131; x < 143; x++) { L.grid[F2 - 12][x] = '%'; L.grid[F2 - 11][x] = '%'; } for (const p of ps) if (p.alive && p.x < 143 * T && p.x > 130 * T && p.y + p.h > (F2 - 12) * T && p.y < (F2 - 10) * T) p.y = (F2 - 12) * T - p.h; Sfx.play('sspThud', 1.6); fxShake(0.6); Cam.kick(0, 12); hitStop(0.06); for (let i = 0; i < 6; i++) FX.dust((132 + i * 2) * T, (F2 - 10) * T, 0, 8, 'rgba(240,206,150,0.8)'); FX.word('CRASH!', 138 * T, (F2 - 13) * T, '#ffe08a', 28); } }
    // the sand: slow while someone is still low, never far behind
    if (!st.geyser) { const low = Math.max(...ps.map(p => (p.alive ? p.y + p.h : 0))), gap = st.level - low; st.sand += dt; const calm = !st.S.find(s => s.id === 'foot').home && st.sand < 30; st.level -= (gap > 330 ? 60 : gap > 190 ? 34 : gap > 90 ? 17 : 9) * dt; st.level = Math.max(st.level, calm ? F2 * T - 7 : F4 * T + 24); }
    q.y = st.level; q.h = F2 * T + 30 - st.level; st.sandT = (st.sandT || 0) - dt; if (st.sandT <= 0) { st.sandT = 0.5; Sfx.play('sspSand'); }
    if (st.geyser > 0 && st.geyser < 20) {
      const was = st.geyser; st.geyser += dt; const t = st.geyser;
      if (was < 1.0) { fxShake(0.16 + was * 0.2); if (Math.random() < dt * 26) FX.shards((140 + Math.random() * 6) * T, (F5 + 2) * T, 2, ['#c4935a', '#efcf96'], 120); }
      if (was < 1.0 && t >= 1.0) { for (let y = F5; y < F4 - 4; y++) for (let x = 140; x < 146; x++) { L.grid[y][x] = '.'; FX.shards(x * T, y * T, 2, ['#c4935a', '#efcf96', '#8a5a38'], 420); } FX.boom(143 * T, 36 * T, 0.9); Sfx.play('sspThud', 1.6); HUD.chapter('Whoosh!', ''); }
      if (t >= 1.0 && t < 3.2) {
        st.spout = 1; let up = 0; for (const p of ps) { if (!p.alive) { p.respawnT = Math.min(p.respawnT, 0.05); up++; continue; } const feet = p.y + p.h, side = p.id ? 1 : -1, over = p.x + p.w > 140 * T - 4 && p.x < 146 * T + 4, cx = 143 * T + side * 27 - p.w / 2 - p.x;
          if (p.out && feet <= F5 * T + 4) up++;
          if (feet > F5 * T + 4 || (over && feet > F5 * T - 50)) { if (feet > F5 * T + 4) p.out = false; p.vy = Math.max(-760, Math.min(p.vy, -200) - 2600 * dt); p.jumping = false; moveX(p, clamp(cx, -420 * dt, 420 * dt), true); p.vx = 0; if (Math.abs(cx) > 40 && p.y > 36 * T) p.vy = Math.max(p.vy, -60); }
          else if (over) { p.vx = side * 270; p.vy = Math.max(p.vy, -330); if (p.vy > 60) p.vy = 60; } else if (!p.out) { p.out = true; up++; } }
        if (up < 2) st.geyser = Math.min(st.geyser, 2.6);
      }
      if (t >= 3.2 && !st.capped) { st.capped = true; for (let x = 140; x < 146; x++) { L.grid[F5][x] = '%'; L.grid[F5 + 1][x] = '%'; L.grid[F5 + 2][x] = '%'; } for (const p of ps) if (p.alive && p.y + p.h > F5 * T && p.y < 38 * T) { p.y = F5 * T - p.h; p.vy = 0; } G.spawnPts = [{ x: 137 * T, y: F5 * T - PH }, { x: 139 * T, y: F5 * T - PH }]; G.safe = [null, null]; HUD.chapter('The Pharaoh', 'Open his eyes'); st.part = 5; }
    }
    st.spout = Math.max(0, (st.spout || 0) - dt * 0.8);
  },

  chamber(st, dt) {
    const L = G.level, ps = G.players, { F5, ROOF } = SSP, H2 = st.hand, day = this.is(st, 'day'), night = this.is(st, 'night');
    st.face[0] = approach(st.face[0], day ? 1 : 0, dt * 0.8); st.face[1] = approach(st.face[1], night ? 1 : 0, dt * 0.8);
    if (!(day && night)) return;
    st.hands += dt; const rest = F5 * T - 16;
    if (st.hands < 1.6) { const k = clamp(st.hands / 1.4, 0, 1); H2.off = k < 0.6; Movers.to(H2, H2.x, F5 * T + 60 - 76 * k * k * (3 - 2 * k)); if (Math.random() < dt * 30) FX.dust(H2.x + Math.random() * 150, F5 * T, 0, 2); if (st.hands > 0.1 && !st.said) { st.said = true; HUD.chapter('He is awake!', 'Climb into his hands'); } return; }
    H2.off = false; const on = ps.filter(p => H2.on[p.id]).length, high = p => p.alive && p.y < (ROOF + 3) * T, low = ps.some(p => p.alive && p.y > (F5 - 9) * T);
    // up with both (or with the last one), and down again for anyone who fell off
    if (st.up <= 0) { if (on === 2 || (on === 1 && ps.some(p => !H2.on[p.id] && high(p)))) st.ride = 1; else if (st.ride < 0) st.ride = 0; }
    st.miss = st.up >= 1 && low ? (st.miss || 0) + dt : 0; if (st.miss > 1.2) st.ride = -1;
    st.upV = approach(st.upV || 0, st.ride || 0, dt * 1.2); const span = rest - ROOF * T; st.up = clamp(st.up + st.upV * dt * 150 / span, 0, 1); if (st.up <= 0 || st.up >= 1) st.upV = st.ride > 0 && st.up <= 0 ? st.upV : 0; Movers.to(H2, H2.x, rest - span * st.up);
    if (Math.abs(st.upV) > 0.1 && st.up < 1) { st.gr = (st.gr || 0) - dt; if (st.gr <= 0) { st.gr = 0.4; Sfx.play('sspGrind'); fxShake(0.08); } }
    // the roof bursts before their heads touch it
    if (!st.broke && H2.y < (ROOF + 5) * T + 150) { st.broke = true; for (let y = ROOF; y < F5 - 17; y++) for (let x = 148; x < 157; x++) { L.grid[y][x] = '.'; FX.shards(x * T + 15, y * T + 10, 3, ['#efcf96', '#c4935a', '#8a5a38'], 460); } FX.boom(SSP.face.x, (ROOF + 4) * T, 1.1); Lumen.flash('#fff2cc', 0.5); Sfx.play('sspThud', 1.7); Sfx.play('roundWin'); for (let i = 0; i < 40; i++) confetti(SSP.face.x + (Math.random() - 0.5) * 200, (ROOF + 1) * T); }
    for (const p of ps) if (p.onMover === H2 && st.up < 1 && st.up > 0) { const l = H2.x + 8, r = H2.x + H2.w - 8 - p.w; p.x = clamp(p.x, l, r); }
  },
  onKill(p) { const st = G.mst; if (st.sand && !st.geyser && p.x > 129 * T) { st.level = Math.min(SSP.F2 * T + 20, st.level + 75); this.safeAbove(st, p); } },
  safeAbove(st, p) {
    // back on the highest place they reached that is still clear of the sand
    const F = SSP.F2, o = other(p), spots = [[134, F - 5], [142, F - 5], [156, F - 7], [152, F - 10], [134, F - 12], [132, F - 15], [137, F - 17], [142.5, F - 20]]; let b = null; const goal = o.alive && o.x > 131 * T ? o.y + o.h : st.level - 100;
    for (const [x, r] of spots) { if (r * T > st.level - 30) continue; if (r === F - 12 && st.tip < 1) continue; if (!b || Math.abs(r * T - goal) < Math.abs(b[1] * T - goal)) b = [x, r]; } if (b) { G.safe[p.id] = null; G.spawnPts[p.id] = { x: b[0] * T - 11 + p.id * 8, y: b[1] * T - PH }; }
  },

  step(dt) {
    const st = G.mst, ps = G.players, far = Math.max(...ps.map(p => (p.alive ? p.x : 0))) / T, { F2, F5 } = SSP; Pickups.step(); if (st.sand && !st.geyser) Pools.step();
    for (const s of st.S) if (s.mode === 'slide' || s.mode === 'rest') for (const p of ps) if (p.alive && s.mode === 'slide' && p.y + p.h > s.Y + 4 && p.y < s.Y + s.w * T - 3) { const mid = p.x + p.w / 2 < s.X + s.w * 15; if (mid && p.x + p.w > s.X) p.x = s.X - p.w; else if (!mid && p.x < s.X + s.w * T) p.x = s.X + s.w * T; }
    ps.forEach(p => { p.pose = p.pushing ? p.pushing.how : null; if (st.S.some(s => s.strain > 0.5 && Math.abs(s.X + s.w * 15 - p.x - 11) < s.w * 15 + 60)) p.mood = 'fierce'; else if (st.geyser > 1 && !st.capped) p.mood = 'scared'; else if (st.hands > 1.6 && st.up > 0.02) p.mood = 'wow'; else if (st.sand && !st.geyser && st.level - p.y < 110) p.mood = 'scared'; else if (!(st.crash > 0.6 && st.crash < 1.6)) p.mood = null; if (p.pose === 'pull') p.face = -Math.sign(p.vx || p.face) || p.face; });
    const at = [0, 32, 86, 131], nm = [['The Dig', 'Push the stone to the wall'], ['Hall of Pictures', 'Every stone has its place'], ['The Sunbeam', 'Turn the mirrors']];
    if (!st.hello) { st.hello = true; HUD.chapter(...nm[0]); } for (let i = st.part + 1; i < 3; i++) if (far > at[i] && (i > 1 || ps.some(p => p.y > 55 * T))) { st.part = i; HUD.chapter(...nm[i]); if (i === 1) { Cam.show(42 * T, 48 * T, 44 * T, 17.4 * T, 2); G.spawnPts = [{ x: 33 * T, y: F2 * T - PH }, { x: 34.4 * T, y: F2 * T - PH }]; } }
    for (const d of st.drops) { d.vy += 900 * dt; d.y += d.vy * dt; } st.drops = st.drops.filter(d => { if (d.y > F5 * T - 2 && d.y < (F5 + 3) * T) { FX.dust(d.x, F5 * T, 0, 1); return false; } return d.y < 70 * T; });
  },

  // ---------- drawing
  backdrop() { const y = Cam.on ? Cam.cy / T : 40, x = Cam.on ? Cam.cx / T : 0; Backdrop.draw(y < 24 && x > 100 ? 'w28dawn' : x < 40 && y < 50 ? 'w28dusk' : 'w28hall'); this.scene = y < 24 && x > 100 ? 'dawn' : x < 40 && y < 50 ? 'dusk' : 'hall'; return true; },
  sp(k, w, h, ox, oy, f) { return artSprite('ssp2' + k, w, h, ox, oy, f, Math.max(1.01, Cam.cfg.zoom)); },
  back() {
    const st = G.mst, { F2, F5 } = SSP, t = G.clock; Lumen.look(this.scene === 'dusk' ? { day: 1, dayCol: '#ffe6da', rays: 0.3, sunOff: false, sun: [742, 318], sunCol: '#ffb070', vignette: 0.32 } : this.scene === 'dawn' ? { day: 1, dayCol: '#fff4e6', rays: 0.5, sunOff: false, sun: [480, 372], sunCol: '#ffe2a8', vignette: 0.24 } : { day: 0.7, dayCol: '#ffe0c4', rays: 0, sunOff: true, vignette: 0.4 });
    Props.draw('back');
    // the picture's live part: the boat waits in pieces of shadow until every stone is home, then it sails
    if (Cam.see(59 * T, 58 * T, 620)) {
      const by = (F2 - 2) * T, a = st.alive ? Math.min(1, st.alive / 1.2) : 0, bx = 59 * T - 60 + (st.alive ? Math.min(210, Math.max(0, st.alive - 0.6) * 34) : 0), bob = reduceMotion ? 0 : Math.sin(t * 1.8) * 4 * a; ctx.save(); ctx.beginPath(); ctx.rect(46 * T, by - 300, 780, 300); ctx.clip();
      const sun = this.is(st, 'sun'), sy = by - 128 - 88 * a - (sun ? 8 : 0); ctx.fillStyle = sun ? 'rgba(255,214,110,0.35)' : 'rgba(40,16,30,0.35)'; circle(59 * T + 30, sy, sun ? 60 + Math.sin(t * 2) * 4 : 40); ctx.fill(); ctx.fillStyle = sun ? '#ffcf4a' : '#6a4238'; circle(59 * T + 30, sy, 36); ctx.fill(); if (sun) { ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 5; for (let i = 0; i < 14; i++) { const q = i * 0.4488 + t * 0.4; ctx.beginPath(); ctx.moveTo(59 * T + 30 + Math.cos(q) * 44, sy + Math.sin(q) * 44); ctx.lineTo(59 * T + 30 + Math.cos(q) * 62, sy + Math.sin(q) * 62); ctx.stroke(); } Lumen.lamp(59 * T + 30, sy, 330, '#ffc45a', 0.9); }
      ctx.globalAlpha = 0.45 + 0.55 * a; ctx.save(); ctx.translate(bx, by - 44 + bob); ctx.rotate(bob * 0.006); blitSprite(this.sp('boat', 270, 140, 130, 112, SSPart.boat), 0, 0); ctx.restore(); ctx.globalAlpha = 1;
      const bird = this.is(st, 'bird'), eye = this.is(st, 'eye'); for (let i = 0; i < (bird ? 4 : 1); i++) { const X = 51 * T + i * 26 + (bird ? a * ((t * 40 + i * 60) % 560) : 0), Y = by - 210 + i * 17 + Math.sin(t * 2 + i) * 6, f = bird ? Math.sin(t * 9 + i) * 13 : 5; ctx.strokeStyle = bird ? '#fff2d8' : '#6a4238'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X - 20, Y - f); ctx.quadraticCurveTo(X - 8, Y - f * 0.2 - 4, X, Y); ctx.quadraticCurveTo(X + 8, Y - f * 0.2 - 4, X + 20, Y - f); ctx.stroke(); }
      const ex = 67.4 * T, ey = by - 236, op = eye ? (Math.sin(t * 0.9) > 0.97 ? 0.1 : 1) : 0.15; ctx.fillStyle = eye ? '#fff6dc' : '#6a4238'; ctx.beginPath(); ctx.ellipse(ex, ey, 42, 21 * op + 1, 0, 0, 6.3); ctx.fill(); if (eye) { ctx.save(); ctx.clip(); const p = G.players[0]; ctx.fillStyle = '#2f8f96'; circle(ex + clamp((p.x - ex) * 0.05, -16, 16), ey + 5, 15); ctx.fill(); ctx.fillStyle = '#1a1020'; circle(ex + clamp((p.x - ex) * 0.05, -16, 16), ey + 5, 7); ctx.fill(); ctx.restore(); Lumen.lamp(ex, ey, 170, '#8fe8dc', 0.6); } ctx.strokeStyle = '#4a2018'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(ex, ey, 42, 21, 0, 0, 6.3); ctx.stroke(); ctx.beginPath(); ctx.moveTo(ex - 52, ey - 24); ctx.quadraticCurveTo(ex, ey - 54, ex + 52, ey - 24); ctx.moveTo(ex - 12, ey + 22); ctx.lineTo(ex - 18, ey + 48); ctx.moveTo(ex + 14, ey + 21); ctx.quadraticCurveTo(ex + 26, ey + 56, ex + 50, ey + 38); ctx.stroke();
      if (a > 0) for (let i = 0; i < 9; i++) { const u = (t * 0.5 + i / 9) % 1; ctx.fillStyle = `rgba(220,255,250,${0.5 * (1 - u) * a})`; ctx.beginPath(); ctx.ellipse(bx - 100 - u * 90, by - 36 + (i % 3) * 7, 14 * (1 - u) + 3, 2.4, 0, 0, 6.3); ctx.fill(); }
      ctx.restore();
    }
    this.pharaoh(st);
    for (const [x, y] of [[39.6, F2 - 6.6], [45.2, F2 - 6.6], [73, F2 - 6.6], [78.6, F2 - 6.6], [132.6, F2 - 8.2], [156.4, F2 - 11.2], [133, F2 - 19.2], [155, F2 - 17.2], [137, SSP.F4 - 2.6], [149, SSP.F4 - 2.6], [134.8, F5 - 6.8], [143.2, F5 - 6.8], [161.8, F5 - 6.8], [170.2, F5 - 6.8]]) if (Cam.see(x * T, y * T, 170)) P28.flame(x * T, y * T, 1.05, x, 190, 0.95);
  },
  pharaoh(st) {
    const { F5 } = SSP, X = SSP.face.x, Y = SSP.face.y, t = G.clock; if (!Cam.see(X, Y - 200, 460)) return;
    const near = G.players.find(p => p.alive) || G.players[0], gx = clamp((near.x - X) * 0.03, -11, 11), gy = clamp((near.y - Y + 240) * 0.03, -4, 7);
    [-1, 1].forEach((s, i) => {
      const k = st.face[i], ex = X + s * 50, ey = Y - 240, bl = k >= 1 && Math.sin(t * 0.7 + 0.4) > 0.985 ? 0.1 : k; ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, 32, 19, 0, 0, 6.3); ctx.clip(); ctx.fillStyle = '#4a2a20'; ctx.fillRect(ex - 40, ey - 30, 80, 60);
      if (k > 0) { ctx.fillStyle = '#fff6dc'; ctx.beginPath(); ctx.ellipse(ex, ey, 32, 19 * bl, 0, 0, 6.3); ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = i ? '#3f8fd8' : '#f0912c'; circle(ex + gx, ey + gy, 14); ctx.fill(); ctx.fillStyle = '#1a1020'; circle(ex + gx, ey + gy, 7); ctx.fill(); ctx.fillStyle = '#fff'; circle(ex + gx + 4, ey + gy - 5, 3); ctx.fill(); ctx.restore(); Lumen.lamp(ex, ey, 230, i ? '#8fc4ff' : '#ffc45a', 0.75 * k); }
      ctx.restore();
    });
    // the mouth: a stern line, then a smile
    const m = st.face[0] * st.face[1]; ctx.strokeStyle = '#4a2418'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X - 36, Y - 122 - m * 6); ctx.quadraticCurveTo(X, Y - 124 + m * 26, X + 36, Y - 122 - m * 6); ctx.stroke(); ctx.strokeStyle = '#e8a878'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X - 30, Y - 116 - m * 5); ctx.quadraticCurveTo(X, Y - 118 + m * 26, X + 30, Y - 116 - m * 5); ctx.stroke();
  },
  draw() {
    const st = G.mst, L = G.level, { F2, F4, F5, ROOF } = SSP, t = G.clock;
    // places for the stones
    for (const h of SSP.homes) if (h.sink) { const s = st.S.find(q => q.id === h.id); if (Cam.see((h.x + 1) * T, h.y * T, 200) && !(s.mode === 'sink')) { blitSprite(this.sp('slot' + s.w + s.g, s.w * T + 16, s.w * T + 16, 8, 6, c => SSPart.slot(c, s.w, s.g)), h.x * T, h.y * T); const k = 0.4 + 0.25 * Math.sin(t * 3 + h.x); ctx.fillStyle = `rgba(255,205,110,${k * 0.3})`; ctx.fillRect(h.x * T, h.y * T - 44, s.w * T, 44); Lumen.lamp((h.x + s.w / 2) * T, h.y * T - 6, 90, '#ffc45a', 0.4 + k * 0.4); } }
    for (const h of SSP.homes) if (!h.sink) { const s = st.S.find(q => q.id === h.id); if (!s.home && Cam.see((h.x + 1) * T, h.y * T, 200)) { const w = s.w * T, x = h.x * T, y = h.y * T, k = 0.5 + 0.35 * Math.sin(t * 3 + h.x); ctx.strokeStyle = `rgba(255,214,120,${k})`; ctx.lineWidth = 2.6; ctx.setLineDash([9, 7]); ctx.lineDashOffset = -t * 12; rr(x + 3, y - w + 3, w - 6, w - 5, 5); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = `rgba(255,214,120,${k * 0.12})`; ctx.fill(); ctx.fillStyle = '#e9b949'; rr(x, y - 2, w, 4, 2); ctx.fill(); } }
    if (st.crash < 0.7 && Cam.see(26 * T, SSP.L * T, 300)) { const j = st.crash ? (Math.random() - 0.5) * 5 * st.crash : 0; blitSprite(this.sp('crk', 304, 64, 2, 2, c => SSPart.cracked(c, 300)), 21 * T + j, SSP.L * T + Math.abs(j)); }
    if (st.capped) blitSprite(this.sp('cap', 184, 94, 2, 2, c => { Brush.stones(c, 0, 0, 180, 90, '#d9ab6c', 14, { moss: 0, row: 30 }); c.fillStyle = '#f0cf96'; c.fillRect(0, 0, 180, 5); }), 140 * T, F5 * T);
    Props.draw('mid');
    // the two great doors slide up into the wall
    for (const [k, x, row, n, e] of [['W', 84, F2 - 14, 14, 0], ['V', 125, F2 - 10, 10, 1]]) if (st.open[k] < 1 && Cam.see((x + 1) * T, (row + n / 2) * T, 330)) {
      ctx.save(); ctx.beginPath(); ctx.rect(x * T - 2, row * T, 64, n * T); ctx.clip(); ctx.translate(x * T + (st.open[k] > 0 ? (Math.random() - 0.5) * 1.6 : 0), row * T - st.open[k] * n * T); blitSprite(this.sp('door' + k, 64, n * T + 4, 2, 2, c => SSPart.eyeDoor(c, n * T, !!e)), 0, 0);
      if (e) { const ey = n * T - 46, o = st.eyeT; ctx.fillStyle = '#2a1420'; ctx.beginPath(); ctx.ellipse(30, ey, 26, 17, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = mixCol('#6a4a3a', '#fff2b8', o); ctx.beginPath(); ctx.ellipse(30, ey, 23, 3 + 11.5 * o, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = o > 0.1 ? '#e8862c' : '#3a2430'; circle(28 - o * 6, ey, 3 + 5 * o); ctx.fill(); ctx.strokeStyle = '#e9b949'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(30, ey, 26, 17, 0, 0, 6.3); ctx.stroke(); if (o > 0) Lumen.lamp(30, ey, 200 * o, '#ffd27a', 1.1 * o); }
      ctx.restore();
    }
    if (st.shut) { ctx.save(); ctx.beginPath(); ctx.rect(129 * T, (F2 - 10) * T, 60, 300); ctx.clip(); blitSprite(this.sp('doorS', 64, 304, 2, 2, c => SSPart.eyeDoor(c, 300, false)), 129 * T, (F2 - 10) * T - 300 * (1 - st.shut)); ctx.restore(); }
    this.drawBeam(st);
    // stones
    for (const s of st.S) {
      if (s.mode === 'gone' || !Cam.see(s.X + 45, s.Y + 45, 140)) continue; const w = s.w * T, j = s.strain > 0 && s.mode === 'rest' ? Math.sin(t * 60) * 0.9 * s.strain : 0, y = s.Y + (s.mode === 'sink' ? s.sink * s.sink * w : 0);
      if (s.mode !== 'sink' && s.mode !== 'fall') { ctx.fillStyle = 'rgba(30,12,20,0.3)'; ctx.beginPath(); ctx.ellipse(s.X + w / 2, s.Y + w, w * 0.54, 4, 0, 0, 6.3); ctx.fill(); }
      blitSprite(this.sp('st' + s.w + s.g, w + 2, w + 2, 1, 1, c => SSPart.stone(c, s.w, s.g, false)), s.X + j, y); if (s.lit > 0) { ctx.globalAlpha = s.lit; blitSprite(this.sp('sl' + s.w + s.g, w + 2, w + 2, 1, 1, c => SSPart.stone(c, s.w, s.g, true)), s.X + j, y); ctx.globalAlpha = 1; Lumen.lamp(s.X + w / 2, y + w / 2, w * 2.4, '#ffc45a', 0.55 * s.lit); }
    }
    // the pillar that falls
    if (Cam.see(143 * T, 48 * T, 520)) { const a = -Math.PI / 2 * st.tip; ctx.save(); ctx.translate(st.tip ? 143 * T : 144 * T, (F2 - 10) * T); if (st.tip) { ctx.rotate(a); ctx.translate(30, 0); } blitSprite(this.sp('pil', 90, 372, 45, 366, SSPart.pillar), 0, 0); ctx.restore(); }
    this.drawSand(st); Pickups.draw();
    for (const d of st.drops) { ctx.fillStyle = '#8a5a38'; ctx.beginPath(); for (let i = 0; i < 5; i++) ctx.lineTo(d.x + Math.cos(d.a + i * 1.257) * d.r, d.y + Math.sin(d.a + i * 1.257) * d.r); ctx.closePath(); ctx.fill(); }
    // the giant's arm and hand
    if (st.hands > 0 && Cam.see(SSP.face.x, st.hand.y, 700)) { const x = SSP.face.x, y = st.hand.y; ctx.save(); ctx.beginPath(); ctx.rect(x - 160, 0, 320, F5 * T + 1); ctx.clip(); const arm = this.sp('arm', 64, 102, 32, 1, SSPart.arm); for (let yy = y + 50; yy < F5 * T; yy += 99) blitSprite(arm, x, yy); blitSprite(this.sp('hand', 200, 92, 100, 28, SSPart.hand), x, y); ctx.restore(); }
  },
  drawBeam(st) {
    if (!Cam.see(108 * T, 54 * T, 900) || st.beam.length < 2) return; const pts = st.beam, t = G.clock; ctx.save(); ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
    for (const [w, a] of [[30, 0.1], [18, 0.2], [9, 0.5], [4, 0.9]]) { ctx.strokeStyle = `rgba(255,${w > 9 ? 214 : 244},${w > 9 ? 130 : 200},${a * (0.92 + 0.08 * Math.sin(t * 7))})`; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.stroke(); }
    // dust drifting in the light, and the light it throws
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], len = Math.hypot(x1 - x0, y1 - y0); for (let k = 0; k < len / 16; k++) { const h = hash(k, i * 7), u = ((h % 100) / 100 + t * 0.02 * (1 + h % 3)) % 1, o = ((h >>> 8) % 20 - 10) + Math.sin(t + k) * 3; ctx.fillStyle = `rgba(255,250,220,${0.35 + 0.3 * Math.sin(t * 2 + k)})`; circle(x0 + (x1 - x0) * u + (y1 !== y0 ? o : 0), y0 + (y1 - y0) * u + (y1 === y0 ? o : 0), 1.3); ctx.fill(); } for (let d = 40; d < len; d += 130) Lumen.lamp(x0 + (x1 - x0) * d / len, y0 + (y1 - y0) * d / len, 120, '#ffe0a0', 0.5); }
    const [ex, ey] = pts[pts.length - 1]; ctx.fillStyle = 'rgba(255,240,190,0.6)'; circle(ex, ey, 9 + Math.sin(t * 12) * 2); ctx.fill(); Lumen.lamp(ex, ey, 130, '#ffe6a8', 0.9); ctx.restore();
  },
  drawSand(st) {
    if (!st.sand) return; const { F2, F4, F5 } = SSP, t = G.clock, top = st.level;
    // four streams from the walls
    if (!st.geyser) for (const [x, y] of [[134.4, F4 + 1], [139.7, F4 + 1], [147, F4 + 1], [154.6, F4 + 1]]) { const X = x * T, y0 = y * T; if (y0 > top || !Cam.see(X, Math.min(top, Cam.y + 300), 900)) continue; const g = ctx.createLinearGradient(X - 10, 0, X + 10, 0); g.addColorStop(0, 'rgba(200,140,76,0.75)'); g.addColorStop(0.6, 'rgba(255,224,160,0.9)'); g.addColorStop(1, 'rgba(214,156,90,0.75)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X - 5, y0); ctx.lineTo(X + 5, y0); ctx.lineTo(X + 11 + Math.sin(t * 9) * 1.5, top); ctx.lineTo(X - 11, top); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,246,214,0.7)'; for (let k = 0; k < 12; k++) { const u = (t * 1.7 + k / 12) % 1; ctx.fillRect(X - 7 + (k * 7) % 14, y0 + (top - y0) * u, 1.8, 13); } ctx.fillStyle = 'rgba(248,214,150,0.55)'; ctx.beginPath(); ctx.ellipse(X, top, 34 + Math.sin(t * 8) * 3, 10, 0, Math.PI, 0); ctx.fill(); }
    Pools.draw();
    if (st.spout > 0 && st.geyser > 1) { const X = 143 * T, y0 = 45 * T, y1 = (F5 - 3) * T, a = Math.min(1, st.spout * 1.6), g = ctx.createLinearGradient(X - 80, 0, X + 80, 0); g.addColorStop(0, `rgba(200,140,76,0)`); g.addColorStop(0.3, `rgba(240,196,124,${0.85 * a})`); g.addColorStop(0.6, `rgba(255,236,186,${0.95 * a})`); g.addColorStop(1, 'rgba(214,156,90,0)'); ctx.fillStyle = g; ctx.fillRect(X - 84, y1, 168, y0 - y1); ctx.fillStyle = `rgba(255,248,220,${0.8 * a})`; for (let k = 0; k < 50; k++) { const u = (t * 2.4 + k * 0.137) % 1; ctx.fillRect(X - 60 + (k * 37) % 120, y0 + (y1 - y0) * u, 2.4, 22); } if (Math.random() < 0.6) FX.smoke(X + (Math.random() - 0.5) * 120, y1, 1, 'rgba(255,226,170,0.8)', 16); }
  },
  drawTop() {
    const st = G.mst; // stones that sink go behind the floor's lip; the giant's fingers in front of the riders
    if (st.hands > 1.2) { const x = SSP.face.x, y = st.hand.y; ctx.fillStyle = '#b98650'; ctx.strokeStyle = '#4a2418'; ctx.lineWidth = 2.4; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.ellipse(x + s * (62 - i * 17), y + 1, 8, 9, 0, 0, 6.3); ctx.fill(); ctx.stroke(); } }
  },
  hud() {
    const st = G.mst, ps = G.players, L = G.level; HUD.count(0, c => { c.scale(1.05, 1.05); PICKUP_ART.scarab(c, 0); }, Pickups.got, Pickups.total); if (G.mode !== 'play') return;
    // a heavy stone and only one at it: call the other
    for (const s of st.S) if (s.strain > 0.6 && s.need > 1) { const near = ps.filter(p => p.alive).sort((a, b) => Math.abs(a.x - s.X - s.w * 15) - Math.abs(b.x - s.X - s.w * 15)); if (near[1]) HUD.prompt(near[1].id, s.want > 0 ? 'right' : 'left', 'Push too!'); HUD.point(s.X + s.w * 15, s.Y, { id: near[1] ? near[1].id : 0 }); }
    if (st.hands > 1.6 && st.up < 0.02) ps.forEach(p => { if (p.alive && !st.hand.on[p.id]) HUD.point(SSP.face.x, st.hand.y - 6, { id: p.id }); });
    if (G.time < 14 && st.S[0].tx === 9 && ps[0].alive) HUD.point(10 * T, 44 * T, {});
  },
  test: { SSP },
};
