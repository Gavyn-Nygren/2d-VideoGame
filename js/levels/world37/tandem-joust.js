/* Pip & Bo - Level 37-2 Tandem Joust Run (team, World 37 Medieval Tournament). Rebuilt Dec 2026. */
'use strict';

/* ===== 37-2 Tandem Joust Run (mode 'tandemjoust', team, one fast ride from sunrise to midnight) =====
   Sir Snoozalot overslept. His two squires take his horse, his pots and his lance and ride to the tournament for him. Side view,
   scrolls right, ownStep + ownHUD + noFalls. Fixed jobs: Pip RIDES (▶ gallop, ◀ rein in, ▲ jump, hold for a longer one, ▼ duck,
   action = the horse kicks out behind), Bo has the LANCE (▲ ▼ aim it, action = thrust). The art is in joust-art.js (TOURNEY.joust),
   the horse in ride-art.js.
   THE HORSE is at st.x (its middle), st.alt high (in the land's heights, see h(x)); pt(st, lx, ly) finds a spot on its body, also
   when it leans, kicks or slides. THE LANCE goes from Bo's hand S.len px forward at st.aim (+ the horse's lean); tip(st) is its
   point. Rings on their strings are speared by the point alone (they slide down the lance). A thrust (0.26 s, 60 px longer) strikes:
     quin   a quintain: strike its shield, or its sandbag swings round        straw  a straw knight on a cart: strike where the shield is not
     gate   a gate across the way: strike its mark or crash through           melon, lamp  hang over the road: three rings each
     ball   mud from the slingers: strike it or wear it
   ON THE ROAD low things to jump, over things to duck, holes (gap), a mill's sails to duck; ducklings cross (jump far, or wait).
   BEHIND YOU a ram, a bull, the Black Knight (st.ch): the horse kicks them when they come close.
   FIVE PLACES (rooms, one road): the practice field at sunrise; the muddy mile in the rain with a slide down a whole hill; windmill
   hill, where the lance catches in the sail of the great mill and takes them all round (state 'mill': both let go in the golden part)
   and they fly through the clouds (state 'fly') into the night; the Black Knight's wood (he chases, leaps over, fells trees); the
   night lists (st.du: two passes, his flail, one last charge where both press at once).
   FIVE HORSESHOES of luck: every knock costs one. None left: they fall off, and ride on from the last flag 1.3 s later. A flag gives
   two back, a small one between them one. Two falls between two flags: gold help (4 more shoes, a slower aim of his). IDLE 12 s: the ride waits.
   MEDAL: time, knocks, rings. plan(st) says what each should do now (prompts and brain read it). Sounds: Sfx.extra.tandemjoust*. */
(() => {
  const K = TOURNEY, TAU = Math.PI * 2, A = () => TOURNEY.art, Q = () => TOURNEY.ride, M = () => TOURNEY.realm, J = () => TOURNEY.joust, GY = 436;
  const S = { canter: 250, gallop: 345, slow: 160, jv: 430, g: 1250, hold: 0.24, holdG: 0.38, len: 238, lo: -0.36, hi: 0.52, aimV: 1.75, poke: 60, shoes: 5, outT: 1.3, idleWait: 12, goldT: 185, silverT: 240 };
  const HS = 1.3, PART = [0, 9760, 20350, 31000, 38700], WAY = [[8900, 9760, 2], [19500, 20350, 1], [38000, 38700, 0]], MILL = 29000, CLIFF = 29260, LANDX = 31260, SLIDE = [15260, 18270], ARENA = 39300;
  // the flags (n: a small one between two big ones, for one horseshoe instead of two)
  const CP = [{ x: 0, k: 0 }, { x: 4700, k: 0 }, { x: 7060, k: 0, n: 1 }, { x: 9900, k: 1 }, { x: 12340, k: 1, n: 1 }, { x: 14900, k: 1 }, { x: 17600, k: 1, n: 1 }, { x: 20600, k: 2 }, { x: 22130, k: 2, n: 1 }, { x: 24900, k: 2 }, { x: 28500, k: 2, n: 1 }, { x: 31300, k: 3 }, { x: 33500, k: 3, n: 1 }, { x: 35150, k: 3 }, { x: 38900, k: 4 }];
  const rnd = (a, b) => a + Math.random() * (b - a), L01 = u => clamp(u, 0, 1), ease = u => u * u * (3 - 2 * u);

  /* ---------- the lie of the land (heights over GY) ---------- */
  const KN = [[-1500, 0], [600, 0], [1400, 44], [2300, 6], [3400, 84], [4500, 30], [5600, 96], [6800, 34], [7900, 70], [8700, 44], [9900, 44], [10900, 96], [12100, 56], [13300, 190], [14300, 340], [15160, 420], [15500, 392], [18050, -92], [18200, -92], [18350, -48], [18770, -150], [19300, -150], [20400, -120], [21600, -50], [22700, 34], [23700, -24], [24800, 50], [26000, 116], [27200, 56], [28300, 236], [28900, 316], [29300, 320], [30900, 0], [31800, 10], [32800, 64], [33900, 12], [35100, 74], [36200, 20], [37300, 44], [38000, 24], [38700, 0], [39400, 0], [41000, 0]];
  const raw = x => { let i = 1; while (i < KN.length - 1 && x > KN[i][0]) i++; const [a, b] = [KN[i - 1], KN[i]]; return a[1] + (b[1] - a[1]) * L01((x - a[0]) / (b[0] - a[0])); };
  const HT = []; for (let x = -1400; x <= 41000; x += 10) { const w = x > 18160 && x < 18800 ? 20 : 90; let s = 0, n = 0; for (let q = -w; q <= w; q += w / 3) { s += raw(x + q); n++; } HT.push(s / n); }
  const h = x => { const q = clamp((x + 1400) / 10, 0, HT.length - 2), i = Math.floor(q); return HT[i] + (HT[i + 1] - HT[i]) * (q - i); };
  const slope = x => (h(x + 40) - h(x - 40)) / 80, gyAt = x => GY - h(x), kind = x => (x < 9760 ? 0 : x < 20350 ? 1 : x < 30000 ? 2 : x < 38350 ? 3 : 4);

  /* ---------- the course ---------- */
  const LOW = { hurdle: [22, 30], hay: [44, 28], stakes: [38, 28], stump: [26, 30], barrels: [36, 28], sheaf: [30, 28], grave: [32, 30], trunk: [54, 28], ducks: [62, 16], fire: [40, 34] }; // half width, height to clear
  const flyAt = t => { const u = t / 5.2; return [t < 2.6 ? MILL + 330 + t * 400 : LANDX - (5.2 - t) * 400, t < 2.6 ? 560 + 420 * Math.sin(t / 2.6 * 1.45) : h(LANDX) + 950 * (1 - Math.pow((t - 2.6) / 2.6, 2)) + 0 * u]; };
  function script() {
    const L = [], add = (kind, x, o) => { L.push(Object.assign({ kind, x }, o || {})); return x; };
    const low = (x, w) => add('low', x, { w }), over = (x, k) => add('over', x, { k }), gap = (x, w, k) => add('gap', x, { w, k }), ring = (x, y) => add('ring', x, { y }), quin = (x, y) => add('quin', x, { y }), straw = (x, sh) => add('straw', x, { sh }), hang = (kind, x, y) => add(kind, x, { y }), who = (x, k, hp) => add('who', x, { k, hp });
    const row = (x, n, y0, y1, bow = 0, d = 62) => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0; ring(x + i * d, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * bow); } }, wave = (x, n, y, a, w = 5, d = 62) => { for (let i = 0; i < n; i++) ring(x + i * d, y + Math.sin(i / w * Math.PI) * a); };
    // 0 the practice field: one new thing at a time, then together
    row(760, 6, 126, 126); low(1500, 'hurdle'); row(1420, 5, 120, 196); low(2060, 'hay'); row(2010, 6, 200, 90); quin(2760, 122); row(2960, 4, 130, 180, 20); low(3420, 'hurdle'); row(3500, 4, 176, 176, 34); over(4020, 0); quin(4340, 172); row(4500, 5, 90, 90, -20);
    wave(4960, 9, 130, 58); low(5160, 'hurdle'); low(5620, 'hurdle'); who(5700, 'ram', 1); straw(6140, 0); row(6300, 4, 90, 170); low(6620, 'hay'); quin(7010, 100); straw(7480, 1); row(7440, 5, 80, 190, 0); low(7840, 'ducks'); row(7980, 4, 180, 120, 30); over(8260, 1); add('gate', 8900, { barn: 1 });
    // the barn, then the muddy mile
    row(9130, 6, 110, 160, 30, 66); over(9480, 1); row(10060, 5, 100, 100, 50); low(10420, 'stakes'); add('sling', 11080, { n: 3 }); low(11300, 'barrels'); row(11420, 4, 90, 150); who(11500, 'bull', 2); add('mud', 11760, { w: 300 }); straw(12240, 1); low(12620, 'stakes'); wave(12720, 7, 130, 50); straw(13280, 0); gap(13640, 130, 0); row(13800, 4, 170, 120); add('sling', 14560, { n: 3 }); row(14700, 4, 120, 190);
    // down the whole hill on its seat
    wave(15420, 6, 120, 50, 4, 84); low(15960, 'stump'); add('gate', 16420, {}); wave(16520, 5, 140, -46, 4, 84); low(16960, 'stump'); add('gate', 17400, {}); row(17500, 5, 80, 170, 0, 84); low(17860, 'stump'); gap(18360, 400, 1); row(18480, 6, 210, 150, 60, 80); low(19140, 'barrels'); row(19200, 4, 110, 170); row(19700, 7, 170, 90, 0, 70);
    // windmill hill
    row(20560, 5, 90, 140, 30); straw(21000, 0); for (const [x, y] of [[21420, 170], [21570, 200], [21720, 160]]) hang('melon', x, y); low(21980, 'sheaf'); quin(22400, 150); add('mill', 22820, {}); row(23000, 5, 120, 60); low(23420, 'ducks'); row(23560, 5, 190, 90); straw(24080, 1); add('mill', 24520, {}); for (const [x, y] of [[24760, 120], [24910, 180]]) hang('melon', x, y); who(25060, 'ram', 1); low(25400, 'sheaf'); wave(25500, 8, 130, 56); low(25940, 'hay'); gap(26240, 140, 1); row(26380, 4, 180, 180, 24); quin(26900, 90); add('mill', 27200, {}); straw(27620, 0); wave(27760, 9, 140, 50); low(28240, 'sheaf'); row(28420, 5, 130, 200);
    for (let i = 0; i < 15; i++) { const t = 0.55 + i * 0.235 + (i > 5 ? 0.62 : 0), [x, y] = flyAt(t); add('ring', x + 236, { alt: y + 128 + Math.sin(i * 0.8) * 56, sky: 1 }); }
    // the Black Knight's wood
    row(31560, 5, 110, 170); low(31900, 'grave'); over(32280, 2); hang('lamp', 32640, 180); hang('lamp', 32800, 130); who(32500, 'bk', 2); low(33160, 'trunk'); wave(33280, 7, 130, 50); low(33820, 'grave'); over(34220, 2); row(34300, 4, 90, 90, 40); low(34740, 'trunk'); hang('lamp', 34960, 160); row(35380, 5, 120, 190); add('low', 35760, { w: 'trunk', fall: 1 }); hang('lamp', 36060, 200); add('low', 36320, { w: 'trunk', fall: 1 }); row(36420, 4, 180, 110, 20); add('low', 36960, { w: 'trunk', fall: 1 }); over(37260, 2); row(37360, 4, 100, 170); gap(37740, 210, 2); row(37840, 4, 200, 170, 40); row(38200, 6, 110, 150, 30, 66);
    return L.sort((a, b) => a.x - b.x);
  }
  const LIST = script(), LOOT = 10, RINGS = LIST.filter(i => i.kind === 'ring').length + LIST.filter(i => i.kind === 'melon' || i.kind === 'lamp').length * 3 + LOOT;
  const gaps = LIST.filter(i => i.kind === 'gap').map(i => [i.x, i.x + i.w, i.k]).concat([[CLIFF, 30600, 3]]), gapAt = x => gaps.find(q => x > q[0] + 16 && x < q[1] - 12);

  /* ---------- a part begins ---------- */
  function room(st, def, k) {
    const on = st.items && st.flow && k > 0; st.flow = false; st.k = k; st.rc = { bad: 0 }; st.gold = false; st.goldUsed = false; K.fx(st); st.lastW = ''; words(st);
    if (!on) { st.got = new Set(); st.beaten = new Set(); st.rings = st.rings || 0; st.cp = CP.findIndex(c => c.k === k); fresh(st, CP[st.cp].x); place(st); frame(st, 0, true); if (k === 0) { st.state = 'start'; st.x = 120; Lens.cut(1.36, 330, 330); } }
    if (on && k === 4) st.du = { n: 0, st: 'rest', t: 0, T: 1.6, spawned: true };
    st.irisIn = 0;
  }
  function fresh(st, from) { st.items = script(); st.items.forEach((it, i) => { it.id = i; it.x0 = it.x; if (it.kind === 'who' ? from > it.x + 2100 || st.beaten.has(it.k + it.x) : it.x < from + 430 || st.got.has(i)) it.done = it.gone = true; }); } // (whoever was chasing them and is not beaten yet is behind them again)
  function place(st) {
    const c = CP[st.cp], x = st.k === 4 && st.du ? Math.max(c.x, st.x) : c.x;
    Object.assign(st, { x, v: c.x ? S.canter : 0, alt: h(x), vy: 0, on: true, rot: 0, ph: 0, holdT: 0, buf: 0, duck: 0, kick: 0, kickCd: 0, aim: 0.02, av: 0, thr: 0, thrCd: 0, wob: 0, inv: 0, shoes: S.shoes + (st.gold ? 4 : 0), state: 'go', sT: 0, ch: null, bk: null, balls: [], bits: st.bits || [], slowT: 0, mill: null, fly: null, sun: 0, strung: 0, mud: c.x > 15000 && c.x < 20000 ? 0.6 : 0, white: 0, bridge: 0 });
    G.slow = 1; st.prevIn = [{}, {}]; if (st.k === 4) { const n = st.du ? st.du.n : 0, miss = st.du ? st.du.miss || 0 : 0; st.du = { n, miss, st: 'rest', t: 0, T: 1.6, spawned: true }; } else st.du = null; if (st.k === 3 && (c.x > 35000 || st.beaten.has('bk32500'))) lead(st);
  }
  const words = st => { const w = [st.state === 'mill' ? 'let go' : st.du && st.du.st === 'last' ? 'charge' : 'kick', st.state === 'mill' ? 'let go' : 'thrust']; if (w.join() === st.lastW) return; st.lastW = w.join(); K.actLabels(w, w[0]); setActWords(w); };
  const word = (st, x, y, s, col = '#ffe9a0', size = 21) => A().fx(st, x, y, (X, Y) => FX.word(s, X, Y, col, size)), fx = (st, x, y, fn) => A().fx(st, x, y, fn), play = (n, ...a) => Sfx.play('tandemjoust' + n, ...a);

  /* ---------- the tick ---------- */
  function tick(st, dt) {
    if (!st.items) return;
    K.track(st); st.waiting = st.state === 'go' && K.idle(st, dt, S.idleWait); st.clock += dt; if (!st.waiting) st.sT += dt; st.irisIn = Math.max(0, st.irisIn - dt * 1.9);
    const P = G.players, edge = (id, k) => { const i = P[id].input, on = k === 'jump' ? (i.jump || i.up || P[id].pendingJump) : i[k], was = st.prevIn[id][k]; st.prevIn[id][k] = !!on; return on && !was; };
    st.edges = [0, 1].map(id => ({ jump: edge(id, 'jump'), act: P[id].pendingAct || edge(id, 'act') }));
    if (G.introT <= 0 && !st.waiting) {
      if (st.state === 'start') startStep(st, dt); else if (st.state === 'go') { st.T += dt; ride(st, dt); lance(st, dt); if (st.state === 'go') { course(st, dt); behindYou(st, dt); ahead(st, dt); if (st.k === 4) duel(st, dt); } }
      else if (st.state === 'mill') { lance(st, dt); millStep(st, dt); } else if (st.state === 'fly') { flyStep(st, dt); lance(st, dt); course(st, dt); } else if (st.state === 'fall') fallStep(st, dt); else if (st.state === 'end') endStep(st, dt);
    }
    for (const p of P) { p.pendingJump = false; p.pendingAct = false; }
    words(st); K.tickFx(st, dt); bits(st, dt); frame(st, dt); mirror(st);
    if (st.state === 'go' && st.k < 4 && st.x >= PART[st.k + 1]) { st.flow = true; nextRoom(); }
  }
  function startStep(st, dt) { // a trumpet; the knight sleeps on; the horse does not
    const t = st.sT, on = (n, at, fn) => { if (t >= at && !st[n]) { st[n] = true; fn(); } }; void dt;
    on('s0', 0.1, () => play('Snore')); on('s1', 0.7, () => play('Trumpet')); on('s2', 1.35, () => { Sfx.play('tourneyWhinny'); Lens.kick(5, 0); }); on('s3', 2.15, () => { st.state = 'go'; st.sT = 0; st.v = 150; play('Bolt'); Lens.kick(-12, 0); rumble(0, 0.6, 220); rumble(1, 0.6, 220); fx(st, st.x - 40, gyAt(st.x), (X, Y) => FX.dust(X, Y, -1, 22)); });
  }

  /* ---------- Pip: the horse ---------- */
  const sliding = st => st.k === 1 && st.x > SLIDE[0] && st.x < SLIDE[1], puddle = st => st.items.some(i => i.kind === 'mud' && st.x > i.x && st.x < i.x + i.w);
  function ride(st, dt) {
    const i = G.players[0].input, e = st.edges[0], sl = sliding(st), wet = st.on && puddle(st); st.gal = i.right && !i.left; let to = i.left ? S.slow : i.right ? S.gallop : S.canter; const ramp = st.k === 1 && st.x > SLIDE[1] - 120 && st.x < 18800; if (sl || ramp) to = 470; if (wet) to = Math.min(to, 180); if (st.k === 4 && st.du && ['come', 'last'].includes(st.du.st)) to = S.gallop; if (st.stag > 0) { st.stag -= dt; to = Math.min(to, 190); }
    st.v += clamp(to - st.v, -(wet ? 700 : ramp ? 60 : 420) * dt, (sl ? 260 : 330) * dt); st.x += st.v * dt; st.ph += dt * (6 + st.v * 0.027);
    if (e.jump) st.buf = 0.13; st.buf -= dt; st.duck += ((i.down && st.on ? 1 : 0) - st.duck) * Math.min(1, dt * 16); st.kickCd -= dt; if (st.kick > 0) st.kick -= dt;
    if (e.act && st.kickCd <= 0 && !sl) { st.kick = 0.42; st.kickCd = 0.6; st.kicked = false; play('Kick'); }
    if (st.on) { st.alt = h(st.x); if (gapAt(st.x)) { st.on = false; st.vy = ramp ? 500 : 0; if (st.vy) { play('Flight'); word(st, st.x, gyAt(st.x) - 220, 'WHEEE!', '#ffe9a0', 32); st.slowT = G.manual ? 0 : 0.9; } } }
    if ((st.on || st.sun > 0) && st.buf > 0) { st.buf = 0; st.on = false; st.vy = ramp ? 560 : S.jv + Math.max(0, slope(st.x) * st.v * 0.5); st.holdT = S.hold; st.soar = ramp ? 1 : soar(st); st.stats.jumps++; play('Hup'); fx(st, st.x - 40, GY - st.alt, (X, Y) => FX.dust(X, Y, -1, 6)); }
    if (!st.on) { const held = i.jump || i.up; if (!held) st.holdT = 0; st.holdT -= dt; st.vy -= S.g * (st.holdT > 0 && st.vy > 0 ? Math.min(S.holdG, st.soar || 1) : st.soar || 1) * dt; st.alt += st.vy * dt; const q = gapAt(st.x), y = h(st.x); if (!q && st.alt <= y && st.vy < Math.max(60, slope(st.x) * st.v + 40)) land(st, y); else if (q && st.alt < Math.min(h(q[0]), h(q[1])) - 74) plunge(st, q); }
    const lean = st.on ? -Math.atan(slope(st.x)) : clamp(-st.vy / 1100, -0.36, 0.34); st.rot += (lean - st.rot) * Math.min(1, dt * 11); if (st.on) { st.hoof = (st.hoof || 0) + dt * st.v / 116; if (st.hoof > 1) { st.hoof -= 1; if (sl) { if (Math.random() < 0.7) play('Slide'); } else play('Hoof', st.v > 300 ? 1.1 : 0.95); } if (Math.random() < dt * (sl ? 60 : st.v / 26)) fx(st, st.x + rnd(-60, sl ? -10 : 40), gyAt(st.x) + 4, (X, Y) => (sl || st.k === 1 ? FX.dust(X, Y, -1, sl ? 3 : 2, 'rgba(96,70,46,0.75)') : FX.dust(X, Y, -1, 1, st.k === 3 ? 'rgba(150,180,200,0.35)' : 'rgba(225,200,160,0.5)'))); }
    if (sl) { st.mud = Math.min(1, st.mud + dt * 0.4); if (!st.slid) { st.slid = true; play('Whinny2'); word(st, st.x + 60, GY - st.alt - 210, 'SLIDE!', '#ffe9a0', 34); } if (Math.random() < 0.3) bit(st, 'mud', st.x - 70, gyAt(st.x - 70), rnd(100, 380), rnd(-380, -140), rnd(4, 9)); } else st.slid = false;
    if (st.inv > 0) st.inv -= dt;
  }
  /* Whoever jumps a little early leaps a little farther: how much of her weight Clover keeps in the air so that she just clears
     what comes next. 1 is a plain jump; below LIGHT it is too early even for her. */
  const LIGHT = 0.62;
  function soarFor(st, it) {
    const v = Math.max(120, st.v), gap = it.kind === 'gap', far = gap ? it.w + 14 : LOW[it.w][0] + 26, T = (it.x + far - st.x) / v, lift = h(it.x + far) - h(st.x) + (gap ? -20 : LOW[it.w][1] * 0.72 + 4), vy = S.jv + Math.max(0, slope(st.x) * v * 0.5);
    return T <= 0.05 ? 1 : 2 * (vy * T - lift) / (T * T) / S.g;
  }
  const nextOf = st => st.items.find(it => !it.done && !it.gone && (it.kind === 'gap' || it.kind === 'low') && it.x > st.x - 4 && it.x - st.x < 420);
  function soar(st) { const n = nextOf(st), k = n ? soarFor(st, n) : 1; return k < LIGHT || k > 1 ? 1 : k; }
  function land(st, y) { st.on = true; st.alt = y; st.vy = 0; st.squash = 0.22; play('Land'); Lens.kick(0, 3); fx(st, st.x, gyAt(st.x), (X, Y) => FX.dust(X, Y, 0, 9, st.k === 1 ? 'rgba(96,70,46,0.8)' : 'rgba(225,205,180,0.6)')); }
  function plunge(st, q) { // in, splash, and out again on the far side
    st.vy = 600; st.x = Math.max(st.x, (q[0] + q[1]) / 2); st.v = Math.max(st.v, (q[1] - st.x) / 0.62 + 60); play('Splash'); fx(st, st.x, gyAt(q[0]) + 60, (X, Y) => { FX.splash(X, Y, 1.3); FX.hit(X, Y, { k: 0.8, dir: -1.57 }); }); if (q[2] === 0) st.mud = 1; hurt(st, 'hole');
  }

  /* ---------- where things are on the horse ---------- */
  const pose = st => (st.state === 'mill' ? 'jump' : st.state === 'fly' ? 'jump' : st.kick > 0.06 && st.kick < 0.36 ? 'kick' : sliding(st) && st.on ? 'skid' : st.on ? (st.v > 40 ? 'gallop' : 'stand') : 'jump');
  function pt(st, lx, ly) {
    const p = pose(st), turn = (x, y, a, cx, cy, dx, dy) => { const X = x + dx, Y = y + dy; return [X * Math.cos(a) - Y * Math.sin(a) + cx, X * Math.sin(a) + Y * Math.cos(a) + cy]; }; let x = lx, y = ly; if (p === 'gallop') { const a = Math.sin(st.ph) * 0.07, by = -58 + Math.sin(st.ph + 0.6) * 2; [x, y] = turn(x, y, a, 0, by, 0, 58); } if (p === 'kick') [x, y] = turn(x, y, 0.42, 26, -4, -26, 4); if (p === 'skid') [x, y] = turn(x, y, -0.44, -30, -12, 30, 32);
    const r = st.rot, c = Math.cos(r), s = Math.sin(r); return [st.x + HS * (c * x - s * (y + 50)), GY - st.alt + 5 + HS * (-50 + s * x + c * (y + 50))];
  }
  const ext = st => { const t = st.thr; return t <= 0 ? 0 : S.poke * (t < 0.08 ? t / 0.08 : t < 0.24 ? 1 : 1 - L01((t - 0.24) / 0.16)); }, hand = st => pt(st, -4, -98), angle = st => st.aim - st.rot * 0.75 + (st.wob > 0 ? Math.sin(st.clock * 26) * 0.12 * st.wob : 0);
  const tip = (st, e = ext(st)) => { const [x, y] = hand(st), a = angle(st); return [x + Math.cos(a) * (S.len + e), y - Math.sin(a) * (S.len + e)]; };
  function heroAt(st, id) { return id === 0 ? pt(st, 17 - st.duck * 3, -80 + st.duck * 5) : pt(st, -19, -81 + st.duck * 5); }
  function mirror(st) { for (const id of [0, 1]) { const [x, y] = heroAt(st, id); K.place(id, Lens.sx(x - st.camX), Lens.sy(y - st.camY)); } st.run = [0, 1].map(id => { const [x, y] = heroAt(st, id); return { x, y }; }); }

  /* ---------- Bo: the lance ---------- */
  function lance(st, dt) {
    const i = G.players[1].input, e = st.edges[1], want = (i.up || i.jump ? 1 : 0) - (i.down ? 1 : 0); st.av += (want * S.aimV - st.av) * Math.min(1, dt * (want ? 13 : 20)); st.aim += st.av * dt; if (st.aim < S.lo || st.aim > S.hi) { st.aim = clamp(st.aim, S.lo, S.hi); st.av = 0; } st.wob = Math.max(0, st.wob - dt * 1.4);
    st.thrCd -= dt; if (st.thr > 0) { st.thr += dt; if (st.thr > 0.4) st.thr = 0; } if (e.act && st.thrCd <= 0 && st.state !== 'mill') { st.thr = 0.001; st.thrCd = 0.48; play('Thrust'); }
  }
  const striking = st => st.thr > 0 && st.thr < 0.3;
  // does the lance's point strike the spot (x, y) now?
  function strikes(st, x, y, r) { if (!striking(st)) return false; const [tx, ty] = tip(st); return x > tx - 74 && x < tx + 16 && Math.abs(y - ty) < r; }
  function take(st, it, n = 1) { it.done = it.gone = true; st.got.add(it.id); st.rings += n; st.strung = Math.min(11, st.strung + n); st.run2 = (st.runT > 0 ? st.run2 : 0) + 1; st.runT = 0.9; play('Ring', 1 + Math.min(12, st.run2) * 0.06); }
  function clean(st, x, y, s) { st.stats.hits++; hitStop(0.05); Lens.kick(9, -2); rumble(1, 0.5, 120); fx(st, x, y, (X, Y) => { FX.hit(X, Y, { k: 1.1, dir: 0 }); FX.sparks(X, Y, 14, '#ffe28a'); }); if (s) word(st, x, y - 60, s, '#ffe9a0', 25); }

  /* ---------- the course goes by ---------- */
  function course(st, dt) {
    const [tx, ty] = tip(st), top = GY - st.alt; st.runT = (st.runT || 0) - dt;
    for (const it of st.items) {
      if (it.off) it.off += dt; if (it.gone) continue; const d = it.x - st.x; if (d > 1500) break; if (d < -900) continue; const g = gyAt(it.x);
      if (it.kind === 'ring') { const y = it.alt !== undefined ? GY - it.alt : g - it.y; if (Math.abs(it.x - (tx - 6)) < 26 + (striking(st) ? 20 : 0) && Math.abs(y - ty) < 27) { take(st, it); fx(st, it.x, y, (X, Y) => FX.glint(X, Y, '#ffe28a', 14)); } }
      else if (it.kind === 'low') {
        if (it.w === 'ducks') { if (d < 820) it.t = (it.t || 0) + dt; if (it.t > 4.6) { it.done = it.gone = true; continue; } } if (it.fall) { if (d < 560 && !it.fallT) { it.fallT = 0.001; play('Chop'); } if (it.fallT) { const w = it.fallT; it.fallT += dt; if (w < 0.6 && it.fallT >= 0.6) { play('Boom'); Lens.kick(0, 8); fx(st, it.x, g, (X, Y) => { FX.dust(X, Y, 0, 16, 'rgba(150,180,200,0.5)'); FX.leaves(X, Y - 30, 16, ['#27665a', '#1f5650', '#4a7898']); }); } } }
        const [hw, hh] = LOW[it.w]; if (!it.done && Math.abs(it.x - st.x - 6) < hw + 18) { const y = st.alt - h(it.x); if (y < hh * 0.72) { it.done = true; crash(st, it); } else it.over = true; } else if (it.over && d < -hw - 30 && !it.done) { it.done = true; st.stats.cleared++; }
      } else if (it.kind === 'over') { if (!it.done && d < 44 && d > -40) { if (st.duck < 0.45) { it.done = true; it.off = 0.001; play('Bonk'); st.stars = 1.2; hurt(st, 'over'); } } else if (d <= -40 && !it.done) { it.done = true; st.stats.ducked++; } }
      else if (it.kind === 'mill') { it.a = (it.a || 0) + dt * 1.25; if (it.done || Math.abs(d) > 200) continue; const H = 268, px = st.x - it.x, py = H - 128 - (st.alt - h(it.x)); for (let q = 0; q < 4 && st.duck < 0.45; q++) { const a = it.a + q * TAU / 4, sx = Math.sin(a), sy = Math.cos(a), l = px * sx + py * sy, w = Math.abs(px * sy - py * sx); if (l > 20 && l < 186 && w < 24) { it.done = true; play('Bonk'); st.stars = 1.2; hurt(st, 'mill'); break; } } if (d < -190) it.done = true; }
      else if (it.kind === 'quin') { const y = g - it.y; if (it.done) continue; if (strikes(st, it.x - 24, y, 56)) { it.done = true; it.spin = 1; it.off = 0.001; play('Clang'); clean(st, it.x - 24, y, st.v > 310 ? 'PERFECT!' : 'Clang!'); } else if (d < 92) { it.done = true; it.spin = -1; it.off = 0.001; play('Bonk'); st.stars = 1.2; hurt(st, 'bag'); } }
      else if (it.kind === 'straw') { if (d < 900 && !it.done) it.x -= 85 * dt; if (it.done) continue; const lo = g - 96, hi = g - 176, open = it.sh ? lo : hi, shut = it.sh ? hi : lo; if (strikes(st, it.x - 16, open, 52)) { it.done = true; it.off = 0.001; it.hit = 1; play('Crack'); clean(st, it.x, open, it.sh ? 'Right in the straw!' : 'Off with the pot!'); burst(st, it.x, open); } else if (!it.clang && strikes(st, it.x - 22, shut, 34)) { it.clang = true; st.wob = 1; play('Clang'); fx(st, it.x - 24, shut, (X, Y) => { FX.sparks(X, Y, 12, '#cfd8e8'); FX.word('Shield!', X, Y - 40, '#d9e6ff', 20); }); } else if (d < 86) { it.done = true; it.off = 0.001; burst(st, it.x, lo); play('Crash'); hurt(st, 'straw'); } }
      else if (it.kind === 'gate') { if (it.done) continue; const y = g - 118; if (strikes(st, it.x - 8, y, 66)) { it.done = true; it.off = 0.001; play('Crash'); clean(st, it.x, y, 'Knock knock!'); planks(st, it.x, g, 1); } else if (d < 84) { it.done = true; it.off = 0.001; play('Crash'); planks(st, it.x, g, 0.5); hurt(st, 'gate'); } }
      else if (it.kind === 'melon' || it.kind === 'lamp') { const y = g - it.y; if (strikes(st, it.x, y, 34)) { take(st, it, 3); it.off = 0.001; play(it.kind === 'melon' ? 'Splat' : 'Lamp'); Lens.kick(5, 0); fx(st, it.x, y, (X, Y) => { if (it.kind === 'melon') { FX.splash(X, Y, 0.6, '#ff6a6a'); FX.shards(X, Y, 14, ['#ff5a5a', '#4a9a3c', '#ffe0e0'], 340); } else { FX.sparks(X, Y, 26, '#ffd76a'); FX.ring(X, Y, 46, '#ffd76a'); } }); } }
      else if (it.kind === 'sling') sling(st, it, dt); else if (it.kind === 'who' && !it.done && st.x >= it.x) { it.done = it.gone = true; if (st.x < it.x + 2200) { st.ch = { k: it.k, hp: it.hp, rel: -640, st: 'run', t: 0, id: it.k + it.x }; play(it.k === 'bk' ? 'Horn' : it.k === 'ram' ? 'Baa' : 'Moo'); } }
    }
    for (const b of st.balls) { if (b.dead) continue; b.t += dt; const u = b.t / b.T; b.rel = b.r0 + (30 - b.r0) * u; b.y = b.h + Math.pow(1 - u, 2) * 150 + Math.sin(u * Math.PI) * 60; const X = st.x + b.rel, Y = gyAt(X) - b.y; if (strikes(st, X, Y, 56) || Math.abs(X - tx) < 26 && Math.abs(Y - ty) < 24) { b.dead = true; play('Splat'); st.stats.balls++; clean(st, X, Y, ''); fx(st, X, Y, (q, r) => FX.splash(q, r, 0.7, '#7a5a3a')); for (let i = 0; i < 7; i++) bit(st, 'mud', X, Y, rnd(-60, 420), rnd(-300, 60), rnd(4, 9)); } else if (u >= 1) { b.dead = true; play('Splat'); st.mud = Math.min(1, st.mud + 0.5); fx(st, X, top - 130, (q, r) => FX.splash(q, r, 0.9, '#7a5a3a')); hurt(st, 'mud'); } } st.balls = st.balls.filter(b => !b.dead);
    const c = CP[st.cp + 1]; if (c && st.state === 'go' && (c.k === st.k && st.x >= c.x)) checkpoint(st);
    if (st.k === 2 && st.x < CLIFF && st.x >= MILL - 214 && st.state === 'go') hook(st);
    if (st.x > 20330 && !st.washed && st.k >= 1) { st.washed = true; st.mud = 0; play('Splash'); Lens.kick(0, 6); fx(st, 20350, gyAt(20350) - 60, (X, Y) => { FX.splash(X, Y, 1.6); FX.splash(X + 40, Y - 60, 1.2); }); word(st, st.x + 60, GY - st.alt - 220, 'All clean!', '#d9f4ff', 24); }
  }
  function sling(st, it, dt) { const d = it.x - st.x; if (d > 900 || d < 330 || it.n <= 0) { it.arm = Math.max(0, (it.arm || 0) - dt * 2); return; } it.t = (it.t === undefined ? 0.5 : it.t) - dt; it.arm = Math.max(0, (it.arm || 0) - dt * 2.4); if (it.t <= 0) { it.t = 1.25; it.n--; it.arm = 1; const T = 1.5; st.balls.push({ t: 0, T, r0: d + 20, h: [110, 180, 80, 150][(it.n + (it.x > 13000 ? 1 : 0)) % 4] }); play('Sling'); } }
  function crash(st, it) {
    const g = gyAt(it.x), col = { hurdle: ['#c2323c', '#fff4dc'], hay: ['#ffe08a', '#e2ae44', '#a8742c'], stakes: ['#8a6844', '#cdb088'], stump: ['#7a5636', '#c89a6a'], barrels: ['#a06a3c', '#d8a05a'], sheaf: ['#ffd968', '#e2b03c'], grave: ['#8aa2b8', '#4a5c74'], trunk: ['#5f7a8c', '#8a7a64'], ducks: ['#ffffff', '#ffd84a'], fire: ['#ffb04a', '#5a4a44'] }[it.w]; it.off = 0.001; if (it.w !== 'stump') it.gone = true; st.stag = 0.5; play(it.w === 'ducks' ? 'Quack' : 'Crash'); hitStop(0.05); Lens.kick(11, 3);
    fx(st, it.x, g - 24, (X, Y) => { FX.hit(X, Y, { k: 1, dir: -0.4 }); FX.shards(X, Y, 18, col, 420); if (it.w === 'hay' || it.w === 'sheaf' || it.w === 'ducks') FX.leaves(X, Y, 22, col); }); if (it.w !== 'ducks') for (let i = 0; i < 5; i++) bit(st, it.w === 'grave' ? 'stone' : 'beam', it.x + rnd(-26, 26), g - rnd(10, 40), rnd(160, 460), rnd(-420, -140), rnd(8, 13)); hurt(st, 'crash');
  }
  const burst = (st, x, y) => { fx(st, x, y, (X, Y) => FX.leaves(X, Y, 30, ['#ffe490', '#eabf56', '#a8742a'])); }, planks = (st, x, g, k) => { for (let i = 0; i < 12; i++) bit(st, 'beam', x + rnd(-20, 20), g - rnd(10, 190), rnd(180, 620) * k, rnd(-460, -60), rnd(9, 15)); fx(st, x, g - 110, (X, Y) => { FX.shards(X, Y, 20, ['#a8703e', '#7a4c2c', '#e2bc80'], 460); FX.dust(X, Y + 90, 0, 14); }); };

  /* ---------- who comes from behind ---------- */
  function behindYou(st, dt) {
    const q = st.ch; if (!q) return; q.t += dt; if (q.st === 'out') { if (q.t > 2.6) st.ch = null; return; }
    const kickHit = st.kick > 0.12 && st.kick < 0.38 && !st.kicked; if (q.st === 'run') { q.rel += (q.back > 0 ? -(q.back) : 118 + (st.gal ? -26 : 40)) * dt; if (q.back > 0) q.back = Math.max(0, q.back - 900 * dt); if (q.rel > -168) { q.rel = -168; q.st = 'aim'; q.t = 0; play(q.k === 'bk' ? 'Growl' : 'Snort'); } } else if (q.st === 'aim') { q.rel = -168 + Math.sin(q.t * 20) * 3; if (q.t > (st.gold ? 1.5 : 1.05)) { q.st = 'run'; q.t = 0; q.back = 620; play('Bonk'); fx(st, st.x - 100, GY - st.alt - 70, (X, Y) => FX.hit(X, Y, { k: 1.2, dir: 0 })); st.v = Math.min(430, st.v + 90); hurt(st, 'behind'); } }
    if (kickHit && q.rel > -262 && q.st !== 'out') { st.kicked = true; q.hp--; st.stats.kicks++; const X0 = st.x + q.rel + 60, Y0 = GY - st.alt - 70; play('Thwack'); hitStop(0.07); Lens.kick(-12, -4); rumble(0, 0.7, 160); fx(st, X0, Y0, (X, Y) => { FX.hit(X, Y, { k: 1.4, dir: Math.PI }); FX.word(q.hp > 0 ? 'KICK!' : 'KER-POW!', X, Y - 70, '#ffe9a0', q.hp > 0 ? 26 : 34); }); if (q.hp <= 0) st.beaten.add(q.id); if (q.hp > 0) { q.st = 'run'; q.back = 620; } else if (q.k === 'bk') { q.back = 0; st.ch = null; st.bk = { rel: q.rel - 120, st: 'leap', t: 0, wait: 1.1 }; } else { q.st = 'out'; q.t = 0; q.x = st.x + q.rel; play(q.k === 'ram' ? 'Baa' : 'Moo'); } }
    if (q && q.k === 'bk' && st.x > 34960 && st.ch) { st.ch = null; st.bk = { rel: Math.max(-420, q.rel), st: 'leap', t: 0, wait: 0.2 }; } if (q && q.k === 'bull' && st.ch && st.x > SLIDE[0] - 30) q.slide = true; if (q && q.k !== 'bk' && st.x > (q.k === 'bull' ? 15900 : q.k === 'ram' && st.k === 0 ? 8500 : 27000) && q.st !== 'out') { q.st = 'out'; q.t = 0; q.x = st.x + q.rel; }
  }
  const lead = st => { st.bk = { rel: 420, st: 'lead', t: 0, hurt: 0, hits: 0 }; };
  function ahead(st, dt) { // the Black Knight has leapt over them and fells trees
    const b = st.bk; if (!b || st.k > 3) return; b.t += dt; if (b.hurt > 0) b.hurt -= dt;
    if (b.st === 'leap') { if (b.wait > 0) { b.wait -= dt; b.t = 0; b.rel = K.lerp(b.rel, -330, dt * 3); return; } if (!b.said) { b.said = true; b.r0 = b.rel; Sfx.play('tourneyWhinny'); play('Flight'); } const u = b.t / 1.05; b.rel = K.lerp(b.r0, 430, u); b.y = Math.sin(L01(u) * Math.PI) * 268; if (u >= 1) { lead(st); play('Boom'); Lens.kick(0, 10); fx(st, st.x + 430, gyAt(st.x + 430), (X, Y) => FX.dust(X, Y, 0, 18, 'rgba(150,180,200,0.5)')); } return; }
    const near = st.x > 35960 && st.x < 36260 || st.x > 36560 && st.x < 36900, to = st.x > 37300 ? 1300 : near ? 262 : 420 + Math.sin(b.t * 1.4) * 40; b.rel += clamp(to - b.rel, -300 * dt, 420 * dt); b.y = 0; if (!st.on || st.items.some(i => i.fall && !i.gone && Math.abs(i.x - st.x - b.rel) < 90)) b.y = 0;
    if (b.rel < 330 && b.hurt <= 0 && b.hits < 2 && strikes(st, st.x + b.rel - 34, gyAt(st.x + b.rel) - 138, 62)) { b.hits++; b.hurt = 0.9; if (!st.got.has('bk' + b.hits)) { st.got.add('bk' + b.hits); st.rings += LOOT / 2; } st.strung = 11; play('Clang'); play('Growl'); clean(st, st.x + b.rel - 30, gyAt(st.x + b.rel) - 138, 'In the back plate!'); for (let i = 0; i < 5; i++) bit(st, 'ring', st.x + b.rel - 20, gyAt(st.x) - 150, rnd(-120, 260), rnd(-460, -200), 1); } if (b.rel > 1200) st.bk = null;
  }

  /* ---------- the great mill, and the flight through the clouds ---------- */
  const HUB = [MILL + 10, h(MILL) + 455], SR = 330, ARC = [1.0, 2.05];
  const sailAt = a => [HUB[0] + Math.sin(a) * SR, HUB[1] - Math.cos(a) * SR];
  function hook(st) { st.state = 'mill'; st.sT = 0; st.mill = { a: -0.1, w: 0.35, hop: [false, false], from: [st.x, st.alt] }; st.thr = 0; st.kick = 0; st.duck = 0; play('Hook'); Sfx.play('tourneyWhinny'); Lens.kick(14, 0); word(st, st.x + 150, GY - st.alt - 230, 'STUCK!', '#ffe9a0', 32); st.stats.mill = 0; }
  function millStep(st, dt) {
    const m = st.mill; m.w = Math.min(1.3, m.w + dt * 0.45); const inArc = m.a > TAU && L(m.a) > ARC[0] && L(m.a) < ARC[1]; m.a += m.w * dt; G.slow = inArc && !G.manual ? 0.62 : 1; const [px, py] = sailAt(m.a), b = ease(L01((Math.cos(m.a) - 0.5) / 0.5)), sw = Math.sin(m.a), X = px + K.lerp(-74 + 134 * sw, -232, b), Y = py + K.lerp(-300 + 40 * Math.max(0, sw), -128, b), k = ease(L01(st.sT / 0.35)); st.x = K.lerp(m.from[0], X, k); st.alt = Math.max(h(Math.min(st.x, CLIFF - 40)), K.lerp(m.from[1], Y, k)); st.on = st.alt <= h(Math.min(st.x, CLIFF - 40)) + 3; st.ph += dt * 15; st.v = 300; st.rot += ((st.on ? 0 : -0.3 + Math.sin(st.sT * 3.4) * 0.2 - sw * 0.15) - st.rot) * Math.min(1, dt * 7); st.stats.mill = m.a / TAU;
    if (Math.floor(m.a / 1.5708) !== m.q) { m.q = Math.floor(m.a / 1.5708); play('Creak'); } const lap = Math.floor(m.a / TAU); if (lap !== m.lap) { m.lap = lap; m.hop = [false, false]; }
    for (const id of [0, 1]) if (st.edges[id].act && !m.hop[id]) { const [x, y] = heroAt(st, id); if (inArc) { m.hop[id] = true; play('Grip'); fx(st, x, y - 40, (q, r) => FX.glint(q, r, PCOL[id], 20)); } else if (st.sT > 0.8) { word(st, x, y - 60, 'Not yet!', '#ffd9d0', 18); play('Tick'); } }
    if (m.hop[0] && m.hop[1] || lap >= 3 && (m.hop[0] || m.hop[1])) { G.slow = 1; st.state = 'fly'; st.sT = 0; st.fly = { t: 0, from: [st.x, st.alt] }; st.on = false; play('Flight'); Sfx.play('tourneyWhinny'); Lens.kick(0, -10); word(st, st.x, GY - st.alt - 200, 'WHEEEE!', '#ffe9a0', 38); rumble(0, 0.7, 260); rumble(1, 0.7, 260); fx(st, st.x + 60, GY - st.alt - 200, (x, y) => FX.shards(x, y, 16, ['#fff8e6', '#c2323c', '#8a5a36'], 420)); }
  }
  const L = a => ((a % TAU) + TAU) % TAU;
  function flyStep(st, dt) {
    const f = st.fly, w = f.t, i = G.players[0].input; f.t += dt; const [X, Y] = flyAt(f.t), k = ease(L01(f.t / 0.9)); st.x = f.t < 2.6 ? K.lerp(f.from[0] + f.t * 300, X, k) : X; st.alt = f.t < 2.6 ? K.lerp(f.from[1] + f.t * 330, Y, k) : Y; st.v = 400; st.ph += dt * 9; if (w < 2.6 && f.t >= 2.6) { st.cut = true; st.items.forEach(q => { if (q.sky && q.x > 30000) q.done = q.gone = st.got.has(q.id); }); }
    st.white = L01(1 - Math.abs(f.t - 2.6) / 0.55) * 1.6; const lean = f.t < 1.5 ? -0.3 : f.t > 3.6 ? 0.26 : 0; st.rot += (lean + ((i.down ? 0.2 : 0) - (i.up || i.jump ? 0.2 : 0)) - st.rot) * Math.min(1, dt * 4); if (f.t > 2.3 && w <= 2.3) play('Cloud');
    if (f.t >= 5.2) { st.state = 'go'; st.sT = 0; st.fly = null; st.white = 0; st.v = 300; st.alt = h(st.x); st.on = true; st.vy = 0; st.flow = true; play('Poof'); play('Boom'); Lens.kick(0, 16); hitStop(0.06); fx(st, st.x + 20, gyAt(st.x) - 20, (x, y) => { FX.leaves(x, y, 60, ['#e8c86a', '#b8943c', '#8a7a4a', '#ffe490']); FX.dust(x, y, 0, 26, 'rgba(180,190,190,0.6)'); }); st.landed = 0.001; word(st, st.x, gyAt(st.x) - 230, 'THUMP!', '#d9f4ff', 32); }
  }

  /* ---------- the night lists: Bo's lance against his ---------- */
  const near = (d, r) => r + Math.min(76, (d.miss || 0) * 15); // (whoever keeps missing him gets a bigger mark each time)
  function duel(st, dt) {
    const d = st.du; if (!d || st.x < ARENA) return; d.t += dt; if (d.ko > 0) d.ko -= dt; const slow = k => { if (!G.manual) G.slow = k; }, gy = gyAt(st.x);
    if (d.st === 'rest') { if (!d.spawned) { d.spawned = true; const at = x => { const it = { kind: 'low', w: 'fire', x: st.x + x, x0: 0, id: 9000 + Math.floor(st.x) }; st.items.push(it); }; at(980); if (d.n === 1) at(1500); } if (d.t > d.T) { const last = d.n >= 3; Object.assign(d, { st: d.n === 2 ? 'flail' : last ? 'last' : 'come', t: 0, rel: d.n === 2 ? 1100 : last ? 1750 : 1500, hit: false, clang: false, ok: false, chk: false, fl: false, hop: [false, false], c: 0, i: 0, sh: d.n === 1 ? 0 : (d.miss || 0) % 2 ? 1 : 0, lo: d.n === 1 ? 0 : (d.miss || 0) % 2 ? 0 : 1 }); play('Horn'); Sfx.play('tourneyRoar'); } return; }
    if (d.st === 'come') {
      d.rel -= (st.v + (st.gold ? 170 : 230)) * dt; slow(d.rel < 640 && d.rel > 170 ? 0.52 : 1); if (d.n === 1 && !d.fl && d.rel < 760) { d.fl = true; d.sh = 1 - d.sh; play('Tick'); play('Clang'); fx(st, st.x + d.rel - 40, gy - (d.sh ? 185 : 110), (X, Y) => FX.sparks(X, Y, 14, '#ff8a6a')); }
      const X = st.x + d.rel - 30, open = gy - (d.sh ? 106 : 186), shut = gy - (d.sh ? 186 : 106); if (!d.hit && strikes(st, X, open, near(d, 46))) { d.hit = true; d.ko = 1.2; play('Crack'); Sfx.play('tourneyRoar'); clean(st, X, open, d.n ? 'Under the shield!' : 'Right on the helm!'); lances(st, X, open); } else if (!d.hit && !d.clang && strikes(st, X, shut, 32)) { d.clang = true; st.wob = 1; play('Clang'); fx(st, X, shut, (x, y) => { FX.sparks(x, y, 14, '#cfd8e8'); FX.word('Shield!', x, y - 40, '#d9e6ff', 20); }); }
      if (d.rel < 300 && d.rel > 214 && (d.lo ? st.alt > h(st.x) + 26 : st.duck > 0.4)) d.ok = true; if (d.rel <= 214 && !d.chk) { d.chk = true; if (!d.ok) { play('Crack'); lances(st, st.x + 40, gy - 130); hurt(st, 'lance'); } else { st.stats.dodged++; play('Whoosh'); } } if (d.rel < -520) { slow(1); if (d.hit) { d.n++; d.miss = 0; d.T = d.n === 2 ? 0.8 : 1.5; } else { d.miss = (d.miss || 0) + 1; d.T = 1.3; word(st, st.x + 60, gy - 250, 'Once more!', '#ffd9d0', 22); } d.st = 'rest'; d.t = 0; d.spawned = d.n === 2; }
    } else if (d.st === 'flail') {
      d.rel += (322 - d.rel) * Math.min(1, dt * 2.4); if (Math.abs(d.rel - 322) > 60) return; if (d.c === 0) d.lo = d.i % 2 ? 0 : 1; const w = d.c; d.c += dt; const T = st.gold ? 1.3 : 1; if (w < 0.95 * T && d.c >= 0.95 * T) play('Swing');
      const v = L01((d.c - 0.95 * T) / 0.42); d.ball = ballAt(d, T); if (v > 0.62 && v < 1 && (d.lo ? st.alt > h(st.x) + 24 : st.duck > 0.4)) d.ok = true; if (v >= 1 && !d.chk) { d.chk = true; if (!d.ok) { play('Bonk'); hurt(st, 'flail'); } else st.stats.dodged++; if (d.lo) { Lens.kick(0, 6); fx(st, st.x + 40, gy, (X, Y) => FX.dust(X, Y, 0, 10)); } }
      const [bx, by] = d.ball; if (d.c > 1.5 * T && !d.hit && strikes(st, st.x + bx, gy - by, near(d, 48))) { d.hit = true; d.hits = (d.hits || 0) + 1; d.ko = 1; d.c = 2.3 * T; d.fling = 0.001; play('Clang'); play('Growl'); Sfx.play('tourneyRoar'); clean(st, st.x + bx, gy - by, d.hits > 1 ? 'SNAP!' : 'Right back at you!'); } if (d.fling) d.fling += dt; if (d.c > 3.1 * T && !d.hit) d.miss = (d.miss || 0) + 1; if (d.c > 3.1 * T || d.hit && d.fling > 0.7) { d.c = 0; d.i++; d.hit = d.ok = d.chk = false; d.fling = 0; if (d.hits >= 2) { d.n = 3; d.miss = 0; d.hits = 0; d.st = 'rest'; d.t = 0; d.T = 2.2; d.spawned = true; d.off = st.clock; play('Growl'); } }
    } else if (d.st === 'last') {
      d.rel -= (st.v + 250) * dt; slow(d.rel < 820 ? 0.42 : 1); if (d.rel < 860) for (const id of [0, 1]) if (st.edges[id].act && !d.hop[id]) { d.hop[id] = true; play('Grip'); const [x, y] = heroAt(st, id); fx(st, x, y - 40, (X, Y) => FX.glint(X, Y, PCOL[id], 22)); } if (d.rel < 420 && d.hop[1]) st.thr = Math.max(st.thr, 0.09); if (d.hop[1]) st.aim += (0.12 - st.aim) * Math.min(1, dt * 6);
      if (d.rel < 300) { slow(1); const X = st.x + d.rel - 30, Y = gy - 150; lances(st, X, Y); play('Crack'); if (d.hop[0] && d.hop[1] || st.lm >= 2 && (d.hop[0] || d.hop[1])) { st.state = 'end'; st.sT = 0; st.win = { x: X + 30, y: h(st.x) + 100, vx: 150, vy: 780, a: 0 }; d.st = 'won'; play('Boom'); play('Win'); Sfx.play('tourneyRoar'); if (!G.manual) st.slowT = 0.9; hitStop(0.16); Lens.kick(20, -10); rumble(0, 1, 400); rumble(1, 1, 400); fx(st, X, Y, (x, y) => { FX.boom(x, y, 1); FX.sparks(x, y, 40, '#ffe28a'); FX.word('CRAAACK!', x, y - 110, '#ffe9a0', 46); }); for (let i = 0; i < 12; i++) bit(st, i % 2 ? 'plate' : 'beam', X, Y, rnd(-160, 380), rnd(-760, -260), rnd(9, 15)); } else { st.lm = (st.lm || 0) + 1; clean(st, X, Y, ''); word(st, st.x + 120, gy - 260, 'Both together!', '#ffd9d0', 26); st.inv = 0; hurt(st, 'last'); if (st.state === 'go') { d.st = 'pass'; } } }
    } else if (d.st === 'pass') { d.rel -= (st.v + 250) * dt; if (d.rel < -520) { d.st = 'rest'; d.t = 0; d.T = 1.2; d.spawned = true; } }
  }
  function ballAt(d, T) { // the spiked ball: round over his head, down through the riders, back on the end of its chain
    const c = d.c, r = d.rel; if (d.fling) { const u = L01(d.fling / 0.35); return [K.lerp(r - 92, r + 6, u), K.lerp(96, 205, u) + Math.sin(u * 3.14) * 30]; } if (c < 0.95 * T) { const a = c * 11; return [r - 10 + Math.cos(a) * 66, 232 + Math.sin(a) * 26]; } const lo = d.lo ? 26 : 138; if (c < 0.95 * T + 0.42) { const v = (c - 0.95 * T) / 0.42, k = v * v; return [K.lerp(r - 60, 24, k), K.lerp(232, lo, Math.min(1, k * 1.3))]; } const v = L01((c - 0.95 * T - 0.42) / 0.4); return [K.lerp(24, r - 92, ease(v)), K.lerp(lo, 92, v) + Math.abs(Math.sin(c * 6)) * 16 * v];
  }
  function lances(st, x, y) { hitStop(0.08); Lens.kick(14, -4); for (let i = 0; i < 9; i++) bit(st, 'splint' + (i % 2), x, y, rnd(-260, 420), rnd(-520, -80), rnd(9, 16)); fx(st, x, y, (X, Y) => { FX.shards(X, Y, 24, ['#fff2d8', '#e8663a', '#3f7fd8', '#a81c2c'], 520); FX.hit(X, Y, { k: 1.3, dir: 0 }); }); }

  /* ---------- knocks, falls, flags ---------- */
  const OW = ['Oof!', 'Ouch!', 'My pot!', 'Whoa!', 'Eek!'];
  function hurt(st, why) {
    if (st.inv > 0 || st.state !== 'go') return; st.inv = 1.1; st.shoes--; st.stats.hurt++; st.stats.why.push(why + '@' + Math.round(st.x)); st.wob = Math.max(st.wob, 0.7); st.hurtT = 0.5; st.strung = Math.max(0, st.strung - 3); rumble(0, 0.6, 180); rumble(1, 0.6, 180); play('Oof'); const [x, y] = heroAt(st, st.stats.hurt % 2); word(st, x - 10, y - 60, OW[st.stats.hurt % OW.length], '#ffd9d0', 21); bit(st, 'shoe', st.x, GY - st.alt - 60, rnd(-160, -40), rnd(-460, -320), 1); if (st.shoes <= 0) fall(st);
  }
  function fall(st) { st.state = 'fall'; st.sT = 0; st.stats.falls2++; G.slow = 1; const [x, y] = heroAt(st, 0); st.off = { x, y, vx: (thrownTo(st, x + st.v * 0.24) - x) / 0.6 }; play('Crash'); Sfx.play('tourneyWhinny'); Sfx.play('tourneyBoing'); hitStop(0.1); Lens.kick(0, 14); fx(st, x, y, (X, Y) => { FX.boom(X, Y, 0.6); FX.dust(X, Y + 80, 0, 22); }); if (++st.rc.bad >= 2 && !st.gold) { st.gold = true; K.goldHelp(st, 'Golden horseshoes! Four more of them'); } }
  // the two sit on the road where they can (never over a hole), and the horse runs on alone: over a hole it is just at, and it stops before the next one
  function thrownTo(st, x) { const q = gaps.find(g => x + 74 > g[0] && x - 86 < g[1]); return !q ? x : x > (q[0] + q[1]) / 2 && q[1] - q[0] < 700 ? q[1] + 96 : q[0] - 84; }
  function fallStep(st, dt) {
    const q = gaps.find(g => st.x > g[0] - 130 && st.x < g[1] + 70), n = gaps.find(g => g[0] - 130 >= st.x); if (q) st.v = Math.max(st.v, 440); else if (n) st.v = Math.min(st.v, Math.max(0, (n[0] - 130 - st.x) * 3));
    st.x += st.v * dt * 1.1; st.ph += dt * (3 + st.v / 26); const u = q ? L01((st.x - q[0] + 130) / (q[1] - q[0] + 200)) : 0; st.on = u <= 0 || u >= 1; st.alt = (q ? K.lerp(h(q[0] - 130), h(q[1] + 70), u) : h(st.x)) + Math.sin(u * Math.PI) * 74; if (st.sT < 0.6) st.off.x += st.off.vx * dt;
    if (st.sT > S.outT) { fresh(st, CP[st.cp].x); place(st); st.irisIn = 1; frame(st, 0, true); }
  }
  function checkpoint(st) { st.cp++; const max = S.shoes + (st.gold ? 4 : 0); st.shoes = Math.min(max, st.shoes + (CP[st.cp].n || 2)); st.rc.bad = 0; st.strung = 0; play('Check'); const [x, y] = heroAt(st, 0); fx(st, x, y - 30, (X, Y) => { FX.glint(X, Y, '#ffe9a0', 22); FX.sparks(X, Y, 16, '#ffd76a'); }); word(st, x, y - 90, 'Good luck!', '#ffe9a0', 20); }

  /* ---------- the end: who was in that armour? ---------- */
  function endStep(st, dt) {
    const t = st.sT, w = st.win, on = (n, at, fn) => { if (t >= at && !st[n]) { st[n] = true; fn(); } }, gx = st.x + 330; void gx; st.v = Math.max(0, st.v - 130 * dt); if (t > 2.6) st.v = 0; st.x += st.v * dt; st.ph += dt * (4 + st.v * 0.03); st.alt = h(st.x); st.on = true; st.du.rel -= 520 * dt; st.aim += (0.35 - st.aim) * Math.min(1, dt * 3); st.thr = 0;
    if (!w.down) { w.vy -= 820 * dt; w.x += w.vx * dt; w.y += w.vy * dt; w.a += dt * 9; if (w.y <= h(w.x) && w.vy < 0) { w.down = true; w.t = 0; w.y = h(w.x); play('Boom'); play('Crash'); Lens.kick(0, 14); fx(st, w.x, gyAt(w.x), (X, Y) => { FX.dust(X, Y, 0, 26); FX.shards(X, Y - 20, 20, ['#5a586c', '#8a889e', '#c21c2c'], 420); }); for (let i = 0; i < 8; i++) bit(st, 'plate', w.x, gyAt(w.x) - 30, rnd(-260, 260), rnd(-520, -200), rnd(9, 14)); word(st, w.x, gyAt(w.x) - 170, '?!', '#ffe9a0', 40); } } else w.t += dt;
    on('e1', 2.7, () => { Sfx.play('tourneyFanfare'); Sfx.play('tourneyCheer'); play('Trumpet'); }); if (t > 2.7 && t < 7) { st.fwT = (st.fwT || 0) - dt; if (st.fwT <= 0) { st.fwT = rnd(0.22, 0.5); (st.fw = st.fw || []).push({ x: rnd(90, 870), y: rnd(50, 210), t: 0, s: rnd(0.8, 1.4), col: ['#ffd76a', '#ff6a5a', '#7ab8ff', '#9af08a', '#ff9ad8'][Math.floor(rnd(0, 5))] }); play('Firework'); } } on('e2', 3.4, () => play('Snore')); on('e3', 4.4, () => { const sx = st.x - 150; word(st, sx, gyAt(sx) - 190, 'Did I miss it?', '#ffffff', 26); play('Yawn'); }); on('e4', 6.3, () => { st.done = true; G.level.goal = { x: Lens.sx(st.x - st.camX), y: Lens.sy(gyAt(st.x) - 100 - st.camY) }; levelClear(); });
  }

  /* ---------- small things that fly, the camera ---------- */
  function bit(st, k, x, y, vx, vy, s) { st.bits.push({ k, x, y, vx, vy, s, a: rnd(0, 6), va: rnd(-8, 8), t: 0, seed: (Math.random() * 6) | 0 }); if (st.bits.length > 70) st.bits.shift(); }
  function bits(st, dt) {
    for (const b of st.bits) { b.t += dt; b.vy += 1100 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; const g = gapAt(b.x) ? 9999 : gyAt(b.x) + 4; if (b.y > g && b.vy > 0) { b.y = g; b.vy *= b.k === 'mud' ? 0 : -0.42; b.vx *= b.k === 'mud' ? 0 : 0.6; b.va *= 0.6; } } st.bits = st.bits.filter(b => b.t < (b.k === 'mud' ? 0.9 : 5) && b.x > st.x - 900); for (const f of st.fw || []) f.t += dt; if (st.fw) st.fw = st.fw.filter(f => f.t < 1.4); if (st.stars > 0) st.stars -= dt; if (st.hurtT > 0) st.hurtT -= dt; if (st.squash > 0) st.squash -= dt; if (st.landed && st.landed < 3) st.landed += dt;
  }
  function frame(st, dt, cut) {
    if (st.slowT > 0) { st.slowT -= dt; G.slow = st.slowT > 0 ? 0.5 : 1; } if (st.cut) { st.cut = false; cut = 2; }
    Lens.free = true; const air = Math.max(0, st.alt - h(Math.min(st.x, CLIFF - 60))), Y = st.state === 'fly' ? st.alt - 70 : st.state === 'mill' ? h(MILL) + 150 + (st.alt - h(MILL)) * 0.32 : h(st.x + 90) + air * 0.3 + (sliding(st) ? -46 : 0); st.camX = st.x - 330; if (st.state === 'mill') { st.camA = (st.camA === undefined ? st.camX : st.camA) + (MILL - 330 - (st.camA === undefined ? st.camX : st.camA)) * Math.min(1, dt * 2.4); st.camX = st.camA; } else if (st.camA !== undefined) { st.camA += (st.camX - st.camA) * Math.min(1, dt * 3) + st.v * dt; st.camX = Math.abs(st.camA - st.camX) < 4 || cut ? st.camX : st.camA; if (st.camX !== st.camA) st.camA = undefined; }
    if (cut || st.camY === undefined) st.camY = -Y; else st.camY += (-Y - st.camY) * Math.min(1, dt * (st.state === 'fly' ? 5 : 6)); const d = st.du, chase = st.ch && st.ch.st !== 'out' || st.bk && st.bk.st === 'leap';
    let z = 0.94, x = 580, y = 250, r = 1.7; if (st.state === 'start') { z = 1.3; x = 400; y = 322; r = 1.2; } else if (st.state === 'go') { if (chase) { z = 0.84; x = 500; y = 236; } else if (sliding(st)) { z = 0.8; x = 640; y = 260; } else if (st.k === 4 && d && st.x > ARENA) { if (d.st === 'flail') { z = 0.9; x = 545; y = 262; } else if (d.st === 'come' || d.st === 'last') { const c = d.rel < 700; z = c ? (d.st === 'last' ? 1.16 : 1.04) : 0.76; x = c ? 330 + d.rel * 0.42 : 700; y = c ? 306 : 236; r = c ? 3 : 1.6; } else { z = 0.82; x = 640; y = 252; } } else if (st.gal) { z = 0.87; x = 624; y = 244; } } else if (st.state === 'mill') { z = 0.66; x = 400; y = 218; r = 1.8; } else if (st.state === 'fly') { z = 0.72; x = 520; y = 270; r = 1.6; } else if (st.state === 'fall') { z = 1.02; x = 420; y = 310; r = 3; } else if (st.state === 'end') { const t = st.sT; z = t < 1.7 ? 0.74 : t < 3.6 ? 1.0 : 0.94; x = t < 1.7 ? 560 : t < 3.6 ? 520 : 420; y = t < 1.7 ? 210 : 296; r = 2; }
    if (cut === 2) void 0; else if (cut) Lens.cut(z, x, y); else Lens.to(dt, z, x, y, r);
  }

  /* ---------- what to do next ---------- */
  function plan(st) { if (st.memo && st.memo.n === G.tickN && st.memo.s === st.state) return st.memo.p; const p = planNow(st); st.memo = { n: G.tickN, s: st.state, p }; return p; }
  function planNow(st) {
    const p = { why: '' }, o = { why: '' }, out = { p, o }, v = Math.max(120, st.v); if (st.state === 'mill') { const m = st.mill, go = m.a > TAU && L(m.a) > ARC[0] + 0.15 && L(m.a) < ARC[1] - 0.1; p.act = go && !m.hop[0]; o.act = go && !m.hop[1]; p.why = o.why = 'mill'; return out; }
    if (st.state !== 'go' && st.state !== 'fly') return out; const d = st.du, len = v * 0.67, long = v * 0.93; p.fast = true;
    // ---- Pip
    if (st.state === 'go') {
      for (const it of st.items) {
        const q = it.x - st.x; if (q > 760) break; if (it.done || q < -260) continue;
        if (it.kind === 'low') { const need = (LOW[it.w][0] + 18) * 2, wide = need > len * 0.52; if (q < -LOW[it.w][0] - 30) continue; if (it.w === 'ducks' && v < 230 && q > 150) { p.slow = it.t < 4.4; p.fast = false; } if (p.why) continue; p.why = 'jump'; p.it = it; p.wide = wide; p.hold = wide || it.w === 'ducks'; p.jump = st.on && q <= (p.hold ? long : len) * 0.5 + 8; p.soon = soarFor(st, it) > LIGHT + 0.03; }
        else if (it.kind === 'gap' && !p.why && st.x < it.x + 10) { p.why = 'jump'; p.gap = true; p.hold = it.w + 30 > len * 0.86; p.wide = p.hold; p.jump = st.on && q < 30 + v * 0.02 && it.w < 390; p.soon = it.w < 390 && soarFor(st, it) > LIGHT + 0.03; if (it.w > 390) p.why = ''; }
        else if ((it.kind === 'over' || it.kind === 'mill') && !p.duck) { const near = it.kind === 'over' ? q < 44 + v * 0.17 && q > -50 : Math.abs(q) < 150 + v * 0.1; if (q < 44 + v * 0.7 + (it.kind === 'mill' ? 100 : 0) && q > -50) p.low = true; if (near) p.duck = true; } }
      if (st.gapsNear) void 0; const c = st.ch; if (c && c.st !== 'out') { p.chase = c.rel > -360; p.kick = c.st === 'aim' && c.t > 0.12 && st.kickCd <= 0; if (c.st === 'aim') p.fast = false; }
      if (d && st.x > ARENA) { if (d.st === 'come') { const tt = (d.rel - 262) / (v + 230); if (d.lo) { p.why = 'jump'; p.it = null; p.gap = false; p.wide = false; p.hold = false; p.jump = st.on && tt < 0.3 && tt > -0.05; p.soon = tt < 0.6 && tt > 0; } else { p.low = tt < 1 && tt > -0.1; p.duck = tt < 0.24 && tt > -0.14; } } else if (d.st === 'flail' && d.c > 0) { const T = st.gold ? 1.3 : 1, tt = 0.95 * T + 0.38 - d.c; if (d.lo) { p.why = 'jump'; p.it = null; p.wide = p.hold = false; p.jump = st.on && tt < 0.32 && tt > 0; p.soon = tt < 0.6 && tt > 0; } else { p.low = tt < 0.9 && tt > -0.05; p.duck = tt < 0.26 && tt > -0.08; } } else if (d.st === 'last') { p.act = d.rel < 640 && !d.hop[0]; p.why = 'both'; } }
      if (p.duck) p.jump = false;
    }
    // ---- Bo: the next thing in the way of the lance's point
    const [hx, hy] = hand(st), a = angle(st), tx = hx + Math.cos(a) * S.len, ty = hy - Math.sin(a) * S.len; let best = null; const see = (X, Y, close, r, hit, it) => { const dx = X - tx, t = dx / close; if (dx < (hit ? -10 : 4) || t > 2.2) return; const w = t - (hit && t < 1 ? 0.5 : 0); if (!best || w < best.w) best = { w, X, Y, dx, t, r, hit, close, it }; };
    for (const it of st.items) { const q = it.x - st.x; if (q > 1100) break; if (it.done || q < 60) continue; const g = gyAt(it.x); if (it.kind === 'ring') see(it.x, it.alt !== undefined ? GY - it.alt : g - it.y, v, 26, false, it); else if (it.kind === 'quin') see(it.x - 24, g - it.y, v, 50, true, it); else if (it.kind === 'gate') see(it.x - 8, g - 118, v, 58, true, it); else if (it.kind === 'straw') see(it.x - 16, g - (it.sh ? 96 : 176), v + 85, 46, true, it); else if (it.kind === 'melon' || it.kind === 'lamp') see(it.x, g - it.y, v, 30, true, it); }
    for (const b of st.balls) { const X = st.x + b.rel; see(X, gyAt(X) - b.y, b.r0 / b.T, 48, true, b); } if (st.bk && st.bk.st === 'lead' && st.bk.rel < 345 && st.bk.hurt <= 0 && st.bk.hits < 2) see(st.x + st.bk.rel - 34, gyAt(st.x + st.bk.rel) - 138, 60, 54, true, st.bk);
    if (d && st.x > ARENA) { const g = gyAt(st.x); if (d.st === 'come' && !d.hit && d.rel < 1100 && (d.n !== 1 || d.fl)) see(st.x + d.rel - 30, g - (d.sh ? 106 : 186), v + 230, near(d, 40), true, d); if (d.st === 'flail' && !d.hit && d.ball && d.c > 1.3) see(st.x + d.ball[0], g - d.ball[1], 200, near(d, 42), true, d); if (d.st === 'last') { o.act = d.rel < 620 && !d.hop[1]; o.why = 'both'; return out; } }
    if (best) { const t = clamp((best.dx - (best.hit ? 40 : 0)) / best.close, 0, 1.4), vx = st.v * t; let dh = 0; if (st.state === 'go') { if (st.on) dh = h(st.x + vx) - h(st.x); else dh = Math.max(h(st.x + vx) - st.alt, st.vy * t - 0.5 * S.g * t * t); } const rise = hy - dh - best.Y, need = Math.asin(clamp(rise / (S.len + (best.hit ? 48 : 0)), -0.6, 0.6)) + st.rot * 0.75, diff = need - st.aim; o.need = need; o.diff = diff; o.b = best; o.why = best.hit ? 'hit' : 'ring'; o.dir = Math.abs(diff) > 0.03 + Math.abs(st.av) * 0.045 ? Math.sign(diff) : 0; if (best.hit) { const Y = Math.abs(best.Y - ty) < best.r; o.act = Y && best.dx < 58 + best.close * 0.05 && st.thrCd <= 0; o.soon = Y && best.dx < 66 + best.close * 0.36 && st.thrCd <= 0; /* a thrust begun now is still out when it gets there */ } } return out;
  }

  /* ---------- drawing: the land ---------- */
  const put = (key, x, y, box, paint, k) => TOURNEY.pic('tj' + key, x, y, box, paint, k || 1.2), st0 = { did: -1 };
  const at = (x, y, fn, a = 0, s = 1) => { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (s !== 1) ctx.scale(s, s); fn(); ctx.restore(); };
  let glowPic = null; LOST.push(() => { glowPic = null; }); function shine(x, y, r, k = 0.5) { if (!glowPic) { glowPic = document.createElement('canvas'); glowPic.width = glowPic.height = 96; A().glow(glowPic.getContext('2d'), 48, 48, 48, '#ffb04a', 1); } ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= k; ctx.drawImage(glowPic, x - r, y - r, r * 2, r * 2); ctx.restore(); }
  function pieces(key, v, w, up, down, a, b, paint, k = 1) { // a long painted band that follows the road, one piece ahead of the ride
    const one = i => { const xa = i * w, y = Math.round(gyAt(xa + w / 2)); put(key + i, 0, 0, [xa, y - up, xa + w + 0.8, y + down], c => paint(c, xa, xa + w), k); }, i0 = Math.max(Math.floor(a / w), Math.floor(v.x / w)), i1 = Math.min(Math.floor((b - 1) / w), Math.floor((v.x + v.w) / w)); for (let i = i0; i <= i1; i++) one(i);
    for (const n of [i1 + 1, i1 + 2]) if (i1 >= i0 && n * w < b && !Lens._pics.has('tj' + key + n) && st0.did !== G.clock) { st0.did = G.clock; ctx.save(); ctx.globalAlpha = 0; one(n); ctx.restore(); }
  }
  const X4 = 39360; function loop(key, v, up, down, paint, k = 1) { for (let i = Math.max(0, Math.floor((v.x - X4) / 320)); X4 + i * 320 < v.x + v.w; i++) { const j = i % 3; ctx.save(); ctx.translate((i - j) * 320, 0); put(key + j, 0, 0, [X4 + j * 320, GY - up, X4 + j * 320 + 320.8, GY + down], c => paint(c, X4 + j * 320, X4 + j * 320 + 320), k); ctx.restore(); } } // the lists go round and round
  const WS = [[0, 1], [1, 2], [3, 4]], scn = (st, x) => (st.state === 'fly' ? (st.fly.t < 2.6 ? 2 : 3) : x < 9330 ? 0 : x < 19925 ? 1 : x < 30200 ? 2 : x < 38350 ? 3 : 4);
  function scene(st, k, part) {
    const s = J().scenes[k], t = st.clock; if (part === 0) { put('sky' + k, 0, 0, [-60, -60, 1020, 600], c => s.sky(c), 1); return; } const q = part === 1 ? s.far : s.mid;
    Lens.layer(q.p, st.camX, st.camY, v => {
      for (let n = Math.floor(v.x / q.len); n * q.len < v.x + v.w; n++) TOURNEY.strip('tj' + (part === 1 ? 'far' : 'mid') + k, n * q.len, 0, 860, q.len, q.len / 5, q.paint, { top: -130, k: 0.9 });
      if (part === 2 && k === 2) for (let n = Math.floor((v.x - 200) / q.len); n * q.len < v.x + v.w + 200; n++) for (const [x, sc] of J().mills) { const X = n * q.len + x; if (X < v.x - 110 || X > v.x + v.w + 110) continue; for (let i = 0; i < 4; i++) at(X, J().midHill(x) + 14 - 118 * sc, () => put('sl', 0, 0, [-20, -20, 78, 340], c => J().sail(c), 0.6), -(t * 0.7 + x + i * TAU / 4), sc * 0.3); }
      if (part === 2 && k === 4) { const wild = st.state === 'end' || st.du && (st.du.ko > 0 || st.du.st === 'last'); for (let i = Math.floor(v.x / 300); i * 300 < v.x + v.w; i++) for (const e of [0, 1]) { const j = ((i % 3) + 3) % 3, dy = Math.abs(Math.sin(t * (wild ? 8 : 3.4) + e * 1.6 + i)) * (wild ? 11 : 4); put('cw' + j + e, i * 300, 446 - dy, [0, -190, 304, 24], c => J().crowd(c, 304, 4, j + 3, e), 0.9); } }
    }, part === 1 ? 0.03 : 0.12);
  }
  function backdrop(st) { return Quill.bare(() => backdropAll(st)); }
  function backdropAll(st) {
    const c = st.camX + 545, t = st.clock, wi = st.state === 'fly' ? -1 : WAY.findIndex(q => q[0] < c + 900 && q[1] > c - 900), cut = wi < 0 ? 0 : Lens.sx((WAY[wi][0] + WAY[wi][1]) / 2 - st.camX), side = (k, x0, x1, fn) => { ctx.save(); ctx.beginPath(); ctx.rect(x0, -80, x1 - x0, H + 160); ctx.clip(); fn(k); ctx.restore(); }, now = scn(st, st.camX + 480);
    const two = fn => { if (wi < 0) fn(now); else { const [a, b] = WS[wi]; if (cut > W + 60) fn(a); else if (cut < -60) fn(b); else { side(a, -80, cut, fn); side(b, cut, W + 80, fn); } } }; two(k => scene(st, k, 0)); if (st.fw) for (const f of st.fw) firework(f); if (now < 3) birds(t, now); two(k => scene(st, k, 1)); two(k => scene(st, k, 2));
    if (now === 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const x = ((i * 330 - st.camX * 0.1) % 1320 + 1320) % 1320 - 180, g = ctx.createLinearGradient(x + 120, 0, x - 40, 420), q = 0.1 + 0.04 * Math.sin(t * 0.6 + i * 2); g.addColorStop(0, 'rgba(240,236,190,' + q.toFixed(3) + ')'); g.addColorStop(1, 'rgba(240,236,190,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x + 90, -20); ctx.lineTo(x + 180, -20); ctx.lineTo(x + 40, 440); ctx.lineTo(x - 100, 440); ctx.fill(); } ctx.restore(); } return true;
  }
  function firework(f) { const u = f.t / 1.4, r = ease(Math.min(1, u * 1.7)) * 92 * f.s; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.pow(1 - u, 1.3); ctx.strokeStyle = ctx.fillStyle = f.col; ctx.lineWidth = 2.4; for (let i = 0; i < 20; i++) { const a = i * TAU / 20, q = r * (i % 2 ? 1 : 0.66), y = u * u * 34; ctx.beginPath(); ctx.moveTo(f.x + Math.cos(a) * q * 0.7, f.y + Math.sin(a) * q * 0.7 + y); ctx.lineTo(f.x + Math.cos(a) * q, f.y + Math.sin(a) * q + y); ctx.stroke(); circle(f.x + Math.cos(a) * q, f.y + Math.sin(a) * q + y, 2.4); ctx.fill(); } ctx.restore(); }
  function birds(t, k) { const c = Quill.raw(ctx); c.save(); c.strokeStyle = ['#6d6a80', '#3a4444', '#4f6580'][k]; c.lineCap = 'round'; for (let i = 0; i < 8; i++) { const x = ((i * 131 + t * (16 + i * 3)) % 1100) - 60, y = 70 + (i * 47) % 150 + Math.sin(t + i) * 8, f = Math.sin(t * 7 + i * 2) * 4, s = 0.7 + (i % 3) * 0.25; c.lineWidth = 1.7 * s; c.beginPath(); c.moveTo(x - 9 * s, y - f); c.quadraticCurveTo(x - 4 * s, y - 4 * s, x, y); c.quadraticCurveTo(x + 4 * s, y - 4 * s, x + 9 * s, y - f); c.stroke(); } c.restore(); }

  const RK = [[9760, 0], [20350, 1], [30000, 2], [38700, 3], [1e9, 4]], rk = x => RK.find(q => x < q[0])[1];
  function road(st, v, t) {
    for (const [a, b, k] of gaps) if (k < 3 && b > v.x && a < v.x + v.w) { // water or mud in the hole, its light moving
      const y = Math.max(gyAt(a), gyAt(b)) + 50, g = ctx.createLinearGradient(0, y - 40, 0, y + 260), C = [['#64503c', '#2a1d18', '#a08562'], ['#7b9ba4', '#2b424e', '#dfeae6'], ['#3c5a68', '#0f1a28', '#a5bfc4']][k === 1 && a > 25000 ? 1 : k]; const ya = Math.round(gyAt(a)), yb = Math.round(gyAt(b)); put('pit' + (b - a) + '_' + (yb - ya) + rk(a), a, ya, [-16, Math.min(0, yb - ya) - 40, b - a + 16, 400], c => J().pit(c, b - a, yb - ya, rk(a)), 1.1); ctx.globalAlpha = 1; g.addColorStop(0, C[0]); g.addColorStop(1, C[1]); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(a - 12, y + 500); for (let x = a - 12; x <= b + 12; x += 8) ctx.lineTo(x, y + Math.sin(x * 0.05 + t * 3) * 3); ctx.lineTo(b + 12, y + 500); ctx.fill(); ctx.strokeStyle = C[2]; ctx.lineWidth = 2.6; ctx.beginPath(); for (let x = a - 12; x <= b + 12; x += 8) ctx.lineTo(x, y + Math.sin(x * 0.05 + t * 3) * 3); ctx.stroke(); ctx.globalAlpha = 0.5; for (let i = 0; i < 5; i++) { const x = a + ((i * 83 + t * 40) % (b - a)); ctx.beginPath(); ctx.moveTo(x, y + 14 + i * 11); ctx.lineTo(x + 26, y + 14 + i * 11); ctx.stroke(); } ctx.globalAlpha = 1;
    }
    const cut = (c, xa, xb) => { for (const [a, b] of gaps) if (b > xa - 40 && a < xb + 40) { const ya = gyAt(a), yb = gyAt(b); c.clearRect(Math.max(a, xa - 400), Math.min(ya, yb) - 90, Math.min(b, xb + 400) - Math.max(a, xa - 400), 1400); J().bank(c, a, ya, 1, rk(a), 520); J().bank(c, b, yb, -1, rk(b), 520); } };
    const paint = (c, xa, xb) => { const m = RK.map(q => q[0]).find(q => q > xa && q < xb), one = (x0, x1, k) => { c.save(); c.beginPath(); c.rect(x0 - (x0 === xa ? 9 : 0), -9999, x1 - x0 + 18, 20000); c.clip(); J().road(c, x0, x1, gyAt, k); c.restore(); }; if (m) { one(xa, m, rk(m - 10)); one(m, xb, rk(m + 10)); } else one(xa, xb, rk((xa + xb) / 2)); for (const [a, b, k] of WAY) for (const x of [a, b]) if (x > xa - 90 && x < xb + 90) { c.save(); c.translate(x, gyAt(x)); M().foot(c, k === 1 ? 1 : 0); c.restore(); } cut(c, xa, xb); };
    if (v.x < CLIFF) pieces('road', v, 320, 90, 520, -1600, CLIFF + 60, paint, 1.1); if (v.x + v.w > 30560 && v.x < X4) pieces('rd2_', v, 320, 90, 520, 30560, X4, paint, 1.1); if (v.x + v.w > X4) loop('rd4_', v, 60, 420, (c, xa, xb) => J().road(c, xa, xb, gyAt, 4), 1.1);
  }
  const BK = [[-1600, 8930], [9730, 19530], [20320, CLIFF], [30600, 38030], [38670, X4]];
  function behind(st, v, t) {
    M().gaps = gaps;
    BK.forEach(([a, b], k) => { if (v.x > b || v.x + v.w < a) return; pieces('bk' + k + '_', v, 320, k === 4 ? 150 : k === 3 ? 760 : 480, 60, a, b, (c, xa, xb) => { c.save(); c.beginPath(); c.rect(Math.max(a, xa - 1), -9999, Math.min(b, xb + 2) - Math.max(a, xa - 1), 20000); c.clip(); for (const [p, q] of gaps) if (q > xa && p < xb) { c.beginPath(); c.rect(xa - 2, -9999, p - xa + 2, 20000); c.rect(q, -9999, xb - q + 2, 20000); c.rect(p - 1, -9999, q - p + 2, 9999 + Math.min(gyAt(p), gyAt(q)) - 90); c.clip(); } J().back(c, xa, xb, gyAt, k); c.restore(); }); }); if (v.x + v.w > X4) loop('bk4x', v, 150, 60, (c, xa, xb) => J().back(c, xa, xb, gyAt, 4));
    WAY.forEach(([a, b, k], i) => { if (v.x + v.w < a - 60 || v.x > b + 60) return; pieces('way' + i + '_', v, 320, 520, 60, a, b, (c, xa, xb) => (k === 2 ? J().barn(c, xa, xb, gyAt, a, b) : M().tunnel(c, xa, xb, gyAt, a, b, k))); if (k !== 2) for (let x = a + 130; x < b - 40; x += 190) { shine(x, gyAt(x) - 206, 90, 0.5); A().torch(x, gyAt(x) - 196, 1.15, t, x); Lumen.lamp(x, gyAt(x) - 206, 170, '#ffb060', 0.7); } else for (let x = a + 200; x < b; x += 230) { shine(x, gyAt(x) - 236, 80, 0.45); J().line(x, gyAt(x) - 330, x, gyAt(x) - 262, 0); at(x, gyAt(x) - 262, () => put('lamp', 0, 28, [-26, -40, 26, 26], c => J().props.lamp(c), 1.6), Math.sin(t * 1.4 + x) * 0.05); } });
    for (const c of CP) if (c.x > 0 && c.x < 38000 && c.x > v.x - 80 && c.x < v.x + v.w + 80) { const y = gyAt(c.x) - 6; put('flag', c.x, y, [-14, -186, 14, 8], q => M().props.flag(q)); A().flagCloth(c.x + 3, y - 166, 74, 46, '#a5443c', '#ddcfae', t * 1.6 + c.x, ctx, 'star'); }
    if (v.x < 420) { // where it begins: the tent, two big feet, a page with a trumpet
      put('tent0', -130, gyAt(-130) - 6, [-176, -320, 176, 14], c => A().tent(c, 0, 0, 290, 250, '#4c6a84', '#ddcfae', { open: 1, lit: 1, night: 0.08, flagCol: '#d8b468' })); J().snore(-66, gyAt(-66) + 4, t); for (let i = 0; i < 3; i++) { const u = (t * 0.32 + i / 3) % 1; J().zed(-92 + Math.sin(u * 5 + i) * 10 + u * 34, gyAt(-90) - 92 - u * 84, 0.7 + u * 0.7, Math.sin(u * Math.PI)); }
      const T = st.state === 'start' ? st.sT : 9, blow = T > 0.6 && T < 1.9, gx = 330, gy = gyAt(gx) - 4; A().guard(gx, gy, { t, seed: 2, s: 1.3, face: -1, kind: 'hare', pose: st.x > 200 ? 'wave' : 'cheer', hat: 'cap', a: '#a5443c', b: '#ddcfae', hatCol: '#a5443c', mood: 'happy' }); if (st.x < 200) { at(gx - 6, gy - 50, () => put('tromp', 0, 0, [-80, -34, 14, 30], c => J().props.trumpet(c), 1.8), blow ? Math.sin(T * 40) * 0.03 : 0); if (blow) { const c = Quill.raw(ctx); for (let i = 0; i < 3; i++) { const u = (T * 3 + i / 3) % 1; c.strokeStyle = 'rgba(255,244,214,' + (0.7 - u * 0.7).toFixed(2) + ')'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(gx - 74, gy - 68, 14 + u * 60, 2.7, 3.8); c.stroke(); } } }
    }
    folk(st, v, t); if (v.x + v.w > 28700 && v.x < 29500) { const y = gyAt(MILL); put('mill', HUB[0], y + 6, [-166, -606, 166, 20], c => J().mill(c), 1.4); const a0 = st.mill ? st.mill.a : t * 0.35 - 0.1 + (st.x > MILL - 700 && st.state === 'go' ? 0 : 0); for (let i = 0; i < 4; i++) at(HUB[0], GY - HUB[1], () => put('sail', 0, 0, [-20, -20, 78, 340], c => J().sail(c), 1.3), -(a0 + i * TAU / 4)); put('hub', HUB[0], GY - HUB[1], [-38, -38, 38, 38], c => J().hub(c)); }
    if (v.x + v.w > X4 - 300) for (let i = Math.floor((v.x - 60) / 480); i * 480 < v.x + v.w + 60; i++) { const x = i * 480 + 60; if (x < 38800) continue; put('braz', x, GY - 14, [-34, -140, 34, 10], c => J().props.brazier(c)); shine(x, GY - 160, 120, 0.55); A().flame(x, GY - 138, 1.5, t, i); Lumen.lamp(x, GY - 160, 230, '#ffb060', 0.8); }
  }
  // little lives beside the road
  function folk(st, v, t) {
    if (v.x < 8800) for (let i = Math.max(4, Math.floor((v.x - 60) / 260)); i * 260 < Math.min(8800, v.x + v.w + 60); i++) { const x = i * 260 + (i * 53) % 120, q = (i * 7) % 6, near = Math.abs(x - st.x - 40) < 230, dy = near ? Math.abs(Math.sin(t * 8 + i)) * 12 : 0; A().guard(x, gyAt(x) - 12 - dy, { t, seed: i, s: 1, face: x > st.x ? -1 : 1, pose: near ? 'cheer' : q % 2 ? 'wave' : 'stand', spear: 0, mood: 'happy', hat: ['cap', 'hood', 'kettle'][q % 3], hatCol: ['#8a4a3c', '#4c6480', '#a5803c'][q % 3], a: ['#8f4438', '#4c6480', '#b28848', '#5c7450'][i % 4], b: '#ddd0b2', beard: q === 3 ? '#cfc4ac' : null }); }
    else if (v.x > 20300 && v.x < 29000) for (let i = Math.floor((v.x - 60) / 700); i * 700 < v.x + v.w + 60; i++) { const x = i * 700 + 260, near = Math.abs(x - st.x) < 420; if (x < 20500 || x > 28700) continue; for (let q = 0; q < 3; q++) { const X = x + q * 46, u = near ? Math.max(0, (st.x + 420 - X) / 420) : 0, y = gyAt(X) - 52 - (u > 0 ? u * (150 + q * 40) : Math.abs(Math.sin(t * 2 + q)) * 2), f = u > 0 ? Math.sin(t * 26 + q) : 0; put('crow' + (u > 0 ? (f > 0.3 ? 1 : f < -0.3 ? 3 : 2) : 0), X + u * 160, y, [-32, -30, 32, 22], c => J().props.crow(c, u > 0 ? (f > 0.3 ? 1 : f < -0.3 ? 3 : 2) : 0), 1.7); } }
    else if (v.x > 30400 && v.x < 38000) for (let i = 0; i < 16; i++) { const x = Math.floor(v.x / 90 + i) * 90 + 30 + Math.sin(t * 0.7 + i * 2) * 24, y = gyAt(x) - 70 - ((i * 47) % 110) + Math.sin(t * 1.3 + i) * 16, k = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7); if (x < 30700 || x > 37900) continue; ctx.fillStyle = 'rgba(200,255,170,' + (0.35 + k * 0.6).toFixed(2) + ')'; circle(x, y, 2.4); ctx.fill(); shine(x, y, 16, 0.2 * k); }
  }

  /* ---------- drawing: what is on the road ---------- */
  const BOX = { hurdle: [-40, -64, 40, 12], hay: [-62, -46, 62, 12], stakes: [-54, -52, 54, 12], stump: [-48, -52, 48, 16], barrels: [-48, -52, 48, 14], sheaf: [-46, -56, 46, 12], grave: [-46, -58, 46, 18], trunk: [-66, -66, 70, 12], fire: [-54, -46, 54, 14] };
  // the rings hang on cords from a line between two posts. ROWS: [{ a, b: the posts' x, ya, yb: where the line is tied, sag, k }], every ring knows its row
  const ROWS = [], onRow = (() => {
    const L0 = LIST.map((it, i) => ({ it, i })).filter(q => q.it.kind === 'ring' && !q.it.sky), map = {}, make = Z => {
      const a = Z[0].it.x - 36, b = Z[Z.length - 1].it.x + 36, sag = (b - a) * 0.028 + 4, need = H0 => Z.every(q => { const u = (q.it.x - a) / (b - a), y = (gyAt(a) - H0) * (1 - u) + (gyAt(b) - H0) * u + sag * 4 * u * (1 - u); return y < gyAt(q.it.x) - q.it.y - 38; }); let H0 = 196; while (!need(H0) && H0 < 460) H0 += 6;
      if (Z.length > 3 && (b - a > 460 || H0 > 296)) { const m = Math.ceil(Z.length / 2); make(Z.slice(0, m)); make(Z.slice(m)); return; } const r = { a, b, ya: gyAt(a) - H0, yb: gyAt(b) - H0, h: H0, sag, k: kind((a + b) / 2) }; ROWS.push(r); for (const q of Z) map[q.i] = r; };
    for (let i = 0; i < L0.length;) { const Z = [L0[i++]]; while (i < L0.length && L0[i].it.x - Z[Z.length - 1].it.x < 96) Z.push(L0[i++]); make(Z); } return map;
  })();
  const lineAt = (r, x) => { const u = (x - r.a) / (r.b - r.a); return r.ya * (1 - u) + r.yb * u + r.sag * 4 * u * (1 - u); };
  function rows(v, t) { // the posts and the lines, behind everybody
    ROWS.forEach((r, i) => { if (r.b < v.x - 40 || r.a > v.x + v.w + 40) return; const tall = Math.round(r.h / 20) * 20, inside = WAY.some(q => r.a > q[0] - 40 && r.b < q[1] + 60); if (!inside) for (const x of [r.a, r.b]) { const y = gyAt(x) - 10; put('rp' + r.k + tall, x, y, [-26, -tall - 20, 34, 14], c => J().props.rowpost(c, tall, r.k), 1.4); } else for (const x of [r.a, r.b]) J().line(x, lineAt(r, x), x, gyAt(x) - 292, 0); J().line(r.a, r.ya + 2, r.b, r.yb + 2, r.sag * 2 + Math.sin(t * 1.3 + i) * 1.5); });
  }
  function ringOf(it, t) { // one ring on its cord. Taken: the end of the cord swings
    if (it.sky) { if (it.done && it.t0 === undefined) it.t0 = t; const u = it.done ? t - it.t0 : 0, X = it.x + u * 90, Y = GY - it.alt + Math.sin(t * 3 + it.x) * 4 - u * 190; if (u > 2) return; const f = [0, 1, 2, 1][Math.floor(t * 9 + it.x * 0.01) & 3]; put('swal' + f, X, Y - 17, [-32, -46, 28, 6], c => M().props.bird(c, f), 1.8); if (!it.done) J().ringAt(X, Y, 1, 0.62); return; }
    const r = onRow[it.id]; if (!r) return; const y = gyAt(it.x) - it.y, y0 = lineAt(r, it.x); if (it.done && it.t0 === undefined) it.t0 = t; const u = it.done ? t - it.t0 : 9, a = it.done ? Math.sin(u * 9) * 0.7 * Math.exp(-u * 1.4) : Math.sin(t * 1.9 + it.x) * 0.05, l = it.done ? Math.min(26, y - y0 - 18) : y - y0 - 18, x1 = it.x - Math.sin(a) * l, y1 = y0 + Math.cos(a) * l;
    J().line(it.x, y0, x1, y1, 0, '#a98e5e', 1.5); if (it.done) return; J().ringAt(x1 - Math.sin(a) * 18, y1 + 18, 1, 0.42 + 0.44 * Math.abs(Math.sin(t * 1.6 + it.x * 0.012))); if (Math.sin(t * 2.6 + it.x) > 0.97) glint(it.x + 7, y - 12);
  }
  function things(st, v, t, part) {
    if (part === 0) rows(v, t);
    for (const it of st.items) {
      if (it.x < v.x - 340 || it.x > v.x + v.w + 240) continue; const y = gyAt(it.x) + 6;
      if (part === 0) {
        if (it.kind === 'ring') { ringOf(it, t); continue; }
        if (it.kind === 'low') {
          if (it.w === 'ducks') { if (it.gone && !it.off) continue; const T = it.t || 0; for (let i = 0; i < 6; i++) { const u = clamp((T - i * 0.28) / 3.4, 0, 1), yy = y - 26 + u * 58, f = it.off ? it.off * 260 : 0, X = it.x + 50 - i * 21 - u * 18 + Math.sin(t * 12 + i) * 1.5; if (u >= 1 || it.off > 1.2) continue; at(X + (it.off ? (i - 2.5) * f * 0.6 : 0), yy - Math.abs(Math.sin(t * 11 + i)) * 3 - f, () => put('dk' + (i ? 1 : 0), 0, 0, [-24, -36, 30, 6], c => J().props.duck(c, !i), 1.8), it.off ? t * 9 : 0, i ? 0.95 : 1.6); } continue; }
          if (it.gone) continue; if (it.fall) { const u = it.fallT ? L01(it.fallT / 0.6) : 0, back = it.fallT > 0.6 ? Math.sin((it.fallT - 0.6) * 22) * 0.05 * Math.max(0, 1 - (it.fallT - 0.6) * 2.6) : 0; put('foot', it.x + 66, y, [-40, -40, 40, 16], c => J().props.foot(c), 1.4); at(it.x + 60, y - 17, () => put('snag', 0, 0, [-84, -198, 84, 14], c => J().props.snag(c), 1.4), -(u * u * 0.97 + Math.abs(back)) * Math.PI / 2); continue; } if (it.w === 'fire') shine(it.x, y - 50, 80, 0.4); put(it.w, it.x, y, BOX[it.w], c => J().props[it.w](c), 1.4); if (it.w === 'fire') { for (let i = 0; i < 4; i++) A().flame(it.x - 30 + i * 20, y - 24, 0.62 + 0.14 * Math.sin(t * 6 + i), t, i + it.x); Lumen.lamp(it.x, y - 50, 130, '#ff9a4a', 0.8); }
        } else if (it.kind === 'mill') put('mill', it.x, y, [-166, -606, 166, 20], c => J().mill(c), 1.4);
        else if (it.kind === 'mud') { const X = it.x + it.w / 2, a = -Math.atan(slope(X)), e = (w, k, dy, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(X, gyAt(X) + dy, w, k, a, 0, TAU); ctx.fill(); }; e(it.w / 2 + 7, 14.4, 5, '#241a18'); e(it.w / 2, 12, 4.6, '#5a432f'); e(it.w / 2 - 30, 6.4, 2.4, '#735740'); for (let i = 0; i < 6; i++) { const u = (t * 0.8 + i * 0.37) % 1, q = it.x + 30 + ((i * 71) % (it.w - 60)); ctx.strokeStyle = 'rgba(206,182,146,' + (0.7 * (1 - u)).toFixed(2) + ')'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.ellipse(q, gyAt(q) + 3, 4 + u * 13, 1.6 + u * 4, 0, 0, TAU); ctx.stroke(); } }
        else if (it.kind === 'sling') { const a = it.arm || 0; at(it.x, y - 2, () => { ctx.scale(-1, 1); at(0, -92, () => put('spoon', 0, 0, [-86, -20, 62, 16], c => J().props.spoon(c), 1.6), 0.55 - a * 1.6); put('sling', 0, 0, [-66, -104, 90, 12], c => J().props.sling(c), 1.4); }); A().guard(it.x + 72, y - 4, { t, seed: 4, s: 1.15, face: -1, kind: 'rat', pose: a > 0.3 ? 'throw' : 'stand', spear: 0, hat: 'kettle', mood: a > 0.3 ? 'happy' : 'grim', a: '#5a4a3c', b: '#7a6a4c' }); }
        else if (it.kind === 'quin') put('post', it.x, y, [-46, -236, 46, 12], c => J().props.post(c), 1.4);
        else if (it.kind === 'over') { if (it.k === 2) put('oakn', it.x + 178, gyAt(it.x + 178) - 4, [-170, -700, 170, 20], c => M().oak(c, 0, 0, 46, 5, Object.assign({ h: 640, crown: 0 }, J().NIGHT)), 1.1); else for (const s of [-1, 1]) { const X = it.x + s * 88, Y = gyAt(X) + 2; at(X, Y, () => put('pole', 0, 0, [-24, -218, 24, 12], c => J().props.pole(c), 1.4), 0, 1); } }
        else if (it.kind === 'melon' || it.kind === 'lamp') { const Y = gyAt(it.x) - it.y, n = it.kind === 'lamp' ? 1 : 0, H1 = Math.round(gyAt(it.x + 40) - (Y - 44)); put('gib' + n + '_' + H1, it.x, Y - 44, [-16, -26, 70, H1 + 14], c => J().props.gibbet(c, H1, n), 1.4); if (it.done) { if (it.off < 2.6) J().line(it.x, Y - 42, it.x + Math.sin(it.off * 9) * 12 * Math.exp(-it.off), Y - 24, 0); continue; } const sw = Math.sin(t * 2 + it.x) * 0.1; if (n) { shine(it.x, Y, 74, 0.45); Lumen.lamp(it.x, Y, 130, '#ffb050', 0.9); } at(it.x, Y - 42, () => put(n ? 'lamp' : 'melon', 0, 34 + (n ? 0 : 8), n ? [-26, -40, 26, 26] : [-26, -40, 26, 26], c => J().props[n ? 'lamp' : 'melon'](c), 1.6), sw); }
      } else {
        if (it.kind === 'mill') { const a = it.a || 0; for (let i = 0; i < 4; i++) at(it.x, y - 274, () => put('sail', 0, 0, [-20, -20, 78, 340], c => J().sail(c), 1.3), -(a + i * TAU / 4), 0.556); at(it.x, y - 274, () => put('hub', 0, 0, [-40, -40, 40, 40], c => J().hub(c), 1.3), 0, 0.56); }
        else if (it.kind === 'over') { const by = gyAt(it.x) - 126; at(it.x, by, () => put('ov' + it.k, 0, 0, [-104, -104, 172, 32], c => J().props.over[it.k](c), 1.4), (it.k === 0 ? Math.sin(t * 3 + it.x) * 0.02 : 0) + (it.off && it.off < 1 ? Math.sin(it.off * 30) * 0.2 * (1 - it.off) : 0)); }
        else if (it.kind === 'quin') { const Y = y - 6 - it.y, u = it.off || 0, turn = it.spin === 1 ? u * 22 * Math.exp(-u * 0.9) : it.spin === -1 ? Math.min(1, u * 5) * Math.PI : 0, w = Math.cos(turn), sw = it.spin === 1 ? Math.sin(u * 20) * 0.5 : Math.sin(t * 2 + it.x) * 0.06; at(it.x, Y, () => { ctx.save(); ctx.scale(Math.abs(w) < 0.12 ? 0.12 : w, 1); put('qarm', 0, 0, [-66, -14, 66, 14], c => J().props.arm(c), 1.4); at(56, 4, () => put('qbag', 0, 34, [-20, -40, 20, 32], c => J().props.bag(c), 1.6), sw); put('qsh', -36, 2, [-40, -44, 40, 50], c => J().props.target(c), 1.6); ctx.restore(); }); if (!it.done) mark(st, it.x - 36, Y, t); }
        else if (it.kind === 'straw') { // a page pushes it along the road, and jumps for it when it is hit
          const u = it.off || 0, go = !it.done; if (u < 2.4) { const X = it.x + 104 + Math.min(1.2, u) * 60, up = u > 0 ? Math.sin(L01(u / 0.7) * Math.PI) * 34 : 0; A().guard(X, gyAt(X) + 4 - up, { t, seed: 5 + (it.id % 4), s: 1.1, face: go ? -1 : 1, pose: go ? 'run' : u < 0.7 ? 'panic' : 'run', hat: 'cap', a: '#4c6480', b: '#ddd0b2', hatCol: '#8a4a3c', mood: go ? 'happy' : 'scared' }); }
          put('cart', it.x, y, [-104, -116, 104, 8], c => J().props.cart(c), 1.4); if (it.done && !it.hit) continue; const hu = it.hit && !it.sh ? u : 0, bu = it.hit && it.sh ? u : 0; at(it.x - 4 + bu * 300, y - 60 - Math.sin(Math.min(1, bu) * 3) * 90, () => put('sman', 0, 0, [-50, -94, 50, 8], c => J().props.strawman(c), 1.4), bu ? bu * 5 : Math.sin(t * 5 + it.x) * 0.05); if (!(hu > 1.6)) at(it.x - 4 + hu * 420 + bu * 260, y - 160 - Math.sin(Math.min(1, hu) * 3) * 130 - bu * 100, () => put('shead', 0, 0, [-34, -52, 34, 28], c => J().props.strawhead(c), 1.4), hu * 14 + bu * 8 + Math.sin(t * 4 + it.x) * 0.06); if (!it.done || hu) put('ssh', it.x - 34, y - 6 - (it.sh ? 176 : 96), [-40, -44, 40, 50], c => J().props.shield(c), 1.6); if (!it.done) mark(st, it.x - 20, y - 6 - (it.sh ? 96 : 176), t); }
        else if (it.kind === 'gate' && !it.done) { if (it.barn) put('bdoor', it.x - 6, y, [-42, -380, 42, 10], c => J().props.door(c), 1.3); else put('gate', it.x, y, [-36, -212, 36, 14], c => J().props.gate(c), 1.4); mark(st, it.x - 8, y - 124, t); }
        else if ((it.kind === 'melon' || it.kind === 'lamp') && !it.done) mark(st, it.x, gyAt(it.x) - it.y, t);
      }
    }
    if (part === 1) for (const b of st.balls) { const X = st.x + b.rel, Y = gyAt(X) - b.y; ctx.strokeStyle = 'rgba(96,70,48,0.35)'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X + 16, Y - 4); ctx.lineTo(X + 46, Y - 16); ctx.stroke(); at(X, Y, () => put('ball', 0, 0, [-24, -24, 24, 24], c => J().props.ball(c), 1.6), t * 9, 1.1); mark(st, X, Y, t); }
  }
  function glint(x, y) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#fff6dc'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 1.3 : 7, a = i * TAU / 8; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill(); ctx.restore(); }
  // where to strike: brackets of brass that close in as it comes near, white when it is time
  function mark(st, x, y, t) { const [hx] = hand(st), d = x - hx - S.len; if (d > 520 || d < -60) return; const u = L01(1 - d / 420), k = d < 70 ? 1 : 0; ctx.save(); ctx.globalAlpha = 0.2 + u * 0.8; at(x, y, () => put('mark' + k, 0, 0, [-34, -34, 34, 34], c => J().props.mark(c, k), 1.7), t * 0.9, (1.9 - u * 0.9) + Math.sin(t * 10) * 0.05); ctx.restore(); }
  /* ---------- drawing: the horse and its two squires ---------- */
  function rig(st, t) {
    const p = pose(st), fall = st.state === 'fall', end = st.state === 'end' && st.sT > 2.6, bl = !fall && st.inv > 0 && Math.floor(t * 16) % 2; let hp = p; if (st.state === 'start') hp = st.sT > 1.35 ? 'rear' : 'stand'; else if (end) hp = st.sT < 3.7 ? 'rear' : 'stand'; const y0 = GY - st.alt + 5, sq = st.squash > 0 ? st.squash / 0.22 : 0;
    if (st.state !== 'fly' && !(st.state === 'mill' && !st.on)) { const gx = st.x, g = gapAt(gx) ? null : gyAt(gx) + 6; if (g != null) { ctx.fillStyle = 'rgba(10,6,16,0.32)'; ctx.beginPath(); ctx.ellipse(gx + 6, g, Math.max(34, 78 - (st.alt - h(gx)) * 0.2), 9, -Math.atan(slope(gx)), 0, TAU); ctx.fill(); } }
    ctx.save(); if (bl) ctx.globalAlpha = 0.6; if (sq > 0) { ctx.translate(st.x, y0); ctx.scale(1 + sq * 0.05, 1 - sq * 0.08); ctx.translate(-st.x, -y0); } Q().horse(st.x, y0, { s: HS, rot: st.rot, ph: st.ph, pose: hp, air: 0.8 + Math.sin(st.ph) * 0.2, t, duck: st.duck, coat: '#a9764a', mane: '#dccba6', sock: '#e6dcc4', blaze: '#e6dcc4', cloth: ['#b5593c', '#3f5f86'], rein: '#5c3626', mood: st.ch || st.inv > 0 || ['mill', 'fly'].includes(st.state) ? 'wild' : 'calm' });
    if (!fall) {
      const lift = hp === 'rear' ? 1 : 0, tilt = hp === 'rear' ? -0.55 : hp === 'kick' ? 0.42 : hp === 'skid' ? -0.44 : hp === 'gallop' ? Math.sin(st.ph) * 0.07 : 0, up = lift ? [[st.x - 2, y0 - 128], [st.x - 46, y0 - 108]] : [heroAt(st, 0), heroAt(st, 1)], mill = st.state === 'mill', fly = st.state === 'fly', [hx, hy] = hand(st), scared = st.hurtT > 0 || mill || sliding(st), cheer = end || fly && Math.sin(st.sT * 2) > 0;
      const R = st.rot + tilt * 0.8 + st.duck * 0.5; let lx = hx, ly = hy, a = angle(st), len = S.len + ext(st), bend = -st.av * 7 + (st.on ? Math.sin(st.ph) * 3 : Math.sin(t * 5) * 2); if (lift) { lx = st.x - 26; ly = y0 - 140; a = 0.62; } if (mill) { const [px, py] = sailAt(st.mill.a), dx = px + 24 - lx, dy = GY - py - 20 - ly; a = Math.atan2(-dy, dx); len = clamp(Math.hypot(dx, dy) + 34, 190, 290); bend = Math.sin(t * 7) * 8; } J().lance(lx, ly, a, len, { back: 58, bend, rings: st.strung, t, glow: st.thr > 0 ? 1 - st.thr / 0.4 : 0 });
      Lens.hero(1, up[1][0], up[1][1], { s: 1.5, face: 1, pose: mill ? 'hang' : 'sit', rot: R + (mill ? 0.1 : 0), sy: 1 - st.duck * 0.2, mood: st.stars > 0 ? 'dizzy' : cheer ? 'happy' : scared ? 'scared' : striking(st) ? 'fierce' : '', hands: mill ? undefined : cheer && !fly ? undefined : [[13 + ext(st) * 0.12, -22 - st.aim * 8], [6 + ext(st) * 0.12, -17 - st.aim * 4]] });
      const e = st.edges && G.players[0].input, pull = e && e.left && !e.right; Lens.hero(0, up[0][0], up[0][1], { s: 1.5, face: 1, pose: 'sit', rot: R + (pull ? -0.24 : st.gal ? 0.1 : 0), sy: 1 - st.duck * 0.2, mood: st.stars > 0 ? 'dizzy' : cheer ? 'happy' : scared ? 'scared' : st.kick > 0 || st.gal ? 'fierce' : '', hands: cheer ? [[19, -27 - Math.abs(Math.sin(t * 9)) * 7], [-19, -27 - Math.abs(Math.cos(t * 9)) * 7]] : [[pull ? 4 : 13, -17], [pull ? 5 : 12, -13]] });
      if (st.thr > 0 && st.thr < 0.22) { const [tx, ty] = tip(st); ctx.save(); ctx.globalAlpha = 0.5 * (1 - st.thr / 0.22); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.lineCap = 'round'; for (const q of [-15, 0, 15]) { ctx.beginPath(); ctx.moveTo(tx - 96 - Math.abs(q), ty + q); ctx.lineTo(tx - 34, ty + q * 0.6); ctx.stroke(); } ctx.restore(); }
      if (st.stars > 0) stars(up[1][0], up[1][1] - 66, t);
    }
    if (st.mud > 0.05) { const R = Brush.rng(5); ctx.globalAlpha = Math.min(1, st.mud * 1.6) * (bl ? 0.6 : 1); for (let i = 0; i < 24; i++) { const lx = R(-42, 44), ly = R(-122, -22), r = R(3, 8) * (0.5 + st.mud * 0.6); if (R() > st.mud + 0.15 || fall && ly < -80 || ly < -84 && (lx > 26 || lx < -28)) continue; const [x, y] = pt(st, lx, ly); put('mudspot' + (i % 3), x, y, [-12, -10, 12, 10], c => { const S = TPen.soft(-9, 0, -6, -6, 1, -4, 7, -7, 9, 1, 4, 6, 1, 4, -5, 7); Quill.pure = true; Quill.form(Quill.raw(c), S, ['#6d503a', '#5a422f', '#7a5c42'][i % 3], { w: 0.01 }); }, 2); } }
    ctx.restore(); ctx.globalAlpha = 1; if (fall) { const u = L01(st.sT / 0.6); for (const id of [0, 1]) { const x = st.off.x + (id ? -56 : 44), g = gapAt(x) ? gyAt(st.x) : gyAt(x); Lens.hero(id, x, K.lerp(st.off.y, g, u * u) - Math.sin(u * Math.PI) * 110, { s: 1.5, mood: 'dizzy', pose: u < 1 ? '' : 'sit', air: u < 1, rot: u < 1 ? u * 6.28 * (id ? -1 : 1) : 0, face: id ? 1 : -1 }); if (u >= 1) stars(x, g - 66, t); } }
  }
  function stars(x, y, t) { for (let i = 0; i < 4; i++) { const a = t * 5 + i * TAU / 4; J().star(x + Math.cos(a) * 20, y + Math.sin(a) * 6, 1.25, a); } }

  /* ---------- drawing: who chases, who leads, who charges ---------- */
  function foes(st, t) {
    const q = st.ch, b = st.bk, d = st.du, shade = (x, r) => { if (gapAt(x)) return; ctx.fillStyle = 'rgba(8,4,14,0.34)'; ctx.beginPath(); ctx.ellipse(x, gyAt(x) + 6, r, 9, -Math.atan(slope(x)), 0, TAU); ctx.fill(); };
    if (q) { const x = q.st === 'out' ? q.x : st.x + q.rel, y = gyAt(x) + 6; shade(x, 66); if (q.k === 'bk') { J().black(x, y, { s: HS, ph: t * 16, t, arm: 'mace', swing: q.st === 'aim' ? L01(q.t / 1.05) : 0, rot: -Math.atan(slope(x)) }); if (q.st === 'aim') tell(x + 60, y - 236, q.t / 1.05); Lumen.lamp(x + 90, y - 130, 120, '#ff5a3a', 0.6); } else { const out = q.st === 'out'; J().beast(x, y, { kind: q.k, t: q.st === 'aim' ? t * 1.4 : t, s: 1.35, pose: out ? 'dizzy' : q.slide ? 'skid' : 'run', rot: -Math.atan(slope(x)) }); if (q.st === 'aim') tell(x + 40, y - 150, q.t / 1.05); } }
    if (b) { const x = st.x + b.rel, y = gyAt(x) + 6 - (b.y || 0); shade(x, 70); const away = b.st === 'lead'; J().black(x, y, { s: HS, ph: t * 16, t, pose: b.st === 'leap' && b.said ? 'jump' : 'gallop', arm: 'mace', swing: away ? (st.items.some(i => i.fall && i.fallT && i.fallT < 0.5) ? 1 : 0.12) : 0, rot: b.y ? -0.25 + L01(b.t / 1.05) * 0.6 : -Math.atan(slope(x)), lean: b.hurt > 0 ? 0.35 : 0, nod: b.hurt > 0 ? Math.sin(t * 30) * 0.3 : 0 }); if (b.st === 'lead' && b.rel < 345 && b.hurt <= 0 && b.hits < 2) mark(st, x - 40, y - 140, t); Lumen.lamp(x + 90, y - 130, 120, '#ff5a3a', 0.6); }
    if (d && st.x > ARENA - 10) {
      const g = GY - 8; if (['come', 'last', 'pass'].includes(d.st)) { const x = st.x + d.rel, ko = d.ko > 0; shade(x, 74); J().black(x, g, { s: HS, face: -1, ph: t * 17, t, arm: d.hit || d.st === 'pass' ? 'none' : 'lance', aim: d.st === 'last' ? 0.06 : d.lo ? 0.3 : -0.06, sh: d.st === 'last' ? null : d.hit && d.sh === 0 ? null : d.sh, lean: ko ? -0.5 : 0.06, nod: ko ? Math.sin(t * 26) * 0.4 : 0 }); if (d.st === 'come' && !d.hit) mark(st, x - 34, g - (d.sh ? 106 : 186), t); if (ko) stars(x, g - 230, t); Lumen.lamp(x - 90, g - 130, 130, '#ff5a3a', 0.7); }
      else if (d.st === 'flail') { const x = st.x + d.rel, ko = d.ko > 0, [bx, by] = d.ball || [d.rel - 60, 220], X = st.x + bx, Y = g - by; shade(x, 74); const hx = x + (bx < d.rel - 40 ? -16 : 10), hy = g - 214; J().black(x, g, { s: HS, face: 1, ph: t * 16, t, arm: 'flail', hx: (hx - x) / HS + 4, hy: (hy - g) / HS + 78, lean: ko ? 0.4 : -0.04, nod: ko ? Math.sin(t * 26) * 0.4 : 0 }); if (d.c > 0) { const n = 9, dist = Math.hypot(X - hx, Y - hy), sag = Math.max(0, 60 - dist * 0.12); for (let i = 1; i < n; i++) { const u = i / n; ctx.lineWidth = 5; ctx.strokeStyle = '#241a18'; circle(K.lerp(hx, X, u), K.lerp(hy, Y, u) + Math.sin(u * 3.14) * sag, 4.6); ctx.stroke(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#98969e'; ctx.stroke(); } at(X, Y, () => put('flail', 0, 0, [-40, -40, 40, 40], c => J().flail(c), 1.3), t * 6); const T = st.gold ? 1.3 : 1; if (d.c < 0.95 * T && d.c > 0.2) arrow(st.x + 20, d.lo ? g - 24 : g - 190, d.lo, d.c / T); if (d.c > 1.4 * T && !d.hit) mark(st, X, Y, t); } if (ko) stars(x, g - 230, t); }
      if (d.off) { const u = (t - d.off) / 1.6; if (u < 1) at(st.x + 200 + u * 260, g - 200 - u * 620, () => put('flail', 0, 0, [-40, -40, 40, 40], c => J().flail(c), 1.3), t * 14); }
    }
  }
  function tell(x, y, k) { put('tell', x, y, [-20, -20, 20, 20], c => J().props.tell(c), 1.8); ctx.lineCap = 'round'; ctx.lineWidth = 3.6; ctx.strokeStyle = k > 0.55 ? '#e0583c' : '#ddb04c'; ctx.beginPath(); ctx.arc(x, y, 13.4, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke(); }
  function arrow(x, y, lo, k) { ctx.save(); ctx.globalAlpha = 0.35 + 0.5 * k; ctx.lineCap = 'round'; ctx.strokeStyle = '#d9603f'; ctx.lineWidth = 4; ctx.setLineDash([10, 11]); ctx.lineDashOffset = k * 60; ctx.beginPath(); ctx.moveTo(x + 220, lo ? y - 120 : y - 50); ctx.quadraticCurveTo(x + 110, lo ? y - 10 : y - 6, x - 30, y); ctx.stroke(); ctx.restore(); }
  function ending(st, t) {
    if (st.state !== 'end') return; const w = st.win, T = st.sT, y = gyAt(w.x) + 5; if (st.du.rel > -900) J().black(st.x + st.du.rel, GY - 8, { s: HS, face: -1, ph: t * 18, t, arm: 'none', helm: 0, far: () => 0, rot: 0 });
    if (!w.down) { Q().rogue(w.x, GY - w.y + 30, { kind: 'slim', pose: 'fly', t, s: 1.3, rot: w.a }); Q().rogue(w.x + Math.cos(w.a) * 40, GY - w.y - 10 + Math.sin(w.a) * 40, { kind: 'nick', pose: 'fly', t, s: 1.25, rot: -w.a }); }
    else { Q().rogue(w.x - 4, y, { kind: 'slim', pose: 'stun', t, s: 1.3, face: -1 }); Q().rogue(w.x + 2, y - 70 + Math.sin(t * 6) * 2, { kind: 'nick', pose: T > 5.2 ? 'wave' : 'stun', t: t + 1, s: 1.2, face: -1 }); stars(w.x, y - 148, t); at(w.x + 74, y - 16, () => put('helm', 0, 0, [-50, -52, 40, 24], c => J().helmet(c), 1.6), 0.5); }
    if (T > 3.2) { const u = ease(L01((T - 3.2) / 1.1)), x = st.x - 440 + u * 290; J().snore(x, gyAt(x) + 6 - (u < 1 ? Math.abs(Math.sin(t * 9)) * 6 : 0), t, { up: 1, yawn: T > 4.3 && T < 5.6 ? Math.sin((T - 4.3) / 1.3 * Math.PI) : 0 }); }
  }
  function front(st, v, t) {
    WAY.forEach(([a, b, k]) => { for (const [x, s] of [[a, 1], [b, -1]]) if (x > v.x - 140 && x < v.x + v.w + 140) { if (k === 2) put('bnd' + s, x, gyAt(x), [-60, -560, 60, 40], c => J().barnEnd(c, s), 1); else put('mth' + k + s, x, gyAt(x), [-130, -640, 130, 60], c => M().mouth(c, k, s), 1); } });
    if (20350 > v.x - 120 && 20350 < v.x + v.w + 120) { const x = 20376, y = gyAt(x) + 8; put('fall', x, y, [-56, -526, 56, 16], c => J().props.fall(c), 1.2); ctx.save(); ctx.strokeStyle = 'rgba(252,252,244,0.8)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; for (let i = 0; i < 12; i++) { const u = (t * 1.5 + i * 0.31) % 1, k = 0.8 + u * 0.5, X = x + (-28 + i * 5.2) * k; ctx.globalAlpha = 0.85 * Math.sin(u * Math.PI); ctx.beginPath(); ctx.moveTo(X, y - 510 + u * 440); ctx.lineTo(X, y - 460 + u * 440); ctx.stroke(); } ctx.restore(); for (let i = 0; i < 3; i++) { const u = (t * 1.1 + i / 3) % 1; ctx.save(); ctx.globalAlpha = Math.sin(u * Math.PI); at(x + (i - 1) * 5, y + 2 - u * 10, () => put('spray', 0, 0, [-68, -26, 66, 22], c => { Quill.pure = true; J().props.spray(Quill.raw(c)); }, 1.4), 0, 0.8 + u * 0.35); ctx.restore(); } }
    if (st.x > 30800 && st.x < 32300 || st.state === 'fly') { const x = LANDX + 30, y = gyAt(x) + 10, sq = st.landed ? 0.42 + 0.1 * Math.exp(-st.landed * 3) * Math.sin(st.landed * 20) : 1; at(x, y, () => { ctx.scale(1.7, 1.7 * sq); put('rick', 0, 0, [-90, -184, 90, 16], c => J().rick(c, 0, 0, 1, '#9c945e'), 1.6); }); }
    if (st.x > 37000 && st.x < 38600) { // the drawbridge goes up in front of them
      const a = 37740, b = 37950, u = L01((st.x - 37280) / 420), ya = gyAt(b) - 4; at(b + 6, ya, () => put('plk', 0, 0, [-6, -16, 226, 16], c => { c.save(); c.scale(-1, 1); c.restore(); J().props.plank(c, 214); }), Math.PI + 0.12 + u * 0.95); for (const s of [0]) { void s; put('chp', b + 40, gyAt(b + 40) + 4, [-40, -180, 40, 14], c => J().props.chainpost(c)); const ang = Math.PI + 0.12 + u * 0.95, ex = b + 6 + Math.cos(ang) * 200, ey = ya + Math.sin(ang) * 200; const cx = b + 40, cy = gyAt(b + 40) - 124, n = Math.max(4, Math.round(Math.hypot(ex - cx, ey - cy) / 12)); for (let i = 0; i <= n; i++) { const q = i / n; at(K.lerp(cx, ex, q), K.lerp(cy, ey, q) + Math.sin(q * 3.14) * 14 * (1 - u), () => put('link' + (i & 1), 0, 0, [-10, -8, 10, 8], c => J().props.link(c, i & 1), 1.8), Math.atan2(ey - cy, ex - cx)); } } void a; }
  }
  function tilt(v) { if (v.x + v.w < X4 - 40) return; loop('tilt', v, 66, 8, (c, xa) => { c.save(); c.translate(xa, GY); J().props.tilt(c); c.restore(); }, 1.3); }
  function flying(st, t) {
    for (const b of st.bits) { ctx.globalAlpha = Math.min(1, 5 - b.t); at(b.x, b.y, () => {
      const p = J().props; if (b.k === 'beam') { ctx.scale(b.s / 11, b.s / 11); put('bb' + b.seed, 0, 0, [-26, -8, 26, 8], c => A().wood(c, -22, -4, 44, 8, ['#8f6c4a', '#6b4e38', '#a5805a'][b.seed % 3], b.seed), 1.4); } else if (b.k === 'stone') { ctx.scale(b.s / 14, b.s / 14); put('bs' + b.seed, 0, 0, [-20, -20, 20, 16], c => { Quill.pure = true; QB.rock(Quill.raw(c), 0, 10, 28, { mid: '#7f8c98' }, b.seed); }, 1.4); } else if (b.k === 'mud') { ctx.scale(b.s / 8, b.s / 8); put('mudspot' + b.seed % 3, 0, 0, [-12, -10, 12, 10], c => { const S = TPen.soft(-9, 0, -6, -6, 1, -4, 7, -7, 9, 1, 4, 6, 1, 4, -5, 7); Quill.pure = true; Quill.form(Quill.raw(c), S, ['#6d503a', '#5a422f', '#7a5c42'][b.seed % 3], { w: 1 }); }, 2); } else if (b.k === 'ring') J().ringAt(0, 0, 0.8, 0.7); else if (b.k === 'shoe') put('shoe', 0, 0, [-15, -15, 15, 14], c => p.shoe(c), 2); else if (b.k === 'plate') { ctx.scale(b.s / 11, b.s / 11); put('pl' + b.seed % 3, 0, 0, [-18, -16, 18, 16], c => p.platebit(c, b.seed % 3), 1.6); } else { ctx.scale(b.s / 12, b.s / 12); const k = b.k === 'splint0' ? 0 : 1; put('spl' + k, 0, 0, [-22, -8, 22, 8], c => p.splint(c, k), 1.6); }
    }, b.a); } ctx.globalAlpha = 1; void t;
  }
  const shoe = (c, r) => J().props.shoe(c, r);
  function draw(st) { Quill.bare(() => drawAll(st)); } // (what moves is drawn as it is; all that has ink on it is a kept picture)
  function drawAll(st) {
    const t = st.clock; Lens.flow(st.camX, st.camY); Lens.layer(1, st.camX, st.camY, v => { behind(st, v, t); road(st, v, t); things(st, v, t, 0); if (st.k === 4) { foes(st, t); tilt(v); } else foes(st, t); ending(st, t); things(st, v, t, 1); rig(st, t); front(st, v, t); flying(st, t); if (st.x > 30500) Lumen.lamp(st.x + 30, GY - st.alt - 110, 330, '#ffe6c0', 0.28); });
    if (st.state !== 'fly') Lens.layer(1.4, st.camX, st.camY, v => { const w = 1500; for (let i = Math.floor((v.x - 330) / w); i * w < v.x + v.w; i++) { const x = i * w + 420 + (((i * 137) % 300) + 300) % 300, wx = (x - 330) / 1.4 + 330, k = kind(wx); if (i < 0 || k > 1 || wx > CLIFF - 300 && wx < 31400 || WAY.some(q => wx > q[0] - 260 && wx < q[1] + 200)) continue; put('fr' + k + (i % 2), x, 700 - h(wx), [-60, -400, 380, 60], c => J().front(c, k, i % 2), 0.7); } }, 1);
    weather(st, t);
  }
  function weather(st, t) {
    const k = scn(st, st.camX + 545), way = WAY.some(q => st.x + 200 > q[0] && st.x + 200 < q[1]); ctx.save(); ctx.lineCap = 'round';
    if (k === 1) { const r = 1; ctx.beginPath(); { let x0 = -60; for (const [a, b] of WAY) { const xa = Lens.sx(a - st.camX), xb = Lens.sx(b - st.camX); if (xb < -60 || xa > W + 60) continue; ctx.rect(x0, -60, xa - x0, H + 120); x0 = xb; } ctx.rect(x0, -60, W + 120 - x0, H + 120); } ctx.clip(); for (let i = 0; i < 120; i++) { const q = (i * 0.618) % 1, sp = 900 + q * 700, x = ((i * 97 - t * (200 + st.v * (0.6 + q * 0.6))) % 1100 + 1100) % 1100 - 60, y = (i * 53 + t * sp) % 620 - 40, l = 16 + q * 24; ctx.strokeStyle = 'rgba(214,228,220,' + (r * (0.12 + q * 0.24)).toFixed(2) + ')'; ctx.lineWidth = 0.9 + q * 1.3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - l * 0.4, y + l); ctx.stroke(); } }
    else if (k !== 3 && !way) for (let i = 0; i < 26; i++) { const q = (i * 0.618) % 1, x = ((i * 113 - t * (40 + st.v * (0.4 + q))) % 1080 + 1080) % 1080 - 50, y = k === 4 ? 520 - ((i * 47 + t * (24 + q * 40)) % 540) : ((i * 71 + t * (16 + q * 26)) % 600) - 20 + Math.sin(t * 2 + i) * 14; ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 2 + i); ctx.fillStyle = k === 0 ? ['#ffffff', '#ffe0b8', '#ffd0d8'][i % 3] : k === 2 ? ['#ffe07a', '#fff3b0', '#e8b84a'][i % 3] : ['#ff9a4a', '#ffd76a', '#ff6a3a'][i % 3]; ctx.beginPath(); ctx.ellipse(x, y, k === 4 ? 2 : 3 + q * 2.4, k === 4 ? 2 : 1.6, t + i, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
    const f = L01((st.v - 300) / 60) * (st.state === 'go' || st.state === 'fly' ? 1 : 0); if (f > 0) for (let i = 0; i < 14; i++) { const q = (i * 0.618) % 1, x = 1150 - ((t * (1300 + q * 900) + i * 233) % 1500), y = 30 + ((i * 71) % 440); ctx.strokeStyle = 'rgba(255,255,255,' + (f * (0.07 + q * 0.11)).toFixed(3) + ')'; ctx.lineWidth = 1 + q * 1.8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 100 + q * 150, y); ctx.stroke(); }
    if (st.white > 0) { ctx.globalAlpha = Math.min(1, st.white); const n = scn(st, 0) === 3; ctx.fillStyle = n ? '#aebfca' : '#f4f0e6'; ctx.fillRect(-60, -60, W + 120, H + 120); ctx.globalAlpha = Math.min(1, st.white * 0.9); for (let i = 0; i < 9; i++) { const x = ((i * 233 - t * 900) % 1500 + 1500) % 1500 - 270, y = 60 + (i * 97) % 480; put('puff' + (n ? 1 : 0) + (i % 2), x, y, [-230, -130, 230, 120], c => { Quill.pure = true; QB.cloud(Quill.raw(c), 0, 60, 360, n ? { lite: '#c6d2d8', mid: '#93a8b6', dark: '#62788c' } : { lite: '#fffaf0', mid: '#e2e4de', dark: '#aebac2' }, i % 2 + 3); }, 0.9); } } ctx.restore();
  }

  /* ---------- HUD ---------- */
  const icRing = c => J().ringAt(0, 0, 0.5, 0.9, c), icShoe = c => shoe(c, 8.4), icBoar = c => A().crestShield(c, 0, 0, 8.6, '#35313c', '#a5303a', 'boar');
  function hud(st) {
    Lens.time(st.waiting); HUD.count(0, icRing, st.rings, RINGS); HUD.count(1, icShoe, Math.max(0, st.shoes), S.shoes + (st.gold ? 4 : 0)); const d = st.du; if (d && st.x > ARENA) HUD.count(2, icBoar, st.state === 'end' ? 0 : 4 - d.n, 4); if (st.waiting) HUD.say(K.BREAK, 0.4); if (st.msg && st.msg.gold) K.drawMsg(st, st.msg, W);
    const X = x => Lens.sx(x - st.camX), Y = y => Lens.sy(y - st.camY), out = st.state === 'fall' ? L01((st.sT - 0.86) / 0.36) : 0, k = Math.max(ease(st.irisIn), ease(out)); if (k > 0) Lens.iris(k, X(st.x + 10), Y(GY - st.alt - 90));
    if (st.state === 'mill' && st.sT > 1.2) { const [cx, cy] = [X(HUB[0]), Y(GY - HUB[1])], r = (SR + 26) * Lens.z, a = L(st.mill.a), hot = a > ARC[0] && a < ARC[1] && st.mill.a > TAU; ctx.save(); ctx.lineCap = 'round'; for (const [w, col] of [[15, 'rgba(16,12,20,0.6)'], [8, hot ? '#ffffff' : '#ffd34a']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI / 2 - ARC[1], Math.PI / 2 - ARC[0]); ctx.stroke(); } const q = a => [cx + Math.sin(a) * r, cy + Math.cos(a) * r], [tx, ty] = q(st.mill.a), u = 0.5 + 0.5 * Math.sin(st.clock * 9); ctx.fillStyle = 'rgba(16,12,20,0.7)'; circle(tx, ty, 13); ctx.fill(); ctx.fillStyle = hot ? '#ffffff' : '#ffd34a'; circle(tx, ty, 8 + u * 2); ctx.fill(); const [gx, gy] = q((ARC[0] + ARC[1]) / 2 + 0.02); for (let i = 0; i < 3; i++) { const v = (st.clock * 1.4 + i / 3) % 1; ctx.globalAlpha = Math.sin(v * Math.PI) * (hot ? 1 : 0.8); ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 5; ctx.beginPath(); const X = gx + 22 + v * 54, Y = gy - 8 - v * 26; ctx.moveTo(X - 9, Y - 7); ctx.lineTo(X + 5, Y - 2); ctx.lineTo(X - 5, Y + 9); ctx.stroke(); } ctx.restore(); }
    if (st.waiting || k > 0.3 || G.introT > 0) return; const P = plan(st), p = P.p, o = P.o, i0 = G.players[0].input, i1 = G.players[1].input, say = (id, w, s, up = 84) => { const [x, y] = heroAt(st, id); A().prompt(st, id, x + (id ? -26 : 26), y - up, w, s); };
    if (st.state === 'mill') { if (st.mill.a > 4.2) for (const id of [0, 1]) if (!st.mill.hop[id]) say(id, 'act', cpuSolo() ? 'Let go in the gold!' : id ? 'let go!' : 'In the gold,', id ? 84 : 124); return; } if (st.state !== 'go') return;
    if (p.why === 'both') { if (d.rel < 900) for (const id of [0, 1]) if (!d.hop[id]) say(id, 'act', 'Now!'); return; }
    if (p.kick || st.ch && st.ch.st === 'aim') say(0, 'act', 'Kick!'); else if (p.low) say(0, 'down', 'Duck'); else if (p.soon && p.why === 'jump' && st.on) say(0, 'jump', p.wide ? 'Hold!' : ''); else if (p.slow && !i0.left) say(0, 'left', 'Wait'); else if (st.x < 1100 && !i0.right && st.x > 260) say(0, 'right', 'Gallop');
    if (o.b) { if (o.why === 'hit' && o.soon) say(1, 'act', 'Thrust!'); else if (o.dir && !(i1.up || i1.down) && (o.why === 'hit' ? o.b.t < 1.2 && Math.abs(o.b.Y - 0) > 0 && Math.abs(o.diff) > 0.09 : st.k === 0 && st.x < 4000 && Math.abs(o.diff) > 0.12)) say(1, o.dir > 0 ? 'up' : 'down', st.k === 0 ? 'Aim' : ''); }
  }

  MODES.tandemjoust = {
    S, plan, heroAt, CP, PART, RINGS, LIST, gaps, tip,
    medals: { bronze: 'Ride to the tournament and beat the Black Knight', goals: [{ key: 'time', gold: S.goldT, silver: S.silverT }, { key: 'hurt', gold: 4, silver: 12, text: n => 'Lose ' + n + ' horseshoes at most', gap: (v, n) => Math.ceil(v - n) + ' fewer horseshoes lost' }, { key: 'rings', gold: Math.round(RINGS * 0.7), silver: 80, more: true, text: n => 'At least ' + n + ' of the ' + RINGS + ' rings', gap: (v, n) => Math.ceil(n - v) + ' more rings' }] },
    medalValues() { const st = G.mst; return { hurt: st.stats.hurt, rings: st.rings }; },
    music() { const st = G.mst; if (!st || !st.items) return null; return { song: st.state === 'start' || st.state === 'end' ? 'medieval' : st.k === 4 || st.k === 3 && (st.ch || st.bk) ? 'joustnight' : st.k === 1 ? 'joustmud' : st.k === 3 ? 'joustnight' : 'joustride' }; },
    setup(st, L) {
      st.stats = { jumps: 0, cleared: 0, ducked: 0, hits: 0, kicks: 0, balls: 0, dodged: 0, hurt: 0, falls2: 0, helps: 0, mill: 0, why: [], roomT: [] };
      st.rings = 0; st.inT = [G.time, G.time]; st.personT = G.time; st.clock = 0; st.T = 0; for (const row of L.grid) row.fill('.'); room(st, L.def, 0);
    },
    room(k, L) { const st = G.mst; st.inT = [G.time, G.time]; st.personT = G.time; for (const row of L.grid) row.fill('.'); room(st, L.def, k); },
    step(dt) { tick(G.mst, dt); },
    backdrop() { const st = G.mst; return st.items ? backdrop(st) : false; },
    draw() { const st = G.mst; if (!st.items) return; draw(st); K.hide(st); },
    // for the painters in the background: the whole ride once, stretch by stretch (a part of the list for every 2800 px of road), with
    // everybody they meet and everything that can break
    pictureRoom() { const st = G.mst; return st && st.x > 0 ? Math.floor((st.x + 500) / 2800) : 0; },
    pictures() {
      const st = G.mst; if (!st.items) return;
      K.scout(st, () => { st.camX = st.x - 330; st.camY = -h(st.x + 90); if (st.state === 'fly') st.camY = -(st.alt - 70); backdrop(st); draw(st); }, see => {
        const go = { state: 'go', sT: 0, v: 300, items: st.items.map(it => Object.assign({}, it, it.fall ? { fallT: 1 } : {})), ch: null, bk: null, bits: [], balls: [], white: 0, strung: 11 }, some = (n, f) => Array.from({ length: n }, (_, i) => f(i)), at = (x, o, z = 0.84) => see(Object.assign({}, go, { x, alt: h(x), on: true, ph: x * 0.013, clock: x * 0.0011 }, o), z), D = o => Object.assign({ n: 0, st: 'come', t: 0.5, rel: 420, hit: false, ko: 0, sh: 0, hop: [0, 0] }, o);
        for (let i = 0; i < 16; i++) { const o = { ph: i / 16 * TAU, clock: 1 + i * 0.083 }; at(700 + i, Object.assign({ duck: i & 1, mud: 1, bits: some(64, n => ({ k: ['beam', 'stone', 'mud', 'shoe', 'ring', 'plate', 'splint0', 'splint1'][n >> 3 & 7], seed: n % 6, x: 760, y: gyAt(760) - 90, a: 0, s: 12, t: 0 })) }, o)); for (const d of [{ sh: 0 }, { sh: 1 }, { sh: 0, hit: true, ko: 1 }, { st: 'flail', c: 1, ball: [340, 220] }, { st: 'last' }, { st: 'pass', hit: true }]) at(ARENA + 700, Object.assign({ k: 4, du: D(d), items: [{ kind: 'low', w: 'fire', x: ARENA + 900, id: 9000 }] }, o)); }
        for (const T of [0.2, 1, 1.6]) for (const s of ['start', 'fall']) at(200, { state: s, sT: T, off: { x: 240, y: 60, vx: 0 } });
        for (let x = 200; x < X4 + 5000; x += 480) at(x, { k: x > X4 ? 4 : st.k }); for (const it of st.items) if (it.fall) at(it.x - 300, { items: go.items.map(q => Object.assign({}, q, q.fall ? { fallT: 0.2 } : {})) });
        for (const it of st.items) if (it.k && it.hp) for (let i = 0; i < 10; i++) for (const s of ['run', 'aim', 'out']) at(it.x + i * 8, { ch: { k: it.k, hp: 2, rel: -180, st: s, t: 0.5, x: it.x - 100, slide: i & 1 }, clock: i * 0.11 });
        for (const it of st.items) if (['quin', 'straw', 'melon', 'lamp', 'gate', 'sling'].includes(it.kind)) for (const off of [0.1, 0.5]) at(it.x - 260, { items: go.items.map(q => (q.x === it.x ? Object.assign({}, q, { done: true, hit: 1, off, spin: off < 0.3 ? 1 : -1, arm: 1 }) : q)), balls: it.kind === 'sling' ? [{ rel: 300, y: 120, T: 1, r0: 500, t: 0 }] : [] });
        for (const s of ['lead', 'leap']) for (let i = 0; i < 4; i++) at(33000 + i * 9, { k: 3, bk: { rel: 300, st: s, t: 0.4 + i * 0.2, hurt: i & 1 ? 0.5 : 0, hits: 0, said: 1, y: i * 20 }, clock: i * 0.13 });
        at(MILL, { state: 'mill', mill: { a: 1, w: 0.35, hop: [false, false], from: [MILL, h(MILL)] }, on: false }); for (const T of [1, 3, 4.6]) at(LANDX - 300, { state: 'fly', fly: { t: T, from: [MILL, 400] }, alt: 500, white: 1, on: false });
        for (const T of [1, 3, 4.8, 6]) for (const down of [0, 1]) at(ARENA + 700, { k: 4, state: 'end', sT: T, du: D({ st: 'pass', rel: 300 }), win: { x: ARENA + 1100, y: 200, vx: 0, vy: 0, a: 1, down }, fw: [] });
      }, 'x');
    },
    drawTop() { K.unhide(G.mst); },
    hud() { const st = G.mst; if (st.items) hud(st); },
    stats() {
      const st = G.mst, s = st.stats; if (!s) return [];
      const out = [{ label: 'Rings on the lance', value: st.rings + ' of ' + RINGS }, { label: 'Horseshoes lost', value: String(s.hurt) }, { label: 'Fair hits', value: String(s.hits) }];
      out.push('Jumps cleared: ' + s.cleared + '. Kicks that landed: ' + s.kicks + '. Falls: ' + s.falls2 + '. The Black Knight was two small bandits in one big suit.'); const hl = K.helpLine(s.helps); if (hl) out.push(hl); return out;
    },
  };

  /* ---------- the level ---------- */
  TOURNEY.defs.tandemjoust = {
    drawn: true, loadScene: 'w37camp', name: 'Tandem Joust Run', world: 36, kind: 'team', mode: 'tandemjoust', outfit: 'squires', ownStep: true, ownHUD: true, noFalls: true, roomWord: 'Stretch', flowRooms: true, noTiles: true, recordName: 'Tandem Joust Run 2',
    theme: { look: { day: 1, dayCol: '#fffaf2', rays: 0, haze: 0, soft: 0.1, shadow: 0.34, rim: 0.32, bevel: 0.2, deep: 0.06, bloom: 0.26, vignette: 0.16, shadowTint: '#241a3a', lightTint: '#fff0d8', sat: 1.1, contrast: 1.05 } },
    jobs: {
      rider: { title: 'Rider', act: 'kick', legend: '<kbd>D</kbd> gallop <kbd>A</kbd> rein in <kbd>W</kbd> jump, hold to go far <kbd>S</kbd> duck',
        howTo: ['Jump, duck and keep the horse running.', 'The horse kicks whoever comes from behind.'] },
      lance: { title: 'Lance', act: 'thrust', legend: '<kbd>W</kbd><kbd>S</kbd> aim the lance',
        howTo: ['Spear the rings with the point.', 'Thrust at shields and straw knights.'] },
    },
    job: ['rider', 'lance'],
    tip: 'The knight overslept. Ride to the tournament for him.',
    howTo: ['Every knock costs a horseshoe. Lose all five and you fall off.'],
    act: { label: 'kick' },
    map: K.stubMap(),
    rooms: [
      { title: 'The Practice Field', sub: 'He won\'t wake up' },
      { title: 'The Muddy Mile', sub: 'Something snorts behind you' },
      { title: 'Windmill Hill', sub: 'They are only windmills' },
      { title: 'The Black Knight\'s Wood', sub: 'You are not alone' },
      { title: 'The Night Lists', sub: 'One joust for the cup' },
    ],
  };

  /* ---------- what they wear: the kitchen's best armour, much too big ---------- */
  defineOutfitPart('squirePlate', { draw(c, o, k) { // a breastplate that hangs to the knees, a tabard under it
    const g = c.g; g.save(); ofBodyClip(g); g.fillStyle = k(o.cloth || '#b8303a', c); g.fillRect(-14, -8, 28, 12); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#fff2d8' : k(o.cloth || '#b8303a', c); g.beginPath(); g.moveTo(-13 + i * 6.6, -3); g.lineTo(-6.4 + i * 6.6, -3); g.lineTo(-9.7 + i * 6.6, 2.4); g.fill(); } g.restore();
    g.beginPath(); g.moveTo(-10.4, -14.6); g.quadraticCurveTo(0, -12, 10.4, -14.6); g.quadraticCurveTo(13.6, -8, 10.6, -2.6); g.quadraticCurveTo(0, 0.4, -10.6, -2.6); g.quadraticCurveTo(-13.6, -8, -10.4, -14.6); g.closePath(); const m = g.createLinearGradient(-12, 0, 12, 0); m.addColorStop(0, '#6a7688'); m.addColorStop(0.35, '#eef3f8'); m.addColorStop(0.62, '#a8b4c4'); m.addColorStop(1, '#586476'); ofFillStroke(g, m, OF_INK, 1.1); g.strokeStyle = 'rgba(60,70,90,0.7)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(0, -13); g.lineTo(0, -1); g.stroke(); g.fillStyle = '#e8c05a'; for (const s of [-1, 1]) for (const y of [-12, -4.4]) { ofCircle(g, s * 8.4, y, 0.9); g.fill(); } if (o.dent) { g.strokeStyle = 'rgba(60,70,90,0.8)'; g.beginPath(); g.arc(4.6, -7.6, 2, 0.4, 4); g.stroke(); }
  } });
  defineOutfitPart('potHelm', { layer: 'head', lift: 7, draw(c) { // a cooking pot, its handle out to the side, a spoon for a plume
    const g = c.g; g.save(); g.rotate(-0.05); g.strokeStyle = OF_INK; g.lineWidth = 4.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-9, -29); g.lineTo(-20, -32); g.stroke(); g.strokeStyle = '#7a4a2a'; g.lineWidth = 2.4; g.stroke(); g.beginPath(); g.moveTo(-10.6, -24); g.lineTo(-9.8, -36); g.quadraticCurveTo(0, -38.6, 9.8, -36); g.lineTo(10.6, -24); g.quadraticCurveTo(0, -21.4, -10.6, -24); g.closePath(); const m = g.createLinearGradient(-10, 0, 10, 0); m.addColorStop(0, '#3e424c'); m.addColorStop(0.36, '#a9adb2'); m.addColorStop(0.68, '#6e737c'); m.addColorStop(1, '#2f323b'); ofFillStroke(g, m, OF_INK, 1.2); g.fillStyle = 'rgba(255,240,214,0.6)'; g.fillRect(-5, -35, 2, 10); g.beginPath(); g.moveTo(-11.8, -25.4); g.quadraticCurveTo(0, -22, 11.8, -25.4); g.lineTo(11.8, -22.6); g.quadraticCurveTo(0, -19.2, -11.8, -22.6); g.closePath(); ofFillStroke(g, '#8b9098', OF_INK, 1); g.strokeStyle = 'rgba(30,30,38,0.55)'; g.lineWidth = 0.8; g.beginPath(); for (const [x, y] of [[-8, -25.4], [-6.6, -27.6], [5.4, -26], [7.4, -28.2], [2.6, -25.6]]) { g.moveTo(x, y); g.lineTo(x + 0.8, y - 3.4); } g.stroke(); g.restore();   // (soot from the fire)
  } });
  defineOutfitPart('greatHelm', { layer: 'head', lift: 5, draw(c) { // a knight's helm with the visor up, a blue plume
    const g = c.g; g.beginPath(); g.moveTo(-2, -36); g.quadraticCurveTo(-6, -48, -18, -46); g.quadraticCurveTo(-24, -40, -20, -33); g.quadraticCurveTo(-16, -39, -8, -33); g.closePath(); ofFillStroke(g, '#3d659f', OF_INK, 1.1); g.strokeStyle = '#a8d0ff'; g.lineWidth = 1; g.beginPath(); g.moveTo(-5, -36); g.quadraticCurveTo(-10, -44, -18, -42); g.stroke(); const m = g.createLinearGradient(-11, 0, 11, 0); m.addColorStop(0, '#5a667a'); m.addColorStop(0.4, '#f2f6fa'); m.addColorStop(0.7, '#a0acbe'); m.addColorStop(1, '#4a566a'); g.beginPath(); g.moveTo(-11.4, -20); g.bezierCurveTo(-13, -40, 13, -40, 11.4, -20); g.lineTo(8.6, -19); g.quadraticCurveTo(8.6, -26.6, 0, -26.8); g.quadraticCurveTo(-8.6, -26.6, -8.6, -19); g.closePath(); ofFillStroke(g, m, OF_INK, 1.2); g.beginPath(); g.moveTo(-10.4, -28); g.quadraticCurveTo(0, -24, 10.4, -28); g.lineTo(13.4, -34.6); g.quadraticCurveTo(0, -31, -9, -34.6); g.closePath(); ofFillStroke(g, '#c2ccd8', OF_INK, 1); g.strokeStyle = OF_INK; g.lineWidth = 1; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-2 + i * 4, -31.6); g.lineTo(-1.4 + i * 4, -28); g.stroke(); } g.fillStyle = '#e8c05a'; for (const s of [-1, 1]) { ofCircle(g, s * 10.6, -27, 1.5); g.fill(); }
  } });
  defineOutfit('squires', { pip: [['squirePlate', { cloth: '#b8303a', dent: 1 }], ['potHelm', {}]], bo: [['squirePlate', { cloth: '#2f5fa8' }], ['greatHelm', {}]] });

  /* ---------- music ---------- */
  SONGS.joustride = {
    bpm: 156, vol: 0.21, root: 60, scale: 'major', form: ['A', 'A', 'B', 'A'], inst: { lead: 'flute', lead2: 'brass', bass: 'bass', comp: 'pluck' }, oct: { lead: 1, lead2: 0 },
    bass: '0 . 0 2 . 0 2 .', comp: 'x . x x . x . x', drums: { k: 'x..x..x.', t: 'x.xx.xx.', j: 'x.x.x.x.', s: '....x..x' },
    sec: { A: { ch: [0, 4, 5, 3], lead: ['2 . 2 3 4 - 2 .', '4 . 4 3 2 - 1 .', '0 . 2 . 4 . 7 6', '5 . 4 3 2 - . .'], lead2: ['0 - - . 2 - - .', '1 - - . 4 - - .', '2 - - . 4 - - .', '3 - - . 0 - . .'] }, B: { ch: [3, 0, 1, 4], lead: ['5 . 7 . 9 . 7 5', '4 . 7 . 4 . 2 .', '3 4 5 . 8 . 5 .', '6 - 5 4 4 - . .'] } },
  };
  SONGS.joustmud = {
    bpm: 148, vol: 0.34, root: 53, scale: 'minor', form: ['A', 'A', 'B', 'A'], inst: { lead: 'brass', lead2: 'flute', bass: 'sawbass', comp: 'pluck' }, oct: { lead: 1, lead2: 1 },
    bass: '0 . . 0 2 . 0 .', comp: '. x . x . x . x', drums: { k: 'x..xx...', t: 'x.xx.x.x', s: '..x...x.' },
    sec: { A: { ch: [0, 0, 3, 4], lead: ['0 . 0 2 . 0 4 .', '4 3 2 . 0 . -1 .', '3 . 3 5 . 3 7 .', '6 5 4 . 4 - . .'], lead2: ['. . 7 . . . 7 .', '. . 7 . . . 9 .', '. . 7 . . . 5 .', '8 . . . 6 . . .'] }, B: { ch: [5, 3, 6, 4], lead: ['7 - 7 5 . 5 7 .', '5 - 5 3 . 3 5 .', '6 - 6 8 . 6 4 .', '4 . 6 . 8 - . .'] } },
  };
  SONGS.joustnight = {
    bpm: 172, vol: 0.28, root: 50, scale: 'minor', form: ['A', 'A', 'B', 'A'], inst: { lead: 'brass', lead2: 'flute', bass: 'sawbass', comp: 'pluck' }, oct: { lead: 1, lead2: 1 },
    bass: '0 0 . 0 0 . 0 0', comp: 'x . x x . x . x', drums: { k: 'x.x.x.x.', t: 'xx.xxx.x', s: '..x...x.', j: 'x...x...' },
    sec: { A: { ch: [0, 5, 6, 0], lead: ['0 - 4 - 3 2 0 .', '5 - 7 - 5 4 2 .', '6 - 8 - 6 5 4 .', '4 3 2 1 0 - . .'], lead2: ['7 . 7 . 9 . 7 .', '9 . 9 . 7 . 9 .', '8 . 8 . 6 . 8 .', '7 . 9 . 7 . . .'] }, B: { ch: [3, 0, 5, 4], lead: ['7 7 . 5 7 - 10 -', '9 9 . 7 9 - 7 -', '9 . 7 . 5 . 7 .', '8 - 6 - 4 - . .'] } },
  };

  /* ---------- sounds ---------- */
  const X = Sfx.extra, N = (s, d, type, f, vol, o) => s.noise(d, Object.assign({ type, f, vol }, o || {})), def = (n, fn) => { X['tandemjoust' + n] = fn; };
  def('Trumpet', function () { [392, 392, 523, 659, 784].forEach((f, i) => { this.tone(f, i === 4 ? 0.5 : 0.1, 'sawtooth', 0.045, null, i * 0.11); this.tone(f * 2, i === 4 ? 0.5 : 0.1, 'square', 0.012, null, i * 0.11); }); });
  def('Snore', function () { N(this, 0.9, 'lowpass', 260, 0.12); this.tone(74, 0.9, 'sawtooth', 0.03, 58); this.tone(900, 0.5, 'sine', 0.012, 1400, 1); });
  def('Yawn', function () { this.tone(320, 1.1, 'triangle', 0.05, 190); this.tone(480, 1.1, 'sine', 0.02, 260); });
  def('Bolt', function () { N(this, 0.7, 'lowpass', 900, 0.2); for (let k = 0; k < 7; k++) this.tone(110, 0.06, 'sine', 0.1, 60, k * 0.09); });
  def('Hoof', function (p) { const f = 92 + Math.random() * 18; this.tone(f * (p || 1), 0.05, 'sine', 0.06, 52); N(this, 0.03, 'bandpass', 900 + Math.random() * 300, 0.035, { q: 1.6 }); this.tone(f, 0.05, 'sine', 0.045, 52, 0.08); N(this, 0.03, 'bandpass', 700, 0.025, { q: 1.6, delay: 0.08 }); });
  def('Hup', function () { this.tone(200, 0.2, 'triangle', 0.055, 420); N(this, 0.26, 'bandpass', 700, 0.06, { q: 1 }); });
  def('Land', function () { this.tone(110, 0.1, 'sine', 0.12, 50); N(this, 0.08, 'lowpass', 1000, 0.12); });
  def('Kick', function () { N(this, 0.16, 'bandpass', 620, 0.09, { q: 1.2 }); this.tone(260, 0.12, 'triangle', 0.04, 420); });
  def('Thwack', function () { this.tone(150, 0.2, 'triangle', 0.13, 48); N(this, 0.12, 'lowpass', 1800, 0.24); this.tone(620, 0.1, 'square', 0.02, 220, 0.03); });
  def('Thrust', function () { N(this, 0.15, 'bandpass', 1300, 0.09, { q: 1 }); this.tone(420, 0.1, 'triangle', 0.03, 720); });
  def('Ring', function (p) { this.tone(1180 * (p || 1), 0.12, 'sine', 0.045); this.tone(1770 * (p || 1), 0.16, 'sine', 0.024, null, 0.02); });
  def('Clang', function () { this.tone(1150, 0.22, 'square', 0.026, 900); this.tone(1730, 0.3, 'sine', 0.034, 1500); N(this, 0.05, 'highpass', 2600, 0.12); });
  def('Crack', function () { N(this, 0.09, 'highpass', 1500, 0.2); N(this, 0.2, 'lowpass', 1900, 0.2, { delay: 0.02 }); this.tone(230, 0.14, 'triangle', 0.09, 70); });
  def('Crash', function () { N(this, 0.3, 'lowpass', 2300, 0.24); N(this, 0.14, 'bandpass', 900, 0.16, { q: 1, delay: 0.05 }); this.tone(120, 0.24, 'triangle', 0.09, 44); });
  def('Bonk', function () { this.tone(480, 0.1, 'triangle', 0.09, 180); this.tone(960, 0.14, 'sine', 0.03, 720, 0.02); });
  def('Oof', function () { this.tone(290, 0.14, 'triangle', 0.055, 130); this.tone(820, 0.1, 'square', 0.012, 500, 0.04); });
  def('Boom', function () { this.tone(72, 0.5, 'sine', 0.17, 32); N(this, 0.45, 'lowpass', 520, 0.24); });
  def('Splash', function () { N(this, 0.5, 'lowpass', 1500, 0.2); N(this, 0.4, 'highpass', 2200, 0.06, { delay: 0.06 }); this.tone(240, 0.2, 'sine', 0.05, 90); });
  def('Splat', function () { N(this, 0.16, 'lowpass', 900, 0.24); this.tone(210, 0.14, 'triangle', 0.07, 70); });
  def('Slide', function () { N(this, 0.26, 'bandpass', 420, 0.09, { q: 0.8 }); });
  def('Sling', function () { this.tone(140, 0.16, 'triangle', 0.07, 320); N(this, 0.3, 'bandpass', 640, 0.07, { q: 1, delay: 0.05 }); });
  def('Moo', function () { this.tone(150, 0.6, 'sawtooth', 0.05, 112); this.tone(226, 0.55, 'triangle', 0.04, 160, 0.03); });
  def('Baa', function () { for (let i = 0; i < 5; i++) this.tone(430 - i * 8, 0.09, 'sawtooth', 0.026, 380, i * 0.09); });
  def('Snort', function () { N(this, 0.22, 'bandpass', 520, 0.16, { q: 0.8 }); N(this, 0.2, 'bandpass', 420, 0.12, { q: 0.8, delay: 0.2 }); });
  def('Growl', function () { this.tone(86, 0.6, 'sawtooth', 0.06, 60); this.tone(130, 0.5, 'square', 0.02, 84, 0.05); });
  def('Horn', function () { this.tone(110, 0.8, 'sawtooth', 0.05, 116); this.tone(165, 0.75, 'sawtooth', 0.03, 170, 0.05); this.tone(82, 0.8, 'triangle', 0.05); });
  def('Whinny2', function () { for (let i = 0; i < 9; i++) this.tone(980 - i * 62 + (i % 2) * 120, 0.06, 'sawtooth', 0.026, null, i * 0.05); });
  def('Hook', function () { this.tone(520, 0.12, 'square', 0.03, 260); N(this, 0.3, 'lowpass', 1500, 0.2); this.tone(96, 0.5, 'sawtooth', 0.04, 140, 0.1); });
  def('Creak', function () { this.tone(210, 0.3, 'sawtooth', 0.016, 260); this.tone(330, 0.2, 'sawtooth', 0.01, 290, 0.12); });
  def('Grip', function () { this.tone(660, 0.08, 'triangle', 0.05, 990); this.tone(990, 0.12, 'sine', 0.03, null, 0.06); });
  def('Tick', function () { this.tone(700, 0.05, 'triangle', 0.03, 500); });
  def('Flight', function () { N(this, 1.1, 'bandpass', 700, 0.13, { q: 0.8 }); [392, 523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.035, null, i * 0.08)); });
  def('Cloud', function () { N(this, 0.9, 'lowpass', 1100, 0.14); });
  def('Poof', function () { N(this, 0.4, 'lowpass', 1300, 0.26); this.tone(260, 0.2, 'triangle', 0.08, 110); });
  def('Lamp', function () { [1320, 1760, 2200].forEach((f, i) => this.tone(f, 0.12, 'sine', 0.03, null, i * 0.04)); N(this, 0.12, 'highpass', 2400, 0.08); });
  def('Chop', function () { this.tone(190, 0.08, 'triangle', 0.09, 80); N(this, 0.08, 'bandpass', 1300, 0.12, { q: 1 }); this.tone(300, 0.5, 'sawtooth', 0.014, 120, 0.1); });
  def('Quack', function () { [0, 0.1, 0.22].forEach((d, i) => this.tone(420 + i * 40, 0.09, 'sawtooth', 0.03, 300, d)); });
  def('Swing', function () { N(this, 0.36, 'bandpass', 380, 0.16, { q: 0.9 }); this.tone(90, 0.36, 'triangle', 0.05, 180); });
  def('Whoosh', function () { N(this, 0.26, 'bandpass', 900, 0.1, { q: 0.9 }); });
  def('Check', function () { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.045, null, i * 0.07)); });
  def('Win', function () { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => { this.tone(f, 0.4, 'sawtooth', 0.03, null, 0.2 + i * 0.09); this.tone(f / 2, 0.4, 'triangle', 0.03, null, 0.2 + i * 0.09); }); });
  def('Firework', function () { N(this, 0.22, 'lowpass', 700, 0.1); for (let k = 0; k < 4; k++) N(this, 0.03, 'highpass', 3000, 0.04, { delay: 0.1 + k * 0.05 }); });
})();
