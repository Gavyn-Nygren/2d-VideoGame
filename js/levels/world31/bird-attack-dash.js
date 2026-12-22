/* Pip & Bo - Level 31-3 Bird Attack Dash (team, World 31 Shrunk in the Backyard). Rebuilt Dec 2026. */
'use strict';

/* ===== 31-3 Bird Attack Dash (mode 'birddash', team, one long adventure, Gavyn's pick) =====
   Gavyn's pick: "a hungry robin hunts you across the lawn. Dive between hiding spots while one player watches the sky
   and warns when the bird swoops." It is still that hunt, now with a robin who is really there, and with a reason: she
   has three hungry chicks at home.
   JOBS (the same all the way): PIP watches the sky with a pouch of berries (4). Action = throw one. Into her open beak
     while she dives = GULP, she is happy for a moment. Thrown early it lands ahead and she goes for the berry instead.
     BO carries a dock leaf. Hold action = a roof over everybody within S.roof px. Her beak bonks on it; three bonks tear
     it, a new one grows on the way. Bushes fill the pouch.
   BOTH: ◀ ▶ run, ▲ jump, ▼ duck. Toadstools, hostas, pots and cabbages hide whoever stops under them (running past
     one does not help).
   THE JOURNEY (x px, state)
     1 Under the Hedge (0, 'go')   she circles, her shadow stops over someone, she dives. The spot locks S.lock s before the
       strike a little ahead of a runner: hide, get under the leaf, feed her, or change direction.
     2 The Vegetable Patch (VEG)   she lands and walks along behind them. When she cocks her head she is listening: whoever
       moves is heard. Under the leaf they may keep walking (a walking salad), and a berry thrown ahead keeps her busy.
     THE WORM (TX)                 she has Wiggles by the head. Both hold his tail; the pulls count only turn by turn.
     3 RUN! (state 'run')          the flower border with the robin right behind: roots, bars, pecks, and pots for her to
       smash. The peak of the level. At the wall she gets them, and up they go (state 'wall').
     4 Up, Up, Up ('carry')        hanging from her feet through the apple tree: ▲ legs up over the low boughs, ▼ stretch
       out under the high ones, each hero for themselves.
     5 The Nest ('nest')           they were meant to be supper. Three chicks want cherries: pick up, throw. Stand before an
       open beak with empty hands and you get tasted. Three full chicks make a grateful mother ('thanks').
     6 The Ride Home ('ride')      on her back over the evening garden through rings of dandelion fluff; both steer.
   Being caught costs 1.2 s: up in her beak, dropped at the last hiding place they passed (the third time at the next). In the chase she only tosses them up.
   GOLD HELP (announced, counted): caught twice in one part = a golden leaf (never tears, covers more).
   plan(st, id) says what to do now; the prompts and the computer read it. Rules use st.clock and K.hash only.
   Art: bird-art.js (BIRD), garden-art.js (GDN), ground by js/slope.js. pose(st) turns the rules into the robin. */
(() => {
  const K = SHRUNK, TAU = Math.PI * 2, COLS = 1000, ROWS = 52;
  const S = {
    run: 215, leafV: 125, jump: 520, g: 1500, leash: 430, roof: 74, roofGold: 116, tears: 3, pouch: 4, hitR: 60, inv: 1.3, idleWait: 12,
    circle: 1.2, aim: 1.1, dive: 0.95, lock: 0.42, feedA: 0.16, snatch: 1.2, strut: 2.1, cock: 0.75, listen: 1.35, peck: 0.34, eat: 2.6,
    pulls: 10, slack: 0.5, pace: 292, fast: 384, slow: 200, gap: 300, mark: 1, track: 0.3, hitRun: 52, lunge: 0.15, trip: 0.55, fly: 335, hang: 4.6, need: 4, chew: 1.2, ride: 440, steer: 170, ringR: 84, goldT: 225, silverT: 350,
  };
  const Z = 0.86, REACH = 164, VEG = 3300, TX = 6720, RX = 6395, RUN = 6990, WALL = 14800, SKY = 15500, NX = 20900, NY = 860, HOME = 28400, FLY = 560;
  const PARTS = [{ x: 0, title: 'Under the Hedge', sub: 'Watch the sky', scene: 'gdnHedge' }, { x: VEG, title: 'The Vegetable Patch', sub: 'She hears every step', scene: 'gdnVeg' }, { x: RUN, title: 'RUN!', sub: 'She is right behind you', scene: 'gdnMorning' }, { x: WALL + 10, title: 'Up, Up, Up', sub: 'Mind the branches', scene: 'gdnTop' }, { x: NX - 600, title: 'The Nest', sub: 'Supper time', scene: 'gdnTop' }, { x: NX + 500, title: 'The Ride Home', sub: 'Hold on to the feathers', scene: 'gdnTop' }];
  const FL = [[0, 980], [600, 980], [1100, 950], [1700, 1000], [2300, 960], [3000, 990], [3400, 985], [4200, 955], [5000, 990], [5800, 965], [6300, 985], [7100, 985], [7600, 950], [8300, 1010], [9100, 955], [9900, 1015], [10700, 960], [11500, 1015], [12300, 960], [13100, 1005], [13900, 970], [14500, 985], [26800, 985], [27700, 960], [28200, 985], [30400, 985]];
  const F = x => { if (x <= 0) return FL[0][1]; for (let i = 1; i < FL.length; i++) if (x <= FL[i][0]) { const [a, y] = FL[i - 1], [b, z] = FL[i], u = (x - a) / (b - a); return y + (z - y) * u * u * (3 - 2 * u); } return FL[FL.length - 1][1]; }, slope = x => (F(x + 8) - F(x - 8)) / 16;
  // hiding places [x, kind], things to hop (J) and to duck (D), berry bushes, leaves for Bo, and what she runs through
  const COVERS = [[660, 'mush'], [1230, 'hosta'], [1850, 'mush'], [2450, 'pot'], [3020, 'mush'], [3900, 'cab'], [4560, 'pot'], [5180, 'cab'], [5800, 'hosta']], WIDE = { mush: 150, hosta: 190, pot: 120, cab: 170 };
  const JUMPS = [430, 1500, 2130, 2760, 4240, 4900, 5520], BUSHES = [930, 1660, 2280, 3520, 4720, 5650, 8700, 11600], LEAVES = [1420, 2600, 3700, 5350, 8250, 10200, 12500];
  const CHASE = [['J', 7360], ['J', 7680], ['A', 7960], ['D', 8420], ['J', 8740], ['A', 9060], ['J', 9520], ['D', 9820], ['J', 10100], ['A', 10400], ['D', 10860], ['J', 11140], ['A', 11440], ['J', 11900], ['J', 12160], ['D', 12440], ['A', 12740], ['J', 13200], ['D', 13480], ['J', 13740], ['A', 14020]];
  const SMASH = [[7240, 'pot'], [7900, 'gnome'], [8560, 'sun'], [9240, 'can'], [9960, 'pot'], [10600, 'lantern'], [11300, 'gnome'], [12020, 'pot'], [12600, 'sun'], [13320, 'can'], [13980, 'pot']];
  const BOUGHS = Array.from({ length: 12 }, (_, i) => ({ x: SKY + 420 + i * 330, hi: [1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1][i] === 1, i }));
  const RINGS = Array.from({ length: 12 }, (_, i) => ({ x: 22100 + i * 430, y: 520 + Math.sin(i * 1.25) * 165, i }));
  function build() {
    const c = { obs: [], att: [], covers: COVERS.map(([x, k], i) => ({ x, k, w: WIDE[k], i })), bushes: BUSHES.map(x => ({ x })), leaves: LEAVES.map(x => ({ x })), smash: SMASH.map(([x, k]) => ({ x, k })), boughs: BOUGHS.map(q => Object.assign({}, q)), rings: RINGS.map(q => Object.assign({}, q)), seeds: [] };
    JUMPS.forEach((x, i) => c.obs.push({ k: 'J', x, i })); CHASE.forEach(([k, x], i) => (k === 'A' ? c.att.push(x) : c.obs.push({ k, x, i })));
    const s = (x, up = 30) => c.seeds.push({ x, y: F(x) - up }), row = (x, n, d = 46) => { for (let i = 0; i < n; i++) s(x + i * d); }, arc = (x, h = 88) => { for (const [d, u] of [[-52, 0.5], [0, 1], [52, 0.5]]) s(x + d, 26 + h * u * 0.9); };
    row(250, 3); arc(430); row(800, 3); row(1010, 3); arc(1500); row(1960, 3); arc(2130); arc(2760); row(2880, 2); row(3440, 3); row(4060, 2); arc(4240); row(4380, 2); arc(4900); row(5010, 2); arc(5520); row(6000, 4);
    for (const q of c.obs) if (q.x > RUN) { if (q.k === 'J') arc(q.x, 96); else for (const d of [-40, 0, 40]) s(q.x + d, 14); } for (const x of c.att) row(x + 200, 2, 60);
    for (const q of c.boughs) for (const d of [-26, 26]) c.seeds.push({ x: q.x + d, y: FLY + 230 + (q.hi ? 18 : -48), sky: true }); return c;
  }

  /* ---------- the tick ---------- */
  function start(st) {
    st.c = build(); st.total = st.c.seeds.length + st.c.rings.length * 2; st.seeds = 0; st.clock = 0; st.state = 'go'; st.t = 0; st.part = -1; st.mix = 1; st.gold = false; st.since = 0; st.air = []; st.tug = null; st.fly = null; st.did = {}; st.party = false;
    st.h = [0, 1].map(id => ({ id, x: id ? 190 : 250, y: F(200), vx: 0, vy: 0, face: 1, air: false, duck: false, inv: 0, snatch: 0, trip: 0, cp: 220, up: 0, leaf: id ? S.tears : 0, berry: id ? 0 : 3, throwT: -9, hid: null, has: null, stuck: 0, hangU: 0.5, bonk: 0, empty: 0, land: -9 }));
    st.bird = { ph: 'away', t: 0, x: 900, mx: 900, f: -1, n: 0, tg: 0, a: 0, step: 0 }; st.chicks = [-300, -10, 270].map((d, i) => ({ x: NX + d, full: 0, chew: 0, i })); st.ch = []; st.chT = 0; st.chN = 0; K.fx(st); mirror(st);
  }
  const to = (st, s) => { st.state = s; st.t = 0; }, bto = (st, ph, o) => { Object.assign(st.bird, o); st.bird.ph = ph; st.bird.t = 0; };
  const lead = st => Math.max(st.h[0].x, st.h[1].x), rear = st => Math.min(st.h[0].x, st.h[1].x), roofR = st => (st.gold ? S.roofGold : S.roof);
  const leafUp = st => st.h[1].up > 0.07, under = (st, h) => leafUp(st) && !h.air && h.snatch <= 0 && Math.abs(h.x - st.h[1].x) < roofR(st), safe = (st, h) => !!h.hid || under(st, h);
  function tick(st, dt) {
    if (!st.h) return; K.track(st); st.waiting = st.state !== 'end' && K.idle(st, dt, S.idleWait); const live = G.introT <= 0 && !st.waiting;
    if (!st.waiting) { st.clock += dt; st.t += dt; }
    for (let i = st.fly ? PARTS.length - 1 : 2; i >= 0; i--) if (lead(st) >= PARTS[i].x) { if (i > st.part) { st.was = st.part < 0 ? null : PARTS[st.part].scene; st.part = i; st.mix = st.was === PARTS[i].scene ? 1 : 0; st.since = 0; st.gold = false; if (i !== 3 || st.state === 'carry') HUD.chapter(PARTS[i].title, PARTS[i].sub); } break; }
    st.mix = Math.min(1, st.mix + dt * 0.9);
    if (!st.waiting) {
      if (st.state === 'go' || st.state === 'run' || st.state === 'wall') { for (const h of st.h) walk(st, h, dt, live); if (live) bird(st, dt); } else if (st.state === 'carry') carry(st, dt, live); else if (st.state === 'nest') nest(st, dt, live); else if (st.state === 'thanks') thanks(st, dt); else if (st.state === 'ride') ride(st, dt, live); else finale(st, dt);
      berries(st, dt); if (live) take(st);
    }
    for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; }
    camera(st, dt); K.tickFx(st, dt); mirror(st);
  }
  function camera(st, dt) {
    const b = st.bird, near = st.state === 'go' && (b.ph === 'hello' || (st.part === 1 && b.ph !== 'away')), want = { go: near ? 1.06 : 1.2, run: 0.96, wall: 0.96, carry: 0.8, ride: 0.86, end: 1.05 }[st.state] || 1, y = { go: 0.8, run: 0.78, wall: 0.78, carry: 0.8, ride: 0.5, end: 0.78 }[st.state] || 0.7;
    if (Cam.cfg === undefined) return; Cam.cfg.zoom += (want - Cam.cfg.zoom) * Math.min(1, dt * 1.8); Cam.cfg.y += (y - Cam.cfg.y) * Math.min(1, dt * 2); Cam.cfg.look = st.state === 'run' ? 130 : st.state === 'ride' ? 170 : st.state === 'carry' ? 120 : 70;
    if (st.state === 'nest' || st.state === 'thanks') Cam.shot = { x: NX - 500, y: NY - 455, w: 1000, h: 562, t: 0.1 };
    Cam.lead = st.state === 'run' ? { x: Math.max(b.x - 60, rear(st) - 390), y: F(rear(st)) - 60 } : st.state === 'go' && b.ph === 'hello' ? { x: b.x - 60, y: F(b.x) - 40 } : st.tug && !st.tug.snap ? { x: RX - 20, y: F(RX) - 40 } : null;
  }

  /* ---------- the two of them on the ground ---------- */
  function walk(st, h, dt, live) {
    const p = G.players[h.id], o = st.h[1 - h.id], run = st.state === 'run', wall = st.state === 'wall', snap = st.tug && st.tug.snap, can = live && h.snatch <= 0 && h.trip <= 0 && !wall && !snap, i = can ? p.input : NO_INPUT;
    h.inv = Math.max(0, h.inv - dt); h.trip = Math.max(0, h.trip - dt);
    if (h.snatch > 0) { h.up = 0; const u = 1 - (h.snatch -= dt) / S.snatch, b = st.bird; if (u < 0.4) { const e = u / 0.4; h.x = h.sx + 30 * b.f * e; h.y = h.sy - 210 * e; } else { if (!h.drop) { h.drop = { x: h.x, y: h.y }; Sfx.play('birdDrop', h.id); } const e = clamp((u - 0.4) / 0.6, 0, 1), tx = h.cp + (h.id ? -24 : 24); h.x = h.drop.x + (tx - h.drop.x) * e; h.y = h.drop.y + (F(tx) - h.drop.y) * e - Math.sin(e * Math.PI) * 120; } h.vx = 0; if (h.snatch <= 0) { h.snatch = 0; h.drop = null; h.y = F(h.x); h.air = false; h.inv = S.inv; FX.dust(h.x, h.y, 0, 10); Sfx.play('shrunkThud'); } return; }
    const press = can && p.pendingJump, act = can && p.pendingAct, dir = (i.right ? 1 : 0) - (i.left ? 1 : 0);
    if (h.id === 1) { const up = can && i.act && h.leaf > 0 && !(st.tug && st.tug.on[1]); if (up && !h.up) Sfx.play('birdLeaf'); h.up = up ? h.up + dt : 0; if (act && !h.leaf && !st.tug) K.pop(st, h.x, h.y - 70, 'No leaf!', '#dff0c8', 18); }
    h.duck = !!i.down && !h.air; const roofed = under(st, h);
    let want = wall ? clamp((WALL - (h.id ? 130 : 70) - h.x) * 5, -300, 330) : run ? (h.trip > 0 ? 120 : dir > 0 ? S.fast : dir < 0 ? S.slow : S.pace) : dir * (h.duck ? 90 : roofed ? S.leafV : S.run);
    if (run && !h.trip) { if (h.x > o.x + 230) want *= 0.8; else if (h.x < o.x - 170) want *= 1.16; }
    h.vx = approach(h.vx, want, dt * (h.air ? 1000 : 1700)); if (dir && !run) h.face = dir; if (run || wall) h.face = 1;
    if (press && !h.air && !h.duck && !(st.tug && st.tug.on[h.id])) { h.air = true; h.vy = -S.jump; Sfx.play('birdJump', h.id); FX.dust(h.x, h.y, 0, 3); }
    let nx = h.x + h.vx * dt;
    if (!run && !wall) { nx = clamp(nx, 60, Math.max(h.x, o.x + S.leash)); nx = Math.max(nx, Math.min(h.x, o.x - S.leash)); if (!st.tug || !st.tug.snap) nx = Math.min(nx, TX + 46); }
    for (const q of st.c.obs) { const d = q.x - h.x; if (Math.abs(d) > 70) continue;
      if (q.k === 'J' && h.y > F(q.x) - 25) { if (!run) { if (Math.abs(nx - q.x) < 27 && Math.abs(nx - q.x) < Math.abs(d)) { nx = q.x - Math.sign(d) * 27; h.vx = 0; h.block = st.clock; } } else if (Math.abs(d) < 18) trip(st, h, q); } else if (q.k === 'D' && run && Math.abs(d) < 15 && !h.duck && h.y > F(q.x) - 70) trip(st, h, q); }
    h.x = Math.min(nx, WALL - 50); const gy = F(h.x);
    if (h.air) { h.vy += S.g * dt; h.y += h.vy * dt; if (h.y >= gy && h.vy > 0) { if (h.spin) { FX.dust(h.x, gy, 0, 9); Sfx.play('shrunkThud'); } h.y = gy; h.air = false; h.vy = 0; h.spin = 0; h.land = st.clock; FX.dust(h.x, gy, 0, 3); } } else h.y = gy;
    if (!h.air && Math.abs(h.vx) > 130) { h.stepT = (h.stepT || 0) - dt; if (h.stepT <= 0) { h.stepT = run ? 0.13 : 0.22; FX.dust(h.x - 8 * h.face, h.y, -h.face, run ? 2 : 1); } }
    h.hid = null; if (st.state === 'go' && !h.air && Math.abs(h.vx) < 90) for (const q of st.c.covers) if (Math.abs(q.x - h.x) < q.w / 2) { h.hid = q.k; h.spot = q; } if (st.state === 'go') for (const q of st.c.covers) if (h.x > q.x && q.x > h.cp) { h.cp = q.x; h.lost = 0; }
    if (st.tug) { if (act) pull(st, h); } else if (h.id === 0 && act) toss(st, h);
    if (h.id === 0 && h.berry < S.pouch) for (const q of st.c.bushes) if (!q.got && Math.abs(q.x - h.x) < 34) { q.got = st.clock; h.berry = S.pouch; Sfx.play('birdBerry'); FX.leaves(q.x, F(q.x) - 80, 8); K.pop(st, q.x, F(q.x) - 170, 'Berries!', '#ffc0d0', 22); }
    if (h.id === 1 && h.leaf < S.tears) for (const q of st.c.leaves) if (!q.got && Math.abs(q.x - h.x) < 34) { q.got = st.clock; h.leaf = S.tears; Sfx.play('birdLeaf'); FX.leaves(q.x, F(q.x) - 40, 8); K.pop(st, q.x, F(q.x) - 110, 'New leaf!', '#d8f5a8', 22); }
  }
  function trip(st, h, q) {
    if (q['t' + h.id] || h.inv > 0 || h.trip > 0) return; q['t' + h.id] = 1; h.trip = S.trip; h.inv = 0.8; h.vx = 120; h.vy = -230; h.air = true; st.stats.bumps++; FX.hit(h.x + 10, h.y - (q.k === 'D' ? 40 : 14), { k: 0.6 }); Sfx.play('birdBonk'); K.pop(st, h.x, h.y - 80, q.k === 'D' ? 'BONK!' : 'Oops!', '#ffe0b0', 22); rumble(h.id, 0.4, 0.5, 140); if (q.k === 'J') q.kick = st.clock;
  }
  // Pip's berries: into the beak, or somewhere ahead where she goes for them
  function toss(st, h) {
    const b = st.bird; if (st.clock - h.throwT < 0.35) return; if (!h.berry) { if (st.clock - h.empty > 0.8) { h.empty = st.clock; K.pop(st, h.x, h.y - 70, 'No berries!', '#ffd0dc', 18); Sfx.play('birdEmpty'); } return; }
    h.berry--; h.throwT = st.clock; st.stats.thrown++; Sfx.play('birdThrow'); const beak = (b.ph === 'dive' && b.t > S.feedA) || b.ph === 'mark' || b.ph === 'peck';
    if (beak && !b.fed) { b.fed = 1; st.air.push({ x0: h.x, y0: h.y - 34, t: 0, T: 0.2, beak: true }); } else { const x1 = h.x + (st.state === 'run' ? 200 : h.face * 250); st.air.push({ x0: h.x, y0: h.y - 34, x1, y1: F(x1) - 8, t: 0, T: 0.55, lure: true }); }
  }
  function berries(st, dt) {
    const b = st.bird; for (const q of st.air) { q.t += dt; if (q.t < q.T) continue; q.dead = true;
      if (q.beak) { if (b.ph === 'dive' || b.ph === 'mark' || b.ph === 'peck' || b.ph === 'lunge') gulp(st); b.fed = 0; } else if (q.lure) { st.lure = { x: q.x1, t: st.clock }; FX.dust(q.x1, q.y1, 0, 4); Sfx.play('birdSeed'); }
      else if (q.chick) { const c = q.chick; if (c.chew <= 0 && c.full < S.need) { c.full++; c.chew = S.chew; st.stats.fed++; Sfx.play('birdGulp', c.i); FX.sparks(c.x, NY - 130, 7, '#ff8a9a', -1.57, 2.4, 160); K.pop(st, c.x, NY - 215, ['Mmm!', 'Nom!', 'More!', 'FULL!'][Math.min(3, c.full - 1)], '#ffe07a', c.full >= S.need ? 32 : 24); if (c.full >= S.need) Sfx.play('birdHappy', c.i); } else st.ch.push({ x: c.x + 40, y: NY - 150, vx: 160, vy: -260 }); } }
    if (st.air.some(q => q.dead)) st.air = st.air.filter(q => !q.dead);
  }
  function gulp(st) { const b = st.bird, z = pose(st); st.stats.gulps++; st.did.feed = (st.did.feed || 0) + 1; bto(st, 'gulp', { gx: z.x, gy: z.y, fed: 0 }); Sfx.play('birdGulp'); const q = beakAt(z); FX.sparks(q[0], q[1], 10, '#ff8aa0', null, 0, 260); K.pop(st, q[0], q[1] - 40, 'GULP!', '#ffb0c4', 34); Cam.punch(0.04); }

  /* ---------- the robin ---------- */
  function strike(st, run) {
    const b = st.bird, x = b.mx, y = F(x), hit = st.h.filter(h => Math.abs(h.x - x) < (run ? S.hitRun : S.hitR) && h.inv <= 0 && h.snatch <= 0 && !(h.air && h.y < F(h.x) - 60)).sort((p, q) => Math.abs(p.x - x) - Math.abs(q.x - x)), H = hit[0]; b.n++; b.lure = false; fxShake(0.3); Cam.kick(0, 12); for (const i of [0, 1]) rumble(i, 0.5, 0.6, 160);
    if (st.lure && Math.abs(st.lure.x - x) < 40) { st.lure = null; if (!H) { st.stats.gulps++; st.did.feed = (st.did.feed || 0) + 1; Sfx.play('birdGulp'); K.pop(st, x, y - 130, 'GULP!', '#ffb0c4', 32); bto(st, 'eat', { x: x - b.f * REACH }); return; } }
    if (H && !safe(st, H)) { st.stats.snatched++; st.since++; Sfx.play('birdSnatch', H.id); FX.hit(H.x, H.y - 30, { k: 0.8 }); if (st.since >= 2 && !st.gold) { st.gold = true; st.h[1].leaf = S.tears; K.goldHelp(st, 'A golden leaf: it never tears and covers more!'); }
      if (run) { H.air = true; H.vy = -800; H.spin = 1; H.inv = 1.7; H.trip = 0; K.pop(st, H.x, H.y - 110, 'WHEEE!', PCOL[H.id], 30); bto(st, 'stuck'); return; } H.lost = (H.lost || 0) + 1; if (H.lost > 2) { const q = st.c.covers.find(w => w.x > H.cp); if (q) { H.cp = q.x; H.lost = 0; } } H.snatch = S.snatch; H.sx = H.x; H.sy = H.y; H.drop = null; H.air = false; K.pop(st, H.x, H.y - 120, 'SNATCHED!', '#ffb08a', 32); bto(st, 'snatch', { who: H.id }); return; }
    if (H) { st.stats.dodged++; if (under(st, H) && !H.hid) { const B = st.h[1]; st.did.leaf = (st.did.leaf || 0) + 1; st.stats.bonks++; B.hitT = st.clock; if (!st.gold) B.leaf--; FX.leaves(x, y - 60, 14); FX.ring(x, y - 60, 60, '#d8ff9a', 4, 0.3); Sfx.play('birdBonk'); K.pop(st, x, y - 140, 'BONK!', '#d8f5a8', 36); if (B.leaf <= 0) { B.up = 0; Sfx.play('birdRip'); K.pop(st, B.x, B.y - 80, 'Rrrip!', '#dff0c8', 22); FX.leaves(B.x, B.y - 50, 18); } } else { st.did.hide = (st.did.hide || 0) + 1; H.spot.hit = st.clock; FX.shards(x, y - 110, 9, ['#e8d0a8', '#c87850', '#8fbf60'], 260); Sfx.play('birdThunk'); K.pop(st, x, y - 170, 'THUNK!', '#ffffff', 32); } bto(st, 'bonk'); return; }
    st.stats.dodged++; Sfx.play('birdThunk'); FX.dust(x, y, 0, 14); FX.shards(x, y - 6, 12, ['#7a5236', '#a8764a', '#5a3c26'], 320); K.pop(st, x, y - 120, ['Missed!', 'Stuck!', 'Ptoo!'][b.n % 3], '#ffffff', 26); bto(st, 'stuck');
  }
  function bird(st, dt) {
    const b = st.bird, h = st.h[b.tg] || st.h[0], veg = st.part >= 1, T = (ph, t) => b.ph === ph && b.t >= t, hx = (st.h[0].x + st.h[1].x) / 2; b.t += dt; if (st.lure && st.clock - st.lure.t > 6) st.lure = null;
    if (st.state === 'run') return chaser(st, dt); if (st.state === 'wall') return wallEnd(st, dt); if (st.tug) return tug(st, dt);
    if (veg && lead(st) > 6120 && (b.ph === 'strut' || b.ph === 'cock')) { bto(st, 'walk'); st.tug = { p: 0, last: -1, on: [false, false], yank: 0 }; Sfx.play('birdWorm'); K.pop(st, TX - 60, F(TX) - 120, 'HELP!', '#ffc0b8', 30); st.lure = null; return; }
    switch (b.ph) {
      case 'away': if (lead(st) > 330) { bto(st, 'hello', { x: Math.max(820, lead(st) + 380), f: -1 }); Sfx.play('birdWing'); } break;
      case 'hello': if (b.t >= 0.75 && b.t - dt < 0.75) { fxShake(0.45); Cam.kick(0, 14); FX.dust(b.x, F(b.x), 0, 20); Sfx.play('birdLand'); } if (b.t >= 1.3 && b.t - dt < 1.3) { Sfx.play('birdCaw'); K.pop(st, b.x - 170, F(b.x) - 330, 'BREAKFAST!', '#ffcf5a', 40); } if (T('hello', 2.9)) bto(st, 'circle', { t0: 1 }); break;
      case 'circle': if (veg) { if (b.t > 0.6) bto(st, 'come', { x: hx + 190, f: -1 }); break; } if (b.t >= S.circle) { const ex = st.h.filter(q => q.snatch <= 0 && !q.hid); b.tg = ex.length === 1 ? ex[0].id : b.n % 2; b.mx = hx; b.f = b.n % 2 ? -1 : 1; b.fed = 0; bto(st, 'aim'); Sfx.play('birdCaw'); } break;
      case 'aim': b.mx = approach(b.mx, st.lure ? st.lure.x : h.x, dt * 900); if (b.t >= S.aim) { bto(st, 'dive'); Sfx.play('birdDive'); } break;
      case 'dive': { const left = S.dive * (st.gold ? 1.25 : 1) - b.t; if (st.lure) b.mx = approach(b.mx, st.lure.x, dt * 900); else if (left > S.lock) b.mx = approach(b.mx, h.x + clamp(h.vx, -S.run, S.run) * left * 0.96, dt * 1100); if (left <= 0) strike(st); break; }
      case 'stuck': if (b.t > 1.25) after(st); break; case 'bonk': if (b.t > 1.15) after(st); break; case 'gulp': if (b.t > 1.3) after(st); break; case 'snatch': if (b.t > S.snatch) after(st); break;
      case 'rise': if (b.t > 0.9) bto(st, 'circle'); break;
      // on foot among the vegetables
      case 'come': if (b.t >= 0.8 && b.t - dt < 0.8) { fxShake(0.4); Cam.kick(0, 12); FX.dust(b.x, F(b.x), 0, 18); Sfx.play('birdLand'); } if (b.t > 1.2) bto(st, 'strut'); break;
      case 'strut': { if (st.lure) { bto(st, 'fetch'); break; } const wx = hx + 60 * Math.sin(b.n * 2), v = clamp((wx - b.x) * 1.6, -120, 235); stride(st, v, dt); if (b.t > S.strut + K.hash(b.n * 7) * 1.3) { bto(st, 'cock'); Sfx.play('birdListen'); } break; }
      case 'cock': if (st.lure) { bto(st, 'fetch'); break; } b.f = hx < b.x ? -1 : 1; if (b.t > S.cock) { bto(st, 'listen'); } break;
      case 'listen': if (st.lure) { bto(st, 'fetch'); break; } for (const q of st.h) if (b.ph === 'listen' && b.t > 0.08 && q.snatch <= 0 && q.inv <= 0 && (Math.abs(q.vx) > 30 || q.air) && !safe(st, q)) { b.tg = q.id; b.fed = 0; b.f = q.x < b.x ? -1 : 1; b.mx = q.x; bto(st, 'peck'); K.pop(st, q.x, q.y - 90, 'Heard you!', '#ffd0a0', 24); Sfx.play('birdCaw'); } if (b.ph === 'listen' && b.t > S.listen) { b.n++; st.did.still = (st.did.still || 0) + 1; bto(st, 'strut'); } break;
      case 'peck': b.mx = approach(b.mx, h.x, dt * 260); if (b.t > S.peck) strike(st); break;
      case 'fetch': { if (!st.lure) { bto(st, 'strut'); break; } const d = st.lure.x - b.x; b.f = d > 0 ? 1 : -1; if (Math.abs(d) < REACH + 6) { st.lure = null; st.stats.gulps++; st.did.feed = (st.did.feed || 0) + 1; Sfx.play('birdGulp'); bto(st, 'eat', { mx: b.x + b.f * REACH }); } else stride(st, b.f * 330, dt); break; }
      case 'eat': if (b.t > S.eat) after(st); break;
    }
  }
  function after(st) { const b = st.bird, z = pose(st); if (st.part < 1) bto(st, 'rise', { gx: z.x, gy: z.y }); else if (z.y > F(z.x) - 70) bto(st, 'strut', { x: z.x }); else bto(st, 'come', { x: z.x }); }
  function stride(st, v, dt) { const b = st.bird, w = b.step; b.x += v * dt; if (Math.abs(v) > 40) { b.f = v > 0 ? 1 : -1; b.step += Math.abs(v) * dt / 118; } if (Math.floor(b.step) !== Math.floor(w)) { fxShake(0.09); Cam.kick(0, 3); FX.dust(b.x + b.f * 40, F(b.x), 0, 6); Sfx.play('birdStep'); } }
  // Wiggles: she has one end of him, they have the other
  function tug(st, dt) {
    const b = st.bird, u = st.tug;
    if (b.ph === 'walk') { const d = RX - b.x; if (Math.abs(d) < 12) { b.x = RX; b.f = 1; bto(st, 'pull'); } else stride(st, clamp(d * 4, -470, 470), dt); return; }
    if (u.snap) { u.snap += dt; const s = u.snap; if (s >= 0.55 && s - dt < 0.55) { Sfx.play('birdCrash'); fxShake(0.6); Cam.punch(0.06); FX.shards(RX - 330, F(RX) - 90, 26, ['#d07a4a', '#a85a34', '#f0b088', '#6a4a34'], 460); FX.dust(RX - 330, F(RX), 0, 24); K.pop(st, RX - 300, F(RX) - 260, 'CRASH!', '#ffcf5a', 44); } if (s >= 0.8 && s - dt < 0.8) K.pop(st, TX + 70, F(TX) - 120, 'Thank you!', '#ffd6d0', 26); if (s >= 1.7 && s - dt < 1.7) { Sfx.play('birdAngry'); fxShake(0.5); K.pop(st, RX - 300, F(RX) - 380, 'TWEEEET!!', '#ff8a5a', 46); } if (s > 2.2) { st.tug = null; to(st, 'run'); bto(st, 'hop', { x: RX - 250, f: 1, n: 0 }); st.h.forEach(h => { h.vx = 240; h.cp = RUN; h.up = 0; }); st.h[0].berry = Math.max(st.h[0].berry, 2); st.h[1].leaf = Math.max(st.h[1].leaf, 2); Music.cue({ song: 'timechase', amb: 'meadow' }); } return; }
    for (const h of st.h) { const on = !h.air && Math.abs(h.x - TX - (h.id ? 12 : -12)) < 66; if (on && !u.on[h.id]) Sfx.play('birdBerry'); u.on[h.id] = on; if (on) h.face = -1; }
    u.p = Math.max(0, u.p - S.slack * dt); u.yank += dt; if (u.p > 0.5 && u.yank > 2.7) { u.yank = 0; u.p = Math.max(0, u.p - 1.3); u.jerk = st.clock; Sfx.play('birdYank'); fxShake(0.15); } if (st.clock - (u.cry || 0) > 3.4) { u.cry = st.clock; K.pop(st, TX - 80, F(TX) - 100, ['Help!', 'Ow ow ow!', 'Pull me out!'][Math.floor(st.clock) % 3], '#ffc0b8', 20); }
  }
  function pull(st, h) {
    const u = st.tug; if (u.snap || st.bird.ph !== 'pull' || !u.on[h.id]) return; if (u.last === h.id) { if (st.clock - (u.nag || 0) > 1) { u.nag = st.clock; K.pop(st, h.x, h.y - 80, NAMES[1 - h.id] + '\'s turn!', PCOL[1 - h.id], 20); } return; }
    u.last = h.id; u.p++; u.pullT = st.clock; h.throwT = st.clock; Sfx.play('birdPull', u.p); if (st.clock - (h.ho || -9) > 0.9) { h.ho = st.clock; K.pop(st, h.x + (h.id ? 30 : -34), h.y - 70, h.id ? 'HO!' : 'HEAVE!', PCOL[h.id], 24); } FX.dust(h.x, h.y, 1, 4);
    if (u.p >= S.pulls) { u.snap = 0.001; Sfx.play('birdSnap'); FX.ring(TX - 60, F(TX) - 40, 90, '#fff0c0', 5, 0.35); FX.hit(TX - 100, F(TX) - 50, { k: 0.9 }); st.stats.worm = 1; for (const q of st.h) { q.vx = 330; q.vy = -260; q.air = true; } }
  }
  function chaser(st, dt) {
    const b = st.bird, lo = rear(st), hi = lead(st), was = b.x, follow = k => { b.x += clamp((lo - S.gap - (st.gold ? 50 : 0) - b.x) * 1.7 + S.pace, 40, 620) * k * dt; };
    switch (b.ph) {
      case 'hop': follow(1); if (b.a < st.c.att.length && hi > st.c.att[b.a]) { b.a++; b.tg = b.a % 2; if (st.h[b.tg].air && st.h[b.tg].spin) b.tg = 1 - b.tg; b.mx = st.h[b.tg].x; b.mv = S.pace; b.fed = 0; bto(st, 'mark'); Sfx.play('birdCaw'); } break;
      case 'mark': { follow(1); const q = st.h[b.tg]; if (b.t < S.track && !q.spin) { b.mv = q.vx; b.mx = q.x; } else b.mx += b.mv * dt; if (st.lure) { b.mx = st.lure.x; } if (b.t > S.mark) { b.lx = b.x; bto(st, 'lunge'); Sfx.play('birdDive'); } break; }
      case 'lunge': b.mx += st.lure ? 0 : b.mv * dt; b.x = b.lx + (b.mx - REACH - b.lx) * clamp(b.t / S.lunge, 0, 1); if (b.t >= S.lunge) strike(st, true); break;
      case 'eat': case 'stuck': case 'bonk': if (b.t > 0.75) bto(st, 'hop'); break; case 'gulp': b.x += 90 * dt; if (b.t > 1) bto(st, 'hop'); break;
    }
    if (b.ph === 'hop' || b.ph === 'mark') { const w = b.step; b.step += dt * 2.9; if (Math.floor(w) !== Math.floor(b.step)) { fxShake(0.12); Cam.kick(0, 4); FX.dust(b.x, F(b.x), -1, 8); Sfx.play('birdStep'); } }
    for (const q of st.c.smash) if (!q.off && b.x + 90 > q.x) { q.off = st.clock; const y = F(q.x); fxShake(0.35); Sfx.play('birdCrash'); FX.dust(q.x, y, 0, 14); FX.shards(q.x, y - 90, 22, { pot: ['#d07a4a', '#a85a34', '#f0b088'], gnome: ['#d8402f', '#3f7fb0', '#f4f0ea'], sun: ['#ffbf2e', '#7a4a24', '#5c8c3c'], can: ['#4f9aa8', '#a8dce4', '#2f6a78'], lantern: ['#2c2a38', '#ffd98a', '#8a8898'] }[q.k], 480); K.pop(st, q.x + 40, y - 230, ['CRASH!', 'SMASH!', 'Oops!'][Math.floor(q.x) % 3], '#ffcf5a', 32); }
    if (lo > WALL - 460) { to(st, 'wall'); bto(st, 'loom'); Sfx.play('birdAngry'); K.pop(st, WALL - 90, F(WALL) - 150, 'DEAD END!', '#ffb08a', 36); }
  }
  function wallEnd(st, dt) { const b = st.bird, t = st.t; b.x += clamp((WALL - 420 - b.x) * 3, -200, 420) * dt; if (Math.abs(b.x - WALL + 420) > 20) b.step += dt * 2.2; if (t >= 1.5 && t - dt < 1.5) { Sfx.play('birdCaw'); K.pop(st, b.x + 160, F(b.x) - 380, 'GOTCHA!', '#ffcf5a', 44); } if (t > 2.3) { to(st, 'carry'); st.fly = { x: WALL - 120, y: F(WALL) - 200, vx: 60 }; Sfx.play('birdWing'); Sfx.play('birdSnatch', 0); Sfx.play('birdSnatch', 1); fxShake(0.4); FX.dust(WALL - 100, F(WALL), 0, 20); K.pop(st, WALL - 100, F(WALL) - 260, 'Put us DOWN!', '#ffffff', 30); HUD.chapter(PARTS[3].title, PARTS[3].sub); st.part = 3; st.was = 'gdnMorning'; st.mix = 0; Music.cue({ song: 'sky', amb: 'wind' }); } }

  /* ---------- through the tree ---------- */
  const hangY = h => FLY + 230 + (h.hangU - 0.5) * 64;
  function carry(st, dt, live) {
    const f = st.fly; f.vx = approach(f.vx, S.fly, dt * 260); f.x += f.vx * dt; f.y += (FLY - f.y) * Math.min(1, dt * 1.5); f.wing = (f.wing || 0) - dt; if (f.wing <= 0) { f.wing = 0.52; Sfx.play('birdWing'); }
    for (const h of st.h) { const i = live ? G.players[h.id].input : NO_INPUT, up = i.up || i.jump, want = up && !i.down ? 0 : i.down && !up ? 1 : 0.5; h.bonk = Math.max(0, h.bonk - dt); h.inv = 0; h.snatch = 0; h.trip = 0; h.up = 0; h.air = true; h.spin = 0; h.hid = null; h.hangU = approach(h.hangU, want, S.hang * dt); h.x = f.x + (h.id ? 62 : -62); h.y = f.y + 230 + (h.hangU - 0.5) * 64; h.vx = f.vx; h.vy = 0;
      for (const q of st.c.boughs) if (!q['d' + h.id] && h.x > q.x - 8) { q['d' + h.id] = 1; q.sw = st.clock; const ok = q.hi ? h.hangU > 0.72 : h.hangU < 0.28; FX.leaves(q.x, h.y - 20, ok ? 4 : 16); if (ok) { st.stats.ducks++; Sfx.play('birdLeaf'); } else { h.bonk = 0.7; st.stats.bumps++; Sfx.play('birdBonk'); K.pop(st, h.x, h.y - 76, ['Pfff!', 'Leaf!', 'Ow!'][q.i % 3], PCOL[h.id], 24); rumble(h.id, 0.4, 0.5, 140); } } }
    if (f.x > NX - 60) { to(st, 'nest'); st.h.forEach(h => { h.fy = h.y; h.fx = h.x; h.air = true; h.vy = 0; h.vx = 0; h.has = null; }); Sfx.play('birdDrop', 0); Music.cue({ song: 'backyard', amb: 'meadow' }); }
  }

  /* ---------- the nest ---------- */
  const isOpen = c => c.chew <= 0 && c.full < S.need;
  function nest(st, dt, live) {
    const t = st.t; if (t >= 1 && t - dt < 1) { Sfx.play('birdPeep', 0); K.pop(st, NX, NY - 260, 'PEEP! PEEP! PEEP!', '#ffe07a', 36); } if (t >= 0.5) { st.peepT = (st.peepT || 0) - dt; if (st.peepT <= 0 && st.chicks.some(isOpen)) { st.peepT = 0.9; Sfx.play('birdPeep', Math.floor(t * 3) % 3); } }
    st.chT -= dt; if (t > 1.2 && st.chT <= 0 && st.ch.length < 5) { st.chT = 0.85; const x = NX + (K.hash(st.chN++ * 3.7 + 2) - 0.5) * 760; st.ch.push({ x, y: NY - 470, vx: 0, vy: 0 }); }
    for (const c of st.ch) { c.vy += 1100 * dt; c.x = clamp(c.x + c.vx * dt, NX - 420, NX + 420); c.y += c.vy * dt; if (c.y > NY - 16) { c.y = NY - 16; if (Math.abs(c.vy) > 120) { c.vy *= -0.4; Sfx.play('birdSeed'); } else c.vy = 0; c.vx *= 0.6; } } for (const c of st.chicks) c.chew = Math.max(0, c.chew - dt);
    for (const h of st.h) {
      const p = G.players[h.id], can = live && t > 0.9 && h.stuck <= 0, i = can ? p.input : NO_INPUT, dir = (i.right ? 1 : 0) - (i.left ? 1 : 0); if (h.stuck > 0) { h.stuck -= dt; h.x = h.inC.x; h.y = NY - 150; if (h.stuck <= 0) { h.y = NY - 120; h.vy = -260; h.air = true; h.vx = (h.x > NX + 200 ? -1 : 1) * 330; h.food = -0.8; Sfx.play('birdPtoo'); K.pop(st, h.x, NY - 220, 'PTOO!', '#ffffff', 28); } continue; }
      h.vx = approach(h.vx, dir * S.run, dt * (h.air ? 700 : 1700)); if (dir) h.face = dir; if (can && p.pendingJump && !h.air) { h.air = true; h.vy = -S.jump; Sfx.play('birdJump', h.id); } h.x = clamp(h.x + h.vx * dt, NX - 430, NX + 430); if (h.air) { h.vy += S.g * dt; h.y += h.vy * dt; if (h.y >= NY && h.vy > 0) { h.y = NY; h.air = false; h.vy = 0; Sfx.play('shrunkThud'); FX.leaves(h.x, NY, 3, ['#c49a62', '#8a6238']); } } else h.y = NY;
      if (!h.has) { const c = st.ch.find(q => Math.abs(q.x - h.x) < 30 && Math.abs(q.y - h.y + 20) < 44); if (c) { st.ch.splice(st.ch.indexOf(c), 1); h.has = true; h.hasT = st.clock; Sfx.play('birdBerry'); } }
      else if (can && p.pendingAct) { const c = st.chicks.filter(q => isOpen(q) && Math.abs(q.x - h.x) < 340 && !st.air.some(a => a.chick === q)).sort((a, b) => Math.abs(a.x - h.x) - ((a.x - h.x) * h.face > 0 ? 90 : 0) - Math.abs(b.x - h.x) + ((b.x - h.x) * h.face > 0 ? 90 : 0))[0]; if (c) { h.has = null; h.throwT = st.clock; st.air.push({ x0: h.x, y0: h.y - 50, x1: c.x, y1: NY - 128, t: 0, T: 0.34, chick: c, big: true }); Sfx.play('birdThrow'); } else if (st.clock - h.empty > 0.7) { h.empty = st.clock; K.pop(st, h.x, h.y - 90, 'Still chewing!', '#ffffff', 18); } }
      const c = !h.has && !h.air && st.chicks.find(q => isOpen(q) && Math.abs(q.x - h.x) < 36); h.food = c ? (h.food || 0) + dt : Math.min(0, (h.food || 0) + dt); if (c && h.food > 0.6) { h.stuck = 0.9; h.inC = c; h.food = 0; c.chew = 0.9; st.stats.tasted++; Sfx.play('birdChomp'); K.pop(st, c.x, NY - 220, 'CHOMP!', '#ff9a80', 32); rumble(h.id, 0.6, 0.5, 200); } }
    if (st.chicks.every(c => c.full >= S.need) && st.h.every(h => h.stuck <= 0)) { to(st, 'thanks'); st.ch = []; st.h.forEach(h => { h.has = null; h.vx = 0; }); }
  }
  function thanks(st, dt) {
    const t = st.t, at = q => t >= q && t - dt < q; for (const h of st.h) { h.vx = 0; h.y = Math.min(NY, h.y + 500 * dt); h.air = false; h.x += clamp((NX + (h.id ? 150 : 80) - h.x) * 4, -240, 240) * dt; h.face = 1; } st.chicks.forEach((c, i) => { c.chew = 1; if (at(0.35 + i * 0.35)) { Sfx.play('birdBurp', i); K.pop(st, c.x, NY - 215, 'BURP!', '#ffe07a', 30 + i * 3); } });
    if (at(1.7)) K.pop(st, NX + 260, NY - 330, '...', '#ffffff', 40); if (at(2.6)) { Sfx.play('birdHappy', 1); K.pop(st, NX + 190, NY - 330, 'THANK YOU!', '#ffd6e6', 40); FX.sparks(NX + 150, NY - 120, 16, '#ffb0c8', -1.57, 2, 220); } if (at(3.6)) for (const h of st.h) { h.lx = h.x; Sfx.play('birdJump', h.id); }
    if (t > 4.4) { to(st, 'ride'); st.fly = { x: NX + 400, y: NY - 20 - 196 * Z, vx: 60, vy: -160 }; Sfx.play('birdWing'); Music.cue({ song: 'sky', amb: 'wind' }); HUD.chapter(PARTS[5].title, PARTS[5].sub); st.part = 5; }
  }

  /* ---------- the ride home ---------- */
  function ride(st, dt, live) {
    const f = st.fly, push = [0, 1].map(id => { const i = live ? G.players[id].input : NO_INPUT; return (i.down ? 1 : 0) - (i.up || i.jump ? 1 : 0); }), end = f.x > 27400; st.push = push; f.vx = approach(f.vx, S.ride, dt * 240); f.x += f.vx * dt; const mid = 520;
    f.vy += (((push[0] + push[1]) * S.steer + (push[0] || push[1] ? 0 : clamp((mid - f.y) * 0.25, -40, 40))) - f.vy) * Math.min(1, dt * 5); f.y = clamp(f.y + f.vy * dt, 300, 760); if (end) { const u = clamp((f.x - 27400) / (HOME - 27400), 0, 1); f.y0 = f.y0 || f.y; f.y = f.y0 + (F(HOME) - 196 * Z - f.y0) * u * u * (3 - 2 * u); f.vy = 0; f.vx = S.ride * (1 - u * 0.55); }
    f.wing = (f.wing || 0) - dt; if (f.wing <= 0) { f.wing = 0.6; Sfx.play('birdWing'); } for (const q of st.c.rings) if (!q.done && f.x + 60 > q.x) { q.done = st.clock; if (Math.abs(f.y - 30 - q.y) < S.ringR) { q.got = st.clock; st.seeds += 2; st.stats.rings++; Sfx.play('birdRing', st.stats.rings); FX.ring(q.x, q.y, 110, '#fff6d8', 5, 0.4); for (let i = 0; i < 18; i++) fxAdd({ kind: 'soft', x: q.x + Math.cos(i * 0.35) * 46, y: q.y + Math.sin(i * 0.35) * 104, vx: Math.cos(i * 0.35) * 120 + 160, vy: Math.sin(i * 0.35) * 90, life: 0.9, col: 'rgba(255,255,250,0.9)', size: 7, grow: 6, grav: -20, drag: 1.4 }); } }
    for (const h of st.h) { h.x = f.x + (h.id ? 2 : -50); h.y = f.y - 104; h.vx = f.vx; h.air = false; h.face = 1; } if (f.x >= HOME - 4) { to(st, 'end'); f.x = HOME; st.stats.time = G.time; FX.dust(HOME, F(HOME), 0, 24); Sfx.play('birdLand'); fxShake(0.3); st.h.forEach(h => { h.vx = 0; }); }
  }
  function finale(st, dt) {
    const t = st.t, at = q => t >= q && t - dt < q; for (const h of st.h) { const u = clamp((t - 0.4 - h.id * 0.15) / 0.6, 0, 1), x0 = HOME + (h.id ? 2 : -50), x1 = HOME + (h.id ? 330 : 250); h.x = x0 + (x1 - x0) * u; h.y = u < 1 ? F(HOME) - 290 + (F(x1) - F(HOME) + 290) * u * u - Math.sin(u * Math.PI) * 60 : F(x1) - Math.max(0, Math.sin(t * 7 + h.id * 1.4)) * (t > 2 ? 16 : 0); h.face = u < 1 ? 1 : -1; h.air = u > 0 && u < 1; h.vx = 0; }
    if (at(1.5)) { Sfx.play('birdWorm'); K.pop(st, HOME + 430, F(HOME) - 110, 'My heroes!', '#ffd6d0', 26); } if (at(2.1)) { Sfx.play('birdFanfare'); st.party = true; K.confetti(st, HOME + 290, F(HOME) - 200, 50); FX.leaves(HOME + 290, F(HOME) - 160, 20, ['#ffd447', '#ff9fb8', '#8fe3b0', '#9fd0ff']); } if (at(2.7)) K.pop(st, HOME - 20, F(HOME) - 400, 'Come for breakfast!', '#fff0b0', 32);
    if (t > 4.6 && !st.cleared) { st.cleared = true; G.level.goal = { x: HOME + 290, y: F(HOME) - 60 }; levelClear(); }
  }
  function take(st) { for (const q of st.c.seeds) if (!q.got) for (const h of st.h) if (Math.abs(q.x - h.x) < 26 && Math.abs(q.y - h.y + 18) < 34 && h.snatch <= 0) { q.got = st.clock; st.seeds++; st.combo = st.clock - (st.lastS || -9) < 0.5 ? Math.min(10, (st.combo || 0) + 1) : 0; st.lastS = st.clock; Sfx.play('birdSeed', st.combo + 1); FX.glint(q.x, q.y, '#fff2c0'); break; } }
  function mirror(st) { for (const h of st.h) { const p = G.players[h.id]; p.x = h.x - PW / 2; p.y = (h.snatch > 0 || h.spin ? F(h.x) : h.y) - PH; p.vx = h.snatch > 0 ? 0 : h.vx; p.vy = h.air ? h.vy : 0; p.alive = true; p.grounded = !h.air; p.stun = 0; p.face = h.face; } }

  /* ---------- what to do now ---------- */
  function plan(st, id) {
    const h = st.h[id], o = st.h[1 - id], b = st.bird, out = { dir: 0, jump: false, duck: false, act: null, up: false, say: null }, away = (x, d) => { out.dir = x > h.x + d ? 1 : x < h.x - d ? -1 : 0; }; if (h.snatch > 0 || (st.tug && st.tug.snap)) return out;
    const hop = () => { if (h.air || !out.dir) return; for (const q of st.c.obs) { const d = (q.x - h.x) * out.dir; if (q.k === 'J' && d > 4 && d < 52) { out.jump = true; if (!st.did.hop) out.say = ['jump', 'Hop!', 'hop']; } } };
    if (st.state === 'go') {
      if (st.tug) { const x = TX + (id ? 18 : -18); if (Math.abs(x - h.x) > (st.tug.on[id] ? 40 : 14)) { away(x, 8); hop(); out.say = [out.dir > 0 ? 'right' : 'left', 'Grab his tail!', 'tail']; return out; } if (st.bird.ph === 'pull' && st.tug.on[0] && st.tug.on[1] && (st.tug.last < 0 ? id === 0 : st.tug.last !== id)) { out.act = 'tap'; out.say = ['act', id ? 'Ho!' : 'Heave!', 'pull']; } return out; }
      const cov = st.c.covers.filter(q => Math.abs(q.x - h.x) < 420).sort((p, q) => Math.abs(p.x - h.x) - Math.abs(q.x - h.x))[0], reach = t => cov && Math.abs(cov.x - h.x) - cov.w / 2 + 18 < S.run * t;
      if (b.ph === 'aim' || b.ph === 'dive') {
        const left = (b.ph === 'aim' ? S.aim - b.t + S.dive : S.dive - b.t), mine = b.tg === id, roof = o.leaf > 0 || h.leaf > 0, feed = b.n % 2 === 0;
        if (st.lure) { if (Math.abs(st.lure.x - h.x) < S.hitR + 30) { out.dir = h.x > st.lure.x ? 1 : -1; } return out; }
        if (h.hid) { if (id && !o.hid && o.snatch <= 0 && Math.abs(o.x - h.x) < S.roof) out.act = 'hold'; return out; }
        if (reach(left - 0.12)) { away(cov.x + (id ? -26 : 24), 14); hop(); out.say = [out.dir > 0 ? 'right' : 'left', 'Hide!', 'hide']; return out; }
        if (id) { if (h.leaf > 0) { if (b.ph === 'dive' || b.t > 0.4) out.act = 'hold'; if (Math.abs(o.x - h.x) > 34 && !o.hid) away(o.x, 34); out.say = ['act', 'Hold up the leaf!', 'leaf']; return out; } }
        else { if (h.berry && b.ph === 'dive' && b.t > S.feedA + 0.12 && (mine || !o.hid) && (feed || !leafUp(st) || Math.abs(o.x - h.x) > S.roof)) { out.act = 'tap'; out.say = ['act', 'Feed her!', 'feed']; return out; } if (o.leaf > 0 && Math.abs(o.x - h.x) > 30) { away(o.x, 30); hop(); out.say = [out.dir > 0 ? 'right' : 'left', 'Under the leaf!', 'under']; } if (h.berry && !out.say) out.say = ['act', 'When she dives!', 'feed']; if (o.leaf > 0 || h.berry) return out; }
        if (b.ph === 'dive' && left < S.lock && mine) out.dir = b.mx >= h.x ? -1 : 1; return out;
      }
      if (b.ph === 'cock' || b.ph === 'listen' || b.ph === 'peck') { const salad = b.n % 2 === 1 && st.h[1].leaf > 0 && Math.abs(o.x - h.x) < S.roof - 10; if (salad) { if (id) { out.act = 'hold'; out.dir = h.up > 0.15 ? 1 : 0; } else out.dir = leafUp(st) && b.t > 0.1 ? 1 : 0; hop(); if (out.jump) { out.jump = false; out.dir = 0; } return out; } if (h.hid) return out; if (!id && b.ph === 'cock' && b.n % 4 === 2 && h.berry > 1 && b.t > 0.25) { out.act = 'tap'; return out; } out.say = b.ph === 'peck' ? null : ['down', 'Stand still!', 'still']; out.duck = true; return out; }
      if (h.x > o.x + 150 && o.snatch <= 0 && (h.hid || h.x > o.x + 260)) return out; if (o.snatch > 0 && h.x > o.cp + 200) return out;
      if (b.ph === 'eat' || b.ph === 'come' || b.ph === 'hello') { if (Math.abs(b.x - h.x) < 60 && b.ph !== 'eat') return out; }
      out.dir = id && h.x > o.x - 34 && h.x < o.x + 34 && o.snatch <= 0 ? 0 : 1; const nb = !id ? st.c.bushes : st.c.leaves; if (id ? h.leaf < 2 : h.berry < 2) { const q = nb.find(w => !w.got && w.x < h.x && w.x > h.x - 160); if (q) out.dir = -1; } hop(); if (st.clock < 7) out.say = out.say || ['right', 'This way', 'go']; return out;
    }
    if (st.state === 'run') {
      for (const q of st.c.obs) { const d = q.x - h.x; if (q.k === 'J' && d > 10 && d < 74 && !h.air) { out.jump = true; if (h.x < 9600) out.say = ['jump', 'Jump!', 'jump']; } if (q.k === 'D' && d > -20 && d < 80) { out.duck = true; out.say = ['down', 'Duck!', 'duck']; } }
      if ((b.ph === 'mark' || b.ph === 'lunge') && Math.abs(b.mx - h.x) < 150) { const near = Math.abs(o.x - h.x) < S.roof - 8, odd = b.a % 2; if (id && h.leaf > 0 && (odd || !o.berry)) { out.act = 'hold'; if (!near) out.dir = o.x > h.x ? 1 : -1; out.say = ['act', 'Leaf up!', 'leaf']; } else if (!id && h.berry && b.t > 0.3 && b.ph === 'mark' && (!odd || !o.leaf || !near)) { out.act = 'tap'; out.say = ['act', 'Feed her!', 'feed']; } else if (!(near && st.h[1].leaf > 0 && odd)) { if (Math.abs(b.mx - h.x) < S.hitR + 14) { out.dir = b.mv > S.pace + 40 ? -1 : b.mv < S.pace - 40 ? 1 : h.x > b.mx - 4 ? 1 : -1; out.say = [out.dir > 0 ? 'right' : 'left', out.dir > 0 ? 'Faster!' : 'Slow down!', 'dodge']; } } }
      else if (Math.abs(o.x - h.x) > 90) out.dir = o.x > h.x ? 1 : -1; else if (id && h.x < o.x + 34 && h.x > o.x - 40) out.dir = 1; return out;
    }
    if (st.state === 'carry') { const q = st.c.boughs.find(w => w.x > h.x - 14); if (q && q.x - h.x < 210) { if (q.hi) out.duck = true; else out.up = true; if (q.i < 5 || h.bonk > 0) out.say = [q.hi ? 'down' : 'jump', q.hi ? 'Stretch!' : 'Legs up!', 'bough']; } return out; }
    if (st.state === 'nest') { if (h.stuck > 0 || st.t < 1) return out; if (h.has) { const c = st.chicks.filter(isOpen).sort((p, q) => Math.abs(p.x - h.x) - Math.abs(q.x - h.x))[0]; if (c) { if (Math.abs(c.x - h.x) > 300) away(c.x, 200); else if (!st.air.some(a => a.chick === c)) out.act = 'tap'; out.say = ['act', 'Throw it!', 'throw']; } return out; }
      const c = st.ch.filter(q => !(o.has ? 0 : Math.abs(q.x - o.x) < Math.abs(q.x - h.x))).sort((p, q) => Math.abs(p.x - h.x) - Math.abs(q.x - h.x))[0]; if (c) { away(c.x, 10); out.say = [out.dir >= 0 ? 'right' : 'left', 'Get a cherry!', 'cherry']; } else { const m = st.chicks.find(q => Math.abs(q.x - h.x) < 50); if (m) out.dir = h.x < NX + 200 ? 1 : -1; } return out; }
    if (st.state === 'ride') { const q = st.c.rings.find(w => !w.done); if (q && st.fly.x < 27300) { const d = q.y - (st.fly.y - 30); if (d > 22) out.duck = true; else if (d < -22) out.up = true; if (st.stats.rings < 5 && Math.abs(d) > 40) out.say = [d > 0 ? 'down' : 'jump', d > 0 ? 'Down!' : 'Up!', 'steer']; } } return out;
  }

  /* ---------- the robin's poses: from the rules to a picture (feet at x, y whatever she does) ---------- */
  const TUCK = [[-74, -64], [-34, -58]], STAND = [[-22, 0], [36, 0]], ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const base = o => Object.assign({ x: 0, y: 0, s: Z, f: 1, rot: 0, lean: 0, head: 0, hx: 0, hy: 0, beak: 0, wing: null, sweep: 0, tail: 0, legs: STAND, mood: 'hunt', eye: [0.5, 0.4], sq: 0 }, o);
  function mixPose(a, b, u) { const o = Object.assign({}, u < 0.5 ? a : b); for (const k of ['x', 'y', 's', 'rot', 'lean', 'head', 'hx', 'hy', 'beak', 'sweep', 'tail', 'sq']) o[k] = a[k] + (b[k] - a[k]) * u; o.wing = a.wing === null && b.wing === null ? null : (a.wing || 0) + ((b.wing || 0) - (a.wing || 0)) * u; if (a.f !== b.f && u >= 0.12) o.f = b.f; o.legs = [0, 1].map(i => [0, 1].map(k => a.legs[i][k] + (b.legs[i][k] - a.legs[i][k]) * u)); return o; }
  function beakAt(z) { let X = 96 + z.hx + 128 * Math.cos(z.head) - 12 * Math.sin(z.head), Y = -314 + z.hy + 128 * Math.sin(z.head) + 12 * Math.cos(z.head); if (z.rot) { const y = Y + 196, c = Math.cos(z.rot), s = Math.sin(z.rot); [X, Y] = [X * c - y * s, X * s + y * c - 196]; } return [z.x + z.f * z.s * X, z.y + z.s * Y]; }
  const stepLegs = q => [0, 1].map(i => { const u = ((q / 2 + i / 2) % 1 + 1) % 1; return u < 0.5 ? [8 + 62 - u * 248, 0] : [8 - 62 + (u - 0.5) * 248, -58 * Math.sin((u - 0.5) * TAU)]; });
  function pose(st) {
    const b = st.bird, t = st.clock, V = Cam.view(), flap = Math.sin(t * 15), u = b.t, ground = (x, o) => base(Object.assign({ x, y: F(x) + 8, f: b.f }, o)), peck = (o) => ground(b.mx - b.f * REACH, Object.assign({ y: F(b.mx) + 8, lean: 0.35, head: 1.2, hx: 60, hy: 185, beak: 0.2 }, o));
    const sky = () => { const a = t * 0.9; return base({ x: V.x + V.w * (0.5 + 0.44 * Math.cos(a)), y: V.y + V.h * 0.16 + Math.sin(a * 2) * 18 + 48, s: 0.24, f: Math.sin(a) > 0 ? -1 : 1, wing: flap, legs: TUCK, lean: 0.1 }); };
    const hover = () => base({ x: b.mx - b.f * 235, y: V.y + V.h * 0.25 + 100 + Math.sin(t * 7) * 6, s: 0.5, f: b.f, wing: Math.sin(t * 22), legs: TUCK, lean: -0.1, head: 0.55, hy: 14, beak: 0.12, eye: [0.7, 0.8] });
    const listen = () => ground(b.x, { lean: 0.12, head: 0.5 + Math.sin(t * 2) * 0.04, hx: 34, hy: 62, mood: 'listen', eye: [0.6, 0.7] });
    switch (b.ph) {
      case 'away': case 'circle': return sky();
      case 'hello': { const st0 = ground(b.x, { head: 0.1 + ease((u - 0.9) / 0.6) * 0.42, hx: ease((u - 0.9) / 0.6) * 30, hy: ease((u - 0.9) / 0.6) * 96, beak: u > 1.3 && u < 1.9 ? 0.5 + 0.4 * Math.sin(u * 26) : 0, tail: Math.sin(u * 9) * 0.06, sq: 0.18 * Math.max(0, 1 - Math.abs(u - 0.85) * 6) }); if (u < 0.75) return mixPose(base({ x: b.x + 420, y: V.y + 30, s: 0.6, f: -1, wing: flap, legs: TUCK, lean: -0.2 }), Object.assign(st0, { wing: -0.7 }), ease(u / 0.75)); if (u > 2.35) return mixPose(Object.assign(st0, { wing: flap }), sky(), ease((u - 2.35) / 0.55)); return st0; }
      case 'aim': return mixPose(sky(), hover(), ease(u / 0.55));
      case 'dive': { const v = clamp(u / (S.dive * (st.gold ? 1.25 : 1)), 0, 1), z = mixPose(hover(), peck({ wing: -0.75, beak: 0.9 }), v * v); z.rot = Math.sin(Math.min(1, v * 1.08) * Math.PI) * 0.6; z.sweep = v < 0.8 ? ease(v * 2.6) * 0.92 : 0.92 * (1 - (v - 0.8) * 4.6); z.beak = 0.25 + 0.7 * ease(v * 3); z.wing = -0.6; z.legs = v < 0.75 ? TUCK : [[-22, -40 * (1 - v) * 4], [36, -40 * (1 - v) * 4]]; return z; }
      case 'mark': { const z = run(st, u); return mixPose(z, Object.assign({}, z, { head: -0.32, hx: -24, hy: -34, beak: 0.95, lean: -0.1 }), ease(u / 0.4)); }
      case 'lunge': return mixPose(ground(b.x, { head: -0.32, hx: -24, hy: -34, beak: 0.95 }), Object.assign(peck({ beak: 0.8 }), { x: b.x }), ease(u / S.lunge));
      case 'peck': return mixPose(listen(), peck({ beak: 0.7 }), Math.pow(clamp(u / S.peck, 0, 1), 2));
      case 'stuck': { const w = u < 0.95 ? Math.sin(t * 34) * 0.05 : 0, z = peck({ lean: 0.35 + w, head: 1.2 - w, wing: st.part < 1 ? -0.5 + Math.sin(t * 24) * 0.35 : null, mood: 'calm', tail: w * 2, sq: 0.12 * Math.max(0, 1 - u * 5) }); return u > 0.95 || (st.state === 'run' && u > 0.5) ? mixPose(z, ground(z.x, { head: -0.2, hy: -20, mood: 'calm' }), ease((u - (st.state === 'run' ? 0.5 : 0.95)) / 0.25)) : z; }
      case 'bonk': return mixPose(peck({ mood: 'dizzy' }), ground(b.mx - b.f * REACH, { mood: 'dizzy', head: Math.sin(t * 6) * 0.2, hx: Math.sin(t * 6) * 14, beak: 0.3, lean: Math.sin(t * 6) * 0.05 }), ease(u / 0.25));
      case 'gulp': { const air = b.gy < F(b.gx) - 70, z = air ? base({ x: b.gx + b.f * u * 90, y: b.gy - u * 80, s: 0.62, f: b.f, wing: flap, legs: TUCK, mood: 'happy', head: -0.3 }) : ground(st.state === 'run' ? b.x : b.gx, { mood: 'happy', head: -0.5 + Math.sin(t * 16) * 0.12, hy: -24 }); return z; }
      case 'snatch': return mixPose(peck({ beak: 0.5 }), ground(b.mx - b.f * REACH, { head: 0, hx: 6, hy: u < 0.5 ? 36 : 20, beak: u < 0.48 ? 0.3 : 0.7, mood: u < 0.5 ? 'happy' : 'calm' }), ease(u / 0.4));
      case 'rise': return mixPose(Object.assign(base({ x: b.gx, y: b.gy, f: b.f, wing: flap })), sky(), ease(u / 0.9));
      case 'come': return u < 0.8 ? mixPose(base({ x: b.x + 380, y: V.y, s: 0.6, f: b.f, wing: flap, legs: TUCK }), ground(b.x, { wing: -0.7 }), ease(u / 0.8)) : ground(b.x, { sq: 0.18 * Math.max(0, 1 - (u - 0.8) * 5) });
      case 'strut': case 'walk': case 'fetch': return ground(b.x, { legs: stepLegs(b.step), y: F(b.x) + 8 - Math.abs(Math.sin(b.step * Math.PI)) * 9, hx: Math.sin(b.step * TAU) * 12, head: 0.12 + Math.max(0, Math.sin(b.step * 0.7)) * 0.3, tail: Math.sin(b.step * TAU) * 0.05, mood: 'calm', eye: [0.5, 0.5] });
      case 'cock': return mixPose(ground(b.x, { mood: 'listen', head: 0.1 }), listen(), ease(u / 0.35));
      case 'listen': return listen();
      case 'eat': return peck({ hy: 185 - Math.abs(Math.sin(t * 9)) * 40, mood: 'happy', y: F(b.mx) + 8 });
      case 'pull': { const g = st.tug; if (g && g.snap) { const s = g.snap; if (s < 0.55) { const v = s / 0.55; return ground(RX - 60 - v * 270, { rot: -v * 5.4, y: F(RX) + 8 - Math.sin(v * Math.PI) * 170, wing: flap, legs: [[-60, -30], [60, -40]], beak: 0.9, mood: 'dizzy' }); } if (s < 1.4) return ground(RX - 330, { rot: -1.9, y: F(RX) - 6, mood: 'dizzy', legs: [[-30, -30 + Math.sin(t * 9) * 14], [40, -30 - Math.sin(t * 9) * 14]], beak: 0.4 }); return ground(RX - 330 + (s - 1.4) * 90, { mood: 'hunt', beak: 0.9, head: -0.15, wing: flap * 0.6, sq: 0 }); } const p = g ? g.p / S.pulls : 0, j = g && t - (g.jerk || -9) < 0.25 ? 1 : 0; return ground(RX, { f: 1, lean: -0.12 + p * 0.3 - j * 0.12, head: 0.62, hx: 34 + p * 26 - j * 30, hy: 150 - j * 10, beak: 0.24, mood: 'hunt', eye: [0.7, 0.7] }); }
      case 'loom': { const T = st.t; if (T < 1.4) return ground(b.x, { legs: Math.abs(b.x - WALL + 420) > 20 ? stepLegs(b.step) : STAND, head: 0.3, hx: 20, hy: 40 }); if (T < 1.9) return ground(b.x, { head: 0.35, hx: 60, hy: 60, beak: 0.6 + 0.3 * Math.sin(T * 30), wing: -0.5 }); return mixPose(ground(b.x, { head: 0.35, hx: 60, hy: 60, beak: 0.9, wing: flap }), base({ x: WALL - 120, y: F(WALL) - 40, f: 1, wing: flap, legs: [[-70, 0], [70, 0]] }), ease((T - 1.9) / 0.4)); }
      default: return run(st, u);
    }
  }
  function run(st) { const b = st.bird, t = st.clock; return base({ x: b.x, y: F(b.x) + 8 - Math.abs(Math.sin(b.step * Math.PI)) * 40, legs: stepLegs(b.step), lean: 0.14 + Math.sin(b.step * TAU) * 0.05, head: 0.12, hx: 16 + Math.sin(b.step * TAU) * 14, hy: 24, wing: -0.35 + Math.sin(t * 13) * 0.4, beak: 0.12 + 0.1 * Math.sin(t * 9), eye: [0.8, 0.5] }); }
  const flying = (st, o) => { const f = st.fly, t = st.clock; return base(Object.assign({ x: f.x, y: f.y + 196 * Z + Math.sin(t * 5.2) * 5, wing: Math.sin(t * 12), lean: 0.12, head: 0.02, hx: 14, hy: 16, legs: TUCK, mood: 'hunt' }, o)); };
  function perch(st) {
    const t = st.state === 'thanks' ? 9 : st.t, fed = st.chicks.reduce((a, c) => a + c.full, 0), at0 = base({ x: NX + 400, y: NY - 16, f: -1, mood: fed < 3 ? 'hunt' : fed < 9 ? 'listen' : 'happy', head: 0.2 + Math.sin(st.clock * 1.3) * 0.08, hx: 14, hy: 30 + Math.sin(st.clock * 1.3) * 8, eye: [0.7, 0.6] });
    if (st.state === 'thanks') { const u = ease((st.t - 1.2) / 0.8) * (1 - ease((st.t - 3.2) / 0.5)); return mixPose(at0, Object.assign({}, at0, { head: 0.52 + Math.sin(st.clock * 6) * (st.t > 2.5 ? 0.06 : 0), hx: 50, hy: 150, lean: 0.2, mood: st.t > 2.3 ? 'happy' : 'listen' }), u); }
    if (t < 1.1) return mixPose(base({ x: NX - 60 + t * 300, y: FLY + 196 * Z, wing: Math.sin(st.clock * 14), legs: TUCK }), Object.assign(at0, { wing: -0.7 }), ease(t / 1.1)); return at0;
  }

  /* ---------- drawing ---------- */
  const spr = (k, w, h, ox, oy, fn, z = 1.4) => artSprite('bd' + k, w, h, ox, oy, fn, z);
  const DECO = [
    [['tuft', 90, '#5a9a45'], ['hosta', 110, '#4f8f56'], ['clover', 80, '#4fa045'], ['bell', 170, '#8a7ae8'], ['shroom', 74, '#c8633a'], ['tuft', 130, '#6aae48'], ['hosta', 84, '#6fa048'], ['bell', 130, '#c08af0'], ['clover', 60, '#66b04a'], ['shroom', 54, '#e0a03a']],
    [['lettuce', 90, 0], ['carrot', 150, 0], ['tuft', 60, '#7aa840'], ['tag', 84, 'CARROTS'], ['carrot', 130, 1], ['lettuce', 74, 1], ['beans', 330, 0], ['clover', 60, '#7ab04a'], ['tag', 84, 'PEAS'], ['lettuce', 96, 0]],
    [['tulip', 170, '#ff6f9f'], ['daisy', 210, '#fffaf2'], ['tuft', 90, '#5fb050'], ['poppy', 190, '#f2583c'], ['bell', 170, '#7f8cf0'], ['lavender', 150, '#a07fe0'], ['tulip', 190, '#ffb93d'], ['puff', 170, '#ffffff'], ['daisy', 170, '#ffd9ec'], ['clover', 70, '#4fa045']],
  ];
  const deco = (part, k) => { const [n, h, v] = DECO[part][k]; if (n === 'lettuce') return BIRD.pic.lettuce(v); if (n === 'carrot') return BIRD.pic.carrot(v); if (n === 'tag') return BIRD.pic.tag(v); if (n === 'beans') return BIRD.pic.beans(v); return spr('dc' + part + k, h * 1.7 + 40, h * 1.35 + 24, h * 0.85 + 20, h * 1.3 + 10, c => { if (n === 'tuft') GDN.tuft(c, 0, 0, h, 7, v, k); else if (n === 'hosta' || n === 'clover') GDN[n](c, 0, 0, h, v, k); else if (n === 'shroom') GDN.shroom(c, 0, 0, h, { cap: v }, k); else GDN[n](c, 0, 0, h, { col: v }, k); }); };
  const DK = { lettuce: 0.5, carrot: 0.42, tag: 0.52, beans: 0.72 };
  const smashPic = k => spr('sm' + k, 360, 460, 180, 430, c => { if (k === 'pot') { GDN.pot(c, 0, 0, 200, { col: '#cf6f42', plant: (q, x, y) => { for (let i = 0; i < 5; i++) GDN.tulip(q, x + (i - 2) * 26, y + 10, 150, { col: ['#ff6f9f', '#ffd24a', '#ff8f5a'][i % 3] }, i + 2); } }, 4); } else if (k === 'gnome') GDN.gnome(c, 0, 0, 340); else if (k === 'sun') GDN.sunflower(c, 0, 0, 400, {}, 5); else if (k === 'can') GDN.can(c, -30, 0, 210, '#4f9aa8'); else GDN.lantern(c, 0, 0, 380); }, 1.1);
  const coverPic = q => (q.k === 'mush' ? spr('mush' + q.i % 3, 260, 240, 130, 226, c => GDN.shroom(c, 0, 0, 205, { cap: ['#d8402f', '#e88a2f', '#b8486a'][q.i % 3], w: 0.52 }, q.i + 3)) : q.k === 'hosta' ? BIRD.pic.hosta(q.i) : q.k === 'pot' ? BIRD.pic.potRoof() : BIRD.pic.cabbage(q.i % 2));
  const seedPic = () => spr('seed', 34, 40, 17, 20, c => { c.save(); c.rotate(0.35); c.beginPath(); c.moveTo(0, -15); c.bezierCurveTo(11, -5, 10, 12, 0, 14); c.bezierCurveTo(-10, 12, -11, -5, 0, -15); c.fillStyle = '#fff3d6'; c.fill(); c.save(); c.clip(); c.fillStyle = '#3a2f38'; for (const x of [-7, -2.4, 2.2, 6.6]) { c.beginPath(); c.moveTo(x * 0.3, -16); c.quadraticCurveTo(x * 1.5, 0, x * 0.4, 15); c.lineTo(x * 0.4 + 2, 15); c.quadraticCurveTo(x * 1.5 + 2.6, 0, x * 0.3 + 1, -16); c.fill(); } c.restore(); c.strokeStyle = '#5a3a20'; c.lineWidth = 2; c.stroke(); c.restore(); }, 2);
  const wallPic = () => spr('wall', 760, 760, 60, 700, c => { // the old garden wall, higher than she likes to walk
    Brush.stones(c, 10, -590, 540, 600, '#a3978f', 5, { row: 74, moss: '#7fae48' }); const g = c.createLinearGradient(0, 0, 150, 0); g.addColorStop(0, 'rgba(30,14,40,0.45)'); g.addColorStop(1, 'rgba(30,14,40,0)'); c.fillStyle = g; c.fillRect(10, -590, 150, 600); for (let i = 0; i < 4; i++) { const x = -34 + i * 148; GDN.boulder(c, x + 76, -570, 172, 66, { mid: ['#b8ab9e', '#a89c98', '#c2b4a2'][i % 3], moss: '#86ae48' }, i + 3); }
    for (let i = 0; i < 4; i++) { const x = 60 + i * 130 + (i % 2) * 30, y = -90 - (i * 131) % 400; Brush.fern(c, x, y, 70 + (i % 3) * 20, { leaf: '#5aa048' }, i); } for (let i = 0; i < 4; i++) { c.strokeStyle = '#4f7a34'; c.lineWidth = 6; c.lineCap = 'round'; const x = [90, 330, 500, 556][i]; c.beginPath(); c.moveTo(x, -560); for (let k = 1; k < 9; k++) c.lineTo(x + Math.sin(k * 1.1 + i) * 26, -560 + k * (34 + i * 12)); c.stroke(); for (let k = 1; k < 9; k++) for (const q of [-1, 1]) Brush.leaf(c, x + Math.sin(k * 1.1 + i) * 26, -560 + k * (34 + i * 12), 34, q > 0 ? 0.5 : 2.6, ['#5f9a3f', '#7cb24a'][k & 1], 'rgba(30,60,20,0.5)'); } }, 1.1);
  let LAND = null;
  function lands() {
    if (LAND) return LAND; const dc = cols => (c, x, y, h) => { const r = h % 7; if (r === 0) GDN.tuft(c, x, y + 3, 20 + h % 12, 4, cols[0], h % 60); else if (r === 1) GDN.clover(c, x, y + 3, 24 + h % 8, cols[1], h % 60); else if (r === 3 && cols[2]) { c.fillStyle = cols[2]; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x + i * 7 - 7, y + 1 + (i & 1) * 2, 4 + (h >> i) % 3, 2.6, 0, 0, 6.3); c.fill(); } } };
    return (LAND = [
      Slope.make({ f: F, to: VEG, look: { base: 'forest', col: '#7a5638', col2: '#5e402b', grass: '#6aae4a', grass2: '#2f6f3c' }, id: 'bd1', depth: 380, deco: dc(['#5fa045', '#4a8f40', '#b08a5a']) }),
      Slope.make({ f: F, from: VEG, to: RUN - 90, look: { base: 'meadow', col: '#7d5534', col2: '#654228', deep: '#2c1b20', stone: '#b8a68c', top: 'dust', grass: '#a5764a', grass2: '#6f4a2e' }, id: 'bd2', depth: 380, deco: dc(['#84b04a', '#6fa040', '#c89a6a']) }),
      Slope.make({ f: F, from: RUN - 90, x1: WALL + 1500, look: 'meadow', id: 'bd3', depth: 380, deco: dc(['#6fbf50', '#5aae48', null]) }),
      Slope.make({ f: F, x0: 25600, look: { base: 'meadow', grass: '#8cb84a', grass2: '#5a7a3a' }, id: 'bd4', depth: 420, deco: dc(['#7fa845', '#6f983f', null]) }),
    ]);
  }
  function backdrop(st) {
    const V = Cam.view(), t = reduceMotion ? 0 : G.clock, air = st.part >= 3, home = st.state === 'end' ? 1 : st.state === 'ride' ? clamp((st.fly.x - 26300) / 900, 0, 1) : 0, fy = air && !home ? 0 : clamp((F(V.x + V.w / 2) - V.y) * (H / V.h) - 410, -60, 110);
    const show = (name, a) => { if (a <= 0) return; const b = Backdrop.get(name), camX = V.x; ctx.globalAlpha = a; ctx.drawImage(b.sky, 0, 0, W, H); for (const q of b.clouds) ctx.drawImage(q.cv, ((q.x - camX * q.par - t * 4) % 1300 + 1300) % 1300 - 200, q.y - q.h * 0.9, q.w, q.h);
      b.layers.forEach((q, k) => { const w = q.w, s = 1.06 + q.L.par * 0.2, dy = (name === 'gdnTop' || name === 'gdnSky' ? (V.y - 420) * -0.12 * q.L.par * 2 : fy * q.L.par * 1.5), ox = -(((camX * q.L.par) % w) + w) % w, X0 = ox * s; for (let x = X0; x < W; x += w * s) if (x + w * s > 0) ctx.drawImage(q.cv, x, H - H * s + dy + 14, w * s + 0.6, H * s); if (b.S.live && a === 1) { ctx.save(); b.S.live(t, k, (x, y) => { let X = X0 + (((x % w) + w) % w) * s; if (X > W + 160) X -= w * s; return { x: X, y: H - H * s + dy + 14 + y * s, s, on: X > -160 && X < W + 160 }; }); ctx.restore(); } }); ctx.globalAlpha = 1; };
    const name = PARTS[Math.max(0, st.part)].scene, open = st.state === 'ride' ? clamp((st.fly.x - 21500) / 700, 0, 1) : 0; if (home < 1 && open > 0) { if (open < 1) show('gdnTop', 1); show('gdnSky', open); } else if (home < 1) { if (st.was && st.mix < 1) show(st.was, 1); show(name, st.was ? st.mix : 1); } show('gdnSunset', home);
  }
  const he = (h, x, y, o = {}) => { const ph = Object.assign({}, G.players[h.id], { x: x - PW / 2, y: y - PH, vx: h.vx, vy: h.air ? h.vy : 0, sx: 1, sy: 1, stun: 0, grounded: !h.air, alive: true, face: h.face }, o); ctx.save(); ctx.translate(x, y); ctx.scale(1.24, 1.24); if (o.rot) { ctx.translate(0, -14); ctx.rotate(o.rot); ctx.translate(0, 14); } ctx.translate(-x, -y); drawPlayer(ph); ctx.restore(); };
  const put = (sp, x, y, k = 1, r = 0, kx = 1) => { ctx.save(); ctx.translate(x, y); if (r) ctx.rotate(r); ctx.scale(k * kx, k); blitSprite(sp, 0, 0); ctx.restore(); };
  function man(st, h, t) {
    let x = h.x, y = h.y + 5; const run = st.state === 'run', b = st.bird, o = {}, up = h.id === 1 && h.up > 0 && st.state !== 'nest', since = t - h.throwT;
    if (st.state === 'go' || run || st.state === 'wall') { ctx.fillStyle = 'rgba(20,10,20,0.3)'; ctx.beginPath(); ctx.ellipse(x, F(x) + 5, h.air ? 12 : 17, 4, 0, 0, 6.3); ctx.fill(); }
    if (h.snatch > 0) { if (!h.drop) { const q = beakAt(pose(st)); return he(h, q[0], q[1] + 24, { rot: Math.sin(t * 16) * 0.25, mood: 'scared', grounded: false, vy: 500 }); } ctx.strokeStyle = 'rgba(255,255,255,0.5)'; return he(h, x, y, { rot: Math.sin(t * 13) * 0.5, mood: 'scared', grounded: false, vy: 500, hands: [[-15, -30], [15, -30]] }); }
    if (h.stuck > 0 && st.state === 'nest') return he(h, h.inC.x, NY - 150, { rot: Math.PI + Math.sin(t * 22) * 0.16, mood: 'scared', grounded: false, vy: 0, vx: 200, noShade: true });
    if (st.state === 'carry') return he(h, x, y + 4, { pose: 'hang', grounded: false, mood: h.bonk > 0 ? 'dizzy' : 'wow', vy: 0, vx: 0, tilt: 0.12 });
    if (st.state === 'ride' || (st.state === 'end' && st.t < 0.4 + h.id * 0.15)) return he(h, x, y + (st.state === 'ride' ? Math.sin(st.clock * 5.2) * 5 : 0), { pose: 'sit', vx: 0, vy: 0, grounded: true, mood: 'happy', hands: st.push && st.push[h.id] ? [[-14, -26 * -st.push[h.id] * 0.5 - 14], [14, -26 * -st.push[h.id] * 0.5 - 14]] : undefined });
    if (st.state === 'end') return he(h, x, y, { pose: h.air ? undefined : 'cheer', mood: 'happy' });
    if (st.state === 'thanks') { const u = clamp((st.t - 3.6 - h.id * 0.12) / 0.5, 0, 1); if (u > 0) { const tx = NX + 400 + (h.id ? 2 : -50), ty = NY - 292; return he(h, x + (tx - x) * u, y + (ty - y) * u - Math.sin(u * Math.PI) * 60, { grounded: u >= 1, pose: u >= 1 ? 'sit' : undefined, mood: 'happy', vx: 0 }); } return he(h, x, y, { pose: st.t < 2.4 ? 'crouch' : 'cheer', mood: st.t < 2.4 ? 'scared' : 'happy', vx: h.vx }); }
    const on = st.tug && !st.tug.snap && st.tug.on[h.id], quiet = ['cock', 'listen'].includes(b.ph) && st.part === 1; if (on) { const heave = t - h.throwT < 0.28 ? 1 : 0; return he(h, x + heave * 9, y, { pose: 'pull', face: -1, tilt: heave ? 0.3 : 0.1, mood: 'fierce' }); }
    if (h.has) o.pose = 'carry'; else if (up) o.pose = 'carry'; else if (h.duck && !h.air) o.pose = 'crouch'; else if (h.hid && Math.abs(h.vx) < 20 && (b.ph === 'aim' || b.ph === 'dive')) o.pose = 'crouch'; if (since < 0.22) { const f = h.face; o.hands = [[-10 * f, -14], [18 * f, -32 + since * 60]]; o.pose = undefined; } if (h.spin) o.rot = (h.vy + 800) / 1600 * TAU * h.face; o.mood = h.trip > 0 ? 'dizzy' : run || h.spin ? 'scared' : ['aim', 'dive', 'peck'].includes(b.ph) || quiet || b.ph === 'hello' ? 'scared' : undefined; if (o.pose === undefined) delete o.pose; if (o.mood === undefined) delete o.mood;
    if (h.id === 1 && h.leaf > 0 && !up && st.state !== 'nest') put(BIRD.pic.leaf(st.gold ? 0 : S.tears - h.leaf), x - h.face * 9, y - 12, 0.36, -h.face * 1.25);
    he(h, x, y, o); if (h.has) put(BIRD.pic.cherry(), x, y - 56, 0.86);
    if (up) { const k = ease(h.up / 0.1), hit = Math.max(0, 1 - (t - (h.hitT || -9)) * 5), w = roofR(st) / 104; if (st.gold) { ctx.globalAlpha = 0.55; ctx.drawImage(softPuff('#ffe08a'), x - 130, y - 130, 260, 150); ctx.globalAlpha = 1; } put(BIRD.pic.leaf(st.gold ? 0 : S.tears - h.leaf), x, y - 36 + hit * 12, w * (0.5 + 0.5 * k), Math.sin(t * 5) * 0.03); if (st.gold) for (let i = 0; i < 9; i++) { ctx.fillStyle = C.gold; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 6 + i * 1.7); flagStarPath(x - 88 + i * 22, y - 84 + Math.abs(i - 4) * 8, 4); ctx.fill(); } ctx.globalAlpha = 1; }
  }
  function wiggles(pts, t, sad, w = 19) { ctx.lineCap = ctx.lineJoin = 'round'; const line = () => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); }; for (const [k, col, dy] of [[1.35, '#5a2430', 0], [1, '#e08a86', 0], [0.42, '#ffc4b8', -w * 0.18]]) { ctx.save(); ctx.translate(0, dy); ctx.strokeStyle = col; ctx.lineWidth = w * k; line(); ctx.restore(); } ctx.strokeStyle = 'rgba(120,40,50,0.45)'; ctx.lineWidth = 1.6; for (let i = 1; i < pts.length - 1; i++) { const [x, y] = pts[i], a = Math.atan2(pts[i + 1][1] - pts[i - 1][1], pts[i + 1][0] - pts[i - 1][0]) + Math.PI / 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * w * 0.46, y + Math.sin(a) * w * 0.46); ctx.lineTo(x - Math.cos(a) * w * 0.46, y - Math.sin(a) * w * 0.46); ctx.stroke(); }
    const [x, y] = pts[0]; for (const s of [-1, 1]) { ctx.fillStyle = '#fff'; circle(x + s * 5, y - 6, 5); ctx.fill(); ctx.fillStyle = '#2a1420'; circle(x + s * 5 + 1, y - 6 + (sad ? -1 : 0), 2.4); ctx.fill(); } ctx.strokeStyle = '#5a1a26'; ctx.lineWidth = 2; ctx.beginPath(); if (sad) ctx.ellipse(x + 1, y + 4, 3, 4, 0, 0, 6.3); else ctx.arc(x + 1, y + 1, 5, 0.3, 2.8); ctx.stroke(); }
  function worm(st, t) {
    const hx = TX + 74, hy = F(TX) + 4; if (st.part > 1) return; ctx.fillStyle = '#2a1620'; ctx.beginPath(); ctx.ellipse(hx, hy + 2, 30, 9, 0, 0, 6.3); ctx.fill(); const g = st.tug;
    if (!g || st.bird.ph !== 'pull') { if (lead(st) > TX - 900) { const a = Math.sin(t * 3) * 6; wiggles([[hx - 6 + a, hy - 52], [hx - 2 + a * 0.6, hy - 34], [hx, hy - 16], [hx, hy + 4]], t, !!g); } }
    else if (!g.snap) { const z = pose(st), [bx, by] = beakAt(z), n = 16, pts = [], p = g.p / S.pulls, sag = 26 * (1 - p) + 4; for (let i = 0; i <= n; i++) { const u = i / n, x = bx + (hx - 26 - bx) * u, k = Math.sin(u * Math.PI); pts.push([x, by + (hy - 32 - by) * u + k * sag + Math.sin(u * 14 - t * 16) * 3 * k]); } pts.push([hx - 6, hy - 22], [hx, hy + 2]); wiggles(pts, t, true, 20 - p * 7); }
    else { const s = g.snap, u = clamp(s / 0.7, 0, 1), x = TX - 60 + 130 * u, y = hy - 50 - Math.sin(u * Math.PI) * 130, d = clamp((s - 1.4) / 0.6, 0, 1); if (d < 1) { ctx.save(); ctx.beginPath(); ctx.rect(hx - 200, hy - 400, 400, 402); ctx.clip(); if (u < 1) wiggles([[x, y], [x - 12, y + 12], [x - 24, y + 6], [x - 36, y + 16], [x - 48, y + 8]], t, false); else wiggles([[hx - 4 + Math.sin(t * 8) * 6, hy - 52 + d * 70], [hx, hy - 30 + d * 70], [hx, hy - 10 + d * 70], [hx, hy + 20]], t, false); ctx.restore(); } }
    ctx.fillStyle = '#7d5534'; ctx.beginPath(); ctx.ellipse(hx, hy + 9, 36, 7, 0, 0, Math.PI); ctx.fill();
  }
  function spot(st, t) { // where the beak will come down
    const b = st.bird, on = b.ph === 'aim' ? clamp((b.t - 0.25) * 3, 0, 1) * 0.7 : b.ph === 'dive' || b.ph === 'mark' || b.ph === 'lunge' || b.ph === 'peck' ? 1 : 0; if (!on) return; const y = F(b.mx) + 4, total = b.ph === 'aim' ? 9 : b.ph === 'dive' ? S.dive : b.ph === 'mark' ? S.mark : 0.3, u = clamp(b.t / total, 0, 1), hot = b.ph !== 'aim';
    ctx.save(); ctx.translate(b.mx, y); ctx.scale(1, 0.3); ctx.globalAlpha = on; ctx.fillStyle = hot ? `rgba(255,70,40,${0.2 + 0.24 * u})` : 'rgba(30,10,40,0.3)'; circle(0, 0, S.hitR); ctx.fill(); ctx.strokeStyle = hot ? '#ff6a40' : 'rgba(255,240,210,0.7)'; ctx.lineWidth = 5; ctx.stroke(); if (hot) { ctx.strokeStyle = '#fff0d0'; ctx.lineWidth = 6; circle(0, 0, S.hitR * (2.1 - 1.1 * u)); ctx.stroke(); } ctx.restore();
  }
  function shadow(st, z, t) { const b = st.bird, V = Cam.view(); if (z.y > F(z.x) - 40) { ctx.fillStyle = 'rgba(20,8,24,0.34)'; ctx.beginPath(); ctx.ellipse(z.x + z.f * 14, F(z.x) + 9, 150 * z.s, 17 * z.s, 0, 0, 6.3); ctx.fill(); return; } if (st.part > 1) return; const k = b.ph === 'dive' ? clamp(b.t / S.dive, 0, 1) : 0, near = ['aim', 'dive'].includes(b.ph), x = near ? b.mx : V.x + V.w * (0.5 + 0.44 * Math.cos(t * 0.9)); BIRD.shade(x, F(x) + 6, near ? 330 - 60 * k : 260, near ? 0.42 + 0.2 * k : 0.3, t * 15); if (b.ph === 'away') BIRD.shade(V.x + V.w * ((t * 0.42) % 1.6 - 0.3), F(V.x + V.w / 2) + 6, 420, 0.4, t * 12); }
  function draw(st) {
    const V = Cam.view(), t = st.clock, see = (x, m = 160) => x > V.x - m && x < V.x + V.w + m, inAir = ['carry', 'nest', 'thanks'].includes(st.state) || (st.state === 'ride' && st.fly.x < 25000), b = st.bird;
    if (V.x < WALL + 2000 || V.x + V.w > 25600) {
      for (let i = Math.max(0, Math.floor((V.x - 220) / 92)); i * 92 < V.x + V.w + 220; i++) { const x = i * 92 + K.hash(i * 1.3) * 50, part = x < VEG - 60 ? 0 : x < RUN - 160 ? 1 : 2; if ((x > WALL - 60 && x < 25800) || st.c.covers.some(q => Math.abs(q.x - x) < 130) || (part === 1 && x > TX - 60)) continue; const k = Math.floor(K.hash(i * 2.9) * 10), sp = deco(part, k); if (sp) put(sp, x, F(x) + 2, (DK[DECO[part][k][0]] || 1) * (0.86 + K.hash(i) * 0.3), Math.sin(t * 1.3 + i) * 0.014, i & 1 ? 1 : -1); }
      if (see(WALL + 300, 700)) blitSprite(wallPic(), WALL, F(WALL) + 6);
      for (const l of lands()) if (V.x < (l.to === Infinity ? l.x1 : l.to) + 40 && V.x + V.w > Math.max(l.from, l.x0) - 40) l.draw();
      for (const x of [VEG, RUN - 90]) if (see(x)) blitSprite(BIRD.pic.edging(), x, F(x));
      for (const q of st.c.smash) if (!q.off && see(q.x, 260)) put(smashPic(q.k), q.x, F(q.x) + 6);
      if (see(TX, 420)) worm(st, t);
    }
    if (inAir || V.x > SKY - 900 && V.x < 25000) boughs(st, V, t);
    // the robin on her feet stands behind them; when she dives she comes over everything
    const ground = !inAir && st.state !== 'ride', z = st.state === 'carry' ? flying(st, { legs: [[-72, 38], [72, 38]] }) : st.state === 'ride' ? flying(st, { mood: 'happy', wing: Math.sin(t * 10.5) * 0.9 }) : st.state === 'nest' || st.state === 'thanks' ? perch(st) : st.state === 'end' ? base({ x: HOME, y: F(HOME) + 8, mood: st.t > 1.6 ? 'happy' : 'calm', head: 0.1 + (st.t > 2.7 ? Math.max(0, Math.sin(st.t * 5)) * 0.3 : 0), wing: st.t < 0.35 ? -0.6 : null }) : pose(st), front = ['dive', 'aim', 'hello', 'rise', 'circle', 'away'].includes(b.ph) && st.part < 1 && b.ph !== 'hello';
    if (st.state === 'nest' || st.state === 'thanks') { nestDraw(st, z, t); return; }
    if (ground) shadow(st, z, t); if (ground) for (const q of st.c.covers) if (see(q.x, 260)) { const w = Math.max(0, 1 - (t - (q.hit || -9)) * 2) * Math.sin((t - (q.hit || 0)) * 30) * 0.05, sp = coverPic(q); ctx.save(); ctx.translate(q.x, F(q.x) + 6); ctx.rotate(w); ctx.scale(q.k === 'cab' ? 0.62 : 1, (q.k === 'cab' ? 0.62 : 1) * (1 - Math.abs(w) * 1.6)); blitSprite(sp, 0, 0); ctx.restore(); if (st.h.some(h => h.spot === q && h.hid) && (b.ph === 'aim' || b.ph === 'dive' || b.ph === 'cock' || b.ph === 'listen')) hidden(q.x, F(q.x) - 14 - (q.k === 'cab' ? 210 : 226), t); }
    if (!front) { BIRD.robin(z); hearts(st, z, t); }
    for (const q of st.c.bushes) if (see(q.x)) { put(BIRD.pic.berries(), q.x, F(q.x) + 6, q.got ? 0.5 : 0.8, Math.sin(t * 1.6 + q.x) * 0.03); if (!q.got) Lumen.lamp(q.x + 26, F(q.x) - 120, 70, '#ff9ab0', 0.35); }
    for (const q of st.c.leaves) if (!q.got && see(q.x)) put(BIRD.pic.dock(), q.x, F(q.x) + 6, 0.9, Math.sin(t * 1.4 + q.x) * 0.03);
    for (const q of st.c.obs) if (see(q.x)) { const y = F(q.x) + 5; if (q.k === 'D') put(BIRD.pic.bar(), q.x, y, 1); else { const kick = q.kick ? Math.min(1, (t - q.kick) * 2) : 0; if (q.i % 2) put(spr('peb' + q.i % 4, 100, 70, 50, 56, c => GDN.boulder(c, 0, 0, 64, 36, { mid: ['#a89c90', '#8f8a96', '#b8a488', '#9a9088'][q.i % 4] }, q.i + 60)), q.x + kick * 30, y, 1, kick * 0.8); else put(BIRD.pic.root(q.i % 2), q.x, y - 2, 0.7); } }
    for (const q of st.c.seeds) if (!q.got && see(q.x, 30)) { const y = q.y + (reduceMotion ? 0 : Math.sin(t * 3 + q.x * 0.03) * 3); ctx.globalAlpha = 0.45; ctx.drawImage(softPuff('#fff0c0'), q.x - 19, y - 19, 38, 38); ctx.globalAlpha = 1; put(seedPic(), q.x, y, 0.82, Math.sin(t * 2 + q.x) * 0.2); }
    rings(st, V, t); if (st.lure) put(BIRD.pic.berry(), st.lure.x, F(st.lure.x) - 9, 0.8); if (ground) spot(st, t); if (b.ph === 'cock' || b.ph === 'listen') ears(st, z, t);
    for (const h of st.h) man(st, h, t);
    if (st.state === 'end') { const w = clamp((st.t - 1.2) * 3, 0, 1), x = HOME + 430, y = F(x) + 6; ctx.fillStyle = '#2a1620'; ctx.beginPath(); ctx.ellipse(x, y, 28, 8, 0, 0, 6.3); ctx.fill(); if (w > 0) wiggles([[x - 4 + Math.sin(t * 8) * 7, y - 56 * w], [x, y - 34 * w], [x, y - 14 * w], [x, y + 2]], t, false); }
    for (const q of st.c.covers) if (q.k === 'cab' && see(q.x, 200)) put(BIRD.pic.cabFront(q.i % 2), q.x, F(q.x) + 16, 0.5);
    if (front && !(b.ph === 'away')) { BIRD.robin(z); hearts(st, z, t); if (b.ph === 'dive') wind(st, z, t); }
    flown(st, t);
    if (!inAir && !st.fly) for (let i = Math.floor((V.x - 60) / 210); i * 210 < V.x + V.w + 60; i++) { const x = i * 210 + K.hash(i * 5.1) * 120; if (x > WALL - 200 || x < 0) continue; put(spr('fr' + (i & 3), 120, 60, 60, 52, c => GDN.tuft(c, 0, 0, 42, 7, ['#3f8a3a', '#4f9a3f', '#397a38', '#5aa044'][i & 3], i & 3)), x, F(x) + 40, 1, Math.sin(t * 1.5 + i) * 0.03); }
  }
  function hidden(x, y, t) { ctx.save(); ctx.translate(x, y + Math.sin(t * 5) * 2); ctx.fillStyle = 'rgba(18,24,22,0.8)'; circle(0, 0, 15); ctx.fill(); ctx.strokeStyle = '#b8f58a'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -4, 8, 0.3, 2.84); ctx.stroke(); for (const a of [0.7, 1.57, 2.44]) { ctx.beginPath(); ctx.moveTo(Math.cos(a) * 8, -4 + Math.sin(a) * 8); ctx.lineTo(Math.cos(a) * 12, -4 + Math.sin(a) * 12); ctx.stroke(); } ctx.restore(); }
  function hearts(st, z, t) { if (st.bird.ph !== 'gulp' && st.state !== 'end') return; const [x, y] = beakAt(z); for (let i = 0; i < 4; i++) { const u = (t * 0.9 + i / 4) % 1; ctx.globalAlpha = 1 - u; heart(x - 30 + Math.sin(i * 2.4 + u * 5) * 30, y - 50 - u * 90, 9 + i * 2); } ctx.globalAlpha = 1; }
  function heart(x, y, s) { ctx.fillStyle = '#ff6f92'; ctx.beginPath(); ctx.moveTo(x, y + s); ctx.bezierCurveTo(x - s * 1.6, y - s * 0.4, x - s * 0.6, y - s * 1.4, x, y - s * 0.4); ctx.bezierCurveTo(x + s * 0.6, y - s * 1.4, x + s * 1.6, y - s * 0.4, x, y + s); ctx.fill(); }
  function ears(st, z, t) { // she listens: rings run in to her head, the ground lights up under whoever would be heard
    const b = st.bird, x = z.x + z.f * z.s * (96 + z.hx), y = z.y + z.s * (-314 + z.hy), on = b.ph === 'listen', c = on ? '255,196,84' : '255,255,255'; ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { const u = (t * 0.9 + i / 4) % 1, r = 96 + (1 - u) * 210, m = z.f > 0 ? 0.9 : Math.PI - 0.9; ctx.strokeStyle = `rgba(${c},${Math.sin(u * Math.PI) * (on ? 0.95 : 0.6)})`; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y, r, m - 0.42, m + 0.42); ctx.stroke(); }
    const k = on ? 1 : 0.7, py = y - 118; ctx.fillStyle = 'rgba(18,20,26,0.85)'; circle(x, py, 30 * k); ctx.fill(); ctx.strokeStyle = on ? '#ffb43a' : '#ffffff'; ctx.lineWidth = 5; if (on) { ctx.beginPath(); ctx.arc(x, py, 27, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - clamp(b.t / S.listen, 0, 1))); ctx.stroke(); } text(on ? '!' : '?', x, py + 2, on ? 40 : 30, on ? '#ffcf5a' : '#ffffff', 'center');
  }
  function wind(st, z, t) { ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; const a = Math.atan2(F(st.bird.mx) - 30 - z.y + 100, st.bird.mx - z.x); for (let i = 0; i < 9; i++) { const o = (K.hash(i) - 0.5) * 260, l = 60 + K.hash(i + 9) * 120, d = -120 - ((t * 900 + i * 77) % 240), x = z.x + Math.cos(a) * d - Math.sin(a) * o, y = z.y - 130 + Math.sin(a) * d + Math.cos(a) * o; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(a) * l, y - Math.sin(a) * l); ctx.stroke(); } }
  function flown(st, t) { for (const q of st.air) { let x1 = q.x1, y1 = q.y1; if (q.beak) [x1, y1] = beakAt(pose(st)); const u = clamp(q.t / q.T, 0, 1), x = q.x0 + (x1 - q.x0) * u, y = q.y0 + (y1 - q.y0) * u - Math.sin(u * Math.PI) * (q.beak ? 20 : 70); put(q.big ? BIRD.pic.cherry() : BIRD.pic.berry(), x, y, q.big ? 0.8 : 0.85, t * 9); } }
  function rings(st, V, t) { for (const q of st.c.rings) { if (q.x < V.x - 160 || q.x > V.x + V.w + 160 || (q.done && q.got)) continue; ctx.globalAlpha = q.done ? 0.35 : 1; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + t * 0.5, x = q.x + Math.cos(a) * 46, y = q.y + Math.sin(a) * 104, r = 15 + Math.sin(t * 3 + i) * 2; ctx.drawImage(softPuff('#ffffff'), x - r, y - r, r * 2, r * 2); ctx.strokeStyle = 'rgba(255,255,250,0.95)'; ctx.lineWidth = 1.3; for (let k = 0; k < 5; k++) { const e = k * 1.256 + a; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(e) * 12, y + Math.sin(e) * 12); ctx.stroke(); } } for (const s of [-1, 1]) put(seedPic(), q.x + s * 13, q.y + Math.sin(t * 3 + s) * 3, 1.25, s * 0.2); Lumen.lamp(q.x, q.y, 130, '#fff0c0', q.done ? 0 : 0.5); ctx.globalAlpha = 1; } }
  function boughs(st, V, t) { for (const q of st.c.boughs) { if (q.x < V.x - 460 || q.x > V.x + V.w + 300) continue; const w = Math.max(0, 1 - (t - (q.sw || -9)) * 1.6) * Math.sin((t - (q.sw || 0)) * 16) * 0.05 + Math.sin(t * 1.4 + q.i) * 0.006; put(BIRD.pic.bough(q.hi ? 1 : 0, q.i % 2), q.x, q.hi ? FLY + 168 : FLY + 232, 1, w); } }
  function nestDraw(st, z, t) {
    put(spr('limb', 1500, 300, 750, 60, c => { Brush.beam(c, -740, 80, 740, 20, 74, '#6a4a34', 5); Brush.beam(c, -300, 60, -560, 230, 40, '#5f4230', 8); Brush.beam(c, 340, 40, 600, 210, 44, '#5f4230', 9); GDN.moss(c, -700, 700, x => 14 - x * 0.04, 20, '#8fae48', 5); const R = Brush.rng(9); for (let i = 0; i < 90; i++) Brush.leaf(c, R(-740, 740), R(-10, 190), R(40, 80), R(0, 6.3), R.pick(['#6f8f3f', '#8fa848', '#557a38', '#a8a848']), 'rgba(40,50,20,0.45)'); }, 1), NX, NY + 160);
    put(spr('top', 1300, 330, 650, 60, c => { Brush.beam(c, -640, 10, 640, -30, 40, '#6a4a34', 15); const R = Brush.rng(29); for (let i = 0; i < 120; i++) Brush.leaf(c, R(-640, 640), R(-50, 60), R(40, 84), R(0.2, 3), R.pick(['#5f8f3c', '#7fa845', '#4f7a36', '#98b04a']), 'rgba(40,50,20,0.45)'); for (let i = 0; i < 15; i++) { const s = BIRD.pic.cherry(); c.drawImage(s, -600 + i * 84 + R(-20, 20), R(30, 90), 40, 64); } }, 1), NX, NY - 500, 1, Math.sin(t * 0.9) * 0.006);
    put(BIRD.nest(0), NX, NY - 26, 1.12); BIRD.robin(z); hearts(st, z, t);
    for (const c of st.chicks) { const open = isOpen(c) && st.state === 'nest' ? 0.72 + 0.28 * Math.sin(t * 11 + c.i * 2) : 0, burp = st.state === 'thanks' && st.t > 0.35 + c.i * 0.35 && st.t < 0.7 + c.i * 0.35 ? 0.6 : 0, bite = st.h.find(h => h.stuck > 0 && h.inC === c); BIRD.chick(c.x, NY + 10 - (c.chew > 0 && c.full < S.need ? Math.abs(Math.sin(t * 12)) * 5 : 0), 1.06, { open: bite ? 0.55 : burp || open, seed: c.i, look: Math.sin(t * 2 + c.i * 2), mood: c.full >= S.need || c.chew > 0 ? 'happy' : '' });
      for (let i = 0; i < S.need; i++) { const x = c.x - 33 + i * 22, y = NY - 214 + Math.abs(i - 1.5) * 3; ctx.globalAlpha = i < c.full ? 1 : 0.85; ctx.fillStyle = i < c.full ? '#f0405a' : 'rgba(22,14,20,0.6)'; circle(x, y, 8); ctx.fill(); ctx.strokeStyle = '#fff4e0'; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1; } }
    for (const c of st.ch) { if (c.vy > 200) { ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(c.x, c.y - 24); ctx.lineTo(c.x, c.y - 70); ctx.stroke(); } put(BIRD.pic.cherry(), c.x, c.y, 0.86); } for (const h of st.h) man(st, h, t); flown(st, t); put(BIRD.nest(1), NX, NY + 6, 1.12); Lumen.lamp(NX, NY - 160, 420, '#ffe0a8', 0.35);
  }

  /* ---------- HUD ---------- */
  function hud(st) {
    { const big = hudBig(), fs = big ? 20 : 14, s = fmtTime(G.time); ctx.font = K.FONT(fs); const w = ctx.measureText(s).width + 28, h = big ? 40 : 28; pill(W - HUD.right, 12, w, h, 'right'); text(s, W - HUD.right - 14, 12 + h / 2 + 0.5, fs, st.waiting ? '#aab' : C.paper, 'right', 'body'); }
    const ic = (sp, k) => (c, x, y) => { c.save(); c.translate(x, y); c.scale(k, k); blitSprite(sp, 0, 0); c.restore(); }; HUD.count(0, ic(seedPic(), 0.62), st.seeds, st.total);
    if (st.state === 'go' || st.state === 'run') { HUD.count(1, ic(BIRD.pic.berry(), 0.5), st.h[0].berry, S.pouch); HUD.count(2, (c, x, y) => { c.save(); c.translate(x, y + 8); c.scale(0.15, 0.19); blitSprite(BIRD.pic.leaf(0), 0, 0); c.restore(); }, st.gold ? '★' : st.h[1].leaf, st.gold ? 0 : S.tears); }
    if (st.waiting) K.drawMsg(st, { text: K.BREAK, col: '#ffffff', t: 1, life: 2 }, W - 150); else K.drawMsg(st, st.msg, W - 150);
    if (st.tug && !st.tug.snap && st.bird.ph === 'pull') { const u = st.tug.p / S.pulls, x = Cam.sx(TX - 60), y = Cam.sy(F(TX)) + 44; ctx.fillStyle = 'rgba(16,18,24,0.78)'; rr(x - 124, y - 13, 248, 26, 13); ctx.fill(); ctx.fillStyle = '#ff9a8a'; if (u > 0.03) { rr(x - 118, y - 7, Math.max(14, 236 * u), 14, 7); ctx.fill(); } text('PULL!', x, y + 1, 14, C.paper, 'center'); }
    if (G.introT > 0 || st.waiting) return; for (const id of [0, 1]) { const pl = plan(st, id), h = st.h[id]; if (!pl.say) continue; const [w, s, key] = pl.say; if ((st.did[key] || 0) >= { feed: 3, leaf: 3, hide: 3, still: 3, under: 9, jump: 99, duck: 99, pull: 99 }[key]) continue; const o = st.h[1 - id], side = Math.abs(o.x - h.x) < 120 ? (h.x < o.x || (h.x === o.x && !id) ? -46 : 46) : 0; HUD.prompt(id, w, s, { at: [h.x + side, h.y - (id && h.up ? 92 : h.has ? 96 : 48)] }); }
  }

  MODES.birddash = {
    S, plan, pose, start, test: { F, COVERS, VEG, TX, RUN, WALL, NX, HOME },
    medals: { bronze: 'Get past the robin, and make her your friend', goals: [
      { key: 'time', gold: S.goldT, silver: S.silverT },
      { key: 'snatched', gold: 2, silver: 6, text: n => (!n ? 'Never caught' : `Caught at most ${n} times`), gap: (v, n) => { const d = Math.max(1, Math.ceil(v - n)); return `caught ${d} fewer time${d === 1 ? '' : 's'}`; } },
      { key: 'seeds', gold: 0.75, silver: 0.5, more: true, pct: true, word: 'the seeds' },
    ] },
    medalValues() { const st = G.mst, s = st.stats; return s ? { snatched: s.snatched, seeds: st.seeds / (st.total || 1) } : {}; },
    setup(st, L) {
      st.stats = { snatched: 0, dodged: 0, bonks: 0, gulps: 0, thrown: 0, bumps: 0, ducks: 0, fed: 0, tasted: 0, rings: 0, worm: 0, helps: 0 }; st.inT = [G.time, G.time]; st.personT = G.time; for (const row of L.grid) row.fill('.'); start(st); const X = this.testX;
      if (X) { st.h.forEach(h => { h.x = X + (h.id ? -30 : 30); h.y = F(h.x); h.cp = X; }); if (X > 3000 && X < RUN) bto(st, 'circle'); if (X >= RUN && X < WALL) { to(st, 'run'); bto(st, 'hop', { x: X - 330, f: 1 }); st.bird.a = st.c.att.filter(x => x < X).length; } if (X >= SKY && X < NX - 60) { to(st, 'carry'); st.fly = { x: X, y: FLY, vx: S.fly }; } if (X >= NX - 60 && X < 22000) { to(st, 'nest'); st.h.forEach(h => { h.y = NY; }); } if (X >= 22000) { to(st, 'ride'); st.fly = { x: X, y: 520, vx: S.ride, vy: 0 }; } mirror(st); }
    },
    step(dt) { tick(G.mst, dt); },
    backdrop() { const st = G.mst; if (!st.h) return false; backdrop(st); return true; },
    draw() { const st = G.mst; if (!st.h) return; Lumen.look(st.part >= 3 ? { day: 0.92, haze: 0.06, mist: 0, deep: 0.2, shadow: 0.3 } : { day: 1, haze: 0.1, mist: 0, deep: 0.3 }); draw(st); K.hide(st); },
    drawTop() { const st = G.mst; K.unhide(st); if (!st.h) return; K.drawParts(st, 0); for (const q of st.pops) { const a = clamp((1.4 - q.t) / 0.3, 0, 1); ctx.globalAlpha = a; bigText(q.s, q.x, q.y - q.t * 30, q.size, q.col, 1 + 0.25 * Math.max(0, 1 - q.t / 0.15)); ctx.globalAlpha = 1; } },
    hud() { const st = G.mst; if (st.h) hud(st); },
    stats() {
      const st = G.mst, s = st.stats; if (!s) return []; const out = [{ label: 'Seeds', value: st.seeds + ' of ' + st.total }, { label: 'Caught', value: String(s.snatched) }, { label: 'Berries down her beak', value: String(s.gulps) }];
      out.push(s.tasted ? '★ Tasted by a chick ' + (s.tasted === 1 ? 'once' : s.tasted + ' times') + '. Not food!' : 'Pecks dodged: ' + s.dodged + ', ' + s.bonks + ' of them on the leaf. Fluff rings: ' + s.rings + ' of 12.'); const hl = K.helpLine(s.helps); if (hl) out.push(hl); return out;
    },
  };

  /* ---------- the level ---------- */
  SHRUNK.defs.birddash = {
    name: 'Bird Attack Dash', recordName: 'Bird Attack Dash 2', world: 30, kind: 'team', mode: 'birddash', ownStep: true, ownHUD: true, noFalls: true, big: true, act: { labels: ['berry', 'leaf'] },
    cam: { zoom: 1.2, min: 0.72, look: 70, pad: [170, 130], y: 0.8, leash: false },
    legend: {
      pip: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>S</kbd> duck <kbd>F</kbd> throw a berry',
      bo: '<kbd>←</kbd><kbd>→</kbd> run <kbd>↑</kbd> jump <kbd>↓</kbd> duck <kbd>/</kbd> hold up the leaf',
      pad: 'stick runs, down ducks, <span data-glyph="a"></span> jumps,',
    },
    tip: 'Hide from the robin! Pip feeds her a berry when she dives, Bo\'s leaf is a roof for two.',
    theme: { life: '', motes: 'pollen' }, scenes: ['gdnHedge', 'gdnVeg', 'gdnMorning', 'gdnTop', 'gdnSky', 'gdnSunset'], switches: {}, signs: [],
    map: (() => { const r = '.'.repeat(COLS), m = Array(ROWS).fill(r); m[31] = '......2.1.' + r.slice(10); return m; })(),
  };

  /* ---------- sounds ---------- */
  Object.assign(Sfx.extra, {
    birdJump(p) { this.tone(p ? 330 : 392, 0.1, 'triangle', 0.035, p ? 520 : 620); }, birdSeed(n) { this.tone(700 * Math.pow(1.06, n || 0), 0.07, 'triangle', 0.035, 940 * Math.pow(1.06, n || 0)); }, birdBerry() { [520, 660, 880].forEach((f, i) => this.tone(f, 0.08, 'triangle', 0.035, null, i * 0.06)); },
    birdThrow() { this.tone(320, 0.14, 'sine', 0.035, 860); this.noise(0.1, { f: 1800, to: 900, vol: 0.03 }); }, birdEmpty() { this.tone(280, 0.07, 'square', 0.02, 210); }, birdLeaf() { this.noise(0.16, { f: 2600, to: 1200, vol: 0.05 }); }, birdRip() { this.noise(0.3, { f: 3200, to: 700, vol: 0.09 }); this.tone(500, 0.2, 'sawtooth', 0.02, 160); },
    birdWing() { this.noise(0.24, { f: 380, to: 140, vol: 0.12 }); this.noise(0.2, { f: 700, to: 260, vol: 0.05 }); }, birdStep() { this.tone(78, 0.16, 'sine', 0.1, 46); this.noise(0.1, { f: 260, to: 120, vol: 0.07 }); }, birdLand() { this.tone(66, 0.4, 'sine', 0.14, 36); this.noise(0.36, { f: 420, to: 120, vol: 0.13 }); },
    birdCaw() { this.tone(1500, 0.12, 'sawtooth', 0.03, 2300); this.tone(2300, 0.26, 'sawtooth', 0.03, 1200, 0.12); this.tone(1150, 0.22, 'square', 0.012, 700, 0.12); }, birdDive() { this.tone(2400, 0.7, 'sawtooth', 0.022, 500); this.noise(0.8, { f: 500, to: 2400, vol: 0.1 }); }, birdAngry() { [1900, 2500, 1700, 2600, 1200].forEach((f, i) => this.tone(f, 0.12, 'sawtooth', 0.032, f * 0.8, i * 0.1)); this.noise(0.5, { f: 900, to: 2200, vol: 0.05 }); },
    birdThunk() { this.tone(120, 0.18, 'sine', 0.12, 56); this.tone(440, 0.07, 'square', 0.028, 230); this.noise(0.12, { f: 900, to: 260, vol: 0.09 }); }, birdBonk() { this.tone(520, 0.1, 'square', 0.035, 220); this.tone(180, 0.16, 'sine', 0.09, 90); }, birdSnatch(p) { this.tone(p ? 640 : 760, 0.26, 'triangle', 0.045, p ? 1240 : 1500); this.tone(1700, 0.16, 'sawtooth', 0.025, 2500); }, birdDrop(p) { this.tone(p ? 1000 : 1200, 0.5, 'triangle', 0.04, p ? 260 : 320); },
    birdGulp(k) { const r = 1 + (k || 0) * 0.16; this.tone(420 * r, 0.09, 'sine', 0.06, 180 * r); this.tone(220 * r, 0.14, 'sine', 0.07, 520 * r, 0.1); }, birdListen() { this.tone(900, 0.1, 'sine', 0.03, 1300); this.tone(1300, 0.16, 'sine', 0.03, 1000, 0.16); },
    birdWorm() { [620, 520, 640, 480].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.04, f * 1.15, i * 0.11)); }, birdPull(n) { this.tone(170 + (n || 0) * 26, 0.2, 'sawtooth', 0.035, 230 + (n || 0) * 40); this.noise(0.08, { f: 700, to: 400, vol: 0.05 }); }, birdYank() { this.tone(420, 0.22, 'sawtooth', 0.04, 190); }, birdSnap() { this.tone(240, 0.16, 'sawtooth', 0.06, 1500); this.noise(0.1, { f: 3000, to: 800, vol: 0.12 }); this.tone(1500, 0.3, 'sine', 0.04, 400, 0.12); },
    birdCrash() { this.noise(0.45, { f: 2400, to: 300, vol: 0.17 }); [900, 1300, 700, 1600].forEach((f, i) => this.tone(f, 0.07, 'square', 0.022, f * 0.6, i * 0.05)); this.tone(90, 0.24, 'sine', 0.1, 50); },
    birdPeep(k) { const r = 1 + (k || 0) * 0.14; this.tone(2300 * r, 0.09, 'sine', 0.028, 3000 * r); this.tone(2500 * r, 0.09, 'sine', 0.028, 3200 * r, 0.14); }, birdBurp(k) { this.tone(230 + k * 50, 0.3, 'sawtooth', 0.045, 110 + k * 24); }, birdHappy(k) { [1200, 1600, 2000, 2400].forEach((f, i) => this.tone(f * (1 + (k || 0) * 0.08), 0.12, 'sine', 0.032, f * 1.15, i * 0.08)); },
    birdChomp() { this.noise(0.08, { f: 1200, to: 300, vol: 0.12 }); this.tone(300, 0.14, 'square', 0.04, 120); }, birdPtoo() { this.noise(0.14, { f: 900, to: 2200, vol: 0.09 }); this.tone(260, 0.2, 'triangle', 0.05, 700); }, birdRing(n) { [0, 4, 7].forEach((q, i) => this.tone(523 * Math.pow(2, (q + (n || 0) % 12) / 12), 0.16, 'triangle', 0.035, null, i * 0.05)); },
    birdFanfare() { [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.17, 'triangle', 0.055, null, i * 0.11)); },
  });
})();
