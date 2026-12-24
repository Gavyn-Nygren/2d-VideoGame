/* Pip & Bo - 21-1 Hot Air Balloon Climb (rebuilt Dec 2026; mode 'balloon'): one big balloon, one wide deck, two pairs of feet.
   Where you stand steers her: weight on the right drifts right, one on each side keeps her straight. Holding the action in the
   middle fires the burner (up); let go and she cools (down). Holding it at a sewing basket (left and right) patches a tear on
   that side: tears leak, and with three she sinks. No seats: anybody can do any job, and there are always more jobs than hands.
     The Fair          lift off from the meadow; a runaway kite makes the first tear
     The High Villages floating isles, a waterfall that cools you, geese that perch on the rail and peck (run at them)
     The Thunderhead   lightning marks its spot first: lean away. Then the big one hits: she falls until both sides are sewn
                       and the burner is lit again, and shoots out of the top of the storm
     Over the clouds   night, northern lights, comets
     Sunrise Harbour   both to an end of the deck, winch her in, walk off the pier
   Heights (alt) are px above the meadow. BL.lane is the good way up: stars lie on it and the brain follows it. */
'use strict';

const BL = {
  W: 1200, gy: 434 * T, half: 125, bagY: 190, bagR: 90, basket: 92, dock: 12300, rip: 7500, low: 6500, out: 7950,
  heatUp: 0.55, cool: 0.17, hover: 0.42, up: 300, down: 210, push: 330, vmax: 190,
  // where each part begins
  part: { village: 1250, storm: 4960, night: 8000, dawn: 10900 },
  // [height of its ground, x, w, look, depth, options]
  isles: [
    [1000, -80, 480, 'meadow', 190], [1040, 1060, 230, 'meadow', 130], [2015, 640, 650, 'meadow', 220, { crystal: '#ffd0f0' }],
    [2870, -80, 410, 'meadow', 180], [2900, 930, 360, 'meadow', 170], [3785, 460, 400, 'meadow', 190, { crystal: '#c9f4ff' }], [4760, -80, 520, 'meadow', 210],
    [5515, 470, 260, 'storm', 130, { crystal: '#b9c4ff' }], [6350, -80, 380, 'storm', 170], [6380, 800, 490, 'storm', 190, { crystal: '#b9c4ff' }],
    [8700, -80, 510, 'moon', 190], [8740, 900, 390, 'moon', 170, { crystal: '#a9e8ff' }], [9645, 560, 730, 'moon', 220], [10730, -80, 640, 'moon', 210, { crystal: '#d9c4ff' }],
    [11400, 430, 340, 'dawn', 170],
  ],
  // the rows of rock: [ground, depth, the middle of the way past it]
  rows: [[1000, 190, 760], [2015, 220, 300], [2870, 180, 630], [3785, 190, 240], [4760, 210, 660], [5515, 130, 900], [6380, 190, 550], [8740, 210, 665], [9645, 220, 290], [10730, 210, 870], [11400, 170, 985]],
};
BL.lane = [[0, 600], [380, 600], ...BL.rows.flatMap(([a, d, x], i) => [[a - d - 300, x], [a + 45, x], ...(i === 6 ? [[7000, 600], [8000, 600]] : [])]), [BL.dock - 420, 600], [BL.dock + 200, 600]];
SkyArt.PAL.moon = { grass: '#7fb0d8', grass2: '#3f6aa8', soil: '#54639a', rock: '#7f86c8', rock2: '#565aa0', deep: '#232a66', fl: ['#e2f2ff', '#c4b8ff', '#ffffff'] };
SkyArt.PAL.dawn = { grass: '#b9dd6a', grass2: '#5f9d58', soil: '#a86a4e', rock: '#d9a3a8', rock2: '#a8709a', deep: '#5a3f7c', fl: ['#fff0c0', '#ff9fb8', '#ffffff'] };
const BL_LAND = Land.make(40, 438, m => {
  m.ground(0, 39, 434); m.clear(16, 434, 8, 2); m.put(4, 433, '1'); m.put(6, 433, '2');
  const r = 434 - BL.dock / T; m.fill(0, r, 16, 2, '%'); m.fill(24, r, 16, 2, '%'); m.put(33, r - 1, 'E');
});
(() => {
  const LV = LEVELS.find(l => l.name === 'Hot Air Balloon Climb');
  for (const k of ['map', 'rooms', 'jobs', 'jobOf', 'jobSwap', 'ownStep', 'ownHUD', 'noFalls', 'roomWord', 'signs', 'howTo', 'legend', 'noTime']) delete LV[k];
  Object.assign(LV, BL_LAND, {
    mode: 'balloon', drawn: true, big: true, respawn: 'safe', passPartners: true, noFalls: true, recordName: 'Hot Air Balloon Climb 2', theme: { terrain: 'meadow' },
    cam: { zoom: 1.12, min: 0.88, look: 0, pad: [120, 30], y: 0.5, leash: false },
    act: { label: 'burn' },
    legend: ['<b>Pip</b> <kbd>A</kbd><kbd>D</kbd> run (your weight steers) <kbd>W</kbd> jump <kbd>F</kbd> hold: burn, or sew a tear', '<b>Bo</b> <kbd>←</kbd><kbd>→</kbd> run (your weight steers) <kbd>↑</kbd> jump <kbd>/</kbd> hold: burn, or sew a tear'],
    howTo: ['Where you stand steers her. The burner is in the middle.', 'Hits tear the cloth: hold the action at a sewing basket to patch that side.'],
    tip: 'Lean left, lean right, burn, sew. More jobs than hands, so keep calling them out!',
    signs: [{ x: 10.6 * T, y: 434 * T, text: 'All aboard!', post: true }, { x: 30 * T, y: 434 * T, text: 'Your weight steers.\nHold the burner to rise.', post: true }],
  });
})();
Object.assign(Sfx.extra, {
  blFire() { this.noise(0.24, { f: 380, to: 160, vol: 0.075 }); this.noise(0.2, { f: 1300, to: 700, vol: 0.022 }); },
  blRip() { this.noise(0.34, { f: 2600, to: 420, vol: 0.13 }); this.tone(300, 0.2, 'sawtooth', 0.04, 90); },
  blSew() { this.noise(0.05, { f: 2400, to: 3200, vol: 0.03 }); this.tone(700, 0.05, 'triangle', 0.03, 900); },
  blPatch() { this.tone(520, 0.09, 'triangle', 0.07, 700); this.tone(780, 0.16, 'triangle', 0.07, 1040, 0.08); },
  blHonk() { this.tone(410, 0.1, 'sawtooth', 0.045, 320); this.tone(380, 0.13, 'sawtooth', 0.045, 290, 0.13); },
  blBolt() { this.noise(0.1, { f: 5000, to: 1800, vol: 0.16 }); this.noise(1.2, { f: 300, to: 60, vol: 0.18, at: 0.05 }); this.tone(48, 1, 'sawtooth', 0.05, 30, 0.05); },
  blWarn() { this.tone(1200, 0.07, 'square', 0.02); this.tone(1200, 0.07, 'square', 0.02, null, 0.16); },
  blBump() { this.tone(110, 0.16, 'triangle', 0.12, 60); this.noise(0.12, { f: 500, to: 200, vol: 0.09 }); },
  blComet() { this.noise(0.7, { f: 3000, to: 700, vol: 0.05 }); this.tone(1500, 0.6, 'sine', 0.02, 500); },
  blWinch() { this.noise(0.05, { f: 900, to: 500, vol: 0.05 }); this.tone(160, 0.05, 'square', 0.025, 130); },
  blHorn() { this.tone(98, 1.1, 'sawtooth', 0.05); this.tone(147, 1.1, 'sawtooth', 0.035); },
});

/* ---------- the skies ---------- */
SkyVista.sets.valley = [
  { par: 0.02, up: 0.03, w: 1.7, paint(c, w, h) { Brush.range(c, w, h, { base: 420, amp: 230, n: 8, seed: 4, col: '#8fa9d8', dark: '#7f96cc', lite: '#dfe9fb' }); } },
  { par: 0.05, up: 0.07, w: 1.9, paint(c, w, h, R, p) { // patchwork fields and a river
    const f = Brush.ridge(9, w, 366, 26, 2); Brush.hill(c, w, h, f, { top: '#c4e6a0', bot: '#8fc07a' }); for (let i = 0; i < 46; i++) { const x = R(0, w), y = R(384, 520), s = R(40, 110); c.save(); c.globalAlpha = 0.6; c.fillStyle = ['#d8dc7c', '#8fc46e', '#b9d982', '#e2c878', '#77b06a'][i % 5]; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s, y - 5); c.lineTo(x + s * 1.24, y + 13); c.lineTo(x + s * 0.18, y + 19); c.closePath(); c.fill(); c.restore(); }
    c.strokeStyle = '#bfe6fa'; c.lineCap = 'round'; for (let i = 0; i < 24; i++) { const u = i / 24; c.lineWidth = 4 + u * 15; c.beginPath(); c.moveTo(w * 0.6 + Math.sin(u * 8) * 70 * u, 378 + u * 170); c.lineTo(w * 0.6 + Math.sin((u + 0.045) * 8) * 70 * (u + 0.045), 378 + (u + 0.045) * 170); c.stroke(); } } },
  { par: 0.1, up: 0.14, w: 2, paint(c, w, h, R, p) { const f = Brush.ridge(15, w, 430, 24, 2); Brush.hill(c, w, h, f, { top: '#a4d97c', bot: '#5f9f5c' }); for (let i = 0; i < 64; i++) { const x = R(0, w), s = R(22, 44); p(x, s, X => Brush.tree(c, X, f(((X % w) + w) % w) + R(2, 46), s, { leaf: ['#5da35e', '#79b85f', '#4f945c'][i % 3] }, i % 7, i % 4 ? 'oak' : 'pine')); } for (const [u, s, k] of [[0.2, 34, 1], [0.225, 28, 2], [0.25, 36, 3], [0.28, 26, 4], [0.7, 34, 5], [0.73, 28, 6]]) p(u * w, 40, X => Brush.house(c, X, f(((X % w) + w) % w) + 16, s, { roof: ['#d9674a', '#5f86c8', '#e8a53d'][k % 3] }, k)); p(w * 0.3, 40, X => Brush.windmill(c, X + 16, f(X % w) + 10, 74, {}, 0.5)); } },
  { par: 0.2, up: 0.3, w: 2.1, paint(c, w, h, R, p) { const f = Brush.ridge(22, w, 486, 18, 2); Brush.hill(c, w, h, f, { top: '#8fce66', bot: '#4a8a50' }); for (let i = 0; i < 30; i++) { const x = (i + R(0, 0.8)) / 30 * w, s = R(56, 104); p(x, s, X => Brush.tree(c, X, f(((X % w) + w) % w) + 14, s, { leaf: ['#5da84e', '#84bf55', '#e8a15a', '#4f9a55'][i % 4] }, i, ['oak', 'birch', 'pine', 'oak'][i % 4])); } } },
];
SkyVista.sets.heights = [ // the sky over the clouds
  { par: 0.02, up: 0.015, w: 1.7, paint(c, w, h, R, p) { const pal = { lite: '#ffffff', mid: '#dfe6fa', dark: '#97a8dc' }; for (const [u, W0, H0, s] of [[0.14, 330, 250, 4], [0.44, 240, 170, 7], [0.74, 420, 300, 9]]) p(u * w, 280, X => SkyArt.tower(c, X, 480, W0, H0, pal, s)); SkyArt.sea(c, w, h, 440, 170, pal, 5, p); } },
  { par: 0.05, up: 0.03, w: 1.8, paint(c, w, h, R, p) { for (const [u, y, s, k] of [[0.1, 330, 170, 2], [0.4, 290, 110, 4], [0.7, 350, 210, 5]]) p(u * w, 140, X => { c.save(); c.translate(X - s / 2, y); c.scale(0.6, 0.6); SkyArt.isle(c, s / 0.6, { seed: k + 60, depth: s * 0.7, pal: 'moon', fl: 90 }); c.restore(); SkyArt.temple(c, X, y, s * 0.4, { wall: '#eef1fb', roof: '#dcb887' }); for (const d of [-0.34, 0.34]) Brush.tree(c, X + d * s, y, s * 0.26, { leaf: '#8fb4d8', trunk: '#6d7aa8' }, k, 'pine'); }); SkyArt.sea(c, w, h, 476, 220, { lite: '#ffffff', mid: '#e2e9fb', dark: '#a3b4e4' }, 12, p); } },
  { par: 0.1, up: 0.05, w: 1.9, drift: 5, paint(c, w, h, R, p) { SkyArt.sea(c, w, h, 506, 300, { lite: '#ffffff', mid: '#e8eefc', dark: '#afbfe8' }, 21, p); } },
];
// clouds that pass by close: a tile that repeats both ways
SkyVista.tile = function (key, w, h, paint, camX, camY, par, a = 1) {
  if (a <= 0.01) return; const z = Cam.on ? 1 + (Cam.z - 1) * par : 1, sp = artSprite(key, w, h, 0, 0, c => { const R = Brush.rng(7), p = (x, y, r, fn) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) if (x + dx > -r && x + dx < w + r && y + dy > -r && y + dy < h + r) fn(x + dx, y + dy); }; paint(c, w, h, R, p); }, 1.01), ox = -((((camX * par) % w) + w) % w), oy = -((((camY * par) % h) + h) % h);
  ctx.save(); ctx.globalAlpha = a; ctx.scale(z, z); for (let y = oy; y < H / z; y += h - 0.5) for (let x = ox; x < W / z; x += w - 0.5) blitSprite(sp, x, y); ctx.restore();
};
const BL_SKY = [ // [height, the vista's look, the light]
  [0, { sky: ['#4a9be8', '#96d3f6', '#ffeccf', '#ffdca8'], sun: [770, 120, 34, '#ffe08c'], haze: '#fdebd8', fog: 0.36, shade: ['#ffe2b0', 0.04], stars: 0 }, { day: 1, dayCol: '#fff6ea', sun: [770, 120], sunCol: '#ffe9b8', rays: 0.3, mist: 0.05, mistCol: '#fff4e4', haze: 0.05, hazeCol: '#ffe9cb', shadowTint: '#3a3a78', vignette: 0.22, caustics: 0 }],
  [2400, { sky: ['#2467c8', '#5aabee', '#c4e8fb', '#e6f5fd'], sun: [800, 70, 28, '#fff2c4'], haze: '#d9eefc', fog: 0.4, shade: ['#86b2f2', 0.08], stars: 0 }, { day: 1, dayCol: '#ffffff', sun: [800, 70], sunCol: '#fff6dc', rays: 0.3, mist: 0.05, mistCol: '#ffffff', haze: 0.05, hazeCol: '#d9eefc', shadowTint: '#2f3f88', vignette: 0.22, caustics: 0 }],
  [4700, { sky: ['#2c3a68', '#56689a', '#8b9bc4', '#a9b5d6'], sun: null, haze: '#7f8db4', fog: 0.5, shade: ['#2a3666', 0.4], stars: 0 }, { day: 0.88, dayCol: '#dbe2f8', sun: [480, -60], sunCol: '#b9c6ee', rays: 0.05, mist: 0.2, mistCol: '#9dabd2', haze: 0.05, hazeCol: '#7f8db4', shadowTint: '#1a2250', vignette: 0.34, caustics: 0 }],
  [5250, { sky: ['#171d3c', '#2a335e', '#46517e', '#56618c'], sun: null, haze: '#46517e', fog: 0.7, shade: ['#1c2450', 0.6], stars: 0 }, { day: 0.84, dayCol: '#ccd6f6', sun: [480, -60], sunCol: '#8fa0d8', rays: 0, mist: 0.24, mistCol: '#7482b2', haze: 0.05, hazeCol: '#46517e', shadowTint: '#0e1436', vignette: 0.46, caustics: 0 }],
  [7700, { sky: ['#0e1434', '#1b2450', '#33407a', '#4d5c98'], sun: null, haze: '#33407a', fog: 0.7, shade: ['#1c2450', 0.6], stars: 0.2 }, { day: 0.82, dayCol: '#c4d0f6', sun: [200, 100], sunCol: '#c4d2ff', rays: 0, mist: 0.2, mistCol: '#6d7cc0', haze: 0.05, hazeCol: '#33407a', shadowTint: '#0c1236', vignette: 0.44, caustics: 0 }],
  [8100, { sky: ['#03061c', '#0a1040', '#1a2668', '#3c4c98'], sun: [200, 110, 34, '#dfe8ff'], moon: true, haze: '#26357e', fog: 0.2, shade: ['#0c1452', 0.62], stars: 1 }, { day: 0.72, dayCol: '#b9c8ff', sun: [200, 110], sunCol: '#cfdcff', rays: 0.1, mist: 0.03, mistCol: '#5a6cc0', haze: 0.02, hazeCol: '#26357e', shadowTint: '#0a1040', vignette: 0.4, caustics: 0 }],
  [10300, { sky: ['#070a32', '#1c1c62', '#623a90', '#dc7c80'], sun: [200, 250, 34, '#dfe8ff'], moon: true, haze: '#5a3e90', fog: 0.2, shade: ['#24186a', 0.5], stars: 0.9 }, { day: 0.8, dayCol: '#d6ccff', sun: [480, 420], sunCol: '#ffb09a', rays: 0.1, mist: 0.03, mistCol: '#a070c0', haze: 0.02, hazeCol: '#5a3e90', shadowTint: '#1c1450', vignette: 0.36, caustics: 0 }],
  [12000, { sky: ['#2c5cc4', '#8c86dc', '#ff9f86', '#ffd878'], sun: [610, 372, 58, '#ffd45e'], haze: '#ffb090', fog: 0.2, shade: ['#e8806e', 0.24], stars: 0.12 }, { day: 1, dayCol: '#ffeede', sun: [610, 372], sunCol: '#ffd08a', rays: 0.24, mist: 0.03, mistCol: '#ffd0b0', haze: 0.02, hazeCol: '#ffb090', shadowTint: '#48306c', vignette: 0.26, caustics: 0 }],
];

const BLart = {
  // the launching bed the deck rests in: planks at the sides, straw at the bottom
  bed(c) {
    const R = Brush.rng(8); c.fillStyle = '#3d2430'; c.fillRect(-121, -2, 242, 66); const g = c.createLinearGradient(0, 0, 0, 62); g.addColorStop(0, 'rgba(20,10,24,0.55)'); g.addColorStop(1, 'rgba(20,10,24,0)'); c.fillStyle = g; c.fillRect(-121, -2, 242, 66);
    for (let i = 0; i < 150; i++) { const x = R(-116, 116), y = R(34, 64), a = R(-0.5, 0.5), l = R(9, 20); c.strokeStyle = ['#c9983f', '#e6bd5e', '#f4d986', '#a97a30'][i % 4]; c.lineWidth = R(1.6, 3); c.beginPath(); c.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
    for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#8a5a38' : '#9c6a42'; c.fillRect(s > 0 ? 108 : -122, -4 + i * 17, 14, 16); c.fillStyle = 'rgba(255,230,190,0.25)'; c.fillRect(s > 0 ? 108 : -122, -4 + i * 17, 14, 2.4); } }
  },
  bagPath(c, k = 1) { const r = 92 * k; c.beginPath(); c.moveTo(-r * 0.24, 112); c.bezierCurveTo(-r * 0.5, 78, -r, 42, -r, -4); c.bezierCurveTo(-r, -64, -r * 0.56, -98, 0, -98); c.bezierCurveTo(r * 0.56, -98, r, -64, r, -4); c.bezierCurveTo(r, 42, r * 0.5, 78, r * 0.24, 112); c.closePath(); },
  bag(c) { // origin: the bag's middle (its widest)
    const cols = ['#f0643c', '#fff0d6', '#3f7fd8', '#fff0d6', '#f0643c', '#fff0d6', '#3f7fd8'], ks = [1, 0.86, 0.68, 0.48, 0.28, 0.1];
    this.bagPath(c, 1.02); c.fillStyle = '#5a2a3c'; c.fill(); ks.forEach((k, i) => { this.bagPath(c, k); c.fillStyle = cols[i]; c.fill(); c.strokeStyle = 'rgba(80,30,50,0.35)'; c.lineWidth = 1.3; c.stroke(); });
    c.save(); this.bagPath(c, 1); c.clip();
    // panels, a band of stars, the cloth's sag
    c.strokeStyle = 'rgba(90,40,60,0.2)'; c.lineWidth = 1; for (let y = -84; y < 110; y += 17) { c.beginPath(); c.moveTo(-96, y); c.quadraticCurveTo(0, y + 14, 96, y); c.stroke(); }
    c.fillStyle = '#2f3f88'; c.beginPath(); c.moveTo(-98, -4); c.quadraticCurveTo(0, 22, 98, -4); c.lineTo(98, 21); c.quadraticCurveTo(0, 47, -98, 21); c.closePath(); c.fill(); c.strokeStyle = '#ffc53d'; c.lineWidth = 2.6; for (const d of [0, 25]) { c.beginPath(); c.moveTo(-98, -4 + d); c.quadraticCurveTo(0, 22 + d, 98, -4 + d); c.stroke(); }
    for (let i = -3; i <= 3; i++) { const x = i * 26 * (1 - Math.abs(i) * 0.035), y = 21.5 - i * i * 1.25; c.fillStyle = '#ffd447'; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -1.5708 + k * 0.6283, q = k & 1 ? 3.4 : 7.6; c.lineTo(x + Math.cos(a) * q * (1 - Math.abs(i) * 0.12), y + Math.sin(a) * q); } c.closePath(); c.fill(); }
    let g = c.createRadialGradient(34, -46, 6, 4, 0, 122); g.addColorStop(0, 'rgba(255,255,236,0.6)'); g.addColorStop(0.34, 'rgba(255,255,255,0.12)'); g.addColorStop(0.62, 'rgba(60,20,80,0.08)'); g.addColorStop(1, 'rgba(48,16,84,0.62)'); c.fillStyle = g; c.fillRect(-110, -110, 220, 240); g = c.createLinearGradient(0, 40, 0, 112); g.addColorStop(0, 'rgba(60,20,60,0)'); g.addColorStop(1, 'rgba(60,20,60,0.42)'); c.fillStyle = g; c.fillRect(-110, 40, 220, 80); c.restore();
    c.fillStyle = '#7a2f3c'; c.beginPath(); c.ellipse(0, -97, 17, 5, 0, 0, 6.3); c.fill(); c.fillStyle = '#ffc53d'; rrOn(c, -10, -104, 20, 8, 3); c.fill(); circleOn(c, 0, -107, 4); c.fill();
    // the skirt
    c.fillStyle = '#f0643c'; c.beginPath(); c.moveTo(-23, 106); c.lineTo(23, 106); c.lineTo(17, 126); for (let i = 5; i >= -5; i -= 2) c.quadraticCurveTo(i * 3.4 - 1.5, 133, (i - 2) * 3.4 + 3.4, 126); c.closePath(); c.fill(); c.fillStyle = 'rgba(50,16,60,0.35)'; c.fillRect(-22, 106, 44, 5);
  },
  deck(c) { // origin: the middle of the floor you stand on
    const h = BL.half; c.fillStyle = '#4a2c1e'; rrOn(c, -h - 3, 5, h * 2 + 6, 33, 9); c.fill();
    for (let y = 0; y < 5; y++) for (let x = 0; x < 32; x++) { const X = -h + 2 + x * 7.8, Y = 8 + y * 5.8; c.fillStyle = (x + y) % 2 ? '#c98b4e' : '#a8703f'; rrOn(c, X, Y, 7.2, 5.2, 2); c.fill(); c.fillStyle = 'rgba(255,232,190,0.35)'; c.fillRect(X + 1, Y + 0.6, 5, 1.2); }
    let g = c.createLinearGradient(0, 6, 0, 38); g.addColorStop(0, 'rgba(50,20,30,0.45)'); g.addColorStop(0.3, 'rgba(50,20,30,0)'); g.addColorStop(1, 'rgba(50,20,50,0.5)'); c.fillStyle = g; rrOn(c, -h - 2, 6, h * 2 + 4, 31, 8); c.fill();
    Brush.boards(c, -h - 6, 0, h * 2 + 12, 9, '#d99a58', 4, { row: 9, nails: 0 }); c.fillStyle = 'rgba(255,240,205,0.6)'; c.fillRect(-h - 5, 0, h * 2 + 10, 1.8); c.fillStyle = '#ffc53d'; c.fillRect(-h - 5, 9, h * 2 + 10, 2.4);
    for (const s of [-1, 1]) for (const d of [30, 62]) { const X = s * (h - d + 8); c.strokeStyle = '#6b4a36'; c.lineWidth = 2; c.beginPath(); c.moveTo(X, 14); c.lineTo(X, 24); c.stroke(); c.fillStyle = '#d8c39a'; c.beginPath(); c.moveTo(X - 4, 24); c.lineTo(X + 4, 24); c.quadraticCurveTo(X + 13, 46, X, 48); c.quadraticCurveTo(X - 13, 46, X - 4, 24); c.fill(); c.fillStyle = 'rgba(80,50,40,0.28)'; c.beginPath(); c.moveTo(X - 4, 24); c.quadraticCurveTo(X - 13, 46, X, 48); c.quadraticCurveTo(X - 5, 38, X - 4, 24); c.fill(); }
    // two sewing baskets, a rope coil, the burner's frame
    for (const s of [-1, 1]) { const X = s * BL.basket; c.fillStyle = '#7a4a2c'; c.beginPath(); c.moveTo(X - 17, -15); c.lineTo(X + 17, -15); c.lineTo(X + 13, 0); c.lineTo(X - 13, 0); c.closePath(); c.fill(); c.strokeStyle = '#d9a25f'; c.lineWidth = 1.6; for (const y of [-11.5, -7.5, -3.5]) { c.beginPath(); c.moveTo(X - 15, y); c.lineTo(X + 15, y); c.stroke(); } for (const [dx, col] of [[-10, '#f0643c'], [-1, '#fff0d6'], [8, '#3f7fd8']]) { c.fillStyle = col; rrOn(c, X + dx - 5, -22, 11, 9, 4); c.fill(); } c.strokeStyle = '#e8ecf6'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(X + 12, -14); c.lineTo(X + 19, -27); c.stroke(); }
    c.fillStyle = '#5f6684'; rrOn(c, -15, -16, 30, 16, 4); c.fill(); c.fillStyle = '#8b93b8'; rrOn(c, -13, -15, 26, 5, 2.5); c.fill(); for (const s of [-1, 1]) { c.strokeStyle = '#6d7392'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(s * 12, -15); c.lineTo(s * 15, -62); c.stroke(); } c.strokeStyle = '#c97b3a'; c.lineWidth = 4.4; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(0, -62 + i * 4.4, 15 - i, 4.4, 0, 0, 6.3); c.stroke(); } c.strokeStyle = '#ffc98a'; c.lineWidth = 1.2; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(0, -63.4 + i * 4.4, 14 - i, 4, 0, 3.4, 5.4); c.stroke(); }
    c.strokeStyle = '#e04f4f'; c.lineWidth = 2; c.beginPath(); c.moveTo(18, -56); c.lineTo(18, -38); c.stroke(); c.fillStyle = '#ffd447'; circleOn(c, 18, -36, 3.4); c.fill();
  },
  rail(c) { const h = BL.half; for (let i = 0; i <= 8; i++) { const x = -h + i * h / 4; if (Math.abs(x) < 20) continue; c.fillStyle = '#7a4a2c'; rrOn(c, x - 2.5, -26, 5, 30, 2); c.fill(); c.fillStyle = '#e3b26a'; circleOn(c, x, -27, 3.4); c.fill(); } c.strokeStyle = '#e8d3a0'; c.lineWidth = 2.4; for (const s of [-1, 1]) for (let i = 1; i < 4; i++) { const a = s * i * h / 4, b = s * (i + 1) * h / 4; c.beginPath(); c.moveTo(a, -23); c.quadraticCurveTo((a + b) / 2, -14, b, -23); c.stroke(); } },
  folk(c, t, q) { // a villager who waves. Origin: feet
    const cols = ['#e8a13d', '#8fbf6a', '#c98ad0', '#e2706a', '#6fb0c8', '#d9b48a'], col = cols[q.k % 6], hop = Math.abs(Math.sin(t * 5 + q.k * 1.7)) * (q.k % 3 ? 3 : 7), s = 0.8 + (q.k % 4) * 0.09; c.save(); c.translate(0, -hop); c.scale(s, s); c.strokeStyle = Brush.dark(col, 0.25); c.lineWidth = 4.4; c.lineCap = 'round'; for (const d of [-1, 1]) { const a = Math.sin(t * 9 + q.k + d) * 0.4; c.beginPath(); c.moveTo(d * 8, -13); c.lineTo(d * (15 + a * 3), -26 - a * 6); c.stroke(); }
    c.fillStyle = Brush.dark(col, 0.3); c.beginPath(); c.ellipse(-4, -1, 4, 2.6, 0, 0, 6.3); c.ellipse(4, -1, 4, 2.6, 0, 0, 6.3); c.fill(); if (q.k % 2) for (const d of [-1, 1]) { c.fillStyle = col; circleOn(c, d * 7, -25, 4); c.fill(); } const g = c.createLinearGradient(-10, 0, 10, 0); g.addColorStop(0, Brush.dark(col, 0.18)); g.addColorStop(1, Brush.lite(col, 0.2)); c.fillStyle = g; rrOn(c, -10, -26, 20, 25, 9); c.fill(); c.fillStyle = '#fff'; for (const d of [-4, 4]) { circleOn(c, d, -17, 3.6); c.fill(); } c.fillStyle = '#2a2140'; for (const d of [-4, 4]) { circleOn(c, d, -18.2, 1.8); c.fill(); } c.fillStyle = '#7a2f3c'; c.beginPath(); c.arc(0, -11, 3, 0, 3.14); c.fill();
    if (q.k % 3 === 0) { c.fillStyle = '#5f86c8'; c.beginPath(); c.moveTo(-8, -24); c.quadraticCurveTo(0, -38, 8, -24); c.closePath(); c.fill(); c.fillStyle = '#ffd447'; circleOn(c, 0, -32, 2.6); c.fill(); } c.restore();
  },
  bunting(c, t, q) { const n = Math.round(q.w / 17); c.strokeStyle = '#f6efe0'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(q.w / 2, q.sag * 2, q.w, q.dy || 0); c.stroke(); for (let i = 1; i < n; i++) { const u = i / n, x = q.w * u, y = 2 * u * (1 - u) * q.sag * 2 + u * u * (q.dy || 0), a = Math.sin(t * 3 + i) * 0.16; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = ['#f0643c', '#ffd447', '#3f7fd8', '#ffffff', '#6fbf5f'][i % 5]; c.beginPath(); c.moveTo(-6, 0); c.lineTo(6, 0); c.lineTo(0, 13); c.closePath(); c.fill(); c.restore(); } },
  washing(c, t, q) { c.strokeStyle = '#e8dcc4'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(q.w / 2, 26, q.w, 0); c.stroke(); for (let i = 0; i < q.n; i++) { const u = (i + 0.7) / (q.n + 0.4), x = q.w * u, y = 52 * u * (1 - u), a = Math.sin(t * 2.6 + i * 1.3) * 0.18; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = ['#ffffff', '#ff9fb8', '#ffd447', '#8fd0f0', '#b9e08a'][i % 5]; if (i % 3 === 1) { c.beginPath(); c.moveTo(-8, 0); c.lineTo(8, 0); c.lineTo(13, 7); c.lineTo(9, 10); c.lineTo(7, 8); c.lineTo(7, 23); c.lineTo(-7, 23); c.lineTo(-7, 8); c.lineTo(-9, 10); c.lineTo(-13, 7); c.closePath(); c.fill(); } else if (i % 3 === 2) { c.beginPath(); c.moveTo(-7, 0); c.lineTo(7, 0); c.lineTo(8, 22); c.lineTo(2, 22); c.lineTo(0, 9); c.lineTo(-2, 22); c.lineTo(-8, 22); c.closePath(); c.fill(); } else c.fillRect(-10, 0, 20, 25); c.fillStyle = 'rgba(60,40,90,0.12)'; c.fillRect(-8, 0, 16, 4); c.restore(); } },
  stall(c, k) { const a = ['#e2574c', '#3f8fd0', '#e8a13d'][k % 3]; Brush.boards(c, -38, -30, 76, 30, '#a8703f', k, { row: 10 }); c.fillStyle = '#6b4630'; c.fillRect(-38, -76, 5, 76); c.fillRect(33, -76, 5, 76); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff3dc' : a; c.beginPath(); c.moveTo(-34 + i * 11.4, -86); c.lineTo(-22.6 + i * 11.4, -86); c.lineTo(-17 + i * 14 - 13, -64); c.arc(-24.5 + i * 14 - 13 + 0.5, -64, 7, 0, 3.14); c.closePath(); c.fill(); } for (let i = 0; i < 6; i++) { c.fillStyle = ['#ffd447', '#e2574c', '#8fd06a'][(i + k) % 3]; circleOn(c, -28 + i * 11, -34, 5.4); c.fill(); c.fillStyle = 'rgba(255,255,255,0.6)'; circleOn(c, -29.6 + i * 11, -36, 1.6); c.fill(); } },
  observatory(c) { Brush.stones(c, -56, -74, 112, 74, '#8a93c8', 8, { row: 15, round: true }); c.fillStyle = '#c4ccf2'; c.fillRect(-62, -80, 124, 8); const g = c.createRadialGradient(20, -112, 6, 0, -80, 66); g.addColorStop(0, '#d9f2ff'); g.addColorStop(0.5, '#6f9fd8'); g.addColorStop(1, '#3a4a98'); c.fillStyle = g; c.beginPath(); c.arc(0, -80, 56, Math.PI, 0); c.closePath(); c.fill(); c.strokeStyle = 'rgba(30,40,110,0.45)'; c.lineWidth = 1.6; for (const k of [0.35, 0.75]) { c.beginPath(); c.ellipse(0, -80, 56 * k, 56, 0, Math.PI, 0); c.stroke(); } c.save(); c.translate(14, -112); c.rotate(-0.72); c.fillStyle = '#2a3270'; c.fillRect(-14, -15, 30, 30); c.fillStyle = '#c98a2a'; rrOn(c, -6, -9, 60, 18, 4); c.fill(); c.fillStyle = '#ffd873'; rrOn(c, 44, -12, 18, 24, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(-4, -7, 48, 4); c.restore(); for (const x of [-32, 32]) { c.fillStyle = '#2f3a80'; rrOn(c, x - 9, -56, 18, 28, 9); c.fill(); c.fillStyle = '#ffcf7a'; rrOn(c, x - 6, -53, 12, 23, 6); c.fill(); } c.fillStyle = '#4a3a5a'; rrOn(c, -11, -42, 22, 42, 9); c.fill(); },
  lighthouse(c) { // origin: its foot's middle, 330 high
    for (let i = 0; i < 6; i++) { const w0 = 46 - i * 3.6, w1 = 46 - (i + 1) * 3.6, y0 = -i * 40, y1 = y0 - 40; c.fillStyle = i % 2 ? '#fff4e6' : '#e2574c'; c.beginPath(); c.moveTo(-w0, y0); c.lineTo(w0, y0); c.lineTo(w1, y1); c.lineTo(-w1, y1); c.closePath(); c.fill(); } const g = c.createLinearGradient(-46, 0, 46, 0); g.addColorStop(0, 'rgba(70,20,80,0.5)'); g.addColorStop(0.5, 'rgba(70,20,80,0)'); g.addColorStop(0.8, 'rgba(255,240,200,0.3)'); g.addColorStop(1, 'rgba(70,20,80,0.2)'); c.fillStyle = g; c.beginPath(); c.moveTo(-46, 0); c.lineTo(46, 0); c.lineTo(24.4, -240); c.lineTo(-24.4, -240); c.closePath(); c.fill();
    c.fillStyle = '#6b3f5a'; rrOn(c, -40, -252, 80, 13, 4); c.fill(); c.strokeStyle = '#6b3f5a'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-38, -268); c.lineTo(38, -268); c.stroke(); for (let x = -36; x <= 36; x += 9) { c.beginPath(); c.moveTo(x, -268); c.lineTo(x, -252); c.stroke(); } c.fillStyle = '#ffe9a8'; rrOn(c, -21, -292, 42, 42, 4); c.fill(); c.strokeStyle = '#6b3f5a'; c.lineWidth = 2.4; for (const x of [-21, -7, 7, 21]) { c.beginPath(); c.moveTo(x, -292); c.lineTo(x, -250); c.stroke(); } c.fillStyle = '#e2574c'; c.beginPath(); c.moveTo(-29, -291); c.quadraticCurveTo(0, -338, 29, -291); c.closePath(); c.fill(); c.fillStyle = '#ffc53d'; circleOn(c, 0, -318, 5); c.fill(); for (const y of [-60, -140, -200]) { c.fillStyle = '#6b3f5a'; rrOn(c, -7, y - 11, 14, 24, 7); c.fill(); c.fillStyle = '#ffcf7a'; rrOn(c, -4.6, y - 8, 9.2, 19, 5); c.fill(); }
  },
  airship(c, k) { // a little moored ship: origin the hull's middle
    const a = ['#3f9fb8', '#e8873d', '#8a6fd0'][k % 3], g = c.createRadialGradient(16, -76, 6, 0, -58, 88); g.addColorStop(0, Brush.lite(a, 0.5)); g.addColorStop(0.5, a); g.addColorStop(1, Brush.dark(a, 0.45)); c.fillStyle = g; c.beginPath(); c.ellipse(0, -60, 88, 31, 0, 0, 6.3); c.fill(); c.strokeStyle = 'rgba(255,240,210,0.7)'; c.lineWidth = 3; for (const x of [-46, 0, 46]) { c.beginPath(); c.ellipse(x, -60, 6, 31 * Math.sqrt(1 - x * x / 7744), 0, 1.57, 4.71, x > 0); c.stroke(); } c.fillStyle = Brush.dark(a, 0.2); c.beginPath(); c.moveTo(-74, -66); c.lineTo(-108, -88); c.lineTo(-100, -58); c.lineTo(-108, -34); c.closePath(); c.fill(); c.strokeStyle = '#6b4a36'; c.lineWidth = 2; for (const x of [-34, 34]) { c.beginPath(); c.moveTo(x, -34); c.lineTo(x * 0.9, -8); c.stroke(); }
    c.fillStyle = '#8a5a35'; c.beginPath(); c.moveTo(-52, -10); c.lineTo(56, -12); c.quadraticCurveTo(44, 14, 26, 15); c.lineTo(-34, 15); c.quadraticCurveTo(-48, 10, -52, -10); c.closePath(); c.fill(); c.fillStyle = '#c98b4e'; c.fillRect(-52, -12, 108, 5); for (const x of [-28, -6, 16]) { c.fillStyle = '#ffd98a'; circleOn(c, x, 2, 4); c.fill(); }
  },
  pier(c, w) { for (let x = 26; x < w; x += 74) { Brush.beam(c, x, 20, x, 150, 13, '#7a5038', x); Brush.beam(c, x, 90, x + 66, 26, 8, '#8a5a40', x + 3); } Brush.boards(c, 0, 0, w, 24, '#c98f5c', 9, { row: 12 }); c.fillStyle = 'rgba(255,240,210,0.65)'; c.fillRect(0, 0, w, 2.4); c.fillStyle = '#7a5038'; c.fillRect(0, 24, w, 7); },
  kite(c, t) { c.save(); c.rotate(-0.5 + Math.sin(t * 5) * 0.2); c.fillStyle = '#ffd447'; c.beginPath(); c.moveTo(0, -30); c.lineTo(20, 0); c.lineTo(0, 34); c.lineTo(-20, 0); c.closePath(); c.fill(); c.fillStyle = '#e2574c'; c.beginPath(); c.moveTo(0, -30); c.lineTo(20, 0); c.lineTo(0, 0); c.closePath(); c.moveTo(0, 34); c.lineTo(-20, 0); c.lineTo(0, 0); c.closePath(); c.fill(); c.strokeStyle = '#7a4a2c'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -30); c.lineTo(0, 34); c.moveTo(-20, 0); c.lineTo(20, 0); c.stroke(); c.strokeStyle = '#e2574c'; c.beginPath(); c.moveTo(0, 34); for (let i = 1; i < 7; i++) c.lineTo(Math.sin(t * 7 + i) * 7, 34 + i * 10); c.stroke(); c.restore(); },
  goose(c, t, sit) { c.save(); if (!sit) { SkyArt.bird(c, t, 1.25, '#ffffff', '#c9d2e6'); c.restore(); return; } const pk = Math.max(0, Math.sin(t * 9)) * 0.7; c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, -13, 17, 12, -0.12, 0, 6.3); c.fill(); c.fillStyle = '#cfd8ee'; c.beginPath(); c.ellipse(-5, -14, 12, 7, 0.2, 0, 6.3); c.fill(); c.save(); c.translate(12, -19); c.rotate(-0.5 + pk); c.strokeStyle = '#ffffff'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(6, -19); c.stroke(); circleOn(c, 7, -23, 6); c.fillStyle = '#ffffff'; c.fill(); c.fillStyle = '#ff9a3a'; c.beginPath(); c.moveTo(11, -26); c.lineTo(23, -22); c.lineTo(11, -19); c.closePath(); c.fill(); c.fillStyle = '#2a2140'; circleOn(c, 8, -24.6, 1.5); c.fill(); c.strokeStyle = '#2a2140'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(4, -28); c.lineTo(10, -26.6); c.stroke(); c.restore(); c.strokeStyle = '#ff9a3a'; c.lineWidth = 3; for (const x of [-4, 5]) { c.beginPath(); c.moveTo(x, -3); c.lineTo(x, 0); c.stroke(); } c.restore(); },
};

MODES.balloon = {
  medals: { bronze: 'Land at Sunrise Harbour', goals: [{ key: 'time', gold: 220, silver: 350 }, { key: 'bumps', gold: 8, silver: 18, word: 'bump' }, { key: 'stars', gold: 0.6, more: true, pct: true, word: 'the stars' }] },
  medalValues: () => ({ bumps: G.mst.bumps, stars: Pickups.got / Math.max(1, Pickups.total) }),
  laneX(alt) { const L = BL.lane; for (let i = 1; i < L.length; i++) if (alt < L[i][0]) { const [a, x] = L[i - 1], [b, y] = L[i]; return x + (y - x) * clamp((alt - a) / (b - a), 0, 1); } return 600; },

  setup(st) {
    Object.assign(st, { x: 600, alt: 0, vx: 0, vy: 0, heat: 0, lean: 0, sway: 0, swv: 0, phase: 'ground', t: 0, burning: -1, fireT: 0, tears: [], patches: [], bumps: 0, inv: 0, zone: -1, geese: [], flock: 0, kite: null, bolt: null, boltT: 2.5, comet: null, cometT: 2, gust: 0, relit: 0, winch: 0, wet: 0, flames: 0, up: 0, hideMarks: true });
    st.deck = Movers.add({ x: 600 - BL.half, y: BL.gy, w: BL.half * 2, h: 14, kind: 'deck' }); st.deck.off = false;
    st.rocks = BL.isles.map(([a, x, w, , d]) => { const y = BL.gy - a; return [{ x, y: y - 2, w, h: 48 }, { x: x + w * 0.1, y: y + 46, w: w * 0.8, h: d * 0.45 }]; });
    // stars along the good way up, a few more where the risk is
    for (let a = 330; a < BL.dock - 300; a += 148) if (!(a > BL.low && a < BL.part.night) && Math.floor(a / 148) % 5 !== 4) Pickups.add('star', this.laneX(a), BL.gy - a - 130);
    for (let i = 0; i < 4; i++) { Pickups.add('star', 1015, BL.gy - 3590 - i * 75); Pickups.add('star', 270, BL.gy - 5420 - i * 60); Pickups.add('star', 215, BL.gy - 11300 - i * 70); }
    const P = (l, x, a, box, key, f, o) => Props.add(l, x, BL.gy - a, box, key, f, o), tr = (x, a, s, k, sd, p) => P('back', x, a - 2, [-s * 0.6, -s * 1.1, s * 0.6, 8], 'tree' + k + sd + s + p.leaf, c => Brush.tree(c, 0, 0, s, p, sd, k), { sway: s > 90 ? 1 : 0.6 });
    const ho = (x, a, s, roof, k) => P('back', x, a, [-s * 0.9, -s * 1.7, s * 0.9, 6], 'blHo' + s + roof + k, c => Brush.house(c, 0, 0, s, { roof }, k)), fo = (x, a, k) => P('mid', x, a, [-24, -52, 24, 4], 'blFolk' + k, BLart.folk, { live: true, k }), bu = (x, a, w, sag, dy = 0) => P('back', x, a, [-4, -20, w + 4, sag + 30], 'blBunt' + x, BLart.bunting, { live: true, w, sag, dy });
    BL.isles.forEach(([a, x, w, pal, d, o], i) => P('mid', x, a, [-16, -26, w + 16, d + 90], 'blIsle' + i, c => SkyArt.isle(c, w, Object.assign({ seed: i + 31, pal, depth: d }, o))));
    const G1 = { leaf: '#5fa84a' }, G2 = { leaf: '#7fbf4e' }, B1 = { leaf: '#ff9fc0' }, S = { leaf: '#5d5a78', trunk: '#4a4660' }, N = { leaf: '#7fa8d8', trunk: '#4a5590' }, D = { leaf: '#ffb37c', trunk: '#8a5a4a' };
    // the fair
    P('back', 150, 0, [-110, -190, 110, 8], 'blTent1', c => Brush.tent(c, 0, 0, 170, { a: '#e2574c' })); P('back', 1050, 0, [-100, -170, 100, 8], 'blTent2', c => Brush.tent(c, 0, 0, 150, { a: '#3f8fd0' })); for (const [x, k] of [[290, 1], [392, 2], [800, 3]]) P('back', x, 0, [-46, -96, 46, 6], 'blStall' + k, c => BLart.stall(c, k));
    tr(30, 0, 170, 'oak', 4, G1); tr(1170, 0, 190, 'oak', 6, G2); tr(945, 0, 130, 'blossom', 5, B1); bu(150, 168, 300, 34, 40); bu(740, 128, 310, 30, -20); [430, 452, 745, 772, 798, 850, 876, 1000, 1080, 1120, 250, 70].forEach((x, i) => fo(x, 0, i)); P('mid', 1010, 0, [-24, -34, 24, 4], 'blSheep', (c, t) => BackLife.sheep(t, 0, 0, 1.7, 1), { live: true });
    // the high villages
    ho(60, 1000, 84, '#d9674a', 3); ho(170, 1000, 64, '#e8a53d', 5); tr(270, 1000, 130, 'oak', 7, G2); tr(1130, 1040, 110, 'pine', 3, G1); fo(330, 1000, 13); fo(1090, 1040, 14); P('back', 90, 1086, [0, -6, 170, 60], 'blWash1', BLart.washing, { live: true, w: 170, n: 6 });
    ho(760, 2015, 92, '#5f86c8', 6); ho(890, 2015, 72, '#d9674a', 2); P('back', 1040, 2015, [-90, -210, 90, 10], 'blMill', c => Brush.windmill(c, 0, 0, 150, { wall: '#fdf0dc' }, null)); P('back', 1040, 2015, [-80, -190, 80, -20], 'blSails', (c, t) => Brush.sails(c, 0, -93, 66, '#fff7e6', t * 0.8), { live: true }); tr(690, 2015, 96, 'birch', 3, G1); [820, 960, 1110].forEach((x, i) => fo(x, 2015, 15 + i)); P('back', 800, 2107, [0, -6, 150, 60], 'blWash2', BLart.washing, { live: true, w: 130, n: 5 });
    P('back', 90, 2870, [-60, -260, 60, 8], 'blTow', c => Brush.tower(c, 0, 0, 210, { wall: '#efe2d6', roof: '#d9674a' }, 4)); ho(210, 2870, 70, '#5f86c8', 4); tr(290, 2870, 80, 'blossom', 4, B1); fo(150, 2870, 19); fo(260, 2870, 20); ho(1080, 2900, 84, '#e8a53d', 7); tr(980, 2900, 110, 'oak', 9, G1); fo(1010, 2900, 21); fo(1150, 2900, 22); tr(640, 3785, 150, 'blossom', 6, B1); ho(740, 3785, 60, '#d9674a', 8); tr(520, 3785, 90, 'pine', 4, G1); fo(585, 3785, 23); fo(690, 3785, 24);
    ho(80, 4760, 90, '#5f86c8', 9); tr(200, 4760, 160, 'oak', 5, G1); P('back', 330, 4760, [-60, -180, 60, 8], 'blTow2', c => Brush.tower(c, 0, 0, 150, { wall: '#e0dcec', roof: '#5f86c8' }, 6)); tr(440, 4760, 100, 'pine', 6, G1); fo(260, 4760, 25); fo(390, 4760, 26);
    tr(600, 5515, 110, 'dead', 3, S); tr(160, 6350, 130, 'dead', 5, S); tr(960, 6380, 140, 'dead', 7, S); P('back', 1100, 6380, [-50, -60, 50, 8], 'blRk', c => Brush.rock(c, 0, 0, 44, { mid: '#6d7398' }, 5));
    P('back', 180, 8700, [-80, -190, 80, 8], 'blObs', BLart.observatory); tr(320, 8700, 110, 'pine', 3, N); tr(60, 8700, 130, 'pine', 7, N); tr(1000, 8740, 100, 'pine', 5, N); P('back', 1090, 8740, [-60, -90, 60, 8], 'blCr', c => SkyArt.crystal(c, 0, 3, 74, 0, '#a9e8ff')); fo(290, 8700, 27);
    ho(860, 9645, 80, '#6f7fd0', 5); ho(960, 9645, 60, '#a07fd0', 3); tr(700, 9645, 130, 'pine', 9, N); tr(1080, 9645, 150, 'pine', 4, N); P('back', 620, 9645, [-40, -76, 40, 8], 'blCr2', c => SkyArt.crystal(c, 0, 3, 56, 0, '#d9c4ff')); fo(800, 9645, 28); fo(1020, 9645, 29); P('back', 130, 10730, [-80, -200, 80, 8], 'blTow3', c => Brush.tower(c, 0, 0, 170, { wall: '#9fa8dc', roof: '#4a4aa0' }, 8)); tr(260, 10730, 140, 'pine', 11, N); tr(500, 10730, 100, 'pine', 5, N); ho(380, 10730, 74, '#6f7fd0', 7); fo(440, 10730, 30);
    tr(520, 11400, 130, 'blossom', 8, B1); tr(700, 11400, 100, 'oak', 5, D); fo(600, 11400, 31); fo(640, 11400, 32);
    for (const x of [90, 260, 360, 860, 960, 1140]) P('back', x, 0, [-10, -60, 10, 4], 'blFlag', c => { c.fillStyle = '#8a5a35'; c.fillRect(-2, -54, 4, 56); c.fillStyle = '#ffd447'; circleOn(c, 0, -55, 4); c.fill(); });
    // the harbour
    const A = BL.dock; P('mid', -10, A, [-4, -6, 500, 160], 'blPierL', c => BLart.pier(c, 490)); P('mid', 720, A, [-4, -6, 500, 160], 'blPierR', c => BLart.pier(c, 490)); P('back', 180, A, [-70, -340, 70, 8], 'blLight', BLart.lighthouse); ho(330, A, 84, '#5f86c8', 3); P('back', 1090, A, [-90, -190, 90, 8], 'blHouseR', c => Brush.house(c, 0, 0, 118, { roof: '#d9674a', wall: '#fff0dc' }, 6)); for (const [x, s] of [[420, 30], [452, 26], [846, 30]]) P('back', x, A, [-24, -44, 24, 6], 'blCrate' + s, c => Brush.crate(c, 0, 0, s)); P('back', 880, A, [-24, -44, 24, 6], 'blBar', c => Brush.barrel(c, 0, 0, 34));
    [250, 285, 395, 760, 800, 920, 950, 1040, 1160, 90].forEach((x, i) => fo(x, A, 33 + i)); bu(180, A + 236, 300, 60, 120); bu(720, A + 116, 330, 40, 30); for (const x of [476, 724]) P('mid', x, A, [-16, -90, 16, 4], 'blPost', c => { c.fillStyle = '#6b4a36'; rrOn(c, -5, -78, 10, 80, 3); c.fill(); c.fillStyle = '#e3b26a'; circleOn(c, 0, -80, 6); c.fill(); });
    HUD.chapter('The Fair', 'All aboard the big balloon');
  },

  tear(st, side, big) { if (st.tears.length > 3) return; st.tears.push({ side, k: 0, y: -30 + (st.tears.length * 37 % 70), big, t: 0 }); Sfx.play('blRip'); FX.shards(st.x + side * 70, st.deck.y - BL.bagY, 8, ['#f0643c', '#fff0d6', '#3f7fd8'], 220); },
  bump(st, x, y, side, k = 1, soft) { if (st.inv > 0) return; st.inv = 1.7; st.bumps++; st.swv += side * 1.6; Sfx.play('blBump'); FX.hit(x, y, { k: 0.7 * k, col: '#ffffff' }); FX.word(['Bonk!', 'Oof!', 'Bump!'][st.bumps % 3], x, y - 24, '#ffffff', 22); if (!soft) this.tear(st, side); },

  pre(dt) {
    const st = G.mst, ps = G.players, d = st.deck; st.t += dt; st.inv = Math.max(0, st.inv - dt);
    const aboard = p => p.alive && p.x + p.w > d.x - 6 && p.x < d.x + d.w + 6 && p.y + p.h > d.y - 300 && p.y + p.h < d.y + 30, all = ps.every(aboard), free = st.phase === 'ground' || st.phase === 'moored';
    // who burns, who sews, where the weight is
    let burn = -1, w = 0; st.sew = [null, null]; if (st.phase === 'moored') { st.burning = -1; st.burnK = 0; }
    else for (const p of ps) {
      if (!p.alive || !aboard(p)) continue; const r = (p.x + p.w / 2 - st.x) / BL.half; w += clamp(r, -1, 1) * 0.5; if (!p.input.act || p.stun > 0 || p.y + p.h < d.y - 60) continue;
      if (Math.abs(r * BL.half) < 46) burn = p.id; else for (const s of [-1, 1]) if (Math.abs(r * BL.half - s * BL.basket) < 34) { const q = st.tears.find(t => t.side === s); if (q) { q.k += dt / (q.big ? 1 : 0.8); st.sew[p.id] = q; if (Math.random() < dt * 9) Sfx.play('blSew'); if (q.k >= 1) { st.tears.splice(st.tears.indexOf(q), 1); st.patches.push({ x: s * (34 + st.patches.length * 13 % 30), y: q.y, r: (st.patches.length * 47 % 10 - 5) * 0.07, c: st.patches.length % 5 }); if (st.patches.length > 9) st.patches.shift(); st.heat = Math.min(1, st.heat + 0.1); Sfx.play('blPatch'); FX.glint(st.x + s * 50, d.y - BL.bagY + q.y, '#ffffff', 14); FX.word('Sewn!', st.x + s * 60, d.y - BL.bagY + q.y, C.gold, 20); } } }
    }
    if (st.phase === 'rip' && burn >= 0) { if (st.tears.length) burn = -1; else { st.relit += dt / 0.7; if (Math.random() < dt * 20) FX.sparks(st.x, d.y - 74, 3, '#ffd76a', -1.57, 0.6, 160); if (st.relit >= 1) this.boost(st); else burn = -1; } }
    if (st.phase === 'ground' && !all) burn = -1; st.burning = burn; st.burnK = approach(st.burnK || 0, burn >= 0 || st.phase === 'boost' ? 1 : 0, dt * 7); st.lean += (w - st.lean) * Math.min(1, dt * 7);
    if (burn >= 0) { st.fireT -= dt; if (st.fireT < 0) { st.fireT = 0.2; Sfx.play('blFire'); } } else st.fireT = 0;
    st.heat = clamp(st.heat + (burn >= 0 ? BL.heatUp : -BL.cool * (st.wet > 0 ? 3 : 1)) * dt, 0, Math.max(0.12, 1 - st.tears.length * 0.2));
    if (st.phase === 'ground') { if (burn >= 0 && st.heat > 0.4) { st.phase = 'fly'; HUD.say('Up we go! Lean to steer.', 2.6); FX.word('Lift-off!', st.x, d.y - 60, C.gold, 34); confetti(st.x, d.y - 40, 50); Sfx.play('roundWin'); Cam.punch(0.05); } }
    if (!free) this.fly(st, dt);
    // heroes stay on the deck
    const v = -st.vy * dt; Movers.to(d, st.x - BL.half, BL.gy - st.alt); if (!free) for (const p of ps) if (p.alive) { p.x = clamp(p.x, d.x + 3, d.x + d.w - p.w - 3); if (p.y + p.h > d.y + 3) { p.y = d.y - p.h; p.vy = 0; } else if (st.phase === 'rip' && !p.onMover) p.y = Math.max(p.y, d.y - 130); }
    st.swv += (-st.sway * 9 - st.swv * 1.8 + (st.lean * 0.5 - st.vx * 0.0011) * 9) * dt; st.sway += st.swv * dt;
    // (torn, she drops faster than the camera follows: it looks down ahead of her)
    const drop = st.phase === 'rip' ? Math.max(0, -st.vy) * 0.4 : 0;
    Cam.lead = st.phase === 'moored' ? null : { x: st.x, y: d.y - (st.phase === 'ground' ? 330 : 360) + drop * 2 };
  },
  fly(st, dt) {
    const d = st.deck, dock = BL.dock, lim = BL.half + 14;
    if (st.phase === 'dock') { st.vx = 0; st.x += (600 - st.x) * Math.min(1, dt * 3); const goal = dock - 96 + 96 * st.winch; st.vy = (goal - st.alt) * 3; st.alt += st.vy * dt; this.moor(st, dt); return; }
    let vyT = st.heat > BL.hover ? (st.heat - BL.hover) * BL.up : (st.heat - BL.hover) * BL.down, ax = st.lean * BL.push;
    if (st.phase === 'rip') vyT = st.alt < BL.low + 90 ? -20 : -430 + (2 - Math.min(2, st.tears.length)) * 165; if (st.phase === 'boost') { vyT = 470; ax += (600 - st.x) * 1.5; if (st.alt > BL.out) this.reveal(st); }
    if (st.phase === 'fly' && st.alt > dock - 420) { ax += (600 - st.x) * 3 - st.vx * 2; vyT = Math.min(vyT, (dock - 90 - st.alt) * 0.9); vyT = Math.max(vyT, 34); if (st.alt > dock - 110) { st.phase = 'dock'; st.vx = 0; st.pull = [false, false]; HUD.chapter('Sunrise Harbour', 'One at each end: winch her in!'); Sfx.play('blHorn'); } }
    st.gust = 0; const A = st.alt; if (st.phase === 'fly') { if (A > 5200 && A < 7300) st.gust = Math.sin(st.t * 0.9) > 0.55 ? 1 : Math.sin(st.t * 0.9) < -0.55 ? -1 : 0; if (A > 10800 && A < 11700) st.gust = Math.sin(st.t * 0.7) > 0 ? 1 : -1; } ax += st.gust * 62;
    st.vy += (vyT - st.vy) * Math.min(1, dt * (st.phase === 'rip' || st.phase === 'boost' ? 3 : 1.5)); st.vx += ax * dt - st.vx * 0.95 * dt; st.vx = clamp(st.vx, -BL.vmax, BL.vmax); st.alt = Math.max(st.phase === 'fly' && st.alt < 60 ? 0 : 30, st.alt + st.vy * dt); st.x += st.vx * dt;
    if (st.x < lim || st.x > BL.W - lim) { st.x = clamp(st.x, lim, BL.W - lim); st.vx *= -0.3; }
    if (st.phase === 'fly') { this.hits(st); this.dangers(st, dt); if (st.alt > BL.rip && !st.ripped) { st.ripped = true; this.ripOpen(st); } }
  },
  // the balloon against the isles: the bag is a circle, the deck a box
  hits(st) {
    for (const rk of st.rocks) for (const r of rk) {
      const by = BL.gy - st.alt - BL.bagY, dy = BL.gy - st.alt; if (r.y > dy + 60 || r.y + r.h < by - 120) continue;
      const nx = clamp(st.x, r.x, r.x + r.w), ny = clamp(by, r.y, r.y + r.h), ex = st.x - nx, ey = by - ny, e = Math.hypot(ex, ey);
      if (e < BL.bagR) { const ux = e > 0.1 ? ex / e : 0, uy = e > 0.1 ? ey / e : 1, sp = -(st.vx * ux - st.vy * uy); st.x += ux * (BL.bagR - e); st.alt -= uy * (BL.bagR - e); if (uy > 0.5) st.vy = Math.min(st.vy, -46); if (Math.abs(ux) > 0.4) st.vx = ux * Math.max(70, Math.abs(st.vx) * 0.5); if (sp > 42) this.bump(st, nx, ny, nx < st.x ? -1 : 1, 1); }
      const l = st.x - BL.half - 4, q = st.x + BL.half + 4, top = dy - 6, bot = dy + 36; if (q > r.x && l < r.x + r.w && bot > r.y && top < r.y + r.h) {
        const up = bot - r.y, dn = r.y + r.h - top, lf = q - r.x, rt = r.x + r.w - l, m = Math.min(up, dn, lf, rt); if (m === up) { st.alt += up; st.vy = Math.max(st.vy, 0); } else if (m === dn) { st.alt -= dn; st.vy = Math.min(st.vy, -46); this.bump(st, st.x, r.y + r.h, 1, 0.8, true); } else { st.x += m === lf ? -lf : rt; if (Math.abs(st.vx) > 50) this.bump(st, m === lf ? r.x : r.x + r.w, dy, m === lf ? 1 : -1, 0.8, true); st.vx *= -0.4; }
      }
    }
    // the waterfall off the fourth isle
    const wy = BL.gy - 3785; if (Math.abs(st.x - 872) < 104 && BL.gy - st.alt - 280 < wy + 420 && BL.gy - st.alt > wy) { if (!st.wet) { Sfx.play('splash'); FX.word('Brrr! Burn!', st.x, BL.gy - st.alt - 60, '#dff6ff', 24); } st.wet = 0.7; if (Math.random() < 0.4) FX.splash(872 + (Math.random() - 0.5) * 60, BL.gy - st.alt - 270, 0.3); }
  },
  dangers(st, dt) {
    const A = st.alt, ps = G.players, d = st.deck; st.wet = Math.max(0, st.wet - dt);
    // a runaway kite: the first tear, on purpose
    if (!st.kite && A > 560) { st.kite = { x: Cam.view().x - 40, y: d.y - 330, t: 0 }; Sfx.play('blWarn'); } if (st.kite && !st.kite.done) { const k = st.kite, u = Math.min(1, (k.t += dt) / 1.5), tx = st.x - 74, ty = d.y - BL.bagY - 10; k.X = k.x + (tx - k.x) * u; k.Y = k.y + (ty - k.y) * u - Math.sin(u * 3.14) * 70; if (u >= 1) { k.done = true; this.tear(st, -1); st.swv += 1.4; FX.hit(tx, ty, { k: 0.5 }); HUD.say('A tear! Sew it at the basket under it.', 3.4); } }
    // geese
    const F = [2110, 4010, 8960, 11520]; if (F[st.flock] && A > F[st.flock]) { const n = st.flock++ ? 3 : 2; for (let i = 0; i < n; i++) st.geese.push({ s: i % 2 ? 1 : -1, r: i < 2 ? 1 : 0.56, X: Cam.view().x + (i % 2 ? Cam.view().w + 60 : -60) , Y: d.y - 380, t: -i * 0.5, peck: 0, st: 'in' }); Sfx.play('blHonk'); if (n === 2) HUD.say('Geese! Run at them.', 2.6); }
    for (const g of st.geese) {
      const tx = st.x + g.s * (g.r > 0.9 ? BL.half + 1 : 58), ty = d.y - (g.r > 0.9 ? 28 : 0); g.t += dt; if (g.st === 'in') { if (g.t < 0) continue; const u = Math.min(1, dt * 3); g.X += (tx - g.X) * u; g.Y += (ty - 6 - g.Y) * u; if (Math.hypot(tx - g.X, ty - g.Y) < 14) { g.st = 'sit'; g.peck = 0; Sfx.play('blHonk'); } }
      else if (g.st === 'sit') { g.X = tx; g.Y = ty; g.peck += dt; if (g.peck > 4) { g.peck = 0; this.tear(st, g.s); } for (const p of ps) if (p.alive && Math.abs(p.x + p.w / 2 - g.X) < 33 && p.y + p.h > d.y - 60) { g.st = 'off'; g.t = 0; Sfx.play('blHonk'); FX.leaves(g.X, g.Y - 14, 7, ['#ffffff', '#cfd8ee']); FX.word('Shoo!', g.X, g.Y - 40, C.gold, 22); } }
      else { g.X += g.s * 330 * dt; g.Y -= 210 * dt; }
    }
    st.geese = st.geese.filter(g => g.st !== 'off' || g.t < 2.4);
    // lightning: its place glows first
    if (A > 5650 && A < 7150) { st.boltT -= dt; if (!st.bolt && st.boltT < 0) { st.bolt = { x: clamp(st.x + st.vx * 0.5, 120, BL.W - 120), t: 0 }; Sfx.play('blWarn'); } }
    if (st.bolt) { const b = st.bolt; b.t += dt; if (b.t > 1.75 && !b.hit) { b.hit = true; Sfx.play('blBolt'); Lumen.flash('#dfe8ff', 0.6); fxShake(0.35); if (Math.abs(st.x - b.x) < 132) { st.heat = Math.max(0, st.heat - 0.22); for (const p of ps) { p.stun = 0.45; FX.sparks(p.x + 11, p.y + 10, 8, '#ffe27a', null, 0, 240); } this.bump(st, st.x, d.y - 290, st.x < b.x ? 1 : -1, 1.3); } else if (Math.abs(st.x - b.x) < 215) FX.word('Phew!', st.x, d.y - 70, C.gold, 22); } if (b.t > 2.15) { st.bolt = null; st.boltT = 1.5; } }
    // comets
    if (A > 8250 && A < 10500) { st.cometT -= dt; if (!st.comet && st.cometT < 0) { const s = (st.nc = (st.nc || 0) + 1) % 2 ? 1 : -1, hit = 1.95, tx = st.x + st.vx * 0.9, ty = d.y - BL.bagY - Math.max(0, st.vy) * hit * 0.7, vx = s * 330, vy = 300; st.comet = { x: tx - vx * hit, y: ty - vy * hit, vx, vy, t: 0 }; Sfx.play('blComet'); } }
    if (st.comet) { const k = st.comet; k.t += dt; k.x += k.vx * dt; k.y += k.vy * dt; if (Math.random() < dt * 60) FX.sparks(k.x, k.y, 1, '#bfe6ff', null, 0, 60); if (!k.hit && Math.hypot(k.x - st.x, k.y - (d.y - BL.bagY)) < BL.bagR + 12) { k.hit = true; k.t = 9; FX.sparks(k.x, k.y, 22, '#d9f2ff', null, 0, 320); Lumen.flash('#bfe0ff', 0.3); this.bump(st, k.x, k.y, k.vx > 0 ? -1 : 1, 1.1); } if (k.t > 3.8) { st.comet = null; st.cometT = 1.5; } }
  },
  // the big one
  ripOpen(st) {
    st.phase = 'rip'; st.bolt = null; st.geese = []; st.tears = [{ side: -1, k: 0, y: -26, big: true, t: 0 }, { side: 1, k: 0, y: 8, big: true, t: 0 }]; st.relit = 0; st.heat = 0; st.vy = 60; const d = st.deck; st.big = { t: 0, x: st.x };
    Sfx.play('blBolt'); Sfx.play('blRip'); Lumen.flash('#ffffff', 0.85); FX.boom(st.x, d.y - 290, 0.8); FX.shards(st.x, d.y - 210, 26, ['#f0643c', '#fff0d6', '#3f7fd8'], 420); fxShake(0.7); G.slow = 0.35; st.slowT = 0.55; for (const p of G.players) { p.vy = -420; p.onMover = null; p.offT = 0.1; p.stun = 0.35; } HUD.say('She is torn! Sew both sides, then light the burner!', 5);
  },
  boost(st) { const d = st.deck; st.phase = 'boost'; st.heat = 1; Sfx.play('blFire'); Sfx.play('roundWin'); FX.boom(st.x, d.y - 96, 0.7); FX.word('WHOOSH!', st.x, d.y - 110, '#ffd447', 42); Cam.punch(0.08); fxShake(0.4); Lumen.flash('#ffd98a', 0.4); },
  reveal(st) { st.phase = 'fly'; st.vy = 130; st.heat = 0.62; st.cometT = 3.2; HUD.chapter('Over the Clouds', 'Quiet. Then: comets!'); for (let i = 0; i < 22; i++) FX.smoke(st.x + _fxR(-300, 300), st.deck.y + _fxR(50, 150), 1, 'rgba(210,220,255,0.6)', _fxR(16, 44)); Sfx.play('star'); },
  moor(st, dt) {
    const ps = G.players, d = st.deck, at = s => ps.find(p => p.alive && p.input.act && Math.abs(p.x + p.w / 2 - (st.x + s * 100)) < 40), l = at(-1), r = at(1); st.pull = [!!l, !!r];
    if (l && r && l !== r) { st.winch = Math.min(1, st.winch + dt / 2.2); if (Math.random() < dt * 12) Sfx.play('blWinch'); } else st.winch = Math.max(0, st.winch - dt * 0.12);
    if (st.winch >= 1 && Math.abs(st.alt - BL.dock) < 3) { st.phase = 'moored'; st.alt = BL.dock; st.vy = 0; st.heat = 0.3; Movers.to(d, 600 - BL.half, BL.gy - BL.dock); Sfx.play('blHorn'); Sfx.play('roundWin'); confetti(480, d.y - 60, 40); confetti(720, d.y - 60, 40); FX.word('Moored!', 600, d.y - 80, C.gold, 34); Cam.show(120, d.y - 420, 960, 540, 2.6); G.spawnPts = [0, 1].map(k => ({ x: 740 + k * 40, y: d.y - PH })); }
  },
  step(dt) {
    const st = G.mst, d = st.deck, by = d.y - BL.bagY; if (st.slowT > 0) { st.slowT -= dt; if (st.slowT <= 0) G.slow = 1; }
    Pickups.step(); if (st.phase !== 'ground' && st.phase !== 'rip') for (const q of Pickups.list) if (!q.by && Math.abs(q.y - by) < 130 && (Math.hypot(q.x - st.x, q.y - by) < BL.bagR + 12 || (Math.abs(q.x - st.x) < BL.half && q.y > by && q.y < d.y))) { q.by = G.players[0]; Pickups.got++; FX.glint(q.x, q.y); FX.sparks(q.x, q.y, 6, '#ffe08a', null, 0, 190); Sfx.play('coin'); }
    for (const p of G.players) { p.pendingAct = false; p.hands = null; if (!p.alive) continue; const bu = st.burning === p.id, sw = st.sew && st.sew[p.id]; p.pose = null; if (bu || sw || (st.phase === 'dock' && p.input.act)) p.pose = 'hang'; p.mood = st.phase === 'rip' ? 'scared' : st.phase === 'boost' ? 'joy' : st.bolt && !st.bolt.hit && Math.abs(st.x - st.bolt.x) < 132 ? 'scared' : null; }
    for (const q of st.tears) { q.t += dt; if (Math.random() < dt * 14 && Cam.see(st.x, by, 100)) FX.smoke(st.x + q.side * 78, by + q.y, 1, 'rgba(255,255,255,0.5)', 7); }
    if (st.phase === 'rip' && Math.random() < dt * 30) FX.leaves(st.x + (Math.random() - 0.5) * 160, by, 1, ['#f0643c', '#fff0d6', '#3f7fd8']); if (st.big) st.big.t += dt;
    const Z = [[BL.part.village, 'The High Villages', 'Mind the isles'], [BL.part.storm, 'The Thunderhead', 'Lightning shows its place first: lean away'], [BL.part.dawn, 'First Light', null]]; const z = Z[st.zn || 0]; if (z && st.alt > z[0]) { st.zn = (st.zn || 0) + 1; HUD.chapter(z[1], z[2] || ''); }
  },

  // ---------- drawing
  at(alt) { const S = BL_SKY; let i = 0; while (i < S.length - 2 && alt > S[i + 1][0]) i++; const [a, k0, l0] = S[i], [b, k1, l1] = S[i + 1], u = clamp((alt - a) / (b - a), 0, 1); return { i, u, k0, k1, l0, l1 }; },
  backdrop() {
    const st = G.mst, V = Cam.view(), alt = BL.gy - (V.y + V.h * 0.8), q = this.at(alt), cx = V.x + V.w / 2, t = reduceMotion ? 0 : G.clock, K = SkyVista.mix(q.k0, q.k1, q.u), key = q.i + '|' + Math.round(q.u * 30);
    if (st.lk !== key) { st.lk = key; const o = {}; for (const n in q.l1) { const a = q.l0[n], b = q.l1[n]; o[n] = typeof b === 'number' ? a + (b - a) * q.u : Array.isArray(b) ? b.map((v, i) => a[i] + (v - a[i]) * q.u) : tMix(a, b, Math.round(q.u * 30) / 30); } Lumen.look(o); }
    const inS = clamp((alt - 4880) / 380, 0, 1) * (1 - clamp((alt - 7760) / 240, 0, 1));
    SkyVista.draw(alt > 6500 ? 'heights' : 'valley', K, cx - W / 2, alt > 6500 ? Math.max(0, alt - 7900) : Math.max(0, alt), (i) => {
      if (i === 0 && alt > 7800) this.aurora(t, clamp((alt - 7850) / 400, 0, 1) * (1 - clamp((alt - 10300) / 900, 0, 1)));
      if (i === 1 && alt < 4700) BackLife.birds(t, 8, 150, 11, 'rgba(50,60,110,0.45)');
      if (i === 2) for (let k = 0; k < 5; k++) { const h = hash(k, 77), x = ((h % 1200) + t * (7 + k) - cx * 0.14) % 1200, y = 430 - (h >>> 9) % 330 + ((alt * 0.22 + (k * 190)) % 900) - 300; if (y > -80 && y < H + 90 && inS < 0.4) { ctx.globalAlpha = 0.85 * (1 - inS * 2.4); const n = alt > 7800 && alt < 11200; blitSprite(artSprite('blFar' + k % 3 + n, 70, 104, 35, 88, c => { SkyArt.balloon(c, 0, 0, 72, ['#e2574c', '#3fa9b8', '#e8a53d'][k % 3], '#fff0d0'); if (n) { c.fillStyle = 'rgba(24,30,96,0.45)'; c.globalCompositeOperation = 'source-atop'; c.fillRect(-40, -100, 80, 120); } }), (x + 1200) % 1200 - 100, y); ctx.globalAlpha = 1; } }
    });
    // clouds going by, and the inside of the storm
    const pal = alt > 7800 ? (alt > 10900 ? { lite: '#fff0e6', mid: '#ffc9b8', dark: '#c08ab0' } : { lite: '#aebcf4', mid: '#6d7ec8', dark: '#38468f' }) : { lite: '#ffffff', mid: '#e6effb', dark: '#b1c6ea' }, kn = alt > 10900 ? 'd' : alt > 7800 ? 'n' : 'w';
    SkyVista.tile('blPuffs' + kn, 1100, 900, (c, w, h, R, p) => { for (let i = 0; i < 7; i++) { const s = R(120, 250); p(R(0, w), (i + R(0, 0.8)) / 7 * h, s, (x, y) => Brush.cloud(c, x, y, s, pal, i + 3)); } }, cx, V.y, 0.42, 0.75 * clamp((alt - 250) / 400, 0, 1) * (1 - inS));
    if (inS > 0) for (const [k, par, a, col] of [[1, 0.25, 1, ['#5a6794', '#3c4772', '#222a52']], [2, 0.5, 0.8, ['#7280ae', '#4b578a', '#2a3364']]]) SkyVista.tile('blStorm' + k, 1000, 800, (c, w, h, R, p) => { if (k === 1) { c.fillStyle = '#2c3560'; c.fillRect(0, 0, w, h); } const n = k === 1 ? 40 : 15; for (let i = 0; i < n; i++) { const r = R(70, 170), x = R(0, w), y = i / n * h + R(-30, 30); p(x, y, r, (X, Y) => { const g = c.createRadialGradient(X + r * 0.3, Y - r * 0.45, r * 0.08, X, Y, r); g.addColorStop(0, col[0]); g.addColorStop(0.5, Brush.a(col[1], 0.9)); g.addColorStop(1, Brush.a(col[2], 0)); c.fillStyle = g; circleOn(c, X, Y, r); c.fill(); }); } }, cx, V.y, par, a * inS);
    // thunderheads standing in the storm, some of them lit from inside
    if (inS > 0) { const L = [0, 1].map(k => Math.max(0, Math.sin(t * (0.9 + k * 0.37) + k * 2) - 0.86) / 0.14 * (Math.sin(t * 43 + k) > -0.3 ? 1 : 0.3));
      SkyVista.tile('blHeads', 1300, 1000, (c, w, h, R, p) => { for (let i = 0; i < 9; i++) { const s = R(300, 520); p(R(0, w), (i + R(0.1, 0.7)) / 9 * h, s, (x, y) => Brush.cloud(c, x, y, s, { lite: '#8e9cce', mid: '#4d5a92', dark: '#1f2856' }, i + 11)); } }, cx, V.y, 0.36, 0.9 * inS);
      for (let k = 0; k < 2; k++) if (L[k] > 0.02) { const x = 190 + k * 560 + Math.sin(k * 5 + Math.floor(t / 7)) * 120, y = 150 + k * 170, g = ctx.createRadialGradient(x, y, 8, x, y, 210); g.addColorStop(0, `rgba(226,232,255,${0.62 * L[k] * inS})`); g.addColorStop(0.5, `rgba(150,170,255,${0.26 * L[k] * inS})`); g.addColorStop(1, 'rgba(150,170,255,0)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - 210, y - 210, 420, 420); ctx.restore(); }
      SkyVista.tile('blScud', 1200, 1100, (c, w, h, R, p) => { for (let i = 0; i < 6; i++) { const s = R(220, 360); p(R(0, w), (i + R(0.1, 0.7)) / 6 * h, s, (x, y) => Brush.cloud(c, x, y, s, { lite: '#a9b6e2', mid: '#66739f', dark: '#323d70' }, i + 31)); } }, cx, V.y, 0.62, 0.55 * inS); }
    if (inS > 0.3 && ((t * 0.37) % 1 < 0.05 || (t * 0.23 + 0.4) % 1 < 0.04)) { const x = (Math.floor(t * 0.37) * 271) % W, g = ctx.createRadialGradient(x, 160, 20, x, 160, 380); g.addColorStop(0, 'rgba(210,222,255,0.5)'); g.addColorStop(1, 'rgba(210,222,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    return true;
  },
  aurora(t, a) { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let r = 0; r < 3; r++) { const col = [[90, 255, 190], [110, 190, 255], [200, 130, 255]][r]; for (let i = 0; i < 48; i++) { const u = i / 48, x = u * (W + 60) - 30, y = 120 + r * 34 + Math.sin(u * 7 + t * 0.35 + r * 2) * 34 + Math.sin(u * 17 - t * 0.5) * 9, h = 130 + Math.sin(u * 11 + t * 0.6 + r) * 46, k = a * (0.13 + 0.09 * Math.sin(u * 23 + t * 1.1 + r * 4)); const g = ctx.createLinearGradient(0, y - h, 0, y + 18); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.75, `rgba(${col},${k})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(x, y - h, W / 48 + 2.4, h + 18); } } ctx.restore(); },
  banks(V, t, al) {
    for (const [a, i] of [[5010, 0], [7870, 1]]) { const y = BL.gy - a; if (y > V.y - 260 && y < V.y + V.h + 260) { const pal = i ? { lite: '#c4d0ff', mid: '#7f90dc', dark: '#3c4a98' } : { lite: '#dfe6f8', mid: '#97a5ce', dark: '#55648f' }, sp = artSprite('blBank' + i, 900, 420, 0, 210, c => { const R = Brush.rng(5 + i); for (let k = 0; k < 26; k++) { const x = R(0, 900), yy = R(-90, 110), s = R(180, 330); Brush.wrap(900, x, s, X => Brush.cloud(c, X, yy, s, pal, k)); } }, 1.01); ctx.save(); ctx.globalAlpha *= al(y); const o = (t * 14) % 900; for (let x = Math.floor((V.x + o) / 900) * 900 - o; x < V.x + V.w; x += 899) blitSprite(sp, x, y); ctx.restore(); } }
  },
  back() { Props.draw('back'); this.banks(Cam.view(), G.clock, () => 1); const y = BL.gy - BL.dock; if (Cam.see(180, y - 200, 600)) { const t = G.clock, X = 180, Y = y - 271; for (const s of [0, 3.14]) { const a = t * 0.6 + s, w = Math.cos(a); if (Math.sin(a) < -0.2) continue; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(X, 0, X + w * 620, 0); g.addColorStop(0, 'rgba(255,240,180,0.34)'); g.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X, Y - 6); ctx.lineTo(X + w * 620, Y - 90); ctx.lineTo(X + w * 620, Y + 70); ctx.lineTo(X, Y + 6); ctx.closePath(); ctx.fill(); ctx.restore(); } Lumen.lamp(X, Y, 150, '#ffe08a', 0.7); for (const [x, k, dy] of [[-40, 0, 60], [1010, 1, 120], [560, 2, 330]]) if (k !== 2) blitSprite(artSprite('blShip' + k, 210, 130, 112, 98, c => BLart.airship(c, k), 1.1), x + 60, y + dy + Math.sin(t + k) * 5); } },
  draw() {
    const st = G.mst, t = G.clock, z = reduceMotion ? 0 : 1, wy = BL.gy - 3785; Props.draw('mid');
    for (const [x, a, w, h] of [[872, 3785, 34, 430], [400, 1000, 14, 220], [930, 2900, 13, 200], [430, 8700, 14, 220], [600, 10730, 15, 240]]) if (Cam.see(x, BL.gy - a + h / 2, h)) { ctx.save(); ctx.translate(x, BL.gy - a + 5); SkyArt.fall(ctx, t * z, w, h); ctx.restore(); }
    for (const [x, a] of [[60, 1030], [760, 2045], [890, 2041], [1080, 2930], [80, 4790], [148, 8740], [212, 8740], [860, 9675], [960, 9667], [380, 10758], [330, 9030], [1090, 9040]]) if (Cam.see(x, BL.gy - a, 90)) Lumen.lamp(x, BL.gy - a, st.alt > 4900 ? 90 : 46, '#ffc46a', st.alt > 4900 ? 0.55 : 0.25);
    if (Cam.see(BL.W / 2, BL.gy, 200)) blitSprite(artSprite('blBed', 260, 96, 130, 12, c => BLart.bed(c), 1.2), BL.W / 2, BL.gy);
    Pickups.draw();
    if (st.bolt && !st.bolt.hit) { const b = st.bolt, u = b.t / 1.75, V = Cam.view(), w = 96 * (1 - u * 0.25), g = ctx.createLinearGradient(b.x - w, 0, b.x + w, 0); g.addColorStop(0, 'rgba(255,240,150,0)'); g.addColorStop(0.5, `rgba(255,244,170,${0.16 + u * 0.3 + (u > 0.6 ? 0.12 * Math.sin(t * 50) : 0)})`); g.addColorStop(1, 'rgba(255,240,150,0)'); ctx.fillStyle = g; ctx.fillRect(b.x - w, V.y - 10, w * 2, V.h + 20); ctx.strokeStyle = `rgba(255,236,140,${0.4 + u * 0.5})`; ctx.lineWidth = 2; ctx.setLineDash([12, 12]); ctx.lineDashOffset = -t * 90; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(b.x + s * w, V.y); ctx.lineTo(b.x + s * w, V.y + V.h); ctx.stroke(); } ctx.setLineDash([]); }
    if (st.comet) { const k = st.comet, a = Math.atan2(k.vy, k.vx); if (k.t < 1.95) { ctx.strokeStyle = `rgba(200,230,255,${0.5 * Math.min(1, k.t * 2)})`; ctx.lineWidth = 2.4; ctx.setLineDash([4, 14]); ctx.lineDashOffset = -t * 120; ctx.beginPath(); ctx.moveTo(k.x, k.y); ctx.lineTo(k.x + k.vx * 2.6, k.y + k.vy * 2.6); ctx.stroke(); ctx.setLineDash([]); } if (!k.hit) { ctx.save(); ctx.translate(k.x, k.y); ctx.rotate(a); const g = ctx.createLinearGradient(-230, 0, 10, 0); g.addColorStop(0, 'rgba(140,200,255,0)'); g.addColorStop(0.7, 'rgba(170,220,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0.95)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-230, 0); ctx.quadraticCurveTo(-60, -16, 4, -13); ctx.arc(4, 0, 13, -1.57, 1.57); ctx.quadraticCurveTo(-60, 16, -230, 0); ctx.fill(); ctx.fillStyle = '#ffffff'; circle(4, 0, 9); ctx.fill(); ctx.restore(); Lumen.lamp(k.x, k.y, 130, '#bfe0ff', 0.7); } }
    if (st.kite && !st.kite.done && st.kite.X) { ctx.save(); ctx.translate(st.kite.X, st.kite.Y); BLart.kite(ctx, t); ctx.restore(); }
    this.drawBalloon(st, t, z);
    for (const g of st.geese) if (g.st !== 'sit' && g.t > 0) { ctx.save(); ctx.translate(g.X, g.Y); ctx.scale((g.st === 'in' ? -g.s : g.s), 1); BLart.goose(ctx, t + g.r * 5, false); ctx.restore(); }
  },
  drawBalloon(st, t, z) {
    const d = st.deck, x = st.x, y = d.y, rip = st.phase === 'rip', air = 1 - st.tears.length * 0.035 - (rip ? 0.12 : 0), fl = rip ? Math.sin(t * 26) * 0.03 : st.tears.length * Math.sin(t * 15) * 0.006, sx = 1 + (1 - air) * 0.35 + fl, sy = air - fl;
    // ropes behind, then the bag, swinging round the deck
    ctx.save(); ctx.translate(x, y); ctx.rotate(st.sway * 0.16); ctx.strokeStyle = '#7a5a44'; ctx.lineWidth = 2; for (const [a, b] of [[-BL.half + 4, -17], [-54, -12], [54, 12], [BL.half - 4, 17]]) { ctx.beginPath(); ctx.moveTo(a, -4); ctx.lineTo(b, -72); ctx.stroke(); } for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * (BL.half - 2), -4); ctx.quadraticCurveTo(s * 118, -100, s * 74 * sx, -BL.bagY + 26); ctx.stroke(); }
    // rope ladders up to the cloth, over the sewing baskets
    ctx.strokeStyle = 'rgba(232,211,160,0.9)'; ctx.lineWidth = 1.8; for (const s of [-1, 1]) { for (const e of [-6, 6]) { ctx.beginPath(); ctx.moveTo(s * BL.basket + e, -22); ctx.quadraticCurveTo(s * 100 + e, -80, s * 64 + e * 0.8, -BL.bagY + 60); ctx.stroke(); } for (let i = 1; i < 8; i++) { const u = i / 8, X = (1 - u) * (1 - u) * s * BL.basket + 2 * u * (1 - u) * s * 100 + u * u * s * 64, Y = -(1 - u) * (1 - u) * 22 - 2 * u * (1 - u) * 80 - u * u * (BL.bagY - 60); ctx.beginPath(); ctx.moveTo(X - 6, Y); ctx.lineTo(X + 6, Y); ctx.stroke(); } }
    ctx.save(); ctx.translate(0, -BL.bagY + (1 - sy) * 40); ctx.scale(sx, sy); blitSprite(artSprite('blBag', 204, 250, 102, 114, c => BLart.bag(c), 1.3), 0, 0);
    if (st.burnK > 0.02) { ctx.save(); BLart.bagPath(ctx, 1); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, 100, 8, 0, 40, 150); g.addColorStop(0, `rgba(255,190,90,${0.55 * st.burnK})`); g.addColorStop(1, 'rgba(255,120,50,0)'); ctx.fillStyle = g; ctx.fillRect(-100, -110, 200, 230); ctx.restore(); }
    for (const q of st.patches) { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r); ctx.fillStyle = ['#ffd447', '#8fd06a', '#ff9fb8', '#8fd0f0', '#e8a13d'][q.c]; rr(-13, -11, 26, 22, 3); ctx.fill(); ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 1.8; ctx.setLineDash([4, 3]); rr(-10.5, -8.5, 21, 17, 2); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
    for (const q of st.tears) { const s = q.big ? 1.7 : 1, X = q.side * 58; ctx.save(); ctx.translate(X, q.y); ctx.scale(s * (1 - q.k * 0.4), s * (1 - q.k * 0.5)); ctx.fillStyle = '#3a1428'; ctx.beginPath(); ctx.moveTo(-4, -20); ctx.lineTo(7, -9); ctx.lineTo(3, -2); ctx.lineTo(12, 7); ctx.lineTo(2, 20); ctx.lineTo(-3, 8); ctx.lineTo(-11, 3); ctx.lineTo(-5, -7); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#fff3dc'; ctx.lineWidth = 1.6; ctx.stroke(); const f = Math.sin(t * 22 + q.y) * 7; ctx.fillStyle = '#fff0d6'; ctx.beginPath(); ctx.moveTo(7, -9); ctx.lineTo(22 * q.side + f * 0.5, -16 + f); ctx.lineTo(12, 7); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.restore();
    // the flame
    const k = st.burnK; if (st.phase !== 'rip' || k > 0) { const h = 9 + k * 58 + Math.sin(t * 40) * 5 * k, w = 5 + k * 9; for (const [q, col] of [[1, 'rgba(255,120,30,0.85)'], [0.72, 'rgba(255,196,60,0.95)'], [0.42, '#fff8dc']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-w * q, -66); ctx.quadraticCurveTo(-w * q * 1.25, -66 - h * q * 0.5, Math.sin(t * 27) * 3 * k, -66 - h * q); ctx.quadraticCurveTo(w * q * 1.25, -66 - h * q * 0.5, w * q, -66); ctx.closePath(); ctx.fill(); } }
    ctx.restore(); Lumen.lamp(x, y - 84, 120 + k * 190, '#ffb04a', 0.35 + k * 0.45); for (const s of [-1, 1]) Lumen.lamp(x + s * (BL.half + 2), y - 44, 80, '#ffd08a', 0.45); if (st.alt > 4900) for (const p of G.players) Lumen.lamp(p.x + 11, p.y + 8, 66, '#fff0d8', st.alt > 11500 ? 0.3 : 0.62);
    blitSprite(artSprite('blDeck', 280, 130, 140, 76, c => BLart.deck(c), 1.3), x, y);
    for (const s of [-1, 1]) { const X = x + s * (BL.half + 1); ctx.strokeStyle = '#6b4a36'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X, y + 4); ctx.lineTo(X, y - 58); ctx.lineTo(X + s * 10, y - 58); ctx.stroke(); ctx.fillStyle = '#ffd98a'; rr(X + s * 10 - 5, y - 56, 10, 13, 3); ctx.fill(); ctx.strokeStyle = '#6b4a36'; ctx.lineWidth = 1.6; ctx.stroke(); }
    // the tie at the harbour
    if (st.phase === 'dock') for (const [k2, s] of [[0, -1], [1, 1]]) { ctx.strokeStyle = '#e8d3a0'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(x + s * BL.half, y - 6); ctx.quadraticCurveTo(x + s * 126, y - 40 + (st.pull && st.pull[k2] ? 0 : 26), 600 + s * 124, BL.gy - BL.dock - 74); ctx.stroke(); }
  },
  drawTop() {
    const st = G.mst, d = st.deck, t = G.clock, V = Cam.view(), alt = BL.gy - (V.y + V.h * 0.8); blitSprite(artSprite('blRail', 270, 50, 135, 36, c => BLart.rail(c), 1.3), st.x, d.y);
    for (const g of st.geese) if (g.st === 'sit') { ctx.save(); ctx.translate(g.X, g.Y); ctx.scale(-g.s, 1); BLart.goose(ctx, t + g.r * 3, true); ctx.restore(); }
    for (const p of G.players) if (p.alive && st.sew && st.sew[p.id]) HUD.meter(p.x + p.w / 2, p.y - 18, 34, st.sew[p.id].k, '#ffd447'); if (st.phase === 'rip' && st.relit > 0) HUD.meter(st.x, d.y - 80, 40, st.relit, '#ff9a3a'); if (st.phase === 'dock') HUD.meter(st.x, d.y - 60, 60, st.winch, '#ffd447');
    Props.draw('front');
    // the ceilings and floors of the storm: you go through thick cloud
    // (near the deck it thins out to wisps, so Pip and Bo always show; the thick bank is behind the balloon, see back())
    this.banks(V, t, y => 0.16 + 0.84 * clamp((Math.abs(d.y - 40 - y) - 150) / 220, 0, 1));
    if (st.bolt && st.bolt.hit || (st.big && st.big.t < 0.35)) { const b = st.bolt || st.big, yb = st.big && st.big.t < 0.35 ? d.y - 280 : V.y + V.h; for (const [w, col] of [[13, 'rgba(170,200,255,0.5)'], [4.5, '#ffffff']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.beginPath(); let x = b.x, s = Math.floor(t * 24); ctx.moveTo(x, V.y - 10); for (let y = V.y; y < yb; y += 38) { x = b.x + ((hash(Math.floor(y / 38), s) % 70) - 35); ctx.lineTo(x, y + 38); } ctx.stroke(); } Lumen.lamp(b.x, V.y + V.h / 2, 420, '#cfdcff', 0.9); }
    if (alt > 4800 && alt < 7850) { const f = st.vy; ctx.strokeStyle = 'rgba(190,206,246,0.36)'; ctx.lineWidth = 1.4; ctx.beginPath(); for (let i = 0; i < 100; i++) { const h = hash(i, 3), x = V.x + ((h % 1000) / 1000 * V.w + st.gust * t * 90) % V.w, sp = 520 + h % 200 + f, y = V.y + ((((h >>> 10) % 1000) / 1000 * V.h + t * sp) % V.h + V.h) % V.h; ctx.moveTo(x, y); ctx.lineTo(x - st.gust * 9 - 3, y - Math.sign(sp || 1) * 20); } ctx.stroke(); }
    if (st.gust) { ctx.strokeStyle = 'rgba(255,255,255,0.42)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const y = V.y + (i + 0.5) / 9 * V.h, x = V.x + (((i * 173 + t * 560 * st.gust) % V.w) + V.w) % V.w; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 44, y - 8, x + 92, y + Math.sin(t * 3 + i) * 5); ctx.stroke(); } }
    if (Math.abs(st.vy) > 300) { ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2.4; for (let i = 0; i < 26; i++) { const h = hash(i, 31), x = V.x + (h % 1000) / 1000 * V.w, y = V.y + ((((h >>> 9) % 1000) / 1000 * V.h + t * st.vy * 3.2) % V.h + V.h) % V.h; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 60); ctx.stroke(); } }
  },
  hud() {
    const st = G.mst; HUD.count(0, c => PICKUP_ART.star(c, 0), Pickups.got, Pickups.total); if (G.mode !== 'play') return; const d = st.deck, P = G.players, cx = p => p.x + p.w / 2, ph = st.phase;
    // how high: a thin ladder at the left edge
    if (ph !== 'ground') { const u = clamp(st.alt / BL.dock, 0, 1), x = 24, y0 = 408, h = 270; ctx.fillStyle = 'rgba(24,26,40,0.62)'; rr(x - 5, y0 - h - 7, 10, h + 14, 5); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.38)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.fillStyle = '#ffd447'; rr(x - 2, y0 - h * u, 4, Math.max(4, h * u), 2); ctx.fill(); ctx.fillStyle = '#ffffff'; for (const a of [BL.part.village, BL.part.storm, BL.part.night]) { circle(x, y0 - h * a / BL.dock, 2.4); ctx.fill(); } ctx.fillStyle = '#f0643c'; circle(x, y0 - h * u - 6, 7); ctx.fill(); ctx.fillStyle = '#fff0d6'; circle(x, y0 - h * u - 6, 3.4); ctx.fill(); }
    if (ph === 'ground') { if (!P.every(p => p.onMover === d)) { for (const p of P) if (p.onMover !== d) HUD.point(d.x + 125, d.y - 8, { id: p.id, text: 'All aboard!' }); } else for (const p of P) if (Math.abs(cx(p) - st.x) < 46) HUD.prompt(p.id, 'act', 'Hold: burn!'); else if (!P.some(q => Math.abs(cx(q) - st.x) < 46)) HUD.point(st.x, d.y - 78, {}); return; }
    if (ph === 'dock') { for (const s of [-1, 1]) if (!st.pull[s < 0 ? 0 : 1]) HUD.point(st.x + s * 100, d.y - 34, {}); for (const p of P) if (Math.abs(Math.abs(cx(p) - st.x) - 100) < 40) HUD.prompt(p.id, 'act', 'Hold: winch!'); return; }
    if (ph === 'moored') return;
    for (const p of P) { const r = cx(p) - st.x, side = r < 0 ? -1 : 1; if (Math.abs(r - side * BL.basket) < 34 && st.tears.some(q => q.side === side) && !st.sew[p.id]) HUD.prompt(p.id, 'act', 'Hold: sew!'); else if (Math.abs(r) < 46 && st.burning < 0 && ((ph === 'rip' && !st.tears.length) || (st.alt < 900 && st.heat < 0.6))) HUD.prompt(p.id, 'act', 'Hold: burn!'); }
    const seen = new Set(); for (const q of st.tears) if (!seen.has(q.side) && !st.sew.includes(q)) { seen.add(q.side); HUD.point(st.x + q.side * BL.basket, d.y - 30, { col: '#ff7a5a' }); } if (ph === 'rip' && !st.tears.length && st.burning < 0) HUD.point(st.x, d.y - 78, {});
  },
};
