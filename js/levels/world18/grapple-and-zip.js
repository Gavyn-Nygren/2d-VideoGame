/* Pip & Bo - 18-2 Grapple & Zip (rebuilt Dec 2026, team): Queen Squawk, a gull as big as a rowing boat, steals the treasure
   chest off the lookout, and Pip and Bo go after her with nothing but a hook on a rope each. One chase without a break: down
   the long lines of Lookout Cliffs, mast to mast over a fleet, over bridges that fall apart behind them, through the powder
   caves with a burning fuse at their backs, hanging from the Queen herself, and across a wreck whose masts come down on them.

   Both have the same moves everywhere (no jobs, no swaps):
     on a rope they hang from their hook and it goes by itself; ◀ ▶ slower, faster; jump = a hop off the line and back on;
                 down = let go, onto the line below
     the action  throws the hook: at a gold ring in reach it holds, and they swing for as long as the key is held; anywhere
                 else it shoos what sits on the rope ahead
     two rings   (the drawbridge, the bending mast, the Queen) only give when both pull at the same time
   ownStep: the heroes are this file's own (st.q: x, y = the feet, s = what they are doing). gzipCourse() holds the whole way:
   S surfaces (decks, ropes, bridges, masts: each a line y = f(x)), R rings, O things in the way, C coins, E events. Whoever
   falls or stays behind is pulled along by the other ('tail'). To test from a part: MODES.grapple.testX = px.
   What it looks like: grapple-and-zip-art.js, backdrops gz* in pirate-scenes.js. Every global is prefixed gzip / GZIP / GZART. */
'use strict';

const GZIP = { W: 42600, H: 2400, SEA: 2110, SEA2: 1500, G: 1500, run: 335, jump: 590, hang: 44, reach: 365, pull: 500, r0: 29950, r1: 36950 };
const GZIP_ZONES = [
  { k: 'cliffs', x: 0, name: 'After her!' }, { k: 'fleet', x: 9700, name: 'The Fleet' }, { k: 'bridges', x: 18000, name: 'Rattlebone Bridges' },
  { k: 'caves', x: 23300, name: 'The Powder Caves' }, { k: 'ride', x: 29500, name: '' }, { k: 'wreck', x: 37050, name: 'Timber!' }, { k: 'home', x: 41300, name: '' },
];
const gzipZone = x => { let k = 0; for (let i = 0; i < GZIP_ZONES.length; i++) if (x >= GZIP_ZONES[i].x) k = i; return GZIP_ZONES[k]; };
const gzipSeaY = x => (x < 30000 ? GZIP.SEA : GZIP.SEA2); // the open sea of the fleet, and the bay of the wrecks behind the hills
const gzipE = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };

/* ---------- the way ---------- */
let _gzipC = null;
function gzipCourse() {
  if (_gzipC) return _gzipC;
  const S = [], R = [], O = [], C = [], E = [], H = GZIP.hang;
  const surf = (k, x0, y0, x1, y1, o) => { const s = Object.assign({ k, id: S.length, x0, y0, x1, y1, sag: 0 }, o); S.push(s); return s; };
  const deck = (x0, x1, y, art, o) => surf('deck', x0, y, x1, y, Object.assign({ art }, o)), ring = (x, y, o) => { const r = Object.assign({ x, y, id: R.length }, o); R.push(r); return r; };
  const at = (s, x) => { const u = (x - s.x0) / (s.x1 - s.x0); return s.y0 + (s.y1 - s.y0) * u + s.sag * 4 * u * (1 - u); };
  const coin = (x, y) => C.push({ x, y }), ev = (x, k, o) => E.push(Object.assign({ x, k }, o));
  // the coins Queen Squawk loses on the way show where to go: along the rope, over what sits on it, through the swings
  const fill = (s, o = {}) => { const list = O.filter(q => q.s === s.id), up = s.k === 'rope' ? 24 : -26; let n = 0; for (let x = s.x0 + (o.from || 110); x < s.x1 - 70; x += 50) { n++; const near = list.find(q => Math.abs(q.x - x) < 118); if (near) continue; if (n % 10 < 7) coin(x, at(s, x) + up); } if (!o.flat) for (const q of list) if (!q.next) for (let i = 0; i < 5; i++) { const u = i / 4, x = q.x - 86 + u * 172; coin(x, at(s, x) + up - 46 - Math.sin(u * 3.1416) * 36); } };
  const rope = (x0, y0, x1, y1, sag, obs = [], o = {}) => { const s = surf('rope', x0, y0, x1, y1, Object.assign({ sag }, o)); let was = -999; for (const [x, k] of obs) { O.push({ s: s.id, x, k, i: O.length, next: x - was < 200 }); was = x; } if (!o.bare) fill(s, o); return s; };
  const swing = (x, y, o) => { const r = ring(x, y, o); for (let i = 0; i < 7; i++) { const a = -0.75 + i * 0.25; coin(x + Math.sin(a) * 236, y + Math.cos(a) * 236 + 18); } return r; };
  const arc = (x0, y0, x1, y1, top, n) => { for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; coin(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - top * 4 * u * (1 - u)); } };

  // ---- Lookout Cliffs: learn to ride, hop, shoo and swing
  deck(60, 770, 620, 'crag');
  rope(720, 578, 2330, 1010, 70, [[1420, 'lamp'], [1880, 'gull']]);
  deck(2260, 2570, 1072, 'hut');
  rope(2540, 1026, 4170, 1250, 80, [[3080, 'fish'], [3520, 'gull'], [3880, 'lamp']]);
  ring(2790, 760); rope(2960, 850, 3920, 960, 40, [[3420, 'lamp']]);
  deck(4110, 4490, 1312, 'ledge');
  swing(4750, 1050); swing(5170, 1040);
  rope(5350, 1190, 6790, 1440, 80, [[5800, 'gull'], [5890, 'gull'], [6260, 'fish'], [6560, 'lamp']]);
  deck(6730, 6990, 1502, 'hut');
  rope(6960, 1460, 8560, 1560, 60, [[7500, 'gull'], [7900, 'fish'], [8260, 'lamp']]); rope(7230, 1590, 8500, 1650, 60, [[7760, 'lamp'], [8160, 'gull']]);
  deck(8430, 9170, 1702, 'fort'); ev(8800, 'gate', { g: 'bridge', at: 9130, rx: 9560, ry: 1376 });
  surf('deck', 9170, 1702, 9600, 1702, { art: 'draw', off: 1 }); deck(9600, 9930, 1702, 'gate');

  // ---- the Fleet: over the masts of four ships that roll in the swell
  rope(9900, 1660, 11080, 1716, 70, [[10330, 'gull'], [10700, 'lamp']], { b1: 1 });
  deck(11020, 11210, 1790, 'nest', { b0: 1, b1: 1, ship: 1 });
  surf('sail', 11235, 1935, 11640, 1935, { b0: 1, b1: 1, ship: 1 }); arc(11440, 1880, 11640, 1700, 60, 4);
  swing(11800, 1450);
  rope(12010, 1590, 13510, 1756, 80, [[12500, 'gull'], [12590, 'gull'], [12680, 'gull'], [12770, 'gull'], [13130, 'fish']], { b1: 2 }); ev(12200, 'squawk');
  deck(13450, 13650, 1830, 'nest', { b0: 2, b1: 2, ship: 2 });
  swing(13900, 1570, { sway: 46 }); swing(14330, 1540); swing(14750, 1560, { sway: 40 });
  deck(14930, 15130, 1780, 'nest', { b0: 3, b1: 3, ship: 3 });
  rope(15100, 1738, 16520, 1800, 70, [[15540, 'gull'], [15860, 'lamp'], [16200, 'gull']], { b0: 3, b1: 4 }); rope(15230, 1880, 16460, 1880, 40, [[15680, 'fish'], [16060, 'lamp']], { b0: 3, b1: 4 });
  deck(16430, 17260, 1930, 'ship', { b0: 4, b1: 4, ship: 4 }); ev(16700, 'gate', { g: 'sling', at: 16880, rx: 17120, ry: 1560, b: 4 });
  arc(16900, 1840, 18440, 1000, 640, 30);

  // ---- Rattlebone Bridges: run
  deck(18340, 18770, 1060, 'rock');
  const br = (x0, y0, x1, y1, sag, v, holes) => { const s = surf('bridge', x0, y0, x1, y1, { sag, v, holes }); for (let x = x0 + 90; x < x1 - 60; x += 50) { const h = holes.find(q => x > q[0] - 50 && x < q[1] + 50); if (h) { if (x > h[0] - 50 && x < h[0] + 1) for (let i = 0; i < 4; i++) { const u = i / 3; coin(h[0] - 50 + u * (h[1] - h[0] + 100), at(s, h[0]) - 66 - Math.sin(u * 3.1416) * 44); } continue; } if (Math.floor((x - x0) / 50) % 9 < 5) coin(x, at(s, x) - 26); } return s; };
  br(18770, 1060, 20090, 1060, 90, 262, [[19180, 19262], [19610, 19700]]); ev(18500, 'peck');
  deck(20090, 20340, 1060, 'rock');
  swing(20600, 790);
  br(20760, 1020, 22020, 910, 100, 285, [[21120, 21210], [21540, 21640]]);
  swing(22250, 640);
  deck(22430, 22720, 900, 'rock');
  rope(22690, 858, 23720, 1300, 50, []);

  // ---- the Powder Caves: somebody lit the rope
  deck(23640, 24010, 1362, 'cave'); ev(23800, 'fuse');
  rope(23980, 1320, 25370, 1490, 90, [[24480, 'keg'], [24860, 'keg'], [25150, 'bat']], { fuse: 1 });
  rope(25400, 1500, 26820, 1598, 60, [[25860, 'bat'], [26200, 'keg'], [26530, 'keg']], { fuse: 1 }); rope(25560, 1640, 26740, 1600, 120, [[25980, 'keg'], [26400, 'bat']], { fuse: 1 });
  deck(26750, 27000, 1650, 'cave');
  swing(27240, 1370); swing(27660, 1360);
  rope(27830, 1490, 29460, 1540, 240, [[28330, 'bat'], [28850, 'keg']], { fuse: 1 }); ev(29380, 'kaboom');
  arc(29470, 1500, 29950, 960, 60, 9);

  // ---- hanging from the Queen (gzipRide): coins to swing into, needles to pull the feet up for, kites to hang low under
  const ride = { O: [], H: [31600, 33800, 35950] }; const X0 = GZIP.r0, qy = gzipQueenY;
  for (const [dx, k] of [[900, 'needle'], [1250, 'kite'], [2150, 'needle'], [2480, 'kite'], [2800, 'needle'], [4050, 'kite'], [4380, 'needle'], [4700, 'needle'], [5000, 'kite'], [6050, 'needle'], [6350, 'kite']]) ride.O.push({ x: X0 + dx, y: qy(X0 + dx) + (k === 'needle' ? 338 : 196), k, i: ride.O.length });
  for (let i = 0; i < 96; i++) { const x = X0 + 330 + i * 67, o = ride.O.find(q => Math.abs(q.x - x) < 170), g = Math.floor(i / 6); if (i % 6 === 5) continue; coin(x, qy(x) + (o ? (o.k === 'needle' ? 236 : 372) : [250, 330, 280, 360][g % 4] + Math.sin(i * 0.9) * 18)); }

  // ---- Timber!
  deck(37280, 37870, 1160, 'topsail'); deck(37870, 38350, 1200, 'wreck', { crack: 1 }); surf('mast', 38400, 1190, 39190, 1250, { off: 1, m: 0 });
  deck(39190, 39570, 1250, 'wreck', { crack: 1 }); surf('mast', 39620, 1270, 40430, 900, { off: 1, m: 1 }); deck(40430, 40770, 900, 'wreck', { crack: 1 });
  deck(40850, 41040, 840, 'top', { m: 2 }); deck(41380, 42560, 1420, 'home');
  for (const [m, x] of [[0, 37930], [1, 39240]]) ev(x, 'timber', { m }); O.push({ s: S.find(s => s.m === 0).id, x: 38800, k: 'yard', i: O.length }); O.push({ s: S.find(s => s.m === 1).id, x: 40010, k: 'yard', i: O.length });
  for (const s of S) if (s.art === 'topsail' || s.art === 'wreck' || s.k === 'mast') fill(s);
  arc(38360, 1190, 38420, 1190, 60, 2); arc(39570, 1240, 39640, 1240, 60, 2); arc(40740, 880, 40900, 830, 70, 4);

  C.sort((a, b) => a.x - b.x); C.forEach((c, i) => { c.i = i; }); E.sort((a, b) => a.x - b.x); const B = []; for (const s of S) for (let b = Math.floor((s.x0 - 60) / 600); b <= (s.x1 + 60 + (s.m === 2 ? 1200 : 0)) / 600; b++) (B[b] = B[b] || []).push(s.id);
  return (_gzipC = { S, R, O, C, E, B, ride });
}
// how high Queen Squawk flies while they hang from her
function gzipQueenY(x) { return 790 + Math.sin((x - GZIP.r0) / 520) * 80 + Math.sin((x - GZIP.r0) / 231 + 1) * 34; }
const gzipBob = (b, t) => (b ? Math.sin(t * 0.85 + b * 1.9) * 13 : 0);
// the top of surface s at x: where a deck carries feet, and a rope hands
function gzipY(st, s, x) {
  const f = st.sf[s.id], x0 = f ? f.x0 : s.x0, x1 = f ? f.x1 : s.x1, y0 = f ? f.y0 : s.y0, y1 = f ? f.y1 : s.y1, u = clamp((x - x0) / (x1 - x0), 0, 1);
  return y0 + (y1 - y0) * u + s.sag * 4 * u * (1 - u) + (s.b0 || s.b1 ? gzipBob(s.b0, st.t) * (1 - u) + gzipBob(s.b1, st.t) * u : 0) + (s.give ? 0 : 0);
}
const gzipX = (st, s) => { const f = st.sf[s.id]; return f ? [f.x0, f.x1] : [s.x0, s.x1]; };
const gzipOn = (st, s, x) => { const [a, b] = gzipX(st, s); if (x < a || x > b || st.off[s.id]) return false; if (s.k === 'bridge') { if (x < (st.crum[s.id] || -1)) return false; for (const h of s.holes) if (x > h[0] + 6 && x < h[1] - 6) return false; } return true; };
const gzipRing = (st, r) => [r.x + (r.sway ? Math.sin(st.t * 1.5 + r.id) * r.sway : 0), r.y + gzipBob(r.b, st.t)];

/* ---------- sounds, the song, the level's entry ---------- */
Object.assign(Sfx.extra, {
  gzipHop(p) { this.tone(280 * p, 0.15, 'sine', 0.06, 560 * p); }, gzipLand(p) { this.noise(0.1, { f: 500 * p, to: 160, vol: 0.1 }); }, gzipThrow(p) { this.noise(0.16, { f: 900 * p, to: 3200, vol: 0.07 }); this.tone(520 * p, 0.1, 'triangle', 0.04, 980 * p); },
  gzipCatch(p) { this.tone(1240 * p, 0.12, 'triangle', 0.08, 1180); this.tone(1860 * p, 0.2, 'sine', 0.05, null, 0.03); this.noise(0.05, { f: 5200, to: 2600, vol: 0.09 }); }, gzipTwang(p) { this.tone(190 * p, 0.32, 'triangle', 0.09, 150 * p); this.tone(380 * p, 0.2, 'sawtooth', 0.018, 300 * p); this.noise(0.18, { f: 2600, to: 5200, vol: 0.04 }); },
  gzipWhee(p = 1) { this.tone(420 * p, 0.5, 'triangle', 0.05, 980 * p); this.noise(0.5, { f: 600, to: 2400, vol: 0.05 }); }, gzipBoing(p) { this.tone(130 * p, 0.42, 'sine', 0.16, 520 * p); this.tone(260 * p, 0.3, 'triangle', 0.05, 900 * p, 0.03); },
  gzipCoin(p) { this.tone(1046 * p, 0.05, 'triangle', 0.048); this.tone(1568 * p, 0.1, 'triangle', 0.042, null, 0.045); }, gzipOof(p) { this.tone(310 * p, 0.2, 'square', 0.05, 110 * p); this.tone(150 * p, 0.2, 'sine', 0.1, 70, 0.04); }, gzipFall(p) { this.tone(900 * p, 0.7, 'triangle', 0.06, 160 * p); },
  gzipSquawk() { this.tone(980, 0.09, 'sawtooth', 0.05, 640); this.tone(1240, 0.13, 'sawtooth', 0.045, 520, 0.1); }, gzipScream() { this.tone(740, 0.16, 'sawtooth', 0.09, 1150); this.tone(1180, 0.5, 'sawtooth', 0.08, 430, 0.15); this.tone(590, 0.55, 'square', 0.035, 260, 0.15); this.noise(0.5, { f: 2600, to: 700, vol: 0.09 }); }, gzipLaugh() { for (let i = 0; i < 4; i++) this.tone(880 - i * 70, 0.1, 'sawtooth', 0.045, 640 - i * 50, i * 0.12); }, gzipPant() { for (let i = 0; i < 3; i++) this.noise(0.14, { f: 900, to: 500, vol: 0.07 }); this.tone(330, 0.5, 'triangle', 0.05, 220); },
  gzipSock() { this.noise(0.2, { f: 700, to: 200, vol: 0.12 }); this.tone(160, 0.24, 'sine', 0.08, 110); }, gzipLamp() { [1320, 1980, 2640].forEach(f => this.tone(f, 0.4, 'sine', 0.035, f * 0.99)); }, gzipCreak(p = 1) { this.tone(140 * p, 0.35, 'sawtooth', 0.026, 90 * p); this.tone(212 * p, 0.24, 'sawtooth', 0.016, 150, 0.16); }, gzipSnap() { this.noise(0.09, { f: 5200, to: 1200, vol: 0.22 }); this.tone(820, 0.12, 'sawtooth', 0.05, 160); },
  gzipPlank(p) { this.tone(230 * p, 0.09, 'square', 0.03, 120); this.noise(0.07, { f: 1500 * p, to: 500, vol: 0.06 }); }, gzipSlam() { this.tone(66, 0.55, 'sine', 0.28, 28); this.noise(0.4, { f: 900, to: 80, vol: 0.24 }); }, gzipBoom() { this.tone(56, 0.8, 'sine', 0.28, 26); this.noise(0.7, { f: 1500, to: 60, vol: 0.28 }); }, gzipSling() { this.tone(90, 0.5, 'sawtooth', 0.1, 420); this.noise(0.6, { f: 400, to: 3600, vol: 0.18 }); },
  gzipFuse() { this.noise(0.8, { f: 5200, to: 7000, vol: 0.08 }); }, gzipSizz() { this.noise(0.16, { f: 6000, to: 7400, vol: 0.022 }); }, gzipSizzle() { this.noise(0.5, { f: 3000, to: 7000, vol: 0.12 }); this.tone(500, 0.3, 'square', 0.04, 1200); }, gzipHeave(p) { this.tone(200 * p, 0.22, 'square', 0.07, 330 * p); this.tone(400 * p, 0.2, 'triangle', 0.06, 620 * p); },
  gzipFlag() { [659, 880, 1175, 1568].forEach((f, i) => this.tone(f, 0.09, 'triangle', 0.05, null, i * 0.05)); }, gzipChest() { this.tone(180, 0.3, 'sawtooth', 0.04, 260); [784, 988, 1175, 1568, 1976].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.05, null, 0.16 + i * 0.07)); }, gzipFanfare() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.06, null, i * 0.11)); }, gzipFirework() { this.tone(640, 0.3, 'sine', 0.03, 1900); this.noise(0.5, { f: 3400, to: 400, vol: 0.1 }); },
});
SONGS.skylines = { // a jig that keeps running
  bpm: 164, vol: 0.23, root: 52, scale: 'mixo', swing: 0.24, form: ['A', 'B', 'A2', 'C', 'B', 'A2'],
  inst: { lead: 'whistle', bass: 'upright', arp: 'pluck', comp: 'banjo', pad: 'strings' }, oct: { lead: 1 },
  bass: '0 . 4 . 0 . 4 5', comp: 'x . x x . x x .', arp: '0 4 2 4 7 4 2 4 0 4 2 7 9 7 4 2',
  drums: { k: 'x..x..x...x.x...', s: '....x..x....x..x', z: 'xxxxxxxxxxxxxxxx', D: 'x.....x...x...x.' },
  sec: {
    A: { ch: [0, 6, 0, 4], lead: ['0 2 4 7 4 2 4 .', '6 8 10 8 6 4 6 .', '7 9 11 9 7 4 2 4', '6 4 2 1 0 - . .'] },
    A2: { ch: [0, 6, 0, [4, 0]], lead: ['7 . 9 11 9 7 4 7', '10 8 6 8 10 13 10 8', '11 9 7 9 11 14 11 9', '8 6 4 1 0 - - .'] },
    B: { ch: [3, 0, 6, 4], lead: ['10 - 12 10 7 5 7 -', '11 - 9 7 4 2 4 -', '13 10 8 6 8 10 13 -', '11 9 8 6 4 6 8 .'], drums: { k: 'x...x...x...x...', s: '..x...x...x...x.', z: 'x.xxx.xxx.xxx.xx' } },
    C: { ch: [5, 6, 0, 0], lead: ['12 - 9 7 5 7 9 .', '13 - 10 8 6 8 10 .', '14 11 9 7 9 11 14 11', '7 4 2 4 0 - - .'], drums: { k: 'x.......x.......', D: 'x..x..x.x..x.x.x', s: '............x.xx' } },
  },
};
(() => { // the level's own entry (js/levels/level-list.js keeps only its name)
  const LV = LEVELS.find(l => l.name === 'Grapple & Zip'); if (!LV) return; const cols = GZIP.W / 30, rows = GZIP.H / 30, row = '.'.repeat(cols);
  Object.assign(LV, {
    kind: 'team', mode: 'grapple', ownStep: true, big: true, noFalls: true, recordName: 'Grapple & Zip 2', music: 'skylines', theme: { scene: 'gzCliffs', stoneLook: 'none', life: '', motes: '' },
    cam: { zoom: 1.1, min: 0.56, look: 0, pad: [100, 100], leash: false }, act: { label: 'hook' },
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump <kbd>S</kbd> let go', bo: '<kbd>←</kbd><kbd>→</kbd> move <kbd>↑</kbd> jump <kbd>↓</kbd> let go', pad: 'stick ◀ ▶ move, <span data-glyph="a"></span> jump, down lets go,' },
    howTo: ['Hold the hook on a gold ring to swing, let it go to fly.', 'On a rope the hook shoos gulls away.'],
    tip: 'Queen Squawk has your treasure! Ride the ropes, swing on your hooks, and catch that gull.',
    switches: {}, signs: [], map: Array.from({ length: rows }, (_, y) => (y === 20 ? '.'.repeat(8) + '1.2'.padEnd(cols - 8, '.') : row)),
  });
})();

/* ---------- the heroes: running, riding a rope, flying, swinging ---------- */
function gzipFresh(at) {
  const C0 = gzipCourse(), st = { C: C0, t: at > 100 ? 9 : 0, sf: {}, off: {}, crum: {}, got: {}, coins: 0, pop: 0, bumps: 0, oops: 0, shoos: 0, swings: 0, ob: C0.O.map(() => 0), ei: 0, ci: 0, gates: {}, fires: null, fw: [], bits: [], masts: [{ s: 'up', t: 0 }, { s: 'up', t: 0 }, { s: 'up', t: 0 }], ride: null, qn: { x: -260, y: 120, vx: 0, vy: 0, a: 0, s: 'come', t: 0, open: 0, chest: false }, chest: { x: 600, y: 620, s: at > 100 ? 'gone' : 'deck' }, zn: gzipZone(at), say: null, best: [0, 0] };
  for (const s of C0.S) if (s.off) st.off[s.id] = true; let s0 = C0.S[0]; if (at > 100) { s0 = C0.S.filter(s => s.k === 'deck' && !s.off && s.x0 <= at && s.m === undefined).pop() || s0; while (st.ei < C0.E.length && C0.E[st.ei].x < s0.x0) { const e = C0.E[st.ei++]; if (e.k === 'gate') { st.gates[e.g] = Object.assign({ s: 'done', pr: 1, t: 9 }, e); if (e.g === 'bridge') delete st.off[C0.S.find(s => s.art === 'draw').id]; } if (e.k === 'timber') gzipMastDown(st, e.m); } Object.assign(st.qn, { s: 'away', chest: true, x: at + 900, y: 200 }); }
  st.q = [0, 1].map(k => { const x = Math.max(s0.x0 + 40, at > 100 ? Math.min(at, s0.x1 - 90) : 250) + k * 46; return { k, s: 'run', on: s0.id, x, y: s0.y0, vx: 0, vy: 0, face: 1, t: 0, stun: 0, safe: 0, joy: 0, sq: 0, sw: 0, cd: 0, jb: 0, co: 0, sock: 0, soot: 0, no: -1, noT: 0, L: 240, th: 0, om: 0, a: 0 }; }); st.cp = { id: s0.id, x: st.q[0].x }; st.lead = st.q[1].x; return st;
}
const gzipP = k => (k ? 0.86 : 1.12);
function gzipTake(st, q, x, y) { st.coins++; st.pop = 1; st.run = st.t - (st.runT || -9) < 0.7 ? Math.min(14, (st.run || 0) + 1) : 0; st.runT = st.t; Sfx.play('gzipCoin', 1 + st.run * 0.05); FX.glint(x, y, '#fff2a8', 11); }
function gzipBump(st, q, word, o = {}) { // something hard on the way: it costs speed and two coins, never the ride
  if (q.safe > 0) return; q.stun = o.stun || 0.4; q.safe = 1.1; st.bumps++; q.vx *= 0.42; q.why = word; const n = Math.min(2, st.coins); st.coins -= n; for (let i = 0; i < n * 3; i++) FX.sparks(q.x, q.y - 20, 1, '#ffd447', -1.57, 1.2, 260); FX.hit(q.x + 14, q.y - 20, { k: 0.7, col: '#fff0b0' }); FX.word(word, q.x, q.y - 60, '#fff2c8', 23); Sfx.play('gzipOof', gzipP(q.k)); Cam.kick(-5, 0); rumble(q.k, 0.4, 0.4, 120);
}
// what the hook would catch from here
function gzipAim(st, q) {
  for (const k in st.gates) { const g = st.gates[k]; if (g.s === 'up' && q.s === 'run' && Math.abs(q.x - g.at) < 230 && q.x < g.at + 90) return { gate: g }; }
  let best = null, bd = 1e9; for (const r of st.C.R) { if (r.x < q.x - 60 || r.x > q.x + 400) continue; const [x, y] = gzipRing(st, r), dx = x - q.x, dy = y - (q.y - 34), d = Math.hypot(dx, dy); if (dy > -46 || d > GZIP.reach || dx < -20) continue; if (q.last === r.id && q.t < 1.2) continue; const v = Math.abs(dx - 170) + d * 0.2; if (v < bd) { bd = v; best = r; } } return best ? { ring: best } : null;
}
function gzipLand(st, q, y0, y1) { // which surface did the feet (or, on a rope, the hands) cross on the way down?
  const list = st.C.B[Math.floor(q.x / 600)] || []; let hit = null, hy = 1e9; for (const id of list) { const s = st.C.S[id]; if (!gzipOn(st, s, q.x)) continue; if (id === q.no && q.noT > 0) continue; const y = gzipY(st, s, q.x), up = s.k === 'rope' ? GZIP.hang : 0; if (s.k === 'rope' && (G.players[q.k].input.down || q.vy < -60)) continue; if (y0 - up <= y + (up ? 6 : 12) && y1 - up >= y - 1 && y + up < hy) { hit = s; hy = y + up; } } return hit ? [hit, hy] : null;
}
function gzipHop(st, q, vy) { q.s = 'air'; q.vy = -vy; q.t = 0; q.jb = 0; q.co = 0; q.held = 1; Sfx.play('gzipHop', gzipP(q.k)); }
function gzipHero(st, q, dt) {
  const p = G.players[q.k], inp = p.input, act = p.pendingAct, hop = p.pendingJump, o = st.q[1 - q.k]; p.pendingAct = p.pendingJump = false; q.t += dt; for (const k of ['stun', 'safe', 'joy', 'fish', 'soot', 'noT', 'jb', 'co']) q[k] = Math.max(0, q[k] - dt); q.sq = Math.max(0, q.sq - dt * 4); q.cd -= dt; if (q.sw > 0) { q.sw += dt; if (q.sw > 0.36) q.sw = 0; }
  const free = q.stun <= 0, dir = free ? (inp.right ? 1 : 0) - (inp.left ? 1 : 0) : 0, lead = q.x - o.x, rb = clamp(1 - lead / 1300, 0.84, 1.24); if (hop && free) q.jb = 0.13; if (dir && q.s !== 'rope') q.face = dir; if (dir || act || hop) q.moved = true; q.dir = dir; q.aim = free && (q.s === 'run' || q.s === 'air' || q.s === 'rope') ? gzipAim(st, q) : null;
  const throwHook = () => { if (q.aim) { if (q.aim.gate) { q.s = 'pull'; q.g = q.aim.gate; q.t = 0; Sfx.play('gzipThrow', gzipP(q.k)); return true; } q.s = 'hook'; q.r = q.aim.ring; q.t = 0; Sfx.play('gzipThrow', gzipP(q.k)); return true; } if (q.cd <= 0) { q.sw = 0.001; q.cd = 0.5; Sfx.play('gzipThrow', gzipP(q.k) * 1.2); gzipShoo(st, q); } return false; };
  if (q.s === 'run') {
    const s = st.C.S[q.on]; q.vx += clamp(dir * GZIP.run * (0.35 + rb * 0.65) - q.vx, -dt * 2300, dt * 2300); q.x += q.vx * dt; if (q.x < 74) { q.x = 74; q.vx = 0; }
    if (!gzipOn(st, s, q.x)) { q.s = 'air'; q.vy = 0; q.t = 0; q.co = 0.1; q.held = 0; return; } const y = gzipY(st, s, q.x); q.y = y; if (s.k === 'deck' && s.m === undefined && s.x0 + 30 > (st.cp.x0 || 0) && q.x > s.x0 + 20) st.cp = { id: s.id, x0: s.x0, x: Math.min(q.x, s.x1 - 60) };
    if (q.jb > 0) return gzipHop(st, q, GZIP.jump); if (act && free) throwHook(); gzipThings(st, q, s);
  } else if (q.s === 'rope') {
    const s = st.C.S[q.on], [a, b] = gzipX(st, s), sl = (gzipY(st, s, q.x + 12) - gzipY(st, s, q.x - 12)) / 24, want = clamp((400 + sl * 720 + dir * (dir > 0 ? 80 : 130)) * rb, 210, 800); q.vx += (want - q.vx) * Math.min(1, dt * (q.vx < want ? 2.1 : 1.5)); q.x += q.vx * dt; q.a = Math.atan(sl); q.face = 1;
    if (q.x > b - 4 || !gzipOn(st, s, q.x)) { q.s = 'air'; q.vy = Math.min(120, sl * q.vx); q.t = 0; q.co = 0.12; q.no = s.id; q.noT = 0.3; q.held = 1; q.y += 1; return; } q.y = gzipY(st, s, q.x) + GZIP.hang;
    { const ds = gzipLand(st, q, q.y - 4, q.y + 3); if (ds && ds[0].k !== 'rope') { q.s = 'run'; q.on = ds[0].id; q.y = ds[1]; q.t = 0; return; } }
    if (Math.random() < dt * 26 && !G.manual) FX.sparks(q.x - 4, q.y - GZIP.hang, 1, '#ffe08a', 3.4, 0.4, 190);
    if (q.jb > 0) { q.no = s.id; q.noT = 0.12; return gzipHop(st, q, GZIP.jump * 0.98 - sl * 160); } if (free && inp.down && !q.dn) { q.s = 'air'; q.vy = 60; q.t = 0; q.no = s.id; q.noT = 0.5; q.held = 0; q.dn = true; return; } q.dn = inp.down; if (act && free) throwHook(); gzipThings(st, q, s);
  } else if (q.s === 'air' || q.s === 'hook') {
    if (q.held === 1 && !(inp.up || inp.jump)) q.held = 0; const y0 = q.y; q.vy += GZIP.G * dt * (q.vy < 0 && !q.held && q.t > 0.05 ? 1.6 : 1); q.vy = Math.min(q.vy, 900); if (dir) q.vx += clamp(dir * Math.max(GZIP.run, Math.abs(q.vx)) - q.vx, -dt * 1150, dt * 1150); q.x += q.vx * dt; q.y += q.vy * dt;
    if (q.s === 'hook') { if (q.t > 0.09) { const [rx, ry] = gzipRing(st, q.r); q.s = 'swing'; q.t = 0; q.L = Math.hypot(rx - q.x, ry - (q.y - 34)); q.vx = Math.max(q.vx, 120); Sfx.play('gzipCatch', gzipP(q.k)); FX.ring(rx, ry, 26, '#fff2a8', 4, 0.25); q.last = q.r.id; } return; }
    if (q.co > 0 && q.jb > 0) return gzipHop(st, q, GZIP.jump);
    const L = q.vy > 0 || y0 <= q.y ? gzipLand(st, q, y0, q.y) : null; if (L) { const s = L[0], v = q.vy; q.y = L[1]; q.on = s.id; q.t = 0; q.sq = Math.min(1, v / 700);
      if (s.k === 'sail') { q.s = 'air'; q.vy = -930; q.vx = Math.max(q.vx, 230); q.held = 2; q.joy = 0.8; s.hit = st.t; Sfx.play('gzipBoing', gzipP(q.k)); FX.dust(q.x, q.y, 0, 8, '#fff6e0'); return; }
      q.vy = 0; if (s.k === 'rope') { q.s = 'rope'; q.vx = Math.max(q.vx, 240); q.dn = inp.down; s.twang = st.t; s.tx = q.x; Sfx.play('gzipTwang', gzipP(q.k)); } else { q.s = 'run'; if (v > 420) { FX.dust(q.x, q.y, 0, 7); Sfx.play('gzipLand', gzipP(q.k)); } } return; }
    if (act && free) throwHook(); gzipThings(st, q, null); if (q.y > st.cam.y1 + 90 || q.y > gzipSeaY(q.x) + 30) gzipLose(st, q);
  } else if (q.s === 'swing') {
    const [rx, ry] = gzipRing(st, q.r); let hx = q.x, hy = q.y - 34; q.vy += GZIP.G * dt; if (dir) q.vx += dir * 420 * dt; hx += q.vx * dt; hy += q.vy * dt; const w = clamp(q.L, 180, 250); q.L += clamp(w - q.L, -dt * 420, dt * 420); let dx = hx - rx, dy = hy - ry, d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; const vr = q.vx * dx + q.vy * dy; q.vx -= vr * dx; q.vy -= vr * dy; hx = rx + dx * q.L; hy = ry + dy * q.L; const v = Math.hypot(q.vx, q.vy), th = Math.atan2(dx, dy); q.th = th; if (v < 640 && q.vx > 0 && th < 0.5) { const f = 1 + dt * 1.5; q.vx *= f; q.vy *= f; } q.x = hx; q.y = hy + 34; q.a = -th;
    const out = q.t > 0.14 && (!inp.act || hop) || th > 1.25 && q.vx > 0; gzipThings(st, q, null); if (out) { q.s = 'air'; q.t = 0; q.held = 2; q.no = -1; st.swings++; if (th > 0.12 && q.vx > 0) { q.vx = Math.max(q.vx, 390) * clamp(rb, 0.95, 1.12); q.vy = Math.min(q.vy, -400); q.joy = 0.7; Sfx.play('gzipWhee', gzipP(q.k)); } }
  } else if (q.s === 'pull') gzipPull(st, q, dt, inp);
  else if (q.s === 'fly') { const f = q.f, u = clamp(q.t / f.T, 0, 1); // (t starts below 0: the second one waits a moment)
    q.x = f.x0 + (f.x1 - f.x0) * u; q.y = f.y0 + (f.y1 - f.y0) * u - f.top * 4 * u * (1 - u); q.a = f.spin * 6.2832 * gzipE(u * 1.3); q.joy = 0.4; if (u >= 1) { q.s = 'air'; q.t = 0; q.a = 0; q.vx = (f.x1 - f.x0) / f.T * 0.5; q.vy = 220; q.held = 0; q.safe = 0.8; if (f.end) f.end(q); } }
  else if (q.s === 'gone') { if (q.t > 0.5) { if (o.s === 'gone') gzipBack(st); else { q.s = 'tail'; q.t = 0; q.x = clamp(o.x - 160, st.cam.x0 + 20, st.cam.x1); q.y = st.cam.y1 + 40; Sfx.play('gzipThrow', gzipP(q.k)); } } }
  else if (q.s === 'tail') { // pulled along on the other's rope, until there is something to stand on or hang from
    const hang = o.s === 'run' || o.s === 'pull', tx = o.x - (hang ? 52 : 40), ty = o.y + (hang ? -24 : 76), f = 1 - Math.exp(-dt * 7); q.vx = (tx - q.x) * f / dt; q.x += (tx - q.x) * f; q.y += (ty - q.y) * f; if (o.s === 'gone') { q.s = 'air'; q.vy = -300; q.vx = 200; } else if (q.t > 0.75 && (hang || o.s === 'rope')) { const s = st.C.S[o.on]; if (gzipOn(st, s, q.x)) { q.s = hang ? 'run' : 'rope'; q.on = o.on; q.vx = o.vx * 0.94; // (also beside one who holds a gate's rope: else both would wait for ever)
      q.vy = 0; q.t = 0; q.safe = 0.7; q.sq = 0.5; q.y = gzipY(st, s, q.x) + (o.s === 'rope' ? GZIP.hang : 0); q.dn = true; Sfx.play('gzipTwang', gzipP(q.k)); } }
  }
}
function gzipLose(st, q) { q.s = 'gone'; q.t = 0; st.oops++; const n = Math.min(3, st.coins); st.coins -= n; Sfx.play('gzipFall', gzipP(q.k)); const sea = gzipSeaY(q.x); if (q.y > sea - 40) FX.splash(q.x, sea, 2, '#e8f0e6'); FX.word('Whoops!', clamp(q.x, st.cam.x0 + 60, st.cam.x1 - 60), st.cam.y1 - 40, '#fff2c8', 26); }
const gzipShut = (st, s) => Object.values(st.gates).find(g => g.s === 'up' && g.at > s.x0 && g.at < s.x1); // the ring on surface s that hasn't given yet
function gzipBack(st) { // both down: back to the last deck they stood on, and never past a ring there that still has to be pulled
  const s = st.C.S[st.cp.id], sl = st.gates.sling; if (sl && sl.s !== 'up' && sl.at > s.x0 && sl.at < s.x1) Object.assign(sl, { s: 'up', pr: 0, t: 0, n: 0 }); const g = gzipShut(st, s); if (g) st.cp.x = Math.min(st.cp.x, g.at - 70); st.q.forEach((q, i) => { Object.assign(q, { s: 'air', x: clamp(st.cp.x - 20 + i * 40, s.x0 + 20, s.x1 - 20), y: gzipY(st, s, st.cp.x) - 150, vx: 0, vy: 0, t: 0, stun: 0, safe: 1.4, a: 0, last: -1 }); }); for (const o of st.C.O) if (o.x > st.cp.x) st.ob[o.i] = 0; for (const b of st.C.S) if (b.k === 'bridge' && b.x1 > st.cp.x) { delete st.crum[b.id]; delete st.crumOn; } if (st.fires) st.fires.x = Math.min(st.fires.x, st.cp.x - 260); FX.dust(st.cp.x, gzipY(st, s, st.cp.x), 0, 10); Sfx.play('gzipTwang');
}
/* ---------- what sits on the way ---------- */
const GZIP_WORD = { gull: 'Squawk!', bat: 'Eek!', fish: 'Pooh!', lamp: 'Clonk!', yard: 'Bonk!' };
function gzipThings(st, q, s) {
  if (q.safe > 0) return; for (const o of st.C.O) { if (o.x < q.x - 40 || st.ob[o.i]) continue; if (o.x > q.x + 60) { if (o.x > q.x + 400) break; continue; } const S = st.C.S[o.s]; if (st.off[S.id]) continue; const y = gzipY(st, S, o.x), hang = S.k === 'rope'; if (Math.abs(o.x - q.x) > 25) continue; if (hang ? q.y - 26 > y + 74 || q.y - 6 < y - 24 : q.y < y - 34 || q.y > y + 30) continue;
    if (o.k !== 'yard') st.ob[o.i] = st.t; if (o.k === 'keg') { gzipKeg(st, o, q); continue; } gzipBump(st, q, GZIP_WORD[o.k]); if (o.k === 'yard') { q.vy = -330; q.s = 'air'; q.vx = -80; q.t = 0; } if (o.k === 'fish') { q.sock = 1.6; Sfx.play('gzipSock'); } else Sfx.play(o.k === 'lamp' ? 'gzipLamp' : 'gzipSquawk'); return; }
}
function gzipKeg(st, o, q) { const y = gzipY(st, st.C.S[o.s], o.x) + 30; st.ob[o.i] = st.t; FX.boom(o.x, y, 1.3); Sfx.play('gzipBoom'); for (const p of st.q) if (Math.hypot(p.x - o.x, p.y - y) < 95 && p.safe <= 0 && ['rope', 'air', 'run', 'swing'].includes(p.s)) { gzipBump(st, p, 'Kaboom!', { stun: 0.5 }); p.soot = 3; p.s = 'air'; p.vy = -620; p.vx = Math.max(p.vx, 330); p.t = 0; p.held = 2; p.no = o.s; p.noT = 0.3; } void q; }
function gzipShoo(st, q) { // the hook flies out along the rope: what sits there takes off and leaves its coins
  let n = 0; for (const o of st.C.O) { if (o.x < q.x + 10 || st.ob[o.i] || o.k === 'yard') continue; if (o.x > q.x + 290) break; const y = gzipY(st, st.C.S[o.s], o.x); if (Math.abs(y + 20 - q.y) > 90) continue; st.ob[o.i] = st.t; st.shoos++; n++; st.coins += 1; st.pop = 1; if (o.k === 'keg') { if (o.x - q.x > 100) { FX.boom(o.x, y + 30, 1.2); Sfx.play('gzipBoom'); } else gzipKeg(st, o, q); } else { FX.dust(o.x, y, 0, 5, '#ffffff'); FX.glint(o.x, y, '#fff2a8', 12); Sfx.play(o.k === 'lamp' ? 'gzipLamp' : o.k === 'fish' ? 'gzipSock' : 'gzipSquawk'); } } if (n) { FX.word(n > 2 ? 'Shoo! x' + n : 'Shoo!', q.x + 90, q.y - 70, '#fff2c8', 24); q.joy = 0.6; }
}

/* ---------- things that only give when both pull ---------- */
function gzipPull(st, q, dt, inp) {
  const g = q.g; q.vx = 0; if (!inp.act || g.s !== 'up') { if (q.t > 0.1) { q.s = 'run'; q.t = 0; } return; } const x = g.at - 40 - q.k * 58 - g.pr * 46; q.x += clamp(x - q.x, -dt * 240, dt * 240); q.y = gzipY(st, st.C.S[q.on], q.x); q.face = 1; g.n = (g.n || 0) | (1 << q.k);
}
function gzipGates(st, dt) {
  for (const k in st.gates) { const g = st.gates[k]; g.t += dt; if (g.s === 'up') { const n = g.n || 0; g.n = 0; g.both = n === 3; g.one = n === 1 || n === 2; g.pr = clamp(g.pr + dt * (n === 3 ? 0.72 : n && g.pr < 0.3 ? 0.4 : n ? 0 : -1.6), 0, 1); if (n && Math.floor(g.t * 5) !== Math.floor((g.t - dt) * 5)) Sfx.play('gzipCreak', 0.7 + g.pr * 0.8);
      if (g.pr >= 1) { g.s = 'go'; g.t = 0; for (const q of st.q) { q.joy = 1.4; if (q.s === 'pull') { q.s = 'run'; q.t = 0; } } if (k === 'sling') gzipSling(st); else { Sfx.play('gzipSnap'); } } }
    else if (g.s === 'go') { if (k === 'bridge') { if (g.t > 0.75) { g.s = 'done'; delete st.off[st.C.S.find(s => s.art === 'draw').id]; FX.dust(9200, 1702, 0, 18); FX.shards(9200, 1690, 16, ['#c98a55', '#8a5230', '#f0c890'], 380); fxShake(0.4); Cam.kick(0, 12); Sfx.play('gzipSlam'); hitStop(0.06); FX.word('Down she comes!', 9380, 1610, '#fff2c8', 26); } } else if (g.t > 2) g.s = 'done'; } }
}
function gzipSling(st) { // the bent mast lets go, and both of them with it
  Sfx.play('gzipSling'); Sfx.play('gzipWhee'); fxShake(0.4); Cam.punch(0.1); G.slow = Math.max(G.slow || 0, 0); st.q.forEach((q, i) => { q.s = 'fly'; q.t = -i * 0.12; q.f = { x0: q.x, y0: q.y, x1: 18470 + i * 70, y1: 1000, top: 640 - i * 40, T: 2.75, spin: 2 }; q.joy = 3; FX.dust(q.x, q.y, 0, 12); });
}
/* ---------- the masts that come down ---------- */
const GZIP_MAST = [{ x: 39190, y: 1250, L: 792, a0: 1.72, dir: -1, end: null }, { x: 40430, y: 900, L: 890, a0: 1.72, dir: -1 }, { x: 40945, y: 1460, L: 625, a0: 1.5708, dir: 1 }];
function gzipMastSurf(st, m) { return st.C.S.find(s => s.m === m); }
function gzipMastDown(st, m) { const s = gzipMastSurf(st, m); st.masts[m].s = 'down'; st.masts[m].t = 9; delete st.off[s.id]; }
function gzipMastA(st, m) { const M = GZIP_MAST[m], q = st.masts[m], s = gzipMastSurf(st, m); if (m === 2) { const a1 = 0.1, u = q.s === 'up' ? 0 : q.s === 'down' ? 1 : clamp(q.t / 2.5, 0, 1); return M.a0 + (a1 - M.a0) * Math.pow(u, 2.3); } const a1 = Math.PI - Math.atan2(M.y - s.y0, M.x - s.x0), u = q.s === 'up' ? 0 : q.s === 'down' ? 1 : clamp(q.t / 1.25, 0, 1); return M.a0 + (a1 - M.a0) * Math.pow(u, 2.2) + (q.s === 'up' ? Math.sin(st.t * 1.3 + m) * 0.012 : 0); }
function gzipMasts(st, dt) {
  st.masts.forEach((q, m) => { q.t += dt; const M = GZIP_MAST[m], s = gzipMastSurf(st, m); if (m < 2) { if (q.s === 'fall' && q.t > 1.25) { q.s = 'down'; q.t = 0; delete st.off[s.id]; FX.dust(s.x0, s.y0, 0, 18); FX.shards(s.x0 + 20, s.y0, 20, ['#c98a55', '#7a4a2c', '#f0c890'], 430); fxShake(0.5); Cam.kick(0, 14); Sfx.play('gzipSlam'); hitStop(0.06); for (const h of st.q) if (h.s === 'run' && Math.abs(h.x - s.x0) < 260) { h.s = 'air'; h.vy = -300; h.t = 0; h.held = 1; } } return; }
    // the last one: they stand in its top (or hop there, for joy) while it goes over
    if (q.s === 'up') { const in2 = st.q.filter(h => h.s === 'run' ? h.on === s.id : h.s === 'air' && h.x > s.x0 && h.x < s.x1 && h.y < s.y0 && h.y > s.y0 - 190).length; if (in2 === 2) { q.hold = (q.hold || 0) + dt; if (q.hold > 0.35) { q.s = 'fall'; q.t = -0.5; for (const h of st.q) { h.s = 'cling'; h.t = 0; h.off = h.x - 40945; } Sfx.play('gzipSnap'); Sfx.play('gzipCreak', 0.5); fxShake(0.3); FX.word('Timber!', 40945, 740, '#fff2c8', 40); FX.shards(40945, 1440, 20, ['#c98a55', '#7a4a2c'], 380); } } else q.hold = 0; }
    else if (q.s === 'fall') { const a = gzipMastA(st, 2), x = M.x + Math.cos(a) * M.L, y = M.y - Math.sin(a) * M.L; st.sf[s.id] = { x0: x - 95, x1: x + 95, y0: y, y1: y }; for (const h of st.q) if (h.s === 'cling') { h.x = x + Math.cos(a - 1.5708) * h.off; h.y = y - Math.sin(a - 1.5708) * h.off; h.a = 1.5708 - a; h.joy = 0; if (q.t > 0.6) h.joy = 0.5; }
      if (q.t >= 2.5) { q.s = 'down'; q.t = 0; fxShake(0.7); Cam.punch(0.12); Cam.kick(0, 18); hitStop(0.1); Sfx.play('gzipSlam'); Sfx.play('gzipBoom'); FX.dust(x, 1416, 0, 34, '#e6d6ba'); FX.shards(x - 60, 1400, 40, ['#c98a55', '#7a4a2c', '#f0c890', '#ffd447'], 620); st.off[s.id] = true; st.q.forEach((h, i) => { h.s = 'fly'; h.t = 0; h.a = 0; h.f = { x0: h.x, y0: h.y, x1: 42060 + i * 96, y1: 1340, top: 190, T: 0.95, spin: 1, end: g => { g.s = 'out'; g.t = 0; g.y = 1362; } }; }); gzipFinish(st); } } });
}
function gzipFinish(st) { st.done = 0.001; st.chest.s = 'home'; st.chest.t = 0; st.chest.x0 = st.chest.x; st.chest.y0 = st.chest.y; Sfx.play('gzipFanfare'); }

/* ---------- the way things happen ---------- */
function gzipEvent(st, e) {
  if (e.k === 'gate') st.gates[e.g] = Object.assign({ s: 'up', pr: 0, t: 0 }, e); else if (e.k === 'squawk') { Sfx.play('gzipScream'); st.qn.s = 'pass'; st.qn.t = 0; st.qn.open = 1; }
  else if (e.k === 'peck') { st.qn.s = 'peck'; st.qn.t = 0; } else if (e.k === 'fuse') { st.fires = { x: 23600, v: 0, t: 0 }; Sfx.play('gzipFuse'); st.say = { who: 'crab', t: 0 }; } else if (e.k === 'kaboom') gzipKaboom(st); else if (e.k === 'timber') { const q = st.masts[e.m]; if (q.s === 'up') { q.s = 'fall'; q.t = 0; Sfx.play('gzipCreak', 0.5); Sfx.play('gzipSnap'); FX.word('Look out!', GZIP_MAST[e.m].x - 520, GZIP_MAST[e.m].y - 260, '#fff2c8', 28); } }
}
function gzipKaboom(st) { // the caves blow up and shoot them out into the evening
  FX.boom(29380, 1520, 3.4); FX.boom(29250, 1600, 2.4); fxShake(0.7); Cam.punch(0.14); Sfx.play('gzipBoom'); Sfx.play('gzipBoom'); Sfx.play('gzipWhee'); st.fires = null; st.q.forEach((q, i) => { q.f = { x0: q.x, y0: q.y, x1: GZIP.r0 - 10 + i * 46, y1: 1010, top: 330, T: 1.75, spin: 2 }; q.s = 'fly'; q.t = -i * 0.08; q.joy = 2; q.soot = 3; q.f.end = () => {}; }); st.ride = { t: -1.75, x: GZIP.r0 - 700, y: 300, s: 'in', heave: null, hi: 0, tug: 0, got: 0, H: st.C.ride.H.slice() }; st.qn.s = 'ride'; st.qn.chest = true; st.qn.t = 0;
}
function gzipTick(st, dt) {
  st.t += dt; st.pop = Math.max(0, st.pop - dt * 4); if (st.done) st.done += dt; const [a, b] = st.q, lead = st.lead = Math.max(st.lead, a.x, b.x), zn = gzipZone(lead); if (zn !== st.zn) { st.zn = zn; if (zn.name) HUD.chapter(zn.name); }
  while (st.ei < st.C.E.length && st.C.E[st.ei].x < lead) gzipEvent(st, st.C.E[st.ei++]); if (st.say) { st.say.t += dt; if (st.say.t > 3) st.say = null; }
  // the bridges fall apart, plank by plank, a little slower than they run
  for (const s of st.C.S) if (s.k === 'bridge' && !st.off[s.id]) { const mn = Math.min(a.x, b.x), c = st.crum[s.id]; if (c === undefined) { if (Math.max(a.x, b.x) > s.x0 + 160) { st.crum[s.id] = s.x0; Sfx.play('gzipSnap'); fxShake(0.15); } } else if (c < s.x1) { const v = s.v * clamp((mn - c) / 330, 0.55, 1.35), n0 = Math.floor(c / 26); st.crum[s.id] = c + v * dt; if (Math.floor(st.crum[s.id] / 26) !== n0) { const x = n0 * 26 + 13; st.bits.push({ k: 'plank', x, y: gzipY(st, s, x), vx: _fxR(-30, 30), vy: _fxR(-60, 20), a: 0, va: _fxR(-6, 6), t: 0 }); if (n0 % 3 === 0) Sfx.play('gzipPlank', _fxR(0.8, 1.2)); } } }
  for (let i = st.bits.length - 1; i >= 0; i--) { const q = st.bits[i]; q.t += dt; q.vy += 1300 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; if (q.t > 2.4) st.bits.splice(i, 1); }
  // the fuse: it eats the rope behind them, and the kegs it passes
  if (st.fires) { const f = st.fires, mn = Math.min(a.x, b.x); f.t += dt; f.v = f.t < 1.1 ? 0 : clamp(330 + (mn - f.x - 240) * 0.7, 200, 640); f.x += f.v * dt; for (const o of st.C.O) if (o.k === 'keg' && !st.ob[o.i] && o.x < f.x) gzipKeg(st, o); for (const q of st.q) if (q.x < f.x + 14 && q.safe <= 0 && (q.s === 'rope' || q.s === 'run')) { gzipBump(st, q, 'Hot hot hot!', { stun: 0.15 }); q.vx = 720; q.soot = 2; f.x -= 190; Sfx.play('gzipSizzle'); if (q.s === 'rope') { q.vy = -420; q.s = 'air'; q.t = 0; } } if (Math.floor(f.t * 6) !== Math.floor((f.t - dt) * 6)) Sfx.play('gzipSizz'); }
  gzipGates(st, dt); gzipMasts(st, dt); if (st.ride) gzipRide(st, dt); for (const q of st.q) if (!['bird', 'cling', 'out'].includes(q.s)) gzipHero(st, q, dt); else gzipHeld(st, q, dt); gzipQueen(st, dt); gzipChest(st, dt);
  // the last mast has a rail on its far side: nobody hops on to the quay before it takes them there
  if (st.masts[2].s === 'up') for (const q of st.q) if (q.x > 41022 && ['run', 'air', 'rope', 'hook', 'swing'].includes(q.s)) { q.x = 41022; q.vx = Math.min(0, q.vx); if (q.s === 'swing' || q.s === 'hook') { q.s = 'air'; q.t = 0; q.held = 0; } }
  // nobody is left behind
  if (!st.ride && !st.done) for (const q of st.q) { const o = st.q[1 - q.k]; if (o.x - q.x > 700 && ['run', 'air', 'rope'].includes(q.s) && ['run', 'rope'].includes(o.s)) { q.s = 'tail'; q.t = 0; q.x = Math.max(q.x, st.cam.x0 - 30); q.y = clamp(q.y, st.cam.y0, st.cam.y1); FX.word('Come on!', o.x, o.y - 70, '#fff2c8', 22); Sfx.play('gzipThrow', gzipP(o.k)); st.oops += 0.5; } }
  const mn = Math.min(a.x, b.x) - 700; for (let i = st.ci; i < st.C.C.length; i++) { const c = st.C.C[i]; if (c.x < mn) { st.ci = i + 1; continue; } if (c.x > lead + 60) break; if (st.got[c.i]) continue; for (const q of st.q) if (q.s !== 'gone' && Math.abs(c.x - q.x) < 36 && Math.abs(c.y - (q.y - 20)) < 40) { st.got[c.i] = 1; gzipTake(st, q, c.x, c.y); break; } }
  gzipCam(st, dt);
}
function gzipHeld(st, q, dt) { const p = G.players[q.k]; q.t += dt; q.joy = Math.max(0, q.joy - dt); q.safe = Math.max(0, q.safe - dt); q.soot = Math.max(0, q.soot - dt); q.stun = Math.max(0, q.stun - dt); if (q.s !== 'bird') p.pendingAct = p.pendingJump = false; }

/* ---------- Queen Squawk ---------- */
function gzipQueen(st, dt) {
  const n = st.qn, t = (n.t += dt), lead = st.lead; n.open = Math.max(0, n.open - dt * 0.9); let tx = n.x, ty = n.y, k = 2.2;
  if (n.s === 'come') { // she drops out of the sky, takes the chest and is gone
    if (t < 1.1) return void Object.assign(n, { x: -260 + t * 60, y: 60 }); const u = (t - 1.1) / 0.95; if (u < 1) { n.x = -190 + (st.chest.x + 190) * u; n.y = 60 + 430 * Math.pow(u, 1.4); n.vx = 820; n.vy = 300; n.open = 0.6; } else { n.s = 'lead'; n.t = 0; n.vx = 760; n.vy = -120; n.chest = true; st.chest.s = 'gone'; n.open = 1; Sfx.play('gzipScream'); fxShake(0.25); FX.dust(st.chest.x, 620, 0, 14); FX.word('MINE!', st.chest.x + 60, 480, '#fff2c8', 38); for (const q of st.q) { q.joy = 0; q.vx = -120; if (q.s === 'run') { q.s = 'air'; q.vy = -260; q.t = 0; } } HUD.chapter('After her!'); } return; }
  if (n.s === 'lead') { tx = lead + 400; ty = Math.min(st.q[0].y, st.q[1].y) - 168 + Math.sin(st.t * 1.4) * 26; if (lead > 4300) { n.s = 'away'; n.t = 0; } if (Math.random() < dt * 2.4) FX.sparks(n.x, n.y + 70, 2, '#ffd447', 1.6, 0.5, 120); }
  else if (n.s === 'away') { tx = lead + 1500; ty = n.y - 300; k = 0.7; }
  else if (n.s === 'pass') { tx = lead + 470; ty = st.q[0].y - 225; n.open = 0.8; if (t > 3.4) { n.s = 'away'; n.t = 0; } }
  else if (n.s === 'peck') { tx = Math.max(19000, lead + 430); ty = 860 + Math.sin(st.t * 9) * 20; if (lead > 18760) { ty = st.q[0].y - 190; if (Math.floor(t * 1.4) !== Math.floor((t - dt) * 1.4) && Math.random() < 0.6) { n.open = 1; Sfx.play('gzipLaugh'); } } if (lead > 21900) { n.s = 'away'; n.t = 0; } }
  else if (n.s === 'ride') { const r = st.ride; if (r) { tx = r.x; ty = r.y; if (n.rx != null) { n.x += tx - n.rx; n.y += ty - n.ry; } n.rx = tx; n.ry = ty; n.x += (tx - n.x) * Math.min(1, dt * 10); n.y += (ty - n.y) * Math.min(1, dt * 10); /* (goes along with the ride and never trails it, or the ropes hang beside her) */ n.a += ((r.tug > 0 ? 0.35 : Math.cos((n.x - GZIP.r0) / 520) * 0.2) - n.a) * Math.min(1, dt * 4); } return; }
  else if (n.s === 'drop') { n.vy += 700 * dt; n.vx *= 1 - dt * 0.6; n.x += n.vx * dt; n.y += n.vy * dt; n.a += dt * 7; if (t > 1.6) { n.s = 'sulk'; n.t = 0; n.a = 0; } return; }
  else if (n.s === 'sulk') { tx = 42330; ty = st.done ? 1260 : 500; if (!st.done) { n.x = 42900; n.y = 700; return; } k = 1.5; n.sad = 1; }
  n.vx += ((tx - n.x) * k - n.vx) * Math.min(1, dt * 3); n.vy += ((ty - n.y) * k - n.vy) * Math.min(1, dt * 3); n.x += n.vx * dt; n.y += n.vy * dt; n.a += (clamp(n.vy / 900, -0.4, 0.5) - n.a) * Math.min(1, dt * 4);
}
/* ---------- hanging from her: swing, reel in, let out, and pull together when she gets tired ---------- */
function gzipRide(st, dt) {
  const r = st.ride, C0 = st.C.ride; r.t += dt; r.tug = Math.max(0, r.tug - dt);
  if (r.s === 'in') { r.x = GZIP.r0 - 700 + 720 * gzipE((r.t + 1.75) / 1.75); r.y = 300 + (gzipQueenY(GZIP.r0) - 300) * gzipE((r.t + 1.75) / 1.75); if (r.t > -0.45 && !r.call) { r.call = 1; G.slow = Math.max(G.slow || 0, 0); } for (const q of st.q) { if (q.s === 'fly' && r.t > -0.6 && G.players[q.k].pendingAct) q.early = 1; }
    if (r.t > 0.05) { let n = 0; for (const q of st.q) { if (q.s === 'bird') { n++; continue; } const p = G.players[q.k]; if (q.early || p.pendingAct || r.t > 1.5) { q.s = 'bird'; q.t = 0; q.L = 250; q.th = -0.5; q.om = 0; q.early = 0; q.a = 0; Sfx.play('gzipCatch', gzipP(q.k)); FX.word('Got her!', q.x, q.y - 60, '#fff2c8', 26); p.pendingAct = false; n++; } else { q.s = 'fly'; q.t = 0; q.f = { x0: q.x, y0: q.y, x1: r.x - 40 + q.k * 80, y1: r.y + 250 + r.t * 60, top: 0, T: 0.2, spin: 0 }; } } if (n === 2) { r.s = 'go'; r.t = 0; st.qn.open = 1; Sfx.play('gzipScream'); fxShake(0.3); HUD.chapter('Hold on tight!'); } }
    if (r.t > 0) r.x += 60 * dt; return; }
  if (r.s === 'go') { const fast = 322 * (r.tug > 0 ? 0.6 : 1); r.x += fast * dt; r.y += (gzipQueenY(r.x) + (r.tug > 0 ? 70 * Math.sin(r.tug * 3.1416) : 0) - r.y) * Math.min(1, dt * 7);
    // tired: both have to pull while the ring is gold
    if (!r.heave && r.hi < 3 && r.x > r.H[r.hi]) { r.heave = { t: 0, on: 0, T: 2.3 }; HUD.say('Pull together!', 2); Sfx.play('gzipPant'); }
    if (r.heave) { const h = r.heave; h.t += dt; for (const q of st.q) if (G.players[q.k].pendingAct && h.t > 0.45 && !(h.on & (1 << q.k))) { h.on |= 1 << q.k; q.tug = 0.5; Sfx.play('gzipHeave', gzipP(q.k)); FX.ring(q.x, q.y - 20, 34, '#ffe04a', 5, 0.3); }
      if (h.on === 3) { HUD.line = null; r.heave = null; r.hi++; r.got++; r.tug = 1; st.qn.open = 1; fxShake(0.35); hitStop(0.07); Cam.punch(0.07); Sfx.play('gzipScream'); Sfx.play('gzipFlag'); for (let i = 0; i < 26; i++) fxAdd({ kind: 'leaf', x: st.qn.x + _fxR(-90, 90), y: st.qn.y + _fxR(-40, 60), vx: _fxR(-220, 120), vy: _fxR(-160, 60), life: _fxR(0.9, 1.8), col: i % 3 ? '#ffffff' : '#c8d4e4', size: _fxR(4, 8), grav: 120, rot: _fxR(0, 6), vr: _fxR(-4, 4), drag: 1.2 }); FX.word(['Heave!', 'Ho!', 'GOT IT!'][r.hi - 1], st.qn.x, st.qn.y + 150, '#fff2c8', 40); for (let i = 0; i < 6; i++) st.coins++; st.pop = 1; if (r.hi >= 3) { r.s = 'off'; r.t = 0; } }
      else if (h.t > h.T + 0.45) { r.heave = null; r.H[r.hi] = r.x + 700; Sfx.play('gzipLaugh'); st.qn.open = 1; FX.word(h.on ? 'Both together!' : 'Ha-squawk!', st.qn.x, st.qn.y + 150, '#ffd0d0', 28); r.miss = (r.miss || 0) + 1; } }
    if (r.x > GZIP.r1 && r.hi < 3 && !r.heave) { r.x = GZIP.r1; r.H[r.hi] = Math.min(r.H[r.hi], r.x - 1); } if (r.x > GZIP.r1 && r.heave) r.x = GZIP.r1; }
  if (r.s === 'off') { // the chest tears loose: all of them fall, onto a sail
    if (r.t > 0.35) { const n = st.qn; n.s = 'drop'; n.t = 0; n.vx = 420; n.vy = -460; n.chest = false; st.chest = { x: n.x, y: n.y + 90, vx: 330, vy: -120, s: 'fall', a: 0 }; st.q.forEach((q, i) => { q.s = 'fly'; q.t = -i * 0.1; q.f = { x0: q.x, y0: q.y, x1: 37420 + i * 90, y1: 1090, top: 110, T: clamp((37420 - q.x) / 520, 1.2, 4.2), spin: 1 }; q.joy = 2; }); st.chest.f = { x0: st.chest.x, y0: st.chest.y, x1: 37690, y1: 1160, T: clamp((37690 - st.chest.x) / 520, 1.3, 4.2), top: 90 }; st.chest.t = 0; Sfx.play('gzipWhee'); st.ride = null; return; } }
  for (const q of st.q) if (q.s === 'bird') { const p = G.players[q.k], inp = p.input, dir = q.stun > 0 ? 0 : (inp.right ? 1 : 0) - (inp.left ? 1 : 0), v = q.stun > 0 ? 0 : (inp.down ? 1 : 0) - (inp.up || inp.jump ? 1 : 0); p.pendingAct = p.pendingJump = false; if (dir) q.face = dir; q.L = clamp(q.L + v * 190 * dt, 118, 330); if (!v) q.L += ((q.k ? 262 : 226) - q.L) * dt * 0.25; q.tug = Math.max(0, (q.tug || 0) - dt); const L = q.L - q.tug * 50; q.om += (-GZIP.G * 0.62 / L * Math.sin(q.th + 0.2) + dir * 4.6) * dt; q.om *= 1 - dt * 0.75; q.th = clamp(q.th + q.om * dt, -1.25, 1.25); q.x = r.x + (q.k ? 26 : -26) + Math.sin(q.th) * L; q.y = r.y + 92 + Math.cos(q.th) * L + 34; q.a = -q.th; q.vx = 322;
    if (q.safe <= 0) for (const o of C0.O) if (Math.abs(o.x - q.x) < (o.k === 'needle' ? 34 : 44) && (o.k === 'needle' ? q.y > o.y + 6 : Math.abs(q.y - 20 - o.y) < 46)) { gzipBump(st, q, o.k === 'needle' ? 'Ouch!' : 'Oof!', { stun: 0.35 }); q.om = -3.4; q.L = Math.max(125, q.L + (o.k === 'needle' ? -70 : 60)); break; } }
}
/* ---------- the chest, once she has let go of it: it slides on ahead of them ---------- */
function gzipChest(st, dt) {
  const c = st.chest; if (c.s === 'fall') { c.t += dt; const u = Math.min(1, c.t / c.f.T); c.x = c.f.x0 + (c.f.x1 - c.f.x0) * u; c.y = c.f.y0 + (c.f.y1 - c.f.y0) * u - c.f.top * 4 * u * (1 - u); c.a = Math.sin(u * 9) * 0.6; if (u >= 1) { c.s = 'slide'; c.a = 0; c.vx = 200; c.vy = 0; Sfx.play('gzipLand', 0.6); FX.dust(c.x, c.y, 0, 14); FX.sparks(c.x, c.y - 30, 16, '#ffd447'); } return; }
  if (c.s === 'slide') { const want = clamp((st.lead + 300 - c.x) * 2.4, 0, 620); c.vx += (want - c.vx) * Math.min(1, dt * 4); c.x += c.vx * dt; let y = null; for (const id of st.C.B[Math.floor(c.x / 600)] || []) { const s = st.C.S[id]; if (s.k === 'rope' || !gzipOn(st, s, c.x)) continue; const Y = gzipY(st, s, c.x); if (Y > c.y - 90 && (y === null || Y < y)) y = Y; } if (c.x > 40945) { c.x = 40945; c.vx = 0; } if (y !== null && c.y >= y - 4) { c.y += (y - c.y) * Math.min(1, dt * 24); c.vy = 0; } else if (y !== null || c.vx > 0) { c.vy += 1300 * dt; c.y += c.vy * dt; if (y === null) { c.y = Math.min(c.y, (c.gy || c.y) + 40); if (c.vy > 60) { c.vy = -380; c.vx = Math.max(c.vx, 420); } } } if (y !== null) c.gy = y; const m = st.masts[2]; if (m.s === 'fall') { const f = st.sf[gzipMastSurf(st, 2).id]; if (f) { c.x = (f.x0 + f.x1) / 2; c.y = f.y0; c.a = 1.5708 - gzipMastA(st, 2); } } return; }
  if (c.s === 'home') { c.t += dt; const u = Math.min(1, c.t / 1.15); c.x = c.x0 + (42105 - c.x0) * u; c.y = c.y0 + (1400 - c.y0) * u - 260 * 4 * u * (1 - u); c.a = u * 12.566; if (u >= 1 && !c.open) { c.open = 1; c.a = 0; Sfx.play('gzipChest'); FX.sparks(42105, 1360, 60, '#ffd447', -1.57, 0.8, 620); FX.flash(42105, 1350, 90, '#fff2c0'); fxShake(0.2); for (const q of st.q) q.joy = 9; } if (c.open) { if (Math.floor(st.done * 9) !== Math.floor((st.done - dt) * 9)) FX.sparks(42105, 1360, 5, '#ffd447', -1.57, 0.5, 560); if (Math.floor(st.done * 3.4) !== Math.floor((st.done - dt) * 3.4)) { const n = Math.floor(st.done * 3.4); st.fw.push({ x: Cam.cx + _fxR(-380, 380), y: Cam.cy - _fxR(60, 230), t: st.t, n }); Sfx.play('gzipFirework'); } } if (st.done > 5 && !st.over) { st.over = true; levelClear(); } }
}
/* ---------- the camera: ahead of them the way they fly, wider when they part or go high ---------- */
function gzipCam(st, dt, snap) {
  let use = st.q.filter(q => q.s !== 'gone' && !(q.s === 'tail' && q.t < 0.4)); if (!use.length) use = st.q; const xs = use.map(q => q.x), ys = use.map(q => q.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), r = st.ride, m2 = st.masts[2]; let w = clamp(930 + (x1 - x0) * 0.62 + (y1 - y0) * 0.8, 930, 1500), vx = use.reduce((a, q) => a + q.vx, 0) / use.length, cx = (x0 + x1) / 2 + clamp(vx * 0.44, -40, 250), cy = (y0 + y1) / 2 - 4;
  const fly = use.some(q => q.s === 'fly'); if (st.qn.s === 'lead' || st.qn.s === 'peck') { cy -= 46; w = Math.max(w, 1010); } if (fly) { w = Math.max(w, 1180); cx = (x0 + x1) / 2 + 170; } const g = Object.values(st.gates).find(g => g.s === 'up' || (g.s === 'go' && g.t < 0.9)); if (g && Math.abs(g.at - st.lead) < 700) { w = 1130; cx = Math.max(cx, g.at + 110); cy = Math.min(cy, g.ry + 150); }
  if (st.t < 5.2 && !st.moved) { w = 1000; cx = 500; cy = 500; if (st.lead > 560) st.moved = 1; } if (r && r.s !== 'in') { cx = r.x + 190; cy = r.y + 142; w = 1190; } else if (r) { w = 1240; cx = Math.max(cx, r.x + 260); cy = Math.min(cy, 800); } const f0 = st.masts.find((q, i) => i < 2 && q.s === 'fall'); if (f0) { w = 1240; cy -= 120; cx += 130; } if (m2.s === 'fall') { w = 1500; cx = (x0 + x1) / 2 + 160; cy = (y0 + y1) / 2 + 120; } else if (Math.min(...xs) > 40600 && m2.s === 'up') { w = 1150; cy -= 20; cx = 41000; } if (st.done) { w = st.done < 1.2 ? 1250 : 980; cx = 42090; cy = 1270; }
  const c = st.cam || (st.cam = { cx, cy, w }); if (snap) Object.assign(c, { cx, cy, w }); const f = k => 1 - Math.exp(-dt * k); c.cx += vx * dt * (fly || (r && r.s === 'go') ? 1 : 0.82); c.cx += (cx - c.cx) * f(3.2); c.cy += (cy - c.cy) * f(fly ? 6 : 4.4); c.w += (w - c.w) * f(2.2); const h = c.w * 0.5625; c.cy = Math.min(c.cy, GZIP.SEA - 610 * gzipE((c.cx - 36200) / 1100) + 90 - h / 2); c.x0 = c.cx - c.w / 2; c.x1 = c.cx + c.w / 2; c.y0 = c.cy - h / 2; c.y1 = c.cy + h / 2;
  Cam.show(c.x0, c.y0, c.w, h, 0.4); const t = Cam.want(); Cam.cx = t.cx; Cam.cy = t.cy; Cam._z = t.z; if (snap) Cam.place();
}
MODES.grapple = {
  medals: { bronze: 'Get the chest back', goals: [{ key: 'coins', gold: 300, silver: 180, more: true, word: 'coin' }, { key: 'time', gold: 190, silver: 270 }, { key: 'bumps', gold: 12, silver: 22, word: 'bump' }] },
  medalValues() { const s = G.mst; return { coins: s.coins, bumps: s.bumps }; },
  stats() { const s = G.mst; return [{ label: 'Coins', value: String(s.coins) }, { label: 'Swings', value: String(s.swings) }, { label: 'Shooed away', value: String(s.shoos) }, { label: 'Pulled up by a friend', value: String(Math.floor(s.oops)) }]; },
  setup(st, L) { for (const row of L.grid) row.fill('.'); Object.assign(st, gzipFresh(+MODES.grapple.testX || 0)); for (const p of G.players) Object.assign(p, { alive: false, respawnT: Infinity }); gzipCam(st, 0, true); },
  step(dt) { gzipTick(G.mst, dt); },
  test: { on: gzipOn, y: gzipY, x: gzipX, aim: gzipAim, shut: gzipShut, ring: gzipRing, qy: gzipQueenY },
};
/* ---------- what the screen says ---------- */
function gzipHud(st) {
  HUD.count(0, c => { c.save(); c.scale(1.1, 1.1); PICKUP_ART.doubloon(c, 0); c.restore(); }, st.coins, 0); if (st.done || G.mode !== 'play') return; const at = q => { const o = st.q[1 - q.k], d = q.x - o.x, near = Math.abs(d) < 150 && Math.abs(q.y - o.y) < 60; return { at: [q.x, q.y - 66 - (near && (d < 0 || d === 0 && q.k) ? 40 : 0)] }; }, early = st.lead < 9900;
  if (st.qn.s === 'come') return; for (const q of st.q) {
    if (q.s === 'swing' && st.swings < 3 && q.th > 0.2) { HUD.prompt(q.k, 'act', 'Let go!', at(q)); continue; } const g = Object.values(st.gates).find(g => g.s === 'up'); if (q.s === 'pull') continue; if (q.aim && q.aim.gate) { HUD.prompt(q.k, 'act', 'Hold to pull!', at(q)); continue; }
    if (g && q.s === 'run' && Math.abs(q.x - g.at) < 1200) { HUD.point(g.at - 120, st.C.S[q.on].y0 - 96, { col: PCOL[q.k], text: 'Pull here' }); continue; } // (the place to stand, never a hero's own head)
    if (st.ride && st.ride.heave && st.ride.s === 'go') { if (!(st.ride.heave.on & (1 << q.k)) && st.ride.heave.t > 0.3) HUD.prompt(q.k, 'act', 'Pull together!', at(q)); continue; } if (q.s === 'bird') { if (st.ride.t < 3.4 && st.ride.hi === 0) HUD.prompt(q.k, ['jump', 'down'], 'Up and down the rope', at(q)); continue; } if (st.ride && st.ride.s === 'in' && st.ride.t > -0.55) { HUD.prompt(q.k, 'act', 'Grab her!', at(q)); continue; }
    if (q.aim && q.aim.ring && q.s !== 'rope' && (st.swings < 5 || q.x > 20000 && q.x < 22600)) { HUD.prompt(q.k, 'act', 'Hold to swing', at(q)); continue; }
    if (q.s === 'rope' && q.safe <= 0) { const o = st.C.O.find(o => o.s === q.on && !st.ob[o.i] && o.x > q.x + 20 && o.x < q.x + 270); if (o && st.shoos < 4 && early) HUD.prompt(q.k, 'act', 'Shoo!', at(q)); else if (o && o.k === 'keg' && o.x < 24900) HUD.prompt(q.k, 'act', 'Pop it early!', at(q)); else if (o && early && o.x - q.x < 170) HUD.prompt(q.k, 'jump', 'Hop', at(q)); }
    else if (q.s === 'run' && !q.moved && st.t > 2.4 && st.t < 9) HUD.prompt(q.k, 'right', 'After her!', at(q)); else if (q.s === 'run' && st.C.S[q.on].id === 0 && q.x > 640) HUD.prompt(q.k, 'jump', 'Onto the rope', at(q)); }
  const g = Object.values(st.gates).find(g => g.s === 'up'); if (g && g.pr > 0) { const [x, y] = gzipGateRing(st, g); HUD.meter(x, y - 46, 110, g.pr, g.both ? '#ffd447' : '#e2574c'); } if (st.ride && st.ride.heave) { const h = st.ride.heave; ctx.save(); ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(30,14,40,0.5)'; circle(st.ride.x, st.ride.y, 150); ctx.stroke(); ctx.strokeStyle = h.t > 0.45 ? '#ffd447' : '#fff6e0'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(st.ride.x, st.ride.y, 150, -1.57, -1.57 + 6.283 * clamp(1 - (h.t - 0.45) / h.T, 0, 1)); ctx.stroke(); ctx.restore(); }
}
MODES.grapple.hud = () => gzipHud(G.mst);
