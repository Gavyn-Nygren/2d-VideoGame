/* Pip & Bo - 36-3 Stunt Double Fall (rebuilt Dec 2026): THE LONGEST FALL. One take, no cuts, from an airship to an airbag.

   Both heroes fall all the time. ◀ ▶ steer, ▲ spread (slower), ▼ dive (faster), hold the action = reach out: when both
   do they fly to each other and hold hands (st.link), and are one wide, heavy pair until somebody lets go. Pulling opposite
   ways while holding hands spins them like a windmill.
   What is in the way are rows (SF.ROWS), read from above:
     g  sugar glass: only the pair is heavy enough. A single hero lands on it and stands there until both hold hands
     s  real steel: through the gaps, and those are one hero wide. A bump is a bonk (dazed, then walk to the gap)
     t  thin floors, banners, washing: anybody goes through      w  planks: for a pair or a diver (▼)
   A safety wire keeps the two within 330 px of each other from top to bottom.

   The places, in the order they fall through them (st.flow): 'fall' = the sky, the cut-open tower (eleven storeys), its lift
   shaft (the lift comes down behind them), its front; 'slope' = the tower topples and they slide down its side while it
   falls (u = how far along it, z = how high above it); 'fly' = it hits the ground and throws them over the whole film set, slowly;
   'land' = the airbag, and the picture opens up: it was all a set.
   Only the lift and the crumbling end of the slope can catch them: "CUT!", and the film winds back to the last mark.
   Paintings: fall-art.js (FILM). Computer partner: js/cpu/levels/world36/stunt-double-fall.js, which reads plan(st, id). */
'use strict';

const SF = (() => {
  const C = 900, FL = 640, ROOF = 7000, SH = 14040, FA = 20440, END = 28120, R = [];
  const row = (y, k, o = {}) => R.push(Object.assign({ y, k, x0: C - 440, x1: C + 440 }, o, o.gaps ? { gaps: o.gaps.map(([x, h]) => [C + x, h || 58]) } : null, { to: (o.to || (o.gaps ? o.gaps.map(q => q[0]) : [0])).map(x => C + x) }));
  // the sky
  row(1100, 'g', { x0: C - 172, x1: C + 172, name: 'hatch' }); row(2560, 't', { x0: C - 430, x1: C + 430, name: 'banner', to: [-150, 150] }); row(3900, 'g', { x0: C - 330, x1: C + 330, name: 'pane' });
  // the tower: roof, then a floor under each of the eleven storeys
  const F = i => ROOF + (i + 1) * FL; row(ROOF, 'g', { name: 'roof' });
  row(F(0), 's', { gaps: [[-230, 66], [230, 66]] }); row(F(1), 't', { to: [-60, 60] }); row(F(2), 'g', { to: [-130] }); row(F(3), 's', { gaps: [[-280], [280]] }); row(F(4), 'g', { to: [60] }); row(F(5), 's', { gaps: [[0, 64]] });
  row(F(6), 't', { to: [-160, 160] }); row(F(7) - 212, 't', { to: [-60, 100] }); row(F(7), 'g', { to: [150] }); row(F(8), 's', { gaps: [[-230], [130]] }); row(F(9), 'g', { to: [-60] }); row(F(10), 's', { gaps: [[0, 74]], name: 'boiler' });
  // the lift shaft, 500 wide
  const S = (d, k, o = {}) => row(SH + d, k, Object.assign({ x0: C - 250, x1: C + 250 }, o));
  S(560, 's', { gaps: [[160, 64]] }); S(1040, 's', { gaps: [[-160, 64]] }); S(1500, 'w', { to: [-60, 60] }); S(1950, 's', { gaps: [[0, 62]] }); S(2420, 's', { gaps: [[-178], [178]] }); S(2900, 'g', { to: [40] }); S(3380, 's', { gaps: [[150]] }); S(3800, 's', { gaps: [[-150]] });
  S(4200, 'w', { to: [-90, 40] }); S(4580, 'g', { to: [0] }); S(5000, 's', { gaps: [[-178], [178]] }); S(5420, 's', { gaps: [[0]] }); S(5800, 'w', { to: [-50, 50] }); S(6120, 'g', { to: [0] }); S(6400, 't', { to: [-40, 40] });
  // the front of the house
  const O = (d, k, o) => row(FA + d, k, o);
  O(1000, 't', { name: 'wash', to: [-140, 150] }); O(1800, 's', { gaps: [[-160], [250]], name: 'scaf' }); O(2550, 's', { x0: C - 150, x1: C + 150, name: 'cradle', to: [-290, 290] }); O(3150, 'g', { name: 'sign', to: [0] }); O(4250, 's', { gaps: [[0, 60]], name: 'scaf' });
  O(5150, 't', { name: 'wash', to: [-200, 200] }); O(5600, 'g', { name: 'sign', to: [-90] }); O(6150, 's', { gaps: [[-240], [60]], name: 'scaf' }); O(6600, 's', { x0: C - 150, x1: C + 150, name: 'cradle', to: [-300, 300] });
  R.sort((a, b) => a.y - b.y);
  // things on the way: rows are floors, these are not
  const OB = [
    ['geese', 0, 1980, 1], ['geese', 0, 3260, -1], ['ball', -210, 5130], 
    ['chand', 0, ROOF + FL + 200], ['cake', 0, F(3)], ['dino', 20, F(4)], ['shark', 0, ROOF + 9 * FL + 330],
    ['awn', -300, FA + 520, 0], ['pole', 170, FA + 1330], ['awn', 300, FA + 2150, 1], ['wreck', 0, FA + 3300, 460], ['pole', -190, FA + 4720], ['pole', 200, FA + 4860], ['awn', -300, FA + 5380, 1],
  ].map(([t, x, y, n]) => ({ t, x: C + x, y, n }));
  // down the side of the toppling tower: u, what (h an open window, c a chimney pot, b something big: hold hands, l a beam: duck,
  // a an awning), n = how wide / which
  const DOWN = [[1000, 'h', 170], [1620, 'c'], [2220, 'b', 0], [2860, 'h', 200], [3400, 'a'], [4120, 'l'], [4640, 'h', 220], [5180, 'b', 1], [5720, 'c'], [6240, 'h', 200], [6720, 'l'], [7240, 'a'], [7980, 'b', 0], [8480, 'h', 230]];
  return {
    C, FL, ROOF, SH, FA, END, DECK: 5880, ROWS: R, OB, DOWN, cols: 540, rows: 960,
    fall: 405, wide: 262, dive: 660, side: 430, air: 0.62,
    U: 9000, FX: 11300, FY: 6860, GY: 6900, G: 356, v: 640, hop: 780, zg: 2000, BAG: 13840, TOP: 104,
    // the marks the film can wind back to
    CPS: [['fall', SH + 60], ['fall', SH + 1960], ['fall', SH + 3000], ['fall', SH + 4260], ['fall', SH + 5030], ['slope', 60], ['slope', 1780], ['slope', 3050], ['slope', 4800], ['slope', 6400], ['slope', 8120]],
    // how steep the tower still stands when they are u along it
    tilt(u) { const k = clamp(u / this.U, 0, 1); return 0.62 - 0.52 * k * k * (3 - 2 * k); },
    part(y) { return y < ROOF - 60 ? 0 : y < SH ? 1 : y < FA ? 2 : 3; },
    x0: y => (y > SH && y < FA ? C - 250 : y < ROOF || y >= FA ? C - 540 : C - 440), x1: y => (y > SH && y < FA ? C + 250 : y < ROOF || y >= FA ? C + 540 : C + 440),
    // how far down the water of a storey begins: the pool, the aquarium
    WATER: [[2, ROOF + 2 * FL + 246, F(2)], [9, ROOF + 9 * FL + 42, F(9)]],
  };
})();

defineOutfit('w36fall', {
  pip: [['vest', { col: '#4a3a34', trim: '#ffd447' }], ['belt', { col: '#c8943a' }], ['headband', { col: '#ffd447' }]],
  bo: [['vest', { col: '#23222c', trim: '#f4f0e4' }], ['bowtie', { col: '#5fd0b0' }], ['bowler', { col: '#23222c', band: '#5fd0b0' }]],
});

Object.assign(Sfx.extra, {
  sfReach() { this.noise(0.1, { f: 900, to: 2200, vol: 0.035 }); this.tone(330, 0.08, 'triangle', 0.025, 440); },
  sfLink() { [523, 784].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.06, null, i * 0.05)); this.noise(0.06, { f: 1600, to: 600, vol: 0.12 }); },
  sfLet() { this.tone(620, 0.1, 'triangle', 0.035, 380); this.noise(0.12, { f: 1400, to: 2600, vol: 0.04 }); },
  sfSmash(k = 1) { this.noise(0.5, { f: 6200, to: 1400, vol: 0.2 * k }); this.noise(0.16, { f: 1500, to: 300, vol: 0.2 * k }); for (let i = 0; i < 9; i++) this.tone(1500 + Math.random() * 2600, 0.12 + Math.random() * 0.2, 'triangle', 0.028, null, 0.02 + i * 0.035); this.tone(120, 0.2, 'sine', 0.12, 54); },
  sfTink() { this.tone(1900, 0.14, 'triangle', 0.05, 1700); this.tone(2600, 0.2, 'triangle', 0.024, null, 0.03); this.tone(200, 0.08, 'sine', 0.08, 120); },
  sfCrack() { for (let i = 0; i < 3; i++) this.noise(0.03, { f: 5200, to: 2600, vol: 0.09 }, i * 0.05); },
  sfBonk() { this.tone(210, 0.3, 'square', 0.055, 170); this.tone(523, 0.5, 'triangle', 0.06, 510); this.tone(1318, 0.4, 'triangle', 0.026, 1300, 0.01); this.noise(0.09, { f: 1300, to: 300, vol: 0.2 }); },
  sfBoards() { this.noise(0.3, { f: 1700, to: 200, vol: 0.24 }); for (let i = 0; i < 4; i++) this.tone(300 - i * 40, 0.06, 'square', 0.04, 120, i * 0.03); },
  sfCloth() { this.noise(0.28, { f: 700, to: 2600, vol: 0.12 }); this.noise(0.2, { f: 2600, to: 500, vol: 0.08 }, 0.12); },
  sfClear(n) { const f = 392 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, n || 0)] / 12); this.tone(f, 0.12, 'triangle', 0.045); this.tone(f * 2, 0.16, 'sine', 0.03, null, 0.05); this.noise(0.18, { f: 500, to: 3000, vol: 0.05 }); },
  sfStar(n) { const f = 880 * Math.pow(2, [0, 2, 4, 7, 9, 12][Math.min(5, n || 0)] / 12); this.tone(f, 0.07, 'triangle', 0.038); this.tone(f * 1.5, 0.1, 'triangle', 0.026, null, 0.04); },
  sfBoing() { this.tone(160, 0.36, 'triangle', 0.12, 620); this.tone(320, 0.2, 'sine', 0.05, 900, 0.03); },
  sfHonk() { for (const [d, f] of [[0, 340], [0.12, 300], [0.3, 380]]) { this.tone(f, 0.1, 'sawtooth', 0.045, f * 0.8, d); this.tone(f * 1.5, 0.08, 'square', 0.014, f * 1.2, d); } },
  sfSplash() { this.noise(0.5, { f: 900, to: 3000, vol: 0.18 }); this.tone(420, 0.2, 'sine', 0.08, 130); for (let i = 0; i < 4; i++) this.tone(300 + Math.random() * 200, 0.08, 'sine', 0.04, 700, 0.15 + i * 0.07); },
  sfPour() { this.noise(1.6, { f: 700, to: 1700, vol: 0.12 }); this.noise(1.2, { f: 2600, to: 1400, vol: 0.05 }, 0.1); },
  sfSplat() { this.noise(0.24, { f: 700, to: 160, vol: 0.28 }); this.tone(260, 0.16, 'sine', 0.09, 90); this.tone(180, 0.3, 'triangle', 0.07, 520, 0.08); },
  sfBones() { for (let i = 0; i < 9; i++) this.tone(620 + (i * 173) % 700, 0.06, 'square', 0.03, 400, i * 0.045); this.noise(0.2, { f: 1400, to: 500, vol: 0.09 }); },
  sfCrystal() { for (let i = 0; i < 14; i++) this.tone(1700 + (i * 397) % 2300, 0.24, 'triangle', 0.022, null, i * 0.03); this.noise(0.4, { f: 7000, to: 3000, vol: 0.1 }); },
  sfBoom() { this.noise(1.3, { f: 900, to: 50, vol: 0.34 }); this.tone(66, 0.9, 'sine', 0.2, 28); this.noise(0.5, { f: 3000, to: 400, vol: 0.12 }); },
  sfSnap() { this.tone(1200, 0.1, 'sawtooth', 0.05, 200); this.noise(0.12, { f: 4200, to: 900, vol: 0.2 }); this.tone(240, 0.5, 'sawtooth', 0.04, 90, 0.08); },
  sfLift() { this.tone(92, 0.4, 'sawtooth', 0.026, 100); this.noise(0.4, { f: 2600, to: 3400, vol: 0.04 }); },
  sfDing() { for (const [f, d] of [[1318, 0], [1046, 0.22]]) { this.tone(f, 0.7, 'triangle', 0.09, null, d); this.tone(f * 2, 0.4, 'sine', 0.03, null, d); } },
  sfSwing() { this.tone(300, 0.5, 'triangle', 0.06, 1100); this.noise(0.4, { f: 600, to: 2600, vol: 0.09 }); },
  sfGong() { this.tone(98, 1, 'triangle', 0.14, 92); this.tone(147, 0.8, 'square', 0.03, 140); this.noise(0.14, { f: 900, to: 200, vol: 0.24 }); },
  sfRumble() { this.noise(2.2, { f: 160, to: 70, vol: 0.3 }); this.tone(46, 2, 'sawtooth', 0.06, 34); for (let i = 0; i < 8; i++) this.noise(0.05, { f: 1600, to: 300, vol: 0.09 }, 0.2 + i * 0.22); },
  sfCreak() { this.tone(130, 0.9, 'sawtooth', 0.03, 84); this.tone(174, 0.7, 'sawtooth', 0.02, 110, 0.1); },
  sfSlide() { this.noise(0.24, { f: 1900, to: 2500, vol: 0.026 }); },
  sfHop() { this.tone(260, 0.16, 'triangle', 0.06, 560); this.noise(0.1, { f: 700, to: 1600, vol: 0.05 }); },
  sfCut() { this.noise(0.05, { f: 3000, to: 900, vol: 0.32 }); this.tone(150, 0.1, 'square', 0.09, 80); for (let i = 0; i < 14; i++) this.tone(300 + i * 60, 0.04, 'square', 0.014, 500 + i * 70, 0.16 + i * 0.045); },
  sfCrash() { this.noise(1.8, { f: 700, to: 40, vol: 0.4 }); this.tone(52, 1.4, 'sine', 0.26, 24); this.noise(0.9, { f: 2600, to: 300, vol: 0.16 }, 0.05); for (let i = 0; i < 8; i++) this.noise(0.06, { f: 2200, to: 500, vol: 0.09 }, 0.3 + i * 0.12); },
  sfBag() { this.noise(0.7, { f: 420, to: 90, vol: 0.34 }); this.tone(84, 0.4, 'sine', 0.18, 46); this.noise(1.2, { f: 1800, to: 700, vol: 0.07 }, 0.1); },
  sfWrap() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { this.tone(f, 0.22, 'triangle', 0.06, null, i * 0.11); this.tone(f / 2, 0.24, 'sawtooth', 0.02, null, i * 0.11); }); },
  sfRocket() { this.tone(400, 0.5, 'sine', 0.03, 1500); this.noise(0.5, { f: 1200, to: 4200, vol: 0.04 }); },
  sfPop() { this.noise(0.5, { f: 1300, to: 120, vol: 0.13 }); for (let i = 0; i < 5; i++) this.noise(0.04, { f: 4600, to: 3000, vol: 0.035 }, 0.14 + i * 0.06); },
});

/* ---------- the rules ---------- */
MODES.stuntfall = {
  medals: { bronze: 'Land on the airbag', goals: [{ key: 'stars', gold: 190, silver: 130, more: true, word: 'stars' }, { key: 'bonks', gold: 6, silver: 14, word: 'bonk', plural: 'bonks' }] },
  medalValues() { const s = G.mst; return { stars: s.got, bonks: s.bonks }; },
  stats() { const s = G.mst; return [['Stars', s.got + ' of ' + s.so.length], ['Bonks', '' + s.bonks], ['Takes', '' + (G.falls + 1)], ['Hand in hand', Math.round(s.held) + ' s']]; },

  setup(st) {
    FILM.scenes(); FILM.fallScenes(); const h = (id, x) => ({ id, x, y: 1100, vx: 0, vy: 0, on: null, stun: 0, wide: 0, dive: 0, reach: false, mag: 0, face: id ? -1 : 1, rot: 0, pole: null, cream: 0, wet: 0, hang: 0, u: 0, z: 0, vu: 0, vz: 0, hole: 0, duck: 0, hit: 0, land: 0, run: 0 });
    Object.assign(st, {
      flow: 'fall', t: 0, part: -1, got: 0, bonks: 0, held: 0, streak: 0, told: {}, cp: -1, tries: 0, cut: 0, veil: 0, veilCol: '#120e18', slowT: 0, look: '', mix: 1, cam: null, P: [h(0, SF.C - 96), h(1, SF.C + 96)], link: null,
      rows: SF.ROWS.map((r, i) => Object.assign({}, r, { i, dx: 0, hole: null, broke: 0, crack: [0, 0], shake: 0 })), ob: SF.OB.map((o, i) => Object.assign({}, o, { i, t0: o.t, k: 0, hit: 0, by: [0, 0], x0: o.x })), dn: SF.DOWN.map(([u, t, n], i) => ({ i, u, t, n: n || 0, hit: 0, by: [0, 0] })),
      so: this.strew(), bits: [], lift: null, boom: 0, edge: -900, topple: 0, crash: 0, bag: { x: SF.BAG, sq: 0 }, end: 0, fw: [], pour: [], lamps: 0, act: 0,
    });
    st.P[0].on = st.P[1].on = st.rows[0]; this.seat(st);
  },

  // the stars show the way: from what one row wants to what the next one wants
  strew() {
    if (!this._so) {
      const S = [], C = SF.C, put = (x, y) => S.push({ k: 'w', x: Math.round(x), y: Math.round(y) }), R = SF.ROWS.filter(r => r.name !== 'hatch'); let was = [C, C], y0 = 1100;
      // the sky has room: a ring, an arc, a ladder
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; put(C - 160 + Math.cos(a) * 62, 1640 + Math.sin(a) * 62); put(C + 160 + Math.cos(a) * 62, 1640 + Math.sin(a) * 62); } for (let i = 0; i < 5; i++) { put(C - 230 + i * 34, 4230 + i * 62); put(C + 230 - i * 34, 4230 + i * 62); put(C + 110 + Math.sin(i * 0.8) * 90, 5000 + i * 90); } for (let i = 0; i < 4; i++) { put(C - 210 + (i - 1.5) * 44, 4560 + Math.abs(i - 1.5) * 26); put(C, 6180 + i * 140); }
      for (const r of R) {
        const to = r.to.length > 1 ? r.to : [r.to[0], r.to[0]], one = r.to.length < 2 && was[0] === was[1], d = r.y - y0; if (r.y > SF.ROOF + 10 && d > 180 || r.y < 4000) for (const id of one ? [0] : [0, 1]) for (let i = 0; i < 3; i++) { const u = 0.42 + i * 0.2, k = clamp((u - 0.12) / 0.7, 0, 1), e = k * k * (3 - 2 * k), x = was[id] + (to[id] - was[id]) * e + (!one && Math.abs(was[id] - to[id]) + Math.abs(was[0] - was[1]) + Math.abs(to[0] - to[1]) < 30 ? (id ? 34 : -34) : 0), y = y0 + d * u; if (!S.some(q => Math.hypot(q.x - x, q.y - y) < 44)) put(x, y); }
        was = to; y0 = r.y;
      }
      // over the holes and the pots of the slope, and high over the awnings
      const T = SF.DOWN, su = (u, z) => S.push({ k: 'u', u, z }); for (const [u, t] of T) { if (t === 'h' || t === 'c') for (let i = -1; i < 2; i++) su(u + i * 86, 150 - i * i * 44); if (t === 'a') for (let i = 0; i < 6; i++) { const q = i / 5; su(u + 90 + q * 470, 70 + 200 * 4 * q * (1 - q) * 0.98); } if (t === 'l') for (let i = -1; i < 2; i++) su(u + i * 70, 22); if (t === 'b') for (const i of [-3, -2, -1]) su(u + i * 74, 34); }
      // and along the great flight
      const [x, y, vx, vy] = this.throw(); for (let i = 0; i < 13; i++) { const q = 0.45 + i * 0.29, X = x + vx * q, Y = y + vy * q + SF.G * q * q / 2, s = 74 * Math.sin(i * 0.55); put(X, Y + s); if (i % 2) put(X, Y - s); }
      this._so = S;
    }
    return this._so.map(q => Object.assign({ got: 0 }, q));
  },
  throw() { return [SF.FX - 10, SF.FY - 60, 540, -810]; },

  // where the players are for the camera, the prompts and the computer
  seat(st) { for (const h of st.P) { const p = G.players[h.id]; Object.assign(p, { x: h.x - PW / 2, y: h.y - PH, vx: h.vx, vy: h.vy, grounded: true, alive: true, hide: true, stun: 0, face: h.face }); } st.hideMarks = true; },
  say(st, k, secs = 9e9) { if (st.told[k] > G.time) return false; st.told[k] = G.time + secs; return true; },
  mid(st) { return st.link ? [st.link.x, st.link.y] : [(st.P[0].x + st.P[1].x) / 2, (st.P[0].y + st.P[1].y) / 2]; },
  slow(st, k, secs) { st.slowT = secs * k; G.slow = reduceMotion ? 1 : k; },
  bits(st, list, x, y, vx = 0, vy = 200, w = 60) { for (const [k, n] of list) for (let i = 0; i < n; i++) st.bits.push({ k, x: x + (Math.random() - 0.5) * w * 2, y: y + Math.random() * 30, vx: vx + (Math.random() - 0.5) * 340, vy: vy * (0.6 + Math.random() * 0.5) - Math.random() * 220, r: Math.random() * 6.3, vr: (Math.random() - 0.5) * 9, s: 0.75 + Math.random() * 0.5, t: 0, i: (Math.random() * 99) | 0, end: 210 + Math.random() * 130 }); if (st.bits.length > 90) st.bits.splice(0, st.bits.length - 90); },

  // is there floor of row r under x? and is x in a gap of it (or near enough to slip in)?
  holds(r, x, m = 0) { x -= r.dx; if (x < r.x0 - m || x > r.x1 + m) return false; if (r.hole && Math.abs(x - r.hole[0]) < r.hole[1] - 8) return false; if (r.gaps) for (const [g, h] of r.gaps) if (Math.abs(x - g) < h - 14) return false; return true; },
  slip(r, x, pair) { x -= r.dx; for (const [g, h] of [...(r.gaps || []), ...(r.hole ? [r.hole] : [])]) if (h - (pair ? 70 : 22) > 0 && Math.abs(x - g) < h + 8) return g + clamp(x - g, -(h - (pair ? 70 : 22)), h - (pair ? 70 : 22)) + r.dx; return null; },
  water(st, y) { for (const [i, a, b] of SF.WATER) if (y > a + 26 && y < b && !st.rows.find(r => r.y === b).hole) return i; return -1; },

  hit(st, u, word, x = u.x, y = u.y) { // somebody bumped into something that is real
    st.streak = 0; if (u.safe > st.t) return; u.safe = st.t + 0.5; st.bonks++; Sfx.play('sfBonk'); FX.hit(x, y - 20, { k: 0.8, col: '#ffe08a' }); FX.word(word || ['Bonk!', 'Clang!', 'Ouch!', 'That one’s real!'][st.bonks % 4], x, y - 74, '#ffffff', 24); Cam.kick(0, 9);
  },
  tick(st) { st.streak++; if (st.streak > 1) Sfx.play('sfClear', (st.streak - 2) % 8); if (st.streak % 8 === 0) { const [x, y] = this.mid(st); FX.word(['Smooth!', 'What a team!', 'Poetry!', 'Not a scratch!'][(st.streak / 8 | 0) % 4], x, y - 120, '#ffe27a', 28); } },

  /* ---------- falling ---------- */
  input(st, h) { const i = G.players[h.id].input, live = !st.cut; return { x: live ? (i.right ? 1 : 0) - (i.left ? 1 : 0) : 0, up: live && i.up, down: live && i.down, act: live && i.act, jump: live && (i.jump || i.up) }; },
  fall(st, dt) {
    const [a, b] = st.P; for (const h of st.P) { h.in = this.input(st, h); const was = h.reach; h.reach = h.in.act && h.stun <= 0 && !h.pole; if (h.reach && !was && !st.link) Sfx.play('sfReach'); h.stun = Math.max(0, h.stun - dt); h.hang = Math.max(0, h.hang - dt * 4); h.cream = Math.max(0, h.cream - dt * 0.4); h.wet = Math.max(0, h.wet - dt * 0.5); h.land = Math.max(0, h.land - dt * 5); }
    for (const r of st.rows) if (r.name) this.move(st, r, dt);
    const L = st.link; if (L && !(a.reach && b.reach)) this.part2(st, 90); else if (L) this.pair(st, L, dt);
    if (!st.link) { this.pull(st); for (const h of st.P) this.one(st, h, dt); this.wire(st, dt); if (st.near) this.join(st); }
    this.things(st, dt);
  },
  move(st, r, dt) {
    const y = this.mid(st)[1], q = r.y - y; if (r.name === 'banner') r.dx = clamp(q * 0.42, -900, 900); if (r.name === 'pane') r.dx = Math.sin(st.t * 0.9) * 60; if (r.name === 'cradle') r.dx = Math.sin(st.t * 0.8 + r.i) * 210; r.shake = Math.max(0, r.shake - dt * 3); if (r.broke) r.broke += dt;
  },
  // both reach out: they fly to each other
  pull(st) {
    const [a, b] = st.P, dx = b.x - a.x, dy = b.y - a.y, far = r => r && 'sw'.includes(r.k); a.mag = b.mag = 0; st.near = false;
    if (!(a.reach && b.reach) || Math.abs(dx) > 520 || Math.abs(dy) > 300 || far(a.on) || far(b.on)) return;
    const lo = Math.min(a.y, b.y), hi = Math.max(a.y, b.y); if (st.rows.some(r => r.y > lo + 1 && r.y < hi - 1 && (this.holds(r, a.x) || this.holds(r, b.x)))) return;
    const s = Math.sign(dx) || 1; if (Math.abs(dx) > 66) { a.mag = s; b.mag = -s; } a.fy = clamp(dy * 3, -170, 170); b.fy = -a.fy; st.near = Math.abs(dx) < 82 && Math.abs(dy) < 60;
  },
  join(st) {
    const [a, b] = st.P, on = a.on || b.on, L = st.link = { t: 0, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, vx: (a.vx + b.vx) / 2, vy: Math.min(a.vy, b.vy), left: a.x <= b.x ? 0 : 1, phi: 0, av: 0, turns: 0 }; st.near = false; a.on = b.on = null; if (on) { L.y = on.y - 3; L.vy = -430; FX.word('Hup!', L.x, L.y - 120, '#ffffff', 24); Sfx.play('sfHop'); }
    Sfx.play('sfLink'); FX.ring(L.x, L.y - 28, 54, '#fff2b0', 4, 0.3); FX.glint(L.x, L.y - 30); st.joins = (st.joins || 0) + 1; this.spots(st, L);
  },
  part2(st, push) { const L = st.link; if (!L) return; st.link = null; Sfx.play('sfLet'); for (const h of st.P) { const s = h.x < L.x ? -1 : 1; h.vx = L.vx + s * push; h.vy = L.vy; h.y = L.y; h.rot = 0; } },
  spots(st, L) { for (const h of st.P) { const s = h.id === L.left ? -1 : 1, x = L.x + Math.cos(L.phi) * 40 * s, y = L.y + Math.sin(L.phi) * 40 * s; h.x = x; h.y = y; h.vx = L.vx; h.vy = L.vy; h.on = null; } },
  pair(st, L, dt) {
    const [a, b] = st.P, s = (a.in.x + b.in.x) / 2, l = st.P[L.left], r = st.P[1 - L.left], op = l.in.x * r.in.x < 0; L.t += dt; st.held += dt;
    if (op) { L.av += (r.in.x > 0 ? 1 : -1) * 34 * dt; L.av = clamp(L.av, -13, 13); } else { L.av *= Math.exp(-dt * 3); const t = Math.round(L.phi / Math.PI) * Math.PI; if (Math.abs(L.av) < 4) { L.av += (t - L.phi) * 70 * dt; L.av *= Math.exp(-dt * 9); } }
    const was = L.phi; L.phi += L.av * dt; if (Math.floor(L.phi / 6.283) !== Math.floor(was / 6.283) && op) { Sfx.play('sfSwing'); if (this.say(st, 'spin', 6)) FX.word('Wheee!', L.x, L.y - 110, '#ffe27a', 26); }
    if (!op && Math.abs(L.phi) > 3 && Math.abs(L.av) < 1 && Math.abs(L.phi / Math.PI - Math.round(L.phi / Math.PI)) < 0.05) { const n = Math.round(L.phi / Math.PI); if (n & 1) L.left = 1 - L.left; L.phi -= n * Math.PI; }
    const w = this.water(st, L.y), dn = (a.in.down ? 1 : 0) + (b.in.down ? 1 : 0), up = a.in.up || b.in.up, vt = w >= 0 ? 235 + dn * 40 : up ? 280 : SF.fall * 0.96 + dn * 110; L.vx += (s * SF.side * (w >= 0 ? 0.7 : 1) - L.vx) * Math.min(1, dt * 6.5); if (L.vy < -20) L.vy += 1500 * dt; else L.vy += (vt - L.vy) * Math.min(1, dt * (w >= 0 ? 5 : 3.4));
    const y0 = L.y; L.x = clamp(L.x + L.vx * dt, SF.x0(L.y) + 70, SF.x1(L.y) - 70); L.y += L.vy * dt; this.wetness(st, L, y0, w); if (L.vy > 0) this.cross(st, L, y0, true); if (st.link) this.spots(st, L);
  },
  wetness(st, u, y0, w) { for (const [i, a] of SF.WATER) if (y0 < a + 26 && u.y >= a + 26 && !st.pour[i]) { FX.splash(u.x, a + 8, 2.4, '#dff8ff'); Sfx.play('sfSplash'); u.vy *= 0.6; } if (w >= 0) for (const h of st.P) h.wet = 1; if (w >= 0 && Math.random() < 0.12) FX.bubbles(u.x, u.y - 40, 1); },
  one(st, h, dt) {
    if (h.pole) return this.swing(st, h, dt);
    const d = h.stun > 0 ? 0 : clamp(h.in.x * (h.mag ? 0.35 : 1) + h.mag, -1, 1); if (d) h.face = d > 0 ? 1 : -1;
    if (h.on) {
      const r = h.on; h.wide = h.dive = 0; h.vx += (d * 350 - h.vx) * Math.min(1, dt * 13); h.x += h.vx * dt; h.y = r.y; h.vy = 0; h.run += Math.abs(h.vx) * dt; if (r.dx) h.x += (r.dx - (h.rdx === undefined ? r.dx : h.rdx)); h.rdx = r.dx; if (r.k === 'g') { r.crack[h.id] = Math.min(1, r.crack[h.id] + dt * 0.5); r.cx = r.cx || [0, 0]; r.cx[h.id] = h.x - r.dx; h.x = clamp(h.x, Math.max(r.x0 + r.dx + 14, SF.x0(r.y) + 26), Math.min(r.x1 + r.dx - 14, SF.x1(r.y) - 26)); }
      if (r.k === 'w' && h.in.down && h.stun <= 0) { this.through(st, r, h, false); h.on = null; h.vy = 260; return; }
      const free = !this.holds(r, h.x); if (free) { h.on = null; h.y = r.y + 3; h.vy = 240; const s = this.slip(r, h.x, false); if (s !== null) h.x = s; h.vx *= 0.3; }
    } else {
      h.rdx = undefined; const w = this.water(st, h.y), wide = h.in.up && h.stun <= 0, dive = h.in.down && h.stun <= 0; h.wide += ((wide ? 1 : 0) - h.wide) * Math.min(1, dt * 9); h.dive += ((dive ? 1 : 0) - h.dive) * Math.min(1, dt * 9);
      let vt = w >= 0 ? (dive ? 330 : wide ? 130 : 215) : SF.fall + (SF.wide - SF.fall) * h.wide + (SF.dive - SF.fall) * h.dive; if (h.mag || st.near) vt += h.fy || 0; if (h.stun > 0) vt = Math.min(vt, 330);
      if (h.vy < -20) h.vy += 1500 * dt; else h.vy += (vt - h.vy) * Math.min(1, dt * (w >= 0 ? 5 : 3.6)); h.vx += (d * SF.side * (1 + h.wide * 0.16 - h.dive * 0.18) * (w >= 0 ? 0.7 : 1) * (h.mag ? 1.1 : 1) - h.vx) * Math.min(1, dt * (h.stun > 0 ? 1.4 : 7.5));
      const y0 = h.y; h.x += h.vx * dt; const x0 = SF.x0(h.y) + 26, x1 = SF.x1(h.y) - 26; if (h.x < x0) { h.x = x0; h.vx = Math.max(0, h.vx); } if (h.x > x1) { h.x = x1; h.vx = Math.min(0, h.vx); } h.y += h.vy * dt; this.wetness(st, h, y0, w); if (h.vy > 0) this.cross(st, h, y0, false);
    }
  },
  // feet that go past a row this tick
  cross(st, u, y0, pair) {
    for (const r of st.rows) {
      if (r.y <= y0 + 0.01 || r.y > u.y) continue; if (r.y > u.y + 900) break;
      if (!this.holds(r, u.x, pair ? 40 : 14)) { if (!(r.by |= 0) || r.gaps) this.past(st, r, u, pair); continue; }
      const s = this.slip(r, u.x, pair); if (s !== null) { u.x = s; this.past(st, r, u, pair); continue; }
      if (r.k === 't' || (r.k === 'g' && pair) || (r.k === 'w' && (pair || u.dive > 0.5))) { this.through(st, r, u, pair); if (r.k === 'g' || r.k === 'w') u.y = r.y + 4; continue; }
      // it holds
      u.y = r.y; if (pair) { if (r.k === 's') { this.hit(st, u, this.say(st, 'letgo', 4) ? 'Too wide! Let go!' : ''); this.part2(st, 130); for (const h of st.P) { h.y = r.y; h.on = this.holds(r, h.x) ? r : null; if (h.on) { h.vy = 0; h.stun = 0.4; h.land = 1; } h.safe = st.t + 0.5; } } return; }
      const v = u.vy; u.on = r; u.vy = 0; u.land = 1; r.shake = 1; if (r.k === 's') { if (v > 200) { u.stun = 0.38; this.hit(st, u); } } else if (r.k === 'g') { Sfx.play('sfTink'); Sfx.play('sfCrack'); FX.glint(u.x, r.y); st.streak = 0; if (this.say(st, 'glass', 5)) FX.word('Too light alone!', u.x, r.y - 90, '#dff6ff', 24); } else { Sfx.play('sfBoards'); st.streak = 0; } return;
    }
  },
  past(st, r, u, pair) { const m = pair ? 3 : 1 << u.id; if (r.done === undefined) r.done = 0; if (r.done & m || r.name === 'hatch') return; r.done |= m; if (r.k === 's' && this.holds(r, r.x0 + 5)) { if (r.done === 3 || pair) this.tick(st); FX.smoke(u.x, r.y, 2, 'rgba(255,255,255,0.4)', 7); } if (r.name === 'boiler' && r.done === 3) this.blast(st, r); },
  through(st, r, u, pair) {
    const x = u.x, y = r.y, k = r.k; if (r.hole && Math.abs(x - r.dx - r.hole[0]) < r.hole[1] + 40) { r.hole = [r.hole[0], r.hole[1] + 50]; } else r.hole = [x - r.dx, k === 'g' ? 156 : pair ? 116 : 72]; const first = !r.broke; r.broke = r.broke || 0.01; this.past(st, r, u, pair);
    if (k === 'g') {
      Sfx.play('sfSmash'); FX.shards(x, y, 20, ['#e8fbff', '#bfeaf6', '#ffffff', '#9adcee'], 460); FX.flash(x, y, 90, '#ffffff', 0.12); FX.ring(x, y, 130, '#dff8ff', 6, 0.36); this.bits(st, [['glass', 16]], x, y, 0, 420, 130); hitStop(0.07); Cam.punch(0.07); Cam.kick(0, 12); fxShake(0.16); u.vy = 120; this.slow(st, 0.34, 0.42); this.tick(st);
      if (this.say(st, 'smash', 7)) FX.word(['CRASH!', 'SMASH!', 'Tastes like candy!', 'KA-TINKLE!'][(st.smashes = (st.smashes || 0) + 1) % 4], x, y - 110, '#ffffff', 36); for (const [i, , b] of SF.WATER) if (b === y) { st.pour[i] = 0.01; st.pourX = x; Sfx.play('sfPour'); this.bits(st, i === 9 ? [['fish0', 3], ['fish1', 3], ['fish2', 3]] : [['duck', 5], ['ring', 1]], x, y - 60, 0, 380, 130); }
      if (r.name === 'hatch') { st.act = 1; Sfx.play('sfClear', 5); }
    } else if (k === 't') {
      if (r.name === 'banner' || r.name === 'wash') { Sfx.play('sfCloth'); this.bits(st, [['cloth', 5]], x, y, 0, 260, 60); FX.smoke(x, y, 3, 'rgba(255,255,255,0.6)', 9); u.vy *= 0.8; if (r.name === 'wash' && first && this.say(st, 'wash', 4)) FX.word('Sorry!', x, y - 80, '#ffffff', 22); } else { Sfx.play('sfBoards'); FX.shards(x, y, 14, ['#e0a862', '#c88a4a', '#f4e4c8'], 380); FX.smoke(x, y, 6, 'rgba(244,228,200,0.7)', 14); this.bits(st, [['plank', 4], ['crumb', 5]], x, y, 0, 380, 60); u.vy *= 0.62; hitStop(0.03); Cam.kick(0, 7); }
      if (first && r.done === 3) this.tick(st); const i = Math.round((y - SF.ROOF) / SF.FL) - 1; if (first && i === 6) { this.bits(st, [['bball', 5], ['pin', 8]], x, y - 30, 0, 380, 220); Sfx.play('sfBones'); if (this.say(st, 'strike')) FX.word('Strike!', x, y - 110, '#ff8ad0', 34); } if (first && y > SF.ROOF + 7 * SF.FL && y < SF.ROOF + 8 * SF.FL) this.bits(st, [['paper', 12]], x, y - 40, 0, 200, 160);
    } else { Sfx.play('sfBoards'); FX.shards(x, y, 14, ['#e8b878', '#a8703e', '#6a4428'], 420); this.bits(st, [['plank', 7]], x, y, 0, 420, 70); u.vy *= 0.8; hitStop(0.04); Cam.kick(0, 9); fxShake(0.1); if (first) this.tick(st); }
  },
  // never far apart: the wire between their belts
  wire(st, dt) {
    const [a, b] = st.P, up = a.y < b.y ? a : b, lo = up === a ? b : a, D = lo.y - up.y; if (D > 170 && !lo.pole) { const f = D - 170; if (!up.on && !up.pole) up.vy += f * 9 * dt; if (!lo.on) { lo.vy -= f * (up.on ? 16 : 9) * dt; if (up.on || D > 240) lo.hang = 1; } }
    // one of them got round a sheet of glass: the one below tugs at the wire until it gives way
    if (up.on && up.on.k === 'g' && lo.y > up.on.y + 60 && !lo.on) { if ((up.tug = (up.tug || 0) + dt) > 1.6) { const r = up.on; up.tug = 0; up.on = null; this.through(st, r, up, false); up.y = r.y + 4; } } else up.tug = 0; if (D > 330 && !lo.on) { lo.y = up.y + 330; lo.vy = Math.min(lo.vy, Math.max(0, up.vy)); lo.hang = 1; }
    const dx = b.x - a.x; if (Math.abs(dx) > 640) { const f = (Math.abs(dx) - 640) * Math.sign(dx) * 6; a.vx += f * dt; b.vx -= f * dt; }
  },

  /* ---------- what is in the way and is no floor ---------- */
  things(st, dt) {
    const L = st.link, U = L ? [L] : st.P.filter(h => !h.pole), rad = L ? 62 : 26, my = this.mid(st)[1];
    for (const o of st.ob) {
      const q = o.y - my; if (q > 1500 || q < -1500) continue; if (o.hit) o.hit += dt; o.k += dt;
      if (o.t === 'geese') { if (!o.hit) o.x = o.x0 - o.n * q * 0.9; else o.x += o.n * 380 * dt; if (Math.abs(q) < 420 && this.say(st, 'g' + o.i)) Sfx.play('sfHonk'); }
      if (o.t === 'shark') { o.x = SF.C + Math.sin(st.t * 0.9) * 250; o.f = Math.cos(st.t * 0.9) > 0 ? 1 : -1; if (st.pour[9]) o.y += 780 * dt * (o.fall = Math.min(1, (o.fall || 0) + dt * 3)); }
      if (o.t === 'wreck') { o.a = Math.sin(st.t * 1.5) * 0.95; o.wx = o.x + Math.sin(o.a) * o.n; o.wy = o.y + Math.cos(o.a) * o.n; }
      for (const u of U) {
        const id = u.id === undefined ? 2 : u.id, dx = u.x - o.x, dy = u.y - 28 - o.y;
        if (o.t === 'geese' && !o.hit) { if (Math.abs(dy) < 60 && Math.abs(dx) < 170 + rad) { o.hit = 0.01; Sfx.play('sfHonk'); this.bits(st, [['quill', 12]], u.x, o.y, 0, 60, 120); if (!L) { u.stun = 0.3; u.vx += Math.sign(dx || 1) * 260; } FX.word('Honk!', u.x, o.y - 60, '#ffffff', 24); } }
        if (o.t === 'ball') { const top = o.y - 420 + (dx / 190) ** 2 * 110; if (Math.abs(dx) < 190 && u.vy > 0 && u.y > top && u.y < top + 90) { u.y = top; u.vy = -760; u.vx += dx * 1.5; o.hit = 0.01; Sfx.play('sfBoing'); FX.ring(u.x, top, 70, '#ffe0c0', 5); FX.word('Boing!', u.x, top - 70, '#ffe27a', 30); if (u.id !== undefined) u.stun = 0; } }
        if (o.t === 'chand' && !o.gone && Math.abs(dx) < 160 + rad * 0.4 && Math.abs(dy) < 52) { if (L || o.by[0] + o.by[1] > 0) { o.gone = 0.01; Sfx.play('sfCrystal'); this.bits(st, [['crystal', 22], ['candle', 6]], o.x, o.y, 0, 380, 150); FX.sparks(o.x, o.y, 18, '#ffe27a'); FX.word('That was antique!', o.x, o.y - 100, '#fff2b0', 26); u.vy *= 0.6; this.slow(st, 0.5, 0.25); } else if (!o.by[id]) { o.by[id] = 1; o.hit = 0.01; Sfx.play('sfCrystal'); u.vy = -240; u.vx = Math.sign(dx || 1) * 380; } }
        if (o.t === 'cake' && Math.abs(dx) < 122 && u.y > o.y - 290 && u.y < o.y - 60 && u.vy > 0 && !(o.by[id] > 0)) { o.by[id] = 1; o.hit = 0.01; o.sq = (o.sq || 0) + 1; u.vy = -520; u.vx += (dx > 0 ? 1 : -1) * 200; Sfx.play('sfSplat'); this.bits(st, [['cream', 12], ['cherry', 4]], u.x, u.y, 0, -120, 60); for (const h of L ? st.P : [u]) h.cream = 1; if (this.say(st, 'cake', 3)) FX.word('Wedding cake!', u.x, u.y - 90, '#ffd0dc', 28); }
        if (o.t === 'dino' && !o.gone && Math.abs(dx) < 210 && u.y > o.y - 190) { o.gone = 0.01; Sfx.play('sfBones'); this.bits(st, [['bone', 16], ['skull', 1]], o.x, o.y - 130, 0, 260, 170); FX.word('65 million years...', o.x, o.y - 230, '#f4ecd4', 26); u.vy *= 0.55; Cam.kick(0, 6); }
        if (o.t === 'shark' && !o.fall && !(o.by[id] > st.t) && Math.abs(dx) < 130 && Math.abs(dy) < 60) { o.by[id] = st.t + 2; Sfx.play('sfSplat'); u.vx = Math.sign(dx || 1) * 460; u.vy = -60; if (!L) u.stun = 0.25; FX.bubbles(u.x, u.y - 30, 9); FX.word(['Hello!', 'Nice fishy!'][o.i & 1], o.x, o.y - 90, '#dff6ff', 24); }
        if (o.t === 'pole' && !L && !(o.by[id] > st.t) && Math.abs(dx) < 46 && Math.abs(dy) < 40) { o.by[id] = st.t + 3; u.pole = { o, a: Math.atan2(dy, dx), t: 0, d: dx > 0 ? 1 : -1 }; Sfx.play('sfSwing'); }
        if (o.t === 'awn') { const top = o.y - 30; if (Math.abs(dx) < 150 && u.vy > 0 && u.y > top && u.y < top + 56) { u.y = top; u.vy = -600; u.vx = (o.x < SF.C ? 1 : -1) * 420; o.hit = 0.01; Sfx.play('sfBoing'); FX.word('Boing!', u.x, top - 60, '#ffe27a', 26); } }
        if (o.t === 'wreck' && !(o.by[id] > st.t) && Math.hypot(u.x - o.wx, u.y - 28 - o.wy) < 66 + rad * 0.6) { o.by[id] = st.t + 1.5; const s = Math.sign(u.x - o.wx) || 1; Sfx.play('sfGong'); this.hit(st, u, 'GONG!'); if (L) { this.part2(st, 260); for (const h of st.P) { h.stun = 0.4; h.vx += s * 300; h.vy = -120; } break; } u.stun = 0.55; u.vx = s * 720; u.vy = -160; }
      }
    }
  },
  swing(st, h, dt) {
    const q = h.pole, o = q.o; q.t += dt; q.a += q.d * dt * (9 + q.t * 14); h.x = o.x + Math.cos(q.a) * 58; h.y = o.y + Math.sin(q.a) * 58 + 28; h.vx = h.vy = 0; h.rot = q.a + Math.PI / 2; h.face = q.d; if (q.t > 0.62) { h.pole = null; h.vy = 640; h.vx = q.d * 90; h.rot = 0; h.x = o.x; h.y = o.y + 76; FX.word('Wheee!', h.x, h.y - 100, '#ffe27a', 24); Sfx.play('sfClear', 6); }
  },

  /* ---------- the lift ---------- */
  blast(st, r) { st.boom = 0.01; Sfx.play('sfBoom'); FX.boom(SF.C, r.y - 240, 2.2); FX.boom(SF.C - 260, r.y - 200, 1.4); FX.boom(SF.C + 260, r.y - 200, 1.4); Lumen.flash('#ffb060', 0.5); fxShake(0.6); this.slow(st, 0.4, 0.4); for (const u of st.link ? [st.link] : st.P) u.vy = 620; st.lift = { y: SF.SH - 620, v: 0, t: 0, on: false }; },
  chase(st, dt) {
    const l = st.lift; if (!l || l.stop) { if (l) { l.stop += dt; } return; } l.t += dt; if (l.t < 0.9) return; if (!l.on) { l.on = true; Sfx.play('sfSnap'); FX.word('SNAP!', SF.C, Math.min(st.P[0].y, st.P[1].y) - 150, '#ffffff', 40); }
    const top = Math.min(st.P[0].y, st.P[1].y), gap = top - 60 - l.y, slow = st.tries > 1 ? 40 : 0, want = gap > 600 ? 700 : gap > 250 ? 520 - slow : gap > 175 ? 404 - slow : gap > 105 ? 210 - slow : gap > 60 ? 100 : 50; l.v += (want - l.v) * Math.min(1, dt * 3); l.y += l.v * dt; if (Math.random() < dt * 26) for (const s of [-1, 1]) FX.sparks(SF.C + s * 236, l.y - 230 + Math.random() * 200, 2, '#ffd890', -1.57, 0.5, 260); if ((l.snd = (l.snd || 0) - dt) < 0) { l.snd = 0.36; Sfx.play('sfLift'); }
    if (l.y > SF.FA - 420) { l.y = SF.FA - 420; l.stop = 0.01; Sfx.play('sfDing'); FX.word('Ding!', SF.C, l.y - 360, '#fff2b0', 34); return; }
    if (gap < 8 && !st.cut) this.cutTake(st, 'Squashed!');
  },

  /* ---------- cut! ---------- */
  cutTake(st, word) { if (st.cut) return; st.cut = 0.01; G.falls++; st.tries++; Sfx.play('sfCut'); const [x, y] = this.mid(st); FX.word(word, x, y - 130, '#ffffff', 34); fxShake(0.3); G.slow = 1; st.slowT = 0; },
  rewind(st) {
    const i = Math.max(0, st.cp), [flow, at] = SF.CPS[i]; st.flow = flow; st.link = null; st.cut = 0; st.bits = []; st.streak = 0; st.edge = at - 700; for (const h of st.P) Object.assign(h, { vx: 0, vy: 260, vu: SF.v, vz: 0, z: 0, on: null, pole: null, stun: 0, hole: 0, dive: 0, wide: 0, duck: 0, rot: 0, safe: st.t + 1, hang: 0, hit: 0 });
    if (flow === 'fall') { for (const h of st.P) { h.x = SF.C + (h.id ? 60 : -60); h.y = at; } for (const r of st.rows) if (r.y > at) { r.hole = null; r.broke = 0; r.done = 0; r.crack = [0, 0]; } for (const o of st.ob) if (o.y > at) { o.gone = 0; o.hit = 0; o.by = [0, 0]; } st.lift = { y: at - 960, v: 380, t: 9, on: true }; } else { for (const h of st.P) h.u = at + (h.id ? 60 : -30); for (const e of st.dn) if (e.u > at) { e.hit = 0; e.by = [0, 0]; } this.place(st); }
    st.cam = null; st.veil = 1; this.seat(st);
  },

  /* ---------- down the side of the falling tower ---------- */
  at(st, u, z) { const a = st.a, r = SF.U - u; return [SF.FX - r * Math.cos(a) + z * Math.sin(a), SF.FY - r * Math.sin(a) - z * Math.cos(a)]; },
  place(st) { st.a = SF.tilt((st.P[0].u + st.P[1].u) / 2); for (const h of st.P) [h.x, h.y] = this.at(st, h.u, h.z); },
  toSlope(st) { st.flow = 'slope'; st.link = null; st.tries = 0; st.cp = 5; st.edge = -620; st.bits = []; for (const h of st.P) Object.assign(h, { u: 40 + h.id * 90, z: 130, vu: 420, vz: -60, on: null, pole: null, stun: 0, hole: 0, rot: 0, dive: 0, wide: 0 }); this.place(st); st.cam = null; st.veil = 1; st.veilCol = '#e8cfa8'; HUD.chapter('The tower is falling!', 'Slide!'); },
  slope(st, dt) {
    const [a, b] = st.P; for (const h of st.P) { h.in = this.input(st, h); const was = h.reach; h.reach = h.in.act && h.stun <= 0 && !h.hole; if (h.reach && !was && !st.link) Sfx.play('sfReach'); h.stun = Math.max(0, h.stun - dt); h.land = Math.max(0, h.land - dt * 5); }
    const L = st.link; if (L && !(a.reach && b.reach)) { st.link = null; Sfx.play('sfLet'); } if (!st.link && a.reach && b.reach && Math.abs(a.u - b.u) < 90 && Math.abs(a.z - b.z) < 80) { st.link = { t: 0, slope: true, left: a.u <= b.u ? 0 : 1, x: 0, y: 0, vx: 0, vy: 0, phi: 0, av: 0 }; Sfx.play('sfLink'); FX.ring((a.x + b.x) / 2, (a.y + b.y) / 2 - 28, 54, '#fff2b0', 4, 0.3); st.joins = (st.joins || 0) + 1; }
    const pair = st.link; if (pair) { pair.t += dt; st.held += dt; } const mu = (a.u + b.u) / 2, jump = h => h.z <= 0 && !h.hole && h.stun <= 0 && (h.buf > 0);
    for (const h of st.P) { const p = G.players[h.id], j = p.pendingJump || h.in.up && !h.upWas; h.upWas = h.in.up; p.pendingJump = false; h.buf = j && !st.cut ? 0.12 : Math.max(0, (h.buf || 0) - dt); }
    const go = st.P.filter(jump); if (go.length) for (const h of pair ? st.P : go) { h.vz = SF.hop; h.z = Math.max(h.z, 1); h.buf = 0; Sfx.play('sfHop'); FX.dust(h.x, h.y, -1, 4, 'rgba(255,230,190,0.7)'); }
    for (const h of st.P) {
      const o = st.P[1 - h.id], d = h.stun > 0 ? 0 : h.in.x; h.duck += ((h.in.down && h.z < 30 ? 1 : 0) - h.duck) * Math.min(1, dt * 14);
      let v = (h.stun > 0 ? 330 : SF.v + d * 150 + h.duck * 50); if (a.reach && b.reach || pair) v += clamp((mu + (pair ? (h.id === pair.left ? -36 : 36) : 0) - h.u) * 7, -260, 260); const w = o.u - h.u; if (Math.abs(w) > 230) v += clamp((w - Math.sign(w) * 230) * 3, -240, 240); h.vu += (v - h.vu) * Math.min(1, dt * 6);
      if (h.hole) { h.hole += dt; if (o.hole) { if (!st.cut) this.cutTake(st, 'Mind the window!'); } h.u += (o.u - 70 - h.u) * Math.min(1, dt * 2.6); h.z = -120 + Math.sin(h.hole * 14) * 6; if (h.hole > 0.85 && !st.cut) { h.hole = 0; h.z = 20; h.vz = 520; h.vu = SF.v; h.stun = 0; Sfx.play('sfBoing'); FX.word('Got you!', h.x, h.y - 120, '#ffe27a', 24); } continue; }
      h.u += h.vu * dt; if (h.z > 0 || h.vz > 0) { h.vz -= SF.zg * dt; h.z += h.vz * dt; if (h.z <= 0) { h.z = 0; h.vz = 0; h.land = 1; if (!this.gapAt(st, h.u)) { FX.dust(h.x, h.y, -1, 6, 'rgba(255,230,190,0.8)'); Sfx.play('sfSlide'); } } } if (h.z <= 0) { h.run += h.vu * dt; const g = this.gapAt(st, h.u); if (g) { h.hole = 0.01; h.z = -20; st.link = null; this.hit(st, h, 'Whoa!'); this.bits(st, [['glass', 8]], h.x, h.y, 300, 200, 40); } else if (Math.random() < dt * 40) FX.sparks(h.x - 14, h.y - 2, 1, '#ffe0a0', Math.PI + st.a - 0.3, 0.3, 300); }
      for (const e of st.dn) {
        const q = h.u - e.u; if (Math.abs(q) > 200 || e.by[h.id]) continue;
        if (e.t === 'c' && !e.hit && Math.abs(q) < 40 && h.z < 84) { e.by[0] = e.by[1] = 1; e.hit = 0.01; h.stun = 0.5; h.vu = 260; this.hit(st, h, 'Bonk!'); this.bits(st, [['brick', 9]], h.x + 30, h.y - 40, 300, 60, 30); }
        if (e.t === 'c' && !e.hit && q > 44) { e.by[h.id] = 1; if (e.by[0] && e.by[1]) this.tick(st); }
        if (e.t === 'b' && !e.hit && q > -74) { e.hit = 0.01; e.by[0] = e.by[1] = 1; const [x, y] = this.at(st, e.u, 90); Sfx.play('sfSmash', 0.7); Sfx.play('sfBoards'); this.bits(st, e.n ? [['plank', 12], ['cloth', 4]] : [['plank', 14]], x, y, 420, -60, 70); FX.shards(x, y, 18, ['#e8b878', '#a8703e', '#ffffff'], 480); if (!e.n) { FX.splash(x, y, 3, '#dff8ff'); Sfx.play('sfSplash'); } if (pair) { FX.word('SMASH!', x, y - 60, '#ffffff', 40); this.slow(st, 0.34, 0.42); Cam.punch(0.07); hitStop(0.07); fxShake(0.2); this.tick(st); } else { for (const k of st.P) { k.stun = 0.55; k.vu = 240; } this.hit(st, h, 'Hold hands!'); } }
        if (e.t === 'l' && Math.abs(q) < 26) { e.by[h.id] = 1; const z = h.z; if (z < 160 && h.duck < 0.5) { h.stun = 0.5; h.vu = 250; h.z = Math.max(0, z - 30); h.vz = Math.min(0, h.vz); e.hit = 0.01; this.hit(st, h, 'Duck!'); } else if (e.by[0] && e.by[1]) this.tick(st); }
        if (e.t === 'a' && Math.abs(q) < 104 && h.z <= 30 && h.vz <= 0) { for (const k of pair ? st.P : [h]) { k.vz = 1010; k.z = 31; e.by[k.id] = 1; } e.hit = 0.01; Sfx.play('sfBoing'); FX.word('Boing!', h.x, h.y - 80, '#ffe27a', 28); }
      }
      if (h.z <= 0 && !h.hole) for (const e of st.dn) if (e.t === 'h' && !e.by[h.id] && h.u > e.u + e.n / 2) { e.by[h.id] = 1; if (e.by[0] && e.by[1]) this.tick(st); }
    }
    for (const e of st.dn) if (e.hit) e.hit += dt; if (pair && st.link) { const m = [(a.u + b.u) / 2, (a.z + b.z) / 2]; a.z += (m[1] - a.z) * Math.min(1, dt * 10); b.z += (m[1] - b.z) * Math.min(1, dt * 10); }
    // the end of it crumbles behind them
    const last = Math.min(a.u, b.u), gap = last - st.edge; st.edge += (gap > 400 ? 800 : gap > 250 ? 640 : gap > 150 ? 560 : 460) * (st.tries > 1 ? 0.93 : 1) * dt; if (gap < 10 && !st.cut) this.cutTake(st, 'Too slow!'); if (Math.random() < dt * 9) Sfx.play('sfSlide');
    this.place(st); if (st.link) { st.link.x = (a.x + b.x) / 2; st.link.y = (a.y + b.y) / 2; } if ((a.u + b.u) / 2 > SF.U - 90) this.launch(st);
  },
  gapAt(st, u) { return st.dn.find(e => e.t === 'h' && Math.abs(u - e.u) < e.n / 2 - 12); },

  /* ---------- the great flight, and the bag ---------- */
  launch(st) {
    const [x, y, vx, vy] = this.throw(); st.flow = 'fly'; st.crash = 0.01; st.bits = []; Sfx.play('sfCrash'); fxShake(0.9); Lumen.flash('#ffe2b0', 0.4); for (let i = 0; i < 7; i++) FX.smoke(SF.FX - 900 + i * 170, SF.FY - 20, 6, 'rgba(232,208,170,0.85)', 46); this.slow(st, 0.45, 0.6); const L = st.link; for (const h of st.P) { const s = L ? (h.id === L.left ? -40 : 40) : h.id ? 60 : -60; Object.assign(h, { x: x + s, y, vx, vy, hole: 0, stun: 0, z: 0, duck: 0, on: null, down: 0 }); } if (L) Object.assign(L, { slope: false, x, y, vx, vy, phi: 0, av: 0 }); FX.word('WHAAAM!', x, y - 190, '#ffe27a', 60); this.bits(st, [['brick', 20], ['plank', 10]], x, y, 420, -900, 240);
  },
  fly(st, dt) {
    const [a, b] = st.P, bag = st.bag; st.crash += dt; for (const h of st.P) { h.in = this.input(st, h); const was = h.reach; h.reach = h.in.act && !h.down; if (h.reach && !was && !st.link) Sfx.play('sfReach'); h.wide += ((h.in.up ? 1 : 0) - h.wide) * Math.min(1, dt * 9); h.dive += ((h.in.down ? 1 : 0) - h.dive) * Math.min(1, dt * 9); }
    const L = st.link; if (L && !(a.reach && b.reach)) this.part2(st, 90); const vy = u => { u.vy += SF.G * dt; u.y += u.vy * dt; };
    if (st.link) {
      const l = st.P[L.left], r = st.P[1 - L.left], op = l.in.x * r.in.x < 0, s = (a.in.x + b.in.x) / 2; L.t += dt; st.held += dt; if (op) L.av = clamp(L.av + (r.in.x > 0 ? 1 : -1) * 30 * dt, -12, 12); else { L.av *= Math.exp(-dt * 3); if (Math.abs(L.av) < 4) { L.av += (Math.round(L.phi / 6.283) * 6.283 - L.phi) * 60 * dt; L.av *= Math.exp(-dt * 8); } } L.phi += L.av * dt; L.vx += (540 + s * 190 - L.vx) * Math.min(1, dt * 3); L.x += L.vx * dt; vy(L); this.spots(st, L);
    } else {
      const both = a.reach && b.reach, dx = b.x - a.x, dy = b.y - a.y; for (const h of st.P) { if (h.down) continue; const m = both ? (h.id ? -1 : 1) * clamp(dx * 3, -330, 330) : 0; h.vx += (540 + h.in.x * 190 * (both ? 0.3 : 1) + m - h.vx) * Math.min(1, dt * 4); h.x += h.vx * dt; vy(h); if (both) h.y += (h.id ? -1 : 1) * dy * Math.min(1, dt * 3) * 0.5; if (h.in.x) h.face = h.in.x; }
      if (both && Math.abs(dx) < 86 && Math.abs(dy) < 60 && !a.down && !b.down) { this.join(st); st.link.vy = (a.vy + b.vy) / 2; }
      else if (Math.abs(dx) > 520) { const f = (Math.abs(dx) - 520) * Math.sign(dx) * 4 * dt; a.vx += f; b.vx -= f; }
    }
    // the crew runs with the bag
    const U = st.link ? st.link : a.down ? b : b.down ? a : { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, vx: (a.vx + b.vx) / 2, vy: (a.vy + b.vy) / 2 }, top = SF.GY - SF.TOP, T = (-U.vy + Math.sqrt(Math.max(0, U.vy * U.vy + 2 * SF.G * Math.max(0, top - U.y)))) / SF.G, to = U.x + U.vx * T; bag.v = clamp((to - bag.x) * 3, -150, 150); if (T > 0.25 && !a.down && !b.down) bag.x += bag.v * dt; else bag.v = 0;
    if (U.vy > -160 && U.vy < 120) this.slow(st, 0.55, 0.05);
    if ((st.rk = (st.rk || 0.5) - dt) < 0) { st.rk = 0.34 + Math.random() * 0.4; st.fw.push({ x: this.mid(st)[0] + (Math.random() - 0.35) * 1100, y: SF.GY - 120, t: 0, T: 0.7 + Math.random() * 0.3, c: (Math.random() * 5) | 0 }); Sfx.play('sfRocket'); }
    const down = h => { h.down = 0.01; h.y = top + 10; h.vx = 0; const on = Math.abs(h.x - bag.x) < 320; h.off = !on; if (on) { bag.sq = 1; Sfx.play('sfBag'); FX.smoke(h.x, top, 9, 'rgba(255,240,200,0.8)', 26); fxShake(0.3); Cam.kick(0, 16); } else { Sfx.play('sfBoards'); this.bits(st, [['plank', 6]], h.x, top, 0, -200, 60); } };
    if (st.link) { if (st.link.y >= top) { for (const h of st.P) down(h); st.held2 = true; const d = Math.abs(st.link.x - bag.x); FX.word(d < 120 ? 'BULLSEYE!' : 'Together!', st.link.x, top - 250, '#ffe27a', 48); st.link.phi = 0; this.spots(st, Object.assign(st.link, { y: top + 10, vy: 0, vx: 0, av: 0 })); } } else for (const h of st.P) if (!h.down && h.y >= top) down(h);
    if (a.down && b.down) { st.flow = 'land'; st.end = 0.01; st.landX = (a.x + b.x) / 2; G.slow = 1; st.slowT = 0; Sfx.play('vikingCheer'); }
    this.sky(st, dt);
  },
  sky(st, dt) { for (const f of st.fw) { f.t += dt; if (f.t < f.T) f.y -= (980 - f.t * 520) * dt; else if (!f.pop) { f.pop = 1; Sfx.play('sfPop'); Lumen.flash(['#ff8a6a', '#ffe27a', '#8affc8', '#8ad0ff', '#ffa0e0'][f.c], 0.08); } } st.fw = st.fw.filter(f => f.t < f.T + 1.6); },
  land(st, dt) {
    st.end += dt; const e = st.end, top = SF.GY - SF.TOP, bag = st.bag; bag.sq = Math.exp(-e * 2.6) * Math.cos(e * 11); for (const h of st.P) { const b1 = Math.max(0, e - 0.24), hop = h.off ? 0 : b1 < 0.8 ? Math.sin(b1 / 0.8 * Math.PI) * 130 : b1 < 1.3 ? Math.sin((b1 - 0.8) / 0.5 * Math.PI) * 44 : Math.max(0, Math.sin(e * 9 + h.id * 1.4)) * 18; h.y = top + 12 + Math.max(0, bag.sq) * 40 - hop; const to = bag.x + (h.id ? 46 : -46); if (b1 > 0) h.x += (to - h.x) * Math.min(1, dt * 3); h.hop = hop; h.face = h.id ? -1 : 1; }
    if ((st.rk = (st.rk || 0) - dt) < 0) { st.rk = 0.22 + Math.random() * 0.24; st.fw.push({ x: bag.x + (Math.random() - 0.5) * 1700, y: SF.GY - 120, t: 0, T: 0.75 + Math.random() * 0.35, c: (Math.random() * 5) | 0 }); Sfx.play('sfRocket'); } this.sky(st, dt);
    if (e > 1.1 && this.say(st, 'wrap')) { Sfx.play('sfWrap'); FX.word('CUT! That’s a wrap!', bag.x, top - 300, '#ffe27a', 54); confetti(bag.x - 200, top - 60, 60); confetti(bag.x + 200, top - 60, 60); } if (e > 4.3) { G.players.forEach(p => { p.pendingAct = p.pendingJump = false; }); levelClear(); }
  },

  /* ---------- one tick ---------- */
  step(dt) {
    const st = G.mst; st.t += dt; if (st.slowT > 0 && (st.slowT -= dt) <= 0) G.slow = 1; if (st.veil > 0 && !st.cut) st.veil = Math.max(0, st.veil - dt * 2.4); if (st.boom) st.boom += dt; for (let i = 0; i < st.pour.length; i++) if (st.pour[i]) st.pour[i] += dt;
    if (st.cut) { st.cut += dt; st.veilCol = '#120e18'; if (st.cut > 0.5) st.veil = Math.min(1, st.veil + dt * 5); if (st.cut > 0.95) { this.rewind(st); return; } }
    if (st.flow === 'fall') { if (!st.cut) this.fall(st, dt); this.chase(st, dt); this.marks(st); if (st.flow === 'fall') this.topple(st, dt); } else if (st.flow === 'slope') { if (!st.cut) this.slope(st, dt); this.marks(st); } else if (st.flow === 'fly') this.fly(st, dt); else if (st.flow === 'land') { this.land(st, dt); if (G.mode !== 'play') return; }
    if (!st.cut) this.collect(st, dt); for (const q of st.bits) { q.t += dt; q.vy += (q.end - q.vy) * Math.min(1, dt * 2.6); q.vx *= Math.exp(-dt * 1.3); q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; } st.bits = st.bits.filter(q => q.t < 2.4);
    this.places(st, dt); this.film(st, dt); this.seat(st); for (const p of G.players) p.pendingAct = p.pendingJump = false;
  },
  marks(st) { const [, y] = this.mid(st), u = (st.P[0].u + st.P[1].u) / 2; SF.CPS.forEach(([f, at], i) => { if (i > st.cp && f === st.flow && (f === 'fall' ? y : u) > at) { st.cp = i; st.tries = 0; } }); },
  topple(st, dt) {
    const y = this.mid(st)[1]; if (y > SF.END - 1000 && !st.topple) { st.topple = 0.01; Sfx.play('sfRumble'); Sfx.play('sfCreak'); if (st.link) this.part2(st, 60); const [x] = this.mid(st); FX.word('It’s tipping over!', x, y - 150, '#ffffff', 36); }
    if (st.topple) { st.topple += dt; fxShake(0.12); if (st.topple > 1.3 && st.veil < 1) { st.veilCol = '#e8cfa8'; st.veil = Math.min(1, st.veil + dt * 6); } if (st.topple > 1.72) this.toSlope(st); }
  },
  collect(st, dt) {
    const L = st.link, spin = L && Math.abs(L.av || 0) > 5, r = spin ? 104 : 58, V = this.mid(st), sl = st.flow === 'slope'; for (const s of st.so) { if (s.got) { s.got += dt; continue; } if (sl !== (s.k === 'u')) continue; if (s.k === 'u') { if (Math.abs(s.u - st.P[0].u) > 900) continue; [s.x, s.y] = this.at(st, s.u, s.z); } else if (Math.abs(s.y - V[1]) > 700 || Math.abs(s.x - V[0]) > 900) continue; for (const h of st.P) if (Math.hypot(s.x - h.x, s.y - h.y + 28) < r) { s.got = 0.01; st.got++; st.chain = st.t - (st.chT || -9) < 0.7 ? st.chain + 1 : 0; st.chT = st.t; Sfx.play('sfStar', st.chain); FX.glint(s.x, s.y); break; } }
  },
  places(st, dt) {
    const f = st.flow, y = this.mid(st)[1], k = f === 'fall' ? SF.part(y) : f === 'slope' ? 4 : 5; if (k !== st.part) { const was = st.part; st.part = k; if (k === 3 && was === 2) { Sfx.play('sfBoards'); FX.boom(SF.C, SF.FA, 1.4); } }
    const L = ['high', 'house', 'shaft', 'gold', 'blaze', 'night'][k]; if (st.look !== L) { st.look = L; Lumen.look(Object.assign({ soft: 0, deep: 0, bevel: 0.3, shadow: 0.36, haze: 0, sunOff: false }, FILM.LIGHT[L])); }
  },
  // the film camera: a little below them while they fall, ahead of them on the slope, and far back in the end
  film(st, dt) {
    const [x, y] = this.mid(st), f = Cam.cfg, k = st.part; let z, cx, cy, q = 9; const sep = Math.abs(st.P[0].y - st.P[1].y);
    if (st.flow === 'fall') { z = k === 0 ? (st.act ? 0.7 : 0.92) : k === 2 ? 0.8 : 0.74; z -= clamp((sep - 170) / 1600, 0, 0.1); if (st.topple) z = 0.66; const h = H / z; cx = k === 0 ? SF.C + (x - SF.C) * 0.6 : SF.C + (x - SF.C) * (k === 2 ? 0.2 : 0.34); cy = !st.act ? y - 70 : y + h * (k === 0 ? 0.17 : k === 2 ? 0.1 : 0.2) - sep * 0.2; q = 11; }
    else if (st.flow === 'slope') { z = 0.72; cx = x + 250; cy = y + 70 - Math.max(st.P[0].z, st.P[1].z) * 0.25; q = 12; }
    else if (st.flow === 'fly') { const far = clamp((SF.GY - y) / 900, 0, 1); z = 0.66 - far * 0.21; cx = x + 190; cy = y + (0.06 + far * 0.27) * H / z + st.P[0].vy * 0.1; q = 7; }
    else { const e = clamp((st.end - 0.7) / 1.6, 0, 1), s = e * e * (3 - 2 * e); z = 0.66 - s * 0.2; cx = st.bag.x; cy = SF.GY - 190 - s * 270; q = 4; }
    const C = st.cam; if (!C) st.cam = { x: cx, y: cy, z }; else { C.x += (cx - C.x) * Math.min(1, dt * (q === 11 ? 4 : q)); C.y += (cy - C.y) * Math.min(1, dt * q); C.z += (z - C.z) * Math.min(1, dt * 2.2); } f.zoom = f.min = st.cam.z; f.leash = false; Cam.cx = st.cam.x; Cam.cy = st.cam.y; Cam._z = st.cam.z; Cam.lx = 0; Cam.place();
  },

  // what this hero should do now: { x, link, dive, hop, duck }. The computer steers by it, and so do the prompts
  plan(st, id) {
    const h = st.P[id], o = st.P[1 - id], out = { x: h.x, link: false, dive: false, hop: false, duck: false, wide: false, d: 9e9, r: null }; if (st.cut) return out;
    if (st.flow === 'slope') {
      const e = st.dn.find(q => !(q.hit || q.by[id]) && q.u > h.u - 20); out.u = o.u; if (!e) return out; const d = e.u - h.u; out.d = d; out.r = e; if (e.t === 'b') out.link = d < 760; if (e.t === 'h') out.hop = d < e.n / 2 + 90 && d > 0; if (e.t === 'c') out.hop = d < 170 && d > 60; if (e.t === 'l') out.duck = d < 190; return out;
    }
    if (st.flow !== 'fall') { out.link = true; out.x = st.bag.x; return out; }
    const y = h.on ? h.y - 1 : h.y, r = st.rows.find(q => (q.y > y + 0.5 || q.k === 'g' && !q.hole && q.y > y - 3) && !(q.hole && (q.k === 't'))); if (!r) return out; out.r = r; out.d = r.y - h.y;
    if (r.k === 'g' && !r.hole) { const full = r.x1 - r.x0 > 400 || Math.abs(h.x - r.dx - SF.C) < 380; out.link = full; out.x = r.to[0] + r.dx; return out; } if (r.k === 'g') { out.x = clamp(h.x, r.hole[0] - r.hole[1] + 40, r.hole[0] + r.hole[1] - 40) + r.dx; return out; }
    if (r.k === 'w' && !r.hole) { out.dive = out.d < 330; out.x = r.to[id]; return out; } if (r.k === 'w') { out.x = clamp(h.x, r.hole[0] - r.hole[1] + 30, r.hole[0] + r.hole[1] - 30); out.dive = !this.holds(r, h.x) ? false : out.d < 330; return out; }
    if (r.k === 't') { out.x = r.to[Math.min(id, r.to.length - 1)] + r.dx; return out; }
    if (r.name === 'cradle') { const c = SF.C + Math.sin((st.t + Math.max(0, out.d) / 390) * 0.8 + r.i) * 210; out.x = c > SF.C ? c - 270 : c + 270; return out; }
    const g = r.gaps.map(q => q[0]); if (g.length < 2) out.x = g[0]; else { const first = h.x < o.x || (h.x === o.x && id === 0); out.x = first ? g[0] : g[1]; } return out;
  },
};

/* ---------- the drawing ---------- */
Object.assign(MODES.stuntfall, {
  backdrop() {
    const st = G.mst, y = this.mid(st)[1], was = Cam.y, up = v => { Cam.y = Cam.mapH() - H / Cam.z - v; }; if (st.flow === 'fall') { if (y < SF.DECK) { up(1700 * (1 - clamp((y - 800) / 5000, 0, 1))); Backdrop.draw('w36high'); } else { up(1300 * (1 - clamp((y - 7000) / 21000, 0, 1))); Backdrop.draw('w36gold'); } }
    else if (st.flow === 'slope') { up(900 * (1 - (st.P[0].u + st.P[1].u) / 2 / SF.U)); Backdrop.draw('w36blaze'); } else { up(clamp((SF.GY - Cam.y - H / Cam.z) * 0.3 + 60, 0, 700)); Backdrop.draw('w36night'); } Cam.y = was; return true;
  },

  draw() {
    const st = G.mst, t = G.clock, V = Cam.view(); ctx.lineCap = ctx.lineJoin = 'round'; if (st.flow === 'fall') this.paintFall(st, t, V); else if (st.flow === 'slope') this.paintSlope(st, t, V); else this.paintSet(st, t, V);
    this.stars(st, t, V); if (st.lift && st.flow === 'fall') this.paintLift(st, t, V); for (const q of st.bits) this.bit(q); if (st.flow === 'fall' && !st.act) FILM.slab(SF.C - 172, SF.C + 172, 1100, 'g', {}); this.heroes(st, t); if (st.flow === 'fall') this.front(st, t, V); if (st.flow === 'slope') this.crumble(st, t, V);
  },

  /* ----- the fall ----- */
  paintFall(st, t, V) {
    const C = SF.C, B = V.y + V.h, F = SF.FL, see = (a, b) => b > V.y && a < B; const tip = clamp((st.topple - 0.1) / 1.6, 0, 1); ctx.save(); if (tip) { const [x, y] = this.mid(st); ctx.translate(x, y); ctx.rotate(-tip * tip * 0.85); ctx.translate(-x, -y); V = { x: V.x - 700, y: V.y - 700, w: V.w + 1400, h: V.h + 1400 }; }
    if (V.y < 7400) { [[-420, 1700, 0, 0.8], [380, 2350, 1, 0.9], [-260, 2900, 2, 1], [440, 3450, 3, 1], [-480, 3700, 1, 1.1], [260, 4400, 0, 0.8], [-380, 4900, 3, 1.2], [420, 5500, 2, 0.9], [-200, 6100, 1, 1]].forEach(([x, y, k, s], i) => { if (see(y - 260, y + 160)) FILM.put('puff' + k, C + x + Math.sin(t * 0.1 + i) * 30, y, { s, flip: i & 1 }); }); if (V.y < 1700) FILM.put('ship', C, 1144, { s: 2 }); }
    // next door
    if (V.y > 5600 && !tip) for (const s of [0, 1]) { const top = V.y * 0.5 + 4060 + s * 300, x = s ? C + 440 + 120 : C - 440 - 120 - 300; for (let i = 0; i < 24; i++) { const y = top + i * 640; if (see(y, y + 640)) { FILM.put('tall' + (s ? 1 : i % 2 ? 0 : 0), x, y); if (!i) { ctx.fillStyle = '#5a3a3a'; ctx.fillRect(x - 10, y - 18, 320, 20); FILM.put('chim', x + 70, y - 16, { s: 0.7 }); FILM.put('chim', x + 200, y - 16, { s: 0.9 }); } } } }
    if (B > SF.ROOF - 480 && V.y < SF.ROOF + 40) { FILM.put('roof', C, SF.ROOF); this.neon(st, 'HOTEL GIGANTIC', C, SF.ROOF - 62, 50, 66, t); }
    if (B > SF.ROOF && V.y < SF.FA) {
      for (let i = 0; i < 11; i++) { const y = SF.ROOF + i * F; if (!see(y, y + F)) continue; ctx.fillStyle = '#2c1a24'; ctx.fillRect(C - 440, y, 880, 46); FILM.put('room' + i, C - 440, y + 44); this.room(st, i, y + 44, t); }
      for (let i = 0; i < 10; i++) { const y = SF.SH + i * F; if (see(y, y + F)) { FILM.put('shaft' + (i % 3 === 1 ? 1 : 0), C - 440, y); ctx.fillStyle = '#ffd890'; ctx.font = '700 28px "Lilita One", sans-serif'; ctx.textAlign = 'center'; ctx.fillText('' + (10 - i), C, y + 230); for (const s of [-1, 1]) Lumen.lamp(C + s * 219, y + (i % 3 === 1 ? 392 : 132), 300, i % 3 === 1 ? '#ff9a6a' : '#ffd890', 0.8); } }
      for (let i = 0; i < 21; i++) { const y = SF.ROOF + i * F; if (see(y, y + F) && y < SF.FA) { FILM.put('cut', C - 440, y); FILM.put('cut', C + 440, y, { flip: true }); if (i < 11) for (const s of [-1, 1]) { ctx.fillStyle = '#ffd447'; ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 3; circle(C + s * 466, y + 300, 21); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#3a2410'; ctx.font = '700 24px "Lilita One", sans-serif'; ctx.textAlign = 'center'; ctx.fillText('' + (21 - i), C + s * 466, y + 309); } } }
    }
    if (B > SF.FA) { const y0 = SF.FA; for (let i = 0; i < 14; i++) { const y = y0 + i * F; if (see(y, y + F) || tip) FILM.put('face' + ((i * 2) % 3), C - 440, y); } if (V.y < y0 + 700) this.wound(st, y0, t); if (st.topple) { ctx.strokeStyle = 'rgba(40,16,20,0.8)'; ctx.lineWidth = 6; const k = clamp(st.topple * 1.4, 0, 1), y = SF.END - 1000; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(C + s * 440, y); for (let i = 1; i <= 9 * k; i++) ctx.lineTo(C + s * (440 - i * 52), y + 60 + (i % 2 ? 46 : -10) + i * 18); ctx.stroke(); } } }
    Lumen.mark(); for (const r of st.rows) if (see(r.y - 360, r.y + 120)) this.row(st, r, t, V); for (const o of st.ob) if (see(o.y - 700, o.y + 700)) this.thing(st, o, t, V); if (V.y < SF.DECK) this.crew(st, t); ctx.restore();
  },
  // the cameraman jumped with them, and films the whole of it
  crew(st, t) { if (!st.act) return; const [, y] = this.mid(st), u = clamp((y - 1300) / 500, 0, 1), k = clamp((SF.DECK - 500 - y) / 500, 0, 1); if (y > SF.DECK - 200) return; const x = SF.C + 520 - u * 150 + (1 - k) * 420 + Math.sin(t * 0.9) * 46, Y = y - 60 + (1 - u) * -500 + Math.sin(t * 1.3) * 60; FILM.put('faller' + (Math.sin(t * 9) > 0 ? 0 : 1), x, Y, { s: 1.15, rot: -0.2 + Math.sin(t * 1.1) * 0.16 }); if (Math.sin(t * 2) > -0.4) { ctx.fillStyle = '#ff4a3a'; circle(x - 44, Y - 54, 4); ctx.fill(); } },
  // letters of tubes, a few of them tired
  neon(st, word, x, y, w, size, t, hole) { ctx.save(); ctx.font = `700 ${size}px "Lilita One", sans-serif`; ctx.textAlign = 'center'; [...word].forEach((ch, i) => { const X = x + (i - (word.length - 1) / 2) * w; if (ch === ' ' || hole && Math.abs(X - hole[0]) < hole[1]) return; const on = !((i * 7) % 11 === 3 && Math.sin(t * 13 + i) > 0.2); ctx.lineWidth = size * 0.22; ctx.strokeStyle = '#3a1420'; ctx.strokeText(ch, X, y); ctx.fillStyle = on ? '#ffe9b0' : '#a8705a'; ctx.fillText(ch, X, y); ctx.lineWidth = size * 0.05; ctx.strokeStyle = on ? '#ff7a5a' : '#6a3a34'; ctx.strokeText(ch, X, y); if (on && i % 3 === 1) Lumen.lamp(X, y - size * 0.3, size * 1.7, '#ff9a6a', 0.55); }); ctx.restore(); },
  // what lives in the rooms
  room(st, i, y, t) {
    const C = SF.C, L = (x, Y, r, col, k) => Lumen.lamp(C + x, y + Y, r, col, k); if (i === 1) L(0, 170, 420, '#ffe2a0', 0.8); if (i === 3) for (const x of [-390, -230, 230, 390]) L(x, 540, 110, '#ff9a4a', 0.7); if (i === 5) for (const x of [-110, 110]) L(x, 60, 200, '#ffd890', 0.8); if (i === 6) { L(0, 110, 320, '#ff8ad0', 0.7); for (const x of [-300, 0, 300]) L(x, 300, 180, '#8ad0ff', 0.4); } if (i === 8) { for (const x of [-250, -80, 80, 250]) L(x, 590, 130, '#ffe08a', 0.7); FILM.beam(C - 300, y + 20, 1.15, 640, '#fff2c8', 0.12, 0.16); FILM.beam(C + 300, y + 20, 1.99, 640, '#fff2c8', 0.12, 0.16); }
    if (i === 10) { const k = 0.6 + 0.3 * Math.sin(t * 17); for (const x of [-310, 310]) L(x, 510, 190, '#ff8a3a', k); for (const [x, Y, f] of [[-140, 300, 1], [160, 330, -1], [-110, 460, -1]]) { const u = (t * 1.3 + Y) % 1; for (let q = 0; q < 6; q++) { const v = (u + q / 6) % 1; ctx.fillStyle = `rgba(255,255,255,${0.5 * (1 - v)})`; circle(C + x + f * v * 150, y + Y - v * 40, 8 + v * 26); ctx.fill(); } } }
    const w = SF.WATER.find(q => q[0] === i); if (!w) return; const a = w[1], b = w[2], p = st.pour[i], lv = p ? clamp(p / 1.5, 0, 1) : 0; if (lv) { ctx.fillStyle = i === 2 ? '#7ab8c0' : '#3a7a84'; ctx.fillRect(C - 436, a, 872, (b - a) * lv); ctx.strokeStyle = 'rgba(20,60,80,0.3)'; ctx.lineWidth = 2; ctx.beginPath(); for (let Y = a; Y < a + (b - a) * lv; Y += 34) { ctx.moveTo(C - 436, Y); ctx.lineTo(C + 436, Y); } for (let X = -436; X < 440; X += 48) { ctx.moveTo(C + X, a); ctx.lineTo(C + X, a + (b - a) * lv); } ctx.stroke(); }
    const Y = a + (b - a) * lv; if (lv < 1) { ctx.fillStyle = 'rgba(236,252,255,0.9)'; ctx.beginPath(); ctx.moveTo(C - 440, Y + 9); for (let x = -440; x <= 440; x += 20) ctx.lineTo(C + x, Y + Math.sin(x * 0.04 + t * 3) * 4); ctx.lineTo(C + 440, Y + 9); ctx.fill(); if (i === 2) for (const x of [-250, 210, 330]) this.bit({ k: 'duck', x: C + x + Math.sin(t + x) * 14, y: Y - 6 + Math.sin(t * 2 + x) * 3, r: Math.sin(t * 2 + x) * 0.1, s: 1, i: 0 }); }
    if (i === 9 && !p) for (let q = 0; q < 14; q++) { const v = 40 + (q * 37) % 60, d = q & 1 ? 1 : -1, X = C + (((q * 211 + t * v * d) % 840) + 840) % 840 - 420, Q = a + 60 + (q * 97) % 420; FILM.put('fish' + q % 3, X, Q + Math.sin(t * 2 + q) * 9, { flip: d < 0, s: 0.8 + (q % 4) * 0.16 }); }
  },
  // the hole they come out of
  wound(st, y, t) { const C = SF.C; ctx.fillStyle = '#1a0f16'; ctx.strokeStyle = '#4a2020'; ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i <= 18; i++) { const u = i / 18, x = C - 330 + u * 660, q = Math.sin(u * 3.14); ctx.lineTo(x, y + q * 150 + (i % 2 ? 34 : -6)); } ctx.lineTo(C + 330, y - 40); ctx.lineTo(C - 330, y - 40); ctx.closePath(); ctx.fill(); ctx.stroke(); Lumen.lamp(C, y + 40, 360, '#ff9a5a', 0.6 + 0.2 * Math.sin(t * 20)); const p = softPuff('rgba(120,96,110,0.55)'); for (let i = 0; i < 12; i++) { const u = (t * 0.22 + i / 12) % 1, s = 90 + u * 170; ctx.globalAlpha = 0.7 * (1 - u); ctx.drawImage(p, C - 300 + (i * 137) % 600 - s / 2 + Math.sin(t + i) * 20, y + 60 - u * 260 - s / 2, s, s); } ctx.globalAlpha = 1; },

  row(st, r, t, V) {
    const x0 = r.x0 + r.dx, x1 = r.x1 + r.dx, y = r.y, hole = r.hole && [r.hole[0] + r.dx, r.hole[1]], c = ctx, o = { hole, seed: r.i }; if (r.name === 'hatch' && !r.broke) return;
    if (r.name === 'banner') {   // a plane pulls it along
      c.save(); const n = 34, w = (x1 - x0) / n, f = x => y + Math.sin(x * 0.011 + t * 5) * 9, word = 'THE LONGEST FALL'; for (let i = 0; i < n; i++) { const a = x0 + i * w; if (hole && Math.abs(a + w / 2 - hole[0]) < hole[1]) continue; c.fillStyle = Math.sin(a * 0.011 + t * 5) > 0.3 ? '#fff8ea' : '#f4e4cc'; c.beginPath(); c.moveTo(a, f(a) - 26); c.lineTo(a + w + 1, f(a + w) - 26); c.lineTo(a + w + 1, f(a + w) + 44); c.lineTo(a, f(a) + 44); c.fill(); c.strokeStyle = '#c8303a'; c.lineWidth = 7; c.beginPath(); c.moveTo(a, f(a) - 24); c.lineTo(a + w, f(a + w) - 24); c.moveTo(a, f(a) + 42); c.lineTo(a + w, f(a + w) + 42); c.stroke(); } c.font = '700 54px "Lilita One", sans-serif'; c.textAlign = 'center'; c.fillStyle = '#c8303a'; [...word].forEach((ch, i) => { const X = x0 + 50 + i * (x1 - x0 - 100) / (word.length - 1); if (!hole || Math.abs(X - hole[0]) > hole[1]) c.fillText(ch, X, f(X) + 28); }); c.strokeStyle = '#4a3a3a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x1, f(x1) - 24); c.lineTo(x1 + 90, y + 4); c.lineTo(x1, f(x1) + 42); c.moveTo(x1 + 90, y + 4); c.lineTo(x1 + 190, y); c.stroke(); FILM.put('plane1', x1 + 290, y + Math.sin(t * 3) * 6, { s: 1.5 }); c.translate(x1 + 290 + 58 * 1.5, y); c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(0, Math.sin(t * 3) * 6, 5, 50, 0, 0, 6.3); c.fill(); c.restore(); return;
    }
    if (r.name === 'pane') { for (const s of [0, 1]) { const X = s ? x1 : x0, gone = r.broke ? r.broke : 0, Y = y - 250 - gone * 160 + Math.sin(t * 2 + s) * 6; c.strokeStyle = '#3a3a48'; c.lineWidth = 4; c.beginPath(); c.moveTo(X + (s ? 40 : -40), Y + 60); c.lineTo(X + (s ? -20 : 20), gone ? Y + 200 : y); c.stroke(); FILM.put('copter', X + (s ? 40 : -40), Y, { s: 1.5, flip: !s, rot: s ? 0.06 : -0.06 }); c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(X + (s ? 55 : -55), Y - 84, 170 + Math.sin(t * 60) * 20, 7, 0, 0, 6.3); c.fill(); } FILM.slab(x0, x1, y, 'g', o); this.cracks(st, r); return; }
    if (r.name === 'cradle') { c.strokeStyle = '#3a3444'; c.lineWidth = 5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(SF.C + r.dx + s * 120, y - 120); c.lineTo(SF.C + r.dx * 0.8 + s * 110, y - 1500); c.stroke(); } FILM.put('cradle', SF.C + r.dx, y + 4 + r.shake * 5); return; }
    if (r.name === 'wash') { this.washing(st, r, t, x0, x1, y, hole); return; }
    if (r.name === 'sign') { this.neon(st, r.i & 1 ? 'GRAND HOTEL' : 'GIGANTIC', SF.C, y - 14, r.i & 1 ? 76 : 100, 96, t, hole && [hole[0], hole[1] - 20]); }
    if (r.name === 'scaf') { c.save(); for (const [w, q] of [[13, '#241c2c'], [8, '#c89a4a']]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); for (const x of [x0 + 20, x1 - 20]) { c.moveTo(x, y - 300); c.lineTo(x, y + 150); } for (const s of [0, 1]) { const x = s ? x1 - 20 : x0 + 20, d = s ? -1 : 1; c.moveTo(x, y + 150); c.lineTo(x + d * 130, y + 40); c.moveTo(x, y - 160); c.lineTo(x + d * 80, y); } c.stroke(); } c.restore(); }
    if (r.gaps) { let a = r.x0; for (const [g, h] of r.gaps) { FILM.slab(a + r.dx, g - h + r.dx, y + r.shake * 3, r.k, o); a = g + h; } FILM.slab(a + r.dx, x1, y + r.shake * 3, r.k, o); const my = this.mid(st)[1]; for (const [g, h] of r.gaps) { for (const s of [-1, 1]) { c.fillStyle = Math.sin(t * 9) > -0.3 ? '#8affb0' : '#3a7a54'; c.strokeStyle = '#12301e'; c.lineWidth = 2; circle(g + s * (h + 16), y + 20, 6.5); c.fill(); c.stroke(); Lumen.lamp(g + s * (h + 16), y + 20, 60, '#8affb0', 0.7); } if (y > my && y < my + 760) for (let i = 0; i < 3; i++) { const u = (t * 1.5 + i / 3) % 1; c.globalAlpha = Math.sin(u * 3.14) * 0.9; c.strokeStyle = '#173a26'; c.lineWidth = 11; const Y = y - 64 + u * 84; c.beginPath(); c.moveTo(g - 19, Y - 9); c.lineTo(g, Y + 9); c.lineTo(g + 19, Y - 9); c.stroke(); c.strokeStyle = '#a8ffc4'; c.lineWidth = 6; c.stroke(); c.globalAlpha = 1; } } return; }
    FILM.slab(x0, x1, y + r.shake * 2, r.k, o); this.cracks(st, r);
    if (r.broke && r.k === 'g') for (const [i, , b] of SF.WATER) if (b === y && st.pour[i] < 2.6) this.falls(st, st.pour[i], t, hole ? hole[0] : SF.C, y, V);
  },
  cracks(st, r) { if (r.k !== 'g' || r.hole || !r.cx) return; for (const i of [0, 1]) if (r.crack[i] > 0.02) FILM.cracks(r.cx[i] + r.dx, r.y, 0.5 + r.crack[i], 3 + i); },
  // the water of a storey comes down after them
  falls(st, p, t, x, y, V) { const w = 118 * (1 - clamp((p - 1.5) / 1.1, 0, 1)), y1 = Math.min(V.y + V.h + 40, y + 700 * p), y0 = y + Math.max(0, p - 1.6) * 900; if (y1 <= y0 || w < 4) return; const g = ctx.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, 'rgba(150,226,240,0.2)'); g.addColorStop(0.2, 'rgba(110,208,232,0.72)'); g.addColorStop(0.8, 'rgba(110,208,232,0.72)'); g.addColorStop(1, 'rgba(150,226,240,0.2)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w * 0.8, y0); for (let Y = y0; Y <= y1; Y += 40) ctx.lineTo(x - w * (0.8 + Math.sin(Y * 0.02 + t * 9) * 0.12), Y); for (let Y = y1; Y >= y0; Y -= 40) ctx.lineTo(x + w * (0.8 + Math.sin(Y * 0.02 + t * 8 + 2) * 0.12), Y); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4; for (let i = 0; i < 12; i++) { const X = x - w * 0.7 + (i / 11) * w * 1.4, a = y0 + ((i * 173 + t * 1500) % Math.max(60, y1 - y0)); ctx.beginPath(); ctx.moveTo(X, a); ctx.lineTo(X, Math.min(y1, a + 70)); ctx.stroke(); } for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(255,255,255,0.7)'; circle(x - w + i * w / 2 + Math.sin(t * 9 + i) * 8, y1 - 8, 16 + (i % 2) * 9); ctx.fill(); } },
  washing(st, r, t, x0, x1, y, hole) {
    const c = ctx, sag = x => 34 * (1 - ((x - SF.C) / 440) ** 2), torn = hole ? 1 : 0; c.save(); c.strokeStyle = '#f4ead8'; c.lineWidth = 3.4; if (!torn) { c.beginPath(); for (let x = x0; x <= x1; x += 20) c.lineTo(x, y + sag(x)); c.stroke(); } else for (const s of [-1, 1]) { const e = hole[0] + s * hole[1]; c.beginPath(); c.moveTo(s < 0 ? x0 : x1, y); c.quadraticCurveTo((e + (s < 0 ? x0 : x1)) / 2, y + 60, e, y + 150 + Math.sin(t * 4) * 8); c.stroke(); }
    const n = 9; for (let i = 0; i < n; i++) { const x = x0 + 60 + i * (x1 - x0 - 120) / (n - 1); if (torn && Math.abs(x - hole[0]) < hole[1] + 30) continue; const Y = y + (torn ? 30 : sag(x)), w = Math.sin(t * 2.4 + i * 1.7) * 0.12, col = ['#e0523a', '#fff4e4', '#5fb0c8', '#ffd447', '#8ac06a', '#e88aa8'][(i + r.i) % 6], e = tMix(col, '#241430', 0.6); c.save(); c.translate(x, Y); c.rotate(w); const k = (i + r.i) % 4; c.fillStyle = col; c.strokeStyle = e; c.lineWidth = 3; c.beginPath(); if (k === 0) { c.moveTo(-26, 0); c.lineTo(26, 0); c.lineTo(46, 22); c.lineTo(32, 34); c.lineTo(24, 26); c.lineTo(24, 84); c.lineTo(-24, 84); c.lineTo(-24, 26); c.lineTo(-32, 34); c.lineTo(-46, 22); } else if (k === 1) { c.moveTo(-30, 0); c.lineTo(30, 0); c.lineTo(36, 92); c.lineTo(8, 92); c.lineTo(0, 34); c.lineTo(-8, 92); c.lineTo(-36, 92); } else if (k === 2) { c.rect(-40, 0, 80, 108); } else { c.moveTo(-30, 0); c.lineTo(30, 0); c.quadraticCurveTo(52, 42, 34, 60); c.lineTo(4, 52); c.lineTo(0, 40); c.lineTo(-4, 52); c.lineTo(-34, 60); c.quadraticCurveTo(-52, 42, -30, 0); } c.closePath(); c.fill(); c.stroke(); if (k === 2 || k === 3) for (let q = 0; q < 6; q++) { c.fillStyle = 'rgba(255,255,255,0.7)'; circle(-24 + (q % 3) * 24, 18 + (q / 3 | 0) * 28, 5); c.fill(); } for (const s of [-1, 1]) { c.fillStyle = '#c89a5a'; c.fillRect(s * 22 - 3, -9, 6, 17); } c.restore(); } c.restore();
  },

  thing(st, o, t) {
    const c = ctx, k = o.hit ? Math.exp(-o.hit * 4) : 0; if (o.t === 'geese') { for (let i = 0; i < 7; i++) { const q = i ? Math.ceil(i / 2) : 0, s = i & 1 ? -1 : 1, X = o.x - o.n * q * 62 + (o.hit ? s * o.hit * 200 * (q ? 1 : 0.2) : 0), Y = o.y + s * q * 36 - (o.hit ? o.hit * 240 : 0); FILM.put('goose' + (Math.sin(t * 11 + i) > 0 ? 0 : 1), X, Y + Math.sin(t * 3 + i) * 6, { s: 1.15, flip: o.n < 0 }); } }
    if (o.t === 'ball') { FILM.put('aball', o.x, o.y + Math.sin(t) * 8 + k * 20, { s: 1.06, sy: 1 - 0.14 * k * Math.cos((o.hit || 0) * 18) }); const f = Math.sin(t * 3) > 0.5; if (f) Lumen.lamp(o.x, o.y - 60, 160, '#ffb04a', 0.8); }
    if (o.t === 'chand' && !o.gone) { const a = Math.sin(t * 1.3) * 0.05 + k * Math.sin((o.hit || 0) * 9) * 0.5; c.save(); c.translate(o.x, SF.ROOF + SF.FL + 40); c.rotate(a); FILM.put('chand', 0, o.y - SF.ROOF - SF.FL - 40, { s: 1.06 }); c.restore(); } if (o.t === 'cake') { const s = 1 - Math.min(0.62, (o.sq || 0) * 0.3) - 0.12 * k; FILM.put('cake', o.x, o.y - 2, { sy: s, s: 1 }); } if (o.t === 'dino' && !o.gone) FILM.put('dino', o.x, o.y - 28, { s: 1.02 }); if (o.t === 'shark' && o.y < SF.SH) FILM.put('shark', o.x, o.y + Math.sin(t * 1.7) * 12, { flip: o.f < 0, rot: o.fall ? 1 : Math.sin(t * 2) * 0.06, s: 0.92 });
    if (o.t === 'awn') FILM.put('awn' + o.n, o.x, o.y + k * 16 * Math.cos((o.hit || 0) * 22), { sy: 1 - k * 0.3 });
    if (o.t === 'pole') { c.strokeStyle = '#2a2030'; c.lineWidth = 24; c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(o.x + 26, o.y - 30); c.stroke(); c.strokeStyle = '#ffd447'; c.lineWidth = 17; c.stroke(); c.fillStyle = '#fff2b0'; c.strokeStyle = '#2a2030'; c.lineWidth = 4; circle(o.x, o.y, 14); c.fill(); c.stroke(); const w = Math.sin(t * 5 + o.x) * 9; c.fillStyle = '#e0523a'; c.beginPath(); c.moveTo(o.x + 14, o.y - 22); c.quadraticCurveTo(o.x + 60, o.y - 40 + w, o.x + 110, o.y - 20 - w); c.lineTo(o.x + 104, o.y + 26 - w); c.quadraticCurveTo(o.x + 60, o.y + 6 + w, o.x + 16, o.y + 16); c.closePath(); c.fill(); c.lineWidth = 3; c.stroke(); FILM.star && (c.save(), c.translate(o.x + 58, o.y - 6), FILM.star(c, '#ffe2a0', null, 13), c.restore()); }
    if (o.t === 'wreck') { c.strokeStyle = '#1c1824'; c.lineWidth = 9; c.beginPath(); c.moveTo(o.x, o.y - 600); c.lineTo(o.x, o.y); c.lineTo(o.wx || o.x, (o.wy || o.y) - 60); c.stroke(); c.strokeStyle = '#8a94a8'; c.lineWidth = 4; c.setLineDash([12, 8]); c.stroke(); c.setLineDash([]); FILM.put('wball', o.wx || o.x, o.wy || o.y, { rot: -(o.a || 0) * 0.8, s: 1.06 }); }
  },

  paintLift(st, t, V) { const l = st.lift; if (l.y < V.y - 60 || l.y > V.y + V.h + 420) { if (l.on && !l.stop && l.y > V.y - 700) for (const s of [-1, 1]) Lumen.lamp(SF.C + s * 200, V.y, 160, '#ffb060', 0.6); return; } const shake = l.stop ? 0 : Math.sin(t * 60) * 1.6; FILM.put('lift', SF.C + shake, l.y - 14); Lumen.lamp(SF.C, l.y - 200, 260, '#ffe0a0', 0.8); if (l.stop && l.stop < 4) { ctx.fillStyle = '#ffe9a8'; ctx.font = '700 40px "Lilita One", sans-serif'; ctx.textAlign = 'center'; ctx.fillText('▼', SF.C, l.y - 290); } },

  /* ----- everybody ----- */
  heroes(st, t) {
    const [a, b] = st.P, L = st.link, F = st.flow, S = 2.1; if (!L && (F === 'fall' || F === 'fly') && Math.hypot(a.x - b.x, a.y - b.y) > 20) { const sag = clamp(330 - Math.hypot(a.x - b.x, a.y - b.y), 0, 330) * 0.3; ctx.lineCap = 'round'; for (const [w, q] of [[5, 'rgba(30,22,36,0.55)'], [2.4, a.hang || b.hang ? '#ffe27a' : 'rgba(240,236,224,0.8)']]) { ctx.strokeStyle = q; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a.x, a.y - 26); ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - 26 - sag, b.x, b.y - 26); ctx.stroke(); } }
    for (const h of st.P) {
      const o = st.P[1 - h.id], to = Math.atan2(o.y - h.y, o.x - h.x), fall = F === 'fall' || F === 'fly'; let hands = null, rot = 0, face = h.face, air = true, vy = 300, vx = 0, mood = '', s = S, sy = 1, sx = 1, gaze, x = h.x, y = h.y, pose = '';
      if (L && !L.slope) { const q = h.id === L.left ? 1 : -1, sp = Math.abs(L.av) > 4; face = q; rot = L.phi + (sp ? 0 : Math.sin(t * 5 + h.id) * 0.05); hands = [[q * 19, -16], [-q * 15, sp ? -20 : -26 + Math.sin(t * 12 + h.id) * 3]]; if (q < 0) hands = [hands[1], hands[0]]; mood = sp ? 'wow' : 'happy'; }
      else if (F === 'fall' && h.on) { air = false; vy = 0; vx = Math.abs(h.vx) > 30 ? h.vx * 0.6 : 0; mood = h.stun > 0 ? '' : h.on.k === 'g' ? 'wow' : ''; if (h.reach) { hands = [[Math.cos(to) * 17 - 2, -17 + Math.sin(to) * 12], [Math.cos(to) * 17 + 2, -14 + Math.sin(to) * 12]]; face = Math.cos(to) > 0 ? 1 : -1; } sy = 1 - h.land * 0.22; sx = 1 + h.land * 0.16; }
      else if (fall && !(F === 'fly' && h.down)) {
        const w = Math.sin(t * 14 + h.id * 2) * 2.4; rot = h.pole ? h.rot : clamp(h.vx / 1500, -0.35, 0.35); hands = [[-12 - h.wide * 5, -29 + h.wide * 12 + w], [12 + h.wide * 5, -29 + h.wide * 12 - w]]; mood = h.dive > 0.5 ? 'fierce' : 'wow'; if (h.dive > 0.05 && !h.pole) { rot = rot * (1 - h.dive) + h.face * 2.75 * h.dive; hands = [[-9, -8], [9, -8]]; sy = 1 + h.dive * 0.08; } if (h.pole) hands = [[-5, -33], [5, -33]];
        if (h.reach) { hands = [[Math.cos(to) * 17 - 2, -18 + Math.sin(to) * 13], [Math.cos(to) * 17 + 2, -15 + Math.sin(to) * 13]]; face = Math.cos(to) > 0 ? 1 : -1; rot = Math.sin(to) * 0.3; mood = 'happy'; } if (h.stun > 0) { rot += Math.sin(st.t * 24) * 0.5; mood = ''; } if (this.water(st, h.y) >= 0) { rot += Math.sin(t * 4 + h.id) * 0.14; vy = 100; }
      } else if (F === 'slope') { air = h.z > 4; vx = 0; vy = h.vz > 0 ? -200 : 200; rot = st.a * 0.62 + (h.z > 4 ? -0.2 : -0.12); face = 1; hands = h.z > 4 ? [[-15, -25], [15, -26]] : [[-15, -20 + Math.sin(t * 15 + h.id) * 2], [14, -21 - Math.sin(t * 13 + h.id) * 2]]; if (h.duck > 0.3 && h.z <= 4) { rot = -1.15; hands = [[-8, -8], [10, -9]]; y += 8; } if (L) { const q = h.id === L.left ? 1 : -1; hands = q > 0 ? [[-14, -22], [18, -16]] : [[-18, -16], [14, -22]]; mood = 'happy'; } else if (h.reach) { const q = o.x > h.x ? 1 : -1; hands = [[q * 16 - 2, -18], [q * 16 + 2, -15]]; } if (h.stun > 0) { rot += Math.sin(st.t * 26) * 0.34; mood = ''; } if (h.hole) { rot = Math.sin(t * 9) * 0.3; hands = [[-7, -33], [7, -33]]; mood = 'scared'; } if (!mood) mood = h.z > 60 ? 'wow' : 'fierce'; }
      else { air = h.hop > 4; vy = 0; mood = 'happy'; if (st.end > 1.2) { const q = h.id ? -1 : 1; hands = q > 0 ? [[-13, -30], [18, -24]] : [[-18, -24], [13, -30]]; } sy = 1 - Math.max(0, st.bag.sq) * 0.24; }
      if (h.hole) { const [X, Y] = this.at(st, h.u, 6); ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(h.x, h.y - 40); ctx.lineTo(X, Y); ctx.lineTo(o.x, o.y - 26); ctx.stroke(); }
      const p = G.players[h.id]; p.hide = false; if (hands && !h.reach || L) hands.sort((m, n) => m[0] - n[0]); Lens.hero(h.id, x, y, { s, rot, face, vx, vy, air, hands, mood, stun: h.stun > 0.05, sx, sy, gaze, pose }); p.hide = true; if (h.cream > 0.05) { ctx.save(); ctx.translate(x, y - 27 * 1); ctx.rotate(rot); ctx.fillStyle = `rgba(255,248,240,${Math.min(1, h.cream * 2)})`; for (const [X, Y, r] of [[-15, -25, 8], [0, -30, 11], [14, -25, 8], [-20, -15, 5]]) { circle(X, Y, r); ctx.fill(); } ctx.fillStyle = '#e0304a'; circle(1, -42, 6); ctx.fill(); ctx.restore(); }
      if (h.wet > 0.2 && fall && Math.random() < 0.3) FX.splash(h.x, h.y - 20, 0.12, '#dff8ff');
    }
  },
  bit(q) {
    const c = ctx; c.save(); c.translate(q.x, q.y); c.rotate(q.r); c.scale(q.s, q.s); if (q.t > 1.8) c.globalAlpha = Math.max(0, (2.4 - q.t) / 0.6); c.lineWidth = 2.6; c.lineJoin = 'round'; const P = (pts, f, e) => { c.beginPath(); for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fillStyle = f; c.fill(); if (e) { c.strokeStyle = e; c.stroke(); } }, k = q.k, i = q.i;
    if (k === 'glass') { P([[-15, 8, 4, -17, 17, 9], [-20, -6, 12, -12, 16, 10, -8, 13], [-8, -16, 12, 3, -4, 16]][i % 3].flat(), 'rgba(226,250,255,0.86)', '#4a92ac'); c.strokeStyle = '#ffffff'; c.beginPath(); c.moveTo(-5, 4); c.lineTo(4, -7); c.stroke(); } else if (k === 'plank') P([-32, -7, 28, -9, 34, 6, -28, 8], ['#e0a862', '#c88a4a', '#e8b878'][i % 3], '#5a3418'); else if (k === 'crumb') P([-9, -7, 7, -9, 10, 6, -6, 9], '#f4e4c8', '#8a6848'); else if (k === 'brick') P([-15, -8, 15, -8, 15, 8, -15, 8], ['#c85a40', '#e0b48a', '#a84a34'][i % 3], '#3a1814'); else if (k === 'cloth') { c.globalAlpha *= 0.96; P([-24, -10, 6, -20, 26, 2, 2, 19, -18, 12], ['#fff4e4', '#e0523a', '#5fb0c8', '#ffd447'][i % 4], '#4a3040'); }
    else if (k === 'crystal') P([0, -15, 9, 0, 0, 16, -9, 0], '#e4fbff', '#5a8aa8'); else if (k === 'candle') { P([-4, -14, 4, -14, 4, 14, -4, 14], '#fffaf0', '#8a6a3a'); c.fillStyle = '#ffb04a'; c.beginPath(); c.ellipse(0, -20, 4, 8, 0, 0, 6.3); c.fill(); } else if (k === 'cream') { c.fillStyle = i & 1 ? '#fff8ee' : '#ffd8e0'; c.beginPath(); c.arc(0, 0, 13, 0, 6.3); c.arc(12, 4, 9, 0, 6.3); c.arc(-11, 5, 8, 0, 6.3); c.fill(); } else if (k === 'cherry') { c.fillStyle = '#e0304a'; c.strokeStyle = '#5a1020'; circle(0, 0, 9); c.fill(); c.stroke(); } else if (k === 'bone') { for (const [w, f] of [[13, '#5a4a34'], [7.6, '#f4ecd4']]) { c.strokeStyle = c.fillStyle = f; c.lineWidth = w; c.beginPath(); c.moveTo(-24, 0); c.lineTo(24, 0); c.stroke(); for (const [X, Y] of [[-28, -6], [-28, 6], [28, -6], [28, 6]]) { circle(X, Y, w * 0.62); c.fill(); } } } else if (k === 'skull') FILM.put('skull', 0, 0, { s: 1.1 });
    else if (k === 'bball') { c.fillStyle = ['#e0403a', '#3f8fe0', '#4fb05a', '#ffb02c', '#9a5ac8'][i % 5]; c.strokeStyle = '#1c1420'; circle(0, 0, 23); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(-8, -10, 7, 4, -0.6, 0, 6.3); c.fill(); c.fillStyle = '#1c1420'; for (const [X, Y] of [[5, -6], [12, -1], [4, 4]]) { circle(X, Y, 2.8); c.fill(); } } else if (k === 'pin') { c.beginPath(); c.moveTo(-6, 24); c.quadraticCurveTo(-13, 6, -5, -8); c.quadraticCurveTo(-9, -24, 0, -25); c.quadraticCurveTo(9, -24, 5, -8); c.quadraticCurveTo(13, 6, 6, 24); c.closePath(); c.fillStyle = '#fffaf0'; c.fill(); c.strokeStyle = '#4a3a44'; c.stroke(); c.strokeStyle = '#e0403a'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-5, -9); c.lineTo(5, -9); c.stroke(); } else if (k === 'paper') P([-13, -17, 13, -15, 12, 17, -14, 15], '#fffdf4', '#a8a8b8'); else if (k === 'duck') { c.fillStyle = '#ffd447'; c.strokeStyle = '#7a4a10'; c.beginPath(); c.ellipse(0, 0, 20, 12, 0, 0, 6.3); c.fill(); c.stroke(); circle(13, -13, 10); c.fill(); c.stroke(); P([21, -14, 32, -10, 21, -7], '#f0782c', '#7a4a10'); c.fillStyle = '#2a1a10'; circle(16, -15, 2); c.fill(); } else if (k === 'ring') { for (const [w, f] of [[19, '#5a1c24'], [14, '#f0563a']]) { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.ellipse(0, 0, 32, 20, 0, 0, 6.3); c.stroke(); } c.setLineDash([20, 21]); c.strokeStyle = '#fffaf0'; c.lineWidth = 14; c.stroke(); c.setLineDash([]); } else if (k === 'quill') { c.strokeStyle = '#8a8090'; c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(0, -9, 15, 0); c.quadraticCurveTo(0, 8, -14, 0); c.fill(); c.lineWidth = 1.6; c.stroke(); } else if (k.startsWith('fish')) FILM.put(k, 0, 0, { s: 1.15 }); c.restore();
  },
  stars(st, t, V) {
    const c = ctx; for (const s of st.so) {
      if (s.k === 'u' && st.flow !== 'slope' || s.k === 'w' && st.flow === 'slope') continue; let { x, y } = s; if (s.k === 'u') [x, y] = this.at(st, s.u, s.z); if (y < V.y - 40 || y > V.y + V.h + 40 || x < V.x - 40 || x > V.x + V.w + 40 || s.got > 0.24) continue; const q = s.got ? s.got / 0.24 : 0; c.save(); c.translate(x, y - q * 26); c.scale((1 + q * 0.5) * (0.62 + 0.38 * Math.abs(Math.cos(t * 2.4 + y * 0.01))), 1 + q * 0.5); c.globalAlpha = 1 - q; FILM.star(c, '#7a4410', null, 22.5); FILM.star(c, '#ffd447', null, 18.5); c.fillStyle = '#fff6c4'; c.beginPath(); c.ellipse(-3.5, -5, 4.4, 3, -0.6, 0, 6.3); c.fill(); c.restore();
    }
  },
  // water in front of whoever is in it, and clouds close to the lens
  front(st, t, V) {
    for (const [i, a, b] of SF.WATER) if (!st.pour[i] && b > V.y && a < V.y + V.h) { ctx.fillStyle = 'rgba(70,190,220,0.2)'; ctx.fillRect(SF.C - 436, a + 4, 872, b - a - 6); }
    if (V.y < 6600) for (const [x, y, k, s] of [[-760, 2060, 1, 1.5], [800, 3020, 0, 1.6], [820, 4520, 2, 1.7]]) { const Y = y + (y - V.y - V.h / 2) * 0.5; if (Y > V.y - 300 && Y < V.y + V.h + 300) FILM.put('puff' + k, SF.C + x, Y, { s, a: 0.8 }); }
  },

  /* ----- the slope ----- */
  paintSlope(st, t, V) {
    const a = st.a, sn = Math.sin(a), cs = Math.cos(a), F = SF.FL, w = 462, c = ctx, R = V.x + V.w, B = V.y + V.h, at = (u, z) => this.at(st, u, z);
    // the ground, once it is near: the street of the set, with everybody running
    if (B > SF.GY - 260) this.street(st, t, V, false);
    const u0 = st.edge; for (let i = Math.max(0, Math.floor(u0 / F)); i < 15; i++) {
      const [x, y] = at(i * F, 0), [X, Y] = at(i * F + F, 0); if (Math.min(x, X) - F > R || Math.max(x, X) + 10 < V.x - 400 || Math.min(y, Y) > B + 40) continue; if (Math.min(y, Y) + 0 > B) continue; c.save(); c.transform(sn, -cs, cs, sn, x - 902 * sn, y + 902 * cs); if (u0 > i * F) { const e = u0 - i * F; c.beginPath(); c.moveTo(960, e); for (let k = 0; k <= 10; k++) c.lineTo(960 - k * 104, e + (k % 2 ? 62 : 0) + k * 26); c.lineTo(-90, F + 4); c.lineTo(960, F + 4); c.clip(); } FILM.put('face' + ((i * 2) % 3), 0, 0); c.restore();
    }
    Lumen.mark();
    // its edge: a ledge of stone they slide on
    const s0 = Math.max(u0, st.P[0].u - 900), s1 = Math.min(SF.U + 40, st.P[0].u + 1500), [ox, oy] = at(0, 0); c.save(); c.translate(ox, oy); c.rotate(a); void w; const holes = st.dn.filter(e => e.t === 'h'); const solid = (x0, x1) => { if (x1 <= x0) return; const g = c.createLinearGradient(0, -2, 0, 40); g.addColorStop(0, '#fff2d8'); g.addColorStop(0.35, '#e0b890'); g.addColorStop(1, '#8a4a48'); c.fillStyle = g; c.strokeStyle = '#3a1c24'; c.lineWidth = 4; c.beginPath(); c.rect(x0, 0, x1 - x0, 36); c.fill(); c.stroke(); c.lineWidth = 2; c.beginPath(); for (let x = Math.ceil(x0 / 80) * 80; x < x1; x += 80) { c.moveTo(x, 2); c.lineTo(x, 34); } c.stroke(); c.strokeStyle = 'rgba(255,250,230,0.9)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0 + 3, 4); c.lineTo(x1 - 3, 4); c.stroke(); };
    let q = s0; for (const e of holes) { const l = e.u - e.n / 2, r = e.u + e.n / 2; if (r < s0 || l > s1) continue; solid(q, l); q = r; this.window(st, e, t); } solid(q, s1); for (const e of st.dn) if (e.t !== 'h' && e.u > s0 - 200 && e.u < s1 + 200) this.prop(st, e, t); c.restore();
  },
  // an open window in the slope: a warm room, somebody who looks up
  window(st, e, t) { const c = ctx, l = e.u - e.n / 2, w = e.n; c.save(); c.fillStyle = '#3a1a24'; c.fillRect(l, 0, w, 190); const g = c.createLinearGradient(0, 0, 0, 180); g.addColorStop(0, '#ffb060'); g.addColorStop(1, '#8a3a3a'); c.fillStyle = g; c.fillRect(l + 8, 6, w - 16, 176); c.save(); c.translate(e.u, 150); c.rotate(-1.2); c.scale(2, 2); c.restore(); c.save(); c.beginPath(); c.rect(l + 8, 0, w - 16, 182); c.clip(); c.translate(e.u + Math.sin(t * 2 + e.i) * 10, 158); c.scale(1.9, 1.9); FILM.bust(c, TAG, e.i % 8, { mood: 'wow' }); c.restore(); for (const s of [-1, 1]) { const X = s < 0 ? l : l + w; c.fillStyle = '#fff2d8'; c.strokeStyle = '#3a1c24'; c.lineWidth = 4; c.beginPath(); c.rect(X - 9, -16, 18, 200); c.fill(); c.stroke(); c.save(); c.translate(X, -14); c.rotate(s * (0.5 + Math.sin(t * 7 + e.i + s) * 0.05)); c.fillStyle = '#3fa08a'; c.beginPath(); c.rect(s < 0 ? -76 : 0, -7, 76, 13); c.fill(); c.stroke(); c.restore(); } c.restore(); Lumen.lamp(e.u, 60, 190, '#ffb060', 0.8); },
  prop(st, e, t) {
    const c = ctx, k = e.hit ? Math.exp(-e.hit * 4) : 0; if (e.t === 'c' && !e.hit) { FILM.put('chim', e.u, 2, { s: 0.98 }); const p = softPuff('rgba(236,220,220,0.5)'); for (let i = 0; i < 5; i++) { const u = (t * 0.7 + i / 5) % 1, s = 40 + u * 70; c.globalAlpha = 0.7 * (1 - u); c.drawImage(p, e.u - s / 2 - u * 130, -120 - u * 110 - s / 2, s, s); } c.globalAlpha = 1; } if (e.t === 'c' && e.hit) { c.fillStyle = '#8a3a2c'; c.strokeStyle = '#2a1418'; c.lineWidth = 4; c.beginPath(); c.moveTo(e.u - 42, 2); c.lineTo(e.u - 42, -26); c.lineTo(e.u - 14, -12); c.lineTo(e.u + 12, -32); c.lineTo(e.u + 42, -10); c.lineTo(e.u + 42, 2); c.closePath(); c.fill(); c.stroke(); }
    if (e.t === 'b' && !e.hit) { if (!e.n) { FILM.put('tank2', e.u, 2, { s: 1.06 }); } else { c.strokeStyle = '#2a1c2a'; c.lineWidth = 12; for (const x of [-60, 60]) { c.beginPath(); c.moveTo(e.u + x, 0); c.lineTo(e.u + x * 0.7, -120); c.stroke(); } c.fillStyle = '#fff4dc'; c.strokeStyle = '#3a1c24'; c.lineWidth = 5; c.beginPath(); c.rect(e.u - 100, -250, 200, 178); c.fill(); c.stroke(); c.save(); c.translate(e.u, -178); FILM.star(c, '#ffd447', '#7a4410', 46); c.restore(); c.font = '700 40px "Lilita One", sans-serif'; c.textAlign = 'center'; c.fillStyle = '#c8303a'; c.fillText('GRAND', e.u, -94); } } if (e.t === 'a') { c.save(); c.translate(e.u, -6 + k * 16 * Math.cos((e.hit || 0) * 20)); FILM.put('awn' + (e.i & 1), 0, 0, { sy: 1 - k * 0.3 }); c.restore(); }
    if (e.t === 'l') { c.save(); c.translate(e.u, 0); if (e.hit) c.rotate(Math.sin(e.hit * 20) * 0.1 * Math.exp(-e.hit * 3)); for (const [w, q] of [[15, '#241c2c'], [9, '#8a94a8']]) { c.strokeStyle = q; c.lineWidth = w; for (const x of [-30, 30]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, -260); c.stroke(); } } c.fillStyle = '#ffd447'; c.strokeStyle = '#241c2c'; c.lineWidth = 5; c.beginPath(); c.rect(-44, -250, 88, 190); c.fill(); c.stroke(); c.save(); c.beginPath(); c.rect(-42, -92, 84, 30); c.clip(); for (let i = -2; i < 6; i++) { c.fillStyle = i & 1 ? '#ffd447' : '#241c2c'; c.beginPath(); c.moveTo(-42 + i * 22, -62); c.lineTo(-20 + i * 22, -62); c.lineTo(-4 + i * 22, -92); c.lineTo(-26 + i * 22, -92); c.fill(); } c.restore(); c.save(); c.translate(0, -168); c.rotate(-Math.PI / 2); c.font = '700 42px "Lilita One", sans-serif'; c.textAlign = 'center'; c.fillStyle = '#241c2c'; c.fillText('DUCK!', 0, 14); c.restore(); const on = Math.sin(t * 11) > 0; for (const x of [-30, 30]) { c.fillStyle = on ? '#ff6a4a' : '#7a2a24'; circle(x, -266, 9); c.fill(); if (on) Lumen.lamp(x, -266, 90, '#ff6a4a', 0.8); } c.restore(); }
  },
  // the end that breaks off behind them, in a wall of dust
  crumble(st, t, V) {
    const p = softPuff('rgba(206,150,120,0.75)'), q = softPuff('rgba(120,74,84,0.7)'), a = st.a; for (let i = 0; i < 46; i++) { const h0 = hash(i, 3), z = 240 - (h0 % 900), u = st.edge - 40 - (h0 * 7 % 420) + Math.sin(t * 3 + i) * 30 - Math.max(0, z) * 0.3, [x, y] = this.at(st, u, z), s = 190 + h0 % 190; if (x < V.x - 300 || x > V.x + V.w + 200 || y > V.y + V.h + 200) continue; ctx.globalAlpha = 0.9; ctx.drawImage(i % 3 ? p : q, x - s / 2, y - s / 2, s, s); } ctx.globalAlpha = 1;
    for (let i = 0; i < 16; i++) { const h0 = hash(i, 8), v = (t * (0.7 + h0 % 5 * 0.12) + i / 16) % 1, [x, y] = this.at(st, st.edge + 30 - v * 200, 40 + Math.sin(v * 3.14) * (130 + h0 % 160) - v * 120); this.bit({ k: i % 3 ? 'brick' : 'crumb', x, y, r: t * 6 + i, s: 1 + h0 % 3 * 0.35, i, t: 0 }); } Lumen.lamp(...this.at(st, st.edge, 40), 300, '#ffa060', 0.5); void a;
  },

  /* ----- the set ----- */
  street(st, t, V, full) {
    const c = ctx, y = SF.GY, R = V.x + V.w, B = V.y + V.h; if (full) {
      const X0 = SF.BAG - 1180; for (let i = 0; i < 3; i++) FILM.put('sky', X0 + i * 930, y - 26, {}); this.cloth(st, X0, y, t);
      [[0, -1500, 1.15], [3, -1180, 1.05], [1, 1240, 1.1], [4, 1560, 1.2], [2, 1900, 1.1], [5, -1840, 1.1]].forEach(([k, x, s]) => { const X = SF.BAG + x; if (X > V.x - 300 && X < R + 300) FILM.put('front' + k, X, y - 18, { s }); });
      [['truck', -2150, 1.5], ['palm', -2380, 1.5], ['bus', -2620, 1.6], ['tank2', -2900, 1.5], ['limo', -1700, 1.5], ['palm', -1960, 1.3], ['taxi', 1850, 1.6], ['truck', 2250, 1.5], ['palm', 2050, 1.5]].forEach(([k, x, s], i) => { const X = SF.BAG + x; if (X > V.x - 400 && X < R + 400) FILM.put(k, X, y - 14, { s, flip: i & 1 }); }); for (let i = 0; i < 14; i++) { const X = SF.BAG - 2900 + i * 120 + (st.flow === 'fly' ? Math.max(0, st.crash) * 60 : 260); if (X < SF.BAG - 1080 && X > V.x - 60 && X < R + 60) FILM.put('fan' + i % 8 + (Math.sin(t * 9 + i * 2) > 0 ? 'a' : 'b'), X, y + 20 + (i % 3) * 14 - Math.abs(Math.sin(t * 9 + i)) * 10, { s: 1.6, flip: i % 4 === 0 }); } for (const x of [-2480, -1820, 1700]) { FILM.put('mast', SF.BAG + x, y - 14, { s: 1.2 }); Lumen.lamp(SF.BAG + x, y - 540, 260, '#eaf4ff', 0.8); }
      FILM.stand(SF.BAG - 1000, SF.BAG - 430, y - 40, t, { rows: 3, joy: st.flow === 'land', dark: true }); FILM.stand(SF.BAG + 430, SF.BAG + 1000, y - 40, t, { rows: 3, joy: st.flow === 'land', dark: true });
    }
    const g = c.createLinearGradient(0, y - 20, 0, y + 260); g.addColorStop(0, full ? '#4a5274' : '#7a4a50'); g.addColorStop(1, full ? '#1c2240' : '#2c1a30'); c.fillStyle = g; c.fillRect(V.x - 20, y - 18, V.w + 40, Math.max(0, B - y + 60)); c.strokeStyle = full ? '#8a96c0' : '#e0a080'; c.lineWidth = 4; c.beginPath(); c.moveTo(V.x - 20, y - 18); c.lineTo(R + 20, y - 18); c.stroke(); c.fillStyle = full ? 'rgba(255,230,160,0.5)' : 'rgba(255,220,170,0.35)'; for (let x = Math.floor(V.x / 170) * 170; x < R; x += 170) c.fillRect(x, y + 60, 90, 8);
  },
  // the painted sky on its scaffold: clouds, stars and a moon that is a lamp
  cloth(st, X0, y, t) {
    const sp = artSprite('fi-cloth', 2600, 640, 0, 0, k => { const g = k.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, '#1c3a8a'); g.addColorStop(0.6, '#5a6ac0'); g.addColorStop(1, '#f0a080'); k.fillStyle = g; k.beginPath(); k.moveTo(0, 0); for (let x = 0; x <= 2600; x += 100) k.lineTo(x, 6 + (x / 100 % 2) * 14); k.lineTo(2600, 640); k.lineTo(0, 640); k.fill(); k.save(); k.clip(); const R = Brush.rng(5); for (let i = 0; i < 90; i++) { k.save(); k.translate(R(0, 2600), R(10, 360)); FILM.star(k, '#fff4c8', null, R(3, 11)); k.restore(); } Brush.cloud(k, 520, 420, 520, { lite: '#fff0e0', mid: '#e8b0a8', dark: '#8a6aa8' }, 4); Brush.cloud(k, 1980, 360, 600, { lite: '#fff0e0', mid: '#e8b0a8', dark: '#8a6aa8' }, 9); for (let i = 0; i < 50; i++) { const w = R(40, 80), h = R(60, 260), x = i * 53; k.fillStyle = ['#3a2a6a', '#4a3478', '#2e2458'][i % 3]; k.fillRect(x, 640 - h, w, h); for (let q = 0; q < h / 22; q++) for (let z = 0; z < 3; z++) if (R() < 0.3) { k.fillStyle = '#ffd890'; k.fillRect(x + 8 + z * w / 4, 650 - h + q * 22, 7, 10); } } k.strokeStyle = 'rgba(20,16,50,0.35)'; k.lineWidth = 3; for (let x = 200; x < 2600; x += 200) { k.beginPath(); k.moveTo(x, 0); k.lineTo(x, 640); k.stroke(); } k.restore(); }, 0.8); blitSprite(sp, X0, y - 780); ctx.fillStyle = '#fff6d8'; ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 6; circle(X0 + 1560, y - 620, 66); ctx.fill(); ctx.stroke(); Lumen.lamp(X0 + 1560, y - 620, 380, '#fff0c8', 0.8); void t; void st;
  },
  paintSet(st, t, V) {
    const c = ctx, y = SF.GY, bag = st.bag, X = bag.x, joy = st.flow === 'land', B = SF.BAG; for (const [x, a, col] of [[-1500, -1.2, '#cfe4ff'], [-760, -1.9, '#fff2c8'], [820, -1.25, '#ffd8b0'], [1500, -1.95, '#cfe4ff']]) FILM.beam(B + x, y - 60, a + Math.sin(t * 0.7 + x) * 0.26, 1900, col, 0.07, 0.24);
    // the tower where it came down
    if (V.x < SF.FX + 200) { const a = SF.tilt(SF.U), sn = Math.sin(a), cs = Math.cos(a); st.a = a; for (let i = 9; i < 15; i++) { const [x, Y] = this.at(st, i * SF.FL, 0); c.save(); c.transform(sn, -cs, cs, sn, x - 902 * sn, Y + 902 * cs); FILM.put('face' + ((i * 2) % 3), 0, 0); c.restore(); } }
    this.street(st, t, V, true); Lumen.mark(); if (V.x < SF.FX + 700) { const p = softPuff('rgba(222,196,170,0.7)'); for (let i = 0; i < 30; i++) { const h0 = hash(i, 4), u = clamp(st.crash / 3, 0, 1), s = 220 + h0 % 200 + u * 260; c.globalAlpha = 0.95 - u * 0.4; c.drawImage(p, SF.FX - 1500 + (h0 * 7 % 1900) - s / 2 + u * 200, y - 40 - (h0 % 180) * (0.5 + u) - s / 2, s, s); } c.globalAlpha = 1; }
    for (const [x, s] of [[-1050, 1.4], [1060, 1.4]]) { FILM.put('mast', B + x, y - 10, { s }); Lumen.lamp(B + x, y - 610, 300, '#eaf4ff', 0.9); } for (const [x, f] of [[-520, false], [540, true]]) FILM.put('op', B + x, y + 14, { s: 1.5, flip: !f }); FILM.put('sparky', B - 700, y + 30, { s: 1.5 }); FILM.put('boom', B - 860, y + 26, { s: 1.5 }); FILM.put('slate', B + 700, y + 26, { s: 1.5, flip: true }); FILM.put('boss', B + 860, y + 26, { s: 1.7, flip: true }); FILM.put('lamp', B - 380, y + 6, { s: 1.4 }); FILM.put('lamp', B + 390, y + 6, { s: 1.4, flip: true }); for (const s of [-1, 1]) Lumen.lamp(B + s * 380, y - 240, 200, '#fff2c8', 0.8);
    // the shark is fine: somebody found it a tub
    { const x = B - 1130, Y = y + 34; c.fillStyle = '#3a4a6a'; c.strokeStyle = '#14101c'; c.lineWidth = 5; FILM.put('shark', x, Y - 84 + Math.sin(t * 2.2) * 5, { s: 0.92, rot: -0.12 + Math.sin(t * 2.2) * 0.04 }); c.beginPath(); c.moveTo(x - 150, Y - 78); c.lineTo(x + 150, Y - 78); c.lineTo(x + 126, Y); c.lineTo(x - 126, Y); c.closePath(); c.fillStyle = '#c86a4a'; c.fill(); c.stroke(); c.strokeStyle = '#ffd447'; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 140, Y - 48); c.lineTo(x + 140, Y - 48); c.stroke(); }
    for (const h of st.P) if (h.off) FILM.put('cartons', h.x, y + 10, { s: 0.8 }); const run = Math.abs(bag.v || 0) > 20 ? Math.abs(Math.sin(t * 14)) * 6 : 0; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) FILM.put('fan' + (i + (s > 0 ? 2 : 0)) + (joy ? Math.sin(t * 8 + i) > 0 ? 'a' : 'b' : 'b'), X + s * (380 + i * 56), y + 22 - (i ? 6 - run : run) - (joy ? Math.abs(Math.sin(t * 7 + i * 2)) * 14 : 0), { s: 1.9, flip: s > 0 }); const q = Math.max(0, bag.sq); c.save(); c.translate(X, y + 24); c.scale(1 + q * 0.07, 1 - q * 0.36 + Math.sin(t * 3) * 0.008); FILM.put('cushion', 0, 0); c.restore(); Lumen.lamp(X, y - 120, 420, '#fff2c8', 0.7); this.rockets(st, t);
  },
  rockets(st) {
    const COL = [['#ff8a6a', '#ffd0b0'], ['#ffd447', '#fff6c8'], ['#6affc0', '#e0fff0'], ['#7ac8ff', '#e8f6ff'], ['#ff8ad8', '#ffe4f6']], c = ctx; c.lineCap = 'round'; for (const f of st.fw) { const [a, w] = COL[f.c]; if (f.t < f.T) { c.strokeStyle = w; c.lineWidth = 4; c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(f.x, f.y + 32); c.stroke(); continue; } const u = (f.t - f.T) / 1.6, r = 200 * (1 - (1 - Math.min(1, u * 1.6)) ** 3); c.globalAlpha = 1 - u * u; for (let i = 0; i < 30; i++) { const A = i / 30 * 18.85 + f.c, R = r * (1 - (i % 3) * 0.3), X = f.x + Math.cos(A) * R, Y = f.y + Math.sin(A) * R + u * u * 130; c.strokeStyle = i % 3 ? a : w; c.lineWidth = 3.4 * (1 - u * 0.5); c.beginPath(); c.moveTo(X, Y); c.lineTo(X - Math.cos(A) * 18 * (1 - u), Y - Math.sin(A) * 18 * (1 - u) - u * 14); c.stroke(); } c.globalAlpha = 1; Lumen.lamp(f.x, f.y, 380, a, 0.8 * (1 - u * u)); }
  },

  drawTop() {
    const st = G.mst, t = G.clock, V = Cam.view(), [mx, my] = this.mid(st), c = ctx; if (st.flow === 'fall' && !st.cut && st.act) { // the air rushing up past them
      const vy = (st.link || st.P[0]).vy, w = this.water(st, my) >= 0, k = clamp(vy / 420, 0, 1.6); if (!w && k > 0.1) { c.strokeStyle = `rgba(255,255,255,${0.34 * Math.min(1, k)})`; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 26; i++) { const v = 0.8 + (i * 0.618 % 1) * 0.9, x = V.x + (i * 0.7549 % 1) * V.w, y = V.y + (((i * 0.5698 % 1 * V.h - t * 900 * v) % V.h) + V.h) % V.h; if (Math.abs(x - mx) < 90) continue; c.moveTo(x, y); c.lineTo(x, y + 46 * v * k); } c.stroke(); } }
    if (st.flow === 'slope') { c.strokeStyle = 'rgba(255,240,210,0.36)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); const a = st.a; for (let i = 0; i < 24; i++) { const v = 0.8 + (i * 0.618 % 1) * 0.9, x = V.x + (((i * 0.7549 % 1 * V.w - t * 1300 * v) % V.w) + V.w) % V.w, y = V.y + (i * 0.5698 % 1) * V.h; c.moveTo(x, y); c.lineTo(x + 70 * v * Math.cos(a), y + 70 * v * Math.sin(a)); } c.stroke(); for (let i = 0; i < 18; i++) { const x = V.x + (((i * 131 - t * 300) % V.w) + V.w) % V.w, y = V.y + (((i * 97 - t * 60 * (1 + i % 3)) % V.h) + V.h) % V.h; c.fillStyle = i & 1 ? 'rgba(255,190,110,0.8)' : 'rgba(255,240,200,0.7)'; circle(x, y, 2 + i % 3); c.fill(); } }
    if (st.boom && st.boom < 1.5 && st.flow === 'fall') { const y = SF.SH - 40 + Math.min(1, st.boom * 1.6) * 260, p = softPuff('rgba(255,150,60,0.9)'), q = softPuff('rgba(110,70,80,0.8)'); for (let i = 0; i < 26; i++) { const h0 = hash(i, 2), s = 240 + h0 % 160; c.globalAlpha = clamp(1.5 - st.boom, 0, 1) * 0.95; c.drawImage(i % 3 ? p : q, SF.C - 440 + (h0 * 7 % 880) - s / 2, y - (h0 * 3 % 420) - s / 2, s, s); } c.globalAlpha = 1; Lumen.lamp(SF.C, y - 100, 560, '#ff9a4a', 1.2 * clamp(1.5 - st.boom, 0, 1)); }
    if (st.flow === 'fall') { const d = Math.abs(my - SF.DECK); if (d < 560) { c.globalAlpha = clamp((330 - d) / 220, 0, 1); c.fillStyle = '#fbf6f0'; c.fillRect(V.x - 20, V.y - 20, V.w + 40, V.h + 40); c.globalAlpha = 1; for (let i = 0; i < 9; i++) { const Y = SF.DECK + (i % 3 - 1) * 230 + (SF.DECK - my) * 0.7, X = SF.C + (i / 3 | 0) * 520 - 520 + (i % 3) * 90; FILM.put('puff' + i % 4, X, Y, { s: 1.5, a: 0.94 }); } } }
    if (st.veil > 0) { c.globalAlpha = st.veil; c.fillStyle = st.veilCol; c.fillRect(V.x - 900, V.y - 900, V.w + 1800, V.h + 1800); c.globalAlpha = 1; }
    if (st.cut) this.clap(st, V);
  },
  // the clapperboard that comes down on a take (36-1 uses it too)
  clap(st, V) {
    const c = ctx, k = Math.min(1, st.cut * 7), z = 1 / Cam.z; c.save(); c.translate(V.x + V.w / 2, V.y + V.h / 2); c.scale(z * (1.6 - k * 0.6), z * (1.6 - k * 0.6)); c.globalAlpha = Math.min(1, st.cut * 9); const a = -0.42 * (1 - clamp((st.cut - 0.06) * 12, 0, 1)); c.lineWidth = 6; c.strokeStyle = '#14101a'; c.fillStyle = '#2c2834'; rr(-170, -60, 340, 190, 12); c.fill(); c.stroke(); c.font = '700 74px "Lilita One", sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff4dc'; c.fillText('CUT!', 0, 46); c.font = '700 26px "Lilita One", sans-serif'; c.fillStyle = '#ffd447'; c.fillText('Take ' + (G.falls + 1), 0, 98); c.translate(-166, -64); c.rotate(a); c.fillStyle = '#2c2834'; rr(0, -44, 336, 42, 8); c.fill(); c.stroke(); c.save(); rr(2, -42, 332, 38, 6); c.clip(); for (let i = 0; i < 8; i++) { c.fillStyle = i & 1 ? '#2c2834' : '#fff4dc'; c.beginPath(); c.moveTo(i * 48 - 20, 0); c.lineTo(i * 48 + 28, 0); c.lineTo(i * 48 + 52, -46); c.lineTo(i * 48 + 4, -46); c.fill(); } c.restore(); c.restore();
  },

  hud() {
    const st = G.mst, [a, b] = st.P; HUD.count(0, c => { FILM.star(c, '#7a4410', null, 13); FILM.star(c, '#ffd447', null, 10.5); }, st.got, st.so.length); if (G.mode !== 'play' || st.cut || st.flow === 'land' || st.topple) return; const at = h => [h.x, h.y - 78], P = (h, w, s) => HUD.prompt(h.id, w, s, { at: at(h) }), help = st.tries > 1, L = st.link;
    if (!st.act) { for (const h of st.P) if (!h.reach) P(h, 'act', 'Hold: take hands'); else HUD.point(h.x, h.y - 96, { id: h.id, text: 'Ready!' }); return; }
    for (const h of st.P) {
      const p = this.plan(st, h.id), r = p.r; if (!r || h.pole || h.hole) continue;
      if (st.flow === 'slope') { if (r.t === 'b' && !L && p.d < 700 && !h.reach) P(h, 'act', 'Hold hands!'); if ((r.u < 3000 || help) && p.d < 330 && p.d > 0 && 'hc'.includes(r.t)) P(h, 'jump', 'Hop!'); if (r.t === 'l' && p.d < 420 && (r.u < 6000 || help)) P(h, 'down', 'Duck!'); continue; }
      if (r.k === 'g' && !r.hole && !L && !h.reach && p.link && (h.on || p.d < 620 && (st.joins || 0) < 6 || help)) P(h, 'act', 'Hold hands!'); if (r.k === 's' && L && p.d < 460 && r.gaps && ((st.lets = st.lets || 0) < 900 || help)) { st.lets++; P(h, 'act', 'Let go!'); } if (r.k === 'w' && !L && p.d < 420 && !r.hole) P(h, 'down', 'Dive!');
      if (st.lift && st.lift.on && !st.lift.stop && !h.on && h.y - st.lift.y < 420 && r.k !== 'g' && r.k !== 'w') P(h, 'down', 'Faster!');
    }
    if (st.flow === 'fly' && !L && st.crash > 0.8) for (const h of st.P) if (!h.reach && !h.down) P(h, 'act', 'Hold hands!'); if (st.flow === 'fly' && L && st.crash > 1.4 && st.crash < 3) for (const h of st.P) P(h, h.id === L.left ? 'left' : 'right', 'Spin!'); void a; void b;
  },
});

STUDIO.defs.stuntfall = {
  name: 'Stunt Double Fall', recordName: 'Stunt Double Fall 2', world: 35, kind: 'team', mode: 'stuntfall', big: true, ownStep: true, noFalls: true, outfit: 'w36fall',
  scenes: ['w36high', 'w36gold', 'w36blaze', 'w36night'],
  cam: { zoom: 0.92, min: 0.92, look: 0, pad: [60, 60], y: 0.5, leash: false },
  act: { label: 'hold hands' },
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> steer <kbd>W</kbd> spread <kbd>S</kbd> dive', bo: '<kbd>←</kbd><kbd>→</kbd> steer <kbd>↑</kbd> spread <kbd>↓</kbd> dive', pad: 'stick steers, up spreads, down dives,' },
  tip: 'Hold hands and you two smash through anything made of sugar. Let go to slip through the gaps in the real steel.',
  medals: MODES.stuntfall.medals, switches: {}, signs: [],
  map: [...Array(35).fill('.'.repeat(SF.cols)), '.'.repeat(28) + '12' + '.'.repeat(SF.cols - 30), ...Array(SF.rows - 36).fill('.'.repeat(SF.cols))],
};
