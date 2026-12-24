/* Pip & Bo - Level 34-3 Mead Hall Feast Brawl (team, World 34 Viking Voyage, mode 'meadhall'). Rebuilt December 2026.

   When Vikings are hungry, they fight. The hall is full of them, and Pip and Bo are the two cooks. Whoever gets food in the
   mouth chews, goes all happy, sits down at the wall and joins in the song, which grows with every one of them.
   The floor has a depth: both walk left, right, up (to the back) and down (to the front). At a heap of food they pile it on
   their heads (4 at most). Action = throw the top one, it finds the next hungry mouth ahead by itself; hold = all of it, one
   after the other; nobody hungry ahead = pass it to the partner. With empty hands action is a bonk with the pan: it knocks a
   Viking on his bottom, bats mugs and barrels away, lets a net of hams down, and pops the partner out of a barrel.
   A charging Viking, a flying mug, a barrel or a ram knocks them over and the food flies off. The third knock in a short time
   and they are put in a barrel; both in barrels = the fight begins again.
     1 the first table: a brawl, a dust cloud with three in it, mugs; at last a giant cloud, and a whole boar to throw in,
       which takes both of them   2 the barrel stairs: barrels of stew roll down; bat them along a row of Vikings
     the longest table: on silver trays over it, food in the middle, open mouths at both edges, jellies, cheese ramps, fire
     3 the great fire: rams, two huge ones, hams in nets   4 the lights go out: a troll. He is only hungry too.
   Places: x along the hall, z the depth (0 the back edge .. 1 the front), h over the floor; MH.Y(z), MH.S(z) = the size there.
   Tables: MH.A (the fights and their waves), MH.OB, MH.FD, MH.MT (the long table). Paintings: hall-art.js (HALL).
   Computer: js/cpu/levels/world34/mead-hall-feast-brawl.js asks MODES.meadhall.plan(st, id), as the prompts do. */
'use strict';

const MH = (() => {
  const FY = 1500, DZ = 210;
  // waves: [how many may be left when it comes, who]: n a brawler, m one who throws mugs, c a cloud of 3, C the giant cloud,
  // b a huge one, r two with a ram, l five in a row
  const A = [
    { k: 'first', x0: 420, x1: 1660, cp: 520, atk: 1, heaps: [[820, 0], [1330, 2]], waves: [[0, 'nnn'], [1, 'nnnn'], [1, 'cnn'], [1, 'mmnnn'], [1, 'C']] },
    { k: 'stairs', x0: 2060, x1: 3320, cp: 2160, atk: 2, heaps: [[2260, 1], [3120, 3]], stairs: 2690, waves: [[0, 'nnnn'], [2, 'l'], [2, 'cmn'], [2, 'bnnn'], [1, 'll']] },
    { k: 'ride', x0: 3700, x1: 12500, cp: 3900 },
    { k: 'fire', x0: 12940, x1: 14220, cp: 13040, atk: 3, heaps: [[13080, 0], [14080, 1]], hearth: 13580, nets: [13260, 13580, 13900], waves: [[0, 'nnnnn'], [2, 'rnn'], [2, 'bb'], [2, 'cmmn'], [3, 'rnnnnn']] },
    { k: 'troll', x0: 14600, x1: 15900, cp: 14700, heaps: [[14740, 2], [15120, 3]], tx: 15610 },
  ];
  const COUNT = { n: 1, m: 1, c: 3, C: 8, b: 1, r: 2, l: 5 }, TOTAL = A.reduce((s, a) => s + (a.waves || []).reduce((q, [, w]) => q + [...w].reduce((v, k) => v + COUNT[k], 0), 0), 0);
  // the longest table: the gaps with fire in them, what stands on it, the food, the mouths (0 at the back edge, 1 at the front)
  const GAP = [[6120, 6420], [8260, 8600], [10640, 11040]], END = 12200, GONG = 12440;
  const OB = [
    [4560, 'candle', 0.3], [4800, 'candle', 0.72], [5080, 'jelly', 0.5], [5560, 'wrest', 0.5], [6030, 'wedge', 0.5], [6760, 'candle', 0.5], [6980, 'jelly', 0.25], [7000, 'jelly', 0.78], [7480, 'wrest', 0.5], [7780, 'candle', 0.24], [7800, 'candle', 0.76], [8160, 'wedge', 0.5],
    [8900, 'jelly', 0.5], [9280, 'candle', 0.3], [9300, 'candle', 0.55], [9660, 'wrest', 0.5], [9900, 'wrest', 0.5], [10260, 'jelly', 0.3], [10300, 'candle', 0.72], [10540, 'wedge', 0.5], [11340, 'candle', 0.24], [11360, 'candle', 0.76], [11640, 'jelly', 0.5], [12120, 'wedge', 0.5]].map(([x, k, z]) => ({ x, k, z }));
  const FD = []; for (const [x, z, n, h] of [[4180, 0.5, 4], [4900, 0.3, 3], [5090, 0.5, 3, 150], [5700, 0.6, 4], [6270, 0.5, 3, 150], [6560, 0.4, 3], [6990, 0.5, 3], [7240, 0.5, 4], [7900, 0.5, 3], [8420, 0.5, 3, 160], [8720, 0.5, 3], [8910, 0.5, 3, 150], [9420, 0.7, 4], [10060, 0.5, 4], [10840, 0.5, 4, 165], [11160, 0.5, 4], [11480, 0.5, 3], [11650, 0.5, 3, 150]]) for (let i = 0; i < n; i++) FD.push({ x: x + (i - (n - 1) / 2) * 62, z, h: h ? h - (i - (n - 1) / 2) ** 2 * 14 : 0, k: (FD.length * 5 + (x >> 4)) % 8 });
  const MT = [4430, 4690, 5260, 5400, 5830, 5960, 6640, 6860, 7130, 7330, 7640, 7940, 8060, 8820, 9080, 9180, 9500, 9780, 10160, 10420, 11260, 11440, 11560, 11800, 11900, 12000].map((x, i) => ({ x, s: [0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1][i], i: (i * 5 + 1) % 8 }));
  return { FY, DZ, A, TOTAL, GAP, END, GONG, OB, FD, MT, COUNT, Y: z => FY + z * DZ, S: z => 0.86 + 0.24 * z, HS: 2.1, FULL: 4, Z: 0.9, SEAT: 62, RIDE: 640, lerp: (a, b, u) => a + (b - a) * u, ease: u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); },
    gap: x => GAP.find(g => x > g[0] && x < g[1]), rnd: (a, b) => a + Math.random() * (b - a) };
})();

defineOutfit('w34feast', {
  pip: [['apron', { col: '#fff6e4', trim: '#3f8f6a' }], ['neckerchief', { col: '#3f8f6a' }], ['chef', { col: '#fffdf4', band: '#3f8f6a' }]],
  bo: [['shirt', { col: '#f4e4c4', stripe: '#8a2c3c' }], ['apron', { col: '#a83448', trim: '#ffd98a' }], ['saucepan', { col: '#c4ccd8' }]],
});

Object.assign(Sfx.extra, {
  mhPick(n = 0) { this.tone(420 + n * 90, 0.07, 'triangle', 0.05, 560 + n * 110); this.noise(0.03, { f: 1800, to: 900, vol: 0.05 }); },
  mhThrow() { this.noise(0.16, { f: 900, to: 2800, vol: 0.09 }); this.tone(320, 0.14, 'triangle', 0.04, 760); },
  mhYum(n = 0) { const s = [0, 2, 4, 5, 7, 9, 11, 12][n % 8], f = 392 * 2 ** (s / 12); this.noise(0.07, { f: 1500, to: 500, vol: 0.12 }); this.tone(f, 0.16, 'triangle', 0.07, f); this.tone(f * 1.5, 0.12, 'sine', 0.035, null, 0.05); },
  mhBonk() { this.tone(620, 0.3, 'triangle', 0.09, 590); this.tone(1240, 0.2, 'sine', 0.04, 1180); this.noise(0.05, { f: 3000, to: 900, vol: 0.18 }); },
  mhSwish() { this.noise(0.12, { f: 700, to: 2200, vol: 0.06 }); },
  mhGrr(k = 1) { for (let i = 0; i < 4; i++) this.tone((130 + i * 18) * k, 0.12, 'sawtooth', 0.035, (100 + i * 12) * k, i * 0.09); },
  mhCharge() { this.noise(0.4, { f: 300, to: 900, vol: 0.13 }); this.tone(150, 0.4, 'sawtooth', 0.04, 320); },
  mhOof() { this.tone(260, 0.2, 'square', 0.05, 90); this.noise(0.14, { f: 900, to: 200, vol: 0.2 }); },
  mhClank() { this.tone(1500, 0.12, 'square', 0.03, 1380); this.tone(2210, 0.16, 'triangle', 0.04, 2100, 0.02); this.noise(0.05, { f: 4200, to: 2000, vol: 0.13 }); },
  mhRoll() { this.noise(0.14, { f: 220, to: 160, vol: 0.13 }); this.tone(82, 0.1, 'triangle', 0.05, 70); },
  mhStrike() { this.noise(0.4, { f: 1600, to: 300, vol: 0.3 }); for (let i = 0; i < 7; i++) this.tone(300 + Math.random() * 500, 0.08, 'square', 0.035, 180, 0.03 + i * 0.05); },
  mhPop() { this.tone(300, 0.12, 'sine', 0.12, 900); this.noise(0.08, { f: 1200, to: 2800, vol: 0.12 }); },
  mhBarrel() { this.tone(150, 0.16, 'triangle', 0.13, 90); this.noise(0.1, { f: 700, to: 300, vol: 0.2 }); },
  mhHeave() { this.noise(0.4, { f: 400, to: 1800, vol: 0.14 }); this.tone(200, 0.4, 'triangle', 0.08, 640); },
  mhBoing() { this.tone(180, 0.4, 'sine', 0.13, 620); this.tone(90, 0.3, 'triangle', 0.08, 300); },
  mhGong() { for (const [f, v] of [[98, 0.2], [147, 0.12], [233, 0.08], [311, 0.06], [466, 0.05]]) this.tone(f, 2.6, 'sine', v, f * 0.985); this.noise(1.4, { f: 2400, to: 300, vol: 0.2 }); },
  mhSkol() { for (const [f, d] of [[262, 0], [330, 0], [392, 0], [523, 0.16], [659, 0.16]]) for (const o of [1, 1.007]) this.tone(f * o, 0.42, 'sawtooth', 0.018, f * o * 0.98, d); this.noise(0.3, { f: 800, to: 1200, vol: 0.1 }); Sfx.extra.mhClank.call(this); },
  mhStomp(k = 1) { this.tone(70, 0.4, 'sine', 0.24 * k, 34); this.noise(0.3, { f: 300, to: 70, vol: 0.34 * k }); },
  mhRoar() { this.noise(1.1, { f: 420, to: 130, vol: 0.34 }); this.tone(96, 1.1, 'sawtooth', 0.1, 52); this.tone(143, 0.9, 'square', 0.045, 70); },
  mhGulp() { this.tone(300, 0.12, 'sine', 0.14, 120); this.tone(180, 0.18, 'sine', 0.16, 70, 0.12); },
  mhBurp() { for (let i = 0; i < 16; i++) this.tone(92 - i * 2 + Math.random() * 22, 0.13, 'sawtooth', 0.09, 60, i * 0.085); this.noise(1.5, { f: 260, to: 90, vol: 0.3 }); },
  mhWind() { this.noise(1.3, { f: 300, to: 1500, vol: 0.22 }); },
  mhRumble() { for (let i = 0; i < 5; i++) this.tone(64 + (i & 1) * 16, 0.2, 'triangle', 0.12, 48, i * 0.13); },
});
// what the hall sings: a drinking song; the second voice is the Vikings themselves, as loud as there are happy ones
Object.assign(MUSIC_INST, { mhchoir: { w: 'sawtooth', w2: 'sawtooth', det: 17, mix: 1, lp: 1050, q: 1.6, a: 0.05, d: 0.1, s: 0.9, r: 0.12, vol: 0, vib: [5, 16] }, mhbass: { w: 'sawtooth', w2: 'square', det: 9, mix: 0.6, lp: 420, q: 2, a: 0.04, d: 0.1, s: 0.9, r: 0.12, vol: 0 } });
SONGS.feast = {
  bpm: 138, vol: 0.45, beats: 4, root: 62, scale: 'mixo', swing: 0.12, form: ['A', 'A', 'B', 'C', 'A', 'B', 'C', 'C'],
  inst: { lead: 'fiddle', lead2: 'mhchoir', bass: 'tuba', arp: 'mhbass', comp: 'accordion' }, oct: { lead: 1, arp: -2 },
  bass: '0 . 2 . 0 . 2 .', arp: '0 - - - 2 - - -', comp: '. x . x . x . x', drums: { k: 'X...x...', t: '..x...xx', j: '.x.x.x.x' },
  sec: {
    A: { ch: [0, 0, 3, 4], lead: ['0 2 4 4 5 4 2 0', '4 4 6 5 4 - 2 .', '3 5 7 7 8 7 5 3', '4 6 8 7 6 5 4 .'], lead2: ['0 - 4 - 4 - 2 -', '4 - 4 - 4 - - .', '3 - 5 - 7 - 5 -', '4 - 6 - 4 - - .'] },
    B: { ch: [0, 6, 3, 4], lead: ['7 6 7 9 7 5 4 2', '6 5 6 8 6 4 3 1', '5 4 5 7 5 3 2 0', '4 5 6 7 8 6 4 .'], lead2: ['7 - 7 7 4 - 4 -', '6 - 6 6 3 - 3 -', '5 - 5 5 3 - 3 -', '4 - 5 - 6 - 4 .'] },
    C: { ch: [0, 3, [0, 4], 0], lead: ['7 - 7 5 4 - 2 4', '5 - 5 7 5 - 3 -', '4 5 4 2 1 2 1 -1', '0 - 0 2 0 - . .'], lead2: ['7 - - - 4 - - -', '5 - - - 7 - - -', '4 - 2 - 1 - 4 -', '0 - 0 . 0 - . .'] },
  },
};

/* ---------- the rules ---------- */
MODES.meadhall = {
  medals: { bronze: 'Feed the whole hall', goals: [{ key: 'fed', gold: MH.TOTAL + 12, silver: MH.TOTAL + 6, more: true, word: 'fed Viking', plural: 'Vikings fed' }, { key: 'knocks', gold: 10, silver: 18, word: 'knock', plural: 'knocks' }] },
  medalValues() { const s = G.mst; return { fed: s.fed, knocks: s.knocks }; },
  stats() { const s = G.mst; return [['Vikings fed', '' + s.fed], ['Best row in one go', '' + s.best], ['Knocked over', '' + s.knocks], ['Barrels', '' + s.barrels], ['Tries', '' + (G.falls + 1)]]; },
  music() { const s = G.mst, n = s && s.vk ? Math.min(1, s.fed / 60) : 0, cold = s && s.cold ? 1 - s.cold * 0.85 : 1; MUSIC_INST.mhchoir.vol = (s && s.fed ? 0.012 + 0.05 * n : 0) * cold * (s && s.win ? 1.4 : 1); MUSIC_INST.mhbass.vol = s && s.win > 3 ? 0.2 : 0; return { song: 'feast', rate: s && s.cold > 0.5 ? 0.9 : 1 }; },

  setup(st) {
    HALL.scenes(); const P = () => ({ x: 0, z: 0.5, h: 0, vx: 0, vz: 0, vh: 0, face: 1, inv: [], pick: 0, cool: 0, bonk: 0, thr: 0, held: 0, kd: 0, ko: 0, koT: 0, bar: 0, safe: 0, run: 0, sway: 0, grab: 0, buf: 0, lift: 0 });
    Object.assign(st, { t: 0, flow: 'walk', a: 0, wave: 0, pl: [P(), P()], vk: [], sh: [], mg: [], fl: [], br: [], nets: [], dish: null, dishes: [], fed: 0, fed0: 0, knocks: 0, barrels: 0, best: 0, row: 0, rowT: 0, told: {}, cut: 0, veil: 0, slowT: 0, cam: null, cold: 0, win: 0, seats: [], bits: [], tries: 0, rx: 0, mt: MH.MT.map(m => Object.assign({ fed: 0 }, m)), fd: MH.FD.map(f => Object.assign({ got: 0 }, f)), ob: MH.OB.map(o => Object.assign({ hit: 0 }, o)), gong: 0, tr: null, go: 0, look: '' });
    st.pl[0].x = 200; st.pl[1].x = 130; st.pl[0].z = 0.42; st.pl[1].z = 0.68; this.seat(st);
  },
  seat(st) { G.players.forEach((p, i) => { const q = st.pl[i]; Object.assign(p, { x: q.x - PW / 2, y: MH.Y(q.z) - q.h - 86, vx: q.vx, vy: 0, grounded: true, alive: true, hide: true, stun: 0, face: q.face }); }); st.hideMarks = true; },
  say(st, k, secs = 9e9) { if (st.told[k] > G.time) return false; st.told[k] = G.time + secs; return true; },
  slow(st, k, secs) { st.slowT = secs * k; G.slow = reduceMotion ? 1 : k; },
  inp(st, id) { const i = G.players[id].input, q = st.pl[id], live = !st.cut && !st.win && q.kd <= 0 && !q.grab; return { x: live ? (i.right ? 1 : 0) - (i.left ? 1 : 0) : 0, z: live ? (i.down ? 1 : 0) - (i.up || i.jump ? 1 : 0) : 0, act: live && i.act }; },
  area(st) { return MH.A[Math.min(st.a, 4)]; },
  word(s, x, z, h, col = '#ffe27a', sz = 30) { FX.word(s, x, MH.Y(z) - h, col, sz); },
  bit(st, k, x, y, o) { st.bits.push(Object.assign({ k, x, y, vx: MH.rnd(-160, 160), vy: MH.rnd(-420, -200), r: 0, vr: MH.rnd(-8, 8), s: 0.7, t: 0, end: 0.9 }, o)); },

  /* ---------- who comes ---------- */
  spawn(st, code) {
    const A = this.area(st), V = Cam.view(), R = MH.rnd; [...code].forEach((k, i) => {
      const right = (i + st.wave) % 2 === 0 || k === 'l' || k === 'r', v = { k, i: hash(st.wave * 7 + i, st.a + 3) % 8, x: right ? Math.min(A.x1 + 60, V.x + V.w + 60) : Math.max(A.x0 - 60, V.x - 60), z: R(0.15, 0.9), h: 0, vh: 0, vx: 0, face: right ? -1 : 1, t: R(0, 3), m: 'in', T: 0.8, s: 1, hp: 1, cool: R(0.8, 2.6), tg: i % 2, side: right ? 1 : -1, ring: R(150, 230), oz: R(-0.3, 0.3), n: 0, dl: i * 0.14 };
      v.x1 = clamp(v.x + (right ? -1 : 1) * R(180, 420), A.x0 + 60, A.x1 - 60); if (st.wave === 0 && k === 'n') { v.x1 = A.x0 + 560 + i * 150; v.z = [0.3, 0.7, 0.45, 0.15, 0.85][i % 5]; }
      if (k === 'n' && i % 3 === 2) { v.over = 1; v.x = v.x1 + R(-40, 40); v.z1 = v.z; v.z = -0.3; v.T = 0.7; }
      if (k === 'c' || k === 'C') Object.assign(v, { hp: MH.COUNT[k], s: k === 'C' ? 1.7 : 1, z: 0.5, ks: Array.from({ length: MH.COUNT[k] }, (_, j) => (v.i + j * 3) % 8) });
      if (k === 'b') Object.assign(v, { hp: 4, s: 1.62, i: [0, 4][i % 2], z: 0.3 + i * 0.4 });
      if (k === 'r') Object.assign(v, { hp: 2, z: 0.5, m: 'rin', T: 1.4, i2: (v.i + 3) % 8, x1: A.x1 - 90 });
      if (k === 'l') { for (let j = 0; j < 5; j++) st.vk.push(Object.assign({}, v, { k: 'n', m: 'march', i: (v.i + j) % 8, x: A.x1 + 80 + j * 72, z: [0.62, 0.3][i % 2], dl: 0, t: j * 0.1, row: i, vx: -86, sh: 1 + (i + j) % 4 })); return; }
      if (k === 'C') { v.x = A.x1 + 160; v.x1 = A.x1 - 330; v.T = 1.6; }
      v.x0 = v.x; v.z0 = v.z; st.vk.push(v);
    });
    if (this.say(st, 'grr', 2)) Sfx.play('mhGrr');
  },
  hungry(st) { return st.vk.filter(v => !v.ok); },
  left(st) { return st.vk.reduce((s, v) => s + (v.ok ? 0 : v.k === 'b' || v.k === 'n' || v.k === 'm' ? 1 : v.hp), 0); },
  waves(st, dt) {
    const A = this.area(st), n = this.left(st); if (!A.waves) return; const w = A.waves[st.wave]; st.gapT = Math.max(0, (st.gapT || 0) - dt);
    if (w && n <= w[0] && st.gapT <= 0) { this.spawn(st, w[1]); st.wave++; st.gapT = 1.2; if (w[1] === 'C') { st.dish = { k: 'boar', x: A.x0 - 80, x1: A.x0 + 330, z: 0.6, on: [0, 0], T: 0, t: 0 }; Sfx.play('mhRumble'); } if (w[1] === 'll') this.word('Two rows!', Cam.sx(0.5) || A.x1 - 300, 0, 200, '#ffffff', 34); }
    else if (!w && !n && !st.dish) { st.go += dt; if (st.go > 0.5) this.done(st); }
  },
  // everybody here is fed: mugs up, and on
  done(st) {
    st.go = 0; const A = this.area(st); Sfx.play('mhSkol'); Sfx.play('vikingCheer'); FX.word('SKOL!', (st.pl[0].x + st.pl[1].x) / 2, MH.FY - 90, '#ffe27a', 76); Cam.punch(0.05); fxShake(0.2); st.cheer = 1.6; st.flow = 'walk'; st.a++; st.wave = 0; st.br = []; st.mg = []; st.tries = 0;
    for (const p of st.pl) { p.ko = 0; if (p.bar) this.free(st, p); } confetti(A.x0 + 300, MH.FY - 60, 26); confetti(A.x1 - 300, MH.FY - 60, 26);
    // a few of them come along
    const nx = MH.A[st.a]; if (nx && nx.heaps) st.vk.filter(v => v.ok && v.m === 'sit').slice(-11).forEach((v, i) => { v.m = 'home'; v.came = st.a; v.dl = 0.8 + i * 0.12; v.sx = this.chair(st, nx.x0 + 160 + (i * 137) % (nx.tx ? 640 : 900), 1); v.sz = -0.14; });
  },
  enter(st) {
    const A = this.area(st); st.flow = 'fight'; st.fed0 = st.fed; st.wave = 0; st.gapT = 0.2; st.go = 0; st.barT = 1.4; st.nets = (A.nets || []).map(x => ({ x, z: 0.5, m: 'up', T: 0 })); if (A.k === 'troll') this.troll(st);
    if (A.k === 'ride') { st.flow = 'ride'; st.rx = st.pl.reduce((s, p) => s + p.x, 0) / 2; st.rv = 260; for (const p of st.pl) { p.ko = 0; p.rx = p.x - st.rx; p.hop = 0; p.h = 40; p.vh = 260; } Sfx.play('mhClank'); Sfx.play('mhBoing'); FX.word('Trays!', st.rx, MH.FY - 60, '#ffffff', 40); st.vk = st.vk.filter(v => v.ok); }
    else if (st.a) FX.word(['', 'The barrel stairs', '', 'The great fire', ''][st.a], A.x0 + 520, MH.FY - 110, '#ffffff', 34);
  },
  cp(st) {   // both in barrels: this fight once more
    const A = this.area(st); st.vk = st.vk.filter(v => v.ok && (v.x < A.x0 - 100 && v.m === 'sit' || v.came === st.a)); Object.assign(st, { sh: [], mg: [], fl: [], br: [], dish: null, bits: [], cut: 0, veil: 1, fed: st.fed0, cam: null, tries: st.tries + 1, row: 0 }); st.seats = st.seats.filter(s => s.x < A.x0 - 100);
    st.pl.forEach((p, i) => Object.assign(p, { x: A.cp + i * 70, z: 0.4 + i * 0.25, h: 0, vx: 0, vh: 0, inv: [], kd: 0, ko: 0, bar: 0, safe: 1.6, grab: 0, face: 1 })); const ph = st.tr && st.tr.ph; this.enter(st); if (st.tr) { st.tr.ph = ph || 0; st.tr.m = 'roar'; st.tr.T = 1.6; st.tr.in = 1; st.tr.x = A.tx; st.cold = 1 - (ph || 0) * 0.3; }
  },

  /* ---------- food ---------- */
  // a Viking gets n bites; w = where it comes from (for the way he hops)
  feed(st, v, n = 1, dir = 1) {
    if (v.ok) return; if (v.sh) { this.bit(st, 'shd', v.x, MH.Y(v.z) - 50, { n: v.sh, vx: dir * 300, vy: -460, s: 0.8, end: 1 }); v.sh = 0; } if (v.k === 'c' || v.k === 'C') { for (let j = 0; j < n && v.hp > 0; j++) { v.hp--; const u = { k: 'n', i: v.ks[v.hp], x: v.x + MH.rnd(-30, 30), z: clamp(v.z + MH.rnd(-0.1, 0.1), 0.05, 0.95), h: 60, vh: 260, vx: (j % 2 ? 1 : -1) * MH.rnd(60, 200), face: 1, t: 0, s: 1, side: 1, dl: 0, cool: 1 }; st.vk.push(u); this.happy(st, u); } v.pop = 1; if (v.hp <= 0) { v.gone = 1; FX.smoke(v.x, MH.Y(v.z) - 50, 12, 'rgba(255,240,214,0.85)', 30); Sfx.play('mhPop'); } return; }
    if (v.k === 'r') { v.gone = 1; for (const [i, d] of [[v.i, -1], [v.i2, 1]]) { const u = { k: 'n', i, x: v.x + d * 70, z: v.z, h: 10, vh: 260, vx: d * 60, face: d, t: 0, s: 1, side: 1, dl: 0, cool: 1 }; st.vk.push(u); this.happy(st, u); } this.bit(st, 'ram', v.x, MH.Y(v.z) - 60, { vx: v.vx * 0.6 || 80, vy: -300, s: 0.8, end: 1.1 }); Sfx.play('mhBarrel'); return; }
    v.hp -= n; v.sq = 1; if (v.hp <= 0) { if (v.k === 'b') { this.word('Mmmh!', v.x, v.z, 230, '#ffffff', 40); hitStop(0.05); } this.happy(st, v, dir); } else { Sfx.play('mhYum', 0); v.m = 'chew'; v.T = 0.32; v.more = 1; }
  },
  happy(st, v) {
    v.ok = 1; v.m = 'chew'; v.T = 0.55; v.sq = 1; v.more = 0; st.fed++; st.row = st.t - st.rowT < 1.6 ? st.row + 1 : 1; st.rowT = st.t; st.best = Math.max(st.best, st.row); Sfx.play('mhYum', st.row - 1); const X = v.x, Y = MH.Y(v.z) - 100 * (v.s || 1); FX.glint(X + 8, Y); for (let i = 0; i < 4; i++) this.bit(st, 'crumb', X, Y + 10, { s: 0.6, end: 0.6, i });
    if (st.row === 3 || st.row % 5 === 0) FX.word(st.row < 5 ? 'x' + st.row : ['Yum! x', 'Feast! x', 'Bring more! x'][st.row / 5 % 3] + st.row, X, Y - 40, '#ffe27a', Math.min(54, 26 + st.row * 2)); if (st.row === 5 || st.row === 9) { Cam.punch(0.03); Sfx.play('vikingCheer'); }
  },
  // a free place near x along the wall (two rows)
  chair(st, x, keep) { const n = Math.round(x / MH.SEAT); for (let d = 0; d < 60; d++) for (const s of d ? [-1, 1] : [1]) for (const r of [0, 1]) { const q = n + s * d; if (!st.seats.some(k => k.q === q && k.r === r)) { st.seats.push({ q, r, x: q * MH.SEAT }); void keep; return q * MH.SEAT + r * 31; } } return x; },
  // those who march in a row hold their shields up: food from the front bounces off
  blocked(v, x) { return v.sh && v.m === 'march' && (x - v.x) * v.vx > 0; },
  // whom a throw from p would reach: the nearest hungry one ahead, attackers first
  mark(st, p, dir = p.face, all) {
    let b = null, bd = 1e9; for (const v of st.vk) { if (v.ok || v.m === 'in' && v.T > 0.4 || v.claim >= v.hp || !all && this.blocked(v, p.x)) continue; const dx = (v.x - p.x) * dir, dz = Math.abs(v.z - p.z); if (dx < -24 || dx > 620 || dz > 0.62) continue; const c = dx + dz * 260 - (v.m === 'aim' || v.m === 'dash' ? 170 : 0) - (v.k === 'C' ? 100 : 0); if (c < bd) { bd = c; b = v; } }
    const T = st.tr; if (T && T.in && !st.win && dir > 0) { const c = T.x - 200 - p.x; if (c < bd && (T.jaw || !b)) return { troll: 1, x: T.x - 150, z: 0.3 }; } return b;
  },
  toss(st, id) {
    const p = st.pl[id], o = st.pl[1 - id]; if (!p.inv.length || p.cool > 0) return; let v = this.mark(st, p); if (!v && !(st.tr && st.tr.in)) { v = this.mark(st, p, -p.face); if (v && Math.abs(v.x - p.x) < 330) p.face *= -1; else v = null; } if (!v) v = this.mark(st, p, p.face, true); const k = p.inv.pop(), s = { k, x: p.x + p.face * 20, z: p.z, h: 78, t: 0, x0: p.x + p.face * 20, z0: p.z, h0: 78, by: id, v, r: 0 };
    if (!v && !o.bar && o.inv.length < MH.FULL && (o.x - p.x) * p.face > 40 && Math.abs(o.x - p.x) < 640) { s.to = 1 - id; if (this.say(st, 'pass', 8)) FX.word('Here!', p.x, MH.Y(p.z) - 110, '#ffffff', 24); } if (v) v.claim = (v.claim || 0) + 1;
    s.T = v ? clamp(Math.abs(v.x - p.x) / 1050, 0.16, 0.5) : s.to !== undefined ? 0.42 : 0.4; st.sh.push(s); p.cool = p.inp && p.held > 0.3 ? 0.17 : 0.27; p.thr = 0.22; Sfx.play('mhThrow');
  },
  shots(st, dt) {
    for (const s of st.sh) {
      s.t += dt; s.r += dt * 14; const u = clamp(s.t / s.T, 0, 1), T = st.tr; let X, Z, Hh; if (s.v && s.v.troll) { [X, Hh] = this.mouth(st); Z = 0.3; Hh = MH.Y(0.3) - Hh; } else if (s.v) { X = s.v.x; Z = s.v.z; Hh = (s.v.h || 0) + 84 * s.v.s; } else if (s.to !== undefined) { const o = st.pl[s.to]; X = o.x; Z = o.z; Hh = 90; } else { X = s.x0 + st.pl[s.by].face * 300; Z = s.z0; Hh = 0; }
      s.x = MH.lerp(s.x0, X, u); s.z = MH.lerp(s.z0, Z, u); s.h = MH.lerp(s.h0, Hh, u) + Math.sin(u * Math.PI) * (s.v ? 26 + 40 * s.T : 90); if (u < 1) continue; s.done = 1;
      if (s.v && s.v.troll) { if (T.jaw) this.bite(st, s); else { Sfx.play('mhClank'); if (this.say(st, 'shut', 3)) this.word('His mouth is shut!', X - 270, 0.1, 215, '#ffffff', 24); st.fl.push({ k: s.k, x: X - 40, z: MH.rnd(0.3, 0.8), h: Hh, vh: 100, vx: -260, t: 0 }); } }
      else if (s.v) { s.v.claim = Math.max(0, (s.v.claim || 1) - 1); if (this.blocked(s.v, s.x0)) { Sfx.play('mhClank'); s.v.sq = 0.6; FX.sparks(X - 20 * Math.sign(X - s.x0), MH.Y(Z) - 60, 6, '#ffe9b0', Math.PI, 0.8, 260); if (this.say(st, 'shd', 5)) this.word(['Shields!', 'Bat a barrel at them!', 'Or get behind them!'][(st.shN = (st.shN || 0) + 1) % 3], X, 0, 170, '#ffffff', 28); st.fl.push({ k: s.k, x: X - 30 * Math.sign(X - s.x0), z: Z, h: 70, vh: 260, vx: -140 * Math.sign(X - s.x0), t: 0 }); } else if (!s.v.ok) this.feed(st, s.v, 1, Math.sign(X - s.x0) || 1); else st.fl.push({ k: s.k, x: X, z: Z, h: 80, vh: 200, vx: MH.rnd(-60, 60), t: 0 }); }
      else if (s.to !== undefined) { const o = st.pl[s.to]; if (o.inv.length < MH.FULL) { o.inv.push(s.k); Sfx.play('mhPick', o.inv.length); } } else st.fl.push({ k: s.k, x: X, z: Z, h: 0, vh: 160, vx: 60 * st.pl[s.by].face, t: 0 });
    }
    st.sh = st.sh.filter(s => !s.done);
    for (const f of st.fl) { f.t += dt; if (f.h > 0 || f.vh > 0) { f.vh -= 1500 * dt; f.h += f.vh * dt; f.x += f.vx * dt; if (f.h <= 0) { f.h = 0; if (Math.abs(f.vh) > 200) { f.vh *= -0.35; f.vx *= 0.5; } else { f.vh = 0; f.vx = 0; } } } } st.fl = st.fl.filter(f => f.t < 16 && !f.got);
  },

  /* ---------- the two cooks ---------- */
  cook(st, id, dt) {
    const p = st.pl[id], P = G.players[id], o = st.pl[1 - id], A = this.area(st), i = this.inp(st, id), tap = P.pendingAct && p.kd <= 0 && !p.grab && !st.cut && !st.win; p.inp = i;
    for (const k of ['pick', 'cool', 'bonk', 'thr', 'safe', 'buf']) p[k] = Math.max(0, p[k] - dt); p.sway += (-p.vx * 0.0011 - p.sway) * Math.min(1, dt * 7); if (tap) p.buf = 0.14; if ((p.koT -= dt) < 0 && p.ko > 0) { p.ko--; p.koT = 9; }
    if (p.grab) return; if (p.h > 0 || p.vh > 0) { p.vh -= 1500 * dt; p.h = Math.max(0, p.h + p.vh * dt); if (p.h <= 0) { p.vh = 0; if (p.kd > 0) { FX.dust(p.x, MH.Y(p.z), 1, 7, 'rgba(255,230,190,0.7)'); Sfx.play('mhBarrel'); if (p.ko >= 3 && !p.bar) this.barrel(st, id); } } }
    if (p.kd > 0) { p.kd -= dt; p.vx *= Math.exp(-dt * (p.h > 0 ? 0.6 : 6)); } else { const v = p.bar ? 215 : 335, w = p.bar ? 0.8 : 1.35; p.vx += (i.x * v - p.vx) * Math.min(1, dt * 13); p.vz += (i.z * w - p.vz) * Math.min(1, dt * 13); if (i.x) p.face = i.x; } if (p.kd > 0) p.vz *= Math.exp(-dt * 5);
    const V = Cam.view(), L = Math.max(st.flow === 'walk' ? 60 : A.x0 + 20, V.x + 34), R = Math.min(st.flow === 'fight' ? (A.tx ? A.tx - 330 : A.x1 - 20) : 1e9, V.x + V.w - 34); p.x += p.vx * dt; if (p.x < L) p.x = Math.min(L, p.x + 500 * dt); if (p.x > R) p.x = Math.max(R, p.x - 500 * dt); p.z = clamp(p.z + p.vz * dt, 0.03, 1); p.run += (Math.abs(p.vx) + Math.abs(p.vz) * 200) * dt;
    if (p.bar) { p.bar -= dt; p.spin = (p.spin || 0) + p.vx * dt / 40; for (const v of st.vk) if (!v.ok && v.k === 'n' && v.h < 5 && Math.abs(v.x - p.x) < 50 && Math.abs(v.z - p.z) < 0.16 && Math.abs(p.vx) > 120 && v.m !== 'dz') this.knock(st, v, Math.sign(p.vx)); if (p.bar <= 0) this.free(st, p); return; }
    if (p.kd > 0) return;
    // food goes on the head by itself
    if (p.pick <= 0 && p.inv.length < MH.FULL && !p.lift) {
      const h = (A.heaps || []).find(h => st.flow === 'fight' && Math.abs(h[0] - p.x) < 92 && p.z < 0.24); if (h) { p.inv.push([[0, 2, 3, 4], [2, 5, 4, 0], [7, 6, 1, 7], [1, 3, 0, 1]][h[1]][(Math.random() * 4) | 0]); p.pick = 0.15; h.pop = st.t; Sfx.play('mhPick', p.inv.length); }
      else { const f = st.fl.find(f => !f.got && f.t > 0.35 && f.h < 40 && Math.abs(f.x - p.x) < 46 && Math.abs(f.z - p.z) < 0.17); if (f) { f.got = 1; p.inv.push(f.k); p.pick = 0.08; Sfx.play('mhPick', p.inv.length); } }
    }
    // the action
    const D = st.dish, near = D && !D.fly && D.x === D.x1 && Math.abs(p.x - D.x) < 175 && Math.abs(p.z - D.z) < 0.42; p.lift = near && i.act ? Math.min(1, p.lift + dt * 5) : 0; if (D) D.on[id] = p.lift > 0.5 ? 1 : 0; if (near) { p.buf = 0; p.act = 'lift'; return; }
    const act = p.act = this.what(st, id); p.held = i.act ? p.held + dt : 0; if (act === 'throw') { if (p.buf > 0 && p.cool <= 0) { p.buf = 0; this.toss(st, id); } else if (p.held > 0.34 && this.mark(st, p)) this.toss(st, id); } else if (p.buf > 0 && p.bonk <= 0.06) { p.buf = 0; this.bonk(st, id); } void o;
  },
  // what the action would do right now
  what(st, id) {
    const p = st.pl[id], o = st.pl[1 - id]; if (o.bar && Math.abs(o.x - p.x) < 105 && Math.abs(o.z - p.z) < 0.34) return 'free'; if (st.nets.some(n => n.m === 'up' && Math.abs(n.x - p.x) < 60 && p.z < 0.3) && (!p.inv.length || this.under(st, st.nets.find(n => Math.abs(n.x - p.x) < 60)) > 1)) return 'net';
    if (st.br.some(b => !b.bat && b.z > -0.05 && Math.abs(b.x - p.x) < 100 && Math.abs(b.z - p.z) < 0.34)) return 'bat'; if (st.mg.some(m => !m.back && m.t > m.T * 0.45 && Math.abs(m.x - p.x) < 90 && Math.abs(m.z - p.z) < 0.4)) return 'bat'; return p.inv.length ? 'throw' : 'bonk';
  },
  under(st, n) { return n ? st.vk.reduce((s, v) => s + (!v.ok && Math.abs(v.x - n.x) < 200 ? Math.min(3, v.hp) : 0), 0) : 0; },
  bonk(st, id) {
    const p = st.pl[id], o = st.pl[1 - id]; p.bonk = 0.3; Sfx.play('mhSwish'); const hit = (x, z, h = 50) => { const X = x, Y = MH.Y(z) - h; FX.hit(X, Y, { k: 0.8, col: '#fff0b0' }); Sfx.play('mhBonk'); hitStop(0.03); };
    if (p.act === 'free') { p.face = Math.sign(o.x - p.x) || p.face; hit(o.x, o.z, 80); this.free(st, o); return; } if (p.act === 'net') { const n = st.nets.find(n => n.m === 'up' && Math.abs(n.x - p.x) < 60); hit(n.x, 0, 70); n.m = 'fall'; n.T = 0; Sfx.play('mhHeave'); return; }
    const b = st.br.find(b => !b.bat && b.z > -0.05 && Math.abs(b.x - p.x) < 118 && Math.abs(b.z - p.z) < 0.4); if (b) { const n = d => st.vk.filter(v => !v.ok && (v.x - b.x) * d > 0 && Math.abs(v.z - b.z) < 0.24).length, d = p.inp.x || (n(1) === n(-1) ? p.face : n(1) > n(-1) ? 1 : -1); p.face = d; b.bat = d; b.vx = d * 820; b.n = 0; b.h = Math.max(b.h, 8); hit(b.x, b.z, 40); fxShake(0.15); this.word(['BAM!', 'Off you go!', 'Bowling!'][(st.t * 7 | 0) % 3], b.x, b.z, 130, '#ffe27a', 34); return; }
    const m = st.mg.find(m => !m.back && Math.abs(m.x - p.x) < 110 && Math.abs(m.z - p.z) < 0.45); if (m) { m.back = 1; m.x0 = m.x; m.z0 = m.z; m.h0 = m.h; m.t = 0; m.T = 0.4; hit(m.x, m.z, m.h); return; }
    let v = null; for (const q of st.vk) if (!q.ok && q.k !== 'r' && Math.abs(q.x - p.x) < 86 * Math.max(1, q.s * 0.9) && Math.abs(q.z - p.z) < 0.26 && (!v || Math.abs(q.x - p.x) < Math.abs(v.x - p.x))) v = q; if (!v) return; p.face = Math.sign(v.x - p.x) || p.face; hit(v.x - p.face * 14, v.z, 90 * v.s);
    if (v.k === 'c') { v.pop = 1; if (v.hp > 1) { v.hp--; const u = { k: 'n', i: v.ks[v.hp], x: v.x, z: v.z, h: 50, vh: 300, vx: 0, face: -p.face, t: 0, s: 1, hp: 1, side: p.face, dl: 0, cool: 2, tg: id, ring: 180, oz: 0.1 }; st.vk.push(u); this.knock(st, u, p.face); } } else if (v.s > 1.1) { v.sq = 1; if (this.say(st, 'big', 6)) this.word('That won’t do! Feed it!', v.x, v.z, 240, '#ffffff', 26); } else this.knock(st, v, p.face);
  },
  knock(st, v, d) { v.m = 'fly'; if (v.sh) { this.bit(st, 'shd', v.x, MH.Y(v.z) - 50, { n: v.sh, vx: d * 260, vy: -420, s: 0.8, end: 1 }); v.sh = 0; } v.vh = 300; v.h = Math.max(v.h, 1); v.vx = d * 300; v.T = 1.7; v.row = undefined; FX.dust(v.x, MH.Y(v.z), d, 6, 'rgba(255,230,190,0.7)'); },
  hurt(st, id, d, w) {
    const p = st.pl[id]; if (p.safe > 0 || p.kd > 0 || p.grab || st.win || st.cut) return false; if (p.bar) { p.vx = d * 420; p.safe = 0.6; Sfx.play('mhBarrel'); return true; } st.knocks++; p.ko++; p.koT = 9; p.kd = 0.85; p.h = 2; p.vh = 330; p.vx = d * 330; p.safe = 2.1; p.face = -d; p.lift = 0; Sfx.play('mhOof'); hitStop(0.05); fxShake(0.3); FX.hit(p.x, MH.Y(p.z) - 40, { k: 1.1, col: '#ffe08a' }); Cam.kick(d * 8, -4);
    p.inv.splice(0).forEach((k, j) => st.fl.push({ k, x: p.x, z: clamp(p.z + MH.rnd(-0.2, 0.2), 0.05, 0.95), h: 80 + j * 16, vh: MH.rnd(180, 360), vx: MH.rnd(-190, 190), t: 0 })); if (w && this.say(st, 'ow' + w, 5)) this.word(w, p.x, p.z, 120, '#ffffff', 28); return true;
  },
  barrel(st, id) { const p = st.pl[id]; st.barrels++; p.bar = 8; p.kd = 0; p.ko = 0; p.safe = 1.2; Sfx.play('mhBarrel'); Sfx.play('mhPop'); this.word('Into the barrel!', p.x, p.z, 150, '#ffffff', 30); if (st.pl[1 - id].bar && !st.cut) { st.cut = 0.01; G.falls++; Sfx.play('mhRumble'); this.word('Oh dear!', p.x, p.z, 200, '#ffffff', 40); } },
  free(st, p) { p.bar = 0; p.safe = 1.4; p.h = 4; p.vh = 340; p.ko = 0; Sfx.play('mhPop'); this.word('POP!', p.x, p.z, 120, '#ffe27a', 36); for (let i = 0; i < 6; i++) this.bit(st, 'stave', p.x, MH.Y(p.z) - 40, { s: 1, end: 0.8 }); },

  /* ---------- the Vikings ---------- */
  brawl(st, dt) {
    const A = this.area(st), H = st.pl, busy = st.vk.filter(v => v.m === 'aim' || v.m === 'dash' || v.m === 'wind').length; let free = (A.atk || 2) - busy;
    for (const v of st.vk) {
      if (v.dl > 0) { v.dl -= dt; continue; } v.t += dt; v.T -= dt; v.sq = Math.max(0, (v.sq || 0) - dt * 4); v.pop = Math.max(0, (v.pop || 0) - dt * 4); v.cool -= dt; if (v.m === 'sit') { if (st.flow !== 'ride' || v.x > st.rx - 900) v.face = H[0].x > v.x ? 1 : -1; continue; }
      const p = H[v.tg] && !H[v.tg].bar && !H[v.tg].grab ? H[v.tg] : H[1 - (v.tg || 0)], dx = p.x - v.x, dz = p.z - v.z; if (v.vh || v.h > 0) { v.vh -= 1300 * dt; v.h = Math.max(0, v.h + v.vh * dt); if (v.m !== 'in') v.x += (v.vx || 0) * dt; if (v.h <= 0) { v.vh = 0; if (v.m === 'slam') this.quake(st, v); } }
      const touch = (rx, rz, d, w, hh = 50) => { for (const id of [0, 1]) if (H[id].h < hh && Math.abs(H[id].x - v.x) < rx && Math.abs(H[id].z - v.z) < rz && this.hurt(st, id, d || Math.sign(H[id].x - v.x) || 1, w)) return true; return false; };
      if (v.m === 'party') { const e = v.px - v.x, f = v.pz - v.z; v.x += clamp(e, -520 * dt, 520 * dt); v.z += clamp(f, -1.2 * dt, 1.2 * dt); v.go = Math.abs(e) > 4; if (v.go) v.face = e > 0 ? 1 : -1; else v.face = 1; continue; }
      if (v.m === 'chew') { if (v.T <= 0) { if (v.more) { v.m = 'roam'; v.cool = 0.6; } else { v.m = 'home'; v.sx = this.chair(st, v.x); v.sz = -0.1; } } }
      else if (v.m === 'home') { const ex = v.sx - v.x, far = Math.abs(ex) > 40, s = far ? 400 : 200; v.x += clamp(ex, -s * dt, s * dt); v.z += clamp((far ? Math.min(v.z, 0.08) : v.sz) - v.z, -1.1 * dt, 1.1 * dt); if (ex) v.face = ex > 0 ? 1 : -1; if (!v.h && !v.vh && v.z > -0.02 && !far) { v.vh = 420; v.h = 1; } if (Math.abs(ex) < 2 && Math.abs(v.z - v.sz) < 0.02) { v.m = 'sit'; v.h = 0; v.vh = 0; Sfx.play('mhClank'); } if (Math.random() < dt * 5) FX.dust(v.x, MH.Y(v.z), -v.face, 1, 'rgba(255,230,190,0.5)'); }
      else if (v.m === 'in') { if (v.over) { const u = clamp(1 - v.T / 0.7, 0, 1); v.z = MH.lerp(-0.3, v.z1, u); v.h = Math.sin(u * Math.PI) * 130; if (u >= 1) { v.m = 'roam'; v.h = 0; FX.dust(v.x, MH.Y(v.z), 1, 6, 'rgba(255,230,190,0.7)'); } } else { const e = v.x1 - v.x, s = v.k === 'C' ? 260 : 330; v.x += clamp(e, -s * dt, s * dt); v.face = e > 0 ? 1 : -1; if (Math.abs(e) < 4) { v.m = 'roam'; if (v.k === 'C') this.word(this.say(st, 'gc') ? 'Too many for one ham!' : 'Again!', v.x - 170, 0, 190, '#ffffff', 30); } } }
      else if (v.m === 'roam') this.roam(st, v, dt, p, dx, dz, () => free > 0 && free--);
      else if (v.m === 'aim') { v.face = Math.sign(dx) || 1; if (v.T <= 0) { if (v.k === 'b') { v.m = 'slam'; v.vh = 560; v.h = 1; v.vx = clamp(dx * 1.1, -260, 260); v.z += clamp(dz, -0.25, 0.25); Sfx.play('mhCharge'); } else { v.m = 'dash'; v.T = 0.8; const n = Math.hypot(dx, dz * 260) || 1; v.vx = dx / n * 560; v.vz = clamp(dz * 260 / n * 560 / 210, -0.9, 0.9); Sfx.play('mhCharge'); } } }
      else if (v.m === 'dash') { v.x += v.vx * dt; v.z = clamp(v.z + v.vz * dt, 0.02, 0.98); if (Math.random() < dt * 30) FX.dust(v.x, MH.Y(v.z), -v.face, 1, 'rgba(255,230,190,0.6)'); if (touch(42, 0.15, v.face)) { v.m = 'roam'; v.cool = 2; v.gloat = 1; } else if (v.T <= 0 || v.x < A.x0 + 30 || v.x > A.x1 - 30) { v.m = 'dz'; v.T = 1.5; v.x = clamp(v.x, A.x0 + 30, A.x1 - 30); Sfx.play('mhBarrel'); FX.dust(v.x, MH.Y(v.z), 1, 6, 'rgba(255,230,190,0.7)'); } }
      else if (v.m === 'fly') { v.vx *= Math.exp(-dt * 2); v.x = clamp(v.x, A.x0 + 30, A.x1 - 30); if (!v.h && !v.vh) { v.m = 'dz'; Sfx.play('mhBarrel'); } }
      else if (v.m === 'dz') { if (v.T <= 0) { v.m = 'roam'; v.cool = 1.2; } }
      else if (v.m === 'wind') { v.face = Math.sign(dx) || 1; if (v.T <= 0) { st.mg.push({ k: Math.random() < 0.6 ? 'mug' : 'plate', x: v.x, z: v.z, h: 120, x0: v.x, z0: v.z, h0: 130, x1: p.x + p.vx * 0.25, z1: clamp(p.z, 0.05, 0.95), t: 0, T: 0.95, v }); v.m = 'roam'; v.cool = 2.4; Sfx.play('mhThrow'); } }
      else if (v.m === 'march') { v.x += v.vx * dt; v.face = Math.sign(v.vx); if (v.x < A.x0 + 60 && v.vx < 0 || v.x > A.x1 - 60 && v.vx > 0) { for (const q of st.vk) if (q.m === 'march' && q.row === v.row) { q.vx = -v.vx; } } touch(38, 0.13, Math.sign(v.vx), 'Left, right!'); }
      else if (v.m === 'rin') { v.x += (v.x1 - v.x) * Math.min(1, dt * 4); v.face = -1; if (v.T <= 0) { v.m = 'rwait'; v.T = 1.3; } } else if (v.m === 'rwait') { v.face = v.x > (A.x0 + A.x1) / 2 ? -1 : 1; if (v.T > 0.45) v.z += clamp(dz, -0.7 * dt, 0.7 * dt); if (v.T <= 0) { v.m = 'rrun'; v.vx = v.face * 650; Sfx.play('mhCharge'); Sfx.play('mhGrr'); } }
      else if (v.m === 'rrun') { v.x += v.vx * dt; if (Math.random() < dt * 40) FX.dust(v.x - v.face * 90, MH.Y(v.z), -v.face, 1, 'rgba(255,230,190,0.6)'); touch(120, 0.16, v.face, 'Rammed!'); if (v.x < A.x0 + 110 && v.vx < 0 || v.x > A.x1 - 110 && v.vx > 0) { v.m = 'rwait'; v.T = 1.7; Sfx.play('mhStomp', 0.7); fxShake(0.3); Cam.kick(v.face * 8, 0); } }
    }
    // they do not stand in each other
    const L = st.vk.filter(v => v.m === 'roam' && v.k !== 'C'); for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) { const a = L[i], b = L[j], ex = a.x - b.x, ez = (a.z - b.z) * 260, d = Math.hypot(ex, ez) || 1, r = 62 * Math.max(a.s, b.s); if (d < r) { const f = (r - d) / d * 0.5 * Math.min(1, dt * 9); a.x += ex * f; b.x -= ex * f; a.z = clamp(a.z + ez * f / 260, 0.02, 0.98); b.z = clamp(b.z - ez * f / 260, 0.02, 0.98); } }
    st.vk = st.vk.filter(v => !v.gone);
    // mugs in the air
    for (const m of st.mg) { m.t += dt; const u = clamp(m.t / m.T, 0, 1); m.r = (m.r || 0) + dt * 13; const X = m.back ? m.v.x : m.x1, Z = m.back ? m.v.z : m.z1; m.x = MH.lerp(m.x0, X, u); m.z = MH.lerp(m.z0, Z, u); m.h = MH.lerp(m.h0, m.back ? 100 : 26, u) + Math.sin(u * Math.PI) * (m.back ? 30 : 150); if (u < 1) continue; m.done = 1; if (m.back) { if (!m.v.ok) { this.knock(st, m.v, Math.sign(m.v.x - m.x0) || 1); Sfx.play('mhBonk'); this.word('Return to sender!', m.x, m.z, 130, '#ffe27a', 26); } } else { for (const id of [0, 1]) if (Math.abs(H[id].x - m.x) < 44 && Math.abs(H[id].z - m.z) < 0.18) this.hurt(st, id, Math.sign(m.x1 - m.x0) || 1, 'Splash!'); FX.splash(m.x, MH.Y(m.z) - 8, 1.2, '#ffd98a'); Sfx.play('mhClank'); } } st.mg = st.mg.filter(m => !m.done);
  },
  roam(st, v, dt, p, dx, dz, token) {
    const A = this.area(st), d = Math.abs(dx), sp = { c: 105, C: 60, b: 78 }[v.k] || 150; if (v.gloat) { v.gloat = v.cool > 0.6 ? 1 : 0; return; } let tx, tz;
    if (v.k === 'c' || v.k === 'C') { tx = v.k === 'C' ? MH.lerp(v.x1, p.x, 0.25) : p.x; tz = v.k === 'C' ? 0.5 : p.z; const r = v.k === 'C' ? 150 : 62; for (const id of [0, 1]) { const q = st.pl[id]; if (q.h < 60 && Math.hypot(q.x - v.x, (q.z - v.z) * 210) < r) this.hurt(st, id, Math.sign(q.x - v.x) || 1, 'Pow!'); } if (Math.random() < dt * 6) this.bit(st, ['boot', 'fist', 'helm', 'fd2', 'mug'][(Math.random() * 5) | 0], v.x, MH.Y(v.z) - 60 * v.s, { s: 0.7, end: 0.7 }); }
    else { v.side = d > 60 ? Math.sign(v.x - p.x) || 1 : v.side; const r = v.k === 'm' ? 400 : v.k === 'b' ? 130 : v.ring; tx = clamp(p.x + v.side * r, A.x0 + 40, A.x1 - 40); tz = clamp(p.z + v.oz * (v.k === 'm' ? 1.6 : 1), 0.06, 0.94); if (Math.abs(tx - p.x) < 90) v.side *= -1; }
    const ex = tx - v.x, ez = (tz - v.z) * 210, n = Math.hypot(ex, ez), go = n > 26 ? 1 : 0; v.go = go; if (go) { v.x += ex / n * sp * dt; v.z = clamp(v.z + ez / n * sp / 210 * dt, 0.02, 0.98); } v.face = Math.sign(dx) || 1;
    // food that lies about is eaten
    if (v.k === 'n') { const f = st.fl.find(f => !f.got && f.h <= 0 && f.t > 0.8 && Math.abs(f.x - v.x) < 40 && Math.abs(f.z - v.z) < 0.14); if (f) { f.got = 1; this.feed(st, v); return; } }
    if (v.cool > 0 || st.flow !== 'fight') return; if (v.k === 'm') { if (d > 190 && d < 640 && token()) { v.m = 'wind'; v.T = 0.7; Sfx.play('mhGrr', 1.3); } } else if ((v.k === 'n' && d < 340 && d > 70 && Math.abs(dz) < 0.42 || v.k === 'b' && d < 260) && token()) { v.m = 'aim'; v.T = v.k === 'b' ? 0.9 : st.a ? 0.62 : 0.8; v.cool = MH.rnd(2, 3.6); Sfx.play('mhGrr', v.k === 'b' ? 0.7 : 1); }
  },
  quake(st, v) { v.m = 'roam'; v.cool = 2.6; Sfx.play('mhStomp'); fxShake(0.5); Cam.kick(0, 12); FX.ring(v.x, MH.Y(v.z), 190, '#ffe9b0'); FX.dust(v.x, MH.Y(v.z), 1, 14, 'rgba(255,230,190,0.8)'); for (const id of [0, 1]) { const p = st.pl[id]; if (p.h < 20 && Math.hypot(p.x - v.x, (p.z - v.z) * 260) < 165) this.hurt(st, id, Math.sign(p.x - v.x) || 1, 'Boom!'); } },

  /* ---------- barrels, nets, the big dish ---------- */
  things(st, dt) {
    const A = this.area(st); if (A.stairs && st.flow === 'fight' && (st.barT -= dt) < 0 && (st.wave < 5 || this.left(st))) { st.barT = 2.7; const lane = [-120, 40, 130, -40][(st.barN = (st.barN || 0) + 1) % 4]; st.br.push({ x: A.stairs + lane, z: -0.34, h: 235, vh: 60, vx: 0, r: 0, t: 0 }); Sfx.play('mhBarrel'); }
    for (const b of st.br) {
      b.t += dt; if (b.bat) { b.x += b.vx * dt; b.r += b.vx * dt / 40; b.vh -= 1500 * dt; b.h = Math.max(0, b.h + b.vh * dt); for (const v of st.vk) if (!v.ok && b.x > v.x - 60 - Math.abs(b.vx) * dt && b.x < v.x + 60 && Math.abs(v.z - b.z) < 0.24 && v.m !== 'in' && !(b.seen || (b.seen = new Set())).has(v)) { b.seen.add(v); const n = v.k === 'c' ? 3 : v.k === 'b' ? 2 : 1; b.n += Math.min(n, v.hp); this.feed(st, v, n, b.bat); v.vh = 420; v.h = Math.max(v.h, 2); v.vx = b.bat * 120; Sfx.play('mhBarrel'); FX.splash(v.x, MH.Y(v.z) - 50, 1.4, '#f0a040'); Cam.kick(b.bat * 5, -3); if (v.k === 'b') b.gone = 1; } if (b.x < A.x0 - 10 || b.x > A.x1 + 10) b.gone = 1; }
      else { const down = b.z < 0; b.r += dt * 8; if (down) { b.z += dt * 0.3; b.vh -= 1700 * dt; b.h += b.vh * dt; const g = Math.max(0, -b.z / 0.34) * 235; if (b.h < g) { b.h = g; b.vh = 210; if (b.z < -0.02) Sfx.play('mhBarrel'); } } else { b.h = Math.max(0, b.h - 400 * dt); b.z += dt * 0.42; if (this.say(st, 'rl', 0.13)) Sfx.play('mhRoll'); } if (b.z > -0.02) for (const id of [0, 1]) { const p = st.pl[id]; if (p.h < 40 && Math.abs(p.x - b.x) < 42 && Math.abs(p.z - b.z) < 0.13 && p.bonk <= 0) this.hurt(st, id, p.x < b.x ? -1 : 1, 'Rolled over!'); } if (b.z > 1.18) b.gone = 1; }
      if (b.gone) { Sfx.play('mhStrike'); FX.splash(b.x, MH.Y(b.z) - 30, 2, '#f0a040'); for (let i = 0; i < 7; i++) this.bit(st, 'stave', b.x, MH.Y(b.z) - 40, { s: 1, end: 0.9 }); if (b.n >= 4) { this.word('STRIKE!', clamp(b.x, A.x0 + 260, A.x1 - 260), 0, 160, '#ffe27a', 70); Sfx.play('vikingCheer'); this.slow(st, 0.4, 0.4); Cam.punch(0.05); } }
    }
    st.br = st.br.filter(b => !b.gone);
    for (const n of st.nets) { n.T += dt; if (n.m === 'fall') { if (n.T > 0.34) { n.m = 'down'; n.T = 0; Sfx.play('mhStomp'); fxShake(0.4); Cam.kick(0, 10); FX.dust(n.x, MH.Y(n.z), 1, 16, 'rgba(255,230,190,0.8)'); FX.ring(n.x, MH.Y(n.z), 210, '#ffe9b0'); let c = 0; for (const v of [...st.vk]) if (!v.ok && Math.abs(v.x - n.x) < 215) { c++; this.feed(st, v, 3); } for (let i = 0; i < 5; i++) st.fl.push({ k: 0, x: n.x, z: MH.rnd(0.2, 0.9), h: 40, vh: MH.rnd(200, 420), vx: MH.rnd(-240, 240), t: 0 }); if (c > 2) this.word('HAMS FOR ALL!', n.x, 0, 170, '#ffe27a', 56); } } else if (n.m === 'down' && n.T > 11) { n.m = 'up'; n.T = 0; } }
    const D = st.dish; if (!D) return; D.t += dt; if (!D.fly) { D.x += clamp(D.x1 - D.x, -300 * dt, 300 * dt); if (Math.abs(D.x1 - D.x) < 1) D.x = D.x1; D.T = D.on[0] && D.on[1] ? D.T + dt : 0; if (D.T > 0.45) { D.fly = 0.001; D.x0 = D.x; D.z0 = D.z; Sfx.play('mhHeave'); this.word('HEAVE!', D.x, D.z, 170, '#ffe27a', 54); const V = st.vk.find(v => v.k === 'C'); D.v = V; for (const p of st.pl) { p.lift = 0; p.thr = 0.3; p.buf = 0; } Cam.kick(-6, -6); } return; }
    D.fly += dt / 0.95; const u = Math.min(1, D.fly), T = st.tr, M = T ? this.mouth(st) : [D.v ? D.v.x : D.x0 + 500, MH.Y(0.5) - 70]; D.px = MH.lerp(D.x0, M[0], u); D.py = MH.lerp(MH.Y(D.z0) - 60, M[1], u) - Math.sin(u * Math.PI) * 210; if (u < 1) return; st.dish = null;
    if (T) this.swallow(st, D); else if (D.v) { FX.boom(D.px, D.py, 1.2); fxShake(0.6); hitStop(0.1); this.slow(st, 0.35, 0.6); Cam.punch(0.08); Sfx.play('mhStomp'); this.word('DINNER!', D.v.x, 0, 190, '#ffe27a', 80); this.feed(st, D.v, 9); }
  },

  /* ---------- the longest table, on silver trays ---------- */
  ride(st, dt) {
    st.rv += (MH.RIDE - st.rv) * Math.min(1, dt * 1.6); if (st.rx < MH.GONG - 40) st.rx += st.rv * dt; if (this.say(st, 'sl', 0.16)) this.scrape(); const H = st.pl;
    H.forEach((p, id) => {
      const P = G.players[id], i = this.inp(st, id); p.inp = i; p.wob = Math.max(0, (p.wob || 0) - dt); p.safe = Math.max(0, p.safe - dt); p.buf = P.pendingAct || P.pendingJump && 0 ? 0.14 : Math.max(0, p.buf - dt); p.sway += (Math.sin(st.t * 9 + id) * 0.05 - i.x * 0.12 - p.sway) * Math.min(1, dt * 6); p.face = 1; if (p.bar) p.bar = 0; p.kd = 0;
      if (p.on) { p.on += dt; if (p.on < 0.75) return; p.vh -= 700 * dt; p.h = Math.max(0, p.h + p.vh * dt); return; }
      if (p.fall) { p.fall += dt; p.h -= 520 * dt; p.x += st.rv * dt * 0.5; if (p.fall > 0.62) { p.fall = 0; p.rx = -40 + id * 60; p.z = 0.35 + id * 0.3; p.h = 190; p.vh = 0; p.safe = 1.4; Sfx.play('mhPop'); } return; }
      p.rx = clamp(p.rx + i.x * 330 * dt, -330, 300); p.z = clamp(p.z + i.z * 1.25 * dt, 0.06, 0.94); const x0 = p.x; p.x = st.rx + p.rx; p.vx = st.rv;
      if (p.fly) { p.rx += (20 + id * 60 - p.rx) * Math.min(1, dt * 6); p.z += (0.1 - p.z) * Math.min(1, dt * 7); p.x = Math.min(p.x, MH.GONG - 34 + id * 60); p.vh -= 1300 * dt; p.h += p.vh * dt; if (p.x >= MH.GONG - 35 + id * 60) { p.on = 0.01; p.h = clamp(p.h, 120, 190); p.vh = 0; st.gong = 1; Sfx.play('mhGong'); FX.word('BONG!', MH.GONG + (id ? 90 : -90), MH.FY - 300 + id * 70, '#ffe27a', 78); fxShake(0.7); hitStop(0.12); Cam.punch(0.09); this.slow(st, 0.35, 0.5); FX.ring(MH.GONG, MH.FY - 200, 260, '#fff0b0'); } return; }
      const w = st.ob.find(o => o.k === 'wedge' && Math.abs(o.x - p.x) < 100 && Math.abs(o.z - p.z) < 0.36), last = p.x > MH.END - 20; if (w && p.h < 100) { const u = clamp((p.x - w.x + 96) / 192, 0, 1); p.h = Math.max(p.h, u * 92); p.vh = Math.max(p.vh, 430); if (u > 0.9) { p.vh = 600; Sfx.play('mhBoing'); if (last) p.fly = 1; } } else if (p.h > 0 || p.vh > 0) { p.vh -= 1450 * dt; p.h += p.vh * dt; if (p.h <= 0 && !MH.gap(p.x)) { p.h = 0; p.vh = 0; Sfx.play('mhClank'); FX.sparks(p.x, MH.Y(p.z), 5, '#ffe9b0', Math.PI, 0.6, 260); } }
      if (last && !p.fly) { p.fly = 1; p.vh = Math.max(p.vh, 560); } if (p.h <= 0 && p.buf > 0 && !MH.gap(p.x)) { p.buf = 0; p.vh = 540; p.h = 1; Sfx.play('mhSwish'); Sfx.play('mhPick', 3); }
      if (MH.gap(p.x) && p.h <= 0) { p.fall = 0.01; st.knocks++; Sfx.play('mhOof'); this.word(['Hot! Hot!', 'My apron!', 'Aaah!'][(st.t | 0) % 3], p.x, p.z, 120, '#ffffff', 34); p.inv.splice(0).forEach((k, j) => this.bit(st, 'fd' + k, p.x, MH.Y(p.z) - 80 - j * 14, { vx: st.rv, vy: -380 })); FX.sparks(p.x, MH.Y(1), 16, '#ffb050', -Math.PI / 2, 1, 420); fxShake(0.3); return; }
      for (const o of st.ob) {
        if (o.hit) continue; const dx = o.x - p.x; if (Math.abs(dx) > 46) continue; const dz = Math.abs(o.z - p.z); if (o.k === 'jelly' && dz < 0.19 && p.h < 56) { o.hit = 0.01; p.vh = 700; p.h = Math.max(p.h, 40); Sfx.play('mhBoing'); this.word('Boing!', p.x + 40, p.z, 120, '#ffb8d8', 34); for (let j = 0; j < 7; j++) this.bit(st, 'blob', o.x, MH.Y(o.z) - 40, { vx: st.rv * 0.6 + MH.rnd(-200, 200), s: 1 }); }
        else if (p.safe <= 0 && (o.k === 'candle' && dz < 0.13 && p.h < 62 && Math.abs(dx) < 28 || o.k === 'wrest' && p.h < 46 && Math.abs(dx) < 26)) { o.hit = 0.01; o.vx = st.rv; p.wob = 0.7; p.safe = 0.9; st.knocks++; p.vh = 240; p.h = Math.max(1, p.h); Sfx.play(o.k === 'candle' ? 'mhClank' : 'mhOof'); hitStop(0.04); fxShake(0.25); FX.hit(o.x, MH.Y(o.z) - 40, { k: 1, col: '#ffe08a' }); if (o.k === 'wrest') this.word('Hey! We were busy!', o.x, 0.1, 130, '#ffffff', 26); p.inv.splice(-2).forEach((k, j) => this.bit(st, 'fd' + k, p.x, MH.Y(p.z) - 90 - j * 14, { vx: st.rv * 0.7 + MH.rnd(-80, 80), vy: -340 })); }
      }
      for (const f of st.fd) if (!f.got && Math.abs(f.x - p.x) < 36 + Math.abs(p.x - x0) && Math.abs(f.z - p.z) < 0.17 && Math.abs(f.h - p.h) < 74 && p.inv.length < 7) { f.got = 1; p.inv.push(f.k); Sfx.play('mhPick', p.inv.length); }
      for (const m of st.mt) if (!m.fed && !m.on && p.inv.length && Math.abs(m.x - p.x - 26) < 40 + Math.abs(p.x - x0) && (m.s ? p.z > 0.68 : p.z < 0.32) && p.h < 110) { m.on = 0.001; m.k = p.inv.pop(); m.x0 = p.x; m.y0 = MH.Y(p.z) - p.h - 80; p.thr = 0.2; Sfx.play('mhThrow'); }
      p.thr = Math.max(0, p.thr - dt);
    });
    for (const m of st.mt) if (m.on && !m.fed) { m.on += dt; if (m.on > 0.16) { m.fed = 0.01; st.fed++; st.row = st.t - st.rowT < 1.7 ? st.row + 1 : 1; st.rowT = st.t; st.best = Math.max(st.best, st.row); Sfx.play('mhYum', st.row); const Y = MH.Y(m.s ? 1 : 0) - 70; FX.glint(m.x, Y); if (st.row > 1) FX.word(['Yum!', 'Mmh!', 'Skol!'][st.row % 3], m.x + 30, Y - 50, '#ffe27a', 24 + Math.min(12, st.row * 2)); } } else if (m.fed) m.fed += dt; for (const o of st.ob) if (o.hit) o.hit += dt;
    const [a, b] = H; if (Math.abs(a.x - b.x) < 70 && Math.abs(a.z - b.z) < 0.2 && !a.fall && !b.fall && !a.fly && !b.fly && Math.abs(a.h - b.h) < 40) { const s = a.z <= b.z ? 1 : -1; a.z = clamp(a.z - s * dt * 0.9, 0.06, 0.94); b.z = clamp(b.z + s * dt * 0.9, 0.06, 0.94); if (this.say(st, 'tb', 0.5)) Sfx.play('mhClank'); }
    if (H.every(p => p.on > 1.5 && p.h <= 0)) { st.flow = 'walk'; st.a++; for (const p of H) { p.on = p.fly = p.fall = 0; p.h = 0; p.vx = 0; p.inv.length = Math.min(p.inv.length, MH.FULL); } Sfx.play('mhSkol'); }
  },
  scrape() { Sfx.play('mhSwish'); },

  /* ---------- the troll ---------- */
  NEED: [7, 9, 11],
  troll(st) { const A = this.area(st); st.tr = { x: A.tx + 640, m: 'come', T: 4, t: 0, ph: 0, food: 0, jaw: 0, in: 0, hx: A.tx - 260, hz: 0.6, hh: 60, hk: 'trF', n: 0, belly: 0, chew: 0, tg: 0, head: 0, walk: 0 }; },
  mouth(st) { const T = st.tr; return [T.x - 124, MH.FY + 62 - 330]; },
  bite(st, s) {
    const T = st.tr; T.food++; T.chew = 0.26; T.sq = 1; st.row = st.t - st.rowT < 1.6 ? st.row + 1 : 1; st.rowT = st.t; st.best = Math.max(st.best, st.row); Sfx.play('mhYum', st.row - 1); const [x, y] = this.mouth(st); for (let i = 0; i < 5; i++) this.bit(st, 'crumb', x, y, { s: 0.8, end: 0.7, i }); if (st.row > 2) FX.word('x' + st.row, x - 60, y - 60, '#ffe27a', Math.min(54, 24 + st.row * 3)); void s;
    if (T.m === 'hold' && ++T.fd >= 2) this.drop(st, false); if (T.food >= this.NEED[T.ph] && !st.dish && !T.full) { T.full = 1; const A = this.area(st), k = ['boar', 'kettle', 'cake'][T.ph]; st.dish = { k, x: A.x0 - 160, x1: A.x0 + 330, z: 0.56, on: [0, 0], T: 0, t: 0 }; Sfx.play('vikingCheer'); FX.word(['The boar!', 'The whole kettle!', 'And the cake!'][T.ph], A.x0 + 330, MH.FY - 60, '#ffe27a', 44); }
  },
  drop(st, spit) { const T = st.tr, id = T.got, p = st.pl[id]; if (!p) return; p.grab = 0; T.got = undefined; p.h = Math.max(60, p.h); p.vh = 120; p.safe = 0; T.m = 'rest'; T.T = 0.9; T.hk = 'trO'; if (spit) { p.x = T.x - 260; Sfx.play('mhPop'); this.word('PTOOEY!', T.x - 200, 0, 330, '#ffffff', 46); this.hurt(st, id, -1); p.vx = -620; } else { p.safe = 2; this.word('Phew!', p.x, 0.3, 300, '#ffe27a', 30); } },
  swallow(st, D) {
    const T = st.tr; T.ph++; T.food = 0; T.full = 0; T.m = 'gulp'; T.T = 2; T.chew = 0; T.jaw = 0; if (T.got !== undefined) this.drop(st, false); T.m = 'gulp'; T.T = 2; hitStop(0.12); fxShake(0.6); this.slow(st, 0.35, 0.6); Cam.punch(0.08); Sfx.play('mhGulp'); Sfx.play('mhStomp'); FX.word(['GULP!', 'GLUG GLUG!', 'GULP!'][T.ph - 1], D.px - 90, D.py - 40, '#ffe27a', 80); st.mg = []; for (let i = 0; i < 14; i++) this.bit(st, 'crumb', D.px, D.py, { s: 1.2, end: 1, i, vx: MH.rnd(-420, 200) });
    if (T.ph >= 3) { st.win = 0.01; st.fl = []; st.sh = []; for (const p of st.pl) { if (p.bar) this.free(st, p); p.kd = 0; } }
  },
  trolls(st, dt) {
    const T = st.tr, A = this.area(st), H = st.pl; T.t += dt; T.T -= dt; T.chew = Math.max(0, T.chew - dt); T.sq = Math.max(0, (T.sq || 0) - dt * 4); const full = clamp((T.ph + Math.min(1, T.food / (this.NEED[T.ph] || 1)) * 0.8) / 3, 0, 1); T.belly += (full - T.belly) * Math.min(1, dt * 3);
    st.cold += ((st.win > 2.2 ? 0 : T.m === 'come' && T.T > 3.4 ? 0 : 1 - T.ph * 0.3) - st.cold) * Math.min(1, dt * (T.m === 'come' ? 7 : 2)); const hand = (x, z, h, r) => { const k = Math.min(1, dt * r); T.hx += (x - T.hx) * k; T.hz += (z - T.hz) * k; T.hh += (h - T.hh) * k; };
    if (st.win) { T.jaw = 0; T.head = st.win < 1.6 ? 2 : st.win < 3 ? 4 : 3; hand(T.x - 330, 0.62, 16 + (st.win > 4 ? 235 * MH.ease((st.win - 4) / 1) + Math.sin(this.beat() % 1 * Math.PI) * 8 : 0), st.win > 4 ? 9 : 3); T.hk = 'trO'; return; }
    if (T.m === 'come') {
      if (T.T < 3.5 && this.say(st, 'dark')) { Sfx.play('mhWind'); this.word('Who opened the door?', (H[0].x + H[1].x) / 2, 0.2, 230, '#ffffff', 32); for (const v of st.vk) v.scare = 4; } if (T.T < 2.4 && this.say(st, 'wall')) { T.burst = 0.01; Sfx.play('mhStomp', 1.4); Sfx.play('mhStrike'); fxShake(0.9); hitStop(0.08); Cam.kick(-14, 6); for (let i = 0; i < 22; i++) this.bit(st, 'stave', A.x1 - 40, MH.FY - MH.rnd(20, 420), { vx: MH.rnd(-620, -80), s: MH.rnd(1, 2.4), end: 1.4 }); FX.smoke(A.x1 - 60, MH.FY - 160, 16, 'rgba(200,220,255,0.7)', 60); }
      if (T.T < 2.4) { const w = T.x; T.x = Math.max(A.tx, T.x - 330 * dt); T.walk += w - T.x; if (T.x > A.tx && this.say(st, 'st', 0.5)) { Sfx.play('mhStomp'); fxShake(0.35); } } hand(T.x - 250, 0.6, 80, 8); if (T.T <= 0) { T.m = 'roar'; T.T = 1.3; Sfx.play('mhRoar'); fxShake(0.6); FX.word('HUNGRYYY!', T.x - 330, MH.FY - 330, '#ffffff', 70); T.in = 1; } T.head = 0; return;
    }
    if (T.burst) T.burst += dt; const next = () => { const L = [['slam', 'sweep'], ['slam', 'grab', 'sweep'], ['slam', 'slam', 'grab', 'sweep']][Math.min(2, T.ph)]; let m = L[T.n++ % L.length]; if (H.some(p => p.bar) && m === 'grab') m = 'slam'; T.tg = H[T.n % 2].bar ? 1 - T.n % 2 : T.n % 2; T.m = m; T.T = { slam: 1.3, sweep: 2, grab: 1.7 }[m]; T.hk = m === 'grab' ? 'trO' : 'trF'; T.z0 = clamp(H[T.tg].z, 0.2, 0.8); T.hit = 0; Sfx.play('mhGrr', 0.6); };
    const p = H[T.tg]; T.jaw = T.chew > 0 ? 0 : T.m === 'open' || T.m === 'roar' || T.m === 'hold' ? 1 : 0; T.head = T.chew > 0 || T.m === 'gulp' ? 2 : T.jaw ? 1 : 0;
    if (T.m === 'roar' || T.m === 'open') { hand(T.x - 250, 0.66, 70 + Math.sin(T.t * 4) * 8, 5); if (T.T <= 0) next(); }
    else if (T.m === 'gulp') { hand(T.x - 200, 0.6, 130, 4); if (T.T < 1 && this.say(st, 'bp' + T.ph)) { Sfx.play('mhBurp'); fxShake(0.4); FX.word('burp', T.x - 260, MH.FY - 300, '#ffffff', 38); FX.smoke(T.x - 200, MH.FY - 270, 8, 'rgba(190,230,150,0.7)', 40); } if (T.T <= 0) { T.m = 'roar'; T.T = 1.8; Sfx.play('mhRoar'); FX.word('MORE!', T.x - 330, MH.FY - 330, '#ffffff', 74); fxShake(0.4); } }
    else if (T.m === 'slam' || T.m === 'grab') {
      const lock = T.m === 'grab' ? 0.46 : 0.44; if (T.T > lock) hand(clamp(p.x + p.vx * 0.12, A.x0 + 40, T.x - 330), p.z, 270, 6); else if (T.T > 0.1) T.hh += dt * 160; else if (!T.hit) { T.hh = Math.max(0, T.hh - dt * 3600); if (T.hh <= 0) {
        T.hit = 1; Sfx.play('mhStomp', 1.2); fxShake(0.7); Cam.kick(0, 14); FX.ring(T.hx, MH.Y(T.hz), 210, '#cfe4ff'); FX.dust(T.hx, MH.Y(T.hz), 1, 16, 'rgba(210,225,255,0.8)'); const g = T.m === 'grab'; for (const id of [0, 1]) { const q = H[id]; if (Math.hypot(q.x - T.hx, (q.z - T.hz) * 240) < (g ? 88 : 118) && q.h < 60) { if (g && !q.bar && q.safe <= 0 && T.got === undefined) { T.got = id; q.grab = 1; q.kd = 0; q.lift = 0; Sfx.play('mhPop'); } else this.hurt(st, id, q.x < T.hx ? -1 : 1, 'Splat!'); } }
        if (T.got !== undefined) { T.m = 'hold'; T.T = 5; T.fd = 0; this.word('Feed him, quick!', T.hx, 0, 330, '#ffffff', 34); } else { T.m = 'rest'; T.T = 0.5; } } }
    }
    else if (T.m === 'hold') { const q = H[T.got]; hand(T.x - 300, 0.4, 235, 4); q.x = T.hx; q.z = T.hz; q.h = T.hh + 6; q.vh = 0; q.vx = 0; if (this.say(st, 'help', 1.2)) Sfx.play('mhGrr', 2); if (T.T <= 0) this.drop(st, true); }
    else if (T.m === 'sweep') {
      if (T.T > 1.05) hand(T.x - 270, T.z0, 34, 7); else if (T.T > 0.2) { if (!T.hit) { T.hit = 1; Sfx.play('mhWind'); } const w = T.hx; T.hx = Math.max(A.x0 - 20, T.hx - 1250 * dt); T.hh = 26; if (Math.random() < 0.5) FX.dust(T.hx + 40, MH.Y(T.hz), 1, 1, 'rgba(210,225,255,0.7)'); for (const id of [0, 1]) { const q = H[id]; if (q.x > T.hx - 74 && q.x < w + 74 && Math.abs(q.z - T.hz) < 0.21 && q.h < 60) this.hurt(st, id, -1, 'Whoosh!'); } } else hand(T.x - 250, 0.66, 70, 9); if (T.T <= 0) { T.m = 'open'; T.T = 2.8; Sfx.play('mhRoar'); }
    }
    else if (T.m === 'rest') { if (T.T <= 0) { T.m = 'open'; T.T = [2.8, 2.6, 2.3][Math.min(2, T.ph)] + (T.full ? 0.8 : 0); T.hk = 'trF'; Sfx.play('mhRoar'); } }
    // the crew helps: food from the wall
    if (this.say(st, 'crew', 1.5) && st.fl.length < 6) { const L = st.vk.filter(v => v.m === 'sit' && v.x > A.x0 && v.x < A.x0 + 900); const v = L[(Math.random() * L.length) | 0]; if (v) { v.lob = 0.4; st.fl.push({ k: (Math.random() * 8) | 0, x: v.x, z: 0, h: 90, vh: 420, vx: MH.rnd(-60, 60), vz: MH.rnd(0.5, 1.3), t: 0 }); } } for (const f of st.fl) if (f.vz && f.h > 0) f.z = Math.min(0.94, f.z + f.vz * dt);
  },
  // he is full: a burp to put everything out, then the best song this hall ever heard
  finish(st, dt) {
    const w = st.win += dt, T = st.tr, H = st.pl, at = (k, s) => w > s && this.say(st, 'w' + k); if (at('r', 0.9)) { Sfx.play('mhRumble'); FX.word('...', T.x - 330, MH.FY - 300, '#ffffff', 70); } if (at('b', 1.7)) { Sfx.play('mhBurp'); fxShake(1); Cam.punch(0.08); FX.word('BUUUUURP!', T.x - 460, MH.FY - 250, '#dff0a8', 92); for (let i = 0; i < 4; i++) FX.smoke(T.x - 260 - i * 130, MH.FY - 220 + i * 40, 7, 'rgba(190,230,150,0.6)', 60); } if (w > 1.7 && w < 2.9) for (const p of H) { p.x = Math.max(this.area(st).x0 + 120, p.x - 260 * dt * (1 - (w - 1.7) / 1.2)); p.sway = -0.3; }
    if (at('p', 2.7)) { const A = this.area(st); for (let i = 0; i < 16; i++) { const v = { k: 'n', i: i % 8, x: A.x0 - 120 - i * 46, z: 0.1, h: 0, vh: 0, vx: 0, s: 1, ok: 1, t: i, T: 0, dl: 0, cool: 0, face: 1, sq: 0 }; st.vk.push(v); } st.vk.filter(v => v.ok && v.x > A.x0 - 900 && v.m !== 'sit' || v.m === 'sit' && v.x > A.x0 && v.x < T.x - 300 && hash(v.x | 0, 5) % 2).forEach((v, i) => { v.m = 'party'; v.px = A.x0 + 60 + (i * 263) % 860; v.pz = [0.12, 0.3, 0.86, 1, 0.2, 0.94][i % 6]; }); }
    if (at('q', 3)) { Sfx.play('mhClank'); FX.word('Skol?', T.x - 260, MH.FY - 380, '#ffffff', 44); } if (w > 3 && w < 3.9) H.forEach((p, i) => { const tx = T.hx - 34 + i * 62, e = tx - p.x; p.vx = clamp(e * 5, -420, 420); p.x += p.vx * dt; p.z += (0.62 - p.z) * Math.min(1, dt * 4); p.run += Math.abs(p.vx) * dt; p.face = 1; }); if (w > 3.9) H.forEach((p, i) => { p.x += (T.hx - 34 + i * 62 - p.x) * Math.min(1, dt * 12); p.h = Math.max(0, T.hh + 8); p.vx = 0; p.face = i ? -1 : 1; });
    if (at('s', 4.7)) { Sfx.play('mhSkol'); Sfx.play('vikingCheer'); st.cheer = 9; FX.word('SKOL!', T.x - 420, MH.FY - 330, '#ffe27a', 120); Cam.punch(0.08); for (const d of [-700, -420, -120]) confetti(T.x + d, MH.FY - 330, 45); } if (at('s2', 6)) { Sfx.play('mhSkol'); for (const d of [-600, -300]) confetti(T.x + d, MH.FY - 330, 40); }
    if (w > 7.6) { G.players.forEach(p => { p.pendingAct = p.pendingJump = false; }); levelClear(); }
  },

  /* ---------- one tick ---------- */
  step(dt) {
    const st = G.mst; st.t += dt; if (st.slowT > 0 && (st.slowT -= dt) <= 0) G.slow = 1; st.veil = st.cut ? st.veil : Math.max(0, st.veil - dt * 2.6); st.cheer = Math.max(0, (st.cheer || 0) - dt); if (st.gong) st.gong += dt; const A = this.area(st), H = st.pl; for (const q of st.bits) { q.t += dt; q.vy += 1200 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; } st.bits = st.bits.filter(q => q.t < q.end);
    if (st.cut) { st.cut += dt; if (st.cut > 0.7) st.veil = Math.min(1, st.veil + dt * 5); for (const p of H) if (p.h > 0) p.h = Math.max(0, p.h - 200 * dt); if (st.cut > 1.1) this.cp(st); this.film(st, dt); this.seat(st); return; }
    if (st.win) { this.finish(st, dt); if (G.mode !== 'play') return; this.trolls(st, dt); this.brawl(st, dt); this.film(st, dt); this.seat(st); return; }
    if (st.flow === 'ride') { this.ride(st, dt); this.brawl(st, dt); }
    else { H.forEach((p, i) => this.cook(st, i, dt)); this.shots(st, dt); this.brawl(st, dt); if (st.flow === 'fight') { this.things(st, dt); if (st.tr) this.trolls(st, dt); else this.waves(st, dt); } else { const m = Math.max(H[0].x, H[1].x); if (m > (A.k === 'ride' ? A.x0 + 40 : A.x0 + 270)) this.enter(st); } }
    const w = id => ({ lift: 'lift', free: 'free', net: 'let go', bat: 'bat', throw: 'throw', bonk: 'bonk' }[H[id].act] || 'bonk'); setActWords(st.flow === 'ride' ? ['hop', 'hop'] : st.flow === 'walk' && !st.a ? ['throw', 'throw'] : [w(0), w(1)]); const L = st.cold > 0.5 ? 'cold' : 'warm'; if (st.look !== L) { st.look = L; Lumen.look(Object.assign({ soft: 0, deep: 0, bevel: 0.3, shadow: 0.36, haze: 0 }, L === 'cold' ? { dayCol: '#a8c4f4', bloom: 0.34, sat: 1.1, vignette: 0.42 } : { dayCol: '#ffe2b8', bloom: 0.3, sat: 1.1, vignette: 0.34 })); }
    this.film(st, dt); this.seat(st); for (const p of G.players) p.pendingAct = p.pendingJump = false;
  },
  film(st, dt) {
    const f = Cam.cfg, A = this.area(st), Q = st.pl; let z = MH.Z, x = (Q[0].x + Q[1].x) / 2, low = 46; const hw = () => W / z / 2; if (st.flow === 'ride') { x = Math.min(st.rx + 170, MH.GONG - 20); low = 74; } else if (A.k === 'troll' && st.flow === 'fight') { z = 0.73; x = clamp(x + 120, A.x0 + hw() - 40, A.x1 - hw() + 40); if (st.win > 2.9) { z = 0.76; x = A.tx - 330; } } else if (st.flow === 'fight') x = clamp(x, A.x0 + hw() - 20, A.x1 - hw() + 20); else x = clamp(x + 150, hw(), A.k === 'ride' ? 1e9 : A.x1 - hw() + 20);
    const C = st.cam || (st.cam = { x, z, low }); C.x += (x - C.x) * Math.min(1, dt * (st.flow === 'ride' ? 7 : 3.2)); C.z += (z - C.z) * Math.min(1, dt * 1.8); C.low += (low - C.low) * Math.min(1, dt * 2); const y = MH.FY + MH.DZ + C.low - H / C.z / 2; f.zoom = f.min = C.z; f.leash = false; Cam.cx = C.x; Cam.cy = y; Cam._z = C.z; Cam.lx = 0; Cam.place();
  },

  // what each of them should do now: the prompts and the computer read it. x, z where to go; act 'tap' or 'hold'; k why
  plan(st, id) {
    const p = st.pl[id], o = st.pl[1 - id], A = this.area(st), q = { x: p.x, z: p.z, act: '', k: '', face: 0 }; if (st.win || st.cut || p.kd > 0 || p.grab) return q;
    if (st.flow === 'walk') { q.x = p.x + 300; q.z = id ? 0.66 : 0.4; q.k = 'go'; return q; } if (st.flow === 'ride') return this.planRide(st, id, q);
    const run = (x, z, k) => { q.x = clamp(x, A.x0 + 40, (A.tx ? A.tx - 340 : A.x1 - 40)); q.z = clamp(z, 0.05, 0.96); q.k = k; return q; }, near = (x, r) => Math.abs(x - p.x) < r, band = (z, w) => run(p.x, p.z < z && z > w + 0.05 || z > 1 - w - 0.05 ? z - w - 0.1 : z + w + 0.1, 'dodge');
    // out of the way first
    const T = st.tr; if (T && T.in) { if (T.m === 'sweep' && T.T > 0.2 && p.x < T.hx + 40 && Math.abs(p.z - T.z0) < 0.29) return band(T.z0, 0.27); if ((T.m === 'slam' || T.m === 'grab') && !T.hit && T.T < 0.62 && Math.hypot(T.hx - p.x, (T.hz - p.z) * 240) < 175) { const d = p.x < A.x0 + 170 ? 1 : p.x > A.tx - 480 ? -1 : p.x < T.hx ? -1 : 1; return run(p.x + d * 260, p.z + (p.z > T.hz && p.z < 0.8 || p.z < 0.2 ? 0.3 : -0.3), 'dodge'); } }
    for (const v of st.vk) { if (v.ok || v.m !== 'aim' && v.m !== 'dash' && v.m !== 'rrun' && v.m !== 'rwait' && v.m !== 'march' && v.m !== 'slam') continue; const dx = Math.abs(v.x - p.x), z = Math.abs(v.z - p.z), to = (p.x - v.x) * v.face > 0; if (v.k === 'r' && z < 0.24 && (v.m === 'rrun' && to || v.T < 0.5) && !(p.inv.length && v.m === 'rwait')) return band(v.z, 0.22); if (v.k === 'b' && dx < 230 && z < 0.8 && (v.m === 'slam' || v.T < 0.55)) return run(p.x + (p.x > v.x ? 220 : -220), p.z, 'dodge'); if (v.m === 'march' && to && dx < 130 && z < 0.2) return p.inv.length && p.cool <= 0 ? Object.assign(q, { act: 'tap', k: 'throw', face: -v.face }) : band(v.z, 0.2); if (v.k === 'n' && v.tg === id && (v.m === 'dash' && to && z < 0.2 && dx < 300 || v.m === 'aim' && v.T < 0.3 && dx < 340)) { if (p.inv.length && dx > 60 && p.cool <= 0) return Object.assign(q, { act: 'tap', k: 'throw', face: Math.sign(v.x - p.x) }); if (dx < 90 && v.m === 'aim') return Object.assign(q, { act: 'tap', k: 'bonk', face: Math.sign(v.x - p.x) }); return band(v.z, 0.2); } }
    for (const m of st.mg) if (!m.back && Math.abs(m.x1 - p.x) < 60 && Math.abs(m.z1 - p.z) < 0.24) return m.t > m.T * 0.5 && Math.abs(m.x - p.x) < 90 ? Object.assign(q, { act: 'tap', k: 'bat' }) : run(p.x + (p.x > m.x1 ? 90 : -90), p.z, 'dodge');
    const row = !p.bar && !o.bar && !st.dish && st.vk.find(v => !v.ok && v.sh && v.m === 'march'), soft = st.vk.some(v => !v.ok && !v.sh && v.k !== 'r'); if (row && (!soft || id === 0)) { const b = st.br.filter(b => !b.bat && b.z < row.z + 0.12).sort((a, c) => c.z - a.z)[0], d = row.x > (b ? b.x : p.x) ? 1 : -1; if (Math.abs(row.x - p.x) < 88 && Math.abs(row.z - p.z) < 0.24) return Object.assign(q, { act: 'tap', k: 'bonk', face: Math.sign(row.x - p.x) || 1 });
      if (b) { if (near(b.x, 98) && Math.abs(b.z - p.z) < 0.32 && Math.abs(b.z - row.z) < 0.17) { q.x = p.x + d * 30; q.z = p.z; return Object.assign(q, { act: 'tap', k: 'bat', face: d }); } return run(b.x - d * 78, row.z, 'row'); } if (p.inv.length || !soft) return run(A.stairs - d * 100, row.z, 'row'); }
    const b = st.br.find(b => !b.bat && near(b.x, 130) && b.z > -0.1 && Math.abs(b.z - p.z) < 0.5); if (b) { if (near(b.x, 96) && Math.abs(b.z - p.z) < 0.32 && b.z > -0.04) { const n = d => st.vk.filter(v => !v.ok && (v.x - b.x) * d > 0 && Math.abs(v.z - b.z) < 0.24).length; return Object.assign(q, { act: 'tap', k: 'bat', face: n(1) >= n(-1) ? 1 : -1 }); } if (near(b.x, 62)) return run(p.x + (p.x > b.x ? 90 : -90), p.z, 'dodge'); }
    if (p.bar) { const e = st.vk.find(v => !v.ok && v.k === 'n' && v.m === 'roam' && near(v.x, 300)); return e ? run(e.x + Math.sign(e.x - p.x) * 90, e.z, 'roll') : run(o.x, o.z, 'help'); }
    if (o.bar) { if (this.what(st, id) === 'free') return Object.assign(q, { act: 'tap', k: 'free' }); return run(o.x + (p.x > o.x ? 60 : -60), o.z, 'free'); }
    const D = st.dish; if (D && !D.fly) { const L = D.x1 + (id ? 90 : -90); if (D.x === D.x1 && Math.abs(D.x - p.x) < 165 && Math.abs(D.z - p.z) < 0.36) return Object.assign(q, { act: 'hold', k: 'lift' }); if (D.x > A.x0 + 60) return run(L, D.z, 'lift'); }
    const N = st.nets.filter(n => n.m === 'up' && this.under(st, n) > 2).sort((a, c) => this.under(st, c) - this.under(st, a))[0]; if (N && (id === 0 ? p.x < N.x + 500 : Math.abs(p.x - N.x) + 120 < Math.abs(o.x - N.x))) { if (near(N.x, 48) && p.z < 0.26) return Object.assign(q, { act: 'tap', k: 'net' }); return run(N.x, 0.12, 'net'); }
    // throw, or fetch
    const H = A.heaps || [], h = H.slice().sort((a, c) => Math.abs(a[0] - p.x) - Math.abs(c[0] - p.x))[0], loose = st.fl.filter(f => f.h < 40 && Math.abs(f.x - p.x) < 260 && f.x < (A.tx ? A.tx - 340 : 1e9)).sort((a, c) => Math.abs(a.x - p.x) - Math.abs(c.x - p.x))[0], full = p.inv.length >= MH.FULL;
    if (T) { if (p.inv.length && (T.jaw || T.chew > 0) && (full || T.m === 'hold' || !near(h[0], 90) || T.T < 1.6)) return p.x < T.x - 780 ? run(T.x - 700, p.z, 'near') : Object.assign(q, { act: 'tap', k: 'throw', face: 1 }); if (full) return run(T.x - 560 - id * 90, 0.3 + id * 0.4, 'wait'); if (loose) return run(loose.x, loose.z, 'fetch'); const g = H[(id + 0) % 2]; return run(g[0], 0.12, 'fetch'); }
    if (!full && (near(h[0], 96) && p.z < 0.3 || !p.inv.length)) { if (loose && !p.inv.length && Math.abs(loose.x - p.x) < Math.abs(h[0] - p.x)) return run(loose.x, loose.z, 'fetch'); const g = !p.inv.length && H.length > 1 && o.k === 'fetch' && Math.abs(o.x - h[0]) < Math.abs(p.x - h[0]) && 0 ? H.find(k => k !== h) : h; return run(g[0], 0.12, 'fetch'); }
    const v = this.mark(st, p), w = !v && this.mark(st, p, -p.face); if (v && Math.abs(v.x - p.x) < 520) return Object.assign(q, { act: 'tap', k: 'throw', face: p.face }); if (w) return Object.assign(q, { act: Math.abs(w.x - p.x) < 320 ? 'tap' : '', k: 'throw', face: -p.face, x: p.x - p.face * 30 });
    let e = null; for (const u of st.vk) if (!u.ok && (!e || Math.abs(u.x - p.x) < Math.abs(e.x - p.x))) e = u; if (e) return run(e.x + (p.x > e.x ? 260 : -260), clamp(e.z, 0.2, 0.8), 'near'); return run((A.x0 + A.x1) / 2, 0.5, 'wait');
  },
  planRide(st, id, q) {
    const p = st.pl[id], X = p.x, A = o => o.x - X; q.k = 'ride'; if (p.fall || p.on || p.fly) return q; let tz = null; const w = st.ob.find(o => !o.hit && A(o) > -30 && A(o) < 420 && o.k !== 'jelly'); const gap = MH.GAP.find(g => g[0] - X > 0 && g[0] - X < 46); if (gap && p.h <= 0) q.act = 'tap'; if (w && w.k === 'wrest' && A(w) < 150 && A(w) > 60 && p.h <= 0) q.act = 'tap';
    const mt = p.inv.length ? st.mt.find(m => !m.on && A(m) > 40 && A(m) < 420 && m.s === id) || (p.inv.length > 2 ? st.mt.find(m => !m.on && A(m) > 60 && A(m) < 360) : null) : null, f = st.fd.find(f => !f.got && A(f) > 10 && A(f) < 460 && f.h === 0); if (mt) tz = mt.s ? 0.84 : 0.16; else if (f && p.inv.length < 7) tz = f.z + (id ? 0.05 : -0.05); else tz = 0.4 + id * 0.24; if (w && w.k === 'wedge' && A(w) > 0) tz = 0.42 + id * 0.16; if (w && w.k === 'candle' && A(w) < 260 && Math.abs(tz - w.z) < 0.22) tz = w.z + (p.z > w.z ? 0.26 : -0.26) + (w.z < 0.3 ? 0.3 * (p.z <= w.z) : w.z > 0.7 ? -0.3 * (p.z > w.z) : 0); q.z = clamp(tz, 0.08, 0.92); q.x = X + clamp((id ? 70 : -60) - p.rx, -60, 60); return q;
  },
};

/* ---------- the pictures ---------- */
Object.assign(MODES.meadhall, {
  // where in the beat of the song we are (0..1), and which beat
  beat() { const T = typeof Music !== 'undefined' && Music.trk, b = 60 / 138; if (T && Sfx.ctx && Sfx.ctx.state === 'running') return ((Sfx.ctx.currentTime - T.next) / (b / T.rate) % 4 + 8) % 4; return G.clock / b % 4; },
  backdrop() {
    const st = G.mst, V = Cam.view(), up = 411 - (MH.FY - V.y) * Cam.z; ctx.save(); ctx.translate(0, -up); if (st.cold < 0.99) Backdrop.draw('w34hall'); if (st.cold > 0.01) { ctx.globalAlpha = st.cold; Backdrop.draw('w34cold'); } ctx.restore(); return true;
  },
  draw() {
    const st = G.mst, t = G.clock, V = Cam.view(), c = ctx; c.lineCap = c.lineJoin = 'round'; const on = (x, r) => x > V.x - r && x < V.x + V.w + r; this.behind(st, t, V, on); this.floor(st, t, V); this.marks(st, t); Lumen.mark(); const L = [], add = (z, f) => L.push([z, f]);
    for (const v of st.vk) if (v.z >= -0.02 && on(v.x, 260)) add(v.z, () => this.vik(st, v, t)); st.pl.forEach((p, id) => add(p.z + 0.001, () => this.cookPic(st, id, t))); for (const f of st.fl) add(f.z, () => { this.shade(f.x, f.z, 15, f.h); HALL.put('fd' + f.k, f.x, MH.Y(f.z) - f.h - 12, { s: 0.8 * MH.S(f.z), a: f.t > 13 ? 0.4 + 0.6 * Math.abs(Math.sin(t * 9)) : 1 }); });
    for (const b of st.br) add(Math.max(-0.01, b.z), () => { const s = 0.8 * MH.S(b.z), y = MH.Y(Math.max(0, b.z)) - b.h; if (b.z >= 0) this.shade(b.x, b.z, 38, b.h); HALL.put('roll', b.x, y - 40 * s, { s, rot: b.r }); }); for (const m of st.mg) add(m.z, () => HALL.put(m.k, m.x, MH.Y(m.z) - m.h, { rot: m.r, s: 0.95 })); if (st.dish && !st.dish.fly) add(st.dish.z, () => this.dishPic(st, t));
    if (st.tr) { add(0.24, () => this.trollPic(st, t)); add(st.tr.hz + (st.tr.got !== undefined ? 0.01 : -0.01), () => this.handPic(st, t)); } for (const n of st.nets) if (n.m === 'down' && n.T < 1.4) add(n.z, () => HALL.put('net', n.x, MH.Y(n.z) - 26, { s: 1.5, sy: 0.7, a: clamp((1.4 - n.T) * 3, 0, 1) }));
    if (st.a === 2 || st.flow === 'ride') for (const o of st.ob) if (on(o.x, 200)) add(o.k === 'wrest' ? 0.6 : o.z, () => this.obPic(st, o, t)); L.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
    for (const s of st.sh) HALL.put('fd' + s.k, s.x, MH.Y(s.z) - s.h, { s: 0.85, rot: s.r }); if (st.dish && st.dish.fly) HALL.put(st.dish.k, st.dish.px, st.dish.py + 40, { s: 1, rot: Math.sin(st.dish.fly * 3) * 0.3 }); for (const n of st.nets) if (n.m !== 'down') this.netPic(st, n, t); for (const q of st.bits) this.bitPic(q); this.front(st, t, V, on); if (st.veil > 0) { c.fillStyle = `rgba(20,8,14,${MH.ease(st.veil)})`; c.fillRect(V.x - 30, V.y - 30, V.w + 60, V.h + 60); }
  },
  shade(x, z, r, h = 0) { const k = clamp(1 - h / 420, 0.35, 1); ctx.fillStyle = 'rgba(38,10,20,0.34)'; ctx.beginPath(); ctx.ellipse(x, MH.Y(z), r * k * MH.S(z), r * 0.28 * k, 0, 0, 7); ctx.fill(); },
  bitPic(q) {
    const c = ctx, a = clamp((q.end - q.t) / 0.25, 0, 1); if (q.k === 'shd') return NORSE.put('shield' + (q.n - 1), q.x, q.y, { rot: q.r, s: q.s * 1.3, a }); if (HALL.P[q.k]) return HALL.put(q.k, q.x, q.y, { rot: q.r, s: q.s, a }); c.save(); c.globalAlpha *= a; c.translate(q.x, q.y); c.rotate(q.r); c.scale(q.s, q.s);
    if (q.k === 'stave') TAG.B(c, -26, -6, 52, 12, '#c8803c', '#2a120e', 2, 2.6); else if (q.k === 'blob') TAG.E(c, 0, 0, 10, 9, '#f0608a', '#7a1c3c', 2); else TAG.E(c, 0, 0, 7, 5, ['#ffd98a', '#e8785a', '#c8f08a'][(q.i || 0) % 3], '#5a2a14', 1.6); c.restore();
  },

  /* ----- the hall ----- */
  behind(st, t, V, on) {
    const Y = MH.FY, c = ctx, k = 1 - st.cold * 0.7, lamp = (x, y, r, col = '#ffb050') => { if (on(x, 200) && k > 0.4) Lumen.lamp(x, y, r * k, col); }, sit = r => { for (const v of st.vk) if (v.z < -0.02 && on(v.x, 90) && (v.z < -0.13) === r) this.vik(st, v, t); };
    for (let i = Math.floor((V.x - 100) / 520); i * 520 < V.x + V.w + 200; i++) { const x = i * 520 + 420; if (x > 2300 && x < 3000 || x > 3640 && x < MH.GONG + 300 || x > 15300) continue; HALL.put('pil', x, Y - 12); if (i & 1 && Math.abs(x + 260 - 2690) > 330 && x < 14900) HALL.put('tap' + ((i >> 1) % 4 + 4) % 4, x + 260, Y - 356, { s: 1.05 }); }
    if (on(70, 260)) HALL.put('kitch', 70, Y + 6); if (on(2690, 300)) { HALL.put('stairs', 2690, Y + 6, { s: 0.98 }); for (const [x, y, s] of [[2400, 2, 1], [2470, 6, 1], [2436, -84, 0.94], [2924, 4, 1], [2996, 2, 1], [2960, -82, 0.94], [3040, 8, 0.9]]) HALL.put('barrel', x, Y + y, { s }); }
    if (on(15080, 200)) HALL.put('seat', 15160 - 520, Y + 2, { s: 0.94 }); sit(true); sit(false);
    // the tables at the wall: with food where there is a heap, else mugs
    for (const A of MH.A) { if (!A.heaps || !on((A.x0 + A.x1) / 2, 1100)) continue; for (let x = A.x0 + 150; x < A.x1 - 60; x += 316) { if (A.stairs && Math.abs(x - A.stairs) < 330 || A.hearth && Math.abs(x - A.hearth) < 230 || A.heaps.some(h => Math.abs(h[0] - x) < 300) || A.tx && x > A.x0 + 700) continue; HALL.put('tab', x, Y + 10); for (const d of [-86, 10, 92]) HALL.put(hash(x + d, 3) % 2 ? 'mug' : 'plate', x + d, Y - 74 + (hash(x + d, 3) % 2 ? 0 : 4), { s: 0.8 }); } for (const h of A.heaps) { HALL.put('tab', h[0], Y + 14); const q = clamp(1 - (st.t - (h.pop || -9)) * 5, 0, 1); for (const d of [-74, 74]) HALL.put('sp' + ((h[1] + (d > 0 ? 1 : 0)) % 4), h[0] + d, Y - 76, { s: 0.82, sy: 1 - q * 0.12, sx: 1 + q * 0.08 }); } }
    if (on(13580, 300)) { HALL.put('hearth', 13580, Y + 4, { s: 0.96 }); HALL.fire(13580, Y + 2, 1.7, t, 0); lamp(13580, Y - 60, 320, '#ff9a40'); }
    for (const n of st.nets) if (on(n.x, 100)) { c.lineWidth = 6; c.strokeStyle = '#2a120e'; c.beginPath(); c.moveTo(n.x, Y - 60); c.lineTo(n.x, V.y - 10); c.stroke(); c.lineWidth = 3; c.strokeStyle = '#e8c890'; c.stroke(); HALL.put('post', n.x, Y + 14, { s: 1.15 }); }
    if (st.a >= 2 && on(MH.GONG, 300) || on(MH.GONG, 300)) { const q = st.gong ? Math.exp(-st.gong * 1.6) * Math.sin(st.gong * 34) * 9 : 0; c.save(); c.translate(q, 0); HALL.put('gong', MH.GONG, Y + 10); c.restore(); lamp(MH.GONG, Y - 200, 160, '#ffd070'); }
    for (let i = Math.floor(V.x / 700); i * 700 < V.x + V.w + 300; i++) { const x = i * 700 + 330; if (x > 15200) continue; const y = V.y + 92; HALL.put('chand', x, y, { s: 0.8 }); if (k > 0.4) for (const [d, u] of [[-122, -14], [-70, -26], [66, -28], [122, -16], [-50, 14], [48, 12]]) { const f = 0.85 + 0.15 * Math.sin(t * 11 + d); TAG.E(c, x + d * 0.92, y + u * 0.8 - 14, 4 * f, 7.6 * f, '#ffe9a0', '#ff9a30', 2); } lamp(x, y - 6, 190); }
    if (V.x + V.w > 15840) this.endWall(st, t, V); if (st.a === 2) this.guests(st, t, on);
  },
  // the far side of the longest table: those who sing, those who arm-wrestle, those who still wait
  guests(st, t, on) {
    const B = this.beat(), Y = MH.FY + 10, taken = x => st.mt.some(m => !m.s && Math.abs(m.x - x) < 76) || st.ob.some(o => o.k === 'wrest' && Math.abs(o.x - x) < 70); for (let i = 0; i * 74 + 3690 < MH.END; i++) { const h = hash(i, 17), x = i * 74 + 3690 + h % 16; if (!on(x, 90) || MH.gap(x - 36) || MH.gap(x + 36) || taken(x) || h % 7 === 0) continue; const k = (B + h % 5 * 0.06) % 2; HALL.put(`v${h % 8}-${h % 9 === 1 ? 'nm' : k < 1 ? 's0' : 's1'}`, x, Y - Math.sin(k * Math.PI) ** 2 * 8, { s: 0.88, flip: h & 8 }); if (h % 5 === 0) { const u = (t * 0.6 + i * 0.3) % 1; this.note(x + 20 + Math.sin(u * 7) * 8, Y - 118 - u * 44, 1 - u, i); } }
    for (const o of st.ob) if (o.k === 'wrest' && on(o.x, 100)) HALL.put(`v0-${o.hit ? 'ow' : 'st'}`, o.x + 8, Y + Math.sin(t * 9) * 2, { s: 0.96 }); for (const m of st.mt) if (!m.s && on(m.x, 100)) this.mouthPic(st, m, t, B);
  },
  endWall(st, t, V) {
    const c = ctx, S = TAG, x = 15890, Y = MH.FY, T = st.tr, open = T && T.burst; c.fillStyle = S.lg(c, x, 0, x + 260, 0, '#7a4424', '#4a2418'); c.fillRect(x, V.y - 20, 700, Y - V.y + 30); for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(40,14,10,0.5)'; c.fillRect(x + i * 66, V.y - 20, 5, Y - V.y + 30); }
    if (open) { const d = 'M' + [[-60, 14], [-84, -90], [-40, -150], [-70, -270], [-10, -330], [30, -430], [110, -400], [170, -470], [260, -420], [330, -300], [380, -120], [400, 14]].map(([a, b]) => `${x + a} ${Y + b}`).join(' L') + 'Z'; S.pt(c, d, S.lg(c, 0, Y - 460, 0, Y, '#0c1c48', '#2a5a9a', '#cfe4f8'), '#2a120e', 8); c.save(); c.clip(new Path2D(d)); for (let i = 0; i < 40; i++) { const h = hash(i, 5), u = (t * (0.5 + h % 5 * 0.12) + h % 97 / 97) % 1; S.E(c, x + 400 - u * 520, Y - 440 + (h >> 4) % 440 + u * 60, 3 + h % 4, 3 + h % 4, '#ffffff'); } c.restore(); }
    else { S.B(c, x + 30, Y - 330, 230, 340, S.lg(c, x + 30, 0, x + 260, 0, '#a8602c', '#6a3418'), '#2a120e', 6, 6); for (const y of [-260, -90]) S.B(c, x + 30, Y + y, 230, 20, '#8a94a8', '#2a120e', 3, 3); }
  },
  floor(st, t, V) {
    const c = ctx, Y = MH.FY, B = V.y + V.h + 20, k = (MH.DZ + 90) / 300, cols = [3640, MH.END]; for (const [a, b] of [[-1e4, cols[0]], [cols[1], 1e5]]) { const l = Math.max(a, V.x - 10), e = Math.min(b, V.x + V.w + 10); if (l >= e) continue; c.save(); c.beginPath(); c.rect(l, Y - 2, e - l, B - Y + 40); c.clip(); for (let x = Math.floor(l / 640) * 640; x < e; x += 640) HALL.put('floor', x, Y, { sy: k }); c.restore(); }
    const near = (x, w) => x + w > V.x && x - w < V.x + V.w; [[980, 0, 0.62], [2700, 1, 0.66], [3420, 0, 0.5], [12720, 1, 0.5], [13580, 0, 0.62], [15000, 1, 0.6]].forEach(([x, r, z]) => { if (near(x, 300)) HALL.put('rug' + r, x, MH.Y(z), { s: 1.12, sy: 0.92 }); });
    if (V.x + V.w > cols[0] - 40 && V.x < cols[1] + 60) this.table(st, t, V, cols, B);
    // warm light on the boards, or the cold from the hole
    if (st.cold > 0.02) { c.fillStyle = `rgba(18,40,120,${0.5 * st.cold})`; c.fillRect(V.x - 20, V.y - 20, V.w + 40, V.h + 60); } const g = c.createLinearGradient(0, Y, 0, Y + 46); g.addColorStop(0, 'rgba(30,8,14,0.5)'); g.addColorStop(1, 'rgba(30,8,14,0)'); c.fillStyle = g; for (const [a, b] of [[V.x - 20, Math.min(V.x + V.w + 20, cols[0])], [Math.max(V.x - 20, cols[1]), V.x + V.w + 20]]) if (a < b) c.fillRect(a, Y, b - a, 46);
  },
  table(st, t, V, [X0, X1], B) {
    const c = ctx, S = TAG, Y = MH.FY, a = Math.max(V.x - 20, X0), b = Math.min(V.x + V.w + 20, X1), sy = (MH.DZ + 26) / 270; c.save(); c.beginPath(); c.rect(a, Y - 40, b - a, B - Y + 60); c.clip(); c.fillStyle = S.lg(c, 0, Y, 0, B, '#5a1c18', '#3a1014'); c.fillRect(a, Y - 12, b - a, B - Y + 40);
    for (const [g0, g1] of MH.GAP) if (g1 > a && g0 < b) { c.fillStyle = S.lg(c, 0, Y - 10, 0, B, '#2a0a14', '#6a1a18', '#c8441c'); c.fillRect(g0, Y - 12, g1 - g0, B - Y + 40); for (let r = 0; r < 5; r++) { const y = Y + 46 + r * 58, n = 5 - (r >> 1), k = 0.5 + r * 0.17; c.save(); c.globalAlpha = 0.62 + r * 0.09; for (let i = 0; i < n; i++) HALL.fire(g0 + (g1 - g0) * (i + 0.5 + (r & 1) * 0.24) / n, y, k * (0.86 + 0.2 * Math.sin(t * 3 + i * 2 + r)), t + i * 1.7 + r, 0); c.restore(); S.L(c, [g0 - 10, y + 5, g1 + 10, y + 2], '#2a0a10', 20 + r * 3); for (let i = 0; i < 9; i++) { const h = hash(i + r * 11, g0), x = g0 + h % (g1 - g0); S.E(c, x, y + 3 + h % 5, 13 + h % 10 + r * 2, 8 + h % 5 + r, i & 1 ? '#5a2018' : '#3a1418', '#1c060c', 2.4); S.E(c, x - 3, y + h % 4, 6 + r, 3, h % 3 ? '#ff7a2a' : '#ffc040'); } } Lumen.lamp((g0 + g1) / 2, Y + 130, 210, '#ff8a30'); }
    let e = X0; for (const [g0, g1] of [...MH.GAP, [X1, X1]]) { const s = e, w = g0; if (w > a && s < b) { c.save(); c.beginPath(); c.rect(s, Y - 30, w - s, B - Y + 60); c.clip(); for (let x = s + Math.floor((Math.max(a, s) - s) / 480) * 480; x < Math.min(b, w); x += 480) HALL.put('ttop', x, Y - 13, { sy }); c.restore(); for (const x of [s, w]) { c.strokeStyle = '#2a120e'; c.lineWidth = 7; c.beginPath(); c.moveTo(x, Y - 13); c.lineTo(x, Y + MH.DZ + 50); c.stroke(); } } e = g1; }
    for (let i = Math.floor(a / 150); i * 150 < b; i++) { const h = hash(i, 11), x = i * 150 + h % 80, z = i & 1 ? 0.02 : 0.97; if (!MH.gap(x) && !MH.gap(x + 40) && !MH.gap(x - 40)) HALL.put(['mug', 'plate', 'plate'][h % 3], x, MH.Y(z), { s: 0.8 }); } c.restore();
  },
  // what is about to happen, on the floor
  marks(st, t) {
    const c = ctx, band = (z, h, x0, x1, d, k) => { c.save(); c.globalAlpha = 0.25 + 0.2 * Math.sin(t * 16) + k * 0.2; c.fillStyle = '#ff5a3a'; c.beginPath(); c.moveTo(x0, MH.Y(z - h)); c.lineTo(x1, MH.Y(z - h)); c.lineTo(x1, MH.Y(z + h)); c.lineTo(x0, MH.Y(z + h)); c.fill(); c.globalAlpha = 0.8; c.strokeStyle = '#fff0c8'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i < 9; i++) { const u = (i + t * 2.4) % 9 / 9, x = d > 0 ? MH.lerp(x0, x1, u) : MH.lerp(x1, x0, u); c.moveTo(x - d * 14, MH.Y(z) - 13); c.lineTo(x, MH.Y(z)); c.lineTo(x - d * 14, MH.Y(z) + 13); } c.stroke(); c.restore(); }, A = this.area(st);
    for (const v of st.vk) { if (v.m === 'rwait') band(v.z, 0.13, A.x0, A.x1, v.face, clamp(1 - v.T, 0, 1)); if (v.m === 'aim' && v.k === 'b') this.ring(v.x, v.z, 165, clamp(1 - v.T / 0.9, 0, 1), t); }
    for (const m of st.mg) if (!m.back) this.ring(m.x1, m.z1, 46, m.t / m.T, t); for (const n of st.nets) if (n.m === 'up') { c.save(); c.setLineDash([16, 13]); c.lineDashOffset = -t * 18; c.globalAlpha = 0.5; c.strokeStyle = '#ffe9b0'; c.lineWidth = 4; c.beginPath(); c.ellipse(n.x, MH.Y(n.z), 195, 74, 0, 0, 7); c.stroke(); c.restore(); }
    const T = st.tr; if (T && T.in && !st.win) { if (T.m === 'sweep' && T.T > 0.9) band(T.z0, 0.2, A.x0, T.x - 250, -1, 1); if ((T.m === 'slam' || T.m === 'grab') && !T.hit) this.ring(T.hx, T.hz, T.m === 'grab' ? 88 : 118, clamp(1 - T.T / 1.3, 0, 1), t); else this.shade(T.hx, T.hz, 62, T.hh); }
  },
  ring(x, z, r, k, t) { const c = ctx, y = MH.Y(z); c.save(); c.fillStyle = `rgba(60,8,20,${0.18 + 0.3 * k})`; c.beginPath(); c.ellipse(x, y, r * (0.4 + 0.6 * k), r * 0.4 * (0.4 + 0.6 * k), 0, 0, 7); c.fill(); c.strokeStyle = k > 0.6 && Math.sin(t * 40) > 0 ? '#fff0c8' : '#ff6a4a'; c.lineWidth = 5; c.beginPath(); c.ellipse(x, y, r, r * 0.4, 0, 0, 7); c.stroke(); c.restore(); },

  /* ----- people ----- */
  vik(st, v, t) {
    if (v.dl > 0 && v.m === 'in') return; const c = ctx, B = this.beat(), y = MH.Y(Math.min(v.z, 1)) - v.h, s0 = MH.S(v.z) * v.s * 0.98, run = (v.t * 7 + v.i | 0) & 1, sq = (v.sq || 0) * 0.16; let m = 'st', rot = 0, sy = 1 + sq, sx = 1 - sq * 0.7, dx = 0, dy = 0;
    if (v.k === 'c' || v.k === 'C') return this.cloud(st, v, t); if (v.k === 'r') return this.ramPic(st, v, t); if (v.z >= 0) this.shade(v.x, v.z, 34 * v.s, v.h);
    if (v.m === 'roam') m = v.gloat ? 's0' : v.go ? 'r' + run : 'st'; else if (v.m === 'in') m = v.over ? 'r0' : 'r' + run; else if (v.m === 'aim') { m = 'am'; dx = Math.sin(t * 70) * 2.4; } else if (v.m === 'dash') { m = 'r' + ((v.t * 15 | 0) & 1); rot = v.face * 0.2; } else if (v.m === 'slam') m = 'r0'; else if (v.m === 'fly') { m = 'dz'; rot = -v.t * 9 * v.face; } else if (v.m === 'dz') m = 'dz'; else if (v.m === 'wind') m = 'th'; else if (v.m === 'march') { const k = (st.t * 4.4 | 0) & 1; m = 'r' + k; dy = -Math.abs(Math.sin(st.t * 13.8)) * 9; }
    else if (v.m === 'chew') { m = v.more ? 'st' : 'nm'; sy = 1 + Math.sin(t * 22) * 0.05; if (v.more) m = 'nm'; } else if (v.m === 'home') { m = 's' + run; dy = -Math.abs(Math.sin(v.t * 11)) * 10; } else if (v.m === 'party') { const k = (B + v.i * 0.03) % 2; m = v.go ? 's' + run : k < 1 ? 's0' : 's1'; dy = v.go ? -Math.abs(Math.sin(v.t * 11)) * 10 : -(Math.sin(k * Math.PI) ** 2) * (st.cheer > 0 ? 40 : 10); rot = v.go ? 0 : Math.sin(B * Math.PI) * 0.09; } else if (v.m === 'sit') { const k = (B + v.i * 0.02) % 2, u = Math.sin(k * Math.PI) ** 2; m = v.scare > 0 || st.cold > 0.8 && !st.win && hash(v.i, v.x | 0) % 3 === 0 ? 'ow' : k < 1 ? 's0' : 's1'; dy = -u * (st.cheer > 0 ? 34 : 9); rot = Math.sin(B * Math.PI) * 0.05; if (v.scare > 0) v.scare -= 1 / 60; }
    HALL.put(`v${v.i}-${m}`, v.x + dx, y + dy, { s: s0, sx: sx, sy, rot, flip: v.face < 0 }); if (v.sh && v.m === 'march') NORSE.put('shield' + (v.sh - 1), v.x + v.face * 24, y + dy - 44 * s0, { s: 1.42, rot: Math.sin(st.t * 6.9 + v.i) * 0.08 }); if (v.m === 'dz') for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; mhStar(c, v.x + Math.cos(a) * 26, y - 104 * s0 + Math.sin(a) * 8, 7); }
    if (v.m === 'sit' || v.m === 'home' || v.m === 'party') { const u = (t * 0.6 + v.i * 0.13) % 1; if (hash(v.i, v.x | 0) % 4 === ((t * 0.6 + v.i * 0.13) | 0) % 4) this.note(v.x + 20 + Math.sin(u * 7) * 8, y - 128 - u * 46, 1 - u, v.i); } else if (v.k === 'b' && !v.ok) { for (let i = 0; i < v.hp; i++) HALL.put('fd0', v.x - (v.hp - 1) * 13 + i * 26, y - 164 * s0, { s: 0.52 }); }
  },
  note(x, y, a, i) { const c = ctx; c.save(); c.globalAlpha = Math.min(1, a * 1.6); c.translate(x, y); c.rotate(-0.1); const col = ['#ffe27a', '#ffffff', '#ffc890'][i % 3]; for (const [w, q] of [[6, '#4a1c14'], [2.6, col]]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(5, 0); c.lineTo(5, -19); c.quadraticCurveTo(14, -16, 13, -8); c.stroke(); } TAG.E(c, 0, 0, 6.4, 4.8, col, '#4a1c14', 2); c.restore(); },
  cloud(st, v, t) {
    const c = ctx, big = v.k === 'C', n = v.hp, R = (big ? 74 + n * 9 : 40 + n * 9) * (1 + (v.pop || 0) * 0.14), y = MH.Y(v.z), X = v.x + Math.sin(t * 31) * 2, Yc = y - R * 0.8; this.shade(v.x, v.z, R * 1.1, 0); const q = (i, r) => { const a = t * (i & 1 ? 2.6 : -2.2) + i * 2.4; return [X + Math.cos(a) * R * r, Yc + Math.sin(a) * R * r * 0.7, a]; };
    const N = big ? 13 : 8, puff = low => { for (let i = 0; i < N; i++) { const a = i / N * 6.283 + t * 0.9, sn = Math.sin(a); if (sn > 0 !== low) continue; const w = 0.8 + 0.13 * Math.sin(t * 9 + i * 2); HALL.put('puff' + i % 3, X + Math.cos(a) * R * 0.86, Yc + sn * R * 0.56 + 6, { s: w * (big ? 1.25 : 0.86) * (0.8 + R / 380), rot: a }); } };
    puff(false); HALL.put('puff1', X, Yc, { s: R / 46, rot: t * 0.7 }); for (let i = 0; i < Math.min(big ? 6 : 3, n); i++) { const [x, yy, a] = q(i, big ? 0.62 : 0.5), k = ((t * 3 + i * 0.7) | 0) % 3; HALL.put(`v${v.ks[i]}-${['r0', 'th', 'dz'][k]}`, x, yy + 34, { s: 0.86, rot: Math.sin(a * 1.3) * 0.8, flip: i & 1 }); } puff(true);
    for (let i = 0; i < (big ? 6 : 3); i++) { const u = (t * 2.3 + i * 0.37) % 1, [x, yy, a] = q(i + 7, 0.5 + u * 0.66); HALL.put(['fist', 'boot', 'helm'][i % 3], x, yy, { s: 1.05, rot: a, a: clamp((1 - u) * 4, 0, 1) }); } if ((t * 5 | 0) % 2) { const [x, yy] = q((t * 5 | 0) % 7, 0.7); mhStar(c, x, yy, big ? 26 : 17); }
    if (st.fed < 40) for (let i = 0; i < Math.min(n, 8); i++) HALL.put('fd0', v.x - (n - 1) * 13 + i * 26, Yc - R * 0.98 - 16, { s: 0.5 });
  },
  ramPic(st, v, t) { const run = v.m === 'rrun', k = ((run ? v.t * 15 : v.t * 6) | 0) & 1, y = MH.Y(v.z), b = run ? -Math.abs(Math.sin(v.t * 40)) * 6 : v.m === 'rwait' ? Math.sin(t * 40) * 1.6 : 0; this.shade(v.x, v.z, 120, 0); for (const [i, d] of [[v.i, -66], [v.i2, 62]]) HALL.put(`v${i}-${run || v.m === 'rin' ? 'r' + (k ^ (d > 0 ? 1 : 0)) : 'am'}`, v.x + d * v.face, y + b, { s: MH.S(v.z), flip: v.face < 0 }); HALL.put('ram', v.x + v.face * 10, y - 42 + b, { s: 1, flip: v.face < 0 }); },
  cookPic(st, id, t) {
    const p = st.pl[id], P = G.players[id], y = MH.Y(p.z) - p.h, S = MH.S(p.z), s = MH.HS * S, ride = st.flow === 'ride', inv = p.inv, n = inv.length; if (p.h > -5) this.shade(p.x, p.z, ride ? 44 : 27, p.h); if (p.safe > 0 && p.kd <= 0 && !p.bar && Math.sin(t * 38) > 0.55 && !st.win) return; let o = { s, face: p.face, vx: p.kd > 0 || ride || p.grab ? 0 : p.bar ? 0 : Math.abs(p.vx) + Math.abs(p.vz) * 200 > 40 ? Math.max(120, Math.abs(p.vx)) * p.face : 0, mood: 'happy' }, Yh = y; const rot = p.kd > 0 ? (p.h > 0 ? -p.face * (0.85 - p.kd) * 9 : -p.face * 1.5) : p.sway * 0.5;
    if (p.act === 'lift' && p.lift > 0.3 || n || p.grab) o.hands = [[-10, -31], [10, -31]]; if (p.thr > 0) { const u = p.thr / 0.22; o.hands = [[-10, -20], [12 + (1 - u) * 8, -30 + (1 - u) * 16]]; o.mood = 'fierce'; } if (p.kd > 0) { o.mood = 'sad'; o.stun = 1; o.air = p.h > 0; } if (p.grab || p.fall) o.mood = 'scared'; if (st.win > 3) { o.mood = 'happy'; o.hands = [[-13, -30 - Math.sin(t * 9) * 4], [13, -30 + Math.sin(t * 9) * 4]]; }
    const near = st.vk.some(v => !v.ok && Math.abs(v.x - p.x) < 200 && (v.m === 'aim' || v.m === 'dash')); if (near && o.mood === 'happy' && !ride) o.mood = 'fierce'; P.hide = false; const w = p.wob > 0 ? Math.sin(t * 30) * 0.24 : 0;
    if (p.bar) { const r = Math.sin(p.run / 26) * 0.13; HALL.put('barrel', p.x, y, { s: 0.92 * S, rot: r }); ctx.save(); ctx.beginPath(); ctx.rect(p.x - 90, y - 230, 180, 230 - 74 * S); ctx.clip(); Lens.hero(id, p.x + r * 60, y - 44 * S, Object.assign(o, { hands: [[-15, -24 + Math.sin(t * 14) * 5], [15, -24 - Math.sin(t * 14) * 5]], mood: 'scared', rot: r })); ctx.restore(); if (p.bar < 1.4) for (let i = 0; i < 3; i++) mhStar(ctx, p.x + Math.cos(t * 7 + i * 2) * 40, y - 100, 6); P.hide = true; return; }
    if (ride) { if (p.on) { const u = clamp(p.on / 0.75, 0, 1); Lens.hero(id, p.x, y, { s, face: 1, sx: p.on < 0.75 ? 1.25 : 1.1, sy: p.on < 0.75 ? 0.86 : 0.96, hands: [[-16, -22], [16, -22]], mood: 'wow', stun: u < 1 }); P.hide = true; return; } HALL.put('tray', p.x, y + 2, { s: 0.94 * S, rot: p.sway * 0.7 + w * 0.4 - clamp(p.vh / 2400, -0.3, 0.3) }); Yh = y - 5; Object.assign(o, { rot: p.sway + w, air: 0, mood: p.h > 60 ? 'wow' : 'happy' }); if (!n && p.thr <= 0) o.hands = [[-15, -17 - Math.sin(t * 8 + id) * 3], [15, -17 + Math.sin(t * 8 + id) * 3]]; }
    // a pan (Pip) or a ladle (Bo): over the shoulder, or swung
    const tool = id ? 'ladle' : 'pan', b = p.bonk > 0 ? 1 - p.bonk / 0.3 : -1; if (b >= 0) { const a = -2 + MH.ease(b * 1.5) * 2.7; o.hands = [[-8, -12], [12, -16]]; o.mood = 'fierce'; Lens.hero(id, p.x, Yh, o); ctx.save(); ctx.translate(p.x + p.face * 14, Yh - 32 * S); ctx.scale(p.face, 1); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 12; if (b < 0.7) { ctx.beginPath(); ctx.arc(0, 0, 54, a - 0.9, a); ctx.stroke(); } HALL.put(tool, 0, 0, { rot: a, s: 1.15 * S }); ctx.restore(); }
    else { if (p.kd <= 0 && !ride) HALL.put(tool, p.x - p.face * 9 * S, Yh - 20 * S, { rot: p.face > 0 ? -2.3 : -0.84, s: 0.82 * S }); if (rot && p.kd > 0) o.rot = rot; else if (!ride) o.rot = p.sway * 0.4; Lens.hero(id, p.x, Yh, o); }
    P.hide = true; if (n) { let x = p.x + (ride ? p.sway * 40 : 0), Y = Yh - 88 * S; inv.forEach((k, i) => { x += p.sway * (16 + i * 7) + Math.sin(t * 5 + i * 0.8 + id) * (0.8 + i * 0.5) * (Math.abs(p.vx) > 40 ? 2 : 1); HALL.put('fd' + k, x, Y - i * 22 * S, { s: 0.74 * S, rot: p.sway * (1 + i * 0.3) + (i % 2 ? 0.1 : -0.08) }); }); }
    if (p.ko && p.safe > 0 || p.ko > 1) for (let i = 0; i < 3; i++) this.heart(p.x - 18 + i * 18, y + 16, i < 3 - p.ko);
  },
  heart(x, y, on) { TAG.pt(ctx, `M${x} ${y + 7} Q${x - 13} ${y - 3} ${x - 6} ${y - 7} Q${x} ${y - 9} ${x} ${y - 3} Q${x} ${y - 9} ${x + 6} ${y - 7} Q${x + 13} ${y - 3} ${x} ${y + 7}Z`, on ? '#ff5a5a' : 'rgba(30,16,24,0.7)', '#3a0c18', 2.2); },
  dishPic(st, t) { const D = st.dish, y = MH.Y(D.z), up = (D.on[0] + D.on[1]) * 13 + (D.T > 0 ? Math.sin(t * 60) * 2 : 0), tilt = (D.on[0] - D.on[1]) * 0.07 * (st.pl[0].x < st.pl[1].x ? 1 : -1); this.shade(D.x, D.z, 118, up); if (D.x !== D.x1) for (const d of [-60, 60]) HALL.put(`v${d < 0 ? 0 : 4}-r${(t * 8 | 0) & 1}`, D.x + d, y - 4, { s: 0.98 }); HALL.put(D.k, D.x, y - up - (D.x === D.x1 ? 0 : 60 + Math.abs(Math.sin(t * 9)) * 6), { rot: tilt }); },
  netPic(st, n, t) { const y0 = MH.Y(n.z) - 26, up = n.m === 'up' ? 292 - (n.T < 0.8 && st.t > 3 ? (1 - MH.ease(n.T / 0.8)) * -160 : 0) : 292 * (1 - Math.min(1, n.T / 0.34) ** 2); HALL.put('net', n.x + Math.sin(t * 1.4 + n.x) * 4, y0 - up, { s: 1.4, rot: Math.sin(t * 1.4 + n.x) * 0.03 }); },
  obPic(st, o, t) {
    const y = MH.Y(o.z), s = MH.S(o.z); if (o.k === 'candle') { if (o.hit) { const u = o.hit; if (u < 1) HALL.put('candle', o.x + (o.vx || 500) * u, y - 340 * u + 700 * u * u, { s, rot: u * 9 }); return; } this.shade(o.x, o.z, 26, 0); HALL.put('candle', o.x, y, { s: 0.92 * s }); for (const d of [-37, 0, 37]) { const f = 0.85 + 0.15 * Math.sin(t * 13 + d); TAG.E(ctx, o.x + d * s, y - (d ? 132 : 138) * s, 4.4 * f, 8.6 * f, '#ffe9a0', '#ff9a30', 2.2); } Lumen.lamp(o.x, y - 130 * s, 110, '#ffb050'); }
    else if (o.k === 'jelly') { const q = o.hit ? Math.exp(-o.hit * 3) * Math.sin(o.hit * 22) * 0.3 : Math.sin(t * 5 + o.x) * 0.04; this.shade(o.x, o.z, 50, 0); HALL.put('jelly', o.x, y, { s: 1.12 * s, sx: 1 + q, sy: 1 - q }); } else if (o.k === 'wedge') { this.shade(o.x, o.z, 110, 0); HALL.put('wedge', o.x, y + 10, { s: 1.02, sy: 1.02 }); }
    else { const g = o.hit ? Math.min(1, o.hit * 3) : 0; ctx.save(); ctx.globalAlpha = 1 - g; HALL.put('wrest', o.x + Math.sin(t * 9) * 4, MH.Y(0.5) + 26, { s: 0.98, rot: Math.sin(t * 3.1) * 0.06 }); ctx.restore(); }
  },

  /* ----- the troll ----- */
  trollPic(st, t) {
    const T = st.tr, Y = MH.FY + 62, w = T.m === 'come' && T.x > MH.A[4].tx ? Math.sin(T.t * 6.3) : 0, br = Math.sin(t * 2.2) * 0.012, x = T.x, b = -Math.abs(w) * 12, B = this.beat(), sing = st.win > 4.7, hop = sing ? -Math.sin(B % 1 * Math.PI) * 9 : 0, big = 0.8 + 0.5 * T.belly + (T.sq || 0) * 0.04; ctx.fillStyle = 'rgba(12,8,40,0.4)'; ctx.beginPath(); ctx.ellipse(x, Y + 4, 250, 40, 0, 0, 7); ctx.fill();
    HALL.limb(x + 150, Y - 320 + b, x + 250, Y - 110 + b, -1); HALL.put('trO', x + 250, Y - 96 + b, { s: 0.9 }); HALL.put('trB', x, Y, { s: 0.95, rot: w * 0.03, sy: 1 + br, sx: 1 - br }); HALL.put('trG', x - 40, Y - 196 + b, { s: 0.95 * big, sy: 1 - br * 2 }); const roar = T.jaw && T.m !== 'open' ? Math.sin(t * 60) * 3 : 0, chew = T.chew > 0 || T.m === 'gulp' && T.T > 1 ? Math.sin(t * 24) * 0.04 : 0; HALL.put('trH' + T.head, x - 80 + roar, Y - 384 + b + hop + Math.sin(t * 2.2) * 4, { s: 0.95, rot: w * 0.04 + (sing ? Math.sin(B * Math.PI) * 0.09 : 0) - (T.jaw ? 0.05 : 0), sy: 1 + chew, sx: 1 - chew });
    if (T.m === 'come') return; if (!st.win && T.ph < 3) { ctx.save(); ctx.translate(x - 26, Y - 128); ctx.scale(1.9, 1.9); HUD.meter(0, 0, 92, T.full ? 1 : T.food / this.NEED[T.ph], '#ff9a3c'); ctx.restore(); HALL.put('fd0', x - 26, Y - 160, { s: 1 }); } if (T.jaw && st.fed) { const c = ctx, [mx, my] = this.mouth(st); c.save(); c.globalAlpha = 0.5 + 0.4 * Math.sin(t * 9); c.strokeStyle = '#ffe27a'; c.lineWidth = 5; c.setLineDash([18, 12]); c.lineDashOffset = -t * 40; c.beginPath(); c.ellipse(mx - 26, my + 14, 104, 84, 0, 0, 7); c.stroke(); c.restore(); }
  },
  handPic(st, t) { const T = st.tr, x = T.hx, y = MH.Y(T.hz) - T.hh, X = T.x, Y = MH.FY + 62; HALL.limb(X - 158, Y - 236, x + 20, y - 26, T.hh > 200 ? -1 : 1); const p = T.got !== undefined && st.pl[T.got]; if (st.win > 2.4) HALL.put('trO', x, y + 4, { s: 1.3, sy: 0.42 }); else HALL.put(p ? 'trF' : T.hk, x, y - 18 + (p ? 26 : 0), { s: 1.02 }); void t; },

  /* ----- close to us ----- */
  front(st, t, V, on) {
    const B = this.beat(), y = V.y + V.h, f = (x, k, s, up = 0) => HALL.put('bk' + (((k % 4) + 4) % 4), x, y + 34 - up - Math.sin((B + k * 0.5) % 1 * Math.PI) * 5, { s, rot: Math.sin(B * Math.PI + k) * 0.04 });
    if (st.flow === 'ride' || st.a === 2) { for (let i = 0; i * 118 + 3660 < MH.END; i++) { const x = i * 118 + 3660; if (!on(x, 80) || MH.gap(x - 40) || MH.gap(x + 40) || st.mt.some(m => m.s && Math.abs(m.x - x) < 74)) continue; HALL.put('bk' + i % 4, x, MH.Y(1) + 78 - Math.sin((B + i * 0.4) % 1 * Math.PI) * 6, { s: 0.86, rot: Math.sin(B * Math.PI + i) * 0.05 }); } for (const m of st.mt) if (m.s && on(m.x, 100)) this.mouthPic(st, m, t, B); }
    else if (!st.win) for (let i = Math.floor(V.x * 1.14 / 330) - 1; i * 330 < V.x * 1.14 + V.w + 200; i++) { const x = i * 330 + hash(i, 9) % 170 - V.x * 0.14; if (hash(i, 9) % 3 && x > 0) f(x, i, 1.04, -4); }
    // what flies to a mouth at the table
    for (const m of st.mt) if (m.on && !m.fed) { const u = m.on / 0.16; HALL.put('fd' + m.k, MH.lerp(m.x0, m.x, u), MH.lerp(m.y0, MH.Y(m.s) - 60, u), { s: 0.8, rot: u * 6 }); }
  },
  // someone hungry at the longest table; at the far side we see his face
  mouthPic(st, m, t, B) {
    const y = m.s ? MH.Y(1) + 70 : MH.FY + 8, s = m.s ? 1 : 0.96, wave = Math.sin(t * 10 + m.i); if (m.s) HALL.put('bk' + m.i % 4, m.x, y - (m.fed ? Math.abs(Math.sin(B * Math.PI)) * 14 : Math.abs(wave) * 5), { s }); else HALL.put(`v${m.i}-${m.fed ? (m.fed < 0.6 ? 'nm' : 's' + ((B | 0) & 1)) : wave > 0 ? 'r0' : 'th'}`, m.x, y - (m.fed ? Math.abs(Math.sin(B * Math.PI)) * 14 : 0), { s });
    const Y = y - (m.s ? 96 : 136); if (m.fed) { this.note(m.x + Math.sin(m.fed * 5) * 10, Y - (m.fed * 40) % 40, 1, m.i); return; } const c = ctx, b = 1 + 0.07 * Math.sin(t * 9 + m.x); c.save(); c.translate(m.x, Y - 6); c.scale(b, b); TAG.pt(c, 'M-26 -20 Q-26 -36 -10 -36 L10 -36 Q26 -36 26 -20 L26 -8 Q26 6 10 6 L6 6 L0 17 L-6 6 L-10 6 Q-26 6 -26 -8Z', '#fffaf0', '#3a1810', 3); HALL.put('fd0', 0, -15, { s: 0.62 }); c.restore();
  },

  hud() {
    const st = G.mst, A = this.area(st), H = st.pl, T = st.tr; HUD.count(0, () => HALL.put('mug', -1, 5, { s: 0.52 }), st.fed); if (st.flow === 'fight' && !T) HUD.count(1, () => HALL.put('helm', 0, 9, { s: 0.42 }), this.left(st) + (A.waves || []).slice(st.wave).reduce((s, w) => s + [...w[1]].reduce((q, k) => q + MH.COUNT[k], 0), 0)); if (G.mode !== 'play' || st.cut || st.win) return;
    const say = (id, what, str) => { const p = H[id], n = p.inv.length; HUD.prompt(id, what, str, { at: [p.x, MH.Y(p.z) - p.h - (p.bar ? 118 : 84 + (n ? 14 + n * 24 : 0))] }); }, help = st.tries > 0;
    if (st.flow === 'walk') { if (st.a && !st.cut) HUD.point(Math.min(Cam.view().x + Cam.view().w - 60, A.x0 + 300), MH.Y(0.5) - 60, { text: 'On to the next!' }); return; }
    if (st.flow === 'ride') { for (const id of [0, 1]) { const p = H[id], m = st.mt.find(m => !m.on && m.x - p.x > 40 && m.x - p.x < 420), o = st.ob.find(o => o.k === 'wrest' && !o.hit && o.x - p.x > 60 && o.x - p.x < 230), g = MH.GAP.find(g => g[0] - p.x > 0 && g[0] - p.x < 190); if (p.fall || p.fly) continue; if ((o || g) && p.h <= 0) say(id, 'act', 'Hop!'); else if (m && p.inv.length && st.rx < 5600 && (m.s ? p.z < 0.62 : p.z > 0.38) && m.s === id) say(id, m.s ? 'down' : 'up', 'Feed them!'); } return; }
    if (st.dish && !st.dish.fly && st.dish.x === st.dish.x1) { for (const id of [0, 1]) { if (H[id].bar) continue; if (H[id].act === 'lift') { if (!st.dish.on[id]) say(id, 'act', 'Hold: lift!'); } else HUD.point(st.dish.x + (id ? 60 : -60), MH.Y(st.dish.z) - (st.dish.k === 'cake' ? 200 : 120), { id, text: 'Lift it together!' }); } }
    for (const id of [0, 1]) { const p = H[id], k = p.act, o = H[1 - id]; if (p.kd > 0 || p.grab || k === 'lift') continue; if (p.bar) { HUD.point(p.x, MH.Y(p.z) - 130, { id: 1 - id, text: 'Pop me out!' }); continue; } if (k === 'free') say(id, 'act', 'Pop!'); else if (k === 'net' && (st.told.nets || 0) < 4) say(id, 'act', 'Hams away!'); else if (k === 'bat' && st.br.some(b => !b.bat && Math.abs(b.x - p.x) < 100) && (st.a === 1 && st.wave < 4 || help)) say(id, 'act', 'Bat it!'); else if (T && T.m === 'hold' && T.got !== id) { if (p.inv.length) say(id, 'act', 'Feed him!'); } else if (k === 'throw' && (st.fed < 6 || help || T && T.jaw && T.ph < 1) && (T ? T.jaw : this.mark(st, p) || this.mark(st, p, -p.face))) say(id, 'act', p.inv.length > 2 ? 'Throw (hold: all)' : 'Throw'); else if (!p.inv.length && (st.fed < 8 || help) && A.heaps) { const h = A.heaps.slice().sort((a, b) => Math.abs(a[0] - p.x) - Math.abs(b[0] - p.x))[0]; if (Math.abs(h[0] - p.x) > 70 || p.z > 0.3) HUD.point(h[0] + (id ? 40 : -40), MH.FY - 110, { id, text: 'Food!' }); } void o; }
    for (const n of st.nets) if (n.m === 'up' && this.under(st, n) > 2) HUD.point(n.x, MH.FY - 118, { text: 'Hit the post!' });
  },
});
function mhStar(c, x, y, r) { c.fillStyle = '#ffe27a'; c.strokeStyle = '#7a4410'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - 1.57, q = i & 1 ? r * 0.46 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.stroke(); c.fill(); }

VIKING.defs.meadhall = {
  name: 'Mead Hall Feast Brawl', recordName: 'Mead Hall Feast Brawl 2', world: 33, drawn: true, kind: 'team', mode: 'meadhall', big: true, ownStep: true, noFalls: true, outfit: 'w34feast',
  scenes: ['w34hall', 'w34cold'],
  cam: { zoom: MH.Z, min: 0.7, look: 0, pad: [60, 60], y: 0.5, leash: false },
  act: { label: 'throw', labels: ['throw', 'throw'] },
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd><kbd>W</kbd><kbd>S</kbd> walk about', bo: '<kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> walk about', pad: 'stick walks,' },
  tip: 'They only fight because they are hungry! Take food at the tables and throw it into their mouths. No food in your hands: bonk.',
  medals: MODES.meadhall.medals, switches: {}, signs: [],
  map: [...Array(56).fill('.'.repeat(540)), '...12' + '.'.repeat(535), ...Array(12).fill('.'.repeat(540))],
};
