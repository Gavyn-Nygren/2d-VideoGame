/* Pip & Bo - 22-2 Treasure Diver Rope (rebuilt Dec 2026): one dive down through a sunken city and back up with its treasure.
   Bo sits in a brass diving bell and steers it the whole way; the action is YOINK: the rope reels in and Pip comes flying.
   Pip is the diver on the end of that rope: quick, small, and the only one who can take hold of things; with nothing to
   grab, the same button is a headbutt. The bell is tough: stones bounce off it and jellyfish roll aside, so the best place
   for Pip is often right under it.
   0 The boat         the crane's brake slips: the bell drops, and the rope takes Pip along.
   1 The Blue Hole    light, coral, gold. The way down is shut with a stone sun: Pip holds its ring, three yoinks, POP.
   2 The Sunken City  marble columns, jars to smash, a ceiling that comes down, a whole cloud of jellyfish.
   3 The Stone Lion   the key lies on its tongue. Pip takes it, the jaws start to close... YOINK!
   4 The Dark         long striped loops of something asleep run in and out of the walls. Down there is its other end.
   5 The Hoard        a chest on a hill of gold beside a snoring head. Three very quiet yoinks.
   6 Old Noodle       up the other shaft, the chest on Pip's back and the longest eel there is behind them. It pops out of
                      the walls: get out of the way, or let it bite the bell, or yoink Pip and the chest into its nose. It
                      snips the air hose: Pip has to come to the bell to breathe. Half way up the shaft is grown shut:
                      the bell rams it from below (and an eel on the nose shakes it too). And all that threading in and out of holes
                      ties it into a bow.
   7 The boat         what was in the chest was not only gold.
   def.ownStep: this file moves everything. Land: js/crag.js. Paintings: diver-art.js (ROPart) and sea-kit.js (SEA).
   ROPD.plan(st) says what to do next: the prompts and the computer's brain both read it. */
'use strict';

const ROPD = {
  sea: 300, W: 3000, H: 4700, L: 300, lidY: 1010, gateY: 2260, hall: 3480, heap: [1500, 4268],
  bump: (y, y0, a, w = 70) => a * Math.exp(-(((y - y0) / w) ** 2)),
  // the two shafts: their middle and half their width at height y
  cl: y => 800 + 80 * Math.sin(y / 300 + 0.4), cr: y => 2200 + 74 * Math.sin(y / 260),
  hl(y) { return (352 + 34 * Math.sin(y / 170)) * (1 - 0.6 * Math.exp(-(((y - 1010) / 95) ** 2)) - 0.58 * Math.exp(-(((y - 2260) / 130) ** 2))); },
  hr: y => 312 + 34 * Math.sin(y / 150 + 1),
  wallL(y) { return this.cl(y) - this.hl(y) + this.bump(y, 1360, 110) + this.bump(y, 2640, 130) + this.bump(y, 3130, 90); },
  wallR(y) { return this.cl(y) + this.hl(y) - this.bump(y, 660, 120) - this.bump(y, 1830, 120) - this.bump(y, 2890, 130); },
  wallA(y) { return this.cr(y) - this.hr(y) + this.bump(y, 3020, 90) + this.bump(y, 1700, 100) + this.bump(y, 900, 80); },
  wallB(y) { return this.cr(y) + this.hr(y) - this.bump(y, 2480, 100) - this.bump(y, 1260, 90); },
  // three side rooms only Pip fits into, each with a golden idol
  nooks: [[1560, -1], [1960, 1]],
  get land() { return this._land || (this._land = this.makeLand()); },
};
ROPD.makeLand = () => {
  const D = ROPD, out = [[-700, 100], [-260, 150], [-60, 226], [60, 282], [180, 380], [330, 432]], isle = [], step = 90;
  const run = (f, y0, y1, list, d, nook) => { for (let y = y0; d > 0 ? y <= y1 : y >= y1; y += step * d) { if (nook && Math.abs(y - nook[0]) < 82) { if (Math.abs(y - nook[0]) < step * 0.5) { const x = f(nook[0]), s = nook[1], q = [[x + s * 4, -62], [x + s * 60, -50], [x + s * 196, -58], [x + s * 232, -8], [x + s * 206, 46], [x + s * 70, 46], [x + s * 4, 58]]; if (d < 0) q.reverse(); for (const [a, b] of q) list.push([a, nook[0] + b]); } continue; } list.push([f(y), y]); } };
  run(y => D.wallL(y), 500, 3400, out, 1, D.nooks[0]); out.push([360, 3540], [210, 3680], [180, 3900], [240, 4120], [330, 4250], [520, 4300], [900, 4290], [1200, 4262], [1500, 4250], [1800, 4262], [2150, 4292], [2480, 4300], [2660, 4240], [2790, 4090], [2820, 3880], [2740, 3660], [2620, 3520]);
  run(y => D.wallB(y), 3400, 520, out, -1); out.push([2620, 440], [2760, 420], [2900, 350], [3100, 220], [3700, 120], [3700, 5400], [-700, 5400]);
  // the rock between the shafts
  isle.push([D.wallR(500) + 40, 450], [1400, 420], [1640, 436], [D.wallA(500) - 40, 456]); run(y => D.wallA(y), 540, 3360, isle, 1); isle.push([1840, 3460], [1640, 3520], [1380, 3500], [1240, 3450]); run(y => D.wallR(y), 3360, 540, isle, -1, D.nooks[1]);
  const far = ['pen', 'whip', 'feather', 'barnacle'];
  return DEEP.ground(Crag.make({
    key: 'divehole', wob: 5, zoom: 1.1, seed: 12, rocks: [out, isle],
    grow: [
      SEA.grow(['stag', 'fan', 'brain', 'tube', 'table', 'lettuce', 'anemone', 'barrel', 'finger'], 44, [28, 68], { up: 0.3, y0: 340, y1: 1000 }), SEA.grow(['stag', 'tube', 'fan', 'anemone', 'whip', 'lettuce'], 58, [20, 44], { up: -0.3, y0: 460, y1: 980 }),
      SEA.grow(['fan', 'brain', 'lettuce', 'grass', 'shell', 'star', 'anemone'], 60, [20, 46], { up: 0.2, y0: 1040, y1: 2300, to: 1500 }), SEA.grow(['fan', 'whip', 'tube', 'finger'], 96, [20, 42], { up: -0.1, y0: 1040, y1: 2300, to: 1500 }),
      SEA.grow(['stag', 'tube', 'anemone', 'fan', 'finger', 'whip'], 58, [20, 54], { up: -0.2, y0: 1040, y1: 3300, from: 1500 }), SEA.grow(far, 110, [24, 52], { up: -0.7, y0: 1500, y1: 3500, from: 1500 }),
      SEA.grow(['pen', 'barnacle', 'bones', 'feather'], 120, [20, 46], { up: -0.2, y0: 2380, y1: 3450, to: 1500 }), SEA.grow(['barnacle', 'urchin', 'pen', 'bones'], 110, [18, 42], { up: 0.3, y0: 3550 }), SEA.grow(far, 100, [24, 56], { up: -0.75, y0: 3440 }),
      { every: 130, up: 0.7, s: [110, 180], box: 1.5, y1: 270, stand: true, behind: true, paint(c, s, R) { QB.tree(Quill.raw(c), 0, 8, s, { leaf: R.pick(['#6d8a42', '#7f9648']), trunk: '#7a6048' }, R.int(1, 99), 'palm'); } },
      { every: 38, up: 0.5, s: [18, 38], box: 1.7, y1: 300, stand: true, paint(c, s, R) { if (R() < 0.6) QB.fern(Quill.raw(c), 0, 3, s, { leaf: R.pick(['#66853c', '#7a9444', '#55763c']) }, R.int(1, 99)); else QB.bush(Quill.raw(c), 0, 4, s, { leaf: R.pick(['#6d8a42', '#5a7a3a']) }, R.int(1, 99)); } },
    ],
  }), (x, y) => (y < 316 ? 'islet' : y < 1000 ? 'reef' : y > 3440 ? 'hall' : x > 1500 ? 'shaft' : y < 2330 ? 'city' : 'trench'));
};

(() => {
  const LV = LEVELS.find(l => l.name === 'Treasure Diver Rope');
  for (const k of ['rooms', 'roomWord', 'jobOf', 'jobSwap', 'medals', 'signs']) delete LV[k];
  Object.assign(LV, Land.make(ROPD.W / T, Math.ceil(ROPD.H / T), m => { m.put(20, 7, '1'); m.put(26, 7, '2'); }), {
    big: true, drawn: true, noTiles: true, ownStep: true, ownHUD: true, noFalls: true, recordName: 'Treasure Diver Rope 2', loadScene: 'sea-hole', scenes: ['sea-hole', 'sea-ruin', 'sea-hoard', 'sea-chimney'],
    cam: { zoom: 1.12, min: 0.6, look: 40, pad: [130, 130], y: 0.5, leash: false },
    jobs: {
      diver: { title: 'Diver', act: 'grab', legend: '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> swim', howTo: ['Hold on to rings and treasure. Nothing to grab? It is a headbutt.'] },
      bell: { title: 'Diving bell', act: 'yoink', legend: '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> steer the bell', howTo: ['Yoink pulls Pip and whatever Pip holds.', 'Nothing hurts the bell. Keep Pip under it.'] },
    },
    act: { label: 'grab', labels: ['grab', 'yoink'] },
    tip: 'Pip dives on the rope, Bo steers the bell. Yoink!',
  });
})();

Object.assign(Sfx.extra, {
  dvYoink() { this.tone(240, 0.2, 'triangle', 0.08, 900); this.noise(0.16, { f: 900, to: 2600, vol: 0.05 }); },
  dvTug(p) { this.tone(150 * (p || 1), 0.16, 'sawtooth', 0.035, 90); this.noise(0.12, { f: 500, vol: 0.07 }); },
  dvDong(p) { for (const [m, v] of [[1, 0.09], [2.02, 0.05], [2.94, 0.035], [4.1, 0.02]]) this.tone(196 * m * (p || 1), 0.9, 'sine', v); this.noise(0.05, { f: 2600, vol: 0.06 }); },
  dvJar() { this.noise(0.14, { f: 3200, to: 1400, vol: 0.1 }); this.tone(900, 0.08, 'triangle', 0.04, 500); this.tone(1200, 0.1, 'triangle', 0.03, 700, 0.04); },
  dvZap() { for (let i = 0; i < 4; i++) this.tone(1200 + (i & 1) * 700, 0.05, 'square', 0.025, 500, i * 0.045); },
  dvJaw(p) { this.tone(70 * (p || 1), 0.2, 'sawtooth', 0.05, 55); this.noise(0.2, { f: 260, to: 150, vol: 0.07 }); },
  dvPtoo() { this.noise(0.2, { f: 700, to: 2200, vol: 0.1 }); this.tone(300, 0.14, 'triangle', 0.06, 700); },
  dvSnore() { this.noise(0.8, { f: 130, to: 210, vol: 0.05 }); this.tone(66, 0.7, 'sine', 0.05, 88); },
  dvWhee() { this.tone(900, 0.6, 'sine', 0.012, 1500, 0.1); },
  dvIdol() { [659, 880, 1109, 1319].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.05, null, i * 0.08)); },
  dvGulp() { this.tone(300, 0.12, 'sine', 0.05, 520); this.tone(420, 0.12, 'sine', 0.04, 700, 0.09); },
  dvTwang() { for (let i = 0; i < 6; i++) this.tone(180 + (i & 1 ? 60 : 0), 0.16, 'triangle', 0.07 - i * 0.01, 130, i * 0.11); },
  dvPeep() { this.tone(1500, 0.08, 'sine', 0.05, 2100); this.tone(1800, 0.1, 'sine', 0.05, 2500, 0.13); },
});

Object.assign(ROPD, {
  fresh() {
    const D = this, coins = [], c = (x, y) => coins.push({ x, y, t: (x + y) * 0.01 }), line = (n, x, y, dx, dy, bow = 0) => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0; c(x + dx * u + Math.sin(u * 3.14) * bow, y + dy * u); } }, ring = (x, y, r, n) => { for (let i = 0; i < n; i++) c(x + Math.cos(i / n * 6.283) * r, y + Math.sin(i / n * 6.283) * r * 0.8); };
    line(5, 740, 420, 60, 140, 40); ring(960, 560, 46, 7); line(5, 560, 640, 40, 170, -40); line(4, 900, 780, -30, 110); line(4, 690, 900, 100, 0);
    line(5, D.cl(1130), 1110, -90, 150, -30); line(4, 940, 1300, 30, 130, 30); ring(D.cl(1480) + 60, 1480, 50, 7); line(5, 690, 1620, 60, 170, -40); line(4, 1010, 1690, -60, 60); ring(D.cl(1980) - 90, 1960, 48, 7); line(4, 800, 2070, 0, 110);
    line(5, D.cl(2420), 2390, 90, 150, 30); line(5, 900, 2640, -130, 170, -30); line(5, 700, 2880, 110, 170, 30); line(5, 860, 3120, -40, 190, -30); line(4, 800, 3380, 120, 90); line(5, 1000, 3600, 300, 120);
    line(6, 1850, 3830, 230, -160, -30); line(5, 2230, 3380, -90, -170, -40); line(5, 2090, 3080, 170, -150, 30); ring(2210, 2760, 54, 8); line(5, 2300, 2520, -160, -120, -30); line(5, 2090, 2260, 120, -170, 40); line(5, 2280, 1940, -140, -160, -30); ring(2230, 1560, 54, 8); line(5, 2300, 1380, -140, -170, 30); line(5, 2110, 1060, 110, -180, -30); line(6, 2260, 760, -60, -300, 30);
    const jar = (x, y, hang) => ({ x, y, t: x * 0.1, broken: 0, hang }), on = (f, y, s) => { const x = f.call(D, y) - s * 34; let q = y - 130; while (q < y + 160 && !D.land.hit(x, q, 3)) q += 3; return [x, q]; };
    const jars = [jar(660, 520, 1), jar(1000, 860, 1), jar(860, 1220, 1), jar(650, 1470, 1), jar(960, 1560, 1), jar(720, 1760, 1), jar(850, 1880, 1), jar(690, 2060, 1), jar(980, 2470, 1), jar(690, 2740, 1), jar(900, 3010, 1), jar(2110, 3260, 1), jar(2300, 2900, 1), jar(2120, 2420, 1), jar(2290, 2100, 1), jar(2110, 1420, 1), jar(2280, 1160, 1)]; for (const [f, y, s] of [[D.wallL, 1330, -1], [D.wallR, 632, 1], [D.wallR, 1800, 1], [D.wallL, 2608, -1], [D.wallR, 2860, 1]]) { const [x, q] = on(f, y, s); jars.push(jar(x, q, 0)); }
    const jelly = []; for (let i = 0; i < 34; i++) { const y = 1560 + (i / 34) * 420, x = D.cl(y) + (hash(i, 4) % 100 / 100 - 0.5) * (D.hl(y) * 1.7 - 60); jelly.push({ x, y, x0: x, y0: y, vx: 0, vy: 0, s: 15 + hash(i, 6) % 9, c: ['#ff9fe0', '#9fe8ff', '#c8a8ff', '#ffd08a'][i % 4], t: i * 1.7 }); }
    const nk = D.nooks.map(([y, s], i) => ({ kind: 'idol', i, x: (s < 0 ? D.wallL(y) : D.wallR(y)) + s * 168, y: y + 26, got: false, vx: 0, vy: 0 })); nk.push({ kind: 'idol', i: 2, x: 330, y: 4200, got: false, vx: 0, vy: 0 });
    return {
      t: 0, phase: 'dock', pt: 0, part: 0,
      bell: { x: 900, y: 208, vx: 0, vy: 0, rot: 0, vr: 0, wheel: 0, lean: 0, dong: 0, face: 1 },
      pip: { x: 690, y: 232, vx: 0, vy: 0, rot: 0, face: 1, yo: 0, yc: 0, dash: 0, dc: 0, zap: 0, hold: null, bonk: 0, grab: 0, air: 1, blub: 0 },
      rope: Array.from({ length: 15 }, (_, i) => ({ x: 690 + i * 14, y: 230, px: 690 + i * 14, py: 230 })),
      coins, total: coins.length + jars.length * 3 + 30, got: 0, pop: 0, loose: [], jars, jelly, idols: nk, idolN: 0, bumps: 0,
      lid: { kind: 'lid', x: D.cl(1010), y: 1010, need: 3, n: 0, open: 0, vx: 0, vy: 0, a: 0, t: 0 },
      gate: { x: D.cl(2260), y: 2260, open: 0, jaw: 1, st: 'wait', t: 0, tries: 0, chew: 0 }, key: { kind: 'key', x: D.cl(2260), y: 2292, vx: 0, vy: 0, st: 'tongue', t: 0 },
      falls: [[1200, 0], [2560, 0], [3620, 1]].map(([y, up]) => ({ y, up, n: 0, t: 0 })), rocks: [],
      chest: { kind: 'chest', x: 1500, y: 4110, vx: 0, vy: 0, a: 0, need: 3, n: 0, free: false, open: 0, t: 0 },
      eel: { mode: 'sleep', x: 1352, y: 4132, a: 0.05, v: 0, t: 0, jaw: 0, mood: 'sleep', f: 1, trail: null, d: 0, side: 1, ly: 0, hits: 0, passes: 0, snore: 0 },
      crust: { y: 1990, n: 0, need: 6, cd: 0, t: 0, broken: 0 }, cut: false, baby: { st: 'in', t: 0, x: 0, y: 0 }, boatX: 742, cleared: false,
    };
  },
  // where the sleeping eel lies: a long way round, in and out of the walls, and then the head
  loops() {
    if (this._loops) return this._loops; const D = this, K = [[560, 2330], [1250, 2440], [1180, 2560], [420, 2660], [350, 2800], [1200, 2920], [1260, 3060], [420, 3150], [300, 3300], [900, 3400], [1500, 3440], [420, 3560], [120, 3800], [260, 4020], [560, 4170], [840, 4230], [1050, 4215], [1200, 4175], [1290, 4146], [1330, 4136]], out = []; void D;
    for (let i = 0; i < K.length - 1; i++) { const a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(K.length - 1, i + 2)], n = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 15)); for (let j = 0; j < n; j++) { const u = j / n, u2 = u * u, u3 = u2 * u; out.push([0, 1].map(e => 0.5 * (2 * b[e] + (c[e] - a[e]) * u + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * u2 + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * u3))); } }
    return (this._loops = this.rolls(out));
  },
  // which way up its body lies at every point: its back on top wherever it swims along, so it rolls over in the bends
  rolls(P) { let f = 1; return P.map((q, i) => { const a = P[Math.max(0, i - 6)], b = P[Math.min(P.length - 1, i + 6)], u = (b[0] - a[0]) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1); if (Math.abs(u) > 0.25) f = u < 0 ? -1 : 1; return [q[0], q[1], f]; }); },
  // what Pip could take hold of right now
  can(st) {
    const p = st.pip; if (p.hold || p.yo > 0 || p.zap > 0 || p.blub > 0) return null; const near = (o, x, y, r) => { const d = Math.hypot(p.x - x, p.y - y); return d < r ? [d, o] : null; }, q = [];
    if (!st.lid.open) q.push(near(st.lid, st.lid.x, st.lid.y - 58, 46)); if (st.key.st === 'tongue' && st.gate.jaw > 0.7) q.push(near(st.key, st.key.x, st.key.y, 40)); for (const o of st.idols) if (!o.got) q.push(near(o, o.x, o.y - 16, 44)); if (!st.chest.free) q.push(near(st.chest, st.chest.x, st.chest.y - 62, 46));
    return q.filter(Boolean).sort((a, b) => a[0] - b[0]).map(a => a[1])[0] || null;
  },
  // what to do next: bell and pip = where each should be, grab / yoink = the button
  plan(st) {
    const D = ROPD, b = st.bell, p = st.pip, h = p.hold; if (st.phase === 'home' || st.phase === 'dock' || st.phase === 'drop') return { why: 'wait' };
    if (st.phase === 'chase') {
      const e = st.eel, y = b.y - 170, out = { why: 'up', bell: b.y > 3620 ? [2150, 3640] : [D.cr(y), y], pip: [b.x, b.y + 110] }; if (b.y > 3700 && b.x < 1900) out.bell = [2140, 3690]; else if (b.y < 3640 && b.x < 1500) out.bell = [Math.max(b.x, 1000) + 90, b.y + 260]; // (back up the shaft they came down is no way out)
      if (e.mode === 'warn' || e.mode === 'lunge') { const dy = p.y - e.ly; out.why = 'eel'; out.ly = e.ly; out.pip = p.yc > 0.3 || e.hits > 3 ? [b.x, e.ly < b.y ? Math.max(b.y + 90, e.ly + 130) : e.ly - (Math.abs(b.y - e.ly) < 120 ? -140 : 130)] : [b.x, Math.max(b.y + 130, e.ly)]; out.yoink = e.mode === 'lunge' && Math.abs(e.x - p.x) < 210 && Math.abs(dy) < 150; } else if (st.cut && p.air < 0.75) { out.why = 'air'; out.pip = [b.x, b.y + 66]; } return out;
    }
    if (b.x > 1350 && b.y < 2400) return { why: 'down', bell: b.y > 470 ? [D.cr(b.y - 170), b.y - 170] : [880, 430], pip: null }; // (in the wrong shaft: up again and over)
    if (h && h.kind === 'idol') return { why: 'idol', bell: [b.x, b.y], pip: [b.x, b.y + 60], yoink: true };
    if (!st.lid.open && b.y > 640) return { why: h ? 'tug' : 'ring', bell: [st.lid.x, st.lid.y - 240], pip: [st.lid.x, st.lid.y - 58], grab: !h, yoink: !!h };
    if (b.y > 1900 && b.y < 2340 && st.key.st !== 'done') { const k = st.key; if (h === k) return { why: 'jaws', bell: [st.gate.x, 2030], pip: [b.x, b.y + 60], yoink: true }; return { why: 'key', bell: [st.gate.x, 2030], pip: [k.x, k.y], grab: k.st === 'tongue' && st.gate.jaw > 0.7 }; }
    if (b.y > 3440) { return { why: h ? 'hush' : 'chest', bell: [1500, 3860], pip: [st.chest.x, st.chest.y - 62], grab: !h, yoink: !!h }; }
    const y = b.y + 170, out = { why: 'down', bell: [D.cl(y), y], pip: null }; if (y > 3420) out.bell = [Math.min(1500, b.x + 220), 3700]; for (const o of st.idols) if (!o.got && Math.abs(o.y - b.y) < 210 && Math.abs(o.x - b.x) < 660 && o.i < 2) out.idol = o; return out;
  },
  coin(st, o, n = 1) { st.got += n; st.pop = 1; Sfx.play('coin', 1 + (st.got % 6) * 0.04); FX.glint(o.x, o.y, '#ffe27a', 9); },
  spill(st, x, y, n, up = 190) { for (let i = 0; i < n; i++) { const a = -1.57 + (Math.random() - 0.5) * 2.2, v = up * (0.6 + Math.random() * 0.7); st.loose.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: Math.random() * 6, life: 9 }); } },
  drop(st, n) { n = Math.min(n, st.got); st.got -= n; this.spill(st, st.pip.x, st.pip.y - 10, n, 220); },
  ouch(st, dx, dy, w) { const p = st.pip; if (p.bonk > 0) return; p.bonk = 1; st.bumps++; p.vx += dx * 330; p.vy += dy * 330; this.drop(st, 3); FX.hit(p.x, p.y, { k: 0.7, col: '#fff0c0' }); if (w) FX.word(w, p.x, p.y - 46, '#ffd0c0', 24); },

  step(st, dt) {
    const [P0, P1] = G.players, D = ROPD, b = st.bell, p = st.pip, L = D.land; st.t += dt; st.pt += dt; st.pop = Math.max(0, st.pop - dt * 3);
    const A = SEA.stick(P0), B = SEA.stick(P1), pa = SEA.pressed(P0), ba = SEA.pressed(P1); st.A = A; st.B = B; b.wheel += (b.vx * 0.02 + b.vy * 0.03) * dt * 3; b.lean += ((B[0] || 0) - b.lean) * Math.min(1, dt * 6); if (B[0]) b.face = Math.sign(B[0]); b.dong = Math.max(0, b.dong - dt * 1.4); b.vr += -b.rot * 26 * dt - b.vr * 2.2 * dt; b.rot += b.vr * dt;
    if (st.phase === 'dock' || st.phase === 'drop' || st.phase === 'home') { this.scene(st, dt, A, B); this.rope(st, dt); this.seat(st); return; }
    // ---------- the bell
    const up = st.phase === 'chase'; let ax = B[0] * 600, ay = B[1] * (B[1] > 0 ? 500 : 600); if (up) { ay = (B[1] < 0 ? -370 : B[1] > 0 ? -50 : -220) * (b.y > 3600 ? 0.25 : 1); if (b.y > 3600) ay += B[1] * 420; if (b.x < 1500 && b.y < 3640) ay = B[1] < 0 ? 260 : 420; if (st.eel.mode === 'wake') ay *= 0.2; if (st.eel.mode === 'knot' && st.eel.t < 1.9) { ay = 0; b.vy *= Math.exp(-dt * 4); } } const k = Math.exp(-dt * 2.7); b.vx = (b.vx + ax * dt) * k; b.vy = (b.vy + ay * dt) * k; b.x += b.vx * dt; b.y += b.vy * dt; b.vr -= ax * 0.0011 * dt * 6;
    if (b.x < 1500) for (const [y, d] of D.nooks) if (Math.abs(b.y - y) < 92) b.x = d < 0 ? Math.max(b.x, D.wallL(b.y) + 50) : Math.min(b.x, D.wallR(b.y) - 50); // (the side rooms are too small for the bell)
    { const q = L.push(b, 47); if (q) { const v = b.vx * q.nx + b.vy * q.ny; if (v < 0) { if (v < -120) { Sfx.play('dvDong', 0.7); FX.bubbles(b.x - q.nx * 44, b.y - q.ny * 44, 5); b.vr += q.nx * 1.6; } b.vx -= v * q.nx * 1.3; b.vy -= v * q.ny * 1.3; } } }
    { const q = st.crust; q.cd -= dt; q.t = Math.max(0, q.t - dt * 3); if (q.broken) q.broken += dt; else if (!up) { if (b.x > 1500) { if (b.y > q.y - 70 && b.y < q.y + 300) { b.y = q.y - 70; b.vy = Math.min(0, b.vy); } if (p.x > 1500 && p.y > q.y - 40 && p.y < q.y + 300) { p.y = q.y - 40; p.vy = Math.min(0, p.vy); } } } else if (b.y < q.y + 92) { const v = b.vy; b.y = q.y + 92; q.lean = B[1] < 0 ? (q.lean || 0) + dt : 0; if ((v < -96 || q.lean > 0.35) && q.cd <= 0) { this.crack(st, 1); b.vy = 190; q.lean = 0; } else b.vy = Math.max(0, v); } if (up && !q.broken && p.y < q.y + 50) { p.y = q.y + 50; p.vy = Math.max(0, p.vy); } }
    b.y = Math.max(b.y, up ? 296 : 372); if (!st.lid.open && b.x < 1500) b.y = Math.min(b.y, st.lid.y - 92); if (st.gate.open < 0.8 && b.x < 1500 && b.y < 2500) b.y = Math.min(b.y, st.gate.y - 168); b.y = Math.min(b.y, 4200);
    // ---------- Pip
    for (const q of ['yc', 'dc', 'grab']) if (p[q] > 0) p[q] -= dt; p.zap = Math.max(0, p.zap - dt); p.bonk = Math.max(0, p.bonk - dt * 1.3); const h = p.hold, heavy = h && h.kind === 'chest' && h.free, fixed = h && (h.kind === 'lid' || (h.kind === 'chest' && !h.free));
    if (A[0]) p.face = Math.sign(A[0]);
    if (pa && p.zap <= 0 && p.blub <= 0) {
      const g = this.can(st); if (g) { p.hold = g; p.grab = 0.2; Sfx.play('subGrab'); if (g.kind === 'key') { st.gate.st = 'close'; st.gate.t = 0; Sfx.play('dvJaw'); fxShake(0.12); } if (g.kind === 'idol') FX.glint(g.x, g.y - 16, '#ffe27a', 16); } else if (h && h.kind === 'idol') { p.hold = null; } else if (!fixed && p.dc <= 0 && p.yo <= 0) { p.dash = 0.24; p.dc = 0.62; p.dd = A[0] || A[1] ? A.slice() : [p.face, 0]; Sfx.play('subThrow'); FX.bubbles(p.x - p.dd[0] * 16, p.y - p.dd[1] * 16, 6); } else if (fixed) p.hold = null;
    }
    if (ba && p.yc <= 0) this.yoink(st);
    if (fixed && p.hold) { const hx = h.x, hy = h.y - (h.kind === 'lid' ? 58 : 62); p.x += (hx - p.x) * Math.min(1, dt * 20); p.y += (hy - p.y) * Math.min(1, dt * 20); p.vx = p.vy = 0; p.rot += (0 - p.rot) * Math.min(1, dt * 8); } else {
      const kk = Math.exp(-dt * (p.yo > 0 || p.dash > 0 ? 0.6 : 3.7)), w = p.zap > 0 || p.blub > 0 ? 0 : heavy ? 0.72 : 1; p.vx += A[0] * 1120 * w * dt; p.vy += A[1] * 1080 * w * dt + (heavy ? 60 : 14) * dt;
      if (p.dash > 0) { p.dash -= dt; p.vx = p.dd[0] * 560; p.vy = p.dd[1] * 560; if (p.dash <= 0) { p.vx *= 0.5; p.vy *= 0.5; } }
      if (p.yo > 0) { p.yo -= dt; const dx = b.x - p.x, dy = b.y + 64 - p.y, d = Math.hypot(dx, dy) || 1; if (d < 34) { p.yo = 0; p.vx *= 0.25; p.vy *= 0.25; if (h) this.arrive(st, h); } else { p.vx = dx / d * 840; p.vy = dy / d * 840; } p.rot += dt * 17 * p.face; if (Math.random() < dt * 70) FX.bubbles(p.x, p.y, 1); if (p.yo <= 0) { p.vx *= 0.4; p.vy *= 0.4; } } else { const lean = clamp(p.vx / 420, -0.7, 0.7) * (p.vy > 0 ? 1 : 0.7); p.rot = ((p.rot + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; p.rot += (lean + (p.vy > 90 ? p.face * 0.7 : 0) - p.rot) * Math.min(1, dt * 7); }
      p.vx *= kk; p.vy *= kk; p.x += p.vx * dt; p.y += p.vy * dt;
      const q = L.push(p, 17); if (q) { const v = p.vx * q.nx + p.vy * q.ny; if (v < 0) { p.vx -= v * q.nx * 1.2; p.vy -= v * q.ny * 1.2; if (v < -420) { Sfx.play('dvDong', 1.7); FX.dust(p.x - q.nx * 16, p.y - q.ny * 16, 5); if (p.dash > 0) p.dash = 0; } } }
      p.y = Math.max(p.y, 330); if (!st.lid.open && Math.abs(p.x - st.lid.x) < 170 && p.y > st.lid.y - 46 && p.y < st.lid.y + 90) p.y = st.lid.y - 46; this.gateWall(st);
      // the rope is only so long: the end of it pulls at both
      const dx = p.x - b.x, dy = p.y - b.y - 46, d = Math.hypot(dx, dy) || 1; if (d > D.L) { const e = d - D.L, ux = dx / d, uy = dy / d; p.x -= ux * e * 0.8; p.y -= uy * e * 0.8; b.x += ux * e * 0.12; b.y += uy * e * 0.06; const v = p.vx * ux + p.vy * uy; if (v > 0) { p.vx -= v * ux; p.vy -= v * uy; } st.tight = 1; } else st.tight = Math.max(0, (st.tight || 0) - dt * 4);
      if (h && !fixed && h.kind !== 'chest') { h.x += (p.x + p.face * (h.kind === 'idol' ? 9 : 15) - h.x) * Math.min(1, dt * 18); h.y += (p.y + (h.kind === 'idol' ? 48 : 6) - h.y) * Math.min(1, dt * 18); if (h.kind === 'idol' && Math.hypot(p.x - b.x, p.y - b.y - 60) < 40) this.arrive(st, h); }
      // Pip and the bell do not overlap
      const ex = p.x - b.x, ey = p.y - b.y + 4, ed = Math.hypot(ex, ey) || 1; if (ed < 62 && p.yo <= 0) { p.x += ex / ed * (62 - ed); p.y += ey / ed * (62 - ed); const x = p.x, y = p.y; if (L.push(p, 17)) { b.x += p.x - x; b.y += p.y - y; } } // (between the bell and the rock the bell gives way)
    }
    this.world(st, dt); this.jaws(st, dt); this.eel(st, dt); this.rope(st, dt); this.seat(st);
    // the parts
    const part = up ? 5 : b.y > 3440 ? 4 : b.y > 2360 ? 3 : b.y > 1060 ? 2 : 1; if (part > st.part) { st.part = part; if (part !== 5) HUD.chapter(['', 'The Blue Hole', 'The Sunken City', 'The Dark', 'The Hoard'][part]); if (part === 3) Sfx.play('dvSnore'); }
    const z = [1.12, 1.12, 1.14, 1.16, 1, 0.98][st.part || 1]; Cam.cfg.zoom += (z - Cam.cfg.zoom) * Math.min(1, dt * 1.4); Cam.cfg.y = up ? 0.58 : 0.44; Cam.lead = st.eel.mode === 'knot' && st.eel.t < 2.1 ? { x: st.eel.x, y: st.eel.y + 230 } : st.part === 4 ? { x: 1420, y: 4040 } : up && st.eel.mode === 'wake' ? { x: 1300, y: 4060 } : up && (st.eel.mode === 'knot' || st.eel.mode === 'follow') && b.y < 3500 ? { x: b.x, y: b.y + 210 } : null;
    if (up && b.y < 330) { st.phase = 'home'; st.pt = 0; b.vy = Math.min(b.vy, -120); DEEP.splash(b.x, D.sea, 3); Sfx.play('subSplash'); fxShake(0.25); hitStop(0.06); Cam.punch(0.06); Cam.lead = { x: 2330, y: 330 }; st.home = { bx: b.x, by: b.y, px: p.x, py: p.y }; }
  },
  yoink(st) {
    const p = st.pip, b = st.bell, h = p.hold; if (p.blub > 0) return; p.yc = 0.72; b.vr += (p.x - b.x) * 0.012; b.wheel += 2;
    if (h && (h.kind === 'lid' || (h.kind === 'chest' && !h.free))) {
      h.n++; h.t = 1; p.grab = 0.25; Sfx.play('dvTug', 0.8 + h.n * 0.15); FX.bubbles(h.x, h.y - 30, 14); FX.dust(h.x - 60, h.y - 20, 6); FX.dust(h.x + 60, h.y - 20, 6); fxShake(h.kind === 'lid' ? 0.16 : 0.07); Cam.kick(0, -6);
      if (h.kind === 'lid') { FX.word(h.n < 3 ? 'Yoink!' : 'POP!', h.x, h.y - 130, '#ffe9a0', 26 + h.n * 5); if (h.n >= 3) { h.open = 0.01; h.vy = -430; h.vx = 150; h.va = 3; p.hold = null; p.yo = 0.4; Sfx.play('subPop'); FX.hit(h.x, h.y, { k: 1.6, col: '#e8fff4', dir: -1.57 }); FX.bubbles(h.x, h.y, 40); fxShake(0.3); st.burst = { t: 0, x: h.x, y: h.y + 10 }; } } else {
        const e = st.eel; e.t = 0; if (h.n === 1) { FX.word('shhh...', h.x, h.y - 120, '#ffffff', 24); e.hic = 1; } else if (h.n === 2) { e.mood = 'peek'; FX.word('SHHHH!', h.x, h.y - 120, '#ffffff', 28); Sfx.play('subGroan'); } else { h.free = true; p.yo = 0.3; Sfx.play('subPop'); this.spill(st, h.x, h.y - 20, 10, 330); FX.hit(h.x, h.y, { k: 1.2, col: '#ffe27a', dir: -1.57 }); this.wake(st); } } return;
    }
    if (Math.hypot(b.x - p.x, b.y + 64 - p.y) < 46) { Sfx.play('subClaw', 0.7); return; } p.yo = 0.42; p.dash = 0; p.zap = 0; Sfx.play('dvYoink'); FX.word('Yoink!', p.x, p.y - 40, '#a8e8ff', 22); FX.bubbles(p.x, p.y, 12);
    if (h && h.kind === 'key') { p.hold = null; const g = st.gate, k = st.key; g.st = 'snap'; g.t = 0; k.st = 'fly'; k.t = 0; k.sx = k.x; k.sy = k.y; }
  },
  crack(st, k) { const q = st.crust, b = st.bell; if (q.broken) return; q.n += k; q.cd = 0.4; q.t = 1; b.vr += (Math.random() - 0.5) * 3; b.dong = Math.max(b.dong, 0.5); Sfx.play('dvDong', 0.9 + q.n * 0.06); Sfx.play('subClaw', 0.6); FX.shards(b.x, q.y + 36, 12, ['#ff8fc0', '#c890c0', '#ffb35c', '#8a5a8c'], 300); fxShake(0.18); if (q.n < q.need) return; q.broken = 0.01; Sfx.play('subSmash'); Sfx.play('subPop'); FX.hit(b.x, q.y, { k: 2, col: '#ffd0e8', dir: -1.57 }); FX.shards(b.x, q.y, 40, ['#ff8fc0', '#c890c0', '#ffb35c', '#8a5a8c', '#7fe8ff'], 520); FX.word('CRASH!', b.x, q.y - 30, '#ffe9a0', 48); this.spill(st, b.x, q.y, 6, 300); b.vy = -300; fxShake(0.4); hitStop(0.08); Cam.punch(0.06); },
  arrive(st, h) { const p = st.pip, b = st.bell; if (h.kind !== 'idol') return; h.got = true; p.hold = null; st.idolN++; this.coin(st, h, 10); Sfx.play('dvIdol'); FX.ring(b.x, b.y, 80, '#ffe27a', 5); FX.word('Golden idol!', b.x, b.y - 90, '#ffe27a', 26); b.vr += 1.5; },
  gateWall(st) { const g = st.gate, p = st.pip; if (g.open > 0.8 || p.x > 1500) return; const dx = p.x - g.x; if (p.y > g.y - 118 && p.y < g.y + 130) { const mouth = Math.abs(dx) < 34 && p.y > g.y - 20 && (st.key.st === 'tongue' || g.st === 'close' || g.st === 'snap'); if (p.y > g.y - 118 && !mouth && !(Math.abs(dx) < 46 && p.y < g.y + 40 && st.key.st === 'tongue')) { if (p.y < g.y - 60 || st.key.st !== 'tongue') p.y = g.y - 118; else p.x = g.x + clamp(dx, -44, 44); } p.y = Math.min(p.y, g.y + 34); } },
  jaws(st, dt) {
    const g = st.gate, k = st.key, p = st.pip; g.t += dt; g.chew = Math.max(0, g.chew - dt);
    if (g.st === 'close') { const T0 = [1.7, 2.6, 3.8][Math.min(2, g.tries)], u = g.t / T0; g.jaw = 1 - 0.72 * u; if (Math.floor(u * 6) !== Math.floor((g.t - dt) / T0 * 6)) { Sfx.play('dvJaw', 1 + u); fxShake(0.05); } if (u >= 1) { g.st = 'chomp'; g.t = 0; g.jaw = 0; g.tries++; p.blub = 1.3; p.hold = null; Sfx.play('subClam'); Sfx.play('dvDong', 0.6); FX.word('CHOMP!', g.x, g.y - 70, '#ffd0c0', 36); fxShake(0.3); hitStop(0.06); } }
    else if (g.st === 'chomp') { p.x = g.x; p.y = g.y + 22; p.vx = p.vy = 0; g.chew = 1; g.jaw = 0.12 + 0.1 * Math.sin(g.t * 16); k.x = g.x; k.y = g.y + 32; if (g.t > 1.1) { g.st = 'wait'; g.jaw = 1; p.blub = 0; p.vy = -520; p.vx = 120; p.y = g.y - 122; this.drop(st, 3); st.bumps++; Sfx.play('dvPtoo'); FX.word('PTOO!', g.x + 60, g.y - 130, '#ffffff', 32); FX.bubbles(g.x, g.y - 60, 24); } }
    else if (g.st === 'snap') { g.jaw += (0 - g.jaw) * Math.min(1, dt * 26); if (!g.snd && g.t > 0.1) { g.snd = true; Sfx.play('subClam'); FX.word('SNAP!', g.x, g.y - 60, '#ffe9a0', 38); fxShake(0.22); FX.dust(g.x, g.y + 40, 10); } if (k.st === 'fly') { k.t += dt; const u = Math.min(1, k.t / 0.9), e = u * u * (3 - 2 * u); k.x = k.sx + (g.x - k.sx) * e + Math.sin(u * 3.14) * 90; k.y = k.sy + (g.y - 74 - k.sy) * e - Math.sin(u * 3.14) * 130; k.a = u * 12.6; if (u >= 1) { k.st = 'done'; k.t = 0; Sfx.play('subClip'); Sfx.play('dvIdol'); FX.flash(g.x, g.y - 74, 60, '#ffe27a'); g.st = 'open'; g.t = 0; } } }
    else if (g.st === 'open') { g.open = clamp((g.t - 0.35) / 1.1, 0, 1); if (!g.snd2 && g.t > 0.35) { g.snd2 = true; Sfx.play('subGroan'); Sfx.play('subSmash'); fxShake(0.3); for (let i = 0; i < 6; i++) FX.smoke(g.x + (i - 2.5) * 40, g.y + 90, 4, 'rgba(200,220,215,0.5)', 12); } }
    else if (k.st === 'tongue') { k.x = g.x; k.y = g.y + 30; g.jaw += (1 - g.jaw) * Math.min(1, dt * 4); }
  },
  world(st, dt) {
    const b = st.bell, p = st.pip, D = ROPD, L = D.land, fast = p.yo > 0 || p.dash > 0, S = ROPD.sea;
    const take = o => { const d = Math.hypot(o.x - p.x, o.y - p.y), e = Math.hypot(o.x - b.x, o.y - b.y); if (d < 34 || e < 62) return true; const [q, w, r] = d < e - 30 ? [p, d, 92] : [b, e, 116]; if (w < r) { o.x += (q.x - o.x) / w * 300 * dt; o.y += (q.y - o.y) / w * 300 * dt; } return false; };
    for (const o of st.coins) if (!o.got && Math.abs(o.y - b.y) < 460 && take(o)) { o.got = true; this.coin(st, o); }
    for (const o of st.loose) { o.life -= dt; o.t += dt * 2; o.vx *= Math.exp(-dt * 1.6); o.vy = o.vy * Math.exp(-dt * 1.6) + 60 * dt; o.x += o.vx * dt; o.y += o.vy * dt; L.push(o, 9); if (o.life < 8.5 && take(o)) { o.life = 0; this.coin(st, o); } } st.loose = st.loose.filter(o => o.life > 0);
    for (const j of st.jars) { if (j.broken) { j.broken += dt; continue; } const jy = j.hang ? j.y + Math.sin(st.t * 1.1 + j.t) * 6 - 26 : j.y - 26; if ((fast && Math.hypot(p.x - j.x, p.y - jy) < 44) || Math.hypot(b.x - j.x, b.y - jy) < 64) { j.broken = 0.01; Sfx.play('dvJar'); FX.shards(j.x, jy, 14, ['#c96a42', '#e89a62', '#7a3040', '#ffe2a0'], 300); FX.hit(j.x, jy, { k: 0.5, col: '#ffe2b0' }); this.spill(st, j.x, jy, 3, 150); hitStop(0.02); } }
    // an idol let go of sinks to the next ledge; once nobody sees it any more it is back in its nook
    for (const o of st.idols) { if (!o.home) o.home = [o.x, o.y]; if (o.got || p.hold === o || (o.x === o.home[0] && o.y === o.home[1])) continue; if (!Cam.see(o.x, o.y - 20, 80)) { [o.x, o.y] = o.home; o.vy = 0; continue; } o.vy = Math.min(150, o.vy + 220 * dt); const q = { x: o.x, y: o.y - 15 + o.vy * dt, vx: 0, vy: o.vy }; L.push(q, 15); if (q.y < o.y - 15 + o.vy * dt - 0.01) o.vy = 0; o.x = q.x; o.y = q.y + 15; }
    // the lid tumbles off, and a cloud of fish comes out from under it
    const l = st.lid; l.t = Math.max(0, l.t - dt * 3); if (l.open) { l.open += dt; l.vy += 190 * dt; l.vx *= Math.exp(-dt * 0.5); l.x += l.vx * dt; l.y += l.vy * dt; l.a += (l.va || 0) * dt; l.va *= Math.exp(-dt * 0.5); } if (st.burst) st.burst.t += dt;
    // jellyfish: the bell ploughs through them, Pip had better not
    for (const j of st.jelly) { if (Math.abs(j.y - b.y) > 520) continue; j.vx += (j.x0 + Math.sin(st.t * 0.5 + j.t) * 26 - j.x) * 0.5 * dt; j.vy += (j.y0 + Math.sin(st.t * 0.7 + j.t * 2) * 22 - j.y) * 0.5 * dt; j.vx *= Math.exp(-dt * 1.3); j.vy *= Math.exp(-dt * 1.3); let dx = j.x - b.x, dy = j.y - b.y - 10, d = Math.hypot(dx, dy) || 1; if (d < 112) { const q = (112 - d) * 9; j.vx += dx / d * q * dt * 6; j.vy += dy / d * q * dt * 3; j.lit = 1; } j.lit = Math.max(0, (j.lit || 0) - dt); j.x += j.vx * dt; j.y += j.vy * dt; { const o = { x: j.x, y: j.y }; if (L.push(o, j.s)) { j.x = o.x; j.y = o.y; } } dx = p.x - j.x; dy = p.y - j.y - 8; d = Math.hypot(dx, dy) || 1; if (d < j.s + 17) { if (fast) { j.vx -= dx / d * 420; j.vy -= dy / d * 420; Sfx.play('subYelp'); } else if (p.zap <= 0 && p.bonk <= 0) { p.zap = 0.75; Sfx.play('dvZap'); this.ouch(st, dx / d, dy / d, 'Bzzzt!'); j.vx -= dx / d * 200; } } }
    // the ceiling comes down: once in the city, once in the dark, once when the hoard shakes
    for (const f of st.falls) { const up = st.phase === 'chase', on = f.up ? up && b.x > 1700 && b.y < 3560 : !up && b.y > f.y; if (!on || f.n >= (f.up ? 6 : 8)) continue; if (!f.n && f.t === 0) { Sfx.play('subGroan'); fxShake(0.3); FX.word('Look out!', b.x, b.y - 120, '#ffe9a0', 28); } f.t += dt; if (f.t > 0.9 + f.n * 0.62) { f.n++; const x = f.n & 1 ? p.x + p.vx * 0.3 : b.x + (hash(f.n, f.y) % 300 - 150); st.rocks.push({ x, y: Math.min(b.y, p.y) - 330, vy: 60, vx: 0, a: f.n, r: 20 + f.n % 3 * 5, i: f.n % 4, t: 0 }); } }
    for (const r of st.rocks) { r.t += dt; r.vy = Math.min(330, r.vy + 300 * dt); r.x += r.vx * dt; r.y += r.vy * dt; r.a += dt * (1.6 + r.vx * 0.01); if (Math.random() < dt * 14) FX.bubbles(r.x, r.y - r.r, 1); const d = Math.hypot(r.x - b.x, (r.y - b.y) * 0.9), e = Math.hypot(r.x - p.x, r.y - p.y); if (!r.hit && d < r.r + 50 && r.y < b.y + 20) { r.dead = true; Sfx.play('dvDong'); b.dong = 1; b.vr += (r.x - b.x) * 0.05; b.vy += 60; FX.shards(r.x, r.y + r.r * 0.5, 12, ['#cfdad8', '#8aa3b0', '#4a6478'], 280); FX.ring(b.x, b.y - 50, 60, '#fff0c0', 5); FX.word('DONG!', b.x + 60, b.y - 80, '#ffe9a0', 24); fxShake(0.12); if (r.i === 1) this.spill(st, r.x, r.y, 2, 160); } else if (!r.hit && e < r.r + 17) { r.hit = true; if (fast) { r.dead = true; Sfx.play('subSmash'); FX.shards(r.x, r.y, 14, ['#cfdad8', '#8aa3b0', '#4a6478'], 320); this.spill(st, r.x, r.y, 2, 160); } else { Sfx.play('subBonk'); this.ouch(st, Math.sign(p.x - r.x) * 0.8, 0.5, 'Ow!'); r.vx = Math.sign(r.x - p.x) * 90; r.vy = -40; } } if (r.t > 0.6 && L.hit(r.x, r.y, r.r * 0.6)) { r.dead = true; FX.dust(r.x, r.y, 8); Sfx.play('subClaw', 0.5); } } st.rocks = st.rocks.filter(r => !r.dead && r.y < b.y + 700);
    // the chest hangs from Pip
    const c = st.chest; c.t = Math.max(0, c.t - dt * 3); if (c.free && st.phase === 'chase') { const hx = p.x, hy = p.y + 26; c.vy += 420 * dt; c.x += c.vx * dt; c.y += c.vy * dt; const dx = c.x - hx, dy = c.y - 34 - hy, d = Math.hypot(dx, dy) || 1, l2 = 26; if (d > l2) { c.x -= dx / d * (d - l2); c.y -= dy / d * (d - l2); const v = c.vx * dx / d + c.vy * dy / d; if (v > 0) { c.vx -= v * dx / d; c.vy -= v * dy / d; } } c.vx *= Math.exp(-dt * 1.5); c.vy *= Math.exp(-dt * 1.5); c.a += (clamp((hx - c.x) * 0.02, -0.7, 0.7) - c.a) * Math.min(1, dt * 8); }
    // air, once the hose is gone
    if (st.cut && st.phase === 'chase') { const d = Math.hypot(p.x - b.x, p.y - b.y - 50); if (d < 74) { if (p.air < 0.9 && !p.sip) { p.sip = 1; Sfx.play('dvGulp'); } p.air = Math.min(1, p.air + dt * 1.5); } else { p.sip = 0; const was = p.air; p.air = Math.max(0, p.air - dt / 11); if (p.air < 0.3 && Math.floor(p.air * 24) !== Math.floor(was * 24)) Sfx.play('tick'); if (Math.random() < dt * 7) FX.bubbles(p.x, p.y - 22, 1); } if (p.air <= 0 && p.blub <= 0) { p.blub = 1.4; st.bumps++; Sfx.play('dvPtoo'); FX.word('Blub!', p.x, p.y - 50, '#d0f4ff', 28); this.drop(st, 3); } if (p.blub > 0) { p.blub -= dt; p.x += (b.x - p.x) * Math.min(1, dt * 4); p.y += (b.y + 66 - p.y) * Math.min(1, dt * 4); p.vx = p.vy = 0; p.air = Math.min(1, p.air + dt * 0.8); } } void S;
  },
  wake(st) { const e = st.eel; st.phase = 'chase'; st.pt = 0; e.mode = 'wake'; e.t = 0; e.mood = 'mad'; e.trail = this.loops().map(q => q.slice()); Sfx.play('subRoar'); fxShake(0.45); hitStop(0.05); Cam.punch(0.07); FX.word('GRAAAH!', e.x + 40, e.y - 90, '#ffd0a0', 44); },
  // Old Noodle: the head goes where it likes, the body follows exactly, through walls and all
  eel(st, dt) {
    const e = st.eel, b = st.bell, p = st.pip, D = ROPD; e.t += dt; if (e.mode === 'sleep') { e.snore += dt; if (e.hic > 0) e.hic -= dt * 1.4; if (e.mood === 'peek' && e.t > 1.6) e.mood = 'sleep'; if (Math.floor(e.snore / 2.6) !== Math.floor((e.snore - dt) / 2.6) && b.y > 3300) Sfx.play('dvSnore'); return; }
    const go = (tx, ty, v, turn) => { const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy) || 1; let da = Math.atan2(dy, dx) - e.a; da = ((da + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; e.a += clamp(da, -turn * dt, turn * dt); e.v += (v * (d < 60 ? d / 60 : 1) - e.v) * Math.min(1, dt * 5); e.x += Math.cos(e.a) * e.v * dt; e.y += Math.sin(e.a) * e.v * dt; return d; };
    if (b.y < 1040 && (e.mode === 'follow' || e.mode === 'hide' || (e.mode === 'dizzy' && e.t > 0.8))) { e.mode = 'last'; e.t = 0; Sfx.play('subRoar'); }
    if (e.mode === 'wake') { e.jaw += (1 - e.jaw) * Math.min(1, dt * 7); e.y += (4060 - e.y) * dt * 1.5; e.a += (-0.35 - e.a) * dt * 3; e.v = 0; if (e.t > 1.3) { e.mode = 'follow'; e.t = 0; } }
    else if (e.mode === 'follow') { // on their heels
      e.mood = 'mad'; e.jaw += (0.45 + 0.35 * Math.sin(st.t * 7) - e.jaw) * Math.min(1, dt * 8); const low = b.y > 3520, tx = low ? b.x - 340 : b.x + Math.sin(st.t * 1.7) * 90, ty = low ? b.y + 110 : b.y + 330, far = Math.hypot(tx - e.x, ty - e.y); go(tx, ty, clamp(120 + far * 1.5, 120, 520), 3.4);
      if (!low && b.y < 3420 && e.t > (e.passes ? 1.5 : 0.5)) { e.mode = 'hide'; e.t = 0; e.side = Math.random() < 0.5 ? -1 : 1; }
      if (Math.hypot(p.x - e.x - Math.cos(e.a) * 40, p.y - e.y - Math.sin(e.a) * 40) < 62) this.meet(st, e);
    } else if (e.mode === 'hide') { // into the wall, and up inside it
      const y = Math.min(e.y, b.y + 200), x = e.side < 0 ? D.wallA(y) - 170 : D.wallB(y) + 170; const d = go(x, e.t < 0.5 ? y : b.y - 10, 640, 5.5); if ((e.t > 0.9 && d < 120) || e.t > 2) { e.mode = 'warn'; e.t = 0; e.ly = clamp(p.y - 40, b.y - 120, b.y + 210); Sfx.play('subEel'); e.x = Math.min(Math.max(e.x, D.W * 0), 4000); }
    } else if (e.mode === 'warn') { // a rattle in the wall, two eyes
      if (e.t < 0.4) e.ly += (clamp(p.y - 10, b.y - 130, b.y + 220) - e.ly) * Math.min(1, dt * 4); e.wx = e.side < 0 ? D.wallA(e.ly) : D.wallB(e.ly); const tx = e.wx + e.side * 120; e.x += (tx - e.x) * Math.min(1, dt * 9); e.y += (e.ly - e.y) * Math.min(1, dt * 9); e.a = e.side < 0 ? 0 : Math.PI; e.v = 0; if (Math.random() < dt * 16) FX.bubbles(e.wx - e.side * 24, e.ly + (Math.random() - 0.5) * 90, 1); if (e.t > 0.95) { e.mode = 'lunge'; e.t = 0; e.v = 700; e.bit = false; Sfx.play('subRoar'); Sfx.play('whoosh'); FX.shards(e.wx, e.ly, 16, ['#c890c0', '#8a5a8c', '#ffc0f0'], 340); fxShake(0.2); }
    } else if (e.mode === 'lunge') {
      e.jaw += (1 - e.jaw) * Math.min(1, dt * 14); e.v = Math.min(860, e.v + 900 * dt); e.x += -e.side * e.v * dt; e.y += Math.sin(e.t * 9) * 26 * dt; const hx = e.x - e.side * 46;
      if (!e.bit && Math.hypot(hx - b.x, e.y - b.y) < 78) { e.bit = true; Sfx.play('dvDong', 0.8); b.dong = 1; b.vr += e.side * -5; b.vx -= e.side * 200; FX.word('DONNNG!', b.x, b.y - 90, '#ffe9a0', 40); this.dizzy(st, 1); } else if (!e.bit && Math.hypot(hx - p.x, e.y - p.y) < 62) this.meet(st, e); else if (!e.bit && st.chest.free && Math.hypot(hx - st.chest.x, e.y - st.chest.y + 30) < 60 && p.yo > 0) this.meet(st, e);
      const out = e.side < 0 ? D.wallB(e.y) + 130 : D.wallA(e.y) - 130; if (e.mode === 'lunge' && !e.bit && p.yo > 0 && Math.hypot(hx - p.x, e.y - p.y) < 130) this.meet(st, e); if (e.mode === 'lunge' && (out - e.x) * -e.side < 0) { e.passes++; e.side = -e.side; if (!st.cut && b.y < 2500) { st.cut = true; p.air = 1; Sfx.play('subSnap'); FX.word('SNIP! The air hose!', b.x, b.y - 120, '#d0f4ff', 32); FX.bubbles((b.x + p.x) / 2, (b.y + p.y) / 2, 40); } if (e.passes % 3 === 1 && b.y > 900) { e.mode = 'hide'; e.t = 0.5; } else { e.mode = 'follow'; e.t = -0.4; } }
    } else if (e.mode === 'dizzy') { e.mood = 'dizzy'; e.jaw += (0.6 - e.jaw) * dt * 6; e.v *= Math.exp(-dt * 2); e.y += 70 * dt; e.a += Math.sin(e.t * 9) * dt * 1.4; if (e.t > 1.7) { e.mode = 'follow'; e.t = -0.6; } }
    else if (e.mode === 'last') { // right behind them now... and out of eel
      e.mood = 'mad'; e.jaw += (1 - e.jaw) * dt * 5; const d = go(b.x, b.y + 150, clamp(260 + e.t * 260, 260, 680), 4); if (d < 80 || e.t > 2.2) { e.mode = 'knot'; e.t = 0; Sfx.play('dvTwang'); FX.word('BOINGGG!', e.x, e.y - 110, '#ffe9a0', 46); fxShake(0.4); hitStop(0.09); e.ky = e.y; e.kx = e.x; } }
    else if (e.mode === 'knot') { const u = Math.min(1, e.t / 0.35), s = Math.exp(-e.t * 3) * Math.cos(e.t * 22) * 40; e.y = e.ky + 60 * u + s; e.x = e.kx; e.a = -1.57 + Math.sin(e.t * 9) * 0.2 * Math.exp(-e.t); e.jaw += (0.1 - e.jaw) * dt * 6; e.mood = e.t < 0.9 ? 'dizzy' : 'sad'; if (e.t > 1.1 && !e.wh) { e.wh = true; Sfx.play('subWhimper'); } return; }
    // the body remembers every bend
    const up = Math.cos(e.a); if (Math.abs(up) > 0.2) e.f = up < 0 ? -1 : 1; if (e.trail) { const l = e.trail[e.trail.length - 1], d = Math.hypot(e.x - l[0], e.y - l[1]); if (d > 15) { const n = Math.floor(d / 15); for (let i = 1; i <= n; i++) e.trail.push([l[0] + (e.x - l[0]) * i / n, l[1] + (e.y - l[1]) * i / n, e.f]); while (e.trail.length > 620) { e.trail.shift(); e.cut = (e.cut || 0) + 1; } } const q = e.trail; for (let i = Math.max(1, q.length - 70); i < q.length - 3; i++) { const a = q[i - 1], c = q[i + 1], k = 0.16; q[i][0] += ((a[0] + c[0]) / 2 - q[i][0]) * k; q[i][1] += ((a[1] + c[1]) / 2 - q[i][1]) * k; } }
  },
  meet(st, e) { const p = st.pip; if (e.bit && e.mode === 'lunge') return; if (p.yo > 0 || p.dash > 0) { e.bit = true; FX.word('BONK!', e.x, e.y - 70, '#ffe9a0', 44); Sfx.play('subBonk'); this.dizzy(st, 1.5); } else if (p.bonk <= 0) { e.bit = true; Sfx.play('subClam'); this.ouch(st, Math.cos(e.a), e.mode === 'lunge' ? 0.3 : -0.8, 'Chomp!'); } },
  dizzy(st, k) { const e = st.eel; e.mode = 'dizzy'; e.t = 0; e.hits++; if (st.bell.y < st.crust.y + 260) this.crack(st, 2); e.v = 160; Sfx.play('subYeow'); FX.hit(e.x, e.y, { k: 1.4 * k, col: '#ffe0a0' }); FX.sparks(e.x, e.y, 16, '#ffe27a'); this.spill(st, e.x, e.y, 4, 240); fxShake(0.3); hitStop(0.07); Cam.punch(0.05); },
  // the hose: a chain of points between the bell's floor and the helmet
  rope(st, dt) {
    const R = st.rope, b = st.bell, p = st.pip, n = R.length, a = [b.x + Math.sin(-b.rot) * 46, b.y + 50], z = [p.x + Math.sin(p.rot) * 24, p.y - Math.cos(p.rot) * 24], len = Math.max(30, Math.min(this.L, p.yo > 0 ? 0 : Math.max(Math.hypot(a[0] - z[0], a[1] - z[1]) * 1.02, 110))), seg = len / (n - 1), air = st.phase === 'dock'; for (const q of R) { const vx = (q.x - q.px) * 0.95, vy = (q.y - q.py) * 0.95; q.px = q.x; q.py = q.y; q.x += vx; q.y += vy + (air ? 900 : 60) * dt * dt; }
    for (let k = 0; k < 8; k++) { R[0].x = a[0]; R[0].y = a[1]; R[n - 1].x = z[0]; R[n - 1].y = z[1]; for (let i = 1; i < n; i++) { const u = R[i - 1], v = R[i], dx = v.x - u.x, dy = v.y - u.y, d = Math.hypot(dx, dy) || 1, e = (d - seg) / d * 0.5; u.x += dx * e; u.y += dy * e; v.x -= dx * e; v.y -= dy * e; } }
  },
  // the start and the end: the players only wriggle
  scene(st, dt, A, B) {
    const b = st.bell, p = st.pip, D = ROPD, t = st.pt; if (st.phase === 'dock') {
      const sw = Math.sin(t * 2.2) * 0.06 + (B[0] || 0) * 0.05 * Math.sin(t * 6); b.rot = sw; b.x = 900 - Math.sin(sw) * 80; b.y = 206; p.x = 690 + Math.sin(t * 7) * (A[0] ? 3 : 0); p.y = 238 - Math.abs(Math.sin(t * (A[0] || A[1] ? 9 : 3))) * 5; p.face = 1; if (Math.floor(t * 2.2) !== Math.floor((t - dt) * 2.2)) Sfx.play('subCreak'); if (t > 1.7) { st.phase = 'drop'; st.pt = 0; b.vy = 0; Sfx.play('subSnap'); Sfx.play('dvWhee'); FX.sparks(778, 250, 18, '#ffe0a0'); fxShake(0.14); FX.word('Uh-oh!', 700, 150, '#ffffff', 30); }
    } else if (st.phase === 'drop') { b.vy += 1300 * dt; if (b.y > D.sea) b.vy *= Math.exp(-dt * 6); const was = b.y; b.y += b.vy * dt; if (was < D.sea && b.y >= D.sea) { DEEP.splash(b.x, D.sea, 3.2); Sfx.play('subSplash'); fxShake(0.2); }
      if (t > 0.42) { if (!st.yank) { st.yank = true; p.vx = 330; p.vy = -330; Sfx.play('dvYoink'); FX.word('YOINK!', p.x + 20, p.y - 50, '#ffe9a0', 34); } p.vy += (p.y > D.sea ? -300 : 900) * dt; if (p.y > D.sea) { p.vx *= Math.exp(-dt * 3); p.vy *= Math.exp(-dt * 2.4); if (!st.wet) { st.wet = true; DEEP.splash(p.x, D.sea, 2.2); Sfx.play('subSplash', 1.4); FX.bubbles(p.x, p.y, 20); } } p.x += p.vx * dt; p.y += p.vy * dt; p.rot += dt * (st.wet ? 3 : 11); } else p.x += dt * 20;
      if (b.y > 420) { b.y = 420; b.vy = 0; } if (t > 1.75) { st.phase = 'go'; st.pt = 0; b.vy = 40; p.rot = 0; } }
    else { // home: out of the water, onto the deck, and the lid comes off
      const h = st.home, bx = 2210, X = bx - 158, c = st.chest, e = st.eel, bb = st.baby, ez = u => u * u * (3 - 2 * u); st.boatX = X; const u = clamp(t / 0.9, 0, 1), v = clamp((t - 0.25) / 0.85, 0, 1); b.x = h.bx + (bx - h.bx) * ez(u); b.y = h.by + (176 - h.by) * ez(u); b.vx = b.vy = 0; p.hold = null; p.air = 1; p.blub = 0; const px = X - 16, py = D.sea - 64; p.x = h.px + (px - h.px) * v; p.y = h.py + (py - h.py) * v - Math.sin(v * 3.14) * 150 * (v < 1 ? 1 : 0); p.rot = v < 1 ? v * 6.28 : 0; p.face = 1; p.vx = p.vy = 0; const cx = X + 48, cy = D.sea - 38; if (!c.land) { c.x = h.px + (cx - h.px) * v; c.y = h.py + 40 + (cy - h.py - 40) * v - Math.sin(v * 3.14) * 170; c.a = v * 6.28; if (v >= 1) { c.land = true; c.a = 0; c.x = cx; c.y = cy; Sfx.play('subSmash'); fxShake(0.2); FX.dust(cx, cy, 10); } }
      if (t > 1.7 && !c.open) { c.open = 1; Sfx.play('subPop'); Sfx.play('subBig'); FX.flash(cx, cy - 40, 60, '#fff0c4'); this.spill(st, cx, cy - 40, 12, 420); st.gotAll = true; for (let i = 0; i < 3; i++) confetti(cx + (i - 1) * 60, 140); bb.st = 'up'; bb.t = 0; } bb.t += dt; if (bb.st === 'up') { bb.x = cx; bb.y = cy - 48 - Math.min(1, bb.t * 3) * 26 - Math.abs(Math.sin(bb.t * 6)) * 5; if (bb.t > 0.35 && !bb.pp) { bb.pp = 1; Sfx.play('dvPeep'); FX.word('peep!', cx + 30, cy - 112, '#ffffff', 26); } }
      // mother is here, bow and all
      e.x = 2462; if (t < 1.9) e.y = 1150; else e.y += (236 - e.y) * Math.min(1, dt * 4.4); e.a = Math.PI + 0.1; e.jaw = t > 3.1 ? 0.35 : 0.05; e.mood = t < 3 ? 'sad' : 'glad'; e.mode = 'mum'; if (e.y < D.sea + 40 && !st.sp) { st.sp = 1; DEEP.splash(e.x, D.sea, 3.4); Sfx.play('subSplash', 0.8); } if (t > 3 && bb.st === 'up') { bb.st = 'hop'; bb.t = 0; bb.sx = bb.x; bb.sy = bb.y; Sfx.play('dvPeep'); } if (bb.st === 'hop') { const q = Math.min(1, bb.t / 0.6); bb.x = bb.sx + (e.x - 30 - bb.sx) * q; bb.y = bb.sy + (e.y - 44 - bb.sy) * q - Math.sin(q * 3.14) * 90; if (q >= 1) { bb.st = 'mum'; Sfx.play('subLove'); FX.ring(bb.x, bb.y, 60, '#ff9ab0', 5); } } else if (bb.st === 'mum') { bb.x = e.x - 30; bb.y = e.y - 44 - Math.abs(Math.sin(bb.t * 7)) * 8; }
      if (t > 3.6 && !st.cleared) { st.cleared = true; for (const o of st.loose) st.got++; st.loose = []; for (let i = 0; i < 4; i++) confetti(2050 + i * 130, 130); levelClear(); }
      for (const o of st.loose) { o.t += dt * 2; o.vy += 700 * dt; o.x += o.vx * dt; o.y += o.vy * dt; if (o.y > D.sea - 44 && o.x > X - 130 && o.x < X + 140) { o.y = D.sea - 44; o.vy *= -0.4; o.vx *= 0.8; } } st.loose = st.loose.filter(o => { if (o.y > D.sea + 30) { st.got++; return false; } return true; });
    }
  },
  seat(st) { const p = st.pip, b = st.bell; [[p.x, p.y], [b.x, b.y]].forEach(([x, y], k) => { const q = G.players[k]; q.x = x - PW / 2; q.y = y - PH / 2; q.vx = 0; q.vy = 0; q.grounded = true; }); },
});

MODES.diverope = {
  medals: { bronze: 'Bring up the chest', goals: [{ key: 'time', gold: 170, silver: 280 }, { key: 'coins', gold: 0.7, silver: 0.35, more: true, pct: true, word: 'the gold' }] },
  medalValues() { const st = G.mst; return { coins: Math.min(1, st.got / st.total) }; },
  setup(st) { Object.assign(st, ROPD.fresh()); ROPD.seat(st); },
  step(dt) { ROPD.step(G.mst, dt); },
  stats() { const st = G.mst; return `${Math.min(st.got, st.total)} of ${st.total} gold, ${st.idolN} of 3 idols`; },
  backdrop() { ROPDraw.backdrop(G.mst); return true; },
  back() { ROPDraw.back(G.mst); },
  draw() { SEA.veil(true); ROPDraw.draw(G.mst); },
  drawTop() { SEA.veil(false); ROPDraw.top(G.mst); },
  hud() { ROPDraw.hud(G.mst); },
};
