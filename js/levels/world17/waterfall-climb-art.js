/* Pip & Bo - 17-3 Waterfall Climb: its pictures, drawn by hand (Dec 2026).

   What there is to see, from the back to the front:
     vfallRock('back')   the wet wall behind the falls, and above it the back wall of the cave and of the chimney
     vfallFalls()        the great fall: it comes out of the cave's mouth and breaks on three belts of rock on its way down
     vfallRock('front')  the cliff the climbers are on (a pillar with the gorge beside it), the mountain round the cave, the summit
     vfallDraw()         ledges, creepers, the wheel, the trees of the monkeys, Old Croak, the gong, the heroes
     vfallFront()        spray, the surge, the plunge pool
   The rock is painted in pieces of VFR px that join (js/quill-rock.js) and come and go with the climb (JK.keep). Everything
   grows out of the rock, hangs from a root in it or stands on a ledge of it. */
'use strict';

/* ---------- the rock ---------- */
const VFR = 420;
// how far the pillar reaches to the left, and the far side to the right: beyond that is the open gorge
const VFALL_OL = [[0, 6], [700, 34], [1500, 10], [2300, 30], [2900, 6], [3250, -90], [3500, -700], [9000, -700]], VFALL_OR = [[0, 1420], [1200, 1372], [2300, 1400], [2900, 1424], [3250, 1540], [3500, 2200], [9000, 2200]];
const vfallOL = h => vfallMix(h, VFALL_OL) + Math.sin(h * 0.017 + 4) * 8 + Math.sin(h * 0.049) * 5, vfallOR = h => vfallMix(h, VFALL_OR) + Math.sin(h * 0.02 + 2) * 9 + Math.sin(h * 0.053 + 1) * 5;
// the light on it by height: [height, on the cliff, on the wall behind]
const VFALL_TINT = [[0, '#e6eccb', '#8aa79f'], [900, '#f2ecc6', '#90aca2'], [1300, '#fff0c4', '#96b0a2'], [2050, '#fdeec8', '#94aea4'], [2500, '#e4ebd0', '#8ba89f'], [3300, '#b4c8bc', '#7a9c9a'], [3560, '#4a686c', '#7fa8a2'], [4600, '#3d5a62', '#7aa4a4'], [4900, '#374f5c', '#6c969e'], [6300, '#3a4f5e', '#6688a0'], [6750, '#8d7f76', '#7c8088'], [7150, '#d6b48c', '#a08c80'], [7400, '#f0cfa0', '#b09a88']];
function vfallTint(h, k) { let i = 1; while (i < VFALL_TINT.length - 1 && VFALL_TINT[i][0] < h) i++; const a = VFALL_TINT[i - 1], b = VFALL_TINT[i]; return hexOf(qMix(a[k], b[k], clamp((h - a[0]) / (b[0] - a[0]), 0, 1))); }
// belts of rock across the great fall: [x, height of its top, w, h]; the first one is the big one the climbers swing to
const VFALL_BELTS = [[774, 2706, 172, 350], [598, 2130, 176, 120], [792, 2085, 150, 96], [940, 2150, 122, 130], [664, 1470, 190, 124], [872, 1430, 196, 140], [580, 800, 134, 104], [764, 762, 170, 126], [938, 812, 130, 110]];
// springs: a crack in the rock, the water, a basin of stone it falls in. [x, from, to, w, on which wall]
const VFALL_SPRINGS = [[62, 1735, 1250, 20, 'front'], [1190, 2960, 2260, 26, 'front'], [1300, 1980, 1180, 20, 'front'], [764, 6420, 5560, 15, 'back'], [345, 5010, 4720, 13, 'back']];
// windows in the cave's back wall, the day behind falling water: [x, height of the middle, w, h]
const VFALL_WINDOWS = [[540, 3985, 170, 330], [1255, 4160, 150, 270], [560, 5560, 96, 190], [575, 6320, 70, 150]];

// their outline: worn round by the water, flat below where the sill is
const VFALL_WPTS = VFALL_WINDOWS.map(([x, h, w, l], i) => { const R = Brush.rng(i + 70), A = [], y = VFALL.H - h; for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, q = 1 + R(-0.06, 0.06), sl = Math.sin(a) > 0.8; A.push([x + Math.cos(a) * w * (sl ? 0.72 : 0.5) * q, sl ? y + l * (0.45 + R(-0.008, 0.008)) : y + Math.sin(a) * l * 0.5 * q]); } return A; });
// a round line through the middles of the sides (g: a path or the page), k and m: how much wider and higher
const vfallWorn = (g, [x, h, w], A, k = 1, m = 1) => { const y = VFALL.H - h, B = A.map(q => [x + (q[0] - x) * k - (k - 1) * w * 0.14, y + (q[1] - y) * m]), n = B.length, mid = i => [(B[i % n][0] + B[(i + 1) % n][0]) / 2, (B[i % n][1] + B[(i + 1) % n][1]) / 2]; g.moveTo(...mid(n - 1)); for (let i = 0; i < n; i++) g.quadraticCurveTo(...B[i], ...mid(i)); g.closePath(); };
const vfallRnd = (a, b, s) => ((hash(a * 7 + s, b * 13 + s * 3) >>> 0) % 1000) / 1000;
function vfallEdge(f, y0, y1, st = 9) { const L = []; for (let y = y0; y <= y1; y += st) L.push([f(vfallH(y)), y]); return L; }
// an outcrop: blocks that stand out of the wall like steps, flat on top, their feet running back into it. 0, 0 = the middle of its top
function vfallCrop(c, w, h, col, seed = 1, o = {}) {
  c = Quill.raw(c); const R = Brush.rng(seed * 7 + 3), ink = hexOf(Quill.inkOf(col, Quill.air)), t = { col, col2: hexOf(qMix(col, '#3a4640', 0.34)), deep: hexOf(qMix(col, '#141c1e', 0.72)), stone: hexOf(qMix(col, '#e6dcb8', 0.3)) }, n = clamp(Math.round(w / 34), 3, 7), F = [];
  // its foot: the blocks end at different depths, the longest near the middle
  const top = [[-w * 0.5, 0], [-w * 0.24, -5], [w * 0.1, -4], [w * 0.5, 1]], at = i => -w * 0.5 + w * i / n; for (let i = n - 1; i >= 0; i--) { const m = 1 - Math.abs((i + 0.5) / n - 0.54) * (o.even ? 0.5 : 1.25), d = h * clamp(m * R(0.8, 1.05), 0.28, 1); F.push([at(i + 1) + (i < n - 1 ? R(-3, 3) : 0), d - R(0, h * 0.05)], [at(i) + R(-3, 3), d]); }
  const P = Quill.path(g => { g.moveTo(...top[0]); for (const q of top.slice(1)) g.lineTo(...q); for (const q of F) g.lineTo(...q); g.closePath(); }), rc = c;
  // the shade it throws on the wall behind
  c.save(); c.translate(-9 - w * 0.02, 12 + h * 0.03); Quill.fill(c, P, 'rgba(10,18,20,0.34)'); c.translate(3, -5); Quill.fill(c, P, 'rgba(10,18,20,0.3)'); c.restore();
  const s = Quill.cut(c, P); if (s) { const sc = Quill.raw(s), W2 = w / n; for (const _ of QRock.cliff(sc, t, -w * 0.52, -14, w * 0.54, h * 1.04, { B: clamp(h * 0.4, 40, 92), W: clamp(W2 * 1.1, 24, 50), seed: seed + 11, tuft: o.tuft === undefined ? ['#33502f', '#4f7a3f', '#86a052'] : o.tuft, tufts: 0.4 }));
    // each block looks its own way; under the lip of its top and on the left it is dark
    for (let i = 0; i < n; i++) { const q = R(); sc.fillStyle = q < 0.45 ? 'rgba(16,24,28,0.26)' : 'rgba(255,240,206,0.12)'; sc.fillRect(at(i), 4, W2, h * 1.1); } sc.fillStyle = 'rgba(14,22,26,0.34)'; sc.beginPath(); sc.moveTo(-w * 0.52, 0); sc.lineTo(-w * 0.4, 0); sc.lineTo(-w * 0.34, h); sc.lineTo(-w * 0.52, h); sc.fill(); const g = sc.createLinearGradient(0, h * 0.2, 0, h); g.addColorStop(0, 'rgba(14,24,28,0)'); g.addColorStop(1, `rgba(14,24,28,${o.dim || 0.6})`); sc.fillStyle = g; sc.fillRect(-w, 0, w * 2, h * 1.2); Quill.glue(s); }
  Quill.ink(c, P, 2.1, ink, { seed, wob: 0.8 }); Quill.lines(rc, F.reduce((L, q, i) => (i % 2 || i === 0 ? L : [...L, [q[0], q[1], q[0] + R(-2, 2), 8]]), []), 1.5, rgbaOf(ink, 0.7), { wob: 0.6, seed: seed + 4 }); Quill.lines(rc, [top.flatMap(q => [q[0] * 0.98, q[1] + 2.6])], 2, rgbaOf(hexOf(qMix(col, '#fff6dc', 0.62)), 0.85), { wob: 0.5, seed });
}
// a mossy fringe along x0..x1 at y: small leaves and blades that hang over the edge
function vfallMoss(c, x0, x1, y, cols, seed = 1, len = 11) {
  c = Quill.raw(c); const R = Brush.rng(seed + 41); for (const [i, m] of [[0, 1.25], [1, 1], [2, 0.7]]) { c.fillStyle = cols[i]; c.beginPath(); for (let x = x0; x < x1; x += R(1.5, 3.4) * (1 + i * 0.5)) { const l = len * m * R(0.5, 1.3), dn = i === 0 ? R() < 0.7 : R() < 0.25; QB.leafTo(c, x, (typeof y === 'function' ? y(x) : y) + (dn ? 0 : 2), l, dn ? R(0.9, 2.2) : -1.57 + R(-0.9, 0.9), 0.32); } c.fill(); }
}
// one piece of the wall, its top left corner at X0, Y0 of the level. kind: front, back
function vfallRockArt(kind, X0, Y0, N) {
  return c0 => {
    const rc = Quill.raw(c0), back = kind === 'back', hA = vfallH(Y0), hB = vfallH(Y0 + N), top = vfallY(7300), M = 34, c = rc; rc.save(); rc.translate(-X0, -Y0); rc.lineJoin = 'round';
    // its outlines
    const E = {}, shape = back ? [[() => 200, h => (h < 3500 ? 1150 : 1520)]] : [[h => vfallOL(h), h => vfallL(h)], [h => vfallR(h), h => vfallOR(h)]], P = shape.map(([a, b]) => { const A = vfallEdge(a, Math.max(top, Y0 - M), Y0 + N + M), B = vfallEdge(b, Math.max(top, Y0 - M), Y0 + N + M); return [A, B]; }), path = g => { for (const [A, B] of P) { if (!A.length) continue; A.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); for (let i = B.length - 1; i >= 0; i--) g.lineTo(...B[i]); g.closePath(); } };
    const t = back ? { col: '#8b9590', col2: '#6d7a78', deep: '#1f2c30', stone: '#a5aca2' } : { col: '#a89f86', col2: '#857e69', deep: '#34302c', stone: '#c2b795' }, o = back ? { B: 168, W: 86, seed: 21, lichen: false } : { B: 104, W: 60, seed: 8, tuft: ['#3d5a34', '#658542', '#9cb058'], tufts: 0.5 };
    for (const _ of QRock.cliff(rc, t, X0 - 2, Y0 - 2, X0 + N + 2, Y0 + N + 2, o));
    // slow light and shade over the whole wall
    const cell = (sx, sy, f) => { for (let j = Math.floor((Y0 - 160) / sy); j <= Math.ceil((Y0 + N + 160) / sy); j++) for (let i = Math.floor((X0 - 200) / sx); i <= Math.ceil((X0 + N + 200) / sx); i++) f(i, j); };
    cell(260, 230, (i, j) => { const q = vfallRnd(i, j, 41), x = i * 260 + vfallRnd(i, j, 42) * 200, y = j * 230 + vfallRnd(i, j, 43) * 180, r = 120 + q * 120, dk = q < 0.6, g = rc.createRadialGradient(x, y, 5, x, y, r); g.addColorStop(0, dk ? `rgba(18,26,32,${back ? 0.34 : 0.3})` : 'rgba(255,240,196,0.24)'); g.addColorStop(1, dk ? 'rgba(18,26,32,0)' : 'rgba(255,240,196,0)'); rc.fillStyle = g; rc.fillRect(x - r, y - r, r * 2, r * 2); });
    // wet: dark runs down the stone, a thread of light in each
    const wet = back ? 0.55 : 0.2, run = [], lit = []; cell(back ? 64 : 120, 190, (i, j) => { if (vfallRnd(i, j, 44) > wet) return; const sx = back ? 64 : 120, x = i * sx + vfallRnd(i, j, 45) * sx * 0.8, y = j * 190 + vfallRnd(i, j, 46) * 120, l = 60 + vfallRnd(i, j, 47) * 130, w = 7 + vfallRnd(i, j, 48) * 20, g = rc.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, 'rgba(20,30,34,0.4)'); g.addColorStop(1, 'rgba(20,30,34,0)'); rc.fillStyle = g; rc.beginPath(); rc.moveTo(x - w * 0.3, y); rc.quadraticCurveTo(x, y - 5, x + w * 0.3, y); rc.lineTo(x + w * 0.5, y + l); rc.lineTo(x - w * 0.5, y + l); rc.fill(); lit.push([x + w * 0.1, y + 6, x + w * 0.16, y + l * 0.5, x + w * 0.06, y + l * 0.9]); run.push([x - w * 0.34, y + 2, x - w * 0.4, y + l * 0.6]); });
    Quill.lines(rc, lit, 1.5, 'rgba(236,244,232,0.42)', { a: 0.2, b: 0.8, wob: 0.6, seed: 5, each: true });
    if (back) vfallBelts(rc, X0, Y0, N); else vfallCarved(rc, X0, Y0, N);
    // the light of this height
    rc.globalCompositeOperation = 'multiply'; const g = rc.createLinearGradient(0, Y0, 0, Y0 + N); for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, vfallTint(vfallH(Y0 + N * i / 6), back ? 2 : 1)); rc.fillStyle = g; rc.fillRect(X0 - 2, Y0 - 2, N + 4, N + 4); rc.globalCompositeOperation = 'source-over';
    if (back) vfallBackArt(c, rc, X0, Y0, N); else vfallFrontArt(c, rc, X0, Y0, N, P, top, cell);
    // cut to its shape
    rc.globalCompositeOperation = 'destination-in'; rc.fillStyle = '#000'; rc.beginPath(); path(rc); rc.fill(); rc.globalCompositeOperation = 'source-over';
    if (!back) vfallRimArt(c, rc, X0, Y0, N, P, top); rc.restore();
  };
}
const vfallIn = (x, y, r, X0, Y0, N) => x + r > X0 && x - r < X0 + N && y + r > Y0 && y - r < Y0 + N;
// on the face of the cliff: what grows there, carvings, the hole of a spring
function vfallFrontArt(c, rc, X0, Y0, N, P, top, cell) {
  // it turns away into shade on its left side, and shines where the spray keeps it wet
  const band = (f, h0, h1, w, col, a) => { const y0 = Math.max(top, vfallY(h1), Y0 - 200), y1 = Math.min(vfallY(h0), Y0 + N + 200); if (y1 - y0 < 9) return; const E = vfallEdge(f, y0, y1); rc.lineCap = 'round'; for (const [m, z] of [[1, 0.3], [0.62, 0.34], [0.3, 0.4]]) { rc.strokeStyle = rgbaOf(col, a * z); rc.lineWidth = w * m * 2; rc.beginPath(); for (const [x, y] of E) rc.lineTo(x, y); rc.stroke(); } };
  band(vfallOL, 0, 3300, 120, '#1c2026', 0.9); band(vfallL, 0, 3470, 36, '#22343a', 0.75); band(vfallR, 0, 3470, 60, '#1c2026', 0.9); band(vfallOR, 0, 3300, 90, '#1c2026', 0.7); band(vfallL, 3510, 6700, 90, '#0c161c', 1.1); band(vfallR, 3510, 6700, 90, '#0c161c', 1.1); band(vfallL, 6720, 7300, 40, '#22282c', 0.7); band(vfallR, 6720, 7300, 60, '#1c2026', 0.8);
  const h0 = vfallH(Y0 + N / 2), cave = h => h > 3480 && h < 6720, G = h => (cave(h) ? ['#1f3c38', '#2f5c50', '#4c8068'] : h > 1000 && h < 2250 ? ['#46592c', '#728438', '#aab25a'] : ['#33542f', '#55803c', '#92ac54']);
  cell(150, 128, (i, j) => {
    const q = vfallRnd(i, j, 50), x = i * 150 + vfallRnd(i, j, 51) * 120, y = j * 128 + vfallRnd(i, j, 52) * 96, h = vfallH(y), cols = G(h), s = (i * 31 + j * 17) & 255; if (h > 7285 || !vfallIn(x, y, 150, X0, Y0, N)) return; const dark = cave(h), k2 = dark ? 0.8 : 1;
    if (q < 0.2) { // a crack with ferns in it
      rc.fillStyle = 'rgba(14,20,22,0.6)'; rc.beginPath(); rc.moveTo(x - 26, y + 2); rc.quadraticCurveTo(x, y - 7, x + 30, y - 1); rc.quadraticCurveTo(x + 4, y + 9, x - 26, y + 2); rc.fill(); vfallMoss(c, x - 28, x + 30, y + 3, cols, s, 9); QB.fern(c, x - 8, y + 2, 34 * k2, { leaf: cols[1] }, s); QB.fern(c, x + 13, y + 1, 26 * k2, { leaf: cols[1] }, s + 1);
    } else if (q < 0.3 && !dark) { vfallMoss(c, x - 18, x + 18, y + 2, cols, s, 9); JK.bromel(c, x, y, 25, s, cols[1], ['#b8482f', '#c9743a', '#a83f4c'][s % 3]); }
    else if (q < 0.46) { // creepers that trail from a crack
      rc.fillStyle = 'rgba(14,20,22,0.55)'; rc.beginPath(); rc.ellipse(x, y, 20, 4, 0.06, 0, 6.3); rc.fill(); for (let n = 0; n < 3; n++) JK.vine(c, x - 13 + n * 12, y, x - 16 + n * 15, y + (50 + vfallRnd(i, j, 53 + n) * 90) * k2, 0, s + n, cols[1]); vfallMoss(c, x - 20, x + 20, y + 1, cols, s, 9);
    } else if (q < 0.55) vfallMoss(c, x - 40, x + 36, X => y + Math.sin(X * 0.09) * 4, cols, s, 10);
    else if (q < 0.61 && dark) { for (const [d, z] of [[-9, 13], [2, 19], [11, 11]]) QB.mushroom(c, x + d, y + 2, z, { cap: '#5fb8a6', stalk: '#c2cfc0' }, s + d); vfallMoss(c, x - 18, x + 20, y + 3, cols, s, 7); }
  });
  for (const s of VFALL_SPRINGS) if (s[4] === 'front') vfallSpringArt(c, rc, s, X0, Y0, N);
}
// old carvings, each in a niche of its own with a sill of stone
function vfallCarved(c, X0, Y0, N) {
  for (const [x, hh, w, sd] of [[248, 715, 122, 1], [1236, 2740, 140, 2], [1216, 1540, 124, 3], [1300, 6960, 128, 5], [196, 6980, 124, 0]]) {
    const y = vfallY(hh); if (!vfallIn(x, y - w * 0.6, w * 1.1, X0, Y0, N)) continue; const R = Brush.rng(sd + 60); c.save(); c.translate(x, y); const P = Quill.path(g => { g.moveTo(-w * 0.82, w * 0.06); g.lineTo(-w * 0.8, -w * 0.96); g.lineTo(-w * 0.62, -w * 1.3); g.lineTo(-w * 0.2, -w * 1.5); g.lineTo(w * 0.24, -w * 1.52); g.lineTo(w * 0.66, -w * 1.28); g.lineTo(w * 0.8, -w * 0.94); g.lineTo(w * 0.84, w * 0.06); g.closePath(); });
    Quill.fill(c, P, '#4b4740'); Quill.shade(c, P, '#1d1c1c', { gap: 5, a: 0.7, seed: sd, cross: true }); const g = c.createLinearGradient(-w * 0.8, 0, w * 0.9, 0); g.addColorStop(0, 'rgba(14,16,18,0.2)'); g.addColorStop(0.7, 'rgba(14,16,18,0.5)'); g.addColorStop(1, 'rgba(14,16,18,0.75)'); Quill.fill(c, P, g); Quill.ink(c, P, 2.6, '#2a2724', { seed: sd, wob: 1 });
    JK.idolHead(c, w, '#a79e85', { seed: sd, jade: '#5f9a84' }); QB.stones(c, -w * 0.94, 0, w * 1.88, 22, '#b3a98c', sd + 5, { row: 22 }); Quill.lines(c, [[-w * 0.94, 24, w * 0.94, 25]], 3, 'rgba(24,24,24,0.55)', { wob: 0.5 }); vfallMoss(c, -w * 0.94, w * 0.94, 1, ['#3d5a34', '#658542', '#9cb058'], sd, 9); for (let i = 0; i < 3; i++) { const vx = w * R(-0.9, 0.9); JK.vine(c, vx, 14, vx + R(-9, 9), 60 + R(0, 60), 0, sd + i, '#658542'); } c.restore(); // (they hang straight down over the sill)
  }
}
// belts of rock across the falls
function vfallBelts(c, X0, Y0, N) { VFALL_BELTS.forEach(([x, h, w, l], i) => { const y = vfallY(h); if (vfallIn(x, y + l / 2, Math.max(w, l), X0, Y0, N)) { c.save(); c.translate(x, y); vfallCrop(c, w, l, '#a3aca4', i + 3, { even: !i, dim: i ? 0.7 : 0.4 }); vfallMoss(c, -w * 0.5, w * 0.5, -1, ['#2f5a44', '#558a5c', '#94b46c'], i + 30, 9); c.restore(); } }); }
// where a spring comes out, and the basin it has worn for itself
function vfallSpringArt(c, rc, [x, h0, h1, w], X0, Y0, N) {
  const y0 = vfallY(h0), y1 = vfallY(h1), col = hexOf(qMix('#8b9590', vfallTint(h0, 1), 0.5)); if (vfallIn(x, y0, 50, X0, Y0, N)) { rc.fillStyle = '#10191c'; rc.beginPath(); rc.ellipse(x, y0 - 2, w * 0.95, w * 0.62, 0, 0, 6.3); rc.fill(); for (const [d, e, r] of [[-1.05, 0.1, 0.55], [1.05, 0.05, 0.6], [-0.55, -0.55, 0.5], [0.35, -0.66, 0.6], [-0.75, 0.6, 0.45], [0.8, 0.6, 0.45]]) QB.rock(c, x + d * w, y0 + e * w + r * w * 0.5, r * w * 1.1, { mid: col, moss: '#5a7a44' }, Math.round(x + d * 9)); vfallMoss(c, x - w * 1.5, x + w * 1.5, y0 - w * 0.6, ['#2f5434', '#4f7f44', '#86a858'], h0, 9); }
  if (h1 !== 4720 && vfallIn(x, y1, 70, X0, Y0, N)) { c.save(); c.translate(x, y1); vfallCrop(c, w * 3.6, w * 2.2, col, Math.round(x) % 9 + 1, { point: 0.8 }); rc.fillStyle = '#86aeb0'; rc.beginPath(); rc.ellipse(0, -3, w * 1.4, 4, 0, 0, 6.3); rc.fill(); vfallMoss(c, -w * 1.8, -w * 0.9, -2, ['#2f5434', '#4f7f44', '#86a858'], h1, 9); vfallMoss(c, w * 0.9, w * 1.8, -2, ['#2f5434', '#4f7f44', '#86a858'], h1 + 1, 9); c.restore(); }
}
// the pen line round the cliff, light on the edge that looks at the water, leaves that hang over it, the meadow on top
function vfallRimArt(c, rc, X0, Y0, N, P, top) {
  P.forEach(([A, B], k) => {
    if (!A.length) return; const mid = vfallH(Y0 + N / 2), cave = mid > 3500 && mid < 6700, ink = cave ? '#0e1a20' : '#2a2a28', D = E => E.flatMap((q, i) => (i % 2 ? [] : [q[0] + (vfallRnd(Math.round(q[1]), k, 70) - 0.5) * 5, q[1]]));
    const inner = k ? A : B, outer = k ? B : A, d = k ? 1 : -1; Quill.lines(rc, [D(inner)], 2.6, ink, { wob: 0.8, seed: 7 + k, a: 0, b: 0 }); Quill.lines(rc, [D(outer)], 2.2, ink, { wob: 0.8, seed: 9 + k, a: 0, b: 0 });
    Quill.lines(rc, [D(inner).map((v, i) => (i & 1 ? v : v + d * 3.4))], 2, cave ? 'rgba(140,214,204,0.6)' : 'rgba(250,246,220,0.62)', { wob: 0.6, seed: 3 + k, a: 0, b: 0 });
    // tufts, ferns and trailing plants that sit on the edge
    for (let j = Math.floor((Y0 - 140) / 58); j <= (Y0 + N + 60) / 58; j++) { const q = vfallRnd(j, k, 61), y = j * 58 + vfallRnd(j, k, 60) * 30, h = vfallH(y); if (h > 7280 || h < 70 || q > (h > 3480 && h < 6700 ? 0.34 : 0.62)) continue; const x = (k ? vfallR(h) : vfallL(h)) + d * 5, dk = h > 3480 && h < 6700, cols = dk ? ['#1f3c38', '#2f5c50', '#4c8068'] : h > 1000 && h < 2250 ? ['#46592c', '#728438', '#aab25a'] : ['#2f5434', '#4f7f44', '#8cab58'], s = (j * 7 + k) & 255; if (!vfallIn(x, y, 130, X0, Y0, N)) continue; vfallMoss(c, x - 12, x + 12, y + 2, cols, s, 11); if (q < 0.2) QB.fern(c, x, y + 1, dk ? 28 : 38, { leaf: cols[1] }, s); else if (q < 0.32) JK.vine(c, x - d * 6, y, x - d * 9, y + 50 + q * 190, 0, s, cols[1]); else if (q < 0.4 && !dk) JK.bromel(c, x, y, 22, s, cols[1], '#b8482f'); }
  });
  if (vfallH(Y0) > 4480 && vfallH(Y0 + N) < 4800) for (let x = 850; x < 1430; x += 21) { let h = 4530; while (h < 4760 && vfallR(h) > x) h += 4; const y = vfallY(h), q = vfallRnd(x, 2, 7); if (x > 870 && x < 945 || !vfallIn(x, y, 100, X0, Y0, N)) continue; JScene.spike(c, x, y - 11, 28 + q * 70, 8 + q * 8, '#36545c', x & 63); }
  if (Y0 < top + 60 && Y0 + N > top - 90) { const a = X0 - 20, e = X0 + N + 20; for (const [x0, x1] of [[a, Math.min(e, vfallL(7296) + 4)], [Math.max(a, vfallR(7296) - 4), e]]) { if (x1 <= x0) continue; const F = X => top + 3 + Math.sin(X * 0.013) * 3; rc.fillStyle = '#5a4a34'; rc.beginPath(); rc.moveTo(x0, F(x0)); for (let X = x0; X <= x1; X += 10) rc.lineTo(X, F(X)); for (let X = x1; X >= x0; X -= 10) rc.lineTo(X, F(X) + 14 + 7 * vfallRnd(Math.round(X / 10), 3, 5)); rc.fill(); QB.grass(c, Math.floor(x0 / 60) * 60, x1, X => F(X) + 5, 15, ['#5a6a34', '#8a9444', '#c3b45c'], 5); QB.flowers(c, Math.floor(x0 / 60) * 60, x1, X => F(X) + 3, ['#c9583c', '#e0b04a', '#efe6d0'], Math.floor(x0 / 60) + 9, 40, 0.8); } }
}
// on the wall behind: belts of rock in the falls; in the cave its windows, paintings, dripstone and glowing things
function vfallBackArt(c, rc, X0, Y0, N) {
  const h1 = vfallH(Y0); if (h1 < 3470) return; const ink = '#17282c';
  // windows the river has worn: the day outside, the forest far below, their sill green
  VFALL_WINDOWS.forEach(([x, h, w, l], i) => {
    const y = vfallY(h); if (!vfallIn(x, y, l * 0.7, X0, Y0, N)) return; const R = Brush.rng(i + 90), A = VFALL_WPTS[i], P = Quill.path(g => vfallWorn(g, VFALL_WINDOWS[i], A)), P2 = Quill.path(g => vfallWorn(g, VFALL_WINDOWS[i], A, 1.16, 1.09));
    Quill.fill(rc, P2, '#33494c'); Quill.shade(rc, P2, '#141f22', { gap: 5, a: 0.6, seed: i, cross: true }); Quill.ink(rc, P2, 2.4, ink, { seed: i, wob: 1 });
    const s = Quill.cut(rc, P); if (s) { const sc = Quill.raw(s), g = sc.createLinearGradient(0, y - l / 2, 0, y + l / 2); g.addColorStop(0, '#dfe9dc'); g.addColorStop(0.55, '#eef0da'); g.addColorStop(1, '#a9c9b4'); sc.fillStyle = g; sc.fillRect(x - w, y - l, w * 2, l * 2); const put = (X, half, f) => f(X), air = Quill.air; Quill.air = 0.62; sc.lineJoin = 'round';
      JScene.cliff(sc, x - w * 0.24, y - l * 0.13, y + l * 0.4, w * 0.36, { col: '#b7cbb9', dark: '#8fae9f', lite: '#dbe5cc', haze: '#dfead6', wood: '#8fae86' }, i + 3); JScene.cliff(sc, x + w * 0.4, y + l * 0.03, y + l * 0.4, w * 0.3, { col: '#abc3b0', dark: '#83a595', lite: '#d2dfc4', haze: '#d5e4cf', wood: '#83a47c' }, i + 9);
      sc.save(); sc.translate(x - w * 0.6, 0); JScene.tops(sc, w * 1.2, put, y + l * 0.22, y + l * 0.46, 3, w * 0.1, w * 0.17, ['#9dbb93', '#86a97f', '#a9bf84'], { seed: i + 5, palms: 0.16, haze: '#e4edd6', a: 0.4 }); sc.restore(); Quill.air = air; Quill.glue(s); }
    Quill.ink(rc, P, 2.6, ink, { seed: i + 3, wob: 0.8 }); vfallMoss(rc, x - w * 0.5, x + w * 0.46, y + l * 0.468, ['#2f6a52', '#5c9a62', '#a9cc80'], i + 5, 13); for (let k = 0; k < 4; k++) JK.vine(rc, x + (k - 1.5) * w * 0.24, y + l * 0.48, x + (k - 1.5) * w * 0.26, y + l * 0.5 + 40 + R(0, 60), 0, i * 4 + k, '#4f8a5c'); QB.fern(rc, x - w * 0.4, y + l * 0.47, w * 0.26, { leaf: '#5c9a62' }, i + 2);
  });
  for (const s of VFALL_SPRINGS) if (s[4] === 'back') vfallSpringArt(rc, rc, s, X0, Y0, N);
  // pictures the old people of the valley left on the wall
  const paint = (x, h, r, L, col = 'rgba(214,146,84,0.72)', f) => { const y = vfallY(h); if (!vfallIn(x, y, r * 1.6, X0, Y0, N)) return; Quill.lines(rc, L.map(q => q.map((v, k) => (k & 1 ? y : x) + v * r)), r * 0.09, col, { wob: r * 0.018, seed: Math.round(x), a: 0.12, b: 0.2 }); if (f) { rc.fillStyle = col; f(x, y, r); } }, ring = (r, n = 12, x = 0, y = 0) => { const q = []; for (let i = 0; i <= n; i++) q.push(x + Math.cos(i / n * 6.283) * r, y + Math.sin(i / n * 6.283) * r); return q; }, man = (x, y, k = 1) => [[x, y - 0.34 * k, x, y], [x, y, x - 0.16 * k, y + 0.3 * k], [x, y, x + 0.18 * k, y + 0.26 * k], [x - 0.26 * k, y - 0.42 * k, x, y - 0.24 * k, x + 0.24 * k, y - 0.44 * k], ring(0.1 * k, 8, x, y - 0.46 * k)];
  const frog = [[-1, 0.5, -1.05, -0.1, -0.6, -0.42, -0.5, -0.8, -0.2, -0.78, -0.14, -0.5, 0.14, -0.5, 0.2, -0.78, 0.5, -0.8, 0.6, -0.42, 1.05, -0.1, 1, 0.5], [-0.72, 0, 0, 0.26, 0.72, 0], [-1, 0.5, -1.3, 0.6], [1, 0.5, 1.3, 0.6], [-0.5, 0.52, 0.5, 0.52]];
  paint(958, 4400, 72, [...frog, ring(0.07, 6, -0.36, -0.62), ring(0.07, 6, 0.36, -0.62)]); paint(1085, 4470, 46, [...man(-0.5, 0.2), ...man(0.75, -0.5), [-0.5, 0.08, 0.1, 0.25, 0.75, -0.62]], 'rgba(232,220,190,0.62)');
  paint(1190, 3890, 40, [ring(0.62), ...Array.from({ length: 10 }, (_, i) => [Math.cos(i * 0.6283) * 0.78, Math.sin(i * 0.6283) * 0.78, Math.cos(i * 0.6283) * 1.15, Math.sin(i * 0.6283) * 1.15])], 'rgba(226,176,84,0.75)');
  for (const [x, h, r, a, col] of [[430, 3700, 17, -0.2, 0], [468, 3738, 15, 0.1, 1], [404, 3752, 14, -0.3, 1], [690, 5210, 15, 0.2, 0], [420, 5520, 16, -0.1, 1], [722, 5830, 15, 0.1, 0], [440, 6260, 16, 0, 1], [395, 6190, 14, -0.3, 0]]) { const y = vfallY(h); if (!vfallIn(x, y, 40, X0, Y0, N)) continue; rc.save(); rc.translate(x, y); rc.rotate(a); rc.fillStyle = col ? 'rgba(232,220,190,0.6)' : 'rgba(214,146,84,0.72)'; rc.beginPath(); rc.ellipse(0, 0, r * 0.52, r * 0.6, 0, 0, 6.3); rc.fill(); for (let i = 0; i < 5; i++) { rc.save(); rc.rotate(-0.95 + i * 0.42 - (i === 0 ? 0.4 : 0)); rc.beginPath(); rc.ellipse(0, -r * (i === 0 ? 0.72 : 0.98), r * 0.13, r * 0.42, 0, 0, 6.3); rc.fill(); rc.restore(); } rc.restore(); }
  paint(566, 5010, 74, [...frog, [0, 0.2, 0.1, -1.1, 0.42, -1.9]], 'rgba(214,146,84,0.55)'); paint(700, 6010, 40, [...man(-0.4, 0.6), ...man(0.3, -0.4), [-0.4, 0.4, 0.3, -0.5], [-1, 1.1, -0.6, 0.9, -0.2, 1.1, 0.2, 0.9, 0.6, 1.1]], 'rgba(232,220,190,0.55)');
  // ribs of dripstone run down the wall; things that glow live in the cracks
  for (let i = Math.floor((X0 - 60) / 210); i <= (X0 + N + 60) / 210; i++) for (let j = Math.floor((Y0 - 200) / 320); j <= (Y0 + N) / 320; j++) { const q = vfallRnd(i, j, 91), x = i * 210 + vfallRnd(i, j, 92) * 170, y = j * 320 + vfallRnd(i, j, 93) * 260, h = vfallH(y); if (h < 3560 || h > 6640 || q > 0.42 || !vfallIn(x, y, 170, X0, Y0, N) || VFALL_WINDOWS.some(w => Math.abs(w[0] - x) < w[2] * 0.7 + 20 && Math.abs(w[1] - h) < w[3] * 0.6 + 40)) continue; if (q < 0.2) { for (const [d, z] of [[-12, 13], [0, 20], [11, 12]]) QB.mushroom(rc, x + d, y, z, { cap: '#66c2ae', stalk: '#cfdccc' }, i + j + d); vfallMoss(rc, x - 24, x + 24, y + 1, ['#24564a', '#3f8468', '#86b888'], i * 3 + j & 63, 9); } else { rc.fillStyle = 'rgba(12,22,24,0.55)'; rc.beginPath(); rc.moveTo(x - 30, y + 1); rc.quadraticCurveTo(x, y - 8, x + 32, y); rc.quadraticCurveTo(x, y + 9, x - 30, y + 1); rc.fill(); QB.fern(rc, x, y + 3, 30, { leaf: '#3f8468' }, i + j & 63); vfallMoss(rc, x - 28, x + 28, y + 2, ['#24564a', '#3f8468', '#86b888'], i + j & 63, 9); } }
}
// the pieces that are in sight, and the ones that come next. later: ask for them only
function vfallRock(kind, V, later) {
  const back = kind === 'back', x0 = V.x, x1 = V.x + V.w, a = Math.floor(x0 / VFR), b = Math.floor(x1 / VFR), e = Math.floor(V.y / VFR), f = Math.floor((V.y + V.h) / VFR);
  for (let j = e; j <= f; j++) for (let i = a; i <= b; i++) {
    const X = i * VFR, Y = j * VFR; let on = false; for (let k = 0; k <= 8 && !on; k++) { const h = vfallH(Y + k * VFR / 8); if (h > 7340) continue; on = back ? X < (h < 3500 ? 1090 : 1480) && X + VFR > 250 : X < vfallL(h) + 14 && X + VFR > vfallOL(h) || X + VFR > vfallR(h) - 14 && X < vfallOR(h); } if (!on) continue;
    const s = JK.keep('vf|' + kind + '|' + i + '|' + j, VFR + 1, VFR + 1, 1, 1, vfallRockArt(kind, X, Y, VFR), 1.1, later); if (!later) blitSprite(s, X, Y);
  }
}

/* ---------- Old Croak, the giant toad ---------- */
// 0, 0 = the water line under his middle, about 340 wide. op: how far his mouth is open, 0..1; o: shut (asleep), full (out of the water)
function vfallCroakArt(op, o = {}) {
  return c => {
    c = Quill.raw(c); const R = Brush.rng(17), up = op * 27, dn = op * 44, skin = '#76803f', dark = '#434f2c', pale = '#cdbc86', ink = '#20241a', P = f => Quill.path(f), warts = [];
    // his haunches and, out of the water, the long hind legs
    for (const s of [-1, 1]) {
      if (o.full) { QB.limb(c, [s * 104, 22, s * 158, 52, s * 128, 88, s * 150, 122], 46, 20, s < 0 ? '#5d6a37' : skin, 7 + s, { gnarl: 0.4 }); for (let i = -2; i <= 2; i++) QB.limb(c, [s * 150, 116, s * (156 + i * 9), 134, s * (158 + i * 16), 150 - Math.abs(i) * 4], 13, 5, s < 0 ? '#5d6a37' : skin, 20 + i + s, {}); }
      const H = P(g => { g.moveTo(s * 84, 34); g.bezierCurveTo(s * 92, -58, s * 172, -70, s * 178, -4); g.quadraticCurveTo(s * 181, 24, s * 168, 34); g.closePath(); }); Quill.form(c, H, s < 0 ? '#5f6b38' : '#7f8a45', { seed: 30 + s, w: 2.2, size: [12, 44], a: 0.5, gap: 5 });
    }
    // the body, a warm heap under the head
    const B = P(g => { g.moveTo(-138, 36); g.bezierCurveTo(-172, -30, -140, -84 - up * 0.6, -88, -100 - up); g.quadraticCurveTo(0, -128 - up, 88, -100 - up); g.bezierCurveTo(140, -84 - up * 0.6, 172, -30, 138, 36); if (o.full) g.bezierCurveTo(110, 92, -110, 92, -138, 36); g.closePath(); }); Quill.form(c, B, skin, { seed: 4, w: 2.6, size: [16, 60], a: 0.55, gap: 5.5, shade: 0.9 });
    const s0 = Quill.cut(c, B); if (s0) { const sc = Quill.raw(s0);
      // dark saddles on his back, the light on his right shoulder
      for (const [x, y, w, h, a] of [[-96, -44, 46, 26, -0.7], [-120, 2, 26, 16, -0.4], [104, -46, 34, 22, 0.8], [-24, -98 - up, 34, 13, 0], [40, -96 - up, 26, 11, 0.2]]) { const Q = P(g => { for (let i = 0; i <= 12; i++) { const b = i / 12 * 6.283, k = 1 + 0.22 * Math.sin(b * 3 + x) + 0.1 * Math.sin(b * 5); const X = Math.cos(b) * w * k, Y = Math.sin(b) * h * k; g.lineTo(x + X * Math.cos(a) - Y * Math.sin(a), y + X * Math.sin(a) + Y * Math.cos(a)); } g.closePath(); }); Quill.fill(sc, Q, rgbaOf(dark, 0.5)); Quill.ink(sc, Q, 1, rgbaOf(ink, 0.5), { seed: Math.round(x), wob: 0.8 }); }
      // throat and belly
      const U = P(g => { g.moveTo(-138, -38 + dn * 0.5); g.quadraticCurveTo(0, 12 + dn * 1.15, 138, -38 + dn * 0.5); g.bezierCurveTo(134, 30, 118, 90, 0, 92); g.bezierCurveTo(-118, 90, -134, 30, -138, -38 + dn * 0.5); g.closePath(); }); Quill.fill(sc, U, pale); const g = sc.createLinearGradient(-130, 0, 130, 0); g.addColorStop(0, 'rgba(60,54,30,0.55)'); g.addColorStop(0.4, 'rgba(60,54,30,0.1)'); g.addColorStop(0.8, 'rgba(255,246,206,0.3)'); g.addColorStop(1, 'rgba(60,54,30,0.2)'); Quill.fill(sc, U, g); Quill.shade(sc, U, '#6f6236', { gap: 6, a: 0.5, seed: 3, k: 0.4 });
      const F = []; for (let i = 0; i < 5; i++) { const y = 6 + i * 11 + dn * 0.9, w = 104 - i * 13; F.push([-w, y - 10, -w * 0.4, y + 3, 0, y + 5, w * 0.4, y + 3, w, y - 10]); } Quill.lines(sc, F, 1.6, 'rgba(92,78,42,0.7)', { seed: 6, wob: 1.4, a: 0.4, b: 0.4 }); const D = []; for (let i = 0; i < 90; i++) D.push([R(-120, 120), R(0, 80) + dn * 0.8, R(0.8, 2.6)]); sc.fillStyle = 'rgba(110,94,48,0.45)'; sc.beginPath(); for (const [x, y, r] of D) { sc.moveTo(x + r, y); sc.arc(x, y, r, 0, 6.3); } sc.fill(); Quill.glue(s0); }
    // the dark inside his mouth
    if (op > 0.02) {
      const M = P(g => { g.moveTo(-134, -34); g.bezierCurveTo(-90, -52 - up * 1.05, 90, -52 - up * 1.05, 134, -34); g.quadraticCurveTo(112, -14 + dn, 0, 2 + dn * 1.1); g.quadraticCurveTo(-112, -14 + dn, -134, -34); g.closePath(); }); Quill.fill(c, M, '#2c1418'); const s1 = Quill.cut(c, M); if (s1) { const sc = Quill.raw(s1), g = sc.createLinearGradient(0, -60 - up, 0, 10 + dn); g.addColorStop(0, '#7d3a3c'); g.addColorStop(0.35, '#3a171c'); g.addColorStop(1, '#1f0d12'); sc.fillStyle = g; sc.fillRect(-150, -120, 300, 240);
        const L = []; for (let i = -3; i <= 3; i++) L.push([i * 30, -40 - up * 0.95, i * 26, -28 - up * 0.6, i * 18, -18 - up * 0.2]); Quill.lines(sc, L, 2, 'rgba(210,130,116,0.4)', { seed: 3, wob: 0.8 });
        const T0 = P(g2 => { g2.moveTo(-78, 8 + dn); g2.bezierCurveTo(-70, -22 + dn * 0.75, -20, -24 + dn * 0.62, 0, -14 + dn * 0.66); g2.bezierCurveTo(20, -24 + dn * 0.62, 70, -22 + dn * 0.75, 78, 8 + dn); g2.closePath(); }); Quill.form(sc, T0, '#b9605e', { seed: 9, w: 1.6, size: [8, 34], a: 0.4 }); Quill.lines(sc, [[0, -10 + dn * 0.7, 1, 4 + dn]], 2, 'rgba(90,30,36,0.7)', { seed: 2 }); Quill.glue(s1); }
      Quill.ink(c, M, 2, ink, { seed: 5, wob: 0.6 });
    }
    // lips: a long rolled fold that ends in a pouch on each side
    const lip = (y0, bend, w, col) => { const L = Quill.dense(Quill.curve([-138, -38, -72, y0 + bend * 0.72, 0, y0 + bend, 72, y0 + bend * 0.72, 138, -38]), 7); Quill.line(c, L, w + 3, ink, { seed: 3, a: 0.05, b: 0.05, wob: 0.6 }); Quill.line(c, L, w, col, { seed: 3, a: 0.05, b: 0.05, wob: 0.6 }); Quill.line(c, L.map((v, i) => (i & 1 ? v - w * 0.24 : v)), w * 0.3, 'rgba(240,232,176,0.6)', { seed: 4, a: 0.3, b: 0.3, wob: 0.6 }); };
    if (op > 0.02) { lip(-38, -13 - up * 1.02, 8, '#8d914c'); lip(-26 + dn * 0.2, 27 + dn * 0.9, 8, '#a59c5a'); } else { lip(-40, 26, 8, '#8d914c'); }
    for (const s of [-1, 1]) Quill.form(c, P(g => { g.ellipse(s * 139, -36, 13, 10, s * 0.4, 0, 6.3); }), '#6a7439', { seed: 11 + s, w: 1.8, size: [5, 12] });
    // nostrils, the glands behind his eyes, warts
    for (const s of [-1, 1]) { c.fillStyle = '#1b1c14'; c.beginPath(); c.ellipse(s * 15, -70 - up * 1.02, 4.4, 3, s * 0.5, 0, 6.3); c.fill(); Quill.lines(c, [[s * 9, -74 - up, s * 15, -76 - up, s * 22, -70 - up]], 1.6, ink, { seed: 2 }); Quill.form(c, P(g => g.ellipse(s * 116, -78 - up * 0.7, 25, 12, s * 0.75, 0, 6.3)), '#8b8a48', { seed: 13 + s, w: 1.8, size: [6, 18] }); }
    for (const [x, y, r] of [[-108, -36, 8], [-124, -14, 6], [-92, -58, 6], [-134, 10, 7], [112, -52, 7], [128, -20, 8], [138, 6, 6], [96, -64, 5], [-44, -104 - up, 5], [48, -106 - up, 6], [0, -112 - up, 5], [-20, -88 - up, 4], [26, -86 - up, 4], [-60, -84 - up, 4], [62, -82 - up, 4], [-150, -20, 6], [158, -22, 7], [150, 12, 5], [-160, 14, 6]]) if (op < 0.2 || Math.abs(x) > 118 || y < -80) warts.push([x, y, r]);
    for (const [x, y, r] of warts) { c.fillStyle = '#4d5829'; c.beginPath(); c.arc(x - r * 0.15, y + r * 0.2, r * 1.12, 0, 6.3); c.fill(); c.fillStyle = '#98984f'; c.beginPath(); c.arc(x, y, r * 0.86, 0, 6.3); c.fill(); c.fillStyle = '#c4bd78'; c.beginPath(); c.arc(x + r * 0.26, y - r * 0.28, r * 0.42, 0, 6.3); c.fill(); Quill.ink(c, P(g => g.arc(x, y, r, 0, 6.3)), 1, rgbaOf(ink, 0.8), { seed: Math.round(x + y), wob: 0.4 }); }
    // his eyes: two domes with heavy lids
    for (const s of [-1, 1]) {
      const x = s * 64, y = -110 - up * 1.04; Quill.form(c, P(g => { g.moveTo(x - 41, y + 22); g.bezierCurveTo(x - 44, y - 24, x - 24, y - 37, x, y - 37); g.bezierCurveTo(x + 24, y - 37, x + 44, y - 24, x + 41, y + 22); g.quadraticCurveTo(x, y + 34, x - 41, y + 22); g.closePath(); }), s < 0 ? '#6a7439' : '#818c46', { seed: 15 + s, w: 2.4, size: [8, 28], a: 0.45 });
      if (o.shut) { const L = P(g => { g.moveTo(x - 32, y + 4); g.quadraticCurveTo(x, y - 34, x + 32, y + 4); g.quadraticCurveTo(x, y + 24, x - 32, y + 4); g.closePath(); }); Quill.form(c, L, '#939650', { seed: 17 + s, w: 1.8, size: [8, 22], a: 0.4 }); Quill.lines(c, [[x - 32, y + 4, x - 12, y + 14, x + 12, y + 14, x + 32, y + 4]], 3.2, ink, { seed: 5, wob: 0.3, a: 0.1, b: 0.1 }); Quill.lines(c, [[x - 24, y - 6, x, y - 14, x + 24, y - 6], [x - 20, y + 0, x, y - 6, x + 20, y + 0]], 1.2, 'rgba(60,66,30,0.8)', { seed: 6 }); }
      else { const E = P(g => g.arc(x, y - 2, 25, 0, 6.3)); Quill.fill(c, E, '#d7a53c'); const g = c.createRadialGradient(x + 5, y - 7, 3, x, y - 2, 26); g.addColorStop(0, '#f4d87a'); g.addColorStop(0.55, '#d79f36'); g.addColorStop(1, '#8d5a1f'); Quill.fill(c, E, g); const L = []; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; L.push([x + Math.cos(a) * 13, y - 2 + Math.sin(a) * 9, x + Math.cos(a) * 23, y - 2 + Math.sin(a) * 23]); } Quill.lines(c, L, 1, 'rgba(96,56,18,0.6)', { wob: 0.6, seed: 4 }); Quill.ink(c, E, 2.6, ink, { seed: 6 }); }
      Quill.lines(c, [[x - 36, y - 14, x - 18, y - 31, x + 6, y - 34, x + 24, y - 27]], 2.4, 'rgba(236,230,170,0.7)', { seed: 8, wob: 0.6 });
    }
    // hands on the rim of the water
    for (const s of [-1, 1]) { QB.limb(c, [s * 112, 2, s * 126, 20, s * 104, 34], 30, 20, s < 0 ? '#65713a' : '#808a46', 33 + s, { gnarl: 0.3 }); for (let i = 0; i < 4; i++) QB.limb(c, [s * 108, 30, s * (120 - i * 16), 36, s * (128 - i * 22), 43], 11, 8, s < 0 ? '#6d7a3e' : '#8d964e', 40 + i + s, {}); }
    // moss on his head, and a water lily
    const mossP = QB.pal({ leaf: '#6f8f3c' }); vfallMoss(c, -34, 34, X => -112 - up * 1.02 + X * X * 0.004, [mossP.deep, mossP.mid, mossP.lite], 5, 11);
    c.save(); c.translate(6, -120 - up * 1.02); for (const [n, r, col] of [[7, 21, '#d98a9a'], [6, 16, '#eab9bd'], [4, 10, '#f7e6da']]) for (let i = 0; i < n; i++) { const a = -2.9 + i * 2.66 / (n - 1), Q = P(g => { g.moveTo(0, 1); g.quadraticCurveTo(Math.cos(a - 0.35) * r * 0.8, Math.sin(a - 0.35) * r * 0.8, Math.cos(a) * r, Math.sin(a) * r); g.quadraticCurveTo(Math.cos(a + 0.35) * r * 0.8, Math.sin(a + 0.35) * r * 0.8, 0, 1); g.closePath(); }); Quill.fill(c, Q, col); Quill.ink(c, Q, 1, '#6d3a44', { seed: i }); } c.fillStyle = '#e0b04a'; c.beginPath(); c.arc(0, -4, 4, 0, 6.3); c.fill(); c.restore();
  };
}
// on his back: 0, 0 = the ground under him. The belly takes a dent when someone bounces on it (the level scales him)
function vfallBellyArt(happy) {
  return c => {
    c = Quill.raw(c); const P = f => Quill.path(f), ink = '#20241a', R = Brush.rng(5); QB.shadow(c, 0, 0, 170, 0.5);
    // his head, upside down, on the grass at the left
    Quill.form(c, P(g => { g.moveTo(-96, -4); g.bezierCurveTo(-150, 2, -204, -8, -206, -36); g.bezierCurveTo(-208, -70, -160, -84, -100, -76); g.closePath(); }), '#76803f', { seed: 3, w: 2.4, size: [10, 36] }); Quill.fill(c, P(g => { g.moveTo(-100, -74); g.bezierCurveTo(-150, -82, -198, -70, -205, -42); g.quadraticCurveTo(-160, -56, -96, -48); g.closePath(); }), '#cdbc86'); Quill.lines(c, [[-206, -40, -170, -52, -130, -53, -96, -48]], 4, ink, { seed: 4, a: 0.05 });
    for (const [x, y] of [[-176, -10], [-138, -4]]) { Quill.form(c, P(g => g.ellipse(x, y - 8, 21, 17, 0, 0, 6.3)), '#818c46', { seed: x & 63, w: 2, size: [6, 18] }); if (happy) Quill.lines(c, [[x - 12, y - 10, x, y - 2, x + 12, y - 10]], 3, ink, { seed: 3 }); else { const E = P(g => g.arc(x, y - 8, 11.5, 0, 6.3)); Quill.fill(c, E, '#e2b94f'); Quill.ink(c, E, 1.8, ink, { seed: 4 }); const S = []; for (let a = 0; a < 11; a += 0.5) S.push(x + Math.cos(a) * a * 0.86, y - 8 + Math.sin(a) * a * 0.86); Quill.lines(c, [S], 1.8, '#2a1d14', { wob: 0.1, a: 0, b: 0.2 }); } }
    // back and belly
    Quill.form(c, P(g => { g.moveTo(-134, -8); g.bezierCurveTo(-166, -60, -110, -108, 0, -110); g.bezierCurveTo(112, -108, 168, -60, 136, -8); g.quadraticCurveTo(0, 8, -134, -8); g.closePath(); }), '#6b7739', { seed: 6, w: 2.8, size: [14, 50], a: 0.5 });
    const U = P(g => { g.moveTo(-112, -42); g.bezierCurveTo(-116, -88, -60, -106, 0, -106); g.bezierCurveTo(62, -106, 118, -88, 114, -42); g.quadraticCurveTo(0, -10, -112, -42); g.closePath(); }); Quill.form(c, U, '#d6c690', { seed: 8, w: 1.8, size: [14, 50], a: 0.4, shade: 0.5 }); const F = []; for (let i = 0; i < 4; i++) { const w = 96 - i * 18, y = -40 - i * 13; F.push([-w, y - 14, 0, y + 4, w, y - 14]); } Quill.lines(c, F, 1.7, 'rgba(110,92,48,0.75)', { seed: 6, wob: 1, a: 0.3, b: 0.3 }); c.fillStyle = 'rgba(120,102,54,0.5)'; for (let i = 0; i < 46; i++) { c.beginPath(); c.arc(R(-90, 96), R(-92, -34), R(1, 3), 0, 6.3); c.fill(); } Quill.lines(c, [[-56, -98, 0, -103, 60, -97]], 3, 'rgba(255,250,222,0.8)', { seed: 9 });
  };
}
// one of his legs in the air. 0, 0 = where it joins the belly; it points up
function vfallLegArt(c) { c = Quill.raw(c); QB.limb(c, [0, 8, 6, -18, -8, -34, 2, -58], 28, 15, '#7b8642', 4, { gnarl: 0.3 }); for (let i = -2; i <= 2; i++) { QB.limb(c, [2, -54, 2 + i * 6, -66, 2 + i * 11, -80 + Math.abs(i) * 5], 9, 6, '#8d964e', 9 + i, {}); c.fillStyle = '#b9b569'; c.beginPath(); c.arc(2 + i * 11, -81 + Math.abs(i) * 5, 5, 0, 6.3); c.fill(); c.strokeStyle = '#20241a'; c.lineWidth = 1.2; c.stroke(); } }

/* ---------- what they climb on ---------- */
// a mat of creepers, w by h from 0, 0: it hangs from a gnarled root that comes out of the rock on one side and goes back in on the other.
// dry: an old one that will tear
function vfallMatArt(w, h, seed, dry) {
  return c => {
    c = Quill.raw(c); const R = Brush.rng(seed * 3 + 5), wood = dry ? '#a08556' : '#77684a', lite = hexOf(qMix(wood, '#ffe9bd', dry ? 0.5 : 0.36)), ink = hexOf(Quill.inkOf(dry ? '#7a5f38' : '#4a4a32', Quill.air)), P = QB.pal({ leaf: dry ? '#c4a252' : '#7fb045' }), n = Math.max(3, Math.round(w / 27)), xs = [], ph = []; for (let i = 0; i < n; i++) { xs.push(9 + i * (w - 18) / (n - 1)); ph.push(R(0, 6)); }
    const X = (i, y) => xs[i] + Math.sin(y * 0.024 + ph[i]) * 5.5, end = xs.map(() => h - R(0, 22)), G = [[P.deep, []], [P.dark, []], [P.mid, []], [P.mid, []], [P.lite, []]], M = [], leaf = (x, y, l, a, g) => { G[g === undefined ? R.int(0, 4) : g][1].push([x, y, l, a]); M.push([x, y, x + Math.cos(a) * l * 0.8, y + Math.sin(a) * l * 0.8]); };
    // the shade it throws on the rock
    c.save(); c.translate(-7, 10); c.strokeStyle = 'rgba(12,18,18,0.3)'; c.lineCap = 'round'; for (const wd of [15, 8]) { c.lineWidth = wd; c.beginPath(); for (let i = 0; i < n; i++) for (let y = -4; y <= end[i]; y += 9) c[y < 0 ? 'moveTo' : 'lineTo'](X(i, y), y); c.stroke(); } c.lineWidth = 4; c.beginPath(); for (let y = 24; y < h - 18; y += 31) { c.moveTo(X(0, y), y); for (let i = 1; i < n; i++) c.quadraticCurveTo((X(i - 1, y) + X(i, y)) / 2, y + 7, X(i, y), y); } c.stroke(); c.restore();
    // cross strands, slack, knotted to the uprights
    const cord = (q, wd, col, hi) => { Quill.line(c, q, wd + 2.3, ink, { a: 0, b: 0, seed: 3, wob: 0.3 }); Quill.line(c, q, wd, col, { a: 0, b: 0, seed: 3, wob: 0.3 }); Quill.line(c, q.map((v, i) => (i & 1 ? v - wd * 0.2 : v + wd * 0.1)), wd * 0.34, hi, { a: 0.1, b: 0.1, seed: 4, wob: 0.3 }); };
    const knots = []; for (let i = 0; i < n - 1; i++) for (let y = 24 + (i % 2) * 13 + R(0, 6); y < h - 18; y += R(27, 36)) { const y2 = y + R(-9, 9), x0 = X(i, y), x1 = X(i + 1, y2); if (dry && R() < 0.14) { cord(Quill.curve([x0, y, x0 + 6, y + 8, x0 + 8, y + 18]), 2.6, wood, lite); continue; } cord(Quill.dense(Quill.curve([x0, y, (x0 + x1) / 2, (y + y2) / 2 + R(4, 9), x1, y2]), 5), dry ? 3 : 3.8, dry ? '#977a48' : '#6b6040', lite); knots.push([x0, y], [x1, y2]); }
    // the uprights
    for (let i = 0; i < n; i++) { const q = [], q2 = []; for (let y = -4; y <= end[i]; y += 9) { q.push(X(i, y), y); q2.push(X(i, y) + Math.sin(y * 0.11 + ph[i]) * 3.4, y); } cord(q2, dry ? 2 : 2.6, hexOf(qMix(wood, '#2a2a20', 0.2)), lite); const wd = dry ? 5 : 6.6; Quill.line(c, q, wd + 2.6, ink, { a: 0, b: 0.75, seed: i, wob: 0.4 }); Quill.line(c, q, wd, wood, { a: 0, b: 0.75, seed: i, wob: 0.4 }); Quill.line(c, q.map((v, j) => (j & 1 ? v : v - wd * 0.24)), wd * 0.26, hexOf(qMix(wood, '#231a20', 0.45)), { a: 0.2, b: 0.7, seed: i + 9, wob: 0.8 }); Quill.line(c, q.map((v, j) => (j & 1 ? v : v + wd * 0.22)), wd * 0.24, lite, { a: 0.2, b: 0.7, seed: i + 5, wob: 0.8 }); }
    for (const [x, y] of knots) { c.fillStyle = ink; c.beginPath(); c.ellipse(x, y, 5, 4.1, 0.3, 0, 6.3); c.fill(); c.fillStyle = wood; c.beginPath(); c.ellipse(x, y, 3.8, 2.9, 0.3, 0, 6.3); c.fill(); c.strokeStyle = lite; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x - 1, y - 2.4); c.lineTo(x + 2, y + 0.6); c.stroke(); }
    // leaves: thick along the sides and under the root, thin where the hands go
    for (let i = 0; i < n; i++) { const side = i === 0 || i === n - 1; for (let y = 6, d = 1; y < end[i] - 6; y += (dry ? R(16, 34) : side ? R(4.5, 9) : R(9, 20)), d = -d) { const a = 1.57 - d * R(0.3, 1.2), l = R(9, side ? 17 : 13) * (dry ? 0.82 : 1); leaf(X(i, y) + d * 2, y, l, a); if (!dry && R() < 0.3) leaf(X(i, y) + d * 2, y + 3, l * 0.8, a + 0.5); } }
    for (let i = 0; i < w * (dry ? 0.2 : 0.62); i++) leaf(R(-10, w + 10), R(-10, 9), R(9, 17), 1.57 + R(-1, 1));
    // the root it hangs from
    for (const s of [0, 1]) { c.fillStyle = 'rgba(12,16,16,0.7)'; c.beginPath(); c.ellipse(s ? w + 22 : -22, -4, 17, 8, s ? -0.3 : 0.3, 0, 6.3); c.fill(); }
    QB.limb(c, [-27, -3, -4, -11, w * 0.36, -5, w * 0.7, -12, w + 5, -8, w + 27, -2], dry ? 11 : 15, dry ? 8 : 11, dry ? '#8f7850' : '#7d6446', seed + 3, { gnarl: 1.5 }); QB.limb(c, [-20, 3, w * 0.24, 1, w * 0.5, -9], 5, 3, dry ? '#8f7850' : '#7d6446', seed + 8, { gnarl: 1 });
    for (let i = 0; i < n; i++) cord([X(i, 0) - 7, -13, X(i, 0) - 3, -5, X(i, 0) + 6, 0], 3, wood, lite);
    for (const [cl, A] of G) { if (!A.length) continue; c.fillStyle = cl; c.beginPath(); for (const [x, y, l, a] of A) QB.leafTo(c, x, y, l, a, 0.6); c.fill(); } c.strokeStyle = rgbaOf(hexOf(Quill.inkOf(P.dark, Quill.air)), 0.75); c.lineWidth = 0.95; c.lineJoin = 'round'; c.beginPath(); for (const [, A] of G) for (const [x, y, l, a] of A) QB.leafTo(c, x, y, l, a, 0.6); c.stroke(); Quill.lines(c, M, 0.8, rgbaOf('#f2e3a6', 0.5), { wob: 0, a: 0, b: 0.5 });
    if (!dry) for (let i = 0; i < h / 95; i++) { const x = R(8, w - 8), y = R(30, h - 24), col = R.pick(['#e8ded0', '#d4899a', '#d9a94c']), r = R(4.4, 6); for (let k = 0; k < 5; k++) { const a = k * 1.257 + i, Q = Quill.path(g => { g.moveTo(x, y); QB.leafTo(g, x, y, r, a, 0.9); }); Quill.fill(c, Q, col); Quill.ink(c, Q, 0.9, '#5a3a3a', { seed: k, wob: 0.1 }); } c.fillStyle = '#a8662e'; c.beginPath(); c.arc(x, y, r * 0.3, 0, 6.3); c.fill(); }
  };
}
// a trunk that comes down the falls. 0, 0 = its middle, 132 long
function vfallLogArt(c) {
  c = Quill.raw(c); QB.limb(c, [-66, 3, -30, -1, 20, 1, 62, -1], 42, 38, '#8d6a49', 4, { gnarl: 0.7 }); for (const [x, y, a, l, b] of [[-38, -17, -2, 20, 9], [26, -17, -1.1, 24, 10], [-4, 18, 1.8, 15, 9]]) { QB.limb(c, [x, y, x + Math.cos(a) * l * 0.6, y + Math.sin(a) * l * 0.6, x + Math.cos(a) * l, y + Math.sin(a) * l], b, b * 0.7, '#8d6a49', x & 31, {}); }
  const E = Quill.path(g => g.ellipse(62, -1, 10, 19.5, 0, 0, 6.3)); Quill.form(c, E, '#d3b07c', { seed: 3, w: 1.8, size: [4, 12], a: 0.3, shade: 0.5 }); const L = []; for (const k of [0.72, 0.46, 0.2]) { const q = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * 6.283; q.push(62 + Math.cos(a) * 10 * k, -1 + Math.sin(a) * 19.5 * k); } L.push(q); } Quill.lines(c, L, 1.1, '#8f6538', { wob: 0.7, a: 0, b: 0 }); Quill.lines(c, [[62, -1, 67, -14], [62, -1, 56, 12], [62, -1, 70, 5]], 1, '#8f6538', { wob: 0.4 });
  vfallMoss(c, -64, 48, x => -19 + Math.sin(x * 0.1) * 1.5, ['#3b5c38', '#5f8a44', '#9ab75c'], 5, 10); vfallMoss(c, -58, -18, -8, ['#3b5c38', '#5f8a44', '#9ab75c'], 8, 7); QB.fern(c, -22, -18, 20, { leaf: '#6f9a44' }, 3); QB.mushroom(c, 10, -17, 11, { cap: '#c98a4a' }, 2); QB.mushroom(c, 19, -18, 8, { cap: '#c98a4a' }, 3);
}
// the water wheel, 132 to the middle of its paddles, and one of these
function vfallWheelArt(c) {
  c = Quill.raw(c); const wood = '#8a6545', ink = hexOf(Quill.inkOf(wood, Quill.air)), ring = (r, w, col, seed) => { const n = 12; for (let i = 0; i < n; i++) { const a0 = i / n * 6.2832 + 0.02, a1 = (i + 1) / n * 6.2832 - 0.02, P = Quill.path(g => { g.arc(0, 0, r + w / 2, a0, a1); g.arc(0, 0, r - w / 2, a1, a0, true); g.closePath(); }); Quill.form(c, P, i % 3 ? col : hexOf(qMix(col, '#5a4632', 0.25)), { seed: seed + i, w: 1.7, size: [5, 26], a: 0.45, gap: 4 }); } for (let i = 0; i < n; i++) { const a = i / n * 6.2832; for (const d of [-0.05, 0.05]) { c.fillStyle = ink; c.beginPath(); c.arc(Math.cos(a + d) * r, Math.sin(a + d) * r, 1.7, 0, 6.3); c.fill(); } } };
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; c.save(); c.rotate(a); QB.beam(c, 14, 0, 132, 0, 13, wood, i + 3); c.restore(); } for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.52; c.save(); c.rotate(a); QB.beam(c, 60, -34, 60, 34, 7, '#7a5a40', i + 9); c.restore(); }
  c.strokeStyle = ink; for (const [r, w2] of [[124, 13], [72, 10]]) { c.lineWidth = w2; c.beginPath(); c.arc(0, 0, r, 0, 6.3); c.stroke(); } ring(124, 15, wood, 3); ring(72, 12, '#7f5c40', 30);
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.2, x = Math.cos(a) * 124, y = Math.sin(a) * 124; c.save(); c.translate(x, y); c.rotate(a + 1.57); vfallMoss(c, -16, 16, -6, ['#33583c', '#55844a', '#8fae5c'], i, 8); c.restore(); }
  const H = Quill.path(g => g.arc(0, 0, 25, 0, 6.3)); Quill.form(c, H, '#b08a46', { seed: 5, w: 2.4, size: [6, 20] }); Quill.ink(c, Quill.path(g => g.arc(0, 0, 18, 0, 6.3)), 1.4, ink, { seed: 6 }); JK.glyph(c, 0, 0, 0, 12, '#5a3a20');
}
function vfallPadArt(c) { c = Quill.raw(c); c.fillStyle = 'rgba(14,18,18,0.3)'; c.fillRect(-38, -17, 74, 44); QB.boards(c, -36, -22, 72, 44, '#96704c', 5, { row: 14.6, nails: 1 }); for (const x of [-25, 25]) { QB.beam(c, x, -24, x + 1, 24, 8, '#6f5340', x + 40); for (const y of [-13, 13]) { Quill.lines(c, [[x - 6, y - 3, x + 6, y + 1], [x - 6, y + 1, x + 6, y + 5]], 2.6, '#c9b07a', { wob: 0.3 }); } } vfallMoss(c, -34, 34, -21, ['#33583c', '#55844a', '#8fae5c'], 7, 8); }
// the trestle the wheel turns on, from its axle at 0, 0 down to the river bed, h below
function vfallTrestleArt(h) {
  return c => {
    c = Quill.raw(c); const w = '#7b5b42', leg = (s, y) => s * (16 + y * 0.075); for (let y = 96, i = 0; y < h; y += 118, i++) { QB.beam(c, leg(-1, y) - 8, y, leg(1, y) + 8, y, 11, '#6d503b', i + 5); if (y + 118 < h + 60) { QB.beam(c, leg(-1, y), y + 6, leg(1, y + 112), y + 112, 7, '#64493a', i + 12); QB.beam(c, leg(1, y), y + 6, leg(-1, y + 112), y + 112, 7, '#6d503b', i + 15); } }
    for (const s of [-1, 1]) { QB.beam(c, leg(s, -14), -14, leg(s, h), h, 18, s < 0 ? '#6d503b' : '#86654a', s + 3); for (let y = 90; y < h; y += 118) { Quill.lines(c, [[leg(s, y) - 11, y - 5, leg(s, y) + 11, y - 1], [leg(s, y) - 11, y, leg(s, y) + 11, y + 4], [leg(s, y) - 11, y + 5, leg(s, y) + 11, y + 8]], 3, '#bfa56f', { wob: 0.4 }); } }
    QB.beam(c, -30, -4, 30, -4, 22, '#86654a', 8); for (const [x, r] of [[-60, 22], [-32, 30], [36, 32], [66, 20]]) QB.rock(c, x, h + 14, r, { mid: '#6f8a86', moss: '#4f7a58' }, r); vfallMoss(c, -70, 74, h + 2, ['#2f5244', '#4c7a58', '#86a868'], 4, 10);
  };
}
// a hollow trunk on brackets that leads the spring to the wheel; 0, 0 = its middle
function vfallFlumeArt(c) {
  c = Quill.raw(c); for (const [x, y] of [[62, -4], [-34, 9]]) { QB.beam(c, x, y + 46, x + 26, y + 8, 8, '#5f4735', x & 31); QB.beam(c, x, y + 52, x, y + 2, 10, '#6d503b', x + 40 & 31); c.fillStyle = 'rgba(12,18,18,0.5)'; c.beginPath(); c.ellipse(x, y + 54, 11, 4, 0, 0, 6.3); c.fill(); QB.rock(c, x - 9, y + 60, 9, { mid: '#66807c' }, 3); QB.rock(c, x + 10, y + 60, 10, { mid: '#66807c' }, 5); }
  c.save(); c.rotate(-0.135); const P = Quill.path(g => { g.moveTo(-94, -9); g.lineTo(96, -10); g.quadraticCurveTo(102, 2, 95, 13); g.lineTo(-88, 13); g.quadraticCurveTo(-95, 3, -94, -9); g.closePath(); }); Quill.form(c, P, '#83624a', { seed: 4, w: 2, size: [6, 36], ang: 0, turn: 0.1, a: 0.5 }); Quill.fill(c, Quill.path(g => { g.moveTo(-92, -10); g.lineTo(95, -11); g.lineTo(93, -4); g.lineTo(-91, -3); g.closePath(); }), '#5f9590'); Quill.lines(c, [[-93, -10, -40, -8, 20, -11, 95, -11]], 2, '#e6f0e2', { wob: 0.8, seed: 3, a: 0, b: 0 }); for (const x of [-52, 44]) Quill.lines(c, [[x - 3, -9, x - 1, 13], [x + 2, -9, x + 4, 13]], 2.8, '#c2a970', { wob: 0.4 }); c.restore(); vfallMoss(c, -86, -10, x => 24 - (x + 86) * 0.13, ['#24564a', '#3f8468', '#86b888'], 4, 9); vfallMoss(c, 20, 90, x => 11 - (x - 20) * 0.13, ['#24564a', '#3f8468', '#86b888'], 6, 9);
}
// a ledge w wide, its top at 0 (h: its height in the climb, for its colour). left: it grows out of the rock on its left
function vfallLedgeArt(w, h, i) {
  return c => {
    c = Quill.raw(c); const cave = h > 3450 && h < 6700, cols = cave ? ['#1f4438', '#356a52', '#6b9a68'] : h > 900 && h < 1100 ? ['#4a5c2e', '#76883a', '#b0b05c'] : ['#33542f', '#5a8440', '#9cb45a'], R = Brush.rng(w + i), base = cave ? '#93a39e' : '#a89f86';
    c.save(); c.translate(w / 2, 5); vfallCrop(c, w + 12, i === 4 ? 128 : 92, base, i + 2, { dim: 0.62, tuft: cols }); c.restore();
    c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(0, -10, 0, 130); g.addColorStop(0, rgbaOf(vfallTint(h + 150, cave ? 2 : 1), 0)); g.addColorStop(1, rgbaOf(hexOf(qMix(vfallTint(h, 1), '#141c1e', 0.4)), 0.5)); c.fillStyle = g; c.fillRect(-60, -30, w + 120, 220); c.globalCompositeOperation = 'source-over';
    // turf on it, what hangs from it, what grows at its ends
    const F = x => 4 + Math.sin(x * 0.05 + i) * 1.4; c.fillStyle = cave ? '#2a4a40' : '#5a5136'; c.beginPath(); c.moveTo(-8, 2); for (let x = -8; x <= w + 8; x += 8) c.lineTo(x, F(x) - 2); for (let x = w + 8; x >= -8; x -= 8) c.lineTo(x, F(x) + 9 + R(0, 6)); c.fill(); QB.grass(c, -7, w + 7, x => F(x) + 3, 11, cols, i + 3); vfallMoss(c, -8, w + 8, x => F(x) + 6, cols, i + 5, 13);
    for (let k = 0; k < w / 70; k++) { const x = R(6, w - 6); JK.vine(c, x, 14, x + R(-6, 6), 60 + R(10, 74), 0, k + i, cols[1]); } if (i !== 3) { QB.fern(c, w - 8, 5, 34, { leaf: cols[1] }, 4); QB.fern(c, 4, 5, 30, { leaf: cols[1] }, 6); if (!cave) JK.bromel(c, w - 26, 5, 24, 3, cols[1], '#b8482f'); else for (const [d, z] of [[-14, 17], [-4, 24], [8, 14]]) QB.mushroom(c, w - 30 + d, 5, z, { cap: '#5fb8a6', stalk: '#c2cfc0' }, z); }
  };
}
// the bank at the foot of the cliff: boulders, sand and wet turf, its top at 0, from 0 to w
function vfallShoreArt(w) {
  return c => {
    c = Quill.raw(c); const R = Brush.rng(9); for (let i = 0; i < 9; i++) { const x = -46 + i * (w + 80) / 8; QB.rock(c, x, 50 + (i % 3) * 6, 66 + (i * 17) % 26, { mid: i % 2 ? '#8b8a74' : '#7f8274', moss: '#5f7f45' }, i + 3); } const F = x => 4 + Math.sin(x * 0.03) * 2; c.fillStyle = '#6b5c42'; c.beginPath(); c.moveTo(-50, 8); for (let x = -50; x <= w + 26; x += 10) c.lineTo(x, F(x)); for (let x = w + 30; x >= -50; x -= 10) c.lineTo(x, 26 + Math.sin(x * 0.04) * 7 + R(0, 7)); c.fill(); Quill.lines(c, [Array.from({ length: 62 }, (_, i) => (i & 1 ? 26 + Math.sin(((w + 80) / 30 * (i >> 1) - 50) * 0.04) * 7 : -50 + (w + 80) / 30 * (i >> 1)))], 1.8, '#2c281f', { wob: 1.4, seed: 4, a: 0, b: 0 });
    const cols = ['#33542f', '#5a8440', '#9cb45a']; QB.grass(c, -50, w + 24, x => F(x) + 4, 13, cols, 3); vfallMoss(c, -48, w + 26, x => F(x) + 9, cols, 6, 14); for (let i = 0; i < 12; i++) { const x = R(-20, w), y = R(18, 28); c.fillStyle = 'rgba(230,214,170,0.5)'; c.beginPath(); c.ellipse(x, y, R(2, 5), R(1, 2.2), 0, 0, 6.3); c.fill(); }
    QB.fern(c, -28, 4, 50, { leaf: '#5a8440' }, 3); JK.monstera(c, -4, 6, 56, 4, '#5d7f45'); JK.heliconia(c, w * 0.62, 6, 74, 5, '#64874a', '#c04a30'); QB.fern(c, w * 0.7, 5, 40, { leaf: '#6f9248' }, 6); QB.reeds(c, w + 14, 22, 60, { leaf: '#6f8f4c' }, 3);
  };
}
// the carved post of a camp: a frog, a bird and the sun one on the other, a bowl for the fire on top (at -128)
function vfallTotemArt(c) {
  c = Quill.raw(c); QB.shadow(c, 0, 0, 30, 0.4); const ink = '#2a211c', box = (y, w, h, col, seed) => { const P = Quill.path(g => { g.moveTo(-w / 2 - 1, y); g.lineTo(-w / 2 + 2, y - h); g.lineTo(w / 2 - 2, y - h); g.lineTo(w / 2 + 1, y); g.closePath(); }); Quill.form(c, P, col, { seed, w: 2, size: [5, 26], ang: 1.57, turn: 0.2, a: 0.5, gap: 4 }); };
  box(2, 40, 38, '#8f6646', 3); box(-36, 34, 6, '#6d4d38', 4); box(-42, 40, 36, '#a57a50', 5); box(-78, 34, 6, '#6d4d38', 6); box(-84, 38, 32, '#8f6646', 7);
  // the frog
  for (const s of [-1, 1]) { const E = Quill.path(g => g.arc(s * 11, -30, 6.4, 0, 6.3)); Quill.form(c, E, '#7f9a56', { seed: 3 + s, w: 1.5, size: [3, 8] }); c.fillStyle = '#20180f'; c.beginPath(); c.ellipse(s * 11, -30, 3.6, 1.6, 0, 0, 6.3); c.fill(); } Quill.lines(c, [[-15, -14, 0, -9, 15, -14], [-12, -5, -6, -3], [12, -5, 6, -3]], 2.2, ink, { wob: 0.4 });
  // the bird, wings out
  const W2 = s => Quill.path(g => { g.moveTo(s * 18, -72); g.quadraticCurveTo(s * 44, -84, s * 50, -66); g.lineTo(s * 42, -62); g.lineTo(s * 43, -55); g.lineTo(s * 34, -55); g.lineTo(s * 33, -48); g.lineTo(s * 18, -50); g.closePath(); }); for (const s of [-1, 1]) { Quill.form(c, W2(s), s < 0 ? '#7a4a38' : '#a2583e', { seed: 9 + s, w: 1.8, size: [5, 18] }); Quill.lines(c, [[s * 22, -66, s * 40, -72], [s * 22, -60, s * 36, -62]], 1.5, '#e0c890', { wob: 0.3 }); const E = Quill.path(g => g.arc(s * 9, -66, 5, 0, 6.3)); Quill.fill(c, E, '#e6d8b0'); Quill.ink(c, E, 1.4, ink, { seed: s + 2 }); c.fillStyle = '#20180f'; c.beginPath(); c.arc(s * 8, -66, 2, 0, 6.3); c.fill(); }
  Quill.form(c, Quill.path(g => { g.moveTo(-6, -63); g.quadraticCurveTo(0, -68, 7, -62); g.lineTo(1, -46); g.closePath(); }), '#c9933e', { seed: 4, w: 1.6, size: [4, 10] });
  JK.glyph(c, 0, 0, -100, 11, '#d9a84a'); const B = Quill.path(g => { g.moveTo(-23, -129); g.lineTo(23, -129); g.quadraticCurveTo(18, -114, 8, -114); g.lineTo(-8, -114); g.quadraticCurveTo(-18, -114, -23, -129); g.closePath(); }); Quill.form(c, B, '#7d7a70', { seed: 12, w: 2, size: [5, 18] }); c.fillStyle = '#231c1a'; c.beginPath(); c.ellipse(0, -128, 19, 3.6, 0, 0, 6.3); c.fill(); for (const x of [-10, 0, 9]) QB.beam(c, x - 8, -127, x + 8, -131, 5, '#4a342a', x + 20);
}

// the tree a monkey sits on: it grows out of a crack in the edge of the rock and leans out over the drop. 0, 0 = the monkey's seat
function vfallPerchArt(seed) {
  return c => {
    c = Quill.raw(c); const R = Brush.rng(seed + 5), wood = '#7d6248', P = QB.pal({ leaf: seed % 2 ? '#6f8f3e' : '#7d9440' }); c.fillStyle = 'rgba(12,16,16,0.7)'; c.beginPath(); c.ellipse(-62, 40, 24, 10, 0.4, 0, 6.3); c.fill();
    const B = [...QB.bough(R, 104, -30, 40, 1, 7), ...QB.bough(R, 66, -62, 30, 2, 6), ...QB.bough(R, 138, -4, 26, 1, 5)], F = [...QB.bough(R, 88, -48, 36, 0, 6)]; QB.leaves(c, F, P, { l: 11, res: 2.5, seed, back: 0.4, hang: 0.2 }); QB.limb(c, [60, 4, 78, -14, 72, -44], 12, 6, wood, seed + 2, { gnarl: 1 }); QB.limb(c, [70, 0, 96, 2, 126, -8], 10, 5, wood, seed + 3, { gnarl: 1 });
    for (const [x, y, w] of [[-92, 66, 9], [-84, 22, 8], [-54, 72, 8]]) QB.limb(c, [-52, 36, (x - 52) / 2, (y + 36) / 2 + 4, x, y], w, 2.4, wood, seed + w + x, { gnarl: 1.6 }); QB.limb(c, [-66, 44, -40, 26, -12, 12, 30, 8, 66, -2, 92, -24], 25, 11, wood, seed + 1, { gnarl: 1, flare: 0.3 });
    vfallMoss(c, -50, 40, x => 14 - (x + 50) * 0.13 - 7, [P.deep, P.mid, P.lite], seed, 8); QB.leaves(c, B, P, { l: 11, res: 2.5, seed: seed + 4, flat: 0.8, hang: 0.25 }); JK.vine(c, 40, 12, 38, 74, 0, seed, '#66803f'); JK.vine(c, 112, -4, 116, 66, 0, seed + 1, '#66803f'); QB.fern(c, -70, 34, 26, { leaf: '#6f8f3e' }, 3);
  };
}
/* ---------- the summit ---------- */
function vfallGongFrameArt(c) {
  c = Quill.raw(c); QB.shadow(c, 0, 4, 150, 0.4); for (const x of [-96, 96]) JK.column(c, x, -330, 6, 42, '#b39f7e', x + 200, { glow: '#ffe9a0', vine: 0.5 }); QB.stones(c, -138, -366, 276, 36, '#b9a582', 5, { row: 36, moss: 0.3 }); for (let i = 0; i < 6; i++) JK.glyph(c, i, -100 + i * 40, -348, 10, '#8a4a34'); vfallMoss(c, -136, 136, -366, ['#46592c', '#728438', '#aab25a'], 3, 9); for (const s of [-1, 1]) { for (let k = 0; k < 5; k++) { c.strokeStyle = '#2c2320'; c.lineWidth = 3.4; c.beginPath(); c.ellipse(s * (38 - k * 1.5), -326 + k * 8, 3, 5, s * 0.1, 0, 6.3); c.stroke(); c.strokeStyle = '#a58a52'; c.lineWidth = 1.7; c.stroke(); } }
  JK.vine(c, 74, -332, 66, -240, 0, 3, '#7a8c40'); JK.vine(c, -112, -330, -120, -200, 0, 5, '#7a8c40');
}
function vfallGongArt(c) {
  c = Quill.raw(c); const ink = '#3f2614', D = r => Quill.path(g => { for (let i = 0; i < 64; i++) g.lineTo(Math.cos(i / 64 * 6.2832) * r, Math.sin(i / 64 * 6.2832) * r); g.closePath(); }); Quill.form(c, D(62), '#a8772e', { seed: 3, w: 3, size: [10, 40], a: 0.5 }); const g = c.createRadialGradient(16, -20, 4, 0, 0, 58); g.addColorStop(0, '#f3dd9a'); g.addColorStop(0.45, '#d2a044'); g.addColorStop(1, '#8c5c22'); Quill.fill(c, D(54), g); const R = Brush.rng(4), H = []; for (let i = 0; i < 150; i++) { const a = R(0, 6.28), r = Math.sqrt(R()) * 52; H.push([Math.cos(a) * r, Math.sin(a) * r, R(1.6, 3.6)]); } for (const [k, col] of [[0, 'rgba(80,46,16,0.28)'], [0.8, 'rgba(255,238,180,0.34)']]) { c.fillStyle = col; c.beginPath(); for (const [x, y, r] of H) { c.moveTo(x + r + k, y - k); c.arc(x + k, y - k, r, 0, 6.3); } c.fill(); }
  Quill.ink(c, D(54), 1.8, ink, { seed: 4 }); Quill.ink(c, D(46), 1.2, ink, { seed: 5 }); for (let i = 0; i < 16; i++) { c.save(); c.rotate(i * 0.3927); const P = Quill.path(g2 => { g2.moveTo(27, -5); g2.quadraticCurveTo(36, i & 1 ? 2 : 0, i & 1 ? 38 : 44, 0); g2.quadraticCurveTo(35, 4, 27, 5); g2.closePath(); }); Quill.fill(c, P, i & 1 ? '#a8672a' : '#e6bf62'); Quill.ink(c, P, 1.1, ink, { seed: i }); c.restore(); }
  Quill.form(c, D(26), '#dcae52', { seed: 7, w: 1.8, size: [6, 18], a: 0.35 }); for (const s of [-1, 1]) { Quill.lines(c, [[s * 14, -6, s * 9, -9, s * 4, -6], [s * 13, -11, s * 9, -14, s * 4, -12]], 2, ink, { wob: 0.2 }); c.fillStyle = ink; c.beginPath(); c.arc(s * 9, -5, 2.3, 0, 6.3); c.fill(); } Quill.lines(c, [[0, -5, -2.4, 2, 1.6, 3], [-10, 8, 0, 13, 10, 8], [-5, 11, 0, 15, 5, 11]], 1.9, ink, { wob: 0.2 }); Quill.lines(c, [[-44, -34, -20, -52, 8, -56]], 3, 'rgba(255,244,206,0.7)', { seed: 2 });
}
/* ---------- the climbers' things, and a friend ---------- */
// the leaf they glide down on. 0, 0 = where the ribs meet
function vfallWingArt(c) { c = Quill.raw(c); for (const s of [-1, 1]) { JK.broad(c, 0, -26, 62, s < 0 ? 3.0 : 0.14, s < 0 ? '#648a3c' : '#86a848', 'paddle', 3 + s); } JK.broad(c, 0, -20, 34, -1.57, '#7a9c42', 'paddle', 5); QB.limb(c, [-3, -26, 0, -20, 3, -12], 6, 4, '#7d6446', 4, {}); }
// a belt with a coil of line and an iron ring, worn over the tunic; 0, 0 = its middle
function vfallBeltArt(c) { c = Quill.raw(c); const P = Quill.path(g => { g.moveTo(-12.4, -2.4); g.quadraticCurveTo(0, 1, 12.4, -2.4); g.lineTo(12.4, 1.8); g.quadraticCurveTo(0, 5, -12.4, 1.8); g.closePath(); }); Quill.fill(c, P, '#7a4a2e'); Quill.ink(c, P, 1, '#2a1a14', { seed: 2, wob: 0.1 }); Quill.lines(c, [[-11, -0.8, 0, 2.2, 11, -0.8]], 0.7, '#d9b47c', { wob: 0.1 }); const B = Quill.path(g => g.rect(-3.2, -1.6, 6.4, 6)); Quill.fill(c, B, '#d9b056'); Quill.ink(c, B, 1, '#2a1a14', { seed: 3, wob: 0.1 }); c.fillStyle = '#7a4a2e'; c.fillRect(-1.2, 0, 2.4, 2.8); for (const [r, w, col] of [[3.7, 2.3, '#2a1a14'], [3.7, 1.2, '#cfae74']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(8.4, 4.6, r, 0, 6.3); c.stroke(); } }
function vfallCocoArt(c) { c = Quill.raw(c); const P = Quill.path(g => g.arc(0, 0, 13, 0, 6.3)); Quill.form(c, P, '#7d5636', { seed: 3, w: 1.8, size: [4, 14], a: 0.5 }); const L = []; for (let i = 0; i < 12; i++) { const a = i * 0.55; L.push([Math.cos(a) * 11, Math.sin(a) * 11, Math.cos(a + 0.5) * 7, Math.sin(a + 0.5) * 7]); } Quill.lines(c, L, 1, '#c79a68', { wob: 0.4 }); c.fillStyle = '#23150e'; for (const [x, y] of [[-4, -3], [3, -4], [0, 2]]) { c.beginPath(); c.ellipse(x, y, 1.9, 1.5, 0.3, 0, 6.3); c.fill(); } }

/* ---------- water ---------- */
const VFALL_K = QWater.FALL, VFALL_KC = { deep: '#1e434c', mid: '#4b8488', lite: '#94c2b8', foam: '#e8f4e6', line: '#122a31' };
// every stream of the great fall: [x, height of its top, of its foot, w]. Three come out of the cave's mouth; each belt of rock parts them again
const VFALL_STREAMS = [[596, 3484, 2132, 138], [768, 3484, 2708, 176], [928, 3484, 2152, 128], [672, 2700, 1474, 58], [874, 2700, 1434, 56],
  // over and between the rocks of the upper belt
  [556, 2132, 802, 74], [622, 2131, 1472, 50], [762, 2086, 1472, 62], [826, 2086, 1432, 46], [910, 2151, 1434, 54], [968, 2150, 814, 62],
  // the middle belt
  [606, 1470, 802, 58], [664, 1471, 14, 96], [728, 1470, 764, 44], [806, 1431, 764, 56], [868, 1431, 14, 104], [936, 1431, 814, 66],
  // the lowest one, down into the pool
  [552, 802, 14, 66], [606, 801, 14, 52], [718, 763, 14, 72], [790, 763, 14, 84], [922, 813, 14, 88], [974, 812, 14, 50]];
function vfallMist(x, y, w, h, a, col = '#f1f4ea') { if (a <= 0.01 || !Cam.see(x, y, Math.max(w, h) * Cam.z)) return; const g = ctx.globalAlpha; ctx.globalAlpha = g * a; ctx.drawImage(softPuff(col), x - w, y - h, w * 2, h * 2); ctx.globalAlpha = g; }
function vfallFalls(st, t, V) {
  for (const [x, h0, h1, w] of VFALL_STREAMS) QWater.fall(x, vfallY(h0), vfallY(h1), w, t + x * 0.01, VFALL_K, { splash: h1 > 20 });
  for (const [x, h0, , w] of VFALL_STREAMS) if (h0 < 3400) { const y = vfallY(h0), n = Math.max(3, Math.round(w / 17)); if (y > V.y - 30 && y < V.y + V.h + 30) for (let i = 0; i < n; i++) QWater.foam(x + ((i + 0.5) / n - 0.5) * w * 1.06, y - 1 + Math.sin(t * 7 + i * 2 + x) * 2, 11 + (i * 5 % 3) * 2, i, VFALL_K, 0.95, Math.sin(t * 2 + i) * 0.3); }
  // where it breaks on the rock the spray stands in the air
  VFALL_BELTS.forEach(([x, h, w], i) => { const y = vfallY(h); if (y < V.y - 120 || y > V.y + V.h + 120) return; for (let k = 0; k < 3; k++) { const u = (t * 0.2 + k / 3 + i * 0.13) % 1; vfallMist(x + (k - 1) * w * 0.3, y - 14 - u * 46, w * (0.5 + u * 0.35), 26 + u * 26, 0.34 * Math.sin(u * 3.14)); } });
}
// the river in the cave: back from the lip it lies still. front: the strip in front of who sits in it
function vfallRiver(t, front) {
  const y = vfallY(3486); if (!Cam.see(760, y, 420)) return;
  const s = JK.keep('vf|river' + (front ? 1 : 0), 660, 60, 20, 34, c => {
    c = Quill.raw(c); const K = VFALL_KC, y0 = front ? 2 : -28, y1 = front ? 15 : 6, g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, front ? K.mid : hexOf(qMix(K.deep, K.mid, 0.4))); g.addColorStop(1, front ? K.lite : K.mid); c.fillStyle = g; c.beginPath(); c.moveTo(-14, y1); for (let x = -14; x <= 636; x += 16) c.lineTo(x, y0 + (front ? Math.sin(x * 0.05) * 1.6 : (x < 40 ? (40 - x) * 0.16 : x > 580 ? (x - 580) * 0.16 : 0))); c.lineTo(636, y1); c.closePath(); c.fill();
    const R = Brush.rng(4), L = [], D = []; for (let i = 0; i < (front ? 26 : 46); i++) { const x = R(0, 590), y2 = R(y0 + 3, y1 - 2), l = R(18, 70); (i % 3 ? L : D).push([x, y2, x + l * 0.5, y2 + R(-1.4, 1.4), x + l, y2]); } Quill.lines(c, D, 1.6, rgbaOf(hexOf(K.line), 0.5), { smooth: true, wob: 0.4 }); Quill.lines(c, L, 1.4, rgbaOf(hexOf(K.foam), 0.6), { smooth: true, wob: 0.4, seed: 3 });
  }, 1.1); blitSprite(s, 460, y);
  const L = []; for (let i = 0; i < 9; i++) { const x = 500 + ((i * 97 + t * 14) % 520), yy = y + (front ? 6 : -20 + (i % 4) * 6); L.push([x - 16, yy, x, yy - 1.4, x + 18, yy]); } Quill.lines(ctx, L, 1.5, 'rgba(232,244,230,0.55)', { smooth: true, wob: 0, seed: 2, each: true });
}
// the stones of the lip, between which it goes over
function vfallLip(t) {
  const y = vfallY(3486); if (!Cam.see(760, y, 420)) return; blitSprite(JK.keep('vf|lip', 690, 120, 60, 50, c => { c = Quill.raw(c); for (const [x, s2, sd] of [[34, 62, 3], [-2, 44, 5], [212, 58, 4], [238, 36, 7], [396, 54, 6], [372, 34, 8], [544, 60, 9], [580, 46, 2]]) { QB.rock(c, x, 34, s2, { mid: '#6d8582', moss: '#4f7f5a' }, sd); } }, 1.1), 460, y);
  for (const [x, w] of [[596, 138], [768, 176], [928, 128]]) for (let i = 0; i < 5; i++) QWater.foam(x + (i / 4 - 0.5) * w * 0.82, y + 3 + Math.sin(t * 6 + i * 2) * 1.6, 7 + (i % 2) * 3, i, VFALL_K, 0.9);
}
// water that rises between the walls: its face from the surface at y down to the foot of the picture
function vfallFlood(st, t, V, y) {
  const y1 = V.y + V.h + 20; if (y > y1) return; const h0 = vfallH(y), A = [], B = []; for (let Y = y; Y <= y1 + 24; Y += 24) { const h = Math.max(3486, vfallH(Y)); A.push([vfallL(h) + 1, Y]); B.push([vfallR(h) - 1, Y]); } const L = A[0][0], R = B[0][0], K = VFALL_KC, wave = x => y + 9 + Math.sin(x * 0.045 + t * 5) * 3.4 + Math.sin(x * 0.11 - t * 7) * 1.6;
  const g = ctx.createLinearGradient(0, y, 0, y + 460); g.addColorStop(0, rgbaOf(hexOf(K.mid), 0.86)); g.addColorStop(0.16, rgbaOf(hexOf(qMix(K.mid, K.deep, 0.55)), 0.92)); g.addColorStop(1, rgbaOf(hexOf(qMix(K.deep, '#0c1c26', 0.4)), 0.98)); ctx.fillStyle = g; ctx.beginPath(); for (let x = L; x <= R; x += 14) ctx.lineTo(x, wave(x)); ctx.lineTo(R, wave(R)); for (const q of B) ctx.lineTo(...q); for (const q of A.slice().reverse()) ctx.lineTo(...q); ctx.closePath(); ctx.fill();
  // it boils: strands that turn, bubbles that climb, foam on top
  const S = [], D = []; for (let i = 0; i < 26; i++) { const u = (t * (0.35 + i % 5 * 0.07) + i * 0.381) % 1, x = L + (R - L) * (0.06 + 0.88 * ((i * 0.618) % 1)), yy = y + 380 - u * 350, l = 22 + i % 4 * 12; (i % 3 ? S : D).push([x, yy + l, x + Math.sin(i + t * 2) * 9, yy + l * 0.5, x + Math.sin(i * 2 + t * 2) * 6, yy]); } Quill.lines(ctx, S, 2.2, rgbaOf(hexOf(K.lite), 0.4), { smooth: true, wob: 0, seed: 3, each: true, a: 0.5, b: 0.5 }); Quill.lines(ctx, D, 2.4, rgbaOf(hexOf(K.line), 0.42), { smooth: true, wob: 0, seed: 4, each: true, a: 0.5, b: 0.5 });
  ctx.strokeStyle = rgbaOf(hexOf(K.foam), 0.65); ctx.lineWidth = 1.4; for (let i = 0; i < 22; i++) { const u = (t * (0.4 + i % 4 * 0.1) + i * 0.27) % 1, x = L + (R - L) * ((i * 0.733 + 0.05) % 1), r = 1.6 + i % 4; ctx.beginPath(); ctx.arc(x + Math.sin(t * 4 + i) * 4, y + 300 * (1 - u) + 14, r, 0, 6.3); ctx.stroke(); }
  const n = Math.round((R - L) / 25); for (let i = 0; i < n; i++) { const x = L + (R - L) * (i + 0.5) / n; QWater.foam(x + Math.sin(t * 2 + i) * 4, wave(x) - 1, 13 + (i * 7 % 5) * 1.8 + Math.sin(t * 5 + i * 2) * 1.6, i, K, 0.96, Math.sin(t + i) * 0.3); }
  Lumen.lamp((L + R) / 2, y + 30, 300, '#9fe0d8', 0.4);
}
// the pool at the foot of it all
function vfallPool(st, t, V) {
  const y = vfallY(16); if (V.y + V.h < y - 60) return; const K = VFALL_K;
  for (const i of [0, 1, 2]) { const x0 = -300 + i * 700; if (x0 > V.x + V.w || x0 + 700 < V.x) continue; blitSprite(JK.keep('vf|pool' + i, 702, 120, 1, 12, c => {
    c = Quill.raw(c); const R = Brush.rng(i + 3), g = c.createLinearGradient(0, -4, 0, 100); g.addColorStop(0, '#7fa8a2'); g.addColorStop(0.2, '#4d7f80'); g.addColorStop(1, '#1f444c'); c.fillStyle = g; c.fillRect(-1, 0, 702, 110); const all = (n, f) => { for (let k = 0; k < n; k++) f(R(-1, 701), k); };
    // the cliff and the white of the fall lie in it upside down
    all(70, () => { const X = R(0, 700), wx = X + x0, white = wx > 520 && wx < 990, land = wx > 0 && wx < 505 || wx > 1060 && wx < 1430; c.fillStyle = white ? 'rgba(240,244,232,0.2)' : land ? 'rgba(66,64,40,0.2)' : 'rgba(190,214,190,0.16)'; c.fillRect(X, R(0, 30), R(8, 30), R(30, 80)); });
    const L = [], D = []; all(90, (X, k) => { const y2 = 3 + Math.pow(R(), 1.5) * 100, l = (14 + y2 * 0.7) * R(0.6, 1.4); if (X + l < 700 && X > 2) (k % 3 ? L : D).push([X, y2, X + l * 0.5, y2 + R(-1.6, 1.6), X + l, y2]); }); Quill.lines(c, D, 1.8, 'rgba(24,52,58,0.6)', { smooth: true, wob: 0.5, seed: 3 }); Quill.lines(c, L, 1.7, 'rgba(236,242,226,0.55)', { smooth: true, wob: 0.5, seed: 4 });
  }, 1), x0, y); }
  const L = []; for (let i = 0; i < 26; i++) { const q = (i * 0.618) % 1, yy = y + 4 + q * q * 66, x = V.x - 60 + ((i * 131 + t * (10 + 22 * q) * (i & 1 ? 1 : -1)) % (V.w + 120) + V.w + 120) % (V.w + 120), l = 16 + q * 30; L.push([x - l, yy, x, yy + Math.sin(t * 2 + i) * 2, x + l, yy]); } Quill.lines(ctx, L, 1.8, 'rgba(244,247,234,0.6)', { smooth: true, wob: 0, seed: 5, each: true });
  for (const [x, h0, h1, w] of VFALL_STREAMS) if (h1 < 20) QWater.splash(x, y + 5, w * 1.15, t + x, K, { k: 1.1 });
  for (let i = 0; i < 11; i++) { const u = (t * (0.13 + (i % 4) * 0.03) + i * 0.171) % 1, x = 520 + (i * 71) % 480; vfallMist(x + (x - 756) * u * 0.8, y - 6 - u * 150, 90 + u * 90, 46 + u * 60, Math.sin(u * 3.14) * 0.3); }
  const lp = QWater.lily(K); for (let i = 0; i < 5; i++) { const x = 1050 + i * 92 + Math.sin(t * 0.5 + i) * 3, yy = y + 16 + (i % 2) * 20 + Math.sin(t * 1.6 + i), s = 1.1 + (i % 3) * 0.18; ctx.drawImage(lp, x - 32 * s, yy - 18 * s, 64 * s, 26 * s); }
  // the tree that came down goes under with a great splash
  if (st.tree && st.tree.done) { const u = (st.t - (st.tree.t1 || (st.tree.t1 = st.t))) / 1.5; if (u < 1) { for (let i = 0; i < 15; i++) { const a = -1.57 + (i / 14 - 0.5) * 2.1, v = 150 + (i * 37 % 60), x = 690 + Math.cos(a) * v * u * 1.3 + (i % 3 - 1) * 16, yy = y + Math.sin(a) * v * u * 1.5 + 330 * u * u; if (yy < y + 14) QWater.foam(x, yy, (25 + i * 7 % 15) * (1 - u * 0.5), i, K, Math.min(1, (1 - u) * 2.4), i + u * 2); } QWater.splash(690, y + 5, 200 + 120 * u, t, K, { k: 1.5 * (1 - u) }); } }
  // a fish leaps now and then
  for (let i = 0; i < 2; i++) { const u = (t * 0.21 + i * 0.47) % 1; if (u > 0.24) continue; const k = u / 0.24, x = 470 - i * 640 - k * 74 + (i ? 1300 : 0), yy = y + 6 - Math.sin(k * 3.14) * (62 + i * 20); ctx.save(); ctx.translate(x, yy); ctx.rotate(0.9 - k * 1.9); ctx.scale(-1, 1); blitSprite(vfallFish(i), 0, 0); ctx.restore(); if (k < 0.12 || k > 0.88) QWater.splash(x, y + 5, 16, t, K, { k: 0.8, rings: false }); }
}

/* ---------- what moves ---------- */
const vfallPic = (n, w, h, ox, oy, f, k = 1.1) => artSprite('v17f' + n, w, h, ox, oy, c => f(Quill.raw(c)), k);
// Old Croak in the water or in the air. o: { open 0..1, shut, look: [x, y], dizzy, full }
function vfallCroak(o, t, c = ctx) {
  const n = o.shut ? 0 : Math.round(clamp(o.open, 0, 1) * 4), br = Math.sin(t * (o.shut ? 1.5 : 3)), sp = vfallPic('croak' + (o.shut ? 'z' : n) + (o.full ? 'f' : ''), 420, 360, 210, 188, vfallCroakArt(n / 4, { shut: o.shut, full: o.full }), 1.15); c.save(); c.translate(0, 34); c.scale(1 - br * 0.004, 1 + br * 0.014); c.translate(0, -34); if (c === ctx) blitSprite(sp, 0, 0); else c.drawImage(sp, -210, -188, 420, 360);
  if (!o.shut) for (const s of [-1, 1]) { const x = s * 64, y = -112 - n / 4 * 27 * 1.04; if (o.dizzy) { c.strokeStyle = '#2a1d14'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); for (let a = 0; a < 12; a += 0.5) c.lineTo(x + Math.cos(a + t * 6 * s) * a * 1.5, y + Math.sin(a + t * 6 * s) * a * 1.5); c.stroke(); } else { const [lx, ly] = o.look || [0, -0.6], X = x + lx * 8, Y = y + ly * 7; c.fillStyle = '#1c140e'; c.beginPath(); c.ellipse(X, Y, 14, 7.6, 0, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,250,230,0.95)'; c.beginPath(); c.ellipse(X + 5, Y - 4, 3.6, 2.6, -0.4, 0, 6.3); c.fill(); } }
  c.restore();
}
function vfallToadDraw(st, t) {
  const T1 = st.toad, look = T1.g && T1.s !== 'sleep' ? [clamp((T1.g.x - T1.x) / 120, -1, 1), clamp((T1.g.y - T1.y) / 200, -1, 0.4)] : [Math.sin(t), -0.6]; ctx.save();
  if (T1.s === 'belly') { ctx.translate(T1.x, vfallY(7300) + 3); const k = T1.sq || 0, s = Math.sin(k * 9) * k * 0.2; ctx.scale(0.9 + s, 0.9 - s - k * 0.12); for (const [x, y, a] of [[-104, -78, -0.62], [-66, -96, -0.26], [74, -96, 0.3], [108, -76, 0.72]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.sin(t * 6 + x) * 0.14); blitSprite(vfallPic('leg', 80, 110, 40, 92, vfallLegArt), 0, 0); ctx.restore(); } blitSprite(vfallPic('belly' + (st.won ? 1 : 0), 420, 150, 225, 122, vfallBellyArt(!!st.won), 1.15), 0, 0); }
  else { ctx.translate(T1.x, T1.y); if (T1.s === 'fly') { ctx.translate(0, -30); ctx.rotate(T1.rot || 0); ctx.translate(0, 30); } const s = T1.s === 'sleep' ? 0.92 : 1; ctx.scale(s, s); vfallCroak({ open: T1.open, shut: T1.s === 'sleep', look, dizzy: T1.s === 'ouch', full: T1.s === 'fly' }, t); }
  ctx.restore();
}
// his tongue, and the ring that shows whom he aims at
function vfallTongue(st, t, tip) {
  const T1 = st.toad, on = T1.s === 'lick' || T1.s === 'held'; if (T1.s === 'aim' && !tip) { const k = T1.t / 1.12; vfallAim(T1.ax, T1.ay, 46 - k * 22, t, k); return; }
  if (!on || !tip) return; const u = T1.s === 'held' ? 1 : T1.t < 0.13 ? T1.t / 0.13 : clamp(1 - (T1.t - 0.2) / 0.2, 0, 1), x0 = T1.x, y0 = T1.y + 30, x = x0 + (T1.ax - x0) * u, y = y0 + (T1.ay - y0) * u, w = T1.s === 'held' ? Math.sin(t * 50) * 5 : 0, k = T1.s === 'held' ? 0.72 : 1, mx = (x0 + x) / 2 + w + (x - x0) * 0.12, my = (y0 + y) / 2, dx = x - x0, dy = y - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, P = [], N = 14;
  const strip = (a, b, col) => { ctx.fillStyle = col; ctx.beginPath(); for (const s of [0, 1]) for (let i = 0; i <= N; i++) { const v = s ? 1 - i / N : i / N, X = (1 - v) * (1 - v) * x0 + 2 * v * (1 - v) * mx + v * v * x, Y = (1 - v) * (1 - v) * y0 + 2 * v * (1 - v) * my + v * v * y, q = (7 + 15 * Math.pow(1 - v, 2.2)) * k * (s ? b : a); ctx.lineTo(X + nx * q, Y + ny * q); } ctx.closePath(); ctx.fill(); };
  strip(-1.18, 1.18, '#4a1a20'); strip(-1, 1, '#b9605e'); strip(-1, -0.35, 'rgba(90,30,36,0.5)'); strip(0.35, 0.72, 'rgba(246,190,174,0.75)'); ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(dy, dx)); blitSprite(vfallTip(), 0, 0); ctx.restore();
}
// a ring that closes on whoever is aimed at: two pen strokes that turn
function vfallAim(x, y, r, t, k) { const L = [], a0 = t * 2.4; for (let i = 0; i < 4; i++) { const q = []; for (let j = 0; j <= 7; j++) { const a = a0 + i * 1.571 + j / 7 * 1.2; q.push(x + Math.cos(a) * r, y + Math.sin(a) * r); } L.push(q); } Quill.lines(ctx, L, 7, 'rgba(48,18,14,0.7)', { smooth: true, wob: 0, seed: 1, each: true, a: 0.2, b: 0.3 }); Quill.lines(ctx, L, 4.4, k > 0.6 ? '#f0603c' : '#e8a048', { smooth: true, wob: 0, seed: 1, each: true, a: 0.2, b: 0.3 }); }
// Tico the toucan, who shows the way down
function vfallTico(x, y, t, d, s = 1.35) {
  const ink = '#1c1416', body = vfallPic('tico', 110, 60, 52, 32, c => {
    const T2 = Quill.path(g => { g.moveTo(-12, 0); g.lineTo(-44, 9); g.lineTo(-46, 15); g.lineTo(-38, 15); g.lineTo(-10, 8); g.closePath(); }); Quill.form(c, T2, '#2c2d33', { seed: 2, w: 1.5, size: [4, 14] }); const B = Quill.path(g => { g.moveTo(-18, 2); g.bezierCurveTo(-12, -12, 2, -13, 8, -15); g.bezierCurveTo(16, -21, 27, -17, 25, -6); g.bezierCurveTo(24, 8, 8, 14, -4, 12); g.quadraticCurveTo(-14, 10, -18, 2); g.closePath(); }); Quill.form(c, B, '#33343b', { seed: 3, w: 1.7, size: [5, 16], a: 0.5 });
    const F = Quill.path(g => { g.moveTo(10, -10); g.bezierCurveTo(18, -16, 26, -10, 24, -2); g.bezierCurveTo(22, 7, 12, 8, 8, 4); g.quadraticCurveTo(5, -3, 10, -10); g.closePath(); }); Quill.form(c, F, '#efe6cf', { seed: 4, w: 1.1, size: [3, 9], a: 0.3 }); Quill.lines(c, [[8, 5, 13, 8, 19, 5]], 2.4, '#b5432e', { wob: 0.2 });
    const K = Quill.path(g => { g.moveTo(23, -15); g.bezierCurveTo(38, -23, 54, -14, 53, 4); g.quadraticCurveTo(47, -3, 38, -3); g.lineTo(24, -2); g.closePath(); }); Quill.form(c, K, '#d98a34', { seed: 5, w: 1.7, size: [4, 16], a: 0.4 }); c.fillStyle = '#2a1a18'; c.beginPath(); c.moveTo(46, -13); c.quadraticCurveTo(55, -7, 53, 4); c.quadraticCurveTo(49, -2, 44, -3); c.closePath(); c.fill(); Quill.lines(c, [[25, -8, 38, -8, 48, -4]], 1.4, ink, { wob: 0.2 }); Quill.lines(c, [[28, -15, 38, -17, 45, -14]], 1.6, '#f4d58a', { wob: 0.2 });
    const E = Quill.path(g => g.arc(19, -10, 4.2, 0, 6.3)); Quill.fill(c, E, '#4f8fae'); Quill.ink(c, E, 1, ink, { seed: 6 }); c.fillStyle = '#16100e'; c.beginPath(); c.arc(19.6, -10, 2.3, 0, 6.3); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(20.4, -10.9, 0.8, 0, 6.3); c.fill();
  }, 1.5), wing = vfallPic('ticow', 66, 34, 58, 14, c => { const P = Quill.path(g => { g.moveTo(4, -5); g.bezierCurveTo(-14, -13, -38, -9, -54, 2); g.lineTo(-44, 4); g.lineTo(-46, 9); g.lineTo(-34, 8); g.lineTo(-34, 13); g.lineTo(-22, 10); g.quadraticCurveTo(-6, 13, 5, 6); g.closePath(); }); Quill.form(c, P, '#2a2b31', { seed: 7, w: 1.6, size: [5, 18], a: 0.5 }); Quill.lines(c, [[-2, 0, -20, -2, -44, 3], [-4, 4, -18, 4, -34, 8]], 1.2, 'rgba(180,186,200,0.6)', { wob: 0.3 }); }, 1.5);
  const f = Math.sin(t * 12); ctx.save(); ctx.translate(x, y + f * 2); ctx.scale(d * s, s); ctx.save(); ctx.translate(2, -4); ctx.rotate(0.5 + f * 0.7); ctx.scale(0.9, 0.9); ctx.globalAlpha *= 0.9; blitSprite(wing, 0, 0); ctx.restore(); blitSprite(body, 0, 0); ctx.save(); ctx.translate(-1, -3); ctx.rotate(0.35 + f * 0.8); blitSprite(wing, 0, 0); ctx.restore(); ctx.restore();
}
function vfallRope(st, t) {
  if (st.blast) return; // (the blast shook it off)
  const [a, b] = st.q, x0 = a.x, y0 = a.y + 7, x1 = b.x, y1 = b.y + 7, d = Math.hypot(x1 - x0, y1 - y0), sag = Math.max(0, VFALL.L - d) * 0.42, tight = a.s === 'hang' || b.s === 'hang' || a.taut > 0 || b.taut > 0, mx = (x0 + x1) / 2 + (tight ? Math.sin(t * 60) * 1.4 : 0), my = (y0 + y1) / 2 + (tight ? 0 : sag * 2), at = u => [(1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * mx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * my + u * u * y1];
  ctx.lineCap = 'round'; for (const [w, col] of [[7, '#33241c'], [4.8, tight ? '#e3ab5e' : '#c7a468'], [1.4, 'rgba(255,240,204,0.65)']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0 - (w < 2 ? 1.2 : 0)); ctx.quadraticCurveTo(mx, my - (w < 2 ? 1.2 : 0), x1, y1 - (w < 2 ? 1.2 : 0)); ctx.stroke(); }
  // its twist
  const n = Math.round(clamp(d + sag, 30, 420) / 7); ctx.strokeStyle = 'rgba(96,58,30,0.85)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 1; i < n; i++) { const [x, y] = at(i / n), [u, v] = at((i + 0.4) / n), l = Math.hypot(u - x, v - y) || 1, tx = (u - x) / l, ty = (v - y) / l; ctx.moveTo(x - ty * 2.3 - tx * 1.8, y + tx * 2.3 - ty * 1.8); ctx.lineTo(x + ty * 2.3 + tx * 1.8, y - tx * 2.3 + ty * 1.8); } ctx.stroke();
}
function vfallHero(st, q, t) {
  const p = G.players[q.k], o = st.q[1 - q.k], S = VFALL.S; if (q.s === 'fly' && q.f.how === 'gulp') return; if (q.safe > 0 && q.stun <= 0 && q.safe < 1.3 && !st.won && Math.floor(t * 14) % 2) ctx.globalAlpha = 0.7;
  const thr = q.s === 'fly', wet = vfallWet(q.x, vfallH(q.y)); let pose = null, mood = null, rot = q.rot || 0; if (q.s === 'grip') pose = q.brace ? 'hang' : 'climb'; else if (q.s === 'hang') { pose = 'hang'; rot = clamp(Math.atan2(q.x - o.x, q.y - o.y) * -1, -1.3, 1.3); } else if (q.s === 'glide') { pose = 'hang'; rot = clamp(q.vx * 0.0009, -0.3, 0.3); } else if (thr) pose = q.f.how === 'carry' ? 'hang' : 'cheer'; if (st.won) pose = q.s === 'air' || Math.sin(t * 6 + q.k) > 0 ? 'cheer' : null;
  if (q.stun > 0) mood = 'dizzy'; else if (q.brace) mood = 'fierce'; else if (st.won || q.s === 'glide' || thr) mood = 'happy'; else if (st.surge.s === 'warn' && wet || st.toad.s === 'aim' && st.toad.g === q || q.s === 'hang' && q.at < 0.5) mood = 'scared'; else if (o.s === 'hang') mood = 'fierce';
  if (q.s === 'glide') { ctx.save(); ctx.translate(q.x, q.y - 44); ctx.rotate(rot + Math.sin(t * 3 + q.k) * 0.08); ctx.strokeStyle = '#33241c'; ctx.lineCap = 'round'; ctx.lineWidth = 3.4; ctx.beginPath(); for (const s of [-1, 1]) { ctx.moveTo(s * 34, -14); ctx.lineTo(s * 8, 26); } ctx.stroke(); ctx.strokeStyle = '#a58a52'; ctx.lineWidth = 1.6; ctx.stroke(); blitSprite(vfallWing(), 0, 6); ctx.restore(); }
  const strain = q.brace ? Math.sin(t * 40) * 0.8 : 0; ctx.save(); ctx.translate(q.x + strain, q.y + VFALL.foot); if (rot) { ctx.translate(0, -VFALL.foot); ctx.rotate(rot); ctx.translate(0, VFALL.foot); }
  const moving = Math.abs(q.vx) + Math.abs(q.vy) > 20, c = Object.assign({}, p, { alive: true, x: -11, y: -26, vx: q.s === 'stand' || q.s === 'air' ? q.vx : 0, vy: q.s === 'grip' ? (moving ? -120 : 0) : q.vy, face: q.face, pose, mood, grounded: q.s === 'stand', tileGround: q.s === 'stand', stun: 0, noShade: q.s !== 'stand', gaze: q.s === 'grip' && !q.brace ? [q.vx ? Math.sign(q.vx) : 0, -0.7] : undefined, sx: 1 + q.sq * 0.12, sy: 1 - q.sq * 0.14 }); ctx.scale(S, S); drawPlayer(c);
  blitSprite(vfallPic('belt', 34, 18, 17, 7, vfallBeltArt, 1.4), 0, -9); ctx.restore(); ctx.globalAlpha = 1;
  if (q.brace) { const L = []; for (let i = 0; i < 4; i++) { const a = 0.785 + i * 1.571, r = 31 + Math.sin(t * 16) * 2, z = []; for (let j = 0; j <= 5; j++) z.push(q.x + Math.cos(a - 0.34 + j * 0.136) * r, q.y + Math.sin(a - 0.34 + j * 0.136) * r); L.push(z); } Quill.lines(ctx, L, 3.6, hexOf(PCOL[q.k]), { smooth: true, wob: 0, seed: 2, each: true, a: 0.4, b: 0.4 }); }
}

const vfallFish = i => vfallPic('fish' + i, 50, 26, 25, 13, c => { const P = Quill.path(g => { g.moveTo(18, 0); g.quadraticCurveTo(6, -9, -8, -2); g.lineTo(-19, -8); g.lineTo(-15, 0); g.lineTo(-19, 7); g.lineTo(-8, 2.4); g.quadraticCurveTo(6, 8, 18, 0); g.closePath(); }); Quill.form(c, P, i ? '#b06a3c' : '#c99a4a', { seed: i + 2, w: 1.4, size: [3, 9] }); c.fillStyle = '#20180f'; c.beginPath(); c.arc(12, -1.4, 1.4, 0, 6.3); c.fill(); Quill.lines(c, [[6, -4, 4, 0, 6, 4]], 1, '#3a2316', {}); });
const vfallBead = k => vfallPic('bead' + k, 30, 40, 15, 25, c => { Quill.lines(c, [[0, -24, 0, -8]], 2.4, '#33241c', { wob: 0.2 }); const P = Quill.path(q => q.arc(0, 0, 9.5, 0, 6.3)); Quill.form(c, P, k < 2 ? hexOf(PCOL[k]) : '#6d5a46', { seed: 3 + k, w: 1.8, size: [4, 9], a: 0.4 }); }); // (2: not rung yet)
const vfallTrunk = () => vfallPic('trunk', 330, 190, 150, 95, c => { QB.limb(c, [-130, 10, -60, 0, 10, 4, 90, -6], 40, 24, '#7d6248', 3, { gnarl: 0.8 }); for (const [a, l] of [[2.4, 50], [3.1, 44], [3.8, 48]]) QB.limb(c, [-124, 8, -124 + Math.cos(a) * l * 0.6, 8 + Math.sin(a) * l * 0.7, -124 + Math.cos(a) * l * 0.8, 8 + Math.sin(a) * l], 13, 3, '#7d6248', l, { gnarl: 1.4 }); const R = Brush.rng(4); QB.leaves(c, [...QB.bough(R, 116, -26, 46, 1, 7), ...QB.bough(R, 104, 28, 36, 0, 6)], QB.pal({ leaf: '#6f8f3e' }), { l: 11, seed: 4 }); });
const vfallTip = () => vfallPic('tip', 56, 50, 28, 25, c => { const Q = Quill.path(g => { g.moveTo(-15, -6); g.bezierCurveTo(-4, -22, 20, -18, 20, 0); g.bezierCurveTo(20, 18, -4, 22, -15, 6); g.closePath(); }); Quill.form(c, Q, '#c46a66', { seed: 4, w: 2, size: [5, 16], a: 0.4 }); c.fillStyle = 'rgba(252,214,196,0.7)'; c.beginPath(); c.ellipse(6, -8, 7, 3, 0.4, 0, 6.3); c.fill(); });
const vfallWing = () => vfallPic('leafw', 150, 90, 75, 66, vfallWingArt), vfallCoco = () => vfallPic('coco', 34, 34, 17, 17, vfallCocoArt);

/* ---------- the whole picture ---------- */
const VFALL_LOOKS = {
  out: { deep: 0.1, soft: 0.08, haze: 0.02, shadow: 0.24, dayCol: '#fff8ea', sun: [760, 90], sunCol: '#ffefc4', rays: 0.36, mist: 0.03, mistCol: '#eaf0dc', shadowTint: '#1f3a3a', vignette: 0.2 },
  cave: { day: 0.86, deep: 0.12, soft: 0.08, haze: 0.03, dayCol: '#dcefe4', rays: 0, mist: 0.06, mistCol: '#7fb0a4', shadowTint: '#0c2228', vignette: 0.34, bloom: 0.2 },
  flood: { day: 0.86, deep: 0.12, soft: 0.08, haze: 0.03, dayCol: '#dbe8f0', rays: 0, mist: 0.08, mistCol: '#7fa8b4', shadowTint: '#0e2030', vignette: 0.36, bloom: 0.2 },
  top: { deep: 0.08, soft: 0.08, haze: 0.02, shadow: 0.22, dayCol: '#fff0e0', sun: [250, 170], sunCol: '#ffd9a0', rays: 0.4, mist: 0.02, mistCol: '#f4d8b8', shadowTint: '#43262a', vignette: 0.18 },
};
// what comes into sight next: the painters in the background get to it first
function vfallAhead(st, V) {
  JKept.tick++; const T1 = st.toad, up = T1.s === 'fly' || st.blast ? 1100 : 560; vfallRock('back', { x: V.x, y: V.y - up, w: V.w, h: up }, true); vfallRock('front', { x: V.x, y: V.y - up, w: V.w, h: up }, true);
  vfallRock('back', { x: V.x - 200, y: V.y, w: V.w + 400, h: V.h + 200 }, true); vfallRock('front', { x: V.x - 200, y: V.y, w: V.w + 400, h: V.h + 200 }, true);
}
// the painters look through the level once before it starts (js/painters.js): name them what only shows up later
function vfallScout(st) {
  const T1 = st.toad; for (let i = 0; i < 5; i++) for (const full of [false, true]) vfallCroak({ open: i / 4, full }, 0); vfallCroak({ shut: true }, 0); for (const won of [0, 1]) vfallToadDraw({ toad: { s: 'belly', x: T1.x }, won }, 0); vfallTip(); vfallTico(0, 0, 0, 1); vfallWing(); vfallCoco(); vfallTrunk(); for (const k of [0, 1, 2]) vfallBead(k); for (const i of [0, 1]) vfallFish(i); JK.keep('vf|bow', 560, 300, 280, 280, vfallBowArt, 0.6);
}
function vfallPlank(l) { const w = l.x1 - l.x0; if (l.i === 0) blitSprite(vfallPic('shore', w + 130, 230, 70, 90, vfallShoreArt(w)), l.x0, l.y); else if (l.i === 3) blitSprite(vfallPic('floor3', w + 90, 90, 50, 46, c => { const cols = ['#1f4438', '#356a52', '#6b9a68'], F = x => 3 + Math.sin(x * 0.04) * 1.5; QB.stones(c, 18, 2, w - 60, 17, '#7f938e', 6, { row: 17 }); QB.grass(c, -34, w + 14, x => F(x) + 3, 10, cols, 3); vfallMoss(c, -34, w + 14, x => F(x) + 5, cols, 5, 12); QB.fern(c, 6, 4, 30, { leaf: '#3f8468' }, 4); for (const [d, z] of [[-12, 16], [0, 24], [12, 14]]) QB.mushroom(c, w - 26 + d, 5, z, { cap: '#66c2ae', stalk: '#cfdccc' }, z); }), l.x0, l.y); else if (l.i < 5) { const x0 = l.i === 4 ? l.x0 - 44 : l.x0; blitSprite(vfallPic('ledge' + l.i, l.x1 - x0 + 90, 250, 45, 50, vfallLedgeArt(l.x1 - x0, l.h, l.i)), x0, l.y); } }
// where the post of a camp stands
const vfallPost = l => (l.camp === 4 ? l.x0 + 34 : l.camp === 3 ? l.x0 + 60 : l.camp === 1 ? l.x0 + 215 : l.x0 + 40);
function vfallDraw(st) {
  const C = st.C, t = st.t, V = Cam.view(), see = (x, y, r = 120) => x > V.x - r && x < V.x + V.w + r && y > V.y - r && y < V.y + V.h + r, hM = vfallH(V.y + V.h / 2), Q = st.q, T1 = st.toad, lip = vfallY(3486); JK.light(st, hM < 3380 ? VFALL_LOOKS.out : hM < 4800 ? VFALL_LOOKS.cave : hM < 6700 ? VFALL_LOOKS.flood : VFALL_LOOKS.top); Lumen.mark(); if (Quill.scouting) vfallScout(st); else vfallAhead(st, V);
  // the wall behind, the river in the cave, the great fall
  vfallRock('back', V); for (const s of VFALL_SPRINGS) if (s[4] === 'back') QWater.fall(s[0], vfallY(s[1]), Math.min(vfallY(s[2]), st.water ? vfallY(st.water) + 8 : 1e9), s[3], t + s[0], VFALL_KC);
  VFALL_WINDOWS.forEach(([x, h, w, l], i) => { const y = vfallY(h); if (!see(x, y, l)) return; ctx.save(); ctx.beginPath(); vfallWorn(ctx, VFALL_WINDOWS[i], VFALL_WPTS[i]); ctx.clip(); QWater.fall(x + w * 0.12, y - l * 0.66, y + l * 0.62, w * 0.34, t + i * 3, VFALL_K, { splash: false }); ctx.fillStyle = 'rgba(232,238,218,0.22)'; ctx.fillRect(x - w * 0.6, y - l * 0.6, w * 1.2, l * 1.2); ctx.restore(); Lumen.lamp(x, y, l * 1.1, '#e4f2dc', 0.5); JK.shaft(x, y - l * 0.3, w * 0.4, x + 40, y + l * 1.5, w * 0.95, 0.12, '226,240,216'); });
  if (see(840, vfallY(4400), 420)) { QWater.fall(905, vfallY(4730), vfallY(4309), 30, t, VFALL_KC); blitSprite(vfallPic('flume', 260, 130, 130, 50, vfallFlumeArt), 840, vfallY(4296)); const L = []; for (let i = 0; i < 5; i++) { const u = (t * 0.7 + i / 5) % 1, x = 920 - u * 170; L.push([x + 12, vfallY(4306) + (920 - x) * 0.135, x - 12, vfallY(4306) + (944 - x) * 0.135]); } Quill.lines(ctx, L, 1.8, 'rgba(240,248,236,0.8)', { wob: 0, each: true }); }
  if (V.y < lip + 60) vfallRiver(t, false);
  if (V.y + V.h > lip - 30) vfallFalls(st, t, V);
  // the wheel's trestle stands in the river, behind Old Croak
  if (see(822, vfallY(3800), 520)) { const wy = vfallY(4080); blitSprite(JK.keep('vf|trestle', 200, 660, 100, 26, vfallTrestleArt(596), 1.1), 822, wy); }
  if (T1.s === 'sleep' && see(640, vfallY(3500), 260)) { T1.x = 640; T1.y = vfallY(3492); vfallToadDraw(st, t); for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3) % 1; ctx.globalAlpha = Math.sin(u * 3.14); text('Z', 710 + u * 50 + Math.sin(u * 9) * 8, T1.y - 130 - u * 110, 20 + u * 16, '#e8f0dc', 'center'); } ctx.globalAlpha = 1; }
  if (V.y < lip + 60 && V.y + V.h > lip - 60) { vfallRiver(t, true); vfallLip(t); }
  // the cliff itself
  vfallRock('front', V); for (const s of VFALL_SPRINGS) if (s[4] === 'front') QWater.fall(s[0], vfallY(s[1]), vfallY(s[2]) - 3, s[3], t + s[0], VFALL_K);
  if (T1.s === 'fly' || T1.s === 'belly') vfallToadDraw(st, t);
  // the wheel: a trough brings the spring to the side that goes down, and its paddles spill into the river
  if (see(822, vfallY(4080), 300)) { const wy = vfallY(4080); for (const p of C.pads) { const x = (p.x0 + p.x1) / 2, h = vfallH(p.y1); if (x < 800 && h < 4110 && h > 3700) QWater.fall(p.x0 + 14, p.y1 - 3, vfallY(3491), 11, t + p.n * 1.7, VFALL_KC); } ctx.save(); ctx.translate(822, wy); ctx.rotate(-t * 0.52); blitSprite(vfallPic('wheel', 320, 320, 160, 160, vfallWheelArt), 0, 0); ctx.restore(); QWater.fall(746, vfallY(4287), vfallY(4182), 22, t, VFALL_KC, { splash: false }); for (let i = 0; i < 4; i++) QWater.foam(738 + i * 7, vfallY(4186) + Math.sin(t * 9 + i * 2) * 4, 8 + i % 2 * 3, i, VFALL_KC, 0.9); if (Math.random() < 0.3) FX.splash(746, vfallY(4186), 0.15, '#e6f0e4'); }
  for (const l of C.ledges) { const w = l.x1 - l.x0; if (!see((l.x0 + l.x1) / 2, l.y, w / 2 + 160)) continue; vfallPlank(l); if (l.camp && l.camp < 5) { const x = vfallPost(l), y = l.y + 4; blitSprite(vfallPic('totem', 120, 160, 60, 146, vfallTotemArt), x, y); if (l.lit) JK.torch(x, y - 132, 1.1); } }
  // creepers, logs and paddles
  for (const p of C.P) {
    const w = p.x1 - p.x0, h = p.y1 - p.y0, x = (p.x0 + p.x1) / 2, y = (p.y0 + p.y1) / 2; if (!see(x, y, h / 2 + 90) || p.off && p.k !== 'dry' && (p.k !== 'log' || p.h > 3452 && p.h > 3500 || p.h < 2725 && (p.x > 690 && p.x < 860 || p.h < 2520))) continue; if (p.k === 'log' && p.h < 2725 && p.h > 2722 && p.x > 690 && p.x < 860) FX.shards(x, y, 3, ['#6b4a34', '#a57a50', '#5f8a44'], 300);
    if (p.k === 'log') { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2 + p.n) * 0.05); blitSprite(vfallPic('log', 176, 96, 88, 50, vfallLogArt), 0, 0); ctx.restore(); if (!p.off) for (let i = 0; i < 6; i++) QWater.foam(x - 62 + i * 25, y - 24 - Math.abs(Math.sin(t * 9 + i * 2)) * 7, 9 + (i % 3) * 3, i, VFALL_K, 0.92); }
    else if (p.k === 'pad') blitSprite(vfallPic('pad', 96, 76, 48, 38, vfallPadArt), x, y);
    else { const dry = p.k === 'dry', sh = dry && p.t > 0 && !p.off ? Math.sin(t * 60) * Math.min(3, p.t) : 0; ctx.save(); if (p.off) { const u = t - p.t0; if (p.t > 5.6) { ctx.globalAlpha = (p.t - 5.6) / 0.6; } else if (u > 1.2) { ctx.restore(); continue; } else { ctx.globalAlpha = 1 - u / 1.2; ctx.translate(0, 500 * u * u); } } blitSprite(vfallPic((dry ? 'dry' : 'vine') + p.i, w + 110, h + 74, 55, 34, vfallMatArt(w, h, p.i * 3, dry)), p.x0 + sh, p.y0); ctx.restore(); }
  }
  // the monkeys, each on a tree that grows out of the edge of the rock
  for (const m of C.monkeys) if (see(m.x, m.y, 220)) {
    ctx.save(); ctx.translate(m.x, m.y + 6); ctx.scale(m.d < 0 ? 1 : -1, 1); blitSprite(vfallPic('perch' + m.i, 340, 250, 130, 130, vfallPerchArt(m.i + 2)), 0, 0); ctx.restore();
    if (m.s === 'dizzy') { ctx.save(); ctx.translate(m.x, m.y + 6); ctx.rotate(Math.sin(t * 3) * 0.16); JK.monkey(0, 0, 1.5, t, { flip: m.d < 0 }); ctx.restore(); for (let i = 0; i < 3; i++) vfallStar(m.x + Math.cos(t * 5 + i * 2.1) * 22, m.y - 66 + Math.sin(t * 5 + i * 2.1) * 6, 5); } else { JK.monkey(m.x, m.y + 4, 1.5, t, { flip: m.d < 0, arm: m.s === 'aim' ? 1 : 0.2 }); if (m.s === 'aim') { blitSprite(vfallCoco(), m.x + m.d * 24, m.y - 40); vfallAim(m.g.x, m.g.y, 22 + Math.max(0, m.t) * 40, t, 1 - m.t); } }
  }
  for (const n of C.N) if (!n.got && see(n.x, n.y, 30)) { ctx.save(); ctx.translate(n.x, n.y + Math.sin(t * 3 + n.i) * 3); const s = n.k === 'mango' ? 1.7 : 1.35; ctx.scale(s, s); PICKUP_ART[n.k](ctx, t + n.i); ctx.restore(); }
  // the sun gong on the summit
  if (hM > 6700) { const X = 800, Y = vfallY(7300), g = st.gong; vfallSummit(V); blitSprite(vfallPic('frame', 310, 410, 155, 386, vfallGongFrameArt), X, Y + 4); ctx.save(); ctx.translate(X, Y - 250); ctx.scale(1 + Math.sin(g.sw * 22) * g.sw * 0.09, 1 + Math.sin(g.sw * 26) * g.sw * 0.05); blitSprite(vfallPic('gong', 140, 140, 70, 70, vfallGongArt, 1.2), 0, 0); ctx.restore(); for (const k of [0, 1]) { const x = X - 15 + k * 30, y = Y - 168; blitSprite(vfallBead(g.hit[k] ? k : 2), x, y); if (g.hit[k]) Lumen.lamp(x, y, 60, PCOL[k], 0.6); } Lumen.lamp(X, Y - 250, 150, '#ffd87a', 0.3 + g.sw * 0.4); }
  if (st.tree && !st.tree.done) { const q = st.tree; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); blitSprite(vfallTrunk(), 0, 0); ctx.restore(); for (let i = 0; i < 4; i++) QWater.foam(q.x - 90 + i * 60, q.y - 26, 16, i, VFALL_K, 0.9); }
  if (st.blast && st.blast < 4.4) vfallSpout(st, t);
  vfallRope(st, t); for (const q of Q) vfallHero(st, q, t);
  // the water that climbs the chimney, with him in it
  if (T1.s !== 'sleep' && st.water && hM < 7000 && T1.s !== 'belly') { if (T1.s !== 'fly') { vfallTongue(st, t, 0); vfallToadDraw(st, t); vfallTongue(st, t, 1); } vfallFlood(st, t, V, vfallY(st.water)); }
  // light underground
  if (hM > 3400 && hM < 6750) { for (const q of Q) Lumen.lamp(q.x, q.y - 6, 190, '#ffe2a8', 0.75); for (let i = 0; i < 26; i++) { const h = hash(i, 5) >>> 0, x = 340 + h % 1060, hh = 3560 + (h >>> 9) % 3000; if ((hh > 4740 && x > 770) || !see(x, vfallY(hh), 60)) continue; const X = x + Math.sin(t * 0.5 + i) * 16, y = vfallY(hh) + Math.cos(t * 0.4 + i * 2) * 11, k = 0.5 + 0.5 * Math.sin(t * 1.4 + i); ctx.fillStyle = `rgba(214,240,170,${0.4 + 0.5 * k})`; ctx.beginPath(); ctx.arc(X, y, 1.8 + k * 0.8, 0, 6.3); ctx.fill(); if (i % 2 === 0) Lumen.lamp(X, y, 60, '#d6f0a8', 0.3 * k + 0.1); } }
  for (const m of C.monkeys) if (m.c && m.c.x) { ctx.save(); ctx.translate(m.c.x, m.c.y); ctx.rotate(m.c.r); blitSprite(vfallCoco(), 0, 0); ctx.restore(); }
  for (const b of st.bits) { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.t * 9); ctx.globalAlpha = Math.min(1, (1.4 - b.t) * 3); PICKUP_ART.banana(ctx, 0); ctx.restore(); }
  if (st.tico) { const x = (Q[0].x + Q[1].x) / 2, y = Math.min(Q[0].y, Q[1].y) - 74; vfallTico(x, y, t, Q[0].vx < 0 ? -1 : 1); }
}
// trees and old stones round the clearing on top
function vfallSummit(V) {
  const Y = vfallY(7300); blitSprite(JK.keep('vf|top0', 780, 520, 540, 490, c => { c = Quill.raw(c); JK.giant(c, -190, 10, 350, 66, { leaf: '#7d9440', trunk: '#8a7258' }, 4); JK.banana(c, 20, 6, 120, 3, '#7d9a44'); JK.monstera(c, 92, 8, 64, 5, '#6f8a42'); QB.fern(c, 150, 6, 50, { leaf: '#7d9440' }, 4); QB.rock(c, 60, 12, 52, { mid: '#a08c6c', moss: '#7d8a44' }, 5); }, 1.1), 250, Y); blitSprite(JK.keep('vf|top1', 700, 520, 220, 490, c => { c = Quill.raw(c); JK.giant(c, 190, 10, 330, 60, { leaf: '#849a44', trunk: '#8a7258' }, 7); JK.column(c, -120, -120, 6, 36, '#b39f7e', 5, { vine: 0.6 }); QB.stones(c, -86, -22, 74, 28, '#b39f7e', 7, { row: 28, moss: 0.4 }); JK.heliconia(c, 40, 8, 90, 4, '#7d9440', '#c04a30'); QB.fern(c, -20, 6, 48, { leaf: '#7d9440' }, 6); }, 1.1), 1190, Y);
}
// the water that carries them out of the spout and up into the sky
function vfallSpout(st, t) {
  const Q = st.q, y1 = Math.min(Q[0].y, Q[1].y) + 40, y0 = vfallY(st.water || 6560) + 12, k = clamp(st.blast < 2.4 ? 1 : 1 - (st.blast - 2.4) / 2, 0, 1), w = 54 * k, top = y1 + (1 - k) * 900; if (top > y0 - 30 || w < 4) return; const V = Cam.view(), a = Math.min(y0, V.y + V.h + 160), b = Math.max(top, V.y - 160); if (a - b < 20) return;
  QWater.stream((s, off) => [575 + off + Math.sin(s * 0.011 + t * 9) * 5 * k, s], s => w * (0.86 + 0.5 * clamp((top + 260 - s) / 260, 0, 1)), a, b, t, VFALL_K, { speed: 900 });
  for (let i = 0; i < 13; i++) { const q = t * 6 + i; QWater.foam(575 + Math.sin(q * 1.7) * w * 1.4, top + Math.abs(Math.cos(q)) * 40, (20 + (i % 4) * 8) * (0.5 + k * 0.5), i, VFALL_K, 0.95, Math.sin(q) * 0.4); }
}
const vfallBowArt = c => { c = Quill.raw(c); for (const [r, col] of [[262, '196,84,70'], [252, '214,140,74'], [242, '222,196,104'], [232, '128,170,112'], [222, '96,146,176'], [212, '122,104,160']]) for (const [w, a] of [[17, 0.1], [11, 0.16]]) { c.strokeStyle = `rgba(${col},${a})`; c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 3.3, 6.1); c.stroke(); } };
// what stands in front: a thin veil of water, the surge, the pool
function vfallFront(st) {
  const t = st.t, V = Cam.view(), lip = vfallY(3486), pool = vfallY(16), s = st.surge;
  if (V.y + V.h > lip) for (const q of st.q) if (vfallWet(q.x, vfallH(q.y)) && q.s !== 'fly') { // it breaks on their heads
    const L = []; for (const d of [-1, 1]) for (const m of [1, 0.62]) L.push([q.x + d * 2, q.y - 33 - m * 4, q.x + d * 17 * m, q.y - 37 - m * 5 - Math.sin(t * 20 + m * 4) * 2, q.x + d * 30 * m, q.y - 21, q.x + d * 34 * m, q.y + 2]); Quill.lines(ctx, L, 4, 'rgba(248,248,236,0.85)', { smooth: true, wob: 0, seed: 3, each: true, a: 0.2, b: 0.7 }); QWater.foam(q.x, q.y - 36, 12 + Math.sin(t * 14) * 1.5, 2, VFALL_K, 0.9); if (Math.random() < 0.3) fxAdd({ kind: 'drop', x: q.x, y: q.y - 24, vx: (Math.random() - 0.5) * 260, vy: -90, life: 0.4, col: '#ffffff', size: 2.4, grav: 800 });
  }
  if (s.s === 'warn') { const k = s.t / 1.45, y = Math.max(lip, V.y); for (let i = 0; i < 15; i++) QWater.foam(536 + i * 31 + Math.sin(t * 40 + i) * 3, y + 4 + Math.sin(t * 30 + i * 2) * 8 * k, 20 + 26 * k, i, VFALL_K, 0.35 + 0.6 * k, Math.sin(t * 6 + i) * 0.4); }
  if (s.s === 'go') { const y = Math.min(s.y, V.y + V.h + 200), y0 = Math.max(lip, V.y - 40), y1 = Math.min(y, V.y + V.h + 40), a = clamp(1.5 - s.t, 0, 1); if (y1 - y0 > 30) { ctx.globalAlpha = 0.6 * a; QWater.stream((q, off) => [756 + off, q], q => 238 * (0.92 + 0.08 * clamp((q - y0) / 80, 0, 1)), y0, y1, t, VFALL_K, { speed: 1100, strands: 70 }); ctx.globalAlpha = 1; } if (s.y < V.y + V.h + 120) for (let i = 0; i < 17; i++) QWater.foam(524 + i * 29, y + Math.sin(i * 2.1 + t * 30) * 16, 36 + (i % 3) * 11, i, VFALL_K, 0.96, Math.sin(t * 9 + i) * 0.4); }
  if (V.y + V.h > vfallY(420)) {
    // a breath of colour in the spray
    const g = JK.keep('vf|bow', 560, 300, 280, 280, vfallBowArt, 0.6); if (g !== Quill.none) { ctx.globalAlpha = 0.75; ctx.drawImage(g, 560 - 280, pool + 20 - 280, 560, 300); ctx.globalAlpha = 1; }
    vfallPool(st, t, V);
  }
}
function vfallStar(x, y, r) { ctx.fillStyle = '#3a2316'; for (const [k, col] of [[1.45, '#3a2316'], [1, '#f2cf6a']]) { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * 0.6283 - 1.57, q = (i & 1 ? r * 0.45 : r) * k; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.fill(); } }
