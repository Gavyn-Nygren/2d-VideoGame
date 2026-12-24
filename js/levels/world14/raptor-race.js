/* Pip & Bo - 14-4 Raptor Race (rebuilt Dec 2026; versus, best of 5): five wild races on raptors that run by themselves.
   ▶ runs flat out, ◀ holds back. Jump over things; hold it in the air and the feathers glide. ▼ ducks, slides downhill (faster
   than running) and dives out of the air: a dive that lands on a downhill gives a "Swoop!" of speed.
     Golden eggs hold a dash each (three at most). The action spends one: smash through anything, bowl the other raptor over.
     Landing on the other raptor is a leapfrog. Berries give a little speed each. High roads are faster and harder to stay on.
     Falling into a gap costs about 1.4 s: Terry the pterodactyl carries you out.
   Rounds: 1 Sunrise Valley (over a brontosaur's back), 2 Falling Forest (giant trees come down and become the road), 3 Canyon
   Stampede (ride the triceratops herd, a bridge that breaks, the great leap), 4 Mammoth Pass (ice, snowballs, trunks that throw
   you up), 5 Night of the Rex (she is right behind you, fire from above). A sudden death is the last stretch of the fifth.
   RAPT holds the rules and the builder, RAPT_COURSES the five courses (heights in px above the ground line at RAPT.B),
   MODES.raptor the race. Pictures: dino-run.js (RAPTart: things, roads, start and finish), dino-beasts.js (the animals),
   dino-ground.js (the land), backdrops/world14-drawn.js.
   Brain: js/cpu/levels/world14/raptor-race.js. */
'use strict';

const RAPT = {
  B: 900, x0: 250, cruise: 335, fast: 392, slow: 225, acc: 430, dec: 560,          // the ground line, the start, speeds (px a second)
  jump: 640, g: 1850, cut: 0.46, coyote: 0.1, buffer: 0.14, glide: 135, glideT: 0.55, dive: 2300,
  tall: 80, low: 48, bar: 66,                                                       // how high they stand and duck; how low a branch hangs
  dash: 330, dashT: 0.62, dashMax: 3, burstMax: 300, stun: 0.55, inv: 1.2, save: 1.35, tow: 1120, photo: 0.02,
  trike: 1.5, spring: 900, herd: ['#c9803e', '#8f6a9c', '#6f8f5c', '#b8674a', '#5f86a8', '#a88a4a'],
};

/* ---------- building a course ---------- */
function raptCourse(n) {
  const D = RAPT_COURSES[n], B = RAPT.B, H = D.hills, c = { n, D, len: D.len, name: D.name, hint: D.hint, gaps: [], obs: [], bars: [], plats: [], eggs: [], ber: [], mud: [], springs: [], vents: [], trees: [], herds: [], falls: [], ices: [], deco: [], snow: null, ice: null };
  c.hf = x => { const u = clamp(x / 300, 0, H.length - 1.001), i = Math.floor(u), f = u - i, s = f * f * (3 - 2 * f); return H[i] + (H[i + 1] - H[i]) * s; };
  const ob = (k, w, h) => (x, up) => c.obs.push({ k, x, w, h, up, dead: 0, i: c.obs.length }), G = x => B - c.hf(x);
  const K = {
    c, G, log: ob('log', 48, 36), rock: ob('rock', 58, 42), bones: ob('bones', 96, 34), stump: ob('stump', 50, 44), ice: ob('ice', 54, 46),
    compies: (x, m = 3) => { for (let i = 0; i < m; i++) c.obs.push({ k: 'compy', x: x + i * 34, w: 16, h: 27, dead: 0, i: c.obs.length, run: true }); },
    gap: (x0, x1, kind) => c.gaps.push({ x0, x1, kind }),
    bar: (x, w = 60, k = 0, up = 0, h = RAPT.bar) => c.bars.push({ x0: x - w / 2, x1: x + w / 2, k, up, h, i: c.bars.length }),   // h: how much room there is under it
    mudpit: (x0, x1) => c.mud.push({ x0, x1 }),
    spring: (x, v = RAPT.spring) => c.springs.push({ x, v, t: 9 }),
    vent: (x, kind, ph = 0, per = 2.4) => c.vents.push({ x, kind, ph, per, on: 0 }),
    egg: (x, h = 60) => c.eggs.push({ x, y: G(x) - h, got: [0, 0], i: c.eggs.length }),
    ber: (x, m, dx, h = 40, arc = 0, y) => { for (let i = 0; i < m; i++) { const X = x + i * dx; c.ber.push({ x: X, y: (y === undefined ? G(X) : y) - h - Math.sin((i + 0.5) / m * Math.PI) * arc, got: [0, 0], i }); } },
    // berries and an egg along a road above
    along: (p, m, h = 38) => { for (let i = 0; i < m; i++) { const x = p.x0 + (p.x1 - p.x0) * (i + 0.7) / (m + 0.4), y = p.at(x); if (y !== null) c.ber.push({ x, y: y - h, got: [0, 0], i }); } }, eggOn: (p, u, h = 60) => { const x = p.x0 + (p.x1 - p.x0) * u; c.eggs.push({ x, y: p.at(x) - h, got: [0, 0], i: c.eggs.length }); },
    // a road above the ground: h0 and h1 over the ground at its two ends. ramp: you run up it from the ground unless you duck
    road(x0, x1, h0, h1, k, o = {}) { const y0 = G(x0) - h0, y1 = G(x1) - h1, p = Object.assign({ k, x0, x1, y0, y1, i: c.plats.length, at: x => (x < x0 || x > x1 ? null : y0 + (y1 - y0) * (x - x0) / (x1 - x0) - Math.sin((x - x0) / (x1 - x0) * Math.PI) * (o.bend || 0)) }, o); c.plats.push(p); return p; },
    // a brontosaur standing in the water (or beside the road): tail, back, neck and head
    bronto(x, y, s, dir, col, belly, a = 0) { const p = { k: 'bronto', x, y, s, dir, col, belly, a, n: 0, i: c.plats.length, ramp: true }; p.x0 = x - (dir > 0 ? 238 : 224) * s / 100; p.x1 = x + (dir > 0 ? 224 : 238) * s / 100; p.at = X => { if (X < p.x0 || X > p.x1) return null; const P = RAPT.back(p); let i = 1; while (i < P.length - 1 && P[i][0] < X) i++; const a0 = P[i - 1], b = P[i], u = clamp((X - a0[0]) / (b[0] - a0[0] || 1), 0, 1); return a0[1] + (b[1] - a0[1]) * u; }; c.plats.push(p); return p; },
    // a mammoth: her back is a road, and her trunk throws you up when you run into it
    mammoth(x, col, k = 1) { const y = G(x) + 4, p = { k: 'mammoth', x, y, s: k, col, i: c.plats.length, toss: 9, x0: x - 92 * k, x1: x + 118 * k, at: X => { const u = (X - x) / k; return u < -92 || u > 118 ? null : y - k * (u < -30 ? 118 + (u + 92) * 0.36 : u < 50 ? 141 + (u + 30) * 0.34 : 168 - (u - 50) * 0.06); } }; c.plats.push(p); return p; },
    // a giant tree at x that comes down to the right: its top lands l px away, tip px above the ground there
    tree: (x, l, tip, seed, trig = 720) => { const y0 = G(x) - 4, y1 = G(x + l) - tip, p = { k: 'tree', x, l, x0: x - 6, x1: x + l, y0, y1, seed, trig, t: -1, i: c.plats.length, ramp: true, len: Math.hypot(l, y1 - y0), ang: Math.atan2(y1 - y0, l), at: X => (p.t < RAPT.treeT || X < p.x0 || X > p.x1 ? null : p.y0 + (p.y1 - p.y0) * (X - x) / l - 30 + 11 * clamp((X - x) / l, 0, 1)) }; c.plats.push(p); c.trees.push(p); return p; },
    // planks on two ropes. brk: three in seven are loose and fall soon after somebody stood on them
    bridge(x0, x1, brk) { const m = Math.round((x1 - x0) / 34), y0 = G(x0) + 2, y1 = G(x1) + 2, p = { k: 'bridge', x0: x0 - 10, x1: x1 + 10, X0: x0, X1: x1, m, brk, f: new Array(m).fill(0), sag: Math.min(70, (x1 - x0) * 0.07), i: c.plats.length, ramp: true, y: u => y0 + (y1 - y0) * u + Math.sin(clamp(u, 0, 1) * Math.PI) * p.sag, at: X => { if (X < p.x0 || X > p.x1) return null; const u = (X - x0) / (x1 - x0), j = clamp(Math.floor(u * m), 0, m - 1); return p.f[j] > 0.55 ? null : p.y(clamp(u, 0, 1)); } }; c.plats.push(p); return p; },
    herd: (x, m, end) => c.herds.push({ x, m, end, on: false }),
    fall: (...xs) => xs.forEach(x => c.falls.push({ x, t: -1 })), icicle: (...xs) => xs.forEach(x => c.ices.push({ x, t: -1 })),
    deco: (x, w, draw, layer = 0) => c.deco.push({ x0: x - w, x1: x + w, draw, layer }),
  };
  D.build(K); for (const k of ['gaps', 'bars', 'mud', 'plats', 'deco']) c[k].sort((a, b) => a.x0 - b.x0); for (const k of ['obs', 'eggs', 'ber', 'springs', 'vents', 'falls', 'ices']) c[k].sort((a, b) => a.x - b.x);
  // the land: the hills, with steep walls where the gaps are
  const F = [], deep = 420; for (let x = -900; x <= c.len + 1500; x += 60) if (!c.gaps.some(q => x > q.x0 - 34 && x < q.x1 + 34)) F.push([x, G(x)]); for (const q of c.gaps) { const a = G(q.x0), b = G(q.x1), d = q.kind === 'water' || q.kind === 'lake' ? 330 : deep; F.push([q.x0 - 26, G(q.x0 - 26)], [q.x0, a + 3], [q.x0 + 10, a + 40], [q.x0 + 26, a + d * 0.6], [q.x0 + 60, a + d], [q.x1 - 60, b + d], [q.x1 - 26, b + d * 0.6], [q.x1 - 10, b + 40], [q.x1, b + 3], [q.x1 + 26, G(q.x1 + 26)]); } F.sort((a, b) => a[0] - b[0]);
  c.land = DPEN.ground(Crag.make({ key: 'rapt' + n, floor: F, wob: 2.4, zoom: 1.1, seed: 20 + n, pal: () => D.land, grow: D.grow }), () => D.ground);
  c.g = x => { for (const q of c.gaps) if (x > q.x0 && x < q.x1) return Infinity; return c.land.y(x); };
  c.gapAt = x => c.gaps.find(q => x > q.x0 && x < q.x1) || null;
  return c;
}
RAPT.treeT = 1.62;
// where a brontosaur's back is: points from left to right
RAPT.back = b => { const k = b.s / 100, n = b.n, P = [[-238, -99], [-196, -104], [-150, -108], [-106, -110], [-66, -110], [-26, -110], [14, -111], [46, -109], [92, -114 + n * 0.3], [142, -120 + n * 0.7], [190, -122 + n], [224, -119 + n]].map(([x, y]) => [b.x + b.dir * x * k, b.y + y * k]); if (b.dir < 0) P.reverse(); return P; };

/* ---------- the five courses ---------- */
const RAPT_COURSES = [null,
  { name: 'Sunrise Valley', hint: 'Eggs hold a dash. Dive onto the downhills', scene: 'dinovalley', ground: 'valley', len: 10300,
    land: { col: '#8a6a4c', deep: '#241c30', stone: '#b89670', rim: '#fff0c0', top: '#86c04c', top2: '#3f7f3c', cover: 11 },
    look: { day: 1, dayCol: '#fffaf0', sun: [180, 120], sunCol: '#ffe6a8', rays: 0.16, haze: 0.05, hazeCol: '#dff0e0', shadowTint: '#24304a', lightTint: '#fff2d0', rim: 0.6, vignette: 0.28 },
    get grow() { return DPEN.GROW.valley; },
    hills: [0, 0, 0, 20, 70, 120, 90, 30, 0, 0, 0, 0, 0, 20, 90, 170, 200, 150, 70, 10, 0, 30, 100, 150, 100, 30, -10, 0, 60, 140, 190, 130, 50, 0, 0, 0, 0, 0, 0, 0, 0],
    build(K) {
      K.ber(560, 4, 44); K.log(900); K.egg(1010, 120); K.rock(1290); K.ber(1560, 6, 46, 34); K.compies(2130, 3); K.spring(2330); let p = K.road(2470, 3130, 190, 200, 'branch', { bend: 14 }); K.along(p, 9); K.eggOn(p, 0.5, 74); K.log(2620); K.bar(2850, 60, 0, 1); K.mudpit(2900, 3110);
      K.gap(3300, 4180, 'lake'); p = K.bronto(3742, RAPT.B + 208, 190, 1, '#5fa88a', '#cfe3b4'); K.along(p, 11); K.eggOn(p, 0.55, 84); K.log(4450); K.ber(4720, 5, 50, 40, 60); K.rock(4960); K.ber(5050, 8, 46, 26); K.log(5600); K.egg(5760, 110); K.bar(5960, 70); K.bar(6160, 70);
      K.compies(6430, 4); K.spring(6610); p = K.road(6720, 7230, 160, 150, 'branch', { bend: 10 }); K.along(p, 7); K.eggOn(p, 0.7, 74); K.rock(6900); K.bones(7120); K.log(6930, 1); K.gap(7450, 7640, 'water'); K.ber(7430, 5, 54, 60, 60, RAPT.B); K.log(7900); K.ber(8160, 5, 48); K.egg(8330, 60);
      K.bar(8560, 70); K.log(8800); K.rock(9000); K.ber(9180, 9, 44, 26); K.gap(9620, 9790, 'water'); K.ber(9900, 6, 44); } },
  { name: 'Falling Forest', hint: 'Timber! A crack means run, and then it is a road', scene: 'dinowood', ground: 'wood', len: 10500,
    land: { col: '#6a5238', deep: '#1c1a1c', stone: '#957a54', rim: '#f4f0b4', top: '#7cab48', top2: '#35693a', cover: 12 },
    look: { day: 0.98, dayCol: '#fbffe8', sun: [690, 130], sunCol: '#fff6c0', rays: 0.24, haze: 0.06, hazeCol: '#d8e8a4', shadowTint: '#16302c', lightTint: '#fffbd8', rim: 0.7, vignette: 0.34 },
    get grow() { return DPEN.GROW.wood; },
    hills: [0, 0, 0, 0, 30, 80, 60, 0, 0, 40, 60, 20, 0, 0, 60, 150, 190, 130, 50, 0, 0, 0, 40, 110, 80, 10, 0, 0, 70, 160, 220, 160, 70, 0, 0, 0, 0, 0, 0, 0, 0],
    build(K) {
      K.ber(520, 4, 44); K.log(860); K.tree(1180, 560, 150, 3); let p = K.road(1700, 2190, 160, 170, 'branch'); K.along(p, 7); K.eggOn(p, 0.55, 74); K.stump(1600); K.bar(1880); K.stump(2070, 1); K.mudpit(1990, 2150); K.compies(2420, 3); K.gap(2700, 3130, 'mist'); K.tree(2600, 640, 34, 5, 760); K.egg(2930, 90); K.log(3400); K.spring(3620);
      p = K.road(3750, 4300, 180, 130, 'branch', { bend: 12 }); K.along(p, 7); K.eggOn(p, 0.5, 74); K.bar(3880); K.stump(4060); K.bar(4130, 60, 0, 1); K.ber(4500, 6, 48); K.tree(4860, 600, 190, 7); p = K.road(5400, 5960, 170, 120, 'branch'); K.along(p, 7); K.eggOn(p, 0.4, 74); K.rock(5190); K.bar(5450); K.log(5700); K.stump(5790, 1);
      K.compies(6230, 4); K.gap(6480, 6700, 'mist'); K.ber(6460, 5, 60, 64, 60); K.bar(6990, 70); K.log(7180); K.egg(7330, 110); K.tree(7560, 700, 40, 9, 760); K.gap(7680, 8080, 'mist'); K.ber(8380, 5, 44); K.spring(8620); p = K.road(8740, 9260, 150, 170, 'branch', { bend: 10 }); K.along(p, 7); K.eggOn(p, 0.5, 74); K.stump(8900); K.bar(9100, 80, 0, 1);
      K.log(9500); K.tree(9640, 520, 70, 11); K.ber(9860, 8, 46); } },
  { name: 'Canyon Stampede', hint: 'Jump on their backs and ride! A long leap waits at the end', scene: 'dinocanyon', ground: 'canyon', len: 10800,
    land: { col: '#a85a3c', deep: '#30151f', stone: '#d08a5c', rim: '#ffe0a8', top: '#e6ac66', top2: '#a85c38', cover: 9 },
    look: { day: 1, dayCol: '#fff4e4', sun: [640, 150], sunCol: '#ffd9a0', rays: 0.14, haze: 0.04, hazeCol: '#f0b888', shadowTint: '#3a2030', lightTint: '#ffe6c0', rim: 0.6, vignette: 0.3 },
    get grow() { return DPEN.GROW.canyon; },
    hills: [0, 0, 0, 40, 110, 80, 20, 0, 0, 0, 40, 90, 60, 10, 0, 0, 0, 60, 150, 210, 140, 60, 20, 0, 0, 50, 90, 50, 0, 0, 60, 150, 210, 210, 120, 40, 0, 0, 0, 0, 0, 0],
    build(K) {
      K.ber(520, 4, 44); K.rock(880); K.bones(1200); K.herd(1300, 6, 4050); K.ber(1500, 6, 48, 110); K.log(1800); K.bar(2060, 80, 1, 0, 128); K.egg(2250, 150); K.compies(2500, 4); K.ber(2700, 8, 60, 116); K.rock(3000); K.bar(3260, 80, 1, 0, 128); K.bones(3560); K.egg(3780, 150); K.log(3960);
      K.gap(4300, 4880, 'mist'); K.bridge(4300, 4880, true); K.ber(4360, 8, 62, 24); K.vent(5150, 'steam', 0, 2); const p = K.road(5290, 5860, 155, 165, 'ledge'); K.along(p, 8); K.eggOn(p, 0.6, 74); K.rock(5380); K.log(5640); K.rock(5700, 1); K.bar(5990, 80, 1); K.bones(6200); K.ber(6290, 5, 50, 34);
      K.herd(6500, 5, 8300); K.egg(6820, 150); K.log(6900); K.bar(7160, 90, 1, 0, 128); K.rock(7440); K.ber(7560, 6, 60, 116); K.compies(7800, 4); K.log(8150); K.vent(8480, 'steam', 1, 2); K.egg(8620, 200); K.ber(8640, 5, 50, 50); K.rock(8860); K.ber(9060, 6, 48, 30);
      K.road(9700, 9880, 6, 96, 'kick', { ramp: true, bend: -8 }); K.gap(9880, 10440, 'mist'); for (let i = 0; i < 8; i++) { const u = 0.14 + i * 0.11; K.ber(9880 + 520 * u, 1, 0, 40, 0, 594 - 790 * u + 925 * u * u); } } },
  { name: 'Mammoth Pass', hint: 'Slide with down. Snowballs roll up from behind', scene: 'dinofrost', ground: 'frost', len: 10900,
    land: { col: '#7a98b4', deep: '#142238', stone: '#b8d0e2', rim: '#ffffff', top: '#ffffff', top2: '#a8cce4', cover: 14 },
    look: { day: 0.98, dayCol: '#f2f8ff', sun: [250, 330], sunCol: '#ffe8cc', rays: 0.08, haze: 0.04, hazeCol: '#c8dcec', shadowTint: '#12244a', lightTint: '#ffffff', rim: 0.75, vignette: 0.32 },
    get grow() { return DPEN.GROW.frost; },
    hills: [0, 0, 0, 60, 150, 230, 260, 220, 120, 30, 0, 0, 0, 50, 140, 240, 320, 340, 280, 180, 80, 10, 0, 0, 40, 110, 80, 20, 0, 60, 170, 280, 360, 380, 310, 200, 90, 0, 0, 0, 0, 0],
    build(K) {
      K.c.ice = x => x > 1700 && x < 3000 || x > 5000 && x < 6500 || x > 9700 && x < 11100; K.c.snow = [[1500, 3300], [4900, 6700], [9500, 10800]];
      K.ber(560, 4, 44); K.rock(860); K.ice(1180); K.egg(1330, 70); K.ber(1960, 9, 60, 26); K.ice(2420); K.egg(2700, 60); K.mammoth(3080, '#8a5a3c', 1.05); let p = K.road(3330, 3860, 210, 200, 'floe', { bend: 10 }); K.along(p, 8); K.eggOn(p, 0.5, 74); K.icicle(3470, 3730); K.rock(3560); K.ice(3700, 1); K.bar(3960, 70, 2);
      K.compies(4180, 4); K.log(4420); K.ber(4560, 6, 50); K.ice(4800); K.ber(5180, 10, 62, 26); K.egg(5760, 100); K.ice(5560); K.ice(6080); K.gap(6560, 6960, 'cold'); K.bridge(6560, 6960, true).ice = true; K.ber(6620, 6, 56, 26); K.mammoth(7260, '#6f4a3a', 1.1); K.icicle(7600, 7860); K.ice(7910, 1); p = K.road(7520, 8020, 150, 190, 'floe', { bend: 12 }); K.along(p, 7); K.eggOn(p, 0.5, 74); K.rock(7680); K.bar(8130, 80, 2);
      K.log(8360); K.compies(8560, 3); K.egg(8740, 110); K.rock(8960); K.bar(9330, 80, 2); K.ber(9860, 13, 60, 26); K.ice(10180); K.egg(10420, 60); K.ice(10560); } },
  { name: 'Night of the Rex', hint: 'She is awake, and hungry. Run!', scene: 'dinoember', ground: 'ember', len: 11200,
    land: { col: '#4c2a38', deep: '#120812', stone: '#7a4048', rim: '#ff9a50', top: '#7a3a3c', top2: '#3a1a28', cover: 7 },
    look: { day: 0.9, dayCol: '#ffe8e0', sun: [560, 120], sunCol: '#ff8a4a', rays: 0.06, haze: 0.03, hazeCol: '#c2452a', shadowTint: '#160a24', lightTint: '#ffd8a8', rim: 0.9, bloom: 0.4, vignette: 0.42 },
    get grow() { return DPEN.GROW.ember; },
    hills: [0, 0, 0, 20, 90, 140, 90, 20, 0, 0, 0, 60, 120, 160, 100, 20, 0, 0, 80, 180, 250, 190, 90, 10, 0, 0, 60, 120, 60, 0, 30, 120, 200, 220, 130, 40, 0, 0, 0, 0, 0, 0, 0],
    rex: true, build(K) {
      K.ber(520, 5, 44); K.log(980); K.egg(1100, 110); K.fall(1500, 1860); K.rock(1980); K.bar(2220, 70, 3); K.gap(2480, 2690, 'lava'); K.ber(2460, 5, 56, 60, 60); K.vent(2960, 'fire', 0, 2.2); K.egg(3060, 60); K.fall(3300, 3560); K.log(3480); K.bones(3860); K.ber(3960, 7, 48, 26); K.gap(4420, 4960, 'lava'); K.road(4480, 4640, 20, 16, 'slab'); K.road(4730, 4890, 24, 20, 'slab'); K.egg(4800, 90);
      K.compies(5230, 5); K.fall(5480, 5840, 6060); K.bar(5700, 70, 3); K.rock(6140); K.egg(6280, 90); K.ber(6320, 7, 46, 26); K.vent(6900, 'fire', 0.6, 2.2); K.vent(7130, 'fire', 1.7, 2.2); K.spring(7300); const p = K.road(7420, 7980, 170, 170, 'ledge2', { bend: 8 }); K.along(p, 8); K.eggOn(p, 0.5, 74); K.gap(7500, 7700, 'lava'); K.log(7850); K.rock(7800, 1);
      K.fall(8250, 8520, 8760); K.bones(8640); K.log(8960); K.egg(9100, 120); K.bar(9330, 70, 3); K.ber(9560, 9, 46, 24); K.vent(10160, 'fire', 0, 2); K.gap(10420, 11000, 'lava'); K.bridge(10420, 11000, true); K.ber(10480, 8, 62, 26); } },
];

/* ---------- the level ---------- */
(() => {
  const LV = LEVELS.find(l => l.name === 'Raptor Race'); for (const k of ['legend', 'switches', 'signs', 'map', 'tip', 'medals', 'ownHUD']) delete LV[k];
  Object.assign(LV, Land.make(450, 60, m => { m.put(8, 28, '1'); m.put(9, 28, '2'); }), {
    drawn: true, big: true, ownStep: true, noFalls: true, match: { bestOf: 5 }, act: { label: 'dash' }, scenes: ['dinovalley', 'dinowood', 'dinocanyon', 'dinofrost', 'dinoember'],
    cam: { zoom: 1.3, min: 0.62, look: 170, pad: [210, 165], y: 0.58, leash: false },
    theme: { scene: 'dinovalley', terrain: { base: 'forest' }, skyTop: '#2f8fd0', skyBot: '#fdf1cc', look: { day: 1, sun: [180, 120], sunCol: '#ffe6a8', rays: 0.16, haze: 0.05, rim: 0.6, vignette: 0.28, bloom: 0.34, sat: 1.1 } },
    legend: { pip: '<kbd>W</kbd> jump, hold to glide <kbd>S</kbd> duck, slide, dive <kbd>A</kbd><kbd>D</kbd> slower, faster <kbd>F</kbd> dash', bo: '<kbd>↑</kbd> jump, hold to glide <kbd>↓</kbd> duck, slide, dive <kbd>←</kbd><kbd>→</kbd> slower, faster <kbd>/</kbd> dash', pad: 'stick ◀ ▶ slower, faster, ▼ duck, slide, dive, <span data-glyph="a"></span> jump, hold to glide,' },
    tip: 'Golden eggs hold a dash. Dive onto a downhill for a burst of speed.',
  });
})();

/* ---------- the race ---------- */
MODES.raptor = {
  softOf(q, u) { DPEN.puffOf(q, u); },
  setup(st) { Object.assign(st, { stat: { hops: [0, 0], eggs: [0, 0], swoops: [0, 0], trips: [0, 0], frogs: [0, 0], best: [null, null], closest: null }, c: null, R: [], t: 0, rex: null, balls: [], herd: [] }); },
  rider: (i, x, y) => ({ id: i, x, y, px: x, v: 0, vy: 0, base: 120, burst: 0, hill: 0, a: 0, on: null, low: false, diving: false, dash: 0, eggs: 1, stun: 0, inv: 0, coy: 0, buf: 0, held: false, glide: 0, cut: false, save: null, sq: 0, run: i * 2, fin: null, tow: 0, streak: 0, streakT: 0, jaw: 0, air: 0, act0: true, jmp0: true, spin: 0, cheer: 0, swoop: 0 }),
  resetRound(n, info) {
    const st = G.mst, k = info.suddenDeath ? 5 : (this.testCourse || Math.min(5, n)); st.k = k; st.c = st.next && st.next.n === k ? st.next : raptCourse(k); st.next = null; st.sd = info.suddenDeath; const c = st.c, from = st.sd ? 7950 : RAPT.x0;
    st.R = [0, 1].map(i => { const x = from + (i ? -26 : 26) * (n % 2 ? 1 : -1), r = this.rider(i, x, c.land.y(x)); r.on = 'g'; return r; });
    Object.assign(st, { t: 0, t0: 0, balls: [], herd: [], over: false, cele: 0, wait: null, from, rex: c.D.rex ? { x: from - 760, y: 0, run: 0, jaw: 0, cd: 0, roar: 0 } : null, ballT: 0.4 }); G.slow = 1;
    C.scene = c.D.scene; Lumen.look({ mist: 0, ...c.D.look }); this.put(st); Cam.reset();
  },
  roundLines() { const st = G.mst; return st.c ? st.sd ? ['Photo Finish', 'One last stretch decides it'] : [st.c.name, st.c.hint] : null; },
  put(st) { st.R.forEach((r, i) => Object.assign(G.players[i], { x: r.x - PW / 2, y: r.y - 62, vx: r.v, vy: r.vy, grounded: true, alive: true, face: 1, stun: 0 })); },
  go() { const st = G.mst; st.t0 = st.t; Sfx.play('rpGo'); st.R.forEach(r => { r.burst = 60; FX.dust(r.x - 20, r.y, -1, 9); }); if (st.rex) { Sfx.play('rpRoar'); fxShake(0.3); st.rex.roar = 1; } },
  word(r, s, col, size = 20) { if (G.match && G.match.goT > 0) return; if (r.w && r.w.life > 0.1) r.w.life = 0.1; const V = Cam.view(), h = 10 + s.length * size * 0.3, x = clamp(r.x + 24, V.x + h + r.v * 0.24, V.x + V.w - h), o = G.mst.R.find(q => q !== r && q.w && q.w.life > 0.1 && Math.abs(q.w.x - x) < h + q.w.str.length * q.w.size * 0.3 && Math.abs(q.w.y - r.y + 112) < 28); /* (side by side: one word over the other, never in it) */ r.w = fxAdd({ kind: 'word', str: s, x, y: o ? o.w.y - 28 : r.y - 112, vx: r.v * 0.72, vy: -40, life: 0.8, col, size, grav: 30, drag: 1 }); },
  step(dt) { this.tick(G.mst, dt, true); },
  tick(st, dt, live) {
    const c = st.c, R = st.R; st.t += dt; this.events(st, dt, live);
    for (const r of G.tickN & 1 ? [R[1], R[0]] : R) {
      const i = G.players[r.id].input, p = G.players[r.id], on = live && r.fin === null, inp = on ? { x: (i.right ? 1 : 0) - (i.left ? 1 : 0), down: !!i.down, jump: !!(i.up || i.jump), act: !!p.pendingAct } : { x: 0, down: false, jump: false, act: false }; p.pendingAct = p.pendingJump = false; this.run(st, r, inp, dt, live);
    }
    this.pair(st, dt, live); this.finish(st, dt, live); this.put(st);
    // on the last night she has to be in the picture
    const l = R[0].x < R[1].x ? R[0] : R[1], x = st.rex; Cam.lead = x && live && l.fin === null ? { x: clamp(x.x - 30, l.x - 330, l.x), y: l.y - 90 } : null;
  },

  /* ---------- running ---------- */
  // the roads a rider can stand on at x: [surface, y]
  roads(st, x) { const L = [], c = st.c, g = c.g(x); if (g < 1e8) L.push(['g', g]); for (const p of c.plats) { if (p.x0 > x + 5) break; if (p.x1 < x) continue; const y = p.at(x); if (y !== null) L.push([p, y]); } for (const t of st.herd) { const y = this.back1(st, t, x); if (y !== null) L.push([t, y]); } return L; },
  back1(st, t, x) { const u = (x - t.x) / RAPT.trike; return u < -46 || u > 34 ? null : t.y - RAPT.trike * (46 - Math.max(0, -u - 20) * 0.5); },
  yOf(st, s, x) { if (s === 'g') { const y = st.c.g(x); return y < 1e8 ? y : null; } if (s.k === 'trike') return this.back1(st, s, x); return s.at(x); },
  jump(st, r, v, held) { r.vy = -v; r.on = null; r.coy = 0; r.buf = 0; r.glide = RAPT.glideT; r.cut = !held; r.air = 0; r.sq = -0.22; },
  trip(st, r, word, up = 250) {
    if (r.inv > 0 || r.save || r.fin !== null) return false; r.stun = RAPT.stun; r.inv = RAPT.inv; r.burst = 0; r.hill = 0; r.base = 120; r.dash = 0; r.vy = -up; r.on = null; r.streak = 0; r.glide = 0; r.cut = false; st.stat.trips[r.id]++;
    this.word(r, word, '#ffffff', 22); Sfx.play('rpOof', r.id); FX.hit(r.x + 26, r.y - 30, { k: 0.4, dir: 0 }); FX.dust(r.x, r.y, 1, 6); rumble(r.id, 0.4, 0.6, 140); return true;
  },
  smash(st, r, o) { o.dead = st.t + 0.001; const [x, y] = [o.x === undefined ? (o.x0 + o.x1) / 2 : o.x, r.y - 26]; const col = { log: ['#a8713f', '#d9a86a', '#5f9a4a'], stump: ['#8a5a3a', '#d9b080', '#5f9a4a'], rock: ['#9a9488', '#c9c0ae', '#6f6a62'], bones: ['#fff4d8', '#d8c49a', '#ffffff'], ice: ['#dff6ff', '#8fd8f4', '#ffffff'], compy: ['#8fd07a', '#ffe27a', '#ffffff'] }[o.k] || ['#fff', '#dfe8ff', '#ffd76a']; FX.shards(x, y, 18, col, 420); FX.ring(x, y, 60, '#fff3c0', 5, 0.25); Sfx.play('rpSmash', r.id); Cam.kick(7, 2); r.burst = Math.min(RAPT.burstMax, r.burst + 26); this.word(r, o.k === 'compy' ? 'Peep!' : 'Smash!', '#ffd76a', 20); },
  run(st, r, i, dt, live) {
    const E = RAPT, c = st.c, o = st.R[1 - r.id], up = i.jump && !r.jmp0; r.jmp0 = i.jump; r.px = r.x; for (const k of ['inv', 'coy', 'buf', 'dash', 'cheer', 'streakT', 'swoop']) r[k] = Math.max(0, r[k] - dt); r.jaw = approach(r.jaw, 0, dt * 2.4); r.sq = approach(r.sq, 0, dt * 1.6); if (r.streakT <= 0) r.streak = 0;
    if (r.stun > 0) { r.stun -= dt; r.spin += dt * 11; if (r.stun <= 0) r.spin = 0; } if (r.save) { this.carry(st, r, dt); return; }
    const free = r.stun <= 0; if (up) r.buf = E.buffer; r.held = i.jump;
    if (i.act && free && live) { if (r.eggs > 0 && r.dash <= 0) { r.eggs--; r.dash = E.dashT; r.inv = Math.max(r.inv, 0.1); r.jaw = 1; Sfx.play('rpDash', r.id); this.word(r, 'RAAH!', '#ffe08a', 23); FX.ring(r.x - 10, r.y - 40, 60, r.id ? '#9cc4ff' : '#ffb36a', 6, 0.26); if (!r.on) r.vy = Math.min(r.vy, 40); Cam.kick(-6, 0); rumble(r.id, 0.3, 0.5, 130); st.stat.eggs[r.id]++; } else if (r.eggs <= 0) Sfx.play('rpNope', r.id); }
    // on the ground: the slope under the feet, sliding, running
    const g = r.on, icy = g === 'g' && c.ice && c.ice(r.x) || g && g.ice; let a = 0; if (g) { const y0 = this.yOf(st, g, r.x - 9), y1 = this.yOf(st, g, r.x + 9); if (y0 !== null && y1 !== null) a = Math.atan2(y1 - y0, 18); } r.a += (((g ? a : clamp(r.vy / 1300, -0.4, 0.45)) - r.a)) * Math.min(1, dt * (g ? 16 : 6));
    r.low = !!(g && free && i.down); r.diving = !g && free && i.down;
    let want = r.fin !== null ? 0 : i.x > 0 ? E.fast : i.x < 0 ? E.slow : E.cruise; if (r.low && a < 0.1 && !icy) want = Math.min(want, 262); if (!free) want = 130; if (!live && r.fin === null) want = 200;
    r.base += clamp(want - r.base, -E.dec * dt, E.acc * dt); r.burst *= Math.exp(-(r.on || r.on === 'g' ? 0.95 : 0.5) * dt); if (r.burst < 1) r.burst = 0; if (g) { const h = (a > 0 ? a * 250 * (r.low ? 1.75 : 1) * (icy ? 1.25 : 1) : a * 190); r.hill += (h - r.hill) * Math.min(1, dt * (a > 0 ? 2.6 : 3.4)); }
    const gap = o.x - r.x; let v = r.base + r.burst + r.hill + (r.dash > 0 ? E.dash * Math.min(1, r.dash * 5) : 0) + (live && r.fin === null ? clamp((gap - 380) * 0.1, 0, 58) : 0); const mud = g === 'g' && r.dash <= 0 && c.mud.some(m => r.x > m.x0 && r.x < m.x1); if (mud) { v *= 0.56; if (Math.random() < dt * 26) fxAdd({ kind: 'drop', x: r.x - 10, y: r.y, vx: -60, vy: -90 - Math.random() * 90, life: 0.4, col: '#7a5a3a', size: 3, grav: 600 }); } r.mud = mud;
    if (g && g.k === 'trike') v = Math.max(v, g.v + (r.base - E.cruise) * 0.55 + r.burst * 0.4 + (r.dash > 0 ? E.dash : 0));
    if (r.fin !== null) { const tx = c.len + 300 - r.id * 96; r.x += (tx - r.x) * Math.min(1, dt * 2.2); v = (tx - r.x) * 2.2; } else r.x += v * dt; r.v = v; r.run += Math.max(0.5, v) * dt / (30 + clamp(v - 380, 0, 300) * 0.05);
    // jumping
    if (r.buf > 0 && free && (r.on || r.coy > 0) && r.fin === null) { const t = r.on && r.on.k === 'trike' ? r.on : null, lift = clamp(-Math.sin(a) * v * 0.35, 0, 120); this.jump(st, r, E.jump + lift, i.jump); if (t) { r.burst = clamp(t.v - r.base + 30, r.burst, E.burstMax); } Sfx.play('rpHop', r.id); FX.dust(r.x - 8, r.y, -1, 4); }
    if (r.on) {
      const y = this.yOf(st, r.on, r.x);
      if (y === null) { const kick = r.on.k === 'kick'; r.vy = kick ? -790 : clamp(Math.tan(a) * v, -330, 160); if (kick) { r.burst = Math.max(r.burst, 190); this.word(r, 'WHEEE!', '#ffe08a', 26); Sfx.play('rpLeap', r.id); FX.flash(r.x, r.y - 20, 60, '#fff2c0', 0.12); if (live && !G.manual && !reduceMotion && Math.abs(gap) < 500) G.slow = 0.55; } r.on = null; r.coy = kick ? 0 : E.coyote; r.glide = E.glideT; r.cut = true; r.air = 0; }
      else { r.y = y; for (const p of c.plats) if (p !== r.on && p.ramp && p.x0 >= r.px - 1 && p.x0 < r.x && !i.down) { const q = p.at(r.x); if (q !== null && Math.abs(q - y) < 44) { r.on = p; r.y = q; } } if (r.on !== 'g') { const gy = c.g(r.x); if (gy < r.y - 2) { r.on = 'g'; r.y = gy; } if (r.on.f && r.on.brk) { const j = clamp(Math.floor((r.x - r.on.X0) / (r.on.X1 - r.on.X0) * r.on.m), 0, r.on.m - 1); if (!r.on.f[j] && j % 7 > 3) { r.on.f[j] = 0.001; Sfx.play('rpPlank', j); } } } }
    } else {
      r.air += dt; if (!r.held && r.vy < -200 && !r.cut) { r.vy *= E.cut; r.cut = true; } const fl = r.held && free && r.vy > 0 && r.glide > 0 && !r.diving; r.fly = fl; if (fl) { if (r.glide === E.glideT) Sfx.play('rpFlap', r.id); r.glide -= dt; }
      r.vy += (E.g + (r.diving ? E.dive : 0)) * dt; r.vy = Math.min(r.vy, fl ? E.glide : r.diving ? 1050 : 820); const y0 = r.y, y1 = r.y + r.vy * dt; let best = null; if (r.vy > -30) for (const [s, y] of this.roads(st, r.x)) { const was = this.yOf(st, s, r.px), from2 = was === null ? y : was; if (y0 <= from2 + 9 && y1 >= y - 1 && (!best || y < best[1])) best = [s, y]; }
      r.y = y1;
      if (best) this.land(st, r, best[0], best[1], live);
      else { const wall = c.g(r.x), q = c.gapAt(r.px); if (q && wall < 1e8 && r.y > wall + 6) { if (r.y < wall + 58) { r.y = wall; r.on = 'g'; r.vy = 0; r.base = 130; r.burst = 0; r.sq = 0.3; this.word(r, 'Phew!', '#ffffff', 18); Sfx.play('rpLand', r.id); } else r.x = q.x1 - 4; } else if (!q && wall < 1e8 && r.y > wall + 20) { r.y = wall; r.on = 'g'; r.vy = 0; } if (c.gapAt(r.x) && r.y > E.B + 330) this.fallen(st, r); else if (c.gapAt(r.x) && (c.gapAt(r.x).kind === 'lava' || c.gapAt(r.x).kind === 'water') && r.y > E.B + (c.gapAt(r.x).kind === 'water' ? 100 : 130)) this.fallen(st, r); else if (c.gapAt(r.x) && r.y > E.B + 230) this.fallen(st, r); }
    }
    if (r.fin === null && live && !r.save) { this.meet(st, r, dt); this.pick(st, r); }
    this.trail(st, r, dt, a, icy);
  },
  trail(st, r, dt, a, icy) {
    const k = r.dash > 0 ? 60 : r.on && (r.v > 440 || r.low && r.v > 280) ? 26 : r.on && r.v > 250 ? 7 : 0; if (Math.random() < dt * k) { const snow = st.k === 4, fire = st.k === 5; if (r.dash > 0) fxAdd({ kind: 'spark', x: r.x - 30, y: r.y - 20 - Math.random() * 44, vx: -60, vy: (Math.random() - 0.5) * 60, life: 0.4, col: r.id ? '#9cc4ff' : '#ffc06a', size: 3.4, grav: 0 }); else fxAdd({ kind: 'soft', x: r.x - 16, y: r.y - 3, vx: r.v * 0.25 - 40, vy: -30 - Math.random() * 50, life: 0.45, col: snow ? 'rgba(255,255,255,0.8)' : fire ? 'rgba(150,90,90,0.6)' : 'rgba(222,196,150,0.6)', size: r.low ? 8 : 5, grow: 10, grav: 60 }); }
  },
  land(st, r, s, y, live) {
    const v = r.vy; r.y = y; r.on = s; r.vy = 0; r.fly = false; const y0 = this.yOf(st, s, r.x - 9), y1 = this.yOf(st, s, r.x + 9), a = y0 !== null && y1 !== null ? Math.atan2(y1 - y0, 18) : 0; r.sq = clamp(v / 2600, 0.05, 0.34); if (v > 200) { FX.dust(r.x, y, 1, 3); FX.dust(r.x, y, -1, 3); Sfx.play('rpLand', r.id); }
    if (r.fin !== null || !live) return; if (a > 0.13 && r.diving && v > 420) { r.burst = Math.min(RAPT.burstMax, r.burst + 60 + a * 150); r.swoop = 0.5; st.stat.swoops[r.id]++; this.word(r, 'Swoop!', '#c8f7a0', 21); Sfx.play('rpSwoop', r.id); FX.sparks(r.x, y - 4, 10, '#eaffc0', 0, 0.8, 260); } else if (a > 0.13 && v > 420) r.burst = Math.min(RAPT.burstMax, r.burst + 26); else if (r.diving && v > 640) { r.base *= 0.86; Cam.kick(0, 4); FX.dust(r.x, y, 1, 6); }
    if (s.k === 'trike' && !s.said) { s.said = true; this.word(r, 'Ride!', '#ffe08a', 22); Sfx.play('rpMoo'); }
  },
  fallen(st, r) { const c = st.c, q = c.gapAt(r.x); if (r.save) return; const hot = q && q.kind === 'lava'; r.save = { t: 0, x0: r.x, y0: r.y, x1: (q ? q.x1 : r.x) + 100 }; r.streak = 0; st.stat.trips[r.id]++; r.stun = 0; r.spin = 0; r.dash = 0; r.burst = 0; r.hill = 0; r.on = null; if (hot) { this.word(r, 'HOT! HOT!', '#ffd76a', 24); Sfx.play('rpHot', r.id); FX.sparks(r.x, r.y - 10, 18, '#ffb04a', -1.57, 1, 320); } else if (q && (q.kind === 'water' || q.kind === 'lake' || q.kind === 'cold')) { this.word(r, 'Splash!', '#dff4ff', 22); Sfx.play('rpSplash'); FX.splash(r.x, RAPT.B + 86, 1.6); } else { this.word(r, 'Whoops!', '#ffffff', 22); Sfx.play('rpWhoops', r.id); } rumble(r.id, 0.5, 0.5, 160); },
  // Terry comes down, takes the raptor by the saddle and sets it down on the far side
  carry(st, r, dt) { const s = r.save, c = st.c, D = RAPT.save; s.t += dt; const u = clamp((s.t - 0.22) / (D - 0.22), 0, 1), e = u * u * (3 - 2 * u), y1 = c.land.y(s.x1); r.x = s.x0 + (s.x1 - s.x0) * e; r.y = s.y0 + (y1 - 34 - s.y0) * e - Math.sin(u * 3.1416) * 90; r.v = 0; r.vy = 0; r.a *= 0.9; r.run += dt * 9; if (s.t >= D) { r.save = null; r.vy = 0; r.on = null; r.base = 210; r.inv = 0.9; r.y = Math.min(r.y, y1 - 2); } },
  // everything in the way
  meet(st, r, dt) {
    const c = st.c, E = RAPT, dashing = r.dash > 0, top = r.y - (r.low ? E.low : E.tall);
    for (const o of c.obs) { if (o.x > r.x + 90) break; if (o.x < r.x - 90 || o.dead) continue; const gy = o.gy === undefined ? (o.gy = this.under(st, o)) : o.gy; if (o.k === 'compy') continue; const dx = Math.abs(o.x - r.x - 8); if (dx < o.w / 2 + 14 && r.y > gy - o.h + 9 && top < gy) { if (dashing) this.smash(st, r, o); else if (this.trip(st, r, { log: 'Oof! Log!', rock: 'Bonk!', bones: 'Clatter!', stump: 'Oof!', ice: 'Crack!' }[o.k])) o.hit = st.t; } else if (o.x < r.x - o.w / 2 - 14 && o.x > r.px - o.w / 2 - 14 && !r.on && r.y < gy - o.h + 9) { st.stat.hops[r.id]++; if (r.y > gy - o.h - 26) { r.burst = Math.min(E.burstMax, r.burst + 24); FX.sparks(r.x - 6, r.y, 5, '#fff3b4', Math.PI, 0.6, 180); Sfx.play('rpNear', r.id); } } }
    for (const o of c.obs) { if (o.k !== 'compy' || o.dead) continue; if (Math.abs(o.x - r.x - 8) < 24 && r.y > o.y - o.h + 6 && r.y < o.y + 30) { if (dashing) this.smash(st, r, o); else if (r.inv <= 0) { r.inv = 0.5; r.base *= 0.62; r.burst *= 0.5; o.dead = st.t + 0.001; this.word(r, 'Peep!', '#ffffff', 18); Sfx.play('rpPeep', r.id); FX.shards(o.x, o.y - 16, 6, ['#8fd07a', '#ffe27a'], 260); } } }
    for (const b of c.bars) { if (b.x0 > r.x + 60) break; if (b.x1 < r.x - 60 || b.dead) continue; const gy = b.gy === undefined ? (b.gy = this.under(st, { x: (b.x0 + b.x1) / 2, up: b.up })) : b.gy, y1 = gy - b.h; if (r.x + 20 > b.x0 && r.x - 12 < b.x1 && top < y1 && r.y > y1 - 120 && r.y < gy + 40) { if (dashing) { b.dead = st.t + 0.001; this.smash(st, r, { k: 'log', x: (b.x0 + b.x1) / 2 }); } else this.trip(st, r, 'Bonk! Duck!', 60); } }
    for (const s of c.springs) if (Math.abs(s.x - r.x) < 30 && r.vy >= 0 && r.y > c.land.y(s.x) - 34 && r.y < c.land.y(s.x) + 8 && !r.low) { s.t = 0; this.jump(st, r, s.v, true); r.cut = true; r.sq = -0.34; this.word(r, 'Boing!', '#ffe08a', 22); Sfx.play('rpBoing', r.id); }
    for (const p of c.plats) if (p.k === 'mammoth' && r.on === 'g' && p.toss > 1.2 && Math.abs(r.x - p.x + 150 * p.s) < 24 && !r.low) { p.toss = 0; this.jump(st, r, 860, true); r.cut = true; r.burst = Math.min(E.burstMax, r.burst + 60); this.word(r, 'Upsy-daisy!', '#dff4ff', 22); Sfx.play('rpTrunk'); }
    for (const w of c.vents) if (w.on > 0 && Math.abs(w.x - r.x) < 30 && r.y > c.land.y(w.x) - (w.kind === 'fire' ? 150 : 40) && r.y < c.land.y(w.x) + 10) { if (w.kind === 'fire') { if (!dashing) this.trip(st, r, 'Hot!', 420); } else if (r.vy > -300) { this.jump(st, r, 960, true); r.cut = true; r.burst = Math.min(E.burstMax, r.burst + 50); this.word(r, 'Whoosh!', '#eafcff', 24); Sfx.play('rpWhoosh', r.id); } }
    for (const b of st.balls) if (!b.off && Math.hypot(b.x - r.x, b.y - b.r - r.y + (r.low ? 18 : 34)) < b.r + (r.low ? 14 : 24)) { if (dashing) { b.off = true; FX.shards(b.x, b.y - b.r, 20, ['#ffffff', '#cfe8f6'], 380); Sfx.play('rpSnow'); this.word(r, 'Smash!', '#ffffff', 20); } else if (this.trip(st, r, 'Snowball!', 300)) { b.off = true; FX.shards(b.x, b.y - b.r, 20, ['#ffffff', '#cfe8f6'], 380); Sfx.play('rpSnow'); } }
  },
  // the ground something stands on: the road above when it was put up there
  under(st, o) { if (o.up) for (const p of st.c.plats) if (o.x > p.x0 && o.x < p.x1) { const y = p.at(o.x); if (y !== null) return y; } return st.c.land.y(o.x); },
  pick(st, r) {
    const c = st.c, i = r.id, my = r.y - (r.low ? 26 : 44);
    for (const e of c.eggs) { if (e.x > r.x + 60) break; if (e.got[i] || e.x < r.x - 60) continue; if (Math.abs(e.x - r.x) < 34 && Math.abs(e.y - my) < 50) { e.got[i] = 1; if (r.eggs < RAPT.dashMax) r.eggs++; r.burst = Math.min(RAPT.burstMax, r.burst + 20); r.cheer = 0.4; this.word(r, r.eggs >= RAPT.dashMax ? 'Full!' : 'Dash egg!', '#ffe08a', 18); Sfx.play('rpEgg', i); FX.sparks(e.x, e.y, 14, '#ffe08a', null, 1, 220); FX.ring(e.x, e.y, 34, '#fff2c0', 4, 0.3); } }
    for (const b of c.ber) { if (b.x > r.x + 50) break; if (b.got[i] || b.x < r.x - 50) continue; if (Math.abs(b.x - r.x) < 26 && Math.abs(b.y - my) < 46) { b.got[i] = 1; r.burst = Math.min(RAPT.burstMax, r.burst + 11); r.streak++; r.streakT = 0.7; Sfx.play('rpBerry', Math.min(9, r.streak)); FX.sparks(b.x, b.y, 4, i ? '#a6cbff' : '#ffbe8a', null, 1, 130); } }
  },

  /* ---------- what the land does ---------- */
  events(st, dt, live) {
    const c = st.c, R = st.R, lead = Math.max(R[0].x, R[1].x), last = Math.min(R[0].x, R[1].x), t = st.t;
    for (const s of c.springs) s.t += dt; for (const p of c.plats) { if (p.k === 'mammoth') p.toss += dt; else if (p.k === 'bronto') { const here = R.some(r => r.on === p); p.n += (Math.sin(t * 1.05 + p.a) * 15 - 4 - p.n) * Math.min(1, dt * 3); if (here && !p.said) { p.said = true; Sfx.play('rpMoo'); } } else if (p.f) for (let j = 0; j < p.m; j++) if (p.f[j]) p.f[j] += dt; }
    for (const o of c.obs) if (o.k === 'compy') { if (o.y === undefined) { o.y = c.land.y(o.x); o.v = 0; } if (!o.dead && o.x - lead < 620) { o.v = approach(o.v, -70, dt * 300); o.x += o.v * dt; o.y = c.land.y(o.x); } }
    // steam and fire out of the ground
    for (const w of c.vents) { const u = (t + w.ph) % w.per, on = u > w.per - 0.85; w.warn = u > w.per - 1.4 && !on; if (on && !w.on && Math.abs(w.x - lead) < 700) Sfx.play(w.kind === 'fire' ? 'rpJet' : 'rpSteam'); w.on = on ? 1 : 0; }
    // giant trees: a crack, a shadow, down it comes
    for (const p of c.trees) { if (p.t < 0) { if (live && lead > p.x - p.trig) { p.t = 0; Sfx.play('rpCrack'); if (Math.abs(p.x - lead) < 900) fxShake(0.12); } continue; } const was = p.t; p.t += dt; if (was < 0.72 && p.t >= 0.72) Sfx.play('rpTimber'); if (was < RAPT.treeT && p.t >= RAPT.treeT) { Sfx.play('rpThud'); fxShake(0.5); Cam.kick(0, 12); for (let i = 0; i < 9; i++) FX.dust(p.x + p.l * (0.3 + i * 0.085), c.land.y(p.x + p.l * (0.3 + i * 0.085)), i % 2 ? 1 : -1, 3); FX.shards(p.x1, p.y1, 22, ['#5f9a4a', '#8a5a3a', '#c8d86a'], 380); for (const r of R) { if (r.save || r.fin !== null || r.x < p.x + 50 || r.x > p.x1 + 20) continue; const y = p.at(r.x); if (y !== null && r.y > y + 4 && r.y - RAPT.low < y + 56) { r.inv = r.dash > 0 ? r.inv : 0; if (r.dash > 0) { r.on = p; r.y = y; r.vy = 0; } else { this.trip(st, r, 'Timber!', 120); r.on = p; r.y = y; r.vy = 0; } } } } }
    // the herd comes from behind
    for (const h of c.herds) if (!h.on && live && lead > h.x) { h.on = true; Sfx.play('rpHerd'); for (let i = 0; i < h.m; i++) st.herd.push({ k: 'trike', x: last - 420 - i * 250, y: 0, v: 505 + (i % 2) * 14, end: h.end - i * 130, run: i * 1.3, i, col: RAPT.herd[i % 6] }); HUD.chapter('Stampede!', 'Jump on and ride'); }
    for (const q of st.herd) { const rest = q.x > q.end; q.v = approach(q.v, rest ? 0 : 505 + (q.i % 2) * 14, dt * (rest ? 420 : 200)); q.x += q.v * dt; q.y = c.land.y(q.x); q.run += q.v * dt / 26; if (q.v > 300 && Math.random() < dt * 14) FX.dust(q.x - 60, q.y, -1, 1); }
    // snowballs, icicles, burning rocks
    if (c.snow && live) { const z = c.snow.find(q => lead > q[0] && last < q[1]); if (z && (st.ballT -= dt) <= 0) { st.ballT = 2.3; const x = last - 560; if (x > 200) { st.balls.push({ x, y: c.land.y(x), r: 17, v: 560, rot: 0, z, vy: 0 }); Sfx.play('rpRoll'); } } }
    for (const b of st.balls) { b.x += b.v * dt; b.r = Math.min(44, b.r + dt * 9); b.rot += b.v * dt / b.r; const g = c.g(b.x); if (g < 1e8 && b.y >= g - 4) { b.y = g; b.vy = 0; } else { b.vy += 1700 * dt; b.y += b.vy * dt; if (g < 1e8 && b.y > g) b.y = g; } if (b.y > RAPT.B + 240 || b.x > Math.max(lead + 720, 0) || b.x > b.z[1] + 500) b.off = true; if (Math.random() < dt * 18) fxAdd({ kind: 'soft', x: b.x - b.r * 0.5, y: b.y - 4, vx: -20, vy: -50, life: 0.5, col: 'rgba(255,255,255,0.75)', size: 7, grow: 12, grav: 40 }); } st.balls = st.balls.filter(b => !b.off);
    for (const f of c.ices) { if (f.y0 === undefined) { f.gy = c.land.y(f.x); f.y0 = f.y = f.gy - 100; for (const p of c.plats) if (p.k === 'floe' && f.x > p.x0 && f.x < p.x1) f.y0 = f.y = Math.min(f.gy - 60, p.at(f.x) + 118); } if (f.t < 0) { if (live && lead > f.x - 330) { f.t = 0; Sfx.play('rpCrack'); } continue; } if (f.done) continue; f.t += dt; const u = clamp((f.t - 0.5) / 0.3, 0, 1); f.y = f.y0 + (f.gy - f.y0) * u * u; if (u > 0) for (const r of R) if (!r.save && Math.abs(r.x - f.x) < 30 && r.y > f.y - 20 && r.y - 70 < f.y + 6) this.trip(st, r, 'Brrr!', 200); if (u >= 1) { f.done = 1; FX.shards(f.x, f.gy - 12, 18, ['#dff6ff', '#8fd8f4', '#ffffff'], 340); Sfx.play('rpIce'); } }
    for (const f of c.falls) { if (f.t < 0) { if (live && lead > f.x - 560) { f.t = 0; f.gy = c.land.y(f.x); Sfx.play('rpFall'); } continue; } if (f.done) { f.done += dt; continue; } f.t += dt; if (f.t >= 1.15) { f.done = 0.001; Sfx.play('rpBoom'); fxShake(0.34); FX.boom(f.x, f.gy - 8, 1.3); FX.dust(f.x, f.gy, 1, 8); FX.dust(f.x, f.gy, -1, 8); for (const r of R) if (!r.save && Math.abs(r.x - f.x) < 58 && r.y > f.gy - 90) this.trip(st, r, 'Ouch!', 420); } }
    this.rexRun(st, dt, live, last);
    if (!live && G.match.phase === 'end') { st.cele += dt; if (Math.random() < dt * 5) this.pop(c.len + 180 + (Math.random() - 0.5) * 700, RAPT.B - 230 - Math.random() * 200); }
  },
  // she keeps right behind the last one. A bite throws you forward (that is how you catch up)
  rexRun(st, dt, live, last) {
    const x = st.rex; if (!x) return; const c = st.c, over = !live || st.R.some(r => r.fin !== null), l = st.R[0].x < st.R[1].x ? st.R[0] : st.R[1]; x.cd = Math.max(0, x.cd - dt); x.roar = Math.max(0, x.roar - dt * 0.8); const wantX = over ? x.x : last - 236 - 74 * Math.sin(st.t * 0.9) - (x.cd > 0 ? 190 : 0), d = wantX - x.x, v = over ? 0 : clamp(d * 1.7 + 330, 120, 620); x.v = approach(x.v || 0, v, dt * 900); if (st.t0 || live) x.x += x.v * dt; const y = RAPT.B - c.hf(x.x); x.y += (y - x.y) * Math.min(1, dt * 12) * (x.y ? 1 : 1e3); x.run += x.v * dt / 62; const near = l.x - x.x; x.jaw = approach(x.jaw, near < 260 || x.roar > 0 ? 1 : 0.25, dt * 5);
    if (live && near < 172 && x.cd <= 0 && !l.save && l.fin === null && l.inv <= 0) { x.cd = 3.4; x.jaw = 0; l.on = null; l.vy = -650; l.burst = 290; l.inv = 1.5; l.stun = 0; l.glide = RAPT.glideT; l.cut = true; l.coy = 0; this.word(l, 'CHOMP!', '#ffd76a', 28); Sfx.play('rpChomp'); fxShake(0.4); FX.hit(l.x - 40, l.y - 40, { k: 1.1 }); FX.shards(l.x - 40, l.y - 44, 16, l.id ? ['#5b95ff', '#ffffff'] : ['#ff6b4a', '#ffd35c'], 320); rumble(l.id, 0.7, 0.8, 220); }
    if (live && x.v > 200 && Math.floor(x.run / 3.1416) !== x.step) { x.step = Math.floor(x.run / 3.1416); Sfx.play('rpStomp'); if (near < 700) fxShake(0.07); FX.dust(x.x + 30, y, -1, 2); }
  },
  pop(x, y) { const col = ['#ffb04a', '#8ff0b4', '#a6cbff', '#ff8a8a', '#ffe08a'][Math.floor(Math.random() * 5)]; FX.flash(x, y, 50, col, 0.14); FX.sparks(x, y, 26, col, null, 1, 300); FX.sparks(x, y, 10, '#ffffff', null, 1, 170); Sfx.play('rpPop'); },

  /* ---------- the two of them ---------- */
  pair(st, dt, live) {
    const [A, B] = st.R; if (!live || A.fin !== null || B.fin !== null) return;
    if (!A.save && !B.save) for (const [r, o] of [[A, B], [B, A]]) {
      const dx = o.x - r.x, dy = o.y - r.y;
      if (r.dash > 0 && o.dash <= 0 && Math.abs(dx + 10) < 58 && Math.abs(dy) < 56 && o.inv <= 0 && st.t - st.t0 > 2) { this.trip(st, o, 'Bowled over!', 380); Sfx.play('rpPow'); hitStop(0.05); Cam.punch(0.05); r.burst = Math.min(RAPT.burstMax, r.burst + 40); }
      else if (r.vy > 90 && !r.on && dy > 40 && dy < 92 && Math.abs(dx) < 42 && !(r.frog > st.t)) { r.frog = st.t + 0.6; this.jump(st, r, 610, r.held); r.burst = Math.min(RAPT.burstMax, r.burst + 80); o.sq = 0.5; o.base *= 0.72; o.burst *= 0.5; st.stat.frogs[r.id]++; this.word(r, 'Leapfrog!', '#c8f7a0', 24); Sfx.play('rpFrog', r.id); FX.ring(o.x, o.y - 74, 40, '#eaffc0', 5, 0.25); }
    }
    if (A.dash > 0 && B.dash > 0 && Math.abs(A.x - B.x) < 50 && Math.abs(A.y - B.y) < 50 && !(st.clash > st.t)) { st.clash = st.t + 0.8; Sfx.play('rpPow'); FX.hit((A.x + B.x) / 2, A.y - 40, { k: 0.4 }); const f = A.x > B.x ? A : B, l = f === A ? B : A; f.burst += 60; l.dash = 0; }
    if (A.on && A.on === B.on && Math.abs(A.x - B.x) < 40 && A.dash <= 0 && B.dash <= 0) { const n = A.x === B.x ? 1 : Math.sign(B.x - A.x), p = (40 - Math.abs(B.x - A.x)) * dt * 3; A.x -= n * p; B.x += n * p; }
    // nobody is left out of the picture: Terry brings the last one closer
    const [f, l] = A.x > B.x ? [A, B] : [B, A]; if (f.x - l.x > RAPT.tow && !l.save && !f.save) { let x = Math.min(f.x + f.v * RAPT.save - 420, st.c.len - 900); for (const q of st.c.gaps) if (x > q.x0 - 60 && x < q.x1 + 60) x = q.x0 - 200; if (x > l.x + 60) { l.save = { t: 0, x0: l.x, y0: l.y, x1: x }; l.stun = l.spin = l.dash = 0; l.on = null; this.word(l, 'Terry taxi!', '#dff4ff', 20); Sfx.play('rpTaxi'); } }
  },
  finish(st, dt, live) {
    const c = st.c, R = st.R, lead = Math.max(R[0].x, R[1].x); for (const r of R) if (r.fin === null && r.x >= c.len && !r.save) { r.fin = st.t - (r.x - c.len) / Math.max(1, r.v); r.stun = r.spin = r.dash = 0; r.cheer = 9; const tm = r.fin - st.t0; if (!st.sd && (st.stat.best[r.id] === null || tm < st.stat.best[r.id])) st.stat.best[r.id] = tm; if (st.over === false) st.over = r.id; Sfx.play('rpGate', r.id); Cam.punch(0.08); fxShake(0.24); FX.flash(c.len, r.y - 50, 150, '#fff2c0', 0.2); confetti(c.len + 40, r.y - 90); }
    if (live && !G.manual && !reduceMotion) { const gap = Math.abs(R[0].x - R[1].x), near = c.len - lead < 300 && c.len - lead > 0 && gap < 130; if (near) G.slow = 0.4; else if (G.slow < 1 && !(R.some(r => !r.on && r.x > 9880 && st.k === 3))) G.slow = 1; }
    if (!live) return; const [a, b] = R; if (a.fin === null && b.fin === null) { if (st.t - st.t0 > 90) matchRoundEnd(a.x > b.x ? 0 : 1, 'Farther along at the bell!'); return; } if (st.wait === null) st.wait = 0.04; st.wait -= dt; if (st.wait > 0 && (a.fin === null || b.fin === null)) return; st.wait = null; G.slow = 1;
    if (a.fin !== null && b.fin !== null && Math.abs(a.fin - b.fin) <= RAPT.photo) { matchRoundEnd(-1, 'A dead heat!'); return; } const w = a.fin !== null && (b.fin === null || a.fin < b.fin) ? 0 : 1, l = R[1 - w], m = l.fin !== null ? l.fin - R[w].fin : (c.len - l.x) / Math.max(220, l.v); if (!st.stat.closest || m < st.stat.closest.m) st.stat.closest = { w, m }; matchRoundEnd(w, m < 0.25 ? 'By a snout!' : 'Home first by ' + m.toFixed(1) + ' seconds!');
  },
  idle(dt) { const st = G.mst, m = G.match; if (!st.c) return; if (m.phase === 'end') { this.tick(st, dt, false); return; } st.t += dt; for (const r of st.R) { r.y = st.c.land.y(r.x); r.v = 0; } for (const p of st.c.plats) if (p.k === 'bronto') p.n = Math.sin(st.t * 1.05 + p.a) * 15 - 4; if (st.rex) { st.rex.y = RAPT.B - st.c.hf(st.rex.x); st.rex.jaw = 0.2; } this.put(st); },
  tiebreak() { const s = G.mst.stat.hops; return s[0] === s[1] ? -1 : { winner: s[0] > s[1] ? 0 : 1, reason: 'Most hops this match!' }; },
  stats() { const s = G.mst.stat, f = t => (t === null ? '–' : t.toFixed(1)); const o = [{ label: 'Hops', values: s.hops.slice() }, { label: 'Dashes', values: s.eggs.slice() }, { label: 'Swoops', values: s.swoops.slice() }, { label: 'Leapfrogs', values: s.frogs.slice() }, { label: 'Best round', values: [f(s.best[0]), f(s.best[1])] }]; if (s.closest) o.push('Closest finish: ' + NAMES[s.closest.w] + ' by ' + s.closest.m.toFixed(1) + ' s.'); return o; },
  music: () => ({ song: G.mst && G.mst.k === 5 ? 'raptorrex' : 'raptorrun' }),

  /* ---------- pictures ---------- */
  sp: (k, w, h, ox, oy, f, q) => artSprite('ra' + k, w, h, ox, oy, RAPTart.pen(f), q || 1.3),
  see: (V, x0, x1, m = 80) => x1 > V.x - m && x0 < V.x + V.w + m,
  // Every course for the background painters (js/painters.js), one after the other from start to finish: they paint the pictures of the
  // next one during the race before it
  pictureRoom() { const st = G.mst; return st && st.k ? st.k - 1 : 0; },
  pictures() {
    const st = G.mst, w = W / Cam.cfg.min; DINO.scout(this, [], see => {
      for (let k = 1; k <= 5; k++) {
        this.resetRound(k, {}); Backdrop.get(C.scene); Backdrop.soon(); const c = st.c, R = st.R, ride = (x, o) => R.map(r => Object.assign({}, r, { x, y: c.land.y(x) - 60 }, o));
        for (const q of [...c.ices, ...c.falls]) { q.gy = c.land.y(q.x); q.t = 0.1; } for (const q of c.vents) q.on = 1;
        for (let x = 0; x < c.len + 900; x += w * 0.9) for (const y of [600, 200]) see({ R: ride(x + 300), over: 0 }, x + w / 2, y);
        const some = n => Array.from({ length: n }, (_, f) => f), herds = c.herds.flatMap(h => some(h.m).flatMap(i => some(11).map(f => ({ i, col: RAPT.herd[i % 6], x: 700, y: 500, v: f < 10 ? 100 : 0, run: (f + 0.5) / 10 * 6.2832 })))); see({ herd: herds }, 700, 500);
        for (const f of some(7)) see({ over: 0, t: Math.asin((f - 3) / 3) / 5 }, c.len + 600, 500);
        for (const o of c.obs) if (o.k === 'compy') for (const f of some(8)) { o.v = 1; see({ t: ((f + 0.5) / 8 * 6.2832 + 62.832 - o.i) / 13 }, o.x, c.land.y(o.x)); } for (const p of c.plats) if (p.k === 'mammoth') for (const f of some(7)) { p.toss = 0.16 + 0.74 * (1 - f / 6); see({}, p.x, p.y - 100); }
        for (const o of [{}, { run: 1, v: 300 }, { on: null, fly: true, v: 460 }, { on: null, air: 0.3 }, { stun: 1 }, { fin: 1 }, { dash: 1, eggs: 3 }, { save: { t: 1 } }]) see({ R: ride(700, o), t: 1 }, 700, 500);
        for (let f = 0; f <= 10; f++) this.sp('ter' + f, 160, 150, 90, 78, q => DINO.ptero(q, { flap: f / 5 - 1, col: '#6f9a90' }), 2.2);
      }
    });
  },
  // the ground of the next course where it starts, while somebody nears the end of this one
  coming(st) {
    if (!Painters.on || Quill.scouting || st.k > 4 || st.sd || this.testCourse || Math.max(st.R[0].x, st.R[1].x) < st.c.len - 2600) return; const c = st.next || (st.next = raptCourse(st.k + 1)), CH = Crag.CH, y = c.land.y(RAPT.x0), z = DPEN.landSharp(c.land);
    for (let j = Math.floor((y - 480) / CH); j <= Math.floor((y + 330) / CH); j++) for (let i = -1; i <= Math.floor(1500 / CH); i++) c.land.piece2(i, j, z, true);
  },
  back() {
    const st = G.mst, c = st.c, V = Cam.view(), t = st.t; if (!c) return;
    // what holds the high roads up, the trees that will fall
    for (const p of c.plats) if (this.see(V, p.x0, p.x1, 260)) { if (['branch', 'ledge', 'ledge2', 'floe'].includes(p.k)) { const h = Math.round(c.land.y((p.x0 + p.x1) / 2) - p.y0) + 60; blitSprite(this.sp('sup' + st.k + '|' + p.i, p.x1 - p.x0 + 400, h + 560, 200, 520, q => RAPTart.support(q, p, h, st.k), 1.1), p.x0, p.y0); } else if (p.k === 'tree') this.tree(st, p); else if (p.k === 'kick') blitSprite(this.sp('pl' + st.k + '|' + p.i, 420, 460, 180, 170, q => RAPTart.road(q, p, st.k), 1.25), p.x0, p.y0); }
    for (const b of c.bars) if (this.see(V, b.x0, b.x1, 200)) { if (b.gy === undefined) b.gy = this.under(st, { x: (b.x0 + b.x1) / 2, up: b.up }); if (!b.dead && !b.up) blitSprite(this.sp('post' + st.k + '|' + b.i, 400, 380, 130, 340, q => RAPTart.post(q, b, st.k), 1.15), (b.x0 + b.x1) / 2, b.gy); }
    if (V.x + V.w > c.len - 700) this.home(st, 0);
    c.land.draw();
    for (const m of c.mud) if (this.see(V, m.x0, m.x1)) { const y = c.land.y(m.x0); blitSprite(this.sp('mud' + st.k + '|' + m.x0, m.x1 - m.x0 + 60, 200, 30, 100, q => RAPTart.mud(q, m, x => c.land.y(x), st.k), 1.4), m.x0, y); for (let i = 0; i < (m.x1 - m.x0) / 34; i++) { const u = (t * 0.6 + i * 0.37) % 1, x = m.x0 + 18 + i * 34; QWater.foam(x, c.land.y(x) + 6, 7 * Math.sin(u * 3.14), i, DPEN.MUD, 1); } }
  },
  draw() {
    const st = G.mst, c = st.c, V = Cam.view(), t = st.t; if (!c) return; const near = (o, m = 90) => o.x > V.x - m && o.x < V.x + V.w + m;
    if (V.x < st.from + 400 && !st.sd) this.startLine(st);
    for (const p of c.plats) if (p.k === 'bronto' && this.see(V, p.x0, p.x1, 120)) { ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.dir, 1); DINO.bronto(ctx, p.s, { t: t + p.a, col: p.col, belly: p.belly, tail: [[-242, -95, 4], [-196, -95, 9], [-150, -93, 15], [-106, -87, 23], [-66, -80, 30]], neck: [[46, -85, 24], [92, -98 + p.n * 0.3, 16], [142, -107 + p.n * 0.7, 13], [190, -109 + p.n, 12.5]], headA: 0.1 + p.n * 0.004, chew: true, gaze: [-0.5, -0.4] }); ctx.restore(); }
    for (const p of c.plats) if (p.k === 'slab' && this.see(V, p.x0, p.x1, 60)) blitSprite(this.sp('stem' + p.i, 260, 200, 50, 20, q => RAPTart.stem(q, p, RAPT.B + 84 - p.y0), 1.3), p.x0, p.y0);
    for (const q of c.gaps) if (this.see(V, q.x0, q.x1, 60)) this.pit(st, q, 0, V);
    for (const p of c.plats) if (this.see(V, p.x0, p.x1, 160)) this.plat(st, p, t);
    for (const s of c.springs) if (near(s)) { const k = s.t < 0.7 ? Math.exp(-s.t * 6) * Math.cos(s.t * 26) * 0.4 : Math.sin(t * 2 + s.x) * 0.02; ctx.save(); ctx.translate(s.x, c.land.y(s.x) + 4); ctx.scale(1 + k * 0.6, 1 - k); blitSprite(this.sp('spr' + st.k, 110, 80, 55, 68, q => RAPTart.spring(q, st.k), 1.6), 0, 0); ctx.restore(); if (st.k === 5) Lumen.lamp(s.x, c.land.y(s.x) - 24, 150, '#ff9a5a', 0.6); }
    for (const w of c.vents) if (near(w, 160)) this.vent(w, c.land.y(w.x), t);
    for (const o of c.obs) if (near(o) && !o.dead) { const y = o.k === 'compy' ? (o.y === undefined ? c.land.y(o.x) : o.y) : o.gy === undefined ? this.under(st, o) : o.gy; if (o.k === 'compy') { ctx.save(); ctx.translate(o.x, y); ctx.scale(o.v ? -1.1 : 1.1, 1.1); const f = Math.floor((o.v ? t * 13 + o.i : Math.sin(t * 1.5 + o.i) * 0.6) / 6.2832 * 8) & 7; blitSprite(this.sp('cp' + (o.i % 3) + f, 70, 50, 32, 42, q => DINO.compy(q, { run: f / 8 * 6.2832, col: ['#7f9a5a', '#c08a48', '#6f9a9c'][o.i % 3] }), 1.5), 0, 0); ctx.restore(); } else { const sh = o.hit && st.t - o.hit < 0.3 ? Math.sin((st.t - o.hit) * 60) * 4 : 0; blitSprite(this.sp('ob' + o.k + st.k + o.i % 3, 160, 110, 80, 92, q => RAPTart.ob(q, o.k, st.k, o.i % 3), 1.5), o.x + sh, y + 3); } }
    for (const b of c.ber) if (near(b, 20) && !(b.got[0] && b.got[1])) { ctx.globalAlpha = b.got[0] || b.got[1] ? 0.35 : 1; blitSprite(this.sp('ber' + st.k, 30, 32, 15, 17, q => RAPTart.berry(q, st.k), 1.6), b.x, b.y + Math.sin(t * 3 + b.i * 0.7) * 2.6); } ctx.globalAlpha = 1;
    for (const e of c.eggs) if (near(e, 60) && !(e.got[0] && e.got[1])) this.eggAt(e.x, e.y + Math.sin(t * 2.4 + e.i) * 4, 1, t + e.i, e.got[0] || e.got[1] ? 0.4 : 1);
    for (const q of st.herd) if (near(q, 160)) { const f = q.v > 20 ? Math.floor(q.run / 6.2832 * 10) % 10 : 10; ctx.save(); ctx.translate(q.x, q.y + 3); ctx.rotate(clamp(Math.atan2(c.land.y(q.x + 30) - c.land.y(q.x - 30), 60), -0.4, 0.4)); ctx.scale(RAPT.trike, RAPT.trike); blitSprite(this.sp('tri' + q.col + f, 150, 100, 72, 86, z => DINO.trike(z, { col: q.col, frill: ['#c95a44', '#e0a040', '#8f3f4f', '#4f8f8a', '#d9764a', '#6f5a9c'][q.i % 6], run: f === 10 ? undefined : f / 10 * 6.2832, mood: f === 10 ? 'joy' : 'happy' }), 2), 0, 0); ctx.restore(); }
    if (st.rex) this.rexDraw(st, V, t); this.coming(st);
    for (const b of st.balls) if (near(b, 80)) { ctx.save(); ctx.translate(b.x, b.y - b.r); ctx.rotate(b.rot); ctx.scale(b.r / 40, b.r / 40); blitSprite(this.sp('ball', 100, 100, 50, 50, q => RAPTart.ball(q), 1.5), 0, 0); ctx.rotate(-b.rot); blitSprite(this.sp('ballL', 100, 100, 50, 50, q => RAPTart.ballLight(q), 1.5), 0, 0); ctx.restore(); }
    // who is ahead is painted last
    const [a, b] = st.R[0].x < st.R[1].x ? [st.R[0], st.R[1]] : [st.R[1], st.R[0]]; this.shadow(st, a); this.shadow(st, b); this.riderDraw(st, a); this.riderDraw(st, b); for (const p of G.players) p.alive = false;   // (they ride: painted above)
  },
  drawTop() {
    for (const p of G.players) p.alive = true; const st = G.mst, c = st.c, V = Cam.view(), t = st.t; if (!c) return;
    for (const b of c.bars) if (this.see(V, b.x0, b.x1, 160) && !b.dead) { { if (b.up && b.tx === undefined) b.tx = this.trunkBy(c, b); blitSprite(this.sp('bar' + st.k + '|' + b.i, 400, 240, 190, 200, q => RAPTart.bar(q, b, st.k), 1.3), (b.x0 + b.x1) / 2, b.gy - b.h); } if (b.k === 3) Lumen.lamp((b.x0 + b.x1) / 2, b.gy - b.h - 20, 170, '#ff7a3a', 0.6); }
    for (const q of c.gaps) if (q.kind === 'mist' && this.see(V, q.x0, q.x1, 60)) this.pit(st, q, 1, V);
    for (const p of c.trees) if (p.t >= 0 && p.t < RAPT.treeT && this.see(V, p.x0, p.x1, 200)) { const u = p.t / RAPT.treeT; ctx.save(); ctx.globalAlpha = 0.1 + 0.34 * u; ctx.fillStyle = '#10160c'; for (let i = 0; i < 14; i++) { const x = p.x + p.l * (i + 0.5) / 14, y = c.land.y(x); if (y < RAPT.B + 60) { ctx.beginPath(); ctx.ellipse(x, y + 2, p.l / 24 * (0.4 + u), 7, 0, 0, 6.3); ctx.fill(); } } ctx.restore(); }
    for (const f of c.ices) if (!f.done && near2(f)) { const s = f.t >= 0 && f.t < 0.5 ? Math.sin(f.t * 60) * 2 : 0; blitSprite(this.sp('icy', 50, 110, 25, 98, q => RAPTart.icicle(q), 1.6), f.x + s, f.y); if (f.t < 0) continue; ctx.fillStyle = 'rgba(16,36,70,' + (0.16 + f.t * 0.3) + ')'; ctx.beginPath(); ctx.ellipse(f.x, f.gy + 1, 24, 5, 0, 0, 6.3); ctx.fill(); }
    for (const f of c.falls) if (f.t >= 0 && !f.done && near2(f)) this.meteor(f, t); if (V.x + V.w > c.len - 700) this.home(st, 1);
    for (const r of st.R) if (r.save) this.terry(st, r, t);
    function near2(o) { return o.x > V.x - 300 && o.x < V.x + V.w + 300; }
  },
  plat(st, p, t) {
    const w = p.x1 - p.x0; if (['branch', 'ledge', 'ledge2', 'floe', 'slab'].includes(p.k)) { blitSprite(this.sp('pl' + st.k + '|' + p.i, w + 320, 400, 170, 150, q => RAPTart.road(q, p, st.k), 1.25), p.x0, p.y0); }
    else if (p.k === 'mammoth') { const up = p.toss < 0.9 ? (p.toss < 0.16 ? p.toss / 0.16 : 1 - (p.toss - 0.16) / 0.74) : 0, f = Math.round(up * 6); ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.s * -1, p.s); ctx.translate(-10, 0); blitSprite(this.sp('mam' + p.col + f, 340, 290, 130, 272, q => DINO.mammoth(q, { col: p.col, trunk: f / 6, mood: 'joy' }), 1.4), 0, 0); ctx.restore(); }
    else if (p.k === 'bridge') RAPTart.bridge(p, t); else if (p.k === 'tree' && p.t >= RAPT.treeT) this.tree(st, p, 1);
  },
  // which of the two trunks that carry a road a bough grows out of: how far it is from the bough's middle
  trunkBy(c, b) { const x = (b.x0 + b.x1) / 2, p = c.plats.find(p => p.k === 'branch' && x > p.x0 && x < p.x1), L = p ? RAPTart.legs(p).map(v => p.x0 + v - x).filter(v => Math.abs(v) > 50) : []; return L.length ? L.sort((q, r) => Math.abs(q) - Math.abs(r))[0] : 110; },
  // steam or fire out of the ground
  vent(w, y, t) {
    const fire = w.kind === 'fire'; blitSprite(this.sp('ven' + w.kind, 150, 70, 75, 46, q => (fire ? DPEN.fireVent(q) : DPEN.vent(q, 3)), 1.5), w.x, y); const top = y - (fire ? 25 : 12);
    if (w.on) { if (fire) { DPEN.flame(w.x, top, 58, 158 * (0.94 + 0.06 * Math.sin(t * 31)), t * 1.5, { seed: w.x % 7 }); Lumen.lamp(w.x, y - 80, 260, '#ff8a3a', 1); } else { DPEN.jet(w.x, y - 196, top, 40, t); DPEN.steam(w.x, y - 178, 62, 74, t * 1.6, { n: 9, a: 0.92, K: DPEN.HOT }); DPEN.steam(w.x, top + 4, 74, 34, t * 1.4, { n: 6, a: 0.7 }); } }
    else if (w.warn) { if (fire) DPEN.flame(w.x, top, 26, 34 + 10 * Math.sin(t * 23), t * 1.6, { seed: 2 }); else DPEN.steam(w.x, top, 26, 54, t * 3, { n: 5, a: 0.8 }); } else if (!fire) DPEN.steam(w.x, top, 18, 40, t, { n: 4, a: 0.45 }); if (fire && !w.on) Lumen.lamp(w.x, top, 90, '#ff8a3a', 0.5);
  },
  // the open space of a gap, along the land's own outline
  walls(c, q) {
    if (q.walls) return q.walls; const P = q.walls = new Path2D(), top = RAPT.B - 700, L = []; for (const r of DPEN.outline(c.land).runs) for (const p of r.q) if (p[0] > q.x0 - 20 && p[0] < q.x1 + 20 && p[1] > Math.min(c.land.y(q.x0 - 22), c.land.y(q.x1 + 22)) - 30) L.push(p);
    P.moveTo(L[0][0], top); for (const p of L) P.lineTo(p[0], p[1]); P.lineTo(L[L.length - 1][0], top); P.closePath(); return P;
  },
  // what lies in the gaps: water, lava, icy water with floes, or mist far below. part 1 is the mist before whoever falls
  pit(st, q, part, V) {
    const k = q.kind, B = RAPT.B, t = st.t, x0 = q.x0 - 4, x1 = q.x1 + 4, w = x1 - x0, y = { lake: B + 96, water: B + 50, lava: B + 74, cold: B + 150, mist: B + 210 }[k];
    if (k === 'mist') { const K = this.MIST[st.k] || this.MIST[1]; for (let i = 0; i < w / 58 + 3; i++) { if ((i % 3 === 2) !== !!part) continue; const v = 7 + i % 4 * 5, X = x0 - 40 + (i * 83 + t * v) % (w + 80), e = Math.min(1, (X - x0 + 40) / 90, (x1 + 40 - X) / 90); if (e > 0) QWater.foam(X, y + 34 + (i % 4) * 24 - part * 10 + Math.sin(t * 0.7 + i) * 5, 62 + (i * 37) % 34, i, K, (part ? 0.62 : 0.8) * e, Math.sin(t * 0.3 + i) * 0.14); } return; }
    // (it ends where the walls of the gap are, which slope into it)
    ctx.save(); ctx.clip(this.walls(st.c, q));
    if (k === 'water' || k === 'lake') blitSprite(this.sp('shore' + st.k + '|' + q.x0, w + 60, 150, w / 2 + 30, 100, z => DPEN.farShore(z, w, q.x0 % 97), 1.2), x0 + w / 2, y);
    DPEN.pond(x0, x1, y, 330, k === 'lava' ? 'magma' : k === 'cold' ? 'cold' : 'lake');
    if (k === 'cold') for (let i = 0; i < w / 120; i++) { const X = x0 + 64 + i * 112; blitSprite(this.sp('pan' + i % 3, 110, 50, 55, 24, z => { const P = DPEN.shape([[-44, 0], [-30, -5], [8, -6], [38, -4], [46, 1], [34, 12], [4, 17], [-30, 12]]); DPEN.rock(z, P, '#94bccb', { seed: i + 2, B: 9, W: 20, big: 60, bev: 1.6, round: 0.8, cool: '#21476a', warm: '#fffaf0' }); RAPTart.snow(z, u => [-42 + 84 * u, 0], 7, i + 4); }, 1.4), X, y + 3 + Math.sin(t * 1.3 + i * 2) * 2.4); }
    if (k === 'lava') for (let i = 0; i < (w + 120) / 74; i++) { const s = 1 + (i * 5 + q.x0) % 3, u = ((i * 74 + 30 + t * 9) % (w + 140)) - 70; blitSprite(this.sp('crust' + s, 150, 50, 75, 24, z => RAPTart.crust(z, s), 1.4), x0 + u, y + 5 + (i % 3) * 13 + Math.sin(t + i * 2) * 1.6); } ctx.restore();
    if (k === 'lava' && Math.random() < 0.12) fxAdd({ kind: 'spark', x: x0 + Math.random() * w, y: y - 4, vx: (Math.random() - 0.5) * 60, vy: -160 - Math.random() * 120, life: 0.9, col: '#ffc060', size: 3.2, grav: 260 });
  },
  MIST: { 1: { deep: '#9fb9b4', mid: '#c4d6cc', lite: '#e2eadb', foam: '#f6f4e4', line: '#6f8a86' }, 2: { deep: '#8da287', mid: '#b3c39a', lite: '#d6ddb4', foam: '#f0efd0', line: '#61755c' }, 3: { deep: '#c08f74', mid: '#dcb292', lite: '#efd3b2', foam: '#fbeed2', line: '#8f624e' } },
  // a burning stone out of the volcano: its shadow grows where it will land
  meteor(f, t) {
    const u = f.t / 1.15, d = 1 - u, x = f.x - d * 360, y = f.gy - 18 - d * 620, c = Quill.raw(ctx), a = Math.atan2(620, 360), g = X => G.mst.c.land.y(X) + 1; ctx.fillStyle = 'rgba(20,6,10,' + (0.22 + 0.4 * u) + ')'; ctx.beginPath(); ctx.ellipse(f.x, f.gy + 1, 30 + 28 * u, 7, 0, 0, 6.3); ctx.fill();
    const L = []; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const r = 66 - 24 * u + i * 9; L.push([f.x + s * r, g(f.x + s * r) - 1, f.x + s * (r + 3), g(f.x + s * r) - 9 - 5 * Math.sin(t * 18 + i), f.x + s * (r + 1), g(f.x + s * r) - 17 - 6 * Math.sin(t * 22 + i * 2)]); } Quill.lines(c, L, 2.4, 'rgba(240,150,64,' + (0.5 + 0.4 * u) + ')', { smooth: true, a: 0, b: 1, wob: 0, each: true });
    DPEN.flame(x + Math.cos(a) * 14, y + Math.sin(a) * 14, 66, 190 + 16 * Math.sin(t * 40), t * 1.6, { turn: a - 1.5708, seed: f.x % 5 }); ctx.save(); ctx.translate(x, y); ctx.rotate(t * 5); blitSprite(this.sp('metr', 64, 64, 32, 32, q => RAPTart.meteor(q), 1.5), 0, 0); ctx.restore(); Lumen.lamp(x, y, 240, '#ff9a4a', 0.9); if (Math.random() < 0.6) fxAdd({ kind: 'soft', x: x - 14, y: y - 22, vx: -30, vy: -40, life: 0.6, col: 'rgba(60,34,44,0.6)', size: 9, grow: 16, grav: -20 });
  },
  // a giant tree: standing, leaning, down
  tree(st, p, down) {
    if (!down && p.t >= RAPT.treeT) return; const u = p.t < 0 ? 0 : p.t / RAPT.treeT, k = u >= 1 ? 1 : Math.pow(clamp((u - 0.16) / 0.84, 0, 1), 2.6), after = p.t > RAPT.treeT ? Math.exp(-(p.t - RAPT.treeT) * 6) * Math.sin((p.t - RAPT.treeT) * 30) * 0.018 : 0, sh = p.t > 0 && u < 0.3 ? Math.sin(p.t * 50) * 0.006 : 0, a0 = -1.5 + (p.seed % 3) * 0.03, a = a0 + (p.ang - a0) * k + sh - after;
    ctx.save(); ctx.translate(p.x, p.y0); ctx.rotate(a); blitSprite(this.sp('tree' + st.k + '|' + p.i, p.len + 340, 420, 90, 200, q => RAPTart.bigTree(q, p), 1.15), 0, 0); ctx.restore(); if (p.t >= 0 && u < 1 && Math.random() < 0.5) { const l = p.len * (0.5 + Math.random() * 0.5); FX.leaves(p.x + Math.cos(a) * l, p.y0 + Math.sin(a) * l, 1, ['#7fb558', '#c8d86a', '#d9a04a']); }
  },
  eggAt(x, y, s, t, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.save(); ctx.rotate(Math.sin(t * 2) * 0.12); blitSprite(this.sp('egg', 40, 48, 20, 25, q => DINO.egg(q, 13, { col: '#e0b04a', spot: '#b8622c', seed: 3 }), 1.8), 0, 0); ctx.restore(); if (a > 0.5) { const c = Quill.raw(ctx), L = []; for (let i = 0; i < 3; i++) { const u = (t * 0.45 + i / 3) % 1, k = Math.sin(u * 3.14) * 5.5, X = [-17, 15, 6][i], Y = [-9, -15, 17][i]; if (k > 0.6) L.push([X - k, Y, X, Y, X + k, Y], [X, Y - k * 1.3, X, Y, X, Y + k * 1.3]); } Quill.lines(c, L, 1.8, '#fff0bc', { a: 0, b: 0, wob: 0, each: true }); } ctx.restore(); if (a > 0.5) Lumen.lamp(x, y, 80 * s, '#ffd070', 0.34); },
  shadow(st, r) { const g = r.on && r.on !== 'g' ? r.y : st.c.g(r.x); if (g > 1e8) return; const h = clamp((g - r.y) / 260, 0, 1); ctx.fillStyle = 'rgba(16,14,30,' + (0.34 * (1 - h * 0.7)) + ')'; ctx.save(); ctx.translate(r.x, g + 2); ctx.rotate(r.on ? r.a : 0); ctx.beginPath(); ctx.ellipse(0, 0, 46 * (1 - h * 0.4), 6.5, 0, 0, 6.3); ctx.fill(); ctx.restore(); },
  riderDraw(st, r) {
    const t = st.t, p = G.players[r.id], E = RAPTart.pets[r.id], gone = r.fin !== null, won = gone && st.over === r.id, stun = r.stun > 0, air = !r.on, sit = r.save, S = 1.12; ctx.save(); ctx.translate(r.x, r.y);
    // speed: fire behind a dash, lines behind a burst
    if (r.dash > 0) { const k = Math.min(1, r.dash * 5), K = r.id ? ['#23407c', '#3f78c0', '#8fc0e4', '#eef8f4'] : undefined; for (const [y, w, l, m] of [[-52, 58, 176, 0], [-78, 30, 112, 3], [-24, 34, 130, 6]]) DPEN.flame(26, y, w * (0.5 + 0.5 * k), l * k, t * 1.3 + m, { turn: -1.5708, seed: m + r.id * 2, a: 0.86, K }); }
    if (r.v > 430 && !stun) { const L = []; for (let i = 0; i < 5; i++) { const x = -34 - ((t * 700 + i * 47) % 130), y = -14 - i * 17; L.push([x, y, x - 22, y + 1.5 * Math.sin(i * 3 + t * 5), x - 46, y]); } DPEN.gust(L, '#f7f2e2', clamp((r.v - 420) / 260, 0.15, 0.6), 1.8); }
    ctx.save(); ctx.scale(S, S); if (r.inv > 0 && !stun && !r.save && Math.sin(t * 40) > 0.2) ctx.globalAlpha = 0.6; const spin = stun && air ? r.spin * 0.6 : 0; ctx.translate(0, -34); ctx.rotate(r.a * (air ? 0.8 : 0.9) + (r.diving ? 0.36 : 0) + (spin ? Math.sin(spin) * 0.5 : 0)); ctx.scale(1 + r.sq * 0.5, 1 - r.sq * 0.7 - (r.low ? 0.14 : 0)); ctx.translate(0, 34);
    const lw = r.low ? 1 : 0, flap = r.fly ? Math.sin(t * 34) : 0, o = { col: E.col, belly: E.belly, feather: E.feather, tip: E.tip, stripe: E.stripe, iris: E.iris, t, run: r.on && !gone && Math.abs(r.v) > 20 ? r.run : r.on ? undefined : r.run * 0.3, crouch: lw, leap: air ? clamp(1 - Math.max(0, r.vy) / 900, 0.35, 1) : 0, neck: lw * 10 + clamp((r.v - 380) / 60, 0, 5), head: lw * 0.12 + (r.jaw > 0 ? -0.2 : 0) + (won ? -0.35 + Math.sin(t * 9) * 0.12 : 0), jaw: Math.max(r.jaw, r.dash > 0 ? 0.7 : 0, won ? 0.4 + Math.sin(t * 9) * 0.3 : 0), mood: stun ? 'dizzy' : gone || r.cheer > 0 ? 'joy' : r.save ? 'sad' : r.dash > 0 || r.v > 430 ? 'fierce' : 'happy', gaze: [0.7, r.on ? 0 : clamp(r.vy / 500, -0.6, 0.8)] }; if (r.save) { o.run = r.run; o.leap = 0; }
    DINO.raptor(ctx, o); const dy = lw * 12 + (o.run === undefined ? Math.sin(t * 2.4) * 0.8 : Math.sin(o.run * 2) * 2.2); ctx.translate(0, dy);
    // the wing feathers spread when it glides
    if (r.fly || r.air > 0.05 && !r.on) { const f = r.fly ? 1 : 0.5; for (let i = 0; i < 6; i++) DINO.plume(ctx, 8 - i * 2.4, -39, 34 * f - i * 2, 3.5 - i * 0.24 + flap * 0.22 - (r.fly ? 0.1 : -0.5), i % 2 ? Brush.lite(E.feather, 0.14) : E.feather, E.tip); }
    // blanket, girth and reins
    blitSprite(this.sp('sad' + r.id, 60, 50, 30, 20, q => RAPTart.saddle(q, r.id), 2), -2, -47); { const q = [10, -59, 20, -55 + Math.sin(t * 12) * 1.6, 36 + (o.neck || 0), -60], c = Quill.raw(ctx); Quill.line(c, q, 2.8, '#33211a', { smooth: true, a: 0, b: 0, wob: 0 }); Quill.line(c, q, 1.3, '#9a7048', { smooth: true, a: 0, b: 0, wob: 0 }); }
    for (let i = 0; i < r.eggs; i++) { ctx.save(); ctx.translate(-21 - i * 9.5, -52 - (i % 2) * 2 + Math.sin(t * 14 + i) * (r.v > 100 ? 1 : 0)); ctx.rotate(-0.3 + i * 0.2); ctx.scale(0.5, 0.5); blitSprite(this.sp('egg', 40, 48, 20, 25, q => DINO.egg(q, 13, { col: '#e0b04a', spot: '#b8622c', seed: 3 }), 1.8), 0, 0); ctx.restore(); }
    const lean = lw * 0.4 + (r.dash > 0 ? 0.25 : 0) + clamp((r.v - 330) / 900, 0, 0.2); ctx.save(); ctx.translate(-3, -48); ctx.rotate(lean); const q = Object.assign({}, p, { x: -PW / 2, y: -PH + 2, alive: true, face: 1, vx: 0, vy: 0, grounded: true, sx: 1, sy: lw ? 0.86 : 1, pose: won ? 'cheer' : 'sit', _poseT: undefined, hands: won ? null : r.save ? [[4, -30], [-4, -29]] : r.fly ? [[-15, -17 + flap * 3], [15, -19 - flap * 3]] : stun ? [[-13, -26], [13, -27]] : [[14, -10], [10, -8]], mood: stun || r.save ? 'scared' : won || r.cheer > 0 ? 'happy' : r.dash > 0 ? 'fierce' : !r.on && r.vy < 0 ? 'wow' : gone ? 'sad' : 'happy', gaze: [0.9, r.on ? 0 : clamp(r.vy / 500, -0.6, 0.8)], stun: 0 }); heroDraw(q);
    ctx.save(); ctx.translate(0, -PH + 3 + (lw ? 4 : 0)); ctx.rotate(-0.05 + Math.sin(o.run === undefined ? t * 2 : o.run * 2) * 0.04 - (stun ? 0.25 : 0)); blitSprite(this.sp('hel' + r.id, 40, 34, 20, 20, q => RAPTart.helmet(q, r.id), 2), 0, stun ? -3 : 0); ctx.restore(); ctx.restore(); ctx.restore(); ctx.restore();
    Lumen.lamp(r.x + 10, r.y - 54, r.dash > 0 ? 330 : 200, r.dash > 0 ? (r.id ? '#9cc4ff' : '#ffc060') : r.id ? '#c8dcff' : '#ffdcb8', r.dash > 0 ? 0.9 : st.k === 5 ? 0.8 : 0.36);
  },
  // Terry the pterodactyl, who carries raptors out of holes
  terry(st, r, t) { const s = r.save, D = RAPT.save, in1 = clamp(s.t / 0.24, 0, 1), out = 0, x = r.x - (1 - in1) * 340 + out, y = r.y - 118 - (1 - in1) * 260, f = Math.sin(t * 13); ctx.save(); if (in1 >= 1) for (const d of [-14, 12]) DPEN.rope([x + d * 0.6, y + 22, x + d * 0.9, (y + r.y) / 2 - 16, r.x + d, r.y - 56], 2.4); ctx.translate(x, y + f * 4); ctx.scale(2, 2); ctx.rotate(-0.12); const k = Math.round((f + 1) * 5); blitSprite(this.sp('ter' + k, 160, 150, 90, 78, q => DINO.ptero(q, { flap: k / 5 - 1, col: '#6f9a90' }), 2.2), 0, 0); ctx.restore(); if (s.t > D - 0.04) FX.leaves(r.x, r.y - 60, 3, ['#c9d8c4', '#6f9a90']); },
  rexDraw(st, V, t) {
    const x = st.rex, c = st.c; if (x.x < V.x - 420 || x.x > V.x + V.w + 400) return; ctx.fillStyle = 'rgba(10,6,16,0.4)'; ctx.beginPath(); ctx.ellipse(x.x - 10, x.y + 4, 170, 13, 0, 0, 6.3); ctx.fill();
    ctx.save(); ctx.translate(x.x - 70, x.y + 4); ctx.scale(0.86, 0.86); DINO.rex(ctx, { t, run: x.v > 40 ? x.run : undefined, jaw: x.jaw * (0.55 + 0.45 * Math.sin(t * 11)), head: 0.12 - x.jaw * 0.1, col: '#8f3f3c' }); ctx.restore(); Lumen.lamp(x.x + 40, x.y - 210, 330, '#ff8a4a', 0.7); if (x.jaw > 0.6 && Math.random() < 0.2) fxAdd({ kind: 'drop', x: x.x + 110, y: x.y - 190, vx: x.v * 0.6, vy: 40, life: 0.5, col: '#dff0e0', size: 2.4, grav: 700 });
  },
  // the start: a tall stone with the race painted on it, and a row of pebbles across the way
  startLine(st) { const c = st.c, x = RAPT.x0 + 104, y = c.land.y(x); blitSprite(this.sp('gate' + st.k, 200, 280, 100, 256, q => RAPTart.startStone(q, st.k), 1.3), x, y - 4); blitSprite(this.sp('line' + st.k, 60, 40, 30, 20, q => { for (const [X, Y, s] of [[13, -5, 9], [6, 0, 10], [-1, 5, 12], [-9, 11, 13]]) QB.rock(q, X, Y, s, { mid: st.k === 5 ? '#b08a72' : '#d8cfb8' }, s + st.k); }, 1.6), x - 26, y + 4); },
  // the finish: two ribs of a giant, one on either side of the way
  archAt(k, x, y) { const n = G.mst.k; blitSprite(this.sp('arch' + k + '|' + n, 420, 420, 210, 380, q => RAPTart.arch(q, k, n), 1.15), x, y); },
  home(st, part) {
    const c = st.c, x = c.len, y = c.land.y(x), t = st.t, V = Cam.view(); if (!part) { this.archAt(0, x, y - 6);
      const F = [['bronto', 560, 128, '#6f9a86'], ['trike', 236, 1.35, '#b5793f'], ['trike', 410, 1.2, '#8d7a96'], ['mam', 740, 0.8, '#8a5a3c']]; for (const [k, dx, s, col] of F) { const X = x + dx, Y = c.land.y(X) - 2, h = st.over !== false ? -Math.abs(Math.sin(t * 7 + dx)) * 11 : 0; if (X > V.x + V.w + 300) continue; ctx.save(); ctx.translate(X, Y + (k === 'bronto' ? 0 : h)); if (k === 'bronto') { ctx.scale(-1, 1); DINO.bronto(ctx, s, { t, col, chew: true, headA: st.over !== false ? Math.sin(t * 6) * 0.14 : 0 }); } else if (k === 'mam') { ctx.scale(-s, s); const f = st.over !== false ? 3 + Math.round(Math.sin(t * 5) * 3) : 0; blitSprite(this.sp('mam#8a5a3c' + f, 340, 290, 130, 272, q => DINO.mammoth(q, { col: '#8a5a3c', trunk: f / 6, mood: 'joy' }), 1.4), 0, 0); } else { ctx.scale(-s, s); DINO.trike(ctx, { col, mood: 'joy', head: Math.sin(t * 5 + dx) * 0.08 }); } ctx.restore(); } }
    else { this.archAt(1, x, y + 8); for (let i = 0; i < 7; i++) { const X = x + 210 + i * 54, h = st.over !== false ? Math.abs(Math.sin(t * 9 + i * 2)) * 16 : 0; ctx.save(); ctx.translate(X, c.land.y(X) + 26 - h); ctx.scale(-1.25, 1.25); blitSprite(this.sp('cf' + i % 3, 70, 50, 32, 42, q => DINO.compy(q, { run: 0.4, col: ['#7f9a5a', '#c08a48', '#6f9a9c'][i % 3] }), 1.6), 0, 0); ctx.restore(); } }
  },
  hud() {
    const st = G.mst, c = st.c; if (!c || !st.R.length) return; const w = 300, x0 = W / 2 - w / 2, y = H - 24, live = G.match && G.match.phase === 'live';
    ctx.fillStyle = 'rgba(16,18,26,0.62)'; rr(x0 - 16, y - 13, w + 50, 26, 13); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); ctx.stroke(); ctx.strokeStyle = 'rgba(255,226,140,0.8)'; ctx.lineWidth = 3; for (const p of c.plats) if (p.k !== 'slab') { ctx.beginPath(); ctx.moveTo(x0 + w * p.x0 / c.len, y - 4.5); ctx.lineTo(x0 + w * Math.min(1, p.x1 / c.len), y - 4.5); ctx.stroke(); }
    blitSprite(this.sp('goal', 30, 32, 15, 17, q => { for (const [w, col] of [[5, '#2a211c'], [2.8, '#e6dabb']]) for (const e of [-1, 1]) Quill.line(q, [e * 7, 10, e * 9.6, 0, e * 6, -8, e * -1.4, -11], w, col, { smooth: true, a: 0, b: 0.4, wob: 0 }); }, 2), x0 + w + 16, y);
    if (st.rex) { const u = clamp((st.rex.x - st.from) / (c.len - st.from), 0, 1); ctx.fillStyle = '#c23a30'; circle(x0 + w * u, y, 5); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); for (let i = 0; i < 3; i++) { ctx.moveTo(x0 + w * u - 4 + i * 3, y - 1); ctx.lineTo(x0 + w * u - 2.5 + i * 3, y + 3); ctx.lineTo(x0 + w * u - 1 + i * 3, y - 1); } ctx.fill(); }
    for (const r of st.R) { const u = clamp((r.x - st.from) / (c.len - st.from), 0, 1); ctx.fillStyle = '#14101e'; circle(x0 + w * u, y, 8); ctx.fill(); ctx.fillStyle = PCOL[r.id]; circle(x0 + w * u, y, 6.2); ctx.fill(); }
    if (!live) return; for (const r of st.R) if (!cpuOn(r.id)) { const b = st.k === 1 && c.bars.find(b => b.x0 > r.x && b.x0 - r.x < 300 && !b.up); if (b) HUD.prompt(r.id, 'down', 'duck'); else if (r.eggs && st.t - st.t0 > 3 && !st.stat.eggs[r.id] && (st.t % 6 < 2.6)) HUD.prompt(r.id, 'act', 'dash'); }
  },
};

/* ---------- sounds ---------- */
Object.assign(Sfx.extra, {
  rpGo() { this.tone(180, 0.5, 'sawtooth', 0.05, 420); this.tone(520, 0.4, 'square', 0.022, 900, 0.05); this.noise(0.3, { f: 1200, vol: 0.03 }); },
  rpHop(p) { this.tone(260 * p, 0.12, 'triangle', 0.05, 520 * p); this.noise(0.06, { f: 1400, vol: 0.016 }); },
  rpLand(p) { this.tone(130 * p, 0.08, 'sine', 0.07, 70); this.noise(0.05, { f: 700, vol: 0.022 }); },
  rpFlap(p) { for (let i = 0; i < 4; i++) this.noise(0.05, { f: 1500 + i * 120, vol: 0.02, delay: i * 0.09 }); this.tone(620 * p, 0.2, 'triangle', 0.024, 860 * p); },
  rpDash(p) { this.tone(220 * p, 0.34, 'sawtooth', 0.055, 760 * p); this.tone(760 * p, 0.2, 'square', 0.02, 1300 * p, 0.04); this.noise(0.36, { f: 1500, vol: 0.036 }); },
  rpNope(p) { this.tone(240 * p, 0.08, 'triangle', 0.03, 180 * p); },
  rpOof(p) { this.tone(420 * p, 0.2, 'triangle', 0.06, 150 * p); this.tone(180, 0.08, 'triangle', 0.08, 90); this.noise(0.09, { f: 800, vol: 0.03 }); },
  rpSmash() { this.noise(0.22, { f: 1100, vol: 0.05 }); this.tone(170, 0.14, 'square', 0.04, 60); this.tone(900, 0.05, 'triangle', 0.03, 400); },
  rpNear(p) { this.tone(1100 * p, 0.07, 'triangle', 0.028, 1700 * p); },
  rpPeep(p) { this.tone(1800, 0.07, 'square', 0.025, 2500); this.tone(2200, 0.08, 'triangle', 0.03, 1600, 0.08); },
  rpBoing(p) { this.tone(150 * p, 0.3, 'sine', 0.09, 620 * p); this.tone(300 * p, 0.2, 'triangle', 0.04, 900 * p, 0.03); },
  rpTrunk() { this.tone(180, 0.3, 'sawtooth', 0.045, 520); this.tone(270, 0.3, 'sawtooth', 0.03, 700, 0.04); this.noise(0.3, { f: 900, vol: 0.02 }); },
  rpWhoosh() { this.noise(0.5, { f: 2200, vol: 0.05 }); this.tone(260, 0.4, 'sine', 0.05, 1100); },
  rpSnow() { this.noise(0.2, { f: 2600, vol: 0.05 }); this.tone(200, 0.1, 'sine', 0.06, 90); },
  rpEgg(p) { [784, 988, 1318].forEach((f, i) => this.tone(f * p, 0.1, 'triangle', 0.045, null, i * 0.05)); },
  rpBerry(p, n = 0) { const f = 620 * Math.pow(1.0595, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][n] || 0); this.tone(f, 0.06, 'triangle', 0.034, f * 1.3); },
  rpLeap(p) { this.tone(240 * p, 0.8, 'triangle', 0.06, 1200 * p); this.noise(0.8, { f: 900, vol: 0.03 }); },
  rpSwoop(p) { this.tone(900 * p, 0.12, 'triangle', 0.035, 420 * p); this.tone(420 * p, 0.3, 'triangle', 0.045, 1100 * p, 0.1); this.noise(0.3, { f: 1700, vol: 0.028 }); },
  rpFrog(p) { this.tone(300 * p, 0.1, 'square', 0.03, 600 * p); this.tone(600 * p, 0.16, 'triangle', 0.05, 1200 * p, 0.08); },
  rpPow() { this.tone(260, 0.14, 'square', 0.05, 70); this.noise(0.18, { f: 1400, vol: 0.055 }); this.tone(1200, 0.08, 'triangle', 0.03, 600); },
  rpPlank() { this.noise(0.05, { f: 1200, vol: 0.022 }); this.tone(420, 0.05, 'triangle', 0.03, 260); },
  rpSplash() { this.noise(0.3, { f: 1500, vol: 0.05 }); },
  rpHot(p) { this.tone(700 * p, 0.3, 'square', 0.03, 1500 * p); this.noise(0.4, { f: 3200, vol: 0.04 }); },
  rpWhoops(p) { this.tone(900 * p, 0.55, 'triangle', 0.05, 240 * p); },
  rpTaxi() { this.tone(900, 0.14, 'sawtooth', 0.03, 1400); this.tone(1200, 0.2, 'sawtooth', 0.03, 800, 0.14); },
  rpMoo() { this.tone(130, 0.7, 'sawtooth', 0.035, 180); this.tone(196, 0.6, 'triangle', 0.04, 260, 0.05); },
  rpCrack() { this.noise(0.09, { f: 2400, vol: 0.07 }); this.noise(0.1, { f: 1500, vol: 0.05, delay: 0.12 }); this.tone(300, 0.08, 'square', 0.03, 120); },
  rpTimber() { this.noise(0.9, { f: 700, vol: 0.05 }); this.tone(160, 0.9, 'sawtooth', 0.03, 50); },
  rpThud() { this.tone(80, 0.4, 'sine', 0.16, 34); this.noise(0.4, { f: 420, vol: 0.09 }); this.noise(0.6, { f: 1800, vol: 0.03, delay: 0.06 }); },
  rpHerd() { for (let i = 0; i < 9; i++) this.tone(70 + (i % 3) * 12, 0.1, 'sine', 0.08, 44, i * 0.11); this.tone(240, 0.5, 'sawtooth', 0.03, 330, 0.1); },
  rpRoll() { this.noise(0.8, { f: 340, vol: 0.05 }); },
  rpIce() { this.noise(0.12, { f: 4200, vol: 0.045 }); [1568, 2093, 2637].forEach((f, i) => this.tone(f, 0.12, 'sine', 0.025, null, i * 0.03)); },
  rpFall() { this.tone(1400, 1, 'sine', 0.035, 260); },
  rpBoom() { this.tone(90, 0.4, 'sine', 0.14, 32); this.noise(0.5, { f: 500, vol: 0.09 }); },
  rpJet() { this.noise(0.5, { f: 1100, vol: 0.03 }); this.tone(110, 0.4, 'sawtooth', 0.025, 220); },
  rpSteam() { this.noise(0.6, { f: 3000, vol: 0.026 }); },
  rpRoar() { this.tone(150, 0.9, 'sawtooth', 0.08, 62); this.tone(97, 0.9, 'square', 0.04, 48, 0.03); this.noise(0.8, { f: 600, vol: 0.06 }); },
  rpChomp() { this.noise(0.08, { f: 2000, vol: 0.08 }); this.tone(140, 0.12, 'square', 0.07, 60); this.tone(240, 0.5, 'sawtooth', 0.04, 90, 0.1); },
  rpStomp() { this.tone(62, 0.18, 'sine', 0.09, 34); this.noise(0.08, { f: 260, vol: 0.03 }); },
  rpGate(p) { [392, 523, 659, 784].forEach((f, i) => this.tone(f * p, 0.22, 'triangle', 0.06, null, i * 0.08)); this.tone(196 * p, 0.5, 'sawtooth', 0.03, 392 * p); },
  rpPop(p) { this.tone(520 * p, 0.07, 'triangle', 0.05, 1100 * p); this.noise(0.05, { f: 1600, vol: 0.021 }); },
});
{
  const drums = { k: 'x..x..x.x..x..x.', s: '....x.......x...', h: 'x.xxx.xxx.xxx.xx', t: '..x...x...x..xx.' }, d2 = { k: 'x.x...x.x.x...x.', s: '....x..x....x.xx', h: 'xxxxxxxxxxxxxxxx', t: 'x..x..x.x..x..x.' };
  SONGS.raptorrun = { bpm: 164, vol: 0.26, root: 50, scale: 'mixo', form: ['A', 'A2', 'B', 'A2'], inst: { lead: 'marimba', bass: 'upright', comp: 'pluck', arp: 'pizz', pad: 'strings' }, bass: '0 . 0 4 0 . 6 4', comp: '. x . x x . x .', arp: '0 2 1 2 3 2 1 2', drums,
    sec: { A: { ch: [0, 0, 6, 3], lead: ['0 0 2 4 - 2 4 5', '4 - 2 0 - . 0 2', '3 3 5 8 - 5 6 5', '4 - 2 1 0 - . .'] }, A2: { ch: [0, 3, 6, 0], lead: ['7 7 6 4 - 6 7 9', '8 - 7 5 - . 3 5', '6 6 8 10 - 8 6 5', '4 2 4 6 7 - . .'] }, B: { ch: [3, 4, 0, 6], lead: ['10 - 9 7 5 - 7 9', '8 - 6 4 - . 4 6', '7 9 11 9 7 - 4 .', '6 - 5 3 1 3 5 6'], drums: d2 } } };
  SONGS.raptorrex = { bpm: 176, vol: 0.26, root: 45, scale: 'harmonic', form: ['A', 'B', 'A2', 'B'], inst: { lead: 'brass', bass: 'sawbass', comp: 'pluck', arp: 'marimba', pad: 'strings' }, bass: '0 0 . 0 0 . 0 1', comp: 'x . . x . . x .', arp: '0 1 2 1 0 1 3 2', drums: d2,
    sec: { A: { ch: [0, 0, 5, 4], lead: ['0 - . 0 2 - 1 0', '4 - . 4 5 - 4 2', '5 - 7 5 4 - 2 .', '4 - 6 8 6 - 4 .'] }, A2: { ch: [0, 3, 5, 4], lead: ['7 - 9 7 6 7 4 .', '3 5 7 5 3 - . .', '5 7 9 12 11 - 9 7', '8 - 6 4 6 - 8 .'] }, B: { ch: [5, 6, 0, 4], lead: ['9 - - 7 9 - 10 -', '11 - 9 - 8 - 6 -', '7 4 7 9 11 9 7 4', '6 - 8 - 11 - - .'] } } };
  MUSIC_BY_LEVEL['Raptor Race'] = 'raptorrun';
}
