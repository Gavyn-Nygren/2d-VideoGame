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
  return Crag.make({
    key: 'divehole', wob: 5, zoom: 1.1, seed: 12, rocks: [out, isle],
    pal(x, y) {
      const m = tMix, r = x > 1500, d = clamp((y - 700) / 700, 0, 1), k = clamp((y - 2300) / 500, 0, 1), h = clamp((y - 3350) / 400, 0, 1);
      const col = r ? m(m('#b98a86', '#8a5a8c', d), '#5a4478', k * 0.8) : m(m('#a8958c', '#6f8f98', d), '#3f5a78', k), sand = y < 330;
      return { col: m(col, '#7a5a4c', h), deep: m(m(r ? '#5c3560' : '#3f5468', r ? '#54307a' : '#2c4a68', d), '#3a2838', h), stone: m(r ? m('#e0b0a0', '#c890c0', d) : m('#d8c4b0', '#a8c4c4', d), r ? '#8a78b8' : '#6a90b0', k), rim: m(r ? m('#ffe9c8', '#ffc0f0', d) : m('#fff4d0', '#d0fff0', d), '#ffd890', h), top: sand ? '#7fc45a' : m(m('#f2dca2', r ? '#e8a8d0' : '#bfe0c0', d), h > 0 ? '#f0c060' : r ? '#a87ac8' : '#6fa8b8', Math.max(k, h)), top2: sand ? '#4f9a48' : m(m('#d8b57a', r ? '#b070a8' : '#7fb8a0', d), h > 0 ? '#b07a34' : r ? '#6a4a98' : '#3f7890', Math.max(k, h)), cover: sand ? 13 : 9 };
    },
    grow: [
      SEA.grow(['stag', 'fan', 'brain', 'tube', 'table', 'lettuce', 'anemone'], 40, [26, 66], { up: 0.3, y0: 330, y1: 1000 }), SEA.grow(['stag', 'tube', 'fan', 'anemone', 'brain', 'lettuce'], 54, [20, 44], { up: -0.3, y0: 460, y1: 980 }),
      SEA.grow(['fan', 'brain', 'lettuce', 'grass', 'shell', 'star'], 62, [18, 44], { up: 0.2, y0: 1040, y1: 2300, to: 1500 }), SEA.grow(['fan', 'grass', 'tube'], 130, [20, 40], { up: -0.1, y0: 1040, y1: 2300, to: 1500, cols: ['#5fc4b0', '#7fd8b8', '#4f9ac4', '#8fe0c0'] }),
      SEA.grow(['stag', 'tube', 'anemone', 'fan'], 50, [20, 56], { up: -0.2, y0: 1040, y1: 3300, from: 1500, cols: ['#ff8fc0', '#c78fff', '#ffb35c', '#ff6f91', '#7fe8ff'] }), SEA.grow(['crystal'], 120, [24, 60], { up: -0.7, y0: 1500, y1: 3500, from: 1500 }),
      SEA.grow(['crystal', 'barnacle', 'bones'], 130, [20, 44], { up: -0.2, y0: 2380, y1: 3450, to: 1500 }), SEA.grow(['crystal', 'barnacle', 'urchin'], 120, [18, 40], { up: 0.3, y0: 3550 }), SEA.grow(['crystal'], 100, [24, 64], { up: -0.75, y0: 3440 }),
      { every: 90, up: 0.5, s: [110, 170], box: 1.5, y1: 270, paint(c, s, R) { SUBart.palm(c, s, R); } }, { every: 34, up: 0.4, s: [16, 34], box: 1.5, y1: 290, paint(c, s, R) { Brush.bush(c, 0, 4, s, { leaf: R.pick(['#4f9a48', '#6fb84e', '#3f8a52']) }, R.int(1, 99)); } },
    ],
  });
};

(() => {
  const LV = LEVELS.find(l => l.name === 'Treasure Diver Rope');
  for (const k of ['rooms', 'roomWord', 'jobOf', 'jobSwap', 'medals', 'signs']) delete LV[k];
  Object.assign(LV, Land.make(ROPD.W / T, Math.ceil(ROPD.H / T), m => { m.put(20, 7, '1'); m.put(26, 7, '2'); }), {
    big: true, drawn: true, noTiles: true, ownStep: true, ownHUD: true, noFalls: true, recordName: 'Treasure Diver Rope 2', scenes: ['sea-hole', 'sea-ruin', 'sea-hoard', 'sea-chimney'],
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
      eel: { mode: 'sleep', x: 1352, y: 4132, a: 0.05, v: 0, t: 0, jaw: 0, mood: 'sleep', trail: null, d: 0, side: 1, ly: 0, hits: 0, passes: 0, snore: 0 },
      crust: { y: 1990, n: 0, need: 6, cd: 0, t: 0, broken: 0 }, cut: false, baby: { st: 'in', t: 0, x: 0, y: 0 }, boatX: 742, cleared: false,
    };
  },
  // where the sleeping eel lies: a long way round, in and out of the walls, and then the head
  loops() {
    if (this._loops) return this._loops; const D = this, K = [[560, 2330], [1250, 2440], [1180, 2560], [420, 2660], [350, 2800], [1200, 2920], [1260, 3060], [420, 3150], [300, 3300], [900, 3400], [1500, 3440], [420, 3560], [120, 3800], [260, 4020], [560, 4170], [840, 4230], [1050, 4215], [1200, 4175], [1290, 4146], [1330, 4136]], out = []; void D;
    for (let i = 0; i < K.length - 1; i++) { const a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(K.length - 1, i + 2)], n = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 15)); for (let j = 0; j < n; j++) { const u = j / n, u2 = u * u, u3 = u2 * u; out.push([0, 1].map(e => 0.5 * (2 * b[e] + (c[e] - a[e]) * u + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * u2 + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * u3))); } }
    return (this._loops = out);
  },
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
      const e = st.eel, y = b.y - 170, out = { why: 'up', bell: b.y > 3620 ? [2150, 3640] : [D.cr(y), y], pip: [b.x, b.y + 110] }; if (b.y > 3700 && b.x < 1900) out.bell = [2140, 3690];
      if (e.mode === 'warn' || e.mode === 'lunge') { const dy = p.y - e.ly; out.why = 'eel'; out.ly = e.ly; out.pip = p.yc > 0.3 || e.hits > 3 ? [b.x, e.ly < b.y ? Math.max(b.y + 90, e.ly + 130) : e.ly - (Math.abs(b.y - e.ly) < 120 ? -140 : 130)] : [b.x, Math.max(b.y + 130, e.ly)]; out.yoink = e.mode === 'lunge' && Math.abs(e.x - p.x) < 210 && Math.abs(dy) < 150; } else if (st.cut && p.air < 0.75) { out.why = 'air'; out.pip = [b.x, b.y + 66]; } return out;
    }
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
    const up = st.phase === 'chase'; let ax = B[0] * 600, ay = B[1] * (B[1] > 0 ? 500 : 600); if (up) { ay = (B[1] < 0 ? -370 : B[1] > 0 ? -50 : -220) * (b.y > 3600 ? 0.25 : 1); if (b.y > 3600) ay += B[1] * 420; if (st.eel.mode === 'wake') ay *= 0.2; if (st.eel.mode === 'knot' && st.eel.t < 1.9) { ay = 0; b.vy *= Math.exp(-dt * 4); } } const k = Math.exp(-dt * 2.7); b.vx = (b.vx + ax * dt) * k; b.vy = (b.vy + ay * dt) * k; b.x += b.vx * dt; b.y += b.vy * dt; b.vr -= ax * 0.0011 * dt * 6;
    { const q = L.push(b, 47); if (q) { const v = b.vx * q.nx + b.vy * q.ny; if (v < 0) { if (v < -120) { Sfx.play('dvDong', 0.7); FX.bubbles(b.x - q.nx * 44, b.y - q.ny * 44, 5); b.vr += q.nx * 1.6; } b.vx -= v * q.nx * 1.3; b.vy -= v * q.ny * 1.3; } } }
    { const q = st.crust; q.cd -= dt; q.t = Math.max(0, q.t - dt * 3); if (q.broken) q.broken += dt; else if (up && b.y < q.y + 92) { const v = b.vy; b.y = q.y + 92; if (v < -96 && q.cd <= 0) { this.crack(st, 1); b.vy = 190; } else b.vy = Math.max(0, v); } if (up && !q.broken && p.y < q.y + 50) { p.y = q.y + 50; p.vy = Math.max(0, p.vy); } }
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
      if (h && !fixed && h.kind !== 'chest') { h.x += (p.x + p.face * 15 - h.x) * Math.min(1, dt * 18); h.y += (p.y + (h.kind === 'idol' ? 24 : 6) - h.y) * Math.min(1, dt * 18); if (h.kind === 'idol' && Math.hypot(p.x - b.x, p.y - b.y - 60) < 40) this.arrive(st, h); }
      // Pip and the bell do not overlap
      const ex = p.x - b.x, ey = p.y - b.y + 4, ed = Math.hypot(ex, ey) || 1; if (ed < 62 && p.yo <= 0) { p.x += ex / ed * (62 - ed); p.y += ey / ed * (62 - ed); }
    }
    this.world(st, dt); this.jaws(st, dt); this.eel(st, dt); this.rope(st, dt); this.seat(st);
    // the parts
    const part = up ? 5 : b.y > 3440 ? 4 : b.y > 2360 ? 3 : b.y > 1060 ? 2 : 1; if (part > st.part) { st.part = part; if (part !== 5) HUD.chapter(['', 'The Blue Hole', 'The Sunken City', 'The Dark', 'The Hoard'][part]); if (part === 3) Sfx.play('dvSnore'); }
    const z = [1.12, 1.12, 1.14, 1.16, 1, 0.98][st.part || 1]; Cam.cfg.zoom += (z - Cam.cfg.zoom) * Math.min(1, dt * 1.4); Cam.cfg.y = up ? 0.58 : 0.44; Cam.lead = st.eel.mode === 'knot' && st.eel.t < 2.1 ? { x: st.eel.x, y: st.eel.y + 230 } : st.part === 4 ? { x: 1420, y: 4040 } : up && st.eel.mode === 'wake' ? { x: 1300, y: 4060 } : up && (st.eel.mode === 'knot' || st.eel.mode === 'follow') && b.y < 3500 ? { x: b.x, y: b.y + 210 } : null;
    if (up && b.y < 330) { st.phase = 'home'; st.pt = 0; b.vy = Math.min(b.vy, -120); FX.splash(b.x, D.sea, 3, '#e8fbff'); Sfx.play('subSplash'); fxShake(0.25); hitStop(0.06); Cam.punch(0.06); Cam.lead = { x: 2330, y: 330 }; st.home = { bx: b.x, by: b.y, px: p.x, py: p.y }; }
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
    for (const o of st.idols) if (!o.got && p.hold !== o && (o.vy || o.i === undefined)) o.vy = 0;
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
      if (e.t < 0.4) e.ly += (clamp(p.y - 10, b.y - 130, b.y + 220) - e.ly) * Math.min(1, dt * 4); e.wx = e.side < 0 ? D.wallA(e.ly) : D.wallB(e.ly); const tx = e.wx + e.side * 120; e.x += (tx - e.x) * Math.min(1, dt * 9); e.y += (e.ly - e.y) * Math.min(1, dt * 9); e.a = e.side < 0 ? 0 : Math.PI; e.v = 0; if (Math.random() < dt * 40) FX.dust(e.wx, e.ly + (Math.random() - 0.5) * 50, 1); if (e.t > 0.95) { e.mode = 'lunge'; e.t = 0; e.v = 700; e.bit = false; Sfx.play('subRoar'); Sfx.play('whoosh'); FX.shards(e.wx, e.ly, 16, ['#c890c0', '#8a5a8c', '#ffc0f0'], 340); fxShake(0.2); }
    } else if (e.mode === 'lunge') {
      e.jaw += (1 - e.jaw) * Math.min(1, dt * 14); e.v = Math.min(860, e.v + 900 * dt); e.x += -e.side * e.v * dt; e.y += Math.sin(e.t * 9) * 26 * dt; const hx = e.x - e.side * 46;
      if (!e.bit && Math.hypot(hx - b.x, e.y - b.y) < 78) { e.bit = true; Sfx.play('dvDong', 0.8); b.dong = 1; b.vr += e.side * -5; b.vx -= e.side * 200; FX.word('DONNNG!', b.x, b.y - 90, '#ffe9a0', 40); this.dizzy(st, 1); } else if (!e.bit && Math.hypot(hx - p.x, e.y - p.y) < 62) this.meet(st, e); else if (!e.bit && st.chest.free && Math.hypot(hx - st.chest.x, e.y - st.chest.y + 30) < 60 && p.yo > 0) this.meet(st, e);
      const out = e.side < 0 ? D.wallB(e.y) + 130 : D.wallA(e.y) - 130; if (e.mode === 'lunge' && !e.bit && p.yo > 0 && Math.hypot(hx - p.x, e.y - p.y) < 130) this.meet(st, e); if (e.mode === 'lunge' && (out - e.x) * -e.side < 0) { e.passes++; e.side = -e.side; if (!st.cut && b.y < 2500) { st.cut = true; p.air = 1; Sfx.play('subSnap'); FX.word('SNIP! The air hose!', b.x, b.y - 120, '#d0f4ff', 32); FX.bubbles((b.x + p.x) / 2, (b.y + p.y) / 2, 40); } if (e.passes % 3 === 1 && b.y > 900) { e.mode = 'hide'; e.t = 0.5; } else { e.mode = 'follow'; e.t = -0.4; } }
    } else if (e.mode === 'dizzy') { e.mood = 'dizzy'; e.jaw += (0.6 - e.jaw) * dt * 6; e.v *= Math.exp(-dt * 2); e.y += 70 * dt; e.a += Math.sin(e.t * 9) * dt * 1.4; if (e.t > 1.7) { e.mode = 'follow'; e.t = -0.6; } }
    else if (e.mode === 'last') { // right behind them now... and out of eel
      e.mood = 'mad'; e.jaw += (1 - e.jaw) * dt * 5; const d = go(b.x, b.y + 150, clamp(260 + e.t * 260, 260, 680), 4); if (d < 80 || e.t > 2.2) { e.mode = 'knot'; e.t = 0; Sfx.play('dvTwang'); FX.word('BOINGGG!', e.x, e.y - 110, '#ffe9a0', 46); fxShake(0.4); hitStop(0.09); e.ky = e.y; e.kx = e.x; } }
    else if (e.mode === 'knot') { const u = Math.min(1, e.t / 0.35), s = Math.exp(-e.t * 3) * Math.cos(e.t * 22) * 40; e.y = e.ky + 60 * u + s; e.x = e.kx; e.a = -1.57 + Math.sin(e.t * 9) * 0.2 * Math.exp(-e.t); e.jaw += (0.1 - e.jaw) * dt * 6; e.mood = e.t < 0.9 ? 'dizzy' : 'sad'; if (e.t > 1.1 && !e.wh) { e.wh = true; Sfx.play('subWhimper'); } return; }
    // the body remembers every bend
    if (e.trail) { const l = e.trail[e.trail.length - 1], d = Math.hypot(e.x - l[0], e.y - l[1]); if (d > 15) { const n = Math.floor(d / 15); for (let i = 1; i <= n; i++) e.trail.push([l[0] + (e.x - l[0]) * i / n, l[1] + (e.y - l[1]) * i / n]); while (e.trail.length > 620) { e.trail.shift(); e.cut = (e.cut || 0) + 1; } } const q = e.trail; for (let i = Math.max(1, q.length - 70); i < q.length - 3; i++) { const a = q[i - 1], c = q[i + 1], k = 0.16; q[i][0] += ((a[0] + c[0]) / 2 - q[i][0]) * k; q[i][1] += ((a[1] + c[1]) / 2 - q[i][1]) * k; } }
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
    } else if (st.phase === 'drop') { b.vy += 1300 * dt; if (b.y > D.sea) b.vy *= Math.exp(-dt * 6); const was = b.y; b.y += b.vy * dt; if (was < D.sea && b.y >= D.sea) { FX.splash(b.x, D.sea, 3.2, '#e8fbff'); Sfx.play('subSplash'); fxShake(0.2); }
      if (t > 0.42) { if (!st.yank) { st.yank = true; p.vx = 330; p.vy = -330; Sfx.play('dvYoink'); FX.word('YOINK!', p.x + 20, p.y - 50, '#ffe9a0', 34); } p.vy += (p.y > D.sea ? -300 : 900) * dt; if (p.y > D.sea) { p.vx *= Math.exp(-dt * 3); p.vy *= Math.exp(-dt * 2.4); if (!st.wet) { st.wet = true; FX.splash(p.x, D.sea, 2.2, '#e8fbff'); Sfx.play('subSplash', 1.4); FX.bubbles(p.x, p.y, 20); } } p.x += p.vx * dt; p.y += p.vy * dt; p.rot += dt * (st.wet ? 3 : 11); } else p.x += dt * 20;
      if (b.y > 420) { b.y = 420; b.vy = 0; } if (t > 1.75) { st.phase = 'go'; st.pt = 0; b.vy = 40; p.rot = 0; } }
    else { // home: out of the water, onto the deck, and the lid comes off
      const h = st.home, bx = 2210, X = bx - 158, c = st.chest, e = st.eel, bb = st.baby, ez = u => u * u * (3 - 2 * u); st.boatX = X; const u = clamp(t / 0.9, 0, 1), v = clamp((t - 0.25) / 0.85, 0, 1); b.x = h.bx + (bx - h.bx) * ez(u); b.y = h.by + (176 - h.by) * ez(u); b.vx = b.vy = 0; p.hold = null; p.air = 1; p.blub = 0; const px = X - 16, py = D.sea - 64; p.x = h.px + (px - h.px) * v; p.y = h.py + (py - h.py) * v - Math.sin(v * 3.14) * 150 * (v < 1 ? 1 : 0); p.rot = v < 1 ? v * 6.28 : 0; p.face = 1; p.vx = p.vy = 0; const cx = X + 48, cy = D.sea - 38; if (!c.land) { c.x = h.px + (cx - h.px) * v; c.y = h.py + 40 + (cy - h.py - 40) * v - Math.sin(v * 3.14) * 170; c.a = v * 6.28; if (v >= 1) { c.land = true; c.a = 0; c.x = cx; c.y = cy; Sfx.play('subSmash'); fxShake(0.2); FX.dust(cx, cy, 10); } }
      if (t > 1.7 && !c.open) { c.open = 1; Sfx.play('subPop'); Sfx.play('subBig'); FX.flash(cx, cy - 40, 90, '#ffe27a'); this.spill(st, cx, cy - 40, 12, 420); st.gotAll = true; for (let i = 0; i < 3; i++) confetti(cx + (i - 1) * 60, 140); bb.st = 'up'; bb.t = 0; } bb.t += dt; if (bb.st === 'up') { bb.x = cx; bb.y = cy - 48 - Math.min(1, bb.t * 3) * 26 - Math.abs(Math.sin(bb.t * 6)) * 5; if (bb.t > 0.35 && !bb.pp) { bb.pp = 1; Sfx.play('dvPeep'); FX.word('peep!', cx + 30, cy - 112, '#ffffff', 26); } }
      // mother is here, bow and all
      e.x = 2462; e.y += ((t > 2.3 ? 246 : 430) - e.y) * Math.min(1, dt * 4); if (t < 2.3) e.y = 430; e.a = Math.PI + 0.1; e.jaw = t > 3.1 ? 0.35 : 0.05; e.mood = t < 3 ? 'sad' : 'glad'; e.mode = 'mum'; if (t > 2.3 && !st.sp) { st.sp = 1; FX.splash(e.x, D.sea, 3.4, '#e8fbff'); Sfx.play('subSplash', 0.8); } if (t > 2.9 && bb.st === 'up') { bb.st = 'hop'; bb.t = 0; bb.sx = bb.x; bb.sy = bb.y; Sfx.play('dvPeep'); } if (bb.st === 'hop') { const q = Math.min(1, bb.t / 0.6); bb.x = bb.sx + (e.x - 30 - bb.sx) * q; bb.y = bb.sy + (e.y - 44 - bb.sy) * q - Math.sin(q * 3.14) * 90; if (q >= 1) { bb.st = 'mum'; Sfx.play('subLove'); FX.ring(bb.x, bb.y, 60, '#ff9ab0', 5); } } else if (bb.st === 'mum') { bb.x = e.x - 30; bb.y = e.y - 44 - Math.abs(Math.sin(bb.t * 7)) * 8; }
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

const ROPDraw = {
  backdrop(st) {
    const y = Cam.cy, r = Cam.cx > 1500 && st.phase !== 'go', S = ['sea-hole', 'sea-ruin', 'sea-hoard']; let i = 0, k = 0; if (y < 900) { i = 0; k = clamp((y - 800) / 100, 0, 0); } else if (y < 1250) { i = 0; k = (y - 900) / 350; } else if (y < 2250) i = 1; else if (y < 2700) { i = 1; k = (y - 2250) / 450; } else i = 2; const S2 = r && i === 1 ? 'sea-chimney' : S[i], N = i < 2 ? (r && i === 0 ? 'sea-chimney' : S[i + 1]) : null;
    st.dk = r ? clamp((y - 1200) / 1600, 0, 1) * 0.5 : y > 3500 ? 0.62 : clamp((y - 2250) / 500, 0, 1) * 0.84; Lumen.look({ caustics: y < 420 ? 0.05 : 0.12, day: 1 }); SEA.back({ surface: ROPD.sea, scene: S2, next: N, k, dark: 0, sky: (sy, z) => this.sky(sy, z, st.phase === 'home' || r ? 1 : 0) });
  },
  // the sky: rosy when they set out, bright with a rainbow when they come home
  sky(sy, z, day) {
    const t = reduceMotion ? 0 : G.clock, cam = Cam.x, g = ctx.createLinearGradient(0, sy - 520, 0, sy); for (const [a, c] of day ? [[0, '#3f8fe0'], [0.6, '#92d4f4'], [1, '#e8faf4']] : [[0, '#6f8fe0'], [0.45, '#f0b0c8'], [0.75, '#ffd0a0'], [1, '#fff0c0']]) g.addColorStop(a, c); ctx.fillStyle = g; ctx.fillRect(0, 0, W, sy + 2);
    if (day) { ctx.lineWidth = 9; ['#ff6f7a', '#ffb35c', '#ffe27a', '#8fe08a', '#6fc4ff', '#b08fff'].forEach((c, i) => { ctx.globalAlpha = 0.34; ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(330 - cam * 0.02, sy + 130, 420 - i * 9, Math.PI, 0); ctx.stroke(); }); ctx.globalAlpha = 1; } const sx = day ? 800 : 690, yy = sy - (day ? 200 : 52), q = ctx.createRadialGradient(sx, yy, 8, sx, yy, 170); q.addColorStop(0, 'rgba(255,252,226,1)'); q.addColorStop(0.2, 'rgba(255,240,176,0.92)'); q.addColorStop(0.24, 'rgba(255,230,170,0.35)'); q.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = q; ctx.fillRect(sx - 180, yy - 180, 360, 360);
    const cl = artSprite('dvcloud' + day, 260, 120, 130, 100, c => Brush.cloud(c, 0, 0, 200, day ? { lite: '#ffffff', mid: '#e8f2fb', dark: '#b4cfe8' } : { lite: '#fff0dc', mid: '#f8c4b8', dark: '#c08fb8' }, 7)); for (let i = 0; i < 6; i++) { const x = ((i * 217 + t * (4 + i) - cam * (0.04 + i * 0.01)) % 1300 + 1300) % 1300 - 160, k = 0.55 + (i % 3) * 0.24; ctx.save(); ctx.translate(x, sy - 84 - (i * 71) % 220); ctx.scale(k, k); blitSprite(cl, 0, 0); ctx.restore(); }
    ctx.fillStyle = day ? '#7fb4c8' : '#a890b8'; for (const [x0, w, h] of [[220, 170, 40], [700, 140, 28]]) { const x = ((x0 - cam * 0.05) % 1250 + 1250) % 1250 - 130; ctx.beginPath(); ctx.moveTo(x - w, sy + 3); ctx.quadraticCurveTo(x - w * 0.4, sy - h, x, sy - h * 1.2); ctx.quadraticCurveTo(x + w * 0.5, sy - h * 0.8, x + w, sy + 3); ctx.fill(); } BackLife.birds(t, 6, sy - 170, 18, 'rgba(60,70,110,0.6)', 1.2); void z;
  },
  // standing things behind the play space: [kind, x, y (foot), size, tilt]
  ruins: [['col', 560, 1330, 250, 0.03], ['col', 1040, 1420, 300, -0.02, 1], ['bust', 1000, 1880, 1, 0.08], ['hand', 760, 1500, 1.1, 0.04], ['col', 620, 1840, 280, -0.05], ['col', 700, 1890, 210, 0.04, 1], ['col', 560, 2190, 260, 0], ['col', 1010, 2190, 260, 0], ['col', 900, 2010, 200, 0.7, 1], ['col', 1130, 780, 150, 0.1, 1], ['hand', 900, 2760, 1, -0.1], ['col', 520, 2660, 180, 0.12, 1], ['bust', 520, 4300, 1.5, -0.12], ['col', 760, 4300, 420, 0.02], ['col', 1080, 4290, 380, -0.03, 1], ['col', 1940, 4290, 460, 0.02], ['col', 2280, 4300, 420, -0.02, 1], ['bust', 2540, 4290, 1.3, 0.1]],
  back(st) {
    const t = reduceMotion ? 0 : G.clock, D = ROPD, V = Cam.view(), pip = st.pip;
    if (V.y < 360) { const x = st.boatX, y = D.sea + Math.sin(t * 1.4) * 3; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.1) * 0.014); blitSprite(artSprite('dvboat', 360, 250, 170, 200, ROPart.boat, 1.3), 0, 0); ctx.restore(); }
    if (V.y < 1100) { SEA.school(12, 'tang', 480, 560, 700, 170, 40, 0.6, 3, pip); SEA.school(10, 'stripe', 460, 780, 720, 110, -34, 0.66, 5, pip); SEA.school(8, 'pink', 500, 690, 620, 120, 28, 0.5, 9, pip); SEA.school(12, 'blue', 1880, 620, 640, 200, 36, 0.62, 11, pip); SEA.school(10, 'coral', 1880, 860, 640, 130, -40, 0.62, 13, pip); if (V.x < 1300) SEA.turtle(520 + ((t * 24) % 620), 470, 0.7, t); }
    if (V.y + V.h > 1050 && V.y < 2400) { SEA.school(12, 'silver', 480, 1260, 660, 160, 40, 0.62, 15, pip); SEA.school(10, 'green', 480, 1720, 660, 200, -34, 0.6, 17, pip); SEA.school(10, 'violet', 1880, 1500, 640, 260, 40, 0.6, 19, pip); SEA.school(9, 'pink', 1880, 2100, 640, 240, -44, 0.6, 21, pip); }
    for (const [k, x, y, s, a, br] of this.ruins) { if (!Cam.see(x, y - 150, 330)) continue; ctx.save(); ctx.translate(x, y + 10); ctx.rotate(a); if (k === 'col') blitSprite(artSprite('dvcol' + s + (br ? 'b' : ''), 84, s + 34, 42, s + 28, c => ROPart.column(c, s, br, s), 1.15), 0, 0); else { ctx.scale(s, s); blitSprite(k === 'bust' ? artSprite('dvbust', 220, 210, 110, 196, c => ROPart.bust(c), 1.3) : artSprite('dvhand', 80, 200, 40, 138, c => ROPart.hand(c), 1.3), 0, 0); } ctx.restore(); }
    if (V.y + V.h > 3600) { const g = ctx.createRadialGradient(1500, 4200, 40, 1500, 4200, 900); g.addColorStop(0, 'rgba(255,196,80,0.42)'); g.addColorStop(1, 'rgba(255,170,60,0)'); ctx.fillStyle = g; ctx.fillRect(V.x, V.y, V.w, V.h); for (const [x, w, h, s] of [[1500, 980, 200, 3], [820, 420, 90, 5], [2230, 440, 100, 7]]) if (Cam.see(x, 4200, w / 2)) blitSprite(artSprite('dvheap' + s, w + 20, h + 50, w / 2 + 10, h + 30, c => ROPart.heap(c, w, h, s), 1.1), x, 4280); for (let i = 0; i < 16; i++) { const a = hash(i, 12), x = 1080 + a % 840, u = 1 - ((x - 1500) / 490) ** 2, y = 4276 - 196 * Math.max(0, u) ** 0.8 * (0.35 + (a >>> 10) % 60 / 100), q = Math.max(0, Math.sin(t * 2.2 + i * 1.7)); ctx.fillStyle = 'rgba(255,255,230,0.9)'; ctx.save(); ctx.translate(x, y); ctx.fillRect(-9 * q, -0.9, 18 * q, 1.8); ctx.fillRect(-0.9, -9 * q, 1.8, 18 * q); ctx.restore(); } }
    // jelly lights in the other shaft, crystals' glow
    for (const [x, y, s, c] of [[2060, 3200, 18, '#ffd08a'], [2350, 2700, 22, '#ff9fe0'], [2070, 2240, 18, '#9fe8ff'], [2360, 1800, 22, '#c8a8ff'], [2080, 1330, 20, '#ff9fe0'], [600, 2480, 15, '#9fe8ff'], [980, 3000, 17, '#c8a8ff'], [640, 3260, 15, '#ffd08a']]) if (Cam.see(x, y, 90)) SEA.jelly(x + Math.sin(t * 0.4 + x) * 24, y + Math.sin(t * 0.7 + y) * 20, s, t, c, 4);
    const e = st.eel; if (V.y + V.h > 420) { if (e.trail) ROPart.noodle(e.trail, 56, { shift: e.cut || 0 }); else if (V.y + V.h > 2300) ROPart.noodle(D.loops(), 56 * (1 + Math.sin(t * 1.6) * 0.03), {}); }
    if (e.mode === 'knot' || e.mode === 'mum') { ctx.save(); const y = e.mode === 'mum' ? e.y + 190 : e.y + 150, x = e.x; if (e.mode === 'mum') { ctx.beginPath(); ctx.rect(V.x, D.sea - 6, V.w, 900); ctx.clip(); } ROPart.noodle(Array.from({ length: 30 }, (_, i) => [x + Math.sin(i * 0.3 + t) * 8 * (i / 30), y + 400 - i * 14.4]), 56, {}); ROPart.bow(x, y + 10, 0.92, t); ctx.restore(); ROPart.noodle(Array.from({ length: 14 }, (_, i) => [x + Math.sin(i * 0.4) * 6, y - 20 - i * (y - 20 - e.y) / 13]), 56, {}); }
    if (e.mode === 'sleep' ? V.y + V.h > 3900 : e.mode !== 'mum') this.eelHead(st, t);
  },
  eelHead(st, t) { const e = st.eel, b = st.bell, p = st.pip, d = Math.hypot(p.x - e.x, p.y - e.y) || 1, f = Math.cos(e.a) < 0 ? -1 : 1, l = [Math.cos(-e.a) * (p.x - e.x) / d - Math.sin(-e.a) * (p.y - e.y) / d, (Math.sin(-e.a) * (p.x - e.x) / d + Math.cos(-e.a) * (p.y - e.y) / d) * f]; const br = e.mode === 'sleep' ? Math.sin(t * 1.6) * 3 + (e.hic > 0 ? Math.sin(e.hic * 9) * 12 : 0) : 0; ROPart.head(e.x + Math.cos(e.a) * 18, e.y - br, e.a, e.mode === 'mum' ? 1.15 : 1.12, e.mode === 'sleep' ? 0.08 + 0.06 * Math.sin(t * 1.6) : e.jaw, e.mood, t, e.mode === 'mum' ? [0.8, 0.3] : l); if (e.mode === 'sleep') { const r = 9 + 9 * (0.5 + 0.5 * Math.sin(t * 1.6)); ctx.fillStyle = 'rgba(200,240,255,0.35)'; ctx.strokeStyle = 'rgba(240,255,255,0.8)'; ctx.lineWidth = 1.6; circle(e.x + 98 + r * 0.7, e.y - 20 - r, r); ctx.fill(); ctx.stroke(); ctx.font = '22px "Lilita One", sans-serif'; ctx.textAlign = 'center'; for (let i = 0; i < 3; i++) { const u = (t * 0.32 + i / 3) % 1; ctx.globalAlpha = Math.sin(u * 3.14); ctx.fillStyle = '#ffffff'; ctx.save(); ctx.translate(e.x + 20 + u * 40 + Math.sin(u * 7) * 8, e.y - 60 - u * 90); ctx.scale(0.7 + u * 0.6, 0.7 + u * 0.6); ctx.fillText('z', 0, 0); ctx.restore(); } ctx.globalAlpha = 1; } if (e.mode === 'dizzy') for (let i = 0; i < 4; i++) { const a = t * 5 + i * 1.571; ctx.fillStyle = '#ffe27a'; ctx.save(); ctx.translate(e.x + Math.cos(a) * 46, e.y - 56 + Math.sin(a) * 12); ctx.beginPath(); for (let k = 0; k < 10; k++) { const w = k * 0.628, q = k & 1 ? 4 : 10; ctx.lineTo(Math.cos(w) * q, Math.sin(w) * q); } ctx.fill(); ctx.restore(); } void b; },

  draw(st) {
    const t = reduceMotion ? 0 : G.clock, D = ROPD, V = Cam.view(), b = st.bell, p = st.pip, e = st.eel, g = st.gate, k = st.key;
    // light falling down the holes
    if (V.y < 2300) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [cx, y1] of [[D.cl(700), 1900], [D.cr(700), 2000]]) for (let i = 0; i < 7; i++) { const x = cx - 230 + i * 74 + Math.sin(t * 0.3 + i * 2) * 16, w = 22 + (i * 37) % 40, a = 0.09 * (0.7 + 0.3 * Math.sin(t * 0.7 + i)), y0 = D.sea; const q = ctx.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, `rgba(210,255,240,${a})`); q.addColorStop(1, 'rgba(160,255,240,0)'); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x + w, y0); ctx.lineTo(x + w * 2.4 - 90, y1); ctx.lineTo(x - 110, y1); ctx.fill(); } ctx.restore(); }
    // the lion door, its two halves sliding into the walls
    if (Cam.see(g.x, g.y, 260)) { const o = g.open * g.open * (3 - 2 * g.open) * 190, sp = artSprite('dvlion', 360, 230, 180, 112, c => ROPart.lion(c), 1.3), jaw = artSprite('dvjaw', 110, 100, 55, 26, q => ROPart.lionJaw(q), 1.4); for (const s of [-1, 1]) { ctx.save(); ctx.beginPath(); ctx.rect(g.x + s * o + (s < 0 ? -190 : 0), g.y - 130, 190, 280); ctx.clip(); const X = g.x + s * o, Y = g.y; blitSprite(sp, X, Y); const j = g.jaw * 40; if (j > 3) { ctx.fillStyle = '#1a0f24'; ctx.beginPath(); ctx.ellipse(X, Y + 14 + j * 0.5, 38, j * 0.8, 0, 0, 6.3); ctx.fill(); } if (g.jaw > 0.2) { ctx.fillStyle = '#b8476a'; ctx.beginPath(); ctx.ellipse(X, Y + 22 + j * 0.8, 28, 9, 0, 0, 6.3); ctx.fill(); } ctx.fillStyle = '#fffdf0'; if (j > 6) for (const q of [-28, -10, 10, 28]) { ctx.beginPath(); ctx.moveTo(X + q - 7, Y + 8); ctx.lineTo(X + q, Y + 23); ctx.lineTo(X + q + 7, Y + 8); ctx.fill(); } ctx.fillStyle = '#5a3a14'; circle(X, Y - 74, 11); ctx.fill(); ctx.fillStyle = '#ffd76a'; circle(X, Y - 74, 8); ctx.fill(); ctx.fillStyle = '#2a1430'; circle(X, Y - 76, 3); ctx.fill(); ctx.fillRect(X - 1.6, Y - 76, 3.2, 8); if (o) blitSprite(jaw, X, Y + 18 + j); ctx.restore(); } if (k.st === 'tongue' && p.hold !== k) this.glow(k.x, k.y, 40, t); }
    this.crust(st, t); D.land.draw({ zoom: 1.2 });
    if (Cam.see(st.lid.x, st.lid.y, 260) && st.lid.open < 5) { const l = st.lid; ctx.save(); ctx.translate(l.x + Math.sin(t * 70) * 4 * l.t, l.y - 12 * l.t * Math.sin(l.t * 3.14)); ctx.rotate(l.a); if (l.open > 3.4) ctx.globalAlpha = clamp(4.6 - l.open, 0, 1); blitSprite(artSprite('dvlid', 340, 130, 170, 74, c => ROPart.lid(c), 1.3), 0, 0); SUBart.ring(0, -52, !l.open && p.hold !== l); ctx.restore(); }
    if (st.burst && st.burst.t < 4) { const q = st.burst; for (let i = 0; i < 46; i++) { const h = hash(i, 31), a = -1.57 + ((h % 100) / 100 - 0.5) * 2.4, r = q.t * (170 + h % 210), u = clamp(1.4 - q.t / 3, 0, 1); ctx.globalAlpha = u; SEA.fish(['tang', 'coral', 'blue', 'pink'][i % 4], q.x + Math.cos(a) * r + Math.sin(t * 5 + i) * 8, q.y + Math.sin(a) * r * 1.1, { s: 0.5 + (h >>> 8) % 30 / 100, face: Math.cos(a) > 0 ? 1 : -1, tilt: Math.sin(a) * 0.8 * (Math.cos(a) > 0 ? 1 : -1) }); } ctx.globalAlpha = 1; }
    for (const o of st.jars) if (!o.broken && Cam.see(o.x, o.y, 70)) { const y = o.hang ? o.y + Math.sin(st.t * 1.1 + o.t) * 6 : o.y; ctx.save(); ctx.translate(o.x, y); if (o.hang) ctx.rotate(Math.sin(st.t * 0.9 + o.t) * 0.14); const i = Math.floor(o.t) % 3 + 1; blitSprite(artSprite('dvjar' + i, 60, 66, 30, 58, c => ROPart.jar(c, i), 1.5), 0, 0); ctx.restore(); }
    for (const o of st.coins) if (!o.got && Cam.see(o.x, o.y, 20)) ROPart.coin(o.x, o.y + Math.sin(t * 2 + o.t) * 3, t + o.t);
    for (const o of st.idols) if (!o.got && Cam.see(o.x, o.y, 60)) { this.glow(o.x, o.y - 20, 46, t); blitSprite(artSprite('dvidol' + o.i, 60, 60, 30, 52, c => ROPart.idol(c, o.i), 1.6), o.x, o.y); }
    const c = st.chest, chest = () => { ctx.save(); ctx.translate(c.x + Math.sin(t * 70) * 3 * c.t, c.y - Math.sin(c.t * 3.14) * 8); ctx.rotate(c.a); blitSprite(c.open ? artSprite('dvchesto', 110, 110, 55, 96, q => ROPart.chest(q, true), 1.5) : artSprite('dvchest', 110, 84, 55, 72, q => ROPart.chest(q, false), 1.5), 0, 0); if (!c.open) SUBart.ring(0, -72, !c.free && p.hold !== c); ctx.restore(); }; if (Cam.see(c.x, c.y, 90) && (!c.free || st.phase === 'home')) chest();
    for (const r of st.rocks) { ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.a); ctx.scale(r.r / 24, r.r / 24); blitSprite(artSprite('dvrock' + r.i, 72, 72, 36, 36, q => { q.save(); q.beginPath(); const R = Brush.rng(r.i + 3); for (let i = 0; i < 8; i++) { const a = i * 0.785, l = R(19, 27); q.lineTo(Math.cos(a) * l, Math.sin(a) * l); } q.closePath(); q.lineJoin = 'round'; q.lineWidth = 5; q.strokeStyle = '#3f566a'; q.stroke(); const gr = q.createLinearGradient(0, -24, 0, 24); gr.addColorStop(0, '#f4f6ee'); gr.addColorStop(0.5, '#cfdad8'); gr.addColorStop(1, '#7f98a8'); q.fillStyle = gr; q.fill(); q.clip(); q.strokeStyle = 'rgba(60,90,110,0.5)'; q.lineWidth = 3; for (const x of [-14, -4, 6, 16]) { q.beginPath(); q.moveTo(x, -30); q.lineTo(x, 30); q.stroke(); } q.restore(); }, 1.4), 0, 0); ctx.restore(); }
    for (const j of st.jelly) if (Cam.see(j.x, j.y, 70)) SEA.jelly(j.x, j.y, j.s * (1 + (j.lit || 0) * 0.12), t + j.t, j.c, 3.4);
    for (const o of st.loose) { ctx.globalAlpha = o.life < 2 ? 0.4 + 0.6 * Math.abs(Math.sin(t * 9)) : 1; ROPart.coin(o.x, o.y, o.t); ctx.globalAlpha = 1; }
    // eyes in the wall: here it comes
    if (e.mode === 'warn') { const x = e.wx + e.side * 6, y = e.ly + Math.sin(t * 50) * 2; ctx.fillStyle = '#160a1c'; ctx.beginPath(); ctx.ellipse(x, y, 30, 44, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#fff3a0'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x - e.side * 6, y + s * 13, 9, 8, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#160a1c'; circle(x - e.side * 9, y + s * 13, 3.6); ctx.fill(); ctx.fillStyle = '#fff3a0'; } const w = x - e.side * 70, s = 1 + Math.sin(t * 24) * 0.14; ctx.save(); ctx.translate(w, y); ctx.scale(s, s); ctx.fillStyle = '#e8483a'; circle(0, 0, 21); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = '#fff'; rr(-3.4, -13, 6.8, 16, 3); ctx.fill(); circle(0, 9, 3.6); ctx.fill(); ctx.restore(); ctx.globalAlpha = 0.16 + 0.1 * Math.sin(t * 24); ctx.fillStyle = '#ff5a4a'; ctx.fillRect(D.wallA(e.ly), y - 26, D.wallB(e.ly) - D.wallA(e.ly), 52); ctx.globalAlpha = 1; }
    // the wire to the boat, the bell, the rope, Pip
    ctx.strokeStyle = '#23303f'; ctx.lineWidth = 4.4; ctx.lineCap = 'round'; const wx = st.boatX + 158, wy = D.sea - 172, cx = b.x + Math.sin(b.rot) * 84, cy = b.y - Math.cos(b.rot) * 84; ctx.beginPath(); ctx.moveTo(cx, cy); if (st.phase === 'dock' || st.phase === 'home') ctx.lineTo(wx, wy); else ctx.lineTo(cx, Math.min(cy, Math.max(V.y - 20, wy))); ctx.stroke(); ctx.strokeStyle = '#9fb4c4'; ctx.lineWidth = 1.4; ctx.stroke(); if (st.phase === 'drop' && V.y < 200) { ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(cx, cy); ctx.stroke(); }
    const lk = [clamp((p.x - b.x) / 160, -1, 1), clamp((p.y - b.y) / 160, -1, 1)], mood = e.mode === 'lunge' || e.mode === 'warn' ? 'scared' : b.dong > 0.3 ? 'dizzy' : st.phase === 'home' ? 'happy' : undefined;
    this.ropeLine(st); if (c.free && st.phase === 'chase') { ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p.x, p.y + 10); ctx.lineTo(c.x + Math.sin(c.a) * 60, c.y - Math.cos(c.a) * 66); ctx.stroke(); chest(); }
    ROPart.drawBell(b.x + Math.sin(t * 80) * 2 * b.dong, b.y, { rot: b.rot, lean: b.lean, face: b.face, wheel: b.wheel, gaze: lk, mood, bob: Math.sin(t * 3) * 1.2 });
    const inside = g.st === 'chomp'; if (k.st === 'tongue' || k.st === 'fly') ROPart.key(k.x, k.y, k.st === 'fly' ? k.a : p.hold === k ? 0.3 : Math.sin(t * 2) * 0.08); if (k.st === 'done' && Cam.see(g.x, g.y, 200) && g.open < 1) { const o = g.open * g.open * (3 - 2 * g.open) * 190; ROPart.key(g.x + o + 4, g.y - 70, 1.57); }
    if (!inside) { const fast = p.yo > 0; if (fast) { ctx.strokeStyle = 'rgba(220,250,255,0.5)'; ctx.lineWidth = 3; const a = Math.atan2(p.vy, p.vx); for (const s of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(p.x - Math.cos(a) * 26 - Math.sin(a) * s, p.y - Math.sin(a) * 26 + Math.cos(a) * s); ctx.lineTo(p.x - Math.cos(a) * 78 - Math.sin(a) * s, p.y - Math.sin(a) * 78 + Math.cos(a) * s); ctx.stroke(); } } ROPart.drawDiver(p.x, p.y, { rot: p.rot, face: p.face, t: t * (Math.hypot(p.vx, p.vy) > 60 ? 1.5 : 0.7), zap: p.zap, mood: p.zap > 0 || p.bonk > 0.4 ? 'dizzy' : fast ? 'scared' : st.phase === 'home' ? 'happy' : undefined, hands: p.hold ? [[p.face * 8, 12], [p.face * 2, 13]] : undefined }); } if (p.blub > 0 && !inside) { ctx.fillStyle = 'rgba(190,240,255,0.25)'; ctx.strokeStyle = 'rgba(240,255,255,0.85)'; ctx.lineWidth = 2.4; circle(p.x, p.y, 38); ctx.fill(); ctx.stroke(); }
    // the lion's lower jaw comes over whoever is inside
    if (!g.open && Cam.see(g.x, g.y, 260)) blitSprite(artSprite('dvjaw', 110, 100, 55, 26, q => ROPart.lionJaw(q), 1.4), g.x, g.y + 18 + g.jaw * 40);
    if (st.baby.st !== 'in') { if (e.mode === 'mum') ROPart.head(e.x, e.y, e.a, 1.15, e.jaw, e.mood, t, [0.8, 0.4]); ROPart.baby(st.baby.x, st.baby.y, t, 1, 1); }
    SEA.surface(D.sea);
  },
  // the shaft grown shut with coral: cracks light up with every knock
  crust(st, t) {
    const q = st.crust, D = ROPD; if (q.broken > 0 || !Cam.see(2200, q.y, 420)) return; const x0 = D.wallA(q.y) - 30, x1 = D.wallB(q.y) + 30, w = x1 - x0, X = (x0 + x1) / 2; ctx.save(); ctx.translate(X + Math.sin(t * 80) * 3 * q.t, q.y - 5 * q.t);
    blitSprite(artSprite('dvcrust', Math.round(w), 170, Math.round(w / 2), 100, c => { const R = Brush.rng(8), h = x => 38 + 7 * Math.sin(x * 0.03) + 5 * Math.sin(x * 0.09); c.fillStyle = '#3a1f4c'; c.beginPath(); for (let x = -w / 2; x <= w / 2; x += 10) c.lineTo(x, -h(x) - 3); for (let x = w / 2; x >= -w / 2; x -= 10) c.lineTo(x, h(x + 60) + 3); c.fill(); const g = c.createLinearGradient(0, -44, 0, 44); g.addColorStop(0, '#d890c0'); g.addColorStop(0.5, '#9a5a9c'); g.addColorStop(1, '#5a3a78'); c.fillStyle = g; c.beginPath(); for (let x = -w / 2; x <= w / 2; x += 10) c.lineTo(x, -h(x)); for (let x = w / 2; x >= -w / 2; x -= 10) c.lineTo(x, h(x + 60)); c.fill(); c.save(); c.clip(); for (let i = 0; i < 70; i++) { const x = R(-w / 2, w / 2), y = R(-40, 40), r = R(8, 20); c.fillStyle = Brush.a(R.pick(['#e8a8d0', '#7a4a8c', '#b870b0', '#ffb0a0']), 0.7); c.beginPath(); for (let k = 0; k < 7; k++) c.lineTo(x + Math.cos(k * 0.9) * r * R(0.8, 1.1), y + Math.sin(k * 0.9) * r * R(0.6, 0.9)); c.fill(); c.strokeStyle = 'rgba(58,31,76,0.5)'; c.lineWidth = 1.5; c.stroke(); } c.restore(); for (let i = 0; i < 13; i++) { const x = (i + 0.5) / 13 * w - w / 2; for (const s of [-1, 1]) { if (R() < 0.25) continue; c.save(); c.translate(x + R(-10, 10), s < 0 ? -h(x) + 4 : h(x + 60) - 4); if (s > 0) c.scale(1, -1); SEA.coral(c, R.pick(['stag', 'tube', 'fan', 'anemone', 'brain']), R(20, 46), i * 5 + s, R.pick(['#ff8fc0', '#ffb35c', '#7fe8ff', '#c78fff', '#ff6f91'])); c.restore(); } } }, 1.2), 0, 0);
    if (q.n > 0) { const R = Brush.rng(5); ctx.lineCap = 'round'; for (let i = 0; i < Math.min(8, q.n + 2); i++) { const a = i / 8 * 6.283 + 0.3; let x = 0, y = 10; ctx.beginPath(); ctx.moveTo(x, y); for (let k = 0; k < 2 + q.n; k++) { x += Math.cos(a) * 24 + R(-9, 9); y += Math.sin(a) * 11 + R(-7, 7); ctx.lineTo(x, clamp(y, -40, 42)); } ctx.strokeStyle = '#2a1038'; ctx.lineWidth = 5.5; ctx.stroke(); ctx.strokeStyle = '#fff0b0'; ctx.lineWidth = 1.8; ctx.stroke(); } } ctx.restore();
    if (Cam.see(X, q.y + 60, 100) && st.phase === 'chase') HUD.meter(X, q.y - 62, 90, q.n / q.need, '#ffb0d8');
  },
  ropeLine(st) { const R = st.rope, line = () => { ctx.beginPath(); ctx.moveTo(R[0].x, R[0].y); for (let i = 1; i < R.length - 1; i++) ctx.quadraticCurveTo(R[i].x, R[i].y, (R[i].x + R[i + 1].x) / 2, (R[i].y + R[i + 1].y) / 2); const z = R[R.length - 1]; ctx.lineTo(z.x, z.y); }; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; line(); ctx.strokeStyle = '#3a1a1c'; ctx.lineWidth = st.cut ? 5 : 8.4; ctx.stroke(); ctx.strokeStyle = st.cut ? '#e8c890' : '#e8564a'; ctx.lineWidth = st.cut ? 2.8 : 5.6; ctx.stroke(); ctx.strokeStyle = st.cut ? '#a8703f' : '#fff1e0'; ctx.lineCap = 'butt'; ctx.setLineDash(st.cut ? [3, 5] : [8, 10]); ctx.stroke(); ctx.setLineDash([]); ctx.lineCap = 'round'; },
  glow(x, y, r, t) { const g = ctx.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, 'rgba(255,236,150,0.55)'); g.addColorStop(1, 'rgba(255,220,120,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.6); ctx.strokeStyle = 'rgba(255,240,170,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * 0.785; ctx.moveTo(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5); ctx.lineTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86); } ctx.stroke(); ctx.restore(); },

  top(st) {
    const t = reduceMotion ? 0 : G.clock, D = ROPD, b = st.bell, p = st.pip, e = st.eel, V = Cam.view(); SEA.specks(st.dk > 0.3 ? 46 : 30, st.dk > 0.3 ? '#ffe9c0' : '#eaffff', st.dk > 0.3 ? 0.5 : 0.4); void V; void t;
    if (st.dk > 0.01) { const H2 = [[b.x, b.y + 90, 330, '#ffe2a0', 1.1], [b.x - 130, b.y + 60, 190, '#fff0c0', 0.8], [b.x + 130, b.y + 60, 190, '#fff0c0', 0.8], [p.x, p.y, 130, '#ffe0a0', 0.8]]; if (e.mode === 'warn') H2.push([e.wx, e.ly, 120, '#ffb84a', 1]); else if (e.mode !== 'sleep' && e.mode !== 'knot') H2.push([e.x, e.y, 210, '#ff9a6a', 0.9]); if (Cam.cy > 3500) H2.push([1500, 4170, 460, '#ffc24a', 1.1], [1340, 4110, 170, '#ffd08a', 0.7], [820, 4230, 220, '#ffc24a', 0.7], [2230, 4220, 220, '#ffc24a', 0.7]); for (const o of st.idols) if (!o.got && Cam.see(o.x, o.y, 80)) H2.push([o.x, o.y - 16, 90, '#ffd76a', 0.9]); if (Cam.cx > 1500) for (const y of [3300, 2900, 2500, 2100, 1700]) if (Cam.see(2200, y, 300)) H2.push([D.wallA(y) + 20, y, 200, '#ff9fe0', 0.6], [D.wallB(y - 180) - 20, y - 180, 200, '#9fe8ff', 0.6]); for (const q of H2) q[4] *= 0.3 + st.dk * 0.75; SEA.dark(st.dk, H2.filter(q => Cam.see(q[0], q[1], q[2])).slice(0, 14)); }
    if (G.mode !== 'play' || st.phase === 'dock' || st.phase === 'drop' || st.phase === 'home') return; const pl = D.plan(st), say = (id, w, s) => HUD.prompt(id, w, s, { at: id ? [b.x, b.y - 96] : [p.x, p.y - 50] }), g = D.can(st);
    if (st.t < 11 && st.part < 2) { if (st.got < 6) { say(0, ['left', 'right'], 'Swim'); say(1, 'down', 'Lower the bell'); } }
    if (g) say(0, 'act', 'Hold on!'); if (pl.why === 'tug' || pl.why === 'hush' || pl.why === 'jaws' || pl.why === 'idol') say(1, 'act', 'YOINK!'); else if (pl.why === 'eel' && Math.abs(p.y - e.ly) < 130) say(1, 'act', 'YOINK!'); else if (pl.why === 'air' && p.air < 0.45) say(0, 'up', 'Breathe!'); if (st.phase === 'chase' && !st.crust.broken && b.y < st.crust.y + 330 && !(pl.why === 'eel')) say(1, 'up', 'Ram it!');
    if (pl.why === 'ring' && b.y > 720) HUD.point(st.lid.x, st.lid.y - 78, { id: 0 }); else if (pl.why === 'key' && !p.hold) HUD.point(st.key.x, st.key.y - 30, { id: 0 }); else if (pl.why === 'chest') HUD.point(st.chest.x, st.chest.y - 96, { id: 0 }); else if (pl.idol && !p.hold) HUD.point(pl.idol.x, pl.idol.y - 50, { id: 0 });
  },
  hud(st) { SEA.chip('Gold', `${Math.min(st.got, st.total)}`); if (!st.cut || st.phase !== 'chase') return; const a = st.pip.air, big = hudBig() ? 1.25 : 1, w = 230 * big, x = W / 2 - w / 2, y = 14, low = a < 0.35 && Math.sin(G.clock * 16) > 0; pill(x - 44, y, w + 58, 30 * big, 'left'); ctx.fillStyle = low ? '#ff6a5a' : '#bff0ff'; for (const [dx, dy, r] of [[-27, 17, 7], [-17, 9, 4], [-15, 20, 3]]) { circle(x + dx * big, y + dy * big, r * big); ctx.fill(); } ctx.fillStyle = 'rgba(255,255,255,0.14)'; rr(x, y + 9 * big, w, 12 * big, 6 * big); ctx.fill(); ctx.fillStyle = low ? '#ff6a5a' : a < 0.35 ? '#ffb35c' : '#7fdcff'; rr(x, y + 9 * big, Math.max(10, w * a), 12 * big, 6 * big); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(x + 6, y + 11 * big, Math.max(0, w * a - 12), 2.4); },
};
