/* Pip & Bo - Level 13-1 Pumpkin Patch Roll (team, World 13 Spooky Hollow). Rebuilt December 2026: one long roll through the night. */
'use strict';

/* ===== 13-1 Pumpkin Patch Roll (mode 'pumpkin', team, scrolls right with the pumpkin) =====
   Great Jack, a jack-o'-lantern twice as tall as a barn door, has to be on the gate of the Midnight Parade by twelve. He rolls: off the farm,
   through the corn with a harvester behind, into a talking tree and over giant mushrooms, down the Long Hill in front of an avalanche of
   pumpkins, over the roofs of the town and across the moon. Everything is painted by patch-art.js (SPOOK.patch) and spooky-kit.js.
   World px, y down; gy(x) = the ground. st.x, st.y = the middle of Jack (R = 78), st.v = how fast he rolls, st.vy up and down, st.air.
   FIXED JOBS for the whole level:
   PIP, THE PUSHER (on the ground, a vine round his waist): ▶ run and push, ◀ dig in his heels (Jack brakes), ▲ hop, action = the spade: it
     sends scarecrows and spooks flying, and a smack on Jack makes him go. Too fast for his legs? The vine pulls him along (st.r = how far
     behind Jack's middle he is, at most S.vine). Rakes and roots trip him.
   BO, THE RIDER (on top): ▲ Jack leaps (holes, ploughs, thorns), ▼ duck (signs, branches, washing), action = the broom: crows and spiders,
     ◀ ▶ lean: ▶ helps up a hill. Knocked off he is rolled flat, goes round once and is back on top.
   THE CANDLE: five flames. A crash, a dip in a hole, a hole pecked in his skin, or being caught costs one; checkpoints light two again. None
     left: splat, and on from the last checkpoint (1.2 s). After three splats in one part a golden Jack with nine flames.
   ITEMS script(): 'pit' hop (wide ones need a run-up), 'spike' hop, 'limb' Bo ducks, 'smash' just roll through it, 'trip' Pip hops, 'crow' Bo
     swats, 'foe' Pip whacks, 'mill' the sails of a windmill sweep the road (brake or run), 'candy'.
   SET PIECES the harvester (HARV), Old Gnarl's mouth (WEDGE: both heave together, three times), the mushrooms over the ravine (SHROOMS: a
     leap timed with the bounce goes higher), the harvest tower and its avalanche (CRIB), the roofs (ROOFS), the moon, the gate.
   MEDAL: time, flames lost, sweets. IDLE: 12 s without a person pressing anything = a break.
   MODES.pumpkin.plan(st) says what each job should do now; the prompts and the computer's brain read it. */
(() => {
  const TAU = Math.PI * 2, A = () => SPOOK.patch, K = () => SHRUNK, R = 78, LOW = 198, PH2 = 1.46;
  const S = { g: 1500, hop: 560, kg: 800, drag: 0.5, push: 118, lean: 46, brake: 230, smack: 46, smackCd: 0.72, run: 372, vine: 250, near: R + 16, whack: 96, cd: 0.36, phv: 520, phg: 1650, peck: 1.9, hold: 2.6, flames: 5, splatT: 1.0, idleWait: 12, goldT: 190, silverT: 300 };
  const PART = [0, 7600, 15800, 24200, 29100], WEDGE = 17700, LOG = 19260, RAV = [19700, 21230], CRIB = 24960, HARV = [10800, 14950], LIP = 35020, LAND = 36130, GATE = 36760, STREET = 150;
  const SHROOMS = [19880, 20210, 20540, 20870, 21130].slice(0, 4).map((x, i) => ({ x, y: -218 + [0, 16, -14, 6][i] })), CP = [0, 3300, 6050, 7700, 10350, 13100, 15400, 18000, 21500, 24300, 27000, 29300, 32500];
  const ROOFS = [[29190, 700, 60], [30040, 620, 90], [30810, 760, 34], [31720, 560, 80], [32440, 760, 120], [33360, 600, 66], [34120, 900, 60]];
  const L01 = u => clamp(u, 0, 1), ease = u => u * u * (3 - 2 * u), mix = (a, b, u) => a + (b - a) * u;

  /* ---------- the way ---------- */
  const KN = [[-1500, 170], [60, 170], [800, 20], [1500, 20], [2100, 100], [2500, 100], [3200, 0], [3950, 0], [4600, 90], [5100, 90], [5700, 10], [6500, 10], [7100, 70], [7600, 70], [8300, 130], [9000, 90], [9800, 170], [10300, 170], [11000, 110], [11800, 120], [12600, 190], [13400, 180], [14200, 250], [14900, 250], [15300, 240], [15800, 240], [16400, 180], [17200, 230], [21240, 230], [21900, 320], [22600, 410], [23200, 390], [24100, 560], [24600, 600], [25040, 600], [28300, 60], [28700, 46], [29000, 84], [29100, 84]];
  const raw = x => { let i = 1; while (i < KN.length - 1 && x > KN[i][0]) i++; const [a, b] = [KN[i - 1], KN[i]]; return a[1] + (b[1] - a[1]) * L01((x - a[0]) / (b[0] - a[0])); };
  const X0 = -1500, HT = []; for (let x = X0; x <= 29110; x += 10) { let s = 0; for (let q = -100; q <= 100; q += 20) s += raw(Math.min(29000, x + q)); HT.push(s / 11); }
  const h = x => {
    if (x < 29100) { const q = clamp((x - X0) / 10, 0, HT.length - 2), i = Math.floor(q); return HT[i] + (HT[i + 1] - HT[i]) * (q - i); }
    if (x > LIP + 30) return -STREET; let r = ROOFS[0]; for (const q of ROOFS) if (x >= q[0] - 80) r = q; const u = L01((x - r[0]) / r[1]); return r === ROOFS[6] ? r[2] - 42 * Math.pow(L01(1 - u * 2), 5) + 170 * Math.pow(L01((u - 0.12) / 0.88), 1.7) : r[2] - 42 * Math.pow(Math.abs(u * 2 - 1), 5);
  };
  const gyAt = x => -h(x), slope = x => (h(x + 26) - h(x - 26)) / 52, part = x => { let k = 0; while (k < 4 && x >= PART[k + 1]) k++; return k; };

  /* ---------- what is on it ---------- */
  const HI = { plough: 50, bramble: 48, stump: 52, spikes: 56, vane: 74 }, WD = { plough: 40, bramble: 46, stump: 34, spikes: 46, vane: 34 };
  function script() {
    const L = [], add = (x, k, o) => L.push(Object.assign({ x, k }, o || {})), sweet = (x, up) => add(x, 'candy', { up }), low = (x, n = 4) => { for (let i = 0; i < n; i++) sweet(x + i * 52, 34); }, top = (x, n = 4) => { for (let i = 0; i < n; i++) sweet(x + i * 58, 196); }, arc = (x, w = 54) => [-1, 0, 1].forEach(i => sweet(x + i * w, i ? 264 : 282));
    const pit = (x, w) => { add(x, 'pit', { w }); arc(x + w / 2); }, spike = (x, w, c) => { add(x, 'spike', { w }); if (c) arc(x); }, limb = (x, w) => add(x, 'limb', { w }), smash = (x, w) => add(x, 'smash', { w }), trip = (x, w = 'rake') => add(x, 'trip', { w }), crow = (x, phi = 0.4, o) => add(x, 'crow', Object.assign({ phi }, o || {})), foe = (x, w = 'straw', d = 0) => add(x, 'foe', { w, d });
    // 1 the old patch
    top(360, 5); smash(1060, 'fence'); smash(1330, 'hay'); low(1480); crow(1640, 0.42); spike(2290, 'plough', 1); smash(2560, 'crates'); limb(2960, 'sign'); trip(3260); pit(3560, 140); smash(3990, 'fence'); crow(3900, 0.4); crow(4020, -0.42); trip(4440); low(4200, 3); spike(4840, 'plough', 1); foe(4960); smash(5290, 'pile'); top(5420, 4); limb(5780, 'sign'); spike(6170, 'plough'); foe(6000); trip(6380); add(6830, 'mill', { T: 2.5 }); crow(7080, 0.42); smash(7330, 'cart');
    // 2 the corn
    foe(7900); foe(7900, 'straw', 1); limb(8190, 'beam'); spike(8620, 'plough', 1); crow(8700, 0.42); crow(8820, -0.42); trip(9120); pit(9420, 150); smash(9900, 'hay'); foe(9960); low(9560, 4); add(10180, 'mill', { T: 2.3 }); limb(10640, 'beam');
    smash(11240, 'crates'); top(11360, 4); spike(11680, 'plough'); trip(12020); pit(12320, 150); crow(12420, 0.42); crow(12520, -0.42); limb(13010, 'beam'); smash(13290, 'fence'); spike(13560, 'plough', 1); trip(13840); low(13640, 3); pit(14290, 150); foe(14150); spike(14640, 'plough'); pit(HARV[1], 180); crow(15180, 0.42); top(15420, 4);
    // 3 Old Gnarl's wood
    limb(15980, 'limb'); spike(16400, 'stump', 1); crow(16460, -0.42); crow(16580, 0.42); foe(16500, 'spook'); limb(16820, 'limb'); trip(16760, 'root'); spike(17200, 'bramble', 1); trip(17400, 'root');
    limb(18090, 'root'); crow(18220, 0.4, { w: 'spider' }); spike(18560, 'bramble'); trip(18400, 'root'); crow(18700, -0.4, { w: 'spider' }); crow(18760, 0.4, { w: 'spider' }); smash(19060, 'web'); low(18860, 4); add(RAV[0], 'pit', { w: RAV[1] - RAV[0], rav: true });
    SHROOMS.forEach((m, i) => { const n = i < 3 ? SHROOMS[i + 1] : { x: RAV[1] + 90 }; for (const u of [0.32, 0.5, 0.68]) { sweet(mix(m.x, n.x, u), 330 + (u === 0.5 ? 34 : 0)); } sweet(mix(m.x, n.x, 0.5), 470); });
    foe(21480, 'spook'); foe(21480, 'spook', 1); limb(21700, 'limb'); spike(22080, 'stump', 1); crow(22200, 0.42); crow(22320, -0.42); trip(22420, 'root'); pit(22760, 150); limb(23080, 'limb'); spike(23460, 'bramble', 1); foe(23380, 'spook'); trip(23740, 'root'); low(23900, 4); crow(24000, 0.42);
    // 4 the Long Hill
    pit(25560, 200); spike(26170, 'bramble', 1); add(25800, 'ball'); limb(26520, 'limb'); smash(26760, 'stall'); top(26840, 4); pit(27170, 220); add(27000, 'ball'); spike(27790, 'spikes', 1); smash(28010, 'fence'); add(27600, 'ball'); limb(28270, 'limb'); smash(28560, 'cart'); add(28560, 'ball');
    // 5 the roofs
    add(29000, 'pit', { w: ROOFS[0][0] - 29000 }); arc(29095); ROOFS.forEach((r, i) => { if (i) { const a = ROOFS[i - 1][0] + ROOFS[i - 1][1]; add(a, 'pit', { w: r[0] - a, roof: true }); arc(a + 75); } });
    smash(29480, 'chimney'); crow(29420, 0.42); spike(30350, 'vane'); limb(31080, 'sheets'); smash(31340, 'tub'); crow(31060, -0.42); spike(32000, 'vane'); smash(32640, 'chimney'); limb(32830, 'sheets'); crow(32900, 0.42); low(32700, 3); spike(33660, 'vane'); top(34260, 6); smash(34420, 'chimney');
    [0.24, 0.38, 0.5, 0.62, 0.76].forEach(u => add(mix(LIP, LAND, u), 'candy', { up: 0, moon: u }));
    return L.sort((a, b) => a.x - b.x);
  }
  const ALL = script(), SWEETS = ALL.filter(i => i.k === 'candy').length, PITS = ALL.filter(i => i.k === 'pit').map(i => [i.x, i.x + i.w]), inPit = (x, m = 0) => PITS.find(q => x > q[0] + m && x < q[1] - m), rest = x => gyAt(x) - R * Math.sqrt(1 + slope(x) ** 2);
  // the way without its holes: pieces of land that Slope paints [from, to, look, straight left, straight right]
  const LANDS = (() => { const out = []; let a = -Infinity, cut = false; const ev = [...PITS.filter(q => q[0] < 29000).map(q => [q[0], q[1], 0]), ...[7600, 15800, 24200].map(x => [x, x, 1])].sort((p, q) => p[0] - q[0]); for (const [p, q, seam] of ev) { out.push([a, p, part(p - 5), cut, !!seam]); a = q; cut = !!seam; } out.push([a, 29000, 3, cut, false]); return out; })(), BLEND = 210;

  /* ---------- a part begins ---------- */
  function begin(st, def) { st.got = new Set(); st.sweets = 0; st.cp = 0; st.k = 0; st.splats = 0; K().fx(st); place(st); st.state = 'start'; st.irisIn = 1; frame(st, 0, true); }
  function place(st) {
    const x = CP[st.cp], n = S.flames + (st.gold ? 4 : 0);
    Object.assign(st, { x, y: rest(x), v: x ? 200 : 0, vy: 0, air: false, rot: 0, sq: 0, sqv: 0, flames: n, state: 'go', sT: 0, r: S.near, items: script(), bad: [], loose: [], ball: null, harv: null, ava: null, wedge: null, crib: 0, lift: null, hurtT: 0, mend: 0, path: {}, c1: 0, c2: 0, buf: 0, coy: 0 });
    st.pip = { y: gyAt(x - S.near), vy: 0, air: false, act: 0, cd: 0, smack: 0, down: 0, tow: false, face: 1, push: false, dig: false, hang: false }; st.bo = { phi: 0, y: 0, vy: 0, duck: false, act: 0, cd: 0, out: 0, a: 0, lean: 0, dir: 1 };
    for (const it of st.items) { const past = it.x < x + (it.k === 'candy' ? -60 : 330); if (past || it.k === 'candy' && st.got.has(key(it))) it.done = it.gone = true; } if (x >= HARV[0] - 500 && x < HARV[1]) st.harv = { D: 640, t: 1, on: true }; if (x > CRIB && x < LIP) { st.ava = { D: 700, t: 2 }; st.crib = 3; } if (x > WEDGE) st.wedge = { done: true, t: 9, n: 3 }; st.k = part(x); st.prevIn = [{}, {}]; G.slow = 1; cam0(st);
  }
  const key = it => it.x + ',' + it.up;
  const fx = (x, y, fn) => Lens.fx(x, y, fn), word = (x, y, s, col = '#ffe9a0', size = 22) => fx(x, y, (X, Y) => FX.word(s, X, Y, col, size)), snd = (n, p) => Sfx.play('pumpkin' + n, p);
  const words = st => { const w = st.wedge && !st.wedge.done ? ['heave', 'heave'] : ['spade', 'broom']; if (w.join() === st.lastW) return; st.lastW = w.join(); K().actLabels(w, w[0]); };

  /* ---------- the tick ---------- */
  function tick(st, dt) {
    if (!st.items) return; K().track(st); st.waiting = st.state === 'go' && K().idle(st, dt, S.idleWait); st.clock += dt; if (!st.waiting) st.sT += dt; st.irisIn = Math.max(0, st.irisIn - dt * 1.9);
    const P = G.players, edge = (id, k) => { const i = P[id].input, on = k === 'jump' ? (i.jump || i.up || P[id].pendingJump) : i[k], was = st.prevIn[id][k]; st.prevIn[id][k] = !!on; return on && !was; };
    st.edges = [0, 1].map(id => ({ jump: edge(id, 'jump'), act: P[id].pendingAct || edge(id, 'act') }));
    if (G.introT <= 0 && !st.waiting) {
      if (st.state === 'start') startStep(st, dt); else if (st.state === 'go') { st.T += dt; bo(st, dt); roll(st, dt); if (st.state === 'go') { pip(st, dt); road(st, dt); birds(st, dt); foes(st, dt); chase(st, dt); } }
      else if (st.state === 'splat') splatStep(st, dt); else if (st.state === 'moon' || st.state === 'end') endStep(st, dt);
    }
    for (const p of P) { p.pendingJump = false; p.pendingAct = false; }
    words(st); K().tickFx(st, dt); bits(st, dt); frame(st, dt); mirror(st);
    const k = part(st.x); if (k > st.k && st.state === 'go') { st.k = k; st.splats = 0; if (st.gold) { st.gold = false; st.flames = Math.min(st.flames, S.flames); } HUD.chapter(NAMES2[k][0], NAMES2[k][1]); }
  }
  const NAMES2 = [['The Old Patch', 'Midnight is close'], ['The Cornfield', 'Something is awake in there'], ['Old Gnarl\'s Wood', 'Do not feed the trees'], ['The Long Hill', 'All the way down'], ['The Rooftops', 'Mind the washing']];
  const on = (st, n, at, fn) => { if (st.sT >= at && !st['e' + n]) { st['e' + n] = true; fn(); } };
  function startStep(st, dt) { // Jack yawns and lights up, a shove, and he is off
    on(st, 'a', 0.15, () => { snd('Light'); st.sqv = -3; }); on(st, 'b', 0.95, () => { snd('Heave'); st.pip.push = true; }); st.r = S.near + (st.sT < 0.95 ? 26 * (1 - ease(L01((st.sT - 0.6) / 0.35))) : 0); on(st, 'c', 1.5, () => { st.state = 'go'; st.sT = 0; st.v = 95; snd('Roll'); Lens.kick(6, 0); HUD.chapter(NAMES2[0][0], NAMES2[0][1]); }); st.sq += (0 - st.sq) * dt * 6; void dt;
  }

  /* ---------- Jack ---------- */
  function hurt(st, n = 1, why = '') { if (st.hurtT > 0.5 || st.state !== 'go') return false; st.flames -= n; st.stats.hurt += n; st.hurtT = 1.3; snd('Crack'); rumble(0, 0.6, 160); rumble(1, 0.6, 160); void why; if (st.flames <= 0) { st.state = 'splat'; st.sT = 0; st.stats.splats++; st.splats++; } return true; }
  function leap(st, big) { st.air = true; st.vy = Math.min(0, st.vy * 0.4) - S.hop * (big || 1); st.sqv = 5.4; st.buf = 0; st.coy = 0; st.stats.hops++; snd('Hop'); fx(st.x, st.y + R, (X, Y) => FX.dust(X, Y, 0, 9, 'rgba(230,200,190,0.5)')); }
  function roll(st, dt) {
    const p = st.pip, b = st.bo, i1 = G.players[1].input, w = st.wedge; if (st.hurtT > 0) st.hurtT -= dt; if (st.mend > 0) st.mend -= dt; st.sqv += (-st.sq * 260 - st.sqv * 13) * dt; st.sq = clamp(st.sq + st.sqv * dt, -0.3, 0.3);
    if (st.lift) return liftStep(st, dt); if (w && !w.done) return wedgeStep(st, dt); if (st.crib === 1) return cribStep(st, dt);
    st.buf = st.edges[1].jump && !(b.out > 0) ? 0.14 : st.buf - dt; st.coy = st.air ? st.coy - dt : 0.09;
    const s = slope(st.x), rav = st.x > RAV[0] - 60 && st.x < RAV[1] + 40; let a = -S.kg * s / Math.sqrt(1 + s * s) - S.drag * st.v;
    if (!st.air) { if (p.push) a += S.push; if (p.dig) a -= S.brake; if (b.out <= 0) a += b.lean * S.lean * (b.lean < 0 ? 2 : 1); a -= 62 * st.bad.filter(q => q.k === 'foe' && q.st === 'hold').length; if (st.ava) a += st.x < 28600 ? 74 : 26; } else a = 0;
    if (!rav) st.v = clamp(st.v + a * dt, p.push ? 34 : -120, 560); const x0 = st.x; st.x += st.v * dt; st.rot += (st.x - x0) / R;
    if (st.x < CP[0] - 160) { st.x = CP[0] - 160; st.v = Math.max(0, st.v); }
    const g = rest(st.x), hole = inPit(st.x, 20);
    if (!st.air) { const gv = (g - st.y) / dt; if (hole || gv > st.vy + S.g * dt + 40) st.air = true; else { st.vy = gv; st.y = g; } if (st.buf > 0) leap(st); }
    else {
      if (st.buf > 0 && st.coy > 0 && !hole) leap(st); st.vy += S.g * dt; st.y += st.vy * dt;
      const m = rav && SHROOMS.find(q => Math.abs(st.x - q.x) < 96 && st.vy > 0 && st.y + R >= q.y - 56 && st.y + R < q.y + 20); if (m) bounce(st, m);
      else if (!hole && st.y >= g) { const hard = st.vy; st.y = g; st.air = false; st.vy = (rest(st.x + st.v * dt) - g) / dt; if (hard > 260) { st.sqv = -hard * 0.008; Lens.kick(0, hard * 0.012); snd('Land'); rumble(1, 0.3, 80); fx(st.x, g + R, (X, Y) => { FX.dust(X, Y, 0, 12, 'rgba(225,195,190,0.55)'); if (hard > 500) FX.ring(X, Y, 60, 'rgba(255,220,170,0.7)', 5, 0.3); }); } if (b.y < 1 && hard > 320) b.vy = hard * 0.34; if (rav) st.v = Math.max(st.v, 280); if (st.buf > 0) leap(st); }
      else if (st.y > (hole ? gyAt(hole[0] - 4) : g) + R * 0.7 + (rav ? 260 : 0)) sink(st, hole);
    }
    for (let x = Math.floor(x0 / 12); x <= st.x / 12; x++) st.path[x] = st.y + R; delete st.path[Math.floor((st.x - 900) / 12)];
    if (!st.air && Math.random() < dt * Math.abs(st.v) / 16) fx(st.x - 20, st.y + R, (X, Y) => FX.dust(X, Y, -1, 1, ['rgba(210,170,150,0.45)', 'rgba(235,200,120,0.5)', 'rgba(150,210,180,0.4)', 'rgba(170,180,230,0.4)', 'rgba(230,200,190,0.45)'][part(st.x)])); if (!st.air) { st.rumT = (st.rumT || 0) - dt * Math.abs(st.v) / 90; if (st.rumT < 0) { st.rumT = 1; snd('Rumble', 0.8 + st.v / 900); } }
    if (st.x >= WEDGE && !w) { st.wedge = { n: 0, t: 0, last: [-9, -9], shake: 0 }; st.x = WEDGE; st.v = 0; st.sqv = -5; Lens.kick(9, 0); snd('Gulp'); word(st.x, st.y - 190, 'GULP!', '#c8f07a', 34); } if (st.x >= CRIB && !st.crib) { st.crib = 1; st.sT = 0; st.v = 0; st.x = CRIB; Lens.kick(12, 0); snd('Smash'); st.sqv = -6; hitStop(0.08); } if (st.x >= LIP) { st.state = 'moon'; st.sT = 0; st.eT = 0; }
  }
  function bounce(st, m) { // a mushroom throws him on to the next one; a leap pressed just now goes higher
    const i = SHROOMS.indexOf(m), n = SHROOMS[i + 1] || { x: RAV[1] + 84, y: gyAt(RAV[1] + 84) + 56 }, big = st.buf > 0, dy = n.y - 56 - (st.y + R), H2 = big ? 262 : 158, up = Math.sqrt(2 * S.g * H2), t = up / S.g + Math.sqrt(2 * Math.max(10, H2 + dy) / S.g); st.vy = -up; st.v = (n.x - st.x) / t; m.sq = 1; st.sqv = 6; st.buf = 0; st.stats.boings++; snd(big ? 'Boing2' : 'Boing', 1 + i * 0.12); rumble(0, 0.4, 120); rumble(1, 0.4, 120); Lens.kick(0, 8); word(m.x, m.y - 60, big ? 'BOING!' : 'Boing', big ? '#ffe07a' : '#ffd8f0', big ? 34 : 24); fx(m.x, m.y - 50, (X, Y) => { FX.ring(X, Y, big ? 120 : 80, '#ffb0e8', 6, 0.35); FX.sparks(X, Y, big ? 26 : 12, '#ffd8f8', -1.57, 1, 380); });
  }
  function sink(st, hole) { // into the hole: a splash, and four little ghosts carry him over
    const h2 = hole || [st.x, st.x + 60]; if (st.hurtT <= 0.5) snd('Splash'); fx(st.x, st.y + R * 0.6, (X, Y) => { FX.splash(X, Y, 2, '#bfe0ff'); FX.ring(X, Y, 90, '#cfeaff', 6, 0.4); }); st.stats.dips++; st.hurtT = 0; const alive = st.flames > 1; hurt(st); if (alive) { st.lift = { t: 0, x0: st.x, y0: st.y + 40, x1: h2[1] + 70 }; st.lift.y1 = rest(st.lift.x1) - 60; st.v = 0; st.air = true; if (st.harv) st.harv.D = Math.max(st.harv.D, 560); if (st.ava) st.ava.D = Math.max(st.ava.D, 560); }
  }
  function liftStep(st, dt) { const l = st.lift; l.t += dt; const u = ease(L01((l.t - 0.25) / 1.15)); st.x = mix(l.x0, l.x1, u); st.y = mix(l.y0, l.y1, L01(u * 1.5)) - Math.sin(u * Math.PI) * 90; st.rot += dt * 0.6; st.path[Math.floor(st.x / 12)] = st.y + R; if (l.t > 0.3 && !l.s) { l.s = 1; snd('Ghosts'); } if (l.t > 1.45) { st.lift = null; st.air = true; st.vy = 0; st.v = 220; } }
  function wedgeStep(st, dt) { // stuck between Old Gnarl's teeth: a push and a stamp at the same time
    const w = st.wedge, act = [st.edges[0].act || st.edges[0].jump, st.edges[1].act || st.edges[1].jump]; w.t += dt; w.shake = Math.max(0, w.shake - dt * 3); st.x = WEDGE + w.n * 14 + Math.sin(st.clock * 40) * w.shake * 5; st.y = rest(WEDGE); st.v = 0;
    act.forEach((e, i) => { if (!e || w.t < 0.35) return; w.last[i] = st.clock; w.shake = Math.max(w.shake, 0.4); if (i) { st.bo.vy = 300; st.sqv = -3; } else st.pip.act = 0.26; snd('Heave', i ? 1.2 : 1); });
    if (Math.abs(w.last[0] - w.last[1]) < 0.42 && w.last[0] > 0 && w.last[1] > 0) { w.last = [-9, -99]; w.n++; w.shake = 1; st.sqv = -6; Lens.kick(8, 0); rumble(0, 0.6, 160); rumble(1, 0.6, 160); snd('Crunch', 0.9 + w.n * 0.15); word(st.x, st.y - 170, ['', 'Heave!', 'HEAVE!', 'POP!'][w.n], '#ffe07a', 24 + w.n * 6); fx(st.x + 60, st.y - 40, (X, Y) => FX.shards(X, Y, 10 + w.n * 6, ['#ffeccc', '#8a6c68', '#5a4450'], 320)); if (w.n >= 3) { w.done = true; w.t = 0; st.v = 380; snd('Pop'); Lens.punch(0.08); hitStop(0.08); } }
  }
  function cribStep(st, dt) { // the harvest tower: a bump, a long creak, and then everything
    st.v = 0; const t = st.sT; void dt; if (t > 0.5 && !st.c1) { st.c1 = 1; snd('Creak'); } if (t > 1.0 && !st.c2) { st.c2 = 1; word(CRIB + 60, gyAt(CRIB) - 330, 'Uh oh', '#ffe9a0', 34); } if (t > 1.75) { st.crib = 2; st.ava = { D: 500, t: 0 }; st.v = 330; snd('Avalanche'); snd('Smash'); Lens.kick(0, 16); rumble(0, 1, 500); rumble(1, 1, 500); fx(CRIB + 130, gyAt(CRIB) - 240, (X, Y) => { FX.shards(X, Y, 34, ['#d9a06c', '#8a5a3c', '#ff8a2a', '#c98f5e'], 560); FX.dust(X, Y + 160, 0, 30, 'rgba(230,200,180,0.6)'); FX.ring(X, Y, 180, '#ffd08a', 10, 0.45); }); hitStop(0.1); }
  }
  function splatStep(st, dt) { on(st, 'x' + st.stats.splats, 0.01, () => { snd('Splat'); G.slow = 1; Lens.kick(0, 14); fx(st.x, st.y, (X, Y) => { for (let i = 0; i < 3; i++) FX.splash(X + (i - 1) * 40, Y + 30, 2, ['#ff9a2e', '#ffd06a', '#e0701a'][i]); FX.shards(X, Y, 30, ['#f08a24', '#c25a14', '#ffd08a', '#8a9a44'], 520); FX.ring(X, Y, 130, '#ffc64a', 9, 0.4); }); }); void dt; if (st.sT >= S.splatT) { st.state = 'go'; if (st.splats >= 3 && !st.gold) { st.gold = true; } place(st); st.irisIn = 1; if (st.gold && st.splats === 3) K().goldHelp(st, 'A golden Jack! Nine flames in this part.'); } }

  /* ---------- Pip: legs, heels, spade ---------- */
  const pipX = st => st.x - st.r, pathY = (st, x) => { const y = st.path[Math.floor(x / 12)]; return y === undefined ? gyAt(x) : y; };
  function pip(st, dt) {
    const p = st.pip, i = G.players[0].input, e = st.edges[0]; if (p.act > 0) p.act -= dt; if (p.cd > 0) p.cd -= dt; if (p.smack > 0) p.smack -= dt; if (p.down > 0) p.down -= dt;
    const x0 = pipX(st), held = st.bad.filter(q => q.k === 'foe' && q.st === 'hold').length, up = p.down <= 0 && !st.lift, right = !!i.right && !i.left && up, left = !!i.left && !i.right && up;
    // his own speed: running, digging in, or trotting along
    let v = right ? Math.max(S.run - held * 90, st.v + 34 - held * 60) : left ? st.v * 0.72 : p.down > 0 || st.lift ? st.v : Math.min(st.v, S.run * 0.62); if (right && st.v > S.run) v = Math.min(v, st.v + 26); st.r += (st.v - v) * dt; p.tow = false; if (st.r >= S.vine) { st.r = S.vine; p.tow = st.v > 60; } const touch = st.r <= S.near + 1.5; if (st.r < S.near) st.r = S.near;
    p.push = right && touch && !p.air && !st.air; p.dig = left && !p.air && !st.air; p.face = left && !p.tow ? 1 : 1; const x = pipX(st), hole = inPit(x, 6), g = gyAt(x), rav = x > RAV[0] && x < RAV[1]; p.v = (x - x0) / dt;
    if (hole || st.lift) { const ty = st.lift ? Math.min(st.y + 60, g + 40) : Math.min(pathY(st, x), rav ? 9e9 : gyAt(hole[0]) + 6); p.y += (ty - p.y) * Math.min(1, dt * 16); p.vy = 0; p.air = p.hang = true; }
    else { p.hang = false; if (p.air) { p.vy += S.phg * dt; p.y += p.vy * dt; if (p.y >= g) { p.y = g; p.air = false; p.vy = 0; fx(x, g, (X, Y) => FX.dust(X, Y, 0, 4, 'rgba(230,200,190,0.5)')); } } else if (p.y < g - 14) { p.air = true; p.vy = 0; } else p.y = g; if (e.jump && !p.air && up) { p.air = true; p.vy = -S.phv; snd('Step', 1.2); st.stats.steps++; } }
    if (p.dig && st.v > 90 || p.tow && !p.air) { if (Math.random() < dt * 60) fx(x + 6, g, (X, Y) => { FX.dust(X, Y, p.dig ? 1 : -1, 1, 'rgba(230,205,190,0.55)'); if (p.dig) FX.sparks(X, Y, 1, '#ffd98a', -0.6, 0.6, 200); }); p.skT = (p.skT || 0) - dt; if (p.skT < 0) { p.skT = 0.16; snd('Skid'); } }
    if (e.act && p.cd <= 0 && up) {
      p.act = 0.26; p.cd = S.cd; snd('Swing'); const f = st.bad.filter(q => q.k === 'foe' && !['off', 'fall'].includes(q.st) && Math.abs(q.x - x) < S.whack).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0], b = st.ball && !st.ball.hit && Math.abs(st.ball.x - x) < 120 ? st.ball : null;
      if (f) { f.st = 'off'; f.t = 0; f.vx = f.x < x ? -190 - Math.random() * 60 : 160; f.vy = -430; st.stats.foes++; snd(f.w === 'spook' ? 'Boo' : 'Bonk'); hitStop(0.05); fx(f.x, f.y - 50, (X, Y) => { FX.hit(X, Y, { k: 0.8, dir: -2.4 }); if (f.w === 'straw') FX.leaves(X, Y, 14, ['#ffe08a', '#d9a53c', '#fff0b0']); else FX.smoke(X, Y, 8, 'rgba(225,238,255,0.8)', 10); }); word(f.x, f.y - 90, ['Thwack!', 'Bonk!', 'Whap!'][st.stats.foes % 3]); p.dir = f.x < x ? -1 : 1; }
      else if (b) { b.hit = 0.001; b.vx = -260; b.vy = -420; st.stats.balls++; snd('Bonk', 0.8); hitStop(0.05); fx(b.x, b.y, (X, Y) => { FX.hit(X, Y, { k: 1, dir: 3 }); FX.shards(X, Y, 10, ['#f08a24', '#ffd08a'], 300); }); word(b.x, b.y - 60, 'Home run!'); p.dir = -1; }
      else if (st.r < S.near + 34 && p.smack <= 0 && !st.air) { p.smack = S.smackCd; p.dir = 1; st.v = Math.min(480, st.v + S.smack); st.sqv = -2.4; st.stats.smacks++; snd('Smack'); fx(st.x - R * 0.9, st.y + 6, (X, Y) => { FX.sparks(X, Y, 8, '#ffd98a', 3.1, 0.9, 240); FX.ring(X, Y, 26, '#ffe9b0', 4, 0.2); }); } else p.dir = 1;
    }
  }

  /* ---------- Bo: on top of it all ---------- */
  const boAt = st => { const b = st.bo, a = b.phi, q = R * (1 - st.sq * 0.6) + b.y; return [st.x + Math.sin(a) * (R + 2 + b.y * 0.3), st.y - Math.cos(a) * q - 1]; };
  function bo(st, dt) {
    const b = st.bo, i = G.players[1].input, e = st.edges[1]; if (b.act > 0) b.act -= dt; if (b.cd > 0) b.cd -= dt;
    if (b.out > 0) { b.a += Math.max(7.4, st.v / R) * dt; if (b.a >= TAU) { b.out = 0; b.phi = 0; b.y = 0; b.vy = 210; b.flat = 0.5; snd('Pop'); } return; } if (b.flat > 0) b.flat -= dt;
    const held = !st.lift && !!i.down; b.duck = held && b.y < 4; const d = b.duck ? 0 : (i.right ? 1 : 0) - (i.left ? 1 : 0); b.phi = clamp(b.phi + d * 1.7 * dt - (d ? 0 : b.phi * 0.5 * dt), -0.62, 0.62); b.lean = clamp(b.phi / 0.4, -1, 1); if (d) b.dir = d; b.vy -= 1500 * dt; b.y += b.vy * dt; if (b.y <= 0) { b.y = 0; b.vy = 0; }
    if (e.jump && st.buf > 0 && b.y < 2) b.vy = 230;
    if (e.act && b.cd <= 0 && !b.duck) { b.act = 0.28; b.cd = S.cd; snd('Swing', 1.3); const [x, y] = boAt(st), q = st.bad.filter(c => c.k === 'crow' && ['in', 'peck'].includes(c.st) && Math.hypot(c.x - x, c.y - (y - 30)) < 104).sort((c, f) => Math.hypot(c.x - x, c.y - y) - Math.hypot(f.x - x, f.y - y))[0]; if (q) { q.st = 'off'; q.t = 0; q.vx = (q.x < x ? -1 : 1) * 330 + st.v; q.vy = -260; b.dir = q.x < x ? -1 : 1; st.stats.crows++; snd(q.w === 'spider' ? 'Squish' : 'Caw'); hitStop(0.04); fx(q.x, q.y, (X, Y) => { FX.hit(X, Y, { k: 0.7 }); FX.leaves(X, Y, 8, ['#474d8c', '#33366a', '#8a93d8']); }); word(q.x, q.y - 30, ['Shoo!', 'Whap!', 'Bye!'][st.stats.crows % 3], '#d9e0ff', 21); } }
  }
  function knock(st) { const b = st.bo; b.out = 1; b.a = 0.25; b.act = 0; st.stats.knocks++; snd('Oof'); rumble(1, 0.5, 130); }

  /* ---------- what the way does ---------- */
  const lift = (st, x) => gyAt(x) - (st.y + R);
  function road(st, dt) {
    const [bx, by] = boAt(st), b = st.bo, p = st.pip, px = pipX(st);
    for (const it of st.items) {
      if (it.x > st.x + 1500) break; if (it.phew) it.phew += dt;
      if (it.k === 'candy') { if (it.done) continue; const y = candyY(it); if (Math.abs(it.x - st.x) < 62 && y > by - 78 && y < st.y + 34 || Math.abs(it.x - px) < 32 && Math.abs(y - (p.y - 26)) < 46) take(st, it, y); continue; }
      if (it.k === 'mill') { mill(st, it, dt); continue; } if (it.done) continue;
      if (it.k === 'crow') { if (st.x >= it.x - 420) { it.done = true; st.bad.push({ k: 'crow', w: it.w || 'crow', st: 'in', t: 0, phi: it.phi, x: st.x + 900, y: st.y - 260, seed: it.x % 7 }); if (it.w !== 'spider') snd('Caw', 1.2); } }
      else if (it.k === 'foe') { if (px >= it.x + it.d * 90) { it.done = true; st.bad.push({ k: 'foe', w: it.w, st: 'wake', t: 0, x: it.x - 40, y: gyAt(it.x - 40), seed: (it.x / 10 | 0) + it.d }); snd(it.w === 'spook' ? 'Boo' : 'Wake'); } }
      else if (it.k === 'ball') { if (st.x >= it.x && !st.ball) { it.done = true; st.ball = { x: px - 420, y: 0, vx: st.v + 250, vy: 0, t: 0, a: 0, h: 0 }; snd('Rumble', 1.5); } }
      else if (it.k === 'spike') { if (Math.abs(it.x - st.x) < WD[it.w] * 0.75 + 8 && !st.lift) { if (lift(st, it.x) < HI[it.w] - 22) { it.done = it.gone = true; if (hurt(st)) { st.v *= 0.5; fx(it.x, gyAt(it.x) - 30, (X, Y) => { FX.hit(X, Y, { k: 1.4, dir: 3 }); FX.shards(X, Y, 16, ['#c8d2ea', '#8a5a3c', '#ff8a2a', '#5a6078'], 360); }); word(it.x, st.y - 120, 'Ouch!', '#ff9a8a', 26); } } } else if (st.x > it.x + WD[it.w] + 8) { it.done = true; st.stats.cleared++; } }
      else if (it.k === 'smash') { if (st.x + R * 0.72 >= it.x && lift(st, it.x) < 90) smash(st, it); else if (st.x > it.x + 90) it.done = true; }
      else if (it.k === 'limb') { if (Math.abs(it.x - bx) < 30 && b.out <= 0) { const low = gyAt(it.x) - LOW; if (by - (b.duck ? 20 : 58) < low && by > low - 120) { it.done = true; it.hit = 1; snd('Bonk', 0.9); Lens.kick(-5, 0); fx(bx, by - 40, (X, Y) => FX.hit(X, Y, { k: 0.9, dir: 3 })); word(bx, by - 90, 'Bonk!', '#ffd0a0', 24); knock(st); } } else if (bx > it.x + 34) { it.done = true; it.phew = 0.01; if (b.duck) st.stats.ducks++; } }
      else if (it.k === 'trip') { if (px > it.x - 6 && px < it.x + 26) { if (p.y > gyAt(it.x) - 15 && p.down <= 0 && !p.hang) { it.done = true; it.up = 0.001; p.down = 0.85; p.act = 0; st.stats.trips++; snd('Rake'); rumble(0, 0.5, 120); fx(px + 10, p.y - 40, (X, Y) => FX.hit(X, Y, { k: 0.7, dir: 3 })); word(px, p.y - 80, it.w === 'rake' ? 'Clonk!' : 'Oof!', '#ffd0a0', 24); } } else if (px >= it.x + 26) it.done = true; }
      if (it.k === 'pit' && !it.seen && st.x > it.x + it.w + 20) { it.seen = it.done = true; st.stats.cleared++; }
    }
    for (const it of st.items) if (it.up > 0 && it.k === 'trip') it.up += dt; const c = CP[st.cp + 1]; if (c && st.x >= c && !st.lift) { st.cp++; st.flames = Math.min(S.flames + (st.gold ? 4 : 0), st.flames + 2); st.mend = 1; snd('Light'); fx(c, gyAt(c) - 150, (X, Y) => { FX.ring(X, Y, 70, '#ffd98a', 6, 0.4); FX.sparks(X, Y, 16, '#ffd98a'); }); }
  }
  const candyY = it => it.moon ? moonAt(it.moon)[1] - 100 : gyAt(it.x) - it.up;
  function take(st, it, y) { it.done = it.gone = true; it.off = st.clock; if (st.got.has(key(it))) return; st.got.add(key(it)); st.sweets++; snd('Sweet', 1 + (st.sweets % 8) * 0.06); fx(it.x, y, (X, Y) => { FX.glint(X, Y, '#ffe9a0', 16); FX.sparks(X, Y, 6, '#ffb04a'); }); }
  const BITS = { fence: ['#e0a870', '#8a5a3c', '#c98f5e'], hay: ['#d9b45e', '#b08a44', '#ecd9a0'], crates: ['#c98a54', '#8a5a3c', '#ff8a2a'], pile: ['#ff9a2e', '#c25a14', '#8aa04a'], stall: ['#8a4fd0', '#ffe9c8', '#c98a54'], cart: ['#c08050', '#7a4a30', '#ff9a2e'], chimney: ['#a8685a', '#c97a5a', '#6a4650'], tub: ['#d99a68', '#7a9a44', '#a85a8a'], web: ['#e2eaff', '#b8c4f0', '#ffffff'] };
  function smash(st, it) {
    it.done = it.gone = true; st.stats.smashed++; st.combo = st.clock - (st.comboT || -9) < 3 ? (st.combo || 0) + 1 : 1; st.comboT = st.clock; st.v = Math.max(60, st.v - 16); st.sqv = -3; const y = gyAt(it.x) - 60; snd('Smash', 0.95 + Math.random() * 0.2); hitStop(0.045); Lens.kick(8, 3); Lens.punch(0.03); rumble(0, 0.4, 90); rumble(1, 0.4, 90);
    fx(it.x, y, (X, Y) => { FX.shards(X, Y, 20, BITS[it.w], 470); FX.dust(X, Y + 50, 1, 12, 'rgba(230,205,190,0.55)'); FX.ring(X, Y, 80, '#fff0d0', 6, 0.26); }); word(it.x + 120, y - 120, ['SMASH!', 'CRUNCH!', 'KA-POW!', 'BLAM!'][st.stats.smashed % 4], ['#ffd76a', '#ffb04a', '#ff9ad0', '#c8f07a'][st.stats.smashed % 4], 28);
    if (it.w === 'pile' || it.w === 'cart') for (let i = 0; i < 6; i++) st.loose.push({ x: it.x + i * 12 - 30, y: y - i * 8, vx: st.v + 60 + i * 46, vy: -220 - (i * 97 % 190), a: i, r: 17 + (i * 5 % 9), k: i % 6, t: 0 });
  }
  // the sails of a windmill sweep the road: hub at 330 over it, four sails 300 long
  const HUB = 332, SAIL = 296, sailHit = (it, a, x, y, m) => { const X = x - it.x, Y = y - gyAt(it.x) + HUB; for (let i = 0; i < 4; i++) { const q = a + i * TAU / 4, dx = Math.sin(q), dy = Math.cos(q), u = clamp(X * dx + Y * dy, 0, SAIL); if (Math.hypot(X - dx * u, Y - dy * u) < R + m) return true; } return false; };
  function mill(st, it, dt) {
    if (it.x < st.x - 900 || it.x > st.x + 1400) return; it.ang = (it.ang || 0.3) + dt * (TAU / 4) / it.T; if (st.x > it.x + 380) { it.done = true; return; }
    if (sailHit(it, it.ang, st.x, st.y, 2) && hurt(st)) { st.v = st.x < it.x + 40 ? -90 : 240; st.vy = -200; st.air = true; it.bang = 0.4; fx(st.x + 40, st.y - 50, (X, Y) => { FX.hit(X, Y, { k: 1.4, dir: 3 }); FX.shards(X, Y, 14, ['#fff0d8', '#8a5a3c'], 380); }); word(st.x, st.y - 130, 'Whack!', '#ff9a8a', 28); }
  }

  /* ---------- crows and spiders, scarecrows and spooks ---------- */
  function birds(st, dt) {
    for (const q of st.bad) {
      if (q.k !== 'crow') continue; q.t += dt; const a = q.phi, tx = st.x + Math.sin(a) * (R + 16), ty = st.y - Math.cos(a) * (R + 16);
      if (q.st === 'in') { const T = q.w === 'spider' ? 1.2 : 1.5, u = L01(q.t / T), v = ease(u); if (q.w === 'spider') { q.x = tx; q.y = mix(ty - 420, ty, v); } else { const s = q.phi > 0 ? 1 : -1; q.x = tx + s * 560 * (1 - v); q.y = ty - 230 * (1 - v) - Math.sin(u * Math.PI) * 60; } if (u >= 1) { q.st = 'peck'; q.t = 0; } }
      else if (q.st === 'peck') { q.x = tx; q.y = ty; q.pk = (q.pk || 0) - dt; if (q.pk < 0) { q.pk = 0.38; snd('Peck'); st.sqv -= 0.6; } if (q.t > S.peck && st.hurtT <= 0) { q.st = 'off'; q.t = 0; q.vx = st.v + (q.phi > 0 ? 260 : -260); q.vy = -300; if (hurt(st)) word(q.x, q.y - 40, 'Pecked!', '#ff9a8a', 24); } if (st.sq < -0.24 && st.v < 0) q.st = 'off'; }
      else { q.vy += (q.w === 'spider' ? 900 : -120) * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.t > 1.6) q.gone = true; }
    }
    st.bad = st.bad.filter(q => !q.gone);
  }
  function foes(st, dt) {
    const px = pipX(st); let n = 0;
    for (const q of st.bad) {
      if (q.k !== 'foe') continue; q.t += dt; const slot = n++; if (q.st === 'off') { q.vy += 1300 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a = (q.a || 0) - dt * 9; if (q.t > 1.4) q.gone = true; continue; } if (q.st === 'fall') { q.vy += 1300 * dt; q.y += q.vy * dt; q.x += 60 * dt; q.a = (q.a || 0) + dt * 5; if (q.t > 1.3) q.gone = true; continue; }
      if (q.st === 'wake') { q.y = gyAt(q.x); if (q.t > 0.45) { q.st = 'run'; q.t = 0; } }
      else if (q.st === 'run') { q.x += Math.max(210, st.v + 110) * dt; q.y = gyAt(q.x); if (q.w === 'straw' && inPit(q.x, 10)) { q.st = 'fall'; q.t = 0; q.vy = -120; snd('Aah'); continue; } if (q.x >= px - 46 - slot * 22) { q.st = 'hold'; q.t = 0; snd('Grab'); } }
      else if (q.st === 'hold') { q.x = px - 46 - slot * 22; const p = inPit(q.x, 4); q.y = p ? pathY(st, q.x) : gyAt(q.x); if (q.t > S.hold) { q.t = 0; if (st.pip.down <= 0) { st.pip.down = 0.7; snd('Oof'); word(px, st.pip.y - 80, 'Tug!', '#ffd0a0', 22); } } }
    }
  }

  /* ---------- the harvester, and the avalanche ---------- */
  function chase(st, dt) {
    if (st.x > HARV[0] && !st.harv && st.x < HARV[1] - 600) { st.harv = { D: 700, t: 0, on: true }; snd('Harvester'); Lens.kick(0, 8); rumble(0, 0.7, 500); rumble(1, 0.7, 500); word(st.x - 40, st.y - 210, 'RRRAAAR!', '#ff9a6a', 40); }
    const q = st.harv; if (q && !q.gone) { q.t += dt; q.a = (q.a || 0) + dt * 9; const X = st.x - q.D; if (q.on) { q.D += (st.v - clamp(st.v * 0.92 + (q.D - 400) * 0.9, 224, 520)) * dt; q.sn = (q.sn || 0) - dt; if (q.sn < 0) { q.sn = 0.34; snd('Chug', q.D < 330 ? 1.2 : 1); } if (q.D < 296 && st.hurtT <= 0 && !st.lift) { q.D = 560; if (hurt(st)) { st.v = Math.max(st.v, 330); snd('Chomp'); fx(st.x - R, st.y, (X2, Y) => { FX.hit(X2, Y, { k: 1.4, dir: 0 }); FX.shards(X2, Y, 14, ['#ff9a2e', '#ffd08a'], 380); }); word(st.x - 60, st.y - 130, 'CHOMP!', '#ff9a8a', 30); } } if (X > HARV[1] - 70) { q.on = false; q.t = 0; q.X = X; snd('Fall'); } } else { q.X += 150 * dt * Math.max(0, 1 - q.t); if (q.t > 0.75 && !q.boom) { q.boom = 1; snd('Boom'); Lens.kick(0, 12); fx(HARV[1] + 90, gyAt(HARV[1]) - 20, (X2, Y) => { FX.boom(X2, Y, 1.2); FX.leaves(X2, Y, 30, ['#ffe08a', '#d9a53c', '#ff9a4a']); }); } if (q.t > 6) q.gone = true; } }
    const v = st.ava; if (v) { v.t += dt; const base = st.x < 28800 ? 290 : 226; v.D += (st.v - clamp(st.v * 0.92 + (v.D - 350) * 1.1, base, 620)) * dt; v.D = Math.min(v.D, 760); v.sn = (v.sn || 0) - dt; if (v.sn < 0) { v.sn = 0.5; snd('Roar', v.D < 300 ? 1.2 : 1); } if (st.x < 28800 && !reduceMotion) Lens.ky += Math.sin(st.clock * 50) * 0.5; if (v.D < 190 && st.hurtT <= 0 && !st.lift) { v.D = 470; if (hurt(st)) { st.v = Math.max(st.v, 380); snd('Thump'); word(st.x - 40, st.y - 130, 'Thump!', '#ff9a8a', 28); } } }
    const b = st.ball; if (b) { b.t += dt; b.a += b.vx * dt / 24; if (b.hit) { b.hit += dt; b.vy += 1300 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.hit > 1.4) st.ball = null; } else { b.x += (st.v + 210 - b.x * 0) * dt; b.h = Math.abs(Math.sin(b.t * 5.4)) * 26; b.y = (inPit(b.x) ? pathY(st, b.x) : gyAt(b.x)) - 25 - b.h; const px = pipX(st); if (b.x > px - 34 && !b.past) { b.past = true; if (st.pip.y > gyAt(px) - 34 && !st.pip.hang) { st.pip.down = 0.85; st.stats.trips++; b.hit = 0.001; b.vx = 120; b.vy = -380; snd('Oof'); fx(px, st.pip.y - 30, (X, Y) => FX.hit(X, Y, { k: 0.8, dir: 0 })); word(px, st.pip.y - 80, 'Bowled!', '#ffd0a0', 22); } else { b.hit = 0.001; b.vx = st.v + 120; b.vy = -260; st.stats.balls++; } } } }
  }

  /* ---------- over the moon, and on to the gate ---------- */
  const moonAt = u => [mix(LIP, LAND, u), mix(-h(LIP) - R, STREET - R - 30, u) - 4 * u * (1 - u) * 330];
  function endStep(st, dt) {
    const T = st.sT, e = (n, at, fn) => { if (T >= at && !st['m' + n]) { st['m' + n] = 1; fn(); } }; st.sqv += (-st.sq * 260 - st.sqv * 13) * dt; st.sq = clamp(st.sq + st.sqv * dt, -0.3, 0.3); const b = st.bo; b.out = 0; b.duck = false; b.vy -= 1500 * dt; b.y = Math.max(0, b.y + b.vy * dt); if (b.y === 0) b.vy = 0; b.phi *= 1 - dt * 3; if (b.act > 0) b.act -= dt; if (st.pip.act > 0) st.pip.act -= dt;
    if (st.state === 'moon') {
      e('a', 0, () => { snd('Fly'); st.bad = []; st.ball = null; G.slow = reduceMotion ? 1 : 0.62; b.vy = 260; }); const u = L01(T / 1.9); [st.x, st.y] = moonAt(u); st.rot += dt * 2.6; st.r = mix(st.r, 150, dt * 2); const [px, py] = moonAt(L01(u - 0.13)); st.pip.y = py + R + 34; st.pip.hang = st.pip.air = true; if (u > 0.78) G.slow = 1; for (const it of st.items) if (it.moon && !it.done && u >= it.moon) take(st, it, candyY(it)); void px;
      if (u >= 1) { st.state = 'end'; st.sT = 0; st.y = STREET - R; st.sqv = -9; snd('Boom'); snd('Smash'); Lens.kick(0, 18); rumble(0, 0.9, 300); rumble(1, 0.9, 300); fx(st.x, STREET, (X, Y) => { FX.ring(X, Y, 200, '#ffe0a0', 10, 0.45); FX.dust(X, Y, 0, 30, 'rgba(240,210,200,0.6)'); FX.shards(X, Y - 20, 26, ['#ff9a2e', '#ffd08a', '#8aa04a'], 520); }); b.vy = 420; st.v = 330; st.heap = 0; }
      return;
    }
    // the square: he rolls to the gate, the avalanche pours in under him and lifts him up to the throne
    const rollT = 1.25, x1 = GATE - 6; if (T < rollT) { const u = T / rollT, x0 = st.x; st.x = mix(LAND, x1, 1 - (1 - u) * (1 - u)); st.rot += (st.x - x0) / R; st.y = STREET - R - Math.abs(Math.sin(u * Math.PI * 2)) * 46 * (1 - u); st.pip.y += (STREET - st.pip.y) * Math.min(1, dt * 10); st.pip.air = st.pip.hang = st.pip.y < STREET - 8; } else { st.x = x1; }
    st.r = mix(st.r, S.near + 6, Math.min(1, dt * 3)); st.heap = ease(L01((T - 1.3) / 2.5)); if (T >= rollT) { const top = GATE_TOP - 24 - R; st.y = mix(STREET - R, top, st.heap) + (st.heap > 0 && st.heap < 1 ? Math.sin(T * 16) * 3 : 0); const goal = Math.ceil((st.rot - 0.6) / TAU) * TAU; st.rot += (goal - st.rot) * Math.min(1, dt * 1.6); }
    if (T > 1.4) { const top = heapY(st, pipX(st)); st.pip.y = Math.min(st.pip.y + 600 * dt, top); st.pip.air = false; if (T > 3.9) st.pip.y = GATE_TOP - Math.abs(Math.sin(T * 7)) * 20; if (T > 3.9 && b.y === 0) b.vy = 290; }
    e('b', 1.2, () => { snd('Avalanche'); rumble(0, 0.8, 900); rumble(1, 0.8, 900); }); e('c', 3.85, () => { snd('Throne'); Lens.kick(0, 10); st.lit = 0.01; fx(st.x, st.y, (X, Y) => { FX.ring(X, Y, 260, '#ffd98a', 14, 0.7); FX.sparks(X, Y, 50, '#ffe9a0', null, 0, 620); }); Lumen.flash('#ffd98a', 0.5); }); for (let i = 0; i < 6; i++) e('bell' + i, 4.0 + i * 0.62, () => { snd('Bell'); st.bell = 1; }); if (st.lit) st.lit += dt; if (st.bell > 0) st.bell -= dt * 2;
    if (T > 3.9) { st.fwT = (st.fwT || 0) - dt; if (st.fwT < 0) { st.fwT = 0.3; st.fw = st.fw || []; const i = st.fwN = (st.fwN || 0) + 1; st.fw.push({ x: 90 + (i * 271) % 800, y: 60 + (i * 97) % 210, t: 0, s: 0.75 + (i * 37 % 50) / 90, c: ['#f0a04a', '#e8d8a8', '#a8c89a', '#e07a4a', '#f4d27a'][i % 5], k: i % 4 === 0 }); snd('Firework'); } }
    e('win', 6.6, () => { G.level.goal = { x: Lens.sx(st.x), y: Lens.sy(st.y) }; G.slow = 1; levelClear(); });
  }
  const GATE_TOP = STREET - 470, heapY = (st, x) => STREET - (st.heap || 0) * 470 * Math.max(0, 1 - Math.pow(Math.abs(x - GATE) / 640, 1.5));

  /* ---------- small moving things ---------- */
  function bits(st, dt) {
    for (const m of SHROOMS) if (m.sq > 0) m.sq = Math.max(0, m.sq - dt * 2.2); for (const q of st.loose) { q.t += dt; q.vy += 1300 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.vx * dt / q.r; const g = inPit(q.x) ? 1e9 : gyAt(q.x) - q.r; if (q.y > g) { q.y = g; q.vy = -Math.abs(q.vy) * 0.5; q.vx *= 0.92; } } st.loose = st.loose.filter(q => q.t < 5 && q.x > st.x - 900);
    if (st.fw) { for (const f of st.fw) f.t += dt; st.fw = st.fw.filter(f => f.t < 1.6); }
  }
  // the engine's own bodies follow (name tags, bubbles)
  function mirror(st) { const [bx, by] = boAt(st); [[pipX(st), st.pip.y], [bx, by]].forEach(([x, y], id) => { const p = G.players[id]; p.x = Lens.sx(x) - PW / 2; p.y = Lens.sy(y) - PH; p.alive = true; p.grounded = true; p.vy = 0; p.stun = 0; }); }

  /* ---------- the camera ---------- */
  function cam0(st) { st.cam = null; }
  function frame(st, dt, cut) {
    const fast = L01((st.v - 260) / 220), T = st.sT; let z = 1.04 - fast * 0.17, ox = 180 + fast * 40, gy = gyAt(st.x + 120), wy = gy;
    const pit = inPit(st.x); if (pit && !(st.x > RAV[0] && st.x < RAV[1])) wy = (gyAt(pit[0] - 10) + gyAt(pit[1] + 10)) / 2; if (st.x > RAV[0] - 200 && st.x < RAV[1] + 60) { z = 0.8; wy = -212; } if (st.harv && st.harv.on && !st.harv.gone) { z = Math.min(z, 0.8); ox = -70; } if (st.ava && st.state === 'go') { z = Math.min(z, st.x < 28800 ? 0.8 : 0.86); ox = st.x < 28800 ? -20 : 40; }
    if (st.wedge && !st.wedge.done) { z = 0.92; ox = 40; } if (st.crib === 1) { z = 0.84; ox = 90; } if (st.x > WEDGE + 200 && st.x < LOG) z = 1.12; if (st.state === 'start') { z = 1.32; ox = 60; }
    let cy = wy - (H / z) * 0.285; if (st.state === 'moon') { z = 0.96; ox = 80 + 0 * T; cy = st.y + 56 / z; } else if (st.state === 'end') { const u = ease(L01((T - 1.1) / 2.4)); z = mix(0.96, 0.86, u); if (T > 4.4) z = mix(0.86, 1.02, ease(L01((T - 4.4) / 1.6))); ox = mix(120, 0, u); cy = mix(STREET - 150, st.y + 70, u); } else if (st.y < cy - H / z * 0.2) cy = mix(cy, st.y + H / z * 0.2, 0.7);
    const c = st.cam; if (!c || cut) st.cam = { z, ox, cy }; else { const k = Math.min(1, dt * 2.6); c.z += (z - c.z) * k; c.ox += (ox - c.ox) * k; c.cy += (cy - c.cy) * Math.min(1, dt * (st.state === 'moon' ? 7 : 4.2)); } const q = st.cam; if (cut) { Lens.cut(1, 480, 270); } Lens.free = true; Lens.to(dt, q.z, st.x + q.ox, q.cy, 1e4);
  }

  /* ---------- what to do now ---------- */
  function plan(st) {
    const p = { dir: 0, jump: false, act: false, why: '' }, o = { jump: false, duck: false, act: false, dir: 0, why: '', soon: 0 }, out = { p, o }; if (!st.items || st.state !== 'go') return out; const w = st.wedge;
    if (w && !w.done) { if (w.t > 0.35) { const turn = st.clock % 0.9 < 0.1, after = k => { const d = st.clock - w.last[1 - k]; return d < 0.3 && w.last[k] < w.last[1 - k]; }; p.act = turn || after(0); o.act = turn || after(1); p.why = o.why = 'heave'; } return out; }   // (on a beat, or right after the other one: a person's own rhythm works too) if (st.lift || st.crib === 1) return out;
    const v = Math.max(120, st.v), px = pipX(st), pv = Math.max(100, st.pip.v || st.v), hang = 2 * S.hop / S.g; p.dir = 1; p.why = 'push';
    const near = st.items.filter(it => !it.done && it.x > st.x - 700 && it.x < st.x + 900);
    // Jack: the next thing to leap, and from where
    const n = near.find(it => (it.k === 'pit' ? it.x + 10 > st.x : it.k === 'spike' ? it.x > st.x - 10 : false)); if (n) { const from = n.k === 'pit' ? Math.min(n.x - 6, n.x + n.w / 2 - v * hang / 2) : n.x - v * hang / 2; o.from = from; o.soon = (from - st.x) / v; o.what = n.k; if (!st.air && st.x >= from - v * 0.02 && st.x < n.x + 14) o.jump = true; if (n.k === 'pit' && n.w > 145 && v < 285 && n.x - st.x < 420) p.fast = true; }
    if (st.x > RAV[0] && st.x < RAV[1]) { const m = SHROOMS.find(q => q.x > st.x - 40); o.dir = 0; if (m && st.vy > 0 && m.y - 56 - (st.y + R) < st.vy * 0.1) o.jump = true; o.why = 'boing'; }
    // Bo: duck, swat, lean
    const [bx, by] = boAt(st), l = near.find(it => it.k === 'limb' && it.x > bx - 36); if (l && (l.x - bx) / v < 0.34) o.duck = true; if (l && (l.x - bx) / v < 1.1) o.limb = (l.x - bx) / v;
    const c = st.bad.filter(q => q.k === 'crow' && ['in', 'peck'].includes(q.st)).sort((a, b) => Math.hypot(a.x - bx, a.y - by) - Math.hypot(b.x - bx, b.y - by))[0]; if (c) { const d = Math.hypot(c.x - bx, c.y - (by - 30)); o.bird = d; if (d < 92) o.act = true; else if (d < 200) o.dir = c.phi > 0 ? 1 : -1; } if (!o.dir) o.dir = slope(st.x + 40) > 0.03 || st.ava || st.harv && st.harv.on ? 1 : 0;
    // Pip: hop, whack, mind the mill
    const t = near.find(it => it.k === 'trip' && it.x > px - 4); if (t && (t.x - px) / pv < 0.2 && t.x - px > 2) p.jump = true; if (t) p.trip = (t.x - px) / pv; const b = st.ball; if (b && !b.hit && px - b.x < 118) p.act = true;
    const f = st.bad.find(q => q.k === 'foe' && ['run', 'hold'].includes(q.st) && Math.abs(q.x - px) < S.whack - 12); if (f) { p.act = true; p.foe = f; } else if (st.r < S.near + 20 && st.pip.smack <= 0 && !st.air && st.v < 420) { p.act = true; p.smack = true; }
    const m = near.find(it => it.k === 'mill' && it.x > st.x - 60); if (m && m.x - st.x < 760) { p.mill = true; if (!millOK(st, m) && m.x - st.x > 215) { const room = m.x - st.x - 262 - Math.max(0, st.v) ** 2 / 440; p.act = false; o.dir = 0; p.dir = room < 0 ? st.v > 14 ? -1 : st.v < -14 ? 1 : 0 : st.v < 130 ? 1 : 0; } }
    return out;
  }
  function millOK(st, it) { const w = (TAU / 4) / it.T; let x = st.x, v = st.v; for (let t = 0; t < 8; t += 0.05) { v += (S.push + S.lean + 30 - S.drag * v - S.kg * slope(x)) * 0.05; x += v * 0.05; if (x > it.x + 300) return true; if (x < it.x - 300) continue; if (sailHit(it, (it.ang || 0.3) + w * t, x, gyAt(x) - R, 14)) return false; } return true; }

  /* ---------- drawing: the places ---------- */
  const D = '#231a1c', pen = fn => c => { const u = Quill.pure; Quill.pure = true; try { fn(Quill.raw(c), HOLLOW); } finally { Quill.pure = u; } }, put = (k, x, y, bx, fn, q) => A().put(k, x, y, bx, pen(fn), q), at = (...a) => A().at(...a), shine = (...a) => A().shine(...a);
  const zone = x => { for (let i = 1; i < 5; i++) if (Math.abs(x - PART[i]) < 340) return [i - 1, i, (x - PART[i] + 340) / 680]; const k = part(x); return [k, k, 0]; };
  let didAt = 0;
  function pieces(key, v, w, up, down, a, b, paint, k = 1.1) {
    const one = i => { const xa = i * w, y = Math.round(gyAt(xa + w / 2)); put(key + i, 0, 0, [xa, y - up, xa + w + 0.8, y + down], c => paint(c, xa, xa + w), k); }, i0 = Math.max(Math.floor(a / w), Math.floor(v.x / w)), i1 = Math.min(Math.floor((b - 1) / w), Math.floor((v.x + v.w) / w)); for (let i = i0; i <= i1; i++) one(i);
    for (const n of [i1 + 1, i1 + 2]) if (i1 >= i0 && n * w < b && !Lens._pics.has('pp' + key + n) && didAt !== G.clock) { didAt = G.clock; ctx.save(); ctx.globalAlpha = 0; one(n); ctx.restore(); }
  }
  function layer(q, key, qy) { Lens.layer(q.p, 0, 0, v => { for (let n = Math.floor(v.x / q.len); n * q.len < v.x + v.w; n++) Lens.strip('pp' + key, n * q.len, 0, 900, q.len, q.len / 5, q.paint, { top: -160, k: 0.9 }); }, qy); }
  // one place's sky, clouds and hills. Where two meet, the next one sweeps in from the right
  function country(st, k, dy) {
    const t = st.clock; put('sky' + k, 0, dy - 20, [-60, -60, 1020, 640], c => A().sky(c, k), 1);
    if (k !== 2) for (let i = 0; i < 5; i++) { const s = 0.5 + (i * 37 % 10) / 14, x = ((i * 290 + t * (5 + i) - st.x * 0.018) % 1400 + 1400) % 1400 - 220; ctx.save(); ctx.globalAlpha *= 0.85; at(x, 110 + (i * 67) % 160, () => put('cl' + k, 0, 0, [-200, -200, 200, 60], c => A().cloud(c, k), 1), 0, s); ctx.restore(); }
    if (st.fw) for (const f of st.fw) firework(f);
    if (st.x > WEDGE + 700 && st.x < LOG - 700) return;
    layer(A().far[k], 'far' + k, 0.02); layer(A().mid[k], 'mid' + k, 0.05); layer(A().near[k], 'near' + k, 0.1);
  }
  const MIST = [[176, 128, 98], [190, 164, 116], [120, 142, 112], [120, 124, 148], [170, 122, 92]];
  function backdrop(st) {
    const end = st.state === 'moon' || st.state === 'end', [a, b, m] = zone(end ? 33000 : st.x), dy = st.state === 'end' ? 40 * ease(L01(st.sT)) : 0;
    if (m > 0) HOLLOW.sweep(() => country(st, a, dy), () => country(st, b, dy), m); else country(st, a, dy);
    if (st.x > WEDGE + 700 && st.x < LOG - 700) return true;
    const mist = MIST[a].map((v, i) => Math.round(mix(v, MIST[b][i], m))), g = ctx.createLinearGradient(0, 250, 0, H); g.addColorStop(0, 'rgba(' + mist + ',0)'); g.addColorStop(1, 'rgba(' + mist + ',0.34)'); ctx.fillStyle = g; ctx.fillRect(0, 250, W, H - 250); return true;
  }
  function firework(f) {
    const u = f.t / 1.6, r = 118 * f.s * (1 - Math.pow(1 - Math.min(1, u * 1.25), 3)), al = u < 0.55 ? 1 : 1 - (u - 0.55) / 0.45, n = 30; ctx.save(); ctx.globalAlpha *= al; if (u < 0.3) { ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 190 * f.s); g.addColorStop(0, 'rgba(255,220,170,' + (0.4 * (1 - u / 0.3)).toFixed(2) + ')'); g.addColorStop(1, 'rgba(255,200,140,0)'); ctx.fillStyle = g; ctx.fillRect(f.x - 200, f.y - 200, 400, 400); ctx.globalCompositeOperation = 'source-over'; }
    const dot = (x, y, a, q = 1) => { ctx.strokeStyle = f.c; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(f.x + x * 0.8, f.y + y * 0.8 + u * u * 20); ctx.lineTo(f.x + x, f.y + y + u * u * 34); ctx.stroke(); ctx.fillStyle = '#fffbe6'; circle(f.x + x, f.y + y + u * u * 34, 2.3 * q * (0.6 + 0.4 * Math.sin(f.t * 30 + a * 5))); ctx.fill(); };
    if (f.k) { for (let i = 0; i < 26; i++) { const a = i * TAU / 26, q = 1 - 0.1 * Math.abs(Math.sin(a * 2.5)); dot(Math.cos(a) * r * 0.95 * q, Math.sin(a) * r * 0.8 * q, i); } for (const s of [-1, 1]) for (let i = 0; i < 3; i++) dot(s * r * (0.2 + i * 0.13), -r * (0.12 + (i === 1 ? 0.2 : 0)), i, 1.3); for (let i = 0; i < 7; i++) { const a = 0.35 + i * 0.41; dot(Math.cos(a) * r * 0.52, r * 0.1 + Math.sin(a) * r * 0.34, i, 1.2); } } // a pumpkin's grin
    else for (let i = 0; i < n; i++) { const a = i * TAU / n; dot(Math.cos(a) * r, Math.sin(a) * r, i); if (i % 2) dot(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, i, 0.7); } ctx.restore();
  }

  /* ---------- drawing: the ground and what is on it ---------- */
  let lands = null;
  function ground(st, v) {
    if (!lands) lands = LANDS.flatMap((q, i) => {
      const L = A().LOOKS, k = q[2], a = q[3] ? q[0] + BLEND : q[0], b = q[4] ? q[1] - BLEND : q[1], one = (x0, x1, l, r, look, n) => ({ a: x0, b: x1, land: Slope.make({ f: gyAt, x0: l ? -Infinity : x0, x1: r ? Infinity : x1, from: l ? x0 : -Infinity, to: r ? x1 : Infinity, look, depth: 420, id: 'pk' + i + '_' + n, deco: (c, x, y, m) => deco(c, x, y, m, k) }) });
      const mixed = u => { const p = L[k], z = L[k + 1], o = Object.assign({}, u < 0.5 ? p : z); for (const c of ['col', 'col2', 'deep', 'stone', 'grass', 'grass2']) o[c] = tMix(p[c], z[c], u); return o; }, out = [one(a, b, q[3], q[4], L[k], 0)];
      if (q[4]) for (let n = 0; n < 9; n++) out.push(one(b + n * BLEND * 2 / 9, b + (n + 1) * BLEND * 2 / 9, true, true, mixed((n + 0.5) / 9), n + 1)); return out;
    }); const vw = { x: v.x, y: v.y, w: v.w, h: v.h };
    for (const q of lands) if (q.b > v.x - 30 && q.a < v.x + v.w + 30) q.land.draw(vw, 1.1);
  }
  // a ditch across the way: its far bank with stones and roots, and dark water at the bottom (on the hill it is too deep to see any)
  function ditch(c, H, w, k, n) {
    const r = Brush.rng(n * 7 + 5), L = A().LOOKS[k], wet = k < 3, far = qMix(L.col2, L.deep, 0.55), g = c.createLinearGradient(0, 0, 0, wet ? 150 : 330); g.addColorStop(0, far); g.addColorStop(1, L.deep); c.fillStyle = g; c.fillRect(-20, 6, w + 40, 420); Quill.dabs(c, [-20, 8, w + 40, wet ? 100 : 260], [L.col2, qMix(L.col, '#ffe0b0', 0.1), L.deep], 60, { size: [16, 60], a: 0.36, turn: 0.5, seed: n });
    const S = []; for (let i = 0; i < 9; i++) { const y = 20 + i * (wet ? 9 : 26) + r(-3, 3), q = []; for (let x = -20; x <= w + 20; x += 16) q.push(x, y + Math.sin(x * 0.05 + i) * 3); S.push(q); } Quill.lines(c, S, 1.3, rgbaOf(D, 0.5), { seed: n }); for (let i = 0; i < w / 26; i++) QB.rock(c, r(-6, w + 6), 26 + r(4, wet ? 62 : 200), r(10, 24), { mid: qMix(L.stone, L.deep, 0.45) }, i % 9 + 1);
    for (let i = 0; i < 5; i++) { const x = r(4, w - 4), l = r(24, 54), s = r.sign(); QB.limb(c, [x, 8, x + s * 6, 8 + l * 0.5, x + s * r(4, 20), 8 + l], r(3, 6), 1, qMix('#5f4b42', L.deep, 0.3), i + n, { flare: 0, gnarl: 1.2 }); }
    H.land(c, -20, w + 20, x => 10 + Math.sin(x * 0.06 + n) * 3, qMix(L.grass2, L.deep, 0.35), { deep: 9, foot: 16, tl: 8, rim: qMix(L.grass, L.deep, 0.2) });
    if (!wet) { const m = c.createLinearGradient(0, 120, 0, 400); m.addColorStop(0, 'rgba(120,124,148,0)'); m.addColorStop(1, 'rgba(120,124,148,0.4)'); c.fillStyle = m; c.fillRect(-20, 120, w + 40, 320); return; }
    const W = c.createLinearGradient(0, 92, 0, 260), wc = ['#3a4a4c', '#3f4a42', '#2f4a42'][k]; W.addColorStop(0, qMix(wc, '#e8d8a8', 0.2)); W.addColorStop(0.25, wc); W.addColorStop(1, '#12181c'); c.fillStyle = W; c.fillRect(-20, 94, w + 40, 340); const G = [], K = []; for (let i = 0; i < w / 5; i++) { const y = 97 + Math.pow(r(), 1.6) * 70, l = r(10, 40) * (1 + (y - 97) / 60), x = r(-20, w); (i % 3 ? K : G).push([x, y, x + l * 0.5, y + r(-1, 1), x + l, y]); } Quill.lines(c, K, 1.6, 'rgba(14,20,24,0.55)', { smooth: true, seed: n }); Quill.lines(c, G, 1.8, 'rgba(236,216,164,0.6)', { smooth: true, seed: n + 3 }); Quill.line(c, [-20, 95, w * 0.3, 93.6, w * 0.7, 95.6, w + 20, 94.6], 2, 'rgba(240,222,176,0.65)', { smooth: true, a: 0, b: 0, seed: n });
    QB.reeds(c, w * 0.16, 100, 46, { leaf: qMix(L.grass, L.deep, 0.2) }, n + 1); QB.reeds(c, w * 0.86, 101, 38, { leaf: qMix(L.grass, L.deep, 0.2) }, n + 4);
  }
  // the gorge in the wood: cliffs at the back, great mushrooms far below, mist
  function gorge(c, H, w) {
    const r = Brush.rng(8), m = y => { const g = c.createLinearGradient(0, y, 0, y + 260); g.addColorStop(0, 'rgba(140,164,128,0)'); g.addColorStop(1, 'rgba(140,164,128,0.42)'); c.fillStyle = g; c.fillRect(-20, y, w + 40, 720); };
    for (const [y, col, sd, am] of [[120, '#5b6c58', 1, 70], [230, '#465a49', 4, 60], [360, '#34483c', 7, 50]]) { const f = x => y + Math.sin(x * 0.006 + sd) * am + Math.sin(x * 0.017 + sd * 2) * am * 0.4 + Math.pow(Math.abs(x / w * 2 - 1), 4) * -am * 1.6; H.land(c, -20, w + 20, f, col, { deep: 190, foot: 720, tl: 9, rim: qMix(col, '#e6e0a8', 0.35) }); const S = []; for (let i = 0; i < 90; i++) { const x = r(-20, w + 20), Y = f(x) + r(20, 180); S.push([x, Y, x + r(-5, 5), Y + r(20, 60)]); } Quill.lines(c, S, 1.5, rgbaOf(D, 0.35), { seed: sd }); for (let i = 0; i < 7; i++) { const x = r(40, w - 40), q = r(36, 80); QB.mushroom(c, x, f(x) + 8, q, { cap: qMix(r.pick(['#a8553c', '#b98a4a', '#7a6a86']), col, 0.35) }, i); } for (let i = 0; i < 16; i++) { const x = r(0, w); QB.fern(c, x, f(x) + 6, r(26, 50), { leaf: qMix(col, '#8aa05a', 0.3) }, i + sd); } m(y + 40); }
  }
  // a small pumpkin, still growing in the field
  const small = (c, x, y, q, n) => SPOOK.pumpkin(c, x, y, q, { face: -1, seed: n % 60 });
  const dusk = (c, a) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = a; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); };   // (what stands behind the way is a shade darker than what is on it)
  function deco(c, x, y, n, k) {
    const B = Brush, r = n % 9, L = (...q) => Quill.line(...q); if (k === 0) { if (r === 0) small(c, x, y - 6, 8 + n % 4, n); else if (r < 4) { L(c, [x - 15, y - 1, x - 6, y - 7, x + 4, y - 6, x + 15, y - 1], 2.2, '#5f6a34', { smooth: true, a: 0.1, b: 0.5 }); B.leaf(c, x, y - 5, 16, -0.8 - r * 0.4, '#77803e'); B.leaf(c, x + 5, y - 5, 12, -2.2 + r * 0.3, '#6a7038'); } else if (r < 7) B.grass(c, x - 12, x + 12, () => y + 2, 12, ['#6d7038', '#8a8848', '#a39a58'], n); }
    else if (k === 1) { if (r < 5) for (let i = 0; i < 6; i++) L(c, [x - 11 + i * 4.4, y + 2, x - 13 + i * 5, y - 9 - (n >> i) % 8], 2.2, ['#c9a45e', '#96743c', '#e0c484'][i % 3], { a: 0, b: 0.5, seed: i }); else if (r === 6) { const K = HOLLOW.oval(x, y - 4, 4.6, 11, 1.3); Quill.fill(c, K, '#d6a53e'); Quill.ink(c, K, 1.2, D, { seed: 2 }); B.leaf(c, x - 8, y - 2, 16, -2.6, '#a09250'); } }
    else if (k === 2) { if (r < 3) B.fern(c, x, y + 3, 20 + n % 10, { leaf: '#64804a' }, n % 30 + 1); else if (r < 5) B.mushroom(c, x, y + 2, 13 + n % 8, { cap: ['#a8553c', '#b98a4a', '#7a6a86'][n % 3] }, n % 7); else if (r < 8) B.grass(c, x - 14, x + 14, () => y + 2, 11, ['#5a7044', '#8a9a5c', '#465c3a'], n); }
    else { if (r < 4) B.grass(c, x - 14, x + 14, () => y + 2, 12, ['#646e78', '#929aa0', '#4a5464'], n); else if (r === 5) small(c, x, y - 6, 8 + n % 4, n); else if (r === 6) B.rock(c, x, y + 4, 22, { mid: '#85888f', moss: '#66724e' }, n % 20); }
  }
  // the inside of the hollow tree: long grain, rings where branches were, a rotten roof with holes the moon looks in through
  const HOLES = [0, 1, 2].map(i => WEDGE + 480 + i * 420), roofIn = x => gyAt(18500) - 262 + Math.sin(x * 0.03) * 9 + Math.sin(x * 0.11) * 4;
  function hollow(c, xa, xb) {
    const y = gyAt(18500), H = HOLLOW, P = H.path, O = H.oval, m = 80, a = xa - m, b = xb + m; c.fillStyle = A().lg(c, 0, y - 260, 0, y, '#3a2822', '#7d5d45', '#5c4234'); c.fillRect(xa - 2, y - 280, xb - xa + 6, 300);
    const S = [[], [], []]; H.cells(a, b, 90, 60, (i, r, x0) => { for (let k = 0; k < 16; k++) { const Y = y - 256 + k * 16.5 + r(-6, 6), x = x0 + r(0, 80), l = r(50, 150), q = []; for (let j = 0; j <= 5; j++) q.push(x + l * j / 5, Y + Math.sin((x + l * j / 5) * 0.012 + k) * 6); S[k % 3].push(q); } }); Quill.lines(c, S[0], 2.4, 'rgba(38,22,18,0.55)', { smooth: true }); Quill.lines(c, S[1], 1.4, 'rgba(38,22,18,0.6)', { smooth: true, seed: 3 }); Quill.lines(c, S[2], 1.8, 'rgba(236,196,146,0.3)', { smooth: true, seed: 6 });
    H.cells(a, b, 210, 60, (i, r, x0) => { const X = x0 + r(20, 150), Y = y - r(70, 190), q = r(18, 32); if (i % 3 === 1) { const W = P([[X - 34, Y - 6], [X - 26, Y - 34, X + 4, Y - 32], [X + 38, Y - 28, X + 34, Y + 2], [X + 26, Y + 30, X - 4, Y + 28], [X - 36, Y + 24, X - 34, Y - 6]]); c.save(); W.on(c); c.clip(); c.fillStyle = A().lg(c, 0, Y - 30, 0, Y + 30, '#33504a', '#8fa57c'); c.fillRect(X - 40, Y - 40, 80, 80); H.trunk(c, X - 12, Y + 60, 13, Y - 50, '#4b5e50', i + 3, { burr: 0 }); QB.fern(c, X + 14, Y + 32, 30, { leaf: '#6d8650' }, 3); c.restore(); Quill.ink(c, W, 7, '#4a3428', { seed: 4, even: true }); Quill.ink(c, W, 2, D, { seed: 5 }); H.glow(c, X, Y, 80, '#c8d6a0', 0.22); } else { for (const k of [1.7, 1.3, 0.95, 0.6]) Quill.ink(c, O(X, Y, q * k, q * k * 0.72, 0.1), 2, 'rgba(38,22,18,0.7)', { seed: i + k * 9, wob: 1.4 }); Quill.fill(c, O(X, Y, q * 0.4, q * 0.3, 0.1), '#241714'); } });
    // the roof, thick, with the holes in it
    const F = Quill.path(g => { g.moveTo(xa - 6, y - 720); for (let x = xa - 6; x <= xb + 12; x += 6) g.lineTo(x, roofIn(x)); g.lineTo(xb + 12, y - 720); g.closePath(); }); c.fillStyle = A().lg(c, 0, y - 400, 0, y - 250, '#140f10', '#3f2d26'); F.on(c); c.fill(); const E = [], G = [], q = []; for (let x = xa - 6; x <= xb + 12; x += 6) q.push(x, roofIn(x)); H.cells(a, b, 60, 80, (i, r, x0) => { for (let k = 0; k < 7; k++) { const x = x0 + r(0, 60), Y = y - 278 - k * 15, l = r(30, 90); (k % 2 ? E : G).push([x, Y, x + l * 0.5, Y + r(-3, 3), x + l, Y]); } }); Quill.lines(c, E, 2, 'rgba(12,8,8,0.6)', { smooth: true }); Quill.lines(c, G, 1.6, 'rgba(214,170,126,0.2)', { smooth: true, seed: 2 });
    for (const X of HOLES) if (X > xa - 160 && X < xb + 160) { const e = roofIn(X), W = P([[X - 34, e + 8], [X - 22, e - 60, X - 34, e - 120], [X - 40, e - 190, X - 24, e - 470], [X + 44, e - 470], [X + 34, e - 190, X + 42, e - 120], [X + 28, e - 50, X + 38, e + 8]]); W.on(c); c.fillStyle = A().lg(c, 0, e - 300, 0, e + 8, '#5d7468', '#cdd8b4'); c.fill(); Quill.ink(c, W, 5, '#5c4234', { seed: 3, even: true }); Quill.ink(c, W, 2, D, { seed: 4 }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) QB.fern(c, X + s * (30 + i * 5), e - 2 - i * 36, 24, { leaf: '#6d8650' }, i + 2); }
    Quill.line(c, q, 6, '#6d5140', { a: 0, b: 0, seed: 3 }); Quill.line(c, q.map((v, i) => (i & 1 ? v + 3 : v)), 2.2, D, { a: 0, b: 0, seed: 5 }); H.cells(a, b, 52, 40, (i, r, x0) => { const X = x0 + r(0, 40), l = r(16, 48); if (HOLES.some(h => Math.abs(h - X) < 46)) return; QB.limb(c, [X, roofIn(X) - 6, X + r(-6, 6), roofIn(X) + l * 0.5, X + r(-14, 14), roofIn(X) + l], r(4, 8), 1.2, '#6b5244', i & 31, { gnarl: 1.3, flare: 0 }); if (i % 4 === 0) { c.save(); c.translate(X + 20, roofIn(X + 20)); c.scale(1, -1); QB.mushroom(c, 0, -3, r(16, 26), { cap: '#b98a4a' }, i & 7); c.restore(); } });
    H.cells(a, b, 70, 60, (i, r, x0) => { const X = x0 + r(0, 60); if (i % 3 === 0) QB.mushroom(c, X, y + 4, r(18, 34), { cap: r.pick(['#a8553c', '#b98a4a', '#7a6a86']) }, i & 7); else if (i % 3 === 1) QB.fern(c, X, y + 4, r(20, 36), { leaf: '#5f7a48' }, i & 31); });
  }
  // [which place, from, to]: what stands behind the way in each, whole things only
  const BACK = [[0, -1500, 7560], [1, 7680, 15740], [2, 15880, 17560], [2, LOG + 80, RAV[0] - 60], [2, RAV[1] + 90, 24140], [3, 24280, 28440], [4, 28480, 28980]];
  function behind(st, v, t) {
    BACK.forEach(([k, lo, hi], i) => { if (v.x < hi + 200 && v.x + v.w > lo - 200) pieces('bk' + i, v, 320, k === 2 ? 640 : k === 4 ? 520 : 350, 40, lo - 200, hi + 200, (c, a, b) => { A().back(c, a, b, gyAt, k, lo, hi); dusk(c, ['rgba(40,26,40,0.24)', 'rgba(40,26,40,0.12)', 'rgba(20,30,28,0.26)', 'rgba(22,24,44,0.28)', 'rgba(40,26,40,0.12)'][k]); }); });
    for (let i = 0; i < PITS.length; i++) { const [a, b] = PITS[i], rav = a === RAV[0]; if (a > 28990 || b + 20 < v.x || a - 20 > v.x + v.w) continue; put('pit' + i, a, gyAt(a), [-20, -6, b - a + 20, rav ? 700 : 420], (c, H) => (rav ? gorge(c, H, b - a) : ditch(c, H, b - a, part(a), i)), rav ? 0.8 : 1.1); }
    if (v.x < 500) { const y = gyAt(-190); put('barn', -330, y + 6, [-150, -270, 150, 10], c => A().barn(c, 0, 0, 1), 1.4); shine(-330, y - 50, 150, '255,170,70', 0.5); }
    for (const it of st.items) if (it.k === 'mill' && it.x > v.x - 420 && it.x < v.x + v.w + 420) { const y = gyAt(it.x); put('mtw', it.x, y, [-96, -440, 96, 12], millTower, 1.1); shine(it.x, y - 170, 60, '255,190,90', 0.6); }
    // the lantern keepers
    for (let i = 1; i < CP.length; i++) { const x = CP[i]; if (x < v.x - 80 || x > v.x + v.w + 80 || x > WEDGE && x < LOG) continue; const y = gyAt(x) + 4, lit = i <= st.cp; put('keep', x, y, [-12, -160, 46, 8], c => A().things.keeper(c), 1.3); at(x + 32, y - 150 + 6, () => put('klan' + (lit ? 1 : 0), 0, 0, [-22, -8, 22, 46], c => { c.translate(0, 36); SPOOK.lantern(c, 0, 0, 1.25, lit ? '#ffcf6a' : '#5a5474'); }, 1.6), Math.sin(t * 2 + i) * 0.1); if (lit) { shine(x + 32, y - 132, 110, '255,190,90', 0.6); Lumen.lamp(x + 32, y - 132, 190, '#ffc070', 0.8); } A().folk(x - 30, y, { k: ['bone', 'witch', 'mummy', 'frank'][i % 4], t, seed: i, face: lit ? 1 : -1, pose: lit && st.x - x < 700 ? 'cheer' : 'wave', s: 1.15 }); }
  }
  const millTower = (c, H) => { // boards on a stone foot, a cap that turns with the wind
    const F = H.path([[-68, 8], [-58, -160, -44, -332], [44, -332], [58, -160, 68, 8]]), q = Quill.cut(c, F); QB.boards(q, -70, -340, 140, 290, '#8f745c', 5, { row: 13 }); QB.stones(q, -72, -76, 144, 88, '#7f7a74', 6, { row: 13, moss: 0.5 }); const g = q.createLinearGradient(-60, 0, 64, 0); g.addColorStop(0, 'rgba(28,18,28,0.66)'); g.addColorStop(0.55, 'rgba(28,18,28,0.06)'); g.addColorStop(1, 'rgba(255,214,150,0.2)'); q.fillStyle = g; q.fillRect(-72, -340, 144, 352); Quill.hatch(q, [-70, -335, 84, 345], { ang: -0.9, gap: 5, len: 17, w: 1.1, col: D, a: 0.5, dens: x => clamp((4 - x) / 62, 0, 0.8), seed: 4 }); H.dusk(q, [-72, -336, 144, 56], '#1c1218', 0.7, false); Quill.glue(q); Quill.ink(c, F, 2.6, D, { seed: 3, wob: 0.8 });
    for (const [y, on] of [[-250, 1], [-176, 1], [-112, 0]]) SPOOK.window(c, 0, y, 26, 34, !!on, { arch: true }); const N = Quill.path(z => { z.moveTo(-17, 6); z.lineTo(-17, -46); z.quadraticCurveTo(0, -66, 17, -46); z.lineTo(17, 6); z.closePath(); }); c.save(); N.on(c); c.clip(); QB.boards(c, -18, -66, 36, 74, '#6b452f', 3, { up: true, row: 9, nails: 0 }); c.restore(); Quill.ink(c, N, 2.2, D, { seed: 6 }); QB.beam(c, -52, -330, 52, -330, 9, '#5a4234', 4);
    const K = H.path([[-60, -326], [-52, -374, -30, -396], [0, -432, 20, -422], [44, -398, 62, -326], [0, -318, -60, -326]]), t = Quill.cut(c, K); QB.tiles(t, Quill.path(z => z.rect(-70, -436, 140, 120)), -430, -320, -66, 66, 15, '#6a4448', 5); const g2 = t.createLinearGradient(-60, 0, 62, 0); g2.addColorStop(0, 'rgba(24,14,24,0.6)'); g2.addColorStop(1, 'rgba(255,214,150,0.18)'); t.fillStyle = g2; t.fillRect(-70, -436, 140, 120); Quill.glue(t); Quill.ink(c, K, 2.6, D, { seed: 8 }); QB.ball(c, 14, -430, 5, '#a5823f', 2);
  };
  // one sail: a pole, laths, and canvas that has torn in the wind
  const sail = (c, H) => { const F = H.path([[4, 58], [36, 62], [38, 180, 35, 262], [26, 272], [34, 282], [32, 301], [4, 301]]); H.cloth(c, F, '#cdbf9c', { w: 1.8, ink: D, size: [16, 60], ang: 1.5 }); const L = []; for (let k = 0; k < 9; k++) L.push([3, 72 + k * 27, 36, 75 + k * 27]); Quill.lines(c, L, 3.6, D, { a: 0, b: 0 }); Quill.lines(c, L, 2, '#8a6242', { a: 0, b: 0 }); Quill.line(c, [20, 58, 19.4, 180, 19, 300], 3.6, D, { a: 0, b: 0 }); Quill.line(c, [20, 58, 19.4, 180, 19, 300], 2, '#8a6242', { a: 0, b: 0 }); const Z = H.path([[8, 204], [31, 207], [30, 234], [8, 231]]); Quill.fill(c, Z, '#a5602c'); Quill.ink(c, Z, 1.2, D, { seed: 2 }); Quill.lines(c, [6, 12, 18, 24, 30].flatMap(x => [[x, 201, x + 1, 208], [x, 230, x + 1, 237]]), 1, '#efe2c0', { a: 0, b: 0 }); QB.limb(c, [0, -4, 1, 150, 0, 306], 9, 7, '#7a583e', 4, { flare: 0 }); };
  function millSails(st, it, v) {
    if (it.x < v.x - 420 || it.x > v.x + v.w + 420) return; const y = gyAt(it.x) - HUB; if (it.bang > 0) it.bang -= 0.016; at(it.x, y, () => { for (let i = 0; i < 4; i++) at(0, 0, () => put('sail', 0, 0, [-12, -10, 42, 312], sail, 1.2), -(it.ang || 0.3) - i * TAU / 4); put('mhub', 0, 0, [-24, -24, 24, 24], c => { QB.ball(c, 0, 0, 19, '#5a4234', 2); SPOOK.pumpkin(c, 0, 0, 13, { face: 1, seed: 4 }); }, 1.4); });
  }

  const BOX = { fence: [-64, -78, 64, 12], hay: [-64, -100, 64, 12], crates: [-66, -140, 66, 12], pile: [-76, -122, 76, 14], stall: [-90, -176, 90, 14], cart: [-72, -122, 108, 12], chimney: [-40, -112, 40, 16], tub: [-52, -78, 52, 12], web: [-60, -272, 60, 10], plough: [-98, -86, 62, 12], bramble: [-80, -92, 88, 14], stump: [-54, -96, 58, 14], spikes: [-58, -68, 58, 12], vane: [-48, -96, 52, 12], rake: [-54, -28, 50, 8], root: [-46, -44, 46, 12] }, LBOX = { sign: [-76, -200, 76, 8], beam: [-110, -200, 110, 16], limb: [-90, -764, 332, 236], root: [-60, -110, 60, 14], sheets: [-200, -106, 200, 12] };
  function things(st, v, t) {
    const T = A().things;
    for (const it of st.items) {
      if (it.x < v.x - 260 || it.x > v.x + v.w + 260) continue; const y = gyAt(it.x) + 6;
      if (it.k === 'smash' && !it.gone || it.k === 'spike' && !it.gone) { ctx.fillStyle = 'rgba(28,18,22,0.3)'; ctx.beginPath(); ctx.ellipse(it.x - 6, y, 58, 7, 0, 0, TAU); if (it.w !== 'web') ctx.fill(); at(it.x, y, () => put('t' + it.w, 0, 0, BOX[it.w], c => T[it.w](c), 1.3), Math.atan(-slope(it.x)) * 0.8); if (it.w === 'plough') { shine(it.x - 78, y - 66, 44, '255,80,50', 0.5 + 0.3 * Math.sin(t * 6)); } }
      else if (it.k === 'trip') { const u = it.w === 'rake' && it.up ? Math.min(1, it.up * 7) - Math.max(0, it.up - 0.5) * 1.6 : 0; at(it.x + (u ? 26 : 0), y - 1, () => { if (it.w === 'rake') { ctx.translate(u ? 0 : 0, 0); put('trake', 0, 0, BOX.rake, c => T.rake(c), 1.5); } else put('troot', 0, 0, BOX.root, c => T.root(c), 1.4); }, u > 0 ? u * 1.35 : -Math.atan(slope(it.x)) * (it.w === 'rake' ? 1 : 1)); }
      else if (it.k === 'limb') { // it hangs from something: a frame of posts, a washing line between two poles, a tree behind the road, the roof of the log
        const low = gyAt(it.x) - LOW, sw = it.hit ? Math.sin(t * 14) * 0.08 : 0, up = { sign: 188, beam: 188, sheets: 90, root: 70, limb: 0 }[it.w], a = sw + Math.sin(t * 1.7 + it.x) * (it.w === 'limb' ? 0 : 0.022); if (it.w === 'sign' || it.w === 'beam') put('fr' + it.w, it.x, low, [-154, -250, 154, 232], c => T.frame(c, it.w === 'sign' ? 96 : 112, -190), 1.1);
        if (it.w === 'sheets') for (const s of [-1, 1]) { const Y = gyAt(it.x + s * 190) + 6, l = Y - low + 104; at(it.x + s * 190, Y, () => put('shp', 0, 0, [-20, -312, 20, 8], c => { QB.limb(c, [0, 6, 1, -150, 0, -304], 10, 8, '#6a4c37', 4, { flare: 0.5 }); QB.limb(c, [-15, -297, 15, -299], 6, 5, '#6a4c37', 6, { flare: 0 }); }, 1.2), 0, 1, l / 300); }
        at(it.x, low - up, () => put('l' + it.w, 0, up, LBOX[it.w], c => (it.w === 'root' ? T.hang(c) : T[it.w](c)), it.w === 'limb' ? 1.05 : 1.2), it.w === 'limb' ? sw * 0.08 : a);
      }
      else if (it.k === 'candy') { // low ones are stuck in the ground on their sticks, the others are being carried off by bats
        const low = it.up === 34, Y = candyY(it) + (low ? 0 : Math.sin(t * 3 + it.x) * 3); if (it.done) { if (low || !it.off) continue; const u = t - it.off, s = it.x % 2 > 1 ? 1 : -1; if (u < 1.3) A().bat(it.x + s * u * 210, Y - 46 - u * 90 - u * u * 90, 17, t * 1.5 + it.x, s); continue; }
        if (low) at(it.x, Y, () => put('candy', 0, 0, [-15, -15, 15, 38], c => T.candy(c), 1.8), Math.sin(t * 2.2 + it.x) * 0.04); else { at(it.x, Y, () => put('candy', 0, 0, [-15, -15, 15, 38], c => T.candy(c), 1.8), Math.PI + Math.sin(t * 2.2 + it.x) * 0.16, 1.1); A().bat(it.x + Math.sin(t * 2.2 + it.x) * -3, Y - 44, 17, t + it.x * 0.37); } if (Math.sin(t * 2.2 + it.x) > 0.95) at(it.x + 5, Y - 5, () => A().poly(ctx, [[0, -8], [1.5, -1.5], [8, 0], [1.5, 1.5], [0, 8], [-1.5, 1.5], [-8, 0], [-1.5, -1.5]], '#fffbe6'));
      }
    }
    for (const q of st.loose) A().pump(q.k, q.x, q.y, q.r, q.a);
  }

  /* ---------- drawing: the heroes and those who bother them ---------- */
  const halo = st => { const dim = st.state === 'splat' ? 0 : 0.55 + 0.45 * L01(st.flames / S.flames), big = st.lit ? 1.7 : 1; shine(st.x, st.y, 235 * big, st.gold ? '255,220,110' : '255,160,60', 0.42 * dim); };
  function jack(st, t) {
    const [x, y] = [st.x, st.y], f = st.flames, dim = st.state === 'splat' ? 0 : 0.55 + 0.45 * L01(f / S.flames), fl = 0.9 + Math.sin(t * 17) * 0.06 + Math.sin(t * 29) * 0.04, sx = 1 + st.sq * 0.7, sy = 1 - st.sq;
    if (!st.air && st.state !== 'end' || st.state === 'end' && !(st.heap > 0)) { ctx.fillStyle = 'rgba(26,18,20,0.4)'; ctx.beginPath(); ctx.ellipse(x + 6, gyAt(x) + 5, 66, 9, -Math.atan(slope(x)), 0, TAU); ctx.fill(); }
    const big = st.lit ? 1 + ease(L01(st.lit * 2)) * 0.8 : 1; Lumen.lamp(x, y, 430 * big, st.gold ? '#ffe08a' : '#ffa850', 0.95 * dim * fl); if (st.hurtT > 0.9) shine(x, y, 200, '255,60,40', 0.5);
    ctx.save(); ctx.translate(x, y + R); ctx.scale(sx, sy); ctx.translate(0, -R); if (st.state === 'start' && st.sT < 0.2) ctx.globalAlpha = 1; ctx.save(); ctx.rotate(st.rot); put('stem', 0, 0, [-60, -128, 60, -40], c => A().stem(c, R), 1.6); put('jack', 0, 0, [-R - 3, -R - 3, R + 3, R + 3], c => A().jack(c, R), 1.7); const n = clamp(S.flames - f, 0, 4); for (let i = 0; i < n; i++) put('crk' + i, 0, 0, [-R - 3, -R - 3, R + 3, R + 3], c => A().crack(c, R, i), 1.7); ctx.restore();
    if (st.gold) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = '#ffe87a'; circle(0, 0, R); ctx.fill(); ctx.restore(); } put('shade', 0, 0, [-R - 3, -R - 3, R + 3, R + 3], c => A().shade(c, R), 1.7); if (st.mend > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,214,130,' + (st.mend * 0.2).toFixed(2) + ')'; circle(0, 0, R); ctx.fill(); } ctx.restore();
  }
  function vine(st, t) {
    if (st.state === 'end' && st.sT > 1.3 || st.state === 'splat') return; const p = st.pip, x = pipX(st) + 10, y = p.y - 24, X = st.x - R * 0.8, Y = st.y + R * 0.3, d = Math.hypot(X - x, Y - y), sag = Math.max(0, S.vine * 0.62 - d) * 0.32 + (p.tow ? 0 : 6), mx = (x + X) / 2, my = (y + Y) / 2 + sag; for (const [w, col] of [[7.4, '#231a1c'], [4.6, '#66703a'], [1.5, '#a8a860']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(mx, my, X, Y); ctx.stroke(); }
    for (const u of [0.25, 0.5, 0.75]) { const a = 1 - u, lx = a * a * x + 2 * a * u * mx + u * u * X, ly = a * a * y + 2 * a * u * my + u * u * Y; at(lx, ly, () => put('vlf', 0, 0, [-4, -14, 30, 14], c => Brush.leaf(c, 0, 0, 24, 0, '#77803e'), 1.6), (u > 0.4 && u < 0.6 ? 0.9 : -0.8) + Math.sin(t * 9 + u * 9) * 0.25); }
  }
  function spade(x, y, a, s = 1) { at(x, y, () => put('spade', 0, 0, [-20, -14, 86, 14], (c, H) => { QB.limb(c, [-10, 0, 16, 1, 46, 0], 5.4, 5, '#8a6242', 3, { flare: 0 }); QB.limb(c, [-11, -8, -11, 8], 4.4, 4.4, '#8a6242', 4, { flare: 0 }); const K = H.path([[40, -9], [54, -11, 66, -9], [78, -5, 82, 0], [78, 5, 66, 9], [54, 11, 40, 9], [43, 0, 40, -9]]); Quill.form(c, K, '#8c8c8c', { w: 1.8, ink: D, ang: 0.1, k: 0.6 }); Quill.lines(c, [[44, 0, 58, 1, 72, 0]], 1.4, D, {}); Quill.lines(c, [[50, -6, 64, -6, 74, -3]], 1.6, 'rgba(255,250,230,0.8)', { smooth: true }); Quill.dabs(c, [66, -8, 16, 16], ['#6b4a34'], 4, { size: [5, 10], a: 0.6 }); }, 1.6), a, s); }
  const shade = (x, y, r) => at(x, y, () => put('dim', 0, 0, [-60, -60, 60, 60], c => { c.fillStyle = A().rg(c, 0, 0, 14, 60, 'rgba(26,16,22,0.6)', 'rgba(26,16,22,0)'); c.fillRect(-60, -60, 120, 120); }, 1), 0, r / 60);
  function pipDraw(st, t) {
    const p = st.pip, x = pipX(st), y = p.y + 1, u = p.act > 0 ? 1 - p.act / 0.26 : -1, s = PH2; if (!p.air) { ctx.fillStyle = 'rgba(26,18,20,0.36)'; ctx.beginPath(); ctx.ellipse(x, gyAt(x) + 5, 19, 4.6, 0, 0, TAU); ctx.fill(); }
    shade(x, y - 26, 58); const heave = st.wedge && !st.wedge.done, o = { s, face: 1, vx: 0 }; const d = p.dir || 1; let sp = [x + 6, y - 34, 2.3];
    if (p.down > 0) { Object.assign(o, { mood: 'dizzy', rot: 1.25 + Math.sin(t * 20) * 0.08, hands: [[10, -30], [14, -26]] }); sp = [x - 20, y - 10, 2.9]; }
    else if (p.hang) { Object.assign(o, { air: true, mood: 'wow', rot: 0.55 + Math.sin(t * 9) * 0.14, hands: [[13, -36], [9, -38]], vy: -100 }); sp = [x - 6, y - 26, 2.5]; }
    else if (u >= 0) { const a = d > 0 ? -2.6 + 3.1 * ease(u) : Math.PI + 2.6 - 3.1 * ease(u); Object.assign(o, { face: d, mood: 'fierce', rot: d * (-0.12 + 0.3 * u), hands: [[Math.cos(a) * 12 * d, -24 + Math.sin(a) * 9], [Math.cos(a) * 15 * d, -22 + Math.sin(a) * 9]], vx: Math.abs(p.v || 0) > 40 ? 250 * d : 0, air: p.air }); sp = [x + Math.cos(a) * 18, y - 30 + Math.sin(a) * 14, a]; }
    else if (p.dig || p.tow) { const w = Math.sin(t * 24) * 0.03; Object.assign(o, { rot: (p.dig ? -0.5 : -0.34) + w, mood: p.dig ? 'fierce' : 'wow', hands: [[15, -24], [15, -19]] }); sp = [x - 8, y - 30, 2.5]; }
    else if (p.air) { Object.assign(o, { air: true, vy: p.vy, vx: 200, mood: '' }); }
    else if (p.push || heave || st.state === 'start' && st.sT > 0.9) Object.assign(o, { vx: heave ? 90 : Math.max(120, p.v || 0), rot: 0.34, mood: 'fierce', hands: [[17, -26], [17, -18]] });
    else Object.assign(o, { vx: Math.max(0, p.v || 0), rot: 0.1 });
    if (u < 0) spade(...sp, 0.9); Lens.hero(0, x, y, o); if (u >= 0) { ctx.save(); ctx.globalAlpha = 0.6 * (1 - u); ctx.strokeStyle = '#fff2d0'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); const a1 = sp[2]; ctx.arc(x, y - 32, 66, d > 0 ? Math.max(-2.6, a1 - 1.2) : a1, d > 0 ? a1 : Math.min(Math.PI + 2.6, a1 + 1.2)); ctx.stroke(); ctx.restore(); spade(...sp, 1.05); }
  }
  function broom(x, y, a, s = 1) { at(x, y, () => put('broom', 0, 0, [-66, -22, 54, 22], c => SPOOK.broom(c, 92), 1.6), a, s); }
  function boDraw(st, t, part2) {
    const b = st.bo, [x, y] = boAt(st), s = PH2; if (b.out > 0) { const a = b.a, up = Math.cos(a); if ((up > -0.72) === !!part2) { const X = st.x + Math.sin(a) * (R + 1), Y = st.y - Math.cos(a) * (R + 1); ctx.save(); ctx.translate(X, Y); ctx.rotate(a); ctx.scale(1.34, 0.42); Lens.hero(1, 0, 4, { s, mood: 'dizzy', hands: [[-15, -22], [15, -22]], face: 1 }); ctx.restore(); } return; } if (part2 === false) return;
    const u = b.act > 0 ? 1 - b.act / 0.28 : -1, d = b.dir || 1, v = st.v, o = { s, face: 1, rot: b.phi * 0.55, vx: st.air || b.y > 3 ? 0 : v > 30 ? Math.max(130, v * 0.8) : 0 }; let br = [x - 4, y - 30, -2.2];
    if (st.lift) { Object.assign(o, { pose: 'sit', mood: 'scared', vx: 0 }); }
    else if (b.duck) Object.assign(o, { pose: 'duck', sy: 0.62, sx: 1.18, vx: 0, mood: 'fierce' }), br = [x + 4, y - 9, 0.05];
    else if (u >= 0) { const a = d > 0 ? -2.7 + 3.3 * ease(u) : Math.PI + 2.7 - 3.3 * ease(u); Object.assign(o, { face: d, mood: 'fierce', hands: [[Math.cos(a) * 13 * d, -25 + Math.sin(a) * 10], [Math.cos(a) * 16 * d, -23 + Math.sin(a) * 10]] }); br = [x + Math.cos(a) * 44, y - 34 + Math.sin(a) * 40, a + Math.PI]; }
    else if (st.air || b.y > 3) Object.assign(o, { air: true, vy: st.vy, mood: st.vy < 0 ? 'joy' : 'wow', hands: [[-15, -34], [14, -36]] }), br = [x + 17, y - 50, -0.5];
    else if (st.wedge && !st.wedge.done) Object.assign(o, { mood: 'fierce' });
    ctx.save(); if (b.flat > 0) ctx.globalAlpha = 1; if (u < 0) broom(...br, 0.9); Lens.hero(1, x, y - (b.duck ? 0 : 0), o); if (u >= 0) { ctx.save(); ctx.globalAlpha = 0.5 * (1 - u); ctx.strokeStyle = '#d8e0ff'; ctx.lineWidth = 13; ctx.lineCap = 'round'; const a1 = br[2] - Math.PI; ctx.beginPath(); ctx.arc(x, y - 34, 78, d > 0 ? Math.max(-2.7, a1 - 1.2) : a1, d > 0 ? a1 : Math.min(Math.PI + 2.7, a1 + 1.2)); ctx.stroke(); ctx.restore(); broom(...br, 1.05); } ctx.restore();
  }
  function gang(st, t, birdsToo) {
    for (const q of st.bad) {
      if (q.k === 'foe' && !birdsToo) { const o = { t: t + q.x % 3, seed: q.seed, face: 1, s: 0.98 }; if (q.st === 'wake') o.pose = 'wake'; else if (q.st === 'hold') { o.pose = 'grab'; } else o.pose = 'run'; if (q.a) o.rot = q.a; if (q.w === 'spook') { ctx.save(); if (q.a) { ctx.translate(q.x, q.y - 40); ctx.rotate(q.a * 0.5); ctx.translate(-q.x, 40 - q.y); } SPOOK.ghost(ctx, q.x, q.y - 40 - (q.st === 'wake' ? (1 - q.t / 0.45) * -30 : 0), 56, t, { mood: q.st === 'off' ? 'sad' : 'boo', a: q.st === 'wake' ? q.t / 0.45 : q.st === 'off' ? 1 - q.t / 1.4 : 0.92, col: '#e0e4d6', col2: '#8a9c9a' }); ctx.restore(); shine(q.x, q.y - 40, 70, '160,220,255', 0.35); if (q.st === 'hold') at(q.x + 12, q.y - 40, () => put('garm', 0, 0, [-4, -14, 40, 14], (c, H) => Quill.form(c, H.path([[-2, -8], [14, -10, 28, -5], [36, -4, 34, 0], [38, 4, 30, 4], [14, 9, -2, 7]]), '#cfd2c6', { w: 1.5, ink: '#3a4046', a: 0.3 }), 1.5), Math.sin(t * 20) * 0.08); } else A().straw(q.x, q.y + 2, o); }
      else if (q.k === 'crow' && birdsToo) { if (q.w === 'spider') { if (q.st !== 'off') { ctx.strokeStyle = 'rgba(236,232,218,0.75)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(q.x, q.y - 14); ctx.lineTo(q.x, gyAt(q.x) - 262); ctx.stroke(); } at(q.x, q.y - 4, () => spider(t + q.seed, q.st === 'peck'), q.st === 'off' ? q.t * 8 : 0, 1.15); } else A().crow(q.x, q.y - 8, { t, seed: q.seed, s: 1.4, pose: q.st === 'peck' ? 'peck' : 'fly', face: q.st === 'off' ? (q.vx > st.v ? 1 : -1) : q.phi > 0 ? -1 : 1, rot: q.st === 'off' ? q.t * 6 : 0 }); if (q.st === 'peck') { const u = q.t / S.peck; ctx.strokeStyle = u > 0.6 ? '#d9532f' : '#e9c06a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(q.x, q.y - 40, 11, -1.57, -1.57 + TAU * (1 - u)); ctx.stroke(); } }
    }
    const b = st.ball; if (b && !birdsToo) { ctx.fillStyle = 'rgba(26,18,20,0.35)'; if (!b.hit) { ctx.beginPath(); ctx.ellipse(b.x, gyAt(b.x) + 4, 22, 5, 0, 0, TAU); ctx.fill(); } A().pump(3, b.x, b.y, 27, b.a); }
  }
  function spider(t, near) { const f = near ? 4 : (Math.floor(t * 9) % 4 + 4) % 4; put('spdr' + f, 0, 0, [-34, -28, 34, 30], (c, H) => { const w = [0, 3, 0, -3, 1][f], ink = '#1d1416'; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const q = [s * 8, -1 + i * 3, s * (17 + i * 2), -15 + i * 8 + w * (i % 2 ? 1 : -1), s * (22 + i * 1.6), -8 + i * 8 + w, s * (25 + i), 6 + i * 6 + w]; Quill.line(c, q, 4.4, ink, { smooth: true, a: 0, b: 0.5 }); Quill.line(c, q, 2.2, '#6b5148', { smooth: true, a: 0, b: 0.5 }); } const B1 = H.oval(0, 2, 17, 15.5); Quill.form(c, B1, '#5d4742', { w: 1.8, ink, a: 0.4 }); Quill.fur(c, [-16, -13, 32, 28], ['#8a6e60', '#3a2826', '#a58a74'], 90, (x, y) => Math.atan2(y - 2, x), { l0: 4, l1: 8, w: 0.9, a: 0.8, keep: (x, y) => (x * x) / 260 + ((y - 2) * (y - 2)) / 210 < 1 }); const M = H.path([[-4, -6], [4, -6], [1, 1], [5, 8], [-5, 8], [-1, 1]]); Quill.fill(c, M, '#a5452c'); Quill.ink(c, M, 1, ink, { seed: 2 }); const HD = H.oval(0, 15, 10.4, 8.6); Quill.form(c, HD, '#6b5148', { w: 1.7, ink }); for (const s of [-1, 1]) { Quill.fill(c, H.oval(s * 4, 14.4, 3.5, 3.9), '#f0dc9a'); Quill.fill(c, H.oval(s * 4, 15 + (near ? 1 : 0), 1.5, 2), ink); Quill.ink(c, H.oval(s * 4, 14.4, 3.5, 3.9), 0.9, ink, { seed: s + 4 }); Quill.fill(c, H.oval(s * 8, 11, 1.4, 1.5), '#f0dc9a'); Quill.line(c, [s * 2.4, 21, s * 3.4, 25, s * 1.4, 27], 1.8, ink, { smooth: true, a: 0, b: 0.5 }); } }, 1.7); }

  /* ---------- drawing: the big ones ---------- */
  function harvester(st, t) {
    const q = st.harv; if (!q || q.gone) return; const T = A().things, X = q.on ? st.x - q.D : q.X; let y = gyAt(X - 120), a = -Math.atan((h(X) - h(X - 240)) / 240) + Math.sin(t * 30) * 0.008; if (!q.on) { a += Math.min(1.1, q.t * q.t * 2); y += Math.min(260, q.t * q.t * 260); if (q.t > 2.4) return; } const jig = q.on ? Math.sin(t * 38) * 1.6 : 0;
    ctx.save(); ctx.translate(X - 60, y + jig); ctx.rotate(a); const beam = ctx.createLinearGradient(40, 0, 620, 0); beam.addColorStop(0, 'rgba(255,240,170,0.42)'); beam.addColorStop(1, 'rgba(255,240,170,0)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(30, -276); ctx.lineTo(620, -400); ctx.lineTo(620, -20); ctx.lineTo(30, -256); ctx.fill(); ctx.restore();
    put('harv', 0, 0, [-350, -362, 204, 12], c => T.harvester(c), 1.1); at(150, -72, () => put('reel', 0, 0, [-108, -108, 108, 108], c => T.reel(c, 78), 1.2), q.a); at(-262, -76, () => put('hw1', 0, 0, [-82, -82, 82, 82], c => T.wheel(c, 78), 1.1), q.a * 0.5); at(-40, -48, () => put('hw2', 0, 0, [-54, -54, 54, 54], c => T.wheel(c, 50), 1.1), q.a * 0.8); ctx.restore();
    Lumen.lamp(X - 40, y - 266, 420, '#ffe9a0', 1.1); shine(X - 80, y - 266, 90, '255,240,170', 0.7); if (q.on && !st.waiting && Math.random() < 0.5) fx(X - 322, y - 356, (x2, y2) => { FX.smoke(x2, y2, 1, 'rgba(74,66,68,0.7)', 15); if (Math.random() < 0.3) FX.sparks(x2, y2, 2, '#ff9a4a', -1.6, 0.4, 260); }); if (q.on && Math.random() < 0.5) fx(X + 110, y - 60, (x2, y2) => FX.leaves(x2, y2, 1, ['#ffe08a', '#d9a53c', '#8a9a4a']));
  }
  // the wave: rows of pumpkins that tumble over one another
  function wave(st, v, t, front, base, hi) {
    const spin = st.clock * 5 + st.x / 30; for (let i = 0; i < 118; i++) { const q = (i * 0.618034) % 1, w = (i * 0.754877) % 1, back = Math.pow(w, 0.8) * 760, x = front - back + Math.sin(t * 3 + i) * 12; if (x < v.x - 40 || x > v.x + v.w + 40) continue; const pile = hi * Math.min(1, 0.24 + back / 300), r = 17 + (i * 7 % 17), y = base(x) - r - q * pile - Math.abs(Math.sin(t * (4 + q * 3) + i * 2)) * (10 + (1 - Math.min(1, back / 200)) * 34); A().pump(i % 8, x, y, r, spin * (26 / r) + i); }
    shine(front - 160, base(front - 160) - hi * 0.6, 260, '255,150,60', 0.2); Lumen.lamp(front - 120, base(front - 120) - 90, 420, '#ff9a4a', 0.55); if (Math.random() < 0.6) fx(front - Math.random() * 200, base(front) - 10, (X, Y) => FX.dust(X, Y, 1, 2, 'rgba(206,180,150,0.5)'));
  }
  function gnarl(st, v, t, front) {
    const X = WEDGE, y = gyAt(X) + 4; if (X < v.x - 300 || X > v.x + v.w + 300) return; const w = st.wedge, sh = w && !w.done ? Math.sin(t * 40) * w.shake * 4 : 0, box = [-270, -760, 280, 44];
    if (!front) { const g = ctx.createRadialGradient(X, y - 90, 10, X, y - 90, 170); g.addColorStop(0, '#46302a'); g.addColorStop(1, '#120b0c'); ctx.fillStyle = g; ctx.fillRect(X - 118, y - 226, 236, 236); put('gnarl', X + sh, y, box, c => A().things.gnarl(c), 1.1); const [bx, by] = [st.x, st.y]; for (const s of [-1, 1]) { const ex = X + sh + s * 74, ey = y - 346, a = Math.atan2(by - ey, bx - ex), d = Math.min(16, Math.hypot(bx - ex, by - ey) * 0.1); put('geye', ex + Math.cos(a) * d, ey + Math.sin(a) * d * 0.7, [-14, -20, 14, 20], c => A().things.gnarlEye(c), 1.5); shine(ex, ey, 70, '240,220,120', 0.4); } Lumen.lamp(X, y - 346, 240, '#f0dc8a', 0.7); }
    else { ctx.save(); ctx.beginPath(); ctx.rect(X + 100, y - 800, 260, 860); ctx.clip(); put('gnarl', X + sh, y, box, c => A().things.gnarl(c), 1.1); ctx.restore(); const n = w ? w.n : 0, op = w && w.done ? L01(w.t * 4) : 0; for (let i = 0; i < 4; i++) { const s = i < 2 ? 1 : -1, tx = X + (i % 2 ? 50 : -50) + sh; at(tx, y + (s > 0 ? -214 - op * 60 : 8 + op * 50), () => put('tooth', 0, 0, [-20, -8, 20, 56], c => A().things.tooth(c), 1.5), (s > 0 ? 0 : Math.PI) + (i % 2 ? 0.12 : -0.12) * (1 + n), 1.15); } }
  }
  function crib(st, v, t) {
    if (CRIB + 130 < v.x - 200 || CRIB > v.x + v.w + 200) return; const y = gyAt(CRIB + 130) + 6; if (st.crib < 2) { const k = st.crib === 1 ? st.sT : 0, a = k ? Math.sin(t * 26) * 0.012 * Math.min(1, k) - Math.pow(L01(k / 1.75), 3) * 0.3 : 0; at(CRIB + 178, y, () => put('crib', 0, 0, [-150, -556, 150, 12], c => A().things.crib(c), 1.1), a); }
    else put('cribs', CRIB + 150, y, [-130, -120, 130, 14], c => { for (const [x, e, l] of [[-86, -120, 62], [-28, -20, 40], [26, 40, 54], [84, 118, 96]]) QB.limb(c, [x, 12, (x + e) / 2, -l * 0.5, e, -l], 15, 12, '#5f4638', x + 100, { flare: 0.3 }); QB.beam(c, -100, 2, -8, -12, 11, '#7a563b', 3); QB.beam(c, 10, 6, 112, -4, 11, '#84593a', 5); }, 1.1);
  }
  function roofs(st, v) { ROOFS.forEach((r, i) => { if (r[0] + r[1] < v.x - 20 || r[0] > v.x + v.w + 20) return; put('rf' + i, r[0], -r[2], [-8, i === 6 ? -180 : -8, r[1] + 8, 640], c => { if (i < 6) A().roof(c, r[1], i + 1); else { const keep = A().roofY; A().roofY = u => gyAt(r[0] + u * r[1]) + r[2]; A().roof(c, r[1], 7, { lamps: 0 }); A().roofY = keep; } }, 1.05); }); if (v.x < 29010 && v.x + v.w > 28900) put('wall', 29000, gyAt(29000), [-50, -14, 14, 560], c => { const q = Quill.path(g => g.rect(-42, 2, 46, 560)); QB.stones(c, -42, 2, 46, 560, '#857f78', 3, { row: 24, moss: 0.4 }); HOLLOW.dusk(c, [-42, 100, 46, 460], '#1c1624', 0.7); Quill.ink(c, q, 2.6, D, { seed: 3 }); QB.beam(c, -48, 0, 10, 0, 13, '#a09a90', 4); }, 1); }
  // the square, the crowd, the gate and the mountain of lanterns
  function square(st, v, t) {
    if (v.x + v.w < LIP + 20) return; pieces('sq', v, 320, 8, 420, LIP + 40, 38600, (c, a, b) => { QB.stones(c, a, STREET + 22, b - a, 400, '#6d6560', a + 1, { row: 27, moss: 0.3 }); QB.stones(c, a, STREET, b - a, 24, '#a59c8c', a, { row: 12, round: 1 }); c.fillStyle = A().lg(c, 0, STREET + 10, 0, STREET + 300, 'rgba(28,18,28,0)', 'rgba(28,18,28,0.85)'); c.fillRect(a, STREET, b - a + 1, 420); Quill.line(c, [a - 4, STREET + 0.6, (a + b) / 2, STREET + 0.2, b + 4, STREET + 0.6], 1.6, D, { a: 0, b: 0, seed: 2 }); }, 1); 
  }
  function party(st, v, t) {
    if (v.x + v.w < LIP + 20) return; for (let i = 0; i < 9; i++) { const x = LIP + 360 + i * 380; if (Math.abs(x - GATE) < 330) continue; put('shs' + i % 4, x, STREET + 6, [-150, -500, 150, 10], c => SPOOK.house(c, 0, 0, 236, 440, { wall: ['#b08a72', '#93808a', '#b89c78', '#a2745f'][i % 4], roof: ['#4c3a4a', '#40405a', '#643f3c', '#454052'][i % 4], seed: i * 7 + 3, jack: true }), 1); }
    put('gate', GATE, STREET + 4, [-280, -812, 280, 14], c => A().gate(c), 1.1); const up = L01((st.state === 'end' ? st.sT - 3.6 : 0) / 0.4); at(GATE, STREET - 366, () => { put('clock', 0, 0, [-52, -52, 52, 52], c => A().clock(c), 1.4); A().line(ctx, [[0, 0], [Math.sin(-0.1 * (1 - up)) * 20, -Math.cos(0.1 * (1 - up)) * 20]], D, 4); A().line(ctx, [[0, 0], [Math.sin(-0.5 * (1 - up)) * 29, -Math.cos(0.5 * (1 - up)) * 26]], D, 2.6); }, st.bell > 0 ? Math.sin(t * 40) * 0.05 * st.bell : 0); for (const s of [-1, 1]) for (const d of [-22, 0, 22]) { SPOOK.flame(ctx, GATE + s * 118 + d, STREET - 570, 15, t + d); } shine(GATE - 118, STREET - 580, 80, '255,200,110', 0.6); shine(GATE + 118, STREET - 580, 80, '255,200,110', 0.6);
    ctx.lineCap = 'round'; for (let i = 0; i < 6; i++) { const x0 = LIP + 330 + i * 380, x1 = x0 + 380, y0 = STREET - 330; if (x0 > GATE - 560 && x0 < GATE + 200) continue; for (const X of [x0, x1]) put('hook', X, y0, [-10, -16, 12, 8], (c, H) => { H.iron(c, [0, -12, 0, 0], 3); H.iron(c, [-6, -13, 6, -13], 3); QB.ball(c, 0, 0, 3, '#a5823f', 2); }, 1.4); A().line(ctx, [[x0, y0], [(x0 + x1) / 2, y0 + 96, x1, y0]], D, 2.6); for (let k = 1; k < 8; k++) { const u = k / 8, x = mix(x0, x1, u), y = y0 + 4 * u * (1 - u) * 48; A().pump(k % 6, x, y + 15, 12, Math.sin(t * 2 + k + i) * 0.14); } }
    const kinds = ['ghost', 'bone', 'witch', 'mummy', 'vamp', 'frank', 'cat'], near = st.state === 'end' ? st.sT : 0; for (let i = 0; i < 30; i++) { const x = LIP + 240 + i * 92 + (i * 37) % 40; if (x < v.x - 50 || x > v.x + v.w + 50) continue; const flee = near > 0 && near < 1.6 && x > LAND - 160 && x < GATE - 60, off = near > 0 && x > LAND - 120 && x < GATE + 520; if (off && near > 0.9) continue; A().folk(x + (flee ? near * 260 : 0), STREET + 4, { k: kinds[(i * 5) % 7], t, seed: i, s: 1.2, face: x < GATE ? 1 : -1, pose: flee ? 'run' : i % 3 ? 'cheer' : 'wave' }); }
  }
  const rnd = (i, k) => hash(i * 7 + k * 131, 77 + k) % 1000 / 1000;
  function heap(st, v, t) {
    const k = st.heap || 0; if (st.state !== 'end' || st.sT < 1.15) return; const lit = st.lit ? ease(L01(st.lit * 2.4)) : 0; if (k > 0.02) { const g = ctx.createLinearGradient(0, STREET - 470 * k, 0, STREET); g.addColorStop(0, '#8a4420'); g.addColorStop(1, '#3a1c1c'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(GATE - 600, STREET); for (let x = -600; x <= 600; x += 24) ctx.lineTo(GATE + x, Math.min(STREET, heapY(st, GATE + x * 1.05) + 26)); ctx.lineTo(GATE + 600, STREET); ctx.fill(); } for (let i = 0; i < 260; i++) { const q = rnd(i, 1), w = rnd(i, 2), side = w * 2 - 1, x = GATE + side * 640, top = heapY(st, x), hh = STREET - top, r = 22 + (i * 7 % 15), come = L01((st.sT - 1.15 - (side + 1) * 0.3 - q * 1.1) / 0.55); if (come <= 0) continue; const y1 = STREET - r - Math.pow(q, 0.74) * Math.max(0, hh - r) + 6; const u = ease(come), x2 = mix(x - 420, x, u), y2 = Math.min(STREET - r, y1) - Math.sin(u * Math.PI) * 60 - (k >= 1 ? Math.max(0, Math.sin(t * 7 + i)) * 2.5 : 0); if (x2 < v.x - 40 || x2 > v.x + v.w + 40) continue; A().pump(i % 6, x2, y2, r, (1 - u) * -9 + ((i * 13 % 10) - 5) * 0.06); }
    if (lit) { for (let i = 0; i < 7; i++) shine(GATE + (i - 3) * 170, STREET - 80 - (3 - Math.abs(i - 3)) * 90, 190, '255,170,70', 0.1 * lit); Lumen.lamp(GATE, STREET - 200, 620, '#ffb45a', 0.45 * lit); for (let i = 0; i < 26; i++) { const u = (t * 0.22 + i * 0.137) % 1, x = GATE + ((i * 97) % 1000 - 500) + Math.sin(t + i) * 20, y = STREET - 60 - u * 720; ctx.save(); ctx.globalAlpha = lit * Math.sin(u * Math.PI); shine(x, y, 12, '255,200,110', 0.9); ctx.fillStyle = '#fff0b0'; circle(x, y, 2.4); ctx.fill(); ctx.restore(); } }
  }

  /* ---------- drawing: all of it ---------- */
  function draw(st) {
    const t = st.clock; Lens.flow(0, 0); Lumen.mark(); ctx.save(); Lens.apply(); const v = Lens.view(), end = st.state === 'end' || st.state === 'moon'; v.x -= 6; v.w += 12; warm(st);
    behind(st, v, t); if (v.x + v.w > WEDGE + 100 && v.x < LOG + 40) { ctx.save(); ctx.beginPath(); ctx.rect(WEDGE + 100, -2000, LOG - WEDGE - 100, 3000); ctx.clip(); pieces('hol', v, 320, 640, 20, WEDGE + 60, LOG, (c, a, b) => hollow(c, a, b), 1.25); ctx.restore(); for (const X of HOLES) if (X > v.x - 200 && X < v.x + v.w + 200) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const y = gyAt(X), g = ctx.createLinearGradient(X, y - 262, X - 80, y); g.addColorStop(0, 'rgba(226,232,190,0.42)'); g.addColorStop(1, 'rgba(226,232,190,0.04)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X - 32, roofIn(X - 32) - 2); ctx.lineTo(X + 34, roofIn(X + 34) - 2); ctx.lineTo(X - 14, y + 2); ctx.lineTo(X - 150, y + 2); ctx.fill(); ctx.restore(); Lumen.lamp(X - 20, y - 150, 170, '#e6ecc8', 0.5); } }
    for (const m of SHROOMS) if (m.x > v.x - 160 && m.x < v.x + v.w + 160) { const q = m.sq || 0, i = SHROOMS.indexOf(m); at(m.x, m.y + 8 * Math.sin(q * 9) * q + q * 26, () => put('shr' + i, 0, 0, [-116, -78, 116, 640], c => A().things.shroom(c, { col: CAPS[i] }), 1), 0, 1 + q * 0.12, 1 - q * 0.22); shine(m.x, m.y - 20, 130, '255,226,170', 0.22); Lumen.lamp(m.x, m.y - 40, 230, '#f0dcae', 0.6); }
    square(st, v, t); party(st, v, t); if (st.ava && st.crib >= 2 && st.state === 'go') { const fall = Math.min(1, st.ava.t * 1.6); wave(st, v, t, st.x - st.ava.D + 60, x => { const p = inPit(x); return p ? (gyAt(p[0] - 12) + gyAt(p[1] + 12)) / 2 + 8 : gyAt(x); }, 40 + 170 * fall); } else if (st.state === 'moon') { wave(st, v, t, LIP - 60, gyAt, 170); }
    ground(st, v); roofs(st, v); harvester(st, t); crib(st, v, t); gnarl(st, v, t, false); if (LOG > v.x - 80 && LOG < v.x + v.w + 80) put('loge', LOG, gyAt(LOG) + 4, [-62, -310, 52, 16], c => A().things.logEnd(c), 1.2);
    for (const it of st.items) if (it.k === 'mill') millSails(st, it, v); things(st, v, t); heap(st, v, t);
    gang(st, t, false); if (st.state !== 'splat') { halo(st); boDraw(st, t, false); vine(st, t); jack(st, t); if (!(end && st.sT > 3.9)) pipDraw(st, t); if (st.lift) for (let i = 0; i < 4; i++) { const a = -0.9 + i * 0.6; SPOOK.ghost(ctx, st.x + Math.sin(a) * (R + 26), st.y + 34 - Math.cos(a) * 30, 44, t + i, { mood: 'happy', look: i < 2 ? 1 : -1 }); } boDraw(st, t, true); if (st.state === 'end' && st.sT > 3.9) shade(st.x - R - 34, st.pip.y - 26, 56), Lens.hero(0, st.x - R - 34, st.pip.y, { s: 1.4, mood: 'joy', air: st.pip.y < GATE_TOP - 3, hands: [[-15, -37], [15, -37]] }); } else for (const id of [0, 1]) { const u = L01(st.sT / 0.6); Lens.hero(id, st.x + (id ? 60 : -90) * (0.4 + u), gyAt(st.x) - Math.sin(u * Math.PI) * 130, { s: PH2, mood: 'dizzy', air: u < 1, pose: u < 1 ? '' : 'sit', rot: u < 1 ? u * 6 : 0, face: id ? -1 : 1 }); }
    gang(st, t, true); gnarl(st, v, t, true); ctx.restore(); front(st); air(st, t);
  }
  const CAPS = ['#96483f', '#75677f', '#6d7a4c', '#a8693a'];
  const WARM = [[0, 'gnarl', [-270, -760, 280, 44], c => A().things.gnarl(c), 1.1], [2000, 'harv', [-350, -362, 204, 12], c => A().things.harvester(c), 1.1], [2600, 'reel', [-108, -108, 108, 108], c => A().things.reel(c, 78), 1.2], [18000, 'shr0', [-116, -78, 116, 640], c => A().things.shroom(c, { col: CAPS[0] }), 1], [18100, 'shr1', [-116, -78, 116, 640], c => A().things.shroom(c, { col: CAPS[1] }), 1], [18200, 'shr2', [-116, -78, 116, 640], c => A().things.shroom(c, { col: CAPS[2] }), 1], [18300, 'shr3', [-116, -78, 116, 640], c => A().things.shroom(c, { col: CAPS[3] }), 1], [21500, 'crib', [-150, -556, 150, 12], c => A().things.crib(c), 1.1], [33000, 'gate', [-280, -812, 280, 14], c => A().gate(c), 1.1]];
  function warm(st) { // the next scene and the big pictures are painted ahead of time, one now and then
    st.wt = (st.wt || 0) + 1; if (st.wt % 24 || Painters.on) return; ctx.save(); ctx.globalAlpha = 0; try { for (const w of WARM) if (st.x >= w[0] && st.x < w[0] + 9000 && !Lens._pics.has('pp' + w[1])) { put(w[1], 0, 0, w[2], w[3], w[4]); return; } const i = ROOFS.findIndex((r, n) => r[0] > st.x && r[0] < st.x + 2600 && !Lens._pics.has('pprf' + n)); if (i >= 0) { roofs(st, { x: ROOFS[i][0], w: 40 }); return; } const k = part(st.x + 2600); if (!Lens._pics.has('ppsky' + k)) { put('sky' + k, 0, 0, [-60, -60, 1020, 640], c => A().sky(c, k), 1); put('cl' + k, 0, 0, [-200, -200, 200, 60], c => A().cloud(c, k), 1); } } finally { ctx.restore(); }
  }
  // close to the glass: corn, fern and fence tops along the very bottom
  function front(st) { if (st.x > LIP - 400 || st.x > WEDGE - 500 && st.x < LOG + 300) return; Lens.layer(1.35, 0, 0, v => { const w = 560; for (let i = Math.floor((v.x - 300) / w); i * w < v.x + v.w; i++) { const x = i * w + (i * 137) % 260, wx = x / 1.35 + 125, k = part(wx); if (k !== 1) continue; put('ft' + k + (i % 2), x, v.y + v.h + 58, [-150, -150, 170, 10], c => { const r = Brush.rng(k * 9 + i % 2 + 2); for (let q = 0; q < 12; q++) A().corn(c, -130 + q * 24, 14, r(84, 132), r, ['#33261e', '#3f2f22', '#2a1f1a']); }, 0.8); } }, 1); }
  function air(st, t) {
    const k = part(st.x), end = st.state === 'end' || st.state === 'moon'; ctx.save(); ctx.lineCap = 'round'; const cols = [['#b56a34', '#8f4a2c', '#c99a4a'], ['#d9bc74', '#b08a44', '#e6d4a0'], ['#c8d48a', '#f0ecc0', '#a8c08a'], ['#8f7a5c', '#6f6a70', '#a89a80'], ['#c08a44', '#a5602c', '#d6b070']][k];
    if (k === 2) for (let i = 0; i < 26; i++) { const q = (i * 0.618) % 1, x = ((i * 91 - st.x * (0.3 + q * 0.6)) % 1060 + 1060) % 1060 - 40, y = 80 + ((i * 47) % 420) + Math.sin(t * 1.3 + i) * 22, a = 0.35 + 0.5 * Math.sin(t * 3 + i * 1.7); if (a > 0) { ctx.globalAlpha = a; ctx.fillStyle = cols[i % 3]; circle(x, y, 1.4 + q * 2); ctx.fill(); } }
    else for (let i = 0; i < 22; i++) { const q = (i * 0.618) % 1, x = ((i * 113 - t * 50 * (0.5 + q) - st.x * (0.5 + q * 0.7)) % 1080 + 1080) % 1080 - 50, y = ((i * 71 + t * (30 + q * 50)) % 600) - 20 + Math.sin(t * 2 + i) * 14; ctx.save(); ctx.translate(x, y); ctx.rotate(t * (1 + q * 2) + i); ctx.globalAlpha = 0.75; const z = k === 1 ? 13 + q * 9 : 11 + q * 8; ctx.scale(z / 20, z / 20 * (k === 1 ? 0.6 : 1)); put('air' + k + i % 3, 0, 0, [-13, -10, 13, 10], c => QB.leaf(c, -11, 0, 21, 0, cols[i % 3]), 1.5); ctx.restore(); }
    const f = end ? 0 : L01((st.v - 330) / 130); if (f > 0) for (let i = 0; i < 16; i++) { const q = (i * 0.618) % 1, x = 1150 - ((t * (1300 + q * 900) + i * 233) % 1500), y = 30 + ((i * 71) % 460); ctx.globalAlpha = 1; ctx.strokeStyle = 'rgba(255,240,220,' + (f * (0.1 + q * 0.14)).toFixed(3) + ')'; ctx.lineWidth = 1 + q * 1.8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 100 + q * 160, y - 8); ctx.stroke(); } ctx.restore();
  }

  /* ---------- HUD ---------- */
  function hud(st) {
    const X = x => Lens.sx(x), Y = y => Lens.sy(y); Lens.time(st.waiting); HUD.count(0, c => { c.rotate(0.5); c.translate(0, -6); c.scale(0.72, 0.72); A().things.candy(c); }, st.sweets, SWEETS); HUD.count(1, c => { c.scale(0.92, 0.92); A().things.flame(c); }, Math.max(0, st.flames), S.flames + (st.gold ? 4 : 0)); if (st.waiting) HUD.say(K().BREAK, 0.4); if (st.msg && st.msg.gold) K().drawMsg(st, st.msg, W);
    const out = st.state === 'splat' ? L01((st.sT - 0.66) / 0.32) : 0, k = Math.max(ease(st.irisIn), ease(out)); if (k > 0) Lens.iris(k, X(st.x), Y(st.y)); if (st.waiting || k > 0.3 || G.introT > 0 || st.state !== 'go') return;
    const P = plan(st), p = P.p, o = P.o, b = st.bo, i0 = G.players[0].input, i1 = G.players[1].input, [bx, by] = boAt(st), px = pipX(st), say = (id, w, s) => HUD.prompt(id, w, s, { at: id ? [X(bx), Y(by - 62)] : [X(px - 8), Y(st.pip.y - 58)] });
    if (o.why === 'heave') { say(0, 'act', 'Together!'); say(1, 'act', 'Together!'); return; } if (st.crib === 1 || st.lift) return;
    if (st.pip.down <= 0) { if (p.mill && p.dir < 0) say(0, 'left', 'Brake!'); else if (p.trip !== undefined && p.trip < 0.75 && !st.pip.air) say(0, 'jump', ''); else if (p.foe || st.ball && !st.ball.hit && px - st.ball.x < 200) say(0, 'act', 'Whack!'); else if (p.fast) say(0, 'act', 'Faster!'); else if (st.v < 150 && !i0.right) say(0, 'right', 'Push'); else if (st.T < 12 && p.smack) say(0, 'act', 'Smack him'); }
    if (b.out > 0) return; if (o.limb !== undefined && o.limb < 0.95 && !b.duck) say(1, 'down', 'Duck'); else if (o.bird !== undefined && o.bird < 260) say(1, 'act', 'Shoo!'); else if (o.soon < 0.85 && o.soon > -0.1 && o.what && !st.air) say(1, 'jump', o.soon < 0.12 ? 'Now!' : 'Leap'); else if (o.why === 'boing' && st.vy > 0) say(1, 'jump', 'Boing!'); else if (slope(st.x + 60) > 0.13 && st.v < 210 && !i1.right) say(1, 'right', 'Lean');
  }

  MODES.pumpkin = {
    S, plan, CP, PART, SWEETS, SHROOMS, script, gyAt, pipX, boAt, from(st, cp) { st.cp = cp; place(st); },   // from: start at a checkpoint (for the tools)
    medals: { bronze: 'Bring Great Jack to the Midnight Parade', goals: [{ key: 'time', gold: S.goldT, silver: S.silverT }, { key: 'hurt', gold: 4, silver: 11, text: n => 'Jack loses ' + n + ' flames at most', gap: (v, n) => Math.ceil(v - n) + ' fewer flames lost' }, { key: 'sweets', gold: Math.round(SWEETS * 0.66), silver: Math.round(SWEETS * 0.42), more: true, text: n => 'At least ' + n + ' of the ' + SWEETS + ' sweets', gap: (v, n) => Math.ceil(n - v) + ' more sweets' }] },
    medalValues() { const st = G.mst; return { hurt: st.stats.hurt, sweets: st.sweets }; },
    music() { const st = G.mst; if (!st || !st.items) return null; if (st.state === 'end' || st.state === 'moon') return { song: 'patchparade' }; return { song: st.ava || st.harv && st.harv.on && !st.harv.gone ? 'patchchase' : st.k === 2 ? 'patchwood' : 'patchroll' }; },
    setup(st, L) {
      st.stats = { hops: 0, steps: 0, smacks: 0, foes: 0, crows: 0, balls: 0, hurt: 0, dips: 0, splats: 0, knocks: 0, trips: 0, ducks: 0, cleared: 0, smashed: 0, boings: 0, helps: 0 };
      st.inT = [G.time, G.time]; st.personT = G.time; st.clock = 0; st.T = 0; st.sT = 0; for (const row of L.grid) row.fill('.'); begin(st, L.def);
    },
    room(k, L) { const st = G.mst; for (const row of L.grid) row.fill('.'); if (!st.items) begin(st, L.def); },
    step(dt) { tick(G.mst, dt); },
    backdrop() { const st = G.mst; return st.items ? backdrop(st) : false; },
    draw() { const st = G.mst; if (!st.items) return; draw(st); K().hide(st); },
    pictures() { // the background painters (js/painters.js) go along the whole way once and write down what is to be seen there
      const st = G.mst; if (!st.items) return; for (const pose of ['wake', 'run', 'grab']) for (let i = 0; i < 18; i++) SPOOK.patch.straw(0, 0, { pose, seed: i % 3, t: Math.floor(i / 3) / 12.5 + 0.01 }); const look = () => { frame(st, 1, true); ctx.save(); backdrop(st); ctx.restore(); draw(st); }; st.state = 'go'; for (let x = 0; x <= LIP; x += 420) { st.x = x; st.y = rest(x); st.k = part(x); st.cam = null; st.v = 340; look(); } st.harv = { D: 640, t: 1, on: true }; st.x = HARV[0]; st.y = rest(st.x); look(); st.harv = null;
      for (const it of st.items) if (Math.abs(it.x - LIP) > 400) it.done = it.gone = true; for (const T of [0.2, 2, 5]) { st.state = 'end'; st.sT = T; st.x = GATE; st.y = STREET - 480; st.heap = 1; st.lit = 1; look(); } st.flames = 0; look();
    },
    drawTop() { K().unhide(G.mst); },
    hud() { const st = G.mst; if (st.items) hud(st); },
    stats() {
      const st = G.mst, s = st.stats; if (!s) return []; const out = [{ label: 'Sweets', value: st.sweets + ' of ' + SWEETS }, { label: 'Flames lost', value: String(s.hurt) }, { label: 'Things smashed', value: String(s.smashed) }];
      out.push('Crows and spiders shooed: ' + s.crows + '. Scarecrows and spooks whacked: ' + s.foes + '. Rolled flat: ' + (s.knocks === 1 ? 'once' : s.knocks + ' times') + '.'); const hl = K().helpLine(s.helps); if (hl) out.push(hl); return out;
    },
  };

  /* ---------- music ---------- */
  SONGS.patchroll = {
    bpm: 148, vol: 0.23, root: 50, scale: 'minor', form: ['A', 'A', 'B', 'A'], inst: { lead: 'flute', lead2: 'pluck', bass: 'bass', comp: 'pluck' }, oct: { lead: 1, lead2: 1 },
    bass: '0 . 4 . 0 . 4 .', comp: '. x . x . x . x', drums: { k: 'x...x...', s: '..x...x.', t: 'x.x.x.xx', j: '....x...' },
    sec: { A: { ch: [0, 0, 3, 4], lead: ['0 . 2 . 4 . 2 .', '7 . 6 . 4 - . .', '5 . 3 . 5 . 7 .', '6 . 4 . 1 - . .'], lead2: ['. . . . 7 . 7 .', '. . . . 9 7 4 .', '. . . . 8 . 7 .', '. . . . 6 4 6 .'] }, B: { ch: [5, 2, 3, 4], lead: ['7 . 5 . 7 . 9 .', '6 . 4 . 2 - . .', '5 . 7 . 8 . 7 .', '6 7 6 4 1 . . .'] } },
  };
  SONGS.patchwood = {
    bpm: 132, vol: 0.22, root: 47, scale: 'minor', form: ['A', 'B', 'A', 'B'], inst: { lead: 'pluck', lead2: 'flute', bass: 'bass', comp: 'pluck' }, oct: { lead: 2, lead2: 1 },
    bass: '0 . . 0 . 4 . .', comp: 'x . . x . . x .', drums: { k: 'x.....x.', t: '..x...x.', j: 'x...x...' },
    sec: { A: { ch: [0, 5, 0, 4], lead: ['0 . 4 . 7 . 4 .', '2 . 5 . 9 . 5 .', '0 . 4 . 7 8 7 4', '1 . 4 . 6 . . .'], lead2: ['4 - - - . . 2 -', '5 - - - . . . .', '7 - - - 4 - - -', '6 - - - . . . .'] }, B: { ch: [3, 0, 5, 4], lead: ['3 . 7 . 10 . 7 .', '0 . 4 . 7 . 4 .', '5 . 9 . 7 . 5 .', '4 6 8 6 4 . . .'], lead2: ['7 - 5 - 3 - . .', '4 - - - . . . .', '9 - 7 - 5 - . .', '6 - - - 4 - - -'] } },
  };
  SONGS.patchchase = {
    bpm: 176, vol: 0.26, root: 50, scale: 'minor', form: ['A', 'A', 'B', 'A'], inst: { lead: 'brass', lead2: 'flute', bass: 'sawbass', comp: 'pluck' }, oct: { lead: 1, lead2: 2 },
    bass: '0 0 0 4 0 0 0 4', comp: 'x . x x . x x .', drums: { k: 'x..xx..x', t: 'x.xxx.xx', s: '..x...x.', j: 'x...x...' },
    sec: { A: { ch: [0, 0, 5, 4], lead: ['0 . 0 2 4 - 2 0', '0 . 0 2 4 - 7 .', '5 . 5 7 9 - 7 5', '4 - 6 - 8 - . .'], lead2: ['7 . 7 . 7 . 7 .', '4 . 4 . 7 . 4 .', '9 . 7 . 9 . 7 .', '8 . 6 . 8 . 4 .'] }, B: { ch: [3, 5, 0, 4], lead: ['7 - 7 5 3 - 5 7', '9 - 9 7 5 - . .', '7 . 4 . 2 . 0 .', '1 2 4 6 8 - . .'] } },
  };
  SONGS.patchparade = {
    bpm: 150, vol: 0.22, root: 50, scale: 'major', form: ['A', 'B', 'A', 'B'], inst: { lead: 'brass', lead2: 'flute', bass: 'bass', comp: 'pluck' }, oct: { lead: 1, lead2: 2 },
    bass: '0 . 4 . 0 . 4 .', comp: 'x . x . x . x x', drums: { k: 'x...x...', s: '..x...xx', t: 'x.x.x.x.', j: 'x.x.x.x.' },
    sec: { A: { ch: [0, 3, 4, 0], lead: ['0 . 2 . 4 - 4 5', '7 - 5 - 3 - . .', '6 . 4 . 6 . 8 .', '7 - - - . . . .'], lead2: ['4 . 7 . 4 . 7 .', '5 . 7 . 5 . 7 .', '4 . 6 . 8 . 6 .', '7 . 9 . 11 - . .'] }, B: { ch: [5, 3, 4, 0], lead: ['9 - 7 - 5 . 7 .', '5 . 3 . 5 . 7 .', '8 - 6 - 4 . 6 .', '7 . 4 . 0 - . .'] } },
  };

  /* ---------- sounds ---------- */
  const X = Sfx.extra, N = (s, d, type, f, vol, o) => s.noise(d, Object.assign({ type, f, vol }, o || {})), snds = {
    Light() { N(this, 0.35, 'bandpass', 900, 0.09, { q: 0.8 }); [523, 659, 880].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.035, null, i * 0.07)); }, Heave(p) { this.tone(150 * (p || 1), 0.18, 'triangle', 0.09, 250 * (p || 1)); N(this, 0.12, 'lowpass', 700, 0.12); }, Roll() { N(this, 0.8, 'lowpass', 340, 0.2); this.tone(70, 0.7, 'sine', 0.12, 46); },
    Rumble(p) { N(this, 0.16, 'lowpass', 190 * (p || 1), 0.085); this.tone(58 * (p || 1), 0.1, 'sine', 0.05, 42); }, Hop() { this.tone(170, 0.2, 'triangle', 0.08, 420); N(this, 0.16, 'lowpass', 900, 0.1); }, Land() { this.tone(92, 0.2, 'sine', 0.16, 40); N(this, 0.16, 'lowpass', 620, 0.18); this.tone(210, 0.07, 'triangle', 0.04, 120, 0.02); },
    Step(p) { this.tone(300 * (p || 1), 0.1, 'triangle', 0.045, 520); }, Skid() { N(this, 0.14, 'bandpass', 1300, 0.04, { q: 1.6 }); }, Swing(p) { N(this, 0.15, 'bandpass', 620 * (p || 1), 0.08, { q: 1.2 }); }, Smack() { N(this, 0.07, 'bandpass', 1500, 0.16, { q: 1 }); this.tone(190, 0.14, 'triangle', 0.1, 95); }, Bonk(p) { this.tone(470 * (p || 1), 0.12, 'triangle', 0.1, 170); N(this, 0.1, 'highpass', 1800, 0.08); this.tone(930, 0.14, 'sine', 0.03, 700, 0.02); },
    Boo() { this.tone(520, 0.34, 'sine', 0.06, 280); this.tone(660, 0.3, 'sine', 0.03, 330, 0.05); }, Wake() { this.tone(140, 0.3, 'sawtooth', 0.022, 300); N(this, 0.25, 'bandpass', 2400, 0.05, { q: 0.9 }); }, Grab() { N(this, 0.1, 'bandpass', 900, 0.1, { q: 1 }); this.tone(240, 0.12, 'triangle', 0.05, 180); }, Aah() { this.tone(620, 0.6, 'triangle', 0.04, 160); }, Oof() { this.tone(290, 0.15, 'triangle', 0.06, 130); }, Rake() { this.tone(820, 0.1, 'square', 0.03, 420); N(this, 0.06, 'highpass', 2400, 0.12); this.tone(1240, 0.3, 'sine', 0.022, 1180, 0.03); },
    Caw(p) { [0, 0.13].forEach(d => { this.tone(720 * (p || 1), 0.1, 'sawtooth', 0.026, 440, d); N(this, 0.09, 'bandpass', 1900, 0.035, { q: 2, delay: d }); }); }, Squish() { N(this, 0.16, 'lowpass', 1200, 0.16); this.tone(700, 0.18, 'sine', 0.04, 220); }, Peck() { this.tone(900, 0.04, 'square', 0.022, 500); N(this, 0.03, 'highpass', 2600, 0.05); }, Crack() { N(this, 0.22, 'lowpass', 1900, 0.24); this.tone(150, 0.26, 'triangle', 0.11, 52); this.tone(980, 0.3, 'sine', 0.026, 240, 0.04); },
    Smash(p) { N(this, 0.3, 'lowpass', 2500 * (p || 1), 0.24); N(this, 0.14, 'bandpass', 900, 0.16, { q: 1, delay: 0.04 }); this.tone(130 * (p || 1), 0.2, 'triangle', 0.1, 50); for (let k = 0; k < 4; k++) this.tone(500 + k * 170, 0.05, 'triangle', 0.018, 300, 0.05 + k * 0.045); }, Splash() { N(this, 0.5, 'lowpass', 1300, 0.24); N(this, 0.6, 'highpass', 2400, 0.06, { delay: 0.08 }); this.tone(230, 0.3, 'sine', 0.08, 70); }, Ghosts() { [392, 494, 587, 740].forEach((f, i) => this.tone(f, 0.4, 'sine', 0.03, f * 1.12, i * 0.1)); }, Sweet(p) { this.tone(880 * (p || 1), 0.08, 'triangle', 0.045, 1180 * (p || 1)); this.tone(1320 * (p || 1), 0.1, 'sine', 0.025, null, 0.05); },
    Gulp() { this.tone(260, 0.3, 'sine', 0.14, 70); N(this, 0.2, 'lowpass', 500, 0.2, { delay: 0.05 }); this.tone(90, 0.6, 'sawtooth', 0.03, 60, 0.2); }, Crunch(p) { N(this, 0.2, 'lowpass', 1500 * (p || 1), 0.24); this.tone(120 * (p || 1), 0.24, 'sawtooth', 0.045, 60); }, Pop() { this.tone(260, 0.16, 'sine', 0.13, 900); N(this, 0.08, 'highpass', 1800, 0.12); }, Boing(p) { this.tone(180 * (p || 1), 0.4, 'sine', 0.12, 620 * (p || 1)); this.tone(270 * (p || 1), 0.3, 'triangle', 0.04, 800 * (p || 1), 0.04); }, Boing2(p) { this.tone(160 * (p || 1), 0.5, 'sine', 0.13, 940 * (p || 1)); [660, 880, 1175].forEach((f, i) => this.tone(f * (p || 1), 0.16, 'triangle', 0.035, null, 0.06 + i * 0.05)); },
    Creak() { this.tone(190, 0.9, 'sawtooth', 0.035, 120); this.tone(310, 0.7, 'sawtooth', 0.02, 170, 0.3); }, Avalanche() { N(this, 1.6, 'lowpass', 420, 0.26); this.tone(60, 1.3, 'sine', 0.16, 34); for (let k = 0; k < 12; k++) this.tone(120 + Math.random() * 120, 0.08, 'triangle', 0.05, 60, k * 0.09); }, Roar(p) { N(this, 0.6, 'lowpass', 300 * (p || 1), 0.12); for (let k = 0; k < 5; k++) this.tone(90 + Math.random() * 90, 0.07, 'triangle', 0.035, 50, k * 0.1); }, Thump() { this.tone(100, 0.24, 'sine', 0.17, 40); N(this, 0.2, 'lowpass', 800, 0.2); },
    Harvester() { this.tone(80, 1.1, 'sawtooth', 0.07, 150); this.tone(122, 1.0, 'sawtooth', 0.04, 210, 0.1); N(this, 1.0, 'lowpass', 700, 0.16); [350, 440].forEach(f => this.tone(f, 0.6, 'square', 0.022, f * 0.96, 0.4)); }, Chug(p) { N(this, 0.1, 'lowpass', 420 * (p || 1), 0.13); this.tone(66 * (p || 1), 0.12, 'sawtooth', 0.045, 50); this.tone(1500, 0.05, 'square', 0.007, 1100, 0.08); }, Chomp() { N(this, 0.12, 'bandpass', 1200, 0.2, { q: 1 }); this.tone(170, 0.16, 'square', 0.06, 70); this.tone(150, 0.14, 'square', 0.05, 60, 0.12); }, Fall() { this.tone(500, 0.9, 'sawtooth', 0.035, 90); }, Boom() { this.tone(74, 0.5, 'sine', 0.18, 32); N(this, 0.5, 'lowpass', 560, 0.26); },
    Splat() { N(this, 0.45, 'lowpass', 1000, 0.28); this.tone(200, 0.34, 'sine', 0.13, 54); this.tone(430, 0.2, 'triangle', 0.045, 130, 0.05); }, Fly() { N(this, 1.4, 'bandpass', 700, 0.12, { q: 0.8 }); [392, 494, 587, 784, 988].forEach((f, i) => this.tone(f, 0.4, 'triangle', 0.035, null, i * 0.1)); }, Throne() { [294, 370, 440, 587, 740, 880].forEach((f, i) => { this.tone(f, 1.1, 'triangle', 0.045, null, i * 0.06); this.tone(f, 0.8, 'sawtooth', 0.012, null, i * 0.06); }); }, Bell() { this.tone(220, 1.6, 'sine', 0.1, 218); this.tone(440, 1.2, 'sine', 0.04, 437); this.tone(607, 0.8, 'sine', 0.025, 603); }, Firework() { N(this, 0.2, 'lowpass', 800, 0.09); for (let k = 0; k < 4; k++) N(this, 0.03, 'highpass', 3000, 0.03, { delay: 0.12 + k * 0.05 }); },
  }; for (const k in snds) X['pumpkin' + k] = snds[k];
})();
