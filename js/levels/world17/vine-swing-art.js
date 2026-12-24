/* Pip & Bo - 17-4 Vine Swing: its pictures, drawn with the pen (js/quill.js) in the look of World 17's jungle kit.
   Every tree of the race is one of the six in VINE_TREES: its two boughs end just past the vines that hang from them, so
   nothing hangs in mid-air and the painters can paint them all before the level needs them. Each round has a time of day
   (VINE_LOOKS in vine-swing.js); a picture asks for its colours there. Rules and course: js/levels/world17/vine-swing.js. */
'use strict';

// where the two main vines of a tree hang (l, r) and the short one up high (hi), seen from the middle of its trunk at the
// height of its fork. seed: how it grew. 'start' and 'gold' stand at the two ends of the course
const VINE_TREES = {
  a: { l: [-208, -20], r: [214, 26], seed: 3 }, b: { l: [-220, 30], r: [202, -26], seed: 8 },
  c: { l: [-212, 30], r: [218, -8], hi: [-172, -120], seed: 12 }, d: { l: [-200, -12], r: [226, 34], hi: [-160, -162], seed: 17 },
  e: { l: [-224, -30], r: [206, 24], hi: [246, -126], seed: 23 }, f: { l: [-206, 26], r: [216, -20], hi: [256, -170], seed: 28 },
  start: { l: [-190, 6], r: [170, -10], seed: 33 }, gold: { l: null, r: [164, -72], seed: 39, gold: 1 },
};
const VINE_WATER = 974; // where the river lies

const vineCols = K => { const P = QB.pal({ leaf: K.leaf }); return [P.deep, P.mid, P.lite]; };
// the trunk, the same line in both pictures of a tree, with its bark between two heights: long plates that split and join
function vineTrunk(c, K, y0, y1) {
  const e = QB.limb(c, [2, 760, -8, 560, 7, 330, -5, 110, 5, -110, -4, -290, 2, -470], 138, 76, K.trunk, 11, { gnarl: 0.7 }), W = QB.T(K.trunk), ink = hexOf(QB.ink(W)), mid = y => { for (let i = 2; i < e.length; i += 2) if (e[i + 1] <= y) return e[i]; return 0; }, wd = y => 34 + 27 * clamp((y + 470) / 1230, 0, 1), A = [], B = [], D = [];
  for (let j = Math.floor(y0 / 26); j < y1 / 26; j++) for (let i = 0; i < 7; i++) { const h = (a, b) => ((Math.sin(j * 127.1 + i * 311.7 + a * 74.7) * 43758.5453) % 1 + 1) % 1 * b, y = j * 26 + h(1, 20), k = -0.94 + (i + h(2, 0.9)) / 7 * 1.86, l = 20 + h(3, 46), x = u => mid(u) + (k + 0.07 * Math.sin(u * 0.05 + i * 2 + j * 0.7)) * wd(u); if (h(4, 1) > (k < 0.1 ? 0.92 : 0.6)) continue; const q = [x(y), y, x(y + l * 0.5) + h(5, 5) - 2.5, y + l * 0.5, x(y + l), y + l]; (k > 0.42 ? B : A).push(q); if (k < 0.5 && h(6, 1) < 0.4) A.push([q[2], q[3], q[2] + h(7, 16) - 8, q[3] + 10, q[2] + h(7, 20) - 10, q[3] + 24]); if (k < -0.3 && h(8, 1) < 0.7) for (let n = 0; n < 4; n++) D.push([q[0] + 2, q[1] + 6 + n * 4.4, q[0] + 9 + h(9, 5), q[1] + 9 + n * 4.4]); }
  Quill.lines(c, A, 2, rgbaOf(ink, 0.7), { smooth: true, wob: 0.5, seed: 3 }); Quill.lines(c, D, 1.1, rgbaOf(ink, 0.45), { wob: 0.2, seed: 5 }); Quill.lines(c, B, 1.7, rgbaOf(qMix(W, '#ffe7ba', 0.55), 0.75), { smooth: true, wob: 0.4, seed: 4 }); Quill.lines(c, B.map(q => q.map((v, i) => v + (i & 1 ? 1 : -2.4))), 1.1, rgbaOf(ink, 0.45), { smooth: true, wob: 0.4, seed: 6 });
}
// the points of a bough as a height for every x (moss and ferns sit on it)
const vineOn = e => x => { for (let i = 2; i < e.length; i += 2) { const a = e[i - 2], b = e[i]; if ((a <= x && x <= b) || (b <= x && x <= a)) return e[i - 1] + (e[i + 1] - e[i - 1]) * ((x - a) / ((b - a) || 1)); } return e[x * Math.sign(e[e.length - 2] - e[0]) < e[0] * Math.sign(e[e.length - 2] - e[0]) ? 1 : e.length - 1]; };

// what stands in the water ends at y, in a wavy line (its ring on the water is drawn live, vineRing)
function vineSunk(c, w, h, y, seed) { c.beginPath(); c.moveTo(-w, -h - 300); c.lineTo(w, -h - 300); for (let x = w; x >= -w; x -= 6) c.lineTo(x, y + Math.sin(x * 0.13 + seed) * 1.6 + Math.sin(x * 0.047 + seed) * 2 - Math.pow(x / w, 2) * 7); c.closePath(); c.clip(); }

/* ---------- a tree: the crown, the fork and the boughs. 0, 0 = the middle of the trunk where it forks ---------- */
function vineTreeArt(K, q) {
  return c => {
    c = Quill.raw(c); const R = Brush.rng(q.seed * 7 + 1), P = QB.pal({ leaf: K.leaf }), W = K.trunk, cols = vineCols(K), sd = q.seed;
    const back = [], near = [], limbs = []; for (let i = 0; i < 9; i++) { const x = -430 + i * 107 + R(-22, 22), y = -352 + R(-26, 20); back.push(...QB.bough(R, x, y, R(66, 84), 0, 6)); }
    for (const [x, y, r] of [[-410, -318, 66], [-318, -286, 72], [-206, -312, 70], [-96, -330, 62], [92, -326, 64], [204, -300, 74], [312, -290, 68], [408, -316, 66]]) { const X = x + R(-18, 18), Y = y + R(-16, 16), z = r * R(0.9, 1.1); near.push(...QB.bough(R, X, Y, z, 6, 7)); limbs.push([X, Y + z * 0.1, Math.abs(X)]); }
    QB.leaves(c, back, P, { l: 11, res: 2.5, seed: sd, back: 0.45, flat: 0.8, hang: 0.15 });
    limbs.forEach(([x, y, d], i) => { if (d < 130) return; const s = Math.sign(x), y0 = -150 - (i % 3) * 34; QB.limb(c, [s * 12, y0, x * 0.32, y0 - 46, x * 0.7, (y0 - 60 + y) / 2 - 24, x, y], 34 - d * 0.03, 8, W, sd + i, { gnarl: 1.4 }); QB.limb(c, [x * 0.62, (y0 - 52 + y) / 2 - 12, x * 0.72, y - 4, x * 0.66, y - 40], 11, 4, W, sd + i + 9, { gnarl: 1.4 }); });
    // a bough from the trunk past the place where a vine hangs, out to its leaves
    const bough = ([x, y], w, sd2, hi) => {
      const s = Math.sign(x), y0 = y + (hi ? 62 : 104), ex = x + s * (hi ? 74 : 104), e = QB.limb(c, [s * 8, y0, x * 0.42, y + (hi ? 26 : 46), x * 0.78, y + 3, x, y - 6, x + s * 46, y - (hi ? 20 : 22), ex, y - (hi ? 38 : 50)], w, hi ? 7 : 9, W, sd2, { gnarl: 1, flare: 0.4 }), f = vineOn(e), T = [];
      const L = hi ? [[70, -46, 32], [34, -62, 26]] : [[104, -62, 44], [58, -78, 36], [140, -34, 30]]; QB.limb(c, [x + s * 26, y - 15, x + s * 40, y - 40, x + s * 52, y - 66], w * 0.24, 3, W, sd2 + 1, { gnarl: 1.2 }); if (!hi) QB.limb(c, [x + s * 58, y - 30, x + s * 96, y - 26, x + s * 136, y - 34], w * 0.24, 3, W, sd2 + 2, { gnarl: 1.2 });
      for (const [dx, dy, r] of L) T.push(...QB.bough(R, x + s * dx, y + dy, r, 2, 6)); QB.leaves(c, T, P, { l: 10, res: 2.5, seed: sd2, flat: 0.8, hang: 0.25 });
      // what lives on it: moss, a fern, a bromeliad, short creepers near the trunk
      const a = s * 74, b = x - s * 26, x0 = Math.min(a, b), x1 = Math.max(a, b), th = u => w * 0.5 * (1 - 0.62 * Math.abs(u) / Math.abs(ex)); vfallMoss(c, x0, x1, u => f(u) - th(u) + 3, cols, sd2 + 5, 10);
      if (!hi) { const u = x * R(0.42, 0.5); QB.fern(c, u, f(u) - th(u) + 4, 34, { leaf: K.leaf }, sd2); const v = x * 0.66; JK.bromel(c, v, f(v) - th(v) + 4, 27, sd2, cols[1], K.bloom); const n = x * 0.34; JK.vine(c, n, f(n) + th(n) - 4, n + R(-6, 6), f(n) + 80 + R(0, 50), 0, sd2 + 7, K.leaf); JK.vine(c, x * 0.56, f(x * 0.56) + th(x * 0.56) - 3, x * 0.57, f(x * 0.56) + 56 + R(0, 24), 0, sd2 + 8, K.leaf); }
    };
    if (q.hi && q.hi[0] < 0) bough(q.hi, 27, sd + 60, true); if (q.l) bough(q.l, 50, sd + 40); if (q.hi && q.hi[0] > 0) bough(q.hi, 27, sd + 60, true);
    bough(q.r, q.gold ? 60 : 50, sd + 50); vineTrunk(c, K, -470, 250);
    // the trunk's own coat, and the joints
    vineCoat(c, K, sd, -200, 214); vfallMoss(c, 20, 84, x => q.r[1] + 104 - (x - 20) * 0.5 - 22, cols, sd + 3, 12); for (const [x, y] of [[-58, (q.l || q.r)[1] + 88], [54, q.r[1] + 74]]) QB.fern(c, x, y, 30, { leaf: K.leaf }, sd + y);
    QB.leaves(c, near, P, { l: 11, res: 2.5, seed: sd + 9, flat: 0.8, hang: 0.2 });
    for (let i = 0; i < 9; i++) { const x = -410 + i * 100 + R(-30, 30); if (Math.abs(x) > 70) JK.vine(c, x, -268 + R(-14, 14), x + R(-8, 8), -268 + R(50, 120), 0, sd + i, K.leaf); }
    if (q.gold || K.flowers) { const F = q.gold ? ['#e8b23e', '#f4d678', '#fff2c4'] : K.flowers; for (let i = 0; i < 34; i++) { const [x, y, r] = near[Math.floor(R() * near.length)], X = x + R(-0.7, 0.7) * r, Y = y + R(-0.2, 0.8) * r, z = R(4, 6.4); for (let k = 0; k < 5; k++) { const a = k * 1.2566 + i; c.fillStyle = F[k % 2]; c.beginPath(); c.ellipse(X + Math.cos(a) * z, Y + Math.sin(a) * z, z * 0.8, z * 0.52, a, 0, 6.3); c.fill(); } c.fillStyle = F[2]; c.beginPath(); c.arc(X, Y, z * 0.44, 0, 6.3); c.fill(); } }
  };
}
// moss and lichen on the shaded side of the trunk, between two heights
function vineCoat(c, K, seed, y0, y1) {
  const R = Brush.rng(seed + 5), cols = vineCols(K); for (let k = 0; k < 3; k++) { c.fillStyle = rgbaOf(hexOf(cols[k]), 0.8); c.beginPath(); for (let i = 0; i < (y1 - y0) * [0.8, 0.7, 0.3][k]; i++) { const y = R(y0, y1), v = Math.pow(R(), 1.7) * (18 + 34 * Quill.n1(seed, y * 0.018)); QB.leafTo(c, -60 + v + Math.sin(y * 0.02) * 4, y, R(5, 11), R(0.9, 2.3), 0.5); } c.fill(); }
}
// the long part of the trunk under the fork; n: what lives on it (0 shelf mushrooms, 1 an owl in a hollow, 2 a creeper)
function vineTrunkArt(K, n) {
  return c => {
    c = Quill.raw(c); vineTrunk(c, K, 90, 740); vineCoat(c, K, n + 60, 240, 700); const cols = vineCols(K), R = Brush.rng(n + 9), ink = '#241a18';
    if (n === 0) for (const [x, y, s] of [[52, 330, 36], [55, 372, 27], [-52, 520, 32], [54, 610, 24]]) { const d = Math.sign(x), Y = y, S = Quill.path(g => { g.moveTo(x - d * 14, Y - s * 0.3); g.quadraticCurveTo(x + d * s * 0.7, Y - s * 0.62, x + d * s * 1.1, Y); g.quadraticCurveTo(x + d * s * 0.4, Y + s * 0.3, x - d * 14, Y + s * 0.14); g.closePath(); }); Quill.form(c, S, K.shelf, { seed: y, w: 1.7, size: [4, 16] }); vfallMoss(c, x - 15, x + 15, Y + s * 0.1, cols, y, 7); Quill.lines(c, [[x - d * 8, Y - s * 0.12, x + d * s * 0.5, Y - s * 0.3, x + d * s * 0.92, Y - s * 0.04], [x - d * 8, Y + s * 0.02, x + d * s * 0.4, Y - s * 0.08, x + d * s * 0.8, Y + s * 0.07]], 1.2, 'rgba(255,240,206,0.7)', { smooth: true, wob: 0.3 }); }
    if (n === 1) {
      const H = Quill.path(g => g.ellipse(6, 410, 27, 37, 0.06, 0, 6.3)), B = Quill.path(g => { g.moveTo(-11, 442); g.bezierCurveTo(-18, 424, -16, 396, -9, 392); g.lineTo(-10, 383); g.quadraticCurveTo(6, 392, 22, 383); g.lineTo(21, 392); g.bezierCurveTo(28, 396, 30, 424, 23, 442); g.closePath(); }); Quill.fill(c, H, '#1b1312'); const k = Quill.cut(c, H); Quill.form(k, B, '#8d7250', { seed: 4, w: 1.6, size: [3, 8], ang: 1.4 }); for (const d of [-1, 1]) { const E = Quill.path(g => g.arc(6 + d * 7.4, 403, 6.2, 0, 6.3)); Quill.fill(k, E, '#e6c777'); Quill.ink(k, E, 1.2, ink, { seed: 3 }); k.fillStyle = '#1a1210'; k.beginPath(); k.arc(6 + d * 7, 403.4, 3.1, 0, 6.3); k.fill(); k.fillStyle = '#fff'; k.beginPath(); k.arc(7 + d * 7, 402, 1, 0, 6.3); k.fill(); } const N = Quill.path(g => { g.moveTo(3, 408); g.lineTo(9, 408); g.lineTo(6, 415); g.closePath(); }); Quill.fill(k, N, '#c08a3c'); Quill.ink(k, N, 0.9, ink, { seed: 5 }); Quill.lines(k, [0, 1, 2].flatMap(i => [-1, 1].map(d => [6 + d * 4 - 3, 420 + i * 6, 6 + d * 4, 423 + i * 6, 6 + d * 4 + 3, 420 + i * 6])), 1, 'rgba(40,26,20,0.75)', { smooth: true }); Quill.glue(k); Quill.ink(c, Quill.path(g => g.ellipse(6, 410, 30, 40, 0.06, 0, 6.3)), 3.4, qMix(QB.T(K.trunk), '#ffe3b0', 0.24), { seed: 8, wob: 0.8 }); Quill.ink(c, H, 1.9, ink, { seed: 6, wob: 0.5 }); vfallMoss(c, -20, 34, x => 447 - Math.pow((x - 6) / 28, 2) * 14, cols, 4, 9);
    }
    if (n === 2) { JK.vine(c, -44, 220, 40, 470, 30, 4, K.leaf, { w: 3.4, tip: false }); JK.vine(c, 40, 470, -34, 680, 24, 6, K.leaf, { w: 3 }); QB.fern(c, 40, 474, 38, { leaf: K.leaf }, 5); }
    JK.bromel(c, n & 1 ? -58 : 58, 300 + n * 90, 34, n + 4, cols[1], K.bloom);
  };
}
// its roots, where the river goes round them. 0, 0 = the trunk's middle on the water
function vineRootArt(K) {
  return c => {
    c = Quill.raw(c); const cols = vineCols(K), W = QB.T(K.trunk), ink = hexOf(QB.ink(W));
    vineSunk(c, 230, 0, 26, 2);
    // plank roots: tall fins that run down the trunk and out into the water
    for (const [x, top, x1, w, sd] of [[-34, -250, -196, 30, 3], [30, -270, 204, 34, 4], [-14, -170, -104, 34, 5], [18, -176, 116, 36, 6], [2, -140, 8, 30, 7]]) {
      const d = Math.sign(x1 - x), F = Quill.path(g => { g.moveTo(x - 3, top); g.bezierCurveTo(x + d * 6, top * 0.55, x + (x1 - x) * 0.4, top * 0.2, x1, 30); g.lineTo(x1 - d * w * 1.4, 60); g.bezierCurveTo(x + (x1 - x) * 0.26, 0, x - d * w * 0.55, top * 0.32, x - d * w * 0.34, top * 0.62); g.closePath(); });
      Quill.form(c, F, qMix(W, d > 0 ? '#ffe3b0' : '#231a24', d > 0 ? 0.1 : 0.2), { seed: sd, w: 2, ang: d > 0 ? 1.1 : 2.04, size: [10, 44], a: 0.5, k: 0.6 }); const L = []; for (let k = 1; k < 4; k++) { const u = k / 4.4; L.push([x - d * w * 0.3 * u, top * (0.72 - 0.1 * k), x + (x1 - x) * 0.2 - d * w * 0.5 * u, top * 0.24, x + (x1 - x) * 0.72 - d * w * 0.9 * u, top * 0.02 + 6 * k]); } Quill.lines(c, L, 1.5, rgbaOf(ink, 0.6), { smooth: true, wob: 0.6, seed: sd }); Quill.lines(c, [[x + d * 1, top * 0.8, x + (x1 - x) * 0.24, top * 0.3, x + (x1 - x) * 0.8, 6]], 1.8, rgbaOf(qMix(W, '#ffe7ba', 0.6), 0.6), { smooth: true, wob: 0.6, seed: sd });
    }
    vfallMoss(c, -132, -60, x => -22 + (x + 60) * 0.42 - 18, cols, 4, 11); vfallMoss(c, 70, 150, x => -58 + (x - 70) * 0.52, cols, 5, 11); QB.fern(c, -62, -56, 32, { leaf: K.leaf }, 3); QB.fern(c, 78, -52, 32, { leaf: K.leaf }, 4);
  };
}

/* ---------- the liana they swing on ---------- */
// a piece of it, 30 long, its top at 0, 0: two strands twisted round each other. Pieces follow each other down the curve
function vineStripArt(K, gold) {
  return c => {
    c = Quill.raw(c); const W = gold ? '#c8912e' : K.liana, ink = hexOf(QB.ink(QB.T(W))), lite = qMix(W, '#fff0c0', 0.55), dark = qMix(W, '#231a24', 0.45), w = gold ? 6.4 : 5, x = y => Math.sin(y / 30 * 6.283) * 0.7;
    const band = (a, b, col) => { c.fillStyle = col; c.beginPath(); for (let y = -1; y <= 31; y += 2) c.lineTo(x(y) + a, y); for (let y = 31; y >= -1; y -= 2) c.lineTo(x(y) + b, y); c.closePath(); c.fill(); };
    band(-w - 1.5, w + 1.2, ink); band(-w, w, W); band(-w, -w * 0.3, dark); band(w * 0.35, w * 0.85, lite); c.lineCap = 'round';
    for (let k = -1; k < 4; k++) { const y = k * 10 + 2; c.strokeStyle = ink; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x(y) - w, y + 7); c.quadraticCurveTo(x(y), y + 5, x(y) + w, y - 1); c.stroke(); c.strokeStyle = rgbaOf(hexOf(lite), 0.7); c.lineWidth = 0.9; c.beginPath(); c.moveTo(x(y) - w * 0.4, y + 8); c.quadraticCurveTo(x(y) + w * 0.3, y + 6, x(y) + w * 0.9, y + 1); c.stroke(); }
  };
}
// one leaf of it, growing to the right from 0, 0
function vineLeafArt(K, i, gold) {
  return c => {
    c = Quill.raw(c); const P = QB.pal({ leaf: gold ? '#b9a03c' : K.leaf }), l = [21, 25, 18][i], ink = hexOf(QB.ink(P.deep)), F = Quill.path(g => { g.moveTo(3, 0); g.bezierCurveTo(5, -l * 0.42, l * 0.6, -l * 0.42, l + 3, 1); g.bezierCurveTo(l * 0.62, l * 0.38, 6, l * 0.4, 3, 0); g.closePath(); }), H = Quill.path(g => { g.moveTo(3, 0); g.bezierCurveTo(5, -l * 0.42, l * 0.6, -l * 0.42, l + 3, 1); g.closePath(); });
    Quill.line(c, [-1, 0, 4, 0], 2.2, ink, { a: 0, b: 0 }); Quill.fill(c, F, [P.mid, P.lite, P.dark][i]); Quill.fill(c, H, [P.lite, P.hi, P.mid][i]); Quill.lines(c, [[4, 0, l * 0.6, -0.5, l + 1, 1], [l * 0.35, 0, l * 0.5, -l * 0.2], [l * 0.35, 0, l * 0.5, l * 0.18], [l * 0.58, 0, l * 0.72, -l * 0.14], [l * 0.58, 0, l * 0.72, l * 0.13]], 0.9, rgbaOf(ink, 0.7), { wob: 0.1 }); Quill.ink(c, F, 1.3, ink, { seed: i + 3 });
    if (gold && i === 1) { for (let k = 0; k < 5; k++) { const a = k * 1.2566; c.fillStyle = k & 1 ? '#f2c548' : '#f7d978'; c.beginPath(); c.ellipse(8 + Math.cos(a) * 6, Math.sin(a) * 6, 5, 3.4, a, 0, 6.3); c.fill(); Quill.ink(c, Quill.path(g => g.ellipse(8 + Math.cos(a) * 6, Math.sin(a) * 6, 5, 3.4, a, 0, 6.3)), 0.8, '#5a3a18', { seed: k }); } c.fillStyle = '#a8562c'; c.beginPath(); c.arc(8, 0, 3, 0, 6.3); c.fill(); }
  };
}
// where it is tied round a bough. 0, 0 = the point it hangs from, just under the wood
function vineKnotArt(K, gold) {
  return c => {
    c = Quill.raw(c); const W = gold ? '#c8912e' : K.liana, ink = hexOf(QB.ink(QB.T(W))), lite = qMix(W, '#fff0c0', 0.5); for (const [x, s] of [[-13, -0.2], [-4.5, -0.08], [4.5, 0.06], [13, 0.2]]) { const q = [x - 2 + s * 20, -21, x + 3, -11, x - 1, 1, x - 3 - s * 20, 5]; Quill.line(c, q, 9.4, ink, { a: 0, b: 0, smooth: true, wob: 0.2 }); Quill.line(c, q, 6.8, W, { a: 0, b: 0, smooth: true, wob: 0.2 }); Quill.line(c, q.map((v, i) => v + (i & 1 ? 0 : 1.8)), 1.6, lite, { a: 0.1, b: 0.2, smooth: true, wob: 0.2 }); }
    const k = [-9, 3, 0, 7, 9, 2]; Quill.line(c, k, 10, ink, { a: 0, b: 0, smooth: true, wob: 0.2 }); Quill.line(c, k, 7.2, W, { a: 0, b: 0, smooth: true, wob: 0.2 }); const P = QB.pal({ leaf: K.leaf }); for (const [x, y, a, l, i] of [[-15, -14, 3.6, 18, 0], [15, -13, -0.5, 18, 1], [-10, 6, 2.4, 14, 0], [11, 6, 0.8, 14, 1]]) { const F = Quill.path(g => QB.leafTo(g, x, y, l, a, 0.42)); Quill.fill(c, F, i ? P.lite : P.mid); Quill.ink(c, F, 1.1, hexOf(QB.ink(P.deep)), { seed: x + 40 }); }
  };
}
// its loose end: a curl and three young leaves
function vineTipArt(K, gold) {
  return c => {
    c = Quill.raw(c); const W = gold ? '#c8912e' : K.liana, ink = hexOf(QB.ink(QB.T(W))), P = QB.pal({ leaf: gold ? '#b9a03c' : K.leaf }), q = [0, -2, 1, 8, 7, 14, 13, 9, 9, 4]; Quill.line(c, q, 7, ink, { a: 0, b: 0.7, smooth: true, wob: 0.1 }); Quill.line(c, q, 4.4, W, { a: 0, b: 0.7, smooth: true, wob: 0.1 });
    for (const [a, l, i] of [[2.3, 19, 0], [1.62, 23, 1], [0.95, 18, 2]]) { const F = Quill.path(g => QB.leafTo(g, 0, 4, l, a, 0.4)); Quill.fill(c, F, [P.mid, P.lite, P.dark][i]); Quill.ink(c, F, 1.2, hexOf(QB.ink(P.deep)), { seed: i + 4 }); }
  };
}

/* ---------- who lives in the river ---------- */
const vineHide = (c, P, col, o = {}) => { Quill.form(c, P, col, Object.assign({ seed: 5, w: 2.1, size: [6, 24], a: 0.5, k: 0.6 }, o)); };
// a hippo asleep in the river, 0, 0 = the middle of its back on the water, its back 46 px higher: it bounces well
function vineHippoArt(c) {
  c = Quill.raw(c); vineSunk(c, 130, 60, 13, 1); const S = '#8d7c80', ink = '#2a1f24', B = Quill.path(g => { g.moveTo(-98, 14); g.bezierCurveTo(-104, -20, -70, -47, -18, -46); g.bezierCurveTo(14, -46, 38, -36, 48, -14); g.lineTo(54, 14); g.closePath(); }), H = Quill.path(g => { g.moveTo(26, 12); g.bezierCurveTo(20, -14, 26, -34, 46, -36); g.bezierCurveTo(60, -38, 70, -30, 80, -25); g.bezierCurveTo(98, -30, 116, -20, 116, -4); g.quadraticCurveTo(116, 8, 110, 14); g.closePath(); });
  vineHide(c, B, S); Quill.lines(c, [[-60, -26, -52, -12, -52, 4], [-34, -36, -28, -24, -28, -12], [6, -38, 14, -24, 14, -8], [-78, -14, -72, -2, -73, 8]], 1.3, rgbaOf(ink, 0.55), { smooth: true, wob: 0.5 }); const sh = Quill.path(g => { g.moveTo(-58, -34); g.bezierCurveTo(-34, -46, 4, -45, 24, -35); g.bezierCurveTo(4, -39, -30, -39, -58, -34); g.closePath(); }); Quill.fill(c, sh, 'rgba(255,240,222,0.55)');
  for (const x of [38, 58]) { const E = Quill.path(g => { g.moveTo(x - 7, -31); g.bezierCurveTo(x - 13, -44, x - 1, -52, x + 4, -45); g.quadraticCurveTo(x + 8, -38, x + 3, -31); g.closePath(); }); vineHide(c, E, S, { w: 1.6, size: [3, 8] }); Quill.fill(c, Quill.path(g => g.ellipse(x - 1, -40, 3.4, 5, 0.2, 0, 6.3)), '#c48f8a'); }
  vineHide(c, H, qMix(S, '#c9a296', 0.22), { seed: 9 }); const M = Quill.path(g => { g.moveTo(74, 12); g.bezierCurveTo(68, -14, 78, -26, 96, -24); g.bezierCurveTo(118, -22, 118, 4, 109, 14); g.closePath(); }); Quill.fill(c, M, 'rgba(214,164,150,0.45)');
  for (const [x, a] of [[88, 0.5], [104, 0.3]]) { c.fillStyle = ink; c.beginPath(); c.ellipse(x, -17, 4.4, 3, a, 0, 6.3); c.fill(); Quill.ink(c, Quill.path(g => g.ellipse(x, -18, 6.4, 5, a, 3.3, 6.2)), 1.2, ink, { seed: x }); } Quill.line(c, [72, 6, 84, 10, 100, 8, 114, -1], 1.8, ink, { smooth: true, a: 0.2, b: 0.1 });
  // asleep, with one eye a little open
  Quill.lines(c, [[44, -22, 50, -18, 57, -21], [45, -27, 51, -29, 57, -26]], 1.8, ink, { smooth: true, wob: 0.2 }); Quill.lines(c, [[76, -4, 79, -4], [82, -8, 84, -8], [84, 0, 87, 0], [92, -4, 94, -4]], 1.2, rgbaOf(ink, 0.7), {}); Quill.lines(c, [[60, -8, 64, -2, 64, 5], [28, -8, 32, 0, 32, 7]], 1.2, rgbaOf(ink, 0.5), { smooth: true });
}
// Coco the capybara, swimming to the right: 0, 0 = the water under the hero's feet
function vineCocoArt(c) {
  c = Quill.raw(c); vineSunk(c, 80, 40, 11, 4); const F = '#a0744a', ink = '#2c1c14', hairy = (P, col, sd, w = 1.8) => { const k = Quill.cut(c, P), q = P.box(); k.fillStyle = col; k.fillRect(q[0], q[1], q[2], q[3]); Quill.fur(k, q, [qMix(col, '#231a24', 0.42), qMix(col, '#e8c07a', 0.45)], Math.round(q[2] * q[3] / 9), () => 3.0, { l0: 4, l1: 9, w: 1.1, a: 0.6, seed: sd }); Quill.shade(k, P, ink, { gap: 2.8, a: 0.45, seed: sd }); Quill.glue(k); Quill.ink(c, Quill.shaggy(P, 5, 1.6, sd, 0.4), w, ink, { seed: sd, wob: 0.2 }); };
  hairy(Quill.path(g => { g.moveTo(-52, 14); g.bezierCurveTo(-60, -10, -40, -26, -12, -26); g.bezierCurveTo(8, -26, 20, -18, 26, 14); g.closePath(); }), F, 3);
  for (const x of [14, 26]) { const E = Quill.path(g => g.ellipse(x, -35, 5.4, 6, -0.4, 0, 6.3)); hairy(E, qMix(F, '#231a24', 0.2), 5 + x, 1.3); }
  hairy(Quill.path(g => { g.moveTo(6, 6); g.bezierCurveTo(0, -20, 8, -35, 24, -34); g.bezierCurveTo(40, -33, 52, -30, 58, -24); g.quadraticCurveTo(64, -8, 58, 2); g.bezierCurveTo(44, 10, 24, 10, 6, 6); g.closePath(); }), qMix(F, '#d9a464', 0.18), 8);
  const N = Quill.path(g => { g.moveTo(48, -28); g.quadraticCurveTo(60, -28, 61, -16); g.quadraticCurveTo(60, -6, 54, -4); g.quadraticCurveTo(46, -14, 48, -28); g.closePath(); }); Quill.fill(c, N, '#6d4a34'); Quill.ink(c, N, 1.3, ink, { seed: 4 }); c.fillStyle = '#1b100c'; for (const y of [-20, -14]) { c.beginPath(); c.ellipse(57, y, 2.2, 1.5, 0.4, 0, 6.3); c.fill(); } Quill.line(c, [57, -4, 48, -1, 38, -3], 1.6, ink, { smooth: true });
  c.fillStyle = '#1b100c'; c.beginPath(); c.ellipse(31, -23, 3.2, 3.6, 0, 0, 6.3); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(32.2, -24.4, 1.1, 0, 6.3); c.fill(); Quill.line(c, [26, -28, 31, -29.6, 36, -27], 1.4, ink, { smooth: true });
  const S = Quill.path(g => { g.moveTo(2, -10); g.quadraticCurveTo(14, 6, 36, 6); g.lineTo(34, 14); g.quadraticCurveTo(10, 14, -4, -2); g.closePath(); }); Quill.form(c, S, '#b5452f', { seed: 6, w: 1.7, size: [3, 10] }); Quill.form(c, Quill.path(g => { g.moveTo(-2, -4); g.lineTo(-16, -2); g.lineTo(-10, 8); g.closePath(); }), '#a53c2a', { seed: 7, w: 1.5, size: [3, 8] });
}
// a drowned tree's stump, and the springy toadstool that grew on it. 0, 0 = the top of the stump
function vineStumpArt(K) {
  return c => {
    c = Quill.raw(c); vineSunk(c, 120, 90, 40, 3); const W = qMix(K.trunk, '#6a6250', 0.25), ink = hexOf(QB.ink(QB.T(W))), cols = vineCols(K); for (const [x, x1, w, s] of [[-34, -80, 20, 3], [32, 82, 22, 4]]) QB.limb(c, [x, 8, (x + x1) / 2, 24, x1, 52], w, 8, W, s, { gnarl: 1.3 });
    const B = Quill.path(g => { g.moveTo(-46, -1); g.quadraticCurveTo(-42, 20, -53, 52); g.lineTo(53, 52); g.quadraticCurveTo(42, 20, 45, 1); g.closePath(); }); Quill.form(c, B, W, { seed: 6, w: 2.1, ang: 1.5, size: [8, 30], a: 0.6 }); Quill.lines(c, Array.from({ length: 15 }, (_, i) => [-42 + i * 6, 6 + (i % 3) * 3, -43 + i * 6.2, 22, -46 + i * 6.6, 40]), 1.4, rgbaOf(ink, 0.6), { smooth: true, wob: 0.8 });
    const T2 = Quill.path(g => g.ellipse(0, 0, 46, 11, 0, 0, 6.3)); Quill.fill(c, T2, qMix(W, '#e8c898', 0.55)); Quill.lines(c, [34, 23, 12].map(r => { const q = []; for (let a = 0; a < 6.3; a += 0.4) q.push(Math.cos(a) * r, Math.sin(a) * r * 0.23); return q; }), 1, rgbaOf(ink, 0.6), { smooth: true, wob: 0.5 }); Quill.ink(c, T2, 1.8, ink, { seed: 3 }); vfallMoss(c, -48, -12, x => 3 + (x + 48) * 0.1, cols, 3, 12); vfallMoss(c, 18, 48, 6, cols, 5, 12); QB.fern(c, -40, 6, 26, { leaf: K.leaf }, 4); QB.mushroom(c, 38, 8, 15, { cap: '#c9925a' }, 3); QB.mushroom(c, 48, 14, 10, { cap: '#c9925a' }, 4);
  };
}
function vineCapArt(c) { // 0, 0 = the foot of its stalk; the cap's top is 60 px higher
  c = Quill.raw(c); const ink = '#2c1a18', S = Quill.path(g => { g.moveTo(-13, -26); g.quadraticCurveTo(-11, -10, -19, 4); g.quadraticCurveTo(0, 9, 19, 4); g.quadraticCurveTo(11, -10, 13, -26); g.closePath(); }); Quill.form(c, S, '#dccaa4', { seed: 3, w: 1.8, ang: 1.5, size: [4, 14] }); Quill.lines(c, [[-15, -16, -4, -11, 8, -12, 15, -16]], 2.2, '#efe2c2', { smooth: true });
  const U = Quill.path(g => { g.moveTo(-66, -22); g.quadraticCurveTo(0, -4, 66, -22); g.quadraticCurveTo(0, -36, -66, -22); g.closePath(); }); Quill.fill(c, U, '#d9bd90'); Quill.lines(c, Array.from({ length: 19 }, (_, i) => { const u = i / 9 - 1; return [u * 20, -25, u * 58, -16 - Math.abs(u) * 5]; }), 1, 'rgba(90,50,36,0.65)', { wob: 0.2 }); Quill.ink(c, U, 1.5, ink, { seed: 4 });
  const P = Quill.path(g => { g.moveTo(-69, -21); g.bezierCurveTo(-66, -46, -34, -61, 0, -61); g.bezierCurveTo(34, -61, 66, -46, 69, -21); g.quadraticCurveTo(0, -36, -69, -21); g.closePath(); }); Quill.form(c, P, '#b1402f', { seed: 5, w: 2.2, size: [8, 26], a: 0.55, mark: undefined }); Quill.fill(c, Quill.path(g => { g.moveTo(8, -56); g.bezierCurveTo(32, -55, 52, -45, 58, -32); g.bezierCurveTo(44, -44, 26, -50, 8, -56); g.closePath(); }), 'rgba(255,206,160,0.42)');
  for (const [x, y, r] of [[-40, -40, 7.5], [-14, -53, 6.5], [12, -45, 8.5], [40, -42, 6.6], [-24, -35, 4.6], [56, -29, 4.4], [-56, -28, 4.4], [28, -34, 4]]) { const W = Quill.path(g => g.ellipse(x, y, r, r * 0.62, x * 0.008, 0, 6.3)); Quill.fill(c, W, '#efe0bd'); Quill.ink(c, W, 1.1, ink, { seed: x + 80 }); }
}

/* ---------- the river ---------- */
function vineRiverArt(K, i) {
  return c => {
    c = Quill.raw(c); const Q = K.water, R = Brush.rng(i + 5), g = c.createLinearGradient(0, 0, 0, 190); g.addColorStop(0, hexOf(qMix(Q.lite, K.haze, 0.35))); g.addColorStop(0.16, hexOf(Q.lite)); g.addColorStop(0.45, hexOf(Q.mid)); g.addColorStop(1, hexOf(Q.deep)); c.fillStyle = g; c.fillRect(-1, 0, 802, 200);
    for (let k = 0; k < 90; k++) { const w = R(5, 15), x = R(w, 800 - w), a = R() < 0.6, l = R(26, 100), y = R(2, 10); c.fillStyle = rgbaOf(hexOf(a ? qMix(K.leaf, Q.deep, 0.5) : Q.line), a ? 0.12 : 0.09); c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 0.7 + R(-3, 3), y + l * 0.6, x + R(-3, 3), y + l); c.quadraticCurveTo(x + w * 0.8, y + l * 0.5, x + w, y); c.fill(); }
    const D = [], L = []; for (let k = 0; k < 130; k++) { const y = 3 + Math.pow(R(), 1.5) * 178, l = (14 + y * 0.5) * R(0.5, 1.4), x = R(2, 796 - l); (k % 3 ? D : L).push([x, y, x + l * 0.5, y + R(-1.8, 1.8), x + l, y]); } Quill.lines(c, D, 2, rgbaOf(hexOf(qMix(Q.deep, '#101820', 0.3)), 0.5), { smooth: true, wob: 0.6, seed: 3 }); Quill.lines(c, L, 1.8, rgbaOf(hexOf(Q.line), 0.5), { smooth: true, wob: 0.6, seed: 4 });
  };
}
// the far bank: bushes, reeds and roots in the haze, 0, 0 = on the water's far edge
function vineBankArt(K, i) {
  return c => {
    c = Quill.raw(c); const R = Brush.rng(i * 9 + 4), far = (a, k) => hexOf(qMix(a, K.haze, k)), P = QB.pal({ leaf: far(K.leaf, 0.42) }), P2 = QB.pal({ leaf: far(K.leaf, 0.24) }), B = [], B2 = []; for (let k = 0; k < 9; k++) { const x = 40 + k * 90 + R(-20, 20); B.push(...QB.bough(R, clamp(x, 52, 748), -26 + R(-14, 10), R(34, 50), 0, 6)); if (k % 2) B2.push(...QB.bough(R, clamp(x + 40, 40, 760), -8, R(22, 32), 0, 5)); } c.save(); c.beginPath(); c.rect(-2, -130, 804, 134); c.clip();
    QB.leaves(c, B, P, { l: 6.5, seed: i + 3, flat: 0.8, back: 0.3 }); QB.leaves(c, B2, P2, { l: 6.5, seed: i + 5, flat: 0.8 }); c.fillStyle = far('#4e4636', 0.2); c.beginPath(); c.moveTo(-1, 6); for (let x = -1; x <= 801; x += 20) c.lineTo(x, -3 + Math.sin(x / 800 * 6.283 * 4) * 2.4); c.lineTo(801, 6); c.closePath(); c.fill(); for (let k = 0; k < 5; k++) QB.reeds(c, 60 + k * 150 + R(-30, 30), 4, 52, { leaf: far(K.leaf, 0.2) }, k + i * 7); QB.grass(c, 2, 798, () => 2, 11, [P2.dark, P2.mid, P2.lite], i + 2); c.restore();
  };
}
// what a trunk throws on the water in front of it
function vineShadeArt(K) { return c => { c = Quill.raw(c); const R = Brush.rng(6); for (let k = 0; k < 46; k++) { const y = Math.pow(R(), 1.3) * 118, w = (70 - y * 0.22) * R(0.5, 1), x = R(-14, 14) + Math.sin(y * 0.2) * 6; c.fillStyle = rgbaOf(hexOf(qMix(K.trunk, K.water.deep, 0.66)), 0.3); c.beginPath(); c.ellipse(x, y, w, 2 + y * 0.018, 0, 0, 6.3); c.fill(); } }; }

/* ---------- the two ends of the course ---------- */
// the house they start from, on a floor built round a trunk. 0, 0 = the trunk's middle on the floor; the floor runs from -150 to 236
function vineHutArt(K) {
  return c => {
    c = Quill.raw(c); const W = '#8f6d4a', R = Brush.rng(4), ink = '#241914', cols = vineCols(K), P = QB.pal({ leaf: K.leaf });
    // struts down to the trunk, a rope ladder to the river
    for (const [x, d] of [[-128, -1], [-70, -1], [120, 1], [204, 1]]) QB.beam(c, d * 44, 150 - Math.abs(x) * 0.12, x, 12, 13, '#6d543c', x + 200); for (const x of [150, 178]) Quill.line(c, [x, 14, x + 3, 160, x - 2, 348], 3.4, ink, { a: 0, b: 0, smooth: true, wob: 0.4 }); for (const x of [150, 178]) Quill.line(c, [x, 14, x + 3, 160, x - 2, 348], 1.8, '#b89a5e', { a: 0, b: 0, smooth: true, wob: 0.4 }); for (let i = 0; i < 14; i++) QB.beam(c, 146, 38 + i * 23, 185, 39 + i * 23, 6, '#a07a4c', i + 3);
    QB.beam(c, -154, 14, 238, 15, 15, '#6d543c', 8); QB.boards(c, -156, -3, 398, 13, '#a98357', 5, { row: 13 }); for (let i = 0; i < 9; i++) QB.beam(c, -140 + i * 45, 3, -140 + i * 45, 21, 9, '#7d5f40', i + 20);
    // the house: posts, a plaited wall, a door with a curtain, a round window
    const B = Quill.path(g => g.rect(-128, -112, 176, 110)); Quill.fill(c, B, '#b08c58'); const V = [], V2 = []; for (let j = 0; j < 13; j++) for (let i = 0; i < 16; i++) (i + j & 1 ? V : V2).push(i + j & 1 ? [-126 + i * 11, -108 + j * 8.4, -118 + i * 11, -108 + j * 8.4] : [-122 + i * 11, -111 + j * 8.4, -122 + i * 11, -104 + j * 8.4]); Quill.lines(c, V, 1.8, 'rgba(70,46,28,0.62)', { wob: 0.4 }); Quill.lines(c, V2, 1.8, 'rgba(242,212,150,0.6)', { wob: 0.4, seed: 3 }); Quill.shade(c, Quill.path(g => g.rect(-128, -112, 176, 34)), ink, { gap: 3, a: 0.6 }); Quill.shade(c, B, ink, { gap: 4.4, a: 0.4 }); Quill.ink(c, B, 2, ink, { seed: 4 });
    const D = Quill.path(g => { g.moveTo(-22, -2); g.lineTo(-22, -62); g.quadraticCurveTo(0, -88, 24, -62); g.lineTo(24, -2); g.closePath(); }); Quill.fill(c, D, '#231714'); const k = Quill.cut(c, D); for (const [a, b, q] of [[-24, -9, 0], [26, 12, 1]]) Quill.form(k, Quill.path(g => { g.moveTo(a, -92); g.lineTo((a + b) / 2 + (q ? -8 : 8), -86); g.quadraticCurveTo(b, -44, b, -2); g.lineTo(a, -2); g.closePath(); }), '#a84a34', { seed: q + 3, w: 1.5, ang: 1.5, size: [4, 18] }); Quill.glue(k); Quill.ink(c, D, 3, '#5a4030', { seed: 6 });
    const N = Quill.path(g => g.arc(-78, -56, 20, 0, 6.3)); Quill.fill(c, N, K.lamp); Quill.ink(c, Quill.path(g => g.arc(-78, -56, 22, 0, 6.3)), 5, '#6d4f34', { seed: 7 }); Quill.ink(c, N, 1.4, ink, { seed: 8 }); Quill.lines(c, [[-78, -76, -78, -36], [-98, -56, -58, -56]], 3.2, '#6d4f34', {});
    for (const x of [-130, -28, 50]) QB.beam(c, x, -118, x, 0, 11, '#7d5f40', x + 150);
    // its roof of palm leaves, in rows from the eaves up
    const F = Quill.path(g => { g.moveTo(-172, -92); g.quadraticCurveTo(-120, -140, -104, -182); g.lineTo(26, -186); g.quadraticCurveTo(48, -138, 92, -90); g.closePath(); }), T0 = '#a98f52'; Quill.fill(c, F, qMix(T0, '#2a1f1c', 0.5)); for (let j = 0; j < 7; j++) { const y = -88 - j * 14.4, u = j / 7, a = -170 + u * 64, b = 90 - u * 62; for (const q of [0, 1]) { c.fillStyle = [qMix(T0, '#3a2a20', 0.34 - j * 0.03), qMix(T0, '#ffe9ae', 0.12 + j * 0.05)][q]; c.beginPath(); for (let x = a; x < b; x += q ? 9 : 5) QB.leafTo(c, x + R(-3, 3), y - 22, R(26, 36), 1.57 - (x + 40) / 260 * -0.5 + R(-0.12, 0.12), 0.16); c.fill(); } Quill.lines(c, Array.from({ length: Math.floor((b - a) / 6) }, (_, i) => { const x = a + i * 6 + R(-2, 2); return [x, y - 18, x + (x + 40) / 260 * 9, y + R(4, 12)]; }), 1.1, 'rgba(46,30,20,0.55)', { wob: 0.3, seed: j }); }
    QB.beam(c, -112, -186, 34, -190, 12, '#7d5f40', 9); vfallMoss(c, -108, 28, -190, cols, 6, 9); Quill.lines(c, [[-170, -91, -40, -87, 90, -89]], 1.6, 'rgba(46,30,20,0.6)', { wob: 1.4 });
    // the railing, a lantern, a pot with a plant, their name on a board
    for (const x of [-150, 74, 112]) QB.beam(c, x, -38, x, 0, 8, '#7d5f40', x + 160); QB.beam(c, 70, -34, 116, -35, 6, '#94714a', 3); QB.beam(c, -156, -34, -128, -35, 6, '#94714a', 4); JK.broad(c, 92, -4, 44, -2.1, K.leaf, 'paddle', 3); JK.broad(c, 92, -4, 50, -1.3, qMix(K.leaf, '#d9c06a', 0.3), 'paddle', 5); JK.broad(c, 92, -4, 38, -0.7, K.leaf, 'paddle', 7); Quill.form(c, Quill.path(g => { g.moveTo(80, -20); g.lineTo(105, -20); g.lineTo(101, -2); g.lineTo(84, -2); g.closePath(); }), '#b06a44', { seed: 5, w: 1.7, size: [3, 10] }); for (let i = 0; i < 4; i++) JK.vine(c, -140 + i * 74, 18, -142 + i * 74, 62 + (i * 37) % 40, 0, i + 3, K.leaf); void P;
  };
}
// the far side: 0, 0 = the edge of the cliff, the grass at y 0, the river at 196. A drum made of a hollow log, flags, benches
function vineCliffArt(K) {
  return c => {
    c = Quill.raw(c); const cols = vineCols(K), R = Brush.rng(8), top = x => Math.sin(x * 0.021) * 3 + 2; const P = Quill.path(g => { g.moveTo(0, 4); for (let x = 0; x <= 902; x += 12) g.lineTo(x, top(x)); g.lineTo(902, 212); for (const [x, y] of [[-34, 212], [-26, 176], [-40, 140], [-20, 104], [-28, 66], [-8, 34]]) g.lineTo(x, y); g.closePath(); });
    const S = Quill.cut(c, P); for (const _ of QRock.cliff(S, { col: K.rock, col2: hexOf(qMix(K.rock, '#4a4438', 0.3)), deep: '#34302c', stone: hexOf(qMix(K.rock, '#fff0cc', 0.35)) }, -44, -6, 904, 216, { B: 84, W: 60, seed: 12, tuft: cols, tufts: 0.5 })); const g = S.createLinearGradient(0, 90, 0, 212); g.addColorStop(0, 'rgba(24,30,34,0)'); g.addColorStop(1, 'rgba(24,30,34,0.5)'); S.fillStyle = g; S.fillRect(-50, 90, 960, 130); Quill.glue(S); Quill.ink(c, P, 2.4, '#241d1a', { seed: 5, wob: 0.8 });
    c.fillStyle = hexOf(qMix(cols[1], '#5a4632', 0.4)); c.beginPath(); c.moveTo(-10, 0); for (let x = -10; x <= 902; x += 9) c.lineTo(x, top(x) - 3); for (let x = 902; x >= -10; x -= 9) c.lineTo(x, top(x) + 11 + R(0, 8)); c.fill(); QB.grass(c, -10, 900, x => top(x) + 3, 14, cols, 3); vfallMoss(c, -12, 900, x => top(x) + 12, cols, 5, 13); for (let i = 0; i < 12; i++) JK.vine(c, 20 + i * 74, 12, 18 + i * 74 + R(-6, 6), R(50, 120), 0, i, K.leaf); QB.fern(c, -4, 14, 34, { leaf: K.leaf }, 2);
  };
}
function vineFeastArt(K) { // what stands on it, 0, 0 = the same point
  return c => {
    c = Quill.raw(c); const cols = vineCols(K), ink = '#241914', W = '#8f6d4a';
    for (const [x, h, s] of [[34, 250, 3], [452, 290, 4], [846, 270, 5]]) QB.tree(c, x, 4, h, { leaf: K.leaf, trunk: K.trunk }, s, 'palm');
    // the benches: posts, treads, a back row for the tall ones
    for (const [x0, y] of [[580, -132], [540, -88], [500, -44]]) { for (let x = x0 + 14; x < 790; x += 56) QB.beam(c, x, y + 8, x, y + 48, 11, '#6d543c', x); QB.boards(c, x0, y + 16, 788 - x0, 30, '#97744e', y + 200, { row: 15 }); c.fillStyle = 'rgba(30,20,18,0.35)'; c.fillRect(x0, y + 12, 788 - x0, 7); QB.boards(c, x0 - 8, y, 804 - x0, 13, '#b18a5c', y + 300, { row: 13 }); }
    // two carved posts with a cloth between them
    for (const x of [76, 424]) { QB.beam(c, x, 6, x, -246, 20, '#7d5c42', x); for (let i = 0; i < 3; i++) { const y = -206 + i * 54; Quill.form(c, Quill.path(g => g.rect(x - 13, y, 26, 34)), ['#a84a34', '#c69542', '#4f7f74'][i], { seed: i + 4, w: 1.7, size: [3, 10] }); JK.glyph(c, [0, 2, 4][i], x, y + 17, 10, '#f1e2bd'); } const T2 = Quill.path(g => { g.moveTo(x - 15, -246); g.lineTo(x, -272); g.lineTo(x + 15, -246); g.closePath(); }); Quill.form(c, T2, '#c69542', { seed: 9, w: 1.8, size: [3, 10] }); }
    const sag = x => Math.sin((x - 76) / 348 * 3.1416) * 28, Cl = Quill.path(g => { g.moveTo(84, -236); for (let x = 84; x <= 416; x += 12) g.lineTo(x, -236 + sag(x)); for (let x = 416; x >= 84; x -= 12) g.lineTo(x, -186 + sag(x) + (Math.round((x - 84) / 12) % 3 === 1 ? 14 : 0)); g.closePath(); }); Quill.form(c, Cl, '#c69542', { seed: 5, w: 2, ang: 1.5, size: [5, 26], a: 0.5 }); for (let i = 0; i < 6; i++) { const x = 114 + i * 54.5; JK.glyph(c, [0, 3, 1, 4, 2, 5][i], x, -212 + sag(x), 14, '#8a3426'); } Quill.lines(c, [Array.from({ length: 29 }, (_, i) => [84 + i * 11.9, -231 + sag(84 + i * 11.9)]).flat()], 2.6, '#8a3426', { wob: 0.4 });
    // the drum: a hollow log on two forked feet, a skin laced over its mouth
    c.save(); c.translate(230, 0); QB.shadow(c, 0, 3, 74, 0.4); for (const d of [-1, 1]) QB.beam(c, d * 30, -22, d * 46, 4, 11, '#5f4836', d + 4); const B = Quill.path(g => { g.moveTo(-50, -88); g.quadraticCurveTo(-58, -44, -38, -8); g.quadraticCurveTo(0, 2, 38, -8); g.quadraticCurveTo(58, -44, 50, -88); g.closePath(); }); Quill.form(c, B, '#96623f', { seed: 3, w: 2.4, ang: 1.5, size: [6, 26], a: 0.6 }); for (let i = 0; i < 9; i++) { const a = -46 + i * 11.5, b = -35 + i * 8.8; Quill.lines(c, [[a, -84, b + 4, -20], [a + 8, -84, b - 3, -20]], 2.2, '#e2cfa0', { wob: 0.3, seed: i }); } const Q = Quill.path(g => { g.moveTo(-40, -28); g.quadraticCurveTo(0, -18, 40, -28); g.lineTo(38, -16); g.quadraticCurveTo(0, -6, -38, -16); g.closePath(); }); Quill.form(c, Q, '#a84a34', { seed: 7, w: 1.6, size: [3, 10] }); const E = Quill.path(g => g.ellipse(0, -90, 54, 14, 0, 0, 6.3)); Quill.fill(c, E, '#7a4a30'); Quill.ink(c, E, 2, ink, { seed: 4 }); const E2 = Quill.path(g => g.ellipse(0, -93, 47, 11, 0, 0, 6.3)); Quill.fill(c, E2, '#ecdcb6'); Quill.shade(c, E2, ink, { gap: 3, a: 0.4 }); Quill.ink(c, E2, 1.5, ink, { seed: 5 }); JK.glyph(c, 0, 0, -56, 15, '#f1d9a0'); c.restore();
    for (const [x, s] of [[470, 40], [806, 46], [6, 30], [150, 26]]) QB.fern(c, x, 5, s, { leaf: K.leaf }, s); QB.flowers(c, 20, 880, () => 4, [K.bloom, '#e0b04a', '#f0e6cc'], 4, 34, 1.1); QB.grass(c, 0, 890, () => 6, 9, cols, 8); void W;
  };
}

/* ---------- the pictures the level asks for ---------- */
// They come and go with the rounds (JK.keep): the painters know them all from the start (vineScout), and paint the next
// round's while this one is still on
const vineKeep = (K, n, w, h, ox, oy, f, later) => JK.keep('vs' + K.id + n, w, h, ox, oy, f, 1, later);
const VPIC = {
  tree: (K, id, l) => vineKeep(K, 'tree' + id, 980, 702, 490, 470, vineTreeArt(K, VINE_TREES[id]), l),
  trunk: (K, n, l) => vineKeep(K, 'trunk' + n, 240, 565, 120, -180, vineTrunkArt(K, n), l),
  root: (K, l) => vineKeep(K, 'root', 440, 310, 220, 275, vineRootArt(K), l),
  shade: (K, l) => vineKeep(K, 'shade', 180, 130, 90, 4, vineShadeArt(K), l),
  river: (K, i, l) => vineKeep(K, 'river' + i, 802, 180, 1, 0, vineRiverArt(K, i), l),
  bank: (K, i, l) => vineKeep(K, 'bank' + i, 802, 120, 1, 112, vineBankArt(K, i), l),
  strip: (K, g, l) => vineKeep(K, 'strip' + g, 20, 31.6, 10, 0.8, vineStripArt(K, g), l),
  leaf: (K, i, g, l) => vineKeep(K, 'leaf' + i + g, 36, 28, 4, 14, vineLeafArt(K, i, g), l),
  knot: (K, g, l) => vineKeep(K, 'knot' + g, 76, 50, 38, 29, vineKnotArt(K, g), l),
  tip: (K, g, l) => vineKeep(K, 'tip' + g, 48, 44, 22, 8, vineTipArt(K, g), l),
  stump: (K, l) => vineKeep(K, 'stump', 200, 90, 100, 40, vineStumpArt(K), l),
  hut: (K, l) => vineKeep(K, 'hut', 440, 560, 190, 200, vineHutArt(K), l),
  cliff: (K, l) => vineKeep(K, 'cliff', 960, 240, 56, 26, vineCliffArt(K), l),
  feast: (K, l) => vineKeep(K, 'feast', 1010, 350, 90, 330, vineFeastArt(K), l),
};
const vineHippo = () => artSprite('v17hippo', 240, 90, 112, 62, vineHippoArt, 1.1), vineCoco = () => artSprite('v17coco', 150, 80, 70, 52, vineCocoArt, 1.1), vineCap = () => artSprite('v17cap', 160, 90, 80, 74, vineCapArt, 1.1);
function vineAll(K, later) {
  const P = VPIC; for (const id in VINE_TREES) P.tree(K, id, later); for (const n of [0, 1, 2]) { P.trunk(K, n, later); for (const g of [0, 1]) P.leaf(K, n, g, later); } for (const g of [0, 1]) { P.strip(K, g, later); P.knot(K, g, later); P.tip(K, g, later); P.river(K, g, later); P.bank(K, g, later); } for (const k of ['root', 'shade', 'stump', 'hut', 'cliff', 'feast']) P[k](K, later);
}
function vineScout() { const L = VINE_LOOKS; JK.scout([L.day.scene]); JK.scout(Object.values(L).map(K => K.scene), true); for (const k in L) vineAll(L[k]); vineHippo(); vineCoco(); vineCap(); vfallWing(); vfallTico(0, 0, 0, 1); }

/* ---------- the whole picture ---------- */
// a liana along the points Q ([x, y] from its hold to its end), in pieces that follow each other, with leaves
function vineStrand(Q, K, gold, leafy = 1) {
  const g = gold ? 1 : 0, S = VPIC.strip(K, g), D = [0]; if (S === Quill.none) return; for (let i = 1; i < Q.length; i++) D.push(D[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const L = D[D.length - 1], n = Math.max(1, Math.round(L / 30)); let k = 1;
  const at = d => { while (k < Q.length - 1 && D[k] < d) k++; while (k > 1 && D[k - 1] > d) k--; const u = clamp((d - D[k - 1]) / (D[k] - D[k - 1] || 1), 0, 1); return [Q[k - 1][0] + (Q[k][0] - Q[k - 1][0]) * u, Q[k - 1][1] + (Q[k][1] - Q[k - 1][1]) * u]; };
  let a = at(0); for (let i = 0; i < n; i++) { const b = at((i + 1) / n * L), r = Math.atan2(b[1] - a[1], b[0] - a[0]); ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(r - Math.PI / 2); ctx.scale(1, Math.hypot(b[0] - a[0], b[1] - a[1]) / 30); blitSprite(S, 0, 0); ctx.restore(); a = b; }
  if (leafy) for (let i = 0; i < Math.floor(L / 38); i++) { const d = 24 + i * 38, p = at(d), q = at(Math.min(L, d + 6)), r = Math.atan2(q[1] - p[1], q[0] - p[0]), s = i & 1 ? 1 : -1; ctx.save(); ctx.translate(p[0] - Math.sin(r) * s * -5, p[1] + Math.cos(r) * s * -5); ctx.rotate(r - s * 0.85); blitSprite(VPIC.leaf(K, i % 3, g), 0, 0); ctx.restore(); }
}
const vineBow = (x0, y0, mx, my, x1, y1, n = 9) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, a = 1 - u; return [a * a * x0 + 2 * a * u * mx + u * u * x1, a * a * y0 + 2 * a * u * my + u * u * y1]; });
// a vine from its bough to the hand, then a loose tail
function vineRope(v, K, gx, gy, tail, wob, tip = true, via = null) { // via: the hands of somebody higher up on it
  const [hx, hy] = via || [gx, gy], Q = vineBow(v.x, v.y - 2, (v.x + hx) / 2 - wob, (v.y + hy) / 2 + Math.abs(wob) * 0.2, hx, hy); if (via) Q.push([gx, gy]); if (tail) Q.push(...vineBow(gx, gy, ...tail, 5).slice(1)); vineStrand(Q, K, v.gold); const [a, b] = Q.slice(-2); if (tip) { ctx.save(); ctx.translate(b[0], b[1]); ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2); blitSprite(VPIC.tip(K, v.gold ? 1 : 0), 0, 0); ctx.restore(); }
}
// rings on the water round what stands or swims in it
function vineRing(x, y, w, K, t, k = 1) {
  const L = []; for (let j = 0; j < 3; j++) { const r = w * (1 + j * 0.2 + 0.07 * Math.sin(t * 1.6 + j * 1.8 + x)), h = r * 0.14; for (const [a, b] of j === 0 ? [[0.1, 1.2], [1.35, 3.0]] : j === 1 ? [[0.35, 1.3], [1.7, 2.7]] : [[0.7, 1.5], [1.9, 2.5]]) { const q = []; for (let i = 0; i <= 6; i++) { const f = a + (b - a) * i / 6; q.push(x + Math.cos(f) * r, y + Math.sin(f) * h + j * 2.5); } L.push(q); } }
  Quill.lines(ctx, L, i => (i < 2 ? 3.4 : i < 4 ? 2 : 1.4) * k, K.water.line, { smooth: true, wob: 0, a: 0.4, b: 0.4 });
}
function vineDraw(st) {
  const K = st.look, C0 = st.C, t = G.clock, V = Cam.view(), P = VPIC, see = (x, r) => x > V.x - r && x < V.x + V.w + r, wy = VINE_WATER; if (!C0) return; JK.light(st, K.light); JKept.tick++;
  // what is about to come: this round's trees and its far end, then the next round's pictures
  if (!Quill.scouting) { vineAll(K, true); if (st.t > 6 && G.match.phase === 'live') { const nx = VINE_LOOKS[VINE_TWISTS[st.order[Math.min(st.n, 4)]].look]; if (nx !== K) vineAll(nx, true); } }
  // the river and its far bank
  if (V.y + V.h > wy - 120) { for (let i = Math.floor(V.x / 800); i * 800 < V.x + V.w; i++) { blitSprite(P.river(K, i & 1), i * 800, wy); blitSprite(P.bank(K, i >> 1 & 1), i * 800, wy); } const L = []; for (let i = 0; i < 26; i++) { const q = (i * 0.618) % 1, yy = wy + 8 + q * q * 140, x = V.x - 60 + ((i * 131 + t * (12 + 26 * q)) % (V.w + 120)), l = 18 + q * 40; L.push([x - l, yy, x, yy + Math.sin(t * 2 + i) * 2, x + l, yy]); } Quill.lines(ctx, L, 1.9, rgbaOf(hexOf(K.water.line), 0.6), { smooth: true, wob: 0, seed: 5, each: true }); }
  // the trees
  for (const q of C0.trees) if (see(q.x, 495)) {
    if (V.y + V.h > wy) blitSprite(P.shade(K), q.x, wy + 26); ctx.save(); ctx.beginPath(); ctx.rect(q.x - 130, q.y + 170, 260, wy + 14 - q.y - 170); ctx.clip(); blitSprite(P.trunk(K, q.v || 0), q.x, q.y); ctx.restore(); blitSprite(P.tree(K, q.id), q.x, q.y);
    if (V.y + V.h > wy - 260) { blitSprite(P.root(K), q.x, wy); vineRing(q.x, wy + 26, 150, K, t); }
  }
  if (see(200, 330)) { blitSprite(P.hut(K), 170, 600); Lumen.lamp(92, 546, 130, '#ffe08a', 0.45); vineRing(334, wy - 24, 22, K, t, 0.8); }
  // the far side, and who came to watch
  const g = C0.goal; if (see(g.x + 420, 560)) {
    blitSprite(P.cliff(K), g.x, g.y); vineRing(g.x + 60, g.y + 208, 110, K, t); blitSprite(P.feast(K), g.x, g.y); for (let i = 0; i < 9; i++) { const r = i % 3, x = g.x + 552 + r * 40 + Math.floor(i / 3) * 66, y = g.y - 44 - r * 44 - (st.won ? Math.abs(Math.sin(t * 7 + i)) * 16 : 0); JK.monkey(x, y, 1.2, t + i, { flip: 1, arm: st.won ? 0.6 + 0.4 * Math.sin(t * 9 + i) : 0 }); }
    if (st.drumT > 0) { const u = 1 - st.drumT, L = []; for (let i = 0; i < 9; i++) { const a = -0.2 - i * 0.34, r0 = 62 + u * 50, r1 = r0 + 26 * st.drumT; L.push([g.drum + 20 + Math.cos(a) * r0, g.y - 92 + Math.sin(a) * r0 * 0.8, g.drum + 20 + Math.cos(a) * r1, g.y - 92 + Math.sin(a) * r1 * 0.8]); } Quill.lines(ctx, L, 4.5, `rgba(255,244,206,${st.drumT})`, { wob: 0 }); } Lumen.lamp(g.drum + 20, g.y - 120, 210, '#ffe08a', 0.4);
  }
  // who bounces them up again
  for (const b of C0.B) if (see(b.x, 130)) { const s = Math.sin(b.sq * 9) * b.sq * 0.3; if (b.kind === 'shroom') { blitSprite(P.stump(K), b.x, b.y + 58); vineRing(b.x, b.y + 98, 74, K, t); ctx.save(); ctx.translate(b.x, b.y + 58); ctx.scale(1 + s * 0.5, 1 - s); blitSprite(vineCap(), 0, 0); ctx.restore(); } else { const y = b.y + 46 + Math.sin(t * 1.4 + b.id) * 2; ctx.save(); ctx.translate(b.x, y); ctx.scale(1 + s * 0.3, 1 - s * 0.8); blitSprite(vineHippo(), 0, 0); ctx.restore(); vineRing(b.x + 6, wy + 16, 122, K, t); } }
  for (const q of st.q) if (q.mode === 'wet' || q.toss && q.t < 0.3 && !q.toss.v.high) { const y = wy + 12 - Math.min(1, q.t * 3) * (q.mode === 'wet' ? 10 : 14); if (q.mode === 'wet') vineRider(st, q, K, t); blitSprite(vineCoco(), q.wx, y); vineRing(q.wx, wy + 14, 62, K, t); }
  // lianas slung from bough to bough for the monkeys
  for (const m of C0.M) if (see(m.x, 330)) { const x0 = m.a.x + 90, y0 = m.a.y - 26, x1 = m.b.x - 90, y1 = m.b.y - 26, top = m.y - 126; vineStrand(vineBow(x0, y0, m.x, 2 * top - (y0 + y1) / 2, x1, y1, 12), K, 0, 0); blitSprite(P.knot(K, 0), x0, y0 + 6); blitSprite(P.knot(K, 0), x1, y1 + 6); }
  // the vines that hang free (one that broke is a stump, then grows again)
  for (const v of C0.V) if (see(v.x, 440)) {
    const L = v.len * v.grow, rid = st.q.some(q => q.v === v), gx = v.x + Math.sin(v.a) * L * 0.72, gy = v.y + Math.cos(v.a) * L * 0.72, ex = v.x + Math.sin(v.a - v.w * 0.05) * L, ey = v.y + Math.cos(v.a - v.w * 0.05) * L; if (v.cut > 0) vineRope(v, K, v.x + 3, v.y + 34, null, 0, false); else if (!rid) vineRope(v, K, gx, gy, [(gx + ex) / 2 + v.w * 4, (gy + ey) / 2, ex, ey], v.w * 7); if (!rid) blitSprite(P.knot(K, v.gold ? 1 : 0), v.x, v.y);
    if (K.id === 'night') { Lumen.lamp(v.x, v.y + v.len * 0.6, 120, '#e6e08a', 0.5); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const a = t * (1 + i * 0.2) + i * 1.3 + v.sd; ctx.fillStyle = `rgba(240,232,140,${0.5 + 0.4 * Math.sin(t * 3 + i)})`; circle(v.x + Math.sin(v.a) * v.len * 0.6 + Math.cos(a) * 22, v.y + v.len * (0.35 + i * 0.13) + Math.sin(a * 1.3) * 12, 2.2); ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; } if (v.gold) Lumen.lamp(v.x, v.y + 260, 200, '#ffd873', 0.6);
  }
  for (const n of C0.N) if (!n.off && see(n.x, 30)) { ctx.save(); ctx.translate(n.x, n.y + Math.sin(t * 3 + n.x) * 3); ctx.rotate(Math.sin(t * 2 + n.x) * 0.2); ctx.scale(1.35, 1.35); PICKUP_ART.banana(ctx, t); ctx.restore(); }
  // the monkeys, by the tail from their liana
  for (const m of C0.M) if (see(m.x, 110)) { const top = m.y - 126, py = m.y - 88, f = m.who >= 0 ? m.f || 0 : Math.sin(t * 1.7 + m.sd) * 0.12; vineStrand([[m.x, top], [m.x, (top + py) / 2], [m.x, py + 12]], K, 0, 0); blitSprite(P.knot(K, 0), m.x, top + 4); blitSprite(P.tip(K, 0), m.x, py + 12); ctx.save(); ctx.translate(m.x, py); ctx.rotate(-f); JK.monkey(0, 0, 1.9, t + m.sd, { hang: 1, arm: m.who >= 0 ? 1 : 0.4 + 0.3 * Math.sin(t * 2.2 + m.sd) }); ctx.restore(); }
  // where somebody went in
  for (const q of st.sp) { const u = (st.t - q.t) / 0.8; if (u < 1) QWater.splash(q.x, wy + 12, 44 * q.k * (0.7 + u * 0.9), t, Object.assign({ foam: K.water.line }, K.water), { k: 1.3 * (1 - u) }); }
  // the riders, the one in front last
  for (const q of st.q.slice().sort((a, b) => vineShare(st, a) - vineShare(st, b) || a.z - b.z)) if (q.mode !== 'wet') vineRider(st, q, K, t);
  // gusts: long strokes, and leaves that go with them
  if (st.wind) { const d = Math.sign(st.wind), a = Math.min(1, Math.abs(st.wind) / 260), L = [], xx = (i, v) => { const h = hash(i, 17); return V.x + (((h % 2000) + t * d * v) % (V.w + 400) + V.w + 400) % (V.w + 400) - 200; }; for (let i = 0; i < 24; i++) { const x = xx(i, 1500), y = V.y + (hash(i, 17) >> 9) % Math.round(V.h); L.push([x, y, x - d * 60, y - 10, x - d * 150, y + 6]); } Quill.lines(ctx, L, 2.6, `rgba(236,244,240,${0.5 * a})`, { smooth: true, wob: 0, a: 0.4, b: 0.6, each: true }); for (let i = 0; i < 9; i++) { ctx.save(); ctx.globalAlpha = a; ctx.translate(xx(i + 40, 900), V.y + (hash(i + 40, 17) >> 9) % Math.round(V.h)); ctx.rotate(t * 6 + i); blitSprite(P.leaf(K, i % 3, 0), -10, 0); ctx.restore(); } }
}
function vineRider(st, q, K, t) {
  const p = G.players[q.k], S = VINE.S, v = q.v, live = G.match.phase === 'live', you = !(cpuSolo() && cpuOn(q.k)); let rot = 0, pose = null, x = q.x, y = q.y, mood = null;
  const o = st.q[1 - q.k], sh = vineShare(st, q), one = !!sh, up = q.up, lean = q.mode === 'swing' ? q.a : 0; if (up > 0.5 && q.mode !== 'wet') { x -= Math.sin(lean) * up; y -= Math.cos(lean) * up; } // (two on one vine: one above the other, and one rope runs through the hands of both)
  // how fast: three strokes behind them
  if (q.trail.length > 4) { const L = [], T1 = q.trail; for (const d of [-13, 0, 12]) { const Q = []; for (let i = d ? 3 : 0; i < T1.length; i += 3) Q.push(T1[i][0], T1[i][1] + d); if (Q.length > 4) L.push(Q); } Quill.lines(ctx, L, i => (i === 1 ? 6 : 3), q.shine > 0 ? 'rgba(255,214,110,0.8)' : 'rgba(255,248,226,0.62)', { smooth: true, wob: 0, a: 0.9, b: 0.1 }); }
  if (q.mode === 'swing') {
    const crack = st.tw.snap && !v.gold && v.i ? Math.max(q.load, o.mode === 'swing' && o.v === v ? o.load : 0) / st.tw.snap : 0, j = crack > 0.45 ? Math.sin(t * 60) * 2 * crack : 0, lag = -q.w * 0.09, tl = Math.max(26, v.len - q.r + 20); if (!(one && sh > 0)) vineRope(v, K, x + j, y, [x + Math.sin(q.a + lag) * tl * 0.5, y + Math.cos(q.a + lag) * tl * 0.5, x + Math.sin(q.a + lag * 2.4) * tl, y + Math.cos(q.a + lag * 2.4) * tl], q.w * 8, true, one ? [o.x - Math.sin(o.a) * o.up, o.y - Math.cos(o.a) * o.up] : null); blitSprite(VPIC.knot(K, v.gold ? 1 : 0), v.x, v.y);
    if (crack > 0.3) { const L = []; for (let i = 0; i < 5; i++) { const a = 0.4 + i * 1.3; L.push([v.x, v.y + 13, v.x + Math.cos(a) * 16 * crack, v.y + 13 + Math.sin(a) * 14 * crack]); } Quill.lines(ctx, L, 2.6, '#f4dcaa', { wob: 0.4 }); HUD.meter(x, y - 26, 46, 1 - crack, crack > 0.7 ? '#d9534a' : '#e0a045'); }
    rot = -q.a + q.w * 0.05; pose = 'hang'; mood = q.w > 2.6 ? 'happy' : crack > 0.6 ? 'scared' : null;
    // where letting go now would take them
    if (live && you && q.w > 0.3) { const dots = [], u = vineOff(q, q.gold), r = vineSim(st.C, { x: q.x, y: q.y, vx: u.vx, vy: u.vy, leaf: 0 }, v, {}, st.wind, 1.5, dots), good = r.what === 'vine' && r.v.x > v.x || r.what === 'goal' || r.what === 'monkey'; dots.forEach((d, i) => { if (!i) return; ctx.globalAlpha = (good ? 0.95 : 0.5) * (1 - i / dots.length * 0.6); if (good) { ctx.fillStyle = '#3a2412'; circle(d[0], d[1] + 12, 5.2); ctx.fill(); } ctx.fillStyle = good ? '#ffe08a' : '#fffaf0'; circle(d[0], d[1] + 12, good ? 3.8 : 3); ctx.fill(); }); ctx.globalAlpha = 1; if (good && r.what === 'vine') { const R1 = 17 + Math.sin(t * 12) * 2, q1 = []; for (let i = 0; i <= 12; i++) q1.push(r.x + Math.cos(i * 0.5236) * R1, r.y + Math.sin(i * 0.5236) * R1); Quill.lines(ctx, [q1], 5.6, '#3a2412', { smooth: true, wob: 0, a: 0, b: 0 }); Quill.lines(ctx, [q1], 3.2, '#ffe08a', { smooth: true, wob: 0, a: 0, b: 0 }); } }
    if (q.nope > 0) { ctx.save(); text('On the way up!', x, y - 34, 16, '#fff6e2', 'center'); ctx.restore(); }
  } else if (q.mode === 'fly') { rot = q.spin ? q.spin * Math.sign(q.vx) : clamp(q.vx / 1200, -0.5, 0.5) + clamp(q.vy / 1800, -0.3, 0.4); mood = Math.hypot(q.vx, q.vy) > 700 ? 'happy' : q.vy > 420 ? 'scared' : null; pose = q.gl ? 'hang' : q.vy < 0 ? 'cheer' : null; }
  else if (q.mode === 'monkey') { rot = -(q.m.f || 0); mood = 'wow'; pose = 'hang'; } else if (q.mode === 'wet') mood = 'wow'; else if (q.mode === 'taxi') { pose = 'hang'; mood = 'happy'; } else { mood = 'happy'; pose = q.drum ? 'cheer' : null; }
  if (q.shine > 0 || q.gold) Lumen.lamp(x, y + 20, 90, '#ffd66e', 0.7); if (q.gold) { const L = []; for (let i = 0; i < 8; i++) { const a = i * 0.785 + t * 0.8, r = 42 + 4 * Math.sin(t * 6 + i * 2); L.push([x + Math.cos(a) * r, y + 22 + Math.sin(a) * r, x + Math.cos(a) * (r + 9), y + 22 + Math.sin(a) * (r + 9)]); } Quill.lines(ctx, L, 3, '#ffdf86', { wob: 0 }); }
  if (q.mode === 'taxi') vfallTico(x, y - 24, t, 1, 1.5);
  if (q.gl) { ctx.save(); ctx.translate(x, y); ctx.rotate(clamp(q.vx / 1500, -0.3, 0.3)); blitSprite(vfallWing(), 0, 6); ctx.restore(); }
  if (K.id === 'night') Lumen.lamp(x, y + 24, 170, '#ffe6b0', 0.8);
  // the body hangs under its hands
  const b = Object.assign({}, p, { alive: true, x: -11, y: -26, vx: q.mode === 'land' && !q.drum ? 200 : q.vx * 0.2, vy: q.vy * 0.3, face: q.vx < -60 && q.mode !== 'swing' ? -1 : 1, pose, mood, grounded: q.mode === 'land', tileGround: false, stun: 0, sx: 1 - q.sq * 0.14, sy: 1 + q.sq * 0.18 }); ctx.save(); if (q.mode === 'wet') { ctx.beginPath(); ctx.rect(x - 60, y - 200, 120, VINE_WATER + 10 - y + 200); ctx.clip(); } ctx.translate(x, y + (q.spin ? 18 : 0)); ctx.rotate(rot); ctx.translate(0, q.spin ? 18 : 40); ctx.scale(S, S); drawPlayer(b); ctx.restore();
}
