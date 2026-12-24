/* Pip & Bo - 5-1 Two-Seat Car: the ground of the whole trip, 9000 px of it, painted in square pieces as the car gets near
   (tripGround copies them; a piece is painted once and kept while it is close). Everything flat is here: grass, fields,
   rock, sand, the sea, the road with its markings, the cliffs of the pass. What stands up is in two-seat-car-props.js. */
'use strict';

const TRIP_CH = 480;            // px of the level in one piece
const TG = { map: new Map(), n: 0, scale: 0 };
LOST.push(() => TG.map.clear());
const tripHash = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function tripNoise(x, y) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (tripHash(i, j) * (1 - a) + tripHash(i + 1, j) * a) * (1 - b) + (tripHash(i, j + 1) * (1 - a) + tripHash(i + 1, j + 1) * a) * b; }

/* ---------- what kind of land is where: later rows lie over earlier ones ---------- */
// kind, x0, y0, x1, y1, how soft its edge is, two colours it wanders between
const TRIP_LAND = [
  ['lawn', -300, -300, 9400, 4500, 1, '#8ccb58', '#79bd52'], ['meadow', 2230, -300, 4120, 2600, 150, '#a9cf58', '#8fc04e'], ['lawn', 4150, 200, 5230, 1300, 120, '#93cd63', '#80bf58'], ['hill', 5200, -300, 6120, 1300, 220, '#a3bd5a', '#8aa84e'],
  ['rock', 6120, -300, 9400, 1900, 90, '#cf9f78', '#b98563'], ['hill', 6700, 1760, 7700, 2120, 110, '#b9b468', '#9da656'], ['quay', 7560, 1850, 9400, 2175, 26, '#b9ad9e', '#a99d92'],
  ['night', 4950, 3180, 9400, 4500, 90, '#7d8290', '#6f7484'], ['sand', -300, 3120, 5010, 4500, 130, '#f2dca2', '#e6c98a'], ['dune', -300, 2900, 5000, 3420, 90, '#b9c06c', '#a3b05e'],
];
function tripLand(x, y) {
  let k = 'lawn', r = 0, g = 0, b = 0; const w0 = (tripNoise(x / 90, y / 90) - 0.5) * 90, w1 = (tripNoise(x / 90 + 40, y / 90 + 9) - 0.5) * 90, n = tripNoise(x / 130 + 3, y / 130 + 7) * 0.7 + tripNoise(x / 34, y / 34) * 0.3;
  for (const z of TRIP_LAND) { const X = x + (z[5] > 40 ? w0 : 0), Y = y + (z[5] > 40 ? w1 : 0), d = Math.min(X - z[1], z[3] - X, Y - z[2], z[4] - Y), w = clamp(d / z[5] + 0.5, 0, 1); if (w <= 0) continue; const A = z.a || (z.a = hexRgb(z[6])), B = z.b || (z.b = hexRgb(z[7])), m = n; r += (A[0] + (B[0] - A[0]) * m - r) * w; g += (A[1] + (B[1] - A[1]) * m - g) * w; b += (A[2] + (B[2] - A[2]) * m - b) * w; if (w > 0.55) k = z[0]; }
  return { k, r, g, b };
}
// how far out at sea a spot is (below 0: on land)
const tripShoreN = x => 2168 + 5 * Math.sin(x / 40), tripShoreS = x => 3338 + 5 * Math.sin(x / 47), tripBeachY = x => 3930 + 34 * Math.sin(x / 260) + 12 * Math.sin(x / 71);
function tripSea(x, y) { const a = x > 7000 ? Math.min(y - tripShoreN(x), tripShoreS(x) - y, (x - 7000) * 0.7) : -99, b = Math.min(x - 5088, 5532 - x) - 2, d = y - tripBeachY(x) - Math.max(0, x - 4700) * 0.25; return Math.max(a, y > 2900 ? b : -99, x < 5300 && y > 2900 ? d : -99); }

/* ---------- strips along the road ---------- */
// fill between l0 and l1 (px right of the middle, or a function of the sample) for the samples i0..i1
function tripStrip(c, i0, i1, l0, l1, col) {
  const at = (i, l) => { const v = typeof l === 'function' ? l(i) : l; return [TP.X[i] - Math.sin(TP.A[i]) * v, TP.Y[i] + Math.cos(TP.A[i]) * v]; }; c.fillStyle = col; c.beginPath(); for (let i = i0; i <= i1; i++) { const p = at(i, l0); if (i === i0) c.moveTo(p[0], p[1]); else c.lineTo(p[0], p[1]); } for (let i = i1; i >= i0; i--) { const p = at(i, l1); c.lineTo(p[0], p[1]); } c.closePath(); c.fill();
}
function tripLine(c, i0, i1, l, col, w, on = 0, off = 0) { // a line l px from the middle, whole or dashed (in samples of 10 px, in step along the whole road)
  c.strokeStyle = col; c.lineWidth = w; c.beginPath(); let pen = false; for (let i = i0; i <= i1; i++) { if (on && i % (on + off) > on) { pen = false; continue; } const v = typeof l === 'function' ? l(i) : l, x = TP.X[i] - Math.sin(TP.A[i]) * v, y = TP.Y[i] + Math.cos(TP.A[i]) * v; if (pen) c.lineTo(x, y); else c.moveTo(x, y); pen = true; } c.stroke();
}
function tripOnRoad(c, s, l, fn) { const q = tripPos(s, l); c.save(); c.translate(q.x, q.y); c.rotate(q.a); fn(c, q); c.restore(); }
// the road's kind at sample i
let TRIP_KINDS = null;
function tripKinds() { if (TRIP_KINDS) return TRIP_KINDS; const I = t => Math.round(TP.tag[t] / TRIP.ds); TRIP_KINDS = [['street', 0, I('farm')], ['lane', I('farm'), I('burger')], ['street', I('burger'), I('hill')], ['pass', I('hill'), I('tunnel')], ['dark', I('tunnel'), I('tunnelEnd')], ['pass', I('tunnelEnd'), I('harbor')], ['quay', I('harbor'), I('pier') + 6], ['pier', I('pier') + 6, Math.round((tripNear(8430, 2264).s) / 10)], ['pier', Math.round(tripNear(8430, 3318).s / 10), I('ferryOut') + 14], ['city', I('ferryOut') + 14, I('bridge')], ['pass', I('bridgeEnd'), I('beach') - 20], ['sandy', I('beach') - 20, TP.N - 1]]; return TRIP_KINDS; }

const TRIP_TAR = { street: '#767988', lane: '#a39788', pass: '#85798a', dark: '#5f5a70', quay: '#9a90a0', city: '#4e5468', sandy: '#a89f96' };
function tripPaintRoad(c, x0, y0, S) {
  const hit = i => TP.X[i] > x0 - 260 && TP.X[i] < x0 + S + 260 && TP.Y[i] > y0 - 260 && TP.Y[i] < y0 + S + 260, runs = [];
  for (const [kind, a, b] of tripKinds()) for (let i = a; i <= b; i++) if (hit(i)) { let j = i; while (j < b && hit(j + 1)) j++; if (j > i) runs.push([kind, Math.max(a, i - 1), Math.min(b, j + 1)]); i = j + 1; }
  const J = tripKinds(), edge = (k, i, w) => { const r = J.find(q => q[0] === k && i >= q[1] - 1 && i <= q[2] + 1); return r ? w * clamp(Math.min(r[1] ? i - r[1] : 99, r[2] >= TP.N - 1 ? 99 : r[2] - i) / 7, 0, 1) : w; };
  const hw = i => TP.HW[i], out = k => i => TP.HW[i] + TP.VG[i] * k, neg = f => i => -(typeof f === 'function' ? f(i) : f), B = Brush;
  for (const [k, i0, i1] of runs) if (k === 'pass' && TP.Y[i0] < 2000 && TP.X[i0] > 6000) tripCliffs(c, i0, i1);
  for (const [k, i0, i1] of runs) { // the ground beside the road
    const both = (f0, f1, col) => { tripStrip(c, i0, i1, f0, f1, col); tripStrip(c, i0, i1, neg(f0), neg(f1), col); };
    if (k === 'street' || k === 'city') { const w = k === 'city' ? 26 : 24, base = k === 'city' ? '#8f93a3' : '#d3cabb'; both(hw, i => hw(i) + edge(k, i, w + 3), 'rgba(40,30,50,0.25)'); both(hw, i => hw(i) + edge(k, i, w), base); for (let i = i0; i < i1; i++) for (const s of [-1, 1]) for (const [a, b] of [[4, w / 2 + 1], [w / 2 + 1, w]]) if (edge(k, i, 1) === 1 && !(i % (k === 'city' ? 3 : 2))) { const n = tripHash(i * 3 + s, a | 0); tripStrip(c, i, Math.min(i1, i + (k === 'city' ? 3 : 2)), s * (hw(i) + a + 0.7), s * (hw(i) + b - 0.7), B.a(n < 0.5 ? '#ffffff' : '#5a4a60', 0.05 + 0.12 * Math.abs(n - 0.5))); } for (let i = i0; i < i1; i += 2) for (const s of [-1, 1]) if (edge(k, i, 1) === 1) { c.strokeStyle = 'rgba(70,55,80,0.22)'; c.lineWidth = 1; c.beginPath(); const p = tripPos(i * 10, s * (hw(i) + 4)), q = tripPos(i * 10, s * (hw(i) + w)); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke(); } both(hw, i => hw(i) + edge(k, i, 5), k === 'city' ? '#b9bdca' : '#efe8da'); both(i => hw(i) - 1.5, i => hw(i) + 0.5, 'rgba(40,30,50,0.45)'); }
    else if (k === 'lane') { both(i => hw(i) - 4, i => hw(i) + 9 + 5 * tripNoise(i * 0.7, 3), '#c3ad7c'); both(i => hw(i) + 6, i => hw(i) + 17 + 9 * tripNoise(i * 0.5, 9), 'rgba(195,173,124,0.4)'); }
    else if (k === 'pass') { both(i => hw(i) - 4, i => hw(i) + 12 + 7 * tripNoise(i * 0.6, 5), TP.Y[i0] > 3000 ? '#cbbf8a' : '#dbb48c'); both(i => hw(i) + 8, i => hw(i) + 24 + 6 * tripNoise(i * 0.5, 2), 'rgba(226,190,150,0.4)'); }
    else if (k === 'dark') both(0, i => hw(i) + TP.VG[i], '#7f7688');
    else if (k === 'sandy') { both(i => hw(i) - 6, i => hw(i) + 16 + 12 * tripNoise(i * 0.4, 8), 'rgba(246,226,170,0.75)'); }
  }
  for (const [k, i0, i1] of runs) { // the road itself
    const full = col => tripStrip(c, i0, i1, neg(hw), hw, col);
    if (k === 'pier') { for (let i = i0; i < i1; i++) { const e = hw(i) + TP.VG[i] - 4; for (let q = 0; q < 1; q++) { const n = tripHash(i, 77); tripStrip(c, i, i + 1, -e, e, B.mix('#a9794e', n < 0.5 ? '#7d5536' : '#c99a68', n * 0.5)); } } for (let i = i0; i < i1; i++) { const p = tripPos(i * 10, -hw(i) - TP.VG[i] + 4), q = tripPos(i * 10, hw(i) + TP.VG[i] - 4); c.strokeStyle = 'rgba(50,28,20,0.6)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke(); } for (const s of [-1, 1]) tripStrip(c, i0, i1, i => s * (hw(i) + TP.VG[i] - 9), i => s * (hw(i) + TP.VG[i]), '#6e4a30'); tripLine(c, i0, i1, 0, 'rgba(255,255,255,0.7)', 3, 2, 3); continue; }
    full(TRIP_TAR[k]); const j0 = J.findIndex(q => q[0] === k && i0 >= q[1] - 1 && i1 <= q[2] + 1), nx = J[j0 + 1], b1 = J[j0] && J[j0][2]; if (nx && TRIP_TAR[nx[0]] && i1 > b1 - 9) for (let i = Math.max(i0, b1 - 9); i < i1; i++) tripStrip(c, i, Math.min(i1, i + 1.0), neg(hw), hw, B.a(TRIP_TAR[nx[0]], clamp((i - b1 + 9.5) / 10, 0, 1)));
    if (k === 'quay') { for (let i = i0; i < i1; i++) for (let l = -hw(i); l < hw(i) - 4; l += 11) { const n = tripHash(i * 7, Math.round(l)); tripStrip(c, i, i + 1, l + 1 + (i & 1) * 4, l + 10 + (i & 1) * 4, B.a(n < 0.5 ? '#ffffff' : '#3a3050', 0.05 + 0.13 * Math.abs(n - 0.5))); } }
    // worn tracks, specks, patches and cracks
    for (const l of k === 'city' ? [-92, -68, -40, -16, 14, 38, 68, 92] : [-36, -16, 15, 36]) tripStrip(c, i0, i1, l - 5, l + 5, 'rgba(30,24,50,0.07)');
    for (let i = i0; i < i1; i++) { const q = tripAt(i * 10); for (let j = 0; j < (k === 'city' ? 12 : 7); j++) { const a = tripHash(i, j * 13), b = tripHash(i * 3, j + 5), l = (a * 2 - 1) * (hw(i) - 3), u = b * 10; c.fillStyle = tripHash(j, i) < 0.5 ? 'rgba(255,255,255,0.13)' : 'rgba(20,14,40,0.16)'; c.fillRect(q.x - Math.sin(q.a) * l + Math.cos(q.a) * u, q.y + Math.cos(q.a) * l + Math.sin(q.a) * u, 1 + b * 1.4, 1 + a); }
      const n = tripHash(i, 501); if (n < 0.03 && k !== 'quay') tripOnRoad(c, i * 10, (tripHash(i, 7) - 0.5) * 60, q2 => { q2.fillStyle = 'rgba(30,24,50,0.16)'; rrOn(q2, -17, -10, 34, 20, 3); q2.fill(); q2.strokeStyle = 'rgba(20,14,40,0.25)'; q2.lineWidth = 1; q2.stroke(); }); else if (n < 0.08 && k !== 'dark') tripOnRoad(c, i * 10, (tripHash(i, 9) - 0.5) * 80, q2 => { q2.strokeStyle = 'rgba(25,18,45,0.35)'; q2.lineWidth = 1.1; q2.beginPath(); q2.moveTo(-16, 3); q2.lineTo(-7, -3); q2.lineTo(1, 2); q2.lineTo(9, -4); q2.lineTo(17, 0); q2.moveTo(1, 2); q2.lineTo(4, 10); q2.stroke(); }); else if (n > 0.982 && (k === 'street' || k === 'city')) tripOnRoad(c, i * 10, (tripHash(i, 9) - 0.5) * 50, q2 => { q2.fillStyle = '#5b5e6e'; circleOn(q2, 0, 0, 8); q2.fill(); q2.strokeStyle = '#8a8fa0'; q2.lineWidth = 1.2; circleOn(q2, 0, 0, 6.4); q2.stroke(); q2.fillStyle = 'rgba(20,14,40,0.4)'; for (let m = -1; m < 2; m++) q2.fillRect(-4, m * 3 - 0.7, 8, 1.4); }); }
    // markings
    const wh = 'rgba(255,255,255,0.85)', ye = 'rgba(255,214,92,0.9)'; if (k === 'street') tripLine(c, i0, i1, 0, wh, 3, 2, 2); if (k === 'lane') tripLine(c, i0, i1, 0, 'rgba(255,255,255,0.55)', 2.6, 1, 3); if (k === 'pass' || k === 'dark') { for (const l of [-2.6, 2.6]) tripLine(c, i0, i1, l, ye, 1.8); for (const s of [-1, 1]) tripLine(c, i0, i1, i => s * (hw(i) - 5), wh, 2); } if (k === 'sandy') tripLine(c, i0, i1, 0, 'rgba(255,255,255,0.5)', 2.6, 2, 3);
    if (k === 'city') { const wide = i => hw(i) > 90; for (const s of [-1, 1]) { tripLine(c, i0, i1, s * 2.6, ye, 1.8); for (let i = i0; i < i1; i++) if (wide(i) && i % 5 < 2) tripLine(c, i, i + 1, s * 54, wh, 2.6); tripLine(c, i0, i1, i => s * (hw(i) - 5), 'rgba(255,255,255,0.45)', 1.6); } }
    if (k === 'sandy') for (let i = i0; i < i1; i++) { const n = tripNoise(i * 0.35, 4); if (n > 0.6) { const q = tripPos(i * 10, (tripHash(i, 3) < 0.5 ? -1 : 1) * (hw(i) - 14 * n)); c.fillStyle = 'rgba(246,226,170,0.5)'; c.beginPath(); c.ellipse(q.x, q.y, 26 * n, 9 * n, q.a, 0, 6.3); c.fill(); } }
  }
}
/* ---------- the pass: rock faces under every road, on the side that looks at us ---------- */
function tripCliffs(c, i0, i1) {
  const B = Brush; for (const s of [-1, 1]) { const E = [], Hh = []; for (let i = i0; i <= i1; i++) { const l = s * (TP.HW[i] + TP.VG[i] - 6), ny = Math.cos(TP.A[i]) * s; E.push([TP.X[i] - Math.sin(TP.A[i]) * l, TP.Y[i] + Math.cos(TP.A[i]) * l]); Hh.push(TP.X[i] < 7060 ? 40 * Math.max(0, ny) * clamp((TP.X[i] - 6990) / 60, 0, 1) : 88 * Math.pow(Math.max(0, ny), 0.6)); }
    for (let j = 0; j < E.length - 1; j++) { const h0 = Hh[j], h1 = Hh[j + 1]; if (h0 < 3 && h1 < 3) continue; const [ax, ay] = E[j], [bx, by] = E[j + 1], i = i0 + j;
      // scree and shade at its foot
      c.fillStyle = 'rgba(70,36,50,0.2)'; c.beginPath(); c.moveTo(ax - 14, ay + h0); c.lineTo(bx - 14, by + h1); c.lineTo(bx - 26, by + h1 + 26); c.lineTo(ax - 26, ay + h0 + 26); c.fill();
      const g = c.createLinearGradient(0, ay, 0, ay + h0 + 1); g.addColorStop(0, '#e2ae84'); g.addColorStop(0.14, '#b97f63'); g.addColorStop(0.7, '#8d5850'); g.addColorStop(1, '#6f4348'); c.fillStyle = g; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.lineTo(bx, by + h1 + 5 * tripNoise(i * 0.9 + 1, 3)); c.lineTo(ax, ay + h0 + 5 * tripNoise(i * 0.9, 3)); c.closePath(); c.fill(); c.strokeStyle = c.fillStyle; c.lineWidth = 0.8; c.stroke(); }
    // layers in the stone, buttresses and cracks
    for (const [f, a, w] of [[0.24, 0.3, 3], [0.42, 0.2, 5], [0.6, 0.26, 2.6], [0.8, 0.22, 4]]) { c.strokeStyle = f === 0.42 ? 'rgba(255,214,170,' + a + ')' : 'rgba(80,36,50,' + a + ')'; c.lineWidth = w; c.beginPath(); let pen = false; for (let j = 0; j < E.length; j++) { if (Hh[j] < 8) { pen = false; continue; } const y = E[j][1] + Hh[j] * (f + 0.07 * (tripNoise((i0 + j) * 0.5, f * 9) - 0.5)); if (pen) c.lineTo(E[j][0], y); else c.moveTo(E[j][0], y); pen = true; } c.stroke(); }
    for (let j = 0; j < E.length; j++) { const n = tripHash(i0 + j, s + 40), h = Hh[j]; if (h < 14) continue; const [x, y] = E[j]; if (n < 0.34) { const w = 6 + n * 26; c.fillStyle = 'rgba(255,206,160,0.30)'; c.beginPath(); c.moveTo(x, y + h * 0.1); c.lineTo(x + w, y + h * 0.16); c.lineTo(x + w * 0.7, y + h * 0.95); c.lineTo(x - 2, y + h); c.fill(); c.fillStyle = 'rgba(66,28,48,0.28)'; c.beginPath(); c.moveTo(x, y + h * 0.1); c.lineTo(x - w * 0.6, y + h * 0.3); c.lineTo(x - w * 0.5, y + h); c.lineTo(x - 1, y + h); c.fill(); } else if (n > 0.8) { c.strokeStyle = 'rgba(60,26,44,0.5)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y + h * 0.15); c.lineTo(x + 3, y + h * 0.4); c.lineTo(x - 2, y + h * 0.62); c.lineTo(x + 1, y + h * 0.9); c.stroke(); } if (n > 0.55 && n < 0.62) { c.fillStyle = '#7f9a4c'; for (let q = 0; q < 6; q++) { B.clump(c, x + q * 5 - 12, y + 3 + (q % 3) * 3, 5, 7); c.fill(); } } }
    c.strokeStyle = 'rgba(255,226,186,0.75)'; c.lineWidth = 2.4; c.beginPath(); let pen = false; for (let j = 0; j < E.length; j++) { if (Hh[j] < 4) { pen = false; continue; } if (pen) c.lineTo(E[j][0], E[j][1]); else c.moveTo(E[j][0], E[j][1]); pen = true; } c.stroke();
  }
}

/* ---------- one piece ---------- */
let _tripTiny = null;
function tripPiece(cx, cy) {
  const S = TRIP_CH, k = Math.min(2.4, Math.max(1.2, canvas.width / W * 1.2)), cv = document.createElement('canvas'); cv.width = cv.height = Math.ceil(S * k); const c = cv.getContext('2d'), x0 = cx * S, y0 = cy * S; c.scale(cv.width / S, cv.height / S); c.translate(-x0, -y0);
  // the land's colours, soft; and the sea's depth
  const q = 8, n = S / q + 3; if (!_tripTiny) { _tripTiny = document.createElement('canvas'); _tripTiny.width = _tripTiny.height = n; } const tc = _tripTiny.getContext('2d'), im = tc.createImageData(n, n), D = im.data; let sea = false;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = x0 + (i - 1) * q, y = y0 + (j - 1) * q, L = tripLand(x, y), o = (j * n + i) * 4, f = 0.93 + 0.14 * tripNoise(x / 22 + 11, y / 22), d = tripSea(x, y); let r = L.r * f, g = L.g * f, b = L.b * f; if (d > -14) { sea = true; const w = clamp((d + 6) / 12, 0, 1), dp = clamp(d / 170, 0, 1), m = 0.92 + 0.16 * tripNoise(x / 60, y / 26); const R = (120 + (26 - 120) * Math.pow(dp, 0.6)) * m, G = (205 + (104 - 205) * Math.pow(dp, 0.7)) * m, Bb = (205 + (150 - 205) * dp) * m; if (d < 0 && L.k === 'sand') { r *= 0.86; g *= 0.84; b *= 0.82; } r += (R - r) * w; g += (G - g) * w; b += (Bb - b) * w; } D[o] = r; D[o + 1] = g; D[o + 2] = b; D[o + 3] = 255; }
  tc.putImageData(im, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(_tripTiny, 0.5, 0.5, n - 1, n - 1, x0 - q + 0, y0 - q + 0, (n - 1) * q, (n - 1) * q);
  c.save(); c.beginPath(); c.rect(x0, y0, S, S); c.clip(); c.lineCap = 'round'; c.lineJoin = 'round';
  tripTufts(c, x0, y0, S); for (const d of TA.decals) if (d.under && d.x1 > x0 && d.x0 < x0 + S && d.y1 > y0 && d.y0 < y0 + S) { c.save(); d.paint(c); c.restore(); }
  tripPaintRoad(c, x0, y0, S); for (const d of TA.decals) if (!d.under && d.x1 > x0 && d.x0 < x0 + S && d.y1 > y0 && d.y0 < y0 + S) { c.save(); d.paint(c); c.restore(); }
  c.restore(); cv.sea = sea; return cv;
}
// tufts, flowers, pebbles, ripples: one small thing per 26 px, the same whichever piece it falls in
function tripTufts(c, x0, y0, S) {
  const g = 24, B = Brush, a = Math.floor(x0 / g) - 1, b = Math.floor(y0 / g) - 1, m = Math.ceil(S / g) + 2;
  for (let j = b; j <= b + m; j++) for (let i = a; i <= a + m; i++) for (let q = 0; q < 2; q++) {
    const h = tripHash(i * 2 + q, j), u = tripHash(i * 5 + q, j * 3 + 1), v = tripHash(i + 9, j * 7 + q), x = (i + u) * g, y = (j + v) * g; if (tripSea(x, y) > -10) continue; const L = tripLand(x, y).k;
    if (L === 'lawn' || L === 'meadow' || L === 'hill' || L === 'dune') {
      const lite = L === 'lawn' ? '#c4ec86' : L === 'meadow' ? '#d6ea88' : L === 'dune' ? '#dfe09a' : '#cfd98a', dark = L === 'lawn' ? '#4f9444' : L === 'meadow' ? '#6b9a3e' : L === 'dune' ? '#7f8d48' : '#647f3c';
      if (h < 0.66) { const l = 4 + v * 5; c.strokeStyle = B.a(h < 0.33 ? lite : dark, 0.55); c.lineWidth = 1.3; c.beginPath(); for (const t of [-1, 0, 1]) { c.moveTo(x + t * 2, y); c.quadraticCurveTo(x + t * 2.5, y - l * 0.6, x + t * 4.4, y - l); } c.stroke(); }
      else if (h > 0.9) { const col = ['#ffffff', '#ffe25a', '#ff9fc2', '#c9a6ff', '#ff8f5a'][Math.floor(u * 5)]; for (let t = 0; t < 4; t++) { const fx = x + tripHash(t, i) * 20 - 10, fy = y + tripHash(j, t) * 14 - 7; c.fillStyle = 'rgba(40,80,30,0.3)'; circleOn(c, fx - 0.6, fy + 1.4, 1.8); c.fill(); c.fillStyle = col; for (let p = 0; p < 4; p++) { circleOn(c, fx + Math.cos(p * 1.57) * 1.5, fy + Math.sin(p * 1.57) * 1.3, 1.2); c.fill(); } c.fillStyle = '#ffb92e'; circleOn(c, fx, fy, 0.9); c.fill(); } }
      else if (h > 0.86) { c.fillStyle = 'rgba(60,50,60,0.22)'; c.beginPath(); c.ellipse(x - 1, y + 2, 5, 2.4, 0, 0, 6.3); c.fill(); c.fillStyle = '#b9b2ac'; c.beginPath(); c.ellipse(x, y, 4.2, 2.8, 0.2, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(x + 1, y - 0.9, 2, 1, 0.2, 0, 6.3); c.fill(); }
    } else if (L === 'rock') {
      if (h < 0.3) { c.strokeStyle = h < 0.15 ? 'rgba(255,224,186,0.4)' : 'rgba(96,48,54,0.28)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 12 * u - 6, y + 2); c.quadraticCurveTo(x, y - 4 + 6 * v, x + 14, y); c.stroke(); } else if (h > 0.78) { const r = 2.4 + v * 4.6; c.fillStyle = 'rgba(80,36,50,0.28)'; c.beginPath(); c.ellipse(x - r * 0.4, y + r * 0.5, r * 1.3, r * 0.7, 0, 0, 6.3); c.fill(); c.fillStyle = h > 0.9 ? '#b98468' : '#a77458'; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x - r * 0.4, y - r * 0.9); c.lineTo(x + r * 0.7, y - r * 0.7); c.lineTo(x + r, y + r * 0.2); c.lineTo(x, y + r * 0.5); c.fill(); c.fillStyle = 'rgba(255,226,190,0.55)'; c.beginPath(); c.moveTo(x - r * 0.4, y - r * 0.9); c.lineTo(x + r * 0.7, y - r * 0.7); c.lineTo(x + r * 0.2, y - r * 0.2); c.fill(); } else if (h > 0.7) { const l = 5 + v * 5; c.strokeStyle = h > 0.74 ? '#9aa552' : '#c9b660'; c.lineWidth = 1.3; c.beginPath(); for (const t of [-2, -1, 0, 1, 2]) { c.moveTo(x + t, y); c.lineTo(x + t * 2.6, y - l + Math.abs(t)); } c.stroke(); }
    } else if (L === 'sand') {
      if (h < 0.4) { c.strokeStyle = h < 0.2 ? 'rgba(255,248,214,0.6)' : 'rgba(190,146,80,0.28)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 14, y); c.quadraticCurveTo(x - 5, y - 4, x + 2, y); c.quadraticCurveTo(x + 9, y + 3, x + 16, y - 1); c.stroke(); } else if (h > 0.95) { c.fillStyle = ['#ffd0dc', '#ffffff', '#ffc890'][Math.floor(u * 3)]; c.beginPath(); c.moveTo(x, y + 2); for (let t = 0; t <= 5; t++) c.lineTo(x + Math.cos(-2.7 + t * 0.45) * 4.4, y + Math.sin(-2.7 + t * 0.45) * 4.4); c.fill(); c.strokeStyle = 'rgba(160,90,80,0.5)'; c.lineWidth = 0.7; c.beginPath(); for (let t = 1; t < 5; t++) { c.moveTo(x, y + 2); c.lineTo(x + Math.cos(-2.7 + t * 0.45) * 4, y + Math.sin(-2.7 + t * 0.45) * 4); } c.stroke(); } else if (h > 0.93) { c.fillStyle = '#ff9a5a'; c.beginPath(); for (let t = 0; t < 10; t++) { const r = t & 1 ? 1.8 : 4.6; c.lineTo(x + Math.cos(t * 0.628) * r, y + Math.sin(t * 0.628) * r * 0.8); } c.fill(); }
    } else if (h < 0.5) { c.fillStyle = h < 0.25 ? 'rgba(255,255,255,0.09)' : 'rgba(30,20,50,0.09)'; rrOn(c, Math.floor(x / 24) * 24 + 1, Math.floor(y / 16) * 16 + 1, 22, 14, 2); c.fill(); }
  }
}
function tripGetPiece(i, j) {
  const id = i * 1000 + j; let p = TG.map.get(id); if (!p) { p = tripPiece(i, j); TG.map.set(id, p); if (TG.map.size > 26) { let old = null; for (const [q, v] of TG.map) if (!old || v.used < old[1].used) old = [q, v]; if (old[0] !== id) TG.map.delete(old[0]); } } p.used = ++TG.n; return p;
}

/* ---------- each frame ---------- */
function tripGround(st) {
  if (TG.scale !== canvas.width || TG.lv !== G.level) { TG.map.clear(); TG.scale = canvas.width; TG.lv = G.level; }
  const v = Cam.view(), S = TRIP_CH, m = 14, i0 = Math.floor((v.x - m) / S), i1 = Math.floor((v.x + v.w + m) / S), j0 = Math.floor((v.y - m) / S), j1 = Math.floor((v.y + v.h + m) / S); let sea = false;
  ctx.imageSmoothingEnabled = true; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const p = tripGetPiece(i, j); if (p.sea) sea = true; ctx.drawImage(p, i * S, j * S, S + 0.6, S + 0.6); }
  // one piece ahead of time each frame, where the road goes next
  for (const d of [500, 800]) { const q = tripAt(st.car.s + d), i = Math.floor(q.x / S), j = Math.floor(q.y / S), id = i * 1000 + j; if (!TG.map.has(id)) { tripGetPiece(i, j); break; } let more = false; for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) if (!more && !TG.map.has((i + a) * 1000 + j + b) && TG.map.size < 24) { const X = (i + a + 0.5) * S - q.x, Y = (j + b + 0.5) * S - q.y; if (Math.abs(X) < 560 && Math.abs(Y) < 430) { tripGetPiece(i + a, j + b); more = true; } } if (more) break; }
  if (sea) tripWaves(st, v); const N = TA.now;
  if (N.sunny > 0.05) { ctx.globalAlpha = 0.11 * N.sunny; for (let i = 0; i < 5; i++) { const w = 460 + i * 60, x = ((i * 631 + G.clock * 14) % (v.w + 1500)) + Math.floor(v.x / 1) - 760 - ((v.x * 1) % (v.w + 1500)) * 0, y = v.y + ((i * 377) % 600) - 60; ctx.drawImage(softPuff('rgba(28,34,80,1)'), x - w / 2, y - 100, w, 210); } ctx.globalAlpha = 1; }
  tripBridgeBack(st); tripFerryDeck(st);
  // tyre marks
  ctx.lineCap = 'butt'; ctx.lineWidth = 4; let was = null; for (const s of st.skid) { const a = 1 - (st.t - s.t) / 9; if (was && !s.cut && a > 0) { ctx.strokeStyle = 'rgba(28,20,40,' + 0.34 * a + ')'; ctx.beginPath(); ctx.moveTo(was.x, was.y); ctx.lineTo(s.x, s.y); ctx.moveTo(was.X, was.Y); ctx.lineTo(s.X, s.Y); ctx.stroke(); } was = s; }
  // headlights on the road
  if (N.dark > 0.12 && !st.parked) { const c = st.car, beam = artSprite('tripBeam', 300, 200, 10, 100, q0 => { const cv = document.createElement('canvas'); cv.width = 300; cv.height = 200; const q = cv.getContext('2d'); q.translate(10, 100); for (const s of [-1, 1]) { const g = q.createRadialGradient(0, s * 10, 4, 0, s * 10, 270); g.addColorStop(0, 'rgba(255,240,190,0.6)'); g.addColorStop(0.5, 'rgba(255,236,180,0.24)'); g.addColorStop(1, 'rgba(255,236,180,0)'); q.fillStyle = g; q.beginPath(); q.moveTo(0, s * 10 - 5); q.lineTo(280, s * 10 - 66); q.lineTo(280, s * 10 + 66); q.lineTo(0, s * 10 + 5); q.fill(); } q0.drawImage(Brush.blur(cv, 7), -10, -100, 300, 200); }); ctx.save(); ctx.globalAlpha = N.dark; ctx.globalCompositeOperation = 'lighter'; ctx.translate(c.x + Math.cos(c.a) * 26, c.y + Math.sin(c.a) * 26); ctx.rotate(c.a); ctx.drawImage(beam, -10, -100, 300, 200); ctx.restore(); }
}
// the moving sea: two sheets of wavelets sliding over each other, foam at the shore, light on the water
function tripWaves(st, v) {
  const tile = (key, seed, col) => artSprite(key, 260, 260, 0, 0, c => { const R = Brush.rng(seed); c.lineCap = 'round'; for (let i = 0; i < 46; i++) { const x = R(0, 260), y = R(0, 260), l = R(9, 26), w = R(1, 2.4); for (const [a, b] of [[0, 0], [260, 0], [0, 260], [-260, 0], [0, -260]]) { c.strokeStyle = col; c.globalAlpha = R(0.75, 1) * 0.6; c.lineWidth = w; c.beginPath(); c.moveTo(x + a - l, y + b + 2); c.quadraticCurveTo(x + a - l * 0.4, y + b - 4, x + a, y + b); c.quadraticCurveTo(x + a + l * 0.5, y + b + 4, x + a + l, y + b - 1); c.stroke(); } } });
  const t = G.clock, N = TA.now, edge = (f, x0, x1) => { for (let x = x0; x <= x1; x += 16) ctx.lineTo(x, f(x)); }; ctx.save(); ctx.beginPath(); const L = v.x - 20, R0 = v.x + v.w + 20, U = v.y - 20, D = v.y + v.h + 20;
  const ferry = R0 > 7050 && D > 2150 && U < 3350, river = R0 > 5080 && L < 5540 && D > 2900, beach = L < 5100 && D > 3850;
  if (ferry) { const a = Math.max(7060, L); ctx.moveTo(a, tripShoreN(a)); edge(tripShoreN, a, R0); for (let x = R0; x >= a; x -= 16) ctx.lineTo(x, tripShoreS(x)); ctx.closePath(); for (const [y0, y1] of [[2100, 2264], [3318, 3400]]) { ctx.moveTo(8336, y0); ctx.lineTo(8336, y1); ctx.lineTo(8524, y1); ctx.lineTo(8524, y0); ctx.closePath(); } } if (river) ctx.rect(5090, U, 440, D - U); if (beach) { ctx.moveTo(L, D); edge(x => tripBeachY(x) + Math.max(0, x - 4700) * 0.25, L, Math.min(5090, R0)); ctx.lineTo(Math.min(5090, R0), D); ctx.closePath(); } ctx.clip('evenodd');
  for (const [key, seed, col, vx, vy, a] of [['tripW1', 4, '#dff6ff', 11, 5, 0.36], ['tripW2', 9, '#0d4a6e', -8, 9, 0.3]]) { const sp = tile(key, seed, col), ox = (t * vx) % 260, oy = (t * vy) % 260; ctx.globalAlpha = a; for (let y = Math.floor((U - oy) / 260) * 260 + oy; y < D; y += 260) for (let x = Math.floor((L - ox) / 260) * 260 + ox; x < R0; x += 260) ctx.drawImage(sp, x, y, 260, 260); }
  // light on the water
  ctx.lineCap = 'round'; const g = N.glit; for (let i = 0; i < 90; i++) { const x = L + ((tripHash(i, 3) * 2000 - v.x * 1) % v.w + v.w) % v.w + 20, y = U + ((tripHash(i, 8) * 1700 - v.y) % v.h + v.h) % v.h + 20, a = Math.sin(t * (1.6 + tripHash(i, 5) * 2) + i * 2.1); if (a < 0.35) continue; ctx.globalAlpha = (a - 0.35) * g[1]; ctx.strokeStyle = g[0]; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x - 6 * a, y); ctx.lineTo(x + 6 * a, y); ctx.stroke(); }
  ctx.restore(); ctx.globalAlpha = 1;
  const foam = (f, x0, x1, up) => { if (x1 <= x0) return; for (const [d, a, w] of [[4 + 3 * Math.sin(t * 1.3), 0.85, 3], [13 + 6 * Math.sin(t * 0.9 + 1), 0.35, 2.4]]) { ctx.strokeStyle = 'rgba(255,255,255,' + a + ')'; ctx.lineWidth = w; ctx.beginPath(); for (let x = x0; x <= x1; x += 10) { const y = f(x) + up * (d + 3 * Math.sin(x / 23 + t * 1.7) + 2 * Math.sin(x / 9)); if (x === x0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); } };
  if (beach) foam(x => tripBeachY(x) + Math.max(0, x - 4700) * 0.25, Math.floor(L / 10) * 10, Math.min(5080, R0), 1); if (ferry) { const a = Math.max(7070, Math.floor(L / 10) * 10); foam(tripShoreN, a, Math.min(8330, R0), 1); foam(tripShoreN, Math.max(a, 8530), R0, 1); foam(tripShoreS, a, Math.min(8330, R0), -1); foam(tripShoreS, Math.max(a, 8530), R0, -1); }
}
