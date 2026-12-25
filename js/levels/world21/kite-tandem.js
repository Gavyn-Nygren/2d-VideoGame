/* Pip & Bo - Level 21-2 Kite Tandem (team, World 21 Sky Kingdom). Rebuilt Dec 2026.

   The evening of the kite festival. One hero runs over the roofs of the hill town with the string (the runner, Pip), the
   other flies the kite at the end of it (the flyer, Bo). The same two jobs from start to finish, one long run:

   THE RUNNER is a normal hero (run, jump). Holding the action in the air holds the string: the kite carries them. They sink
     slowly, drift toward the kite, and rise while the flyer pulls up, as long as there is wind (KT.lift seconds, full
     again on firm ground or in a warm draught).
   THE FLYER flies anywhere within the string's length (KT.L). The action is a swoop: a dash that scatters crows and rips
     through washing. Anything else it hits tangles the kite for a moment: it drops, and so does whoever hangs on it.
     A runner who keeps running gets it up again sooner.
   A runner who falls is caught by the string and hauled back up (counts as a fall).

   The way (x in tiles): 0 Workshop Row; 89 Laundry Market (washing lines, crows, bouncy awnings); 187 Mill Hill (ride the
   sails up); 310 Lantern Canal (the flyer takes fire from a brazier to the paper lanterns, a lit one carries the runner up);
   404 the great dragon kite tears loose and chases the runner over the roofs; 562 the runner lands on its back: now the
   flyer leads the dragon through the masts of the harbour and the runner stamps out the sparks on its paper; 674 Festival
   Square: the flyer brings the three rope ends down, the runner ties them.
   MODES.kite.plan() tells the computer brain what comes next. What it is painted with: kite-art.js. */
'use strict';

const KT = {
  cols: 712, rows: 28, L: 235, lift: 1.4, sink: 112, rise: 160, fly: 305, dash: 640, water: 24 * T, harbour: 21.3 * T,
  // the roofs: [x, width, y, colour, house style]
  roofs: [
    [0, 24, 19, 0], [27, 14, 19, 1], [44, 12, 17, 2], [70, 16, 18, 3], [89, 12, 20, 4], [104, 14, 13, 0], [134, 18, 16, 1], [170, 14, 15, 2],
    [187, 10, 20, 3], [210, 12, 8, 4], [240, 8, 17, 0], [264, 12, 8, 1], [296, 14, 14, 2], [346, 10, 9, 3], [388, 12, 10, 4], [404, 18, 13, 0],
    [425, 14, 14, 1], [442, 10, 16, 2], [466, 12, 15, 3], [485, 10, 11, 4], [511, 10, 15, 0], [524, 8, 17, 1], [548, 14, 14, 2], [674, 38, 17, 3],
  ],
  chimneys: [[34, 19, 2], [78, 18, 2], [140, 16, 2], [146, 16, 3], [176, 15, 2], [303, 14, 2], [431, 14, 2], [471, 15, 2], [528, 17, 2]],   // [x, roof's y, height]
  awnings: [[99, 19, 84], [160, 20, 96], [481, 20, 84]],                      // [middle, y, width in px]: they bounce
  mills: [[203.5, 14.6, 5.5, 0.62, true], [256, 13.6, 5.5, 0.62, true], [286, 20.5, 6, 0.8, false]],   // [x, y, reach, speed, boards to ride on]
  drafts: [[62, 5, 19], [126, 4, 18], [231, 4, 19], [286, 2, 13], [459, 4, 20], [503, 3, 18], [540, 4, 20]],   // warm air from the kilns' chimneys: [x, top, foot]
  wash: [[108, 114, 7], [121, 129, 9], [150, 158, 8], [162, 168, 12], [246, 252, 8], [447, 455, 9], [514, 520, 9]],
  crows: [[92, 12, 2], [137, 8, 3], [181, 8, 3], [243, 9, 3], [299, 6, 3], [351, 2, 3]],
  bowls: [[307, 14], [322.6, 18.3], [332.6, 18.8], [342.6, 18.8], [352, 9], [368.6, 17.8], [380.1, 18.8]],   // fire bowls on a post: [x, y of its foot]. One beside every lantern, in reach of the string
  lanterns: [[319, 19.5, 9], [329, 20, 9], [339, 20, 8], [365, 19, 8], [376.5, 20, 9]],                 // [middle, y at rest, y when it has risen]
  part: [[89, 'Laundry Market', 'Swoop through the washing'], [187, 'Mill Hill', 'Ride the sails up'], [298, 'Lantern Canal', 'Carry fire from the bowl to the lanterns']],
  ride: { x0: 562, x1: 673, v: 232 },
  // the gaps to steer the dragon through: [x, top, foot] of the opening
  gates: [[588, 5, 15], [599, 8.4, 18], [610, 3.8, 13], [620.5, 7.6, 17.4], [631, 3.2, 12.4], [641.5, 7.6, 17.4], [652, 4, 13.8]],
  rings: [682, 689, 696],
  sky: [['midday', 0, 0], ['amber', 90, 150], ['sunset', 205, 262], ['moonlit', 322, 400]],     // [light, comes from x, is there at x]
  town: { back: [[313, 0], [335, 1], [344, 2], [370, 1], [383, 0]], sea: [[573, 1], [662, 0]] },   // house boats: [x, which]
};
const KT_HOUSE = KT.roofs.map(([x, w, y, k], i) => ({ i, x: x * T, y: y * T, w: w * T, d: (KT.rows - y) * T + 40, k, seed: i * 3 + 2 }));
const KT_LAND = Land.make(KT.cols, KT.rows, m => {
  for (const [x, w, y] of KT.roofs) m.fill(x, y, w, KT.rows - y, '%');
  for (const [x, y, h] of KT.chimneys) m.fill(x, y - h, 1, h, '%');
  m.put(4, 18, '1'); m.put(7, 18, '2'); m.put(706, 16, 'E');
});
(() => {
  const LV = LEVELS.find(l => l.name === 'Kite Tandem');
  for (const k of ['map', 'rooms', 'jobs', 'jobOf', 'jobSwap', 'ownStep', 'ownHUD', 'noFalls', 'roomWord', 'signs', 'howTo', 'legend', 'noTime']) delete LV[k];
  Object.assign(LV, KT_LAND, {
    mode: 'kite', drawn: true, big: true, loadScene: 'w21town', respawn: 'safe', passPartners: true, recordName: 'Kite Tandem 2', theme: { terrain: 'wood' }, noTiles: true, // (every roof is painted by the level: no wooden rim over the sky)
    cam: { zoom: 1, min: 0.8, look: 120, pad: [150, 74], y: 0.6, leash: false },
    act: { label: 'hold' },
    legend: ['<b>Pip</b> <kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>F</kbd> hold in the air: hang on the string', '<b>Bo</b> <kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> fly <kbd>/</kbd> swoop'],
    howTo: ['Pip runs the roofs. For a wide gap: jump and hold the string.', 'Bo flies ahead and pulls up to lift Pip. Swoop to scatter crows and washing.'],
    tip: 'Count it down for the wide gaps: Bo in front first, then Pip jumps.',
    signs: [{ x: 13 * T, y: 19 * T, text: 'Run, and it flies!', post: true }, { x: 47.4 * T, y: 17 * T, text: 'Jump and hold on.\nKite: pull up!', post: true }],
  });
})();
Object.assign(Sfx.extra, {
  ktUp() { this.noise(0.4, { f: 400, to: 1500, vol: 0.05 }); this.tone(330, 0.3, 'triangle', 0.05, 660); },
  ktGrab() { this.noise(0.07, { f: 1900, to: 900, vol: 0.05 }); this.tone(420, 0.09, 'triangle', 0.05, 560); },
  ktDash() { this.noise(0.24, { f: 900, to: 2600, vol: 0.075 }); },
  ktTangle() { this.noise(0.22, { f: 1500, to: 300, vol: 0.1 }); this.tone(320, 0.26, 'sawtooth', 0.04, 110); },
  ktCaw() { this.tone(520, 0.12, 'sawtooth', 0.03, 340); this.tone(480, 0.14, 'sawtooth', 0.03, 300, 0.16); },
  ktBoing() { this.tone(180, 0.26, 'sine', 0.13, 520); this.noise(0.06, { f: 700, vol: 0.04 }); },
  ktFire() { this.noise(0.4, { f: 500, to: 1300, vol: 0.075 }); },
  ktRoar() { this.tone(150, 0.7, 'sawtooth', 0.07, 70); this.tone(226, 0.5, 'square', 0.035, 120); this.noise(0.7, { f: 900, to: 200, vol: 0.11 }); },
  ktSnap() { this.noise(0.09, { f: 3200, to: 700, vol: 0.14 }); this.tone(170, 0.12, 'square', 0.05, 80); },
  ktFizz() { this.noise(0.5, { f: 1500, to: 4200, vol: 0.022 }); },
  ktBang() { this.noise(0.3, { f: 620, to: 90, vol: 0.09 }); this.noise(0.5, { f: 3600, to: 1800, vol: 0.016, at: 0.12 }); },
  ktStamp() { this.noise(0.12, { f: 2200, to: 500, vol: 0.07 }); this.tone(260, 0.07, 'triangle', 0.06, 160); },
  ktTie() { this.tone(392, 0.1, 'triangle', 0.08); this.tone(523, 0.1, 'triangle', 0.08, null, 0.1); this.tone(784, 0.24, 'triangle', 0.08, null, 0.2); },
});

/* ---------- the level ---------- */
const KT_BLANK = { left: false, right: false, jump: false, down: false, up: false, act: false };
const ktRoof = cx => KT.roofs.find(([x, w]) => cx >= x * T - 4 && cx <= (x + w) * T + 4) || null;
MODES.kite = {
  medals: { bronze: 'Reach Festival Square', goals: [{ key: 'time', gold: 230, silver: 370 }, { key: 'oops', gold: 8, silver: 20, word: 'fall or tangle', words: 'falls and tangles' }, { key: 'stars', gold: 0.5, more: true, pct: true, word: 'the stars' }] },
  medalValues: () => ({ oops: G.falls + G.mst.tangles, stars: Pickups.got / Math.max(1, Pickups.total) }),
  setup(st) {
    const R = G.players[0], K = G.players[1];
    Object.assign(st, {
      run: R, fly: K, phase: 'start', t: 0, lift: KT.lift, hang: false, hangT: 0, dash: 0, cd: 0, dv: [1, 0], tan: 0, fire: 0, tangles: 0, haul: null, sway: 0, look: 0, part: 0, seen: {}, crows: [], fw: [], fwT: 1, embers: [], emT: 3, ang: 0, tail: [], ropes: [], tied: 0, swoop: null, swT: 6, vK: [0, 0], safe: null,
      awn: KT.awnings.map(([x, y, w]) => Movers.add({ x: x * T - w / 2, y: y * T, w, h: 10, thin: true, kind: 'awning', dip: 0 })),
      mills: KT.mills.map(([x, y, r, v, boards], i) => ({ x: x * T, y: y * T, r: r * T, v, a: i * 0.7, boards: boards ? [0, 1, 2, 3].map(k => Movers.add({ x: 0, y: 0, w: 58, h: 10, thin: true, kind: 'sail', k })) : [] })),
      lan: KT.lanterns.map(([x, y, y1]) => Movers.add({ x: x * T - 56, y: y * T, w: 112, h: 11, thin: true, kind: 'lantern', y0: y * T, y1: y1 * T, lit: 0, k: 0 })),
      wash: KT.wash.map(([x0, x1, y], i) => ({ x0: x0 * T, x1: x1 * T, y: y * T, i, off: 0 })), flocks: KT.crows.map(([x, y, n]) => ({ x: x * T, y: y * T, n, gone: false })),
      gates: KT.gates.map(([x, a, b]) => ({ x: x * T, a: a * T, b: b * T, hit: false, done: false })),
      dr: { st: 'sleep', x: 412 * T, y: 8.6 * T, a: 0, jaw: 0, hist: [], v: 0, t: 0, bite: 0, shake: 0, calm: 0 }, saddle: Movers.add({ x: 0, y: 0, w: 64, h: 12, kind: 'saddle', off: true }),
    });
    Pools.add({ x: 306 * T, y: KT.water, w: 40 * T, h: 6 * T, kind: 'water' }); Pools.add({ x: 356 * T, y: KT.water, w: 32 * T, h: 6 * T, kind: 'water' }); Pools.add({ x: 562 * T, y: KT.harbour, w: 112 * T, h: 9 * T, kind: 'water' });
    for (let k = 0; k < 90; k++) st.dr.hist.push([412 * T - k * 6, 8.6 * T + Math.sin(k * 0.12) * 26]);
    const D = G.level.door; if (D) { st.doorY = D.y; D.y = -4000; } // the way out opens when the dragon is tied
    this.dress(st); this.stars(); this.sails(st, 0);
  },
  // stars: over the roofs for the runner, higher up for the kite, and along the way across every wide gap
  stars() {
    const add = (x, y) => Pickups.add('star', x * T, y * T);
    for (const [x, y] of [[16, 13], [18, 12.4], [20, 13], [34.5, 14.4], [48, 9], [50, 8.4], [52, 9], [78.5, 13.6], [75, 9], [77, 8.4], [99, 13], [99, 10], [108, 5], [111, 4.4], [114, 5], [140.5, 11.6], [146.5, 10.6], [150, 5.6], [154, 5.6], [176.5, 11], [190, 12], [203.5, 6], [207, 5], [216, 5], [250, 5.4], [256, 4.6], [270, 5], [303.5, 9.6], [319, 6], [329, 5.4], [339, 5], [351, 5], [365, 5], [376.5, 5.4], [392, 6], [431.5, 9.6], [446, 13], [471.5, 10.6], [481, 11], [481, 8], [490, 8], [515, 12], [528.5, 12.6], [553, 11], [556, 10.4]]) add(x, y);
    for (const [x0, x1, y0, y1, up] of [[57, 69, 13, 14, 3], [119, 133, 9, 12, 2.4], [153, 169, 13, 11, 4], [223, 239, 6, 13, 1], [277, 295, 6, 11, 2], [453, 465, 12, 12, 3], [496, 510, 9, 12, 2.6], [533, 547, 13, 11, 3]]) for (let i = 0; i < 5; i++) { const u = (i + 0.5) / 5; add(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * 3.14) * up); }
    for (let i = 0; i < KT.gates.length; i++) { const [x, a, b] = KT.gates[i]; for (let k = -1; k <= 1; k++) add(x + k * 1.7, (a + b) / 2 - 1.2 - Math.abs(k) * 0.3); }
  },
  // whatever hangs, hangs from a post, a wall or a balloon; whatever stands in a gap reaches down to the street or the water
  dress(st) {
    const P = (l, x, y, box, key, paint, o) => Props.add(l, x * T, y * T, box, key, paint, o), foot = x => { const r = ktRoof(x * T); return r ? r[2] : KT.rows + 1; }; this.lofts = [];
    const loft = (x, y, w, h, k, seed) => { this.lofts.push([x * T, y * T, w, h, k, seed]); P('back', x, y, [-w / 2 - 18, -h - 70, w / 2 + 18, 4], 'ktLoft' + seed, c => KTart.loft(c, w, h, k, seed)); }, folk = (x, y, k, o) => P('mid', x, y, [-26, -60, 26, 6], 'f', (c, t, q) => SkyFolk.folk(c, t * (o && st.tied >= 3 ? 1.6 : 1) + k, { k, look: Math.sin(t * 0.4 + k * 2) , up: o ? undefined : Math.max(0, Math.sin(t * 0.7 + k * 1.9) * 3 - 2) }), { live: true, w: 30, i: k });
    // the kilns stand in the gaps, the mill at 286 has the baker's chimney behind it
    for (const [x, , b] of KT.drafts) P('back', x, b, [-40, -4, 40, (KT.rows - b) * T + 30], 'ktKiln' + b, c => KTart.kiln(c, (KT.rows - b) * T + 40));
    KT.mills.forEach(([x, y], i) => { const h = (KT.rows - y) * T + 40; P('back', x, y, [-100, -124, 100, h], 'ktMill' + i, c => KTart.tower(c, h, i % 2)); });
    KT.roofs.forEach(([x, w, y, k], i) => {
      if (w > 9 && i !== 23 && i !== 15) loft(x + w * (i % 2 ? 0.7 : 0.34) + (i ? 0 : 7), y, Math.min(170, 70 + (i * 37) % 90), 66 + (i * 23) % 46, (k + 2) % 5, i + 2);
      if (w > 8 && i !== 23) for (const [dx, q] of [[1.4, i % 4], [w - 1.6, (i + 1) % 4]]) P('mid', x + dx, y, [-28, -66, 28, 3], 'ktPot' + q, c => KTart.pot(c, q));
      if (w > 11 && i > 0 && i !== 23) { let X = x + w * 0.5; const full = [...KT.chimneys.map(q => q[0] + 0.5), 50.4]; while (full.some(q => Math.abs(q - X) < 2)) X += 0.5; folk(X, y, i); } // (not behind a chimney or a sign)
      // the festival's lamps: strings over every gap, from post to post
      const n = KT.roofs[i + 1]; if (!n || n[0] - x - w > 26) return; const x0 = (x + w - 0.6) * T, dx = (n[0] + 0.6) * T - x0, dy = (n[2] - y) * T;
      for (const [a, b] of [[x + w - 0.6, y], [n[0] + 0.6, n[2]]]) P('back', a, b, [-10, -120, 10, 4], 'ktLPost', c => KTart.post(c, 104)); Props.add('back', x0, (y - 3.3) * T, [-8, Math.min(0, dy) - 8, dx + 8, Math.max(0, dy) + 150], 'ktLine' + i, (c, t, q) => this.lampLine(q, t), { live: true, dx, dy, i });
    });
    for (const [x, y, h] of KT.chimneys) { const k = ktRoof((x + 0.5) * T)[3]; P('mid', x, y, [-6, -h * T - 16, 38, 1], 'ktChim' + h + k, c => KTart.chimney(c, h * T, k)); }
    // the kite makers' roof
    P('back', 4.6, 19, [-134, -200, 134, 4], 'ktShop', c => KTart.shop(c)); for (const [x, a] of [[17.6, 1], [32, 0], [74, 1]]) P('back', x, foot(x), [-46, -96, 46, 3], 'ktRack' + a, c => KTart.rack(c, a)); for (const [x, k] of [[9.2, 0], [1.6, 1], [19.6, 2], [21.8, 3]]) folk(x, 19, k);
    // canal and harbour
    for (const [x, y] of KT.bowls) { if (y > 16) P('back', x, y, [-20, -8, 20, (24.6 - y) * T], 'ktPile' + y, c => KTart.pile(c, (24.6 - y) * T)); P('mid', x, y, [-34, -128, 34, 3], 'ktBowl', c => KTart.bowl(c)); }
    KT.lanterns.forEach(([x, y]) => { const h = (24 - y) * T - 82; P('back', x, 24, [-86, -h - 8, 86, 12], 'ktPunt' + Math.round(h), c => KTart.punt(c, h)); });
    for (const [x, k] of KT.town.back) P('back', x, 24, [-156, -128, 156, 40], 'ktBarge' + k, c => KTart.barge(c, k), { sway: 1 }); for (const [x, k] of KT.town.sea) P('back', x, KT.harbour / T, [-156, -128, 156, 40], 'ktBarge' + k, c => KTart.barge(c, k), { sway: 1 });
    // washing hangs between two poles; each stands on the roof under it or down in the lane
    for (const w of st.wash) for (const x of [w.x0 / T, w.x1 / T]) { const h = Math.round((foot(x) - w.y / T) * T); P('back', x, w.y / T, [-9, -14, 9, h + 2], 'ktPole' + h, c => { QB.beam(c, 0, h, 0, -7, 6, '#7a553c', 3); QB.ball(c, 0, -9, 3.6, '#c99a3e', 2); }); }
    P('back', 413, 13, [-284, -220, 284, 4], 'ktStage', c => KTart.stage(c)); Props.add('back', 413 * T - 250, 13 * T - 176, [-6, -6, 506, 80], 'ktFlags', (c, t) => BLart.bunting(c, t, { w: 500, sag: 40, dy: 0 }), { live: true });
    // Festival Square
    P('back', 703, 17, [-92, -556, 92, 4], 'ktBells', c => KTart.belfry(c)); for (const [x, k] of [[678.6, 0], [692.6, 1]]) P('back', x, 17, [-92, -146, 92, 5], 'ktTent' + k, c => BLart.marquee(c, k, 0.74));
    [676, 677.6, 680, 685.4, 686.8, 692.2, 693.6, 698.4, 699.8].forEach((x, i) => folk(x, 17, i, true));
  },
  lampLine(q, t) {
    const n = Math.max(3, Math.round(Math.hypot(q.dx, q.dy) / 52)), night = this.night(G.mst), z = reduceMotion ? 0 : 1, sag = 24 + q.dx * 0.06, at = u => [q.dx * u, q.dy * u + 4 * u * (1 - u) * sag]; Quill.bare(() => { ctx.strokeStyle = '#4a372a'; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.beginPath(); for (let k = 0; k <= 18; k++) ctx.lineTo(...at(k / 18)); ctx.stroke(); });
    for (let k = 1; k < n; k++) { const [x, y] = at(k / n), i = (k + q.i) % 4; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.6 * z + k + q.i) * 0.09); for (const l of night > 0.02 ? [0, 1] : [0]) { ctx.save(); if (l) ctx.globalAlpha *= night; KTart.put('ktLamp' + i + l, 34, 52, 17, 4, c => KTart.lamp(c, i, l), 1.4); ctx.restore(); } ctx.restore(); if (night > 0.05 && k % 2) Lumen.lamp(q.x + x, q.y + y + 20, 74, ['#e0683c', '#e6b45c', '#7fc0b0', '#e69a74'][i], 0.42 * night); }
  },
  night: st => clamp((st.look - 215) / 60, 0, 1),

  // ---------- what comes next for the runner (the brain and the prompts read it)
  plan(st) {
    const p = st.run, cx = p.x + p.w / 2, fy = p.y + p.h, i = KT.roofs.findIndex(([x, w]) => cx < (x + w) * T + 6), r = KT.roofs[i]; if (!r) return null;
    const on = cx > r[0] * T - 10, n = on ? KT.roofs[i + 1] : r, here = on ? r : KT.roofs[i - 1]; if (!n || !here) return null;
    const e = (here[0] + here[1]) * T, gap = n[0] * T - e, up = here[2] * T - n[2] * T;
    return { i: on ? i : i - 1, e, gap, up, x: n[0] * T, y: n[2] * T, on, fly: gap > 4.4 * T || up > 3.1 * T, cx, fy };
  },
  hand(st) { const p = st.run; return [p.x + p.w / 2 + (st.hang ? 0 : p.face * 9), p.y + (st.hang ? -8 : 6)]; },
  tangle(st, word, x, y) {
    const k = st.fly; if (st.tan > 0 || st.safeT > 0 || st.haul) return; st.tan = 1.5; st.tangles++; st.dash = 0; st.fire = 0; st.hang = false;
    Sfx.play('ktTangle'); FX.word(word, k.x + 11, k.y - 26, '#ff9a7a', 26); FX.shards(k.x + 11, k.y + 13, 10, ['#ffd447', '#ffffff', '#5aa6e8']); FX.hit(x === undefined ? k.x + 11 : x, y === undefined ? k.y + 13 : y, { k: 0.6 }); rumble(k.id, 0.6, 0.4, 200);
  },
  // a fair wind for whoever misses the same roof three times (later in the level, if that happens often, after the first miss): the lift
  // lasts longer, the runner sinks slower, and the wind pulls up and across by itself when the kite doesn't. It ends behind the next roof
  fair: st => st.gust !== undefined && Math.abs(st.gust - st.missX) < 9 * T && Math.abs(st.run.x - st.gust) < 34 * T,
  // the runner fell: the string holds, and up they come
  fell(st, wet) {
    const p = st.run; if (st.haul || st.phase === 'won') return; G.falls++; if ((st.dr.st === 'round' || st.dr.st === 'land') && !(st.safe && st.safe.x > 670 * T)) st.safe = { x: 677 * T, y: 17 * T - PH }; const s = st.phase === 'ride' ? null : st.safe || { x: 4 * T, y: 18 * T };
    if (s) { st.miss = Math.abs(s.x - (st.missX || 0)) < 9 * T ? (st.miss || 0) + 1 : 1; st.missX = s.x; if (st.miss === ((st.gusts || 0) > 2 ? 1 : 3)) { st.gusts = (st.gusts || 0) + 1; st.gust = s.x; HUD.say('A fair wind! Jump and hold on.', 2.4); } }
    st.haul = { t: 0, x: p.x, y: p.y, s: s && s.kind ? null : s, m: s && s.kind ? s : null }; st.hang = false; st.tan = 0; st.lift = KT.lift; Sfx.play(wet ? 'splash' : 'ktGrab'); if (wet) { FX.splash(p.x + 11, p.x > KT.ride.x0 * T - 200 ? KT.harbour : KT.water, 1.4); Pools.wave(p.x + 11, 320); } FX.word(wet ? 'Splash!' : 'Got you!', p.x + 11, p.y - 40, '#ffffff', 26); fxShake(0.25); rumble(p.id, 0.6, 0.3, 180);
  },
  bang(st, x, y, k = 1, quiet) { st.fw.push({ x, y, t: 0, r: 110 * k, col: ['#e58a56', '#e6c25c', '#7fc0b4', '#d99aa6', '#a9b6e0'][st.fw.length * 3 % 5], s: Math.floor(x) % 7 }); if (!quiet) Sfx.play('ktBang'); },

  // ---------- before they move
  pre(dt) {
    if (!Cam.box) Cam.lock({ x: 0, y: -2.5 * T, w: Cam.mapW(), h: Cam.mapH() + 2.5 * T }); // (a little sky over the top row: a kite up there stays whole in the picture)
    const st = G.mst, R = st.run, K = st.fly; st.t += dt; st.safeT = Math.max(0, (st.safeT || 0) - dt);
    if (st.inR) { R.input = st.inR; st.inR = null; } if (st.inK) { K.input = st.inK; st.inK = null; }
    this.sails(st, dt);
    for (const m of st.lan) { m.lit = Math.max(0, m.lit - dt); const on = R.onMover === m; if (m.lit > 0 && on) m.up = true; if (!(m.lit > 0)) m.up = false; m.k = approach(m.k, m.up ? 1 : 0, dt * (m.up ? 1.6 : 0.8)); const y = m.up ? Math.max(m.y1, m.y - 96 * m.k * dt) : Math.min(m.y0 + Math.sin(st.t * 1.3 + m.x) * 4, m.y + 60 * dt); Movers.to(m, m.x, y); }
    this.dragon(st, dt); this.kite(st, dt); this.runner(st, dt);
  },
  sails(st, dt) { for (const m of st.mills) { m.a += m.v * dt; m.boards.forEach((b, k) => { const a = m.a + k * 1.5708; Movers.to(b, m.x + Math.cos(a) * m.r - b.w / 2, m.y + Math.sin(a) * m.r); }); } },
  kite(st, dt) {
    if (st.phase === 'won') return; // down on their own feet
    const K = st.fly, R = st.run, inp = K.input; st.inK = inp; K.input = KT_BLANK; K.pendingJump = false; const act = K.pendingAct; K.pendingAct = false;
    if (st.phase === 'start') { // on the launching rack until the runner runs
      K.vx = 0; K.vy = -PHYS.g * dt; K.carryVx = 0; if (R.vx > 150 || R.x > 10 * T) { st.phase = 'fly'; st.vK = [160, -330]; Sfx.play('ktUp'); Sfx.play('roundWin'); FX.word('Up it goes!', K.x + 11, K.y - 30, C.gold, 34); FX.smoke(K.x + 11, K.y + 24, 8); confetti(K.x, K.y - 20, 30); Cam.punch(0.05); } return;
    }
    const v = st.vK, ride = st.phase === 'ride', base = ride ? st.dr.v : 0; st.cd = Math.max(0, st.cd - dt);
    if (st.tan > 0) { st.tan -= dt * (Math.abs(R.vx) > 120 || ride ? 1.35 : 0.8); v[0] = approach(v[0], base * 0.9, 700 * dt); v[1] = approach(v[1], ride ? 0 : 230, 900 * dt); st.ang += dt * 9 * (st.tan > 0.4 ? 1 : 0); if (st.tan <= 0) { st.safeT = 1; v[1] = -260; Sfx.play('ktUp'); st.ang = 0; } }
    else {
      const ax = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), ay = (inp.down ? 1 : 0) - (inp.up || inp.jump ? 1 : 0), n = ax && ay ? 0.76 : 1, bob = Math.sin(st.t * 2.1) * 16;
      if (act && st.cd <= 0) { st.dash = st.ropes.some(r => r.held) ? 0.05 : 0.24; /* (a rope is heavy) */ st.cd = 1; st.dv = ax || ay ? [ax * n, ay * n] : [K.face, 0]; Sfx.play('ktDash'); FX.ring(K.x + 11, K.y + 13, 40, '#ffffff', 3); if (st.hang) { R.vx += st.dv[0] * 70; if (st.dv[1] < 0) R.vy = Math.min(R.vy, -300); } }
      if (st.dash > 0) { st.dash -= dt; v[0] = st.dv[0] * KT.dash + base; v[1] = st.dv[1] * KT.dash; if (Math.random() < dt * 60) FX.trail(K, 'rgba(255,255,255,0.7)'); }
      else { v[0] = approach(v[0], base + ax * KT.fly * n, (ax ? 2100 : 1100) * dt); v[1] = approach(v[1], ay * KT.fly * n + (ay ? 0 : bob), 2100 * dt); }
      if (ax) K.face = ax;
    }
    for (const [x, a, b] of KT.drafts) if (Math.abs(K.x + 11 - x * T) < 46 && K.y > a * T && K.y < b * T) { v[1] = Math.min(v[1], v[1] - 900 * dt); if (st.lift < KT.lift - 0.1) { st.lift = KT.lift; if (st.warm !== x) { st.warm = x; Sfx.play('ktUp'); FX.word('Warm wind!', K.x + 11, K.y - 26, '#fff0c0', 20); } } }
    if (K.y < 0.6 * T) v[1] = Math.max(v[1], 40); if (K.y > 23.4 * T) v[1] = Math.min(v[1], -60);
    K.grounded = false; K.dropT = 0.1; K.jumping = false; K.stun = 0; K.vx = v[0]; K.carryVx = v[0]; K.vy = v[1] - PHYS.g * dt;
  },
  // the string: never longer than KT.L (from the runner's hand, or from the dragon's nose)
  string(st) {
    const K = st.fly; if (st.phase === 'start' || st.phase === 'won') return; const [hx, hy] = st.phase === 'ride' ? [st.dr.x + 60, st.dr.y - 20] : this.hand(st), dx = K.x + 11 - hx, dy = K.y + 8 - hy, d = Math.hypot(dx, dy); st.dist = d; if (d <= KT.L) return;
    const k = KT.L / d, mx = dx * k - dx, my = dy * k - dy; if (d > KT.L + 46) { K.x += mx; K.y += my; } else { moveX(K, mx, true); moveY(K, my, true); }
    for (const [x, w, y] of KT.roofs) if (K.x + PW > x * T + 2 && K.x < (x + w) * T - 2 && K.y + PH > y * T + 3) K.y = y * T - PH - 1; // (pulled through a corner: up on the roof, never inside a house)
    const nx = dx / d, ny = dy / d, v = st.vK, out = v[0] * nx + v[1] * ny; if (out > 0) { v[0] -= nx * out; v[1] -= ny * out; }
  },
  runner(st, dt) {
    const p = st.run, K = st.fly, inp = p.input, h = st.haul;
    if (h) { // up on the string
      st.inR = inp; p.input = KT_BLANK; p.pendingJump = false; h.t += dt * (K.input !== KT_BLANK || !st.inK ? 1 : st.inK.up || st.inK.jump ? 1.5 : 1); const u = clamp((h.t - 0.25) / 0.95, 0, 1), e = u * u * (3 - 2 * u), s = h.s || (h.m ? { x: h.m.x + 45, y: h.m.y - PH } : this.seat(st)), y0 = Math.min(h.y, st.phase === 'ride' ? 21 * T : 25 * T);
      p.x = h.x + (s.x - h.x) * e; p.y = y0 + (s.y - 26 - y0) * Math.min(1, e * 1.25) - Math.sin(u * 3.14) * 46; p.vx = 0; p.vy = -PHYS.g * dt; p.carryVx = 0; p.grounded = false; p.offT = 0.05; p.face = s.x > h.x ? 1 : -1;
      const kx = p.x + 40, ky = p.y - 150; st.vK[0] = clamp((kx - K.x) * 4, -1100, 1100) + (st.phase === 'ride' ? st.dr.v : 0); st.vK[1] = clamp((ky - K.y) * 4, -900, 900); if (u >= 1) { st.haul = null; p.offT = 0; st.safeT = 0.8; Sfx.play('land'); } return;
    }
    const was0 = st.hang, can = p.alive && st.tan <= 0 && st.phase === 'fly', fair = this.fair(st), up = st.inK && (st.inK.up || st.inK.jump) || fair && was0 && !(st.inK && st.inK.down), was = was0;
    if (p.grounded) { st.lift = Math.min(KT.lift * (fair ? 1.5 : 1), st.lift + dt * 3.2); if (p.onMover && p.onMover.kind === 'lantern') st.safe = p.onMover; else if (p.tileGround && G.safe && G.safe[p.id]) { const c = p.x + 11, r = ktRoof(c); if (r && c > r[0] * T + 30 && c < (r[0] + r[1]) * T - 34 && Math.abs(p.y + p.h - r[2] * T) < 2) st.safe = { x: p.x, y: p.y }; } }
    st.hang = can && inp.act && (!p.grounded || (up && st.lift > 0.2)) && !(p.vy < -220 && !was);
    if (!st.hang) { st.hangT = 0; if (p.grounded) st.wallT = 0; return; }
    if (!was) { Sfx.play('ktGrab'); FX.ring(p.x + 11, p.y - 6, 22, '#ffe08a', 2); }
    // pulled against a wall: they walk up it while the kite pulls, with or without wind
    const wx = K.x - p.x < -40 ? p.x - 5 : p.x + p.w + 5; st.wallT = Math.abs(p.vx) < 5 && '%#'.includes(tile(Math.floor(wx / T), Math.floor((p.y + 14) / T))) ? (st.wallT || 0) + dt : 0; if (st.wallT > 0.35 && st.lift < 0.2) st.lift = 0.2;
    st.hangT += dt; st.inR = inp; p.input = KT_BLANK; p.pendingJump = false; p.pendingAct = false;
    const rise = up && st.lift > 0; if (rise) { st.lift -= dt; if (st.lift <= 0) FX.word('Out of wind!', p.x + 11, p.y - 24, '#dfe8ff', 17); }
    const vy = rise ? -KT.rise : st.inK && st.inK.down ? 200 : KT.sink * (fair ? 0.6 : 1), tx = Math.max(fair && !(st.inR.left) ? 130 : -238, clamp((K.x - p.x) * 2.3, -238, 238)); p.grounded = false; p.offT = 0.03; p.jumping = false; p.coyote = 0;
    p.vx = approach(p.vx, tx, 900 * dt); p.carryVx = p.vx; p.vy = approach(p.vy, vy, (p.vy > vy ? 1900 : 1500) * dt) - PHYS.g * dt; if (Math.abs(p.vx) > 30) p.face = p.vx > 0 ? 1 : -1;
  },
  // ---------- the dragon
  body(st, d) { const h = st.dr.hist, i = clamp(d / 6, 0, h.length - 1.01), k = Math.floor(i), f = i - k, a = h[k], b = h[k + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; },
  seat(st) { const [x, y] = this.body(st, 190); return { x: x - 11, y: y - 31 - PH }; },
  // the line of its back at x, or null
  backAt(st, x) { const h = st.dr.hist; if (!h.length || x > h[7][0] - 22 || x < h[Math.min(h.length - 1, 66)][0]) return null; for (let k = 7; k < Math.min(h.length - 1, 67); k++) if (h[k][0] >= x && h[k + 1][0] < x) { const f = (h[k][0] - x) / (h[k][0] - h[k + 1][0]); return h[k][1] + (h[k + 1][1] - h[k][1]) * f - 31; } return null; },
  // (it turns in a bow, never on the spot: a slow dragon that spun round would fold its own neck)
  steer(st, tx, ty, v, turn, dt) { const d = st.dr, a = Math.atan2(ty - d.y, tx - d.x); turn = Math.min(turn, d.v / 95); let q = a - d.a; while (q > 3.1416) q -= 6.2832; while (q < -3.1416) q += 6.2832; d.a += clamp(q, -turn * dt, turn * dt); d.v = approach(d.v, v, 420 * dt); d.x += Math.cos(d.a) * d.v * dt; d.y += Math.sin(d.a) * d.v * dt; },
  dragon(st, dt) {
    const d = st.dr, R = st.run, K = st.fly, px = R.x + 11, ox = d.x, oy = d.y; d.t += dt; d.bite = Math.max(0, d.bite - dt); d.shake = Math.max(0, d.shake - dt); d.jaw = approach(d.jaw, d.st === 'chase' ? (px - d.x < 420 ? 0.55 + 0.45 * Math.sin(d.t * 7) : 0.3) : d.st === 'wake' ? 1 : 0.12, dt * 4); st.saddle.off = d.st !== 'ride' && d.st !== 'land';
    if (d.st === 'sleep') { d.y = 8.6 * T + Math.sin(d.t * 1.2) * 5; if (px > 405 * T && st.phase === 'fly') { d.st = 'wake'; d.t = 0; Cam.show(399 * T, 0, 30 * T, 17 * T, 2.6); Sfx.play('ktFizz'); } }
    else if (d.st === 'wake') {
      if (d.t > 0.5 && !d.pop) { d.pop = 1; this.bang(st, 409 * T, 6 * T, 0.9); this.bang(st, 417 * T, 5 * T, 0.7); fxShake(0.3); } if (d.t > 0.95 && d.pop === 1) { d.pop = 2; Sfx.play('ktSnap'); FX.word('SNAP!', 412 * T, 5.4 * T, '#ffffff', 38); FX.shards(412 * T, 7 * T, 16, ['#e8d3a0', '#c8a870']); hitStop(0.06); }
      if (d.t > 1.35 && d.pop === 2) { d.pop = 3; Sfx.play('ktRoar'); fxShake(0.6); Cam.punch(0.06); }
      if (d.t > 1.2) { this.steer(st, 398 * T, -9 * T, 430, 4.4, dt); } if (d.t > 3.2) { d.st = 'chase'; d.t = 0; d.x = Math.min(px - 640, 412 * T); d.y = 11 * T; d.a = 0; d.v = 200; d.hist = []; for (let k = 0; k < 90; k++) d.hist.push([d.x - k * 6, d.y + Math.sin(k * 0.12) * 30]); HUD.chapter('The Loose Dragon', 'Run! It thinks you are the tail'); Sfx.play('ktRoar'); }
    } else if (d.st === 'chase' && d.away) { // it has shot past them (they fell and were carried back): up and round, and it comes from behind again
      d.away += dt; this.steer(st, d.x + 260, -30 * T, 470, 4.4, dt); if (d.away > 2.7 && !st.haul) { d.away = 0; d.x = px - 660; d.y = 10 * T; d.a = 0; d.v = 200; d.hist = []; for (let k = 0; k < 90; k++) d.hist.push([d.x - k * 6, d.y + Math.sin(k * 0.12) * 30]); Sfx.play('ktRoar'); }
      if (px > KT.ride.x0 * T - 150 && R.grounded && !st.haul) { d.st = 'under'; d.t = 0; d.away = 0; }
    } else if (d.st === 'chase') {
      if (d.x > (st.haul && (st.haul.s || st.haul.m) ? (st.haul.s || st.haul.m).x - 200 : px + 70)) { d.away = 0.01; Sfx.play('ktFizz'); }
      const gapX = px - d.x, tx = px, ty = (st.haul && st.haul.s ? st.haul.s.y : R.y) - 26 + Math.sin(d.t * 2.3) * 64, v = d.bite > 0 ? 70 : gapX > 760 ? 330 : gapX > 430 ? 212 : gapX > 240 ? 176 : 158; this.steer(st, tx, ty, v, 1.7, dt); if (Math.cos(d.a) < 0.35) d.a = Math.sign(d.a || 1) * 1.2;
      if (st.haul && st.haul.s && d.x > st.haul.s.x - 330) d.x = Math.min(ox, d.x); if (Math.random() < dt * 5) { const r = ktRoof(d.x + 40); if (r) { FX.shards(d.x + 30, r[2] * T, 4, [KT_COL[r[3]].roof, KT_COL[r[3]].wall]); FX.smoke(d.x + 30, r[2] * T, 2, 'rgba(230,210,200,0.6)', 10); } }
      if (gapX < 92 && Math.abs(R.y + 13 - d.y) < 90 && d.bite <= 0 && !st.haul && st.phase === 'fly') { d.bite = 2.4; G.falls++; Sfx.play('ktSnap'); Sfx.play('ktRoar'); FX.word('CHOMP!', px, R.y - 30, '#ff8f6a', 38); FX.hit(px, R.y + 8, { k: 1.4 }); R.vy = -620; R.vx = 300; R.carryVx = 300; R.offT = 0.1; R.grounded = false; Cam.punch(0.08); }
      if (px > KT.ride.x0 * T - 150 && R.grounded && !st.haul) { d.st = 'under'; d.t = 0; }
      if (px > KT.ride.x0 * T + 10 && d.st === 'chase') { d.st = 'under'; d.t = 0; }
    } else if (d.st === 'under') { // round and up from below the pier: the way on is its back
      if (!d.set) { d.set = true; d.x = KT.ride.x0 * T - 420; d.y = 27.5 * T; d.a = 0; d.v = 400; d.hist = []; for (let k = 0; k < 90; k++) d.hist.push([d.x - k * 6, d.y]); Sfx.play('ktRoar'); HUD.say('It dives under the pier...', 2); }
      const wait = KT.ride.x0 * T + 340; if (d.x < wait) this.steer(st, wait + 200, 18.2 * T, 420, 2.2, dt); else { d.st = 'ride'; d.t = 0; d.wait = true; d.a = 0; }
    } else if (d.st === 'ride') {
      const on = R.onMover === st.saddle; if (d.wait) { d.v = approach(d.v, 0, 900 * dt); d.x += d.v * dt; d.y = approach(d.y, 18.2 * T + Math.sin(d.t * 2) * 10, 60 * dt); for (let k = 0; k < d.hist.length; k++) { const q = d.hist[k]; q[0] = approach(q[0], d.x - k * 6, 330 * dt); q[1] = approach(q[1], d.y + Math.sin(d.t * 2 - k * 0.09) * 9, 330 * dt); } if (!d.up && d.t > 0.7) { d.up = true; HUD.say('Now! Jump on its back!', 2.4); } if (on) { d.wait = false; st.phase = 'ride'; d.t = 0; st.hang = false; HUD.chapter('Dragon Ride', 'The kite leads it. Runner: stamp out the sparks!'); Sfx.play('ktRoar'); Cam.punch(0.05); } }
      else {
        const ty = clamp(K.y + 26, 4 * T, 18.6 * T), over = d.x > KT.ride.x1 * T - 420; d.v = approach(d.v, over ? 190 : KT.ride.v + 30 * Math.min(1, d.t / 20), 200 * dt); d.x += d.v * dt; const vy = clamp(((over ? 11.4 * T : ty) - d.y) * 2.4, -165, 165); d.vy = approach(d.vy || 0, vy, 520 * dt); d.y += d.vy * dt; d.a = Math.atan2(d.vy, d.v) * 0.8;
        for (const g of st.gates) if (!g.done && d.x + 40 > g.x) { g.done = true; if (d.y - 30 < g.a || d.y + 34 > g.b) { g.hit = true; const low = d.y > (g.a + g.b) / 2; d.vy = low ? -260 : 260; d.shake = 0.6; st.tangles++; FX.hit(d.x + 60, d.y, { k: 1.5 }); FX.word('CRUNCH!', d.x + 40, d.y - 60, '#ffb08a', 34); FX.shards(g.x, low ? g.b : g.a, 18, ['#8a6444', '#ecdfc0', '#a8463a']); Sfx.play('ktSnap'); fxShake(0.6); if (R.onMover === st.saddle) { R.vy = -300; R.offT = 0.08; } } else { FX.word(['Smooth!', 'Through!', 'Lovely!'][Math.floor(g.x / 7) % 3], g.x, d.y - 74, C.gold, 24); Sfx.play('star'); this.bang(st, g.x + 200, (g.a + g.b) / 2 - 180 > 60 ? (g.a + g.b) / 2 - 210 : 80, 1.1); } }
        if (px > (KT.ride.x1 + 4) * T) { d.st = 'land'; d.t = 0; }
      }
    }
    if (d.st === 'land' || d.st === 'round') {
      if (d.st === 'land' && (R.tileGround || d.t > 1)) { d.st = 'round'; st.safe = { x: 677 * T, y: 17 * T - PH }; /* (never back to before the ride) */ st.saddle.off = true; st.phase = 'fly'; st.lift = KT.lift; if (!st.ropes.length) { st.ropes = [0, 1, 2].map(i => ({ i, d: 110 + i * 110, x: d.x, y: d.y, held: false, tied: -1, k: 0 })); HUD.chapter('Festival Square', 'Kite: bring the ropes down. Runner: tie them!'); st.embers = []; } }
      const t = d.t, cx = 688 * T, cy = 6.4 * T, slow = 1 - st.tied * 0.22, sw = st.swoop; if (sw) { sw.t += dt; if (sw.t < 0.9) this.steer(st, cx - sw.s * 460, 5 * T, 300, 4, dt); else this.steer(st, cx + sw.s * 620, 15 * T, 480, 3.6, dt); if (sw.t > 2.5) { st.swoop = null; st.swT = 7; } } else this.steer(st, cx + Math.cos(t * 0.8 * slow) * 330, cy + Math.sin(t * 1.6 * slow) * 92, 250 * slow + 40, 3.4, dt);
    }
    if (d.st === 'tied') { // the ropes pull it straight above the square, and there it hangs and sways: each rope goes straight up from its ring
      const h = d.hist, f = d.face || (d.face = h[0][0] > h[h.length - 1][0] ? 1 : -1), cx = KT.rings[1] * T, u = Math.min(1, d.t / 1.6), k0 = 1 - Math.exp(-dt * 5 * u); d.calm = approach(d.calm, 1, dt); d.v = 0;
      h.forEach((q, k) => { const w = 1 - k / 140; q[0] += (cx + f * (258 - k * 6) - q[0]) * k0; q[1] += (8.6 * T + Math.sin(d.t * 1.1 - k * 0.085) * (9 + k * 0.12) * w - q[1]) * k0; }); [d.x, d.y] = h[0];
      let q = (f > 0 ? 0 : 3.1416) + Math.sin(d.t * 1.1) * 0.05 * f - d.a; while (q > 3.1416) q -= 6.2832; while (q < -3.1416) q += 6.2832; d.a += clamp(q, -2.6 * dt, 2.6 * dt);
      for (const r of st.ropes) r.d = approach(r.d, 258 - f * (KT.rings[r.tied] - KT.rings[1]) * T * 0.92, 170 * dt);
    }
    // the body goes where the head went
    const h = d.hist; if (d.st !== 'sleep' && d.st !== 'tied' && !(d.st === 'ride' && d.wait && d.v < 12)) { let [lx, ly] = h[0], s = Math.hypot(d.x - lx, d.y - ly), g = 0; while (s >= 6 && g++ < 12) { lx += (d.x - lx) * 6 / s; ly += (d.y - ly) * 6 / s; h.unshift([lx, ly]); s = Math.hypot(d.x - lx, d.y - ly); } if (h.length > 96) h.length = 96; }
    // the runner's seat: one short board that is always under them, at the height of its back there
    const m = st.saddle; if (!m.off) { const c = px, y0 = this.backAt(st, c), dx = d.st === 'ride' && !d.wait ? d.x - ox : 0, y1 = this.backAt(st, c + dx); if (y0 === null || y1 === null) { m.y = 60 * T; } else { const on = R.onMover === m && R.offT <= 0; m.x = c - 32; if (!on) { m.x += dx; m.y = y1; if (dx && !R.grounded) moveX(R, dx, true); } else Movers.to(m, m.x + dx, y1); } }
    if (st.phase === 'ride' && !st.haul && dt) this.sparks(st, dt);
  },
  // fireworks rain on the paper: stamp them out before they catch
  sparks(st, dt) {
    const d = st.dr, R = st.run; st.emT -= dt; if (st.emT <= 0 && st.embers.length < 2 && d.x < (KT.ride.x1 - 24) * T) { st.emT = 3.1; const [rx] = [R.x + 11], u = [120, 330, 180, 280, 90][st.emN = ((st.emN || 0) + 1) % 5]; st.embers.push({ u, t: -0.8, x: rx }); Sfx.play('ktFizz'); }
    for (const e of st.embers.slice()) { e.t += dt; const [x, y] = this.body(st, e.u); e.X = x; e.Y = y - 31; if (e.t < 0) continue; if (R.grounded && Math.abs(R.x + 11 - x) < 24) { st.embers.splice(st.embers.indexOf(e), 1); Sfx.play('ktStamp'); FX.smoke(x, y - 34, 6, 'rgba(220,220,230,0.8)', 9); FX.word('Out!', x, y - 74, '#ffffff', 22); continue; } if (e.t > 5.2) { st.embers.splice(st.embers.indexOf(e), 1); st.tangles++; d.shake = 0.7; d.vy = -230; Sfx.play('ktRoar'); FX.word('YOWCH!', d.x, d.y - 70, '#ff9a6a', 34); fxShake(0.5); if (R.grounded) { R.vy = -420; R.offT = 0.08; R.grounded = false; } } }
  },

  // ---------- after they moved
  step(dt) {
    const st = G.mst, R = st.run, K = st.fly; if (st.inR) { R.input = st.inR; st.inR = null; } if (st.inK) { K.input = st.inK; st.inK = null; }
    if (st.slowT > 0) { st.slowT -= dt; G.slow = st.slowT > 0 ? 0.4 : 1; }
    this.string(st); const px = R.x + 11, kx = K.x + 11, ky = K.y + 13, d = st.dr; st.look = approach(st.look, Math.max(px, 0) / T, 60 * dt);
    for (const s of Pickups.step()) { Sfx.play('star'); FX.word('+1', s.x, s.y - 10, C.gold, 16); }
    Pools.step({ onIn: p => { if (p === R) this.fell(st, true); } });
    if (R.y > 26.6 * T) this.fell(st, false);
    // bouncy awnings
    for (const m of st.awn) { m.dip = Math.max(0, m.dip - dt * 3); if (R.onMover === m && R.offT <= 0) { R.vy = -1010; R.grounded = false; R.offT = 0.12; R.coyote = 0; R.jumping = false; m.dip = 1; R.sy = 1.35; R.sx = 0.75; Sfx.play('ktBoing'); FX.dust(px, m.y, 0, 8, 'rgba(255,240,220,0.9)'); } }
    // what the kite can fly into
    const D = st.dash > 0, near = (x, y, r) => (x - kx) ** 2 + (y - ky) ** 2 < r * r;
    for (const w of st.wash) { if (w.off) { w.off += dt; continue; } if (kx > w.x0 && kx < w.x1 && ky > w.y - 14 && ky < w.y + 40) { w.off = 0.01; for (let i = 0; i < 12; i++) fxAdd({ kind: 'shard', x: w.x0 + (w.x1 - w.x0) * i / 12, y: w.y + 14, vx: 60 + i * 14, vy: -120 - i % 4 * 50, life: 1.3, col: ['#b8503a', '#d2a548', '#4f7680', '#efe4c8', '#8a9a5c'][i % 5], size: 9, grav: 320, rot: i, vr: 5 }); if (D) { Sfx.play('ktDash'); FX.word('Whoosh!', kx, ky - 26, '#ffffff', 26); Cam.punch(0.03); } else this.tangle(st, ['Socks!', 'Shirts!', 'Bed sheet!'][w.i % 3]); } }
    for (const f of st.flocks) if (!f.gone && Math.min(Math.abs(kx - f.x), Math.abs(px - f.x)) < 380) { f.gone = true; Sfx.play('ktCaw'); for (let i = 0; i < f.n; i++) st.crows.push({ x: f.x + i * 30, y: f.y - (i % 2) * 14, vx: 0, vy: -60, t: -0.35 - i * 1.15, out: 0 }); }
    for (const c of st.crows.slice()) { c.t += dt; if (c.t > 0 && !c.out) { const a = Math.atan2(ky - c.y, kx - c.x); if (c.t < 1.15) { c.vx = approach(c.vx, Math.cos(a) * 215, 560 * dt); c.vy = approach(c.vy, Math.sin(a) * 215, 560 * dt); } if (near(c.x, c.y, D ? 58 : 25)) { c.out = 0.01; c.vx = (c.x - kx) * 9; c.vy = -260; if (D) { Sfx.play('ktCaw'); FX.word('Shoo!', c.x, c.y - 20, '#ffffff', 22); FX.shards(c.x, c.y, 7, ['#3a3458', '#5a5484']); } else this.tangle(st, 'Crows!'); } } else if (c.out) { c.out += dt; c.vy -= 160 * dt; } c.x += c.vx * dt; c.y += c.vy * dt; if (c.t > 5 || c.out > 2) st.crows.splice(st.crows.indexOf(c), 1); }
    for (const m of st.mills) if (Math.abs(kx - m.x) < m.r + 40) for (let k = 0; k < 4; k++) { const a = m.a + k * 1.5708, c = Math.cos(a), s = Math.sin(a), u = clamp((kx - m.x) * c + (ky - m.y) * s, 0, m.r - (m.boards.length ? 16 : 0)); if (near(m.x + c * u, m.y + s * u, 15)) this.tangle(st, 'Whack!'); }
    // fire and lanterns
    st.fire = Math.max(0, st.fire - dt); for (const [x, y] of KT.bowls) if (near(x * T, y * T - 128, 36) && st.tan <= 0) { if (st.fire < 7) { Sfx.play('ktFire'); FX.word('Tail on fire!', kx, ky - 30, '#ffb04a', 24); FX.sparks(kx, ky + 10, 12, '#ffb04a'); } st.fire = 9; }
    if (st.fire > 0) for (const m of st.lan) if (m.lit <= 1 && kx > m.x - 16 && kx < m.x + m.w + 16 && ky > m.y - 34 && ky < m.y + 96) { m.lit = 12; Sfx.play('ktFire'); FX.ring(m.x + 56, m.y + 40, 70, '#ffcf73', 5); FX.word('Lit!', m.x + 56, m.y - 16, '#ffe08a', 26); FX.sparks(m.x + 56, m.y + 40, 14, '#ffcf73'); }
    // the tail follows
    const L = st.tail, h0 = [kx - (st.dash > 0 ? 8 : 0), ky + 24]; if (!L.length) for (let i = 0; i < 12; i++) L.push([h0[0], h0[1] + i * 8]); L[0] = h0; for (let i = 1; i < 12; i++) { const a = L[i - 1], b = L[i]; b[0] -= 26 * dt; b[1] += (70 + Math.sin(st.t * 6 - i) * 60) * dt; const q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (q > 8) { b[0] = a[0] + (b[0] - a[0]) * 8 / q; b[1] = a[1] + (b[1] - a[1]) * 8 / q; } }
    if (st.fire > 0 && Math.random() < dt * 40) FX.sparks(L[11][0], L[11][1], 1, '#ffb04a', 1.57, 1, 90);
    // crossing the ride without the dragon is not a thing: over the harbour the runner needs its back
    if (st.phase === 'ride' && !st.haul && R.y > 23 * T) this.fell(st, true);
    if (st.ropes.length) this.square(st, dt);
    // chapters
    const z = KT.part[st.part]; if (z && px > z[0] * T) { st.part++; HUD.chapter(z[1], z[2]); }
    // fireworks over the night town
    if (st.look > 396 && st.phase !== 'won') { st.fwT -= dt; if (st.fwT <= 0) { st.fwT = 1.1 + Math.random() * 1.4; const V = Cam.view(); this.bang(st, V.x + Math.random() * V.w, V.y + 50 + Math.random() * 120, 0.7 + Math.random() * 0.6, true); } }
    for (const f of st.fw.slice()) { f.t += dt / 1.5; if (f.t > 1) st.fw.splice(st.fw.indexOf(f), 1); }
    Cam.lead = d.st === 'chase' && !d.away && px - d.x < 760 ? { x: Math.max(d.x + 10, px - 420), y: R.y } : st.phase === 'ride' ? { x: d.x + 330, y: 21.8 * T } : st.ropes.length && st.phase !== 'won' ? { x: 688 * T, y: 5 * T } : null;
    // the door opens for both when the dragon is tied
    if (st.phase === 'won') { K.grounded = K.tileGround; if (st.t - st.won > 0.4 && !st.end) { st.end = true; } }
  },
  // the ring that is next: the one the kite holds a rope over, and otherwise the same as before (a kite that sways between two rings must not send the runner to and fro)
  goal(st) {
    const free = [0, 1, 2].filter(j => !st.ropes.some(q => q.tied === j)), h = st.ropes.find(r => r.held); if (!free.length) return -1;
    if (h && h.ring >= 0) st.goal = h.ring; else if (!free.includes(st.goal)) st.goal = free[0]; return st.goal;
  },
  square(st, dt) {
    const d = st.dr, R = st.run, K = st.fly, kx = K.x + 11, ky = K.y + 13, done = st.tied >= 3; if (!done && !st.swoop) { st.swT -= dt; if (st.swT <= 0) { st.swoop = { t: 0, s: st.tied % 2 ? -1 : 1 }; Sfx.play('ktRoar'); } }
    for (const r of st.ropes) {
      const [bx, by] = this.body(st, r.d); r.bx = bx; r.by = by + 26; if (r.tied >= 0) { r.x = KT.rings[r.tied] * T; r.y = 16.3 * T; continue; }
      if (r.held) { if (st.tan > 0) { r.held = false; continue; } r.x = kx; r.y = ky + 30; const i = KT.rings.findIndex((x, j) => !st.ropes.some(q => q.tied === j) && Math.abs(x * T - kx) < 74 && ky > 11.4 * T); r.ring = i; const by2 = i >= 0 && Math.abs(R.x + 11 - KT.rings[i] * T) < 34 && R.grounded; if (by2 && R.input.act) { r.k += dt / 0.8; if (Math.random() < dt * 12) Sfx.play('ktGrab'); if (r.k >= 1) { r.tied = i; r.held = false; st.tied++; Sfx.play('ktTie'); FX.hit(KT.rings[i] * T, 16 * T, { k: 1.1, col: '#ffe08a' }); FX.word(['One!', 'Two!', 'Tied!'][st.tied - 1], KT.rings[i] * T, 13.6 * T, C.gold, 40); for (let q = 0; q < 2 + st.tied; q++) this.bang(st, (KT.rings[i] - 6 + q * 4) * T, (3 + q % 2 * 3) * T, 1.1); fxShake(0.35); if (st.tied >= 3) this.win(st); } } else r.k = Math.max(0, r.k - dt * 0.7); }
      else { r.k = 0; r.x += ((r.bx + Math.sin(st.t * 2 + r.i) * 16) - r.x) * Math.min(1, dt * 7); r.y += (r.by + 92 - r.y) * Math.min(1, dt * 7); if (st.tan <= 0 && !st.ropes.some(q => q.held) && Math.hypot(r.x - kx, r.y - ky) < 40) { r.held = true; Sfx.play('ktGrab'); FX.word('Got a rope!', kx, ky - 26, '#ffe08a', 22); } }
    }
    if (st.swoop && st.swoop.t > 0.9 && Math.abs(d.x - kx) < 70 && Math.abs(d.y - ky) < 44) this.tangle(st, 'Bonk!');
    if (st.swoop && st.swoop.t > 0.9 && !st.swoop.hit && Math.abs(d.x + 30 - R.x) < 60 && Math.abs(d.y + 10 - R.y) < 44) { st.swoop.hit = true; G.falls++; R.vy = -420; R.vx = d.v * Math.sign(Math.cos(d.a)) * 0.7; R.offT = 0.1; FX.hit(R.x + 11, R.y, { k: 1 }); FX.word('Bowled over!', R.x + 11, R.y - 30, '#ff9a7a', 26); }
  },
  win(st) {
    st.phase = 'won'; st.won = st.t; st.dr.st = 'tied'; st.dr.t = 0; st.swoop = null; st.hang = false; const K = st.fly; K.dropT = 0; K.vy = -200; Sfx.play('roundWin'); HUD.say('The dragon is tied down. What a night!', 4); for (let i = 0; i < 9; i++) this.bang(st, (676 + i * 4) * T, (2 + i * 5 % 4 * 1.6) * T, 1.3, i > 1); confetti(688 * T, 12 * T, 60); st.slowT = 0.5; st.saddle.off = true; const D = G.level.door; if (D && st.doorY !== undefined) { D.y = st.doorY; FX.smoke(D.x + 15, D.y + 10, 12); FX.ring(D.x + 15, D.y + 10, 70, '#ffe08a', 5); }
  },

  // ---------- drawing
  skyAt(x) { const S = KT.sky; let i = S.length - 1; while (i > 0 && x < S[i][1]) i--; const q = S[i]; return i ? [S[i - 1][0], q[0], clamp((x - q[1]) / (q[2] - q[1]), 0, 1)] : [q[0], q[0], 0]; },
  farKites(at, t, dim) {
    const T2 = this.t2 || (this.t2 = SkyInk.HOUSES(Math.round(W * 1.8), SkyLand.TOWN).L.filter(q => q.kind !== 'tree' && q.y < 520).filter((q, i) => i % 5 === 2));
    T2.forEach((q, k) => { const top = q.y - q.hh - (q.kind === 'spire' ? q.s * 1.6 : q.s * 0.4), A = at(q.x, top); if (!A.on) return; const h = hash(k, 5), l = 150 + h % 120, X = A.x + 60 + (h >>> 7) % 70 + Math.sin(t * 0.5 + k) * 12, Y = Math.max(34, A.y - l) + Math.sin(t * 0.8 + k * 2) * 8, kd = k % 5, a0 = ctx.globalAlpha; Quill.bare(() => { ctx.strokeStyle = dim > 0.5 ? 'rgba(196,204,228,0.42)' : 'rgba(70,56,52,0.5)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.quadraticCurveTo((A.x + X) / 2 + 26, (A.y + Y) / 2 + 40, X, Y); ctx.stroke(); }); ctx.save(); ctx.translate(X, Y); ctx.rotate(Math.sin(t * 1.1 + k) * 0.13 + (kd % 3 ? 0 : 0.16)); ctx.scale(0.62, 0.62); for (const n of dim > 0 ? [0, 1] : [0]) { ctx.globalAlpha = a0 * (n ? dim : 1); KTart.put('ktFar' + kd + n, 100, 134, 74, 50, c => { KTart.far(c, kd); if (n) { c = Quill.raw(c); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(34,44,86,0.5)'; c.fillRect(-80, -60, 120, 150); } }, 1); } ctx.restore(); });
  },
  backdrop() {
    const st = G.mst, V = Cam.view(), t = reduceMotion ? 0 : G.clock, z = reduceMotion ? 0 : 1, [a, b, u] = this.skyAt(st.look), key = b + Math.round(u * 30), cx = V.x + V.w / 2 - W / 2; if (st.lk !== key) { st.lk = key; Lumen.look(u > 0 && u < 1 ? SkyLand.mixLight(a, b, Math.round(u * 30) / 30) : SkyLand.light[u ? b : a]); }
    // the festival's kites, far off: each string is tied to a roof of the town
    const dim = clamp((st.look - 300) / 80, 0, 1);
    SkyLand.draw(['town', a], ['town', b], u, cx, clamp((14 * T - (V.y + V.h / 2)) * 0.5, -40, 160), (i, at) => {
      if (i === 1) Quill.bare(() => { for (let k = 0; k < 6; k++) { const h = hash(k, 11), x = ((h % 1100) + t * (14 + k * 2)) % 1100 - 60; ctx.save(); ctx.translate(x, 120 + (h >>> 8) % 150); SkyFolk.gull(ctx, Math.sin(t * 5 * z + k * 2), 0.6 + (k % 3) * 0.14, 'rgba(58,60,72,0.7)'); ctx.restore(); } });
      if (i === 2) this.farKites(at, t, dim);
    });
    // at night paper lanterns go up from the town, and rockets
    const nt = clamp((st.look - 372) / 40, 0, 1); if (nt > 0) { for (let k = 0; k < 9; k++) { const h = hash(k, 23), v = (t * (0.011 + h % 7 * 0.001) + (h >>> 6) % 100 / 100) % 1, x = ((h >>> 3) % 1000 - cx * 0.1 + Math.sin(t * 0.3 + k) * 14 + 40000) % 1040 - 40, y = 440 - v * 470, s = 0.5 + (h % 5) * 0.09; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = nt * Math.min(1, v * 6); KTart.put('ktSkyLamp', 60, 60, 30, 30, c => { const r = Quill.raw(c), g = r.createRadialGradient(0, 0, 2, 0, 0, 29); g.addColorStop(0, 'rgba(255,196,110,0.5)'); g.addColorStop(1, 'rgba(255,180,90,0)'); r.fillStyle = g; r.fillRect(-30, -30, 60, 60); const P = KTart.soft(-9, 12, -13, -4, -8, -15, 0, -17, 8, -15, 13, -4, 9, 12), f = r.createLinearGradient(0, -16, 0, 13); f.addColorStop(0, '#d8783c'); f.addColorStop(1, '#ffe7a6'); Quill.fill(r, P, f); Quill.lines(r, [[-4, 12, -6, -4, -3, -15], [4, 12, 6, -4, 3, -15]], 0.8, 'rgba(110,50,26,0.6)', { smooth: true }); Quill.ink(r, P, 1.1, '#5a2c20', {}); }, 1.2); ctx.restore(); }
      Quill.bare(() => { for (let k = 0; k < 3; k++) { const T0 = 2.7 + k * 0.6, n = Math.floor(t / T0 + k * 0.33), f = (t / T0 + k * 0.33) % 1, h = hash(n, k + 3); if (h % 3) { ctx.save(); KTart.fire((h >>> 3) % W, 70 + (h >>> 12) % 150, f * 1.6, ['#e58a56', '#e6c25c', '#7fc0b4', '#d99aa6', '#a9b6e0'][h % 5], 50 + h % 30, h % 6); ctx.restore(); } } }); }
    return true;
  },
  // for the painters in the background: what comes later on the way (js/painters.js)
  pictures() {
    if (!SkyLand.listing()) return; SkyLand.soon(KT.sky.map(q => ['town', q[0]])); const at = (x, y, set, c) => [x * T, y * T, 1, st => { st.look = x; st.phase = 'fly'; if (set) set(st); }, c], hist = (d, x, y) => { d.x = x * T; d.y = y * T; d.hist = []; for (let k = 0; k < 90; k++) d.hist.push([d.x - k * 6, d.y]); };
    SkyLand.later(this, [at(110, 9, st => { st.crows = [0, 1, 2, 3, 4, 5, 6].map(i => ({ x: (100 + i * 2) * T, y: 9 * T, vx: 9 * (i % 2 ? 1 : -1), vy: 0, t: 1, out: 0 })); }, [0, 0.13, 0.26, 0.39]), at(330, 14, st => { st.lan.forEach(m => { m.lit = 9; }); }), at(413, 9), at(420, 10, st => { hist(st.dr, 420, 10); st.dr.st = 'chase'; }), at(610, 14, st => { hist(st.dr, 600, 12); st.dr.st = 'ride'; st.phase = 'ride'; }), at(640, 14, st => { st.phase = 'ride'; }), at(690, 11, st => { st.ropes = [0, 1, 2].map(i => ({ i, d: 110 + i * 110, x: 689 * T, y: 300, held: false, tied: i ? -1 : 0, k: 0 })); st.tied = 1; hist(st.dr, 695, 6); st.dr.st = 'round'; })]);
  },
  back() {
    const d = G.mst.dr, night = this.night(G.mst); if (d.st === 'under' || (d.st === 'ride' && d.wait)) this.drawDragon(G.mst, reduceMotion ? 0 : G.clock); Props.draw('back');
    if (night > 0.02 || Quill.scouting) for (const [x, y, w, h, k, seed] of this.lofts) if (Cam.see(x, y - h / 2, w)) { ctx.save(); ctx.globalAlpha = night; blitSprite(artSprite('ktLoftL' + seed, w + 80, h + 40, w / 2 + 40, h + 30, c => KTart.loft(c, w, h, k, seed, true)), x, y); ctx.restore(); }
    this.houses(night); for (const w of G.mst.wash) if (Cam.see((w.x0 + w.x1) / 2, w.y, (w.x1 - w.x0) / 2 + 60)) this.washing(w);
  },
  washing(w) {
    const t = reduceMotion ? 0 : G.clock, n = Math.round((w.x1 - w.x0) / 30), L = w.x1 - w.x0; Quill.bare(() => BLart.rope(w.x0, w.y - 4, w.x1, w.y - 4, 1.8, 18));
    if (!w.off) for (let i = 1; i < n; i++) { const u = i / n, k = (i * 5 + w.i) % 6; ctx.save(); ctx.translate(w.x0 + L * u, w.y - 4 + 36 * u * (1 - u)); ctx.transform(1, 0, Math.sin(t * 2.4 + i * 0.8) * 0.2, 1, 0, 0); KTart.put('ktCloth' + k, 48, 50, 24, 7, c => KTart.cloth(c, k), 1.3); ctx.restore(); }
  },
  // the house fronts in pieces of 240 x 300; at night their windows shine
  houses(night) {
    const V = Cam.view(); for (const h of KT_HOUSE) { if (h.x > V.x + V.w + 20 || h.x + h.w < V.x - 20) continue;
      for (let bx = -14; bx < h.w + 14; bx += 240) for (let by = -4; by < h.d; by += 300) { if (h.x + bx > V.x + V.w + 2 || h.x + bx + 240 < V.x - 2 || h.y + by > V.y + V.h + 2 || h.y + by + 300 < V.y - 2) continue; const w = Math.min(240, h.w + 14 - bx), key = 'ktH' + h.i + '_' + bx + '_' + by, get = lit => artSprite(key + (lit ? 'L' : ''), w + 2, 302, 1, 1, c => { c.translate(-bx, -by); KTart.front(c, h, [bx - 1, by - 1, w + 2, 302], lit); }); blitSprite(get(false), h.x + bx, h.y + by); if (night > 0.02 || Quill.scouting) { ctx.save(); ctx.globalAlpha = night; blitSprite(get(true), h.x + bx, h.y + by); ctx.restore(); } if (night > 0.02 && by < 0) Lumen.lamp(h.x + bx + w / 2, h.y + 74, 120, '#f0b060', 0.32 * night); }
    }
  },
  draw() {
    const st = G.mst, t = reduceMotion ? 0 : G.clock, d = st.dr, K = st.fly, R = st.run, V = Cam.view(); Props.draw('mid');
    // warm air: glowing at the chimney's mouth, wisps go up and lean about
    for (const [x, a, b] of KT.drafts) if (Cam.see(x * T, (a + b) / 2 * T, 330)) {
      const X = x * T, y0 = b * T, h = (b - a) * T; ctx.save(); Quill.bare(() => { const g = ctx.createLinearGradient(0, y0 - h, 0, y0); g.addColorStop(0, 'rgba(255,224,150,0)'); g.addColorStop(1, 'rgba(255,214,140,0.16)'); ctx.fillStyle = g; for (const q of [44, 30, 17]) { ctx.beginPath(); ctx.moveTo(X - 17, y0); ctx.quadraticCurveTo(X - q, y0 - h * 0.3, X - q, y0 - h); ctx.lineTo(X + q, y0 - h); ctx.quadraticCurveTo(X + q, y0 - h * 0.3, X + 17, y0); ctx.fill(); } });
      for (let i = 0; i < 14; i++) { const q = hash(i, x), u = (t * (0.24 + q % 10 * 0.012) + (q >>> 5) % 100 / 100) % 1, sp = 14 + 30 * Math.min(1, u * 2.2), k = i % 3; ctx.save(); ctx.globalAlpha = 0.85 * Math.sin(Math.min(1, u * 1.08) * 3.14); ctx.translate(X + (((q >>> 11) % 100) / 50 - 1) * sp + Math.sin(t * 2 + i) * 3, y0 - 20 - u * (h - 30)); if (q & 1) ctx.scale(-1, 1); KTart.put('ktWisp' + k, 34, 84, 17, 42, c => KTart.wisp(c, k), 1.3); ctx.restore(); } ctx.restore(); Lumen.lamp(X, y0 - 4, 70, '#f0a050', 0.5);
    }
    // the mills' sails and the boards at their ends
    for (const m of st.mills) if (Cam.see(m.x, m.y, m.r + 60)) { for (let k = 0; k < 4; k++) { ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.a + k * 1.5708); blitSprite(artSprite('ktSail' + Math.round(m.r), m.r + 20, 56, 10, 10, c => KTart.sail(c, m.r)), 0, 0); ctx.restore(); } blitSprite(artSprite('ktHub', 36, 36, 18, 18, c => KTart.hub(c), 1.3), m.x, m.y); for (const b of m.boards) blitSprite(artSprite('ktBoard', 66, 32, 33, 18, c => KTart.board(c), 1.3), b.x + b.w / 2, b.y); }
    for (const m of st.awn) if (Cam.see(m.x + m.w / 2, m.y, 160)) { const h = KT.rows * T + 30 - m.y; ctx.save(); ctx.translate(m.x, m.y + m.dip * 9); ctx.scale(1, 1 - m.dip * 0.03); blitSprite(artSprite('ktStall' + m.w + '_' + h, m.w + 10, h + 4, 5, 3, c => KTart.stall(c, m.w, h)), 0, 0); ctx.restore(); }
    for (const [x, y] of KT.bowls) if (Cam.see(x * T, y * T, 200)) { ctx.save(); ctx.translate(x * T, y * T - 113); KTart.flame(G.clock, 1.15); ctx.restore(); Lumen.lamp(x * T, y * T - 134, 190, '#f0a850', 0.85); }
    for (const m of st.lan) if (Cam.see(m.x + 56, m.y, 140)) { const on = m.lit > 1.2 || (m.lit > 0 && Math.sin(t * 22) > 0); if (m.y < m.y0 - 6) Quill.bare(() => { for (const s of [-1, 1]) BLart.rope(m.x + 56 + s * 26, m.y + 82, m.x + 56 + s * 60, 23.4 * T, 1.4, 4); }); blitSprite(artSprite('ktLan' + on, 124, 112, 62, 4, c => KTart.lantern(c, on), 1.2), m.x + 56, m.y); if (on) Lumen.lamp(m.x + 56, m.y + 42, 190, '#f0a850', 0.85); }
    Pickups.draw(); if (!(d.st === 'under' || (d.st === 'ride' && d.wait))) this.drawDragon(st, t); Pools.draw(); if (st.phase === 'ride' || d.st === 'land' || V.x + V.w > KT.gates[0][0] * T - 200) this.drawGates(st);
    const kite = () => KTart.put('ktKite' + K.id, 134, 76, 67, 42, c => KTart.kite(c, K.id), 1.3);
    if (st.phase !== 'won') {
      const [hx, hy] = st.phase === 'ride' ? [d.x + 74, d.y - 6] : this.hand(st), kx = K.x + 11, ky = K.y + 16, q = Math.hypot(kx - hx, ky - hy), sag = clamp((KT.L - q) * 0.45, 0, 90), a = st.tan > 0 ? Math.sin(st.ang) * 0.9 : clamp((st.vK[0] - (st.phase === 'ride' ? d.v : 0)) * 0.0012, -0.34, 0.34), L = st.tail;
      Quill.bare(() => {
        if (st.phase !== 'start') { const bx = kx - Math.sin(a) * 10, by = ky + 22; BLart.rope(hx, hy, bx, by, st.hang ? 2.4 : 1.7, sag, st.hang ? '#f3dca0' : '#e6dcc4'); for (const s of [-1, 1]) BLart.rope(bx, by, kx + Math.cos(a) * s * 24, ky + Math.sin(a) * s * 24 + 6, 1.2, 0, '#e6dcc4'); }
        // its tail: a cord with bows of cloth
        if (L.length) { ctx.lineJoin = 'round'; for (const [w, c] of [[3, '#2a1c18'], [1.6, '#e6dcc4']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (const [x, y] of L) ctx.lineTo(x, y); ctx.stroke(); } for (let i = 2; i < 12; i += 3) { const [x, y] = L[i]; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(y - L[i - 1][1], x - L[i - 1][0])); ctx.fillStyle = ['#b8503a', '#d2a548', '#4a817a'][i % 3]; ctx.strokeStyle = '#2a1c18'; ctx.lineWidth = 1.2; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * 5, s * 4, s * 4, s * 9); ctx.lineTo(-s * 3.4, s * 8); ctx.quadraticCurveTo(-s * 3, s * 3, 0, 0); ctx.fill(); ctx.stroke(); } ctx.restore(); } }
      });
      if (L.length && st.fire > 0) { const [x, y] = L[11]; ctx.save(); ctx.translate(x, y + 5); ctx.rotate(-0.4); KTart.flame(G.clock, 0.62 * Math.min(1, st.fire)); ctx.restore(); Lumen.lamp(x, y, 130, '#f0a850', 0.8); }
      ctx.save(); ctx.translate(kx, ky - 2); ctx.rotate(a); const f = st.dash > 0 ? 1.12 : 1 + Math.sin(t * 7) * 0.02; ctx.scale(f, 1 / f); kite(); ctx.restore();
      if (st.look > 280) Lumen.lamp(kx, ky, 110, '#fff0c8', 0.4);
      if (st.phase !== 'start') { K.pose = 'hang'; K.hands = [[-13, -21], [13, -21]]; } K.mood = st.tan > 0 ? 'scared' : st.dash > 0 ? 'fierce' : undefined;
    } else { K.pose = undefined; K.hands = undefined; K.mood = 'happy'; ctx.save(); ctx.translate(675.6 * T, 15.7 * T); ctx.rotate(-0.24); kite(); ctx.restore(); }
    R.pose = st.hang || st.haul ? 'hang' : undefined; R.mood = st.haul ? 'scared' : st.hang ? 'wow' : d.st === 'chase' && st.phase === 'fly' ? 'scared' : undefined;
    if (st.look > 250) Lumen.lamp(R.x + 11, R.y + 10, 90, '#ffe2b8', 0.32);
    for (const c of st.crows) { ctx.save(); ctx.translate(c.x, c.y); if (c.vx < 0) ctx.scale(-1, 1); KTart.bird(Math.sin(t * 13 + c.y * 0.02)); ctx.restore(); }
    for (const f of st.flocks) if (!f.gone && Cam.see(f.x, f.y, 90)) for (let i = 0; i < f.n; i++) { ctx.save(); ctx.translate(f.x + i * 38 + Math.sin(t * 0.7 + i) * 26, f.y + Math.sin(t * 1.4 + i) * 8); if (Math.cos(t * 0.7 + i) < 0) ctx.scale(-1, 1); KTart.bird(Math.sin(t * 9 + i * 2)); ctx.restore(); }
  },
  // the way through the harbour. From above: the banners under the festival's balloons. From below: the ships' masts
  drawGates(st) {
    const z = reduceMotion ? 0 : 1; st.gates.forEach((g, i) => {
      if (!Cam.see(g.x, 12 * T, 420)) return; const h = Math.round(KT.harbour - g.b); ctx.save(); ctx.translate(g.x, g.a); ctx.translate(0, -340); ctx.rotate(Math.sin(G.clock * 1.1 * z + g.x) * 0.014); ctx.translate(0, 340); blitSprite(artSprite('ktHerald' + i % 3, 136, 356, 68, 344, c => KTart.herald(c, i % 3)), 0, 0); ctx.restore(); Lumen.lamp(g.x, g.a - 156, 110, '#ffd98a', 0.6); Lumen.lamp(g.x, g.a - 40, 100, '#ffd98a', 0.4);
      ctx.save(); ctx.translate(g.x, g.b + h); ctx.rotate(Math.sin(G.clock * 0.9 * z + i) * 0.008); ctx.translate(0, -h + Math.sin(G.clock * 1.4 * z + g.x) * 1.5); blitSprite(artSprite('ktShip' + i % 3 + '_' + h, 236, h + 54, 118, 16, c => KTart.ship(c, h, i % 3)), 0, 0); ctx.restore(); Lumen.lamp(g.x, g.b + 6, 130, '#ffd98a', 0.8);
    });
  },
  drawDragon(st, t) {
    const d = st.dr, h = d.hist; if (!h.length) return; const V = Cam.view(), face = Math.cos(d.a) < 0 ? -1 : 1, sh = d.shake > 0 ? Math.sin(t * 50) * 5 * d.shake : 0, near = (x, y, m) => x > V.x - m && x < V.x + V.w + m && y > V.y - m && y < V.y + V.h + m;
    { const n = this.body(st, 500), n2 = this.body(st, 470), dx = Math.sign(n[0] - n2[0]) || -1; if (near(n[0], n[1], 150)) Quill.bare(() => { ['#4a817a', '#d2a044', '#b04434'].forEach((c, i) => KTart.strip(n[0], n[1] + i * 3 - 3, dx, 88 + i * 14, 11, c, t, i)); }); }
    for (let k = 12; k >= 1; k--) { const [x, y] = this.body(st, 20 + k * 38); if (!near(x, y, 80)) continue; const [x2, y2] = this.body(st, k * 38), a = Math.atan2(y2 - y, x2 - x), fl = Math.cos(a) < 0; ctx.save(); ctx.translate(x, y + sh * (k % 2 ? 1 : -1)); ctx.rotate(fl ? a + 3.1416 : a); if (fl) ctx.scale(-1, 1); KTart.put('ktHoop' + k, 70, 116, 36, 64, c => KTart.hoop(c, k), 1.2); ctx.restore(); if (k % 2) Lumen.lamp(x, y, 116, k % 3 ? '#f0b060' : '#e88a4c', 0.46); }
    if (near(d.x, d.y, 180)) {
      ctx.save(); ctx.translate(d.x, d.y + sh); ctx.rotate(face < 0 ? d.a + 3.1416 : d.a); if (face < 0) ctx.scale(-1, 1); ctx.scale(1.12, 1.12);
      if (d.jaw > 0.2) Quill.bare(() => { ctx.fillStyle = '#4a141c'; ctx.beginPath(); ctx.moveTo(12, 8); ctx.lineTo(90, 2); ctx.lineTo(84, 8 + d.jaw * 34); ctx.lineTo(20, 24); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#c4604c'; ctx.strokeStyle = '#2a1416'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(24, 18); ctx.quadraticCurveTo(48, 6 + d.jaw * 14, 82, 6 + d.jaw * (20 + Math.sin(t * 9) * 4)); ctx.quadraticCurveTo(56, 20 + d.jaw * 18, 24, 24); ctx.fill(); ctx.stroke(); });
      ctx.save(); ctx.translate(18, 14); ctx.rotate(d.jaw * 0.55); KTart.put('ktJaw', 112, 76, 26, 24, c => KTart.jaw(c), 1.3); ctx.restore(); KTart.put('ktHead', 236, 214, 118, 120, c => KTart.head(c), 1.3);
      const bl = (t % 3.7) < 0.12 || d.calm > 0.6; Quill.bare(() => {
        if (bl) { ctx.fillStyle = '#b3422f'; ctx.strokeStyle = '#2a1416'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(27, -28, 13, 11.6, 0, 0, 6.3); ctx.fill(); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(15, -25); ctx.quadraticCurveTo(28, -16, 40, -26); ctx.stroke(); } else { ctx.fillStyle = '#8a2c22'; circle(31, -27, 7.4); ctx.fill(); ctx.fillStyle = '#1c1014'; ctx.beginPath(); ctx.ellipse(31.6, -27, 3.2, 6.8, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#fffbe8'; circle(34, -30.4, 2); ctx.fill(); }
        // two long barbels
        for (const s of [0, 1]) for (const [w, c] of [[5.4, '#2a1416'], [3, s ? '#e0bd74' : '#d2a044']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(82, -8 + s * 3); ctx.bezierCurveTo(78, 22 + s * 8, 34, 34 + Math.sin(t * 4 + s) * 9, -6 - s * 24, 42 + s * 14 + Math.sin(t * 4 + s + 1) * 12); ctx.stroke(); }
      }); ctx.restore(); Lumen.lamp(d.x + face * 30, d.y - 14, 180, '#f0905a', 0.55);
    }
    // sparks on its silk
    for (const e of st.embers) if (e.X !== undefined) { if (e.t < 0) { const u = 1 + e.t / 0.8, X = e.X + 60 * (1 - u), Y = e.Y - 330 * (1 - u); Quill.bare(() => { ctx.lineCap = 'round'; for (const [w, c, l] of [[6, 'rgba(214,110,44,0.7)', 30], [2.6, '#fbe6a4', 20]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(X + l * 0.3, Y - l); ctx.lineTo(X, Y); ctx.stroke(); } }); Lumen.lamp(X, Y, 70, '#ffd47a', 0.8); } else { ctx.save(); ctx.translate(e.X, e.Y + 5); KTart.flame(G.clock + e.u, 0.45 + e.t * 0.16); ctx.restore(); Lumen.lamp(e.X, e.Y - 10, 110 + e.t * 14, '#f0953a', 0.85); } }
    // the ropes that hang from it
    for (const r of st.ropes) { const [bx, by] = this.body(st, r.d), on = r.tied >= 0; Quill.bare(() => BLart.rope(bx, by + 26, r.x, r.y - (on ? 10 : 6), 4, on ? 12 : 24, '#c9a56c')); if (on) continue; ctx.save(); ctx.translate(r.x, r.y); KTart.put('ktKnot', 30, 44, 15, 12, c => KTart.knot(c), 1.4); ctx.restore(); if (!r.held) Lumen.lamp(r.x, r.y, 70, '#ffe08a', 0.6); }
  },
  drawTop() {
    const st = G.mst; for (const [i, x] of KT.rings.entries()) if (Cam.see(x * T, 16.5 * T, 80)) { const on = st.ropes.some(r => r.tied === i); blitSprite(artSprite('ktRing' + on, 46, 48, 23, 42, c => KTart.ring(c, on), 1.3), x * T, 17 * T); }
    Props.draw('front'); if (st.fw.length) Quill.bare(() => { for (const f of st.fw) { ctx.save(); KTart.fire(f.x, f.y, f.t * 1.6, f.col, f.r, f.s); ctx.restore(); if (f.t < 0.5) Lumen.lamp(f.x, f.y, f.r * 2.2, f.col, 0.8 * (1 - f.t * 2)); } });
    // how much wind is left, by the runner's hands
    if (st.hang && st.lift < KT.lift - 0.02) HUD.meter(st.run.x + 11, st.run.y - 34, 38, st.lift / KT.lift, '#a9d0d6'); for (const r of st.ropes) if (r.held && r.k > 0) HUD.meter(KT.rings[r.ring] * T, 14.6 * T, 44, r.k, '#e2b454');
  },
  hud() {
    const st = G.mst; HUD.count(0, c => PICKUP_ART.star(c, 0), Pickups.got, Pickups.total); if (G.mode !== 'play' || st.phase === 'won') return; const R = st.run, K = st.fly, d = st.dr, q = this.plan(st);
    if (st.phase === 'start') { HUD.prompt(R.id, 'right', 'Run!'); return; }
    if (st.tan > 0.3 && Math.abs(R.vx) < 60 && R.grounded) { HUD.prompt(R.id, 'right', 'Run it up!'); return; }
    if (st.haul) return;
    if (st.phase === 'fly' && q && q.fly && q.on && !R.onMover && d.st !== 'ride' && q.e < KT.ride.x0 * T - 40) { // (over the harbour one waits for the dragon)
      const near = q.e - q.cx < 330; if (near && R.grounded && st.seen.fly !== q.i) HUD.prompt(R.id, ['jump', 'act'], 'Jump and hold'); if (!R.grounded && !st.hang && near) HUD.prompt(R.id, 'act', 'Hold!'); if (st.hang) { st.flown = q.i; } }
    if (st.hang && st.lift > 0.2 && R.y > (q ? q.y - 120 : 0) && !(st.inK && st.inK.up) && !K.input.up) HUD.prompt(K.id, 'jump', 'Pull up!');
    if (st.phase === 'fly' && st.wash.some(w => !w.off && w.x0 - K.x < 260 && w.x1 > K.x && w.i < 2) && st.cd <= 0) HUD.prompt(K.id, 'act', 'Swoop!'); if (st.crows.some(c => c.t > 0 && !c.out && Math.abs(c.x - K.x) < 170) && st.cd <= 0) HUD.prompt(K.id, 'act', 'Swoop!');
    const l = st.lan.find(m => !(m.lit > 0) && m.x + 112 > R.x - 30 && m.x < R.x + 420); if (l && R.x > 300 * T && R.x < 384 * T) { if (st.fire > 0) HUD.point(l.x + 56, l.y - 4, { col: '#ffb04a' }); else { const b = KT.bowls.reduce((a, c) => (Math.abs(c[0] * T - R.x - 60) < Math.abs(a[0] * T - R.x - 60) ? c : a)); HUD.point(b[0] * T, b[1] * T - 150, { col: '#ffb04a' }); } }
    if (d.st === 'ride' && d.up && d.wait) HUD.point(d.x - 130, d.y - 40, { text: 'Jump on!' });
    if (st.phase === 'ride') { for (const e of st.embers) if (e.t > 0) HUD.point(e.X, e.Y - 34, { id: R.id }); const g = st.gates.find(g => !g.done); if (g && g.x - d.x < 620) HUD.point(g.x, (g.a + g.b) / 2, { id: K.id }); }
    if (st.ropes.length) { const h = st.ropes.find(r => r.held); if (!h) { const r = st.ropes.filter(r => r.tied < 0).sort((a, b) => Math.hypot(a.x - K.x, a.y - K.y) - Math.hypot(b.x - K.x, b.y - K.y))[0]; if (r) HUD.point(r.x, r.y - 8, { id: K.id }); } else { const i = this.goal(st); HUD.point(KT.rings[i] * T, 15.6 * T, {}); if (h.ring >= 0 && Math.abs(R.x + 11 - KT.rings[i] * T) < 40) HUD.prompt(R.id, 'act', 'Hold: tie!'); } }
  },
};
