/* Pip & Bo - Level 31-1 Lawnmower Escape (team, World 31 Shrunk in the Backyard). Rebuilt Dec 2026. */
'use strict';

/* ===== 31-1 Lawnmower Escape (mode 'mowrun', team, one long chase, Gavyn's pick) =====
   Gavyn's pick: tiny Pip and Bo run from a giant lawnmower, one cuts the grass out of the way and one is the strong one.
   JOBS (the same all the way): PIP has a rose thorn. Action = slash (grass walls, a stalk, a hose, a knot, ivy, a cable).
     BO is strong. Hold action = bend, pinch or hold open whatever is in the way: Pip's cuts count double (on the brake
     cable they only count then). On the roller skate Bo kicks: tap action.
   BOTH: ◀ ▶ run, ▲ jump (floating: up; at a string: climb), ▼ duck.
   THE JOURNEY (x px)
     1 The Front Lawn (0)       a quiet morning, then the Chomper breaks through the fence ('wake'). Hops, two walls of
                                grass, and the big stone: Bo bends a blade down, Pip steps on its tip, Bo lets go. Up on
                                the stone Pip cuts the knot of a kite string and Bo climbs up.
     2 Dandelion Hill (HILL)    down with the dandelion: each of them floats over the pond on a seed (h.fl). ▲ rises. Warm
                                air lifts, bees spin them round, a frog catches who sinks.
     3 Water Works (SPRAY)      jets of the sprinkler come down in turn. The hose: Bo pinches it, Pip cuts it, and the jet
                                carries both up to the top of the brick wall. The mower comes THROUGH the wall behind them.
     4 The Roller Skate (SKATE) state 'skate': down the garden path in one skate. Bo kicks, Pip cuts the ivy, both hop.
     5 Under and Over (CRASH)   they are thrown into a ditch and lie flat while it drives over them ('under'). It chokes on
                                the skate; they climb over it: bag, engine, steam. Bo holds the lid, Pip cuts the BRAKES.
     6 The Last Dash (DASH)     one more wall, both on the bent leaf, Pip cuts the string: 'fling' over the pool to the rubber
                                duck. The Chomper can't stop any more.
   Being caught: MUNCH, it spits them out ahead of it (S.spat s) and chokes for a moment. They never land past a thing that
   is still in the way. Nothing is played again.
   GOLD HELP (announced, counted): caught twice at one thing = a golden thorn (cuts count double) and a slower mower there.
   plan(st, id) says what to do now; the prompts and the computer read it. Rules use st.clock only, never Math.random.
   Art: mow-art.js (MOWA), garden-art.js (GDN), ground by js/slope.js. */
(() => {
  const K = SHRUNK, TAU = Math.PI * 2, COLS = 1050, ROWS = 52;
  const S = {
    run: 236, jump: 520, g: 1500, leash: 430, gap: 300, floor: 50, floorGold: 26, chop: 0.17, reach: 78, climb: 280, inv: 1.3, idleWait: 12, spat: 1.45, choke: 1.7, trip: 0.6,
    lift: 700, sink: 430, flyV: 268, jetT: 2.7, jetOn: 1.5, steamT: 2.5, steamOn: 1.25, ride: 372, kick: 128, drag: 0.62, hop: 480, sg: 1450, under: 262, suck: 0.6, goldT: 185, silverT: 280,
  };
  const FENCE = 330, WALL1 = 1980, WALL2 = 3060, ROCK = 3980, RW = 165, RH = 222, HILL = 4640, DAND = 5600, P0 = 5790, P1 = 7980, WL = 930, LAND = 8060, SPRAY = 8230, HOSE = 9900, JET = 9966, W0 = 10040, W1 = 12600, WT = 750, SKATE = 12960, CRASH = 24600, DITCH = 25070, STOP = 26800, LID = STOP - 262, DASH = STOP + 70, WALL3 = 27360, CATA = 27990, POOL = 28250, DUCK = 29310, PW2 = 1112, G0 = 21500, G1 = 22060, GW = 1156; // (G0..G1: the brook where the bridge is out, GW: its water)
  const PARTS = [{ x: 0, title: 'The Front Lawn', sub: 'A quiet morning', scene: 'gdnMorning' }, { x: HILL, title: 'Dandelion Hill', sub: 'Up and over', scene: 'mowHill' }, { x: SPRAY, title: 'Water Works', sub: 'Mind the sprinkler', scene: 'mowTerrace' }, { x: 12780, title: 'The Roller Skate', sub: 'Get in!', scene: 'gdnRock' }, { x: CRASH + 100, title: 'Under and Over', sub: 'Lie flat!', scene: 'gdnHedge' }, { x: DASH, title: 'The Last Dash', sub: 'It has no brakes', scene: 'mowPool' }];
  const FL = [[0, 980], [700, 980], [1200, 962], [1900, 990], [2600, 958], [3300, 985], [4300, 972], [4700, 940], [5250, 850], [5600, 828], [5760, 846], [5860, 990], [7900, 990], [8060, 900], [8250, 900], [8700, 932], [9500, 966], [9900, 980], [12460, 980], [12720, 762], [12960, 770], [14700, 800], [14830, 884], [16700, 905], [16830, 992], [17900, 962], [18300, 990], [19200, 992], [19330, 1076], [20500, 1052], [21200, 1076], [22400, 1076], [23300, 1054], [24000, 1082], [24800, 1080], [27000, 1080], [27700, 1052], [28240, 1080], [31500, 1080]];
  const L = x => { if (x <= 0) return FL[0][1]; for (let i = 1; i < FL.length; i++) if (x <= FL[i][0]) { const [a, y] = FL[i - 1], [b, z] = FL[i], u = (x - a) / (b - a); return y + (z - y) * u * u * (3 - 2 * u); } return FL[FL.length - 1][1]; };
  const NOTCH = [[10700, 10796], [11480, 11580], [12140, 12230]], ditch = x => { const u = (x - DITCH) / 150; return Math.abs(u) < 1 ? 92 * (0.5 + 0.5 * Math.cos(u * Math.PI)) ** 0.6 : 0; };
  const brook = x => (x > G0 && x < G1 ? 150 * Math.min(1, (x - G0) / 26, (G1 - x) / 26) : 0);
  const F = x => (x >= W0 && x <= W1 ? WT + (NOTCH.some(q => x > q[0] && x < q[1]) ? 58 : 0) : x > W1 && x < 12730 ? WT + (L(12730) - WT) * (x - W1) / 130 : L(x) + ditch(x) + brook(x));
  const ramp = x => (x > G0 - 170 && x <= G0 ? 62 * (x - G0 + 170) / 170 : 0), wheels = x => (x > G0 && x < G1 ? 1300 : L(x) - ramp(x)); // (what the skate rolls on)
  const rockTop = x => { const u = (x - ROCK) / RW; return Math.abs(u) < 0.86 ? L(ROCK) - RH * Math.sqrt(1 - u * u) : Infinity; };
  // small things to hop: [x, picture]; ivy to cut and stones to hop on the skate ride; bees and warm air over the pond
  const HOPS = [[1190, 'snail'], [1570, 'peb'], [2420, 'peb'], [2740, 'root'], [3440, 'snail'], [4920, 'peb'], [5230, 'root'], [10380, 'pots'], [11080, 'pots'], [11800, 'snail'], [27140, 'peb'], [27660, 'root']];
  const RIDE = [['V', 13900], ['J', 14380], ['V', 15260], ['J', 15620], ['J', 16160], ['V', 16500], ['V', 17320], ['J', 17900], ['V', 18560], ['J', 18920], ['V', 19780], ['V', 20120], ['J', 20620], ['V', 22700], ['J', 23080], ['V', 23560], ['J', 23960], ['V', 24290]];
  const BEES = [[6330, 700], [6680, 800], [6980, 650], [7290, 760], [7600, 690]], AIR = [6080, 6860, 7420], FROGS = [6200, 6620, 7060, 7480, 7820], JETS = [8640, 8910, 9180, 9450], STEAM = [590, 392];
  const GATES = [['grass', WALL1, 8], ['grass', WALL2, 10], ['rock', ROCK, 1], ['stalk', DAND, 8], ['hose', HOSE, 8], ['lid', LID, 6], ['grass', WALL3, 8], ['string', CATA, 2]];
  function build() {
    const c = { gates: GATES.map(([k, x, hp], i) => ({ k, x, hp, max: hp, i, bend: 0, done: 0, hit: -9 })), hops: HOPS.map(([x, k], i) => ({ x, k, i })), ride: RIDE.map(([k, x], i) => ({ k, x, i })), bees: BEES.map(([x, y], i) => ({ x, y, y0: y, i })), bricks: Array.from({ length: 10 }, (_, i) => ({ x: W0 + i * 256, i })), dew: [] };
    const d = (x, y, o) => c.dew.push(Object.assign({ x, y }, o)), row = (x, n, s = 46) => { for (let i = 0; i < n; i++) d(x + i * s, F(x + i * s) - 30); }, arc = (x, h = 92) => { for (const [q, u] of [[-54, 0.5], [0, 1], [54, 0.5]]) d(x + q, F(x + q) - 28 - h * u * 0.9); };
    row(800, 5); arc(1190); arc(1570); row(1700, 4); row(2130, 3); arc(2420); arc(2740); row(2850, 3); row(3210, 3); arc(3440); row(3560, 3); for (const q of [-60, 0, 60]) d(ROCK + q, rockTop(ROCK + q) - 34); row(4300, 5); arc(4920); arc(5230); row(5330, 4);
    for (let i = 0; i < 17; i++) { const x = 5960 + i * 114, a = 735 + Math.sin(i * 0.72) * 88; d(x, a - 50); d(x + 40, a + 62); }
    row(8300, 5); for (const x of JETS) row(x + 100, 3); for (let i = 0; i < 5; i++) d(JET, 930 - i * 42); row(10130, 4); arc(10380); arc(10748, 60); row(10880, 3); arc(11080); row(11240, 3); arc(11530, 60); arc(11800); row(11920, 3); arc(12185, 60); row(12330, 4);
    for (const q of c.ride) if (q.k === 'J') arc(q.x, 104); else for (const s of [-70, 70]) d(q.x + s, L(q.x + s) - 70); for (const x of [14830, 16830, 19330]) for (let i = 0; i < 5; i++) d(x + i * 62, L(14700) - L(14700) + L(x - 130) - 92 + i * i * 5);
    for (const q of [1090, 1000, 860, 770, 560, 330, 150]) d(STOP - q, L(STOP) - MOWA.top(q) - 34, { mow: true }); row(27000, 2); arc(27140); row(27480, 3); arc(27660); row(27780, 3); for (let i = 0; i < 9; i++) { const u = i / 8; d(G0 + 30 + (G1 - G0 - 10) * u, L(G0) - 150 - Math.sin(u * Math.PI) * 190 + u * 40); } for (let i = 1; i < 12; i++) { const u = i / 12; d(CATA - 10 + (DUCK - CATA) * u, 1040 + (PW2 - 120 - 1040) * u - Math.sin(u * Math.PI) * 330, { sky: true }); }
    c.dew.forEach((q, i) => { q.i = i; }); return c;
  }

  /* ---------- start and tick ---------- */
  function start(st) {
    st.c = build(); st.total = st.c.dew.length; st.dew = 0; st.clock = 0; st.state = 'go'; st.t = 0; st.part = -1; st.mix = 1; st.gold = false; st.since = 0; st.did = {}; st.sk = null; st.party = false;
    st.spring = { b: 0, on: 0, v: 0 }; st.lid = 0; st.kite = 0;
    st.h = [0, 1].map(id => ({ id, x: id ? 610 : 680, y: L(640), vx: 0, vy: 0, face: 1, air: false, duck: false, inv: 0, trip: 0, hold: 0, slash: -9, cool: 0, fl: false, in: false, climb: false, jet: false, fly: null, mess: 0, suck: 0, land: -9 }));
    st.m = { mode: 'away', x: -520, v: 0, t: 0, turn: 0, shake: 0, lamp: 1, y: L(0), rot: 0, mad: 0 }; K.fx(st); mirror(st);
  }
  const to = (st, s) => { st.state = s; st.t = 0; }, mto = (st, s) => { st.m.mode = s; st.m.t = 0; };
  const lead = st => Math.max(st.h[0].x, st.h[1].x), rear = st => Math.min(st.h[0].x, st.h[1].x), free = h => !h.fly && !h.in;
  const gateOf = (st, k, x) => st.c.gates.find(q => q.k === k && (x === undefined || q.x === x)), over = (st, h) => (st.m.mode === 'stall' || st.m.mode === 'wake') && h.x > STOP - 1330 && h.x < STOP + 4;
  // the ground under somebody: the lawn, the wall, the stone, the mower's own back
  function surf(st, x, y) {
    let g = F(x); if (!st.rockOff) { const r = rockTop(x); if (y <= r + 16) g = Math.min(g, r); } if (st.m.mode === 'stall' || st.m.mode === 'wake') { const d = st.m.x - x; if (d > 0 && d < 1330) g = Math.min(g, L(STOP) - MOWA.top(d)); } return g;
  }
  function tick(st, dt) {
    if (!st.h) return; K.track(st); st.waiting = st.state !== 'end' && st.state !== 'fling' && K.idle(st, dt, S.idleWait); const live = G.introT <= 0 && !st.waiting;
    if (!st.waiting) { st.clock += dt; st.t += dt; }
    const at = st.state === 'fling' || st.state === 'end' ? DASH : st.sk && !st.sk.eaten ? st.sk.x : st.state === 'go' ? lead(st) : 0;
    for (let i = PARTS.length - 1; i >= 0; i--) if (at >= PARTS[i].x) { if (i > st.part && !(i === 4 && st.state === 'skate')) { st.was = st.part < 0 ? null : PARTS[st.part].scene; st.part = i; st.mix = 0; st.since = 0; st.gold = false; HUD.chapter(PARTS[i].title, PARTS[i].sub); } break; }
    st.mix = Math.min(1, st.mix + dt * 0.6);
    if (!st.waiting) {
      if (st.state === 'go') { for (const h of st.h) walk(st, h, dt, live); if (live) things(st, dt); if (live) mower(st, dt); } else if (st.state === 'wake') wake(st, dt); else if (st.state === 'skate') skate(st, dt, live); else if (st.state === 'crash') crash(st, dt); else if (st.state === 'under') under(st, dt, live); else if (st.state === 'fling') fling(st, dt); else finale(st, dt);
      if (live) take(st);
    }
    for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; }
    camera(st, dt); K.tickFx(st, dt); mirror(st);
  }
  function camera(st, dt) {
    if (Cam.cfg === undefined) return; const m = st.m, fl = st.h.some(h => h.fl), want = st.state === 'go' ? (fl ? 0.92 : m.mode === 'stall' || m.mode === 'wake' ? 0.8 : m.mode === 'away' ? 1.25 : 1.08) : { skate: st.sk && st.sk.x > G0 - 300 && st.sk.x < G1 + 100 ? 0.78 : 0.94, crash: 0.92, under: 0.92, fling: 0.76, end: 0.96, wake: 0.9 }[st.state] || 1, y = st.state === 'go' && fl ? 0.56 : st.state === 'fling' ? 0.5 : st.state === 'skate' ? 0.74 : st.state === 'end' ? 0.7 : m.mode === 'stall' ? 0.72 : 0.79;
    Cam.cfg.zoom += (want - Cam.cfg.zoom) * Math.min(1, dt * 1.8); Cam.cfg.y += (y - Cam.cfg.y) * Math.min(1, dt * 2); Cam.cfg.look = st.state === 'skate' ? 150 : fl ? 120 : 90; Cam.lead = null;
    if (st.state === 'wake') Cam.shot = { x: 40, y: 500, w: 1060, h: 596, t: 0.1 };
    else if (st.state === 'under') Cam.lead = { x: DITCH - 260, y: L(DITCH) - 80 };
    else if (st.state === 'skate') Cam.lead = { x: Math.max(m.x - 170, st.sk.x - 520), y: L(st.sk.x) + (st.sk.x > G0 - 300 && st.sk.x < G1 + 60 ? 176 : 66) };
    else if (st.state === 'go' && (m.mode === 'stall' || m.mode === 'wake') && lead(st) > STOP - 1200) Cam.lead = { x: lead(st) + 60, y: L(STOP) + 14 };
    else if (st.state === 'end' || (st.state === 'fling' && st.t > 1.25)) Cam.shot = { x: POOL - 100, y: PW2 - 590, w: 1450, h: 816, t: 0.1 };
    else if (st.state === 'go' && m.mode !== 'away' && m.mode !== 'stall' && m.mode !== 'wake') { const r = rear(st); const top = r > W0 && r < W1 + 60; Cam.lead = { x: Math.max(m.x - 150, r - (fl ? 330 : 400)), y: top ? L(r) + 6 : F(r) - 60 }; }
  }

  /* ---------- the two of them ---------- */
  // somebody in the air on a set path: thrown by the blade, by the jet, or spat out by the mower
  function flying(st, h, dt) {
    const f = h.fly; f.t += dt; const u = clamp(f.t / f.T, 0, 1); if (f.wait && f.t < f.wait) { h.x = f.x0; h.y = f.y0; h.hidden = true; return; } h.hidden = false; const v = f.wait ? clamp((f.t - f.wait) / (f.T - f.wait), 0, 1) : u;
    if (f.wait && !f.out) { f.out = true; f.x0 = st.m.x - 230; f.y0 = st.m.y - 330; Sfx.play('mowSpit', h.id); FX.leaves(f.x0, f.y0, 16, ['#7ccb48', '#a4e060', '#5cae3e']); FX.smoke(f.x0, f.y0, 6, 'rgba(210,240,180,0.8)', 14); K.pop(st, f.x0 + 60, f.y0 - 60, 'PTOO!', '#d8ff9a', 34); h.mess = 6; }
    const px = h.x; h.x = f.x0 + (f.x1 - f.x0) * v; h.y = f.y0 + (f.y1 - f.y0) * v - Math.sin(v * Math.PI) * f.h; h.vx = (h.x - px) / dt; h.vy = v < 0.5 ? -300 : 300; h.air = true; h.face = 1;
    if (u >= 1) { h.fly = null; h.x = f.x1; h.y = f.y1; h.vx = f.keep || 0; h.vy = 0; h.air = false; h.land = st.clock; FX.dust(h.x, h.y, 0, 9); Sfx.play('mowLand', h.id); if (f.wait) h.inv = S.inv; }
  }
  const send = (h, x1, y1, T, up, o) => { h.fly = Object.assign({ t: 0, T, x0: h.x, y0: h.y, x1, y1, h: up }, o); h.climb = h.jet = h.duck = false; h.hold = 0; h.trip = 0; };
  function trip(st, h, vx, s, key) { if (h.inv > 0 || h.trip > 0) return; h.trip = S.trip; h.inv = 1; h.vx = vx; h.vy = -260; h.air = true; h.fl = false; h.climb = false; st.stats[key]++; K.pop(st, h.x, h.y - 80, s, '#d8f4ff', 26); rumble(h.id, 0.4, 0.5, 150); }
  function walk(st, h, dt, live) {
    const p = G.players[h.id], o = st.h[1 - h.id]; h.inv = Math.max(0, h.inv - dt); h.trip = Math.max(0, h.trip - dt); h.mess = Math.max(0, h.mess - dt); h.cool = Math.max(0, h.cool - dt);
    if (h.fly) return flying(st, h, dt); if (h.in) { h.x = SKATE + (h.id ? -64 : 62); h.y = F(SKATE) - (h.id ? 228 : 112); h.vx = h.vy = 0; h.air = false; h.face = 1; return; }
    const can = live && h.trip <= 0, i = can ? p.input : NO_INPUT, press = can && p.pendingJump, act = can && (p.pendingAct || K.again(h, i.act, dt)), dir = (i.right ? 1 : 0) - (i.left ? 1 : 0), up = !!(i.up || i.jump);
    if (h.fl) return glide(st, h, dt, dir, up, !!i.down);
    if (h.jet) { h.x += (JET + (h.id ? 14 : -14) - h.x) * Math.min(1, dt * 9); h.y -= 420 * dt; h.air = true; h.vy = -300; if (h.y < WT - 40) { h.jet = false; send(h, W0 + 74 + (h.id ? 0 : 56), WT, 0.55, 50); Sfx.play('mowWhee', h.id); } return; }
    if (h.climb) { h.vx = 0; h.air = false; h.x += (ROCK - RW + 2 - h.x) * Math.min(1, dt * 14); if (up || (dir > 0 && !i.down)) { h.y -= S.climb * dt; if ((h.stepT = (h.stepT || 0) - dt) <= 0) { h.stepT = 0.14; Sfx.play('mowStep'); } } else if (i.down) h.y += 200 * dt; if (h.y <= rockTop(ROCK - 118) + 4) { h.climb = false; h.x = ROCK - 118; h.y = rockTop(h.x); Sfx.play('mowLand', h.id); } if (h.y >= F(h.x)) { h.y = F(h.x); h.climb = false; } return; }
    h.duck = !!i.down && !h.air; const q = near(st, h); // what is within reach
    if (h.id === 1) { const on = can && i.act && !h.air && q && q.k !== 'string'; if (on && !h.hold) Sfx.play('mowGrab'); h.hold = on ? h.hold + dt : 0; h.at = on ? q : null; if (on) h.face = q.k === 'rock' ? -1 : 1; }
    if (h.id === 0 && act) slash(st, h, q); if (h.id === 1 && act && q && q.k === 'rock' && h.y < L(ROCK) - 118 && !st.kite) knot(st);
    h.vx = approach(h.vx, h.hold ? 0 : dir * (h.duck ? 70 : S.run), dt * (h.air ? 1100 : 1900)); if (dir && !h.hold) h.face = dir;
    if (press && !h.air && !h.duck && !h.hold) { h.air = true; h.vy = -S.jump; Sfx.play('mowJump', h.id); FX.dust(h.x, h.y, 0, 3); }
    let nx = h.x + h.vx * dt; nx = clamp(nx, 470, Math.max(h.x, o.x + S.leash)); if (free(o) && !(h.x < W0 && h.y > WT + 30)) nx = Math.max(nx, Math.min(h.x, o.x - S.leash));
    if (h.x >= W0 + 10) nx = Math.max(nx, W0 + 10); // (up on the wall nobody jumps down again: the grass is far below, and the hose would have to lift them once more)
    for (const g of st.c.gates) { if (g.done || g.k === 'rock') continue; const at = g.x + (g.k === 'string' ? 46 : -32); if (h.x < g.x + 50 && nx > at) { nx = Math.max(at, Math.min(h.x, at + 8)); h.vx = 0; } }
    if (!st.rockOff && h.y > rockTop(clamp(nx, ROCK - 130, ROCK + 130)) + 16 && Math.abs(nx - ROCK) < 150) { nx = h.x < ROCK ? Math.min(h.x, ROCK - 150) : Math.max(h.x, ROCK + 150); h.vx = 0; }
    for (const g of st.c.hops) if (!g.off && Math.abs(g.x - h.x) < 70 && h.y > F(g.x) - 25 && Math.abs(nx - g.x) < 27 && Math.abs(nx - g.x) < Math.abs(h.x - g.x)) { nx = g.x - Math.sign(g.x - h.x) * 27; h.vx = 0; h.block = st.clock; }
    if (surf(st, nx, h.y) < h.y - 24) { nx = h.x; h.vx = 0; h.block = st.clock; } if (st.part < 4) nx = Math.min(nx, SKATE + 30); h.x = nx; const g = surf(st, h.x, h.y);
    if (h.air) { h.vy += S.g * dt; h.y += h.vy * dt; if (h.y >= g && h.vy > 0) { h.y = g; h.air = false; h.vy = 0; h.land = st.clock; FX.dust(h.x, g, 0, 3); if (over(st, h)) Sfx.play('mowTin'); } } else if (g > h.y + 13) { h.air = true; h.vy = 0; } else h.y = g;
    if (!h.air && Math.abs(h.vx) > 130) { h.stepT = (h.stepT || 0) - dt; if (h.stepT <= 0) { h.stepT = 0.17; FX.dust(h.x - 8 * h.face, h.y, -h.face, 1); } }
    if (st.kite && !h.climb && !h.air && (up || dir > 0) && Math.abs(h.x - (ROCK - RW)) < (up ? 40 : 20) && h.y > F(h.x) - 6 && !st.rockOff) { h.climb = true; Sfx.play('mowGrab'); }
    if (gateOf(st, 'hose').done && Math.abs(h.x - JET) < 50 && h.y > WT) { h.jet = true; Sfx.play('mowWhee', h.id); FX.splash(h.x, h.y, 1.2); }
    if (st.part >= 3 && !st.sk && Math.abs(h.x - SKATE) < 46) { h.in = true; Sfx.play('mowHopIn', h.id); FX.dust(h.x, h.y, 0, 6); if (st.h[0].in && st.h[1].in) ride0(st); }
  }
  // floating on a seed: ▲ rises, let go sinks, ◀ ▶ a little faster or slower. Over the far bank it comes down whatever is pressed
  // (who kept ▲ down flew on over the sprinklers and the hose, onto the wall, and nobody was left to cut the hose)
  function glide(st, h, dt, dir, up, down) {
    const t = st.clock - h.flT, o = st.h[1 - h.id], mid = (h.x + o.x) / 2, air = AIR.some(x => Math.abs(h.x - x) < 95); if (h.x > LAND - 60) { up = false; down = true; } h.spin = Math.max(0, (h.spin || 0) - dt);
    h.vy += (t < 0.8 ? -760 : air && !down ? -640 : down ? S.sink * 2 : up && !h.spin ? -S.lift : S.sink) * dt; h.vy = clamp(h.vy, air ? -270 : -205, down ? 250 : 175); const v = t < 0.5 ? 40 : S.flyV + dir * 74 + clamp((mid + (h.id ? -34 : 34) - h.x) * 0.8, -60, 60); h.vx = approach(h.vx, v, dt * 420); h.x += h.vx * dt; h.y += h.vy * dt; h.air = true; h.face = 1; if (h.y < 420) { h.y = 420; h.vy = Math.max(0, h.vy); }
    if (air && st.clock - (h.puff || -9) > 0.6) { h.puff = st.clock; Sfx.play('mowGust'); }
    for (const b of st.c.bees) if (Math.abs(b.x - h.x) < 36 && Math.abs(b.y - h.y + 20) < 38 && h.inv <= 0) { h.inv = 1; h.spin = 0.7; h.vy = 150; b.hit = st.clock; st.stats.bees++; Sfx.play('mowBee'); FX.hit(b.x, b.y, { k: 0.4, col: '#ffe07a' }); K.pop(st, h.x, h.y - 90, 'Bzzt!', '#ffe07a', 26); }
    if (h.x > LAND - 90) { const g = F(h.x); if (h.y >= g - 2) { h.y = g; h.fl = false; h.air = false; h.vy = 0; h.land = st.clock; FX.dust(h.x, g, 1, 8); Sfx.play('mowLand', h.id); h.seedOff = st.clock; } } else if (h.x > P0 - 40 && h.y > WL - 6) { h.y = WL - 6; h.vy = -430; st.stats.dips++; const f = FROGS.findIndex(x => Math.abs(x - h.x) < 130); FX.splash(h.x, WL, f < 0 ? 1.3 : 0.7); Sfx.play(f < 0 ? 'mowSplash' : 'mowFrog'); K.pop(st, h.x, WL - 60, f < 0 ? 'SPLOSH!' : 'BOING!', f < 0 ? '#bfe9ff' : '#c8ff9a', 28); if (f >= 0) (st.frog = st.frog || {})[f] = st.clock; } else if (h.x <= P0 - 40 && h.y > F(h.x)) h.y = F(h.x);
  }

  /* ---------- what is in the way ---------- */
  const REACH = { grass: 80, stalk: 84, hose: 84, lid: 84, string: 200, rock: 0 };
  function near(st, h) {
    for (const g of st.c.gates) { if (g.done) continue; if (g.k === 'rock') { if (st.rockOff) continue; const on = h.y < L(ROCK) - 118 && Math.abs(h.x - ROCK) < 140; if (on ? !st.kite : h.id === 1 && Math.abs(h.x - (ROCK - 235)) < 66 && !st.kite) return g; continue; } if (h.x < g.x + 50 && g.x - h.x < REACH[g.k] + (h.id ? 28 : 0)) return g; }
    return null;
  }
  function slash(st, h, q) {
    if (h.cool > 0) return; h.cool = S.chop; h.slash = st.clock; h.side = !h.side; Sfx.play('mowSlash'); if (!q) return; if (q.k === 'rock') { if (h.y < F(h.x) - 60) knot(st); return; }
    const b = st.h[1], held = b.at === q && b.hold > 0.1, X = q.x - (q.k === 'string' ? -34 : 6), Y = h.y - 30; if (q.k === 'lid' && st.lid < 0.7) { K.pop(st, h.x, h.y - 80, 'Bo, the lid!', '#fff0c0', 22); Sfx.play('mowClang'); FX.sparks(X, Y, 4); return; } if (q.k === 'string' && !padded(st)) { K.pop(st, h.x, h.y - 90, 'Wait for Bo!', '#fff0c0', 22); return; }
    q.hp -= (held && q.k !== 'lid' ? 2 : 1) * (st.gold ? 2 : 1); q.hit = st.clock; Sfx.play(q.k === 'lid' ? 'mowClang' : 'mowChop', q.max - q.hp); fxShake(0.08); rumble(0, 0.3, 0.3, 60);
    if (q.k === 'hose') FX.splash(X, Y, 0.5); else if (q.k === 'lid') FX.sparks(X + 10, Y, 9, '#ffe07a'); else FX.leaves(X, Y - 20, held ? 9 : 6);
    if (q.hp <= 0) { q.done = st.clock; st.since = 0; st.gold = false; Cam.punch(0.05); fell(st, q); }
  }
  const padded = st => st.h.every(h => Math.abs(h.x - (CATA - 6)) < 58 && !h.fly && h.y > F(h.x) - 30);
  function knot(st) { st.kite = st.clock; Sfx.play('mowKnot'); FX.sparks(ROCK - 90, rockTop(ROCK - 90) - 20, 8, '#fff0b0'); K.pop(st, ROCK - 110, rockTop(ROCK - 90) - 60, 'Climb!', '#ffe07a', 28); }
  function fell(st, q) { for (const s of 'pb') st.did[s + q.k] = (st.did[s + q.k] || 0) + 1;
    const y = F(q.x); if (q.k === 'grass') { Sfx.play('mowTimber'); FX.leaves(q.x, y - 90, 26); FX.dust(q.x, y, 0, 8); K.pop(st, q.x, y - 210, ['SNIP!', 'TIMBER!', 'SNIP!'][q.i % 3], '#d8ff9a', 32); }
    if (q.k === 'stalk') { Sfx.play('mowTimber'); Sfx.play('mowWhee', 0); K.pop(st, q.x + 40, y - 330, 'Hold on!', '#ffffff', 34); for (let i = 0; i < 26; i++) fxAdd({ kind: 'soft', x: q.x + Math.cos(i) * 70, y: y - 320 + Math.sin(i) * 70, vx: 90 + i * 7, vy: -60 + (i % 7) * 14, life: 1.4, col: 'rgba(255,255,250,0.9)', size: 6, grow: 3, grav: -10, drag: 0.7 }); for (const h of st.h) if (free(h)) { h.fl = true; h.flT = st.clock; h.vy = -80; h.vx = 60; h.hold = 0; h.climb = false; h.trip = 0; h.seedX = q.x; } }
    if (q.k === 'hose') { Sfx.play('mowBurst'); FX.splash(JET, y - 20, 3); fxShake(0.4); K.pop(st, JET, y - 230, 'WHOOSH!', '#bfe9ff', 36); }
    if (q.k === 'lid') { Sfx.play('mowTwang'); FX.boom(LID + 30, L(STOP) - MOWA.top(232) - 20, 0.6); K.pop(st, LID, L(STOP) - 420, 'NO MORE BRAKES!', '#ffd24a', 38); mto(st, 'wake'); }
    if (q.k === 'string') { to(st, 'fling'); st.h.forEach(h => { h.x0 = h.x; h.y0 = h.y; h.hold = 0; }); Sfx.play('mowTwang'); Sfx.play('mowWhee', 0); Sfx.play('mowWhee', 1); fxShake(0.35); K.pop(st, CATA, y - 160, 'FLY!', '#ffe07a', 42); }
  }
  const phase = (st, i, T) => (st.clock + 40 * T - i * 0.62) % T;
  const jetAt = (st, i) => phase(st, i, S.jetT) - S.jetOn, steamAt = (st, i) => phase(st, i * 1.6, S.steamT) - S.steamOn; // above 0 = it is on, from -0.5 it warns
  function things(st, dt) {
    const b = st.h[1], sp = st.spring, rock = gateOf(st, 'rock'), pull = b.at === rock && b.hold > 0 && b.y > F(b.x) - 40;
    for (const g of st.c.gates) g.bend = approach(g.bend, b.at === g ? 1 : 0, dt * 5); st.lid = approach(st.lid, b.at && b.at.k === 'lid' ? 1 : 0, dt * 5);
    sp.b = pull ? approach(sp.b, 1, dt * 2.6) : 0; if (!pull && sp.was > 0.3) { sp.off = st.clock; sp.from = sp.was; Sfx.play('mowBoing'); } sp.was = sp.b;
    const p = st.h[0], tip = free(p) && !p.air && Math.abs(p.x - (ROCK - 322)) < 36 && p.y > F(p.x) - 20; sp.on = tip && (sp.b > 0.94 || sp.off === st.clock) ? sp.on + dt : 0;
    if (tip && sp.on > 0 && (sp.off === st.clock || sp.on > 1)) { if (sp.off !== st.clock) { sp.off = st.clock; sp.from = 1; Sfx.play('mowBoing'); b.hold = 0; b.at = null; sp.b = sp.was = 0; } sp.on = 0; send(p, ROCK - 20, rockTop(ROCK - 20), 0.85, 190); Sfx.play('mowWhee', 0); K.pop(st, p.x, p.y - 120, 'BOING!', '#c8ff9a', 34); FX.leaves(ROCK - 300, F(ROCK - 300) - 20, 9); }
    if (!rock.done && st.kite && st.h.every(h => h.x > ROCK + 40)) { rock.done = st.clock; st.since = 0; st.gold = false; }
    if (st.part === 2) JETS.forEach((x, i) => { const a = jetAt(st, i); if (a > 0.06) { for (const h of st.h) if (free(h) && !h.fl && Math.abs(h.x - x) < 36) { trip(st, h, -270, 'SPLASH!', 'wet'); GQ.splash(h.x, h.y, 1); Sfx.play('mowSplash'); } if (((st.clock * 14) | 0) !== (((st.clock - dt) * 14) | 0) && Cam.see(x, F(x), 100)) GQ.splash(x, F(x), 0.25); } if (a > 0 && a < dt * 1.5 && Cam.see(x, F(x), 200)) Sfx.play('mowJet'); });
    if (st.m.mode === 'stall') STEAM.forEach((d, i) => { const a = steamAt(st, i), x = STOP - d; if (a > 0.06) for (const h of st.h) if (free(h) && Math.abs(h.x - x) < 30 && over(st, h)) { trip(st, h, -230, 'HOT!', 'hot'); Sfx.play('mowSteam'); } if (a > 0 && a < dt * 1.5) Sfx.play('mowSteam'); });
    for (const q of st.c.bees) q.y = q.y0 + Math.sin(st.clock * 1.7 + q.i * 2) * 46;
    if (!st.sk && st.h.some(h => h.in) && st.m.x > SKATE - 170) { st.h.forEach(h => { h.fly = null; h.in = true; h.inv = 1; }); ride0(st); }
  }

  /* ---------- the Chomper ---------- */
  function pose(st, dt) { const m = st.m; m.turn += m.v * dt / 68; const a = L(m.x - 196), b = L(m.x - 560); const leap = m.x > G0 && m.x < G1 + 560 ? Math.sin((m.x - G0) / (G1 + 560 - G0) * Math.PI) * 130 : 0; m.y += ((a + b) / 2 - leap - m.y) * Math.min(1, dt * 14); m.rot += (clamp(Math.atan2(a - b, 364), -0.42, 0.3) - m.rot) * Math.min(1, dt * 9); }
  function mower(st, dt) {
    const m = st.m, g = st.c.gates; m.t += dt; m.shake = m.mode === 'stall' ? 0 : 1;
    if (m.mode === 'away') { if (st.clock > 3.4 && (st.clock > 5.2 || lead(st) > 940)) { to(st, 'wake'); st.h.forEach(h => { h.vx = 0; h.air = false; h.y = F(h.x); }); } return; }
    if (m.mode === 'stall') { m.v = 0; pose(st, dt); if (((st.clock * 1.4) | 0) !== (((st.clock - dt) * 1.4) | 0)) Sfx.play('mowCough'); return; }
    if (m.mode === 'wake') { m.shake = 1; m.mad = Math.min(1, m.mad + dt); const on = st.h.filter(h => over(st, h) && free(h)); if (m.t > 1.1 && !m.up) { m.up = true; Sfx.play('mowRoar'); fxShake(0.4); K.pop(st, STOP - 120, L(STOP) - 380, 'VROOOM!', '#ff9a6a', 40); } if (m.t > 1.7) { for (const h of on) { send(h, STOP + 150 + (h.id ? 0 : 60), F(STOP + 180), 0.9, 90, { keep: 200 }); Sfx.play('mowWhee', h.id); } mto(st, 'hunt'); m.grace = 1.3; } return; }
    if (m.mode === 'choke') { m.v = m.t < 0.4 ? 0 : m.t < 1.2 ? -230 : approach(m.v, 0, dt * 500); m.x += m.v * dt; pose(st, dt); if (m.t > S.choke) { mto(st, 'hunt'); Sfx.play('mowRoar'); } hoover(st, dt); return; }
    const fl = st.h.some(h => h.fl), ref = Math.min(...st.h.map(h => (h.fly ? h.fly.x1 : h.x))), gap = ref - m.x, want = fl ? 360 : S.gap, mad = st.part === 5 ? 1.08 : 1, top = m.grace > 0 ? 120 : 470; m.grace = Math.max(0, (m.grace || 0) - dt);
    m.v = approach(m.v, clamp((S.run + (gap - want) * 1.6) * mad, st.gold ? S.floorGold : S.floor, top), dt * 900); let x = m.x + m.v * dt;
    for (const q of g) { const at = q.x - (q.k === 'rock' ? 196 : q.k === 'string' ? 104 : 24); if (!q.done && x > at) x = Math.max(m.x, at); } if (st.h.some(h => !h.fl && !h.fly && h.y > WT + 30 && h.x < W0 && h.x > HOSE - 200)) x = Math.min(x, Math.max(m.x, JET - 40)); if (!st.sk && st.part >= 3) x = Math.min(x, Math.max(m.x, SKATE - 150));
    m.x = x; pose(st, dt); smash(st); hoover(st, dt);
    for (const h of st.h) if (free(h) && !h.fl && !h.jet && h.inv <= 0 && h.x - 12 < m.x && h.x > m.x - 640 && h.y > m.y - 345) caught(st, h);
  }
  // the noise, the smoke and the grass it throws, for whoever drives it this moment
  function hoover(st, dt) {
    const m = st.m, k = st.clock; if (((k * 9) | 0) !== (((k - dt) * 9) | 0) && Cam.see(m.x, m.y, 300)) Sfx.play('mowPut', m.mad); if (((k * 30) | 0) !== (((k - dt) * 30) | 0) && Cam.see(m.x - 200, m.y, 300)) { const wet = m.x > P0 && m.x < P1; if (wet) FX.splash(m.x - 40, WL, 0.7); else if (m.x < W0 || m.x > DASH || (m.x > CRASH && m.x < STOP)) fxAdd({ kind: 'leaf', x: m.x - 30, y: m.y - 40, vx: 120 + (k * 977 % 1) * 260, vy: -190 - (k * 631 % 1) * 330, life: 1.3, col: ['#7ccb48', '#a4e060', '#5cae3e'][(k * 30 | 0) % 3], size: 6, grav: 640, drag: 0.5, rot: k, vr: 7, sway: 0 }); else FX.sparks(m.x - 60, m.y - 6, 2, '#ffd76a', -0.6, 0.5, 260); fxAdd({ kind: 'soft', x: m.x - 182, y: m.y - 354, vx: -40, vy: -70, life: 0.9, col: m.mad > 0.5 ? 'rgba(60,40,50,0.6)' : 'rgba(90,90,104,0.42)', size: 9, grow: 22, grav: -30, drag: 1 }); if (m.mad > 0.5) fxAdd({ kind: 'soft', x: m.x - 182, y: m.y - 350, vx: 0, vy: -120, life: 0.22, col: 'rgba(255,160,60,0.9)', size: 12, grav: 0, drag: 1 }); }
  }
  function smash(st) {
    const m = st.m; for (const q of st.c.hops) if (!q.off && (m.x > q.x + 10 || (m.x > W0 && st.c.bricks.some(b => b.off && q.x >= b.x - 20 && q.x < b.x + 270))) && q.x > m.x - 300) { q.off = st.clock; FX.shards(q.x, F(q.x) - 20, 7, q.k === 'pots' ? ['#cf6f42', '#e89a6a', '#7cc452'] : ['#a89c90', '#7cc452', '#c8a070'], 340); Sfx.play('mowCrunch'); if (q.k === 'snail') q.safe = true; }
    if (!st.rockOff && m.x > ROCK - 190 && gateOf(st, 'rock').done) { st.rockOff = st.clock; FX.boom(ROCK, L(ROCK) - 120, 0.9); FX.shards(ROCK, L(ROCK) - 110, 34, ['#9a94a0', '#7f7a88', '#c4bec8', '#7fae48'], 620); fxShake(0.6); Cam.kick(0, 14); Sfx.play('mowBoom'); K.pop(st, ROCK, L(ROCK) - 260, 'KRUNCH!', '#ffd0a0', 40); }
    for (const q of st.c.bricks) if (!q.off && m.x > q.x + 40) { q.off = st.clock; FX.shards(q.x + 120, L(q.x) - 130, 20, ['#b8583f', '#c56a48', '#a84a3c', '#cbbfae'], 560); FX.smoke(q.x + 120, L(q.x) - 90, 7, 'rgba(200,170,150,0.6)', 24); fxShake(0.32); Sfx.play('mowBrick'); for (const i of [0, 1]) rumble(i, 0.3, 0.5, 120); }
  }
  function caught(st, h) {
    const m = st.m, o = st.h[1 - h.id]; st.stats.caught++; st.since++; Sfx.play('mowMunch'); FX.hit(m.x, h.y - 30, { k: 0.8, col: '#c8ff9a' }); FX.leaves(m.x, h.y - 40, 16); fxShake(0.35); rumble(h.id, 0.7, 0.8, 320); K.pop(st, m.x + 20, h.y - 130, 'MUNCH!', '#ffb0a0', 38);
    let x = Math.max(free(o) ? o.x : 0, m.x + 290); const q = st.c.gates.find(w => !w.done && w.x > m.x - 60); let y; if (q && q.k === 'rock' && x > ROCK - 420) { x = ROCK + (h.id ? 26 : -26); y = rockTop(x); } else { if (q && x > q.x - 44) x = q.x - 44 - (h.id ? 26 : 0); if (x > HOSE + 20 && x < W0 + 60 && m.x < W0) x = W0 + 80; y = F(x); }
    if (st.part < 4) x = Math.min(x, SKATE - 60); h.hold = 0; h.at = null; send(h, x, y, S.spat, 170, { wait: 0.5 }); h.fly.x0 = m.x - 200; h.hidden = true; if (m.mode === 'hunt') mto(st, 'choke');
    if (st.since >= 2 && !st.gold) { st.gold = true; K.goldHelp(st, 'A golden thorn: every cut counts double!'); }
  }
  // it comes through the fence while they look round
  function wake(st, dt) {
    const m = st.m, t = st.t, at = q => t >= q && t - dt < q; m.shake = 1; for (const h of st.h) h.face = t < 1.75 ? -1 : 1; if (at(0.05)) Sfx.play('mowRumble'); if (at(0.4)) st.h.forEach(h => K.pop(st, h.x, h.y - 70, '?', '#ffffff', 34)); if (((t * 7) | 0) !== (((t - dt) * 7) | 0) && t < 1.3) { fxShake(0.14 + t * 0.12); FX.dust(FENCE + (t * 700 % 200) - 100, F(FENCE), 0, 4); Sfx.play('mowPut', 0); }
    m.x = t < 1.3 ? FENCE - 330 + t * 60 : Math.min(FENCE + 60, FENCE - 252 + (t - 1.3) * 900); m.v = t < 1.3 ? 60 : 500; pose(st, dt);
    if (t >= 1.34 && !st.fence) { st.fence = st.clock; FX.boom(FENCE, F(FENCE) - 120, 0.8); FX.shards(FENCE, F(FENCE) - 150, 40, ['#ffffff', '#e8ddcc', '#cbb9a2'], 680); FX.leaves(FENCE, F(FENCE) - 60, 30); fxShake(0.8); Sfx.play('mowBoom'); Sfx.play('mowRoar'); st.h.forEach(h => K.pop(st, h.x, h.y - 70, '!', '#ffe07a', 40)); for (const i of [0, 1]) rumble(i, 0.8, 0.9, 420); }
    if (t > 2.1) { to(st, 'go'); mto(st, 'hunt'); m.v = 120; m.grace = 1.2; HUD.chapter('RUN!', 'The Chomper is awake'); }
  }

  /* ---------- the roller skate ---------- */
  function ride0(st) { st.sk = { x: SKATE, y: L(SKATE), vx: 120, vy: 0, air: false, turn: 0, rot: 0, bump: 0, crunch: 0 }; to(st, 'skate'); Sfx.play('mowGo'); K.pop(st, SKATE + 290, L(SKATE) - 200, 'GO GO GO!', '#ffe07a', 38); }
  const seat = (sk, id) => { const c = Math.cos(sk.rot), s = Math.sin(sk.rot), X = id ? -64 : 62, Y = id ? -228 : -112; return [sk.x + X * c - Y * s, sk.y + X * s + Y * c]; };
  function skate(st, dt, live) {
    const sk = st.sk, m = st.m; sk.bump = Math.max(0, sk.bump - dt); sk.crunch = Math.max(0, sk.crunch - dt); m.t += dt;
    for (const h of st.h) { const p = G.players[h.id]; h.cool = Math.max(0, h.cool - dt); h.mess = Math.max(0, h.mess - dt); if (!live) continue; const act = p.pendingAct || K.again(h, p.input.act, dt, 0.3);
      if (h.id && act && h.cool <= 0) { h.cool = 0.13; h.kick = st.clock; sk.vx = Math.min(sk.vx + S.kick * (sk.vx < 420 ? 1 : 0.35), 640); Sfx.play('mowKick'); FX.dust(sk.x - 90, sk.y, -1, 4); }
      if (!h.id && act && h.cool <= 0) { h.cool = S.chop; h.slash = st.clock; h.side = !h.side; Sfx.play('mowSlash'); const q = st.c.ride.find(w => w.k === 'V' && !w.cut && w.x > sk.x + 20 && w.x - sk.x < 260); if (q) { q.cut = st.clock; st.stats.vines++; Sfx.play('mowChop', 4); FX.leaves(q.x, L(q.x) - 170, 22); K.pop(st, q.x, L(q.x) - 280, 'SLICE!', '#d8ff9a', 28); } }
      if (p.pendingJump && !sk.air) { sk.air = true; sk.vy = -S.hop; h.hopT = st.clock; Sfx.play('mowJump', h.id); FX.dust(sk.x, sk.y, 0, 6); } }
    const slope = (L(sk.x + 30) - L(sk.x - 30)) / 60; sk.vx += ((S.ride + slope * 460) - sk.vx) * dt * S.drag; if (sk.bump > 0) sk.vx = Math.max(sk.vx, 170); sk.x += sk.vx * dt; sk.turn += sk.vx * dt / 26; const g = wheels(sk.x);
    if (sk.air) { sk.vy += S.sg * dt; sk.y += sk.vy * dt; if (sk.x > G0 && sk.x < G1 + 40 && sk.y > GW - 30 && sk.vy > 0) { sk.y = GW - 30; sk.vy = -760; sk.vx = Math.max(sk.vx * 0.85, 430); st.stats.dips++; Sfx.play('mowBigSplash'); Sfx.play('mowFrog'); FX.splash(sk.x, GW, 3); fxShake(0.4); K.pop(st, sk.x, GW - 260, 'SPLOSH!', '#bfe9ff', 40); } else if (sk.y >= g && sk.vy > 0) { const hard = sk.vy > 430; sk.y = g; sk.air = false; if (hard) { fxShake(0.24); Cam.kick(0, 9); } Sfx.play('mowClack'); FX.sparks(sk.x - 70, g, 7, '#ffd76a', -2.6, 0.5, 240); FX.dust(sk.x, g, 0, 8); sk.vy = 0; } } else if (sk.x > G0 && sk.x < G1 && !sk.leap) { sk.leap = st.clock; sk.air = true; sk.vy = -(470 + sk.vx * 0.68); Sfx.play('mowWhee', 0); Sfx.play('mowWhee', 1); Sfx.play('mowBoing'); FX.dust(sk.x - 60, L(G0) - 60, -1, 10); K.pop(st, sk.x, sk.y - 300, 'WHEEEE!', '#ffe07a', 46); } else if (g > sk.y + 4) { sk.air = true; sk.vy = 0; Sfx.play('mowWhee', 0); Sfx.play('mowWhee', 1); } else { sk.y = g; if (((sk.x / 122) | 0) !== (((sk.x - sk.vx * dt) / 122) | 0)) Sfx.play('mowClack'); }
    sk.rot += ((sk.air ? clamp(sk.vy / 2600, -0.2, 0.24) : Math.atan(slope)) - sk.rot) * Math.min(1, dt * 11);
    for (const q of st.c.ride) { if (q.hit || q.cut) continue; const d = q.x - sk.x; if (q.k === 'V' && d < 74 && d > -30) { q.hit = st.clock; bump(st, q, 'Ivy!', 0.52); FX.leaves(q.x, L(q.x) - 160, 14); } if (q.k === 'J' && Math.abs(d) < 96 && sk.y > L(q.x) - 30) { q.hit = st.clock; bump(st, q, 'BUMP!', 0.5); FX.shards(q.x, L(q.x) - 10, 12, ['#cbbfae', '#9a8f88', '#7cc452'], 330); sk.air = true; sk.vy = -230; } if (q.k === 'J' && d < -100 && !q.hop) { q.hop = true; } }
    if (sk.x > G0 - 1500 && !sk.told) { sk.told = true; K.pop(st, sk.x + 330, sk.y - 330, 'The bridge is out!', '#ffd0a0', 34); }
    const gap = sk.x - 130 - m.x; m.v = approach(m.v, clamp(sk.vx + (gap - 250) * 1.15, 240, 640), dt * 700); m.x += m.v * dt; m.shake = 1; pose(st, dt); smash(st); hoover(st, dt);
    if (gap < 12 && sk.crunch <= 0) { sk.crunch = 2; sk.vx = 620; m.v = 160; st.stats.caught++; Sfx.play('mowMunch'); Sfx.play('mowCrunch'); fxShake(0.5); FX.hit(sk.x - 130, sk.y - 60, { k: 0.9 }); K.pop(st, sk.x - 60, sk.y - 290, 'CRUNCH!', '#ffb0a0', 38); for (const i of [0, 1]) rumble(i, 0.7, 0.8, 260); }
    for (const h of st.h) { [h.x, h.y] = seat(sk, h.id); h.vx = sk.vx; h.vy = 0; h.air = false; h.face = 1; }
    if (sk.x > CRASH) { to(st, 'crash'); sk.done = st.clock; Sfx.play('mowBoom'); Sfx.play('mowWhee', 0); Sfx.play('mowWhee', 1); FX.hit(CRASH + 110, L(CRASH) - 40, { k: 1.2 }); FX.shards(CRASH + 110, L(CRASH) - 40, 20, ['#a87a48', '#7a5230', '#7cc452'], 420); fxShake(0.6); K.pop(st, CRASH + 80, L(CRASH) - 260, 'A ROOT!', '#ffd0a0', 40); st.h.forEach(h => { h.in = false; h.x0 = h.x; h.y0 = h.y; }); }
  }
  function bump(st, q, s, k) { const sk = st.sk; sk.vx *= k; sk.bump = 0.5; st.stats.bumps++; Sfx.play('mowBonk'); fxShake(0.3); K.pop(st, sk.x + 60, sk.y - 230, s, '#ffe0b0', 28); for (const i of [0, 1]) rumble(i, 0.4, 0.5, 150); }

  /* ---------- the ditch: over them it goes ---------- */
  function crash(st, dt) {
    const t = st.t, m = st.m, sk = st.sk; m.t += dt; for (const h of st.h) { const u = clamp((t - h.id * 0.08) / 1.05, 0, 1), x1 = DITCH + (h.id ? -34 : 34); h.x = h.x0 + (x1 - h.x0) * u; h.y = h.y0 + (F(x1) - h.y0) * u * u - Math.sin(u * Math.PI) * 150; h.air = u < 1; h.vy = u < 0.5 ? -300 : 300; h.spin = u < 1 ? 1 : 0; if (u >= 1 && !h.down) { h.down = true; h.duck = true; Sfx.play('mowLand', h.id); FX.dust(h.x, h.y, 0, 12); } }
    const v = clamp(t / 1.5, 0, 1); sk.x = CRASH + (STOP - 90 - CRASH) * v * (2 - v); sk.y = L(sk.x) - Math.sin(clamp(t / 0.8, 0, 1) * Math.PI) * 210; sk.rot = t < 1.5 ? v * TAU : 0; sk.turn += 9 * (1 - v) * dt * 10;
    m.v = approach(m.v, 300, dt * 500); m.x = Math.min(m.x + m.v * dt, DITCH - 330); pose(st, dt); hoover(st, dt); if (t > 1.3) { to(st, 'under'); HUD.chapter(PARTS[4].title, PARTS[4].sub); st.was = PARTS[3].scene; st.part = 4; st.mix = 0; st.since = 0; st.gold = false; st.h.forEach(h => { h.spin = 0; h.vx = 0; }); }
  }
  function under(st, dt, live) {
    const m = st.m, past = m.x - 690 > DITCH + 60; m.t += dt; m.shake = 1; m.v = approach(m.v, past ? 640 : S.under, dt * 700); m.x = Math.min(m.x + m.v * dt, STOP); pose(st, dt); hoover(st, dt); smash(st);
    for (const h of st.h) { h.mess = Math.max(0, h.mess - dt); h.inv = Math.max(0, h.inv - dt); if (past) { walk(st, h, dt, live); continue; } if (h.fly) { flying(st, h, dt); continue; } const i = live ? G.players[h.id].input : NO_INPUT, on = h.x + 30 < m.x && h.x > m.x - 640; h.duck = !!i.down || !on; h.air = false; h.vx = h.vy = 0; h.x += (DITCH + (h.id ? -34 : 34) - h.x) * Math.min(1, dt * 8);
      h.suck = on && !i.down && h.inv <= 0 ? h.suck + dt : Math.max(0, h.suck - dt * 2.5); h.y = F(h.x) - (h.suck / S.suck) ** 2 * 60 - (h.suck > 0.1 ? Math.abs(Math.sin(st.clock * 34)) * 5 : 0);
      if (h.suck > S.suck) { h.suck = 0; st.stats.caught++; st.since++; Sfx.play('mowMunch'); fxShake(0.35); K.pop(st, h.x, h.y - 60, 'SLURP!', '#ffb0a0', 34); rumble(h.id, 0.7, 0.8, 320); const x = DITCH + (h.id ? -34 : 34); send(h, x, F(x), 1.6, 190, { wait: 0.5 }); h.inv = 2.6; } }
    if (!past && ((st.clock * 11) | 0) !== (((st.clock - dt) * 11) | 0) && m.x > DITCH - 100) { fxShake(0.16); Sfx.play('mowWhirr'); FX.leaves(DITCH + Math.sin(st.clock * 9) * 130, L(DITCH) - 20, 2); }
    if (m.x >= STOP) { m.x = STOP; mto(st, 'stall'); to(st, 'go'); st.stats.under = 1; st.h.forEach(h => { h.suck = 0; h.duck = false; }); Sfx.play('mowMunch'); Sfx.play('mowCough'); FX.boom(STOP - 40, L(STOP) - 60, 0.6); FX.shards(STOP - 30, L(STOP) - 60, 16, ['#2f9a94', '#f0567a', '#cfd8e2'], 380); fxShake(0.4); K.pop(st, STOP - 100, L(STOP) - 380, 'It choked on the skate!', '#d8ff9a', 34); st.sk.eaten = true; }
  }

  /* ---------- over the pool ---------- */
  function fling(st, dt) {
    const t = st.t, m = st.m, at = q => t >= q && t - dt < q, T = 2.5; for (const h of st.h) { const u = clamp((t - h.id * 0.06) / T, 0, 1), x1 = DUCK + (h.id ? -46 : 6), y1 = PW2 - 104; h.x = h.x0 + (x1 - h.x0) * u; h.y = h.y0 + (y1 - h.y0) * u - Math.sin(u * Math.PI) * 350; h.vx = 400; h.vy = u < 0.5 ? -400 : 400; h.air = u < 1; h.face = 1; h.spin = u < 1 ? 1 : 0; h.duck = false; }
    if (!m.dive) { m.v = approach(m.v, 560, dt * 900); m.x += m.v * dt; pose(st, dt); smash(st); hoover(st, dt); if (((t * 6) | 0) !== (((t - dt) * 6) | 0) && m.x > CATA - 300) Sfx.play('mowSkid'); if (m.x > POOL + 310) { m.dive = 0.001; m.vy = -140; m.x0 = m.x; Sfx.play('mowWhee', 1); K.pop(st, m.x, m.y - 300, 'NO BRAKES!', '#ffb0a0', 38); } } else sink(st, dt);
    void at; if (t > T + 0.06) { to(st, 'end'); st.stats.time = G.time; Sfx.play('mowSqueak'); FX.splash(DUCK, PW2, 1.6); fxShake(0.2); }
  }
  function sink(st, dt) { // off the edge, nose first, and down
    const m = st.m; m.dive += dt; const floor = PW2 + 236; if (!m.wet) { m.vy += 980 * dt; m.y += m.vy * dt; m.x += 230 * dt; m.rot = approach(m.rot, 0.36, dt * 0.7); if (m.y > PW2 + 40) { m.wet = st.clock; Sfx.play('mowBigSplash'); fxShake(0.9); Cam.kick(0, 18); for (const x of [-420, -260, -120, 0]) FX.splash(m.x + x, PW2, 3.2); FX.smoke(m.x - 200, PW2 - 40, 14, 'rgba(255,255,255,0.85)', 40); K.pop(st, m.x - 200, PW2 - 300, 'SPLASH!', '#bfe9ff', 54); for (const i of [0, 1]) rumble(i, 0.9, 0.9, 420); } }
    else { m.y += (floor - m.y) * dt * 1.5; m.x += (14 + 150 * Math.exp(-(st.clock - m.wet) * 1.2)) * dt; m.rot = approach(m.rot, 0.16, dt * 0.25); m.lamp = Math.max(0, m.lamp - dt * 0.5); m.shake = Math.max(0, m.shake - dt * 0.8); if (((st.clock * 12) | 0) !== (((st.clock - dt) * 12) | 0)) { FX.bubbles(m.x - 80 - (st.clock * 977 % 1) * 420, PW2 + 4, 3); if (st.clock - m.wet < 2.6) FX.smoke(m.x - 260 + Math.sin(st.clock * 7) * 120, PW2 - 8, 2, 'rgba(255,255,255,0.7)', 22); } }
  }
  function finale(st, dt) {
    const t = st.t, at = q => t >= q && t - dt < q, bob = Math.sin(st.clock * 2.4) * 5; if (!st.m.dive) { st.m.dive = 0.01; st.m.vy = 0; } sink(st, dt); st.bob = Math.max(0, 1 - t * 1.6);
    for (const h of st.h) { h.x = DUCK + (h.id ? -46 : 6); h.y = PW2 - 104 + bob + st.bob * 26 * Math.cos(t * 9) - (t > 1.5 ? Math.abs(Math.sin(t * 7 + h.id * 1.4)) * 14 : 0); h.air = false; h.vx = h.vy = 0; h.face = t < 1.4 ? -1 : 1; h.spin = 0; }
    if (at(1)) { Sfx.play('mowGlub'); K.pop(st, st.m.x - 150, PW2 - 150, 'glub...', '#d8f0ff', 30); } if (at(1.5)) { Sfx.play('mowFanfare'); st.party = true; K.confetti(st, DUCK, PW2 - 260, 60); FX.leaves(DUCK, PW2 - 220, 24, ['#ffd447', '#ff9fb8', '#8fe3b0', '#9fd0ff']); K.pop(st, DUCK - 10, PW2 - 340, 'SAFE!', '#ffe07a', 46); } if (at(2.4)) { Sfx.play('mowGlub'); Sfx.play('mowSqueak'); }
    if (t > 4.2 && !st.cleared) { st.cleared = true; G.level.goal = { x: DUCK, y: PW2 - 160 }; levelClear(); }
  }
  function take(st) { const y0 = st.state === 'skate' ? 96 : 34; for (const q of st.c.dew) if (!q.got && Math.abs(q.x - st.h[0].x) < 500) for (const h of st.h) if (!h.hidden && Math.abs(q.x - h.x) < (st.state === 'fling' ? 60 : st.state === 'skate' ? 44 : 27) && Math.abs(q.y - h.y + 18 - (st.state === 'skate' ? 50 : 0)) < (st.state === 'fling' ? 90 : y0) && !(q.sky && st.state !== 'fling') && !(q.mow && st.m.mode !== 'stall' && st.m.mode !== 'wake')) { q.got = st.clock; st.dew++; st.combo = st.clock - (st.lastS || -9) < 0.5 ? Math.min(10, (st.combo || 0) + 1) : 0; st.lastS = st.clock; Sfx.play('mowDew', st.combo + 1); FX.glint(q.x, q.y, '#d8f6ff'); break; } }
  function mirror(st) { for (const h of st.h) { const p = G.players[h.id], up = h.fly && !h.fly.wait; p.x = h.x - PW / 2; p.y = (h.fly ? h.fly.y0 + (h.fly.y1 - h.fly.y0) * clamp(h.fly.t / h.fly.T, 0, 1) : h.y) - PH; void up; p.vx = h.fly ? 0 : h.vx; p.vy = h.air ? h.vy : 0; p.alive = true; p.grounded = !h.air; p.stun = 0; p.face = h.face; } }

  /* ---------- what to do now ---------- */
  function plan(st, id) {
    const h = st.h[id], o = st.h[1 - id], m = st.m, out = { dir: 0, jump: false, duck: false, act: null, up: false, say: null }, away = (x, d) => { out.dir = x > h.x + d ? 1 : x < h.x - d ? -1 : 0; }; if (h.fly || st.state === 'wake' || st.state === 'crash') return out;
    if (st.state === 'skate') {
      const sk = st.sk; if (id) { if (sk.vx < 540) out.act = 'tap'; const fast = sk.x > G0 - 1500 && sk.x < G0; if (sk.vx < 430 || fast) out.say = ['act', fast ? 'FASTER!' : 'Kick! Kick!', fast ? 'fast' : 'kick']; } else { const q = st.c.ride.find(w => w.k === 'V' && !w.cut && !w.hit && w.x > sk.x + 20 && w.x - sk.x < 235); if (q) { out.act = 'tap'; out.say = ['act', 'Cut the ivy!', 'ivy']; } }
      const j = st.c.ride.find(w => w.k === 'J' && !w.hit && w.x > sk.x + 60 && w.x - sk.x < 60 + sk.vx * 0.27); if (j && !sk.air) { out.jump = id === j.i % 2 || o.id === 9; out.say = ['jump', 'Hop!', 'skhop']; if (id !== j.i % 2 && j.x - sk.x < 60 + sk.vx * 0.14) out.jump = true; } return out;
    }
    if (st.state === 'under') { if (m.x - 690 > DITCH + 60) { out.dir = 1; return out; } out.duck = true; out.say = ['down', 'Hold on, stay low!', 'low']; return out; }
    if (st.state !== 'go') return out;
    if (h.fl) { // the next dew of its own row, but not through a bee
      const q = st.c.dew.find((w, i) => !w.got && !w.sky && w.x > h.x + 24 && w.x > 5900 && w.x < P1 && (w.x - 5960) % 114 === (id ? 40 : 0)); let y = q ? q.y + 18 : 760; const b = st.c.bees.find(w => w.x > h.x - 20 && w.x - h.x < 190); if (b && Math.abs(b.y - y + 20) < 74) y = b.y + 20 + (b.y > 730 ? -80 : 84); out.up = h.x < LAND - 120 && h.y + h.vy * 0.16 > y; out.duck = h.x < LAND - 120 && h.y + h.vy * 0.2 < y - 26; if (st.clock - h.flT > 0.7 && h.x < P0 + 900) out.say = id ? ['down', 'Lower!', 'rise'] : ['jump', 'Hold to rise!', 'rise']; if (h.x > LAND - 200) out.dir = 1; return out;
    }
    if (h.in || h.jet) return out; if (h.climb) { out.up = true; if (h.y > L(ROCK) - 90) out.say = ['jump', 'Climb!', 'climb']; return out; }
    const hop = () => { if (h.air || !out.dir) return; for (const q of st.c.hops) { const d = (q.x - h.x) * out.dir; if (!q.off && d > 4 && d < 54) { out.jump = true; if ((st.did.hop || 0) < 4) out.say = ['jump', 'Hop!', 'hop']; } } if (NOTCH.some(q => (out.dir > 0 ? q[0] - h.x : h.x - q[1]) > -4 && (out.dir > 0 ? q[0] - h.x : h.x - q[1]) < 26)) out.jump = true; if (surf(st, h.x + out.dir * 14, h.y - 400) < h.y - 26 && surf(st, h.x + out.dir * 14, h.y) < h.y - 24) out.jump = true; };
    const g = st.c.gates.find(q => !q.done && q.x > h.x - (q.k === 'rock' ? 170 : 50)), rush = m.x > h.x - 190 && m.mode === 'hunt';
    if (g && g.x - h.x < 460 && (g.k !== 'lid' || m.mode === 'stall')) {
      if (g.k === 'rock') {
        const top = h.y < L(ROCK) - 118 && Math.abs(h.x - ROCK) < 142;
        if (top) { if (!st.kite) { if (id === 0 || o.y > F(o.x) - 40) out.act = 'tap'; out.say = ['act', 'Cut the knot!', 'knot']; return out; } if (o.x < ROCK - 60 && !o.climb && o.y > F(o.x) - 30 && h.x > ROCK + 30) return out; out.dir = 1; return out; }
        if (h.x < ROCK && st.kite) { away(ROCK - RW, 26); if (!out.dir) { out.up = true; out.say = ['jump', 'Climb!', 'climb']; } hop(); return out; }
        if (h.x < ROCK) { if (id) { away(ROCK - 235, 20); if (!out.dir && !(o.y < F(o.x) - 60)) { if (!(st.spring.on > 0.18)) out.act = 'hold'; out.say = st.spring.on > 0 ? ['act', 'Let go!', 'let'] : ['act', 'Hold it down!', 'bend']; } } else { away(ROCK - 322, 12); if (Math.abs(h.x - (ROCK - 322)) < 70) out.say = [out.dir > 0 ? 'right' : out.dir < 0 ? 'left' : 'jump', out.dir ? 'Step on the tip!' : 'Ready!', 'tip']; } hop(); return out; }
      } else if (g.k === 'string') { const x = CATA - 6 + (id ? -26 : 20); away(x, 12); hop(); if (Math.abs(h.x - x) < 60) { if (!id && padded(st)) { out.act = 'tap'; out.dir = 0; out.say = ['act', 'Cut the string!', 'string']; } else if (out.dir) out.say = ['right', 'Onto the leaf!', 'leaf']; } return out; }
      else { const d = g.x - h.x; if (d > (id ? 88 : 48)) { out.dir = 1; if (g.k === 'lid' || g.k === 'hose') vents(st, h, out); hop(); } else if (id) { out.act = 'hold'; out.say = ['act', { grass: 'Hold: bend it!', stalk: 'Hold: bend it!', hose: 'Hold: pinch it!', lid: 'Hold the lid up!' }[g.k], 'b' + g.k]; } else { if (g.k !== 'lid' || st.lid > 0.7) out.act = 'tap'; out.say = ['act', { grass: 'Slash!', stalk: 'Cut it down!', hose: 'Cut the hose!', lid: st.lid > 0.7 ? 'Cut the brakes!' : 'Bo, the lid!' }[g.k], 'p' + g.k]; } return out; }
    }
    const ho = gateOf(st, 'hose'); if (ho.done && h.x < W0 && h.x > HOSE - 200) { away(JET, 10); return out; }
    if (h.x > o.x + 190 && !o.fly && !rush && !o.in && !o.fl) { if (st.clock < 7) out.say = null; return out; }
    out.dir = id && Math.abs(h.x - o.x) < 34 && !o.fly && !rush ? 0 : 1; if (st.part === 2 && h.x < HOSE) vents(st, h, out); hop(); if (m.mode === 'away' && st.clock > 1) out.say = out.say || ['right', 'This way', 'go']; return out;
  }
  function vents(st, h, out) { const all = st.part === 2 ? JETS.map((x, i) => [x, jetAt(st, i), S.jetT - S.jetOn]) : STEAM.map((d, i) => [STOP - d, steamAt(st, i), S.steamT - S.steamOn]); for (const [x, a, on] of all) { const d = x - h.x; if (d < 30 || d > 96) continue; if (a > -0.42 && a < on - 0.06) { out.dir = d < 58 ? -1 : d < 74 ? 0 : 1; out.wait = true; if ((st.did.jet || 0) < 3) out.say = ['left', 'Wait for it...', 'jet']; } } }

  /* ---------- drawing (with the pen: mow-pen.js, garden-pen.js) ---------- */
  const P = () => MOWA.pic, raw = () => Quill.raw(ctx); let Q = null; // (Q: MOWQ.pic; mow-pen.js loads after this file)
  const put = (sp, x, y, k = 1, r = 0, kx = 1) => { ctx.save(); ctx.translate(x, y); if (r) ctx.rotate(r); ctx.scale(k * kx, k); blitSprite(sp, 0, 0); ctx.restore(); };
  const he = (h, x, y, o = {}) => { const ph = Object.assign({}, G.players[h.id], { x: x - PW / 2, y: y - PH, vx: h.vx, vy: h.air ? h.vy : 0, sx: 1, sy: 1, stun: 0, grounded: !h.air, alive: true, face: h.face }, o); ctx.save(); ctx.translate(x, y); ctx.scale(1.24, 1.24); if (o.rot) { ctx.translate(0, -14); ctx.rotate(o.rot); ctx.translate(0, 14); } ctx.translate(-x, -y); drawPlayer(ph); ctx.restore(); };
  const ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, line = (q, w, col, o) => Quill.line(raw(), q, w, col, Object.assign({ smooth: true, wob: 0.2 }, o)), lines = (L, w, col, o) => Quill.lines(raw(), L, w, col, Object.assign({ smooth: true, wob: 0.2, a: 0.3, b: 0.3 }, o));
  let LAND0 = null;
  function lands() {
    if (LAND0) return LAND0; const dc = (a, b, w) => (c, x, y, h) => { const r = h % 7; if (r < 2) GDN.tuft(c, x, y + 3, 20 + h % 14, 4, a, h % 60); else if (r === 2) GDN.clover(c, x, y + 3, 24 + h % 8, b, h % 60); else if (r === 4 && w) { GDN.tuft(c, x, y + 3, 12, 3, a, h % 50); GDN.head(c, x, y - 8, 6.5, w, '#d8a83c', { seed: h % 30, n: 10, sq: 0.8 }); } };
    const low = x => (x < W0 ? F(x) : 980);
    return (LAND0 = [
      Slope.make({ f: L, to: HILL, look: 'meadow', id: 'mw1', depth: 340, deco: dc('#6fbf50', '#5aae48', '#f2ead6') }),
      Slope.make({ f: L, from: HILL, to: SPRAY, look: { base: 'meadow', grass: '#93d852', grass2: '#4a9a3c' }, id: 'mw2', depth: 340, deco: dc('#84cc50', '#62b048', '#e8c860') }),
      Slope.make({ f: low, from: SPRAY, to: W1 + 40, look: { base: 'meadow', grass: '#6cc45a', grass2: '#2a7a4a' }, id: 'mw3', depth: 340, deco: dc('#5ab25a', '#4aa05a', '#d8dcea') }),
      GQ.banked({ f: F, x0: W1 - 5, to: CRASH - 60, look: { base: 'meadow', stone: '#c4b6a4', grass: '#a2b45a', grass2: '#66783c' }, id: 'mw4', depth: 420, deco: dc('#94ac50', '#7f9c48', null) }, [(c, t) => GQ.bank(c, W1, WT + 6, 1010, -1, t, { seed: 4, out: 12 })]),
      Slope.make({ f: F, from: CRASH - 60, to: DASH, look: { base: 'meadow', grass: '#66a848', grass2: '#2f6a3a' }, id: 'mw5', depth: 400, deco: dc('#5a9c44', '#4a8a40', null) }),
      Slope.make({ f: F, from: DASH, x1: POOL - 12, look: { base: 'meadow', grass: '#7fd45a', grass2: '#3a9a4a' }, id: 'mw6', depth: 420, deco: dc('#70c850', '#56b04c', '#f2ead6') }),
    ]);
  }
  function backdrop(st) {
    const V = Cam.view(), t = reduceMotion ? 0 : G.clock, fy = clamp((L(V.x + V.w / 2) - V.y) * (H / V.h) - 410, -60, 110);
    const show = name => { const b = Backdrop.get(name), camX = V.x; ctx.drawImage(b.sky, 0, 0, W, H); for (const q of b.clouds) ctx.drawImage(q.cv, ((q.x - camX * q.par - t * 4) % 1300 + 1300) % 1300 - 200, q.y - q.h * 0.9, q.w, q.h);
      b.layers.forEach((q, k) => { const w = q.w, s = 1.06 + q.L.par * 0.2, dy = fy * q.L.par * 1.5, ox = -(((camX * q.L.par) % w) + w) % w, X0 = ox * s; for (let x = X0; x < W; x += w * s) if (x + w * s > 0) ctx.drawImage(q.cv, x, H - H * s + dy + 14, w * s + 0.6, H * s); if (b.S.live) { ctx.save(); b.S.live(t, k, (x, y) => { let X = X0 + (((x % w) + w) % w) * s; if (X > W + 160) X -= w * s; return { x: X, y: H - H * s + dy + 14 + y * s, s, on: X > -160 && X < W + 160 }; }); ctx.restore(); } }); };
    if (Quill.scouting) for (const q of PARTS) Backdrop.get(q.scene); // (the painters do the later views in time)
    const name = PARTS[Math.max(0, st.part)].scene; if (st.was && st.mix < 1) GARD.sweep(() => show(st.was), () => show(name), st.mix); else show(name);
  }
  // blades of a wall of grass: they lean over when Bo pulls, and fall one by one
  function clump(st, q, t) {
    const y = F(q.x) + 6, n = 9, left = q.done ? 0 : Math.ceil(q.hp / q.max * n), since = t - q.hit, jolt = since < 0.25 ? Math.sin(since * 60) * 0.06 * (1 - since * 4) : 0;
    for (let k = 0; k < n; k++) { const x = q.x - 34 + (k * 5 % n) * 13, up = k < left; if (up) put(P().blade(k + q.i), x, y, 0.74, jolt + Math.sin(t * 1.6 + k) * 0.02 + q.bend * (0.5 + k * 0.012), k & 1 ? 1 : -1); else { put(P().stub(k), x, y, 0.8); const s = q.done && k < 3 ? t - q.done : since + (n - 1 - k) * 0.02, u = clamp(s / 0.6, 0, 1); if (u < 1) { ctx.globalAlpha = 1 - u * u; put(P().blade(k + q.i), x + u * 46, y - 14 - Math.sin(u * 2.4) * 34, 0.7, 0.3 + u * 1.7); ctx.globalAlpha = 1; } } }
  }
  function stalk(st, q, t) {
    const y = F(q.x) + 4, fall = q.done ? clamp((t - q.done) / 0.5, 0, 1) : 0, b = q.bend * 46 + Math.sin(t * 1.3) * 6, tx = q.x + 34 + b, ty = y - 318 + q.bend * 14;
    if (q.done) { put(P().stub(1), q.x + 2, y + 4, 1.25); if (fall < 1) { ctx.globalAlpha = 1 - fall; put(P().dande(), tx + fall * 60, ty - fall * 30, 1 + fall * 0.5, fall); ctx.globalAlpha = 1; } for (const s of [-1, 1]) put(P().tuft(s + 2), q.x + s * 40, y + 4); return; }
    MOWQ.pipe(raw(), [q.x, y + 6, q.x + 2, y - 60, q.x + 8, y - 150, q.x + 18 + b * 0.5, y - 240, tx, ty], 19, '#8ea457', 4); const cut = 1 - q.hp / q.max; if (cut > 0) { const c = raw(), w = 24 * cut + 4, N = Quill.path(g => { g.moveTo(q.x - 13, y - 46); g.lineTo(q.x - 13 + w, y - 38); g.lineTo(q.x - 13, y - 29); g.closePath(); }); Quill.fill(c, N, '#e6ebb8'); Quill.lines(c, [[q.x - 13, y - 46, q.x - 13 + w, y - 38], [q.x - 13, y - 29, q.x - 13 + w, y - 38]], 1.8, '#38482a', {}); }
    for (const s of [-1, 1]) put(P().tuft(s + 2), q.x + s * 40, y + 4); put(P().dande(), tx, ty, 1, Math.sin(t * 1.1) * 0.05); Lumen.lamp(tx, ty, 170, '#fff8d8', 0.35);
  }
  function hose(st, q, t) { // up out of the lawn, over to the brass tap high on the wall
    const y = F(q.x) + 4, x = q.x + 26, sq = q.bend, since = t - q.hit, j = since < 0.2 ? Math.sin(since * 70) * 3 : 0, ty = WT + 62, c = raw();
    if (!q.done) {
      MOWQ.hose(c, [x + j, y + 5, x + j, y - 60, x + j, y - 118, x + 6, ty + 30, x + 30, ty + 6, W0 - 30, ty, W0 + 6, ty], 38);
      if (sq > 0.05) { MOWQ.bulge(c, x + j, y - 76, 42, 44 + sq * 46 + Math.sin(t * 20) * 3, 38); }
      const cut = 1 - q.hp / q.max; if (cut > 0) { const S = Quill.path(g => g.ellipse(x - 14, y - 38, 7 + 13 * cut, 5, 0, 0, 6.3)); Quill.fill(c, S, '#14282a'); Quill.ink(c, S, 2, '#0f1f1c', {}); for (let i = 0; i < 6; i++) { const u = (t * 2.6 + i / 6) % 1; QWater.foam(x - 24 - u * 78 * cut, y - 38 - Math.sin(u * 3) * 34 + u * 34, 4 + 6 * u, i, MOWQ.K, 1 - u, i); } }
    } else {
      MOWQ.hose(c, [x - 2, y + 6, x + 4, y - 4, x + 18, y - 13, JET, y - 22], 38); put(Q.nozzle(), JET + 2, y - 26); const sw = Math.sin(t * 3) * 14; MOWQ.hose(c, [W0 + 6, ty, W0 - 30, ty + 1, x + 52, ty + 12, x + 38 + sw * 0.4, ty + 44, x + 32 + sw, ty + 96], 38); put(Q.nozzle(), x + 32 + sw, ty + 98, 1, 3.14 + sw * 0.01);
    }
    put(Q.union(), W0 - 4, ty); put(Q.foot(), x, y + 4);
  }
  function lid(st, q, t) { // the brake box on the engine: Bo holds its lid up, Pip cuts the cable that runs through it
    const x = LID + 6, y = L(STOP) - MOWA.top(256) + 8, a = -1.15 * st.lid, cut = q.done, c = raw(), up = 8 + 22 * st.lid, jig = t - q.hit < 0.2 ? Math.sin(t * 40) * 4 : 0, H0 = y - 36;
    line([x + 34, y - 14, x + 62, y - 6, x + 78, y + 24, x + 90, y + 44], 8, '#2a1a14', { a: 0, b: 0 }); line([x + 34, y - 14, x + 62, y - 6, x + 78, y + 24, x + 90, y + 44], 4.6, '#c98a34', { a: 0, b: 0 });
    for (const [w, col] of [[8.4, '#2a1a14'], [5, '#c98a34']]) if (!cut) line([x - 34, H0 + 12, x - 26, H0 - up * 0.7, x - 6, H0 - up - jig, x + 14, H0 - up * 0.7, x + 22, H0 + 12], w, col, { a: 0, b: 0 }); else { line([x - 34, H0 + 12, x - 32, H0 - 12, x - 20 + Math.sin(t * 9) * 5, H0 - 26], w, col, { a: 0, b: 0.3 }); line([x + 22, H0 + 12, x + 20, H0 - 10, x + 8 - Math.sin(t * 11) * 6, H0 - 20], w, col, { a: 0, b: 0.3 }); }
    if (cut) { const S = []; for (let i = 0; i < 6; i++) if (Math.sin(t * 31 + i * 9) > 0.2) { const e = i * 1.05 + t * 7; S.push([x - 18, H0 - 26, x - 18 + Math.cos(e) * 12, H0 - 26 + Math.sin(e) * 9, x - 18 + Math.cos(e + 0.2) * 24, H0 - 26 + Math.sin(e + 0.2) * 22]); } Quill.lines(c, S, 3.4, '#f0a040', { a: 0, b: 0.6 }); Quill.lines(c, S, 1.5, '#fff6d0', { a: 0, b: 0.5 }); Lumen.lamp(x - 14, H0 - 24, 90, '#ffd76a', 0.6); }
    put(Q.box(), x, y); put(Q.lid(), x + 42, H0, 1, -a);
  }
  function cata(st, q, t) { // the long leaf, bent down and tied to a peg
    const y = F(CATA) + 6, u = q.done ? t - q.done : -1, up = u < 0 ? 0 : clamp(1 - Math.exp(-u * 9) * Math.cos(u * 22), 0, 1.25), bx = CATA - 86, ty = y - 22 - up * 250; if (u >= 0) MOWA.spring(CATA + 96, y + 6, bx + up * 210, ty + 4, 34, '#58b048', { len: 330 }); else put(Q.bent(), CATA, y);
    put(P().peg(), CATA + 62, y, 1); if (u < 0) { for (const [w, col] of [[8.6, '#4a3a24'], [5.6, '#e0cfa0']]) line([CATA + 60, y - 36, CATA + 48, y - 41, CATA + 36, y - 34, CATA + 28, y - 14], w, col, { a: 0, b: 0 }); lines([[CATA + 52, y - 42, CATA + 50, y - 36], [CATA + 44, y - 42, CATA + 41, y - 36], [CATA + 36, y - 37, CATA + 32, y - 31], [CATA + 32, y - 28, CATA + 27, y - 24]], 1.3, '#7a6238'); if (q.hp < q.max) lines([[CATA + 40, y - 46, CATA + 34, y - 52], [CATA + 46, y - 47, CATA + 44, y - 55], [CATA + 42, y - 36, CATA + 46, y - 28]], 2, '#e0cfa0', { a: 0, b: 0.6 }); }
  }
  function rock(st, t) {
    const sp = st.spring, root = [ROCK - 188, F(ROCK - 188) + 6], u = sp.off ? t - sp.off : 9, y = L(ROCK) + 6, free0 = u < 1.2 ? 1 - (sp.from || 1) * Math.exp(-u * 5) * Math.cos(u * 26) : 1, b = sp.b > 0 ? sp.b : 1 - free0, up = [ROCK - 214 + Math.sin(t * 1.5) * 4, F(ROCK) - 292], dn = [ROCK - 338, F(ROCK - 338) - 4], tp = [up[0] + (dn[0] - up[0]) * b, up[1] + (dn[1] - up[1]) * Math.pow(Math.max(0, b), 1.4)];
    if (!st.rockOff) {
      put(P().rock(), ROCK, y, 1); put(P().kite(), ROCK + 26, L(ROCK) - RH - 62, 1, 0.28 + Math.sin(t * 1.7) * 0.05); const tail = []; for (let i = 0; i < 12; i++) tail.push(ROCK + 6 + i * 13, L(ROCK) - RH + 8 + Math.sin(i * 1.1 + t * 4) * 9 * Math.min(1, i / 3) + i * 3); line(tail, 3.4, '#3f2c2a', { a: 0, b: 0 }); line(tail, 1.8, '#e0cfa0', { a: 0, b: 0 }); for (let i = 2; i < 12; i += 3) put(Q.bow(i), tail[i * 2], tail[i * 2 + 1], 1, Math.sin(i * 1.1 + t * 4) * 0.4);
      const kx = ROCK - 92, ky = rockTop(ROCK - 92); if (!st.kite) { put(Q.coil(), kx, ky); Lumen.lamp(kx, ky - 16, 70, '#ffe7a8', 0.5); } else { const v = ease((t - st.kite) / 0.35), X = ROCK - RW + 2, Y1 = ky + (F(X) - 6 - ky) * v, q = [kx, ky - 4, kx - 30, ky - 6, X + 6, ky + 2, X, ky + 24, X + Math.sin(t * 3) * 1.5, (ky + 24 + Y1) / 2, X + Math.sin(t * 3) * 3, Math.max(ky + 25, Y1)]; line(q, 8, '#4a3726', { a: 0, b: 0 }); line(q, 5, '#e2d2a4', { a: 0, b: 0 }); const TW = []; for (let k = ky + 30; k < Y1; k += 9) TW.push([X - 2.4, k, X + 2.4, k + 4]); lines(TW, 1.2, '#8a7046', { a: 0, b: 0 }); for (let k = ky + 34; k < Y1; k += 30) put(Q.knot(), X, k); }
    }
    if ((st.mown || 0) < ROCK - 200) MOWA.spring(root[0], root[1], tp[0], tp[1], 30, '#6cc04a', { len: 320 });
  }
  const shore = (lv, a, b, s) => { let x = a; while ((s > 0 ? x < b : x > b) && F(x) < lv) x += s; return x; }, PA = shore(WL, P0 - 40, P1, 1), PB = shore(WL, LAND + 60, P0, -1), GA = shore(GW, G0 - 10, G1, 1), GB = shore(GW, G1 + 10, G0, -1);
  function pond(st, V, t, front) {
    if (V.x > P1 + 200 || V.x + V.w < P0 - 100) return; const bank = x => Math.max(0, F(x) - WL) + (front ? 7 : 40);
    if (!front) { MOWQ.deep(PA, PB, WL, 110, t, { bank }); for (let i = 0; i < 6; i++) { const x = P0 + 180 + i * 330; if (Math.abs(x - V.x - V.w / 2) < V.w / 2 + 160) put(P().reed(i), x, WL + 40, 0.7, Math.sin(t + i) * 0.02, i & 1 ? 1 : -1); } return; }
    MOWQ.surface(PA, PB, WL, 66, t, { bank }); for (let i = 0; i < 6; i++) { const x = P0 + 180 + i * 330; if (x > V.x - 60 && x < V.x + V.w + 60) lines([[x - 34, WL + 5, x - 10, WL + 8, x + 24, WL + 5]], 2, 'rgba(248,245,234,0.8)'); }
    FROGS.forEach((x, i) => { if (x < V.x - 160 || x > V.x + V.w + 160) return; const u = st.frog && st.frog[i] ? (t - st.frog[i]) : 9, hop = u < 0.6 ? Math.sin(u / 0.6 * Math.PI) * 26 : 0, dip = u < 0.3 ? 9 : 0, wob = MOWQ.wave(x, t) * 0.7; put(P().lily(i), x, WL + 6 + dip + wob, 1); lines([[x - 112, WL + 11 + dip + wob, x - 60, WL + 21 + dip + wob, x, WL + 24 + dip + wob, x + 60, WL + 21 + dip + wob, x + 112, WL + 11 + dip + wob]], 2, 'rgba(248,245,234,0.7)'); put(P().frog(u < 0.6 ? 1 : 0), x - 12, WL + 5 - hop + wob, 0.62, 0, i & 1 ? 1 : -1); });
  }
  function bridge(st, V, t, front) { // the little brook and what is left of its bridge
    const y = L(G0) + 6, bank = x => Math.max(0, F(x) - GW) + (front ? 7 : 40); if (!front) { MOWQ.deep(GA, GB, GW, 90, t, { bank }); put(Q.ramp(), G0, y); put(Q.stump(), G1, y); put(Q.out(), G0 - 420, L(G0 - 420) + 4); for (const [x, k] of [[G0 + 120, 0], [G0 + 420, 2]]) put(P().reed(k), x, GW + 44, 0.52, Math.sin(t + k) * 0.03); return; }
    MOWQ.surface(GA, GB, GW, 70, t * 1.6, { bank }); const w = MOWQ.wave((G0 + G1) / 2, t) * 0.7; put(P().lily(1), (G0 + G1) / 2, GW + 4 + w, 0.86); put(P().frog(st.sk && st.sk.leap && t - st.sk.leap < 1.2 ? 1 : 0), (G0 + G1) / 2 - 10, GW + 3 + w, 0.56);
  }
  function warm(st, V, t) { // warm air over the pond: it carries petals up
    for (const x of AIR) { if (x < V.x - 140 || x > V.x + V.w + 140) continue; const A = [], D = []; for (let i = 0; i < 11; i++) { const u = (t * 0.42 + i * 0.391) % 1, X = x + (K.hash(i * 3.7) - 0.5) * 120, y = WL - 16 - u * 440, l = 70 + K.hash(i) * 60, s = 1 + u * 0.6, w = Math.sin(t * 2 + i) * 5; if (Math.sin(u * Math.PI) < 0.25) continue; (i % 3 ? A : D).push([x + (X - x) * s + w, y, x + (X - x) * s - 9 + w, y - l * 0.33, x + (X - x) * (s + 0.06) + 9 - w, y - l * 0.66, x + (X - x) * (s + 0.1), y - l]); } lines(A, 3, 'rgba(255,252,236,0.75)', { a: 0.4, b: 0.4 }); lines(D, 1.7, 'rgba(110,116,104,0.5)', { a: 0.4, b: 0.4 });
      for (let i = 0; i < 9; i++) { const u = (t * 0.55 + i / 9) % 1, y = WL - u * 480, a = t * 3 + i * 2.1; ctx.globalAlpha = Math.min(1, Math.sin(u * Math.PI) * 1.8); put(Q.petal(i), x + Math.sin(a) * (44 + u * 34), y - 14, 0.7 + 0.2 * Math.cos(a), a); } ctx.globalAlpha = 1; }
  }
  function wall(st, V) {
    if (st.c.bricks[9].off && V.x < W1 + 20 && V.x + V.w > W1 - 60) put(Q.teeth(), W1, WT + 20); // (what is left of it in the earth behind it)
    for (const q of st.c.bricks) { if (q.off || q.x > V.x + V.w + 40 || q.x + 256 < V.x - 40) continue; const n = NOTCH.filter(w => w[1] > q.x && w[0] < q.x + 256); ctx.save(); if (n.length) { ctx.beginPath(); ctx.rect(q.x - 30, WT - 80, 320, 460); for (const w of n) MOWQ.jag(w[1] - w[0]).forEach(([x, y], i) => (i ? ctx.lineTo(w[0] + x, WT + y) : ctx.moveTo(w[0] + x, WT + y))); ctx.clip('evenodd'); } blitSprite(MOWA.bricks(q.i), q.x, WT + 20); ctx.restore(); }
    for (const w of NOTCH) if (w[1] > V.x - 40 && w[0] < V.x + V.w + 40 && !st.c.bricks.some(q => q.off && q.x + 256 > w[0] && q.x < w[1])) put(Q.notch(w[1] - w[0]), w[0], WT);
  }
  const POOLK = { deep: '#2f6c84', mid: '#63a5b2', lite: '#c0ded8', foam: '#f8f5ea', line: '#24485a' };
  function pool(st, V, t, front) {
    if (V.x + V.w < POOL - 60) return; const a = POOL - 10, b = Math.max(V.x + V.w + 40, a + 200), bot = Math.max(V.y + V.h + 40, PW2 + 200), c = raw();
    if (!front) { c.fillStyle = '#5f97a2'; c.fillRect(a, PW2 - 24, b - a, bot - PW2 + 24); const tl = Q.tiles(); for (let x = a; x < b; x += 360) if (x + 360 > V.x) blitSprite(tl, x, PW2 - 44); for (let x = a; x < b; x += 240) if (x + 260 > V.x) blitSprite(Q.kerbs(), x, PW2 - 44); const g = c.createLinearGradient(0, PW2, 0, PW2 + 420); g.addColorStop(0, 'rgba(150,206,204,0.3)'); g.addColorStop(0.5, 'rgba(46,112,136,0.7)'); g.addColorStop(1, 'rgba(22,62,86,0.94)'); c.fillStyle = g; c.fillRect(a, PW2 - 4, b - a, bot - PW2 + 4); put(P().deck(0), POOL + 1420, PW2 - 48, 0.9); return; }
    const wv = x => PW2 + Math.sin(x * 0.026 + t * 2.6) * 4 + Math.sin(x * 0.011 - t * 1.9) * 4 + (st.m.wet ? Math.sin(x * 0.02 - (t - st.m.wet) * 9) * 13 * Math.exp(-(t - st.m.wet) * 1.1) : 0); MOWQ.surface(a, a + 2400, PW2, bot - PW2, t, { f: wv, K: POOLK, bank: () => bot - PW2, soft: true });
    // light that wanders over the tiles
    const N = []; for (let i = 0; i < 34; i++) { const x = a + 30 + (i * 97.3 + t * 14) % 2100, y = PW2 + 20 + (i * 37) % 170; if (x < V.x - 40 || x > V.x + V.w + 40 || Math.sin(t * 1.6 + i * 1.7) < -0.2) continue; N.push([x - 26, y, x - 10, y - 7, x + 6, y, x + 20, y + 6, x + 34, y + 1]); } lines(N, 2.4, 'rgba(232,248,240,0.4)');
    put(Q.rim(), POOL, PW2 - 30);
  }
  function skateDraw(st, t) {
    const sk = st.sk || { x: SKATE, y: L(SKATE), turn: 0, rot: 0 }; if (sk.eaten) return; const jig = st.state === 'skate' && !sk.air ? Math.sin(t * 60) * 1.2 : 0; ctx.save(); ctx.translate(sk.x, sk.y + 4 + jig); if (st.state === 'crash') { ctx.translate(0, -90); ctx.rotate(sk.rot); ctx.translate(0, 90); } else ctx.rotate(sk.rot);
    for (const x of [-92, -64, 70, 98]) { ctx.save(); ctx.translate(x, -24); ctx.rotate(sk.turn); blitSprite(P().skwheel(), 0, 0); ctx.restore(); } blitSprite(P().skate(), 0, 0); if (st.state === 'skate' && sk.vx > 420) { const S = []; for (let i = 0; i < 7; i++) { const l = 40 + ((t * 900 + i * 131) % 170), y = -24 - i * 33; S.push([-140 - l, y, -180 - l, y + 1.4, -230 - l, y]); } lines(S, 3.4, 'rgba(255,252,238,0.75)', { a: 0.5, b: 0.5 }); } ctx.restore();
  }
  function man(st, h, t) {
    if (h.hidden) return; const x = h.x, y = h.y + 5, o = {}, m = st.m, run = st.state === 'go', close = m.mode === 'hunt' && h.x - m.x < 210; if (run && !h.fl && !h.fly && !h.in && !h.climb && !h.jet) { const g = surf(st, h.x, h.y), c = raw(); c.fillStyle = 'rgba(30,20,24,0.32)'; c.beginPath(); c.ellipse(x, g + 5, h.air ? 12 : 17, 4, 0, 0, 6.3); c.fill(); }
    if (h.fl) { const tilt = clamp(h.vx / 1600, -0.1, 0.22) + Math.sin(t * 2.4 + h.id) * 0.06 + (h.spin ? Math.sin(t * 22) * 0.6 : 0); ctx.save(); ctx.translate(x, y - 44); ctx.rotate(tilt); blitSprite(P().seed(), 0, 0); ctx.restore(); return he(h, x, y, { pose: 'hang', grounded: false, vy: 0, vx: 0, tilt: 0.12, mood: h.spin ? 'dizzy' : h.vy > 120 ? 'scared' : 'wow' }); }
    if (h.seedOff && t - h.seedOff < 1.2) { const u = (t - h.seedOff) / 1.2; ctx.globalAlpha = 1 - u; put(P().seed(), x - 30 - u * 40, y - 60 - u * 120, 1, -0.3 - u * 0.4); ctx.globalAlpha = 1; }
    if (h.fly || h.spin) o.rot = (h.fly ? h.fly.t * (h.fly.wait ? 9 : 5) : t * 7) * (h.id ? 1 : 1), o.mood = 'scared', o.grounded = false; else if (h.jet) { o.pose = 'cheer'; o.mood = 'wow'; o.grounded = false; } else if (h.climb) { o.pose = 'climb'; o.grounded = false; }
    else if (st.state === 'skate' || h.in) { o.pose = h.id ? undefined : 'sit'; o.vx = 0; o.grounded = true; o.mood = st.sk && st.sk.air ? 'wow' : close ? 'scared' : 'happy'; if (h.id) o.hands = t - (h.kick || -9) < 0.14 ? [[-16, -10], [14, -24]] : [[-13, -20], [15, -20]]; }
    else if (st.state === 'end') { o.pose = 'sit'; o.mood = 'happy'; if (st.t > 1.5) o.pose = 'cheer'; } else if (st.state === 'wake') o.mood = 'scared'; else if (h.hold) { o.pose = h.at && h.at.k === 'lid' ? 'carry' : 'pull'; o.mood = 'fierce'; o.tilt = h.at && h.at.k === 'lid' ? 0 : -0.16 * h.face; } else if (h.duck && !h.air) { o.pose = 'crouch'; if (st.state === 'under') o.mood = 'scared'; } if (h.trip > 0) o.mood = 'dizzy'; else if (!o.mood && close) o.mood = 'scared';
    const cut = t - h.slash, sl = h.id === 0 && cut < 0.2, f = h.face; if (sl && !h.fly) { const u = clamp(cut / 0.14, 0, 1), a = h.side ? -2 + u * 2.7 : 0.9 - u * 2.6; o.hands = [[-11 * f, -14], [f * 17 * Math.cos(a) + f * 4, -19 + Math.sin(a) * 15]]; o.pose = o.pose === 'sit' ? 'sit' : undefined; }
    for (const k of Object.keys(o)) if (o[k] === undefined) delete o[k]; he(h, x, y, o);
    if (h.id === 0 && !h.climb && st.state !== 'end') { const u = clamp(cut / 0.14, 0, 1), a = sl ? (h.side ? -2 + u * 2.7 : 0.9 - u * 2.6) : h.fly ? h.fly.t * 9 : -0.7 + (Math.abs(h.vx) > 60 ? Math.sin(t * 15) * 0.16 : Math.sin(t * 2) * 0.05), hx = sl ? 21 * Math.cos(a) + 5 : 17, hy = sl ? -24 + Math.sin(a) * 18 : -15; ctx.save(); ctx.translate(x, y); ctx.scale(f, 1); if (sl) { const c0 = h.side ? -2 : 0.9, w = (a - c0) * 0.85, A = Quill.path(g => { for (let i = 0; i <= 12; i++) { const e = a - w * i / 12; g.lineTo(5 + Math.cos(e) * 62, -22 + Math.sin(e) * 62); } for (let i = 12; i >= 0; i--) { const e = a - w * i / 12, q = 62 - 26 * Math.sin((1 - i / 12) * 2.4) * (1 - u * 0.5); g.lineTo(5 + Math.cos(e) * q, -22 + Math.sin(e) * q); } g.closePath(); }), c = raw(); Quill.fill(c, A, st.gold ? 'rgba(250,216,122,0.85)' : 'rgba(252,250,238,0.85)'); Quill.lines(c, [0.25, 0.6].map(k => { const q = []; for (let i = 0; i <= 8; i++) { const e = a - w * i / 9 * 0.9; q.push(5 + Math.cos(e) * (60 - k * 20), -22 + Math.sin(e) * (60 - k * 20)); } return q; }), 1.4, 'rgba(70,84,74,0.55)', { smooth: true, a: 0.1, b: 0.6 }); } ctx.translate(hx, hy); ctx.rotate(a); if (st.gold) Lumen.lamp(26, 0, 60, '#ffe08a', 0.6); blitSprite(Q.thorn(st.gold ? 1 : 0), 0, 0); ctx.restore(); }
    if (h.mess > 0) { ctx.globalAlpha = Math.min(1, h.mess); for (let i = 0; i < 6; i++) put(MOWA.clip(i), x + [-9, 8, 0, -12, 11, 3][i], y - [38, 34, 44, 20, 16, 8][i], 0.5, i * 1.7 + (h.air ? t * 3 : 0)); ctx.globalAlpha = 1; }
  }
  // the grass it throws: always there while it mows
  function fountain(st, t) {
    const m = st.m; if (!m.shake || m.mode === 'away' || m.wet || m.dive || st.state === 'wake') return; const lawn = m.x < P0 || (m.x > P1 && m.x < W0) || (m.x > CRASH && m.x < POOL) ? 1 : 0; if (!lawn) return; for (let i = 0; i < 30; i++) { const T = 0.75 + (i % 5) * 0.1, u = (t / T + i * 0.37) % 1, s = i % 3 === 0 ? -1 : 1, x0 = s > 0 ? m.x - 20 : m.x - 420, vx = s > 0 ? 60 + K.hash(i * 3.1) * 230 : -80 - K.hash(i) * 200, vy = 230 + K.hash(i * 1.7) * 330, x = x0 + vx * u * T, y = m.y - 60 - (vy * u * T - 460 * u * u * T * T); if (y > m.y + 6) continue; ctx.globalAlpha = Math.min(1, (1 - u) * 3); put(MOWA.clip(i), x, y, 0.8 + (i % 4) * 0.14, u * 9 + i); } ctx.globalAlpha = 1;
  }
  function draw(st) {
    Q = MOWQ.pic; const V = Cam.view(), t = st.clock, see = (x, m = 180) => x > V.x - m && x < V.x + V.w + m, m = st.m, mown = st.mown = Math.max(st.mown || 0, m.mode === 'away' ? 0 : m.x - 40), lawn = x => x < P0 - 30 || (x > P1 + 60 && x < W0 - 40) || (x > CRASH + 60 && x < POOL - 60);
    // the plants right behind them stand tall in front of the mower and are stubble behind it
    for (let i = Math.max(-4, Math.floor((V.x - 220) / 88)); i * 88 < V.x + V.w + 220; i++) { const x = i * 88 + K.hash(i * 1.3) * 52, k = Math.floor(K.hash(i * 2.9) * 8); if (lawn(x)) { if (st.c.gates.some(q => Math.abs(q.x - x) < 70) || Math.abs(x - ROCK) < 260 || (x > DITCH - 170 && x < DITCH + 170)) continue; if (x < mown) put(P().mown(k), x, L(x) + 4, 1.15); else { const near = clamp(1 - Math.abs(x - m.x - 60) / 150, 0, 1) * (m.shake ? 1 : 0); put(P().tall(k), x, L(x) + 3, 0.62 + K.hash(i) * 0.22, Math.sin(t * 1.5 + i) * 0.02 + near * (0.3 + Math.sin(t * 40 + i) * 0.08), i & 1 ? 1 : -1); } } else if (x > W1 + 300 && x < CRASH - 60 && i % 2 === 0 && !(x > G0 - 60 && x < G1 + 60)) put(Q.side([0, 1, 3, 2, 6, 4, 5, 1, 2][(i >> 1) % 9]), x, L(x) + 2, 0.66 + K.hash(i) * 0.2); }
    if (see(FENCE, 700)) for (const x of [-330, 0, FENCE]) if (!(x === FENCE && st.fence) && m.mode !== 'away' && st.state !== 'wake') put(P().fence(), x, L(x) + 6);
    if (V.x + V.w > POOL - 60) pool(st, V, t, false); if (see(ROCK, 460)) rock(st, t); wall(st, V); pond(st, V, t, false);
    // the arches over the path stand behind it
    if (V.x + V.w > SKATE - 200 && V.x < CRASH + 200) for (const q of st.c.ride) if (q.k !== 'J' && see(q.x, 260)) { const y = L(q.x) + 5; for (const s of [-1, 1]) put(Q.post(), q.x + s * 180, L(q.x + s * 180) + 9); put(Q.arch(), q.x, y - 454); }
    const beast = () => { const d = m.mode === 'stall'; MOWA.mower(m.x, m.y + 4, { t, turn: m.turn, rot: m.rot, shake: d ? 0 : m.shake, spin: d ? t * 0.6 : undefined, mad: m.mad, lamp: m.mode === 'choke' ? 0.35 : d ? 0.14 + 0.1 * Math.sin(t * 5) : m.lamp, wink: m.mode === 'choke' || m.wet }); }, wet = m.dive > 0; if (wet) beast(); // (in the pool it is behind the edge)
    for (const l of lands()) if (V.x < (l.to === Infinity ? l.x1 : l.to) + 40 && V.x + V.w > Math.max(l.from, l.x0) - 40) l.draw();
    if (V.x + V.w > W1 && V.x < CRASH) for (let i = Math.max(0, Math.floor((V.x - W1 - 140) / 122)); W1 + 90 + i * 122 < Math.min(CRASH + 20, V.x + V.w + 90); i++) { const x = W1 + 90 + i * 122; if (x > G0 - 50 && x < G1 + 50) continue; put(Q.pave(i), x, F(x) + 5, 1, Math.atan2(F(x + 52) - F(x - 52), 104)); }
    if (see((G0 + G1) / 2, 700)) bridge(st, V, t, false); if (V.x + V.w > P0 - 200 && V.x < P1 + 200) warm(st, V, t);
    if (st.part === 2 || see(9040, 300)) for (const k of [0, 1]) { const x = TAPS[k]; if (!see(x)) continue; let j = -1; JETS.forEach((q, i) => { const a = jetAt(st, i); if (TAP(i) === k && a > -0.7 && a < S.jetT - S.jetOn) j = i; }); put(P().tap(), x, F(x) + 5, 0.72, 0, j >= 0 && JETS[j] < x ? -1 : 1); }
    // the Chomper: behind them, except while it drives over their heads
    if (m.mode !== 'away' || st.state === 'wake') if (st.state !== 'under' || m.x - 690 > DITCH + 60) { if (st.state === 'wake' && !st.fence) { ctx.globalAlpha = 0.9; } if (!wet && see(m.x - 400, 900)) beast(); ctx.globalAlpha = 1; }
    if (st.state === 'wake' || m.mode === 'away') for (const x of [-330, 0, FENCE]) if (!(x === FENCE && st.fence)) { const s = st.state === 'wake' && !st.fence ? Math.sin(t * 70 + x) * 0.012 * (1 + st.t) : 0; put(P().fence(), x, L(x) + 6, 1, s); if (st.state === 'wake' && !st.fence) Lumen.lamp(x + 40, L(x) - 180, 200, '#ffe9a0', 0.9 * clamp(st.t, 0, 1)); }
    if (m.mode === 'stall' || m.mode === 'wake' || (st.part >= 4 && m.x >= STOP)) put(Q.heap(), STOP - 1085, L(STOP) + 6, 1);
    if (V.x + V.w > POOL - 60) { const bob = Math.sin(t * 2.4) * 5 + (st.state === 'end' ? (st.bob || 0) * 26 * Math.cos(st.t * 9) : 0), rock0 = Math.sin(t * 1.6) * 0.03 + (m.wet ? Math.sin((t - m.wet) * 5) * 0.12 * Math.exp(-(t - m.wet)) : 0), bx = POOL + 1290, by = PW2 - 34 + Math.sin(t * 2) * 6; put(P().ball(), bx, by, 0.9, t * 0.2); put(Q.ballLight(), bx, by, 0.9); put(P().duck(), DUCK, PW2 + 18 + bob, 1, rock0); }
    if (see(LID, 300) && m.mode === 'stall' || (m.mode === 'wake')) lid(st, gateOf(st, 'lid'), t);
    for (const q of st.c.gates) if (see(q.x, 320)) { if (q.k === 'grass' && mown < q.x - 40) clump(st, q, t); else if (q.k === 'stalk' && mown < q.x) stalk(st, q, t); else if (q.k === 'hose') hose(st, q, t); else if (q.k === 'string') cata(st, q, t); }
    for (const q of st.c.hops) if (see(q.x)) { const y = F(q.x) + 5; if (q.off) { if (q.k === 'snail') { const u = t - q.off; if (u < 1.6) put(P().snail(), q.x + u * 60, y - Math.sin(Math.min(1, u / 1.4) * Math.PI) * 300, 0.6, u * 7); } continue; } if (q.k === 'pots') put(P().pots(q.i), q.x, y, 0.74); else if (q.k === 'snail') put(P().snail(), q.x + Math.sin(t * 0.7) * 5, y, 0.6); else if (q.k === 'root') put(BIRD.pic.root(q.i % 2), q.x, y - 2, 0.7); else put(Q.peb(q.i), q.x, y); }
    if (V.x + V.w > SKATE - 200 && V.x < CRASH + 200) for (const q of st.c.ride) if (see(q.x, 220)) { const y = L(q.x) + 5; if (q.k === 'J') { if (!q.hit) put(Q.kerb(q.i), q.x, y); } else { const u = q.cut || q.hit ? clamp((t - (q.cut || q.hit)) / 0.7, 0, 1) : 0; if (u < 1) { ctx.globalAlpha = Math.min(1, (1 - u) * 2); put(P().vine(q.i), q.x, y - 456 + (q.cut ? u * 190 : 0), 0.92, Math.sin(t * 1.4 + q.i) * 0.03 + u * 0.5); ctx.globalAlpha = 1; } } }
    if (see(CRASH + 110, 260)) put(BIRD.pic.root(0), CRASH + 110, L(CRASH + 110) + 8, 1.7);
    for (const q of st.c.dew) if (!q.got && see(q.x, 30) && !(q.mow && m.mode !== 'stall') && !(q.sky && st.part < 5)) put(P().dew(), q.x, q.y + (reduceMotion ? 0 : Math.sin(t * 3 + q.x * 0.03) * 3), 0.62, Math.sin(t * 2 + q.x) * 0.1);
    for (const q of st.c.bees) if (see(q.x, 60)) put(P().bee((t * 26 | 0) & 1), q.x + Math.sin(t * 3 + q.i) * 10, q.y, 0.95, Math.sin(t * 5 + q.i) * 0.12 + (t - (q.hit || -9) < 0.6 ? t * 14 : 0), -1);
    if (m.mode === 'stall') STEAM.forEach((d, i) => vent(STOP - d, L(STOP) - MOWA.top(d), steamAt(st, i), t));
    if (st.state !== 'under') fountain(st, t);
    if (st.state === 'skate' || st.h.some(h => h.in) || (!st.sk && see(SKATE, 260)) || st.state === 'crash' || (st.sk && !st.sk.eaten)) { if (st.state === 'skate' || !st.sk) { if (st.h[1].in || st.state === 'skate') man(st, st.h[1], t); skateDraw(st, t); if (st.h[0].in || st.state === 'skate') man(st, st.h[0], t); } else skateDraw(st, t); }
    if (st.state !== 'skate') for (const h of st.h) if (!h.in) man(st, h, t);
    if (st.state === 'under' && m.x - 690 <= DITCH + 60) { const k = clamp((m.x - DITCH + 200) / 300, 0, 1), c = raw(); c.fillStyle = `rgba(22,14,26,${0.5 * k})`; c.fillRect(V.x - 10, V.y - 10, V.w + 20, V.h + 20); for (const h of st.h) man(st, h, t); beast(); fountain(st, t); if (k > 0.3) { const S = []; for (let i = 0; i < 18; i++) { const u = (t * 2.2 + i / 18) % 1, x = DITCH + (K.hash(i) - 0.5) * 260, y = F(x) - 6 - u * 110; if (u < 0.85) S.push([x, y, x + Math.sin(i + t * 3) * 8, y - 18, x + Math.sin(i) * 9, y - 36]); } lines(S, 2.8, 'rgba(240,244,216,0.6)', { a: 0.5, b: 0.5 }); } Lumen.lamp(DITCH, L(DITCH) + 40, 170, '#fff0c8', 0.8); }
    pond(st, V, t, true); if (see((G0 + G1) / 2, 700)) bridge(st, V, t, true); if (st.part === 2 || see(9040, 700)) JETS.forEach((x, i) => { if (see(x, 460)) spray(V, x, i, jetAt(st, i), t); });
    const ho = gateOf(st, 'hose'); if (ho.done && see(JET, 200) && mown < JET + 200) { const u = clamp((t - ho.done) / 0.3, 0, 1); MOWA.water(JET, F(JET) - 28, F(JET) - 28 - (F(JET) - WT + 60) * u, 40, t, 0.95); Lumen.lamp(JET, 860, 200, '#e8f4ee', 0.3); }
    if (V.x + V.w > POOL - 60) pool(st, V, t, true);
    for (let i = Math.max(-4, Math.floor((V.x - 60) / 66)); i * 66 < V.x + V.w + 60; i++) { const x = i * 66 + K.hash(i * 3.3) * 40, k = Math.floor(K.hash(i * 1.9) * 8); if (!lawn(x) || (x > DITCH - 150 && x < DITCH + 150)) continue; if (x < mown) put(P().mown(k), x, L(x) + 17, 0.8); else put(P().tuft(k), x, L(x) + 19, 0.36, Math.sin(t * 1.8 + i) * 0.04); }
  }
  const TAPS = [8505, 9320], TAP = i => (i < 2 ? 0 : 1); // (which sprinkler throws which jet)
  function spray(V, x, i, a, t) { // a jet of the sprinkler: up out of its nozzle and down on the lawn
    const y = F(x), on = S.jetT - S.jetOn, warn = a > -0.6 && a <= 0 ? (a + 0.6) / 0.6 : 0; if (a <= 0) { put(Q.puddle(), x, y + 5); const L2 = []; for (const k of [0, 1, 2]) { const u = (t * (0.7 + warn) + k / 3) % 1, w = 10 + u * 30; if (u < 0.85) L2.push([x - w, y + 5, x - w * 0.7, y + 5 - w * 0.12, x, y + 5 - w * 0.17, x + w * 0.7, y + 5 - w * 0.12, x + w, y + 5, x + w * 0.7, y + 5 + w * 0.1, x, y + 5 + w * 0.14, x - w * 0.7, y + 5 + w * 0.1, x - w, y + 5]); } lines(L2, 1.6 + warn, `rgba(250,248,236,${0.55 + 0.45 * warn})`, { a: 0, b: 0 }); for (let k = 0; k < 7 * warn; k++) { const u = (t * 2.4 + k / 7) % 1; put(P().dew(), x + Math.sin(k * 5) * 30, y - 330 * (1 - u), 0.4); } if (a < -0.24) return; }
    const tx = TAPS[TAP(i)], sd = x > tx ? 1 : -1, x0 = tx + 46 * sd, y0 = F(tx) - 104, x1 = x, y1 = y + 4, h = 420, N = 22, P2 = [], at0 = u => [x0 + (x1 - x0) * (0.25 * u + 0.75 * u * u * (3 - 2 * u)), y0 + (y1 - y0) * u - 4 * h * u * (1 - u)]; let len = 0; for (let k = 0; k <= N; k++) { const p = at0(k / N); if (k) len += Math.hypot(p[0] - P2[k - 1][0], p[1] - P2[k - 1][1]); P2.push([p[0], p[1], len]); }
    const at = (s, off) => { let k = 1; while (k < N && P2[k][2] < s) k++; const A = P2[k - 1], B = P2[k], f = clamp((s - A[2]) / (B[2] - A[2] || 1), 0, 1.2), dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1; return [A[0] + dx * f - dy / l * off, A[1] + dy * f + dx / l * off]; }, s1 = len * clamp((a + 0.24) / 0.32, 0, 1), s0 = len * (a > on - 0.2 ? clamp(1 - (on - a) / 0.2, 0, 1) : 0);
    put(Q.puddle(), x, y + 5, 1.2); if (s1 - s0 > 20) MOWQ.gush(at, s => 9 + 11 * Math.pow(clamp(s / len, 0, 1), 1.5) + Math.sin(s * 0.03 - t * 9) * 1.2, s0, s1, len, t * 1.5); const D = []; for (let k = 0; k < 16; k++) { const v = (t * 1.3 + k / 16) % 1, s = len * v; if (s < s0 || s > s1) continue; const p = at(s, (k % 2 ? 1 : -1) * (14 + 26 * v)); D.push([p[0], p[1], p[0] + (x1 - x0) * 0.012, p[1] + (v > 0.5 ? 13 : -9)]); } lines(D, 4, '#33525a', { a: 0.5, b: 0 }); lines(D, 2.2, '#eef3ea', { a: 0.5, b: 0 });
    if (a > 0.06 && a < on) for (let k = 0; k < 9; k++) { const v = (t * 1.9 + k / 9) % 1, q = k / 8 - 0.5; QWater.foam(x + q * 44 * (1 + v * 1.7), y + 3 - Math.sin(v * 3.1) * (14 + k % 3 * 10), 7 + 10 * Math.sin(v * 3.1), k, MOWQ.K, Math.min(1, (1 - v) * 3), k + v); } Lumen.lamp(x, y - 60, 130, '#e8f4ee', 0.3);
  }
  function vent(x, y, a, t) { // a slot in its back that blows steam: it glows and mutters first
    const warn = a > -0.6 && a <= 0 ? (a + 0.6) / 0.6 : 0, hot = a > 0 ? 1 : warn; put(Q.slot(0), x, y + 5); if (hot > 0) { ctx.globalAlpha = hot; put(Q.slot(1), x, y + 5); ctx.globalAlpha = 1; } const n = a > 0 ? 13 : warn > 0 ? 3 : 0; for (let i = 0; i < n; i++) { const u = (t * 2.3 + i / n) % 1, r = a > 0 ? 15 + u * 34 : 6 + u * 10, h = a > 0 ? 190 : 36; GQ.lump(x + Math.sin(i * 3 + t * 5) * 11 * u, y - u * h - r * 0.4, r, i, 'steam', Math.min(1, (1 - u) * 2) * 0.95, i * 1.3 + u); }
  }

  /* ---------- HUD ---------- */
  function hud(st) {
    { const big = hudBig(), fs = big ? 20 : 14, s = fmtTime(G.time); ctx.font = K.FONT(fs); const w = ctx.measureText(s).width + 28, h = big ? 40 : 28; pill(W - HUD.right, 12, w, h, 'right'); text(s, W - HUD.right - 14, 12 + h / 2 + 0.5, fs, st.waiting ? '#aab' : C.paper, 'right', 'body'); }
    HUD.count(0, (c, x, y) => { c.save(); c.translate(x, y); c.scale(0.46, 0.46); blitSprite(P().dew(), 0, 0); c.restore(); }, st.dew, st.total);
    if (st.waiting) K.drawMsg(st, { text: K.BREAK, col: '#ffffff', t: 1, life: 2 }, W - 150); else K.drawMsg(st, st.msg, W - 150);
    if (G.introT > 0 || st.waiting) return; const m = st.m, gap = rear(st) - m.x; if (m.mode === 'hunt' && st.state === 'go' && gap < 170 && !st.h.some(h => h.fl)) { const a = clamp((170 - gap) / 130, 0, 1) * (0.7 + 0.3 * Math.sin(G.clock * 12)), g = ctx.createLinearGradient(0, 0, 230, 0); g.addColorStop(0, `rgba(255,60,40,${0.4 * a})`); g.addColorStop(1, 'rgba(255,60,40,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 230, H); }
    const LIM = { hop: 4, skhop: 5, kick: 16, ivy: 4, pgrass: 3, bgrass: 3, jet: 4 }; for (const id of [0, 1]) { const pl = plan(st, id), h = st.h[id]; if (!pl.say || h.hidden) continue; const [w, s, key] = pl.say; if ((st.did[key] || 0) >= (LIM[key] || 99)) continue; const o = st.h[1 - id], sd = Math.abs(o.x - h.x) < 120 ? (h.x < o.x || (h.x === o.x && !id) ? -50 : 50) : 0; HUD.prompt(id, w, s, { at: [h.x + sd, h.y - (h.fl ? 150 : 52)] }); }
  }

  MODES.mowrun = {
    softOf(q, u) { GQ.puffOf(q, u); },
    S, plan, start, draw, backdrop, test: { F, L, ROCK, SKATE, CRASH, DITCH, STOP, DUCK, POOL, DASH, GATES },
    medals: { bronze: 'Escape the Chomper', goals: [
      { key: 'time', gold: S.goldT, silver: S.silverT },
      { key: 'caught', gold: 1, silver: 4, text: n => (!n ? 'Never munched' : n === 1 ? 'Munched once at most' : `Munched at most ${n} times`), gap: (v, n) => { const d = Math.max(1, Math.ceil(v - n)); return `munched ${d} fewer time${d === 1 ? '' : 's'}`; } },
      { key: 'dew', gold: 0.75, silver: 0.5, more: true, pct: true, word: 'the dewdrops' },
    ] },
    medalValues() { const st = G.mst, s = st.stats; return s ? { caught: s.caught, dew: st.dew / (st.total || 1) } : {}; },
    setup(st, lv) {
      st.stats = { caught: 0, vines: 0, bumps: 0, bees: 0, dips: 0, wet: 0, hot: 0, helps: 0 }; st.inT = [G.time, G.time]; st.personT = G.time; for (const row of lv.grid) row.fill('.'); start(st); const X = this.testX;
      if (X) { st.fence = 0.01; for (const q of st.c.gates) if (q.x < X - 40) q.done = 0.01; if (X > ROCK) st.kite = 0.01; if (X > ROCK + 500) st.rockOff = 0.01; const m = st.m; m.mode = 'hunt'; m.x = X - 460; m.y = L(m.x - 300); for (const q of st.c.bricks) if (m.x > q.x + 40) q.off = 0.01; st.h.forEach(h => { h.x = X + (h.id ? -30 : 30); h.y = F(h.x); });
        if (X > SKATE + 100 && X < CRASH) { st.part = 2; st.h.forEach(h => { h.in = true; }); ride0(st); Object.assign(st.sk, { x: X, y: L(X), vx: 420 }); } if (X === DITCH) { st.sk = { x: STOP - 90, y: L(STOP), rot: 0, turn: 0 }; st.part = 4; to(st, 'under'); m.x = DITCH - 330; } if (X > DITCH + 200) { st.sk = { x: 0, y: 0, eaten: true }; st.part = 4; if (X < STOP) { m.x = STOP; mto(st, 'stall'); m.y = L(STOP); } else m.mad = 1; } mirror(st); }
    },
    pictures() {
      const Q = MOWQ, p = Q.pic; Q.bars(); Q.bag(); Q.cutter(); Q.body(); Q.fan(); Q.cage(); for (const r of [94, 68]) { Q.wheel(r, r > 80 ? 1 : 0); Q.sheen(r); } for (const [, , r] of MOWA.EYES) { for (const s of [0, 1, 2]) Q.eye(r, s); Q.brow(r); }
      for (const i of [0, 1, 2, 3, 4, 5]) { Q.clip(i); p.mown(i); } for (const i of [0, 1, 2, 3]) p.stub(i); for (const i of [0, 1]) { p.frog(i); p.bee(i); p.slot(i); } p.thorn(0); p.thorn(1); for (const w of NOTCH) p.notch(w[1] - w[0]); p.knot(); p.nozzle(); p.box(); p.lid(); p.seed(); p.heap(); p.teeth(); GQ.puffs('steam', 'smoke', 'leaf', 'fire', 'dust', 'water'); GARD.wings(); QWater.sheet(96, Q.K); QWater.veil(96, Q.K);
    },
    step(dt) { tick(G.mst, dt); },
    backdrop() { const st = G.mst; if (!st.h) return false; backdrop(st); return true; },
    draw() { const st = G.mst; if (!st.h) return; const p = st.part; Lumen.look(p === 4 ? { day: 0.9, haze: 0.06, mist: 0, deep: 0.35, shadow: 0.35 } : { day: 1, haze: p === 0 ? 0.12 : 0.07, mist: 0, deep: 0.25 }); draw(st); K.hide(st); },
    drawTop() { const st = G.mst; K.unhide(st); if (!st.h) return; K.drawParts(st, 0); for (const q of st.pops) wordPop(q); },
    hud() { const st = G.mst; if (st.h) hud(st); },
    stats() {
      const st = G.mst, s = st.stats; if (!s) return []; const out = [{ label: 'Dewdrops', value: st.dew + ' of ' + st.total }, { label: 'Munched', value: String(s.caught) }, { label: 'Ivy cut', value: s.vines + ' of ' + RIDE.filter(q => q[0] === 'V').length }];
      out.push(s.caught + s.bees + s.wet + s.hot + s.bumps === 0 ? '★ Not one scratch!' : 'Bees met: ' + s.bees + '. Soaked: ' + (s.wet + s.dips) + '. Bumps: ' + (s.bumps + s.hot) + '.'); const hl = K.helpLine(s.helps); if (hl) out.push(hl); return out;
    },
  };

  /* ---------- the level ---------- */
  SHRUNK.defs.mowrun = {
    name: 'Lawnmower Escape', recordName: 'Lawnmower Escape 2', world: 30, drawn: true, kind: 'team', mode: 'mowrun', ownStep: true, ownHUD: true, noFalls: true, big: true, act: { labels: ['slash', 'bend'] },
    cam: { zoom: 1.25, min: 0.66, look: 90, pad: [150, 120], y: 0.79, leash: false },
    legend: {
      pip: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>S</kbd> duck <kbd>F</kbd> slash with the thorn',
      bo: '<kbd>←</kbd><kbd>→</kbd> run <kbd>↑</kbd> jump <kbd>↓</kbd> duck <kbd>/</kbd> bend, pinch, lift',
      pad: 'stick runs, down ducks, <span data-glyph="a"></span> jumps,',
    },
    tip: 'Bo bends it, Pip cuts it. Then run: the Chomper is right behind you!',
    theme: { life: '', motes: 'pollen' }, scenes: ['gdnMorning', 'mowHill', 'mowTerrace', 'gdnRock', 'gdnHedge', 'mowPool'], switches: {}, signs: [],
    map: (() => { const r = '.'.repeat(COLS), m = Array(ROWS).fill(r); m[31] = '...................2.1.' + r.slice(22); return m; })(),
  };

  /* ---------- sounds ---------- */
  Object.assign(Sfx.extra, {
    mowJump(p) { this.tone(p ? 330 : 392, 0.1, 'triangle', 0.035, p ? 520 : 620); }, mowLand(p) { this.tone(p ? 130 : 160, 0.1, 'sine', 0.06, 70); this.noise(0.08, { f: 900, to: 300, vol: 0.04 }); }, mowDew(n) { this.tone(880 * Math.pow(1.06, n || 0), 0.08, 'sine', 0.035, 1240 * Math.pow(1.06, n || 0)); }, mowStep() { this.noise(0.05, { f: 1300, to: 700, vol: 0.03 }); },
    mowSlash() { this.noise(0.09, { f: 3600, to: 1200, vol: 0.05 }); }, mowChop(n) { this.noise(0.07, { f: 2400, to: 500, vol: 0.1 }); this.tone(260 + (n || 0) * 22, 0.06, 'triangle', 0.04, 160); }, mowTimber() { this.noise(0.45, { f: 1800, to: 260, vol: 0.1 }); this.tone(300, 0.3, 'triangle', 0.035, 110); }, mowGrab() { this.tone(210, 0.12, 'triangle', 0.04, 300); this.noise(0.12, { f: 700, to: 1500, vol: 0.03 }); },
    mowKnot() { this.noise(0.1, { f: 3000, to: 900, vol: 0.08 }); [523, 784].forEach((f, i) => this.tone(f, 0.1, 'triangle', 0.035, null, i * 0.07)); }, mowBoing() { this.tone(160, 0.32, 'triangle', 0.07, 620); this.tone(330, 0.24, 'sine', 0.035, 120, 0.08); }, mowWhee(p) { this.tone(p ? 520 : 640, 0.5, 'triangle', 0.035, p ? 1150 : 1420); },
    mowPut(k) { this.noise(0.07, { f: k > 0.5 ? 380 : 300, to: 110, vol: 0.055 }); this.tone(k > 0.5 ? 74 : 62, 0.08, 'sawtooth', 0.03, 44); }, mowRumble() { this.noise(1.2, { f: 120, to: 340, vol: 0.13 }); this.tone(44, 1.2, 'sawtooth', 0.05, 78); }, mowRoar() { this.tone(70, 0.8, 'sawtooth', 0.085, 190); this.tone(105, 0.7, 'square', 0.03, 260); this.noise(0.8, { f: 380, to: 1300, vol: 0.13 }); }, mowBoom() { this.noise(0.5, { f: 1600, to: 160, vol: 0.18 }); this.tone(70, 0.4, 'sine', 0.13, 34); }, mowBrick() { this.noise(0.24, { f: 1200, to: 200, vol: 0.11 }); this.tone(110, 0.14, 'square', 0.03, 60); },
    mowCrunch() { this.noise(0.14, { f: 2000, to: 400, vol: 0.1 }); this.tone(190, 0.1, 'square', 0.028, 80); }, mowMunch() { [0, 0.11, 0.22].forEach(d => { this.noise(0.08, { f: 1100, to: 240, vol: 0.12, delay: d }); this.tone(150, 0.08, 'sawtooth', 0.045, 70, d); }); }, mowSpit() { this.noise(0.18, { f: 700, to: 2400, vol: 0.1 }); this.tone(200, 0.24, 'triangle', 0.06, 760); }, mowCough() { this.noise(0.16, { f: 420, to: 160, vol: 0.09 }); this.tone(96, 0.16, 'sawtooth', 0.045, 52); },
    mowJet() { this.noise(0.5, { f: 900, to: 2600, vol: 0.05 }); }, mowSplash() { this.noise(0.3, { f: 2600, to: 500, vol: 0.1 }); this.tone(420, 0.14, 'sine', 0.035, 160); }, mowFrog() { this.tone(150, 0.12, 'sawtooth', 0.045, 260); this.tone(260, 0.3, 'triangle', 0.05, 760, 0.1); }, mowBee() { this.tone(210, 0.4, 'sawtooth', 0.035, 330); }, mowGust() { this.noise(0.6, { f: 500, to: 1800, vol: 0.05 }); }, mowBurst() { this.noise(0.9, { f: 700, to: 3200, vol: 0.16 }); this.tone(110, 0.5, 'sine', 0.09, 300); },
    mowHopIn(p) { this.tone(p ? 260 : 320, 0.12, 'triangle', 0.05, p ? 200 : 250); this.noise(0.1, { f: 600, to: 260, vol: 0.06 }); }, mowGo() { [392, 523, 659].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.045, null, i * 0.08)); }, mowKick() { this.noise(0.1, { f: 900, to: 1900, vol: 0.06 }); this.tone(240, 0.08, 'triangle', 0.035, 360); }, mowClack() { this.noise(0.04, { f: 1900, to: 900, vol: 0.05 }); this.tone(170, 0.04, 'square', 0.014, 130); }, mowBonk() { this.tone(520, 0.1, 'square', 0.035, 220); this.tone(180, 0.16, 'sine', 0.09, 90); },
    mowWhirr() { this.noise(0.12, { f: 2200, to: 700, vol: 0.07 }); this.tone(86, 0.12, 'sawtooth', 0.045, 72); }, mowTin() { this.tone(620, 0.09, 'triangle', 0.03, 380); this.noise(0.05, { f: 2600, to: 1200, vol: 0.03 }); }, mowSteam() { this.noise(0.6, { f: 4200, to: 1800, vol: 0.06 }); }, mowClang(n) { this.tone(700 + (n || 0) * 60, 0.16, 'square', 0.025, 420); this.tone(1240, 0.1, 'triangle', 0.03, 900); }, mowTwang() { this.tone(240, 0.5, 'sawtooth', 0.05, 90); this.tone(980, 0.3, 'triangle', 0.035, 260); this.noise(0.08, { f: 3000, to: 900, vol: 0.1 }); },
    mowSkid() { this.noise(0.18, { f: 2600, to: 1800, vol: 0.05 }); this.tone(1300, 0.16, 'sawtooth', 0.012, 1100); }, mowBigSplash() { this.noise(1.1, { f: 1500, to: 220, vol: 0.2 }); this.tone(60, 0.6, 'sine', 0.14, 32); }, mowGlub() { [300, 230, 340, 180].forEach((f, i) => this.tone(f, 0.12, 'sine', 0.055, f * 1.7, i * 0.13)); }, mowSqueak() { this.tone(900, 0.14, 'square', 0.025, 1500); this.tone(1400, 0.14, 'square', 0.022, 800, 0.15); }, mowFanfare() { [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.17, 'triangle', 0.055, null, i * 0.11)); },
  });
})();
