/* Pip & Bo - Level 21-4 Paper Plane Race (versus, World 21 Sky Kingdom). Rebuilt Dec 2026: five long races through real land.

   Gavyn's pick: "Each player throws and then flies their own paper plane. Glide physics: dive for speed, climb for height,
   warm air lifts you, rings give a burst, birds and kites are in the way. First through the finish wins the round."

   Best of 5. Every round is another place (PP_RACES): Windmill Valley, Kite Town, Red Canyon, Storm Sea, Castle in the Clouds.
   A race: hold the action to pull the slingshot (the power swings), let go in the gold; then tilt with up and down.
     dive = speed, climb = height; too slow while climbing = the nose drops (stall)
     skim    close over ground, roofs or water: the air carries you, faster and faster
     slip    right behind the other plane: you are pulled along
     warm air lifts, gold rings push (three rings = one more roll)
     roll    the action, 3 a race: a burst that breaks birds, kites and washing, and barges the other plane aside
   Land never stops a plane, it slides along it (scrape, slower). Hard things are a bump, then 0.9 s of fluttering through.
   The one behind gets a tailwind that grows with the gap; more than PP.gap px behind and the wind carries them along.
   Behind in the match: one roll more for each round.

   Land of a race (c.land): crag (js/crag.js: hills, cliffs, arches), rects (houses, walls, bridges) and a sea (water or
   cloud that moves). ppPush() moves a plane out of it, ppFloor() is what lies under it. Things to dodge: c.obs, each with
   hits(o, t) = the circles it is made of. MODES.paperplane.free() is what the computer brain asks: is it clear there, then? */
'use strict';

const PP = {
  H: 1200, r: 13, top: 60, runout: 900,
  g: 600, drag: 0.72, cruise: 345, sink: 26, min: 150, max: 760, turn: 2.5, rest: 0.05, ang: 1.05, stall: 195,
  swing: 0.75, gold: 0.86, throw0: 240, throw1: 560, auto: 4,
  rolls: 3, rollT: 0.62, rollV: 110, ring: 150, ringR: 46, skim: 66, skimV: 290, skimMax: 530, slipV: 230,
  bump: 0.55, imm: 0.9, gap: 940, tail0: 380,
};
const ppPing = t => { const u = (t / PP.swing) % 2; return u <= 1 ? u : 2 - u; };
// what the planes are made of
const PP_INK = [{ a: '#ec8648', b: '#fbdcb4', c: '#bf572c', d: '#4e2010', wake: '#ffcfa6' }, { a: '#6595d6', b: '#d6e3f0', c: '#3a63a8', d: '#182a52', wake: '#b8d2f2' }];

/* ---------- the land ---------- */
const ppWave = (s, x, t) => s.y + Math.sin(x * 0.011 + t * 1.3) * s.a + Math.sin(x * 0.0047 - t * 0.8) * s.a * 0.9 + Math.sin(x * 0.023 + t * 2.1) * s.a * 0.24;
// the highest thing under a plane at x that is not above y
function ppFloor(c, x, y, t) {
  let f = c.crag && c.crag.floor && x > c.crag.floor[0][0] ? c.crag.y(x) : Infinity; if (c.sea) f = Math.min(f, ppWave(c.sea, x, t));
  for (const q of c.rects) if (x > q.x && x < q.x + q.w && q.y > y - 4 && q.y < f) f = q.y;
  return f;
}
const ppNear = (c, x) => c.rects.filter(q => x > q.x - 40 && x < q.x + q.w + 40);
// out of the land: moves o = { x, y } and returns { nx, ny, sea } or null
function ppPush(c, o, t) {
  const r = PP.r; let hit = c.crag ? c.crag.push(o, r) : null;
  for (const q of c.rects) {
    if (o.x < q.x - r || o.x > q.x + q.w + r || o.y < q.y - r || o.y > q.y + q.h + r) continue;
    const l = o.x - q.x + r, u = o.y - q.y + r, d = q.y + q.h + r - o.y, m = Math.min(l, u, q.hang || q.free ? d : 1e9);
    if (m === l && l < 60) { o.x = q.x - r; hit = { nx: -1, ny: 0, down: q.hang || (d < u && q.free) }; } else if (m === d) { o.y = q.y + q.h + r; hit = { nx: 0, ny: 1 }; } else { o.y = q.y - r; hit = { nx: 0, ny: -1 }; }
  }
  if (c.sea) { const y = ppWave(c.sea, o.x, t) - r + 4; if (o.y > y) { o.y = y; hit = { nx: 0, ny: -1, sea: true }; } }
  return hit;
}
function ppSolid(c, x, y, t, r) {
  if (y < PP.top) return true; if (c.crag && c.crag.hit(x, y, r)) return true; if (c.sea && y > ppWave(c.sea, x, t) - r) return true;
  for (const q of c.rects) if (x > q.x - r && x < q.x + q.w + r && y > q.y - r && y < q.y + q.h + r) return true; return false;
}

/* ---------- things in the way: what they are made of at round time t ---------- */
const ppAge = (o, t) => (o.t0 === undefined || o.t0 === null ? -1 : t - o.t0);
const PP_HITS = {
  bird: (o, t) => [[o.x - (o.v || 0) * Math.max(0, ppAge(o, t)), o.y + Math.sin(t * 2.2 + o.ph) * o.amp, 17]],
  kite: (o, t) => [[o.x + Math.sin(t * 0.9 + o.ph) * 26, o.y + Math.sin(t * 1.5 + o.ph) * 22, 24]],
  bats: (o, t) => [0, 1, 2, 3, 4].map(i => [o.x + Math.cos(t * 1.7 + i * 1.26) * 52, o.y + Math.sin(t * 2.3 + i * 1.26) * 38, 13]),
  wash: o => { const n = Math.round(o.w / 34); return Array.from({ length: n + 1 }, (_, i) => [o.x + i * o.w / n, o.y + 20 + Math.sin(i / n * 3.14) * 18, 17]); },
  balloon: (o, t) => [[o.x, o.y + Math.sin(t * 0.7 + o.ph) * 16, 58]],
  lantern: (o, t) => [[o.x + Math.sin(t + o.ph) * 8, o.y + Math.sin(t * 0.8 + o.ph) * 14, 24]],
  mill: (o, t) => { const L = []; for (let k = 0; k < 4; k++) { const a = o.a + t * o.v + k * 1.5708; for (let u = 0.32; u < 1.01; u += 0.17) L.push([o.x + Math.cos(a) * o.r * u, o.y + Math.sin(a) * o.r * u, 15]); } return L; },
  bell: (o, t) => { const a = Math.sin(t * 1.9 + o.ph) * 0.6; return [[o.x + Math.sin(a) * 74, o.y + Math.cos(a) * 74, 42]]; },
  dragon: (o, t) => { const L = [], s = ppAge(o, t); if (s < 0) return L; for (let i = 0; i < 15; i++) { const q = ppDragon(o, s, i); L.push([q[0], q[1], i ? 27 : 38]); } return L; },
  rock: (o, t) => { const s = ppAge(o, t) - 0.75; return s < 0 || s > 2.4 ? [] : [[o.x, o.y + 820 * s * s, o.s * 0.46]]; },
  mast: o => { const L = []; for (let y = o.y - o.h; y < o.y - 6; y += 26) L.push([o.x, y, 13]); for (const [k, w] of [[0.34, 62], [0.72, 78]]) for (let d = -w; d <= w; d += 26) L.push([o.x + d, o.y - o.h * k - 12, 24]); return L; },
  bolt: (o, t) => { const q = ((t + o.ph) % o.every) - 1.25; if (q < 0 || q > 0.16) return []; const L = []; for (let y = 60; y < 1010; y += 44) L.push([o.x, y, 34]); return L; },
  whale: (o, t) => { const s = ppAge(o, t); if (s < 0 || s > 3.4) return []; const q = ppWhale(o, s); return [-0.34, 0, 0.34].map(k => [q.x + Math.cos(q.a) * 560 * k * o.s, q.y + Math.sin(q.a) * 560 * k * o.s + 40 * o.s, 86 * o.s]); },
  gate: (o, t) => { const y = ppGate(o, t), L = []; for (let q = o.y0; q < y; q += 24) L.push([o.x, q, 15]); return L; },
};
const PP_SOFT = { bird: 1, kite: 1, bats: 1, wash: 1, lantern: 1 };
const PP_WORD = { balloon: 'Boing!', mill: 'Whack!', bell: 'BONG!', dragon: 'Boing!', rock: 'Bonk!', mast: 'Crunch!', bolt: 'ZAP!', whale: 'Boing!', gate: 'Clang!', bird: 'Honk!', kite: 'Snag!', bats: 'Eek!', wash: 'Socks!', lantern: 'Poof!' };
function ppDragon(o, s, i) { const u = s * 1.0 - i * 0.075, x = o.x - 330 * s + i * 34; return [x, o.y + Math.sin(u * 2.1) * 150 + Math.sin(u * 0.9) * 50, Math.atan2(Math.cos(u * 2.1) * 315 + Math.cos(u * 0.9) * 45, -340)]; }
function ppWhale(o, s) { const u = s / 3.4; return { x: o.x + (u - 0.5) * 520, y: o.y - Math.sin(u * 3.1416) * 430 + 90, a: (u - 0.5) * 1.9 }; }
const ppGate = (o, t) => o.y0 + (o.y1 - o.y0) * clamp(0.5 + 0.72 * Math.sin(t * o.v + o.ph), 0.04, 0.96);
// is it clear at (x, y) at time t? 0 clear, 1 something a roll breaks, 2 hard
function ppFree(c, x, y, t, r = PP.r + 5) {
  if (ppSolid(c, x, y, t, r)) return 2; let k = 0;
  for (const o of c.obs) { if (o.gone || Math.abs(o.x - x) > (o.wide || 260)) continue; const s = PP_SOFT[o.k]; if (s && k) continue; for (const [a, b, q] of PP_HITS[o.k](o, t)) if ((a - x) * (a - x) + (b - y) * (b - y) < (q + r) * (q + r)) { k = s ? 1 : 2; break; } if (k === 2) return 2; }
  return k;
}

/* ---------- the five races ---------- */
// what grows: one entry for every stretch of land that is free for it (nothing big stands before a barn, a bridge or the finish)
const ppGrow = (free, o) => free.map(([from, to]) => Object.assign({}, o, { from, to }));
const ppTrees = (kinds, leaf, s, every, free) => ppGrow(free, { every, up: 0.88, box: 170, s, paint: (c, z, R) => { const k = R.pick(kinds); SkyInk.qb(c, 'tree', 0, 3, z * (k === 'poplar' ? 1.2 : 1), { leaf: R.pick(leaf), trunk: k === 'birch' ? '#cfc6b4' : '#6b523e' }, R.int(1, 9), k); } });
const ppBush = (leaf, s, every, free) => ppGrow(free, { every, up: 0.82, box: 60, s, paint: (c, z, R) => SkyInk.qb(c, 'bush', 0, 3, z, { leaf: R.pick(leaf) }, R.int(1, 9)) });
const ppStones = (col, s, every, free = [[-1e9, 1e9]]) => ppGrow(free, { every, up: 0.8, box: 60, s, paint: (c, z, R) => SkyInk.qb(c, 'rock', 0, 4, z * 1.5, { mid: R.pick(col) }, R.int(1, 9)) });
const PP_RACES = [
  { key: 'valley', name: 'Windmill Valley', len: 10900, sky: ['valley', 'midday'], start: [270, 520, 640], music: 1,
    crag: () => ({ floor: [[-300, 800], [120, 790], [420, 800], [760, 960], [1250, 1090], [1750, 1060], [2250, 960], [2650, 930], [3050, 1010], [3500, 1070], [3850, 960], [4150, 800], [4420, 770], [4750, 880], [5150, 1050], [5600, 1080], [6900, 1080], [7250, 1010], [7600, 880], [7900, 850], [8250, 960], [8550, 1060], [9350, 1070], [9750, 1010], [10200, 1000], [12400, 1000]],
      grow: [...ppTrees(['oak', 'poplar', 'oak', 'birch', 'pine'], ['#6f8b45', '#8a9a4c', '#5f7d46', '#b58a48'], [72, 132], 175, [[-380, 110], [470, 1180], [1560, 2440], [2790, 3780], [3990, 4640], [4990, 5560], [6860, 7320], [7520, 7930], [8230, 8540], [9290, 9440], [9620, 10780]]), ...ppBush(['#6a8444', '#7f9148'], [18, 34], 110, [[-380, 5600], [6850, 8580], [9270, 10800]]), ...ppStones(['#a3937c', '#b0a084'], [12, 26], 420)] }),
    rects: [[5700, 800, 1040, 38, 'viaduct'], [8640, 780, 560, 34, 'barn']],
    build(c, A, R) {
      c.ups.push([3880, 820, 130], [7420, 760, 130], [1300, 700, 140], [9500, 800, 120]);
      A('mill', 2620, 740, { r: 172, v: 0.75, a: R(0, 1.5), foot: 935 }); A('mill', 4820, 640, { r: 188, v: -0.85, a: R(0, 1.5), foot: 905 }); A('mill', 8080, 640, { r: 180, v: 0.95, a: R(0, 1.5), foot: 890 });
      A('balloon', 1820, R(430, 520), { pal: 0 }); A('balloon', 6200, R(440, 520), { pal: 1 }); A('balloon', 9900, R(500, 600), { pal: 2 }); A('kite', 1300, 640, { col: 1, foot: 1085 }); A('kite', 7050, R(560, 680), { col: 2, foot: 1040 });
      const gy = R(520, 640); for (let i = 0; i < 7; i++) A('bird', 5000 + Math.abs(i - 3) * 62 + 240, gy + (i - 3) * 56, { v: 130, at: 3500, amp: 7, flock: true });
      for (let i = 0; i < 4; i++) A('bird', 8860 + i * 90, 930 + (i % 2) * 60, { amp: 12, hen: true });
      c.rings.push([900, 720], [1560, 900], [2200, 800], [3300, 900], [3560, 900], [4300, 600], [5500, 900], [5980, 940], [6220, 960], [6460, 940], [6220, 660], [7760, 640], [8720, 930], [9100, 930], [8900, 640], [10100, 820], [10450, 760]);
      c.folk.push([1440, 0], [1500, 0], [2900, 0], [7000, 0], [7060, 0]);
    } },
  { key: 'town', name: 'Kite Town', len: 11000, sky: ['town', 'sunset'], dim: true, start: [250, 440, 560], music: 2,
    houses: [[-300, 800, 700, 0], [980, 600, 860, 2], [1760, 480, 690, 1], [3380, 540, 830, 3], [3920, 420, 640, 4], [5700, 480, 900, 0], [6180, 420, 740, 2], [8300, 600, 850, 1], [9080, 540, 720, 3]],
    rects: [[-400, 1100, 13000, 200, 'street'], [2760, 780, 620, 120, 'span', 4], [6600, 690, 740, 120, 'span', 1], [7700, 380, 170, 170, 'clock'], [7700, 830, 170, 280, 'clockfoot']],
    lofts: [[-60, 130, 74, 2], [1160, 150, 82, 4], [1960, 120, 70, 0], [3790, 128, 78, 1], [4060, 150, 84, 2], [5800, 140, 80, 3], [6250, 120, 70, 1], [8420, 150, 84, 3], [9180, 130, 72, 0]],   // [x, w, h, front] at the back of the roofs
    build(c, A, R, five) {
      c.ups.push([2140, 560, 90, 690], [4200, 500, 90, 640], [1480, 700, 80, 860], [6420, 560, 90, 740], [9400, 560, 90, 720], [5000, 800, 130]);
      A('wash', 700, five(720, 780), { w: 210 }); A('wash', 2330, 860, { w: 330 }); A('wash', 2360, five(560, 640), { w: 300 }); A('wash', 4440, 780, { w: 260 }); A('wash', 7430, five(600, 700), { w: 220 });
      A('kite', 1560, R(560, 660), { col: 0, foot: 860 }); A('kite', 3620, R(500, 600), { col: 2, foot: 830 }); A('kite', 5960, R(560, 660), { col: 1, foot: 900 }); A('kite', 8640, R(520, 640), { col: 2, foot: 850 });
      A('dragon', 6300, R(560, 640), { at: 4150, wide: 1500 }); A('bell', 7785, 560, { });
      for (let i = 0; i < 6; i++) A('lantern', 6720 + i * 100, 932 + (i % 2) * 56, { hung: 810 }); for (let i = 0; i < 4; i++) A('bird', 8120 + i * 60, 560 + i * 46, { v: 110, at: 6700, amp: 12 });
      for (let i = 0; i < 5; i++) A('lantern', 10050 + i * 150, 660 + (i % 3) * 120, { });
      c.rings.push([820, 900], [1300, 760], [2560, 1000], [2860, 1000], [3100, 1000], [2700, 640], [4000, 520], [4700, 900], [5000, 980], [5300, 900], [6340, 620], [6860, 1010], [7100, 1010], [7560, 760], [8200, 780], [8900, 960], [9700, 900], [10300, 960]);
      c.folk.push([560, 1100], [640, 1100], [1660, 1100], [2500, 1100], [3000, 1100], [4600, 1100], [4660, 1100], [5300, 1100], [7500, 1100], [8100, 1100], [9760, 1100], [10200, 1100]);
      c.stalls.push([730, 0], [2620, 1], [4860, 2], [5460, 0], [7560, 1], [8020, 2], [9860, 0]);
    } },
  { key: 'canyon', name: 'Red Canyon', len: 11200, sky: ['gulch', 'noon'], start: [260, 340, 460], music: 3,
    // (behind whoever flies: what the table rocks stand on, and the jambs of the caves)
    legs: [[[1530, 620], [1760, 620], [1730, 760], [1750, 900], [1800, 1110], [1480, 1110], [1540, 900], [1560, 760]], [[5380, 560], [5600, 560], [5575, 720], [5600, 860], [5660, 1100], [5310, 1100], [5380, 860], [5400, 720]], [[9720, 540], [9900, 540], [9880, 660], [9900, 800], [9950, 1010], [9660, 1010], [9720, 800], [9735, 660]],
      ...[[2770, -200, 1080], [4560, -200, 960], [6190, -200, 1130], [8980, -200, 1130]].map(([x, a, b]) => [[x - 20, a], [x + 190, a], [x + 160, a + 260], [x + 128, (a + b) / 2], [x + 150, b - 190], [x + 196, b], [x - 44, b], [x + 14, b - 190], [x + 26, (a + b) / 2], [x + 6, a + 260]])],
    // (each fall leaps off a lip of the cliff beside it)
    crag: () => ({ floor: [[-300, 620], [60, 600], [430, 610], [560, 760], [640, 960], [1000, 1080], [1700, 1060], [2100, 940], [2450, 900], [2900, 1010], [3500, 1060], [4100, 980], [4500, 860], [4900, 830], [5300, 930], [5800, 1060], [6500, 1090], [7000, 1010], [7500, 900], [7900, 870], [8300, 980], [8800, 1080], [9500, 1060], [9900, 960], [10300, 900], [12600, 900]],
      roofs: [[[2554, -400], [2560, 12], [2592, 42], [2650, 50], [2706, 34], [2744, 62], [2820, 200], [3050, 520], [3400, 640], [3800, 600], [4200, 470], [4500, 380], [4700, 100], [4800, -400]], [[5894, -400], [5900, 10], [5930, 44], [5992, 50], [6050, 32], [6086, 66], [6150, 260], [6400, 560], [6800, 660], [7200, 560], [7600, 470], [8000, 480], [8350, 620], [8700, 660], [9000, 420], [9112, 70], [9150, 34], [9212, 50], [9280, 44], [9304, 12], [9310, -400]]],
      rocks: [[[1250, 640], [1480, 560], [1800, 560], [2020, 650], [1800, 720], [1480, 730]], [[5120, 560], [5400, 500], [5720, 540], [5820, 620], [5500, 680], [5200, 650]], [[9560, 560], [9800, 500], [10060, 560], [9820, 640]]],
      grow: [...ppGrow([[-400, 120], [470, 2540], [4760, 5880], [9340, 11080]], { every: 170, up: 0.88, box: 120, s: [54, 108], paint: (c, z, R) => West.cactus(c, z, R) }), ...ppGrow([[-400, 2560], [4740, 5900], [9320, 12600]], { every: 120, up: 0.8, box: 60, s: [15, 28], paint: (c, z, R) => (R() < 0.45 ? West.agave(c, z, R) : West.scrub(c, z, R)) }), ...ppGrow([[2900, 4640], [6300, 9000]], { every: 190, up: 0.8, box: 70, s: [20, 48], paint: (c, z, R) => PPart.shroom(c, z, R) }), ...ppStones(['#b9653f', '#c67a50'], [14, 28], 230),
        { every: 130, up: -0.72, box: 80, s: [26, 66], paint: (c, z, R) => PPart.tooth(c, z, R, '#9c5236') }] }),
    rects: [], caves: [[2860, 4640], [6240, 9040]],
    build(c, A, R, five) {
      c.ups.push([2260, 700, 130], [4640, 640, 120], [7640, 700, 110], [10020, 700, 120], [900, 760, 120]);
      c.falls.push([2620, 90, 900], [5960, 90, 1070], [9240, 100, 1070]);
      for (const x of [6560, 6820, 7080, 7340, 7900, 8200, 8480]) A('rock', x + R(-40, 40), 0, { s: five(56, 86), at: x - 760, roof: true });
      A('bats', 3300, R(800, 860), {}); A('bats', 3950, R(740, 800), {}); A('bats', 8650, R(840, 900), {}); for (let i = 0; i < 3; i++) A('bird', 1300 + i * 130, 440 + i * 40, { amp: 18, vulture: true }); for (let i = 0; i < 3; i++) A('bird', 5300 + i * 130, R(380, 440), { amp: 18, vulture: true });
      A('kite', 9700, 420, { col: 0, foot: 520 });
      c.rings.push([760, 700], [1500, 880], [1800, 880], [1640, 460], [2420, 780], [3120, 820], [3560, 860], [4050, 780], [4850, 660], [5450, 820], [5420, 400], [6260, 860], [6900, 860], [7560, 700], [8050, 700], [8560, 860], [9060, 860], [9820, 820], [10400, 720]);
      c.crystals.push([3080, 1030], [3300, 1040], [3560, 1056], [3860, 1024], [4180, 962], [6380, 1086], [6600, 1080], [6900, 1026], [7220, 960], [7480, 908], [7760, 884], [8060, 900], [8380, 1000], [8700, 1066], [8900, 1078]);
    } },
  { key: 'storm', name: 'Storm Sea', len: 11400, sky: ['stormsea', 'squall'], dim: true, start: [260, 330, 450], music: 4, sea: { y: 1010, a: 26, kind: 'water' },
    legs: [[[5540, 600], [5760, 600], [5720, 800], [5752, 1000], [5790, 1300], [5480, 1300], [5540, 1000], [5570, 800]], [[6280, 600], [6500, 600], [6470, 800], [6500, 1000], [6560, 1300], [6240, 1300], [6290, 1000], [6310, 800]]],
    crag: () => ({ floors: [[[-400, 640], [120, 620], [420, 640], [520, 800], [620, 1100], [700, 1400]]], rocks: [[[2850, 1300], [2900, 1000], [2960, 860], [3040, 760], [3130, 800], [3200, 960], [3270, 1300]], [[5470, 610], [5560, 500], [5760, 440], [6020, 420], [6280, 450], [6480, 520], [6560, 620], [6440, 690], [6240, 660], [6010, 620], [5780, 660], [5600, 690]], [[9000, 1300], [9080, 1000], [9180, 800], [9290, 860], [9380, 1300]]],
      grow: ppStones(['#777c80', '#8b8c86'], [12, 26], 150) }),
    rects: [],
    build(c, A, R) {
      A('mast', 1750, 985, { h: 300, ship: 0 }); A('mast', 4180, 985, { h: 380, ship: 1 }); A('mast', 4420, 985, { h: 330, ship: 1, second: true }); A('mast', 7800, 985, { h: 320, ship: 2 });
      for (const [x, e] of [[2400, 3.1], [3600, 2.7], [5150, 3.3], [6900, 2.6], [8500, 2.9], [9750, 2.5]]) A('bolt', x + R(-60, 60), 0, { every: e, ph: R(0, 3) });
      A('whale', 7250, 1010, { at: 6150, s: 0.9, wide: 700 }); A('whale', 10250, 1010, { at: 9050, s: 0.7, wide: 700 });
      c.spouts.push([3420, 95], [8650, 95]); c.ups.push([1180, 700, 140], [5250, 620, 120], [6750, 700, 140], [10000, 700, 120]);
      for (let i = 0; i < 3; i++) A('bird', 2050 + i * 100, 620 + i * 50, { amp: 24, gull: true }); for (let i = 0; i < 4; i++) A('bird', 8150 + i * 90, 560 + (i % 2) * 100, { v: 60, at: 6900, amp: 24, gull: true });
      c.rings.push([850, 780], [1300, 900], [1500, 900], [2300, 760], [3050, 620], [3800, 860], [4800, 880], [5100, 880], [5850, 820], [6100, 820], [6000, 330], [6900, 860], [7450, 520], [8050, 900], [8450, 900], [9230, 660], [9800, 860], [10350, 560], [10900, 800]);
      for (let i = 0; i < 12; i++) c.buoys.push(1000 + i * 860);
    } },
  { key: 'castle', name: 'Castle in the Clouds', len: 11600, sky: ['palace', 'firstlight'], start: [250, 300, 420], music: 5, sea: { y: 1120, a: 16, kind: 'cloud' },
    crag: () => ({ rocks: [[[-500, 560], [430, 556], [470, 600], [300, 780], [60, 900], [-300, 820]], [[1240, 800], [1840, 792], [1890, 840], [1650, 960], [1480, 1010], [1300, 900]], [[2300, 560], [2760, 552], [2800, 590], [2600, 700], [2480, 740], [2350, 650]], [[3300, 860], [5300, 852], [5360, 900], [5000, 1040], [4300, 1070], [3600, 1040]], [[5800, 600], [6180, 592], [6220, 640], [6020, 740], [5860, 700]], [[6700, 560], [8700, 552], [8760, 600], [8300, 760], [7600, 800], [6900, 740]], [[9500, 860], [9820, 852], [9860, 890], [9680, 990], [9560, 950]]],
      grow: [...ppTrees(['poplar', 'oak', 'pine', 'blossom'], ['#93984c', '#7d8a46', '#b08a48'], [62, 108], 190, [[-480, 110], [1300, 1440], [1680, 1800], [2340, 2740], [3340, 3560], [4800, 5280], [5840, 5930], [6740, 7020], [8260, 8680], [9540, 9800]]), ...ppBush(['#7d8a46', '#9a9a50'], [16, 30], 120, [[-480, 3560], [4790, 7030], [8250, 9900]]),
        { every: 80, up: -0.35, box: 90, s: [26, 78], paint: (c, z, R) => { c.scale(1, -1); SkyInk.vine(c, 0, -3, z, SkyInk.ROCK.dawn, R.int(1, 30)); } }] }),
    rects: [[3600, 60, 120, 380, 'wall', 1], [3600, 700, 120, 162, 'wall'], [4650, 60, 120, 470, 'wall', 1], [4650, 770, 120, 92, 'wall'], [7060, -40, 130, 270, 'wall', 1], [7060, 460, 130, 100, 'wall'], [8100, -40, 130, 200, 'wall', 1], [8100, 400, 130, 160, 'wall']],
    build(c, A, R) {
      A('gate', 3660, 0, { y0: 440, y1: 700, v: 1.5, ph: R(0, 6) }); A('gate', 4710, 0, { y0: 530, y1: 770, v: 1.7, ph: R(0, 6) }); A('gate', 7125, 0, { y0: 230, y1: 460, v: 1.7, ph: R(0, 6) }); A('gate', 8165, 0, { y0: 160, y1: 400, v: 1.9, ph: R(0, 6) });
      A('mill', 1560, 560, { r: 170, v: 0.9, a: 0, foot: 796 }); A('mill', 9300, 700, { r: 190, v: -1, a: 0, foot: 1096, isle: true }); A('mill', 10150, 640, { r: 190, v: 1.1, a: 0, foot: 1096, isle: true });
      A('balloon', 900, R(640, 720), { pal: 3 }); A('balloon', 2960, R(480, 560), { pal: 1 }); A('balloon', 5560, R(620, 700), { pal: 0 }); A('bell', 5990, 330, {});
      const gy = R(700, 780); for (let i = 0; i < 7; i++) A('bird', 6700 + Math.abs(i - 3) * 62, gy + 130 + (i - 3) * 50, { v: 120, at: 5000, amp: 7, flock: true });
      for (const [x, y] of [[4000, 740], [4250, 640], [4480, 760], [7500, 420], [7800, 330]]) A('lantern', x, y, {});
      c.falls.push([5330, 70, 1130, 872], [8736, 80, 1130, 590]); c.ups.push([1080, 760, 110], [2150, 640, 120], [3180, 800, 110], [5620, 760, 110], [6480, 620, 120], [9000, 900, 110]);
      c.rings.push([700, 460], [1240, 640], [2060, 760], [2560, 440], [3060, 740], [3480, 600], [4120, 560], [4560, 660], [5200, 760], [5900, 480], [6420, 480], [6940, 360], [7400, 400], [7980, 280], [8500, 300], [8900, 560], [9100, 880], [9600, 700], [9900, 960], [10500, 820], [11000, 760]);
      for (const x of [3400, 3800, 4500, 4900, 5150, 6850, 7300, 7700, 8400, 8600]) c.folk.push([x, 0]);
    } },
];
(() => {
  const LV = LEVELS.find(l => l.name === 'Paper Plane Race');
  for (const k of ['map', 'rooms', 'signs', 'howTo', 'legend', 'switches']) delete LV[k];
  Object.assign(LV, {
    mode: 'paperplane', drawn: true, loadScene: 'w21race', ownStep: true, noTiles: true, big: true, outfit: 'paperpilots', recordName: 'Paper Plane Race 2',
    cam: { zoom: 1.12, min: 0.66, leash: false }, match: { bestOf: 5, roundTime: 75 }, act: { label: 'roll' },
    map: Array.from({ length: PP.H / T }, (_, y) => (y === 14 ? '....1..2' : '........') + '.'.repeat(412)),
    legend: { pip: '<kbd>W</kbd><kbd>S</kbd> nose up / down', bo: '<kbd>↑</kbd><kbd>↓</kbd> nose up / down', pad: 'stick ▲ ▼ nose up / down,' },
    howTo: ['Hold the action, let go in the gold: off you fly.', 'Dive for speed, climb for height. Skim the ground to go faster.', 'The action rolls: smash birds and barge your friend.'],
    tip: 'Stay close behind the other plane: it pulls you along.', signs: [], switches: {},
  });
})();
defineOutfitPart('paperhat', { layer: 'head', lift: 13, draw({ g, face, t }, o) {
  g.save(); g.translate(face * 0.6, -24.5); g.rotate(Math.sin(t * 5) * 0.03); g.lineJoin = 'round';
  g.fillStyle = '#f4f1e6'; g.beginPath(); g.moveTo(-10, 0); g.lineTo(0, -15); g.lineTo(10, 0); g.closePath(); g.fill(); g.fillStyle = '#dcd8cc'; g.beginPath(); g.moveTo(0, -15); g.lineTo(-10, 0); g.lineTo(-1, 0); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(70,70,90,0.55)'; g.lineWidth = 0.8; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(1.4 + i * 0.3, -10 + i * 2.4); g.lineTo(3 + i * 1.6, -10 + i * 2.4); g.stroke(); }
  g.fillStyle = o.col; g.beginPath(); g.moveTo(-14, -1); g.quadraticCurveTo(0, -6.5, 14, -1); g.lineTo(10.5, 3.6); g.quadraticCurveTo(0, 0.4, -10.5, 3.6); g.closePath(); g.fill(); g.strokeStyle = 'rgba(40,30,60,0.6)'; g.lineWidth = 1; g.stroke(); g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.moveTo(-12, -1.2); g.quadraticCurveTo(0, -5.6, 12, -1.2); g.lineTo(11.4, 0); g.quadraticCurveTo(0, -4, -11.4, 0); g.closePath(); g.fill(); g.restore();
} });
defineOutfit('paperpilots', { pip: [['paperhat', { col: '#ffd447' }], ['scarf', { col: '#ffffff', stripe: '#e8532b' }]], bo: [['paperhat', { col: '#ffffff' }], ['scarf', { col: '#ffd23f' }]] });

Object.assign(Sfx.extra, {
  ppPull() { this.noise(0.07, { f: 300, to: 520, vol: 0.03 }); this.tone(130, 0.06, 'triangle', 0.03, 170); },
  ppThrow() { this.tone(190, 0.1, 'triangle', 0.07, 90); this.noise(0.55, { f: 700, to: 2600, vol: 0.07 }); },
  ppGold() { this.tone(660, 0.09, 'triangle', 0.05); this.tone(990, 0.16, 'triangle', 0.05, null, 0.08); },
  ppRing() { this.tone(784, 0.07, 'triangle', 0.045); this.tone(1175, 0.14, 'triangle', 0.045, null, 0.05); this.noise(0.3, { f: 1500, to: 3200, vol: 0.025 }); },
  ppRoll() { this.noise(0.4, { f: 500, to: 2400, vol: 0.06 }); this.tone(300, 0.22, 'triangle', 0.03, 760); },
  ppBump() { this.tone(120, 0.14, 'triangle', 0.08, 60); this.noise(0.18, { f: 500, to: 200, vol: 0.06 }); },
  ppBoing() { this.tone(180, 0.3, 'sine', 0.08, 420); this.tone(360, 0.2, 'sine', 0.03, 700, 0.04); },
  ppBong() { this.tone(196, 1.3, 'sine', 0.09); this.tone(392, 0.9, 'triangle', 0.04); this.tone(588, 0.5, 'sine', 0.025); },
  ppScrape() { this.noise(0.3, { f: 900, to: 300, vol: 0.055 }); },
  ppStall() { this.tone(520, 0.4, 'triangle', 0.035, 190); },
  ppHonk() { this.tone(330, 0.1, 'sawtooth', 0.03, 250); this.tone(300, 0.12, 'sawtooth', 0.028, 230, 0.13); },
  ppRumble() { this.noise(0.9, { f: 120, to: 70, vol: 0.09 }); },
  ppRock() { this.noise(0.5, { f: 260, to: 60, vol: 0.1 }); this.tone(70, 0.35, 'triangle', 0.09, 40); },
  ppBolt() { this.noise(0.12, { f: 4200, to: 1200, vol: 0.09 }); this.noise(1.4, { f: 180, to: 50, vol: 0.13, delay: 0.06 }); },
  ppDragon() { this.tone(92, 0.9, 'sawtooth', 0.045, 150); this.noise(0.8, { f: 300, to: 900, vol: 0.05 }); },
  ppWhale() { this.tone(110, 1.3, 'sine', 0.08, 220); this.noise(0.9, { f: 400, to: 1400, vol: 0.06 }); },
  ppCloth() { this.noise(0.16, { f: 1400, to: 600, vol: 0.05 }); },
  ppNo() { this.tone(200, 0.09, 'triangle', 0.04, 150); },
  ppUp() { this.noise(0.5, { f: 400, to: 1800, vol: 0.06 }); this.tone(260, 0.26, 'triangle', 0.035, 620); },
  ppWin() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.055, null, i * 0.08)); this.noise(0.8, { f: 1200, to: 2600, vol: 0.03 }); },
  ppPhoto() { this.tone(880, 0.5, 'sine', 0.035, 440); },
});

/* ---------- the mode ---------- */
MODES.paperplane = {
  rand() { return Math.random(); },
  free: ppFree, solid: ppSolid, floor: ppFloor,
  setup(st) {
    st.stat = { rings: [0, 0], bumps: [0, 0], gold: [0, 0], smash: [0, 0], best: [Infinity, Infinity], where: ['', ''], top: [0, 0] };
    st.force = this.testCourse || 0; st.noHelp = !!this.testNoHelp; st.t = 0; st.rt = 0; st.hideMarks = true;
  },
  resetRound(n, info) {
    const st = G.mst, R = (a, b) => a + (b - a) * this.rand(), def = PP_RACES[(st.force ? st.force - 1 : n - 1) % PP_RACES.length];
    st.c = this.course(def, R); st.rt = 0; st.t = 0; st.ph = 'set'; st.ended = false; st.lead = 0; st.photo = 0; st.wash = []; G.slow = 1; G.particles.length = 0; st.flash = 0;
    st.pl = [0, 1].map(k => ({ k, x: def.start[0], y: def.start[1 + ((n + k + 1) % 2)], sp: 0, ang: -0.16, w: 0, hv: 0, lift: 0, vx: 0, vy: 0, phase: 'hold', pow: 0, pull: 0, charge: 0, held: false,
      rolls: PP.rolls + (info.suddenDeath || st.noHelp ? 0 : Math.max(0, info.wins[1 - k] - info.wins[k])), rollT: 0, rollA: 0, ringN: 0, stall: 0, slide: 0, slideA: 0, imm: 0, boost: 0, wob: 0, spin: 0, face: 0, skim: 0, slip: 0, tail: 0, fly: 0, tr: [], trT: 0, pip: 9, mood: 'happy', soft: 0 }));
    for (const p of G.players) Object.assign(p, { alive: false, respawnT: Infinity });
    st.dark = -1; Lumen.look(SkyLand.light[def.sky[1]]); this.camera(st, 0, true); this.word('throw'); this.mirror(st);
  },
  // the rock of a race, and that of the pillars and islands far behind it
  lands(def) { return { crag: def.crag ? PPart.land(Object.assign({ key: 'pp' + def.key, seed: 5, wob: 5 }, def.crag()), PPart.ROCK[def.key]) : null, legs: def.legs ? PPart.land({ key: 'ppL' + def.key, rocks: def.legs, seed: 8, wob: 6 }, PPart.ROCK[def.key + 'Far']) : null }; },
  course(def, R, lands = this.lands(def)) {
    const c = { def, key: def.key, len: def.len, start: def.start, crag: lands.crag, legs: lands.legs, sea: def.sea || null, rects: [], obs: [], rings: [], ups: [], falls: [], spouts: [], folk: [], stalls: [], crystals: [], buoys: [], lofts: [] };
    c.rects = [...(def.rects || []).map(([x, y, w, h, kind, v]) => ({ x, y, w, h, kind, v, hang: kind === 'wall' && v === 1, free: ['span', 'clock', 'viaduct', 'barn'].includes(kind) })), ...(def.houses || []).map(([x, w, y, k]) => ({ x, y, w, h: 1120 - y, kind: 'house', v: k }))];
    def.build(c, (k, x, y, o) => c.obs.push(Object.assign({ k, x, y, ph: R(0, 6.28), amp: 0, id: c.obs.length, hit: 9, gone: false }, o)), R, (a, b) => a + (b - a) * Math.min(4, Math.floor(R(0, 5))) / 4);
    c.rings = c.rings.map(([x, y], i) => { const g = { x, y: y + Math.min(4, Math.floor(R(0, 5))) * 7 - 14, i, got: [false, false], t: 9 }; g.hold = this.holder(c, g); return g; });
    for (const o of c.obs) if (o.roof) o.y = c.crag.top(o.x) + 10;
    // things stand on the ground that is really there: mills, whoever holds a kite, the crowd, the catapult, the frame of a bell
    const low = (x, y) => this.ground(c, x, y); for (const o of c.obs) { if (o.k === 'mill' && !o.isle) o.foot = Math.max(...[-60, 0, 60].map(d => low(o.x + d, o.y))) + 3; if (o.k === 'kite') o.foot = low(o.x - 118, o.y - 40) + 1; if (o.k === 'bell' && c.key === 'castle') o.post = low(o.x + 106, o.y) + 2; }
    for (const q of c.folk) if (!q[1]) q[1] = low(q[0], 500) + 1; c.crystals = c.crystals.map(([x, y], i) => [x, low(x, y - 60) + 4, 30 + (i * 17) % 22, i % 3]); c.slingH = low(c.start[0], c.start[1]) - c.start[1]; const at = x => c.rects.find(q => q.kind === 'house' && x > q.x && x < q.x + q.w); c.roof = x => (at(x) || { v: 0 }).v;
    c.lofts = (def.lofts || []).map(([x, w, h, k], i) => [x, at(x).y + 1, w, h, k, i + 40]);
    // a washing line ends at the next wall, or at a pole on whatever is below it
    for (const o of c.obs) if (o.k === 'wash') { const on = c.rects.filter(q => q.kind !== 'street' && q.kind !== 'clock'), under = x => on.reduce((y, q) => (x > q.x && x < q.x + q.w && q.y > o.y - 4 ? Math.min(y, q.y) : y), 1100), wall = (x, d) => on.concat(c.rects.filter(q => q.kind === 'clock')).reduce((b, q) => { const e = d < 0 ? q.x + q.w : q.x; return q.y < o.y - 8 && q.y + q.h > o.y && (x - e) * -d >= -4 && Math.abs(x - e) < 300 && (b === null || Math.abs(x - e) < Math.abs(x - b)) ? e : b; }, null);
      o.ends = [-1, 1].map(d => { const x = d < 0 ? o.x - 20 : o.x + o.w + 20, w = wall(x, d); return w === null ? [x, under(x) - o.y] : [w, 0]; }); }
    return c;
  },
  // what a ring hangs from or stands on: a chain from the rock or beam above it, a pole from the ground below, or a small balloon of its own
  holder(c, g) {
    let up = 0; for (const q of c.rects) if (g.x > q.x + 6 && g.x < q.x + q.w - 6 && q.y + q.h < g.y - 56 && q.y + q.h > g.y - 290) up = Math.max(up, q.y + q.h); if (c.crag && !up) for (let d = 60; d < 290 && !up; d += 3) if (c.crag.hit(g.x, g.y - d, 1)) up = g.y - d;
    if (up) return { k: 'chain', h: g.y - up + 4 }; const f = this.ground(c, g.x, g.y) - g.y; return f < 180 && !(c.sea && g.y + f > c.sea.y - 40) ? { k: 'pole', h: f + 4 } : { k: 'bal', h: 0 };
  },
  // the ground that somebody stands on at x, looking down from y: also on top of a rock or an island in the air
  ground(c, x, y) {
    const G0 = c.gr || (c.gr = new Map()), key = Math.round(x) + ',' + Math.round(y); if (G0.has(key)) return G0.get(key); const f = Math.min(1200, ppFloor(c.sea ? Object.assign({}, c, { sea: null }) : c, x, y, 0)); let r = f;
    if (c.crag && !c.crag.hit(x, y, 1)) for (let q = y; q < f; q += 3) if (c.crag.hit(x, q, 1)) { while (c.crag.hit(x, q, 1)) q -= 0.5; r = q + 1; break; } G0.set(key, r); return r;
  },
  roundLines() { const c = G.mst.c; return c ? [c.def.name, c.def.sub] : null; },
  go() { const st = G.mst; st.ph = 'race'; st.rt = 0; if (G.match) G.match.goT = 0.45; },
  word(w) { const st = G.mst; if (st.actWord === w) return; st.actWord = w; try { document.querySelectorAll('[data-actlabel]').forEach(el => { el.textContent = w; }); if (typeof fitActLabels === 'function') fitActLabels(); } catch (e) { /* no page */ } },

  step(dt) { this.tick(dt, true); },
  idle(dt) {
    const st = G.mst, m = G.match; if (!st.pl) return; for (const p of G.players) { p.pendingAct = false; p.pendingJump = false; }
    if (m && (m.phase === 'end' || m.phase === 'over')) { this.tick(dt, false); return; }
    st.t += dt; this.camera(st, dt, false); this.mirror(st);
  },
  tick(dt, live) {
    const st = G.mst, c = st.c; st.t += dt; st.rt += dt; const [A, B] = st.pl;
    if (st.photo > 0) { st.photo -= dt; if (st.photo <= 0) G.slow = 1; }
    for (const P of st.pl) {
      const p = G.players[P.k], act = p.input.act;
      if (P.phase === 'hold') {
        if (!live) continue; const O = st.pl[1 - P.k];
        if (act) { if (!P.held) { P.held = true; Sfx.play('ppPull', P.k); } P.charge += dt; P.pow = ppPing(P.charge); P.pull += (P.pow - P.pull) * Math.min(1, dt * 14); }
        else if (P.held) this.launch(st, P, P.pow);
        if (P.phase === 'hold' && (st.rt > PP.auto || (O.phase !== 'hold' && O.x - P.x > 900))) this.launch(st, P, Math.max(0.45, P.held ? P.pow : 0));
        p.pendingAct = false; continue;
      }
      if (live && P.phase === 'fly' && p.pendingAct && P.fly > 0.3) this.roll(st, P); p.pendingAct = false;
      const up = p.input.jump || p.input.up, down = p.input.down; this.fly(st, P, live && P.phase === 'fly' ? (up ? -1 : 0) + (down ? 1 : 0) : 0, dt, live);
    }
    if (live && st.pl.every(P => P.phase !== 'hold')) this.word('roll');
    st.lead = Math.max(st.lead, A.x, B.x); if (live) this.events(st, dt); if (live) this.pair(st, A, B, dt);
    if (live && !st.ended) {
      const L = A.x > B.x ? A : B, gap = Math.abs(A.x - B.x);
      if (!st.photoed && c.len - L.x < 260 && gap < 170 && L.phase === 'fly') { st.photoed = true; st.photo = 0.42; G.slow = 0.4; Sfx.play('ppPhoto'); HUD.chapter('Photo finish!'); } if (c.len - L.x > 400) st.photoed = false;
      const done = st.pl.filter(P => P.phase === 'fly' && P.x >= c.len);
      if (done.length) {
        const w = done.length === 2 ? (Math.abs(A.x - B.x) < 0.5 ? -1 : A.x > B.x ? 0 : 1) : done[0].k; st.ended = true; st.photo = Math.min(st.photo, 0.12); done.forEach(P => { P.phase = 'done'; });
        if (w >= 0) { const P = st.pl[w]; P.phase = 'done'; P.mood = 'happy'; P.won = true; if (st.rt < st.stat.best[w]) { st.stat.best[w] = st.rt; st.stat.where[w] = c.def.name; } Sfx.play('ppWin'); this.party(st); st.pl[1 - w].mood = 'sad'; matchRoundEnd(w, Math.abs(A.x - B.x) < 60 ? 'By a nose!' : 'First through the ribbon!'); }
        else matchRoundEnd(-1, 'Exactly level!');
      }
    }
    this.camera(st, dt, false); this.mirror(st);
  },
  party(st) { const c = st.c, V = Cam.view(); for (let i = 0; i < 46; i++) fxAdd({ kind: 'conf', x: c.len + _fxR(-60, 420), y: V.y + _fxR(0, V.h * 0.5), vx: _fxR(-90, 260), vy: _fxR(-160, 60), life: _fxR(1.2, 2.4), col: ['#ffd447', '#ff7f48', '#639cff', '#ffffff', '#8fd06a'][i % 5], size: _fxR(3, 6), grav: 160, drag: 1, rot: _fxR(0, 6), vr: _fxR(-8, 8) }); st.won = 0; fxShake(0.12); Cam.punch(0.05); },
  // a word flies along with the plane it belongs to: left standing in the air it would be out of the picture before it is read
  say(P, str, x, y, col, size) { FX.word(str, x, y, col, size); const q = G.particles[G.particles.length - 1]; if (q && q.kind === 'word') { q.vx = P.vx * 0.94; q.drag = 0.25; q.vy = -44; } },
  launch(st, P, pow) {
    P.phase = 'fly'; P.fly = 0; P.held = false; const gold = pow >= PP.gold; P.sp = PP.throw0 + (PP.throw1 - PP.throw0) * pow + (gold ? 70 : 0); P.ang = -0.2; P.boost = gold ? 0.7 : 0.25; Sfx.play('ppThrow', P.k);
    if (gold) { st.stat.gold[P.k]++; Sfx.play('ppGold', P.k); this.say(P, 'Perfect!', P.x + 20, P.y - 46, C.gold, 24); FX.ring(P.x, P.y, 60, '#ffe08a', 5); } else if (pow < 0.35) this.say(P, 'Oops', P.x + 10, P.y - 40, '#ffffff', 18);
    FX.smoke(P.x - 20, P.y, 6); fxShake(0.08); rumble(P.k, 0.3, 0.5, 120);
  },
  roll(st, P) {
    if (P.rollT > 0) return; if (P.rolls <= 0) { P.pip = 0; Sfx.play('ppNo', P.k); return; }
    P.rolls--; P.pip = 0; P.rollT = PP.rollT; P.sp = Math.min(PP.max, P.sp + PP.rollV); P.boost = Math.max(P.boost, 0.6); P.stall = 0; Sfx.play('ppRoll', P.k); FX.ring(P.x, P.y, 44, PP_INK[P.k].wake, 4); rumble(P.k, 0.2, 0.3, 90);
  },
  fly(st, P, pit, dt, live) {
    const c = st.c, t = st.rt, O = st.pl[1 - P.k], R0 = _fxR; P.fly += dt; P.pip += dt;
    for (const k of ['slide', 'imm', 'boost', 'wob', 'stall', 'rollT', 'soft']) P[k] = Math.max(0, P[k] - dt);
    P.rollA = P.rollT > 0 ? (1 - P.rollT / PP.rollT) * 6.283 : 0; P.spin *= Math.exp(-dt * 3);
    if (P.phase === 'done') pit = P.ang > -0.12 ? -0.6 : 0;
    if (P.slide > 0) { P.ang = approach(P.ang, P.slideA, 11 * dt); P.w = 0; }
    else if (P.stall > 0) { P.ang = approach(P.ang, 0.7, 2.6 * dt); P.w = 0; }
    else { P.w = approach(P.w, pit ? pit * PP.turn : clamp((PP.rest - P.ang) * 1.9, -1.1, 1.1), 15 * dt); P.ang += P.w * dt; }
    P.ang = clamp(P.ang, -PP.ang, PP.ang);
    // speed: down gives, up takes, the air slows whatever is over the cruising speed
    if (P.slide <= 0) P.sp += (PP.g * Math.sin(P.ang) - (P.boost > 0 && P.sp > PP.cruise ? 0 : PP.drag * (P.sp - PP.cruise))) * dt; else P.sp = Math.max(P.sp, 300);
    // skimming, slipstream, tailwind
    const near = live && P.imm <= 0 && P.slide <= 0 && P.y < PP.H - 40 && (ppSolid(c, P.x, P.y + PP.skim, t, 2) || ppSolid(c, P.x + 20, P.y + PP.skim * 0.6, t, 2)); P.skim = clamp(P.skim + (near ? dt * 3 : -dt * 4), 0, 1);
    if (near) { if (P.sp < PP.skimMax) P.sp += PP.skimV * dt; if (P.skim > 0.9 && !P.skimSaid) { P.skimSaid = true; this.say(P, 'Skim!', P.x, P.y - 40, '#ffffff', 20); } if (Math.random() < dt * 34) this.wake(c, P); } else if (P.skim <= 0) P.skimSaid = false;
    const dx = O.x - P.x, dy = O.y - P.y, slip = live && O.phase === 'fly' && dx > 46 && dx < 380 && Math.abs(dy) < 58; P.slip = clamp(P.slip + (slip ? dt * 3 : -dt * 3), 0, 1); if (slip && P.sp < O.sp + 150) P.sp += PP.slipV * dt;
    P.tail = live && !st.noHelp && P.phase === 'fly' ? clamp((dx - PP.tail0) / 420, 0, 1.3) : 0;
    P.sp = clamp(P.sp, PP.min, PP.max); if (P.phase === 'done') P.sp = Math.max(P.sp, 420);
    if (live && P.stall <= 0 && P.slide <= 0 && P.sp < PP.stall && P.ang < -0.1) { P.stall = 0.55; Sfx.play('ppStall', P.k); this.say(P, 'Too slow!', P.x, P.y - 40, '#ffe6a8', 18); }
    // warm air, waterfalls, waterspouts
    let lift = 0; for (const [x, y, w, foot] of c.ups) if (Math.abs(P.x - x) < w && P.y > y - 330 && P.y < (foot || y + 330)) lift = 330;
    for (const [x, w, y, y0 = -1e9] of c.falls) if (Math.abs(P.x - x) < w / 2 + 8 && P.y < y && P.y > y0) { lift = -330; if (P.wet !== x) { P.wet = x; Sfx.play('ppScrape', P.k); FX.splash(P.x, P.y, 0.8); this.say(P, 'Splosh!', P.x, P.y - 40, '#d6f2ff', 20); } }
    for (const s of c.spouts) if (Math.abs(P.x - s[0]) < s[1] && P.phase === 'fly') { lift = P.y > 320 ? 620 : 0; P.spin = 9; if (!s['on' + P.k]) { s['on' + P.k] = true; P.boost = 1.4; P.sp = Math.max(P.sp, 430); Sfx.play('ppBoing', P.k); this.say(P, 'Wheee!', P.x, P.y - 40, '#d6f2ff', 26); } }
    P.lift += (lift - P.lift) * Math.min(1, dt * 7); P.hv *= Math.exp(-dt * 2.9);
    const px = P.x; P.vx = P.sp * Math.cos(P.ang) + P.tail * 150; P.vy = P.sp * Math.sin(P.ang) + PP.sink - P.lift + P.hv; P.x += P.vx * dt; P.y += P.vy * dt; if (live) st.stat.top[P.k] = Math.max(st.stat.top[P.k], P.vx);
    if (P.y < PP.top + 14) { P.y = PP.top + 14; P.hv = Math.max(P.hv, 60); P.ang = Math.max(P.ang, -0.02); }
    if (live && dx > PP.gap && O.phase !== 'hold') P.x = O.x - PP.gap;
    // land: slide along it
    const h = ppPush(c, P, t);
    if (h) {
      let tx = -h.ny, ty = h.nx; if (tx < 0) { tx = -tx; ty = -ty; } if (Math.abs(h.ny) < 0.24) { tx = 0.2; ty = h.down ? 1 : -1; }
      const into = -(P.vx * h.nx + P.vy * h.ny); P.slideA = clamp(Math.atan2(ty, tx) + (h.sea ? -0.2 : 0), -1.4, 1.4); P.slide = 0.13;
      if (P.soft <= 0 && into > 60 && P.phase === 'fly') { P.sp *= h.sea ? 0.86 : clamp(1 - into / 900, 0.5, 0.9); P.skimSaid = true; Sfx.play(h.sea && c.sea.kind === 'water' ? 'splash' : 'ppScrape', P.k); if (into > 190) { st.stat.bumps[P.k]++; P.wob = 0.4; this.say(P, h.sea ? 'Skip!' : 'Scrape!', P.x, P.y - 40, '#fff0cc', 20); rumble(P.k, 0.3, 0.4, 120); if (!h.sea) { FX.sparks(P.x, P.y + 8, 8, '#ffd98a', -0.6, 0.6, 260); fxShake(0.06); } } }
      if (!h.sea && Math.abs(h.ny) < 0.5 && h.nx < 0) { P.face += dt; if (P.face > 0.35 && P.phase === 'fly') { P.face = -0.9; P.hv = h.down ? 420 : -640; P.sp = Math.max(P.sp, 400); P.boost = 0.8; Sfx.play('ppUp', P.k); this.say(P, 'Up you go!', P.x, P.y - 40, '#fff6cf', 22); FX.smoke(P.x, P.y + 20, 8, 'rgba(255,255,255,0.8)', 16); } }
      P.soft = 0.25; P.hv += h.ny * (h.sea ? 150 : 46); if (h.sea) { if (c.sea.kind === 'water') FX.splash(P.x, P.y + 10, 0.5); else FX.smoke(P.x, P.y + 10, 3, 'rgba(255,255,255,0.8)', 12); }
    }
    else if (P.face > 0) P.face = Math.max(0, P.face - dt * 0.5); else P.face = Math.min(0, P.face + dt);
    // a ribbon of air off the wing
    P.trT -= dt; if (P.trT <= 0) { P.trT = 0.022; P.tr.push([P.x - Math.cos(P.ang) * 44, P.y - Math.sin(P.ang) * 44 - 5, P.sp, P.rollT > 0 ? 1 : 0]); if (P.tr.length > 34) P.tr.shift(); }
    if (!live || P.phase !== 'fly') return;
    for (const g of c.rings) if (!g.got[P.k] && px < g.x && P.x >= g.x && Math.abs(P.y - g.y) < PP.ringR + 10) {
      g.got[P.k] = true; g.t = 0; P.sp = Math.min(PP.max, P.sp + PP.ring * (P.sp > 600 ? 0.6 : 1)); P.boost = Math.max(P.boost, 0.9); st.stat.rings[P.k]++; P.ringN++; Sfx.play('ppRing', P.k); FX.sparks(g.x, g.y, 14, '#ffe08a', 0, 0.7, 420);
      if (P.ringN % 3 === 0 && P.rolls < 4) { P.rolls++; P.pip = 0; this.say(P, '+1 roll', g.x, g.y - 50, C.gold, 22); }
    }
    if (P.imm <= 0) for (const o of c.obs) {
      if (o.gone || Math.abs(o.x - P.x) > (o.wide || 420)) continue; const s = PP_SOFT[o.k];
      for (const [x, y, r] of PP_HITS[o.k](o, t)) if ((x - P.x) * (x - P.x) + (y - P.y) * (y - P.y) < (r + PP.r) * (r + PP.r)) { this.bump(st, P, o, x, y, s); break; }
      if (P.imm > 0) break;
    }
  },
  wake(c, P) { const y = P.y + 40; if (c.sea && c.sea.kind === 'water' && y > 960) FX.splash(P.x - 20, P.y + 34, 0.35); else if (c.sea && y > 1080) FX.smoke(P.x - 20, P.y + 34, 1, 'rgba(255,255,255,0.7)', 14); else if (c.key === 'valley' || c.key === 'castle') FX.leaves(P.x - 16, P.y + 44, 1, ['#7f9a4a', '#b5bd68', '#f0e6c8']); else FX.smoke(P.x - 20, P.y + 40, 1, c.key === 'canyon' ? 'rgba(255,196,130,0.7)' : 'rgba(255,240,220,0.5)', 9); },
  bump(st, P, o, x, y, soft) {
    const O = st.pl[1 - P.k], w = PP_WORD[o.k]; o.hit = 0;
    if (soft && P.rollT > 0) { // smashed
      o.gone = true; o.by = P.k; P.sp = Math.min(PP.max, P.sp + 50); st.stat.smash[P.k]++; this.say(P, ['Smash!', 'Pow!', 'Whoosh!'][o.id % 3], x, y - 30, C.gold, 24); hitStop(0.03); fxShake(0.08); Sfx.play(o.k === 'bird' || o.k === 'bats' ? 'ppHonk' : 'ppCloth', P.k);
      FX.shards(x, y, 14, o.k === 'wash' ? ['#b8493c', '#d2a548', '#6f8f9c', '#f0e6d0'] : o.k === 'lantern' ? ['#ffb04a', '#ffe08a'] : o.k === 'bird' ? ['#ffffff', '#e8ecf4', '#c9d2e6'] : ['#c9584a', '#d2a548', '#f0e2c2'], 340); st.wash.push({ o, x, y, t: 0, vx: P.vx }); return;
    }
    P.imm = PP.imm; const d = Math.sign(P.y - y) || 1, boing = o.k === 'balloon' || o.k === 'whale' || o.k === 'dragon';
    P.sp = Math.max(210, P.sp * (soft ? 0.74 : boing ? 0.85 : PP.bump)); P.hv = d * (boing ? 420 : 240); P.wob = 0.7; P.spin = soft ? 0 : d * 5; st.stat.bumps[P.k]++; P.boost = 0;
    if (soft) { o.gone = true; st.wash.push({ o, x, y, t: 0, vx: P.vx * 0.6 }); } this.say(P, w, x, y - 34, soft ? '#ffffff' : '#ffe08a', soft ? 20 : 28);
    if (o.k === 'bell') { Sfx.play('ppBong'); FX.ring(x, y, 120, '#ffe08a', 6, 0.6); } else Sfx.play(boing ? 'ppBoing' : o.k === 'bird' || o.k === 'bats' ? 'ppHonk' : soft ? 'ppCloth' : 'ppBump', P.k);
    if (o.k === 'bolt') { P.zap = 0.7; FX.sparks(P.x, P.y, 24, '#fff2a8', null, 0, 420); } else if (!soft) FX.hit(x + (P.x - x) * 0.6, y + (P.y - y) * 0.6, { k: 0.6, col: '#ffffff' }); else FX.leaves(x, y, 8, ['#ffffff', '#e8ecf4', '#ffd447']); rumble(P.k, 0.5, 0.6, 160); void O;
  },
  // the two planes meet
  pair(st, A, B, dt) {
    st.bonkT = Math.max(0, (st.bonkT || 0) - dt); if (A.phase !== 'fly' || B.phase !== 'fly' || st.bonkT > 0) return; const dx = B.x - A.x, dy = B.y - A.y;
    const ra = A.rollT > 0, rb = B.rollT > 0; if (Math.abs(dx) > (ra || rb ? 84 : 52) || Math.abs(dy) > (ra || rb ? 58 : 26)) return; st.bonkT = 0.8; const s = Math.sign(dy) || 1;
    if (ra !== rb) { const W0 = ra ? A : B, L = ra ? B : A, d = ra ? s : -s; L.hv = d * 430; L.sp = Math.max(200, L.sp * 0.62); L.wob = 0.9; L.spin = d * 8; L.imm = 0.5; L.boost = 0; W0.sp = Math.min(PP.max, W0.sp + 70); FX.hit((A.x + B.x) / 2, (A.y + B.y) / 2, { k: 0.9, col: PP_INK[W0.k].wake }); this.say(L, 'BARGE!', L.x, L.y - 44, PP_INK[W0.k].b, 30); Sfx.play('ppBump', W0.k); rumble(L.k, 0.7, 0.7, 220); return; }
    A.hv = -s * 230; B.hv = s * 230; A.wob = B.wob = 0.35; this.say(A, 'Bonk!', (A.x + B.x) / 2, (A.y + B.y) / 2 - 36, '#ffffff', 20); Sfx.play('ppCloth');
  },
  // things that wait for the leader to come near, and their noise
  events(st, dt) {
    const c = st.c, t = st.rt; for (const g of c.rings) g.t += dt; for (const q of st.wash) q.t += dt; st.wash = st.wash.filter(q => q.t < 1.4);
    for (const o of c.obs) {
      o.hit += dt; if (o.at !== undefined && o.t0 === undefined && st.lead > o.at) { o.t0 = t; if (o.k === 'dragon') { Sfx.play('ppDragon'); HUD.say('Here comes the dragon!', 2.2); } if (o.k === 'whale') Sfx.play('ppWhale'); if (o.k === 'rock') { Sfx.play('ppRumble'); fxShake(0.06); } if (o.flock && !st.hk) { st.hk = 1; Sfx.play('ppHonk'); } }
      const see = Math.abs(o.x - Cam.x - W / Cam.z / 2) < 900;
      if (o.k === 'rock' && o.t0 !== undefined) { const s = t - o.t0; if (s < 0.75 && Math.random() < dt * 30) FX.dust(o.x + _fxR(-30, 30), o.y + 6, 0, 1, 'rgba(255,196,130,0.8)'); const q = PP_HITS.rock(o, t)[0]; if (q && !o.down && q[1] > c.crag.y(o.x) - 26) { o.down = true; FX.dust(o.x, c.crag.y(o.x), 0, 14, 'rgba(255,196,130,0.8)'); FX.shards(o.x, c.crag.y(o.x) - 10, 12, ['#b9653f', '#dc9a68', '#7a3a2a'], 380); Sfx.play('ppRock'); fxShake(0.16); o.gone = true; } }
      if (o.k === 'bolt' && see) { const q = ((t + o.ph) % o.every) - 1.25, on = q >= 0 && q < 0.16; if (on && !o.on) { Sfx.play('ppBolt'); fxShake(0.14); Lumen.flash('#dfe8ff', 0.4); FX.splash(o.x, 1000, 1.3); } o.on = on; }
      if (o.k === 'whale' && o.t0 !== undefined) { const s = t - o.t0; if ((s > 0.25 && !o.up) || (s > 3 && !o.dn)) { if (s > 3) o.dn = true; else o.up = true; const q = ppWhale(o, s); for (let i = -3; i <= 3; i++) FX.splash(q.x + i * 58, 1000, 1.5 - Math.abs(i) * 0.2); Sfx.play('splash'); fxShake(0.2); } }
    }
  },
  timeUp() { const st = G.mst, d = st.pl[0].x - st.pl[1].x; st.ended = true; return Math.abs(d) < 12 ? { winner: -1, reason: 'Time! Neck and neck!' } : { winner: d > 0 ? 0 : 1, reason: 'Time! Flew the farthest!' }; },
  tiebreak() { const r = G.mst.stat.rings; return r[0] !== r[1] ? { winner: r[0] > r[1] ? 0 : 1, reason: 'More rings this match!' } : -1; },
  // one picture for both: it leads the way they fly and pulls back as they part
  camera(st, dt, snap) {
    const [A, B] = st.pl, c = st.c, m = G.match, both = Math.max(A.x, B.x) - Math.min(A.x, B.x), dy = Math.abs(A.y - B.y), v = (Math.max(A.vx, 0) + Math.max(B.vx, 0)) / 2, f = Cam.cfg;
    const z = clamp(Math.min(W / (both + 470 + v * 0.42), H / (dy + 330)), f.min, f.zoom), vw = W / z; st.room = snap || st.room === undefined ? 1 : clamp(st.room + (A.phase === 'hold' && B.phase === 'hold' ? 1 : -1) * dt * 0.9, 0, 1); let x = Math.min(Math.min(A.x, B.x) - 110 + vw / 2, (A.x + B.x) / 2 + Math.max(v * 0.42, 210 * st.room)), y = (A.y + B.y) / 2 + clamp((A.vy + B.vy) * 0.1, -50, 70); x = Math.max(x, Math.max(A.x, B.x) + 150 - vw / 2);
    // before the start: a look at the way ahead
    if (m && m.phase === 'ready' && !st.ended) { const u = clamp(m.t / MATCH.ready, 0, 1), e = 1 - u * u * (3 - 2 * u); x += 1500 * e; if (m.t < dt * 2 || snap) snap = true; }
    if (snap) { Cam.cx = x; Cam.cy = y; Cam._z = z; } else { const k = m && m.phase === 'ready' ? 9 : 5.5; Cam.cx += (x - Cam.cx) * Math.min(1, dt * k) + (st.ended ? 0 : 0); Cam.cy += (y - Cam.cy) * Math.min(1, dt * 4.2); Cam._z += (z - Cam._z) * Math.min(1, dt * (z < Cam._z ? 4 : 1.4)); }
    let low = 0; for (let i = 0; i <= 6; i++) low = Math.max(low, c.sea ? c.sea.y + (c.sea.kind === 'water' ? 84 : 80) : c.def.houses ? 1172 : c.crag ? c.crag.y(Cam.cx + (i / 6 - 0.5) * vw * 0.9) + 96 : PP.H); low = clamp(low, 700, PP.H); st.low = snap || !st.low ? low : st.low + clamp(low - st.low, -dt * 260, dt * 420);
    Cam.box = { x: -120, y: 0, w: c.len + PP.runout + 120, h: st.low }; Cam.place();
    const over = Math.max(A.x, B.x) + 90 - (Cam.x + W / Cam.z); if (over > 0) { Cam.cx += over; Cam.place(); }
  },
  mirror(st) { for (const p of G.players) { const P = st.pl[p.id]; p.x = P.x - p.w / 2; p.y = P.y - 20 - p.h; p.vx = P.vx; } },
  stats() {
    const st = G.mst, s = st.stat, b = s.best, out = [{ label: 'Gold rings', values: s.rings.slice() }, { label: 'Perfect throws', values: s.gold.slice() }, { label: 'Things smashed', values: s.smash.slice() }, { label: 'Bumps and scrapes', values: s.bumps.slice() }];
    if (isFinite(b[0]) || isFinite(b[1])) { const w = !isFinite(b[1]) || b[0] < b[1] ? 0 : 1; out.push('Fastest race: ' + NAMES[w] + ', ' + s.where[w] + ' in ' + b[w].toFixed(1) + ' s!'); } return out;
  },
};

/* ---------- the picture (what it is painted with: js/levels/world21/plane-art.js) ---------- */
Object.assign(MODES.paperplane, {
  at(x, y, fn, r = 0, sx = 1, sy = sx) { ctx.save(); ctx.translate(x, y); if (r) ctx.rotate(r); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); fn(); ctx.restore(); },
  backdrop() {
    const st = G.mst, d = st.c && st.c.def; if (!d) return false; const V = Cam.view(), t = reduceMotion ? 0 : G.clock, z = reduceMotion ? 0 : 1, cx = V.x + V.w / 2, cy = V.y + V.h / 2;
    // it gets darker inside the rock
    let k = 0; for (const [a, b] of d.caves || []) k = Math.max(k, clamp(Math.min(cx - a, b - cx) / 420, 0, 1)); k = Math.round(k * 20) / 20; const L = d.sky[1] + k; if (st.dark !== k || st.lk !== L) { st.dark = k; st.lk = L; const l = SkyLand.light[d.sky[1]]; Lumen.look(k ? Object.assign({}, l, { day: 1 - 0.24 * k, dayCol: tMix(l.dayCol, '#e6bc94', k), rays: l.rays * (1 - k), vignette: l.vignette + 0.14 * k }) : l); }
    SkyLand.draw(d.sky, d.sky, 0, cx - W / 2, clamp(800 - cy, 0, 620), (i, at) => {
      if (d.key === 'town' && i === 2) MODES.kite.farKites(at, t, 0);
      if (i === 1 && d.key !== 'storm') Quill.bare(() => { for (let j = 0; j < 5; j++) { const h = hash(j, 11), x = ((h % 1100) + t * (14 + j * 2)) % 1100 - 60; this.at(x, 110 + (h >>> 8) % 150, () => SkyFolk.gull(ctx, Math.sin(t * 5 * z + j * 2), 0.6 + (j % 3) * 0.14, 'rgba(58,60,72,0.7)')); } });
      if (d.key === 'storm' && i === 0 && z) { const n = Math.floor(t / 3.4), f = t % 3.4; if (f < 0.34) BLart.bolt(120 + hash(n, 5) % 720, 90, 380, Math.floor(t * 14) + n, 0.8 * (1 - f / 0.34), 0.45); }
    });
    if (d.key === 'castle' || d.key === 'valley') SkyLand.puffs('pp' + d.key, SkyLand.LOOK[d.sky[1]].cloud, cx, V.y * 0.7, 0.34, 2, 0.85 * clamp((900 - cy) / 300, 0, 1), { cell: [420, 250], size: 230, drift: 5, seed: 6 });
    return true;
  },
  // a house of the town, painted in pieces of 240 x 300
  house(c, q, V) {
    const i = c.rects.indexOf(q), h = { w: q.w, d: q.h, k: q.v, seed: i * 5 + 3 }; for (let bx = -14; bx < q.w + 14; bx += 240) for (let by = -4; by < q.h; by += 300) { if (q.x + bx > V.x + V.w + 2 || q.x + bx + 240 < V.x - 2 || q.y + by > V.y + V.h + 2 || q.y + by + 300 < V.y - 2) continue; const w = Math.min(240, q.w + 14 - bx), get = lit => artSprite('ppH' + i + '_' + bx + '_' + by + (lit ? 'L' : ''), w + 2, 302, 1, 1, g => { g.translate(-bx, -by); KTart.front(g, h, [bx - 1, by - 1, w + 2, 302], lit); }); blitSprite(get(false), q.x + bx, q.y + by); ctx.save(); ctx.globalAlpha = 0.72; blitSprite(get(true), q.x + bx, q.y + by); ctx.restore(); if (by < 0) Lumen.lamp(q.x + bx + w / 2, q.y + 74, 110, '#f0b060', 0.2); }
  },
  back() {
    const st = G.mst, c = st.c; if (!c) return; const V = Cam.view(), t = reduceMotion ? 0 : G.clock, see = (x, m) => x > V.x - m && x < V.x + V.w + m, put = (key, w, h, ox, oy, fn, k) => KTart.put(key, w, h, ox, oy, fn, k), A = PPart;
    if (c.key === 'storm') {
      // lighthouses out at sea, their beams go round
      for (const [X, k] of [[1500, 0.5], [4700, 0.42], [7300, 0.55], [10300, 0.46]]) { const mx = V.x + V.w / 2, x = mx + (X - mx) * k, y = 992 + (V.y + V.h / 2 - 760) * 0.2; if (Math.abs(x - mx) > V.w / 2 + 500) continue; const a = Math.sin(t * 0.7 + X), z = 0.62 + k * 0.4, ly = y - 268 * z;
        Quill.bare(() => { for (const d of [-1, 1]) { const L = 560 * Math.abs(a) * (a * d > 0 ? 1 : 0.55), g = ctx.createLinearGradient(x, 0, x + d * L, 0); g.addColorStop(0, 'rgba(250,232,178,0.4)'); g.addColorStop(1, 'rgba(250,232,178,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, ly - 5); ctx.lineTo(x + d * L, ly - 54); ctx.lineTo(x + d * L, ly + 64); ctx.lineTo(x, ly + 5); ctx.closePath(); ctx.fill(); } });
        this.at(x, y, () => { put('ppSkerry', 330, 130, 165, 90, q => A.skerry(q), 1.1); put('ppLight', 130, 366, 65, 350, q => BLart.lighthouse(q), 1.1); }, 0, z); Lumen.lamp(x, ly, 170, '#f4d890', 0.7); }
      A.live.sea(c.sea, V, st.rt, 1);
    }
    if (c.key === 'castle') this.clouds(c, V, t, 0);
    for (const [a, b] of c.def.caves || []) WestLand.cave(a, b, x => c.crag.top(x), x => c.crag.y(x), V, { key: 'pp', pal: { col: '#a86c50', dark: '#6b4038', deep: '#3a2224', stone: '#c48e68', ore: ['#d8a94a', '#a8c8bc', '#d98a68'], dim: '#b39a88' } });
    if (c.key === 'castle') for (const [x, y, w, h] of [[3726, 856, 918, 128], [7196, 556, 898, 118]]) if (see(x + w / 2, w / 2)) for (let i = 0; i < w; i += 306) this.at(x + i, y, () => put('ppCourt' + h + i, 310, h + 30, 2, h + 20, q => { q.save(); q.translate(-i, 0); A.court(q, w, h); q.restore(); }, 1));
    for (const o of c.obs) {
      if (o.k === 'mill' && see(o.x, 220)) { if (o.isle) this.at(o.x, o.foot, () => put('ppMillIsle' + o.id, 350, 210, 175, 30, q => SkyInk.isle(q, 320, 140, { P: 'dawn', seed: o.id + 3, vines: 3, grass: 8, flowers: ['#f0e2c2', '#d98a94', '#d2a548'] }), 1.1)); const h = o.foot - o.y; this.at(o.x, o.y, () => put('ppMill' + o.id + c.key, 200, h + 126, 100, 122, q => KTart.tower(q, h + 4, o.id), 1.1)); }
      if (o.k === 'kite' && see(o.x, 320)) { const [q] = PP_HITS.kite(o, st.rt), hx = o.x - 118, hy = o.foot; Quill.bare(() => { ctx.strokeStyle = 'rgba(60,44,40,0.62)'; ctx.lineWidth = 1.2; ctx.beginPath(); if (o.gone) { const f = Math.min(1, o.hit * 1.4); ctx.moveTo(hx + 12, hy - 34); ctx.quadraticCurveTo(hx + 60, hy - 60 * (1 - f), hx + 90, hy - 2); } else { ctx.moveTo(hx + 12, hy - 34); ctx.quadraticCurveTo(hx + 60, (q[1] + hy) / 2 + 60, q[0] - 3, q[1] + 2); } ctx.stroke(); }); this.at(hx, hy, () => SkyFolk.folk(ctx, t + o.id, { k: o.id, look: 1, up: o.gone ? 1 : 0.7 }), 0, 1.1); }
    }
    for (const q of c.rects) if (see(q.x + q.w / 2, q.w / 2 + 70)) this.behind(c, q, V, t);
    for (const [x, y, w, h, k, sd] of c.lofts) if (see(x, w)) this.at(x, y, () => { put('ppLoft' + sd, w + 80, h + 80, w / 2 + 40, h + 74, q => KTart.loft(q, w, h, k, sd), 1.1); ctx.globalAlpha *= 0.72; put('ppLoftL' + sd, w + 80, h + 80, w / 2 + 40, h + 74, q => KTart.loft(q, w, h, k, sd, true), 1.1); });
    // what warms the air: chimneys on the roofs, hearths on the land, springs in the sea
    for (const [x, y, w, foot] of c.ups) if (see(x, 80)) { if (c.key === 'town') { if (foot) this.at(x - 15, foot, () => put('ppChim' + c.roof(x), 50, 90, 10, 84, q => KTart.chimney(q, 62, c.roof(x)), 1.2)); else this.at(x, 1004, () => put('ppKiln', 100, 116, 50, 8, q => KTart.kiln(q, 100), 1.2)); } else if (c.key !== 'storm' && c.key !== 'castle') { const f = c.crag.y(x); this.at(x, f + 3, () => { put('ppHearth', 90, 50, 45, 40, q => A.hearth(q), 1.3); for (const [dx, s] of [[-12, 0.5], [9, 0.62], [0, 0.78]]) this.at(dx, -20, () => KTart.flame(t + dx, s)); }); Lumen.lamp(x, f - 30, 120, '#f0a050', 0.6); } }
    for (const [x, w, y, y0] of c.falls) if (see(x, w * 2)) { if (y0) SkyLand.fall(x, y0, w * 0.8, Math.min(330, y - y0), t); else { QWater.fall(x, -40, c.crag.y(x) - 4, w, t); QWater.splash(x, c.crag.y(x) - 6, w, t); } }
  },
  // the parts of a building that lie behind whoever flies through it
  behind(c, q, V, t) {
    const put = (...a) => KTart.put(...a), A = PPart; void t; const h = 1100 - q.y - q.h;
    if (q.kind === 'viaduct') { const g = c.crag.y(q.x + q.w / 2) - q.y; for (let i = 0; i < 3; i++) this.at(q.x, q.y, () => put('ppAq' + i, 396, g + 60, i ? 1 - i * 393 + 90 : 90, 24, p => A.aqueduct(p, q.w, g), 1.1)); }
    if (q.kind === 'barn') { const g = c.crag.y(q.x + q.w / 2) - q.y; this.at(q.x, q.y, () => put('ppBarn', q.w + 20, g + 30, 10, 4, p => A.barn(p, q.w, g), 1.1)); for (const u of [0.18, 0.52]) Lumen.lamp(q.x + q.w * u, q.y + 82, 120, '#f0b45c', 0.45); }
    if (q.kind === 'span') for (let x = 90; x < q.w - 50; x += 220) this.at(q.x + x, q.y + q.h, () => put('ppTres' + h, 150, h + 20, 75, 10, p => A.trestle(p, h), 1.1));
    if (q.kind === 'clock') this.at(q.x, q.y + q.h, () => put('ppBelfry', 190, 292, 10, 6, p => A.belfry(p, 280), 1.1));
    if (q.kind === 'wall' && q.hang) { const y = q.y + q.h, g = c.rects.find(r => r.kind === 'wall' && r.x === q.x && !r.hang).y - y; this.at(q.x, y, () => put('ppPass' + q.x, q.w + 10, g + 20, 5, 8, p => A.gateway(p, q.w, g), 1.1)); Lumen.lamp(q.x + q.w / 2, y + 92, 110, '#f0b45c', 0.5); }
    void V;
  },
  // two rows of the sea of clouds: behind what stands in it, and in front
  clouds(c, V, t, front) { const y = c.sea.y + (front ? 26 : -14) + Math.sin(t * 0.7 + front * 2) * 4; if (y - 130 > V.y + V.h) return; const o = front ? t * 9 : -t * 6, sp = artSprite('ppFloor' + front, 1280, 440, 0, 116, q => CBart.floor(q, front ? 5 : 13, SkyLand.LOOK.firstlight.cloud), 1); for (let x = Math.floor((V.x - o) / 1280) * 1280 + o; x < V.x + V.w; x += 1279.6) blitSprite(sp, x, y); },
  land(c, V, t, see) {
    const A = PPart, put = (...a) => KTart.put(...a);
    if (c.legs) c.legs.draw(); if (c.crag) c.crag.draw();
    for (const o of c.obs) if (o.k === 'gate' && see(o.x, 60)) { const y = ppGate(o, G.mst.rt), sh = o.hit < 0.5 ? Math.sin(o.hit * 50) * (0.5 - o.hit) * 14 : 0; this.at(o.x + sh, y, () => put('ppGrille', 76, 312, 38, 304, q => A.grille(q, 300), 1.2)); }
    for (const q of c.rects) {
      if (!see(q.x + q.w / 2, q.w / 2 + 60)) continue;
      if (q.kind === 'house') this.house(c, q, V);
      if (q.kind === 'span') for (let x = 0; x < q.w; x += 320) { const w = Math.min(320, q.w - x); this.at(q.x + x, q.y, () => put('ppSpan' + q.x + '_' + x, w + 24, 126, 12, 4, p => { p.save(); if (x) { p.beginPath(); p.rect(-0.5, -10, w + 40, 150); p.clip(); } if (x + w < q.w) { p.beginPath(); p.rect(-20, -10, w + 20.5, 150); p.clip(); } p.translate(-x, 0); A.span(p, q.w, q.v); p.restore(); }, 1.1)); }
      if (q.kind === 'clock') { this.at(q.x, q.y, () => put('ppClock', 220, 360, 25, 184, p => A.clock(p), 1.15)); const a = t * 0.1; Quill.bare(() => { ctx.lineCap = 'round'; for (const [an, l, w] of [[a, 38, 3.4], [a / 12 + 2, 26, 5]]) for (const [k, col] of [[w + 1.6, '#f3e2b6'], [w, '#33201e']]) { ctx.strokeStyle = col; ctx.lineWidth = k; ctx.beginPath(); ctx.moveTo(q.x + 85, q.y + 84); ctx.lineTo(q.x + 85 + Math.cos(an) * l, q.y + 84 + Math.sin(an) * l); ctx.stroke(); } ctx.fillStyle = '#c98a3a'; circle(q.x + 85, q.y + 84, 5); ctx.fill(); }); }
      if (q.kind === 'clockfoot') { this.at(q.x, q.y, () => put('ppClockF', 196, 286, 13, 4, p => A.clockFoot(p, q.h), 1.15)); Lumen.lamp(q.x + 85, q.y + 74, 90, '#f0b45c', 0.35); }
      if (q.kind === 'barn') this.at(q.x, q.y, () => put('ppBarnR', q.w + 60, 60, 30, 8, p => A.barnRoof(p, q.w), 1.1));
      if (q.kind === 'wall') { if (q.hang) this.at(q.x, q.y, () => put('ppKeep' + q.x, q.w + 56, q.h + 146, 28, 140, p => A.keep(p, q.w, q.h), 1.1)); else this.at(q.x, q.y, () => put('ppSill' + q.x, q.w + 50, q.h + 18, 25, 8, p => A.sill(p, q.w, q.h), 1.1)); }
    }
    for (const q of c.rects) if (q.kind === 'street') for (let x = Math.floor(V.x / 960) * 960; x < V.x + V.w; x += 960) blitSprite(artSprite('ppStreet', 962, 126, 1, 2, a => A.street(a), 1.1), x, q.y);
    // pieces of the land that come next, and as soon as those are there the first ones of the next race
    if (!Painters.on) return; const x = V.x + V.w; if (!A.ahead(c.crag, x, 4) || !A.ahead(c.legs, x, 3, [1, 2]) || V.x < c.len * 0.3) return;
    const n = PP_RACES[(PP_RACES.indexOf(c.def) + 1) % PP_RACES.length]; if (!this.next || this.next.def !== n) this.next = Object.assign({ def: n }, this.lands(n)); if (A.ahead(this.next.crag, 0, 3)) A.ahead(this.next.legs, 0, 3);
  },
  // one thing in the way
  thing(st, o, t) {
    const L = PP_HITS[o.k](o, st.rt), q = L[0], sh = o.hit < 0.5 ? Math.sin(o.hit * 50) * (0.5 - o.hit) * 14 : 0, A = PPart, put = (...a) => KTart.put(...a);
    if (o.k === 'mill') { for (let k = 0; k < 4; k++) this.at(o.x + sh, o.y, () => put('ppSail' + o.r, o.r + 22, 58, 12, 12, c => KTart.sail(c, o.r), 1.15), o.a + st.rt * o.v + k * 1.5708); this.at(o.x + sh, o.y, () => put('ktHub', 36, 36, 18, 18, c => KTart.hub(c), 1.3)); return; }
    if (o.k === 'balloon') { const z = 1 + sh * 0.006; this.at(q[0], q[1], () => put('ppBln' + o.pal, 140, 196, 70, 66, c => A.balloon(c, o.pal), 1.2), Math.sin(t * 0.6 + o.ph) * 0.03, z, 2 - z); return; }
    if (o.k === 'bell') { if (o.y < 400 && G.mst.c.key === 'castle') { const h = o.post - o.y; this.at(o.x, o.y, () => put('ppBellPost', 200, h + 50, 50, 40, c => A.bellPost(c, h), 1.1)); } const a = Math.atan2(q[0] - o.x, q[1] - o.y); this.at(o.x, o.y, () => put('ppBell', 120, 154, 60, 6, c => { QB.beam(c, -22, 4, 22, 4, 9, '#5d4030', 3); Quill.lines(c, [[-9, 6, -7, 22], [9, 6, 7, 22]], 4, '#4a4042', { a: 0, b: 0 }); c.translate(0, 110); CBart.bell(c); }, 1.2), -a); return; }
    if (o.k === 'mast') { if (!o.second) { const h2 = o.ship === 1 ? 330 : 0, w = h2 ? 790 : 560; this.at(o.x + sh, o.y + 6 + Math.sin(t * 1.1 + o.ph) * 5, () => put('ppShip' + o.ship, w, o.h + 74, 224, o.h + 28, c => A.ship(c, o.ship, o.h, h2), 1.1), Math.sin(t * 0.9 + o.ph) * 0.018); for (let i = 0; i < 4; i++) Lumen.lamp(o.x - 84 + i * 50, o.y - 26, 56, '#f0b45c', 0.4); Lumen.lamp(o.x - 204, o.y - 104, 120, '#f0c878', 0.6); } return; }
    if (o.k === 'wash') {
      const [a, b] = o.ends, L1 = b[0] - a[0], n = Math.round(o.w / 30); for (const [x, pole] of o.ends) { if (pole) this.at(x, o.y + pole, () => put('ppPole' + Math.round(pole), 30, pole + 18, 15, pole + 12, c => KTart.post(c, pole), 1.15)); else Quill.bare(() => { ctx.strokeStyle = '#2e2426'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, o.y, 4, 0, 6.3); ctx.stroke(); }); }
      Quill.bare(() => BLart.rope(a[0], o.y, b[0], o.y, 1.8, 34)); if (o.gone) return; for (let i = 0; i <= n; i++) { const x = o.x + i / n * o.w, u = (x - a[0]) / L1, k = (i * 5 + o.id) % 6; ctx.save(); ctx.translate(x, o.y + 68 * u * (1 - u)); ctx.transform(1, 0, Math.sin(t * 2.4 + i * 0.8) * 0.2, 1, 0, 0); put('ktCloth' + k, 48, 50, 24, 7, c => KTart.cloth(c, k), 1.3); ctx.restore(); } return; }
    if (o.gone && o.k !== 'rock') return;
    if (o.k === 'bird') { const f = Math.sin(t * (o.vulture ? 2.6 : o.hen ? 17 : 6.5) + o.id * 0.8); this.at(q[0], q[1], () => { if (o.hen) A.live.bird('hen', f); else if (o.vulture) A.live.bird('vulture', f * 0.5 + 0.4); else if (o.gull) A.live.bird('gull', f * 0.8 + 0.2); else SkyFolk.goose(ctx, f); }, 0, -(o.vulture ? 1 : o.hen ? 1.15 : 1.1), o.vulture ? 1 : o.hen ? 1.15 : 1.1); return; }
    if (o.k === 'kite') { this.at(q[0], q[1], () => this.kiteArt(o.col), Math.sin(t * 1.3 + o.ph) * 0.22 + 0.12, 0.94); return; }
    if (o.k === 'bats') { L.forEach((b, i) => this.at(b[0], b[1], () => A.live.bat(Math.sin(t * 15 + i * 1.7)), 0, 1.25)); return; }
    if (o.k === 'lantern') { if (o.hung) { Quill.bare(() => { ctx.strokeStyle = '#33262a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(o.x, o.hung); ctx.lineTo(q[0], q[1] - 36); ctx.stroke(); }); this.at(q[0], q[1] - 38, () => put('ppHung' + o.id % 4, 32, 50, 16, 5, c => KTart.lamp(c, o.id, 1), 2.2), (o.x - q[0]) * 0.012, 1.86); } else this.at(q[0], q[1], () => put('ppSkyL', 94, 94, 47, 47, c => A.skyLamp(c), 1.3), Math.sin(t * 0.9 + o.ph) * 0.06); Lumen.lamp(q[0], q[1], 84, '#f0b060', 0.5); return; }
    if (o.k === 'dragon') {
      const s = ppAge(o, st.rt); if (s < 0) return; const e = ppDragon(o, s, 14); Quill.bare(() => ['#4a817a', '#d2a044', '#b04434'].forEach((col, i) => KTart.strip(e[0], e[1] + i * 3 - 3, 1, 60 + i * 12, 8, col, t, i)));
      for (let i = 14; i >= 1; i--) { const [x, y, a] = ppDragon(o, s, i), k = clamp(Math.round(i * 12 / 14), 1, 12); this.at(x, y, () => put('ktHoop' + k, 70, 116, 36, 64, c => KTart.hoop(c, k), 1.2), a + 3.1416, -0.66, 0.66); if (i % 4 === 0) Lumen.lamp(x, y, 84, '#f0b060', 0.3); }
      const [x, y, a] = ppDragon(o, s, 0); this.at(x, y, () => { this.at(18, 14, () => put('ktJaw', 112, 76, 26, 24, c => KTart.jaw(c), 1.3), 0.12 + Math.sin(t * 5) * 0.12); put('ktHead', 236, 214, 118, 120, c => KTart.head(c), 1.3); Quill.bare(() => { ctx.fillStyle = '#8a2c22'; circle(31, -27, 7.4); ctx.fill(); ctx.fillStyle = '#1c1014'; ctx.beginPath(); ctx.ellipse(31.6, -27, 3.2, 6.8, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#fffbe8'; circle(34, -30.4, 2); ctx.fill(); }); }, a + 3.1416, -0.66, 0.66); Lumen.lamp(x, y, 120, '#f0905a', 0.4); return;
    }
    if (o.k === 'rock') { if (o.gone || !q) return; this.at(q[0], q[1], () => put('ppRock' + o.s + '_' + o.id % 3, 110, 110, 55, 55, c => A.boulder(c, o.s * 0.5, o.id % 3 + 1), 1.3), st.rt * 3 + o.id); return; }
    if (o.k === 'whale') { if (!q) return; const w = ppWhale(o, ppAge(o, st.rt)); this.at(w.x, w.y, () => { this.at(-296, 80, () => put('cbTail', 142, 140, 104, 70, c => CBart.tail(c), 1.1), Math.sin(t * 6) * 0.2); put('ppWhale', 712, 244, 342, 22, c => CBart.whale(c, true), 1.1); this.at(240, 80, () => { put('cbEye', 28, 24, 14, 12, c => CBart.eye(c), 1.6); put('cbIris', 18, 18, 9, 9, c => CBart.iris(c), 1.6); }); }, w.a, o.s); return; }
    if (o.k === 'bolt') {
      const s = (st.rt + o.ph) % o.every, k = clamp(s / 1.25, 0, 1), on = s >= 1.25 && s < 1.45, P = SkyLand.LOOK.squall.cloud, hot = { lite: '#f3ead0', mid: '#aeb3b4', dark: '#4d5a68' }, warn = s < 1.25, cl = (n, p) => put('ppCloud' + n, 500, 330, 250, 190, c => QB.cloud(Quill.raw(c), 0, 40, 400, p, 5, { foot: false }), 1);
      if (warn && k > 0.1) { const f = Math.floor(t * 12); if (f % 3) BLart.bolt(o.x, 190, 190 + 640 * k * k, f, 0.2 + 0.4 * k, 0.3); Quill.bare(() => { ctx.strokeStyle = `rgba(250,240,200,${0.7 * k})`; ctx.lineWidth = 2; for (const r of [1, 0.62]) { ctx.beginPath(); ctx.ellipse(o.x, 1004, (70 - 22 * k) * r, 9 * r, 0, 0, 6.3); ctx.stroke(); } }); Lumen.lamp(o.x, 150, 220 * k, '#fff0b0', 0.6 * k); }
      if (on) { BLart.bolt(o.x, 180, 1008, Math.floor(t * 14) + 5, 1, 1.25); Lumen.lamp(o.x, 600, 440, '#dfe6ee', 0.8); }
      this.at(o.x, 130, () => { cl('', P); const a = on ? 0.95 : warn ? 0.65 * k * k * (Math.floor(t * 12) % 3 ? 1 : 0.5) : 0; if (a > 0.02 || Quill.scouting) { ctx.globalAlpha *= a; cl('L', hot); } });
    }
  },
  kiteArt(k) { const n = [1, 4, 2][k % 3]; KTart.put('ktFar' + n + 'p', 100, 134, 74, 50, c => KTart.far(c, n), 1.3); },
  // things that were hit fly off
  gone(st, t) {
    for (const q of st.wash) { const o = q.o, u = q.t, x = q.x + q.vx * 0.5 * u, y = q.y + 340 * u * u - 90 * u, put = (...a) => KTart.put(...a); ctx.save(); ctx.globalAlpha *= clamp((1.4 - u) * 3, 0, 1);
      if (o.k === 'wash') for (let i = 0; i < 3; i++) { const k = (i * 2 + o.id) % 6; this.at(x + (i - 1) * (30 + 60 * u), y - i * 26 * u, () => put('ktCloth' + k, 48, 50, 24, 7, c => KTart.cloth(c, k), 1.3), u * (3 + i) * (i % 2 ? 1 : -1)); }
      else if (o.k === 'kite') this.at(x, y, () => this.kiteArt(o.col), u * 4, 0.94); else if (o.k === 'lantern') this.at(x, y, () => (o.hung ? put('ppHung' + o.id % 4, 32, 50, 16, 5, c => KTart.lamp(c, o.id, 1), 2.2) : put('ppSkyL', 94, 94, 47, 47, c => PPart.skyLamp(c), 1.3)), u * 3, o.hung ? 1.86 : 1);
      else if (o.k === 'bird') this.at(q.x + 160 * u, q.y - 260 * u, () => { const f = Math.sin(t * 22 + o.id); if (o.hen) PPart.live.bird('hen', f); else if (o.vulture) PPart.live.bird('vulture', f); else if (o.gull) PPart.live.bird('gull', f); else SkyFolk.goose(ctx, f); }, -0.6);
      else if (o.k === 'bats') for (let i = 0; i < 5; i++) this.at(q.x + Math.cos(i * 1.26) * (40 + 260 * u), q.y + Math.sin(i * 1.26) * (30 + 200 * u) - 60 * u, () => PPart.live.bat(Math.sin(t * 22 + i)), 0, 1.25); ctx.restore(); }
  },
  draw() {
    const st = G.mst, c = st.c; if (!c || !st.pl) return; const V = Cam.view(), t = reduceMotion ? 0 : G.clock, see = (x, m) => x > V.x - m && x < V.x + V.w + m, key = c.key;
    for (const o of c.obs) if (o.k === 'mast' && see(o.x, 620)) this.thing(st, o, t);
    this.land(c, V, t, see);
    for (const [x, y, w, foot] of c.ups) if (see(x, w + 60)) { const y1 = foot ? foot - 60 : key === 'storm' ? 1000 : key === 'town' ? 1000 : key === 'castle' ? 1100 : c.crag.y(x) - 24; PPart.live.warm(x, y - 330, y1, w, t, key); }
    for (const [x, k] of c.stalls) if (see(x, 60)) this.at(x, 1101, () => KTart.put('ppStall' + k, 112, 108, 56, 101, a => BLart.stall(a, k), 1.2));
    for (const [x, y, z, k] of c.crystals) if (see(x, 60)) { this.at(x, y, () => KTart.put('ppGem' + x, 110, 80, 55, 70, a => PPart.gem(a, z, k), 1.2)); Lumen.lamp(x, y - 24, 90, ['#e0a080', '#a8d0c4', '#e6c47c'][k], 0.35); }
    c.folk.forEach(([x, y], i) => { if (see(x, 40)) this.at(x, y, () => SkyFolk.folk(ctx, t + i * 0.7, { k: i, look: clamp((st.lead - x) / 300, -1, 1), up: Math.abs(st.lead - x) < 520 ? Math.abs(Math.sin(t * 5 + i)) : 0.15 }), 0, 1.12); });
    this.finish(st, c, V, t); this.start(st, c, t);
    for (const s of c.spouts) if (see(s[0], 200)) PPart.live.spout(s, t);
    for (const [x, y, w] of c.ups) if (key === 'storm' && see(x, 160)) { void y; PPart.live.boil(x, ppWave(c.sea, x, st.rt) + 6, w, t); }
    for (const o of c.obs) if (o.k !== 'mast' && o.k !== 'gate' && see(o.x - (o.v || 0) * Math.max(0, ppAge(o, st.rt)), o.wide || 440)) this.thing(st, o, t);
    this.gone(st, t); for (const g of c.rings) if (see(g.x, 60)) this.ring(st, g, t, 0);
    if (c.sea) { if (key === 'castle') this.clouds(c, V, t, 1); else { PPart.live.sea(c.sea, V, st.rt, 0); for (const x of c.buoys) if (see(x, 40)) { const y = ppWave(c.sea, x, st.rt); this.at(x, y + 8, () => KTart.put('ppBuoy', 44, 66, 22, 52, q => PPart.buoy(q), 1.25), Math.sin(st.rt * 1.7 + x) * 0.2); Lumen.lamp(x, y - 24, 80, '#f4d48a', 0.35 + 0.25 * Math.sin(st.rt * 3 + x)); } } }
    const [A, B] = st.pl; for (const P of [A, B]) this.trail(P); for (const P of A.x > B.x ? [B, A] : [A, B]) this.plane(st, P, t);
    for (const g of c.rings) if (see(g.x, 60)) this.ring(st, g, t, 1);
  },
  // a ring, and what holds it: a chain, a forked pole, or a small balloon of its own
  ring(st, g, t, front) {
    const h = g.hold, got = g.got[0] && g.got[1] && g.t > 0.3, fly = h.k === 'bal', dy = fly ? Math.sin(t * 2 + g.i) * 4 : 0, sw = h.k === 'chain' ? Math.sin(t * 1.3 + g.i) * 0.03 + (g.t < 1.2 ? Math.sin(g.t * 9) * 0.1 * (1.2 - g.t) : 0) : 0, p = g.t < 0.4 ? 1 + Math.sin(g.t * 7.85) * 0.22 : 1, put = (...a) => KTart.put(...a);
    ctx.save(); ctx.translate(g.x, g.y + dy); if (h.k === 'chain') { ctx.translate(0, -h.h); ctx.rotate(sw); ctx.translate(0, h.h); }
    if (!front) { if (h.k === 'chain') this.at(0, -h.h, () => put('ppChain' + Math.round(h.h), 26, h.h - 46, 13, 5, c => PPart.chain(c, h.h - 56), 1.3)); else if (fly) { const up = got ? Math.min(1, (g.t - 0.3) * 0.8) : 0; if (up < 1) { ctx.globalAlpha *= 1 - up; this.at(0, -54 - up * 160, () => put('ppRingBal' + g.i % 3, 58, 84, 29, 82, c => BLart.tiny(c, g.i), 1.7), Math.sin(t * 1.1 + g.i) * 0.05, 1.12); } } }
    if (!got) { if (g.got[0] || g.got[1]) ctx.globalAlpha *= 0.6; ctx.scale(p, p); put('ppRing' + front, 60, 124, 30, 66, c => PPart.ring(c, front), 1.3); }
    ctx.restore(); if (!front && h.k === 'pole') this.at(g.x, g.y + h.h, () => put('ppRPole' + Math.round(h.h) + g.i % 3, 54, h.h - 20, 18, h.h - 34, c => PPart.pole(c, h.h - 46, g.i), 1.3)); if (!front && !got && G.mst.c.def.dim) Lumen.lamp(g.x, g.y, 62, '#f0c870', 0.3);
  },
  // the catapult: a mast with a fork for each plane, somebody at the winch
  start(st, c, t) {
    const [x, a, b] = c.start; if (Cam.x > x + 500) return; const h = c.slingH; this.at(x, a, () => KTart.put('ppSling' + c.key, 160, h + 22, 80, 12, q => PPart.sling(q, b - a, h), 1.15)); [[-74, 2], [86, 4]].forEach(([d, k]) => this.at(x + d, this.ground(c, x + d, b + 40) + 1, () => SkyFolk.folk(ctx, t + k, { k, look: 1, up: st.pl.some(P => P.phase === 'hold') ? 0.2 : 1 }), 0, 1.1));
    Quill.bare(() => { ctx.lineCap = 'round'; for (const y0 of [a, b]) { const P = st.pl.find(q => q.phase === 'hold' && Math.abs(q.y - y0) < 4), px = P ? x - 74 * P.pull - 40 : x - 6, y = y0 + (P ? P.pull * 6 + 6 : 26), w = P ? 5.4 - P.pull * 1.8 : 4.6; for (const s of [-22, 22]) for (const [k, col] of [[w + 2, '#2a1c18'], [w, s < 0 ? '#7a3a2c' : '#a8503a']]) { ctx.strokeStyle = col; ctx.lineWidth = k; ctx.beginPath(); ctx.moveTo(x + s, y0); if (P) ctx.lineTo(px, y); else ctx.quadraticCurveTo(x + s * 0.7, y + 14, px, y + 8); ctx.stroke(); } if (P) { ctx.fillStyle = '#5a3a2c'; ctx.strokeStyle = '#2a1c18'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(px, y, 5, 9, 0, 0, 6.3); ctx.fill(); ctx.stroke(); } } });
  },
  // the finish: a chequered cloth that hangs from the festival's balloon; people wait for them there
  finish(st, c, V, t) {
    const x = c.len; if (x < V.x - 620 || x > V.x + V.w + 260) return; const sea = c.sea, put = (...a) => KTart.put(...a), f = sea ? (sea.kind === 'water' ? ppWave(sea, x, st.rt) + 4 : 1092) : Math.min(this.ground(c, x, 400), PP.H - 60), cut = st.ended ? st.pl.reduce((m, P) => (P.won ? P.y : m), 600) : 0;
    // somewhere to stand
    let g = d => this.ground(c, x + d, 400); if (sea && sea.kind === 'water') { this.at(x + 44, 926, () => put('ppJetty', 560, 176, 10, 6, q => PPart.jetty(q, 540, 166), 1.1)); g = () => 927; } else if (sea) { this.at(x + 230, 1062, () => put('ppEndIsle', 660, 250, 330, 30, q => SkyInk.isle(q, 620, 190, { P: 'dawn', seed: 12, vines: 5, grass: 8, flowers: ['#f0e2c2', '#d98a94', '#d2a548'] }), 1.1)); g = () => 1063; }
    this.at(x + 250, g(250), () => put('ppTent' + (sea ? 1 : 0), 250, 206, 125, 198, a => BLart.marquee(a, sea ? 1 : 0, 0.94), 1.1)); [80, 130, 180, 330, 380, 440].forEach((d, i) => this.at(x + d, g(d) + 1, () => SkyFolk.folk(ctx, t + i, { k: i, look: st.ended ? 1 : -1, up: Math.abs(st.lead - x) < 900 ? Math.abs(Math.sin(t * 5 + i)) : 0.2 }), 0, 1.12));
    const by = 128 + Math.sin(t) * 6; this.at(x, by, () => put('ppBln4', 140, 196, 70, 66, q => PPart.balloon(q, 4), 1.9), Math.sin(t * 0.6) * 0.02, 1.62); if (cut) st.cutT = (st.cutT || 0) + 1 / 60; else st.cutT = 0;
    // the cloth, in strips that lie beside each other; where somebody flies through, it tears
    const u = st.cutT || 0, sp = artSprite('ppCloth', 44, 168, 0, 0, q => PPart.cloth(q), 1.4), s2 = _spriteScale * sp.k, y0 = by + 196, off = y => { const below = y > cut, d = cut ? Math.min(1, u * 2) * (below ? 1 : 0.6) : 0, k = cut ? Math.max(0, 1 - Math.abs(y - cut) / 420) : 0; return Math.sin(y * 0.021 + t * 2.6) * 9 * clamp((y - y0) / 90, 0, 1) + d * k * 150 + Math.sin(t * 9 + y * 0.05) * 12 * d * k; }, fall = y => (cut && y > cut ? Math.min(f - y, u * u * 420 * (1 - (y - cut) / (f - cut + 1))) : 0);
    Quill.bare(() => { const bar = (X, Y) => { ctx.lineCap = 'round'; for (const [w, col] of [[8, '#2a1c18'], [5, '#a87a50']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(X - 26, Y); ctx.lineTo(X + 26, Y); ctx.stroke(); } }; for (const s of [-20, 20]) BLart.rope(x + s, by + 190, x + s * 1.1, y0, 1.8, 0); for (let y = y0; y < f - 1; y += 14) { const h = Math.min(14, f - y), a = off(y), b = off(y + h), d = fall(y), i = Math.round((y - y0) / 14) % 12; if (cut && y > cut && y - 14 <= cut) continue; ctx.save(); ctx.transform(1, 0, (b - a) / h, 1, x - 22 + a, y + d); ctx.drawImage(sp, 0, i * 14 * s2, sp.width, h * s2, 0, 0, 44, h + 0.8); ctx.restore(); } bar(x, y0); if (!sea) bar(x + off(f), f - 2); });
    if (sea && sea.kind === 'water') this.at(x + off(f), f + 6, () => put('ppBuoy', 44, 66, 22, 52, q => PPart.buoy(q), 1.25), Math.sin(st.rt * 1.7) * 0.15);
  },
  trail(P) {
    const L = P.tr; if (L.length < 3) return; Quill.bare(() => { ctx.lineCap = 'round'; for (const [w0, a0, dark] of [[2.4, 0.5, 1], [0, 1, 0]]) for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], u = i / L.length, k = clamp((b[2] - 330) / 380, 0.06, 1); ctx.strokeStyle = dark ? rgbaOf(PP_INK[P.k].d, u * 0.3 * k * a0) : rgbaOf(b[3] ? '#fffaf0' : PP_INK[P.k].wake, u * 0.7 * k); ctx.lineWidth = w0 + 1 + u * (b[3] ? 9 : 5) * k; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
      if (P.skim > 0.4 || P.boost > 0 || P.tail > 0.2 || P.slip > 0.4) { const col = P.tail > 0.2 ? '#f6d98a' : '#fffaf0'; for (let i = 0; i < 6; i++) { const z = hash(i, 7), u = (G.clock * 3.2 + z % 100 / 100) % 1, x = P.x + 70 - u * 210, y = P.y - 32 + (z >>> 7) % 64, dy = -Math.sin(P.ang) * 46; for (const [w, q] of [[3.6, 'rgba(60,44,40,0.3)'], [2, rgbaOf(col, 0.85)]]) { ctx.globalAlpha = Math.sin(u * 3.14); ctx.strokeStyle = q; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 24, y + dy * 0.5 - 3, x - 46, y + dy); ctx.stroke(); } } ctx.globalAlpha = 1; } });
  },
  plane(st, P, t) {
    const id = P.k, hold = P.phase === 'hold', x = P.x - (hold ? 74 * P.pull : 0), y = P.y + (hold ? P.pull * 6 : 0), wob = P.wob > 0 ? Math.sin(P.wob * 38) * 0.3 * P.wob : 0, sp = P.spin * 0.5;
    ctx.save(); ctx.translate(x, y); ctx.rotate(P.ang + wob + sp + (hold ? -0.04 : Math.sin(t * 5 + id * 2) * 0.02)); const sy = Math.cos(P.rollA), st1 = clamp(1 + (P.sp - 420) / 3000, 0.95, 1.12), up = sy >= 0 ? 1 : -1; ctx.scale(st1 * 1.12, 1.12 / st1); if (P.imm > 0 && Math.floor(P.imm * 14) % 2) ctx.globalAlpha = 0.62;
    const mood = P.wob > 0.2 || P.slide > 0 ? 'scared' : P.rollT > 0 ? 'fierce' : P.boost > 0 || P.won ? 'happy' : P.stall > 0 ? 'wow' : P.mood === 'sad' && st.ended ? 'sad' : undefined;
    const pilot = () => { ctx.save(); ctx.scale(1, up * Math.max(0.35, Math.abs(sy))); Lens.hero(id, -10, 6, { s: 1.02, pose: 'sit', hands: [[10, -8], [14, -7]], mood, air: true, gaze: [0.8, P.up ? -0.4 : 0.1] }); ctx.restore(); };
    if (up < 0) pilot(); ctx.save(); ctx.scale(1, Math.sign(sy || 1) * Math.max(0.16, Math.abs(sy))); KTart.put('ppPlane' + id, 140, 60, 66, 26, c => PPart.plane(c, id), 1.5); ctx.restore(); if (up > 0) pilot();
    ctx.restore(); ctx.globalAlpha = 1;
    if (P.zap > 0) { P.zap -= 1 / 60; Quill.bare(() => { for (const [w, col] of [[4.4, 'rgba(60,50,40,0.7)'], [2.2, '#fff4b8']]) for (let i = 0; i < 4; i++) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); const a = i * 1.57 + t * 20; for (let k = 0; k < 4; k++) ctx.lineTo(x + Math.cos(a) * (20 + k * 12) + (k % 2) * 9, y + Math.sin(a) * (20 + k * 12)); ctx.stroke(); } }); Lumen.lamp(x, y, 140, '#fff2b0', 0.8); }
    if (st.c.def.dim || st.dark > 0.2) Lumen.lamp(x, y, 130, '#fff0d8', st.c.key === 'storm' ? 0.5 : st.dark > 0.2 ? 0.5 * st.dark : 0.2);
    // the pull: how far, and where the gold is
    if (hold && isLive()) { const X = P.x + 78, h = 96, y0 = P.y + 40; Quill.bare(() => { ctx.fillStyle = '#6d4c34'; ctx.strokeStyle = '#2a1c18'; ctx.lineWidth = 2; rr(X - 11, y0 - h - 6, 22, h + 12, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2f221f'; rr(X - 6, y0 - h, 12, h, 4); ctx.fill(); const g = ctx.createLinearGradient(0, y0, 0, y0 - h); g.addColorStop(0, '#5a7f8a'); g.addColorStop(0.8, '#d98a4a'); g.addColorStop(0.86, '#eebc4a'); g.addColorStop(1, '#f9e6a0'); ctx.fillStyle = g; ctx.globalAlpha = 0.4; rr(X - 6, y0 - h, 12, h, 4); ctx.fill(); ctx.globalAlpha = 1; ctx.save(); ctx.beginPath(); ctx.rect(X - 6, y0 - h * P.pow, 12, h); ctx.clip(); rr(X - 6, y0 - h, 12, h, 4); ctx.fill(); ctx.restore(); for (const [w, col] of [[5, '#2a1c18'], [2.6, '#fdf3d4']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(X - 14, y0 - h * PP.gold); ctx.lineTo(X + 14, y0 - h * PP.gold); ctx.stroke(); } }); }
    // rolls left, for a moment after they change
    if (P.pip < 1.6 && !hold) { const a = clamp((1.6 - P.pip) * 3, 0, 1); ctx.globalAlpha = a; for (let i = 0; i < Math.max(P.rolls, 3); i++) this.dart(x - (Math.max(P.rolls, 3) - 1) * 9 + i * 18, y + 44, 0.8, i < P.rolls ? id : -1); ctx.globalAlpha = 1; }
  },
  dart(x, y, s, k) { Quill.bare(() => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; const P = q => { ctx.beginPath(); ctx.moveTo(-9, -5); ctx.lineTo(9, 1); ctx.lineTo(-6, 7); ctx.lineTo(-5, 2); ctx.closePath(); if (q) ctx.fill(); ctx.stroke(); }; ctx.fillStyle = k < 0 ? 'rgba(34,26,26,0.5)' : PP_INK[k].a; ctx.strokeStyle = '#241816'; ctx.lineWidth = 4; P(1); ctx.strokeStyle = k < 0 ? 'rgba(244,232,206,0.5)' : '#fbf1d8'; ctx.lineWidth = 1.5; P(0); ctx.restore(); }); },
  drawTop() {
    const st = G.mst, c = st.c; if (!c) return; const V = Cam.view(), t = reduceMotion ? 0 : G.clock;
    if (c.key === 'storm') Quill.bare(() => { for (const [n, col, w, sp] of [[70, 'rgba(206,218,222,0.34)', 1.7, 1], [30, 'rgba(232,238,236,0.4)', 2.4, 1.3]]) { ctx.strokeStyle = col; ctx.lineWidth = w / Cam.z; ctx.beginPath(); for (let i = 0; i < n; i++) { const h = hash(i, n), x = V.x + ((h % 1700 - t * 420 * sp - V.x * 0.6) % V.w + V.w) % V.w, y = V.y + ((h >>> 8) % 900 + t * 1100 * sp) % V.h; ctx.moveTo(x, y); ctx.lineTo(x - 11 * sp, y + 32 * sp); } ctx.stroke(); } });
  },
  // for the painters in the background (js/painters.js): all five lands from end to end, this race's first. What a race leaves to
  // chance (how high a ring hangs, a washing line or a kite) comes in five steps, so five courses show every picture there is.
  pictures() {
    if (!SkyLand.listing()) return; const st = G.mst, was = [G.mst, G.clock, Cam.x, Cam.y, Cam.z, Cam.cx, Cam.cy], i0 = Math.max(0, PP_RACES.indexOf(st.c.def)), rnd = this.rand, z = 0.8, w = W / z, h = H / z;
    SkyLand.soon(PP_RACES.map((r, i) => PP_RACES[(i0 + i) % PP_RACES.length].sky)); this.rand = () => 0.5;
    try {
      for (let i = 0; i < PP_RACES.length; i++) {
        const def = PP_RACES[(i0 + i) % PP_RACES.length], c = i ? this.course(def, (a, b) => (a + b) / 2) : st.c, q = Object.assign({}, st, { c: i ? c : Object.assign({}, c, { obs: c.obs.map(o => Object.assign({}, o)) }), rt: 1.3, wash: [], lead: 0, dark: 0 }); for (const o of q.c.obs) if (o.at !== undefined) o.t0 = 0; q.pl = st.pl.map(P => Object.assign({}, P, { tr: [] })); G.mst = q;
        for (let x = def.start[0] - 200; x < def.len + 500; x += w * 0.8) for (const y of [H / z / 2, PP.H - h / 2]) { G.clock = 1; Object.assign(Cam, { x, y: y - h / 2, z, cx: x + w / 2, cy: y }); for (const k of ['back', 'draw']) { ctx.save(); try { this[k](); } catch (e) { console.warn('painter: paperplane ' + k + ': ' + e.message); } ctx.restore(); } }
        PPart.all(c.crag, def.len); PPart.all(c.legs, def.len); if (def.key === 'castle' || def.key === 'valley') for (let k = 0; k < 5; k++) SkyLand.puff('pp' + def.key, SkyLand.LOOK[def.sky[1]].cloud, k, 230, { seed: 6 });
        for (let k = 0; k < 5; k++) { const e = this.course(def, (a, b) => a + (b - a) * (k + 0.5) / 5, c); for (const g of e.rings) this.ring(q, g, 0, 0); for (const o of e.obs) if (o.k === 'wash' || o.k === 'rock') { o.t0 = 0; this.thing(q, o, 0); } }
      }
      for (let k = 0; k < 7; k++) for (const look of [-1, 0, 1]) SkyFolk.folk(ctx, 0, { k, look }); MODES.kite.farKites(() => ({ x: 480, y: 270, on: true }), 0, 0);
    } finally { this.rand = rnd; [G.mst, G.clock, Cam.x, Cam.y, Cam.z, Cam.cx, Cam.cy] = was; }
  },
  hud() {
    const st = G.mst, c = st.c, m = G.match; if (!c || !st.pl) return; const big = hudBig(), y = big ? 104 : 88, w = 330, x0 = W / 2 - w / 2, [A, B] = st.pl;
    ctx.fillStyle = 'rgba(16,18,24,0.6)'; rr(x0 - 14, y - 7, w + 28, 14, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.28)'; rr(x0, y - 1.5, w, 3, 1.5); ctx.fill(); for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#ffffff' : '#1a1c26'; ctx.fillRect(x0 + w - 3 + (i % 2) * 3, y - 6 + Math.floor(i / 2) * 4, 3, 4); }
    for (const P of A.x > B.x ? [B, A] : [A, B]) this.dart(x0 + clamp((P.x - c.start[0]) / (c.len - c.start[0]), 0, 1) * w, y - 1, 1.15, P.k);
    for (const P of st.pl) for (let i = 0; i < P.rolls; i++) this.dart(P.k ? x0 + w + 32 + i * 21 : x0 - 32 - i * 21, y, 0.95, P.k);
    // (words and tags at the top keep clear of this line too)
    const b = G.matchHudBox; if (b) { b.y1 = y - 4; b.x0 = Math.min(b.x0, x0 - 44 - 21 * A.rolls); b.x1 = Math.max(b.x1, x0 + w + 44 + 21 * B.rolls); }
    // what to do: the throw, then the nose. Up there the tag hangs under the plane
    if (isLive() && m) for (const P of st.pl) { const o = { flip: 78 }; if (P.phase === 'hold') { if (m.goT < 0.1) HUD.prompt(P.k, 'act', P.held ? 'Let go in the gold!' : 'Hold', { at: [P.x + (P.held ? 192 : 150), P.y + 34] }); /* (beside the gauge, once GO! has faded) */ } else if (m.round === 1 && P.phase === 'fly') { if (P.fly > 0.6 && P.fly < 4.4) HUD.prompt(P.k, ['jump', 'down'], 'Climb, dive', o); else if (P.fly > 7 && P.fly < 10 && P.rolls >= PP.rolls) HUD.prompt(P.k, 'act', 'Roll!', o); } }
  },
});
