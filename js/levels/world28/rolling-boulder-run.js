/* Pip & Bo - 28-1 Rolling Boulder Run (rebuilt Dec 2026): one long escape through the great pyramid.
   They lift a golden egg out of the treasure room, and the giant stone ball on the shelf behind them opens its eyes.
   1 The Treasure Room   lift the egg; the ball comes down: run!
   2 The Long Hall       gaps, falling rocks, stone doors with levers, a cracked pillar to kick over as a bridge
   3 The Great Stair     the ball bounces over them, crashes into the wall, and grows legs: it is a beetle
   4 The Old Tombs       now to the left, with the beetle behind: low beams, spikes, mummies who run away too
   5 The Golden Scales   a giant cat holds two pans: the one with the egg goes down, the other one winches it up
   6 The Coffin Ride     down through the caves in a golden coffin, both hop together over the big gaps
   7 Outside             out through the wall into the sunset, to the edge of a cliff; hold the egg up, and it hatches
   THE EGG: whoever holds it runs a little slower, jumps low and has no hands free. The action throws it to the other one.
   Hands free: hold the action at a lever, kick (action) rubble and pillars, make the long jumps and the high steps.
   So every obstacle is a pass. The ball never hurts the egg (it is its egg). Being rolled flat costs a second or two. */
'use strict';

const BRR = { g: 1750, run: 270, carry: 236, jump: 640, heavy: 490, S: 1.3, r: 128, cols: 690, rows: 216, reach: 740, sled: 640, hop: 440, big: 830, hw: 540 / 960 };

// the course: a pen that walks right (d 1) or left (d -1)
function brBuild() {
  const c = { S: [], T: [], O: [], J: [], signs: [], P: {} }; let id = 0;
  const thing = (kind, x, y, o) => { const t = Object.assign({ id: id++, kind, x, y, st: 0, t: 0 }, o); c.T.push(t); return t; };
  class Pen {
    constructor(part, x, y, d) { Object.assign(this, { part, x, y, d, a: x }); }
    floor(w, o = {}) { const b = this.x + w * this.d, s = Object.assign({ id: id++, part: this.part, x0: Math.min(this.x, b), x1: Math.max(this.x, b), y0: this.y, y1: this.y, kind: 'floor', h: 60 }, o); if (o.dy) { const y2 = this.y + o.dy; if (this.d > 0) s.y1 = y2; else s.y0 = y2; this.y = y2; } c.S.push(s); this.last = s; this.a = this.x; this.x = b; return this; }
    at(dx) { return this.a + dx * this.d; }
    ob(k, near, far, o = {}) { const q = Object.assign({ id: id++, k, near, far, d: this.d, part: this.part, y: this.y }, o); c.O.push(q); return q; }
    gap(w) { const n = this.x; this.x += w * this.d; this.ob('gap', n, this.x); return this; }
    wide(w = 168) { const n = this.x; this.x += w * this.d; this.ob('wide', n, this.x); return this; }
    step(up) { this.y -= up; if (up > 60) this.ob('high', this.x, this.x + 30 * this.d, { up }); return this; }
    crumb(n, w = 92) { for (let i = 0; i < n; i++) this.floor(w, { kind: 'crumb', h: 30 }); return this; }
    put(kind, dx, o = {}) { this.new = thing(kind, this.at(dx), this.y, Object.assign({ part: this.part, d: this.d }, o)); return this; }
    door(lev, dr, up = 0) { const D = thing('door', this.at(dr), this.y, { part: this.part, d: this.d, up: 0 }); if (up) { const x = this.at(lev); c.S.push({ id: id++, part: this.part, x0: x - 64, x1: x + 64, y0: this.y - up, y1: this.y - up, kind: 'ledge', h: 14 }); } const L = thing('lever', this.at(lev), this.y - up, { part: this.part, d: this.d, door: D, k: 0, up }); D.lever = L; this.ob('door', this.at(dr), this.at(dr + 26), { door: D, lever: L }); return this; }
    rubble(dx) { const t = thing('rubble', this.at(dx), this.y, { part: this.part, d: this.d, hp: 3 }); this.ob('rubble', this.at(dx - 26), this.at(dx + 26), { t }); return this; }
    beam(dx, w = 150) { const x = this.at(dx), b = this.at(dx + w); const t = thing('beam', (x + b) / 2, this.y, { part: this.part, x0: Math.min(x, b), x1: Math.max(x, b), d: this.d }); this.ob('beam', x, b, { t }); return this; }
    spikes(dx, ph = 0, w = 96) { const x = this.at(dx), b = this.at(dx + w), t = thing('spikes', (x + b) / 2, this.y, { part: this.part, x0: Math.min(x, b), x1: Math.max(x, b), T: 2.1, ph, d: this.d }); this.ob('spikes', x, b, { t }); return this; }
    rocks(...a) { for (const [dx, ph] of a) { const t = thing('rock', this.at(dx), this.y, { part: this.part, T: 2.6, ph, d: this.d }); this.ob('rock', this.at(dx - 34), this.at(dx + 34), { t }); } return this; }
    // the ground's height at x (the last piece may be a stair)
    ground(x) { const s = this.last; return s && s.y0 !== s.y1 && x > s.x0 && x < s.x1 ? s.y0 + (s.y1 - s.y0) * (x - s.x0) / (s.x1 - s.x0) : this.y; }
    gems(dx, n = 5, up = 40, arc = 0, gap = 36) { for (let i = 0; i < n; i++) c.J.push({ id: c.J.length, x: this.at(dx + i * gap), y: this.ground(this.at(dx + i * gap)) - up - Math.sin((i + 0.5) / n * Math.PI) * arc, k: (c.J.length * 7) % 4 }); return this; }
    sign(dx, pic) { c.signs.push({ x: this.at(dx), y: this.y, pic, d: this.d }); return this; }
    // a cracked pillar at the edge: three kicks, and it falls over the gap
    pillar(w) { const n = this.x, t = thing('pillar', n - 34 * this.d, this.y, { part: this.part, d: this.d, hp: 3, w }); const b = this.x + w * this.d; t.seg = { id: id++, part: this.part, x0: Math.min(n, b), x1: Math.max(n, b), y0: this.y, y1: this.y, kind: 'bridge', h: 34, off: true }; c.S.push(t.seg); this.ob('pillar', n - 60 * this.d, b, { t }); this.x = b; return this; }
  }
  // ---- 1 and 2: the treasure room and the long hall, to the right
  let P = new Pen(1, 0, 1000, 1);
  P.floor(640).floor(90, { dy: -52, kind: 'slope' }).floor(200, { kind: 'top' }).floor(90, { dy: 52, kind: 'slope' }).floor(330);
  c.egg0 = { x: 830, y: 948 }; c.gate = thing('gate', 1318, 1000, { part: 1, up: 0 }); c.shelf = { x: 200, y: 640 };
  P = new Pen(2, 1350, 1000, 1); c.P.hall = 1350;
  P.floor(430).gems(120, 6).gap(95).floor(330).gems(-120, 5, 70, 60, 32).put('pots', 210).wide().floor(430).sign(-240, 'throw').gems(-170, 6, 96, 60, 34).rocks([170, 0], [290, 0.45]);
  P.floor(500).door(90, 320).sign(30, 'lever').gems(370, 4, 34).crumb(3).gems(-190, 6, 40, 0, 34).floor(250).step(88).floor(380).gems(90, 5, 40, 40).put('pots', 330).sign(-120, 'throw');
  P.pillar(300).floor(320).gems(-280, 7, 46, 20, 40).step(-88).floor(330).rubble(160).gems(210, 3, 34).wide().floor(390).gems(-160, 6, 96, 60, 32).rocks([130, 0.2], [230, 0.65], [320, 0.1]);
  P.floor(520).door(110, 350, 92).gems(60, 3, 130, 0, 34).gap(95).floor(280).gems(-110, 5, 74, 60, 32);
  // ---- 3: the great stair
  c.stair = { x0: P.x, y0: P.y, x1: P.x + 2200, y1: P.y + 1270 }; const T = new Pen(3, P.x, P.y, 1), m = 1270 / 2200, run = w => T.floor(w, { dy: w * m, kind: 'stair' });
  run(640); T.gems(200, 7, 50, 0, 50); T.gap(95); T.y += 95 * m; run(620); T.gems(150, 7, 50, 0, 50); T.gap(95); T.y += 95 * m; run(750); T.gems(200, 7, 50, 0, 50); c.stair.y1 = T.y;
  c.foot = { x0: T.x, x1: T.x + 520, y: T.y }; T.floor(520, { kind: 'foot' }); c.foot.wall = T.x; const X = c.foot.wall;
  // ---- 4: the old tombs, to the left
  P = new Pen(4, X + 40, 2900, -1); c.tomb = { x1: X + 40, y: 2900 };
  P.floor(980).beam(660).gems(690, 4, 10, 0, 34).put('coffin', 520).put('coffin', 440, { mum: 1 }).floor(420).spikes(130).gems(250, 5, 44, 0, 32).put('coffin', 330, { mum: 1 }).wide().floor(440).gems(-170, 6, 96, 60, 34).put('coffin', 180, { mum: 1 }).put('coffin', 260, { mum: 1 }).put('pots', 380);
  P.floor(480).door(90, 320).gems(370, 3, 34).crumb(4).gems(-240, 7, 40, 0, 34).floor(260).beam(90, 120).floor(280).rubble(110).put('coffin', 220, { mum: 1 }).gems(160, 3, 34).floor(440).spikes(90, 0.1).spikes(270, 0.6).gems(110, 7, 90, 40, 40).step(88).floor(300).put('coffin', 190).gems(60, 5, 40).gap(95).floor(360).gems(-110, 5, 74, 60, 32);
  // ---- 5: the golden scales
  const E = P.x, y = P.y; c.sc = { e: E, y, near: E - 150, mid: E - 390, far: E - 630, top: y - 260, low: y + 110, w: 180 }; const Q = c.sc;
  const seg = (x, w, yy, kind, o) => { const s = Object.assign({ id: id++, part: 5, x0: x - w / 2, x1: x + w / 2, y0: yy, y1: yy, kind, h: 20 }, o); c.S.push(s); return s; }; Q.pan = [seg(Q.near, Q.w, y, 'pan'), seg(Q.far, Q.w, y, 'pan')]; Q.paws = seg(Q.mid, 324, y, 'paws', { h: 90 }); Q.lap = seg(Q.mid, 240, Q.top, 'lap', { h: 60 }); Q.winch = thing('winch', Q.mid + 58, Q.top, { part: 5, k: 0 });
  // ---- 6: the coffin ride
  const N = c.N = [[Q.mid - 60, Q.top - 8], [Q.mid + 40, Q.top], [Q.mid + 180, Q.top + 160], [Q.mid + 640, Q.top + 960], [Q.mid + 1050, Q.top + 1120], [Q.mid + 1700, Q.top + 1060]]; let nx = N[5][0], ny = N[5][1]; for (const [dx, dy] of [[700, 230], [650, -70], [750, 260], [700, -60], [800, 280], [800, -70], [800, 260], [700, -80], [800, 250], [700, -60], [700, 220], [700, -90], [600, -210]]) { nx += dx; ny += dy; N.push([nx, ny]); }
  c.track = x => { let i = 1; while (i < N.length - 1 && x > N[i][0]) i++; const [a, b] = [N[i - 1], N[i]], u = clamp((x - a[0]) / (b[0] - a[0]), 0, 1), k = i < 5 ? u : u * u * (3 - 2 * u); return a[1] + (b[1] - a[1]) * k; }; c.end = nx;
  const o = Q.mid + 1050, R = c.R = []; let r0 = N[0][0]; const cut = (dx, w, big) => { R.push([r0, o + dx]); r0 = o + dx + w; c.O.push({ id: id++, k: big ? 'big' : 'hop', near: o + dx, far: o + dx + w, d: 1, part: 6 }); }, beam = dx => { const x = o + dx; thing('hang', x, c.track(x), { part: 6, x0: x - 50, x1: x + 50 }); c.O.push({ id: id++, k: 'duck', near: x - 50, far: x + 50, d: 1, part: 6 }); }, lump = dx => { const x = o + dx; const t = thing('lump', x, c.track(x), { part: 6 }); c.O.push({ id: id++, k: 'hop', near: x - 26, far: x + 26, d: 1, part: 6, t }); };
  cut(700, 200); beam(1500); cut(2020, 210); lump(2900); cut(3350, 400, 1); beam(4250); lump(4640); beam(5150); c.fork = o + 5500; cut(6050, 410, 1); c.leap = o + 7000; c.O.push({ id: id++, k: 'duck', near: c.leap - 90, far: c.leap + 60, d: 1, part: 6 }); lump(7600); cut(8150, 210); beam(8750); cut(9250, 420, 1); R.push([r0, c.end]);
  const arc = (x, n, up, h) => { for (let i = 0; i < n; i++) { const X = x + (i - (n - 1) / 2) * 62; c.J.push({ id: c.J.length, x: X, y: c.track(X) - up - Math.sin((i + 0.5) / n * Math.PI) * h, k: (c.J.length * 7) % 4 }); } }; for (const dx of [300, 1100, 1900, 2500, 3000, 3900, 4500, 5600, 6600, 7900, 8500, 8950]) arc(o + dx, 6, 40, 0); for (const [dx, w] of [[700, 200], [2020, 210], [8150, 210]]) arc(o + dx + w / 2, 5, 60, 40); for (const [dx, w] of [[3350, 400], [6050, 410], [9250, 420]]) arc(o + dx + w / 2, 8, 110, 90);
  // ---- 7: outside
  const e = c.end, y7 = c.track(e); c.out = { x: e, y: y7, land: e + 900, edge: e + 3100, flat: y7 + 960 }; const D = c.out; c.dune = x => { const u = clamp((x - e - 500) / 1500, 0, 1); return D.flat - 330 * (1 - u) * (1 - u); }; for (let i = 0; i < 26; i++) { const a = e + 500 + i * 100; c.S.push({ id: id++, part: 7, x0: a, x1: a + 100, y0: c.dune(a), y1: c.dune(a + 100), kind: 'sand', h: 60 }); }

  c.S.sort((a, b) => a.x0 - b.x0); for (const s of c.S) { s.l = !c.S.some(q => q !== s && q.part === s.part && q.kind !== 'crumb' && Math.abs(q.x1 - s.x0) < 1 && Math.abs(q.y1 - s.y0) < 1); s.r = !c.S.some(q => q !== s && q.part === s.part && q.kind !== 'crumb' && Math.abs(q.x0 - s.x1) < 1 && Math.abs(q.y0 - s.y1) < 1); } c.T.sort((a, b) => a.x - b.x); c.O.forEach(q => { q.id = 'o' + q.id; }); c.jewels = c.J.length; return c;
}

MODES.boulderrun = {
  softOf(q, u) { NILE.puffOf(q, u); },
  medals: { bronze: 'Get the egg out of the pyramid', goals: [{ key: 'time', gold: 180, silver: 290 }, { key: 'jewels', gold: 150, silver: 90, more: true, word: 'jewel' }, { key: 'oops', gold: 5, silver: 14, word: 'whoops', words: 'whoops' }] },
  medalValues() { const s = G.mst; return { jewels: s.n.jewel, oops: s.n.flat + s.n.fall }; },
  stats() { const n = G.mst.n; return [['Jewels', n.jewel + ' of ' + G.mst.c.jewels], ['Throws', n.pass], ['Rolled flat', n.flat], ['Falls', n.fall], ['Big hops', n.big]]; },
  test: { BRR, build: brBuild },

  setup(st) {
    const c = brBuild(), hero = (who, x) => ({ who, x, y: 1000, vx: 0, vy: 0, u: 0, on: null, m: 'run', t: 0, face: 1, low: false, cd: 0, kick: 0, pull: null, call: 0, buf: 0, coy: 0, cut: false, stun: 0, inv: 0, rot: 0, squash: 0, lift: 0, safe: { x, y: 1000, s: null }, hot: 0, wk: 0, catchT: 0 });
    Object.assign(st, { c, t: 0, part: 1, dir: 1, n: { jewel: 0, flat: 0, fall: 0, pass: 0, big: 0, bonk: 0 }, H: [hero(0, 330), hero(1, 410)], E: { m: 'stand', x: c.egg0.x, y: c.egg0.y, who: -1, t: 0, r: 0, last: -1, glow: 0, crack: 0 }, B: { m: 'shelf', x: c.shelf.x, y: c.shelf.y - BRR.r, vx: 0, vy: 0, a: 0, t: 0, d: 1, eye: 0, eyes: 0, mood: 'sleep', pause: 0, legs: 0, k: 0, jaw: 0, spin: 0 }, sl: null, slow: 1, bits: [], dust: [], mum: [], box: null, told: {}, help: 0, hatch: 0, lift: 0, shake: 0, fade: 0, marks: [], end: 0, tip: 0, mouth: 0 });
    this.seat(st);
  },
  seat(st) { for (const P of st.H) { const p = G.players[P.who]; p.alive = true; p.hide = true; p.noShade = true; p.x = P.x - 11; p.y = P.y - 26; p.vx = P.vx; p.vy = P.on ? 0 : P.vy; p.grounded = !!P.on || P.m === 'sled'; p.face = P.face; } },
  idle(dt) { const st = G.mst; this.seat(st); this.look(st, dt); },
  step(dt) {
    const st = G.mst; if (st.done) return; st.t += dt; st.slow = approach(st.slow, 1, dt * 0.9); const d2 = dt * st.slow; st.shake = Math.max(0, st.shake - dt * 1.6);
    this.things(st, d2); this.ball(st, d2);
    for (const P of st.H) { const p = G.players[P.who], j = p.pendingJump, a = p.pendingAct; p.pendingJump = p.pendingAct = false; this.hero(st, P, p.input, j, a, d2); }
    if (st.sl) this.sled(st, st.sl, d2); this.egg(st, d2); this.story(st, d2); this.pick(st); this.debris(st, d2); this.seat(st); this.look(st, dt);
  },
  boom(st, k, x) { st.shake = Math.max(st.shake, k); Cam.kick(0, 7 * k); rumble(0, 0.5 * k, 0.6 * k, 160); rumble(1, 0.5 * k, 0.6 * k, 160); },

  /* ---------- the ground ---------- */
  segY(s, x) { return s.y0 === s.y1 ? s.y0 : s.y0 + (s.y1 - s.y0) * clamp((x - s.x0) / (s.x1 - s.x0), 0, 1); },
  near(st, x, r) { const S = st.c.S, out = []; let a = 0, b = S.length; while (a < b) { const m = (a + b) >> 1; if (S[m].x0 < x - 1100) a = m + 1; else b = m; } for (let i = a; i < S.length && S[i].x0 < x + r; i++) if (S[i].x1 > x - r && !S[i].off && !S[i].gone) out.push(S[i]); return out; },
  around(st, x, r) { const T = st.c.T, out = []; let a = 0, b = T.length; while (a < b) { const m = (a + b) >> 1; if (T[m].x < x - r) a = m + 1; else b = m; } for (let i = a; i < T.length && T[i].x < x + r; i++) out.push(T[i]); return out; },
  // the floor of a part under x, gaps closed (for the ball)
  line(st, part, x) { let best = null, d = 1e9; for (const s of st.c.S) { if (s.part !== part || s.kind === 'ledge' || s.kind === 'pan') continue; const q = x < s.x0 ? s.x0 - x : x > s.x1 ? x - s.x1 : 0; if (q < d) { d = q; best = s; } } return best ? this.segY(best, x) : 1000; },
  boxes(st, P) {
    const out = [], c = st.c, add = (t, x0, x1, y0, y1) => { if (x1 > P.x - 90 && x0 < P.x + 90 && y1 > P.y - 170 && y0 < P.y + 60) out.push({ t, x0, x1, y0, y1 }); };
    for (const t of this.around(st, P.x, 160)) { if (Math.abs(t.y - P.y) > 420 || t.gone) continue; if ((t.kind === 'door' || t.kind === 'gate') && t.up < 1) add(t, t.x - 13, t.x + 13, t.y - 420, t.y - t.up * 150); else if (t.kind === 'rubble') add(t, t.x - 34, t.x + 34, t.y - 420, t.y); else if (t.kind === 'pillar' && !t.st) add(t, t.x - 22, t.x + 22, t.y - 420, t.y); else if (t.kind === 'beam') add(t, t.x0, t.x1, t.y - 300, t.y - 24); }
    for (const s of this.near(st, P.x, 60)) if ((s.kind === 'floor' || s.kind === 'paws') && s.h && !(P.x > s.x0 + 14 && P.x < s.x1 - 14)) add(s, s.x0, s.x1, s.y0 + 4, s.y0 + 140);
    if (P.y < 1200) add('wall', -200, 40, -900, 1200); add('wall', c.foot.wall, c.foot.wall + 300, 1300, 2950); if (st.part === 5 || st.part === 4) add('wall', c.sc.far - 340, c.sc.far - 200, 1900, 3400); if (st.part === 7) add('wall', c.out.edge + 2, c.out.edge + 300, c.out.flat - 900, c.out.flat + 90); return out;
  },

  /* ---------- Pip and Bo ---------- */
  holds(st, P) { return st.E.m === 'held' && st.E.who === P.who; },
  hero(st, P, i, jump, act, dt) {
    P.t += dt; for (const k of ['cd', 'inv', 'coy', 'buf', 'kick', 'call', 'hot', 'catchT', 'throwT']) P[k] = Math.max(0, (P[k] || 0) - dt); P.squash *= 1 - Math.min(1, dt * 9); if (jump) P.buf = 0.13; P.pull = null;
    if (P.m === 'flat') { P.vx = 0; if (P.t > 0.85) { P.m = 'run'; P.t = 0; P.inv = 1.5; P.vy = -330; P.on = null; P.cut = true; Sfx.play('brPop'); const o = st.H[1 - P.who]; const ahead = (o.x - P.x) * st.dir; if (ahead > 760 || P.flats > 1 && ahead > 200) this.lost(st, P, 'far'); } return; }
    if (P.m === 'lost') return this.carried(st, P, dt); if (P.m === 'sled') return this.inSled(st, P, i, jump, act, dt); if (P.m === 'show') return;
    if (P.stun > 0) { P.stun -= dt; i = {}; P.buf = 0; act = false; }
    const has = this.holds(st, P), dir = (i.right ? 1 : 0) - (i.left ? 1 : 0), on = P.on; if (dir) P.face = dir;
    // hands: throw the egg, hold a lever, kick, or call for it
    P.lift = 0; if (has) { if (act) this.toss(st, P); if (st.part === 7 && st.show && i.act) P.lift = 1; }
    else {
      const L = this.lever(st, P); if (L && i.act) { P.pull = L; P.face = L.kind === 'winch' ? -1 : L.d; } else if (act && P.cd <= 0) { P.cd = 0.28; P.kick = 0.24; if (!this.boot(st, P)) { if (st.E.m === 'held' && Math.abs(st.H[1 - P.who].x - P.x) > 60) { P.call = 0.7; Sfx.play('brCall', P.who ? 0.8 : 1); } else Sfx.play('brSwing'); } } if (st.part === 7 && st.show && i.act) P.lift = 1;
    }
    const m = on ? (on.y1 - on.y0) / (on.x1 - on.x0) : 0, down = m * dir, top = (has ? BRR.carry : BRR.run) * (1 + clamp(down, -0.3, 1) * 0.5) * (P.pull ? 0 : 1);
    const room = !this.boxes(st, P).some(b => b.t.kind === 'beam' && P.x + 9 > b.x0 && P.x - 9 < b.x1), was = P.low; P.duck = i.down && !P.dn ? 0.2 : Math.max(0, (P.duck || 0) - dt); P.dn = !!i.down; P.sl = on ? Math.max(0, (P.sl || 0) - dt) : 0;
    // One press of down is a whole slide, from standing too: it lasts long enough to come from where the hint shows to under the beam.
    if (on && P.duck > 0 && (dir || Math.abs(P.u) > 110)) { P.sl = 0.8; P.duck = 0; }
    if (on && (i.down || P.sl > 0 || !room)) { if (!was) { P.low = true; if (Math.abs(P.u) > 110 || P.sl > 0) { P.u = (Math.abs(P.u) > 110 ? Math.sign(P.u) : dir) * 340; Sfx.play('brSlide'); } } } else P.low = false;
    if (P.low) { P.u += clamp(dir * 120 - P.u, -300 * dt, 300 * dt); } else { const tv = dir * top, k = on ? (dir ? 2300 : 2600) : (dir ? 1600 : 420); P.u += clamp(tv - P.u, -k * dt, k * dt); }
    P.vx = P.u; if (on && Math.abs(P.u) > 30) P.wk += Math.abs(P.u) * dt;
    if (P.buf > 0 && (on || P.coy > 0) && room) { P.buf = 0; P.coy = 0; P.vy = -(has ? BRR.heavy : BRR.jump); P.on = null; P.low = false; P.sl = 0; P.cut = false; P.fl = 1; P.squash = -0.22; Sfx.play('jump');
      // Free hands in front of a long gap or a high step: a quick tap is a whole jump there, and one that starts early carries as far as it must.
      const q = !has && dir === st.dir && st.part !== 5 && st.c.O.find(q => q.part === st.part && (q.k === 'wide' || q.k === 'high') && (q.near - P.x) * dir > -24 && (q.near - P.x) * dir < 100);
      if (q) { P.cut = true; if (q.k === 'wide') P.fl = clamp(0.718 * BRR.run / ((q.far - P.x) * dir + 16), 0.66, 1); }
    }
    if (!P.on) { if (!i.jump && P.vy < -240 && !P.cut) { P.vy *= 0.5; P.cut = true; } P.vy = Math.min(900, P.vy + BRR.g * (P.vy > 0 ? 1.08 : 1) * (P.fl || 1) * dt); } else P.fl = 1;
    this.move(st, P, dt);
  },
  move(st, P, dt) {
    const h = P.low ? 18 : 34; P.x += P.vx * dt;
    for (const b of this.boxes(st, P)) if (P.x + 11 > b.x0 && P.x - 11 < b.x1 && P.y > b.y0 + 10 && P.y - h < b.y1) { if (b.t.kind === 'beam' && P.low) continue; const L = P.x + 11 - b.x0, R = b.x1 - (P.x - 11); if (L < R) { P.x -= Math.min(L, 40); if (P.vx > 0) P.u = 0; } else { P.x += Math.min(R, 40); if (P.vx < 0) P.u = 0; } P.vx = P.u; }
    const y0 = P.y;
    if (P.on) { const s = P.on; if (s.gone || s.off || P.x < s.x0 - 8 || P.x > s.x1 + 8) { const q = this.near(st, P.x, 20).find(q => q !== s && P.x >= q.x0 - 8 && P.x <= q.x1 + 8 && Math.abs(this.segY(q, P.x) - P.y) < 16); if (q) { P.on = q; P.y = this.segY(q, P.x); } else { P.on = null; P.coy = 0.1; P.vy = 0; P.low = false; } } else P.y = this.segY(s, P.x); if (P.on) { this.stand(st, P, dt); return; } }
    P.y += P.vy * dt;
    if (P.vy >= 0) { let best = null, by = 1e9; for (const s of this.near(st, P.x, 20)) if (P.x >= s.x0 - 8 && P.x <= s.x1 + 8) { const y = this.segY(s, P.x); if (y0 <= y + 9 && P.y >= y && y < by) { by = y; best = s; } } if (best) { const v = P.vy; P.y = by; P.on = best; P.vy = 0; P.squash = Math.min(0.4, v / 1500); if (v > 240) { Sfx.play('land'); FX.dust(P.x, by, -1, 2, '#e8cf9c'); FX.dust(P.x, by, 1, 2, '#e8cf9c'); } if (best.kind === 'crumb' && !best.sk) { best.sk = 0.01; Sfx.play('brCrack', 0.7); } return; } }
    if (P.y > this.deep(st, P)) this.lost(st, P, 'fall');
  },
  deep(st, P) { const c = st.c; if (st.part === 5) return c.sc.low + 210; if (st.part === 7) return c.out.flat + 500; if (P.x > c.foot.x0 - 60 && st.part >= 3 && st.part <= 4 && P.y > 1900) return 3300; return this.line(st, st.part, P.x) + 200; },
  stand(st, P, dt) { const s = P.on; P.left = P.x; /* (where they last had ground under their feet) */ if (s.kind === 'crumb' && !s.sk) { s.sk = 0.01; Sfx.play('brCrack', 0.7); } if (['crumb', 'bridge', 'ledge', 'pan'].includes(s.kind) && st.part !== 5) return; if (P.x > s.x0 + 30 && P.x < s.x1 - 30 && P.inv <= 0 && P.stun <= 0) P.safe = { x: P.x, y: P.y, s }; },
  // the lever, or the winch, in reach
  lever(st, P) { if (!P.on) return null; for (const t of this.around(st, P.x, 50)) if ((t.kind === 'lever' || t.kind === 'winch' && st.tip === 2) && !t.gone && !t.done && Math.abs(t.x - P.x) < 38 && Math.abs(t.y - P.y) < 24) return t; return null; },
  // a kick: rubble and cracked pillars
  boot(st, P) {
    for (const t of this.around(st, P.x, 90)) { if (t.gone || t.st || t.kind !== 'rubble' && t.kind !== 'pillar' || Math.abs(t.x - P.x) > (t.kind === 'rubble' ? 64 : 58) || Math.abs(t.y - P.y) > 90 || Math.sign(t.x - P.x) !== P.face) continue; t.hp--; t.hit = 0.25; Sfx.play('brKick', 1 + (3 - t.hp) * 0.1); FX.hit(t.x - P.face * 26, P.y - 20, { k: 0.8, col: '#ffe9b0', dir: P.face }); FX.dust(t.x - P.face * 20, P.y - 6, -P.face, 4, '#e8cf9c'); Cam.kick(4 * P.face, 1); rumble(P.who, 0.4, 0.4, 90); this.chips(st, t.x, t.y - 50, 5, P.face);
      if (t.hp <= 0) { if (t.kind === 'rubble') { t.gone = true; Sfx.play('brSmash'); this.chips(st, t.x, t.y - 60, 22, P.face); FX.smoke(t.x, t.y - 40, 8, 'rgba(232,206,156,0.7)', 20); this.say('Crash!', t.x, t.y - 120, '#ffe27a', 34); this.spill(st, t.x, t.y - 60, 3); } else { t.st = 1; t.t = 0; Sfx.play('brCreak'); this.say('Timber!', t.x, t.y - 190, '#ffe27a', 36); } } return true; }
    return false;
  },
  spill(st, x, y, n) { for (let i = 0; i < n; i++) st.c.J.push({ id: 9000 + st.c.J.length, x: x + (i - (n - 1) / 2) * 24, y, vy: -260 - i * 50, vx: st.dir * (60 + i * 40), g: this.line(st, st.part, x) - 16, born: 1, k: (i * 3 + st.n.jewel) % 4 }); },
  // a word in the air, all of it inside the picture
  say(s, x, y, col, size) { const V = Cam.view(), r = String(s).length * size * 0.3 + 14; FX.word(s, clamp(x, V.x + r, V.x + V.w - r), clamp(y, V.y + size + 60, V.y + V.h - 20), col, size); },
  chips(st, x, y, n, dir) { for (let i = 0; i < n; i++) st.bits.push({ x: x + (Math.random() - 0.5) * 50, y: y + (Math.random() - 0.5) * 90, vx: dir * (60 + Math.random() * 260) + (Math.random() - 0.5) * 120, vy: -80 - Math.random() * 360, a: Math.random() * 6, w: (Math.random() - 0.5) * 14, t: 0, life: 0.9 + Math.random() * 0.8, s: 0.4 + Math.random() * 0.9, k: Math.floor(Math.random() * 4) }); if (st.bits.length > 160) st.bits.splice(0, st.bits.length - 160); },
  debris(st, dt) { for (const q of st.dust) q.t += dt; st.dust = st.dust.filter(q => q.t < 1.1); for (const b of st.bits) { b.t += dt; b.vy += 1300 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; } st.bits = st.bits.filter(b => b.t < b.life); },
  pick(st) { const J = st.c.J, S = st.sl; for (const g of J) { if (g.got) continue; if (g.born) { g.vy += 900 * DT; g.x += g.vx * DT; g.y += g.vy * DT; g.vx *= 0.985; if (g.y > g.g) { g.y = g.g; g.vy *= -0.4; } if ((g.age = (g.age || 0) + DT) < 0.3) continue; } let k = false; for (const P of st.H) { if (P.m === 'sled') { if (S && Math.abs(g.x - S.x) < 52 && g.y > S.y - 84 && g.y < S.y + 14) k = true; } else if ((P.m === 'run' || P.m === 'lost') && Math.abs(g.x - P.x) < 27 && g.y > P.y - 54 && g.y < P.y + 14) k = true; } if (k) { g.got = true; st.n.jewel++; Sfx.play('brGem', 1 + st.n.jewel % 6 * 0.08); FX.glint(g.x, g.y, ['#ff8a7a', '#8affb0', '#8ac8ff', '#ffe27a'][g.k]); } } },

  // somebody has to be brought back: a little whirl of sand carries them
  lost(st, P, how) {
    if (P.m === 'lost') return; const c = st.c, o = st.H[1 - P.who], B = st.B, d = st.dir; if (how === 'fall') { st.n.fall++; G.falls++; Sfx.play('brWhoops'); } if (this.holds(st, P)) this.loose(st, P); const sf = P.safe; let x = sf.x, y = sf.y; if (sf.s && !sf.s.gone && sf.s.x1 - sf.s.x0 > 200) { x = clamp(x, sf.s.x0 + 70, sf.s.x1 - 100); y = this.segY(sf.s, x); }
    if (st.part === 5) { const s = c.sc; if (st.tip) { const own = c.sc.pan[(st.pans || [])[P.who] ? 0 : 1]; if (Math.abs(own.y0 - s.top) < 6 && (P.miss5 = (P.miss5 || 0) + 1) > 2) P.up5 = true; const up = P.up5; x = up ? s.mid - 40 : (st.pans || [])[P.who] ? s.near : s.far; const pan = c.sc.pan[(st.pans || [])[P.who] ? 0 : 1]; y = up ? s.top : pan.y0; P.to = up ? null : pan; } else { x = P.x < s.mid - 110 ? s.mid : P.x < s.near + 60 ? Math.max(s.mid, s.mid) : s.e + 60; y = s.y; } }
    else { if ((how === 'far' || (o.x - x) * d > 760) && o.m === 'run') { x = o.safe.x; y = o.safe.y; } const front = B.x + d * (BRR.r + 170); if (['roll', 'crawl', 'hop'].includes(B.m) && (x - front) * d < 0) { let X = front + d * 260; for (let k = 0; k < 40; k++) { const s = c.S.find(s => s.part === st.part && (s.kind === 'floor' || s.kind === 'stair') && !s.gone && X > s.x0 + 30 && X < s.x1 - 30); if (s && !c.O.some(q => q.part === st.part && !this.solved(q) && (q.far - x) * d > 0 && (q.far - X) * d < 0 && (q.k === 'door'))) { x = X; y = this.segY(s, X); break; } X += d * 30; if (k === 39) { x = P.safe.x; } } } }
    // who misses the same gap a third time is set down on the other side of it
    if (how === 'fall' && st.part !== 5) {
      const q = c.O.find(q => q.part === st.part && ['gap', 'wide', 'pillar'].includes(q.k) && (q.near - P.left) * d > -40 && (q.near - P.left) * d < 170); P.misses = q && q.id === P.missed ? P.misses + 1 : 1; P.missed = q && q.id;
      if (q && P.misses > 2) { P.misses = 0; x = q.far + d * 80; y = this.line(st, st.part, x); }
    }
    if (st.part !== 5) for (const t of c.T) if (t.kind === 'door' && t.part === st.part && t.done && !t.gone && (x - t.x) * d < 60) { x = t.x + d * 90; y = this.line(st, st.part, x); }
    Object.assign(P, { m: 'lost', t: 0, x0: P.x, y0: Math.min(P.y, y + 260), tx: x, ty: y, on: null, low: false, stun: 0, vx: 0, vy: 0, u: 0, how });
  },
  // on the scales: who misses the tray twice is set down on it, and whoever stands where nothing can happen any more
  // (down on the plinth, or in the other one's pan) is carried back to their own pan, also when they hop about there
  astray(st, P, dt) {
    const sc = st.c.sc, own = sc.pan[(st.pans || [])[P.who] ? 0 : 1], bad = P.m === 'run' && P.on && (P.on === sc.paws || P.on.kind === 'pan' && P.on !== own);
    P.astray = bad ? (P.astray || 0) + dt : P.on || P.m !== 'run' ? 0 : P.astray || 0; if (P.astray > 0.9) { P.astray = 0; this.lost(st, P, 'lift'); }
  },
  carried(st, P, dt) { const T = 0.85, u = clamp(P.t / T, 0, 1), e = u * u * (3 - 2 * u); if (P.to) P.ty = P.to.y0; P.x = P.x0 + (P.tx - P.x0) * e; P.y = P.y0 + (P.ty - 3 - P.y0) * e - Math.sin(u * 3.1416) * 110; P.rot = P.t * 9; if (Math.random() < dt * 50) FX.smoke(P.x, P.y + 6, 1, 'rgba(240,214,160,0.6)', 14); if (u >= 1) { P.m = 'run'; P.t = 0; P.vy = 60; P.inv = 1.4; P.rot = 0; P.to = null; Sfx.play('brPop'); } },
  // rolled flat
  squish(st, P) {
    if (P.m !== 'run' || P.inv > 0) return; const B = st.B; st.n.flat++; if (this.holds(st, P)) this.loose(st, P); P.flats = Math.abs(P.x - P.flatX) < 700 ? P.flats + 1 : 1; P.flatX = P.x; Object.assign(P, { m: 'flat', t: 0, vx: 0, u: 0, vy: 0, low: false, pull: null }); if (!P.on) P.y = Math.max(P.y, this.line(st, st.part, P.x)); Sfx.play('brSquish'); this.say('Squish!', P.x, P.y - 70, '#ffe27a', 38); FX.dust(P.x, P.y, -1, 6, '#e8cf9c'); FX.dust(P.x, P.y, 1, 6, '#e8cf9c'); this.boom(st, 0.8, P.x); hitStop(0.05); st.help = (st.help || 0) + 1;
    if (B.m === 'roll' || B.m === 'crawl') { B.back = 0.95; B.vx = -B.d * 520; B.look = 'oops'; }
  },
  hurt(st, P, word, back) { if (P.m !== 'run' || P.inv > 0 || P.stun > 0) return false; P.stun = 0.45; P.inv = 1.3; P.low = false; st.n.bonk++; if (this.holds(st, P)) this.loose(st, P); P.u = -st.dir * (back || 190); if (P.on) { P.on = null; P.vy = -260; P.cut = true; } Sfx.play('brBonk'); this.say(word, P.x, P.y - 66, '#ffe27a', 30); FX.hit(P.x, P.y - 20, { k: 0.8, col: '#ffe9b0' }); Cam.kick(4, 4); rumble(P.who, 0.5, 0.5, 160); return true; },

  /* ---------- the egg ---------- */
  toss(st, P) {
    const o = st.H[1 - P.who], E = st.E, d = Math.abs(o.x - P.x), say = s => { if (P.cd <= 0) { P.cd = 0.6; this.say(s, P.x, P.y - 74, '#fff0c4', 24); Sfx.play('brSwing'); } }; if (P.m !== 'sled') { if (P.cd > 0.3) return; if (o.m !== 'run' || o.stun > 0) return say('Wait!'); if (d > BRR.reach || Math.abs(o.y - P.y) > 620) return say('Too far!'); if (o.pull) return say('Hands full!'); const a = Math.min(P.x, o.x), b = Math.max(P.x, o.x); if (st.c.T.some(t => t.kind === 'door' && !t.gone && t.up < 0.5 && t.x > a && t.x < b && Math.abs(t.y - P.y) < 200)) return say('The door!'); if (st.show) return; }
    Object.assign(E, { m: 'fly', from: P.who, to: o.who, x0: E.x, y0: E.y, t: 0, T: clamp(d / 640, 0.34, 0.95), h: 60 + d * 0.2 + Math.max(0, P.y - o.y) * 0.25 }); P.cd = 0.35; P.throwT = 0.3; st.n.pass++; Sfx.play('brThrow'); if (st.n.pass < 4) this.say(['Catch!', 'Hup!', 'Yours!'][st.n.pass - 1] || 'Hup!', P.x, P.y - 74, P.who ? '#a8d0ff' : '#ffc0a0', 28);
  },
  loose(st, P) { Object.assign(st.E, { m: 'loose', t: 0, vx: st.dir * 90, vy: -420, last: P ? P.who : -1, who: -1 }); },
  give(st, P) { const E = st.E; E.m = 'held'; E.who = P.who; E.t = 0; P.catchT = 0.3; P.squash = 0.2; Sfx.play('brCatch'); FX.glint(E.x, E.y, '#fff2b0'); },
  egg(st, dt) {
    const E = st.E, c = st.c; E.t += dt; E.glow = Math.max(0, E.glow - dt);
    if (E.m === 'stand') { for (const P of st.H) if (Math.abs(P.x - E.x) < 34 && P.y < E.y + 12 && P.on) { this.give(st, P); st.took = st.t; Sfx.play('brTake'); this.say('Got it!', E.x, E.y - 90, '#ffe27a', 40); FX.ring(E.x, E.y - 30, 90, '#ffe9a0', 5, 0.5); break; } }
    else if (E.m === 'held') { const P = st.H[E.who], u = Math.min(1, E.t / 0.12), X = P.x + P.face * 3, Y = P.y - 57 - (P.catchT > 0 ? Math.sin(P.catchT / 0.3 * 3.14) * -9 : 0) + (P.low ? 38 : 0); E.x += (X - E.x) * u; E.y += (Y - E.y) * u; E.r = Math.sin(P.wk * 0.05) * 0.12; }
    else if (E.m === 'fly') { const o = st.H[E.to], u = Math.min(1, E.t / E.T); if (o.m !== 'run' && o.m !== 'sled' || o.stun > 0) { this.loose(st, st.H[E.from]); return; } E.x = E.x0 + (o.x - E.x0) * u; E.y = E.y0 + (o.y - 57 - E.y0) * u - Math.sin(u * 3.1416) * E.h; E.r += dt * 11; if (u >= 1) this.give(st, o); }
    else if (E.m === 'loose') { E.vy += 1300 * dt; E.x += E.vx * dt; E.y += E.vy * dt; E.r += dt * 8; const g = this.line(st, st.part, E.x) - 14; if (E.y > g && st.part !== 5) { E.y = g; E.vy *= -0.5; } if (E.t > 0.35) { const w = st.H.filter(P => P.m === 'run' && P.stun <= 0 && !P.pull).sort((a, b) => (a.who === E.last ? 1 : 0) - (b.who === E.last ? 1 : 0))[0]; if (w) Object.assign(E, { m: 'fly', from: w.who, to: w.who, x0: E.x, y0: E.y, t: 0, T: clamp(Math.hypot(w.x - E.x, w.y - E.y) / 700, 0.25, 0.9), h: 60 }); else if (E.t > 0.9) { E.vx *= 0.9; E.vy = Math.min(E.vy, 0) - 1300 * dt; } } }
    else if (E.m === 'sled') { const S = st.sl; E.x = S.x + Math.sin(S.rot) * 36 + 46 * Math.cos(S.rot); E.y = S.y - 38 + 46 * Math.sin(S.rot); E.r = S.rot; }
  },

  /* ---------- doors, rocks, spikes, mummies ---------- */
  things(st, dt) {
    const c = st.c, H = st.H, d = st.dir, X0 = Math.min(H[0].x, H[1].x) - 1300, X1 = Math.max(H[0].x, H[1].x) + 1300; for (const s of c.S) if (s.sk) { s.sk += dt; if (s.sk > 0.85 && !s.gone) { s.gone = true; s.ft = 0; this.chips(st, (s.x0 + s.x1) / 2, s.y0 + 10, 8, 0); Sfx.play('brCrumble', 0.8); FX.dust((s.x0 + s.x1) / 2, s.y0, 1, 4, '#e8cf9c'); } } else if (s.gone && s.ft === undefined) s.ft = 0; for (const s of c.S) if (s.gone) s.ft += dt;
    if (c.gate.up < 1 && st.took && st.t - st.took > 0.6) { if (!c.gate.go) { c.gate.go = 1; Sfx.play('brDoor'); } c.gate.up = Math.min(1, c.gate.up + dt / 0.7); }
    for (const t of c.T) {
      if (t.x < X0 || t.x > X1 || t.gone || Math.abs(t.y - H[0].y) > 900) continue; t.t += dt; t.hit = Math.max(0, (t.hit || 0) - dt);
      if (t.kind === 'door') { const L = t.lever, P = H.find(P => P.pull === L), under = H.some(P => P.m === 'run' && Math.abs(P.x - t.x) < 26), past = H.every(P => (P.x - t.x) * d > 24) && st.part === t.part; L.k = approach(L.k, P ? 1 : 0, dt * 5); if (P) { if (!t.snd) { t.snd = 1; Sfx.play('brDoor'); } t.up = Math.min(1, t.up + dt / 0.72); t.hold = 0.35; if (t.up >= 1 && !t.ding) { t.ding = 1; Sfx.play('brDing'); this.say('Go!', t.x, t.y - 170, '#c8f0a0', 34); } } else { t.hold = Math.max(0, (t.hold || 0) - dt); if (past && t.up > 0) { t.done = L.done = true; t.up = Math.max(0, t.up - dt * 4); if (t.up <= 0 && !t.bam) { t.bam = 1; Sfx.play('brThud'); this.boom(st, 0.4); FX.dust(t.x, t.y, -1, 5, '#e8cf9c'); FX.dust(t.x, t.y, 1, 5, '#e8cf9c'); } } else if (t.hold <= 0 && !under && !t.done) { const one = H.some(P => (P.x - t.x) * d > 24); t.up = Math.max(0, t.up - dt / (one ? 9 : 2.6)); /* (slowly while only one of them is through) */ if (t.up <= 0) { t.snd = 0; t.ding = 0; } } } }
      else if (t.kind === 'pillar' && t.st === 1) { t.a = Math.min(1, t.t / 0.6); if (t.a >= 1) { t.st = 2; t.seg.off = false; Sfx.play('brThud'); this.boom(st, 0.9); const e = t.x + t.d * t.w * 0.9; for (const q of [0.2, 0.5, 0.8, 1]) FX.dust(t.x + t.d * t.w * q, t.y, t.d, 4, '#e8cf9c'); this.chips(st, e, t.y - 10, 10, t.d); } }
      else if (t.kind === 'rock') { if (st.B.m !== 'roll' && st.B.m !== 'crawl') continue; const u = (st.t / t.T + t.ph) % 1; t.u = u; if (u < 0.5) t.did = false; if (u > 0.72 && !t.did) { t.did = true; Sfx.play('brThud', 0.6); FX.dust(t.x, t.y, -1, 5, '#e8cf9c'); FX.dust(t.x, t.y, 1, 5, '#e8cf9c'); this.chips(st, t.x, t.y - 16, 8, 0); Cam.kick(0, 4); } if (u > 0.66 && u < 0.76) for (const P of H) if (Math.abs(P.x - t.x) < 36 && P.y > t.y - 130 && this.hurt(st, P, 'Bonk!')) break; }
      else if (t.kind === 'spikes') { const u = (st.t / t.T + t.ph) % 1, up = u > 0.55 ? Math.min(1, (u - 0.55) * 14) : Math.max(0, 1 - u * 12); if (up > 0.6 && !(t.up > 0.6) && Math.abs(H[0].x - t.x) < 700) Sfx.play('brSpike', 0.7); t.up = up; t.warn = u > 0.38 && u < 0.55 ? (u - 0.38) / 0.17 : 0; if (up > 0.6) for (const P of H) if (P.x > t.x0 - 6 && P.x < t.x1 + 6 && P.y > t.y - 36) this.hurt(st, P, 'Ouch!', 260); }
      else if (t.kind === 'coffin' && t.mum && !t.st && H.some(P => (P.x - t.x) * d > -210 && P.y > t.y - 300 && st.part === t.part)) { t.st = 1; t.t = 0; Sfx.play('brLid'); st.mum.push({ x: t.x, y: t.y, vy: -200, vx: 0, t: 0, s: 0.92 + (t.id % 5) * 0.05, id: t.id, d }); this.say(['Eeek!', 'Aaah!', 'Not again!', 'Run!'][t.id % 4], t.x, t.y - 130, '#e8ffd8', 28); Sfx.play('brEek', 0.8 + (t.id % 4) * 0.12); }
    }
    for (const m of st.mum) { m.t += dt; m.vx = approach(m.vx, m.d * (m.t < 0.4 ? 0 : 330), 900 * dt); m.x += m.vx * dt; m.vy += 1500 * dt; m.y += m.vy * dt; const s = this.near(st, m.x, 20).find(s => m.x >= s.x0 && m.x <= s.x1 && s.part === 4), y = s ? this.segY(s, m.x) : null; if (y !== null && m.vy > 0 && m.y >= y && m.y < y + 60 && !m.gone) { m.y = y; m.vy = 0; const X = m.x + m.d * 26, n = this.near(st, X, 20).find(s => X >= s.x0 && X <= s.x1 && s.part === 4); if (!n || n.y0 < y - 20) m.vy = -640; } if (m.x < c.sc.e + 40) { m.gone = 1; m.vx = -300; } } st.mum = st.mum.filter(m => m.t < 14 && m.y < 3500 && Math.abs(m.x - H[0].x) < 1500);
  },
  solved(q) { if (q.door) return q.door.done || q.door.gone; if (q.k === 'rubble') return q.t.gone; if (q.k === 'pillar') return q.t.st === 2; return false; },
};

/* ---------- the boulder, the coffin and the story ---------- */
Object.assign(MODES.boulderrun, {
  ball(st, dt) {
    const B = st.B, c = st.c, H = st.H, r = BRR.r; B.t += dt; B.jaw = Math.max(0, B.jaw - dt * 1.8); B.blink = (B.blink || 0) + dt; const go = (m, o) => Object.assign(B, { m, t: 0 }, o);
    if (B.m === 'shelf') { if (st.took && st.t - st.took > 0.55) { B.eyes = Math.min(1, B.eyes + dt * 3); if (!B.shook) { B.shook = 1; Sfx.play('brWake'); this.boom(st, 0.5); this.say('!', B.x, B.y - 160, '#ffe27a', 60); } if (st.t - st.took > 1.15) go('tip', { vx: 60, vy: 0 }); } return; }
    if (B.m === 'tip') { B.vx = approach(B.vx, 190, 300 * dt); B.x += B.vx * dt; B.a += B.vx / r * dt; if (B.x > c.shelf.x + 96) { B.vy += BRR.g * dt; B.y += B.vy * dt; } const g = 1000 - r; if (B.y >= g) { B.y = g; go('roll', { vx: 60, vy: 0, mood: 'mad', d: 1 }); Sfx.play('brBoom'); this.boom(st, 1.6); this.say('RUN!', (H[0].x + H[1].x) / 2, 860, '#ffe27a', 72); for (let i = 0; i < 6; i++) FX.dust(B.x, 1000, i % 2 ? 1 : -1, 5, '#e8cf9c'); this.chips(st, B.x, 990, 24, 1); } return; }
    if (B.m === 'roll' || B.m === 'crawl') return this.chase(st, B, dt, go);
    if (B.m === 'hop') return this.bounce(st, B, dt, go);
    if (B.m === 'stuck') { const n = H.filter(P => P.x > c.foot.x0 - 60 && P.m === 'run').length; if (n === 2 && B.t > 0.7 || n && B.t > 3.4) go('wake'); return; }
    if (B.m === 'wake') {
      const at = k => B.t - dt < k && B.t >= k, t = B.t; if (at(0.35)) { Sfx.play('brGroan'); st.shake = 0.3; } B.eyes = t > 0.5 ? 1 : 0; for (let i = 0; i < 6; i++) if (at(0.95 + i * 0.13)) { B.legs = i + 1; Sfx.play('brClack', 0.9 + i * 0.07); Cam.kick(2, 2); } if (at(1.75)) { Sfx.play('brUnroll'); this.say('It has LEGS!', c.foot.wall - 330, c.foot.y - 260, '#ffe27a', 46); for (const P of H) P.hot = 1.4; } B.open = clamp((t - 1.75) / 0.5, 0, 1); if (at(2.35)) { Sfx.play('brRoar'); B.jaw = 1; this.boom(st, 1.2); this.chips(st, B.x - 80, B.y, 20, -1); } if (at(2.9)) { Sfx.play('brCrack'); st.crack = 1; }
      if (t > 3.4) { for (const s of c.S) if (s.kind === 'foot' || s.kind === 'stair' && s.x1 > c.foot.x0 - 10) s.gone = true; Sfx.play('brCollapse'); this.boom(st, 1.8); this.chips(st, c.foot.x0 + 220, c.foot.y, 60, 0); st.part = 4; st.dir = -1; H.forEach((P, i) => { P.safe = { x: c.foot.x0 + 40 - i * 60, y: c.tomb.y, s: null }; P.on = null; P.inv = 2; }); go('drop', { vy: 0, vx: -30 }); } return;
    }
    if (B.m === 'drop') { B.vy = Math.min(980, B.vy + BRR.g * dt); B.y += B.vy * dt; B.a += dt * 2.6; const g = c.tomb.y - 96; if (B.y > g) { B.y = g; go('back', { d: -1, vx: 0, a: 0 }); Sfx.play('brBoom'); this.boom(st, 1.5); this.chips(st, B.x, B.y, 30, -1); this.say('Oof!', B.x, B.y - 150, '#c8ffe8', 40); } return; }
    if (B.m === 'back') { if (H.some(P => P.y < c.foot.y + 200) && B.t > 1.7) for (const P of H) if (P.y < c.foot.y + 200 && P.m !== 'lost') this.lost(st, P, 'far'); if (Math.floor(B.t * 7) !== Math.floor((B.t - dt) * 7)) Sfx.play('brClack', 0.5); if (B.t > 2.5) go('crawl', { vx: 0, mood: 'mad' }), Sfx.play('brRoar'), B.jaw = 1; return; }
    if (B.m === 'ledge') { if (Math.floor(B.t / 1.9) !== Math.floor((B.t - dt) / 1.9)) { Sfx.play('brRoar', 0.7); B.jaw = 1; Cam.kick(0, 4); } if (st.tip && B.t > 0.8) go('dive', { x0: B.x, y0: B.y }); return; }
    if (B.m === 'dive') { const u = Math.min(1, B.t / 0.8); B.x = B.x0 + (c.sc.near - B.x0) * u; B.y = B.y0 + (c.sc.low + 340 - B.y0) * u - Math.sin(u * 3.14) * 160 * (1 - u * 0.4); if (u >= 1) go('pit'); return; }
    if (B.m === 'pit') { const low = c.sc.pan[st.lowPan || 0], T = 3, u = (B.t / T) % 1, X = (low.x0 + low.x1) / 2; B.x += (X - B.x) * Math.min(1, dt * 2.5); const base = c.sc.low + 330, up = u > 0.7 ? Math.sin((u - 0.7) / 0.3 * 3.1416) : 0; B.y = base - up * (base - Math.min(low.y0 + 118, base)); if (u > 0.7 && !B.snap) { B.snap = 1; B.jaw = 1; Sfx.play('brSnap'); } if (up > 0.96 && B.snap === 1) { B.snap = 2; low.jolt = 1; Sfx.play('brClang'); this.boom(st, 0.6); this.say('Snap!', X, low.y0 + 60, '#ffb09a', 34); } if (u < 0.6) B.snap = 0; return; }
    if (B.m === 'slide' || B.m === 'low' || B.m === 'leap') return this.after(st, B, dt, go);
    if (B.m === 'late') { if (B.t < 0.95) return; if (!B.out) { B.out = 1; Object.assign(B, { x: c.end - 40, y: c.out.y - r, vx: 780, vy: -430 }); Sfx.play('brBoom'); this.boom(st, 1.2); this.chips(st, c.end + 30, c.out.y - 90, 30, 1); } B.vy += 900 * dt; B.x += B.vx * dt; B.y += B.vy * dt; B.a += B.vx / r * dt; const g = c.dune(B.x) - r; if (B.y > g && B.vy > 0) { B.y = g; B.n = (B.n || 0) + 1; if (B.vy > 200) { Sfx.play('brBoom', 0.9); this.boom(st, 1.2); for (let i = 0; i < 5; i++) FX.dust(B.x, g + r, i % 2 ? 1 : -1, 6, '#f4cf8a'); } B.vy = B.n > 2 ? 0 : -B.vy * 0.36; } const stop = c.out.edge - 960; if (B.n) { const left = stop - B.x; B.vx = Math.min(B.vx, Math.max(0, left * 1.5)); if (left < 14) go('unroll', { y: c.dune(B.x) - r, y0: c.dune(B.x) - r, d: 1 }); } return; }
    if (B.m === 'unroll') { const t = B.t; for (let i = 0; i < 6; i++) if (t - dt < i * 0.1 && t >= i * 0.1) { B.legs = i + 1; Sfx.play('brClack', 0.9 + i * 0.07); } B.open = clamp((t - 0.55) / 0.45, 0, 1); B.a *= 1 - Math.min(1, dt * 6); B.y = B.y0 + (c.dune(B.x) - 96 - B.y0) * B.open; if (t > 1.25) { go('loom'); Sfx.play('brRoar'); B.jaw = 1; this.boom(st, 1); } return; }
    if (B.m === 'loom') { const stop = Math.min(c.out.edge - 420, Math.min(H[0].x, H[1].x) - 250), v = B.x < stop ? 120 : 0; B.vx = v; B.x += v * dt; B.walk = (B.walk || 0) + v * dt; B.y = c.dune(B.x) - 96; if (Math.floor(B.t / 2.3) !== Math.floor((B.t - dt) / 2.3) && !st.hatch) { Sfx.play('brRoar', 0.6); B.jaw = 0.8; } if (B.t > 0.7) st.show = true; return; }
  },
  // rolling (or crawling) after the last of them
  chase(st, B, dt, go) {
    const c = st.c, H = st.H, r = BRR.r, d = B.d, crawl = B.m === 'crawl', part = crawl ? 4 : 2, run = H.filter(P => P.m === 'run'); if (B.back > 0) { B.back -= dt; B.vx *= 1 - Math.min(1, dt * 2.4); B.x += B.vx * dt; B.a += B.vx / r * dt; B.y = this.line(st, part, B.x) - (crawl ? 96 : r); B.walk = (B.walk || 0) + B.vx * dt; if (B.back <= 0) { B.look = ''; B.pause = Math.max(B.pause || 0, clamp((st.help - 1) * 0.3, 0, 3)); } return; }
    const last = run.length ? Math.min(...run.map(P => P.x * d)) : B.x * d + 500, D = last - B.x * d - r; let v = D > 660 ? 640 : D > 480 ? 335 : D > 210 ? 238 : D > 90 ? 160 : 118; if (c.O.some(q => q.part === st.part && !this.solved(q) && (q.door || ['rubble', 'pillar', 'high', 'wide'].includes(q.k)) && (q.near - last * d) * d > -40 && (q.near - B.x) * d > 0 && (q.near - B.x) * d < 900)) v *= 0.84; if (st.help > 3) v *= 0.86; if (B.t < 1) v *= B.t; if (B.pause > 0) { B.pause -= dt; v = 0; }
    B.vx = approach(B.vx, v * d, 900 * dt); B.x += B.vx * dt; B.a += B.vx / r * dt; B.walk = (B.walk || 0) + Math.abs(B.vx) * dt; const g = this.line(st, part, B.x) - (crawl ? 96 : r); B.y += clamp(g - B.y, -520 * dt, 760 * dt); B.near = D; const f = B.x + d * r * 0.86;
    if (Math.floor(B.walk / 105) !== Math.floor((B.walk - Math.abs(B.vx) * dt) / 105)) { Sfx.play(crawl ? 'brStep' : 'brRoll', clamp(1.1 - Math.max(0, D) / 700, 0.25, 1)); st.shake = Math.max(st.shake, clamp(0.36 - D / 1500, 0.05, 0.36)); FX.dust(B.x - d * 30, g + (crawl ? 96 : r), -d, 3, '#e8cf9c'); if (Math.random() < 0.6) st.dust.push({ x: B.x + d * (100 + Math.random() * 700), y: g - 200, t: 0 }); }
    // whatever stands in its way
    for (const t of this.around(st, f, 40)) { if (t.gone || t.part !== part || t.kind === 'winch' || t.kind === 'lever' && t.door && !t.door.done && !t.door.gone || (t.x - f) * d > 0) continue; t.gone = true; if (t.kind === 'door' || t.kind === 'gate') { const shut = t.up < 0.7; if (shut) { B.pause = crawl ? 0.7 : 0.4; B.vx *= -0.2; B.jaw = 1; } t.done = true; Sfx.play(crawl ? 'brCrunch' : 'brSmash'); this.boom(st, shut ? 1 : 0.5); this.chips(st, t.x, t.y - 80, 26, d); FX.smoke(t.x, t.y - 60, 9, 'rgba(232,206,156,0.7)', 24); } else if (t.kind === 'pillar' && t.seg) { (st.wait = st.wait || []).push({ t: 0.35, f: () => { t.seg.gone = true; this.chips(st, (t.seg.x0 + t.seg.x1) / 2, t.y, 18, 0); } }); } else if (t.kind !== 'rock' && t.kind !== 'spikes') { this.chips(st, t.x, t.y - 40, 9, d); Sfx.play('brSmash', 0.5); } }
    for (const s of c.S) if (s.part === part && s.kind === 'crumb' && !s.sk && !s.gone && (s.x0 - f) * d < 0 && (s.x1 - f) * d < 0) s.sk = 0.4; for (const w of st.wait || []) { w.t -= dt; if (w.t <= 0 && !w.did) { w.did = 1; w.f(); } }
    for (const P of H) if (P.m === 'run' && (P.x - B.x) * d < r * 0.84 + 6 && (P.x - B.x) * d > -r - 60 && P.y > B.y - r * 0.7) { if (crawl) B.jaw = 1; this.squish(st, P); if (P.inv > 0 && P.m === 'run') P.x = Math.max(P.x * d, B.x * d + r * 0.86 + 6) * d; }
    // Nobody stays behind it: from there one hero alone can't pass the long gaps and high steps
    for (const P of H) { P.rear = P.m === 'run' && (P.x - B.x) * d <= -r - 60 ? (P.rear || 0) + dt : 0; if (P.rear > 0.4) { P.rear = 0; this.lost(st, P, 'far'); } }
    if (!crawl && B.x > c.stair.x0 - 20) { go('hop', { h: null }); return; } if (crawl && B.x < c.sc.e + 150) { go('ledge', { vx: 0 }); Sfx.play('brRoar'); B.jaw = 1; }
  },
  // down the stairs in great bounces: it flies over their heads
  bounce(st, B, dt, go) {
    const c = st.c, r = BRR.r, f = c.foot, L = x => x > c.stair.x1 ? f.y : c.stair.y0 + (x - c.stair.x0) * (c.stair.y1 - c.stair.y0) / (c.stair.x1 - c.stair.x0); if (!B.h) { const x1 = Math.min(B.x + (B.x < c.stair.x0 + 60 ? 420 : 600), f.wall - r + 34), last = x1 >= f.wall - r + 33; B.h = { x0: B.x, y0: B.y, x1, y1: L(x1) - r, T: Math.max(0.42, (x1 - B.x) / 640), last }; B.t = 0; Sfx.play('brWhoosh', 0.8); }
    const h = B.h, u = Math.min(1, B.t / h.T); B.x = h.x0 + (h.x1 - h.x0) * u; B.y = h.y0 + (h.y1 - h.y0) * u - Math.sin(u * 3.1416) * (h.last ? 90 : 215); B.a += 640 / r * dt; B.u = u;
    if (u >= 1) { const g = B.y + r; Sfx.play('brBoom'); this.boom(st, 1.3); for (let i = 0; i < 6; i++) FX.dust(B.x, g, i % 2 ? 1 : -1, 5, '#cfd4e8'); this.chips(st, B.x, g - 10, 14, 1); FX.ring(B.x, g - 10, 130, '#fff0d0', 5, 0.35); st.marks.push({ x: B.x, y: g }); for (const P of st.H) if (Math.abs(P.x - B.x) < r * 0.8 && P.y > B.y - 40 && P.m === 'run') { this.squish(st, P); }
      B.h = null; if (h.last) { go('stuck', { vx: 0 }); B.eyes = 0; Sfx.play('brCollapse', 0.7); this.boom(st, 1.7); this.say('CRASH!', B.x - 120, B.y - 190, '#ffe27a', 60); this.chips(st, B.x + 80, B.y, 40, -1); FX.smoke(B.x, B.y, 14, 'rgba(214,216,232,0.7)', 34); } }
  },
  // on the coffin's track: behind them, below them, and once right over them
  after(st, B, dt, go) {
    const c = st.c, S = st.sl, r = BRR.r, wait = S.m === 'lost', T = x => c.track(x); if (S.m === 'air' || S.m === 'skid') { go('late', { out: 0, n: 0 }); return; } if (wait) B.t -= dt; B.a += 700 / r * dt;
    if (B.m === 'slide') { const want = wait ? 760 : S.v < 520 ? 215 : 300 + 90 * Math.sin(st.t * 0.9); B.g += clamp(want - B.g, -170 * dt, 240 * dt); B.x = S.x - B.g; const gap = c.O.find(q => (q.k === 'hop' && !q.t || q.k === 'big') && B.x > q.near && B.x < q.far), hop = gap ? Math.sin((B.x - gap.near) / (gap.far - gap.near) * 3.1416) * 90 : 0; B.y = T(B.x) - r - hop; if (Math.floor(st.t * 5) !== Math.floor((st.t - dt) * 5) && !wait) { Sfx.play('brRoll', 0.7); st.shake = Math.max(st.shake, 0.16); FX.sparks(B.x, B.y + r, 3, '#ffd27a'); } if (S.x > c.fork && !B.forked && !wait) { B.forked = 1; go('low', { g0: B.g }); Sfx.play('brCrunch'); this.chips(st, B.x, B.y + r, 26, 1); this.say('Whoa!', B.x, B.y - 170, '#c8ffe8', 34); } return; }
    if (B.m === 'low') { const u = clamp(B.t / 1.5, 0, 1), e = u * u * (3 - 2 * u); B.g = B.g0 - e * (B.g0 + 330) - Math.sin(B.t * 1.3) * 30 * u; B.x = S.x - B.g; B.y = T(B.x) - r + 330 * Math.min(1, B.t / 0.55) ** 1.5; if (B.t > 1.4 && c.leap - S.x < S.vx * 0.56 && !wait) { go('leap', { g0: B.g }); Sfx.play('brWhoosh'); Sfx.play('brRoar', 0.8); B.jaw = 1; } return; }
    const u = Math.min(1, B.t / 1.12); B.g = B.g0 + (330 - B.g0) * u; B.x = S.x - B.g; B.y = T(B.x) - r + 330 * (1 - u) - Math.sin(u * 3.1416) * 262; if (u > 0.2 && !B.broke) { B.broke = 1; this.chips(st, S.x + 250, T(S.x + 250), 30, -1); Sfx.play('brSmash'); this.boom(st, 0.9); } if (u > 0.44 && u < 0.56 && !B.over) { B.over = 1; for (const P of st.H) if (!P.low) this.bonk(st, P); if (st.H.every(P => P.low)) this.say('Phew!', S.x, S.y - 90, '#c8f0a0', 32); } if (u >= 1) { go('slide', { g: 330 }); Sfx.play('brBoom'); this.boom(st, 1); this.chips(st, B.x, B.y + r, 16, 1); }
  },

  /* ---------- the coffin ---------- */
  inSled(st, P, i, jump, act, dt) {
    const S = st.sl; if (!S) return; P.stun = Math.max(0, P.stun - dt); if (P.stun > 0) { i = {}; jump = act = false; } P.low = !!i.down; P.hopA = Math.max(0, (P.hopA || 0) - dt); if (P.enter > 0) { P.enter -= dt * 1.8; const u = 1 - Math.max(0, P.enter), q = this.seatAt(S, P); P.x = P.x0 + (q[0] - P.x0) * u; P.y = P.y0 + (q[1] - P.y0) * u - Math.sin(u * 3.14) * 70; return; }
    if (S.m === 'go') {
      if (jump) { P.hopA = 0.25; if (S.on || S.coy > 0) { Object.assign(S, { vy: Math.min(0, S.slope * S.vx * 0.5) - BRR.hop, on: false, coy: 0, hopT: 0, hopBy: P.who, big: false }); Sfx.play('brHop'); if (this.eased(S) > 3) { S.big = true; S.vy = -BRR.big; Sfx.play('brBig'); } } else if (!S.big && S.hopT < 0.34 + this.eased(S) * 0.1 && S.hopBy !== P.who && S.hopBy >= 0) { S.big = true; S.vy = -BRR.big + S.hopT * 320; st.n.big++; Sfx.play('brBig'); if (st.t - (S.said || -9) > 2) { S.said = st.t; this.say('BIG HOP!', S.x + 60, S.y - 200, '#ffe27a', 40); } FX.dust(S.x, S.y, -1, 6, '#e8cf9c'); } }
      if (act && P.cd <= 0) { P.cd = 0.34; P.kick = 0.24; S.v = Math.min(790, S.v + 38); Sfx.play('brSwing'); if (S.on) FX.sparks(S.x - 40, S.y, 4, '#ffd27a'); }
    }
    const q = this.seatAt(S, P); P.x = q[0]; P.y = q[1]; P.face = 1; P.vx = S.vx; P.vy = S.vy; P.on = null;
  },
  // how often they have just missed the gap ahead: each time there is more time to jump
  eased(S) { return S.gap !== undefined && S.x > S.gap - 440 && S.x < S.gap + 460 ? Math.min(4, S.miss || 0) : 0; },
  seatAt(S, P) { const f = P.seat ? 4 : -46, c = Math.cos(S.rot), s = Math.sin(S.rot); return [S.x + f * c + 21 * s, S.y + f * s - 21 * c]; },
  bonk(st, P) { if (P.stun > 0 || P.inv > 0) return; P.stun = 0.7; P.inv = 1.2; st.n.bonk++; Sfx.play('brBonk'); this.say('Bonk!', P.x, P.y - 60, '#ffe27a', 34); FX.hit(P.x + 8, P.y - 34, { k: 0.9, col: '#ffe9b0' }); st.sl.v *= 0.8; Cam.kick(-6, 2); rumble(P.who, 0.5, 0.5, 160); },
  sled(st, S, dt) {
    const c = st.c; S.t += dt; S.hopT += dt; S.coy = Math.max(0, S.coy - dt); const sl = x => (c.track(x + 10) - c.track(x - 10)) / 20;
    if (S.m === 'wait') { S.y = c.track(S.x); S.rot = Math.atan(sl(S.x)); if (S.t > 1 && st.H.every(P => P.m === 'sled' && !(P.enter > 0))) { S.m = 'go'; S.v = 160; st.part = 6; st.dir = 1; Sfx.play('brWhoosh'); this.say('Hold on!', S.x, S.y - 110, '#ffe27a', 44); Object.assign(st.B, { m: 'slide', g: 900, t: 0, open: 0, legs: 0, mood: 'mad', eyes: 1, d: 1, forked: 0 }); } return; }
    if (S.m === 'lost') { S.vy += 1300 * dt; S.y += S.vy * dt; S.x += S.vx * dt * 0.5; S.rot += dt * 2.4; if (S.t > 0.75) { const g = S.gap; Object.assign(S, { m: 'go', x: g - 430, v: 480, on: true, vy: 0, coy: 0, rot: 0, t: 0 }); for (const P of st.H) { P.inv = 1.4; P.stun = 0; } S.y = c.track(S.x); st.B.g = Math.max(st.B.g, 700); st.fade = 1; Sfx.play('brPop'); } return; }
    if (S.m === 'air') { S.vy += 900 * dt; S.x += S.vx * dt; S.y += S.vy * dt; S.rot += (Math.atan2(S.vy, S.vx) * 0.7 - S.rot) * Math.min(1, dt * 4); const g = c.dune(S.x); if (S.x > c.out.x + 480 && S.y >= g && S.vy > 0) { S.y = g; S.m = 'skid'; S.t = 0; S.v0 = S.vx; S.xs = S.x; Sfx.play('brSand'); this.boom(st, 1); for (let i = 0; i < 6; i++) FX.dust(S.x, g, i % 2 ? 1 : -1, 6, '#f4cf8a'); } return; }
    if (S.m === 'skid') { const end = c.out.edge - 30, L = end - S.xs, v = Math.max(26, S.v0 * Math.sqrt(Math.max(0, 1 - (S.x - S.xs) / L))); S.vx = v; S.x += v * dt; S.y = c.dune(S.x); S.rot = Math.atan((c.dune(S.x + 10) - c.dune(S.x - 10)) / 20) * 0.9 + Math.sin(S.t * 14) * 0.02 * v / 600; if (Math.random() < dt * 60 * v / 600) FX.dust(S.x - 40, S.y, -1, 2, '#f4cf8a'); if (S.x >= end - 2) { S.x = end; S.m = 'stop'; S.t = 0; Sfx.play('brCreak'); st.part = 7; st.H.forEach((P, k) => { Object.assign(P, { m: 'run', t: 0, vy: -500, u: -300 - (P.seat ? 0 : 90), vx: -300, on: null, low: false, cut: true, stun: 0, inv: 1, face: -1 }); P.y -= 10; }); Object.assign(st.E, { m: 'held', who: st.H[0].seat ? 1 : 0, t: 0 }); } return; }
    if (S.m === 'stop') { S.vx = 0; S.rot = 0.12 + 0.07 * Math.sin(S.t * 2.2) * Math.exp(-S.t * 0.2) + clamp(S.t * 0.02, 0, 0.1); return; }
    // on its way down
    const m = sl(S.x), R = c.R, onR = x => R.some(r => x >= r[0] - 8 && x <= r[1] + 8); S.slope = m; const tv = BRR.sled * (1 + clamp(m, -0.5, 1.4) * 0.24); S.v += clamp(tv - S.v, -160 * dt, (S.t < 2 ? 520 : 300) * dt); if (S.on) S.vx = S.v / Math.sqrt(1 + m * m); S.x += S.vx * dt; const y = c.track(S.x);
    if (S.on) { if (onR(S.x)) { S.y = y; S.vy = m * S.vx; S.rot += (Math.atan(m) - S.rot) * Math.min(1, dt * 16); if (Math.random() < dt * 20) FX.sparks(S.x - 44, S.y + 2, 1, '#ffd27a'); } else { S.on = false; S.coy = 0.09 + this.eased(S) * 0.05; S.hopBy = -1; S.vy = m * S.vx; } }
    else { S.vy += 1500 * dt; S.y += S.vy * dt; S.rot += (clamp(Math.atan2(S.vy, S.vx) * 0.6, -0.5, 0.7) - S.rot) * Math.min(1, dt * 7); if (onR(S.x) && S.y >= y && S.vy > m * S.vx - 60) { if (S.y - y < 46 + this.eased(S) * 12) { S.on = true; S.y = y; S.big = false; S.hopBy = -1; S.v = Math.max(S.v, S.vx); if (S.vy > 330) { Sfx.play('brClang', 0.7); Cam.kick(0, 5); FX.sparks(S.x, y, 10, '#ffd27a'); } } else this.spilt(st, S); } else if (S.y > y + 170) this.spilt(st, S); }
    if (S.x >= c.end) { Object.assign(S, { m: 'air', t: 0, vx: 700, vy: -520, on: false }); st.slow = 0.35; Sfx.play('brSmash'); Sfx.play('brFanfare'); this.boom(st, 1.5); this.chips(st, c.end + 20, S.y - 60, 60, 1); this.say('OUT!', S.x + 160, S.y - 190, '#ffe27a', 76); st.outT = st.t; hitStop(0.05); return; }
    for (const t of c.T) { if (t.part !== 6 || t.st || Math.abs(t.x - S.x) > 90) continue; if (t.kind === 'lump') { if (Math.abs(t.x - S.x) < 40 && S.y > t.y - 26) { t.st = 1; S.v = Math.min(S.v, 380); S.on = false; S.vy = -190; S.hopBy = -1; S.big = true; for (const P of st.H) this.bonk(st, P); this.chips(st, t.x, t.y - 16, 16, 1); Sfx.play('brSmash', 0.8); } } else if (t.kind === 'hang') for (const P of st.H) { const Y = c.track(P.x); if (P.x > t.x0 && P.x < t.x1 && S.y > Y - 230 && (!P.low || S.y < Y - 44)) this.bonk(st, P); } }
  },
  spilt(st, S) { const g = st.c.O.filter(q => (q.k === 'hop' && !q.t || q.k === 'big') && q.near < S.x + 60).pop(); S.m = 'lost'; S.t = 0; const x = g ? g.near : S.x; S.miss = S.gap === x ? S.miss + 1 : 1; S.gap = x; st.n.fall++; G.falls++; Sfx.play('brWhoops'); this.say('Whoops!', S.x, S.y - 90, '#ffe27a', 40); },

  /* ---------- the story ---------- */
  story(st, dt) {
    const c = st.c, H = st.H, E = st.E, B = st.B, sc = c.sc; st.fade = Math.max(0, st.fade - dt * 2.4); if (st.took && st.part === 1) { st.part = 2; HUD.chapter('Rolling Boulder Run', 'Throw the egg to each other!'); }
    if (st.part === 2 && H.some(P => P.x > c.stair.x0 + 30)) { st.part = 3; HUD.chapter('The Great Stair', 'Watch the shadow!'); } if (st.part === 4 && !st.told.tomb && B.m === 'back' && B.t > 0.8) { st.told.tomb = 1; HUD.chapter('The Old Tombs', 'It is a beetle! Run!'); }
    if (st.part === 4 && H.some(P => P.x < sc.e - 8 && P.y < sc.y + 60)) { st.part = 5; HUD.chapter('The Golden Scales', 'One on each side'); }
    if (st.part === 5) {
      const [a, b] = sc.pan, on = s => H.find(P => P.on === s && P.m === 'run'), dy = (s, y, v) => { const was = s.y0; s.jolt = Math.max(0, (s.jolt || 0) - dt * 2.4); s.y0 = s.y1 = approach(s.y0, y, v * dt); s.v = (s.y0 - was) / dt; };
      if (st.tip === 0) { if (on(a) && on(b)) { st.tip = 1; st.pans = [on(a).who === 0, on(a).who === 1]; Sfx.play('brClunk'); this.boom(st, 0.5); } }
      if (st.tip === 1) { const who = E.m === 'held' ? E.who : E.m === 'fly' ? E.to : -1; if (who >= 0) { st.lowPan = st.pans[who] ? 0 : 1; } const lo = sc.pan[st.lowPan || 0], hi = sc.pan[1 - (st.lowPan || 0)]; dy(lo, sc.low, 170); dy(hi, sc.top, 230); if (Math.abs(lo.v) > 20 && Math.floor(st.t * 6) !== Math.floor((st.t - dt) * 6)) Sfx.play('brChain', 0.7); const P = H.find(P => P.on === sc.lap); if (P) { P.up5 = true; st.tip = 2; st.lowPan = st.pans[P.who] ? 1 : 0; Sfx.play('brDing'); } }
      if (st.tip === 2) { const W = sc.winch, P = H.find(P => P.pull === W), lo = sc.pan[st.lowPan]; W.on = !!P; W.k += P ? dt * 5 : 0; if (P && lo.y0 > sc.top) { dy(lo, sc.top, 205); if (Math.floor(st.t * 8) !== Math.floor((st.t - dt) * 8)) Sfx.play('brChain'); } else lo.v = 0; lo.jolt = Math.max(0, (lo.jolt || 0) - dt * 2.4); for (const Q of H) if (Q.on === sc.lap) Q.up5 = true; if (H.every(P => P.on === sc.lap) && lo.y0 <= sc.top + 4) { st.tip = 3; st.t3 = st.t; Sfx.play('brDoor'); Sfx.play('brPurr'); this.say('Meow!', sc.mid, sc.top - 330, '#c8ffe8', 40); } }
      if (st.tip === 1 || st.tip === 2) for (const P of H) this.astray(st, P, dt);
      if (st.tip === 3) { st.mouth = clamp((st.t - st.t3) / 0.7, 0, 1); if (st.mouth >= 1 && !st.sl) { st.sl = { m: 'wait', t: 0, x: sc.mid - 10, y: sc.top, vx: 0, vy: 0, v: 0, on: true, rot: 0, slope: 0, coy: 0, hopT: 9, hopBy: -1, big: false }; const f = H[0].x > H[1].x ? 0 : 1; H.forEach(P => { Object.assign(P, { m: 'sled', t: 0, seat: P.who === f ? 1 : 0, enter: 1, x0: P.x, y0: P.y, on: null, low: false, stun: 0, inv: 0 }); }); Sfx.play('jump'); E.m = 'sled'; HUD.chapter('The Coffin Ride', 'Jump together for a big hop!'); } }
    }
    if (st.show && !st.hatched) { const two = H.every(P => P.lift && P.m === 'run' && P.on), one = H.some(P => P.lift && P.on), near = Math.abs(H[0].x - H[1].x) < 110; st.hatch = clamp(st.hatch + (two && near ? dt / 1.5 : one && near && st.hatch < 0.3 ? dt / 4 : -dt / 3), 0, 1); if (two && near && Math.floor(st.t * 7) !== Math.floor((st.t - dt) * 7)) { Sfx.play('brCrackle', 0.8 + st.hatch * 0.5); FX.sparks(E.x, E.y, 3, '#fff0a0'); } if (st.hatch >= 1) { st.hatched = st.t; st.q = 0; E.m = 'hatch'; E.t = 0; H.forEach(P => { P.m = 'show'; P.t = 0; P.lift = 0; P.x0 = P.x; P.y0 = P.y; }); B.m = 'soft'; B.t = 0; Sfx.play('brHatch'); } }
    if (st.hatched) this.finale(st, dt); else for (const P of H) if (st.part === 7 && P.m === 'run' && ['late', 'unroll', 'loom'].includes(B.m)) P.x = clamp(P.x, c.out.edge - 560, c.out.edge - 16);
    if (st.lift5) return; const show = H.every(P => P.lift && P.on) && st.show; if (E.m === 'held' && show) { E.x += ((H[0].x + H[1].x) / 2 - E.x) * Math.min(1, dt * 8); E.y += (Math.min(H[0].y, H[1].y) - 74 - E.y) * Math.min(1, dt * 8); }
  },
  finale(st, dt) {
    const E = st.E, B = st.B, H = st.H, c = st.c, was = st.q; st.q += dt; const t = st.q, at = k => was < k && t >= k; if (t < 1.1) { E.crack = t / 1.1; if (Math.random() < dt * 20) FX.sparks(E.x, E.y, 2, '#fff0a0'); }
    if (at(1.1)) { E.open = 1; Sfx.play('brPeep'); Sfx.play('brDing'); FX.ring(E.x, E.y, 170, '#fff2b0', 7, 0.6); this.say('Peep!', E.x, E.y - 80, '#ffe27a', 46); this.chips(st, E.x, E.y, 10, 0); B.mood = 'soft'; Cam.punch(0.03); for (const P of H) P.hot = 9; } if (at(1.9)) { Sfx.play('brAww'); B.mood = 'love'; } if (t > 1.9 && t < 4.4 && Math.random() < dt * 7) st.bits.push({ heart: 1, x: B.x + 150 + Math.random() * 90, y: B.y - 80, vx: (Math.random() - 0.5) * 40, vy: -120, a: 0, w: 0, t: 0, life: 1.2, s: 0.8 + Math.random() * 0.6, k: 0 }); if (at(2.4)) Sfx.play('brPeep', 1.15);
    // it lowers its head, and they climb on
    if (t > 2.3 && t < 3.6) { const X = Math.min(H[0].x, H[1].x) - 215; B.x += clamp(X - B.x, -200 * dt, 200 * dt); B.walk = (B.walk || 0) + 100 * dt; } B.bow = clamp((t - 2.8) / 0.6, 0, 1) - clamp((t - 4.9) / 0.5, 0, 1); const fly = Math.max(0, t - 5.1); if (at(3.6)) { Sfx.play('jump'); for (const P of H) { P.x0 = P.x; P.y0 = P.y; } } if (at(4.5)) { Sfx.play('brWings'); this.boom(st, 0.6); } B.wing = clamp((t - 4.5) / 0.5, 0, 1); if (at(5.1)) { Sfx.play('brFanfare'); st.lift5 = 1; B.y0 = B.y; B.x0 = B.x; for (let i = 0; i < 7; i++) FX.dust(B.x, B.y + 96, i % 2 ? 1 : -1, 7, '#f4cf8a'); }
    if (fly > 0) { B.m = 'fly'; B.y = B.y0 - 210 * Math.min(1, fly / 1.2) ** 1.5 - Math.max(0, fly - 1) * 40 + Math.sin(fly * 3) * 14; B.x = B.x0 + 190 * fly * fly * (fly < 1.4 ? 1 : 1.4 / fly) * 1.25; B.rot = -0.12 * Math.min(1, fly); if (Math.random() < dt * 18) confetti(B.x - 420 + Math.random() * 840, B.y - 340); } else B.y = c.dune(B.x) - 96 + (B.bow || 0) * 8;
    H.forEach((P, k) => { const o = P.x0 < H[1 - k].x0 || P.x0 === H[1 - k].x0 && k ? 0 : 1, X = B.x + (o ? 62 : -6), Y = B.y - 108 + (o ? 6 : 0) - (B.wing || 0) * (o ? 20 : 34); if (t > 3.6) { const u = clamp((t - 3.6 - (o ? 0 : 0.2)) / 0.6, 0, 1); P.x = P.x0 + (X - P.x0) * u; P.y = P.y0 + (Y - P.y0) * u - Math.sin(u * 3.14) * 90 * (u < 1 ? 1 : 0); P.ride = u >= 1; } P.face = t < 3.6 ? (t < 1.9 ? Math.sign(E.x - P.x) || 1 : -1) : 1; P.vx = 0; P.vy = 0; });
    if (E.open) { if (t < 3.9) { E.y += Math.sin(st.t * 9) * 0.3; } const u = clamp((t - 3.9) / 0.5, 0, 1); if (at(3.9)) { E.x0 = E.x; E.y0 = E.y; } if (t >= 3.9) { const X = B.x + 176, Y = B.y - 78 + (B.bow || 0) * 40; E.x = E.x0 + (X - E.x0) * u; E.y = E.y0 + (Y - E.y0) * u - Math.sin(u * 3.14) * 80; } }
    if (t > 8.6 && !st.done) { st.done = true; G.level.goal = { x: B.x, y: B.y - 60 }; levelClear(); }
  },

  /* ---------- the camera ---------- */
  look(st, dt) {
    const c = st.c, H = st.H, B = st.B, S = st.sl, d = st.dir, X = H.map(P => P.m === 'lost' ? P.tx : P.x), Y = H.map(P => P.m === 'lost' ? P.ty : P.y), lo = Math.min(...X), hi = Math.max(...X), m = (lo + hi) / 2, my = (Y[0] + Y[1]) / 2; let x0, y0, w, k = 3.6, kz = 2.2;
    if (st.part === 1 || !st.took || st.t - st.took < 1.6 && st.part < 3) { w = 1400; x0 = 30 + clamp(lo - 300, 0, 260) * 0.5; y0 = 1000 - w * BRR.hw * 0.86; if (st.took) { const u = clamp((st.t - st.took - 0.5) * 2, 0, 1); x0 = x0 * (1 - u) + 20 * u; } }
    else if (S && S.m !== 'stop') { if (S.m === 'air' || S.m === 'skid') { const a = S.m === 'air' ? 1 : clamp(1 - S.t / 1.6, 0, 1); w = 1180 + 420 * a; x0 = S.x - w * (0.4 + 0.12 * (1 - a)); y0 = S.y - w * BRR.hw * (0.44 + 0.2 * (1 - a)); k = 4.4; } else if (S.m === 'wait') { w = 900; x0 = c.sc.mid - 450; y0 = S.y - 330; } else { w = 1240; x0 = S.x - 400; const y = S.m === 'lost' ? S.y - 60 : c.track(S.x + 170); y0 = (y + Math.min(S.y, y + 40)) / 2 - w * BRR.hw * 0.62 + (B.m === 'low' || B.m === 'leap' ? 70 : 0); k = 6; } }
    else if (st.part === 7) { const L = Math.min(lo - 90, ['loom', 'soft', 'fly'].includes(B.m) ? B.x - 210 : lo - 330), R = c.out.edge + 260; w = clamp(R - L, 980, 1500); x0 = R - w; y0 = c.out.flat - w * BRR.hw * 0.8; if (B.m === 'unroll' || B.m === 'late') { x0 = Math.min(x0, c.out.edge - 1060); w = 1330; y0 = c.out.flat - w * BRR.hw * 0.78; } if (st.hatched) { const t = st.q; if (t < 2.2) { w = 860; x0 = (B.x + 220 + m) / 2 - 430; y0 = c.out.flat - w * BRR.hw * 0.8; } else if (st.lift5) { w = 1240; x0 = B.x - 560; y0 = B.y - w * BRR.hw * 0.52; k = 4; } } }
    else if (st.part === 5) { const s = c.sc; if (st.tip) { w = 1380; x0 = s.mid - 690; y0 = s.top - 300; } else { w = 1120; x0 = Math.min(s.mid - 470, lo - 200); y0 = s.y - w * BRR.hw * 0.7; } }
    else if (['stuck', 'wake'].includes(B.m)) { w = 940; x0 = Math.min(c.foot.wall - w + 70, lo - 130); y0 = c.foot.y - w * BRR.hw * 0.8; }
    else if (B.m === 'drop' || st.part === 4 && my < c.tomb.y - 260) { w = 1000; x0 = Math.min(m - 560, c.foot.wall - 940); k = 6; y0 = my - w * BRR.hw * 0.5 + clamp(H.reduce((a, P) => a + (P.m === 'run' && !P.on ? P.vy : 0), 0) / 2, 0, 1400) / k; } // (the picture falls as fast as they do)
    else { const back = st.part === 3 ? 300 : 330, ahead = st.part === 3 ? 560 : 430, a = d > 0 ? lo - back : lo - ahead, b = d > 0 ? hi + ahead : hi + back; const A = d > 0 && B.m === 'roll' ? Math.max(a - 170, Math.min(a, B.x - 70)) : a, Bb = d < 0 && B.m === 'crawl' ? Math.min(b + 170, Math.max(b, B.x + 90)) : b; w = clamp(Bb - A, 930, 1560); x0 = Bb - A > 1560 ? m - w / 2 : A; const g = this.line(st, st.part, m), up = Math.min(Y[0], Y[1]); y0 = st.part === 3 ? my - w * BRR.hw * 0.52 : g - w * BRR.hw * 0.76; y0 = Math.min(y0, up - 130); if (B.m === 'back' && B.t < 1.5) { x0 = Math.min(m - 420, c.foot.wall - 980); w = 1010; } }
    if (st.part <= 4 && st.part > 1) y0 += 0; const h = w * BRR.hw, q = st.box; x0 = Math.max(0, x0);
    if (!q) st.box = { x: x0, y: y0, w, h }; else { const e = 1 - Math.exp(-dt * k), ez = 1 - Math.exp(-dt * kz), nw = q.w + (w - q.w) * ez, nh = nw * BRR.hw, vx = S && S.m === 'go' ? S.vx * dt * 0.8 : S && S.m === 'air' ? S.vx * dt * st.slow * 0.8 : 0, vy = S && S.m === 'go' && S.on ? S.vy * dt * 0.8 : 0, cx = q.x + q.w / 2, cy = q.y + q.h / 2; st.box = { x: cx + (x0 + w / 2 - cx) * e + vx - nw / 2, y: cy + (y0 + h / 2 - cy) * e + vy - nh / 2, w: nw, h: nh }; }
    const s = reduceMotion ? 0 : st.shake * 7, b = st.box; Cam.shot = { x: Math.max(0, b.x + Math.sin(st.t * 61) * s), y: b.y + Math.sin(st.t * 73 + 1) * s, w: b.w, h: b.h, t: 1 };
  },
});

/* ---------- the places: which one stands behind which part. Their pictures: boulder-places.js, boulder-art.js, boulder-cast.js ---------- */
Object.assign(MODES.boulderrun, {
  // how far they have fallen from the stair to the tombs
  fall4(st) { const c = st.c; if (st.part !== 4) return st.part > 4 ? 1 : 0; const b = Cam.shot; return b && b.x > c.foot.x0 - 1200 ? clamp((b.y + b.h / 2 - c.foot.y - 150) / 240, 0, 1) : 1; },
  // how far the coffin has come out of the temple, down into the caves
  fall6(st) { const S = st.sl; return !S || S.m === 'wait' ? 0 : S.x > 9000 ? 1 : clamp((S.x - st.c.sc.mid - 190) / 330, 0, 1); },
  place(st) { const c = st.c, m = Cam.shot ? Cam.shot.x + Cam.shot.w / 2 : 0, y = Cam.shot ? Cam.shot.y + Cam.shot.h / 2 : 0; if (st.sl && st.sl.m !== 'wait' && this.fall6(st) > 0.5) return m > c.end - 40 ? 'sunset' : 'caves'; if (st.part >= 5) return m > c.sc.e + 60 ? 'tombs' : 'scales'; if (st.part === 4) return this.fall4(st) < 0.5 ? 'stair' : m < c.sc.e - 200 ? 'scales' : 'tombs'; return m > c.stair.x0 - 10 ? 'stair' : 'hall'; },
  backdrop() {
    const st = G.mst; if (!st.c) return false; const c = st.c, V = Cam.view(), at = this.place(st), z = Cam.z || 1, keep = Cam.y, mid = V.y + V.h / 2, pane = (n, a, b, off) => { a = Math.max(0, a); b = Math.min(W, b); if (b - a < 1) return; const cut = b - a < W - 1; Cam.y = Cam.mapH() - H / z - clamp(off, -4, 420); if (cut) { ctx.save(); ctx.beginPath(); ctx.rect(a, 0, b - a, H); ctx.clip(); } Backdrop.draw(n); if (cut) ctx.restore(); Cam.y = keep; };
    st.look = st.look || at; Lumen.look(this.LIGHT[at]); const off = { hall: (930 - mid) * 0.5 + 60, stair: (c.foot.y - 150 - mid) * 0.22 + 20, tombs: (c.tomb.y - 200 - mid) * 0.5 + 60, scales: (c.sc.low - mid) * 0.36 + 10, caves: 60, sunset: clamp((c.out.flat - 260 - mid) * 0.3 + 10, 0, 400) };
    if (at === 'hall' || at === 'stair') { const X = Cam.sx(c.stair.x0 + 30); if (X < W) pane('brstair', X, W, off.stair); if (X > 0) pane('brhall', 0, X, off.hall); } else if (at === 'tombs' || at === 'scales') { const X = Cam.sx(c.sc.e + 6); if (X > 0) pane('brscales', 0, X, off.scales); if (X < W) pane('brtombs', X, W, off.tombs); } else if (at === 'caves') pane('brcaves', 0, W, off.caves); { const k = this.fall4(st); if (k > 0 && k < 1 && st.part === 4) { ctx.save(); ctx.globalAlpha = at === 'stair' ? k : 1 - k; pane(at === 'stair' ? 'brtombs' : 'brstair', 0, W, at === 'stair' ? off.tombs : off.stair); ctx.restore(); } } { const k = this.fall6(st); if (k > 0 && k < 1) { if (at === 'caves') { ctx.save(); ctx.globalAlpha = 1 - k; pane('brscales', 0, W, off.scales); ctx.restore(); } else { ctx.save(); ctx.globalAlpha = k; pane('brcaves', 0, W, off.caves); ctx.restore(); } } }
    if (at === 'sunset' || at === 'caves' && Cam.sx(c.end) < W + 200) { const e = c.out.x, y = c.out.y, m = (c.out.flat - 330 - y) / 560, L = X => y + (X - e) * m; if (Cam.sx(e) > -500) { ctx.save(); ctx.beginPath(); const p = [[e - 900, L(e - 900)], [e + 800, L(e + 800)], [e + 9000, V.y + V.h * 3], [e + 9000, V.y - V.h * 3], [e - 900, V.y - V.h * 3]]; for (const [a, b] of p) ctx.lineTo(Cam.sx(a), Cam.sy(b)); ctx.clip(); if (at === 'sunset') { ctx.restore(); pane('brcaves', 0, W, off.caves); ctx.save(); ctx.beginPath(); for (const [a, b] of p) ctx.lineTo(Cam.sx(a), Cam.sy(b)); ctx.clip(); } Cam.y = Cam.mapH() - H / z - clamp(off.sunset, -4, 420); Backdrop.draw('brsunset'); Cam.y = keep; ctx.restore(); } else pane('brsunset', 0, W, off.sunset); }
    return true;
  },
});

/* ---------- who is in it ---------- */
Object.assign(MODES.boulderrun, {
  beast(st, t) {
    const B = st.B; if (B.m === 'late' && !B.out) return; if (['drop', 'back', 'crawl', 'ledge', 'dive', 'pit', 'loom', 'soft', 'fly'].includes(B.m)) { if (B.m === 'drop') { ctx.save(); ctx.translate(B.x, B.y); ctx.rotate(B.a); ctx.translate(-B.x, -B.y); this.beetleArt(st, B, t); ctx.restore(); } else this.beetleArt(st, B, t); return; }
    const o = B.open || 0; if ((B.legs || 0) > 0 && o < 1) { const n = B.legs, k = 1 - o * 0.6; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, j = i >> 1, hx = B.x + s * (48 + j * 34), hy = B.y + 66 - j * 34, g = B.m === 'wake' ? st.c.foot.y : st.c.dune(B.x); this.leg(hx, hy, hx + s * (44 + j * 22), Math.min(g, hy + 72 + j * 30), 1.4 * k, j === 2); } } if (o < 1) this.ballArt(st, B, t, 1); if (o > 0) { ctx.save(); ctx.globalAlpha = o; const r = BRR.r, y = B.y; if (B.m === 'wake') B.y = y + (r - 96); this.beetleArt(st, Object.assign({}, B, { d: B.m === 'wake' ? -1 : B.d }), t); B.y = y; ctx.restore(); }
  },
  heroArt(st, P, t) {
    const p = G.players[P.who], S = BRR.S, f = P.face, B = st.B, has = this.holds(st, P), o = { x: -11, y: -26, hide: false, vx: P.m === 'run' && P.on ? P.u : 0, vy: P.vy, grounded: !!P.on, face: f, rot: 0, noShade: true, tileGround: false }; let sx = S * (1 + P.squash * 0.5), sy = S * (1 - P.squash * 0.6), rot = 0, dy = 0; const near = Math.abs(B.x - P.x) < 420 && ['roll', 'crawl', 'hop', 'loom'].includes(B.m);
    ctx.save(); if (P.inv > 0 && P.stun <= 0 && P.m === 'run' && Math.sin(t * 40) > 0.4) ctx.globalAlpha = 0.6; if (P.on && P.m === 'run' && P.on.y0 === P.on.y1) { ctx.fillStyle = 'rgba(20,6,20,0.32)'; ctx.beginPath(); ctx.ellipse(P.x, P.y + 1, 15, 3.4, 0, 0, 6.3); ctx.fill(); } ctx.translate(P.x, P.y); o.mood = P.stun > 0 ? 'sad' : near ? 'scared' : Math.abs(P.u) > 150 ? 'fierce' : 'happy';
    if (P.m === 'flat') { const u = P.t / 0.85; sy *= u < 0.8 ? 0.24 : 0.24 + (u - 0.8) * 3.6; sx *= u < 0.8 ? 1.65 : 1.65 - (u - 0.8) * 3; o.mood = 'sad'; o.vx = 0; o.grounded = true; } else if (P.m === 'lost') { rot = P.rot; o.mood = 'wow'; o.grounded = false; }
    else if (P.m === 'sled') { const Sl = st.sl; o.pose = 'sit'; o.vx = 0; o.grounded = true; rot = Sl.rot; o.mood = P.stun > 0 ? 'sad' : Sl.on ? (B.m === 'leap' ? 'scared' : 'happy') : 'wow'; if (P.low) { sy *= 0.62; dy = 5; } else if (!Sl.on || P.hopA > 0) o.hands = [[-13, -29 - Math.sin(t * 12) * 2], [13, -29 + Math.sin(t * 12) * 2]]; else if (P.seat) o.hands = [[-2, -14], [14, -13]]; else o.hands = [[-4, -13], [15, -12]]; if (P.enter > 0) { o.pose = null; rot = 0; o.grounded = false; } }
    else if (P.m === 'show') { const q = st.q; if (P.ride) { o.pose = 'sit'; o.mood = 'happy'; o.hands = st.lift5 ? [[-13, -28 - Math.sin(t * 8 + P.who) * 3], [13, -28 + Math.sin(t * 8 + P.who) * 3]] : undefined; } else if (q > 3.6) { o.grounded = false; o.mood = 'happy'; } else { o.mood = q < 1.1 ? 'wow' : q < 1.9 ? 'happy' : 'happy'; if (q < 1.1) o.hands = [[-9, -31], [9, -31]]; else if (q > 1.2 && q < 1.9) o.pose = 'cheer'; o.vx = 0; o.grounded = true; } }
    else if (P.low && P.on) { rot = 1.28 * f; sx *= 0.9; sy *= 0.9; dy = -1; o.mood = 'fierce'; o.vx = 0; if (!has) o.pose = 'cheer'; }
    else if (P.pull) { const L = P.pull; o.vx = 0; o.mood = 'fierce'; if (L.kind === 'winch') { const a = (L.k || 0); o.hands = [[-4 + Math.cos(a) * 9, -18 + Math.sin(a) * 9], [4 + Math.cos(a) * 9, -18 + Math.sin(a) * 9]]; rot = Math.sin(a) * 0.12; } else { const a = (-0.62 + L.k * 1.3) * L.d, hx = clamp((L.x + Math.sin(a) * 40 - P.x) / S, -16, 16), hy = (L.y - 17 - Math.cos(a) * 40 - P.y) / S; o.hands = [[hx - 2, hy + 3], [hx + 2, hy]]; rot = L.k * 0.22 * L.d; } }
    else if (has) o.hands = [[-9, -33], [9, -33]]; if (P.lift && P.m === 'run') { o.hands = [[-9, -34], [9, -34]]; o.mood = 'happy'; o.vx = 0; } if (P.throwT > 0) { o.hands = f > 0 ? [[2, -22], [17, -22]] : [[-17, -22], [-2, -22]]; } else if (P.call > 0) { o.hands = f > 0 ? [null, [8, -36 - Math.sin(t * 24) * 3]] : [[-8, -36 - Math.sin(t * 24) * 3], null]; o.mood = 'wow'; }
    let kick = P.kick > 0 && !has && P.m === 'run' ? Math.sin((1 - P.kick / 0.24) * 3.1416) : 0; if (kick) rot = -0.34 * f * kick; if (dy) ctx.translate(0, dy); if (rot) { ctx.translate(0, -14 * S); ctx.rotate(rot); ctx.translate(0, 14 * S); } ctx.scale(sx, sy); drawPlayer(Object.assign({}, p, o));
    if (kick) { ctx.strokeStyle = PDARK[P.who]; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(f * 5, -6); ctx.lineTo(f * (8 + 15 * kick), -9 - 5 * kick); ctx.stroke(); ctx.strokeStyle = PCOL[P.who]; ctx.lineWidth = 6; ctx.stroke(); ctx.lineCap = 'butt'; } ctx.restore();
    if (P.m === 'flat' || P.stun > 0) for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; FX.star ? 0 : 0; ctx.fillStyle = '#ffe27a'; ctx.beginPath(); const X = P.x + Math.cos(a) * 20, Y = P.y - (P.m === 'flat' ? 20 : 48) + Math.sin(a) * 5; for (let k = 0; k < 10; k++) { const r = k & 1 ? 2.4 : 5.4, b = k * 0.628; ctx.lineTo(X + Math.sin(b) * r, Y - Math.cos(b) * r); } ctx.fill(); }
  },

  /* ---------- everything together ---------- */
  draw() {
    const st = G.mst, c = st.c, t = G.clock, V = Cam.view(); if (!c) return; const L = V.x - 60, R = V.x + V.w + 60, T0 = V.y - 120, B0 = V.y + V.h + 120, vis = (x, y, r = 200) => x > V.x - r && x < V.x + V.w + r && y > V.y - r && y < V.y + V.h + r + 60;
    const k6 = this.fall6(st), both = st.B.m === 'drop' || st.B.m === 'back', here = p => p === 6 || p === 7 ? true : k6 >= 1 ? false : both ? p === 3 || this.fall4(st) > 0.3 : st.part < 4 ? p < 4 : p > 3; ctx.save(); ctx.globalAlpha = 1 - k6; for (const [x, part, on] of [[c.stair.x0 + 30, 1, st.part < 4], [c.sc.e + 6, 4, st.part > 3]]) if (on && k6 < 1 && vis(x, V.y, 110)) NILE.post('brpost' + part, x, V.y - 30, V.y + V.h + 30, 96, { col: this.mat(part).stone, paint: this.mat(part).paint * 0.8 }); if (k6 < 1) this.under(st, V, t); ctx.restore(); if (st.part < 4 || both) this.room(st, V, t); this.outside(st, V, t); ctx.save(); ctx.globalAlpha = 1 - k6; if (st.part >= 4 && k6 < 1) this.scalesArt(st, V, t); ctx.restore(); this.railway(st, V, t); ctx.save(); ctx.globalAlpha = 1 - k6;
    for (const s of c.signs) if (here(s.y > 2400 ? 4 : 2) && vis(s.x, s.y)) this.signArt(s); const things = c.T.filter(q => q.part !== 6 && here(q.part) && q.x > L - 300 && q.x < R + 300 && q.y > V.y - 260 && q.y < V.y + V.h + 760);
    for (const q of things) if (q.kind === 'pots' && !q.gone) this.potsArt(q); else if (q.kind === 'coffin' && !q.gone) this.coffinArt(st, q, t); if (c.egg0 && vis(c.egg0.x, 900, 400)) this.pedestal(st, t);
    for (const q of things) if (q.kind === 'door' || q.kind === 'gate' || q.kind === 'rubble') this.gateArt(st, q, t); else if (q.kind === 'pillar' && !q.st) this.pillarArt(st, q);
    for (const q of things) if (q.kind === 'rock') this.pressArt(q);
    for (const s of c.S) { if (s.x1 < L || s.x0 > R || s.off || s.part === 7 || !here(s.part) || ['pan', 'lap', 'paws'].includes(s.kind)) continue; if (Math.max(s.y0, s.y1) + 680 < V.y || Math.min(s.y0, s.y1) > B0) continue; if (s.gone) { continue; } if (s.kind === 'stair') this.stairArt(s, V); else if (s.kind === 'crumb') this.crumbArt(s, t); else if (s.kind === 'ledge') this.ledgeArt(s); else if (s.kind === 'bridge') continue; else this.floorArt(s, V); }
    for (const q of things) if (q.kind === 'pillar' && q.st && !(q.seg.gone && q.st === 2)) this.pillarArt(st, q); else if (q.kind === 'lever' && !q.gone) this.leverArt(st, q, t); else if (q.kind === 'spikes') this.spikeArt(st, q, t); else if (q.kind === 'beam' && !q.gone) this.beamArt(q); ctx.restore(); if (st.part < 4) for (const m of st.marks) if (vis(m.x, m.y)) this.markArt(m);
    for (const g of c.J) if (!g.got && vis(g.x, g.y, 40) && !(st.part > 3 && g.y < 2400 && g.x > c.sc.e)) this.gem(g.k, g.x, g.y + Math.sin(t * 3 + g.id) * 3, 1 + 0.06 * Math.sin(t * 5 + g.id * 2)); if (st.B.m === 'hop' && st.B.h) { const h = st.B.h, u = clamp(st.B.t / h.T, 0, 1), y = h.y1 + BRR.r; ctx.fillStyle = `rgba(10,8,30,${0.2 + 0.35 * u})`; ctx.save(); ctx.translate(h.x1, y); ctx.rotate(h.last ? 0 : 0.52); ctx.beginPath(); ctx.ellipse(0, -2, 60 + 60 * u, 9 + 6 * u, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = `rgba(255,90,60,${0.3 + 0.5 * u})`; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
    for (const q of things) if (q.kind === 'rock' && !q.gone) this.rockArt(st, q, t); if (vis(st.B.x, st.B.y, 360)) this.beast(st, t); for (const m of st.mum) this.mummyArt(m, t); if (st.sl) this.sledArt(st.sl, t, 0); const H = st.H, E = st.E; for (const P of H[0].seat || H[0].y < H[1].y ? [H[0], H[1]] : [H[1], H[0]]) this.heroArt(st, P, t);
    if (E.m !== 'stand') { const open = !!E.open; if (E.m === 'hatch') { if (open) { this.babyArt(E.x, E.y - (st.q < 1.5 ? 4 : 0), t, st.q > 4.4 ? 1 : st.B.x < E.x ? -1 : 1); if (st.q < 2.6) this.eggArt(E.x - Math.max(0, st.q - 1.5) * 52, Math.min(c.out.flat - 20, E.y + 10 + Math.max(0, st.q - 1.6) ** 2 * 300), 0, 1.1, t, { open: 1 }); } else this.eggArt(E.x, E.y, 0, 1.15 + 0.1 * E.crack, t, { crack: E.crack }); Lumen.lamp(E.x, E.y, 210, '#ffe9a0', 0.7); } else { this.eggArt(E.x, E.y, E.r, 1, t, { crack: st.hatch }); Lumen.lamp(E.x, E.y, 130 + 60 * (st.hatch || 0), '#ffdc80', 0.5); if (E.m === 'fly') FX.glint && Math.random() < 0.3 && FX.sparks(E.x, E.y, 1, '#ffe9a0'); } }
    if (st.sl) this.sledArt(st.sl, t, 1); for (const b of st.bits) { ctx.save(); ctx.globalAlpha = clamp((b.life - b.t) * 3, 0, 1); ctx.translate(b.x, b.y); ctx.rotate(b.a); ctx.scale(b.s, b.s); this.bitArt(b, st.part); ctx.restore(); }
    for (const d of st.dust) { const u = d.t / 1.1; ctx.fillStyle = `rgba(240,214,160,${0.4 * (1 - u)})`; for (let i = 0; i < 5; i++) ctx.fillRect(d.x + (i - 2) * 6 + Math.sin(i * 9) * 5, d.y - 240 + u * u * 330 + i * 17, 2.6, 13); }
  },
  drawTop() {
    const st = G.mst, V = Cam.view(); if (!st.c) return; const at = this.place(st); if (at !== 'sunset' && !(st.sl && st.sl.m === 'wait')) this.nearArt(at, V);
    if (st.fade > 0) { ctx.fillStyle = `rgba(20,8,24,${st.fade})`; ctx.fillRect(V.x - 5, V.y - 5, V.w + 10, V.h + 10); }
  },
  // The painters in the background (js/painters.js) only see how a level begins. This walks the whole way once, place by place, and
  // looks at everything that shows up later: stones that are half kicked away, open doors, the beetle, the cat, the caves, the evening.
  pictures() {
    if (!Painters.on) return; const was = G.mst, cam = [Cam.x, Cam.y, Cam.z, Cam.shot];
    const at = (o, f) => { const st = G.mst = {}; this.setup(st); Object.assign(st, { took: 0.01, t: 9 }, o); Object.assign(st.E, { m: 'held', who: 0 }); if (f) f(st, st.c); return st; };
    const look = (st, x, y, w = 1500) => { const h = w * BRR.hw; G.mst = st; Cam.shot = { x: Math.max(0, x - w / 2), y: y - h / 2, w, h, t: 1 }; Cam.x = Cam.shot.x; Cam.y = Cam.shot.y; Cam.z = W / w; this.backdrop(); this.draw(); this.drawTop(); };
    // hp: how often the rubble has been kicked. gone: what the ball or the beetle has run over
    const worn = (c, hp, gone) => { for (const q of c.T) { if (q.kind === 'rubble') { q.hp = Math.max(1, hp); q.gone = hp < 1; } else if (['door', 'gate'].includes(q.kind)) { q.up = 1 - hp / 3; q.gone = gone; } else if (q.kind === 'spikes') q.up = 1; else if (q.kind === 'coffin') q.st = gone ? 1 : 0; else if (q.kind === 'pillar') { q.hp = Math.max(1, hp); q.st = gone ? 2 : 0; } } };
    const walk = (part, o, f) => { for (const [hp, gone] of [[3, 0], [2, 0], [1, 0], [0, 1]]) { const st = at(Object.assign({ part }, o), (r, c) => { worn(c, hp, gone); if (f) f(r, c); }), c = st.c, [a, b] = part === 4 ? [c.foot.wall - 400, c.sc.e] : [700, c.stair.x0 - 200], d = Math.sign(b - a); for (let x = a; (b - x) * d > 0; x += 900 * d) look(st, x, this.line(st, part, x) - 200); } };
    const beetle = (o, x, y) => B => Object.assign(B, { x, y, legs: 6, eyes: 1, mood: 'mad', open: 1 }, o);
    try {
      for (const k in NILE.PUFFS) for (let v = 0; v < 4; v++) NILE.puff(k, v);
      NILE.sailer(0); NILE.sailer(1);
      walk(2, {}, st => { Object.assign(st.B, { m: 'roll', x: 900, y: 860, eyes: 1, mood: 'mad' }); st.bits = [0, 1, 2, 3, 4].map(k => ({ k, x: 900, y: 900, a: 0, s: 1, t: 0, life: 1 })); });
      { const st = at({ part: 3, marks: [] }, (r, c) => { r.marks.push({ x: c.stair.x0 + 700, y: c.stair.y0 + 420 }); r.bits = [0, 1, 2, 3, 4].map(k => ({ k, x: c.stair.x0, y: c.stair.y0, a: 0, s: 1, t: 0, life: 1 })); }), c = st.c; for (let x = c.stair.x0 - 300; x < c.foot.wall; x += 700) look(st, x, this.line(st, 3, x) - 60);
        for (const o of [{ m: 'stuck' }, { m: 'wake', open: 0.5 }]) { beetle(o, c.foot.wall - 100, c.foot.y - 128)(st.B); look(st, c.foot.wall - 300, c.foot.y - 200, 1200); } }
      { const st = at({ part: 4 }, (r, c) => { beetle({ m: 'drop', a: 0 }, c.foot.wall - 400, c.foot.y + 500)(r.B); }), c = st.c; for (const y of [c.foot.y, c.foot.y + 260, c.tomb.y - 200]) { look(st, c.foot.wall - 400, y, 1000); } st.B.m = 'back'; look(st, c.foot.wall - 400, c.tomb.y - 200, 1000); }
      walk(4, {}, (st, c) => { beetle({ m: 'crawl', d: -1 }, c.foot.wall - 600, c.tomb.y - 90)(st.B); st.mum = [{ id: 1, x: c.foot.wall - 700, y: c.tomb.y, d: -1, s: 1, vy: 0, t: 1 }]; st.bits = [0, 1, 2, 3, 4].map(k => ({ k, x: c.foot.wall - 700, y: c.tomb.y, a: 0, s: 1, t: 0, life: 1 })); });
      for (const tip of [0, 1, 2, 3]) { const st = at({ part: 5, tip, mouth: tip > 2 ? 1 : 0 }, (r, c) => { beetle({ m: 'ledge', d: -1, jaw: 1 }, c.sc.e + 60, c.sc.y - 90)(r.B); if (tip > 2) r.sl = { m: 'wait', t: 0, x: c.sc.mid - 10, y: c.sc.top, vx: 0, vy: 0, rot: 0 }; }), s = st.c.sc; look(st, s.mid, s.top + 80); look(st, s.near, s.y - 120, 1120); }
      { const st = at({ part: 6 }, (r, c) => { beetle({ m: 'low', d: 1, jaw: 1 }, c.sc.mid, c.sc.low)(r.B); r.sl = { m: 'go', t: 1, x: c.sc.mid + 120, y: c.sc.top + 100, vx: 600, vy: 0, rot: 0, on: true }; r.H.forEach(P => { P.m = 'sled'; }); }), c = st.c, S = st.sl;
        for (let x = c.sc.mid + 120; x < c.end; x += 800) { S.x = x; S.y = c.track(x); for (const q of c.T) if (q.part === 6) q.st = 0; look(st, x + 200, S.y - 120); } }
      { const st = at({ part: 7, outT: 1, show: true }, (r, c) => { r.sl = { m: 'stop', t: 1, x: c.out.edge - 60, y: c.out.flat, vx: 0, vy: 0, rot: 0 }; }), D = st.c.out; look(st, D.x, D.y, 1600); for (let x = D.x + 500; x < D.edge + 300; x += 800) look(st, x, st.c.dune(x) - 260, 1600);
        Object.assign(st, { hatched: true, q: 1, hatch: 1 }); for (const o of [{ m: 'loom', mood: 'mad' }, { m: 'soft', mood: 'love' }, { m: 'fly', wing: 1, mood: 'love' }]) { beetle(o, D.edge - 500, D.flat - 90)(st.B); Object.assign(st.E, { m: 'hatch', open: 1, crack: 1, x: D.edge - 300, y: D.flat - 40 }); st.bits = [{ heart: 1, k: 0, x: D.edge - 400, y: D.flat - 200, a: 0, s: 1, t: 0, life: 1 }]; look(st, D.edge - 500, D.flat - 200, 1300); } }
    } catch (e) { console.warn('28-1 pictures: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); } finally { G.mst = was; [Cam.x, Cam.y, Cam.z, Cam.shot] = cam; if (was && was.H) this.seat(was); }
  },
  // the scales: an arrow on the pan that is still empty, on the tray in the cat's mouth, and on the winch
  hints5(st, P, o, has) {
    const sc = st.c.sc, id = P.who, own = sc.pan[(st.pans || [])[id] ? 0 : 1], at = (x, y) => HUD.point(x, y, { id });
    if (st.tip === 0) { const free = sc.pan.find(s => s !== o.on); if (sc.pan.includes(o.on) && P.on !== free) at((free.x0 + free.x1) / 2, free.y0 - 62); }
    else if (P.on !== sc.lap) { if (Math.abs(own.y0 - sc.top) < 8 && st.tip < 3) at(sc.mid + (own === sc.pan[0] ? 70 : -70), sc.top - 56); }
    else if (st.tip === 2 && !P.pull && o.on !== sc.lap) { if (has) HUD.prompt(id, 'act', 'Throw!'); else if (this.lever(st, P)) HUD.prompt(id, 'act', 'Wind it up!'); else at(sc.winch.x, sc.top - 84); }
  },
  hud() {
    const st = G.mst, c = st.c, told = st.told, H = st.H, once = (k, n, f) => { if ((told[k] || 0) < n) { told[k] = (told[k] || 0) + 1; f(); } }; HUD.count(0, g => this.icon(g), st.n.jewel, c.jewels); if (G.mode !== 'play' || st.hatched) return; const d = st.dir;
    for (const P of H) { const id = P.who, o = H[1 - id], has = this.holds(st, P), mine = st.E.t > 3; /* (somebody who has just caught it keeps it: the other one wanted free hands) */ if (P.m === 'sled') { const S = st.sl; if (S.m !== 'go') continue; for (const q of c.O) { if (q.part !== 6 || q.t && q.t.st) continue; const D = q.near - S.x; if (q.k === 'big' && D > -20 && D < 300) HUD.prompt(id, 'jump', 'Together!'); else if (q.k === 'hop' && D > -10 && D < 240) once('hop' + id, 700, () => HUD.prompt(id, 'jump', 'Hop!')); else if (q.k === 'duck' && D > -80 && D < 300 && !P.low) HUD.prompt(id, 'down', 'Duck!'); } continue; }
      if (P.m !== 'run') continue; if (st.part === 7) { if (st.show && Math.abs(P.x - o.x) < 130) HUD.prompt(id, 'act', P.lift ? 'Keep holding!' : 'Hold it up!'); else if (st.show && Math.abs(P.x - o.x) >= 130) HUD.prompt(id, P.x < o.x ? 'right' : 'left', 'Together!'); continue; } if (st.part === 1 && st.E.m === 'stand' && st.t > 5) { if (P.x < c.egg0.x) once('go' + id, 900, () => HUD.prompt(id, 'right', 'Take it!')); continue; }
      if (st.part === 5) { this.hints5(st, P, o, has); continue; } if (this.lever(st, P)) { if (!has && !P.pull) HUD.prompt(id, 'act', 'Pull and hold!'); else if (has && mine) HUD.prompt(id, 'act', 'Throw!'); continue; }
      for (const q of c.O) { if (q.part !== st.part || this.solved(q)) continue; const D = (q.near - P.x) * d; if (D < -20 || D > 260) continue; if (q.k === 'beam' && !P.low && P.on && D < 170) { once('slide' + id, 500, () => HUD.prompt(id, 'down', 'Slide!')); break; } if ((q.k === 'rubble' || q.k === 'pillar') && !has && D < 130) { HUD.prompt(id, 'act', 'Kick!'); break; } if (q.k === 'door' && !has && !o.pull) { q.idle = (q.idle || 0) + DT; if (q.idle > 2) { HUD.point(q.lever.x, q.lever.y - 62, { id }); if (q.lever.up && P.on && P.y > q.lever.y + 24 && Math.abs(P.x - q.lever.x) < 74) { HUD.prompt(id, 'jump', 'Up there!'); break; } } } if (['wide', 'high', 'rubble', 'pillar', 'door'].includes(q.k) && has && mine && o.m === 'run' && !o.pull) { once('thr' + id, 1500, () => HUD.prompt(id, 'act', 'Throw!')); break; } if (['wide', 'high'].includes(q.k) && !has && D < 90) { once('jmp' + id, 500, () => HUD.prompt(id, 'jump', 'Jump!')); break; } } }
  },
});

Object.assign(Sfx.extra, {
  brWake() { this.tone(62, 1.1, 'sawtooth', 0.12, 48); this.noise(0.9, { f: 240, to: 90, vol: 0.18 }); },
  brBoom(k = 1) { this.noise(0.5, { f: 520, to: 60, vol: 0.4 * k }); this.tone(74, 0.55, 'sine', 0.36 * k, 34); this.noise(0.9, { f: 160, to: 60, vol: 0.18 * k }, 0.05); },
  brRoll(k = 1) { this.noise(0.24, { f: 190, to: 80, vol: 0.26 * k }); this.tone(52, 0.18, 'triangle', 0.16 * k, 40); },
  brStep(k = 1) { this.noise(0.09, { f: 900, to: 300, vol: 0.16 * k }); this.noise(0.09, { f: 700, to: 240, vol: 0.13 * k }, 0.08); this.tone(80, 0.12, 'triangle', 0.13 * k, 50); },
  brGroan() { this.tone(70, 0.9, 'sawtooth', 0.12, 110); this.tone(106, 0.9, 'triangle', 0.1, 74); },
  brClack(k = 1) { this.noise(0.05, { f: 1800 * k, to: 700, vol: 0.2 }); this.tone(210 * k, 0.07, 'square', 0.07, 130); },
  brUnroll() { this.noise(0.6, { f: 300, to: 1800, vol: 0.16 }); this.tone(130, 0.6, 'triangle', 0.14, 390); },
  brRoar(k = 1) { this.tone(150, 0.8, 'sawtooth', 0.15 * k, 74); this.tone(97, 0.9, 'square', 0.08 * k, 52); this.noise(0.8, { f: 700, to: 200, vol: 0.18 * k }); },
  brCollapse(k = 1) { for (let i = 0; i < 6; i++) this.noise(0.28, { f: 700 - i * 80, to: 100, vol: 0.22 * k }, i * 0.1); this.tone(60, 1, 'sine', 0.25 * k, 30); },
  brSnap() { this.noise(0.06, { f: 2600, to: 800, vol: 0.24 }); this.tone(170, 0.12, 'square', 0.1, 90); },
  brClang(k = 1) { for (const [f, v] of [[392, 0.09], [988, 0.05], [1661, 0.03]]) this.tone(f, 0.45, 'triangle', v * k); this.noise(0.05, { f: 3000, to: 1200, vol: 0.12 * k }); },
  brCrunch() { for (let i = 0; i < 4; i++) this.noise(0.09, { f: 1600 - i * 240, to: 300, vol: 0.24 }, i * 0.07); this.tone(90, 0.3, 'sawtooth', 0.1, 56); },
  brSmash(k = 1) { this.noise(0.32, { f: 1300, to: 140, vol: 0.32 * k }); this.tone(110, 0.22, 'triangle', 0.2 * k, 50); },
  brWhoosh(k = 1) { this.noise(0.5, { f: 300, to: 1500, vol: 0.13 * k }); },
  brHop() { this.tone(330, 0.13, 'triangle', 0.13, 560); this.noise(0.08, { f: 900, to: 500, vol: 0.06 }); },
  brBig() { for (const [f, d] of [[392, 0], [587, 0.06], [784, 0.12]]) this.tone(f, 0.22, 'triangle', 0.14, f * 1.3, d); this.noise(0.4, { f: 500, to: 2200, vol: 0.09 }); },
  brSwing() { this.noise(0.1, { f: 1400, to: 600, vol: 0.06 }); },
  brBonk() { this.tone(280, 0.16, 'square', 0.1, 120); this.noise(0.06, { f: 900, to: 400, vol: 0.14 }); },
  brSand() { this.noise(1.1, { f: 2200, to: 700, vol: 0.18 }); this.tone(70, 0.3, 'sine', 0.2, 40); },
  brCreak() { this.tone(180, 0.5, 'sawtooth', 0.05, 240); this.tone(186, 0.5, 'triangle', 0.07, 128, 0.1); },
  brFanfare() { [523, 659, 784, 1047, 1319].forEach((f, i) => { this.tone(f, 0.36, 'triangle', 0.12, null, i * 0.09); this.tone(f / 2, 0.4, 'square', 0.04, null, i * 0.09); }); },
  brWhoops() { this.tone(520, 0.4, 'triangle', 0.13, 150); },
  brClunk() { this.noise(0.1, { f: 500, to: 160, vol: 0.26 }); this.tone(150, 0.2, 'triangle', 0.18, 90); },
  brChain(k = 1) { this.noise(0.04, { f: 3000, to: 1800, vol: 0.09 * k }); this.tone(740, 0.05, 'square', 0.03 * k, 560); },
  brDing() { this.tone(880, 0.5, 'sine', 0.12); this.tone(1319, 0.5, 'sine', 0.08, null, 0.07); },
  brDoor() { this.noise(0.7, { f: 260, to: 140, vol: 0.24 }); this.tone(66, 0.6, 'triangle', 0.16, 88); },
  brPurr() { for (let i = 0; i < 9; i++) this.tone(64 + (i % 2) * 8, 0.08, 'sawtooth', 0.08, null, i * 0.08); this.tone(520, 0.4, 'triangle', 0.1, 380, 0.15); },
  brCrackle(k = 1) { this.noise(0.05, { f: 3400 * k, to: 1500, vol: 0.14 }); this.tone(900 * k, 0.06, 'triangle', 0.05, 1300 * k); },
  brHatch() { this.noise(0.12, { f: 2600, to: 900, vol: 0.2 }); [784, 988, 1175].forEach((f, i) => this.tone(f, 0.4, 'sine', 0.09, null, i * 0.12)); },
  brPeep(k = 1) { this.tone(1200 * k, 0.12, 'triangle', 0.13, 1700 * k); this.tone(1400 * k, 0.14, 'triangle', 0.13, 1900 * k, 0.16); },
  brAww() { this.tone(180, 0.8, 'triangle', 0.16, 270); this.tone(226, 0.8, 'sine', 0.12, 340, 0.08); },
  brWings() { for (let i = 0; i < 12; i++) this.noise(0.05, { f: 420 + i * 40, to: 200, vol: 0.1 }, i * 0.05); },
  brPop() { this.tone(300, 0.12, 'triangle', 0.13, 660); },
  brCall(k = 1) { this.tone(520 * k, 0.1, 'triangle', 0.12, 700 * k); this.tone(700 * k, 0.14, 'triangle', 0.12, 640 * k, 0.12); },
  brSlide() { this.noise(0.32, { f: 1700, to: 500, vol: 0.12 }); },
  brCrack(k = 1) { this.noise(0.08, { f: 2200, to: 600, vol: 0.18 * k }); this.noise(0.07, { f: 1500, to: 400, vol: 0.13 * k }, 0.09); },
  brKick(k = 1) { this.noise(0.08, { f: 700 * k, to: 200, vol: 0.26 }); this.tone(150 * k, 0.12, 'triangle', 0.18, 80); },
  brGem(k = 1) { this.tone(1047 * k, 0.1, 'sine', 0.08); this.tone(1568 * k, 0.16, 'sine', 0.06, null, 0.05); },
  brSquish() { this.tone(240, 0.24, 'sine', 0.2, 70); this.noise(0.14, { f: 500, to: 160, vol: 0.18 }); },
  brThrow() { this.noise(0.22, { f: 600, to: 1700, vol: 0.09 }); this.tone(300, 0.2, 'triangle', 0.1, 600); },
  brCatch() { this.noise(0.05, { f: 800, to: 400, vol: 0.13 }); this.tone(494, 0.12, 'triangle', 0.12, 660); },
  brTake() { [659, 880, 1109].forEach((f, i) => this.tone(f, 0.4, 'sine', 0.1, null, i * 0.07)); this.noise(0.12, { f: 400, to: 200, vol: 0.14 }, 0.3); },
  brCrumble(k = 1) { for (let i = 0; i < 3; i++) this.noise(0.12, { f: 900 - i * 200, to: 200, vol: 0.17 * k }, i * 0.05); },
  brThud(k = 1) { this.noise(0.16, { f: 340, to: 80, vol: 0.32 * k }); this.tone(80, 0.22, 'sine', 0.24 * k, 44); },
  brSpike(k = 1) { this.noise(0.06, { f: 3600, to: 1800, vol: 0.13 * k }); this.tone(1200, 0.08, 'square', 0.03 * k, 700); },
  brLid() { this.noise(0.36, { f: 320, to: 700, vol: 0.17 }); this.tone(120, 0.3, 'sawtooth', 0.06, 190); },
  brEek(k = 1) { this.tone(700 * k, 0.32, 'triangle', 0.12, 1150 * k); this.tone(720 * k, 0.3, 'square', 0.03, 1100 * k, 0.04); },
});

const BR_DEF = Object.assign({ drawn: true,
  name: 'Rolling Boulder Run', world: 27, kind: 'team', mode: 'boulderrun', ownStep: true, ownHUD: true, noFalls: true, big: true, recordName: 'Rolling Boulder Run 2',
  cam: { zoom: 1.05, min: 0.4, look: 0, pad: [190, 120], y: 0.5, leash: false }, scenes: ['brhall', 'brstair', 'brtombs', 'brscales', 'brcaves', 'brsunset'], theme: { terrain: 'w28tomb', scene: 'brhall', sun: 'rgba(255,240,200,0)' },
  act: { label: 'throw / pull / kick' },
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>S</kbd> slide', bo: '<kbd>←</kbd><kbd>→</kbd> run <kbd>↑</kbd> jump <kbd>↓</kbd> slide' },
  howTo: ['The egg is heavy: whoever holds it jumps low and has no hands free.'],
  tip: 'Take the golden egg and RUN! Throw it to each other: free hands pull levers, kick rubble and make the long jumps.', switches: {}, signs: [],
}, Land.make(BRR.cols, BRR.rows, m => { m.put(11, 32, '1'); m.put(13, 32, '2'); }));
