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
   Paintings: fall-rooms.js, fall-art.js, fall-set.js (FILM). Computer partner: js/cpu/levels/world36/stunt-double-fall.js, which reads plan(st, id). */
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
  slate: 'THE LONGEST FALL', // written on the clapperboard, as in the other two team levels
  medals: { bronze: 'Land on the airbag', goals: [{ key: 'stars', gold: 190, silver: 130, more: true, word: 'star' }, { key: 'bonks', gold: 6, silver: 14, word: 'bonk', plural: 'bonks' }] },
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
    st.streak = 0; if (u.safe > st.t) return; u.safe = st.t + 0.5; st.bonks++; Sfx.play('sfBonk'); FX.hit(x, y - 20, { k: 0.8, col: '#ffe08a' }); this.cry(word || ['Bonk!', 'Clang!', 'Ouch!', 'That one’s real!'][st.bonks % 4], x, y - 74, '#ffffff', 24); Cam.kick(0, 9);
  },
  tick(st) { st.streak++; if (st.streak > 1) Sfx.play('sfClear', (st.streak - 2) % 8); if (st.streak % 8 === 0) { const [x, y] = this.mid(st); this.cry(['Smooth!', 'What a team!', 'Poetry!', 'Not a scratch!'][(st.streak / 8 | 0) % 4], x, y - 120, '#ffe27a', 28); } },

  /* ---------- falling ---------- */
  input(st, h) { const i = G.players[h.id].input, live = !st.cut; return { x: live ? (i.right ? 1 : 0) - (i.left ? 1 : 0) : 0, up: live && (i.up || i.jump) /* (on a keyboard the up key is the jump key, input.up is only a controller's stick) */, down: live && i.down, act: live && i.act }; },
  fall(st, dt) {
    const [a, b] = st.P; for (const h of st.P) { h.in = this.input(st, h); const was = h.reach; h.led = Math.max(0, (h.led || 0) - dt); h.reach = (h.in.act || h.led > 0) && h.stun <= 0 && !h.pole; if (h.reach && !was && !st.link) Sfx.play('sfReach'); h.stun = Math.max(0, h.stun - dt); h.hang = Math.max(0, h.hang - dt * 4); h.cream = Math.max(0, h.cream - dt * 0.4); h.wet = Math.max(0, h.wet - dt * 0.5); h.land = Math.max(0, h.land - dt * 5); }
    for (const r of st.rows) if (r.name) this.move(st, r, dt);
    this.lead(st, dt); const L = st.link; if (L && !(a.reach && b.reach) && !this.grip(st, L)) this.part2(st, 90); else if (L) this.pair(st, L, dt);
    if (!st.link) { this.pull(st); for (const h of st.P) this.one(st, h, dt); this.wire(st, dt); if (st.near) this.join(st); }
    // nobody leaves the airship but through its floor
    if (!st.act) { const w = st.link ? 96 : 40; for (const u of st.link ? [st.link, ...st.P] : st.P) { const x = clamp(u.x, SF.C - 172 + (u === st.link ? w : 30), SF.C + 172 - (u === st.link ? w : 30)); if (x !== u.x) { u.x = x; u.vx = 0; } } if (this.mid(st)[1] > 1160) st.act = 1; }
    this.things(st, dt);
  },
  move(st, r, dt) {
    const y = this.mid(st)[1], q = r.y - y; if (r.name === 'banner') r.dx = clamp(q * 0.42, -900, 900); if (r.name === 'pane') r.dx = Math.sin(st.t * 0.9) * 60; if (r.name === 'cradle') r.dx = Math.sin(st.t * 0.8 + r.i) * 210; r.shake = Math.max(0, r.shake - dt * 3); if (r.broke) r.broke += dt;
  },
  // right over sugar glass they hold on by themselves until they are through: a short press is enough
  grip(st, L) { return st.rows.some(r => r.k === 'g' && !r.hole && r.y > L.y && r.y - L.y < 150 && this.holds(r, L.x)); },
  // one of them has held out a hand on the glass for a long time, and nobody takes it: then that one takes the other's
  lead(st, dt) { for (const h of st.P) { const o = st.P[1 - h.id]; h.ask = !st.link && h.on && h.on === o.on && h.on.k === 'g' && h.in.act && !o.in.act ? (h.ask || 0) + dt : 0; if (h.ask > 6) { h.ask = 0; o.led = 1.6; } } },
  // both reach out: they fly to each other
  pull(st) {
    const [a, b] = st.P, dx = b.x - a.x, dy = b.y - a.y, far = r => r && 'sw'.includes(r.k); a.mag = b.mag = 0; st.near = false;
    if (!(a.reach && b.reach) || Math.abs(dx) > 520 || Math.abs(dy) > 300 || far(a.on) || far(b.on)) return;
    const lo = Math.min(a.y, b.y), hi = Math.max(a.y, b.y); if (st.rows.some(r => r.y > lo + 1 && r.y < hi - 1 && (this.holds(r, a.x) || this.holds(r, b.x)))) return;
    const s = Math.sign(dx) || 1; if (Math.abs(dx) > 66) { a.mag = s; b.mag = -s; } a.fy = clamp(dy * 3, -170, 170); b.fy = -a.fy; st.near = Math.abs(dx) < 82 && Math.abs(dy) < 60;
  },
  join(st) {
    const [a, b] = st.P, on = a.on || b.on, L = st.link = { t: 0, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, vx: (a.vx + b.vx) / 2, vy: Math.min(a.vy, b.vy), left: a.x <= b.x ? 0 : 1, phi: 0, av: 0, turns: 0 }; st.near = false; a.on = b.on = null; if (on) { L.y = on.y - 3; L.vy = -430; this.cry('Hup!', L.x, L.y - 120, '#ffffff', 24); Sfx.play('sfHop'); }
    Sfx.play('sfLink'); FX.ring(L.x, L.y - 28, 54, '#fff2b0', 4, 0.3); FX.glint(L.x, L.y - 30); st.joins = (st.joins || 0) + 1; this.spots(st, L);
  },
  part2(st, push) { const L = st.link; if (!L) return; st.link = null; Sfx.play('sfLet'); for (const h of st.P) { const s = h.x < L.x ? -1 : 1; h.vx = L.vx + s * push; h.vy = L.vy; h.y = L.y; h.rot = 0; } },
  spots(st, L) { for (const h of st.P) { const s = h.id === L.left ? -1 : 1, x = L.x + Math.cos(L.phi) * 40 * s, y = L.y + Math.sin(L.phi) * 40 * s; h.x = x; h.y = y; h.vx = L.vx; h.vy = L.vy; h.on = null; } },
  pair(st, L, dt) {
    const [a, b] = st.P, s = (a.in.x + b.in.x) / 2, l = st.P[L.left], r = st.P[1 - L.left], op = l.in.x * r.in.x < 0; L.t += dt; st.held += dt;
    if (op) { L.av += (r.in.x > 0 ? 1 : -1) * 34 * dt; L.av = clamp(L.av, -13, 13); } else { L.av *= Math.exp(-dt * 3); const t = Math.round(L.phi / Math.PI) * Math.PI; if (Math.abs(L.av) < 4) { L.av += (t - L.phi) * 70 * dt; L.av *= Math.exp(-dt * 9); } }
    const was = L.phi; L.phi += L.av * dt; if (Math.floor(L.phi / 6.283) !== Math.floor(was / 6.283) && op) { Sfx.play('sfSwing'); if (this.say(st, 'spin', 6)) this.cry('Wheee!', L.x, L.y - 110, '#ffe27a', 26); }
    if (!op && Math.abs(L.phi) > 3 && Math.abs(L.av) < 1 && Math.abs(L.phi / Math.PI - Math.round(L.phi / Math.PI)) < 0.05) { const n = Math.round(L.phi / Math.PI); if (n & 1) L.left = 1 - L.left; L.phi -= n * Math.PI; }
    const w = this.water(st, L.y), dn = (a.in.down ? 1 : 0) + (b.in.down ? 1 : 0), up = a.in.up || b.in.up, vt = w >= 0 ? 235 + dn * 40 : up ? 280 : SF.fall * 0.96 + dn * 110; L.vx += (s * SF.side * (w >= 0 ? 0.7 : 1) - L.vx) * Math.min(1, dt * 6.5); if (L.vy < -20) L.vy += 1500 * dt; else L.vy += (vt - L.vy) * Math.min(1, dt * (w >= 0 ? 5 : 3.4));
    const y0 = L.y; L.x = clamp(L.x + L.vx * dt, SF.x0(L.y) + 70, SF.x1(L.y) - 70); L.y += L.vy * dt; this.wetness(st, L, y0, w); if (L.vy > 0) this.cross(st, L, y0, true); if (st.link) this.spots(st, L);
  },
  wetness(st, u, y0, w) { for (const [i, a] of SF.WATER) if (y0 < a + 26 && u.y >= a + 26 && !st.pour[i]) { FILM.splash(u.x, a + 8, 2.4); Sfx.play('sfSplash'); u.vy *= 0.6; } if (w >= 0) for (const h of st.P) h.wet = 1; if (w >= 0 && Math.random() < 0.12) FX.bubbles(u.x, u.y - 40, 1); },
  one(st, h, dt) {
    if (h.pole) return this.swing(st, h, dt);
    const d = h.stun > 0 ? 0 : h.tow || clamp(h.in.x * (h.mag ? 0.35 : 1) + h.mag, -1, 1); if (d) h.face = d > 0 ? 1 : -1;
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
      const v = u.vy; u.on = r; u.vy = 0; u.land = 1; r.shake = 1; if (r.k === 's') { if (v > 200) { u.stun = 0.38; this.hit(st, u); } } else if (r.k === 'g') { Sfx.play('sfTink'); Sfx.play('sfCrack'); FX.glint(u.x, r.y); st.streak = 0; if (this.say(st, 'glass', 5)) this.cry('Too light alone!', u.x, r.y - 90, '#dff6ff', 24); } else { Sfx.play('sfBoards'); st.streak = 0; } return;
    }
  },
  // words that pop up: clear of the edges, the title and the counters
  cry(text, x, y, col, size) { FILM.pop(text, x, y, col, size, this.tips(G.mst)); },
  tips(st) { return st.flow === 'slope' || st.flow === 'fall' ? st.P.map(h => [h.x, h.y - 78]) : []; },
  past(st, r, u, pair) { const m = pair ? 3 : 1 << u.id; if (r.done === undefined) r.done = 0; if (r.done & m || r.name === 'hatch') return; r.done |= m; if (r.k === 's' && this.holds(r, r.x0 + 5)) { if (r.done === 3 || pair) this.tick(st); FX.smoke(u.x, r.y, 2, 'rgba(214,200,178,0.35)', 6); } if (r.name === 'boiler' && r.done === 3) this.blast(st, r); },
  through(st, r, u, pair) {
    const x = u.x, y = r.y, k = r.k; if (r.hole && Math.abs(x - r.dx - r.hole[0]) < r.hole[1] + 40) { r.hole = [r.hole[0], r.hole[1] + 50]; } else r.hole = [x - r.dx, k === 'g' ? 156 : pair ? 116 : 72]; const first = !r.broke; r.broke = r.broke || 0.01; this.past(st, r, u, pair);
    if (k === 'g') {
      Sfx.play('sfSmash'); FX.shards(x, y, 20, ['#e8fbff', '#bfeaf6', '#ffffff', '#9adcee'], 460); FX.flash(x, y, 90, '#ffffff', 0.12); FX.ring(x, y, 130, '#dff8ff', 6, 0.36); this.bits(st, [['glass', 16]], x, y, 0, 420, 130); hitStop(0.07); Cam.punch(0.07); Cam.kick(0, 12); fxShake(0.16); u.vy = 120; this.slow(st, 0.34, 0.42); this.tick(st);
      if (this.say(st, 'smash', 7)) this.cry(['CRASH!', 'SMASH!', 'Tastes like candy!', 'KA-TINKLE!'][(st.smashes = (st.smashes || 0) + 1) % 4], x, y - 110, '#ffffff', 36); for (const [i, , b] of SF.WATER) if (b === y) { st.pour[i] = 0.01; st.pourX = x; Sfx.play('sfPour'); this.bits(st, i === 9 ? [['fish0', 3], ['fish1', 3], ['fish2', 3]] : [['duck', 5], ['ring', 1]], x, y - 60, 0, 380, 130); }
      if (r.name === 'hatch') { st.act = 1; Sfx.play('sfClear', 5); }
    } else if (k === 't') {
      if (r.name === 'banner' || r.name === 'wash') { Sfx.play('sfCloth'); this.bits(st, [['cloth', 5]], x, y, 0, 260, 60); FX.smoke(x, y, 3, 'rgba(214,200,178,0.4)', 8); u.vy *= 0.8; if (r.name === 'wash' && first && this.say(st, 'wash', 4)) this.cry('Sorry!', x, y - 80, '#ffffff', 22); } else { Sfx.play('sfBoards'); FX.shards(x, y, 14, ['#e0a862', '#c88a4a', '#f4e4c8'], 380); FX.smoke(x, y, 6, 'rgba(196,166,128,0.45)', 11); this.bits(st, [['plank', 4], ['crumb', 5]], x, y, 0, 380, 60); u.vy *= 0.62; hitStop(0.03); Cam.kick(0, 7); }
      if (first && r.done === 3) this.tick(st); const i = Math.round((y - SF.ROOF) / SF.FL) - 1; if (first && i === 6) { this.bits(st, [['bball', 5], ['pin', 8]], x, y - 30, 0, 380, 220); Sfx.play('sfBones'); if (this.say(st, 'strike')) this.cry('Strike!', x, y - 110, '#ff8ad0', 34); } if (first && y > SF.ROOF + 7 * SF.FL && y < SF.ROOF + 8 * SF.FL) this.bits(st, [['paper', 12]], x, y - 40, 0, 200, 160);
    } else { Sfx.play('sfBoards'); FX.shards(x, y, 14, ['#e8b878', '#a8703e', '#6a4428'], 420); this.bits(st, [['plank', 7]], x, y, 0, 420, 70); u.vy *= 0.8; hitStop(0.04); Cam.kick(0, 9); fxShake(0.1); if (first) this.tick(st); }
  },
  // never far apart: the wire between their belts
  wire(st, dt) {
    const [a, b] = st.P, up = a.y < b.y ? a : b, lo = up === a ? b : a, D = lo.y - up.y; if (D > 170 && !lo.pole) { const f = D - 170; if (!up.on && !up.pole) up.vy += f * 9 * dt; if (!lo.on) { lo.vy -= f * (up.on ? 16 : 9) * dt; if (up.on || D > 240) lo.hang = 1; } }
    // one of them stays up on a floor while the other one hangs below: after a while the one on the wire pulls them to the way down
    if (up.on && up.on.k !== 'g' && !lo.on && !lo.pole && D > 200) {
      const r = up.on; up.wait = (up.wait || 0) + dt; if (up.wait > (st.lift && st.lift.on ? (st.tries > 1 ? 0.4 : 1.5) : 4.5)) {
        if (this.say(st, 'tow', 6)) { this.cry('This way!', up.x, up.y - 110, '#ffffff', 24); Sfx.play('sfLink'); } if (r.k === 'w') { up.wait = 0; this.through(st, r, up, false); up.on = null; up.vy = 260; }
        else { const to = (r.gaps ? r.gaps.map(q => q[0]) : [r.x0 - 40, r.x1 + 40]).map(x => x + r.dx).sort((p, q) => Math.abs(p - up.x) - Math.abs(q - up.x))[0]; up.tow = Math.sign(to - up.x) * (st.lift && st.lift.on ? 1.1 : 0.55); }
      }
    } else { up.wait = up.on && !lo.on ? up.wait || 0 : 0; a.tow = b.tow = 0; } if (!up.wait) up.tow = 0; lo.tow = 0;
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
        if (o.t === 'geese' && !o.hit) { if (Math.abs(dy) < 60 && Math.abs(dx) < 170 + rad) { o.hit = 0.01; Sfx.play('sfHonk'); this.bits(st, [['quill', 12]], u.x, o.y, 0, 60, 120); if (!L) { u.stun = 0.3; u.vx += Math.sign(dx || 1) * 260; } this.cry('Honk!', u.x, o.y - 60, '#ffffff', 24); } }
        if (o.t === 'ball') { const top = o.y - 420 + (dx / 190) ** 2 * 110; if (Math.abs(dx) < 190 && u.vy > 0 && u.y > top && u.y < top + 90) { u.y = top; u.vy = -760; u.vx += dx * 1.5; o.hit = 0.01; Sfx.play('sfBoing'); FX.ring(u.x, top, 70, '#ffe0c0', 5); this.cry('Boing!', u.x, top - 70, '#ffe27a', 30); if (u.id !== undefined) u.stun = 0; } }
        if (o.t === 'chand' && !o.gone && Math.abs(dx) < 160 + rad * 0.4 && Math.abs(dy) < 52) { if (L || o.by[0] + o.by[1] > 0) { o.gone = 0.01; Sfx.play('sfCrystal'); this.bits(st, [['crystal', 22], ['candle', 6]], o.x, o.y, 0, 380, 150); FX.sparks(o.x, o.y, 18, '#ffe27a'); this.cry('That was antique!', o.x, o.y - 100, '#fff2b0', 26); u.vy *= 0.6; this.slow(st, 0.5, 0.25); } else if (!o.by[id]) { o.by[id] = 1; o.hit = 0.01; Sfx.play('sfCrystal'); u.vy = -240; u.vx = Math.sign(dx || 1) * 380; } }
        if (o.t === 'cake' && Math.abs(dx) < 122 && u.y > o.y - 290 && u.y < o.y - 60 && u.vy > 0 && !(o.by[id] > 0)) { o.by[id] = 1; o.hit = 0.01; o.sq = (o.sq || 0) + 1; u.vy = -520; u.vx += (dx > 0 ? 1 : -1) * 200; Sfx.play('sfSplat'); this.bits(st, [['cream', 12], ['cherry', 4]], u.x, u.y, 0, -120, 60); for (const h of L ? st.P : [u]) h.cream = 1; if (this.say(st, 'cake', 3)) this.cry('Wedding cake!', u.x, u.y - 90, '#ffd0dc', 28); }
        if (o.t === 'dino' && !o.gone && Math.abs(dx) < 210 && u.y > o.y - 190) { o.gone = 0.01; Sfx.play('sfBones'); this.bits(st, [['bone', 16], ['skull', 1]], o.x, o.y - 130, 0, 260, 170); this.cry('65 million years...', o.x, o.y - 230, '#f4ecd4', 26); u.vy *= 0.55; Cam.kick(0, 6); }
        if (o.t === 'shark' && !o.fall && !(o.by[id] > st.t) && Math.abs(dx) < 130 && Math.abs(dy) < 60) { o.by[id] = st.t + 2; Sfx.play('sfSplat'); u.vx = Math.sign(dx || 1) * 460; u.vy = -60; if (!L) u.stun = 0.25; FX.bubbles(u.x, u.y - 30, 9); this.cry(['Hello!', 'Nice fishy!'][o.i & 1], o.x, o.y - 90, '#dff6ff', 24); }
        if (o.t === 'pole' && !L && !(o.by[id] > st.t) && Math.abs(dx) < 46 && Math.abs(dy) < 40) { o.by[id] = st.t + 3; u.pole = { o, a: Math.atan2(dy, dx), t: 0, d: dx > 0 ? 1 : -1 }; Sfx.play('sfSwing'); }
        if (o.t === 'awn') { const top = o.y - 30; if (Math.abs(dx) < 150 && u.vy > 0 && u.y > top && u.y < top + 56) { u.y = top; u.vy = -600; u.vx = (o.x < SF.C ? 1 : -1) * 420; o.hit = 0.01; Sfx.play('sfBoing'); this.cry('Boing!', u.x, top - 60, '#ffe27a', 26); } }
        if (o.t === 'wreck' && !(o.by[id] > st.t) && Math.hypot(u.x - o.wx, u.y - 28 - o.wy) < 66 + rad * 0.6) { o.by[id] = st.t + 1.5; const s = Math.sign(u.x - o.wx) || 1; Sfx.play('sfGong'); this.hit(st, u, 'GONG!'); if (L) { this.part2(st, 260); for (const h of st.P) { h.stun = 0.4; h.vx += s * 300; h.vy = -120; } break; } u.stun = 0.55; u.vx = s * 720; u.vy = -160; }
      }
    }
  },
  swing(st, h, dt) {
    const q = h.pole, o = q.o; q.t += dt; q.a += q.d * dt * (9 + q.t * 14); h.x = o.x + Math.cos(q.a) * 58; h.y = o.y + Math.sin(q.a) * 58 + 28; h.vx = h.vy = 0; h.rot = q.a + Math.PI / 2; h.face = q.d; if (q.t > 0.62) { h.pole = null; h.vy = 640; h.vx = q.d * 90; h.rot = 0; h.x = o.x; h.y = o.y + 76; this.cry('Wheee!', h.x, h.y - 100, '#ffe27a', 24); Sfx.play('sfClear', 6); }
  },

  /* ---------- the lift ---------- */
  blast(st, r) { st.boom = 0.01; Sfx.play('sfBoom'); FX.boom(SF.C, r.y - 240, 2.2); FX.boom(SF.C - 260, r.y - 200, 1.4); FX.boom(SF.C + 260, r.y - 200, 1.4); Lumen.flash('#ffb060', 0.5); fxShake(0.6); this.slow(st, 0.4, 0.4); for (const u of st.link ? [st.link] : st.P) u.vy = 620; st.lift = { y: SF.SH - 620, v: 0, t: 0, on: false }; },
  chase(st, dt) {
    const l = st.lift; if (!l || l.stop) { if (l) { l.stop += dt; } return; } l.t += dt; if (l.t < 0.9) return; if (!l.on) { l.on = true; Sfx.play('sfSnap'); this.cry('SNAP!', SF.C, Math.min(st.P[0].y, st.P[1].y) - 150, '#ffffff', 40); }
    const top = Math.min(st.P[0].y, st.P[1].y), gap = top - 60 - l.y, slow = st.tries > 1 ? Math.min(230, st.tries * 26 - 12) : 0, want = gap > 600 ? 700 : gap > 250 ? 520 - slow : gap > 175 ? 404 - slow : gap > 105 ? 210 - slow * 0.6 : gap > 60 ? 100 : 50; l.v += (want - l.v) * Math.min(1, dt * 3); l.y += l.v * dt; if (Math.random() < dt * 26) for (const s of [-1, 1]) FX.sparks(SF.C + s * 236, l.y - 230 + Math.random() * 200, 2, '#ffd890', -1.57, 0.5, 260); if ((l.snd = (l.snd || 0) - dt) < 0) { l.snd = 0.36; Sfx.play('sfLift'); }
    if (l.y > SF.FA - 420) { l.y = SF.FA - 420; l.stop = 0.01; Sfx.play('sfDing'); if (!st.cut) this.cry('Ding!', SF.C, l.y - 360, '#fff2b0', 34); return; }
    if (gap < 8 && !st.cut) this.cutTake(st, 'Squashed!');
  },

  /* ---------- cut! ---------- */
  cutTake(st, word) { if (st.cut) return; st.cut = 0.01; G.falls++; st.tries++; Sfx.play('sfCut'); const [x, y] = this.mid(st); this.cry(word, x, y - 130, '#ffffff', 34); fxShake(0.3); G.slow = 1; st.slowT = 0; },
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
      if (h.hole) { h.hole += dt; if (o.hole) { if (!st.cut) this.cutTake(st, 'Mind the window!'); } h.u += (o.u - 70 - h.u) * Math.min(1, dt * 2.6); h.z = -120 + Math.sin(h.hole * 14) * 6; if (h.hole > 0.85 && !st.cut) { h.hole = 0; h.z = 20; h.vz = 520; h.vu = SF.v; h.stun = 0; Sfx.play('sfBoing'); this.cry('Got you!', h.x, h.y - 120, '#ffe27a', 24); } continue; }
      h.u += h.vu * dt; if (h.z > 0 || h.vz > 0) { h.vz -= SF.zg * dt; h.z += h.vz * dt; if (h.z <= 0) { h.z = 0; h.vz = 0; h.land = 1; if (!this.gapAt(st, h.u)) { FX.dust(h.x, h.y, -1, 6, 'rgba(255,230,190,0.8)'); Sfx.play('sfSlide'); } } } if (h.z <= 0) { h.run += h.vu * dt; const g = this.gapAt(st, h.u); h.glass = g ? (h.glass || 0) + dt : 0; if (g && h.glass > 0.06 + Math.min(4, st.tries) * 0.03) { /* (the pane holds for a moment, longer after a retake: a late hop still counts) */ h.hole = 0.01; h.z = -20; st.link = null; this.hit(st, h, 'Whoa!'); this.bits(st, [['glass', 8]], h.x, h.y, 300, 200, 40); } else if (Math.random() < dt * 40) FX.sparks(h.x - 14, h.y - 2, 1, '#ffe0a0', Math.PI + st.a - 0.3, 0.3, 300); }
      for (const e of st.dn) {
        const q = h.u - e.u; if (Math.abs(q) > 200 || e.by[h.id]) continue;
        if (e.t === 'c' && !e.hit && Math.abs(q) < 40 && h.z < 84) { e.by[0] = e.by[1] = 1; e.hit = 0.01; h.stun = 0.5; h.vu = 260; this.hit(st, h, 'Bonk!'); this.bits(st, [['brick', 9]], h.x + 30, h.y - 40, 300, 60, 30); }
        if (e.t === 'c' && !e.hit && q > 44) { e.by[h.id] = 1; if (e.by[0] && e.by[1]) this.tick(st); }
        if (e.t === 'b' && !e.hit && q > -74) { e.hit = 0.01; e.by[0] = e.by[1] = 1; const [x, y] = this.at(st, e.u, 90); Sfx.play('sfSmash', 0.7); Sfx.play('sfBoards'); this.bits(st, e.n ? [['plank', 12], ['cloth', 4]] : [['plank', 14]], x, y, 420, -60, 70); FX.shards(x, y, 18, ['#e8b878', '#a8703e', '#ffffff'], 480); if (!e.n) { FX.shards(x, y, 26, ['#bfe0e4', '#e8f6f2', '#8ec4cc'], 620); st.spill = { x, y: y + 20 }; Sfx.play('sfSplash'); } if (pair) { this.cry('SMASH!', x, y - 60, '#ffffff', 40); this.slow(st, 0.34, 0.42); Cam.punch(0.07); hitStop(0.07); fxShake(0.2); this.tick(st); } else { for (const k of st.P) { k.stun = 0.55; k.vu = 240; } this.hit(st, h, 'Hold hands!'); } }
        if (e.t === 'l' && Math.abs(q) < 26) { e.by[h.id] = 1; const z = h.z; if (z < 160 && h.duck < 0.5) { h.stun = 0.5; h.vu = 250; h.z = Math.max(0, z - 30); h.vz = Math.min(0, h.vz); e.hit = 0.01; this.hit(st, h, 'Duck!'); } else if (e.by[0] && e.by[1]) this.tick(st); }
        if (e.t === 'a' && Math.abs(q) < 104 && h.z <= 30 && h.vz <= 0) { for (const k of pair ? st.P : [h]) { k.vz = 1010; k.z = 31; e.by[k.id] = 1; } e.hit = 0.01; Sfx.play('sfBoing'); if (this.say(st, 'boing', 0.6)) this.cry('Boing!', h.x, h.y - 80, '#ffe27a', 28); }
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
    const [x, y, vx, vy] = this.throw(); st.flow = 'fly'; st.crash = 0.01; st.bits = []; Sfx.play('sfCrash'); fxShake(0.9); Lumen.flash('#ffe2b0', 0.4); this.slow(st, 0.45, 0.6); const L = st.link; for (const h of st.P) { const s = L ? (h.id === L.left ? -40 : 40) : h.id ? 60 : -60; Object.assign(h, { x: x + s, y, vx, vy, hole: 0, stun: 0, z: 0, duck: 0, on: null, down: 0 }); } if (L) Object.assign(L, { slope: false, x, y, vx, vy, phi: 0, av: 0 }); this.cry('WHAAAM!', x, y - 190, '#ffe27a', 60); this.bits(st, [['brick', 20], ['plank', 10]], x, y, 420, -900, 240);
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
    const down = h => { h.down = 0.01; h.y = top + 10; h.vx = 0; const on = Math.abs(h.x - bag.x) < 320; h.off = !on; if (on) { bag.sq = 1; bag.t = 0.01; bag.at = h.x; Sfx.play('sfBag'); fxShake(0.3); Cam.kick(0, 16); } else { Sfx.play('sfBoards'); this.bits(st, [['plank', 6]], h.x, top, 0, -200, 60); } };
    if (st.link) { if (st.link.y >= top) { for (const h of st.P) down(h); st.held2 = true; const d = Math.abs(st.link.x - bag.x); this.cry(d < 120 ? 'BULLSEYE!' : 'Together!', st.link.x, top - 250, '#ffe27a', 48); st.link.phi = 0; this.spots(st, Object.assign(st.link, { y: top + 10, vy: 0, vx: 0, av: 0 })); } } else for (const h of st.P) if (!h.down && h.y >= top) down(h);
    if (a.down && b.down) { st.flow = 'land'; st.end = 0.01; st.landX = (a.x + b.x) / 2; G.slow = 1; st.slowT = 0; Sfx.play('vikingCheer'); }
    this.sky(st, dt);
  },
  sky(st, dt) { for (const f of st.fw) { f.t += dt; if (f.t < f.T) f.y -= (980 - f.t * 520) * dt; else if (!f.pop) { f.pop = 1; Sfx.play('sfPop'); Lumen.flash(['#ff8a6a', '#ffe27a', '#8affc8', '#8ad0ff', '#ffa0e0'][f.c], 0.08); } } st.fw = st.fw.filter(f => f.t < f.T + 1.6); },
  land(st, dt) {
    st.end += dt; const e = st.end, top = SF.GY - SF.TOP, bag = st.bag; bag.sq = Math.exp(-e * 2.6) * Math.cos(e * 11); for (const h of st.P) { const b1 = Math.max(0, e - 0.24), hop = h.off ? 0 : b1 < 0.8 ? Math.sin(b1 / 0.8 * Math.PI) * 130 : b1 < 1.3 ? Math.sin((b1 - 0.8) / 0.5 * Math.PI) * 44 : Math.max(0, Math.sin(e * 9 + h.id * 1.4)) * 18; h.y = top + 12 + Math.max(0, bag.sq) * 40 - hop; const to = bag.x + (h.id ? 46 : -46); if (b1 > 0) h.x += (to - h.x) * Math.min(1, dt * 3); h.hop = hop; h.face = h.id ? -1 : 1; }
    if ((st.rk = (st.rk || 0) - dt) < 0) { st.rk = 0.22 + Math.random() * 0.24; st.fw.push({ x: bag.x + (Math.random() - 0.5) * 1700, y: SF.GY - 120, t: 0, T: 0.75 + Math.random() * 0.35, c: (Math.random() * 5) | 0 }); Sfx.play('sfRocket'); } this.sky(st, dt);
    if (e > 1.1 && this.say(st, 'wrap')) { Sfx.play('sfWrap'); this.cry('CUT! That’s a wrap!', bag.x, top - 300, '#ffe27a', 54); confetti(bag.x - 200, top - 60, 60); confetti(bag.x + 200, top - 60, 60); } if (e > 4.3) { G.players.forEach(p => { p.pendingAct = p.pendingJump = false; }); levelClear(); }
  },

  /* ---------- one tick ---------- */
  step(dt) {
    const st = G.mst; st.t += dt; if (st.slowT > 0 && (st.slowT -= dt) <= 0) G.slow = 1; if (st.veil > 0 && !st.cut) st.veil = Math.max(0, st.veil - dt * 2.4); if (st.boom) st.boom += dt; if (st.bag.t) st.bag.t += dt; for (let i = 0; i < st.pour.length; i++) if (st.pour[i]) st.pour[i] += dt;
    if (st.cut) { st.cut += dt; st.veilCol = '#120e18'; if (st.cut > 0.5) st.veil = Math.min(1, st.veil + dt * 5); if (st.cut > 0.95) { this.rewind(st); return; } }
    if (st.flow === 'fall') { if (!st.cut) this.fall(st, dt); this.chase(st, dt); this.marks(st); if (st.flow === 'fall') this.topple(st, dt); } else if (st.flow === 'slope') { if (!st.cut) this.slope(st, dt); this.marks(st); } else if (st.flow === 'fly') this.fly(st, dt); else if (st.flow === 'land') { this.land(st, dt); if (G.mode !== 'play') return; }
    if (!st.cut) this.collect(st, dt); for (const q of st.bits) { q.t += dt; q.vy += (q.end - q.vy) * Math.min(1, dt * 2.6); q.vx *= Math.exp(-dt * 1.3); q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; } st.bits = st.bits.filter(q => q.t < 2.4);
    this.places(st, dt); this.film(st, dt); this.seat(st); for (const p of G.players) p.pendingAct = p.pendingJump = false;
  },
  marks(st) { const [, y] = this.mid(st), u = (st.P[0].u + st.P[1].u) / 2; SF.CPS.forEach(([f, at], i) => { if (i > st.cp && f === st.flow && (f === 'fall' ? y : u) > at) { st.cp = i; st.tries = 0; } }); },
  topple(st, dt) {
    const y = this.mid(st)[1]; if (y > SF.END - 1000 && !st.topple) { st.topple = 0.01; Sfx.play('sfRumble'); Sfx.play('sfCreak'); if (st.link) this.part2(st, 60); const [x] = this.mid(st); this.cry('It’s tipping over!', x, y - 150, '#ffffff', 36); }
    if (st.topple) { st.topple += dt; fxShake(0.12); if (st.topple > 1.3 && st.veil < 1) { st.veilCol = '#e8cfa8'; st.veil = Math.min(1, st.veil + dt * 6); } if (st.topple > 1.72) this.toSlope(st); }
  },
  collect(st, dt) {
    const L = st.link, spin = L && Math.abs(L.av || 0) > 5, r = spin ? 104 : 58, V = this.mid(st), sl = st.flow === 'slope'; for (const s of st.so) { if (s.got) { s.got += dt; continue; } if (sl !== (s.k === 'u')) continue; if (s.k === 'u') { if (Math.abs(s.u - st.P[0].u) > 900) continue; [s.x, s.y] = this.at(st, s.u, s.z); } else if (Math.abs(s.y - V[1]) > 700 || Math.abs(s.x - V[0]) > 900) continue; for (const h of st.P) if (Math.hypot(s.x - h.x, s.y - h.y + 28) < r) { s.got = 0.01; st.got++; st.chain = st.t - (st.chT || -9) < 0.7 ? st.chain + 1 : 0; st.chT = st.t; Sfx.play('sfStar', st.chain); FX.glint(s.x, s.y); break; } }
  },
  places(st, dt) {
    const f = st.flow, y = this.mid(st)[1], k = f === 'fall' ? SF.part(y) : f === 'slope' ? 4 : 5; if (k !== st.part) { const was = st.part; st.part = k; if (k === 3 && was === 2) { Sfx.play('sfBoards'); FX.boom(SF.C, SF.FA, 1.4); } }
    const L = ['high', 'house', 'shaft', 'gold', 'blaze', 'wrap'][k]; if (st.look !== L) { st.look = L; Lumen.look(Object.assign({ soft: 0, deep: 0, bevel: 0.3, shadow: 0.36, haze: 0, sunOff: false }, FILM.LIGHT[L])); }
  },
  // the film camera: a little below them while they fall, ahead of them on the slope, and far back in the end
  film(st, dt) {
    const [x, y] = this.mid(st), f = Cam.cfg, k = st.part; let z, cx, cy, q = 9; const sep = Math.abs(st.P[0].y - st.P[1].y);
    if (st.flow === 'fall') { z = k === 0 ? (st.act ? 0.7 : 0.92) : k === 2 ? 0.8 : 0.74; z -= clamp((sep - 170) / 1600, 0, 0.1); if (st.topple) z = 0.66; const h = H / z; cx = k === 0 ? SF.C + (x - SF.C) * 0.6 : SF.C + (x - SF.C) * (k === 2 ? 0.2 : 0.34); cy = !st.act ? y - 70 : y + h * (k === 0 ? 0.17 : k === 2 ? 0.1 : 0.2) - sep * 0.2; q = 11; }
    else if (st.flow === 'slope') { z = 0.72; cx = x + 250; cy = y + 70 - Math.max(st.P[0].z, st.P[1].z) * 0.25; q = 12; }
    else if (st.flow === 'fly') { const far = clamp((SF.GY - y) / 900, 0, 1); z = 0.66 - far * 0.21; cx = x + 190; cy = y + (0.06 + far * 0.27) * H / z + st.P[0].vy * 0.1; q = 7; }
    else { const e = clamp((st.end - 0.7) / 1.6, 0, 1), s = e * e * (3 - 2 * e); z = 0.66 - s * 0.2; cx = st.bag.x; cy = SF.GY - 190 - s * 270; q = 4; }
    const C = st.cam; if (!C) st.cam = { x: cx, y: cy, z }; else { C.x += (cx - C.x) * Math.min(1, dt * (q === 11 ? 4 : q)); C.y += (cy - C.y) * Math.min(1, dt * q); C.z += (z - C.z) * Math.min(1, dt * 2.2); } f.zoom = f.min = st.cam.z; f.leash = false; Cam.cx = st.cam.x; Cam.cy = st.cam.y; Cam._z = st.cam.z; Cam.lx = 0; Cam.place(); FILM.ride(FILM.tags(this.tips(st)));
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
  // everything that shows up later, for the painters in the background
  softOf(q, u) { FILM.puffOf(q, u); },
  pictures() {
    FILM.puffs();
    const S = k => FILM.sprite(k), n = (k, m) => { for (let i = 0; i < m; i++) S(k + i); }; for (const k of G.level.def.scenes) Backdrop.get(k);
    for (const r of G.mst.rows) { if (r.name === 'banner' || r.name === 'wash' || r.name === 'cradle') continue; let a = r.x0; for (const [g, h] of r.gaps || []) { FILM.slab(a, g - h, r.y, r.k); a = g + h; } FILM.slab(a, r.x1, r.y, r.k); }
    n('puff', 4); n('faller', 2); n('goose', 2); n('room', 11); n('shaft', 2); n('face', 3); n('tall', 2); n('awn', 2); n('fish', 3); n('wash', 12); n('fhole', FILM.HOLES.length); n('fstreet', 2); n('front', 6); n('b-bball', 5); n('b-cream', 2); for (const k of 'gwts') n('fjag' + k, 2); for (const ch of 'HOTELGIANCRD') { S('nl-' + ch); S('nl-' + ch + 'x'); } for (let i = 0; i < 8; i++) for (const m of 'ab') S('peep' + i + m);
    for (const k of ['ship', 'aball', 'fbanner', 'plane1', 'copter', 'roof', 'fchim', 'cut', 'dry2', 'dry9', 'chand', 'cake', 'dino', 'skull', 'shark', 'lift', 'crball', 'crbeam', 'cradle', 'fscaf', 'fpole', 'fflag', 'fledge', 'fshut', 'fstub', 'fbill', 'fduck', 'wtank', 'fsky', 'fframe', 'cushion', 'ftub', 'fclap', 'fclapA', 'star', 'mast', 'op', 'sparky', 'boom', 'slate', 'boss', 'lamp', 'lorry', 'palm', 'bus', 'limo', 'taxi', 'boxes', 'b-crumb0', 'b-crystal0', 'b-candle0', 'b-cherry0', 'b-bone0', 'b-pin0', 'b-duck0', 'b-ring0', 'standtop', 'tier', 'cloth00', 'cloth20', 'cloth40']) S(k); for (const k of ['copter', 'wtank', 'op', 'slate', 'boss']) S(FILM.face(k, true)); for (const k of FILM.bitKeys) if (/b-(glass|plank|brick|cloth|paper|quill)/.test(k)) S(k);
    n('flame', 10); for (const K of [this.SOOT, this.DUST, this.POOL]) for (let i = 0; i < 6; i++) QWater.foam(0, 0, 20, i, K, 0); QWater.sheet(80, this.POOL); QWater.veil(80, this.POOL); // (fires, dust, and the water out of a pool)
    for (let i = 0; i < 4; i++) for (const m of 'ab') S('crowd' + i + m); for (let i = 0; i < 3; i++) for (let f = 0; f < 4; f++) S('penn' + i + f); for (const i of [1, 3]) for (let m = 0; m < 3; m++) S('cloth' + i + m);
  },
  opening(st) { st.cam = null; this.film(st, 0); this.places(st, 0); },
  // where the name tags go (js/render.js): over their heads
  tagSpot(id) { const h = G.mst.P[id]; return { x: h.x - PW / 2, y: h.y - 86, h: 90 }; },

  backdrop() {
    const st = G.mst, y = this.mid(st)[1], was = Cam.y, up = v => { Cam.y = Cam.mapH() - H / Cam.z - v; }; if (st.flow === 'fall') { if (y < SF.DECK) { up(1700 * (1 - clamp((y - 800) / 5000, 0, 1))); Backdrop.draw('w36high'); } else { up(1300 * (1 - clamp((y - 7000) / 21000, 0, 1))); Backdrop.draw('w36gold'); } }
    else if (st.flow === 'slope') { up(900 * (1 - (st.P[0].u + st.P[1].u) / 2 / SF.U)); Backdrop.draw('w36blaze'); } else { up(clamp((SF.GY - Cam.y - H / Cam.z) * 0.3 + 60, 0, 700)); Backdrop.draw('w36night'); } Cam.y = was; return true;
  },

  draw() {
    const st = G.mst, t = G.clock, V = Cam.view(); ctx.lineCap = ctx.lineJoin = 'round'; if (st.flow === 'fall') this.paintFall(st, t, V); else if (st.flow === 'slope') this.paintSlope(st, t, V); else this.paintSet(st, t, V);
    this.stars(st, t, V); if (st.lift && st.flow === 'fall') this.paintLift(st, t, V); for (const q of st.bits) this.bit(q); if (st.flow === 'fall' && !st.act) FILM.slab(SF.C - 172, SF.C + 172, 1100, 'g', {}); this.heroes(st, t); if (st.flow === 'fall') this.front(st, t, V); if (st.flow === 'slope') { this.crumble(st, t, V); this.spill(st); }
  },
  // smoke of coal, dust of plaster: lumps drawn by hand
  SOOT: { deep: '#6f655f', mid: '#a59a8f', lite: '#cfc5b6', foam: '#e2d8c6', line: '#4a403c', dry: true },
  DUST: { deep: '#8f6a58', mid: '#bd9678', lite: '#dfc09c', foam: '#efdcba', line: '#6b4a3e', dry: true },
  POOL: { deep: '#2f6f80', mid: '#6fb0b4', lite: '#c4e0d8', foam: '#f6f4e6', line: '#2a4c56' },

  /* ----- the fall ----- */
  paintFall(st, t, V) {
    const c = Quill.raw(ctx), C = SF.C, B = V.y + V.h, F = SF.FL, see = (a, b) => b > V.y && a < B, tip = clamp((st.topple - 0.1) / 1.6, 0, 1); c.save(); if (tip) { const [x, y] = this.mid(st); c.translate(x, y); c.rotate(-tip * tip * 0.85); c.translate(-x, -y); V = { x: V.x - 700, y: V.y - 700, w: V.w + 1400, h: V.h + 1400 }; }
    if (V.y < 7400) { [[-420, 1700, 0, 0.8], [380, 2350, 1, 0.9], [-260, 2900, 2, 1], [440, 3450, 3, 1], [-480, 3700, 1, 1.1], [260, 4400, 0, 0.8], [-380, 4900, 3, 1.2], [420, 5500, 2, 0.9], [-200, 6100, 1, 1]].forEach(([x, y, k, s], i) => { if (see(y - 260, y + 160)) FILM.put('puff' + k, C + x + Math.sin(t * 0.1 + i) * 30, y, { s, flip: i & 1 }); }); if (V.y < 1700) FILM.put('ship', C, 1144, { s: 2 }); }
    // next door
    if (V.y > 5600 && !tip) for (const s of [0, 1]) { const top = V.y * 0.5 + 4060 + s * 300, x = s ? C + 440 + 120 : C - 440 - 120 - 300; for (let i = 0; i < 24; i++) { const y = top + i * 640; if (!see(y - 120, y + 640)) continue; if (!i) { FILM.put('fchim', x + 70, y - 8, { s: 0.8 }); FILM.put('fchim', x + 212, y - 8); c.fillStyle = '#6b4a44'; c.fillRect(x - 10, y - 16, 320, 22); c.fillStyle = '#b8957a'; c.fillRect(x - 8, y - 14, 316, 9); } FILM.put('tall' + s, x, y); } }
    if (B > SF.ROOF - 480 && V.y < SF.ROOF + 40) { FILM.put('roof', C, SF.ROOF); FILM.sign('HOTEL GIGANTIC', C, SF.ROOF - 58, 50, 72, t); }
    if (B > SF.ROOF && V.y < SF.FA) {
      for (let i = 0; i < 11; i++) { const y = SF.ROOF + i * F; if (!see(y, y + F)) continue; c.fillStyle = '#33232a'; c.fillRect(C - 440, y, 880, 48); FILM.put('room' + i, C - 440, y + 44); this.room(st, i, y + 44, t); }
      for (let i = 0; i < 10; i++) { const y = SF.SH + i * F; if (!see(y, y + F)) continue; FILM.put('shaft' + (i % 3 === 1 ? 1 : 0), C - 440, y); c.fillStyle = '#f2d592'; c.font = '700 27px "Lilita One", sans-serif'; c.textAlign = 'center'; c.fillText('' + (10 - i), C, y + 231); for (const s of [-1, 1]) Lumen.lamp(C + s * 219, y + (i % 3 === 1 ? 392 : 132), 220, i % 3 === 1 ? '#ff9a6a' : '#ffd890', 0.4); }
      for (let i = 0; i < 21; i++) { const y = SF.ROOF + i * F; if (!see(y, y + F) || y >= SF.FA) continue; FILM.put('cut', C - 440, y); FILM.put('cut', C + 440, y, { flip: true }); if (i < 11) for (const s of [-1, 1]) this.plate('' + (21 - i), C + s * 466, y + 300); }
    }
    if (B > SF.FA) {
      const y0 = SF.FA; for (let i = 0; i < 14; i++) { const y = y0 + i * F; if (see(y, y + F) || tip) FILM.put('face' + ((i * 2) % 3), C - 440, y); } if (V.y < y0 + 700) this.wound(st, y0, t);
      if (st.topple) { const k = clamp(st.topple * 1.4, 0, 1), y = SF.END - 1000; for (const [w, col, d] of [[9, 'rgba(44,22,28,0.92)', 0], [2.4, 'rgba(250,226,186,0.6)', 5]]) { c.strokeStyle = col; c.lineWidth = w; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(C + s * 440, y + d); for (let i = 1; i <= 9 * k; i++) c.lineTo(C + s * (440 - i * 52), y + 60 + (i % 2 ? 46 : -10) + i * 18 + d); c.stroke(); } } for (let i = 0; i < 16 * k; i++) { const u = (t * 0.7 + i * 0.37) % 1; QWater.foam(C + (i & 1 ? 1 : -1) * (440 - (i >> 1) * 56), y + 70 + u * 150, 16 + u * 26, i, this.DUST, 0.8 * (1 - u)); } }
    }
    Lumen.mark(); for (const r of st.rows) if (see(r.y - 360, r.y + 120)) this.row(st, r, t, V); for (const o of st.ob) if (see(o.y - 700, o.y + 700)) this.thing(st, o, t, V); if (V.y < SF.DECK) this.crew(st, t); c.restore();
  },
  // the number of a storey, on the wall that is sawn through
  plate(word, x, y) { const c = Quill.raw(ctx); c.fillStyle = '#2f2024'; circle(x, y, 23); c.fill(); c.fillStyle = '#cfa04a'; circle(x, y, 20.5); c.fill(); c.strokeStyle = '#7a5426'; c.lineWidth = 1.6; circle(x, y, 17); c.stroke(); c.fillStyle = '#3a2418'; c.font = '700 22px "Lilita One", sans-serif'; c.textAlign = 'center'; c.fillText(word, x, y + 8); },
  // the cameraman jumped with them, and films the whole of it
  crew(st, t) { if (!st.act) return; const [, y] = this.mid(st), u = clamp((y - 1300) / 500, 0, 1), k = clamp((SF.DECK - 500 - y) / 500, 0, 1); if (y > SF.DECK - 200) return; const x = Math.max(SF.C + 520 - u * 150, st.P[0].x + 330, st.P[1].x + 330) + (1 - k) * 420 + Math.sin(t * 0.9) * 46, Y = y - 60 + (1 - u) * -500 + Math.sin(t * 1.3) * 60; FILM.put('faller' + (Math.sin(t * 9) > 0 ? 0 : 1), x, Y, { s: 1.15, rot: 0.14 + Math.sin(t * 1.1) * 0.14 }); },
  // what lives in the rooms
  room(st, i, y, t) {
    const c = Quill.raw(ctx), C = SF.C, L = (x, Y, r, col, k) => Lumen.lamp(C + x, y + Y, r, col, k * 0.5); if (i === 1) L(0, 170, 380, '#ffe2a0', 0.7); if (i === 3) for (const x of [-390, -230, 230, 390]) L(x, 510, 110, '#ff9a4a', 0.7); if (i === 5) L(52, 510, 130, '#ffe2a0', 0.6); if (i === 6) L(0, 110, 260, '#ff9a5a', 0.6); if (i === 8) for (const x of [-210, -70, 70, 210]) L(x, 570, 120, '#ffe08a', 0.7);
    if (i === 10) { const k = 0.6 + 0.3 * Math.sin(t * 17); for (const x of [-306, 306]) L(x, 495, 170, '#ff8a3a', k); for (const [x, Y, f] of [[-140, 306, 1], [160, 270, -1], [-40, 470, 1]]) for (let q = 0; q < 6; q++) { const v = (t * 1.1 + Y * 0.01 + q / 6) % 1; QWater.foam(C + x + f * (20 + v * 130), y + Y - v * 46, 7 + v * 20, q, this.SOOT, 0.62 * (1 - v), f * v); } }
    const w = SF.WATER.find(q => q[0] === i); if (!w) return; const a = w[1], b = w[2], p = st.pour[i], lv = p ? clamp(p / 1.5, 0, 1) : 0, Y = a + (b - a) * lv;
    // the tiles and the bottom come to light as the water runs out
    if (lv) { c.save(); c.beginPath(); c.rect(C - 440, a, 880, Y - a); c.clip(); FILM.put('dry' + i, C - 440, y); c.restore(); }
    if (lv < 1) {
      const f = x => Math.sin(x * 0.024 + t * 2.4) * 3.4 + Math.sin(x * 0.061 - t * 3.1) * 1.8; for (const [d, h, col] of [[7, 5, 'rgba(42,76,86,0.55)'], [0, 8, 'rgba(246,244,230,0.92)']]) { c.fillStyle = col; c.beginPath(); for (let x = -418; x <= 418; x += 19) c.lineTo(C + x, Y + d + f(x)); for (let x = 418; x >= -418; x -= 19) c.lineTo(C + x, Y + d + f(x) + h * (0.55 + 0.45 * Math.sin(x * 0.09 + t))); c.fill(); }
      if (i === 2) { for (const x of [-250, 190, 262]) FILM.put('b-duck0', C + x + Math.sin(t + x) * 14, Y - 4 + f(x), { rot: Math.sin(t * 2 + x) * 0.1, flip: x > 200 }); FILM.put('b-ring0', C - 60 + Math.sin(t * 0.7) * 20, Y + 2 + f(-60), { s: 1.1, sy: 0.5 }); }
    }
    if (i === 9 && !p) for (let q = 0; q < 14; q++) { const v = 40 + (q * 37) % 60, d = q & 1 ? 1 : -1, X = C + (((q * 211 + t * v * d) % 800) + 800) % 800 - 400, Q = a + 60 + (q * 97) % 330; FILM.put('fish' + q % 3, X, Q + Math.sin(t * 2 + q) * 9, { flip: d < 0, s: 0.8 + (q % 4) * 0.16 }); }
  },
  // the hole they come out of
  wound(st, y, t) {
    const c = Quill.raw(ctx), C = SF.C, way = k => { c.beginPath(); for (let i = 0; i <= 18; i++) { const u = i / 18, x = C - (330 + k) + u * (660 + k * 2), q = Math.sin(u * 3.14); c.lineTo(x, y + q * (150 + k) + (i % 2 ? 34 : -6)); } c.lineTo(C + 330 + k, y - 40); c.lineTo(C - 330 - k, y - 40); c.closePath(); }; way(16); c.fillStyle = '#efd9b0'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#4a2c28'; c.stroke(); way(0); c.fillStyle = '#2a1a20'; c.fill(); c.stroke();
    { const g = c.createRadialGradient(C, y - 10, 20, C, y, 260); g.addColorStop(0, 'rgba(255,170,90,0.6)'); g.addColorStop(1, 'rgba(255,150,70,0)'); c.save(); way(0); c.clip(); c.fillStyle = g; c.fillRect(C - 360, y - 40, 720, 260); c.restore(); } Lumen.lamp(C, y + 40, 300, '#ff9a5a', 0.3 + 0.1 * Math.sin(t * 20));
    for (let i = 0; i < 14; i++) { const u = (t * 0.22 + i / 14) % 1; QWater.foam(C - 300 + (i * 137) % 600 + Math.sin(t + i) * 20, y + 80 - u * 260, 26 + u * 46, i, this.SOOT, 0.7 * (1 - u), u * 0.6); }
  },

  row(st, r, t, V) {
    const x0 = r.x0 + r.dx, x1 = r.x1 + r.dx, y = r.y, hole = r.hole && [r.hole[0] + r.dx, r.hole[1]], c = Quill.raw(ctx), o = { hole, seed: r.i }; if (r.name === 'hatch' && !r.broke) return; c.lineCap = 'round';
    if (r.name === 'banner') {   // a plane pulls it along
      const w = x1 - x0, f = u => Math.sin(u * w * 0.011 + t * 5) * 9 * (1.15 - u * 0.7); FILM.wave('fbanner', x0, y - 32, w, 90, 34, f, hole); if (hole) for (const s of [-1, 1]) { const X = hole[0] + s * (hole[1] - 4); if (X > x0 && X < x1) for (let i = 0; i < 4; i++) FILM.put('b-cloth0', X - s * 3, y - 20 + i * 21 + f((X - x0) / w), { s: 0.62, rot: s * (0.5 + i * 1.4 + Math.sin(t * 9 + i) * 0.2) }); }
      const px = x1 + 290, py = y + Math.sin(t * 3) * 6, e = f(1); c.strokeStyle = '#4a3a34'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x1, y - 30 + e); c.lineTo(x1 + 90, y + 4); c.lineTo(x1, y + 54 + e); c.moveTo(x1 + 90, y + 4); c.lineTo(px - 110, py); c.stroke(); FILM.put('plane1', px, py, { s: 1.5 }); this.blur(px + 87, py, 5, 46, t); return;
    }
    if (r.name === 'pane') { for (const s of [0, 1]) { const X = s ? x1 : x0, gone = r.broke || 0, Y = y - 250 - gone * 160 + Math.sin(t * 2 + s) * 6; c.strokeStyle = '#3f3a40'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(X + (s ? 40 : -40), Y + 60); c.lineTo(X + (s ? -20 : 20), gone ? Y + 200 : y + 4); c.stroke(); FILM.put('copter', X + (s ? 40 : -40), Y, { s: 1.5, flip: !s, rot: s ? 0.06 : -0.06 }); this.blur(X + (s ? 55 : -55), Y - 98, 176, 6, t); } FILM.slab(x0, x1, y, 'g', o); this.cracks(st, r); return; }
    if (r.name === 'cradle') { for (const [w, col] of [[4.6, '#33292c'], [2, '#a59a8c']]) { c.strokeStyle = col; c.lineWidth = w; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(SF.C + r.dx + s * 124, y - 130); c.lineTo(SF.C + r.dx * 0.8 + s * 114, y - 1500); c.stroke(); } } FILM.put('cradle', SF.C + r.dx, y + 4 + r.shake * 5); return; }
    if (r.name === 'wash') { this.washing(st, r, t, x0, x1, y, hole); return; }
    if (r.name === 'sign') { const g = r.i & 1; c.strokeStyle = '#4b4346'; c.lineWidth = 7; c.beginPath(); for (const s of [-1, -0.5, 0, 0.5, 1]) { const x = SF.C + s * 400; if (hole && Math.abs(x - hole[0]) < hole[1]) continue; c.moveTo(x, y + 6); c.lineTo(x, y - 74); } c.stroke(); FILM.sign(g ? 'GRAND HOTEL' : 'GIGANTIC', SF.C, y - 10, g ? 76 : 100, g ? 98 : 116, t, hole && [hole[0], hole[1] - 20]); }
    if (r.name === 'scaf') { FILM.put('fscaf', x0 + 20, y); FILM.put('fscaf', x1 - 20, y, { flip: true }); }
    if (r.gaps) {
      let a = r.x0; for (const [g, h] of r.gaps) { FILM.slab(a + r.dx, g - h + r.dx, y + r.shake * 3, r.k, o); a = g + h; } FILM.slab(a + r.dx, x1, y + r.shake * 3, r.k, o); const my = this.mid(st)[1];
      // green lamps say where it is open, and arrows light up as they come near
      for (const [g, h] of r.gaps) { const on = Math.sin(t * 9) > -0.3; for (const s of [-1, 1]) { const X = g + s * (h + 20), Y = y + 22; c.fillStyle = '#2c2a28'; circle(X, Y, 9); c.fill(); c.fillStyle = on ? '#a9e08a' : '#4f7450'; circle(X, Y, 6.4); c.fill(); if (on) { c.fillStyle = 'rgba(250,255,230,0.8)'; circle(X + 2, Y - 2, 2); c.fill(); Lumen.lamp(X, Y, 46, '#a9f08a', 0.5); } } if (y > my && y < my + 760) for (let i = 0; i < 3; i++) { const u = (t * 1.5 + i / 3) % 1, Y = y - 64 + u * 84; c.globalAlpha = Math.sin(u * 3.14) * 0.9; for (const [w, col] of [[10, '#26382a'], [5.4, '#c4eca0']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(g - 19, Y - 9); c.lineTo(g, Y + 9); c.lineTo(g + 19, Y - 9); c.stroke(); } c.globalAlpha = 1; } } return;
    }
    FILM.slab(x0, x1, y + r.shake * 2, r.k, o); this.cracks(st, r); if (r.broke && r.k === 'g') for (const [i, , b] of SF.WATER) if (b === y && st.pour[i] < 2.6) this.falls(st.pour[i], t, hole ? hole[0] : SF.C, y, V);
  },
  // blades that turn too fast to see
  blur(x, y, rx, ry, t) { const c = Quill.raw(ctx), k = 0.8 + 0.2 * Math.sin(t * 60); c.fillStyle = 'rgba(240,234,218,0.34)'; c.beginPath(); c.ellipse(x, y, rx > ry ? rx * k : rx, rx > ry ? ry : ry * k, 0, 0, 6.3); c.fill(); c.strokeStyle = 'rgba(66,54,54,0.5)'; c.lineWidth = 1.2; c.stroke(); },
  cracks(st, r) { if (r.k !== 'g' || r.hole || !r.cx) return; for (const i of [0, 1]) if (r.crack[i] > 0.02) FILM.cracks(r.cx[i] + r.dx, r.y, 0.5 + r.crack[i], 3 + i); },
  // the water of a storey comes down after them
  falls(p, t, x, y, V) { const w = 150 * (1 - clamp((p - 1.5) / 1.1, 0, 1)), y1 = Math.min(V.y + V.h + 60, y + 700 * p), y0 = y + 6 + Math.max(0, p - 1.6) * 900; if (y1 <= y0 + 20 || w < 8) return; QWater.fall(x, y0, y1, w, t, this.POOL); if (y1 < V.y + V.h + 40) for (let i = 0; i < 9; i++) QWater.foam(x + (i / 8 - 0.5) * w * 1.1 + Math.sin(t * 9 + i) * 6, y1 - 4 - (i % 3) * 8, 15 + (i % 3) * 7, i, this.POOL); },
  washing(st, r, t, x0, x1, y, hole) {
    const c = Quill.raw(ctx), sag = x => 34 * (1 - ((x - SF.C) / 440) ** 2); for (const [w, col] of [[4.6, '#3f3230'], [2.2, '#d8cbb0']]) { c.strokeStyle = col; c.lineWidth = w; if (!hole) { c.beginPath(); for (let x = x0; x <= x1; x += 20) c.lineTo(x, y + sag(x)); c.stroke(); } else for (const s of [-1, 1]) { const e = hole[0] + s * hole[1]; c.beginPath(); c.moveTo(s < 0 ? x0 : x1, y); c.quadraticCurveTo((e + (s < 0 ? x0 : x1)) / 2, y + 60, e, y + 150 + Math.sin(t * 4) * 8); c.stroke(); } }
    for (const s of [0, 1]) { const x = s ? x1 : x0; c.fillStyle = '#4b4346'; circle(x, y, 9); c.fill(); c.fillStyle = '#a59a8c'; circle(x, y, 5.6); c.fill(); }
    for (let i = 0; i < 9; i++) { const x = x0 + 60 + i * (x1 - x0 - 120) / 8; if (hole && Math.abs(x - hole[0]) < hole[1] + 30) continue; let Y = y + sag(x); if (hole) { const s = x < hole[0] ? 0 : 1, a = s ? x1 : x0, e = hole[0] + (s ? 1 : -1) * hole[1], u = (x - a) / (e - a); Y = y + 2 * u * (1 - u) * 60 + u * u * 150; } FILM.put('wash' + (i + r.i) % 12, x, Y, { rot: Math.sin(t * 2.4 + i * 1.7) * 0.12 }); }
  },

  thing(st, o, t) {
    const c = Quill.raw(ctx), k = o.hit ? Math.exp(-o.hit * 4) : 0; if (o.t === 'geese') for (let i = 0; i < 7; i++) { const q = i ? Math.ceil(i / 2) : 0, s = i & 1 ? -1 : 1, X = o.x - o.n * q * 76 + (o.hit ? s * o.hit * 200 * (q ? 1 : 0.2) : 0), Y = o.y + s * q * 45 - (o.hit ? o.hit * 240 : 0); FILM.put('goose' + (Math.sin(t * 11 + i) > 0 ? 0 : 1), X, Y + Math.sin(t * 3 + i) * 6, { s: 1.15, flip: o.n < 0 }); }
    if (o.t === 'ball') FILM.put('aball', o.x, o.y + Math.sin(t) * 8 + k * 20, { s: 1.06, sy: 1 - 0.14 * k * Math.cos((o.hit || 0) * 18) });
    if (o.t === 'chand' && !o.gone) { const a = Math.sin(t * 1.3) * 0.05 + k * Math.sin((o.hit || 0) * 9) * 0.5; c.save(); c.translate(o.x, SF.ROOF + SF.FL + 40); c.rotate(a); FILM.put('chand', 0, o.y - SF.ROOF - SF.FL - 40, { s: 1.06 }); c.restore(); } if (o.t === 'cake') FILM.put('cake', o.x, o.y - 2, { sy: 1 - Math.min(0.62, (o.sq || 0) * 0.3) - 0.12 * k }); if (o.t === 'dino' && !o.gone) FILM.put('dino', o.x, o.y - 62, { s: 0.96 }); if (o.t === 'shark' && o.y < SF.SH) FILM.put('shark', o.x, o.y + Math.sin(t * 1.7) * 12, { flip: o.f < 0, rot: o.fall ? 1 : Math.sin(t * 2) * 0.06, s: 0.92 });
    if (o.t === 'awn') FILM.put('awn' + o.n, o.x, o.y + k * 16 * Math.cos((o.hit || 0) * 22), { sy: 1 - k * 0.3 });
    if (o.t === 'pole') { FILM.wave('fflag', o.x + 14, o.y - 22, 100, 48, 9, u => Math.sin(t * 6 + o.x - u * 5) * 9 * u); FILM.put('fpole', o.x, o.y); }
    if (o.t === 'wreck') { const X = o.wx || o.x, Y = o.wy || o.y; FILM.put('crbeam', o.x, o.y); for (const [w, col, d] of [[9, '#2a2226', []], [4, '#a29a8c', [13, 8]]]) { c.strokeStyle = col; c.lineWidth = w; c.setLineDash(d); c.beginPath(); c.moveTo(o.x, o.y + 6); c.lineTo(X + (o.x - X) * 0.18, Y + (o.y - Y) * 0.18); c.stroke(); } c.setLineDash([]); FILM.put('crball', X, Y, { rot: -(o.a || 0) * 0.8 }); }
  },

  paintLift(st, t, V) { const l = st.lift; if (l.y < V.y - 60 || l.y > V.y + V.h + 420) { if (l.on && !l.stop && l.y > V.y - 700) for (const s of [-1, 1]) Lumen.lamp(SF.C + s * 200, V.y, 160, '#ffb060', 0.4); return; } const shake = l.stop ? 0 : Math.sin(t * 60) * 1.6; FILM.put('lift', SF.C + shake, l.y - 14); Lumen.lamp(SF.C, l.y - 200, 230, '#ffe0a0', 0.35); },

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
  // what is left of things, on its way down
  bit(q) { const k = q.k, a = q.t > 1.8 ? clamp((2.4 - q.t) / 0.6, 0, 1) : 1, key = k === 'skull' || k.startsWith('fish') ? k : k === 'bball' ? 'b-bball' + q.i % 5 : k === 'cream' ? 'b-cream' + (q.i & 1) : FILM.bit(k, q.i); if (a > 0) FILM.put(key, q.x, q.y, { rot: q.r, s: q.s, a }); },
  stars(st, t, V) {
    for (const s of st.so) { if (s.k === 'u' && st.flow !== 'slope' || s.k === 'w' && st.flow === 'slope') continue; let { x, y } = s; if (s.k === 'u') [x, y] = this.at(st, s.u, s.z); if (y < V.y - 40 || y > V.y + V.h + 40 || x < V.x - 40 || x > V.x + V.w + 40 || s.got > 0.24) continue; const q = s.got ? s.got / 0.24 : 0; FILM.put('star', x, y - q * 26, { s: 0.8 * (1 + q * 0.5), a: 1 - q, rot: Math.sin(t * 1.9 + x) * 0.16 }); if (!q) Lumen.lamp(x, y, 40, '#ffe08a', 0.3); }
  },
  // water in front of whoever is in it, and clouds close to the lens
  front(st, t, V) {
    const c = Quill.raw(ctx); for (const [i, a, b] of SF.WATER) if (!st.pour[i] && b > V.y && a < V.y + V.h) { c.fillStyle = 'rgba(80,168,184,0.2)'; c.fillRect(SF.C - 418, a + 6, 836, b - a - 8); }
    if (V.y < 6600) for (const [x, y, k, s] of [[-760, 2060, 1, 1.5], [800, 3020, 0, 1.6], [820, 4520, 2, 1.7]]) { const Y = y + (y - V.y - V.h / 2) * 0.5; if (Y > V.y - 300 && Y < V.y + V.h + 300) FILM.put('puff' + k, SF.C + x, Y, { s, a: 0.86 }); }
  },

  /* ----- the slope ----- */
  paintSlope(st, t, V) {
    const c = Quill.raw(ctx), a = st.a, sn = Math.sin(a), cs = Math.cos(a), F = SF.FL, R = V.x + V.w, B = V.y + V.h, at = (u, z) => this.at(st, u, z);
    // the ground, once it is near
    if (B > SF.GY - 260) this.street(st, t, V, false);
    const u0 = st.edge; for (let i = Math.max(0, Math.floor(u0 / F)); i < 15; i++) {
      const [x, y] = at(i * F, 0), [X, Y] = at(i * F + F, 0); if (Math.min(x, X) - F > R || Math.max(x, X) + 10 < V.x - 400 || Math.min(y, Y) > B + 40) continue; c.save(); c.transform(sn, -cs, cs, sn, x - 902 * sn, y + 902 * cs); if (u0 > i * F) { const e = u0 - i * F; c.beginPath(); c.moveTo(960, e); for (let k = 0; k <= 10; k++) c.lineTo(960 - k * 104, e + (k % 2 ? 62 : 0) + k * 26); c.lineTo(-90, F + 4); c.lineTo(960, F + 4); c.clip(); } FILM.put('face' + ((i * 2) % 3), 0, 0); c.restore();
    }
    // its far end digs into the street
    if (st.P[0].u > SF.U - 1700) for (let i = 0; i < 34; i++) { const h0 = hash(i, 12), z = 30 - (h0 % 980), [x, y] = at(15 * F - 10 + (h0 * 3 % 90) + Math.sin(t * 2 + i) * 12, z); if (x < R + 160 && y < B + 160) QWater.foam(x, y, 62 + h0 % 54, i, this.DUST, 0.95, Math.sin(t * 0.7 + i) * 0.4); }
    Lumen.mark();
    // its edge: a ledge of stone they slide on, with open windows in it
    const s0 = Math.max(u0, st.P[0].u - 900), s1 = Math.min(SF.U + 40, st.P[0].u + 1500), [ox, oy] = at(0, 0), solid = (x0, x1) => { if (x1 <= x0) return; c.save(); c.beginPath(); c.rect(x0, -6, x1 - x0, 60); c.clip(); for (let x = Math.floor(x0 / 80) * 80; x < x1; x += 80) FILM.put('fledge', x, 0); c.restore(); }; c.save(); c.translate(ox, oy); c.rotate(a);
    let q = s0; for (const e of st.dn) { if (e.t !== 'h') continue; const l = e.u - e.n / 2, r = e.u + e.n / 2; if (r < s0 || l > s1) continue; solid(q, l); q = r; this.window(st, e, t); } solid(q, s1); for (const e of st.dn) if (e.t !== 'h' && e.u > s0 - 200 && e.u < s1 + 200) this.prop(st, e, t); c.restore();
  },
  // an open window in the slope: a warm room, somebody who looks up
  window(st, e, t) { FILM.put('fhole' + st.dn.filter(q => q.t === 'h').indexOf(e), e.u, 0); for (const s of [-1, 1]) FILM.put('fshut', e.u + s * e.n / 2, -12, { flip: s < 0, rot: s * (-0.5 + Math.sin(t * 7 + e.i + s) * 0.05) }); Lumen.lamp(e.u, 60, 150, '#ffb060', 0.35); },
  prop(st, e, t) {
    const c = Quill.raw(ctx), k = e.hit ? Math.exp(-e.hit * 4) : 0;
    if (e.t === 'c') { if (e.hit) FILM.put('fstub', e.u, 2); else { for (let i = 0; i < 6; i++) { const u = (t * 0.7 + i / 6) % 1; QWater.foam(e.u - 4 - u * 130, -132 - u * 104, 13 + u * 24, i, this.SOOT, 0.72 * (1 - u), -u); } FILM.put('fchim', e.u, 2, { s: 0.98 }); } }
    if (e.t === 'b' && !e.hit) FILM.put(e.n ? 'fbill' : 'wtank', e.u, 2, { s: e.n ? 1 : 1.06 }); if (e.t === 'a') FILM.put('awn' + (e.i & 1), e.u, -6 + k * 16 * Math.cos((e.hit || 0) * 20), { sy: 1 - k * 0.3 });
    if (e.t === 'l') { c.save(); c.translate(e.u, 0); if (e.hit) c.rotate(Math.sin(e.hit * 20) * 0.1 * Math.exp(-e.hit * 3)); FILM.put('fduck', 0, 0); if (Math.sin(t * 11) > 0) for (const x of [-32, 32]) Lumen.lamp(x, -272, 80, '#ff6a4a', 0.5); c.restore(); }
  },
  // the water of a tank that they ran through
  spill(st) { const q = st.spill; if (!q) return; const u = (st.t - (q.t0 = q.t0 || st.t)) / 0.9; if (u >= 1) { st.spill = null; return; } for (let i = 0; i < 22; i++) { const h0 = hash(i, 6), s = (h0 % 100) / 50 - 1, v = 0.6 + (h0 % 7) * 0.1; QWater.foam(q.x + 60 * u + s * (40 + 260 * u * v), q.y - 230 * u * v * (1 - Math.abs(s) * 0.5) + 420 * u * u, (12 + h0 % 14) * (1 - u * 0.6), i, this.POOL, 0.95 * (1 - u * u), s * u * 2); } },
  // the end that breaks off behind them, in a wall of dust
  crumble(st, t, V) {
    for (let i = 0; i < 52; i++) { const h0 = hash(i, 3), z = 200 - (h0 % 1040), u = st.edge + 20 - (h0 * 7 % 300) + Math.sin(t * 3 + i) * 24 + (z < 0 ? -z * 0.27 : -z * 0.4), [x, y] = this.at(st, u, z); if (x < V.x - 200 || x > V.x + V.w + 100 || y > V.y + V.h + 100 || y < V.y - 100) continue; QWater.foam(x, y, 74 + h0 % 60, i, this.DUST, 0.94, Math.sin(t * 0.8 + i) * 0.5); }
    for (let i = 0; i < 16; i++) { const h0 = hash(i, 8), v = (t * (0.7 + h0 % 5 * 0.12) + i / 16) % 1, [x, y] = this.at(st, st.edge + 30 - v * 200, 40 + Math.sin(v * 3.14) * (130 + h0 % 160) - v * 120); this.bit({ k: i % 3 ? 'brick' : 'crumb', x, y, r: t * 6 + i, s: 1 + h0 % 3 * 0.35, i, t: 0 }); }
  },

  /* ----- the set ----- */
  // the ground of the film town; full: with everything that stands on it
  street(st, t, V, full) {
    const y = SF.GY, R = V.x + V.w, B = V.y + V.h, c = Quill.raw(ctx), on = (X, m = 400) => X > V.x - m && X < R + m; if (full) {
      const X0 = SF.BAG - 1300; for (let i = 0; i < 3; i++) if (on(X0 - 95 + i * 930 + 465, 520)) FILM.put('fframe', X0 - 95 + i * 930, y - 20); if (on(SF.BAG, 1340)) FILM.put('fsky', X0, y - 800);
      for (const [k, x, s] of [[3, -1530, 1.05], [0, -1860, 1.15], [5, -2230, 1.1], [1, 1510, 1.1], [4, 1850, 1.2], [2, 2210, 1.1]]) if (on(SF.BAG + x)) FILM.put('front' + k, SF.BAG + x, y - 18, { s }); [['lorry', -2450, 1.3], ['palm', -2700, 1.5], ['bus', -2960, 1.6], ['wtank', -3260, 1.4], ['limo', -1700, 1.4], ['palm', -2050, 1.3], ['taxi', 1700, 1.5], ['lorry', 2450, 1.3], ['palm', 2050, 1.5]].forEach(([k, x, s], i) => { if (on(SF.BAG + x)) FILM.put(k, SF.BAG + x, y - 14, { s, flip: i & 1 }); });
      for (const x of [-2560, -1400, 1400]) { FILM.put('mast', SF.BAG + x, y - 14, { s: 1.3 }); Lumen.lamp(SF.BAG + x, y - 560, 220, '#f4f0dc', 0.5); } for (const s of [-1, 1]) FILM.stand(SF.BAG + (s < 0 ? -1180 : 470), SF.BAG + (s < 0 ? -470 : 1180), y - 40, t, { rows: 3, joy: st.flow === 'land', dark: true });
    }
    for (let x = Math.floor(V.x / 480) * 480; x < R; x += 480) FILM.put('fstreet' + (full ? 1 : 0), x, y); if (B > y + 390) { c.fillStyle = full ? '#1a1622' : '#2c1c26'; c.fillRect(V.x - 20, y + 390, V.w + 40, B - y); }
    // people of the film run out of the way
    if (full) for (let i = 0; i < 12; i++) { const X = SF.BAG - 2960 + i * 128 + (st.flow === 'fly' ? Math.max(0, st.crash) * 60 : 260); if (X < SF.BAG - 1230 && on(X, 60)) FILM.put('peep' + i % 8 + (Math.sin(t * 9 + i * 2) > 0 ? 'a' : 'b'), X, y + 16 + (i % 3) * 18 - Math.abs(Math.sin(t * 9 + i)) * 10, { s: 1.4, flip: i % 4 === 0 }); }
  },
  paintSet(st, t, V) {
    const c = Quill.raw(ctx), y = SF.GY, bag = st.bag, X = bag.x, joy = st.flow === 'land', B = SF.BAG; for (const [x, a, col] of [[-1560, -1.2, '#e8ecdc'], [-760, -1.9, '#fff2c8'], [820, -1.25, '#ffe2b8'], [1560, -1.95, '#e8ecdc']]) FILM.beam(B + x, y - 60, a + Math.sin(t * 0.7 + x) * 0.26, 1900, col, 0.07, 0.2);
    // the tower where it came down
    if (V.x < SF.FX + 200) { const a = SF.tilt(SF.U), sn = Math.sin(a), cs = Math.cos(a); st.a = a; for (let i = 9; i < 15; i++) { const [x, Y] = this.at(st, i * SF.FL, 0); c.save(); c.transform(sn, -cs, cs, sn, x - 902 * sn, Y + 902 * cs); FILM.put('face' + ((i * 2) % 3), 0, 0); c.restore(); } }
    this.street(st, t, V, true); Lumen.mark(); if (V.x < SF.FX + 700) for (let i = 0; i < 30; i++) { const h0 = hash(i, 4), u = clamp(st.crash / 3, 0, 1); QWater.foam(SF.FX - 1500 + (h0 * 7 % 1900) + u * 200, y - 30 - (h0 % 180) * (0.5 + u), 86 + h0 % 70 + u * 60, i, this.DUST, 0.95 - u * 0.5, u); }
    for (const [x, f] of [[-560, false], [580, true]]) FILM.put('op', B + x, y + 14, { s: 1.5, flip: !f }); FILM.put('sparky', B - 740, y + 34, { s: 1.5 }); FILM.put('boom', B - 900, y + 28, { s: 1.5 }); FILM.put('slate', B + 740, y + 30, { s: 1.5, flip: true }); FILM.put('boss', B + 900, y + 30, { s: 1.7, flip: true }); for (const s of [-1, 1]) { FILM.put('lamp', B + s * 420, y + 6, { s: 1.4, flip: s > 0 }); Lumen.lamp(B + s * 420, y - 240, 170, '#fff2c8', 0.4); }
    // the shark is fine: somebody found it a tub
    { const x = B - 1130, Y = y + 38; FILM.put('shark', x, Y - 96 + Math.sin(t * 2.2) * 5, { s: 0.92, rot: -0.12 + Math.sin(t * 2.2) * 0.04 }); FILM.put('ftub', x, Y); }
    for (const h of st.P) if (h.off) FILM.put('boxes', h.x, y + 14, { s: 1.3, sy: 0.7 }); const run = Math.abs(bag.v || 0) > 20 ? Math.abs(Math.sin(t * 14)) * 6 : 0; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) FILM.put('peep' + (i + (s > 0 ? 2 : 0)) + (joy ? Math.sin(t * 8 + i) > 0 ? 'a' : 'b' : 'b'), X + s * (392 + i * 62), y + 34 - (i ? 6 - run : run) - (joy ? Math.abs(Math.sin(t * 7 + i * 2)) * 14 : 0), { s: 1.5, flip: s > 0 });
    const q = Math.max(0, bag.sq); c.save(); c.translate(X, y + 24); c.scale(1 + q * 0.07, 1 - q * 0.36 + Math.sin(t * 3) * 0.008); FILM.put('cushion', 0, 0); c.restore(); if (bag.t && bag.t < 1.1) { const u = bag.t / 1.1, v = 1 - (1 - u) ** 2; for (let i = 0; i < 16; i++) { const s = i & 1 ? 1 : -1, d = (i >> 1) / 8; QWater.foam(X + s * (150 + d * 190 + v * (90 + d * 130)), y + 6 - d * 34 - v * (18 + (i * 13) % 30), 15 + (i * 7) % 12 + v * 22, i, this.DUST, 0.9 * (1 - u), s * u); } } Lumen.lamp(X, y - 120, 360, '#fff2c8', 0.3); this.rockets(st, t);
  },
  rockets(st) {
    const COL = [['#e8735a', '#ffd9b8'], ['#e8b84a', '#fff2c0'], ['#8ac49a', '#eaf6dc'], ['#8ab4cc', '#eef6f4'], ['#d98aa0', '#fbe4e0']], c = Quill.raw(ctx); c.lineCap = 'round'; for (const f of st.fw) { const [a, w] = COL[f.c]; if (f.t < f.T) { for (let i = 0; i < 6; i++) { c.globalAlpha = 1 - i / 6; c.strokeStyle = i ? a : w; c.lineWidth = 4.4 - i * 0.6; c.beginPath(); c.moveTo(f.x + Math.sin(f.t * 20 + i) * i * 0.6, f.y + i * 12); c.lineTo(f.x, f.y + i * 12 + 9); c.stroke(); } c.globalAlpha = 1; continue; } const u = (f.t - f.T) / 1.6, r = 200 * (1 - (1 - Math.min(1, u * 1.6)) ** 3); for (let i = 0; i < 38; i++) { const A = i / 38 * 18.85 + f.c, R = r * (1 - (i % 3) * 0.3) * (0.92 + 0.08 * Math.sin(i * 7)), X = f.x + Math.cos(A) * R, Y = f.y + Math.sin(A) * R + u * u * 130, l = 26 * (1 - u * 0.6); c.globalAlpha = (1 - u * u) * (0.75 + 0.25 * Math.sin(i * 5 + u * 40)); c.strokeStyle = i % 3 ? a : w; c.lineWidth = 3.6 * (1 - u * 0.5); c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X - Math.cos(A) * l * 0.5, Y - Math.sin(A) * l * 0.5 - u * 5, X - Math.cos(A) * l, Y - Math.sin(A) * l - u * 16); c.stroke(); } c.globalAlpha = 1; Lumen.lamp(f.x, f.y, 300, a, 0.4 * (1 - u * u)); }
  },

  drawTop() {
    const st = G.mst, t = G.clock, V = Cam.view(), [mx, my] = this.mid(st), c = Quill.raw(ctx); c.lineCap = 'round'; if (st.flow === 'fall' && !st.cut && st.act) { // the air rushing up past them
      const vy = (st.link || st.P[0]).vy, w = this.water(st, my) >= 0, k = clamp(vy / 420, 0, 1.6); if (!w && k > 0.1) { c.strokeStyle = `rgba(255,248,230,${0.22 * Math.min(1, k)})`; c.lineWidth = 2.4; c.beginPath(); for (let i = 0; i < 22; i++) { const v = 0.8 + (i * 0.618 % 1) * 0.9, x = V.x + (i * 0.7549 % 1) * V.w, y = V.y + (((i * 0.5698 % 1 * V.h - t * 900 * v) % V.h) + V.h) % V.h; if (Math.abs(x - mx) < 90) continue; c.moveTo(x, y); c.lineTo(x, y + 46 * v * k); } c.stroke(); } }
    if (st.flow === 'slope') { const a = st.a; c.strokeStyle = 'rgba(255,240,210,0.24)'; c.lineWidth = 2.4; c.beginPath(); for (let i = 0; i < 22; i++) { const v = 0.8 + (i * 0.618 % 1) * 0.9, x = V.x + (((i * 0.7549 % 1 * V.w - t * 1300 * v) % V.w) + V.w) % V.w, y = V.y + (i * 0.5698 % 1) * V.h; c.moveTo(x, y); c.lineTo(x + 70 * v * Math.cos(a), y + 70 * v * Math.sin(a)); } c.stroke(); }
    if (st.boom && st.boom < 1.5 && st.flow === 'fall') { const y = SF.SH - 40 + Math.min(1, st.boom * 1.6) * 260, u = st.boom / 1.5; for (let i = 0; i < 12; i++) { const h0 = hash(i, 5); FILM.put('flame' + ((t * 12 + i * 3) | 0) % 10, SF.C - 400 + (h0 * 7 % 800), y + 30 - (h0 * 3 % 260), { s: 2 + (h0 % 5) * 0.3, a: clamp(1 - st.boom * 1.1, 0, 1) }); } for (let i = 0; i < 34; i++) { const h0 = hash(i, 2); QWater.foam(SF.C - 440 + (h0 * 7 % 880), y - (h0 * 3 % 420) - u * 60, 60 + h0 % 60, i, i % 3 ? this.SOOT : this.DUST, clamp(1.6 - st.boom, 0, 1) * 0.96, u); } Lumen.lamp(SF.C, y - 100, 460, '#ff9a4a', 0.6 * clamp(1.5 - st.boom, 0, 1)); }
    // the last cloud: they fall into it in the afternoon and out of it in the evening
    // through the clouds: one thick bank that comes up from below, faster than they fall, hides everything while the sky behind changes, and
    // goes on upwards. (It is never faded in: half of it vanished and came back over the whole picture)
    if (st.flow === 'fall' && Math.abs(my - SF.DECK) < 620) { const at = r => SF.DECK + r * 170 + (SF.DECK - my) * 1.2; c.fillStyle = '#ece4d2'; c.fillRect(V.x - 20, at(-1) - 110, V.w + 40, at(3) - at(-1) + 90); for (let r = -1; r < 4; r++) { const Y = at(r); if (Y > V.y - 60 && Y < V.y + V.h + 330) for (let i = -1; i < 3; i++) FILM.put('puff' + (((i + r * 3) % 4) + 4) % 4, SF.C - 360 + i * 480 + (r & 1) * 230, Y, { s: 1.5, flip: (i + r) & 1 }); } }
    if (st.veil > 0) { c.globalAlpha = st.veil; c.fillStyle = st.veilCol; c.fillRect(V.x - 900, V.y - 900, V.w + 1800, V.h + 1800); c.globalAlpha = 1; } if (st.cut) this.clap(st, V);
  },
  // the clapperboard that comes down on a take (36-1 and 36-2 use it too)
  clap(st, V) {
    const c = Quill.raw(ctx), k = Math.min(1, st.cut * 7), z = (1 / Cam.z) * (1.6 - k * 0.6); c.save(); c.translate(V.x + V.w / 2, V.y + V.h / 2); c.scale(z, z); const a = Math.min(1, st.cut * 9); FILM.put('fclap', 0, 0, { a }); c.globalAlpha = a; c.font = '700 27px "Lilita One", sans-serif'; c.textAlign = 'center'; c.fillStyle = '#e6c67c'; c.fillText('Take ' + (G.falls + 1), -80, 102); c.font = '700 19px "Lilita One", sans-serif'; c.fillText(G.lmode.slate, 80, 99, 142); FILM.put('fclapA', -168, -62, { rot: -0.42 * (1 - clamp((st.cut - 0.06) * 12, 0, 1)), a }); c.restore();
  },

  hud() {
    const st = G.mst, [a, b] = st.P; HUD.count(0, c => { FILM.star(c, '#7a4410', null, 13); FILM.star(c, '#ffd447', null, 10.5); }, st.got, st.so.length); if (G.mode !== 'play' || st.cut || st.flow === 'land' || st.topple) return; const at = h => [h.x, h.y - (G.introT > 0 ? 122 : 78)], P = (h, w, s) => HUD.prompt(h.id, w, s, { at: at(h) }), help = st.tries > 1, L = st.link;
    if (!st.act) { for (const h of st.P) if (!h.reach) P(h, 'act', 'Hold: take hands'); else HUD.point(h.x, h.y - 96, { id: h.id, text: 'Ready!' }); return; }
    for (const h of st.P) {
      const p = this.plan(st, h.id), r = p.r; if (!r || h.pole || h.hole) continue;
      if (st.flow === 'slope') { if (r.t === 'b' && !L && p.d < 700 && !h.reach) P(h, 'act', 'Hold hands!'); if ((r.u < 3000 || help) && p.d < 330 && p.d > 0 && 'hc'.includes(r.t)) P(h, 'jump', 'Hop!'); if (r.t === 'l' && p.d < 420 && (r.u < 6000 || help)) P(h, 'down', 'Duck!'); continue; }
      if (r.k === 'g' && !r.hole && !L && !h.reach && p.link && (h.on || p.d < 620 && (st.joins || 0) < 6 || help)) P(h, 'act', 'Hold hands!'); if (r.k === 's' && L && p.d < 460 && r.gaps && ((st.lets = st.lets || 0) < 900 || help)) { st.lets++; P(h, 'act', 'Let go!'); } if (r.k === 'w' && !L && p.d < 420 && !r.hole) P(h, 'down', 'Dive!');
      if (r.k === 's' && !L && (help || (st.steer = st.steer || 0) < 500) && p.d < 560 && p.d > 0 && Math.abs(p.x - h.x) > 44) { if (!help) st.steer++; P(h, p.x < h.x ? 'left' : 'right', 'Steer'); }
      if (st.lift && st.lift.on && !st.lift.stop && !h.on && h.y - st.lift.y < 420 && r.k !== 'g' && r.k !== 'w') P(h, 'down', 'Faster!');
    }
    if (st.flow === 'fly' && !L && st.crash > 0.8) for (const h of st.P) if (!h.reach && !h.down) P(h, 'act', 'Hold hands!'); if (st.flow === 'fly' && L && st.crash > 1.4 && st.crash < 3) for (const h of st.P) P(h, h.id === L.left ? 'left' : 'right', 'Spin!'); void a; void b;
  },
});

STUDIO.defs.stuntfall = {
  name: 'Stunt Double Fall', drawn: true, noTiles: true, recordName: 'Stunt Double Fall 2', world: 35, kind: 'team', mode: 'stuntfall', big: true, ownStep: true, noFalls: true, outfit: 'w36fall',
  scenes: ['w36high', 'w36gold', 'w36blaze', 'w36night'],
  cam: { zoom: 0.92, min: 0.92, look: 0, pad: [60, 60], y: 0.5, leash: false },
  act: { label: 'hold hands' },
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> steer <kbd>W</kbd> spread <kbd>S</kbd> dive', bo: '<kbd>←</kbd><kbd>→</kbd> steer <kbd>↑</kbd> spread <kbd>↓</kbd> dive', pad: 'stick steers, up spreads, down dives,' },
  tip: 'Hold hands and you two smash through anything made of sugar. Let go to slip through the gaps in the real steel.',
  medals: MODES.stuntfall.medals, switches: {}, signs: [],
  map: [...Array(35).fill('.'.repeat(SF.cols)), '.'.repeat(28) + '12' + '.'.repeat(SF.cols - 30), ...Array(SF.rows - 36).fill('.'.repeat(SF.cols))],
};
