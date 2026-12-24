/* Pip & Bo - 22-1 Submarine Duo (rebuilt Dec 2026): one long dive in one little submarine. Pip steers the whole way (the
   action is a turbo burst), Bo works the claw the whole way (the action grabs, and lets go or throws). Neither job can do
   the other's, and both are busy: every pearl needs Pip to bring the claw close and Bo to reach for it.
   0 The crane         the sub hangs from the crew's ship. The rope snaps. SPLASH.
   1 Sunny Reef        coral arches, pearls, clams that snap shut, a manta ray overhead, and a boulder that plugs the way:
                       Bo holds its ring, Pip backs away, POP, and a cloud of fish bursts out.
   2 Kelp Forest       curtains of kelp tied shut with a knot to pull loose, currents, eels that lunge from their holes.
   3 The Trench        a crust to crash through nose down, and then the dark. The only good lamp sits on Bo's claw: it
                       shows the walls and frightens the anglerfish. Something very big opens one eye.
   4 Giant Squid       a chase through a long cave. Its arm grabs the sub: Bo pinches it off. Barrels and puffer fish to
                       throw back at it, rotten walls for the turbo. Caught: it shakes them, finds them disgusting, spits
                       them on down the cave. At the end it gets its face stuck in a gap, an old anchor in its arm. They
                       pull it out together, and that is all it ever wanted.
   5 The Old Galleon   three lift bags to hook onto the wreck. Too heavy! Then the squid comes back and shoves, and the
                       whole ship goes up through dark, blue and gold, and bursts out into the sunset.
   def.ownStep: this file moves everything. The land is js/crag.js, the paintings are in submarine-art.js and sea-kit.js,
   the camera follows the two seats (p.x, p.y are kept there). SUBD.plan(st) says what to do next: the prompts and the
   computer's brain both read it. */
'use strict';

const SUBD = {
  sea: 320, reach: 178, W: 13400, H: 3600,
  crane: [590, 128], gap: [11010, 3216], wreck: [12240, 3412], floatY: 452,
  // the cave: its middle and half its height at x
  cave(x) { const u = clamp((x - 6240) / 300, 0, 1), e = clamp((x - 10560) / 430, 0, 1), c = 3190 + 74 * Math.sin((x - 6240) / 430) - 34 * Math.sin((x - 6240) / 190), h = 178 + 22 * Math.sin(x / 260); return { c: c + (3216 - c) * e, h: (h + (1 - u) * 20) * (1 - e) + 66 * e }; },
  get land() { return this._land || (this._land = this.makeLand()); },   // (made when the level first opens)
  // where the computer steers, one spot after another
  way: [[900, 560], [1240, 690], [1560, 560], [1880, 690], [2250, 560], [2600, 700], [2900, 640], [3150, 640], [3420, 640], [3700, 640], [4030, 760], [4240, 860], [4560, 600], [4840, 560], [5180, 700], [5500, 820], [5830, 1010], [5830, 1230], [6020, 1370], [6020, 1520], [5700, 1690], [5690, 1850], [5990, 2020], [5990, 2190], [5700, 2370], [5700, 2540], [5990, 2710], [5970, 2880], [5780, 3060], [6060, 3190]],
};
SUBD.makeLand = () => {
  const F = [[-300, 760], [200, 830], [700, 880], [1100, 850], [1500, 900], [1900, 860], [2300, 905], [2700, 880], [2960, 860], [3080, 716], [3240, 712], [3360, 850], [3600, 960], [4000, 1010], [4500, 980], [4620, 780], [4720, 770], [4830, 960], [5200, 1030], [5440, 1050], [5530, 1130], [5560, 1290], [5700, 1400], [5870, 1452], [5850, 1500], [5640, 1540], [5560, 1660], [5570, 1880], [5690, 2060], [5850, 2118], [5830, 2168], [5640, 2210], [5560, 2350], [5570, 2560], [5700, 2740], [5830, 2792], [5810, 2842], [5640, 2890], [5560, 3040], [5600, 3240], [5720, 3370], [5900, 3420]], isle = [[6110, 400], [6150, 640], [6080, 860], [6140, 1100], [6150, 1340], [6160, 1560], [6040, 1720], [5850, 1782], [5870, 1832], [6070, 1870], [6160, 1990], [6150, 2220], [6030, 2400], [5850, 2452], [5870, 2502], [6060, 2550], [6160, 2680], [6150, 2860], [6190, 2950], [6240, 2985]];
  for (let x = 6240; x <= 11000; x += 120) { const q = SUBD.cave(x); F.push([x, Math.min(3460, q.c + q.h + 40 * Math.max(0, Math.sin(x / 95)) * (x < 10500 ? 1 : 0))]); if (x > 6240) isle.push([x, q.c - q.h - (x < 10500 ? 34 * Math.sin(x / 77) : 0)]); }
  F.push([11090, 3300], [11300, 3390], [11700, 3420], [12800, 3416], [13120, 3350], [13230, 3100], [13170, 2600], [13250, 2100], [13180, 1600], [13260, 1100], [13200, 700], [13290, 380], [13420, 190], [13700, 120]);
  isle.push([11060, 3140], [11110, 2960], [11050, 2500], [11130, 2000], [11060, 1600], [11140, 1250], [11070, 900], [11110, 560], [11030, 330], [10800, 236], [9600, 150], [8200, 120], [7000, 150], [6400, 226]);
  const arch = (x, y, w, h, t) => [[x - w / 2 - t, y + 60], [x - w / 2 - t * 0.9, y - h * 0.5], [x - w * 0.3, y - h - t * 0.8], [x + w * 0.1, y - h - t], [x + w * 0.44, y - h * 0.8 - t * 0.4], [x + w / 2 + t * 0.8, y - h * 0.4], [x + w / 2 + t, y + 60], [x + w / 2, y + 50], [x + w * 0.45, y - h * 0.4], [x + w * 0.2, y - h * 0.86], [x - w * 0.2, y - h * 0.9], [x - w * 0.46, y - h * 0.45], [x - w / 2, y + 50]];
  // the sea stack in the forest stands on the sea bed; one swims over its top
  const stack = [[4940, 1090], [4984, 930], [4966, 760], [4998, 632], [5076, 558], [5152, 606], [5172, 730], [5158, 900], [5216, 1090]];
  return DEEP.ground(Crag.make({
    key: 'subduo', floor: F, wob: 6, zoom: 1.2, seed: 8,
    rocks: [isle, arch(1560, 890, 210, 250, 52), arch(2250, 890, 230, 280, 60), [[2950, 330], [3040, 262], [3190, 246], [3330, 300], [3360, 420], [3270, 520], [3200, 588], [3110, 590], [3040, 500], [2960, 430]], stack],
    grow: [
      SEA.grow(['stag', 'fan', 'brain', 'tube', 'table', 'lettuce', 'anemone', 'barrel', 'finger'], 46, [28, 78], { to: 3340, y0: 420, y1: 1000 }),
      SEA.grow(['star', 'shell', 'urchin', 'grass', 'whip', 'feather'], 60, [16, 28], { to: 3340, y0: 420 }),
      SEA.grow(['grass', 'weed', 'brain', 'fan', 'lettuce', 'finger', 'shell'], 58, [24, 50], { from: 3340, to: 5560, y1: 1140, y0: 420 }),
      SEA.grow(['stag', 'tube', 'fan', 'whip', 'finger'], 46, [18, 44], { up: -0.25, to: 3380, y0: 420, y1: 1000 }), SEA.grow(['tube', 'fan', 'whip'], 90, [20, 40], { up: 0.05, from: 3380, to: 5500, y0: 420, y1: 1000 }),
      SEA.grow(['pen'], 120, [26, 58], { from: 5500, to: 11000, y0: 1350 }), SEA.grow(['whip', 'fan', 'tube'], 210, [20, 46], { up: -0.5, from: 5500, to: 10900, y0: 1300, cols: ['#7f8fc0', '#8a6fa8', '#5f8fa8'] }),
      SEA.grow(['bones', 'urchin', 'feather', 'barnacle'], 150, [22, 48], { from: 5600, to: 8000, y0: 1300 }), SEA.grow(['vent', 'vent', 'urchin', 'bones'], 96, [22, 52], { from: 8000, to: 9500, y0: 1300 }), SEA.grow(['bones', 'pen', 'barnacle'], 140, [24, 50], { from: 9500, to: 11000, y0: 1300 }),
      SEA.grow(['stag', 'fan', 'table', 'tube', 'grass', 'star', 'anemone', 'barrel'], 74, [24, 60], { from: 11080, y0: 2800, cols: ['#6f97b4', '#6fa8a4', '#8a86b8', '#5f9a90', '#a884ac'] }),
      SEA.grow(['stag', 'tube', 'fan', 'brain', 'whip'], 130, [22, 46], { up: 0.12, from: 11000, y0: 420, y1: 2800 }),
      { every: 150, up: 0.7, s: [100, 180], box: 1.5, y1: 330, from: 6300, stand: true, behind: true, paint(c, s, R) { QB.tree(Quill.raw(c), 0, 8, s, { leaf: R.pick(['#6d8a42', '#7f9648']), trunk: '#7a6048' }, R.int(1, 99), 'palm'); } },
      { every: 40, up: 0.6, s: [18, 40], box: 1.7, y1: 330, stand: true, paint(c, s, R) { if (R() < 0.6) QB.fern(Quill.raw(c), 0, 3, s, { leaf: R.pick(['#66853c', '#7a9444', '#55763c']) }, R.int(1, 99)); else QB.bush(Quill.raw(c), 0, 4, s, { leaf: R.pick(['#6d8a42', '#5a7a3a']) }, R.int(1, 99)); } },
    ],
  }), (x, y) => (y < 326 ? 'islet' : x < 3300 ? 'reef' : x < 5600 && y < 1180 ? 'kelp' : x > 11050 ? 'basin' : y > 2900 && Math.abs(x - 8750) < 760 ? 'hot' : 'trench'));
};
// where a weed at x has its foot: on the sea bed, or on the stack
SUBD.foot = x => { let y = SUBD.land.y(x); if (x > 4984 && x < 5172) for (const e of SUBD.land.edge) if (e.ny < -0.3 && e.y > 500 && e.y < y && Math.abs(e.x - x) < 14) y = e.y; return y; };

(() => {
  const LV = LEVELS.find(l => l.name === 'Submarine Duo');
  for (const k of ['rooms', 'roomWord', 'jobOf', 'jobSwap', 'medals', 'signs']) delete LV[k];
  Object.assign(LV, Land.make(Math.ceil(SUBD.W / T), Math.ceil(SUBD.H / T), m => { m.put(19, 5, '1'); m.put(18, 5, '2'); }), {
    big: true, drawn: true, noTiles: true, ownStep: true, ownHUD: true, noFalls: true, recordName: 'Submarine Duo 2', scenes: ['sea-reef', 'sea-kelp', 'sea-trench', 'sea-wreck'],
    cam: { zoom: 1.24, min: 0.6, look: 110, pad: [120, 90], y: 0.5, leash: false },
    jobs: {
      pilot: { title: 'Pilot', act: 'turbo', legend: '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> steer the sub', howTo: ['A turbo burst smashes through cracked walls.'] },
      claw: { title: 'Claw', act: 'grab', legend: '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move the claw', howTo: ['Touch pearls to take them. Grab a thing, press again to throw it.'] },
    },
    act: { label: 'grab', labels: ['turbo', 'grab'] },
    tip: 'Pip steers, Bo works the claw. Go and see what is down there!',
  });
})();

Object.assign(Sfx.extra, {
  subCreak() { this.tone(150 + Math.random() * 40, 0.2, 'sawtooth', 0.014, 110); },
  subSnap() { this.noise(0.1, { f: 2600, to: 700, vol: 0.1 }); this.tone(620, 0.09, 'square', 0.03, 180); },
  subSplash(p) { this.noise(0.5, { f: 1500, to: 260, vol: 0.13 }); this.tone(140 * (p || 1), 0.3, 'sine', 0.08, 60); },
  subTurbo() { this.noise(0.4, { f: 380, to: 1500, vol: 0.07 }); this.tone(130, 0.34, 'sawtooth', 0.03, 300); },
  subClaw(p) { this.tone(720 * (p || 1), 0.05, 'square', 0.026, 420); this.noise(0.04, { f: 3400, vol: 0.03 }); },
  subGrab() { this.tone(300, 0.09, 'triangle', 0.06, 210); this.noise(0.05, { f: 1200, vol: 0.05 }); },
  subThrow() { this.tone(260, 0.16, 'triangle', 0.05, 620); this.noise(0.14, { f: 700, to: 1600, vol: 0.03 }); },
  subPearl(p) { this.tone(1047 * (p || 1), 0.09, 'triangle', 0.045); this.tone(1568 * (p || 1), 0.16, 'sine', 0.035, null, 0.06); },
  subBig() { [784, 988, 1319, 1568].forEach((f, i) => this.tone(f, 0.13, 'triangle', 0.045, null, i * 0.06)); },
  subBonk() { this.tone(170, 0.2, 'sine', 0.1, 80); this.tone(700, 0.4, 'sine', 0.02, 690, 0.02); this.noise(0.08, { f: 500, vol: 0.08 }); },
  subPop() { this.tone(190, 0.18, 'sine', 0.12, 640); this.noise(0.3, { f: 900, to: 200, vol: 0.1 }); [523, 659, 784].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.045, null, 0.14 + i * 0.07)); },
  subStrain(p) { this.tone(90 * (p || 1), 0.11, 'sawtooth', 0.016, 70); },
  subSwish() { this.noise(0.5, { f: 2400, to: 500, vol: 0.05 }); [660, 880, 1100].forEach((f, i) => this.tone(f, 0.1, 'sine', 0.03, null, i * 0.06)); },
  subClam() { this.tone(240, 0.09, 'square', 0.05, 90); this.noise(0.05, { f: 1800, vol: 0.08 }); },
  subEel() { this.noise(0.18, { f: 1400, to: 3000, vol: 0.05 }); this.tone(420, 0.14, 'sawtooth', 0.02, 240); },
  subYelp() { this.tone(900, 0.12, 'sine', 0.05, 1500); this.tone(1400, 0.14, 'sine', 0.035, 700, 0.1); },
  subSmash() { this.noise(0.4, { f: 900, to: 140, vol: 0.16 }); this.tone(90, 0.3, 'sine', 0.12, 40); },
  subEye() { this.tone(58, 1.4, 'sine', 0.1, 44); this.tone(87, 1.2, 'triangle', 0.03, 66, 0.1); },
  subRoar() { this.noise(0.9, { f: 300, to: 90, vol: 0.13 }); this.tone(74, 0.9, 'sawtooth', 0.05, 48); this.tone(111, 0.7, 'square', 0.02, 60, 0.05); },
  subLatch() { this.noise(0.16, { f: 500, to: 180, vol: 0.12 }); this.tone(130, 0.2, 'triangle', 0.07, 80); },
  subYeow() { this.tone(300, 0.26, 'sawtooth', 0.03, 760); this.tone(620, 0.22, 'triangle', 0.05, 240, 0.1); },
  subBlech() { this.noise(0.4, { f: 400, to: 1100, vol: 0.09 }); this.tone(220, 0.36, 'sawtooth', 0.03, 90); },
  subWhimper() { this.tone(520, 0.3, 'sine', 0.045, 380); this.tone(460, 0.36, 'sine', 0.04, 300, 0.3); },
  subLove() { [659, 784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.045, null, i * 0.09)); },
  subClip() { this.tone(1320, 0.07, 'square', 0.03, 900); this.tone(180, 0.4, 'triangle', 0.06, 120, 0.05); },
  subGroan() { this.tone(82, 1.1, 'sawtooth', 0.03, 58); this.noise(1, { f: 220, to: 120, vol: 0.05 }); },
  subHorn() { for (const f of [174, 220, 262]) this.tone(f, 1.1, 'sawtooth', 0.022); },
});

Object.assign(SUBD, {
  fresh() {
    const S = this, L = S.land, pearls = [], arc = (n, x, y, dx, dy, bow = 0) => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0; pearls.push({ x: x + dx * u, y: y + dy * u - Math.sin(u * Math.PI) * bow, v: 1, t: i }); } }, floor = (x, d = 26) => { pearls.push({ x, y: L.y(x) - d, v: 1, t: x }); };
    // the reef
    arc(4, 1010, 640, 170, 40, 40); floor(1330); floor(1390); arc(5, 1480, 740, 160, 0, 50); arc(4, 1760, 540, 180, 70, 30); floor(2030); arc(5, 2160, 760, 180, 0, 70); arc(4, 2500, 620, 170, 60, -30); floor(2780); floor(2840);
    // the forest and the trench
    arc(4, 3560, 760, 160, 30, 40); arc(4, 4060, 900, 40, -190); arc(4, 4180, 660, 120, 60, 30); arc(4, 4520, 640, 220, -20, 60); arc(3, 4960, 830, 130, 10, 0); arc(3, 5290, 760, 120, 70, 0); arc(3, 5740, 930, 180, 0, 20);
    arc(4, 5880, 1290, 150, 60, 20); arc(4, 5940, 1610, -220, 60, 20); arc(4, 5760, 1960, 230, 50, 24); arc(4, 5920, 2280, -220, 60, 20); arc(4, 5760, 2640, 220, 40, 24); arc(4, 5940, 2960, -160, 80, 0);
    // the cave
    for (const [x, d] of [[6700, -50], [7080, 60], [7560, -60], [8060, 40], [8500, -70], [9000, 60], [9420, -40], [9840, 60], [10280, -50]]) { const q = S.cave(x); arc(4, x, q.c + d, 130, S.cave(x + 130).c - q.c, d > 0 ? -24 : 24); }
    // round the wreck
    arc(4, 11240, 3130, 160, -20, 40); arc(4, 11700, 2890, 200, -40, 40); arc(4, 12560, 2860, 200, 40, 40); arc(3, 12900, 3140, 110, 60, 0);
    const wall = (x, y, h, up) => ({ x, y, h, up, broken: false, t: 9, bits: null }), cw = x => { const q = S.cave(x); return wall(x, q.c, q.h + 44, false); };
    const thing = (kind, x, y) => ({ kind, x, y, vx: 0, vy: 0, r: kind === 'barrel' ? 22 : 20, home: [x, y], t: Math.random() * 6, live: true });
    return {
      t: 0, phase: 'hang', hangT: 0, part: 0, k: 0,
      sub: { x: S.crane[0], y: S.crane[1] + 128, vx: 0, vy: 0, tilt: 0, face: 1, turn: 1, prop: 0, wob: 0, boost: 0, cool: 0, air: true, slow: 1, still: 0 },
      claw: { ox: 66, oy: 52, x: S.crane[0] + 66, y: S.crane[1] + 180, vx: 0, vy: 0, shut: 0, hold: null, snap: 0, stuck: 0, bend: 1 },
      pearls, total: pearls.length + 12, got: 0, bumps: 0, loose: [], pop: 0,
      clams: [[1880, 0], [2600, 1.2], [3560, 0.4], [4250, 0.9]].map(([x, f]) => ({ x, y: L.y(x) - 4, f, open: 0, pearl: true, snapT: 0 })),
      plug: { kind: 'plug', x: 3158, y: 650, a: 0, strain: 0, need: 1.5, done: false, r: 62, vx: 0, vy: 0, gone: 0 },
      knots: [[3890, 660], [4400, 850], [5110, 500]].map(([x, y], i) => ({ kind: 'knot', x, y, strain: 0, need: 0.75, done: false, open: 0, i, pull: 0 })),
      eels: [[4660, 772, -1.5], [4240, 992, -1.35], [4980, 770, 3.1], [7330, 0, -1.5], [8960, 0, 1.6]].map(([x, y, a], i) => { const q = S.cave(x); return { x, y: y || (a < 0 ? q.c + q.h + 6 : q.c - q.h + 4), a, out: 0, wait: 1 + i * 0.7, st: 'in', t: 0, hx: x, hy: y }; }),
      walls: [wall(5835, 1140, 300, true), cw(7900), cw(9560)],
      anglers: [[6030, 1640, -1], [5680, 1960, 1], [6040, 2290, -1], [5680, 2650, 1], [6040, 2930, -1]].map(([x, y, f]) => ({ x, y, x0: x, y0: y, vx: 0, vy: 0, face: f, scare: 0, bite: 0, t: Math.random() * 5, lure: null })),
      things: [thing('barrel', 6900, 0), thing('puffer', 7420, 0), thing('barrel', 8260, 0), thing('puffer', 8700, 0), thing('barrel', 9180, 0), thing('puffer', 9760, 0), thing('barrel', 10130, 0)].map((o, i) => { const q = S.cave(o.x); o.y = o.kind === 'barrel' ? q.c + q.h - 40 : q.c + (i % 3 - 1) * 50; o.home = [o.x, o.y]; return o; }),
      bags: [[11520, 0], [12240, 2560], [12930, 0]].map(([x, y], i) => ({ kind: 'bag', i, x, y: y || L.y(x) - 58, home: null, on: -1, fill: 0.5, t: i, vx: 0, vy: 0 })), rings: [[-318, -196, -1], [36, -330, -1], [322, -176, -1]],
      rocks: [], falls: [7560, 8560, 9340, 10260].map(x => ({ x, done: false })),
      sq: { x: 5640, y: 3130, mode: 'sleep', t: 0, vx: 0, arm: { st: 'idle', t: 2.6, x: 0, y: 0 }, stun: 0, eye: 0, hugs: 0, s: 1 },
      anchor: { kind: 'anchor', x: 11126, y: 3200, strain: 0, need: 2.1, done: false, vx: 0, vy: 0, a: 0.5 },
      wreck: { x: S.wreck[0], y: S.wreck[1], tilt: -0.05, vt: 0, clipped: 0, lift: 0, t: 0, up: 0 },
      eyeT: 0, rayT: -1, fishBurst: null, coins: [], shipGo: 0, cleared: false, hushed: {},
    };
  },
  shoulder(st) { const s = st.sub; return [s.x + Math.sin(-s.tilt) * 30, s.y + 30]; },
  // what the claw could take right now
  can(st) {
    if (st.claw.hold || st.claw.stuck > 0) return null;
    const c = st.claw, near = (o, x, y, r) => { const d = Math.hypot(c.x - x, c.y - y); return d < r ? [d, o] : null; }, q = [];
    if (!st.plug.done) q.push(near(st.plug, st.plug.x - 54, st.plug.y + 5, 46));
    for (const k of st.knots) if (!k.done) q.push(near(k, k.x, k.y, 48));
    if (st.sq.arm.st === 'hold') q.push(near(st.sq.arm, st.sq.arm.x, st.sq.arm.y, 50));
    for (const o of st.things) if (o.live) q.push(near(o, o.x, o.y, 46));
    if (st.sq.mode === 'stuck' && st.sq.t > 0.4 && !st.anchor.done) q.push(near(st.anchor, st.anchor.x, st.anchor.y, 48));
    for (const b of st.bags) if (b.on < 0) q.push(near(b, b.x, b.y + 16, 50));
    return q.filter(Boolean).sort((a, b) => (a[1] === st.sq.arm ? -99 : a[0]) - (b[1] === st.sq.arm ? -99 : b[0])).map(a => a[1])[0] || null;
  },
  ringAt(st, i) { const w = st.wreck, r = st.rings[i], c = Math.cos(w.tilt), s = Math.sin(w.tilt); return [w.x + r[0] * c - r[1] * s, w.y + r[0] * s + r[1] * c]; },

  // what to do next: { sx, sy (where the sub should be), tx, ty (where the claw should be), act: 'grab' | 'drop', turbo, why }
  plan(st) {
    const s = st.sub, S = SUBD, way = S.way, out = { why: 'go' };
    if (st.phase !== 'go') return { why: 'wait' };
    if (!st.plug.done && s.x > 2700) { const h = st.claw.hold === st.plug; return { why: h ? 'pull' : 'plug', sx: h ? 2700 : 2975, sy: h ? 650 : 632, tx: 3104, ty: 655, act: h ? '' : 'grab', turbo: h && st.plug.strain > 0.2 }; }
    for (const k of st.knots) if (!k.done && s.x > k.x - 360 && s.x < k.x + 80) { const h = st.claw.hold === k; return { why: h ? 'pull' : 'knot', sx: h ? k.x - 420 : k.x - 128, sy: k.y - 30, tx: k.x, ty: k.y, act: h ? '' : 'grab' }; }
    const q = st.sq;
    if (q.mode === 'stuck' && !st.anchor.done) { const h = st.claw.hold === st.anchor; return { why: h ? 'pull' : 'anchor', sx: h ? 11600 : 11210, sy: h ? 3180 : 3150, tx: st.anchor.x, ty: st.anchor.y, act: h ? '' : 'grab', turbo: h }; }
    if (q.arm.st === 'hold') Object.assign(out, { tx: q.arm.x, ty: q.arm.y, act: 'grab', why: 'pinch' });
    const c = st.claw.hold; if (c && (c.kind === 'barrel' || c.kind === 'puffer')) Object.assign(out, { tx: s.x - 120, ty: s.y, act: 'drop', why: 'throw' });
    if (s.x > 11060 && st.anchor.done) {
      const w = st.wreck; if (w.lift) return { why: 'ride', sx: w.x - 60, sy: w.y - 560 };
      if (c && c.kind === 'bag') { let b = -1, bd = 1e9; st.rings.forEach((r, i) => { if (r[2] < 0) { const p = S.ringAt(st, i), d = Math.hypot(p[0] - s.x, p[1] - s.y); if (d < bd) { bd = d; b = i; } } }); const p = S.ringAt(st, b); return { why: 'hook', ring: b, sx: p[0] - 6, sy: p[1] - 110, tx: p[0], ty: p[1] - 6 }; }
      let b = null, bd = 1e9; for (const g of st.bags) if (g.on < 0) { const d = Math.hypot(g.x - s.x, g.y - s.y); if (d < bd) { bd = d; b = g; } } if (b) return { why: 'bag', bag: b, sx: b.x - 40, sy: b.y - 84, tx: b.x, ty: b.y + 16, act: 'grab' };
    }
    // along the way, or along the cave
    while (st.k < way.length - 1 && (Math.hypot(way[st.k][0] - s.x, way[st.k][1] - s.y) < 95 || (way[st.k][0] < s.x - 60 && st.k < 16))) st.k++;
    if (s.x > 6000 && s.y > 2990) { const x = Math.min(11230, s.x + 190); out.sx = x; out.sy = x < 11010 ? S.cave(x).c   : 3150; } else { out.sx = way[st.k][0]; out.sy = way[st.k][1]; }
    const w = st.walls.find(v => !v.broken); if (w) { if (w.up) { if (s.x > 5560 && s.y > 830 && s.y < 1130) { out.sx = 5835; out.sy = Math.abs(s.x - 5835) < 60 ? 1300 : 960; out.turbo = Math.abs(s.x - 5835) < 90 && s.y > 860; out.ram = out.turbo ? 'down' : ''; } } else if (s.x > w.x - 420 && s.x < w.x) { out.sx = w.x + 200; out.sy = w.y; out.turbo = s.x > w.x - 260; out.ram = out.turbo ? 'right' : ''; } }
    if (q.mode === 'chase' && q.arm.st === 'aim' && q.arm.t < 0.3) out.turbo = true;
    return out;
  },
  pearl(st, v, x, y) { st.got += v; st.pop = 1; FX.glint(x, y, '#ffffff', 12); if (v > 1) { Sfx.play('subBig'); FX.ring(x, y, 40, '#ffe9f4', 4); FX.word('+' + v, x, y - 14, '#ffe9f4', 24); } else Sfx.play('subPearl', 1 + (st.got % 5) * 0.06); },
  lose(st, n) { const s = st.sub; n = Math.min(n, st.got); st.got -= n; for (let i = 0; i < n; i++) { const a = -2.6 + i / Math.max(1, n - 1) * 2; st.loose.push({ x: s.x, y: s.y - 30, vx: Math.cos(a) * 190 + s.vx * 0.3, vy: Math.sin(a) * 170, life: 9 }); } },
  bonk(st, x, y, k) { const s = st.sub; if (s.still > 0) return; s.wob = 1; s.still = 0.8; st.bumps++; Sfx.play('subBonk'); FX.hit(x, y, { k: 0.6 * k, col: '#fff0c0' }); FX.bubbles(x, y, 10); this.lose(st, 3); },

  step(st, dt) {
    const [pip, bo] = G.players, S = SUBD, s = st.sub, c = st.claw, L = S.land; st.t += dt; st.pop = Math.max(0, st.pop - dt * 3); if (s.still > 0) s.still -= dt; s.wob = Math.max(0, s.wob - dt * 1.6);
    const A = SEA.stick(pip), B = SEA.stick(bo), pa = SEA.pressed(pip), ba = SEA.pressed(bo); st.A = A; st.B = B;
    // ---- hanging from the crane
    if (st.phase === 'hang') {
      st.hangT += dt; const a = Math.sin(st.hangT * 2.1) * 0.12 + (A[0] + B[0]) * 0.05 * Math.sin(st.hangT * 5); s.x = S.crane[0] + Math.sin(a) * 128; s.y = S.crane[1] + Math.cos(a) * 128; s.tilt = -a * 0.6; if (Math.floor(st.hangT * 2.6) !== Math.floor((st.hangT - dt) * 2.6)) Sfx.play('subCreak');
      if (st.hangT > 1.9) { st.phase = 'drop'; Sfx.play('subSnap'); FX.sparks(S.crane[0], S.crane[1] + 60, 12, '#ffe0a0'); s.vx = 40; s.vy = 0; fxShake(0.1); }
    } else if (st.phase === 'drop') { s.vy += 1100 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.tilt += dt * 0.5; if (s.y > S.sea) { st.phase = 'go'; s.air = false; s.vy = Math.min(s.vy, 460); FX.splash(s.x, S.sea, 3.4, '#e8fbff'); FX.bubbles(s.x, s.y + 20, 34); Sfx.play('subSplash'); fxShake(0.3); Cam.punch(0.07); HUD.chapter('Sunny Reef'); G.introDone = true; } }
    if (st.phase !== 'go') { this.arm(st, dt, [0, 0]); this.seat(st); return; }

    // ---- the pilot
    if (s.cool > 0) s.cool -= dt;
    if (pa && s.cool <= 0 && !s.air) { const d = A[0] || A[1] ? A : [s.face, 0]; s.boost = 0.42; s.cool = 1.5; s.bd = d.slice(); Sfx.play('subTurbo'); FX.bubbles(s.x - d[0] * 70, s.y - d[1] * 40, 16); Cam.kick(-d[0] * 8, -d[1] * 6); if (st.sq.arm.st === 'fly' || st.sq.arm.st === 'aim') { if (st.sq.arm.st === 'fly') { st.sq.arm.st = 'back'; st.sq.arm.t = 0.5; FX.word('Missed!', s.x - 90, s.y - 60, '#ffe9a0', 22); } } }
    if (s.boost > 0) { s.boost -= dt; s.vx += s.bd[0] * 1900 * dt; s.vy += s.bd[1] * 1900 * dt; if (Math.random() < dt * 60) FX.bubbles(s.x - s.bd[0] * 62, s.y - s.bd[1] * 30, 2); }
    const held = st.sq.arm.st === 'hold' ? 0.42 : 1, heavy = c.hold && c.hold.kind === 'bag' ? 0.8 : 1;
    if (s.air) { s.vy += 980 * dt; s.vx *= Math.exp(-dt * 0.4); } else { const k = Math.exp(-dt * 3.1); s.vx = (s.vx + A[0] * 820 * held * heavy * dt) * k; s.vy = (s.vy + A[1] * 760 * held * heavy * dt) * k; s.vy += Math.sin(st.t * 1.7) * 6 * dt; if (c.hold && c.hold.kind === 'bag') s.vy -= 175 * dt; }
    if (Math.abs(A[0]) + Math.abs(A[1]) > 0 && !s.air && Math.random() < dt * 16) FX.bubbles(s.x - s.face * 74, s.y + 4, 1);
    for (const u of S.streams) if (s.x > u[0] && s.x < u[1] && s.y > u[2] && s.y < u[3]) { s.vx += u[4] * dt; s.vy += u[5] * dt; }
    this.hug(st, dt);
    s.x += s.vx * dt; s.y += s.vy * dt;
    // in and out of the water
    if (!s.air && s.y < S.sea - 6) { if (s.vy < -210) { s.air = true; FX.splash(s.x, S.sea, 1.6, '#e8fbff'); Sfx.play('subSplash', 1.4); } else { s.y = S.sea - 6; s.vy = Math.max(0, s.vy); } } else if (s.air && s.y > S.sea && s.vy > 0) { s.air = false; FX.splash(s.x, S.sea, 2, '#e8fbff'); FX.bubbles(s.x, s.y + 20, 14); Sfx.play('subSplash', 1.2); s.vy *= 0.6; }
    this.solids(st, dt);
    // which way it looks: turned by holding the stick (never while the squid is behind it, or while pulling)
    const chase = st.sq.mode === 'chase', pulling = c.hold && c.hold.need; s.turn = clamp(s.turn + (chase ? 1 : pulling ? 0 : Math.abs(A[0]) > 0.4 ? Math.sign(A[0]) : 0) * dt * 6, -1, 1); if (Math.abs(s.turn) > 0.2) s.face = Math.sign(s.turn);
    s.tilt += (clamp(s.vy / 520, -0.5, 0.5) * s.face * (Math.abs(s.vx) > 30 || s.boost > 0 ? 1 : 0.5) - s.tilt) * Math.min(1, dt * 5); s.prop += (4 + Math.hypot(s.vx, s.vy) * 0.09 + (s.boost > 0 ? 30 : 0)) * dt * 3;

    // ---- the claw
    this.arm(st, dt, B); if (ba) this.press(st);
    this.world(st, dt); this.squid(st, dt); this.wreckStep(st, dt); this.seat(st);
    // the parts, one after another
    const part = st.wreck.lift ? 5 : s.x > 11100 ? 5 : chase || s.x > 6500 ? 4 : s.y > 1190 && s.x > 5400 ? 3 : s.x > 3330 ? 2 : 1;
    if (part > (st.part || 1)) { st.part = part; if (part !== 4) HUD.chapter(['', '', 'Kelp Forest', 'The Trench', '', 'The Old Galleon'][part]); } else if (!st.part) st.part = part;
    // the picture: closer in the reef, wide in the cave and round the wreck
    const z = [1.24, 1.24, 1.2, 1.2, st.sq.mode === 'chase' || st.sq.mode === 'wake' ? 0.88 : 1.05, st.wreck.lift ? 0.82 : 0.98][st.part || 1], f = Cam.cfg; f.zoom += (z - f.zoom) * Math.min(1, dt * 1.2); f.look = st.part === 4 ? 60 : 110; Cam.lead = chase || st.sq.mode === 'wake' ? { x: s.x - 260, y: s.y } : st.sq.mode === 'ram' || st.sq.mode === 'stuck' || st.sq.mode === 'glad' && st.sq.t < 2.6 ? { x: Math.max(S.gap[0] - 130, s.x - 420), y: S.gap[1] } : st.wreck.lift ? { x: st.wreck.x, y: st.wreck.y - 200 } : null;
  },
  streams: [[3980, 4260, 420, 1010, 0, -300], [4860, 4990, 400, 1000, 260, 0], [5250, 5480, 420, 1000, 220, 120]],
  seat(st) { const s = st.sub; G.players.forEach((p, k) => { p.x = s.x + (k ? -17 : 13) * s.face - PW / 2; p.y = s.y - 48; p.vx = s.vx; p.vy = 0; p.grounded = true; p.face = s.face; }); },

  // the sub against the world: three balls, one shove
  solids(st, dt) {
    const s = st.sub, L = SUBD.land, w = st.wreck, tick = (o, r) => { const h = L.push(o, r); return h; };
    let nx = 0, ny = 0, hit = false; for (const [bx, by, r] of [[-32, 5, 27], [34, 5, 27], [0, -30, 30]]) { const o = { x: s.x + bx, y: s.y + by }, x0 = o.x, y0 = o.y, h = tick(o, r); if (!h) continue; s.x += o.x - x0; s.y += o.y - y0; nx += h.nx; ny += h.ny; hit = [o.x - h.nx * r, o.y - h.ny * r]; }
    // cracked walls: only a turbo burst goes through
    for (const q of st.walls) { if (q.broken) continue; const du = q.up ? s.y - q.y : s.x - q.x, dv = q.up ? s.x - q.x : s.y - q.y, reach = (q.up ? 42 : 66) + 16; if (Math.abs(dv) > q.h || Math.abs(du) > reach) continue; const v = q.up ? s.vy : s.vx; if (s.boost > -0.1 && s.cool > 0.9 && Math.abs(v) > 210 && Math.sign(v) !== Math.sign(du)) { this.smash(st, q); continue; } const sg = Math.sign(du) || -1; if (q.up) { s.y = q.y + sg * reach; ny += sg; } else { s.x = q.x + sg * reach; nx += sg; } hit = q.up ? [s.x, q.y] : [q.x, s.y]; }
    // the plug and the closed curtains
    if (!st.plug.done) { const p = st.plug, dx = s.x - p.x, dy = s.y - p.y, d = Math.hypot(dx * 0.8, dy); if (d < 104) { nx += dx / (d || 1); ny += dy / (d || 1); s.x += dx / (d || 1) * (104 - d); s.y += dy / (d || 1) * (104 - d); hit = [p.x, p.y]; } }
    for (const k of st.knots) if (!k.done && Math.abs(s.x - k.x) < 92) { const sg = s.x < k.x ? -1 : 1; s.x = k.x + sg * 92; if (s.vx * sg < 0) { s.vx *= -0.2; } }
    // the wreck: a big box with a soft edge (the hold is at the bottom, the masts are only paint)
    { const dx = s.x - w.x, top = w.y - 176 - (Math.abs(dx) > 250 ? 60 : 0); if (Math.abs(dx) < 420 && s.y > top - 40) { if (Math.abs(dx) > 380 && !w.lift) { s.x = w.x + Math.sign(dx) * 420; nx += Math.sign(dx); } else { s.y = top - 40; ny -= 1; } hit = [s.x, s.y + 30]; } }
    if (s.x < 90) { s.x = 90; s.vx = Math.max(0, s.vx); }
    if (!hit) return; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const v = s.vx * nx + s.vy * ny; if (v < 0) { const hard = -v; s.vx -= v * nx * 1.35; s.vy -= v * ny * 1.35; if (hard > 255) this.bonk(st, hit[0], hit[1], Math.min(1.4, hard / 300)); else if (hard > 90) { FX.bubbles(hit[0], hit[1], 3); if (hard > 140) Sfx.play('subClaw', 0.5); } }
  },
  smash(st, q) { const s = st.sub; q.broken = true; q.t = 0; Sfx.play('subSmash'); FX.hit(q.up ? s.x : q.x, q.up ? q.y : s.y, { k: 1.5, col: '#ffe0a8', dir: q.up ? 1.57 : 0 }); FX.shards(q.up ? s.x : q.x, q.up ? q.y : s.y, 26, ['#8f86b8', '#b8a8c8', '#5f5a90', '#e8d8c0'], 420); FX.bubbles(s.x, s.y, 26); s.vx *= 0.75; s.vy *= 0.75; },

  arm(st, dt, B) {
    const c = st.claw, s = st.sub, [ax, ay] = this.shoulder(st), R = this.reach; if (c.stuck > 0) c.stuck -= dt; c.snap = Math.max(0, c.snap - dt * 4);
    const h = c.hold, fixed = h && h.need && !h.done;
    if (fixed) {
      // holding on to something that will not budge: the arm is a rope
      const hx = h.kind === 'plug' ? h.x - 54 : h.x, hy = h.kind === 'plug' ? h.y + 5 : h.y; c.x += (hx - c.x) * Math.min(1, dt * 22); c.y += (hy - c.y) * Math.min(1, dt * 22); c.ox = c.x - ax; c.oy = c.y - ay;
      const dx = ax - hx, dy = ay - hy, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d; if (d > R) { const e = d - R; s.x -= ux * e; s.y -= uy * e; const v = s.vx * ux + s.vy * uy; if (v > 0) { s.vx -= v * ux; s.vy -= v * uy; } }
      const pip = Math.max(0, st.A[0] * ux + st.A[1] * uy) * (d > R - 34 ? 1 : 0) * (s.boost > 0 ? 3 : 1), bo = Math.max(0, B[0] * ux + B[1] * uy) * 0.55, F = pip + bo; h.pull = F;
      if (F > 0.2) { const was = h.strain; h.strain += F * dt / h.need; if (Math.floor(h.strain * 9) !== Math.floor(was * 9)) { Sfx.play('subStrain', 1 + h.strain); FX.bubbles(hx, hy, 3); fxShake(0.03 + 0.05 * h.strain); } if (h.strain >= 1) this.loosen(st, h); } else h.strain = Math.max(0, h.strain - dt * 0.35);
      c.shut += (1 - c.shut) * Math.min(1, dt * 20);
    } else {
      if (c.stuck <= 0) { c.ox += B[0] * 440 * dt; c.oy += B[1] * 440 * dt; }
      let d = Math.hypot(c.ox, c.oy) || 1; if (d > R) { c.ox *= R / d; c.oy *= R / d; } else if (d < 34) { c.ox *= 34 / d; c.oy *= 34 / d; }
      const tx = ax + c.ox, ty = ay + c.oy, k = Math.min(1, dt * 15), px = c.x, py = c.y; c.x += (tx - c.x) * k + s.vx * dt * 0.7; c.y += (ty - c.y) * k + s.vy * dt * 0.7; d = Math.hypot(c.x - ax, c.y - ay); if (d > R + 22) { c.x = ax + (c.x - ax) / d * (R + 22); c.y = ay + (c.y - ay) / d * (R + 22); }
      const o = { x: c.x, y: c.y }; if (SUBD.land.push(o, 9)) { c.x = o.x; c.y = o.y; const e = Math.hypot(c.x - ax, c.y - ay); if (e <= R) { c.ox += (c.x - ax - c.ox) * Math.min(1, dt * 9); c.oy += (c.y - ay - c.oy) * Math.min(1, dt * 9); } }
      c.vx += ((c.x - px) / dt - c.vx) * Math.min(1, dt * 12); c.vy += ((c.y - py) / dt - c.vy) * Math.min(1, dt * 12); c.shut += ((h ? 1 : c.snap > 0 ? 1 : 0) - c.shut) * Math.min(1, dt * 16);
      if (h) { const r = h.kind === 'bag' ? -16 : 0; h.x += (c.x - h.x) * Math.min(1, dt * 26); h.y += (c.y + r - h.y) * Math.min(1, dt * 26); }
    }
    c.bend += ((c.oy > -10 ? 1 : -1) - c.bend) * Math.min(1, dt * 8);
  },
  press(st) {
    const c = st.claw, h = c.hold;
    if (h) {
      c.hold = null; if (h.need) { h.strain *= 0.5; Sfx.play('subClaw', 0.8); return; }
      if (h.kind === 'bag') { h.vx = c.vx * 0.4; h.vy = c.vy * 0.4; Sfx.play('subClaw', 0.8); return; }
      // a throw: the way the claw swings, and with the squid behind them, at the squid
      const q = st.sq; let vx = clamp(c.vx * 1.5, -620, 620), vy = clamp(c.vy * 1.5, -620, 620); if (q.mode === 'chase') { const dx = q.x - 10 - h.x, dy = q.y - h.y, d = Math.hypot(dx, dy) || 1; vx = dx / d * 640; vy = dy / d * 640; h.at = true; } else if (Math.hypot(vx, vy) < 120) { vx = st.sub.vx; vy = 60; }
      h.vx = vx; h.vy = vy; h.thrown = 1.4; Sfx.play('subThrow'); FX.bubbles(h.x, h.y, 8); return;
    }
    const g = this.can(st); c.snap = 1; if (!g) { Sfx.play('subClaw'); return; }
    if (g === st.sq.arm) { const a = st.sq.arm; a.st = 'back'; a.t = 0.8; Sfx.play('subYeow'); FX.hit(a.x, a.y, { k: 0.8, col: '#ffb0a0' }); FX.word('YEOW!', a.x, a.y - 26, '#ffd0b8', 28); st.sq.stun = Math.max(st.sq.stun, 0.7); return; }
    c.hold = g; if (g.kind === 'puffer') { Sfx.play('subYelp'); g.puff = 1; } else Sfx.play('subGrab'); if (g.kind === 'bag') { g.home = g.home || [g.x, g.y]; g.took = true; FX.word('Whoa!', g.x, g.y - 70, '#ffe0a0', 22); }
    FX.glint(c.x, c.y);
  },
  // something finally gives
  loosen(st, h) {
    const s = st.sub, c = st.claw; h.done = true; c.hold = null; h.strain = 1;
    if (h.kind === 'plug') { h.vx = -430; h.vy = -60; h.gone = 0.001; s.vx -= 420; FX.hit(h.x - 20, h.y, { k: 1.6, col: '#e8fbff', dir: 3.14 }); FX.bubbles(h.x, h.y, 50); Sfx.play('subPop'); FX.word('POP!', h.x - 40, h.y - 70, '#ffffff', 44); st.fishBurst = { t: 0, x: 3170, y: 646 }; } else if (h.kind === 'knot') { Sfx.play('subSwish'); FX.leaves(h.x, h.y, 26, ['#3f9a56', '#9fd05a', '#1f6a4a']); FX.ring(h.x, h.y, 70, '#d8ff9a', 6); s.vx -= 120; } else {
      h.vx = 560; h.vy = -260; s.vx += 460; FX.hit(h.x, h.y, { k: 1.7, col: '#ffe0d0', dir: 0 }); FX.bubbles(h.x, h.y, 40); Sfx.play('subPop'); FX.word('POP!', h.x, h.y - 60, '#ffffff', 44); st.sq.mode = 'glad'; st.sq.t = 0;
    }
  },

  // pearls, clams, eels, anglerfish, loose things
  world(st, dt) {
    const s = st.sub, c = st.claw, S = SUBD, L = S.land;
    for (const p of st.pearls) { if (p.got) continue; const d = Math.hypot(p.x - c.x, p.y - c.y); if (d < 24) { p.got = true; this.pearl(st, 1, p.x, p.y); } else if (d < 74) { const k = dt * 260 / d; p.x += (c.x - p.x) * k; p.y += (c.y - p.y) * k; } }
    for (const p of st.loose) { p.life -= dt; p.vx *= Math.exp(-dt * 1.8); p.vy = p.vy * Math.exp(-dt * 1.8) + 26 * dt; p.x += p.vx * dt; p.y += p.vy * dt; L.push(p, 9); if (p.life < 8.4 && Math.hypot(p.x - c.x, p.y - c.y) < 34) { p.life = 0; this.pearl(st, 1, p.x, p.y); } } st.loose = st.loose.filter(p => p.life > 0);
    for (const q of st.clams) {
      const u = (st.t + q.f * 2) % 3.6, want = q.snapT > 0 ? 0 : u < 2.1 ? 1 : u < 2.5 ? 0.5 + 0.12 * Math.sin(st.t * 40) : 0; q.open += (want - q.open) * Math.min(1, dt * (want < q.open ? 14 : 5)); if (q.snapT > 0) q.snapT -= dt;
      if (!q.pearl) continue; const d = Math.hypot(q.x - c.x, q.y - 34 - c.y); if (d < 30 && q.open > 0.45) { q.pearl = false; this.pearl(st, 3, q.x, q.y - 40); q.snapT = 1; } else if (d < 26 && q.open < 0.4 && q.snapT <= 0 && want === 0 && c.stuck <= 0) { c.stuck = 0.8; q.snapT = 1; Sfx.play('subClam'); FX.word('SNAP!', q.x, q.y - 80, '#ffd0ff', 26); s.wob = 0.4; }
    }
    const p = st.plug; if (p.gone > 0) { p.gone += dt; p.vy += 240 * dt; p.vx *= Math.exp(-dt * 1.1); p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.vx * dt * 0.014; const o = { x: p.x, y: p.y }; const h = L.push(o, 56); p.x = o.x; p.y = o.y; if (h && p.vy > 0 && h.ny < -0.3) { if (p.vy > 120) { FX.smoke(p.x, p.y + 56, 8, 'rgba(240,225,180,0.6)', 12); Sfx.play('subSmash'); fxShake(0.12); } p.vy *= -0.25; p.vx *= 0.8; } }
    if (st.fishBurst) st.fishBurst.t += dt;
    for (const k of st.knots) if (k.done) k.open = Math.min(1, k.open + dt * 1.5);
    for (const w of st.walls) if (w.broken) w.t += dt;
    if (st.rayT < 0 && s.x > 1980) { st.rayT = 0; Sfx.play('whoosh'); } else if (st.rayT >= 0) st.rayT += dt;
    // eels: a wiggle at the door, a lunge, home again. A tap from the claw sends one straight home
    for (const e of st.eels) {
      e.t += dt; const d = Math.hypot(s.x - e.x, s.y - e.y); if (e.st === 'in') { e.out += (0.16 - e.out) * Math.min(1, dt * 4); if (d < 270 && e.t > e.wait) { e.st = 'warn'; e.t = 0; } } else if (e.st === 'warn') { e.out = 0.2 + 0.05 * Math.sin(e.t * 40); if (e.t > 0.6) { e.st = 'out'; e.t = 0; e.tx = clamp(s.x + s.vx * 0.3, e.x - 170, e.x + 170); e.ty = s.y; Sfx.play('subEel'); } } else if (e.st === 'out') { e.out = Math.min(1, e.out + dt * 5.2); if (e.t > 0.75) { e.st = 'home'; e.t = 0; } } else { e.out = Math.max(0.16, e.out - dt * 2.6); if (e.out <= 0.17) { e.st = 'in'; e.t = 0; e.wait = 1.6 + Math.random() * 1.6; } }
      const P = this.eelPath(e), h = P[P.length - 1]; e.hx = h[0]; e.hy = h[1]; if (e.st === 'out' && Math.hypot(c.x - h[0], c.y - h[1]) < 34) { e.st = 'home'; e.t = 0; Sfx.play('subYelp'); FX.hit(h[0], h[1], { k: 0.5, col: '#e8ffb0' }); FX.word('Bop!', h[0], h[1] - 20, '#e8ffb0', 24); } else if (e.st === 'out' && s.still <= 0 && Math.hypot(s.x - h[0], (s.y - 4 - h[1]) * 1.4) < 62) { this.bonk(st, h[0], h[1], 0.9); s.vx += (s.x - e.x) * 0.9; s.vy += Math.sign(s.y - e.y) * 190; e.st = 'home'; e.t = 0; }
    }
    // anglerfish: brave in the dark, not in the lamp
    for (const a of st.anglers) {
      a.t += dt; const dx = s.x - a.x, dy = s.y - a.y, d = Math.hypot(dx, dy) || 1, lamp = Math.hypot(c.x - a.x, c.y - a.y); a.bite = Math.max(0, a.bite - dt); if (a.scare > 0) a.scare -= dt;
      if (lamp < 128 && a.scare <= 0 && s.y > 1150) { a.scare = 3.4; Sfx.play('subYelp'); FX.word('Eek!', a.x, a.y - 50, '#c8ffe8', 22); }
      let gx = (a.x0 + Math.sin(a.t * 0.7) * 60 - a.x) * 1.4, gy = (a.y0 + Math.cos(a.t * 0.9) * 26 - a.y) * 1.4; if (a.scare > 0) { gx = -dx / d * 330 + (a.x0 - a.x) * 0.4; gy = -dy / d * 200; } else if (d < 330 && s.y > 1170) { gx = dx / d * 150; gy = dy / d * 150; }
      a.vx += (gx - a.vx) * Math.min(1, dt * 3); a.vy += (gy - a.vy) * Math.min(1, dt * 3); a.x += a.vx * dt; a.y += a.vy * dt; L.push(a, 30); if (Math.abs(a.vx) > 12) a.face = Math.sign(a.vx);
      if (d < 78 && a.scare <= 0 && s.still <= 0) { a.bite = 0.4; a.scare = 2.4; this.bonk(st, (a.x + s.x) / 2, (a.y + s.y) / 2, 0.9); s.vx += dx / d * 260; s.vy += dy / d * 220; }
    }
    // barrels and puffer fish: they drift, and fly when thrown
    for (const o of st.things) {
      o.t += dt; o.puff = Math.max(0, (o.puff || 0) - (st.claw.hold === o ? 0 : dt * 0.5)); if (o.respawn > 0) { o.respawn -= dt; if (o.respawn <= 0) { o.live = true; o.x = o.home[0]; o.y = o.home[1]; o.vx = o.vy = 0; } continue; } if (!o.live || st.claw.hold === o) continue;
      const fly = o.thrown > 0; if (fly) o.thrown -= dt; const k = Math.exp(-dt * (fly ? 0.5 : 2.2)); o.vx *= k; o.vy *= k; if (!fly) o.vy += (o.kind === 'barrel' ? 60 : (o.home[1] + Math.sin(o.t * 1.4) * 22 - o.y) * 1.6) * dt; o.x += o.vx * dt; o.y += o.vy * dt; const h = L.push(o, o.r); if (h) { const v = o.vx * h.nx + o.vy * h.ny; if (v < 0) { o.vx -= 1.4 * v * h.nx; o.vy -= 1.4 * v * h.ny; } }
      if (fly && Math.random() < dt * 40) FX.bubbles(o.x, o.y, 1);
      const q = st.sq; if (o.thrown > 0 && q.mode === 'chase' && Math.hypot(q.x - 40 - o.x, q.y - o.y) < 105) { q.stun = 2.3; q.x -= 60; o.live = false; o.thrown = 0; if (q.arm.st !== 'idle') { q.arm.st = 'back'; q.arm.t = 0.5; } if (o.kind === 'barrel') { FX.boom(o.x, o.y, 0.9); Sfx.play('subSmash'); FX.word('BOOM!', o.x + 60, o.y - 50, '#ffe0a0', 36); } else { FX.hit(o.x, o.y, { k: 1.1, col: '#ffd070' }); FX.word('BOING!', o.x + 60, o.y - 50, '#ffd070', 34); o.live = true; o.vx = 420; o.vy = -160; o.thrown = 0; Sfx.play('subYelp'); } Sfx.play('subYeow'); }
    }
    // rocks shaken loose from the roof of the cave
    if (st.sq.mode === 'chase') for (const f of st.falls) if (!f.done && s.x > f.x - 330) { f.done = true; Sfx.play('subRoar'); fxShake(0.2); for (let i = 0; i < 3; i++) { const x = f.x + i * 74, q = S.cave(x); st.rocks.push({ x, y: q.c - q.h - 10, vy: 0, a: 0, wait: 0.55 + i * 0.35, r: 24 + i * 3, i }); } }
    for (const r of st.rocks) { if (r.wait > 0) { r.wait -= dt; if (Math.random() < dt * 20) FX.smoke(r.x, r.y + 26, 1, 'rgba(160,170,220,0.5)', 5); continue; } r.vy = Math.min(300, r.vy + 420 * dt); r.y += r.vy * dt; r.a += dt * 1.6; if (!r.hit && Math.hypot(s.x - r.x, (s.y - 8 - r.y) * 1.2) < 62) { r.hit = true; r.gone = true; this.bonk(st, r.x, r.y, 1); FX.shards(r.x, r.y, 12, ['#6d78b8', '#47508a', '#a8b0e0'], 240); } const q = L.hit(r.x, r.y, r.r * 0.8); if (q && q.ny < -0.3 && r.vy > 40) { r.gone = true; FX.shards(r.x, r.y + r.r, 9, ['#6d78b8', '#47508a', '#a8b0e0'], 200); FX.smoke(r.x, r.y + 20, 5, 'rgba(160,170,220,0.5)', 9); Sfx.play('subClaw', 0.4); } } st.rocks = st.rocks.filter(r => !r.gone);
  },
  eelPath(e) { const n = 9, P = [], l = 230 * e.out, tx = e.tx === undefined || e.st === 'in' || e.st === 'warn' ? e.x + Math.cos(e.a) * 100 : e.tx, ty = e.tx === undefined || e.st === 'in' || e.st === 'warn' ? e.y + Math.sin(e.a) * 100 : e.ty, b = Math.atan2(ty - e.y, tx - e.x); let d = b - e.a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; let x = e.x - Math.cos(e.a) * 24, y = e.y - Math.sin(e.a) * 24; P.push([x, y]); for (let i = 1; i <= n; i++) { const u = i / n, a = e.a + d * u + Math.sin(G.clock * 5 - u * 5) * 0.28 * u; x += Math.cos(a) * (l + 34) / n; y += Math.sin(a) * (l + 34) / n; P.push([x, y]); } return P; },

  // ---- the squid
  squid(st, dt) {
    const q = st.sq, s = st.sub, S = SUBD, a = q.arm; q.t += dt; if (q.stun > 0) q.stun -= dt;
    if (q.mode === 'sleep') {
      if (s.y > 2140 && s.x > 5400) { if (q.eye === 0) { Sfx.play('subEye'); fxShake(0.12); } q.eye = Math.min(1, q.eye + dt * 1.4); }
      if (s.x > 6420 && s.y > 2950) { q.mode = 'wake'; q.t = 0; q.x = 6010; q.y = 3200; HUD.chapter('Giant Squid!', 'Swim!'); Sfx.play('subRoar'); fxShake(0.35); Cam.punch(0.06); FX.bubbles(q.x, q.y, 40); }
    } else if (q.mode === 'wake') { q.x += 90 * dt; if (Math.random() < dt * 14) FX.bubbles(q.x - 60, q.y, 3); if (q.t > 1.5) { q.mode = 'chase'; q.t = 0; a.st = 'idle'; a.t = 3; } } else if (q.mode === 'chase') {
      const gap = s.x - q.x, cv = S.cave(clamp(q.x + 40, 6240, 10900)), v = q.stun > 0 ? -20 : gap > 430 ? 540 : gap > 340 ? 275 : gap > 240 ? 212 : 170; q.vx += (v - q.vx) * Math.min(1, dt * 3); q.x = Math.min(q.x + q.vx * dt, 10900); q.y += ((cv.c * 0.55 + s.y * 0.45) - q.y) * Math.min(1, dt * 2.4);
      if (Math.floor(q.t / 3.1) !== Math.floor((q.t - dt) / 3.1) && q.stun <= 0) Sfx.play('subRoar');
      // one long arm: it rears up with a glowing tip, strikes, and hangs on until it is pinched
      const tail = [s.x - 58, s.y - 6]; if (a.st === 'idle') { a.t -= dt; if (a.t <= 0 && q.stun <= 0 && gap < 540 && s.x < 10500) { a.st = 'aim'; a.t = 0.85; a.x = q.x + 90; a.y = q.y - 60; } } else if (a.st === 'aim') { a.t -= dt; a.x += (q.x + 130 - a.x) * Math.min(1, dt * 6); a.y += (q.y - 92 - a.y) * Math.min(1, dt * 6); if (q.stun > 0) { a.st = 'back'; a.t = 0.5; } else if (a.t <= 0) { a.st = 'fly'; a.t = 0.3; Sfx.play('whoosh'); } } else if (a.st === 'fly') { a.t -= dt; const k = Math.min(1, dt * 11); a.x += (tail[0] - a.x) * k; a.y += (tail[1] - a.y) * k; if (a.t <= 0) { a.st = 'hold'; a.t = 0; s.wob = 0.7; Sfx.play('subLatch'); FX.hit(tail[0], tail[1], { k: 0.7, col: '#ff9a94', dir: 0 }); } } else if (a.st === 'hold') { a.t += dt; a.x = tail[0]; a.y = tail[1]; s.vx -= 210 * dt; if (Math.random() < dt * 9) fxShake(0.05); } else { a.t -= dt; a.x += (q.x + 60 - a.x) * Math.min(1, dt * 5); a.y += (q.y - 40 - a.y) * Math.min(1, dt * 5); if (a.t <= 0) { a.st = 'idle'; a.t = 3.4 + Math.random() * 1.8; } }
      if (gap < 128 && !st.hugT && q.stun <= 0) { st.hugT = 1.5; G.falls++; q.hugs++; a.st = 'back'; a.t = 0.3; Sfx.play('subLatch'); Sfx.play('subRoar'); FX.hit(s.x, s.y, { k: 1.2, col: '#ff9a94' }); if (st.claw.hold) st.claw.hold = null; this.lose(st, 6); }
      if (s.x > S.gap[0] + 60) { q.mode = 'ram'; q.t = 0; a.st = 'back'; a.t = 0.4; }
    } else if (q.mode === 'ram') { a.st = 'idle'; q.vx += 1500 * dt; q.x += q.vx * dt; q.y += (S.gap[1] - q.y) * Math.min(1, dt * 7); if (q.x > S.gap[0] - 46) { q.x = S.gap[0] - 46; q.mode = 'stuck'; q.t = 0; q.vx = 0; Sfx.play('subSmash'); Sfx.play('subYeow', 0.8); FX.hit(S.gap[0], S.gap[1], { k: 2, col: '#ffd0c0', dir: 3.14 }); FX.shards(S.gap[0], S.gap[1] - 60, 20, ['#6d78b8', '#47508a', '#a8b0e0'], 300); fxShake(0.5); FX.word('THUNK!', S.gap[0] + 60, S.gap[1] - 90, '#ffffff', 42); } } else if (q.mode === 'stuck') { if (Math.floor(q.t / 1.9) !== Math.floor((q.t - dt) / 1.9)) Sfx.play('subWhimper'); } else if (q.mode === 'glad') {
      if (q.t > 0.4 && !q.love) { q.love = true; Sfx.play('subLove'); } if (q.t > 0.4 && q.t < 2.6 && Math.random() < dt * 9) fxAdd({ kind: 'word', str: '♥', x: q.x + 30 + (Math.random() - 0.5) * 120, y: q.y - 60, vx: 0, vy: -70, life: 1.3, col: '#ff8fa8', size: 26, grav: -10, drag: 0.6 }); if (q.t > 3) { q.x -= (q.t - 3) * 340 * dt; if (q.t > 6) { q.mode = 'away'; } }
    }
    const n = st.anchor; if (n.done && !n.rest) { n.vy += 420 * dt; n.vx *= Math.exp(-dt * 1.2); n.x += n.vx * dt; n.y += n.vy * dt; n.a += n.vx * dt * 0.01; const o = { x: n.x, y: n.y }, h = S.land.push(o, 30); n.x = o.x; n.y = o.y; if (h && h.ny < -0.3) { if (n.vy > 90) { Sfx.play('subSmash'); FX.smoke(n.x, n.y + 30, 8, 'rgba(190,200,210,0.6)', 11); } n.vy = 0; n.vx *= 0.5; if (Math.abs(n.vx) < 6) n.rest = true; } }
  },
  // caught: a hug that shakes, then "bleh", and they fly on down the cave
  hug(st, dt) {
    if (!st.hugT) return; const s = st.sub, q = st.sq; st.hugT -= dt; if (st.hugT > 0.02) { s.vx = s.vy = 0; s.x += (q.x + 86 + Math.sin(st.t * 40) * 6 - s.x) * Math.min(1, dt * 14); s.y += (q.y + Math.cos(st.t * 33) * 7 - s.y) * Math.min(1, dt * 14); s.wob = 1; q.vx = 0; q.stun = 0.2; } else { st.hugT = 0; s.vx = 1150; s.vy = -30; s.boost = 0; s.still = 1.4; q.stun = 2.6; q.arm.st = 'idle'; q.arm.t = 3.5; Sfx.play('subBlech'); FX.word('BLEH!', q.x + 60, q.y - 90, '#d8ffb0', 40); FX.bubbles(s.x, s.y, 30); Cam.kick(-14, 0); }
  },

  // ---- the galleon
  wreckStep(st, dt) {
    const w = st.wreck, s = st.sub, c = st.claw, S = SUBD; for (const b of st.bags) {
      b.t += dt; if (b.on >= 0) { const p = S.ringAt(st, b.on); b.x += (p[0] - b.x) * Math.min(1, dt * 14); b.y += (p[1] - 28 - b.y) * Math.min(1, dt * 14); b.fill = Math.min(1.25, b.fill + dt * 0.9); continue; }
      if (c.hold === b) { b.fill = Math.min(1, b.fill + dt * 1.4); for (let i = 0; i < 3; i++) if (st.rings[i][2] < 0) { const p = S.ringAt(st, i); if (Math.hypot(b.x - p[0], b.y + 16 - p[1]) < 44) { b.on = i; st.rings[i][2] = b.i; c.hold = null; w.clipped++; w.vt += (i - 1) * 0.12 + 0.06; Sfx.play('subClip'); Sfx.play('subGroan'); FX.hit(p[0], p[1], { k: 0.8, col: '#ffe0a0' }); FX.word(w.clipped < 3 ? w.clipped + ' of 3' : 'All three!', p[0], p[1] - 120, '#ffe9b0', 30); FX.smoke(w.x, w.y, 16, 'rgba(190,205,210,0.5)', 18); fxShake(0.2); if (w.clipped === 3) { w.lift = 1; w.t = 0; } break; } } } else if (b.took) { b.vy = clamp(b.vy + ((b.home[1] - b.y) * 0.5) * dt, -90, 90); b.vx += (b.home[0] - b.x) * 0.3 * dt; b.vx *= Math.exp(-dt); b.x += b.vx * dt; b.y += b.vy * dt; const o = { x: b.x, y: b.y }; S.land.push(o, 30); b.x = o.x; b.y = o.y; b.fill = Math.max(0.6, b.fill - dt * 0.2); }
    }
    w.vt += -w.tilt * 3 * dt - w.vt * 0.9 * dt; w.tilt += w.vt * dt; if (!w.lift) return; w.t += dt; const q = st.sq, y0 = w.y;
    if (w.lift === 1) { // it stirs, it rises a little... it sinks back
      w.y = S.wreck[1] - 74 * Math.max(0, Math.sin(clamp(w.t / 3.1, 0, 1) * Math.PI)); if (Math.random() < dt * 30) FX.bubbles(w.x + (Math.random() - 0.5) * 700, w.y - 10, 2); if (w.t > 0.3 && !w.g1) { w.g1 = true; Sfx.play('subGroan'); fxShake(0.25); } if (w.t > 3.1) { w.lift = 2; w.t = 0; Sfx.play('subSmash'); FX.smoke(w.x, w.y, 24, 'rgba(190,205,210,0.6)', 22); fxShake(0.35); FX.word('Too heavy!', w.x, w.y - 430, '#ffffff', 34); q.mode = 'help'; q.x = w.x - 900; q.y = 3280; q.t = 0; }
    } else if (w.lift === 2) { const u = clamp(w.t / 2, 0, 1), e = u * u * (3 - 2 * u); q.x = w.x - 900 + 620 * e; q.y = 3300 + Math.sin(u * 3.1) * -120; if (w.t > 0.5 && !w.g2) { w.g2 = true; Sfx.play('subLove'); } if (w.t > 2.3) { w.lift = 3; w.t = 0; Sfx.play('subRoar'); FX.hit(w.x, w.y, { k: 2, col: '#d8f4ff', dir: -1.57 }); fxShake(0.4); } } else if (w.lift === 3) { // up!
      w.up = Math.min(470, w.up + dt * (w.up < 90 ? 60 : 150)); w.y -= w.up * dt; w.vt += Math.sin(st.t * 2.3) * 0.05 * dt; if (Math.random() < dt * 40) FX.bubbles(w.x + (Math.random() - 0.5) * 760, w.y + 10, 3);
      if (w.coin === undefined) w.coin = 0.6; w.coin -= dt; if (w.coin <= 0 && w.y > 900) { w.coin = 0.22; const a = Math.random(); st.coins.push({ x: w.x + (a - 0.5) * 520, y: w.y - 190, vx: (a - 0.5) * 260, vy: -260 - Math.random() * 160, t: a * 6, k: Math.floor(a * 3) }); } if (w.y < S.floatY + 40) { w.lift = 4; w.t = 0; w.up = 0; FX.splash(w.x - 220, S.sea, 5, '#fff0d8'); FX.splash(w.x + 60, S.sea, 6, '#fff0d8'); FX.splash(w.x + 300, S.sea, 5, '#fff0d8'); Sfx.play('subSplash', 0.6); Sfx.play('subSmash'); fxShake(0.6); Cam.punch(0.08); hitStop(0.09); }
    } else { w.y = S.floatY + Math.cos(w.t * 2.6) * -46 * Math.exp(-w.t * 0.9); if (w.t > 0.8 && !w.horn) { w.horn = true; Sfx.play('subHorn'); } if (w.t < 2.4 && Math.random() < dt * 34) confetti(w.x + (Math.random() - 0.5) * 760, S.sea - 300); if (w.t > 2.9 && !st.cleared) { st.cleared = true; levelClear(); } }
    if (w.lift === 2 || w.lift === 3) { if (w.lift === 3) { q.x = w.x - 236; q.y = w.y + 96; } } else if (w.lift === 4) { q.x += (w.x - 560 - q.x) * Math.min(1, dt); q.y += (S.sea + 96 - q.y) * Math.min(1, dt); }
    // everything near the ship is carried up with it, and the crew's sub stays over the deck
    const dy = w.y - y0; s.y += dy; c.y += dy; for (const p of st.loose) p.y += dy; s.x = clamp(s.x, w.x - 470, w.x + 470); if (w.lift < 4) s.y = clamp(s.y, Math.max(S.sea, w.y - 620), Math.max(S.sea + 4, w.y - 250)); for (const p of st.coins) { p.t += dt; p.vy += 330 * dt; p.vx *= Math.exp(-dt * 0.8); p.vy *= Math.exp(-dt * 0.9); p.x += p.vx * dt; p.y += p.vy * dt + dy; if (Math.hypot(p.x - c.x, p.y - c.y) < 40 || Math.hypot(p.x - s.x, p.y - s.y) < 58) { p.got = true; st.gold = (st.gold || 0) + 1; Sfx.play('coin'); FX.glint(p.x, p.y, '#ffe27a'); } } st.coins = st.coins.filter(p => !p.got && p.y < w.y + 200);
  },
});

MODES.subduo = {
  medals: { bronze: 'Raise the galleon', goals: [{ key: 'time', gold: 200, silver: 330 }, { key: 'pearls', gold: 0.7, silver: 0.35, more: true, pct: true, word: 'the pearls' }] },
  medalValues() { const st = G.mst; return { pearls: Math.min(1, st.got / st.total) }; },
  setup(st) { Object.assign(st, SUBD.fresh()); SUBD.arm(st, 1, [0, 0]); SUBD.seat(st); },
  step(dt) { SUBD.step(G.mst, dt); },
  stats() { const st = G.mst; return `${st.got} of ${st.total} pearls, ${st.bumps} ${st.bumps === 1 ? 'bump' : 'bumps'}`; },
  backdrop() { SUBDraw.backdrop(G.mst); return true; },
  back() { SUBDraw.back(G.mst); },
  draw() { SEA.veil(true); SUBDraw.draw(G.mst); },
  drawTop() { SEA.veil(false); SUBDraw.top(G.mst); },
  hud() { const st = G.mst; SEA.chip('Pearls', `${st.got} / ${st.total}`); },
};

const SUBDraw = {
  // the water: which backdrop, how dark
  backdrop(st) {
    const s = st.sub, y = Cam.cy, x = Cam.cx, up = st.wreck.lift >= 3 ? clamp((2200 - y) / 1100, 0, 1) : 0; let scene = 'sea-reef', next = null, k = 0;
    if (x > 11000) { scene = 'sea-wreck'; next = 'sea-reef'; k = up; } else if (x > 8700 && y > 2500) { scene = 'sea-trench'; } else if (y > 1080 && x > 5200) { scene = 'sea-kelp'; next = 'sea-trench'; k = clamp((y - 1080) / 330, 0, 1); if (k >= 1) scene = 'sea-trench'; } else if (x > 2950) { next = 'sea-kelp'; k = clamp((x - 2950) / 560, 0, 1); if (k >= 1) scene = 'sea-kelp'; }
    st.dk = x > 11000 ? 0.42 * (1 - up) * clamp((12100 - x) / 1000 + 0.6, 0.6, 1) : clamp((y - 1150) / 800, 0, 1) * 0.78; void s;
    Lumen.look({ caustics: y < 420 ? 0.06 : 0.13, day: 1 }); SEA.back({ surface: SUBD.sea, scene, next, k, dark: x > 11000 ? 0 : clamp((y - 1500) / 1200, 0, 1) * 0.2, sky: (sy, z) => this.sky(sy, z, x > 9000 ? 1 : 0) });
    if (up > 0) { ctx.globalAlpha = up * 0.34; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffb45c'); g.addColorStop(1, 'rgba(255,120,120,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  },
  sky(sy, z, dusk) {
    const g = ctx.createLinearGradient(0, sy - 560, 0, sy); for (const [a, c] of dusk ? [[0, '#3f3a7a'], [0.4, '#c8588a'], [0.7, '#ff9a5c'], [1, '#ffe08a']] : [[0, '#3f9ce8'], [0.6, '#9ad8f4'], [1, '#e4f7f2']]) g.addColorStop(a, c); ctx.fillStyle = g; ctx.fillRect(0, 0, W, sy + 2); const t = reduceMotion ? 0 : G.clock, cam = Cam.x;
    const sx = dusk ? 700 : 770, yy = sy - (dusk ? 60 : 190), q = ctx.createRadialGradient(sx, yy, 8, sx, yy, 190); q.addColorStop(0, dusk ? 'rgba(255,250,210,1)' : 'rgba(255,252,220,1)'); q.addColorStop(0.2, dusk ? 'rgba(255,226,130,0.95)' : 'rgba(255,240,170,0.9)'); q.addColorStop(0.24, dusk ? 'rgba(255,190,100,0.4)' : 'rgba(255,240,180,0.3)'); q.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = q; ctx.fillRect(sx - 200, yy - 200, 400, 400);
    const cl = artSprite('subcloud' + dusk, 260, 120, 130, 100, c => Brush.cloud(c, 0, 0, 200, dusk ? { lite: '#ffe0b0', mid: '#f0987a', dark: '#a85a8a' } : { lite: '#ffffff', mid: '#e8f2fb', dark: '#b4cfe8' }, 5)); for (let i = 0; i < 6; i++) { const x = ((i * 211 + t * (4 + i) - cam * (0.04 + i * 0.01)) % 1300 + 1300) % 1300 - 160, k = 0.6 + (i % 3) * 0.25; ctx.save(); ctx.translate(x, sy - 90 - (i * 67) % 230); ctx.scale(k, k); blitSprite(cl, 0, 0); ctx.restore(); }
    // islands far off, a sail, gulls
    ctx.fillStyle = dusk ? '#8a4f86' : '#7fb4c8'; for (const [x0, w, h] of [[120, 150, 34], [520, 210, 46], [980, 130, 26]]) { const x = ((x0 - cam * 0.05) % 1250 + 1250) % 1250 - 130; ctx.beginPath(); ctx.moveTo(x - w, sy + 3); ctx.quadraticCurveTo(x - w * 0.4, sy - h, x, sy - h * 1.2); ctx.quadraticCurveTo(x + w * 0.5, sy - h * 0.8, x + w, sy + 3); ctx.fill(); } BackLife.birds(t, 7, sy - 180, 16, dusk ? 'rgba(70,30,70,0.7)' : 'rgba(60,80,110,0.6)', 1.2);
    const g2 = ctx.createLinearGradient(0, sy - 8, 0, sy + 2); g2.addColorStop(0, dusk ? 'rgba(255,170,110,0)' : 'rgba(140,220,240,0)'); g2.addColorStop(1, dusk ? '#ffb070' : '#7fd8ec'); ctx.fillStyle = g2; ctx.fillRect(0, sy - 8, W, 10); void z;
  },
  // behind the land
  back(st) {
    const t = reduceMotion ? 0 : G.clock, S = SUBD, V = Cam.view(), seen = (x, w) => x + w > V.x && x - w < V.x + V.w, L = S.land;
    if (st.rayT >= 0 && st.rayT < 13) SEA.ray(1700 + st.rayT * 170, 470 + Math.sin(st.rayT * 0.8) * 60, 1.7, t, 1, 0.92);
    SEA.school(12, 'tang', 700, 640, 1500, 150, 46, 0.62, 3, st.claw); SEA.school(14, 'silver', 1500, 500, 1500, 120, -60, 0.7, 5, st.claw); SEA.school(9, 'pink', 900, 780, 1300, 90, 34, 0.55, 7, st.claw); SEA.school(7, 'stripe', 2300, 720, 800, 110, 30, 0.72, 9, st.claw); SEA.school(6, 'blue', 1300, 700, 1200, 160, -38, 0.6, 11, st.claw);
    if (V.x < 3000) SEA.turtle(1100 + ((t * 26) % 1500), 470, 0.9, t);
    // the forest: rows of kelp behind the play space
    if (V.x + V.w > 3300 && V.x < 5700 && V.y < 1150) for (let i = 0; i < 46; i++) { const x = 3400 + i * 47 + (i * 37) % 23; if (seen(x, 60) && x < 5520) SEA.kelp(x, L.y(x) + 8, 330 + (i * 97) % 300, i, i % 3 ? ['#175a4a', '#2a7f56', '#5faa52'] : ['#1a6258', '#2f8a72', '#7fbf6a'], 1.05); }
    SEA.school(10, 'green', 3500, 700, 1700, 160, 44, 0.62, 13, st.claw); SEA.school(8, 'coral', 3600, 860, 1500, 110, -36, 0.6, 15, st.claw); SEA.school(9, 'violet', 5300, 1180, 700, 60, 30, 0.5, 17, st.claw); if (V.x < 5500 && V.x + V.w > 3900) SEA.turtle(5300 - ((t * 24) % 1500), 560, 0.8, t, -1);
    // the big sleeper in its hollow
    const q = st.sq; if (q.mode === 'sleep' && V.y + V.h > 2000) { ctx.save(); ctx.globalAlpha = 0.85; const s = st.sub, d = Math.hypot(s.x - q.x, s.y - q.y) || 1; ctx.translate(5880, 2340); const r = 92; ctx.fillStyle = '#0b1230'; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.5, r * 1.2, 0, 0, 6.3); ctx.fill(); if (q.eye > 0.02) { ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.74 * q.eye, 0, 0, 6.3); ctx.save(); ctx.clip(); const g = ctx.createRadialGradient(0, 0, 10, 0, 0, r); g.addColorStop(0, '#fff6c0'); g.addColorStop(0.7, '#ffc23a'); g.addColorStop(1, '#c0502a'); ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.strokeStyle = 'rgba(160,60,20,0.5)'; ctx.lineWidth = 3; for (let i = 0; i < 18; i++) { const a = i * 0.349; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 40, Math.sin(a) * 40); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke(); } const lx = (s.x - 5880) / d * 34, ly = (s.y - 2340) / d * 20; ctx.fillStyle = '#120a20'; ctx.beginPath(); ctx.ellipse(lx, ly, 20, 40, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#fff'; circle(lx - 8, ly - 16, 7); ctx.fill(); ctx.restore(); ctx.strokeStyle = '#8f2450'; ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(0, 0, r + 4, r * 0.74 * q.eye + 6, 0, 0, 6.3); ctx.stroke(); } ctx.restore(); if (q.eye > 0.3) Lumen.lamp(5880, 2340, 240, '#ffb84a', 0.7); }
    this.cave(V, t);
    for (const [x, y, s, col] of [[5660, 1290, 18, '#7fd8ff'], [5760, 1640, 24, '#c79bff'], [6060, 2060, 22, '#ff9fe0'], [5640, 2440, 26, '#7fd8ff'], [6080, 2720, 20, '#c79bff'], [6600, 3150, 24, '#7fd8ff'], [7300, 3130, 18, '#ff9fe0'], [8120, 3230, 26, '#c79bff'], [9300, 3120, 22, '#7fd8ff'], [10050, 3230, 24, '#ff9fe0'], [11500, 2900, 26, '#c79bff'], [12960, 2800, 28, '#7fd8ff'], [11420, 2200, 22, '#ff9fe0'], [12900, 1700, 24, '#c79bff'], [11500, 1200, 20, '#7fd8ff']]) if (Cam.see(x, y, 90)) SEA.jelly(x + Math.sin(t * 0.4 + x) * 30, y + Math.sin(t * 0.7 + y) * 24, s, t, col, 4);
    // the wreck (and the squid that shoves it from behind)
    if (V.x + V.w > 11300) {
      SEA.school(12, 'dusk', 11200, 3000, 1800, 200, 38, 0.7, 21, st.claw); SEA.school(10, 'silver', 11200, 1900, 1800, 400, -44, 0.7, 23); SEA.school(9, 'blue', 11200, 1250, 1800, 300, 40, 0.7, 27); SEA.school(9, 'violet', 11200, 800, 1800, 300, 40, 0.6, 25); if (st.wreck.lift) SEA.whale(11900 + (st.t * 20) % 500, 1640, 0.9, 1, -0.05, 0.85);
      if (q.mode === 'help') SUBart.squid(q.x, q.y, { t: G.clock, s: 1, rot: st.wreck.lift === 3 ? -0.62 : st.wreck.lift === 4 ? -0.4 : -0.1, mood: 'happy', look: [0.6, -0.6], reach: 1 });
      this.ship(st, 12960, true);
    }
    if (V.x < 1100) this.ship(st, S.crane[0] - 176, false);
  },
  // the long cave: glow-worms and crystals, then hot vents, then the ribs of something enormous
  cave(V, t) {
    if (V.y + V.h < 2900 || V.x > 11000 || V.x + V.w < 6200) return; const S = SUBD, seen = (x, w) => x + w > V.x && x - w < V.x + V.w;
    for (let i = 0; i < 90; i++) { const x = 6300 + i * 24 + hash(i, 3) % 20, q = S.cave(x); if (!seen(x, 20) || x > 8000) continue; const l = 30 + hash(i, 5) % 90, y = q.c - q.h - 6; ctx.strokeStyle = 'rgba(150,220,255,0.28)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y); const sw = Math.sin(t + i) * 5; ctx.quadraticCurveTo(x, y + l * 0.6, x + sw, y + l); ctx.stroke(); for (let j = 1; j <= 4; j++) { ctx.fillStyle = j & 1 ? '#8ff0ff' : '#d0b8ff'; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2.4 + i + j); circle(x + sw * (j / 4) ** 2, y + l * j / 4, 2.6); ctx.fill(); } ctx.globalAlpha = 1; if (i % 9 === 0) Lumen.lamp(x, y + 50, 130, '#7fd8ff', 0.5); }
    for (const [x, s] of [[8150, 1], [8420, 1.35], [8640, 0.9], [8900, 1.25], [9180, 1.05], [9330, 1.4]]) { if (!seen(x, 160)) continue; const y = S.land.y(x) + 12, g = ctx.createRadialGradient(x, y - 92 * s, 4, x, y - 92 * s, 150 * s); g.addColorStop(0, 'rgba(255,150,60,0.5)'); g.addColorStop(1, 'rgba(255,90,40,0)'); ctx.fillStyle = g; ctx.fillRect(x - 150 * s, y - 250 * s, 300 * s, 300 * s); for (let i = 0; i < 9; i++) { const u = (t * 0.32 + i / 9) % 1; ctx.fillStyle = `rgba(${40 + u * 60},${30 + u * 40},${50 + u * 40},${0.5 * (1 - u)})`; circle(x + Math.sin(t * 1.3 + u * 6 + x) * 16 * u, y - (96 + u * 190) * s, (9 + u * 26) * s); ctx.fill(); } ctx.save(); ctx.translate(x, y); ctx.scale(s, s); blitSprite(artSprite('subvent', 120, 130, 60, 116, c => { for (const [dx, h, w, sd] of [[-26, 62, 26, 3], [24, 74, 24, 5], [0, 100, 34, 7]]) { const R = Brush.rng(sd), P = []; for (let i = 0; i <= 6; i++) P.push([dx - w * (0.75 - i * 0.05) + R(-3, 3), -h * i / 6]); for (let i = 6; i >= 0; i--) P.push([dx + w * (0.75 - i * 0.05) + R(-3, 3), -h * i / 6]); const q = c.createLinearGradient(dx - w, 0, dx + w, 0); q.addColorStop(0, '#2a1a30'); q.addColorStop(0.6, '#7a4a58'); q.addColorStop(1, '#a86a60'); c.fillStyle = q; c.beginPath(); P.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fill(); c.strokeStyle = '#ff8a3c'; c.lineWidth = 2.2; for (let i = 0; i < 3; i++) { c.beginPath(); let X = dx + R(-w * 0.4, w * 0.4), Y = -h * 0.95; c.moveTo(X, Y); for (let j = 0; j < 4; j++) { X += R(-6, 6); Y += h * 0.16; c.lineTo(X, Y); } c.stroke(); } c.fillStyle = '#ffd070'; c.beginPath(); c.ellipse(dx, -h, w * 0.46, 6, 0, 0, 6.3); c.fill(); c.fillStyle = '#ff7a30'; c.beginPath(); c.ellipse(dx, -h + 1, w * 0.3, 3.6, 0, 0, 6.3); c.fill(); } }, 1.4), 0, 0); ctx.restore(); if (Math.random() < 0.06) FX.bubbles(x, y - 100 * s, 1); Lumen.lamp(x, y - 100 * s, 260 * s, '#ff8a44', 1.1); }
    for (let i = 0; i < 9; i++) { const x = 9560 + i * 132; if (!seen(x, 190)) continue; const q = S.cave(x), h = q.h * (1.9 - Math.abs(i - 4) * 0.1); ctx.save(); ctx.translate(x, q.c + q.h + 20); ctx.scale(1, h / 340); ctx.globalAlpha = 0.85; blitSprite(artSprite('subrib', 170, 380, 60, 350, c => { c.lineCap = 'round'; for (const [w, col, d] of [[30, '#1f2a50', 0], [22, '#6f82b4', 0], [8, '#b4c4e8', 5]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-10 + d, 10); c.bezierCurveTo(-54 + d, -120, -10 + d, -290, 86 + d, -330); c.stroke(); } }, 1.1), 0, 0); ctx.restore(); }
  },
  ship(st, x, home) { const t = G.clock, y = SUBD.sea + Math.sin(t * 1.3) * 3; if (home && !(st.wreck.lift === 4)) return; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 0.9) * 0.012); if (home) ctx.scale(-1, 1); blitSprite(artSprite('subship', 400, 260, 200, 216, SUBart.ship, 1.25), 0, 0); if (!home) SUBart.pelican(-150, -50, t); ctx.restore(); if (!home) for (let i = 0; i < 6; i++) { const u = (t * 0.2 + i / 6) % 1; ctx.fillStyle = `rgba(245,245,250,${0.5 * (1 - u)})`; circle(x - 107 - u * 50, y - 140 - u * 80, 5 + u * 13); ctx.fill(); } },

  draw(st) {
    const t = reduceMotion ? 0 : G.clock, S = SUBD, V = Cam.view(), q = st.sq, s = st.sub, c = st.claw;
    // currents: long bubbles streaming
    for (const u of S.streams) { if (u[1] < V.x || u[0] > V.x + V.w) continue; ctx.strokeStyle = 'rgba(210,255,235,0.4)'; ctx.lineCap = 'round'; for (let i = 0; i < 22; i++) { const h = hash(i, u[0]), a = (h % 100) / 100, k = (t * 0.5 + (h >>> 8) % 100 / 100) % 1, x = u[4] ? u[0] + k * (u[1] - u[0]) : u[0] + a * (u[1] - u[0]), y = u[4] ? u[2] + a * (u[3] - u[2]) + k * u[5] * 0.6 : u[3] - k * (u[3] - u[2]); ctx.globalAlpha = Math.sin(k * 3.14) * 0.8; ctx.lineWidth = 2 + a * 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - u[4] * 0.12, y - u[5] * 0.12); ctx.stroke(); circle(x + u[4] * 0.02, y + u[5] * 0.02, 2.4 + a * 3); ctx.stroke(); } ctx.globalAlpha = 1; }
    // eels sit behind the edge of their holes
    for (const e of st.eels) if (Cam.see(e.x, e.y, 260)) { ctx.fillStyle = '#120d22'; ctx.beginPath(); ctx.ellipse(e.x, e.y, 27, 18, e.a + 1.57, 0, 6.3); ctx.fill(); const P = SUBD.eelPath(e), m = e.x > 5500 ? '#c86a9a' : e.x < 4300 ? '#d8a03c' : '#8fb84a', h = SEA.eel(P, 25, m); SUBart.eelHead(h, 21, e.st === 'out' ? 0.9 : e.st === 'warn' ? 0.5 + Math.sin(t * 40) * 0.2 : 0.1, m); }
    if (q.mode === 'wake' || q.mode === 'chase' || q.mode === 'ram' || q.mode === 'stuck' || q.mode === 'glad') this.squid(st, t);
    // the wreck
    const w = st.wreck; if (Cam.see(w.x, w.y - 200, 560)) { ctx.save(); ctx.translate(w.x, w.y); ctx.rotate(w.tilt); blitSprite(artSprite('subgalleon', 960, 520, 440, 474, SUBart.galleon, 1.15), 0, 0); const g = 0.5 + 0.5 * Math.sin(t * 3); ctx.globalAlpha = 0.5 + g * 0.3; for (const [x, y] of [[-20, -52], [30, -60], [8, -44]]) { ctx.fillStyle = '#fff6c0'; ctx.save(); ctx.translate(x, y); ctx.rotate(t + x); ctx.fillRect(-7 * g, -0.8, 14 * g, 1.6); ctx.fillRect(-0.8, -7 * g, 1.6, 14 * g); ctx.restore(); } ctx.globalAlpha = 1; ctx.restore(); Lumen.lamp(w.x - 330, w.y - 240, 170, '#ffb85c', 0.8); Lumen.lamp(w.x, w.y - 60, 120, '#ffd86a', 0.6); if (w.lift < 4) st.rings.forEach((r, i) => { const p = S.ringAt(st, i); SUBart.ring(p[0], p[1], c.hold && c.hold.kind === 'bag' && r[2] < 0); }); }
    S.land.draw();
    // the crust and the rotten walls
    for (const k of st.walls) if (Cam.see(k.x, k.y, 420)) this.wall(k, t);
    for (const k of st.clams) if (Cam.see(k.x, k.y, 90)) SUBart.clam(k.x, k.y, k.open, k.pearl, t);
    // the plug
    if (Cam.see(st.plug.x, st.plug.y, 90)) { const p = st.plug, j = p.pull && c.hold === p ? p.strain : 0; ctx.save(); ctx.translate(p.x + Math.sin(t * 60) * 3 * j - 9 * j, p.y + Math.cos(t * 53) * 2 * j); ctx.rotate(p.a); blitSprite(artSprite('subplug', 190, 190, 95, 100, SUBart.boulder, 1.25), 0, 0); ctx.restore(); if (c.hold === p) HUD.meter(p.x, p.y - 96, 84, p.strain, '#ffd76a'); }
    for (const p of st.pearls) if (!p.got && Cam.see(p.x, p.y, 20)) blitSprite(artSprite('seapearl', 24, 24, 12, 12, PICKUP_ART.pearl, 1.4), p.x, p.y + Math.sin(t * 2 + p.t) * 3);
    for (const p of st.loose) { ctx.globalAlpha = p.life < 2 ? 0.4 + 0.6 * Math.abs(Math.sin(t * 9)) : 1; blitSprite(artSprite('seapearl', 24, 24, 12, 12, PICKUP_ART.pearl, 1.4), p.x, p.y); ctx.globalAlpha = 1; }
    for (const p of st.coins) { const k = Math.cos(p.t * 5); ctx.fillStyle = '#a8690f'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 10 * Math.abs(k) + 1.6, 10.6, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = k > 0 ? '#ffd447' : '#ffb52e'; ctx.beginPath(); ctx.ellipse(p.x, p.y - 0.6, 8.6 * Math.abs(k) + 0.8, 9, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(p.x - 2 * k, p.y - 3, 2.4 * Math.abs(k), 2.6, 0, 0, 6.3); ctx.fill(); }
    for (const o of st.things) if (o.live && Cam.see(o.x, o.y, 60)) { if (o.kind === 'puffer') SUBart.puffer(o.x, o.y, 18 + 14 * Math.min(1, o.puff || (Math.abs(o.x - s.x) < 110 ? 0.3 : 0)), t + o.t, o.vx < -10 ? -1 : 1, o.puff > 0.2); else { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(Math.sin(o.t) * 0.2 + (o.thrown > 0 ? o.t * 9 : 0)); blitSprite(artSprite('subbarrel', 56, 64, 28, 36, SUBart.barrel, 1.25), 0, 0); ctx.restore(); } }
    for (const r of st.rocks) { ctx.save(); ctx.translate(r.x + (r.wait > 0 ? Math.sin(t * 60) * 2 : 0), r.y); ctx.rotate(r.a); blitSprite(artSprite('subrock' + r.i, 80, 80, 40, 40, k => Brush.rock(k, 0, r.r * 0.8, r.r * 2.1, { rock: '#6d78b8' }, r.i + 3), 1.2), 0, 0); ctx.restore(); }
    for (const a of st.anglers) if (Cam.see(a.x, a.y, 90)) a.lure = SUBart.angler(a.x, a.y, 1.12, a.face, t + a.t, a.scare > 0, a.bite > 0);
    if (st.anchor.done || q.mode === 'stuck') this.anchor(st, t);
    for (const b of st.bags) if (Cam.see(b.x, b.y, 130)) { if (!b.took) { if (b.y > 3000) { ctx.save(); ctx.translate(b.x, b.y + 62); blitSprite(artSprite('subcrate', 60, 60, 30, 52, k => Brush.crate(k, 0, 4, 48, { wood: '#b9844c' }), 1.2), 0, 0); ctx.restore(); } else { ctx.strokeStyle = '#d9c79a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(b.x, b.y + 22); ctx.lineTo(b.x + Math.sin(t) * 6, b.y + 90); ctx.stroke(); SUBart.barrel && blitSprite(artSprite('subbarrel', 56, 64, 28, 36, SUBart.barrel, 1.25), b.x + Math.sin(t) * 6, b.y + 110); } } const k = b.fill * (1 + 0.03 * Math.sin(t * 3 + b.i)); ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.sin(t * 1.4 + b.i) * 0.06 - (c.hold === b ? clamp(s.vx / 900, -0.4, 0.4) : 0)); ctx.scale(k, k); blitSprite(artSprite('subbag', 120, 140, 60, 110, SUBart.bag, 1.3), 0, 0); ctx.restore(); }
    // the fish that were stuck behind the plug
    if (st.fishBurst && st.fishBurst.t < 4) { const f = st.fishBurst; for (let i = 0; i < 34; i++) { const h = hash(i, 77), a = -0.9 + (h % 100) / 100 * 1.8, d = f.t * (260 + (h >>> 7) % 220) - (h >>> 12) % 120; if (d < 0) continue; SEA.fish(['tang', 'pink', 'blue', 'coral', 'stripe', 'violet'][i % 6], f.x - Math.cos(a) * d, f.y + Math.sin(a) * d + Math.sin(t * 6 + i) * 9, { s: 0.6 + (h >>> 5) % 10 * 0.03, face: -1 }); } }
    this.crew(st, t);
    SEA.surface(S.sea);
  },
  crew(st, t) {
    const s = st.sub, c = st.claw, q = st.sq, S = SUBD, chase = q.mode === 'chase' || q.mode === 'wake', dark = st.dk > 0.2, mood = st.hugT ? 'wow' : s.wob > 0.3 ? 'wow' : chase ? 'scared' : q.eye > 0.3 && q.mode === 'sleep' ? 'scared' : st.wreck.lift >= 3 ? 'happy' : c.hold && c.hold.need ? 'fierce' : st.pop > 0 ? 'happy' : '';
    if (st.phase === 'hang') { ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(S.crane[0], S.crane[1]); ctx.lineTo(s.x, s.y - 66); ctx.stroke(); ctx.strokeStyle = '#e0c08a'; ctx.lineWidth = 1.6; ctx.stroke(); }
    if (st.hugT) SUBart.limb([[q.x - 20, q.y - 60], [s.x - 40, s.y - 92], [s.x + 40, s.y - 88], [s.x + 92, s.y - 10], [s.x + 50, s.y + 40], [s.x - 10, s.y + 50]], 22, 7, SUBart.SQ.m);
    // the nose lamp's beam
    if (dark || st.dk > 0.05) { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.tilt); ctx.scale(s.face, 1); const g = ctx.createLinearGradient(60, 0, 330, 0); g.addColorStop(0, `rgba(255,248,200,${0.34 * Math.min(1, st.dk * 2)})`); g.addColorStop(1, 'rgba(255,248,200,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(68, -12); ctx.lineTo(340, -86); ctx.lineTo(340, 76); ctx.lineTo(68, -2); ctx.fill(); ctx.restore(); }
    SUBart.sub(s.x, s.y + (s.air ? 0 : Math.sin(t * 1.7) * 2), { tilt: s.tilt, face: s.face, prop: s.prop, wob: s.wob, wheel: (st.A ? st.A[0] * 0.8 + st.A[1] * 0.5 : 0) + s.vx * 0.002, joy: st.B || [0, 0], moods: [mood, mood], gaze: [clamp(c.ox / 100, -1, 1), clamp(c.oy / 100, -1, 1)] });
    const [ax, ay] = S.shoulder(st), g = st.phase === 'go' ? S.can(st) : null; if (g) { ctx.strokeStyle = 'rgba(255,236,170,' + (0.6 + 0.35 * Math.sin(t * 10)) + ')'; ctx.lineWidth = 3; circle(c.x, c.y, 26 + Math.sin(t * 10) * 2); ctx.stroke(); }
    SUBart.arm(ax, ay, c.x, c.y, c.shut, { lamp: true, bend: c.bend }); if (c.stuck > 0) { ctx.fillStyle = '#fff'; }
  },
  squid(st, t) {
    const q = st.sq, s = st.sub, a = q.arm, dz = q.stun > 0.3, mood = q.mode === 'stuck' ? 'sad' : q.mode === 'glad' ? (q.t < 0.4 ? 'hurt' : 'happy') : dz ? 'hurt' : 'mad', d = Math.hypot(s.x - q.x, s.y - q.y) || 1;
    if (a.st !== 'idle' && q.mode === 'chase') { const P = [], x0 = q.x - 40, y0 = q.y - 50; for (let i = 0; i <= 14; i++) { const u = i / 14; P.push([x0 + (a.x - x0) * u, y0 + (a.y - y0) * u - Math.sin(u * 3.14) * (a.st === 'hold' ? 34 + Math.sin(t * 20) * 5 : 66) + Math.sin(t * 7 + u * 8) * 9 * (1 - u) * u * 4]); } if (a.st === 'aim') { const l = P[14]; ctx.fillStyle = `rgba(255,90,70,${0.35 + 0.3 * Math.sin(t * 30)})`; circle(l[0], l[1], 34); ctx.fill(); Lumen.lamp(l[0], l[1], 120, '#ff6a4a', 1); } SUBart.limb(P, 20, 9, '#e8607a', { club: true }); }
    SUBart.squid(q.x + (dz ? Math.sin(t * 30) * 4 : 0) + (q.mode === 'stuck' ? Math.sin(t * 9) * 3 : 0), q.y + Math.sin(t * 3) * 5, { t: t * (dz ? 0.4 : 1), s: q.mode === 'stuck' || q.mode === 'glad' ? 0.92 : 1.06, mood, look: [(s.x - q.x) / d, (s.y - q.y) / d], reach: q.mode === 'chase' && !dz ? 0.6 + 0.4 * Math.sin(t * 2) : 0.1, rot: q.mode === 'chase' ? clamp((s.y - q.y) / 900, -0.2, 0.2) : 0 });
    if (dz) for (let i = 0; i < 4; i++) { const k = t * 5 + i * 1.57; ctx.fillStyle = '#ffe27a'; ctx.save(); ctx.translate(q.x - 60 + Math.cos(k) * 66, q.y - 104 + Math.sin(k) * 13); ctx.rotate(k); ctx.beginPath(); for (let j = 0; j < 10; j++) ctx.lineTo(Math.cos(j * 0.628) * (j & 1 ? 4 : 10), Math.sin(j * 0.628) * (j & 1 ? 4 : 10)); ctx.fill(); ctx.restore(); }
    Lumen.lamp(q.x - 40, q.y - 40, 260, '#ff9a7a', 0.9);
  },
  anchor(st, t) {
    const n = st.anchor, q = st.sq; if (!n.done) { const k = st.claw.hold === n ? n.strain : 0, P = []; for (let i = 0; i <= 12; i++) { const u = i / 12; P.push([q.x + 20 + (n.x + 14 - q.x) * u, q.y + 30 + (n.y + 4 - q.y - 30) * u + Math.sin(t * 5 - u * 4) * 10 * u * (1 - k)]); } SUBart.limb(P, 22, 15, SUBart.SQ.m); }
    ctx.save(); ctx.translate(n.x + (st.claw.hold === n ? Math.sin(t * 60) * 3 * n.strain + 14 * n.strain : 0), n.y); ctx.rotate(n.done ? n.a : 1.15); ctx.scale(0.8, 0.8); ctx.translate(0, 54); blitSprite(artSprite('subanchor', 110, 140, 55, 80, SUBart.anchor, 1.3), 0, 0); ctx.restore(); if (st.claw.hold === n) HUD.meter(n.x, n.y - 90, 90, n.strain, '#ffd76a');
  },
  wall(k, t) {
    // a crust of dead coral and stones across the way; it flies apart when it breaks
    const n = Math.round(k.h * 2 / 62); for (let i = 0; i < n; i++) { const h = hash(i, k.x), u = (i + 0.5) / n * 2 - 1; let x = k.up ? k.x + u * k.h : k.x + ((h % 17) - 8), y = k.up ? k.y + ((h % 17) - 8) : k.y + u * k.h, a = (h % 60) / 60, al = 1; if (k.broken) { const q = k.t, d = 160 + h % 200; al = clamp(1.6 - q, 0, 1); if (al <= 0) continue; x += (k.up ? u * 200 : d) * q; y += (k.up ? d : u * 200) * q + 60 * q * q; a += q * ((h % 9) - 4); } ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); ctx.rotate(a); blitSprite(artSprite('subwall' + i % 5, 100, 100, 50, 50, c => { Brush.rock(c, 0, 30, 84, { rock: ['#a8909c', '#8f86a8', '#9a8a90', '#b49aa0', '#8a80a0'][i % 5] }, i % 5 + 2); c.strokeStyle = '#2a2040'; c.lineWidth = 3.4; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-26, -8); c.lineTo(-8, 2); c.lineTo(-2, -14); c.lineTo(14, -4); c.lineTo(26, 10); c.moveTo(-8, 2); c.lineTo(-12, 20); c.moveTo(14, -4); c.lineTo(18, -22); c.stroke(); c.strokeStyle = 'rgba(255,190,120,0.8)'; c.lineWidth = 1.2; c.stroke(); }, 1.2), 0, 0); ctx.restore(); }
    if (!k.broken) { ctx.strokeStyle = `rgba(255,210,120,${0.35 + 0.25 * Math.sin(t * 5)})`; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.beginPath(); for (let i = -4; i <= 4; i++) { const u = i / 4 * k.h * 0.7, z = (i & 1 ? 1 : -1) * 9; ctx.lineTo(k.up ? k.x + u : k.x + z, k.up ? k.y + z : k.y + u); } ctx.stroke(); }
  },
  // in front: kelp, specks, the dark, and what to press
  top(st) {
    const t = reduceMotion ? 0 : G.clock, S = SUBD, V = Cam.view(), s = st.sub, c = st.claw, L = S.land, q = st.sq;
    for (const k of st.knots) if (Cam.see(k.x, 660, 420)) this.curtain(k, st, t);
    if (V.y < 1100) for (const [x, h] of [[3620, 360], [3980, 300], [4560, 260], [5290, 330], [5400, 300]]) SEA.kelp(x, L.y(x) + 20, h, x, ['#0f4a3a', '#1d6b48', '#4f9a4a'], 1.5);
    SEA.specks(st.dk > 0.3 ? 46 : 34, st.dk > 0.3 ? '#a8d8ff' : '#eaffff', st.dk > 0.3 ? 0.55 : 0.4);
    if (st.dk > 0.01) { const holes = [[c.x, c.y, 250, '#fff3c8', 1.5], [s.x, s.y - 10, 150, '#ffe0a0', 0.9], [s.x + s.face * 170, s.y, 190, '#fff3c8', 0.8]]; for (const a of st.anglers) if (a.lure) holes.push([a.lure[0], a.lure[1], 74, '#9affd0', 1]); if (q.mode !== 'sleep' && q.mode !== 'away') holes.push([q.x - 50, q.y, 250, '#ff9a7a', 0.9]); else if (q.eye > 0.1) holes.push([5880, 2340, 170, '#ffc24a', 0.9]); if (q.arm.st === 'aim') holes.push([q.arm.x, q.arm.y, 100, '#ff6a4a', 1]); for (const o of st.things) if (o.live) holes.push([o.x, o.y, 60, '#ffd08a', 0.6]); for (const b of st.bags) holes.push([b.x, b.y - 40, 130, '#ffb85c', 0.8]); if (V.x > 11000) holes.push([st.wreck.x - 330, st.wreck.y - 240, 210, '#ffb85c', 1], [st.wreck.x, st.wreck.y - 60, 170, '#ffd86a', 0.9]); if (q.mode === 'stuck') holes.push([st.anchor.x, st.anchor.y, 130, '#ffe0a0', 0.9]); if (V.y + V.h > 2900 && V.x < 11000 && !Lumen.on()) for (const x of [8150, 8420, 8640, 8900, 9180, 9330]) holes.push([x, L.y(x) - 100, 240]); SEA.dark(st.dk, holes); }
    // what to press
    if (st.phase !== 'go' || G.mode !== 'play') return; const pl = S.plan(st), z = [[s.x + 66, s.y - 64], [s.x - 66, s.y - 64]], say = (id, w, str) => HUD.prompt(id, w, str, { at: z[id] });
    if (st.t < 9 && st.got === 0) { say(0, ['left', 'right'], 'Steer'); say(1, ['left', 'right'], 'Reach!'); }
    if (pl.why === 'pull') { say(0, pl.sx < s.x ? 'left' : 'right', 'Pull!'); say(1, pl.sx < s.x ? 'left' : 'right', 'Pull!'); } else if (!c.hold && S.can(st)) say(1, 'act', pl.why === 'pinch' ? 'Pinch it!' : 'Grab'); else if (pl.why === 'throw') say(1, 'act', 'Throw!');
    if (pl.turbo && pl.why === 'go' && st.walls.some(w => !w.broken && Math.hypot(w.x - s.x, w.y - s.y) < 420)) say(0, 'act', 'Turbo!');
    if (pl.why === 'plug' && Math.abs(s.x - 2975) < 200) HUD.point(st.plug.x - 54, st.plug.y - 16, { id: 1 }); else if (pl.why === 'knot') HUD.point(pl.tx, pl.ty - 22, { id: 1 }); else if (pl.why === 'anchor') HUD.point(st.anchor.x, st.anchor.y - 40, { id: 1 }); else if (pl.why === 'bag') HUD.point(pl.bag.x, pl.bag.y - 60, { id: 1 }); else if (pl.why === 'hook') HUD.point(pl.tx, pl.ty - 26, { col: C.gold }); else if (pl.why === 'pinch') HUD.point(q.arm.x, q.arm.y - 22, { id: 1 });
  },
  // a curtain of kelp, tied with a glowing knot
  curtain(k, st, t) {
    const L = SUBD.land, e = k.open * k.open * (3 - 2 * k.open), hold = st.claw.hold === k ? k.strain : 0; for (let i = 0; i < 9; i++) { const u = i - 4, x = k.x + u * 13 * (1 - e) + Math.sign(u || (i & 1 ? 1 : -1)) * e * (110 + Math.abs(u) * 26), y1 = SUBD.foot(x) + 12, y0 = SUBD.sea + 12, P = []; for (let j = 0; j <= 16; j++) { const v = j / 16, y = y1 + (y0 - y1) * v, pinch = (1 - e) * Math.exp(-(((y - k.y) / 70) ** 2)); P.push([x + (k.x - x) * pinch * 0.86 - hold * 40 * Math.exp(-(((y - k.y) / 120) ** 2)) + Math.sin(t * 0.9 + i + v * 5) * 7 * (1 - pinch), y]); }
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const pal = [['#174f3a', '#3f9a56', '#a8d862'], ['#1b5a44', '#57ad58', '#c4e27a'], ['#14463e', '#2f8a5c', '#8fce66']][i % 3]; ctx.strokeStyle = pal[0]; ctx.lineWidth = 9; ctx.beginPath(); P.forEach(p => ctx.lineTo(p[0], p[1])); ctx.stroke(); ctx.strokeStyle = pal[1]; ctx.lineWidth = 5.4; ctx.stroke(); ctx.fillStyle = pal[1]; ctx.beginPath(); P.forEach(([a, b], j) => { if (j < 1 || j > 15) return; const d = (j + i) & 1 ? 1 : -1, l = 30 + (i * 7 + j * 5) % 12; ctx.moveTo(a, b); ctx.quadraticCurveTo(a + d * l * 0.5, b - 15, a + d * l, b - 5 + Math.sin(t * 1.4 + j) * 4); ctx.quadraticCurveTo(a + d * l * 0.5, b + 6, a, b + 4); }); ctx.fill(); ctx.strokeStyle = pal[2]; ctx.lineWidth = 1.6; ctx.beginPath(); P.forEach(p => ctx.lineTo(p[0] + 1.4, p[1])); ctx.stroke(); }
    if (!k.done) { const x = k.x - hold * 40, y = k.y, g = ctx.createRadialGradient(x, y, 4, x, y, 60); g.addColorStop(0, 'rgba(240,255,170,0.7)'); g.addColorStop(1, 'rgba(220,255,140,0)'); ctx.fillStyle = g; ctx.fillRect(x - 60, y - 60, 120, 120); for (const [w, col] of [[17, '#3f5a1c'], [11, '#e8d85a'], [3.4, '#fffbd0']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(x - 11, y - 2, 12, 9, 0.5, 0, 6.3); ctx.moveTo(x + 23, y - 2); ctx.ellipse(x + 11, y - 2, 12, 9, -0.5, 0, 6.3); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 24, y + 5); ctx.lineTo(x + 24, y + 5); ctx.stroke(); } if (st.claw.hold === k) HUD.meter(x, y - 44, 70, k.strain, '#ffd76a'); }
  },
};
