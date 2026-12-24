/* Pip & Bo - Level 6-3 Train Tracks (team): the rules. A model railway on a long table in the garden shed; Pip and Bo are
   giants on it. The little train keeps rolling, whatever is in its way: they run ahead of it, lay the missing rails (from the
   crate on its last wagon), throw the levers, shoo the sheep, roll the rocks off, hold up the bridges. Five parts in one
   trip: the meadow, the river, the storm mountain, the snow (two trains), and the end of the table that is not built yet,
   where the rails must be pulled up behind the train and laid down ahead of it while the shed's cat plays along.
   RLY = the numbers, RLY_SEGS = the lines (points the track runs through), rly* = the rules. What it looks like:
   train-art.js (trains, rails, heroes, effects), train-minis.js (tiny houses, trees, people), train-ground.js (the table). */
'use strict';

const RLY = {
  step: 4, piece: 24,          // px between two points of a line; px of one piece of track
  cap: 8,                      // pieces in the arms (12 from a throw)
  v0: 44, vk: 0.15, v1: 104,   // the train: v0 + vk x the clear way ahead, at most v1
  desk0: 34, desk1: 66,        // the same on the unbuilt part, where every piece is carried from behind
  acc: 70, brake: 190, carGap: 54, nose: 27, back: 58,
  run: 236, runAcc: 2100, runDec: 2600, iceAcc: 460, iceDec: 150, wade: 0.68,
  grab: 46, lay: 33, lever: 58, hold: 46, each: 0.055,
  top: 112, bottom: 650, big: 1.45,
  edge: [7985, 8205, 440], ice: [5010, 600, 330, 74], cross: [5512, 341],
  cat: { first: 5.5, every: 5.6, warn: 1.25, down: 0.75, r: 62 },
};
// next: the line after this one. j: a junction at its end { good, bad, lever, squirrel }. gaps: [x, y, pieces]
const RLY_SEGS = {
  a0: { pts: [[60, 350], [330, 350], [520, 405], [690, 520], [870, 530], [1040, 440]], d0: 0, d1: 0, next: 'a1', gaps: [[430, 372, 4], [800, 535, 5]] },
  a1: { pts: [[1040, 440], [1150, 440]], d0: 0, d1: 0, j: { good: 'a2', bad: 'l1', lever: [1098, 512], icon: 'pig', gag: 'mud' } },
  l1: { pts: [[1150, 440], [1250, 392], [1286, 300], [1200, 215], [1050, 196], [935, 252], [935, 372], [1040, 440]], d0: 0, d1: 0, next: 'a1' },
  a2: { pts: [[1150, 440], [1270, 492], [1390, 575], [1540, 592], [1690, 572], [1780, 488], [1875, 430]], d0: 0, d1: 0, next: 'a3', gaps: [[1268, 490, 4], [1748, 520, 5]] },
  a3: { pts: [[1875, 430], [1985, 430]], d0: 0, d1: 0, j: { good: 'a4', bad: 'l2', lever: [1925, 505], icon: 'duck', gag: 'wash', squirrel: true } },
  l2: { pts: [[1985, 430], [2080, 380], [2096, 285], [2020, 196], [1900, 170], [1792, 222], [1772, 340], [1875, 430]], d0: 0, d1: 0, next: 'a3' },
  a4: { pts: [[1985, 430], [2095, 468], [2230, 476], [2400, 436], [2540, 366], [2670, 384], [2780, 486], [2900, 500], [3020, 436], [3130, 380]], d0: 0, d1: 0, next: 'a5', gaps: [[2425, 424, 5], [2960, 472, 5]] },
  a5: { pts: [[3130, 380], [3240, 380]], d0: 0, d1: 0, j: { good: 'a6', bad: 'l3', lever: [3188, 455], icon: 'frog', gag: 'ghost', squirrel: true } },
  l3: { pts: [[3240, 380], [3330, 345], [3430, 288], [3450, 208], [3350, 168], [3200, 160], [3072, 196], [3034, 290], [3130, 380]], d0: 0, d1: 0, next: 'a5', dark: [[3386, 330], [3372, 172]] },
  a6: { pts: [[3240, 380], [3330, 428], [3430, 448], [3650, 440], [3880, 442], [3975, 470], [4070, 545], [4200, 566], [4330, 535], [4425, 425], [4510, 345], [4640, 330], [4760, 380]], d0: 0, d1: 10, next: 'a7', gaps: [[4096, 552, 5], [4392, 470, 4]], dark: [[3428, 448], [3884, 443]] },
  a7: { pts: [[4760, 380], [4880, 452], [5050, 498], [5240, 478], [5420, 402], [5540, 325], [5680, 246], [5860, 216], [6020, 246], [6190, 292]], d0: 10, d1: 0, next: 'a8', gaps: [[5185, 490, 5], [5790, 224, 5]] },
  a8: { pts: [[6190, 292], [6340, 330], [6480, 425], [6640, 528], [6840, 562], [7030, 498], [7170, 360], [7340, 236], [7540, 226], [7700, 330], [7850, 424], [7985, 440], [8205, 440], [8580, 440]], d0: 0, d1: 0, next: null },
  b1: { pts: [[4800, 60], [4800, 170], [4900, 246], [5080, 272], [5260, 246], [5420, 278], [5540, 340], [5680, 432], [5860, 476], [6030, 456], [6190, 432], [6330, 432]], d0: 90, d1: 0, next: null, gaps: [[5000, 264, 5], [5930, 472, 5]] },
};
// what is on the way: [kind, line, x, y, more]
const RLY_THINGS = [
  ['sheep', 'a0', 625, 480, { n: 5 }],
  ['station', 'a2', 1560, 592, { name: 'Sunny Farm', who: 'pig' }], ['sheep', 'a2', 1410, 580, { n: 3, cow: true }],
  ['hold', 'a4', 2226, 476, { need: 1, half: 78 }], ['sheep', 'a4', 2600, 368, { n: 5, goose: true }], ['station', 'a4', 2836, 498, { name: 'Pebble Harbour', who: 'duck' }],
  ['rock', 'a6', 3978, 472, { r: 25 }], ['fall', 'a6', 3880, 442, { at: [[4052, 535], [4020, 505]] }], ['station', 'a6', 4214, 566, { name: 'Castle Halt', who: 'frog' }], ['fall', 'a6', 4262, 560, { at: [[4350, 520], [4432, 415]] }], ['hold', 'a6', 4576, 333, { need: 2, half: 72 }],
  ['drift', 'a7', 4950, 478, { n: 6 }], ['signal', 'a7', 5470, 370, { on: 0 }], ['drift', 'a7', 5960, 232, { n: 6 }], ['station', 'a7', 6170, 288, { name: 'Snowtop', who: 'bear', both: true }],
  ['drift', 'b1', 5210, 252, { n: 6 }], ['signal', 'b1', 5470, 300, { on: 1 }], ['rock', 'b1', 5770, 462, { r: 40, both: true, snow: true }], ['station', 'b1', 6300, 432, { name: 'Snowtop', who: null, both: true }],
  ['ruler', 'a8', 8095, 440, { need: 2, half: 110 }], ['station', 'a8', 8500, 440, { name: 'Grand Central', who: 'all', end: true }],
];
const RLY_SIG = [5452, 336];                // the signal lever between the two lines
const RLY_PARTS = [
  { x: 0, title: 'The Meadow Line', sub: 'Run ahead and lay the missing rails' }, { x: 1900, title: 'Silver River', sub: 'Watch the levers. And the squirrel' }, { x: 3180, title: 'Thunder Mountain', sub: 'Roll the rocks off the line' },
  { x: 4690, title: 'Snowtop', sub: 'A second train! Keep them both rolling' }, { x: 6240, title: 'Not built yet!', sub: 'Pull up the rails behind, lay them ahead' },
];
// what a hero can't walk through: [x, y, rx, ry] (houses, the mountain, paint pots). There is a way
// behind the mountain too: without it the edge of the picture could shut a hero in beside it
const RLY_SOLID = [[3652, 306, 300, 152], [250, 226, 62, 26], [420, 200, 40, 20], [1580, 470, 58, 26], [1440, 420, 42, 22], [2740, 330, 40, 20], [2930, 330, 34, 22], [4180, 420, 96, 44], [6230, 170, 74, 26], [6070, 560, 54, 24], [6700, 330, 46, 30], [6980, 250, 40, 26], [7260, 540, 50, 32], [7480, 420, 40, 28], [7740, 560, 58, 30], [8500, 316, 170, 56]];

const rlyMix = (a, b, t) => a + (b - a) * t, rlyDist = (a, b, x, y) => Math.hypot(a - x, b - y);
const RLYS = {};
// the lines as points every 4 px: smooth through the given points, heading d0 / d1 (degrees) at the ends
(() => {
  for (const id in RLY_SEGS) {
    const S = RLY_SEGS[id], P = S.pts, n = P.length, dir = i => { if (i === 0 || i === n - 1) { const d = (i ? S.d1 : S.d0) * Math.PI / 180; return [Math.cos(d), Math.sin(d)]; } const x = P[i + 1][0] - P[i - 1][0], y = P[i + 1][1] - P[i - 1][1], l = Math.hypot(x, y); return [x / l, y / l]; }, fine = [P[0].slice()];
    for (let i = 0; i < n - 1; i++) { const a = P[i], b = P[i + 1], l = rlyDist(a[0], a[1], b[0], b[1]), u = dir(i), v = dir(i + 1), m = Math.ceil(l); for (let k = 1; k <= m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t, h = [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, -2 * t3 + 3 * t2, t3 - t2]; fine.push([0, 1].map(q => h[0] * a[q] + h[1] * l * u[q] + h[2] * b[q] + h[3] * l * v[q])); } }
    const pts = [fine[0]]; let left = RLY.step; for (let i = 1; i < fine.length; i++) { let [x0, y0] = fine[i - 1]; const [x1, y1] = fine[i]; let d = Math.hypot(x1 - x0, y1 - y0); while (d >= left) { const u = left / d; x0 = rlyMix(x0, x1, u); y0 = rlyMix(y0, y1, u); pts.push([x0, y0]); d -= left; left = RLY.step; } left -= d; }
    RLYS[id] = Object.assign({ id, xy: pts, len: (pts.length - 1) * RLY.step, n: Math.floor((pts.length - 1) * RLY.step / RLY.piece) }, S);
  }
})();
function rlyAt(seg, s) { const k = clamp(s / RLY.step, 0, seg.xy.length - 1.001), i = Math.floor(k), u = k - i, a = seg.xy[i], b = seg.xy[i + 1]; return { x: rlyMix(a[0], b[0], u), y: rlyMix(a[1], b[1], u), a: Math.atan2(b[1] - a[1], b[0] - a[0]) }; }
function rlyNear(seg, x, y) { let b = 1e9, k = 0; seg.xy.forEach((p, i) => { const d = rlyDist(p[0], p[1], x, y); if (d < b) { b = d; k = i; } }); return { s: k * RLY.step, d: b }; }
const rlyPiece = (seg, i) => rlyAt(seg, (i + 0.5) * RLY.piece);
for (const id in RLYS) { const S = RLYS[id]; S.missing = []; for (const [x, y, n] of S.gaps || []) { const i = Math.round(rlyNear(S, x, y).s / RLY.piece - n / 2); for (let k = 0; k < n; k++) S.missing.push(i + k); } S.hid = S.dark ? S.dark.map(q => rlyNear(S, q[0], q[1]).s) : null; }
RLYS.b1.hid = [-60, 50]; for (const id in RLYS) RLYS[id].extra = new Set();
{ const S = RLYS.a8, a = Math.floor(rlyNear(S, 6500, 440).s / RLY.piece), b = Math.floor(rlyNear(S, 7976, 440).s / RLY.piece); for (let i = a; i <= b; i++) S.missing.push(i); RLYS.a8.from = a; RLYS.a8.to = b; }

const rlyFx = (...a) => { const f = typeof railFx === 'function' ? railFx : null; if (f) f(...a); };
const rlyHX = p => p.x + p.w / 2, rlyHY = p => p.y + p.h;
const rlyPut = (p, x, y) => { p.x = x - p.w / 2; p.y = y - p.h; };
const rlyWet = (x, y) => { if (y > 660) return false; const r = RLY_WATER.river(y); if (Math.abs(x - r[0]) < r[1]) return true; const g = RLY_WATER.gorge(y); if (Math.abs(x - g[0]) < g[1]) return true; return RLY_WATER.lake(x, y); };
// the river (from the waterfall to the front of the table), the stream in the gorge: middle and half width at y; the harbour
const RLY_WATER = {
  river: y => { const u = clamp((y - 130) / 330, 0, 1.36); return [2010 + 235 * Math.sin(u * (1 + 0.5 * Math.max(0, 1 - u)) * 1.5708) + Math.sin(y * 0.021) * 10, 46 + clamp((y - 170) / 160, 0, 1) * 22 + Math.sin(y * 0.03) * 5]; },
  gorge: y => [4576 + Math.sin(y * 0.013) * 22, 40 + Math.sin(y * 0.024 + 1) * 6],
  lake: (x, y) => { const u = (x - 2800) / 268, v = (y - 668) / 118; return u * u + v * v < 1 && y > 560; },
};

/* ---------- the way ahead of a train ---------- */
function rlyNext(st, seg) { return seg.j ? RLYS[st.sw[seg.id].set ? seg.j.good : seg.j.bad] : seg.next ? RLYS[seg.next] : null; }
function rlyStopAt(st, q) { // where on its line a thing stops the train, or -1 when it is out of the way
  if (q.done) return -1;
  if (q.kind === 'sheep') { let s = -1; for (const b of q.herd) if (!b.off && (s < 0 || b.s < s)) s = b.s; return s < 0 ? -1 : s - 16; }
  if (q.kind === 'drift') { let s = -1; for (const b of q.lumps) if (!b.off && (s < 0 || b.s < s)) s = b.s; return s < 0 ? -1 : s - 20; }
  if (q.kind === 'rock') { if (q.z > 0) return -1; const n = q.near || (q.near = rlyNear(RLYS[q.line], q.x, q.y)); return n.d < q.r + 15 ? n.s - q.r - 8 : -1; }
  if (q.kind === 'hold' || q.kind === 'ruler') return q.up > 0.92 ? -1 : q.s - q.half - 10;
  if (q.kind === 'signal') return st.sig === q.on && !rlyCross(st, q.on) ? -1 : q.s;
  return -1;
}
// is the other train on the crossing (where the two lines meet)?
function rlyCross(st, id) { const o = st.trains[1 - id]; return !!o && o.state !== 'end' && o.cars.some((_, k) => { const c = rlyCar(o, k); return rlyDist(c.x, c.y, RLY.cross[0], RLY.cross[1]) < 46; }); }
// the first thing that would stop train tr within `max` px: { d, kind, q, seg, i }
function rlyAhead(st, tr, max) {
  let seg = tr.seg, off = -tr.s, best = null; const from = tr.s; let s0 = from;
  while (seg) {
    const lay = st.rail[seg.id], i0 = Math.max(0, Math.floor((s0 + 1) / RLY.piece)), i1 = Math.min(seg.n - 1, Math.floor((max - off) / RLY.piece)); for (let i = i0; i <= i1; i++) if (!lay[i]) { const d = off + i * RLY.piece - 6; if (!best || d < best.d) best = { d, kind: 'gap', seg, i }; break; }
    for (const q of st.on[seg.id]) { if (q.kind === 'station') { if (!q.seen && q.s >= s0 - 1) { const d = off + q.s; if (d < max && (!best || d < best.d)) best = { d, kind: 'station', q, seg }; } continue; } const s = rlyStopAt(st, q); if (s >= 0 && s > s0 - 40) { const d = off + s; if (d < max && (!best || d < best.d)) best = { d, kind: q.kind, q, seg }; } }
    off += seg.len; s0 = 0; if (best || off > max) break; seg = rlyNext(st, seg);
  }
  return best;
}
function rlyTrain(id, seg, s, cars) { const tr = { id, seg: RLYS[seg], s, v: 0, state: 'run', t: 0, cars, trail: [], rem: 0, cd: 0, odo: 0, hot: 0, dirt: [], clear: 400 }; for (let d = 520; d >= 0; d -= 2) { const q = s - d >= 0 ? rlyAt(tr.seg, s - d) : (() => { const a = rlyAt(tr.seg, 0); return { x: a.x + Math.cos(a.a) * (s - d), y: a.y + Math.sin(a.a) * (s - d), a: a.a }; })(); q.h = s - d < 0 && id === 1 ? 1 : 0; tr.trail.push(q); } return tr; }
const rlyTail = tr => RLY.nose + (tr.cars.length - 1) * RLY.carGap + 26;
function rlyBack(tr, d) { const T0 = tr.trail, k = clamp(T0.length - 1 - (d - tr.rem) / 2, 0, T0.length - 1.001), i = Math.floor(k), u = k - i, a = T0[i], b = T0[i + 1]; return { x: rlyMix(a.x, b.x, u), y: rlyMix(a.y, b.y, u), h: a.h }; }
// where car k stands: its middle, the way it points, how deep in a tunnel
function rlyCar(tr, k) { const d = RLY.nose + k * RLY.carGap, a = rlyBack(tr, d - 15), b = rlyBack(tr, d + 15), m = rlyBack(tr, d); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, a: Math.atan2(a.y - b.y, a.x - b.x), h: m.h }; }
const rlyDark = (seg, s) => (seg.hid ? clamp(Math.min(s - seg.hid[0], seg.hid[1] - s) / 24, 0, 1) : 0);
function rlyRoll(st, tr, d) { // moves the engine on by d px, over the ends of lines
  tr.odo += d; tr.rem += d; tr.s += d;
  while (tr.s >= tr.seg.len) { const n = rlyNext(st, tr.seg); if (!n) { tr.s = tr.seg.len; break; } if (tr.seg.j) rlyFx('points', { x: rlyAt(tr.seg, tr.seg.len).x, y: rlyAt(tr.seg, tr.seg.len).y, good: n.id === tr.seg.j.good }); if (tr.seg.j && n.id === tr.seg.j.bad) { st.n.wrong++; const w = st.sw[tr.seg.id]; w.fixed = true; } if (tr.seg.j && n.id === tr.seg.j.good) st.sw[tr.seg.id].past = true; tr.s -= tr.seg.len; tr.seg = n; tr.gag = false; }
  while (tr.rem >= 2) { tr.rem -= 2; const s = tr.s - tr.rem, q = s >= 0 ? rlyAt(tr.seg, s) : Object.assign({}, tr.trail[tr.trail.length - 1]); q.h = s >= 0 ? rlyDark(tr.seg, s) : 0; tr.trail.push(q); if (tr.trail.length > 420) tr.trail.shift(); }
}
function rlyBackUp(tr, d) { d = Math.min(d, tr.s - 1); if (d <= 0) return; tr.s -= d; tr.odo -= d; let k = Math.floor(d / 2); while (k-- > 0 && tr.trail.length > 300) tr.trail.pop(); }

/* ---------- one step of a train ---------- */
function rlyDrive(st, tr, dt) {
  tr.t += dt; tr.cd = Math.max(0, tr.cd - dt); tr.hot = Math.max(0, tr.hot - dt);
  const desk = tr.seg.id === 'a8' && tr.s > 300;
  if (tr.state === 'bump') { // it bangs into something: the cars hop and tumble, then it backs off and has another go
    if (!tr.half && tr.t > 0.55) { tr.half = true; rlyBackUp(tr, Math.min(56, tr.s - 2)); } if (tr.t > 1.5) { tr.state = 'run'; tr.t = 0; tr.v = 0; tr.slow = 1.2; } return;
  }
  if (tr.state === 'station') { rlyStation(st, tr, dt); return; }
  if (tr.state === 'end') return;
  const b = rlyAhead(st, tr, 520), clear = b ? b.d : 520; tr.block = b; tr.clear = clear; tr.slow = Math.max(0, (tr.slow || 0) - dt);
  let v = desk ? Math.min(RLY.desk1, RLY.desk0 + clear * 0.1) : Math.min(RLY.v1, RLY.v0 + clear * RLY.vk); if (tr.slow > 0) v = 38; if (st.t < 1.4) v = 0;
  const o = st.trains[1 - tr.id]; if (o && o.state !== 'end' && st.phase === 'run') { const lead = rlyCar(tr, 0).x - rlyCar(o, 0).x; if (lead > 300) v = Math.min(v, Math.max(0, 70 - (lead - 300) * 0.35)); } // (in the snow the first one waits for the other)
  const soft = b && ['station', 'hold', 'ruler', 'signal'].includes(b.kind); if (soft) v = Math.min(v, Math.sqrt(2 * RLY.brake * Math.max(0, clear)) + 3); else if (b && clear < 80) v = Math.min(v, 34 + clear * 0.4);
  // on a bridge that somebody lets go of
  const on = st.bridges.find(q => !q.done && RLYS[q.line] === tr.seg && tr.s > q.s - q.half - 8 && tr.s - rlyTail(tr) < q.s + q.half); if (on) { if (on.up < 0.8) { v = 0; if (tr.v > 8) rlyFx('whoa', { x: rlyAt(tr.seg, tr.s).x, y: rlyAt(tr.seg, tr.s).y }); tr.v = 0; } else v = Math.min(Math.max(v, 74), 92); if (tr.s - rlyTail(tr) >= q0(on)) { on.done = true; rlyFx('over', on); } }
  function q0(q) { return q.s + q.half; }
  tr.v = v < tr.v ? Math.max(v, tr.v - RLY.brake * dt) : Math.min(v, tr.v + RLY.acc * dt); let d = tr.v * dt;
  if (b && d >= clear) { d = Math.max(0, clear);
    if (b.kind === 'station') { rlyRoll(st, tr, d); tr.v = 0; tr.state = 'station'; tr.t = 0; tr.at = b.q; tr.done = false; rlyFx('arrive', { q: b.q, tr }); return; }
    if (!soft) { rlyBump(st, tr, b); return; }
    tr.v = 0; tr.wait = (tr.wait || 0) + dt; if (tr.cd <= 0) { tr.cd = 2.6; rlyFx('toot', { x: rlyAt(tr.seg, tr.s).x, y: rlyAt(tr.seg, tr.s).y }); } }
  else tr.wait = 0;
  if (d > 0) rlyRoll(st, tr, d);
  // rocks that wait for the train to come by, the gag on the wrong way round
  for (const q of st.on[tr.seg.id]) if (q.kind === 'fall' && !q.done && tr.s >= q.s) { q.done = true; q.at.forEach(([x, y], i) => { st.things.push(rlyRock(st, q.line, x, y, { r: 23, z: 420 + i * 90, vz: 0 })); }); rlyFx('slide', q); }
  if (tr.seg.id[0] === 'l' && !tr.gag && tr.s > tr.seg.len * (tr.seg.id === 'l3' ? 0.52 : 0.42)) { tr.gag = true; const k = RLYS[{ l1: 'a1', l2: 'a3', l3: 'a5' }[tr.seg.id]].j.gag, c = rlyCar(tr, 1); if (k === 'wash') tr.dirt = tr.dirt.filter(x => x === 'ghost'); else if (!tr.dirt.includes(k)) tr.dirt.push(k); tr.fresh = k === 'wash' ? 5 : 0; rlyFx('gag', { k, x: c.x, y: c.y, tr }); }
}
function rlyBump(st, tr, b) {
  const q = rlyAt(tr.seg, tr.s); tr.state = 'bump'; tr.t = 0; tr.half = false; tr.what = b.kind; tr.v = 0; st.n.bumps++; tr.hit = b;
  if (b.kind === 'drift') { let k = 2; for (const l of b.q.lumps.slice().sort((a, c) => a.s - c.s)) if (!l.off && k-- > 0) l.off = 0.01; if (!tr.dirt.includes('snow')) tr.dirt.push('snow'); }
  if (b.kind === 'sheep') for (const s of b.q.herd) if (!s.off) s.jolt = 0.6;
  rlyFx('bump', { x: q.x + Math.cos(q.a) * 14, y: q.y + Math.sin(q.a) * 14, kind: b.kind, tr });
}
function rlyStation(st, tr, dt) {
  const q = tr.at; if (q.end) { tr.state = 'end'; st.phase = 'end'; st.endT = 0; q.seen = true; for (const b of st.bridges) b.done = true; for (let i = RLYS.a8.to; i <= RLYS.a8.n; i++) st.rail.a8[i] = 1; rlyFx('end', { q }); return; }
  if (!tr.done && tr.t > 0.7) { tr.done = true; q.homeT = 0.001; if (q.who) { st.home.push(q.who); rlyFx('home', { q, tr }); } }
  if (q.both) { // the two trains wait for each other; then everybody climbs over to the first
    const o = st.trains[1 - tr.id]; if (!o || o.state !== 'station' || !o.at.both || o.t < 1.2 || tr.t < 1.2) return; st.swap = (st.swap || 0) + dt / 2; if (st.swap < 2.4 || tr.id) return; q.seen = true; st.phase = 'desk'; st.pull = true; st.stock = 14; st.deskT = 0; tr.state = 'run'; tr.t = 0; st.trains[0].cars = ['loco', 'coach', 'coach', 'crate']; o.state = 'end'; rlyFx('desk', { tr }); return;
  }
  if (tr.t > 2.3) { q.seen = true; tr.state = 'run'; tr.t = 0; rlyFx('leave', { tr }); }
}

/* ---------- things on the line ---------- */
function rlyRock(st, line, x, y, o) { return Object.assign({ kind: 'rock', line, x, y, vx: 0, vy: 0, r: 25, z: 0, vz: 0, rot: 0, both: false, by: [false, false], push: 0, seed: (x * 7 + y) % 9 }, o); }
function rlyThing([kind, line, x, y, o = {}], i) {
  const S = RLYS[line], s = rlyNear(S, x, y).s, a = rlyAt(S, s), q = Object.assign(kind === 'rock' ? rlyRock(null, line, x, y) : {}, { kind, line, i, s, x: a.x, y: a.y, a: a.a, done: false }, o);
  if (kind === 'sheep') q.herd = Array.from({ length: o.n }, (_, k) => { const t = s + (k - (o.n - 1) / 2) * (o.cow ? 34 : 24), p = rlyAt(S, t), side = k % 2 ? 1 : -1, d = (k * 7 % 5 - 2) * 2; return { s: t, x: p.x - Math.sin(p.a) * d, y: p.y + Math.cos(p.a) * d, nx: -Math.sin(p.a) * side, ny: Math.cos(p.a) * side, off: 0, run: 0, face: side, k }; });
  if (kind === 'drift') q.lumps = Array.from({ length: o.n }, (_, k) => { const t = s + (k - (o.n - 1) / 2) * 27, p = rlyAt(S, t); return { s: t, x: p.x + (k * 5 % 3 - 1) * 4, y: p.y + (k * 3 % 4 - 1.5) * 4, off: 0, r: 19 + (k * 7 % 4) * 2 }; });
  if (kind === 'hold' || kind === 'ruler') { q.up = 0; const u = o.need === 2 ? 0.92 : 0; q.spots = (o.need === 2 ? [-1, 1] : [0]).map(d => { const p = rlyAt(S, s + d * o.half * u); return { x: p.x, y: p.y + (kind === 'ruler' ? 0 : 20), by: -1 }; }); if (kind === 'ruler') q.spots.forEach((p, k) => { p.x += k ? 26 : -26; p.y += 26; }); }
  return q;
}
function rlyThings(st, dt) {
  const ps = G.players;
  for (const q of st.things) {
    if (q.kind === 'sheep') { let left = 0; for (const b of q.herd) { b.jolt = Math.max(0, (b.jolt || 0) - dt); if (!b.off) { left++; for (const p of ps) if (rlyDist(b.x, b.y, rlyHX(p), rlyHY(p)) < 52 && !(st.hero[p.id].stun > 0)) { b.off = 0.001; const d = (b.x - rlyHX(p)) * b.nx + (b.y - rlyHY(p)) * b.ny; if (d < 0) { b.nx *= -1; b.ny *= -1; b.face *= -1; } b.to = 62 + (b.k * 17 % 30); rlyFx('shoo', { x: b.x, y: b.y, q, id: p.id }); } } else if (b.run < 1) { b.off += dt; const u = Math.min(1, b.run + dt * 1.5), d = (rlyEase(u) - rlyEase(b.run)) * b.to; b.run = u; b.x += b.nx * d; b.y = clamp(b.y + b.ny * d, RLY.top, RLY.bottom); } } if (!left && !q.done) { q.done = true; rlyFx('clear', { x: q.x, y: q.y }); } }
    if (q.kind === 'drift' && !q.done) { let left = 0; for (const b of q.lumps) { if (b.off) { b.off = Math.min(1, b.off + dt * 3); continue; } left++; for (const p of ps) if (rlyDist(b.x, b.y, rlyHX(p), rlyHY(p)) < 34) { b.off = 0.01; rlyFx('plough', { x: b.x, y: b.y, id: p.id }); } } if (!left) { q.done = true; rlyFx('clear', { x: q.x, y: q.y }); } }
    if (q.kind === 'rock') rlyRoller(st, q, dt);
    if (q.kind === 'hold' || q.kind === 'ruler') { let n = 0; for (const s of q.spots) { s.by = -1; if (!q.done) for (const p of ps) if (p.input.act && !(st.hero[p.id].stun > 0) && rlyDist(s.x, s.y, rlyHX(p), rlyHY(p)) < RLY.hold && st.hero[p.id].hold === null) { s.by = p.id; st.hero[p.id].hold = s; n++; break; } } const was = q.up; q.up = approach(q.up, n >= q.need ? 1 : n / q.need * 0.45, dt * (n >= q.need ? 2.6 : 1.8)); if (q.done) q.up = approach(was, q.kind === 'ruler' ? 1 : 0, dt * 1.4); else if (was <= 0.92 && q.up > 0.92 && !(q.hup > G.time)) { q.hup = G.time + 4; rlyFx('lift', q); } q.n = n; }
  }
}
const rlyEase = u => 1 - (1 - u) * (1 - u) * (1 - u);
function rlyRoller(st, q, dt) {
  if (q.z > 0) { q.vz += 900 * dt; q.z -= q.vz * dt; if (q.z <= 0) { q.z = 0; rlyFx('land', q); for (const p of G.players) if (rlyDist(q.x, q.y, rlyHX(p), rlyHY(p)) < q.r + 20) rlyStun(st, p, rlyHX(p) - q.x || 1, rlyHY(p) - q.y, 'rock'); } return; }
  q.by[0] = q.by[1] = false; let px = 0, py = 0, n = 0; const R = q.r + 13;
  for (const p of G.players) { const dx = q.x - rlyHX(p), dy = q.y - (rlyHY(p) - 6), d = Math.hypot(dx, dy) || 1; if (d < R) { const inX = (p.input.right ? 1 : 0) - (p.input.left ? 1 : 0), inY = (p.input.down ? 1 : 0) - (p.input.up || p.input.jump ? 1 : 0), push = inX * dx + inY * dy > 0.3 * d; if (push) { q.by[p.id] = true; n++; px += dx / d; py += dy / d; } if (d < R - 1.5) { const k = R - 1.5 - d; p.x -= dx / d * k; p.y -= dy / d * k; } } }
  const strong = q.both ? n === 2 : n > 0; q.push = approach(q.push, strong ? 1 : 0, dt * 5); if (strong) { const l = Math.hypot(px, py) || 1, v = q.both ? 86 : 104; q.vx = px / l * v; q.vy = py / l * v; } else { q.vx = approach(q.vx, 0, 420 * dt); q.vy = approach(q.vy, 0, 420 * dt); }
  if (n && !strong && !(q.help > 0)) { q.help = 2.4; rlyFx('heavy', q); } q.help = Math.max(0, (q.help || 0) - dt);
  if (q.vx || q.vy) { q.x += q.vx * dt; q.y = clamp(q.y + q.vy * dt, RLY.top + 6, RLY.bottom); q.rot += (q.vx + q.vy * 0.4) * dt / q.r; const was = q.near && q.near.d < q.r + 15; q.near = null; if (was && rlyStopAt(st, q) < 0) rlyFx('clear', { x: q.x, y: q.y }); }
}

/* ---------- the heroes ---------- */
function rlyStun(st, p, dx, dy, why) { const h = st.hero[p.id]; if (h.stun > 0 || h.safe > 0) return; const l = Math.hypot(dx, dy) || 1; h.stun = why === 'paw' ? 1.15 : 0.62; h.why = why; h.safe = h.stun + 1; p.vx = dx / l * (why === 'paw' ? 60 : 250); p.vy = dy / l * (why === 'paw' ? 40 : 250); h.vz = why === 'paw' ? 0 : 300; h.z = Math.max(h.z, 1); st.n.boops++; rlyFx('boop', { x: rlyHX(p), y: rlyHY(p), why, id: p.id }); }
function rlyWalk(st, p, dt) {
  const h = st.hero[p.id], I = p.input, free = h.stun <= 0 && !h.hold && st.phase !== 'end'; h.stun = Math.max(0, h.stun - dt); h.safe = Math.max(0, h.safe - dt);
  if (h.z > 0 || h.vz > 0) { h.z = Math.max(0, h.z + h.vz * dt); h.vz -= 1500 * dt; if (h.z <= 0) { h.vz = 0; rlyFx('step', { x: rlyHX(p), y: rlyHY(p) }); } }
  let mx = free ? (I.right ? 1 : 0) - (I.left ? 1 : 0) : 0, my = free ? (I.down ? 1 : 0) - (I.up || I.jump ? 1 : 0) : 0; if (st.phase === 'end') { const tx = 8330 + p.id * 250 - rlyHX(p), ty = (rlyHX(p) < 8215 ? RLY.edge[2] : 500) - rlyHY(p), l = Math.hypot(tx, ty); h.rails = 0; if (l > 8) { mx = Math.abs(tx) > 6 ? tx / l : 0; my = Math.abs(ty) > 6 ? ty / l : 0; } else if (h.z <= 0) { p.vx = p.vy = 0; h.vz = 260 + p.id * 40; h.z = 0.1; } } if (mx && my && st.phase !== 'end') { mx *= 0.7071; my *= 0.7071; }
  const x = rlyHX(p), y = rlyHY(p), [ex, ey, erx, ery] = RLY.ice, ice = (x - ex) * (x - ex) / (erx * erx) + (y - ey) * (y - ey) / (ery * ery) < 1, wet = rlyWet(x, y), v = RLY.run * (wet ? RLY.wade : 1); h.wet = wet; h.ice = ice; const A = ice ? RLY.iceAcc : RLY.runAcc, D = ice ? RLY.iceDec : RLY.runDec;
  p.vx = approach(p.vx, mx * v, (mx ? A : D) * dt * (h.stun > 0 ? 0.12 : 1)); p.vy = approach(p.vy, my * v, (my ? A : D) * dt * (h.stun > 0 ? 0.12 : 1)); if (mx) p.face = mx > 0 ? 1 : -1; p.grounded = true;
  p.x += p.vx * dt; p.y += p.vy * dt;
  // round the houses, not over the edge of the table, never far from the trains
  const X = rlyHX(p), Y = rlyHY(p); for (const [sx, sy, rx, ry] of RLY_SOLID) { const u = (X - sx) / (rx + 12), w = (Y - sy) / (ry + 8), d = u * u + w * w; if (d < 1 && d > 0) { const k = 1 / Math.sqrt(d); rlyPut(p, sx + (X - sx) * k, sy + (Y - sy) * k); } }
  const V = st.span, [e0, e1, em] = RLY.edge; let nx = clamp(rlyHX(p), V[0], V[1]), ny = clamp(rlyHY(p), RLY.top, RLY.bottom);
  if (nx > e0 - 4 && nx < e1 + 4) { if (Math.abs(ny - em) > 27) { if (nx - p.vx * dt <= e0 - 4 || (nx < (e0 + e1) / 2 && Math.abs(ny - em) > 40)) nx = e0 - 4; else if (nx - p.vx * dt >= e1 + 4 || Math.abs(ny - em) > 40) nx = e1 + 4; else ny = em + Math.sign(ny - em) * 27; } }
  rlyPut(p, nx, ny);
}
function rlyHands(st, p, dt) {
  const h = st.hero[p.id], x = rlyHX(p), y = rlyHY(p), press = p.input.act && !h.was; h.was = p.input.act; h.each -= dt; h.pop = Math.max(0, h.pop - dt * 4); if (h.stun > 0 || st.phase === 'end') return;
  const A = st.trains[0], crate = A.cars.indexOf('crate');
  if (h.each <= 0) {
    // lay: any missing piece near that is still ahead of the trains
    let best = null, bd = RLY.lay; if (h.rails > 0) for (const id of st.open) { const S = RLYS[id], R = st.rail[id]; for (const i of S.missing) if (!R[i]) { const c = rlyPiece(S, i), d = rlyDist(c.x, c.y, x, y); if (d < bd && !rlyPassed(st, S, i)) { bd = d; best = [S, i, c]; } } }
    if (best) { const [S, i, c] = best; st.rail[S.id][i] = 1; st.pop.push({ id: S.id, i, t: 0 }); h.rails--; h.each = RLY.each; h.run = (h.runT > 0 ? h.run : 0) + 1; h.runT = 0.7; st.n.laid++; st.n.by[p.id]++; rlyFx('lay', { x: c.x, y: c.y, k: h.run, id: p.id }); }
    else if (h.rails < RLY.cap) {
      // take: from the crate on the last wagon; in the last part also the rails the train is done with, and loose ones
      const c = crate >= 0 && A.state !== 'bump' ? rlyCar(A, crate) : null; if (c && c.h < 0.5 && (!st.pull || st.stock > 0) && rlyDist(c.x, c.y, x, y) < RLY.grab) { h.rails++; h.each = RLY.each; h.pop = 1; if (st.pull) st.stock--; rlyFx('take', { x: c.x, y: c.y - 14, id: p.id, n: h.rails }); }
      else if (st.pull) { const k = st.loose.findIndex(q => rlyDist(q.x, q.y, x, y) < 34); if (k >= 0) { const q = st.loose.splice(k, 1)[0]; h.rails++; h.each = RLY.each; h.pop = 1; rlyFx('take', { x: q.x, y: q.y, id: p.id, n: h.rails }); } else { const q = rlyBehind(st, x, y); if (q) { st.rail[q.S.id][q.i] = 0; if (!q.S.missing.includes(q.i)) q.S.extra.add(q.i); h.rails++; h.each = RLY.each; h.pop = 1; st.n.pulled++; rlyFx('pull', { x: q.x, y: q.y, id: p.id, n: h.rails }); } } }
    }
  }
  h.runT = Math.max(0, h.runT - dt); if (!press || h.hold) return;
  // the button: a lever, a bridge (held: rlyThings), a throw to the other, or a little hop
  for (const id in st.sw) { const w = st.sw[id], l = w.lever; if (!w.past && rlyDist(l[0], l[1], x, y) < RLY.lever) { w.set = !w.set; w.t = 0; if (w.sq === 'sit') { w.sq = 'flee'; w.sqT = 0; } rlyFx('lever', { x: l[0], y: l[1], good: w.set }); return; } }
  if (st.trains[1] && rlyDist(RLY_SIG[0], RLY_SIG[1], x, y) < RLY.lever) { st.sig = 1 - st.sig; st.sigT = 0; rlyFx('lever', { x: RLY_SIG[0], y: RLY_SIG[1], good: true }); return; }
  if (st.bridges.some(q => !q.done && q.spots.some(s => rlyDist(s.x, s.y, x, y) < RLY.hold))) return;
  const o = G.players[1 - p.id], ho = st.hero[o.id]; if (h.rails > 0 && rlyDist(x, y, rlyHX(o), rlyHY(o)) < 520 && ho.rails < RLY.cap) { st.toss.push({ from: p.id, to: o.id, n: h.rails, t: 0, x, y: y - 46, dur: 0.34 + rlyDist(x, y, rlyHX(o), rlyHY(o)) / 1100 }); h.rails = 0; h.throwT = 0.3; st.n.toss++; rlyFx('toss', { x, y, id: p.id }); return; }
  if (h.z <= 0) { h.vz = 330; h.z = 0.1; rlyFx('hop', { x, y, id: p.id }); }
}
// has every train gone over this piece already?
function rlyPassed(st, S, i) { for (const tr of st.trains) if (tr.seg === S && tr.s > i * RLY.piece + 4) return true; return S.id !== 'a8' && S.id !== 'b1' && st.trains[0].seg.id !== S.id && RLY_ORDER.indexOf(st.trains[0].seg.id) > RLY_ORDER.indexOf(S.id); }
const RLY_ORDER = ['a0', 'a1', 'l1', 'a2', 'a3', 'l2', 'a4', 'a5', 'l3', 'a6', 'a7', 'a8'];
// a laid piece the train has left behind, near x, y
function rlyBehind(st, x, y) {
  const A = st.trains[0], end = A.s - rlyTail(A) - 16; let best = null, bd = 34;
  for (const id of ['a8', 'a7']) { const S = RLYS[id], top = Math.min(S.n - 1, Math.floor((id === A.seg.id ? end : id === 'a7' ? S.len + end : -99) / RLY.piece) - 1); for (let i = Math.max(0, id === 'a7' ? S.n - 16 : 0); i <= top; i++) if (st.rail[id][i]) { const c = rlyPiece(S, i), d = rlyDist(c.x, c.y, x, y); if (d < bd) { bd = d; best = { S, i, x: c.x, y: c.y }; } } }
  return best;
}

/* ---------- the squirrel, the cat ---------- */
function rlySquirrel(st, dt) {
  const A = st.trains[0], c = rlyCar(A, 0);
  for (const id in st.sw) {
    const w = st.sw[id]; w.t += dt; if (!RLYS[id].j.squirrel) continue; const l = w.lever, near = G.players.some(p => rlyDist(l[0], l[1], rlyHX(p), rlyHY(p)) < 84); w.sqT += dt; const e = rlyAt(RLYS[id], RLYS[id].len), d = rlyDist(c.x, c.y, e.x, e.y);
    if (w.sq === 'off') { if (w.set && !w.past && w.sqN < 1 && d < 600 && d > 330 && c.x < e.x && !near) { w.sq = 'come'; w.sqT = 0; w.sqN++; rlyFx('squirrel', { x: l[0], y: l[1] }); } }
    else if (w.sq === 'come') { if (near && w.sqT > 0.3) { w.sq = 'flee'; w.sqT = 0; rlyFx('shooSq', { x: l[0], y: l[1] }); } else if (w.sqT > 1.6) { w.sq = 'sit'; w.sqT = 0; w.set = false; w.t = 0; rlyFx('lever', { x: l[0], y: l[1], good: false, sq: true }); } }
    else if (w.sq === 'sit') { if (near) { w.sq = 'flee'; w.sqT = 0; rlyFx('shooSq', { x: l[0], y: l[1] }); } }
    else if (w.sq === 'flee' && w.sqT > 1.3) w.sq = 'off';
  }
}
// the cat looks over the painted sky and pats at what moves: first a shadow, then the paw; what it knocks away lies about
function rlyCat(st, dt) {
  const c = st.cat, A = st.trains[0]; c.t += dt; c.paw = Math.max(0, c.paw - dt); if (st.phase !== 'desk') return; const S = RLYS.a8, x = rlyAt(A.seg, A.s).x;
  if (c.s === 'watch') {
    if (c.t < (c.n ? RLY.cat.every : RLY.cat.first) || A.seg !== S || x > 7560) return;
    // the furthest rail that lies ahead, not right under the engine's nose; else the hero who runs fastest
    let i = -1; for (let k = S.from; k <= S.to; k++) if (st.rail.a8[k] && k * RLY.piece > A.s + 130) i = k; const ps = G.players.slice().sort((a, b) => Math.hypot(b.vx, b.vy) - Math.hypot(a.vx, a.vy)); let q = i >= 0 && c.n % 3 !== 2 ? rlyPiece(S, i) : { x: rlyHX(ps[0]) + ps[0].vx * 0.45, y: rlyHY(ps[0]) + ps[0].vy * 0.45 }; if (Math.abs(q.x - x) < 90) q = { x: x + 190, y: q.y };
    c.s = 'aim'; c.t = 0; c.x = clamp(q.x, 6400, 7900); c.y = clamp(q.y, 150, 610); c.n++; rlyFx('catAim', c);
  } else if (c.s === 'aim') { if (c.t >= RLY.cat.warn) { c.s = 'down'; c.t = 0; const S8 = st.rail.a8; let n = 0;
      for (let k = S.from; k <= S.to; k++) if (S8[k] && k * RLY.piece > A.s + 40) { const q = rlyPiece(S, k); if (rlyDist(q.x, q.y, c.x, c.y) < RLY.cat.r) { S8[k] = 0; const a = (k * 2.4) % 6.28; st.loose.push({ x: clamp(q.x + Math.cos(a) * (50 + k % 4 * 12), 6300, 7960), y: clamp(q.y + Math.sin(a) * 60, 140, 630), x0: q.x, y0: q.y, a, t: 0 }); n++; } }
      for (const p of G.players) if (rlyDist(rlyHX(p), rlyHY(p), c.x, c.y) < RLY.cat.r - 6) rlyStun(st, p, rlyHX(p) - c.x || 1, rlyHY(p) - c.y, 'paw'); rlyFx('paw', { x: c.x, y: c.y, n }); } }
  else if (c.s === 'down') { if (c.t > RLY.cat.down) { c.s = 'watch'; c.t = 0; } }
}

MODES.train = {
  medals: { bronze: 'Get everyone to Grand Central', goals: [{ key: 'time', gold: 280, silver: 450 }, { key: 'tickets', gold: 30, silver: 16, more: true, word: 'ticket' }, { key: 'bumps', gold: 3, silver: 9, word: 'bump' }] },
  medalValues() { return { tickets: Pickups.got, bumps: G.mst.n.bumps }; },
  stats() { const n = G.mst.n; return [['Tickets', String(Pickups.got)], ['Rails laid', String(n.laid)], ['Bumps', String(n.bumps)], ['Wrong turns', String(n.wrong)]]; },
  testStart: 0,   // tests: start the trip at part 0..4
  test: { RLY, RLYS, rlyAt, rlyNear, rlyPiece, rlyAhead, rlyCar, rlyPassed, rlyBehind, rlyStopAt },

  setup(st) {
    const k0 = this.testStart, at = [['a0', 290], ['a2', 560], ['a4', 1100], ['a6', 1420], ['a7', 1420]][k0];
    Object.assign(st, { t: 0, phase: 'run', part: k0, pull: false, stock: 14, sig: 0, sigT: 9, home: [], toss: [], loose: [], pop: [], endT: 0, deskT: 0, swap: 0, span: [0, 1200], n: { bumps: 0, laid: 0, by: [0, 0], wrong: 0, boops: 0, toss: 0, pulled: 0 }, cat: { s: 'watch', t: 0, n: 0, x: 0, y: 0, paw: 0 },
      rail: {}, sw: {}, things: RLY_THINGS.map(rlyThing), hero: [0, 1].map(k => ({ k, rails: 0, each: 0, was: false, stun: 0, safe: 0, z: 0, vz: 0, hold: null, pop: 0, run: 0, runT: 0, throwT: 0, why: '' })) });
    for (const id in RLYS) { const S = RLYS[id]; S.extra.clear(); st.rail[id] = new Uint8Array(S.n + 1).fill(1); for (const i of S.missing) st.rail[id][i] = 0; if (S.j) st.sw[id] = { set: false, t: 9, lever: S.j.lever, past: false, sq: 'off', sqT: 0, sqN: 0 }; }
    st.trains = [rlyTrain(0, at[0], at[1], ['loco', 'coach', 'coach', 'crate'])]; const done = RLY_ORDER.indexOf(at[0]); for (const q of st.things) { const k = RLY_ORDER.indexOf(q.line); if (k >= 0 && (k < done || (k === done && q.s < at[1]))) { q.done = q.seen = true; if (q.kind === 'station' && q.who && !q.end) st.home.push(q.who); if (q.herd) for (const b of q.herd) b.off = 1; } } for (const id in st.sw) if (RLY_ORDER.indexOf(id) < done) st.sw[id].past = st.sw[id].set = true;
    for (let k = 0; k < done; k++) st.rail[RLY_ORDER[k]].fill(1); for (const i of RLYS[at[0]].missing) if (i * RLY.piece < at[1] + 10) st.rail[at[0]][i] = 1;
    this.index(st); const e = rlyCar(st.trains[0], 0); G.players.forEach((p, k) => { rlyPut(p, e.x + 30 + k * 34, e.y + (k ? 62 : -44)); p.vx = p.vy = 0; p.face = 1; p.hide = true; G.spawnPts[k] = { x: p.x, y: p.y }; });
    for (const [x, y] of RLY_TICKETS) Pickups.add('ticket', x, y); this.cam(st, true); if (typeof RAILA === 'object') RAILA.reset(st); HUD.chapter(RLY_PARTS[k0].title, RLY_PARTS[k0].sub);
  },
  index(st) { st.on = {}; for (const id in RLYS) st.on[id] = []; for (const q of st.things) st.on[q.line].push(q); st.bridges = st.things.filter(q => q.kind === 'hold' || q.kind === 'ruler'); },
  step(dt) {
    const st = G.mst; st.t += dt; const A = st.trains[0]; st.sigT += dt;
    if (st.on.n !== st.things.length) { this.index(st); st.on.n = st.things.length; }
    st.open = Object.keys(RLYS).filter(id => RLYS[id].missing.length || RLYS[id].extra.size);
    for (const h of st.hero) h.hold = null; for (const p of G.players) { rlyWalk(st, p, dt); } rlyThings(st, dt); for (const p of G.players) rlyHands(st, p, dt);
    for (const t of st.toss) { t.t += dt / t.dur; if (t.t >= 1) { const h = st.hero[t.to]; h.rails = Math.min(12, h.rails + t.n); h.pop = 1; rlyFx('catch', { x: rlyHX(G.players[t.to]), y: rlyHY(G.players[t.to]) - 50, id: t.to, n: t.n }); } } st.toss = st.toss.filter(t => t.t < 1); for (const q of st.loose) q.t = Math.min(1, q.t + dt * 2.4); for (const q of st.pop) q.t += dt * 4; st.pop = st.pop.filter(q => q.t < 1);
    if (!st.trains[1] && A.seg.id === 'a7') { const t = rlyTrain(1, 'b1', 6, ['loco', 'coach', 'coach']); st.trains.push(t); rlyFx('second', { tr: t }); }
    for (const tr of st.trains) rlyDrive(st, tr, dt); rlySquirrel(st, dt); rlyCat(st, dt);
    // a hero in the way of a train gets a "Boop!"
    for (const tr of st.trains) if (tr.v > 14) for (let k = 0; k < tr.cars.length; k++) { const c = rlyCar(tr, k); if (c.h > 0.4) continue; for (const p of G.players) { const dx = rlyHX(p) - c.x, dy = rlyHY(p) - c.y, u = dx * Math.cos(c.a) + dy * Math.sin(c.a), v = -dx * Math.sin(c.a) + dy * Math.cos(c.a); if (Math.abs(u) < 25 && Math.abs(v) < 13 && !(st.hero[p.id].z > 16)) { if (tr.cars[k] === 'crate' || k) { const d = (v >= 0 ? 1 : -1) * (14 - Math.abs(v)); p.x += -Math.sin(c.a) * d; p.y += Math.cos(c.a) * d; } else rlyStun(st, p, -Math.sin(c.a) * (v >= 0 ? 1 : -1), Math.cos(c.a) * (v >= 0 ? 1 : -1), 'boop'); } } }
    for (const q of Pickups.step()) rlyFx('ticket', { x: q.x, y: q.y, id: q.by });
    const x = rlyAt(A.seg, A.s).x, P = RLY_PARTS[st.part + 1]; if (P && (st.part + 1 < 4 ? x > P.x && A.seg.id[0] === 'a' : st.phase === 'desk')) { st.part++; HUD.chapter(P.title, P.sub); }
    if (st.phase === 'desk') st.deskT += dt; if (st.phase === 'end') { st.endT += dt; if (st.endT > 5.6) levelClear(); }
    this.cam(st);
  },
  // both heroes, the trains and a good piece of the way ahead
  cam(st, now) {
    const pts = []; for (const p of G.players) pts.push([rlyHX(p) - 130, rlyHY(p)], [rlyHX(p) + 130, rlyHY(p)]); let y = 0; for (const tr of st.trains) if (tr.state !== 'end' || tr.id === 0) { const c = rlyCar(tr, 0); pts.push([c.x - (tr.id ? 60 : 150), c.y], [c.x + (tr.id ? 160 : 330), c.y]); y = c.y; }
    const E = st.trains.filter(tr => tr.state !== 'end' || tr.id === 0).map(tr => rlyCar(tr, 0).x), e0 = Math.min(...E), e1 = Math.max(...E); const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs); let w = clamp(x1 - x0, 1040, 1280), cx = (x0 + x1) / 2; cx = clamp(cx, e0 - 380, e1 + 420); const party = st.phase === 'end' ? rlyEase(clamp(st.endT / 1.6, 0, 1)) : 0; w = rlyMix(w, 960, party); cx = rlyMix(cx, 8220, party);
    const h = w * 0.5625, cy = rlyMix(clamp((Math.min(...ys) + Math.max(...ys)) / 2 - 20, h / 2, 720 - h / 2), 288, party); st.span = [cx - 616, cx + 616]; Cam.show(clamp(cx - w / 2, 0, 8700 - w), cy - h / 2, w, h, now ? 0 : 0.2);
  },
  backdrop(st) { return RAILA.back(st || G.mst); },
  draw() { RAILA.draw(G.mst); },
  drawTop() { RAILA.top(G.mst); },
  hud() { RAILA.hud(G.mst); },
};
const RLY_TICKETS = [[235, 300], [470, 330], [640, 420], [760, 600], [960, 560], [1010, 300], [1110, 330], [1330, 440], [1480, 510], [1640, 630], [1700, 440], [1900, 300], [1960, 560], [2160, 330], [2190, 600], [2480, 520], [2560, 280], [2690, 560], [2900, 610], [3050, 560], [3110, 280], [3300, 540], [3560, 560], [3760, 610], [4060, 420], [4290, 620], [4470, 560], [4590, 200], [4700, 460], [4900, 600], [5050, 600], [5190, 610], [5340, 180], [5560, 480], [5700, 150], [5900, 350], [6060, 340], [6540, 240], [6900, 420], [7140, 600]];
(() => {
  const cols = 290, rows = []; for (let y = 0; y < 24; y++) rows.push('.'.repeat(cols)); rows[12] = '.'.repeat(10) + '12' + '.'.repeat(cols - 12);
  Object.assign(LEVELS.find(l => l.name === 'Train Tracks'), {
    map: rows, rooms: undefined, big: true, drawn: true, loadScene: 'feedgarden', theme: { motes: 'dust', life: '' }, signs: [], recordName: 'Train Tracks 2', ownStep: true, noFalls: true, cam: { zoom: 1, min: 0.75, look: 0, leash: false }, act: { label: 'lever / throw' },
    legend: { pip: '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> walk', bo: '<kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd> walk', pad: 'stick: walk, <span data-glyph="a"></span> lever / throw,' },
    tip: 'The little train never waits. Run ahead of it and get the line ready!', howTo: ['Take rails from the last wagon and walk over the gaps.', 'The button throws levers, holds up bridges, and throws rails to your friend.'],
  });
})();
