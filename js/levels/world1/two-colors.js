/* Pip & Bo - 1-3 Your Color, My Color (rebuilt Dec 2026): ruins of two old peoples in a misty valley before sunrise.
   Orange stones hold only Pip, blue stones hold only Bo, all the way through.
   1 The Painted Stones  the old bridge falls; an orange path and a blue path rise, side by side, crossing each other. The
                         last stretch crumbles under your feet.
   2 The Upside Falls    two rivers of light that flow up, one for each. Swim along yours; rocks tumble down both.
   3 The Hall of Bells   a bell swaps orange and blue: ring it while your friend is in the air. Then the great bell swaps
                         everything by itself and both of you hop on every stroke.
   4 The Guardian        a stone giant with an orange hand and a blue hand. Your colour is the heavy one: get out from under
                         it, climb on, ride up to its crown and light your two stones.
   5 The Rainbow         it wakes up friendly and lifts you to the roof. The sun comes up, and a rainbow is a slide.
   Backdrop scene 'ruins' in js/backdrops/world1.js. */
'use strict';

const TC = {
  gy: 66 * T, lake: 76 * T, bridge: [12, 23],
  // [first column, last column, row]: Pip's stones, Bo's stones
  a: [[[13, 15, 65], [17, 19, 63], [21, 22, 65]], [[13, 14, 67], [16, 18, 68], [20, 22, 67]]],
  b: [[[29, 30, 64], [32, 34, 62], [36, 37, 60], [39, 40, 63]], [[29, 31, 67], [33, 34, 69], [36, 38, 70], [40, 40, 68]]],
  c: [[[46, 47, 65], [49, 50, 63], [52, 53, 65]], [[46, 47, 67], [49, 50, 69], [52, 54, 67]]],
  isles: [[24, 27], [41, 44], [56, 67]],
  top: 22 * T, bells: [{ x: 88.5 * T, y: 22 * T - 94 }, { x: 111.5 * T, y: 22 * T - 94 }], pit1: [91, 107], pit2: [115, 131],
  g1: [[92, 94], [97, 99], [102, 104]], g2: [[117, 118], [121, 122], [125, 126], [129, 130]], beat: 1.9,
  great: { x: 123.5 * T, y: 13.4 * T },
  giant: 151 * T, rest: 22 * T - 62, tower: [160, 168], roof: 5 * T,
  bow: { x0: 168 * T, y0: 5 * T, x1: 303 * T, y1: 66 * T },
  bowY(x) { const b = this.bow, s = clamp((x - b.x0) / (b.x1 - b.x0), 0, 1); return b.y0 + (b.y1 - b.y0) * (0.18 * s + 0.82 * Math.pow(s, 1.75) - 0.07 * Math.max(0, s - 0.9) * 0); },
  // the middle of Pip's (0) or Bo's (1) river at height y: they weave round each other, and bend onto the plateau at the top
  river(id, y) { const u = clamp((23.5 * T - y) / (6 * T), 0, 1); return 73 * T + 60 * clamp((66 * T - y) / 300, 0, 1) + (id ? 1 : -1) * 74 * Math.sin((66 * T - y) / 150) * (1 - u) + 13 * T * u * u * (3 - 2 * u) + (id ? 14 : -14) * u; },
};
const TC_LAND = Land.make(330, 84, m => {
  m.ground(0, 11, 66); m.put(4, 65, '1'); m.put(6, 65, '2'); m.fill(12, 66, 12, 1, '%');
  for (const [a, b] of TC.isles.slice(0, 2)) m.fill(a, 66, b - a + 1, 18, '%'); m.ground(56, 67, 66);
  for (const s of [TC.b, TC.c]) s.forEach((l, id) => l.forEach(([a, b, y]) => m.fill(a, y, b - a + 1, 1, id ? 'u' : 'o')));
  m.ground(68, 83, 80); m.ground(84, 90, 22); m.ground(91, 107, 31); m.fill(91, 30, 17, 1, '^'); m.ground(108, 114, 22); m.ground(115, 131, 31); m.fill(115, 30, 17, 1, '^'); m.ground(132, 171, 22);
  TC.g1.forEach(([a, b], i) => m.fill(a, 22, b - a + 1, 1, i & 1 ? 'u' : 'o')); TC.g2.forEach(([a, b], i) => { m.fill(a, 21, 2, 1, i & 1 ? 'u' : 'o'); m.fill(a, 24, 2, 1, i & 1 ? 'o' : 'u'); });
  m.fill(160, 5, 9, 17, '%'); m.ground(296, 329, 66);
  m.wall(86, 6, 48, 25, 'b'); for (const x of [92, 99, 119, 126]) m.open(x, 9, 4, 8); m.open(107, 8, 9, 9);
});

(() => {
  const LV = LEVELS.find(l => l.name === 'Your Color, My Color');
  for (const k of ['map', 'signs', 'medals', 'switches', 'flagNeedsBoth']) delete LV[k];
  Object.assign(LV, TC_LAND, {
    mode: 'twocolors', big: true, respawn: 'safe', recordName: 'Your Color, My Color 2', ownArt: 'ou', outfit: 'explorers',
    cam: { zoom: 1.35, min: 0.76, look: 110, pad: [170, 120], y: 0.62, leash: false },
    theme: { scene: 'ruins', terrain: { base: 'castle', col: '#7d8496', col2: '#596177', top: 'moss', grass: '#6fa878', grass2: '#2f6458' }, look: { day: 0.95, dayCol: '#e6e2ff', sunCol: '#ffd2b8', rays: 0.24, mist: 0.18, mistCol: '#e8cfe0', shadowTint: '#1e2a52', lightTint: '#ffe6dc', bloom: 0.34, haze: 0.06, hazeCol: '#d8b8d0' } },
    tip: 'Orange stones hold Pip. Blue stones hold Bo.',
    signs: [
      { x: 8.6 * T, y: TC.gy, text: 'Orange holds Pip\nBlue holds Bo', post: true },
      { x: 60 * T, y: TC.gy, text: 'Jump into\nyour river', post: true },
      { x: 86.2 * T, y: TC.top, text: 'Ring it!', post: true, size: 19 },
      { x: 113 * T, y: TC.top, text: 'Hop on\nevery BONG', post: true },
      { x: 136.4 * T, y: TC.top, text: 'Your color is\nthe heavy one', post: true },
    ],
  });
})();
if (typeof defineOutfit === 'function') defineOutfit('explorers', {
  pip: [['pith', { col: '#e8d6a8', band: '#c8452f' }], ['shirt', { col: '#d9c08a', top: -8, belt: '#8a5a32' }]],
  bo: [['bandana', { col: '#f0e2bc' }], ['vest', { col: '#8f7a4e', buttons: '#ffe08a' }], ['belt', { col: '#5b3a24', pouch: '#8a5a32' }]],
});

Object.assign(Sfx.extra, {
  tcRise(p) { const k = p || 1; this.tone(260 * k, 0.4, 'triangle', 0.05, 520 * k); this.tone(390 * k, 0.4, 'sine', 0.04, 780 * k, 0.05); },
  tcCrumble() { this.noise(0.35, { f: 500, to: 140, vol: 0.09 }); this.tone(90, 0.2, 'square', 0.02, 50); },
  tcBell(p) { const k = p || 1; for (const [f, v, d] of [[523, 0.07, 1], [1046, 0.035, 0.7], [1569, 0.02, 0.45], [2510, 0.012, 0.3]]) this.tone(f * k, d, 'sine', v, f * k * 0.998); },
  tcBong() { for (const [f, v, d] of [[98, 0.13, 1.3], [147, 0.07, 1], [246, 0.04, 0.7], [392, 0.02, 0.5]]) this.tone(f, d, 'sine', v, f * 0.995); this.noise(0.08, { f: 1200, to: 300, vol: 0.05 }); },
  tcFlow() { this.noise(0.5, { f: 900, to: 1800, vol: 0.018 }); },
  tcSlam() { this.noise(0.4, { f: 260, to: 70, vol: 0.16 }); this.tone(68, 0.4, 'sine', 0.14, 36); },
  tcRoar() { this.tone(82, 0.9, 'sawtooth', 0.06, 58); this.tone(123, 0.8, 'square', 0.02, 70); this.noise(0.9, { f: 300, to: 160, vol: 0.06 }); },
  tcLight(p) { const k = p || 1;[523, 659, 784, 1046].forEach((f, i) => this.tone(f * k, 0.3, 'triangle', 0.045, null, i * 0.06)); },
  tcSlide() { this.noise(0.3, { f: 1500, to: 2600, vol: 0.02 }); },
});
PICKUP_ART.sunstone = (c, t) => { c.fillStyle = 'rgba(255,176,80,0.3)'; circleOn(c, 0, 0, 13); c.fill(); c.save(); c.rotate(Math.sin(t * 1.4) * 0.2); c.fillStyle = '#a8431c'; for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * 0.7854); c.beginPath(); c.moveTo(-3, -6.5); c.lineTo(0, -11); c.lineTo(3, -6.5); c.closePath(); c.fill(); c.restore(); } circleOn(c, 0, 0, 7.4); c.fill(); const g = c.createRadialGradient(2, -2, 0.5, 0, 0, 7); g.addColorStop(0, '#fff0b8'); g.addColorStop(0.5, '#ff9a3c'); g.addColorStop(1, '#e8602a'); c.fillStyle = g; circleOn(c, 0, 0, 6.4); c.fill(); c.fillStyle = 'rgba(255,255,255,0.75)'; circleOn(c, 2.2, -2.4, 1.5); c.fill(); c.restore(); };
PICKUP_ART.moonstone = (c, t) => { c.fillStyle = 'rgba(110,190,255,0.3)'; circleOn(c, 0, 0, 13); c.fill(); c.save(); c.rotate(-0.4 + Math.sin(t * 1.4) * 0.2); const m = r => { c.beginPath(); c.arc(0, 0, r, 0.6, 5.68); c.quadraticCurveTo(r * 0.05, 0, r * Math.cos(0.6), r * Math.sin(0.6)); c.closePath(); }; c.fillStyle = '#1d4f9a'; m(9.4); c.fill(); const g = c.createLinearGradient(-8, -8, 6, 8); g.addColorStop(0, '#e2f6ff'); g.addColorStop(0.5, '#6bbcff'); g.addColorStop(1, '#3a80e0'); c.fillStyle = g; m(8); c.fill(); c.fillStyle = 'rgba(255,255,255,0.8)'; circleOn(c, -4.4, -3.4, 1.4); c.fill(); c.restore(); };

/* ---------- paintings ---------- */
const TC_COL = [['#ff8a3c', '#ffd49a', '#b8481e', '#6e2a1c'], ['#4f9cff', '#c4e6ff', '#2458b0', '#1a2f6a']];
const TCart = {
  // a great worn painting on the wall: the sun people's face or the moon people's
  mural(c, r, id) {
    const [m, l] = TC_COL[id], R = Brush.rng(id * 7 + r); c.globalAlpha = 0.5; c.lineCap = 'round'; c.strokeStyle = m; c.lineWidth = r * 0.07; circleOn(c, 0, 0, r); c.stroke(); c.lineWidth = r * 0.03; circleOn(c, 0, 0, r * 0.86); c.stroke();
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; c.save(); c.rotate(a); c.fillStyle = i & 1 ? m : l; c.beginPath(); if (id) { c.arc(r * 1.16, 0, r * (i & 1 ? 0.05 : 0.08), 0, 6.3); } else { c.moveTo(r * 1.06, -r * 0.09); c.lineTo(r * (i & 1 ? 1.22 : 1.36), 0); c.lineTo(r * 1.06, r * 0.09); c.closePath(); } c.fill(); c.restore(); }
    c.fillStyle = Brush.a(m, 0.55); if (id) { c.beginPath(); c.arc(0, 0, r * 0.72, 0.9, 5.4); c.quadraticCurveTo(-r * 0.12, 0, r * 0.448, r * 0.564); c.closePath(); } else circleOn(c, 0, 0, r * 0.72); c.fill();
    c.strokeStyle = l; c.lineWidth = r * 0.05; for (const s of id ? [-1] : [-1, 1]) { c.beginPath(); c.arc(id ? -r * 0.4 : s * r * 0.28, -r * 0.08, r * 0.13, 0.2, 2.94); c.stroke(); } c.beginPath(); c.arc(id ? -r * 0.32 : 0, r * 0.2, r * (id ? 0.14 : 0.22), 0.3, 2.84); c.stroke();
    // worn away here and there
    c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 34; i++) { c.globalAlpha = R(0.3, 0.9); circleOn(c, R(-1.4, 1.4) * r, R(-1.4, 1.4) * r, R(0.02, 0.1) * r); c.fill(); } c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.globalAlpha = 0.8; let x = R(-1, 1) * r, y = R(-1, 1) * r; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) c.lineTo(x += R(-0.16, 0.16) * r, y += R(0.02, 0.18) * r); c.stroke(); } c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  },
  banner(c, h, id) {
    const [m, l, d] = TC_COL[id]; Brush.beam(c, -24, 0, 24, 0, 6, '#6b4a4a', 3); const path = () => { c.beginPath(); c.moveTo(-18, 2); c.lineTo(18, 2); c.lineTo(17, h - 18); c.lineTo(11, h - 4); c.lineTo(6, h - 20); c.lineTo(0, h + 6); c.lineTo(-7, h - 16); c.lineTo(-13, h - 2); c.lineTo(-17, h - 20); c.closePath(); };
    const g = c.createLinearGradient(-18, 0, 18, 0); g.addColorStop(0, d || Brush.dark(m, 0.4)); g.addColorStop(0.35, m); g.addColorStop(0.6, Brush.dark(m, 0.12)); g.addColorStop(1, d || Brush.dark(m, 0.4)); path(); c.fillStyle = g; c.fill(); c.strokeStyle = '#2a2444'; c.lineWidth = 1.6; c.stroke(); c.save(); path(); c.clip(); c.fillStyle = l; c.fillRect(-18, 12, 36, 4); c.fillRect(-18, h - 40, 36, 4); circleOn(c, 0, h * 0.42, 10); c.fill(); if (id) { c.fillStyle = m; circleOn(c, 4, h * 0.42 - 2, 8); c.fill(); } else { c.strokeStyle = l; c.lineWidth = 2.4; for (let i = 0; i < 10; i++) { const a = i * 0.628; c.beginPath(); c.moveTo(Math.cos(a) * 12, h * 0.42 + Math.sin(a) * 12); c.lineTo(Math.cos(a) * 16, h * 0.42 + Math.sin(a) * 16); c.stroke(); } } c.restore();
  },
  // one tile of a painted stone. e: 1 its left end, 2 its right end
  slab(c, id, e) {
    const [m, l, d, dd] = TC_COL[id], x0 = e & 1 ? 1.5 : -1, x1 = e & 2 ? 28.5 : 31, r = (a, b, y, h, q) => { c.beginPath(); c.moveTo(a + (e & 1 ? q : 0), y); c.lineTo(b - (e & 2 ? q : 0), y); if (e & 2) c.quadraticCurveTo(b, y, b, y + q); else c.lineTo(b, y); c.lineTo(b - (e & 2 ? 3 : 0), y + h); c.lineTo(a + (e & 1 ? 3 : 0), y + h); c.lineTo(a, y + (e & 1 ? q : 0)); if (e & 1) c.quadraticCurveTo(a, y, a + q, y); c.closePath(); };
    r(x0, x1, 0, 27, 7); c.fillStyle = dd; c.fill(); const g = c.createLinearGradient(0, 0, 0, 26); g.addColorStop(0, l); g.addColorStop(0.16, m); g.addColorStop(0.62, d); g.addColorStop(1, dd); c.fillStyle = g; r(x0 + (e & 1 ? 1.5 : 0), x1 - (e & 2 ? 1.5 : 0), 1.2, 23.4, 6); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillRect(x0 + (e & 1 ? 8 : 0), 1.6, x1 - x0 - (e & 1 ? 8 : 0) - (e & 2 ? 8 : 0), 1.8);
    // the carved sign: a sun with rays, or a moon with stars
    c.strokeStyle = l; c.fillStyle = l; c.lineWidth = 1.8; c.lineCap = 'round'; if (id === 0) { circleOn(c, 15, 13, 3.8); c.fill(); for (let i = 0; i < 8; i++) { const a = i * 0.7854; c.beginPath(); c.moveTo(15 + Math.cos(a) * 5.8, 13 + Math.sin(a) * 5.8); c.lineTo(15 + Math.cos(a) * 8.4, 13 + Math.sin(a) * 8.4); c.stroke(); } } else { c.beginPath(); c.arc(15, 13, 6.6, 0.7, 5.58); c.quadraticCurveTo(14.6, 13, 15 + 6.6 * Math.cos(0.7), 13 + 6.6 * Math.sin(0.7)); c.closePath(); c.fill(); for (const [x, y] of [[21, 9], [23, 15]]) { circleOn(c, x, y, 1.1); c.fill(); } }
    c.strokeStyle = 'rgba(20,10,40,0.35)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(5, 18); c.lineTo(8, 23); c.moveTo(26, 5); c.lineTo(24, 9); c.stroke();
  },
  isle(c, w, h, seed) {
    // a pillar of the old bridge standing in the lake
    const S = '#98a0ac'; Brush.stones(c, 4, 26, w - 8, h - 26, S, seed, { round: true, moss: 1.8, row: 23 }); const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(30,26,70,0.5)'); g.addColorStop(0.6, 'rgba(30,26,70,0)'); g.addColorStop(1, 'rgba(255,214,190,0.22)'); c.fillStyle = g; c.fillRect(4, 26, w - 8, h - 26);
    Brush.stones(c, -7, 2, w + 14, 28, '#bcc0c6', seed + 1, { row: 14, moss: 0.8 }); c.fillStyle = 'rgba(30,26,70,0.35)'; c.fillRect(-2, 30, w + 4, 6); this.face(c, w / 2, 96, 34, seed); c.fillStyle = '#5d9a6c'; for (let x = -6; x < w + 6; x += 6) { circleOn(c, x, 2.4 + Math.sin(x) * 1, 3.4); c.fill(); } Brush.grass(c, -5, w + 5, () => 2, 8, ['#4f8a62', '#7fb87c', '#b4d89a'], seed); this.vines(c, seed, -4, w + 4, 6, 7);
  },
  vines(c, seed, x0, x1, y, n, len = 110) { const R = Brush.rng(seed + 40); for (let i = 0; i < n; i++) { const x = R(x0, x1), l = R(0.3, 1) * len; c.strokeStyle = '#2f6a52'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + R(-6, 6), y + l / 2, x + R(-5, 5), y + l); c.stroke(); for (let k = 4; k < l; k += 8) Brush.leaf(c, x + R(-3, 3), y + k, R(6, 11), R(0.4, 2.7), R.pick(['#4f8a62', '#6aa86e', '#3d7458', '#8cc07c'])); } },
  // a carved face, half sun half moon
  face(c, x, y, r, seed) { c.save(); c.translate(x, y); c.fillStyle = '#6f7788'; circleOn(c, 0, 0, r + 4); c.fill(); c.fillStyle = '#aab0ba'; circleOn(c, 0, 0, r); c.fill(); c.save(); circleOn(c, 0, 0, r); c.clip(); c.fillStyle = 'rgba(255,138,60,0.42)'; c.fillRect(-r, -r, r, r * 2); c.fillStyle = 'rgba(79,156,255,0.42)'; c.fillRect(0, -r, r, r * 2); c.restore(); c.strokeStyle = '#5a6072'; c.lineWidth = r * 0.09; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -r); c.lineTo(0, r * 0.2); c.moveTo(-r * 0.6, -r * 0.16); c.quadraticCurveTo(-r * 0.36, r * 0.08, -r * 0.14, -r * 0.16); c.moveTo(r * 0.6, -r * 0.16); c.quadraticCurveTo(r * 0.36, r * 0.08, r * 0.14, -r * 0.16); c.moveTo(-r * 0.34, r * 0.46); c.quadraticCurveTo(0, r * 0.66, r * 0.34, r * 0.46); c.stroke(); c.restore(); },
  bridge(c) { Brush.stones(c, 0, 0, 360, 30, '#b4b8c0', 3, { row: 15, moss: 1 }); c.fillStyle = 'rgba(30,26,70,0.4)'; c.fillRect(0, 26, 360, 5); for (let i = 0; i < 4; i++) { c.strokeStyle = '#767e90'; c.lineWidth = 12; c.beginPath(); c.arc(45 + i * 90, 74, 45, Math.PI, 0); c.stroke(); } this.vines(c, 9, 10, 350, 28, 9, 70); },
  column(c, h, seed) { const S = '#a3a8b4'; Brush.stones(c, -20, -h, 40, h, S, seed, { row: 26, moss: 1.2 }); const g = c.createLinearGradient(-20, 0, 20, 0); g.addColorStop(0, 'rgba(26,22,60,0.55)'); g.addColorStop(0.6, 'rgba(26,22,60,0.05)'); g.addColorStop(1, 'rgba(255,220,200,0.25)'); c.fillStyle = g; c.fillRect(-20, -h, 40, h); for (const [y, w2] of [[-h - 12, 56], [-14, 52]]) { Brush.stones(c, -w2 / 2, y, w2, 14, Brush.lite(S, 0.15), seed + 1, { row: 14, moss: 0.4 }); } c.fillStyle = Brush.a(seed & 1 ? C.bo : C.pip, 0.75); for (let i = 0; i < 3; i++) { circleOn(c, 0, -h * 0.62 + i * 20, 4.4); c.fill(); } this.vines(c, seed, -20, 20, -h + 2, 3, h * 0.7); },
  bell(c, s = 1) { const p = k => { c.beginPath(); c.moveTo(-6 * k, -22); c.bezierCurveTo(-20 * k, -20, -14 * k, 4, -23 * k, 13); c.lineTo(23 * k, 13); c.bezierCurveTo(14 * k, 4, 20 * k, -20, 6 * k, -22); c.closePath(); }; c.save(); c.scale(s, s); p(1.1); c.fillStyle = '#4a2a2c'; c.fill(); p(1); const g = c.createLinearGradient(-20, 0, 22, 0); g.addColorStop(0, '#8a4a22'); g.addColorStop(0.45, '#e09a3e'); g.addColorStop(0.7, '#ffe49a'); g.addColorStop(1, '#b8702c'); c.fillStyle = g; c.fill(); c.save(); c.clip(); c.fillStyle = C.pip; c.fillRect(-24, -5, 24, 6); c.fillStyle = C.bo; c.fillRect(0, -5, 24, 6); c.fillStyle = 'rgba(90,40,20,0.5)'; c.fillRect(-24, 5, 48, 1.6); c.fillRect(-24, -9, 48, 1.4); const R = Brush.rng(5); for (let i = 0; i < 30; i++) { c.fillStyle = Brush.a(R.pick(['#6fb49a', '#5a2a1a', '#fff0b8']), 0.4); circleOn(c, R(-22, 22), R(-20, 13), R(0.5, 1.6)); c.fill(); } c.restore(); c.fillStyle = '#6b3a24'; rrOn(c, -25, 11, 50, 5, 2.5); c.fill(); c.fillStyle = '#ffd98a'; c.fillRect(-23, 11.6, 46, 1.5); c.strokeStyle = '#4a2a2c'; c.lineWidth = 3.4; c.beginPath(); c.arc(0, -26, 5, 0, 6.3); c.stroke(); c.restore(); },
  // the round tower the giant leans on: 270 wide, 510 high, origin its top left corner
  tower(c) { const S = '#8f98a8'; Brush.stones(c, 0, 14, 270, 500, S, 71, { moss: 1.6, row: 24 }); const g = c.createLinearGradient(0, 0, 270, 0); g.addColorStop(0, 'rgba(26,22,60,0.55)'); g.addColorStop(0.65, 'rgba(26,22,60,0)'); g.addColorStop(1, 'rgba(255,214,190,0.25)'); c.fillStyle = g; c.fillRect(0, 14, 270, 500); Brush.stones(c, -10, -2, 290, 22, '#c0c4cc', 72, { row: 20, moss: 0.6 }); for (const [x, y] of [[70, 90], [200, 90], [135, 210], [70, 330], [200, 330]]) { c.fillStyle = '#4a4f66'; rrOn(c, x - 18, y - 34, 36, 70, 17); c.fill(); const w = c.createLinearGradient(0, y - 30, 0, y + 32); w.addColorStop(0, '#3a2f5a'); w.addColorStop(1, x < 100 ? '#ff9a4c' : x > 180 ? '#5aa8ff' : '#e8b8a0'); c.fillStyle = w; rrOn(c, x - 13, y - 29, 26, 60, 12); c.fill(); } this.face(c, 135, 440, 44, 1); this.vines(c, 12, 4, 266, 16, 16, 190); Brush.grass(c, -8, 278, () => 0, 8, ['#4f8a62', '#7fb87c', '#b4d89a'], 3); },
  // ---------- the guardian: 420 wide, origin the middle of the floor under it. Eyes and jaw are drawn live
  giant(c) {
    const S = '#8a93a4', R = Brush.rng(33), blk = (pts, col, seed) => { c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fillStyle = '#23264a'; c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = '#23264a'; c.stroke(); c.fill(); c.save(); c.clip(); const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), t = Math.min(...ys), d = Math.max(...ys), g = c.createLinearGradient(a, d, b, t); g.addColorStop(0, Brush.dark(col, 0.45)); g.addColorStop(0.55, col); g.addColorStop(1, Brush.lite(col, 0.3)); c.fillStyle = g; c.fillRect(a, t, b - a, d - t); for (let i = 0; i < (b - a) * (d - t) / 190; i++) { c.fillStyle = Brush.a(R.pick(['#5c6478', '#b8bec8', '#6f788a', '#d6d8dc']), R(0.12, 0.4)); c.beginPath(); c.ellipse(R(a, b), R(t, d), R(1.5, 9), R(1, 5), R(-0.6, 0.6), 0, 6.3); c.fill(); } for (let i = 0; i < 5; i++) { c.strokeStyle = 'rgba(35,34,72,0.55)'; c.lineWidth = R(1.4, 2.8); let x = R(a, b), y = R(t, d); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) c.lineTo(x += R(-16, 16), y += R(4, 16)); c.stroke(); } c.restore(); };
    // shoulders and chest
    for (const s of [-1, 1]) blk([[s * 90, -96], [s * 176, -120], [s * 214, -70], [s * 200, 0], [s * 60, 0]].map(p => p), Brush.dark(S, 0.12), 3 + s); blk([[-110, -84], [110, -84], [128, 0], [-128, 0]], Brush.dark(S, 0.2), 5); this.face(c, 0, -34, 26, 3);
    // the head: one great block under a crown of stones
    blk([[-158, -276], [158, -276], [172, -200], [160, -92], [112, -62], [-112, -62], [-160, -92], [-172, -200]], S, 7);
    c.save(); c.globalAlpha = 0.3; c.fillStyle = '#ff8a3c'; c.beginPath(); c.moveTo(-158, -276); c.lineTo(0, -276); c.lineTo(0, -62); c.lineTo(-112, -62); c.lineTo(-160, -92); c.lineTo(-172, -200); c.closePath(); c.fill(); c.fillStyle = '#4f9cff'; c.beginPath(); c.moveTo(158, -276); c.lineTo(0, -276); c.lineTo(0, -62); c.lineTo(112, -62); c.lineTo(160, -92); c.lineTo(172, -200); c.closePath(); c.fill(); c.restore();
    blk([[-166, -298], [166, -298], [160, -268], [-160, -268]], '#b4bac4', 9); for (let i = 0; i < 11; i++) { const x = -145 + i * 29; c.fillStyle = i < 5 ? '#ff9a4c' : i > 5 ? '#62acff' : '#ffe9b0'; c.beginPath(); c.moveTo(x, -292); c.lineTo(x + 8, -283); c.lineTo(x, -274); c.lineTo(x - 8, -283); c.closePath(); c.fill(); c.strokeStyle = '#4a4f6a'; c.lineWidth = 1.6; c.stroke(); }
    // brow, nose, carved cheeks
    blk([[-140, -226], [-24, -212], [-24, -196], [-146, -204]], '#a4acb8', 11); blk([[140, -226], [24, -212], [24, -196], [146, -204]], '#a4acb8', 12); blk([[-20, -204], [20, -204], [30, -132], [-30, -132]], '#a9b0bb', 13);
    for (const s of [-1, 1]) { c.strokeStyle = s < 0 ? '#ffb06a' : '#8cc8ff'; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(s * 116, -140, 12 + i * 11, s < 0 ? 1.7 : -1.44, s < 0 ? 4.5 : 1.4); c.stroke(); } }
    // ages of moss, vines and one small tree
    for (let i = 0; i < 190; i++) { const x = R(-176, 176), y = -298 + Math.pow(R(), 2.4) * 120; c.fillStyle = Brush.a(R.pick(['#5d9a6c', '#7fb87c', '#3d7458']), R(0.4, 0.9)); circleOn(c, x, y, R(2, 6)); c.fill(); } this.vines(c, 21, -164, -60, -296, 5, 130); this.vines(c, 24, 70, 166, -296, 5, 120); this.vines(c, 27, -206, 206, -92, 12, 80); Brush.grass(c, -166, 166, () => -296, 9, ['#4f8a62', '#7fb87c', '#b4d89a'], 7);
  },
  hand(c, id) { // a stone fist, 116 wide, 62 high, its flat top at 0
    const [m, l, d, dd] = TC_COL[id], R = Brush.rng(7 + id), path = k => { c.beginPath(); c.moveTo(-54 * k, 4); c.quadraticCurveTo(-60 * k, -1, -48 * k, 0); c.lineTo(48 * k, 0); c.quadraticCurveTo(60 * k, -1, 57 * k, 10); c.lineTo(58 * k, 44); c.quadraticCurveTo(54 * k, 61, 38 * k, 61); c.lineTo(-40 * k, 61); c.quadraticCurveTo(-58 * k, 60, -58 * k, 42); c.closePath(); };
    path(1.03); c.fillStyle = dd; c.fill(); path(0.98); const g = c.createLinearGradient(-40, 0, 30, 62); g.addColorStop(0, Brush.mix('#aab2be', m, 0.28)); g.addColorStop(1, Brush.mix('#5a6278', d, 0.35)); c.fillStyle = g; c.fill(); c.save(); c.clip(); for (let i = 0; i < 120; i++) { c.fillStyle = Brush.a(R.pick(['#d6d8dc', '#5c6478', l]), R(0.1, 0.35)); c.beginPath(); c.ellipse(R(-58, 58), R(0, 62), R(1, 6), R(1, 4), 0, 0, 6.3); c.fill(); } c.strokeStyle = Brush.a(dd, 0.9); c.lineWidth = 3.4; for (const x of [-28, 0, 28]) { c.beginPath(); c.moveTo(x, 24); c.quadraticCurveTo(x + 3, 44, x - 1, 62); c.stroke(); } c.beginPath(); c.moveTo(-58, 24); c.quadraticCurveTo(0, 32, 58, 24); c.stroke(); c.restore();
    c.fillStyle = l; c.fillRect(-48, 0, 96, 3); c.strokeStyle = l; c.fillStyle = m; c.lineWidth = 2.6; circleOn(c, 0, 14, 7); c.fill(); c.stroke(); for (const x of [-42, -14, 14, 42]) { c.fillStyle = m; rrOn(c, x - 8, 36, 16, 5, 2.4); c.fill(); }
  },
  palm(c, id) { // the same hand, open: 132 wide, flat top at 0
    const [m, l, d, dd] = TC_COL[id], s = id ? -1 : 1; c.save(); c.scale(s, 1); for (const [k, col] of [[4, dd], [0, Brush.mix('#98a1b0', m, 0.3)]]) { c.fillStyle = col; c.strokeStyle = col; c.lineWidth = k * 2; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-66, 0); c.lineTo(66, 0); c.quadraticCurveTo(76, 4, 66, 15); c.lineTo(28, 22); c.quadraticCurveTo(8, 40, -24, 38); c.quadraticCurveTo(-62, 30, -66, 0); c.closePath(); if (k) c.stroke(); c.fill(); } c.strokeStyle = dd; c.lineWidth = 2.4; for (const y of [7, 13]) { c.beginPath(); c.moveTo(24, y); c.lineTo(66, y - 2); c.stroke(); } c.fillStyle = l; c.fillRect(-62, 0, 126, 3); c.restore(); },
  rock(c) { Brush.rock(c, 0, 17, 34, { mid: '#9aa0ae' }, 4); },
};

MODES.twocolors = {
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump', bo: '<kbd>←</kbd><kbd>→</kbd> move <kbd>↑</kbd> jump' },
  medals: { bronze: 'Both slide home on the rainbow', goals: [{ key: 'time', gold: 170, silver: 270 }, { key: 'stones', gold: 40, silver: 24, more: true, word: 'stone' }, { key: 'falls', gold: 3, silver: 8, word: 'fall' }] },
  medalValues() { return { stones: Pickups.got }; },
  stats() { return [['Sun and moon stones', Pickups.got + ' of ' + Pickups.total]]; },

  setup(st, L) {
    const G0 = TC.giant;
    Object.assign(st, {
      part: 0, t: 0, dawn: 0, bridge: 'whole', bt: 0, crumb: new Map(), back: [], pops: [], bellSw: [0, 0], bellCd: [0, 0], swapT: 0, great: { a: 0, v: 0, t: 0, on: false, next: TC.beat }, ringA: 0,
      rocks: [0, 1, 2].map(i => ({ y: (24 + i * 15) * T, hit: [0, 0], a: 0 })), flow: 0,
      g: { mode: 'sleep', t: 0, lit: [0, 0], eye: 0, jaw: 0, lx: 0, ly: 0, shake: 0, y: 0, soft: 0, crownOff: 0, waves: [],
        hands: [0, 1].map(id => ({ id, s: id ? 1 : -1, st: 'under', t: 0, vy: 0, open: 0, m: Movers.add({ kind: 'hand', only: id, x: G0 + (id ? 190 : -190) - 54, y: 27 * T, w: 108, h: 14, off: true }) })),
        crown: Movers.add({ kind: 'crown', x: G0 - 160, y: TC.top - 288, w: 320, h: 14, off: true }) },
      bow: 0, sl: [null, null], landed: [false, false], end: null,
    });
    const S = (id, pts) => { for (const [x, y] of pts) Pickups.add(id ? 'moonstone' : 'sunstone', x * T, y * T, { only: id }); };
    S(0, [[14.5, 64], [18.5, 62], [22, 64], [30, 63], [33.5, 61], [37, 59], [40, 62], [47, 64], [50, 62], [53, 64]]); S(1, [[14, 66], [17.5, 67], [21.5, 66], [30.5, 66], [34, 68], [37.5, 69], [47, 66], [50, 68], [53.5, 66]]);
    for (let i = 0; i < 7; i++) for (const id of [0, 1]) { const y = (58 - i * 5.4) * T; S(id, [[TC.river(id, y) / T, y / T]]); }
    S(0, [[93.5, 20.6], [98.5, 20.6], [103.5, 20.6]]); S(1, [[96, 19.4], [101, 19.4], [106, 19.4]]); S(0, [[118, 19.7], [126, 19.7]]); S(1, [[122, 22.8], [130, 22.8]]); S(1, [[118, 22.8]]); S(0, [[122, 19.7]]);
    const B = TC.bow; for (let i = 0; i < 16; i++) { const x = B.x0 + (0.08 + i * 0.052) * (B.x1 - B.x0), id = i & 1, up = i % 4 > 1 ? 78 : 16; Pickups.add(id ? 'moonstone' : 'sunstone', x, TC.bowY(x) - up, { only: id, r: 20 }); }
    Pools.add({ x: 12 * T - 4, y: TC.lake, w: 44 * T + 8, h: 260 }); Pools.add({ x: 68 * T - 2, y: 70 * T, w: 16 * T + 4, h: 320 }); Pools.add({ x: 172 * T, y: 78 * T, w: 124 * T + 4, h: 190 });
    Cam.lock({ x: 0, y: 14, w: 330 * T, h: 84 * T - 14 }); st.naps = [0.285, 0.44, 0.6, 0.755].map((u, i) => ({ x: B.x0 + u * (B.x1 - B.x0), hit: [false, false], sq: 0, i }));
    this.dress();
  },

  dress() {
    const gy = TC.gy, top = TC.top, art = TCart, P = (l, x, y, box, key, paint, o) => Props.add(l, x, y, box, 'tc' + key, paint, o), G1 = { leaf: '#4d9a74', trunk: '#5b4a52' }, G2 = { leaf: '#6cb07a', trunk: '#5b4a52' }, G3 = { leaf: '#387a68', trunk: '#4a4058' };
    const tr = (x, y, s, seed, pal, kind = 'oak') => P('back', x * T, y + 4, [-s * 0.62, -s * 1.15, s * 0.62, 12], 'tree' + kind + s + seed, c => Brush.tree(c, 0, 0, s, pal, seed, kind), { sway: 1 }), fe = (x, y, s, seed) => P('mid', x * T, y + 2, [-s * 1.2, -s * 1.3, s * 1.2, 6], 'fern' + s + seed, c => Brush.fern(c, 0, 0, s, { leaf: '#4f9a72' }, seed)), bu = (x, y, s, seed) => P('back', x * T, y + 3, [-s * 1.4, -s * 1.5, s * 1.4, 8], 'bush' + s + seed, c => Brush.bush(c, 0, 0, s, G1, seed)), arch = (x, y, s, seed) => P('back', x * T, y + 3, [-s * 0.6, -s * 1.4, s * 0.6, 8], 'arch' + s + seed, c => RuinKit.arch(c, 0, 0, s, '#98a0ac', seed)), col = (x, y, h, seed) => P('back', x * T, y + 2, [-34, -h - 16, 34, 6], 'col' + h + seed, c => art.column(c, h, seed));
    // 1 the lake
    tr(2.6, gy, 270, 3, G1); tr(9.6, gy, 210, 6, G2, 'willow'); arch(6.4, gy, 190, 2); bu(1.4, gy, 30, 2); fe(3.6, gy, 24, 2); fe(10.4, gy, 22, 4); col(11.4, gy, 118, 4);
    for (const [a, b] of TC.isles.slice(0, 2)) P('mid', a * T, gy, [-14, -14, (b - a + 1) * T + 14, 330], 'isle' + a, c => art.isle(c, (b - a + 1) * T, 320, a)); col(26, gy, 150, 5); col(42, gy, 96, 6); tr(43.7, gy, 120, 9, G2, 'birch');
    arch(63, gy, 230, 5); tr(57.6, gy, 230, 12, G1); fe(58.6, gy, 24, 7); fe(65.6, gy, 28, 9); bu(66.2, gy, 28, 7);
    P('back', 72 * T, gy + 420, [-40, -200, 40, 6], 'colw', c => art.column(c, 180, 7));
    // 3 the hall: columns, hanging lamps, a floor of flagstones
    for (const [x, y, r, id] of [[99.6, 19.4, 128, 0], [119.4, 22.6, 96, 1], [128.4, 22.6, 96, 0]]) P('back', x * T, y * T, [-r * 1.5, -r * 1.5, r * 1.5, r * 1.5], 'mural' + x, c => TCart.mural(c, r, id));
    for (const [x, h, s] of [[86.6, 400, 7], [90.2, 400, 8], [108.8, 400, 9], [114.2, 400, 10], [132.6, 400, 11], [97.4, 330, 13], [117, 330, 12], [124.8, 330, 14]]) P('back', x * T, x > 91 && x < 108 || x > 115 && x < 131 ? 31 * T : top + 2, [-34, -h - 420, 34, 6], 'hc' + s, c => art.column(c, x > 91 && x < 108 || x > 115 && x < 131 ? h + 270 : h, s));
    for (const [x, id, h] of [[93.3, 1, 150], [105.6, 0, 170], [116.2, 0, 150], [131, 1, 160]]) P('back', x * T, 14.6 * T, [-26, -10, 26, h + 30], 'ban' + x, c => TCart.banner(c, h, id), { sway: 1 });
    for (const [x, id] of [[95, 0], [104.6, 1], [121, 0], [128.6, 1]]) P('back', x * T, 13 * T, [-16, -240, 16, 30], 'lamp' + id, (c, t, q) => { c.strokeStyle = '#4a4f66'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -240); c.lineTo(0, -10); c.stroke(); c.fillStyle = '#3a3450'; rrOn(c, -10, -12, 20, 32, 5); c.fill(); c.fillStyle = TC_COL[id][1]; rrOn(c, -7, -8, 14, 24, 4); c.fill(); c.fillStyle = TC_COL[id][0]; circleOn(c, 0, 5 + Math.sin(t * 7 + q.x) * 0.8, 5); c.fill(); Lumen.lamp(q.x, q.y + 4, 130, TC_COL[id][0], 0.5); }, { live: true });
    for (const [i, b] of TC.bells.entries()) P('back', b.x, b.y - 30, [-60, -14, 60, 134], 'bframe' + i, c => { Brush.beam(c, -44, 126, -40, -4, 9, '#6b4a4a', 3); Brush.beam(c, 44, 126, 40, -4, 9, '#6b4a4a', 4); Brush.beam(c, -54, -4, 54, -4, 11, '#7d5750', 5); });
    fe(85, top, 24, 3); fe(109.6, top, 22, 5); fe(133.6, top, 26, 6); bu(134.6, top, 26, 9);
    // 4 the guardian's court
    arch(139.6, top, 220, 8); tr(135.6, top, 230, 15, G3); tr(158.6, top, 210, 17, G3); tr(143.6, top, 180, 19, G1, 'willow'); fe(141, top, 26, 11); fe(156.8, top, 24, 12);
    P('mid', 160 * T, TC.roof, [-14, -14, 290, 520], 'tower', c => art.tower(c)); for (const [x, c0] of [[160.8, C.pip], [167.6, C.bo]]) P('mid', x * T, TC.roof, [-4, -120, 52, 6], 'fl' + c0, (c, t) => { c.fillStyle = '#5b4a52'; c.fillRect(-2.4, -112, 4.8, 114); c.fillStyle = '#ffd873'; circleOn(c, 0, -114, 5); c.fill(); c.save(); c.translate(0, -108); HTDart.flag(c, t, { x: 0, col: c0 }); c.restore(); }, { live: true });
    // 5 the morning meadow at the far end of the rainbow
    tr(298.4, gy, 210, 4, { leaf: '#6cb85a' }); tr(309, gy, 280, 21, { leaf: '#7cc05a' }); tr(318, gy, 220, 8, { leaf: '#ff9fc0' }, 'blossom'); tr(326, gy, 260, 11, { leaf: '#5fae55' }); bu(313.6, gy, 34, 5); fe(305.4, gy, 26, 15); fe(321, gy, 24, 16);
    P('back', 311.6 * T, gy + 3, [-80, -120, 80, 6], 'tentA', c => Brush.tent(c, 0, 0, 104, { a: C.pip })); P('back', 316.4 * T, gy + 3, [-80, -120, 80, 6], 'tentB', c => Brush.tent(c, 0, 0, 104, { a: C.bo }));
    P('mid', 306.6 * T, gy, [-40, -70, 40, 8], 'fire', (c, t, q) => { for (let i = 0; i < 3; i++) { c.save(); c.rotate((i - 1) * 0.5); Brush.beam(c, -20, -3, 20, -3, 8, '#7a4c33', i); c.restore(); } for (const [k, col] of [[1, '#ff7a3a'], [0.68, '#ffc04a'], [0.38, '#fff0b0']]) { c.fillStyle = col; c.beginPath(); c.moveTo(-15 * k, -7); c.quadraticCurveTo(-19 * k, -24 * k - 7, Math.sin(t * 9 + k * 4) * 5, (-46 - Math.sin(t * 13) * 5) * k - 4); c.quadraticCurveTo(19 * k, -24 * k - 7, 15 * k, -7); c.closePath(); c.fill(); } Lumen.lamp(q.x, q.y - 20, 170, '#ffb45c', 0.7); }, { live: true });
    for (let i = 0; i < 9; i++) tr(180 + i * 13.4, 78 * T + 10, 150 + (i * 37 % 90), i + 40, i & 1 ? G1 : G2, i % 3 === 1 ? 'palm' : 'oak'); arch(200, 78 * T + 8, 240, 11); arch(250, 78 * T + 8, 200, 12);
  },

  feet: p => p.y + p.h, mid: p => p.x + p.w / 2,
  set(x, y, ch) { G.level.grid[y][x] = ch; },
  // stones that rise into place, with a pop
  raise(st, x, y, ch, delay) { st.pops.push({ x, y, ch, t: -delay }); },

  bridgeStep(st, dt) {
    if (st.bridge === 'whole') { if (G.players.some(p => p.alive && this.mid(p) > 10.6 * T)) { st.bridge = 'shake'; st.bt = 0; Sfx.play('tcCrumble'); Cam.show(2 * T, 55 * T, 32 * T, 18 * T, 2.6); } return; }
    if (st.bridge === 'gone') return; st.bt += dt;
    if (st.bridge === 'shake') { if (Math.random() < dt * 30) FX.shards((12 + Math.random() * 12) * T, 67 * T, 1, ['#98a0ac', '#5d9a6c'], 80); if (st.bt > 0.5) { st.bridge = 'fall'; st.bv = 0; st.by = 0; for (let x = 12; x < 24; x++) this.set(x, 66, '.'); fxShake(0.35); Sfx.play('tcSlam'); for (let i = 0; i < 12; i++) FX.dust((12.5 + i) * T, 67 * T, 0, 3); } return; }
    st.bv += 1500 * dt; st.by += st.bv * dt; if (st.by > 300 && !st.splashed) { st.splashed = true; for (let i = 0; i < 6; i++) Pools.splash((13 + i * 2) * T, Pools.list[0], 2.2); fxShake(0.3); }
    if (st.bt > 1.25) { st.bridge = 'gone'; TC.a.forEach((l, id) => l.forEach(([a, b, y], k) => { for (let x = a; x <= b; x++) this.raise(st, x, y, id ? 'u' : 'o', k * 0.22 + (x - a) * 0.05); })); Sfx.play('tcRise'); HUD.chapter('The Painted Stones', 'Orange holds Pip, blue holds Bo'); }
  },
  popStep(st, dt) { st.pops = st.pops.filter(q => { const was = q.t; q.t += dt; if (was < 0 && q.t >= 0) Sfx.play('tcRise', 0.8 + (q.x % 5) * 0.12); if (q.t >= 0.32) { this.set(q.x, q.y, q.ch); FX.sparks((q.x + 0.5) * T, q.y * T + 10, 2, TC_COL[q.ch === 'u' ? 1 : 0][1], null, 0, 120); return false; } return true; }); },

  crumbleStep(st, dt) {
    TC.c.forEach((l, id) => l.forEach(([a, b, y], k) => {
      const key = id * 10 + k, p = G.players[id], q = st.crumb.get(key); if (!q) { if (p.alive && p.tileGround && Math.abs(this.feet(p) - y * T) < 3 && p.x + p.w > a * T && p.x < (b + 1) * T) { st.crumb.set(key, { t: 0, id, a, b, y }); Sfx.play('tcCrumble'); } return; }
      q.t += dt; if (q.t < 0.6) { if (Math.random() < dt * 24) FX.shards((a + Math.random() * (b - a + 1)) * T, y * T + 26, 1, TC_COL[id].slice(0, 3), 60); }
      else if (!q.gone) { q.gone = true; for (let x = a; x <= b; x++) this.set(x, y, '.'); FX.shards((a + b + 1) / 2 * T, y * T + 14, 14, TC_COL[id].slice(0, 3), 220); Sfx.play('tcCrumble'); }
      else if (q.t > 2.6) { for (let x = a; x <= b; x++) this.raise(st, x, y, id ? 'u' : 'o', (x - a) * 0.05); st.crumb.delete(key); }
    }));
  },

  riverStep(st, dt) {
    let any = false; for (const p of G.players) {
      if (!p.alive) continue; const y = p.y + p.h / 2, R = q => TC.river(p.id, q), inn = !(p.rivT > 0) && y < 69 * T && y > 16.6 * T && this.mid(p) > 67.4 * T && this.mid(p) < 90 * T && Math.abs(this.mid(p) - R(y)) < 50 + clamp((y - 60 * T) / 5, 0, 26); p.rivT = Math.max(0, (p.rivT || 0) - dt); p.inRiver = inn; if (!inn) continue;
      any = true; p.vy += clamp(-265 - p.vy, -5600 * dt, 5600 * dt); p.jumping = false; p.grounded = false; moveX(p, (R(y + p.vy * dt) - R(y)) * 0.86, true); heroPose(p.id, 'swim'); if (y < 19 * T) { p.rivT = 0.9; p.vy = -170; p.vx = 190; p.stun = Math.max(p.stun, 0.12); FX.splash ? FX.splash(this.mid(p), y, TC_COL[p.id][1]) : 0; Sfx.play('whoosh'); FX.sparks(this.mid(p), y, 14, TC_COL[p.id][1], null, 0, 240); }
      if (Math.random() < dt * 26) fxAdd({ kind: 'dot', x: this.mid(p) + (Math.random() - 0.5) * 26, y: y + 16, vx: (Math.random() - 0.5) * 30, vy: 40, life: 0.5, col: TC_COL[p.id][1], size: 2.4, grav: -120 });
    }
    if (any) { st.flow -= dt; if (st.flow <= 0) { st.flow = 0.42; Sfx.play('tcFlow'); } }
    // rocks tumble down through both
    for (const [i, r] of st.rocks.entries()) { r.y += 165 * dt; r.a += dt * 3; if (r.y > 69 * T) { r.y = 21 * T; Pools.splash(r.x, Pools.list[1], 1.4); } r.x = 75 * T + Math.sin(r.y / 128 + i * 2.1) * 96; if (r.y < 24 * T) r.x += (24 * T - r.y) * 1.6; for (const p of G.players) { r.hit[p.id] -= dt; if (p.alive && r.hit[p.id] <= 0 && Math.hypot(this.mid(p) - r.x, p.y + 13 - r.y) < 31) { r.hit[p.id] = 1; const d = Math.sign(this.mid(p) - r.x) || 1; p.vx = d * 210; p.vy = 190; p.stun = Math.max(p.stun, 0.22); Sfx.play('bonk'); FX.hit(this.mid(p) - d * 8, p.y + 10, { k: 0.6, col: '#dfe4ee' }); } } }
  },

  // ---------- the bells
  swap(x0, x1) { const g = G.level.grid; for (let y = 20; y < 26; y++) for (let x = x0; x <= x1; x++) if (g[y][x] === 'o' || g[y][x] === 'u') { g[y][x] = g[y][x] === 'o' ? 'u' : 'o'; FX.ring((x + 0.5) * T, y * T + 12, 20, TC_COL[g[y][x] === 'u' ? 1 : 0][0], 2.5, 0.3); } },
  bellStep(st, dt) {
    if (st.swapT > 0) { st.swapT -= dt; if (st.swapT <= 0) this.swap(...TC.pit1); }
    TC.bells.forEach((b, i) => { st.bellCd[i] -= dt; st.bellSw[i] = Math.max(0, st.bellSw[i] - dt * 0.7); if (st.bellCd[i] > 0) return; const p = G.players.find(p => p.alive && Math.abs(this.mid(p) - b.x) < 30 && p.y < b.y + 18 && p.y + p.h > b.y - 20); if (!p) return; st.bellCd[i] = 0.55; st.bellSw[i] = 1; st.bellDir = Math.sign(p.vx) || 1; if (p.vy < 0) p.vy *= 0.4; Sfx.play('tcBell', i ? 1.12 : 1); FX.ring(b.x, b.y, 70, '#ffe9b0', 5, 0.5); FX.ring(b.x, b.y, 120, '#ffffff', 2, 0.7); FX.word('DING!', b.x, b.y - 40, '#ffe49a', 20); st.swapT = 0.13; });
    // the great bell keeps its own time
    const g = st.great, near = G.players.some(p => p.alive && this.mid(p) > 107 * T && this.mid(p) < 134 * T); g.on = near; g.t += dt; if (!near && g.t < g.next - 0.6) return; if (g.t >= g.next) { g.t = 0; g.hit = 1; this.swap(...TC.pit2); if (near) { Sfx.play('tcBong'); FX.ring(TC.great.x, TC.great.y, 190, '#ffe9b0', 7, 0.6); fxShake(0.08); FX.word('BONG', TC.great.x + 80, TC.great.y - 10, '#ffe49a', 26); } } g.hit = Math.max(0, (g.hit || 0) - dt * 0.6);
  },

  // ---------- the guardian
  giantStep(st, dt) {
    const g = st.g, ps = G.players, L = G.level, X = TC.giant, live = ps.filter(p => p.alive), was = g.t; g.t += dt; g.shake = Math.max(0, g.shake - dt); g.jaw = Math.max(0, g.jaw - dt * 0.9);
    const eyeOn = g.mode === 'sleep' ? 0 : 1; g.eye = approach(g.eye, eyeOn, dt * 1.3); const q = live[Math.floor(G.time / 2.4) % 2] || live[0]; if (q) { g.lx += (clamp((this.mid(q) - X) / 260, -1, 1) - g.lx) * Math.min(1, dt * 4); g.ly += (clamp((q.y - 15 * T) / 200, -1, 1) - g.ly) * Math.min(1, dt * 4); }
    if (g.mode === 'sleep') { if (live.length === 2 && live.every(p => this.mid(p) > 137.4 * T && this.feet(p) > 20 * T)) { g.mode = 'wake'; g.t = 0; Sfx.play('tcCrumble'); Cam.show(135 * T, 7 * T, 32 * T, 18 * T, 3); for (let y = 17; y < 22; y++) this.set(133, y, '%'); for (const p of ps) G.safe[p.id] = { x: (138 + p.id * 2) * T, y: TC.top - PH }; } return; }
    if (g.mode === 'wake') {
      if (Math.random() < dt * 40) FX.shards(X + (Math.random() - 0.5) * 330, (12.4 + Math.random() * 3) * T, 1, ['#98a0ac', '#5d9a6c', '#5c6478'], 90); fxShake(0.06);
      if (was < 1.1 && g.t >= 1.1) { g.jaw = 1.2; Sfx.play('tcRoar'); fxShake(0.5); FX.ring(X, 17 * T, 260, '#ffffff', 6, 0.7); HUD.chapter('The Guardian', 'Dodge your own color, then climb on'); }
      for (const h of g.hands) { const u = clamp((g.t - 1.2 - h.id * 0.25) / 0.9, 0, 1), e = u * u * (3 - 2 * u); Movers.to(h.m, X + h.s * 230 - 54, 25 * T - e * 12.5 * T); if (u > 0 && !h.up) { h.up = true; FX.dust(X + h.s * 230, TC.top, 0, 16); Sfx.play('tcSlam'); } }
      if (g.t > 2.6) { g.mode = 'fight'; g.t = 0; g.crown.off = false; g.hands.forEach((h, i) => { h.st = 'idle'; h.t = -i * 1.1; h.m.off = false; }); } return;
    }
    if (g.mode === 'fight') {
      for (const h of g.hands) this.handStep(st, g, h, dt);
      if (g.crownOff > 0) { g.crownOff -= dt; g.crown.off = g.crownOff > 0; }
      // each hero lights the stones of their own colour on the crown
      for (const p of live) { const n = g.lit[p.id]; if (n > 1 || g.crownOff > 0) continue; const [x, y] = this.gem(p.id, n); if (Math.hypot(this.mid(p) - x, p.y + 13 - y) < 32) { g.lit[p.id]++; g.jaw = 1; g.shake = 1.1; g.crownOff = 1.3; const c = TC_COL[p.id]; FX.boom(x, y, 0.5); FX.sparks(x, y, 26, c[1], null, 0, 420); FX.ring(x, y, 150, c[0], 7, 0.6); Lumen.flash(c[0], 0.35); Sfx.play('tcLight', p.id ? 1.19 : 1); Sfx.play('tcRoar'); fxShake(0.4); hitStop(0.08); FX.word(g.lit[p.id] > 1 ? 'Both lit!' : 'One more!', x, y - 40, c[1], 24); for (const q of live) if (this.feet(q) < 14 * T) { q.vy = -430; q.vx = (q.id ? 1 : -1) * 260; q.stun = Math.max(q.stun, 0.3); q.onMover = null; q.offT = 0.2; } } }
      if (g.lit[0] > 1 && g.lit[1] > 1) { g.mode = 'calm'; g.t = 0; g.crown.off = true; g.waves = []; st.dawning = true; Sfx.play('roundWin'); HUD.chapter('Good morning!', 'Step onto its hands'); Lumen.look({ day: 1, dayCol: '#fff4dc', sunCol: '#fff0b8', rays: 0.55, mist: 0.06, lightTint: '#fff2cc', shadowTint: '#2a4a5a' }); for (const h of g.hands) { h.st = 'calm'; h.t = 0; } }
    }
    // shock waves along the floor
    g.waves = g.waves.filter(w => { w.x += w.d * 250 * dt; w.t += dt; if (Math.random() < dt * 30) FX.dust(w.x, TC.top, w.d, 1); for (const p of live) { w.hit = w.hit || [0, 0]; if (!w.hit[p.id] && Math.abs(this.mid(p) - w.x) < 17 && this.feet(p) > TC.top - 15) { w.hit[p.id] = 1; p.vy = -290; p.vx = w.d * 190; p.stun = Math.max(p.stun, 0.4); Sfx.play('bonk'); FX.hit(this.mid(p), this.feet(p) - 6, { k: 0.5, col: '#dfe4ee' }); } } return w.t < 1.5 && w.x > 135 * T && w.x < 160 * T; });
    if (g.mode === 'calm' || g.mode === 'lift') {
      g.soft = Math.min(1, g.soft + dt * 0.8); const up = g.mode === 'lift' ? clamp((g.t - 0.4) / 3.4, 0, 1) : 0, e = up * up * (3 - 2 * up);
      for (const h of g.hands) { h.t += dt; const tx = X + h.s * 104 - 66, ty = TC.top - 26 - e * (17 * T - 22); h.open = Math.min(1, h.open + dt * 1.6); if (h.open > 0.7) { h.m.only = -1; } h.m.w = 132; const spd = g.mode === 'lift' ? 1 : Math.min(1, dt * 3.2); Movers.to(h.m, h.m.x + (tx - h.m.x) * spd, h.m.y + (ty - h.m.y) * spd); }
      const on = p => p.onMover && p.onMover.kind === 'hand'; g.miss = g.mode === 'lift' && live.some(p => p.grounded && !on(p) && !st.landed[p.id] && this.feet(p) > 21 * T) ? (g.miss || 0) + dt : 0;
      if (g.miss > 0.7) { g.mode = 'calm'; g.t = 0; g.miss = 0; } // (someone hopped off: the hands come back for them)
      if (g.mode === 'calm' && g.t > 1.6 && live.length === 2 && live.some(on) && live.every(p => on(p) || this.feet(p) < 8 * T || st.sl[p.id] || st.landed[p.id])) { g.mode = 'lift'; g.t = 0; Sfx.play('tcRise', 0.6); st.part = 5; }
      if (g.mode === 'lift') { if (up >= 1 && !st.bowOn) { st.bowOn = true; Sfx.play('tcLight'); HUD.chapter('The Rainbow', 'Jump on and slide home'); Cam.show(158 * T, 0, 40 * T, 22.5 * T, 1.6); } }
    }
  },
  gem(id, n) { return [TC.giant + (id ? 1 : -1) * (n ? 46 : 106), TC.top - 288 - 72]; },
  handStep(st, g, h, dt) {
    const m = h.m, p = G.players[h.id], X = TC.giant, home = [X + h.s * 226 - 54, 14.4 * T], fast = 1 + 0.18 * (g.lit[0] + g.lit[1]), to = (x, y, k) => Movers.to(m, m.x + (x - m.x) * Math.min(1, dt * k), m.y + (y - m.y) * Math.min(1, dt * k)); h.t += dt;
    if (g.lit[h.id] > 1) { h.st = 'done'; to(X + h.s * 236 - 54, 17 * T + Math.sin(G.time * 2) * 6, 2); return; }
    if (h.st === 'idle') { to(home[0], home[1] + Math.sin(G.time * 2 + h.id) * 8, 4); if (h.t > 0.7 && p.alive && this.feet(p) > 18 * T) { h.st = 'aim'; h.t = 0; } }
    else if (h.st === 'aim') { const tx = clamp(this.mid(p) - 54, 134.4 * T, 160 * T - 112); h.st === 'aim' && Movers.to(m, m.x + clamp(tx - m.x, -390 * dt * fast, 390 * dt * fast), m.y + (13.6 * T - m.y) * Math.min(1, dt * 5)); if (h.t > 1.05 / fast) { h.st = 'hover'; h.t = 0; Sfx.play('whoosh'); } }
    else if (h.st === 'hover') { Movers.to(m, m.x + (h.t % 0.06 < 0.03 ? 1.4 : -1.4), m.y - 90 * dt); if (h.t > 0.42) { h.st = 'slam'; h.vy = 300; } }
    else if (h.st === 'slam') { h.vy += 5200 * dt; const y = Math.min(TC.rest, m.y + h.vy * dt), hit = p.alive && Math.abs(this.mid(p) - m.x - 54) < 58 && y + 62 > p.y + 6 && m.y < p.y; Movers.to(m, m.x, y); if (hit) { FX.word('SQUASH!', this.mid(p), p.y - 30, TC_COL[h.id][1], 26); kill(p); } if (y >= TC.rest) { h.st = 'rest'; h.t = 0; Sfx.play('tcSlam'); fxShake(0.32); Cam.kick(0, 9); for (const s of [-1, 1]) { FX.dust(m.x + 54 + s * 50, TC.top, s, 9); g.waves.push({ x: m.x + 54 + s * 60, d: s, t: 0 }); } FX.shards(m.x + 54, TC.top, 10, ['#98a0ac', '#5c6478', TC_COL[h.id][0]], 260); } }
    else if (h.st === 'rest') { if (m.on[h.id]) { h.wait = (h.wait || 0) + dt; if (h.wait > 0.25) { h.st = 'lift'; h.t = 0; h.wait = 0; h.x0 = m.x; Sfx.play('tcRise', 0.7); } } else h.wait = 0; if (h.t > 2.4 && h.st === 'rest') { h.st = 'idle'; h.t = 0; } }
    else if (h.st === 'lift') { const u = clamp(h.t / 1.25, 0, 1), e = u * u * (3 - 2 * u), hx = X + h.s * 218 - 54; Movers.to(m, h.x0 + (hx - h.x0) * e, TC.rest + (TC.top - 296 - TC.rest) * e); if (u >= 1) { h.st = 'high'; h.t = 0; } if (!m.on[h.id] && h.t > 0.5 && p.grounded && this.feet(p) > 20 * T) { h.st = 'idle'; h.t = 0; } }
    else if (h.st === 'high') { Movers.to(m, m.x, TC.top - 296 + Math.sin(h.t * 3) * 3); if ((!m.on[h.id] && h.t > 0.6 && this.feet(p) > 15 * T) || h.t > 5) { h.st = 'idle'; h.t = 0; } }
  },

  // ---------- the rainbow
  slideStep(st, dt) {
    const B = TC.bow; st.bow = approach(st.bow, st.bowOn ? 1 : 0, dt * 0.62); if (st.bow < 0.35) return; const ready = G.players.every(p => st.sl[p.id] || st.landed[p.id] || (p.alive && this.feet(p) < 8 * T));
    for (const p of G.players) {
      if (!p.alive || st.landed[p.id]) continue; let s = st.sl[p.id];
      if (!s) { if (this.mid(p) > B.x0 && this.feet(p) < 9 * T) { if (!ready) { p.x = B.x0 - p.w / 2 - 2; p.vx = Math.min(0, p.vx); continue; } s = st.sl[p.id] = { x: this.mid(p), v: 260, h: Math.max(0, TC.bowY(this.mid(p)) - this.feet(p)), hv: 0, was: true }; Sfx.play('whoosh'); } else continue; }
      const o = st.sl[other(p).id], inp = p.input, u = (s.x - B.x0) / (B.x1 - B.x0), want = 430 + u * 130 + (inp.right ? 90 : inp.left ? -110 : 0) + (o ? clamp((o.x - s.x) * 0.5, -70, 70) : 0); s.v += (want - s.v) * Math.min(1, dt * 1.8); s.x += s.v * dt;
      if (s.h <= 0 && inp.jump && !s.was) { s.hv = 470; s.h = 0.1; Sfx.play('jump', p.id); FX.sparks(s.x, TC.bowY(s.x), 8, '#fff0b8', -1.57, 0.8, 200); } s.was = inp.jump;
      if (s.h > 0) { s.hv -= 1350 * dt; s.h += s.hv * dt; if (s.h <= 0) { s.h = 0; FX.sparks(s.x, TC.bowY(s.x), 8, TC_COL[p.id][1], null, 0, 160); } } else if (Math.random() < dt * 60) FX.sparks(s.x - 8, TC.bowY(s.x) - 2, 1, ['#ff7a7a', '#ffc15a', '#8be27a', '#6fc0ff', '#c78bff'][Math.random() * 5 | 0], 3.6, 0.5, 260);
      for (const q of st.naps) if (!q.hit[p.id] && Math.abs(s.x - q.x) < 26 && s.h < 30) { q.hit[p.id] = true; q.sq = 1; s.v *= 0.42; s.hv = 300; s.h = Math.max(s.h, 1); Sfx.play('splash'); FX.splash(s.x, TC.bowY(s.x) - 24, 1.3, '#cfe4ff'); FX.word('Splosh!', q.x, TC.bowY(q.x) - 70, '#cfe4ff', 20); Cam.kick(0, 4); }
      if (s.x >= B.x1) { st.landed[p.id] = true; st.sl[p.id] = null; p.vx = 300; p.vy = -120; FX.dust(s.x, TC.gy, 1, 12); FX.leaves(s.x, TC.gy - 8, 10, ['#ff9fc0', '#ffffff', '#8cc07c']); continue; }
      p.x = s.x - p.w / 2; p.y = TC.bowY(s.x) - p.h - s.h; p.vx = 0; p.vy = 0; p.face = 1; p.grounded = false; p.coyote = 0; p.jumpBuf = 0; p.pendingJump = false; p.sliding = s; heroPose(p.id, s.h > 4 ? 'cheer' : 'sit');
    }
    if (st.sl[0] || st.sl[1]) { st.sfx = (st.sfx || 0) - dt; if (st.sfx <= 0) { st.sfx = 0.26; Sfx.play('tcSlide'); } const xs = st.sl.filter(Boolean).map(s => s.x); Cam.lead = { x: Math.max(...xs) + 330, y: TC.bowY(Math.max(...xs) + 330) }; }
    if (st.landed[0] && st.landed[1] && !st.end) { st.end = { t: 0 }; }
    if (st.end) { st.end.t += dt; if (st.end.t > 0.5 && !st.end.a) { st.end.a = true; for (const p of G.players) confetti(this.mid(p), p.y - 40); FX.word('Home!', (this.mid(G.players[0]) + this.mid(G.players[1])) / 2, TC.gy - 90, '#ffe49a', 30); } if (st.end.t > 1.7) levelClear(); }
  },

  pre(dt) { const st = G.mst; this.giantStep(st, dt); this.slideStep(st, dt); },
  step(dt) {
    const st = G.mst, ps = G.players; st.t += dt; Pickups.step(); Pools.step({ onIn: (p, q) => { if (p.inRiver) return; Pools.splash(this.mid(p), q, 1.2); kill(p); } }); if (G.mode !== 'play') return;
    this.bridgeStep(st, dt); this.popStep(st, dt); this.crumbleStep(st, dt); this.riverStep(st, dt); this.bellStep(st, dt); st.dawn = approach(st.dawn, st.dawning ? 1 : 0, dt * 0.22);
    const far = Math.max(...ps.map(p => (p.alive ? this.mid(p) : 0))), up = ps.some(p => p.alive && this.mid(p) > 84 * T && this.feet(p) <= TC.top + 3);
    if (st.part === 0) st.part = 1; if (st.part === 1 && far > 58 * T) { st.part = 2; HUD.chapter('The Upside Falls', 'Swim up your own river'); Cam.show(54 * T, 46 * T, 38 * T, 21.4 * T, 1.8); }
    if (st.part === 2 && up) { st.part = 3; HUD.chapter('The Hall of Bells', 'Ring to swap the colors'); }
    if (!st.sl[0] && !st.sl[1]) { const h = ps.filter(p => p.alive && this.mid(p) > 113 * T && this.mid(p) < 131 * T); Cam.lead = h.length ? { x: this.mid(h[0]), y: 13.2 * T } : null; }
    ps.forEach(p => { p.mood = !p.alive ? null : st.end ? 'happy' : st.sl[p.id] ? 'wow' : st.g.mode === 'wake' ? 'scared' : st.g.mode === 'fight' ? 'fierce' : null; });
  },
  onKill() {},

  // ---------- drawing
  back() { Props.draw('back'); },
  slabs(st) {
    const V = Cam.view(), g = G.level.grid, sp = this.sp, a0 = Math.max(0, Math.floor(V.x / T)), a1 = Math.min(TC_LAND.map[0].length - 1, Math.ceil((V.x + V.w) / T)), b0 = Math.max(0, Math.floor(V.y / T)), b1 = Math.min(83, Math.ceil((V.y + V.h) / T)), t = G.clock, soon = st.great.on && st.great.next - st.great.t < 0.5;
    const put = (id, e, x, y, al = 1) => { ctx.globalAlpha = al; blitSprite(sp('slab' + id + e, 34, 30, 2, 1, c => TCart.slab(c, id, e)), x, y); ctx.globalAlpha = 1; };
    for (let y = b0; y <= b1; y++) for (let x = a0; x <= a1; x++) { const ch = g[y][x]; if (ch !== 'o' && ch !== 'u') continue; const id = ch === 'u' ? 1 : 0, e = (g[y][x - 1] !== ch ? 1 : 0) | (g[y][x + 1] !== ch ? 2 : 0); let dx = 0, dy = Math.sin(t * 1.5 + y + Math.floor(x / 4)) * 0; if (x > 44 && x < 56) { const q = [...st.crumb.values()].find(q => q.id === id && x >= q.a && x <= q.b && q.y === y); if (q) dx = Math.sin(t * 60 + x) * 1.8; }
      // a soft light of its own under it
      ctx.fillStyle = Brush.a(TC_COL[id][0], 0.16 + 0.05 * Math.sin(t * 2 + x)); ctx.beginPath(); ctx.ellipse(x * T + 15, y * T + 30, 24, 12, 0, 0, 6.3); ctx.fill(); put(id, e, x * T + dx, y * T + dy); if (soon && x >= 115 && x <= 131) { const k = Math.sin(t * 40) > 0 ? 0.6 : 0.15; put(1 - id, e, x * T, y * T, k); } if (e & 1) Lumen.lamp((x + 1) * T, y * T + 12, 80, TC_COL[id][0], 0.35); }
    for (const q of st.pops) if (q.t > 0) { const u = q.t / 0.32, id = q.ch === 'u' ? 1 : 0; put(id, 0, q.x * T, q.y * T + (1 - u) * (1 - u) * 70, u); }
  },
  river(id, t) {
    // a ribbon of light with foam running up its edges
    const y0 = 70 * T, y1 = 19.5 * T, V = Cam.view(), a = Math.min(y0, V.y + V.h + 30), b = Math.max(y1, V.y - 30); if (a < b || V.x > 92 * T || V.x + V.w < 66 * T) return; const [m, l] = TC_COL[id], X = y => TC.river(id, y), nx = y => { const d = (X(y - 6) - X(y + 6)) / 12, k = Math.hypot(1, d); return [1 / k, d / k]; }, pt = (y, off) => { const [a1, b1] = nx(y); off *= 1 + clamp((y - 60 * T) / 500, 0, 0.6); ctx.lineTo(X(y) + a1 * off, y + b1 * off); }, path = (k, o = 0) => { ctx.beginPath(); for (let y = a; y >= b; y -= 12) pt(y, -k + Math.sin(y * 0.05 + t * 3 + o) * 3); for (let y = b; y <= a; y += 12) pt(y, k + Math.sin(y * 0.06 + t * 2.6 + o + 2) * 3); ctx.closePath(); };
    path(46); ctx.fillStyle = Brush.a(m, 0.34); ctx.fill(); path(37, 1); ctx.fillStyle = Brush.a(m, 0.36); ctx.fill(); ctx.save(); path(42); ctx.clip();
    for (let i = 0; i < 26; i++) { const h = hash(i, 31 + id), off = (h % 70) - 35, len = 60 + (h >>> 8) % 90, per = y0 - y1 + 200, u = ((h >>> 4) % 1000 / 1000 * per + t * (240 + (h >>> 12) % 160)) % per, yy = y0 + 100 - u; if (yy < b - len || yy > a + len) continue; ctx.strokeStyle = Brush.a(i % 3 ? l : '#ffffff', 0.55); ctx.lineWidth = 2 + (h >>> 16) % 4; ctx.lineCap = 'round'; ctx.beginPath(); for (let k = 0; k <= len; k += 15) pt(yy + k, off); ctx.stroke(); } ctx.restore();
    for (const s of [-1, 1]) { ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3; ctx.beginPath(); for (let y = a; y >= b; y -= 12) pt(y, s * 44 + Math.sin(y * 0.05 + t * 4 + s) * 3.4); ctx.stroke(); }
    if (b <= y1 + 1) { const [ex, ey] = nx(y1), fx = X(y1); for (let i = 0; i < 16; i++) { const h = hash(i, 3 + id), k = (t * (0.7 + (h % 5) * 0.1) + i / 16) % 1, o = (i / 15 - 0.5) * 94; ctx.globalAlpha = 0.95 * (1 - k * k); ctx.fillStyle = i % 4 === 1 ? l : '#ffffff'; circle(fx + ex * o + k * (40 + h % 40), y1 + ey * o - Math.sin(k * 2.2) * 22 + k * k * 30, (13 + (h >>> 8) % 7) * (1 - k * 0.6)); ctx.fill(); } ctx.globalAlpha = 1; }
    for (let y = Math.ceil(b / 150) * 150; y < a; y += 150) Lumen.lamp(X(y), y, 130, m, 0.32);
  },
  draw() {
    const st = G.mst, t = G.clock, art = TCart, z = Math.max(1.01, Cam.cfg.zoom), sp = this.sp = (k, w, h, ox, oy, f) => artSprite('tc2' + k, w, h, ox, oy, f, z), put = this.put = (s, x, y, a = 0, sx = 1, sy = 1) => { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); blitSprite(s, 0, 0); ctx.restore(); };
    const g = st.g; if (Cam.see(TC.giant, 16 * T, 420)) this.drawGiant(st, t);
    Props.draw('mid');
    if (st.bridge !== 'gone' && Cam.see(18 * T, 68 * T, 300)) { const s = sp('bridge', 400, 200, 20, 20, c => art.bridge(c)); if (st.bridge === 'fall') { for (const [k, r] of [[0, -0.5], [1, 0.4]]) { ctx.save(); ctx.translate((14.5 + k * 6.5) * T, TC.gy + 15 + st.by); ctx.rotate(r * Math.min(1, st.bt)); ctx.beginPath(); ctx.rect(k ? -70 : -90, -40, k ? 170 : 170, 200); ctx.clip(); blitSprite(s, k ? -250 : -75, -15); ctx.restore(); } } else put(s, 12 * T + (st.bridge === 'shake' ? Math.sin(t * 70) * 2 : 0), TC.gy); }
    this.river(0, t); this.river(1, t); for (const r of st.rocks) if (Cam.see(r.x, r.y, 50)) put(sp('rock', 48, 48, 24, 24, c => art.rock(c)), r.x, r.y, r.a);
    this.slabs(st);
    // bells
    TC.bells.forEach((b, i) => { if (Cam.see(b.x, b.y, 80)) put(sp('bell', 64, 70, 32, 40, c => art.bell(c)), b.x, b.y, 0); });
    const G2 = TC.great; if (Cam.see(G2.x, G2.y, 220)) { const gr = st.great, sw = gr.on ? Math.sin((gr.t / gr.next) * Math.PI * 2 - 1.57) * 0.16 : Math.sin(t) * 0.03; Brush.beam(ctx, G2.x - 110, G2.y - 118, G2.x + 110, G2.y - 118, 15, '#6b4a4a', 3); ctx.save(); ctx.translate(G2.x, G2.y - 112); ctx.rotate(sw); blitSprite(sp('great', 190, 200, 95, 10, c => { c.translate(0, 108); art.bell(c, 3.5); }), 0, 0); ctx.restore(); if (gr.on) HUD.meter(G2.x, G2.y + 74, 84, gr.t / gr.next, '#ffe49a'); }
    Pickups.draw();
    // the rainbow
    if (st.bow > 0) this.drawBow(st, t);
    Pools.draw();
  },
  drawGiant(st, t) {
    const g = st.g, X = TC.giant + (g.shake > 0 ? Math.sin(t * 50) * 5 * g.shake : 0), y = TC.top + (g.mode === 'sleep' ? 8 : Math.sin(t * 1.2) * 2.5), sp = this.sp;
    // arms: stones that hang in the air between shoulder and hand
    for (const h of g.hands) if (h.st !== 'under' || g.mode === 'wake') { const hx = h.m.x + h.m.w / 2, hy = h.m.y + 30, sx = X + h.s * 176, sy = y - 86; for (let i = 1; i < 5; i++) { const u = i / 5, bx = sx + (hx - sx) * u + h.s * Math.sin(u * 3.14) * 46, by = sy + (hy - sy) * u - Math.sin(u * 3.14) * 10 + Math.sin(t * 2 + i) * 3; this.put(sp('arm' + h.id, 60, 60, 30, 30, c => { Brush.rock(c, 0, 20, 46, { mid: Brush.mix('#8a93a4', TC_COL[h.id][0], 0.2) }, 3 + h.id); }), bx, by, i * 0.6, 1.15 - i * 0.06, 1.15 - i * 0.06); } }
    blitSprite(sp('giant', 480, 340, 240, 316, c => TCart.giant(c)), X, y);
    // eyes
    for (const s of [-1, 1]) { const id = s < 0 ? 0 : 1, [m, l] = TC_COL[id], ex = X + s * 78, ey = y - 178, o = g.eye * (t % 4.7 < 0.12 ? 0.1 : 1); ctx.fillStyle = '#1c1e40'; ctx.beginPath(); ctx.ellipse(ex, ey, 40, 6 + 17 * o, s * -0.1, 0, 6.3); ctx.fill(); if (o > 0.06) { ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, 36, 3 + 16 * o, s * -0.1, 0, 6.3); ctx.clip(); const gr = ctx.createRadialGradient(ex + g.lx * 14, ey + g.ly * 6, 2, ex, ey, 40); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, l); gr.addColorStop(1, m); ctx.fillStyle = gr; ctx.fillRect(ex - 42, ey - 26, 84, 52); ctx.fillStyle = '#1c1e40'; ctx.beginPath(); ctx.ellipse(ex + g.lx * 16, ey + g.ly * 7, 9, 13, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#fff'; circle(ex + g.lx * 16 + 4, ey + g.ly * 7 - 5, 3.4); ctx.fill(); if (g.soft < 0.5) { ctx.fillStyle = '#6a7284'; ctx.beginPath(); ctx.moveTo(ex - s * 44, ey - 9); ctx.lineTo(ex + s * 0 - s * -44, ey - 30); ctx.lineTo(ex - s * 44, ey - 40); ctx.lineTo(ex + s * 44, ey - 40); ctx.closePath(); ctx.fill(); } ctx.restore(); Lumen.lamp(ex, ey, 130, m, 0.6 * o); } else { ctx.strokeStyle = '#1c1e40'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(ex, ey - 10, 32, 0.5, 2.64); ctx.stroke(); } }
    // the jaw
    const j = g.soft > 0 ? 0.24 * g.soft : g.jaw; const my = y - 104; ctx.fillStyle = '#1c1e40'; if (g.soft > 0.3) { ctx.beginPath(); ctx.arc(X, my - 16, 62, 0.42, 2.72); ctx.arc(X, my - 40, 78, 2.3, 0.84, true); ctx.closePath(); ctx.fill(); } else { rr(X - 66, my - 4, 132, 9 + 34 * Math.min(1, j), 6); ctx.fill(); ctx.fillStyle = '#c6cad2'; for (let i = 0; i < 6; i++) { rr(X - 60 + i * 20.4, my - 4, 17, 9 + (i % 2) * 2, 2.5); ctx.fill(); if (j > 0.2) { rr(X - 60 + i * 20.4, my - 4 + 34 * Math.min(1, j), 17, 9, 2.5); ctx.fill(); } } if (j > 0.4) Lumen.lamp(X, my + 16, 160, '#ffd6a0', 0.6 * j); }
    // the stones on its crown
    for (const id of [0, 1]) for (const n of [0, 1]) { const [gx, gy2] = this.gem(id, n), lit = g.lit[id] > n, now = g.lit[id] === n && g.mode === 'fight', [m, l] = TC_COL[id], x = gx + X - TC.giant, yy = gy2 + Math.sin(t * 2.4 + n + id) * 4; if (g.mode === 'sleep') continue; ctx.globalAlpha = clamp(g.eye, 0, 1) * (g.mode === 'lift' ? clamp(1 - g.t, 0, 1) : 1); if (!ctx.globalAlpha) { ctx.globalAlpha = 1; continue; } ctx.fillStyle = Brush.a(m, lit ? 0.5 : now ? 0.3 + 0.2 * Math.sin(t * 6) : 0.1); circle(x, yy, lit ? 34 : 28); ctx.fill(); ctx.fillStyle = '#262a50'; ctx.beginPath(); ctx.moveTo(x, yy - 24); ctx.lineTo(x + 18, yy); ctx.lineTo(x, yy + 24); ctx.lineTo(x - 18, yy); ctx.closePath(); ctx.fill(); ctx.fillStyle = lit ? l : now ? m : Brush.mix(m, '#4a5070', 0.65); ctx.beginPath(); ctx.moveTo(x, yy - 19); ctx.lineTo(x + 14, yy); ctx.lineTo(x, yy + 19); ctx.lineTo(x - 14, yy); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.moveTo(x, yy - 19); ctx.lineTo(x + 14, yy); ctx.lineTo(x, yy); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; if (lit || now) Lumen.lamp(x, yy, lit ? 170 : 110, m, lit ? 0.9 : 0.5); }
    // shadows under the hands, then the hands
    for (const h of g.hands) { const m = h.m; if (m.y > 24.5 * T) continue; const cx = m.x + m.w / 2; if (h.st === 'aim' || h.st === 'hover' || h.st === 'slam') { const k = h.st === 'aim' ? 0.35 : 0.8; ctx.fillStyle = Brush.a(TC_COL[h.id][0], k * 0.5); ctx.beginPath(); ctx.ellipse(cx, TC.top - 1, 62, 9, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = TC_COL[h.id][1]; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, TC.top - 1, 62 * (0.7 + 0.3 * Math.sin(t * 14)), 9, 0, 0, 6.3); ctx.stroke(); }
      if (h.open > 0.5) blitSprite(sp('palm' + h.id, 160, 60, 80, 8, c => TCart.palm(c, h.id)), cx, m.y); else blitSprite(sp('hand' + h.id, 136, 80, 68, 8, c => TCart.hand(c, h.id)), cx, m.y); }
    for (const w of g.waves) { const a = clamp(1.5 - w.t, 0, 1); ctx.strokeStyle = `rgba(240,244,255,${0.8 * a})`; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(w.x - w.d * i * 13, TC.top, 21 - i * 5, w.d > 0 ? -1.5 : 3.2, w.d > 0 ? 0 : 4.7); ctx.stroke(); } }
  },
  // a little rain cloud, fast asleep on the rainbow: jump over it or get wet
  nap(st, t) {
    for (const q of st.naps) { const u = (q.x - TC.bow.x0) / (TC.bow.x1 - TC.bow.x0); if (st.bow < u + 0.03 || !Cam.see(q.x, TC.bowY(q.x), 80)) continue; q.sq = Math.max(0, q.sq - 0.02); const y = TC.bowY(q.x) + 4, a = Math.atan((TC.bowY(q.x + 8) - TC.bowY(q.x - 8)) / 16), br = 1 + 0.04 * Math.sin(t * 2.2 + q.i), wake = q.sq > 0;
      ctx.save(); ctx.translate(q.x, y); ctx.rotate(a * 0.75); ctx.scale((1 / br) * (1 + q.sq * 0.25), br * (1 - q.sq * 0.3)); blitSprite(this.sp('nap', 96, 64, 48, 58, c => { c.fillStyle = '#2e3a66'; for (const [x, yy, r] of [[-24, -14, 18], [0, -24, 23], [23, -15, 18], [0, -10, 20]]) { circleOn(c, x, yy, r + 2.4); c.fill(); } const g = c.createLinearGradient(0, -48, 0, 4); g.addColorStop(0, '#b9c6ea'); g.addColorStop(1, '#6f80b8'); c.fillStyle = g; for (const [x, yy, r] of [[-24, -14, 18], [0, -24, 23], [23, -15, 18], [0, -10, 20]]) { circleOn(c, x, yy, r); c.fill(); } c.fillStyle = 'rgba(255,255,255,0.4)'; circleOn(c, -7, -33, 8); c.fill(); circleOn(c, -27, -20, 5); c.fill(); c.fillStyle = 'rgba(255,150,180,0.55)'; circleOn(c, -16, -12, 4.5); c.fill(); circleOn(c, 16, -12, 4.5); c.fill(); }), 0, 0);
      ctx.strokeStyle = ctx.fillStyle = '#232c52'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; for (const s of [-1, 1]) { ctx.beginPath(); if (wake) { ctx.arc(s * 9, -20, 4, 0, 6.3); ctx.fill(); } else { ctx.arc(s * 9, -21, 4.6, 0.3, 2.84); ctx.stroke(); } } ctx.beginPath(); ctx.arc(0, -11, wake ? 4 : 2.6 + Math.sin(t * 2.2 + q.i) * 0.9, 0, 6.3); ctx.fill(); ctx.restore();
      if (!wake) for (let i = 0; i < 2; i++) { const k = (t * 0.45 + i * 0.5 + q.i * 0.3) % 1; ctx.globalAlpha = Math.sin(k * 3.14) * 0.9; ctx.fillStyle = '#ffffff'; ctx.font = `800 ${11 + k * 9}px Rubik, sans-serif`; ctx.fillText('z', q.x + 22 + k * 20, y - 40 - k * 34); ctx.globalAlpha = 1; } }
  },
  puffs(x, y, w, n, seed) { for (let i = 0; i < n; i++) { const h = hash(i, seed), px = x + ((i + 0.5) / n - 0.5) * w, r = 26 + h % 22; blitSprite(this.sp('puff' + (h % 3), 110, 80, 55, 62, c => { const q = h % 3; c.fillStyle = '#c4d6f2'; for (const [a, b, k] of [[-20, -8, 22], [6, -14, 28], [26, -6, 18]]) { circleOn(c, a * (q === 1 ? -1 : 1), b + 3, k); c.fill(); } c.fillStyle = '#ffffff'; for (const [a, b, k] of [[-20, -11, 20], [6, -19, 25], [26, -9, 16]]) { circleOn(c, a * (q === 1 ? -1 : 1), b, k); c.fill(); } }), px, y + (h >>> 6) % 14 + Math.sin(G.clock * 1.3 + i) * 2); } },
  drawBow(st, t) {
    const B = TC.bow, V = Cam.view(), end = B.x0 + (B.x1 - B.x0 - 54) * Math.min(1, st.bow * 1.02), a = Math.max(B.x0 - 40, V.x - 40), b = Math.min(end, V.x + V.w + 40); if (b <= a) return; const cols = ['#ff6f6f', '#ffa24a', '#ffe05c', '#7be07a', '#58c3ff', '#5f86ff', '#b27bff'];
    ctx.save(); ctx.lineCap = 'butt'; const line = (o, n = 26) => { ctx.beginPath(); for (let x = a; x <= b + n; x += n) { const q = Math.min(b, x), d = (TC.bowY(q + 6) - TC.bowY(q)) / 6, k = Math.hypot(1, d); ctx.lineTo(q - d / k * o, TC.bowY(q) + o / k); } };
    ctx.globalAlpha = 0.28; line(34); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 86; ctx.stroke(); ctx.globalAlpha = 0.88; cols.forEach((c, i) => { line(5 + i * 9); ctx.strokeStyle = c; ctx.lineWidth = 9.8; ctx.stroke(); }); ctx.globalAlpha = 0.9; line(1.5); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
    ctx.globalAlpha = 1; for (let i = 0; i < 26; i++) { const h = hash(i, 77), x = a + ((h % 1000) / 1000 * (b - a)), y = TC.bowY(x) + 8 + (h >>> 10) % 54; ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.5 * Math.max(0, Math.sin(t * 3 + i))})`; circle(x, y, 1.2 + (h >>> 18) % 3 * 0.7); ctx.fill(); } ctx.restore();
    this.puffs(B.x0 + 4, TC.bowY(B.x0) + 72, 120, 5, 5); if (st.bow >= 1) this.puffs(B.x1 - 26, TC.gy + 14, 200, 8, 9); this.nap(st, t);
    if (st.bow < 1) { FX.sparks(end, TC.bowY(end), 3, '#ffffff', null, 0, 240); Lumen.lamp(end, TC.bowY(end), 220, '#fff0c0', 1); }
  },
  drawTop() {
    const st = G.mst, t = G.clock; if (!this.sp) return; Props.draw('front');
    for (const p of G.players) if (p.alive && p.inRiver) { ctx.strokeStyle = Brush.a(TC_COL[p.id][1], 0.8); ctx.lineWidth = 2.4; for (const r of [20, 25]) { ctx.beginPath(); ctx.ellipse(this.mid(p), p.y + p.h / 2, r - 3 + Math.sin(t * 6 + r) * 1.5, r, 0, 0, 6.3); ctx.stroke(); } }
    // mist over the lake and in the pits
    for (const [x, y, w] of [[12 * T, 75.4 * T, 44 * T], [91 * T, 30 * T, 17 * T], [115 * T, 30 * T, 17 * T]]) if (Cam.see(x + w / 2, y, w / 2 + 200)) for (let i = 0; i < w / 90; i++) { ctx.save(); ctx.globalAlpha = 0.3 * (1 - 0.6 * st.dawn); ctx.translate(x + ((i * 97 + t * 9) % w), y + Math.sin(t * 0.7 + i) * 6); ctx.scale(2.6, 0.7); ctx.drawImage(softPuff('#efe2f4'), -40, -30, 80, 60); ctx.restore(); }
  },
  hud() {
    const st = G.mst, ps = G.players, g = st.g; HUD.count(0, c => { c.save(); c.scale(0.8, 0.8); c.translate(-4, 0); PICKUP_ART.sunstone(c, 0); c.translate(9, 2); PICKUP_ART.moonstone(c, 0); c.restore(); }, Pickups.got, Pickups.total);
    if (st.part === 3) { const across = q => this.mid(q) > 107.6 * T, [p, o] = ps; if (p.alive && o.alive && across(p) !== across(o)) { const w = across(p) ? o : p, r = other(w); if (w.x > 91 * T || Math.abs(this.mid(w) - 90 * T) < 60) { const b = TC.bells[across(r) ? 1 : 0]; HUD.point(b.x, b.y - 34, { id: r.id }); } } }
    if (g.mode === 'fight') for (const h of g.hands) { const p = ps[h.id]; if (!p.alive) continue; if (h.st === 'rest' && !h.m.on[h.id]) HUD.point(h.m.x + 54, h.m.y - 4, { id: h.id }); else if (h.st === 'high' || (h.st === 'lift' && h.t > 0.8)) { const [x, y] = this.gem(h.id, Math.min(1, g.lit[h.id])); HUD.point(x, y - 26, { id: h.id }); } }
    if (g.mode === 'calm' && g.t > 1.6) for (const h of g.hands) if (!h.m.on[0] && !h.m.on[1]) HUD.point(h.m.x + 66, h.m.y - 6);
  },
};
