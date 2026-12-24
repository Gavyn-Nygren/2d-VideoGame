/* Pip & Bo - Level 39-1 Mine Lift Plunge (team, World 39 Crystal Caverns; rebuilt Dec 2026). */
'use strict';

/* ===== 39-1 Mine Lift Plunge (mode 'cavelift') =====
   The lamps of Glimmer Gulch have gone out and the deep mine rumbles. The only way down is a hundred-year-old lift: an open
   platform on two ropes in a very deep shaft. It drops fast, and Pip and Bo steer it. One ride without a stop, five places
   (the c.area list): 0 The Old Shaft, 1 The Bat Roost (dark), 2 The Wet Rock, 3 The Crystal Throat, 4 The Long Fall.
   EACH HERO HAS ONE WINCH ALL THE WAY (Pip the left rope, Bo the right one):
     ▼ let rope out: your side drops faster.  ▲ brake: sparks fly and your side holds back.  Neither: it runs at its own speed.
     Different sides = the lift tilts, and a tilted lift slides towards its LOW side. That is the steering: to go right, Bo
     lets out while Pip brakes. Both ▼ = full speed, both ▲ = slow.
     Action: swing your pickaxe at what is on your side (crystal spikes, bats on your winch, a falling rock). Held, it swings on.
   IN THE WAY  ledge  sticks out from one wall: steer round it. Hitting it breaks it, stops the lift short and knocks you about.
               planks  boards right across the shaft: both ▼ and smash through at full speed, too slow is a crash.
               spike   a crystal reaching far out from one wall: the hero on that side chops it (gems!), or steer wide.
               rock    rattle, dust, then a boulder comes down the rope at one hero: swing the pick just as it arrives.
               bats    land on one winch and jam it: that hero swats them off, one swing each.
               swoop   a giant bat crosses the shaft: brake, or dive under it.
               water   a waterfall down one side of the shaft: it pushes that end of the lift down.
               narrow  the shaft closes in between two places: keep to the middle.
   Nothing can hold the lift for good: whatever it hits breaks.
   THE LONG FALL (st.phase): 'hang' a crystal cuts Bo's rope and the lift dangles, 'fall' Pip's rope goes too and both fall
     free through a huge hall (◀ ▶ glide, ▼ dive, ▲ spread out) after gems, 'swing' each grabs a chain (action; who misses is
     bounced back up by a mushroom) and lets go of it on the way forward (action), 'bounce' over the lake from mushroom to
     mushroom, 'end' at the feet of something very big that is asleep: the next level.
   Coordinates: x 0 = the middle of the shaft, y = depth, both in px. st.L = the lift { x, y, vx, v, a, va }, a > 0: the right
     end is lower. course() is the whole ride. The Lens is the camera (Lens.free). The picture is in mine-lift-art.js.
   MODES.cavelift.plan(st, id) says what each hero should do now; the prompts and the computer read it.
   Gold help (after 7 bumps, both playing): bumps cost half. Everything lives in this block; sounds are Sfx.extra.cavelift*. */
(() => {
  const K = CAVE, TAU = Math.PI * 2;
  const S = {
    HL: 165, v0: 335, out: 235, brake: 205, up: 560, dn: 950, tilt: 0.44, k: 34, c: 8.5, slide: 610, ax: 3.4, smash: 455,
    reach: 150, strikeCD: 0.3, rockT: 1.55, fallV: 560, fallX: 330, m: 1 / 34, idleWait: 14, goldT: 120, silverT: 180,
  };
  const AREA = ['old', 'bats', 'wet', 'gem', 'hall'], NAMES = ['The Old Shaft', 'The Bat Roost', 'The Wet Rock', 'The Crystal Throat', 'The Long Fall'];

  /* ---------- the ride ---------- */
  let _c = null;
  function course() {
    if (_c) return _c; const c = { it: [], gems: [], area: [], marks: {} }; let y = 0;
    const put = (kind, o) => { const q = Object.assign({ kind, y, id: c.it.length }, o); c.it.push(q); return q; }, go = d => { y += d; };
    const area = () => { c.area.push({ y, k: AREA[c.area.length] }); };
    const gems = (x0, x1, n = 5, len = 300, bow = 0) => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0; c.gems.push({ x: K.lerp(x0, x1, u) + Math.sin(u * Math.PI) * bow, y: y + u * len, col: c.gems.length % 7 }); } };
    // a ledge from one wall: `free` = where the middle of the lift may go past it (the ledge ends 175 px before that)
    const ledge = (side, free, look) => put('ledge', { side, e: side ? free + S.HL + 12 : free - S.HL - 12, look }), spike = (side, free) => put('spike', { side, e: side ? free + S.HL + 12 : free - S.HL - 12 });
    // 0 The Old Shaft
    area(); go(760); gems(0, 0, 4, 220); go(560); ledge(0, 95, 'crates'); gems(140, 140, 3, 120); go(720); ledge(1, -95, 'barrels'); gems(-150, -140, 3, 120); go(700); put('planks'); go(560); ledge(0, 110, 'cart'); gems(-60, 170, 5, 330, 60); go(640); ledge(1, -110, 'crates'); go(520); put('rock', { side: 0 }); gems(-140, 60, 5, 420); go(640); put('rock', { side: 1 }); go(420); put('planks'); go(420); gems(0, 0, 5, 200, 90); go(560); ledge(1, -60, 'wheel');
    go(560); c.marks.n1 = y; go(260);
    // 1 The Bat Roost
    area(); go(560); put('bats', { side: 1, n: 2 }); gems(0, -120, 4, 300); go(760); ledge(0, 100); gems(150, 150, 3, 140); go(640); put('swoop', { dir: 1 }); go(620); put('bats', { side: 0, n: 3 }); go(620); ledge(1, -100); gems(-160, -150, 3, 160); go(600); ledge(0, 90); go(560); put('swoop', { dir: -1 }); gems(40, 0, 4, 260); go(560); put('bats', { side: 1, n: 2 }); put('bats', { side: 0, n: 2 }); go(760); ledge(1, -80); go(420); gems(-120, 40, 4, 260); go(300); c.marks.n2 = y; go(260);
    // 2 The Wet Rock
    area(); go(420); put('water', { x0: 40, x1: 330, len: 620 }); gems(-120, -160, 4, 420); go(860); ledge(1, -110); go(560); put('rock', { side: 1 }); gems(-130, 110, 5, 400); go(600); ledge(0, 110); go(420); put('water', { x0: -340, x1: -60, len: 760 }); gems(150, 150, 5, 560); go(620); put('spike', { side: 1, e: 60 }); go(640); put('planks', { look: 'ice' }); go(560); put('water', { x0: -140, x1: 140, len: 520 }); gems(-160, 160, 6, 420); go(620); ledge(0, 70); put('rock', { side: 1 }); go(640); put('spike', { side: 0, e: -40 }); gems(-60, 60, 4, 220); go(560); c.marks.n3 = y; go(260);
    // 3 The Crystal Throat
    area(); go(500); spike(0, 40); go(560); spike(1, -40); gems(0, 0, 4, 240, -70); go(560); ledge(0, 125); gems(180, 170, 3, 140); go(560); ledge(1, -125); gems(-180, -170, 3, 140); go(560); ledge(0, 125); go(520); put('planks', { look: 'gem' }); gems(0, 0, 4, 260); go(620); spike(0, 90); spike(1, -90); go(560); put('rock', { side: 0 }); put('rock', { side: 1 }); go(560); ledge(1, -120); gems(-170, 0, 5, 380); go(560); ledge(0, 120); go(460); put('planks', { look: 'gem' }); go(520); gems(0, 0, 4, 160, 60); go(460);
    // 4 The Long Fall
    c.marks.snap = y; go(900); area(); c.marks.open = y; go(320);
    for (let k = 0; k < 7; k++) { const a = k * 0.9; for (const s of [-1, 1]) { const q = c.gems.length; for (let i = 0; i < 4; i++) c.gems.push({ x: s * 120 + Math.sin(a + i * 0.42) * 95, y: y + i * 62, col: (q + i) % 7, fall: true }); } go(400); }
    go(380); c.marks.ring = y; go(560); c.marks.floor = y; c.shrooms = [{ x: 860, y: y + 30, s: -9 }, { x: 1230, y: y - 30, s: -9 }, { x: 1600, y: y + 10, s: -9 }]; c.marks.land = 2060; c.marks.lake = y + 215;
    // the mushrooms: three to hop over, two that catch whoever misses the ring. Each stands on a rock that looks out of the lake
    const A = K.art; c.catch = [-168, 168].map(x => ({ x, y: c.marks.ring + 330 })); c.stacks = []; const stand = (q, cap, seed, w) => { q.pal = { cap, kind: 1 }; q.seed = seed; q.h = A.shroomFor(c.marks.lake - 16 - q.y, q.pal, seed); const o = A.shroomOf(q.h, q.pal, seed); c.stacks.push({ x: q.x - o.x, y: c.marks.lake - 18, w }); };
    c.shrooms.forEach((q, i) => stand(q, A.CAPS[i], 51 + i, 62)); c.catch.forEach((q, i) => stand(q, i ? '#5486b4' : '#c98b3e', 40 + i, 96));
    return (_c = c);
  }
  const areaAt = y => { const L = course().area; let k = 0; while (k < L.length - 1 && y >= L[k + 1].y) k++; return k; };

  /* ---------- the walls ---------- */
  const HW = [425, 520, 455, 432, 432];
  function half(y, side) { const c = course(), k = areaAt(y); let w = HW[k]; if (k + 1 < 5) { const d = c.area[k + 1].y - y; if (d < 700 && k < 3) w = K.lerp(HW[k + 1], w, K.smooth(clamp(d / 700, 0, 1))); } for (const n of ['n1', 'n2', 'n3']) { const d = Math.abs(y - c.marks[n] - 60); if (d < 330) w = K.lerp(w, 282, K.smooth(1 - d / 330)); } return w + Math.sin(y * 0.0047 + side * 2.1) * 16 + Math.sin(y * 0.0113 + side * 4.3) * 9; }
  const room = (y, side) => half(y, side) - S.HL - 8;
  let _land = null;
  function land() {
    if (_land) return _land; const c = course(), end = c.marks.open, L = [], R = [], st = 60; for (let y = -1500; y <= end; y += st) { L.push([-half(Math.max(0, y), 0), y]); R.push([half(Math.max(0, y), 1), y]); }
    // out of the shaft the rock opens into the roof of the great hall
    const F = c.marks.floor, roof = s => { const P = []; for (let i = 1; i <= 26; i++) P.push([s * (HW[4] + i * 130), end + 60 + Math.sin(i * 1.3) * 60 + i * 14 + (i > 20 ? (i - 20) * 60 : 0)]); return P; }, rocks = [[...L, ...roof(-1), [-3900, -1500]], [...R, ...roof(1), [3900, -1500]]];
    rocks.push([[c.marks.land - 170, F + 700], [c.marks.land - 150, F + 60], [c.marks.land - 110, F + 6], [c.marks.land + 200, F], [c.marks.land + 900, F + 6], [c.marks.land + 2000, F - 10], [c.marks.land + 2000, F + 700]]);
    for (const m of c.stacks) rocks.push([[m.x - m.w * 1.5, F + 700], [m.x - m.w * 1.2, m.y + 60], [m.x - m.w, m.y + 12], [m.x - m.w * 0.4, m.y], [m.x + m.w * 0.5, m.y - 2], [m.x + m.w, m.y + 16], [m.x + m.w * 1.25, m.y + 70], [m.x + m.w * 1.5, F + 700]]);
    rocks.push([[-1500, F + 700], [-1420, F + 160], [-900, F + 120], [-560, F + 196], [-470, F + 260], [-430, F + 700]]);
    return (_land = (o => DPEN.ground(Crag.make(Object.assign({ key: 'cavelift', rocks, wob: 7, step: 24, seed: 391 }, o)), o.looks))(K.liftArt.land(c, areaAt)));
  }

  /* ---------- the start ---------- */
  function start(st, at) {
    const c = course(); st.c = c; st.it = c.it.map(q => Object.assign({}, q, { on: false, done: false, t: 0 })); st.gems = c.gems.map(g => Object.assign({ got: false }, g)); st.nGem = 0;
    st.L = { x: 0, y: at || 0, vx: 0, v: 0, a: 0, va: 0, rat: [0, 0], turn: [0, 0] }; st.h = [0, 1].map(id => ({ id, u: (id ? 1 : -1) * (S.HL - 58), x: 0, y: 0, vx: 0, vy: 0, in: 0, sw: 9, cd: 0, stun: 0, mood: '', rot: 0, spark: 0, st: 'lift', t: 0 }));
    st.phase = at ? 'lift' : 'start'; st.t = 0; st.clock = 0; st.jam = [[], []]; st.fly = []; st.rubble = []; st.ropes = [1, 1]; st.k = areaAt(st.L.y); st.dark = 0; st.hitT = -9; st.trail = 0; st.slowT = 0; if (at) st.L.v = S.v0; seat(st); K.fx(st); K.actLabels(['swing', 'swing'], 'swing'); cam(st, 9, true); mirror(st); if (!at) HUD.chapter(NAMES[0], 'The lift slides to its low side', { y: 50 });
  }
  const seat = st => { const L = st.L; for (const h of st.h) if (h.st === 'lift') { h.x = L.x + Math.cos(L.a) * h.u; h.y = L.y + Math.sin(L.a) * h.u; h.rot = L.a; } };
  const endOf = (st, id) => { const L = st.L, s = id ? S.HL : -S.HL; return [L.x + Math.cos(L.a) * s, L.y + Math.sin(L.a) * s]; };
  const fx = (x, y, fn) => Lens.fx(x, y, fn), say = (st, x, y, s, col, size) => fx(x, y, (X, Y) => FX.word(s, X, Y, col, size));
  const keys = (st, id) => (G.introT > 0 || st.h[id].stun > 0 ? NO_INPUT : G.players[id].input);

  /* ---------- the tick ---------- */
  function tick(st, dt) {
    K.track(st); st.waiting = ['lift', 'fall'].includes(st.phase) && K.idle(st, dt, S.idleWait); st.clock += dt;
    if (st.waiting) { clear(); cam(st, dt); mirror(st); K.tickFx(st, dt); return; }
    st.t += dt; for (const h of st.h) { h.sw += dt; h.cd = Math.max(0, h.cd - dt); h.stun = Math.max(0, h.stun - dt); h.t += dt; }
    const k = areaAt(st.L.y); if (k !== st.k && k < 4 && st.phase === 'lift') { st.k = k; HUD.chapter(NAMES[k], ['', 'Something is awake in here', 'Water is heavy', 'Faster!'][k], { y: 50 }); } // (over the lift, not across it)
    st.dark = approach(st.dark, k === 1 && st.phase === 'lift' ? 1 : 0, dt * 0.9);
    if (st.phase === 'start') { if (G.introT > 0) st.t = 0; const u = st.t; if (u > 0.5 && !st.jerk) { st.jerk = true; Sfx.play('caveliftLurchBang'); Lens.kick(0, 10); st.L.va = 1.6; st.L.v = 90; say(st, 0, st.L.y - 150, 'CLUNK!', '#ffd76a', 30); } if (u > 0.5) lift(st, dt); if (u > 1) st.phase = 'lift'; }
    else if (st.phase === 'lift') { lift(st, dt); if (st.L.y > st.c.marks.snap) hang(st); }
    else if (st.phase === 'hang') hanging(st, dt); else if (st.phase === 'fall') falling(st, dt); else if (st.phase === 'swing') swinging(st, dt); else if (st.phase === 'bounce' || st.phase === 'end') bouncing(st, dt);
    seat(st); picks(st); rubble(st, dt); clear(); cam(st, dt); mirror(st); K.tickFx(st, dt); K.tickOfx(st, dt); for (const h of st.h) if (h.moodT > 0 && (h.moodT -= dt) <= 0) h.mood = '';
  }
  function clear() { for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; } }

  /* ---------- the lift ---------- */
  function lift(st, dt) {
    const L = st.L, side = [0, 0];
    for (const h of st.h) {
      const i = keys(st, h.id), p = G.players[h.id]; let n = i.down ? 1 : i.up || i.jump ? -1 : 0; if (st.jam[h.id].length) n = 0; if (n !== h.in) { if (n < 0) Sfx.play('caveliftBrakeSqueal'); h.in = n; }
      side[h.id] = S.v0 + (n > 0 ? S.out : n < 0 ? -S.brake : 0); const [ex, ey] = endOf(st, h.id);
      // sparks off the brake, the click of the winch
      if (n < 0 && L.v > 80 && Math.random() < dt * 46) fx(ex - (h.id ? 14 : -14), ey - 34, (X, Y) => FX.sparks(X, Y, 1, '#ffd070', -1.57 + (h.id ? 0.5 : -0.5), 0.7, 260)); L.turn[h.id] += (L.v + (h.id ? 1 : -1) * L.va * 60) * dt * 0.021 * (h.id ? 1 : -1); L.rat[h.id] += Math.abs(L.v) * dt / 46; if (L.rat[h.id] > 1) { L.rat[h.id] = 0; Sfx.play('caveliftCrankRatchet', h.id, L.v / 560); }
      if (G.introT <= 0 && h.stun <= 0 && h.cd <= 0 && K.press(st, h.id)) swing(st, h);
      for (const q of st.it) if (q.kind === 'water' && ey > q.y && ey < q.y + q.len && ex + (h.id ? -70 : 70) > q.x0 && ex + (h.id ? -70 : 70) < q.x1) { side[h.id] += 175; h.wet = st.clock; if (Math.random() < dt * 40) K.art.fx.drops(st, ex + (Math.random() - 0.5) * 90, ey - 8, { n: 2, v: 240 }); }
    }
    const vT = (side[0] + side[1]) / 2, aT = clamp((side[1] - side[0]) / 440, -1, 1) * S.tilt; L.v = approach(L.v, vT, (vT > L.v ? S.up : S.dn) * dt); L.va += ((aT - L.a) * S.k - L.va * S.c) * dt; L.a = clamp(L.a + L.va * dt, -0.62, 0.62);
    L.vx += (Math.sin(L.a) * S.slide - L.vx) * Math.min(1, S.ax * dt); L.x += L.vx * dt; L.y += L.v * dt;
    // the walls
    for (const s of [0, 1]) { const m = room(L.y, s) + S.HL * (1 - Math.cos(L.a)); if (s ? L.x > m : L.x < -m) { L.x = s ? m : -m; if (Math.abs(L.vx) > 90) { Sfx.play('caveliftSnagCrunch'); Lens.kick(s ? -5 : 5, 0); } L.vx *= -0.25; const [ex, ey] = endOf(st, s); if (Math.random() < dt * 40) fx(ex, ey, (X, Y) => FX.sparks(X, Y, 2, '#ffe2a0', -1.57, 1, 240)); } }
    items(st, dt);
  }
  // something solid: the lift is thrown back, and whatever it hit is gone
  function crash(st, q, x, y, word) {
    const L = st.L, s = x < L.x ? 0 : 1, soft = st.gold ? 0.5 : 1; q.done = true; q.t = 0; q.broke = true; L.v = Math.min(L.v, st.gold ? 170 : 60); L.va += (s ? -3.4 : 3.4) * soft; L.vx = (s ? -230 : 230) * soft; st.hitT = st.clock; st.stats.bumps++;
    for (const h of st.h) { h.stun = 0.42 * soft; h.mood = 'wow'; h.moodT = 0.7; } K.ofx(st, s).crook = 3; Sfx.play('caveliftSnagCrunch'); Sfx.play('caveliftLurchBang'); Lens.kick(s ? -14 : 14, -12); Lens.punch(0.05); K.art.fx.boom(st, x, y, 0.85, [K.art.GEM.gold, '#8f7a5e', '#6b5a4a']); fx(x, y, (X, Y) => FX.sparks(X, Y, 10, '#ffe2a0')); say(st, L.x, y - 130, word, '#ffb27a', 32); burst(st, q, x, y);
    if (st.stats.bumps >= 7 && !st.gold && K.both(st)) { st.gold = true; K.goldHelp(st, 'Gold help: the lift now has rubber bumpers'); }
  }
  // pieces that fall past the lift, in the colours of what broke
  const LOOK = { ledge: ['wood', 'rock', 'rock', 'gem', 'gem'], spike: ['gem', 'gem', 'gem', 'gem', 'gem'], planks: ['wood', 'wood', 'wood', 'gem', 'gem'], rock: ['rock', 'rock', 'rock', 'rock', 'rock'] };
  function burst(st, q, x, y, n = 14) { const what = q.look === 'ice' ? 'gem' : (LOOK[q.kind] || LOOK.rock)[areaAt(y)], w = q.kind === 'planks' ? 330 : 90; for (let i = 0; i < n; i++) st.rubble.push({ x: x + (Math.random() - 0.5) * w * 2, y: y + (Math.random() - 0.5) * 40, vx: (Math.random() - 0.5) * 460, vy: st.L.v * 0.6 - 160 - Math.random() * 360, a: Math.random() * 6, va: (Math.random() - 0.5) * 13, s: 12 + Math.random() * 24, t: 0, what, i: i % 4 }); }
  function rubble(st, dt) { for (const r of st.rubble) { r.t += dt; r.vy += 1250 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.a += r.va * dt; } st.rubble = st.rubble.filter(r => r.t < 2.4); }

  /* ---------- the pickaxe ---------- */
  function swing(st, h) {
    h.cd = S.strikeCD; h.sw = 0; st.stats.swings++; Sfx.play('cavewormPickSwing'); const B = st.jam[h.id], [ex, ey] = endOf(st, h.id);
    if (B.length) { const b = B.pop(); st.stats.bats++; Sfx.play('caveliftShooSwat'); Sfx.play('caveliftBatSqueak'); st.fly.push({ x: ex, y: ey - 50, vx: (h.id ? 1 : -1) * (260 + Math.random() * 160), vy: -260, t: 0, s: b.s }); if (!B.length) say(st, ex, ey - 150, 'All gone!', '#d5fbff', 24); return; }
    const r = st.it.find(q => q.kind === 'rock' && q.on && !q.done && q.side === h.id && q.t > S.rockT - 0.42 && q.t < S.rockT + 0.12);
    if (r) { r.done = true; st.stats.rocks++; Sfx.play('cavewormPickStrike'); Sfx.play('caveCheer'); Lens.punch(0.05); Lens.kick(h.id ? 8 : -8, 0); K.art.fx.hit(st, h.x, h.y - 80, { r: 74 }); K.art.fx.dust(st, h.x, h.y - 80, { n: 5, r: 30, v: 160 }); burst(st, r, h.x, h.y - 80, 12); gift(st, h.x, h.y - 90, 3); say(st, h.x, h.y - 130, 'Home run!', '#ffd76a', 30); return; }
    const q = st.it.find(v => v.kind === 'spike' && !v.done && v.side === h.id && v.y - ey > -70 && v.y - ey < S.reach + st.L.v * 0.12 && (h.id ? v.e - ex < 90 : ex - v.e < 90));
    if (q) { q.done = true; q.t = 0; q.broke = true; st.stats.spikes++; Sfx.play('cavewormPickStrike'); Sfx.play('cavewormWallShatter'); Lens.punch(0.04); Lens.kick(h.id ? -6 : 6, 4); const x = q.e + (h.id ? 50 : -50); K.art.fx.hit(st, x, q.y, { r: 70 }); K.art.fx.bits(st, x, q.y, { n: 18, cols: [K.art.GEM.gold, K.art.GEM.amber, '#ecd9b4'], v: 440 }); burst(st, q, x, q.y); gift(st, x, q.y, 4); say(st, ex, ey - 120, 'Smash!', '#c9fff4', 28); }
  }
  const gift = (st, x, y, n) => { for (let i = 0; i < n; i++) st.fly.push({ gem: true, x: x + (Math.random() - 0.5) * 60, y: y + (Math.random() - 0.5) * 40, t: -i * 0.06, col: Math.floor(Math.random() * 7) }); };

  /* ---------- what is in the shaft ---------- */
  function items(st, dt) {
    const L = st.L;
    for (const q of st.it) {
      const d = q.y - L.y; if (d > 1500) continue; if (q.on || q.done) q.t += dt;
      if (q.kind === 'ledge' || q.kind === 'spike') {
        if (q.done || d < -200) { if (!q.done && !q.past && d < -120) { q.past = true; const g = q.side ? q.e - (L.x + S.HL) : L.x - S.HL - q.e; if (g < 34) { st.stats.close++; say(st, L.x, L.y - 130, 'Close!', '#ffffff', 22); Sfx.play('cavewormWhoosh'); } } continue; }
        const [ex, ey] = endOf(st, q.side), over = q.side ? ex > q.e : ex < q.e, dy = ey - q.y;
        if (over && dy > -8 && dy < 44) crash(st, q, q.side ? (ex + q.e) / 2 : (ex + q.e) / 2, q.y, q.kind === 'spike' ? 'Crunch!' : ['Crash!', 'Bump!', 'Thump!'][st.stats.bumps % 3]); else if (over && dy >= 44 && dy < 96) { L.x += (q.side ? -1 : 1) * Math.min(260 * dt, Math.abs(ex - q.e)); L.vx *= 0.8; }
      } else if (q.kind === 'planks' && !q.done && L.y > q.y - 8) {
        if (L.v > S.smash) { q.done = true; q.t = 0; q.broke = true; st.stats.smash++; L.v *= 0.92; Sfx.play('caveliftSmash'); Lens.kick(0, 18); Lens.punch(0.07); K.art.fx.boom(st, L.x, q.y, 1.3, q.look ? [K.art.GEM.teal, K.art.GEM.ice, '#dfe6dc'] : ['#a5794c', '#8a6442', '#74553b'], q.look ? '#c9d8d2' : '#c9b594'); K.art.fx.dust(st, L.x - 110, q.y, { n: 4, r: 38, v: 160 }); K.art.fx.dust(st, L.x + 110, q.y, { n: 4, r: 38, v: 160 }); burst(st, q, L.x, q.y, 24); gift(st, L.x, q.y + 30, 3); say(st, L.x, q.y - 120, 'SMASH!', '#ffd76a', 44); }
        else { crash(st, q, L.x + (Math.random() < 0.5 ? -20 : 20), q.y, 'Too slow!'); burst(st, q, L.x, q.y, 10); }
      } else if (q.kind === 'rock') {
        if (!q.on && d < 0) { q.on = true; q.t = 0; Sfx.play('caveliftRockRattle'); } if (q.on && !q.done) { const h = st.h[q.side]; if (q.t < 0.9 && Math.random() < dt * 26) K.art.fx.dust(st, h.x, h.y - 330, { n: 1, r: 17, w: 26, v: 30 }); if (q.t > S.rockT + 0.12) { q.done = true; h.stun = 0.8; h.mood = 'dizzy'; h.moodT = 1; st.stats.bonks++; L.va += q.side ? 2.6 : -2.6; L.v *= 0.7; K.ofx(st, q.side).crook = 4; Sfx.play('caveliftRockThud'); Sfx.play('caveliftBonkStars'); Lens.kick(0, 10); burst(st, q, h.x, h.y - 60, 8); say(st, h.x, h.y - 110, 'Bonk!', '#ffb27a', 28); } }
      } else if (q.kind === 'bats') {
        if (!q.on && d < 160) { q.on = true; q.t = 0; Sfx.play('caveliftBatFlap'); Sfx.play('caveliftBatSqueak'); } if (q.on && !q.done && q.t > 0.85) { q.done = true; for (let i = 0; i < q.n; i++) st.jam[q.side].push({ s: 0.85 + Math.random() * 0.3, o: Math.random() * 6 }); Sfx.play('caveliftKnotJam'); L.va += q.side ? 0.9 : -0.9; }
      } else if (q.kind === 'swoop') {
        if (!q.on && d < 760) { q.on = true; q.t = 0; Sfx.play('caveliftScreech'); } if (q.on && !q.done) { q.x = -q.dir * 760 + q.dir * Math.max(0, q.t - 1.25) * 900; if (!q.wh && q.t > 1.25) { q.wh = true; Sfx.play('caveliftUpdraftWhoosh'); } if (Math.abs(q.x - L.x) < S.HL + 70 && L.y - 90 < q.y + 46 && L.y > q.y - 60) { crash(st, q, L.x - q.dir * S.HL, L.y, 'Whack!'); q.done = false; q.hit = true; L.vx = q.dir * 330; } if (q.hit) q.y -= 200 * dt; if (Math.abs(q.x) > 1000 && q.t > 2) q.done = true; }
      } else if (q.kind === 'water' && !q.heard && d < 300) { q.heard = true; Sfx.play('caveliftWaterfallRush'); }
    }
    for (const f of st.fly) { f.t += dt; if (f.gem) { if (f.t < 0) continue; const u = clamp(f.t / 0.5, 0, 1); if (f.x0 === undefined) { f.x0 = f.x; f.y0 = f.y; } f.x = K.lerp(f.x0, L.x, u); f.y = K.lerp(f.y0, L.y - 40, u) - Math.sin(u * Math.PI) * 60; if (u >= 1 && !f.done) { f.done = true; st.nGem++; st.bonus = (st.bonus || 0) + 1; Sfx.play('caveGem', 1 + (st.nGem % 8) * 0.06); } } else { f.x += f.vx * dt; f.y += (f.vy + L.v * 0.4) * dt; if (f.t > 1.4) f.done = true; } } st.fly = st.fly.filter(f => !f.done);
  }
  function picks(st) {
    const L = st.L; for (const g of st.gems) {
      if (g.got) continue; if (st.phase === 'lift') { if (g.y < L.y - 110 || g.y > L.y + 16) continue; const u = g.x - L.x; if (Math.abs(u) > S.HL + 26) continue; } else if (st.phase === 'fall') { if (!st.h.some(h => Math.abs(h.x - g.x) < 46 && Math.abs(h.y - 24 - g.y) < 46)) continue; } else continue;
      g.got = true; st.nGem++; Sfx.play('caveGem', 1 + (st.nGem % 8) * 0.06); K.art.fx.bits(st, g.x, g.y, { n: 4, cols: [K.art.GEMS[g.col], '#fbf4dc'], v: 190, s: 6, g: 500 });
    }
  }

  /* ---------- the ropes go ---------- */
  function hang(st) { st.phase = 'hang'; st.t = 0; const L = st.L; L.a0 = L.a; st.jam = [[], []]; Sfx.play('caveliftRockRattle'); }
  function hanging(st, dt) {
    const L = st.L, u = st.t; if (u < 0.55) { L.v = approach(L.v, 330, 900 * dt); L.a = K.lerp(L.a, 0, dt * 4); L.y += L.v * dt; L.x += (0 - L.x) * dt * 2; return; }
    if (!st.cut) { st.cut = true; st.ropes[1] = 0; L.va = 0.6; Sfx.play('caveliftRopeSnap'); Sfx.play('caveliftSmash'); Lens.kick(16, 10); Lens.punch(0.08); const [ex, ey] = endOf(st, 1); K.art.fx.hit(st, ex, ey - 60, { r: 92 }); K.art.fx.bits(st, ex, ey - 60, { n: 18, cols: [K.art.GEM.teal, K.art.GEM.ice, '#c19c66'], v: 460 }); say(st, ex, ey - 150, 'SNAP!', '#ffb27a', 44); for (const h of st.h) { h.mood = 'scared'; h.moodT = 9; } }
    // it dangles from Pip's rope
    const want = 1.12 + Math.sin(u * 3.2) * 0.12; L.va += ((want - L.a) * 26 - L.va * 3.2) * dt; L.a += L.va * dt; L.v = approach(L.v, 60, 700 * dt); L.y += L.v * dt; L.x = K.lerp(L.x, -60, dt);
    if (u > 1.5 && !st.fray) { st.fray = true; Sfx.play('caveliftRopeFray'); HUD.say('Uh oh...', 1.6); } if (u > 1.5 && Math.floor(u * 5) !== st.fr5) { st.fr5 = Math.floor(u * 5); Sfx.play('caveliftRopeFray'); const [ex, ey] = endOf(st, 0); K.art.fx.bits(st, ex, ey - 150, { n: 3, cols: ['#c19c66', '#97714a'], v: 160, s: 6 }); }
    if (u > 2.9) { st.phase = 'fall'; st.t = 0; st.ropes[0] = 0; Sfx.play('caveliftRopeSnap'); Sfx.play('caveliftFall'); Lens.punch(0.1); HUD.chapter(NAMES[4], 'Glide left and right!', { y: 430 }); st.L0 = { x: L.x, y: L.y, a: L.a }; st.fallY = L.y; st.k = 4; for (const h of st.h) { h.st = 'fall'; h.vy = 40; h.vx = (h.id ? 1 : -1) * 60; h.oy = 0; h.in = 0; } burst(st, { kind: 'planks' }, L.x, L.y, 12); st.slowT = 0.9; for (const h of st.h) K.ofx(st, h.id).crook = 6; }
  }
  function falling(st, dt) {
    if (st.slowT > 0) { st.slowT -= dt; G.slow = G.manual ? 1 : 0.45; if (st.slowT <= 0) G.slow = 1; }
    const m = st.c.marks, u = st.t; st.L.v = approach(st.L.v, S.fallV, 620 * dt); st.L.y += st.L.v * dt; st.L.a += dt * 0.9; const lim = m.open - st.L.y > 0 ? 300 : 520;
    for (const h of st.h) {
      if (h.st === 'grab') { chain(st, h, dt); continue; } if (h.st === 'boing') { h.vy += 900 * dt; h.y += h.vy * dt; h.x = K.lerp(h.x, ringX(h.id), dt * 5); if (h.vy > 0 || h.y < m.ring + 6) grab(st, h, true); continue; }
      const i = keys(st, h.id), dir = (i.right ? 1 : 0) - (i.left ? 1 : 0); h.vx = approach(h.vx, dir * S.fallX, 1500 * dt); h.x = clamp(h.x + h.vx * dt, -lim, lim); if (dir) h.face = dir; h.oy = approach(h.oy, (i.down ? 130 : i.up || i.jump ? -64 : 0) + (h.id ? 26 : -26), 260 * dt); h.y = st.L.y + h.oy; h.vy = st.L.v; h.rot = K.lerp(h.rot > Math.PI ? h.rot - TAU : h.rot, h.vx * 0.0012 + Math.sin(st.clock * 2.2 + h.id * 2) * 0.16, Math.min(1, dt * 5)); h.mood = u < 1.2 ? 'scared' : 'happy'; h.moodT = 1;
      // near the end each has a chain to catch
      const near = m.ring - h.y; if (near < 700 && !h.lock) { h.x = K.lerp(h.x, clamp(h.x, ringX(h.id) - 150, ringX(h.id) + 150), dt * 4); } if (G.players[h.id].pendingAct && near < 330 && near > -70 && Math.abs(h.x - ringX(h.id)) < 175) grab(st, h, false); else if (near < -330) { h.st = 'boing'; h.vy = -900; st.stats.bounced++; Sfx.play('caveBoing'); K.art.fx.ring(st, h.x, h.y, { r: 90 }); K.art.fx.dust(st, h.x, h.y, { n: 4, r: 20, col: '#e6dcc0' }); say(st, h.x, h.y - 60, 'Boing!', '#c9fff0', 28); (st.catch = st.catch || [-9, -9])[h.id] = st.clock; }
    }
    if (st.h.every(h => h.st === 'grab' && h.t > 0.35)) { st.phase = 'swing'; st.t = 0; for (const h of st.h) h.vy = 0; }
  }
  const ringX = id => (id ? 105 : -105), CL = 900;
  function grab(st, h, late) { h.st = 'grab'; h.t = 0; h.gx = h.x; h.gy = h.y; h.th = 0; h.w = 0; if (!late) { st.stats.chains++; say(st, h.x, h.y - 70, 'Got it!', '#ffd76a', 26); } Sfx.play('caveliftChainGrab'); Lens.kick(0, 6); fx(h.x, st.c.marks.ring - 20, (X, Y) => FX.sparks(X, Y, 14, '#ffe2a0')); }
  // hanging on the chain: th from straight down, over a pivot CL above the ring
  function chain(st, h, dt) { const m = st.c.marks, k = K.smooth(clamp(h.t / 0.3, 0, 1)), x = ringX(h.id) + Math.sin(h.th) * CL, y = m.ring - CL + Math.cos(h.th) * CL + 44; h.x = K.lerp(h.gx, x, k); h.y = K.lerp(h.gy, y, k); h.rot = -h.th * 0.7; h.vx = h.vy = 0; h.mood = 'happy'; h.moodT = 1; }
  function swinging(st, dt) {
    st.t += 0; const u = st.t; for (const h of st.h) {
      if (h.st !== 'grab') { arc(st, h, dt); continue; } const tt = u - h.id * 0.12; const sn = -Math.sin(Math.min(tt, 20) * 2.1); h.th = tt < 0 ? 0 : sn * (0.2 + Math.min(0.42, tt * 0.17)) * (sn < 0 ? 0.75 : 1); const v = -Math.cos(tt * 2.1); h.fwd = v > 0; if (h.fwd !== h.was) { h.was = h.fwd; Sfx.play('caveliftSwingCreak'); } chain(st, h, dt);
      // let go on the way forward; nobody hangs there for ever
      if (h.th > 0.26 && h.fwd && (G.players[h.id].pendingAct || G.players[h.id].pendingJump || tt > 5.4)) { h.st = 'air'; h.hop = 0; leap(st, h, st.c.shrooms[0].x, st.c.shrooms[0].y - 8, 0.95); h.rot = 0; Sfx.play('cavewormWhoosh'); say(st, h.x, h.y - 70, 'Wheee!', '#c9fff0', 28); }
    }
    if (st.h.every(h => h.st !== 'grab')) { st.phase = 'bounce'; st.t = 0; }
  }
  function leap(st, h, x, y, T) { h.x0 = h.x; h.y0 = h.y; h.x1 = x; h.y1 = y; h.T = T; h.t = 0; }
  function arc(st, h, dt) {
    if (h.st !== 'air') return; const u = clamp(h.t / h.T, 0, 1), top = 170; h.x = K.lerp(h.x0, h.x1, u); h.y = K.lerp(h.y0, h.y1, u) - Math.sin(u * Math.PI) * top; h.vy = -Math.cos(u * Math.PI) * 400; h.rot = h.hop ? u * TAU * (h.id ? -1 : 1) : u * 0.8; h.mood = 'happy'; h.moodT = 1; if (u < 1) return; const c = st.c, m = c.shrooms[h.hop];
    if (m) { m.s = st.clock; Sfx.play('caveBoing'); K.art.fx.ring(st, m.x, m.y, { r: 90 }); K.art.fx.dust(st, m.x, m.y, { n: 4, r: 20, col: '#e6dcc0' }); h.hop++; const n = c.shrooms[h.hop]; leap(st, h, n ? n.x : c.marks.land + (h.id ? 70 : 0), n ? n.y - 8 : c.marks.floor, 0.86); } else { h.st = 'down'; h.t = 0; h.rot = 0; h.sq = 1; Sfx.play('caveliftLiftLand'); K.art.fx.dust(st, h.x, h.y, { n: 7, r: 26, w: 40, v: 120 }); }
  }
  function bouncing(st, dt) {
    for (const h of st.h) { arc(st, h, dt); h.sq = Math.max(0, (h.sq || 0) - dt * 4); } if (st.phase === 'bounce' && st.h.every(h => h.st === 'down')) { st.phase = 'end'; st.t = 0; }
    if (st.phase !== 'end') return; const u = st.t; for (const h of st.h) { h.mood = u < 1.6 ? 'wow' : 'happy'; h.moodT = 1; h.face = 1; } if (u > 0.7 && !st.snore) { st.snore = true; Sfx.play('caveGolemGroan'); Lens.kick(0, 4); say(st, st.c.marks.land + 420, st.c.marks.floor - 420, 'Zzz...', '#c9fff4', 40); } if (u > 1.9 && !st.shh) { st.shh = true; HUD.say('Shh! It is asleep...', 2.6); } if (u > 3.3 && !st.cleared) { st.cleared = true; G.level.goal = { x: W / 2, y: 300 }; levelClear(); }
  }

  /* ---------- the camera ---------- */
  function cam(st, dt, now) {
    const L = st.L, m = st.c.marks; let z = 0.86, x, y, r = 6;
    if (st.phase === 'start' || st.phase === 'lift') { const f = clamp((L.v - 130) / 440, 0, 1); z = st.phase === 'start' ? 1 : K.lerp(0.88, 0.76, f); x = L.x * 0.42; y = L.y + (st.phase === 'start' ? 10 : 88 + f * 24); }
    else if (st.phase === 'hang') { z = st.cut ? 1.12 : 0.92; x = L.x * 0.6 + (st.cut ? 20 : 0); y = L.y + (st.cut ? 40 : 100); r = 4; }
    else if (st.phase === 'fall') { const g = st.h.filter(h => h.st === 'grab').length; x = (st.h[0].x + st.h[1].x) * 0.3; y = g === 2 ? m.ring - 20 : Math.min(st.L.y + 84, m.ring + 60); z = g === 2 ? 0.84 : 1.04; r = 8; if (y < m.open + 200) x *= 0.6; }
    else if (st.phase === 'swing') { z = 0.66; x = 196; y = m.ring + 212; r = 2; } else { const f = (st.h[0].x + st.h[1].x) / 2; z = st.phase === 'end' ? 0.84 : 0.8; x = st.phase === 'end' ? m.land + 330 : f + 170; y = m.floor - (st.phase === 'end' ? 190 : 104); if (st.phase === 'bounce') y = Math.min(y, Math.min(st.h[0].y, st.h[1].y) - 110 + H / 2 / z); r = 3.4; } // (up there with whoever has just let go)
    if (now) { Lens.free = true; Lens.cut(z, x, y); Lens.free = true; st.cz = z; st.cx = x; st.cy = y; return; }
    const lead = st.phase === 'lift' || st.phase === 'fall' ? (L.v || 0) / r : 0; st.lag = K.lerp(st.lag || 0, lead, Math.min(1, dt * 4)); st.cx = K.lerp(st.cx, x, Math.min(1, dt * Math.min(r, 4))); st.cy = K.lerp(st.cy, y + st.lag, Math.min(1, dt * r)); st.cz = K.lerp(st.cz, z, Math.min(1, dt * 1.9)); Lens.free = true; Lens.to(dt, st.cz, st.cx, st.cy, 1e4);
  }
  function mirror(st) { for (const h of st.h) K.place(h.id, Lens.sx(h.x), Lens.sy(h.y - 26)); }

  /* ---------- what to press now ----------
     plan(st, id): { down, up, left, right, act, why, say } - `why` names the prompt over that hero:
     out, brake (steering), full, slow, bat, rock, spike, glide, grab, letgo */
  function wish(st) { // where the lift should be, and how fast
    const L = st.L, v = Math.max(160, L.v), W_ = { x: null, slow: false, full: false, why: '' }, ahead = st.it.filter(q => !q.done && ['ledge', 'spike'].includes(q.kind) && q.y - L.y > -96 && q.y - L.y < 1150).sort((a, b) => a.y - b.y);
    for (const q of ahead) { const chop = q.kind === 'spike', m = 30, need = q.side ? q.e - S.HL - m : q.e + S.HL + m, d = q.y - L.y; if (chop && Math.abs(need) > room(q.y, need > 0 ? 1 : 0) - 14) continue; if (q.side ? L.x <= need && W_.x === null && d > 300 : L.x >= need && W_.x === null && d > 300) { /* clear already: hold it there */ } if (W_.x === null) { const bad = q.side ? L.x - need : need - L.x; W_.x = q.side ? Math.min(L.x, need) : Math.max(L.x, need); if (bad > 0) { W_.late = bad / 180 + 0.55 > d / v; W_.why = 'steer'; W_.dir = q.side ? -1 : 1; } if (d < -30) W_.x = need; else if (bad <= 0) { const g = st.gems.find(a => !a.got && a.y > L.y + 40 && a.y < q.y + 200); W_.x = g ? (q.side ? Math.min(g.x, need) : Math.max(g.x, need)) : need; } } break; }
    if (W_.x === null) { const g = st.gems.find(a => !a.got && !a.fall && a.y > L.y + 90 && a.y - L.y < 700); W_.x = g ? g.x : 0; }
    const lim = Math.min(room(L.y + 160, 0), room(L.y + 160, 1)) - 14; W_.x = clamp(W_.x, -lim, lim); const p = st.it.find(q => q.kind === 'planks' && !q.done && q.y - L.y > -10 && q.y - L.y < 520); if (p) { W_.full = true; W_.now = p.y - L.y < 250; }
    const s = st.it.find(q => q.kind === 'swoop' && q.on && !q.done && q.y > L.y - 40 && q.t < 2.3); if (s && s.y - L.y > 90) { W_.slow = true; W_.why = 'slow'; W_.full = false; } if (W_.late) W_.slow = true; return W_;
  }
  function plan(st, id) {
    const P = { down: false, up: false, left: false, right: false, act: false, why: '' }, h = st.h[id], L = st.L, m = st.c.marks; if (st.phase === 'end' || G.introT > 0) return P;
    if (st.phase === 'fall') { if (h.st !== 'fall') return P; const g = st.gems.find(a => a.fall && !a.got && a.y > h.y - 10 && a.y < h.y + 420 && (id ? a.x > 0 : a.x < 0)), tx = m.ring - h.y < 800 ? ringX(id) : g ? g.x : ringX(id); P.left = h.x - tx > 16; P.right = tx - h.x > 16; if (st.t < 2.6) P.why = 'glide'; if (m.ring - h.y < 240 && m.ring - h.y > -60 && Math.abs(h.x - tx) < 170) { P.act = true; } if (m.ring - h.y < 420) P.why = 'grab'; return P; }
    if (st.phase === 'swing') { if (h.st === 'grab') { P.why = 'letgo'; P.act = h.fwd && h.th > 0.34; } return P; } if (st.phase !== 'lift') return P;
    // the pick first
    if (st.jam[id].length) { P.act = true; P.why = 'bat'; } const r = st.it.find(q => q.kind === 'rock' && q.on && !q.done && q.side === id); if (r) { P.why = 'rock'; P.act = P.act || r.t > S.rockT - 0.24; }
    const [ex, ey] = endOf(st, id), s = st.it.find(q => q.kind === 'spike' && !q.done && q.side === id && q.y - ey > -40 && q.y - ey < 420 && (id ? q.e - ex < 80 : ex - q.e < 80)); if (s) { P.why = P.why || 'spike'; if (s.y - ey < S.reach + L.v * 0.1) P.act = true; }
    const w = wish(st), want = clamp((w.x - L.x) * 0.0078 - L.vx * 0.0019, -S.tilt, S.tilt), low = id ? want > 0 : want < 0, big = Math.abs(want);
    if (w.full && (big < 0.2 || w.now)) { P.down = true; P.why = P.why || 'full'; return P; } if (w.slow && w.why === 'slow') { if (big < 0.12 || !low) P.up = true; P.why = P.why || 'slow'; return P; }
    const aim = Math.abs(want) < 0.05 ? 0 : want, now = L.a + L.va * 0.08, err = aim - now; // (steer by what the lift still lacks)
    const mine = id ? err : -err; if (mine > 0.07) P.down = !w.slow || big > 0.2; else if (mine < -0.07) P.up = true; else if (big > 0.16) { P.down = low; P.up = !low; }
    if (w.why === 'steer' && !P.why) P.why = (id ? w.dir > 0 : w.dir < 0) ? 'out' : 'brake'; return P;
  }

  MODES.cavelift = {
    S, plan, wish, course, land, half, areaAt, endOf, ringX, CL, start, NAMES,
    medals: { bronze: 'Reach the bottom', goals: [
      { key: 'time', gold: S.goldT, silver: S.silverT },
      { key: 'bumps', gold: 2, silver: 7, word: 'Bump' },
      { key: 'gems', gold: 0.65, silver: 0.4, more: true, pct: true, word: 'the gems' },
    ] },
    medalValues() { const st = G.mst; return { bumps: st.stats ? st.stats.bumps + st.stats.bonks : 0, gems: (st.nGem - (st.bonus || 0)) / Math.max(1, st.gems.length) }; },
    setup(st, L) { st.stats = { bumps: 0, bonks: 0, bats: 0, rocks: 0, spikes: 0, smash: 0, swings: 0, close: 0, chains: 0, bounced: 0, helps: 0 }; st.inT = [G.time, G.time]; st.personT = G.time; for (const row of L.grid) row.fill('.'); land(); start(st, 0); },
    opening(st) { cam(st, 9, true); }, pictures() { K.liftArt.pictures(G.mst); },
    step(dt) { tick(G.mst, dt); },
    backdrop() { return true; },   // (the caves are painted in draw(): without this the shared hills are painted and drawn under them, unseen)
    draw() { const st = G.mst; if (st.h) K.liftArt.draw(st); K.hide(st); },
    drawTop() { K.unhide(G.mst); },
    hud() { const st = G.mst; if (st.h) K.liftArt.hud(st); },
    music() { const st = G.mst; return { song: st.phase === 'end' ? 'cavedeep' : ['lift', 'start'].includes(st.phase) ? ['cavedeep', 'cavedeep', 'cavedig', 'cavechase1', 'cavechase1'][st.k || 0] : 'cavechase2' }; },
    stats() {
      const st = G.mst, s = st.stats; if (!s) return [];
      const out = [{ label: 'Gems', value: String(st.nGem) }, { label: 'Bumps', value: String(s.bumps + s.bonks) }, { label: 'Smashed', value: String(s.smash + s.spikes + s.rocks) }, { label: 'Bats shooed', value: String(s.bats) }];
      out.push('You fell ' + Math.round((st.c.marks.floor) * S.m) + ' m and landed on your feet. The lift did not.'); const hl = K.helpLine(s.helps); if (hl) out.push(hl); return out;
    },
  };

  /* ---------- the level ---------- */
  K.defs.cavelift = {
    legend: { pip: '<kbd>S</kbd> let rope out <kbd>W</kbd> brake <kbd>A</kbd><kbd>D</kbd> glide in the air', bo: '<kbd>↓</kbd> let rope out <kbd>↑</kbd> brake <kbd>←</kbd><kbd>→</kbd> glide in the air' },
    howTo: ['Pip works the left rope, Bo the right one. The lift slides to its low side: one lets out, the other brakes.', 'Boards across the shaft? Both let out and smash through!', 'Swing the pickaxe at crystals, bats and falling rocks on your side.'],
    drawn: true, loadScene: 'c39mine', scenes: ['c39hall'], name: 'Mine Lift Plunge', recordName: 'Mine Lift Plunge 2', world: 38, kind: 'team', mode: 'cavelift', outfit: 'cavelift', music: 'cavedeep', amb: 'caveShaft',
    ownStep: true, ownHUD: true, noFalls: true,
    tip: 'You each hold one rope. The lift slides to its low side, so steer it together!',
    act: { label: 'swing', labels: ['swing', 'swing'] }, map: K.stubMap(), theme: { look: { sunOff: true } },
  };

  /* ---------- sounds ---------- */
  Sfx.extra.caveliftCrankRatchet = function (side, sp) { const f = 900 + (sp || 0.5) * 500 + (side ? 60 : 0); this.tone(f, 0.025, 'square', 0.012, f * 0.7); this.noise(0.02, { type: 'highpass', f: 3000, vol: 0.01 }); };
  Sfx.extra.caveliftCrankWind = function () { this.tone(220, 0.18, 'sawtooth', 0.012, 260); this.tone(800, 0.04, 'square', 0.008, 600, 0.12); };
  Sfx.extra.caveliftBrakeSqueal = function () { this.tone(2400, 0.22, 'sawtooth', 0.008, 2000); this.tone(3100, 0.18, 'square', 0.004, 2800); };
  Sfx.extra.caveliftSlamBrake = function () { this.tone(140, 0.2, 'square', 0.05, 70); this.noise(0.18, { type: 'bandpass', f: 1800, q: 2, vol: 0.06 }); this.tone(2600, 0.3, 'sawtooth', 0.01, 1800, 0.02); };
  Sfx.extra.caveliftRopeCreak = function () { this.tone(170, 0.5, 'sawtooth', 0.02, 130); };
  Sfx.extra.caveliftRopeFray = function () { this.tone(340, 0.08, 'triangle', 0.025, 160); this.noise(0.06, { type: 'highpass', f: 2500, vol: 0.015 }); };
  Sfx.extra.caveliftPlankGroan = function () { this.tone(110, 0.45, 'sawtooth', 0.016, 85); this.tone(160, 0.3, 'triangle', 0.012, 120, 0.1); };
  Sfx.extra.caveliftLurchBang = function () { this.tone(70, 0.4, 'sine', 0.12, 36); this.noise(0.35, { type: 'lowpass', f: 900, to: 120, vol: 0.12 }); this.tone(1200, 0.15, 'square', 0.02, 400, 0.02); };
  Sfx.extra.caveliftSnagCrunch = function () { this.noise(0.25, { type: 'bandpass', f: 700, to: 200, q: 1, vol: 0.09 }); this.tone(120, 0.2, 'square', 0.03, 60); };
  Sfx.extra.caveliftRockRattle = function () { for (let k = 0; k < 6; k++) this.tone(600 + Math.random() * 600, 0.03, 'square', 0.01, 300, k * 0.08); this.noise(0.5, { type: 'highpass', f: 2000, vol: 0.012, a: 0.1 }); };
  Sfx.extra.caveliftRockThud = function () { this.tone(80, 0.3, 'sine', 0.09, 40); this.noise(0.2, { type: 'lowpass', f: 600, vol: 0.07 }); };
  Sfx.extra.caveliftBonkStars = function () { this.tone(1400, 0.2, 'triangle', 0.025, 2000); this.tone(1800, 0.25, 'triangle', 0.015, 2400, 0.08); };
  Sfx.extra.caveliftBatFlap = function () { for (let k = 0; k < 6; k++) this.noise(0.05, { f: 900, q: 1.2, vol: 0.02, delay: k * 0.07 }); };
  Sfx.extra.caveliftBatSqueak = function () { this.tone(4200, 0.05, 'sine', 0.015, 5200); this.tone(4800, 0.04, 'sine', 0.01, 5600, 0.07); };
  Sfx.extra.caveliftShooSwat = function () { this.noise(0.12, { f: 600, to: 1800, q: 1, vol: 0.05 }); };
  Sfx.extra.caveliftSparkFizz = function () { this.noise(0.4, { type: 'highpass', f: 3500, vol: 0.03, a: 0.02 }); };
  Sfx.extra.caveliftStampOut = function () { this.tone(120, 0.1, 'square', 0.04, 70); this.noise(0.2, { type: 'highpass', f: 2000, to: 800, vol: 0.02 }); };
  Sfx.extra.caveliftCrateSlide = function () { this.noise(0.25, { f: 400, q: 3, vol: 0.03, a: 0.03 }); };
  Sfx.extra.caveliftKnotJam = function () { this.tone(200, 0.15, 'square', 0.03, 120); this.tone(260, 0.1, 'triangle', 0.02, 160, 0.1); };
  Sfx.extra.caveliftKnotFree = function () { this.tone(400, 0.08, 'triangle', 0.03, 700); this.tone(700, 0.1, 'triangle', 0.02, 900, 0.07); };
  Sfx.extra.caveliftWaterfallRush = function () { this.noise(1.3, { f: 1200, q: 0.5, vol: 0.02, a: 0.2 }); };
  Sfx.extra.caveliftUpdraftWhoosh = function () { this.noise(1.2, { f: 300, to: 1400, q: 1, vol: 0.04, a: 0.3 }); };
  Sfx.extra.caveliftRopeSnap = function () { this.tone(1800, 0.05, 'square', 0.06, 300); this.noise(0.1, { type: 'highpass', f: 3000, vol: 0.08 }); this.tone(60, 0.6, 'sine', 0.1, 30, 0.05); };
  Sfx.extra.caveliftSwingCreak = function () { this.tone(150, 0.6, 'sawtooth', 0.016, 110); };
  Sfx.extra.caveliftChainGrab = function () { this.tone(1600, 0.08, 'square', 0.02, 1200); this.tone(2200, 0.15, 'triangle', 0.015, null, 0.03); };
  Sfx.extra.caveliftLiftLand = function () { this.tone(60, 0.5, 'sine', 0.12, 30); this.noise(0.4, { type: 'lowpass', f: 500, to: 80, vol: 0.1 }); };
  Sfx.extra.caveliftFootstepQuake = function () { this.tone(40, 1.2, 'sine', 0.16, 25); this.noise(1.0, { type: 'lowpass', f: 250, to: 50, vol: 0.14 }); };
  Sfx.extra.caveliftSmash = function () { this.noise(0.5, { type: 'lowpass', f: 1600, to: 200, vol: 0.16 }); this.tone(65, 0.5, 'sine', 0.12, 34); for (let k = 0; k < 5; k++) this.tone(420 - k * 50, 0.07, 'square', 0.025, 200, 0.03 + k * 0.05); };
  Sfx.extra.caveliftScreech = function () { this.tone(1500, 0.5, 'sawtooth', 0.02, 2600); this.tone(1530, 0.5, 'square', 0.01, 2500, 0.04); this.noise(0.4, { type: 'bandpass', f: 2600, q: 3, vol: 0.03, delay: 0.05 }); };
  Sfx.extra.caveliftFall = function () { this.noise(2.6, { type: 'bandpass', f: 500, to: 1500, q: 0.6, vol: 0.06, a: 0.6 }); this.tone(900, 1.4, 'sine', 0.02, 300); };
})();
