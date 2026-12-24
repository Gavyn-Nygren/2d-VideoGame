/* Pip & Bo - 24-1 Wind-Up Train Ride (mode 'windtrain', team): one long ride through a child's room, at night, while Bo
   builds the railway in front of the moving train.

   PIP rides the train. The key on the engine is its spring: hold the action beside it to wind (a full spring is fast, an
   empty one crawls). ◀ ▶ run along the roofs, round bends and upside down through loops too, ▲ jump, ▼ duck. Dust
   bunnies hop on and make the train heavy: run into them.
   BO drives the track layer. ▲ ▼ bend the track up and down, and wherever Bo goes the railway goes, on pillars of toy
   blocks. The action lays a loop-the-loop: a train that goes round one fast winds itself up a bit. The layer keeps about a
   train's length ahead, so a faster train means a faster Bo.
     Rug Country     hills, a mirror lake, the duck                 Block City    towers, one of them falls
     Book Cliffs     up the books, a pop-up castle, the big drop    Under the Sofa  dark, and somebody is asleep
     Here Boy!       Biscuit the puppy wants to play                Quilt Mountains  and the last jump, to the moon lamp
   RAIL has the plan of the room and the rules; RAIL.plan(st) says what each of them should do now (prompts, computer).
   Paintings: rail-art.js. Drawing: rail-draw.js. Backdrops: rail-scenes.js. */
'use strict';

const RAIL = {
  W: 23900, H: 3000, COLS: 797, ROWS: 100, DS: 8, R: 100, TOP: 11, LR: 92, CAR: 70, KEY: 50,
  Z: [['rug', 0, 'Rug Country', 'All aboard!'], ['block', 3180, 'Block City'], ['book', 5640, 'The Book Cliffs'], ['drop', 8990], ['sofa', 9900, 'Under the Sofa', 'Shhh!'], ['chase', 12330, 'Here, boy!'], ['quilt', 16560, 'Quilt Mountains'], ['end', 20420]],
  GROUND: [[0, 2560], [520, 2560], [810, 2470], [1080, 2560], [1360, 2430], [1620, 2570], [2060, 2570], [2350, 2390], [2640, 2540], [2900, 2450], [3200, 2600], [16500, 2600], [17160, 2230], [17920, 1760], [18200, 1690], [18520, 1620], [18840, 1740], [19200, 1580], [19580, 1720], [19960, 1600], [20420, 1690], [20560, 1700], [21060, 2010], [21560, 2020]],
  // how high the pillars reach
  SKY: [[0, 1900], [3000, 1900], [3400, 1960], [5700, 1960], [6900, 860], [9000, 860], [9890, 900], [12300, 1900], [16500, 1900], [17900, 1160], [21600, 1160]],
  // where a good track goes: the marbles lie along it and the computer follows it. A third number is a loop
  WAY: [[860, 2540], [1110, 2545, 1], [1370, 2410], [1620, 2520], [1840, 2440], [2080, 2530], [2350, 2350], [2660, 2500, 1], [2920, 2410], [3160, 2560], [3330, 2470], [3545, 2360], [3760, 2470], [3925, 2470], [4090, 2360], [4300, 2190], [4480, 2260], [4665, 2330], [4860, 2360], [5080, 2350], [5330, 2470], [5500, 2580],
    [5640, 2480], [5790, 2370], [5980, 2180], [6200, 1990], [6430, 1790], [6660, 1580], [6890, 1330], [7060, 1330], [7330, 1290], [7560, 1240], [7800, 1300], [7990, 1330], [8160, 1200], [8330, 1110], [8500, 1200], [8680, 1380, 1], [8960, 1360], [9120, 1480], [9300, 1840], [9480, 2220], [9640, 2440], [9820, 2540],
    [9960, 2560], [10190, 2455], [10340, 2436], [10560, 2480], [10680, 2480], [10880, 2380], [11060, 2360], [11230, 2440], [11370, 2430], [11560, 2380], [11840, 2320], [12120, 2400], [12330, 2540], [12600, 2570], [12860, 2430], [13100, 2510], [13415, 2440], [13640, 2540, 1], [13920, 2570], [14330, 2480], [14560, 2280], [14860, 2230], [15160, 2330], [15350, 2440], [15560, 2550, 1], [15850, 2540], [16150, 2560], [16500, 2570],
    [17160, 2180], [17920, 1700], [18200, 1650], [18520, 1570], [18840, 1660, 1], [19200, 1520], [19580, 1650], [19960, 1550], [20420, 1670], [20700, 1740], [21000, 1960], [21200, 1950], [21360, 1830], [21500, 1700]],
  MARB: [[900, 3150, 26], [3260, 5480, 22], [5700, 6900, 14], [7050, 8900, 16], [9080, 9760, 10], [10050, 12280, 20], [12650, 16350, 30], [16700, 20300, 26], [20700, 21440, 8]],
  // the toys that want to come along: [kind, x, y of what they stand on]
  TOYS: [['duck', 1840, 2560], ['robot', 4295, 2270], ['dino', 6540, 1860], ['sock', 11060, 2420]],
  // butterflies and dust bunnies, by where the engine is
  FLY: [[1700, 1], [3700, 2], [6950, 2], [8250, 3], [13000, 2], [17400, 3], [18900, 4]], BUN: [[2250, 1], [4700, 1], [5500, 2], [7300, 2], [10250, 3], [10700, 1], [11200, 2], [17000, 4], [18300, 2], [19400, 5]],

  nodes(L, x) { if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (x < L[i][0]) { const [a, p] = L[i - 1], [b, q] = L[i], u = (x - a) / (b - a); return p + (q - p) * (0.5 - 0.5 * Math.cos(u * Math.PI)); } return L[L.length - 1][1]; },
  // the ground itself: the rug, the floorboards, the quilt, and whoever lies on them
  floor(st, x) { if (x > 21560) return 4000; let y = this.nodes(this.GROUND, x); for (const h of st.humps) if (h.h > 1 && Math.abs(x - h.x) < h.w) { const c = Math.cos((x - h.x) / h.w * 1.5708); y = Math.min(y, 2600 - h.h * c * c); } return y; },
  slope(st, x) { return Math.atan((this.floor(st, x + 6) - this.floor(st, x - 6)) / 12); },
  solids() {
    const S = [], add = (k, x0, y0, x1, y1, o) => { const s = Object.assign({ k, x0, y0, x1, y1, n: S.length }, o); S.push(s); return s; };
    add('tower', 3480, 2430, 3610, 2600); add('crane', 3860, 1500, 3990, 2260); add('tower', 4230, 2270, 4360, 2600); add('gate', 4600, 2420, 4730, 2600); add('gatetop', 4600, 1700, 4730, 2230); add('fall', 5150, 2180, 5270, 2600);
    [[5760, 2430, 5960], [5960, 2250, 6190], [6190, 2060, 6420], [6420, 1860, 6660], [6660, 1650, 6900]].forEach(([a, y, b]) => add('book', a, y, b, 2600)); add('book', 6900, 1400, 7120, 2600); add('shelf', 7120, 1400, 9000, 1440);
    add('slide', 6420, 1905, 6430, 1955, { mv: 1, ph: 0 }); add('slide', 6900, 1470, 6910, 1520, { mv: 1, ph: 1.7 }); add('sofa', 9900, 800, 12300, 2140); add('bowl', 8215, 1185, 8445, 1400);
    add('slipper', 10230, 2490, 10470, 2600); add('coil', 10640, 2140, 10712, 2360); add('box', 10960, 2420, 11160, 2600); add('cloth', 11330, 2140, 11396, 2320);
    add('drum', 12800, 2480, 12930, 2600); add('fort', 13350, 2520, 13480, 2600); add('forttop', 13350, 2110, 13480, 2350); add('books', 15250, 2500, 15450, 2600); add('hang', 15800, 1700, 15880, 2380); return S;
  },
  // light things the layer drives straight through: [kind, x, y, w, h]
  SOFT: [['wool', 2170, 2520, 60, 60], ['cards', 3080, 2580, 120, 130], ['domino', 5400, 2600, 170, 60], ['popcorn', 9990, 2600, 130, 70], ['cups', 12500, 2600, 130, 120], ['cups', 13930, 2600, 170, 150], ['cards', 16280, 2600, 130, 130], ['balloon', 9150, 1560, 44, 54], ['balloon', 9235, 1700, 44, 54], ['balloon', 9320, 1890, 44, 54], ['balloon', 9410, 2060, 44, 54], ['balloon', 9480, 2230, 44, 54], ['feather', 18700, 1640, 110, 80], ['feather', 19900, 1580, 110, 80]],

  // ---------- the start
  fresh() {
    const st = { t: 0, zone: -1, humps: [{ x: 11840, w: 300, h: 190 }], tk: { x: [], y: [], a: [], k: [] }, loops: [], cars: [{ k: 'engine', in: 1 }, { k: 'ball', in: 1 }], soft: this.SOFT.map(([k, x, y, w, h]) => { const f = k === 'feather' ? this.nodes(this.GROUND, x) + 8 : y; return { k, x, y: f, w, h: h + f - y, hit: 0 }; }), marb: [], got: 0, bonks: 0, loopN: 0, fly: [], bun: [], fi: 0, bi: 0, bits: [], pil: [], flash: 0, fin: null, dawn: 0, calls: 0, castle: 0, drag: { x: 7760, y: 1240, r: 48 }, lay: 0 };
    st.solid = this.solids(); st.fallS = st.solid.find(s => s.k === 'fall'); st.toys = this.TOYS.map(([k, x, y]) => ({ k, x, y, st: 'wait', t: 0 }));
    { let x = 60, s = 0; while (s < 700) { const a = this.slope(st, x); this.point(st, x, this.floor(st, x) - this.TOP, a, 0); x += Math.cos(a) * this.DS; s += this.DS; } } const n = st.tk.x.length - 1;
    st.truck = { x: st.tk.x[n], y: st.tk.y[n], a: st.tk.a[n], f: 0, v: 0, diz: 0, loop: null, sp: 0, cd: 0, st: 'go', t: 0, hits: 0 };
    st.tr = { s: 390, v: 0, spring: 0.35, clunk: 0 }; st.pip = { u: this.KEY, h: 0, vh: 0, face: 1, diz: 0, duck: 0, walk: 0, wind: 0 }; st.dog = { st: 'sleep', x: 11840, y: 2600, t: 0, d: 400, bite: 0, wake: 0, mouth: 0, a: 0, bites: 0 };
    // the way, smooth, with how far along it each point is
    const W = this.WAY, P = []; let L = 0; for (let i = 0; i < W.length - 1; i++) { const a = W[Math.max(0, i - 1)], b = W[i], c = W[i + 1], d = W[Math.min(W.length - 1, i + 2)], n2 = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 16); for (let j = 0; j < n2; j++) { const u = j / n2, q = k => { const m0 = (c[k] - a[k]) / Math.max(1, c[0] - a[0]) * (c[0] - b[0]), m1 = (d[k] - b[k]) / Math.max(1, d[0] - b[0]) * (c[0] - b[0]), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * b[k] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * c[k] + (u3 - u2) * m1; }; const p = [q(0), q(1)]; if (P.length) L += Math.hypot(p[0] - P[P.length - 1][0], p[1] - P[P.length - 1][1]); P.push([p[0], p[1], L]); } } st.way = P; st.wi = 0;
    st.ring = W.filter(w => w[2]).map(w => ({ x: w[0], y: w[1], done: 0 }));
    for (const [a, b, n2] of this.MARB) for (let i = 0; i < n2; i++) { const x = a + (b - a) * i / (n2 - 1), g = Math.floor(i / 5) % 5 === 4 ? null : this.wayY(st, x); if (g === null || st.ring.some(r => Math.abs(r.x - x) < 90) || st.solid.some(s => x > s.x0 - 14 && x < s.x1 + 14 && g - 20 > s.y0 - 14 && g - 20 < s.y1 + 14)) continue; st.marb.push({ x, y: g - 22, c: i % 6, got: 0 }); }
    for (const r of st.ring) for (let i = 0; i < 8; i++) { const [x, y] = this.loopAt(r.x, r.y, (i + 0.8) / 8.6); st.marb.push({ x: x + (r.x + 28 - x) * 0.2, y: y + (r.y - 92 - y) * 0.2, c: i % 6, got: 0, ring: 1 }); }
    st.marbN = st.marb.length + this.TOYS.length * 5; return st;
  },
  wayY(st, x) { const P = st.way; for (let i = 1; i < P.length; i++) if (P[i][0] >= x) return P[i][1]; return P[P.length - 1][1]; },
  loopAt(x, y, u) { const a = u * 6.2832; return [x + Math.sin(a) * this.LR + u * 56, y - (1 - Math.cos(a)) * this.LR]; },
  // ---------- the track: a point every 8 px. kind 0 track, 1 thin air (the last jump), 2 broken
  point(st, x, y, a, k = 0) {
    const T = st.tk, n = T.x.length; T.x.push(x); T.y.push(y); T.a.push(a); T.k.push(k); if (k || n % 14 || Math.abs(Math.cos(a)) < 0.3 || st.truck && st.truck.loop) return; const g = st.humps[0].h > 60 && Math.abs(x - 12050) < 105 ? 4000 : this.under(st, x, y + 4); if (st.solid.some(s => s.k === 'bowl' && g === s.y0)) return; /* (nothing stands on open water: the track bridges the bowl) */ const h = st.humps.find(h => h.h > 1 && Math.abs(x - h.x) < h.w && g > 2600 - h.h - 1 && g < 2592); /* (over the puppy: it stands on the floor behind him) */ if (g < 3000 && g - y > 34) st.pil.push({ x, y: y + 5, g: h ? 2600 : g, t: st.t, n, c: (n / 14 | 0), b: h ? 1 : 0 });
  },
  // the first thing under (x, y): ground or the top of something solid
  under(st, x, y, m = 0) { let g = this.floor(st, x); if (g < y - 30) g = 4000; for (const s of st.solid) if (!s.off && !s.mv && x > s.x0 - m && x < s.x1 + m && s.y0 >= y - 16 && s.y0 < g) g = s.y0; return g; },
  over(st, x, y) { let g = this.nodes(this.SKY, x); for (const s of st.solid) if (!s.off && x > s.x0 - 26 && x < s.x1 + 10 && s.y1 <= y && s.y1 > g) g = s.y1; return g; },
  len(st) { return (st.tk.x.length - 1) * this.DS + st.truck.f; },
  at(st, s) { const T = st.tk, n = T.x.length - 1, q = clamp(s / this.DS, 0, n), i = Math.min(n - 1, Math.floor(q)), u = q - i; let da = T.a[i + 1] - T.a[i]; da -= Math.round(da / 6.2832) * 6.2832; return [T.x[i] + (T.x[i + 1] - T.x[i]) * u, T.y[i] + (T.y[i + 1] - T.y[i]) * u, T.a[i] + da * u]; },
  kindAt(st, s) { return st.tk.k[clamp(Math.floor(s / this.DS), 0, st.tk.k.length - 1)]; },
  carS(st, i) { return st.tr.s - 32 - i * this.CAR; },
  trainLen(st) { return 64 + (st.cars.length - 1) * this.CAR; },
  roof(u) { return u < 26 ? 34 : u < 34 ? 34 + (u - 26) * 1.6 : u < 66 ? 47 : 29; },
  // a spot on the train, u px behind the engine's nose and h px over the roof
  onTrain(st, u, h = 0) { const [x, y, a] = this.at(st, st.tr.s - u), r = this.roof(u) + h; return [x + Math.sin(a) * r, y - Math.cos(a) * r, a]; },

  // ---------- Bo lays the track
  layer(st, dt) {
    const q = st.truck, P = G.players[1], I = P.input; q.t += dt; q.cd = Math.max(0, q.cd - dt); q.sp += (q.v - q.sp) * Math.min(1, dt * 8); const press = TOY.pressed(P);
    if (q.st === 'hop') { q.v = 0; return; } if (q.st !== 'go') return;
    const T = this.len(st), gap = T - st.tr.s, up = I.up || I.jump, down = I.down;
    if (q.diz > 0) {
      // a bonk with the train right behind: the train backs off first, so there is always room for a new try
      if (q.back > 0) { q.diz = Math.max(q.diz, 0.2); st.tr.v = -260; st.tr.clunk = 0.2; const n = Math.min(q.back, Math.floor((gap - 96) / this.DS)); if (n > 0) { q.back -= n; this.unlay(st, n); } if (st.tr.s < this.trainLen(st) + 20) q.back = 0; }
      q.diz -= dt; q.v = 0; return;
    }
    q.steer = (down ? 1 : 0) - (up ? 1 : 0); const far = st.fin === 'build' || st.stopS, want = st.zone === 5 ? 305 : 325; let u = far ? 290 : clamp(st.tr.v + (want - gap) * 2.2, gap > 540 ? 0 : 135, 470); if (st.t < 0.9) u = 0; q.v = u; const ds = u * dt; if (ds <= 0) return;
    if (press && !q.loop) { if (q.cd > 0) Sfx.play('wtNo'); else if (this.room(st, q)) { q.loop = { x: q.x, y: q.y, a: q.a, g: 0, s0: T }; Sfx.play('wtLoop'); } else { Sfx.play('wtNo'); FX.word('No room!', q.x, q.y - 60, '#f4ecd8', 18); q.cd = 0.4; } }
    if (q.loop) {
      const l = q.loop; l.g = Math.min(1, l.g + ds / (6.2832 * this.LR + 30)); const [x, y] = this.loopAt(l.x, l.y, l.g), a = l.a, c = Math.cos(a), s = Math.sin(a), X = x - l.x, Y = y - l.y; q.x = l.x + X * c - Y * s; q.y = l.y + X * s + Y * c; q.a = a - l.g * 6.2832;
      if (l.g >= 1) { q.a = a; st.loops.push({ s0: l.s0, s1: T, sm: (l.s0 + T) / 2, x: l.x + 28, y: l.y - 92, done: 0 }); q.loop = null; q.cd = 0.9; st.ring.forEach(r => { if (Math.abs(r.x - l.x) < 190) r.done = 1; }); }
    } else {
      // where the nose points: up, down, or slowly back to level; it lifts by itself over the ground and under a ceiling
      let tgt = up && !down ? -1.36 : down && !up ? 1.26 : 0, R = up || down ? this.R : 200; const to = st.plan && st.plan[1].to;
      // (three bonks at the same spot: from now on it finds the way there by itself, whenever nobody steers)
      if (!up && !down && to && q.x < (q.aid || 0)) { tgt = clamp(Math.atan2(to[1] - q.y, Math.max(20, to[0] - q.x)), -1.36, 1.26); R = this.R; } const H = this.TOP, g = this.under(st, q.x, q.y, 20) - H, hg = g - q.y, on = this.floor(st, q.x) - H, sl = Math.abs(on - g) < 2 ? this.slope(st, q.x) : 0, c = this.over(st, q.x, q.y) + 50, hc = q.y - c;
      if (hg < 3 && q.a >= sl - 0.06 && !up) { tgt = sl; R = 46; } else if (q.a > sl && hg < this.R * (1 - Math.cos(q.a - sl)) + 6) { tgt = Math.min(tgt, sl); R = this.R * 0.92; }
      if (hg > -2) for (const d of [30, 60, 90]) { const X = q.x + d * Math.cos(q.a); if (X > q.x + 4 && q.y + Math.sin(q.a) * d > this.floor(st, X) - H + 1 && Math.abs(on - g) < 400) { const s2 = this.slope(st, X); if (tgt > s2 - 0.12) { tgt = Math.min(tgt, s2 - 0.12); R = 80; } } }
      if (q.a < 0 && hc < this.R * (1 - Math.cos(q.a)) + 6) { tgt = Math.max(tgt, 0); R = this.R * 0.9; }
      q.a += clamp(tgt - q.a, -ds / R, ds / R); q.x += Math.cos(q.a) * ds; q.y += Math.sin(q.a) * ds;
      const g2 = this.floor(st, q.x) - H; if (q.y > g2 && g2 > q.y - 70) { q.y = g2; } if (q.y < c && hc > -30) { q.y = Math.max(q.y, c); q.a = Math.max(q.a, -0.02); }
      if (this.walls(st, q)) return;
      // (whatever wedges the layer, it must not stand there laying track on one spot)
      q.jam = Math.hypot(q.x - (q.ox || 0), q.y - (q.oy || 0)) < ds * 0.3 ? (q.jam || 0) + dt : 0; q.ox = q.x; q.oy = q.y; if (q.jam > 0.3) { q.jam = 0; this.bonk(st, q.hit); return; }
    }
    q.f += ds; while (q.f >= this.DS) { q.f -= this.DS; this.point(st, q.x - Math.cos(q.a) * q.f, q.y - Math.sin(q.a) * q.f, q.a); st.lay += this.DS; if (st.lay >= 32) { st.lay = 0; Sfx.play('wtClack', 0.92 + (st.tk.x.length / 4 % 3) * 0.07); } }
  },
  room(st, q) { const y0 = q.y - 2 * this.LR - 46; if (q.x > 20330 || Math.abs(q.a) > 0.75 || y0 < this.nodes(this.SKY, q.x)) return false; return !st.solid.some(s => !s.off && s.x0 < q.x + 160 && s.x1 > q.x - 110 && s.y0 < q.y - 14 && s.y1 > y0) && this.floor(st, q.x - 90) > q.y - 120 && this.floor(st, q.x + 130) > q.y - 60 && !(st.castle > 0.5 && Math.hypot(st.drag.x - q.x, st.drag.y - q.y + 90) < 190); },
  // the layer runs into something solid: along it if it can, bonk if it is head on
  walls(st, q) {
    for (const s of st.solid) {
      if (s.off) continue; const L = q.x - (s.x0 - 24), T = q.y - (s.y0 - 11), B = s.y1 + 46 - q.y, E = s.x1 + 8 - q.x; if (L <= 0 || T <= 0 || B <= 0 || E <= 0) continue; const m = Math.min(L, T, B, E);
      if (m === L) { q.slide = st.t - (q.slideT || 0) < 0.1 ? (q.slide || 0) + st.t - q.slideT : 0; q.slideT = st.t;
        // (whoever has bonked into it five times is led along it, up or down, whatever they press)
        if (q.tries >= 5 && s === q.hit && Math.abs(q.x - q.tryX) < 500 && q.y < this.floor(st, q.x) - 20) { const up = this.wayY(st, s.x0) < q.y; q.x = s.x0 - 24; q.a += clamp((up ? -1.52 : 1.52) - q.a, -0.09, 0.09); q.led = st.t; continue; }
        // up along its side as long as whoever steers wants that, down until they steer up. Down into the corner on the ground is a bonk too
        if (Math.abs(q.a) > 0.86 && !(q.a > 0 && q.y > this.floor(st, q.x) - this.TOP - 12) && (q.slide < 0.4 || (q.a < 0 ? q.steer < 0 : q.steer >= 0))) { q.x = s.x0 - 24; q.a += clamp(Math.sign(q.a) * 1.52 - q.a, -0.05, 0.05); } else return this.bonk(st, s); } else if (m === T) { q.y = s.y0 - 11; q.a = Math.min(q.a, 0.02); } else if (m === B) { q.y = s.y1 + 46; q.a = Math.max(q.a, -0.02); } else q.x = s.x1 + 8;
    }
    if (st.castle > 0.5) { const d = st.drag, e = Math.hypot(q.x - d.x, q.y - 16 - d.y); if (e < d.r + 22 && q.x < d.x + 10) { d.snap = 0.5; return this.bonk(st, d); } }
    return false;
  },
  // (the same thing again: more track breaks off each time, until there is room to get over or under it)
  bonk(st, s) {
    const q = st.truck, gap = this.len(st) - st.tr.s, x = q.x, y = q.y, T = st.tk.a; q.diz = 0.6; q.hits++; q.t = 0; st.bonks++;
    q.same = s === q.hit && st.t - q.hitT < 6 ? q.same + 1 : 0; q.hit = s; q.hitT = st.t;
    // how often about here: after three times the layer finds the way by itself when nobody steers, after five it is led past
    if (!(st.t - q.tryT < 40) || Math.abs(x - q.tryX) > 500) { q.tryX = x; q.tries = 0; } q.tryT = st.t; if (++q.tries >= 3 && s) q.aid = (s.x1 || x) + 80;
    // a steep end goes away as a whole, or it would only lead into the same wall again
    let steep = 0; for (let i = T.length - 1; i > 0 && Math.cos(T[i]) < 0.7 && steep < 1500; i--) steep += this.DS;
    const all = Math.max(Math.min(448, 128 + 96 * q.same), steep ? steep + 72 : 0), n = Math.floor(clamp(gap - 96, 0, all) / this.DS); q.back = all / this.DS - n; if (gap < 150) { st.tr.v = -150; st.tr.clunk = 0.4; } this.unlay(st, n);
    Sfx.play('wtBonk'); FX.hit(x + 16, y - 16, { word: s === st.drag ? 'SNAP!' : 'CLONK!' }); fxShake(0.16); rumble(1, 0.4, 0.3, 140); return true;
  },
  // the last n points of track break off and the layer stands at the new end
  unlay(st, n) {
    const q = st.truck, T = st.tk; for (let i = 0; i < n; i++) { if (i % 3 === 0) this.bit(st, 'plank', T.x[T.x.length - 1], T.y[T.x.length - 1] - 6, -90 + Math.random() * 120, -330 - Math.random() * 200); T.x.pop(); T.y.pop(); T.a.pop(); T.k.pop(); }
    const e = T.x.length - 1; q.x = T.x[e]; q.y = T.y[e]; q.a = T.a[e]; q.f = 0; st.pil = st.pil.filter(p => p.n <= e); st.loops = st.loops.filter(l => l.s1 <= e * this.DS);
  },
  bit(st, k, x, y, vx, vy, o) { if (st.bits.length < 70) st.bits.push(Object.assign({ k, x, y, vx, vy, a: Math.random() * 6, va: (Math.random() - 0.5) * 14, t: 0, c: Math.random() * 8 | 0 }, o)); },

  // ---------- the train rolls
  train(st, dt) {
    const r = st.tr, n = st.cars.length, d = st.dog; r.clunk = Math.max(0, r.clunk - dt); r.spring = Math.max(0, r.spring - dt / (st.fin ? 40 : 15)); const heavy = st.bun.filter(b => b.st === 'on').length; let goal = (92 + 218 * Math.pow(r.spring, 0.6)) * Math.pow(0.86, heavy); if (d.bite) goal = Math.min(goal, 46); if (st.t < 0.7) goal = 0;
    let sl = 0; for (const i of [0, (n - 1) / 2, n - 1]) sl += Math.sin(this.at(st, this.carS(st, i))[2]) / 3; const T = this.len(st);
    if (st.fin === 'go' || st.fin === 'fly') { r.v += clamp((st.fin === 'fly' ? 420 : 640) - r.v, -420 * dt, 460 * dt); r.s += r.v * dt; }
    else if (st.fin === 'home') { const left = st.homeS - r.s; r.v = Math.max(left > 2 ? 26 : 0, Math.min(r.v, Math.sqrt(Math.max(0, 2 * 150 * left)))); r.s = Math.min(st.homeS, r.s + r.v * dt); }
    else {
      r.v += ((goal - r.v) * 1.7 + 300 * sl) * dt; if (r.v < 28 && r.clunk <= 0) r.v = Math.min(28, r.v + 300 * dt); r.v = Math.min(r.v, 460); if (st.stopS) r.v = Math.min(r.v, Math.sqrt(Math.max(0, 2 * 240 * (st.stopS - r.s)))); r.s = Math.max(this.trainLen(st) + 10, r.s + r.v * dt);
      if (r.s > T - 84) { r.s = T - 84; if (r.v > 60 && !st.stopS) { r.v = Math.min(r.v, Math.max(40, st.truck.v)); } }
    }
    // round a loop: a fast one winds the key by itself
    for (const l of st.loops) if (!l.done && r.s > l.sm) { l.done = 1; if (r.v > 118) { st.loopN++; r.spring = Math.min(1, r.spring + 0.3); FX.word('LOOP-DE-LOOP!', l.x, l.y - 130, '#f2cf6a', 26); FX.ring(l.x, l.y, 60, '#f2cf6a', 5, 0.4); Sfx.play('wtWhee'); } else FX.word('Phew...', l.x, l.y - 120, '#f4ecd8', 18); }
    r.puff = (r.puff || 0) + Math.abs(r.v) * dt; if (r.puff > 74) { r.puff = 0; Sfx.play('wtChug', 0.9 + r.v / 900); const [x, y] = this.onTrain(st, 10, 16); if (st.zone !== 4 || !d.bite) FX.smoke(x, y, 1, 'rgba(255,255,255,0.55)', 7); }
    for (const c of st.cars) { c.in = Math.min(1, c.in + dt / 0.75); c.hop = Math.max(0, (c.hop || 0) - dt * 3); c.jig = (c.jig || 0) * Math.exp(-dt * 6); }
    // whoever stands by the line comes along when the last wagon goes past
    const tail = st.tr.s - this.trainLen(st), [tx, ty] = this.at(st, tail); for (const y of st.toys) { y.t += dt; if (y.st === 'wait' && tx > y.x - 30) { const near = Math.hypot(tx - y.x, ty - y.y) < 190; y.st = near ? 'on' : 'late'; y.t = 0; if (near) this.join(st, y, 1); else FX.word('Wait for me!', y.x, y.y - 110, '#f4ecd8', 20); } else if (y.st === 'late' && y.t > 2.6) { y.st = 'on'; this.join(st, y, 0); } }
  },
  join(st, y, near) {
    const i = st.cars.length, [x0, y0] = near ? [y.x, y.y] : [this.at(st, this.carS(st, i))[0] - 200, this.at(st, this.carS(st, i))[1] - 460]; st.cars.push({ k: y.k, in: 0, x0, y0 }); Sfx.play('wtJoin'); if (near) { st.got += 5; for (let j = 0; j < 5; j++) FX.sparks(y.x, y.y - 40, 4, ['#d9705a', '#f2cf6a', '#8fb98a', '#7fa9c4'][j % 4]); }
    FX.word({ duck: 'QUACK!', robot: 'BEEP BEEP!', dino: 'RAWR!', sock: 'Finally!' }[y.k], y.x, y.y - 120, '#f2cf6a', 24);
  },

  // ---------- Pip on the roofs
  rider(st, dt) {
    const p = st.pip, r = st.tr, P = G.players[0], I = P.input, L = this.trainLen(st) - 10, press = TOY.pressed(P), up = I.up || I.jump; p.wind = 0; p.kick = Math.max(0, (p.kick || 0) - dt);
    if (st.fin === 'both') { const d = this.KEY - p.u; p.u += clamp(d, -200 * dt, 200 * dt); p.h = 0; p.face = 1; if (press) this.crank(st, 0); return; }
    if (p.diz > 0) { p.diz -= dt; p.u = Math.min(L, p.u + 150 * dt); p.h = Math.max(0, p.h + p.vh * dt); p.vh -= 1500 * dt; return; }
    const m = (I.left ? 1 : 0) - (I.right ? 1 : 0), key = Math.abs(p.u - this.KEY) < 30 && p.h < 4; p.duck = I.down && p.h <= 0 ? 1 : 0;
    if (key && I.act && !m && !p.duck && st.fin !== 'home') { p.wind = 1; p.u += clamp(this.KEY - p.u, -90 * dt, 90 * dt); p.face = 1; const s0 = r.spring; r.spring = Math.min(1, r.spring + 0.52 * dt); p.ck = (p.ck || 0) + dt; if (p.ck > 0.13) { p.ck = 0; Sfx.play(r.spring < 1 ? 'wtCrank' : 'wtFull', 0.8 + r.spring * 0.6); } if (s0 < 1 && r.spring >= 1) { FX.word('Full!', ...this.onTrain(st, this.KEY, 70).slice(0, 2), '#f2cf6a', 22); Sfx.play('wtRing'); } }
    else { p.u = clamp(p.u + m * (p.duck ? 90 : 215) * dt, 6, L); if (m) { p.face = -m; p.walk = 0.1; } }
    p.walk = Math.max(0, p.walk - dt); if (up && !p.was && p.h <= 0) { p.vh = 500; p.h = 1; Sfx.play('wtHop'); } p.was = up; if (p.h > 0) { p.vh -= (up && p.vh > 0 ? 1050 : 1700) * dt; p.h += p.vh * dt; if (p.h <= 0) { p.h = 0; p.vh = 0; const c = st.cars[clamp(Math.round((p.u - 32) / this.CAR), 0, st.cars.length - 1)]; c.hop = 1; } }
    if (press && !key) { p.kick = 0.22; Sfx.play('wtKick'); }
    const [x, y, a] = this.onTrain(st, p.u, p.h), hx = x + Math.sin(a) * (p.duck ? 14 : 28), hy = y - Math.cos(a) * (p.duck ? 14 : 28); p.x = x; p.y = y; p.a = a; p.hx = hx; p.hy = hy;
    // low things
    if (!st.fin) for (const s of st.solid) if (!s.off && s.y1 < hy + 30 && hx > s.x0 && hx < s.x1 && hy > s.y0 && hy < s.y1 && s.k !== 'sofa') { p.diz = 0.7; p.vh = 260; p.h = Math.max(p.h, 1); st.pipBonk = (st.pipBonk || 0) + 1; Sfx.play('wtBonk', 1.3); FX.hit(hx, hy, { word: 'Bonk!' }); rumble(0, 0.3, 0.2, 120); break; }
  },
  // both on the key, in turns
  crank(st, id) { if (st.last === id) { Sfx.play('wtNo'); return; } st.last = id; st.big = Math.min(1, st.big + 0.085); st.keyA = (st.keyA || 0) + 0.8; Sfx.play('wtCrank', 0.8 + st.big); G.players[id].say = null; const [x, y] = this.onTrain(st, this.KEY, 40); FX.sparks(x, y, 3, id ? '#8db4d0' : '#e8a072'); rumble(id, 0.2, 0.1, 50); },

  // ---------- bunnies, butterflies, marbles, light things
  company(st, dt) {
    const ex = this.at(st, st.tr.s)[0], p = st.pip, q = st.truck, n = st.cars.length;
    while (st.bi < this.BUN.length && ex > this.BUN[st.bi][0]) { const c = Math.min(n - 1, this.BUN[st.bi++][1]); if (st.bun.length < 3) { st.bun.push({ u: 32 + c * this.CAR + (Math.random() - 0.5) * 24, st: 'in', t: 0, sd: Math.random() * 9 }); Sfx.play('wtBunny'); } }
    for (const b of st.bun) { b.t += dt; if (b.st === 'in' && b.t > 0.55) { b.st = 'on'; b.t = 0; } if (b.st === 'on' && p.diz <= 0 && Math.abs(b.u - p.u) < 26 && p.h < 34) { b.st = 'out'; b.t = 0; b.d = -p.face; st.got += 0; p.kick = 0.2; const [x, y] = this.onTrain(st, b.u, 14); Object.assign(b, { x, y, vx: 160 + p.face * 160, vy: -520 }); FX.word('Boop!', x, y - 40, '#f4ecd8', 20); FX.dust(x, y, 0, 6, 'rgba(200,190,215,0.8)'); Sfx.play('wtBoop'); } if (b.st === 'out') { b.vy += 1300 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } } st.bun = st.bun.filter(b => b.st !== 'out' || b.t < 1.5);
    while (st.fi < this.FLY.length && ex > this.FLY[st.fi][0]) { const c = Math.min(n - 1, this.FLY[st.fi++][1]); st.fly.push({ u: 32 + c * this.CAR, h: 200, t: 0, got: 0, c: st.fi }); }
    for (const f of st.fly) { f.t += dt; f.h += ((f.t > 8 ? 420 : 66 + Math.sin(f.t * 2.6) * 9) - f.h) * dt * 2.2; f.w = f.u + Math.sin(f.t * 1.1 + f.c) * 34; if (!f.got && Math.abs(f.w - p.u) < 28 && Math.abs(f.h - p.h - 18) < 32) { f.got = 1; st.got += 3; const [x, y] = this.onTrain(st, f.w, f.h); FX.sparks(x, y, 14, '#ffd0f0'); FX.word('+3', x, y - 24, '#f2cf6a', 20); Sfx.play('wtMarble', 1.5); st.flyN = (st.flyN || 0) + 1; } } st.fly = st.fly.filter(f => !f.got && f.t < 10);
    const [x1, y1] = this.at(st, st.tr.s); for (const m of st.marb) if (m.got) m.got += dt; else if (Math.abs(m.x - q.x) < 60 && Math.hypot(m.x - q.x, m.y - q.y + 18) < 40 || Math.abs(m.x - x1) < 60 && Math.hypot(m.x - x1, m.y - y1 + 18) < 40 || Math.abs(m.x - p.x) < 40 && Math.hypot(m.x - p.x, m.y - p.y + 16) < 30) { m.got = 0.001; st.got++; st.mc = st.mt > st.t - 0.7 ? (st.mc || 0) + 1 : 0; st.mt = st.t; Sfx.play('wtMarble', Math.pow(2, [0, 2, 4, 7, 9, 12][Math.min(5, st.mc % 6)] / 12)); FX.glint(m.x, m.y, '#f4ecd8', 12); }
    for (const s of st.soft) { if (s.hit) { s.hit += dt; continue; } if (q.x + 24 > s.x - s.w / 2 && q.x < s.x + s.w / 2 && q.y > s.y - s.h - 6 && q.y - 34 < s.y) this.smash(st, s); }
    for (let i = st.bits.length - 1; i >= 0; i--) { const b = st.bits[i]; b.t += dt; b.vy += (b.k === 'feather' ? 90 : 1100) * dt; if (b.k === 'feather') { b.vx *= Math.exp(-dt * 1.6); b.vy = Math.min(b.vy, 60); } b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; const f = this.floor(st, b.x); if (b.y > f - 5 && b.vy > 0 && f < 3000) { b.y = f - 5; b.vy *= -0.4; b.vx *= 0.6; b.va *= 0.5; } if (b.t > (b.k === 'feather' ? 5 : 2.6)) st.bits.splice(i, 1); }
  },
  smash(st, s) {
    s.hit = 0.001; const n = { cards: 14, cups: 10, domino: 9, popcorn: 18, wool: 2, balloon: 3, feather: 16 }[s.k]; for (let i = 0; i < n; i++) this.bit(st, s.k, s.x + (Math.random() - 0.5) * s.w, s.y - Math.random() * s.h, st.truck.v * 0.8 + (Math.random() - 0.4) * 260, -120 - Math.random() * 420); Sfx.play({ balloon: 'wtPop', feather: 'wtPoof', popcorn: 'wtPop' }[s.k] || 'wtCrash');
    if (s.k === 'balloon') { FX.ring(s.x, s.y - 26, 26, '#f4ecd8', 3, 0.2); FX.word('POP!', s.x + 20, s.y - 50, '#f4ecd8', 20); } else if (s.k !== 'wool') { FX.word({ cards: 'WHOOSH!', cups: 'CLATTER!', domino: 'CLACK CLACK!', popcorn: 'CRUNCH!', feather: 'POOF!' }[s.k], s.x, s.y - s.h - 24, '#f2cf6a', 24); Cam.kick(6, 3); }
  },

  // ---------- the room wakes up as they come
  places(st, dt) {
    const q = st.truck, ex = this.at(st, st.tr.s)[0], S = st.solid; for (const s of S) if (s.mv) { const o = clamp(0.5 + 0.9 * Math.sin(st.t * 1.9 + s.ph), 0, 1); s.x0 = s.x1 - 12 - 120 * o; s.o = o; }
    const f = st.fallS; if (!f.st && q.x > 4700) { f.st = 'lean'; f.t = 0; Sfx.play('wtCreak'); FX.word('TIMBER!', 5210, 2130, '#e08a6a', 30); } if (f.st) f.t += dt; if (f.st === 'lean' && f.t > 0.8) { f.st = 'drop'; f.t = 0; f.off = 1; } if (f.st === 'drop' && f.t > 0.62) { f.st = 'down'; f.t = 0; f.off = 0; f.x0 = 4860; f.x1 = 5270; f.y0 = 2490; Sfx.play('wtCrash', 0.6); fxShake(0.3); for (let i = 0; i < 9; i++) FX.dust(4880 + i * 46, 2590, i & 1 ? 1 : -1, 3, 'rgba(240,220,190,0.8)'); if (q.x > 4850 && q.x < 5290 && q.y > 2480) this.bonk(st, f); }
    if (q.x > 6990 && !st.castleOn) { st.castleOn = 1; Sfx.play('wtPage'); FX.word('POP-UP!', 7600, 1130, '#f2cf6a', 34); } if (st.castleOn) st.castle = Math.min(1, st.castle + dt * 1.5); const d = st.drag; d.y = 1236 + Math.sin(st.t * 1.75) * 92; d.snap = Math.max(0, (d.snap || 0) - dt);
    // which part of the room (by the engine)
    let z = 0; this.Z.forEach((a, i) => { if (ex > a[1]) z = i; }); if (z !== st.zone && !st.fin || st.zone < 0) { st.zoneB = st.zone; st.zoneT = st.t; st.zone = z; const a = this.Z[z]; if (a[2]) HUD.chapter(a[2], a[3]); if (z === 3) { FX.word('WHEEEEE!', ex + 160, 1500, '#f2cf6a', 36); Sfx.play('wtWhee'); } }
    this.puppy(st, dt, ex); this.ending(st, dt, ex);
  },

  // ---------- Biscuit the puppy
  puppy(st, dt, ex) {
    const d = st.dog, L = this.trainLen(st), tail = st.tr.s - L, [tx, ty] = this.at(st, tail), h = st.humps[0], q = st.truck, p = st.pip; d.t += dt; d.mouth = Math.max(0, d.mouth - dt * 2.4); d.cd = Math.max(0, (d.cd || 0) - dt); d.wag = d.st === 'sleep' ? 0 : 1; if (d.st === 'gone') return;
    if (d.st === 'sleep') { h.h = 190 + Math.sin(st.t * 1.5) * 7; if (ex > 11150) { d.wake = clamp(d.wake + (st.pip.wind ? 0.3 : -0.07) * dt, 0, 1); if (st.pip.wind && d.t > 1.1) { d.t = 0; FX.word('Shhh!', st.pip.x, st.pip.y - 70, '#c8d8ff', 20); } } if (tx > 12190 || (d.wake >= 1 && tx > 12120)) { d.st = 'wake'; d.t = 0; Sfx.play('wtSneeze'); FX.word('A... A... ACHOO!', 11840, 2330, '#e8e0ff', 28); } return; }
    if (d.st === 'wake') { h.h = Math.max(0, h.h - 300 * dt * (d.t > 0.7 ? 1 : 0)); if (d.t > 1.0 && !d.up) { d.up = 1; const T = st.tk; for (let i = 0; i < T.x.length; i++) if (T.x[i] > 11500 && T.x[i] < 12230 && i * this.DS < tail - 20) { T.k[i] = 2; if (i % 4 === 0) this.bit(st, 'plank', T.x[i], T.y[i], (Math.random() - 0.5) * 300, -300 - Math.random() * 300); } st.pil = st.pil.filter(o => o.x < 11500 || o.x > 12230); this.woof(st, 11990, 2300); d.x = 11960; } if (d.t > 1.5) { d.st = 'chase'; d.t = 0; d.d = Math.max(200, tx - d.x); } return; }
    // he runs behind the last wagon; the slower the train, the closer he gets
    if (d.st === 'chase') {
      const vx = st.tr.v, near = ex > 13050 && !d.bites ? 330 : 236 + (d.d > 420 ? (d.d - 420) * 1.2 : 0); d.d = clamp(d.d + (vx - near) * dt, 0, 900); if (st.fin) d.d = 900; d.y += (Math.min(2600, this.floor(st, tx - d.d - 160)) - d.y) * dt * 6; d.v = near; d.x = tx - d.d; if (d.t > 3.1 && !d.bite) { d.t = 0; if (d.d < 700) this.woof(st, d.x - 40, d.y - 330); }
      if (d.d <= 4 && !d.cd && !d.bite) { d.bite = 1; d.bites++; Sfx.play('wtChomp'); FX.word('CHOMP!', tx, ty - 90, '#f4ecd8', 30); Cam.kick(-10, 0); d.mouth = 1; }
      if (d.bite) { d.d = 0; d.mouth = 1; if (p.diz <= 0 && p.u > L - 46 && (p.kick > 0 || p.u > L - 14)) { d.bite = 0; d.cd = 4; d.d = 60; d.push = 1; Sfx.play('wtBoop', 0.6); Sfx.play('wtYip'); FX.word('BOOP!', tx, ty - 80, '#f2cf6a', 30); FX.ring(tx, ty - 40, 40, '#f4ecd8', 4, 0.25); } }
      if (d.push) { d.d += 340 * dt; if (d.d > 380) d.push = 0; }
      if (!d.leapt && q.x > 14440) { d.leapt = 1; d.back = 1; } /* (too late to leap ahead of the layer: he stays behind) */ if (q.x > 14080 && !d.leapt && !d.bite) { d.leapt = 1; d.st = 'crouch'; d.t = 0; Sfx.play('wtWiggle'); FX.word('Wiggle wiggle...', d.x - 60, d.y - 360, '#f4ecd8', 20); }
      if (ex > 15480 && d.back && !d.ball) { d.ball = 1; d.t = 0; } if (d.ball && !d.bite) { d.d = Math.max(10, d.d - 200 * dt); d.push = 0; }
      if (d.ball && Math.abs(p.u - 32 - this.CAR) < 36 && p.kick > 0) { const [x, y] = this.onTrain(st, 32 + this.CAR, 10); d.st = 'fetch'; d.t = 0; d.bite = 0; d.x = tx; st.ballOut = { x, y, vx: -260, vy: -900, t: 0 }; st.cars[1].empty = 1; Sfx.play('wtKickBall'); FX.word('FETCH!', x, y - 110, '#c8d88a', 40); FX.hit(x, y - 10, {}); fxShake(0.14); }
      return;
    }
    if (d.st === 'crouch') { d.x += st.tr.v * 0.7 * dt; if (d.t > 0.55) { d.st = 'leap'; d.t = 0; d.lx0 = d.x; d.ly0 = d.y; d.lx1 = Math.max(14800, q.x + 460); Sfx.play('wtWhee', 0.7); } return; }
    if (d.st === 'leap') { const u = Math.min(1, d.t / 1.15); d.x = d.lx0 + (d.lx1 - d.lx0) * u; d.y = d.ly0 + (2600 - d.ly0) * u - Math.sin(u * Math.PI) * 720; d.a = (u - 0.5) * 0.9; if (u >= 1) { d.st = 'bow'; d.t = 0; d.a = 0; d.y = 2600; d.x = d.lx1; st.humps.push({ x: d.x - 20, w: 350, h: 0, up: 1 }); fxShake(0.35); Sfx.play('wtThud'); for (let i = 0; i < 8; i++) FX.dust(d.x - 200 + i * 52, 2596, i & 1 ? 1 : -1, 3); this.woof(st, d.x - 150, 2380); } return; }
    if (d.st === 'bow') { const o = st.humps[1]; o.h = Math.min(225, o.h + 700 * dt); if (d.t > 1.7 && d.t < 1.72) this.woof(st, d.x - 190, 2400); if (q.x > d.x - 560 && q.x < d.x - 300 && q.y > 2470 && !d.told) { d.told = 1; } if (tx > d.x + 330) { d.st = 'chase'; d.back = 1; d.t = 0; d.d = 330; st.humps.pop(); d.cd = 0; } return; }
    if (d.st === 'fetch') { const b = st.ballOut; if (b) { b.t += dt; b.vy += 1300 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.y > 2582 && b.vy > 0) { b.y = 2582; b.vy *= -0.62; b.vx *= 0.93; Sfx.play('wtBounce', 1 - b.t * 0.05); } } d.face = d.t > 0.7 ? -1 : 1; d.v = d.t > 0.7 ? 330 : 40; if (d.t < 0.7) d.x += 60 * dt; else d.x += (b.x + 170 - d.x > 0 ? 1 : -1) * Math.min(Math.abs(b.x + 170 - d.x), 380 * dt); d.y += (2600 - d.y) * dt * 5; if (d.t > 5) { d.st = 'gone'; st.ballOut = null; } }
  },
  woof(st, x, y) { const d = st.dog; d.mouth = 1; Sfx.play('wtWoof'); if (!(G.clock - st.woofT < 1.1)) { st.woofT = G.clock; FX.word('WOOF!', x, y, '#f4ecd8', 40); } fxShake(0.14); FX.ring(x + 40, y + 60, 90, 'rgba(255,255,255,0.6)', 4, 0.35); },

  // ---------- the last jump
  ending(st, dt, ex) {
    const q = st.truck, r = st.tr; if (!st.fin) { if (!st.stopS && q.x > 20470 && !q.loop) { st.stopS = this.len(st) - 8; } if (st.stopS && q.st === 'go' && q.x > 20500) { st.fin = 'build'; } }
    if (st.fin) st.ft = (st.ft || 0) + dt; const go = k => { st.fin = k; st.ft = 0; };
    if (st.fin === 'build' && q.st === 'go' && q.x > 21470) { q.st = 'hop'; q.t = 0; q.v = 0; q.loop = null; q.fall = 0; Sfx.play('wtNo'); FX.word('Out of track!', q.x, q.y - 80, '#f2cf6a', 28); }
    if (q.st === 'hop') { if (q.t > 0.9 && !q.leap) { q.leap = 1; Sfx.play('wtHop'); } if (q.t > 1.0) q.fall += dt; if (q.t > 2.3 && st.fin === 'build' && r.v < 4) { q.st = 'aboard'; st.big = 0; st.last = -1; go('both'); HUD.chapter('The Last Jump', 'Wind it up together, one after the other'); } }
    if (st.fin === 'both') { st.big = Math.max(0, st.big - 0.05 * dt); if (TOY.pressed(G.players[1])) this.crank(st, 1); st.turn = (st.turn || 0) + dt; if (st.turn > 0.3) for (const k of [0, 1]) if (G.players[k].input.act && st.last !== k && st.turn > 0.3) this.crank(st, k); /* (whoever just holds the key turns it too, only slower) */ if (st.big >= 0.99) { go('go'); r.spring = 1; Sfx.play('wtWhistle'); HUD.title = null; FX.word('GO!', ...this.onTrain(st, 30, 120).slice(0, 2), '#f2cf6a', 54); fxShake(0.2); this.arc(st); } }
    if (st.fin === 'go' && r.s > st.tipS) { go('fly'); Sfx.play('wtFly'); FX.word('WAHOOOOO!', q.x + 120, q.y - 160, '#f2cf6a', 44); }
    if (st.fin === 'fly' && r.s > st.landS + 30) { go('home'); r.v = Math.min(r.v, 430); Sfx.play('wtThud'); fxShake(0.2); FX.dust(22760, 1496, 0, 8); }
    if (st.fin === 'home') { st.dawn = Math.min(1, st.dawn + dt * 0.4); if (r.v < 2 && !st.homeT) { st.homeT = 0.001; Sfx.play('wtRing'); Sfx.play('wtWhistle'); confetti(23200, 1300); confetti(23400, 1260); } if (st.homeT) { st.homeT += dt; if (st.homeT > 1.6 && !st.wow) { st.wow = 1; Sfx.play('wtWow'); } if (st.homeT > 4.2 && !st.draw) { st.draw = 0.001; Sfx.play('wtCrayon'); } if (st.draw) st.draw += dt; if (st.draw > 3.6 && !st.won) { st.won = 1; levelClear(); } } }
  },
  // through the air from the end of the track to the moon lamp's shelf
  arc(st) {
    const T = st.tk, n = T.x.length - 1, x0 = T.x[n], y0 = T.y[n], a0 = clamp(T.a[n], -0.95, -0.35), P = [[x0, y0], [x0 + Math.cos(a0) * 620, y0 + Math.sin(a0) * 620], [22420, 1120], [22760, 1489]], B = u => { const v = 1 - u; return [0, 1].map(k => v * v * v * P[0][k] + 3 * v * v * u * P[1][k] + 3 * v * u * u * P[2][k] + u * u * u * P[3][k]); };
    st.tipS = n * this.DS; let last = P[0], acc = 0; for (let i = 1; i <= 900; i++) { const p = B(i / 900), d = Math.hypot(p[0] - last[0], p[1] - last[1]); acc += d; if (acc >= this.DS) { acc -= this.DS; this.point(st, p[0], p[1], Math.atan2(p[1] - last[1], p[0] - last[0]), 1); } last = p; } st.landS = (T.x.length - 1) * this.DS; for (let x = 22768; x < 23560; x += this.DS) this.point(st, x, 1489, 0, 1); st.homeS = st.landS + 640; st.truck.f = 0;
  },

  // ---------- the picture
  camera(st, dt) {
    const q = st.truck, [ex, ey] = this.at(st, st.tr.s), L = this.trainLen(st), [tx, ty] = this.at(st, st.tr.s - L), d = st.dog, f = st.fin; let x0 = Math.min(ex - 300, tx + 60), x1 = q.x + 170, y0 = Math.min(ey, q.y) - 190, y1 = Math.max(ey, q.y) + 130, w = 950, bias = 0.54;
    if (q.loop) { y0 = Math.min(y0, q.loop.y - 290); } if (st.zone === 4) w = 940; if (d.st === 'wake') { x0 = 11600; w = 1400; y0 = 2000; } if (['chase', 'crouch', 'leap', 'bow'].includes(d.st) && !f) { w = 1230; x0 = Math.min(x0, Math.max(tx - 330, d.x - 260)); y0 = Math.min(y0, 2170); if (d.st === 'leap' || d.st === 'bow') { w = 1420; x1 = Math.max(x1, d.st === 'bow' && tx > d.x ? 0 : d.x + 260); y0 = Math.min(y0, 1960); } if (d.ball) { w = 1080; x0 = tx - 230; } }
    if (f === 'build') { x0 = Math.min(q.x, 20960) - 520; x1 = q.x + 220; w = 1100; if (q.st === 'hop') { x0 = 20300; x1 = q.x + 160; } } if (f === 'both') { x0 = ex - 330; x1 = ex + 260; y0 = ey - 230; y1 = ey + 90; w = 700; } if (f === 'go') { x0 = ex - 420; x1 = ex + 420; y0 = ey - 260; y1 = ey + 170; w = 1000; } if (f === 'fly') { x0 = ex - 640; x1 = ex + 560; y0 = Math.min(ey - 330, 860); y1 = ey + 330; w = 1500; } if (f === 'home') { x0 = ex - 560; x1 = 23560; y0 = 1000; y1 = 1620; w = 1100; } if (st.wow) { x0 = 22680; x1 = 23800; y0 = 950; y1 = 1640; w = 1200; }
    const W2 = Math.max(w, x1 - x0, (y1 - y0) * 16 / 9), H2 = W2 * 9 / 16, cx = clamp(x1 - x0 >= W2 - 1 ? (x0 + x1) / 2 : f ? (x0 + x1) / 2 : clamp(ex + (bias - 0.35) * W2 * 0.7, x1 - W2 / 2, x0 + W2 / 2), W2 / 2, this.W - W2 / 2), cy = clamp((y0 + y1) / 2, H2 / 2, this.H - 250 - H2 / 2);
    Cam.shot = { x: cx - W2 / 2, y: Math.min(cy - H2 / 2, this.H - 260 - H2), w: W2, h: H2, t: 1, min: 0.45 };
  },

  // ---------- what each of them should do now
  plan(st) {
    const p = st.pip, r = st.tr, q = st.truck, d = st.dog, L = this.trainLen(st), A = {}, B = {}; if (st.fin === 'both') { (st.last === 0 ? B : A).act = 'wind!'; if (st.last < 0) B.act = 'wind!'; return [A, B]; }
    if (!st.fin) { if (d.ball && d.st === 'chase') { A.u = 32 + this.CAR; A.why = 'ball'; A.word = 'kick the ball!'; } else if (d.bite) { A.u = L - 18; A.why = 'dog'; A.word = 'boop his nose!'; } else { const b = st.bun.find(o => o.st === 'on'), hush = d.st === 'sleep' && st.zone === 4 && this.at(st, r.s)[0] > 11300; if (!hush && r.spring < (b ? 0.3 : p.wind ? 0.98 : 0.5)) { A.u = this.KEY; A.why = 'key'; A.word = 'hold to wind'; } else if (b) { A.u = b.u; A.why = 'bunny'; A.word = 'boop!'; } else { const f = st.fly.find(o => o.t < 7.5); if (f) { A.u = f.w; A.why = 'fly'; A.word = 'jump!'; } else { A.u = this.KEY; A.why = 'key'; } } } }
    if (q.st === 'go') { const o = st.ring.find(o => !o.done && o.x > q.x - 30 && o.x < q.x + 300); if (o) B.loop = o; let i = st.wi; const W = st.way; while (i > 0 && W[i - 1][0] > q.x + 12) i--; /* (track broke off: the way goes on from there) */ while (i < W.length - 1 && (W[i][0] - q.x) * (W[i + 1][0] - W[i][0]) + (W[i][1] - q.y) * (W[i + 1][1] - W[i][1]) < 0) i++; st.wi = i; let j = i; while (j < W.length - 1 && W[j][2] - W[i][2] < 96) j++; B.to = W[j]; B.now = W[i]; }
    return [A, B];
  },
};

MODES.windtrain = {
  softOf(q, u) { TOY.puffOf(q, u); },
  setup(st) { Object.assign(st, RAIL.fresh()); st.plan = RAIL.plan(st); RAIL.rider(st, 0); RAIL.camera(st, 0); this.pose(st); },
  pose(st) { const p = st.pip, q = st.truck, a = G.players[0], b = G.players[1]; a.x = p.x - PW / 2; a.y = p.y - PH; a.vx = p.walk ? 200 * p.face : 0; a.vy = 0; a.grounded = p.h <= 0; b.x = q.x - PW / 2; b.y = q.y - 40; b.vx = q.v; b.vy = 0; b.grounded = true; if (st.fin && q.st === 'aboard') { b.x = p.x + 30; b.y = p.y - PH; } },
  idle(dt) { const st = G.mst; st.t += dt * 0; this.pose(st); RAIL.camera(st, dt); },
  step(dt) {
    const st = G.mst, S = RAIL; st.t += dt; S.places(st, dt); S.layer(st, dt); S.train(st, dt); S.rider(st, dt); S.company(st, dt); st.plan = S.plan(st); S.camera(st, dt); this.pose(st);
  },
  medals: { bronze: 'Reach the moon lamp', goals: [{ key: 'time', gold: 210, silver: 340 }, { key: 'marbles', gold: 0.7, silver: 0.4, more: true, pct: true, word: 'the marbles' }] },
  medalValues() { const st = G.mst; return { time: G.time, marbles: Math.min(1, st.got / st.marbN) }; },
  stats() { const st = G.mst; return `${Math.min(st.got, st.marbN)} of ${st.marbN} marbles, ${st.loopN} ${st.loopN === 1 ? 'loop' : 'loops'}, ${Math.round(RAIL.len(st) / 34)} pieces of track`; },
  // what comes later (js/painters.js): the towers under the track, the toys in the train, what flies about, the book, the puppy, the end
  pictures() {
    const dog = (k, o) => [11300, 2300, 0.4, st => { Object.assign(st.dog, { st: k, x: 11500, y: 2600, hy: -400, v: 300 }, o); }], all = (n, f) => Array.from({ length: n }, (_, i) => f(i));
    TOY.later(this, [
      [700, 2500, 0.4, st => { st.tkc = []; st.truck.v = 100; st.truck.diz = 1; st.pil = [...all(8, c => ({ x: 300 + c * 60, y: 2280, g: 2600, c, t: -9 })), ...all(2, c => ({ x: 900 + c * 60, y: 2100, g: 2600, c, t: -9 }))]; st.cars.push(...['duck', 'robot', 'dino', 'sock'].map(k => ({ k, in: 1 }))); st.fly = all(3, c => ({ u: c * 30, h: 40, c })); st.bun = [{ st: 'on', u: 10, sd: 0, t: 0 }]; }],
      [700, 2500, 0.4, st => { st.tkc = []; for (const k of ['plank', 'cards', 'cups', 'domino', 'popcorn', 'balloon', 'wool', 'feather']) for (let c = 0; c < 8; c++) st.bits.push({ k, c, x: 500 + c * 40, y: 2500, a: 0, t: 0 }); st.loops.push({ x: 700, y: 2300 }); }],
      [5160, 2400, 0.5, st => { st.fallS.st = 'down'; }], [7630, 1250, 0.5, st => { st.castle = 1; }],
      dog('chase'), dog('chase', { hy: -150, bite: 1 }), dog('crouch'), dog('leap'), dog('bow'),
      [22860, 1490, 0.5, st => { st.homeT = 3; st.fin = 'home'; }],
    ]);
  },
  backdrop() { return RAILdraw.backdrop(G.mst); },
  back() { RAILdraw.back(G.mst); },
  draw() { RAILdraw.draw(G.mst); },
  drawTop() { RAILdraw.top(G.mst); },
  hud() { RAILdraw.hud(G.mst); },
};

Object.assign(Sfx.extra, {
  wtClack(p) { this.noise(0.022, { f: 2100 * (p || 1), vol: 0.05 }); this.tone(620 * (p || 1), 0.035, 'triangle', 0.035, 480); }, wtChug(p) { this.noise(0.05, { f: 520 * (p || 1), to: 300, vol: 0.04 }); this.tone(150 * (p || 1), 0.05, 'triangle', 0.03, 110); },
  wtCrank(p) { this.noise(0.02, { f: 3600, vol: 0.05 }); this.tone(330 * (p || 1), 0.07, 'square', 0.022, 390 * (p || 1)); this.tone(990 * (p || 1), 0.04, 'triangle', 0.03); }, wtFull() { this.tone(1320, 0.04, 'triangle', 0.02); }, wtRing() { [880, 1175, 1568].forEach((f, i) => this.tone(f, 0.5, 'sine', 0.05, 0, i * 0.08)); },
  wtLoop() { this.tone(300, 0.5, 'triangle', 0.06, 1200); this.tone(450, 0.5, 'sine', 0.04, 1800, 0.05); }, wtWhee(p) { this.tone(500 * (p || 1), 0.35, 'sine', 0.07, 1250 * (p || 1)); this.tone(1250 * (p || 1), 0.4, 'sine', 0.05, 700 * (p || 1), 0.34); }, wtNo() { this.tone(300, 0.08, 'triangle', 0.045, 220); },
  wtBonk(p) { this.noise(0.09, { f: 700 * (p || 1), to: 240, vol: 0.16 }); this.tone(190 * (p || 1), 0.2, 'triangle', 0.11, 90); this.tone(900, 0.2, 'sine', 0.03, 500, 0.06); }, wtMarble(p) { this.tone(1175 * (p || 1), 0.16, 'sine', 0.05); this.tone(2350 * (p || 1), 0.1, 'sine', 0.022, 0, 0.02); },
  wtHop() { this.tone(320, 0.14, 'sine', 0.06, 700); }, wtKick() { this.noise(0.05, { f: 900, vol: 0.05 }); }, wtBunny() { this.tone(700, 0.08, 'sine', 0.04, 1100); this.tone(900, 0.1, 'sine', 0.04, 1400, 0.1); }, wtBoop(p) { this.tone(260 * (p || 1), 0.12, 'square', 0.05, 720 * (p || 1)); this.noise(0.12, { f: 1400, to: 600, vol: 0.06 }); },
  wtJoin() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.06, 0, i * 0.06)); this.noise(0.04, { f: 2600, vol: 0.09, delay: 0.62 }); }, wtPop() { this.noise(0.05, { f: 1900, to: 700, vol: 0.16 }); this.tone(500, 0.07, 'square', 0.03, 200); }, wtPoof() { this.noise(0.3, { f: 700, to: 300, vol: 0.1 }); },
  wtCrash(p) { for (let i = 0; i < 6; i++) this.noise(0.06, { f: (1500 + (i * 433) % 1100) * (p || 1), to: 500 * (p || 1), vol: 0.11, delay: i * 0.045 }); this.tone(140 * (p || 1), 0.3, 'triangle', 0.1, 60); }, wtCreak() { for (let i = 0; i < 6; i++) this.tone(170 + i * 22, 0.07, 'sawtooth', 0.025, 150 + i * 30, i * 0.11); }, wtPage() { this.noise(0.45, { f: 900, to: 3200, vol: 0.11 }); [392, 523, 659, 1047].forEach((f, i) => this.tone(f, 0.24, 'triangle', 0.05, 0, 0.25 + i * 0.07)); },
  wtSneeze() { this.tone(500, 0.3, 'sine', 0.04, 760); this.tone(560, 0.3, 'sine', 0.05, 900, 0.36); this.noise(0.25, { f: 3000, to: 700, vol: 0.2, delay: 0.72 }); }, wtWoof() { for (const d of [0, 0.03]) this.tone(260, 0.17, 'sawtooth', 0.09, 110, d); this.noise(0.14, { f: 700, to: 250, vol: 0.17 }); this.tone(120, 0.2, 'triangle', 0.14, 70, 0.02); }, wtYip() { this.tone(900, 0.09, 'triangle', 0.08, 1500, 0.06); this.tone(1300, 0.1, 'triangle', 0.06, 800, 0.16); },
  wtChomp() { this.noise(0.05, { f: 2400, vol: 0.18 }); this.tone(180, 0.14, 'square', 0.07, 80); }, wtWiggle() { for (let i = 0; i < 5; i++) this.tone(420 + (i % 2) * 120, 0.08, 'sine', 0.05, 0, i * 0.09); }, wtThud() { this.tone(90, 0.35, 'triangle', 0.2, 40); this.noise(0.2, { f: 300, to: 100, vol: 0.18 }); },
  wtKickBall() { this.tone(200, 0.2, 'sine', 0.12, 520); this.noise(0.06, { f: 1300, vol: 0.14 }); }, wtBounce(p) { this.tone(240 * (p || 1), 0.1, 'sine', 0.07, 340 * (p || 1)); }, wtWhistle() { for (const [f, d, l] of [[784, 0, 0.18], [784, 0.26, 0.6]]) for (const k of [1, 1.26, 1.5]) this.tone(f * k, l, 'triangle', 0.035, f * k * 1.01, d); }, wtFly() { this.noise(1.6, { f: 500, to: 1600, vol: 0.06 }); [523, 659, 784, 988, 1175, 1319].forEach((f, i) => this.tone(f, 0.7, 'sine', 0.045, 0, i * 0.13)); },
  wtWow() { this.tone(330, 0.5, 'triangle', 0.08, 620); this.tone(620, 0.4, 'triangle', 0.07, 400, 0.5); [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.6, 'sine', 0.05, 0, 0.6 + i * 0.09)); }, wtCrayon() { for (let i = 0; i < 9; i++) this.noise(0.16, { f: 2600 + (i % 3) * 500, to: 1900, vol: 0.05, delay: i * 0.21 }); },
});
