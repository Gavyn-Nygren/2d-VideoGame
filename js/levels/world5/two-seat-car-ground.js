/* Pip & Bo - 5-1 Two-Seat Car: the ground of the whole trip, 9000 px of it, painted in square pieces as the car gets near
   (tripGround copies them; a piece is painted once and kept while it is close). Everything flat is here: grass, rock, sand,
   the sea and its walls, the road with its markings, the cliffs of the pass. Fields, car parks, roofs and what else lies on
   the ground: two-seat-car-flat.js. What stands up: two-seat-car-props.js.
   Drawn with the pen (js/quill.js), colours as given. Every stroke is placed by the hash of its own spot or by its place
   along the road, never by the piece it falls in, so the pieces join. */
'use strict';

const TRIP_CH = 480;            // px of the level in one piece
const TG = { map: new Map(), wash: new Map(), n: 0, scale: 0 };
Pictures.stores.push(() => { let n = 0; for (const p of TG.map.values()) n += p.width * p.height; return n; });
LOST.push(() => { TG.map.clear(); TG.wash.clear(); });
const tripHash = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function tripNoise(x, y) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (tripHash(i, j) * (1 - a) + tripHash(i + 1, j) * a) * (1 - b) + (tripHash(i, j + 1) * (1 - a) + tripHash(i + 1, j + 1) * a) * b; }

/* ---------- what kind of land is where: later rows lie over earlier ones ---------- */
// kind, x0, y0, x1, y1, how soft its edge is, two colours it wanders between
const TRIP_LAND = [
  ['lawn', -300, -300, 9400, 4500, 1, '#99a85a', '#7e9449'], ['meadow', 2230, -300, 4120, 2600, 150, '#b3ae62', '#96994e'], ['lawn', 4150, 200, 5230, 1300, 120, '#9ba95c', '#83964c'], ['hill', 5200, -300, 6120, 1300, 220, '#ada35f', '#8c8a4a'],
  ['rock', 6120, -300, 9400, 1900, 90, '#cda277', '#b1835f'], ['hill', 6700, 1760, 7700, 2120, 110, '#b2a566', '#96904f'], ['quay', 7560, 1690, 9400, 2175, 30, '#b3a48c', '#9c8d79'],
  ['night', 4950, 3180, 9400, 4500, 90, '#8d8a8c', '#7b777c'], ['sand', -300, 3120, 5010, 4500, 130, '#e2cc9c', '#cfb482'], ['dune', -300, 2900, 5000, 3420, 90, '#bcb274', '#a19c5c'],
];
// the brush's colours on each, and the three greens of its grass
const TRIP_BRUSH = {
  lawn: [['#b7bd6f', '#6f8841', '#8b9c50', '#a6a95a', '#5f7c3e'], ['#4c5f30', '#73863e', '#b0b765'], 0.95], meadow: [['#cdc47c', '#83893f', '#a8a250', '#bfae5e', '#75803c'], ['#5f6a33', '#8b8d42', '#cfc478'], 1.15], hill: [['#c6b878', '#7a783c', '#9c9450', '#b59e5c', '#6c7440'], ['#58602f', '#827f3e', '#c4b56e'], 0.9],
  dune: [['#d6c78c', '#8a8a4e', '#aca363', '#c9b577', '#7c824a'], ['#666b3a', '#949250', '#d4c88a'], 1.05], rock: [['#e0bb90', '#946a4e', '#b98a64', '#d3a273', '#a47a68'], ['#6d6a3c', '#98904e', '#c9b874'], 0], sand: [['#efdcb2', '#b99c6c', '#d8bf8e', '#e6cda0', '#c5a878'], ['#6d7044', '#97935a', '#d0c68e'], 0],
  quay: [['#c9bca4', '#80735f', '#a4957f', '#b8a88c', '#8c8070'], ['#6d6a3c', '#98904e', '#c9b874'], 0], night: [['#a5a2a0', '#625e68', '#84808a', '#979088', '#706c78'], ['#6d6a3c', '#98904e', '#c9b874'], 0],
};
function tripLand(x, y) {
  let k = 'lawn', r = 0, g = 0, b = 0; const w0 = (tripNoise(x / 90, y / 90) - 0.5) * 90, w1 = (tripNoise(x / 90 + 40, y / 90 + 9) - 0.5) * 90, n = tripNoise(x / 130 + 3, y / 130 + 7) * 0.7 + tripNoise(x / 34, y / 34) * 0.3;
  for (const z of TRIP_LAND) { const X = x + (z[5] > 40 ? w0 : 0), Y = y + (z[5] > 40 ? w1 : 0), d = Math.min(X - z[1], z[3] - X, Y - z[2], z[4] - Y), w = clamp(d / z[5] + 0.5, 0, 1); if (w <= 0) continue; const A = z.a || (z.a = hexRgb(z[6])), B = z.b || (z.b = hexRgb(z[7])), m = n; r += (A[0] + (B[0] - A[0]) * m - r) * w; g += (A[1] + (B[1] - A[1]) * m - g) * w; b += (A[2] + (B[2] - A[2]) * m - b) * w; if (w > 0.55) k = z[0]; }
  return { k, r, g, b };
}
// how far out at sea a spot is (below 0: on land)
const tripShoreN = x => 2168 + 2 * Math.sin(x / 40), tripShoreS = x => 3338 + 2 * Math.sin(x / 47), tripBeachY = x => 3930 + 34 * Math.sin(x / 260) + 12 * Math.sin(x / 71), tripTide = x => tripBeachY(x) + Math.max(0, x - 4700) * 0.25;
function tripSea(x, y) { const a = x > 7000 ? Math.min(y - tripShoreN(x), tripShoreS(x) - y, (x - 7000) * 0.7) : -99, b = Math.min(x - 5088, 5532 - x) - 2, d = y - tripTide(x); return Math.max(a, y > 2900 ? b : -99, x < 5300 && y > 2900 ? d : -99); }

/* ---------- strips along the road ---------- */
// The road's place at sample i, which may lie before the first one: there the street runs straight on, out of the picture
const TI = { x: 0, y: 0, co: 1, si: 0, hw: 0, vg: 0, a: 0 };
function tripI(i) { const j = clamp(Math.floor(i), 0, TP.N - 2), u = i - j, v = clamp(u, 0, 1); TI.x = TP.X[j] + (TP.X[j + 1] - TP.X[j]) * u; TI.y = TP.Y[j] + (TP.Y[j + 1] - TP.Y[j]) * u; TI.a = TP.A[j] + tripWrap(TP.A[j + 1] - TP.A[j]) * v; TI.si = Math.sin(TI.a); TI.co = Math.cos(TI.a); TI.hw = TP.HW[j] + (TP.HW[j + 1] - TP.HW[j]) * v; TI.vg = TP.VG[j] + (TP.VG[j + 1] - TP.VG[j]) * v; return TI; }
const tripHw = i => TP.HW[clamp(Math.round(i), 0, TP.N - 1)], tripVg = i => TP.VG[clamp(Math.round(i), 0, TP.N - 1)];
function tripPt(i, l) { const v = typeof l === 'function' ? l(i) : l, q = tripI(i); return [q.x - q.si * v, q.y + q.co * v]; }
// fill between l0 and l1 (px right of the middle, or a function of the sample) for the samples i0..i1
function tripStrip(c, i0, i1, l0, l1, col) { c.fillStyle = col; c.beginPath(); for (let i = i0; i < i1 + 1; i++) { const p = tripPt(Math.min(i, i1), l0); if (i === i0) c.moveTo(p[0], p[1]); else c.lineTo(p[0], p[1]); } for (let i = Math.ceil(i1); i > i0 - 1; i--) { const p = tripPt(Math.max(Math.min(i, i1), i0), l1); c.lineTo(p[0], p[1]); } c.fill(); }
function tripOnRoad(c, s, l, fn) { const q = tripPos(s, l); c.save(); c.translate(q.x, q.y); c.rotate(q.a); fn(c, q); c.restore(); }
// a pen line l px from the middle over the samples a..b of a stretch, in strokes of n samples that begin at the same places whichever
// piece they are in. o: { n, seed, wob, miss: how many strokes in a hundred are left out, w: (i) => its weight there }
function tripPen(c, a, b, [i0, i1], l, w, col, o = {}) {
  const n = o.n || 13, sd = o.seed || 1; c.fillStyle = col; c.beginPath();
  for (let k = Math.floor(Math.max(a, i0) / n); k * n < Math.min(b, i1); k++) { const h = tripHash(k, sd * 7 + 3); if (o.miss && h * 100 < o.miss) continue; const s0 = Math.max(a, k * n - (h > 0.6 ? 0.5 : 0)), s1 = Math.min(b, (k + 1) * n + (h > 0.7 ? 0.6 : 0)), q = []; if (s1 - s0 < 0.3) continue; for (let i = s0; i < s1; i++) q.push(...tripPt(i, l)); q.push(...tripPt(s1, l)); Quill.ribbon(c, Quill.dense(q, 5), w * (0.85 + 0.4 * tripHash(k, sd)), { seed: 1 + ((k * 17 + sd * 5) & 1023), wob: o.wob === undefined ? 0.5 : o.wob, a: 0.1, b: 0.14 }); }
  c.fill();
}
// the road's kinds: [kind, from sample, to sample]
let TRIP_KINDS = null;
function tripKinds() { if (TRIP_KINDS) return TRIP_KINDS; const I = t => Math.round(TP.tag[t] / TRIP.ds); TRIP_KINDS = [['street', -64, I('farm')], ['lane', I('farm'), I('burger')], ['street', I('burger'), I('hill')], ['pass', I('hill'), I('tunnel')], ['dark', I('tunnel'), I('tunnelEnd')], ['pass', I('tunnelEnd'), I('harbor')], ['quay', I('harbor'), I('pier') + 6], ['pier', I('pier') + 6, Math.round((tripNear(8430, 2264).s) / 10)], ['pier', Math.round(tripNear(8430, 3318).s / 10), I('ferryOut') + 14], ['city', I('ferryOut') + 14, I('bridge')], ['pass', I('bridgeEnd'), I('beach') - 20], ['sandy', I('beach') - 20, I('camp') - 12]]; return TRIP_KINDS; }
const TRIP_TAR = { street: '#8b857f', lane: '#a19482', pass: '#8f8379', dark: '#77706f', quay: '#a4988a', city: '#6d6a72', sandy: '#a99c88' };

function tripPaintRoad(c, x0, y0, S) {
  const hit = i => { const q = tripI(i); return q.x > x0 - 230 && q.x < x0 + S + 230 && q.y > y0 - 230 && q.y < y0 + S + 230; }, runs = [], J = tripKinds();
  J.forEach(([kind, a, b], n) => { for (let i = a; i <= b; i++) if (hit(i)) { let j = i; while (j < b && hit(j + 1)) j++; if (j > i) runs.push([kind, Math.max(a, i - 1), Math.min(b, j + 1), a, b, n]); i = j + 1; } });
  if (!runs.length) return;
  for (const [k, i0, i1, a, b] of runs) if (k === 'pass' && TP.Y[i0] < 2000 && TP.X[i0] > 6000) tripCliffs(c, i0, i1, a, b);
  for (const r of runs) tripVerge(c, r);
  for (const r of runs) if (r[0] === 'pier') tripPier(c, r); else tripTarmac(c, r, J);
  for (const r of runs) tripHem(c, r);
}
// how far the pavement has come in from the end of its stretch, 0..1
const tripTaper = (a, b, i) => clamp(Math.min(a < 0 ? 99 : i - a, b - i) / 7, 0, 1);
// ----- beside the road: pavements with their kerbs, crumbling edges, gravel
function tripVerge(c, [k, i0, i1, a, b]) {
  const hw = tripHw, ink = TRIP_INKS[k] || TRIP_INKS.street, R = [i0, i1];
  if (k === 'street' || k === 'city') {
    const w = k === 'city' ? 27 : 24, base = k === 'city' ? '#9b968f' : '#c4b8a2', T = i => tripTaper(a, b, i), step = k === 'city' ? 3 : 2, joints = [], cracks = [], weeds = [];
    for (const s of [-1, 1]) {
      tripStrip(c, i0, i1, i => s * hw(i), i => s * (hw(i) + T(i) * (w + 2.5)), 'rgba(52,40,30,0.34)'); tripStrip(c, i0, i1, i => s * hw(i), i => s * (hw(i) + T(i) * w), base);
      for (let i = Math.floor(i0 / step) * step; i < i1; i += step) { // flag by flag
        if (T(i) < 1 || T(i + step) < 1) continue; for (const [u, v] of [[5, w / 2 + 2], [w / 2 + 2, w]]) { const n = tripHash(i * 3 + s, u | 0), e = u === 5 ? 0 : (tripHash(i, 9) - 0.5) * 1.2 + step * 0.5; tripStrip(c, i + e, i + e + step, s * (hw(i) + u), s * (hw(i) + v), n < 0.4 ? `rgba(255,240,208,${0.08 + n * 0.5})` : `rgba(70,54,44,${(n - 0.4) * 0.34})`); joints.push([...tripPt(i + e, s * (hw(i) + u)), ...tripPt(i + e, s * (hw(i) + v))]); if (n > 0.93) cracks.push([...tripPt(i + e + 0.4, s * (hw(i) + u)), ...tripPt(i + e + 0.9, s * (hw(i) + (u + v) / 2)), ...tripPt(i + e + 0.7, s * (hw(i) + v))]); if (n < 0.1) weeds.push(tripPt(i + e, s * (hw(i) + u + 4))); }
      }
      const kn = 2; tripStrip(c, i0, i1, i => s * hw(i), i => s * (hw(i) + Math.min(1, T(i) * 2) * 5), k === 'city' ? '#b9b3a8' : '#ddd2ba'); for (let i = Math.floor(i0 / kn) * kn; i < i1; i += kn) if (T(i) > 0.3) { const n = tripHash(i, s + 90); if (n < 0.4) tripStrip(c, i, i + kn, s * hw(i), s * (hw(i) + 5), `rgba(80,62,48,${n * 0.6})`); joints.push([...tripPt(i, s * hw(i)), ...tripPt(i, s * (hw(i) + 5))]); }
      // the kerb that faces us shows its height
      tripStrip(c, i0, i1, i => s * (hw(i) - 3.6 * Math.max(0, -s * TP_CO(i)) * T(i)), i => s * hw(i), k === 'city' ? '#6f6a68' : '#9b8d77');
      tripPen(c, a, b, R, i => s * hw(i), 1.7, ink, { seed: 3 + s, n: 11 }); tripPen(c, a, b, R, i => s * (hw(i) + T(i) * 5), 0.9, Brush.a(ink, 0.7), { seed: 6 + s, miss: 12, n: 7 }); tripPen(c, a, b, R, i => s * (hw(i) + T(i) * w), 1.5, ink, { seed: 9 + s, n: 9, miss: 5 }); tripPen(c, a, b, R, i => s * (hw(i) + T(i) * (w / 2 + 2)), 0.8, Brush.a(ink, 0.5), { seed: 12 + s, miss: 16, n: 6 });
    }
    Quill.lines(c, joints, 0.95, Brush.a(ink, 0.62), { wob: 0.3, seed: 4, a: 0.1, b: 0.2 }); Quill.lines(c, cracks, 1, Brush.a(ink, 0.75), { wob: 0.8, seed: 8 }); tripBlades(c, weeds.map(([x, y]) => [x, y, 5, 3]), '#73803e');
  } else if (k === 'lane' || k === 'pass' || k === 'sandy') {
    const cols = k === 'lane' ? ['#b7a37a', '#9b8860'] : k === 'sandy' ? ['#e6d2a4', '#cdb27f'] : TP.Y[Math.max(0, i0)] > 3000 ? ['#c3b68a', '#a4966a'] : ['#d3ad84', '#ab8260'], pebble = [[], []];
    for (const s of [-1, 1]) { tripStrip(c, i0, i1, i => s * (hw(i) - 5), i => s * (hw(i) + 17 + 10 * tripNoise(i * 0.5, 9 + s)), Brush.a(cols[0], 0.45)); tripStrip(c, i0, i1, i => s * (hw(i) - 5), i => s * (hw(i) + 8 + 6 * tripNoise(i * 0.7, 3 + s)), cols[0]);
      for (let i = i0; i < i1; i++) for (let q = 0; q < 5; q++) { const n = tripHash(i * 5 + q, s * 11 + 40), v = tripHash(i * 3 + q, s + 77); pebble[n < 0.5 ? 0 : 1].push([...tripPt(i + v, s * (hw(i) + 1 + n * 20 * v)), 0.6 + v * 1.5]); } tripPen(c, a, b, R, i => s * (hw(i) + 9 + 6 * tripNoise(i * 0.7, 3 + s)), 1, Brush.a(ink, 0.42), { seed: 20 + s, miss: 34, n: 5, wob: 1 }); }
    for (const [L, col] of [[pebble[0], cols[1]], [pebble[1], Brush.lite(cols[0], 0.35)]]) { c.fillStyle = col; c.beginPath(); for (const [x, y, r] of L) { c.moveTo(x + r * 1.2, y); c.ellipse(x, y, r * 1.2, r * 0.85, 0, 0, 6.3); } c.fill(); }
  } else if (k === 'dark') tripStrip(c, i0, i1, i => -(hw(i) + tripVg(i)), i => hw(i) + tripVg(i), '#8d837c');
}
const TP_CO = i => Math.cos(TP.A[clamp(Math.round(i), 0, TP.N - 1)]);
const TRIP_INKS = { street: '#33271f', city: '#26222c', lane: '#46361f', pass: '#432c20', dark: '#251e22', quay: '#3a2c22', sandy: '#5c4527', pier: '#2f2018' };
// ----- the road itself: tar laid on with a wide brush, ruts, chippings, patches, cracks, paint that has been driven over
function tripTarmac(c, [k, i0, i1, a, b, no], J) {
  const hw = tripHw, base = TRIP_TAR[k], ink = TRIP_INKS[k], R = [i0, i1], wide = k === 'city', e0 = no && TRIP_TAR[J[no - 1][0]] ? 0.6 : 0, e1 = J[no + 1] && TRIP_TAR[J[no + 1][0]] ? 0.6 : 0;
  const crumble = k === 'lane' || k === 'sandy' ? 5 : k === 'pass' ? 2.4 : 0, edge = s => i => s * (hw(i) - crumble * tripNoise(i * 0.9, 31 + s)); tripStrip(c, Math.max(a - e0, i0 - (i0 === a ? e0 : 0)), i1 + (i1 === b ? e1 : 0), edge(-1), edge(1), base);
  const lt = qMix(base, '#fff0d2', 0.3), dk = qMix(base, '#2a2028', 0.36), wm = qMix(base, '#b08a5c', 0.34), br = Quill.brush(c);
  for (let i = Math.floor(i0 / 2) * 2; i < i1; i += 2) for (let q = 0; q < (wide ? 7 : 4); q++) { const h = tripHash(i * 7 + q, 211), v = tripHash(i + q * 31, 17), l = (h * 2 - 1) * (hw(i) - 9), len = 34 + v * 60; if (i + len / 20 > b + 1 || i - len / 20 < a - 1) continue; const p = tripPt(i + v, l); br.dab(p[0], p[1], TI.a + (v - 0.5) * 0.16, len, 0.2 + h * 0.12, [lt, dk, wm, base][(h * 97 | 0) % 4], 1 + (v * 4 | 0), 0.16 + 0.2 * v); }
  for (const l of wide ? [-92, -68, -40, -16, 14, 38, 68, 92] : [-37, -16, 16, 37]) for (let i = Math.floor(i0 / 4) * 4; i < i1; i += 4) { const v = tripHash(i, l + 5), p = tripPt(i, l + (v - 0.5) * 3); if (i > a + 2 && i < b - 2) br.dab(p[0], p[1], TI.a, 78, 0.12, dk, 1 + (v * 4 | 0), 0.3); } br.done();
  if (k === 'quay') { tripSetts(c, i0, i1, a, b, ink); } else {
    const chips = [[], []], patch = [], cracks = [], holes = [];
    for (let i = Math.floor(i0); i < i1; i++) for (let j = 0; j < (wide ? 20 : 12); j++) { const u = tripHash(i, j * 13), v = tripHash(i * 3, j + 5); chips[tripHash(j, i) < 0.5 ? 0 : 1].push([...tripPt(i + v, (u * 2 - 1) * (hw(i) - 4)), 0.4 + v * 0.75]); }
    for (const [L, col] of [[chips[0], 'rgba(255,240,212,0.3)'], [chips[1], Brush.a(ink, 0.34)]]) { c.fillStyle = col; c.beginPath(); for (const [x, y, r] of L) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.3); } c.fill(); }
    for (let i = Math.floor(i0) - 4; i < i1 + 4; i++) { if (i < a + 4 || i > b - 4) continue; const n = tripHash(i, 501), l = (tripHash(i, 7) - 0.5) * (hw(i) * 1.3); if (n < 0.022) patch.push([i, l]); else if (n < 0.085 && k !== 'dark') cracks.push([i, l]); else if (n > 0.984 && (k === 'street' || k === 'city')) holes.push([i, l]); }
    for (const [i, l] of patch) { const w = 1.4 + tripHash(i, 3) * 1.2, h = 9 + tripHash(i, 4) * 9, P = Quill.path(g => { [[-w, -h], [w * 0.9, -h * 0.94], [w, h * 0.9], [-w * 0.94, h]].forEach(([u, v], n) => { const p = tripPt(i + u, l + v); n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); }); Quill.fill(c, P, Brush.a(dk, 0.4)); Quill.ink(c, P, 1.1, Brush.a(ink, 0.6), { seed: i & 255, wob: 0.6, even: true }); Quill.hatch(c, [P.box()[0], P.box()[1], P.box()[2], P.box()[3]].map((v, n) => (n < 2 ? v + 4 : v - 8)), { ang: TI.a - 0.7, gap: 5, len: 9, w: 0.7, col: ink, a: 0.24, seed: i & 63 }); }
    const L = [], L2 = []; for (const [i, l] of cracks) { let u = i, v = l; const q = [...tripPt(u, v)], d = tripHash(i, 12) < 0.5 ? 1 : -1, cross = tripHash(i, 14) < 0.4; for (let n = 1; n < 7; n++) { u += cross ? (tripHash(i, n) - 0.5) * 0.7 : 0.5 + tripHash(i, n) * 0.5; v += cross ? 6 * d : (tripHash(i, n + 20) - 0.5) * 9; if (Math.abs(v) > hw(i) - 3 || u > b - 1) break; q.push(...tripPt(u, v)); if (n % 3 === 1) L2.push([...tripPt(u, v), ...tripPt(u + 0.35, v + 5 * d), ...tripPt(u + 0.5, v + 9 * d)]); } L.push(q); } Quill.lines(c, L, 1.25, Brush.a(ink, 0.66), { wob: 0.7, seed: 5, a: 0.1, b: 0.6 }); Quill.lines(c, L2, 0.9, Brush.a(ink, 0.5), { wob: 0.4, seed: 6, a: 0, b: 0.8 });
    for (const [i, l] of holes) { const p = tripPt(i, l), P = Quill.path(g => g.ellipse(p[0], p[1], 8.6, 7.6, 0, 0, 6.3)); Quill.fill(c, P, '#6b655f'); c.save(); P.on(c); c.clip(); const G = []; for (let n = -3; n < 4; n++) { G.push([p[0] - 9, p[1] + n * 3, p[0] + 9, p[1] + n * 3]); G.push([p[0] + n * 3.2, p[1] - 9, p[0] + n * 3.2, p[1] + 9]); } Quill.lines(c, G, 0.8, Brush.a(ink, 0.7), { wob: 0.1 }); c.restore(); Quill.ink(c, P, 1.6, ink, { seed: i & 63 }); Quill.line(c, [p[0] - 2, p[1] - 6.4, p[0] + 4, p[1] - 5.4, p[0] + 6.6, p[1] - 2], 0.9, 'rgba(255,240,210,0.6)', { smooth: true }); }
  }
  // paint on the road
  const wh = k === 'city' ? '#d9d3c4' : '#efe6d0', ye = '#d9a944', dash = (l, w, on, off, col, al) => { for (let i = Math.floor(i0); i < i1; i++) { const m = ((i % (on + off)) + on + off) % (on + off); if (m >= on || i < a + 2 || i > b - 2) continue; const w0 = w * (0.86 + 0.24 * tripHash(i, 61)), j = (tripHash(i, 62) - 0.5) * 0.7; tripStrip(c, i - (m ? 0.02 : 0), i + 1, l - w0 / 2 + j, l + w0 / 2 + j, Brush.a(col, al)); } }, line = (l, w, col, al) => tripPen(c, a, b, R, l, w, Brush.a(col, al), { n: 9, seed: 31 + (typeof l === 'number' ? Math.round(l) : 7), wob: 0.3 });
  if (k === 'street') dash(0, 3.4, 2, 2, wh, 0.9); if (k === 'lane') dash(0, 2.8, 1, 3, wh, 0.55); if (k === 'sandy') dash(0, 2.8, 2, 3, wh, 0.5);
  if (k === 'pass' || k === 'dark') { line(-2.7, 2.2, ye, 0.92); line(2.7, 2.2, ye, 0.92); for (const s of [-1, 1]) line(i => s * (hw(i) - 6), 2.4, wh, 0.8); }
  if (wide) { for (const s of [-1, 1]) { line(s * 2.8, 2.2, ye, 0.9); line(i => s * (hw(i) - 6), 1.8, wh, 0.5); } for (let i = Math.floor(i0); i < i1; i++) if (hw(i) > 90 && ((i % 5) + 5) % 5 < 2) for (const s of [-1, 1]) tripStrip(c, i, i + 1, s * 54 - 1.4, s * 54 + 1.4, Brush.a(wh, 0.82)); }
  const worn = []; for (let i = Math.floor(i0); i < i1; i++) for (let q = 0; q < 4; q++) { const l = q < 2 ? (tripHash(i, q + 70) - 0.5) * 7 : (q === 2 ? 1 : -1) * (hw(i) - 6 + (tripHash(i, q) - 0.5) * 3), h = tripHash(i * 3, q + 44); if (h < 0.6) worn.push([...tripPt(i + h, l), ...tripPt(i + h + 0.24, l + (h - 0.3) * 4)]); } Quill.lines(c, worn, 0.9, Brush.a(base, 0.9), { wob: 0.2, seed: 3 });
  if (k !== 'street' && k !== 'city') for (const s of [-1, 1]) tripPen(c, a, b, R, edge(s), k === 'pass' || k === 'dark' ? 1.7 : 1.4, k === 'sandy' ? Brush.a(ink, 0.7) : ink, { seed: 40 + s, n: 7, miss: k === 'pass' ? 6 : 16, wob: 0.7 });
  // where one tar ends and the next begins: a rough seam (this road is laid over the end of the one before)
  if (e0 && i0 === a) { const q = [], h0 = hw(a) - 1; for (let l = -h0; l <= h0; l += 6.5) q.push(tripPt(a - 0.7 - 0.75 * tripHash(a, Math.round(l)), l)); Quill.fill(c, Quill.path(g => { q.forEach((p, n) => (n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); for (const l of [h0, -h0]) g.lineTo(...tripPt(a - 0.5, l)); g.closePath(); }), base); Quill.line(c, q.flat(), 1.7, Brush.a(ink, 0.8), { wob: 0.4, seed: 9 }); }
  if (k === 'sandy') { const P = []; for (let i = Math.max(a, Math.floor(i0)); i < i1; i++) { const m = tripNoise(i * 0.35, 4); if (m > 0.52) P.push([i, (tripHash(i, 3) < 0.5 ? -1 : 1) * (hw(i) - 10 * m), 34 * m]); } const bb = Quill.brush(c); for (const [i, l, r] of P) for (let q = 0; q < 5; q++) { const p = tripPt(i + (q - 2) * 0.5, l + (tripHash(i, q) - 0.5) * 12); bb.dab(p[0], p[1], TI.a + 0.1, r * 2, 0.3, ['#e6d2a4', '#d4ba88', '#efdfb8'][q % 3], 1 + q % 4, 0.7); } // blown sand, and the tar's broken end by the camp
    for (let i = Math.max(Math.floor(i0), b - 12); i < i1 && i > b - 13; i++) for (let l = -46; l < 50; l += 9) if (tripHash(i, l) < (i - b + 13) / 12) { const p = tripPt(i + tripHash(l, i), l); bb.dab(p[0], p[1], TI.a + (tripHash(l, 3) - 0.5), 46, 0.42, ['#e2cc9c', '#d6bf8e', '#ecd9ae'][Math.abs(i + l) % 3], 1 + Math.abs(l + i) % 4, 0.95); } bb.done(); }
}
// stone setts of the harbour street, in rows across it
function tripSetts(c, i0, i1, a, b, ink) {
  const hw = tripHw, J = [], T = {}; for (let i = Math.floor(i0); i < i1; i++) for (let l = -Math.floor(hw(i) / 11) * 11; l < hw(i) - 4; l += 11) { const o = (i & 1) * 5, n = tripHash(i * 7, l + 300), u = l + o, v = Math.min(hw(i) - 2, u + 11); if (v - u < 3) continue; const k = n < 0.3 ? 'rgba(255,240,206,0.22)' : n < 0.55 ? 'rgba(84,62,46,0.2)' : n < 0.7 ? 'rgba(150,100,70,0.2)' : null; if (k) (T[k] = T[k] || []).push([i, u, v]); J.push([...tripPt(i + 0.06, u + 1), ...tripPt(i + 0.02, (u + v) / 2), ...tripPt(i + 0.06, v - 1)]); if (n > 0.12) J.push([...tripPt(i + 0.08, u + 0.6), ...tripPt(i + 0.92, u + 0.6)]); }
  for (const k in T) { c.fillStyle = k; c.beginPath(); for (const [i, u, v] of T[k]) { const q = [tripPt(i + 0.1, u + 1), tripPt(i + 0.96, u + 1), tripPt(i + 0.96, v), tripPt(i + 0.1, v)]; q.forEach((p, n) => (n ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); } c.fill(); }
  Quill.lines(c, J, 0.85, Brush.a(ink, 0.55), { wob: 0.3, seed: 2, a: 0.15, b: 0.25 });
}
// the wooden piers of the ferry: planks on piles, with nail heads, gaps and splits
function tripPier(c, [k, i0, i1, a, b]) {
  const e = i => tripHw(i) + tripVg(i) - 4, ink = TRIP_INKS.pier, J = [], G = [], nails = []; for (let i = Math.floor(i0); i < i1; i++) { const n = tripHash(i, 77); tripStrip(c, i, i + 1.02, -e(i), e(i), qMix('#a5835c', n < 0.5 ? '#6f5239' : '#c6a478', Math.abs(n - 0.5) * 1.3)); J.push([...tripPt(i, -e(i)), ...tripPt(i, 0), ...tripPt(i, e(i))]); for (let q = 0; q < 7; q++) { const l = (tripHash(i, q) * 2 - 1) * (e(i) - 24), v = tripHash(q, i); G.push([...tripPt(i + 0.2 + v * 0.6, l), ...tripPt(i + 0.25 + v * 0.55, l + 10 + v * 20)]); } for (const s of [-1, 1]) for (const l of [0.32, 0.88]) nails.push(tripPt(i + 0.5, s * l * e(i))); }
  Quill.lines(c, G, 0.8, Brush.a(ink, 0.42), { wob: 0.6, seed: 7 }); Quill.lines(c, J, 1.5, ink, { wob: 0.6, seed: 3, a: 0.02, b: 0.02 }); c.fillStyle = Brush.a(ink, 0.8); c.beginPath(); for (const [x, y] of nails) { c.moveTo(x + 1, y); c.arc(x, y, 1, 0, 6.3); } c.fill();
  for (const s of [-1, 1]) { tripStrip(c, i0, i1, i => s * (e(i) - 9), i => s * e(i), '#7d5d40'); for (const [l, w] of [[9, 1.2], [0, 1.9]]) tripPen(c, a, b, [i0, i1], i => s * (e(i) - l), w, ink, { seed: 50 + s + l, n: 8, wob: 0.4 }); tripPen(c, a, b, [i0, i1], i => s * (e(i) - 5), 0.7, Brush.a(ink, 0.5), { seed: 57 + s, n: 5, miss: 30, wob: 0.6 }); }
  for (let i = Math.floor(i0); i < i1; i++) if (((i % 5) + 5) % 5 < 2) tripStrip(c, i + 0.05, i + 0.95, -1.7, 1.7, 'rgba(239,230,208,0.75)');
}
// grass that has grown over the edge of everything beside the road
function tripHem(c, [k, i0, i1, a, b]) {
  if (k === 'pier' || k === 'dark' || k === 'quay' || k === 'city') return; const B = {}; for (let i = Math.floor(i0); i < i1; i++) for (const s of [-1, 1]) for (let q = 0; q < 3; q++) { const u = i + tripHash(i * 3 + q, s + 5), h = tripHash(i * 7 + q, s + 21), w = k === 'street' ? 24 * tripTaper(a, b, u) + 1 : k === 'lane' ? 10 + 14 * h : 14 + 16 * h; if (k === 'street' ? h > 0.72 : h > 0.5) continue; const p = tripPt(u, s * (tripHw(u) + w)), L = tripLand(p[0], p[1]).k; if (L === 'sand' || L === 'night' || L === 'quay' || L === 'rock' && h > 0.14) continue; (B[L] = B[L] || []).push([p[0], p[1] + 1.5, 4 + h * 9, 4]); }
  for (const L in B) TRIP_BRUSH[L][1].forEach((col, n) => tripBlades(c, B[L].filter((q, m) => n < 2 || m % 2), col, n * 0.55, 1 - n * 0.16));
}
// clumps of grass blades [x, y, how long, how many], all of one colour in one go
function tripBlades(c, list, col, turn = 0, k = 1) { c.fillStyle = col; c.beginPath(); for (const [x, y, l, n] of list) { const h = tripHash(x * 10, y * 10); for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) - 0.5 : 0, v = tripHash(i * 7 + h * 999, 3); QB.leafTo(c, x + u * n * 1.5 + turn, y + v * 1.2, l * k * (0.7 + 0.5 * v) * (1 - Math.abs(u) * 0.5), -1.57 + u * 1.1 + (h - 0.5) * 0.5 + turn * 0.2, 0.2); } } c.fill(); }

/* ---------- the pass: rock faces under every road, on the side that looks at us ---------- */
// They stand in facets between breaks that belong to the road's samples: some catch the light, some turn away and are hatched
function tripCliffs(c, i0, i1, a, b) {
  const ink = '#3d2419', at = (i, s) => { const j = clamp(i, 0, TP.N - 1), l = s * (TP.HW[j] + TP.VG[j] - 6), ny = Math.cos(TP.A[j]) * s; return [TP.X[j] - Math.sin(TP.A[j]) * l, TP.Y[j] + Math.cos(TP.A[j]) * l, TP.X[j] < 7060 ? 40 * Math.max(0, ny) * clamp((TP.X[j] - 6990) / 60, 0, 1) : 92 * Math.pow(Math.max(0, ny), 0.6) * clamp((b - i - 9) / 14, 0, 1)]; };
  for (const s of [-1, 1]) {
    const brk = i => i === a || i === b || tripHash(i, s + 61) < 0.3 && tripHash(i - 1, s + 61) >= 0.3; let p = i0; while (p > a && !brk(p)) p--; const F = []; while (p < i1 && p < b) { let q = p + 1; while (q < b && !brk(q)) q++; F.push([p, q]); p = q; }
    const foot = i => 7 * tripNoise(i * 0.9 + s * 9, 3) - 2, big = F.filter(([u, v]) => { let m = 0; for (let i = u; i <= v; i++) m = Math.max(m, at(i, s)[2]); return m > 5; }); if (!big.length) continue;
    // shade on the ground at its foot
    c.fillStyle = 'rgba(66,36,26,0.3)'; c.beginPath(); for (const [u, v] of big) for (let i = u; i < v; i++) { const [ax, ay, h] = at(i, s), [bx, by, h1] = at(i + 1, s); if (h < 3 && h1 < 3) continue; c.moveTo(ax + 2, ay + h - 4); c.lineTo(bx + 2, by + h1 - 4); c.lineTo(bx - 20, by + h1 + 13 * h1 / 92 + 5 * tripNoise(i + 1, 8)); c.lineTo(ax - 20, ay + h + 13 * h / 92 + 5 * tripNoise(i, 8)); c.lineTo(ax + 2, ay + h - 4); } c.fill();
    const lite = [], dark = [], strata = [], str2 = [], edges = [], cracks = [], br = Quill.brush(c), tuft = [], stones = [];
    const toneOf = u => { const n = tripHash(u, s + 70); return n < 0.36 ? 0 : n < 0.7 ? 1 : 2; }, FACE = ['#dcb286', '#b98a66', '#90634d'];
    // (all faces first: the brush moves the pen's paper while it is at work)
    for (const [u, v] of big) {
      const top = [], bot = []; for (let i = u; i <= v; i++) { const [x, y, h] = at(i, s); top.push(x, y); bot.unshift(x, y + h + (h > 6 ? foot(i) : 0)); }
      c.fillStyle = c.strokeStyle = FACE[toneOf(u)]; c.lineWidth = 0.8; c.beginPath(); c.moveTo(top[0], top[1]); for (const L of [top, bot]) for (let i = 0; i < L.length; i += 2) c.lineTo(L[i], L[i + 1]); c.closePath(); c.fill(); c.stroke();
    }
    for (const [u, v] of big) {
      const tone = toneOf(u), col = FACE[tone];
      const [x0, y0, h0] = at(u, s), [x1, y1, h1] = at(v, s), hm = Math.max(h0, h1), kink = (tripHash(u, 5) - 0.5) * 0.09;
      for (let q = 0; q < 3 * (v - u); q++) { const f = tripHash(u * 9 + q, 6), g = 0.12 + 0.76 * tripHash(q, u * 5), j = u + f * (v - u), [x, y, h] = at(Math.floor(j), s); if (h < 24) continue; br.dab(x + (f * 91 % 10), y + h * g, 1.57 + (f - 0.5) * 0.4, Math.min(h * 0.6, 24 + 30 * f), 0.3, [qMix(col, '#ffe9bd', 0.4), qMix(col, '#3a2030', 0.36), qMix(col, '#c98a5a', 0.4)][q % 3], 1 + q % 4, 0.34); }
      if (hm > 12) { edges.push([x0, y0 + 1, x0 + 1.6 * kink * 20, y0 + h0 * 0.5, x0 - kink * 12, y0 + h0 + foot(u) - 1]); for (const [f, w] of [[0.2, 0], [0.4, 1], [0.58, 0], [0.8, 1]]) { const L = []; for (let i = u; i <= v; i++) { const [x, y, h] = at(i, s); L.push(x + (i === u ? 1 : i === v ? -1 : 0), y + h * (f + kink + 0.05 * (tripNoise(i * 0.6, f * 9) - 0.5))); } if (tripHash(u, f * 50) > 0.2) (w ? strata : str2).push(L); } }
      if (tone === 0) lite.push([x1 - 2.2, y1 + 4, x1 - 2.4, y1 + h1 * 0.5, x1 - 1.6, y1 + h1 * 0.86]);
      if (tone === 2) for (let i = u; i < v; i++) for (let q = 0; q < 14; q++) { const [x, y, h] = at(i, s), g = q / 14 + tripHash(i, q) * 0.05; if (h > 10) dark.push([x + tripHash(q, i) * 4, y + h * g + 7, x + 5, y + h * g + 1, x + 10, y + h * g - 4]); }
      if (tone === 1) for (let i = u; i < v; i++) for (let q = 0; q < 6; q++) { const [x, y, h] = at(i, s), g = 0.62 + q * 0.065; if (h > 10 && tripHash(i, q + 40) < 0.7) dark.push([x, y + h * g + 6, x + 6, y + h * g - 1]); }
      if (tripHash(u, 99) < 0.45 && hm > 30) { const j = (u + v) >> 1, [x, y, h] = at(j, s); cracks.push([x, y + h * 0.1, x + 4, y + h * 0.3, x - 2, y + h * 0.5, x + 3, y + h * 0.74]); }
      for (let i = u; i < v; i++) { const [x, y, h] = at(i, s), m = tripHash(i, s + 33); if (h > 12 && m < 0.34) tuft.push([x + m * 20, y + 3 + m * 6, 6 + m * 14, 5]); if (h > 20 && m > 0.72) stones.push([x + (m - 0.9) * 40, y + h + 4 + (m - 0.72) * 40, 3 + (m - 0.72) * 26, (m * 1e6) | 0]); }
    }
    br.done(); Quill.lines(c, dark, 0.95, Brush.a(ink, 0.5), { wob: 0.2, seed: 3, a: 0.3, b: 0.4 }); Quill.lines(c, str2, 1, Brush.a(ink, 0.5), { wob: 0.7, seed: 5 }); Quill.lines(c, strata, 1.5, Brush.a(ink, 0.7), { wob: 0.8, seed: 7 }); Quill.lines(c, strata.map(q => q.map((v, i) => v + (i & 1 ? 2 : 0))), 1.2, 'rgba(255,226,180,0.34)', { wob: 0.8, seed: 7 });
    Quill.lines(c, lite, 1.8, 'rgba(255,238,200,0.6)', { wob: 0.4, seed: 8 }); Quill.lines(c, edges, 1.6, ink, { wob: 0.7, seed: 9, a: 0.06, b: 0.3 }); Quill.lines(c, cracks, 1.2, ink, { wob: 0.6, seed: 10, a: 0, b: 0.8 });
    const lip = [], base = []; for (const [u, v] of big) { const L = [], M = []; for (let i = u; i <= v; i++) { const [x, y, h] = at(i, s); if (h > 3) { L.push(x, y); M.push(x, y + h + (h > 6 ? foot(i) : 0)); } } if (L.length > 2) { lip.push(L); base.push(M); } } Quill.lines(c, lip.map(q => q.map((v, i) => v + (i & 1 ? 2.2 : 0))), 1.8, 'rgba(255,236,196,0.7)', { wob: 0.4, seed: 11, a: 0.02, b: 0.02 }); Quill.lines(c, lip, 2.1, ink, { wob: 0.5, seed: 12, a: 0.03, b: 0.05 }); Quill.lines(c, base, 1.7, ink, { wob: 0.7, seed: 13, a: 0.05, b: 0.1 });
    for (const [x, y, r, h] of stones) QLand.stone(c, x, y, r, '#c39a74', h, { col: '#b98a66', deep: '#5a3a2a' }); TRIP_BRUSH.rock[1].forEach((col, n) => tripBlades(c, tuft, col, n * 0.6, 1 - n * 0.14));
  }
}

/* ---------- one piece ---------- */
// its colours alone, soft: what is seen for the moment a painter still needs for the rest
function tripWash(cx, cy) {
  const id = cx * 1000 + cy; let cv = TG.wash.get(id); if (cv) return cv; const S = TRIP_CH, q = 8, n = S / q + 3, x0 = cx * S, y0 = cy * S; cv = document.createElement('canvas'); cv.width = cv.height = n; const tc = cv.getContext('2d'), im = tc.createImageData(n, n), D = im.data; let sea = false, land = false;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = x0 + (i - 1) * q, y = y0 + (j - 1) * q, L = tripLand(x, y), o = (j * n + i) * 4, f = 0.95 + 0.1 * tripNoise(x / 22 + 11, y / 22), d = tripSea(x, y); let r = L.r * f, g = L.g * f, b = L.b * f; if (d < 6) land = true; if (d > -60) { if (d > -14) sea = true; if (L.k === 'sand' && d < 6) { const w = clamp((d + 60) / 50, 0, 1) * 0.8; r += (168 - r) * w; g += (142 - g) * w; b += (102 - b) * w; } const w = clamp((d + 6) / 12, 0, 1), dp = clamp(d / 190, 0, 1), m = 0.94 + 0.12 * tripNoise(x / 60, y / 26), R = (136 + (44 - 136) * Math.pow(dp, 0.6)) * m, G = (174 + (98 - 174) * Math.pow(dp, 0.7)) * m, Bb = (160 + (112 - 160) * dp) * m; r += (R - r) * w; g += (G - g) * w; b += (Bb - b) * w; } D[o] = r; D[o + 1] = g; D[o + 2] = b; D[o + 3] = 255; }
  tc.putImageData(im, 0, 0); cv.sea = sea ? 1 : 0; cv.land = land ? 1 : 0; TG.wash.set(id, cv); if (TG.wash.size > 60) TG.wash.delete(TG.wash.keys().next().value); return cv;
}
const tripLay = (c, w, x, y, S) => { const n = S / 8 + 3; c.imageSmoothingEnabled = true; c.drawImage(w, 1.5, 1.5, n - 3, n - 3, x, y, S, S); };
const tripSharp = () => Math.min(Pictures.finest, Math.max(1.2, canvas.width / W * 1.3)); // (1.3: the camera's zoom)
function tripPiece(cx, cy, k) {
  const S = TRIP_CH, w = tripWash(cx, cy), cv = document.createElement('canvas'), pure = Quill.pure; cv.width = cv.height = Math.ceil(S * k); const c = cv.getContext('2d'), x0 = cx * S, y0 = cy * S; c.scale(cv.width / S, cv.height / S); c.translate(-x0, -y0); c.lineCap = 'round'; c.lineJoin = 'round'; Quill.pure = true;
  try {
    tripLay(c, w, x0, y0, S); tripStrokes(c, x0, y0, S, w); if (w.land) tripMarks(c, x0, y0, S); if (w.sea) tripWater(c, x0, y0, S);
    const lay = under => { for (const d of TA.decals) if (!!d.under === under && d.x1 > x0 && d.x0 < x0 + S && d.y1 > y0 && d.y0 < y0 + S) { c.save(); d.paint(c, [x0 - 8, y0 - 8, x0 + S + 8, y0 + S + 8]); c.restore(); } };
    if (w.sea) tripQuays(c, x0, y0, S); lay(true); tripPaintRoad(c, x0, y0, S); lay(false);
  } finally { Quill.pure = pure; }
  cv.sea = w.sea; return cv;
}
// broad strokes of the brush over everything, land and water
function tripStrokes(c, x0, y0, S, w) {
  const g = 26, br = Quill.brush(c); for (let j = Math.floor(y0 / g) - 2; j * g < y0 + S + 50; j++) for (let i = Math.floor(x0 / g) - 2; i * g < x0 + S + 50; i++) {
    const h = tripHash(i * 3 + 1, j * 5 + 2), u = tripHash(i + 70, j), v = tripHash(i, j + 90), x = (i + u) * g, y = (j + v) * g, d = w.sea ? tripSea(x, y) : -99; if (d > -4) { if (d < 4) continue; const dp = clamp(d / 190, 0, 1), cols = [qMix('#a7c7b4', '#5d938f', dp), qMix('#6d9d96', '#234f63', dp), qMix('#8fb8a6', '#3c7480', dp), qMix('#7fa9a4', '#2c5c70', dp)]; br.dab(x, y, (u - 0.5) * 0.16, 40 + 50 * v, 0.2, cols[(h * 97 | 0) % 4], 1 + (v * 4 | 0), 0.4); continue; }
    const L = tripLand(x, y).k, C = TRIP_BRUSH[L][0], flat = L === 'sand' || L === 'rock' ? 0.24 : L === 'quay' || L === 'night' ? 0.1 : 0.7; br.dab(x, y, (u - 0.5) * flat * 2, 30 + 46 * v, 0.34, C[(h * 97 | 0) % C.length], 1 + (u * 4 | 0), 0.26 + 0.16 * v);
  } br.done();
}
// what grows and lies there: one small thing per cell, the same whichever piece it falls in
function tripMarks(c, x0, y0, S) {
  const g = 17, G = {}, ticks = [], bloom = [], stones = [], lines = {}, put = (k, q) => (lines[k] = lines[k] || []).push(q); let flag = false, any = false;
  for (let j = Math.floor(y0 / g) - 1; j * g < y0 + S + 22; j++) for (let i = Math.floor(x0 / g) - 2; i * g < x0 + S + 30; i++) {
    const h = tripHash(i * 2 + 5, j), u = tripHash(i * 5, j * 3 + 1), v = tripHash(i + 9, j * 7), x = (i + u) * g, y = (j + v) * g; if (tripSea(x, y) > -8) continue; const L = tripLand(x, y).k;
    if (L === 'night' || L === 'quay') { flag = true; continue; } any = true;
    const k = TRIP_BRUSH[L][2]; if (k) {
      const p = tripNoise(x / 88 + 9, y / 60), q = tripNoise(x / 150 + 20, y / 120 + 4); if (h < 0.42 + p * 0.5) (G[L] = G[L] || []).push([x, y, (3 + v * 3 + Math.max(0, p - 0.45) * 17) * k, p > 0.55 ? 5 : 3]);
      if (h > 0.9) ticks.push([x, y, x + 1.2, y - 5 - v * 5], [x + 3, y + 0.6, x + 5.4, y - 4 - u * 4], [x - 2.6, y + 0.4, x - 4.4, y - 3.6 - u * 4]);
      if (q > 0.62 && h > 0.6 && h < 0.72) bloom.push([x, y, 6 + v * 6, u, h, L]); else if (h > 0.985) stones.push([x, y, 3 + v * 5, (h * 1e6) | 0, L]);
    } else if (L === 'rock') {
      const p = tripNoise(x / 120 + 3, y / 80); if (h < 0.16) { const l = 12 + u * 30; put('r1', [x - l, y + 2, x - l * 0.3, y - 3 + v * 4, x + l * 0.4, y - 1 + u * 3, x + l, y - 2]); if (h < 0.09) put('r2', [x - l + 2, y + 4.2, x - l * 0.3, y - 0.8 + v * 4, x + l * 0.4, y + 1 + u * 3, x + l - 3, y + 0.4]); }
      else if (h < 0.2) { const l = 5 + v * 7; for (let n = 0; n < 6; n++) put('r3', [x + n * 4, y + l * 0.6, x + n * 4 + 5, y - l * 0.6]); } else if (h > 0.93) stones.push([x, y, 2.6 + v * v * 10, (h * 1e6) | 0, L]); else if (h > 0.9 || p > 0.72 && h > 0.6) (G[L] = G[L] || []).push([x, y, 5 + v * 7, 5]); else if (h < 0.23) put('r4', [x, y, x + 5, y + 4, x + 4, y + 10, x + 10, y + 14]);
    } else {
      if (h < 0.2) { const l = 13 + u * 18; put(h < 0.11 ? 's1' : 's2', [x - l, y + 1, x - l * 0.4, y - 2.6, x + l * 0.1, y + 0.4, x + l * 0.6, y + 2.6, x + l, y]); } else if (h > 0.982) stones.push([x, y, 2.4 + v * 3.6, (h * 1e6) | 0, L]); else if (h > 0.966) bloom.push([x, y, 0, u, v, 'shell']); else if (h > 0.5 && h < 0.56) put('s3', [x, y, x + 1, y + 0.6]);
    }
  }
  if (flag) tripFlags(c, x0, y0, S); if (!any) return;
  const ink = '#3a2c1c'; if (lines.r3) Quill.lines(c, lines.r3, 0.8, 'rgba(74,44,28,0.36)', { wob: 0.2, seed: 3, a: 0.3, b: 0.4 }); if (lines.r2) Quill.lines(c, lines.r2, 1.4, 'rgba(255,232,188,0.42)', { smooth: true, wob: 0.6, seed: 5 }); if (lines.r1) Quill.lines(c, lines.r1, 1.05, 'rgba(70,40,26,0.55)', { smooth: true, wob: 0.6, seed: 5 }); if (lines.r4) Quill.lines(c, lines.r4, 1.2, 'rgba(60,34,24,0.7)', { wob: 0.7, seed: 6, a: 0, b: 0.8 });
  if (lines.s1) Quill.lines(c, lines.s1, 0.95, 'rgba(120,86,46,0.42)', { smooth: true, wob: 0.4, seed: 5 }); if (lines.s2) Quill.lines(c, lines.s2, 1.7, 'rgba(255,244,212,0.6)', { smooth: true, wob: 0.4, seed: 8 }); if (lines.s3) Quill.lines(c, lines.s3, 1.6, 'rgba(110,78,44,0.5)', { wob: 0 });
  const ST = { lawn: ['#aba08a', '#7e9449'], meadow: ['#b5a88a', '#96994e'], hill: ['#ad9f85', '#8c8a4a'], dune: ['#b5a88a', '#a19c5c'], rock: ['#c9a27c', '#a87d5c'], sand: ['#b8a68a', '#c9af80'] }; for (const [x, y, r, h, L] of stones) QLand.stone(c, x, y, r, ST[L][0], h, { col: ST[L][1], deep: '#4a3a26' });
  for (const L in G) { const T = TRIP_BRUSH[L][1], Q = G[L]; tripBlades(c, Q, T[0], 0, 1); tripBlades(c, Q, T[1], 0.7, 0.86); tripBlades(c, Q.filter((q, n) => tripHash(q[0], q[1]) < 0.6), T[2], 1.4, 0.7); } Quill.lines(c, ticks, 0.95, Brush.a(ink, 0.55), { wob: 0.2, seed: 2, a: 0, b: 0.7 });
  const FC = { lawn: ['#e9dfc0', '#d9b35a', '#c98a86'], meadow: ['#b5493c', '#e6dcc4', '#d9b35a', '#7d86ad'], hill: ['#a58ab0', '#e6dcc4', '#d9a944'], dune: ['#c98a86', '#e9dfc0'] };
  for (const [x, y, l, u, v, L] of bloom) if (L === 'shell') tripShell(c, x, y, u, v); else QB.bloom(c, x, y, l, (u - 0.5) * 5, FC[L][(tripHash(x / 90, y / 70) * 97 | 0) % FC[L].length], (v * 1000 | 0) % 3, (u * 255) | 0);
}
function tripShell(c, x, y, u, v) {
  const ink = '#5c3f2a'; if (u < 0.3) { const P = Quill.path(g => { for (let t = 0; t < 10; t++) { const r = t & 1 ? 2.3 : 5.6, a = t * 0.628 + v; t ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8); } g.closePath(); }); Quill.fill(c, P, '#c8764e'); Quill.ink(c, P, 0.9, ink, { seed: 3 }); return; }
  const col = ['#e4d2bb', '#d8a994', '#efe4cc'][(v * 9 | 0) % 3], P = Quill.path(g => { g.moveTo(x, y + 2.6); for (let t = 0; t <= 6; t++) g.lineTo(x + Math.cos(-2.8 + t * 0.41) * (5 + (t & 1)), y + Math.sin(-2.8 + t * 0.41) * 4.6); g.closePath(); }); Quill.fill(c, P, col); const L = []; for (let t = 1; t < 6; t++) L.push([x, y + 2.4, x + Math.cos(-2.8 + t * 0.41) * 4.4, y + Math.sin(-2.8 + t * 0.41) * 4]); Quill.lines(c, L, 0.6, Brush.a(ink, 0.7), { wob: 0 }); Quill.ink(c, P, 0.9, ink, { seed: 5 });
}
// flagstones of the city and the quay, laid in courses
function tripFlags(c, x0, y0, S) {
  const w = 46, h = 28, J = [], A = [], H = [], cr = []; for (let j = Math.floor(y0 / h) - 1; j * h < y0 + S + h; j++) for (let i = Math.floor(x0 / w) - 2; i * w < x0 + S + w; i++) { const off = tripHash(j, 3) * w, x = i * w + off, y = j * h, n = tripHash(i, j + 11), k = tripLand(x + w / 2, y + h / 2).k; if (k !== 'night' && k !== 'quay' || tripSea(x + w / 2, y + h / 2) > -4) continue; const two = n > 0.72, q = n * 5 % 1; A.push([x, y, two ? w * 0.52 : w, q]); if (two) { A.push([x + w * 0.52, y, w * 0.48, q * 7 % 1]); J.push([x + w * 0.52, y + 1, x + w * 0.52 + 0.6, y + h - 1]); } J.push([x + 0.6, y + 0.4, x + w * 0.5, y + (q - 0.5), x + w - 0.6, y + 0.3]); J.push([x, y + 1, x + (q - 0.5) * 1.4, y + h * 0.5, x, y + h - 1]); if (n < 0.07) cr.push([x + w * 0.3, y, x + w * 0.42, y + h * 0.4, x + w * 0.36, y + h * 0.7, x + w * 0.5, y + h]); if (n > 0.3 && n < 0.42) for (let t = 0; t < 6; t++) H.push([x + 3 + t * 3.4, y + h - 3, x + 8 + t * 3.4, y + h - 10]); }
  for (const [x, y, l, q] of A) { c.fillStyle = q < 0.4 ? `rgba(255,240,214,${0.05 + q * 0.4})` : `rgba(48,38,44,${(q - 0.4) * 0.3})`; c.fillRect(x + 0.6, y + 0.6, l - 1.2, h - 1.2); }
  Quill.lines(c, H, 0.8, 'rgba(44,34,36,0.35)', { wob: 0.2, seed: 4 }); Quill.lines(c, J, 1.05, 'rgba(44,34,32,0.62)', { wob: 0.5, seed: 2, a: 0.08, b: 0.14 }); Quill.lines(c, cr, 1.1, 'rgba(44,34,32,0.7)', { wob: 0.7, seed: 6 });
}
// the sea as it lies there: little pen waves, and what is under it near the shore
function tripWater(c, x0, y0, S) {
  const g = 30, D = [], L = [], T = []; for (let j = Math.floor(y0 / g) - 1; j * g < y0 + S + 34; j++) for (let i = Math.floor(x0 / g) - 2; i * g < x0 + S + 50; i++) { const h = tripHash(i * 3, j * 5 + 7), u = tripHash(i + 4, j), v = tripHash(i, j + 8), x = (i + u) * g, y = (j + v) * g, d = tripSea(x, y); if (d < 9) continue; const l = 7 + u * 13; if (h < 0.42) { const q = [x - l, y + 1.4, x - l * 0.4, y - 2.4, x, y + 0.4, x + l * 0.5, y - 2, x + l, y + 1.2]; D.push(q); L.push(q.map((n, k) => n + (k & 1 ? -1.8 : 1))); } else if (d < 60 && h > 0.86) T.push([x, y, 3 + v * 6, (h * 1e6) | 0]); }
  for (const [x, y, r] of T) { c.fillStyle = 'rgba(58,86,78,0.35)'; c.beginPath(); c.ellipse(x, y, r * 1.6, r, 0.2, 0, 6.3); c.fill(); } Quill.lines(c, L, 1.6, 'rgba(226,236,214,0.34)', { smooth: true, wob: 0.3, seed: 4 }); Quill.lines(c, D, 1.1, 'rgba(22,48,58,0.5)', { smooth: true, wob: 0.3, seed: 4, a: 0.4, b: 0.5 });
  // the beach: wet sand, two lines the tide has left, weed in them
  const xa = Math.max(x0 - 20, -20), xb = Math.min(x0 + S + 20, 5080); if (xb <= xa || y0 + S < 3850) return; const M = [], N = []; for (let k = Math.floor(xa / 60); k * 60 < xb; k++) { for (const [o, l] of [[-14, M], [-40, M]]) { const q = []; if (tripHash(k, o) < 0.14) continue; for (let x = k * 60; x <= k * 60 + 60 && x < 5080; x += 10) q.push(x, tripTide(x) + o + 5 * Math.sin(x / 31 + o) + 2 * Math.sin(x / 9)); if (q.length > 3) l.push(q); } for (let t = 0; t < 4; t++) { const x = k * 60 + tripHash(k, t) * 60, y = tripTide(x) - 40 + 5 * Math.sin(x / 31 - 40) + 2 * Math.sin(x / 9); if (x < 5070) N.push([x - 5, y + 1, x, y - 3 - t % 3, x + 3, y + 2, x + 7, y - 2]); } } Quill.lines(c, M, 1.1, 'rgba(86,58,32,0.5)', { wob: 0.6, seed: 3, a: 0.05, b: 0.05 }); Quill.lines(c, N, 1.5, 'rgba(72,74,38,0.75)', { smooth: true, wob: 0.4, seed: 6 });
}
// the harbour's walls: the far one shows its face, stone on stone down to the weed at the water line; the near ones only their coping
function tripQuays(c, x0, y0, S) {
  const ink = '#2f2620', x1 = x0 + S, cope = (xa, xb, f, h) => { for (let k = Math.floor(xa / 34); k * 34 < xb; k++) { const x = k * 34, n = tripHash(k, h + 5), y = f(x + 17) - h, P = Quill.path(g => { g.moveTo(x + 0.5, y + (n - 0.5)); g.lineTo(x + 33.4, y - (n - 0.5)); g.lineTo(x + 33.2, y + h); g.lineTo(x + 0.7, y + h); g.closePath(); }); Quill.fill(c, P, qMix('#c4b69c', n < 0.5 ? '#8f8270' : '#ddd0b4', Math.abs(n - 0.5))); if (n < 0.4) Quill.hatch(c, [x + 3, y + 2, 14, h - 4], { ang: -0.9, gap: 3.4, len: 7, w: 0.7, col: ink, a: 0.4, seed: k & 63 }); Quill.ink(c, P, 1.2, ink, { seed: k & 255, wob: 0.4 }); } };
  if (x1 > 7060 && y0 < 2230 && y0 + S > 2130) { const xa = Math.max(7060, x0 - 40), H = 34, J = [], M = [], f = tripShoreN; for (let k = Math.floor(xa / 26); k * 26 < x1 + 26; k++) for (let r = 0; r < 3; r++) { const x = k * 26 + (r & 1) * 13, y = f(x) + r * H / 3, n = tripHash(k, r + 300); if (x < 7060) continue; c.fillStyle = qMix(n < 0.5 ? '#8d8070' : '#a89a84', '#5b6a58', r * 0.22); c.fillRect(x, y, 26.6, H / 3 + 0.8); J.push([x, y + 0.4, x + 13, y + (n - 0.5), x + 26, y + 0.4], [x + 0.4, y, x + 0.4 + (n - 0.5), y + H / 3]); if (n > 0.6) for (let t = 0; t < 5; t++) M.push([x + 3 + t * 3.6, y + H / 3 - 1, x + 7 + t * 3.6, y + 2.4]); }
    c.fillStyle = 'rgba(40,28,26,0.3)'; c.beginPath(); c.rect(xa, f(xa) - 1, x1 - xa + 30, 6); c.fill(); Quill.lines(c, M, 0.8, Brush.a(ink, 0.5), { wob: 0.2, seed: 5 }); Quill.lines(c, J, 1.1, Brush.a(ink, 0.8), { wob: 0.5, seed: 4 }); const W1 = []; for (let x = Math.floor(xa / 5) * 5; x < x1 + 10; x += 5) W1.push([x, f(x) + H + 2, 5 + 6 * tripHash(x, 4), 1]); tripBlades(c, W1, '#4a5d3a', 0, 1); tripPen2(c, xa, x1 + 30, x => f(x) + H + 1.4, 1.6, ink, 6); cope(xa, x1 + 34, x => f(x) + 1, 11); }
  if (x1 > 7060 && y0 < 3370 && y0 + S > 3320) cope(Math.max(7060, x0 - 40), x1 + 34, x => tripShoreS(x) + 12, 12);
}
function tripPen2(c, x0, x1, f, w, col, sd) { const L = []; for (let k = Math.floor(x0 / 90); k * 90 < x1; k++) { const q = []; for (let x = k * 90; x <= k * 90 + 92; x += 10) q.push(x, f(x)); L.push(q); } Quill.lines(c, L, w, col, { wob: 0.4, seed: sd, a: 0.04, b: 0.06 }); }

/* ---------- each frame ---------- */
function tripGetPiece(i, j, later) {
  const id = i * 1000 + j; let p = TG.map.get(id); if (p) { p.used = ++TG.n; p.frame = Pictures.frame; return p; } if (i < 0 || j < 0 || i * TRIP_CH > 9120 || j * TRIP_CH > 4140) return null; const k = TG.k, far = !Quill._whole && Painters.ask('L|trip|' + i + '|' + j + '|' + k, () => tripPiece(i, j, k), null, later); if (far === true) return null; if (Quill.scouting) return null;
  p = far || tripPiece(i, j, k); if (!Pictures.more(TG.map.size, 26)) { let old = null; for (const [q, v] of TG.map) if (v.frame < Pictures.frame - 1 && (!old || v.used < old[1].used)) old = [q, v]; if (old) { TG.map.delete(old[0]); Pictures.free(old[1]); } }
  TG.map.set(id, Pictures.still(p)); p.used = ++TG.n; p.frame = Pictures.frame; return p;
}
function tripGround(st) {
  const lv = G.level.def.name; if (TG.scale !== canvas.width || TG.lv !== lv) { TG.map.clear(); TG.scale = canvas.width; TG.lv = lv; TG.k = tripSharp(); }
  const v = Cam.view(), S = TRIP_CH, m = 14, i0 = Math.floor((v.x - m) / S), i1 = Math.floor((v.x + v.w + m) / S), j0 = Math.floor((v.y - m) / S), j1 = Math.floor((v.y + v.h + m) / S); let sea = false, wait = false;
  ctx.imageSmoothingEnabled = true; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const p = tripGetPiece(i, j); if (!p) { wait = true; if (i < 0 || j < 0) continue; const w = tripWash(i, j); if (w.sea) sea = true; tripLay(ctx, w, i * S, j * S, S); continue; } if (p.sea) sea = true; ctx.drawImage(p, i * S, j * S, S + 0.4, S + 0.4); }
  // what comes next along the road, before it is seen: a painter in the background does several, the page one a frame
  if (!Quill.scouting && !wait) { let n = Painters.on ? 6 : 1; for (const d of [420, 700, 980, 1260]) { const q = tripAt(Math.min(st.car.s + d, TP.end)), a = Math.floor(q.x / S), b = Math.floor(q.y / S), fx = (q.x / S - a) < 0.5 ? -1 : 1, fy = (q.y / S - b) < 0.5 ? -1 : 1; for (const [e, f] of [[0, 0], [0, fy], [fx, 0], [fx, fy]]) if (n > 0 && !TG.map.has((a + e) * 1000 + b + f)) { tripGetPiece(a + e, b + f, true); n--; } } }
  if (sea) tripWaves(st, v); const N = TA.now;
  if (N.sunny > 0.05) { ctx.globalAlpha = 0.13 * N.sunny; for (let i = 0; i < 5; i++) { const w = 460 + i * 60, X = i * 631 + G.clock * 14, x = X - Math.floor((X - v.x + 760) / (v.w + 1500)) * (v.w + 1500), Y = i * 377, y = Y - Math.floor((Y - v.y + 260) / (v.h + 520)) * (v.h + 520); ctx.drawImage(softPuff('rgba(40,34,60,1)'), x - w / 2, y - 100, w, 210); } ctx.globalAlpha = 1; }
  tripBridgeBack(st); tripFerryDeck(st);
  // tyre marks
  ctx.lineCap = 'butt'; ctx.lineWidth = 4; let was = null; for (const s of st.skid) { const a = 1 - (st.t - s.t) / 9; if (was && !s.cut && a > 0) { ctx.strokeStyle = 'rgba(34,24,24,' + 0.36 * a + ')'; ctx.beginPath(); ctx.moveTo(was.x, was.y); ctx.lineTo(s.x, s.y); ctx.moveTo(was.X, was.Y); ctx.lineTo(s.X, s.Y); ctx.stroke(); } was = s; }
  // headlights on the road
  if (N.dark > 0.12 && !st.parked) { const c = st.car, beam = tripBeam(); ctx.save(); ctx.globalAlpha = N.dark; ctx.globalCompositeOperation = 'lighter'; ctx.translate(c.x + Math.cos(c.a) * 26, c.y + Math.sin(c.a) * 26); ctx.rotate(c.a); ctx.drawImage(beam, -10, -100, 300, 200); ctx.restore(); }
}
// the light of the car's two lamps
const tripBeam = () => artSprite('tripBeam', 300, 200, 10, 100, q0 => { const cv = document.createElement('canvas'); cv.width = 300; cv.height = 200; const q = cv.getContext('2d'); q.translate(10, 100); for (const s of [-1, 1]) { const g = q.createRadialGradient(0, s * 10, 4, 0, s * 10, 270); g.addColorStop(0, 'rgba(255,236,186,0.42)'); g.addColorStop(0.5, 'rgba(255,230,170,0.18)'); g.addColorStop(1, 'rgba(255,236,180,0)'); q.fillStyle = g; q.beginPath(); q.moveTo(0, s * 10 - 5); q.lineTo(280, s * 10 - 66); q.lineTo(280, s * 10 + 66); q.lineTo(0, s * 10 + 5); q.fill(); } q0.drawImage(Brush.blur(cv, 7), -10, -100, 300, 200); });
// the moving sea: two sheets of wavelets sliding over each other, foam at the shore, light on the water
function tripWaves(st, v) {
  const tile = (key, seed, col, wd) => artSprite(key, 260, 260, 0, 0, c0 => { const c = Quill.raw(c0), R = Brush.rng(seed), L = []; for (let i = 0; i < 40; i++) { const x = R(0, 260), y = R(0, 260), l = R(8, 22); for (const [a, b] of [[0, 0], [260, 0], [0, 260], [-260, 0], [0, -260]]) L.push([x + a - l, y + b + 2, x + a - l * 0.4, y + b - 3, x + a, y + b, x + a + l * 0.5, y + b + 2.4, x + a + l, y + b - 1]); } Quill.lines(c, L, wd, col, { smooth: true, wob: 0.2, seed, a: 0.4, b: 0.5 }); });
  const t = G.clock, N = TA.now, edge = (f, x0, x1) => { for (let x = x0; x <= x1; x += 16) ctx.lineTo(x, f(x)); }; ctx.save(); ctx.beginPath(); const L = v.x - 20, R0 = v.x + v.w + 20, U = v.y - 20, D = v.y + v.h + 20, wall = x => tripShoreN(x) + 36;
  const ferry = R0 > 7050 && D > 2150 && U < 3350, river = R0 > 5080 && L < 5540 && D > 2900, beach = L < 5100 && D > 3850;
  if (ferry) { const a = Math.max(7060, L); ctx.moveTo(a, wall(a)); edge(wall, a, R0); for (let x = R0; x >= a; x -= 16) ctx.lineTo(x, tripShoreS(x)); ctx.closePath(); for (const [y0, y1] of [[2100, 2264], [3318, 3400]]) { ctx.moveTo(8336, y0); ctx.lineTo(8336, y1); ctx.lineTo(8524, y1); ctx.lineTo(8524, y0); ctx.closePath(); } } if (river) ctx.rect(5096, U, 430, D - U); if (beach) { ctx.moveTo(L, D); edge(tripTide, L, Math.min(5068, R0)); ctx.lineTo(Math.min(5068, R0), D); ctx.closePath(); } ctx.clip('evenodd');
  for (const [key, seed, col, wd, vx, vy, a] of [['tripW1', 4, '#eef0dc', 2, 11, 5, 0.42], ['tripW2', 9, '#173642', 1.5, -8, 9, 0.4]]) { const sp = tile(key, seed, col, wd), ox = (t * vx) % 260, oy = (t * vy) % 260; ctx.globalAlpha = a; for (let y = Math.floor((U - oy) / 260) * 260 + oy; y < D; y += 260) for (let x = Math.floor((L - ox) / 260) * 260 + ox; x < R0; x += 260) ctx.drawImage(sp, x, y, 260, 260); }
  // light on the water
  ctx.lineCap = 'round'; const g = N.glit; for (let i = 0; i < 90; i++) { const x = L + ((tripHash(i, 3) * 2000 - v.x) % v.w + v.w) % v.w + 20, y = U + ((tripHash(i, 8) * 1700 - v.y) % v.h + v.h) % v.h + 20, a = Math.sin(t * (1.6 + tripHash(i, 5) * 2) + i * 2.1); if (a < 0.35) continue; ctx.globalAlpha = (a - 0.35) * g[1]; ctx.strokeStyle = g[0]; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x - 6 * a, y); ctx.lineTo(x + 6 * a, y); ctx.stroke(); }
  ctx.restore(); ctx.globalAlpha = 1;
  const foam = (f, x0, x1, up) => { if (x1 <= x0) return; const at = (x, d) => f(x) + up * (d + 3 * Math.sin(x / 23 + t * 1.7) + 2 * Math.sin(x / 9)); for (const [d, a, w] of [[4 + 3 * Math.sin(t * 1.3), 0.85, 3], [13 + 6 * Math.sin(t * 0.9 + 1), 0.4, 2.2]]) { for (const [o, col, w2] of [[1.6, 'rgba(24,46,52,' + a * 0.4 + ')', w], [0, 'rgba(246,242,226,' + a + ')', w]]) { ctx.strokeStyle = col; ctx.lineWidth = w2; ctx.beginPath(); for (let x = x0; x <= x1; x += 10) { const y = at(x, d) + o * up; if (x === x0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); } } };
  if (beach) foam(tripTide, Math.floor(L / 10) * 10, Math.min(5066, R0), 1); if (ferry) { const a = Math.max(7070, Math.floor(L / 10) * 10); foam(wall, a, Math.min(8330, R0), 1); foam(wall, Math.max(a, 8530), R0, 1); foam(tripShoreS, a, Math.min(8330, R0), -1); foam(tripShoreS, Math.max(a, 8530), R0, -1); }
}
