/* Pip & Bo - 5-1 Two-Seat Car (rebuilt Dec 2026): one long road trip seen from above, Pip at the wheel, Bo on the pedals.
   Maple Street   bins, a zebra crossing with ducks                      (morning)
   Woolly Lane    sheep to honk off the road, a tractor that loses its bales
   Burger Barn    stop at two windows
   Eagle Pass     traffic uphill, a dark tunnel with only the headlights
   No Brakes!     the brake cable snaps: four hairpins, falling rocks, Bo pumps the pedal
   The Ferry      the deck tips in the waves, gulls steal the snacks, a whale jumps right over
   City Lights    four lanes, red lights, and a drawbridge that opens too soon: turbo!
   Sandy Bay      crabs, then park by the camp fire                      (night)
   Pip steers and honks, Bo drives and has the turbo; nobody swaps. The road is a curve (TRIP.pts) with a width, not
   tiles: everything on it has a place (s, l) = px along the road, px to the right of its middle line.
   This file is the rules; two-seat-car-art.js paints it. Names start with trip / TRIP (old helpers: car). */
'use strict';

const TRIP = {
  ds: 10,
  // [x, y, { hw: half the road's width, vg: verge beside it, tag }]; hw and vg carry on until the next one
  pts: [
    [300, 1000, { hw: 52, vg: 46, tag: 'start' }], [800, 1000], [1250, 960, { tag: 'zebra' }], [1620, 780], [2020, 700], [2400, 760, { hw: 48, vg: 52, tag: 'farm' }],
    [2740, 1010], [3150, 1160, { tag: 'sheep1' }], [3560, 1040], [3850, 800, { tag: 'tractor' }], [4250, 690], [4640, 690, { hw: 50, vg: 34, tag: 'burger' }], [5080, 690], [5420, 650, { hw: 50, vg: 40, tag: 'hill' }],
    [5800, 500], [6200, 430, { hw: 50, vg: 14, tag: 'tunnel' }], [6980, 430, { hw: 52, vg: 30, tag: 'tunnelEnd' }], [7450, 440, { tag: 'snap' }], [7800, 470], [8130, 500], [8249, 549], [8298, 668], [8249, 787], [8130, 836], [7700, 842], [7280, 850], [7161, 899], [7112, 1018], [7161, 1137], [7280, 1186], [7700, 1191],
    [8130, 1196], [8249, 1245], [8298, 1364], [8249, 1483], [8130, 1532], [7700, 1539], [7280, 1546], [7161, 1595], [7112, 1714], [7161, 1830], [7290, 1886], [7760, 1930, { hw: 54, vg: 30, tag: 'harbor' }], [8180, 1950], [8410, 2060, { tag: 'pier' }], [8430, 2260], [8430, 2420, { hw: 54, vg: 40, tag: 'ferryIn' }], [8430, 2800], [8430, 3180, { tag: 'ferryOut' }],
    [8430, 3370, { hw: 60, vg: 26 }], [8240, 3540, { hw: 106, vg: 26 }], [7800, 3560, { hw: 106, vg: 26, tag: 'city' }], [5900, 3560, { hw: 106, vg: 26, tag: 'avenue' }], [5540, 3560, { hw: 74, vg: 12, tag: 'bridge' }], [5080, 3560, { tag: 'bridgeEnd' }],
    [4700, 3560, { hw: 60, vg: 40 }], [4250, 3580, { hw: 50, vg: 60, tag: 'beach' }], [3800, 3690], [3350, 3610], [2950, 3660, { tag: 'camp' }], [2750, 3660],
  ],
  len: 54, wid: 32, r: 14, off: 12,
  vMax: 238, vRev: 95, acc: 300, brake: 640, drag: 120, turn: 3.0, vTurn: 75, grip: 9,
  grass: 0.62, turboV: 390, turboT: 1.15, turboUse: 1 / 3,
  slope: 165, vDown: 350, pump: 58,          // the pass: how it pulls, how fast it may get, what one push on the pedal takes off
  gap: 460, leaf: [110, 0.5], deck: { w: 104, h: 158 }, sail: 14,
  honkR: 300,
  parts: [
    ['start', 'Maple Street', 'Pip steers, Bo has the pedals'], ['farm', 'Woolly Lane', 'Honk!'], ['burger', 'Burger Barn', 'Stop at the windows'], ['hill', 'Eagle Pass', 'Mind the trucks'],
    ['snap', 'No Brakes!', 'Pump the pedal'], ['pier', 'The Ferry', 'Stay on the deck'], ['city', 'City Lights', 'Red means stop'], ['beach', 'Sandy Bay', 'Park by the fire'],
  ],
};

/* ---------- the road ---------- */
const TP = (() => {
  const P = TRIP.pts, ds = TRIP.ds, raw = [], n = P.length; let hw = 50, vg = 40;
  const full = P.map(p => { const o = p[2] || {}; hw = o.hw || hw; vg = o.vg || vg; return { x: p[0], y: p[1], hw, vg, tag: o.tag }; });
  const get = i => full[clamp(i, 0, n - 1)], tag = {};
  for (let i = 0; i < n - 1; i++) {
    const a = get(i - 1), b = get(i), c = get(i + 1), d = get(i + 2), t0 = 0, dist = (p, q) => Math.max(1, Math.sqrt(Math.hypot(p.x - q.x, p.y - q.y)));
    const t1 = t0 + dist(a, b), t2 = t1 + dist(b, c), t3 = t2 + dist(c, d), N = Math.ceil(Math.hypot(c.x - b.x, c.y - b.y) / 3);
    for (let k = 0; k < N; k++) {
      const t = t1 + (t2 - t1) * k / N, L = (p, q, u, v) => ({ x: ((v - t) * p.x + (t - u) * q.x) / (v - u), y: ((v - t) * p.y + (t - u) * q.y) / (v - u) });
      const A1 = L(a, b, t0, t1), A2 = L(b, c, t1, t2), A3 = L(c, d, t2, t3), B1 = L(A1, A2, t0, t2), B2 = L(A2, A3, t1, t3), C0 = L(B1, B2, t1, t2), u = k / N;
      raw.push({ x: C0.x, y: C0.y, hw: b.hw + (c.hw - b.hw) * u, vg: b.vg + (c.vg - b.vg) * u, tag: k ? null : b.tag });
    }
  }
  raw.push(full[n - 1]);
  const X = [], Y = [], HW = [], VG = []; let acc = 0, next = 0;
  for (let i = 0; i < raw.length; i++) {
    const q = raw[i], p = raw[i - 1]; const seg = p ? Math.hypot(q.x - p.x, q.y - p.y) : 0;
    if (q.tag) tag[q.tag] = acc + seg;
    while (p && next <= acc + seg) { const u = (next - acc) / (seg || 1); X.push(p.x + (q.x - p.x) * u); Y.push(p.y + (q.y - p.y) * u); HW.push(p.hw + (q.hw - p.hw) * u); VG.push(p.vg + (q.vg - p.vg) * u); next += ds; }
    if (!p) { X.push(q.x); Y.push(q.y); HW.push(q.hw); VG.push(q.vg); next = ds; }
    acc += seg;
  }
  const N = X.length, A = X.map((_, i) => { const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1); return Math.atan2(Y[b] - Y[a], X[b] - X[a]); });
  const K = A.map((_, i) => { let d = A[Math.min(N - 1, i + 3)] - A[Math.max(0, i - 3)]; while (d > Math.PI) d -= 6.283185; while (d < -Math.PI) d += 6.283185; return d / (6 * ds); });
  return { X, Y, A, K, HW, VG, N, tag, end: (N - 1) * ds };
})();
const tripWrap = a => { while (a > Math.PI) a -= 6.283185307; while (a <= -Math.PI) a += 6.283185307; return a; };
// the road at s: where, which way it points, how wide; and the spot l px to the right of its middle line
function tripAt(s) {
  const f = clamp(s / TRIP.ds, 0, TP.N - 1.001), i = Math.floor(f), u = f - i, a = TP.A[i] + tripWrap(TP.A[i + 1] - TP.A[i]) * u;
  return { x: TP.X[i] + (TP.X[i + 1] - TP.X[i]) * u, y: TP.Y[i] + (TP.Y[i + 1] - TP.Y[i]) * u, a, hw: TP.HW[i], vg: TP.VG[i], k: TP.K[i] };
}
function tripPos(s, l) { const q = tripAt(s); return { x: q.x - Math.sin(q.a) * l, y: q.y + Math.cos(q.a) * l, a: q.a, hw: q.hw, vg: q.vg }; }
// the nearest place on the road, looked for near i0 (roads run side by side on the pass)
function tripNear(x, y, i0) {
  let b = 0, bd = 1e18; const lo = i0 == null ? 0 : Math.max(0, i0 - 26), hi = i0 == null ? TP.N - 1 : Math.min(TP.N - 1, i0 + 26);
  for (let i = lo; i <= hi; i++) { const d = (TP.X[i] - x) ** 2 + (TP.Y[i] - y) ** 2; if (d < bd) { bd = d; b = i; } }
  const a = TP.A[b], dx = x - TP.X[b], dy = y - TP.Y[b], al = dx * Math.cos(a) + dy * Math.sin(a);
  return { i: b, s: clamp(b * TRIP.ds + al, 0, TP.end), l: -dx * Math.sin(a) + dy * Math.cos(a), a, hw: TP.HW[b], vg: TP.VG[b] };
}
const tripS = (tag, d = 0) => TP.tag[tag] + d;

/* ---------- controllers: a stick points the nose exactly; B brakes ---------- */
function carOnPad(id) { return Pads.kind === 'pad' && !!padFor(padSlots(), id); }
function carPadB(id) { return carOnPad(id) && Pads.family !== 'nintendo'; }
function carPadState(id) { const sl = padFor(padSlots(), id); return (sl && Pads.prev[sl.ix]) || null; }
function carStickAngle(id) { if (!carOnPad(id)) return null; const s = carPadState(id); return s && Math.abs(s.ax) + Math.abs(s.ay) > 0 ? Math.atan2(s.ay, s.ax) : null; }

(() => {
  const LV = LEVELS.find(l => l.name === 'Two-Seat Car');
  for (const k of ['rooms', 'ownHUD', 'legend', 'tip', 'switches', 'signs']) delete LV[k];
  const cols = 304, rows = 138, g = Array.from({ length: rows }, () => '.'.repeat(cols)); g[33] = '.'.repeat(9) + '12' + '.'.repeat(cols - 11);
  Object.assign(LV, {
    map: g, big: true, switches: {}, signs: [], cam: { zoom: 1.3, min: 0.7, leash: false }, recordName: 'Two-Seat Car 2',
    act: { label: 'honk', labels: ['honk', 'turbo'] },
    tip: 'One car, two drivers: Pip steers and honks, Bo has the pedals and the turbo.',
    jobs: {
      wheel: { title: 'Steering wheel', act: 'honk', legend: '<kbd>A</kbd><kbd>D</kbd><kbd>W</kbd><kbd>S</kbd> point the car <kbd>F</kbd> honk', howTo: ['A honk clears sheep, slow cars and gulls.'] },
      pedals: { title: 'Pedals', act: 'turbo', legend: '<kbd>W</kbd> gas <kbd>S</kbd> brake, then reverse <kbd>F</kbd> turbo', howTo: ['Snacks and fuel cans fill the turbo.'] },
    },
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd><kbd>W</kbd><kbd>S</kbd> point the car', bo: '<kbd>↑</kbd> gas <kbd>↓</kbd> brake' },
    theme: { grass: '#8fce5c', grassDark: '#4f9a4a', skyTop: '#7fc0ea', skyBot: '#dff0d8' },
  });
})();

/* ---------- what is on the road ---------- */
function tripBuild(st) {
  const S = tripS, add = (l, o) => { l.push(o); return o; }, R = Brush.rng(51);
  st.mobs = []; st.cars = []; st.knock = []; st.snacks = []; st.gates = []; st.stops = []; st.rocks = []; st.bales = []; st.lights = []; st.gulls = [];
  // animals that cross: they set off when the car comes near, and a honk makes them run
  const mob = (kind, s, n, o) => add(st.mobs, Object.assign({ kind, s, n, go: false, t: 0, run: 0, side: -1, list: Array.from({ length: n }, (_, i) => ({ u: -i * 24 - R(0, 10), ds: R(-22, 22), hop: 0, ph: R(0, 6) })) }, o));
  mob('duck', S('zebra'), 5, { side: 1, v: 34 }); mob('sheep', S('sheep1', -190), 8, { v: 30 }); mob('sheep', S('sheep1', 480), 11, { side: 1, v: 30 });
  mob('goat', S('hill', 470), 4, { v: 40 }); mob('crab', S('beach', 330), 7, { v: 40 }); mob('crab', S('beach', 900), 7, { side: 1, v: 44 });
  // cars that share the road: dir 1 = our way, -1 = towards us; they wait until we get near
  const car = (kind, s, lane, dir, v, o) => add(st.cars, Object.assign({ kind, s, l0: lane, l: lane, dir, v0: v, v: 0, pull: 0, on: false, wake: 620, col: st.cars.length }, o));
  car('van', S('start', 620), 28, 1, 95, { to: S('zebra', -60) }); car('sedan', S('start', 1180), -27, -1, 90); car('sedan', S('zebra', 1000), -27, -1, 105); car('hatch', S('zebra', 1450), -27, -1, 110);
  car('tractor', S('tractor', -240), 20, 1, 86, { to: S('burger', -160), long: 1, wake: 420 });
  car('sedan', S('farm', 860), -25, -1, 100); car('hatch', S('tractor', 200), -25, -1, 95);
  car('truck', S('hill', 250), 24, 1, 105, { to: S('tunnel', -190), long: 1 }); car('sedan', S('hill', 640), -25, -1, 110); car('van', S('tunnel', -40), -25, -1, 105); car('truck', S('tunnel', 760), -27, -1, 95, { long: 1, wake: 700 });
  const c0 = S('city'); [[60, 26, 1, 'taxi', 120], [260, 80, 1, 'bus', 84], [520, -80, -1, 'sedan', 130], [640, -28, -1, 'hatch', 120], [1000, 80, 1, 'van', 105], [1160, 26, 1, 'hatch', 125], [900, -28, -1, 'taxi', 130], [1330, -80, -1, 'bus', 90], [1620, 80, 1, 'sedan', 110], [1780, -28, -1, 'van', 120], [1980, -80, -1, 'taxi', 130], [2060, 26, 1, 'truck', 90]].forEach(([d, l, dir, k, v]) => car(k, c0 + d, l, dir, v, { to: S('avenue', -120), long: k === 'bus' || k === 'truck' ? 1 : 0, wake: 560 }));
  car('sedan', S('beach', 460), -25, -1, 80, { wake: 380 });
  // things to knock over
  const kn = (kind, s, l) => { const q = tripPos(s, l); add(st.knock, { kind, x: q.x, y: q.y, vx: 0, vy: 0, z: 0, vz: 0, rot: 0, spin: 0, hit: false }); };
  for (const [s, l] of [[330, 62], [352, 66], [560, -64], [840, 63], [1080, -66], [1100, -62]]) kn('bin', s, l);
  for (let i = 0; i < 5; i++) kn('cone', S('zebra', 520 + i * 34), -40 + i * 9); for (let i = 0; i < 6; i++) kn('cone', S('tunnel', 270 + i * 24), 44 - i * 7);
  for (const [s, l] of [[S('harbor', 250), 52], [S('harbor', 280), 64], [S('harbor', 330), -60], [S('harbor', 352), -68]]) kn('box', s, l);
  for (const [d, l] of [[300, 122], [332, 126], [1240, 124], [1500, -122], [1530, -126]]) kn('bin', c0 + d, l);
  for (const [d, l] of [[140, 58], [560, -62], [640, 60], [1040, -58]]) kn('castle', S('beach', d), l);
  // snacks: along the best line, some of them brave ones on the verge or on the wrong side
  const sn = (n, s, l, ds, l2 = l, o) => { for (let i = 0; i < n; i++) add(st.snacks, Object.assign({ s: s + i * ds, l: l + (l2 - l) * (n > 1 ? i / (n - 1) : 0), kind: st.snacks.length % 5, z: 0 }, o)); };
  sn(4, 260, 26, 44); sn(3, S('zebra', -260), -26, 44); sn(3, S('zebra', 640), 40, 40, 10); sn(3, S('farm', 160), 74, 42); sn(4, S('sheep1', 140), 24, 46, -24); sn(3, S('tractor', 190), -62, 42);
  sn(3, S('hill', 120), 24, 44); sn(3, S('tunnel', 130), -26, 44); sn(2, S('tunnel', 560), 30, 44); for (const d of [330, 1180, 2030, 2860]) sn(3, S('snap', d), 34, 46, -22); sn(3, S('harbor', 40), 0, 40);
  sn(3, c0 + 180, -28, 46); sn(3, c0 + 760, 80, 46); sn(3, c0 + 1420, 26, 46, 80); sn(4, S('bridge', 140), 0, 60, 0, { z: 84 }); sn(3, S('beach', 180), 70, 42); sn(3, S('beach', 700), -30, 44, 30);
  for (const [s, l] of [[S('sheep1', 700), 26], [S('hill', 60), -30], [c0 + 1250, -28], [S('avenue', -80), 30]]) add(st.snacks, { s, l, kind: 9, z: 0 });
  // stops and barriers
  st.stops.push({ key: 'order', s: S('burger', 210), l: 20, len: 66, t: 0, done: false, gate: S('burger', 262) }, { key: 'pickup', s: S('burger', 420), l: 20, len: 66, t: 0, done: false, gate: S('burger', 472) });
  // rocks on the pass: each breaks loose when the car is `d` px short of where it crosses
  for (const [d, dd, v] of [[260, 330, 150], [560, 300, 165], [1010, 350, 150], [1420, 330, 175], [1840, 330, 160], [2130, 300, 180], [2420, 330, 165], [2760, 300, 180]]) st.rocks.push({ s: S('snap', d), lead: dd, v, t: -1, x: 0, y: 0, z: 0, a: 0, r: 17 + (d * 7 % 6), big: d % 20 === 0 });
  // crossroads
  for (const d of [420, 1560]) st.lights.push({ s: c0 + d, t: d > 1000 ? 3.2 : 0, red: d < 1000, cross: [] });
}
function tripCar(s, l = 0) { const q = tripPos(s, l); return { x: q.x, y: q.y, a: q.a, va: q.a, v: 0, i: Math.round(s / TRIP.ds), s, l, z: 0, air: 0, airDur: 0, airV: 0, revT: 0, wheel: 0, lastTurn: 1, boost: 0, spin: 0, squash: 0, lean: 0, sink: 0, bump: 0 }; }

/* ---------- the tick ---------- */
function tripWord(st, str, col = C.gold, size = 22) { const c = st.car; FX.word(str, c.x, c.y - 46 - c.z, col, size); }
function tripStep(st, dt) {
  const c = st.car, ps = G.players, live = G.introT <= 0.3 && !st.parked;
  st.t += dt; for (const p of ps) p.pendingJump = false;
  st.snackPop = Math.max(0, st.snackPop - dt * 3); c.squash = Math.max(0, c.squash - dt * 3.4); c.bump = Math.max(0, c.bump - dt); st.honkT = Math.max(0, st.honkT - dt); st.dentCd = Math.max(0, st.dentCd - dt);
  // Pip honks, Bo has the turbo
  if (ps[0].pendingAct) { ps[0].pendingAct = false; if (live && st.honkT <= 0.12) tripHonk(st); }
  if (ps[1].pendingAct) { ps[1].pendingAct = false; if (live) tripTurbo(st); }
  tripWorld(st, dt);
  if (st.parked) { const f = Math.floor(st.parkT / 0.42); st.parkT += dt; c.v = 0; if (Math.floor(st.parkT / 0.42) !== f && f < 6) { const x = c.x + [-150, 120, -40, 190, -210, 40][f], y = c.y - [130, 160, 190, 110, 170, 150][f]; burst(x, y, ['#ffcf4a', '#ff8f5a', '#8fd0ff', '#9be08a', '#ff9fc2', '#ffffff'][f], 26); FX.sparks(x, y, 22, '#fff0b0', null, 0, 420); Lumen.flash(['#ffcf4a', '#ff8f5a', '#8fd0ff', '#9be08a', '#ff9fc2', '#ffffff'][f], 0.16); Sfx.play('tripBang'); } if (st.parkT > 2.4 && G.mode === 'play') { G.level.goal = { x: c.x, y: c.y - 60 }; levelClear(); } return; }
  if (!live) return;
  const si = ps[0].input, pi = ps[1].input, pb = carPadB(1) ? carPadState(1) : null, bHeld = !!(pb && pb.back);
  const steer = { x: (si.right ? 1 : 0) - (si.left ? 1 : 0), y: (si.down ? 1 : 0) - (si.up || (si.jump && !carOnPad(0)) ? 1 : 0), ang: carStickAngle(0) };
  const gas = !!(pi.up || (pi.jump && !(bHeld && !pb.ok))), brake = !!(pi.down || bHeld);
  st.gas = gas; st.brake = brake; st.press = brake && !st.brakeWas; st.brakeWas = brake;
  if (c.sink > 0) { c.sink += dt; if (c.sink > 1) tripBack(st); return; }
  if (c.air > 0) { tripFly(st, dt); return; }
  tripDrive(st, dt, steer, gas, brake);
  tripPlace(st, dt);
}
function tripHonk(st) {
  const c = st.car; st.honkT = 0.42; st.honks++; Sfx.play('carHonk'); rumble(0, 0, 0.25, 60); FX.ring(c.x + Math.cos(c.a) * 30, c.y + Math.sin(c.a) * 30 - 8, 60, '#fff2b8', 4, 0.35);
  for (const m of st.mobs) if (m.go && Math.abs(m.s - c.s) < TRIP.honkR) { if (m.run <= 0) for (const q of m.list) q.hop = 0.5 + Math.random() * 0.2; m.run = 2.6; m.say = 0.9; Sfx.play(m.kind === 'duck' ? 'carQuack' : m.kind === 'crab' ? 'carClack' : 'tripBaa'); }
  for (const v of st.cars) if (v.on && !v.cross && v.dir > 0 && v.s > c.s - 20 && v.s - c.s < TRIP.honkR) { v.pull = 4; }
  for (const v of st.cars) if (v.on && !v.gone && !v.cross && v.dir < 0 && v.v < 40 && v.s > c.s && v.s - c.s < 170) tripAside(v, c.l, tripAt(v.s)); // (nose to nose with one that comes towards us)
  for (const g of st.gulls) if (g.t > 0 && !g.off) { g.off = 1; FX.leaves(g.x, g.y - g.z, 4, ['#ffffff', '#dfe6ee']); Sfx.play('tripGull'); }
}
function tripTurbo(st) {
  const c = st.car; if (st.fuel < TRIP.turboUse - 0.01 || c.sink > 0 || c.air > 0 || st.ferry.state === 'sail') { Sfx.play('tripCough'); FX.smoke(c.x - Math.cos(c.a) * 28, c.y - Math.sin(c.a) * 28, 3, 'rgba(90,90,100,0.7)', 6); st.emptyT = 1; return; }
  st.fuel -= TRIP.turboUse; c.boost = TRIP.turboT; c.v = Math.max(c.v, 250); Sfx.play('carZoom'); rumble(1, 0.4, 0.6, 260); Cam.punch(0.05); st.turbos++;
}
function tripDent(st, k = 1, word) {
  if (st.dentCd > 0) return; const c = st.car; st.dentCd = 0.7; st.dents++; c.bump = 0.35; c.squash = Math.max(c.squash, 0.7 * k);
  Sfx.play('carThud'); rumble(0, 0.5 * k, 0.4, 130); rumble(1, 0.5 * k, 0.4, 130); if (word) tripWord(st, word, '#fff', 20);
}

/* ---------- driving ---------- */
function tripDrive(st, dt, steer, gas, brake) {
  const c = st.car, onRoad = Math.abs(c.l) < TP.HW[c.i] + 6, down = st.brk === 'gone', deck = st.ferry.state === 'sail', mul = onRoad || deck ? 1 : TRIP.grass;
  c.boost = Math.max(0, c.boost - dt); c.spin = Math.max(0, c.spin - dt);
  let cap = c.boost > 0 ? TRIP.turboV : down ? TRIP.vDown : TRIP.vMax * mul, v = c.v; const v0 = v;
  if (down) { // no brakes: the hill pulls, every push on the pedal takes a bite off
    v += TRIP.slope * dt; if (gas && v < cap) v += 60 * dt;
    if (st.press && v > 100) { v = Math.max(100, v - TRIP.pump); st.pumpT = 0.25; Sfx.play('tripPump'); FX.sparks(c.x - Math.cos(c.a) * 14, c.y - Math.sin(c.a) * 14 + 6, 7, '#ffd76a', c.a + Math.PI, 0.5, 260); }
  } else if (c.spin > 0) v = approach(v, 0, 260 * dt);
  else if (brake && gas) { v = approach(v, 0, TRIP.brake * dt); c.revT = 0; }
  else if (brake) { if (v > 0) { v = Math.max(0, v - TRIP.brake * (deck ? 0.8 : 1) * dt); c.revT = 0; } else { c.revT += dt; if (c.revT > 0.35 || v < 0) v = Math.max(-TRIP.vRev, v - TRIP.acc * dt); } }
  else if (gas) { c.revT = 0; if (v < 0) v = Math.min(0, v + TRIP.brake * dt); else if (v < cap) v = Math.min(cap, v + (c.boost > 0 ? 620 : TRIP.acc) * dt); }
  else { c.revT = 0; v = approach(v, 0, TRIP.drag * (v < 0 ? 2.4 : 1) * dt); }
  if (c.boost > 0 && !down) v = Math.min(cap, v + 420 * dt);
  if (v > cap) v = Math.max(cap, v - (c.boost > 0 ? 0 : 200) * dt - (onRoad ? 0 : 160 * dt));
  if (st.sand > 0 && v > 90) v = Math.max(90, v - 470 * dt);
  c.lean = approach(c.lean, gas ? 1 : brake ? -1 : 0, dt * 8);
  if (brake && !down && !st.squealed && v0 > 150) { Sfx.play('carSqueak'); st.squealed = true; } if (!brake) st.squealed = false;
  // the deck tips: the car rolls towards the low end, less with the brakes on
  if (deck) v += st.ferry.pitch * (brake && Math.abs(v) < 8 ? 0.32 : 1) * Math.sin(c.a) * dt;
  c.v = v;
  // the nose goes where the wheel points
  const w = TRIP.turn * Math.min(1, Math.max(Math.abs(v) / TRIP.vTurn, gas || v < 0 ? 0.35 : 0)) * (v > 230 ? Math.pow(230 / v, 0.85) : 1); let wheelT = 0;
  if (c.spin > 0) c.a = tripWrap(c.a + 13 * c.spinDir * dt * Math.min(1, c.spin * 1.6));
  else if (steer.x || steer.y || steer.ang != null) {
    let d = tripWrap((steer.ang != null ? steer.ang : Math.atan2(steer.y, steer.x)) - c.a); if (Math.abs(d) > Math.PI - 0.01) d = c.lastTurn * Math.PI;
    c.a = tripWrap(c.a + clamp(d, -w * dt, w * dt)); if (Math.abs(d) > 0.02) c.lastTurn = Math.sign(d); wheelT = clamp(d, -0.55, 0.55); st.steered = true;
  }
  c.wheel = approach(c.wheel, wheelT, dt * 5);
  // the tyres hold, but not at once: at speed the tail swings out
  const dva = tripWrap(c.a - c.va), grip = (c.boost > 0 ? 5 : TRIP.grip) * (Math.abs(v) > 260 ? 0.62 : 1) * (Math.abs(v) < 60 ? 3 : 1); if (c.spin <= 0) c.va = tripWrap(c.va + dva * Math.min(1, dt * grip)); c.slip = dva;
  // turned round against a wall it rolls backwards; without this it slid on, tail first, with the gas down
  if (c.spin <= 0 && Math.cos(c.va - c.a) < -0.1) { c.va = tripWrap(c.va + Math.PI); c.v = v = -v; }
  c.x += Math.cos(c.va) * v * dt; c.y += Math.sin(c.va) * v * dt;
  if (deck) c.x += st.ferry.roll * 0.35 * dt;
  tripHold(st, dt); tripFx(st, dt, gas, brake, onRoad);
}
// keep the car between the rails, off closed barriers, on the deck
function tripHold(st, dt) {
  const c = st.car; let n = tripNear(c.x, c.y, c.i); const F = st.ferry;
  const lim = F.state === 'sail' ? TRIP.deck.w - 22 : n.hw + n.vg - 16, over = Math.abs(n.l) - lim;
  if (over > 0) {
    const sg = Math.sign(n.l), nx = -Math.sin(n.a) * sg, ny = Math.cos(n.a) * sg, into = (Math.cos(c.va) * nx + Math.sin(c.va) * ny) * c.v;
    c.x -= nx * over; c.y -= ny * over;
    if (into > 0) {
      if (into > 120) { tripDent(st, 0.8, into > 200 ? 'CRUNCH!' : null); FX.hit(c.x + nx * 18, c.y + ny * 18, { k: 0.5, dir: Math.atan2(-ny, -nx) }); }
      // slide along the rail
      const along = Math.cos(c.va) * Math.cos(n.a) + Math.sin(c.va) * Math.sin(n.a), sgA = along < 0 ? -1 : 1; c.va = tripWrap(c.va + tripWrap((sgA > 0 ? n.a : n.a + Math.PI) - c.va) * Math.min(1, dt * 14)); if (Math.abs(c.v) > 120) c.v -= Math.sign(c.v) * (150 + into) * dt;
      if (Math.abs(c.v) > 150) { st.scrape += dt; if (Math.random() < dt * 60) FX.sparks(c.x + nx * 16, c.y + ny * 16, 2, '#ffd76a', n.a + Math.PI, 0.4, 260); if (st.scrape > 0.32) { st.scrape = 0; tripDent(st, 0.4); } }
    }
    n = tripNear(c.x, c.y, n.i);
  } else st.scrape = Math.max(0, st.scrape - dt * 0.5);
  // barriers
  for (const g of st.gates) if (!g.open && n.s > g.s - 34 && n.s < g.s + 30) { const back = n.s - (g.s - 34); c.x -= Math.cos(n.a) * back; c.y -= Math.sin(n.a) * back; if (c.v > 60) { Sfx.play('bonk'); c.squash = 0.4; } c.v = Math.min(c.v, 0); n = tripNear(c.x, c.y, n.i); }
  // the first and last metre of the road
  if (n.s < 40) { if (c.v < 0) { const p = tripPos(40, c.l); c.x = p.x; c.y = p.y; c.v = 0; } else { c.x += Math.cos(n.a) * (40 - n.s); c.y += Math.sin(n.a) * (40 - n.s); } n = tripNear(c.x, c.y, n.i); } const e = TP.end - 60; if (n.s > e) { c.x -= Math.cos(n.a) * (n.s - e); c.y -= Math.sin(n.a) * (n.s - e); if (c.v > 0) c.v = 0; }
  c.i = n.i; c.s = n.s; c.l = n.l; c.ra = n.a;
  if (F.state === 'sail' && Math.abs(c.y - F.y) > TRIP.deck.h + 6 || F.state === 'wait' && c.s < tripS('ferryOut') && c.y - F.y > TRIP.deck.h + 6 && c.s > tripS('pier')) tripSplash(st); // (waiting: only over its far end)
}
function tripSplash(st) {
  const c = st.car; c.sink = 1e-6; c.v = 0; c.boost = 0; c.air = 0; G.falls++; FX.splash(c.x, c.y, 2.2, '#cdefff'); FX.ring(c.x, c.y, 90, '#e6f7ff', 5, 0.6); Sfx.play('splash'); fxShake(0.3); hitStop(0.05); rumble(0, 0.6, 0.6, 220); rumble(1, 0.6, 0.6, 220); tripWord(st, 'SPLASH!', '#c4f0ff', 26);
}
function tripBack(st) {
  const F = st.ferry; let q;
  if (F.state === 'sail') { q = tripCar(tripNear(TP.X[st.car.i], F.y, st.car.i).s); q.x = 8430; q.y = F.y - 20; q.a = q.va = Math.PI / 2; }
  else if (F.state === 'wait') q = tripCar(tripS('pier', -40), 0);
  else { q = tripCar(tripS('bridge', -560), 26); st.fuel = 1; st.bridgeTries++; }
  Object.assign(st.car, q); const n = tripNear(st.car.x, st.car.y, null); if (F.state !== 'sail') { st.car.i = n.i; } else { const m = tripNear(8430, F.y - 20, Math.round((tripS('ferryIn') + F.y - 2420) / TRIP.ds)); st.car.i = m.i; st.car.s = m.s; st.car.l = m.l; }
  FX.smoke(st.car.x, st.car.y, 10, 'rgba(255,255,255,0.8)', 12); Sfx.play('pop');
}
// the bridge's two halves: how far one reaches when it is open this much, and how high the road is u px along it
const tripLeafW = st => TRIP.leaf[0] * Math.cos(TRIP.leaf[1] * st.lift), tripLeafZ = (st, u) => Math.max(0, u) * Math.tan(TRIP.leaf[1] * st.lift);
function tripLaunch(st) {
  const c = st.car, h = Math.min(1, st.bridgeTries * 0.5); c.airZ = c.z = tripLeafZ(st, tripLeafW(st)); c.v = Math.max(c.v, 60) + (st.bridgeTries >= 2 ? 90 : 0); c.air = 1e-6; c.airV = c.v; c.airDur = 0.32 + 0.86 * c.v / 330; c.a = c.va = Math.PI; c.boost = 0;
  Sfx.play('carLaunch'); rumble(0, 0.3, 0.7, 260); rumble(1, 0.3, 0.7, 260); Cam.punch(0.06); FX.sparks(c.x + 20, c.y, 26, '#ffcf5a', 0, 0.6, 420); FX.dust(c.x, c.y + 10, 1, 8, 'rgba(255,255,255,0.7)'); if (!G.manual && !reduceMotion) G.slow = 0.42; st.jumped = true; tripWord(st, h > 0.9 ? 'Extra push!' : 'WOOOO!', C.gold, 30);
}
function tripFly(st, dt) {
  const c = st.car; c.air += dt; c.x += Math.cos(c.va) * c.v * dt; c.y += Math.sin(c.va) * c.v * dt; const u = Math.min(1, c.air / c.airDur); c.z = c.airZ * (1 - u) + 4 * 62 * (c.airV / 330) * u * (1 - u); c.lean = Math.cos(u * 3.14) * 1.4;
  const n = tripNear(c.x, c.y, c.i); c.i = n.i; c.s = n.s; c.l = n.l;
  tripTake(st);
  if (u > 0.55) G.slow = 1;
  const left = tripS('bridge', TRIP.gap) - c.s, on = left < tripLeafW(st) && u > 0.4 && c.z <= tripLeafZ(st, left);   // px to the far side; down on its half
  if (u < 1 && !on) return;
  c.air = 0; G.slow = 1;
  if (left > tripLeafW(st)) { c.z = 0; tripSplash(st); return; }
  c.squash = 1; Sfx.play('carThump'); Sfx.play('stomp'); FX.hit(c.x, c.y + 6 - c.z, { k: 1.1, col: '#ffe9b0' }); FX.dust(c.x, c.y + 12, 0, 16, 'rgba(230,230,240,0.8)'); fxShake(0.35); rumble(0, 0.8, 0.6, 220); rumble(1, 0.8, 0.6, 220); tripWord(st, 'Perfect landing!', C.gold, 24); st.landed = true; st.landZ = c.z;
}
function tripFx(st, dt, gas, brake, onRoad) {
  const c = st.car, ux = Math.cos(c.a), uy = Math.sin(c.a), sp = Math.abs(c.v), rx = c.x - ux * 24, ry = c.y - uy * 24;
  st.putT -= dt; if ((gas || sp > 20) && st.putT <= 0) { const k = Math.min(1.5, sp / TRIP.vMax); Sfx.tone(52 + 70 * k, 0.06, 'triangle', 0.016 + 0.012 * k); st.putT = 0.17 - 0.09 * Math.min(1, k); }
  st.fxT -= dt;
  if (st.fxT <= 0) {
    st.fxT = 0.045;
    if (c.boost > 0) { FX.sparks(rx, ry - 6, 3, '#ffb347', c.a + Math.PI, 0.25, 300); }
    else if (gas && sp < 120) FX.smoke(rx, ry - 5, 1, 'rgba(255,255,255,0.55)', 4);
    if (!onRoad && sp > 60) FX.dust(rx, ry + 5, -Math.sign(ux || 1), 2, st.sand > 0 || c.s > tripS('beach') ? 'rgba(250,226,170,0.8)' : 'rgba(150,190,90,0.7)');
    if (sp > 130 && (Math.abs(c.slip || 0) > 0.2 || (brake && st.brk === 'ok'))) { st.skid.push({ x: rx - uy * 11, y: ry + ux * 11, X: rx + uy * 11, Y: ry - ux * 11, t: st.t, cut: st.t - st.skidT > 0.12 }); st.skidT = st.t; if (st.skid.length > 260) st.skid.shift(); if (Math.abs(c.slip || 0) > 0.24) FX.smoke(rx, ry, 1, 'rgba(235,235,245,0.6)', 7); }
  }
  // turning hard at speed: a squeal now and then
  st.sqT -= dt; if (Math.abs(c.slip || 0) > 0.3 && sp > 200 && st.sqT <= 0) { st.sqT = 0.5; Sfx.play('carSqueak'); }
}

/* ---------- everything on the road that touches the car ---------- */
function tripTake(st) {
  const c = st.car;
  for (const q of st.snacks) if (!q.got && Math.abs(q.s - c.s) < 40 && Math.abs(q.z - c.z) < 60) {
    const p = q.p || (q.p = tripPos(q.s, q.l)); if (Math.hypot(p.x - c.x, p.y - c.y) > 33) continue; q.got = true;
    if (q.kind === 9) { st.fuel = Math.min(1, st.fuel + 0.67); FX.word('Turbo!', p.x, p.y - 30, '#ff8f5a', 18); Sfx.play('ring'); FX.sparks(p.x, p.y - 10, 12, '#ff9a4d'); continue; }
    st.got++; st.basket++; st.fuel = Math.min(1, st.fuel + 0.07); st.snackPop = 1; Pickups._c = st.t - st.snackT < 1.2 ? Math.min(8, (Pickups._c || 0) + 1) : 0; st.snackT = st.t; Sfx.play('coin'); FX.glint(p.x, p.y - 10 - q.z); FX.word('+1', p.x, p.y - 22 - q.z, C.gold, 14);
  }
}
function tripPlace(st, dt) {
  const c = st.car, F = st.ferry; tripTake(st); if (c.sink > 0) return;
  const touch = (x, y, r) => { const ux = Math.cos(c.a) * TRIP.off, uy = Math.sin(c.a) * TRIP.off; let b = null; for (const s of [1, -1]) { const dx = c.x + ux * s - x, dy = c.y + uy * s - y, d = Math.hypot(dx, dy); if (d < TRIP.r + r && (!b || d < b.d)) b = { d, nx: dx / (d || 1), ny: dy / (d || 1), push: TRIP.r + r - d }; } return b; };
  // animals: solid, soft, and offended
  for (const m of st.mobs) if (m.go && !m.done && Math.abs(m.s - c.s) < 130) for (const q of m.list) if (q.x !== undefined) { const h = touch(q.x, q.y, m.kind === 'duck' || m.kind === 'crab' ? 8 : 13); if (!h) continue; c.x += h.nx * h.push; c.y += h.ny * h.push; const into = -(Math.cos(c.va) * h.nx + Math.sin(c.va) * h.ny) * c.v; if (into > 20) { if (into > 90) { tripDent(st, 0.4, m.kind === 'duck' ? 'QUACK!' : m.kind === 'crab' ? 'SNIP!' : 'BAAA!'); q.hop = 0.6; Sfx.play(m.kind === 'duck' ? 'carQuack' : m.kind === 'crab' ? 'carClack' : 'tripBaa'); } c.v *= -0.18; m.run = Math.max(m.run, 1.2); } }
  // other cars
  for (const v of st.cars) if (v.on && !v.gone && Math.abs(v.x - c.x) < 110 && Math.abs(v.y - c.y) < 110) {
    const L = v.long ? [34, 10, -14, -38] : [14, -14], R = v.kind === 'bus' || v.kind === 'truck' ? 19 : v.kind === 'tractor' ? 18 : 15; let h = null; for (const o of L) { const k = touch(v.x + Math.cos(v.a) * o, v.y + Math.sin(v.a) * o, R); if (k && (!h || k.push > h.push)) h = k; } if (!h) continue;
    // shut in between two parked cars (it happened, for good): the one in front makes room when we lean on it
    if (v.to && v.s > v.to && v.v < 5 && v.s > c.s && st.cars.some(o => o.on && !o.gone && o.v < 5 && o.s < c.s && c.s - o.s < 90 && Math.abs(o.l - v.l) < 40) && (v.shove = (v.shove || 0) + dt) > 1.1) { v.shove = 0; v.to = Math.min(v.s + 120, tripS('bridge', -90)); v.honk = 0.8; Sfx.play('carToot'); }
    // we are on the pavement, squeezed in between a standing car and the houses: it pulls out a little until we are gone
    if (v.v < 5 && !(v.out > 0) && c.l * v.l > 0 && Math.abs(c.l) > Math.abs(v.l) + 8 && Math.abs(c.l) > tripAt(c.s).hw - 4 && (v.squeeze = (v.squeeze || 0) + dt) > 1.1) { v.squeeze = 0; v.out = 1.5; v.outL = v.l - Math.sign(v.l) * 36; v.honk = 0.8; Sfx.play('carToot'); }
    c.x += h.nx * h.push; c.y += h.ny * h.push; const rvx = Math.cos(c.va) * c.v - Math.cos(v.a) * v.v, rvy = Math.sin(c.va) * c.v - Math.sin(v.a) * v.v, into = -(rvx * h.nx + rvy * h.ny);
    if (into > 0) { if (into > 85) { const big = into > 210; tripDent(st, big ? 1 : 0.7, big ? 'CRASH!' : 'Oops!'); FX.hit(c.x - h.nx * 18, c.y - h.ny * 18, { k: big ? 1 : 0.6, dir: Math.atan2(h.ny, h.nx) }); FX.shards(c.x, c.y, 5, ['#ffd27a', '#c9ced8', '#e8513f'], 240); if (big) { c.spin = 0.75; c.spinDir = c.l > v.l ? 1 : -1; c.va = Math.atan2(h.ny, h.nx); c.v = 150; } else c.v *= 0.35; v.honk = 0.8; Sfx.play('carToot'); v.stop = 0.7; } else if (v.dir * Math.cos(c.a - v.a) > 0) c.v = Math.min(c.v, v.v + 10); }
  }
  // rocks and bales
  for (const r of st.rocks) if (r.t >= 0 && !r.gone && r.z < 26) { const h = touch(r.x, r.y, r.r); if (!h) continue; c.x += h.nx * h.push; c.y += h.ny * h.push; r.gone = true; FX.boom(r.x, r.y - 8, 0.45); FX.shards(r.x, r.y - 8, 12, ['#a58d7c', '#7d6658', '#c9b29e'], 330); Sfx.play('stomp'); st.dentCd = 0; tripDent(st, 1, 'CRASH!'); c.v *= 0.55; c.spin = 0.4; c.spinDir = c.l > 0 ? 1 : -1; }
  for (const b of st.bales) if (!b.gone && b.z < 24) { const h = touch(b.x, b.y, 15); if (!h) continue; b.gone = true; c.v *= 0.45; c.squash = 0.6; Sfx.play('tripFluff'); FX.shards(b.x, b.y - 10, 22, ['#f1cf6b', '#d9a63f', '#fbe59a'], 280); FX.leaves(b.x, b.y - 14, 12, ['#f1cf6b', '#e0b551']); tripWord(st, 'FLUFF!', '#ffe08a', 22); st.strawT = 2.4; st.fluffs++; }
  for (const k of st.knock) if (!k.hit || Math.abs(k.vx) + Math.abs(k.vy) < 30) { const h = touch(k.x, k.y, 9); if (!h) continue; const sp = Math.max(90, Math.abs(c.v)) * 1.25; k.vx = -h.nx * sp; k.vy = -h.ny * sp; k.vz = 160 + sp * 0.5; k.spin = (Math.random() < 0.5 ? -1 : 1) * (6 + Math.random() * 8); if (!k.hit) { k.hit = true; st.knocks++; c.v *= 0.94; Sfx.play('carCone'); FX.hit(k.x, k.y - 8, { k: 0.25 }); if (k.kind === 'bin') FX.shards(k.x, k.y - 14, 8, ['#8fd0ff', '#ffe08a', '#9be08a', '#ffffff'], 260); if (k.kind === 'castle') { k.gone = true; FX.dust(k.x, k.y, 0, 14, 'rgba(250,226,170,0.9)'); } } }
  // parked cars wait, stop boxes, sand, the snap, the bridge, the fire
  for (const b of st.stops) if (!b.done) {
    if (Math.abs(c.s - b.s) < b.len / 2 && Math.abs(c.v) < 14 && b.t <= 0) { b.t = 1e-6; c.v = 0; Sfx.play('ring'); if (b.key === 'order') tripWord(st, 'Two of everything!', '#fff', 20); }
    if (b.t > 0) { b.t += dt; c.v = 0; if (b.t > 1.15) { b.done = true; st.gates.find(g => g.s === b.gate).open = true; Sfx.play('open'); if (b.key === 'pickup') { st.shakes = true; st.got += 3; st.basket += 3; st.fuel = 1; tripWord(st, 'Milkshakes!', '#ffb3d1', 26); Sfx.play('carParked'); FX.leaves(c.x, c.y - 20, 12, ['#ffb3d1', '#fff0b0', '#b8f0ff']); } } }
  }
  if (st.brk === 'ok' && !st.fixed && c.s > tripS('snap', 60)) { st.brk = 'gone'; hitStop(0.12); Sfx.play('tripSnap'); fxShake(0.35); FX.shards(c.x, c.y, 14, ['#c9ced8', '#8b93a3', '#ffd76a'], 340); FX.word('SNAP!', c.x - 66, c.y - 56, '#ff7f6a', 34); rumble(1, 1, 0.6, 400); }
  st.sand = c.s > tripS('harbor', -40) && c.s < tripS('harbor', 230) && st.brk === 'gone' ? 1 : 0;
  if (st.brk === 'gone' && c.s > tripS('harbor', 205)) { st.brk = 'ok'; st.fixed = true; c.v = Math.min(c.v, 120); Sfx.play('carParked'); tripWord(st, 'Brakes fixed!', '#9be08a', 26); FX.sparks(c.x, c.y - 6, 26, '#ffe08a'); }
  if (F.state === 'wait' && Math.abs(c.y - F.y) < TRIP.deck.h - 48 && Math.abs(c.v) < 14) { F.hold += dt; if (F.hold > 0.35) { F.state = 'sail'; F.t = 0; F.y0 = F.y; Sfx.play('tripShip'); HUD.say('Rough sea! Keep the car on the deck', 3.4); } }
  const b0 = tripS('bridge'); if (!st.bell && c.s > b0 - 900) { st.bell = true; st.bridgeT = 0; HUD.chapter('The bridge is opening!', 'Turbo!'); Sfx.play('carBell'); Cam.show(5310 - 520, 3560 - 290, 1040, 580, 1.2); }
  const ramp = c.s - b0; c.z = st.landed ? (c.s < b0 + TRIP.gap ? tripLeafZ(st, b0 + TRIP.gap - c.s) : 0) : ramp > 0 ? tripLeafZ(st, ramp) : 0;
  if (!st.landed && ramp > tripLeafW(st)) tripLaunch(st);
  const P = st.park; if (Math.hypot(c.x - P.x, c.y - P.y) < 46 && Math.abs(c.v) < 13) { P.t += dt; if (P.t > 0.4) { st.parked = true; st.parkT = 0; HUD.title = null; Sfx.play('carParked'); tripWord(st, 'We made it!', C.gold, 32); for (let i = 0; i < 40; i++) confetti(c.x, c.y - 30); } } else P.t = 0;
}

/* ---------- the rest of the world ---------- */
function tripWorld(st, dt) {
  const c = st.car, near = 700;
  for (const m of st.mobs) {
    if (m.done) continue; const q = tripAt(m.s), W0 = q.hw + q.vg + 26;
    if (!m.go) { if (m.s - c.s < 330 && m.s > c.s - 60 && G.introT <= 0) { m.go = true; } for (const a of m.list) { const l = m.side * (W0 - a.u * 0.55); Object.assign(a, tripPos(m.s + a.ds, l)); a.l = l; a.f = -m.side; } continue; }
    m.run = Math.max(0, m.run - dt); m.say = Math.max(0, (m.say || 0) - dt); let left = 0; const sp = m.v * (m.run > 0 ? 3.6 : 1);
    for (const a of m.list) {
      a.hop = Math.max(0, a.hop - dt); const l0 = m.side * (W0 - Math.max(a.u, a.u * 0.55)), p = tripPos(m.s + a.ds, l0);
      // they stop short of a car that stands in their way, unless they are being honked at
      const dx = c.x - p.x, dy = c.y - p.y, dir = { x: -Math.sin(q.a) * -m.side, y: Math.cos(q.a) * -m.side }, ahead = dx * dir.x + dy * dir.y, blocked = Math.hypot(dx, dy) < 44 && ahead > 4 && c.sink <= 0;
      if (!blocked) a.u += sp * dt * (0.86 + 0.28 * Math.abs(Math.sin(st.t * 2 + a.ph))); else a.ds += (a.ds + m.s > c.s ? 1 : -1) * 40 * dt;
      Object.assign(a, { x: p.x, y: p.y, l: l0, f: -m.side, moving: !blocked }); if (a.u < W0 * 2) left++;
    }
    if (!left) m.done = true;
  }
  for (const v of st.cars) tripTraffic(st, v, dt);
  // the tractor's bales
  const tr = st.cars.find(v => v.kind === 'tractor'); if (tr.on && !tr.gone && tr.s - c.s < 420 && tr.s > c.s + 90) { st.baleT -= dt; if (st.baleT <= 0) { st.baleT = 2.3; const q = tripPos(tr.s - 92, tr.l); st.baleN++; st.bales.push({ s: tr.s - 92, l: tr.l, tl: [-22, 26, 2, 34, -30][st.baleN % 5], z: 26, vz: 60, x: q.x, y: q.y, a: 0, v: 70 }); Sfx.play('tripFluff'); FX.leaves(q.x, q.y - 24, 6, ['#f1cf6b', '#e0b551']); } }
  for (const b of st.bales) if (!b.gone) { b.vz -= 620 * dt; b.z += b.vz * dt; if (b.z < 0) { b.z = 0; b.vz = b.vz < -90 ? -b.vz * 0.45 : 0; } b.s -= b.v * dt; b.l += (b.tl - b.l) * dt * 1.2; b.a -= b.v * dt / 14; const q = tripPos(b.s, b.l); b.x = q.x; b.y = q.y; if (b.s < c.s - 420) b.gone = true; }
  // rocks
  for (const r of st.rocks) {
    if (r.gone) continue; const q = tripAt(r.s);
    if (r.t < 0) { if (st.brk === 'gone' && c.s > r.s - r.lead * (0.55 + 0.45 * Math.min(1.3, Math.abs(c.v) / 260)) && c.s < r.s) { r.t = 0; r.x = q.x + (r.s % 7 - 3) * 8; r.y = q.y - q.hw - 120; r.z = 40; r.vz = 0; r.vx = Math.cos(q.a) * 20; r.y1 = q.y; Sfx.play('tripRumble'); } continue; }
    r.t += dt; r.y += r.v * dt; r.x += r.vx * dt; r.a += r.v * dt / r.r; r.vz -= 700 * dt; r.z += r.vz * dt; if (r.z < 0) { r.z = 0; if (r.vz < -60) { FX.dust(r.x, r.y + 6, 0, 5, 'rgba(210,180,150,0.8)'); Sfx.play('carThump'); fxShake(0.08); } r.vz = 150 - Math.min(90, r.t * 40); } if (r.y > q.y + q.hw + 110) { r.gone = true; FX.dust(r.x, r.y, 0, 10, 'rgba(210,180,150,0.8)'); }
  }
  for (const k of st.knock) if (k.vx || k.vy || k.z > 0) { k.vz -= 760 * dt; k.z += k.vz * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.rot += k.spin * dt; if (k.z <= 0) { k.z = 0; if (k.vz < -80) { k.vz *= -0.4; Sfx.play('carClack'); } else k.vz = 0; const f = Math.exp(-dt * 5); k.vx *= f; k.vy *= f; k.spin *= f; if (Math.abs(k.vx) + Math.abs(k.vy) < 6) { k.vx = k.vy = 0; }
      // it comes to rest lying on its side, never on its tip
      if (k.vz === 0) { const h = Math.PI / 2, to = k.kind === 'box' ? Math.round(k.rot / h) * h : (Math.round((k.rot - h) / Math.PI) + 0.5) * Math.PI; k.rot += (to - k.rot) * (k.vx || k.vy ? Math.min(1, dt * 9) : 1); } }
    // up on the pass the rail and the tunnel's walls throw it back: beyond them there is only the cliff
    const n = tripNear(k.x, k.y, k.i); k.i = n.i; if (n.s > tripS('tunnel') && n.s < tripS('harbor', -210)) { const m = n.hw + n.vg - 13, o = Math.sign(n.l), v = (-k.vx * Math.sin(n.a) + k.vy * Math.cos(n.a)) * o; if (Math.abs(n.l) > m) { const q = tripPos(n.s, o * m); k.x = q.x; k.y = q.y; if (v > 0) { k.vx += Math.sin(n.a) * o * v * 1.35; k.vy -= Math.cos(n.a) * o * v * 1.35; } } } }
  // red and green
  for (const L of st.lights) {
    if (Math.abs(L.s - c.s) > 900) continue; L.t += dt; const was = L.red, u = L.t % 10.4; L.red = u < 4.6; L.amber = u > 9.2; if (L.red && !was) L.n = 0;
    if (L.red && (L.n || 0) < 3 && u > 0.7 + (L.n || 0) * 1.35 && !st.cars.some(o => o.cross === L && !o.gone && o.v < 60)) { L.n = (L.n || 0) + 1; const kind = ['bus', 'sedan', 'taxi'][L.n % 3], dir = L.n % 2 ? 1 : -1; st.cars.push({ kind, cross: L, dir, s: L.s, u: -430, v: 250, v0: 250, on: true, long: kind === 'bus' ? 1 : 0, l: 0, col: st.cars.length, pull: 0, x: 0, y: 0, a: 0 }); }
  }
  for (const g of st.gates) g.a = approach(g.a, g.open ? 1 : 0, dt * 2.4);
  tripFerry(st, dt);
  if (st.bell) { st.bridgeT += dt; st.lift = Math.min(1, st.bridgeT / 4); if (st.lift < 1 && Math.floor(st.bridgeT * 2) !== Math.floor((st.bridgeT - dt) * 2)) Sfx.play('carBell'); }
}
// a car that can't get past ours picks the nearer way round it
function tripAside(v, l, road) { const lim = road.hw + 10, L = [l - 46, l + 46].filter(q => Math.abs(q) <= lim).sort((a, b) => Math.abs(a - v.l) - Math.abs(b - v.l)); v.aside = 3; v.go = L.length ? L[0] : v.l0 + Math.sign(v.l0) * 20; }
function tripTraffic(st, v, dt) {
  const c = st.car; if (v.gone) return; v.honk = Math.max(0, (v.honk || 0) - dt); v.stop = Math.max(0, (v.stop || 0) - dt); if (v.shove) v.shove = Math.max(0, v.shove - dt * 0.2); if (v.squeeze) v.squeeze = Math.max(0, v.squeeze - dt * 0.2); if (v.out > 0 && Math.abs(v.s - c.s) > 90) v.out -= dt;
  if (v.cross) { // over the crossroads, never through the car
    const q = tripAt(v.cross.s), x = q.x - v.dir * 28, dx = Math.abs(c.x - x), dy = (c.y - (q.y + v.dir * v.u)) * v.dir, len = v.long ? 62 : 32;
    // it waits for our car, unless it is past its nose already; the ones behind wait in a row
    const near = dx < 46 && dy > 0 && dy < 96 && (dx < 34 || dy > len + 8) || st.cars.some(o => o !== v && o.cross === v.cross && !o.gone && o.dir === v.dir && o.u > v.u && o.u - v.u < len + (o.long ? 62 : 32) + 16 && o.v < 200); v.v = approach(v.v, near || v.stop > 0 ? 0 : v.v0, dt * 640); v.u += v.v * dt; v.x = x; v.y = q.y + v.dir * v.u; v.a = v.dir > 0 ? Math.PI / 2 : -Math.PI / 2; if (v.u > 460) v.gone = true; return;
  }
  if (!v.on) { if (Math.abs(v.s - c.s) < v.wake) v.on = true; const q = tripPos(v.s, v.l); v.x = q.x; v.y = q.y; v.a = v.dir > 0 ? q.a : tripWrap(q.a + Math.PI); if (!v.on) return; }
  if (v.dir < 0 ? v.s < c.s - 760 : v.s < c.s - 900) { v.gone = true; return; }
  v.pull = Math.max(0, v.pull - dt); const road = tripAt(v.s); let want = v.v0;
  if (v.pull > 0) want = v.v0 * 0.35;
  // brake for our car, for each other, for animals, for red lights
  const gap = (c.s - v.s) * v.dir; const face = gap > 0 && gap < 150 && Math.abs(c.l - v.l) < 34 && c.sink <= 0 && c.air <= 0; if (face) want = gap < 84 ? (Math.abs(c.l - v.l) > 30 ? 30 : 0) : want * 0.4;
  v.wait = face && v.v < 20 ? (v.wait || 0) + dt : Math.max(0, (v.wait || 0) - dt * 0.5); if (v.wait > 0.7 && !(v.aside > 0)) tripAside(v, c.l, road); v.aside = Math.max(0, (v.aside || 0) - dt); if (face && v.aside > 0 && (gap > 66 || Math.abs(c.l - v.l) > 22)) want = 34;   // nose to nose: it drives round us
  for (const o of st.cars) if (o !== v && o.on && !o.gone && !o.cross && o.dir === v.dir) { const g = (o.s - v.s) * v.dir; if (g > 0 && g < 130 && Math.abs(o.l - v.l) < 34) want = Math.min(want, g < 95 ? 0 : o.v); }
  for (const m of st.mobs) if (m.go && !m.done) { const g = (m.s - v.s) * v.dir; if (g > 0 && g < 120) want = 0; }
  for (const L of st.lights) if (L.red || L.amber) { const g = (L.s - v.s) * v.dir; if (g > 110 && g < 180) want = 0; }
  if (v.stop > 0 || (v.to && v.s > v.to)) want = 0; v.v = approach(v.v, want, dt * (want < v.v ? 330 : 120)); v.s += v.v * v.dir * dt;
  // out of our way: over to the side for a honk, and to park at the end of its trip
  const tl = v.out > 0 ? v.outL : v.to && v.s > v.to - 170 ? road.hw + (road.hw > 90 ? -16 : 16) : v.pull > 0 ? road.hw + 12 : v.aside > 0 ? v.go : v.l0, side = v.out > 0 ? 34 : v.aside > 0 ? 26 + v.v : 60; v.l += clamp(tl - v.l, -side * dt, side * dt);
  const q = tripPos(v.s, v.l); v.a = tripWrap((v.dir > 0 ? q.a : q.a + Math.PI) + clamp((tl - v.l) * 0.02, -0.3, 0.3) * v.dir); v.x = q.x; v.y = q.y;
  st.dustT -= dt; if (v.kind === 'tractor' && v.v > 30 && st.dustT <= 0) { st.dustT = 0.1; FX.smoke(v.x + Math.cos(v.a) * 26, v.y + Math.sin(v.a) * 26 - 30, 1, 'rgba(90,90,100,0.6)', 5); }
}
function tripFerry(st, dt) {
  const F = st.ferry, c = st.car; if (F.state === 'wait') { F.bob += dt; return; } if (F.state === 'done') return;
  const a = 2420 + TRIP.deck.h - 158, b = 3180 - 20; F.t += dt; const u = Math.min(1, F.t / TRIP.sail), e = u * u * (3 - 2 * u), y = F.y0 + (b - F.y0) * e, dy = y - F.y; F.y = y; if (c.sink <= 0) { c.y += dy; c.i = tripNear(c.x, c.y, c.i).i; }
  const amp = Math.min(1, F.t / 2.4) * Math.min(1, (TRIP.sail - F.t) / 1.6), wave = F.t > 7.4 && F.t < 9.4 ? Math.sin((F.t - 7.4) / 2 * 6.283) * 120 : 0; F.pitch = (Math.sin(F.t * 1.15) * 74 + wave) * amp; F.roll = Math.sin(F.t * 0.9 + 1) * 40 * amp;
  st.sprayT -= dt; if (st.sprayT <= 0) { st.sprayT = 0.07; for (const s of [-1, 1]) fxAdd({ kind: 'drop', x: 8430 + s * (TRIP.deck.w + 6), y: F.y + TRIP.deck.h - Math.random() * 60, vx: s * 60, vy: -40, life: 0.5, col: '#e6f7ff', size: 2.4, grav: 260 }); }
  // the whale: under the ferry, then right over it
  if (F.t > 4.6 && !F.whale) { F.whale = 1e-6; Sfx.play('tripWhale'); } if (F.whale) { const w0 = F.whale; F.whale += dt; if (w0 < 1.9 && F.whale >= 1.9) { for (const dx of [-40, 0, 40]) FX.splash(8430 - 360 + dx, F.y + 30, 1.7, '#dff4ff'); Sfx.play('splash'); if (!G.manual && !reduceMotion) G.slow = 0.5; } if (F.whale > 2.9 && G.slow < 1) G.slow = 1; if (w0 < 3.3 && F.whale >= 3.3) { for (const dx of [-70, -20, 30, 80]) FX.splash(8430 + 330 + dx, F.y + 40, 1.8, '#dff4ff'); fxShake(0.45); Sfx.play('splash'); Sfx.play('stomp'); for (let i = 0; i < 40; i++) fxAdd({ kind: 'drop', x: 8430 + (Math.random() - 0.5) * 260, y: F.y - 260 + Math.random() * 160, vx: -60, vy: 220 + Math.random() * 160, life: 0.8, col: '#dff4ff', size: 3, grav: 500 }); tripWord(st, 'A WHALE!', '#c4f0ff', 34); } }
  // gulls come for the snacks
  F.gullT -= dt; if (F.gullT <= 0 && F.t < TRIP.sail - 3) { F.gullT = 2.7; st.gulls.push({ t: 1e-6, a: Math.random() * 6.28, x: c.x, y: c.y, z: 200, off: 0 }); Sfx.play('tripGull'); }
  if (F.t >= TRIP.sail) { F.state = 'done'; F.pitch = F.roll = 0; Sfx.play('tripShip'); HUD.say('Land! Off you go', 2.4); FX.dust(8430, F.y + TRIP.deck.h, 0, 8, 'rgba(255,255,255,0.8)'); }
  for (const g of st.gulls) if (g.t > 0) { g.t += dt; if (g.off) { g.off += dt; g.z += 190 * dt; g.x += Math.cos(g.a) * 180 * dt; g.y += Math.sin(g.a) * 90 * dt; if (g.off > 2) g.t = -1; } else { const u = Math.min(1, g.t / 2.1); g.x = c.x + Math.cos(g.a + g.t * 1.6) * (1 - u) * 190; g.y = c.y + Math.sin(g.a + g.t * 1.6) * (1 - u) * 120; g.z = 26 + (1 - u) * 130; if (u >= 1) { g.off = 1; if (st.basket > 0) { st.basket--; st.got--; g.loot = 1; tripWord(st, 'Hey! My snack!', '#ff9a8a', 20); Sfx.play('bonk'); st.stolen++; } } } }
}

/* ---------- the camera ---------- */
function tripCam(st, dt) {
  const c = st.car, F = st.ferry, sp = Math.abs(c.v), t = st.camAt || (st.camAt = { x: c.x, y: c.y, z: 1.3 }), ahead = tripAt(c.s + 60 + sp * 0.55); let x = c.x + (ahead.x - c.x) * 0.62, y = c.y + (ahead.y - c.y) * 0.62, z = 1.36 - 0.34 * clamp(sp / 340, 0, 1);
  if (F.state === 'sail') { x = 8430; y = F.y + 6; z = F.whale && F.whale < 4 ? 0.92 : 1.12; } if (c.air > 0) z = 0.92; if (st.parked) { x = st.park.x + 40; y = st.park.y - 30; z = 1.55; } if (st.stops.some(b => b.t > 0 && !b.done)) z = 1.5;
  const k = r => Math.min(1, dt * r); t.x += (x - t.x) * k(4.2); t.y += (y - t.y) * k(4.2); t.z += (z - t.z) * k(z < t.z ? 2.6 : 1.4);
  if (Cam.shot) return; Cam.cx = t.x; Cam.cy = t.y; Cam._z = t.z; Cam.place();
}

MODES.car = {
  medals: { bronze: 'Park by the camp fire', goals: [{ key: 'time', gold: 215, silver: 340 }, { key: 'snacks', gold: 36, silver: 20, more: true, word: 'snack' }, { key: 'dents', gold: 5, silver: 14, word: 'dent' }] },
  medalValues() { return { snacks: G.mst.got, dents: G.mst.dents }; },
  setup(st, L) {
    tripBuild(st); const w = tripPos(tripS('camp', 60), 0);
    Object.assign(st, { t: 0, car: tripCar(70, 8), fuel: 0.34, got: 0, basket: 0, dents: 0, honks: 0, turbos: 0, knocks: 0, fluffs: 0, stolen: 0, honkT: 0, dentCd: 0, snackPop: 0, snackT: -9, putT: 0, fxT: 0, sqT: 0, scrape: 0, skid: [], skidT: 0, dustT: 0, sprayT: 0, baleT: 0.6, baleN: 0, strawT: 0, emptyT: 0,
      brk: 'ok', fixed: false, sand: 0, pumpT: 0, part: -1, park: { x: w.x, y: w.y, t: 0 }, parked: false, bell: false, lift: 0, bridgeT: 0, bridgeTries: 0, ferry: { state: 'wait', x: 8430, y: 2420, t: 0, hold: 0, bob: 0, pitch: 0, roll: 0, gullT: 1.6, whale: 0 } });
    for (const b of st.stops) st.gates.push({ s: b.gate, open: false, a: 0 });
    st.total = st.snacks.filter(q => q.kind !== 9).length + 3;
    for (const p of G.players) Object.assign(p, { alive: false, respawnT: Infinity, vx: 0, vy: 0, x: st.car.x, y: st.car.y }); G.spawnPts = [];
    st.camAt = null; if (typeof tripScenery === 'function') tripScenery(st);
  },
  opening(st) { tripCam(st, 1); },
  step(dt) {
    const st = G.mst; tripStep(st, dt); if (G.mode !== 'play') return; st.pumpT = Math.max(0, st.pumpT - dt); st.strawT = Math.max(0, st.strawT - dt); st.emptyT = Math.max(0, st.emptyT - dt);
    TRIP.parts.forEach(([tag, name, sub], i) => { if (i > st.part && st.car.s > tripS(tag) - 1) { st.part = i; if (i || G.introT <= 0 || true) HUD.chapter(name, i ? sub : cpuSolo() ? 'You ' + (cpuOn(0) ? 'have the pedals' : 'steer') : sub); } });
    for (const p of G.players) { p.x = st.car.x - 11; p.y = st.car.y - 26; } tripCam(st, dt);
  },
  stats() { const s = G.mst; return s.total ? [['Snacks', s.got + ' of ' + s.total], ['Dents', s.dents], ['Honks', s.honks], ['Things knocked over', s.knocks]] : []; },
  backdrop() { return tripBackdrop(); }, back() { tripGround(G.mst); }, draw() { tripDraw(G.mst); }, drawTop() { tripTop(G.mst); }, hud() { tripHud(G.mst); },
};
Object.assign(Sfx.extra, {
  carHonk() { this.tone(415, 0.16, 'square', 0.045); this.tone(523, 0.16, 'square', 0.035); },
  carSqueak() { this.tone(1500, 0.2, 'triangle', 0.018, 1000); this.noise(0.2, { f: 2600, to: 1400, vol: 0.03 }); },
  carThud() { this.tone(150, 0.12, 'triangle', 0.08, 80); this.noise(0.14, { f: 900, to: 200, vol: 0.12 }); },
  carCone() { this.tone(760, 0.05, 'square', 0.035, 520); this.tone(380, 0.08, 'triangle', 0.04, 260, 0.02); },
  carQuack() { this.tone(600, 0.06, 'sawtooth', 0.035, 420); this.tone(560, 0.07, 'sawtooth', 0.03, 380, 0.09); },
  carLaunch() { this.tone(240, 0.4, 'sine', 0.07, 720); this.noise(0.5, { f: 400, to: 1800, vol: 0.08 }); },
  carThump() { this.tone(120, 0.14, 'triangle', 0.09, 70); this.noise(0.1, { f: 300, to: 120, vol: 0.1 }); },
  carZoom() { this.tone(330, 0.35, 'sawtooth', 0.03, 1100); this.noise(0.6, { f: 500, to: 2400, vol: 0.1 }); },
  carToot() { [0, 0.24].forEach(d => { this.tone(587, 0.16, 'square', 0.03, null, d); this.tone(740, 0.16, 'square', 0.025, null, d); }); },
  carClack() { this.tone(1300, 0.025, 'square', 0.012); },
  carBell() { this.tone(1568, 0.07, 'triangle', 0.035); this.tone(2093, 0.05, 'triangle', 0.02, null, 0.01); },
  carParked() { [659, 784, 988, 1319].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.06, null, i * 0.07)); },
  tripBaa() { for (let i = 0; i < 4; i++) this.tone(340 + (i & 1) * 30, 0.07, 'sawtooth', 0.03, 320, i * 0.06); },
  tripGull() { this.tone(1250, 0.12, 'sawtooth', 0.02, 900); this.tone(1350, 0.16, 'sawtooth', 0.02, 850, 0.15); },
  tripFluff() { this.noise(0.22, { f: 1400, to: 400, vol: 0.09 }); },
  tripPump() { this.tone(980, 0.12, 'sawtooth', 0.02, 620); this.noise(0.12, { f: 3200, to: 1800, vol: 0.07 }); },
  tripSnap() { this.noise(0.1, { f: 4000, to: 900, vol: 0.2 }); this.tone(1400, 0.3, 'square', 0.05, 180); },
  tripRumble() { this.noise(0.7, { f: 220, to: 90, vol: 0.14 }); },
  tripShip() { this.tone(116, 0.9, 'sawtooth', 0.05, 112); this.tone(174, 0.9, 'sawtooth', 0.03, 170); },
  tripWhale() { this.tone(180, 1.2, 'sine', 0.08, 420); this.tone(260, 1.4, 'sine', 0.05, 140, 0.5); },
  tripBang() { this.noise(0.5, { f: 1200, to: 160, vol: 0.13 }); this.tone(210, 0.3, 'triangle', 0.05, 70); this.noise(0.7, { f: 5200, to: 2600, vol: 0.025, delay: 0.16 }); },
  tripCough() { this.noise(0.08, { f: 500, to: 200, vol: 0.08 }); this.noise(0.08, { f: 400, to: 160, vol: 0.07, delay: 0.1 }); },
});
