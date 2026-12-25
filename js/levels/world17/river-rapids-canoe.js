/* Pip & Bo - 17-2 River Rapids Canoe (rebuilt Dec 2026, team): down a wild river into the picture, seen from behind the canoe.
   Pip kneels on the left with a paddle, Bo on the right. Each stroke turns the canoe away from its own side, so Pip's are
   strong to the right and Bo's to the left (the other way is a slow back-stroke); both forward together is a sprint. The
   action swings the paddle on your own side: crocodile noses, drifting logs, leaping fish, bats. Down ducks under what
   hangs low and scoops water out. Bumps let water in; the third one tips the canoe over and Cappy the capybara rights it.
   The way: the morning river, Crocodile Bend, Red Rock Rapids, the glow-worm cave, the drowned temple where King Croc
   snaps at them, the Big Waterfall (down its face!) and the lagoon at sunset. One river, no stops, no swapping.
   The world is in metres: z down the river, x right of its middle, y up. canoeCourse() lays it out metre by metre (bend,
   height, width, roughness, islands) with things in it (O), fruit (F) and what stands on the banks (N). canoeEye() turns
   that into the picture: strips from far to near. King Croc's lake is a loop of CANOE.loop metres that looks the same
   every time round, so the fight lasts as long as it needs. Every global is prefixed canoe / CANOE. */
'use strict';

const CANOE = { D: 8, F: 800, H: 2.72, HY: 188, far: 128, loop: 120, acc: 15, damp: 3.1, g: 21 };
const CANOE_ZONES = {
  stream: { v: 11.5, title: 'The Morning River' }, swamp: { v: 11.5, title: 'Crocodile Bend' }, canyon: { v: 14.5, title: 'Red Rock Rapids' }, cave: { v: 12.5, title: 'Glow-worm Cave' },
  temple: { v: 12.5, title: 'The Drowned Temple' }, run: { v: 17, title: 'The Big Waterfall!' }, fall: { v: 40 }, lagoon: { v: 10, title: 'Sunset Lagoon' },
};

/* ---------- the river ---------- */
function canoeCourse() {
  const C0 = { cur: [], y: [], w: [], r: [], iw: [], O: [], F: [], N: [], Z: [] }; let y = 0, w = 6;
  const zz = () => C0.cur.length, cell = (k, Y, W2, r, i) => { C0.cur.push(k); C0.y.push(Y); C0.w.push(W2); C0.r.push(r); C0.iw.push(i); };
  // n metres of river. k bend, fall how far it drops, w width at the end, r white water, isle an island in the middle;
  // O: [metres in, kind, x, more]; F: [metres in, how many, x0, x1, height or 'arc', gold]
  const go = (n, o = {}, O = [], F = []) => {
    const z0 = zz(), y0 = y, w0 = w; for (const [dz, k, x, m] of O) C0.O.push(Object.assign({ k, z: z0 + dz, x }, m));
    for (const [dz, num, x0, x1, h = 0, gold = 0] of F) for (let i = 0; i < num; i++) { const u = num > 1 ? i / (num - 1) : 0; C0.F.push({ z: z0 + dz + i * 2.7, x: canoeL(x0, x1, u * u * (3 - 2 * u)), h: h === 'arc' ? 0.5 + Math.sin(u * 3.14) * 2 : h, gold: gold && i === num - 1, k: ['mango', 'banana', 'berry', 'melon', 'star'][(C0.F.length * 7 >> 2) % 5] }); }
    for (let i = 0; i < n; i++) { const u = (i + 1) / n, e = u * u * (3 - 2 * u); y = y0 - (o.fall || 0) * e; w = canoeL(w0, o.w || w0, e); cell((o.k || 0) * Math.sin(u * 3.1416), y, w, o.r || 0, o.isle ? o.isle * Math.sqrt(clamp(Math.min(u * 5, (1 - u) * 4), 0, 1)) : 0); }
  };
  const drop = h => { const n = Math.ceil(h * 0.7) + 1; for (let i = 0; i < n; i++) { y -= h / n; cell(0, y, w, 1, 0); } }, kick = (h = 1) => { const y0 = y; for (const u of [0.12, 0.34, 0.62, 0.88, 1]) cell(0, y0 + h * u, w, 1, 0); y = y0 - 0.5; cell(0, y, w, 1, 0); };
  const zone = k => C0.Z.push({ z: zz(), k });
  const low = (x0 = -20, x1 = 20, m) => Object.assign({ x0, x1 }, m);

  zone('stream');
  go(17, {}, [], [[10, 3, 0, 0]]); drop(2.4);
  go(44, { fall: 0.6 }, [], [[8, 6, 0.4, 2.8], [28, 6, 2.8, -2.6]]);
  go(54, { k: 0.009, fall: 0.8 }, [[10, 'rock', 2.6, { r: 1.2 }], [27, 'rock', -2.7, { r: 1.3 }], [44, 'rock', 1.4, { r: 1 }]], [[12, 3, -2.4, -2.4], [28, 4, 1.6, 2.6], [44, 3, -2, -2]]);
  go(40, { k: -0.008 }, [[24, 'low', 0, low()]], [[6, 4, -1.6, 0], [22, 5, 0, 1.6]]); drop(1.7);
  go(56, { w: 8.4, isle: 2, k: 0.004 }, [[30, 'low', 0, low(-9, -1.6)], [36, 'rock', 6, { r: 1 }], [48, 'pal', 4, { p: 'frog' }]], [[4, 3, -1.5, -5], [14, 10, -5, -5, 0, 1], [18, 4, 5, 3.6]]);
  go(30, { w: 6, k: 0.01 }, [[14, 'log', -1.4, { v: 0.9 }]], [[4, 3, 0, 0]]); kick(1.1);
  go(48, { k: -0.009, fall: 1 }, [[26, 'rock', -3.4, { r: 1.2 }], [38, 'rock', 2.6, { r: 1.3 }]], [[-3, 6, 0, 0, 'arc', 1], [26, 4, 2.6, -1]]);

  zone('swamp');
  go(50, { w: 7, k: 0.007 }, [[30, 'croc', -4.6, {}]], [[4, 5, 0, -1.5], [36, 4, -1, 1.5]]);
  go(46, { k: -0.007 }, [[14, 'croc', 4.8, {}], [34, 'fish', 0, { t: 0 }], [42, 'fish', 0, { t: 1 }]], [[4, 4, 1.5, -1], [26, 6, 0, 2]]);
  go(44, { k: 0.01 }, [[18, 'hippo', 0.6, {}], [38, 'rock', -3, { r: 1.2 }]], [[4, 4, 1.8, 0.6], [18.5, 6, 0.6, 0.6, 'arc', 1]]);
  go(48, { k: -0.011 }, [[12, 'croc', -4.4, {}], [26, 'log', 2.4, { v: -1 }], [40, 'croc', 4.4, {}]], [[8, 4, 1, 2.4], [24, 5, -2, 0]]);
  go(54, { w: 8.6, isle: 1.9 }, [[22, 'low', 0, low(1.4, 9)], [30, 'croc', -6.6, {}], [38, 'pal', -5, { p: 'turtle' }], [46, 'fish', 0, { t: 0 }]], [[3, 3, 0, 4], [12, 10, 4.8, 4.8, 0, 1], [14, 4, -5, -4]]);
  go(46, { w: 6.4, k: 0.009 }, [[10, 'hippo', -2.4, {}], [26, 'hippo', 2.2, {}], [40, 'croc', -4.4, {}]], [[10.5, 5, -2.4, 0, 'arc'], [26.5, 5, 2.2, 1, 'arc', 1]]);
  go(36, { w: 5.6 }, [[14, 'low', 0, low(-20, 0.9, { look: 'trunk' })], [15, 'rock', 4.2, { r: 2.1, look: 'root' }]], [[6, 4, 0, -1.4], [17, 4, -1.4, 0]]); drop(3.2);

  zone('canyon');
  go(46, { fall: 3, r: 1, k: 0.006 }, [[14, 'rock', -2.6, { r: 1.4 }], [27, 'rock', 2.5, { r: 1.4 }], [39, 'rock', -0.6, { r: 1.2 }]], [[4, 3, 0, 1.6], [15, 4, 1.8, -1.4], [38, 3, 2.6, 2.6]]); drop(2.2);
  go(50, { fall: 2.5, r: 1, k: -0.013 }, [[20, 'boulder', 1.8, { r: 1.3 }], [38, 'boulder', -2, { r: 1.3 }]], [[8, 5, 0, -1.8], [26, 5, 0, 2]]);
  go(34, { r: 1, w: 5.4 }, [[22, 'arch', 0, { gap: 2.3 }]], [[8, 9, 0.6, 0]]); kick(1.2);
  go(46, { fall: 2, r: 1, k: 0.012 }, [[3.4, 'reef', 0, {}], [30, 'rock', 2.6, { r: 1.4 }], [40, 'rock', -2.4, { r: 1.3 }]], [[-3, 6, 0, 0, 'arc', 1], [28, 5, -2.4, 1.8]]); drop(2.6);
  go(52, { r: 0.6, w: 7.4 }, [[24, 'whirl', -1.6, {}], [28, 'pal', 5.2, { p: 'parrot' }], [44, 'rock', 2.4, { r: 1.4 }]], [[6, 7, 2.6, 5], [40, 4, -2, -2]]);
  go(44, { fall: 3, r: 1, k: -0.012, w: 5.6 }, [[8, 'log', 0, { v: 1.2 }], [22, 'boulder', -1.8, { r: 1.3 }], [36, 'rock', 2.4, { r: 1.3 }]], [[10, 5, -2, 1.8], [34, 4, -2.4, -1]]);
  go(30, { r: 1 }, [[14, 'arch', 0, { gap: 2 }]], [[4, 8, 0, 0]]); kick(1.3);
  go(40, { fall: 1, r: 1, k: 0.006 }, [[3.4, 'reef', 0, {}]], [[-3, 7, 0, 0, 'arc', 1]]); drop(3);

  zone('cave');
  go(40, { w: 6 }, [[24, 'low', 0, low(-20, -0.1, { look: 'stal' })], [34, 'low', 0, low(0.1, 20, { look: 'stal' })]], [[6, 5, 0, 1.6], [24, 6, 1.6, -1.6]]);
  go(44, { k: 0.012 }, [[12, 'bat', 0, { t: 1 }], [20, 'bat', 0, { t: 0 }], [36, 'rock', 2.4, { r: 1.3, look: 'crys' }]], [[8, 5, 0, -2], [28, 5, -2.4, -1.4]]);
  go(40, { k: -0.013 }, [[8, 'low', 0, low(-20, 20, { look: 'stal' })], [22, 'rock', -2.2, { r: 1.3, look: 'crys' }], [32, 'bat', 0, { t: 0 }], [33, 'bat', 0, { t: 1 }]], [[6, 4, 0, 1.4], [20, 5, 2, 2]]); drop(4.2);
  go(48, { w: 7.6, r: 0.5 }, [[22, 'whirl', 1.8, {}], [30, 'pal', -5, { p: 'glow' }], [42, 'low', 0, low(-20, 0.4, { look: 'stal' })]], [[-2, 5, 0, 0, 0.4], [14, 8, -2.6, -5, 0, 1]]);
  go(44, { w: 5.8, k: 0.012, fall: 2 }, [[10, 'rock', 0, { r: 1.4, look: 'crys' }], [24, 'low', 0, low(-0.1, 20, { look: 'stal' })], [34, 'bat', 0, { t: 1 }], [40, 'bat', 0, { t: 0 }]], [[4, 5, -2.4, -2.4], [24, 6, -2, 1]]);
  go(36, { fall: 1.5, r: 0.6 }, [[16, 'low', 0, low(-20, 20, { look: 'stal' })]], [[4, 9, 0.8, 0, 0, 1]]); drop(3.4);

  zone('temple');
  go(52, { w: 9 }, [[24, 'rock', -4, { r: 1.3, look: 'column' }], [38, 'rock', 4.2, { r: 1.3, look: 'column' }]], [[4, 5, 0, 0], [26, 6, 2, -1.5]]);
  C0.k0 = zz(); for (let i = 0; i < 270; i++) cell(0.0022 * Math.sin(i / 60 * 6.2832), y, 9, 0, 0); C0.k1 = zz();
  zone('run');
  go(44, { fall: 2, r: 1, w: 7, k: 0.006 }, [[16, 'rock', -2.8, { r: 1.5 }], [30, 'rock', 2.6, { r: 1.5 }], [35, 'pal', -3.6, { p: 'monkey' }]], [[4, 5, 0, 2], [24, 5, -1, -3]]);
  go(50, { fall: 3, r: 1, w: 6.4, k: -0.008 }, [[12, 'boulder', -1.2, { r: 1.4 }], [26, 'log', 2, { v: -1.6 }], [38, 'rock', -3, { r: 1.5 }], [42, 'rock', 3, { r: 1.5 }]], [[8, 5, 2.4, 1], [30, 7, 0, 0]]);
  go(34, { fall: 2, r: 1, w: 6 }, [[24, 'rock', -4.3, { r: 2 }], [24, 'rock', 4.3, { r: 2 }]], [[4, 9, 0, 0, 0, 1]]);
  C0.lip = zz(); zone('fall');
  go(250, { w: 8.4, r: 1 }, [[70, 'ledge', -4.4, { r: 2.6 }], [106, 'ledge', 4.2, { r: 2.8 }], [142, 'ledge', 0, { r: 2 }], [182, 'ledge', -4, { r: 2.8 }], [212, 'ledge', 4.4, { r: 2.6 }]], [[44, 5, 0, 2], [66, 7, 2.6, 0.6], [100, 7, -2, -2.4], [134, 8, -3.6, 3], [176, 8, 2.6, 0], [206, 9, -2, -1, 0, 1]]);
  C0.foot = zz(); y -= 60; zone('lagoon');
  go(150, { w: 13 }, [], [[24, 6, 0, -3], [44, 7, -3, 3], [66, 7, 3, 0], [90, 6, 0, 0, 0, 1]]); C0.end = zz() - 26;
  go(120, { w: 40 });
  C0.O.sort((a, b) => a.z - b.z); C0.F.sort((a, b) => a.z - b.z); C0.n = zz(); C0.total = C0.F.reduce((a, f) => a + (f.gold ? 5 : 1), 0); canoeDress(C0); return C0;
}
const canoeL = (a, b, u) => a + (b - a) * u;
const canoeA = (A, z) => { const i = clamp(Math.floor(z), 0, A.length - 2), u = clamp(z - i, 0, 1); return A[i] + (A[i + 1] - A[i]) * u; };
function canoeZone(C0, z) { let k = 0; for (let i = 0; i < C0.Z.length; i++) if (z >= C0.Z[i].z) k = i; return C0.Z[k]; }
// the water's height at z now: the river's own fall, and waves where it is rough
const canoeSurf = (st, z, t = st.t) => canoeA(st.C.y, z) + canoeA(st.C.r, z) * (Math.sin(z * 0.62 + t * 2.2) * 0.17 + Math.sin(z * 0.27 - t * 1.7) * 0.13) + Math.sin(z * 0.35 + t * 1.6) * 0.035;
const canoeSeat = (st, k) => st.c.x + (k ? 0.52 : -0.52);

(() => {
  const rows = 18, cols = 32;
  Object.assign(LEVELS.find(l => l.name === 'River Rapids Canoe'), {
    kind: 'team', drawn: true, loadScene: 'w17jungle', mode: 'canoe', ownStep: true, noFalls: true, recordName: 'River Rapids Canoe 2', music: 'rapids', theme: { scene: '', stoneLook: 'none', life: '', motes: '' },
    act: { label: 'whack' }, jobs: {
      pip: { title: 'Left paddle', act: 'swing the paddle', legend: '<kbd>A</kbd><kbd>D</kbd> paddle and steer <kbd>W</kbd> forward <kbd>S</kbd> duck, scoop water out', howTo: ['Your strokes turn the canoe right. Bo\'s turn it left.'] },
      bo: { title: 'Right paddle', act: 'swing the paddle', legend: '<kbd>A</kbd><kbd>D</kbd> paddle and steer <kbd>W</kbd> forward <kbd>S</kbd> duck, scoop water out', howTo: ['Your strokes turn the canoe left. Pip\'s turn it right.'] },
    }, jobOf: ['pip', 'bo'],
    tip: 'One canoe, one paddle each! Pull the same way for a sharp turn, and both go forward for a sprint.',
    switches: {}, signs: [], map: Array.from({ length: rows }, (_, y) => (y === 15 ? '..1.2'.padEnd(cols, '.') : '.'.repeat(cols))),
  });
})();

Object.assign(Sfx.extra, {
  canoeStroke(p) { this.noise(0.15, { f: 620 * p, to: 260, vol: 0.05 }); this.tone(210 * p, 0.1, 'sine', 0.035, 130); },
  canoeSwing(p) { this.noise(0.13, { f: 800 * p, to: 2200, vol: 0.06 }); },
  canoeWhack(p) { this.tone(190 * p, 0.12, 'square', 0.06, 90); this.noise(0.09, { f: 1800, to: 500, vol: 0.12 }); this.tone(880 * p, 0.14, 'triangle', 0.05, 1400, 0.05); },
  canoeFruit(p) { this.tone(880 * p, 0.05, 'triangle', 0.045); this.tone(1320 * p, 0.08, 'triangle', 0.035, null, 0.04); },
  canoeGold() { [988, 1319, 1568, 1976].forEach((f, i) => this.tone(f, 0.09, 'triangle', 0.045, null, i * 0.05)); },
  canoeBump() { this.tone(110, 0.26, 'sine', 0.17, 52); this.noise(0.2, { f: 700, to: 120, vol: 0.14 }); },
  canoeScrape() { this.noise(0.12, { f: 420, to: 200, vol: 0.06 }); }, canoeBonk() { this.tone(320, 0.1, 'square', 0.05, 150); this.tone(150, 0.16, 'sine', 0.1, 80, 0.03); },
  canoeSplash(p = 1) { this.noise(0.5, { f: 1000 * p, to: 160, vol: 0.15 }); this.tone(200 * p, 0.25, 'sine', 0.05, 70); },
  canoeScoop(p) { this.noise(0.12, { f: 500 * p, to: 1200, vol: 0.05 }); this.tone(330 * p, 0.09, 'sine', 0.03, 520); },
  canoeTip() { this.noise(0.8, { f: 700, to: 120, vol: 0.2 }); [440, 350, 280, 210].forEach((f, i) => this.tone(f, 0.12, 'sine', 0.06, f * 0.7, 0.1 + i * 0.12)); },
  canoeCappy() { [392, 523, 659].forEach((f, i) => this.tone(f, 0.1, 'triangle', 0.06, null, i * 0.07)); this.noise(0.3, { f: 500, to: 1400, vol: 0.08 }); },
  canoeCroc() { this.tone(150, 0.2, 'sawtooth', 0.04, 110); }, canoeSnap() { this.noise(0.09, { f: 2400, to: 400, vol: 0.17 }); this.tone(130, 0.18, 'square', 0.06, 60); },
  canoeRoar() { this.tone(120, 1, 'sawtooth', 0.09, 58); this.tone(84, 1.1, 'square', 0.04, 46); this.noise(0.9, { f: 600, to: 130, vol: 0.16 }); },
  canoeHippo() { this.tone(98, 0.3, 'sine', 0.13, 180); this.tone(260, 0.22, 'triangle', 0.05, 620, 0.06); }, canoeRock() { this.tone(70, 0.6, 'sine', 0.13, 40); this.noise(0.5, { f: 400, to: 90, vol: 0.14 }); },
  canoeWhee() { this.tone(340, 1.4, 'triangle', 0.05, 1200); this.noise(2.2, { f: 500, to: 1800, vol: 0.12 }); }, canoeLip() { this.tone(660, 0.7, 'sine', 0.05, 200); },
  canoeBig() { this.noise(1.3, { f: 900, to: 80, vol: 0.26 }); this.tone(70, 0.9, 'sine', 0.22, 34); }, canoePal(p) { [659, 784, 1047].forEach((f, i) => this.tone(f * p, 0.08, 'triangle', 0.05, null, i * 0.06)); },
  canoeFalls() { this.noise(0.5, { f: 240, to: 200, vol: 0.05 }); },
});

SONGS.rapids = {
  bpm: 146, vol: 0.18, root: 48, scale: 'mixo', form: ['A', 'A2', 'B', 'A', 'C', 'B'],
  inst: { lead: 'whistle', bass: 'bass', arp: 'marimba', pad: 'softpad', comp: 'pizz' }, oct: { lead: 1 },
  bass: '0 . 0 . 4 0 . 6', comp: '. x . x x . x .', arp: '0 4 2 4 7 4 2 4 0 4 2 5 7 5 4 2',
  drums: { k: 'x...x..xx...x...', D: 'x.xx.xx.x.xx.xxx', e: '..x..x....x..x.x', z: 'x.x.xxx.x.x.xxx.' },
  sec: {
    A: { ch: [0, 6, 3, 0], lead: ['7 . 7 9 11 . 9 7', '6 . 6 8 10 - 8 .', '5 . 7 9 10 . 9 7', '7 4 5 4 0 - . .'] },
    A2: { ch: [0, 6, 3, [4, 0]], lead: ['11 . 9 7 9 11 14 -', '13 . 11 10 8 - 6 .', '10 12 10 9 7 5 7 -', '8 6 4 6 7 - . .'] },
    B: { ch: [3, 4, 0, 6], lead: ['10 - 10 12 14 - 12 10', '11 - 9 11 13 - 11 8', '14 . 12 11 9 . 7 9', '10 - 8 6 8 - . .'], drums: { k: 'x...x...x...x...', D: 'xxx.xx.xxxx.xx.x', e: '..x.x.x...x.x.xx', z: 'xxxxxxxxxxxxxxxx' } },
    C: { ch: [0, 0, 6, 6], lead: ['0 . 4 . 7 . 4 .', '0 . 4 5 7 - - .', '6 . 3 . 8 . 6 .', '6 8 10 8 6 - - .'], drums: { D: 'x..x..x.x..x..x.', t: 'x..x..x.x..x.xxx', k: 'x.......x.......' } },
  },
};

/* ---------- the ride ---------- */
const canoeAt = k => (k ? 1.12 : 1);
// a spot of the river on the screen, from the last picture's eye: [x, y, px a metre]
function canoePx(st, x, y, z) { const e = st.eye; if (!e) return [480, 400, 60]; const d = Math.max(1.6, z - e.z), s = CANOE.F / d; return [480 + (x + canoeOff(e, d) - e.x) * s, e.hy + (e.y - y) * s, s]; }
const canoeOff = (e, d) => { const i = clamp(d, 0, 158), j = Math.floor(i); return e.off[j] + ((e.off[j + 1] || e.off[j]) - e.off[j]) * (i - j); };
function canoeSpill(st, x, y, k = 1) { FX.splash(x, y, k, '#d8f6ff'); }
function canoeBump(st, dir, o = {}) {
  const c = st.c; if (c.safe > 0 || st.tip > 0) return false; c.safe = 1.35; c.vx = dir * (o.push || 6.5); c.v *= o.slow || 0.45; c.wob = 1; c.wobD = dir; st.bumps++; st.oops = 0.9;
  const [X, Y] = canoePx(st, c.x, c.y, c.z + 1.4); Sfx.play('canoeBump'); FX.hit(X - dir * 60, Y - 20, { k: 0.8, col: '#ffffff' }); canoeSpill(st, X, Y, 1.4);
  if (canoeZone(st.C, c.z).k !== 'fall') { st.water++; if (st.water >= 3) canoeTip(st); } else canoeLose(st, 3); return true;
}
function canoeLose(st, n) { const k = Math.min(n, st.fruit); st.fruit -= k; const [X, Y] = canoePx(st, st.c.x, st.c.y, st.c.z); for (let i = 0; i < k + 2; i++) fxAdd({ kind: 'dot', x: X, y: Y - 40, vx: _fxR(-200, 200), vy: _fxR(-330, -160), life: 0.9, col: ['#ffb52e', '#ff6b4a', '#ffe14d'][i % 3], size: 5, grav: 800 }); }
function canoeTip(st) { st.tip = 2; st.water = 0; st.tips++; st.c.v = 2; canoeLose(st, 5); Sfx.play('canoeTip'); fxShake(0.4); for (const q of st.q) { q.duck = 0; q.sw = 0; q.stun = 0; } }
function canoeStun(st, q, s, why) { if (q.stun > 0 || q.safe > 0) return; q.stun = s; q.why = why; q.safe = s + 1; st.ouch++; const [X, Y] = canoePx(st, canoeSeat(st, q.k), st.c.y + 0.8, st.c.z); Sfx.play('canoeBonk'); FX.word('Bonk!', X, Y - 40, '#fff2c4', 22); FX.sparks(X, Y - 20, 10, '#fff0a8'); fxShake(0.16); }
// a hero's paddle meets something: stars where it was
function canoeWhackFx(st, q, x, y, z, word) { const [X, Y] = canoePx(st, x, y, z); st.whacks++; Sfx.play('canoeWhack', canoeAt(q.k)); FX.hit(X, Y, { k: 0.75, col: '#ffe9a0', dir: q.k ? -0.7 : -2.4 }); FX.word(word || 'Bop!', X, Y - 34, PCOL[q.k], 24); q.hit = 0.25; q.joy = 1; }
// does this hero's swing reach that spot?
const canoeReach = (st, q, x, z) => q.sw > 0.04 && q.sw < 0.3 && z - st.c.z < 7.4 && z - st.c.z > -1.5 && (q.k ? x - st.c.x > -0.8 : x - st.c.x < 0.8) && Math.abs(x - st.c.x) < 4.8;
function canoeTick(st, dt) {
  const C0 = st.C, c = st.c, K = CANOE, zn = canoeZone(C0, c.z), Z = CANOE_ZONES[zn.k]; st.t += dt; st.oops = Math.max(0, st.oops - dt); st.pop = Math.max(0, st.pop - dt * 3); c.safe = Math.max(0, c.safe - dt); c.wob = Math.max(0, c.wob - dt * 1.4);
  if (zn !== st.zn) { st.zn = zn; if (Z.title && st.t > 0.4) st.say = [Z.title, 0.35]; }
  if (st.say && (st.say[1] -= dt) < 0) { HUD.chapter(st.say[0]); st.say = null; }
  if (st.done) { st.done += dt; c.v = Math.max(0, c.v - dt * 7.5); c.x += (0 - c.x) * dt * 1.2; st.sprint = false; if (st.done > 0.7 && Math.floor(st.done * 5) !== Math.floor((st.done - dt) * 5)) { const x = _fxR(120, 840), y = _fxR(60, 210), q = ['#ff6b5a', '#ffd23f', '#5fcf8a', '#5b9fff', '#ff9fd0'][Math.floor(st.done * 5) % 5]; FX.ring(x, y, 70, q, 5, 0.5); FX.sparks(x, y, 22, q); FX.flash(x, y, 40, '#fff6d8'); Sfx.play('canoeFruit', _fxR(0.7, 1.3)); } c.z += c.v * dt; c.y = canoeSurf(st, c.z); if (st.done > 3.1 && !st.over) { st.over = true; levelClear(); } return; }
  // hands and paddles
  let turn = 0, push = 0, ups = 0; const free = st.tip <= 0 && !st.lipT && zn.k !== 'fall';
  st.q.forEach((q, k) => {
    const p = G.players[k], inp = p.input, tap = p.pendingAct; p.pendingAct = false; p.pendingJump = false; q.stun = Math.max(0, q.stun - dt); q.safe = Math.max(0, q.safe - dt); q.hit = Math.max(0, q.hit - dt); q.joy = Math.max(0, (q.joy || 0) - dt); q.cd -= dt; if (q.sw > 0) { q.sw += dt; if (q.sw > 0.42) q.sw = 0; }
    const able = q.stun <= 0 && st.tip <= 0 && st.t > 0.3, L = able && inp.left && !inp.right, R = able && inp.right && !inp.left, U = able && (inp.up || inp.jump), D = able && inp.down && !(L || R || U && !inp.down) && free; q.duck = clamp(q.duck + (D ? 9 : -7) * dt, 0, 1); q.down = D;
    if (able && tap && q.cd <= 0 && !D) { q.sw = 0.001; q.cd = 0.5; Sfx.play('canoeSwing', canoeAt(k)); }
    const good = k ? L : R, bad = k ? R : L; let w = 0; if (q.duck < 0.5) { if (good) { turn += k ? -1 : 1; push += 0.3; w = 1; } else if (bad) { turn += k ? 0.62 : -0.62; push -= 0.55; w = -1; } if (U) { ups++; push += good || bad ? 0.4 : 1; w = w || 1; } }
    q.w += (w - q.w) * Math.min(1, dt * 12); if (Math.abs(w) > 0 && free) { const was = Math.floor(q.ph); q.ph += dt * (U ? 2.5 : 2) * (w > 0 ? 1 : -1); if (Math.floor(q.ph) !== was) { Sfx.play('canoeStroke', canoeAt(k)); st.strokes++; q.moved = true; const [X, Y] = canoePx(st, c.x + (k ? 1.6 : -1.6), c.y, c.z + 0.6); FX.splash(X, Y, 0.3, '#e8fbff'); } }
    // scooping water out
    if (D && q.duck > 0.8) { q.moved2 = true; if (st.water > 0) { const was = st.water; st.water = Math.max(0, st.water - dt * 0.55); q.sc = (q.sc || 0) + dt; if (q.sc > 0.32) { q.sc = 0; Sfx.play('canoeScoop', canoeAt(k)); const [X, Y] = canoePx(st, canoeSeat(st, k), c.y + 0.6, c.z); for (let i = 0; i < 7; i++) fxAdd({ kind: 'drop', x: X, y: Y, vx: (k ? 1 : -1) * _fxR(90, 260), vy: _fxR(-260, -120), life: 0.6, col: '#bfeeff', size: _fxR(2, 4), grav: 700 }); } if (Math.ceil(was) !== Math.ceil(st.water)) Sfx.play('canoePal', 1.1); } }
  });
  st.sprint = ups === 2 && free; const heavy = 1 - Math.min(2, st.water) * 0.09;
  // the current, the strokes and the bend
  const calm = st.king && st.king.s !== 'gone' ? 12.5 : Z.v; let vt = (calm + push * 2.1 + (st.sprint ? 3.2 : 0)) * heavy; if (st.tip > 0) vt = 1.6; if (zn.k === 'fall') vt = Z.v; if (st.t < 0.9) vt = 0;
  c.v += (vt - c.v) * Math.min(1, dt * (zn.k === 'fall' ? 1.4 : vt > c.v ? 1.7 : 1.1));
  const bend = canoeA(C0.cur, c.z), grip = c.air > 0.35 && zn.k !== 'fall' ? 0.25 : 1; c.vx += (turn * K.acc * grip * heavy * (zn.k === 'fall' ? 1.5 : 1) - bend * c.v * c.v * 1.25) * dt; c.vx -= c.vx * K.damp * dt; if (st.tip > 0) c.vx *= 1 - dt * 3; c.x += c.vx * dt; c.lean += (turn - c.lean) * Math.min(1, dt * 7);
  // over the edge: time holds its breath
  if (zn.k === 'run' && c.z > C0.lip - 1.5 && !st.lipT) { st.lipT = 0.001; Sfx.play('canoeLip'); c.v = 2; } if (st.lipT) { st.lipT += dt; if (st.lipT < 1.15) { c.v = 1.1; c.x += (0 - c.x) * dt * 2; c.vx *= 0.9; } else if (!st.fell) { st.fell = true; c.v = 16; c.z = C0.lip + 0.1; Sfx.play('canoeWhee'); fxShake(0.3); Cam.punch(0.06); } }
  const z0 = c.z; c.z += c.v * dt; c.dist += c.v * dt;
  // banks and islands
  const w = canoeA(C0.w, c.z) - 1.15, iw = canoeA(C0.iw, c.z) + 1.1; if (Math.abs(c.x) > w) { const s = Math.sign(c.x); if (c.vx * s > 1.2 && st.t - (st.scr || 0) > 0.3) { st.scr = st.t; Sfx.play('canoeScrape'); const [X, Y] = canoePx(st, c.x + s, c.y, c.z); FX.splash(X, Y, 0.6, '#e8fbff'); fxShake(0.05); } c.x = s * w; c.vx = -c.vx * 0.35; c.v *= 1 - dt * 0.9; }
  if (iw > 1.2 && Math.abs(c.x) < iw) { const s = c.x < 0 || (c.x === 0 && c.vx < 0) ? -1 : 1; if (iw - Math.abs(c.x) > 0.7 && canoeA(C0.iw, c.z - 2) < 0.8) canoeBump(st, s, { push: 5 }); c.x += s * Math.min(iw - Math.abs(c.x), dt * 9); if (c.vx * s < 0) c.vx = 0; }
  // up and down: it follows the water, and leaves it over a lip or a kicker
  const gy = canoeSurf(st, c.z), was = c.y; if (zn.k === 'fall') { c.y = gy; c.air = 1; c.vy = 0; }
  else if (c.air <= 0) { const vy = (gy - c.gy0) / dt; if (vy < c.vy - 26 * dt * 3 && c.vy > gy - c.gy0 && c.v > 5 && (c.vy - vy) > 3.4) { c.air = 0.001; c.y += c.vy * dt; } else { c.y = gy; c.vy += (clamp(vy, -9, 7.5) - c.vy) * Math.min(1, dt * 26); } }
  if (c.air > 0 && zn.k !== 'fall') { c.air += dt; c.vy -= K.g * dt; c.y += c.vy * dt; if (c.y <= gy) { const hard = clamp(-c.vy / 11, 0.25, 1.3) * (c.air > 0.2 ? 1 : 0.4); c.y = gy; c.air = 0; c.vy = 0; c.sq = hard; if (hard > 0.3) { const [X, Y] = canoePx(st, c.x, c.y, c.z); for (const s of [-1, 1]) FX.splash(X + s * 90, Y, 1.1 * hard, '#ecfcff'); FX.ring(X, Y, 150 * hard, 'rgba(255,255,255,0.8)', 6, 0.4); Sfx.play('canoeSplash', 1.3 - hard * 0.3); fxShake(0.12 * hard); Cam.punch(0.03 * hard); } } }
  c.gy0 = gy; c.sq = Math.max(0, c.sq - dt * 3.4); c.pitch += (clamp((c.air > 0 ? c.vy * 0.03 : (canoeSurf(st, c.z + 2) - gy) * 0.35), -0.5, 0.4) - c.pitch) * Math.min(1, dt * 8); void was; void z0;
  // tipped over: a dunking, then Cappy
  if (st.tip > 0) { const a = st.tip; st.tip -= dt; if (a > 0.95 && st.tip <= 0.95) { Sfx.play('canoeCappy'); const [X, Y] = canoePx(st, c.x, c.y, c.z); FX.splash(X, Y, 2, '#e8fbff'); } if (st.tip <= 0) { st.tip = 0; c.safe = 2.6; c.sq = 0.8; } }
  // fruit
  for (let i = st.fi; i < C0.F.length; i++) { const f = C0.F[i]; if (f.z < c.z - 2.5) { if (i === st.fi) st.fi++; continue; } if (f.z > c.z + 2.5) break; if (f.got || Math.abs(f.z - c.z) > 1.7 || Math.abs(f.x - c.x) > 1.75 || Math.abs(f.h - (c.y - canoeA(C0.y, c.z))) > 2) continue; canoeGet(st, f); }
  for (let i = st.loot.length; i--;) { const f = st.loot[i]; f.t += dt; f.x += f.vx * dt; f.vx *= 1 - dt; f.h = Math.max(0, f.h + f.vh * dt); f.vh -= 18 * dt; if (f.z < c.z - 3) { st.loot.splice(i, 1); continue; } if (Math.abs(f.z - c.z) < 1.6 && Math.abs(f.x - c.x) < 1.9 && f.h < 2.6 && f.t > 0.3) { canoeGet(st, f); st.loot.splice(i, 1); } }
  if (st.tip <= 0) for (const L of [C0.O, st.D]) for (let i = L === C0.O ? st.oi : 0; i < L.length; i++) { const o = L[i], dz = o.z - c.z; if (dz < -4) { if (L === C0.O && i === st.oi) st.oi++; else if (L === st.D) L.splice(i--, 1); continue; } if (dz > 75 && L === C0.O) break; canoeThing(st, o, dz, dt); }
  canoeKing(st, dt);
  // down the face of the falls and into the lagoon
  if (zn.k === 'fall' && c.z > C0.foot - 6) { st.landed = true; c.z = C0.foot + 3; c.v = 13; c.y = canoeSurf(st, c.z) + 5.5; c.vy = -9; c.air = 0.3; c.gy0 = canoeSurf(st, c.z); c.x *= 0.5; st.white = 1; Sfx.play('canoeBig'); fxShake(0.6); st.cam = null; }
  st.white = Math.max(0, (st.white || 0) - dt * 1.6);
  if (c.z >= C0.end) { st.done = 0.001; st.won = true; Sfx.play('canoeGold'); HUD.chapter('Home in one piece!'); }
}
function canoeGet(st, f) { f.got = true; const n = f.gold ? 5 : 1, now = st.t; st.fruit += n; st.pop = 1; st.run = now - (st.runT || -9) < 0.9 ? Math.min(14, (st.run || 0) + 1) : 0; st.runT = now; const [X, Y, s] = canoePx(st, f.x, canoeA(st.C.y, f.z) + f.h + 0.4, Math.max(f.z, st.c.z)); Sfx.play(f.gold ? 'canoeGold' : 'canoeFruit', 1 + st.run * 0.045); FX.glint(X, Y, '#fff6c8', f.gold ? 22 : 13); if (f.gold) { FX.word('+5', X, Y - 20, '#ffd23f', 28); FX.ring(X, Y, 60, '#ffe27a', 5); } void s; }
// what lies, swims, hangs and leaps along the way
function canoeThing(st, o, dz, dt) {
  const c = st.c, near = Math.abs(dz) < (o.r || 1) * 0.8 + 1.25, dx = o.x - c.x, up = c.y - canoeA(st.C.y, c.z), side = dx < 0 ? 0 : 1; o.t2 = (o.t2 || 0) + dt;
  const whacker = () => st.q.find(q => canoeReach(st, q, o.x, o.z));
  if (o.k === 'rock' || o.k === 'boulder' || o.k === 'ledge') {
    if (o.k === 'boulder' && !o.s && dz < 44) { o.s = 'fall'; o.t = 0; Sfx.play('canoeRock'); } if (o.s === 'fall') { o.t += dt; if (o.t > 0.85) { o.s = 'in'; const [X, Y] = canoePx(st, o.x, canoeA(st.C.y, o.z), o.z); FX.splash(X, Y, 1.6, '#ffffff'); FX.ring(X, Y, 40, '#ffffff', 4); Sfx.play('canoeSplash', 0.8); fxShake(0.12); } return; }
    if (near && Math.abs(dx) < o.r + 0.85 && up < (o.k === 'ledge' ? 9 : 1.1)) canoeBump(st, dx > 0 ? -1 : 1); else if (!o.near && dz < 0.5 && Math.abs(dx) < o.r + 1.9 && c.safe <= 0) { o.near = true; const [X, Y] = canoePx(st, o.x - Math.sign(dx) * o.r, c.y, c.z + 1); FX.splash(X, Y, 0.7, '#ffffff'); }
  } else if (o.k === 'arch') { if (near && Math.abs(c.x) > o.gap - 0.75) canoeBump(st, c.x > 0 ? -1 : 1); }
  else if (o.k === 'reef') { if (Math.abs(dz) < 1.6 && up < 0.45) canoeBump(st, c.x > 0 ? -0.4 : 0.4, { slow: 0.6 }); else if (dz < -1.7 && !o.s) { o.s = 1; if (c.safe <= 0) { const [X, Y] = canoePx(st, c.x, c.y, c.z); FX.word('Over it!', X, Y - 130, '#fff2c4', 26); } } }
  else if (o.k === 'low') { if (Math.abs(dz) < 0.9 && !o.done && up < 2.4) { for (const q of st.q) { const x = canoeSeat(st, q.k); if (x > o.x0 && x < o.x1 && q.duck < 0.55) canoeStun(st, q, 1.1, 'branch'); else if (x > o.x0 && x < o.x1 && !o['ok' + q.k]) o['ok' + q.k] = 1; } } if (dz < -1) o.done = true; }
  else if (o.k === 'log') {
    if (o.s === 'off') { o.x += o.vx * dt; o.h = Math.max(0, (o.h || 0) + (o.vh = (o.vh || 0) - 18 * dt) * dt); o.a = (o.a || 0) + dt * 7 * Math.sign(o.vx); return; }
    if (o.come) o.z -= o.come * dt; if (dz < 48) { o.x += (o.v || 0) * dt; const w = canoeA(st.C.w, o.z) - 2.4; if (Math.abs(o.x) > w) { o.x = Math.sign(o.x) * w; o.v = -(o.v || 0); } }
    const q = Math.abs(dx) < 4.4 && whacker(); if (q) { o.s = 'off'; o.vx = (q.k ? 1 : -1) * 9; o.vh = 6; canoeWhackFx(st, q, o.x, canoeA(st.C.y, o.z) + 0.4, o.z); return; }
    if (Math.abs(dz) < 1.5 && Math.abs(dx) < 2.5 && up < 0.8) { canoeBump(st, dx > 0 ? -1 : 1, { push: 4 }); o.s = 'off'; o.vx = Math.sign(dx || 1) * 5; }
  } else if (o.k === 'croc') {
    if (o.s === 'out') { o.t += dt; return; } if (dz < 34 && !o.s) { o.s = 'swim'; Sfx.play('canoeCroc'); }
    if (o.s === 'swim') { const v = 2.5; o.x += clamp(c.x + side * 0 + (dx > 0 ? 1.3 : -1.3) - o.x, -v * dt, v * dt); o.open = clamp((13 - dz) / 6, 0, 1); }
    const q = dz < 7 && whacker(); if (q) { o.s = 'out'; o.t = 0; canoeWhackFx(st, q, o.x, canoeA(st.C.y, o.z) + 0.5, o.z); for (let i = 0; i < 2; i++) canoeLoot(st, o.x, o.z + 8 + i * 3); return; }
    if (Math.abs(dz) < 1.7 && Math.abs(dx) < 2.1 && up < 1.2 && c.safe <= 0) { Sfx.play('canoeSnap'); canoeBump(st, dx > 0 ? -1 : 1, { push: 4 }); o.s = 'out'; o.t = 0; }
  } else if (o.k === 'hippo') { if (dz < 60 && !o.s) o.s = 'nap'; if (Math.abs(dz) < 1.5 && Math.abs(dx) < 2.3 && up < 1 && o.s !== 'boing') { o.s = 'boing'; o.t = 0; c.vy = 8.6; c.air = 0.001; c.y += 0.3; c.v = Math.max(c.v, 12); Sfx.play('canoeHippo'); const [X, Y] = canoePx(st, c.x, c.y, c.z); FX.splash(X, Y, 1.4, '#e8fbff'); FX.word('Boing!', X, Y - 120, '#ffc4d8', 28); st.boings++; } if (o.t !== undefined) o.t += dt; }
  else if (o.k === 'fish' || o.k === 'bat') {
    const T = 1.05; if (!o.s && dz < 9) { o.s = 'leap'; o.t = 0; Sfx.play(o.k === 'bat' ? 'canoeSwing' : 'canoeSplash', 1.5); o.k2 = o.k === 'bat' ? 1 : 0; o.tg = o.who === undefined ? canoeWho(o) : o.who; } if (o.s === 'leap') { o.t += dt; const q = st.q[o.tg]; if (o.t > T * 0.42 && q.sw > 0.04 && q.sw < 0.32) { o.s = 'off'; o.t = 0; canoeWhackFx(st, q, c.x + (o.tg ? 1.6 : -1.6), c.y + 1.6, c.z + 0.6, 'Ping!'); canoeLoot(st, c.x, c.z + 14); return; } if (o.t > T) { if (q.duck > 0.4) { o.s = 'over'; o.t = 0; } else { o.s = 'bit'; o.t = 0; canoeStun(st, q, 1.15, o.k); if (q.stun <= 0) o.s = 'over'; } } } else if (o.s) { o.t += dt; o.z = Math.max(o.z, c.z - 1); if (o.t > 1.2) o.z = c.z - 9; }
  } else if (o.k === 'whirl') { const d = Math.hypot(dx, dz * 0.8); if (d < 6.5 && up < 0.8 && c.safe <= 0) { c.vx += dx / Math.max(1.4, Math.abs(dx)) * (6.5 - d) * 3.1 * dt; if (d < 1.5 && !o.s) { o.s = 1; c.twirl = 1; c.safe = 1.6; c.v = 5; Sfx.play('canoeWhee'); const [X, Y] = canoePx(st, c.x, c.y, c.z); FX.word('Whoa!', X, Y - 130, '#bff4ff', 28); st.ouch++; } } }
  else if (o.k === 'pal') { if (!o.s && Math.abs(dz) < 2 && Math.abs(dx) < 2.3) { o.s = 'on'; st.pals.push({ p: o.p, t: st.t }); st.fruit += 3; const [X, Y] = canoePx(st, o.x, c.y, c.z + 1); Sfx.play('canoePal', 1); FX.word('All aboard!', X, Y - 60, '#c4ffb0', 24); FX.ring(X, Y, 60, '#c4ffb0', 5); } }
  else if (o.k === 'wave') { o.z -= 9 * dt; if (Math.abs(dz) < 1.2 && !o.s) { o.s = 1; const [X, Y] = canoePx(st, c.x, c.y, c.z + 1); if (st.sprint || c.v > 16.4) { c.vy = 8.4; c.air = 0.001; c.y += 0.3; Sfx.play('canoeWhee'); FX.word('Over it!', X, Y - 120, '#fff2c4', 28); FX.splash(X, Y, 1.6, '#ffffff'); } else { canoeBump(st, 0, { slow: 0.4 }); FX.splash(X, Y - 60, 3, '#ffffff'); } } }
}
const canoeWho = o => o.t ? 1 : 0;
function canoeLoot(st, x, z, gold) { st.loot.push({ x, z, h: 0.4, vh: _fxR(4, 7), vx: _fxR(-1.6, 1.6), t: 0, gold, k: ['mango', 'banana', 'berry', 'melon', 'star'][Math.floor(Math.random() * 5)] }); }
/* King Croc: swims backwards in front of them, eyes one side, opens wide and snaps. The hero on that side bops his nose as
   he comes. In between he flicks logs at them and slaps up a wave (sprint over it). The last bite takes both paddles. */
const CANOE_KING = ['snapL', 'snapR', 'logs', 'snapR', 'snapL', 'wave', 'snapL', 'snapR', 'big'];
function canoeKing(st, dt) {
  const C0 = st.C, c = st.c, K = CANOE; let k = st.king;
  if (!k) { if (c.z < C0.k0 - 6 || c.z > C0.k1 - 20) return; k = st.king = { s: 'rise', t: 0, x: 0, d: 30, n: 0, hits: 0, open: 0, bump: 0, side: 0 }; Sfx.play('canoeRoar'); fxShake(0.4); st.say = ['King Croc!', 0.5]; }
  if (k.s === 'gone') return; k.t += dt; k.bump = Math.max(0, k.bump - dt * 0.6); k.hurt = Math.max(0, (k.hurt || 0) - dt);
  if (k.s !== 'flee' && c.z >= C0.k0 + K.loop + 8) { c.z -= K.loop; for (const L of [st.D, st.loot, st.wake]) for (const o of L) o.z -= K.loop; }
  const next = () => { const a = CANOE_KING[k.n % CANOE_KING.length]; k.t = 0; k.got = [0, 0]; if (a === 'logs') { k.s = 'logs'; k.m = 0; } else if (a === 'wave') { k.s = 'wave'; k.m = 0; } else { k.s = 'aim'; k.big = a === 'big'; k.side = k.big ? 0 : a === 'snapL' ? -1 : 1; Sfx.play('canoeCroc'); } };
  const to = (x, d, r) => { k.x += (x - k.x) * Math.min(1, dt * r); k.d += (d - k.d) * Math.min(1, dt * r); }, quick = Math.max(0.72, 1 - k.hits * 0.05);
  if (k.s === 'rise') { k.open = Math.sin(clamp((k.t - 0.7) / 1.2, 0, 1) * 3.14); to(0, 14, 1.6); if (k.t > 2.5) next(); }
  else if (k.s === 'aim') { const T = (k.big ? 1.5 : 1.05) * quick + 0.15; k.open += ((k.big ? 1.15 : 1) * clamp(k.t / T * 1.4, 0, 1) - k.open) * Math.min(1, dt * 9); to(c.x + k.side * 1.75, k.big ? 12.5 : 11.5, 5); if (st.tip > 0) k.t = 0; if (k.t > T) { k.s = 'lunge'; k.t = 0; Sfx.play('canoeSwing', 0.6); } }
  else if (k.s === 'lunge') {
    const T = k.big ? 0.8 : 0.6; to(c.x + k.side * 1.5, 4.6, 6.4); k.open = 1.1; for (const q of st.q) if (q.sw > 0.04 && q.sw < 0.32 && k.d < 9.4 && (k.big || (k.side < 0) === (q.k === 0)) && !k.got[q.k]) { k.got[q.k] = 1; canoeWhackFx(st, q, k.x + (k.big ? (q.k ? 0.7 : -0.7) : 0), c.y + 1.2, c.z + 4, k.big ? 'Bop!' : 'Bop!'); }
    if (k.big ? k.got[0] && k.got[1] : k.got[0] || k.got[1]) { k.hits++; k.n++; k.t = 0; k.bump = 1; k.hurt = 1; for (let i = 0; i < 5; i++) canoeLoot(st, k.x + _fxR(-2.5, 2.5), c.z + 13 + i * 2.6); if (k.big) { k.s = 'beat'; Sfx.play('canoeRoar'); G.slow = 0.35; fxShake(0.6); Cam.punch(0.1); } else k.s = 'reel'; }
    else if (k.t > T) { if (Math.abs(k.x - c.x) < 2.7) { Sfx.play('canoeSnap'); c.safe = 0; canoeBump(st, k.side ? -k.side : 0, { push: 4, slow: 0.7 }); } k.s = 'chew'; k.t = 0; }
  }
  else if (k.s === 'chew') { k.open = Math.max(0, Math.sin(k.t * 16)) * 0.35; to(c.x * 0.5, 14, 2.6); if (k.t > 1.1) { if (!k.big && !(k.n % 9 === 0)) k.n++; next(); } }
  else if (k.s === 'reel') { k.open = 0.2; to(c.x * 0.4, 15.5, 3.4); if (k.t > 1.2) next(); }
  else if (k.s === 'logs') { k.open = 0; to(0, 24, 2); const at = [0.9, 1.7, 2.5]; if (k.m < 3 && k.t > at[k.m]) { const x = [c.x - 1.8, c.x + 2, c.x][k.m]; st.D.push({ k: 'log', z: c.z + 32, x: clamp(x, -6, 6), v: 0, come: 3, h: 2.4, vh: 3 }); k.m++; k.flick = 1; Sfx.play('canoeSplash', 1.2); } if (k.t > 4.4) { k.n++; next(); } }
  else if (k.s === 'wave') { k.open = 0; to(0, 26, 2); if (!k.m && k.t > 0.9) { k.m = 1; k.flick = 1; st.D.push({ k: 'wave', z: c.z + 30, x: 0 }); Sfx.play('canoeBig'); fxShake(0.3); } if (k.t > 3.2) { k.n++; next(); } }
  else if (k.s === 'beat') { k.open = 0.5 + 0.4 * Math.sin(k.t * 30); to(0, 17, 2); if (k.t > 0.4) G.slow = 1; if (k.t > 0.5 && !k.m2) { k.m2 = 1; for (let i = 0; i < 14; i++) canoeLoot(st, Math.sin(i * 0.9) * 2.6, c.z + 14 + i * 3.4, i % 5 === 4); HUD.say('He bit off more than he could chew!', 3); st.crown = st.t; } if (k.t > 1.7) { k.s = 'flee'; k.t = 0; if (c.z - C0.k0 < 26) { c.z += K.loop; for (const L of [st.D, st.loot, st.wake]) for (const o of L) o.z += K.loop; } } }
  // he turns round, sees where the river goes, and is first over the edge
  else if (k.s === 'flee') { const lipD = C0.lip - c.z; k.d = Math.min(Math.max(k.d + dt * (k.t < 1.5 ? 9 : 3), 14), lipD + 6); k.x += (Math.sin(st.t * 1.4) * 2 - k.x) * dt; k.open = 0; if (k.d >= lipD + 5) { k.over = (k.over || 0) + dt; if (k.over > 0.9) { k.s = 'gone'; } } }
  k.flick = Math.max(0, (k.flick || 0) - dt * 2); st.big2 = k.big;
}
// a canoe at the start of the river (the preview makes its own, and moves it by hand: `demo` keeps the level's lamps and light off the menu)
function canoeFresh() { const C0 = canoeCourse(); return { C: C0, t: 0, c: { z: 6, x: 0, vx: 0, v: 0, y: C0.y[6], vy: 0, gy0: C0.y[6], air: 0, sq: 0, wob: 0, wobD: 1, lean: 0, pitch: 0, safe: 0, twirl: 0, dist: 0 }, q: [0, 1].map(k => ({ k, ph: k * 0.4, w: 0, duck: 0, sw: 0, cd: 0, stun: 0, safe: 0, hit: 0 })), water: 0, tip: 0, tips: 0, fruit: 0, bumps: 0, ouch: 0, whacks: 0, strokes: 0, boings: 0, pals: [], loot: [], D: [], wake: [], fi: 0, oi: 0, pop: 0, oops: 0, zn: C0.Z[0], say: null }; }
MODES.canoe = {
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> paddle and steer <kbd>W</kbd> forward <kbd>S</kbd> duck <kbd>F</kbd> whack', bo: '<kbd>←</kbd><kbd>→</kbd> paddle and steer <kbd>↑</kbd> forward <kbd>↓</kbd> duck <kbd>/</kbd> whack' },
  medals: { bronze: 'Ride the river down to the lagoon', goals: [{ key: 'fruit', gold: 230, silver: 140, more: true, word: 'fruit', words: 'fruit' }, { key: 'time', gold: 210, silver: 280 }, { key: 'ouch', gold: 6, silver: 14, word: 'bump' }] },
  medalValues() { const s = G.mst; return { fruit: s.fruit, ouch: s.bumps + s.ouch }; },
  stats() { const s = G.mst; return [['Fruit in the canoe', String(s.fruit)], ['Friends on board', s.pals.length + ' of 5'], ['Noses bopped', String(s.whacks)], ['Times tipped over', String(s.tips)]]; },
  setup(st, L) {
    for (const row of L.grid) row.fill('.'); Object.assign(st, canoeFresh()); const C0 = st.C;
    for (const p of G.players) Object.assign(p, { alive: false, respawnT: Infinity }); const at = +MODES.canoe.testZ || 0; if (at) { st.c.z = at; st.c.y = st.c.gy0 = canoeA(C0.y, at); st.c.v = 10; }
  },
  step(dt) { const st = G.mst; canoeTick(st, dt); const c = st.c; if (c.twirl > 0) c.twirl = Math.max(0, c.twirl - dt * 1.1); st.wt = (st.wt || 0) + c.v * dt; if (st.wt > 0.7) { st.wt = 0; st.wake.push({ x: c.x, z: c.z, a: c.air > 0 ? 0 : 1 }); if (st.wake.length > 14) st.wake.shift(); } },
  test: { CANOE, A: canoeA, zone: canoeZone, zones: CANOE_ZONES, seat: canoeSeat, eye: st => canoeEye(st) },
  backdrop() { if (artPlain()) return false; canoeWorld(G.mst); return true; },
  draw() { const st = G.mst; if (Quill.scouting && !st.scout) { canoeScout(st); st.scout = false; } if (artPlain()) canoeWorld(st); canoeCrew(st); }, drawTop() { canoeTop(G.mst); }, hud() { canoeHud(G.mst); },
};
