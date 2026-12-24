/* Pip & Bo - 16-1 Conveyor Belt Chaos (rebuilt Dec 2026, team): the factory has until tonight to make the biggest sweet in
   the world. It starts as a ball of toffee on the belt and rolls through the whole works while Pip and Bo feed it; at the
   end the line runs away, and they ride the giant sweet out of the window, over the roofs and into the fair.

   The two halves of the work are always the same and never swap: Pip collects the orange sweets, Bo the blue ones (they
   walk into them and carry up to four on their heads), and every layer needs both. Both use the levers.
     the action   pulls the lever they stand at; otherwise throws a sweet at the ball (hold it to keep throwing); with
                  empty hands it tosses one of the partner's sweets over to the partner
   Parts: Sugar Hall (learn it), the Ovens (presses that a lever holds up), the Glass Tower (belts that run the wrong way,
   lifts that need both), Too Fast! (the line runs away: flaps to raise before the ball gets there, candyfloss rolling in
   behind), then on top of the ball: hop together over gaps, duck under what hangs across.
   ownStep: the heroes are this file's own (st.q: x, y = the feet, s = what they are doing). cbeltCourse() holds the way:
   S surfaces (lines y = f(x), v = how fast the belt runs, m = the ball's way), L levers, F chutes, P presses, C gold, and for
   the ride O things on the roofs. To test from a part: MODES.conveyor.testX = px (2800, 5300, 6960, 13500, 22000).
   How it looks: conveyor-belt-art.js. Every global is prefixed cbelt / CBELT / CBART. */
'use strict';

const CBELT = { W: 27600, H: 2700, G: 1700, run: 275, jump: 830, reach: 620, most: 4, need: [12, 14, 14], gate: [2400, 4900, 6600], turbo: 6990, win: 12960, ride: 13480 };
const CBELT_ZONES = [{ k: 'sugar', x: 0, name: 'Sugar Hall' }, { k: 'oven', x: 2700, name: 'The Ovens' }, { k: 'tower', x: 5200, name: 'The Glass Tower' }, { k: 'turbo', x: 6950, name: 'Too Fast!' }, { k: 'roof', x: 13000, name: '' }];
const cbeltZone = x => { let k = 0; for (let i = 0; i < CBELT_ZONES.length; i++) if (x >= CBELT_ZONES[i].x) k = i; return k; };
const cbeltE = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };

/* ---------- the way ---------- */
let _cbeltC = null;
function cbeltCourse() {
  if (_cbeltC) return _cbeltC;
  const S = [], L = [], F = [], P = [], C = [], O = [], V = [], N = [];
  const surf = (k, x0, x1, y, v, o) => { const s = Object.assign({ k, id: S.length, x0, x1, y0: y, y1: y, v: v || 0 }, o); S.push(s); return s; };
  const belt = (x0, x1, y, v, o) => surf('belt', x0, x1, y, v, o), deck = (x0, x1, y, o) => surf('deck', x0, x1, y, 0, o), main = (x0, x1, y, o) => surf('belt', x0, x1, y, 0, Object.assign({ m: 1 }, o));
  const lever = (k, x, y, o) => { const l = Object.assign({ k, x, y, id: L.length }, o); L.push(l); return l; }, coin = (x, y) => C.push({ x, y }), arc = (x0, y0, x1, y1, top, n) => { for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; coin(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - top * 4 * u * (1 - u)); } };
  // a side belt with the chute that feeds it (at the end it runs away from); kinds: how often a sour one comes along
  const side = (x0, x1, y, v, every, o = {}) => { const s = belt(x0, x1, y, v, { side: 1 }); F.push({ s: s.id, x: v > 0 ? x0 + 34 : x1 - 34, y, every, sour: o.sour || 0, c: o.c, z: cbeltZone(x0), n: F.length }); return s; };

  // ---- Sugar Hall
  deck(60, 2560, 1460, { floor: 1 }); deck(90, 400, 1340, { art: 'start' }); main(400, 2790, 1340);
  lever('start', 190, 1340, { c: 0 }); lever('start', 320, 1340, { c: 1 });
  side(560, 1040, 1185, -70, 0.95); side(1170, 1700, 1185, 70, 0.95); side(1810, 2290, 1185, -70, 0.95, { sour: 5 });
  side(800, 1320, 1030, 70, 1.05); side(1480, 2060, 1030, -70, 1.05, { sour: 5 });
  for (const x of [660, 1440, 2170]) N.push({ x, y: 1460 }); arc(560, 960, 1400, 940, 40, 8); arc(1500, 960, 2050, 960, 30, 6);

  // ---- the Ovens
  deck(2560, 5280, 1490, { floor: 1 }); main(2790, 5260, 1370);
  for (const [i, x] of [3300, 3900, 4500].entries()) { P.push({ x, y: 1370, id: i }); deck(x - 205, x - 78, 1210, { art: 'post' }); lever('press', x - 140, 1210, { ref: i }); }
  side(2800, 3085, 1210, 62, 1.0); side(3380, 3685, 1210, -62, 0.95, { sour: 5 }); side(3980, 4285, 1210, 62, 0.95, { sour: 6 }); side(4580, 4850, 1210, -62, 0.95);
  side(2880, 3190, 1050, -62, 1.2); side(3420, 3810, 1050, 62, 1.1); side(4010, 4410, 1050, -62, 1.1, { sour: 6 });
  for (const x of [3060, 3640, 4240, 4760]) N.push({ x, y: 1490 }); arc(3440, 985, 3800, 985, 20, 5); arc(4030, 985, 4400, 985, 20, 5);

  // ---- the Glass Tower: up and up, to and fro
  deck(5280, 6640, 1490, { floor: 1 }); main(5260, 6300, 1370); surf('lift', 6300, 6510, 1370, 0, { m: 1, y2: 1040, l: 0 });
  main(5450, 6300, 1040, { flip: 0, way: -1 }); surf('lift', 5240, 5450, 1040, 0, { m: 1, y2: 710, l: 1 }); main(5450, 6980, 710, { flip: 1, way: 1 });
  side(5320, 5560, 1205, 58, 1.0); deck(5570, 5710, 1205, { art: 'post' }); lever('flip', 5640, 1205, { ref: 0 }); side(5740, 6050, 1205, -58, 1.0, { sour: 6 }); deck(6070, 6290, 1205, { art: 'post' }); lever('lift', 6130, 1205, { ref: 0, c: 0 }); lever('lift', 6230, 1205, { ref: 0, c: 1 });
  deck(5470, 5700, 875, { art: 'post' }); lever('lift', 5530, 875, { ref: 1, c: 0 }); lever('lift', 5640, 875, { ref: 1, c: 1 }); side(5730, 6050, 875, 58, 1.0); deck(6070, 6210, 875, { art: 'post' }); lever('flip', 6140, 875, { ref: 1 }); side(6240, 6540, 875, -58, 1.0, { sour: 6 });
  side(5560, 5960, 545, 58, 0.95); side(6060, 6500, 545, -58, 0.95); for (const x of [5420, 6000]) N.push({ x, y: 1490 }); arc(5600, 800, 6400, 800, 0, 0); arc(5600, 480, 6460, 480, 30, 8);

  // ---- Too Fast!: the line runs away
  deck(6640, 6960, 1000, { floor: 1 }); belt(6960, 12900, 1010, 0, { floor: 1, fast: 1 });
  const run = (x0, x1, y0, y1) => main(x0, x1, y0, { y1, fast: 1 }), flap = (x0, x1, y0, y1, lx, ly, c) => { const s = surf('flap', x0, x1, y0, 0, { y1, m: 1, fast: 1, f: V.length }); V.push({ s: s.id, x0, x1, y: y0, c }); surf('heap', x0 - 30, x1 + 60, 950, 0, { m: 1, back: x1 + 210 }); deck(lx - 75, lx + 75, ly, { art: 'post' }); lever('flap', lx, ly, { ref: V.length - 1, c }); };
  const top = (x0, x1, y) => { belt(x0, x1, y, 0, { fast: 1 }); for (let x = x0 + 60; x < x1 - 30; x += 90) coin(x, y - 30); };
  run(6980, 7960, 710, 710); flap(7960, 8210, 710, 716, 7560, 548, 0); run(8210, 9040, 716, 760); run(9040, 9360, 760, 706); flap(9360, 9620, 706, 730, 8930, 596, 1); run(9620, 10440, 730, 745); run(10440, 11060, 850, 850); flap(11060, 11320, 850, 850, 10640, 690, 0); run(11320, 12060, 850, 830); flap(12060, 12320, 830, 820, 11640, 680, 1); run(12320, 12980, 820, 690);
  top(7060, 7440, 548); top(7680, 8060, 548); top(8170, 8600, 565); top(9060, 9420, 560); top(9580, 10020, 570); top(10130, 10480, 590); top(10770, 11110, 690); top(11200, 11530, 690); top(11760, 12110, 670); top(12220, 12640, 650);
  for (const x of [7300, 8600, 10000, 11600, 12500]) N.push({ x, y: 1010, fast: 1 });

  // ---- out over the roofs, on top of it
  let x = CBELT.ride, y = 1000; const go = (len, dy, art) => { surf('roof', x, x + len, y, 0, { y1: y + dy, m: 1, art }); x += len; y += dy; }, gap = (w, dy, o) => { surf('heap', x - 20, x + w + 40, y + 210, 0, { m: 1, back: x + w + 230, art: (o || {}).art || 'awning' }); arc(x - 70, y - 330, x + w + 70, y + dy - 330, 60, 5); O.push({ k: 'gap', x, w, y }); x += w; y += dy; };
  const th = (k, dx, o) => { const X = x + dx; O.push(Object.assign({ k, x: X, id: O.length }, o)); };
  th('pipe', 560, { duck: 1 }); th('vane', 260, { roll: 1 }); go(950, 40, 'works'); gap(210, 50);
  go(270, -70, 'ginger'); th('bear', 40, { roll: 1 }); go(280, 100, 'ginger'); gap(180, 20); go(310, -90, 'ginger'); go(330, 130, 'ginger'); th('wash', 60, { duck: 1 }); th('chimney', 480, { hop: 1 }); th('bear', 250, { roll: 1 }); go(800, 20, 'terrace'); gap(240, 60);
  th('wash', 330, { duck: 1 }); go(620, 30, 'terrace'); go(420, 230, 'slide');
  for (const [k, dx, o] of [['lamp', 170, { roll: 1 }], ['stall', 400, { roll: 1 }], ['banner', 690, { duck: 1 }], ['bear', 820, { roll: 1 }], ['lamp', 930, { roll: 1 }], ['cart', 1210, { hop: 1 }], ['stall', 1480, { roll: 1 }], ['sign', 1660, { roll: 1 }], ['banner', 1900, { duck: 1 }], ['bear', 2020, { roll: 1 }], ['lamp', 2120, { roll: 1 }]]) th(k, dx, o); go(2260, 20, 'street');
  go(300, -90, 'ramp'); gap(330, 40, { art: 'river' }); th('stall', 260, { roll: 1 }); th('cart', 560, { hop: 1 }); go(820, 10, 'street'); go(520, -230, 'coast'); th('banner', 120, { duck: 1 }); go(430, 270, 'coast'); go(400, -170, 'coast'); go(440, 220, 'coast'); gap(250, 20); th('cone', 240, { roll: 1 }); th('banner', 520, { duck: 1 }); th('bear', 660, { roll: 1 }); go(860, 60, 'street'); go(480, 150, 'slide'); go(440, -210, 'ramp');
  const end = x, endY = y; for (const o of O) if (o.k !== 'gap' && !o.y) { const s = S.find(s => s.k === 'roof' && o.x >= s.x0 && o.x < s.x1); o.y = s.y0 + (s.y1 - s.y0) * (o.x - s.x0) / (s.x1 - s.x0); } O.sort((a, b) => a.x - b.x);
  for (const o of O) if (o.hop) { arc(o.x - 130, o.y - 300, o.x + 130, o.y - 300, 120, 5); } else if (o.duck) { for (let i = 0; i < 4; i++) coin(o.x + 150 + i * 46, o.y - 292); }
  C.sort((a, b) => a.x - b.x); C.forEach((c, i) => { c.i = i; });
  const B = []; for (const s of S) for (let i = Math.floor((s.x0 - 40) / 500); i <= Math.floor((s.x1 + 40) / 500); i++) (B[Math.max(0, i)] = B[Math.max(0, i)] || []).push(s.id);
  return (_cbeltC = { S, L, F, P, C, O, V, N, B, end, endY, stick: { x: end + 1050, y: endY + 120 } });
}
// surfaces can move: lifts go up and down, a flap only counts once it is up
const cbeltOn = (st, s, x) => x >= s.x0 && x <= s.x1 && !(s.k === 'flap' && st.flap[s.f].u < 0.8);
const cbeltY = (st, s, x) => (s.k === 'lift' ? st.lift[s.l].y : s.y0 + (s.y1 - s.y0) * clamp((x - s.x0) / (s.x1 - s.x0), 0, 1));
function cbeltV(st, s) { // how fast a belt runs just now
  if (s.k === 'lift') return 0; const w = st.pw; if (s.m) { const b = st.b; if (s.fast) return 262 * st.tv; let v = (s.flip === undefined ? 1 : st.dir[s.flip]) * (s.x0 > 5200 ? 112 : 82); if (st.full && b.on === s.id && (s.flip === undefined || st.dir[s.flip] === s.way)) v *= 2.1; return v * w; } // (faster only under a ball that is done: nobody can run against a fast belt)
  return s.fast ? 262 * st.tv : s.v * w;
}

/* ---------- sounds, the song, the level's entry ---------- */
Object.assign(Sfx.extra, {
  cbeltHop(p) { this.tone(290 * p, 0.14, 'sine', 0.06, 580 * p); }, cbeltLand(p) { this.noise(0.08, { f: 600 * p, to: 200, vol: 0.08 }); }, cbeltGrab(p) { this.tone(620 * p, 0.06, 'triangle', 0.05, 930 * p); }, cbeltThrow(p) { this.noise(0.1, { f: 1000 * p, to: 2800, vol: 0.05 }); this.tone(440 * p, 0.09, 'sine', 0.05, 760 * p); },
  cbeltStick(p) { this.tone(523 * p, 0.07, 'triangle', 0.07); this.tone(1046 * p, 0.12, 'sine', 0.045, null, 0.03); this.noise(0.04, { f: 700, to: 300, vol: 0.1 }); }, cbeltFull() { [659, 784, 988, 1319].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.06, null, i * 0.06)); }, cbeltCoin(p) { this.tone(1174 * p, 0.05, 'triangle', 0.045); this.tone(1760 * p, 0.1, 'triangle', 0.04, null, 0.045); },
  cbeltLever(p) { this.noise(0.05, { f: 2400, to: 900, vol: 0.12 }); this.tone(170 * p, 0.12, 'square', 0.05, 110 * p, 0.03); this.tone(980 * p, 0.1, 'triangle', 0.04, null, 0.07); }, cbeltStart() { this.tone(60, 1.2, 'sawtooth', 0.07, 150); this.noise(1.1, { f: 200, to: 1400, vol: 0.09 }); [392, 523, 659].forEach((f, i) => this.tone(f, 0.16, 'square', 0.03, null, 0.5 + i * 0.1)); },
  cbeltThud(p) { this.tone(80 * p, 0.35, 'sine', 0.26, 34); this.noise(0.22, { f: 700, to: 90, vol: 0.2 }); }, cbeltStamp() { this.tone(70, 0.3, 'sine', 0.26, 30); this.noise(0.14, { f: 2600, to: 300, vol: 0.2 }); this.tone(1400, 0.08, 'square', 0.02, 900); }, cbeltHiss() { this.noise(0.5, { f: 5200, to: 2400, vol: 0.05 }); }, cbeltTick() { this.tone(1900, 0.02, 'square', 0.018); },
  cbeltSplat(p) { this.noise(0.14, { f: 900 * p, to: 160, vol: 0.18 }); this.tone(260 * p, 0.2, 'sine', 0.09, 70); }, cbeltSour() { this.tone(520, 0.12, 'square', 0.05, 700); this.tone(330, 0.32, 'sawtooth', 0.045, 180, 0.1); }, cbeltPour() { this.noise(1.3, { f: 500, to: 900, vol: 0.12 }); this.tone(190, 1.2, 'sine', 0.04, 330); }, cbeltCoat() { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.055, null, i * 0.055)); this.noise(0.5, { f: 3000, to: 7000, vol: 0.05 }); },
  cbeltLift() { this.tone(120, 0.24, 'sawtooth', 0.024, 150); }, cbeltDing() { this.tone(1568, 0.3, 'sine', 0.07); this.tone(2349, 0.24, 'sine', 0.04, null, 0.05); }, cbeltAlarm() { for (let i = 0; i < 3; i++) { this.tone(740, 0.2, 'square', 0.035, 560, i * 0.42); this.tone(560, 0.2, 'square', 0.035, 740, i * 0.42 + 0.21); } }, cbeltSnap() { this.noise(0.12, { f: 4000, to: 600, vol: 0.22 }); this.tone(300, 0.4, 'triangle', 0.1, 90); }, cbeltRumble() { this.noise(0.9, { f: 160, to: 90, vol: 0.18 }); },
  cbeltGlass() { this.noise(0.7, { f: 6500, to: 2200, vol: 0.22 }); [1800, 2400, 3100, 3900].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.03, f * 0.8, i * 0.05)); this.tone(60, 0.7, 'sine', 0.26, 28); }, cbeltBoing(p) { this.tone(140 * p, 0.42, 'sine', 0.15, 560 * p); this.tone(280 * p, 0.3, 'triangle', 0.05, 900 * p, 0.03); }, cbeltPuff() { this.noise(0.4, { f: 900, to: 300, vol: 0.12 }); this.tone(330, 0.2, 'sine', 0.06, 660); },
  cbeltCrunch(p) { this.noise(0.18, { f: 1800 * p, to: 300, vol: 0.2 }); this.tone(150 * p, 0.18, 'square', 0.05, 70); }, cbeltBonk(p) { this.tone(420 * p, 0.12, 'square', 0.05, 210 * p); this.tone(210 * p, 0.2, 'sine', 0.1, 90, 0.03); }, cbeltTalk(p) { for (let i = 0; i < 6; i++) this.tone((190 + (i * 53) % 90) * p, 0.07, 'square', 0.025, 160 * p, i * 0.085); }, cbeltWhee(p = 1) { this.tone(420 * p, 0.6, 'triangle', 0.05, 1050 * p); },
  cbeltWork() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.12, 'square', 0.03, null, i * 0.09)); }, cbeltEnd() { [523, 523, 784, 784, 1047, 1319, 1568].forEach((f, i) => { this.tone(f, 0.26, 'triangle', 0.06, null, i * 0.11); this.tone(f / 2, 0.24, 'square', 0.02, null, i * 0.11); }); }, cbeltFire() { this.noise(0.5, { f: 900, to: 200, vol: 0.12 }); this.tone(900, 0.5, 'sine', 0.03, 300); },
});
SONGS.candyline = { // a work song for a machine: stamps, a tuba, a glockenspiel on top
  bpm: 144, vol: 0.27, root: 53, scale: 'major', swing: 0.1, form: ['A', 'A2', 'B', 'A2', 'C', 'B'],
  inst: { lead: 'marimba', bass: 'tuba', arp: 'vibes', comp: 'pizz', pad: 'strings' }, oct: { lead: 1, arp: 1 },
  bass: '0 . 4 . 0 . 4 3', comp: '. x . x . x x .', arp: '0 . 4 . 7 . 4 . 2 . 4 . 9 . 7 .',
  drums: { k: 'x...x...x...x.x.', s: '....x.......x..x', z: 'x.x.x.xxx.x.x.xx', D: 'x..x..x.....x...' },
  sec: {
    A: { ch: [0, 3, 0, 4], lead: ['0 0 4 . 2 . 4 .', '5 5 7 . 5 3 . .', '4 4 7 . 9 . 7 .', '6 4 1 . 4 - . .'] },
    A2: { ch: [0, 5, 3, [4, 0]], lead: ['7 . 7 9 11 9 7 .', '9 7 5 . 7 5 2 .', '5 . 5 7 10 9 7 5', '8 6 4 1 0 - - .'] },
    B: { ch: [3, 4, 2, 5], lead: ['10 - 9 7 5 . 7 .', '11 - 9 8 6 . 8 .', '9 11 13 11 9 7 6 .', '7 9 7 5 2 - . .'], drums: { k: 'x..x..x.x..x..x.', s: '....x..x....x.xx', z: 'xxx.xxx.xxx.xxx.' } },
    C: { ch: [5, 2, 3, 4], lead: ['12 . 9 . 12 . 9 7', '11 . 9 . 6 . 9 .', '10 9 7 5 7 9 10 12', '13 - 11 - 8 - . .'], drums: { k: 'x.......x.......', D: 'x.x.x.x.x.x.x.x.', s: '............xxxx' } },
  },
};
(() => { // the level's own entry (js/levels/level-list.js keeps only its name)
  const LV = LEVELS.find(l => l.name === 'Conveyor Belt Chaos'); if (!LV) return; const cols = CBELT.W / 30, rows = CBELT.H / 30, row = '.'.repeat(cols);
  Object.assign(LV, {
    drawn: true, kind: 'team', mode: 'conveyor', ownStep: true, big: true, noFalls: true, recordName: 'Conveyor Belt Chaos 2', music: 'candyline', theme: { scene: 'w16sugar', stoneLook: 'none', life: '', motes: '' },
    cam: { zoom: 1, min: 0.5, look: 0, pad: [100, 100], leash: false }, scenes: ['w16sugar', 'w16ovens', 'w16tower', 'w16rush', 'w16roofs', 'w16fair'], act: { label: 'throw' },
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>S</kbd> down', bo: '<kbd>←</kbd><kbd>→</kbd> run <kbd>↑</kbd> jump <kbd>↓</kbd> down', pad: 'stick ◀ ▶ run, <span data-glyph="a"></span> jump, down drops,' },
    howTo: ['Pip collects the orange sweets, Bo the blue ones. Throw them on the ball.', 'At a lever, the action pulls it.'],
    tip: 'Make the biggest sweet in the world! Pip feeds it orange sweets, Bo blue ones. Watch the levers.',
    switches: {}, signs: [], map: Array.from({ length: rows }, (_, y) => (y === 44 ? '.'.repeat(6) + '1.2'.padEnd(cols - 6, '.') : row)),
  });
})();

/* ---------- the heroes: running on belts, on top of the ball, flat, stuck to it ---------- */
const CBELT_KIND = [['gum', 'wrap'], ['mac', 'star'], ['lolo', 'lolb'], ['gum', 'wrap']]; // [Pip's, Bo's] sweets of each part
function cbeltFresh(at) {
  const C0 = cbeltCourse(), z = at > 100 ? cbeltZone(at) : 0, st = { C: C0, t: at > 100 ? 9 : 0, pw: at > 100 ? 1 : 0, tv: 0.32, dir: [1, -1], lift: [{ y: 1370, lo: 1370, hi: 1040, s: 'low', on: 0 }, { y: 1040, lo: 1040, hi: 710, s: 'low', on: 0 }], flap: C0.V.map(() => ({ u: 0, s: 'off' })), press: C0.P.map((p, i) => ({ s: 'up', t: i * 0.6, y: 0, hold: 0 })), I: [], feed: C0.F.map((f, i) => ({ t: 0.2 + (i * 0.37) % 0.6, n: i })), fly: [], got: {}, gi: 0, ob: {}, sweets: 0, gold: 0, bumps: 0, passes: 0, rolled: 0, run: 0, runT: -9, pop: [0, 0], full: false, pull: [0, 0], floss: null, ev: {}, lv: {}, line: 0, chocs: 0, ph: {}, lk: {}, arm: [], fall: [] };
  const b = st.b = { x: 520, y: 760, vx: 0, vy: 0, a: 0, R: 34, s: 'hang', on: null, layer: Math.min(3, z), n: [0, 0], sq: 0, sqv: 0, skin: [], v: 1, coat: Math.min(3, z), t: 0 };
  if (at > 100) { b.x = at; b.s = 'roll'; if (z < 4) { const s = C0.S.filter(s => s.m && s.k === 'belt' && s.x0 <= at && s.x1 >= at).sort((a, c) => c.y0 - a.y0)[z === 3 ? 0 : 0]; b.on = s.id; b.R = cbeltR(st); b.y = cbeltY(st, s, at) - b.R; } else { b.s = 'ride'; const s = C0.S.find(s => s.k === 'roof' && s.x0 <= at && s.x1 > at) || C0.S.find(s => s.k === 'roof'); b.x = Math.max(at, s.x0 + 10); b.on = s.id; b.R = cbeltR(st); b.y = cbeltY(st, s, b.x) - b.R; b.vx = 380; st.ev.out = 1; st.ev.turbo = 1; } if (z === 3) st.tv = 0.4; for (let i = 0; i < 20 + z * 20; i++) cbeltGlue(st, CBELT_KIND[Math.min(2, i / 16 | 0)][i & 1], i & 1, i * 2.4); while (st.gi < C0.C.length && C0.C[st.gi].x < at - 700) st.gi++; }
  st.q = [0, 1].map(k => ({ k, s: b.s === 'ride' ? 'ball' : at > 100 ? 'air' : 'run', on: 1, x: at > 100 ? b.x - 40 + k * 60 : 175 + k * 105, y: at > 100 ? b.y - b.R - 50 : 1340, vx: 0, vy: 0, face: 1, t: 0, stack: [], stun: 0, safe: 0, joy: 0, sour: 0, choc: 0, sq: 0, jb: 0, co: 0, no: -1, noT: 0, cd: 0, u: k ? 0.2 : -0.2, h: 0, vh: 0, carry: 0, push: 0, far: 0, thr: 0 })); return st;
}
const cbeltP = k => (k ? 0.86 : 1.12);
function cbeltR(st) { const b = st.b, l = b.layer; if (l < 3) { const [a, z] = [[34, 50], [55, 66], [70, 80]][l], n = CBELT.need[l]; return a + (z - a) * (Math.min(n, b.n[0]) + Math.min(n, b.n[1])) / (2 * n); } return b.x < CBELT.ride - 200 ? 84 + 30 * clamp((b.x - 6980) / 5900, 0, 1) : 114 + 36 * clamp((b.x - CBELT.ride) / (st.C.end - CBELT.ride), 0, 1); }
function cbeltBump(st, q, word, stun = 0.5) { if (q.safe > 0) return false; q.stun = stun; q.safe = stun + 0.7; st.bumps++; FX.word(word, q.x, q.y - 62, '#fff2c8', 24); Sfx.play('cbeltBonk', cbeltP(q.k)); rumble(q.k, 0.4, 0.4, 120); return true; }
function cbeltSpill(st, q, n = 9) { while (q.stack.length && n-- > 0) { const k = q.stack.pop(); st.I.push({ k, c: q.k, x: q.x, y: q.y - 50, vx: (Math.random() - 0.5) * 260, vy: -300 - Math.random() * 160, s: null, t: 0, life: 7 }); } }
function cbeltFloor(st, x, y0, y1, no) { // the surface that feet moving from y0 down to y1 cross first
  let hit = null, hy = 1e9; for (const id of st.C.B[Math.floor(x / 500)] || []) { const s = st.C.S[id]; if (id === no || s.k === 'heap' || s.k === 'roof' || !cbeltOn(st, s, x)) continue; const y = cbeltY(st, s, x); if (y0 <= y + 14 && y1 >= y - 1 && y < hy) { hy = y; hit = s; } } return hit && [hit, hy];
}
function cbeltFlyTo(st, q, f) { q.s = 'fly'; q.t = 0; q.f = Object.assign({ x0: q.x, y0: q.y, top: 160, T: 0.8, spin: 1 }, f); q.vy = 0; q.stun = 0; }
function cbeltUp(st, q, vy) { q.s = 'air'; q.vy = -vy; q.t = 0; q.jb = 0; q.co = 0; q.held = 1; Sfx.play('cbeltHop', cbeltP(q.k)); }
function cbeltHero(st, q, dt) {
  const p = G.players[q.k], inp = p.input, act = p.pendingAct, hop = p.pendingJump, b = st.b; p.pendingAct = p.pendingJump = false; q.t += dt; for (const k of ['stun', 'safe', 'joy', 'sour', 'choc', 'noT', 'jb', 'co', 'cd', 'fluff', 'thr']) q[k] = Math.max(0, (q[k] || 0) - dt); q.sq = Math.max(0, q.sq - dt * 4);
  const free = q.stun <= 0, dir = free ? (inp.right ? 1 : 0) - (inp.left ? 1 : 0) : 0; if (hop && free) q.jb = 0.13; if (dir) q.face = dir; if (dir || hop || act) q.moved = 1; q.dir = dir; q.duck = free && inp.down && (q.s === 'ball' || q.s === 'run'); const was = q.lvr; q.lvr = null;
  if (q.s === 'run' || q.s === 'air') { // levers first, then the sweets
    const l = free ? cbeltLeverAt(st, q) : null; q.lvr = l; if (l) { if (l.k === 'lift' || l.k === 'start') { if (inp.act) cbeltPull(st, q, l, dt); } else if (act) cbeltPull(st, q, l, dt); } else if (free && (act || inp.act && q.cd <= 0 && !was)) cbeltAct(st, q, act);
  } else if (q.s === 'ball' && b.s !== 'ride' && free && (act || inp.act && q.cd <= 0)) cbeltAct(st, q, act);
  if (q.s === 'run') {
    const s = st.C.S[q.on], v = cbeltV(st, s), busy = q.lvr && (q.lvr.k === 'lift' || q.lvr.k === 'start') && inp.act; q.vx += clamp((busy ? 0 : dir * CBELT.run) - q.vx, -dt * 2600, dt * 2600); q.x += (q.vx + v) * dt; q.carry = v; if (q.x < 84) q.x = 84;
    if (!cbeltOn(st, s, q.x)) { q.s = 'air'; q.vy = 0; q.vx += v; q.t = 0; q.co = 0.1; q.held = 0; return; } q.y = cbeltY(st, s, q.x);
    if (q.jb > 0) { q.vx += v; return cbeltUp(st, q, CBELT.jump); } if (free && inp.down && !q.dn && !s.floor) { q.s = 'air'; q.vy = 90; q.vx += v; q.t = 0; q.no = s.id; q.noT = 0.3; q.held = 0; } q.dn = inp.down; cbeltTouch(st, q, dt);
  } else if (q.s === 'air') {
    if (q.held === 1 && !(inp.up || inp.jump)) q.held = 0; const y0 = q.y; q.vy = Math.min(1000, q.vy + CBELT.G * dt * (q.vy < 0 && !q.held && q.t > 0.05 ? 1.7 : 1)); if (dir) q.vx += clamp(dir * CBELT.run + q.carry - q.vx, -dt * 1900, dt * 1900); q.x = Math.max(84, q.x + q.vx * dt); q.y += q.vy * dt; if (q.co > 0 && q.jb > 0) return cbeltUp(st, q, CBELT.jump);
    const h = q.vy > 0 ? cbeltFloor(st, q.x, y0, q.y, q.noT > 0 ? q.no : -1) : null; if (h) { const s = h[0], v = q.vy; q.y = h[1]; q.on = s.id; q.s = 'run'; q.t = 0; q.vy = 0; q.carry = cbeltV(st, s); q.vx = clamp(q.vx - q.carry, -CBELT.run, CBELT.run); q.sq = Math.min(1, v / 800); q.dn = inp.down; if (v > 380) { Sfx.play('cbeltLand', cbeltP(q.k)); FX.dust(q.x, q.y, 0, 5, '#fff2f6'); } const n = s.floor && st.C.N.find(n => Math.abs(n.x - q.x) < 48 && n.y === s.y0); if (n) { q.s = 'air'; q.vy = -1060; q.held = 2; q.joy = 0.5; n.hit = st.t; Sfx.play('cbeltBoing', cbeltP(q.k)); } return; }
    cbeltTouch(st, q, dt);
  } else if (q.s === 'ball') cbeltRider(st, q, dt, inp, dir, hop, free);
  else if (q.s === 'flat') { const s = st.C.S[q.on]; if (s && cbeltOn(st, s, q.x)) { q.x += cbeltV(st, s) * dt; q.y = cbeltY(st, s, q.x); } if (q.t > 0.75) { q.s = 'air'; q.vy = -420; q.vx = 0; q.t = 0; q.held = 2; q.safe = 1; Sfx.play('cbeltBoing', cbeltP(q.k) * 1.3); } }
  else if (q.s === 'roll') { // stuck to the ball: once round and off at the top
    const w = clamp(Math.abs(b.vx) / b.R, 4.2, 7); q.a += w * dt * (q.w || 1); q.x = b.x + Math.sin(q.a) * (b.R + 4); q.y = b.y - Math.cos(q.a) * (b.R + 4); if (Math.abs(q.a) > 6.2 + 0.0) { q.s = 'ball'; q.u = 0; q.h = 0; q.vh = 420; q.t = 0; q.safe = 1; q.a = 0; q.sq = 0; Sfx.play('cbeltPuff'); FX.dust(q.x, q.y, 0, 7, '#ffd9ea'); } }
  else if (q.s === 'fly') { const f = q.f, u = Math.min(1, q.t / f.T); if (u < 0) return; const x1 = f.ball ? b.x + (q.k ? 0.22 : -0.22) * b.R : f.x1, y1 = f.ball ? b.y - b.R : f.y1; q.x = f.x0 + (x1 - f.x0) * u; q.y = f.y0 + (y1 - f.y0) * u - f.top * 4 * u * (1 - u); q.a = f.spin * 6.2832 * cbeltE(u); if (u >= 1) { q.a = 0; q.safe = 0.9; if (f.ball) { q.s = 'ball'; q.u = q.k ? 0.22 : -0.22; q.h = 0; q.vh = 0; q.t = 0; b.sqv += 1.5; Sfx.play('cbeltLand', cbeltP(q.k)); } else { q.s = 'air'; q.t = 0; q.vy = 100; q.vx = 0; q.held = 0; } if (f.end) f.end(q); } }
  // far behind, or left on another floor: the crane drops them on the ball
  if ((q.s === 'run' || q.s === 'air') && b.s !== 'hang' && (Math.hypot(q.x - b.x, (q.y - b.y) * 0.9) > (b.layer === 3 ? 760 : 900) || (st.floss && q.x < st.floss.x - 30))) { q.far += dt; if (q.far > 0.35) { q.far = 0; cbeltFlyTo(st, q, { ball: 1, T: 0.9, top: 220 }); q.fluff = st.floss ? 2.4 : 0; Sfx.play(st.floss ? 'cbeltPuff' : 'cbeltWhee', cbeltP(q.k)); if (st.floss) { st.bumps++; FX.word('Fluffed!', q.x + 60, q.y - 60, '#ffd6ea', 25); } } } else q.far = 0;
}
// against the ball: on top they balance, behind it they push, in front of it they had better move
function cbeltTouch(st, q, dt) {
  const b = st.b; if (b.s === 'hang' || b.s === 'fly' || q.s === 'fly') return; const dx = q.x - b.x, cy = q.y - 14, dy = cy - b.y, d = Math.hypot(dx, dy), r = b.R + 12; if (d > r) { q.push = Math.max(0, q.push - dt * 2); return; } const s = st.C.S[q.on]; if (q.s === 'run' && !s.m && !s.floor) return; // (the side belts run behind it)
  if (dy < -b.R * 0.55 && (q.s === 'run' || q.vy >= -60)) { q.s = 'ball'; q.u = clamp(Math.atan2(dx, -dy), -0.8, 0.8); q.h = 0; q.vh = 0; q.t = 0; b.sqv += Math.min(2, Math.max(0, q.vy) / 500); Sfx.play('cbeltLand', cbeltP(q.k)); return; }
  const side = dx < 0 ? -1 : 1, move = b.vx; q.x = b.x + side * Math.sqrt(Math.max(0, r * r - Math.min(dy * dy, r * r * 0.96))); if (q.s === 'air') { if (Math.sign(q.vx) === -side) q.vx = move; return; }
  if (Math.sign(move) === side && Math.abs(move) > 24) { q.push += dt * (q.dir === side ? 0.3 : 1); q.press = 1; if (q.push > 0.42 && q.safe <= 0) { q.push = 0; q.s = 'roll'; q.t = 0; q.w = side; q.a = side * 1.5; st.rolled++; st.bumps++; cbeltSpill(st, q, 2); Sfx.play('cbeltSplat', cbeltP(q.k)); FX.word(['Rolled up!', 'Eep!', 'Sticky!'][st.rolled % 3], q.x, q.y - 70, '#ffe0f0', 25); } }
  else if (q.dir === -side) { q.pushing = st.t; } else q.push = 0;
}
// on top of the ball: it carries them; in the works they can throw from up there, on the roofs they steer it
function cbeltRider(st, q, dt, inp, dir, hop, free) {
  const b = st.b, ride = b.s === 'ride' || b.s === 'leap', out = ride ? 0.62 : 0.95; q.vh -= CBELT.G * dt; q.h += q.vh * dt; if (q.h <= 0) { if (q.vh < -200) { q.sq = 0.6; b.sqv += 1.2; } q.h = 0; q.vh = 0; }
  if (dir) q.u += dir * (ride ? 0.95 : 250 / b.R) * dt; else q.u += ((q.k ? 0.2 : -0.2) - q.u) * Math.min(1, dt * (ride ? 2.2 : 0.8)); const o = st.q[1 - q.k]; if (o.s === 'ball') { const gap = 26 / b.R, d = q.u - o.u; if (Math.abs(d) < gap) q.u += (d === 0 ? (q.k ? 1 : -1) : Math.sign(d)) * (gap - Math.abs(d)) * 0.5; }
  if (ride) q.u = clamp(q.u, -out, out); const rr = b.R + q.h; q.x = b.x + Math.sin(q.u) * rr; q.y = b.y - Math.cos(q.u) * rr; q.vx = b.vx; q.vy = -q.vh;
  if (!ride) { if (Math.abs(q.u) > out) { q.s = 'air'; q.vx = b.vx + Math.sign(q.u) * 190; q.vy = -60; q.t = 0; q.held = 0; q.carry = 0; q.x += Math.sign(q.u) * 12; return; } if (q.jb > 0) { q.vx = b.vx + dir * 200; q.carry = b.vx * 0.5; b.sqv += 1; return cbeltUp(st, q, CBELT.jump); } if (free && inp.down && !q.dn) { q.dn = true; } q.dn = inp.down; return; }
  if (q.jb > 0 && q.h < 4 && b.s === 'ride') { q.jb = 0; q.vh = 560; Sfx.play('cbeltHop', cbeltP(q.k)); q.hopT = st.t; const both = st.t - (o.hopT || -9) < 0.5 && !b.both; if (b.air && !both) return; const s = both ? 800 : 440; if (both) { b.both = 1; b.vy = -s; st.twos = (st.twos || 0) + 1; Sfx.play('cbeltBoing', 0.7); FX.ring(b.x, b.y + b.R, b.R * 0.9, '#fff2f8', 6, 0.35); b.sqv -= 3; } else { b.vy = -s; b.both = 0; b.sqv -= 1.5; Sfx.play('cbeltBoing', 1.2); } b.air = true; b.on = null; }
}

/* ---------- levers, sweets, presses ---------- */
function cbeltUse(st, l, k) { // is there anything to pull here now? (c: whose lever it is)
  if (l.c !== undefined && l.c !== k) return false; const b = st.b; if (l.k === 'start') return st.pw <= 0; if (l.k === 'press') { const p = st.press[l.ref], x = st.C.P[l.ref].x; return p.hold < 1.2 && b.layer === 1 && b.x < x + 60; }
  if (l.k === 'flip') return st.dir[l.ref] !== [-1, 1][l.ref] && b.layer === 2 && b.y < [1450, 1080][l.ref]; if (l.k === 'lift') return st.lift[l.ref].s === 'full'; if (l.k === 'flap') return st.flap[l.ref].s === 'off' && b.layer === 3 && b.x > st.C.V[l.ref].x0 - 1500 && b.x < st.C.V[l.ref].x0; return false;
}
function cbeltLeverAt(st, q) { let best = null, bd = 62; for (const l of st.C.L) { const d = Math.abs(l.x - q.x); if (d < bd && (d < 46 || l.k === 'lift') && Math.abs(l.y - q.y) < 60 && cbeltUse(st, l, q.k)) { bd = d; best = l; } } return best; }
function cbeltPull(st, q, l, dt) {
  const first = st.lv[l.id] === undefined || st.t - st.lv[l.id] > 0.25; st.lv[l.id] = st.t; if (first) { Sfx.play('cbeltLever', cbeltP(q.k)); FX.sparks(l.x, l.y - 40, 5, '#ffe08a'); }
  if (l.k === 'start') { st.pull[q.k] = Math.min(1, st.pull[q.k] + dt * 2.6); return; } if (l.k === 'lift') { st.lift[l.ref].on |= 1 << q.k; return; } q.cd = 0.3;
  if (l.k === 'press') { st.press[l.ref].hold = 4.2; Sfx.play('cbeltHiss'); FX.word('Up!', l.x, l.y - 90, '#fff2c8', 24); } if (l.k === 'flip') { st.dir[l.ref] = [-1, 1][l.ref]; Sfx.play('cbeltDing'); FX.word('Other way!', l.x, l.y - 90, '#fff2c8', 25); } if (l.k === 'flap') { const f = st.flap[l.ref]; f.s = 'up'; Sfx.play('cbeltDing'); FX.word('Up it goes!', l.x, l.y - 90, '#fff2c8', 25); }
}
// the action away from a lever: throw at the ball, or toss a sweet of the partner's colour over
function cbeltAct(st, q, press) {
  const b = st.b, o = st.q[1 - q.k]; if (q.stack.length) { const d = Math.hypot(b.x - q.x, b.y - q.y); if (b.s === 'hang' || b.s === 'fly') return; if (d > CBELT.reach) { if (press) { q.miss = st.t; } return; } const k = q.stack.pop(); q.cd = 0.15; q.thr = 0.18; if (q.s !== 'ball') q.face = b.x >= q.x ? 1 : -1; st.fly.push({ k, c: q.k, x0: q.x, y0: q.y - 46, x: q.x, y: q.y - 46, t: 0, T: clamp(d / 900, 0.16, 0.6), a: Math.random() * 6, top: 20 + d * 0.16, off: (Math.random() - 0.5) * 1.6 }); Sfx.play('cbeltThrow', cbeltP(q.k)); return; }
  if (!press) return; let best = null, bd = 64; for (const i of st.I) { if (i.c !== 1 - q.k || i.dead) continue; const d = Math.hypot(i.x - q.x, i.y - 10 - (q.y - 16)); if (d < bd) { bd = d; best = i; } } if (!best || o.stack.length >= CBELT.most) return; best.dead = 1; q.cd = 0.2; q.thr = 0.18; q.face = o.x >= q.x ? 1 : -1; st.passes++; const d = Math.hypot(o.x - q.x, o.y - q.y); st.fly.push({ k: best.k, c: best.c, to: 1 - q.k, x0: best.x, y0: best.y - 12, x: best.x, y: best.y - 12, t: 0, T: clamp(d / 800, 0.2, 0.7), a: 0, top: 60 + d * 0.12 }); Sfx.play('cbeltThrow', cbeltP(q.k)); FX.word('For you!', q.x, q.y - 62, PCOL[1 - q.k], 21);
}
function cbeltGlue(st, k, c, a) { const b = st.b; b.skin.push({ k, c, a, r: b.R, z: Math.random(), l: b.layer }); if (b.skin.length > 170) b.skin.shift(); b.dirty = 1; }
function cbeltStick(st, k, c, x, y) {
  const b = st.b, n = CBELT.need[b.layer]; st.sweets++; st.run = st.t - st.runT < 0.8 ? Math.min(12, st.run + 1) : 0; st.runT = st.t; cbeltGlue(st, k, c, Math.atan2(x - b.x, -(y - b.y)) - b.a); b.sqv += 0.6; Sfx.play('cbeltStick', 1 + st.run * 0.055); FX.sparks(x, y, 4, c ? '#8fc4ff' : '#ffb46a', null, 0, 190); FX.glint(x, y, '#ffffff', 12);
  if (c > 1 || b.layer > 2) return; b.n[c]++; st.pop[c] = 1; if (b.n[c] === n) { Sfx.play('cbeltFull'); if (b.n[1 - c] < n) FX.word(c ? 'Blue is done!' : 'Orange is done!', b.x, b.y - b.R - 34, PCOL[c], 27); FX.ring(b.x, b.y, b.R * 1.5, PCOL[c], 6, 0.4); }
  const full = b.n[0] >= n && b.n[1] >= n; if (full && !st.full) { st.full = true; b.sqv += 3; Sfx.play('cbeltDing'); hitStop(0.06); Cam.punch(0.04); FX.word(['Into the chocolate!', 'Icing time!', 'Up to the top!'][b.layer], b.x, b.y - b.R - 70, '#fff2a8', 32); FX.ring(b.x, b.y, b.R * 2, '#fff2a8', 8, 0.5); }
}
function cbeltSweets(st, dt) {
  const b = st.b, C0 = st.C;
  // the chutes: they run while the ball is about
  if (st.pw > 0.5 && b.layer < 3) for (const f of C0.F) { const q = st.feed[f.n]; if (f.z !== b.layer || Math.abs(f.x - b.x) > 1250 || Math.abs(f.y - b.y) > 620) continue; q.t -= dt; if (q.t > 0) continue; q.t += f.every; q.n++; const sour = f.sour && q.n % f.sour === f.sour - 1, c = sour ? 2 : (q.n + (f.n & 1)) & 1, gold = !sour && q.n % 13 === 12; st.I.push({ k: sour ? 'sour' : gold ? 'gold' : CBELT_KIND[b.layer][c], c: gold ? 3 : c, x: f.x, y: f.y - 96, vx: 0, vy: 60, s: null, t: 0, life: 26, n: q.n }); q.pop = st.t; }
  // the runaway line: sacks and pipes burst, sweets come down everywhere
  if (st.tv > 0.9 && b.layer === 3 && b.x < 12700) { st.rain = (st.rain || 0) - dt; if (st.rain <= 0) { st.rain = 0.2; const i = st.rn = (st.rn || 0) + 1, c = i & 1, x = b.x + 60 + hash(i, 5) % 620; st.I.push({ k: i % 9 === 8 ? 'gold' : CBELT_KIND[3][c], c: i % 9 === 8 ? 3 : c, x, y: b.y - 560, vx: 262, vy: 120, s: null, t: 0, life: 7 }); } }
  for (const i of st.I) { i.t += dt; const s = i.s === null ? null : C0.S[i.s]; if (s) { const v = cbeltV(st, s); i.x += v * dt; if (!cbeltOn(st, s, i.x)) { i.s = null; i.vx = v * 0.8; i.vy = 0; if (s.side) i.end = 1; } else i.y = cbeltY(st, s, i.x); } else { const y0 = i.y; i.vy += 1500 * dt; i.x += i.vx * dt; i.y += i.vy * dt; if (i.end && i.vy > 420) { i.dead = 1; continue; } const h = !i.end && i.vy > 0 && cbeltFloor(st, i.x, y0, i.y, -1); if (h) { i.y = h[1]; if (i.vy > 260 && i.t > 0.02) { i.vy *= -0.3; i.vx *= 0.5; i.y -= 1; } else { i.s = h[0].id; i.vy = 0; i.vx = 0; } } }
    if (i.t > i.life || i.y > b.y + 1300) { i.dead = 1; continue; } for (const q of st.q) { if (!['run', 'air', 'ball'].includes(q.s) || q.stun > 0) continue; const dx = Math.abs(i.x - q.x), dy = i.y - 11 - (q.y - 17); if (dx > 25 || Math.abs(dy) > 31) continue;
      if (i.c === 2) { if (q.safe > 0) continue; i.dead = 1; cbeltSpill(st, q); q.sour = 1.4; cbeltBump(st, q, 'SOUR!', 0.65); Sfx.play('cbeltSour'); break; } if (i.c === 3) { i.dead = 1; st.gold++; st.sweets += 3; Sfx.play('cbeltCoin', 0.8); FX.word('+3', i.x, i.y - 30, '#ffd447', 22); FX.sparks(i.x, i.y - 10, 9, '#ffd447'); break; }
      if (i.c === q.k && q.stack.length < CBELT.most) { i.dead = 1; q.stack.push(i.k); q.sq = Math.max(q.sq, 0.25); q.got = st.t; Sfx.play('cbeltGrab', cbeltP(q.k) * (1 + q.stack.length * 0.1)); break; } }
    if (!i.dead && i.c < 2 && b.s === 'roll' && b.layer === 3 && Math.hypot(i.x - b.x, i.y - 10 - b.y) < b.R + 8) { i.dead = 1; cbeltStick(st, i.k, i.c, i.x, i.y - 10); } }
  if (st.I.some(i => i.dead)) st.I = st.I.filter(i => !i.dead);
  for (const f of st.fly) { f.t += dt; const u = Math.min(1, f.t / f.T), to = f.to !== undefined ? st.q[f.to] : null, a = to ? 0 : Math.atan2(f.x0 - b.x, -(f.y0 - b.y)) + (f.off || 0) * 0.5, tx = to ? to.x : b.x + Math.sin(a) * b.R * 0.92, ty = to ? to.y - 50 : b.y - Math.cos(a) * b.R * 0.92; f.x = f.x0 + (tx - f.x0) * u; f.y = f.y0 + (ty - f.y0) * u - f.top * 4 * u * (1 - u); f.a += dt * 11; if (u >= 1) { f.dead = 1; if (to) { if (to.stack.length < CBELT.most) { to.stack.push(f.k); Sfx.play('cbeltGrab', cbeltP(to.k)); } } else cbeltStick(st, f.k, f.c, f.x, f.y); } }
  if (st.fly.some(f => f.dead)) st.fly = st.fly.filter(f => !f.dead);
  // gold on the way
  for (let i = st.gi; i < C0.C.length; i++) { const c = C0.C[i]; if (c.x > b.x + 1000) break; if (st.got[c.i]) continue; if (c.x < b.x - 1300 && i === st.gi) { st.gi++; continue; } for (const q of st.q) if (Math.abs(c.x - q.x) < 30 && Math.abs(c.y - (q.y - 18)) < 38 || (q.s === 'ball' && b.s !== 'roll' && Math.abs(c.x - q.x) < 34 && c.y > q.y - 64 && c.y < b.y + b.R)) { st.got[c.i] = 1; st.gold++; st.sweets++; const r = st.t - (st.cT || -9) < 0.6 ? st.cr = Math.min(12, (st.cr || 0) + 1) : st.cr = 0; st.cT = st.t; Sfx.play('cbeltCoin', 1 + r * 0.05); FX.glint(c.x, c.y, '#fff2a8', 11); break; } }
}
// the big cookie presses over the line: a lever winds one up for four seconds
function cbeltPresses(st, dt) {
  st.C.P.forEach((P, i) => { const p = st.press[i], b = st.b; p.t += dt; if (p.hold > 0) { const w = p.hold; p.hold -= dt; p.y += (0 - p.y) * Math.min(1, dt * 9); p.s = 'hold'; if (Math.ceil(w * 3) !== Math.ceil(p.hold * 3) && Math.abs(P.x - b.x) < 900) Sfx.play('cbeltTick'); if (p.hold <= 0) { p.s = 'up'; p.t = 0.6; } return; }
    if (p.s === 'up') { p.y += (0 - p.y) * Math.min(1, dt * 5); if (p.t > 1.5) { p.s = 'warn'; p.t = 0; } } else if (p.s === 'warn') { p.y = 0.05 + Math.sin(p.t * 60) * 0.012; if (p.t > 0.5) { p.s = 'slam'; p.t = 0; } } else if (p.s === 'slam') { const was = p.y; p.y = Math.min(1, p.t / 0.09); const near = Math.abs(P.x - b.x) < 1000; if (p.t >= 0.09 && !p.hit) { p.hit = 1; if (near) { Sfx.play('cbeltStamp'); fxShake(Math.abs(P.x - b.x) < 420 ? 0.16 : 0.08); FX.dust(P.x - 60, P.y, -1, 6, '#ffe6c8'); FX.dust(P.x + 60, P.y, 1, 6, '#ffe6c8'); p.stamp = st.t; }
          for (const q of st.q) if (['run', 'air'].includes(q.s) && Math.abs(q.x - P.x) < 74 && q.y > P.y - 60 && q.y < P.y + 20 && q.safe <= 0) { cbeltBump(st, q, 'Flat!', 0.8); q.s = 'flat'; q.t = 0; q.on = cbeltFloor(st, q.x, P.y - 20, P.y + 30, -1)[0].id; q.vx = 0; Sfx.play('cbeltSplat', cbeltP(q.k)); cbeltSpill(st, q, 9); }
          if (b.s === 'roll' && Math.abs(b.x - P.x) < 52 + b.R * 0.5 && b.layer === 1) { b.sqv = 9; b.vx = -70; st.bumps++; fxShake(0.3); Sfx.play('cbeltSplat', 0.6); FX.word('Squash!', b.x, b.y - b.R - 40, '#ffe0c0', 34); let n = 0; for (const c of [0, 1]) for (let j = 0; j < 2; j++) if (b.n[c] > 0) { b.n[c]--; st.sweets--; n++; const s = b.skin.pop(); st.I.push({ k: s ? CBELT_KIND[1][c] : 'mac', c, x: b.x, y: b.y - b.R, vx: (n - 2.5) * 150, vy: -430 - n * 30, s: null, t: 0, life: 12 }); } if (b.n[0] < CBELT.need[1] || b.n[1] < CBELT.need[1]) st.full = false; b.dirty = 1; for (const q of st.q) if (q.s === 'ball') { cbeltUp(st, q, 500); q.vx = -180; } p.hold = 1.4; } } if (p.t > 0.45) { p.s = 'rise'; p.t = 0; p.hit = 0; } void was; } else if (p.s === 'rise') { p.y = Math.max(0, 1 - p.t / 0.55); if (p.t > 0.55) { p.s = 'up'; p.t = 0; } } else { p.s = 'up'; p.t = 0; } });
}

/* ---------- the ball ---------- */
const CBELT_COAT = [165, 165, 170];
function cbeltBall(st, dt) {
  const b = st.b, C0 = st.C; b.t += dt; b.sqv += -b.sq * 260 * dt; b.sqv *= Math.exp(-dt * 9); b.sq += b.sqv * dt * 3; b.sq = clamp(b.sq, -0.3, 0.4); const R0 = b.R; b.R += (cbeltR(st) - b.R) * Math.min(1, dt * 4); if (b.on !== null && b.s === 'roll') b.y -= b.R - R0; if (Math.abs((b.Rd || 0) - b.R) > 2.5) b.dirty = 1;
  if (b.s === 'hang') { if (st.t > 0.9) { b.vy += CBELT.G * dt; b.y += b.vy * dt; if (b.y > 1340 - b.R) { b.y = 1340 - b.R; b.s = 'roll'; b.on = C0.S.find(s => s.m && s.x0 === 400).id; b.vy = 0; b.sqv = 7; Sfx.play('cbeltThud', 1); fxShake(0.28); FX.dust(b.x, 1340, 0, 14, '#ffe9c8'); for (const q of st.q) { q.joy = 0; if (q.s === 'run') { q.s = 'air'; q.vy = -260; q.t = 0; q.held = 2; } } } } return; }
  if (b.s === 'fly') { const f = b.f; f.t += dt; const u = Math.min(1, f.t / f.T); const x = f.x0 + (f.x1 - f.x0) * u, y1 = f.y1 - b.R; b.vx = (f.x1 - f.x0) / f.T; b.x = x; b.y = f.y0 + (y1 - f.y0) * u - f.top * 4 * u * (1 - u); b.a += dt * (f.spin || 6); if (u >= 1) { b.s = f.to; b.on = null; b.air = false; b.vy = 40; b.sqv += 7; Sfx.play('cbeltThud', 0.8); fxShake(0.3); FX.dust(b.x, b.y + b.R, 0, 16, '#ffe9f2'); if (f.end) f.end(); } return; }
  if (b.s === 'done') return; const ride = b.s === 'ride', s = b.on === null ? null : C0.S[b.on];
  if (s) {
    const lift = s.k === 'lift', sl = (s.y1 - s.y0) / (s.x1 - s.x0), push = st.q.filter(q => q.pushing && st.t - q.pushing < 0.1 && q.x < b.x === cbeltV(st, s) > 0).length; let want = cbeltV(st, s) + push * 34 * Math.sign(cbeltV(st, s) || 1); if (lift) { const L = st.lift[s.l], mid = (s.x0 + s.x1) / 2; want = L.s === 'top' ? [-1, 1][s.l] * 150 : clamp((mid - b.x) * 3, -130, 130); if (L.s === 'low' && Math.abs(b.x - mid) < 14) { L.s = 'full'; Sfx.play('cbeltDing'); } }
    if (ride) { const lean = st.q.reduce((a, q) => a + (q.s === 'ball' ? q.u + (q.k ? -0.2 : 0.2) : 0), 0); want = 385 + clamp(sl, -0.6, 0.6) * 150 + lean * 70; b.vx += (want - b.vx) * Math.min(1, dt * 1.6); } else b.vx += (want - b.vx) * Math.min(1, dt * (lift ? 5 : st.b.layer === 3 ? 2.4 : 3.2));
    b.x += b.vx * dt; b.a += b.vx / b.R * dt; const g = CBELT.gate[b.layer]; if (g !== undefined && !st.full && b.x > g - b.R - 14 && b.x < g + 60 && b.y > [0, 0, 500][b.layer]) { b.x = g - b.R - 14; b.vx = Math.min(0, b.vx); if (!st.wait) st.wait = st.t; } else st.wait = 0; if (s.x0 === 5450 && b.x > 6300 - b.R * 0.2 && b.y > 900 && st.dir[0] > 0) { b.x = 6300 - b.R * 0.2; b.vx = 0; }
    if (b.layer === 2 && s.y0 === 710 && st.dir[1] < 0 && b.x < 5450 + b.R * 0.2) { b.x = 5450 + b.R * 0.2; b.vx = 0; }
    if (b.x >= s.x0 && b.x <= s.x1) { b.y = cbeltY(st, s, b.x) - b.R; } else { const n = C0.S.find(n => n.m && n.id !== s.id && n.k !== 'heap' && cbeltOn(st, n, b.x) && Math.abs(cbeltY(st, n, b.x) - b.y - b.R) < 14); if (n) { b.on = n.id; b.y = cbeltY(st, n, b.x) - b.R; } else { b.on = null; b.vy = Math.min(0, sl * b.vx * 0.4); b.fell = b.y; if (ride) b.air = true; } }
  } else {
    const y0 = b.y + b.R; b.vy += CBELT.G * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx / b.R * dt; const y1 = b.y + b.R; if (b.vy > 0) { let hit = null, hy = 1e9; for (const id of C0.B[Math.floor(b.x / 500)] || []) { const n = C0.S[id]; if (!n.m || !cbeltOn(st, n, b.x)) continue; const y = cbeltY(st, n, b.x); if (y0 <= y + 16 && y1 >= y - 1 && y < hy) { hy = y; hit = n; } }
      if (!hit) { // it came down past the heap, against the wall of the next house (or under the line): bounced back up all the same
        const n = C0.S.find(n => n.m && n.k !== 'heap' && (ride ? n.k === 'roof' : n.fast) && b.x >= n.x0 && b.x <= n.x1); if (n && y1 > cbeltY(st, n, b.x) + (ride ? 70 : 330)) { hit = C0.S.filter(h => h.k === 'heap' && h.x0 < b.x).sort((a, c) => c.x0 - a.x0)[0] || null; hy = y1; } }
      if (hit) { const v = b.vy; b.y = hy - b.R; b.vy = 0; b.both = 0; b.air = false;
        if (hit.k === 'heap') { st.bumps++; b.sqv = 8; Sfx.play('cbeltThud', 0.7); Sfx.play('cbeltBoing', 0.6); fxShake(0.3); FX.dust(b.x, hy, 0, 18, '#fff2f8'); FX.word(ride ? 'Boing!' : 'Crash!', b.x, b.y - b.R - 50, '#ffe0f0', 34); hit.hit = st.t; for (let i = 0; i < 6; i++) { const q = b.skin.pop(); if (q) fxAdd({ kind: 'shard', x: b.x, y: b.y - b.R * 0.5, vx: _fxR(-260, 260), vy: _fxR(-520, -220), life: 1, col: q.c ? '#5aa0ff' : '#ff9a3c', size: 8, grav: 900, rot: 0, vr: 6 }); } st.sweets = Math.max(0, st.sweets - 5); b.dirty = 1; b.s = 'fly'; const n = C0.S.find(n => n.m && n.k !== 'heap' && n.k !== 'flap' && hit.back >= n.x0 && hit.back <= n.x1 && (ride ? n.k === 'roof' : n.fast)); b.f = { x0: b.x, y0: b.y, x1: hit.back, y1: cbeltY(st, n, hit.back), top: 230, T: 0.95, t: 0, to: ride ? 'ride' : 'roll', spin: 9 }; if (ride) for (const q of st.q) if (q.s === 'ball') q.vh = 300; return; }
        b.on = hit.id; b.sqv += Math.min(8, v / 110); if (v > 260) { Sfx.play('cbeltThud', clamp(60 / b.R + 0.4, 0.5, 1.3)); fxShake(clamp(v / 4000, 0.06, 0.3)); FX.dust(b.x, hy, 0, 9, '#ffe9f2'); } if (ride) b.vx += (hit.y1 - hit.y0) / (hit.x1 - hit.x0) * v * 0.12; } }
  }
  // machines: chocolate, icing, the swirl
  if (b.layer < 3 && st.full && b.x > CBELT.gate[b.layer] + 20 && b.y > [0, 0, 500][b.layer] && (b.layer !== 2 || b.y < 800)) { const g = CBELT.gate[b.layer]; if (!b.pour) { b.pour = st.t; Sfx.play('cbeltPour'); } if (b.x > g + CBELT_COAT[b.layer]) { b.layer++; b.coat = b.layer; b.n = [0, 0]; st.full = false; b.pour = 0; b.dirty = 1; b.sqv += 5; Sfx.play('cbeltCoat'); hitStop(0.05); Cam.punch(0.05); FX.ring(b.x, b.y, b.R * 2.2, ['#8a5030', '#ff9ccf', '#ff5a6a'][b.layer - 1], 9, 0.5); FX.sparks(b.x, b.y - b.R, 26, ['#c98a5a', '#ffd6ec', '#ffffff'][b.layer - 1], -1.57, 1.4, 420); FX.word(['Chocolate!', 'Icing!', 'Swirly!'][b.layer - 1], b.x, b.y - b.R - 60, '#fff2f8', 38); for (const q of st.q) { q.joy = 1; if (b.layer === 1 && q.s === 'ball') q.choc = 5; } if (b.layer < 3) st.ev.name = b.layer; } }
}
/* ---------- what happens on the way ---------- */
function cbeltTick(st, dt) {
  st.t += dt; const b = st.b, C0 = st.C; for (const c of [0, 1]) st.pop[c] = Math.max(0, st.pop[c] - dt * 3);
  if (st.t > 1.6 && !st.ev.hi && b.layer === 0 && b.x < 900) { st.ev.hi = 1; cbeltSay(st, 'Tonight we need the BIGGEST sweet in the world!', 3.6); }
  // the big switch: both at once
  if (st.pw <= 0) { if (st.pull[0] >= 1 && st.pull[1] >= 1) { st.pw = 0.001; Sfx.play('cbeltStart'); fxShake(0.2); hitStop(0.05); FX.word('Off we go!', 420, 1190, '#fff2a8', 36); st.ev.on = st.t; for (const q of st.q) q.joy = 1; } else for (const k of [0, 1]) if (st.t - (st.lv[k] || -9) > 0.05) st.pull[k] = Math.max(0, st.pull[k] - dt * 0.9); } else st.pw = Math.min(1, st.pw + dt * 0.8);
  if (st.ev.name) { const z = CBELT_ZONES[st.ev.name]; if (z && b.x > z.x - (st.ev.name === 2 ? 0 : 40)) { HUD.chapter(z.name); st.ev.name = 0; } }
  for (const l of st.lift) { if (l.s === 'full') { const up = l.on === 3 ? 185 : l.on ? 24 : 0; /* (one alone winds it up too, only very slowly) */ if (up) { l.y -= up * dt; if (Math.floor(l.y / 24) !== Math.floor((l.y + up * dt) / 24)) Sfx.play('cbeltLift'); if (l.y <= l.hi) { l.y = l.hi; l.s = 'top'; Sfx.play('cbeltDing'); FX.word('Top floor!', b.x, b.y - b.R - 40, '#fff2c8', 27); } } l.was = l.on; l.on = 0; } }
  // the runaway line
  if (b.layer === 3 && b.s !== 'ride' && b.s !== 'leap' && b.s !== 'done') {
    if (!st.ev.turbo && b.x > 7000) { st.ev.turbo = st.t; cbeltSay(st, 'We are late! Faster, FASTER!', 2.2); HUD.chapter('Too Fast!'); } const e = st.ev.turbo ? st.t - st.ev.turbo : 0; if (e > 1.3 && !st.ev.snap) { st.ev.snap = 1; Sfx.play('cbeltSnap'); Sfx.play('cbeltAlarm'); fxShake(0.35); cbeltSay(st, 'Oh. The lever came off.', 2.6); Lumen.flash('#ff5a4a', 0.3); if (typeof Music !== 'undefined') Music.cue({ rate: 1.2 }); } if (e > 1.3) st.tv = Math.min(1, st.tv + dt * 0.7);
    if (e > 1.9) { if (!st.floss) { st.floss = { x: 6640, t: 0 }; Sfx.play('cbeltPuff'); Sfx.play('cbeltRumble'); } const f = st.floss; f.t += dt; f.x += Math.max(0, b.x - 350 + Math.sin(f.t * 1.1) * 60 - f.x) * Math.min(1, dt * 1.6); if (Math.floor(f.t / 2.4) !== Math.floor((f.t - dt) / 2.4)) { Sfx.play('cbeltRumble'); fxShake(0.12); } if (Math.floor(f.t / 5) !== Math.floor((f.t - dt) / 5)) Sfx.play('cbeltAlarm'); }
    st.flap.forEach((f, i) => { if (f.s !== 'up') return; const v = C0.V[i], inside = b.x + b.R * 0.6 > v.x0 && b.x - b.R * 0.6 < v.x1 && b.y + b.R > v.y + 24; f.u = clamp(f.u + dt * (inside ? -6 : 3.2), 0, 1); });   // (pulled too late: the ball in the hole keeps it down)
    if (b.x > 12560 && !st.ev.hop) { st.ev.hop = 1; for (const q of st.q) if (q.s !== 'ball') { cbeltFlyTo(st, q, { ball: 1, T: 0.7, top: 150 }); q.stack.length = 0; } HUD.say('Hold on!', 1.6); }
    if (b.x > CBELT.win && !st.ev.out) { st.ev.out = st.t; st.floss = st.floss || { x: b.x - 500, t: 0 }; Sfx.play('cbeltGlass'); Sfx.play('cbeltWhee'); fxShake(0.6); hitStop(0.14); G.slow = Math.max(G.slow || 0, 0.7); Lumen.flash('#ffe2b0', 0.5); for (let i = 0; i < 60; i++) fxAdd({ kind: 'shard', x: 13000, y: b.y + _fxR(-190, 170), vx: _fxR(60, 760), vy: _fxR(-420, 260), life: _fxR(0.8, 1.9), col: ['#ffd6e8', '#fff6d0', '#ffb0c8', '#d8f4ff'][i & 3], size: _fxR(6, 15), grav: 620, rot: _fxR(0, 6), vr: _fxR(-9, 9) }); b.s = 'fly'; b.f = { x0: b.x, y0: b.y, x1: CBELT.ride + 120, y1: 1006, top: 90, T: 1.35, t: 0, to: 'ride', spin: 4, end: () => { st.ev.land = st.t; b.vx = 380; if (typeof Music !== 'undefined') Music.cue({ rate: 1.1 }); } }; for (const q of st.q) { if (q.s !== 'ball') cbeltFlyTo(st, q, { ball: 1, T: 0.3, top: 40 }); q.joy = 2; q.stack.length = 0; } st.I = []; }
  }
  if (b.s === 'ride') cbeltRide(st, dt); cbeltBall(st, dt); cbeltPresses(st, dt); for (const q of st.q) { q.press = 0; cbeltHero(st, q, dt); } cbeltSweets(st, dt); if (b.s === 'leap') cbeltLeap(st, dt); cbeltCam(st, dt);
  if (st.done) { st.done += dt; if (Math.floor(st.done * 3) !== Math.floor((st.done - dt) * 3) && st.done < 6) { const x = b.x + _fxR(-420, 420), y = b.y - _fxR(120, 330), col = ['#e08a96', '#ecc566', '#9cc4d8', '#b8cc84', '#e6a468'][Math.random() * 5 | 0]; (st.fw = st.fw || []).push({ x, y, t: st.t, c: col, r: _fxR(70, 130), n: st.fw.length }); Sfx.play('cbeltFire'); } if (st.done > 4.4 && !st.clear) { st.clear = 1; levelClear(); } }
}
function cbeltSay(st, str, secs) { st.say = { str, t: st.t, secs }; Sfx.play('cbeltTalk'); }
/* ---------- on the roofs ---------- */
function cbeltRide(st, dt) {
  const b = st.b, C0 = st.C; for (const o of C0.O) { if (o.k === 'gap' || st.ob[o.id]) continue; const X = o.x; if (X < b.x - 300) { st.ob[o.id] = { t: st.t, k: 'past' }; continue; } if (X > b.x + 400) break;
    if (o.roll) { if (Math.abs(X - b.x) < b.R * 0.9 && b.y + b.R > o.y - 40) { st.ob[o.id] = { t: st.t, k: 'stuck' }; b.skin.push({ k: o.k, c: 3, a: Math.atan2(X - b.x, 1.2 * b.R) - b.a + 1.2, r: b.R, z: 1, s: 1, big: 1 }); b.dirty = 1; st.sweets += 2; st.big = (st.big || 0) + 1; Sfx.play('cbeltCrunch', 1 + (st.big % 4) * 0.1); FX.word(['Yoink!', 'Got it!', 'Mine!', 'Whoops!', 'Hello!'][st.big % 5], X, o.y - 150, '#fff2c8', 27); FX.dust(X, o.y, 0, 8); FX.sparks(X, o.y - 40, 10, '#ffe08a'); b.sqv += 1.5; } }
    else if (o.hop) { if (Math.abs(X - b.x) < b.R * 0.62) { if (b.y + b.R > o.y - 46) { st.ob[o.id] = { t: st.t, k: 'smash' }; st.bumps++; b.vx *= 0.55; b.sqv += 6; Sfx.play('cbeltCrunch', 0.7); fxShake(0.3); hitStop(0.05); FX.word('Crunch!', X, o.y - 160, '#ffe0c0', 32); FX.shards(X, o.y - 40, 16, ['#c8784a', '#fff2e6', '#ff7a9a']); for (const q of st.q) if (q.s === 'ball') { q.vh = 260; q.stun = 0.35; } st.sweets = Math.max(0, st.sweets - 3); } } else if (X < b.x - b.R * 0.62 && !o.ok) { st.ob[o.id] = { t: st.t, k: 'over' }; st.sweets += 3; Sfx.play('cbeltFull'); FX.word('+3', b.x, b.y - b.R - 110, '#ffd447', 26); } }
    else if (o.duck) for (const q of st.q) { if (q.s !== 'ball' || Math.abs(q.x - X) > 24) continue; const key = o.id + 'h' + q.k; if (st.ob[key]) continue; if (!q.duck || q.h > 14) { st.ob[key] = 1; if (q.safe > 0) continue; cbeltBump(st, q, 'Bonk!', 0.4); if (o.k === 'wash') q.wash = st.t; q.s = 'roll'; q.w = -1; q.a = q.u; q.t = 0; b.sqv += 1; } else { st.ob[key] = 1; st.sweets++; FX.word('Phew!', q.x, q.y - 60, '#e8fff0', 20); } } }
  if (b.x > C0.end - 6) { b.s = 'leap'; b.t = 0; b.L = { x0: b.x, y0: b.y, t: 0, T: 2.5 }; G.slow = Math.max(G.slow || 0, 0.35); Sfx.play('cbeltWhee', 0.8); for (const q of st.q) { q.joy = 3; if (q.s !== 'ball' && q.s !== 'roll') cbeltFlyTo(st, q, { ball: 1, T: 0.3, top: 30 }); } b.on = null; b.air = false; }
}
function cbeltLeap(st, dt) { // the last jump, over the moon and down onto the stick
  const b = st.b, L = b.L, S = st.C.stick; if (st.done) return; L.t += dt; const u = Math.min(1, L.t / L.T); b.x = L.x0 + (S.x - L.x0) * u; b.vx = (S.x - L.x0) / L.T; b.y = L.y0 + (S.y - b.R * 0.4 - L.y0) * u - 330 * 4 * u * (1 - u); b.a += dt * 4.2 * (1 - u * 0.6); if (Math.random() < dt * 40) FX.sparks(b.x - 30, b.y + _fxR(-60, 60), 1, '#fff2c8', 3.14, 0.5, 120);
  if (u >= 1) { st.done = 0.001; b.s = 'done'; b.vx = 0; b.sqv = 11; b.vy = 0; Sfx.play('cbeltThud', 0.5); Sfx.play('cbeltEnd'); fxShake(0.6); hitStop(0.12); Cam.punch(0.1); FX.ring(b.x, b.y, b.R * 2.4, '#fff2f8', 12, 0.6); FX.sparks(b.x, b.y, 60, '#ffd447', null, 0, 640); FX.word('THE BIGGEST SWEET IN THE WORLD!', b.x, b.y - b.R - 216, '#fff2a8', 44); for (const q of st.q) { q.joy = 9; if (q.s !== 'ball') { q.s = 'ball'; q.u = q.k ? 0.2 : -0.2; } q.vh = 520; q.h = 1; } }
}
/* ---------- the camera ---------- */
function cbeltCam(st, dt, snap) {
  const b = st.b, use = st.q.filter(q => q.s !== 'fly' || q.t > 0.2), xs = use.map(q => q.x), ys = use.map(q => q.y - 20); let x0 = Math.min(b.x, ...xs), x1 = Math.max(b.x, ...xs), y0 = Math.min(b.y, ...ys), y1 = Math.max(b.y, ...ys), w, cx, cy; const z = b.layer;
  if (b.s === 'hang' || st.pw <= 0) { w = 940; cx = 480; cy = 1200; } else if (b.s === 'ride' || (b.s === 'fly' && b.x > CBELT.win)) { w = 1240; cx = b.x + 300; cy = b.y - 60; } else if (b.s === 'leap') { w = 1500; cx = b.x + 190; cy = b.y + 60; } else if (b.s === 'done') { w = 1380; cx = b.x; cy = b.y + 60; }
  else { const pad = z === 3 ? 330 : 300; w = clamp(Math.max(x1 - x0 + pad, (y1 - y0 + 250) * 1.7778), [1010, 1060, 1120, 1240][z], 1560); cx = (x0 + x1) / 2 * 0.55 + (b.x + (z === 3 ? 150 : b.vx * 0.6)) * 0.45; cy = clamp((y0 + y1) / 2 - 20, b.y - 330, b.y + 260) * 0.7 + (b.y - (z === 0 ? 100 : 120)) * 0.3; if (z === 3) cx = Math.max(cx, b.x + 90); const half = w / 2 - 60; cx = clamp(cx, x1 - half, x0 + half); if (x1 - x0 > w - 120) cx = (x0 + x1) / 2; }
  const c = st.cam || (st.cam = { cx, cy, w }); if (snap) Object.assign(c, { cx, cy, w }); const f = k => 1 - Math.exp(-dt * k), v = b.s === 'hang' ? 0 : b.vx * (z === 3 || b.layer > 3 ? 1 : 0.5); c.cx += v * dt; c.cx += (cx - c.cx) * f(b.s === 'ride' ? 4 : 2.6); c.cy += (cy - c.cy) * f(b.s === 'ride' ? 5 : 3); c.w += (w - c.w) * f(1.8); const h = c.w * 0.5625; c.cx = Math.max(c.cx, c.w / 2 + 10); if (z < 3 && b.s !== 'ride') c.cy = Math.min(c.cy, 1540 - h / 2); c.x0 = c.cx - c.w / 2; c.y0 = c.cy - h / 2; c.y1 = c.cy + h / 2;
  Cam.show(c.x0, c.y0, c.w, h, 0.4); const t = Cam.want(); Cam.cx = t.cx; Cam.cy = t.cy; Cam._z = t.z; if (snap) Cam.place();
}
MODES.conveyor = {
  medals: { bronze: 'Get the giant sweet out', goals: [{ key: 'sweets', gold: 240, silver: 150, more: true, word: 'sweet' }, { key: 'time', gold: 240, silver: 340 }, { key: 'bumps', gold: 12, silver: 24, word: 'bump' }] },
  medalValues() { const s = G.mst; return { sweets: s.sweets, bumps: s.bumps }; },
  stats() { const s = G.mst; return [['Sweets', String(s.sweets)], ['Gold ones', String(s.gold)], ['Tossed to each other', String(s.passes)], ['Rolled up', String(s.rolled)]]; },
  setup(st, L) { for (const row of L.grid) row.fill('.'); Object.assign(st, cbeltFresh(+MODES.conveyor.testX || 0)); for (const p of G.players) Object.assign(p, { alive: false, respawnT: Infinity }); if (typeof Music !== 'undefined') Music.cue({ rate: 1 }); cbeltCam(st, 0, true); },
  step(dt) { cbeltTick(G.mst, dt); },
  test: { on: cbeltOn, y: cbeltY, v: cbeltV, use: cbeltUse, floor: cbeltFloor },
};
