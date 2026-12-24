/* Pip & Bo - Level 3-4 Portal Park: six holes in six worlds, joined by doors. Bo is the doorman and swings; Pip is a glass
   marble. Every door has a mint and a rose way out, and Bo's button turns all of them from one colour to the other while
   Pip is on the way. Pip's own move turns gravity over for a moment (hold: fall upwards).
   Sky garden, coral reef, aurora ice, the canyon with the Well (round and round, faster and faster, until Bo switches),
   a town that hangs upside down, and the stars, where one shot goes through all the worlds again to the golden door.
   The golf itself is js/levels/world3/links.js. How it looks: portal-park-view.js. */
'use strict';

const DP_H = 1620, DP_O = [0, 3150, 6700, 10450, 14350, 18350], DP_W = 21200;   // where each world starts, along the course
const dpZone = x => { let i = 5; while (i && x < DP_O[i]) i--; return i; };
const DP_FJORD = [DP_O[2] + 1800, DP_O[2] + 2670, 1330];
const dpSea = (x, t) => (x > DP_FJORD[0] && x < DP_FJORD[1] ? DP_FJORD[2] + Math.sin(x / 70 + t * 1.2) * 1.6 : 1e6);
Object.assign(LK_SURF, { street: { roll: 170, e: 0.34, grip: 0.12 }, pane: { roll: 120, e: 0.4, grip: 0.06 }, coral: { roll: 420, e: 0.34, grip: 0.2 }, ice: { roll: 55, e: 0.3, grip: 0.02 }, snow: { roll: 620, e: 0.16, grip: 0.3 }, moon: { roll: 330, e: 0.5, grip: 0.16 } });

/* ---------- doors ---------- */
// where the last shot flies through the worlds again: from the door's way out to the next ring, and which colour goes on
const DP_COL = ['#3fe0b0', '#ff7aa8'], DP_NAMES = ['mint', 'rose'];
const DP_LEGS = [[1, 1500, 2150, 560, 1], [2, 1880, 2530, 500, 0], [3, 1650, 2300, 470, 0], [4, 1600, 2250, 880, 1]].map(([z, x0, x1, y, right], i) => ({ i, z, x0: x0 + DP_O[z], x1: x1 + DP_O[z], y, right }));
const DP_END = { x: DP_O[5] + 2350, y: 440, a: Math.PI / 2, v: 150, fin: 1, z: 5 }, DP_BAIL = { x: DP_O[5] + 1400, y: 1075, a: -1.35, max: 430, z: 5 };
const dpLeg = i => ({ x: DP_LEGS[i].x0, y: DP_LEGS[i].y, a: 0, v: 640, leg: i + 1, z: DP_LEGS[i].z });
// a door: middle, the way it faces (a), half its height; to: the way out when the doors are mint, and when they are rose
const DP_DOORS = [
  { z: 0, x: 960, y: 1104, a: Math.PI, h: 62, both: 1, kind: 'ring', to: [{ x: 1500, y: 800, a: -0.24 }, { x: 1345, y: 1180, a: -1.3 }] },
  { z: 1, x: 1226, y: 1186, a: Math.PI, h: 60, kind: 'clam', to: [{ x: 1396, y: 640, a: 0.05 }, { x: 1396, y: 1150, a: -0.55 }] },
  { z: 2, x: 1636, y: 1216, a: Math.PI, h: 64, min: 780, kind: 'ice', to: [{ x: 1816, y: 1130, a: -0.74 }, { x: 1730, y: 590, a: -1.18 }] },
  { z: 3, x: 1190, y: 1424, a: -Math.PI / 2, h: 78, kind: 'pit', auto: 7, to: [{ x: 1190, y: 936, a: Math.PI / 2, loop: 1 }, { x: 1500, y: 800, a: -0.6 }] },
  { z: 4, x: 1264, y: 1186, a: Math.PI, h: 60, kind: 'gatehouse', to: [{ x: 1420, y: 720, a: -0.6 }, { x: 1400, y: 1120, a: -0.6 }] },
  { z: 5, x: 1110, y: 1010, a: Math.PI, h: 70, both: 1, kind: 'star', to: [dpLeg(0), dpLeg(0)] },
  ...DP_LEGS.map(L => ({ z: L.z, x: L.x1 - DP_O[L.z], y: L.y, a: Math.PI, h: 84, kind: 'ring', leg: L.i + 1, to: L.right ? [DP_BAIL, L.i < 3 ? dpLeg(L.i + 1) : DP_END] : [L.i < 3 ? dpLeg(L.i + 1) : DP_END, DP_BAIL] })),
].map((d, i) => { d.i = i; d.x += DP_O[d.z]; d.to.forEach(o => { if (o.z === undefined) { o.z = d.z; o.x += DP_O[d.z]; } }); d.nx = Math.cos(d.a); d.ny = Math.sin(d.a); return d; });
const DP_WELL = { x: DP_O[3] + 1190, r: 82, y0: 936, y1: 1424 };
const DP_UP = { x0: DP_O[4] + 1330, x1: DP_O[4] + 2900, y: 900, roof: 430 };       // where things fall upwards
const dpUp = b => b.x > DP_UP.x0 && b.x < DP_UP.x1 && b.y < DP_UP.y;
// glass bridges over the gaps of the hanging street: there only while the doors have their colour
const DP_PANES = [[1690, 1930, 0], [2250, 2500, 1]].map(([a, b, c], i) => ({ i, x0: a + DP_O[4], x1: b + DP_O[4], c }));
// the carts drive from world to world through these arches: [out of, into]
const DP_GATES = [[2600, 0, 1, 450], [3030, 1, 2, 440], [3270, 2, 3, 440], [3400, 3, 4, 450], [3520, 4, 5, 440]].map(([x, a, b, y]) => [x + DP_O[a], y + DP_O[b]]);
// jellyfish: soft lamps that throw the ball up
const DP_JELLY = [[1760, 1010, 40, 0], [2010, 860, 46, 1.6], [2330, 1000, 42, 3.1]].map(([x, y, r, p], i) => ({ i, x: x + DP_O[1], y, r, p }));
const dpJelly = (q, t) => q.y + Math.sin(t * 1.1 + q.p) * 34;

function dpPass(w, b, d, ev, s, vn, vt) {
  const col = d.auto && b.loops >= d.auto ? 1 : w.v[0], o = d.to[col], c = Math.cos(o.a), n = Math.sin(o.a), x = b.x, y = b.y; let v = Math.abs(vn);
  v = o.v || clamp(v, d.min || 300, o.max || 1900); if (o.v) { s = vt = 0; } else if (!o.loop) { s *= 0.4; vt *= 0.35; }
  b.x = o.x + c * 16 + n * s; b.y = o.y + n * 16 - c * s; b.vx = c * v + n * vt; b.vy = n * v - c * vt; b.pc = 0.16; b.fl = 1; b.fuel = Math.max(b.fuel, 1); b.top = 0; b.ground = false; b.dir = b.vx < 0 ? -1 : 1; b.skips = 0; b.rest = 0;
  b.loops = o.loop ? (b.loops || 0) + 1 : 0; b.leg = o.leg || 0; b.fin = o.fin || 0; if (ev) dpThrough(b, d, o, col, x, y);
}
const dpBins = [];
{
  const put = (a, z, f) => { for (let i = Math.floor(a / 120); i <= z / 120; i++) (dpBins[i] = dpBins[i] || []).push(f); };
  for (const d of DP_DOORS) { const r = Math.abs(d.ny) * d.h + 30; put(d.x - r, d.x + r, (w, b, ev) => { // through a door
    if (b.pc > 0 || d.leg && b.leg !== d.leg || d.kind === 'star' && w.hole < 5) return; // (the doors of the last shot are only there for the last shot)
    const dx = b.x - d.x, dy = b.y - d.y, n = dx * d.nx + dy * d.ny, s = -dx * d.ny + dy * d.nx; if (n > 9 || n < -15 || Math.abs(s) > d.h) return;
    const vn = b.vx * d.nx + b.vy * d.ny; if (vn < -4 || d.both && vn > 4) dpPass(w, b, d, ev, s, vn, -b.vx * d.ny + b.vy * d.nx);
  }); }
  for (const q of DP_PANES) put(q.x0, q.x1, (w, b, ev) => { if (w.v[0] === q.c && b.y > DP_UP.roof - 6) lkCap(b, q.x0, DP_UP.roof, q.x1, DP_UP.roof, 0, LK_SURF.pane, 'pane', ev); });
  for (const q of DP_JELLY) put(q.x - q.r - 14, q.x + q.r + 14, (w, b, ev) => { // it gives, then it throws
    const y = dpJelly(q, w.t), dx = b.x - q.x, dy = b.y - y, D = Math.hypot(dx, dy) || 1; if (D > q.r + LK.r || dy > 12) return; const nx = dx / D * 0.5, ny = -Math.sqrt(1 - nx * nx); if (b.vx * nx + b.vy * ny > 60) return;
    b.y = Math.min(b.y, y - Math.sqrt(Math.max(0, (q.r + LK.r) ** 2 - dx * dx)) - 1); b.vy = -470; b.vx = b.vx * 0.9 + nx * 220; b.jel = q.i; if (ev) ev.bounce(b, nx, ny, 420, 'jelly');
  });
}
// which colour the doors should have for what comes next (for the computer). mode 0: the best way on, 1: the other door
function dpWant(b, w, H, mode) {
  if (b.leg) return DP_LEGS[b.leg - 1].right;
  if (H.i === 3) return b.x > DP_WELL.x + DP_WELL.r + 20 ? undefined : (b.loops || 0) >= [2, 1, 3][mode] ? 1 : 0;
  if (H.i === 4 && dpUp(b)) { const q = DP_PANES.find(q => b.x < q.x1 - 4); return q ? q.c : undefined; }
  if (mode === 2 || H.i > 4 || b.x > DP_DOORS[H.i].x + 30) return undefined; return mode ? 1 : 0;
}

linksCourse('Portal Park', {
  golfer: 1, w: DP_W, h: DP_H, sea: dpSea, cart: 'bell', suit: 'marble', spinFrom: 9, golferSays: 'Mind the doors!',
  mach: { word: 'switch the doors' }, trick: { word: 'fall up' },
  build(C) {
    const at = i => { C.dx = DP_O[i]; };
    // 1: islands in the sky
    C.land({ mat: 'sky', pts: [[36, 1216], [130, 1244], [230, 1250], [500, 1250], [660, 1244], [764, 1232]], under: [[36, 1262], [160, 1380], [330, 1470], [470, 1440], [640, 1340], [764, 1262]], surf: [[195, 340, 'tee'], [560, 680, 'rough']] });
    C.land({ mat: 'sky', pts: [[1272, 1236], [1330, 1228], [1420, 1236]], under: [[1272, 1254], [1345, 1340], [1420, 1258]] });
    C.land({ mat: 'sky', pts: [[1462, 920], [1540, 902], [1700, 896], [1900, 878], [2080, 900], [2200, 926], [2560, 926], [2680, 914], [2790, 926]], under: [[1462, 948], [1600, 1080], [1800, 1160], [2000, 1130], [2250, 1220], [2450, 1190], [2640, 1040], [2790, 950]], surf: [[1500, 1640, 'rough'], [1960, 2060, 'rough'], [2210, 2530, 'green']] });
    C.hole({ name: 'The First Door', sub: 'In here, out there', par: 3, tee: 265, cup: 2400, y: 1250, cy: 926, drop: [1346] });
    C.stars(420, 1090, 800, 1040, 4, 40); C.stars(1590, 750, 2050, 790, 6, 40); C.stars(1370, 1080, 1470, 850, 4, 30); C.stars(2180, 850, 2330, 880, 3, 20);
    // 2: the bottom of the sea, a wall of coral across it, a wreck behind
    at(1);
    C.land({ mat: 'reef', pts: [[-20, 1180], [200, 1216], [400, 1246], [600, 1250], [1000, 1250], [1240, 1252], [1500, 1256], [1700, 1270], [2100, 1262], [2380, 1244], [2800, 1244], [3000, 1238], [3560, 1200]], surf: [[640, 790, 'tee'], [900, 1000, 'rough'], [1420, 1560, 'sand'], [2040, 2160, 'rough'], [2470, 2790, 'green']] });
    C.land({ mat: 'coral', side: 'coral', base: 'coral', bot: 1262, pts: [[1230, -160], [1390, -160]], rough: 9 });
    C.land({ mat: 'wreck', side: 'wood', base: 'wood', pts: [[1690, 1112], [1760, 1104], [1980, 1112], [2060, 1096]], bot: 1280, rough: 0 });
    C.wind({ x0: 2150, x1: 2250, y0: 560, y1: 1270, ay: -640, low: true, k: 'bubbles' }); C.wind({ x0: 1400, x1: 2300, y0: 480, y1: 700, ax: 240, k: 'stream' });
    C.hole({ name: 'The Deep Blue', sub: 'Everything is light down here', par: 3, tee: 710, cup: 2640, y: 1250, cy: 1244, drop: [1900] });
    C.stars(820, 1150, 1130, 1170, 4, 60); C.stars(1500, 610, 2100, 640, 7, -30); C.stars(1500, 1040, 1700, 960, 3, 30); C.stars(2200, 1120, 2200, 760, 5); C.stars(2330, 900, 2560, 1130, 4, 30);
    // 3: down the ice, through the glacier and over the fjord
    at(2);
    C.land({ mat: 'snow', side: 'ice', pts: [[-20, 860], [200, 890], [420, 900], [700, 900], [780, 910], [900, 960], [1040, 1060], [1180, 1170], [1310, 1244], [1430, 1272], [1660, 1276]], surf: [[540, 670, 'tee'], [770, 1660, 'ice']] });
    C.land({ mat: 'glacier', side: 'ice', base: 'ice', pts: [[1640, 604], [1690, 596], [1760, 596], [1810, 606]], rough: 12 });
    C.land({ mat: 'glacier', side: 'ice', base: 'snow', pts: [[2060, 1318], [2120, 1312], [2210, 1318]], under: [[2060, 1330], [2130, 1400], [2210, 1330]] }); C.land({ mat: 'glacier', side: 'ice', base: 'snow', pts: [[2400, 1318], [2460, 1312], [2540, 1318]], under: [[2400, 1330], [2470, 1410], [2540, 1330]] });
    C.land({ mat: 'snow', side: 'ice', pts: [[2660, 1016], [2740, 1002], [2860, 1000], [3130, 1000], [3280, 996], [3480, 960], [3760, 900]], surf: [[2660, 2780, 'snow'], [2830, 3110, 'green'], [3140, 3200, 'snow']] });
    C.hole({ name: 'The Long Slide', sub: 'Fast in, fast out', par: 3, tee: 605, cup: 2990, y: 900, cy: 1000, drop: [1500, 2130] });
    C.stars(790, 830, 1240, 1130, 6, -10); C.stars(1330, 1220, 1540, 1240, 3); C.stars(1920, 980, 2520, 860, 7, 70); C.stars(1790, 420, 1960, 150, 4, 30); C.stars(2700, 900, 2850, 930, 3, 20);
    // 4: the Well, and the leap over the canyon
    at(3);
    C.land({ mat: 'canyon', pts: [[-20, 1170], [200, 1220], [400, 1248], [560, 1250], [900, 1250], [1108, 1246]], surf: [[535, 670, 'tee'], [820, 940, 'rough']] }); C.land({ mat: 'canyon', pts: [[1090, 1452], [1290, 1452]], base: 'rock' });
    C.land({ mat: 'canyon', pts: [[1272, 868], [1330, 860], [1440, 860], [1480, 872]], base: 'rock' }); C.wall([[1108, 936], [1120, 910], [1272, 900]], 'rock', 10);
    C.land({ mat: 'canyon', pts: [[1930, 1020], [2000, 1010], [2200, 1010], [2270, 1022]], surf: [[1960, 2240, 'sand']] });
    C.land({ mat: 'canyon', pts: [[2720, 1026], [2800, 1010], [2900, 1004], [3300, 1004], [3480, 1000]], surf: [[2720, 2830, 'rough'], [2900, 3230, 'green']] }); C.land({ mat: 'canyon', pts: [[3480, 700], [3560, 690], [3920, 680]], base: 'rock' });
    C.hole({ name: 'The Well', sub: 'Round and round, then switch!', par: 3, tee: 600, cup: 3080, y: 1250, cy: 1004, drop: [2100] });
    C.stars(760, 1130, 1050, 1070, 4, 60); C.stars(1190, 1000, 1190, 1360, 5); C.stars(1640, 610, 2160, 600, 7, 60); C.stars(2340, 560, 2860, 800, 7, 20);
    // 5: the town that hangs over the town
    at(4);
    C.land({ mat: 'town', pts: [[-20, 1250], [600, 1250], [1270, 1250], [1700, 1250], [3000, 1250], [3560, 1250], [4020, 1250]], surf: [[565, 700, 'tee'], [3080, 3460, 'green']] });
    C.land({ mat: 'tower', side: 'stone', base: 'stone', bot: 1256, rough: 0, pts: [[1270, 640], [1386, 640]] }); C.land({ mat: 'tower', side: 'stone', base: 'stone', bot: 1256, rough: 0, pts: [[1840, 1130], [2020, 1130]] }); C.land({ mat: 'tower', side: 'stone', base: 'stone', bot: 1256, rough: 0, pts: [[2440, 1160], [2600, 1160]] });
    for (const [a, b] of [[1340, 1690], [1930, 2250], [2500, 2830]]) C.wall([[a, 300], [a, DP_UP.roof], [b, DP_UP.roof], [b, 300]], 'street', 0);
    C.hole({ name: 'Topsy Town', sub: 'Fall up, roll on', par: 3, tee: 630, cup: 3280, y: 1250, drop: [1600, 2300] });
    C.stars(800, 1120, 1150, 1130, 4, 60); C.stars(1500, 480, 1660, 470, 3); C.stars(1720, 478, 1900, 478, 4, -30); C.stars(1980, 470, 2200, 470, 4); C.stars(2280, 478, 2470, 478, 4, -30); C.stars(2560, 470, 2780, 470, 4); C.stars(2960, 640, 3160, 1040, 4, 30);
    // 6: the stars, and through every world again
    at(5);
    C.land({ mat: 'moon', base: 'moon', pts: [[60, 1230], [160, 1246], [400, 1250], [720, 1250], [820, 1240]], under: [[60, 1264], [240, 1400], [430, 1470], [640, 1400], [820, 1262]], surf: [[545, 690, 'tee']] });
    C.land({ mat: 'moon', base: 'moon', pts: [[1240, 1158], [1320, 1150], [1500, 1150], [1590, 1160]], under: [[1240, 1176], [1400, 1290], [1590, 1180]] });
    C.land({ mat: 'moon', base: 'moon', pts: [[1890, 1176], [1960, 1164], [2060, 1160], [2560, 1160], [2660, 1146], [2740, 1092], [2790, 1046], [2830, 1052]], under: [[1890, 1196], [2100, 1370], [2360, 1450], [2600, 1370], [2760, 1230], [2830, 1090]], surf: [[2130, 2560, 'green']] });
    C.hole({ name: 'The Star Door', sub: 'Through every world again', par: 3, tee: 612, cup: 2350, y: 1250, cy: 1160, drop: [1420] });
    C.stars(760, 1090, 1010, 1020, 3, 30); C.stars(2350, 520, 2350, 1060, 6);
    for (const L of DP_LEGS) { C.dx = 0; for (let i = 0; i < 6; i++) C.star(L.x0 + 90 + i * 84, L.y + (L.i & 1 ? -1 : 1) * 44 * Math.sin(i * 1.05)); } C.dx = 0;
    // the way from flag to flag: along the ground to the arch, and out of the next one
    DP_GATES.forEach(([x0, x1], i) => { const H = C.holes[i], N = C.holes[i + 1], R = H.ride = [], go = (a, b, y, cut) => { for (let x = a; x <= b; x += 24) { const q = C.topAt(x, y - 90); y = isFinite(q) ? q : y; R.push(cut && x === a ? [x, y, 1] : [x, y]); } return y; }; H.end = x0 + 60; N.start = DP_O[i + 1]; go(lkParked(H), x0, H.cy); go(x1, N.tee - 40, C.topAt(x1), true); });
    C.bodies.push({ near: (w, b) => !!dpBins[Math.floor(b.x / 120)], touch(C, w, b, dt, ev) { const x = b.x; for (const f of dpBins[Math.floor(x / 120)]) { f(w, b, ev); if (Math.abs(b.x - x) > 90 || b.pc > 0.15) return; } } });
  },
  // v: the colour of the doors (0 mint, 1 rose), presses counted so far
  start() { return { v: [0, 0] }; },
  world(C, w) { if (w.taps !== w.v[1]) { w.v[1] = w.taps; w.v[0] = 1 - w.v[0]; } },
  air(C, w, b, dt, c, ev) {
    if (b.fl === undefined) b.fl = 1; b.pc = Math.max(0, (b.pc || 0) - dt); b.up = 1; b.flip = 0;
    if (b.fin) { b.fly = 2; b.vx += ((C.holes[5].cup - b.x) * 9 - b.vx * 5) * dt; b.vy = Math.min(b.vy, 330); return 0.35; }        // floating down to the last cup
    if (b.leg) { // from ring to ring: Pip leans up and down, the last bit goes by itself
      const L = DP_LEGS[b.leg - 1], near = b.x > L.x1 - 150; b.fly = 2; b.fuel = 1; b.vx += (640 - b.vx) * 5 * dt; b.vy += ((L.y - b.y) * (near ? 40 : 5) - b.vy * (near ? 9 : 2.6)) * dt; return 0;
    }
    const z = dpZone(b.x), up = z === 4 && dpUp(b); let g = up ? -1 : 1;
    if (z === 1) { g = 0.4; const k = 1 - 0.42 * dt; b.vx *= k; b.vy *= 1 - 0.8 * dt; }
    if (c.trick && b.fl > 0 && b.fly > 0.1) { b.flip = 1; b.fl = Math.max(0, b.fl - dt / 0.95); g *= -0.95; } else if (b.ground && b.vx * b.vx + b.vy * b.vy > 8000) b.fl = Math.min(1, b.fl + dt * 3); // (a marble that lies still can't hop for ever)
    if (g < 0) b.up = -1;
    if (up) { b.fly = Math.min(b.fly, 9); b.rest = 0; if (b.vx < 330) b.vx += 420 * dt; if (b.y < 210) return 'out'; }
    if (z === 3 && Math.abs(b.x - DP_WELL.x) < DP_WELL.r && b.y > DP_WELL.y0) { if (b.loops) { b.fly = Math.min(b.fly, 6); b.vx += ((DP_WELL.x - b.x) * 30 - b.vx * 8) * dt; } b.rest = 0; }
    return g;
  },
  // how the computer works the doors. 0: the way on, 1: the other door (or fewer rounds in the Well), 2: hands off (or more)
  modes: [0, 1, 2], tricks: [{ trick: true }, { trick: true, mode: 1 }],
  auto(c, b, w, H, mode) {
    const k = dpWant(b, w, H, mode); if (k !== undefined && k !== w.v[0]) c.mach = !w.was;
    if (H.i === 4 && dpUp(b)) { const q = DP_PANES.find(q => b.x < q.x1); if (q && w.v[0] !== q.c && b.x > q.x0 - 70) c.trick = b.y < DP_UP.roof + 150; }
  },
  value(H, x, y) { // how much is left from here, in hits
    if (H.i === 5) return x < DP_O[5] + 1000 ? 2.6 : x < DP_O[5] + 1700 ? 1.9 : undefined; const d = DP_DOORS[H.i]; if (x < d.x + 60) return 2.6 - (x - H.tee) / 5000;
    if (H.i === 0 && x < 1440) return 2.1; if (H.i === 3) return 1.1 + Math.min(1.4, Math.abs(H.cup - x) / 1000); if (H.i === 4) return 1.05 + Math.min(1.3, Math.abs(H.cup - x) / 1300);
  },
  cam(st, x, y, z) {
    const b = st.b; if (b.leg) return [b.x + 170, DP_LEGS[b.leg - 1].y + 20, 1.02, 7]; if (b.fin) return [b.x, b.y + 60, 1.1, 4];
    if (st.hole === 3 && b.loops) { const k = Math.min(1, b.loops / 4); return [DP_WELL.x + 60, 1170, 0.98 + 0.12 * k, 5]; } if (dpUp(b)) return [b.x + 110, b.y + 170, 0.92, 4];
    const gy = st.C.topAt(b.x, b.y - 20); if (isFinite(gy)) y -= 80 * clamp(1 - (gy - b.y - 20) / 280, 0, 1) / z;      // low down: more of the world, less of the ground
    if (st.hole === 3 && b.x > DP_WELL.x + 200) return [x + 60, y, 0.74, 5]; if (st.hole === 2) return [x + 40, y, Math.min(z, 0.9), 6]; return [x, y, st.hole === 1 ? Math.min(z, 1) : z, st.hole === 1 ? 4 : 6];
  },
  setup(st) { if (typeof dpScenery !== 'undefined') dpScenery(st.C); },
  live(st, dt) { if (typeof dpLive !== 'undefined') dpLive(st, dt); },
  onDoor(st, x, y) { st.dpOut = null; dpCut(st, x, y - 40, 0); Sfx.play('dpDoor', 1); },
  onBounce(st, b, nx, ny, v, name) { if (name === 'jelly') { if (!st.dpJel) st.dpJel = {}; st.dpJel[b.jel] = st.t; FX.ring(b.x, b.y + 10, 60, '#ffe0f0', 5, 0.4); FX.bubbles(b.x, b.y, 8); } },
  hud(st, at) {
    if (typeof dpHudTop !== 'undefined') dpHudTop(st); if (st.phase !== 'fly') return; const b = st.b, g = 1, big = { at: [b.x, b.y - Cam.view().y < 150 ? b.y + 96 : b.y - 64] };
    if (b.leg) { const L = DP_LEGS[b.leg - 1]; if (st.w.v[0] !== L.right) HUD.prompt(g, 'act', 'Switch!', { at: [L.x1 - 20, L.y - 118] }); return; }
    if (st.hole === 3 && b.loops) { HUD.prompt(g, 'act', b.loops < 2 ? 'Wait for it...' : 'Switch!', { at: [DP_WELL.x + 250, 1010] }); return; }
    if (dpUp(b)) { const q = DP_PANES.find(q => b.x < q.x1 - 4); if (q && st.w.v[0] !== q.c) HUD.prompt(g, 'act', 'Switch!', { at: [(q.x0 + q.x1) / 2, DP_UP.roof + 60] }); else if (st.hole === 4 && !st.dpFell) HUD.prompt(0, 'act', 'Hold: fall the other way', big); return; }
    if (st.hole === 0 && (st.dpSw || 0) < 2 && b.x < DP_DOORS[0].x - 180) HUD.prompt(g, 'act', 'Switch the doors', { at: [DP_DOORS[0].x, DP_DOORS[0].y - 116] }); if (st.hole < 2 && (st.dpFlips || 0) < 2 && b.x > DP_DOORS[st.hole].x + 100) HUD.prompt(0, 'act', 'Hold: fall up', at);
  },
});
// through a door: seen, heard and felt
function dpThrough(b, d, o, col, x, y) {
  const st = lkS(), far = Math.hypot(o.x - x, o.y - y); st.trail.length = 0; st.dpThru = (st.dpThru || 0) + 1; st.dpOut = [o, st.t]; Sfx.play('dpDoor', o.loop ? Math.min(2.2, 1 + b.loops * 0.2) : 1); const c = DP_COL[col];
  FX.ring(o.x, o.y, 90, c, 7, 0.4); for (let i = 0; i < 12; i++) { const a = o.a + _fxR(-0.6, 0.6), v = _fxR(120, 420); fxAdd({ kind: 'soft', x: o.x, y: o.y + _fxR(-20, 20), vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.45, col: i & 1 ? c : '#ffffff', size: 4, grow: 9, grav: 0, drag: 3 }); }
  rumble(0, 0.5, 0.7, 130); rumble(1, 0.3, 0.3, 80); if (o.loop) { Cam.punch(0.03 + 0.012 * b.loops); fxShake(0.05 * b.loops); st.dpMax = Math.max(st.dpMax || 0, b.loops); if (b.loops > 1) FX.word(['', '', 'Faster!', 'FASTER!', 'WHOOSH!', 'WHOOOSH!', 'TOO FAST!', 'AAAAH!'][Math.min(7, b.loops)], DP_WELL.x + 170, 1130, b.loops > 2 ? LK_GOLD : '#ffffff', 20 + b.loops * 4); return; }
  if (st.hole === 3) { fxShake(0.3); Cam.punch(0.12); Sfx.play('dpFling'); FX.flash(o.x, o.y, 120, '#fff0c0', 0.16); hitStop(0.05); }
  if (d.leg) { if (o === DP_BAIL) Sfx.play('dpNo'); else { Sfx.play('dpYes', d.leg); st.dpRight = (st.dpRight || 0) + 1; } }
  if (far > 560) dpCut(st, o.x, o.y, col);
}
// the picture jumps to the other side: what was seen stays round a hole that opens from the door
function dpCut(st, x, y, col) { st.dpWipe = { t: G.clock, x, y, col, snap: false }; if (st.camAt) { const o = st.dpOut && st.dpOut[0], q = st.camAt; q.x = x + (o ? Math.cos(o.a) * 150 : 60); q.y = y + (o ? Math.sin(o.a) * 60 : 0); } }
Object.assign(Sfx.extra, {
  dpDoor(k) { this.tone(420 * k, 0.32, 'sine', 0.07, 1500 * k); this.tone(840 * k, 0.24, 'triangle', 0.03, 2300 * k, 0.04); this.noise(0.3, { f: 900 * k, to: 3400, vol: 0.06 }); },
  dpSwitch(c) { this.tone(c ? 660 : 990, 0.07, 'triangle', 0.06, c ? 880 : 740); this.tone(c ? 990 : 660, 0.12, 'sine', 0.05, null, 0.06); this.noise(0.03, { f: 2600, to: 1200, vol: 0.05 }); },
  dpFling() { this.noise(0.8, { f: 2600, to: 200, vol: 0.2 }); this.tone(160, 0.5, 'sine', 0.14, 60); this.tone(500, 0.7, 'triangle', 0.05, 1900); },
  dpFlip(on) { this.tone(on ? 330 : 660, 0.22, 'sine', 0.05, on ? 760 : 300); }, dpYes(n) { [0, 4, 7].forEach((q, i) => this.tone(523 * Math.pow(1.0595, q + n * 2), 0.14, 'triangle', 0.05, null, i * 0.05)); }, dpNo() { this.tone(330, 0.25, 'triangle', 0.07, 160); this.tone(247, 0.3, 'triangle', 0.06, 110, 0.12); },
  dpPane(on) { this.tone(on ? 1320 : 880, 0.16, 'triangle', 0.03, on ? 1760 : 600); },
});
{
  const LV = LEVELS.find(l => l.name === 'Portal Park');
  Object.assign(LV, {
    mode: 'links', drawn: true, ownStep: true, big: true, switches: {}, signs: [], cam: { zoom: 1.2, min: 0.5, leash: false }, recordName: 'Portal Park 3', map: lkMap(DP_W, DP_H),
    act: { label: 'swing', labels: ['fall up', 'swing, switch'] }, tip: 'Six doors, six worlds. Bo switches the doors, Pip turns gravity over. Speed in is speed out!',
    jobs: {
      golfer: { title: 'Golfer', act: 'swing, switch', legend: '<kbd>A</kbd><kbd>D</kbd> aim <kbd>F</kbd> hold, let go to swing <kbd>S</kbd> stop the swing', howTo: ['While Pip flies, the same button switches every door: mint or rose.', 'Look into the door to see where it goes.'] },
      ball: { title: 'The ball', act: 'fall up', legend: '<kbd>A</kbd><kbd>D</kbd><kbd>W</kbd><kbd>S</kbd> puff: steer in the air <kbd>F</kbd> hold: fall up', howTo: ['Gravity turns over while you hold it, for a moment.', 'Press the button just as the club hits: Perfect!'] },
    },
    job: ['ball', 'golfer'], legend: { pip: '<kbd>A</kbd><kbd>D</kbd> steer', bo: '<kbd>←</kbd><kbd>→</kbd> aim' },
    medals: { bronze: 'Reach the golden door', goals: [{ key: 'strokes', gold: 16, silver: 24, word: 'hit' }, { key: 'stars', gold: 50, silver: 28, more: true, word: 'star' }] },
    theme: { grass: '#6fc08c', grassDark: '#3a8a62', skyTop: '#6fb2e6', skyBot: '#ffe2b8', life: '' },
  });
}
