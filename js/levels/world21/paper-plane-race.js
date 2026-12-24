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
const PP_INK = [{ a: '#ff9a68', b: '#ffd2b4', c: '#e0653a', d: '#8a2f16', wake: '#ffb48c' }, { a: '#6fa6ff', b: '#cfe0ff', c: '#3f74dc', d: '#1f4396', wake: '#9fc4ff' }];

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
const PP_CRAG = {
  valley: { col: '#94694b', deep: '#33233f', stone: '#b99a78', rim: '#fff0c0', top: '#8edb57', top2: '#4b9a45', cover: 15 },
  canyon: { col: '#c9623c', deep: '#3f1836', stone: '#e48f5c', rim: '#ffe0a6', top: '#f3b868', top2: '#cc7e40', cover: 8 },
  storm: { col: '#66779f', deep: '#1c2450', stone: '#93a5c8', rim: '#e0ecff', top: '#6fb098', top2: '#3d7a72', cover: 9 },
  stormFar: { col: '#3c4a78', deep: '#161d44', stone: '#53649a', rim: '#8fa4d6', top: '' },
  castle: { col: '#8f84b8', deep: '#3a2f6c', stone: '#b6abd8', rim: '#ffe6d0', top: '#a6dc7a', top2: '#5fa765', cover: 13 },
};
const ppTrees = (kinds, leaf, s, every, seed) => ({ every, up: 0.86, box: 170, s, paint: (c, z, R) => Brush.tree(c, 0, 4, z, { leaf: R.pick(leaf) }, R.int(1, 40), R.pick(kinds)) });
// a glowing mushroom of the caves
const ppShroom = (c, z, R) => { const col = R.pick(['#7fe0d0', '#ffb87a', '#b79cff']); for (const [x, k] of [[0, 1], [z * 0.42, 0.55], [-z * 0.36, 0.42]]) { const h = z * k; c.fillStyle = '#e8d8d0'; rrOn(c, x - h * 0.09, -h * 0.8, h * 0.18, h * 0.84, 3); c.fill(); const g = c.createLinearGradient(0, -h * 1.1, 0, -h * 0.6); g.addColorStop(0, Brush.lite(col, 0.4)); g.addColorStop(1, Brush.dark(col, 0.25)); c.fillStyle = g; c.beginPath(); c.moveTo(x - h * 0.42, -h * 0.66); c.bezierCurveTo(x - h * 0.4, -h * 1.2, x + h * 0.4, -h * 1.2, x + h * 0.42, -h * 0.66); c.quadraticCurveTo(x, -h * 0.52, x - h * 0.42, -h * 0.66); c.fill(); c.fillStyle = 'rgba(255,255,255,0.75)'; for (const [a, b] of [[-0.18, 0.84], [0.05, 0.96], [0.2, 0.78]]) { circleOn(c, x + a * h, -b * h, h * 0.045); c.fill(); } } };
const PP_RACES = [
  { key: 'valley', name: 'Windmill Valley', len: 10900, set: 'valley', start: [270, 520, 640], music: 1,
    look: { sky: ['#2f86e4', '#7cc8f6', '#dff2f4', '#fff0cc'], sun: [742, 108, 34, '#ffe9a4'], haze: '#d9ecf2', fog: 0.3, shade: ['#ffe2b0', 0.04], stars: 0 }, light: { day: 1, dayCol: '#fffaf0', sun: [742, 108], sunCol: '#fff0c4', rays: 0.24, mist: 0, haze: 0.03, hazeCol: '#e6f0ea', shadowTint: '#2f3a78', vignette: 0.22, caustics: 0 },
    crag: () => ({ floor: [[-300, 800], [120, 790], [420, 800], [760, 960], [1250, 1090], [1750, 1060], [2250, 960], [2650, 930], [3050, 1010], [3500, 1070], [3850, 960], [4150, 800], [4420, 770], [4750, 880], [5150, 1050], [5600, 1080], [6900, 1080], [7250, 1010], [7600, 880], [7900, 850], [8250, 960], [8550, 1060], [9350, 1070], [9750, 1010], [10200, 1000], [12400, 1000]],
      grow: [ppTrees(['oak', 'birch', 'oak', 'pine'], ['#5fae4c', '#7cc252', '#4c9a4e', '#e8a95a'], [70, 128], 190, 1), { every: 90, up: 0.8, box: 60, s: [18, 34], paint: (c, z, R) => Brush.bush(c, 0, 3, z, { leaf: R.pick(['#57a94f', '#74bb4d']), berry: R.pick(['#ff8fb0', '#ffd447']) }, R.int(1, 30)) }, { every: 26, up: 0.6, box: 30, s: [8, 15], paint: (c, z, R) => { Brush.grass(c, -13, 13, () => 1, z, ['#4b9a45', '#8edb57', '#c2f08a'], R.int(1, 99)); if (R() < 0.6) { c.fillStyle = R.pick(['#fff6cf', '#ffd447', '#ff9fb8', '#ffffff']); circleOn(c, R(-9, 9), -z * 0.8, 2.6); c.fill(); } } }] }),
    rects: [[5700, 800, 1040, 38, 'viaduct'], [8640, 780, 560, 34, 'barn']],
    build(c, A, R) {
      c.ups.push([3880, 820, 130], [7420, 760, 130], [1300, 700, 140], [9500, 800, 120]);
      A('mill', 2620, 740, { r: 172, v: 0.75, a: R(0, 1.5), foot: 935 }); A('mill', 4820, 640, { r: 188, v: -0.85, a: R(0, 1.5), foot: 905 }); A('mill', 8080, 640, { r: 180, v: 0.95, a: R(0, 1.5), foot: 890 });
      A('balloon', 1820, R(430, 520), { pal: 0 }); A('balloon', 6200, R(440, 520), { pal: 1 }); A('balloon', 9900, R(500, 600), { pal: 2 }); A('kite', 1300, 640, { col: 1, foot: 1085 }); A('kite', 7050, R(560, 680), { col: 2, foot: 1040 });
      const gy = R(520, 640); for (let i = 0; i < 7; i++) A('bird', 5000 + Math.abs(i - 3) * 62 + 240, gy + (i - 3) * 56, { v: 130, at: 3500, amp: 7, flock: true });
      for (let i = 0; i < 4; i++) A('bird', 8860 + i * 90, 930 + (i % 2) * 60, { amp: 12, hen: true });
      c.rings.push([900, 720], [1560, 900], [2200, 800], [3300, 900], [3560, 900], [4300, 600], [5500, 900], [5980, 940], [6220, 960], [6460, 940], [6220, 660], [7760, 640], [8720, 930], [9100, 930], [8900, 640], [10100, 820], [10450, 760]);
      c.folk.push([1440, 1075], [1500, 1078], [2900, 985], [7000, 1075], [7060, 1068]);
    } },
  { key: 'town', name: 'Kite Town', len: 11000, set: 'town', start: [250, 440, 560], music: 2,
    look: { sky: ['#3a45a8', '#a8629e', '#ff9468', '#ffd488'], sun: [690, 300, 50, '#ffb850'], haze: '#ffa884', fog: 0.3, shade: ['#8c3f7c', 0.24], stars: 0.1, lit: 0.6 }, light: { day: 0.96, dayCol: '#ffe2cc', sun: [690, 300], sunCol: '#ffa860', rays: 0.24, mist: 0, haze: 0.03, hazeCol: '#ff9f7c', shadowTint: '#3a1a58', vignette: 0.3, caustics: 0 },
    houses: [[-300, 800, 700, 0], [980, 600, 860, 2], [1760, 480, 690, 1], [3380, 540, 830, 3], [3920, 420, 640, 4], [5700, 480, 900, 0], [6180, 420, 740, 2], [8300, 600, 850, 1], [9080, 540, 720, 3]],
    rects: [[-400, 1100, 13000, 200, 'street'], [2760, 780, 560, 120, 'span', 4], [6680, 690, 660, 120, 'span', 1], [7700, 380, 170, 170, 'clock'], [7700, 830, 170, 280, 'clockfoot']],
    build(c, A, R) {
      c.ups.push([2140, 560, 90, 690], [4200, 500, 90, 640], [1480, 700, 80, 860], [6420, 560, 90, 740], [9400, 560, 90, 720], [5000, 800, 130]);
      A('wash', 700, R(720, 780), { w: 210 }); A('wash', 2330, 860, { w: 330 }); A('wash', 2360, R(560, 640), { w: 300 }); A('wash', 4440, 780, { w: 260 }); A('wash', 7430, R(600, 700), { w: 220 });
      A('kite', 1560, R(560, 660), { col: 0, foot: 860 }); A('kite', 3620, R(500, 600), { col: 2, foot: 830 }); A('kite', 5960, R(560, 660), { col: 1, foot: 900 }); A('kite', 8640, R(520, 640), { col: 2, foot: 850 });
      A('dragon', 6300, R(560, 640), { at: 4150, wide: 1500 }); A('bell', 7785, 560, { });
      for (let i = 0; i < 6; i++) A('lantern', 6740 + i * 104, 880 + (i % 2) * 110, { }); for (let i = 0; i < 4; i++) A('bird', 8120 + i * 60, 560 + i * 46, { v: 110, at: 6700, amp: 12 });
      for (let i = 0; i < 5; i++) A('lantern', 10050 + i * 150, 660 + (i % 3) * 120, { });
      c.rings.push([820, 900], [1300, 760], [2560, 1000], [2860, 1000], [3100, 1000], [2700, 640], [4000, 520], [4700, 900], [5000, 980], [5300, 900], [6400, 620], [6860, 1010], [7100, 1010], [7560, 760], [8200, 780], [8900, 960], [9700, 900], [10300, 960]);
      c.folk.push([560, 1100], [640, 1100], [1660, 1100], [2500, 1100], [3000, 1100], [4600, 1100], [4660, 1100], [5300, 1100], [7500, 1100], [8100, 1100], [9760, 1100], [10200, 1100]);
      c.stalls.push([730, 0], [2620, 1], [4860, 2], [5460, 0], [7560, 1], [8020, 2], [9860, 0]);
    } },
  { key: 'canyon', name: 'Red Canyon', len: 11200, set: 'mesa', start: [260, 340, 460], music: 3,
    look: { sky: ['#1f8fd0', '#6cc8dc', '#ffe2a8', '#ffb468'], sun: [250, 120, 36, '#fff0b8'], haze: '#ffc48c', fog: 0.34, shade: ['#ff9a5c', 0.06], stars: 0 }, light: { day: 1, dayCol: '#fff2de', sun: [250, 120], sunCol: '#ffe2a0', rays: 0.3, mist: 0, haze: 0.03, hazeCol: '#ffc48c', shadowTint: '#48204c', vignette: 0.28, caustics: 0 },
    crag: () => ({ floor: [[-300, 620], [60, 600], [430, 610], [560, 760], [640, 960], [1000, 1080], [1700, 1060], [2100, 940], [2450, 900], [2900, 1010], [3500, 1060], [4100, 980], [4500, 860], [4900, 830], [5300, 930], [5800, 1060], [6500, 1090], [7000, 1010], [7500, 900], [7900, 870], [8300, 980], [8800, 1080], [9500, 1060], [9900, 960], [10300, 900], [12600, 900]],
      roofs: [[[2700, -400], [2820, 200], [3050, 520], [3400, 640], [3800, 600], [4200, 470], [4500, 380], [4700, 100], [4800, -400]], [[6050, -400], [6150, 260], [6400, 560], [6800, 660], [7200, 560], [7600, 470], [8000, 480], [8350, 620], [8700, 660], [9000, 420], [9150, -400]]],
      rocks: [[[1250, 640], [1480, 560], [1800, 560], [2020, 650], [1800, 720], [1480, 730]], [[5120, 560], [5400, 500], [5720, 540], [5820, 620], [5500, 680], [5200, 650]], [[9560, 560], [9800, 500], [10060, 560], [9820, 640]]],
      grow: [...[[-400, 2760], [4760, 6120], [9140, 12600]].map(([from, to]) => ({ every: 150, up: 0.88, box: 120, s: [50, 104], from, to, paint: (c, z, R) => PPart.cactus(c, z, R) })), { every: 210, up: 0.8, box: 70, s: [18, 46], from: 2860, to: 4640, paint: ppShroom }, { every: 210, up: 0.8, box: 70, s: [18, 46], from: 6300, to: 9000, paint: ppShroom }, { every: 120, up: 0.8, box: 50, s: [14, 26], paint: (c, z, R) => (R() < 0.5 ? Brush.rock(c, 0, 4, z * 1.5, { col: '#d9794c' }, R.int(1, 40)) : Brush.bush(c, 0, 3, z, { leaf: R.pick(['#a8a052', '#8a9a58']) }, R.int(1, 30))) }, { every: 150, up: -0.72, box: 80, s: [26, 64], paint: (c, z, R) => { c.fillStyle = '#a8492e'; c.beginPath(); c.moveTo(-z * 0.26, 4); c.lineTo(R(-3, 3), -z); c.lineTo(z * 0.26, 4); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,200,140,0.35)'; c.beginPath(); c.moveTo(0, 4); c.lineTo(0, -z * 0.94); c.lineTo(z * 0.24, 4); c.closePath(); c.fill(); } }] }),
    rects: [], caves: [[2860, 4640], [6240, 9040]],
    build(c, A, R) {
      c.ups.push([2260, 700, 130], [4640, 640, 120], [7640, 700, 110], [10020, 700, 120], [900, 760, 120]);
      c.falls.push([2620, 90, 900], [5960, 90, 1070], [9240, 100, 1070]);
      for (const x of [6560, 6820, 7080, 7340, 7900, 8200, 8480]) A('rock', x + R(-40, 40), 0, { s: R(56, 86), at: x - 760, roof: true });
      A('bats', 3300, R(800, 860), {}); A('bats', 3950, R(740, 800), {}); A('bats', 8650, R(840, 900), {}); for (let i = 0; i < 3; i++) A('bird', 1300 + i * 130, 440 + i * 40, { amp: 18, vulture: true }); for (let i = 0; i < 3; i++) A('bird', 5300 + i * 130, R(380, 440), { amp: 18, vulture: true });
      A('kite', 9700, 420, { col: 0, foot: 520 });
      c.rings.push([760, 700], [1500, 880], [1800, 880], [1640, 460], [2420, 780], [3120, 820], [3560, 860], [4050, 780], [4850, 660], [5450, 820], [5420, 400], [6260, 860], [6900, 860], [7560, 700], [8050, 700], [8560, 860], [9060, 860], [9820, 820], [10400, 720]);
      c.crystals.push([3080, 1030], [3300, 1040], [3560, 1056], [3860, 1024], [4180, 962], [6380, 1086], [6600, 1080], [6900, 1026], [7220, 960], [7480, 908], [7760, 884], [8060, 900], [8380, 1000], [8700, 1066], [8900, 1078]);
    } },
  { key: 'storm', name: 'Storm Sea', legs: [[[5540, 600], [5760, 600], [5720, 800], [5752, 1000], [5790, 1300], [5480, 1300], [5540, 1000], [5570, 800]], [[6280, 600], [6500, 600], [6470, 800], [6500, 1000], [6560, 1300], [6240, 1300], [6290, 1000], [6310, 800]]], len: 11400, set: 'sea', start: [260, 420, 540], music: 4, sea: { y: 1010, a: 26, kind: 'water' },
    look: { sky: ['#0b1230', '#1c2a5a', '#3a4c80', '#5f7ca0'], sun: [250, 130, 34, '#dfe8ff'], moon: true, haze: '#3a4c80', fog: 0.3, shade: ['#141e4a', 0.4], stars: 0.3 }, light: { day: 0.84, dayCol: '#c9d6fa', sun: [250, 130], sunCol: '#cfdcff', rays: 0.05, mist: 0.03, mistCol: '#5a6ca0', haze: 0.02, hazeCol: '#3a4c80', shadowTint: '#0c1236', vignette: 0.4, caustics: 0 },
    crag: () => ({ floors: [[[-400, 640], [120, 620], [420, 640], [520, 800], [620, 1100], [700, 1400]]], rocks: [[[2850, 1300], [2900, 1000], [2960, 860], [3040, 760], [3130, 800], [3200, 960], [3270, 1300]], [[5470, 610], [5560, 500], [5760, 440], [6020, 420], [6280, 450], [6480, 520], [6560, 620], [6440, 690], [6240, 660], [6010, 620], [5780, 660], [5600, 690]], [[9000, 1300], [9080, 1000], [9180, 800], [9290, 860], [9380, 1300]]],
      grow: [{ every: 40, up: 0.6, box: 40, s: [9, 18], paint: (c, z, R) => Brush.grass(c, -13, 13, () => 1, z, ['#356a66', '#5f9a86'], R.int(1, 99)) }] }),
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
  { key: 'castle', name: 'Castle in the Clouds', len: 11600, set: 'heights', start: [250, 300, 420], music: 5, sea: { y: 1120, a: 16, kind: 'cloud' },
    look: { sky: ['#2f62cc', '#8f8ce4', '#ffa892', '#ffdc88'], sun: [700, 330, 54, '#ffd86a'], haze: '#ffb89c', fog: 0.26, shade: ['#e88a78', 0.16], stars: 0.1 }, light: { day: 1, dayCol: '#fff0e2', sun: [700, 330], sunCol: '#ffd494', rays: 0.26, mist: 0, haze: 0.03, hazeCol: '#ffb89c', shadowTint: '#48306c', vignette: 0.26, caustics: 0 },
    crag: () => ({ rocks: [[[-500, 560], [430, 556], [470, 600], [300, 780], [60, 900], [-300, 820]], [[1240, 800], [1840, 792], [1890, 840], [1650, 960], [1480, 1010], [1300, 900]], [[2300, 560], [2760, 552], [2800, 590], [2600, 700], [2480, 740], [2350, 650]], [[3300, 860], [5300, 852], [5360, 900], [5000, 1040], [4300, 1070], [3600, 1040]], [[5800, 600], [6180, 592], [6220, 640], [6020, 740], [5860, 700]], [[6700, 560], [8700, 552], [8760, 600], [8300, 760], [7600, 800], [6900, 740]], [[9500, 860], [9820, 852], [9860, 890], [9680, 990], [9560, 950]]],
      grow: [ppTrees(['pine', 'blossom', 'oak'], ['#5fae6c', '#ff9fc0', '#7cc06a'], [60, 104], 230, 2), { every: 26, up: 0.7, box: 30, s: [8, 14], paint: (c, z, R) => { Brush.grass(c, -13, 13, () => 1, z, ['#5fa765', '#a6dc7a', '#d6f4a8'], R.int(1, 99)); if (R() < 0.4) { c.fillStyle = R.pick(['#fff6cf', '#ffffff', '#ffb0c8']); circleOn(c, R(-9, 9), -z * 0.8, 2.6); c.fill(); } } }, { every: 90, up: -0.4, box: 60, s: [16, 40], paint: (c, z, R) => { c.strokeStyle = R.pick(['#4f8f5c', '#6fae6a']); c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(R(-8, 8), -z * 0.5, R(-5, 5), -z); c.stroke(); } }] }),
    rects: [[3600, 60, 120, 380, 'wall', 1], [3600, 700, 120, 162, 'wall'], [4650, 60, 120, 470, 'wall', 1], [4650, 770, 120, 92, 'wall'], [7060, -40, 130, 270, 'wall', 1], [7060, 460, 130, 100, 'wall'], [8100, -40, 130, 200, 'wall', 1], [8100, 400, 130, 160, 'wall']],
    build(c, A, R) {
      A('gate', 3660, 0, { y0: 440, y1: 700, v: 1.5, ph: R(0, 6) }); A('gate', 4710, 0, { y0: 530, y1: 770, v: 1.7, ph: R(0, 6) }); A('gate', 7125, 0, { y0: 230, y1: 460, v: 1.7, ph: R(0, 6) }); A('gate', 8165, 0, { y0: 160, y1: 400, v: 1.9, ph: R(0, 6) });
      A('mill', 1560, 560, { r: 170, v: 0.9, a: 0, foot: 796 }); A('mill', 9300, 700, { r: 190, v: -1, a: 0, foot: 1120 }); A('mill', 10150, 640, { r: 190, v: 1.1, a: 0, foot: 1120 });
      A('balloon', 900, R(640, 720), { pal: 3 }); A('balloon', 2960, R(480, 560), { pal: 1 }); A('balloon', 5560, R(620, 700), { pal: 0 }); A('bell', 5990, 330, {});
      const gy = R(700, 780); for (let i = 0; i < 7; i++) A('bird', 6700 + Math.abs(i - 3) * 62, gy + 130 + (i - 3) * 50, { v: 120, at: 5000, amp: 7, flock: true });
      for (const [x, y] of [[4000, 740], [4250, 640], [4480, 760], [7500, 420], [7800, 330]]) A('lantern', x, y, {});
      c.falls.push([5330, 70, 1130], [8740, 80, 1130]); c.ups.push([1080, 760, 110], [2150, 640, 120], [3180, 800, 110], [5620, 760, 110], [6480, 620, 120], [9000, 900, 110]);
      c.rings.push([700, 460], [1240, 640], [2060, 760], [2560, 440], [3060, 740], [3480, 600], [4120, 560], [4560, 660], [5200, 760], [5900, 480], [6420, 480], [6940, 360], [7400, 400], [7980, 280], [8500, 300], [8900, 560], [9100, 880], [9600, 700], [9900, 960], [10500, 820], [11000, 760]);
      for (const x of [3400, 3800, 4500, 4900, 5150, 6850, 7300, 7700, 8400, 8600]) c.folk.push([x, x < 6000 ? 856 : 556]);
    } },
];
(() => {
  const LV = LEVELS.find(l => l.name === 'Paper Plane Race');
  for (const k of ['map', 'rooms', 'signs', 'howTo', 'legend', 'switches']) delete LV[k];
  Object.assign(LV, {
    mode: 'paperplane', drawn: true, ownStep: true, noTiles: true, big: true, outfit: 'paperpilots', recordName: 'Paper Plane Race 2',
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
    st.dark = -1; Lumen.look(def.light); this.camera(st, 0, true); this.word('throw'); this.mirror(st);
  },
  course(def, R) {
    const c = { def, key: def.key, len: def.len, start: def.start, crag: def.crag ? Crag.make(Object.assign({ key: 'pp' + def.key, pal: () => PP_CRAG[def.key] , seed: 5, wob: 5, zoom: 1.12 }, def.crag())) : null, legs: def.legs ? Crag.make({ key: 'ppL' + def.key, rocks: def.legs, seed: 8, wob: 6, zoom: 1.12, pal: () => PP_CRAG[def.key + 'Far'] }) : null, sea: def.sea || null, rects: [], obs: [], rings: [], ups: [], falls: [], spouts: [], folk: [], stalls: [], crystals: [], buoys: [] };
    c.rects = [...(def.rects || []).map(([x, y, w, h, kind, v]) => ({ x, y, w, h, kind, v, hang: kind === 'wall' && v === 1, free: ['span', 'clock', 'viaduct', 'barn'].includes(kind) })), ...(def.houses || []).map(([x, w, y, k]) => ({ x, y, w, h: 1120 - y, kind: 'house', v: k }))];
    def.build(c, (k, x, y, o) => c.obs.push(Object.assign({ k, x, y, ph: R(0, 6.28), amp: 0, id: c.obs.length, hit: 9, gone: false }, o)), R);
    c.rings = c.rings.map(([x, y], i) => ({ x, y: y + R(-14, 14), i, got: [false, false], t: 9 }));
    for (const o of c.obs) if (o.roof) o.y = c.crag.top(o.x) + 10; if (def.houses) c.chim = def.houses.map(([x, w, y, k], i) => ({ x: x + w * 0.7, y, k, i }));
    // a washing line ends at the next wall, or at a pole on whatever is below it
    for (const o of c.obs) if (o.k === 'wash') { const on = c.rects.filter(q => q.kind !== 'street' && q.kind !== 'clock'), under = x => on.reduce((y, q) => (x > q.x && x < q.x + q.w && q.y > o.y - 4 ? Math.min(y, q.y) : y), 1100), wall = (x, d) => on.concat(c.rects.filter(q => q.kind === 'clock')).reduce((b, q) => { const e = d < 0 ? q.x + q.w : q.x; return q.y < o.y - 8 && q.y + q.h > o.y && (x - e) * -d >= -4 && Math.abs(x - e) < 300 && (b === null || Math.abs(x - e) < Math.abs(x - b)) ? e : b; }, null);
      o.ends = [-1, 1].map(d => { const x = d < 0 ? o.x - 20 : o.x + o.w + 20, w = wall(x, d); return w === null ? [x, under(x) - o.y] : [w, 0]; }); }
    return c;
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
  launch(st, P, pow) {
    P.phase = 'fly'; P.fly = 0; P.held = false; const gold = pow >= PP.gold; P.sp = PP.throw0 + (PP.throw1 - PP.throw0) * pow + (gold ? 70 : 0); P.ang = -0.2; P.boost = gold ? 0.7 : 0.25; Sfx.play('ppThrow', P.k);
    if (gold) { st.stat.gold[P.k]++; Sfx.play('ppGold', P.k); FX.word('Perfect!', P.x + 20, P.y - 46, C.gold, 24); FX.ring(P.x, P.y, 60, '#ffe08a', 5); } else if (pow < 0.35) FX.word('Oops', P.x + 10, P.y - 40, '#ffffff', 18);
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
    if (near) { if (P.sp < PP.skimMax) P.sp += PP.skimV * dt; if (P.skim > 0.9 && !P.skimSaid) { P.skimSaid = true; FX.word('Skim!', P.x, P.y - 40, '#ffffff', 20); } if (Math.random() < dt * 34) this.wake(c, P); } else if (P.skim <= 0) P.skimSaid = false;
    const dx = O.x - P.x, dy = O.y - P.y, slip = live && O.phase === 'fly' && dx > 46 && dx < 380 && Math.abs(dy) < 58; P.slip = clamp(P.slip + (slip ? dt * 3 : -dt * 3), 0, 1); if (slip && P.sp < O.sp + 150) P.sp += PP.slipV * dt;
    P.tail = live && !st.noHelp && P.phase === 'fly' ? clamp((dx - PP.tail0) / 420, 0, 1.3) : 0;
    P.sp = clamp(P.sp, PP.min, PP.max); if (P.phase === 'done') P.sp = Math.max(P.sp, 420);
    if (live && P.stall <= 0 && P.slide <= 0 && P.sp < PP.stall && P.ang < -0.1) { P.stall = 0.55; Sfx.play('ppStall', P.k); FX.word('Too slow!', P.x, P.y - 40, '#ffe6a8', 18); }
    // warm air, waterfalls, waterspouts
    let lift = 0; for (const [x, y, w, foot] of c.ups) if (Math.abs(P.x - x) < w && P.y > y - 330 && P.y < (foot || y + 330)) lift = 330;
    for (const [x, w, y] of c.falls) if (Math.abs(P.x - x) < w / 2 + 8 && P.y < y) { lift = -330; if (P.wet !== x) { P.wet = x; Sfx.play('ppScrape', P.k); FX.splash(P.x, P.y, 0.8); FX.word('Splosh!', P.x, P.y - 40, '#d6f2ff', 20); } }
    for (const s of c.spouts) if (Math.abs(P.x - s[0]) < s[1] && P.phase === 'fly') { lift = P.y > 320 ? 620 : 0; P.spin = 9; if (!s['on' + P.k]) { s['on' + P.k] = true; P.boost = 1.4; P.sp = Math.max(P.sp, 430); Sfx.play('ppBoing', P.k); FX.word('Wheee!', P.x, P.y - 40, '#d6f2ff', 26); } }
    P.lift += (lift - P.lift) * Math.min(1, dt * 7); P.hv *= Math.exp(-dt * 2.9);
    const px = P.x; P.vx = P.sp * Math.cos(P.ang) + P.tail * 150; P.vy = P.sp * Math.sin(P.ang) + PP.sink - P.lift + P.hv; P.x += P.vx * dt; P.y += P.vy * dt; if (live) st.stat.top[P.k] = Math.max(st.stat.top[P.k], P.vx);
    if (P.y < PP.top + 14) { P.y = PP.top + 14; P.hv = Math.max(P.hv, 60); P.ang = Math.max(P.ang, -0.02); }
    if (live && dx > PP.gap && O.phase !== 'hold') P.x = O.x - PP.gap;
    // land: slide along it
    const h = ppPush(c, P, t);
    if (h) {
      let tx = -h.ny, ty = h.nx; if (tx < 0) { tx = -tx; ty = -ty; } if (Math.abs(h.ny) < 0.24) { tx = 0.2; ty = h.down ? 1 : -1; }
      const into = -(P.vx * h.nx + P.vy * h.ny); P.slideA = clamp(Math.atan2(ty, tx) + (h.sea ? -0.2 : 0), -1.4, 1.4); P.slide = 0.13;
      if (P.soft <= 0 && into > 60 && P.phase === 'fly') { P.sp *= h.sea ? 0.86 : clamp(1 - into / 900, 0.5, 0.9); P.skimSaid = true; Sfx.play(h.sea && c.sea.kind === 'water' ? 'splash' : 'ppScrape', P.k); if (into > 190) { st.stat.bumps[P.k]++; P.wob = 0.4; FX.word(h.sea ? 'Skip!' : 'Scrape!', P.x, P.y - 40, '#fff0cc', 20); rumble(P.k, 0.3, 0.4, 120); if (!h.sea) { FX.sparks(P.x, P.y + 8, 8, '#ffd98a', -0.6, 0.6, 260); fxShake(0.06); } } }
      if (!h.sea && Math.abs(h.ny) < 0.5 && h.nx < 0) { P.face += dt; if (P.face > 0.35 && P.phase === 'fly') { P.face = -0.9; P.hv = h.down ? 420 : -640; P.sp = Math.max(P.sp, 400); P.boost = 0.8; Sfx.play('ppUp', P.k); FX.word('Up you go!', P.x, P.y - 40, '#fff6cf', 22); FX.smoke(P.x, P.y + 20, 8, 'rgba(255,255,255,0.8)', 16); } }
      P.soft = 0.25; P.hv += h.ny * (h.sea ? 150 : 46); if (h.sea) { if (c.sea.kind === 'water') FX.splash(P.x, P.y + 10, 0.5); else FX.smoke(P.x, P.y + 10, 3, 'rgba(255,255,255,0.8)', 12); }
    }
    else if (P.face > 0) P.face = Math.max(0, P.face - dt * 0.5); else P.face = Math.min(0, P.face + dt);
    // a ribbon of air off the wing
    P.trT -= dt; if (P.trT <= 0) { P.trT = 0.022; P.tr.push([P.x - Math.cos(P.ang) * 44, P.y - Math.sin(P.ang) * 44 - 5, P.sp, P.rollT > 0 ? 1 : 0]); if (P.tr.length > 34) P.tr.shift(); }
    if (!live || P.phase !== 'fly') return;
    for (const g of c.rings) if (!g.got[P.k] && px < g.x && P.x >= g.x && Math.abs(P.y - g.y) < PP.ringR + 10) {
      g.got[P.k] = true; g.t = 0; P.sp = Math.min(PP.max, P.sp + PP.ring * (P.sp > 600 ? 0.6 : 1)); P.boost = Math.max(P.boost, 0.9); st.stat.rings[P.k]++; P.ringN++; Sfx.play('ppRing', P.k); FX.sparks(g.x, g.y, 14, '#ffe08a', 0, 0.7, 420);
      if (P.ringN % 3 === 0 && P.rolls < 4) { P.rolls++; P.pip = 0; FX.word('+1 roll', g.x, g.y - 50, C.gold, 22); }
    }
    if (P.imm <= 0) for (const o of c.obs) {
      if (o.gone || Math.abs(o.x - P.x) > (o.wide || 420)) continue; const s = PP_SOFT[o.k];
      for (const [x, y, r] of PP_HITS[o.k](o, t)) if ((x - P.x) * (x - P.x) + (y - P.y) * (y - P.y) < (r + PP.r) * (r + PP.r)) { this.bump(st, P, o, x, y, s); break; }
      if (P.imm > 0) break;
    }
  },
  wake(c, P) { const y = P.y + 40; if (c.sea && c.sea.kind === 'water' && y > 960) FX.splash(P.x - 20, P.y + 34, 0.35); else if (c.sea && y > 1080) FX.smoke(P.x - 20, P.y + 34, 1, 'rgba(255,255,255,0.7)', 14); else if (c.key === 'valley' || c.key === 'castle') FX.leaves(P.x - 16, P.y + 44, 1, ['#8edb57', '#c2f08a', '#fff6cf']); else FX.smoke(P.x - 20, P.y + 40, 1, c.key === 'canyon' ? 'rgba(255,196,130,0.7)' : 'rgba(255,240,220,0.5)', 9); },
  bump(st, P, o, x, y, soft) {
    const O = st.pl[1 - P.k], w = PP_WORD[o.k]; o.hit = 0;
    if (soft && P.rollT > 0) { // smashed
      o.gone = true; o.by = P.k; P.sp = Math.min(PP.max, P.sp + 50); st.stat.smash[P.k]++; FX.word(['Smash!', 'Pow!', 'Whoosh!'][o.id % 3], x, y - 30, C.gold, 24); hitStop(0.03); fxShake(0.08); Sfx.play(o.k === 'bird' || o.k === 'bats' ? 'ppHonk' : 'ppCloth', P.k);
      FX.shards(x, y, 14, o.k === 'wash' ? ['#e2574c', '#ffd447', '#5aa6e8', '#ffffff'] : o.k === 'lantern' ? ['#ffb04a', '#ffe08a'] : o.k === 'bird' ? ['#ffffff', '#e8ecf4', '#c9d2e6'] : ['#ff8fc7', '#ffd447', '#8fe3b0'], 340); st.wash.push({ o, x, y, t: 0, vx: P.vx }); return;
    }
    P.imm = PP.imm; const d = Math.sign(P.y - y) || 1, boing = o.k === 'balloon' || o.k === 'whale' || o.k === 'dragon';
    P.sp = Math.max(210, P.sp * (soft ? 0.74 : boing ? 0.85 : PP.bump)); P.hv = d * (boing ? 420 : 240); P.wob = 0.7; P.spin = soft ? 0 : d * 5; st.stat.bumps[P.k]++; P.boost = 0;
    if (soft) { o.gone = true; st.wash.push({ o, x, y, t: 0, vx: P.vx * 0.6 }); } FX.word(w, x, y - 34, soft ? '#ffffff' : '#ffe08a', soft ? 20 : 28);
    if (o.k === 'bell') { Sfx.play('ppBong'); FX.ring(x, y, 120, '#ffe08a', 6, 0.6); } else Sfx.play(boing ? 'ppBoing' : o.k === 'bird' || o.k === 'bats' ? 'ppHonk' : soft ? 'ppCloth' : 'ppBump', P.k);
    if (o.k === 'bolt') { P.zap = 0.7; FX.sparks(P.x, P.y, 24, '#fff2a8', null, 0, 420); } else if (!soft) FX.hit(x + (P.x - x) * 0.6, y + (P.y - y) * 0.6, { k: 0.6, col: '#ffffff' }); else FX.leaves(x, y, 8, ['#ffffff', '#e8ecf4', '#ffd447']); rumble(P.k, 0.5, 0.6, 160); void O;
  },
  // the two planes meet
  pair(st, A, B, dt) {
    st.bonkT = Math.max(0, (st.bonkT || 0) - dt); if (A.phase !== 'fly' || B.phase !== 'fly' || st.bonkT > 0) return; const dx = B.x - A.x, dy = B.y - A.y;
    const ra = A.rollT > 0, rb = B.rollT > 0; if (Math.abs(dx) > (ra || rb ? 84 : 52) || Math.abs(dy) > (ra || rb ? 58 : 26)) return; st.bonkT = 0.8; const s = Math.sign(dy) || 1;
    if (ra !== rb) { const W0 = ra ? A : B, L = ra ? B : A, d = ra ? s : -s; L.hv = d * 430; L.sp = Math.max(200, L.sp * 0.62); L.wob = 0.9; L.spin = d * 8; L.imm = 0.5; L.boost = 0; W0.sp = Math.min(PP.max, W0.sp + 70); FX.hit((A.x + B.x) / 2, (A.y + B.y) / 2, { k: 0.9, col: PP_INK[W0.k].wake }); FX.word('BARGE!', L.x, L.y - 44, PP_INK[W0.k].b, 30); Sfx.play('ppBump', W0.k); rumble(L.k, 0.7, 0.7, 220); return; }
    A.hv = -s * 230; B.hv = s * 230; A.wob = B.wob = 0.35; FX.word('Bonk!', (A.x + B.x) / 2, (A.y + B.y) / 2 - 36, '#ffffff', 20); Sfx.play('ppCloth');
  },
  // things that wait for the leader to come near, and their noise
  events(st, dt) {
    const c = st.c, t = st.rt; for (const g of c.rings) g.t += dt; for (const q of st.wash) q.t += dt; st.wash = st.wash.filter(q => q.t < 1.4);
    for (const o of c.obs) {
      o.hit += dt; if (o.at !== undefined && o.t0 === undefined && st.lead > o.at) { o.t0 = t; if (o.k === 'dragon') { Sfx.play('ppDragon'); HUD.say('Here comes the dragon!', 2.2); } if (o.k === 'whale') Sfx.play('ppWhale'); if (o.k === 'rock') { Sfx.play('ppRumble'); fxShake(0.06); } if (o.flock && !st.hk) { st.hk = 1; Sfx.play('ppHonk'); } }
      const see = Math.abs(o.x - Cam.x - W / Cam.z / 2) < 900;
      if (o.k === 'rock' && o.t0 !== undefined) { const s = t - o.t0; if (s < 0.75 && Math.random() < dt * 30) FX.dust(o.x + _fxR(-30, 30), o.y + 6, 0, 1, 'rgba(255,196,130,0.8)'); const q = PP_HITS.rock(o, t)[0]; if (q && !o.down && q[1] > c.crag.y(o.x) - 26) { o.down = true; FX.dust(o.x, c.crag.y(o.x), 0, 14, 'rgba(255,196,130,0.8)'); FX.shards(o.x, c.crag.y(o.x) - 10, 12, ['#c9623c', '#e48f5c', '#8a3a2c'], 380); Sfx.play('ppRock'); fxShake(0.16); o.gone = true; } }
      if (o.k === 'bolt' && see) { const q = ((t + o.ph) % o.every) - 1.25, on = q >= 0 && q < 0.16; if (on && !o.on) { Sfx.play('ppBolt'); fxShake(0.14); Lumen.flash('#dfe8ff', 0.4); FX.splash(o.x, 1000, 2); } o.on = on; }
      if (o.k === 'whale' && o.t0 !== undefined) { const s = t - o.t0; if ((s > 0.25 && !o.up) || (s > 3 && !o.dn)) { if (s > 3) o.dn = true; else o.up = true; const q = ppWhale(o, s); FX.splash(q.x, 1000, 4); FX.splash(q.x - 120, 1000, 3); FX.splash(q.x + 120, 1000, 3); Sfx.play('splash'); fxShake(0.2); } }
    }
  },
  timeUp() { const st = G.mst, d = st.pl[0].x - st.pl[1].x; st.ended = true; return Math.abs(d) < 12 ? { winner: -1, reason: 'Time! Neck and neck!' } : { winner: d > 0 ? 0 : 1, reason: 'Time! Flew the farthest!' }; },
  tiebreak() { const r = G.mst.stat.rings; return r[0] !== r[1] ? { winner: r[0] > r[1] ? 0 : 1, reason: 'More rings this match!' } : -1; },
  // one picture for both: it leads the way they fly and pulls back as they part
  camera(st, dt, snap) {
    const [A, B] = st.pl, c = st.c, m = G.match, both = Math.max(A.x, B.x) - Math.min(A.x, B.x), dy = Math.abs(A.y - B.y), v = (Math.max(A.vx, 0) + Math.max(B.vx, 0)) / 2, f = Cam.cfg;
    const z = clamp(Math.min(W / (both + 470 + v * 0.42), H / (dy + 330)), f.min, f.zoom), vw = W / z; let x = Math.min(Math.min(A.x, B.x) - 110 + vw / 2, (A.x + B.x) / 2 + v * 0.42), y = (A.y + B.y) / 2 + clamp((A.vy + B.vy) * 0.1, -50, 70); x = Math.max(x, Math.max(A.x, B.x) + 150 - vw / 2);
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

/* ---------- far away: two more lands for the vista (see sky-kit.js) ---------- */
// a row of flat-topped buttes in the desert
function ppMesas(c, w, h, p, o) {
  const R = Brush.rng(o.seed);
  for (let i = 0; i < o.n; i++) {
    const x = (i + R(0, 0.7)) / o.n * w, W0 = R(o.w[0], o.w[1]), H0 = R(o.h[0], o.h[1]), sd = R.int(1, 99);
    p(x, W0, X => {
      const Q = Brush.rng(sd), L = [], steps = 4, top = o.base - H0; for (let k = 0; k <= steps; k++) L.push([X - W0 * (0.34 + 0.16 * k / steps * 1.2) + Q(-5, 5), top + H0 * k / steps, X + W0 * (0.34 + 0.16 * k / steps * 1.2) + Q(-5, 5)]);
      const path = () => { c.beginPath(); c.moveTo(L[0][0], top); for (const q of L) { c.lineTo(q[0], q[1]); c.lineTo(q[0] - 6, q[1] + 6); } c.lineTo(X - W0 * 0.7, o.base + 40); c.lineTo(X + W0 * 0.7, o.base + 40); for (let k = steps; k >= 0; k--) { c.lineTo(L[k][2] + 6, L[k][1] + 6); c.lineTo(L[k][2], L[k][1]); } c.closePath(); };
      path(); const g = c.createLinearGradient(X - W0 / 2, 0, X + W0 / 2, 0); g.addColorStop(0, o.lite); g.addColorStop(0.45, o.col); g.addColorStop(1, o.dark); c.fillStyle = g; c.fill(); c.save(); path(); c.clip();
      for (let y = top; y < o.base + 30; y += Q(9, 20)) { c.fillStyle = Brush.a(Q() < 0.5 ? o.lite : o.dark, Q(0.15, 0.4)); c.beginPath(); c.moveTo(X - W0, y); for (let u = -W0; u <= W0; u += 26) c.lineTo(X + u, y + Math.sin(u * 0.05 + y) * 3); c.lineTo(X + W0, y + Q(4, 9)); c.lineTo(X - W0, y + Q(4, 9)); c.closePath(); c.fill(); }
      for (let k = 0; k < W0 / 16; k++) { const u = X + Q(-W0 * 0.55, W0 * 0.55); c.fillStyle = Brush.a(o.dark, Q(0.2, 0.45)); c.beginPath(); c.moveTo(u, top + Q(0, H0 * 0.4)); c.lineTo(u + Q(6, 16), o.base + 30); c.lineTo(u - Q(3, 10), o.base + 30); c.closePath(); c.fill(); } c.restore();
      c.strokeStyle = Brush.a('#fff0c8', 0.7); c.lineWidth = 2.4; c.beginPath(); c.moveTo(L[0][0], top); c.lineTo(L[0][2], top); c.stroke();
    });
  }
}
SkyVista.sets.mesa = [
  { par: 0.03, up: 0.05, w: 1.6, paint(c, w, h, R, p) { ppMesas(c, w, h, p, { seed: 3, n: 5, w: [120, 240], h: [90, 210], base: 430, col: '#c98a8e', lite: '#e8b8a4', dark: '#a06a88' }); Brush.hill(c, w, h, Brush.ridge(5, w, 424, 12, 3), { top: '#e0a888', bot: '#c98a7c' }); } },
  { par: 0.08, up: 0.13, w: 1.8, paint(c, w, h, R, p) { ppMesas(c, w, h, p, { seed: 8, n: 4, w: [170, 330], h: [150, 300], base: 466, col: '#d2764e', lite: '#f0a878', dark: '#9a4a50' }); Brush.hill(c, w, h, Brush.ridge(9, w, 458, 14, 3), { top: '#e89a5c', bot: '#c06a48' }); } },
  { par: 0.17, up: 0.26, w: 2, paint(c, w, h, R, p) { ppMesas(c, w, h, p, { seed: 21, n: 3, w: [150, 280], h: [120, 260], base: 506, col: '#bf5a3c', lite: '#e88a58', dark: '#7a3040' }); const f = Brush.ridge(31, w, 496, 18, 3); Brush.hill(c, w, h, f, { top: '#d97f48', bot: '#8f4038' }); for (let i = 0; i < 20; i++) { const x = R(0, w); p(x, 60, X => { c.save(); c.translate(X, f(((X % w) + w) % w) + 6); PPart.cactus(c, R(24, 50), Brush.rng(i + 1)); c.restore(); }); } } },
];
SkyVista.sets.sea = [
  { par: 0.03, up: 0.02, w: 1.7, drift: 6, paint(c, w, h, R, p) { for (let i = 0; i < 16; i++) { const s = R(200, 420), y = R(40, 330); p(R(0, w), s * 0.6, X => Brush.cloud(c, X, y, s, { lite: '#8a9ac8', mid: '#4d5c92', dark: '#26315e' }, i + 3)); } } },
  { par: 0.07, up: 0.12, w: 1.7, paint(c, w, h, R, p) { const g = c.createLinearGradient(0, 372, 0, h); g.addColorStop(0, '#6f8fb8'); g.addColorStop(1, '#27406e'); c.fillStyle = g; c.fillRect(0, 374, w, h); for (let i = 0; i < 150; i++) { const y = R(380, h), k = (y - 370) / 170; c.fillStyle = Brush.a(R() < 0.6 ? '#dfeeff' : '#1c3058', 0.35); c.fillRect(R(0, w), y, R(10, 40) * (0.4 + k), 1 + k * 1.6); } for (const [u, s, k] of [[0.2, 50, 1], [0.62, 36, 2], [0.86, 44, 3]]) p(u * w, 60, X => { c.save(); c.translate(X, 392); c.scale(s / 160, s / 160); PPart.ship(c, k, 260); c.restore(); }); } },
  { par: 0.16, up: 0.26, w: 1.9, paint(c, w, h, R, p) { const f = Brush.ridge(12, w, 466, 26, 6); Brush.hill(c, w, h, f, { top: '#4d74a4', bot: '#1f3868' }); c.strokeStyle = 'rgba(225,240,255,0.6)'; c.lineWidth = 2.4; c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, f(x) + 1); c.stroke(); for (let i = 0; i < 70; i++) { const x = R(0, w); c.fillStyle = 'rgba(215,234,255,0.28)'; c.fillRect(x, f(x) + R(8, 70), R(14, 46), 2); } } },
];

/* ---------- painters ---------- */
const PPart = {
  // a folded dart. Origin: where the pilot sits; nose to the right
  plane(c, k) {
    const I = PP_INK[k]; c.lineJoin = 'round'; const poly = (pts, col) => { c.beginPath(); pts.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); if (col) { c.fillStyle = col; c.fill(); } };
    const far = [[-52, -17], [66, 4], [-34, 1]], keel = [[-46, 1], [66, 4], [-30, 25], [-42, 20]], wing = [[-62, -3], [66, 4], [-36, 15]];
    poly(far, I.c); c.strokeStyle = I.d; c.lineWidth = 2; c.stroke(); let g = c.createLinearGradient(-40, 0, 40, 20); g.addColorStop(0, tMix(I.c, I.d, 0.35)); g.addColorStop(1, I.c); poly(keel, g); c.stroke();
    g = c.createLinearGradient(-50, -6, 20, 14); g.addColorStop(0, I.b); g.addColorStop(0.5, I.a); g.addColorStop(1, I.b); poly(wing, g); c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1.2; for (let i = -6; i < 9; i++) { c.beginPath(); c.moveTo(-70 + i * 14, -20); c.lineTo(-40 + i * 14, 26); c.stroke(); } c.fillStyle = '#ffffff'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * 0.628 - 1.57, r = i % 2 ? 3.4 : 7.6; c.lineTo(-33 + Math.cos(a) * r * 1.3, 4 + Math.sin(a) * r); } c.closePath(); c.fill(); c.restore(); poly(wing); c.strokeStyle = I.d; c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-58, -3); c.lineTo(62, 3.4); c.stroke();
  },
  // the town street seen a little from above: cobbles that grow towards you, a gutter, a kerb
  street(c) {
    const g = c.createLinearGradient(0, 0, 0, 102); g.addColorStop(0, '#d9a884'); g.addColorStop(0.35, '#a56f74'); g.addColorStop(1, '#4a2c58'); c.fillStyle = g; c.fillRect(-1, -1, 484, 106); const R = Brush.rng(17); let y = 9, k = 0;
    while (y < 100) { const h = 6 + k * 1.7, n = Math.round(480 / (h * 2.5)), w = 480 / n; for (let i = 0; i < n; i++) { const u = clamp(y / 100, 0, 1), col = Brush.mix(R.pick(['#e8bd94', '#d8a487', '#cf9a8c', '#e0b08a']), '#573560', u * 0.85); Brush.wrap(480, (i + (k % 2) * 0.5) * w + R(-1, 1), w, X => { c.fillStyle = Brush.dark(col, 0.3); c.beginPath(); c.ellipse(X + w / 2, y + h * 0.52, w * 0.47, h * 0.5, 0, 0, 6.3); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(X + w / 2, y + h * 0.44, w * 0.44, h * 0.42, 0, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,236,200,' + (0.4 - u * 0.3) + ')'; c.beginPath(); c.ellipse(X + w * 0.42, y + h * 0.3, w * 0.22, h * 0.13, 0, 0, 6.3); c.fill(); }); } y += h * 1.02; k++; }
    c.fillStyle = '#f6d6ac'; c.fillRect(-1, 0, 484, 5); c.fillStyle = 'rgba(80,40,80,0.5)'; c.fillRect(-1, 5, 484, 3); for (let x = 0; x < 480; x += 48) c.fillRect(x, 0, 1.6, 6);
  },
  lighthouse(c) {
    Brush.rock(c, 0, 44, 118, { col: '#46527c' }, 7); Brush.rock(c, -58, 44, 62, { col: '#3e4a74' }, 3); Brush.rock(c, 66, 44, 56, { col: '#4d5a86' }, 5);
    const T = [[-34, 0], [-22, -200], [22, -200], [34, 0]], path = () => { c.beginPath(); T.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); }; c.fillStyle = '#e8ecf6'; path(); c.fill(); c.save(); path(); c.clip(); for (let i = 0; i < 3; i++) { c.fillStyle = '#c8443f'; c.beginPath(); c.moveTo(-40, -32 - i * 66); c.lineTo(40, -44 - i * 66); c.lineTo(40, -76 - i * 66); c.lineTo(-40, -64 - i * 66); c.closePath(); c.fill(); } const g = c.createLinearGradient(-34, 0, 34, 0); g.addColorStop(0, 'rgba(20,30,80,0.1)'); g.addColorStop(1, 'rgba(14,20,64,0.62)'); c.fillStyle = g; c.fillRect(-40, -210, 80, 220); c.fillStyle = '#ffce73'; for (const y of [-150, -92, -34]) { rrOn(c, -6, y, 11, 17, 5); c.fill(); } c.restore();
    c.fillStyle = '#2a3258'; c.fillRect(-30, -206, 60, 8); c.strokeStyle = '#2a3258'; c.lineWidth = 2.4; c.beginPath(); for (let x = -28; x <= 28; x += 8) { c.moveTo(x, -206); c.lineTo(x, -218); } c.moveTo(-29, -218); c.lineTo(29, -218); c.stroke(); c.fillStyle = '#fff2b8'; rrOn(c, -14, -250, 28, 46, 5); c.fill(); c.strokeStyle = '#2a3258'; c.beginPath(); c.moveTo(-5, -250); c.lineTo(-5, -206); c.moveTo(5, -250); c.lineTo(5, -206); c.stroke(); c.fillStyle = '#c8443f'; c.beginPath(); c.moveTo(-20, -248); c.quadraticCurveTo(0, -284, 20, -248); c.closePath(); c.fill();
    c.fillStyle = '#d8dcea'; c.fillRect(-84, -54, 44, 36); c.fillStyle = '#7a3a4a'; c.beginPath(); c.moveTo(-90, -52); c.lineTo(-62, -80); c.lineTo(-34, -52); c.closePath(); c.fill(); c.fillStyle = '#ffce73'; c.fillRect(-70, -46, 14, 14);
  },
  cactus(c, z, R) { const col = R.pick(['#5f9a5c', '#4f8a58', '#77a85e']), arm = (x, y, w, h) => { const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, Brush.lite(col, 0.2)); g.addColorStop(1, Brush.dark(col, 0.35)); c.fillStyle = g; rrOn(c, x - w / 2, y - h, w, h, w / 2); c.fill(); }; const w = z * 0.2; arm(-w * 1.5, -z * 0.34, w * 0.7, z * 0.3); c.fillRect(-w * 1.6, -z * 0.44, w * 1.4, w * 0.6); arm(w * 1.6, -z * 0.5, w * 0.7, z * 0.26); c.fillRect(w * 0.2, -z * 0.6, w * 1.5, w * 0.6); arm(0, 6, w, z); c.strokeStyle = 'rgba(255,255,220,0.4)'; c.lineWidth = 1; for (const d of [-0.2, 0.15]) { c.beginPath(); c.moveTo(d * w, 0); c.lineTo(d * w, -z * 0.86); c.stroke(); } if (R() < 0.6) { c.fillStyle = '#ff7fa0'; circleOn(c, 0, -z + 5, 4); c.fill(); } },
  // the wooden fork the planes are shot from. Origin: between its two tips
  sling(c) { c.lineCap = 'round'; for (const [w, col] of [[21, '#4a2c22'], [15, '#a8703f'], [5, '#d9a468']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(w === 5 ? 3 : 0, 230); c.lineTo(w === 5 ? 3 : 0, 74); c.moveTo(0, 82); c.quadraticCurveTo(-26, 50, -22, 0); c.moveTo(0, 82); c.quadraticCurveTo(26, 50, 22, 0); c.stroke(); } c.fillStyle = '#e2574c'; for (const x of [-22, 22]) { rrOn(c, x - 9, -3, 18, 9, 3); c.fill(); } c.fillStyle = '#6b4630'; for (const y of [96, 108]) c.fillRect(-10, y, 20, 5); },
  tower(c, h, k) { // a windmill's body; origin: its hub, h down to the ground
    const g = c.createLinearGradient(-60, 0, 60, 0); g.addColorStop(0, '#a58878'); g.addColorStop(0.6, '#f2dfc4'); g.addColorStop(1, '#fff6e2'); const body = () => { c.beginPath(); c.moveTo(-34, -30); c.lineTo(34, -30); c.lineTo(66, h); c.lineTo(-66, h); c.closePath(); }; body(); c.fillStyle = g; c.fill(); c.save(); body(); c.clip(); Brush.stones(c, -70, -30, 140, h + 30, '#e2cbb0', k + 4, { row: 16 }); const g2 = c.createLinearGradient(-60, 0, 60, 0); g2.addColorStop(0, 'rgba(70,40,80,0.45)'); g2.addColorStop(0.6, 'rgba(70,40,80,0)'); g2.addColorStop(1, 'rgba(255,240,200,0.3)'); c.fillStyle = g2; c.fillRect(-70, -30, 140, h + 30); c.restore();
    c.fillStyle = ['#b9503e', '#3f7fa8', '#8a5a9c'][k % 3]; c.beginPath(); c.moveTo(-46, -28); c.quadraticCurveTo(-4, -118, 46, -28); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.2)'; c.beginPath(); c.moveTo(6, -80); c.quadraticCurveTo(34, -60, 46, -28); c.lineTo(18, -28); c.closePath(); c.fill(); for (let y = 46; y < h - 60; y += 92) { c.fillStyle = '#4f6a94'; rrOn(c, -10, y, 20, 30, 10); c.fill(); c.strokeStyle = '#7a5038'; c.lineWidth = 3.4; c.stroke(); c.fillStyle = '#a8703f'; c.fillRect(-15, y + 30, 30, 6); } c.fillStyle = '#7a5038'; rrOn(c, -17, h - 52, 34, 54, 12); c.fill();
  },
  sail(c, r) { Brush.beam(c, 0, 0, r, 0, 9, '#7a5038', 3); c.fillStyle = '#fbf0da'; c.fillRect(r * 0.2, 4, r * 0.76, 34); c.fillStyle = '#e2574c'; for (let j = 0; j < 4; j++) c.fillRect(r * (0.2 + j * 0.19), 4, r * 0.095, 34); c.strokeStyle = '#7a5038'; c.lineWidth = 2.2; c.beginPath(); for (let j = 0; j < 9; j++) { c.moveTo(r * (0.2 + j * 0.095), 4); c.lineTo(r * (0.2 + j * 0.095), 38); } c.moveTo(r * 0.2, 38); c.lineTo(r * 0.96, 38); c.moveTo(r * 0.2, 21); c.lineTo(r * 0.96, 21); c.stroke(); },
  ship(c, k, h) { // an old sailing ship at sea. Origin: the mast's foot on the waterline
    const col = ['#5a3140', '#3c3f66', '#4b5a3c'][k % 3]; Brush.beam(c, 0, 0, 0, -h, 12, '#7a5038', 5); for (const [u, w, s] of [[0.34, 84, 0.26], [0.72, 104, 0.3]]) { const y = -h * u, sh = h * s; c.fillStyle = '#6b4630'; c.fillRect(-w - 6, y - sh * 0.62, w * 2 + 12, 6); const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#fff6e2'); g.addColorStop(0.6, '#e6dcd0'); g.addColorStop(1, '#a89cb4'); c.fillStyle = g; c.beginPath(); c.moveTo(-w, y - sh * 0.58); c.lineTo(w, y - sh * 0.58); c.quadraticCurveTo(w + 20, y, w - 6, y + sh * 0.42); c.quadraticCurveTo(0, y + sh * 0.2, -w + 6, y + sh * 0.42); c.quadraticCurveTo(-w + 14, y, -w, y - sh * 0.58); c.closePath(); c.fill(); c.strokeStyle = 'rgba(90,60,90,0.4)'; c.lineWidth = 1.6; for (const d of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(d * w, y - sh * 0.56); c.quadraticCurveTo(d * w + 14, y, d * w, y + sh * 0.3); c.stroke(); } if (u < 0.5) { c.fillStyle = '#e2574c'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * 0.628 - 1.57, r = i % 2 ? 9 : 21; c.lineTo(4 + Math.cos(a) * r, y - 4 + Math.sin(a) * r); } c.closePath(); c.fill(); } }
    c.fillStyle = '#e2574c'; c.beginPath(); c.moveTo(0, -h - 26); c.lineTo(-46, -h - 14); c.lineTo(0, -h - 2); c.closePath(); c.fill(); c.strokeStyle = 'rgba(60,40,60,0.6)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -h); c.lineTo(-172, -34); c.moveTo(0, -h); c.lineTo(196, -52); c.stroke();
    c.beginPath(); c.moveTo(-190, -76); c.lineTo(-120, -76); c.lineTo(-112, -40); c.lineTo(120, -40); c.lineTo(140, -60); c.lineTo(214, -64); c.quadraticCurveTo(178, 30, 120, 46); c.lineTo(-130, 46); c.quadraticCurveTo(-180, 20, -190, -76); c.closePath(); c.fillStyle = col; c.fill(); c.save(); c.clip(); Brush.boards(c, -194, -78, 410, 130, tMix(col, '#a8703f', 0.35), k + 2, { row: 13 }); c.fillStyle = 'rgba(20,14,50,0.35)'; c.fillRect(-194, 0, 410, 60); c.restore(); c.fillStyle = '#ffd98a'; c.fillRect(-186, -82, 70, 7); c.fillRect(-112, -45, 236, 6); for (let i = 0; i < 6; i++) { c.fillStyle = '#ffce73'; rrOn(c, -92 + i * 36, -24, 15, 14, 3); c.fill(); c.strokeStyle = '#3a2430'; c.lineWidth = 2.4; c.stroke(); } for (let i = 0; i < 2; i++) { c.fillStyle = '#ffce73'; c.fillRect(-176 + i * 26, -62, 16, 18); }
  },
  bell(c) { const g = c.createLinearGradient(-42, 0, 42, 0); g.addColorStop(0, '#a8702c'); g.addColorStop(0.62, '#ffd870'); g.addColorStop(1, '#d99a3a'); c.fillStyle = g; c.strokeStyle = '#6b4020'; c.lineWidth = 3; c.beginPath(); c.moveTo(-12, -40); c.bezierCurveTo(-34, -30, -28, 10, -46, 34); c.lineTo(46, 34); c.bezierCurveTo(28, 10, 34, -30, 12, -40); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#8a5a28'; c.fillRect(-46, 28, 92, 8); circleOn(c, 0, 44, 10); c.fill(); c.strokeStyle = 'rgba(255,250,220,0.8)'; c.lineWidth = 4; c.beginPath(); c.moveTo(16, -24); c.quadraticCurveTo(22, 4, 32, 22); c.stroke(); },
  bat(c, t) { const f = Math.sin(t * 16) * 10; c.fillStyle = '#3a2048'; c.beginPath(); c.moveTo(0, -3); c.quadraticCurveTo(-10, -10 - f, -24, -4 - f); c.quadraticCurveTo(-16, 0, -14, 6 - f * 0.3); c.quadraticCurveTo(-7, 2, 0, 9); c.quadraticCurveTo(7, 2, 14, 6 - f * 0.3); c.quadraticCurveTo(16, 0, 24, -4 - f); c.quadraticCurveTo(10, -10 - f, 0, -3); c.fill(); c.fillStyle = '#ffd447'; circleOn(c, -3, 0, 1.6); c.fill(); circleOn(c, 3, 0, 1.6); c.fill(); },
  hen(c, t) { const f = Math.sin(t * 18) * 7; c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, 0, 14, 11, 0, 0, 6.3); c.fill(); circleOn(c, -11, -10, 7); c.fill(); c.fillStyle = '#e2574c'; circleOn(c, -11, -18, 3.4); c.fill(); circleOn(c, -7, -17, 3); c.fill(); c.fillStyle = '#ffb03a'; c.beginPath(); c.moveTo(-17, -11); c.lineTo(-24, -8); c.lineTo(-16, -7); c.closePath(); c.fill(); c.fillStyle = '#2a2140'; circleOn(c, -13, -11, 1.4); c.fill(); c.fillStyle = '#dfe4ee'; c.beginPath(); c.moveTo(-4, -2); c.quadraticCurveTo(6, -14 - f, 16, -8 - f); c.quadraticCurveTo(10, 2, -4, -2); c.closePath(); c.fill(); c.beginPath(); c.moveTo(12, -2); c.lineTo(24, -10); c.lineTo(20, 4); c.closePath(); c.fill(); },
  // a gold ring you fly through, a half of it (front: the half before the plane)
  ring(c, front) { for (const [w, col] of [[11, '#8a5410'], [7.6, '#f0a92a'], [3, '#fff0b0']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(w === 3 ? (front ? 2 : -2) : 0, 0, 17, PP.ringR, 0, front ? -1.5708 : 1.5708, front ? 1.5708 : 4.7124); c.stroke(); } },
  barn(c, w) { // origin: the left end of the roof's top. Through it you can fly
    const h = 300; c.fillStyle = '#5c2c30'; c.fillRect(24, 30, w - 48, h - 28); Brush.boards(c, 24, 30, w - 48, h - 28, '#7a3a38', 4, { up: true, row: 18 }); const g = c.createLinearGradient(0, 30, 0, h); g.addColorStop(0, 'rgba(30,10,40,0.75)'); g.addColorStop(1, 'rgba(30,10,40,0.35)'); c.fillStyle = g; c.fillRect(24, 30, w - 48, h - 28); for (const x of [120, 300, 450]) { c.fillStyle = 'rgba(255,220,150,0.5)'; rrOn(c, x, 84, 40, 40, 4); c.fill(); c.strokeStyle = '#e8d2b8'; c.lineWidth = 5; c.stroke(); }
    for (let i = 0; i < 11; i++) { const x = 60 + (i * 53) % (w - 130), y = h - 22 - (i % 3) * 26; c.fillStyle = '#e8b84e'; rrOn(c, x, y, 52, 26, 5); c.fill(); c.strokeStyle = '#a8742c'; c.lineWidth = 2; c.stroke(); Brush.grass(c, x + 2, x + 50, () => y + 2, 5, ['#ffe08a', '#d9a03c'], i); } for (const x of [18, w * 0.5, w - 30]) Brush.beam(c, x + 6, 26, x + 6, h, 15, '#a8483e', x);
    c.fillStyle = '#4a4a62'; c.beginPath(); c.moveTo(-26, 34); c.lineTo(40, -44); c.lineTo(w - 40, -44); c.lineTo(w + 26, 34); c.closePath(); c.fill(); c.save(); c.clip(); for (let y = -44, r = 0; y < 36; y += 12, r++) for (let x = -30 - (r % 2) * 9; x < w + 30; x += 18) { c.fillStyle = Brush.a((x * 7 + r * 13) % 5 < 2 ? '#8a8aa8' : '#2c2c44', 0.5); c.beginPath(); c.arc(x + 9, y + 4, 8.4, 0, 3.1416); c.fill(); } c.restore(); c.fillStyle = '#e8d2b8'; c.fillRect(-28, 31, w + 56, 7);
  },
  viaduct(c, w, h) { const n = 4, s = w / n; Brush.stones(c, 0, 0, w, 62, '#c9b49a', 7, { row: 15 }); c.save(); c.beginPath(); c.rect(0, 38, w, h); for (let i = 0; i < n; i++) { const x = i * s + 25, r = s / 2 - 25; c.moveTo(x, h + 40); c.lineTo(x, 60 + r); c.arc(x + r, 60 + r, r, 3.1416, 0); c.lineTo(x + r * 2, h + 40); c.closePath(); } c.clip('evenodd'); Brush.stones(c, 0, 38, w, h, '#a8927e', 9, { row: 17, moss: 0.3 }); const g = c.createLinearGradient(0, 38, 0, h); g.addColorStop(0, 'rgba(60,40,80,0.35)'); g.addColorStop(1, 'rgba(60,40,80,0.1)'); c.fillStyle = g; c.fillRect(0, 38, w, h); c.restore(); c.fillStyle = '#efe0c6'; c.fillRect(-10, -4, w + 20, 11); c.fillStyle = 'rgba(60,40,70,0.4)'; c.fillRect(-10, 7, w + 20, 3); for (let x = 6; x < w; x += 40) { c.fillStyle = '#d9c4a8'; c.fillRect(x, -18, 14, 15); } c.fillStyle = '#efe0c6'; c.fillRect(-6, -22, w + 12, 6); },
  wall(c, w, h, hang) { Brush.stones(c, 0, 0, w, h, '#b9aed4', w + h, { row: 22 }); let g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(50,30,100,0.35)'); g.addColorStop(0.6, 'rgba(50,30,100,0)'); g.addColorStop(1, 'rgba(255,220,180,0.4)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#e6dcf2'; if (hang) { c.fillRect(-9, h - 20, w + 18, 20); c.fillStyle = 'rgba(60,40,110,0.4)'; c.fillRect(-9, h - 4, w + 18, 4); } else { c.fillRect(-9, 0, w + 18, 18); c.fillStyle = 'rgba(60,40,110,0.4)'; c.fillRect(-9, 18, w + 18, 4); }
    for (let y = hang ? h - 120 : 60; hang ? y > 20 : y < h - 40; y += hang ? -110 : 110) { c.fillStyle = '#4a3a78'; rrOn(c, w / 2 - 11, y, 22, 42, 11); c.fill(); c.fillStyle = '#ffd98a'; rrOn(c, w / 2 - 7, y + 4, 14, 36, 7); c.fill(); } c.strokeStyle = 'rgba(80,60,140,0.6)'; c.lineWidth = 2; c.strokeRect(1, 1, w - 2, h - 2); },
  span(c, w, h, k) { const P = KT_COL[k]; c.fillStyle = P.wall; c.fillRect(0, 8, w, h - 24); c.save(); c.beginPath(); c.rect(0, 0, w, h - 8); c.clip(); for (let x = 0; x < w; x += 60) { c.save(); c.translate(x, 6); KTart.wall(c, k, (x / 60 * 5) % 5, false); c.restore(); } c.restore(); c.fillStyle = P.wood; c.fillRect(-8, h - 18, w + 16, 18); for (let x = 10; x < w; x += 44) { c.fillRect(x, h - 30, 14, 30); } c.fillStyle = 'rgba(40,20,60,0.4)'; c.fillRect(-8, h - 5, w + 16, 5); for (let x = 0; x < w; x += 60) { c.save(); c.translate(x, 0); KTart.eave(c, k); c.restore(); } },
  clock(c) { Brush.stones(c, 0, 0, 170, 170, '#cdb796', 5, { row: 18 }); const g = c.createLinearGradient(0, 0, 170, 0); g.addColorStop(0, 'rgba(40,20,70,0.4)'); g.addColorStop(0.6, 'rgba(40,20,70,0)'); g.addColorStop(1, 'rgba(255,230,180,0.25)'); c.fillStyle = g; c.fillRect(0, 0, 170, 170); c.fillStyle = '#5f86a4'; c.beginPath(); c.moveTo(-16, 4); c.quadraticCurveTo(70, -30, 85, -150); c.quadraticCurveTo(100, -30, 186, 4); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.2)'; c.beginPath(); c.moveTo(85, -150); c.quadraticCurveTo(100, -30, 186, 4); c.lineTo(120, 4); c.closePath(); c.fill(); c.fillStyle = '#ffd447'; circleOn(c, 85, -154, 8); c.fill(); c.fillStyle = '#b8733a'; c.fillRect(-10, 0, 190, 11); c.fillRect(-10, 160, 190, 12); c.fillStyle = '#6b4a36'; circleOn(c, 85, 84, 56); c.fill(); c.fillStyle = '#fff6dc'; circleOn(c, 85, 84, 47); c.fill(); c.strokeStyle = '#3a2a40'; c.lineWidth = 4; for (let i = 0; i < 12; i++) { const a = i * 0.5236; c.beginPath(); c.moveTo(85 + Math.cos(a) * 38, 84 + Math.sin(a) * 38); c.lineTo(85 + Math.cos(a) * 43, 84 + Math.sin(a) * 43); c.stroke(); } c.beginPath(); c.moveTo(85, 84); c.lineTo(85, 50); c.moveTo(85, 84); c.lineTo(108, 98); c.stroke(); },
};

/* ---------- the picture ---------- */
Object.assign(MODES.paperplane, {
  backdrop() {
    const st = G.mst, d = st.c && st.c.def; if (!d) return false;
    if (d.caves) { const x = Cam.x + W / Cam.z / 2; let k = 0; for (const [a, b] of d.caves) k = Math.max(k, clamp(Math.min(x - a, b - x) / 420, 0, 1)); k = Math.round(k * 20) / 20; if (st.dark !== k) { st.dark = k; Lumen.look(Object.assign({}, d.light, { day: 1 - 0.34 * k, dayCol: tMix(d.light.dayCol, '#d8b4e0', k), rays: d.light.rays * (1 - k), vignette: 0.28 + 0.12 * k })); } } else st.dark = -1;
    const V = Cam.view(), t = reduceMotion ? 0 : G.clock, cx = V.x + V.w / 2, cy = V.y + V.h / 2; SkyVista.draw(d.set, d.look, cx - W / 2, clamp(800 - cy, 0, 620));
    if (d.key === 'castle' || d.key === 'valley') SkyVista.tile('ppPuffs' + d.key, 1300, 760, (c, w, h, R, p) => { for (let i = 0; i < 6; i++) { const s = R(130, 260); p(R(0, w), (i + R(0, 0.8)) / 6 * h, s, (x, y) => Brush.cloud(c, x, y, s, d.key === 'castle' ? { lite: '#fff3ea', mid: '#f3cdd6', dark: '#b79ad0' } : { lite: '#ffffff', mid: '#e6eef9', dark: '#b4c8e6' }, i + 3)); } }, cx, V.y, 0.34, 0.75 * clamp((900 - cy) / 300, 0, 1));
    if (d.key === 'town') { for (let i = 0; i < 9; i++) { const par = 0.3 + (i % 3) * 0.06, x = ((i * 211 - cx * par) % 1300 + 1300) % 1300 - 160, y = 90 + (i * 83) % 230 + clamp(700 - cy, 0, 500) * 0.2 + Math.sin(t * 0.8 + i) * 12; ctx.save(); ctx.globalAlpha = 0.8; ctx.translate(x, y); if (i % 2) KTart.fish(ctx, t + i, ['#ff9f6a', '#f7d774', '#7fd0c4'][i % 3], 0.5); else { ctx.rotate(0.3); blitSprite(artSprite('ppFarKite' + i % 3, 40, 50, 20, 25, c => { c.fillStyle = ['#e8604a', '#f0b040', '#4f9fc0'][i % 3]; c.beginPath(); c.moveTo(0, -22); c.lineTo(15, -4); c.lineTo(0, 22); c.lineTo(-15, -4); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.moveTo(0, -22); c.lineTo(15, -4); c.lineTo(0, -4); c.closePath(); c.fill(); }), 0, 0); } ctx.restore(); } }
    if (d.key === 'storm') { // rain, and lightning far off
      const f = Math.floor(t * 0.7) % 5 === 0 ? Math.max(0, 1 - (t * 0.7 % 1) * 5) : 0; if (f > 0) { const g = ctx.createRadialGradient(620, 120, 10, 620, 120, 420); g.addColorStop(0, `rgba(190,210,255,${0.5 * f})`); g.addColorStop(1, 'rgba(190,210,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    }
    return true;
  },
  back() {
    const st = G.mst, c = st.c; if (!c) return; const V = Cam.view(), t = reduceMotion ? 0 : G.clock, see = (x, m) => x > V.x - m && x < V.x + V.w + m;
    // lighthouses out at sea, their beams sweeping through the rain
    if (c && c.key === 'storm') for (const [X, k] of [[1500, 0.5], [4700, 0.42], [7300, 0.55], [10300, 0.46]]) { const V = Cam.view(), mx = V.x + V.w / 2, x = mx + (X - mx) * k, y = 1012 + (V.y + V.h / 2 - 760) * 0.2; if (Math.abs(x - mx) > V.w / 2 + 500) continue; const a = Math.sin((reduceMotion ? 0 : G.clock) * 0.7 + X), z = 0.7 + k * 0.5;
      for (const d of [-1, 1]) { const L = 620 * Math.abs(a) * (a * d > 0 ? 1 : 0.55), g = ctx.createLinearGradient(x, 0, x + d * L, 0); g.addColorStop(0, 'rgba(255,240,180,0.55)'); g.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y - 236 * z - 4); ctx.lineTo(x + d * L, y - 236 * z - 60); ctx.lineTo(x + d * L, y - 236 * z + 74); ctx.lineTo(x, y - 236 * z + 4); ctx.closePath(); ctx.fill(); }
      ctx.save(); ctx.translate(x, y); ctx.scale(z, z); blitSprite(artSprite('ppLight', 260, 330, 130, 280, q => PPart.lighthouse(q), 1.12), 0, 0); ctx.restore(); Lumen.lamp(x, y - 236 * z, 190, '#ffe6a0', 0.9); Lumen.lamp(x - 60 * z, y - 40 * z, 70, '#ffb860', 0.6); }
    for (const o of c.obs) {
      if (o.k === 'mill' && see(o.x, 120)) blitSprite(artSprite('ppMill' + o.id + c.key, 150, o.foot - o.y + 110, 75, 106, q => PPart.tower(q, o.foot - o.y, o.id), 1.12), o.x, o.y);
      if (o.k === 'kite' && see(o.x, 300)) { const [q] = PP_HITS.kite(o, st.rt); if (!o.gone) { ctx.strokeStyle = 'rgba(255,250,235,0.7)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(q[0], q[1] + 14); ctx.quadraticCurveTo(o.x - 40, (q[1] + o.foot) / 2 + 60, o.x - 110, o.foot - 20); ctx.stroke(); } ctx.save(); ctx.translate(o.x - 118, o.foot); BLart.folk(ctx, t + o.id, { k: o.id }); ctx.restore(); }
      if (o.k === 'balloon' && see(o.x, 120)) void 0;
    }
    // the far wall of a cave: dark rock, seams of ore, old mine lamps; open at both ends
    for (const [a, b] of c.def.caves || []) if (b > V.x - 200 && a < V.x + V.w + 200) {
      ctx.save(); ctx.beginPath(); ctx.moveTo(a - 40, -50); for (let x = a; x <= b; x += 60) ctx.lineTo(x + Math.sin(x) * 8, c.crag.y(x) + 40); for (let x = b; x >= a; x -= 60) ctx.lineTo(x, Math.max(-60, c.crag.top(x) - 40)); ctx.closePath();
      const e = 60 + 24 * Math.sin(a); ctx.clip(); ctx.beginPath(); for (let y = 0; y <= PP.H; y += 40) ctx.lineTo(a + 60 + Math.sin(y * 0.021 + a) * 46 + Math.sin(y * 0.07) * 14 + e, y); for (let y = PP.H; y >= 0; y -= 40) ctx.lineTo(b - 60 + Math.sin(y * 0.019 + b) * 46 + Math.sin(y * 0.063) * 14 - e, y); ctx.closePath(); ctx.clip();
      for (let x = Math.floor(V.x / 480) * 480; x < V.x + V.w; x += 480) for (let y = Math.floor(V.y / 480) * 480; y < V.y + V.h; y += 480) blitSprite(artSprite('ppCave', 482, 482, 1, 1, q => { q.fillStyle = '#4a2338'; q.fillRect(-1, -1, 482, 482); const R = Brush.rng(9); for (let i = 0; i < 60; i++) Brush.wrap(480, R(0, 480), 80, X => { const Y = 60 + (i * 71) % 360, r = 22 + (i * 37) % 44; const g = q.createRadialGradient(X + r * 0.3, Y - r * 0.4, 2, X, Y, r); g.addColorStop(0, i % 3 ? '#6e3a4a' : '#7d4450'); g.addColorStop(1, 'rgba(58,26,48,0)'); q.fillStyle = g; q.beginPath(); q.ellipse(X, Y, r * 1.3, r, 0, 0, 6.3); q.fill(); }); for (let i = 0; i < 26; i++) { const x = R(20, 460), y = R(20, 460); q.fillStyle = ['#ffb35c', '#8fe8ff', '#ff9fd0'][i % 3]; q.globalAlpha = 0.55; q.beginPath(); q.moveTo(x, y - 4); q.lineTo(x + 3, y); q.lineTo(x, y + 4); q.lineTo(x - 3, y); q.closePath(); q.fill(); q.globalAlpha = 1; } q.strokeStyle = 'rgba(28,10,34,0.5)'; q.lineWidth = 3; for (let i = 0; i < 6; i++) { q.beginPath(); for (let x = 0; x <= 480; x += 24) q.lineTo(x, 40 + i * 76 + Math.sin(x / 480 * 6.283 * (1 + i % 2) + i) * 16); q.stroke(); } }, 1.05), x, y);
      ctx.restore(); for (let x = a + 300; x < b - 200; x += 420) if (see(x, 100)) { const y = c.crag.top(x) + 6; ctx.strokeStyle = '#2a1424'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(t * 1.4 + x) * 5, y + 50); ctx.stroke(); ctx.fillStyle = '#ffce73'; rr(x - 8 + Math.sin(t * 1.4 + x) * 5, y + 48, 16, 20, 5); ctx.fill(); Lumen.lamp(x, y + 60, 170, '#ffb45a', 0.7); }
    }
    for (const q of c.rects) if (see(q.x + q.w / 2, q.w / 2 + 60)) { if (q.kind === 'viaduct') blitSprite(artSprite('ppVia', q.w + 40, 330, 20, 30, a => PPart.viaduct(a, q.w, 290), 1.12), q.x, q.y); if (q.kind === 'barn') blitSprite(artSprite('ppBarn', q.w + 70, 370, 35, 50, a => PPart.barn(a, q.w), 1.12), q.x, q.y); }
    for (const [x, w, y] of c.falls) if (see(x, w)) { ctx.save(); ctx.translate(x, c.key === 'canyon' ? 0 : 860); const h = c.key === 'canyon' ? y + 20 : 300; if (c.key === 'castle') { ctx.translate(0, x < 6000 ? 0 : -300); SkyArt.fall(ctx, t, w, x < 6000 ? 260 : 560); } else { const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, 'rgba(150,214,236,0.85)'); g.addColorStop(0.5, 'rgba(236,252,255,0.95)'); g.addColorStop(1, 'rgba(120,190,220,0.85)'); ctx.fillStyle = g; ctx.fillRect(-w / 2, 0, w, h); ctx.lineCap = 'round'; for (let i = 0; i < 22; i++) { const u = (t * (0.9 + (i % 4) * 0.1) + i * 0.291) % 1, X = -w / 2 + 6 + (i * 37 % (w - 12)); ctx.strokeStyle = i % 3 ? 'rgba(255,255,255,0.9)' : 'rgba(90,160,200,0.6)'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(X, u * h); ctx.lineTo(X, u * h + 50); ctx.stroke(); } for (let i = 0; i < 9; i++) { ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.2 * Math.sin(t * 3 + i)})`; circle(-w * 0.8 + i * w * 0.2, h - 14 + Math.sin(t * 4 + i * 2) * 5, 18 + (i % 3) * 7); ctx.fill(); } } ctx.restore(); }
  },
  land(c, V, t, see) {
    if (c.legs) c.legs.draw();
    if (c.crag) c.crag.draw();
    for (const q of c.rects) {
      if (!see(q.x + q.w / 2, q.w / 2 + 40)) continue;
      if (q.kind === 'house') { const k = q.v, n = q.w / 60; for (let i = 0; i < n; i++) { const ax = q.x + i * 60; if (ax > V.x + V.w || ax + 60 < V.x) continue; for (let v = 0; v < 2; v++) { const yy = q.y + 20 + v * 329; if (yy > 1100 || yy > V.y + V.h) break; const kd = (i * 5 + k + v) % 6; blitSprite(artSprite('ktW' + k + kd, 61, 330, 0, 0, a => KTart.wall(a, k, kd, false)), ax, yy); ctx.globalAlpha = 0.6; blitSprite(artSprite('ktG' + k + kd, 61, 330, 0, 0, a => KTart.wall(a, k, kd, true)), ax, yy); ctx.globalAlpha = 1; } if (i % 3 === 1) Lumen.lamp(ax + 30, q.y + 74, 70, '#ffbf6a', 0.25); blitSprite(artSprite('ktE' + k, 61, 30, 0, 1, a => KTart.eave(a, k), 1.2), ax, q.y); } for (const s of [0, 1]) { ctx.save(); ctx.translate(s ? q.x + q.w : q.x, q.y); if (s) ctx.scale(-1, 1); const sp = artSprite('ktC' + k, 30, 336, 10, 2, a => KTart.corner(a, k)); if (q.y < 800) blitSprite(sp, 0, 304); blitSprite(sp, 0, 0); ctx.restore(); } }
      if (q.kind === 'span') blitSprite(artSprite('ppSpan' + q.x, q.w + 20, q.h + 6, 10, 3, a => PPart.span(a, q.w, q.h, q.v), 1.12), q.x, q.y);
      if (q.kind === 'clock') blitSprite(artSprite('ppClock', 210, 340, 20, 165, a => PPart.clock(a), 1.12), q.x, q.y);
      if (q.kind === 'clockfoot') blitSprite(artSprite('ppClockF', 200, 290, 15, 5, a => { Brush.stones(a, 0, 0, 170, 280, '#cdb796', 8, { row: 18 }); const g = a.createLinearGradient(0, 0, 170, 0); g.addColorStop(0, 'rgba(40,20,70,0.4)'); g.addColorStop(0.6, 'rgba(40,20,70,0)'); g.addColorStop(1, 'rgba(255,230,180,0.25)'); a.fillStyle = g; a.fillRect(0, 0, 170, 280); a.fillStyle = '#b8733a'; a.fillRect(-12, 0, 194, 12); a.fillStyle = '#6b4630'; rrOn(a, 56, 190, 58, 92, 26); a.fill(); a.fillStyle = '#ffce73'; for (const x of [30, 118]) { rrOn(a, x, 60, 24, 46, 12); a.fill(); } }, 1.12), q.x, q.y);
      if (q.kind === 'wall') blitSprite(artSprite('ppWall' + q.w + '|' + q.h + (q.hang ? 'h' : ''), q.w + 24, q.h + 4, 12, 2, a => PPart.wall(a, q.w, q.h, q.hang), 1.12), q.x, q.y);
      if (q.kind === 'street') for (let x = Math.floor(V.x / 480) * 480; x < V.x + V.w; x += 480) blitSprite(artSprite('ppStreet', 482, 104, 1, 2, a => PPart.street(a), 1.12), x, q.y);
    }
  },
  // one thing in the way
  thing(st, o, t) {
    const L = PP_HITS[o.k](o, st.rt), q = L[0], sh = o.hit < 0.5 ? Math.sin(o.hit * 50) * (0.5 - o.hit) * 14 : 0;
    if (o.k === 'mill') { ctx.save(); ctx.translate(o.x + sh, o.y); for (let k = 0; k < 4; k++) { ctx.save(); ctx.rotate(o.a + st.rt * o.v + k * 1.5708); blitSprite(artSprite('ppSail' + o.r, o.r + 16, 60, 6, 14, c => PPart.sail(c, o.r), 1.2), 0, 0); ctx.restore(); } ctx.fillStyle = '#5b3530'; circle(0, 0, 15); ctx.fill(); ctx.fillStyle = '#ffd447'; circle(0, 0, 7); ctx.fill(); ctx.restore(); return; }
    if (o.k === 'balloon') { const c = [['#e2574c', '#fff0d0'], ['#3fa9b8', '#ffe08a'], ['#8a5ac0', '#ffd0e0'], ['#f0a030', '#ffffff']][o.pal], z = 1 + sh * 0.006; ctx.save(); ctx.translate(q[0], q[1] + 118); ctx.scale(z, 2 - z); blitSprite(artSprite('ppBal' + o.pal, 150, 220, 75, 190, a => SkyArt.balloon(a, 0, 0, 148, c[0], c[1]), 1.2), 0, 0); ctx.restore(); return; }
    if (o.k === 'bell') { const a = Math.atan2(q[0] - o.x, q[1] - o.y); ctx.save(); ctx.translate(o.x, o.y); ctx.strokeStyle = '#6b4a36'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(60, 0); ctx.stroke(); ctx.rotate(-a); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 40); ctx.stroke(); ctx.translate(0, 74); blitSprite(artSprite('ppBell', 110, 110, 55, 46, c => PPart.bell(c), 1.2), 0, 0); ctx.restore(); return; }
    if (o.k === 'gate') { const y = q ? ppGate(o, st.rt) : o.y0; ctx.save(); ctx.beginPath(); ctx.rect(o.x - 40, o.y0 - 6, 80, y - o.y0 + 26); ctx.clip(); ctx.translate(o.x + sh, y); blitSprite(artSprite('ppGate', 64, 420, 32, 400, c => { for (const x of [-20, -6, 8, 22]) Brush.beam(c, x - 1, -398, x - 1, 6, 8, '#6e6488', x + 30); for (let v = -390; v < 0; v += 44) Brush.beam(c, -26, v, 26, v, 8, '#7d739a', v); c.fillStyle = '#d8d0ee'; for (const x of [-20, -6, 8, 22]) { c.beginPath(); c.moveTo(x - 6, 2); c.lineTo(x + 4, 2); c.lineTo(x - 1, 17); c.closePath(); c.fill(); } }, 1.2), 0, 0); ctx.restore(); return; }
    if (o.k === 'mast') { if (!o.second) { ctx.save(); ctx.translate(o.x + sh, o.y + Math.sin(t * 1.1 + o.ph) * 5); ctx.rotate(Math.sin(t * 0.9 + o.ph) * 0.02); blitSprite(artSprite('ppShip' + o.ship, 470, o.h + 100, 215, o.h + 42, c => PPart.ship(c, o.ship, o.h), 1.12), 0, 0); if (o.ship === 1) { ctx.translate(240, 0); Brush.beam; blitSprite(artSprite('ppMast2', 260, 390, 130, 366, c => { c.save(); c.beginPath(); c.rect(-130, -370, 260, 330); c.clip(); PPart.ship(c, 1, 330); c.restore(); }, 1.12), 0, 0); } ctx.restore(); for (let i = 0; i < 4; i++) Lumen.lamp(o.x - 84 + i * 50, o.y - 18, 60, '#ffc46a', 0.5); } return; }
    if (o.k === 'wash') {
      for (const [x, pole] of o.ends) { if (pole) { blitSprite(artSprite('ppPole' + Math.round(pole), 40, pole + 24, 20, 16, c => { Brush.beam(c, 0, pole + 6, 0, -8, 9, '#a8703c', 3); Brush.beam(c, -13, 0, 13, 0, 6, '#8a5a34', 5); c.fillStyle = '#ffd447'; circleOn(c, 0, -10, 5); c.fill(); }, 1.12), x, o.y); } else { ctx.fillStyle = '#5b3a44'; circle(x, o.y, 6); ctx.fill(); ctx.fillStyle = '#ffd98a'; circle(x, o.y, 2.6); ctx.fill(); } }
      const [a, b] = o.ends; ctx.strokeStyle = '#fff4dc'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(a[0], o.y); if (a[0] < o.x - 21) ctx.lineTo(o.x - 20, o.y); ctx.quadraticCurveTo(o.x + o.w / 2, o.y + 40, o.x + o.w + 20, o.y); ctx.lineTo(b[0], o.y); ctx.stroke(); if (o.gone) return; const n = Math.round(o.w / 27); for (let i = 0; i <= n; i++) { const u = i / n, x = o.x + u * o.w, y = o.y + 40 * 2 * u * (1 - u); ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, Math.sin(t * 2.4 + i * 0.8) * 0.22, 1, 0, 0); blitSprite(artSprite('ktShirt' + (i + o.id) % 6, 44, 48, 22, 6, c => KTart.shirt(c, (i + o.id) % 6)), 0, 0); ctx.restore(); } return; }
    if (o.gone && o.k !== 'rock') return;
    if (o.k === 'bird') { ctx.save(); ctx.translate(q[0], q[1]); if (o.hen) PPart.hen(ctx, t + o.id); else { ctx.scale(-1, 1); if (o.vulture) SkyArt.bird(ctx, t * 0.5 + o.id, 1.7, '#5a3f4c', '#3c2838', '#ffb03a'); else if (o.gull) SkyArt.bird(ctx, t * 0.9 + o.id, 1.35, '#ffffff', '#b9c6de'); else SkyArt.bird(ctx, t + o.id * 0.4, 1.4, '#ffffff', '#c9d2e6'); } ctx.restore(); return; }
    if (o.k === 'kite') { ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(Math.sin(t * 1.3 + o.ph) * 0.3); blitSprite(artSprite('ppKite' + o.col, 80, 96, 40, 48, c => { const a = [['#e2574c', '#ffd447'], ['#8a5ac0', '#ffffff'], ['#2fb0a4', '#fff0b0']][o.col], d = [[0, -40], [28, -6], [0, 40], [-28, -6]]; c.lineJoin = 'round'; d.forEach((p, i) => { const r = d[(i + 1) % 4]; c.fillStyle = a[i % 2]; c.beginPath(); c.moveTo(0, -6); c.lineTo(p[0], p[1]); c.lineTo(r[0], r[1]); c.closePath(); c.fill(); }); c.strokeStyle = '#4a2c40'; c.lineWidth = 2.2; c.beginPath(); d.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.stroke(); }, 1.2), 0, 0); ctx.restore(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8; ctx.beginPath(); for (let i = 0; i < 9; i++) ctx.lineTo(q[0] - i * 7, q[1] + 38 + i * 6 + Math.sin(t * 6 - i) * 5); ctx.stroke(); return; }
    if (o.k === 'bats') { L.forEach((b, i) => { ctx.save(); ctx.translate(b[0], b[1]); ctx.scale(1.25, 1.25); PPart.bat(ctx, t + i * 0.3); ctx.restore(); }); return; }
    if (o.k === 'lantern') { ctx.save(); ctx.translate(q[0], q[1]); ctx.scale(0.6, 0.6); ctx.strokeStyle = '#6b4a36'; ctx.lineWidth = 2; blitSprite(artSprite('ppLan', 124, 112, 62, 50, c => { c.translate(0, -44); KTart.lantern(c, 1); }, 1.2), 0, 0); ctx.restore(); Lumen.lamp(q[0], q[1], 90, '#ffb860', 0.6); return; }
    if (o.k === 'dragon') { for (let i = L.length - 1; i >= 0; i--) { const s = ppAge(o, st.rt), [x, y, a] = ppDragon(o, s, i); ctx.save(); ctx.translate(x, y); if (i) { ctx.rotate(a + 3.1416); ctx.scale(-1, 1); const tail = Math.max(0, i - 11); blitSprite(artSprite('ktHoop' + i % 3 + tail, 100, 110, 50, 58, c => KTart.hoop(c, i, tail), 1.1), 0, 0); } else { ctx.rotate(a + 3.1416); ctx.scale(-1.15, 1.15); ctx.save(); ctx.translate(18, 12); ctx.rotate(0.2 + Math.sin(t * 5) * 0.16); blitSprite(artSprite('ktJaw', 110, 70, 26, 20, c => KTart.jaw(c), 1.2), 0, 0); ctx.restore(); blitSprite(artSprite('ktHead', 220, 200, 90, 124, c => KTart.head(c), 1.2), 0, 0); ctx.fillStyle = '#2a1a30'; circle(29, -28, 6); ctx.fill(); } ctx.restore(); if (i % 3 === 0) Lumen.lamp(x, y, 110, '#ffb45a', 0.4); } return; }
    if (o.k === 'rock') { if (o.gone || !q) return; ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(st.rt * 3 + o.id); blitSprite(artSprite('ppRock' + o.id, 120, 120, 60, 60, c => { c.translate(0, o.s * 0.42); Brush.rock(c, 0, 0, o.s, { col: '#c9623c' }, o.id + 1); }, 1.2), 0, 0); ctx.restore(); return; }
    if (o.k === 'whale') { if (!q) return; const w = ppWhale(o, ppAge(o, st.rt)); ctx.save(); ctx.translate(w.x, w.y); ctx.rotate(w.a); ctx.scale(o.s, o.s); ctx.save(); ctx.translate(-306, 78); ctx.rotate(Math.sin(t * 6) * 0.2); blitSprite(artSprite('ppTail', 130, 130, 92, 60, c => CBart.tail(c), 1.1), 0, 0); ctx.restore(); blitSprite(artSprite('ppWhale', 720, 240, 350, 20, c => { c.save(); c.beginPath(); c.rect(-350, -2, 720, 240); c.clip(); CBart.whale(c); c.restore(); const g = c.createLinearGradient(0, -2, 0, 24); g.addColorStop(0, '#6aa6e8'); g.addColorStop(1, '#4a86d0'); c.fillStyle = g; c.beginPath(); c.moveTo(-236, 10); c.quadraticCurveTo(0, -12, 230, 8); c.lineTo(232, 24); c.quadraticCurveTo(0, 14, -240, 26); c.closePath(); c.fill(); }, 1.1), 0, 0); ctx.fillStyle = '#ffffff'; circle(214, 78, 11); ctx.fill(); ctx.fillStyle = '#1c2450'; circle(217, 78, 7); ctx.fill(); ctx.save(); ctx.translate(90, 150); ctx.rotate(-0.4); blitSprite(artSprite('ppFin', 140, 110, 104, 8, c => CBart.fin(c), 1.1), 0, 0); ctx.restore(); ctx.restore(); return; }
    if (o.k === 'bolt') {
      const s = ((st.rt + o.ph) % o.every); if (s < 1.25) { const k = s / 1.25; const q = 16 + 44 * k, g = ctx.createLinearGradient(o.x - q, 0, o.x + q, 0); g.addColorStop(0, 'rgba(255,240,150,0)'); g.addColorStop(0.5, `rgba(255,240,170,${0.42 * k})`); g.addColorStop(1, 'rgba(255,240,150,0)'); ctx.fillStyle = g; ctx.fillRect(o.x - q, 120, q * 2, 890); if (Math.random() < k * 0.5) { ctx.strokeStyle = 'rgba(255,250,210,0.9)'; ctx.lineWidth = 2.4; ctx.beginPath(); let X = o.x + _fxR(-90, 90), Y = 190; ctx.moveTo(X, Y); for (let i = 0; i < 4; i++) { X += _fxR(-16, 16); Y += _fxR(10, 24); ctx.lineTo(X, Y); } ctx.stroke(); } Lumen.lamp(o.x, 120, 200 * k, '#fff0b0', 0.7 * k); }
      blitSprite(artSprite('ppCloud', 460, 200, 230, 150, c => Brush.cloud(c, 0, 30, 420, { lite: '#6f7cae', mid: '#39457a', dark: '#1a2250' }, 5), 1.12), o.x, 150);
      if (s >= 1.25 && s < 1.45) { for (const [w, col] of [[16, 'rgba(170,200,255,0.5)'], [6, '#ffffff']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(o.x, 150); for (let y = 150; y < 1010; y += 44) ctx.lineTo(o.x + (hash(Math.floor(y / 44), Math.floor(t * 24)) % 60) - 30, y + 44); ctx.stroke(); } Lumen.lamp(o.x, 600, 480, '#cfdcff', 0.9); }
    }
  },
  draw() {
    const st = G.mst, c = st.c; if (!c || !st.pl) return; const V = Cam.view(), t = reduceMotion ? 0 : G.clock, see = (x, m) => x > V.x - m && x < V.x + V.w + m;
    for (const o of c.obs) if (o.k === 'mast' && see(o.x, 420)) this.thing(st, o, t);
    for (const u of c.ups) if (see(u[0], u[2] + 60)) this.warm(u, t, c);
    this.land(c, V, t, see);
    if (c.chim) for (const q of c.chim) if (see(q.x, 60)) { blitSprite(artSprite('ktCh' + q.k + 60, 50, 90, 10, 82, a => KTart.chimney(a, 60, q.k), 1.12), q.x, q.y); }
    for (const [x, k] of c.stalls) if (see(x, 60)) { ctx.save(); ctx.translate(x, 1100); ctx.scale(1.2, 1.2); blitSprite(artSprite('ppStall' + k, 100, 100, 50, 94, a => BLart.stall(a, k), 1.3), 0, 0); ctx.restore(); }
    for (const [x, y] of c.crystals) if (see(x, 60)) { blitSprite(artSprite('ppCry' + x, 90, 90, 45, 80, a => SkyArt.crystal(a, 0, 6, 62, 0, ['#ff9fd0', '#8fe8ff', '#c8a0ff'][x % 3]), 1.12), x, y); Lumen.lamp(x, y - 30, 130, ['#ff9fd0', '#8fe8ff', '#c8a0ff'][x % 3], 0.6); }
    c.folk.forEach(([x, y], i) => { if (see(x, 40)) { ctx.save(); ctx.translate(x, y); ctx.scale(1.15, 1.15); BLart.folk(ctx, t + i * 0.7, { k: i }); ctx.restore(); } });
    this.finish(st, c, V, t); this.start(st, c, t);
    for (const s of c.spouts) if (see(s[0], 200)) this.spout(s, t, c);
    for (const o of c.obs) if (o.k !== 'mast' && see(o.x - (o.v || 0) * Math.max(0, ppAge(o, st.rt)), o.wide || 420)) this.thing(st, o, t);
    for (const g of c.rings) if (see(g.x, 60)) this.ring(st, g, t, 0);
    if (c.sea) this.sea(c, V, t, st.rt);
    const [A, B] = st.pl; for (const P of [A, B]) this.trail(P); for (const P of A.x > B.x ? [B, A] : [A, B]) this.plane(st, P, t);
    for (const g of c.rings) if (see(g.x, 60)) this.ring(st, g, t, 1);
  },
  ring(st, g, t, front) { if (g.got[0] && g.got[1] && g.t > 0.3) return; const p = g.t < 0.4 ? 1 + Math.sin(g.t * 7.85) * 0.3 : 1; ctx.save(); ctx.translate(g.x, g.y + Math.sin(t * 2 + g.i) * 4); ctx.scale(p, p); ctx.globalAlpha = g.got[0] || g.got[1] ? 0.55 : 1; blitSprite(artSprite('ppRing' + front, 60, 130, 30, 65, c => PPart.ring(c, front), 1.2), 0, 0); ctx.restore(); if (!front && G.mst.c.key !== 'valley') Lumen.lamp(g.x, g.y, 70, '#ffd36a', 0.35); },
  // warm air: a soft column, long ribbons winding up in it, dandelion fluff, and birds that circle on top
  warm([x, y, w, foot], t, c) {
    const y1 = foot ? foot + 30 : c.sea && c.sea.kind === 'water' ? 1070 : Math.min(y + 330, 1130) + 30, y0 = y - 330, h = y1 - y0, night = c.key === 'storm';
    blitSprite(artSprite('ppWarm' + w + '|' + h + night, w * 2 + 80, h, 0, 0, a => { const W2 = w * 2 + 80, g = a.createLinearGradient(0, 0, W2, 0), q = night ? '170,205,255' : '255,238,176'; for (let i = 0; i <= 10; i++) { const u = i / 10, k = Math.pow(Math.max(0, Math.sin(u * 3.1416)), 1.6); g.addColorStop(u, `rgba(${q},${(0.4 * k).toFixed(3)})`); } a.fillStyle = g; a.fillRect(0, 0, W2, h); a.globalCompositeOperation = 'destination-in'; const m = a.createLinearGradient(0, 0, 0, h); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(0.45, 'rgba(0,0,0,0.55)'); m.addColorStop(0.84, 'rgba(0,0,0,1)'); m.addColorStop(1, `rgba(0,0,0,${c.key === 'castle' ? 0 : 1})`); a.fillStyle = m; a.fillRect(0, 0, W2, h); }, 0.6), x - w - 40, y0);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < 6; i++) { const u = (t * 0.16 + i / 6) % 1, Y = y1 - u * h, W2 = w * (0.62 + 0.12 * Math.sin(u * 7 + i)), al = Math.pow(Math.sin(u * 3.1415), 0.8), sway = Math.sin(u * 6 + t) * 8; for (const [dy, k, lw] of [[0, 0.5, 9], [20, 0.26, 6], [36, 0.12, 4]]) { ctx.strokeStyle = `rgba(${night ? '200,224,255' : '255,250,226'},${al * k})`; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x - W2 + sway, Y + dy + 34); ctx.quadraticCurveTo(x - W2 * 0.3 + sway, Y + dy + 16, x + sway, Y + dy - 8); ctx.quadraticCurveTo(x + W2 * 0.3 + sway, Y + dy + 16, x + W2 + sway, Y + dy + 34); ctx.stroke(); } }
    for (let i = 0; i < 9; i++) { const z = hash(i, Math.round(x) + 7), u = (t * (0.13 + z % 9 * 0.012) + (z >>> 5) % 100 / 100) % 1, X = x + ((z >>> 9) % 100 / 50 - 1) * w * 0.8 + Math.sin(t * 1.6 + i * 2) * 14, Y = y1 - u * h; ctx.globalAlpha = Math.min(1, Math.sin(u * 3.1416) * 1.6); ctx.save(); ctx.translate(X, Y); ctx.rotate(Math.sin(t * 1.2 + i) * 0.5); if (c.key === 'valley' || c.key === 'castle' || c.key === 'town') { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let k = 0; k < 7; k++) { const a = -2.9 + k * 0.45; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 9, Math.sin(a) * 9); } ctx.moveTo(0, 0); ctx.lineTo(0, 11); ctx.stroke(); ctx.fillStyle = '#a8794c'; circle(0, 12, 2.2); ctx.fill(); } else { ctx.fillStyle = c.key === 'canyon' ? '#c9773e' : '#cfe0ff'; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.quadraticCurveTo(0, -7, 8, 0); ctx.quadraticCurveTo(0, 5, -8, 0); ctx.fill(); } ctx.restore(); }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 3; i++) { const a = t * 0.9 + i * 2.1 + x, d = Math.cos(a); ctx.save(); ctx.translate(x + Math.sin(a) * w * 0.9, y0 + 70 + i * 34 + d * 12); ctx.scale((d > 0 ? 1 : -1) * (0.62 + 0.1 * Math.abs(d)), 0.7); SkyArt.bird(ctx, i * 2 + t * 0.25, 1, night ? '#dfe8ff' : '#ffffff', night ? '#8fa2cc' : '#b9c6de'); ctx.restore(); }
  },
  spout(s, t, c) {
    const x0 = s[0], w = s[1], X = u => x0 + Math.sin(t * 1.3 + u * 3.6) * 30 * u, r = u => w * (0.2 + 0.16 * Math.sin(u * 9 + t * 2) * u + u * u * 1.15), Y = u => 1020 - u * 960; void c;
    ctx.beginPath(); for (let i = 0; i <= 24; i++) ctx.lineTo(X(i / 24) - r(i / 24), Y(i / 24)); for (let i = 24; i >= 0; i--) ctx.lineTo(X(i / 24) + r(i / 24), Y(i / 24)); ctx.closePath();
    const g = ctx.createLinearGradient(x0 - w, 0, x0 + w, 0); g.addColorStop(0, 'rgba(62,96,160,0.92)'); g.addColorStop(0.36, 'rgba(176,212,246,0.94)'); g.addColorStop(0.6, 'rgba(104,146,208,0.92)'); g.addColorStop(1, 'rgba(34,58,116,0.92)'); ctx.save(); ctx.fillStyle = g; ctx.fill(); ctx.clip();
    ctx.lineCap = 'round'; for (let i = 0; i < 30; i++) { const u = ((i / 30 + t * 0.11) % 1), R = r(u), b = (t * 5 + i * 1.9) % 5 - 1.9; ctx.strokeStyle = i % 3 ? 'rgba(236,247,255,0.75)' : 'rgba(26,48,104,0.5)'; ctx.lineWidth = 3 + u * 7; ctx.beginPath(); ctx.ellipse(X(u), Y(u), R * 1.02, 8 + R * 0.24, -0.1, clamp(b, 0, 3.14), clamp(b + 1.9, 0, 3.14)); ctx.stroke(); } ctx.restore();
    for (let i = 0; i < 12; i++) { const a = t * 4 + i * 0.52, k = 0.5 + 0.5 * Math.sin(a * 0.7 + i); ctx.fillStyle = `rgba(230,244,255,${0.35 + 0.3 * k})`; circle(x0 + Math.cos(a) * w * 0.8, 1006 - k * 34, 9 + 9 * k); ctx.fill(); }
    if (Math.random() < 0.3) FX.splash(x0 + _fxR(-40, 40), 1000, 0.3); Lumen.lamp(x0, 860, 260, '#bcd6ff', 0.5);
  },
  // water or a floor of clouds, in front of what stands in it
  sea(c, V, t, rt) {
    const s = c.sea;
    if (s.kind === 'cloud') { for (let x = Math.floor(V.x / 640) * 640; x < V.x + V.w; x += 640) blitSprite(artSprite('ppSeaC', 640, 340, 0, 100, q => CBart.floor(q, 5, { lite: '#fff4ec', mid: '#f0c8d4', dark: '#a98acb' }), 1.12), x, 1134 + Math.sin(rt * 0.8) * 6); return; }
    for (const [dy, a, b, k] of [[0, '#3f6ea8', '#16305e', 1], [26, '#2f5a94', '#0e2148', 0.7]]) { ctx.beginPath(); ctx.moveTo(V.x - 10, V.y + V.h + 10); for (let x = Math.floor(V.x / 16) * 16 - 16; x <= V.x + V.w + 16; x += 16) ctx.lineTo(x, ppWave(s, x + dy * 9, rt) + dy); ctx.lineTo(V.x + V.w + 20, V.y + V.h + 10); ctx.closePath(); const g = ctx.createLinearGradient(0, s.y - 40, 0, PP.H); g.addColorStop(0, rgbaOf(a, 0.92)); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = `rgba(226,240,255,${0.85 * k})`; ctx.lineWidth = 3.4 * k; ctx.beginPath(); for (let x = Math.floor(V.x / 16) * 16 - 16; x <= V.x + V.w + 16; x += 16) ctx.lineTo(x, ppWave(s, x + dy * 9, rt) + dy); ctx.stroke(); }
    for (let i = Math.floor(V.x / 70); i < (V.x + V.w) / 70; i++) { const h = hash(i, 3), x = i * 70 + h % 60, y = ppWave(s, x, rt) + 46 + (h >>> 6) % 110; ctx.strokeStyle = 'rgba(190,215,250,0.4)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 16, y - 5, x + 34, y); ctx.stroke(); }
    for (const x of c.buoys) if (x > V.x - 40 && x < V.x + V.w + 40) { const y = ppWave(s, x, rt); ctx.save(); ctx.translate(x, y + 6); ctx.rotate(Math.sin(rt * 1.7 + x) * 0.2); blitSprite(artSprite('ppBuoy', 44, 70, 22, 56, q => { q.fillStyle = '#e2574c'; q.beginPath(); q.moveTo(-16, 8); q.lineTo(-9, -26); q.lineTo(9, -26); q.lineTo(16, 8); q.closePath(); q.fill(); q.fillStyle = '#ffffff'; q.fillRect(-12, -14, 24, 9); q.fillStyle = '#ffe08a'; circleOn(q, 0, -34, 8); q.fill(); q.strokeStyle = '#4a2c40'; q.lineWidth = 2; circleOn(q, 0, -34, 8); q.stroke(); }, 1.2), 0, 0); ctx.restore(); Lumen.lamp(x, y - 30, 100, '#ffdf90', 0.45 + 0.3 * Math.sin(rt * 3 + x)); }
  },
  start(st, c, t) {
    const [x, a, b] = c.start; if (Cam.x > x + 500) return; for (const y of [Math.max(a, b), Math.min(a, b)]) { const X = x - (y === b ? 0 : 0); blitSprite(artSprite('ppSling' + (y === b ? 1 : 0), 70, 240 + (b - a), 35, 10, q => { PPart.sling(q); if (y === a) { q.lineCap = 'round'; for (const [w, col] of [[21, '#4a2c22'], [15, '#a8703f'], [5, '#d9a468']]) { q.strokeStyle = col; q.lineWidth = w; q.beginPath(); q.moveTo(w === 5 ? 3 : 0, 225); q.lineTo(w === 5 ? 3 : 0, 230 + b - a); q.stroke(); } } }, 1.12), X, y - 4); }
    for (const P of st.pl) if (P.phase === 'hold') { const px = x - 74 * P.pull - 34, y = P.y; ctx.strokeStyle = '#e2574c'; ctx.lineWidth = 6 - P.pull * 2; ctx.lineCap = 'round'; for (const s of [-22, 22]) { ctx.beginPath(); ctx.moveTo(x + s, y); ctx.lineTo(px - 10, y + 6); ctx.stroke(); } }
    void t;
  },
  // the ribbon across the finish, held by a mast and a balloon
  finish(st, c, V, t) {
    const x = c.len; if (x < V.x - 500 || x > V.x + V.w + 200) return; const f = Math.min(ppFloor(c, x, 200, st.rt), PP.H - 60), cut = st.ended ? st.pl.reduce((m, P) => (P.won ? P.y : m), 600) : 0;
    ctx.save(); ctx.translate(x, 150 + Math.sin(t) * 8); blitSprite(artSprite('ppBal9', 220, 320, 110, 280, a => SkyArt.balloon(a, 0, 0, 220, '#ffd447', '#e2574c'), 1.12), 0, 0); ctx.restore(); if (cut) st.cutT = (st.cutT || 0) + 1 / 60; else st.cutT = 0; const u = st.cutT || 0;
    for (let y = 190; y < f; y += 14) { const i = Math.round(y / 14), below = y > cut, d = cut ? Math.min(1, u * 2) * (below ? 1 : 0.6) : 0, k = cut ? Math.max(0, 1 - Math.abs(y - cut) / 420) : 0, ox = Math.sin(y * 0.021 + t * 2.6) * 9 + d * k * 150 + Math.sin(t * 9 + y * 0.05) * 12 * d * k, dy = cut && below ? Math.min(f - y, u * u * 420 * (1 - (y - cut) / (f - cut + 1))) : 0; for (let j = 0; j < 3; j++) { ctx.fillStyle = (i + j) % 2 ? '#2a2540' : '#ffffff'; ctx.fillRect(x - 21 + j * 14 + ox, y + dy, 14.6, 14.8); } }
    blitSprite(artSprite('ppTent', 220, 190, 110, 176, a => Brush.tent(a, 0, 0, 150, { a: '#3f8fd0', b: '#fff3dc' }, 2), 1.12), x + 250, f + 4); [80, 130, 180, 330, 380, 440].forEach((d, i) => { ctx.save(); ctx.translate(x + d, ppFloor(c, x + d, 200, st.rt) + (c.sea ? 12 : 0)); ctx.scale(1.2, 1.2); BLart.folk(ctx, t + i, { k: i }); ctx.restore(); });
  },
  trail(P) {
    const L = P.tr; if (L.length < 3) return; ctx.lineCap = 'round'; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], u = i / L.length, k = clamp((b[2] - 330) / 380, 0.06, 1); ctx.strokeStyle = rgbaOf(b[3] ? '#ffffff' : PP_INK[P.k].wake, u * 0.6 * k); ctx.lineWidth = 1 + u * (b[3] ? 10 : 5.5) * k; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    if (P.skim > 0.4 || P.boost > 0 || P.tail > 0.2 || P.slip > 0.4) { const col = P.tail > 0.2 ? '#ffd970' : '#ffffff'; for (let i = 0; i < 6; i++) { const z = hash(i, 7), u = (G.clock * 3.2 + z % 100 / 100) % 1; ctx.strokeStyle = rgbaOf(col, 0.7 * Math.sin(u * 3.14)); ctx.lineWidth = 2.4; const x = P.x + 70 - u * 210, y = P.y - 32 + (z >>> 7) % 64; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 46, y - Math.sin(P.ang) * 46); ctx.stroke(); } }
  },
  plane(st, P, t) {
    const id = P.k, hold = P.phase === 'hold', x = P.x - (hold ? 74 * P.pull : 0), y = P.y + (hold ? P.pull * 6 : 0), wob = P.wob > 0 ? Math.sin(P.wob * 38) * 0.3 * P.wob : 0, sp = P.spin * 0.5;
    ctx.save(); ctx.translate(x, y); ctx.rotate(P.ang * (hold ? 1 : 1) + wob + sp + (hold ? -0.04 : Math.sin(t * 5 + id * 2) * 0.02)); const sy = Math.cos(P.rollA), st1 = clamp(1 + (P.sp - 420) / 3000, 0.95, 1.12), up = sy >= 0 ? 1 : -1; ctx.scale(st1 * 1.12, 1.12 / st1); if (P.imm > 0 && Math.floor(P.imm * 14) % 2) ctx.globalAlpha = 0.62;
    const mood = P.wob > 0.2 || P.slide > 0 ? 'scared' : P.rollT > 0 ? 'fierce' : P.boost > 0 || P.won ? 'happy' : P.stall > 0 ? 'wow' : P.mood === 'sad' && st.ended ? 'sad' : undefined;
    const pilot = () => { ctx.save(); ctx.scale(1, up * Math.max(0.35, Math.abs(sy))); Lens.hero(id, -10, 6, { s: 1.02, pose: 'sit', hands: [[10, -8], [14, -7]], mood, air: true, gaze: [0.8, P.up ? -0.4 : 0.1] }); ctx.restore(); };
    if (up < 0) pilot(); ctx.save(); ctx.scale(1, Math.sign(sy || 1) * Math.max(0.16, Math.abs(sy))); blitSprite(artSprite('ppPlane' + id, 140, 60, 66, 26, c => PPart.plane(c, id), 1.35), 0, 0); ctx.restore(); if (up > 0) pilot();
    ctx.restore(); ctx.globalAlpha = 1;
    if (P.zap > 0) { P.zap -= 1 / 60; for (let i = 0; i < 4; i++) { ctx.strokeStyle = '#fff6b0'; ctx.lineWidth = 2.6; ctx.beginPath(); const a = i * 1.57 + t * 20; for (let k = 0; k < 4; k++) ctx.lineTo(x + Math.cos(a) * (20 + k * 12) + (k % 2) * 9, y + Math.sin(a) * (20 + k * 12)); ctx.stroke(); } Lumen.lamp(x, y, 140, '#fff2b0', 0.8); }
    if (st.c.def.light.day < 0.98 || st.dark > 0.2) Lumen.lamp(x, y, 130, '#fff0d8', st.c.key === 'storm' ? 0.55 : st.dark > 0.2 ? 0.6 * st.dark : 0.25);
    // the pull: how far, and where the gold is
    if (hold && isLive()) { const X = P.x + 76, h = 96, y0 = P.y + 40; ctx.fillStyle = 'rgba(16,18,24,0.75)'; rr(X - 10, y0 - h - 4, 20, h + 8, 10); ctx.fill(); const g = ctx.createLinearGradient(0, y0, 0, y0 - h); g.addColorStop(0, '#4f6a94'); g.addColorStop(0.8, '#ff9a4a'); g.addColorStop(0.86, '#ffd447'); g.addColorStop(1, '#fff3b0'); ctx.fillStyle = g; rr(X - 6, y0 - h, 12, h, 6); ctx.globalAlpha = 0.45; ctx.fill(); ctx.globalAlpha = 1; ctx.save(); ctx.beginPath(); ctx.rect(X - 6, y0 - h * P.pow, 12, h); ctx.clip(); rr(X - 6, y0 - h, 12, h, 6); ctx.fill(); ctx.restore(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(X - 11, y0 - h * PP.gold); ctx.lineTo(X + 11, y0 - h * PP.gold); ctx.stroke(); }
    // rolls left, for a moment after they change
    if (P.pip < 1.6 && !hold) { const a = clamp((1.6 - P.pip) * 3, 0, 1); ctx.globalAlpha = a; for (let i = 0; i < Math.max(P.rolls, 3); i++) this.dart(x - (Math.max(P.rolls, 3) - 1) * 9 + i * 18, y + 44, 0.8, i < P.rolls ? id : -1); ctx.globalAlpha = 1; }
  },
  dart(x, y, s, k) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.fillStyle = k < 0 ? 'rgba(20,24,40,0.45)' : PP_INK[k].a; ctx.beginPath(); ctx.moveTo(-9, -5); ctx.lineTo(9, 1); ctx.lineTo(-6, 7); ctx.lineTo(-5, 2); ctx.closePath(); ctx.fill(); ctx.strokeStyle = k < 0 ? 'rgba(255,255,255,0.5)' : '#ffffff'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore(); },
  drawTop() {
    const st = G.mst, c = st.c; if (!c) return; const V = Cam.view(), t = reduceMotion ? 0 : G.clock;
    if (c.key === 'storm') { ctx.strokeStyle = 'rgba(200,220,255,0.34)'; ctx.lineWidth = 1.8 / Cam.z; ctx.beginPath(); for (let i = 0; i < 90; i++) { const h = hash(i, 9), x = V.x + ((h % 1700 - t * 420 - V.x * 0.6) % V.w + V.w) % V.w, y = V.y + ((h >>> 8) % 900 + t * 1100) % V.h; ctx.moveTo(x, y); ctx.lineTo(x - 11, y + 32); } ctx.stroke(); }
  },
  hud() {
    const st = G.mst, c = st.c, m = G.match; if (!c || !st.pl) return; const big = hudBig(), y = big ? 104 : 88, w = 330, x0 = W / 2 - w / 2, [A, B] = st.pl;
    ctx.fillStyle = 'rgba(16,18,24,0.6)'; rr(x0 - 14, y - 7, w + 28, 14, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.28)'; rr(x0, y - 1.5, w, 3, 1.5); ctx.fill(); for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#ffffff' : '#1a1c26'; ctx.fillRect(x0 + w - 3 + (i % 2) * 3, y - 6 + Math.floor(i / 2) * 4, 3, 4); }
    for (const P of A.x > B.x ? [B, A] : [A, B]) this.dart(x0 + clamp((P.x - c.start[0]) / (c.len - c.start[0]), 0, 1) * w, y - 1, 1.15, P.k);
    for (const P of st.pl) for (let i = 0; i < P.rolls; i++) this.dart(P.k ? x0 + w + 32 + i * 21 : x0 - 32 - i * 21, y, 0.95, P.k);
    // what to do: the throw, then the nose
    if (isLive() && m) for (const P of st.pl) { const p = G.players[P.k]; if (P.phase === 'hold') HUD.prompt(P.k, 'act', P.held ? 'Let go in the gold!' : 'Hold'); else if (m.round === 1 && P.phase === 'fly') { if (P.fly > 0.6 && P.fly < 4.4) HUD.prompt(P.k, ['jump', 'down'], 'Climb, dive'); else if (P.fly > 7 && P.fly < 10 && P.rolls >= PP.rolls) HUD.prompt(P.k, 'act', 'Roll!'); } void p; }
  },
});
