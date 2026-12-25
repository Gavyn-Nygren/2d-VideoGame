/* Pip & Bo - Level 36-1 Car Chase, Take One (World 36 Movie Studio, team, mode 'takeone', ownStep).
   Every car chase there ever was, in one shot. Two magpies have the Golden Reel in the back of a laundry van; Pip and Bo each
   drive a stunt car after it. It starts in a studio, on a rolling road in front of a rolling painted street, until the director
   shouts "Faster!" and both cars leave through the wall of the studio. Then: the hill town, the tunnel, the harbour and its
   opening bridge, a department store with six kinds of breakable things, the roofs by night, a helicopter with a magnet, and
   out through the screen of the cinema where the film is being shown.
   DRIVING: ◀ ▶ slower and faster, ▲ ▼ over the road, action = the car hops (springs, by the special effects people); keep it
   down and it goes on two wheels, thin enough for a narrow gap.
   Fakes (a PROP tag, cardboard, paper, china, teddies) are there to be driven through: each gives stars. What is real has red
   and white stripes: a crash. The van is the health bar: every crash lets it get further ahead (st.far 0..1, at 1 it is gone:
   "Cut!"), clean driving wins it back. Twice in the streets and once on the roofs it falls back between them (SQ): one car on
   each side, both steer into it, and a piece of the van comes off.
   A car that misses a roof comes back on a parachute; both at once is a cut as well.
   Places: x runs along the road, z 0..1 across it (0 = far), y is height (small = high). On the picture z moves a thing down
   (FILM.DZ) and to the right (FILM.SK). CH.road(x) is the road, CH.O what stands on it, CH.GAPS, CH.RAMPS, CH.SQ, CH.CPS.
   Paintings: chase-art.js (cars, what is smashed), chase-places.js, chase-rooms.js, chase-props.js (FILM). Computer partner: js/cpu/levels/world36/car-chase-take-one.js, which reads plan(st, id). */
'use strict';

const CH = (() => {
  // the road as a line: from corner to corner, the corners a little rounded
  const K = [
    [0, 1500], [8000, 1500], [8560, 1330], [9200, 1630], [10000, 1630], [10560, 1450], [11200, 1760], [12000, 1760], [12560, 1580], [13200, 1900], [14100, 1900], [14600, 1740], [15050, 1930], [15500, 1780], [16150, 2100], [17100, 2100], [17660, 1920], [18300, 2230], [19200, 2230], [22300, 2280], [22500, 2280], [23060, 2110], [23800, 2400],
    [39300, 2400], [40080, 2190], [40540, 2210], [41300, 2400], [46200, 2400], [47100, 2060], [50600, 2060], [51500, 1720], [54700, 1720],
  ];
  const ROOFS = [[54700, 57200, 1800], [57500, 59900, 1880], [60240, 62700, 1840], [63000, 65000, 1900], [65480, 69000, 1860], [69340, 71200, 1920], [71560, 73500, 1880]];
  const line = x => { if (x <= 0) return K[0][1]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) { const [a, b] = K[i - 1], [p, q] = K[i]; return b + (q - b) * (x - a) / (p - a); } return K[K.length - 1][1]; };
  const road = x => { if (x > 54700) { for (let i = 0; i < ROOFS.length; i++) { const [, b, y] = ROOFS[i]; if (x <= b || i === ROOFS.length - 1) return y; const n = ROOFS[i + 1]; if (x < n[0]) return y + (n[2] - y) * (x - b) / (n[0] - b); } } return (line(x - 34) + line(x) + line(x + 34)) / 3; };
  const GAPS = [[40080, 40540]]; for (let i = 1; i < ROOFS.length; i++) GAPS.push([ROOFS[i - 1][1], ROOFS[i][0]]);
  // [where it starts, where it is at the top, where it ends, how high, z from, z to, what it is]
  const RAMPS = [[27600, 27980, 28900, 150, 0.24, 0.76, 'trans'], [64560, 65000, 65000, 90, -0.1, 1.1, 'ramp'], [72640, 73500, 73500, 260, -0.1, 1.1, 'ramp']];
  // w = half of how much of the road it takes, l = length, h = height; f = stars when it is a fake, r = real
  const T = {
    cow: { f: 1, w: 0.12, l: 90, h: 120 }, cop: { f: 1, w: 0.1, l: 50, h: 140 }, boxes: { f: 1, w: 0.14, l: 100, h: 110 }, stall: { f: 2, w: 0.18, l: 150, h: 150 }, coop: { f: 1, w: 0.13, l: 110, h: 90 }, pumpkins: { f: 1, w: 0.13, l: 110, h: 60 }, glass: { f: 2, w: 0.3, l: 20, h: 170 }, wall: { f: 2, w: 0.6, l: 20, h: 999 },
    china0: { f: 2, w: 0.12, l: 80, h: 110 }, china1: { f: 2, w: 0.12, l: 80, h: 140 }, hats: { f: 1, w: 0.12, l: 70, h: 140 }, teddy: { f: 1, w: 0.14, l: 100, h: 120 }, gnomes: { f: 1, w: 0.14, l: 110, h: 80 }, scent: { f: 1, w: 0.14, l: 100, h: 110 }, dummy: { f: 1, w: 0.09, l: 50, h: 140 }, wash: { f: 1, w: 0.6, l: 20, h: 230 }, pigeons: { f: 1, w: 0.18, l: 120, h: 60 }, wtank: { f: 2, w: 0.14, l: 100, h: 200 },
    bed: { w: 0.17, l: 170, h: 40 }, oil: { r: 1, w: 0.12, l: 110, h: 5 }, post: { r: 1, w: 0.05, l: 20, h: 68 }, posts: { r: 1, w: 0.6, l: 20, h: 68 }, works: { r: 1, w: 0.17, l: 130, h: 60 }, barrel: { r: 1, w: 0.09, l: 56, h: 66 }, mixer: { r: 1, w: 0.2, l: 330, h: 200 }, cable: { r: 1, w: 0.17, l: 300, h: 230 }, cont: { r: 1, w: 0.16, l: 260, h: 130 }, hook: { r: 1, w: 0.12, l: 150, h: 190 }, pillar: { r: 1, w: 0.07, l: 60, h: 400 }, chims: { r: 1, w: 0.1, l: 100, h: 74 }, hut: { r: 1, w: 0.17, l: 190, h: 170 }, gate: { r: 1, w: 0.6, l: 230, h: 200 },
  };
  const O = [], put = (x, ...L) => L.forEach(([t, z, o]) => O.push(Object.assign({ x, t, z: z === undefined ? 0.5 : z }, T[t], o)));
  // the studio: cardboard on strings
  put(1500, ['cow', 0.26], ['cow', 0.76]); put(2150, ['boxes', 0.5]); put(2700, ['cop', 0.2], ['cop', 0.8]); put(3250, ['post', 0.24], ['boxes', 0.74]); put(3800, ['boxes', 0.26], ['post', 0.76]); put(4450, ['posts']); put(5000, ['stall', 0.24], ['cow', 0.8]); put(5560, ['wall', 0.5, { n: 0 }]); put(7150, ['wall', 0.5, { n: 9 }]);
  // the hill town
  put(7650, ['stall', 0.2], ['stall', 0.8]); put(9380, ['coop', 0.26], ['boxes', 0.76]); put(9860, ['cable', 0.5]); put(11330, ['glass', 0.5]); put(11780, ['works', 0.2], ['works', 0.8]); put(13330, ['wall', 0.5, { n: 1 }]); put(13800, ['mixer', 0.2], ['stall', 0.76]); put(16780, ['gate', 0.5, { g: [0.28, 0.72], n: 'truck' }]); put(17180, ['pumpkins', 0.26], ['boxes', 0.74]); put(18480, ['coop', 0.2], ['cow', 0.86]); put(18620, ['cable', 0.52]); put(19080, ['posts']);
  put(20100, ['boxes', 0.06], ['boxes', 0.94]); put(21000, ['pumpkins', 0.06], ['cow', 0.94]); put(22420, ['stall', 0.24], ['stall', 0.76]);
  // the harbour
  put(25500, ['boxes', 0.26], ['boxes', 0.76]); put(25960, ['cont', 0.1], ['oil', 0.6, { th: 1 }]); put(26420, ['cont', 0.9], ['oil', 0.34, { th: 1 }]); put(27020, ['wall', 0.5, { n: 2 }]); put(27700, ['cont', 0.02], ['cont', 0.98]); put(29420, ['boxes', 0.3], ['stall', 0.76]); put(29900, ['hook', 0.5, { ph: 0 }]); put(30400, ['posts']); put(30860, ['hook', 0.5, { ph: 2.4 }]); put(31340, ['stall', 0.24], ['coop', 0.74]); put(31900, ['barrel', 0.26, { th: 1 }]); put(32160, ['barrel', 0.72, { th: 1 }]); put(32420, ['barrel', 0.46, { th: 1 }]); put(33040, ['gate', 0.5, { g: [0.3, 0.7], n: 'cont' }]); put(33560, ['boxes', 0.2], ['oil', 0.5, { th: 1 }], ['boxes', 0.8]); put(34060, ['cont', 0.5]); put(34600, ['coop', 0.24], ['pumpkins', 0.76]);
  put(36000, ['boxes', 0.06], ['stall', 0.95]); put(36900, ['coop', 0.05], ['boxes', 0.95]); put(38540, ['boxes', 0.5]); put(38900, ['wall', 0.5, { n: 3 }]); put(41480, ['pumpkins', 0.28], ['boxes', 0.74]); put(42300, ['wall', 0.5, { n: 8 }]);
  // the store
  put(42760, ['china0', 0.22], ['china1', 0.72]); put(43160, ['china1', 0.46], ['china0', 0.9]); put(43600, ['pillar', 0.5]); put(43960, ['teddy', 0.24], ['teddy', 0.76]); put(44400, ['dummy', 0.5]); put(44800, ['pillar', 0.3]); put(45180, ['hats', 0.2], ['hats', 0.5], ['hats', 0.8]); put(45700, ['posts', 0.5, { rope: 1 }]); put(46600, ['dummy', 0.3], ['dummy', 0.7]);
  put(47360, ['gnomes', 0.24], ['gnomes', 0.76]); put(47860, ['pillar', 0.5]); put(48200, ['scent', 0.26], ['scent', 0.72]); put(48760, ['gate', 0.5, { g: [0.28, 0.72], n: 'shelf' }]); put(49260, ['pumpkins', 0.2], ['scent', 0.5], ['gnomes', 0.82]); put(49760, ['pillar', 0.7]); put(50160, ['posts', 0.5, { rope: 1 }]);
  put(51760, ['bed', 0.26], ['bed', 0.74]); put(52700, ['china1', 0.24], ['china1', 0.76]); put(53160, ['pillar', 0.5]); put(53520, ['dummy', 0.2], ['teddy', 0.52], ['dummy', 0.84]); put(54100, ['hats', 0.3], ['china0', 0.72]); put(54690, ['wall', 0.5, { n: 8 }]);
  // the roofs
  put(55400, ['chims', 0.26]); put(55760, ['wash']); put(56140, ['pigeons', 0.34], ['chims', 0.78]); put(56560, ['wtank', 0.3]); put(58060, ['hut', 0.14], ['pigeons', 0.7]); put(58520, ['wtank', 0.76]); put(58980, ['oil', 0.34, { th: 1 }], ['chims', 0.8]); put(59380, ['wash']);
  put(60760, ['chims', 0.5]); put(61140, ['pigeons', 0.24], ['wtank', 0.8]); put(61640, ['gate', 0.5, { g: [0.28, 0.72], n: 'chim' }]); put(62200, ['wash']); put(63480, ['hut', 0.86], ['wtank', 0.3]); put(63940, ['chims', 0.3], ['pigeons', 0.74]);
  put(69800, ['wash']); put(70180, ['chims', 0.26], ['wtank', 0.76]); put(70620, ['pigeons', 0.5]); put(72060, ['wash']); put(72360, ['pigeons', 0.3], ['pigeons', 0.72]);
  O.sort((a, b) => a.x - b.x);
  return {
    K, ROOFS, road, line, GAPS, RAMPS, O, T, g: 2000, hop: 720, START: 700, BURST: 5950, WALL: 7150, TUN: [23620, 25260], SHOP: [42300, 54700], LEAP: 73500, SHOW: 77000,
    SQ: [[19350, 22000], [35100, 38100], [65900, 68500]], CPS: [700, 7300, 12100, 17000, 24200, 29000, 34300, 41500, 47150, 51550, 55000, 60300, 65600, 69400], MAG: 68700,
    v: x => (x < 5950 ? 520 : x < 23700 ? 600 : x < 42300 ? 640 : x < 54700 ? 560 : 660),
    part: x => (x < 7150 ? 0 : x < 24400 ? 1 : x < 42300 ? 2 : x < 54700 ? 3 : 4),
    // how high a ramp makes the road at x, z
    up(x, z) { for (const [a, b, c, h, p, q] of RAMPS) if (x > a && x <= c && z > p && z < q) return x < b ? h * (x - a) / (b - a) : h; return 0; },
    gap: x => GAPS.find(q => x > q[0] && x < q[1]),
    at: (x, z, y) => [x + (z - 0.5) * 80, y + z * 150],
  };
})();

defineOutfit('w36chase', {
  pip: [['scarf', { col: '#fff2d0' }], ['vest', { col: '#8a5a34', trim: '#ffd447' }], ['pilotcap', { col: '#a8683a', lens: '#ffe9a0' }]],
  bo: [['overalls', { col: '#3f8f6a' }], ['cap', { col: '#fffaf0', brim: '#3f8f6a' }], ['goggles', { up: true, frame: '#2b2840', lens: '#ffe27a', strap: '#2b2840' }]],
});

Object.assign(Sfx.extra, {
  chEngine(k = 1) { this.tone(74 * k, 0.3, 'sawtooth', 0.017, 82 * k); this.noise(0.24, { f: 300, to: 420, vol: 0.02 }); },
  chHop() { this.tone(190, 0.18, 'triangle', 0.08, 520); this.noise(0.12, { f: 500, to: 1800, vol: 0.07 }); this.tone(90, 0.1, 'square', 0.03, 140); },
  chLand(k = 1) { this.noise(0.14, { f: 500, to: 130, vol: 0.13 * k }); this.tone(88, 0.12, 'sine', 0.1 * k, 56); this.tone(420, 0.06, 'square', 0.015 * k, 300, 0.03); },
  chTilt() { this.noise(0.3, { f: 2100, to: 2900, vol: 0.07 }); this.tone(620, 0.25, 'sawtooth', 0.012, 760); },
  chSkid() { this.noise(0.5, { f: 2400, to: 1500, vol: 0.12 }); this.tone(900, 0.4, 'sawtooth', 0.02, 560); },
  chCrash() { this.noise(0.4, { f: 1700, to: 160, vol: 0.32 }); this.tone(130, 0.3, 'square', 0.08, 60); for (let i = 0; i < 5; i++) this.tone(500 + Math.random() * 900, 0.08, 'square', 0.025, 300, 0.05 + i * 0.06); this.tone(1400, 0.5, 'sine', 0.02, 1300, 0.12); },
  chCard() { this.noise(0.18, { f: 1200, to: 300, vol: 0.24 }); this.tone(150, 0.1, 'triangle', 0.09, 80); this.noise(0.2, { f: 3000, to: 1200, vol: 0.06 }, 0.05); },
  chRip() { for (let i = 0; i < 5; i++) this.noise(0.09, { f: 2600 + i * 500, to: 900, vol: 0.17 }, i * 0.03); this.tone(110, 0.2, 'sine', 0.13, 60); },
  chChina() { this.noise(0.34, { f: 5200, to: 1700, vol: 0.18 }); for (let i = 0; i < 12; i++) this.tone(1200 + Math.random() * 2200, 0.08 + Math.random() * 0.1, 'triangle', 0.035, null, i * 0.035); },
  chFruit() { this.noise(0.24, { f: 800, to: 200, vol: 0.24 }); for (let i = 0; i < 6; i++) this.tone(200 + i * 34, 0.07, 'sine', 0.05, 110, i * 0.045); },
  chMoo() { this.tone(170, 0.6, 'sawtooth', 0.05, 120); this.tone(255, 0.6, 'triangle', 0.04, 180); },
  chCluck() { for (let i = 0; i < 6; i++) this.tone(700 + Math.random() * 500, 0.07, 'square', 0.03, 1200, i * 0.07); this.noise(0.4, { f: 2600, to: 4200, vol: 0.05 }); },
  chSqueak() { this.tone(900, 0.13, 'sine', 0.08, 1500); this.tone(1300, 0.12, 'sine', 0.06, 800, 0.12); },
  chCoo() { for (let i = 0; i < 9; i++) this.noise(0.05, { f: 900, to: 2600, vol: 0.09 }, i * 0.05); this.tone(420, 0.2, 'sine', 0.04, 500, 0.05); },
  chScrape() { this.noise(0.16, { f: 3200, to: 2400, vol: 0.08 }); this.tone(1100, 0.1, 'sawtooth', 0.014, 900); },
  chCrunch() { this.noise(0.6, { f: 1500, to: 90, vol: 0.4 }); this.tone(92, 0.5, 'square', 0.11, 40); for (let i = 0; i < 8; i++) this.tone(300 + Math.random() * 1300, 0.12, 'square', 0.026, 200, i * 0.05); this.tone(1760, 0.6, 'triangle', 0.05, 1740, 0.08); },
  chCaw() { this.tone(760, 0.12, 'sawtooth', 0.05, 520); this.tone(700, 0.18, 'sawtooth', 0.05, 420, 0.15); this.noise(0.24, { f: 2400, to: 1200, vol: 0.05 }); },
  chHorn() { for (const f of [392, 494]) { this.tone(f, 0.13, 'square', 0.03); this.tone(f, 0.24, 'square', 0.03, null, 0.18); } },
  chHeli() { for (let i = 0; i < 4; i++) this.noise(0.05, { f: 260, to: 120, vol: 0.14 }, i * 0.075); },
  chClank() { this.tone(240, 0.5, 'triangle', 0.14, 220); this.tone(620, 0.4, 'square', 0.03, 600); this.noise(0.1, { f: 2200, to: 500, vol: 0.2 }); },
});

/* ---------- the rules ---------- */
MODES.takeone = {
  slate: 'CAR CHASE',
  medals: { bronze: 'Win back the Golden Reel', goals: [{ key: 'stars', gold: 260, silver: 180, more: true, word: 'star' }, { key: 'crashes', gold: 6, silver: 14, word: 'crash', plural: 'crashes' }] },
  medalValues() { const s = G.mst; return { stars: s.got, crashes: s.crashes }; },
  stats() { const s = G.mst; return [['Stars', s.got + ' of ' + s.all], ['Van squeezed', s.sqs + ' of 3'], ['Crashes', '' + s.crashes], ['Takes', '' + (G.falls + 1)]]; },

  setup(st) {
    FILM.scenes(); FILM.chaseScenes(); const car = (id, z) => ({ id, x: CH.START, z, y: CH.road(CH.START), vy: 0, vz: 0, rel: 0, on: true, buf: 0, tilt: 0, held: false, stun: 0, spin: 0, safe: 0, out: 0, chute: 0, land: 0, slope: 0, wh: 0, pals: [], leap: 0, push: 0, smash: 0, in: { x: 0, z: 0, act: false } });
    Object.assign(st, {
      t: 0, X: CH.START, v: 0, flow: 'drive', part: -1, look: '', got: 0, crashes: 0, sqs: 0, streak: 0, stT: 0, far: 0.1, told: {}, cp: 0, tries: 0, cut: 0, veil: 0, veilCol: '#120e18', slowT: 0, cam: null, P: [car(0, 0.27), car(1, 0.73)],
      ob: CH.O.map((o, i) => Object.assign({}, o, { i, x0: o.x, hit: 0, by: [0, 0], k: 0, holes: [], down: this.late(o) ? 0 : 1 })), so: this.strew(), bits: [], van: { x: CH.START + 560, z: 0.5, y: 0, k: 0, tz: 0.5, thr: 0, lead: 560, up: 0, hop: 0 }, sq: null, sqDone: [0, 0, 0], mag: 0, act: 0, burst: 0, end: 0, fl: [], eng: 0,
    });
    st.all = st.so.length + st.ob.reduce((a, o) => a + (o.f || 0) * (o.t === 'wall' ? 2 : 1), 0) + 30; this.seat(st);
  },
  late: o => (o.t === 'wall' && o.n < 8 || o.t === 'gate' || o.t === 'glass'),   // what comes into the road only when the van is past it
  // stars where a jump goes: over the tops of the hills, along the ramps, over the gaps
  strew() {
    if (!this._so) {
      const S = [], arc = (x, z, n, dx, h, up = 0) => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.5; S.push({ x: x + i * dx, z, h: up + h * 4 * u * (1 - u) + 40 }); } };
      for (const x of [8560, 10560, 12560, 17660, 23060]) for (const z of [0.27, 0.73]) arc(x + 30, z, 5, 74, 96, 34); for (const z of [0.27, 0.73]) { arc(14620, z, 4, 70, 70, 20); arc(15520, z, 5, 74, 100, 34); arc(27700, z === 0.27 ? 0.4 : 0.6, 5, 90, 0, 0); arc(28060, z === 0.27 ? 0.4 : 0.6, 6, 130, 0, 0); arc(28950, z === 0.27 ? 0.4 : 0.6, 4, 80, 30, 70); arc(40080, z, 6, 88, 120, 60); arc(51880, z, 5, 80, 150, 90); arc(65040, z, 6, 80, 120, 90); arc(46300, z, 7, 110, 0, 0); arc(50700, z, 7, 110, 0, 0); arc(72700, z, 7, 110, 0, 0); }
      for (const [a, b] of CH.GAPS.slice(1)) if (a !== 65000) for (const z of [0.27, 0.73]) arc(a - 10, z, 4, (b - a + 20) / 3, 60, 70);
      for (const q of S) { q.up = q.x < 73500 ? CH.up(q.x, q.z) : 0; } this._so = S;
    }
    return this._so.map(q => Object.assign({ got: 0 }, q));
  },

  seat(st) { for (const h of st.P) { const p = G.players[h.id], [X, Y] = CH.at(h.x, h.z, h.y); Object.assign(p, { x: X - PW / 2, y: Y - PH - 40, vx: st.v, vy: h.vy, grounded: true, alive: true, hide: true, stun: 0, face: 1 }); } st.hideMarks = true; },
  say(st, k, secs = 9e9) { if (st.told[k] > G.time) return false; st.told[k] = G.time + secs; return true; },
  // a word that pops up: wholly in the picture, and it stays in it instead of flying off behind them
  cry(text, x, y, col, size) { FILM.pop(text, x, y, col, size, this.tips(G.mst)); },
  tips(st) { return st.flow === 'drive' ? st.P.map(h => { const [X, Y] = CH.at(h.x, h.z, h.y); return [X, Y - 150]; }) : []; },
  slow(st, k, secs) { st.slowT = secs * k; G.slow = reduceMotion ? 1 : k; },
  bits(st, list, x, y, vx = 0, vy = -300, w = 50) { for (const [k, n] of list) for (let i = 0; i < n; i++) st.bits.push({ k, x: x + (Math.random() - 0.5) * w * 2, y: y - Math.random() * w, vx: vx + (Math.random() - 0.3) * 460, vy: vy * (0.5 + Math.random() * 0.9), r: Math.random() * 6.3, vr: (Math.random() - 0.5) * 12, s: 0.75 + Math.random() * 0.5, t: 0, i: (Math.random() * 99) | 0, end: 1.5 + Math.random() * 0.5, fl: y + 90 }); if (st.bits.length > 110) st.bits.splice(0, st.bits.length - 110); },
  ground(x, z) { return CH.gap(x) ? 1e5 : CH.road(x) - CH.up(x, z); },
  input(st, h) { const i = G.players[h.id].input, live = !st.cut && h.stun <= 0 && !h.out; return { x: live ? (i.right ? 1 : 0) - (i.left ? 1 : 0) : 0, z: live ? (i.down ? 1 : 0) - (i.up || i.jump ? 1 : 0) : 0 /* (on a keyboard the up key is the jump key, input.up is only a controller's stick) */, act: live && i.act }; },

  /* ---------- the cars ---------- */
  car(st, h, dt) {
    const p = G.players[h.id]; h.in = this.input(st, h); if (p.pendingAct && !st.cut && h.stun <= 0 && !h.out) h.buf = 0.14; p.pendingAct = false; h.buf = Math.max(0, h.buf - dt); h.safe = Math.max(0, h.safe - dt); h.stun = Math.max(0, h.stun - dt); h.spin = Math.max(0, h.spin - dt * 1.5); h.land = Math.max(0, h.land - dt * 4.5); h.smash = Math.max(0, h.smash - dt * 3); h.wh += (st.v + h.rel) * dt / 19;
    if (h.out) return this.comeback(st, h, dt);
    const was = h.x, want = h.stun > 0 ? -330 : h.in.x ? h.in.x * 210 : clamp((st.X + (h.z < st.P[1 - h.id].z ? 52 : -72) - h.x) * 0.6, -70, 70); h.rel += (want - h.rel) * Math.min(1, dt * (h.stun > 0 ? 7 : 5)); h.x += (st.v + h.rel) * dt; if (h.x < st.X - 390) { h.x = st.X - 390; h.rel = Math.max(0, h.rel); } if (h.x > st.X + 300) { h.x = st.X + 300; h.rel = Math.min(0, h.rel); }
    h.vz += (h.in.z * (h.tilt > 0.5 ? 0.8 : 1.35) - h.vz) * Math.min(1, dt * (h.on ? 11 : 5)); const z0 = h.z; h.z = clamp(h.z + h.vz * dt, 0.07, 0.93);
    // the ground: it follows the road until the road falls away faster than it does
    const g = this.ground(h.x, h.z), g0 = this.ground(was, z0);
    if (g < h.y - 30 && CH.up(h.x, h.z) > 0 && h.y < CH.road(h.x) + 4 && !CH.gap(was)) { h.z = z0; if (this.ground(h.x, h.z) < h.y - 30) { h.y = this.ground(h.x, h.z); } }
    const G1 = this.ground(h.x, h.z);
    // close to a narrow gate the button tips the car at once, without the hop
    const gate = st.ob.some(o => o.t === 'gate' && !o.by[h.id] && o.x0 - h.x > -190 && o.x0 - h.x < 560); if (gate) h.buf = 0;
    if (h.on) {
      if (h.buf > 0) { h.buf = 0; h.on = false; h.vy = Math.min(h.vy, 40) * 0.5 - CH.hop; h.tilt = 0; Sfx.play('chHop'); FX.dust(...CH.at(h.x - 50, h.z, h.y), -1, 5, 'rgba(255,244,220,0.8)'); }
      else { const by = h.y + h.vy * dt + CH.g * dt * dt; if (G1 > by + 0.6) { h.on = false; h.vy += CH.g * dt; h.late = CH.gap(h.x) ? 0.09 + Math.min(4, st.tries) * 0.05 : 0; } else { h.vy = g0 < 9e4 ? clamp((G1 - h.y) / dt, -420, 420) : h.vy; h.y = G1; } }
    }
    // a moment too late over the edge of a roof still counts, and more so after every retake: two late people came no further here
    if (!h.on && h.late > 0) { h.late -= dt; if (h.buf > 0) { h.buf = h.late = 0; h.vy = -CH.hop * 1.06; Sfx.play('chHop'); } }
    if (!h.on) {
      h.vy += CH.g * dt; h.y += h.vy * dt; if (!gate) h.tilt = Math.max(0, h.tilt - dt * 7);
      if (h.y >= G1 && (h.y - G1 < 46 || h.vy * dt + 46 > h.y - G1)) { const v = h.vy; h.y = G1; h.on = true; h.vy = 0; h.land = clamp(v / 700, 0.25, 1); Sfx.play('chLand', h.land); const [X, Y] = CH.at(h.x, h.z, h.y); FX.dust(X, Y, 1, 4 + (v / 160 | 0), 'rgba(255,240,214,0.8)'); if (v > 640) { FX.sparks(X - 40, Y - 6, 7, '#ffd890', Math.PI, 0.5, 320); Cam.kick(0, 5); } }
      else if (h.y > CH.road(h.x) + 330) this.lost(st, h);
      else if (h.y > CH.road(h.x) + 50 && !CH.gap(h.x)) { h.rel = -st.v * 0.7; h.safe = 1; }
    }
    // on two wheels
    const up = (h.on || gate) && h.in.act && h.stun <= 0; if (up && h.tilt < 0.05) Sfx.play('chTilt'); if (h.on || gate) h.tilt = clamp(h.tilt + (up ? 7 : -6) * dt, 0, 1); if (h.tilt > 0.6 && Math.random() < dt * 22) FX.sparks(...CH.at(h.x - 60, h.z - 0.1, h.y - 3), 1, '#ffe0a0', Math.PI, 0.4, 260);
    h.slope += ((h.on ? Math.atan2(CH.road(h.x + 60) - CH.up(Math.min(h.x + 60, CH.LEAP), h.z) - CH.road(h.x - 60) + CH.up(h.x - 60, h.z), 120) : clamp(h.vy / 1500, -0.42, 0.42)) - h.slope) * Math.min(1, dt * (h.on ? 14 : 6)); if (Math.abs(h.slope) > 0.6) h.slope = Math.sign(h.slope) * 0.6;
    if (h.on && h.stun <= 0 && Math.random() < dt * 9) FX.smoke(...CH.at(h.x - 112, h.z, h.y - 16), 1, 'rgba(255,255,255,0.35)', 7);
  },
  // it missed the roof: it comes back on a parachute, a little later
  lost(st, h) { if (h.out) return; h.out = 0.01; h.chute = 0; h.on = false; st.crashes++; st.streak = 0; st.far += 0.16; Sfx.play('sfCloth'); this.cry('Whoops!', ...CH.at(h.x, h.z, CH.road(st.X) - 60), '#ffffff', 28); if (st.P[1 - h.id].out) this.cutTake(st, 'Cut! Both of you?'); },
  comeback(st, h, dt) {
    h.out += dt; h.tilt = 0; h.slope = 0; if (h.out < 1.15) { h.y += 700 * dt; h.x = Math.min(h.x + st.v * dt * 0.4, st.X); return; } const gx = [0, 150, 300].some(q => CH.gap(st.X + q)); if (!h.chute) { if (gx) return; h.chute = 1; h.x = st.X - 40; h.z = h.id ? 0.73 : 0.27; h.y = CH.road(h.x) - 520; h.rel = 0; }
    h.x += st.v * dt; h.y += 440 * dt; const r = CH.road(h.x); if (h.y < r - 110 || !CH.gap(h.x) && ![60, 160, 260].some(q => CH.gap(h.x + q))) { if (h.y >= r - 4) { h.y = r; h.out = 0; h.chute = 0; h.on = true; h.vy = 0; h.land = 0.8; h.safe = 1; Sfx.play('chLand'); } } else h.y = Math.min(h.y, r - 110);
  },
  crash(st, h, o, word) {
    if (h.safe > 0) return false; const [X, Y] = CH.at(h.x + 60, h.z, h.y - 40); st.crashes++; st.streak = 0; st.far += st.tries > 1 ? 0.1 : 0.15; h.stun = 0.62; h.spin = 1; h.safe = 1.35; h.tilt = 0; Sfx.play('chCrash'); Sfx.play('chSkid'); FX.hit(X, Y, { k: 1, col: '#ffe08a' }); this.cry(word || ['That one’s real!', 'Bonk!', 'Clang!', 'Ouch!'][st.crashes % 4], X, Y - 70, '#ffffff', 26); this.bits(st, [['bolt', 5], ['cap', 1]], X, Y, st.v * 0.5); Cam.kick(-10, 6); fxShake(0.2); hitStop(0.05); return true;
  },
  tick(st, X, Y) { st.streak = st.t - st.stT < 2.4 ? st.streak + 1 : 1; st.stT = st.t; Sfx.play('sfClear', (st.streak - 1) % 8); if (st.streak % 6 === 0) this.cry(['What a mess!', 'Beautiful!', 'Keep rolling!', 'Insurance!'][(st.streak / 6 | 0) % 4], X, Y - 130, '#ffe27a', 28); },
  smash(st, h, o) {
    const [X, Y] = CH.at(o.x, o.t === 'wall' || o.t === 'wash' || o.t === 'glass' ? h.z : o.z, h.y), t = o.t, vx = st.v * 0.75, S = this.bits.bind(this, st); st.got += o.f; h.smash = 1; for (let i = 0; i < o.f + 1; i++) st.bits.push({ k: 'star', x: X, y: Y - 60, vx: vx + (i - o.f / 2) * 160, vy: -460 - i * 60, r: 0, vr: 3, s: 1, t: 0, i, end: 0.8, fl: 1e6 }); this.tick(st, X, Y); st.far = Math.max(0, st.far - 0.008); hitStop(0.025); Cam.kick(5, 3);
    if (t === 'wall') { o.holes.push(h.z); if (o.n === 8) { Sfx.play('sfSmash'); FX.shards(X, Y - 60, 26, ['#e8fbff', '#bfeaf6', '#ffffff'], 520); S([['glass', 12]], X, Y - 40, vx); if (this.say(st, 'g8' + o.i, 3)) { this.cry('CRASH!', X + 80, Y - 190, '#ffffff', 44); this.slow(st, 0.34, 0.4); Cam.punch(0.06); } } else { Sfx.play('chRip'); S([['paper', 12], ['plank', 3]], X, Y - 40, vx); if (o.n === 9) { Sfx.play('sfCrash'); fxShake(0.6); this.slow(st, 0.34, 0.5); Cam.punch(0.08); if (this.say(st, 'n9')) this.cry('KA-BLAM!', X + 90, Y - 210, '#ffe27a', 54); S([['brick', 12]], X, Y - 40, vx); } } return; }
    if (t === 'glass') { o.hit = 0.01; Sfx.play('sfSmash'); FX.shards(X, Y - 60, 24, ['#e8fbff', '#bfeaf6', '#ffffff'], 500); S([['glass', 12]], X, Y - 40, vx); this.cry('Sorry!', X, Y - 150, '#ffffff', 28); this.slow(st, 0.34, 0.36); return; }
    o.hit = 0.01; FX.smoke(X, Y - 20, 5, 'rgba(206,190,166,0.45)', 11);
    const D = { cow: ['chMoo', [['card', 7]], 'Moo?'], cop: ['chCard', [['card', 7]], 'Stop! In the name of...'], boxes: ['chCard', [['box', 6], ['card', 4]], ''], stall: ['chFruit', [['orange', 14], ['plank', 5], ['cloth', 2]], 'My melons!'], coop: ['chCluck', [['chick', 4], ['quill', 12], ['plank', 3]], 'Bawk!'], pumpkins: ['chFruit', [['pump', 4], ['orange', 5]], ''], china0: ['chChina', [['plate', 14]], ''], china1: ['chChina', [['plate', 16]], 'Oops.'], hats: ['chCard', [['hat', 7]], ''], teddy: ['chSqueak', [['bear', 4]], 'Squeak!'], gnomes: ['chChina', [['gnome', 3], ['brick', 4]], ''], scent: ['chChina', [['bottle', 9]], 'Lovely smell!'], dummy: ['chCard', [['hat', 1], ['card', 3], ['arm', 3]], 'Pardon me!'], wash: ['sfCloth', [['cloth', 7]], ''], pigeons: ['chCoo', [['quill', 8]], ''], wtank: ['sfSplash', [['plank', 9]], 'SPLASH!'] }[t];
    if (D) { Sfx.play(D[0]); if (t !== 'cow') Sfx.play('chCard'); S(D[1], X, Y - 40, vx); if (D[2] && this.say(st, 'w' + t, 9)) this.cry(D[2], X + 40, Y - 150, '#ffffff', 26); } if (t === 'wtank') for (const q of [-30, 30]) FILM.splash(X + q, Y - 60, 1.6, '#e4f2ea', true); if (t === 'scent') for (const q of ['rgba(214,150,150,0.34)', 'rgba(150,186,190,0.34)', 'rgba(226,196,140,0.34)']) FX.smoke(X, Y - 50, 5, q, 17); if (t === 'pigeons') for (let i = 0; i < 7; i++) st.bits.push({ k: 'pigeon', x: X + (i - 3) * 30, y: Y - 10, vx: vx * 0.8 + (i - 3) * 70, vy: -330 - (i * 53) % 160, r: 0, vr: 0, s: 1, t: 0, i, end: 1.7, fl: 1e6, g: 0 });
    const pal = { teddy: 'bear', gnomes: 'gnome', coop: 'chick', hats: 'hat' }[t]; if (pal && h.pals.length < 3 && !h.pals.includes(pal)) h.pals.push(pal);
  },
  hits(st, h, dt) {
    if (h.out) return; const hw = h.tilt > 0.5 ? 0.045 : 0.115, hgt = CH.road(h.x) - h.y;
    for (const o of st.ob) {
      const d = o.x - h.x; if (d > 700) { if (o.x0 - h.x > 1500) break; continue; } if (d < -500 || o.hit || o.by[h.id] || o.down < 0.9 || d > o.l / 2 + 84 || d < -o.l / 2 - (o.r ? 26 : 84)) continue; if (hgt > o.h || h.y > CH.road(h.x) + 20) continue;
      if (o.t === 'gate') { const m = Math.min(...o.g.map(g => Math.abs(h.z - g))); if (m + hw < 0.115) continue; if (hgt > 150) continue; if (m < 0.17) { h.z += (o.g.reduce((a, g) => (Math.abs(g - h.z) < Math.abs(a - h.z) ? g : a)) - h.z) * 0.6; if (h.tilt > 0.5) continue; } if (this.crash(st, h, o, 'Too wide! Two wheels!')) o.by[h.id] = 1; continue; }
      if (Math.abs(o.z - h.z) > o.w + hw) continue;
      if (o.t === 'bed') { if (h.vy >= 0 && Math.abs(d) < 110) { o.by[h.id] = 1; o.sq = 0.01; h.on = false; h.vy = -960; Sfx.play('sfBoing'); this.cry('Boing!', ...CH.at(h.x, h.z, h.y - 90), '#ffe27a', 30); } continue; }
      if (o.f) { if (o.t === 'wall' || o.t === 'wash' || o.t === 'glass') { o.by[h.id] = 1; if (o.t === 'glass' && o.hit) continue; } this.smash(st, h, o); continue; }
      if (o.t === 'oil') { if (h.safe > 0) continue; o.by[h.id] = 1; h.spin = 1; h.stun = 0.45; h.safe = 0.9; st.far += 0.06; Sfx.play('chSkid'); this.cry('Slippery!', ...CH.at(h.x, h.z, h.y - 110), '#ffe9c0', 26); continue; }
      if (this.crash(st, h, o, '')) { o.by[h.id] = 1; if (o.t === 'barrel') { o.fly = 0.01; } }
    }
    for (const s of st.so) { if (s.got || Math.abs(s.x - h.x) > 74 || Math.abs(s.z - h.z) > 0.24) continue; if (Math.abs(h.y - 40 - (CH.road(s.x) - s.up - s.h)) < 74) { s.got = 0.01; st.got++; Sfx.play('sfStar', (st.got | 0) % 6); FX.glint(...CH.at(s.x, s.z, CH.road(s.x) - s.up - s.h)); } } void dt;
  },
  // two cars can't be in one place
  apart(st) { const [a, b] = st.P; if (a.out || b.out || Math.abs(a.y - b.y) > 70) return; const dx = Math.abs(a.x - b.x), dz = b.z - a.z; if (dx < 176 && Math.abs(dz) < 0.23) { const s = dz >= 0 ? 1 : -1, f = (0.23 - Math.abs(dz)) * 0.24; a.z = clamp(a.z - s * f, 0.07, 0.93); b.z = clamp(b.z + s * f, 0.07, 0.93); if (this.say(st, 'bump', 0.5)) { Sfx.play('chScrape'); FX.sparks(...CH.at((a.x + b.x) / 2, (a.z + b.z) / 2, a.y - 30), 3, '#ffe0a0'); } } },

  /* ---------- the van ---------- */
  drive(st, dt) {
    const v = st.van, q = CH.SQ.findIndex(([a, b]) => st.X > a && st.X < b), sq = q >= 0 && !st.sqDone[q] ? q : -1; if (sq >= 0 && (!st.sq || st.sq.i !== sq)) { st.sq = { i: sq, t: 0, k: 0 }; Sfx.play('chCaw'); this.cry('Squeeze the van!', ...CH.at(v.x + 330, 0.2, CH.road(v.x) - 200), '#ffe27a', 34); } if (sq < 0) st.sq = null;
    const dash = sq < 0 && st.ob.find(o => o.down < 1 && this.late(o) && o.x0 > st.X - 100 && o.x0 < v.x + 1300), want = st.mag > 1.2 ? 520 : sq >= 0 ? 40 : Math.max(430 + clamp(st.far, 0, 1.05) * 560, dash ? (dash.t === 'gate' ? 1010 : 780) : 0); v.lead += clamp(want - v.lead, -260 * (sq >= 0 ? 1.6 : 1), 330) * Math.min(1, dt * 1.5); v.x = st.X + v.lead; v.thr = Math.max(0, v.thr - dt * 2.4);
    // it puts on speed where the crew is about to let something down behind it, steers round what stands in the road, and the things thrown out of the back come down behind it
    if (sq >= 0) v.tz = 0.5 + Math.sin(st.t * 1.7) * 0.05; else { const near = st.ob.filter(o => !o.hit && !o.th && o.w < 0.5 && o.x0 > v.x - 260 && o.x0 < v.x + 620), bad = z => near.reduce((m, o) => m + (Math.abs(o.z - z) < o.w + (o.r ? 0.22 : 0.17) ? (o.r ? 9 : 2) : 0), 0) + Math.abs(z - v.z) * 1.5; if (bad(v.tz) >= 2 || Math.random() < dt * 0.5) v.tz = [0.16, 0.28, 0.4, 0.5, 0.6, 0.72, 0.84].reduce((a, z) => (bad(z) < bad(a) - 0.01 ? z : a), v.tz); }
    v.z += (v.tz - v.z) * Math.min(1, dt * 3.2); const gp = CH.GAPS.find(([a, b]) => v.x > a - 90 && v.x < b + 90), low = st.ob.some(o => o.t === 'posts' && Math.abs(o.x - v.x) < 200); let r = CH.road(v.x) - CH.up(v.x, v.z); if (gp) { const u = (v.x - gp[0] + 90) / (gp[1] - gp[0] + 180), a = CH.road(gp[0] - 95), b = CH.road(gp[1] + 95); r = a + (b - a) * u - 4 * u * (1 - u) * 150; } v.hop += ((low ? 90 : 0) - v.hop) * Math.min(1, dt * 12); v.y = r - v.hop;
    for (const o of st.ob) { if (o.x0 < v.x - 1600) continue; if (o.x0 > v.x + 900) break; if (o.th && !o.air && v.x > o.x0 + 40) { o.air = 0.01; o.a0 = [v.x - 130, v.z, v.y - 90]; v.thr = 1; Sfx.play('chCaw'); } }
    if (sq >= 0) this.squeeze(st, dt); else for (const h of st.P) if (!h.out && !st.mag && Math.abs(h.x - v.x) < 200 && Math.abs(h.z - v.z) < 0.3) h.z = clamp(v.z + (h.z < v.z ? -0.3 : 0.3), 0.07, 0.93);
    // the helicopter: after the third time, or when they have had their chance
    if (st.X > CH.MAG && st.flow === 'drive') { if (!st.mag) { st.mag = 0.01; Sfx.play('chHeli'); this.cry('A helicopter?!', ...CH.at(st.X + 200, 0.3, CH.road(st.X) - 300), '#ffffff', 32); } st.mag += dt; if (st.mag > 1.2 && !st.clank) { st.clank = 1; Sfx.play('chClank'); FX.sparks(...CH.at(v.x, v.z, v.y - 170), 12, '#ffe27a'); } v.up += ((st.mag > 1.3 ? 330 : 0) - v.up) * Math.min(1, dt * 1.1); if ((st.hs = (st.hs || 0) - dt) < 0) { st.hs = 0.3; Sfx.play('chHeli'); } }
  },
  squeeze(st, dt) {
    const v = st.van, S = st.sq; S.t += dt; let n = 0; const ok = []; for (const h of st.P) { const d = h.z - v.z, near = Math.abs(h.x - v.x) < 190 && !h.out; h.push = 0; if (near && Math.abs(d) < 0.33) { const s = d < 0 ? -1 : 1; h.z = clamp(v.z + s * 0.33, 0.07, 0.93); if (h.in.z === -s) { h.push = s; ok.push(s); n++; } } }
    if (n === 1) { v.tz = clamp(v.tz + ok[0] * -dt * 0.5, 0.42, 0.58); if (this.say(st, 'scr', 0.24)) { Sfx.play('chScrape'); FX.sparks(...CH.at(v.x - 40, v.z + ok[0] * 0.2, v.y - 40), 4, '#ffe0a0'); } }
    if (n === 2 && ok[0] !== ok[1]) { S.k += dt; fxShake(0.06); if (Math.random() < dt * 40) FX.sparks(...CH.at(v.x - 60 + Math.random() * 120, v.z + (Math.random() < 0.5 ? 0.2 : -0.2), v.y - 40), 3, '#ffe0a0'); if (S.k > 0.42) this.crunch(st); } else S.k = Math.max(0, S.k - dt);
  },
  crunch(st) {
    const v = st.van, i = st.sq.i, [X, Y] = CH.at(v.x, v.z, v.y - 90); st.sqDone[i] = 1; st.sqs++; v.k = Math.min(3, v.k + 1); st.got += 10; st.far = 0; st.sq = null; Sfx.play('chCrunch'); Sfx.play('chCaw'); FX.boom(X, Y, 1.2); this.cry('CRUNCH!', X, Y - 130, '#ffe27a', 60); this.bits(st, v.k === 1 ? [['door', 2], ['cloth', 6], ['star', 10]] : v.k === 2 ? [['roof', 1], ['cloth', 9], ['star', 10], ['bolt', 6]] : [['door', 3], ['card', 6], ['bolt', 9], ['star', 10], ['cap', 2]], X, Y, st.v * 0.7, -520, 90); this.slow(st, 0.3, 0.55); Cam.punch(0.09); hitStop(0.09); fxShake(0.4); for (const h of st.P) { h.vz = (h.z < v.z ? -1 : 1) * 0.9; h.safe = Math.max(h.safe, 0.8); }
  },

  /* ---------- cut! ---------- */
  cutTake(st, word) { if (st.cut || st.flow !== 'drive') return; st.cut = 0.01; G.falls++; st.tries++; Sfx.play('sfCut'); if (word) this.cry(word, ...CH.at(st.X, 0.2, CH.road(st.X) - 200), '#ffffff', 34); fxShake(0.3); G.slow = 1; st.slowT = 0; },
  rewind(st) {
    const X = CH.CPS[st.cp]; st.X = X; st.cut = 0; st.far = 0.1; st.streak = 0; st.bits = []; st.sq = null; if (X < CH.MAG) { st.mag = 0; st.clank = 0; st.van.up = 0; } Object.assign(st.van, { lead: 560, z: 0.5, tz: 0.5 }); for (const h of st.P) Object.assign(h, { x: X, z: h.id ? 0.73 : 0.27, y: CH.road(X), vy: 0, vz: 0, rel: 0, on: true, tilt: 0, stun: 0, spin: 0, safe: 1.4, out: 0, chute: 0, leap: 0, slope: 0 });
    for (const o of st.ob) if (o.x0 > X + 300) Object.assign(o, { x: o.x0, hit: 0, by: [0, 0], holes: [], air: 0, fly: 0, down: this.late(o) ? 0 : 1 }); CH.SQ.forEach(([a], i) => { if (a > X && st.sqDone[i]) { st.sqDone[i] = 0; st.sqs--; st.van.k--; st.got -= 10; } }); for (const s of st.so) if (s.x > X + 300 && s.got) { s.got = 0; } st.got = this.count(st); st.cam = null; st.veil = 1; this.seat(st);
  },
  count(st) { return st.so.filter(s => s.got).length + st.ob.reduce((a, o) => a + (o.f || 0) * (o.t === 'wall' || o.t === 'wash' ? o.t === 'wall' ? o.holes.length : Math.min(1, o.by[0] + o.by[1]) : o.hit ? 1 : 0), 0) + st.sqs * 10; },

  /* ---------- the leap, and the cinema ---------- */
  leap(st, dt) {
    const v = st.van; st.end += dt; const e = st.end; st.X += 520 * dt; v.x = st.X + 330 - Math.min(1, e / 1.25) * 230; v.y = CH.road(CH.LEAP) - 260 - v.up * 0.5; for (const h of st.P) { const u = Math.min(1, e / 1.25), s = u * u * (3 - 2 * u); h.on = false; h.x = st.X - 40 + (h.id ? 60 : -60) * (1 - s) + s * (h.id ? 60 : -40); h.y = CH.road(CH.LEAP) - 260 - s * 330 - Math.sin(u * 3.14) * 60; h.z += ((h.id ? 0.72 : 0.28) - h.z) * Math.min(1, dt * 4); h.slope += (-0.34 + s * 0.4 - h.slope) * Math.min(1, dt * 5); h.wh += dt * 30; h.vy = -200; h.tilt = 0; }
    if (e > 1.2 && !st.boom) { st.boom = 0.01; v.k = 3; const [X, Y] = CH.at(v.x, 0.5, v.y - 60); Sfx.play('chCrunch'); Sfx.play('sfCrash'); FX.boom(X, Y, 2.4); FX.boom(X + 90, Y + 40, 1.6); this.cry('GOT YOU!', X, Y - 170, '#ffe27a', 70); this.bits(st, [['door', 3], ['bolt', 14], ['cloth', 9], ['card', 8], ['star', 14], ['cap', 3]], X, Y, 300, -560, 120); this.slow(st, 0.28, 0.8); hitStop(0.12); Cam.punch(0.12); fxShake(0.8); Lumen.flash('#fff2c8', 0.5); }
    if (st.boom) { st.boom += dt; if (st.boom > 0.75) { st.veilCol = '#fff6dc'; st.veil = Math.min(1, st.veil + dt * 5); } if (st.boom > 1.05) { st.flow = 'show'; st.end = 0; st.bits = []; st.veil = 1; st.cam = null; G.slow = 1; st.slowT = 0; for (const h of st.P) Object.assign(h, { slope: 0, on: true, vy: 0, land: 0 }); FX.clear && FX.clear(); } }
  },
  show(st, dt) {
    const e = st.end += dt, X = CH.SHOW, Y = 2400; for (const h of st.P) { const s = h.id ? 1 : -1, u = clamp((e - 1.5) / 0.75, 0, 1); h.sc = 0.42 + 0.98 * u; h.px = X + s * (60 + u * 190) + (1 - u) * 20; h.py = Y - 330 + u * u * 330 - Math.sin(u * 3.14) * 150; h.slope = u < 1 ? s * 0.12 - 0.2 + u * 0.3 : 0; if (e > 1.5) h.wh += dt * 26 * (1 - clamp((e - 2.25) / 0.7, 0, 1)); if (u >= 1 && !h.down) { h.down = 1; h.land = 1; Sfx.play('chLand'); Sfx.play('chSkid'); FX.smoke(h.px, h.py - 10, 9, 'rgba(255,244,224,0.8)', 26); fxShake(0.3); } h.land = Math.max(0, h.land - dt * 3); }
    if (e > 1.5 && !st.rip) { st.rip = 0.01; Sfx.play('chRip'); Sfx.play('sfCrash'); Lumen.flash('#fff6dc', 0.5); FX.shards(X, Y - 330, 40, ['#fffaf0', '#e8dcc8', '#cfc0b0'], 700); this.bits(st, [['paper', 26]], X, Y - 320, 0, -300, 200); this.cry('WHAAAM!', X, Y - 560, '#ffe27a', 74); fxShake(0.7); this.slow(st, 0.45, 0.4); } if (st.rip) st.rip += dt;
    if (e > 2.9 && this.say(st, 'caught')) { Sfx.play('sfWrap'); Sfx.play('vikingCheer'); FX.glint(X, Y - 190); confetti(X - 300, Y - 420, 70); confetti(X + 300, Y - 420, 70); this.cry('Best picture!', X, Y - 455, '#ffe27a', 54); } if (Math.random() < dt * 9 && e > 1.6) st.fl.push({ x: X + (Math.random() - 0.5) * 1300, y: Y + 60 + Math.random() * 120, t: 0 }); for (const f of st.fl) f.t += dt; st.fl = st.fl.filter(f => f.t < 0.3); if (e > 6.4) { G.players.forEach(p => { p.pendingAct = p.pendingJump = false; }); levelClear(); }
  },

  /* ---------- one tick ---------- */
  step(dt) {
    const st = G.mst; st.t += dt; if (st.slowT > 0 && (st.slowT -= dt) <= 0) G.slow = 1; if (st.veil > 0 && !st.cut && !(st.boom && st.flow === 'leap')) st.veil = Math.max(0, st.veil - dt * 2.6); for (const q of st.bits) { q.t += dt; q.vy += (q.g === undefined ? 1250 : q.g) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; if (q.y > q.fl && q.vy > 0) { q.y = q.fl; q.vy *= -0.4; q.vx *= 0.8; } } st.bits = st.bits.filter(q => q.t < q.end);
    if (st.cut) { st.cut += dt; st.veilCol = '#120e18'; if (st.cut > 0.5) st.veil = Math.min(1, st.veil + dt * 5); if (st.cut > 0.95) this.rewind(st); this.film(st, dt); this.seat(st); return; }
    if (st.flow === 'leap') this.leap(st, dt); else if (st.flow === 'show') { this.show(st, dt); if (G.mode !== 'play') return; } else {
      st.v += (CH.v(st.X) * (st.X < CH.BURST ? 1 : 1) - st.v) * Math.min(1, dt * 1.6); st.X += st.v * dt; st.far = clamp(st.far - dt * 0.03, 0, 1.2); if ((st.eng -= dt) < 0) { st.eng = 0.22; Sfx.play('chEngine', 0.9 + st.v / 2400 + (st.P[0].on ? 0 : 0.25)); }
      for (const h of st.P) this.car(st, h, dt); this.apart(st); this.drive(st, dt); this.sets(st, dt); for (const h of st.P) this.hits(st, h, dt); CH.CPS.forEach((x, i) => { if (i > st.cp && st.X > x) { st.cp = i; st.tries = 0; } }); if (st.far >= 1) this.cutTake(st, 'They got away!'); this.last(st);
    }
    this.places(st); this.film(st, dt); this.seat(st); for (const p of G.players) p.pendingAct = p.pendingJump = false;
  },
  // what moves by itself: cable cars, barrels, hooks; walls and lorries that the crew lets down behind the van
  sets(st, dt) {
    const X = st.X; for (const o of st.ob) {
      if (o.x0 < X - 1300) continue; if (o.x0 > X + 2600) break; o.k += dt; if (o.hit) o.hit += dt; if (o.sq) o.sq += dt; if (o.fly) o.fly += dt; if (o.t === 'cable') o.x = o.x0 + (X - o.x0) * 0.4; if (o.t === 'barrel') o.x = o.x0 - (X - o.x0 + 200) * 0.3; if (o.t === 'hook') o.z = 0.5 + Math.sin(st.t * 1.5 + o.ph) * 0.36; if (o.air && o.air < 1) o.air = Math.min(1, o.air + dt * 2.2); if (o.down < 1 && (st.van.x > o.x0 + (o.t === 'gate' ? 290 : 190) || X > o.x0 - (o.t === 'gate' ? 600 : 300))) { if (!o.dn) { o.dn = 1; if (o.t !== 'glass') Sfx.play('sfSwing'); } o.down = Math.min(1, o.down + dt * { wall: 3.6, gate: 2.6, glass: 1.6 }[o.t]); if (o.down === 1 && o.t !== 'glass') { Sfx.play('chLand', 0.8); FX.dust(...CH.at(o.x, 0.9, CH.road(o.x)), 1, 6, 'rgba(255,240,214,0.7)'); } }
    }
    if (X > CH.BURST - 1300 && this.say(st, 'faster')) { Sfx.play('chHorn'); this.cry('FASTER!', X + 420, 1500 - 330, '#ffe27a', 54); } if (X > CH.BURST && !st.burst) { st.burst = 0.01; Sfx.play('sfSnap'); fxShake(0.4); this.cry('SNAP!', X, 1500 - 190, '#ffffff', 40); for (const x of [-60, 60]) FX.smoke(...CH.at(X + x, 0.5, 1500), 9, 'rgba(230,230,240,0.8)', 26); } if (st.burst) st.burst += dt;
  },
  // the last ramp: both of them have to jump
  last(st) {
    const on = st.X > 72640; if (!on) return; for (const h of st.P) if (!h.on && h.vy < -200 && h.x > 72500) h.leap = 1; if (st.X > 72950 && this.say(st, 'last' + G.falls)) this.slow(st, 0.5, 0.9);
    if (st.X > CH.LEAP - 60) { if (st.P[0].leap && st.P[1].leap && !st.P[0].out && !st.P[1].out) { st.flow = 'leap'; st.end = 0; st.boom = 0; Sfx.play('sfSwing'); this.cry('TOGETHER!', ...CH.at(st.X, 0.3, CH.road(CH.LEAP) - 520), '#ffffff', 48); this.slow(st, 0.6, 0.5); } else this.cutTake(st, 'Jump together!'); }
  },
  places(st) {
    const k = st.flow === 'show' ? 5 : CH.part(st.X + 180), L = ['stage', 'hill', 'dock', 'shop', 'roof', 'show'][k]; if (st.look !== L) { st.look = L; st.part = k; Lumen.look(Object.assign({ soft: 0, deep: 0, bevel: 0.3, shadow: 0.36, haze: 0, sunOff: k === 0 || k === 3 || k === 5 }, FILM.LIGHT[L])); }
  },
  film(st, dt) {
    const f = Cam.cfg; let z, cx, cy; if (st.flow === 'show') { const e = clamp((st.end - 1.3) / 1.4, 0, 1), s = e * e * (3 - 2 * e); z = 0.68 - s * 0.02; cx = CH.SHOW; cy = 2400 - 270; } else if (st.flow === 'leap') { z = 0.8; cx = st.X + 130; cy = CH.road(CH.LEAP) - 430 - Math.min(1, st.end) * 130; } else { const hi = Math.min(st.P[0].out ? 9e9 : st.P[0].y - CH.road(st.P[0].x), st.P[1].out ? 9e9 : st.P[1].y - CH.road(st.P[1].x), 0); z = st.sq ? 0.86 : 0.78; cx = st.X + (st.sq ? 110 : 205); cy = (CH.road(st.X + 60) + CH.road(st.X + 420)) / 2 - 62 + clamp(hi + 60, -260, 0) * 0.42 - (st.mag > 1 ? 70 : 0); }
    const C = st.cam; if (!C) st.cam = { x: cx, y: cy, z, X: st.X }; else { const dX = st.flow === 'show' ? 0 : st.X - C.X; C.x += dX + (cx - C.x - dX) * Math.min(1, dt * 3); C.y += (cy - C.y) * Math.min(1, dt * 4.4); C.z += (z - C.z) * Math.min(1, dt * 1.7); C.X = st.X; } f.zoom = f.min = st.cam.z; f.leash = false; Cam.cx = st.cam.x; Cam.cy = st.cam.y; Cam._z = st.cam.z; Cam.lx = 0; Cam.place(); FILM.ride(FILM.tags(this.tips(st)));
  },

  // what one of them should do now: the prompts and the computer read it
  plan(st, id) {
    const h = st.P[id], q = st.P[1 - id], out = { z: h.z, hop: false, tilt: false, x: 0, press: 0, near: null }; if (st.flow !== 'drive' || h.out) return out; const v = st.v + h.rel, first = h.z < q.z || h.z === q.z && id === 0;
    if (st.sq) { const s = first ? -1 : 1, on = Math.abs(h.z - st.van.z) < 0.35; out.z = st.van.z + s * 0.34; out.x = clamp((st.van.x - h.x) / 60, -1, 1); if (on && Math.abs(st.van.x - h.x) < 180) out.press = -s; return out; }
    if (st.X > 72640) { out.hop = h.x > 72990; out.z = first ? 0.27 : 0.73; return out; }
    for (const [a] of CH.GAPS) if (h.x < a && a - h.x < 78 && h.on) { out.hop = true; return out; }
    // every place on the road gets marks: bad for what is real there, good for what may be broken
    let best = -1e9; const L = st.ob.filter(o => !o.hit && !o.by[id] && o.x > h.x - 60 - o.l / 2 && o.x < h.x + 1150 && o.x0 < h.x + 1500);
    for (let i = 0; i <= 14; i++) {
      const z = 0.08 + i * 0.06; let m = -Math.abs(z - h.z) * 1.4; if (Math.abs(q.x - h.x) < 330 && !q.out) { const d = Math.abs(z - q.z); if (d < 0.32) m -= (0.32 - d) * 9; if ((z < q.z) !== first) m -= 1.2; }
      for (const o of L) { const d = o.x - h.x - 88 - o.l / 2, w = Math.abs(o.z - z), t = Math.max(0, d / v), k = 1 / (0.5 + t); if (o.t === 'gate') { const g = o.g[first ? 0 : 1] === undefined ? o.g[0] : o.g[first ? 0 : 1]; if (d < 900) m -= Math.abs(z - g) * 40 * k; } else if (o.r) { const oz = o.t === 'hook' ? 0.5 + Math.sin((st.t + t) * 1.5 + o.ph) * 0.36 : o.z, e = Math.abs(oz - z); if (o.t !== 'posts' && e < o.w + 0.17) m -= (o.h < 70 ? 3 : 14) * k * (1 - 0.3 * e / (o.w + 0.17)); } else if (o.f && w < o.w + 0.06 && o.w < 0.5) m += 1.1 * o.f * k * (Math.abs(q.z - o.z) < Math.abs(h.z - o.z) && Math.abs(q.x - h.x) < 300 ? 0.4 : 1); else if (o.t === 'bed' && w < 0.12) m += 1.4 * k; }
      if (m > best) { best = m; out.z = z; }
    }
    for (const o of L) { const d = o.x - h.x - 88 - o.l / 2; if (!o.r) continue; if (o.t === 'gate') { if (d < 470 && d > -o.l - 200) out.tilt = true; if (!out.near && d < 700) out.near = o; continue; } if (Math.abs(o.z - h.z) < o.w + 0.13 && d > -20 && d < v * 0.2 && o.h < 80) { out.hop = true; } if (!out.near && d < 640 && d > 0 && (o.t === 'posts' || Math.abs(o.z - h.z) < o.w + 0.12)) out.near = o; }
    return out;
  },
};

/* ---------- the drawing ---------- */
Object.assign(MODES.takeone, {
  // [picture, x] of what stands along the far side: on the quay, in the water, on the roofs
  QUAY: [['shed0', 25640], ['dcrane', 26330], ['shed1', 26990], ['dcrane', 29980], ['stack', 30560], ['dcrane', 31040], ['shed0', 32230], ['stack', 32860], ['shed1', 35260], ['dcrane', 35900], ['stack', 36420], ['shed0', 37780], ['stack', 38480], ['shed1', 41780]],
  SHIPS: [['liner', 28560, 0], ['tug', 31600, 1], ['liner', 34130, 0], ['tug', 37080, 1]],
  ROOFTOP: [['neon0', 55120], ['stairhut', 56320], ['wtank0', 56840], ['neon1', 57820], ['pigeonry', 58300], ['neon2', 59060], ['wtank0', 59640], ['stairhut', 60520], ['neon3', 61180], ['pigeonry', 62020], ['neon0', 62420], ['neon2', 63480], ['wtank0', 64180], ['neon1', 65780], ['stairhut', 66460], ['neon3', 67200], ['neon2', 68080], ['wtank0', 68740], ['neon0', 69860], ['pigeonry', 70360], ['neon1', 70900], ['stairhut', 71900], ['neon3', 72440]],
  NEON: ['#ff8a6a', '#6ae0d0', '#ffd46a', '#ff9ac8'],
  // [the room, where it begins] on each floor of the store
  ROOMS: [[0, 42300], [1, 43200], [4, 44100], [2, 45000], [1, 45900], [3, 47100], [4, 48000], [3, 48900], [4, 49800], [5, 51500], [0, 52400], [1, 53300], [2, 54200]],
  STAIRS: [[46200, 47100], [50600, 51500]],

  // every picture of the chase, so that the painters in the background have them ready before they are needed
  softOf(q, u) { FILM.puffOf(q, u); },
  pictures() {
    FILM.puffs();
    const st = G.mst, S = k => FILM.sprite(k), n = (k, m) => { for (let i = 0; i < m; i++) S(k + i); }; for (const k of G.level.def.scenes) Backdrop.get(k); for (let i = 19; i < 27; i++) this.hillPiece(i);
    for (const k of ['swall', 'sfloor', 'chcloth', 'belt0', 'belt1', 'bframe', 'broller', 'drum', 'gridlamps', 'wall0', 'op', 'boss', 'slate', 'sparky', 'lamp', 'boom', 'carB0', 'carF0', 'carB1', 'carF1', 'cwheel', 'belly', 'vanS', 'vanB', 'vanF0', 'idol', 'mag0', 'mag1a', 'mag1b', 'star', 'wall9', 'plinth']) S(k); for (const k of ['op', 'strut', 'carF0', 'carF1']) S(FILM.face(k, true));
    n('lady', 6); for (const k of ['strut', 'tree0', 'tree1', 'hedge', 'lampp', 'wirep', 'tub', 'postbox', 'chrope']) S(k); for (let i = 0; i < 8; i++) for (const m of 'ab') { S('peep' + i + m); S('fan' + i + m); }
    { const D = []; for (const o of st.ob) this.item(st, Object.assign({}, o, { holes: [] }), 0, D); for (const [, f] of D) f(); } for (const k of FILM.bitKeys) S(k);
    for (const k of ['tunw', 'tunend', 'tunsign', 'dockwater', 'liner', 'tug', 'shed0', 'shed1', 'dcrane', 'quay0', 'quay1', 'quay2', 'quayR', 'quayRL', 'river', 'btower', 'leafL', 'leafR', 'transport', 'bollard', 'vanF1', 'vanF2', 'vanF3', 'chute0', 'chute1']) S(k); for (const [k, x] of this.QUAY) if (k === 'stack') this.stack(x);
    n('dept', 6); for (const k of ['gal', 'escB', 'escR', 'escF', 'shop0', 'shop1', 'shop2', 'bigcol']) S(k); n('counter', 4); n('rooft', 6); n('roofL', 3); for (const k of ['lip', 'stairhut', 'pigeonry', 'wtank0', 'rampS', 'rampL', 'grand', 'heli', 'magnet', 'hall', 'chfilm', 'rip', 'balcony']) S(k); n('neon', 4); n('aud', 6); n('pigeon', 2); for (const i of '01') for (const m of 'ab') if (FILM.P['porter' + i + m]) S('porter' + i + m);
  },
  opening(st) { st.cam = null; this.film(st, 0); this.places(st); },
  // where the name tags go (js/render.js): over their heads, or under the cars if the card is in the way
  tagSpot(id) { const h = G.mst.P[id], [X, Y] = CH.at(h.x, h.z, h.y); return { x: X - 4 - PW / 2, y: Y - 104, h: 108 }; },
  backdrop() {
    const st = G.mst; if (st.flow === 'show') { const c = Quill.raw(ctx); c.fillStyle = '#1a0c1c'; c.fillRect(Cam.x - 40, Cam.y - 40, W / Cam.z + 80, H / Cam.z + 80); return true; }
    const was = Cam.y, X = st.X, k = X < 24500 ? 'w36hill' : X < 48000 ? 'w36dock' : 'w36roof', y = CH.road(X); Cam.y = Cam.mapH() - H / Cam.z - (k === 'w36hill' ? clamp((2400 - y) * 0.16 + 26, 0, 240) : k === 'w36dock' ? 40 : 110 + (st.flow === 'leap' ? 60 : 0)); Backdrop.draw(k); Cam.y = was; return true;
  },
  draw() {
    const st = G.mst, t = G.clock, V = Cam.view(); ctx.lineCap = ctx.lineJoin = 'round'; if (st.flow === 'show') return this.paintShow(st, t, V);
    const L = V.x - 60, R = V.x + V.w + 60; this.behind(st, t, L, R, V); this.paintRoad(st, t, L, R, V); this.beside(st, t, L, R); Lumen.mark(); this.things(st, t, V); this.front(st, t, L, R); for (const q of st.bits) this.bit(q);
  },
  tiles(key, n, a, b, step, y, L, R) { for (let i = Math.max(0, Math.floor((L - a) / step) - 1); a + i * step < b && a + i * step < R + 80; i++) FILM.put(key + (n ? (i * 7 + (i >> 2)) % n : ''), a + i * step, y); },
  // cut along the slant of the road at a and at b
  slant(a, ya, b, yb, low, fn) { const c = Quill.raw(ctx), e = (x, y) => [[x - 70, y - 56], [x + 46, y + 162]]; c.save(); c.beginPath(); const [p, q] = e(a, ya), [r, s] = e(b, yb); c.moveTo(...p); c.lineTo(...r); c.lineTo(...s); c.lineTo(s[0], low); c.lineTo(q[0], low); c.lineTo(...q); c.closePath(); c.clip(); fn(c); c.restore(); },

  /* ----- what lies behind the road ----- */
  behind(st, t, L, R, V) {
    const see = (a, b) => b > L && a < R, rd = CH.road, put = FILM.put;
    if (see(CH.WALL, 23700)) for (let i = Math.max(0, Math.floor((L - 7420) / 262) - 1); i < 62; i++) { const x = 7420 + i * 262; if (x - 200 > R) break; if (!this.gapAt(i)) put('lady' + (i * 7 + 1) % 6, x, rd(x + 62) - 40); }
    if (see(25200, 42500)) {   // the harbour: water behind the quay, ships alongside; the river under the bridge, and one that goes through at the wrong moment
      const y = 2400; this.tiles('dockwater', 0, 24960, 42400, 480, y - 50, L, R); for (const [k, x, u] of this.SHIPS) if (see(x - 660, x + 660)) put(k, x, y - 98 + (u ? Math.sin(t * 1.6 + x) * 3 : 0));
      if (see(39500, 41200)) { put('river', 39780, y); const s = clamp((st.X - 39300) / 1400, 0, 1), c = Quill.raw(ctx), x = 40100 + s * 330; for (let i = 0; i < 6; i++) { const u = (t * 0.7 + i / 6) % 1; c.globalAlpha = 0.5 * (1 - u); c.drawImage(softPuff('rgba(222,212,206,0.9)'), x - 70 - u * 90, y - 250 - u * 190, 120 + u * 90, 120 + u * 90); } c.globalAlpha = 1; put('tug', x, y + 90 + Math.sin(t * 2) * 5, { s: 1.5 }); for (const q of [39690, 40930]) { put('btower', q, y); for (const d of [-1, 1]) if (Math.sin(t * 7) * d > 0) Lumen.lamp(q + d * 112, y - 397, 110, '#ff6a4a', 0.8); } }
    }
    if (see(CH.LEAP - 100, CH.LEAP + 1400)) { const x = CH.LEAP + 760, y = rd(CH.LEAP) + 260; put('grand', x, y); Lumen.lamp(x, y - 150, 480, '#ff9a7a', 0.7); }
    this.inside(st, t, L, R, V);
  },
  gapAt: i => ({ 4: 1, 8: 2 })[(i * 5 + 2) % 9] || 0,   // a gap in the row of houses: 1 = one sees what holds them up, 2 = a bit of green
  stack(x) { for (let j = 0; j < 7; j++) FILM.box(x - 190 + (j % 3) * 134 + (j > 2 ? 40 : 0), 2400 - 26 - (j / 3 | 0) * 84, 128, 0.22, 82, { kind: 'cont', col: ['#a8503c', '#4b7472', '#c08c3c', '#4f5f78', '#8a4f5e'][(j * 3 + x / 20) % 5], rib: 16, stripe: false, word: j % 3 === 1 ? 'GIGANTIC' : '' }); },

  // rooms along the way: the studio, the tunnel, the store
  inside(st, t, L, R, V) {
    const c = Quill.raw(ctx), see = (a, b) => b > L && a < R, rd = CH.road, put = FILM.put, T = V.y - 40;
    if (L < CH.WALL) {   // the painted street rolls by between two drums; the crew stays where it is
      const y = 1500, S0 = Math.min(st.X, CH.BURST), o = S0 - 1200, a = S0 - 640, b = S0 + 1040; c.save(); c.beginPath(); for (const [u, v] of [[L, T - 400], [7022, T - 400], [7022, y - 56], [7220, y + 315], [7220, y + 900], [L, y + 900]]) c.lineTo(u, v); c.closePath(); c.clip(); this.tiles('swall', 0, o, CH.WALL, 240, y - 44, L, R); this.tiles('sfloor', 0, o, CH.WALL, 480, y - 46, L, R);
      if (b > L) { c.save(); c.beginPath(); c.rect(a, y - 566, b - a, 560); c.clip(); const off = S0 * 0.8 % 1600; for (let i = 0; i < 3; i++) if (see(a - off + i * 1600, a - off + i * 1600 + 1600)) put('chcloth', a - off + i * 1600, y - 566); c.restore(); for (const x of [a, b]) put('drum', x, y - 2); for (let i = 0; i < 3; i++) { const x = a + 200 + i * 700; put('gridlamps', x, y - 452); Lumen.lamp(x, y - 380, 420, '#fff0cc', 0.62); } for (const s of [0, 1, 2]) FILM.beam(a + 300 + s * 520, y - 440, 1.25 + s * 0.3, 600, '#fff2d0', 0.16, 0.09); } c.restore();
    }
    const [t0, t1] = CH.TUN; if (see(t0 - 60, t1 + 60)) { const y = 2400; c.fillStyle = '#3a2c30'; c.fillRect(Math.max(L, t0), T - 60, Math.min(R, t1) - Math.max(L, t0), y - T); c.save(); c.beginPath(); c.rect(t0, T - 400, t1 - t0, 4000); c.clip(); for (let i = 0; i < 6; i++) { const x = t0 - 140 + i * 320; if (!see(x, x + 320)) continue; put('tunw', x, y - 40); Lumen.lamp(x + 160, y - 360, 320, '#ffd08a', 0.95); FILM.beam(x + 160, y - 356, 1.571, 340, '#ffd08a', 0.5, 0.14); } put('tunsign', (t0 + t1) / 2 + 20, y - 200); c.restore(); for (const x of [t0, t1]) put('tunend', x, y - 36); }
    const [s0, s1] = CH.SHOP; if (see(s0 - 80, s1)) {
      c.save(); c.beginPath(); c.rect(s0 - 40, 0, s1 - s0, 4000); c.clip(); for (const [k, x] of this.ROOMS) if (see(x, x + 900)) { const y = rd(x + 200) - 44; put('dept' + k, x, y); put('gal', x, y - 540); for (const q of [160, 740]) Lumen.lamp(x + q, y - 412, 230, '#ffe9b0', 0.5); }
      for (const [a, b] of this.STAIRS) if (see(a - 60, b + 60)) { put('escB', a, rd(a)); for (let i = 0; i < 5; i++) { const x = a + ((t * 60 + i * 183) % 915); put('peep' + (i * 3 + 1) % 8 + 'ab'[(t * 5 + i | 0) & 1], x - 30, rd(x) - 34, { s: 1.15 }); } put('escR', a - 30, rd(a)); }
      c.restore(); for (const x of [s0, 46200, 47100, 50600, 51500, s1]) if (see(x - 120, x + 80)) put('bigcol', x - 52, rd(x) - 26);
    }
  },

  /* ----- the road ----- */
  land() { return this._land || (this._land = (() => { const q = Slope.make({ f: x => Math.min(CH.road(x), CH.road(x + 34), CH.road(x + 68)) - 12, x0: 7090, x1: 24600, depth: 680, id: 'chhill' }); q.paint = (c, a, b, lo, hi) => FILM.road.hill(c, a, b, lo, hi, CH.road); return { q }; })()); },
  hillPiece(i) { const q = this.land().q; return Slope.piece(q, i, Math.min(Pictures.finest, Math.max(1, canvas.width / W * Math.max(1, Cam.art()))), true); },
  paintRoad(st, t, L, R, V) {
    const c = Quill.raw(ctx), see = (a, b) => b > L && a < R, rd = CH.road, put = FILM.put, low = V.y + V.h + 60;
    if (L < CH.WALL) {   // the studio: a road on rollers
      const y = 1500, S0 = Math.min(st.X, CH.BURST), a = S0 - 700, b = S0 + 1080; this.slant(a, y, b, y, y + 176, () => this.tiles('belt', 2, 0, CH.WALL, 480, y, L, R)); c.save(); c.beginPath(); c.rect(a, y + 160, b + 48 - a, 120); c.clip(); for (let x = a + 46; x < b + 46; x += 240) if (see(x, x + 240)) put('bframe', x, y + 172); c.restore(); for (let x = a + 76; x < b + 20; x += 60) if (see(x - 20, x + 20)) put('broller', x, y + 198, { rot: (st.burst ? CH.BURST : st.X) / 14 % 6.283 });
    }
    if (see(7000, 24560)) { const q = this.land().q, a = Math.max(L, 7150), b = Math.min(R, 24440); if (b > a) { for (const [d, col] of [[-14, '#8d8486'], [172, '#c8bca5'], [316, '#8c7f70']]) { c.fillStyle = col; c.beginPath(); for (let x = a; x < b + 16; x += 16) c.lineTo(x, rd(Math.min(x, b) + (d < 0 ? 46 : -46)) + d); c.lineTo(b, low); c.lineTo(a, low); c.closePath(); c.fill(); } q.draw(V); } }
    if (st.X > 3000 && st.X < 24000 && !Quill.scouting) { const i = Math.floor(R / 360); for (let k = 1; k < 8; k++) if ((i + k) * 360 < 24560 && (i + k) * 360 > 6800) this.hillPiece(i + k); }
    if (see(24480, 42400)) { const y = 2400; this.tiles('quay', 3, 24480, 39840, 480, y, L, R); if (see(40700, 41400)) { put('quayR', 40840, y); put('quayRL', 40840, y); } this.tiles('quay', 3, 41300, 42300, 480, y, L, R); if (see(39200, 41400)) { put('leafL', 39300, 2400); put('leafR', 40540, 2210); } if (see(27500, 29100)) put('transport', 27600, y); }
    if (see(42200, 54760)) { [[42290, 46260, 2400], [47090, 50660, 2060], [51490, 54700, 1720]].forEach(([a, b, y], i) => { if (see(a - 80, b + 80)) this.slant(a, y, b, y, low + 900, () => this.tiles('shop' + i, 0, a, b, 400, y, L, R)); }); for (const [a, b] of this.STAIRS) if (see(a - 80, b + 80)) put('escF', a, rd(a)); }
    for (let i = 0; i < CH.ROOFS.length; i++) this.roof(i, L, R, low); if (see(64500, 65100)) put('rampS', 64560, rd(64560)); if (see(72580, 73600)) put('rampL', 72640, rd(72640));
  },
  // a roof and the front of the house under it: the tiles are laid so that no window is cut in two at the corners
  roof(i, L, R, low) {
    const [a, b, y] = CH.ROOFS[i], k = i % 3, x0 = a - ((b - a + 60) % 120 - 60) / 2, put = FILM.put; if (b < L - 80 || a > R + 80) return;
    this.slant(a, y, b, y, low, () => { for (let j = -1; x0 + j * 480 < Math.min(b, R + 80); j++) if (x0 + j * 480 > L - 560) put('rooft' + (k * 2 + (j * 5 + i & 1)), x0 + j * 480, y); }); put('roofL' + k, a, y); put('lip', a + 52, y + 172); put('lip', b - 34, y + 172);
  },

  /* ----- what stands on the far side of the road ----- */
  beside(st, t, L, R) {
    const c = Quill.raw(ctx), see = (a, b) => b > L && a < R, rd = CH.road, put = FILM.put, Y = x => rd(x + 53) - 26;
    if (see(CH.WALL - 200, 23700)) {
      // the wires run from pole to pole, from the wall of the studio to the tunnel
      const P = k => (k < 0 ? [7104, 1130] : k > 15 ? [23600, 2390] : [7551 + k * 1048, Y(7551 + k * 1048)]); c.lineWidth = 2.2; c.strokeStyle = 'rgba(44,34,40,0.72)'; for (let k = Math.max(-1, Math.floor((L - 7551) / 1048)); k < 16; k++) { const [x0, y0] = P(k), [x1, y1] = P(k + 1); if (x0 > R) break; c.beginPath(); for (const [d, h] of [[-42, 373], [44, 373], [-20, 345], [22, 345]]) { c.moveTo(x0 + (k < 0 ? 0 : d), y0 - (k < 0 ? h - 373 : h)); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - h + 84, x1 + (k > 14 ? 0 : d), y1 - h); } c.stroke(); }
      for (let i = Math.max(0, Math.floor((L - 7420) / 262) - 1); i < 62; i++) {
        const x = 7420 + i * 262, m = this.gapAt(i); if (x - 260 > R) break; if (m === 1) { put('strut', x - 131, rd(x - 69) - 38); put('strut', x + 131, rd(x + 193) - 38, { flip: true }); put('boom', x - 26, Y(x - 26), { s: 1.2 }); put('op', x + 48, Y(x + 48), { s: 1.2, flip: true }); } else if (m === 2) { put('hedge', x, rd(x + 62) - 50); put('tree' + (i & 1), x - 34, Y(x - 34), { s: 1.05 }); put('peep' + i % 8 + (Math.sin(t * 8 + i) > 0 ? 'a' : 'b'), x + 66, Y(x + 66), { s: 1.25 }); }
        else if (i % 3 === 1) for (let q = 0; q < 2 + i % 2; q++) { const X = x - 62 + q * 48 + i * 13 % 30; put('peep' + (i * 3 + q * 5) % 8 + (Math.sin(t * 9 + q * 2 + i) > 0 ? 'a' : 'b'), X, Y(X), { s: 1.25 }); }
      }
      for (let k = 0; k < 32; k++) { const x = 7551 + k * 524; if (see(x - 80, x + 80) && x < 23500) put(k & 1 ? 'lampp' : 'wirep', x, Y(x), k & 1 ? { s: 1.15 } : {}); }
    }
    if (see(25200, 42300)) for (const [k, x] of this.QUAY) if (see(x - 420, x + 420)) { if (k === 'stack') this.stack(x); else put(k, x, 2400 - 26); }
    if (R > 54700) for (const [k, x] of this.ROOFTOP) if (see(x - 220, x + 220)) { const y = rd(x) - 6; put(k, x, y, { s: 1.08 }); if (k.startsWith('neon')) Lumen.lamp(x, y - 200, 300, this.NEON[+k[4]], 0.55 + (Math.sin(t * 17 + x) > 0.93 ? -0.35 : 0)); else if (k === 'stairhut') Lumen.lamp(x + 52, y - 66, 130, '#ffcf7a', 0.7); }
  },

  /* ----- everything that stands or drives on it, far things first ----- */
  things(st, t, V) {
    const L = V.x - 360, R = V.x + V.w + 360, D = []; for (const o of st.ob) { if (o.x < L - 400 || o.x > R + 400) continue; if (o.hit && o.f && o.t !== 'glass') continue; if (o.th && !o.air) continue; this.item(st, o, t, D); }
    for (const s of st.so) if (s.x > L && s.x < R && !(s.got > 0.24)) D.push([s.z, () => this.star(st, s, t)]); if (st.van.x < R + 100 && st.flow !== 'show') D.push([st.mag > 1.3 || st.flow === 'leap' ? 1.05 : st.van.z, () => this.van(st, t)]); for (const h of st.P) if (!(h.out && h.out < 1.15 && h.y > CH.road(h.x) + 400)) { D.push([h.z + 0.001, () => this.paintCar(st, h, t)]); const q = this.behindWhat(st, h); if (q) D.push([q[0], () => this.paintCar(st, h, t, q[1])]); }
    D.sort((a, b) => a[0] - b[0]); for (const [, f] of D) f();
  },
  star(st, s, t) { const c = Quill.raw(ctx), [x, y] = CH.at(s.x, s.z, CH.road(s.x) - s.up - s.h), q = s.got ? (s.got += 0.016) / 0.24 : 0; c.save(); c.translate(x, y - q * 26 + Math.sin(t * 3 + s.x) * 4); c.scale((1 + q * 0.5) * (0.62 + 0.38 * Math.abs(Math.cos(t * 2.4 + s.x * 0.01))), 1 + q * 0.5); c.globalAlpha = Math.max(0, 1 - q); FILM.put('star', 0, 0); c.restore(); void st; },
  shadow(x, y, w, h, a = 0.34) { const c = Quill.raw(ctx); c.fillStyle = `rgba(28,16,30,${a})`; c.beginPath(); c.ellipse(x, y, w, h, 0.06, 0, 6.3); c.fill(); },
  // the edge of a hole a car has made: torn card, or splintered glass
  HOLE: [-64, 4, -60, -40, -76, -46, -54, -66, -30, -70, -34, -110, -10, -128, 14, -112, 24, -76, 44, -90, 40, -60, 66, -50, 58, -26, 70, 0],
  item(st, o, t, D) {
    const c = Quill.raw(ctx), rd = CH.road, put = FILM.put, y = rd(o.x), k = o.t, at = z => CH.at(o.x, z, y), fall = (1 - o.down) ** 2 * 900, near = (z, f) => D.push([z, f]), line = (p, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
    if (k === 'wall') {   // down it comes on two ropes; every car leaves a hole of its own shape
      near(o.n === 9 || o.n === 8 ? 0 : -0.05, () => {
        const top = { 8: 560, 9: 900 }[o.n] || 300, H = this.HOLE, X = o.x - 46, Y = y - 12 - fall, hole = z => { const u = clamp((z * 150 + 12) / 184, 0.12, 0.88) * 240; for (let i = H.length - 2; i >= 0; i -= 2) c[i === H.length - 2 ? 'moveTo' : 'lineTo'](u + H[i], H[i + 1]); c.closePath(); };
        c.save(); c.transform(92 / 240, 184 / 240, 0, 1, X, Y); if (o.n < 8) for (const q of [40, 200]) put('chrope', q, 4 - top); c.save(); if (o.holes.length) { c.beginPath(); c.rect(-20, -960, 280, 1040); for (const z of o.holes) hole(z); c.clip('evenodd'); } put('wall' + o.n + (o.n === 8 && o.x < 50000 ? 's' : ''), 0, 0); c.restore();
        for (const z of o.holes) { c.beginPath(); hole(z); c.lineJoin = 'round'; c.strokeStyle = o.n === 8 ? 'rgba(236,246,240,0.9)' : '#efe3c8'; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#2f2224'; c.lineWidth = 1.7; c.stroke(); } c.restore();
      }); return;
    }
    if (k === 'glass') {   // two carry it over from the near pavement
      const m = o.hit ? 'b' : 'a', a = at(-0.03), b = at(1.03), h = o.hit ? -Math.abs(Math.sin(t * 9)) * 8 : 0; const u = (1 - o.down) ** 2 * (1 + 2 * o.down), dx = u * 92, dy = u * 172 - (u > 0.01 ? Math.abs(Math.sin(t * 13)) * 5 : 0); a[0] += dx; b[0] += dx; a[1] += dy; b[1] += dy; near(-0.03 + u * 1.2, () => { put('porter0' + m, a[0] - 6, a[1] + h, { s: 1.3 }); if (!o.hit) { c.save(); c.transform(0.86, 1.62, 0, 1, a[0] + 4, a[1] - 22 + Math.sin(t * 9) * 3); put('pane', 0, 0, { s: 0.94 }); c.restore(); } }); near(1.04 + u * 1.2, () => put('porter1' + m, b[0] + 8, b[1] + 4 + h, { s: 1.4 })); return;
    }
    if (k === 'wash') { near(-0.06, () => { const a = at(-0.07); put('clothpole', a[0], a[1]); }); near(1.07, () => { const b = at(1.07), a = at(-0.07); put('clothpole', b[0], b[1]); c.save(); c.transform((b[0] - a[0]) / 200, (b[1] - a[1]) / 200, 0, 1, a[0], a[1] - 230); c.strokeStyle = 'rgba(60,44,40,0.9)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(100, 26, 200, 0); c.stroke(); for (let i = 0; i < 4; i++) { c.save(); c.translate(13 + i * 46, 6 + Math.sin(i + 0.8) * 4); c.transform(1, 0, Math.sin(t * 3 + i) * 0.05, 1, 0, 0); put('linen' + (i + o.i) % 4, 0, 0); c.restore(); } c.restore(); }); return; }
    if (k === 'posts' || k === 'post') { const zs = k === 'post' ? [o.z] : [0.02, 0.18, 0.34, 0.5, 0.66, 0.82, 0.98]; zs.forEach((z, i) => near(z, () => { const q = at(z); if (!o.rope) return put('post', q[0], q[1]); put('brass', q[0], q[1]); if (i < 6) { const n = at(zs[i + 1]); for (const [w, l] of [['#4a1420', 9.5], ['#a8283a', 6.4], ['rgba(240,150,130,0.55)', 1.7]]) { c.strokeStyle = w; c.lineWidth = l; c.beginPath(); c.moveTo(q[0], q[1] - 56); c.quadraticCurveTo((q[0] + n[0]) / 2, (q[1] + n[1]) / 2 - 28, n[0], n[1] - 56); c.stroke(); } } })); return; }
    if (k === 'gate') {   // three blocks across the road, let down on ropes: thin gaps between them
      const z = [0, ...o.g.flatMap(g => [g - 0.1, g + 0.1]), 1], N = z.length / 2, h = { truck: 170, cont: 150, shelf: 180, chim: 160 }[o.n];
      for (let i = 0; i < N; i++) { const a = z[i * 2] - (i ? 0 : 0.04), b = z[i * 2 + 1] + (i === N - 1 ? 0.04 : 0); near(b, () => { const [X, Y] = CH.at(o.x - o.l / 2, b, y); this.shadow(X + o.l / 2, Y, o.l * 0.54, 13); if (o.down < 1) for (const q of [40, o.l - 40]) put('chrope', X + q, Y - fall - h); FILM.box(X, Y - fall - (o.n === 'truck' ? 22 : 0), o.l, b - a, h - (o.n === 'truck' ? 22 : 0), { col: { chim: '#a5583f', shelf: '#7f5546' }[o.n] || ['#a8503c', '#4b7472', '#c08c3c'][i], kind: { cont: 'cont', shelf: 'shelf', chim: 'chim' }[o.n] || 0, rib: o.n === 'cont' ? 22 : 0, word: o.n === 'truck' ? ['EGGS', 'MILK', 'PIES'][i] : o.n === 'cont' ? ['CARGO', 'TEA', 'FRAGILE'][i] : '' }); if (o.n === 'truck') for (const q of [40, 84, o.l - 40]) put('trans', X + q, Y - fall + 3); }); }
      if (o.down > 0.6) o.g.forEach(g => near(g - 0.12, () => { const [X, Y] = CH.at(o.x - o.l / 2 - 120, g, y), u = (t * 1.3) % 1; c.lineJoin = 'miter'; for (const q of [0, 34, 68]) { const x = X - 40 + q + u * 26; line([x, Y - 11, x + 17, Y, x, Y + 11], 6, `rgba(244,232,200,${0.85 - u * 0.6})`); } c.lineJoin = 'round'; })); return;
    }
    if (k === 'cont') { near(o.z + o.w, () => { const b = Math.min(1.1, o.z + o.w), a = Math.max(-0.1, o.z - o.w), [X, Y] = CH.at(o.x - o.l / 2, b, y); this.shadow(X + o.l / 2, Y, o.l * 0.54, 14); FILM.box(X, Y, o.l, b - a, o.h, { kind: 'cont', col: ['#a8503c', '#4b7472', '#c08c3c', '#4f5f78'][o.i % 4], rib: 24, word: ['HEAVY', 'CARGO', 'STEEL'][o.i % 3] }); }); return; }
    if (k === 'hook') { near(o.z + o.w, () => { const [X, Y] = CH.at(o.x - 75, o.z + o.w, y), a = Math.cos(st.t * 1.5 + o.ph) * 0.06; this.shadow(X + 75, Y, 90, 14, 0.45); c.save(); c.translate(X + 75, Y - 900); c.rotate(a); c.translate(-X - 75, -Y + 900); line([X + 75, Y - 380, X + 75, Y - 1400], 6, '#2f2a30'); line([X + 76, Y - 380, X + 76, Y - 1400], 1.6, '#8a847c'); FILM.box(X, Y - 28, 150, 0.24, 112, { kind: 'cont', col: '#8a4f5e', rib: 20 }); put('chblock', X + 65, Y - 156); c.restore(); }); return; }
    if (k === 'works') { near(o.z, () => { const [X, Y] = at(o.z); put('works', X, Y); if (Math.sin(t * 9) > 0) Lumen.lamp(X - 58, Y - 40, 90, '#ffb03a', 0.8); }); return; }
    if (k === 'bed') { near(o.z, () => { const [X, Y] = at(o.z), i = o.z < 0.5 ? 0 : 1, s = o.sq ? Math.exp(-o.sq * 4) * Math.cos(o.sq * 20) : 0; put('bed' + i, X, Y); put('mattress' + i, X, Y - 24, { sy: 1 - s * 0.36 }); }); return; }
    if (k === 'barrel') { near(o.z, () => { const u = o.air || 0, [X, Y] = at(o.z), h = Math.abs(Math.sin(o.k * 5)) * 60; if (o.fly) { const q = o.fly; if (q < 1.2) put('barrel', X + q * 700, Y - 34 - q * 560 + q * q * 700, { rot: q * 14, s: 1.05 }); return; } const a = o.a0 || [0, 0, 0], A = CH.at(...a), x = u < 1 ? A[0] + (X - A[0]) * u : X, yy = u < 1 ? A[1] + (Y - 34 - A[1]) * u - Math.sin(u * 3.14) * 120 : Y - 34 - h; this.shadow(X, Y, 40, 9); put('barrel', x, yy, { rot: -o.x / 34, s: 1.05 }); }); return; }
    if (k === 'oil') { near(-0.5, () => { const [X, Y] = at(o.z), u = o.air || 0; if (u < 1) { const A = CH.at(...(o.a0 || [0, 0, 0])); put('oil', A[0] + (X - A[0]) * u, A[1] + (Y - A[1]) * u - Math.sin(u * 3.14) * 120, { s: 0.24, sy: 1.6, rot: u * 5 }); } else put('oil', X, Y, { s: 1.1 }); }); return; }
    if (k === 'pigeons') { near(o.z, () => { for (let i = 0; i < 7; i++) { const [X, Y] = CH.at(o.x + (i * 53) % 130 - 60, o.z + ((i * 37) % 30 - 15) / 100, rd(o.x)); this.shadow(X, Y, 15, 3.4); put('pigeon0', X, Y - 12 - Math.abs(Math.sin(t * 7 + i * 2)) * 5, { flip: i & 1 }); } }); return; }
    const [X, Y] = at(o.z), S = { cable: 1.02, mixer: 1, chims: 1.05, wtank: 1.02, hut: 1.1, pillar: 1 }[k] || 1.12; near(o.z, () => {
      if (o.x < CH.WALL) line([X, Y - o.h * 0.8, X, Y - 900], 1.8, 'rgba(236,222,196,0.75)'); if (k === 'hut') this.shadow(X + 8, Y, o.l * 0.56, 13);   // (in the studio everything hangs on a string)
      put(k === 'hut' ? 'stairhut' : k, X, Y + (k === 'cable' ? 2 : 0) + (o.x < CH.WALL && o.f ? -Math.abs(Math.sin(t * 7 + o.i)) * 6 : 0), { s: S, rot: k === 'cable' ? Math.atan2(rd(o.x + 90) - rd(o.x - 90), 180) : 0 }); if (k === 'hut') { c.save(); c.translate(X - 98, Y - 28); FILM.stripes(c, 0, 0, 196, 26); line([0, 0, 196, 0], 2, '#2a1c1a'); line([0, 26, 196, 26], 2, '#2a1c1a'); c.restore(); }
    });
  },

  /* ----- the cars ----- */
  // Whoever is behind the van or a cable car still shows through it, faintly, or that player would lose sight of the own car.
  // [how far in front it stands, how much of it shows] of the thing that hides h, eased in and out
  behindWhat(st, h) {
    let z = -1; const v = st.van, [X] = CH.at(h.x, h.z, h.y), hid = (x, z0, y) => { const [q] = CH.at(x, z0, y); return z0 > h.z && Math.abs(q - X + 6) < 138; }; if (!h.out && st.flow === 'drive') { if (st.mag <= 1.3 && v.k < 3 && hid(v.x, v.z, v.y)) z = v.z; for (const o of st.ob) if ((o.t === 'cable' || o.t === 'mixer') && !o.hit && Math.abs(o.x - h.x) < 300 && hid(o.x, o.z, CH.road(o.x))) z = Math.max(z, o.z); }
    if (z >= 0) h.cz = z; h.cov = clamp((h.cov || 0) + (z >= 0 ? 0.09 : -0.12), 0, 1); return h.cov > 0 ? [h.cz + 0.0005, h.cov * 0.62] : null;
  },
  paintCar(st, h, t, faint = 0) {
    const c = Quill.raw(ctx), put = FILM.put, show = st.flow === 'show', [x0, y0] = show ? [h.px, h.py] : CH.at(h.x, h.z, h.y), s = show ? h.sc : 0.94 + h.z * 0.16, g = show || st.flow === 'leap' ? 0 : CH.gap(h.x) ? 0 : CH.road(h.x) - CH.up(h.x, h.z) - h.y; if (!faint && !show && st.flow === 'drive' && !CH.gap(h.x) && !h.out) this.shadow(x0 + 6, y0 + g, 112 * s * (1 - clamp(g / 700, 0, 0.5)), 15 * s, 0.42 - clamp(g / 900, 0, 0.24));
    if (faint) c.globalAlpha = faint; else if (h.safe > 0 && h.stun <= 0 && !h.out && Math.sin(t * 34) > 0.5) c.globalAlpha = 0.72; c.save(); c.translate(x0, y0); if (h.chute) { c.rotate(Math.sin(t * 2.4) * 0.09); put('chute' + h.id, 0, 0); }
    c.scale(s, s); const sq = h.land * 0.12, sp = h.spin > 0 ? Math.cos(h.spin * 6.283) : 1; c.rotate(h.slope + (h.stun > 0 ? Math.sin(t * 30) * 0.05 : 0)); c.scale((sp >= 0 ? Math.max(0.24, sp) : Math.min(-0.24, sp)) * (show && h.id ? -1 : 1), 1); const T = h.tilt, lift = T * 30, bob = h.on ? Math.sin(t * 31 + h.id * 2) * 1.1 : -5, W2 = (x, y, q) => put('cwheel', x, y, { rot: h.wh % 6.283, s: q });
    // the far wheels stay down; the near ones come up when it leans
    if (T > 0.05) { for (const x of [-52, 64]) W2(x, -20, 0.92); c.save(); c.translate(0, -lift * 0.5); put('belly', 2, 0, { sy: 0.4 + T * 0.7 }); c.restore(); } else for (const x of [-50, 66]) { c.fillStyle = '#1d171c'; c.beginPath(); c.ellipse(x, -22, 17, 17, 0, 0, 6.3); c.fill(); }
    c.save(); c.translate(0, -lift + bob + sq * 40); c.scale(1 + sq, (1 - sq) * (1 - T * 0.1)); put('carB' + h.id, 0, 0); h.pals.forEach((k, i) => this.pal(k, -82 + i * 15, -64 - (i & 1) * 9 + Math.sin(t * 17 + i * 2) * 2, t));
    { const p = G.players[h.id], w = Math.sin(t * 19 + h.id) * 1.4, won = show && st.end > 2.7, air = !h.on, y = won ? -50 - Math.abs(Math.sin(st.end * 5 + h.id)) * 40 : -41; p.hide = false; Lens.hero(h.id, won ? 0 : -8, y, { s: 2, face: 1, vx: 0, vy: 0, air: won, hands: won ? [[-13, -30], [14, -31]] : h.stun > 0 ? [[-13, -28], [14, -28]] : [[13, -14 + w], [21, -17 - w]], mood: won ? 'happy' : h.chute ? 'scared' : h.stun > 0 ? '' : air ? 'wow' : h.smash > 0.3 ? 'happy' : T > 0.3 ? 'scared' : 'fierce', stun: h.stun > 0.05, rot: won ? 0 : clamp(-h.vz * 0.05, -0.1, 0.1) }); p.hide = true; }
    put(FILM.face('carF' + h.id, (sp < 0) !== !!(show && h.id)), 0, 0); c.restore(); for (const x of [-58, 58]) W2(x, -19 - lift * 1.15, 1); if (faint) { c.restore(); c.globalAlpha = 1; return; }
    if (h.on && !show && st.v > 300) for (let i = 0; i < 3; i++) { const q = (t * 4 + i * 0.33) % 1; c.globalAlpha = 0.34 * (1 - q); c.drawImage(softPuff('rgba(196,180,162,0.9)'), -128 - q * 80, -34 - q * 22 - i * 4, 34 + q * 34, 26 + q * 26); } c.restore(); c.globalAlpha = 1; if (st.part === 4 || st.part === 1 && st.X > CH.TUN[0] - 300 || st.part === 2 && st.X < CH.TUN[1]) { FILM.beam(x0 + 104 * s, y0 - 40 * s, h.slope + 0.05, 420, '#fff0b8', 0.2, 0.22); Lumen.lamp(x0 + 170, y0 - 20, 210, '#ffe9b0', 0.55); }
  },
  // who came along for the ride
  pal(k, x, y, t) { FILM.put(FILM.bit(k === 'bear' || k === 'gnome' || k === 'chick' ? k : 'hat', 0), x, y - 22, { rot: Math.sin(t * 9 + x) * 0.08 }); },
  van(st, t) {
    const c = Quill.raw(ctx), put = FILM.put, v = st.van, [x, y0] = CH.at(v.x, v.z, v.y), up = st.flow === 'leap' ? 0 : v.up, y = y0 - up, s = 0.96 + v.z * 0.14, gp = CH.gap(v.x), hang = up > 30 || st.flow === 'leap', sway = hang ? Math.sin(t * 2.1) * 0.08 : 0; if (st.boom) return; if (!gp && !hang) this.shadow(x + 8, y0 + v.hop, 150 * s, 17);
    const slope = hang ? sway : Math.atan2(CH.road(v.x + 80) - CH.road(v.x - 80), 160), k = v.k, W2 = (q, r) => put('cwheel', q, -22, { rot: st.X / 23 % 6.283, s: r }); c.save(); c.translate(x, y); c.scale(s, s); c.rotate(gp ? -0.08 : slope); c.fillStyle = '#1d171c'; for (const q of [-74, 94]) { c.beginPath(); c.ellipse(q, -24, 20, 20, 0, 0, 6.3); c.fill(); } const b = Math.sin(t * 27) * 1.3; c.save(); c.translate(0, b); put('vanS', 0, 0); if (k < 3) put('vanB', 0, 0, k === 2 ? { sy: 0.72 } : {}); put('idol', -34, -36, { s: k < 3 ? 1 : 1.1 }); put('mag0', 86, -78 + Math.sin(t * 13) * 2); put('vanF' + k, 0, 0); const thr = v.thr > 0.4; put(thr || st.sq && Math.sin(t * 14) > 0 ? 'mag1a' : 'mag1b', k === 0 ? -150 : -122, -96 + Math.sin(t * 11) * 3, { flip: true, s: 1.02 }); if (k >= 2) for (let i = 0; i < 3; i++) { const u = (t * 1.3 + i / 3) % 1; c.globalAlpha = 0.5 * (1 - u); c.drawImage(softPuff('rgba(70,60,70,0.9)'), 60 - u * 170, -150 - u * 90, 60 + u * 60, 60 + u * 60); } c.globalAlpha = 1; c.restore(); for (const q of [-82, 86]) W2(q, 1.2); c.restore();
    // the helicopter: a rope down to the magnet, two rotors that blur
    if (st.mag) {
      const e = Math.min(1, st.mag / 1.3), mx = x, my = (k < 3 ? y - 196 * s : y - 150 * s) - (1 - e) * 520, hx = mx + 40 - (1 - e) * 500 + Math.sin(t * 1.3) * 14, hy = my - 330; c.lineCap = 'round'; for (const [w, q] of [[6, '#2a2226'], [2.4, '#a59a8c']]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(hx + 20, hy + 60); c.lineTo(mx, my - 54); c.stroke(); } put('magnet', mx, my, { rot: sway }); put('heli', hx, hy, { rot: 0.07 + Math.sin(t * 1.7) * 0.03 });
      const w = Math.cos(t * 46) * 300, q = t * 40; c.strokeStyle = 'rgba(42,32,38,0.72)'; c.lineWidth = 8; c.beginPath(); c.moveTo(hx + 20 - w, hy - 132); c.lineTo(hx + 20 + w, hy - 120); c.stroke(); c.fillStyle = 'rgba(206,204,200,0.16)'; c.beginPath(); c.ellipse(hx + 20, hy - 126, 310, 26, 0.02, 0, 6.3); c.fill(); c.lineWidth = 5; c.beginPath(); c.moveTo(hx - 240 - Math.cos(q) * 46, hy - 88 - Math.sin(q) * 46); c.lineTo(hx - 240 + Math.cos(q) * 46, hy - 88 + Math.sin(q) * 46); c.stroke(); FILM.beam(hx + 120, hy + 30, 1.25 + Math.sin(t) * 0.12, 700, '#eaf2ff', 0.2, 0.2); if (Math.sin(t * 8) > 0) Lumen.lamp(hx - 236, hy - 130, 120, '#ff5a4a', 0.9);
    }
  },
  bit(q) { const a = clamp((q.end - q.t) / 0.3, 0, 1); if (q.k === 'star') return FILM.put('star', q.x, q.y, { s: q.s * 0.85, rot: q.r, a }); if (q.k === 'pigeon') return FILM.put('pigeon' + (Math.sin(q.t * 40 + q.i) > 0 ? 0 : 1), q.x, q.y, { s: q.s * 1.1, a, flip: q.vx < 0 }); FILM.put(FILM.bit(q.k, q.i), q.x, q.y, { s: q.s, rot: q.r, a }); },

  /* ----- in front of it all ----- */
  front(st, t, L, R) {
    const see = (a, b) => b > L && a < R, rd = CH.road, put = FILM.put;
    if (L < CH.WALL) { const S0 = Math.min(st.X, CH.BURST), y = 1500 + 274; for (const [k, x, s, f] of [['op', -400, 1.8, true], ['boss', -190, 1.9, false], ['slate', 70, 1.7, false], ['peep3' + 'ab'[(t * 5 | 0) & 1], 330, 1.7, false], ['sparky', 560, 1.7, true], ['lamp', 740, 1.5, true]]) if (see(S0 + x - 160, S0 + x + 160)) put(k, S0 + x, y + (k === 'boss' && st.X > CH.BURST - 1300 ? -Math.abs(Math.sin(t * 12)) * 12 : 0), { s, flip: f }); }
    if (see(CH.WALL + 200, CH.TUN[0])) for (let i = Math.max(0, Math.floor((L - 8100) / 520)); 7760 + i * 520 < Math.min(R + 200, 23400); i++) { const x = 7760 + i * 520, y = rd(x - 60) + 256, m = (i * 5) % 4; if (m === 0) { put('tub', x - 40, y, { s: 1.3 }); put('postbox', x + 64, y - 6, { s: 1.3 }); } else if (m === 1) put('op', x, y, { s: 1.6, flip: i & 1 }); else if (m === 2) { put('sparky', x - 46, y, { s: 1.5, flip: true }); put('lamp', x + 60, y, { s: 1.35, flip: true }); } else put('slate', x, y, { s: 1.5 }); }
    if (see(25300, 42200)) for (let x = Math.max(25480, Math.ceil(L / 260) * 260); x < Math.min(R, 42200); x += 260) if (!(x > 39300 && x < 41360)) put('bollard', x, 2400 + 214, { s: 1.1 });
    if (see(42300, 54700)) for (let i = Math.max(0, Math.floor((L - 42900) / 640)); 42700 + i * 640 < Math.min(R + 200, 54400); i++) { const x = 42700 + i * 640; if (x > 45900 && x < 47400 || x > 50300 && x < 51800) continue; put('counter' + i % 4, x, rd(x) + 236, { s: 1.1 }); }
  },

  /* ----- the cinema ----- */
  paintShow(st, t, V) {
    const c = Quill.raw(ctx), put = FILM.put, X = CH.SHOW, Y = 2400, e = st.end, sy = Y - 640, sw = 560, sh = 470, rip = st.rip || 0; void V;
    // the film on the screen, and the hole in it
    c.save(); c.beginPath(); c.rect(X - sw - 4, sy - 4, sw * 2 + 8, sh + 8); c.clip(); const off = (e * 130) % 1400; put('chfilm', X - sw - off, sy); put('chfilm', X - sw + 1399 - off, sy);
    if (e < 1.5) { const u = e / 1.5; for (const id of [1, 0]) { c.save(); c.translate(X - 330 + u * (id ? 390 : 270), sy + 300 - Math.sin(u * 2.2) * 190 + id * 46); c.rotate(-0.24 + u * 0.3); c.scale(0.5 + u * 0.3, 0.5 + u * 0.3); put('carB' + id, 0, 0); const p = G.players[id]; p.hide = false; Lens.hero(id, -8, -41, { s: 2, face: 1, vx: 0, vy: 0, air: false, hands: [[13, -14], [21, -17]], mood: 'wow' }); p.hide = true; put('carF' + id, 0, 0); for (const x of [-58, 58]) put('cwheel', x, -19); c.restore(); } c.globalCompositeOperation = 'color'; c.fillStyle = '#b8a080'; c.fillRect(X - sw - 4, sy - 4, sw * 2 + 8, sh + 8); c.globalCompositeOperation = 'source-over'; }
    c.fillStyle = 'rgba(40,24,20,0.45)'; for (let i = 0; i < 5; i++) { const q = hash(i, (t * 14) | 0); c.fillRect(X - sw + q % 1120, sy, 1.3, sh); c.beginPath(); c.arc(X - sw + (q * 7) % 1120, sy + (q * 3) % sh, 1.6 + q % 3, 0, 6.3); c.fill(); }
    if (rip) { put('rip', X, sy + sh - 160, { s: Math.min(1, rip * 5) }); if (e > 3.1) { c.globalAlpha = clamp((e - 3.1) * 3, 0, 1); for (const s of [-1, 1]) FILM.word(c, s < 0 ? 'THE' : 'END', X + s * 408, sy + 146, 72, '#fffaf0', '#3a2a24', 12); c.globalAlpha = 1; } } c.restore(); Lumen.lamp(X, sy + 220, 760, rip ? '#ffd8b8' : '#fff0d0', 0.7);
    // the house round it, with people in the boxes; the lamps along the stage
    put('hall', X + 1, Y); put('hall', X - 1, Y, { flip: true }); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const x = X + s * 830, y = Y - 330 - i * 260; for (let k = 0; k < 3; k++) put('fan' + (k * 3 + i + (s > 0 ? 4 : 0)) % 8 + (rip && Math.sin(t * 9 + k * 2) > 0 ? 'a' : 'b'), x - 58 + k * 58, y + 14, { s: 1.4 }); put('balcony', x, y + 20); Lumen.lamp(x, y - 40, 220, '#ffb87a', 0.6); } for (let i = 0; i < 17; i++) Lumen.lamp(X - 800 + i * 100, Y + 20, 90, '#ffe2a0', 0.45);
    for (const a of [-1, 1]) FILM.beam(X + a * 740, Y - 900, 1.571 + a * (0.56 + Math.sin(t * 0.9 + a) * 0.1), 1250, '#fff2d0', 0.13, 0.18); Lumen.mark(); if (e > 1.45) { for (const h of [...st.P].sort((a, b) => b.id - a.id)) this.paintCar(st, h, t); }
    // the reel comes down between them, and the magpies hang from the cords of the curtain
    if (e > 2) {
      const u = clamp((e - 2) / 0.9, 0, 1), y = Y - 780 + u * u * 640 - (u >= 1 ? Math.abs(Math.sin((e - 2.9) * 5)) * 26 * Math.exp(-(e - 2.9)) : 0); { const d = 150 * (1 - Math.min(1, u * 1.5)) ** 2; c.save(); c.beginPath(); c.rect(X - 120, Y - 200, 240, 212); c.clip(); put('plinth', X, Y + 2 + d); c.restore(); } /* (its stand comes up through the stage) */ c.lineCap = 'round'; for (let i = 0; i < 10; i++) { const a = i * 0.628 + t * 0.7; c.strokeStyle = 'rgba(255,236,170,0.32)'; c.lineWidth = 8; c.beginPath(); c.moveTo(X + Math.cos(a) * 84, y - 80 + Math.sin(a) * 84); c.lineTo(X + Math.cos(a) * 126, y - 80 + Math.sin(a) * 126); c.stroke(); } put('idol', X, y + 14, { s: 1.75, rot: (1 - u) * 5 }); Lumen.lamp(X, y - 90, 330, '#ffe27a', 0.8);
      for (const [k, x, q] of [['mag0', -560, 0.1], ['mag1b', 575, -0.1]]) { for (const [w, col] of [[7, '#5a3410'], [4.4, '#d9a441']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(X + x, sy - 90); c.lineTo(X + x, sy + 70); c.stroke(); } put(k, X + x, sy + 130 + Math.sin(t * 2 + x) * 5, { rot: 3.14 + q + Math.sin(t * 2 + x) * 0.1, s: 1.3 }); }
    }
    for (const q of st.bits) this.bit(q); // the audience, from behind
    for (let r = 0; r < 3; r++) for (let i = -9; i < 10; i++) { const up = rip > 0.2 ? Math.abs(Math.sin(t * 8 + i * 2.1 + r)) * 20 : 0; put('aud' + hash(i + 20, r) % 6, X + (i + (r & 1) * 0.5) * 104 + (r * 31) % 40, Y + 122 + r * 60 - up, { flip: hash(i, r + 7) & 1 }); }
    for (const f of st.fl) { const k = 1 - f.t / 0.3; c.fillStyle = `rgba(255,252,240,${k})`; for (let i = 0; i < 4; i++) { c.save(); c.translate(f.x, f.y); c.rotate(i * 0.785); c.fillRect(-46 * k, -3 * k, 92 * k, 6 * k); c.restore(); } c.beginPath(); c.arc(f.x, f.y, 15 * k, 0, 6.3); c.fill(); Lumen.lamp(f.x, f.y, 180, '#ffffff', k); }
  },

  drawTop() {
    const st = G.mst, t = G.clock, V = Cam.view(), c = Quill.raw(ctx); if (st.flow === 'drive' && !st.cut || st.flow === 'leap') { c.strokeStyle = 'rgba(255,248,230,0.16)'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 14; i++) { const v = 0.8 + (i * 0.618 % 1) * 0.9, x = V.x + (((i * 0.7549 % 1 * V.w - t * 1500 * v) % V.w) + V.w) % V.w, y = V.y + (i * 0.5698 % 1) * V.h; c.moveTo(x, y); c.lineTo(x + 80 * v, y); } c.stroke(); }
    if (st.veil > 0) { c.globalAlpha = st.veil; c.fillStyle = st.veilCol; c.fillRect(V.x - 900, V.y - 900, V.w + 1800, V.h + 1800); c.globalAlpha = 1; } if (st.cut) MODES.stuntfall.clap(st, V);
  },
  hud() {
    const st = G.mst; HUD.count(0, c => { FILM.star(c, '#7a4410', null, 13); FILM.star(c, '#ffd447', null, 10.5); }, st.got, st.all); if (G.mode !== 'play' || st.cut || st.flow !== 'drive') return; const at = h => { const [X, Y] = CH.at(h.x, h.z, h.y); return [X, Y - (G.introT > 0 ? 180 : 150)]; /* (over the name tags) */ }, P = (h, w, s) => HUD.prompt(h.id, w, s, { at: at(h) }), help = st.tries > 1;
    for (const h of st.P) {
      if (h.out) continue; const p = this.plan(st, h.id); if (st.sq) { const s = h.z < st.van.z ? 1 : -1; HUD.prompt(h.id, s > 0 ? 'down' : 'up', h.push ? 'Push!' : 'Squeeze!', { at: at(h), flip: 162, under: s < 0 }); continue; } /* (the near one's under the car: above it, it would lie on the other's face) */ if (st.X > 72640) { if (h.x > 72900) P(h, 'act', 'Jump together!'); continue; }
      if (st.X > 800 && st.X < 1500) { P(h, h.id ? 'up' : 'down', 'Steer'); continue; } const o = p.near; if (o && o.t === 'gate' && (st.X < 34000 || help) && h.tilt < 0.5) { P(h, 'act', 'Hold: two wheels!'); continue; } if (o && o.h < 80 && o.t !== 'oil' && (st.X < 20000 || help) && o.x - h.x < 420 && h.on) { P(h, 'act', 'Hop!'); continue; } if (h.on) for (const [a] of CH.GAPS) if (a - h.x > 0 && a - h.x < 330 && (st.X < 61000 || help)) P(h, 'act', 'Hop!');
    }
    if (st.far > 0.72 && !st.sq) HUD.point(...(([x, y]) => [Math.min(x, Cam.view().x + Cam.view().w - 60), y - 230])(CH.at(st.van.x, st.van.z, st.van.y)), { text: 'Getting away!' });
  },
});

STUDIO.defs.takeone = {
  name: 'Car Chase, Take One', drawn: true, noTiles: true, recordName: 'Car Chase, Take One 2', world: 35, kind: 'team', mode: 'takeone', big: true, ownStep: true, noFalls: true, outfit: 'w36chase',
  scenes: ['w36hill', 'w36dock', 'w36roof'],
  cam: { zoom: 0.72, min: 0.72, look: 0, pad: [60, 60], y: 0.5, leash: false },
  act: { label: 'hop' },
  legend: { pip: '<kbd>W</kbd><kbd>S</kbd> steer <kbd>A</kbd><kbd>D</kbd> speed', bo: '<kbd>↑</kbd><kbd>↓</kbd> steer <kbd>←</kbd><kbd>→</kbd> speed', pad: 'stick steers,' },
  tip: 'Smash everything with a PROP tag, steer round the red and white stripes. Hold the hop to drive on two wheels.',
  medals: MODES.takeone.medals, switches: {}, signs: [],
  map: [...Array(47).fill('.'.repeat(2640)), '.'.repeat(22) + '12' + '.'.repeat(2616), ...Array(56).fill('.'.repeat(2640))],
};
