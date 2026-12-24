/* Pip & Bo - Level 21-2 Kite Tandem (team, World 21 Sky Kingdom). Rebuilt Dec 2026.

   The evening of the kite festival. One hero runs over the roofs of the hill town with the string (the runner, Pip), the
   other flies the kite at the end of it (the flyer, Bo). The same two jobs from start to finish, one long run:

   THE RUNNER is a normal hero (run, jump). Holding the action in the air holds the string: the kite carries them. They sink
     slowly, drift toward the kite, and rise while the flyer pulls up, as long as there is wind (KT.lift seconds, full
     again on firm ground or in a warm draught).
   THE FLYER flies anywhere within the string's length (KT.L). The action is a swoop: a dash that scatters crows and rips
     through washing. Anything else it hits tangles the kite for a moment: it drops, and so does whoever hangs on it.
     A runner who keeps running gets it up again sooner.
   A runner who falls is caught by the string and hauled back up (counts as a fall).

   The way (x in tiles): 0 Workshop Row; 89 Laundry Market (washing lines, crows, bouncy awnings); 187 Mill Hill (ride the
   sails up); 310 Lantern Canal (the flyer takes fire from a brazier to the paper lanterns, a lit one carries the runner up);
   404 the great dragon kite tears loose and chases the runner over the roofs; 562 the runner lands on its back: now the
   flyer leads the dragon through the masts of the harbour and the runner stamps out the sparks on its paper; 674 Festival
   Square: the flyer brings the three rope ends down, the runner ties them.
   MODES.kite.plan() tells the computer brain what comes next. KTart: painters (houses are put together from 60 px pieces). */
'use strict';

const KT = {
  cols: 712, rows: 28, L: 235, lift: 1.4, sink: 112, rise: 160, fly: 305, dash: 640, water: 24 * T, harbour: 21.3 * T,
  // the roofs: [x, width, y, colour, house style]
  roofs: [
    [0, 24, 19, 0], [27, 14, 19, 1], [44, 12, 17, 2], [70, 16, 18, 3], [89, 12, 20, 4], [104, 14, 13, 0], [134, 18, 16, 1], [170, 14, 15, 2],
    [187, 10, 20, 3], [210, 12, 8, 4], [240, 8, 17, 0], [264, 12, 8, 1], [296, 14, 14, 2], [346, 10, 9, 3], [388, 12, 10, 4], [404, 18, 13, 0],
    [425, 14, 14, 1], [442, 10, 16, 2], [466, 12, 15, 3], [485, 10, 11, 4], [511, 10, 15, 0], [524, 8, 17, 1], [548, 14, 14, 2], [674, 38, 17, 3],
  ],
  chimneys: [[34, 19, 2], [78, 18, 2], [140, 16, 2], [146, 16, 3], [176, 15, 2], [303, 14, 2], [431, 14, 2], [471, 15, 2], [528, 17, 2]],   // [x, roof's y, height]
  awnings: [[99, 19, 84], [160, 20, 96], [481, 20, 84]],                      // [middle, y, width in px]: they bounce
  mills: [[203.5, 14.6, 5.5, 0.62, true], [256, 13.6, 5.5, 0.62, true], [286, 20.5, 6, 0.8, false]],   // [x, y, reach, speed, boards to ride on]
  drafts: [[62, 5, 19], [126, 4, 18], [231, 4, 19], [286, 2, 13], [459, 4, 20], [503, 3, 18], [540, 4, 20]],   // warm air: [x, top, foot]
  wash: [[108, 114, 7], [121, 129, 9], [150, 158, 8], [162, 168, 12], [246, 252, 8], [447, 455, 9], [514, 520, 9]],
  crows: [[92, 12, 2], [137, 8, 3], [181, 8, 3], [243, 9, 3], [299, 6, 3], [351, 2, 3]],
  bowls: [[307, 14], [324, 17], [334, 17], [352, 9], [370.7, 16.6]],           // fire bowls on a post: [x, y of its foot]
  lanterns: [[319, 19.5, 9], [329, 20, 9], [339, 20, 8], [365, 19, 8], [376.5, 20, 9]],                 // [middle, y at rest, y when it has risen]
  part: [[89, 'Laundry Market', 'Swoop through the washing'], [187, 'Mill Hill', 'Ride the sails up'], [298, 'Lantern Canal', 'Carry fire from the bowl to the lanterns']],
  ride: { x0: 562, x1: 673, v: 232 },
  // the gaps to steer the dragon through: [x, top, foot] of the opening
  gates: [[588, 5, 15], [599, 8.4, 18], [610, 3.8, 13], [620.5, 7.6, 17.4], [631, 3.2, 12.4], [641.5, 7.6, 17.4], [652, 4, 13.8]],
  rings: [682, 689, 696],
};
const KT_LAND = Land.make(KT.cols, KT.rows, m => {
  for (const [x, w, y] of KT.roofs) m.fill(x, y, w, KT.rows - y, '%');
  for (const [x, y, h] of KT.chimneys) m.fill(x, y - h, 1, h, '%');
  m.put(4, 18, '1'); m.put(7, 18, '2'); m.put(706, 16, 'E');
});
(() => {
  const LV = LEVELS.find(l => l.name === 'Kite Tandem');
  for (const k of ['map', 'rooms', 'jobs', 'jobOf', 'jobSwap', 'ownStep', 'ownHUD', 'noFalls', 'roomWord', 'signs', 'howTo', 'legend', 'noTime']) delete LV[k];
  Object.assign(LV, KT_LAND, {
    mode: 'kite', drawn: true, big: true, respawn: 'safe', passPartners: true, recordName: 'Kite Tandem 2', theme: { terrain: 'wood' },
    cam: { zoom: 1, min: 0.8, look: 120, pad: [150, 74], y: 0.6, leash: false },
    act: { label: 'hold' },
    legend: ['<b>Pip</b> <kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>F</kbd> hold in the air: hang on the string', '<b>Bo</b> <kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> fly <kbd>/</kbd> swoop'],
    howTo: ['Pip runs the roofs. For a wide gap: jump and hold the string.', 'Bo flies ahead and pulls up to lift Pip. Swoop to scatter crows and washing.'],
    tip: 'Count it down for the wide gaps: Bo in front first, then Pip jumps.',
    signs: [{ x: 13 * T, y: 19 * T, text: 'Run, and it flies!', post: true }, { x: 50.4 * T, y: 17 * T, text: 'Jump and hold on.\nKite: pull up!', post: true }],
  });
})();
Object.assign(Sfx.extra, {
  ktUp() { this.noise(0.4, { f: 400, to: 1500, vol: 0.05 }); this.tone(330, 0.3, 'triangle', 0.05, 660); },
  ktGrab() { this.noise(0.07, { f: 1900, to: 900, vol: 0.05 }); this.tone(420, 0.09, 'triangle', 0.05, 560); },
  ktDash() { this.noise(0.24, { f: 900, to: 2600, vol: 0.075 }); },
  ktTangle() { this.noise(0.22, { f: 1500, to: 300, vol: 0.1 }); this.tone(320, 0.26, 'sawtooth', 0.04, 110); },
  ktCaw() { this.tone(520, 0.12, 'sawtooth', 0.03, 340); this.tone(480, 0.14, 'sawtooth', 0.03, 300, 0.16); },
  ktBoing() { this.tone(180, 0.26, 'sine', 0.13, 520); this.noise(0.06, { f: 700, vol: 0.04 }); },
  ktFire() { this.noise(0.4, { f: 500, to: 1300, vol: 0.075 }); },
  ktRoar() { this.tone(150, 0.7, 'sawtooth', 0.07, 70); this.tone(226, 0.5, 'square', 0.035, 120); this.noise(0.7, { f: 900, to: 200, vol: 0.11 }); },
  ktSnap() { this.noise(0.09, { f: 3200, to: 700, vol: 0.14 }); this.tone(170, 0.12, 'square', 0.05, 80); },
  ktFizz() { this.noise(0.5, { f: 1500, to: 4200, vol: 0.022 }); },
  ktBang() { this.noise(0.3, { f: 620, to: 90, vol: 0.09 }); this.noise(0.5, { f: 3600, to: 1800, vol: 0.016, at: 0.12 }); },
  ktStamp() { this.noise(0.12, { f: 2200, to: 500, vol: 0.07 }); this.tone(260, 0.07, 'triangle', 0.06, 160); },
  ktTie() { this.tone(392, 0.1, 'triangle', 0.08); this.tone(523, 0.1, 'triangle', 0.08, null, 0.1); this.tone(784, 0.24, 'triangle', 0.08, null, 0.2); },
});

/* ---------- the town in the distance ---------- */
// little houses piled up a hillside; the same seed gives the same houses, so their lights fit
function ktHill(c, w, h, p, o) {
  const R = Brush.rng(o.seed), f = Brush.ridge(o.seed + 2, w, o.base, o.amp, o.n || 2);
  if (!o.lights) Brush.hill(c, w, h, f, { top: o.top, bot: o.bot, tex: 'grass' });
  for (let row = 0; row < o.rows; row++) for (let x = R(0, 40); x < w; x += R(o.s * 0.9, o.s * 1.5)) {
    const s = o.s * (0.8 + row * 0.13), ww = s * R(0.8, 1.15), hh = s * R(0.8, 1.7), y = f(x) + 8 + row * o.s * 1.02, col = R.pick(o.walls), roof = R.pick(o.roofs), flat = R() < 0.3, dome = R() < 0.06, win = [];
    for (let j = 0; j < Math.floor(hh / (s * 0.42)); j++) for (let i = 0; i < 2; i++) win.push([ww * (i ? 0.16 : -0.3), -hh + s * 0.22 + j * s * 0.42, R() < 0.62]);
    p(x, s * 1.6, X => {
      if (!o.lights) {
        const g = c.createLinearGradient(X - ww / 2, 0, X + ww / 2, 0); g.addColorStop(0, Brush.dark(col, 0.22)); g.addColorStop(1, Brush.lite(col, 0.18)); c.fillStyle = g; c.fillRect(X - ww / 2, y - hh, ww, hh + s);
        c.fillStyle = roof; if (dome) { c.beginPath(); c.arc(X, y - hh, ww * 0.42, 3.14, 6.29); c.fill(); c.fillRect(X - 1, y - hh - ww * 0.62, 2, ww * 0.25); } else if (flat) { c.fillRect(X - ww / 2 - 2, y - hh - 4, ww + 4, 5); } else { c.beginPath(); c.moveTo(X - ww / 2 - 3, y - hh + 1); c.lineTo(X, y - hh - s * 0.42); c.lineTo(X + ww / 2 + 3, y - hh + 1); c.closePath(); c.fill(); c.fillStyle = Brush.a('#ffffff', 0.18); c.beginPath(); c.moveTo(X, y - hh - s * 0.42); c.lineTo(X + ww / 2 + 3, y - hh + 1); c.lineTo(X + ww * 0.1, y - hh + 1); c.closePath(); c.fill(); }
      }
      for (const [dx, dy, on] of win) { if (o.lights && !on) continue; c.fillStyle = o.lights ? '#ffcf73' : Brush.a('#33405f', 0.55); c.fillRect(X + dx, y + dy, ww * 0.16, s * 0.2); if (o.lights) { c.fillStyle = 'rgba(255,190,90,0.22)'; c.fillRect(X + dx - 2, y + dy - 2, ww * 0.16 + 4, s * 0.2 + 4); } }
    });
    if (!o.lights && R() < 0.16) p(x + s * 0.7, s, X => Brush.tree(c, X, y + 4, s * R(0.9, 1.5), { leaf: '#5d9a5a' }, Math.floor(x), R() < 0.4 ? 'poplar' : 'oak'));
  }
}
const KT_WALL = ['#f3e2c6', '#f0c9a4', '#e7b5a2', '#cfd9c9', '#e9d3e0', '#f7ead2'], KT_ROOF = ['#c8604a', '#b5523f', '#d98452', '#5f7f9c', '#8c5a86'];
const KT_H1 = { seed: 11, base: 300, amp: 74, rows: 5, s: 26, top: '#8fbf8a', bot: '#5f9a78', walls: KT_WALL, roofs: KT_ROOF }, KT_H2 = { seed: 23, base: 392, amp: 52, rows: 4, s: 44, n: 3, top: '#7bb07a', bot: '#3f7a66', walls: KT_WALL, roofs: KT_ROOF };
SkyVista.sets.town = [
  { par: 0.05, up: 0.02, w: 1.4, paint(c, w, h) { Brush.range(c, w, h, { base: 330, amp: 120, n: 4, seed: 4, col: '#8fa6d0', lite: '#bccbe6', dark: '#6f86b8', snow: '#f4f8ff' }); const g = c.createLinearGradient(0, 330, 0, h); g.addColorStop(0, '#7fb4d8'); g.addColorStop(1, '#4f86b8'); c.fillStyle = g; c.fillRect(0, 356, w, h); c.fillStyle = 'rgba(255,255,255,0.35)'; const R = Brush.rng(3); for (let i = 0; i < 70; i++) c.fillRect(R(0, w), R(360, h), R(10, 46), 1.4); } },
  { par: 0.13, up: 0.05, w: 1.5, paint(c, w, h, R, p) { ktHill(c, w, h, p, KT_H1); } },
  { par: 0.13, up: 0.05, w: 1.5, glow: 0.42, paint(c, w, h, R, p) { ktHill(c, w, h, p, Object.assign({ lights: true }, KT_H1)); } },
  { par: 0.28, up: 0.1, w: 1.8, paint(c, w, h, R, p) { ktHill(c, w, h, p, KT_H2); } },
  { par: 0.28, up: 0.1, w: 1.8, glow: 0.6, paint(c, w, h, R, p) { ktHill(c, w, h, p, Object.assign({ lights: true }, KT_H2)); } },
];
const KT_SKY = [ // [x in tiles, the vista's look (lit: the windows in the distance), the light]
  [0, { sky: ['#3f8fe0', '#8fd0f4', '#e3f2f2', '#ffeccb'], sun: [742, 104, 32, '#ffe7a0'], haze: '#dcebf4', fog: 0.62, shade: ['#ffe2b0', 0.05], stars: 0, lit: 0 }, { day: 1, dayCol: '#fff8ec', sun: [742, 104], sunCol: '#ffedc0', rays: 0.26, mist: 0.03, mistCol: '#fff4e4', hazeCol: '#ffe9cb', shadowTint: '#3a3a78', vignette: 0.24, caustics: 0 }],
  [150, { sky: ['#3a78cc', '#83bce6', '#ffe6b0', '#ffc885'], sun: [716, 196, 38, '#ffd37c'], haze: '#ffd9ac', fog: 0.56, shade: ['#ffb070', 0.14], stars: 0, lit: 0 }, { day: 1, dayCol: '#ffeed4', sun: [716, 196], sunCol: '#ffd894', rays: 0.34, mist: 0.04, mistCol: '#ffe3bc', hazeCol: '#ffd9a8', shadowTint: '#46326e', vignette: 0.28, caustics: 0 }],
  [250, { sky: ['#3d3f95', '#a45a9c', '#ff8f66', '#ffcf7c'], sun: [672, 330, 52, '#ffb04c'], haze: '#ff9f7c', fog: 0.44, shade: ['#8c3f7c', 0.32], stars: 0.15, lit: 0.55 }, { day: 0.95, dayCol: '#ffdcc6', sun: [672, 330], sunCol: '#ff9f58', rays: 0.4, mist: 0.05, mistCol: '#ffa98c', hazeCol: '#ff9f7c', shadowTint: '#3a1a58', vignette: 0.32, caustics: 0 }],
  [335, { sky: ['#1b1d5c', '#4a3388', '#a8528e', '#f28a6c'], sun: [640, 470, 50, '#ff8f58'], haze: '#8a4a90', fog: 0.34, shade: ['#38246e', 0.55], stars: 0.6, lit: 0.9 }, { day: 0.86, dayCol: '#d9c2ee', sun: [640, 440], sunCol: '#e07a84', rays: 0.14, mist: 0.05, mistCol: '#9a5aa8', hazeCol: '#8a4a90', shadowTint: '#1c1048', vignette: 0.36, caustics: 0 }],
  [404, { sky: ['#0a0f38', '#1b2260', '#3a3a86', '#6a549c'], sun: [214, 96, 30, '#e6ecff'], moon: true, haze: '#34388a', fog: 0.5, shade: ['#171d58', 0.66], stars: 1, lit: 1 }, { day: 0.8, dayCol: '#bccbff', sun: [214, 96], sunCol: '#cfdcff', rays: 0.1, mist: 0.03, mistCol: '#5a5fb4', hazeCol: '#3d3f8c', shadowTint: '#0a0e3c', vignette: 0.38, caustics: 0 }],
  [712, { sky: ['#0a0f38', '#1b2260', '#453a8c', '#8a5a9c'], sun: [214, 96, 30, '#e6ecff'], moon: true, haze: '#34388a', fog: 0.5, shade: ['#171d58', 0.62], stars: 1, lit: 1 }, { day: 0.82, dayCol: '#c4d0ff', sun: [214, 96], sunCol: '#cfdcff', rays: 0.1, mist: 0.03, mistCol: '#5a5fb4', hazeCol: '#3d3f8c', shadowTint: '#0a0e3c', vignette: 0.36, caustics: 0 }],
];

/* ---------- painters ---------- */
const KT_COL = [
  { wall: '#f0d3a8', trim: '#c8604a', roof: '#d2664c', wood: '#8a5a38', shut: '#3f8f8a' }, { wall: '#e8a78c', trim: '#a9483c', roof: '#b9503e', wood: '#7a4a34', shut: '#f3e2c6' },
  { wall: '#cbd9cc', trim: '#5c7f9c', roof: '#5f86a4', wood: '#6e5140', shut: '#d9764e' }, { wall: '#f2e6cf', trim: '#b8733a', roof: '#cf8a45', wood: '#86583a', shut: '#7a5a9c' }, { wall: '#dcbfd6', trim: '#84507e', roof: '#955a8c', wood: '#704a44', shut: '#e8b84e' },
];
const KTart = {
  // a 60 px wide piece of house front, 330 deep, its top just under the roof's edge. kind 0..5; lit: only what shines at night
  wall(c, k, i, lit) {
    const P = KT_COL[k], R = Brush.rng(k * 7 + i + 1), H0 = 330;
    if (!lit) {
      c.fillStyle = P.wall; c.fillRect(0, 0, 60.5, H0); for (let n = 0; n < 9; n++) { c.fillStyle = Brush.a(R() < 0.5 ? '#ffffff' : Brush.dark(P.wall, 0.3), R(0.06, 0.16)); c.beginPath(); c.ellipse(R(0, 60), R(20, H0), R(8, 24), R(5, 16), 0, 0, 6.3); c.fill(); }
      let g = c.createLinearGradient(0, 0, 0, 40); g.addColorStop(0, 'rgba(40,20,60,0.42)'); g.addColorStop(1, 'rgba(40,20,60,0)'); c.fillStyle = g; c.fillRect(0, 0, 60.5, 40); g = c.createLinearGradient(0, 100, 0, H0); g.addColorStop(0, 'rgba(50,30,80,0)'); g.addColorStop(1, 'rgba(50,30,80,0.5)'); c.fillStyle = g; c.fillRect(0, 0, 60.5, H0);
      if (i === 5) { c.fillStyle = P.wood; for (const x of [2, 54]) c.fillRect(x, 0, 5, H0); for (const y of [92, 184, 276]) c.fillRect(0, y, 60.5, 5); }
      for (let n = 0; n < 5; n++) { const x = R(4, 50), y = R(30, 300); c.strokeStyle = Brush.a(Brush.dark(P.wall, 0.4), 0.45); c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 7, y); c.lineTo(x + 7, y + 4); c.lineTo(x + 13, y + 4); c.stroke(); }
    }
    for (let f = 0; f < 3; f++) {
      const y = 34 + f * 92, on = (k * 3 + i * 5 + f * 7) % 5 !== 0, kind = i === 5 ? 0 : (i + f * 2) % 5;
      const glass = (x, yy, w, h, round) => { c.beginPath(); if (round) { c.moveTo(x, yy + h); c.lineTo(x, yy + w / 2); c.arc(x + w / 2, yy + w / 2, w / 2, 3.1416, 0); c.lineTo(x + w, yy + h); c.closePath(); } else c.rect(x, yy, w, h); if (lit) { if (on) { const g = c.createLinearGradient(0, yy, 0, yy + h); g.addColorStop(0, '#ffe9a8'); g.addColorStop(1, '#ffb450'); c.fillStyle = g; c.fill(); c.fillStyle = 'rgba(150,80,40,0.35)'; c.fillRect(x + w * 0.62, yy + h * 0.45, w * 0.2, h * 0.55); c.fillStyle = 'rgba(120,60,40,0.7)'; c.fillRect(x + w / 2 - 1, yy, 2, h); c.fillRect(x, yy + h * 0.45, w, 2); } return; } const g = c.createLinearGradient(x, yy, x + w, yy + h); g.addColorStop(0, '#2f3c62'); g.addColorStop(0.55, '#4f6a94'); g.addColorStop(1, '#8fb4cc'); c.fillStyle = g; c.fill(); c.strokeStyle = Brush.lite(P.wall, 0.5); c.lineWidth = 3.4; c.stroke(); c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + w / 2, yy + 2); c.lineTo(x + w / 2, yy + h); c.moveTo(x, yy + h * 0.45); c.lineTo(x + w, yy + h * 0.45); c.stroke(); };
      if (kind === 0) { glass(20, y, 20, 32); if (!lit) for (const s of [0, 1]) { const x = s ? 43 : 7; c.fillStyle = P.shut; c.fillRect(x, y - 2, 10, 36); c.fillStyle = Brush.a(Brush.dark(P.shut, 0.45), 0.5); for (let j = 0; j < 7; j++) c.fillRect(x + 1.5, y + 1 + j * 5, 7, 1.6); } }
      if (kind === 1) { glass(18, y - 2, 24, 36, true); if (!lit) { c.fillStyle = P.wood; c.fillRect(12, y + 35, 36, 8); Brush.grass(c, 12, 48, () => y + 36, 7, ['#4f9a4f', '#7cc45c'], f + i); for (let j = 0; j < 9; j++) { c.fillStyle = ['#ff7f8f', '#ffd447', '#ffffff', '#ff9ad0'][(j + i) % 4]; circleOn(c, 14 + j * 4, y + 31 + (j % 3) * 2.4, 2.4); c.fill(); } } }
      if (kind === 2) { glass(18, y - 8, 24, 48); if (!lit) { c.fillStyle = Brush.dark(P.trim, 0.1); c.fillRect(4, y + 40, 52, 5); c.strokeStyle = '#4a3a50'; c.lineWidth = 2; c.beginPath(); c.moveTo(5, y + 24); c.lineTo(55, y + 24); for (let x = 6; x < 56; x += 7) { c.moveTo(x, y + 24); c.lineTo(x, y + 40); } c.stroke(); for (let j = 0; j < 5; j++) { c.fillStyle = j % 2 ? '#fff3dc' : P.trim; c.beginPath(); c.moveTo(10 + j * 8, y - 14); c.lineTo(18 + j * 8, y - 14); c.lineTo(20 + (j - 0.4) * 9, y - 2); c.quadraticCurveTo(15 + (j - 0.4) * 9, y + 3, 11 + (j - 0.4) * 9, y - 2); c.closePath(); c.fill(); } } }
      if (kind === 3) { glass(9, y + 2, 14, 22); glass(37, y + 2, 14, 22); if (!lit) for (let j = 0; j < 26; j++) Brush.leaf(c, 24 + R(-7, 14) - (j % 4) * 2, y - 20 + j * 3.4, R(5, 9), R(0, 6), R.pick(['#4f8f4c', '#6fae55', '#3c7a4a'])); }
      if (kind === 4) { c.save(); c.beginPath(); c.arc(30, y + 14, 14, 0, 6.3); c.clip(); glass(16, y, 28, 28); c.restore(); if (!lit) { c.strokeStyle = Brush.lite(P.wall, 0.5); c.lineWidth = 3.4; circleOn(c, 30, y + 14, 14); c.stroke(); } }
    }
  },
  // the roof's edge, 60 wide: a walkway of slabs over a row of round tiles. Origin: the line you walk on
  eave(c, k) {
    const P = KT_COL[k], g = c.createLinearGradient(0, 0, 0, 10); g.addColorStop(0, Brush.lite(P.wall, 0.45)); g.addColorStop(1, Brush.dark(P.wall, 0.12)); c.fillStyle = g; c.fillRect(0, 0, 60.5, 11); c.fillStyle = Brush.a('#ffffff', 0.5); c.fillRect(0, 0, 60.5, 2); c.strokeStyle = Brush.a(Brush.dark(P.wall, 0.5), 0.5); c.lineWidth = 1.2; for (const x of [0.6, 30]) { c.beginPath(); c.moveTo(x, 1); c.lineTo(x, 11); c.stroke(); }
    c.fillStyle = Brush.dark(P.roof, 0.42); c.fillRect(0, 10, 60.5, 13); for (let i = 0; i < 6; i++) { const x = i * 10 + 5, q = c.createLinearGradient(x - 5, 0, x + 5, 0); q.addColorStop(0, Brush.dark(P.roof, 0.22)); q.addColorStop(0.6, Brush.lite(P.roof, 0.24)); q.addColorStop(1, P.roof); c.fillStyle = q; c.beginPath(); c.moveTo(x - 5, 11); c.lineTo(x + 5, 11); c.lineTo(x + 5, 21); c.arc(x, 21, 5, 0, 3.1416); c.closePath(); c.fill(); c.fillStyle = Brush.a(Brush.dark(P.roof, 0.6), 0.8); circleOn(c, x, 21, 2.6); c.fill(); }
  },
  corner(c, k) { const P = KT_COL[k]; c.fillStyle = Brush.dark(P.wall, 0.2); c.fillRect(0, 22, 7, 308); for (let y = 26; y < 330; y += 22) { c.fillStyle = Brush.lite(P.wall, 0.34); c.fillRect(0, y, 12, 15); c.fillStyle = Brush.a(Brush.dark(P.wall, 0.4), 0.35); c.fillRect(0, y + 13, 12, 2); } c.fillStyle = Brush.dark(P.roof, 0.2); rrOn(c, -7, 0, 12, 25, 4); c.fill(); c.fillStyle = Brush.lite(P.roof, 0.3); rrOn(c, -6, 1, 9, 5, 2); c.fill(); },
  // a loft standing at the back of a roof. Origin: its foot's middle
  loft(c, w, h, k, seed) {
    const P = KT_COL[k], R = Brush.rng(seed), g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, Brush.dark(P.wall, 0.34)); g.addColorStop(1, Brush.dark(P.wall, 0.08)); c.fillStyle = g; c.fillRect(-w / 2, -h, w, h);
    c.fillStyle = Brush.dark(P.wall, 0.4); c.fillRect(-w / 2, -5, w, 5);
    const n = Math.max(1, Math.round(w / 52)); for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * w / n; if (i === seed % n) { c.fillStyle = P.wood; rrOn(c, x - 13, -52, 26, 52, 8); c.fill(); c.fillStyle = Brush.lite(P.wood, 0.2); for (const q of [-9, 1]) c.fillRect(x + q, -46, 7, 40); c.fillStyle = '#ffd98a'; circleOn(c, x + 8, -24, 2); c.fill(); } else { c.fillStyle = '#33405f'; c.fillRect(x - 10, -h * 0.72, 20, 26); c.fillStyle = 'rgba(255,205,115,0.85)'; if (R() < 0.7) c.fillRect(x - 10, -h * 0.72, 20, 26); c.strokeStyle = Brush.lite(P.wall, 0.3); c.lineWidth = 3; c.strokeRect(x - 10, -h * 0.72, 20, 26); c.beginPath(); c.moveTo(x, -h * 0.72); c.lineTo(x, -h * 0.72 + 26); c.stroke(); } }
    const rh = 40 + w * 0.12; c.beginPath(); c.moveTo(-w / 2 - 12, -h + 4); c.lineTo(-w * 0.3, -h - rh); c.lineTo(w * 0.3, -h - rh); c.lineTo(w / 2 + 12, -h + 4); c.closePath(); c.fillStyle = Brush.dark(P.roof, 0.14); c.fill(); c.save(); c.clip(); for (let y = -h - rh, r = 0; y < -h + 6; y += 9, r++) for (let x = -w / 2 - 14 - (r % 2) * 6; x < w / 2 + 14; x += 12) { c.fillStyle = Brush.a(R() < 0.5 ? Brush.lite(P.roof, 0.24) : Brush.dark(P.roof, 0.3), 0.55); c.beginPath(); c.arc(x + 6, y + 3, 5.6, 0, 3.1416); c.fill(); } c.restore(); c.fillStyle = Brush.dark(P.roof, 0.34); c.fillRect(-w * 0.3 - 4, -h - rh - 4, w * 0.6 + 8, 7);
  },
  chimney(c, h, k) { const P = KT_COL[k]; Brush.stones(c, 0, -h, 30, h, Brush.mix(P.roof, '#b98a78', 0.5), h, { row: 10 }); c.fillStyle = Brush.lite(P.wall, 0.1); c.fillRect(-4, -h - 1, 38, 9); c.fillStyle = 'rgba(40,20,50,0.35)'; c.fillRect(-4, -h + 6, 38, 2.4); for (const x of [5, 18]) { c.fillStyle = P.roof; c.fillRect(x, -h - 13, 8, 13); c.fillStyle = Brush.dark(P.roof, 0.5); c.fillRect(x, -h - 13, 8, 3); } },
  awning(c, w) { const n = Math.round(w / 14), s = w / n; c.strokeStyle = '#6b4a36'; c.lineWidth = 4; for (const x of [6, w - 6]) { c.beginPath(); c.moveTo(x, 6); c.lineTo(x, 190); c.stroke(); } for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#fff3dc' : '#e2574c'; c.beginPath(); c.moveTo(i * s, 0); c.lineTo((i + 1) * s, 0); c.lineTo((i + 1) * s, 16); c.arc((i + 0.5) * s, 16, s / 2, 0, 3.1416); c.closePath(); c.fill(); } const g = c.createLinearGradient(0, 0, 0, 22); g.addColorStop(0, 'rgba(255,255,255,0.4)'); g.addColorStop(0.4, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(60,20,50,0.3)'); c.fillStyle = g; c.fillRect(0, 0, w, 22); c.fillStyle = '#a8703f'; c.fillRect(8, 92, w - 16, 8); for (let i = 0; i < 9; i++) { c.fillStyle = ['#ff8f5a', '#ffd447', '#7cc45c', '#e2574c'][i % 4]; circleOn(c, 15 + i * (w - 30) / 8, 87, 6); c.fill(); } Brush.boards(c, 8, 100, w - 16, 60, '#8a5a38', 4, { row: 14 }); },
  // the kite: a silk glider, pointing up. Origin: where the flyer's belly is. fire: its tail burns
  kite(c, id) {
    const a = id ? ['#3f8fe8', '#ffd447', '#ffffff', '#1f4f9c'] : ['#ff7f48', '#ffe08a', '#ffffff', '#9c3a1c']; c.lineJoin = 'round';
    const wing = s => { c.beginPath(); c.moveTo(0, -34); c.quadraticCurveTo(s * 30, -34, s * 60, -6); c.quadraticCurveTo(s * 40, 0, s * 26, 14); c.quadraticCurveTo(s * 12, 10, 0, 24); c.closePath(); };
    for (const s of [-1, 1]) { wing(s); c.fillStyle = a[0]; c.fill(); c.save(); wing(s); c.clip(); c.fillStyle = a[1]; c.beginPath(); c.moveTo(0, -34); c.lineTo(s * 60, -6); c.lineTo(s * 26, 14); c.closePath(); c.fill(); c.fillStyle = a[2]; c.beginPath(); c.moveTo(0, -14); c.lineTo(s * 44, -8); c.lineTo(s * 26, 16); c.lineTo(0, 6); c.closePath(); c.fill(); c.fillStyle = a[0]; circleOn(c, s * 25, -3, 6); c.fill(); c.fillStyle = '#ffffff'; circleOn(c, s * 26.5, -4.4, 2); c.fill(); if (s < 0) { c.fillStyle = 'rgba(30,20,70,0.16)'; c.fillRect(-64, -40, 64, 80); } c.restore(); wing(s); c.strokeStyle = a[3]; c.lineWidth = 2.2; c.stroke(); c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -34); c.lineTo(s * 26, 14); c.moveTo(0, 0); c.lineTo(s * 58, -6); c.stroke(); }
    c.lineWidth = 3; c.strokeStyle = '#8a5a38'; c.beginPath(); c.moveTo(0, -36); c.lineTo(0, 26); c.stroke();
  },
  fish(c, t, col, s = 1) { c.save(); c.scale(s, s); const w = k => Math.sin(t * 4 - k * 0.7) * k * 1.5; for (const [d, q] of [[0, col], [-5, Brush.lite(col, 0.45)]]) { c.fillStyle = q; c.beginPath(); c.moveTo(0, -13 - d * 0.6); for (let k = 1; k <= 8; k++) c.lineTo(-k * 12, -12 + k * 0.8 - d * 0.4 + w(k)); c.lineTo(-114, -16 + w(8)); c.lineTo(-104, 2 + w(8)); c.lineTo(-114, 18 + w(8)); for (let k = 8; k >= 1; k--) c.lineTo(-k * 12, 12 - k * 0.8 + d * 0.4 + w(k)); c.lineTo(0, 13 + d * 0.6); c.closePath(); c.fill(); } c.fillStyle = '#ffffff'; circleOn(c, -10, -3, 5.4); c.fill(); c.fillStyle = '#2a2140'; circleOn(c, -9, -3, 2.6); c.fill(); c.strokeStyle = Brush.a('#ffffff', 0.7); c.lineWidth = 1.4; for (let k = 2; k < 8; k++) { c.beginPath(); c.arc(-k * 12, w(k), 6, -1.2, 1.2); c.stroke(); } c.restore(); },
  // a big paper lantern somebody can stand on. Origin: the middle of its top board; lit 0..1
  lantern(c, lit) {
    const g = c.createLinearGradient(0, 10, 0, 74); if (lit) { g.addColorStop(0, '#ff9a4a'); g.addColorStop(0.5, '#ffe2a0'); g.addColorStop(1, '#ff8a3a'); } else { g.addColorStop(0, '#d9604c'); g.addColorStop(0.5, '#e98a6c'); g.addColorStop(1, '#a8443c'); }
    c.fillStyle = g; c.beginPath(); c.moveTo(-32, 9); c.quadraticCurveTo(-64, 42, -30, 74); c.lineTo(30, 74); c.quadraticCurveTo(64, 42, 32, 9); c.closePath(); c.fill(); c.strokeStyle = lit ? 'rgba(200,80,30,0.45)' : 'rgba(90,24,40,0.42)'; c.lineWidth = 1.5; for (let i = 1; i < 6; i++) { const y = 9 + i * 11, b = 33 + Math.sin(i / 6 * 3.14) * 15; c.beginPath(); c.moveTo(-b, y); c.quadraticCurveTo(0, y + 5, b, y); c.stroke(); }
    c.fillStyle = lit ? '#fff6d0' : '#f6c9a4'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.57 + i * 0.628, r = i % 2 ? 6 : 13; c.lineTo(Math.cos(a) * r, 41 + Math.sin(a) * r); } c.closePath(); c.fill();
    c.fillStyle = '#5b3530'; rrOn(c, -28, 73, 56, 7, 3); c.fill(); c.fillStyle = '#8a5a38'; rrOn(c, -56, 0, 112, 11, 4); c.fill(); c.fillStyle = '#c08a54'; rrOn(c, -56, 0, 112, 4, 2); c.fill(); c.strokeStyle = '#ffd447'; c.lineWidth = 2; for (const x of [-8, 0, 8]) { c.beginPath(); c.moveTo(x, 80); c.lineTo(x * 1.3, 97); c.stroke(); }
  },
  bowl(c) { Brush.beam(c, 0, 0, 0, -96, 9, '#6b4a36', 3); c.fillStyle = '#4a4660'; c.beginPath(); c.moveTo(-26, -112); c.quadraticCurveTo(0, -78, 26, -112); c.closePath(); c.fill(); c.fillStyle = '#7d7898'; c.fillRect(-28, -116, 56, 6); c.fillStyle = '#ffd447'; c.fillRect(-28, -110, 56, 2); },
  flame(c, t, s) { for (const [q, col] of [[1, 'rgba(255,110,40,0.85)'], [0.7, 'rgba(255,190,70,0.95)'], [0.4, '#fff6d0']]) { c.fillStyle = col; c.beginPath(); c.moveTo(-14 * s * q, 0); c.quadraticCurveTo(-17 * s * q, -20 * s * q, Math.sin(t * 9) * 4 * s, (-42 - Math.sin(t * 13) * 5) * s * q); c.quadraticCurveTo(17 * s * q, -20 * s * q, 14 * s * q, 0); c.closePath(); c.fill(); } },
  // the great dragon kite: hoops of silk, each with a fin and a lamp inside. Origin: the hoop's middle
  hoop(c, i, tail) {
    const col = ['#ff5f4a', '#ffb03a', '#2fb0a4'][i % 3], r = tail ? 25 - tail * 4 : 31; c.lineJoin = 'round';
    c.fillStyle = Brush.dark(col, 0.24); c.beginPath(); c.moveTo(-r * 0.7, -r * 0.7); c.quadraticCurveTo(-r * 0.3, -r * 1.75, r * 0.5, -r * 1.62); c.quadraticCurveTo(r * 0.2, -r * 1.1, r * 0.75, -r * 0.7); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-r * 0.4, r * 0.8); c.lineTo(0, r * 1.36); c.lineTo(r * 0.4, r * 0.8); c.closePath(); c.fill();
    const g = c.createRadialGradient(r * 0.1, -r * 0.1, 2, 0, 0, r * 1.2); g.addColorStop(0, '#fff3c4'); g.addColorStop(0.42, Brush.lite(col, 0.3)); g.addColorStop(1, Brush.dark(col, 0.16)); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, r * 1.12, r, 0, 0, 6.3); c.fill();
    c.strokeStyle = Brush.a('#fff3dc', 0.85); c.lineWidth = 2.4; for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) { c.beginPath(); c.arc(j * r * 0.6 + (k % 2) * 5, k * r * 0.5 + r * 0.1, r * 0.28, 0.2, 2.9); c.stroke(); } c.strokeStyle = Brush.dark(col, 0.5); c.lineWidth = 2.6; c.beginPath(); c.ellipse(0, 0, r * 1.12, r, 0, 0, 6.3); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(0, -r * 0.72, r * 0.72, r * 0.16, 0, 0, 6.3); c.fill();
  },
  // origin: where the head joins the neck, looking right
  head(c) {
    c.lineJoin = 'round'; const ink = '#7a1f2c';
    for (const [x, a, l] of [[-16, -2.3, 60], [-4, -2.0, 52]]) { c.strokeStyle = ink; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, -34); c.quadraticCurveTo(x + Math.cos(a) * l * 0.4 - 6, -34 - l * 0.7, x + Math.cos(a) * l, -34 + Math.sin(a) * l); c.stroke(); c.strokeStyle = '#ffd98a'; c.lineWidth = 6.4; c.stroke(); }
    for (let i = 0; i < 7; i++) { const a = 2.1 + i * 0.36, r = 56 + (i % 2) * 14; c.fillStyle = i % 2 ? '#ffb03a' : '#2fb0a4'; c.beginPath(); c.moveTo(Math.cos(a - 0.2) * 34, Math.sin(a - 0.2) * 34); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.lineTo(Math.cos(a + 0.2) * 34, Math.sin(a + 0.2) * 34); c.closePath(); c.fill(); }
    const path = () => { c.beginPath(); c.moveTo(-36, 6); c.bezierCurveTo(-40, -36, -4, -48, 24, -38); c.bezierCurveTo(44, -32, 52, -20, 74, -20); c.bezierCurveTo(96, -20, 102, -2, 92, 8); c.lineTo(20, 14); c.lineTo(-20, 30); c.closePath(); }; path(); const g = c.createLinearGradient(0, -46, 0, 26); g.addColorStop(0, '#ff8a5c'); g.addColorStop(0.6, '#f0513f'); g.addColorStop(1, '#b52f3c'); c.fillStyle = g; c.fill(); c.strokeStyle = ink; c.lineWidth = 3; c.stroke(); c.save(); path(); c.clip(); c.strokeStyle = 'rgba(255,240,200,0.55)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-26 + (i % 5) * 13, -20 + Math.floor(i / 5) * 16, 7, 0.2, 2.9); c.stroke(); } c.restore();
    c.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(30 + i * 13, 11 - i); c.lineTo(36 + i * 13, 23 - i); c.lineTo(42 + i * 13, 10 - i); c.closePath(); c.fill(); }
    c.fillStyle = ink; c.beginPath(); c.ellipse(84, -10, 5, 3.4, -0.4, 0, 6.3); c.fill();
    c.fillStyle = '#fff3c4'; circleOn(c, 26, -30, 15); c.fill(); c.strokeStyle = ink; c.lineWidth = 3; c.stroke(); c.fillStyle = '#ffb03a'; c.beginPath(); c.moveTo(6, -44); c.quadraticCurveTo(28, -58, 50, -36); c.lineTo(46, -31); c.quadraticCurveTo(28, -46, 10, -36); c.closePath(); c.fill(); c.stroke();
  },
  jaw(c) { c.lineJoin = 'round'; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(20, 22, 66, 12); c.quadraticCurveTo(76, 6, 70, -2); c.lineTo(10, -4); c.closePath(); c.fillStyle = '#d9414a'; c.fill(); c.strokeStyle = '#7a1f2c'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(24 + i * 12, -2); c.lineTo(29 + i * 12, -12); c.lineTo(34 + i * 12, -2); c.closePath(); c.fill(); } c.fillStyle = '#ffd98a'; c.beginPath(); c.moveTo(20, 14); c.lineTo(26, 40); c.lineTo(34, 17); c.lineTo(42, 36); c.lineTo(48, 15); c.closePath(); c.fill(); },
  mast(c, h, up) { Brush.beam(c, 0, 0, 0, up ? h : -h, 11, '#7a5038', 5); },
  barge(c, k) { c.fillStyle = ['#8c3f4a', '#3f6a8c', '#4a7a5c'][k % 3]; c.beginPath(); c.moveTo(-150, -34); c.quadraticCurveTo(0, -16, 150, -34); c.quadraticCurveTo(128, 30, 96, 34); c.lineTo(-96, 34); c.quadraticCurveTo(-128, 30, -150, -34); c.closePath(); c.fill(); c.fillStyle = '#ffe0a0'; c.fillRect(-142, -33, 284, 4); Brush.boards(c, -56, -84, 112, 56, '#b9844c', k + 3, { row: 14 }); c.fillStyle = '#d2664c'; c.beginPath(); c.moveTo(-72, -80); c.quadraticCurveTo(0, -122, 72, -80); c.closePath(); c.fill(); c.fillStyle = '#ffce73'; for (const x of [-38, -8, 22]) c.fillRect(x, -70, 18, 20); },
  shirt(c, i) { const col = ['#e2574c', '#ffd447', '#5aa6e8', '#ffffff', '#8fd06a', '#f0a0c4'][i % 6]; c.fillStyle = col; c.beginPath(); if (i % 3 === 0) { c.moveTo(-9, 0); c.lineTo(9, 0); c.lineTo(17, 8); c.lineTo(11, 14); c.lineTo(9, 11); c.lineTo(9, 30); c.lineTo(-9, 30); c.lineTo(-9, 11); c.lineTo(-11, 14); c.lineTo(-17, 8); } else if (i % 3 === 1) { c.rect(-13, 0, 26, 34); } else { c.moveTo(-5, 0); c.lineTo(4, 0); c.lineTo(4, 18); c.lineTo(12, 23); c.lineTo(10, 29); c.lineTo(-5, 27); } c.closePath(); c.fill(); c.fillStyle = 'rgba(40,20,70,0.16)'; c.fillRect(-3, 2, 3, 24); c.fillStyle = '#8a5a38'; c.fillRect(-8, -3, 3, 6); c.fillRect(5, -3, 3, 6); },
  // a burst of fireworks, u 0..1 through its life
  fire(c, x, y, u, col, r, seed) { if (u <= 0 || u >= 1) return; const e = 1 - Math.pow(1 - Math.min(1, u * 1.5), 3), a = 1 - u * u, n = 22; c.lineCap = 'round'; for (const [k, w] of [[1, 2.4], [0.58, 2]]) for (let i = 0; i < n; i++) { const q = i / n * 6.283 + k + seed, rr1 = r * e * k * (0.92 + (i * 7 % 5) * 0.035), dx = Math.cos(q), dy = Math.sin(q), dr = u * u * r * 0.42; c.strokeStyle = rgbaOf(k === 1 ? col : '#fff3c4', a * 0.9); c.lineWidth = w; c.beginPath(); c.moveTo(x + dx * rr1 * (0.72 + u * 0.2), y + dy * rr1 * (0.72 + u * 0.2) + dr * 0.7); c.lineTo(x + dx * rr1, y + dy * rr1 + dr); c.stroke(); } },
  tower(c) { // the clock tower on the square, 520 high. Origin: its foot's middle
    Brush.stones(c, -70, -400, 140, 400, '#cdb796', 5, { row: 18 }); const g = c.createLinearGradient(-70, 0, 70, 0); g.addColorStop(0, 'rgba(40,20,70,0.4)'); g.addColorStop(0.6, 'rgba(40,20,70,0)'); g.addColorStop(1, 'rgba(255,230,180,0.2)'); c.fillStyle = g; c.fillRect(-70, -400, 140, 400); c.fillStyle = '#b8733a'; for (const y of [-404, -280, -140]) c.fillRect(-78, y, 156, 11); c.beginPath(); c.moveTo(-88, -400); c.quadraticCurveTo(-16, -440, 0, -536); c.quadraticCurveTo(16, -440, 88, -400); c.closePath(); c.fillStyle = '#5f86a4'; c.fill(); c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.moveTo(0, -536); c.quadraticCurveTo(16, -440, 88, -400); c.lineTo(30, -400); c.closePath(); c.fill(); c.fillStyle = '#ffd447'; circleOn(c, 0, -540, 7); c.fill();
    c.fillStyle = '#6b4a36'; circleOn(c, 0, -338, 50); c.fill(); c.fillStyle = '#fff6dc'; circleOn(c, 0, -338, 42); c.fill(); c.strokeStyle = '#3a2a40'; c.lineWidth = 4; for (let i = 0; i < 12; i++) { const a = i * 0.5236; c.beginPath(); c.moveTo(Math.cos(a) * 34, -338 + Math.sin(a) * 34); c.lineTo(Math.cos(a) * 39, -338 + Math.sin(a) * 39); c.stroke(); } c.beginPath(); c.moveTo(0, -338); c.lineTo(0, -368); c.moveTo(0, -338); c.lineTo(20, -326); c.stroke(); c.fillStyle = '#ffce73'; for (const y of [-230, -92]) for (const x of [-34, 14]) { rrOn(c, x, y, 20, 40, 10); c.fill(); }
  },
};

/* ---------- the level ---------- */
const KT_BLANK = { left: false, right: false, jump: false, down: false, up: false, act: false };
const ktRoof = cx => KT.roofs.find(([x, w]) => cx >= x * T - 4 && cx <= (x + w) * T + 4) || null;
MODES.kite = {
  medals: { bronze: 'Reach Festival Square', goals: [{ key: 'time', gold: 230, silver: 370 }, { key: 'oops', gold: 8, silver: 20, word: 'fall or tangle', words: 'falls and tangles' }, { key: 'stars', gold: 0.5, more: true, pct: true, word: 'the stars' }] },
  medalValues: () => ({ oops: G.falls + G.mst.tangles, stars: Pickups.got / Math.max(1, Pickups.total) }),
  setup(st) {
    const R = G.players[0], K = G.players[1];
    Object.assign(st, {
      run: R, fly: K, phase: 'start', t: 0, lift: KT.lift, hang: false, hangT: 0, dash: 0, cd: 0, dv: [1, 0], tan: 0, fire: 0, tangles: 0, haul: null, sway: 0, look: 0, part: 0, seen: {}, crows: [], fw: [], fwT: 1, embers: [], emT: 3, ang: 0, tail: [], ropes: [], tied: 0, swoop: null, swT: 6, vK: [0, 0], safe: null,
      awn: KT.awnings.map(([x, y, w]) => Movers.add({ x: x * T - w / 2, y: y * T, w, h: 10, thin: true, kind: 'awning', dip: 0 })),
      mills: KT.mills.map(([x, y, r, v, boards], i) => ({ x: x * T, y: y * T, r: r * T, v, a: i * 0.7, boards: boards ? [0, 1, 2, 3].map(k => Movers.add({ x: 0, y: 0, w: 58, h: 10, thin: true, kind: 'sail', k })) : [] })),
      lan: KT.lanterns.map(([x, y, y1]) => Movers.add({ x: x * T - 56, y: y * T, w: 112, h: 11, thin: true, kind: 'lantern', y0: y * T, y1: y1 * T, lit: 0, k: 0 })),
      wash: KT.wash.map(([x0, x1, y], i) => ({ x0: x0 * T, x1: x1 * T, y: y * T, i, off: 0 })), flocks: KT.crows.map(([x, y, n]) => ({ x: x * T, y: y * T, n, gone: false })),
      gates: KT.gates.map(([x, a, b]) => ({ x: x * T, a: a * T, b: b * T, hit: false, done: false })),
      dr: { st: 'sleep', x: 412 * T, y: 8.6 * T, a: 0, jaw: 0, hist: [], v: 0, t: 0, bite: 0, shake: 0, calm: 0 }, saddle: Movers.add({ x: 0, y: 0, w: 64, h: 12, kind: 'saddle', off: true }),
    });
    Pools.add({ x: 306 * T, y: KT.water, w: 40 * T, h: 6 * T, kind: 'water' }); Pools.add({ x: 356 * T, y: KT.water, w: 32 * T, h: 6 * T, kind: 'water' }); Pools.add({ x: 562 * T, y: KT.harbour, w: 112 * T, h: 9 * T, kind: 'water' });
    for (let k = 0; k < 90; k++) st.dr.hist.push([412 * T - k * 6, 8.6 * T + Math.sin(k * 0.12) * 26]);
    const D = G.level.door; if (D) { st.doorY = D.y; D.y = -4000; } // the way out opens when the dragon is tied
    this.dress(st); this.stars(); this.sails(st, 0);
  },
  // stars: over the roofs for the runner, higher up for the kite, and along the way across every wide gap
  stars() {
    const add = (x, y) => Pickups.add('star', x * T, y * T);
    for (const [x, y] of [[16, 13], [18, 12.4], [20, 13], [34.5, 14.4], [48, 9], [50, 8.4], [52, 9], [78.5, 13.6], [75, 9], [77, 8.4], [99, 13], [99, 10], [108, 5], [111, 4.4], [114, 5], [140.5, 11.6], [146.5, 10.6], [150, 5.6], [154, 5.6], [176.5, 11], [190, 12], [203.5, 6], [207, 5], [216, 5], [250, 5.4], [256, 4.6], [270, 5], [303.5, 9.6], [319, 6], [329, 5.4], [339, 5], [351, 5], [365, 5], [376.5, 5.4], [392, 6], [431.5, 9.6], [446, 13], [471.5, 10.6], [481, 11], [481, 8], [490, 8], [515, 12], [528.5, 12.6], [553, 11], [556, 10.4]]) add(x, y);
    for (const [x0, x1, y0, y1, up] of [[57, 69, 13, 14, 3], [119, 133, 9, 12, 2.4], [153, 169, 13, 11, 4], [223, 239, 6, 13, 1], [277, 295, 6, 11, 2], [453, 465, 12, 12, 3], [496, 510, 9, 12, 2.6], [533, 547, 13, 11, 3]]) for (let i = 0; i < 5; i++) { const u = (i + 0.5) / 5; add(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * 3.14) * up); }
    for (let i = 0; i < KT.gates.length; i++) { const [x, a, b] = KT.gates[i]; for (let k = -1; k <= 1; k++) add(x + k * 1.7, (a + b) / 2 - 1.2 - Math.abs(k) * 0.3); }
  },
  dress(st) {
    const P = (l, x, y, box, key, paint, o) => Props.add(l, x * T, y * T, box, key, paint, o), TREE = { leaf: '#6bb05a' };
    KT.roofs.forEach(([x, w, y, k], i) => {
      if (w > 9 && i !== 23) { const lw = Math.min(170, 70 + (i * 37) % 90), lh = 66 + (i * 23) % 46, lx = x + w * (i % 2 ? 0.7 : 0.34); P('back', lx, y, [-lw / 2 - 16, -lh - 70, lw / 2 + 16, 2], 'ktLoft' + i, c => KTart.loft(c, lw, lh, (k + 2) % 5, i + 2)); }
      const pot = (dx, kind) => P('mid', x + dx, y, [-26, -58, 26, 3], 'ktPot' + kind + k, c => { c.fillStyle = ['#c8604a', '#3f8f8a', '#b8733a'][kind % 3]; c.beginPath(); c.moveTo(-10, -16); c.lineTo(10, -16); c.lineTo(7, 0); c.lineTo(-7, 0); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(-10, -17, 20, 3); if (kind % 2) Brush.tree(c, 0, -14, 40, TREE, kind + 1, 'poplar'); else { Brush.bush(c, 0, -14, 26, TREE, kind + 2); for (let j = 0; j < 7; j++) { c.fillStyle = ['#ff9ad0', '#ffd447', '#ffffff'][j % 3]; circleOn(c, -11 + j * 3.6, -22 - (j * 5 % 9), 2.3); c.fill(); } } });
      if (w > 8 && i !== 23) { pot(1.4, i % 4); pot(w - 1.6, (i + 1) % 4); }
      if (w > 11 && i > 0 && i !== 23) P('mid', x + w * 0.5, y, [-22, -44, 22, 6], 'ktFan' + i % 4, (c, t) => { BLart.folk(c, t + i, { x: x * 31, k: i }); }, { live: true, w: 30, i, col: i, s: i });
    });
    // chimneys; the festival's lamps on strings over every gap
    for (const [x, y, h] of KT.chimneys) { const k = ktRoof((x + 0.5) * T)[3]; P('mid', x, y, [-6, -h * T - 16, 38, 1], 'ktChim' + h + k, c => KTart.chimney(c, h * T, k)); }
    KT.roofs.forEach(([x, w, y], i) => { const n = KT.roofs[i + 1]; if (!n || n[0] - x - w > 26) return; const x0 = (x + w - 1) * T, y0 = (y - 3.4) * T, dx = n[0] * T + T - x0, dy = (n[2] - 3.4) * T - y0; Props.add('back', x0, y0, [-8, Math.min(0, dy) - 8, dx + 8, Math.max(0, dy) + 130], 'ktLine' + i, (c, t, q) => this.lampLine(c, q, t), { live: true, dx, dy, i }); });
    // the kite workshop on the first roof, racks of kites, the crowd
    P('back', 5, 19, [-150, -250, 150, 4], 'ktShop', c => { KTart.loft(c, 210, 128, 1, 3); Brush.sign(c, -4, -118, 120, 34, { wood: '#d9a05a', leg: 0 }, 2); c.save(); c.translate(-4, -134); c.scale(0.42, 0.42); KTart.kite(c, 0); c.restore(); });
    for (const [x, a] of [[14.4, 0], [18.4, 1], [32, 0], [74, 1]]) P('back', x, ktRoof(x * T)[2], [-44, -92, 44, 3], 'ktRack' + a, c => { Brush.beam(c, -26, 0, -26, -62, 5, '#7a5038', 1); Brush.beam(c, 26, 0, 26, -62, 5, '#7a5038', 2); Brush.beam(c, -32, -58, 32, -58, 5, '#8a5a38', 3); c.save(); c.translate(0, -40); c.scale(0.6, 0.6); KTart.kite(c, a); c.restore(); });
    for (const [x, k] of [[9, 0], [11, 1], [19, 2], [21.4, 3]]) P('mid', x, 19, [-24, -46, 24, 6], 'f', (c, t, q) => BLart.folk(c, t + k * 2, q), { live: true, k, i: k, col: k, w: 30 });
    // the windmills stand behind their sails
    KT.mills.forEach(([x, y, r], i) => { const h = (KT.rows - y) * T; P('back', x, y, [-90, -90, 90, h], 'ktMill' + i, c => { const g = c.createLinearGradient(-60, 0, 60, 0); g.addColorStop(0, '#a98a78'); g.addColorStop(0.6, '#f0dcc0'); g.addColorStop(1, '#fff4de'); c.fillStyle = g; c.beginPath(); c.moveTo(-34, -30); c.lineTo(34, -30); c.lineTo(70, h); c.lineTo(-70, h); c.closePath(); c.fill(); c.fillStyle = 'rgba(120,80,70,0.25)'; const R = Brush.rng(i + 3); for (let n = 0; n < 34; n++) c.fillRect(R(-44, 34), R(-20, h), 13, 3); c.fillStyle = '#b9503e'; c.beginPath(); c.moveTo(-46, -28); c.quadraticCurveTo(0, -104, 46, -28); c.closePath(); c.fill(); for (let j = 0; j < 3; j++) { c.fillStyle = '#ffce73'; rrOn(c, -9, 44 + j * 92, 18, 28, 9); c.fill(); c.strokeStyle = '#8a5a38'; c.lineWidth = 3; c.stroke(); } }); });
    // the canal: fire bowls, barges, posts
    for (const [x, y] of KT.bowls) P('mid', x, y, [-34, -122, 34, 3], 'ktBowl', c => KTart.bowl(c)); for (const [x, y] of KT.bowls) if (y > 16) P('back', x, y, [-10, -6, 10, 270], 'ktPole', c => { Brush.beam(c, 0, -4, 0, 262, 9, '#6b4a36', 7); });
    for (const [x, k] of [[313, 0], [334, 1], [344, 2], [370, 1], [384, 0], [572, 1], [602, 2], [632, 0], [660, 1]]) P('back', x, x > 500 ? 21.3 : 24, [-156, -126, 156, 40], 'ktBarge' + k, c => KTart.barge(c, k), { sway: 1 });
    // washing: posts at each end
    for (const w of st.wash) for (const x of [w.x0, w.x1]) P('back', x / T, w.y / T, [-8, -10, 8, 620], 'ktPost', c => { Brush.beam(c, 0, -6, 0, 600, 6, '#7a5038', 3); c.fillStyle = '#ffd447'; circleOn(c, 0, -8, 4); c.fill(); });
    // the stage of the dragon
    P('back', 413, 13, [-300, -210, 300, 4], 'ktStage', c => { for (const x of [-250, 250]) { Brush.beam(c, x, 0, x, -190, 13, '#8c3f4a', 2); c.fillStyle = '#ffd447'; circleOn(c, x, -196, 9); c.fill(); } Brush.beam(c, -266, -178, 266, -178, 11, '#a9483c', 4); c.save(); c.translate(-250, -172); BLart.bunting(c, 0, { w: 500, sag: 34 }); c.restore(); for (const x of [-190, 0, 190]) { c.fillStyle = x ? '#2fb0a4' : '#e2574c'; c.beginPath(); c.moveTo(x - 24, -172); c.lineTo(x + 24, -172); c.lineTo(x + 24, -96); c.lineTo(x, -110); c.lineTo(x - 24, -96); c.closePath(); c.fill(); c.fillStyle = '#ffd447'; circleOn(c, x, -142, 11); c.fill(); } });
    // the square: the tower, tents, the crowd, the three rings
    P('back', 703, 17, [-100, -556, 100, 4], 'ktTower', c => KTart.tower(c));
    for (const [x, a, b] of [[678.4, '#e2574c', '#fff3dc'], [692.6, '#3f8fd0', '#fff3dc']]) P('back', x, 17, [-90, -150, 90, 4], 'ktTent' + a, c => Brush.tent(c, 0, 0, 126, { a, b }));
    for (let i = 0; i < 9; i++) P('mid', [676, 677.6, 680, 685.4, 686.8, 692.2, 693.6, 699, 701][i], 17, [-24, -46, 24, 6], 'f', (c, t, q) => BLart.folk(c, t * (st.tied >= 3 ? 1.7 : 1) + i, q), { live: true, k: i, i, col: i, w: 30 });
  },
  lampLine(c, q, t) {
    const n = Math.max(3, Math.round(Math.hypot(q.dx, q.dy) / 52)), night = clamp((G.mst.look - 230) / 60, 0, 1), sag = 30 + q.dx * 0.07, at = u => [q.dx * u, q.dy * u + Math.sin(u * 3.14) * sag];
    c.strokeStyle = 'rgba(60,36,50,0.8)'; c.lineWidth = 1.8; c.beginPath(); for (let k = 0; k <= 16; k++) c.lineTo(...at(k / 16)); c.stroke();
    for (let k = 1; k < n; k++) { const [x, y] = at(k / n), a = reduceMotion ? 0 : Math.sin(t * 1.6 + k + q.i) * 0.1, col = ['#ff7a4a', '#ffd447', '#4ec0b0', '#ff8fb8'][(k + q.i) % 4]; blitSprite(artSprite('ktLamp' + col + (night > 0.5), 40, 46, 20, 4, g => { g.strokeStyle = '#5b3530'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 8); g.stroke(); const r = g.createRadialGradient(0, 20, 1, 0, 20, 14); r.addColorStop(0, night > 0.5 ? '#fff6d6' : Brush.lite(col, 0.4)); r.addColorStop(1, col); g.fillStyle = r; g.beginPath(); g.ellipse(0, 20, 12, 11, 0, 0, 6.3); g.fill(); g.fillStyle = '#5b3530'; g.fillRect(-5, 7, 10, 3); g.fillRect(-5, 30, 10, 3); g.beginPath(); g.moveTo(0, 33); g.lineTo(0, 40); g.stroke(); }, 1.3), x + a * 20, y); if (night > 0.05 && k % 2) Lumen.lamp(q.x + x, q.y + y + 20, 74, col, 0.42 * night); }
  },

  // ---------- what comes next for the runner (the brain and the prompts read it)
  plan(st) {
    const p = st.run, cx = p.x + p.w / 2, fy = p.y + p.h, i = KT.roofs.findIndex(([x, w]) => cx < (x + w) * T + 6), r = KT.roofs[i]; if (!r) return null;
    const on = cx > r[0] * T - 10, n = on ? KT.roofs[i + 1] : r, here = on ? r : KT.roofs[i - 1]; if (!n || !here) return null;
    const e = (here[0] + here[1]) * T, gap = n[0] * T - e, up = here[2] * T - n[2] * T;
    return { i: on ? i : i - 1, e, gap, up, x: n[0] * T, y: n[2] * T, on, fly: gap > 4.4 * T || up > 3.1 * T, cx, fy };
  },
  hand(st) { const p = st.run; return [p.x + p.w / 2 + (st.hang ? 0 : p.face * 9), p.y + (st.hang ? -8 : 6)]; },
  tangle(st, word, x, y) {
    const k = st.fly; if (st.tan > 0 || st.safeT > 0 || st.haul) return; st.tan = 1.5; st.tangles++; st.dash = 0; st.fire = 0; st.hang = false;
    Sfx.play('ktTangle'); FX.word(word, k.x + 11, k.y - 26, '#ff9a7a', 26); FX.shards(k.x + 11, k.y + 13, 10, ['#ffd447', '#ffffff', '#5aa6e8']); FX.hit(x === undefined ? k.x + 11 : x, y === undefined ? k.y + 13 : y, { k: 0.6 }); rumble(k.id, 0.6, 0.4, 200);
  },
  // the runner fell: the string holds, and up they come
  fell(st, wet) {
    const p = st.run; if (st.haul || st.phase === 'won') return; G.falls++; const s = st.phase === 'ride' ? null : st.safe || { x: 4 * T, y: 18 * T };
    st.haul = { t: 0, x: p.x, y: p.y, s: s && s.kind ? null : s, m: s && s.kind ? s : null }; st.hang = false; st.tan = 0; st.lift = KT.lift; Sfx.play(wet ? 'splash' : 'ktGrab'); if (wet) { FX.splash(p.x + 11, p.x > KT.ride.x0 * T - 200 ? KT.harbour : KT.water, 1.4); Pools.wave(p.x + 11, 320); } FX.word(wet ? 'Splash!' : 'Got you!', p.x + 11, p.y - 40, '#ffffff', 26); fxShake(0.25); rumble(p.id, 0.6, 0.3, 180);
  },
  bang(st, x, y, k = 1, quiet) { st.fw.push({ x, y, t: 0, r: 110 * k, col: ['#ff7a5a', '#ffd447', '#5fe0c8', '#ff8fd0', '#8fb4ff'][st.fw.length * 3 % 5], s: x % 7 }); if (!quiet) Sfx.play('ktBang'); },

  // ---------- before they move
  pre(dt) {
    const st = G.mst, R = st.run, K = st.fly; st.t += dt; st.safeT = Math.max(0, (st.safeT || 0) - dt);
    if (st.inR) { R.input = st.inR; st.inR = null; } if (st.inK) { K.input = st.inK; st.inK = null; }
    this.sails(st, dt);
    for (const m of st.lan) { m.lit = Math.max(0, m.lit - dt); const on = R.onMover === m; if (m.lit > 0 && on) m.up = true; if (!(m.lit > 0)) m.up = false; m.k = approach(m.k, m.up ? 1 : 0, dt * (m.up ? 1.6 : 0.8)); const y = m.up ? Math.max(m.y1, m.y - 96 * m.k * dt) : Math.min(m.y0 + Math.sin(st.t * 1.3 + m.x) * 4, m.y + 60 * dt); Movers.to(m, m.x, y); }
    this.dragon(st, dt); this.kite(st, dt); this.runner(st, dt);
  },
  sails(st, dt) { for (const m of st.mills) { m.a += m.v * dt; m.boards.forEach((b, k) => { const a = m.a + k * 1.5708; Movers.to(b, m.x + Math.cos(a) * m.r - b.w / 2, m.y + Math.sin(a) * m.r); }); } },
  kite(st, dt) {
    if (st.phase === 'won') return; // down on their own feet
    const K = st.fly, R = st.run, inp = K.input; st.inK = inp; K.input = KT_BLANK; K.pendingJump = false; const act = K.pendingAct; K.pendingAct = false;
    if (st.phase === 'start') { // on the launching rack until the runner runs
      K.vx = 0; K.vy = -PHYS.g * dt; K.carryVx = 0; if (R.vx > 150 || R.x > 10 * T) { st.phase = 'fly'; st.vK = [160, -330]; Sfx.play('ktUp'); Sfx.play('roundWin'); FX.word('Up it goes!', K.x + 11, K.y - 30, C.gold, 34); FX.smoke(K.x + 11, K.y + 24, 8); confetti(K.x, K.y - 20, 30); Cam.punch(0.05); } return;
    }
    const v = st.vK, ride = st.phase === 'ride', base = ride ? st.dr.v : 0; st.cd = Math.max(0, st.cd - dt);
    if (st.tan > 0) { st.tan -= dt * (Math.abs(R.vx) > 120 || ride ? 1.35 : 0.8); v[0] = approach(v[0], base * 0.9, 700 * dt); v[1] = approach(v[1], ride ? 0 : 230, 900 * dt); st.ang += dt * 9 * (st.tan > 0.4 ? 1 : 0); if (st.tan <= 0) { st.safeT = 1; v[1] = -260; Sfx.play('ktUp'); st.ang = 0; } }
    else {
      const ax = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), ay = (inp.down ? 1 : 0) - (inp.up || inp.jump ? 1 : 0), n = ax && ay ? 0.76 : 1, bob = Math.sin(st.t * 2.1) * 16;
      if (act && st.cd <= 0) { st.dash = 0.24; st.cd = 1; st.dv = ax || ay ? [ax * n, ay * n] : [K.face, 0]; Sfx.play('ktDash'); FX.ring(K.x + 11, K.y + 13, 40, '#ffffff', 3); if (st.hang) { R.vx += st.dv[0] * 70; if (st.dv[1] < 0) R.vy = Math.min(R.vy, -300); } }
      if (st.dash > 0) { st.dash -= dt; v[0] = st.dv[0] * KT.dash + base; v[1] = st.dv[1] * KT.dash; if (Math.random() < dt * 60) FX.trail(K, 'rgba(255,255,255,0.7)'); }
      else { v[0] = approach(v[0], base + ax * KT.fly * n, (ax ? 2100 : 1100) * dt); v[1] = approach(v[1], ay * KT.fly * n + (ay ? 0 : bob), 2100 * dt); }
      if (ax) K.face = ax;
    }
    for (const [x, a, b] of KT.drafts) if (Math.abs(K.x + 11 - x * T) < 46 && K.y > a * T && K.y < b * T) { v[1] = Math.min(v[1], v[1] - 900 * dt); if (st.lift < KT.lift - 0.1) { st.lift = KT.lift; if (st.warm !== x) { st.warm = x; Sfx.play('ktUp'); FX.word('Warm wind!', K.x + 11, K.y - 26, '#fff0c0', 20); } } }
    if (K.y < 0.6 * T) v[1] = Math.max(v[1], 40); if (K.y > 23.4 * T) v[1] = Math.min(v[1], -60);
    K.grounded = false; K.dropT = 0.1; K.jumping = false; K.stun = 0; K.vx = v[0]; K.carryVx = v[0]; K.vy = v[1] - PHYS.g * dt;
  },
  // the string: never longer than KT.L (from the runner's hand, or from the dragon's nose)
  string(st) {
    const K = st.fly; if (st.phase === 'start' || st.phase === 'won') return; const [hx, hy] = st.phase === 'ride' ? [st.dr.x + 60, st.dr.y - 20] : this.hand(st), dx = K.x + 11 - hx, dy = K.y + 8 - hy, d = Math.hypot(dx, dy); st.dist = d; if (d <= KT.L) return;
    const k = KT.L / d, mx = dx * k - dx, my = dy * k - dy; if (d > KT.L + 46) { K.x += mx; K.y += my; } else { moveX(K, mx, true); moveY(K, my, true); }
    for (const [x, w, y] of KT.roofs) if (K.x + PW > x * T + 2 && K.x < (x + w) * T - 2 && K.y + PH > y * T + 3) K.y = y * T - PH - 1; // (pulled through a corner: up on the roof, never inside a house)
    const nx = dx / d, ny = dy / d, v = st.vK, out = v[0] * nx + v[1] * ny; if (out > 0) { v[0] -= nx * out; v[1] -= ny * out; }
  },
  runner(st, dt) {
    const p = st.run, K = st.fly, inp = p.input, h = st.haul;
    if (h) { // up on the string
      st.inR = inp; p.input = KT_BLANK; p.pendingJump = false; h.t += dt * (K.input !== KT_BLANK || !st.inK ? 1 : st.inK.up || st.inK.jump ? 1.5 : 1); const u = clamp((h.t - 0.25) / 0.95, 0, 1), e = u * u * (3 - 2 * u), s = h.s || (h.m ? { x: h.m.x + 45, y: h.m.y - PH } : this.seat(st)), y0 = Math.min(h.y, st.phase === 'ride' ? 21 * T : 25 * T);
      p.x = h.x + (s.x - h.x) * e; p.y = y0 + (s.y - 26 - y0) * Math.min(1, e * 1.25) - Math.sin(u * 3.14) * 46; p.vx = 0; p.vy = -PHYS.g * dt; p.carryVx = 0; p.grounded = false; p.offT = 0.05; p.face = s.x > h.x ? 1 : -1;
      const kx = p.x + 40, ky = p.y - 150; st.vK[0] = (kx - K.x) * 4 + (st.phase === 'ride' ? st.dr.v : 0); st.vK[1] = (ky - K.y) * 4; if (u >= 1) { st.haul = null; p.offT = 0; st.safeT = 0.8; Sfx.play('land'); } return;
    }
    const can = p.alive && st.tan <= 0 && st.phase === 'fly', up = st.inK && (st.inK.up || st.inK.jump), was = st.hang;
    if (p.grounded) { st.lift = Math.min(KT.lift, st.lift + dt * 3.2); if (p.onMover && p.onMover.kind === 'lantern') st.safe = p.onMover; else if (p.tileGround && G.safe && G.safe[p.id]) { const c = p.x + 11, r = ktRoof(c); if (r && c > r[0] * T + 30 && c < (r[0] + r[1]) * T - 34 && Math.abs(p.y + p.h - r[2] * T) < 2) st.safe = { x: p.x, y: p.y }; } }
    st.hang = can && inp.act && (!p.grounded || (up && st.lift > 0.2)) && !(p.vy < -220 && !was);
    if (!st.hang) { st.hangT = 0; return; }
    if (!was) { Sfx.play('ktGrab'); FX.ring(p.x + 11, p.y - 6, 22, '#ffe08a', 2); }
    st.hangT += dt; st.inR = inp; p.input = KT_BLANK; p.pendingJump = false; p.pendingAct = false;
    const rise = up && st.lift > 0; if (rise) { st.lift -= dt; if (st.lift <= 0) FX.word('Out of wind!', p.x + 11, p.y - 24, '#dfe8ff', 17); }
    const vy = rise ? -KT.rise : st.inK && st.inK.down ? 200 : KT.sink, tx = clamp((K.x - p.x) * 2.3, -238, 238); p.grounded = false; p.offT = 0.03; p.jumping = false; p.coyote = 0;
    p.vx = approach(p.vx, tx, 900 * dt); p.carryVx = p.vx; p.vy = approach(p.vy, vy, (p.vy > vy ? 1900 : 1500) * dt) - PHYS.g * dt; if (Math.abs(p.vx) > 30) p.face = p.vx > 0 ? 1 : -1;
  },
  // ---------- the dragon
  body(st, d) { const h = st.dr.hist, i = clamp(d / 6, 0, h.length - 1.01), k = Math.floor(i), f = i - k, a = h[k], b = h[k + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; },
  seat(st) { const [x, y] = this.body(st, 190); return { x: x - 11, y: y - 31 - PH }; },
  // the line of its back at x, or null
  backAt(st, x) { const h = st.dr.hist; if (!h.length || x > h[7][0] - 22 || x < h[Math.min(h.length - 1, 66)][0]) return null; for (let k = 7; k < Math.min(h.length - 1, 67); k++) if (h[k][0] >= x && h[k + 1][0] < x) { const f = (h[k][0] - x) / (h[k][0] - h[k + 1][0]); return h[k][1] + (h[k + 1][1] - h[k][1]) * f - 31; } return null; },
  steer(st, tx, ty, v, turn, dt) { const d = st.dr, a = Math.atan2(ty - d.y, tx - d.x); let q = a - d.a; while (q > 3.1416) q -= 6.2832; while (q < -3.1416) q += 6.2832; d.a += clamp(q, -turn * dt, turn * dt); d.v = approach(d.v, v, 420 * dt); d.x += Math.cos(d.a) * d.v * dt; d.y += Math.sin(d.a) * d.v * dt; },
  dragon(st, dt) {
    const d = st.dr, R = st.run, K = st.fly, px = R.x + 11, ox = d.x, oy = d.y; d.t += dt; d.bite = Math.max(0, d.bite - dt); d.shake = Math.max(0, d.shake - dt); d.jaw = approach(d.jaw, d.st === 'chase' ? (px - d.x < 420 ? 0.55 + 0.45 * Math.sin(d.t * 7) : 0.3) : d.st === 'wake' ? 1 : 0.12, dt * 4); st.saddle.off = d.st !== 'ride' && d.st !== 'land';
    if (d.st === 'sleep') { d.y = 8.6 * T + Math.sin(d.t * 1.2) * 5; if (px > 405 * T && st.phase === 'fly') { d.st = 'wake'; d.t = 0; Cam.show(399 * T, 0, 30 * T, 17 * T, 2.6); Sfx.play('ktFizz'); } }
    else if (d.st === 'wake') {
      if (d.t > 0.5 && !d.pop) { d.pop = 1; this.bang(st, 409 * T, 6 * T, 0.9); this.bang(st, 417 * T, 5 * T, 0.7); fxShake(0.3); } if (d.t > 0.95 && d.pop === 1) { d.pop = 2; Sfx.play('ktSnap'); FX.word('SNAP!', 412 * T, 5.4 * T, '#ffffff', 38); FX.shards(412 * T, 7 * T, 16, ['#e8d3a0', '#c8a870']); hitStop(0.06); }
      if (d.t > 1.35 && d.pop === 2) { d.pop = 3; Sfx.play('ktRoar'); fxShake(0.6); Cam.punch(0.06); }
      if (d.t > 1.2) { this.steer(st, 398 * T, -9 * T, 430, 4.4, dt); } if (d.t > 3.2) { d.st = 'chase'; d.t = 0; d.x = Math.min(px - 640, 412 * T); d.y = 11 * T; d.a = 0; d.v = 200; d.hist = []; for (let k = 0; k < 90; k++) d.hist.push([d.x - k * 6, d.y + Math.sin(k * 0.12) * 30]); HUD.chapter('The Loose Dragon', 'Run! It thinks you are the tail'); Sfx.play('ktRoar'); }
    } else if (d.st === 'chase') {
      const gapX = px - d.x, tx = px, ty = (st.haul && st.haul.s ? st.haul.s.y : R.y) - 26 + Math.sin(d.t * 2.3) * 64, v = d.bite > 0 ? 70 : gapX > 760 ? 330 : gapX > 430 ? 212 : gapX > 240 ? 176 : 158; this.steer(st, tx, ty, v, 1.7, dt); if (Math.cos(d.a) < 0.35) d.a = Math.sign(d.a || 1) * 1.2;
      if (st.haul && st.haul.s && d.x > st.haul.s.x - 330) d.x = Math.min(ox, d.x); if (Math.random() < dt * 5) { const r = ktRoof(d.x + 40); if (r) { FX.shards(d.x + 30, r[2] * T, 4, [KT_COL[r[3]].roof, KT_COL[r[3]].wall]); FX.smoke(d.x + 30, r[2] * T, 2, 'rgba(230,210,200,0.6)', 10); } }
      if (gapX < 92 && Math.abs(R.y + 13 - d.y) < 90 && d.bite <= 0 && !st.haul && st.phase === 'fly') { d.bite = 2.4; G.falls++; Sfx.play('ktSnap'); Sfx.play('ktRoar'); FX.word('CHOMP!', px, R.y - 30, '#ff8f6a', 38); FX.hit(px, R.y + 8, { k: 1.4 }); R.vy = -620; R.vx = 300; R.carryVx = 300; R.offT = 0.1; R.grounded = false; Cam.punch(0.08); }
      if (px > KT.ride.x0 * T - 150 && R.grounded && !st.haul) { d.st = 'under'; d.t = 0; }
      if (px > KT.ride.x0 * T + 10 && d.st === 'chase') { d.st = 'under'; d.t = 0; }
    } else if (d.st === 'under') { // round and up from below the pier: the way on is its back
      if (!d.set) { d.set = true; d.x = KT.ride.x0 * T - 420; d.y = 27.5 * T; d.a = 0; d.v = 400; d.hist = []; for (let k = 0; k < 90; k++) d.hist.push([d.x - k * 6, d.y]); Sfx.play('ktRoar'); HUD.say('It dives under the pier...', 2); }
      const wait = KT.ride.x0 * T + 340; if (d.x < wait) this.steer(st, wait + 200, 18.2 * T, 420, 2.2, dt); else { d.st = 'ride'; d.t = 0; d.wait = true; d.a = 0; }
    } else if (d.st === 'ride') {
      const on = R.onMover === st.saddle; if (d.wait) { d.v = approach(d.v, 0, 900 * dt); d.x += d.v * dt; d.y = approach(d.y, 18.2 * T + Math.sin(d.t * 2) * 10, 60 * dt); for (let k = 0; k < d.hist.length; k++) { const q = d.hist[k]; q[0] = approach(q[0], d.x - k * 6, 330 * dt); q[1] = approach(q[1], d.y + Math.sin(d.t * 2 - k * 0.09) * 9, 330 * dt); } if (!d.up && d.t > 0.7) { d.up = true; HUD.say('Now! Jump on its back!', 2.4); } if (on) { d.wait = false; st.phase = 'ride'; d.t = 0; st.hang = false; HUD.chapter('Dragon Ride', 'The kite leads it. Runner: stamp out the sparks!'); Sfx.play('ktRoar'); Cam.punch(0.05); } }
      else {
        const ty = clamp(K.y + 26, 4 * T, 18.6 * T), over = d.x > KT.ride.x1 * T - 420; d.v = approach(d.v, over ? 190 : KT.ride.v + 30 * Math.min(1, d.t / 20), 200 * dt); d.x += d.v * dt; const vy = clamp(((over ? 11.4 * T : ty) - d.y) * 2.4, -165, 165); d.vy = approach(d.vy || 0, vy, 520 * dt); d.y += d.vy * dt; d.a = Math.atan2(d.vy, d.v) * 0.8;
        for (const g of st.gates) if (!g.done && d.x + 40 > g.x) { g.done = true; if (d.y - 30 < g.a || d.y + 34 > g.b) { g.hit = true; const low = d.y > (g.a + g.b) / 2; d.vy = low ? -260 : 260; d.shake = 0.6; st.tangles++; FX.hit(d.x + 60, d.y, { k: 1.5 }); FX.word('CRUNCH!', d.x + 40, d.y - 60, '#ffb08a', 34); FX.shards(g.x, low ? g.b : g.a, 18, ['#a8703f', '#fff3dc', '#e2574c']); Sfx.play('ktSnap'); fxShake(0.6); if (R.onMover === st.saddle) { R.vy = -300; R.offT = 0.08; } } else { FX.word(['Smooth!', 'Through!', 'Lovely!'][Math.floor(g.x / 7) % 3], g.x, d.y - 74, C.gold, 24); Sfx.play('star'); this.bang(st, g.x + 200, (g.a + g.b) / 2 - 180 > 60 ? (g.a + g.b) / 2 - 210 : 80, 1.1); } }
        if (px > (KT.ride.x1 + 4) * T) { d.st = 'land'; d.t = 0; }
      }
    }
    if (d.st === 'land' || d.st === 'round') {
      if (d.st === 'land' && (R.tileGround || d.t > 1)) { d.st = 'round'; st.saddle.off = true; st.phase = 'fly'; st.lift = KT.lift; if (!st.ropes.length) { st.ropes = [0, 1, 2].map(i => ({ i, d: 110 + i * 110, x: d.x, y: d.y, held: false, tied: -1, k: 0 })); HUD.chapter('Festival Square', 'Kite: bring the ropes down. Runner: tie them!'); st.embers = []; } }
      const t = d.t, cx = 688 * T, cy = 6.4 * T, slow = 1 - st.tied * 0.22, sw = st.swoop; if (sw) { sw.t += dt; if (sw.t < 0.9) this.steer(st, cx - sw.s * 460, 5 * T, 300, 4, dt); else this.steer(st, cx + sw.s * 620, 15 * T, 480, 3.6, dt); if (sw.t > 2.5) { st.swoop = null; st.swT = 7; } } else this.steer(st, cx + Math.cos(t * 0.8 * slow) * 330, cy + Math.sin(t * 1.6 * slow) * 92, 250 * slow + 40, 3.4, dt);
    }
    if (d.st === 'tied') { this.steer(st, 688 * T + Math.cos(d.t * 0.5) * 190, 6 * T + Math.sin(d.t) * 40, 120, 2.6, dt); d.calm = approach(d.calm, 1, dt); }
    // the body goes where the head went
    const h = d.hist; if (d.st !== 'sleep' && !(d.st === 'ride' && d.wait && d.v < 12)) { let [lx, ly] = h[0], s = Math.hypot(d.x - lx, d.y - ly), g = 0; while (s >= 6 && g++ < 12) { lx += (d.x - lx) * 6 / s; ly += (d.y - ly) * 6 / s; h.unshift([lx, ly]); s = Math.hypot(d.x - lx, d.y - ly); } if (h.length > 96) h.length = 96; }
    // the runner's seat: one short board that is always under them, at the height of its back there
    const m = st.saddle; if (!m.off) { const c = px, y0 = this.backAt(st, c), dx = d.st === 'ride' && !d.wait ? d.x - ox : 0, y1 = this.backAt(st, c + dx); if (y0 === null || y1 === null) { m.y = 60 * T; } else { const on = R.onMover === m && R.offT <= 0; m.x = c - 32; if (!on) { m.x += dx; m.y = y1; if (dx && !R.grounded) moveX(R, dx, true); } else Movers.to(m, m.x + dx, y1); } }
    if (st.phase === 'ride' && !st.haul && dt) this.sparks(st, dt);
  },
  // fireworks rain on the paper: stamp them out before they catch
  sparks(st, dt) {
    const d = st.dr, R = st.run; st.emT -= dt; if (st.emT <= 0 && st.embers.length < 2 && d.x < (KT.ride.x1 - 24) * T) { st.emT = 3.1; const [rx] = [R.x + 11], u = [120, 330, 180, 280, 90][st.emN = ((st.emN || 0) + 1) % 5]; st.embers.push({ u, t: -0.8, x: rx }); Sfx.play('ktFizz'); }
    for (const e of st.embers.slice()) { e.t += dt; const [x, y] = this.body(st, e.u); e.X = x; e.Y = y - 31; if (e.t < 0) continue; if (R.grounded && Math.abs(R.x + 11 - x) < 24) { st.embers.splice(st.embers.indexOf(e), 1); Sfx.play('ktStamp'); FX.smoke(x, y - 34, 6, 'rgba(220,220,230,0.8)', 9); FX.word('Out!', x, y - 74, '#ffffff', 22); continue; } if (e.t > 5.2) { st.embers.splice(st.embers.indexOf(e), 1); st.tangles++; d.shake = 0.7; d.vy = -230; Sfx.play('ktRoar'); FX.word('YOWCH!', d.x, d.y - 70, '#ff9a6a', 34); fxShake(0.5); if (R.grounded) { R.vy = -420; R.offT = 0.08; R.grounded = false; } } }
  },

  // ---------- after they moved
  step(dt) {
    const st = G.mst, R = st.run, K = st.fly; if (st.inR) { R.input = st.inR; st.inR = null; } if (st.inK) { K.input = st.inK; st.inK = null; }
    if (st.slowT > 0) { st.slowT -= dt; G.slow = st.slowT > 0 ? 0.4 : 1; }
    this.string(st); const px = R.x + 11, kx = K.x + 11, ky = K.y + 13, d = st.dr; st.look = approach(st.look, Math.max(px, 0) / T, 60 * dt);
    for (const s of Pickups.step()) { Sfx.play('star'); FX.word('+1', s.x, s.y - 10, C.gold, 16); }
    Pools.step({ onIn: p => { if (p === R) this.fell(st, true); } });
    if (R.y > 26.6 * T) this.fell(st, false);
    // bouncy awnings
    for (const m of st.awn) { m.dip = Math.max(0, m.dip - dt * 3); if (R.onMover === m && R.offT <= 0) { R.vy = -1010; R.grounded = false; R.offT = 0.12; R.coyote = 0; R.jumping = false; m.dip = 1; R.sy = 1.35; R.sx = 0.75; Sfx.play('ktBoing'); FX.dust(px, m.y, 0, 8, 'rgba(255,240,220,0.9)'); } }
    // what the kite can fly into
    const D = st.dash > 0, near = (x, y, r) => (x - kx) ** 2 + (y - ky) ** 2 < r * r;
    for (const w of st.wash) { if (w.off) { w.off += dt; continue; } if (kx > w.x0 && kx < w.x1 && ky > w.y - 14 && ky < w.y + 40) { w.off = 0.01; for (let i = 0; i < 12; i++) fxAdd({ kind: 'shard', x: w.x0 + (w.x1 - w.x0) * i / 12, y: w.y + 14, vx: 60 + i * 14, vy: -120 - i % 4 * 50, life: 1.3, col: ['#e2574c', '#ffd447', '#5aa6e8', '#ffffff', '#8fd06a'][i % 5], size: 9, grav: 320, rot: i, vr: 5 }); if (D) { Sfx.play('ktDash'); FX.word('Whoosh!', kx, ky - 26, '#ffffff', 26); Cam.punch(0.03); } else this.tangle(st, ['Socks!', 'Shirts!', 'Bed sheet!'][w.i % 3]); } }
    for (const f of st.flocks) if (!f.gone && Math.min(Math.abs(kx - f.x), Math.abs(px - f.x)) < 380) { f.gone = true; Sfx.play('ktCaw'); for (let i = 0; i < f.n; i++) st.crows.push({ x: f.x + i * 30, y: f.y - (i % 2) * 14, vx: 0, vy: -60, t: -0.35 - i * 1.15, out: 0 }); }
    for (const c of st.crows.slice()) { c.t += dt; if (c.t > 0 && !c.out) { const a = Math.atan2(ky - c.y, kx - c.x); if (c.t < 1.15) { c.vx = approach(c.vx, Math.cos(a) * 215, 560 * dt); c.vy = approach(c.vy, Math.sin(a) * 215, 560 * dt); } if (near(c.x, c.y, D ? 58 : 25)) { c.out = 0.01; c.vx = (c.x - kx) * 9; c.vy = -260; if (D) { Sfx.play('ktCaw'); FX.word('Shoo!', c.x, c.y - 20, '#ffffff', 22); FX.shards(c.x, c.y, 7, ['#3a3458', '#5a5484']); } else this.tangle(st, 'Crows!'); } } else if (c.out) { c.out += dt; c.vy -= 160 * dt; } c.x += c.vx * dt; c.y += c.vy * dt; if (c.t > 5 || c.out > 2) st.crows.splice(st.crows.indexOf(c), 1); }
    for (const m of st.mills) if (Math.abs(kx - m.x) < m.r + 40) for (let k = 0; k < 4; k++) { const a = m.a + k * 1.5708, c = Math.cos(a), s = Math.sin(a), u = clamp((kx - m.x) * c + (ky - m.y) * s, 0, m.r - (m.boards.length ? 16 : 0)); if (near(m.x + c * u, m.y + s * u, 15)) this.tangle(st, 'Whack!'); }
    // fire and lanterns
    st.fire = Math.max(0, st.fire - dt); for (const [x, y] of KT.bowls) if (near(x * T, y * T - 128, 36) && st.tan <= 0) { if (st.fire < 7) { Sfx.play('ktFire'); FX.word('Tail on fire!', kx, ky - 30, '#ffb04a', 24); FX.sparks(kx, ky + 10, 12, '#ffb04a'); } st.fire = 9; }
    if (st.fire > 0) for (const m of st.lan) if (m.lit <= 1 && kx > m.x - 16 && kx < m.x + m.w + 16 && ky > m.y - 34 && ky < m.y + 96) { m.lit = 12; Sfx.play('ktFire'); FX.ring(m.x + 56, m.y + 40, 70, '#ffcf73', 5); FX.word('Lit!', m.x + 56, m.y - 16, '#ffe08a', 26); FX.sparks(m.x + 56, m.y + 40, 14, '#ffcf73'); }
    // the tail follows
    const L = st.tail, h0 = [kx - (st.dash > 0 ? 8 : 0), ky + 24]; if (!L.length) for (let i = 0; i < 12; i++) L.push([h0[0], h0[1] + i * 8]); L[0] = h0; for (let i = 1; i < 12; i++) { const a = L[i - 1], b = L[i]; b[0] -= 26 * dt; b[1] += (70 + Math.sin(st.t * 6 - i) * 60) * dt; const q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (q > 8) { b[0] = a[0] + (b[0] - a[0]) * 8 / q; b[1] = a[1] + (b[1] - a[1]) * 8 / q; } }
    if (st.fire > 0 && Math.random() < dt * 40) FX.sparks(L[11][0], L[11][1], 1, '#ffb04a', 1.57, 1, 90);
    // crossing the ride without the dragon is not a thing: over the harbour the runner needs its back
    if (st.phase === 'ride' && !st.haul && R.y > 23 * T) this.fell(st, true);
    if (st.ropes.length) this.square(st, dt);
    // chapters
    const z = KT.part[st.part]; if (z && px > z[0] * T) { st.part++; HUD.chapter(z[1], z[2]); }
    // fireworks over the night town
    if (st.look > 396 && st.phase !== 'won') { st.fwT -= dt; if (st.fwT <= 0) { st.fwT = 1.1 + Math.random() * 1.4; const V = Cam.view(); this.bang(st, V.x + Math.random() * V.w, V.y + 50 + Math.random() * 120, 0.7 + Math.random() * 0.6, true); } }
    for (const f of st.fw.slice()) { f.t += dt / 1.5; if (f.t > 1) st.fw.splice(st.fw.indexOf(f), 1); }
    Cam.lead = d.st === 'chase' && px - d.x < 760 ? { x: Math.max(d.x + 10, px - 420), y: R.y } : st.phase === 'ride' ? { x: d.x + 330, y: 21.8 * T } : st.ropes.length && st.phase !== 'won' ? { x: 688 * T, y: 5 * T } : null;
    // the door opens for both when the dragon is tied
    if (st.phase === 'won') { K.grounded = K.tileGround; if (st.t - st.won > 0.4 && !st.end) { st.end = true; } }
  },
  square(st, dt) {
    const d = st.dr, R = st.run, K = st.fly, kx = K.x + 11, ky = K.y + 13, done = st.tied >= 3; if (!done && !st.swoop) { st.swT -= dt; if (st.swT <= 0) { st.swoop = { t: 0, s: st.tied % 2 ? -1 : 1 }; Sfx.play('ktRoar'); } }
    for (const r of st.ropes) {
      const [bx, by] = this.body(st, r.d); r.bx = bx; r.by = by + 26; if (r.tied >= 0) { r.x = KT.rings[r.tied] * T; r.y = 16.3 * T; continue; }
      if (r.held) { if (st.tan > 0) { r.held = false; continue; } r.x = kx; r.y = ky + 30; const i = KT.rings.findIndex((x, j) => !st.ropes.some(q => q.tied === j) && Math.abs(x * T - kx) < 74 && ky > 11.4 * T); r.ring = i; const by2 = i >= 0 && Math.abs(R.x + 11 - KT.rings[i] * T) < 34 && R.grounded; if (by2 && R.input.act) { r.k += dt / 0.8; if (Math.random() < dt * 12) Sfx.play('ktGrab'); if (r.k >= 1) { r.tied = i; r.held = false; st.tied++; Sfx.play('ktTie'); FX.hit(KT.rings[i] * T, 16 * T, { k: 1.1, col: '#ffe08a' }); FX.word(['One!', 'Two!', 'Tied!'][st.tied - 1], KT.rings[i] * T, 13.6 * T, C.gold, 40); for (let q = 0; q < 2 + st.tied; q++) this.bang(st, (KT.rings[i] - 6 + q * 4) * T, (3 + q % 2 * 3) * T, 1.1); fxShake(0.35); if (st.tied >= 3) this.win(st); } } else r.k = Math.max(0, r.k - dt * 2); }
      else { r.k = 0; r.x += ((r.bx + Math.sin(st.t * 2 + r.i) * 16) - r.x) * Math.min(1, dt * 7); r.y += (r.by + 92 - r.y) * Math.min(1, dt * 7); if (st.tan <= 0 && !st.ropes.some(q => q.held) && Math.hypot(r.x - kx, r.y - ky) < 40) { r.held = true; Sfx.play('ktGrab'); FX.word('Got a rope!', kx, ky - 26, '#ffe08a', 22); } }
    }
    if (st.swoop && st.swoop.t > 0.9 && Math.abs(d.x - kx) < 70 && Math.abs(d.y - ky) < 44) this.tangle(st, 'Bonk!');
    if (st.swoop && st.swoop.t > 0.9 && !st.swoop.hit && Math.abs(d.x + 30 - R.x) < 60 && Math.abs(d.y + 10 - R.y) < 44) { st.swoop.hit = true; G.falls++; R.vy = -420; R.vx = d.v * Math.sign(Math.cos(d.a)) * 0.7; R.offT = 0.1; FX.hit(R.x + 11, R.y, { k: 1 }); FX.word('Bowled over!', R.x + 11, R.y - 30, '#ff9a7a', 26); }
  },
  win(st) {
    st.phase = 'won'; st.won = st.t; st.dr.st = 'tied'; st.dr.t = 0; st.swoop = null; st.hang = false; const K = st.fly; K.dropT = 0; K.vy = -200; Sfx.play('roundWin'); HUD.say('The dragon is tied down. What a night!', 4); for (let i = 0; i < 9; i++) this.bang(st, (676 + i * 4) * T, (2 + i * 5 % 4 * 1.6) * T, 1.3, i > 1); confetti(688 * T, 12 * T, 60); st.slowT = 0.5; st.saddle.off = true; const D = G.level.door; if (D && st.doorY !== undefined) { D.y = st.doorY; FX.smoke(D.x + 15, D.y + 10, 12); FX.ring(D.x + 15, D.y + 10, 70, '#ffe08a', 5); }
  },

  // ---------- drawing
  backdrop() {
    const st = G.mst, x = st.look, V = Cam.view(), t = reduceMotion ? 0 : G.clock; let i = 0; while (i < KT_SKY.length - 2 && x > KT_SKY[i + 1][0]) i++; const [a, k0, l0] = KT_SKY[i], [b, k1, l1] = KT_SKY[i + 1], u = clamp((x - a) / (b - a), 0, 1), K = SkyVista.mix(k0, k1, u), key = i + '|' + Math.round(u * 30);
    if (st.lk !== key) { st.lk = key; const o = {}, e = Math.round(u * 30) / 30; for (const n in l1) { const p = l0[n], q = l1[n]; o[n] = typeof q === 'number' ? p + (q - p) * e : Array.isArray(q) ? q.map((v, j) => p[j] + (v - p[j]) * e) : tMix(p, q, e); } Lumen.look(o); }
    const cx = V.x + V.w / 2, night = K.lit || 0;
    SkyVista.draw('town', K, cx - W / 2, clamp((14 * T - (V.y + V.h / 2)) * 0.5, -40, 160), j => {
      if (j === 1) BackLife.birds(t, 7, 130, 9, 'rgba(50,50,90,0.4)');
      // the festival's kites, far off, on their own strings
      if (j === 3) for (let k = 0; k < 9; k++) { const h = hash(k, 41), X = ((h % 1300) - cx * 0.17 + 13000) % 1300 - 120, Y = 70 + (h >>> 9) % 190 + Math.sin(t * 0.8 + k) * 12, col = ['#e2574c', '#ffb03a', '#3fa9b8', '#8fd06a', '#d98ad0'][k % 5]; ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X, Y); ctx.quadraticCurveTo(X - 40, Y + 130, X - 110, 430); ctx.stroke(); ctx.save(); ctx.translate(X, Y); ctx.globalAlpha = 0.92; if (k % 3 === 0) { ctx.rotate(Math.sin(t + k) * 0.12 - 0.12); KTart.fish(ctx, t + k, col, 0.62); } else { ctx.rotate(Math.sin(t * 1.1 + k) * 0.16); blitSprite(artSprite('ktFar' + k % 5 + (k & 1), 90, 90, 45, 45, c => { c.fillStyle = col; c.strokeStyle = 'rgba(60,30,60,0.5)'; c.lineWidth = 1.4; if (k & 1) { c.beginPath(); c.moveTo(0, -28); c.lineTo(20, -4); c.lineTo(0, 30); c.lineTo(-20, -4); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.moveTo(0, -28); c.lineTo(20, -4); c.lineTo(0, -4); c.closePath(); c.fill(); c.stroke(); } else { for (const y of [-22, 6]) { c.fillStyle = col; c.fillRect(-16, y, 32, 17); c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(2, y, 14, 17); } c.beginPath(); for (const x2 of [-16, 16]) { c.moveTo(x2, -22); c.lineTo(x2, 23); } c.stroke(); } }), 0, 0); } ctx.restore(); }
    });
    if (night > 0.8) for (let k = 0; k < 3; k++) { const T0 = 2.7 + k * 0.6, n = Math.floor(t / T0 + k * 0.33), f = (t / T0 + k * 0.33) % 1, h = hash(n, k + 3); if (h % 3) { const X = (h >>> 3) % W, Y = 70 + (h >>> 12) % 150; ctx.save(); ctx.globalCompositeOperation = 'lighter'; KTart.fire(ctx, X, Y, f * 1.3, ['#ff7a5a', '#ffd447', '#5fe0c8', '#ff8fd0', '#8fb4ff'][h % 5], 62 + h % 34, h % 6); ctx.restore(); } }
    return true;
  },
  back() { const d = G.mst.dr; if (d.st === 'under' || (d.st === 'ride' && d.wait)) this.drawDragon(G.mst, reduceMotion ? 0 : G.clock); this.houses(false); Props.draw('back'); for (const w of G.mst.wash) if (Cam.see((w.x0 + w.x1) / 2, w.y, (w.x1 - w.x0) / 2 + 60)) this.washing(w); },
  washing(w) { const t = reduceMotion ? 0 : G.clock, n = Math.round((w.x1 - w.x0) / 26), L = w.x1 - w.x0; ctx.strokeStyle = '#e8dcc4'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(w.x0, w.y - 4); ctx.quadraticCurveTo(w.x0 + L / 2, w.y + 14, w.x1, w.y - 4); ctx.stroke(); if (!w.off) for (let i = 1; i < n; i++) { const u = i / n, x = w.x0 + L * u, y = w.y - 4 + 36 * u * (1 - u); ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, Math.sin(t * 2.4 + i * 0.8) * 0.22, 1, 0, 0); blitSprite(artSprite('ktShirt' + (i + w.i) % 6, 44, 48, 22, 6, c => KTart.shirt(c, (i + w.i) % 6)), 0, 0); ctx.restore(); } },
  // house fronts put together from pieces; at night their windows shine
  houses() {
    const V = Cam.view(), night = clamp((G.mst.look - 225) / 70, 0, 1);
    for (const [x, w, y, k] of KT.roofs) { const X = x * T, Y = y * T; if (X > V.x + V.w + 20 || X + w * T < V.x - 20) continue;
      for (let i = 0; i * 2 < w; i++) { const ax = X + i * 60; if (ax > V.x + V.w || ax + 60 < V.x) continue; const kind = (i * 5 + x) % 6, half = (i + 1) * 2 > w; ctx.save(); if (half) { ctx.beginPath(); ctx.rect(ax, Y, 30, 700); ctx.clip(); } for (let v = 0; v < 2; v++) { const yy = Y + 20 + v * 329; if (yy > V.y + V.h || (v && y > 16)) break; blitSprite(artSprite('ktW' + k + kind, 61, 330, 0, 0, c => KTart.wall(c, k, kind, false)), ax, yy); if (night > 0.02) { ctx.globalAlpha = night; blitSprite(artSprite('ktG' + k + kind, 61, 330, 0, 0, c => KTart.wall(c, k, kind, true)), ax, yy); ctx.globalAlpha = 1; } } if (night > 0.02) { if (!half && (i + x) % 2 === 0) Lumen.lamp(ax + 30, Y + 74, 74, '#ffbf6a', 0.4 * night); } ctx.restore(); }
    }
  },
  eaves() { const V = Cam.view(); for (const [x, w, y, k] of KT.roofs) { const X = x * T, Y = y * T; if (X > V.x + V.w + 20 || X + w * T < V.x - 20) continue; for (const s of [0, 1]) { ctx.save(); ctx.translate(s ? X + w * T : X, Y); if (s) ctx.scale(-1, 1); const sp = artSprite('ktC' + k, 30, 336, 10, 2, c => KTart.corner(c, k)); if (y <= 16) blitSprite(sp, 0, 304); blitSprite(sp, 0, 0); ctx.restore(); } for (let i = 0; i * 2 < w; i++) { const ax = X + i * 60; if (ax > V.x + V.w || ax + 60 < V.x) continue; const half = (i + 1) * 2 > w; if (half) { ctx.save(); ctx.beginPath(); ctx.rect(ax, Y - 4, 30, 60); ctx.clip(); } blitSprite(artSprite('ktE' + k, 61, 30, 0, 1, c => KTart.eave(c, k), 1.2), ax, Y); if (half) ctx.restore(); } } },
  draw() {
    const st = G.mst, t = reduceMotion ? 0 : G.clock, d = st.dr, K = st.fly, R = st.run, V = Cam.view(); this.eaves(); Props.draw('mid');
    // warm air
    for (const [x, a, b] of KT.drafts) if (Cam.see(x * T, (a + b) / 2 * T, 330)) { const g = ctx.createLinearGradient(0, a * T, 0, b * T); g.addColorStop(0, 'rgba(255,236,170,0)'); g.addColorStop(0.5, 'rgba(255,232,160,0.045)'); g.addColorStop(1, 'rgba(255,220,140,0.075)'); ctx.fillStyle = g; for (let q = 48; q > 10; q -= 7) { rrOn(ctx, x * T - q, a * T, q * 2, (b - a) * T, q); ctx.fill(); } ctx.lineCap = 'round'; for (let i = 0; i < 12; i++) { const h = hash(i, x), u = (t * (0.4 + h % 10 * 0.02) + (h >>> 5) % 100 / 100) % 1, y = (b - (b - a) * u) * T, X = x * T - 32 + (h >>> 11) % 64; ctx.strokeStyle = `rgba(255,246,206,${0.75 * Math.sin(u * 3.14)})`; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(X, y); ctx.quadraticCurveTo(X + Math.sin(u * 9 + i) * 8, y + 13, X, y + 28); ctx.stroke(); } }
    // the mills' sails
    for (const m of st.mills) if (Cam.see(m.x, m.y, m.r + 60)) { ctx.save(); ctx.translate(m.x, m.y); for (let k = 0; k < 4; k++) { ctx.save(); ctx.rotate(m.a + k * 1.5708); blitSprite(artSprite('ktSail' + Math.round(m.r), m.r + 12, 60, 4, 18, c => { Brush.beam(c, 0, 0, m.r, 0, 8, '#7a5038', 3); c.fillStyle = '#f7ead2'; c.fillRect(m.r * 0.2, 3, m.r * 0.72, 32); c.fillStyle = 'rgba(226,87,76,0.85)'; for (let j = 0; j < 4; j++) c.fillRect(m.r * (0.2 + j * 0.18), 3, m.r * 0.09, 32); c.strokeStyle = '#7a5038'; c.lineWidth = 2; c.beginPath(); for (let j = 0; j < 9; j++) { c.moveTo(m.r * (0.2 + j * 0.09), 3); c.lineTo(m.r * (0.2 + j * 0.09), 35); } c.moveTo(m.r * 0.2, 35); c.lineTo(m.r * 0.92, 35); c.moveTo(m.r * 0.2, 19); c.lineTo(m.r * 0.92, 19); c.stroke(); }), 0, 0); ctx.restore(); } ctx.fillStyle = '#5b3530'; circle(0, 0, 13); ctx.fill(); ctx.fillStyle = '#ffd447'; circle(0, 0, 6); ctx.fill(); ctx.restore(); for (const b of m.boards) { ctx.fillStyle = '#6b4a36'; rr(b.x, b.y, b.w, 10, 4); ctx.fill(); ctx.fillStyle = '#d9a05a'; rr(b.x, b.y, b.w, 5, 2.5); ctx.fill(); ctx.fillStyle = '#ffd447'; for (const s of [5, b.w - 9]) { circle(b.x + s + 2, b.y + 5, 2.4); ctx.fill(); } } }
    for (const m of st.awn) if (Cam.see(m.x + m.w / 2, m.y, 120)) { ctx.save(); ctx.translate(m.x, m.y + m.dip * 9); ctx.scale(1, 1 - m.dip * 0.12); blitSprite(artSprite('ktAwn' + m.w, m.w + 8, 200, 4, 4, c => KTart.awning(c, m.w)), 0, 0); ctx.restore(); }
    for (const [x, y] of KT.bowls) if (Cam.see(x * T, y * T, 200)) { ctx.save(); ctx.translate(x * T, y * T - 112); KTart.flame(ctx, G.clock, 1.15); ctx.restore(); Lumen.lamp(x * T, y * T - 134, 190, '#ffb04a', 0.85); }
    for (const m of st.lan) if (Cam.see(m.x + 56, m.y, 140)) { const on = m.lit > 1.2 || (m.lit > 0 && Math.sin(t * 22) > 0); blitSprite(artSprite('ktLan' + on, 124, 112, 62, 4, c => KTart.lantern(c, on), 1.2), m.x + 56, m.y); if (on) Lumen.lamp(m.x + 56, m.y + 42, 190, '#ffb04a', 0.85); }
    Pickups.draw(); if (!(d.st === 'under' || (d.st === 'ride' && d.wait))) this.drawDragon(st, t); Pools.draw(); if (st.phase === 'ride' || d.st === 'land') this.drawGates(st); else if (V.x + V.w > KT.gates[0][0] * T - 200) this.drawGates(st);
    // the string, the kite and its tail
    if (st.phase !== 'won') {
      const [hx, hy] = st.phase === 'ride' ? [d.x + 74, d.y - 6] : this.hand(st), kx = K.x + 11, ky = K.y + 16, q = Math.hypot(kx - hx, ky - hy), sag = clamp((KT.L - q) * 0.45, 0, 90);
      if (st.phase !== 'start') { ctx.strokeStyle = st.hang ? '#fff0b0' : 'rgba(255,250,235,0.9)'; ctx.lineWidth = st.hang ? 2.6 : 1.8; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo((hx + kx) / 2, (hy + ky) / 2 + sag, kx, ky + 6); ctx.stroke(); }
      const L = st.tail; if (L.length) { ctx.strokeStyle = '#fff6e0'; ctx.lineWidth = 1.8; ctx.beginPath(); for (const [x, y] of L) ctx.lineTo(x, y); ctx.stroke(); for (let i = 2; i < 12; i += 3) { const [x, y] = L[i], a = Math.atan2(y - L[i - 1][1], x - L[i - 1][0]); ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = ['#ff7a5a', '#ffd447', '#5fe0c8'][i % 3]; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 4, s * 8); ctx.lineTo(-s * 4, s * 8); ctx.closePath(); ctx.fill(); } ctx.restore(); } if (st.fire > 0) { const [x, y] = L[11]; ctx.save(); ctx.translate(x, y + 5); ctx.rotate(-0.4); KTart.flame(ctx, G.clock, 0.62 * Math.min(1, st.fire)); ctx.restore(); Lumen.lamp(x, y, 130, '#ffb04a', 0.8); } }
      ctx.save(); ctx.translate(kx, ky - 2); ctx.rotate(st.tan > 0 ? Math.sin(st.ang) * 0.9 : clamp((st.vK[0] - (st.phase === 'ride' ? d.v : 0)) * 0.0012, -0.34, 0.34)); const f = st.dash > 0 ? 1.12 : 1 + Math.sin(t * 7) * 0.02; ctx.scale(f, 1 / f); blitSprite(artSprite('ktKite' + K.id, 134, 76, 67, 42, c => KTart.kite(c, K.id), 1.3), 0, 0); ctx.restore();
      if (st.look > 280) Lumen.lamp(kx, ky, 110, '#fff0c8', 0.4);
      if (st.phase !== 'start') { K.pose = 'hang'; K.hands = [[-13, -21], [13, -21]]; } K.mood = st.tan > 0 ? 'scared' : st.dash > 0 ? 'fierce' : undefined;
    } else { K.pose = undefined; K.hands = undefined; K.mood = 'happy'; blitSprite(artSprite('ktKite' + K.id, 134, 76, 67, 42, c => KTart.kite(c, K.id), 1.3), 678.4 * T, 16.2 * T); }
    R.pose = st.hang || st.haul ? 'hang' : undefined; R.mood = st.haul ? 'scared' : st.hang ? 'wow' : d.st === 'chase' && st.phase === 'fly' ? 'scared' : undefined;
    if (st.look > 250) Lumen.lamp(R.x + 11, R.y + 10, 90, '#ffe2b8', 0.32);
    for (const c of st.crows) { ctx.save(); ctx.translate(c.x, c.y); if (c.vx < 0) ctx.scale(-1, 1); SkyArt.bird(ctx, G.clock * 1.4 + c.y, 1.15, '#4a446e', '#2f2a4c'); ctx.restore(); }
    for (const f of st.flocks) if (!f.gone && Cam.see(f.x, f.y, 60)) for (let i = 0; i < f.n; i++) { ctx.save(); ctx.translate(f.x + i * 26, f.y + Math.sin(t * 3 + i) * 2); SkyArt.bird(ctx, G.clock + i, 1, '#4a446e', '#2f2a4c'); ctx.restore(); }
  },
  drawGates(st) {
    for (const g of st.gates) { if (!Cam.see(g.x, 12 * T, 420)) continue; const hB = KT.harbour - g.b + 8;
      // from above: a festival banner on two ropes; from below: a ship's mast with its sails
      const sw = reduceMotion ? 0 : Math.sin(G.clock * 1.3 + g.x) * 0.02; ctx.save(); ctx.translate(g.x, g.a - 420); ctx.rotate(sw * 0.4); blitSprite(artSprite('ktBanner' + Math.round(g.a) % 3, 130, 440, 65, 0, c => { const col = ['#e2574c', '#2f8fb0', '#c98a2a'][Math.round(g.a) % 3], end = 420; c.strokeStyle = '#d9c8a0'; c.lineWidth = 3; for (const s of [-40, 40]) { c.beginPath(); c.moveTo(s, 0); c.lineTo(s, end - 210); c.stroke(); } Brush.beam(c, -54, end - 210, 54, end - 210, 9, '#8a5a38', 4); const G1 = c.createLinearGradient(-44, 0, 44, 0); G1.addColorStop(0, Brush.dark(col, 0.3)); G1.addColorStop(0.7, col); G1.addColorStop(1, Brush.lite(col, 0.2)); c.fillStyle = G1; c.beginPath(); c.moveTo(-44, end - 206); c.lineTo(44, end - 206); c.lineTo(44, end - 34); c.lineTo(22, end - 14); c.lineTo(0, end - 34); c.lineTo(-22, end - 14); c.lineTo(-44, end - 34); c.closePath(); c.fill(); c.strokeStyle = '#ffd98a'; c.lineWidth = 3; c.strokeRect(-36, end - 196, 72, 150); c.fillStyle = '#ffe6ae'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.57 + i * 0.628, r = i % 2 ? 11 : 25; c.lineTo(Math.cos(a) * r, end - 124 + Math.sin(a) * r); } c.closePath(); c.fill(); for (const x of [-22, 22]) { c.fillStyle = '#ffd447'; circleOn(c, x, end - 9, 6); c.fill(); } }, 1.1), 0, 0); ctx.restore(); Lumen.lamp(g.x, g.a - 10, 120, '#ffd98a', 0.7);
      ctx.save(); ctx.translate(g.x, g.b); blitSprite(artSprite('ktGate' + hB, 150, hB + 14, 75, 12, c => { Brush.beam(c, 0, 0, 0, hB, 13, '#7a5038', 5); Brush.beam(c, -54, 14, 54, 14, 9, '#8a5a38', 6); for (const s of [-1, 1]) { c.fillStyle = s < 0 ? '#f7ead2' : '#e2574c'; c.beginPath(); c.moveTo(s * 5, 20); c.lineTo(s * 50, 20); c.quadraticCurveTo(s * 62, 70, s * 44, 122); c.lineTo(s * 5, 112); c.closePath(); c.fill(); c.fillStyle = 'rgba(60,20,60,0.16)'; for (let j = 1; j < 4; j++) c.fillRect(s < 0 ? -56 : 5, 20 + j * 25, 50, 2.4); } }), 0, 0); ctx.restore(); ctx.fillStyle = '#ffd447'; circle(g.x, g.b, 8); ctx.fill(); Lumen.lamp(g.x, g.b, 110, '#ffd98a', 0.7);
      { const y = KT.harbour + Math.sin(G.clock * 1.4 + g.x) * 2; blitSprite(artSprite('ktHull', 220, 90, 110, 30, c => { c.fillStyle = '#6b3f4a'; c.beginPath(); c.moveTo(-100, -22); c.quadraticCurveTo(0, -4, 100, -22); c.quadraticCurveTo(84, 40, 50, 46); c.lineTo(-50, 46); c.quadraticCurveTo(-84, 40, -100, -22); c.closePath(); c.fill(); c.fillStyle = '#ffce73'; c.fillRect(-94, -21, 188, 4); for (const x of [-48, 0, 48]) { circleOn(c, x, 8, 6); c.fill(); } }), g.x, y - 4); } }
  },
  drawDragon(st, t) {
    const d = st.dr, h = d.hist; if (!h.length) return; const V = Cam.view(), face = Math.cos(d.a) < 0 ? -1 : 1, sh = d.shake > 0 ? Math.sin(t * 50) * 5 * d.shake : 0;
    for (let k = 12; k >= 1; k--) { const [x, y] = this.body(st, 20 + k * 38); if (x < V.x - 70 || x > V.x + V.w + 70 || y < V.y - 90) continue; const [x2, y2] = this.body(st, k * 38), a = Math.atan2(y2 - y, x2 - x); ctx.save(); ctx.translate(x, y + sh * (k % 2 ? 1 : -1)); const fl = Math.cos(a) < 0; ctx.rotate(fl ? a + 3.1416 : a); if (fl) ctx.scale(-1, 1); const tail = Math.max(0, k - 9); blitSprite(artSprite('ktHoop' + k % 3 + tail, 100, 110, 50, 58, c => KTart.hoop(c, k, tail), 1.1), 0, 0); if (k % 4 === 1 && k < 11) for (const s of [-1, 1]) { ctx.strokeStyle = '#2fb0a4'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-4, 26); ctx.quadraticCurveTo(-18 + s * 8, 44, -10 + s * 12 + Math.sin(t * 5 + k) * 6, 54); ctx.stroke(); } ctx.restore(); if (k % 2) Lumen.lamp(x, y, 120, ['#ff9a5a', '#ffd06a', '#6fe0d0'][k % 3], 0.5); }
    { const n = this.body(st, 500), n2 = this.body(st, 470); for (let r = 0; r < 3; r++) { ctx.strokeStyle = ['#ff5f4a', '#ffd447', '#2fb0a4'][r]; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(n[0], n[1]); const dx = Math.sign(n[0] - n2[0]) || -1; ctx.bezierCurveTo(n[0] + dx * 30, n[1] + Math.sin(t * 4 + r) * 18, n[0] + dx * 56, n[1] + Math.sin(t * 4 + r + 1) * 24 + r * 8 - 8, n[0] + dx * 92, n[1] + Math.sin(t * 4 + r + 2) * 26 + r * 12 - 12); ctx.stroke(); } }
    ctx.save(); ctx.translate(d.x, d.y + sh); ctx.rotate(face < 0 ? d.a + 3.1416 : d.a); if (face < 0) ctx.scale(-1, 1); ctx.scale(1.12, 1.12);
    ctx.save(); ctx.translate(18, 12); ctx.rotate(d.jaw * 0.55); blitSprite(artSprite('ktJaw', 110, 70, 26, 20, c => KTart.jaw(c), 1.2), 0, 0); ctx.restore(); if (d.jaw > 0.25) { ctx.fillStyle = 'rgba(90,16,30,0.9)'; ctx.beginPath(); ctx.moveTo(20, 10); ctx.lineTo(88, 6); ctx.lineTo(82, 8 + d.jaw * 32); ctx.lineTo(24, 20); ctx.closePath(); ctx.fill(); }
    blitSprite(artSprite('ktHead', 220, 200, 90, 124, c => KTart.head(c), 1.2), 0, 0); const bl = (t % 3.7) < 0.12 || d.calm > 0.6; ctx.fillStyle = '#2a1a30'; if (bl) { ctx.strokeStyle = '#7a1f2c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(26, -30, 9, 0.3, 2.8); ctx.stroke(); } else { ctx.beginPath(); ctx.ellipse(30, -29, 5, 8, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#fff'; circle(32, -32, 2.2); ctx.fill(); }
    for (const s of [0, 1]) { ctx.strokeStyle = s ? '#ffd98a' : '#ffb03a'; ctx.lineWidth = 4.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(76, -2); ctx.bezierCurveTo(70, 26 + s * 8, 30, 34 + Math.sin(t * 4 + s) * 9, -8 - s * 22, 40 + s * 14 + Math.sin(t * 4 + s + 1) * 12); ctx.stroke(); } ctx.restore(); Lumen.lamp(d.x + face * 30, d.y - 14, 190, '#ff9a5a', 0.65);
    // sparks on its paper
    for (const e of st.embers) if (e.X !== undefined) { if (e.t < 0) { const u = 1 + e.t / 0.8; ctx.strokeStyle = 'rgba(255,214,120,0.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(e.X + 60 * (1 - u) + 8, e.Y - 330 * (1 - u) - 24); ctx.lineTo(e.X + 60 * (1 - u), e.Y - 330 * (1 - u)); ctx.stroke(); Lumen.lamp(e.X + 60 * (1 - u), e.Y - 330 * (1 - u), 70, '#ffd47a', 0.8); } else { ctx.save(); ctx.translate(e.X, e.Y + 5); KTart.flame(ctx, G.clock + e.u, 0.45 + e.t * 0.16); ctx.restore(); Lumen.lamp(e.X, e.Y - 10, 110 + e.t * 14, '#ff9a3a', 0.85); } }
    // the ropes that hang from it
    for (const r of st.ropes) { const [bx, by] = this.body(st, r.d); ctx.strokeStyle = '#7a5038'; ctx.lineWidth = 5; ctx.lineCap = 'round'; const line = () => { ctx.beginPath(); ctx.moveTo(bx, by + 24); ctx.quadraticCurveTo((bx + r.x) / 2, Math.max(by, r.y) - (r.tied >= 0 ? 60 : 10), r.x, r.y); ctx.stroke(); }; line(); ctx.strokeStyle = '#f0d9a0'; ctx.lineWidth = 2.6; line(); ctx.fillStyle = r.tied >= 0 ? '#ffd447' : '#e2574c'; circle(r.x, r.y, 7); ctx.fill(); if (!r.held && r.tied < 0) Lumen.lamp(r.x, r.y, 70, '#ffe08a', 0.6); }
  },
  drawTop() {
    const st = G.mst, t = G.clock, night = st.look > 380; for (const [i, x] of KT.rings.entries()) if (Cam.see(x * T, 16.5 * T, 80)) { const on = st.ropes.some(r => r.tied === i); ctx.strokeStyle = '#3a3550'; ctx.lineWidth = 6; circle(x * T, 16.3 * T, 11); ctx.stroke(); ctx.strokeStyle = on ? '#ffd447' : '#9a94b8'; ctx.lineWidth = 3.4; circle(x * T, 16.3 * T, 11); ctx.stroke(); ctx.fillStyle = '#4a4660'; rr(x * T - 13, 16.7 * T, 26, 10, 3); ctx.fill(); }
    Props.draw('front'); if (st.fw.length) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const f of st.fw) { KTart.fire(ctx, f.x, f.y, f.t, f.col, f.r, f.s); if (f.t < 0.5) Lumen.lamp(f.x, f.y, f.r * 2.2, f.col, 0.8 * (1 - f.t * 2)); } ctx.restore(); }
    if (night && !reduceMotion) { const V = Cam.view(); for (let i = 0; i < 16; i++) { const h = hash(i, 9), x = V.x + ((h % 1000) / 1000 * V.w + t * 9) % V.w, y = V.y + V.h - ((((h >>> 10) % 1000) / 1000 * V.h + t * (12 + h % 9)) % V.h); ctx.fillStyle = `rgba(255,190,100,${0.35 + 0.3 * Math.sin(t * 2 + i)})`; circle(x, y, 1.6); ctx.fill(); } }
    // how much wind is left, by the runner's hands
    if (st.hang && st.lift < KT.lift - 0.02) HUD.meter(st.run.x + 11, st.run.y - 34, 38, st.lift / KT.lift, '#8fe0ff'); for (const r of st.ropes) if (r.held && r.k > 0) HUD.meter(KT.rings[r.ring] * T, 14.6 * T, 44, r.k, '#ffd447');
  },
  hud() {
    const st = G.mst; HUD.count(0, c => PICKUP_ART.star(c, 0), Pickups.got, Pickups.total); if (G.mode !== 'play' || st.phase === 'won') return; const R = st.run, K = st.fly, d = st.dr, q = this.plan(st);
    if (st.phase === 'start') { HUD.prompt(R.id, 'right', 'Run!'); return; }
    if (st.tan > 0.3 && Math.abs(R.vx) < 60 && R.grounded) { HUD.prompt(R.id, 'right', 'Run it up!'); return; }
    if (st.haul) return;
    if (st.phase === 'fly' && q && q.fly && q.on && !R.onMover && d.st !== 'ride') { const near = q.e - q.cx < 330; if (near && R.grounded && st.seen.fly !== q.i) HUD.prompt(R.id, ['jump', 'act'], 'Jump and hold'); if (!R.grounded && !st.hang && near) HUD.prompt(R.id, 'act', 'Hold!'); if (st.hang) { st.flown = q.i; } }
    if (st.hang && st.lift > 0.2 && R.y > (q ? q.y - 120 : 0) && !(st.inK && st.inK.up) && !K.input.up) HUD.prompt(K.id, 'jump', 'Pull up!');
    if (st.phase === 'fly' && st.wash.some(w => !w.off && w.x0 - K.x < 260 && w.x1 > K.x && w.i < 2) && st.cd <= 0) HUD.prompt(K.id, 'act', 'Swoop!'); if (st.crows.some(c => c.t > 0 && !c.out && Math.abs(c.x - K.x) < 170) && st.cd <= 0) HUD.prompt(K.id, 'act', 'Swoop!');
    const l = st.lan.find(m => !(m.lit > 0) && m.x + 112 > R.x - 30 && m.x < R.x + 420); if (l && R.x > 300 * T && R.x < 384 * T) { if (st.fire > 0) HUD.point(l.x + 56, l.y - 4, { col: '#ffb04a' }); else { const b = KT.bowls.reduce((a, c) => (Math.abs(c[0] * T - K.x) < Math.abs(a[0] * T - K.x) ? c : a)); HUD.point(b[0] * T, b[1] * T - 150, { col: '#ffb04a' }); } }
    if (d.st === 'ride' && d.up && d.wait) HUD.point(d.x - 130, d.y - 40, { text: 'Jump on!' });
    if (st.phase === 'ride') { for (const e of st.embers) if (e.t > 0) HUD.point(e.X, e.Y - 34, { id: R.id }); const g = st.gates.find(g => !g.done); if (g && g.x - d.x < 620) HUD.point(g.x, (g.a + g.b) / 2, { id: K.id }); }
    if (st.ropes.length) { const h = st.ropes.find(r => r.held); if (!h) { const r = st.ropes.filter(r => r.tied < 0).sort((a, b) => Math.hypot(a.x - K.x, a.y - K.y) - Math.hypot(b.x - K.x, b.y - K.y))[0]; if (r) HUD.point(r.x, r.y - 8, { id: K.id }); } else { const i = h.ring >= 0 ? h.ring : KT.rings.findIndex((x, j) => !st.ropes.some(q => q.tied === j)); HUD.point(KT.rings[i] * T, 15.6 * T, {}); if (h.ring >= 0 && Math.abs(R.x + 11 - KT.rings[i] * T) < 40) HUD.prompt(R.id, 'act', 'Hold: tie!'); } }
  },
};
