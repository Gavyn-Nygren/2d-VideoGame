/* Pip & Bo - Level 37-1 Runaway Royal Carriage (team, World 37 Medieval Tournament). Rebuilt December 2026: one wild ride. */
'use strict';

/* ===== 37-1 Runaway Royal Carriage (mode 'royalcarriage', team, scrolls right by itself) =====
   A trumpet spooks the four horses of the golden coach, with the King still inside. One road from the market to the tournament:
   the town in the morning, the King's forest, Thunder Pass in a storm, a bridge that falls apart at sunset. Land and props are
   painted by js/levels/world37/realm-art.js, horses, coach, King and bandits by ride-art.js. World x to the right, GY - h(x) = road.
   st.x = the middle of the coach's wheels. The whole train is laid out from there (px): baggage wagon -293..-97, roof -97..97 (146 high),
   box seat to 142, rear pair of horses at 215, lead pair at 335 (their chest is what meets things: LEAD = 345).
   FIXED JOBS for the whole level:
   PIP, THE DRIVER (on the box): ▶ gallop, ◀ rein in, ▲ the horses jump: the jump runs through the train like a wave (it stands still
     over the road: lift(st, x)). Action = the whip: geese, trip ropes, bandits on horseback, up to 330 px ahead.
   BO, THE ROOF GUARD: ◀ ▶ run, ▲ jump, ▼ duck, action = whack with the King's pillow. Runs on the wagon, the roof, the horses' backs.
     Falling between them = dragged behind for a second, then back on the roof.
   ON THE ROAD low things and gaps (jump; wide gaps need a gallop), 'cart' (slower than you: rein in till it turns off), 'geese' 'rope'
     (whip), 'over' (a sign, a branch, a rock: Bo ducks), 'skim' (a line at roof height: Bo jumps), ribbons.
   BANDITS nick (small: one whack; pulls the King's beard after 2.6 s), moll (a pot lid in front: jump her slam, or let the coach's own
     jump stagger her; 2 whacks), slim (sits on a lead horse and brakes), rider (on a black horse beside the team: the whip), fox (the
     chief, on the bridge: jump his dash, whack him while he is dizzy, 3 times).
   SET PIECES the portcullis (gallop, and Bo ducks under it), the lead pair breaks loose (Pip gallops to catch up, Bo hooks them on from the
     rear horses), lightning sets the wagon of royal fireworks alight (Bo whacks it off its hook), the bridge falls behind them, the last
     leap (both press), both rein in before the cake.
   THE KING'S COURAGE five crowns. A crash or a bandit's prank costs one; two come back at every checkpoint. None left: the coach tips over
     and starts again from the last checkpoint (1.3 s, a round shutter). After two times in one part: gold wheels (9 crowns).
   MEDAL: time, crowns lost, ribbons. IDLE: 12 s without a person pressing anything = a break.
   MODES.royalcarriage.plan(st) says what each job should do now; the prompts and the computer's brain read it. */
(() => {
  const K = TOURNEY, TAU = Math.PI * 2, A = () => TOURNEY.art, Q = () => TOURNEY.ride, M = () => TOURNEY.realm, GY = 436;
  const S = { cruise: 262, fast: 345, slow: 176, jumpH: 76, hang: 0.72, whipR: 330, whipCd: 0.6, run: 226, jv: 470, g: 1250, whack: 54, prank: 3.1, crowns: 5, outT: 1.05, idleWait: 12, goldT: 176, silverT: 230 };
  const LEAD = 345, ROOF = 146, BACK = 80, PART = [0, 9400, 19700, 29900], GATE = 8800, WAY = [[GATE - 92, 9420, 0], [19050, 19760, 1], [28980, 29640, 1]], LIP = 38300, BANK = 38770, CAKE = BANK + 1290;
  const CP = [{ x: 0, k: 0 }, { x: 4650, k: 0 }, { x: 9560, k: 1 }, { x: 13420, k: 1 }, { x: 19860, k: 2 }, { x: 24300, k: 2 }, { x: 27350, k: 2 }, { x: 30060, k: 3 }, { x: 34300, k: 3 }];
  const EV = { gate: GATE - 1230, loose: 13800, looseEnd: 17000, bolt: 24700, boltEnd: 27200, fox: 31100, foxEnd: 37000 };
  const rnd = (a, b) => a + Math.random() * (b - a), L01 = u => clamp(u, 0, 1), ease = u => u * u * (3 - 2 * u);

  /* ---------- the road ---------- */
  const KN = [[-1500, 0], [2600, 0], [3500, 22], [5200, 0], [6600, 26], [8300, 8], [9500, 8], [10700, 70], [11900, 30], [13300, 96], [15000, 60], [16900, 120], [18300, 84], [19700, 110], [21300, 210], [22600, 176], [24200, 280], [26600, 250], [28000, 330], [29300, 320], [29700, 318], [LIP - 360, 318], [LIP, 372], [BANK, 330], [BANK + 700, 318], [BANK + 4000, 318]];
  const raw = x => { let i = 1; while (i < KN.length - 1 && x > KN[i][0]) i++; const [a, b] = [KN[i - 1], KN[i]]; return a[1] + (b[1] - a[1]) * L01((x - a[0]) / (b[0] - a[0])); };
  const HT = []; for (let x = -1400; x <= BANK + 3400; x += 10) { let s = 0, n = 0; const w = x > LIP - 60 && x < BANK + 90 ? 0 : 90; for (let q = -w; q <= w; q += 30) { s += raw(x + q); n++; } HT.push(s / n); }
  const h = x => { const q = clamp((x + 1400) / 10, 0, HT.length - 2), i = Math.floor(q); return HT[i] + (HT[i + 1] - HT[i]) * (q - i); };
  const slope = x => (h(x + 24) - h(x - 24)) / 48, gyAt = x => GY - h(x), kind = x => (x < 9420 ? 0 : x < 19760 ? 1 : x < 29700 ? 2 : x < BANK - 60 ? 3 : 4);

  /* ---------- what is on it ---------- */
  const LOW = { crates: [28, 34], cabbages: [44, 26], planks: [40, 30], pane: [40, 40], log: [46, 30], hedge: [44, 38], wall: [34, 30], rock: [34, 32] }; // half width, how high the horses must be
  function script() {
    const L = [], add = (x, k, o) => L.push(Object.assign({ x, kind: k, done: false }, o || {})), low = (x, w, o) => { add(x, 'low', Object.assign({ w }, o || {})); }, rib = (x, y) => add(x, 'rib', { y });
    const arc = x => [-52, 0, 52].forEach((d, i) => rib(x + d, i === 1 ? 172 : 158)), top = (x, n = 3) => { for (let i = 0; i < n; i++) rib(x + i * 46, 190); }, hop = x => { rib(x - 34, 236); rib(x + 12, 250); };
    const gap = (x, w) => add(x, 'gap', { w }), over = (x, k) => add(x, 'over', { k }), skim = x => add(x, 'skim'), who = (at, k, o) => add(at, 'who', Object.assign({ k }, o || {}));
    // 1 the town
    low(1000, 'crates'); arc(1000); over(1420, 0); low(1900, 'cabbages'); who(1500, 'nick', { on: -20, from: 'top' }); add(2620, 'geese'); skim(2560); hop(2560); low(3250, 'planks'); arc(3250); over(3320, 0); who(2900, 'nick', { on: -210, from: 'back' });
    low(3950, 'pane'); arc(3950); add(4700, 'cart', { v: 172, until: 4.4 }); top(4560); over(5000, 0); who(4760, 'nick', { on: 40, from: 'top' }); low(6050, 'crates'); add(6640, 'geese'); who(5650, 'moll', { on: 50 }); low(7150, 'cabbages'); arc(7150); low(7700, 'planks'); top(7900); over(8060, 0); over(GATE + 20, 4);
    // 2 the forest
    low(10000, 'log'); arc(10000); over(10250, 1); who(9850, 'nick', { on: 30, from: 'top' }); add(10900, 'rope'); who(10650, 'slim'); low(11500, 'hedge'); arc(11500); over(11900, 1); add(12180, 'rider'); low(12650, 'log'); who(12050, 'nick', { on: -20, from: 'top' }); who(12250, 'nick', { on: -220, from: 'back' }); top(12900); over(13250, 1);
    [14900, 15040, 15180, 15900, 16040, 16180].forEach(x => rib(x, 128)); low(17500, 'hedge'); add(17900, 'rope'); who(17200, 'nick', { on: 40, from: 'top' }); over(18060, 1); low(18500, 'log'); arc(18500);
    // 3 the pass
    low(20350, 'rock', { fall: 1 }); arc(20350); over(20700, 2); who(20150, 'moll', { on: -40 }); gap(21100, 104); arc(21152); add(21650, 'rider'); low(22150, 'rock', { fall: 1 }); skim(22350); hop(22350); gap(22800, 104); who(22250, 'nick', { on: 40, from: 'top' }); who(22330, 'slim'); over(23250, 2); low(23500, 'wall'); arc(23500); gap(24050, 168);
    low(25700, 'rock', { fall: 1 }); low(26450, 'wall'); gap(27800, 168); arc(27884); top(27480); over(28080, 2); who(27450, 'nick', { on: -30, from: 'top' }); low(28400, 'rock', { fall: 1 }); add(28500, 'rider'); over(28640, 2); low(28900, 'rock', { fall: 1 });
    // 4 the bridge
    gap(30500, 104); arc(30552); over(30900, 3); add(31500, 'rider'); gap(31900, 104); low(32600, 'planks'); skim(32450); gap(33200, 168); arc(33284); over(33700, 3); gap(34750, 104); low(35250, 'crates'); skim(35500); hop(35500); gap(35850, 168); arc(35934); over(36250, 3); low(36500, 'planks'); gap(37100, 104); arc(37152); top(37500);
    [0.3, 0.5, 0.7].forEach(u => rib(LIP + u * (BANK - LIP), 250));
    return L.sort((a, b) => a.x - b.x);
  }
  const RIBS = script().filter(i => i.kind === 'rib').length, gaps = script().filter(i => i.kind === 'gap').map(i => [i.x, i.x + i.w]), inGap = x => gaps.find(q => x > q[0] && x < q[1]);

  /* ---------- a stretch begins ---------- */
  function room(st, def, k) {
    const on = st.items && Math.abs(st.x - PART[k]) < 300 && k > 0; st.k = k; st.rc = { bad: 0 }; st.gold = false; st.goldUsed = false; K.fx(st); words(st);
    if (!on) { st.got = new Set(); st.ribs = st.ribs || 0; st.cp = CP.findIndex(c => c.k === k); fresh(st, CP[st.cp].x); place(st); frame(st, 0, true); if (k === 0) { st.state = 'start'; Lens.cut(1.34, 690, 316); } }
    st.irisIn = 0;
  }
  function fresh(st, from) { st.items = script(); for (const it of st.items) { it.x0 = it.x; if (it.x < from + (it.kind === 'who' ? 0 : 420)) it.done = it.gone = true; if (it.kind === 'rib' && st.got.has(it.x + ',' + it.y)) it.done = it.gone = true; } }
  function place(st) {
    const c = CP[st.cp]; Object.assign(st, { x: c.x, v: c.x ? S.cruise * 0.8 : 0, crowns: S.crowns + (st.gold ? 4 : 0), jumps: [], bad: [], bits: st.bits || [], state: 'go', sT: 0, whip: 0, whipCd: 0, roll: st.roll || 0, gal: st.gal || 0, loose: null, tilt: 0, bump: 0, bumpV: 0, hop: {}, slowT: 0, gate: c.x < GATE ? { t: -1 } : null, wag: { on: c.x < EV.boltEnd - 10, fire: 0, hp: 3, rel: -215, y: 0, a: 0 }, fuse: null, fox: null, foxDone: c.x >= EV.foxEnd, king: 0 });
    st.bo = { x: -10, y: ROOF, vy: 0, g: true, face: 1, act: 0, cd: 0, duck: false, out: 0, vx: 0 }; G.slow = 1; st.prevIn = [{}, {}]; st.evDone = { loose: c.x > EV.loose, bolt: c.x > EV.bolt };
  }
  const words = st => { const w = ['whip', st.loose && st.loose.gap < 40 ? 'hook' : 'whack']; if (st.x > LIP - 420) w[0] = w[1] = 'jump'; if (w.join() === st.lastW) return; st.lastW = w.join(); K.actLabels(w, w[0]); setActWords(w); };

  /* ---------- the tick ---------- */
  function tick(st, dt) {
    if (!st.items) return;
    K.track(st); st.waiting = st.state === 'go' && K.idle(st, dt, S.idleWait); st.clock += dt; if (!st.waiting) st.sT += dt; st.irisIn = Math.max(0, st.irisIn - dt * 1.9);
    const P = G.players, edge = (id, k) => { const i = P[id].input, on = k === 'jump' ? (i.jump || i.up || P[id].pendingJump) : i[k], was = st.prevIn[id][k]; st.prevIn[id][k] = !!on; return on && !was; };
    st.edges = [0, 1].map(id => ({ jump: edge(id, 'jump'), down: edge(id, 'down'), act: P[id].pendingAct || edge(id, 'act') }));
    if (G.introT <= 0 && !st.waiting) {
      if (st.state === 'start') startStep(st, dt); else if (st.state === 'go') { st.T += dt; drive(st, dt); if (st.state === 'go') { road(st, dt); events(st, dt); } guard(st, dt); bandits(st, dt); }
      else if (st.state === 'leap') { drive(st, dt); guard(st, dt); leapStep(st, dt); } else if (st.state === 'haul') haulStep(st, dt); else if (st.state === 'end') endStep(st, dt); else if (st.state === 'tip') tipStep(st, dt);
    }
    for (const p of P) { p.pendingJump = false; p.pendingAct = false; }
    words(st); K.tickFx(st, dt); bits(st, dt); frame(st, dt); mirror(st);
    if (st.state === 'go' && st.k < 3 && st.x >= PART[st.k + 1] - 4) nextRoom();
  }
  function startStep(st, dt) { // the trumpet, the horses rear, off they go
    const t = st.sT, on = (n, at, fn) => { if (t >= at && !st[n]) { st[n] = true; fn(); } }; st.gal += dt * 2;
    on('s1', 0.25, () => { Sfx.play('royalcarriageTrumpet'); }); on('s2', 0.85, () => { Sfx.play('tourneyWhinny'); Sfx.play('royalcarriageKing'); Lens.kick(5, 0); }); on('s3', 1.75, () => { st.state = 'go'; st.sT = 0; st.v = 130; Sfx.play('royalcarriageBolt'); Lens.kick(-12, 0); rumble(0, 0.6, 220); rumble(1, 0.6, 220); A().fx(st, 250, gyAt(250), (X, Y) => FX.dust(X, Y, -1, 22)); st.vault = 1; });
  }

  /* ---------- Pip: the reins, the jump, the whip ---------- */
  const lift = (st, x) => { let y = 0; for (const j of st.jumps) if (x > j.x0 && x < j.x0 + j.len) { const u = (x - j.x0) / j.len; y = Math.max(y, 4 * u * (1 - u) * j.H); } return y; };
  const leadX = st => st.x + LEAD + (st.loose ? st.loose.gap : 0), jumpLen = st => Math.max(136, st.v * S.hang);
  // the part of a leap that is high enough for a thing on the road (0 to 1)
  const upTo = need => 0.5 + 0.5 * Math.sqrt(Math.max(0, 1 - need / S.jumpH));
  // how long a leap from here must be to clear the next thing ahead: whoever jumps early leaps farther, up to a third (a half over a hole)
  function leapFor(st, n) { const from = leadX(st) - 6; return n.kind === 'gap' ? n.x + n.w + 16 - from : (n.x - from) / upTo(LOW[n.w][1] - 3); }
  const nextOf = st => st.items.find(it => !it.done && (it.kind === 'low' || it.kind === 'gap') && it.x > leadX(st) - 14 && it.x < leadX(st) + 420);
  const stretch = n => (n.kind === 'gap' ? 1.5 : 1.34);
  function drive(st, dt) {
    const i = G.players[0].input, e = st.edges[0], cart = st.items.find(it => it.kind === 'cart' && it.on && !it.gone), slim = st.bad.some(b => b.k === 'slim' && b.st === 'work'); if (st.whip > 0) st.whip -= dt; if (st.whipCd > 0) st.whipCd -= dt; st.reined = !!i.left && st.state === 'go'; st.fast = !!i.right && !st.reined;
    let goal = st.state === 'leap' ? S.fast : st.reined ? S.slow : st.fast ? S.fast : S.cruise; if (slim) goal *= 0.72; if (st.stag > 0) { st.stag -= dt; goal *= 0.6; } st.v = approach(st.v, goal, (st.v > goal ? 260 : 210) * dt); st.x += st.v * dt; st.roll += st.v * dt; const was = st.gal; st.gal += dt * (6 + st.v * 0.028); if (Math.floor(was / Math.PI) !== Math.floor(st.gal / Math.PI) && !st.quietHoof) Sfx.play('royalcarriageHoof', st.v / 262);
    if (st.v > 90 && Math.random() < dt * st.v / 22) { const x = st.x + [-60, 70, 215, 335][Math.random() * 4 | 0]; if (!inGap(x) && lift(st, x) < 4 && (x < LIP || x > BANK)) A().fx(st, x - 20, gyAt(x) + 4, (X, Y) => FX.dust(X, Y, -1, 2, ['rgba(200,190,185,0.5)', 'rgba(190,160,110,0.6)', 'rgba(150,170,200,0.4)', 'rgba(255,205,150,0.45)', 'rgba(240,200,130,0.6)'][kind(x)])); }
    if (st.state === 'go' && e.jump && !st.jumps.some(j => leadX(st) < j.x0 + j.len + 6)) { const l0 = jumpLen(st), n = nextOf(st), far = n ? leapFor(st, n) : 0, len = far > l0 && far <= l0 * stretch(n) + 4 ? far : l0; st.jumps.push({ x0: leadX(st) - 6, len, H: S.jumpH, own: true }); st.stats.jumps++; Sfx.play('royalcarriageJump'); A().fx(st, leadX(st) - 20, gyAt(leadX(st)), (X, Y) => FX.dust(X, Y, -1, 8)); }
    for (const j of st.jumps) { const end = j.x0 + j.len; if (!j.l1 && leadX(st) - 10 > end) { j.l1 = true; Sfx.play('royalcarriageLand'); land(st, end, 5); } if (!j.l2 && st.x + 60 > end) { j.l2 = true; st.bumpV = 130; Lens.kick(0, 7); rumble(0, 0.35, 90); rumble(1, 0.35, 90); Sfx.play('royalcarriageThud'); land(st, end - 20, 12); if (j.own) shake(st); } }
    st.jumps = st.jumps.filter(j => st.x - 330 < j.x0 + j.len); st.bumpV += (-st.bump * 210 - st.bumpV * 9) * dt; st.bump += st.bumpV * dt; if (st.king > 0) st.king -= dt;
    if (st.state === 'go' && e.act && st.whipCd <= 0 && st.x < LIP - 720) crack(st);
    for (const it of st.items) if (it.kind === 'rib' && !it.done && it.y > 150 && it.y < 180 && leadX(st) - 26 > it.x) { it.done = true; if (lift(st, it.x) > 26) take(st, it); } void cart;
  }
  const land = (st, x, n) => A().fx(st, x, gyAt(x) + 4, (X, Y) => FX.dust(X, Y, 0, n, 'rgba(225,205,180,0.6)'));
  function shake(st) { for (const b of st.bad) if (b.k === 'moll' && ['walk', 'slam'].includes(b.st)) { b.st = 'open'; b.t = 0; b.on2 = 1.0; A().fx(st, st.x + b.x, spotY(st, b.x, b.y) - 70, (X, Y) => FX.word('Whoa!', X, Y, '#ffe9a0', 18)); } }
  function take(st, it) { it.done = it.took = true; const key = it.x + ',' + it.y; if (st.got.has(key)) return; st.got.add(key); st.ribs++; Sfx.play('tourneyPop', 1 + (st.ribs % 8) * 0.05); A().fx(st, it.x, gyAt(it.x) - it.y, (X, Y) => { FX.glint(X, Y, '#ffe9a0', 16); FX.sparks(X, Y, 7, '#ff8a80'); }); }
  function crack(st) {
    st.whip = 0.3; st.whipCd = S.whipCd; Sfx.play('royalcarriageWhip'); rumble(0, 0.3, 60); const lx = leadX(st), far = lx + S.whipR; let hit = null;
    const r = st.bad.find(b => b.k === 'rider' && ['in', 'work'].includes(b.st) && b.x > 130 && b.x < LEAD + S.whipR); if (r) { hit = [st.x + r.x, gyAt(st.x + r.x) - 100]; r.st = 'off'; r.t = 0; r.vx = -40; r.vy = -360; r.a = 0; st.stats.bandits++; word(st, hit[0], hit[1] - 20, 'Crack!'); hitStop(0.05); Sfx.play('royalcarriageBonk'); Sfx.play('tourneyWhinny'); }
    else { const it = st.items.find(q => (q.kind === 'geese' || q.kind === 'rope') && !q.done && q.x > lx - 40 && q.x < far); if (it) { it.done = true; it.off = 0.001; st.stats.whips++; hit = [it.x, gyAt(it.x) - 40]; if (it.kind === 'geese') Sfx.play('royalcarriageHonk'); else { Sfx.play('royalcarriageSnap'); word(st, it.x, gyAt(it.x) - 80, 'Snap!'); } } }
    st.whipAt = hit || [Math.min(far, lx + 190), gyAt(lx + 190) - 96]; A().fx(st, st.whipAt[0], st.whipAt[1], (X, Y) => { FX.glint(X, Y, '#fff6d0', hit ? 26 : 14); FX.sparks(X, Y, hit ? 14 : 5, '#ffe9a0'); });
  }
  const word = (st, x, y, s, col = '#ffe9a0', size = 21) => A().fx(st, x, y, (X, Y) => FX.word(s, X, Y, col, size));

  /* ---------- what the road does ---------- */
  function road(st, dt) {
    const lx = leadX(st);
    for (const it of st.items) {
      if (it.off) it.off += dt; if (it.kind === 'cart') { cart(st, it, dt); continue; } if (it.kind === 'who') { if (!it.done && st.x >= it.x) { it.done = true; enter(st, it); } continue; }
      if (it.kind === 'rider') { if (!it.done && lx >= it.x - 420) { it.done = true; st.bad.push({ k: 'rider', x: LEAD + 640, y: 0, st: 'in', t: 0, seed: it.x }); Sfx.play('royalcarriageHey'); } continue; }
      if (it.fall && !it.fallT && it.x - lx < 660) { it.fallT = 0.001; Sfx.play('royalcarriageRock'); } if (it.fallT && it.fallT < 2) { const w = it.fallT; it.fallT += dt; if (w < 0.85 && it.fallT >= 0.85) { Sfx.play('royalcarriageBoom'); Lens.kick(0, 8); A().fx(st, it.x, gyAt(it.x), (X, Y) => { FX.hit(X, Y - 10, { k: 1, dir: -1.57 }); FX.dust(X, Y, 0, 14); FX.shards(X, Y - 8, 12, ['#7c869c', '#4a5166'], 300); }); } }
      if (it.done) continue;
      if (it.kind === 'low' && lx + 22 >= it.x) { it.done = true; if (lift(st, it.x) >= LOW[it.w][1] - 6) { st.stats.cleared++; if (it.w === 'pane') { it.phew = 1; word(st, it.x, gyAt(it.x) - 96, 'Phew!', '#d9f4ff', 19); } } else crash(st, it); }
      else if (it.kind === 'gap' && lx + 6 >= it.x) { it.done = true; const a = lift(st, it.x + 8), b = st.jumps.some(j => j.own && j.x0 < it.x + 14 && j.x0 + j.len > it.x + it.w - 10); if (a > 2 && b) st.stats.cleared++; else plunge(st, it); }
      else if (it.kind === 'geese' && lx + 20 >= it.x) { it.done = true; it.off = 0.001; if (lift(st, it.x) < 22) { Sfx.play('royalcarriageHonk'); st.stag = 0.9; hurt(st, it.x, 'geese'); } }
      else if (it.kind === 'rope' && lx + 20 >= it.x) { it.done = true; it.off = 0.001; if (lift(st, it.x) < 58) { st.stag = 1.1; hurt(st, it.x, 'rope'); } }
      else if (it.kind === 'over' || it.kind === 'skim') overhead(st, it);
      else if (it.kind === 'rib' && !(it.y > 150 && it.y < 180)) { const b = st.bo, bx = st.x + b.x, y = b.y; if (it.x > st.x - 300 && it.x < st.x + 420) { const on = b.out <= 0 && Math.abs(bx - it.x) < 34, dy = it.y - (y + 40); if (on && Math.abs(dy) < (it.y < 150 ? 60 : 38)) take(st, it); else if (b.out <= 0 && it.y > 180 && it.y < 200 && Math.abs(bx - it.x) < 90 && b.y >= ROOF - 4 && b.y < ROOF + 30 && !b.duck) take(st, it); } else if (it.x < st.x - 300) it.done = true; }
    }
    const c = CP[st.cp + 1]; if (c && c.k === st.k && st.x >= c.x || c && c.k > st.k && st.x >= c.x - 160 && st.k === c.k) checkpoint(st);
    if (st.x + 425 >= LIP && st.state === 'go') { const both = st.hop[0] && st.hop[1]; st.state = 'leap'; st.sT = 0; st.leap = { both }; st.jumps.push({ x0: LIP - 24, len: BANK - LIP + 74, H: both ? 210 : 150 }); Sfx.play('royalcarriageFlight'); Sfx.play('tourneyWhinny'); st.bad = []; if (both) word(st, LIP - 60, gyAt(LIP) - 230, 'FLY!', '#ffe9a0', 36); }
    else if (st.x > LIP - 1000) for (const id of [0, 1]) if (st.edges[id].act && !st.hop[id]) { st.hop[id] = true; Sfx.play('royalcarriageGrip'); const [x, y] = heroAt(st, id); A().fx(st, x, y - 40, (X, Y) => FX.glint(X, Y, PCOL[id], 18)); }
  }
  function cart(st, it, dt) { // slower than you: rein in until it turns off the road
    if (it.gone) return; if (!it.on) { if (leadX(st) > it.x - 700) { it.on = true; it.t = 0; Sfx.play('royalcarriageHey'); } else return; }
    it.t += dt; if (it.away) { it.away += dt; it.x += it.v * 0.5 * dt; if (it.away > 1.6) it.gone = true; return; } it.x += it.v * dt; const d = it.x - 80 - leadX(st) - 24; if (d < 330) it.near = (it.near || 0) + dt;
    if (it.near > it.until * 0.55 || it.t > 9) { it.away = 0.001; it.done = true; Sfx.play('tourneyRattle'); return; } if (d < 0) { it.done = it.gone = true; crash(st, it, 'cart'); }
  }
  function crash(st, it, w = it.w) {
    it.gone = true; const y = gyAt(it.x), cols = { crates: ['#c08a4e', '#8a5a32', '#e2bc80'], cabbages: ['#7ab04a', '#e0662a', '#c23a34'], planks: ['#a8703e', '#c2323c', '#fff4d8'], pane: ['#d8f4ff', '#a8d8ee', '#ffffff'], log: ['#7a5430', '#b88a50'], hedge: ['#5a8a34', '#7ab04a'], wall: ['#a8a0b0', '#7a7484'], rock: ['#66728c', '#8a96b0'], cart: ['#ffe28a', '#e8b84a', '#a8762a'] }[w];
    st.stats.crashes++; st.stag = 0.7; hitStop(0.06); Lens.kick(12, 3); Sfx.play(w === 'pane' ? 'royalcarriageGlass' : 'royalcarriageCrash'); A().fx(st, it.x, y - 26, (X, Y) => { FX.hit(X, Y, { k: 1.1, dir: -0.4 }); FX.shards(X, Y, 22, cols, 440); if (w === 'cart' || w === 'hedge') FX.leaves(X, Y, 26, cols); }); for (let i = 0; i < 7; i++) bit(st, w === 'cabbages' ? 'cab' : w === 'rock' || w === 'wall' ? 'stone' : w === 'pane' || w === 'hedge' ? 'none' : 'beam', it.x + rnd(-30, 30), y - rnd(10, 60), rnd(200, 520), rnd(-460, -160), rnd(8, 14)); hurt(st, it.x, 'crash');
  }
  function plunge(st, it) { // into the hole: the wheels bang over its far lip
    st.stats.crashes++; st.stag = 0.7; st.jumps.push({ x0: it.x - 8, len: it.w + 26, H: 26 }); Sfx.play('royalcarriageCrash'); Lens.kick(6, 14); hitStop(0.08); const x = it.x + it.w; for (let i = 0; i < 9; i++) bit(st, kind(x) === 3 ? 'beam' : 'stone', x + rnd(-20, 20), gyAt(x) - 6, rnd(60, 380), rnd(-420, -120), rnd(7, 14)); A().fx(st, x, gyAt(x) - 8, (X, Y) => { FX.hit(X, Y, { k: 1.2, dir: -1 }); FX.dust(X, Y, 0, 14); }); hurt(st, x, 'hole');
  }
  const KING = ['Eek!', 'My crown!', 'Careful!', 'Mummy!', 'Oh dear!'];
  function hurt(st, x) {
    if (st.state === 'tip') return; st.crowns--; st.stats.hurt++; st.hurtT = 0.6; st.king = 1.4; st.bumpV = 190; rumble(0, 0.6, 180); rumble(1, 0.6, 180); Sfx.play('royalcarriageKing'); const y = spotY(st, 0, ROOF); bit(st, 'crown', st.x + 4, y + 40, rnd(-150, -60), rnd(-420, -300), 1); word(st, st.x - 6, y + 30, KING[st.stats.hurt % KING.length], '#ffd9d0', 20); void x; if (st.crowns <= 0) tipped(st);
  }
  function tipped(st) { // over it goes: again from the last checkpoint
    st.state = 'tip'; st.sT = 0; st.stats.tips++; G.slow = 1; Sfx.play('royalcarriageCrash'); Sfx.play('royalcarriageBoom'); hitStop(0.12); Lens.kick(0, 18); for (let i = 0; i < 16; i++) bit(st, i % 3 ? 'beam' : 'cab', st.x + rnd(-90, 90), gyAt(st.x) - rnd(20, 140), rnd(-60, 460), rnd(-480, -120), rnd(8, 15)); A().fx(st, st.x, gyAt(st.x) - 60, (X, Y) => { FX.boom(X, Y, 0.8); FX.dust(X, Y + 50, 0, 26); FX.leaves(X, Y, 30, ['#ffffff', '#ffe8e0', '#f6ead0']); });
    if (++st.rc.bad >= 2 && !st.gold) { st.gold = true; K.goldHelp(st, 'Gold wheels! The King is braver now'); }
  }
  function tipStep(st, dt) { st.v = Math.max(0, st.v - 420 * dt); st.x += st.v * dt * 0.7; if (st.sT > 1.25) { fresh(st, CP[st.cp].x); place(st); st.irisIn = 1; frame(st, 0, true); } }
  function checkpoint(st) { st.cp++; const max = S.crowns + (st.gold ? 4 : 0); st.crowns = Math.min(max, st.crowns + 2); st.mend = 1; st.rc.bad = 0; Sfx.play('royalcarriageCheck'); A().fx(st, st.x, spotY(st, 0, ROOF) - 10, (X, Y) => { FX.glint(X, Y, '#ffe9a0', 22); FX.sparks(X, Y, 16, '#ffd76a'); }); word(st, st.x, spotY(st, 0, ROOF) - 80, 'Courage!', '#ffe9a0', 20); }

  /* ---------- Bo on the wagon, the roof, the horses' backs ---------- */
  const surfs = st => { const g = st.loose ? st.loose.gap : 0, L = [[-97, 97, ROOF], [97, 144, 84], [178, 254, BACK], [298 + g, 374 + g, BACK]]; if (st.wag.on) L.push([-296, -97, 82]); return L; };
  const under = (st, x) => surfs(st).find(s => x > s[0] - 6 && x < s[1] + 6 && (x >= s[0] && x <= s[1])) || surfs(st).find(s => x > s[0] - 6 && x < s[1] + 6);
  function guard(st, dt) {
    const b = st.bo, i = G.players[1].input, e = st.edges[1]; if (b.act > 0) b.act -= dt; if (b.cd > 0) b.cd -= dt; if (b.inv > 0) b.inv -= dt; b.vx = 0; b.hook = false;
    if (b.out > 0) { b.out -= dt; if (b.out <= 0) { b.x = b.back || -20; b.y = ROOF + 60; b.vy = 0; b.g = false; b.inv = 0.7; Sfx.play('royalcarriageHop'); } return; }
    const L = st.loose, near = L && !L.home && b.g && b.x > 176 && b.x < 262; b.duck = !!i.down && b.g; if (near && L.gap < 40 && i.act) { b.hook = true; b.face = 1; b.duck = false; }
    const dir = b.over && !b.g ? b.over : b.hook || b.duck ? 0 : (i.right ? 1 : 0) - (i.left ? 1 : 0); if (dir) b.face = dir; const x0 = b.x; b.x = clamp(b.x + dir * S.run * dt, st.wag.on ? -286 : -106, 366 + (L ? L.gap : 0)); if (L && L.gap > 34 && b.g && x0 <= 246 && b.x > 246) b.x = 246; /* (nobody rides off the end of a horse) */ b.vx = dir * S.run;
    if (b.y < ROOF - 8) { if (x0 <= -97 && b.x > -106) b.x = Math.max(-106, x0 - 1.6); if (x0 >= 97 && b.x < 106) b.x = Math.min(106, x0 + 1.6); } // the coach's own walls (and off its edge: beside it, never into it)
    if (e.jump && b.g && !b.duck) { b.vy = S.jv; b.g = false; Sfx.play('royalcarriageHop'); }
    if (b.g) { b.over = 0; const a = dir && under(st, x0), n = a && (dir > 0 ? b.x > a[1] - 5 : b.x < a[0] + 5) && surfs(st).find(q => (dir > 0 ? q[0] - a[1] : a[0] - q[1]) > 1 && (dir > 0 ? q[0] - a[1] : a[0] - q[1]) < 52); if (n) { b.over = dir; b.vy = 265; b.g = false; Sfx.play('royalcarriageHop'); } } // from the box to a horse, from horse to horse: a hop of his own accord
    const s = under(st, b.x); if (b.g) { if (!s || Math.abs(s[2] - b.y) > 4) { if (s && s[2] < b.y || !s) b.g = false; else b.y = s[2]; } }
    if (!b.g) { const y0 = b.y; b.vy -= S.g * dt; b.y += b.vy * dt; if (b.vy <= 0 && s && b.y <= s[2] && y0 >= s[2] - 8) { b.y = s[2]; b.g = true; b.vy = 0; Sfx.play('royalcarriageStep'); } if (b.y < 26) knock(st, 'fall'); }
    if (e.act && b.cd <= 0 && !near && b.out <= 0 && !b.duck && st.x < LIP - 1000) whack(st, b); if (b.out > 0) return; if (Math.abs(b.vx) > 1 && b.g) { const f = Math.floor(st.clock * 7); if (f !== b.f) { b.f = f; Sfx.play('royalcarriageStep'); } }
  }
  function knock(st, why, dir = -1) {
    const b = st.bo; if (b.out > 0 || b.inv > 0) return; const x = st.x + b.x, y = spotY(st, b.x, b.y); b.out = S.outT; b.why = why; b.kx = b.x; b.ky = b.y; b.kd = dir; b.back = clamp(b.x, -60, 60); st.stats.tumbles++; rumble(1, 0.7, 200); Sfx.play(why === 'fall' ? 'royalcarriageDrag' : 'royalcarriageBonk'); Sfx.play('royalcarriageOof'); if (why !== 'fall') { hitStop(0.05); A().fx(st, x, y - 30, (X, Y) => { FX.hit(X, Y, { k: 0.8 }); feather(X, Y, 10); }); }
  }
  const feather = (X, Y, n) => FX.leaves(X, Y, n, ['#ffffff', '#fff4ea', '#e8eef8']);
  function whack(st, b) {
    b.act = 0.26; b.cd = 0.34; Sfx.play('royalcarriageSwing'); let hit = null;
    for (const q of st.bad) { if (q.k === 'rider' || q.st === 'off' || q.st === 'in' && q.k !== 'nick' || q.st === 'back') continue; const dx = q.x - b.x, dy = Math.abs(q.y - b.y); if (dy > 62 || Math.abs(dx) > (Math.sign(dx) === b.face ? S.whack : 24)) continue; if (!hit || Math.abs(dx) < Math.abs(hit.x - b.x)) hit = q; }
    if (hit) { strike(st, hit, b); return; }
    const F = st.fuse; if (F && st.wag.on && (b.y > 120 ? b.x < -52 : b.x > -172 && b.x < -94)) { st.wag.hp--; st.stats.bandits += 0; b.face = b.y > 120 ? -1 : 1; Sfx.play('royalcarriageClank'); hitStop(0.04); Lens.kick(-4, 2); A().fx(st, st.x - 110, gyAt(st.x - 110) - 44, (X, Y) => { FX.hit(X, Y, { k: 0.7 }); FX.sparks(X, Y, 14, '#ffd76a'); }); if (st.wag.hp <= 0) unhook(st); else word(st, st.x - 110, gyAt(st.x) - 90, st.wag.hp === 2 ? 'Clank!' : 'Once more!', '#ffe9a0', 19); }
  }
  function strike(st, q, b) {
    const x = st.x + q.x, y = spotY(st, q.x, q.y) - 30, dir = Math.sign(q.x - b.x) || b.face, puff = k => A().fx(st, x, y, (X, Y) => { FX.hit(X, Y, { k, dir: dir > 0 ? -0.6 : -2.5 }); feather(X, Y, 12); });
    if (q.k === 'moll' && q.st !== 'open' && Math.sign(b.x - q.x) === q.face || q.k === 'fox' && q.st !== 'dizzy') { Sfx.play('tourneyClang'); b.x = clamp(b.x - dir * 16, -92, 92); q.clang = 0.25; A().fx(st, x - dir * 16, y, (X, Y) => { FX.sparks(X, Y, 10, '#ffe9a0'); FX.word(q.k === 'fox' ? 'Ha!' : 'Clang!', X, Y - 30, '#dfe6f2', 17); }); return; }
    puff(q.k === 'nick' ? 0.8 : 1.1); Sfx.play('royalcarriagePoof'); rumble(1, 0.5, 90); hitStop(0.05); q.hp--;
    if (q.hp > 0) { if (q.k === 'moll') { q.st = 'open'; q.t = Math.min(q.t, 0.4); q.x = clamp(q.x + dir * 14, -84, 84); } else { q.st = 'back'; q.t = 0; q.fx = q.x; q.tx = q.x > 0 ? -76 : 76; word(st, x, y - 30, q.hp === 2 ? 'Pow!' : 'One more!', '#ffe9a0', 24); } return; }
    q.st = 'off'; q.t = 0; q.vx = dir * 250; q.vy = -430; q.a = 0; q.laugh = false; st.stats.bandits++; word(st, x, y - 26, ['POOF!', 'WHAP!', 'FLUMP!'][st.stats.bandits % 3], '#ffffff', q.k === 'nick' ? 22 : 28);
    if (q.k === 'moll' || q.k === 'fox') { Lens.punch(0.06); Lens.kick(dir * 8, -4); if (!G.manual) st.slowT = q.k === 'fox' ? 0.9 : 0.35; if (q.k === 'fox') { q.vy = -560; st.foxOut = true; Sfx.play('tourneyCheer'); } }
  }
  function overhead(st, it) { // it sweeps along the train from front to back
    const b = st.bo, d = it.x - (st.x + b.x); if (it.x < st.x - 320) { it.done = true; return; }
    if (d < 6 && !it.hitB) { it.hitB = true; if (b.out <= 0) { const hit = it.kind === 'over' ? b.y > ROOF - 34 && !b.duck : b.y > ROOF - 40 && b.y < ROOF + 17; if (hit) knock(st, 'over'); else if (b.y > ROOF - 34) { st.stats.ducks++; Sfx.play('royalcarriageSwing'); } } }
    if (it.kind === 'over') for (const q of st.bad) if (q.k !== 'rider' && q.k !== 'fox' && q.y > ROOF - 20 && q.st !== 'off' && q.st !== 'in' && !q['o' + it.x] && it.x < st.x + q.x + 4) { q['o' + it.x] = 1; if (q.k === 'moll') { q.st = 'open'; q.t = -0.4; Sfx.play('royalcarriageBonk'); word(st, st.x + q.x, spotY(st, q.x, q.y) - 80, 'Bonk!', '#ffe9a0', 20); } else if (Math.random() < 0.5) { q.st = 'off'; q.t = 0; q.vx = -240; q.vy = -300; q.a = 0; st.stats.bandits++; Sfx.play('royalcarriageBonk'); word(st, st.x + q.x, spotY(st, q.x, q.y) - 60, 'Bonk!', '#ffe9a0', 20); } }
  }

  /* ---------- the bandits ---------- */
  function enter(st, it) {
    if (it.k === 'nick' && it.on < -100 && !st.wag.on) it.on = -80; const y = it.k === 'slim' ? BACK : it.on < -100 ? 82 : ROOF; st.bad.push({ k: it.k, x: it.k === 'slim' ? LEAD - 12 : it.on, y, st: 'in', t: 0, face: -1, hp: it.k === 'moll' ? 2 : it.k === 'fox' ? 3 : 1, from: it.from || 'top', seed: it.x }); Sfx.play('royalcarriageHey');
  }
  function laugh(st, q, vx = -160) { q.st = 'off'; q.t = 0; q.vx = vx; q.vy = -340; q.a = 0; q.laugh = true; }
  function bandits(st, dt) {
    const b = st.bo;
    for (const q of st.bad) {
      q.t += dt; if (q.clang > 0) q.clang -= dt;
      if (q.st === 'off') { q.vy += 980 * dt; q.x += q.vx * dt; q.oy = (q.oy || 0) + q.vy * dt; continue; }
      if (q.k === 'rider') { const goal = LEAD + 66; if (q.st === 'in') { q.x += (goal - q.x) * Math.min(1, dt * 1.9); if (q.x - goal < 26) { q.st = 'work'; q.t = 0; } } else { q.x += (goal - 20 + Math.sin(q.t * 2) * 12 - q.x) * Math.min(1, dt * 4); if (q.t > 3.1) { hurt(st, st.x + q.x); st.stag = 1; laugh(st, q, 260); q.ride = true; } } continue; }
      if (q.st === 'in') { if (q.t >= (q.k === 'fox' ? 0.9 : 0.72)) { q.st = q.k === 'slim' ? 'work' : q.k === 'fox' ? 'stand' : 'walk'; q.t = 0; Sfx.play(q.k === 'moll' ? 'royalcarriageThud' : 'royalcarriageStep'); if (q.k === 'moll') { Lens.kick(0, 7); st.bumpV = 90; } } continue; }
      if (q.k === 'nick') { const goal = q.y < 100 ? -248 : 6; if (q.st === 'walk') { const d = goal - q.x; if (Math.abs(d) < 6) { q.st = 'work'; q.t = 0; } else { q.face = Math.sign(d); q.x += q.face * 92 * dt; } } else if (q.t > S.prank) { hurt(st, st.x + q.x); laugh(st, q); q.held = 1; } }
      else if (q.k === 'slim') { if (st.loose) q.x = LEAD - 12 + st.loose.gap; if (q.t > 6) { hurt(st, st.x + q.x); laugh(st, q, 120); } }
      else if (q.k === 'moll') moll(st, q, b, dt); else if (q.k === 'fox') fox(st, q, b, dt);
    }
    st.bad = st.bad.filter(q => !(q.st === 'off' && q.t > 1.8));
  }
  const sweeps = (st, T) => st.items.some(it => (it.kind === 'over' || it.kind === 'skim') && !it.hitB && it.x > st.x - 110 && it.x < st.x + 110 + T * st.v); // something is about to sweep over the roof: one thing at a time
  function moll(st, q, b, dt) {
    const up = b.out <= 0 && b.y > ROOF - 30, d = b.x - q.x;
    if (q.st === 'walk') { q.turn = (q.turn || 0) + (Math.sign(d) !== q.face ? dt : -dt); if (q.turn < 0) q.turn = 0; if (q.turn > 0.55) { q.face = Math.sign(d) || 1; q.turn = 0; } if (up) { if (Math.abs(d) > 52) q.x = clamp(q.x + q.face * 50 * dt, -84, 84); if (q.t > 1.1 && Math.abs(d) < 78 && !sweeps(st, 1.3)) { q.st = 'slam'; q.t = 0; q.face = Math.sign(d) || q.face; Sfx.play('royalcarriageHey'); } q.idle = 0; } else { q.idle = (q.idle || 0) + dt; if (q.idle > 3.4) { q.idle = 0; hurt(st, st.x + q.x); word(st, st.x + q.x, spotY(st, q.x, ROOF) - 70, 'STOMP!', '#ffb0a0', 22); } } }
    else if (q.st === 'slam') { if (q.t > 0.62 && !q.done) { q.done = true; Sfx.play('royalcarriageBoom'); Lens.kick(0, 10); st.bumpV = 120; A().fx(st, st.x + q.x + q.face * 34, spotY(st, q.x, ROOF), (X, Y) => { FX.hit(X, Y - 4, { k: 1, dir: -1.57 }); FX.dust(X, Y, 0, 9); }); if (up && b.g && d * q.face > -16 && Math.abs(d) < 92) knock(st, 'slam', q.face); } if (q.t > 0.85) { q.st = 'open'; q.t = 0; q.done = false; } }
    else if (q.t > (q.on2 || 1.25)) { q.st = 'walk'; q.t = 0; q.on2 = 0; }
  }
  const CROUCH = 0.85, dashAt = (q, b) => CROUCH - q.t + Math.max(0, Math.abs(b.x - q.x) - 20) / 540; // how long he gathers himself; when he will be at Bo
  function fox(st, q, b, dt) {
    const up = b.out <= 0 && b.y > ROOF - 30, on = b.y < ROOF + 24 && up; if (st.x > EV.foxEnd) { word(st, st.x + q.x, spotY(st, q.x, ROOF) - 80, 'Next time!', '#ffd0b0', 20); laugh(st, q, -200); return; }
    if (q.st === 'stand') { q.face = q.x > 0 ? -1 : 1; if (up) { q.idle = 0; if (q.t > 0.85 && !sweeps(st, 1.9)) { q.st = 'crouch'; q.t = 0; Sfx.play('royalcarriageHey'); } } else { q.idle = (q.idle || 0) + dt; q.t = Math.min(q.t, 0.4); if (q.idle > 3.6) { q.idle = 0; hurt(st, st.x + q.x); } } }
    else if (q.st === 'crouch') { if (q.t > CROUCH) { q.st = 'dash'; q.t = 0; q.fx = q.x; Sfx.play('royalcarriageDash'); } }
    else if (q.st === 'dash') { const was = q.x; q.x += q.face * 540 * dt; if (on && (b.x - was) * (b.x - q.x) <= 0 | Math.abs(b.x - q.x) < 20) { if (b.inv > 0 || b.out > 0) void 0; else { knock(st, 'dash', q.face); hurt(st, st.x); } } if (Math.abs(q.x) > 78 && Math.sign(q.x) === q.face) { q.x = q.face * 78; q.st = 'dizzy'; q.t = 0; Sfx.play('tourneyBoing'); } }
    else if (q.st === 'dizzy') { if (q.t > 1.5) { q.st = 'stand'; q.t = 0; } }
    else if (q.st === 'back') { const u = L01(q.t / 0.5); q.x = q.fx + (q.tx - q.fx) * u; q.hop = Math.sin(u * Math.PI) * 78; if (u >= 1) { q.st = 'stand'; q.t = 0.25; q.hop = 0; } }
  }

  /* ---------- the set pieces ---------- */
  function events(st, dt) {
    const E = st.evDone; if (st.flash) { st.flash.t += dt; if (st.flash.t > 0.7) st.flash = null; } if (st.k === 2 && !st.flash) { st.nextFl = (st.nextFl || 4) - dt; if (st.nextFl <= 0) { st.nextFl = rnd(6, 10); st.flash = { t: 0, x: rnd(120, 860), s: Math.random() * 99 | 0 }; Sfx.play('royalcarriageThunder'); } }
    // the portcullis comes down
    const g = st.gate; if (g) { if (g.t < 0 && st.x >= EV.gate) { g.t = 0; Sfx.play('royalcarriageHorn'); Sfx.play('tourneyCreak'); word(st, GATE, gyAt(GATE) - 300, 'Shut the gate!', '#ffd0b0', 20); } if (g.t >= 0) { g.t += dt; if (Math.random() < dt * 5 && g.t < 5) Sfx.play('royalcarriageClink'); if (!g.passed && st.x > GATE - 100) { g.passed = true; if (g.t > 4.0) { g.smash = true; st.items.forEach(it => { if (it.kind === 'over' && Math.abs(it.x - GATE - 20) < 5) it.done = true; }); const y = gyAt(GATE); hitStop(0.1); Lens.kick(12, 4); Sfx.play('royalcarriageCrash'); for (let i = 0; i < 16; i++) bit(st, 'beam', GATE + rnd(-10, 40), y - rnd(20, 190), rnd(120, 520), rnd(-420, 40), rnd(9, 16)); A().fx(st, GATE, y - 110, (X, Y) => { FX.boom(X, Y, 0.6); FX.shards(X, Y, 24, ['#6a4a34', '#7a5438', '#c8d0dc'], 460); }); knock(st, 'over'); hurt(st, GATE); } else { word(st, st.x, spotY(st, 0, ROOF) - 90, 'Through!', '#ffe9a0', 26); st.stats.gate = 1; Sfx.play('tourneyCheer'); } } if (st.x > GATE + 330 && !g.shut) { g.shut = true; g.t9 = 0; if (!g.smash) Sfx.play('royalcarriageBoom'); } } }
    // the lead pair breaks loose
    if (!E.loose && st.x >= EV.loose) { E.loose = true; st.loose = { gap: 0, t: 0, hook: 0 }; Sfx.play('royalcarriageSnap'); Sfx.play('tourneyWhinny'); word(st, st.x + 275, gyAt(st.x + 275) - 110, 'SNAP!', '#ffb0a0', 28); hitStop(0.08); A().fx(st, st.x + 275, gyAt(st.x + 275) - 60, (X, Y) => FX.shards(X, Y, 14, ['#a8262e', '#e2a838'], 300)); }
    const L = st.loose; if (L) { L.t += dt; if (L.home) { L.gap -= 420 * dt; if (L.gap <= 0) st.loose = null; } else { L.gap = L.t < 1 ? L.gap + 200 * dt : clamp(L.gap + (st.fast ? -72 : st.reined ? 80 : 24) * dt, 0, 260); if (st.bo.hook) { L.hook += dt / 1.0; if (Math.random() < dt * 9) Sfx.play('royalcarriageClink'); } else L.hook = Math.max(0, L.hook - dt * 0.35); if (L.hook >= 1) { L.home = true; st.stats.hooked = 1; Sfx.play('royalcarriageCheck'); word(st, st.x + 270, gyAt(st.x) - 150, 'Hooked!', '#d9ffd0', 26); } else if (st.x > EV.looseEnd) { L.home = true; hurt(st, st.x + 300); word(st, st.x + 270, gyAt(st.x) - 150, '*whistle*', '#ffffff', 20); } } }
    // lightning strikes the wagon full of royal fireworks
    if (!E.bolt && st.x >= EV.bolt) { E.bolt = true; if (st.wag.on) { st.fuse = { t: 0, T: 9.2 }; st.strike = 0.5; st.wag.hp = 3; Sfx.play('royalcarriageThunder'); Sfx.play('royalcarriageBoom'); hitStop(0.1); Lens.kick(0, 14); Lens.punch(0.06); st.bad = st.bad.filter(q => q.y > 100 || q.k === 'rider' || q.k === 'slim'); A().fx(st, st.x - 180, gyAt(st.x - 180) - 100, (X, Y) => { FX.boom(X, Y, 0.7); FX.sparks(X, Y, 30, '#ffe9a0'); }); if (st.bo.x < -100) { st.bo.vy = 420; st.bo.g = false; } } }
    if (st.strike > 0) st.strike -= dt; const F = st.fuse; if (F) { F.t += dt; if (Math.random() < dt * (3 + F.t)) rocket(st); if (F.t >= F.T) { hurt(st, st.x - 200); if (st.state === 'go') hurt(st, st.x - 200); Sfx.play('royalcarriageBoom'); if (st.state === 'go') unhook(st, true); } }
    const w = st.wag.free; if (w) { w.t += dt; w.v = Math.max(40, w.v - 210 * dt); w.x += w.v * dt; if (w.t > 0.85) { w.vy = (w.vy || 0) + 760 * dt; w.y = (w.y || 0) + w.vy * dt; w.a = (w.a || 0) - dt * 1.5; w.z = 1; } if (w.t > 1.75 && !w.boom) { w.boom = true; st.show = 7; Sfx.play('royalcarriageBoom'); Lens.kick(0, 16); A().fx(st, w.x, gyAt(w.x) + 210, (X, Y) => { FX.boom(X, Y, 1.2); FX.sparks(X, Y, 50, '#ffe9a0', -1.57, 1.1, 620); }); } if (w.t > 3) st.wag.free = null; }
    if (st.show > 0) { st.show -= dt; if (Math.random() < dt * 3.4) burst(st, st.show > 5.2 ? 1 : 0); }
    // the chief of the bandits
    if (!st.foxDone && st.x >= EV.fox) { st.foxDone = true; enter(st, { k: 'fox', on: -76, x: 1 }); HUD.chapter('The Fox', ''); }
  }
  function rocket(st) { const x = st.x - 180 + rnd(-30, 30), y = spotY(st, -180, 82) - 40; (st.rockets = st.rockets || []).push({ x, y, vx: st.v + rnd(-200, 160), vy: rnd(-620, -380), t: 0, c: ['#ffd76a', '#ff7a6a', '#8fd0ff', '#b8f0a0'][Math.random() * 4 | 0] }); Sfx.play('royalcarriageRocket'); }
  function burst(st, big) { (st.fw = st.fw || []).push({ x: rnd(120, 840), y: rnd(60, 250), t: 0, s: big ? 1.7 : rnd(0.7, 1.2), k: big || Math.random() < 0.3 ? 1 : 0, c: ['#ffd76a', '#ff7a6a', '#8fd0ff', '#b8f0a0', '#ffa8e0'][Math.random() * 5 | 0] }); Sfx.play('royalcarriagePopFar'); }
  function unhook(st, forced) { const b = st.bo; st.wag.on = false; st.wag.free = { x: st.x - 215, v: st.v, t: 0 }; st.fuse = null; if (b.x < -97) { b.x = -70; b.y = ROOF + 70; b.vy = 60; b.g = false; } if (!forced) { st.stats.unhooked = 1; word(st, st.x - 120, gyAt(st.x) - 210, 'Off you go!', '#ffe9a0', 24); } Sfx.play('royalcarriageSnap'); if (!G.manual) st.slowT = 0.6; }
  function leapStep(st, dt) {
    if (!G.manual) G.slow = st.x < LIP - 380 ? 0.8 : st.x < BANK - 200 ? 0.55 : 0.85; for (const it of st.items) if (it.kind === 'rib' && !it.done && it.x > LIP && leadX(st) - 20 > it.x) { it.done = true; if (st.leap.both) take(st, it); }
    if (st.x - 66 > BANK + 46) { G.slow = 1; st.state = 'haul'; st.sT = 0; st.v = S.fast; st.jumps = []; Lens.kick(0, 20); Lens.punch(0.08); rumble(0, 1, 300); rumble(1, 1, 300); Sfx.play('royalcarriageBoom'); Sfx.play('tourneyRoar'); A().fx(st, st.x, gyAt(st.x), (X, Y) => { FX.dust(X, Y, 0, 30, 'rgba(240,205,140,0.7)'); FX.hit(X, Y - 6, { k: 1.4, dir: -1.57 }); }); st.bo.out = 0; st.bo.x = clamp(st.bo.x, -80, 80); st.bo.y = ROOF; st.bo.g = true; if (!st.leap.both) hurt(st, st.x); }
  }
  function haulStep(st, dt) { // both lean back on the reins and the brake; the cake comes closer
    st.pull = [0, 1].map(id => { const i = G.players[id].input; return !!(i.left || i.act); }); const n = st.pull.filter(Boolean).length, left = CAKE - 122 - (st.x + 425), dec = n === 2 ? clamp(st.v * st.v / (2 * Math.max(6, left)), 40, 520) : n ? 78 : 18; st.v = Math.max(n === 2 || left > 0 ? 0 : 60, st.v - dec * dt); st.x += st.v * dt; st.roll += st.v * dt * 0.4; st.gal += dt * (3 + st.v * 0.03); st.bumpV += (-st.bump * 210 - st.bumpV * 9) * dt; st.bump += st.bumpV * dt;
    if (n && st.v > 40 && Math.random() < dt * 40) A().fx(st, st.x + [-66, 70, 210, 330][Math.random() * 4 | 0], gyAt(st.x), (X, Y) => { FX.dust(X, Y, 1, 3, 'rgba(240,205,140,0.7)'); if (n === 2) FX.sparks(X, Y, 3, '#ffd76a', -0.4, 0.5, 260); }); if (n && st.v > 60 && Math.random() < dt * 7) Sfx.play('royalcarriageSkid');
    if (left < -20) { st.splat = true; fin(st); const y = gyAt(CAKE); Lens.kick(14, 4); hitStop(0.1); Sfx.play('royalcarriageSplat'); A().fx(st, CAKE - 60, y - 80, (X, Y) => { FX.boom(X, Y, 0.7); FX.splash(X, Y, 3, '#fff4e6'); FX.splash(X, Y, 2, '#ff9ab0'); }); } else if (st.v < 14 && left < 60 || st.v <= 0) { fin(st); }
  }
  function fin(st) { st.v = 0; st.state = 'end'; st.sT = 0; Sfx.play('royalcarriageThud'); }
  function endStep(st, dt) {
    const t = st.sT, on = (n, at, fn) => { if (t >= at && !st[n]) { st[n] = true; fn(); } }; st.gal += dt * 2; if (!st.splat) on('e0', 0.15, () => word(st, st.x + 470, gyAt(st.x) - 130, 'Phew!', '#ffffff', 24)); on('e1', 0.8, () => { Sfx.play('royalcarriageKing'); });
    on('e2', 1.5, () => { if (st.foxOut) { st.foxIn = 0.001; Sfx.play('royalcarriageFlight'); } }); if (st.foxIn) { const w = st.foxIn; st.foxIn += dt; if (w < 0.55 && st.foxIn >= 0.55) { Sfx.play('royalcarriageSplat'); Lens.kick(0, 10); A().fx(st, CAKE, gyAt(CAKE) - 170, (X, Y) => { FX.splash(X, Y, 3, '#fff4e6'); FX.splash(X, Y, 1.5, '#ff9ab0'); }); } }
    on('e3', 2.7, () => { Sfx.play('tourneyFanfare'); Sfx.play('tourneyCheer'); word(st, st.x + 10, gyAt(st.x) - 210, 'AGAIN!', '#ffe9a0', 44); for (let i = 0; i < 60; i++) A().fx(st, st.x + rnd(-320, 520), gyAt(st.x) - rnd(200, 420), (X, Y) => confetti(X, Y)); }); if (t > 5 && !st.cleared) { st.cleared = true; G.level.goal = { x: W / 2, y: 300 }; levelClear(); }
  }

  /* ---------- pieces that fly about (paint only) ---------- */
  function bit(st, k, x, y, vx, vy, s) { if (k === 'none') return; st.bits.push({ k, x, y, vx, vy, s, a: rnd(0, 6), va: rnd(-8, 8), t: 0, seed: (Math.random() * 6) | 0 }); if (st.bits.length > 90) st.bits.shift(); }
  function bits(st, dt) {
    for (const b of st.bits) { b.t += dt; if (b.rest) continue; b.vy += 980 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; const g = gyAt(b.x) + 2 + b.seed * 4; if (b.y > g && b.vy > 0 && !inGap(b.x) && !(b.x > LIP && b.x < BANK) && b.y < g + 60) { b.y = g; if (b.vy > 150) { b.vy *= -0.35; b.vx *= 0.6; b.va *= 0.5; } else { b.rest = true; if (b.k === 'beam') b.a = Math.round(b.a / Math.PI) * Math.PI - slope(b.x) + (b.seed - 2.5) * 0.09; } } } st.bits = st.bits.filter(b => b.t < 5 && b.x > st.x - 1000);
    for (const r of st.rockets || []) { r.t += dt; r.vx += rnd(-900, 900) * dt; r.vy += rnd(-700, 500) * dt; r.x += r.vx * dt; r.y += r.vy * dt; if (r.t > 0.75 && !r.pop) { r.pop = true; Sfx.play('royalcarriagePopFar'); A().fx(st, r.x, r.y, (X, Y) => { FX.ring(X, Y, 44, r.c, 3, 0.45); FX.sparks(X, Y, 22, r.c, null, 0, 280); }); } } if (st.rockets) st.rockets = st.rockets.filter(r => !r.pop); if (st.fw) { for (const f of st.fw) f.t += dt; st.fw = st.fw.filter(f => f.t < 1.7); }
    if (st.hurtT > 0) st.hurtT -= dt; if (st.mend > 0) st.mend = Math.max(0, st.mend - dt * 1.2); if (st.gate && st.gate.t9 != null) st.gate.t9 += dt;
  }

  /* ---------- the camera ---------- */
  function frame(st, dt, cut) {
    if (st.slowT > 0) { st.slowT -= dt; G.slow = st.slowT > 0 ? 0.5 : 1; }
    Lens.free = true; const Y = h(st.x + 80); st.camX = st.x - 430; if (cut || st.camY === undefined) st.camY = -Y; else { st.camY += (-Y - st.camY) * Math.min(1, dt * 6); }
    let z = 0.83, x = 648, y = 258, r = 1.7; if (st.state === 'start') { z = 1.3; x = 690; y = 312; r = 1.2; } else if (st.state === 'go') { if (st.loose) { z = 0.78; x = 690; } else if (st.fuse) { z = 0.87; x = 590; y = 266; } else if (st.fast) { z = 0.8; x = 672; } else if (st.gate && st.gate.t >= 0 && st.x < GATE) { x = 690; } if (st.x > LIP - 1000) { z = 0.76; x = 720; y = 236; } } else if (st.state === 'leap') { z = 0.76; x = 640; y = 210; r = 2.4; } else if (st.state === 'haul') { z = 0.84; x = 690; y = 262; } else if (st.state === 'end') { z = st.sT < 2.3 ? 0.98 : 1.12; x = st.sT < 2.3 ? 720 : 600; y = 306; r = 1.6; } else if (st.state === 'tip') { z = 1.02; x = 520; y = 300; r = 3; }
    if (cut) Lens.cut(z, x, y); else Lens.to(dt, z, x, y, r);
  }
  // where a part of the train is: its foot on the road, the jump's wave and the coach's springs in it
  const footY = (st, rx) => gyAt(st.x + rx) - lift(st, st.x + rx);
  // a spot of the train (rx along it, y above the road) in the land; coach and wagon tilt as one piece
  function spot(st, rx, y) {
    if (rx > 160) { const L = st.loose ? st.loose.gap : 0, lead = rx > 276 + L * 0.5; return [st.x + rx, footY(st, lead ? 335 + L : 215) - y - Math.sin(st.gal + (lead ? 0 : 2.1) + 0.6) * 2]; }
    const wg = rx < -112 && st.wag.on, m = wg ? -215 : 0, [p, q] = wg ? [-265, -165] : [-66, 70], ya = footY(st, p), yb = footY(st, q), a = Math.atan2(yb - ya, q - p), x = rx - m; return [st.x + m + x * Math.cos(a) + y * Math.sin(a), (ya + yb) / 2 + (wg ? 0 : 2) + x * Math.sin(a) - y * Math.cos(a) - (wg ? 0 : st.bump)];
  }
  const spotY = (st, rx, y) => spot(st, rx, y)[1], tiltAt = (st, rx) => (rx > 160 ? 0 : rx < -112 && st.wag.on ? frameA(st, -265, -165) : frameA(st, -66, 70));
  const frameA = (st, a, b) => Math.atan2(footY(st, b) - footY(st, a), b - a);
  function heroAt(st, id) { if (id === 0) return spot(st, 114, 84); const b = st.bo; return spot(st, b.x, b.y); }
  function mirror(st) { for (const id of [0, 1]) { const [x, y] = heroAt(st, id); K.place(id, Lens.sx(x - st.camX), Lens.sy(y - st.camY)); } st.run = [0, 1].map(id => { const [x, y] = heroAt(st, id); return { x, y }; }); }

  /* ---------- what to do next ---------- */
  function plan(st) { if (st.memo && st.memo.n === G.tickN && st.memo.s === st.state) return st.memo.p; const p = planNow(st); st.memo = { n: G.tickN, s: st.state, p }; return p; }
  function planNow(st) {
    const p = { why: '' }, o = { why: '' }, out = { p, o }, lx = leadX(st), len = jumpLen(st), b = st.bo;
    if (st.state === 'haul') { p.slow = o.slow = true; return out; } if (st.state !== 'go') return out;
    // ---- Pip: the next thing on the road
    const free = !st.jumps.some(j => lx < j.x0 + j.len + 6), rd = st.bad.find(q => q.k === 'rider' && ['in', 'work'].includes(q.st) && q.x < LEAD + S.whipR - 20);
    const n = st.items.find(it => !it.done && ['low', 'gap', 'geese', 'rope'].includes(it.kind) && it.x + (it.w > 0 ? it.w : 0) > lx - 20), d = n ? n.x - lx : 1e9; p.d = d;
    if (n && (n.kind === 'low' || n.kind === 'gap')) { const c = d + (n.kind === 'gap' ? n.w / 2 : 0) + 6, wide = n.kind === 'gap' && n.w > 140; if (wide && d < 1000) { p.fast = true; p.wide = true; } p.jump = free && c <= len / 2 + 5; p.soon = leapFor(st, n) <= len * stretch(n) - 6; p.why = 'jump'; p.near = d < 520; }
    if (n && (n.kind === 'geese' || n.kind === 'rope')) { p.why = 'whip'; p.whip = d < S.whipR - 30 && st.whipCd <= 0; p.soon = d < S.whipR + 80; }
    if (rd) { p.rider = true; if (!p.jump && (rd.st === 'work' || rd.x < LEAD + 230)) { p.whip = st.whipCd <= 0; p.soonW = true; } }
    const ct = st.items.find(it => it.kind === 'cart' && it.on && !it.away && !it.gone); if (ct && ct.x - 104 - lx < 300) { p.slow = ct.x - 104 - lx < 215 || st.v > 230; p.fast = false; p.cart = true; }
    if (st.gate && st.gate.t >= 0 && st.x < GATE + 100 || st.loose && !st.loose.home) p.fast = true; if (st.x > LIP - 1000) { p.fast = true; p.jump = false; p.hop = !st.hop[0] && lx > LIP - 520; o.hop = !st.hop[1] && lx > LIP - 520; p.why = 'hop'; }
    // ---- Bo: duck and jump first, then the job, then the bandits
    if (b.out > 0) return out; const wx = st.x + b.x, up = b.y > ROOF - 34, ov = st.items.find(it => (it.kind === 'over' || it.kind === 'skim') && !it.hitB && it.x > wx - 4), t = ov ? (ov.x - wx) / Math.max(60, st.v) : 9; o.t = t; o.ov = ov;
    if (ov && up) { if (ov.kind === 'over') { if (t < 0.9) o.warn = 'down'; if (t < 0.24) { o.duck = true; o.why = 'duck'; return out; } } else { if (t < 0.66) o.warn = 'jump'; if (t < 0.24 && b.g) { o.jump = true; o.why = 'skim'; return out; } } }
    const go = (x, r = 12) => { const dx = x - b.x; if (Math.abs(dx) <= r) return true; o.dir = Math.sign(dx); if (o.dir > 0 && (b.x < -98 && b.x > -128 && b.y < ROOF - 10) && b.g) o.jump = true; if (o.dir < 0 && b.x > 98 && b.x < 122 && b.y < ROOF - 10 && b.g) o.jump = true; if (o.dir > 0 && ov && ov.kind === 'over' && up && t < 0.5 && Math.abs(dx) > 60) o.dir = 0; return false; };
    if (st.loose && !st.loose.home) { o.why = 'hook'; if (go(222, 26)) { o.hold = st.loose.gap < 40; } return out; }
    if (st.fuse) { o.why = 'coupling'; if (up ? go(-78, 12) : b.x < -97 ? go(-120, 20) : go(-78, 12)) o.act = b.cd <= 0; return out; }
    const L = st.bad.filter(q => q.k !== 'rider' && q.st !== 'off').sort((q, r) => (q.k === 'nick' ? (q.st === 'work' ? 0 : 1) : 2) - (r.k === 'nick' ? (r.st === 'work' ? 0 : 1) : 2) || Math.abs(q.x - b.x) - Math.abs(r.x - b.x)), q = L[0];
    if (q) {
      o.q = q; o.why = q.k; const dx = q.x - b.x;
      if (q.k === 'nick' || q.k === 'slim') { if (Math.abs(dx) < 42 && Math.abs(q.y - b.y) < 56) { if (b.face !== Math.sign(dx) && Math.abs(dx) > 20) o.dir = Math.sign(dx); else o.act = b.cd <= 0 && q.st !== 'in'; } else go(q.x - Math.sign(dx) * 34, 6); return out; }
      if (!up) { go(clamp(q.x > 0 ? -60 : 60, -80, 80)); return out; }
      if (q.k === 'moll') { if (q.st === 'slam') { if (q.t > 0.36 && q.t < 0.62 && b.g) o.jump = true; else if (Math.abs(dx) < 100 && q.t < 0.3) o.dir = -Math.sign(dx); } else if (q.st === 'open' || Math.sign(-dx) !== q.face && Math.abs(dx) < 50) { if (Math.abs(dx) < 46) { if (b.face !== Math.sign(dx)) o.dir = Math.sign(dx); else o.act = b.cd <= 0; } else o.dir = Math.sign(dx); } else if (Math.abs(dx) < 62) o.dir = -Math.sign(dx) * (Math.abs(b.x) > 84 && Math.sign(b.x) === -Math.sign(dx) ? 0 : 1); return out; }
      if (q.k === 'fox') { const far = q.x > 0 ? -30 : 30; if (q.st === 'dizzy') { if (Math.abs(dx) < 46) { if (b.face !== Math.sign(dx)) o.dir = Math.sign(dx); else o.act = b.cd <= 0; } else o.dir = Math.sign(dx); } else if (q.st === 'crouch') { o.leap = dashAt(q, b) < 0.64; if (q.t > CROUCH - 0.12 && b.g) o.jump = true; else if (Math.abs(b.x - far) > 14) o.dir = Math.sign(far - b.x); } else if (q.st === 'dash') { if (b.g && dx * q.face < 0) o.jump = true; } else go(far, 14); return out; }
    }
    const r = st.items.find(it => it.kind === 'rib' && !it.done && it.y > 200 && it.x > wx - 10 && it.x < LIP - 10); if (r && up && b.g && (r.x - wx) / st.v < 0.3) { o.jump = true; o.why = 'ribbon'; return out; } if (o.hop) return out; o.why = 'ready'; go(-6, 20); return out;
  }

  /* ---------- drawing: the land ---------- */
  const put = (key, x, y, box, paint, k) => TOURNEY.pic('rc' + key, x, y, box, paint, k || 1.15), st0 = { did: -1 };
  const at = (x, y, fn, a = 0, s = 1) => { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (s !== 1) ctx.scale(s, s); fn(); ctx.restore(); };
  let glowPic = null; LOST.push(() => { glowPic = null; }); function shine(x, y, r, k = 0.5) { if (!glowPic) { glowPic = document.createElement('canvas'); glowPic.width = glowPic.height = 96; A().glow(glowPic.getContext('2d'), 48, 48, 48, '#ffb04a', 1); } ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= k; ctx.drawImage(glowPic, x - r, y - r, r * 2, r * 2); ctx.restore(); }
  const zone = x => { const q = [[8950, 9380], [19180, 19700], [29060, 29620]]; for (let i = 2; i >= 0; i--) if (x > q[i][0]) return [i, i + 1, L01((x - q[i][0]) / (q[i][1] - q[i][0]))]; return [0, 1, 0]; };
  function pieces(key, v, w, up, down, a, b, paint, k = 1) { // a long painted band that follows the road, one piece ahead of the ride
    const one = i => { const xa = i * w, y = Math.round(gyAt(xa + w / 2)); put(key + i, 0, 0, [xa, y - up, xa + w + 0.8, y + down], c => paint(c, xa, xa + w), k); }, i0 = Math.max(Math.floor(a / w), Math.floor(v.x / w)), i1 = Math.min(Math.floor((b - 1) / w), Math.floor((v.x + v.w) / w)); for (let i = i0; i <= i1; i++) one(i);
    for (const n of [i1 + 1, i1 + 2]) if (i1 >= i0 && n * w < b && !Lens._pics.has('rc' + key + n) && st0.did !== G.clock) { st0.did = G.clock; ctx.save(); ctx.globalAlpha = 0; one(n); ctx.restore(); }
  }
  function scene(st, k, part) {
    const s = M().scenes[k]; if (part === 0) { put('sky' + k, 0, 0, [-60, -60, 1020, 600], c => s.sky(c), 1); return; } const q = part === 1 ? s.far : s.mid;
    Lens.layer(q.p, st.camX, st.camY, v => { for (let n = Math.floor(v.x / q.len); n * q.len < v.x + v.w; n++) TOURNEY.strip('rc' + (part === 1 ? 'far' : 'mid') + k, n * q.len, 0, 860, q.len, q.len / 5, q.paint, { top: -130, k: 0.9 }); }, part === 1 ? 0.03 : 0.12);
  }
  function backdrop(st) {
    const c = st.x + 215, [a, b, m] = zone(c), t = st.clock, wi = WAY.findIndex(q => q[0] < c + 900 && q[1] > c - 900), cut = wi < 0 ? 0 : Lens.sx((WAY[wi][0] + WAY[wi][1]) / 2 - st.camX), side = (k, x0, x1, fn) => { ctx.save(); ctx.beginPath(); ctx.rect(x0, -80, x1 - x0, H + 160); ctx.clip(); fn(k); ctx.restore(); };
    const two = fn => { if (wi < 0) fn(m > 0.5 ? b : a); else if (cut > W + 60) fn(wi); else if (cut < -60) fn(wi + 1); else { side(wi, -80, cut, fn); side(wi + 1, cut, W + 80, fn); } }; two(k => scene(st, k, 0)); const pass = (a === 2 ? 1 - m : 0) + (b === 2 ? m : 0), wood = (a === 1 ? 1 - m : 0) + (b === 1 ? m : 0);
    if (st.flash && pass > 0.2) bolt(st, pass); if (st.fw) for (const f of st.fw) firework(f); birds(st, t, m > 0.5 ? b : a); two(k => scene(st, k, 1)); two(k => scene(st, k, 2));
    if (wood > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const x = ((i * 190 - st.camX * 0.25) % 1330 + 1330) % 1330 - 190, g = ctx.createLinearGradient(x + 120, 0, x - 40, 470), q = wood * (0.13 + 0.05 * Math.sin(t * 0.8 + i * 2)); g.addColorStop(0, 'rgba(255,226,130,' + q.toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,200,90,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x + 90, -20); ctx.lineTo(x + 170 + i * 6, -20); ctx.lineTo(x + 40, 480); ctx.lineTo(x - 80, 480); ctx.fill(); } ctx.restore(); }
    if (pass > 0.05) { const g = ctx.createLinearGradient(0, 300, 0, H); g.addColorStop(0, 'rgba(120,140,170,0)'); g.addColorStop(1, 'rgba(120,140,170,' + (0.3 * pass).toFixed(2) + ')'); ctx.fillStyle = g; ctx.fillRect(0, 300, W, 240); }
    if (st.show > 0 || st.fw && st.fw.length) { ctx.fillStyle = 'rgba(255,220,150,0.05)'; ctx.fillRect(0, 0, W, H); } return true;
  }
  function bolt(st, k) { const f = st.flash, u = f.t / 0.7, R = Brush.rng(f.s); ctx.save(); ctx.globalAlpha = k * Math.pow(1 - u, 1.6); ctx.fillStyle = 'rgba(190,210,255,0.28)'; ctx.fillRect(0, 0, W, H); let x = f.x, y = -10; const pts = [[x, y]]; while (y < 380) { x += R(-34, 34); y += R(22, 44); pts.push([x, y]); } for (const [w, col] of [[11, 'rgba(140,170,255,0.3)'], [5, 'rgba(200,220,255,0.6)'], [2.2, '#ffffff']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); const q = pts[4]; ctx.moveTo(...q); ctx.lineTo(q[0] + 40, q[1] + 36); ctx.lineTo(q[0] + 58, q[1] + 82); ctx.stroke(); } ctx.restore(); }
  function firework(f) {
    const u = f.t / 1.7, r = 120 * f.s * (1 - Math.pow(1 - Math.min(1, u * 1.25), 3)), al = u < 0.55 ? 1 : 1 - (u - 0.55) / 0.45, n = 30; ctx.save(); ctx.globalAlpha = al; if (u < 0.25) { const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 200 * f.s); g.addColorStop(0, 'rgba(255,236,190,' + (0.4 * (1 - u / 0.25)).toFixed(2) + ')'); g.addColorStop(1, 'rgba(255,220,160,0)'); ctx.fillStyle = g; ctx.fillRect(f.x - 220 * f.s, f.y - 220 * f.s, 440 * f.s, 440 * f.s); }
    const dot = (x, y, a, q = 1) => { ctx.strokeStyle = f.c; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(f.x + x * 0.8, f.y + y * 0.8 + u * u * 20); ctx.lineTo(f.x + x, f.y + y + u * u * 34); ctx.stroke(); ctx.fillStyle = '#fffbe6'; circle(f.x + x, f.y + y + u * u * 34, 2.4 * q * (0.6 + 0.4 * Math.sin(f.t * 30 + a * 5))); ctx.fill(); };
    if (f.k) { const P = [[-1, 0.62], [-1.05, -0.42], [-0.52, 0.02], [0, -0.78], [0.52, 0.02], [1.05, -0.42], [1, 0.62], [-1, 0.62]]; for (let i = 0; i < P.length - 1; i++) for (let q = 0; q < 6; q++) { const s = q / 6; dot((P[i][0] + (P[i + 1][0] - P[i][0]) * s) * r, (P[i][1] + (P[i + 1][1] - P[i][1]) * s) * r, i + s, 1.2); } } // a crown
    else for (let i = 0; i < n; i++) { const a = i * TAU / n; dot(Math.cos(a) * r, Math.sin(a) * r, i); if (i % 2) dot(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, i, 0.7); } ctx.restore();
  }
  function birds(st, t, a) { const col = ['#5a6a88', '#5a5a30', '#0c1020', '#5a2a48'][a]; ctx.strokeStyle = col; ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const q = (i * 0.618) % 1, x = ((i * 137 + t * (18 + q * 22) - st.camX * 0.05) % 1100 + 1100) % 1100 - 60, y = 60 + q * 170 + Math.sin(t * 0.7 + i) * 14, w = 5 + q * 7, f = Math.sin(t * (6 + q * 3) + i * 2) * 0.6; ctx.lineWidth = 1.4 + q; ctx.beginPath(); ctx.moveTo(x - w, y - w * f); ctx.quadraticCurveTo(x - w * 0.4, y - 2, x, y); ctx.quadraticCurveTo(x + w * 0.4, y - 2, x + w, y - w * f); ctx.stroke(); } }

  // the bridge in spans of 170 px; each falls once the coach has gone over it
  const SP = 170, B0 = 29700;
  function bridge(st, v, t, part) {
    for (let i = Math.max(0, Math.floor((v.x - B0) / SP) - 1); B0 + i * SP < Math.min(LIP, v.x + v.w); i++) {
      const xa = B0 + i * SP, xb = Math.min(LIP, xa + SP), w = xb - xa, y = gyAt(xa), a = -Math.atan2(h(xb) - h(xa), w), g = gaps.find(q => q[1] > xa && q[0] < xb), gone = (st.x - (st.wag.on ? 330 : 130) - xb - ((i * 37) % 60)) / Math.max(200, st.v || 1), pier = i % 2 === 0 && !gaps.some(q => xa > q[0] - 40 && xa < q[1] + 40);
      if (part === 0) { if (pier) { const lean = gone > 0 ? Math.min(0.5, gone * gone * 0.05) * (i % 4 ? 1 : -1) : 0; at(xa, y + 24, () => put('pier', 0, 0, [-90, 10, 90, 430], c => M().props.pier(c)), lean); } continue; }
      if (gone > 1.7) continue; ctx.save(); ctx.translate(xa, y); if (gone > 0) { ctx.translate(w / 2, 480 * gone * gone); ctx.rotate(a + (i % 2 ? 1 : -1) * gone * 0.8); ctx.translate(-w / 2, 0); if (gone < 0.06 && !st['sp' + i]) { st['sp' + i] = 1; Sfx.play('royalcarriageSpan'); A().fx(st, xa + w / 2, y + 10, (X, Y) => FX.dust(X, Y, 0, 8, 'rgba(255,215,170,0.5)')); } } else { ctx.rotate(a); if (st.x + 420 > xa && st.x - 300 < xb) ctx.translate(0, Math.sin(t * 22 + i) * 1.6); }
      put(g || w < SP ? 'spn' + i : 'span' + i % 3, 0, 0, [-26, -60, w + 26, 60], c => { M().props.rail && !g && [0, 85].forEach(q => { if (q + 85 <= w + 1) { c.save(); c.translate(q, 0); M().props.rail(c); c.restore(); } }); c.save(); c.beginPath(); c.rect(0, -80, w, 200); c.clip(); M().road(c, 0, w, () => 0, 3); c.restore(); if (g) { const ga = Math.max(-26, g[0] - xa), gb = Math.min(w + 26, g[1] - xa); c.clearRect(ga, -80, gb - ga, 200); if (g[0] > xa - 1) { c.save(); c.translate(g[0] - xa, 0); M().props.end(c, 1); c.restore(); } if (g[1] < xb + 1) { c.save(); c.translate(g[1] - xa, 0); M().props.end(c, -1); c.restore(); } } if (xb >= LIP) { c.save(); c.translate(w, 0); M().props.end(c, 1); c.restore(); } }); ctx.restore();
    }
  }
  function road2(st, v) {
    for (const [a, b] of gaps) if (a < B0 && b > v.x && a < v.x + v.w) put('hole' + (b - a), a, Math.max(gyAt(a), gyAt(b)) + 6, [-14, -14, b - a + 14, 450], c => M().hole(c, b - a, 440), 1);
    const cut = (c, xa, xb) => { for (const [a, b] of gaps) if (a < B0 && b > xa - 40 && a < xb + 40) { const ya = gyAt(a), yb = gyAt(b); c.clearRect(a, Math.min(ya, yb) - 60, b - a, 900); M().edge(c, a, ya, 1, kind(a), 420); M().edge(c, b, yb, -1, kind(b), 420); } };
    pieces('road', v, 320, 64, 420, -1600, B0, (c, xa, xb) => { const m = [9420, 19760].find(q => q > xa && q < xb), one = (x0, x1, k) => { c.save(); c.beginPath(); c.rect(x0 - (x0 === xa ? 9 : 0), -9999, x1 - x0 + 18, 20000); c.clip(); M().road(c, x0, x1, gyAt, k); c.restore(); }; if (m) { one(xa, m, kind(m - 10)); one(m, xb, kind(m + 10)); } else one(xa, xb, kind((xa + xb) / 2)); for (const [x, k] of [[GATE - 92, 0], [9420, 0], [19050, 1], [19760, 1], [28980, 1]]) if (x > xa - 90 && x < xb + 90) { c.save(); c.translate(x, gyAt(x)); M().foot(c, k); c.restore(); } cut(c, xa, xb); if (xb > B0 - 60) { c.clearRect(B0, -9999, 900, 20000); M().edge(c, B0, gyAt(B0), 1, 2, 420); } }, 1.1);
    if (v.x + v.w > BANK - 40) pieces('fld', v, 320, 64, 420, BANK - 80, BANK + 3000, (c, xa, xb) => { M().road(c, xa, xb, gyAt, 4); if (xa < BANK + 40) { c.clearRect(xa - 20, -9999, BANK - xa + 20, 20000); M().edge(c, BANK, gyAt(BANK), -1, 4, 420); } }, 1.1);
  }
  function behind(st, v, t) {
    M().gaps = gaps;
    if (v.x < GATE - 40) pieces('bk0', v, 320, 470, 60, -1600, GATE - 60, (c, xa, xb) => M().back(c, xa, xb, gyAt, 0, -1500)); if (v.x + v.w > 9380 && v.x < 19100) pieces('bk1', v, 320, 650, 60, 9380, 19100, (c, xa, xb) => { c.save(); c.beginPath(); c.rect(9390, -9999, 9700, 20000); c.clip(); M().back(c, xa, xb, gyAt, 1); c.restore(); }); if (v.x + v.w > 19700 && v.x < 29020) pieces('bk2', v, 320, 500, 60, 19700, 29020, (c, xa, xb) => { c.save(); c.beginPath(); c.rect(19730, -9999, 9260, 20000); c.clip(); M().back(c, xa, xb, gyAt, 2); c.restore(); }); if (v.x + v.w > BANK) pieces('bk4', v, 320, 330, 60, BANK, BANK + 3000, (c, xa, xb) => M().back(c, xa, xb, gyAt, 4, BANK + 40));
    WAY.forEach(([a, b, k], i) => { if (v.x + v.w < a - 60 || v.x > b + 60) return; pieces('way' + i + '_', v, 320, 520, 60, a, b, (c, xa, xb) => M().tunnel(c, xa, xb, gyAt, a, b, k)); for (let x = a + 130; x < b - 40; x += 190) { shine(x, gyAt(x) - 206, 90, 0.5); A().torch(x, gyAt(x) - 196, 1.15, t, x); Lumen.lamp(x, gyAt(x) - 206, 170, '#ffb060', 0.7); } });
    people(st, v, t); for (const c of CP) if (c.x > 0 && c.x < LIP && c.x > v.x - 80 && c.x < v.x + v.w + 80) { const y = gyAt(c.x) - 6; put('flag', c.x, y, [-14, -186, 14, 8], q => M().props.flag(q)); A().flagCloth(c.x + 3, y - 166, 74, 46, '#c2323c', '#f6ead0', t * 1.6 + c.x, ctx, 'crown'); }
  }
  // the people of the town, the beasts of the forest and of the pass
  function people(st, v, t) {
    const lx = leadX(st); if (v.x < GATE) for (let i = Math.max(1, Math.floor((v.x - 60) / 148)); i * 148 < Math.min(GATE - 190, v.x + v.w + 60); i++) { const x = i * 148 + (i * 53) % 90, q = (i * 7) % 6; if (inGap(x)) continue; const d = x - lx, near = d < 260 && d > -430, past = d <= -430, hopY = near ? Math.abs(Math.sin(t * 8 + i)) * 14 : 0; A().guard(x, gyAt(x) - 7 - hopY, { t, seed: i, s: 1.02, face: near ? 1 : -1, pose: near ? (q % 3 ? 'panic' : 'throw') : past ? 'wave' : q % 2 ? 'cheer' : 'stand', mood: near ? 'scared' : 'happy', hat: ['cap', 'hood', 'cap'][q % 3], hatCol: ['#8a3a34', '#30588a', '#a87428', '#4a7a4a', '#7a4a7a', '#b85a3a'][q], a: ['#a23a34', '#2f5f9a', '#c0862c', '#4a8a4a', '#8a5a9a', '#d8a868'][(q + 2) % 6], b: '#e8dcc0', beard: q === 3 ? '#d8d2c8' : q === 5 ? '#8a5a2c' : null }); }
    else if (v.x < 19000) for (let i = Math.floor((v.x - 60) / 530); i * 530 < v.x + v.w + 60; i++) { const x0 = i * 530 + 200; if (x0 < 9500 || x0 > 19000) continue; const run = Math.max(0, lx + 260 - x0), x = x0 + run * 1.25, y = gyAt(x) - 10; if (run > 900) continue; at(x, y - (run ? Math.abs(Math.sin(run * 0.045)) * 26 : 0), () => put(i % 2 ? 'hare' : 'fawn', 0, 0, [-30, -56, 36, 6], c => M().props.beast(c, i % 2 ? 'hare' : 'fawn'), 1.7), run ? -Math.cos(run * 0.045) * 0.3 : 0, 1.15); }
    else if (v.x < 29000) for (let i = Math.floor((v.x - 60) / 620); i * 620 < v.x + v.w + 60; i++) { const x = i * 620 + 330, y = gyAt(x) - 6; if (x < 19900 || x > 28900) continue; put('gst' + i % 2, x, y, [-60, -86, 60, 8], c => QB.rock(Quill.raw(c), 0, 4, 100, { mid: '#66707c' }, i % 2 + 3), 1.2); at(x + 2, y - 36 - (Math.abs(x - lx) < 340 ? Math.abs(Math.sin(t * 9)) * 9 : 0), () => { ctx.scale(i % 2 ? 1 : -1, 1); put('goat', 0, 0, [-30, -66, 38, 6], c => M().props.beast(c, 'goat'), 1.7); }, 0, 1.15); }
  }
  /* ---------- drawing: what is on the road ---------- */
  const box = { crates: [-54, -80, 54, 14], cabbages: [-56, -66, 56, 14], log: [-60, -66, 60, 12], hedge: [-76, -58, 76, 14], wall: [-58, -50, 60, 14], rock: [-56, -62, 56, 14], planks: [-54, -46, 54, 14] },
    OVER = [[-60, -132, 110, 200], [-110, -136, 200, 24], [-100, -142, 184, 200], [-112, -66, 112, 200]];
  function things(st, v, t) {
    for (const it of st.items) {
      if (it.x < v.x - 440 || it.x > v.x + v.w + 260) continue; const y = gyAt(it.x) + 7;
      if (it.kind === 'low' && !it.gone) { if (it.w === 'pane') { const s = it.phew ? 0 : Math.sin(t * 6) * 2; A().guard(it.x - 56, y, { t, seed: 1, face: 1, pose: it.phew ? 'cheer' : 'stand', hat: 'cap', a: '#4a8a4a', b: '#e8dcc0', mood: it.phew ? 'happy' : 'scared' }); A().guard(it.x + 56, y, { t, seed: 2, face: -1, pose: it.phew ? 'cheer' : 'stand', hat: 'cap', a: '#a86a34', b: '#e8dcc0', mood: it.phew ? 'happy' : 'scared' }); put('pane', it.x, y + s, [-48, -72, 48, 4], c => M().props.pane(c)); continue; } let dy = 0, a = 0; if (it.fall) { if (!it.fallT) continue; const u = L01(it.fallT / 0.85); dy = -(1 - u * u) * 560; a = (1 - u) * 5; if (u < 1) { ctx.fillStyle = 'rgba(4,6,16,' + (0.15 + 0.4 * u).toFixed(2) + ')'; ctx.beginPath(); ctx.ellipse(it.x, y - 2, 50 * (1.4 - 0.5 * u), 8, 0, 0, TAU); ctx.fill(); } } if (a) at(it.x, y + dy - 28, () => put('rock', 0, 28, box.rock, c => M().props.rock(c)), a, 1.15); else { put(it.w, it.x, y + dy, box[it.w], c => M().props[it.w](c)); if (it.w === 'rock') void 0; } }
      else if (it.kind === 'geese' && (!it.off || it.off < 2.4)) for (let i = 0; i < 5; i++) { const u = it.off || 0, sx = (i - 2) * 30, fy = u ? -u * (190 + i * 40) - Math.sin(u * 9 + i) * 8 : -Math.abs(Math.sin(t * 5 + i * 1.7)) * 3, fx = u * (i % 2 ? 260 : 90 + i * 60); at(it.x + sx + fx, y + fy, () => { ctx.scale(i % 2 && !u ? -1 : 1, 1); put('gs' + (u && Math.sin(t * 24 + i) > 0 ? 1 : 0), 0, 0, [-30, -48, 42, 5], c => M().props.goose(c, !!(u && Math.sin(t * 24 + i) > 0)), 1.7); }, u ? -0.2 : 0, 1.15); }
      else if (it.kind === 'rope') { const u = it.off || 0, y0 = y - 52; for (const s of [-1, 1]) Q().rogue(it.x + s * 74 + (u ? s * u * 130 : 0), y - (u ? Math.abs(Math.sin(u * 12)) * 9 : 0), { kind: s < 0 ? 'nick' : 'slim', pose: u ? 'run' : 'grab', face: u ? s : -s, t, s: 1.05, seed: it.x + s, mood: u ? 'scared' : '' }); if (!u) { for (const [w, col] of [[7, '#17131a'], [4, '#d9b87e']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(it.x - 62, y0 + 18); ctx.quadraticCurveTo(it.x, y0 + 30 + Math.sin(t * 9) * 4, it.x + 62, y0 + 18); ctx.stroke(); } for (let i = 0; i < 3; i++) { const X = it.x - 30 + i * 30; A().poly(ctx, [[X - 6, y0 + 25], [X + 6, y0 + 25], [X, y0 + 38]], i % 2 ? '#fff4d8' : '#e8483a'); } } }
      else if (it.kind === 'cart' && !it.gone) { const u = it.away ? L01(it.away / 1.5) : 0, s = 1.25 - u * 0.5, Y = y - u * 70; ctx.save(); ctx.globalAlpha = 1 - Math.max(0, u - 0.7) / 0.3; ctx.translate(it.x, Y); ctx.scale(s, s); Q().horse(108, 0, { ph: st.gal * 0.6, pose: 'gallop', coat: '#c9b8a8', mane: '#5a4a44', t, s: 0.82, tack: '#6a4a2a' }); put('hay', 0, -14, [-78, -124, 134, 4], c => M().props.haycart(c), 1.3); for (const x of [-38, 34]) at(x, -21, () => put('whw', 0, 0, [-26, -26, 26, 26], c => Q().coach.wheel(c, 23, '#8a6242', '#5d4030'), 1.4), it.x / 23); A().guard(54, -50, { t, seed: 3, s: 0.95, face: -1, pose: it.away ? 'wave' : 'panic', hat: 'cap', a: '#8a6a3a', beard: '#d8d2c8' }); ctx.restore(); }
      else if (it.kind === 'over' && it.k < 4) { const H = ROOF + 35, by = y - H; if (it.k === 1) put('oakt', it.x + 170, gyAt(it.x + 170) + 2, [-270, -680, 270, 24], c => M().oak(c, 0, 0, 46, 5, { h: 600 })); put('ov' + it.k, it.x, by, OVER[it.k], c => M().props.over[it.k](c, H), 1.3); }
      else if (it.kind === 'skim') put(it.x > B0 ? 'bard' : 'bar', it.x, y - ROOF - 7, [-104, -28, 104, 170], c => M().props.bar(c, ROOF + 7, it.x > B0), 1.3);
      else if (it.kind === 'rib') swallow(it, t);
    }
  }
  // every ribbon is carried by a swallow. Without it she flies up and away
  function swallow(it, t) {
    if (it.gone) return; if (it.done && it.t0 === undefined) it.t0 = t; const u = it.done ? t - it.t0 : 0; if (u > 1.6 || u < 0) return; const f = [0, 1, 2, 1][Math.floor(t * (u ? 14 : 9) + it.x) & 3], X = it.x + u * 150, Y = gyAt(it.x) - it.y + Math.sin(t * 3 + it.x) * 3 - (f - 1) * 1.2 - u * u * 190 - u * 40, took = u && it.took;
    ctx.save(); ctx.globalAlpha = 1 - Math.max(0, u - 1.1) / 0.5; if (!took) at(X, Y, () => put('rib', 0, 0, [-17, -17, 17, 25], c => M().props.ribbon(c), 1.8), Math.sin(t * 2.4 + it.x) * 0.16, 1.12); at(X, Y - 7, () => put('swl' + f, 0, 0, [-32, -48, 24, 6], c => M().props.bird(c, f), 1.9), u ? -0.5 : 0, 1.12); ctx.restore(); if (!u && Math.sin(t * 2.2 + it.x) > 0.95) glint(it.x + 6, Y - 6);
  }
  function glint(x, y) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#fffbe6'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 1.6 : 8, a = i * Math.PI / 4; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill(); ctx.restore(); }

  /* ---------- drawing: the train ---------- */
  const COATS = [['#ddd3c2', '#a8967c'], ['#7d4c32', '#2c1c17'], ['#a97444', '#e2d3aa'], ['#4a3834', '#1c1517']];
  function pair(st, lead, t) {
    const L = st.loose ? st.loose.gap : 0, rx = lead ? 335 + L : 215, X = st.x + rx, stand = st.state === 'start' || st.state === 'end', rear = st.state === 'start' && st.sT > 0.8, pull = st.state === 'haul' && st.pull && (st.pull[0] || st.pull[1]);
    for (const far of [1, 0]) { const x = X + far * 20, up = lift(st, x), y = gyAt(x) - up - far * 9 + 3, len = 14, sl = Math.atan2(footY(st, rx + len) - footY(st, rx - len), len * 2), [coat, mane] = COATS[(lead ? 0 : 2) + far]; ctx.fillStyle = 'rgba(10,6,16,' + (0.3 - Math.min(0.2, up * 0.003)).toFixed(2) + ')'; if (!inGap(x) && !(x > LIP && x < BANK)) { ctx.beginPath(); ctx.ellipse(x + 4, gyAt(x) + 4 - far * 9, 52, 6, 0, 0, TAU); ctx.fill(); }
      Q().horse(x, y, { ph: st.gal + (lead ? 0 : 2.1) + far * 0.7, pose: rear ? 'rear' : stand ? 'stand' : up > 5 ? 'jump' : 'gallop', air: L01(up / 60), rot: up > 5 || !stand ? sl * 0.75 : 0, coat, mane, tack: '#96393a', plume: '#c39a48', mood: rear || st.hurtT > 0 || pull ? 'wild' : '', t: t + far, sock: far ? null : '#efe6d4' }); }
  }
  function rope(x0, y0, x1, y1, sag, col, w) { ctx.strokeStyle = '#17131a'; ctx.lineWidth = w + 2.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag, x1, y1); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); }
  function traces(st, t) { const L = st.loose, a = [st.x + 122, spotY(st, 122, 36)], b = [st.x + 184, footY(st, 184) - 52]; rope(...a, ...b, 8, '#7a2a24', 4); const c = [st.x + 252, footY(st, 252) - 50], g = L ? L.gap : 0, d = [st.x + 300 + g, footY(st, 300 + g) - 50]; if (!L || L.home) rope(...c, ...d, 6, '#7a2a24', 4); else { const k = L.hook, w = Math.sin(t * 14) * 12; if (k > 0) rope(...c, c[0] + (d[0] - c[0]) * (0.3 + 0.7 * k), c[1] + (d[1] - c[1]) * k, 10, '#e2a838', 4); else rope(...c, c[0] + 34, c[1] + 40 + w, 10, '#7a2a24', 4); rope(...d, d[0] - 40, d[1] + 36 - w, 8, '#7a2a24', 4); } }
  function wagon(st, x, y, a, t, fire) {
    at(x, y, () => { ctx.fillStyle = 'rgba(10,6,16,0.28)'; ctx.beginPath(); ctx.ellipse(0, 6, 92, 8, 0, 0, TAU); if (!a) ctx.fill(); put('wag', 0, 0, [-90, -92, 128, 6], c => Q().coach.wagon(c)); [[0, -50], [1, -6], [2, 40]].forEach(([k, X]) => { if (k === 0 && st.stolen) return; at(X, -82, () => put('trk' + k, 0, 0, [-34, -74, 34, 4], c => Q().coach.trunk(c, k)), Math.sin(st.gal * 0.7 + k) * 0.02); }); for (const X of [-50, 50]) at(X, -21, () => put('whw', 0, 0, [-26, -26, 26, 26], c => Q().coach.wheel(c, 23, '#8a6242', '#5d4030'), 1.4), st.roll / 23); if (fire) { for (const [X, Y, s] of [[40, -100, 1.1], [18, -84, 0.8], [58, -84, 0.9]]) A().flame(X, Y, s * fire, t, X); shine(40, -110, 130 * fire, 0.7); Lumen.lamp(40, -110, 230, '#ff9a40', 0.9); } }, a);
  }
  function coach(st, t) {
    const y0 = (footY(st, -66) + footY(st, 70)) / 2 + 2, tip = st.state === 'tip' ? ease(L01(st.sT / 0.45)) * 1.25 : 0, a = frameA(st, -66, 70) + tip, sway = st.state === 'go' ? Math.sin(st.gal * 0.5) * 0.008 * (st.v / 260) + (st.hurtT > 0 ? Math.sin(t * 40) * 0.02 * st.hurtT : 0) : 0, gold = st.gold ? '#e6c25a' : '#c39a48';
    if (st.state !== 'leap' || st.x < LIP || st.x > BANK) { ctx.fillStyle = 'rgba(10,6,16,0.32)'; if (!inGap(st.x)) { ctx.beginPath(); ctx.ellipse(st.x + 6 + tip * 118, gyAt(st.x) + 7, 116 - tip * 40, 10, 0, 0, TAU); ctx.fill(); } }
    ctx.save(); ctx.translate(st.x + (tip ? 90 * tip : 0), y0 - (tip ? Math.max(0, 70 * Math.sin(tip) - 26 * Math.cos(tip) + 26, 138 * Math.sin(tip) - 26 * Math.cos(tip)) : 0)); // (it goes over on its front wheel and then its nose, not into the road)
     ctx.rotate(a); at(0, -st.bump, () => { const run = st.state === 'end' && st.sT > 0.7; ctx.fillStyle = '#3a1f28'; ctx.fillRect(-24, -134, 48, 52); if (!run) Q().king(0, -84, { pose: 'window', mood: st.king > 0 || st.state === 'tip' || st.state === 'leap' ? 'scared' : st.state === 'start' ? 'happy' : 'scared', t, s: 1.12 }); put('shell', 0, 0, [-112, -156, 146, 8], c => Q().coach.shell(c), 1.4); if (st.mend > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = st.mend * 0.4; put('shell', 0, 0, [-112, -156, 146, 8], c => Q().coach.shell(c), 1.4); } }, sway);
    for (const [x, r] of [[-66, 34], [70, 28]]) at(x, -r + 2, () => { put('wh' + r + (st.gold ? 'g' : ''), 0, 0, [-r - 3, -r - 3, r + 3, r + 3], c => Q().coach.wheel(c, r, gold, st.gold ? '#b98d3e' : '#96393a'), 1.4); }, st.roll / r); ctx.restore();
  }
  function pip(st, t) {
    const [x, y] = heroAt(st, 0), jump = st.jumps.some(j => j.own && leadX(st) > j.x0 && leadX(st) < j.x0 + j.len), wh = st.whip > 0, hx = x + 17, hy = y - 24 - (jump ? 10 : 0), L = st.loose ? st.loose.gap : 0, o = { s: 1.32, face: 1, pose: 'sit', mood: st.state === 'leap' ? 'wow' : st.stag > 0 ? 'scared' : wh || st.fast || st.reined ? 'fierce' : '', rot: tiltAt(st, 100) * 0.8 + (st.reined || st.state === 'haul' && st.pull && st.pull[0] ? -0.36 : st.fast ? 0.14 : 0), hands: wh ? [[13, -30 - st.whip * 30], [12, -14]] : st.reined ? [[3, -18], [4, -15]] : [[13, -17 - (jump ? 7 : 0)], [12, -13 - (jump ? 7 : 0)]] }; if (st.state === 'leap') { o.hands = [[13, -36], [-13, -36]]; }
    for (const [rx, k] of [[215, 0], [335 + L, 1]]) { const mx = st.x + rx + 74, my = footY(st, rx + 60) - 88 + Math.sin(st.gal + (k ? 0 : 2.1) + 1) * 3; rope(hx, hy + 8, mx, my, st.reined ? 2 : 18, '#8a3a2c', 1.8); }
    Lens.hero(0, x, y, o);
    if (wh) { const u = 1 - st.whip / 0.3, [tx, ty] = st.whipAt, ax = x + 18, ay = y - 46, k = u < 0.45 ? ease(u / 0.45) : 1 - (u - 0.45) * 0.9, ex = ax + (tx - ax) * k, ey = ay + (ty - ay) * k; for (const [w, col] of [[5.4, '#17131a'], [2.8, '#c98a4a']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.bezierCurveTo(ax + (ex - ax) * 0.3, ay - 90 * (1 - u), ax + (ex - ax) * 0.7, ey - 60 * Math.sin(u * 5), ex, ey); ctx.stroke(); } } else rope(x + 16, y - 20, x + 34, y - 62, 0, '#6a3a1c', 2.6);
  }
  function pillow(x, y, a, s = 1) { at(x, y, () => put('pil', 0, 0, [-26, -20, 26, 20], c => M().props.pillow(c), 1.8), a, s); }
  function bo(st, t) {
    const b = st.bo; let [x, y] = heroAt(st, 1); const o = { s: 1.32, face: b.face, vx: b.vx, vy: -b.vy, air: !b.g, mood: st.state === 'leap' ? 'wow' : '' };
    if (b.out > 0) { const u = 1 - b.out / S.outT; if (b.why === 'fall' || u > 0.45) { const X = st.x - (st.wag.on ? 330 : 142) + 0, Y = gyAt(X); rope(st.x - (st.wag.on ? 290 : 104), Y - 62, X - 6, Y - 40 - Math.abs(Math.sin(t * 9)) * 12, 6, '#c9a268', 3); Lens.hero(1, X - 6, Y - 6 - Math.abs(Math.sin(t * 9)) * 12, { s: 1.32, face: 1, pose: 'hang', rot: -1.05 + Math.sin(t * 9) * 0.2, air: true, mood: 'dizzy' }); if (Math.random() < 0.5) A().fx(st, X - 14, Y, (q, r) => FX.dust(q, r, -1, 2)); } else { const k = u / 0.45; Lens.hero(1, st.x + b.kx + (b.kd < 0 ? -1 : 1) * k * 120, b.ky - Math.sin(k * Math.PI) * 60 + k * k * 60, { s: 1.32, face: b.face, rot: k * 6 * (b.kd < 0 ? -1 : 1), air: true, mood: 'dizzy' }); } return; }
    let px = x + b.face * 25, py = y - 14, pa = b.face * 0.42; if (b.duck) { o.pose = 'crouch'; o.sy = 0.62; o.sx = 1.16; o.vx = 0; py = y - 30; px = x - b.face * 4; pa = 0; } else if (b.act > 0) { const u = 1 - b.act / 0.26, a = -2.2 + ease(u) * 3.1; px = x + b.face * (Math.sin(a + 0.6) * 34 + 10); py = y - 30 - Math.cos(a + 0.6) * 30; pa = b.face * a; o.hands = [[b.face * (6 + 10 * u), -34 + 22 * u], [b.face * (9 + 8 * u), -28 + 18 * u]]; o.mood = 'fierce'; o.rot = b.face * (-0.14 + 0.34 * u); ctx.save(); ctx.globalAlpha = 0.35 * (1 - u); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(x + b.face * 6, y - 28, 40, b.face > 0 ? -1.9 : Math.PI + 1.9, b.face > 0 ? -1.9 + u * 2.4 : Math.PI + 1.9 - u * 2.4, b.face < 0); ctx.stroke(); ctx.restore(); }
    else if (b.hook) { o.pose = 'push'; o.face = 1; o.rot = 0.4; o.mood = 'fierce'; px = null; } else if (st.state === 'haul' && st.pull && st.pull[1]) { o.pose = 'pull'; o.face = 1; o.rot = -0.4; o.mood = 'fierce'; px = null; } else if (!b.g) o.hands = [[b.face * 12, -26], [b.face * 14, -20]]; else { o.hands = [[b.face * 13, -20], [b.face * 11, -14]]; if (st.state === 'leap') { o.pose = 'cheer'; delete o.hands; px = null; } }
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; const s = under(st, b.x); if (s && !b.duck) { ctx.beginPath(); const [qx, qy] = spot(st, b.x, s[2]); ctx.ellipse(qx, qy + 1, 17, 3.2, tiltAt(st, b.x), 0, TAU); ctx.fill(); } o.rot = (o.rot || 0) + tiltAt(st, b.x) * 0.85; ctx.globalAlpha = b.inv > 0 && Math.floor(t * 16) % 2 ? 0.55 : 1; Lens.hero(1, x, y, o); if (px != null) pillow(px, py, pa, b.act > 0 ? 1.05 : 0.86); ctx.globalAlpha = 1;
  }
  function gang(st, t, part) {
    for (const q of st.bad) {
      const fly = q.st === 'off', x = q.k === 'rider' ? st.x + q.x : spot(st, q.x, q.y)[0]; if (q.k === 'rider') { if (part !== 1) continue; const jx = st.items.find(it => it.kind === 'low' && !it.gone && Math.abs(it.x - x) < 90), g = gaps.find(p => x > p[0] - 50 && x < p[1] + 50), up = jx ? Math.cos((x - jx.x) / 90 * 1.57) * 62 : g ? Math.cos((x - (g[0] + g[1]) / 2) / ((g[1] - g[0]) / 2 + 50) * 1.57) * 62 : 0, y = gyAt(x) + 20 - up, gone = fly && !q.ride; if (!gone || q.t < 1.4) { ctx.globalAlpha = 1; const hx = gone ? x - q.vx * q.t + q.t * 420 : x, hy = fly && !gone ? 0 : 0; ctx.fillStyle = 'rgba(10,6,16,0.3)'; ctx.beginPath(); ctx.ellipse(hx, gyAt(hx) + 23, 50, 7, 0, 0, TAU); ctx.fill(); Q().horse(hx, y - hy, { ph: st.gal + 1.3, pose: up > 8 ? 'jump' : 'gallop', air: L01(up / 50), coat: '#2c2428', mane: '#0e0a0c', tack: '#5a5a68', rein: '#5a5a68', t, mood: 'wild', s: 1.06 }); } Q().rogue(x - (fly ? 0 : 4), fly ? y - 78 + (q.oy || 0) : y - 84 - Math.sin(st.gal + 1.9) * 2, { kind: 'nick', pose: fly ? (q.laugh ? 'wave' : 'fly') : q.st === 'work' && q.t > 1.6 ? 'grab' : 'ride', face: q.laugh ? 1 : -1, t, s: 1.2, rot: fly && !q.laugh ? q.t * -9 : 0 }); if (q.st === 'work') { const k = L01(q.t / 3.1); ring(x, y - 160, k); } continue; }
      if (part !== 0) continue; let y = spotY(st, q.x, q.y) - (q.hop || 0), X = x, o = { kind: q.k, face: q.face, t, s: q.k === 'moll' ? 1.18 : q.k === 'fox' ? 1.22 : 1.2, seed: q.seed };
      if (q.st === 'in') { const T = q.k === 'fox' ? 0.9 : 0.72, u = L01(q.t / T); if (q.from === 'back') { X = x - (1 - u) * (st.wag.on ? 90 : 60); y += (1 - u) * 60 - Math.sin(u * Math.PI) * 34; o.face = 1; o.pose = u < 0.5 ? 'hang' : 'run'; } else { X = x + (1 - u) * 170; y -= (1 - u) * 250 + Math.sin(u * Math.PI) * 40; o.pose = q.k === 'slim' ? 'hang' : 'fly'; o.rot = q.k === 'slim' ? 0 : (1 - u) * -1.2; if (q.k === 'slim') { ctx.strokeStyle = '#c9a268'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X, y - 50); ctx.lineTo(X + 90, y - 460); ctx.stroke(); } } }
      else if (fly) { y += q.oy || 0; o.pose = q.laugh ? 'wave' : 'fly'; o.rot = q.laugh ? 0 : q.t * 8 * Math.sign(q.vx || 1); o.held = q.held; if (q.laugh) o.mood = 'happy'; }
      else if (q.k === 'nick') { o.pose = q.st === 'walk' ? 'run' : 'grab'; if (q.st === 'work') { o.face = 1; ring(X, y - 74, L01(q.t / S.prank)); } } else if (q.k === 'slim') { o.pose = 'grab'; o.face = -1; o.held = 0; ring(X, y - 86, L01(q.t / 5.2)); }
      else if (q.k === 'moll') { o.pose = q.st === 'slam' ? 'slam' : q.st === 'open' ? 'stun' : 'block'; o.u = q.st === 'slam' ? L01(q.t / 0.62) : 0; if (q.clang > 0) X += Math.sin(t * 70) * 3; if (q.st === 'slam' && !q.done) tell(X + q.face * 40, y, 44); }
      else { o.pose = q.st === 'crouch' ? 'crouch' : q.st === 'dash' ? 'dash' : q.st === 'dizzy' ? 'stun' : q.st === 'back' ? 'fly' : 'stand'; if (q.st === 'dash') { ctx.save(); for (let i = 1; i < 4; i++) { ctx.globalAlpha = 0.22 / i * 2; Q().rogue(X - q.face * i * 26, y, { kind: 'fox', pose: 'dash', face: q.face, t, s: 1.22 }); } ctx.restore(); } if (q.st === 'crouch') { ctx.strokeStyle = 'rgba(255,90,60,' + (0.4 + 0.4 * Math.sin(t * 22)).toFixed(2) + ')'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.setLineDash([12, 10]); ctx.lineDashOffset = -t * 90 * q.face; ctx.beginPath(); ctx.moveTo(X + q.face * 22, y - 12); ctx.lineTo(X + q.face * 160, spotY(st, q.x + q.face * 150, ROOF) - 12); ctx.stroke(); ctx.setLineDash([]); } for (let i = 0; i < q.hp; i++) { at(X - 13 + i * 13, y - 92, () => put('foxp', 0, 0, [-7, -7, 7, 7], c => A().charge(c, 0, 0, 6, 'star', '#ddb04c'), 1.8)); } }
      if (q.st !== 'in' && !fly) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(X, spotY(st, q.x, q.y) + 1, q.k === 'moll' ? 27 : 17, 3.4, tiltAt(st, q.x), 0, TAU); ctx.fill(); o.rot = tiltAt(st, q.x) * 0.8; } Q().rogue(X, y, o); if (q.k === 'moll' && q.st === 'open') stars(X, y - 88, t); if (q.k === 'fox' && q.st === 'dizzy') stars(X, y - 78, t);
    }
  }
  function ring(x, y, k) { ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(16,12,20,0.75)'; circle(x, y, 13); ctx.stroke(); ctx.lineWidth = 4.4; ctx.strokeStyle = k > 0.6 ? '#ff5a3a' : '#ffc53d'; ctx.beginPath(); ctx.arc(x, y, 13, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1.6, y - 7, 3.2, 8); circle(x, y + 4.6, 1.9); ctx.fill(); }
  function tell(x, y, r) { ctx.strokeStyle = 'rgba(255,90,60,0.8)'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.ellipse(x, y - 1, r, 6, 0, 0, TAU); ctx.stroke(); }
  function stars(x, y, t) { for (let i = 0; i < 4; i++) { const a = t * 5 + i * TAU / 4; ctx.save(); ctx.translate(x + Math.cos(a) * 20, y + Math.sin(a) * 6); ctx.rotate(t * 3 + i); ctx.fillStyle = '#17131a'; star5(6.6); ctx.fillStyle = '#ffe06a'; star5(4.8); ctx.restore(); } }
  function star5(r) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.5708 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.fill(); }
  function flying(st, t) {
    for (const b of st.bits) { ctx.globalAlpha = Math.min(1, 5 - b.t); at(b.x, b.y, () => { if (b.k === 'beam') { ctx.scale(b.s / 11, b.s / 11); put('bb' + b.seed, 0, 0, [-26, -8, 26, 8], c => M().props.chip(c, b.seed), 1.4); } else if (b.k === 'stone') { ctx.scale(b.s / 14, b.s / 14); put('bs' + b.seed, 0, 0, [-18, -18, 18, 14], c => QB.rock(Quill.raw(c), 0, 10, 28, { mid: '#7b8691' }, b.seed), 1.4); } else if (b.k === 'cab') put('cab', 0, 0, [-15, -15, 15, 15], c => M().props.sprig(c), 1.6); else if (b.k === 'crown') Q().crown(ctx, 0, 8, 1); }, b.a); } ctx.globalAlpha = 1;
    for (const r of st.rockets || []) { const a = Math.atan2(r.vy, r.vx); ctx.strokeStyle = 'rgba(255,220,150,0.7)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(r.x - Math.cos(a) * 34, r.y - Math.sin(a) * 34); ctx.lineTo(r.x, r.y); ctx.stroke(); at(r.x, r.y, () => { ctx.fillStyle = '#17131a'; ctx.fillRect(-9, -4, 18, 8); ctx.fillStyle = r.c; ctx.fillRect(-8, -3, 16, 6); }, a); shine(r.x, r.y, 34, 0.6); if (Math.random() < 0.6) A().fx(st, r.x, r.y, (X, Y) => FX.sparks(X, Y, 1, r.c)); }
  }
  function gateFront(st, v, t) {
    WAY.forEach(([a, b, k]) => { for (const [x, s] of [[a, 1], [b, -1]]) if (x > v.x - 140 && x < v.x + v.w + 140) put('mth' + k + s, x, gyAt(x), [-130, -640, 130, 60], c => M().mouth(c, k, s), 1); });
    const g = st.gate; if (g || st.x < GATE + 900) { const T = g ? g.t : -1, y = gyAt(GATE + 20), b = g && g.smash ? 0 : T < 0 ? 380 : g.shut ? Math.max(0, 170 - 900 * (g.t9 || 0) * (g.t9 || 0)) : K.lerp(380, 172, Math.pow(L01(T / 4.0), 1.2)); if (!(g && g.smash) && g && GATE > v.x - 100 && GATE < v.x + v.w + 100) { at(GATE + 20, y - b, () => { ctx.strokeStyle = '#17131a'; ctx.lineWidth = 6; for (const x of [-40, 40]) { ctx.beginPath(); ctx.moveTo(x, -190); ctx.lineTo(x, -520); ctx.stroke(); } put('grate', 0, 0, [-76, -200, 76, 16], c => M().props.grate(c)); }); if (T >= 0 && !g.shut && Math.random() < 0.2) A().fx(st, GATE + 20 + rnd(-60, 60), y - b, (X, Y) => FX.dust(X, Y, 0, 1)); } }
  }
  function finish(st, v, t) {
    if (v.x + v.w < BANK) return; const x0 = CAKE - 270, y0 = gyAt(x0) - 10; put('stand', x0, y0, [-250, -310, 250, 10], c => M().props.stand(c)); const wild = st.state === 'end' && st.sT > 2.6; for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const x = x0 - 176 + i * 44 + (r % 2) * 14, y = y0 - 24 - r * 40; A().guard(x, y - (wild || st.state === 'haul' ? Math.abs(Math.sin(t * 7 + i * 1.3 + r)) * 9 : 0), { t: t + i, seed: i + r * 7, s: 0.84, pose: wild ? 'cheer' : st.state === 'haul' ? 'panic' : i % 3 ? 'wave' : 'cheer', mood: st.state === 'haul' ? 'scared' : 'happy', hat: ['cap', 'hood', 'cap'][i % 3], a: ['#a23a34', '#2f5f9a', '#c0862c', '#4a8a4a', '#8a5a9a'][(i + r) % 5], b: '#e8dcc0', hatCol: ['#8a3a34', '#30588a', '#a87428', '#4a7a4a'][(i * 3 + r) % 4], face: i % 2 ? 1 : -1 }); } put('standf', x0, y0, [-250, -40, 250, 10], c => M().props.standFront(c));
    const cy = gyAt(CAKE) + 8; if (st.splat) { at(CAKE, cy, () => { ctx.transform(1.2, 0, 0, 0.66, 26, 0); put('cake', 0, 0, [-110, -216, 110, 6], c => M().props.cake(c)); }); } else put('cake', CAKE, cy, [-110, -216, 110, 6], c => M().props.cake(c)); if (st.foxIn) { const u = st.foxIn; if (u < 0.55) Q().rogue(CAKE - 40 + u * 72, cy - 640 + u / 0.55 * 470, { kind: 'fox', pose: 'fly', t, s: 1.22, rot: u * 9 }); else { ctx.save(); ctx.beginPath(); ctx.rect(CAKE - 100, cy - 400, 200, 208); ctx.clip(); Q().rogue(CAKE, cy - 146, { kind: 'fox', pose: 'stun', t, s: 1.22 }); ctx.restore(); put('cream', CAKE, cy - 190, [-56, -16, 56, 16], c => QB.billow(Quill.raw(c), [[-34, 2, 11], [-14, -1, 12], [8, 0, 12], [30, 2, 11]], { lite: '#fbf2de', mid: '#e8d8c0', dark: '#bfa698', ink: '#5a4038' }, 3), 1.6); stars(CAKE, cy - 246, t); } }
  }
  function draw(st) {
    const t = st.clock; Lens.flow(st.camX, st.camY); Lens.layer(1, st.camX, st.camY, v => {
      behind(st, v, t); bridge(st, v, t, 0); road2(st, v); bridge(st, v, t, 1); finish(st, v, t); const wf = st.wag.free; if (wf && !wf.z) wagon(st, wf.x, gyAt(wf.x), 0, t, 1); things(st, v, t);
      if (st.state === 'start') A().guard(486, gyAt(486), { t, seed: 2, s: 1.2, face: -1, pose: 'cheer', hat: 'cap', a: '#c2323c', b: '#f6ead0', hatCol: '#c2323c' }), horn(486 - 10, gyAt(486) - 40, st.sT);
      if (st.wag.on && st.state !== 'tip') { const y = (footY(st, -265) + footY(st, -165)) / 2; wagon(st, st.x - 215, y, frameA(st, -265, -165), t, st.fuse ? Math.min(1.25, 0.5 + st.fuse.t * 0.14) : 0); } else if (st.wag.on) wagon(st, st.x - 245, gyAt(st.x - 245), -0.06, t, 0);
      if (st.strike > 0) { const x = st.x - 176, y = spotY(st, -176, 120); ctx.save(); ctx.globalAlpha = Math.min(1, st.strike * 3); for (const [w, col] of [[22, 'rgba(150,180,255,0.35)'], [10, 'rgba(210,225,255,0.7)'], [4, '#ffffff']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x + 70, y - 640); for (const [a, b] of [[20, -500], [62, -380], [4, -260], [36, -140], [0, 0]]) ctx.lineTo(x + a, y + b); ctx.stroke(); } ctx.restore(); Lumen.lamp(x, y, 420, '#cfdcff', 1); }
      if (st.state !== 'tip') { traces(st, t); pair(st, false, t); pair(st, true, t); } else { ctx.save(); pair(st, true, t); ctx.restore(); }
      coach(st, t); if (st.state !== 'tip') { gang(st, t, 0); pip(st, t); bo(st, t); gang(st, t, 1); } else { const u = L01(st.sT / 0.6); for (const id of [0, 1]) Lens.hero(id, st.x + (id ? -60 : 210) + u * 40, gyAt(st.x + (id ? -60 : 210)) - Math.sin(u * Math.PI) * 120, { s: 1.32, mood: 'dizzy', pose: u < 1 ? '' : 'sit', air: u < 1, rot: u < 1 ? u * 6 : 0, face: id ? 1 : -1 }); }
      if (wf && wf.z && wf.t < 1.75) wagon(st, wf.x, gyAt(wf.x) + (wf.y || 0) + 30, wf.a || 0, t, 1); if (st.state === 'end') { const T = st.sT, u = L01((T - 0.7) / 0.9), kx = st.x + 6, ky = gyAt(st.x) + 20; if (T > 0.7) Q().king(kx + Math.sin(T * 3) * (T < 2.6 ? 12 : 0), ky - (T > 2.7 ? Math.abs(Math.sin(T * 8)) * 16 : 0) + (1 - u) * -26, { pose: T > 2.7 ? 'cheer' : 'dizzy', mood: T > 2.7 ? 'happy' : 'dizzy', t, s: 1.35 }); } gateFront(st, v, t); flying(st, t); if (st.x > 9000 && st.x < 9500 || st.x > 19000 && st.x < 29700) Lumen.lamp(st.x + 40, gyAt(st.x) - 100, 380, '#ffdca8', 0.3);
    }); frontLayer(st); weather(st, t);
  }
  function horn(x, y, T) { const blow = T > 0.2 && T < 1.2; at(x, y, () => { put('horn', 0, 0, [-80, -40, 8, 28], c => { c = Quill.raw(c); const P = TPen; Quill.line(c, [2, 0, -52, -14], 7.4, P.INK, { a: 0, b: 0 }); Quill.line(c, [2, 0, -52, -14], 4.6, '#c39a48', { a: 0, b: 0 }); Quill.line(c, [0, -1.6, -50, -15], 1.2, '#f0dca0', { a: 0, b: 0 }); P.iron(c, P.poly(-48, -18, -58, -23, -73, -35, -73, -4, -58, -9, -48, -10), '#c39a48', { w: 1.6 }); P.cloth(c, P.poly(-42, -10, -16, -3, -16, 21, -29, 17, -42, 14), '#8f3438', { n: 3, hem: '#d8b468' }); A().charge(c, -29, 4, 7, 'crown', '#e2c98e'); }, 1.8); if (blow) for (let i = 0; i < 3; i++) { ctx.strokeStyle = 'rgba(255,248,224,' + (0.8 - ((T * 3 + i / 3) % 1) * 0.8).toFixed(2) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-70, -18, 14 + ((T * 3 + i / 3) % 1) * 60, 2.6, 3.9); ctx.stroke(); } }, blow ? Math.sin(T * 40) * 0.03 : 0); }
  function frontLayer(st) { Lens.layer(1.4, st.camX, 0, v => { const w = 1250; for (let i = Math.floor((v.x - 330) / w); i * w < v.x + v.w; i++) { const x = i * w + 420 + (i * 137) % 300, wx = (x - 330) / 1.4 + 330; if (i < 0 || kind(wx) !== 1 || WAY.some(q => wx > q[0] - 300 && wx < q[1] + 400)) continue; ctx.save(); ctx.translate(x, -44); if (i % 2) { ctx.translate(290, 0); ctx.scale(-1, 1); } ctx.rotate(Math.sin(st.clock * 1.1 + i) * 0.012); put('bough' + (i % 2), 0, 0, [-24, -60, 310, 150], c => M().bough(c, i % 2), 1.1); ctx.restore(); } }, 1); }
  function weather(st, t) {
    const c = st.x + 215, [a, b, m] = zone(c), rain = Math.min(1, (a === 2 ? 1 - m : 0) + (b === 2 ? m : 0)) * (WAY.some(q => c > q[0] && c < q[1]) ? 0.4 : 1), leaf = (a === 1 ? 1 - m : 0) + (b === 1 ? m : 0), sun = (a === 2 && m > 0 ? m : a === 3 ? 1 : 0); ctx.save(); ctx.lineCap = 'round';
    if (rain > 0.05) for (let i = 0; i < 120; i++) { const q = (i * 0.618) % 1, sp = 900 + q * 700, x = ((i * 97 - t * (280 + st.v * (0.6 + q * 0.6))) % 1100 + 1100) % 1100 - 60, y = (i * 53 + t * sp) % 620 - 40, l = 16 + q * 26; ctx.strokeStyle = 'rgba(200,220,250,' + (rain * (0.14 + q * 0.26)).toFixed(2) + ')'; ctx.lineWidth = 0.9 + q * 1.3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - l * 0.42, y + l); ctx.stroke(); }
    if (leaf > 0.05) for (let i = 0; i < 26; i++) { const q = (i * 0.618) % 1, x = ((i * 113 - t * (60 + st.v * (0.5 + q))) % 1080 + 1080) % 1080 - 50, y = ((i * 71 + t * (36 + q * 50)) % 600) - 20 + Math.sin(t * 2 + i) * 14; ctx.save(); ctx.translate(x, y); ctx.rotate(t * (1 + q * 2) + i); ctx.globalAlpha = leaf * 0.9; const z = 0.7 + q * 0.5; ctx.scale(z, z); put('lf' + i % 4, 0, 0, [-10, -8, 12, 8], c => QB.leaf(Quill.raw(c), -8, 0, 16, 0, ['#c79a44', '#b06a34', '#93994a', '#d0b058'][i % 4]), 1.8); ctx.restore(); }
    if (sun > 0.05) for (let i = 0; i < 30; i++) { const q = (i * 0.618) % 1, x = ((i * 91 - t * (30 + st.v * 0.5 * q)) % 1060 + 1060) % 1060 - 40, y = 500 - ((i * 47 + t * (14 + q * 20)) % 480); ctx.fillStyle = 'rgba(255,230,160,' + (sun * (0.3 + 0.4 * Math.sin(t * 3 + i))).toFixed(2) + ')'; circle(x, y, 1 + q * 1.5); ctx.fill(); }
    const f = L01((st.v - 290) / 55); if (f > 0) for (let i = 0; i < 15; i++) { const q = (i * 0.618) % 1, x = 1150 - ((t * (1300 + q * 900) + i * 233) % 1500), y = 30 + ((i * 71) % 440); ctx.strokeStyle = 'rgba(255,255,255,' + (f * (0.08 + q * 0.12)).toFixed(3) + ')'; ctx.lineWidth = 1 + q * 1.8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 100 + q * 150, y); ctx.stroke(); } ctx.restore();
  }

  /* ---------- HUD ---------- */
  const icRib = c => { c.scale(0.62, 0.62); c.translate(0, -4); M().props.ribbon(c); }, icCrown = c => Q().crown(c, 0, 7, 0.82);
  function hud(st) {
    Lens.time(st.waiting); HUD.count(0, icRib, st.ribs, RIBS); HUD.count(1, icCrown, Math.max(0, st.crowns), S.crowns + (st.gold ? 4 : 0)); if (st.waiting) HUD.say(K.BREAK, 0.4); if (st.msg && st.msg.gold) K.drawMsg(st, st.msg, W);
    const X = x => Lens.sx(x - st.camX), Y = y => Lens.sy(y - st.camY), out = st.state === 'tip' ? L01((st.sT - 0.85) / 0.36) : 0, k = Math.max(ease(st.irisIn), ease(out)); if (k > 0) Lens.iris(k, X(st.x + 40), Y(gyAt(st.x) - 110));
    if (st.fuse) { const u = 1 - st.fuse.t / st.fuse.T; HUD.meter(X(st.x - 180), Y(spotY(st, -180, 82) - 92), 90, u, u < 0.35 ? '#ff5a3a' : '#ffb04a'); } if (st.loose && st.loose.hook > 0 && !st.loose.home) { const [x, y] = heroAt(st, 1); HUD.meter(X(x), Y(y - 70), 80, st.loose.hook); }
    if (st.waiting || k > 0.3 || G.introT > 0) return; const P = plan(st), p = P.p, o = P.o, b = st.bo, i0 = G.players[0].input, i1 = G.players[1].input, say = (id, w, s, up = 62) => { const [x, y] = heroAt(st, id); A().prompt(st, id, x + (id ? 0 : 12), y - up, w, s); };
    const step = w => { if (o.dir) say(1, o.jump || b.vy > 0 && !b.g ? [o.dir > 0 ? 'right' : 'left', 'jump'] : o.dir > 0 ? 'right' : 'left', w); };
    if (st.state === 'haul') { if (!i0.left && !i0.act) say(0, 'left', 'Whoa!'); if (!i1.left && !i1.act) say(1, 'act', 'Brake!'); return; } if (st.state !== 'go') return;
    if (p.hop) say(0, 'act', 'Jump!'); else if (p.soonW && p.whip) say(0, 'act', 'Whip'); else if (p.cart && !i0.left) say(0, 'left', 'Slow'); else if (p.soon && p.why === 'jump') say(0, p.wide ? ['right', 'jump'] : 'jump', p.wide ? 'Far!' : ''); else if (p.soon && p.why === 'whip') { if (p.whip) say(0, 'act', 'Whip'); } else if (p.fast && (p.wide || !i0.right)) say(0, 'right', 'Gallop');
    if (b.out > 0) return; if (o.hop) say(1, 'act', 'Jump!'); else if (o.warn === 'down') say(1, 'down', 'Duck'); else if (o.warn === 'jump' && b.g) say(1, 'jump', '');
    else if (o.why === 'hook') { if (o.hold) { if (!b.hook) say(1, 'act', 'Hold'); } else step('Catch them'); } else if (o.why === 'coupling') { if (o.dir) step('Unhook it'); else say(1, 'act', 'Whack!'); }
    else if (o.q) { const q = o.q; if (q.k === 'moll' && q.st === 'slam') say(1, 'jump', ''); else if (q.k === 'fox' && ['crouch', 'dash'].includes(q.st)) { if (o.leap || q.st === 'dash' && b.g) say(1, 'jump', ''); } else if (Math.abs(q.x - b.x) < 60 && Math.abs(q.y - b.y) < 56 && (q.k !== 'moll' || q.st === 'open') && (q.k !== 'fox' || q.st === 'dizzy') && q.st !== 'in' && b.g) say(1, 'act', 'Whack'); else if (q.k !== 'moll' && q.k !== 'fox' && q.st !== 'in' || q.st === 'open' || q.st === 'dizzy') step(''); }
    else if (o.q) { const q = o.q; if (q.k === 'moll' && q.st === 'slam') say(1, 'jump', ''); else if (q.k === 'fox' && q.st === 'crouch') { if (q.t > 0.3) say(1, 'jump', ''); } else if (Math.abs(q.x - b.x) < 60 && Math.abs(q.y - b.y) < 56) { if ((q.k !== 'moll' || q.st === 'open') && (q.k !== 'fox' || q.st === 'dizzy')) say(1, 'act', 'Whack'); } else if (q.k !== 'moll' && q.k !== 'fox' && q.st !== 'in' || q.st === 'open' || q.st === 'dizzy') say(1, q.x > b.x ? 'right' : 'left', ''); }
  }

  MODES.royalcarriage = {
    S, plan, heroAt, CP, PART, EV, RIBS,
    medals: { bronze: 'Bring the King to his tournament', goals: [{ key: 'time', gold: S.goldT, silver: S.silverT }, { key: 'hurt', gold: 4, silver: 10, text: n => 'The King loses ' + n + ' crowns at most', gap: (v, n) => Math.ceil(v - n) + ' fewer crowns lost' }, { key: 'ribs', gold: 54, silver: 34, more: true, text: n => 'At least ' + n + ' of the ' + RIBS + ' ribbons', gap: (v, n) => Math.ceil(n - v) + ' more ribbons' }] },
    medalValues() { const st = G.mst; return { hurt: st.stats.hurt, ribs: st.ribs }; },
    music() { const st = G.mst; if (!st || !st.items) return null; return { song: st.state === 'start' ? 'medieval' : st.state === 'end' ? 'medieval' : st.k === 2 ? 'royalstorm' : st.k === 3 || st.gate && st.gate.t >= 0 && !st.gate.shut ? 'royalfinal' : 'royalride' }; },
    setup(st, L) {
      st.stats = { jumps: 0, cleared: 0, crashes: 0, whips: 0, bandits: 0, ducks: 0, tumbles: 0, hurt: 0, tips: 0, helps: 0, gate: 0, hooked: 0, unhooked: 0, roomT: [] };
      st.ribs = 0; st.inT = [G.time, G.time]; st.personT = G.time; st.clock = 0; st.T = 0; for (const row of L.grid) row.fill('.'); room(st, L.def, 0);
    },
    room(k, L) { const st = G.mst; st.inT = [G.time, G.time]; st.personT = G.time; for (const row of L.grid) row.fill('.'); room(st, L.def, k); },
    step(dt) { tick(G.mst, dt); },
    backdrop() { const st = G.mst; return st.items ? backdrop(st) : false; },
    draw() { const st = G.mst; if (!st.items) return; draw(st); K.hide(st); },
    // for the painters in the background: the whole ride once, stretch by stretch (a part of the list for every 2800 px of road), then
    // what only comes when something goes wrong
    pictureRoom() { const st = G.mst; return st && st.x > 0 ? Math.floor((st.x + 500) / 2800) : 0; },
    pictures() {
      const st = G.mst; if (!st.items) return; 
      K.scout(st, () => { st.camX = st.x - 430; st.camY = -h(st.x + 80); backdrop(st); draw(st); }, see => {
        const all = COATS.map(([coat, mane], i) => ({ coat, mane, tack: '#96393a', plume: '#c39a48', sock: i % 2 ? null : '#efe6d4' })), rogue = { coat: '#2c2428', mane: '#0e0a0c', tack: '#5a5a68', rein: '#5a5a68' };
        K.poses(Q(), ['nick', 'slim', 'moll', 'fox'], ['stand', 'run', 'grab', 'hang', 'fly', 'ride', 'stun', 'wave', 'block', 'slam', 'swing', 'dash', 'crouch'], [...all, rogue]);
        const go = { state: 'go', sT: 0, v: 300, items: st.items.map(it => Object.assign({}, it, it.fall ? { fallT: 1 } : it.kind === 'cart' ? { on: true } : {})), bad: [] };
        for (const k of [0, 1, 2]) for (const x of [300, 9900, 20200, 30100, 38000]) see(Object.assign({}, go, { x, clock: k * 0.13, bits: [...'0123456789'].flatMap(i => ['beam', 'stone', 'cab'].map(q => ({ k: q, seed: +i, x: x + 200, y: gyAt(x) - 90, a: 0, s: 12, t: 0 }))) }));
        for (let x = 0; x < CAKE + 900; x += 480) for (const wag of [{ on: true }, { on: false }]) see(Object.assign({}, go, { x, clock: x / 480 * 0.13, wag, fuse: x > LIP ? null : st.fuse }));
        for (const q of [it => it.w === 'pane', it => it.kind === 'geese', it => it.kind === 'cart']) for (let i = 0; i < 6; i++) see(Object.assign({}, go, { x: st.items.find(q).x - 200, clock: i * 0.07, items: go.items.map(it => Object.assign({}, it, { phew: 1, off: it.kind === 'geese' ? 0.4 : 0, away: it.kind === 'cart' ? 0.4 : 0 })), bad: [{ k: 'fox', st: ['crouch', 'dash', 'dizzy'][i % 3], x: 0, y: ROOF, face: 1, t: 0.4, hp: 3, seed: 0 }] }));
        for (const sT of [0.2, 1, 3]) for (const state of ['haul', 'tip', 'end']) see(Object.assign({}, go, { state, sT, x: CAKE - 200, splat: sT > 0.5 ? 1 : 0, foxIn: sT > 0.5 ? sT * 0.5 : 0, pull: [1, 1] }));
      }, 'x');
    },
    drawTop() { K.unhide(G.mst); },
    hud() { const st = G.mst; if (st.items) hud(st); },
    stats() {
      const st = G.mst, s = st.stats; if (!s) return [];
      const out = [{ label: 'Ribbons', value: st.ribs + ' of ' + RIBS }, { label: 'Crowns lost', value: String(s.hurt) }, { label: 'Bandits thrown off', value: String(s.bandits) }];
      out.push('Jumps cleared: ' + s.cleared + '. Crashes: ' + s.crashes + '. Tumbles off the roof: ' + s.tumbles + '. The King wants to go again!'); const hl = K.helpLine(s.helps); if (hl) out.push(hl); return out;
    },
  };

  /* ---------- the level ---------- */
  TOURNEY.defs.royalcarriage = {
    drawn: true, loadScene: 'w37town', name: 'Runaway Royal Carriage', world: 36, kind: 'team', mode: 'royalcarriage', outfit: 'royalride', ownStep: true, ownHUD: true, noFalls: true, roomWord: 'Stretch', flowRooms: true, noTiles: true, recordName: 'Runaway Royal Carriage 2',
    theme: { look: { day: 1, dayCol: '#fffaf2', rays: 0, haze: 0, soft: 0.1, shadow: 0.34, rim: 0.3, bevel: 0.2, deep: 0.06, bloom: 0.26, vignette: 0.17, shadowTint: '#241a3a', lightTint: '#fff0d8', sat: 1.1, contrast: 1.05 } },
    jobs: {
      driver: { title: 'Driver', act: 'whip', legend: '<kbd>D</kbd> gallop <kbd>A</kbd> rein in <kbd>W</kbd> the horses jump',
        howTo: ['Jump what is on the road. Wide holes need a gallop.', 'The whip clears geese, ropes and riders.'] },
      guard: { title: 'Roof guard', act: 'whack', legend: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>S</kbd> duck',
        howTo: ['Whack the bandits off the coach.', 'Duck signs and branches.'] },
    },
    job: ['driver', 'guard'],
    tip: 'Bring the King to his tournament in one piece.',
    howTo: ['Every crash or prank costs the King a crown. Five gone and the coach tips over.'],
    act: { label: 'whip' },
    map: K.stubMap(),
    rooms: [
      { title: 'Market Day', sub: 'Hold on, Your Majesty' },
      { title: 'The King\'s Forest', sub: 'Mind the branches' },
      { title: 'Thunder Pass', sub: 'Mind the edge' },
      { title: 'The Broken Bridge', sub: 'Don\'t look down' },
    ],
  };

  /* ---------- what they wear: a coachman's red coat and a feathered tricorn, a footman's blue coat and a powdered wig ---------- */
  defineOutfitPart('rideCoat', { draw(c, o, k) {
    const g = c.g, col = k(o.col || '#b8303a', c); g.save(); ofBodyClip(g); g.fillStyle = col; g.fillRect(-13, -13, 26, 15); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(-13, -4, 26, 5); g.fillStyle = k(o.vest || '#fff0d0', c); g.beginPath(); g.moveTo(-3.4, -13); g.lineTo(3.4, -13); g.lineTo(5, 2); g.lineTo(-5, 2); g.fill(); g.strokeStyle = '#e8c05a'; g.lineWidth = 1.2; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 3.6, -13); g.lineTo(s * 5.2, 2); g.stroke(); } g.fillStyle = '#e8c05a'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { g.fillRect(s > 0 ? 6 : -9.4, -11 + i * 3.6, 3.4, 1.1); ofCircle(g, s * 5.6, -10.4 + i * 3.6, 0.9); g.fill(); } g.restore();
    g.fillStyle = '#e8c05a'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 10.4, -12.4, 3, 1.7, s * 0.4, 0, TAU); ofFillStroke(g, '#e8c05a', OF_INK, 0.8); }
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-3, -13.6); g.quadraticCurveTo(0, -15, 3, -13.6); g.lineTo(2.2, -8.6); g.lineTo(0, -10); g.lineTo(-2.2, -8.6); g.closePath(); ofFillStroke(g, '#ffffff', OF_INK, 0.7);
  } });
  defineOutfitPart('rideTricorn', { layer: 'head', lift: 6, draw(c, o, k) {
    const g = c.g, col = k(o.col || '#2a2440', c); g.beginPath(); g.moveTo(-8.6, -25); g.bezierCurveTo(-8, -35.5, 8, -35.5, 8.6, -25); g.closePath(); ofFillStroke(g, col, OF_INK, 1.1); g.beginPath(); g.moveTo(-16.5, -29); g.quadraticCurveTo(-8, -24, 0, -28); g.quadraticCurveTo(8, -24, 16.5, -29); g.quadraticCurveTo(12, -20.6, 0, -21.6); g.quadraticCurveTo(-12, -20.6, -16.5, -29); g.closePath(); ofFillStroke(g, col, OF_INK, 1.2); g.strokeStyle = '#e8c05a'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-15.4, -28.4); g.quadraticCurveTo(-8, -23.4, 0, -27.2); g.quadraticCurveTo(8, -23.4, 15.4, -28.4); g.stroke();
    g.save(); g.translate(-7, -30); g.rotate(-0.5); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-3, -9, 3, -15); g.quadraticCurveTo(6, -8, 2, 0); g.closePath(); ofFillStroke(g, '#ffffff', OF_INK, 0.9); g.strokeStyle = 'rgba(120,120,150,0.6)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(0.8, -1); g.quadraticCurveTo(1, -8, 2.8, -13); g.stroke(); g.restore(); ofCircle(g, -7, -28.6, 2); ofFillStroke(g, '#e8c05a', OF_INK, 0.8);
  } });
  defineOutfitPart('rideWig', { layer: 'head', lift: 4, draw(c) {
    const g = c.g, curl = (x, y, r) => { ofCircle(g, x, y, r); ofFillStroke(g, '#f4f1fa', OF_INK, 0.9); g.strokeStyle = 'rgba(130,125,165,0.7)'; g.lineWidth = 0.8; g.beginPath(); g.arc(x, y, r * 0.5, 0.4, 5); g.stroke(); }; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) curl(s * (11.4 - i * 0.2), -15.6 - i * 4, 2.9); g.beginPath(); g.moveTo(-11, -22); g.bezierCurveTo(-13, -36, 13, -36, 11, -22); g.quadraticCurveTo(6, -27, 0, -26.4); g.quadraticCurveTo(-6, -27, -11, -22); g.closePath(); ofFillStroke(g, '#f4f1fa', OF_INK, 1.1); g.strokeStyle = 'rgba(130,125,165,0.6)'; g.lineWidth = 0.8; for (const x of [-6, -2, 2, 6]) { g.beginPath(); g.moveTo(x, -32); g.quadraticCurveTo(x * 1.3, -29, x * 1.25, -26.6); g.stroke(); }
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -33.4); g.lineTo(s * 6.4, -37); g.lineTo(s * 5.6, -30.4); g.closePath(); ofFillStroke(g, '#2c4166', OF_INK, 0.8); } ofCircle(g, 0, -33.4, 1.6); ofFillStroke(g, '#d9b25a', OF_INK, 0.7);
  } });
  defineOutfit('royalride', { pip: [['rideCoat', { col: '#b8303a' }], ['rideTricorn', {}]], bo: [['rideCoat', { col: '#2f5fa8', vest: '#ffe9c0' }], ['rideWig', {}]] });

  /* ---------- music: a gallop for the town and the forest, a storm, a last mad dash ---------- */
  SONGS.royalride = {
    bpm: 164, vol: 0.20, root: 57, scale: 'major', form: ['A', 'A', 'B', 'A'], inst: { lead: 'flute', lead2: 'brass', bass: 'bass', comp: 'pluck' }, oct: { lead: 1, lead2: 0 },
    bass: '0 . 2 . 0 . 2 .', comp: 'x x . x x . x .', drums: { k: 'x...x...', t: 'x.xxx.xx', j: 'x.x.x.x.', s: '..x...x.' },
    sec: { A: { ch: [0, 3, 4, 0], lead: ['4 . 4 5 4 2 0 2', '3 . 5 . 7 . 5 .', '6 . 6 5 4 3 1 3', '4 2 0 2 0 - - .'], lead2: ['0 - - - 2 - - -', '3 - - - 5 - - -', '4 - - - 1 - - -', '0 - - - 0 - . .'] }, B: { ch: [5, 3, 0, 4], lead: ['7 . 7 6 5 . 5 4', '5 . 5 4 3 . 1 .', '2 . 4 . 7 . 4 .', '6 5 4 3 4 - . .'] } },
  };
  SONGS.royalstorm = {
    bpm: 164, vol: 0.29, root: 54, scale: 'minor', form: ['A', 'A', 'B', 'A'], inst: { lead: 'brass', lead2: 'flute', bass: 'sawbass', comp: 'pluck' }, oct: { lead: 1, lead2: 1 },
    bass: '0 0 . 0 0 0 . 0', comp: 'x . x . x x . x', drums: { k: 'x..xx..x', t: 'xxx.xxx.', s: '....x...', j: 'x...x...' },
    sec: { A: { ch: [0, 5, 3, 4], lead: ['0 . 2 . 4 - 3 2', '5 - 4 - 2 - 0 .', '3 . 5 . 7 - 5 3', '4 - - 3 4 - . .'], lead2: ['. . . . 7 . 4 .', '. . . . 9 . 7 .', '. . . . 7 . 5 .', '8 . 7 . 6 . 4 .'] }, B: { ch: [5, 6, 0, 4], lead: ['7 - 5 - 7 - 9 -', '8 - 6 - 4 - 6 -', '7 . 7 . 4 . 2 .', '4 - 6 - 8 - . .'] } },
  };
  SONGS.royalfinal = {
    bpm: 178, vol: 0.27, root: 57, scale: 'major', form: ['A', 'A', 'B', 'A'], inst: { lead: 'brass', lead2: 'flute', bass: 'sawbass', comp: 'pluck' }, oct: { lead: 1, lead2: 1 },
    bass: '0 0 2 0 0 0 2 0', comp: 'x . x x . x x .', drums: { k: 'x..xx..x', t: 'x.xxx.xx', s: '..x...x.', j: 'x.x.x.x.' },
    sec: { A: { ch: [0, 4, 5, 3], lead: ['0 . 2 . 4 - 4 5', '4 . 1 . 6 - 4 .', '5 . 7 . 9 - 7 5', '5 - 3 - 5 - 4 .'], lead2: ['7 . . 7 . . 9 .', '8 . . 6 . . 8 .', '7 . . 9 . . 7 .', '7 . . 5 . . 7 .'] }, B: { ch: [3, 0, 1, 4], lead: ['7 . 5 . 3 . 5 7', '7 . 4 . 2 . 4 .', '8 . 5 . 3 . 5 .', '6 - 8 - 11 - - .'] } },
  };

  /* ---------- sounds ---------- */
  const X = Sfx.extra, N = (s, d, type, f, vol, o) => s.noise(d, Object.assign({ type, f, vol }, o || {}));
  X.royalcarriageTrumpet = function () { [392, 523, 659, 784].forEach((f, i) => { this.tone(f, i === 3 ? 0.5 : 0.14, 'sawtooth', 0.045, null, i * 0.13); this.tone(f * 2, i === 3 ? 0.5 : 0.12, 'square', 0.012, null, i * 0.13); }); };
  X.royalcarriageKing = function () { this.tone(520, 0.12, 'triangle', 0.05, 760); this.tone(760, 0.26, 'triangle', 0.05, 430, 0.11); };
  X.royalcarriageBolt = function () { N(this, 0.7, 'lowpass', 900, 0.2); for (let k = 0; k < 7; k++) this.tone(110, 0.06, 'sine', 0.1, 60, k * 0.09); };
  X.royalcarriageHoof = function (p) { const f = 88 + Math.random() * 18; this.tone(f * (p || 1), 0.05, 'sine', 0.05, 52); N(this, 0.03, 'bandpass', 900 + Math.random() * 300, 0.035, { q: 1.6 }); this.tone(f, 0.05, 'sine', 0.036, 52, 0.07); N(this, 0.03, 'bandpass', 700, 0.025, { q: 1.6, delay: 0.07 }); };
  X.royalcarriageJump = function () { this.tone(200, 0.2, 'triangle', 0.055, 400); N(this, 0.3, 'bandpass', 700, 0.07, { q: 1 }); };
  X.royalcarriageLand = function () { this.tone(110, 0.1, 'sine', 0.12, 50); N(this, 0.08, 'lowpass', 1000, 0.12); };
  X.royalcarriageThud = function () { this.tone(80, 0.18, 'sine', 0.14, 38); N(this, 0.14, 'lowpass', 700, 0.16); this.tone(430, 0.06, 'square', 0.012, 300, 0.04); };
  X.royalcarriageWhip = function () { N(this, 0.12, 'bandpass', 1500, 0.05, { q: 1 }); N(this, 0.05, 'highpass', 3000, 0.2, { delay: 0.1 }); this.tone(2100, 0.05, 'square', 0.03, 500, 0.1); };
  X.royalcarriageSnap = function () { N(this, 0.06, 'highpass', 2200, 0.14); this.tone(900, 0.1, 'sawtooth', 0.03, 240); };
  X.royalcarriageHonk = function () { [0, 0.09, 0.2, 0.27].forEach((d, i) => this.tone(360 + i * 34, 0.1, 'sawtooth', 0.026, 290, d)); };
  X.royalcarriageHey = function () { this.tone(300, 0.13, 'sawtooth', 0.022, 420); this.tone(400, 0.14, 'sawtooth', 0.018, 290, 0.12); };
  X.royalcarriageRock = function () { N(this, 0.7, 'lowpass', 300, 0.14); this.tone(700, 0.7, 'sine', 0.02, 180); };
  X.royalcarriageBoom = function () { this.tone(72, 0.5, 'sine', 0.17, 32); N(this, 0.45, 'lowpass', 520, 0.24); };
  X.royalcarriageThunder = function () { N(this, 0.12, 'highpass', 1400, 0.07); N(this, 1.5, 'lowpass', 240, 0.24, { delay: 0.08 }); this.tone(48, 1.1, 'sine', 0.1, 30, 0.1); };
  X.royalcarriageCrash = function () { N(this, 0.3, 'lowpass', 2300, 0.24); N(this, 0.14, 'bandpass', 900, 0.16, { q: 1, delay: 0.05 }); this.tone(120, 0.24, 'triangle', 0.09, 44); };
  X.royalcarriageGlass = function () { N(this, 0.4, 'highpass', 2600, 0.16); [2100, 2700, 3300, 2400].forEach((f, i) => this.tone(f, 0.16, 'sine', 0.018, f * 0.8, i * 0.05)); };
  X.royalcarriageCheck = function () { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.045, null, i * 0.07)); };
  X.royalcarriageHop = function () { this.tone(280, 0.12, 'triangle', 0.045, 520); };
  X.royalcarriageStep = function () { this.tone(170, 0.04, 'triangle', 0.028, 110); };
  X.royalcarriageSwing = function () { N(this, 0.16, 'bandpass', 560, 0.08, { q: 1.2 }); };
  X.royalcarriagePoof = function () { N(this, 0.22, 'lowpass', 1300, 0.24); this.tone(260, 0.14, 'triangle', 0.08, 110); this.tone(620, 0.1, 'sine', 0.03, 900, 0.05); };
  X.royalcarriageBonk = function () { this.tone(480, 0.1, 'triangle', 0.09, 180); this.tone(960, 0.14, 'sine', 0.03, 720, 0.02); };
  X.royalcarriageOof = function () { this.tone(290, 0.14, 'triangle', 0.055, 130); };
  X.royalcarriageDrag = function () { N(this, 0.7, 'bandpass', 420, 0.09, { q: 1 }); };
  X.royalcarriageClank = function () { this.tone(1150, 0.18, 'square', 0.022, 900); this.tone(1730, 0.24, 'sine', 0.03, 1500); N(this, 0.05, 'highpass', 2600, 0.1); };
  X.royalcarriageClink = function () { this.tone(1300 + Math.random() * 500, 0.06, 'square', 0.012, 1000); };
  X.royalcarriageDash = function () { N(this, 0.3, 'bandpass', 900, 0.12, { q: 0.9 }); this.tone(500, 0.24, 'sawtooth', 0.02, 1100); };
  X.royalcarriageHorn = function () { this.tone(196, 0.6, 'sawtooth', 0.032, 206); this.tone(294, 0.55, 'sawtooth', 0.018, 300, 0.04); };
  X.royalcarriageRocket = function () { N(this, 0.5, 'bandpass', 1800, 0.05, { q: 2 }); this.tone(500, 0.5, 'sine', 0.016, 1900); };
  X.royalcarriagePopFar = function () { N(this, 0.22, 'lowpass', 700, 0.1); for (let k = 0; k < 4; k++) N(this, 0.03, 'highpass', 3000, 0.04, { delay: 0.1 + k * 0.05 }); };
  X.royalcarriageFlight = function () { N(this, 1.1, 'bandpass', 700, 0.13, { q: 0.8 }); [392, 523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.035, null, i * 0.08)); };
  X.royalcarriageGrip = function () { this.tone(330, 0.07, 'triangle', 0.05, 520); };
  X.royalcarriageSpan = function () { N(this, 0.3, 'lowpass', 800, 0.1); this.tone(130, 0.3, 'sawtooth', 0.02, 60); };
  X.royalcarriageSkid = function () { N(this, 0.16, 'bandpass', 1500, 0.045, { q: 2 }); };
  X.royalcarriageSplat = function () { N(this, 0.4, 'lowpass', 900, 0.24); this.tone(180, 0.3, 'sine', 0.1, 60); this.tone(420, 0.2, 'triangle', 0.04, 140, 0.05); };
})();
