/* Pip & Bo - 22-4 Dolphin Race (mode 'dolphinrace', versus, best of 5): ride a wild dolphin through five different seas.

   Under water ▲ ▼ steer the nose: diving picks up speed, and a dolphin that shoots out of the surface flies. In the air
   ▲ ▼ spin it. A landing nose first gains a little speed (every full flip a lot more), a belly flop throws it away. The action is
   a zoom, under water or in mid-air: it costs one of three stars, which rings, flips and fish snacks fill.
     DOLF.rounds[i]      the five courses: sky, sea, waves, land, and make(C), which lays rings, snacks and things
     DOLF.phys(D, dir, dt, st)   one tick of a dolphin: pure (it only touches D), so the computer can think ahead with it
     DOLF.touch(D, dt, st)       boats, buoys, whales, jellies, spouts and the other rider
   Things lie on a course by x and depth (d: px under the surface, minus = up in the air). Pictures: dolphin-art.js,
   skies: deep-skies.js, drawing: dolphin-draw.js. */
'use strict';

const DOLF = {
  SEA: 830, COLS: 534, ROWS: 49, X0: 300, R: 20, G: 900, TURN: 3.7, SPIN: 7, CRUISE: 310, MAX: 780, land: {},
  // the rock of each round: under water, and above it (DEEP.LOOKS, dolphin-looks below)
  ROCK: [['reef', 'islet'], ['chalk', 'chalktop'], ['basin', 'basin'], ['trench', 'trench'], ['shaft', 'duskrock']],

  // ---------- the courses
  rounds: [
    { name: 'Lagoon Morning', sky: 'sky-lagoon', sea: 'sea-reef', len: 10700, amp: 9, bed: 420, tint: ['#7fd0cc', '#2f86a4'], ring: '#f0c75a', make(C) {
      C.dip(560, 190, 420, 6, 1); C.leap(1010, 120, 320, 5, 1); C.dip(1360, 230, 420, 6); C.put('whale', 1960); C.high(1960, 300); C.dip(2760, 260, 480, 6, 1); C.put('boat', 3000, { kind: 0 }); C.leap(3260, 130, 330, 5, 1);
      C.put('buoy', 3660); C.put('buoy', 3790); C.stream([[3900, 300], [4300, 340], [4700, 260], [5000, 170]], 4); C.leap(3980, 130, 320, 4, 1); C.leap(4420, 130, 320, 4, 1);
      C.put('boat', 5300, { kind: 3 }); C.ring(5560, -270, 0.2); C.ring(5700, -150, 0.8); C.fish(5300, -150, 5620, -290, 5); C.dip(5950, 210, 420, 6, 1); C.put('buoy', 6450); C.leap(6330, 140, 330, 5, 1);
      C.put('whale', 6900); C.put('whale', 7480); C.high(6900, 320); C.high(7480, 330, 1); C.dip(7950, 270, 460, 6, 1); C.put('boat', 8230, { kind: 1 }); C.stream([[8450, 210], [8800, 330], [9150, 250], [9400, 120]], 3); C.leap(8560, 130, 320, 4, 1); C.leap(9430, 160, 360, 6, 1); C.put('buoy', 9960); C.dip(9850, 180, 400, 5, 1);
      C.on(5600, st => { st.big = { kind: 'breach', t: 0 }; });
    }, bedLine: x => 420 + 50 * Math.sin(x * 0.0021) + 34 * Math.sin(x * 0.0057 + 2) },
    { name: 'Coral Tunnels', sky: 'sky-cliffs', sea: 'sea-hole', len: 11400, amp: 7, tint: ['#8ad6c4', '#2f8c92'], ring: '#e89aa8', make(C) {
      C.dip(560, 200, 420, 6, 1); C.isle(1350, 300, -60, 190); C.ring(1350, 300, 0); C.fish(1150, 270, 1550, 280, 5); C.ring(1350, -140, 0); C.leap(1780, 120, 300, 5, 1);
      // a long roof over a fork: the fast stream below, the snacks above
      C.rock([[2250, -150], [2500, -210], [2950, -230], [3500, -180], [3950, -230], [4300, -110], [4330, 40], [4150, 120], [3700, 60], [3300, 130], [2850, 70], [2450, 130], [2230, 40]], [[2440, 190, 60], [4130, 170, 60]]); C.rock([[2620, 260], [2900, 205], [3300, 240], [3650, 200], [3980, 262], [3750, 320], [3250, 340], [2850, 325]], [[2960, 210, -40], [3560, 230, -40]]);
      C.stream([[2350, 330], [2800, 400], [3400, 420], [3900, 400], [4250, 300]], 6); C.fish(2650, 180, 3950, 160, 12); C.ring(3150, 190, 0); C.ring(3780, 140, 0); C.jet(4560, 0); C.high(4560, 330, 1); C.put('clam', 3480, { d: 218 });
      C.isle(5250, 260, -50, 230); C.ring(5250, 330, 0); C.ring(5270, -170, 0); C.dip(5600, 230, 420, 6); C.isle(6150, 420, -40, 60); C.ring(6150, 150, 0); C.isle(6260, 360, 290, 520); C.fish(5960, 170, 6400, 170, 6);
      // the chimney: in by the cave, out through the blow hole
      C.rock([[6900, -300], [7150, -380], [7420, -350], [7470, -150], [7440, 60], [7300, 170], [7050, 160], [6880, 30]], [[7170, 260, 80]]); C.rock([[7680, -340], [7950, -400], [8250, -320], [8330, -80], [8280, 140], [8060, 250], [7800, 230], [7690, 40]], [[8010, 260, 150]]); C.jet(7580, 0); C.jet(7520, 0); C.fish(7565, 180, 7570, -300, 8); C.ring(7580, -120, -1.57); C.ring(7700, -520, 0.1); C.ring(7990, -560, 0.5); C.ring(8250, -460, 0.8); C.stream([[7000, 300], [7500, 400], [8000, 400], [8400, 330]], 3);
      C.dip(8600, 220, 420, 6, 1); C.isle(9300, 260, -70, 170); C.isle(9780, 240, -50, 150); C.ring(9540, -130, 0); C.ring(9300, 260, 0); C.ring(9780, 250, 0); C.stream([[9150, 330], [9500, 380], [10050, 320], [10300, 180]], 3); C.leap(10340, 140, 330, 5, 1);
    }, bedLine: x => 500 + 34 * Math.sin(x * 0.0031) + 22 * Math.sin(x * 0.0083 + 1) },
    { name: 'Storm Riders', sky: 'sky-storm', sea: 'sea-wreck', len: 11800, amp: 46, tint: ['#7faeae', '#2f6076'], ring: '#f0c75a', make(C) {
      C.leap(700, 140, 340, 5, 1); C.dip(1100, 220, 420, 6, 1); C.leap(1540, 160, 360, 5, 1); C.zap(2100); C.dip(1950, 260, 460, 6, 1); C.zap(2650); C.leap(2900, 170, 380, 6, 1); C.put('crate', 3400); C.put('crate', 3480); C.put('crate', 3570); C.dip(3300, 240, 460, 6);
      C.put('boat', 4350, { kind: 1, big: 1.5 }); C.ring(4350, 210, 0); C.fish(4150, 200, 4560, 200, 5); C.leap(4800, 180, 380, 6, 1); C.zap(5350); C.zap(5700); C.dip(5250, 270, 560, 7, 1); C.stream([[5900, 320], [6400, 360], [6900, 250]], 4);
      C.on(6300, st => { st.big = { kind: 'rogue', t: 0, x: Math.min(st.pl[0].x, st.pl[1].x) - 620 }; }); C.leap(6500, 170, 360, 5, 1); C.ring(7500, -330, 0); C.ring(7950, -340, 0); C.fish(7300, -300, 8000, -330, 7); C.put('buoy', 7300);
      C.zap(8500); C.dip(8350, 260, 460, 6, 1); C.put('crate', 8950); C.put('crate', 9050); C.leap(8900, 180, 380, 5, 1); C.put('boat', 9750, { kind: 0, big: 1.3 }); C.ring(9750, 220, 0); C.stream([[9900, 300], [10300, 330], [10700, 200]], 4); C.zap(10350); C.leap(10780, 180, 380, 6, 1);
    }, bedLine: x => 440 + 44 * Math.sin(x * 0.0027 + 1) + 26 * Math.sin(x * 0.0071) },
    { name: 'Midnight Glow', sky: 'sky-night', sea: 'sea-trench', len: 12200, amp: 11, dark: 0.5, tint: ['#4f7fb8', '#1c2f66'], ring: '#9fe8d4', make(C) {
      C.dip(560, 200, 440, 6, 1); C.pad(1300); C.high(1300, 230); C.dip(1900, 230, 440, 6, 1); C.put('boat', 2500, { kind: 2 }); C.ring(2500, 180, 0); C.leap(2760, 140, 330, 5, 1); C.pad(3350); C.pad(3640); C.pad(3930); C.ring(3495, -220, 0); C.ring(3785, -260, 0); C.high(3930, 250); C.jelly(3500, 260, 3); C.stream([[3300, 350], [3800, 380], [4300, 320]], 4);
      C.dip(4600, 220, 440, 6, 1); C.isle(5350, 300, 170, 330); C.ring(5350, 90, 0); C.ring(5350, 390, 0); C.jet(5820, 0); C.high(5820, 330, 1); C.jelly(6350, 240, 3);
      C.on(6000, st => { st.big = { kind: 'glow', t: 0, x: Math.min(st.pl[0].x, st.pl[1].x) - 700, y: 0 }; }); C.leap(6700, 140, 330, 5, 1); C.pad(7500); C.high(7500, 240); C.put('boat', 8300, { kind: 2 }); C.ring(8300, 190, 0); C.pad(8650); C.pad(8950); C.ring(8800, -230, 0); C.high(8950, 250);
      C.dip(9500, 230, 440, 6, 1); C.jelly(9900, 210, 4); C.jet(10350, 0); C.high(10350, 340, 1); C.stream([[10100, 340], [10600, 370], [11000, 250]], 4); C.leap(11150, 150, 340, 5, 1);
    }, bedLine: x => 470 + 50 * Math.sin(x * 0.0019 + 3) + 28 * Math.sin(x * 0.0063) },
    { name: 'Sunset Grand Final', sky: 'sky-sunset', sea: 'sea-hoard', len: 13600, amp: 15, tint: ['#8f84b4', '#39406f'], wash: 0.24, ring: '#f0c75a', make(C) {
      C.dip(560, 210, 440, 6, 1); C.leap(1010, 150, 340, 5, 1); C.put('buoy', 1500); C.twist(1950); C.dip(2950, 220, 420, 6, 1); C.put('boat', 3500, { kind: 3 }); C.high(3500, 250); C.stream([[3300, 330], [3800, 360], [4300, 280]], 4); C.put('whale', 4400); C.high(4400, 310); C.put('boat', 5050, { kind: 0 }); C.dip(4900, 220, 440, 5, 1);
      C.twist(5700); C.dip(6750, 230, 440, 6, 1); C.pad(7300, '#dca066'); C.pad(7600, '#d08aa8'); C.ring(7450, -230, 0); C.high(7600, 250); C.isle(8250, 320, -40, 170); C.ring(8250, 260, 0); C.ring(8250, -140, 0); C.on(6600, st => { st.big = { kind: 'pod', t: 0 }; }); C.stream([[8500, 320], [8900, 350], [9300, 180]], 4);
      C.twist(9600); C.put('boat', 10700, { kind: 1 }); C.dip(10550, 230, 440, 6, 1); C.put('whale', 11250); C.put('whale', 11830); C.high(11250, 310); C.high(11830, 330, 1); C.leap(12300, 170, 360, 6, 1); C.dip(12700, 200, 420, 6, 1);
    }, bedLine: x => 460 + 46 * Math.sin(x * 0.0023 + 2) + 30 * Math.sin(x * 0.0066 + 1) },
  ],
  // lays a round out once and keeps it
  course(i) {
    if (this.land[i]) return this.land[i]; const D = this, Q = this.rounds[i], S = this.SEA, C = { i, Q, len: Q.len, rings: [], snacks: [], things: [], streams: [], rocks: [], piers: [], isles: i === 1 ? [[2170, 4390], [6840, 7490], [7660, 8360]] : [], cues: [] };
    Object.assign(C, {
      ring(x, d, a = 0) { C.rings.push({ x, y: S + d, a, r: 50 }); }, fish(x0, d0, x1, d1, n) { for (let k = 0; k < n; k++) { const u = n > 1 ? k / (n - 1) : 0; C.snacks.push({ x: x0 + (x1 - x0) * u, y: S + d0 + (d1 - d0) * u }); } },
      leap(x, h, w, n, ring) { for (let k = 0; k < n; k++) { const u = (k + 0.5) / n; if (!ring || Math.abs(u - 0.5) > 0.06) C.snacks.push({ x: x + u * w, y: S - 14 - h * 4 * u * (1 - u) }); } if (ring) C.ring(x + w / 2, -h - 14); },
      dip(x, d, w, n, ring) { for (let k = 0; k < n; k++) { const u = (k + 0.5) / n; if (!ring || Math.abs(u - 0.5) > 0.06) C.snacks.push({ x: x + u * w, y: S + 36 + d * 4 * u * (1 - u) * 0.9 }); } if (ring) C.ring(x + w / 2, 36 + d * 0.9); },
      // the flight a whale's spout, a jelly or a jet throws you on, h px high
      high(x, h, two) { const v = Math.sqrt(2 * D.G * h), T2 = 2 * v / D.G, vx = 350; for (let k = 1; k < 8; k++) { const t = T2 * k / 8; if (k !== 4) C.snacks.push({ x: x + vx * t, y: S - v * t + D.G * t * t / 2 }); } C.ring(x + vx * T2 / 2, -h); if (two) C.ring(x + vx * T2 * 0.8, -h * 0.62, 0.7); },
      put(k, x, o) { C.things.push(Object.assign({ k, x, id: C.things.length, t: x % 7, bump: 0 }, o)); }, pad(x, col) { C.put('pad', x, { col: col || ['#d694bc', '#8fc4d8', '#dcb880'][C.things.length % 3] }); }, jet(x) { C.put('jet', x); }, twist(x) { C.put('twist', x); for (let k = 0; k < 6; k++) C.ring(x + 190 + k * 130, -560 + k * k * 15, 0.1 + k * 0.12); }, zap(x) { C.put('zap', x, { st: 0, t: 0 }); }, jelly(x, d, n) { for (let k = 0; k < n; k++) C.put('jelly', x + k * 130, { d: d + (k & 1 ? 90 : -30), col: ['#d694bc', '#93c8d8', '#dcb880', '#a894cc'][k % 4] }); },
      // a stack of rock: craggy above, eaten away where the waves work at it. What ends over the sea bed rests on rock that stands behind the lane
      isle(x, w, top, bot) { const h = w / 2, m = top < 0 ? 12 : (top + bot) / 2, k = top < 0 ? 0.8 : 1, R = Brush.rng(Math.round(x + w)); C.rocks.push([[x - h * 0.78, S + top + 26], [x - h * 0.5, S + top + R(4, 14)], [x - h * 0.08, S + top], [x + h * 0.36, S + top + R(2, 12)], [x + h * 0.74, S + top + 30], [x + h * k, S + m], [x + h, S + m + Math.min(58, (bot - m) * 0.5)], [x + h * 0.7, S + bot - 18], [x + h * 0.2, S + bot + 2], [x - h * 0.3, S + bot - R(2, 12)], [x - h * 0.72, S + bot - 22], [x - h, S + m + Math.min(52, (bot - m) * 0.45)], [x - h * k, S + m - 4]]); C.isles.push([x - h - 20, x + h + 20]); if (bot < 400) C.pier(x + R(-10, 10), w * 0.56, bot - 70); },
      rock(P, piers = []) { C.rocks.push(P.map(p => [p[0], S + p[1]])); for (const q of piers) C.pier(...q); },
      pier(x, w, d) { const R = Brush.rng(Math.round(x)), b = S + Q.bedLine(x) + 70, y = S + d, l = b - y, L = [], M = []; for (let i = 0; i <= 5; i++) { const u = i / 5, k = 0.5 + 0.42 * Math.pow(Math.abs(u - 0.42) * 1.7, 2.2); L.push([x - w * k * R(0.9, 1.12), y + l * u]); M.unshift([x + w * k * R(0.9, 1.12), y + l * u]); } C.piers.push([...M.reverse(), ...L.reverse()]); },
      stream(P, n) { C.streams.push({ P: P.map(p => [p[0], S + p[1]]), r: 62 }); for (let k = 0; k < n; k++) { const x = P[0][0] + (P[P.length - 1][0] - P[0][0]) * (k + 0.5) / n; if (k % 2 === 0) C.rings.push({ x, y: D.streamY(C.streams[C.streams.length - 1], x), a: 0, r: 50 }); else C.snacks.push({ x, y: D.streamY(C.streams[C.streams.length - 1], x) }); } },
      on(x, f) { C.cues.push({ x, f }); },
    });
    Q.make(C); C.rings.sort((a, b) => a.x - b.x); C.snacks.sort((a, b) => a.x - b.x); C.rings.forEach((r, k) => { r.id = k; }); const floor = []; for (let x = -200; x <= this.COLS * T + 200; x += 160) floor.push([x, S + Q.bedLine(x)]);
    const deep = i === 3, kinds = [['stag', 'fan', 'brain', 'tube', 'table', 'lettuce', 'anemone', 'finger'], ['tube', 'fan', 'lettuce', 'table', 'finger', 'barrel'], ['stag', 'brain', 'lettuce', 'barrel'], ['anemone', 'tube', 'fan', 'stag', 'finger'], ['table', 'stag', 'fan', 'brain', 'anemone', 'barrel']][i], cols = deep ? { cols: ['#6f97b4', '#8a86b8', '#5f9a90', '#a884ac', '#b98a6a'] } : {}, [wet, dry] = this.ROCK[i], leaf = i === 4 ? ['#8a7a42', '#a08048', '#6f7044'] : ['#6d8a42', '#7f9648', '#5a7a3a'];
    C.crag = DEEP.ground(Crag.make({ key: 'dolf' + i, floor, rocks: C.rocks, seed: 31 + i, zoom: 1, step: 18, wob: 9, grow: [
      SEA.grow(kinds, 48, [30, 84], Object.assign({ up: 0.55, y0: S + 60 }, cols)), SEA.grow(['star', 'shell', 'urchin', 'grass', 'weed', 'whip'], 58, [15, 28], { up: 0.4, y0: S + 40 }), SEA.grow(['stag', 'tube', 'fan', 'whip', 'finger'], 62, [16, 36], Object.assign({ up: -0.25, y0: S + 50 }, cols)), SEA.grow(['barnacle', 'grass'], 30, [9, 16], { up: -0.2, y0: S + 6, y1: S + 40 }),
      { every: 130, up: 0.7, s: [110, 190], box: 1.5, y1: S - 40, stand: true, behind: true, paint(c, s, R) { QB.tree(Quill.raw(c), 0, 8, s, { leaf: R.pick(leaf), trunk: '#7a6048' }, R.int(1, 99), 'palm'); } },
      { every: 34, up: 0.5, s: [18, 42], box: 1.7, y1: S - 26, stand: true, paint(c, s, R) { if (R() < 0.6) QB.fern(Quill.raw(c), 0, 3, s, { leaf: R.pick(leaf) }, R.int(1, 99)); else QB.bush(Quill.raw(c), 0, 4, s, { leaf: R.pick(leaf) }, R.int(1, 99)); } }] }), (x, y) => (y < S - 4 ? dry : wet) + (y < S + Q.bedLine(x) - 40 && C.isles.some(q => x > q[0] && x < q[1]) ? 'Isle' : ''));
    C.back = DEEP.ground(Crag.make({ key: 'dolb' + i, rocks: C.piers, seed: 51 + i, zoom: 1, step: 18, wob: 10, grow: [SEA.grow(['fan', 'whip', 'tube', 'weed'], 90, [20, 44], { up: -0.6, y0: S + 90, cols: [0, 1, 2].map(k => hexOf(qMix(['#a8606c', '#6f7fa8', '#b08a5a'][k], Q.tint[1], 0.45))) })] }), () => 'dolpier' + i);
    // where rock comes up through the surface: [its outline, from x, to x, the shores [x, which way the water lies]]
    C.dry = C.crag.lines.filter(l => l.closed && Math.min(...l.p.map(p => p[1])) < S && Math.max(...l.p.map(p => p[1])) > S).map(l => { const P = new Path2D(), xs = l.p.map(p => p[0]), at = []; l.p.forEach((p, k) => { k ? P.lineTo(p[0], p[1]) : P.moveTo(p[0], p[1]); const q = l.p[(k + 1) % l.p.length]; if ((p[1] - S) * (q[1] - S) < 0) at.push(p[0] + (q[0] - p[0]) * (S - p[1]) / (q[1] - p[1])); }); P.closePath(); at.sort((a, b) => a - b); return [P, Math.min(...xs), Math.max(...xs), [[at[0], -1], [at[at.length - 1], 1]]]; });
    return (this.land[i] = C);
  },
  streamY(s, x) { const P = s.P; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const u = clamp((x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]), 0, 1); return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u * u * (3 - 2 * u); } return P[P.length - 1][1]; },
  // the height of the water at x (swells: big waves that travel)
  surf(st, x) { const a = st.amp, t = st.wt; let y = this.SEA + a * (Math.sin(x * 0.0061 - t * 1.25) + 0.45 * Math.sin(x * 0.0137 - t * 2.1 + 1)) + 3 * Math.sin(x * 0.031 + t * 2.6); for (const s of st.swell) { const u = (x - s.x) / s.w; if (u > -3 && u < 3) y -= s.h * Math.exp(-u * u); } return y; },

  spl(st, x, y, k) { DEEP.splash(x, y, k, DOLDraw.K(st.i)); },

  // ---------- one tick of a dolphin (dir: -1 nose up, 1 nose down). Returns what happened: 'out', 'in', 'flop', 'bonk' or ''
  phys(D, dir, dt, st) {
    const s0 = this.surf(st, D.x), land = st.C.crag; let ev = ''; D.stun = Math.max(0, D.stun - dt); if (D.stun > 0) dir = 0; D.hot = Math.max(0, D.hot - dt);
    if (D.tw) { // carried up inside a waterspout
      D.tw.u += dt * 1.05; const u = D.tw.u, q = u * 9; D.x = D.tw.x + Math.cos(q) * 46 * (1 - u * 0.2); D.y = this.SEA - 20 - u * 590; D.a = -1.2 + Math.sin(q) * 0.5; D.air = true; D.vx = 0; D.vy = -560; if (u >= 1) { D.tw = null; D.vx = 610; D.vy = -190; D.a = -0.3; D.spin = 0; D.airT = 0; D.hop = 0; ev = 'fling'; } return ev;
    }
    if (!D.air) {
      const deep = D.y - s0, idle = !dir; if (dir) D.a += dir * this.TURN * dt; else D.a += (clamp((100 - deep) / 260, -0.5, 0.25) - D.a) * Math.min(1, dt * 1.5); D.a = clamp(D.a, -1.28, 1.2);
      const top = this.CRUISE * D.pull * (D.stun > 0 ? 0.45 : 1) * (1 - 0.24 * clamp((deep - 110) / 170, 0, 1)); D.sp += Math.sin(D.a) * (D.a > 0 ? 430 : 130) * dt; // (deep water is slow; a dive picks up speed, and the climb gives little of it back)
      if (D.sp < top) D.sp += Math.min(top - D.sp, 520 * dt); else D.sp -= (D.sp - top) * (D.hot > 0 ? 0.35 : 1) * dt; D.sp = clamp(D.sp, 90, this.MAX);
      for (const s of st.C.streams) if (D.x > s.P[0][0] && D.x < s.P[s.P.length - 1][0]) { const y = this.streamY(s, D.x); if (Math.abs(D.y - y) < s.r) { D.sp = Math.max(D.sp, Math.min(540, D.sp + 900 * dt)); if (idle) { D.y += (y - D.y) * Math.min(1, dt * 1.6); D.a += (Math.atan2(this.streamY(s, D.x + 60) - y, 60) - D.a) * Math.min(1, dt * 4); } D.inS = 0.2; } }
      D.inS = Math.max(0, (D.inS || 0) - dt); for (const s of st.swell) { const u = (D.x - s.x) / s.w; if (Math.abs(u) < 1 && deep < 170) D.sp = Math.min(690, D.sp + (s.push || 300) * dt); }
      D.vx = Math.cos(D.a) * D.sp; D.vy = Math.sin(D.a) * D.sp; D.x += D.vx * dt; D.y += D.vy * dt;
      const s1 = this.surf(st, D.x); if (D.y < s1 + 6) { if (D.vy < -95 && D.stun <= 0) { D.air = true; D.airT = 0; D.spin = 0; D.hop = 0; D.vy *= 1.1; D.vx = Math.max(D.vx, D.sp * 0.74); ev = 'out'; } else { D.y = s1 + 6; const g = clamp((this.surf(st, D.x + 24) - s1) / 24, -0.6, 0.6); if (D.a < g) D.a = Math.min(g, D.a + dt * 7); } }
    } else {
      D.airT += dt; D.vy += this.G * dt; const va = Math.atan2(D.vy, Math.max(60, D.vx)); if (dir) { D.a += dir * this.SPIN * dt; D.spin += dir * this.SPIN * dt; } else { const e = wrapA(va - D.a); D.a += clamp(e * 5 * dt, -5 * dt, 5 * dt); }
      D.x += D.vx * dt; D.y += D.vy * dt; const s1 = this.surf(st, D.x);
      if (D.y > s1 + 4 && D.vy > 0) { const off = Math.abs(wrapA(D.a - va)), n = Math.floor((Math.abs(D.spin) + 0.95) / 6.283); D.air = false; D.landOff = off; D.flips = off < 1.25 ? n : 0; const v = Math.hypot(D.vx, D.vy * 0.75); if (off < 0.62) { D.sp = Math.min(this.MAX, Math.max(D.vx, v * 0.97) + (D.airT > 0.5 ? 45 : 0) + n * 85); D.hot = n ? 1.3 : 0.6; ev = 'in'; } else if (off < 1.25) { D.sp = Math.max(200, v * 0.74); ev = 'in'; } else { D.sp = 150; D.stun = 0.5; ev = 'flop'; } D.a = clamp(ev === 'flop' ? 0.35 : va, -1, 1.05); }
    }
    // rock
    const h = land.hit(D.x, D.y, this.R); if (h && h.d < 60) {
      D.x += h.nx * h.d; D.y += h.ny * h.d; const vn = D.vx * h.nx + D.vy * h.ny;
      if (vn < 0) {
        if (D.air) { if (h.ny < -0.35) { D.vy = -270; D.vx = Math.max(240, D.vx * 0.9); D.a = -0.3; ev = 'hop'; } else { D.vx -= vn * h.nx * 1.3; D.vy -= vn * h.ny * 1.3; if (D.vx < 30) D.vx = 30; ev = 'bonk'; } }
        else { const hard = -vn / Math.max(1, D.sp); let tx = -h.ny, ty = h.nx; if (tx < 0 || (Math.abs(tx) < 0.18 && ty * (dir || (D.y - s0 > 220 ? -1 : 1)) < 0)) { tx = -tx; ty = -ty; } D.a = clamp(Math.atan2(ty, Math.max(0.02, tx)), -1.28, 1.2); D.sp = Math.max(170, D.sp * (1 - hard * 0.35 * Math.min(1, dt * 60))); if (hard > 0.62) { D.sp *= 0.6; ev = 'bonk'; } }
      }
    }
    return ev;
  },
  // what the one behind gains, by how far it is behind. A person behind the computer gets more of it on Easy and Normal
  help(k, gap) { const sk = cpuOn(1 - k) && !cpuOn(k) ? cpuSkill(1 - k) : 1, [from, to, most] = sk <= 0.4 ? [20, 380, 0.68] : sk < 0.9 ? [60, 640, 0.6] : [180, 1180, 0.55]; return clamp((gap - from) / (to - from), 0, 1) * most; },
  // a bubble picks a dolphin up and sets it down in the next open water from x on
  carry(st, D, x) {
    const L = st.C.crag, Q = this.rounds[st.i]; x = Math.max(x, D.x + 120); let y = 0;
    for (let k = 0; !y && k < 60; k++, x += 40) for (const d of [100, 60, 150, 210, 280, 350]) if (this.SEA + d < this.SEA + Q.bedLine(x) - 70 && !L.hit(x, this.SEA + d, this.R + 20) && !L.hit(x + 60, this.SEA + d, this.R + 10)) { y = this.SEA + d; break; }
    x -= 40; D.bub = { x0: D.x, y0: D.y, x, y: y || this.SEA + 100, t: 0, T: clamp((x - D.x) / 900, 0.45, 1.4) }; D.air = false; D.stun = 0; D.spin = 0; Sfx.play('dolSpout', 0.6); FX.bubbles(D.x, D.y, 20);
  },
  carried(D, dt) {
    const q = D.bub, u = Math.min(1, (q.t += dt) / q.T), e = u * u * (3 - 2 * u), x = D.x; D.x = q.x0 + (q.x - q.x0) * e; D.y = q.y0 + (q.y - q.y0) * e; D.vx = (D.x - x) / dt; D.vy = 0; D.a += (0 - D.a) * Math.min(1, dt * 8);
    if (u >= 1) { D.bub = null; D.sp = 400; D.vx = 400; D.stuck = 0; D.sx = D.x; FX.bubbles(D.x, D.y, 24); } return '';
  },
  zoom(D) { if (D.star < 1 || D.tw || D.bub || D.stun > 0 || (D.air && D.hop)) return false; D.star -= 1; D.zoomT = 0.6; D.hot = 1; if (D.air) { D.hop = 1; D.vx = Math.min(this.MAX, D.vx + 170); D.vy = Math.min(D.vy - 160, -330); } else D.sp = Math.min(this.MAX, D.sp + 230); return true; },

  // ---------- the other things out there, for real (sounds and all)
  touch(D, dt, st) {
    const S = this.SEA, C = st.C, s = this.surf(st, D.x), deep = D.y - s; D.cool = Math.max(0, D.cool - dt); if (D.tw || D.bub) return;
    const up = (v, w) => { D.air = true; D.airT = 0; D.spin = 0; D.hop = 0; D.vy = -v; D.vx = Math.max(D.vx, w || 340); D.a = -0.9; D.cool = 0.5; };
    for (const q of C.things) {
      const dx = D.x - q.x; if (Math.abs(dx) > 260) continue; const y = this.surf(st, q.x);
      if (q.k === 'buoy' || q.k === 'crate') { const cy = y - (q.k === 'buoy' ? 8 : 0); if (D.cool <= 0 && Math.hypot(dx, D.y - cy) < 50) { q.bump = 1; q.dir = Math.sign(dx) || -1; if (D.air && D.vy > 0) { up(q.k === 'buoy' ? 430 : 340); } else { D.sp *= 0.62; D.a = clamp(D.a + 0.5, -1, 1.1); D.y += 10; D.cool = 0.5; } if (q.k === 'crate') { q.gone = 1; q.x = -1e6; FX.shards(D.x, y, 12, ['#94683f', '#6f4a2c', '#c9a06a']); D.star = Math.min(3, D.star + 0.34); Sfx.play('dolCrate'); } else Sfx.play('dolDing'); this.word(D, q.k === 'buoy' ? 'DING!' : 'CRUNCH!', '#ffffff', 16); } }
      else if (q.k === 'boat') { const b = q.big || 1, w = [80, 94, 98, 102][q.kind] * b, h = 40 * b, u = Math.abs(dx) / w; if (D.cool <= 0 && u < 1) { const deck = y - [16, 22, 18, 58][q.kind] * b; if (D.air && D.vy > 0 && D.y > deck - 22 && D.y < deck + 40) { up(q.kind === 3 ? 660 : 470, 380); q.bump = 1; q.dir = 1; this.word(D, q.kind === 3 ? 'BOING!' : 'HOP!', '#ffe27a', 20); Sfx.play(q.kind === 3 ? 'dolQuack' : 'dolDeck'); D.happy = 1; } else if (!D.air && deep < h * Math.sqrt(1 - u * u) + 16) { const low = y + h * Math.sqrt(1 - u * u) + 18; if (u > 0.72 && dx < 0 && D.a < 0.25) { D.sp *= 0.55; q.bump = 0.8; q.dir = 1; D.cool = 0.7; this.word(D, 'BONK!', '#ffffff', 18); Sfx.play('dolBonk'); Cam.kick(5, 0); D.dizzy = 0.5; } D.y += (low - D.y) * Math.min(1, dt * 14); if (D.a < 0.1) D.a = Math.min(0.35, D.a + dt * 9); } } }
      else if (q.k === 'whale') { const on = this.blows(q, st); if (on && Math.abs(dx) < 52 && D.cool <= 0 && deep < 70 && D.y > y - 250) { up(745); D.y = Math.min(D.y, y - 50); this.word(D, 'WHOOSH!', '#dff6ff', 22); Sfx.play('dolSpout'); this.spl(st, D.x, y - 30, 1.4); D.star = Math.min(3, D.star + 0.2); } else if (!D.air && Math.abs(dx) < 190 && deep > 0 && deep < 120 * Math.sqrt(1 - (dx / 190) ** 2)) { if (dx < -90) { D.a = Math.max(D.a, 0.5); } D.y += (dx > -60 && deep < 70 ? -1 : 1) * 90 * dt; if (deep < 70 && dx > -60) D.y = Math.max(s + 4, D.y); } }
      else if (q.k === 'jet') { if (Math.abs(dx) < 48 && D.y > s && D.cool <= 0) { D.a += (-1.45 - D.a) * Math.min(1, dt * 9); D.sp = Math.min(790, D.sp + 1500 * dt); D.x -= dx * dt * 2; if (deep < 34) { up(790, 330); this.word(D, 'FWOOSH!', '#dff6ff', 22); Sfx.play('dolSpout'); this.spl(st, q.x, s, 1.6); } } }
      else if (q.k === 'pad') { if (D.air && D.vy > 0 && Math.abs(dx) < 66 && D.y > y - 46 && D.y < y + 24) { up(655, 370); q.bump = 1; this.word(D, 'BOING!', q.col, 20); Sfx.play('dolBoing', q.id % 3 * 0.12 + 1); FX.sparks(q.x, y - 40, 10, q.col); D.star = Math.min(3, D.star + 0.2); D.happy = 1; } }
      else if (q.k === 'twist') { if (Math.abs(dx) < 66 && D.cool <= 0 && D.y > y - 330 && deep < 175) { D.tw = { x: q.x, u: Math.max(0, (S - 20 - D.y) / 590) }; D.cool = 1.4; D.happy = 1.5; D.star = Math.min(3, D.star + 0.34); Sfx.play('dolTwist'); this.word(D, 'WHEEE!', '#ffffff', 24); } }
      else if (q.k === 'jelly') { const jy = S + q.d + Math.sin(st.wt * 0.9 + q.t) * 26; if (D.cool <= 0 && Math.hypot(dx, D.y - jy) < 48) { D.cool = 0.9; D.stun = 0.45; D.sp *= 0.6; q.bump = 1; D.zapT = 0.5; this.word(D, 'BZZT!', q.col, 18); Sfx.play('dolZap'); FX.sparks(D.x, D.y, 10, q.col); } }
      else if (q.k === 'clam') { const o = this.clam(q, st); if (o < 0.25 && D.cool <= 0 && Math.abs(dx) < 46 && Math.abs(D.y - (S + q.d - 24)) < 40) { D.cool = 0.8; D.sp *= 0.6; D.a = -0.6; this.word(D, 'CLOP!', '#ffffff', 18); Sfx.play('dolBonk'); } }
      else if (q.k === 'zap' && q.st === 2 && !q['h' + D.k] && q.t < 0.18) { q['h' + D.k] = 1; if (Math.abs(dx) < 130 && deep < 135 && deep > -170) { D.stun = 0.75; D.sp = 150; D.zapT = 0.75; if (D.air) D.vx *= 0.5; this.word(D, 'ZAP!', '#fff6a0', 24); Sfx.play('dolZap'); rumble(D.k, 0.6, 0.4, 250); } }
    }
    for (const r of C.rings) { if (r.x < D.x - 60 || r.x > D.x + 60 || st.got[r.id][D.k]) continue; if (Math.hypot(r.x - D.x, r.y - D.y) < r.r) { st.got[r.id][D.k] = 0.001; D.rings++; D.combo = D.comboT > 0 ? D.combo + 1 : 1; D.comboT = 2.4; D.star = Math.min(3, D.star + 0.34); D.hot = 0.5; if (D.air) D.vx = Math.min(this.MAX, D.vx + 60); else D.sp = Math.min(this.MAX, D.sp + 50); Sfx.play('dolRing', Math.pow(2, Math.min(7, D.combo - 1) * 2 / 12)); FX.sparks(r.x, r.y, 9, C.Q.ring); FX.ring(r.x, r.y, 60, C.Q.ring, 5, 0.3); if (D.combo > 2) this.word(D, D.combo + ' RINGS!', C.Q.ring, 17); } }
    for (let i = 0; i < C.snacks.length; i++) { const f = C.snacks[i]; if (f.x < D.x - 50 || st.ate[i]) continue; if (f.x > D.x + 50) break; if (Math.hypot(f.x - D.x - Math.cos(D.a) * 24, f.y - D.y - Math.sin(D.a) * 24) < 40) { st.ate[i] = 1; D.fish++; D.gulp = 0.2; D.star = Math.min(3, D.star + 0.06); Sfx.play('dolGulp', 0.9 + (D.fish % 5) * 0.06); FX.glint(f.x, f.y, '#ffffff', 9); } }
  },
  blows(q, st) { return (st.wt + q.t * 0.9) % 2.5 < 1.75; },
  clam(q, st) { const u = (st.wt * 0.5 + q.t) % 1; return u < 0.5 ? Math.sin(u * 6.283) : 0; },
  word(D, s, col, size) { FX.word(s, D.x, D.y - 60, col, size); },
};
const wrapA = a => { a = (a + Math.PI) % 6.28318; return (a < 0 ? a + 6.28318 : a) - Math.PI; };

MODES.dolphinrace = {
  setup(st) { st.stat = { rings: [0, 0], fish: [0, 0], flips: [0, 0], top: [0, 0] }; st.pl = null; },
  resetRound(n, info) {
    const st = G.mst, i = clamp((n || 1) - 1, 0, 4), C = DOLF.course(i), Q = C.Q; Object.assign(st, { i, C, amp: Q.amp, wt: 0, rt: 0, live: false, swell: [], big: null, lead: 0, got: C.rings.map(() => [0, 0]), ate: new Uint8Array(C.snacks.length), won: -1, ev: [], cue: 0, dk: Q.dark || 0, flashT: 0, pod: [] });
    for (const q of C.things) { if (q.x0 === undefined) q.x0 = q.x; q.x = q.x0; q.bump = 0; q.gone = 0; if (q.k === 'zap') { q.st = 0; q.t = 0; q.h0 = q.h1 = 0; } }
    st.cues = C.cues.map(c => ({ x: c.x, f: c.f, done: false })).sort((a, b) => a.x - b.x);
    st.pl = [0, 1].map(k => ({ k, x: DOLF.X0 - 40 * k + 20, y: DOLF.SEA + 26 + k * 74, vx: 0, vy: 0, a: 0, sp: 60, air: false, airT: 0, spin: 0, hop: 0, flips: 0, star: 1.5, zoomT: 0, hot: 0, stun: 0, dizzy: 0, zapT: 0, cool: 0, pull: 1, beat: k, bend: 0, combo: 0, comboT: 0, rings: 0, fish: 0, nflips: 0, best: 0, top: 0, happy: 0, gulp: 0, inS: 0, tw: null, done: false, draft: 0, trail: [], pa: 0, stuck: 0, sx: 0 }));
    this.pose(st); Lumen.look({ day: st.dk ? 0.62 : i === 2 ? 0.86 : 1, caustics: 0, deep: i === 1 ? 0.06 : 0.3, rays: i === 2 ? 0.1 : 0.4, bloom: st.dk ? 0.4 : 0.3 });
    if (Cam.on) { const w = Cam.want(); Cam.cx = w.cx; Cam.cy = w.cy; Cam._z = w.z; Cam.lx = 0; Cam.place(); } HUD.chapter(Q.name);
  },
  go() { const st = G.mst; st.live = true; for (const D of st.pl) { D.sp = 330; DOLF.spl(st, D.x - 40, DOLF.SEA, 0.8); } Sfx.play('dolGo'); },
  // the two players stand where their dolphins are, for the camera, the bubbles and the results
  pose(st) { G.players.forEach((p, k) => { const D = st.pl[k]; p.x = D.x - PW / 2; p.y = D.y - PH / 2 - 10; p.vx = D.vx * 0.7; p.vy = 0; p.grounded = true; p.face = 1; }); Cam.lead = { x: (st.pl[0].x + st.pl[1].x) / 2, y: DOLF.SEA - 70 };
    const far = clamp((Math.abs(st.pl[0].x - st.pl[1].x) - 300) / 400, 0, 1); Cam.cfg.look = 230 - 50 * far; Cam.cfg.pad = [200 + 60 * far, 165]; }, // (whoever is behind stays in the picture too)
  // one tick of the sea itself
  sea(st, dt) {
    st.wt += dt; for (const q of st.C.things) q.bump = Math.max(0, q.bump - dt * 1.4); for (const g of st.got) for (const k of [0, 1]) if (g[k]) g[k] += dt; st.flashT = Math.max(0, st.flashT - dt);
    for (let i = st.swell.length - 1; i >= 0; i--) { const s = st.swell[i]; s.x += s.v * dt; s.t = (s.t || 0) + dt; s.h = s.H * Math.min(1, s.t * 1.6) * clamp((s.life - s.t) / 1.6, 0, 1); if (s.t > s.life) st.swell.splice(i, 1); }
    const lead = Math.max(st.pl[0].x, st.pl[1].x), F = DOLF, b = st.big;
    for (const q of st.C.things) if (q.k === 'zap') { if (!q.st && lead > q.x - 640) { q.st = 1; q.t = 0; Sfx.play('dolCrackle'); } else if (q.st) { q.t += dt; if (q.st === 1 && q.t > 1.45) { q.st = 2; q.t = 0; st.flashT = 0.35; Lumen.flash('#eef4ff', 0.5); Sfx.play('dolThunder'); Cam.kick(0, 9); fxShake(0.4); F.spl(st, q.x, F.surf(st, q.x), 2.2); FX.sparks(q.x, F.surf(st, q.x), 24, '#fff6a0'); } } }
    if (!b) return; b.t += dt;
    if (b.kind === 'breach') { // the great whale jumps clean over the racers
      if (b.x0 === undefined) { b.x0 = lead + 560; Sfx.play('dolWhale'); } const u = (b.t - 1.3) / 2.5; b.u = u; b.x = b.x0 + 1000 * clamp(u, -0.3, 1.25); b.y = F.SEA + 170 - 640 * 4 * Math.max(-0.25, u * (1 - u)); b.a = Math.atan2(-640 * 4 * (1 - 2 * u), 1000) * 0.8;
      if (!b.s1 && u > 0.05) { b.s1 = 1; Cam.punch(0.05); fxShake(0.35); Sfx.play('dolBreach'); for (let i = 0; i < 5; i++) F.spl(st, b.x0 + i * 74 - 60, F.SEA, 2.6); } if (!b.s2 && u > 0.93) { b.s2 = 1; fxShake(0.6); Cam.kick(0, 14); Sfx.play('dolBreach'); for (let i = 0; i < 7; i++) F.spl(st, b.x0 + 800 + i * 70, F.SEA, 3.4); st.swell.push({ x: b.x0 + 960, v: 470, H: 130, h: 0, w: 210, life: 6.5, push: 420 }, { x: b.x0 + 900, v: -330, H: 90, h: 0, w: 170, life: 3, push: 0 }); } if (b.t > 5.5) st.big = null;
    } else if (b.kind === 'rogue') { // one monstrous wave from behind that carries whoever it catches
      if (!b.s) { b.s = { x: b.x, v: 770, H: 250, h: 0, w: 300, life: 8, push: 700 }; st.swell.push(b.s); Sfx.play('dolRogue'); FX.word('BIG WAVE!', Cam.cx, Cam.y + 200 / Cam.z, '#ffffff', 34); } if (Math.random() < dt * 5) Cam.kick(0, 3); if (b.t > 9) st.big = null;
    } else if (b.kind === 'glow') { // a whale made of lights: swim beside it and it pulls you along
      const near = b.x > lead - 120; if (near) b.met = (b.met || 0) + dt; b.x += (b.met > 5 ? 760 : near ? 470 : 880) * dt; b.y = F.SEA + 215 + 60 * Math.sin(b.t * 0.7); if (b.t < 0.05) Sfx.play('dolWhale'); for (const D of st.pl) if (!D.air && Math.abs(D.x - b.x) < 340 && Math.abs(D.y - b.y) < 190) { D.sp = Math.min(660, D.sp + 700 * dt); D.inS = 0.25; } if (b.t > 11) st.big = null;
    } else if (b.kind === 'pod') { if (!st.pod.length) for (let i = 0; i < 6; i++) st.pod.push({ o: -420 + i * 170, t: i * 0.63, s: 0.62 + (i % 3) * 0.1 }); }
  },
  race(st, dt, free) {
    const F = DOLF, P = st.pl;
    P.forEach((D, k) => {
      const o = P[1 - k], pl = G.players[k], s = SEA.stick(pl), gap = o.x - D.x; let dir = free ? 0 : s[1] < -0.3 ? -1 : s[1] > 0.3 ? 1 : 0;
      if (free) { D.auto = (D.auto || 0) + dt; if (k === st.won) dir = D.air ? (D.airT < 0.85 && D.vy < 300 ? -1 : 0) : Math.sin(D.auto * 4.2) < 0 ? -1 : 1; } else if (SEA.pressed(pl)) { if (F.zoom(D)) { Sfx.play('dolZoom'); FX.ring(D.x - 40, D.y, 54, k ? '#a8d8ff' : '#ffd0a0', 6, 0.35); FX.bubbles(D.x - 50, D.y, 12); Cam.kick(-5, 0); rumble(k, 0.2, 0.4, 120); } else if (D.star < 1) { D.noStar = 0.4; Sfx.play('dolNo'); } }
      // someone left far behind swims a little faster, and swimming in the other's wake is easier
      D.draft = !D.air && !o.air && gap > 40 && gap < 330 && Math.abs(o.y - D.y) < 70 ? Math.min(1, D.draft + dt * 3) : Math.max(0, D.draft - dt * 3); D.pull = 1 + F.help(k, gap) + D.draft * 0.14; if (gap > 300) D.star = Math.min(3, D.star + dt * 0.12);
      const was = D.air, vy = D.vy, ev = D.bub ? F.carried(D, dt) : F.phys(D, dir, dt, st); if (!free) F.touch(D, dt, st);
      // far behind: a current takes it along, and where rock is in the way a bubble carries it past
      if (gap > 1240 && !free && !D.bub && !D.tw) { if (st.C.crag.hit(D.x + 30, D.y, F.R + 8)) F.carry(st, D, o.x - 1100); else D.x += (gap - 1240) * Math.min(1, dt * 6); }
      if (ev === 'out' || (!was && D.air && ev !== 'fling')) { const v = -D.vy; F.spl(st, D.x, F.surf(st, D.x), clamp(v / 380, 0.4, 1.8)); Sfx.play('dolOut', clamp(v / 420, 0.7, 1.3)); D.pa = D.a; }
      else if (ev === 'in' || ev === 'flop') {
        const v = Math.min(1.9, Math.hypot(D.vx, vy) / 420); F.spl(st, D.x, F.surf(st, D.x), v * (ev === 'flop' ? 1.7 : 1)); FX.bubbles(D.x, D.y + 20, 10);
        if (ev === 'flop') { D.dizzy = 1.1; F.word(D, 'BELLY FLOP!', '#ffffff', 22); Sfx.play('dolFlop'); Cam.kick(0, 7); rumble(k, 0.5, 0.3, 200); }
        else { Sfx.play('dolIn', clamp(v, 0.7, 1.4)); if (D.flips) { D.nflips += D.flips; D.best = Math.max(D.best, D.flips); D.star = Math.min(3, D.star + 0.5 * D.flips); D.happy = 1; F.word(D, ['', 'FLIP!', 'DOUBLE FLIP!', 'TRIPLE FLIP!!', 'QUADRUPLE!!!'][Math.min(4, D.flips)], k ? '#a8d4ff' : '#ffc890', 20 + D.flips * 4); Sfx.play('dolFlip', 1 + D.flips * 0.14); FX.ring(D.x, F.surf(st, D.x), 60 + D.flips * 26, '#ffffff', 6, 0.4); if (D.flips > 1) { hitStop(0.04); Cam.punch(0.03); } } else if (D.landOff < 0.3 && D.airT > 0.75) F.word(D, 'CLEAN!', '#ffffff', 15); }
        if (!free && Math.abs(o.x - D.x) < 120 && !o.air && o.y - F.surf(st, o.x) < 90 && v > 0.9 && o.cool <= 0) { o.sp *= 0.8; o.cool = 0.6; o.dizzy = 0.35; F.word(o, 'SPLASHED!', '#dff6ff', 15); }
      } else if (ev === 'bonk' && D.cool <= 0) { D.cool = 0.4; Sfx.play('dolBonk'); FX.dust(D.x, D.y, 0, 5, 'rgba(230,240,240,0.7)'); D.dizzy = 0.35; Cam.kick(4, 0); } else if (ev === 'hop' && D.cool <= 0) { D.cool = 0.2; Sfx.play('dolSlap'); FX.dust(D.x, D.y + 16, 0, 5); } else if (ev === 'fling') { Sfx.play('dolOut', 1.4); FX.ring(D.x, D.y, 80, '#ffffff', 7, 0.4); Cam.punch(0.03); }
      // getting nowhere for a second and a half? the same bubble helps
      D.stuck += dt; if (D.stuck > 1.6) { if (D.x - D.sx < 60 && !free && !D.bub) F.carry(st, D, D.x + 160); D.sx = D.x; D.stuck = 0; }
      if (!isFinite(D.x + D.y + D.a)) { D.x = o.x; D.y = F.SEA + 60; D.a = 0; D.sp = 300; D.vx = D.vy = 0; } D.y = clamp(D.y, 30, F.SEA + 640);
      D.top = Math.max(D.top, D.air ? D.vx : D.sp); D.beat += dt * (D.air ? 9 : 6 + D.sp * 0.022); const turn = clamp(wrapA(D.a - D.pa) / Math.max(dt, 1e-4) / 6, -1, 1); D.pa = D.a; D.bend += ((D.air ? turn : turn * 0.7) - D.bend) * Math.min(1, dt * 9);
      for (const f of ['zoomT', 'dizzy', 'zapT', 'comboT', 'happy', 'gulp', 'noStar']) D[f] = Math.max(0, (D[f] || 0) - dt); if (!free) D.star = Math.min(3, D.star + dt * 0.05);
      const tail = [D.x - Math.cos(D.a) * 52, D.y - Math.sin(D.a) * 52]; D.trT = (D.trT || 0) - dt; if (D.trT <= 0) { D.trT = 0.033; D.trail.push(tail); if (D.trail.length > 26) D.trail.shift(); if (!D.air && (D.zoomT > 0 || D.sp > 520) && Math.random() < 0.7) FX.bubbles(tail[0], tail[1], 1); }
    });
    // shoulder to shoulder: a friendly shove
    const [a, b] = P, d = Math.hypot(a.x - b.x, a.y - b.y); if (d < 44 && !a.tw && !b.tw && !a.bub && !b.bub) { const n = d > 1 ? [(a.x - b.x) / d, (a.y - b.y) / d] : [0, 1]; for (const [D, s] of [[a, 1], [b, -1]]) { D.y += s * n[1] * (44 - d) * 0.5; if (!D.air) D.a = clamp(D.a + s * Math.sign(n[1] || 1) * dt * 2.6, -1.2, 1.2); } if (!(st.shove > 0)) { st.shove = 0.6; const f = a.sp > b.sp ? b : a; f.sp *= 0.9; Sfx.play('dolSlap'); FX.ring((a.x + b.x) / 2, (a.y + b.y) / 2, 34, '#ffffff', 4, 0.22); } } st.shove = Math.max(0, (st.shove || 0) - dt);
    this.pose(st);
  },
  idle(dt) { const st = G.mst, m = G.match; if (!st.pl) return; this.sea(st, dt); if (m && (m.phase === 'end' || m.phase === 'over') && st.live) { this.race(st, dt, true); return; } st.pl.forEach((D, k) => { D.beat += dt * 5; D.y = DOLF.surf(st, D.x) + 24 + k * 78 + Math.sin(st.wt * 2 + k * 2) * 5; D.a = Math.sin(st.wt * 1.7 + k) * 0.06; }); this.pose(st); },
  step(dt) {
    const st = G.mst, m = G.match; if (!st.pl) return; st.rt += dt; this.sea(st, dt); this.race(st, dt); const lead = Math.max(st.pl[0].x, st.pl[1].x); for (const c of st.cues) if (!c.done && lead > c.x) { c.done = true; c.f(st); }
    const over = st.pl.filter(D => D.x >= st.C.len); if (over.length && m.phase === 'live') { const w = over.length > 1 ? (st.pl[0].x >= st.pl[1].x ? 0 : 1) : over[0].k, gap = Math.abs(st.pl[0].x - st.pl[1].x); this.count(st); st.won = w; hitStop(0.06); Cam.punch(0.06); for (let i = 0; i < 40; i++) confetti(st.C.len + (Math.random() - 0.5) * 300, DOLF.SEA - 100 - Math.random() * 260); matchRoundEnd(w, gap < 70 ? 'By a snout!' : gap < 260 ? 'By a dolphin or two!' : gap < 800 ? 'First through the ring!' : 'Miles ahead!'); }
  },
  count(st) { st.pl.forEach((D, k) => { st.stat.rings[k] += D.rings; st.stat.fish[k] += D.fish; st.stat.flips[k] += D.nflips; st.stat.top[k] = Math.max(st.stat.top[k], D.top); }); },
  timeUp() { const st = G.mst, d = st.pl[0].x - st.pl[1].x; this.count(st); st.won = d > 0 ? 0 : 1; return Math.abs(d) < 30 ? -1 : { winner: st.won, reason: 'Time! Further along wins.' }; },
  stats() { const s = G.mst.stat; return [{ label: 'Rings', values: s.rings }, { label: 'Flips landed', values: s.flips }, { label: 'Fish snacks', values: s.fish }, { label: 'Top speed', values: s.top.map(v => Math.round(v / 12) + ' knots') }]; },
  backdrop() { return DOLDraw.back(G.mst); },
  back() { DOLDraw.behind(G.mst); },
  draw() { DOLDraw.draw(G.mst); },
  drawTop() { DOLDraw.top(G.mst); },
  hud() { DOLDraw.hud(G.mst); },
};

(() => {
  const LV = LEVELS.find(l => l.name === 'Dolphin Race'); for (const k of ['signs', 'map']) delete LV[k];
  Object.assign(LV, Land.make(DOLF.COLS, DOLF.ROWS, m => { m.put(10, 27, '1'); m.put(8, 29, '2'); }), {
    big: true, drawn: true, noTiles: true, ownStep: true, ownHUD: true, noFalls: true, loadScene: 'sea-reef', scenes: ['sky-lagoon', 'sea-reef', 'sky-cliffs', 'sea-hole', 'sky-storm', 'sea-wreck', 'sky-night', 'sea-trench', 'sky-sunset', 'sea-hoard'], match: { bestOf: 5, roundTime: 65 }, act: { label: 'zoom' }, tagLift: 22,
    cam: { zoom: 0.84, min: 0.5, look: 230, pad: [200, 165], y: 0.5, leash: false },
    legend: { pip: '<kbd>W</kbd><kbd>S</kbd> steer and flip', bo: '<kbd>↑</kbd><kbd>↓</kbd> steer and flip', pad: 'stick ▲ ▼ steer and flip,' },
    tip: 'Dive, burst out of the water, flip, and land nose first. Rings and flips fill your zoom stars.',
  });
})();

Object.assign(Sfx.extra, {
  dolOut(p) { this.noise(0.24, { f: 700, to: 2600, vol: 0.09 * (p || 1) }); this.tone(300 * (p || 1), 0.16, 'sine', 0.05, 760); },
  dolIn(p) { this.noise(0.3, { f: 1900, to: 380, vol: 0.11 * (p || 1) }); this.tone(190, 0.12, 'sine', 0.06, 90); },
  dolFlop() { this.noise(0.12, { f: 2600, vol: 0.2 }); this.noise(0.4, { f: 900, to: 240, vol: 0.13 }); this.tone(130, 0.16, 'square', 0.05, 60); },
  dolFlip(p) { for (let i = 0; i < 3; i++) this.tone(620 * (p || 1) * (1 + i * 0.26), 0.11, 'triangle', 0.06, 0, i * 0.055); this.tone(1900, 0.09, 'sine', 0.035, 2700, 0.16); this.tone(2300, 0.1, 'sine', 0.035, 1700, 0.25); },
  dolRing(p) { this.tone(784 * (p || 1), 0.16, 'triangle', 0.07); this.tone(1175 * (p || 1), 0.24, 'sine', 0.05, 0, 0.05); },
  dolGulp(p) { this.tone(420 * (p || 1), 0.07, 'sine', 0.05, 820); },
  dolZoom() { this.tone(260, 0.3, 'sawtooth', 0.035, 1100); this.noise(0.34, { f: 600, to: 3200, vol: 0.1 }); this.tone(1700, 0.12, 'sine', 0.04, 2600, 0.05); },
  dolNo() { this.tone(220, 0.09, 'triangle', 0.045, 170); },
  dolGo() { this.noise(0.4, { f: 500, to: 2400, vol: 0.1 }); for (const d of [0, 0.09]) this.tone(1500, 0.1, 'sine', 0.04, 2400, d); },
  dolDing() { this.tone(1046, 0.6, 'sine', 0.07); this.tone(2794, 0.4, 'sine', 0.03); }, dolCrate() { this.noise(0.18, { f: 1400, to: 500, vol: 0.15 }); this.tone(170, 0.1, 'square', 0.05, 80); },
  dolBonk() { this.tone(180, 0.13, 'square', 0.055, 80); this.noise(0.1, { f: 420, vol: 0.1 }); }, dolSlap() { this.noise(0.07, { f: 1500, vol: 0.1 }); this.tone(260, 0.07, 'triangle', 0.05, 150); },
  dolDeck() { this.tone(150, 0.14, 'triangle', 0.09, 90); this.tone(440, 0.12, 'triangle', 0.045, 780, 0.05); }, dolQuack() { for (const d of [0, 0.13]) this.tone(560, 0.1, 'sawtooth', 0.045, 330, d); this.tone(240, 0.3, 'sine', 0.08, 700); },
  dolBoing(p) { this.tone(210 * (p || 1), 0.34, 'sine', 0.1, 780 * (p || 1)); this.tone(420 * (p || 1), 0.2, 'triangle', 0.035, 1300, 0.04); },
  dolSpout() { this.noise(0.75, { f: 500, to: 3000, vol: 0.14 }); this.tone(120, 0.5, 'sine', 0.06, 420); }, dolTwist() { this.noise(1.2, { f: 300, to: 2200, vol: 0.12 }); for (let i = 0; i < 5; i++) this.tone(300 + i * 130, 0.2, 'sine', 0.035, 500 + i * 160, i * 0.17); },
  dolZap() { for (let i = 0; i < 5; i++) this.tone(1500 - (i & 1) * 800, 0.045, 'square', 0.028, 400, i * 0.04); }, dolCrackle() { for (let i = 0; i < 7; i++) this.noise(0.03, { f: 3800, vol: 0.045 + i * 0.008, delay: i * 0.17 }); this.tone(90, 1.3, 'sawtooth', 0.018, 260); },
  dolThunder() { this.noise(0.12, { f: 3400, vol: 0.2 }); this.noise(1.3, { f: 320, to: 70, vol: 0.2 }); this.tone(62, 0.9, 'sine', 0.1, 34); },
  dolWhale() { this.tone(140, 1.1, 'sine', 0.09, 310); this.tone(300, 1, 'sine', 0.06, 170, 0.8); }, dolBreach() { this.noise(1.1, { f: 900, to: 140, vol: 0.24 }); this.tone(58, 0.8, 'sine', 0.12, 32); }, dolRogue() { this.noise(2.6, { f: 90, to: 620, vol: 0.18 }); this.tone(48, 2.2, 'sine', 0.09, 88); },
});
