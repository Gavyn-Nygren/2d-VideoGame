/* Pip & Bo - 21-3 Cloud Bridge Builder (rebuilt Dec 2026; mode 'cloudbridge'): you can't stand on your own clouds, only on
   your friend's. ACTION puffs a cloud for your FRIEND: in front of their feet when they stand, under their feet when they are
   in the air, a step up when there is a wall (spot()). It melts after a few seconds. Three puffs, they fill up again.
   1 Breakfast Isles   a pelican sits on the rope bridge and snaps it; from here on you build the way for each other.
   2 The Rain Tower    storm clouds are bouncy: juggle your friend up the shaft to ring the storm bell. The bell calls a warm
                       wind that carries both of you to the top.
   3 Frost Drift       clouds freeze: long and slippery, and gusts push them (and you) about.
   4 The Sky Whale     she carries you over the cloud sea and dives twice: up on each other's clouds until she is back.
   5 The Old Causeway  the evening sun melts it behind you; the gaps are yours. A fall takes both back to its start.
   Big map + moving camera; pads, whale, causeway are Movers (js/stage.js, `only`). Shared with the brain: spot, edge, reach, need. */
'use strict';

const CB = {
  tower: { x0: 84 * T, x1: 97 * T, floor: 46 * T, bell: [90.5 * T, 7 * T], ledges: [[84, 87, 38], [93, 96, 30], [84, 87, 22], [93, 98, 16]] },
  whale: { x0: 171 * T, x1: 263 * T - 460, y: 20 * T + 8, w: 450, dives: [0.2, 0.6] },
  way: { x: 272 * T, y: 20 * T, bits: [[4, 0], [2], [3, -30], [2], [4, -75], [3], [3, -30, 1], [2], [3, -60], [2], [2, -20], [3], [2, -50]], ck: [265 * T, 262 * T] },
  kinds: { soft: { w: 96, life: 6 }, storm: { w: 92, life: 5 }, ice: { w: 126, life: 8.5 }, sun: { w: 96, life: 2.6 } },
  jumpUp: 95,
  seaY: x => (x < 99 * T ? 55.6 * T : 28.6 * T),
};
CB.way.end = CB.way.x + CB.way.bits.reduce((a, b) => a + b[0], 0) * 90;   // 272 + 105 = column 377
CB.home = 378;                                                            // the castle isle's first column
const CB_ISLES = [ // [x, y, w (tiles), look, depth px, options]
  [0, 48, 16, 'meadow', 240], [28, 47, 10, 'meadow', 170], [46, 41, 13, 'meadow', 210, { crystal: '#ffd0f0' }], [76, 46, 31, 'storm', 330, { crystal: '#b9c4ff' }],
  [99, 16, 10, 'frost', 200], [118, 19, 9, 'frost', 170, { crystal: '#c9f4ff' }], [137, 15, 6, 'frost', 150], [154, 20, 17, 'frost', 250, { crystal: '#c9f4ff' }],
  [263, 20, 9, 'dusk', 190], [CB.home, 18, 28, 'dusk', 300, { crystal: '#ffd6a0' }],
];
const CB_LAND = Land.make(406, 62, m => {
  for (const [x, y, w] of CB_ISLES) m.fill(x, y, w, 2, '%');
  m.put(4, 47, '1'); m.put(6, 47, '2');
  // the tower: walls, a doorway at the foot, a window door at the top, planks to rest on
  m.fill(82, 0, 2, 42, '%'); m.fill(97, 0, 2, 46, '%'); m.clear(97, 12, 2, 4); m.fill(97, 12, 2, 4, 'Z');
  for (const [a, b, y] of CB.tower.ledges) m.fill(a, y, Math.min(b, 96) - a + 1, 1, '=');
  m.put(CB.home + 16, 17, 'E');
});
(() => {
  const LV = LEVELS.find(l => l.name === 'Cloud Bridge Builder');
  for (const k of ['map', 'rooms', 'jobs', 'jobOf', 'jobSwap', 'ownStep', 'ownHUD', 'noFalls', 'roomWord', 'signs', 'howTo', 'legend', 'noTime']) delete LV[k];
  Object.assign(LV, CB_LAND, {
    mode: 'cloudbridge', drawn: true, big: true, respawn: 'safe', passPartners: true, recordName: 'Cloud Bridge Builder 2', ownArt: 'Z',
    cam: { zoom: 1.32, min: 0.8, look: 110, pad: [180, 120], y: 0.62 },
    act: { label: 'puff' },
    legend: ['<b>Pip</b> <kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>F</kbd> puff a cloud for Bo', '<b>Bo</b> <kbd>←</kbd><kbd>→</kbd> run <kbd>↑</kbd> jump <kbd>/</kbd> puff a cloud for Pip'],
    howTo: ['Your clouds only hold your friend. Theirs hold you.', 'A cloud lands in front of your friend’s feet, or right under them when they jump.'],
    tip: 'Build the way for each other, one cloud at a time. They melt, so keep moving!',
    switches: { Z: { plate: 'j', type: 'gate' } },
    signs: [
      { x: 12.6 * T, y: 48 * T, text: 'Your clouds hold\nonly your friend', post: true },
      { x: 34.6 * T, y: 47 * T, text: 'Jump, and the cloud\ncomes under you', post: true },
      { x: 79.2 * T, y: 46 * T, text: 'Storm clouds\nbounce!', post: true },
      { x: 268 * T, y: 20 * T, text: 'It melts. Run!', post: true },
    ],
  });
})();

Object.assign(Sfx.extra, {
  cbPuff() { this.noise(0.16, { f: 700, to: 1900, vol: 0.07 }); this.tone(330, 0.1, 'sine', 0.045, 520); },
  cbPad() { this.noise(0.12, { f: 900, to: 400, vol: 0.05 }); this.tone(520, 0.1, 'triangle', 0.045, 780); },
  cbMelt() { this.noise(0.2, { f: 2600, to: 900, vol: 0.02 }); },
  cbBoing() { this.tone(180, 0.22, 'triangle', 0.1, 540); this.tone(90, 0.12, 'sine', 0.07, 150); },
  cbSnap() { this.noise(0.1, { f: 2400, to: 500, vol: 0.12 }); this.tone(150, 0.1, 'square', 0.05, 60); },
  cbBell() { for (const [f, v, d] of [[196, 0.13, 2.4], [392, 0.07, 1.8], [497, 0.05, 1.4], [790, 0.035, 0.9]]) this.tone(f, d, 'sine', v); this.noise(0.05, { f: 3000, to: 1500, vol: 0.08 }); },
  cbWhale() { this.tone(120, 0.9, 'sine', 0.12, 210); this.tone(240, 0.7, 'sine', 0.05, 380, 0.35); this.tone(180, 0.9, 'sine', 0.08, 90, 0.8); },
  cbGust() { this.noise(1.1, { f: 420, to: 1000, vol: 0.07 }); },
  cbThunder() { this.noise(0.9, { f: 240, to: 60, vol: 0.14 }); this.tone(52, 0.8, 'sawtooth', 0.04, 32); },
  cbHonk() { this.tone(420, 0.09, 'sawtooth', 0.04, 330); this.tone(390, 0.12, 'sawtooth', 0.04, 300, 0.12); },
});

/* ---------- paintings ---------- */
SkyVista.sets.breakfast = [
  { par: 0.03, up: 0.05, w: 1.7, paint(c, w, h, R, p) { const pal = { lite: '#ffffff', mid: '#e2ecfa', dark: '#a9c0e4' }; for (const [u, W0, H0, s] of [[0.1, 300, 250, 3], [0.34, 210, 150, 5], [0.58, 380, 330, 8], [0.84, 250, 190, 11]]) p(u * w, 260, X => SkyArt.tower(c, X, 470, W0, H0, pal, s)); SkyArt.sea(c, w, h, 452, 170, pal, 4, p); } },
  { par: 0.08, up: 0.12, w: 1.8, paint(c, w, h, R, p) {
    for (const [u, y, s, k] of [[0.07, 300, 150, 1], [0.26, 236, 96, 2], [0.42, 330, 200, 3], [0.63, 262, 120, 4], [0.86, 300, 170, 5]]) p(u * w, 130, X => { c.save(); c.translate(X - s / 2, y); const q = 0.6; c.scale(q, q); SkyArt.isle(c, s / q, { seed: k + 20, depth: s * 0.72, cols: { grass: '#a5dcae', grass2: '#6fb79a', rock: '#a9b4e0', rock2: '#8b95cc', deep: '#6d78b8', soil: '#a39ab8' }, fl: 90 }); c.restore();
      if (k % 2) { SkyArt.temple(c, X, y, s * 0.42, { wall: '#eef1fb', roof: '#dcb887' }); for (const d of [-0.34, 0.33]) Brush.tree(c, X + d * s, y, s * 0.24, { leaf: '#83c3a4', trunk: '#7f8aa8' }, k, 'pine'); } else for (const d of [-0.25, 0, 0.27]) Brush.tree(c, X + d * s, y, s * 0.34, { leaf: '#86c8a0', trunk: '#7f8aa8' }, k + d * 9, 'oak');
      SkyArt.fall(c, 0.4, 9, 90, '#eefaff'); }); } },
  { par: 0.14, up: 0.2, w: 1.7, drift: 3, paint(c, w, h, R, p) { SkyArt.sea(c, w, h, 478, 230, { lite: '#ffffff', mid: '#e6eefb', dark: '#b1c4e8' }, 9, p); } },
  { par: 0.24, up: 0.3, w: 2.1, paint(c, w, h, R, p) {
    for (const [u, y, s, k] of [[0.09, 352, 250, 1], [0.33, 300, 160, 2], [0.56, 384, 310, 3], [0.82, 330, 210, 4]]) p(u * w, 190, X => { c.save(); c.translate(X - s / 2, y); const q = 0.8; c.scale(q, q); SkyArt.isle(c, s / q, { seed: k + 40, depth: s * 0.62, crystal: k === 2 ? '#e7c2ff' : null, cols: { grass: '#93d978', grass2: '#4fa368', rock: '#a79fd6', rock2: '#7f76b8', deep: '#564c94' }, fl: 60 }); c.restore();
      if (k === 1) { Brush.windmill(c, X - 40, y + 2, 118, {}, 0.5); Brush.house(c, X + 52, y + 2, 44, { roof: '#5f86c8' }, 3); } else if (k === 3) { Brush.house(c, X - 84, y + 2, 50, { roof: '#d9674a' }, 4); Brush.house(c, X - 26, y + 2, 40, { roof: '#e8a53d' }, 6); Brush.tower(c, X + 48, y + 2, 116, { wall: '#efe2d6', roof: '#7a5fb0' }, 2); Brush.tree(c, X + 108, y + 2, 84, { leaf: '#63b45a' }, 8, 'oak'); } else { Brush.tree(c, X - s * 0.2, y + 2, 92, { leaf: k === 2 ? '#ff9fc0' : '#63b45a' }, k, k === 2 ? 'blossom' : 'oak'); Brush.tree(c, X + s * 0.24, y + 2, 66, { leaf: '#4f9f5a' }, k + 3, 'pine'); } });
    SkyArt.balloon(c, w * 0.215, 190, 84, '#e2574c', '#fff0d0'); SkyArt.balloon(c, w * 0.695, 150, 62, '#3fa9b8', '#ffe08a');
  } },
  { par: 0.4, up: 0.45, w: 1.9, drift: 7, paint(c, w, h, R, p) { SkyArt.sea(c, w, h, 520, 300, { lite: '#ffffff', mid: '#edf3fd', dark: '#bccdee' }, 14, p); } },
];
const CB_LOOKS = {
  dawn: { sky: ['#3585e0', '#86c9f4', '#ffeccb', '#ffd8a4'], sun: [716, 128, 34, '#ffdf8c'], haze: '#fbe6d6', fog: 0.34, shade: ['#ffe2b0', 0.04], stars: 0 },
  storm: { sky: ['#232c4e', '#404e7a', '#7584ae', '#9aa2c4'], sun: null, haze: '#66749c', fog: 0.55, shade: ['#26305a', 0.56], stars: 0 },
  frost: { sky: ['#1b2b78', '#3a57ae', '#7a8fd4', '#b9b4e6'], sun: [236, 116, 26, '#e9efff'], haze: '#7f93d6', fog: 0.26, shade: ['#3f58b4', 0.42], stars: 0.25 },
  gold: { sky: ['#2f74cc', '#82c1ee', '#ffe9b4', '#ffc584'], sun: [742, 206, 42, '#ffd077'], haze: '#ffcf9e', fog: 0.3, shade: ['#f7a868', 0.2], stars: 0 },
  dusk: { sky: ['#33256f', '#a04a8e', '#ff8a5e', '#ffd07c'], sun: [286, 318, 60, '#ffae45'], haze: '#ff9a70', fog: 0.6, shade: ['#84367c', 0.36], stars: 0.35 },
};
const CB_LUMEN = {
  dawn: { day: 1, dayCol: '#fff6ea', sun: [716, 128], sunCol: '#ffe9b8', rays: 0.3, mist: 0.06, mistCol: '#fff4e4', hazeCol: '#ffe9cb', shadowTint: '#3a3a78', vignette: 0.24, caustics: 0 },
  storm: { day: 0.8, dayCol: '#c9d3f2', sun: [480, -60], sunCol: '#9fb0e0', rays: 0.05, mist: 0.3, mistCol: '#8d9cc8', hazeCol: '#66749c', shadowTint: '#141b40', vignette: 0.42, caustics: 0 },
  frost: { day: 0.94, dayCol: '#dfe8ff', sun: [236, 116], sunCol: '#dfe8ff', rays: 0.16, mist: 0.03, mistCol: '#b4c2f0', hazeCol: '#7f93d6', shadowTint: '#16256a', vignette: 0.34, caustics: 0 },
  gold: { day: 1, dayCol: '#fff0d8', sun: [742, 206], sunCol: '#ffdc94', rays: 0.36, mist: 0.08, mistCol: '#ffe9c4', hazeCol: '#ffdca6', shadowTint: '#4a3370', vignette: 0.26, caustics: 0 },
  dusk: { day: 0.92, dayCol: '#ffd6c4', sun: [286, 318], sunCol: '#ff9a55', rays: 0.5, mist: 0.2, mistCol: '#ff9f86', hazeCol: '#ff9a70', shadowTint: '#3a1650', vignette: 0.36, caustics: 0 },
};
const CBart = {
  // the level's own cloud floor: 640 wide, tops round 0, 330 deep; col: its shade per part
  floor(c, seed, pal) { SkyArt.sea(c, 640, 330, 6, 210, pal, seed, (x, half, fn) => Brush.wrap(640, x, half, fn)); },
  whale(c) {
    // origin: the middle of her back. She looks right
    const body = () => { c.beginPath(); c.moveTo(-318, 64); c.bezierCurveTo(-286, 30, -262, 2, -214, 0); c.lineTo(196, 0); c.bezierCurveTo(262, 4, 322, 34, 338, 86); c.bezierCurveTo(346, 122, 330, 158, 286, 178); c.bezierCurveTo(190, 214, 20, 216, -90, 186); c.bezierCurveTo(-180, 162, -258, 118, -318, 96); c.closePath(); };
    body(); let g = c.createLinearGradient(0, 0, 0, 205); g.addColorStop(0, '#5b9be0'); g.addColorStop(0.32, '#3a6fc0'); g.addColorStop(0.7, '#2b4f98'); g.addColorStop(1, '#263f80'); c.fillStyle = g; c.fill(); c.save(); body(); c.clip();
    // the pale belly and its long grooves
    c.fillStyle = '#e4ecff'; c.beginPath(); c.moveTo(352, 112); c.bezierCurveTo(262, 118, 200, 126, 120, 134); c.bezierCurveTo(20, 146, -80, 146, -190, 128); c.lineTo(-190, 260); c.lineTo(352, 260); c.closePath(); c.fill(); g = c.createLinearGradient(0, 120, 0, 212); g.addColorStop(0, 'rgba(120,150,220,0)'); g.addColorStop(1, 'rgba(70,90,170,0.65)'); c.fillStyle = g; c.fillRect(-340, 110, 700, 120);
    c.strokeStyle = 'rgba(80,110,190,0.55)'; c.lineWidth = 2.2; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(330 - i * 6, 126 + i * 11); c.bezierCurveTo(230, 134 + i * 11.5, 90, 148 + i * 9, -40 - i * 12, 146 + i * 7); c.stroke(); }
    const R = Brush.rng(12); for (let i = 0; i < 90; i++) { const x = R(-290, 320), y = R(12, 104); c.fillStyle = R() < 0.7 ? 'rgba(190,222,255,0.35)' : 'rgba(30,50,120,0.3)'; c.beginPath(); c.ellipse(x, y, R(1.5, 8), R(1.2, 4.6), R(-0.4, 0.4), 0, 6.3); c.fill(); }
    for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(255,255,255,0.10)'; c.beginPath(); c.ellipse(-180 + i * 95, 26 + (i % 2) * 8, 56, 10, 0.03, 0, 6.3); c.fill(); }
    c.fillStyle = 'rgba(255,240,205,0.3)'; c.beginPath(); c.moveTo(170, 0); c.bezierCurveTo(262, 4, 322, 34, 338, 86); c.lineTo(322, 88); c.bezierCurveTo(300, 44, 246, 18, 170, 14); c.closePath(); c.fill(); c.restore(); body(); c.strokeStyle = '#1c3470'; c.lineWidth = 2.6; c.stroke();
    // mouth, cheek, barnacles
    c.strokeStyle = '#1c3470'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(338, 106); c.bezierCurveTo(286, 118, 230, 122, 188, 104); c.stroke(); c.beginPath(); c.arc(184, 98, 7, 0.6, 3.6); c.stroke(); c.fillStyle = 'rgba(255,150,180,0.45)'; c.beginPath(); c.ellipse(214, 104, 15, 8, 0, 0, 6.3); c.fill();
    for (const [x, y, r] of [[296, 40, 5], [306, 48, 4], [288, 50, 3.4], [-250, 52, 5], [-238, 60, 4], [-262, 64, 3.6]]) { c.fillStyle = '#efe6d8'; circleOn(c, x, y, r); c.fill(); c.fillStyle = '#8a7c86'; circleOn(c, x, y, r * 0.45); c.fill(); }
    // the garden on her back
    c.fillStyle = '#4d9a4f'; c.beginPath(); c.moveTo(-232, 8); c.quadraticCurveTo(-232, -4, -218, -4); c.lineTo(206, -4); c.quadraticCurveTo(224, -3, 226, 9); for (let x = 226; x > -232; x -= 11) c.quadraticCurveTo(x - 3, 17 + (x * x % 9), x - 11, 11); c.closePath(); c.fill(); c.fillStyle = '#93dc66'; c.beginPath(); c.moveTo(-230, 3); c.quadraticCurveTo(-230, -5, -218, -5); c.lineTo(206, -5); c.quadraticCurveTo(222, -4, 224, 3); for (let x = 224; x > -230; x -= 12) c.quadraticCurveTo(x - 4, 9, x - 12, 4); c.closePath(); c.fill();
    Brush.grass(c, -216, 204, () => -2, 9, ['#4d9a4f', '#93dc66', '#c4f08c'], 5); Brush.flowers(c, -210, 200, () => -2, ['#fff6cf', '#ffd447', '#ff9fb8', '#ffffff'], 8, 30);
  },
  whaleTop(c) { // what stands on her: a hut, trees, a lamp, a bench
    Brush.tree(c, -196, -2, 62, { leaf: '#5fae4c' }, 3, 'pine'); Brush.tree(c, -96, -2, 74, { leaf: '#ff9fc0' }, 5, 'blossom'); Brush.house(c, -148, -2, 48, { wall: '#f6e6c8', roof: '#d9674a' }, 4); Brush.bush(c, -66, -1, 20, { leaf: '#57a94f', berry: '#ff8fb0' }, 3); Brush.lamp(c, 24, -2, 52, { col: '#4a4060' });
    c.fillStyle = '#8a7c86'; c.beginPath(); c.ellipse(150, -3, 25, 8, 0, 0, 6.3); c.fill(); c.fillStyle = '#c8bcc4'; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; rrOn(c, 150 + Math.cos(a) * 21 - 5, -5 + Math.sin(a) * 6 - 4, 10, 8, 3); c.fill(); } c.fillStyle = '#24305e'; c.beginPath(); c.ellipse(150, -4, 14, 4, 0, 0, 6.3); c.fill();
  },
  tail(c) { c.fillStyle = '#2f58a6'; c.strokeStyle = '#1c3470'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(26, -14); c.bezierCurveTo(-10, -18, -44, -46, -84, -52); c.bezierCurveTo(-66, -28, -62, -14, -44, 0); c.bezierCurveTo(-66, 12, -74, 34, -78, 58); c.bezierCurveTo(-42, 48, -6, 20, 26, 14); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(160,205,255,0.4)'; c.beginPath(); c.moveTo(12, -10); c.bezierCurveTo(-14, -16, -44, -40, -72, -46); c.bezierCurveTo(-52, -26, -30, -8, 12, -2); c.closePath(); c.fill(); },
  fin(c) { c.fillStyle = '#2f58a6'; c.strokeStyle = '#1c3470'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-16, 0); c.bezierCurveTo(-34, 36, -58, 70, -96, 92); c.bezierCurveTo(-52, 96, 2, 74, 26, 4); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(160,205,255,0.35)'; c.beginPath(); c.moveTo(-10, 6); c.bezierCurveTo(-26, 40, -46, 66, -78, 86); c.bezierCurveTo(-40, 74, -8, 46, 6, 6); c.closePath(); c.fill(); },
  towerBack(c) { // the shaft's far wall, 13 tiles wide, 46 rows high; origin its top left. Tall windows let the storm in
    const w = 13 * T, h = 46 * T; Brush.stones(c, 0, 0, w, h, '#5d6388', 21, { row: 24, moss: 0.5 }); const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(14,16,46,0.7)'); g.addColorStop(0.5, 'rgba(14,16,46,0.24)'); g.addColorStop(1, 'rgba(14,16,46,0.6)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (const y of [4, 13, 21, 29, 37]) { const X = w / 2, Y = y * T, a = 34, b = 120; c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(X - a, Y + b); c.lineTo(X - a, Y); c.quadraticCurveTo(X, Y - 56, X + a, Y); c.lineTo(X + a, Y + b); c.closePath(); c.fill(); c.restore(); c.strokeStyle = '#8d93b8'; c.lineWidth = 9; c.beginPath(); c.moveTo(X - a - 3, Y + b); c.lineTo(X - a - 3, Y); c.quadraticCurveTo(X, Y - 62, X + a + 3, Y); c.lineTo(X + a + 3, Y + b); c.stroke(); c.strokeStyle = 'rgba(20,22,56,0.6)'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#8d93b8'; c.fillRect(X - a - 12, Y + b - 3, a * 2 + 24, 11); c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(X - a - 12, Y + b - 3, a * 2 + 24, 2.6); c.strokeStyle = '#3a3f68'; c.lineWidth = 4; c.beginPath(); c.moveTo(X, Y - 26); c.lineTo(X, Y + b - 4); c.moveTo(X - a, Y + 44); c.lineTo(X + a, Y + 44); c.stroke(); }
    // old bell frescoes: a sun, a moon, clouds
    for (const [x, y, r, col] of [[70, 9.4, 26, '#c8a765'], [320, 17.6, 22, '#9fb0d8'], [66, 26, 24, '#9fb0d8'], [322, 34, 26, '#c8a765']]) { c.globalAlpha = 0.5; c.fillStyle = col; circleOn(c, x, y * T, r); c.fill(); c.strokeStyle = col; c.lineWidth = 4; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 1.2, y * T + Math.sin(a) * r * 1.2); c.lineTo(x + Math.cos(a) * r * 1.55, y * T + Math.sin(a) * r * 1.55); c.stroke(); } c.globalAlpha = 1; }
  },
  towerWall(c, rows, seed) { Brush.stones(c, 0, 0, 60, rows * T, '#7f86ab', seed, { row: 24, round: true, moss: 1.2 }); c.fillStyle = 'rgba(16,18,50,0.3)'; c.fillRect(0, 0, 9, rows * T); for (let y = 0; y < rows * T; y += 210) { c.fillStyle = '#565c86'; rrOn(c, -7, y, 74, 17, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,0.28)'; rrOn(c, -7, y, 74, 5, 2.5); c.fill(); } },
  roofBeam(c) { Brush.beam(c, -190, 0, 190, 0, 20, '#6b4630', 3); for (const s of [-1, 1]) Brush.beam(c, s * 150, 8, s * 60, 8, 10, '#5b3a28', 5); c.fillStyle = '#4a4f78'; rrOn(c, -16, -14, 32, 30, 5); c.fill(); },
  bell(c) { const g = c.createLinearGradient(-40, 0, 40, 0); g.addColorStop(0, '#7a4a18'); g.addColorStop(0.35, '#c98a2a'); g.addColorStop(0.68, '#ffe08a'); g.addColorStop(1, '#b9780f'); c.fillStyle = g; c.beginPath(); c.moveTo(-14, -78); c.bezierCurveTo(-30, -74, -26, -30, -44, -6); c.lineTo(44, -6); c.bezierCurveTo(26, -30, 30, -74, 14, -78); c.closePath(); c.fill(); c.strokeStyle = '#5b3510'; c.lineWidth = 2.4; c.stroke(); c.fillStyle = '#8a5a18'; rrOn(c, -48, -10, 96, 12, 6); c.fill(); c.fillStyle = '#ffd873'; rrOn(c, -46, -10, 92, 4, 2); c.fill(); c.strokeStyle = 'rgba(90,50,10,0.6)'; c.lineWidth = 2; for (const y of [-26, -58]) { c.beginPath(); c.moveTo(y === -26 ? -34 : -21, y); c.quadraticCurveTo(0, y + 7, y === -26 ? 34 : 21, y); c.stroke(); } c.fillStyle = '#5b3510'; rrOn(c, -9, -92, 18, 16, 5); c.fill(); },
  gate(c) { c.fillStyle = '#3f456e'; c.fillRect(-32, 0, 64, 122); for (let x = -26; x <= 26; x += 13) { c.fillStyle = '#23284c'; rrOn(c, x - 3.4, 0, 6.8, 122, 2); c.fill(); c.fillStyle = '#9aa2cc'; c.fillRect(x + 0.6, 2, 1.7, 118); } for (const y of [16, 60, 104]) { c.fillStyle = '#23284c'; rrOn(c, -33, y - 5, 66, 10, 3); c.fill(); c.fillStyle = '#9aa2cc'; c.fillRect(-32, y - 4, 64, 2.4); } },
  causeway(c) { // one 90 px piece: cloud below, marble slabs above
    Brush.cloud(c, 45, 44, 98, { lite: '#ffffff', mid: '#ffe6dc', dark: '#d59ab4' }, 9); c.fillStyle = '#b98a9c'; rrOn(c, 0, 3, 90, 15, 5); c.fill(); for (let i = 0; i < 3; i++) { const g = c.createLinearGradient(0, 0, 0, 13); g.addColorStop(0, '#fff6ea'); g.addColorStop(1, '#e6c3c2'); c.fillStyle = g; rrOn(c, 1 + i * 30, 0, 28.4, 13, 3); c.fill(); c.strokeStyle = 'rgba(150,100,120,0.45)'; c.lineWidth = 1; c.beginPath(); c.moveTo(6 + i * 30, 8); c.quadraticCurveTo(14 + i * 30, 3, 25 + i * 30, 7); c.stroke(); } c.fillStyle = '#ffc861'; c.fillRect(1, 13, 88, 2.6);
  },
  wayLamp(c) { c.fillStyle = '#c98a9a'; rrOn(c, -4, -50, 8, 50, 2); c.fill(); c.fillStyle = '#ffe9d4'; c.fillRect(-2, -50, 2.4, 48); c.fillStyle = '#c98a9a'; rrOn(c, -9, -4, 18, 5, 2); c.fill(); c.fillStyle = '#ffc861'; c.beginPath(); c.moveTo(-9, -52); c.lineTo(9, -52); c.lineTo(5, -72); c.lineTo(-5, -72); c.closePath(); c.fill(); c.fillStyle = '#fff6d8'; c.beginPath(); c.moveTo(-6, -54); c.lineTo(6, -54); c.lineTo(3, -69); c.lineTo(-3, -69); c.closePath(); c.fill(); c.fillStyle = '#8a4a6a'; c.beginPath(); c.moveTo(-9, -71); c.lineTo(9, -71); c.lineTo(0, -82); c.closePath(); c.fill(); },
  gatehouse(c) { // over the three pieces that stay (270 px). Origin: the middle of their top
    for (const s of [-1, 1]) { const x = s * 96, g = c.createLinearGradient(x - 20, 0, x + 20, 0); g.addColorStop(0, '#ffeedd'); g.addColorStop(1, '#d9a3b4'); c.fillStyle = g; c.fillRect(x - 17, -118, 34, 118); c.fillStyle = 'rgba(180,110,140,0.3)'; for (let i = 0; i < 9; i++) { rrOn(c, x - 14 + (i % 2) * 13, -110 + i * 12, 13, 6, 2); c.fill(); } c.fillStyle = '#fff2e4'; c.fillRect(x - 21, -122, 42, 7); c.fillRect(x - 21, -7, 42, 7); c.fillStyle = '#8a4f9e'; c.beginPath(); c.moveTo(x - 23, -121); c.quadraticCurveTo(x - 5, -140, x, -172); c.quadraticCurveTo(x + 5, -140, x + 23, -121); c.closePath(); c.fill(); c.fillStyle = '#c07fc4'; c.beginPath(); c.moveTo(x - 23, -121); c.quadraticCurveTo(x - 5, -140, x, -172); c.quadraticCurveTo(x - 4, -140, x - 8, -121); c.closePath(); c.fill(); c.fillStyle = '#ffc861'; circleOn(c, x, -174, 4); c.fill(); c.fillStyle = '#ffd68a'; rrOn(c, x - 5, -92, 10, 20, 5); c.fill(); }
    c.fillStyle = '#e6c3c2'; c.beginPath(); c.moveTo(-82, -78); c.quadraticCurveTo(0, -152, 82, -78); c.lineTo(82, -100); c.quadraticCurveTo(0, -176, -82, -100); c.closePath(); c.fill(); c.strokeStyle = '#fff2e4'; c.lineWidth = 4; c.beginPath(); c.moveTo(-82, -100); c.quadraticCurveTo(0, -176, 82, -100); c.stroke(); c.fillStyle = '#ffc861'; circleOn(c, 0, -128, 13); c.fill(); c.fillStyle = '#fff2c4'; circleOn(c, -2, -130, 7); c.fill();
  },
  castle(c) { // origin: the middle of the gate's foot; the gate is 60 wide and 66 high
    const wall = '#ffe4d6', wd = '#d9a3b4', roof = '#8a4f9e', rl = '#c07fc4', tw = (x, y, w, h, r, s) => {
      const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#ffeedd'); g.addColorStop(0.55, wall); g.addColorStop(1, wd); c.fillStyle = g; c.fillRect(x - w / 2, y - h, w, h); const R = Brush.rng(s); for (let i = 0; i < w * h / 420; i++) { c.fillStyle = R() < 0.5 ? 'rgba(180,110,140,0.22)' : 'rgba(255,255,255,0.4)'; rrOn(c, x - w / 2 + 3 + R(0, w - 20), y - h + R(6, h - 12), R(9, 16), 6, 2); c.fill(); }
      c.fillStyle = Brush.dark(wd, 0.1); c.fillRect(x - w / 2 - 5, y - h - 4, w + 10, 9); c.fillStyle = '#fff2e4'; c.fillRect(x - w / 2 - 5, y - h - 6, w + 10, 4); for (let i = 0; i < 5; i++) { c.fillStyle = wall; c.fillRect(x - w / 2 - 5 + i * (w + 10) / 4.6, y - h - 14, (w + 10) / 8, 9); }
      c.fillStyle = roof; c.beginPath(); c.moveTo(x - w / 2 - 8, y - h - 12); c.quadraticCurveTo(x - w * 0.12, y - h - r * 0.4, x, y - h - r); c.quadraticCurveTo(x + w * 0.12, y - h - r * 0.4, x + w / 2 + 8, y - h - 12); c.closePath(); c.fill(); c.fillStyle = rl; c.beginPath(); c.moveTo(x - w / 2 - 8, y - h - 12); c.quadraticCurveTo(x - w * 0.12, y - h - r * 0.4, x, y - h - r); c.quadraticCurveTo(x - w * 0.1, y - h - r * 0.4, x - w * 0.16, y - h - 12); c.closePath(); c.fill(); c.fillStyle = '#ffc861'; circleOn(c, x, y - h - r - 3, 4); c.fill();
      for (let yy = y - h + 26; yy < y - 60; yy += 58) { c.fillStyle = '#a8607e'; rrOn(c, x - 10, yy - 3, 20, 32, 10); c.fill(); const q = c.createLinearGradient(0, yy, 0, yy + 28); q.addColorStop(0, '#ffb35c'); q.addColorStop(1, '#fff0b8'); c.fillStyle = q; rrOn(c, x - 7, yy, 14, 26, 7); c.fill(); c.strokeStyle = '#a8607e'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, yy); c.lineTo(x, yy + 26); c.stroke(); } };
    tw(-250, 0, 74, 190, 88, 3); tw(262, 0, 84, 250, 104, 5); tw(-150, 0, 66, 300, 110, 7); tw(158, 0, 78, 360, 126, 9); c.save(); tw(0, -120, 128, 260, 150, 11); c.restore();
    Brush.stones(c, -290, -128, 580, 128, '#f0c9c6', 31, { row: 21, round: true, moss: 0 }); c.fillStyle = '#c78ba0'; c.fillRect(-296, -136, 592, 9); c.fillStyle = '#fff2e4'; c.fillRect(-296, -139, 592, 4); for (let i = 0; i < 20; i++) { c.fillStyle = '#ffe4d6'; c.fillRect(-294 + i * 30, -156, 18, 19); c.fillStyle = '#fff2e4'; c.fillRect(-294 + i * 30, -156, 18, 4); }
    // the gate
    c.fillStyle = '#a8607e'; c.beginPath(); c.moveTo(-48, 0); c.lineTo(-48, -62); c.quadraticCurveTo(0, -132, 48, -62); c.lineTo(48, 0); c.closePath(); c.fill(); c.fillStyle = '#ffc861'; c.beginPath(); c.moveTo(-43, 0); c.lineTo(-43, -60); c.quadraticCurveTo(0, -124, 43, -60); c.lineTo(43, 0); c.closePath(); c.fill(); c.fillStyle = '#5b2f56'; c.beginPath(); c.moveTo(-36, 0); c.lineTo(-36, -58); c.quadraticCurveTo(0, -112, 36, -58); c.lineTo(36, 0); c.closePath(); c.fill();
    for (const s of [-1, 1]) { c.fillStyle = s < 0 ? C.pip : C.bo; c.beginPath(); c.moveTo(s * 86 - 17, -118); c.lineTo(s * 86 + 17, -118); c.lineTo(s * 86 + 17, -44); c.lineTo(s * 86, -56); c.lineTo(s * 86 - 17, -44); c.closePath(); c.fill(); c.fillStyle = '#fff2e4'; Brush.cloud(c, s * 86, -76, 26, { lite: '#fff', mid: '#fff2e4', dark: '#ffe0d0' }, 4); }
  },
  pelican(c, t) { const f = Math.sin(t * 7) * 2; c.fillStyle = '#e8ecf6'; c.beginPath(); c.ellipse(0, -22, 34, 24, -0.1, 0, 6.3); c.fill(); c.fillStyle = '#c9d2e6'; c.beginPath(); c.ellipse(-8, -22 + f * 0.4, 24, 15, 0.2, 0, 6.3); c.fill(); c.strokeStyle = '#e8ecf6'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(24, -32); c.quadraticCurveTo(40, -46, 30, -62); c.stroke(); c.fillStyle = '#fff'; circleOn(c, 30, -66, 11); c.fill(); c.fillStyle = '#ffb03a'; c.beginPath(); c.moveTo(36, -72); c.lineTo(80, -62); c.lineTo(40, -58); c.closePath(); c.fill(); c.fillStyle = '#ff8f3a'; c.beginPath(); c.moveTo(38, -60); c.quadraticCurveTo(56, -38 + f, 78, -61); c.closePath(); c.fill(); c.fillStyle = '#2a2140'; circleOn(c, 33, -69, 2); c.fill(); c.strokeStyle = '#ff8f3a'; c.lineWidth = 4; for (const x of [-6, 8]) { c.beginPath(); c.moveTo(x, -2); c.lineTo(x, 0); c.stroke(); } },
  sheep(c, t, q) { BackLife.sheep(t, 0, 0, 1.7, q.k); },
};

MODES.cloudbridge = {
  medals: { bronze: 'Reach the Cloud Castle', goals: [{ key: 'time', gold: 165, silver: 280 }, { key: 'falls', gold: 5, silver: 15, word: 'fall' }, { key: 'stars', gold: 0.5, more: true, pct: true, word: 'the stars' }] },
  medalValues: () => ({ stars: Pickups.got / Math.max(1, Pickups.total) }),

  setup(st) {
    const wy = CB.way;
    Object.assign(st, { part: -1, puffs: [3, 3], fly: [], pads: [], vx0: [0, 0], show: [0, 0], ask: [0, 0], look: 'dawn', from: 'dawn', lt: 1, gust: { t: -3, d: 1, k: 0 }, bridge: 0, bt: 0, rung: false, bellA: 0, bellV: 0, up: 0, gate: 0, bolt: 0, boltT: 2, geese: [], way: null, front: 0, done: false });
    st.lift = Movers.add({ x: 65 * T, y: 44 * T, w: 5 * T, h: 14, kind: 'isle' });
    st.whale = Movers.add({ x: CB.whale.x0, y: CB.whale.y, w: CB.whale.w, h: 20, kind: 'whale', off: true });
    Object.assign(st.whale, { st: 'away', t: 0, dip: 320, v: 0, dive: '', dn: 0, spout: 0, blink: 3 });
    st.bits = []; let x = wy.x, y = wy.y; for (const [n, dy, rest] of wy.bits) { if (dy === undefined) { x += n * 90; continue; } for (let i = 0; i < n; i++) st.bits.push(Movers.add({ x: x + i * 90, y: y + dy, w: 90, h: 16, kind: 'way', i: st.bits.length, melt: 0, rest })); x += n * 90; } st.rest = st.bits.filter(m => m.rest); st.ck = 0;
    // stars
    const L = (n, a, b, c, d, u) => Pickups.line('star', n, a * T, b * T, c * T, d * T, u);
    L(4, 18, 47.2, 26, 46.6, 20); L(3, 39.6, 46.2, 43.6, 46.2, 0); L(2, 45, 44, 45.2, 41, 0); L(3, 48.6, 38.4, 56.4, 38.4, 0); L(3, 60.6, 40.2, 64, 40.2, 0); L(3, 71.4, 40.4, 75, 43, 20); L(2, 85.6, 36.6, 85.6, 33, 0); L(2, 94.4, 28.6, 94.4, 25, 0); L(2, 85.6, 20.6, 85.6, 17, 0);
    L(4, 110, 15.2, 117, 15.2, 0); L(4, 128, 18.2, 136, 14.4, 20); L(4, 144.4, 14.2, 153, 17, 40); L(4, 187, 15, 197, 15, 50); L(3, 206, 17.6, 212, 17.6, 60); L(4, 226, 14.6, 236, 14.6, 50); L(5, 275, 18.4, 292, 17.2, 0); L(5, 300, 15.6, 322, 17, 0); L(5, 336, 16.6, 356, 16.4, 0); L(4, 362, 17, 374, 16, 30);
    // the islands and what stands on them
    const P = (l, x, y, box, key, f, o) => Props.add(l, x * T, y * T, box, key, f, o);
    CB_ISLES.forEach(([x, y, w, pal, d, o], i) => P('mid', x, y, [-16, -26, w * T + 16, d + 90], 'cbIsle' + i, c => SkyArt.isle(c, w * T, Object.assign({ seed: i + 1, pal, depth: d }, o))));
    const G1 = { leaf: '#5fa84a' }, G2 = { leaf: '#7fbf4e' }, F = { leaf: '#dff0ff', trunk: '#6d7fa8' }, D = { leaf: '#d98a5c', trunk: '#6b3f4a' }, bl = { leaf: '#ff9fc0' }, S = { leaf: '#5d8a80', trunk: '#4a4a62' };
    const tr = (x, y, s, k, sd, p, l = 'back') => P(l, x, y + 0.08, [-s * 0.6, -s * 1.1, s * 0.6, 8], 'tree' + k + sd + s + p.leaf, c => Brush.tree(c, 0, 0, s, p, sd, k), { sway: s > 90 ? 1 : 0.6 }), bu = (x, y, s, sd, p) => P('back', x, y + 0.08, [-s * 1.4, -s * 1.5, s * 1.4, 8], 'bush' + s + sd + p.leaf, c => Brush.bush(c, 0, 0, s, p, sd)), rk = (x, y, s, sd, p = {}) => P('back', x, y + 0.08, [-s * 1.4, -s * 1.4, s * 1.4, 8], 'rock' + s + sd + (p.mid || ''), c => Brush.rock(c, 0, 0, s, p, sd));
    P('back', 3.6, 48, [-90, -160, 90, 10], 'cbHome', c => Brush.house(c, 0, 0, 108, { wall: '#fbeed6', roof: '#5f86c8' }, 4)); tr(8.4, 48, 150, 'blossom', 4, bl); tr(0.7, 48, 120, 'poplar', 2, G1); bu(6.6, 48, 24, 3, G1); bu(15.2, 48, 22, 5, G2);
    tr(30, 47, 170, 'oak', 6, G2); tr(37, 47, 92, 'birch', 3, G1); rk(32, 47, 24, 4); P('mid', 31.6, 47, [-24, -34, 24, 4], 'cbSheep1', CBart.sheep, { live: true, k: 1 }); P('mid', 36.2, 47, [-24, -34, 24, 4], 'cbSheep2', CBart.sheep, { live: true, k: 2 });
    P('back', 52.4, 41, [-90, -210, 90, 10], 'cbMill', c => Brush.windmill(c, 0, 0, 150, { wall: '#fdf0dc' }, null)); P('back', 52.4, 41, [-80, -190, 80, -20], 'cbSails', (c, t) => Brush.sails(c, 0, -93, 66, '#fff7e6', t * 0.7), { live: true }); tr(47.6, 41, 96, 'pine', 4, G1); tr(57.4, 41, 130, 'oak', 9, G1); bu(56, 41, 26, 7, G2); P('mid', 49.8, 41, [-24, -34, 24, 4], 'cbSheep3', CBart.sheep, { live: true, k: 3 });
    tr(77.4, 46, 150, 'dead', 3, { trunk: '#4a4660', leaf: '#5d5a78' }); bu(80.6, 46, 26, 9, S); rk(101.4, 46, 40, 5, { mid: '#6d7398' }); tr(104, 46, 130, 'dead', 6, { trunk: '#4a4660', leaf: '#5d5a78' });
    tr(103, 16, 120, 'pine', 3, F); tr(107.6, 16, 84, 'pine', 5, F); rk(105.4, 16, 26, 2, { mid: '#9db6dc' }); tr(120, 19, 110, 'pine', 7, F); P('back', 124.4, 19, [-60, -84, 60, 8], 'cbSnowman', c => { for (const [y, r] of [[-15, 17], [-39, 13], [-58, 9.5]]) { const g = c.createRadialGradient(5, y - 5, 1, 0, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#b9d3f2'); c.fillStyle = g; circleOn(c, 0, y, r); c.fill(); } c.fillStyle = '#ff8f3a'; c.beginPath(); c.moveTo(3, -60); c.lineTo(17, -57); c.lineTo(3, -55); c.closePath(); c.fill(); c.fillStyle = '#2a2140'; for (const [x, y] of [[-2, -61], [5, -62], [0, -42], [0, -34]]) { circleOn(c, x, y, 1.5); c.fill(); } c.fillStyle = '#d9574a'; c.fillRect(-10, -51, 20, 5); rrOn(c, 4, -50, 6, 15, 2); c.fill(); });
    tr(139, 15, 96, 'pine', 9, F); SkyArt.crystal && P('back', 141.4, 15, [-40, -70, 40, 8], 'cbCry', c => SkyArt.crystal(c, 0, 4, 54, 0, '#a9e8ff')); P('back', 157, 20, [-90, -170, 90, 10], 'cbIgloo', c => { const g = c.createRadialGradient(20, -46, 4, 0, -10, 70); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#a9c8f0'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 58, Math.PI, 0); c.closePath(); c.fill(); c.strokeStyle = 'rgba(90,130,200,0.5)'; c.lineWidth = 2; for (const r of [16, 32, 46]) { c.beginPath(); c.moveTo(-Math.sqrt(58 * 58 - r * r), -r); c.lineTo(Math.sqrt(58 * 58 - r * r), -r); c.stroke(); } for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 13 + 5, -16); c.lineTo(i * 12 + 5, 0); c.moveTo(i * 12, -32); c.lineTo(i * 12, -16); c.stroke(); } c.fillStyle = '#5f86c8'; c.beginPath(); c.arc(30, 0, 20, Math.PI, 0); c.closePath(); c.fill(); c.fillStyle = '#ffb35c'; c.beginPath(); c.arc(30, 0, 14, Math.PI, 0); c.closePath(); c.fill(); }); tr(161, 20, 140, 'pine', 11, F); rk(165, 20, 30, 6, { mid: '#9db6dc' });
    P('mid', 170.2, 20, [-20, -120, 90, 8], 'cbStop', c => { c.fillStyle = '#6b4a36'; c.fillRect(-3, -108, 6, 110); Brush.boards(c, -14, -104, 78, 34, '#5f86c8', 3, { row: 17, nails: 0 }); c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-2, -82); c.quadraticCurveTo(20, -102, 40, -84); c.quadraticCurveTo(20, -76, -2, -82); c.moveTo(40, -84); c.lineTo(52, -94); c.moveTo(40, -84); c.lineTo(52, -78); c.stroke(); });
    tr(264.2, 20, 120, 'oak', 5, D); bu(271, 20, 24, 3, D);
    P('back', CB.home + 17, 18, [-320, -560, 330, 10], 'cbCastle', CBart.castle); for (const [x, s, k] of [[2, 130, 4], [6, 90, 6], [27, 120, 8]]) tr(CB.home + x, 18, s, 'poplar', k, D); for (const x of [4, 11, 23]) P('mid', CB.home + x, 18, [-14, -86, 14, 4], 'cbLamp', CBart.wayLamp, { lamp: 1 });
    // the tower
    P('back', 84, 0, [0, 0, 13 * T, 46 * T], 'cbTowerB', CBart.towerBack); P('mid', 82, 0, [-10, -10, 72, 42 * T + 12], 'cbTowerL', c => CBart.towerWall(c, 42, 5)); P('mid', 97, 0, [-10, -10, 72, 12 * T + 12], 'cbTowerR1', c => CBart.towerWall(c, 12, 8)); P('mid', 97, 16, [-10, -10, 72, 30 * T + 4], 'cbTowerR2', c => CBart.towerWall(c, 30, 9));
    P('back', 90.5, 1.6, [-200, -24, 200, 30], 'cbBeam', CBart.roofBeam);
    HUD.chapter('Breakfast Isles', 'Puff clouds for each other');
  },

  // ---------- where clouds go (shared with the brain and the prompts)
  kind(p) { const x = p.x + p.w / 2, st = G.mst; return x > CB.tower.x0 && x < CB.tower.x1 && p.y < CB.tower.floor && !st.rung ? 'storm' : x > 99 * T && x < 171 * T ? 'ice' : x > 262 * T ? 'sun' : 'soft'; },
  free(x, y, w) { const r0 = Math.floor((y - 1) / T), r1 = Math.floor((y + 11) / T); for (let c = Math.floor((x + 3) / T); c <= Math.floor((x + w - 3) / T); c++) for (let r = r0; r <= r1; r++) if ('%#Z'.includes(tile(c, r)) && !(tile(c, r) === 'Z' && G.level.sw.Z.on)) return false; return true; },
  // the end of what p stands on, the way d; null if a wall comes first or there is no end near
  edge(p, d) {
    const m = p.onMover, fy = p.y + p.h; if (m) return { x: d > 0 ? m.x + m.w : m.x, y: m.y };
    const row = Math.floor((fy + 2) / T); let c = Math.floor((p.x + p.w / 2) / T); if (!'%#='.includes(tile(c, row))) c = Math.floor((p.x + (d > 0 ? p.w : 0)) / T) - 0;
    if (!'%#='.includes(tile(c, row))) c = Math.floor((p.x + (d > 0 ? 0 : p.w)) / T);
    for (let k = 0; k < 16; k++, c += d) { if ('%#'.includes(tile(c, row - 1))) return null; if (!'%#='.includes(tile(c, row))) return { x: d > 0 ? c * T : (c + 1) * T, y: fy }; }
    return null;
  },
  // something to step or jump on beyond that end: { x0, x1, y } or null
  reach(p, d, far = 128) {
    const e = this.edge(p, d), fy = p.y + p.h; if (!e) return null; let b = null; const near = v => (d > 0 ? v - e.x : e.x - v);
    for (const m of Movers.list) { if (m === p.onMover || m.off || (m.only !== undefined && m.only !== p.id) || m.life < 0.35) continue; const a = near(d > 0 ? m.x : m.x + m.w), z = near(d > 0 ? m.x + m.w : m.x); if (z > 20 && a < far + Math.min(0, m.y - fy) * 0.35 && m.y > fy - CB.jumpUp && m.y < fy + 260 && (!b || a < b.a)) b = { a, x0: m.x, x1: m.x + m.w, y: m.y, m }; }
    for (let k = 0; k * T < far + T; k++) { const c = Math.floor((e.x + d * (k * T + 3)) / T), a = Math.max(0, near(d > 0 ? c * T : (c + 1) * T)); if (a > far || (b && a >= b.a)) break; for (let r = Math.floor((fy - CB.jumpUp) / T) + 1; r <= Math.floor((fy + 260) / T); r++) if ('%#='.includes(tile(c, r)) && !'%#'.includes(tile(c, r - 1)) && Math.abs(r * T - fy) > -1) { return { a, x0: d > 0 ? c * T : (c - 3) * T, x1: d > 0 ? (c + 4) * T : (c + 1) * T, y: r * T }; } }
    return b;
  },
  // under an isle? No cloud saves them there
  below(p) { const c = Math.floor((p.x + p.w / 2) / T), r = Math.floor(p.y / T); for (let k = 1; k < 8; k++) if ('%#'.includes(tile(c, r - k)) && r - k > 0) return true; return false; },
  // where the next cloud for p would land: { x, y, w } or null
  spot(p) {
    const st = G.mst, kn = this.kind(p), W0 = CB.kinds[kn].w, d = p.face || 1, cx = p.x + p.w / 2, fy = p.y + p.h, mine = st.pads.filter(q => q.only === p.id && !q.off);
    const at = (x, y, w) => (this.free(x, y, w) ? { x, y, w, kn } : null);
    if (!p.grounded) { if (this.below(p)) return null; const x = cx + p.vx * 0.13 - W0 / 2, y = fy + 9 + clamp(p.vy * 0.09, 0, 56); for (const k of [0, 18, -18, 36, -36, 54, -54, 72, -72]) { const q = at(x + k, y, W0); if (q) return q; } return null; }
    const e = this.edge(p, d), whale = p.onMover && p.onMover.kind === 'whale', shaft = kn === 'storm' && !p.onMover;
    if (e && !whale && !shaft && Math.abs(e.x - cx) < 330) {
      let ex = e.x; for (let j = 0; j < 3; j++) { const q = Movers.list.find(q => !q.off && (q.only === undefined || q.only === p.id) && Math.abs((d > 0 ? q.x : q.x + q.w) - ex) < 16 && Math.abs(q.y - e.y) < 12); if (!q) break; ex = d > 0 ? q.x + q.w : q.x; }
      for (let w = W0; w >= 36; w -= 12) { const q = at(d > 0 ? ex + 2 : ex - w - 2, e.y, w); if (q) { if (w < W0 && '%#'.includes(tile(Math.floor((d > 0 ? ex + 8 : ex - 8) / T), Math.floor((e.y + 3) / T)))) break; return q; } }
    }
    for (let k = 1; k < 4; k++) { const y = fy - 74 * k; if (mine.some(q => Math.abs(q.y - y) < 40 && q.x < cx + 70 && q.x + q.w > cx - 70)) continue; for (const dx of [whale ? 64 : d * 34, d * 14, 0, -d * 20, -d * 40]) { const q = at(cx + dx - W0 / 2, y, W0); if (q) return q; } return null; }
    return null;
  },
  // is p stuck without a cloud right now?
  need(p) {
    const st = G.mst, wh = st.whale; if (!p.alive || st.done) return false;
    const x = p.x + p.w / 2, shaft = x > CB.tower.x0 && x < CB.tower.x1 && !st.rung;
    if (!p.grounded || (x > 74 * T && x < 82 * T && p.y < 42 * T)) return false;
    if (shaft) return p.y > 8 * T && !st.pads.some(q => q.only === p.id && Math.abs(q.x + q.w / 2 - x) < 110 && q.y < p.y + p.h + 4 && q.y > p.y - 90);
    if (p.onMover === wh) return wh.dive === 'warn' && !st.pads.some(q => q.only === p.id && q.life > 2);
    if (p.onMover && wh.st === 'ride' && x > CB.whale.x0 && x < 263 * T) return wh.dive !== '' && p.onMover.life < 1.7 && !this.reach(p, 1);
    const d = p.onMover && p.onMover.life !== undefined ? p.face : 1; if (p.face !== d) return false;
    const row = Math.floor((p.y + p.h - 3) / T), wc = Math.floor((p.x + (d > 0 ? p.w + 26 : -26)) / T);
    if ('%#'.includes(tile(wc, row)) && '%#'.includes(tile(wc, row - 3))) return !st.pads.some(q => q.only === p.id && q.y < p.y + p.h - 20 && q.y > p.y + p.h - 100 && Math.abs(q.x + q.w / 2 - x) < 100);
    const e = this.edge(p, d); if (!e) return false;
    const run = d > 0 ? e.x - (p.x + p.w) : p.x - e.x; return run < 70 + Math.abs(p.vx) * 0.45 && !this.reach(p, d);
  },
  flying(id) { return G.mst.fly.some(f => f.to === id); },
  puff(st, p) {
    const o = other(p); if (st.puffs[p.id] < 1) { st.dry = p.id; Sfx.play('cbMelt'); return; }
    if (!o.alive || !this.spot(o)) return;
    st.puffs[p.id]--; st.show[p.id] = 0.4; if (Math.abs(o.x - p.x) > 20 && p.grounded && Math.abs(p.vx) < 20) p.face = o.x > p.x ? 1 : -1; const d = Math.hypot(o.x - p.x, o.y - p.y);
    st.fly.push({ x0: p.x + p.w / 2 + p.face * 14, y0: p.y + 10, to: o.id, t: 0, T: 0.1 + Math.min(d, 900) / 1900 }); p.sx = 1.16; p.sy = 0.86; Sfx.play('cbPuff'); FX.smoke(p.x + p.w / 2 + p.face * 18, p.y + 10, 3, 'rgba(255,255,255,0.85)', 6);
  },
  drop(st, q) { q.off = true; const i = Movers.list.indexOf(q); if (i >= 0) Movers.list.splice(i, 1); st.pads.splice(st.pads.indexOf(q), 1); FX.smoke(q.x + q.w / 2, q.y + 8, 6, rgbaOf(q.only ? '#b9d3ff' : '#ffd2b8', 0.8), 11); if (Cam.see(q.x, q.y, 60)) Sfx.play('cbMelt'); },

  // ---------- before the heroes move: everything that carries them
  pre(dt) {
    const st = G.mst, ps = G.players, wh = st.whale, c = CB.whale; ps.forEach((p, k) => { st.vx0[k] = p.vx; });
    Movers.to(st.lift, st.lift.x, 41.5 * T + Math.sin(G.time * 0.8) * 85);
    // wind over the frozen isles: a warning, then a push
    const cold = ps.some(p => p.alive && p.x > 108 * T && p.x < 160 * T), g = st.gust; if (cold) { g.t += dt; if (g.t > 0 && !g.on) { g.on = true; g.d = g.n % 2 ? -1 : 1; g.n = (g.n || 0) + 1; Sfx.play('cbGust'); } if (g.t > 2) { g.t = -3.2; g.on = false; } } g.k = approach(g.k, cold && g.t > 0.35 ? g.d : 0, dt * 2.5);
    for (const q of st.pads) if (q.kind === 'ice' && g.k) Movers.to(q, this.free(q.x + g.k * 40 * dt, q.y, q.w) ? q.x + g.k * 40 * dt : q.x, q.y);
    if (g.k) for (const p of ps) if (p.alive && p.x > 108 * T && p.x < 160 * T && !(p.onMover && p.onMover.kind === 'ice')) moveX(p, g.k * (p.grounded ? 22 : 64) * dt, true);
    this.whaleStep(st, dt);
  },
  whaleStep(st, dt) {
    const q = st.whale, c = CB.whale, ps = G.players, sea = CB.seaY(c.x0); q.t += dt; q.blink -= dt; if (q.blink < -0.12) q.blink = 2 + (q.t * 7 % 3);
    if (q.st === 'away') { if (ps.some(p => p.alive && p.x > 154 * T)) { q.st = 'rise'; q.t = 0; Sfx.play('cbWhale'); Cam.show(158 * T, 12 * T, 33 * T, 18.5 * T, 2.4); HUD.chapter('The Sky Whale', 'Hop on!'); } return; }
    if (q.st === 'rise') { q.dip = approach(q.dip, 0, 210 * dt); q.off = q.dip > 40; if (q.dip > 100 && Math.random() < dt * 40) FX.smoke(q.x + Math.random() * q.w, sea - 6, 2, 'rgba(255,255,255,0.8)', 16); if (q.dip === 0) q.st = 'wait'; }
    if (q.st === 'wait') { const all = ps.every(p => p.alive && p.onMover === q && p.x > q.x + 24); q.board = all ? (q.board || 0) + dt : 0; if (q.board > 0.45) { q.st = 'ride'; q.v = 0; Sfx.play('cbWhale'); st.geese = [0.09, 0.43, 0.5, 0.83, 0.9].map(u => ({ u, on: false, x: 0, y: 0 })); } }
    if (q.st === 'ride') {
      const u = (q.x - c.x0) / (c.x1 - c.x0), want = u > 0.985 ? 0 : q.dive === 'under' || q.dive === 'sink' ? 66 : q.dive ? 88 : 138; q.v = approach(q.v, Math.min(want, 20 + (c.x1 - q.x) * 1.2), 90 * dt);
      if (!q.dive && q.dn < 2 && u > c.dives[q.dn]) { q.dive = 'warn'; q.dt = 0; q.dn++; Sfx.play('cbWhale'); HUD.say('She is going to dive! Up on a cloud!', 2.6); FX.word('Going down!', q.x + q.w * 0.8, q.y - 40, '#c4e6ff', 22); }
      if (q.dive) { q.dt += dt; if (q.dive === 'warn' && q.dt > 1.9) { q.dive = 'sink'; q.dt = 0; } if (q.dive === 'sink') { q.dip = Math.min(330, q.dip + (60 + q.dt * 520) * dt); if (q.dip >= 330) { q.dive = 'under'; q.dt = 0; } } if (q.dive === 'under' && q.dt > 1.7) { q.dive = 'up'; q.dt = 0; Sfx.play('cbWhale'); } if (q.dive === 'up') { q.dip = approach(q.dip, 0, 260 * dt); if (q.dip === 0) { q.dive = ''; } } }
      const was = q.off; q.off = q.y + 8 > sea; if (q.off !== was) { for (let i = 0; i < 7; i++) FX.smoke(q.x + i * q.w / 6, sea - 4, 4, 'rgba(255,250,235,0.85)', 20); fxShake(0.2); Sfx.play('splash'); }
      // the blowhole
      const hx = q.x + q.w / 2 + 150; q.spout = q.dive || u > 0.95 ? 0 : (q.spout + dt) % 3.6; const sp = q.spout > 2.7; if (sp) { if (Math.random() < dt * 60) FX.splash(hx, q.y - 6, 0.35, '#dff6ff'); for (const p of ps) if (p.alive && p.onMover === q && Math.abs(p.x + p.w / 2 - hx) < 22) { p.vy = -880; p.jumping = false; p.onMover = null; p.offT = 0.05; Sfx.play('cbBoing'); FX.splash(hx, q.y, 1, '#dff6ff'); p.sx = 0.7; p.sy = 1.35; } }
      for (const g of st.geese) { if (!g.on && !g.gone && u > g.u) { g.on = true; g.x = Cam.view().x + Cam.view().w + 40; g.y = q.y - 16; Sfx.play('cbHonk'); } if (g.on) { g.x -= 210 * dt; if (g.x < Cam.view().x - 60) { g.on = false; g.gone = true; } if (!(g.hit > 0)) for (const p of ps) if (p.alive && Math.abs(p.x + p.w / 2 - g.x) < 24 && Math.abs(p.y + p.h / 2 - g.y) < 21) { g.hit = 1; p.vx = -230; p.vy = -190; p.stun = 0.3; FX.hit(g.x, g.y, { k: 0.5, col: '#ffffff' }); FX.leaves(g.x, g.y, 6, ['#ffffff', '#cfd8ee']); Sfx.play('bonk'); Sfx.play('cbHonk'); } if (g.hit) g.hit -= dt; } }
      if (u >= 0.999 || c.x1 - q.x < 1.5) { q.st = 'there'; Sfx.play('cbWhale'); }
    }
    const x = q.x + (q.st === 'ride' ? q.v * dt : 0), bob = Math.sin(q.t * 1.1) * 3; Movers.to(q, x, c.y + q.dip + bob);
  },

  step(dt) {
    const st = G.mst, ps = G.players, L = G.level; Pickups.step();
    for (const p of ps) {
      const id = p.id, cx = p.x + p.w / 2; st.puffs[id] = Math.min(3, st.puffs[id] + dt / 0.75); st.show[id] = Math.max(0, st.show[id] - dt);
      if (p.pendingAct) { p.pendingAct = false; if (p.alive) this.puff(st, p); }
      if (!p.alive) continue;
      const m = p.onMover; if (m && m.kind === 'ice') p.vx = st.vx0[id] + (p.vx - st.vx0[id]) * 0.2;
      if (m && m.life !== undefined && !m.was[id]) { m.dip = 1; if (m.kind === 'storm') { p.vy = -860; p.jumping = false; p.onMover = null; p.grounded = false; p.tileGround = false; p.offT = 0.05; p.coyote = 0; p.sx = 0.72; p.sy = 1.34; m.bounces = (m.bounces || 0) + 1; if (m.bounces > 1) m.life = Math.min(m.life, 0.25); Sfx.play('cbBoing'); FX.ring(cx, m.y + 4, 40, '#ffe27a', 4, 0.3); FX.sparks(cx, m.y + 8, 6, '#ffe27a', 1.57, 1, 160); } else Sfx.play('cbPad'); }
      if (m && m.was) m.was[id] = true;
      if (p.y > CB.seaY(cx) + 14) { FX.smoke(cx, CB.seaY(cx), 12, 'rgba(255,255,255,0.9)', 18); FX.word('Poof!', cx, CB.seaY(cx) - 20, '#ffffff', 22); kill(p); }
    }
    for (const q of st.pads) for (const p of ps) if (p.onMover !== q) q.was[p.id] = false;
    // puffs on their way
    for (let i = st.fly.length - 1; i >= 0; i--) {
      const f = st.fly[i], p = ps[f.to]; f.t += dt; const q = p.alive && this.spot(p); if (q) f.q = q; if (!f.q) { st.fly.splice(i, 1); continue; }
      const u = Math.min(1, f.t / f.T); f.x = f.x0 + (f.q.x + f.q.w / 2 - f.x0) * u; f.y = f.y0 + (f.q.y + 6 - f.y0) * u - Math.sin(u * 3.14) * 26; if (Math.random() < dt * 50) FX.smoke(f.x, f.y, 1, 'rgba(255,255,255,0.7)', 6);
      if (f.t >= f.T) { st.fly.splice(i, 1); this.land(st, p, f.q); }
    }
    for (const q of st.pads.slice()) { q.life -= dt; q.age += dt; q.dip = Math.max(0, q.dip - dt * 3); if (q.life <= 0) this.drop(st, q); }
    this.bridgeStep(st, dt); this.towerStep(st, dt); this.wayStep(st, dt);
    if (ps.every(p => !p.alive || p.x > 100 * T) && !st.high) { st.high = true; Cam.lock({ x: 94 * T, y: 0, w: (L.cols - 94) * T, h: 32 * T }); }
    // the parts
    const far = Math.max(...ps.map(p => (p.alive ? p.x : 0))) / T, names = [null, ['The Rain Tower', 'Bounce your friend up to the storm bell'], ['Frost Drift', 'Clouds freeze here, and the wind pushes'], null, ['The Old Causeway', 'The evening sun is melting it']], at = [0, 77, 99.5, 172, 262.5], looks = ['dawn', 'storm', 'frost', 'gold', 'dusk'];
    for (let i = st.part + 1; i < 5; i++) if (far > at[i] && (i !== 2 || st.rung)) { st.part = i; if (i) { st.from = st.look; st.look = looks[i]; st.lt = 0; } if (names[i]) HUD.chapter(...names[i]); }
    st.lt = Math.min(1, st.lt + dt / 2.2);
    ps.forEach((p, k) => { const nd = this.need(p); st.ask[k] = nd ? st.ask[k] + dt : 0; p.mood = p.alive && st.front > 0 && !st.done && p.x < st.front + 260 ? 'scared' : null; });
  },
  land(st, p, q) {
    if (q.kn !== 'storm' || !p.grounded) { /* one spot, one cloud: a second one there only freshens the first */ const same = st.pads.find(o => o.only === p.id && Math.abs(o.y - q.y) < 14 && Math.abs(o.x + o.w / 2 - q.x - q.w / 2) < 30); if (same) { same.life = same.max; same.age = 0; return; } }
    const mine = st.pads.filter(o => o.only === p.id); if (mine.length > 3) this.drop(st, mine.find(o => p.onMover !== o));
    const m = Movers.add({ x: q.x, y: q.y, w: q.w, h: 12, thin: true, only: p.id, kind: q.kn, life: CB.kinds[q.kn].life, max: CB.kinds[q.kn].life, age: 0, dip: 0, was: [false, false] }); st.pads.push(m);
    Sfx.play('cbPad'); FX.smoke(q.x + q.w / 2, q.y + 10, 7, 'rgba(255,255,255,0.85)', 12); FX.ring(q.x + q.w / 2, q.y + 8, 44, rgbaOf(PCOL[p.id], 0.9), 3, 0.28);
    if (!p.grounded && p.vy > 330) { FX.word('Caught!', p.x + p.w / 2, p.y - 24, C.gold, 20); }
  },
  bridgeStep(st, dt) {
    if (st.bridge === 0) { if (G.players.some(p => p.alive && p.x > 8.4 * T)) { st.bridge = 1; st.bt = 0; Cam.show(9 * T, 38.6 * T, 24 * T, 13.5 * T, 2.1); } return; }
    if (st.bridge === 1) { st.bt += dt; if (st.bt > 0.95) { st.bridge = 2; st.bt = 0; Sfx.play('cbSnap'); Sfx.play('cbHonk'); FX.hit(21.5 * T, 47.6 * T, { k: 0.9, col: '#ffd9a0' }); FX.shards(21.5 * T, 47.8 * T, 14, ['#c98b4e', '#8a5a35', '#ffd9a0'], 300); FX.word('SNAP!', 21.5 * T, 44.6 * T, '#ffd447', 30); } return; }
    if (st.bt < 6) st.bt += dt;
  },
  towerStep(st, dt) {
    const t = CB.tower, [bx, by] = t.bell, L = G.level, ps = G.players, near = ps.some(p => p.alive && p.x > 76 * T && p.x < 99 * T);
    st.bellV += (-st.bellA * 26 - st.bellV * (st.rung ? 0.5 : 1.4)) * dt; st.bellA += st.bellV * dt; st.gate = approach(st.gate, st.rung ? 1 : 0, dt * 1.4); L.sw.Z.keep = st.rung ? 1e9 : 0;
    if (!st.rung) {
      if (near) { st.boltT -= dt; if (st.boltT < 0) { st.boltT = 3 + (G.time * 13 % 3); st.bolt = 0.5; Lumen.flash('#cfdcff', 0.42); Sfx.play('cbThunder'); st.bx = Cam.view().x + (G.time * 97 % 1) * Cam.view().w; } }
      for (const p of ps) if (p.alive && Math.abs(p.x + p.w / 2 - bx) < 50 && p.y < by + 6 && p.y > by - 70) {
        st.rung = true; st.up = 0; st.bellV = 5.4; p.vy = 60; Sfx.play('cbBell'); hitStop(0.1); FX.hit(bx, by, { k: 1.8, col: '#ffe08a' }); FX.word('BONG!', bx, by + 40, '#ffd447', 40); Lumen.flash('#fff2c8', 0.75); fxShake(0.5); HUD.say('The bell wakes the warm wind!', 3); for (const q of st.pads.slice()) this.drop(st, q); st.from = st.look; st.look = 'frost'; st.lt = 0;
      }
    } else {
      st.up += dt; const lift = near && st.up > 0.5; if (lift) { if (Math.random() < dt * 26) FX.leaves(t.x0 + 20 + Math.random() * 350, Cam.view().y + Cam.view().h - 10, 1, ['#fff2b8', '#ffd1e6', '#c9f0a0']); if (st.up < 0.52) Sfx.play('cbGust'); }
      for (const p of ps) if (p.alive && lift && p.x > t.x0 - 4 && p.x < t.x1 - 10) { const hov = 14.3 * T; if (p.y > hov) { p.vy = Math.max(-430, Math.min(p.vy, 0) - 2000 * dt - 1500 * dt); } else { p.vy -= 2000 * dt; p.vy += (clamp((hov - 20 - p.y) * 5, -90, 90) - p.vy) * Math.min(1, dt * 6); } p.jumping = false; }
      if (st.bellV * st.bellA < 0 && Math.abs(st.bellA) > 0.16 && st.up < 3 && (st.bongT = (st.bongT || 0) - dt) < 0) { st.bongT = 0.6; Sfx.play('cbBell'); }
    }
    st.bolt = Math.max(0, st.bolt - dt);
  },
// the melting causeway: front is where the sun has got to. The gatehouse half way never melts; a fall goes back to it
  wayReset(st) { const x = st.ck ? st.rest[0].x : 0; for (const m of st.bits) if (m.x >= x) { m.off = false; m.melt = 0; } st.front = 0; st.wt = 0; },
  wayStep(st, dt) {
    const ps = G.players, wy = CB.way, r = st.rest; if (st.done) return; const rx = r[0].x, re = r[2].x + 90;
    if (!st.ck && ps.every(p => p.alive && p.x > rx + 4 && p.grounded)) { st.ck = 1; st.front = Math.max(st.front, rx - 260); Sfx.play('pickup'); FX.glint((rx + re) / 2, r[0].y - 120); FX.word('Halfway!', (rx + re) / 2, r[0].y - 90, C.gold, 26); }
    if (!st.front) { if (ps.every(p => p.alive && p.x > (st.ck ? rx + 8 : 264.5 * T)) && (!st.ck || ps.some(p => p.x > rx + 60))) { st.wt = (st.wt || 0) + dt; if (st.wt > 0.15) { st.front = st.ck ? rx - 250 : 262 * T; Sfx.play('cbGust'); fxShake(0.15); } } return; }
    const last = Math.min(...ps.map(p => (p.alive ? p.x : 1e9))), v = clamp(96 + (last - st.front) * 0.36, 118, 232); if (last < 1e8) st.front += v * dt;
    if (Math.random() < dt * 30 && Cam.see(st.front, wy.y, 80)) FX.smoke(st.front + Math.random() * 40, wy.y - 30 + Math.random() * 40, 1, 'rgba(255,214,150,0.7)', 14);
    for (const m of st.bits) if (!m.off && !m.rest && m.x + m.w * 0.6 < st.front) { m.melt += dt; if (m.melt > 0.5) { m.off = true; FX.smoke(m.x + 45, m.y + 10, 9, 'rgba(255,226,200,0.9)', 18); FX.shards(m.x + 45, m.y + 4, 5, ['#fff0e0', '#e6c3c2'], 160); Sfx.play('cbMelt'); } }
    if (ps.every(p => p.alive && p.x > wy.end)) { st.done = true; HUD.chapter('The Cloud Castle', 'You made it'); Sfx.play('roundWin'); Cam.show((CB.home - 3) * T, 1.4 * T, 32 * T, 18 * T, 3); }
  },
  onKill(p) {
    const st = G.mst, q = st.whale, o = other(p); st.fly = st.fly.filter(f => f.to !== p.id);
    if (q.st === 'ride') p.respawnT = Math.max(p.respawnT, 0.8);
    if (st.front && !st.done) { this.wayReset(st); const r = st.rest[0]; G.spawnPts = [0, 1].map(k => (st.ck ? { x: r.x + 14 + k * 44, y: r.y - PH - 2 } : { x: (265 + k * 1.6) * T, y: 20 * T - PH })); G.safe = [null, null]; if (o.alive) { kill(o); G.falls--; } for (const m of st.pads.slice()) this.drop(st, m); }
  },
onRespawn(p) {
    const st = G.mst, q = st.whale, o = other(p);
    if (st.done) { p.x = (CB.home + 1.5 + p.id * 1.6) * T; p.y = 18 * T - PH; return; }
    if (q.st === 'ride' && p.x < 262 * T && p.x > 160 * T) {
      p.x = q.x + q.w / 2 - 40 + p.id * 40; p.y = Math.min(q.y, CB.whale.y) - PH - 4; p.onMover = null;
      if (q.off || q.dive) { /* she is under: a cloud of their own to wait on */ const m = Movers.add({ x: p.x - 40, y: CB.whale.y - 74, w: 96, h: 12, thin: true, only: p.id, kind: 'soft', life: 4.6, max: 4.6, age: 0, dip: 0, was: [false, false] }); st.pads.push(m); p.y = m.y - PH - 2; }
    } else if (!st.front && p.x < 262 * T && o.alive && G.safe[o.id] && Math.abs(G.safe[o.id].x - p.x) > 240 && G.safe[o.id].x > p.x) { p.x = G.safe[o.id].x; p.y = G.safe[o.id].y; } // never left far behind: back beside the friend
  },

  // ---------- drawing
  backdrop() {
    const st = G.mst, V = Cam.view(), e = st.lt, k = e * e * (3 - 2 * e), K = SkyVista.mix(CB_LOOKS[st.from], CB_LOOKS[st.look], k), ref = (CB.seaY(V.x + V.w / 2) - 11 * T) - V.y;
    const a = CB_LUMEN[st.from], b = CB_LUMEN[st.look], q = {}; if (e < 1 || !st.lum) { for (const n in b) q[n] = typeof b[n] === 'number' ? a[n] + (b[n] - a[n]) * k : Array.isArray(b[n]) ? b[n].map((v, i) => a[n][i] + (v - a[n][i]) * k) : tMix(a[n], b[n], Math.round(k * 30) / 30); Lumen.look(q); st.lum = e >= 1; }
    SkyVista.draw('breakfast', K, V.x + V.w / 2 - W / 2, clamp(ref, -260, 900) * 0.8, (i, at, t) => {
      if (i === 1) BackLife.birds(t, 8, 150, 11, 'rgba(50,60,110,0.5)');
      if (i === 2 && st.part < 3) { const wq = at(900 + t * 9, 380); if (wq.on && st.part !== 1) { ctx.globalAlpha = 0.5; ctx.save(); ctx.translate(wq.x, wq.y + Math.sin(t * 0.5) * 14); ctx.scale(0.24, 0.24); blitSprite(artSprite('cbWhale', 700, 236, 340, 14, CBart.whale), 0, 0); ctx.restore(); ctx.globalAlpha = 1; } }
    });
    if (st.bolt > 0 && st.part === 1) { const x0 = clamp(Cam.sx(st.bx || 0), 80, W - 80); ctx.strokeStyle = `rgba(240,244,255,${st.bolt * 2})`; ctx.lineWidth = 3.4; ctx.lineJoin = 'round'; ctx.beginPath(); let x = x0; ctx.moveTo(x, -5); for (let y = 0; y < 360; y += 32) { x += ((hash(y, Math.floor(st.boltT * 0 + st.bx)) % 60) - 30); ctx.lineTo(x, y + 30); } ctx.stroke(); }
    return true;
  },
  floorTint() { const st = G.mst; return ['dawn', 'storm', 'frost', 'gold', 'dusk'].indexOf(st.look); },
  floor(front) {
    // the cloud sea this level falls into: one strip behind the heroes, one in front
    const V = Cam.view(), pals = [{ lite: '#ffffff', mid: '#fff3e6', dark: '#c3cfee' }, { lite: '#b9c4e6', mid: '#8b98c4', dark: '#4c5889' }, { lite: '#ffffff', mid: '#eaf5ff', dark: '#a9caf2' }, { lite: '#fffdf4', mid: '#ffeccb', dark: '#dcb8b0' }, { lite: '#ffd9b8', mid: '#f7a58e', dark: '#9a5690' }];
    const i = this.floorTint(), y = CB.seaY(V.x + V.w * 0.5) + (front ? 6 : -22); if (y > V.y + V.h + 60) return; const sp = artSprite('cbFloor' + i + (front ? 'f' : 'b'), 640, 430, 0, 90, c => CBart.floor(c, front ? 5 : 3, pals[i]), 1.01), t = reduceMotion ? 0 : G.clock, o = front ? t * 9 : -t * 6, x0 = Math.floor((V.x - o) / 640) * 640 + o;
    for (let x = x0; x < V.x + V.w; x += 639) blitSprite(sp, x, y + Math.sin(t * 0.7 + (front ? 2 : 0)) * 3);
  },
  back() { Props.draw('back'); this.floor(false); const st = G.mst, [bx, by] = CB.tower.bell; if (Cam.see(bx, by, 200)) { ctx.save(); ctx.translate(bx, by - 96); ctx.rotate(st.bellA); blitSprite(artSprite('cbBell', 110, 110, 55, 96, CBart.bell, 1.4), 0, 96); ctx.fillStyle = '#5b3510'; circle(-st.bellA * 40, 102, 8); ctx.fill(); ctx.restore(); if (!st.rung) Lumen.lamp(bx, by, 150, '#ffd27a', 0.5); } },
  draw() {
    const st = G.mst, t = G.clock, still = reduceMotion ? 0 : 1; const wf = st.whale.x > 215 * T; if (!wf) this.drawWhale(st, t);
    this.drawBridge(st, t); Props.draw('mid'); if (wf) this.drawWhale(st, t);
    // the little island that rides up and down
    const q = st.lift; if (Cam.see(q.x + 75, q.y, 160)) { blitSprite(artSprite('cbLift', 190, 190, 20, 40, c => { SkyArt.isle(c, 150, { seed: 71, depth: 96, crystal: '#ffd0f0' }); Brush.tree(c, 112, 1, 38, { leaf: '#ff9fc0' }, 3, 'blossom'); }, 1.32), q.x, q.y); }
    // waterfalls off the first isles
    for (const [x, y, w, h] of [[16.1, 48.2, 15, 190], [46, 41.4, 13, 230], [118, 19.4, 13, 200]]) if (Cam.see(x * T, y * T, 260)) { ctx.save(); ctx.translate(x * T, y * T); SkyArt.fall(ctx, t * still, w, h); ctx.restore(); }
    // the causeway
    for (const m of st.bits) if (!m.off && Cam.see(m.x + 45, m.y, 90)) { const k = m.melt / 0.5; ctx.save(); ctx.globalAlpha = 1 - k * 0.55; ctx.translate(m.x + (k ? Math.sin(t * 60 + m.i) * 2 * k : 0), m.y + k * 9); blitSprite(artSprite('cbWay', 112, 76, 11, 14, CBart.causeway, 1.32), 0, 0); if (m.i % 2 === 0 && !m.rest) { blitSprite(artSprite('cbWayLamp', 28, 90, 14, 84, CBart.wayLamp, 1.32), 45, 1); } ctx.restore(); if (m.i % 2 === 0 && !m.rest) Lumen.lamp(m.x + 45, m.y - 60, 95, '#ffc46a', 0.55); }
    if (st.gate < 1 && Cam.see(98 * T, 14 * T, 200)) { ctx.save(); ctx.beginPath(); ctx.rect(96.6 * T, 12 * T, 3 * T, 4 * T); ctx.clip(); blitSprite(artSprite('cbGate', 70, 124, 35, 0, CBart.gate, 1.32), 98 * T, 12 * T - st.gate * 122); ctx.restore(); }
    { const r = st.rest[1]; if (Cam.see(r.x, r.y - 60, 240)) { blitSprite(artSprite('cbGateh', 260, 190, 130, 184, CBart.gatehouse, 1.32), r.x + 45, r.y); for (const d of [-96, 96]) Lumen.lamp(r.x + 45 + d, r.y - 82, 90, '#ffc46a', 0.5); } }
    // clouds: theirs, and a faint outline of where the next one would go
    for (const p of G.players) { const o = other(p); if (st.ask[p.id] > 0.15 && st.puffs[o.id] >= 1 && !this.flying(p.id)) { const s = this.spot(p); if (s) { ctx.save(); ctx.globalAlpha = 0.45 + 0.25 * Math.sin(t * 6); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4; ctx.setLineDash([7, 6]); ctx.lineDashOffset = -t * 20; rr(s.x + 2, s.y - 1, s.w - 4, 18, 9); ctx.stroke(); ctx.restore(); } } }
    for (const m of st.pads) { const a = Math.min(1, m.age * 7), left = m.life / m.max, z = a < 1 ? 0.5 + a * 0.62 : 1 + 0.04 * Math.sin(t * 2 + m.x), wob = m.life < 1.1 ? Math.sin(t * 34) * 1.6 * still : 0; ctx.save(); ctx.globalAlpha = Math.min(1, 0.35 + left * 1.6); ctx.translate(m.x + m.w / 2 + wob, m.y + m.dip * 5 + Math.sin(t * 1.8 + m.x) * 0.8); ctx.scale(m.w / CB.kinds[m.kind].w * (0.84 + 0.16 * Math.min(1, left * 2)) * (1 + m.dip * 0.08), z * (0.62 + 0.38 * Math.min(1, left * 2)) * (1 - m.dip * 0.22)); blitSprite(artSprite('cbPad' + m.kind + m.only, CB.kinds[m.kind].w + 26, 56, CB.kinds[m.kind].w / 2 + 13, 18, c => SkyArt.pad(c, m.kind === 'sun' ? 'soft' : m.kind, m.only, CB.kinds[m.kind].w), 1.32), 0, 0); ctx.restore(); if (m.life < 2.4 && Math.random() < 0.12) fxAdd({ kind: 'drop', x: m.x + Math.random() * m.w, y: m.y + 18, vx: 0, vy: 40, life: 0.5, col: m.only ? '#cfe0ff' : '#ffe0cc', size: 2, grav: 500 }); }
    Pickups.draw();
    for (const g of st.geese) if (g.on) { ctx.save(); ctx.translate(g.x, g.y); ctx.scale(-1.15, 1.15); SkyArt.bird(ctx, t + g.u * 9, 1.05, '#ffffff', '#c9d2e6'); ctx.restore(); }
    for (const f of st.fly) if (f.x) { ctx.fillStyle = '#ffffff'; for (const [dx, dy, r] of [[-7, 2, 6], [0, -2, 8], [7, 2, 6]]) { circle(f.x + dx, f.y + dy, r); ctx.fill(); } ctx.fillStyle = rgbaOf(PCOL[f.to], 0.5); circle(f.x, f.y + 1, 4); ctx.fill(); }
    if (Cam.see((CB.home + 17) * T, 17 * T, 500)) for (const [x, y] of [[4, 15.4], [11, 15.4], [23, 15.4], [16, 14], [12, 8], [22, 6], [17, 5]]) Lumen.lamp((CB.home + x) * T, y * T, 130, '#ffb95c', 0.6);
  },
  drawBridge(st, t) {
    if (!Cam.see(21.5 * T, 48 * T, 420)) return; const x0 = 16 * T, x1 = 28 * T, y0 = 48 * T, y1 = 47 * T, sag = u => y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * (st.bridge === 1 && st.bt > 0.5 ? 26 + Math.sin(t * 40) * 3 : 16);
    for (const [x, y] of [[x0 - 8, y0], [x1 + 8, y1]]) { ctx.fillStyle = '#5b3a28'; rr(x - 5, y - 46, 10, 48, 3); ctx.fill(); ctx.fillStyle = '#a8703f'; ctx.fillRect(x - 3, y - 45, 3, 46); ctx.fillStyle = '#e3b26a'; circle(x, y - 48, 6); ctx.fill(); }
    if (st.bridge < 2) {
      ctx.strokeStyle = '#8a6a48'; ctx.lineWidth = 3; for (const h of [40, 0]) { ctx.beginPath(); for (let i = 0; i <= 20; i++) ctx.lineTo(x0 + (x1 - x0) * i / 20, sag(i / 20) - h * (1 - 0.35 * Math.sin(i / 20 * Math.PI))); ctx.stroke(); }
      for (let i = 0; i < 19; i++) { const u = (i + 0.5) / 19, x = x0 + (x1 - x0) * u, y = sag(u); ctx.fillStyle = i % 3 ? '#b57f48' : '#9c6a3a'; rr(x - 8, y - 3, 15, 7, 2); ctx.fill(); ctx.fillStyle = 'rgba(255,230,180,0.4)'; ctx.fillRect(x - 7, y - 3, 13, 1.6); if (i % 3 === 0) { ctx.strokeStyle = '#8a6a48'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 34); ctx.stroke(); } }
    } else { // two halves hang from their posts
      const s = Math.min(1, st.bt * 1.6), a = 1.35 * s + Math.sin(st.bt * 5) * 0.12 * Math.exp(-st.bt * 0.7); for (const [x, y, d] of [[x0, y0, 1], [x1, y1, -1]]) { ctx.save(); ctx.translate(x, y); ctx.scale(d, 1); ctx.rotate(a); ctx.strokeStyle = '#8a6a48'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(150, 0); ctx.stroke(); for (let i = 0; i < 8; i++) if (i !== 5) { ctx.fillStyle = i % 3 ? '#b57f48' : '#9c6a3a'; rr(6 + i * 18, -4, 14, 8, 2); ctx.fill(); } ctx.restore(); }
    }
    const b = st.bridge, u = st.bt; if (b === 1 || (b === 2 && u < 3)) { const px = 21.5 * T + (b === 2 ? u * 150 : 0), py = b === 1 ? sag(0.5) - Math.max(0, 0.5 - u) * 700 : sag(0.5) - 30 - u * 130 + Math.sin(u * 3) * 10; ctx.save(); ctx.translate(px, py); if (b === 2 || u < 0.45) { ctx.save(); ctx.translate(-4, -30); const f = Math.sin(t * 16); ctx.fillStyle = '#b9c4dc'; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.quadraticCurveTo(-34, -40 * f, -66, -46 * f); ctx.quadraticCurveTo(-20, -30 * f + 8, 18, 6); ctx.closePath(); ctx.fill(); ctx.restore(); } CBart.pelican(ctx, t); ctx.restore(); }
  },
  drawWhale(st, t) {
    const q = st.whale, x = q.x + q.w / 2, y = q.y, z = reduceMotion ? 0 : 1; if (q.st === 'away' || !Cam.see(x, y, 520)) return;
    ctx.save(); ctx.translate(x - 296, y + 78); ctx.rotate(Math.sin(t * 1.5) * 0.24 * z); blitSprite(artSprite('cbTail', 130, 130, 92, 62, CBart.tail, 1.32), 0, 0); ctx.restore();
    ctx.save(); ctx.translate(x, y); blitSprite(artSprite('cbWhaleTop', 440, 140, 220, 126, CBart.whaleTop, 1.32), 0, 0); blitSprite(artSprite('cbWhale', 720, 240, 350, 20, CBart.whale, 1.32), 0, 0);
    // her eye follows the heroes
    const p = G.players[0], a = Math.atan2(p.y - y - 74, p.x - x - 246), sl = q.blink < 0 ? 0.12 : q.dive === 'warn' ? 0.75 : 1; ctx.save(); ctx.translate(246, 74); ctx.scale(1, sl); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0, 0, 15, 17, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = '#1c3470'; ctx.lineWidth = 2.4; ctx.stroke(); ctx.fillStyle = '#2a4fa0'; circle(Math.cos(a) * 5, Math.sin(a) * 6, 9); ctx.fill(); ctx.fillStyle = '#0f1430'; circle(Math.cos(a) * 5.6, Math.sin(a) * 6.6, 5.4); ctx.fill(); ctx.fillStyle = '#fff'; circle(Math.cos(a) * 5 - 3, Math.sin(a) * 6 - 4, 2.8); ctx.fill(); ctx.restore(); ctx.strokeStyle = '#1c3470'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(246, 70, 24, 3.7, 5.5); ctx.stroke();
    if (q.spout > 2.7) { const u = (q.spout - 2.7) / 0.9, h = 150 * Math.sin(u * 3.14); const g = ctx.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, 'rgba(255,255,255,0.1)'); g.addColorStop(1, 'rgba(226,246,255,0.9)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(141, -4); ctx.quadraticCurveTo(146, -h * 0.7, 128, -h); ctx.quadraticCurveTo(150, -h - 16, 172, -h); ctx.quadraticCurveTo(154, -h * 0.7, 159, -4); ctx.closePath(); ctx.fill(); } else if (q.spout > 2.1) { ctx.fillStyle = 'rgba(226,246,255,0.8)'; for (let i = 0; i < 3; i++) { circle(144 + i * 6, -8 - Math.abs(Math.sin(t * 12 + i)) * 10, 3); ctx.fill(); } }
    ctx.restore(); Lumen.lamp(x + 24, y - 44, 110, '#ffcf7a', 0.5);
  },
  drawTop() {
    const st = G.mst, t = G.clock, q = st.whale, z = reduceMotion ? 0 : 1; if (q.st !== 'away' && Cam.see(q.x + 200, q.y, 500)) { ctx.save(); ctx.translate(q.x + q.w / 2 + 96, q.y + 118); ctx.rotate(Math.sin(t * 1.3 + 1) * 0.2 * z); blitSprite(artSprite('cbFin', 140, 110, 104, 8, CBart.fin, 1.32), 0, 0); ctx.restore(); }
    for (const p of G.players) if (p.alive) {
      // the brass cloud horn while they puff, and their puffs left
      if (st.show[p.id] > 0) { const f = p.face || 1; ctx.save(); ctx.translate(p.x + p.w / 2 + f * 12, p.y + 13); ctx.scale(f, 1); ctx.fillStyle = '#8a5a18'; ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(13, -8); ctx.lineTo(13, 8); ctx.lineTo(0, 3); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffd873'; ctx.beginPath(); ctx.moveTo(1, -2); ctx.lineTo(12, -6); ctx.lineTo(12, 1); ctx.lineTo(1, 1); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff2c4'; ctx.beginPath(); ctx.ellipse(13, 0, 2.6, 8.4, 0, 0, 6.3); ctx.fill(); ctx.restore(); }
      const n = st.puffs[p.id]; if (n < 2.98) for (let i = 0; i < 3; i++) { const k = clamp(n - i, 0, 1), X = p.x + p.w / 2 + (i - 1) * 10, Y = p.y - 17; ctx.fillStyle = 'rgba(24,26,40,0.45)'; circle(X, Y, 4.4); ctx.fill(); if (k > 0.05) { ctx.fillStyle = k >= 1 ? '#ffffff' : 'rgba(255,255,255,0.65)'; circle(X, Y, 3.4 * k); ctx.fill(); } }
    }
    Props.draw('front'); this.floor(true);
    const V = Cam.view(); // weather close to the lens
    if (st.part === 1 && !st.rung) { ctx.strokeStyle = 'rgba(190,206,246,0.38)'; ctx.lineWidth = 1.3; ctx.beginPath(); for (let i = 0; i < 90; i++) { const h = hash(i, 3), x = V.x + (h % 1000) / 1000 * V.w, y = V.y + (((h >>> 10) % 1000) / 1000 * V.h + t * (520 + h % 200)) % V.h; ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 19); } ctx.stroke(); }
    if (st.part === 2) { ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 70; i++) { const h = hash(i, 9), x = V.x + (((h % 1000) / 1000 * V.w + (st.gust.k * 240 + 18) * (i % 2 ? t : t * 0.8) + Math.sin(t + i) * 12) % V.w + V.w) % V.w, y = V.y + (((h >>> 10) % 1000) / 1000 * V.h + t * (26 + h % 30)) % V.h; circle(x, y, 1 + h % 3 * 0.6); ctx.fill(); } if (st.gust.k) { ctx.strokeStyle = `rgba(255,255,255,${0.5 * Math.abs(st.gust.k)})`; ctx.lineWidth = 2; ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const y = V.y + (i + 0.5) / 9 * V.h, x = V.x + (((i * 173 + t * 620 * st.gust.d) % V.w) + V.w) % V.w; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 40, y - 7, x + 80, y + Math.sin(t * 3 + i) * 5); ctx.stroke(); } } }
    if (st.rung && st.part <= 2 && st.up > 0.5 && Cam.see(90.5 * T, Cam.view().y + 200, 400)) { ctx.strokeStyle = 'rgba(255,244,200,0.35)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; for (let i = 0; i < 12; i++) { const x = CB.tower.x0 + 24 + i * 31, y = V.y + V.h - ((i * 137 + t * 420) % (V.h + 100)); if (y > 46 * T) continue; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8 * Math.sin(t * 3 + i), y + 30, x, y + 64); ctx.stroke(); } }
    // the melting light rolls in from the left
    if (st.front && !st.done) { const x = st.front; if (x > V.x - 200) { const g = ctx.createLinearGradient(x - 260, 0, x + 60, 0); g.addColorStop(0, 'rgba(255,190,90,0.26)'); g.addColorStop(0.75, 'rgba(255,226,150,0.4)'); g.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = g; ctx.fillRect(V.x - 10, V.y, x + 60 - V.x + 10, V.h); Lumen.lamp(x, CB.way.y - 30, 200, '#ffb04a', 0.5); } }
  },
  hud() {
    const st = G.mst; HUD.count(0, c => PICKUP_ART.star(c, 0), Pickups.got, Pickups.total); if (G.mode !== 'play') return;
    for (const p of G.players) { const o = other(p); if (p.alive && o.alive && st.ask[o.id] > (st.part < 1 ? 0.35 : 1.3) && st.puffs[p.id] >= 1 && !this.flying(o.id)) HUD.prompt(p.id, 'act', 'Cloud for ' + NAMES[o.id] + '!'); }
    if (st.part === 1 && !st.rung) HUD.point(CB.tower.bell[0], CB.tower.bell[1] + 12, {});
    const q = st.whale; if (q.st === 'wait') for (const p of G.players) if (p.alive && p.onMover !== q) HUD.point(q.x + 120, q.y - 6, { id: p.id, text: 'All aboard!' });
  },
};
