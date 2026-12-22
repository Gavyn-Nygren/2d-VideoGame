/* Pip & Bo - 19-2 Handcar Hustle (mode 'handcar'), rebuilt Dec 2026: one mad morning-to-night mail run on a pump handcar.

   Pip stands at the back end of the pump handle, Bo at the front end, the whole way.
     action   push the handle down when your end is up. A push the moment it comes up is a "gold" push; gold pushes in a row
              count for more. Only turns work: nobody can pump alone
     ▲        hop: grab mail sacks off their hooks, hit the points levers. No pumping in the air
     ▼        pull your brake (it takes both to stop quickly), and duck
     ◀ ▶      lean, while the handcar flies
   The way (HCW, built once by hcCourse()): Sunup Station and the cows, Rattlesnake Hills with two broken bridges, the Old
   Duke's Tunnel where an express comes up behind, the trestle over the gulch, the points (hit both levers and the Iron Duke
   roars by), Boiling Flats and its geysers, Lookout Hill, the leap over Dead Horse Gulch, Silver Town by night.
   HCW.f(x) is the height of the rails, no rails (Infinity) in a gap. A gap's lip helps a fast handcar to land well past the
   other side (hcLip); one slower than gap.need falls in, and the crane sets it down before the hill again.
   st.car = { x, y, v (along the rail), vx, vy, rot, air }. plan(st) is what a good crew does now: prompts and brain use it. */
'use strict';

const HC = {
  pump: 62, gold: 92, sweet: 0.17, swing: 0.25, drag: 0.13, roll: 10, grav: 560, vmax: 900, brake: 330, g: 1500,
  hop: 0.56, hopH: 64, deck: 27, arm: 67, grip: 46, half: 88, stop: 62,
};

/* ---------- the way ---------- */
function hcCourse() {
  // [x, y, kind]: 'lip' = the rail keeps climbing into the air here, 'gap' = nothing between this node and the next, 'land' = the rails begin again, falling
  // (two parts were put in later: SH moves what comes after Tumbleweed Flats and after Candle Grade)
  const SH = x => x + (x >= 12640 ? 4600 : 0) + (x >= 33955 ? 5600 : 0), N = [[-900, 1200], [900, 1200], [1500, 1150], [2150, 1210], [2800, 1190], [3300, 1210], [4350, 1210], [4850, 1070], [5350, 1230], [5850, 1050], [6420, 1250], [6900, 1150, 'lip'], [7150, 1170, 'land'], [7560, 1240], [8100, 1000], [8700, 1270], [9150, 1090], [9600, 1260],
    [10100, 1010], [10700, 1290], [11100, 1160, 'lip'], [11500, 1200, 'land'], [11950, 1280], [12700, 1270], [13400, 1310], [14200, 1260], [15000, 1330], [15900, 1280], [16800, 1340], [17500, 1340], [19000, 1364], [20500, 1340], [21200, 1290], [21900, 1350], [22600, 1280], [23300, 1340], [23900, 1340],
    [24800, 1210], [27700, 1210], [28500, 1050], [29150, 960], [29900, 770], [30300, 756], [31700, 1290], [32050, 1130, 'lip'], [33350, 1210, 'land'], [33950, 1400], [34600, 1410], [35200, 1340], [35900, 1420], [36500, 1380], [37000, 1430], [39600, 1430]].map(([x, y, k]) => [SH(x), y + (x >= 33955 ? 560 : 0), k]);
  const ins = (x, ...L) => N.splice(N.findIndex(n => n[0] > x), 0, ...L); ins(12200, [13100, 1240], [13900, 1280], [14700, 1250], [15600, 1290], [16500, 1262]); ins(38600, [39250, 1420], [40050, 1640], [41050, 1650], [41700, 1810], [42750, 1820], [43300, 1960], [44250, 1968]);
  const at = x => { let a = 0, b = N.length - 1; if (x <= N[0][0]) return 0; if (x >= N[b][0]) return b - 1; while (b - a > 1) { const m = (a + b) >> 1; if (N[m][0] <= x) a = m; else b = m; } return a; };
  const raw = x => { const i = at(x), A = N[i], B = N[i + 1], u = clamp((x - A[0]) / (B[0] - A[0]), 0, 1), d = B[1] - A[1]; if (B[2] === 'lip') return A[1] + d * u * u; if (B[2] === 'land') return A[1] + d * u; if (A[2] === 'land') return A[1] + d * (1 - (1 - u) * (1 - u)); return A[1] + d * (1 - Math.cos(u * Math.PI)) / 2; };
  const gaps = []; N.forEach((n, i) => { if (n[2] === 'lip') gaps.push({ a: n[0], b: N[i + 1][0], ya: n[1], yb: N[i + 1][1] }); });
  Object.assign(gaps[0], { need: 340, back: 6100, name: 'Broken bridge!' }); Object.assign(gaps[1], { need: 420, back: 10250, name: 'Broken bridge!' }); Object.assign(gaps[2], { need: 540, back: SH(30500), g: 640, big: true });
  const W0 = { N, raw, gaps, f: x => (gaps.some(g => x > g.a && x < g.b) ? Infinity : raw(x)), SH, end: SH(38000), trestle: [17620, 20380].map(SH), tunnel: [12900, 17150].map(SH), points: SH(23900), weeds: [13500, 13980, 14420, 14700, 15240, 15460, 15900, 16240, 16420], bends: [[40120, 41020, 330], [41760, 42720, 300], [43360, 44200, 280]].map(([a, b, max]) => ({ a, b, max })),
    slope: x => Math.atan2(raw(x + 5) - raw(x - 5), 10) };
  W0.mail = []; const hook = (...L) => L.map(SH).forEach(x => W0.mail.push({ x, y: raw(x) - 121, hook: true })), bal = (...L) => L.forEach(([x, y]) => W0.mail.push({ x: SH(x), y })); for (const x of [13200, 16900, 39100, 41400, 43050]) W0.mail.push({ x, y: raw(x) - 121, hook: true });
  hook(1500, 2500, 3050, 4850, 7900, 9150, 12450, 18300, 19700, 24500, 28300, 29500, 35200, 36500); bal([7030, 1010], [11300, 1010], [25500, 830], [26450, 820], [27250, 840], [32450, 850], [32700, 800], [32950, 830], [33200, 920]);
  W0.beams = [13250, 13800, 14500, 15250, 16100, 16750].map(SH).map(x => ({ x, y: raw(x) }));
  W0.levers = [[21250, 0], [21650, 1], [22200, 0], [22600, 1], [23150, 0], [23500, 1]].map(([x, k]) => [SH(x), k]).map(([x, k]) => ({ x, k, y: raw(x) - 123 }));
  W0.cows = [{ x: 3780, n: 4 }]; W0.geysers = [[25500, 0], [25980, 1.4], [26450, 2.6], [26860, 0.8], [27250, 2]].map(([x, ph]) => [SH(x), ph]).map(([x, ph]) => ({ x, ph, y: raw(x) }));
  W0.places = [[-900, 'Sunup Station', 'The mail has to be in Silver Town tonight'], [4300, 'Rattlesnake Hills'], [12750, "The Old Duke's Tunnel"], [17550, 'The Long Trestle'], [24300, 'Boiling Flats'], [27900, 'Lookout Hill'], [33960, 'Silver Town']].map(q => [SH(q[0]), ...q.slice(1)]); W0.places.push([12500, 'Tumbleweed Flats'], [38900, 'Candle Grade', 'Both brakes!']); W0.places.sort((a, b) => a[0] - b[0]);
  W0.look = [[-900, 'west', 'dawn'], [2600, 'west', 'dawn'], [5200, 'west', 'noon'], [12500, 'west', 'noon'], [17000, 'gulch', 'gold'], [20600, 'gulch', 'gold'], [24500, 'west', 'gold'], [28600, 'gulch', 'dusk'], [33000, 'gulch', 'dusk'], [34300, 'silver', 'night'], [40000, 'silver', 'night']].map(q => [SH(q[0]), q[1], q[2]]); W0.look.splice(W0.look.findIndex(q => q[0] > 17000), 0, [13600, 'west', 'dust'], [16600, 'west', 'dust']); W0.look.splice(W0.look.findIndex(q => q[0] > 38700), 0, [39000, 'gulch', 'night'], [43900, 'gulch', 'night']);
  // where the Duke goes after the points: down the other line, in front
  W0.duke = x => (x < W0.points ? raw(x) : 1340 + 130 * (1 - Math.cos(clamp((x - W0.points) / 900, 0, 1) * Math.PI)) / 2);
  // the land under the rails
  const G0 = 17, floors = [], cut = [...gaps.map(g => [g.a, g.b]), W0.trestle].sort((p, q) => p[0] - q[0]); let from = -900;
  for (const [a, b] of [...cut, [SH(39600), SH(39600)]]) { const L = from > -900 ? [[from - 26, 2700], [from + 34, 2100], [from - 14, 1660], [from + 10, raw(from) + 150], [from - 10, raw(from) + G0]] : [[-900, 1217]]; for (let x = from + 60; x < a - 30; x += 60) L.push([x, raw(x) + G0]); if (a < SH(39000)) L.push([a + 4, raw(a) + G0], [a - 12, raw(a) + 150], [a + 20, 1660], [a - 30, 2100], [a + 24, 2700]); else L.push([SH(39600), raw(SH(39600)) + G0]); floors.push(L); from = b; }
  const [ta, tb] = W0.tunnel, roof = []; for (let x = ta; x <= tb; x += 120) roof.push([x, raw(x) - 214 - 26 * Math.sin(x * 0.013) - (x === ta || x > tb - 120 ? -16 : 0)]); const top = [[tb + 40, 1060], [tb - 60, 900], [tb - 420, 760], [SH(16200), 690], [SH(15400), 560], [SH(14600), 600], [SH(13900), 520], [SH(13400), 640], [ta + 160, 800], [ta - 50, 960]]; W0.roof = x => raw(x) - 214 - 26 * Math.sin(x * 0.013);
  const deep = West.deep({ y: raw, from: -500, to: SH(39500), every: 390, depth: [118, 176], skip: [...cut, [SH(24300), SH(24300)]] }); W0.lamps = deep.lamps;
  W0.land = Crag.make({ key: 'hcLand', floors, rocks: [[...roof, ...top]], seed: 4, wob: 3, zoom: 1.12, step: 20, dark: 0.62, under: deep.under,
    pal: x => (x > SH(24400) && x < SH(28000) ? { col: '#c9905e', deep: '#4a2238', stone: '#ecc490', rim: '#fff0c8', top: '#f6e0b0', top2: '#d8a468', cover: 10 } : WEST_ROCK),
    grow: [{ every: 300, up: 0.9, box: 130, s: [54, 112], from: 700, to: 12300, y0: 900, paint: (c, z, R) => West.cactus(c, z, R) }, { every: 340, up: 0.9, box: 130, s: [54, 112], from: SH(20800), to: SH(24300), paint: (c, z, R) => West.cactus(c, z, R) }, { every: 230, up: 0.8, box: 120, s: [40, 104], from: SH(12950), to: SH(17000), y1: 1000, paint: (c, z, R) => West.cactus(c, z, R) }, { every: 260, up: 0.84, box: 130, s: [50, 100], from: SH(27900), to: SH(31400), paint: (c, z, R) => West.cactus(c, z, R) },
      { every: 90, up: 0.8, box: 40, s: [12, 26], paint: (c, z, R) => (R() < 0.6 ? West.scrub(c, z, R) : R() < 0.5 ? West.agave(c, z, R) : Brush.rock(c, 0, 5, z * 1.3, { col: '#cf7a4c' }, R.int(1, 40))) }, { every: 120, up: -0.7, box: 70, s: [20, 56], from: SH(12900), to: SH(17150), paint: (c, z, R) => { c.fillStyle = '#8a4434'; c.beginPath(); c.moveTo(-z * 0.26, 4); c.lineTo(R(-3, 3), -z); c.lineTo(z * 0.26, 4); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,190,130,0.3)'; c.beginPath(); c.moveTo(0, 4); c.lineTo(0, -z * 0.92); c.lineTo(z * 0.24, 4); c.closePath(); c.fill(); } }] });
  // what stands beside the line: [x, kind, option, dy]
  const D = W0.deco = [], at2 = (x, k, o = 0, dy = 6) => D.push({ x, k, o, y: raw(x) + dy }), put = (x, k, o, dy) => at2(SH(x), k, o, dy);
  put(-300, 'station', 'SUNUP'); put(330, 'tank'); for (const [x, k] of [[-560, 1], [-480, 2], [-110, 3], [-60, 0], [20, 5], [130, 4], [420, 6], [470, 7]]) put(x, 'folk', k); put(560, 'crate'); put(604, 'barrel'); put(1160, 'pump'); put(1950, 'wagon'); put(2010, 'folk', 2); put(2700, 'skull');
  for (const [x, k] of [[3480, 1], [3530, 5], [4010, 6]]) put(x, 'folk', k); put(3620, 'gate'); put(3940, 'gate', 1); put(5600, 'pump'); put(6240, 'sign', 'FAST!'); put(6640, 'sign', 'BRIDGE OUT'); put(7340, 'folk', 3); put(8400, 'skull'); put(8940, 'wagon'); put(10380, 'sign', 'FASTER!'); put(10860, 'sign', 'BRIDGE OUT'); put(11700, 'folk', 4); put(11760, 'folk', 1); put(12340, 'tank'); put(12640, 'sign', 'DUCK!');
  put(17420, 'sign', 'LONG TRESTLE'); put(20650, 'tank'); put(20980, 'sign', 'POINTS'); put(24400, 'skull'); put(25200, 'sign', 'GEYSERS'); for (const [x, k] of [[25700, 0], [26200, 6], [27050, 2]]) put(x, 'folk', k); put(28000, 'pump'); put(28900, 'folk', 5); put(30240, 'lookout'); put(30180, 'folk', 0); put(30330, 'folk', 6); put(30640, 'sign', 'HOLD ON!'); put(33700, 'folk', 1); put(33760, 'folk', 2);
  [['HATS', 0], ['SALOON', 1], ['BANK', 2], ['BAKERY', 3], ['BATHS', 4], ['SMITH', 5], ['STORE', 0], ['HOTEL', 1], ['MUSIC', 3]].forEach(([n, k], i) => put(34500 + i * 292 + (i % 2) * 20, 'front', { n, k, w: 210 + (i * 37) % 50, h: 176 + (i * 53) % 70 }, 8)); for (let i = 0; i < 16; i++) put(34420 + i * 170 + (i * 61) % 90, 'folk', i + 1); for (let i = 0; i < 9; i++) put(34660 + i * 300, 'lamp');
  put(37560, 'station', 'SILVER TOWN'); [['MAYOR', 3], ['TOYS', 4], ['CAFE', 5], ['PIANOS', 2]].forEach(([n, k], i) => put(38640 + i * 270, 'front', { n, k, w: 220, h: 190 + (i * 41) % 60 }, 8)); for (let i = 0; i < 4; i++) put(38510 + i * 260, 'lamp'); for (let i = 0; i < 12; i++) put(37250 + i * 64 + (i % 3) * 12, 'folk', i + 2); put(38330, 'hay'); put(38420, 'buffer');
  at2(12900, 'sign', 'TUMBLEWEEDS'); for (const [x, k] of [[13350, 'skull'], [14100, 'wagon'], [15000, 'fence'], [15700, 'pump'], [16100, 'fence'], [16760, 'wagon']]) at2(x, k); at2(39020, 'sign', 'STEEP!'); for (const b of W0.bends) { at2(b.a - 330, 'sign', 'BEND'); for (let x = b.a - 40; x < b.b; x += 150) at2(x, 'red'); at2((b.a + b.b) / 2, 'folk', Math.round(b.a / 100) % 7); }
  for (let x = 650; x < SH(33000); x += 420) if (!cut.some(([a, b]) => x > a - 70 && x < b + 70) && !(x > SH(12700) && x < SH(17400)) && !(x > SH(24800) && x < SH(27600))) at2(x, 'pole'); D.sort((a, b) => a.x - b.x);
  return W0;
}
let _hcw = null;
const HCW = () => _hcw || (_hcw = hcCourse());

(() => {
  const LV = LEVELS.find(l => l.name === 'Handcar Hustle');
  for (const k of ['map', 'rooms', 'legend', 'tip', 'roomWord']) delete LV[k];
  Object.assign(LV, {
    mode: 'handcar', ownStep: true, ownHUD: true, noFalls: true, noTiles: true, big: true, recordName: 'Handcar Hustle 2', cam: { zoom: 1.3, min: 0.62, leash: false }, act: { label: 'pump' },
    get map() { const r = '.'.repeat(1660), L = Array(74).fill(r); L[39] = '.12' + '.'.repeat(1657); return L; },
    legend: { pip: '<kbd>F</kbd> pump <kbd>W</kbd> hop <kbd>S</kbd> brake, duck <kbd>A</kbd><kbd>D</kbd> lean in the air', bo: '<kbd>/</kbd> pump <kbd>↑</kbd> hop <kbd>↓</kbd> brake, duck <kbd>←</kbd><kbd>→</kbd> lean in the air' },
    howTo: ['Take turns: push your end down the moment it comes up.', 'Hop for the mail. You both have a brake.', 'Lean in the air to land on your wheels.'],
    tip: 'Find a beat together. Gold pushes in a row make you faster and faster.',
  });
})();
Object.assign(Sfx.extra, {
  hcPump(k) { this.noise(0.09, { f: 700 + k * 200, to: 260, vol: 0.05 }); this.tone(k ? 210 : 170, 0.11, 'triangle', 0.06, k ? 150 : 120); },
  hcGold(k) { this.tone(k ? 660 : 550, 0.1, 'triangle', 0.045, k ? 880 : 740); },
  hcClunk() { this.tone(110, 0.07, 'square', 0.03, 80); },
  hcClack() { this.noise(0.035, { f: 1500, to: 600, vol: 0.022 }); this.noise(0.035, { f: 1300, to: 500, vol: 0.018, at: 0.07 }); },
  hcBrake() { this.noise(0.14, { f: 4300, to: 3300, vol: 0.02 }); },
  hcMail() { this.noise(0.08, { f: 900, to: 400, vol: 0.05 }); this.tone(620, 0.09, 'triangle', 0.05, 930); },
  hcMoo() { this.tone(190, 0.5, 'sawtooth', 0.05, 128); this.tone(96, 0.5, 'triangle', 0.05, 70); },
  hcBonk() { this.tone(150, 0.12, 'triangle', 0.09, 70); this.noise(0.1, { f: 600, to: 200, vol: 0.07 }); },
  hcFly() { this.noise(0.8, { f: 500, to: 1700, vol: 0.05 }); this.tone(300, 0.5, 'triangle', 0.04, 620); },
  hcLand() { this.noise(0.16, { f: 420, to: 120, vol: 0.12 }); this.tone(90, 0.16, 'triangle', 0.1, 50); },
  hcFall() { this.tone(700, 0.9, 'sine', 0.06, 160); },
  hcWhistle() { for (const f of [392, 494, 587]) this.tone(f, 0.9, 'square', 0.016, f * 0.97); this.noise(0.9, { f: 1500, to: 1200, vol: 0.03 }); },
  hcChuff() { this.noise(0.1, { f: 340, to: 130, vol: 0.055 }); },
  hcLever() { this.tone(523, 0.1, 'triangle', 0.08); this.tone(784, 0.24, 'triangle', 0.08, null, 0.09); this.noise(0.08, { f: 2200, to: 800, vol: 0.06 }); },
  hcGeyser() { this.noise(0.9, { f: 900, to: 2400, vol: 0.06 }); },
  hcHay() { this.noise(0.4, { f: 1500, to: 500, vol: 0.1 }); },
});

MODES.handcar = {
  medals: { bronze: 'Bring the mail to Silver Town', goals: [{ key: 'time', gold: 195, silver: 320 }, { key: 'oops', gold: 6, silver: 16, word: 'bump', words: 'bumps' }, { key: 'mail', gold: 0.6, more: true, pct: true, word: 'the mail' }] },
  medalValues: () => ({ oops: G.mst.oops, mail: G.mst.got / Math.max(1, HCW().mail.length) }),
  setup(st) {
    const Q = HCW(); Object.assign(st, { t: 0, x0: 0, oops: 0, got: 0, phase: 'ride', place: 0, turn: 0, h: 1, arr: 9, streak: 0, beat: 0, slowT: 0, fall: null, won: 0, clack: 0, cam: null, lk: '', wheel: 0, flash: 0, tail: [], hits: [false, false], fire: [], hay: 0, perfect: 0, slack: 0,
      car: { x: 120, y: Q.raw(120), v: 0, vx: 0, vy: 0, rot: 0, w: 0, air: false, airT: 0, bob: 0 }, duke: { on: false, x: 0, v: 0, roll: 0, gone: false, passed: false }, who: [0, 1].map(k => ({ k, hop: 0, hopT: 0, br: 0, stun: 0, duck: 0, clunk: 0, push: 0, lean: 0, mood: '', moodT: 0 })),
      mail: Q.mail.map(m => ({ x: m.x, y: m.y, hook: m.hook, got: 0 })), levers: Q.levers.map(l => ({ x: l.x, y: l.y, k: l.k, hit: 0 })), cows: Q.cows.map(c => ({ x: c.x, n: c.n, go: 0, moo: 0 })), weeds: Q.weeds.map((x, i) => ({ x0: x, x: 0, t: 0, i, hit: [0, 0] })), tip: 0, gey: Q.geysers.map(() => ({ up: false })), beams: Q.beams.map(() => ({ h: [0, 0] })), chick: [0, 0, 0, 0, 0].map((q, i) => ({ x: 640 + i * 46, t: 0, i })) });
    for (const p of G.players) Object.assign(p, { alive: false, respawnT: Infinity }); if (this.testX) { st.car.x = this.testX; st.car.y = Q.raw(this.testX); st.car.v = 420; while (Q.places[st.place + 1] && Q.places[st.place + 1][0] < this.testX) st.place++; }
    this.camera(st, 0, true); this.mirror(st);
  },
  heroX(k) { return G.mst.car.x + (k ? 1 : -1) * HC.arm; },
  geyser(i, t) { const g = HCW().geysers[i], s = (t + g.ph) % 3.3; return s < 1.5 ? 0 : s < 2.15 ? -(s - 1.5) / 0.65 : Math.min(1, (s - 2.15) * 9) * Math.min(1, (3.3 - s) * 5); },
  // what a good crew does right now: { pump: whose turn, brake, duck: [], hop: [], lean, fast: speed the next gap needs }
  plan(st) {
    const Q = HCW(), c = st.car, o = { pump: st.turn, brake: false, duck: [false, false], hop: [false, false], lean: 0, fast: 0, why: '' }; if (st.phase !== 'ride') return o;
    if (c.air) { const g = Q.gaps.find(q => c.x > q.a - 30 && c.x < q.b + 200), G1 = st.airG || HC.g; let x = c.x, y = c.y, vy = c.vy, s = 0; for (let i = 0; i < 90; i++) { x += c.vx / 40; vy += G1 / 40; y += vy / 40; s = Q.f(x); if (y >= s) break; } const want = Q.slope(x), d = want - c.rot - c.w * 0.18; o.lean = d > 0.1 ? 1 : d < -0.1 ? -1 : 0; void g; return o; }
    const v = Math.max(c.v, 40), far = c.v * c.v / (2 * HC.brake * 1.7);
    for (const q of st.cows) if (!q.go && q.x - 110 > c.x && q.x - 150 - c.x < far + 60) { o.brake = c.v > 40; o.why = 'cows'; }
    if (Q.end - c.x < far + 40 && c.x < Q.end + 130) { o.brake = c.v > 30 || c.x > Q.end - 60; o.why = 'end'; }
    for (const b of Q.bends) if (c.x < b.b && (c.x > b.a || b.a - c.x < Math.max(0, (c.v * c.v - b.max * b.max)) / (2 * HC.brake * 1.25) + 90) && c.v > b.max - 26) { o.brake = true; o.why = 'bend'; }
    for (const g of Q.gaps) if (g.a > c.x && g.a - c.x < 1500) o.fast = g.need;
    for (const k of [0, 1]) { const x = this.heroX(k), w = st.who[k]; for (const b of Q.beams) if (b.x - x < v * 0.24 + 12 && b.x - x > -26) o.duck[k] = true; if (w.hop > 0) continue; const T0 = HC.hop * 0.5; for (const q of st.weeds) if (q.t && !q.off && !q.hit[k] && q.x > x && (q.x - x) / (c.v + 250) < 0.3) o.hop[k] = true; for (const m of st.mail) if (!m.got && m.hook && Math.abs(m.x - x - c.v * T0) < 26 + c.v * 0.02 && c.v > 30) o.hop[k] = true; for (const l of st.levers) if (l.k === k && !st.hits[k] && Math.abs(l.x - x - c.v * T0) < 26 + c.v * 0.02 && c.v > 30) o.hop[k] = true; }
    return o;
  },
  oops(st, w, x, y, col = '#ffe08a') { st.oops++; FX.word(w, x, y, col, 28); fxShake(0.12); },
  push(st, k) {
    const c = st.car, w = st.who[k], up = st.turn === k ? (k ? -st.h : st.h) : -1;
    if (up < 0.5 || w.stun > 0 || w.hop > 0 || c.air || w.duck > 0.5) { if (w.clunk <= 0) { w.clunk = 0.22; Sfx.play('hcClunk', k); if (st.turn !== k) st.streak = 0; } return; }
    const gold = st.arr < HC.sweet; st.streak = gold ? st.streak + 1 : Math.max(0, st.streak - 2); st.turn = 1 - k; st.arr = -1; w.push = 1; st.slack = 0;
    const add = (gold ? HC.gold : HC.pump) * (1 + 0.04 * Math.min(9, st.streak)) * Math.max(0, 1 - c.v / HC.vmax) + (c.v < 110 ? 34 : 0); c.v += add; c.bob = 1; Sfx.play('hcPump', k); if (gold) { st.perfect++; Sfx.play('hcGold', k); const X = c.x + (k ? 1 : -1) * HC.grip; FX.sparks(X, c.y - 84, 5, '#ffe08a', null, 0, 160); if (st.streak === 6) { FX.word('In the groove!', c.x, c.y - 130, C.gold, 26); } } if (c.v > 300) rumble(k, 0.1, 0.2, 50);
  },
  step(dt) {
    const st = G.mst, Q = HCW(), c = st.car, ps = G.players; st.t += dt; if (st.slowT > 0) { st.slowT -= dt; if (st.slowT <= 0) G.slow = 1; }
    const play = st.phase === 'ride';
    for (const p of ps) {
      const w = st.who[p.id], act = p.pendingAct, jump = p.pendingJump; p.pendingAct = p.pendingJump = false; w.clunk = Math.max(0, w.clunk - dt); w.push = Math.max(0, w.push - dt * 5); w.stun = Math.max(0, w.stun - dt); w.moodT -= dt; if (w.moodT <= 0) w.mood = '';
      const down = play && p.input.down && w.stun <= 0 && w.hop <= 0; w.duck = approach(w.duck, down ? 1 : 0, dt * 9); w.br = approach(w.br, down && !c.air ? 1 : 0, dt * (down ? 4.5 : 9)); w.lean = play && c.air ? (p.input.right ? 1 : 0) - (p.input.left ? 1 : 0) : 0;
      if (w.hop > 0) { w.hop -= dt; w.hopT = 1 - Math.max(0, w.hop) / HC.hop; if (w.hop <= 0) { w.hop = 0; c.bob = 0.6; } } else if (jump && play && w.stun <= 0 && !c.air) { w.hop = HC.hop; w.hopT = 0; Sfx.play('jump', p.id); }
      if (act && play) this.push(st, p.id);
    }
    // the handle
    const want = st.turn ? -1 : 1; st.h = approach(st.h, want, dt * 2 / HC.swing); if (st.h === want) { if (st.arr < 0) st.arr = 0; else st.arr += dt; } if (st.arr > 0.7) st.streak = 0;
    c.bob *= Math.exp(-dt * 7);
    if (st.phase === 'fall') this.fallStep(st, dt); else if (st.phase === 'won') this.wonStep(st, dt); else this.ride(st, dt);
    this.things(st, dt); this.duke(st, dt); st.wheel += (c.air ? st.spinV || 0 : (st.spinV = c.v)) * dt;
    const pl = Q.places[st.place + 1]; if (pl && c.x > pl[0]) { st.place++; HUD.chapter(pl[1], pl[2] || ''); } if (st.t < 0.1 && !st.named) { st.named = true; HUD.chapter(Q.places[0][1], Q.places[0][2]); }
    this.camera(st, dt, false); this.mirror(st);
  },
  mirror(st) { for (const p of G.players) { p.x = this.heroX(p.id) - p.w / 2; p.y = st.car.y - HC.deck - p.h; p.vx = st.car.vx; } },
  ride(st, dt) {
    const Q = HCW(), c = st.car, br = st.who[0].br + st.who[1].br;
    if (!c.air) {
      const a = Q.slope(c.x), up = a < 0 && c.v < 200 ? 0.34 : 1; c.v += HC.grav * Math.sin(a) * up * dt; const dec = HC.drag * c.v + (c.v > 0 ? HC.roll : 0) + HC.brake * br * (c.v > 0 ? 1 : 0) * (a > 0.05 ? 1.15 : 1); c.v = c.v > 0 ? Math.max(0, c.v - dec * dt) : c.v + 200 * dt; c.v = clamp(c.v, -170, HC.vmax + 60); if (c.v < 4 && c.v >= 0 && Math.abs(a) < 0.04) c.v = 0;
      c.vx = c.v * Math.cos(a); c.vy = c.v * Math.sin(a); const nx = c.x + c.vx * dt, ny = c.y + (c.vy + HC.g * dt) * dt, f = Q.f(nx);
      if (f === Infinity) { const g = Q.gaps.find(q => nx > q.a && nx < q.b); this.lip(st, g, a); }
      else if (c.v > 330 && ny < f - 0.35) { c.air = true; c.airT = 0; c.w = (Q.slope(nx) - a) / dt * 0.3; c.w = clamp(c.w, -1.2, 1.2); st.airG = HC.g; }
      else { c.y = f; c.rot += clamp(Q.slope(nx) - c.rot, -dt * 9, dt * 9); }
      c.x = Math.max(60, nx); if (br > 0.2 && c.v > 40) { st.brS = (st.brS || 0) - dt; if (st.brS <= 0) { st.brS = 0.1; Sfx.play('hcBrake'); } for (const s of [-46, 46]) if (Math.random() < dt * 60 * Math.min(1, br)) FX.sparks(c.x + s, c.y - 2, 1, Math.random() < 0.5 ? '#ffe08a' : '#ff9a4a', 3.6, 0.5, 120 + c.v * 0.5); }
      st.clack += c.v * dt; if (st.clack > 156) { st.clack = 0; if (c.v > 60) Sfx.play('hcClack'); } if (st.streak >= 6 && c.v > 300 && Math.random() < dt * 26) FX.sparks(c.x - 46, c.y - 2, 1, '#ffd76a', 3.4, 0.4, 260); if (c.v > 520 && Math.random() < dt * 30) FX.dust(c.x - 60, c.y + 2, -1, 1, 'rgba(255,214,160,0.7)');
    } else {
      const g = st.airG || HC.g; c.airT += dt; c.vy += g * dt; c.x += c.vx * dt; c.y += c.vy * dt; const lean = st.who[0].lean + st.who[1].lean; c.w += lean * 5.2 * dt; c.w *= Math.exp(-dt * (lean ? 1.2 : 2.2)); c.rot += c.w * dt; if (!lean && c.airT > 0.2) c.rot += clamp(Math.atan2(c.vy, c.vx) * 0.6 - c.rot, -1, 1) * dt * 0.7;
      const f = Q.f(c.x); if (f < Infinity && c.y >= f && (c.y < f + 60 || c.airT < 0.2)) this.land(st, f); else if (c.y > (f === Infinity ? Q.raw(c.x) + 260 : f + 90)) this.drop(st);
    }
    // the station
    if (c.x > Q.end - 90 && c.x < Q.end + 170 && c.v < 12 && c.v > -20 && !c.air) this.win(st, 'Perfect stop!'); else if (c.x > Q.end + 250) { st.hay = 1; c.v = 0; c.x = Q.end + 250; this.oops(st, 'FWUMP!', c.x + 60, c.y - 100); FX.leaves(c.x + 90, c.y - 40, 40, ['#ffe08a', '#e8b84a', '#c8923a']); Sfx.play('hcHay'); this.win(st, ''); }
  },
  // over the edge of a broken bridge: a fast handcar lands well, a slow one does not
  lip(st, g, a) {
    const c = st.car, G1 = g.g || HC.g; Object.assign(c, { x: g.a, y: g.ya, air: true, airT: 0, w: 0 }); st.airG = G1; a = Math.min(a, -0.2); const D = g.b - g.a, k = clamp((c.v - g.need) / 260, 0, 1);
    if (c.v >= g.need) { const dx = D + 90 + k * 190, dy = HCW().raw(g.a + dx) - g.ya, v = Math.sqrt(G1 * dx * dx / (2 * Math.cos(a) ** 2 * (dy - dx * Math.tan(a)))); c.vx = v * Math.cos(a); c.vy = v * Math.sin(a); c.keep = Math.max(c.v, 420); if (g.big) { st.slowT = 1.5; G.slow = 0.62; FX.word('YEEHAW!', c.x + 60, c.y - 120, C.gold, 44); Sfx.play('hcWhistle'); } else FX.word('Yeehaw!', c.x + 40, c.y - 110, C.gold, 28); }
    else { c.vx = c.v * Math.cos(a); c.vy = c.v * Math.sin(a); st.airG = HC.g; for (const w of st.who) { w.mood = 'scared'; w.moodT = 2; } }
    Sfx.play('hcFly'); st.streak = 0;
  },
  land(st, f) {
    const Q = HCW(), c = st.car, a = Q.slope(c.x), off = Math.abs(((c.rot - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI), into = Math.max(0, c.vy * Math.cos(a) - c.vx * Math.sin(a)), v = c.keep || Math.max(c.vx * Math.cos(a) + c.vy * Math.sin(a), c.vx * 0.9); c.air = false; c.y = f; c.vy = 0; c.keep = 0; c.w = 0; c.v = v;
    if (c.airT < 0.25) { return; } Sfx.play('hcLand'); FX.dust(c.x - 40, f, 0, 6); FX.dust(c.x + 40, f, 0, 6); fxShake(clamp(into / 2600, 0.05, 0.26)); c.bob = 1.6; for (const k of [0, 1]) rumble(k, 0.6, 0.5, 140);
    if (off < 0.4) { if (c.airT > 0.5) { c.v += 60; FX.word('Smooth!', c.x, c.y - 120, '#c8ffb0', 26); for (const w of st.who) { w.mood = 'happy'; w.moodT = 1.2; } } } else if (off < 0.95) { c.v *= 0.8; FX.word('Bumpy!', c.x, c.y - 120, '#ffffff', 22); } else { c.v *= 0.5; this.oops(st, 'Clonk!', c.x, c.y - 120); for (const w of st.who) w.stun = 0.5; Sfx.play('hcBonk'); FX.sparks(c.x, f, 16, '#ffd98a', -1.57, 1, 320); }
    c.rot = a + clamp(c.rot - a, -0.3, 0.3);
  },
  drop(st) { if (st.phase !== 'ride') return; const c = st.car, g = HCW().gaps.reduce((b, q) => (Math.abs(q.a - c.x) < Math.abs(b.a - c.x) ? q : b)); st.phase = 'fall'; st.fall = { t: 0, g, set: false }; this.oops(st, 'Whoooa!', c.x, c.y - 90, '#ffffff'); Sfx.play('hcFall'); for (const w of st.who) { w.mood = 'scared'; w.moodT = 2; } if (st.slowT > 0) { st.slowT = 0; G.slow = 1; } },
  fallStep(st, dt) {
    const F = st.fall, c = st.car, Q = HCW(); F.t += dt; if (!F.set) { c.vy += HC.g * dt; c.x += c.vx * 0.5 * dt; c.y += c.vy * dt; c.rot += dt * 2.4; if (F.t > 0.75) { F.set = true; Object.assign(c, { x: F.g.back, y: Q.raw(F.g.back) - 150, vx: 0, vy: 0, rot: Q.slope(F.g.back), w: 0, v: 0, air: false }); this.camera(st, 0, true); } }
    else { const y = Q.raw(c.x), u = clamp((F.t - 0.95) / 0.5, 0, 1); c.y = y - 150 * (1 - u * u); if (u >= 1) { c.y = y; c.v = F.g.need + 40; c.keep = 0; st.phase = 'ride'; st.fall = null; Sfx.play('hcLand'); FX.dust(c.x, y, 0, 8); st.streak = 0; } }
  },
  // cows, geysers, beams, mail, levers, chickens
  things(st, dt) {
    const Q = HCW(), c = st.car, on = st.phase === 'ride';
    for (const q of st.chick) { if (!q.t && c.x > q.x - 260 && c.v > 20) { q.t = 0.01; } if (q.t) q.t += dt; }
    for (const q of st.cows) { q.moo = Math.max(0, q.moo - dt); if (q.go) { q.go += dt; continue; } const d = q.x - c.x; if (!on || d < -100 || d > 600) continue; if (d < 330 && c.v < 150) { q.go = 0.01; Sfx.play('hcMoo'); FX.word('Moo!', q.x, Q.raw(q.x) - 90, '#ffffff', 22); } else if (d < 176) { q.go = 0.01; q.moo = 0.8; c.v = -170; this.oops(st, 'MOOO!', q.x - 40, Q.raw(q.x) - 100); Sfx.play('hcMoo'); Sfx.play('hcBonk'); FX.hit(q.x - 80, Q.raw(q.x) - 50, { k: 0.8, col: '#ffffff' }); for (const w of st.who) { w.mood = 'wow'; w.moodT = 1; } } }
    for (const q of st.weeds) {
      if (q.off) continue; if (!q.t) { if (c.x > q.x0 - 1100) { q.t = 0.01; q.x = q.x0 + 60; } continue; } q.t += dt; q.x -= (250 + (q.i % 3) * 16) * dt; if (q.x < c.x - 1200) { q.off = true; continue; } if (!on || c.air) continue;
      for (const k of [0, 1]) { const w = st.who[k], X = this.heroX(k); if (q.hit[k] || Math.abs(q.x - X) > 20) continue; q.hit[k] = 1; if (w.hop > 0 && Math.sin(w.hopT * Math.PI) * HC.hopH > 20) { st.jumped = (st.jumped || 0) + 1; continue; } w.stun = 0.45; w.mood = 'dizzy'; w.moodT = 0.8; st.streak = 0; this.oops(st, 'Oof!', X, c.y - 110); Sfx.play('hcBonk', k); FX.leaves(X, c.y - 60, 16, ['#c8a058', '#a87c3c', '#e0c080']); rumble(k, 0.4, 0.4, 120); q.off = true; break; }
    }
    if (on && !c.air) { const b = Q.bends.find(q => c.x > q.a && c.x < q.b); if (b && c.v > b.max) st.tip += (c.v - b.max) / 190 * dt * 1.6; else st.tip = Math.max(0, st.tip - dt * 1.6); if (st.tip > 0.25 && Math.random() < dt * 50) FX.sparks(c.x + 47, c.y - 2, 1, '#ffd98a', 3.6, 0.5, 300); if (st.tip > 1) { st.tip = 0; c.v *= 0.5; for (const w of st.who) { w.stun = 0.4; w.mood = 'scared'; w.moodT = 1; } this.oops(st, 'WHOA!', c.x, c.y - 130); Sfx.play('hcBonk'); FX.sparks(c.x, c.y, 22, '#ffd98a', -1.57, 1.2, 380); c.bob = 1.6; } } else if (c.air) st.tip = 0;
    Q.geysers.forEach((g, i) => {
      const k = this.geyser(i, st.t), s = st.gey[i], near = Math.abs(g.x - Cam.x - W / Cam.z / 2) < 900; if (k > 0.3 && !s.up) { s.up = true; if (near) { Sfx.play('hcGeyser'); FX.splash(g.x, g.y, 1.2, '#e8fbff'); } } if (k <= 0) s.up = false; if (near && k !== 0 && Math.random() < dt * (k > 0 ? 40 : 14)) FX.smoke(g.x + _fxR(-20, 20), g.y - (k > 0 ? _fxR(20, 250) : 4), 1, 'rgba(255,255,255,0.7)', k > 0 ? 18 : 8);
      if (on && k > 0.4 && Math.abs(c.x - g.x) < 66 && !c.air && c.v > 20) { Object.assign(c, { air: true, airT: 0, vy: -900, vx: Math.max(c.v * 0.72, 170), w: (i % 2 ? 1 : -1) * 1.5, keep: 0 }); st.airG = 1050; st.streak = 0; Sfx.play('hcFly'); FX.word('Whoosh!', c.x, c.y - 120, '#d6f6ff', 30); FX.splash(c.x, c.y, 2, '#e8fbff'); fxShake(0.14); for (const w of st.who) { w.mood = 'wow'; w.moodT = 1.2; } }
    });
    if (on) for (const k of [0, 1]) {
      const w = st.who[k], x = this.heroX(k), y = c.y - HC.deck - (w.hop > 0 ? Math.sin(w.hopT * Math.PI) * HC.hopH : 0) - 20, hop = w.hop > 0;
      if (!c.air) Q.beams.forEach((b, i) => { const h = st.beams[i].h; if (!h[k] && Math.abs(b.x - x) < 14) { h[k] = 1; if (w.duck > 0.45) return; w.stun = 0.9; w.hop = 0; w.mood = 'dizzy'; w.moodT = 1; st.streak = 0; this.oops(st, 'Bonk!', x, y - 50); Sfx.play('hcBonk', k); FX.hit(x, y - 20, { k: 0.5, col: '#ffffff' }); rumble(k, 0.6, 0.6, 180); } });
      for (const m of st.mail) { if (m.got) continue; const X = c.air || !m.hook ? c.x : x; if (Math.abs(m.x - X) < (m.hook ? 32 : 92) && Math.abs(m.y + (m.hook ? 14 : 0) - y) < (m.hook ? (hop ? 46 : 0) : 100)) { m.got = 0.01; m.by = k; st.got++; w.mood = 'happy'; w.moodT = 1; Sfx.play('hcMail', k); FX.glint(m.x, m.y); FX.word('Mail!', m.x, m.y - 26, C.gold, 20); } }
      for (const l of st.levers) if (l.k === k && !l.hit && !st.hits[k] && hop && Math.abs(l.x - x) < 34) { l.hit = 0.01; st.hits[k] = true; Sfx.play('hcLever', k); FX.hit(l.x, l.y, { k: 0.8, col: PCOL[k] }); FX.word('CLANG!', l.x, l.y - 34, PCOL[k], 30); fxShake(0.12); if (st.hits[0] && st.hits[1]) HUD.say('The points are set: here he comes!', 2.4); }
    }
    for (const m of st.mail) if (m.got) m.got += dt; for (const l of st.levers) if (l.hit) l.hit += dt;
  },
  // the Iron Duke: he comes up behind in the tunnel and has no brakes to speak of
  duke(st, dt) {
    const Q = HCW(), d = st.duke, c = st.car, tail = c.x - HC.half; if (d.gone) return;
    if (!d.on) { if (c.x > Q.SH(13500) && !d.passed) { d.on = true; d.x = c.x - 1250; d.v = 620; Sfx.play('hcWhistle'); fxShake(0.12); HUD.say('A train! Behind you!', 2.6); for (const w of st.who) { w.mood = 'scared'; w.moodT = 1.6; } } return; }
    d.roll += d.v * dt; d.ch = (d.ch || 0) - d.v * dt; if (d.ch < 0) { d.ch = 95; const g = Math.abs(d.x - c.x); if (g < 1400) Sfx.play('hcChuff'); const a = Q.slope(d.x - 60); FX.smoke(d.x - 66 + Math.sin(a) * 200, Q.duke(d.x - 60) - 204, 3, 'rgba(240,236,244,0.75)', 24); }
    if (d.x < Q.points + 60 && !d.passed) {
      const gap = tail - d.x, set = st.hits[0] && st.hits[1]; if (st.phase !== 'ride') d.v = approach(d.v, 60, 900 * dt); else d.v = approach(d.v, clamp(c.v + (gap - 210) * 0.75, 250, gap > 700 ? 700 : 560), dt * 620);
      if (d.x + d.v * dt > tail - 4 && c.x < Q.points + 160) { d.x = tail - 8; if (!c.air) { c.v = Math.max(c.v, d.v) + 210; d.v = Math.max(200, c.v - 330); this.oops(st, 'BUMP!', tail, c.y - 110); Sfx.play('hcBonk'); Sfx.play('hcWhistle'); FX.hit(tail, c.y - 40, { k: 1, col: '#ffd98a' }); for (const w of st.who) { w.stun = 0.25; w.mood = 'wow'; w.moodT = 1; } } }
      if (c.x > Q.points && !d.told) { d.told = true; if (!set) { st.hits = [true, true]; FX.word('Clang!', Q.points, Q.raw(Q.points) - 60, '#ffe08a', 26); } }
    } else { if (!d.passed) { d.passed = true; Sfx.play('hcWhistle'); FX.word('CHOO CHOO!', d.x, Q.duke(d.x) - 260, C.gold, 34); fxShake(0.2); G.slow = 0.7; st.slowT = 0.8; } d.v = approach(d.v, 980, dt * 700); if (d.x > c.x + 2600) d.gone = true; if (Math.abs(d.x - 200 - c.x) < 500 && Math.random() < dt * 30) fxShake(0.03); }
    d.x += d.v * dt; if (Math.random() < dt * 30 && d.v > 300) FX.sparks(d.x - 200, Q.duke(d.x - 200) - 2, 1, '#ffd98a', 3.5, 0.4, 260); if (d.x > Q.trestle[0] && d.x < Q.trestle[1] + 500 && Math.random() < dt * 16) FX.shards(d.x - _fxR(200, 700), Q.raw(d.x - 400) + 20, 1, ['#a8703f', '#7a4a34'], 120);
  },
  win(st, w) { if (st.phase === 'won') return; st.phase = 'won'; st.won = 0; G.slow = 1; st.slowT = 0; if (w) FX.word(w, st.car.x, st.car.y - 140, C.gold, 34); Sfx.play('roundWin'); Sfx.play('hcWhistle'); HUD.say('The mail is in. Right on time!', 4); for (const k of [0, 1]) { st.who[k].mood = 'joy'; st.who[k].moodT = 99; } confetti(st.car.x, st.car.y - 200, 60); },
  wonStep(st, dt) {
    st.won += dt; const c = st.car; c.v = Math.max(0, c.v - 400 * dt); c.x += c.v * dt; for (const w of st.who) { w.duck = 0; if (w.hop <= 0 && Math.random() < dt * 3) { w.hop = HC.hop; w.hopT = 0; } }
    if (Math.random() < dt * 4) { const x = c.x + _fxR(-520, 520); st.fire.push({ x, y: c.y - _fxR(330, 520), t: 0, col: ['#ff7a5a', '#5fe0c8', '#ffd447', '#ff8fd0', '#8fb8ff'][Math.floor(Math.random() * 5)], s: Math.random() }); } for (const f of st.fire) { f.t += dt; if (f.t - dt < 0.45 && f.t >= 0.45) Sfx.play('ktBang'); } st.fire = st.fire.filter(f => f.t < 2); if (st.won > 4.6) levelClear();
  },
  camera(st, dt, snap) {
    const c = st.car, d = st.duke, Q = HCW(), sp = Math.abs(c.vx), big = c.air && st.airG === 640; let z = clamp(1.32 - sp / 1300 - (c.air ? clamp(c.airT, 0, 0.8) * 0.12 : 0), 0.86, 1.32), look = 120 + sp * 0.3, y;
    if (big) { z = 0.7; look = 230; } if (d.on && !d.gone && !d.passed && c.x - d.x < 900) { const n = clamp((900 - (c.x - d.x)) / 300, 0, 1); z = Math.min(z, 1.02 - 0.22 * n); look -= 330 * n; } if (d.passed && !d.gone) { z = Math.min(z, 0.72); look -= 60; } if (st.phase === 'won') { z = 0.94; look = 60; } if (c.x > Q.end - 1500 && st.phase === 'ride') look += 60;
    y = c.y - (big ? 0.02 : 0.2) * H / z - 14 + (d.passed && !d.gone ? 60 : 0) - (st.phase === 'won' ? 50 : 0); const x = c.x + look; if (snap) { Cam.cx = x; Cam.cy = y; Cam._z = z; } else { Cam.cx += (x - Cam.cx) * Math.min(1, dt * 3.2) + c.vx * dt * 0.9; Cam.cy += (y - Cam.cy) * Math.min(1, dt * (c.air ? 5 : 6)); Cam._z += (z - Cam._z) * Math.min(1, dt * 1.7); }
    Cam.box = { x: -640, y: 200, w: 50300, h: 2100 }; Cam.place(); const a = Cam.x + 70 / Cam.z; if (st.phase === 'ride' && c.x - HC.half < a) { Cam.cx -= a - (c.x - HC.half); Cam.place(); }
  },
};

/* ---------- painters ---------- */
const HCart = {
  // the deck with its pump tower. Origin: the rail under its middle
  deck(c) {
    c.fillStyle = '#3a2c3c'; c.fillRect(-70, -21, 140, 7); Brush.boards(c, -88, -30, 176, 11, '#b8703f', 5); c.fillStyle = 'rgba(255,226,170,0.45)'; c.fillRect(-88, -30, 176, 2); for (const s of [-1, 1]) { c.fillStyle = '#c8443f'; rrOn(c, s * 88 - 5, -32, 10, 15, 3); c.fill(); c.fillStyle = '#5a4a5c'; rrOn(c, s < 0 ? -99 : 91, -27, 8, 8, 3); c.fill(); c.fillStyle = '#4a3a4c'; rrOn(c, s * 47 - 11, -22, 22, 11, 3); c.fill(); }
    c.fillStyle = '#ffd98a'; c.font = '10px "Lilita One", "Arial Rounded MT Bold", sans-serif'; c.textAlign = 'center'; c.fillText('U.S. MAIL', 0, -11.4);
  },
  tower(c) { for (const s of [-1, 1]) Brush.beam(c, s * 17, -28, s * 4, -72, 8, '#8a5a3c', 3 + s); Brush.beam(c, -12, -46, 12, -46, 6, '#a8703f', 2); c.fillStyle = '#5a4a5c'; circleOn(c, 0, -72, 7); c.fill(); c.fillStyle = '#e0a840'; circleOn(c, 0, -72, 4); c.fill(); },
  wheel(c) { c.strokeStyle = '#2f2438'; c.lineWidth = 5; circleOn(c, 0, 0, 11.6); c.stroke(); c.strokeStyle = '#8a7a94'; c.lineWidth = 1.8; circleOn(c, 0, 0, 13.4); c.stroke(); c.strokeStyle = '#c8564a'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i * 1.2566) * 10, Math.sin(i * 1.2566) * 10); c.stroke(); } c.fillStyle = '#e0a840'; circleOn(c, 0, 0, 3.6); c.fill(); },
  hook(c) { Brush.beam(c, 34, 124, 34, -34, 8, '#8a5c3c', 4); Brush.beam(c, 40, -28, -10, -28, 6, '#9a6a44', 2); Brush.beam(c, 34, 0, 8, -26, 5, '#7a4e34', 7); c.strokeStyle = '#4a3a4c'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-2, -25); c.lineTo(-2, -18); c.stroke(); },
  balloon(c, col) { const g = c.createRadialGradient(-6, -52, 2, 0, -44, 24); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, col); g.addColorStop(1, Brush.dark(col, 0.3)); c.fillStyle = g; c.beginPath(); c.ellipse(0, -46, 17, 20, 0, 0, 6.3); c.fill(); c.strokeStyle = '#fff6dc'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -26); c.lineTo(0, -14); c.stroke(); West.sack(c); },
  lever(c, k) { Brush.beam(c, 0, 128, 0, -44, 9, '#7a4e34', 4); Brush.beam(c, -4, -40, 30, -40, 7, '#8a5c3c', 3); c.fillStyle = '#4a3a4c'; c.fillRect(-26, -46, 24, 8); void k; },
  plate(c, k) { c.fillStyle = '#2f2438'; circleOn(c, 0, 0, 23); c.fill(); c.fillStyle = PCOL[k]; circleOn(c, 0, 0, 20); c.fill(); c.fillStyle = '#ffffff'; circleOn(c, 0, 0, 13); c.fill(); c.fillStyle = PCOL[k]; circleOn(c, 0, 0, 7); c.fill(); },
  beam(c) { Brush.beam(c, -30, 6, 30, 6, 26, '#96603e', 8); c.fillStyle = '#f2c040'; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(i * 13 - 6, 18); c.lineTo(i * 13, 18); c.lineTo(i * 13 + 6, -5); c.lineTo(i * 13, -5); c.fill(); } },
  station(c, name) {
    Brush.boards(c, -250, -20, 500, 26, '#a8744a', 4); for (let x = -230; x <= 230; x += 46) Brush.beam(c, x, 0, x, 40, 9, '#6b4432', x); Brush.boards(c, -130, -150, 260, 130, '#c88a54', 6, { vertical: true }); const g = c.createLinearGradient(0, -150, 0, -20); g.addColorStop(0, 'rgba(60,24,60,0.4)'); g.addColorStop(0.5, 'rgba(60,24,60,0)'); c.fillStyle = g; c.fillRect(-130, -150, 260, 130);
    for (const x of [-92, 58]) { c.fillStyle = '#5a3440'; c.fillRect(x - 5, -112, 46, 56); c.fillStyle = '#ffd98a'; c.fillRect(x, -107, 36, 46); c.fillStyle = '#5a3440'; c.fillRect(x + 16, -107, 4, 46); c.fillRect(x, -86, 36, 4); } c.fillStyle = '#5a3440'; c.fillRect(-24, -114, 48, 94); c.fillStyle = '#7fa89a'; c.fillRect(-20, -110, 40, 90); c.fillStyle = '#ffd98a'; c.fillRect(-13, -102, 26, 26);
    c.fillStyle = '#8a3a34'; c.beginPath(); c.moveTo(-230, -138); c.lineTo(-170, -206); c.lineTo(170, -206); c.lineTo(230, -138); c.closePath(); c.fill(); for (let i = 0; i < 5; i++) for (let x = -220; x < 220; x += 17) { const y = -200 + i * 13, k = 170 + i * 13; if (Math.abs(x) > k - 4) continue; c.fillStyle = (x * 7 + i * 13) % 5 ? 'rgba(255,190,140,0.16)' : 'rgba(40,10,40,0.2)'; rrOn(c, x + (i % 2) * 8, y, 15, 11, 3); c.fill(); } c.fillStyle = '#5a2430'; c.fillRect(-232, -140, 464, 7); for (let x = -224; x < 230; x += 16) { c.beginPath(); c.arc(x + 4, -133, 8, 0, 3.1416); c.fill(); } for (const x of [-210, -150, 150, 210]) Brush.beam(c, x, -134, x, -18, 9, '#8a5c40', x);
    c.fillStyle = '#5a3426'; rrOn(c, -118, -238, 236, 38, 7); c.fill(); c.fillStyle = '#ffe9bc'; rrOn(c, -114, -234, 228, 30, 5); c.fill(); c.fillStyle = '#7a3428'; c.font = '24px "Lilita One", "Arial Rounded MT Bold", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, 0, -218); Brush.crate(c, 190, -20, 30, {}); Brush.barrel(c, -184, -20, 30, {}); West.lantern(Object.assign(c), '#ffce73');
  },
  sign(c, str) { const w = 34 + str.length * 14.5; for (const x of [-w * 0.32, w * 0.32]) Brush.beam(c, x, 8, x, -72, 8, '#7a4e34', x); c.save(); c.rotate(-0.02); Brush.boards(c, -w / 2, -104, w, 40, '#c88a50', 3); c.strokeStyle = '#6b3f2c'; c.lineWidth = 3; c.strokeRect(-w / 2, -104, w, 40); c.fillStyle = '#4a2230'; c.font = '23px "Lilita One", "Arial Rounded MT Bold", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(str, 0, -83); c.restore(); },
  gate(c, flip) { c.scale(flip ? -1 : 1, 1); Brush.beam(c, 0, 10, 0, -84, 10, '#f2e6d2', 3); for (let i = 0; i < 4; i++) { c.fillStyle = '#d8483f'; c.fillRect(-5, -76 + i * 22, 10, 11); } c.fillStyle = '#4a3a4c'; rrOn(c, -13, -104, 26, 22, 5); c.fill(); c.fillStyle = '#ff6a50'; circleOn(c, 0, -93, 7); c.fill(); },
  wagon(c) { Brush.boards(c, -60, -44, 120, 22, '#8a5a3c', 4); c.fillStyle = '#f2e2c4'; c.beginPath(); c.moveTo(-58, -44); c.bezierCurveTo(-66, -104, 66, -104, 58, -44); c.closePath(); c.fill(); c.strokeStyle = 'rgba(140,90,70,0.6)'; c.lineWidth = 2; for (const x of [-34, 0, 34]) { c.beginPath(); c.moveTo(x, -44); c.quadraticCurveTo(x * 1.1, -76, x, -88 + Math.abs(x) * 0.12); c.stroke(); } for (const x of [-38, 38]) { c.strokeStyle = '#5a3426'; c.lineWidth = 5; circleOn(c, x, -14, 18); c.stroke(); c.lineWidth = 2.6; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x - Math.cos(i * 0.785) * 17, -14 - Math.sin(i * 0.785) * 17); c.lineTo(x + Math.cos(i * 0.785) * 17, -14 + Math.sin(i * 0.785) * 17); c.stroke(); } c.fillStyle = '#c8843f'; circleOn(c, x, -14, 5); c.fill(); } },
  hay(c) { const R = Brush.rng(5); c.fillStyle = '#c8923a'; c.beginPath(); c.moveTo(-74, 6); c.quadraticCurveTo(-70, -84, 0, -96); c.quadraticCurveTo(70, -84, 74, 6); c.fill(); for (let i = 0; i < 260; i++) { const a = R(-3.1, 0), r = R(10, 74), x = Math.cos(a) * r, y = Math.sin(a) * r * 1.2 + 2; c.strokeStyle = R.pick(['#ffe08a', '#e8b84a', '#a8742c', '#f6cf6a']); c.lineWidth = 1.7; c.beginPath(); c.moveTo(x, y); c.lineTo(x + R(-14, 14), y + R(-2, 12)); c.stroke(); } },
  buffer(c) { Brush.beam(c, 0, 10, 0, -60, 14, '#6b4432', 3); Brush.beam(c, 40, 10, 0, -50, 11, '#7a4e34', 5); c.fillStyle = '#d8483f'; c.fillRect(-14, -58, 12, 34); c.fillStyle = '#ffffff'; c.fillRect(-14, -46, 12, 10); },
  lookout(c) { West.pump(c); c.fillStyle = '#c8443f'; c.beginPath(); c.moveTo(0, -236); c.lineTo(54, -222); c.lineTo(0, -206); c.fill(); Brush.beam(c, 0, -186, 0, -240, 4, '#5a3426', 3); },
  lamp(c) { Brush.beam(c, 0, 8, 0, -96, 7, '#4a3344', 3); Brush.beam(c, 0, -94, 20, -94, 5, '#4a3344', 4); c.translate(17, -92); West.lantern(c); },
  car(c) { Brush.boards(c, -170, -128, 340, 88, '#b84038', 6, { vertical: true }); c.fillStyle = '#2a2038'; c.fillRect(-176, -42, 352, 16); c.fillStyle = '#e0a840'; c.fillRect(-170, -132, 340, 5); c.fillRect(-170, -46, 340, 4); c.fillStyle = '#4a2438'; c.beginPath(); c.moveTo(-184, -130); c.quadraticCurveTo(0, -164, 184, -130); c.fill(); for (let i = 0; i < 6; i++) { const x = -150 + i * 52; c.fillStyle = '#4a2438'; rrOn(c, x - 4, -114, 44, 46, 6); c.fill(); c.fillStyle = '#ffd98a'; rrOn(c, x, -110, 36, 38, 4); c.fill(); if (i % 2) { c.fillStyle = '#7a4a3c'; c.beginPath(); c.arc(x + 18, -80, 9, 3.1416, 0); c.fill(); c.fillRect(x + 9, -80, 18, 8); c.beginPath(); c.ellipse(x + 18, -90, 14, 3, 0, 0, 6.3); c.fill(); } } },
};

Object.assign(MODES.handcar, {
  backdrop() {
    const st = G.mst, L = HCW().look, V = Cam.view(), x = st.car.x; let i = 0; while (i < L.length - 2 && x > L[i + 1][0]) i++; const [a, s0, k0] = L[i], [b, s1, k1] = L[i + 1], u = clamp((x - a) / (b - a), 0, 1), e = Math.round(u * 40) / 40, inn = this.dark(st), key = i + '|' + e + '|' + inn;
    const K = SkyVista.mix(WEST_LOOK[k0], WEST_LOOK[k1], u);
    if (st.lk !== key) { st.lk = key; const l0 = WEST_LIGHT[k0], l1 = WEST_LIGHT[k1], o = {}; for (const n in l1) { const p = l0[n], q = l1[n]; o[n] = p === undefined ? q : typeof q === 'number' ? p + (q - p) * e : Array.isArray(q) ? q.map((v, j) => p[j] + (v - p[j]) * e) : tMix(p, q, e); } if (inn) { o.day = o.day * (1 - 0.4 * inn); o.dayCol = tMix(o.dayCol, '#e0a898', inn); o.rays *= 1 - inn; o.vignette = 0.28 + 0.14 * inn; } Lumen.look(o); }
    const cx = V.x + V.w / 2, up = clamp((1330 + 560 * clamp((x - 39200) / 5000, 0, 1) - (V.y + V.h / 2)) * 0.8, 0, 700); SkyVista.draw(u < 0.5 || s0 === s1 ? s0 : s1, K, cx, up);
    // one land gives way to the next behind a drifting bank of dust
    if (s0 !== s1) { const q = Math.max(0, 1 - Math.abs(u - 0.5) * 5); if (q > 0) { const g = ctx.createLinearGradient(0, 120, 0, H); g.addColorStop(0, rgbaOf(hexOf(K.haze), 0)); g.addColorStop(0.5, rgbaOf(hexOf(K.haze), q)); g.addColorStop(1, rgbaOf(hexOf(K.haze), q)); ctx.fillStyle = g; ctx.fillRect(-20, 0, W + 40, H); } } return true;
  },
  dark(st) { const [a, b] = HCW().tunnel, x = Cam.x + W / Cam.z / 2; return Math.round(clamp(Math.min(x - a, b - x) / 500, 0, 1) * 20) / 20; },
  hero(st, k, t) {
    const c = st.car, w = st.who[k], s = k ? 1 : -1, hy = w.hop > 0 ? Math.sin(w.hopT * Math.PI) * HC.hopH : 0, end = (k ? -st.h : st.h), low = (1 - end) / 2, duck = w.duck, gy = -HC.deck - 45 - end * 17, fy = -HC.deck + 1 - hy, look = st.duke.on && !st.duke.passed && c.x - st.duke.x < 900 && Math.sin(t * 1.4 + k) > 0.3;
    const mood = w.mood || (st.duke.on && !st.duke.passed ? 'scared' : st.streak >= 6 ? 'happy' : w.push > 0.4 ? 'fierce' : ''), hands = w.hop > 0 ? [[-9, -34], [9, -34]] : duck > 0.4 ? [[-s * 4, -10], [-s * 8, -8]] : [[-s * 20, gy - fy + 3], [-s * 15, gy - fy + 3]];
    ctx.save(); ctx.translate(s * HC.arm, 0); Lens.hero(k, 0, fy, { s: 1.22, face: look ? -1 : -s, mood, hands: hands.map(h => [h[0] / 1.22, h[1] / 1.22 + 0]), sy: 1 - 0.13 * low * (hy ? 0 : 1) - 0.3 * duck, sx: 1 + 0.06 * low + 0.12 * duck, air: hy > 0, gaze: look ? [-1, 0] : c.air ? [0.6, 0.6] : null, stun: w.stun > 0 }); ctx.restore();
  },
  handcar(st, t) {
    const c = st.car, night = st.car.x > HCW().SH(32500) || this.dark(st) > 0.3; ctx.save(); ctx.translate(c.x, c.y + 0); ctx.rotate(c.rot); if (st.tip > 0.02) { ctx.translate(-47, 0); ctx.rotate(-0.42 * Math.min(1, st.tip) + Math.sin(t * 40) * 0.02 * st.tip); ctx.translate(47, 0); } const b = Math.sin(st.wheel * 0.04) * clamp(c.v / 900, 0, 1) * 1.2 + (c.bob > 0.05 ? Math.sin(c.bob * 5) * 2 : 0); ctx.translate(0, b);
    for (const s of [-47, 47]) { ctx.save(); ctx.translate(s, -13.6 - b); ctx.rotate(st.wheel / 13); blitSprite(artSprite('hcWheel', 32, 32, 16, 16, HCart.wheel, 1.4), 0, 0); ctx.restore(); }
    blitSprite(artSprite('hcTower', 60, 60, 30, 84, HCart.tower, 1.3), 0, 0); for (let i = 0; i < Math.min(9, st.got); i++) { ctx.save(); ctx.translate([-26, -9, 9, 26, -18, 0, 18, -9, 9][i], -HC.deck - 13 - (i < 4 ? 0 : i < 7 ? 13 : 26)); ctx.rotate(((i * 37) % 7 - 3) * 0.06); ctx.scale(0.78, 0.78); blitSprite(artSprite('weSack', 44, 44, 22, 22, West.sack, 1.3), 0, 0); ctx.restore(); }
    blitSprite(artSprite('hcDeck', 210, 36, 105, 34, HCart.deck, 1.3), 0, 0); for (const k of [0, 1]) this.hero(st, k, t);
    // the handle: up at one end, down at the other
    ctx.save(); ctx.translate(0, -72); ctx.rotate(st.h * 0.31); blitSprite(artSprite('hcArm', 130, 16, 65, 8, q => { Brush.beam(q, -50, 0, 50, 0, 7, '#c88a50', 6); q.fillStyle = '#e0a840'; circleOn(q, 0, 0, 5); q.fill(); }, 1.4), 0, 0); ctx.restore(); for (const k of [0, 1]) { const s = k ? 1 : -1, e = k ? -st.h : st.h, y = -72 - e * 17; ctx.strokeStyle = '#4a3344'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(s * HC.grip - 8, y); ctx.lineTo(s * HC.grip + 8, y); ctx.stroke(); ctx.strokeStyle = PCOL[k]; ctx.lineWidth = 4.4; ctx.beginPath(); ctx.moveTo(s * HC.grip - 8, y); ctx.lineTo(s * HC.grip + 8, y); ctx.stroke(); }
    ctx.save(); ctx.translate(96, -50); ctx.scale(0.72, 0.72); blitSprite(artSprite('weLan', 28, 42, 14, 3, q => West.lantern(q), 1.2), 0, 0); ctx.restore();
    // whose push it is: a ring closes on the grip and flashes gold at the moment
    if (st.phase === 'ride' && !c.air && c.x < HCW().end - 200) { const k = st.turn, s = k ? 1 : -1, e = Math.abs(st.h - (k ? 1 : -1)) / 2, gold = st.arr >= 0 && st.arr < HC.sweet, y = -72 - 17 * (k ? -st.h : st.h); ctx.strokeStyle = gold ? '#ffd447' : rgbaOf(PCOL[k], 0.9); ctx.lineWidth = gold ? 4 : 2.4; circle(s * HC.grip, y, gold ? 15 : 13 + 20 * Math.max(0, 1 - e)); ctx.globalAlpha = gold || e < 0.98 ? 1 : 0.55; ctx.stroke(); ctx.globalAlpha = 1; }
    ctx.restore(); if (night) { const X = c.x + Math.cos(c.rot) * 96, Y = c.y + Math.sin(c.rot) * 96 - 34; Lumen.lamp(X, Y, 210, '#ffdc98', 0.95); Lumen.lamp(c.x, c.y - 52, 170, '#fff0d8', 0.7); }
  },
  item(d, t, st) {
    const { x, y, o } = d, at = (key, w, h, ox, oy, paint) => blitSprite(artSprite(key, w, h, ox, oy, paint, 1.15), x, y);
    if (d.k === 'folk') { ctx.save(); ctx.translate(x, y); ctx.scale(1.25, 1.25); West.folk(ctx, t + o * 0.7, { k: o, up: Math.abs(st.car.x - x) < 520 ? 1 : undefined, look: clamp((st.car.x - x) / 200, -1, 1) }); ctx.restore(); return; }
    if (d.k === 'pole') { at('wePole', 80, 226, 40, 214, West.pole); return; } if (d.k === 'pump') { at('wePump', 80, 206, 40, 196, West.pump); West.fan(x, y - 198, t); return; } if (d.k === 'tank') { at('weTank', 180, 236, 70, 224, West.tank); return; }
    if (d.k === 'station') { at('hcSt' + o, 520, 290, 260, 244, c => HCart.station(c, o)); for (const q of [-178, 178]) { blitSprite(artSprite('weLan', 28, 42, 14, 3, q => West.lantern(q), 1.2), x + q, y - 130); Lumen.lamp(x + q, y - 108, 150, '#ffc870', 0.7); } return; }
    if (d.k === 'front') { at('hcFr' + o.n, o.w + 40, o.h + 40, o.w / 2 + 20, o.h + 28, c => West.front(c, o.w, o.h, o.k, o.n)); for (const s of [-1, 1]) Lumen.lamp(x + s * o.w * 0.28, y - o.h * 0.4, 130, '#ffbe68', 0.75); return; }
    if (d.k === 'lamp') { at('hcLamp', 60, 112, 18, 102, HCart.lamp); Lumen.lamp(x + 17, y - 70, 180, '#ffce80', 0.95); return; }
    if (d.k === 'sign') { at('hcSg' + o, 60 + String(o).length * 15, 126, 30 + String(o).length * 7.5, 112, c => HCart.sign(c, o)); return; } if (d.k === 'gate') { at('hcGate' + o, 40, 126, 20, 110, c => HCart.gate(c, o)); if (Math.sin(t * 7) > 0) Lumen.lamp(x, y - 93, 90, '#ff7a50', 0.8); return; }
    if (d.k === 'red') { at('hcRed', 40, 110, 16, 100, c => { Brush.beam(c, 0, 8, 0, -84, 7, '#5a3a3c', 3); Brush.beam(c, 0, -82, 12, -82, 5, '#5a3a3c', 4); c.translate(10, -80); c.scale(0.8, 0.8); West.lantern(c, '#ff6a50'); }); Lumen.lamp(x + 10, y - 62, 120, '#ff6a50', 0.85); return; } if (d.k === 'fence') { at('hcFence', 260, 60, 130, 50, c => Brush.fence(c, -120, 120, () => 4, 34, '#9a6a44', 3)); return; }
    if (d.k === 'crate') { at('hcCrate', 50, 50, 25, 44, c => Brush.crate(c, 0, 4, 38, {})); return; } if (d.k === 'barrel') { at('hcBarrel', 44, 50, 22, 44, c => Brush.barrel(c, 0, 4, 38, {})); return; }
    const B = { wagon: [150, 120, 75, 104], hay: [170, 120, 85, 106], buffer: [80, 90, 24, 70], lookout: [130, 256, 40, 244], skull: [60, 50, 30, 38] }[d.k]; at('hcI' + d.k, ...B, d.k === 'skull' ? West.skull : HCart[d.k]);
  },
  draw() {
    const st = G.mst, Q = HCW(), V = Cam.view(), t = reduceMotion ? 0 : G.clock, see = (x, m) => x > V.x - m && x < V.x + V.w + m, c = st.car, x0 = Math.max(-900, V.x - 60), x1 = Math.min(Q.SH(39500), V.x + V.w + 60);
    // the tunnel's far wall, its props and lamps
    West.cave(Q.tunnel[0] + 30, Q.tunnel[1] - 30, Q.roof, Q.raw, V); for (let x = Q.tunnel[0] + 170; x < Q.tunnel[1] - 60; x += 300) if (see(x, 160)) { const y = Q.raw(x) + 14, h = y - Q.roof(x) - 6; blitSprite(artSprite('hcProp' + Math.round(h / 8), 260, 260, 130, 250, a => West.prop(a, 190, Math.round(h / 8) * 8), 1.12), x, y); const s = Math.sin(t * 1.3 + x) * 3 + (st.duke.on && Math.abs(st.duke.x - x) < 700 ? Math.sin(t * 40) * 1.5 : 0); blitSprite(artSprite('weLan', 28, 42, 14, 3, q => West.lantern(q), 1.2), x + s, y - h + 8); Lumen.lamp(x + s, y - h + 30, 230, '#ffb860', 0.9); }
    // trestles
    for (const [a, b] of [Q.trestle]) for (let x = a + 40; x < b; x += 116) if (see(x, 60)) blitSprite(artSprite('hcBent', 170, 720, 85, 14, z => West.bent(z, 700), 1.1), x, Q.raw(x) + 8);
    if (V.x < Q.trestle[1] && V.x + V.w > Q.trestle[0]) for (const [dy, w, col] of [[15, 13, '#8a5638'], [11, 4, '#c08450'], [96, 8, '#6b4030']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let x = Math.max(Q.trestle[0] - 10, x0); x <= Math.min(Q.trestle[1] + 10, x1); x += 20) ctx.lineTo(x, Q.raw(x) + dy); ctx.stroke(); }
    let lp = null; for (const d of Q.deco) { if (d.k === 'pole') { if (lp && d.x - lp.x < 900 && (see(d.x, 500) || see(lp.x, 500))) West.wires(lp.x, lp.y, d.x, d.y, t); lp = d; } } for (const d of Q.deco) if (see(d.x, d.k === 'station' ? 280 : 170)) this.item(d, t, st);
    for (const m of st.mail) if (see(m.x, 80)) { if (m.hook) blitSprite(artSprite('hcHook', 100, 190, 40, 44, HCart.hook, 1.12), m.x, m.y - 6); if (!m.got) { ctx.save(); ctx.translate(m.x, m.y + (m.hook ? 6 : Math.sin(t * 1.8 + m.x) * 7)); ctx.rotate(Math.sin(t * 1.9 + m.x) * 0.09); if (m.hook) blitSprite(artSprite('weSack', 44, 44, 22, 22, West.sack, 1.3), 0, 0); else blitSprite(artSprite('hcBal' + m.x % 3, 50, 100, 25, 74, a => HCart.balloon(a, ['#e8584a', '#3fa9b8', '#ffb83a'][m.x % 3]), 1.2), 0, 0); ctx.restore(); } }
    Q.gaps.forEach(g => { if (see(g.a, 200) || see(g.b, 200)) for (const [x, s] of [[g.a, 1], [g.b, -1]]) { const y = Q.raw(x); for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(x - s * (14 + i * 34), y + 10); ctx.rotate(0); blitSprite(artSprite('hcStub', 90, 240, 45, 14, z => West.bent(z, 220), 1.1), 0, 0); ctx.restore(); } ctx.strokeStyle = '#a89cb0'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y - 1); ctx.quadraticCurveTo(x + s * 22, y - (s > 0 ? 8 : 2), x + s * 34, y + 14); ctx.stroke(); } });
    Q.land.draw(); for (const l of Q.lamps) if (Cam.see(l.x, l.y, 160)) Lumen.lamp(l.x, l.y, 150, '#ffc070', 0.7);
    Q.geysers.forEach((g, i) => { if (!see(g.x, 200)) return; const k = this.geyser(i, st.t); blitSprite(artSprite('hcGey', 190, 60, 95, 30, a => { for (const [r, col] of [[80, '#f6e8c0'], [64, '#e0b070'], [48, '#5fc8c0'], [36, '#2f9aa8']]) { a.fillStyle = col; a.beginPath(); a.ellipse(0, 8, r, r * 0.24, 0, 0, 6.3); a.fill(); } }, 1.2), g.x, g.y + 6); if (k < 0) for (let j = 0; j < 7; j++) { ctx.fillStyle = 'rgba(230,252,255,0.8)'; const u = (t * 2.4 + j * 0.31) % 1; circle(g.x - 30 + (j * 41) % 60, g.y + 8 - u * 26 * -k, 3 + 5 * u * -k); ctx.fill(); } if (k > 0) { const h = 300 * k, W2 = 40; const q = ctx.createLinearGradient(g.x - W2, 0, g.x + W2, 0); q.addColorStop(0, 'rgba(150,220,236,0.55)'); q.addColorStop(0.5, 'rgba(255,255,255,0.95)'); q.addColorStop(1, 'rgba(130,200,224,0.55)'); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(g.x - 22, g.y + 10); ctx.quadraticCurveTo(g.x - 18, g.y - h * 0.6, g.x - W2 - Math.sin(t * 9) * 5, g.y - h); for (let j = 0; j <= 6; j++) ctx.quadraticCurveTo(g.x - W2 + (j - 0.5) * W2 / 3, g.y - h - 24 - Math.sin(t * 14 + j * 2) * 9, g.x - W2 + j * W2 / 3, g.y - h); ctx.quadraticCurveTo(g.x + 18, g.y - h * 0.6, g.x + 22, g.y + 10); ctx.fill(); ctx.strokeStyle = 'rgba(120,196,220,0.6)'; ctx.lineWidth = 3; for (let j = 0; j < 6; j++) { const u = (t * 2.6 + j * 0.17) % 1, X = g.x - 16 + j * 6.4; ctx.beginPath(); ctx.moveTo(X, g.y - u * h); ctx.lineTo(X, g.y - Math.min(1, u + 0.16) * h); ctx.stroke(); } } });
    // rails, in the pieces that are there
    let from = -900; for (const g of [...Q.gaps, { a: Q.end + 460, b: 0 }]) { const a = Math.max(from, x0), b = Math.min(g.a, x1); if (b > a) { West.rails(Q.raw, a, b, { bare: false, bed: a > Q.trestle[0] && b < Q.trestle[1] ? '#8a5638' : undefined }); if (g.a > Q.end && Q.end > x0 - 400 && Q.end < x1 + 200) { ctx.fillStyle = 'rgba(255,212,71,0.85)'; for (let i = 0; i < 9; i++) ctx.fillRect(Q.end - 140 + i * 36, Q.raw(Q.end) + 16, 22, 6); } } from = g.b; }
    if (V.x + V.w > Q.points - 200 && V.x < Q.points + 1400) West.rails(Q.duke, Math.max(Q.points + 260, x0), Math.min(Q.SH(26400), x1), { bed: '#7a4a38' });
    for (const l of st.levers) if (see(l.x, 60)) { blitSprite(artSprite('hcLev', 80, 190, 36, 52, a => HCart.lever(a), 1.12), l.x, l.y); const a = l.hit ? Math.exp(-l.hit * 2) * Math.sin(l.hit * 22) * 0.9 : st.hits[l.k] ? 1.5 : Math.sin(t * 2 + l.x) * 0.06; ctx.save(); ctx.translate(l.x - 14, l.y - 40); ctx.rotate(a); ctx.strokeStyle = '#4a3a4c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(14, 36); ctx.stroke(); ctx.globalAlpha = st.hits[l.k] ? 0.6 : 1; blitSprite(artSprite('hcPlate' + l.k, 50, 50, 25, 25, q => HCart.plate(q, l.k), 1.3), 14, 42); ctx.restore(); ctx.globalAlpha = 1; if (!st.hits[l.k]) Lumen.lamp(l.x, l.y, 110, PCOL[l.k], 0.6); }
    // chickens, cows
    for (const q of st.chick) if (see(q.x, 300) && q.t < 1.6) { const u = q.t, X = q.x + u * (240 + q.i * 30), Y = Q.raw(q.x) + 4 - (u ? Math.abs(Math.sin(u * 5 + q.i)) * 50 + u * 60 : 0); ctx.save(); ctx.translate(X, Y); ctx.globalAlpha = clamp((1.6 - u) * 3, 0, 1); ctx.scale(1.1, 1.1); PPart.hen(ctx, t * (u ? 3 : 0.6) + q.i); ctx.restore(); }
    for (const q of st.cows) for (let i = 0; i < q.n; i++) { const k = q.go ? clamp(q.go - i * 0.16, 0, 9) : 0, X = q.x + i * 62 + k * 70 * (i % 2 ? 1 : 0.6), Y = Q.raw(q.x) + 8 + (k > 0 ? -Math.abs(Math.sin(k * 7)) * 7 : 0) + k * 26 * (i % 2 ? 1 : -0.4); if (!see(X, 100) || k > 3.4) continue; ctx.save(); ctx.translate(X, Y); ctx.globalAlpha = clamp((3.4 - k) * 2, 0, 1); ctx.scale(i % 2 ? 1.12 : -1.12, 1.12 + Math.sin(t * 2.4 + i) * 0.012); if (q.moo > 0) ctx.rotate(Math.sin(q.moo * 30) * 0.05); blitSprite(artSprite('weCow' + i % 3, 130, 100, 58, 90, a => West.cow(a, i % 3), 1.2), 0, 0); ctx.restore(); }
    const d = st.duke; if (d.on && !d.gone && !d.passed && d.x < Q.points + 60) this.train(st, t); this.handcar(st, t);
    for (const q of st.weeds) if (q.t && !q.off && see(q.x, 80)) { const dx = Math.abs(q.x - c.x), over = !c.air ? clamp((150 - dx) / 50, 0, 1) : 0, hop = Math.abs(Math.sin(q.t * 5 + q.i)), y = (Q.raw(q.x) - 18 - hop * 46) * (1 - over) + (c.y - HC.deck - 17 - Math.abs(Math.sin(q.t * 12)) * 7) * over; if (over < 0.5) { ctx.fillStyle = 'rgba(60,20,40,0.25)'; ctx.beginPath(); ctx.ellipse(q.x, Q.raw(q.x) + 3, 20 - hop * 6, 4, 0, 0, 6.3); ctx.fill(); } ctx.save(); ctx.translate(q.x, y); ctx.rotate(-q.t * 9); blitSprite(artSprite('hcWeed' + q.i % 2, 56, 56, 28, 28, a => { const R = Brush.rng(q.i % 2 + 4); for (let i = 0; i < 80; i++) { const u = R(0, 6.3), k = R(6, 24); a.strokeStyle = R.pick(['#a87c3c', '#c8a058', '#e8cc88', '#7a5630']); a.lineWidth = 1.6; a.beginPath(); a.arc(Math.cos(u) * (24 - k), Math.sin(u) * (24 - k), k, u - 1, u + R(0.6, 1.8)); a.stroke(); } }, 1.3), 0, 0); ctx.restore(); }
    // low beams, each on its two posts, over the rails
    for (const b of Q.beams) if (see(b.x, 60)) { const y = b.y - 78; ctx.strokeStyle = '#5a3a3c'; ctx.lineWidth = 4; for (const s of [-22, 22]) { ctx.beginPath(); ctx.moveTo(b.x + s, y - 4); ctx.lineTo(b.x + s, Q.roof(b.x) + 6); ctx.stroke(); } blitSprite(artSprite('hcBeam', 84, 48, 42, 20, HCart.beam, 1.2), b.x, y - 6); }
    if (d.on && !d.gone && d.passed) this.train(st, t);
    for (const f of st.fire) if (f.t > 0.45) KTart.fire(ctx, f.x, f.y, (f.t - 0.45) / 1.5, f.col, 120, Math.floor(f.s * 6));
  },
  train(st, t) {
    const Q = HCW(), d = st.duke, y = x => Q.duke(x), V = Cam.view(), night = this.dark(st) > 0.2; for (let i = 3; i >= 0; i--) { const X = d.x - 470 - i * 372 - 180; if (X > V.x - 260 && X < V.x + V.w + 260) { const a = Math.atan2(y(X + 130) - y(X - 130), 260); ctx.save(); ctx.translate(X, (y(X + 130) + y(X - 130)) / 2); ctx.rotate(a); blitSprite(artSprite('hcCar', 380, 160, 190, 158, HCart.car, 1.12), 0, 0); for (const w of [-130, -92, 92, 130]) { ctx.save(); ctx.translate(w, -17); ctx.rotate(d.roll / 17); ctx.scale(1.24, 1.24); blitSprite(artSprite('hcWheel', 32, 32, 16, 16, HCart.wheel, 1.4), 0, 0); ctx.restore(); } ctx.restore(); if (night) for (let k = -1; k < 2; k++) Lumen.lamp(X + k * 110, y(X) - 90, 110, '#ffc870', 0.6); } }
    const a = Math.atan2(y(d.x - 60) - y(d.x - 360), 300); if (d.x > V.x - 60 && d.x < V.x + V.w + 520) { West.engine(d.x, y(d.x - 60) + Math.sin(a) * 60, a, d.roll, t); const lx = d.x - 24, ly = y(d.x) - 144; Lumen.lamp(lx, ly, 330, '#fff0b8', 1); const g = ctx.createLinearGradient(lx, 0, lx + 460, 0); g.addColorStop(0, 'rgba(255,240,180,0.42)'); g.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(lx, ly - 8); ctx.lineTo(lx + 460, ly - 60 + a * 400); ctx.lineTo(lx + 460, ly + 130 + a * 400); ctx.lineTo(lx, ly + 8); ctx.closePath(); ctx.fill(); }
  },
  drawTop() {
    // stones and scrub close to the eye, rushing by
    const st = G.mst, Q = HCW(), V = Cam.view(), c = st.car; if (c.x > Q.SH(12700) && c.x < Q.SH(20600)) return; const P = 1.5, cx = V.x + V.w / 2, base = V.y + V.h + 14; for (let i = Math.floor((cx * P - V.w) / 560); i < (cx * P + V.w) / 560; i++) { const h = hash(i, 77), x = cx + (i * 560 + h % 300 - cx * P), k = h % 4; if (x < V.x - 160 || x > V.x + V.w + 160 || x > Q.SH(33400) - 200) continue; blitSprite(artSprite('hcNear' + k, 240, 150, 120, 140, a => { const R = Brush.rng(k + 3); a.filter = 'blur(1.6px)'; if (k < 2) { Brush.rock(a, 0, 10, 110 + k * 30, { col: '#6b2f34' }, k + 2); a.translate(40, 0); West.scrub(a, 46, R); } else if (k === 2) West.agave(a, 84, R); else { West.scrub(a, 60, R); a.translate(-50, 8); West.agave(a, 50, R); } a.filter = 'none'; }, 1), x, base); } void Q;
  },
  hud() {
    const st = G.mst, Q = HCW(), c = st.car; Lens.time(false); HUD.count(0, a => { a.save(); a.scale(0.62, 0.62); West.sack(a); a.restore(); }, st.got, Q.mail.length); if (st.fall) { const F = st.fall, k = F.set ? clamp(1 - (F.t - 0.75) / 0.4, 0, 1) : clamp((F.t - 0.35) / 0.4, 0, 1); Lens.iris(k, Cam.sx(c.x), clamp(Cam.sy(c.y - 40), 60, H - 60)); }
    if (st.phase !== 'ride' || G.mode !== 'play') return; const q = this.plan(st);
    if (q.fast && !c.air) { const k = clamp(c.v / q.fast, 0, 1), x = Cam.sx(c.x), y = Cam.sy(c.y) + 34; HUD.meter(x, y, 120, k, k >= 1 ? '#8fe06a' : '#ffb04a'); }
    for (const k of [0, 1]) { const w = st.who[k]; if (q.brake) HUD.prompt(k, 'down', q.why === 'bend' ? 'Slow down!' : 'Brake!'); else if (q.hop[k] && c.x > 13000 && c.x < 14600) HUD.prompt(k, 'jump', 'Hop!'); else if (q.duck[k] && c.x < Q.SH(14700)) HUD.prompt(k, 'down', 'Duck!'); else if (c.air && c.airT > 0.25 && q.lean && c.x < Q.SH(28000)) HUD.prompt(k, q.lean > 0 ? 'right' : 'left', 'Lean'); else if (st.levers.some(l => l.k === k && !st.hits[k] && l.x > this.heroX(k) && l.x - this.heroX(k) < 90 + c.v * 0.5)) HUD.prompt(k, 'jump', 'Hit the lever!'); else if (st.t < 14 && st.turn === k && st.h === (k ? -1 : 1) && w.hop <= 0) HUD.prompt(k, 'act', 'Push!'); else if (c.x < 3200 && st.mail.some(m => !m.got && m.hook && m.x > this.heroX(k) && m.x - this.heroX(k) < 70 + c.v * 0.42)) HUD.prompt(k, 'jump', 'Mail!'); else if (st.t > 14 && c.v < 60 && st.turn === k && st.arr > 1) HUD.prompt(k, 'act', 'Push!'); }
  },
});
