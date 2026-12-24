/* Pip & Bo - Level 32-1 Runaway Subway (team, World 32 Superhero City). */
'use strict';

/* ===== 32-1 Runaway Subway (mode 'subway', team, scrolls along the train, Gavyn's pick; rebuilt Dec 2026) =====
   Gavyn's pick: "a train with no brakes. One hero runs alongside at super speed pulling the brake levers on each car
   while the other holds up falling beams."
   One ride in four places, each a panel of a comic page (K.book): the tunnel, a glass tube under the river, the high line over
   the city at sunset and the harbour at dawn. The pictures are in subway-art.js (HEROCITY.subwayArt). Everything is in the
   TRAIN's frame: x = 0 is the back of the last car and the cab is on the right; the land streams past right to left at the
   train's speed. The camera follows Pip and Bo through a Lens (paint only). The mode owns the tick, the camera and the picture
   (def.ownStep + ownHUD + noFalls); the engine grid is only spawns.
   PIP, THE SPEEDSTER, all level long: runs on the walkway beside the train (◀ ▶, ▲ jumps). Every car has a red brake lever low on
     its side. Stand at the next one (it glows) and HOLD the action to haul it down: a ring fills (S.pullT). Junk rushes at the
     speedster (crates, crabs, hydrants, fish boxes): jump it, or "Oof!" (a bump: back a step, and the lever creeps up again).
   BO, THE STRONG HERO, all level long: rides on the roof (◀ ▶, ▲). Pulling a brake shakes something big loose over that car: a
     girder, a hatch lid, a giant donut, a cargo box. A red "!" and a shadow show where, about a second before it drops. Stand
     under it and HOLD the action to catch it, and keep holding until the lever clunks home: then it is heaved off the train.
     Missed, or let go too soon: a Dent, the jolt knocks the lever up. Things sweep low over the roof (pipes, the arms of an
     octopus, signal arms, crane hooks): hold ▼ to duck, or "Bonk!" (they clang off a load that is up). None start while a load is up.
   Each lever slows the train; after the last one the brakes burn out and it races on to the next place.
   THE LEAP (st.state 'leap', end of part 3): the bridge is out. The whole train flies over the hole; both heroes float, every
     jump press is a flap of the cape, and tokens hang in the air. Nothing can go wrong.
   THE PUSH (st.state 'push', end of part 4): the track ends in the sea. Both heroes jump in front of the cab and push: every
     press of the action takes speed off. It always stops; the more track is left, the more tokens (up to S.pushTok).
   SUBWAY TOKENS: 3 on every roof and 2 over the walkway of every car, 14 in the leap, 8 for the push.
   GOLD HELP (only while both are playing, announced, counted): 3 bumps, bonks or dents in a part = gold brakes: the next 2
     levers pull in 0.45 s and nothing falls.
   IDLE: no person presses anything for 12 s: "Taking a break", the train and the land wait and the clock stops.
   MEDAL goals (MODES.subway.medals, js/medals.js): Gold <= S.goldT with <= 3 bumps+bonks+dents and >= 70% of the tokens;
   Silver <= S.silverT with <= 9.
   MODES.subway.plan(st) says what each job should do now (the prompts and the computer brain read it).
   Everything lives inside this block; sounds are Sfx.extra.subway*. */
(() => {
  const K = HEROCITY, A = K.subwayArt, INK = K.INK;
  const S = {
    roof: 228, ground: 412, carW: 420, gapW: 34, x0: 40, runV: 350, roofV: 260, acc: 2600, jumpV: 540, g: 1800, maxFall: 1000,
    bw: 22, bh: 26, duckH: 14, leverR: 24, beamR: 34, pullT: 1.1, goldPullT: 0.45, decay: 0.6, warnT: 0.85, fallT: 0.32,
    crateW: 44, crateH: 34, pipeW: 30, pipeBot: 20, bumpT: 0.7, bonkT: 0.8, leash: 600, tokR: 22, idleWait: 12,
    burnT: 2.5, hurryV: 640, leapA: 2.1, leapT: 3, leapV: 620, leapH: 120, pushA: 1.9, pushD: 1300, pushV: 320, pushTok: 8, leapTok: 14, goldT: 145, silverT: 230,
  };
  const ROOF = S.roof, GY = S.ground, HS = 1.45; // (HS: how much bigger the heroes are drawn than they are)
  const pitch = S.carW + S.gapW;
  const carX = k => S.x0 + k * pitch;
  const leverX = k => carX(k) + 70;
  const trainLen = n => carX(n - 1) + S.carW + 60;
  const nose = st => carX(st.n - 1) + S.carW + 54; // the front of the cab

  /* ---------- a part (one room) ---------- */
  const newRunner = (id, job, x) => ({ id, job, x, y: job === 'zoom' ? GY : ROOF, vx: 0, vy: 0, face: 1, grounded: true, st: 'run', t: 0, stun: 0, sq: 0, duck: false });
  function room(st, L, k) {
    const def = L.def;
    st.k = k; st.zoom = 0; st.lift = 1; st.title = def.title || '';
    st.n = def.cars; st.len = trainLen(st.n);
    st.levers = [];
    for (let i = 0; i < st.n; i++) st.levers.push({ i, x: leverX(i), p: 0, done: false, flash: 0 });
    st.run = [0, 1].map(id => newRunner(id, id === st.zoom ? 'zoom' : 'lift', id === st.zoom ? 200 : 260));
    st.v0 = def.speed; st.v = def.speed; st.dist = k * 700; st.haz = []; st.crNext = st.dist + 420; st.piNext = st.dist + 800; st.hazN = 0;
    st.crateGap = def.crateGap; st.pipeGap = def.pipeGap;
    st.beam = null; st.hung = null; st.dents = []; st.gold = 0; st.flying = null; st.joy = 0; st.octo = 0; st.up = 0; st.tilt = 0; st.narrT = 0; st.left = 0; st.gull = 0;
    st.toks = [];
    for (let i = 0; i < st.n; i++) {
      const cx = carX(i);
      for (const [dx, hi] of [[140, 0], [230, 1], [320, 0]]) st.toks.push({ x: cx + dx, y: ROOF - (hi ? 100 : 34), roof: true, got: false });
      for (const [dx, hi] of [[180, 0], [300, 1]]) st.toks.push({ x: cx + dx, y: GY - (hi ? 100 : 34), roof: false, got: false });
    }
    st.state = 'go'; st.lt = 0; st.endT = 0; st.party = false; st.cleared = false;
    st.rc = { bad: 0 }; st.segStart = G.time; st.clock = st.clock || 0; st.shake = 0; st.rumT = 0;
    st.cam = { x: 0 };
    K.fx(st); labels(st); cam(st, 9); const v = view(st); Lens.cut(v.z, v.x, v.y); mirror(st);
  }
  function labels(st) { const w = []; w[st.zoom] = 'pull'; w[st.lift] = 'hold'; K.actLabels(w, 'pull'); }
  const nextLever = st => st.levers.find(l => !l.done) || null;

  /* ---------- the tick ---------- */
  function tick(st, dt) {
    if (!st.levers) return;
    if (K.book.turning(st, dt)) { G.time -= dt; for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; } return; }
    K.track(st);
    st.waiting = st.state === 'go' && K.idle(st, dt, S.idleWait);
    const live = !st.waiting && (st.state === 'go' || st.state === 'leap');
    st.clock += dt; st.narrT += dt;
    if (st.shake > 0) { st.shake = Math.max(0, st.shake - dt * 2); Lens.kick(Math.sin(st.clock * 91) * st.shake * 0.7, Math.sin(st.clock * 77) * st.shake * 1.1); }
    if (st.joy > 0) st.joy -= dt;
    for (const l of st.levers) if (l.flash > 0) l.flash -= dt;
    // the train moves (in the land's frame); everything beside the track streams past
    if (!st.waiting) {
      st.dist += st.v * dt;
      for (const h of st.haz) h.x -= st.v * dt;
      st.haz = st.haz.filter(h => h.x > -120 && !h.gone);
      if (st.state === 'go') { spawn(st); if (st.k === 1 && st.clock) st.octo = Math.min(1, st.octo + dt * (st.levers[0].done ? 0.7 : 0)); }
      st.rumT -= dt;
      if (st.rumT <= 0 && st.v > 20 && st.up < 4) { st.rumT = clamp(14000 / st.v / 60, 0.12, 0.6); Sfx.play('subwayClack', 0.7 + st.v / 900); }
    }
    if (st.state === 'leap') leapStep(st, dt);
    if (st.state !== 'push' && st.state !== 'end') for (const r of st.run) runner(st, r, dt, live);
    if (st.state === 'push') pushStep(st, dt);
    for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; }
    if (live) { if (st.state === 'go') { beamStep(st, dt); hazards(st); leash(st, dt); } tokens(st); }
    if (st.state === 'burn') burnStep(st, dt);
    if (st.state === 'end') endStep(st, dt);
    if (st.flying) { const f = st.flying; f.t += dt; f.vy += 1400 * dt; f.x += (f.vx - st.v) * dt; f.y += f.vy * dt; f.r += dt * 5; if (f.t > 1.4) st.flying = null; }
    cam(st, dt); { const v = view(st); Lens.to(dt, v.z, v.x, v.y, 2.2); }
    K.tickFx(st, dt);
    mirror(st);
  }
  // new junk comes in from beyond the cab, spaced by tunnel distance (so a slower train meets it less often)
  function spawn(st) {
    if (st.dist >= st.crNext) {
      st.hazN++;
      st.haz.push({ kind: 'crate', x: st.len + 160, w: S.crateW, h: S.crateH, look: Math.floor(K.hash(st.hazN * 7 + st.k * 50) * 3), hit: false });
      st.crNext += st.crateGap * (0.8 + 0.45 * K.hash(st.hazN * 3 + st.k));
    }
    if (st.dist >= st.piNext) {
      st.hazN++;
      // no new pipe while a girder is coming down or held: the strong hero can't duck with a girder overhead
      if (st.beam) st.piNext += st.pipeGap * 0.35;
      else {
        st.haz.push({ kind: 'pipe', x: st.len + 200, w: S.pipeW, hit: false });
        st.piNext += st.pipeGap * (0.8 + 0.45 * K.hash(st.hazN * 5 + st.k));
      }
    }
  }
  function runner(st, r, dt, live) {
    r.t += dt;
    if (r.sq > 0) r.sq = Math.max(0, r.sq - dt * 4);
    if (r.stun > 0) { r.stun -= dt; r.vx = approach(r.vx, 0, 900 * dt); }
    const p = G.players[r.id], i = live && r.stun <= 0 ? p.input : NO_INPUT, jump = live && r.stun <= 0 && p.pendingJump;
    const floor = r.job === 'zoom' ? GY : ROOF;
    if (r.job === 'zoom') {
      const L = nextLever(st);
      const at = L && Math.abs(r.x - L.x) < S.leverR && r.grounded;
      r.pulling = !!(live && r.stun <= 0 && i.act && at && st.state === 'go');
      if (live && p.pendingAct && !at && st.state === 'go') {
        const near = st.levers.find(l => !l.done && Math.abs(r.x - l.x) < S.leverR);
        if (near && L && near !== L) K.hint(st, r.id, 'Back car first! Its lever glows');
        else if (!L || Math.abs(r.x - L.x) > S.leverR) K.hintOnce(st, 'pullWhere', r.id, 'Pull at the glowing red lever');
      }
      if (r.pulling) { r.vx = 0; r.face = 1; pull(st, r, L, dt); }
    } else {
      r.duck = !!(live && r.stun <= 0 && i.down && r.grounded && r.st !== 'hold');
      if (r.st === 'hold' && !(st.beam && st.beam.state === 'held')) r.st = 'run';
    }
    // lever creep: nobody pulling -> it springs back up slowly
    for (const l of st.levers) if (!l.done && !(r.job === 'zoom' && r.pulling && l === nextLever(st)) && r.job === 'zoom') l.p = Math.max(0, l.p - S.decay * dt);
    if (r.st === 'hold' || r.pulling || r.duck) { r.vx = 0; gravity(st, r, dt, floor); return; }
    const fly = st.state === 'leap' && st.up > 4;
    const want = (i.right ? 1 : 0) - (i.left ? 1 : 0), top = r.job === 'zoom' ? S.runV : S.roofV;
    if (want) r.face = want;
    if (r.stun <= 0) r.vx = approach(r.vx, want * top, (r.grounded || fly ? S.acc : S.acc * 0.6) * dt);
    if (jump && r.grounded) { r.vy = -S.jumpV; r.grounded = false; Sfx.play('subwayJump', r.id); }
    else if (jump && fly && r.y > floor - 170) { r.vy = -250; r.flap = 0.25; Sfx.play('subwayFlap', r.id); K.poof(st, r.x, r.y, 3); }
    r.x = clamp(r.x + r.vx * dt, 24, st.len - (r.job === 'zoom' ? 30 : 70));
    gravity(st, r, dt, floor);
  }
  function gravity(st, r, dt, floor) {
    if (r.flap > 0) r.flap -= dt;
    if (r.grounded) return;
    r.vy = Math.min(st.up > 4 ? 170 : S.maxFall, r.vy + S.g * (st.up > 4 ? 0.3 : 1) * dt);
    r.y += r.vy * dt;
    if (r.y >= floor) { r.y = floor; r.vy = 0; r.grounded = true; r.sq = 0.6; }
  }
  const skyY = st => A.SKY[st.k]; // where a load drops from
  function pull(st, r, L, dt) {
    const gold = st.gold > 0, T = gold ? S.goldPullT : S.pullT;
    if (L.p === 0) Sfx.play('subwayGrab');
    // the first pull on a lever shakes a girder loose (not with gold brakes)
    if (!gold && !L.beamDone && !st.beam) {
      st.beam = { x: L.x, L, state: 'warn', t: 0, y: skyY(st) };
      Sfx.play('subwayCreak'); st.shake = Math.max(st.shake, 0.4);
      K.sound(st, L.x + 170, 74, ['CRRACK!', 'CLUNK!', 'SPROING!', 'CREEEAK!'][st.k], { size: 30 });
      K.hintOnce(st, 'girder' + st.k, st.lift, (st.k ? 'Look out, a ' + A.LOAD[st.k] + '! ' : 'A girder is coming down! ') + 'Stand under it and hold ' + K.key(st.lift, 'act'));
    }
    const cap = gold || L.beamDone || (st.beam && st.beam.state === 'held') ? 1 : 0.92;
    L.p = Math.min(cap, L.p + dt / T);
    if (Math.random() < 0.22) K.part(st, L.x + 34 + Math.random() * 14, GY - 6, 90 + Math.random() * 210, -40 - Math.random() * 190, 0.45, Math.random() < 0.6 ? '#ffb43c' : '#fff3c4', 2.4, 620, 'spark');   // (from the brake shoe, away from the hero)
    if (L.p >= 1) leverDone(st, L);
  }
  // the lever has clunked, or the load has crashed: nothing to keep holding any more
  const unhint = st => { const q = st.hints && st.hints[st.lift]; if (q && /^Keep holding/.test(q.text)) q.life = Math.min(q.life, q.t + 0.25); };
  function leverDone(st, L) {
    unhint(st);
    L.done = true; L.p = 1; L.flash = 0.6; st.stats.levers++; st.joy = 1.3;
    if (st.gold > 0) st.gold--;
    Sfx.play('subwayClunk'); Sfx.play('subwayScreech'); Lens.punch(0.05);
    K.sound(st, L.x + 190, GY + 24, 'SCREEEECH!', { size: 22, c1: '#ffffff', c2: '#86bccc', rot: -0.03 });
    const done = st.levers.filter(l => l.done).length;
    st.v = st.v0 * (1 - 0.62 * done / st.n);
    st.shake = Math.max(st.shake, 0.5);
    for (let k = 0; k < 24; k++) K.part(st, L.x + 60 + Math.random() * 300, GY - 8, -200 - Math.random() * 300, -80 - Math.random() * 190, 0.7, k % 2 ? '#ffb43a' : '#fff2a0', 3, 600, 'star');
    if (st.beam && st.beam.state === 'held') heave(st);
    L.beamDone = true;
    if (done >= st.n) { st.state = st.k === 2 ? 'leap' : st.k === 3 ? 'push' : 'burn'; st.lt = 0; st.haz = []; for (const r of st.run) { r.pulling = false; r.duck = false; r.st = 'run'; } K.pop(st, L.x, GY - 110, 'All brakes on!', '#ffffff', 26); }
    else K.pop(st, L.x, GY - 90, 'CLUNK! ' + done + ' of ' + st.n, '#f3d68c', 22);
  }
  function heave(st) {
    const b = st.beam, R = st.run[st.lift];
    st.beam = null; st.stats.caught++;
    R.st = 'run'; R.sq = 1;
    Sfx.play('subwayHeave');
    K.pop(st, b.x, ROOF - 110, 'Heave!', K.PCOL[st.lift], 24);
    st.flying = { x: b.x, y: ROOF - 40, vx: 120, vy: -640, r: 0, t: 0 };
  }
  function beamStep(st, dt) {
    const b = st.beam;
    if (st.hung) { st.hung.x -= st.v * dt; if (st.hung.x < -400) st.hung = null; } // (what the last load hung from goes by with the land)
    if (!b) return;
    const R = st.run[st.lift], i = G.players[st.lift].input;
    b.t += dt; if (b.state === 'warn') st.hung = { x: loadAt(st, b)[0], down: false }; else if (st.hung) st.hung.down = true;
    if (b.state === 'warn') {
      if (Math.random() < 0.3) K.part(st, loadAt(st, b)[1] + (Math.random() - 0.5) * 90, Math.max(64, b.y), -st.v, 40 + Math.random() * 60, 0.9, 'rgba(200,190,170,0.8)', 3, 300, 'dust');
      if (b.t >= S.warnT) { b.state = 'fall'; b.t = 0; Sfx.play('subwayDrop'); }
    } else if (b.state === 'fall') {
      const u = clamp(b.t / S.fallT, 0, 1);
      b.y = K.lerp(skyY(st), ROOF - 36, u * u);
      if (u >= 1) {
        const under = Math.abs(R.x - b.x) < S.beamR && R.grounded && R.stun <= 0 && i.act && !R.duck;
        if (under) {
          b.state = 'held'; b.y = ROOF - 40; Lens.punch(0.09); Lens.kick(0, 14); st.joy = 0.8; R.st = 'hold'; R.x = clamp(R.x, b.x - 14, b.x + 14); R.sq = 1;
          Sfx.play('cityClang'); K.pop(st, b.x, ROOF - 120, 'Caught it!', '#ffffff', 22);
          K.sound(st, b.x + 150, ROOF - 70, st.k === 2 ? 'SQUISH!' : 'CLANG!', { size: 30 }); K.focusAt(st, b.x, ROOF - 44);
          K.hintOnce(st, 'keepHold' + st.k, st.lift, 'Keep holding until the lever clunks!');
        } else crash(st, b);
      }
    } else if (b.state === 'held') {
      R.x = clamp(R.x, b.x - 14, b.x + 14);
      if (!i.act || R.stun > 0) crash(st, b);
    }
  }
  function crash(st, b) {
    unhint(st);
    st.beam = null; st.stats.dents++; st.rc.bad++;
    st.dents.push({ x: b.x, s: K.hash(b.x) });
    Sfx.play('cityClang'); Sfx.play('cityThud');
    st.shake = 1.4; Lens.kick(0, 18);
    K.pop(st, b.x, ROOF - 100, 'CRASH!', '#ffb0a0', 30);
    K.sound(st, b.x + 160, ROOF - 40, 'KRUNCH!', { size: 28 });
    for (let k = 0; k < 16; k++) K.part(st, b.x + (Math.random() - 0.5) * 100, ROOF - 10, (Math.random() - 0.5) * 360, -120 - Math.random() * 240, 0.8, k % 2 ? '#c8ccd6' : '#ffd27a', 3, 700, 'star');
    // the jolt knocks the lever back up and shakes the speedster loose
    if (b.L && !b.L.done) b.L.p = 0;
    const Z = st.run[st.zoom];
    if (Z.pulling) { Z.stun = 0.5; Z.pulling = false; }
    const R = st.run[st.lift];
    if (R.st === 'hold') R.st = 'run';
    if (Math.abs(R.x - b.x) < 50 && R.stun <= 0) { R.stun = 0.5; }
    st.flying = { x: b.x, y: ROOF - 20, vx: -200, vy: -300, r: 0, t: 0 };
    K.msg(st, st.rc.bad === 1 ? 'It crashed and knocked the lever up! Catch it next time.' : 'CRASH! Keep holding until the lever clunks.', '#ffd0c8', 3);
    goldCheck(st);
  }
  function hazards(st) {
    const Z = st.run[st.zoom], R = st.run[st.lift], hw = S.bw / 2;
    for (const h of st.haz) {
      if (h.hit) continue;
      if (h.kind === 'crate') {
        if (Math.abs(h.x - Z.x) < h.w / 2 + hw - 3 && Z.y > GY - h.h + 2 && Z.stun <= 0) {
          h.hit = true; h.gone = true; st.stats.bumps++; st.rc.bad++;
          Z.stun = S.bumpT; Z.pulling = false; Z.x = Math.max(24, Z.x - 50); Z.vx = 0; Z.sq = 1;
          Sfx.play('cityThud'); Sfx.play('subwaySmash');
          K.pop(st, Z.x, GY - 70, 'Oof!', '#ffffff', 24); Lens.kick(-12, 0);
          for (let k = 0; k < 12; k++) K.part(st, h.x, GY - 20, -100 - Math.random() * 260, -100 - Math.random() * 220, 0.8, k % 2 ? '#c88a4a' : '#8a5a2a', 4, 700, 'conf');
          goldCheck(st);
        }
      } else if (h.kind === 'pipe') {
        if (Math.abs(h.x - R.x) < h.w / 2 + hw - 3) {
          const top = R.y - (R.duck ? S.duckH : S.bh);
          // a girder overhead (held, or still coming down): the pipe clangs off it. The strong hero can't duck and
          // catch at once, so a pipe that was already on its way when the lever was pulled must not cost a dent
          if (R.st === 'hold' || (st.beam && Math.abs(h.x - st.beam.x) < S.beamR + 60)) { h.hit = true; Sfx.play('cityClang'); K.spark(st, h.x, ROOF - 50, 6, ['#ffd27a', '#ffffff']); continue; }
          if (top < ROOF - S.pipeBot - 1 && R.stun <= 0) {
            h.hit = true; st.stats.bonks++; st.rc.bad++;
            R.stun = S.bonkT; R.x = Math.max(24, R.x - 40); R.vx = 0; R.sq = 1;
            Sfx.play('cityClang'); K.pop(st, R.x, ROOF - 70, 'Bonk!', '#ffffff', 24);
            K.sound(st, R.x + 110, ROOF - 110, 'BONK!', { size: 24, c1: '#ffffff', c2: '#e0a03a' });
            K.hintOnce(st, 'duck' + st.k, R.id, (st.k === 1 ? 'Duck under its arms: hold ' : st.k ? 'Duck under it: hold ' : 'Duck under the pipes: hold ') + K.key(R.id, 'down'));
            goldCheck(st);
          }
        }
      }
    }
  }
  function goldCheck(st) {
    if (st.rc.bad >= 3 && !st.goldUsed && K.both(st)) {
      st.goldUsed = true; st.gold = 2;
      if (st.beam && st.beam.state !== 'held') st.beam = null;
      K.goldHelp(st, 'Gold brakes! The next 2 levers pull in a flash, nothing falls');
    }
  }
  function tokens(st) {
    for (const r of st.run) {
      for (const q of st.toks) {
        if (q.got || q.roof !== (r.job === 'lift')) continue;
        if (Math.abs(q.x - r.x) > S.tokR || Math.abs(q.y - (r.y - 13)) > S.tokR + 6) continue;
        q.got = true; st.tok++;
        Sfx.play('cityPop', 1 + (st.tok % 5) * 0.06); K.spark(st, q.x, q.y, 5, ['#f3d68c', '#ffffff']);
      }
    }
  }
  // (whoever is far ahead comes to a stop; nobody is pulled back)
  function leash(st, dt) {
    const [a, b] = st.run, front = a.x > b.x ? a : b, back = front === a ? b : a;
    if (front.x - back.x > S.leash) { front.x -= Math.max(0, front.vx) * dt; front.vx = Math.min(front.vx, 0); K.hintOnce(st, 'leash' + front.id + st.k, front.id, 'Wait for ' + NAMES[back.id] + '!'); }
  }
  // the brakes burn out: SNAP! and the train races on (the end of parts 1 and 2; the leap and the push begin with it too)
  function burnout(st, dt, v) {
    const a = st.lt; st.lt += dt; const at = u => a < u && st.lt >= u;
    if (st.lt < 0.9 && Math.random() < 0.7) K.part(st, st.levers[Math.floor(Math.random() * st.n)].x + Math.random() * 300, GY - 8, -160 - Math.random() * 260, -60 - Math.random() * 160, 0.6, Math.random() < 0.5 ? '#ffd27a' : '#ffffff', 3, 600, 'star');
    if (at(0.9)) {
      Sfx.play('subwaySnap'); st.shake = 1.2; Lens.punch(0.08); K.sound(st, st.cam.x + W * 0.5, ROOF + 60, 'SNAP!', { size: 44 });
      K.pop(st, st.cam.x + W * 0.5, ROOF - 70, 'The brakes burned out!', '#ffb0a0', 26);
      for (const l of st.levers) { l.done = false; l.burnt = true; l.p = 0.25; for (let k = 0; k < 8; k++) K.part(st, l.x, GY - 40, (Math.random() - 0.5) * 300, -100 - Math.random() * 240, 0.8, k % 2 ? '#3a3a4a' : '#dc8238', 5, 500, 'dust'); }
      for (const l of st.levers) l.done = true;
    }
    if (st.lt > 0.9 && (st.state !== 'push' || st.lt < S.pushA)) st.v = approach(st.v, v, 700 * dt);   // (once they push, only the heroes and the rails slow it)
    return at;
  }
  function burnStep(st, dt) { burnout(st, dt, st.v0 * 1.2); if (st.lt >= S.burnT) finish(st); }
  function finish(st) { st.stats.roomT[st.k] = G.time - st.segStart; st.state = 'over'; K.book.next(st); }

  // the bridge is out: the whole train flies
  const hole = st => { const F = nose(st) + 6, a = F + (S.leapA - st.lt) * S.leapV; return [a, a + S.leapV * S.leapT * 0.62]; };
  function leapStep(st, dt) {
    const at = burnout(st, dt, S.leapV), u = clamp((st.lt - S.leapA) / S.leapT, 0, 1), F = nose(st);
    // (whoever is still at the back comes running to the front: the train used to leap without them in the picture)
    for (const r of st.run) if (st.lt > 0.2 && r.x < F - 520) { r.x = Math.min(F - 520, r.x + S.hurryV * dt); r.face = 1; r.vx = Math.max(r.vx, 0); }
    if (at(1.15)) { Sfx.play('cityAlarm'); K.sound(st, st.cam.x + W * 0.62, ROOF - 40, 'BRIDGE OUT!', { size: 36, life: 1.1 }); }
    if (at(S.leapA)) {
      Sfx.play('subwayLeap'); st.shake = 0.8; K.sound(st, st.cam.x + W * 0.5, ROOF + 20, 'WHOOOOSH!', { size: 44, life: 1.2 });
      for (const r of st.run) { r.vy = -230; r.grounded = false; r.flap = 0.3; }
      for (let i = 0; i < S.leapTok / 2; i++) { const x = F - 350 + i * 47; st.toks.push({ x, y: ROOF - 52 - Math.sin(i / 6 * Math.PI) * 74, roof: true, got: false, air: true }, { x, y: GY - 50 - Math.sin(i / 6 * Math.PI) * 74, roof: false, got: false, air: true }); }
    }
    st.up = S.leapH * Math.pow(Math.sin(Math.PI * u), 0.8); if (u >= 1 || u <= 0) st.up = 0; st.tilt = u > 0 && u < 1 ? K.lerp(-0.075, 0.075, K.smooth(u)) : 0;
    if (at(S.leapA + S.leapT)) {
      st.shake = 1.8; Lens.kick(0, 26); Lens.punch(0.1); Sfx.play('cityThud'); Sfx.play('cityClang'); Sfx.play('cityCheer'); st.joy = 3; for (const q of st.toks) if (q.air) q.got = true;
      K.sound(st, st.cam.x + W * 0.5, GY - 30, 'KRUNCH!', { size: 46 }); K.pop(st, st.cam.x + W / 2, ROOF - 70, 'What a jump!', '#f3d68c', 28);
      for (const r of st.run) { r.y = r.job === 'zoom' ? GY : ROOF; r.vy = 0; r.grounded = true; r.sq = 1; }
      for (let k = 0; k < 50; k++) K.part(st, st.cam.x + Math.random() * W, GY - 6, -200 - Math.random() * 300, -120 - Math.random() * 300, 0.9, k % 3 ? '#ffd27a' : '#ffffff', 4, 700, 'star');
    }
    if (st.lt >= S.leapA + S.leapT + 1.3) finish(st);
  }

  // the end of the line: both in front of the cab, pushing
  function pushStep(st, dt) {
    const at = burnout(st, dt, S.pushV), F = nose(st);
    if (at(1.0)) { K.sound(st, st.cam.x + W * 0.6, ROOF - 30, 'END OF THE LINE!', { size: 32, life: 1.2 }); Sfx.play('cityAlarm'); st.left = S.pushD; for (const r of st.run) { r.x0 = r.x; r.y0 = r.y; r.st = 'jump'; } }
    if (st.lt < 1.0) return;
    st.left -= st.v * dt;
    const spots = [0, 1].map(id => [F + (id === st.lift ? 15 : 54), GY]); // (the strong hero against the cab, the speedster against the strong hero's back, all four boots on the track)
    if (st.lt < S.pushA) { // over the train and down in front of it
      const u = clamp((st.lt - 1.0) / (S.pushA - 1.0), 0, 1), e = K.smooth(u);
      for (const r of st.run) { const [x, y] = spots[r.id]; r.x = K.lerp(r.x0, x, e); r.y = K.lerp(r.y0, y, e) - Math.sin(u * Math.PI) * 120; r.face = u < 0.8 ? 1 : -1; r.vy = u < 0.5 ? -300 : 300; r.grounded = false; }
      return;
    }
    if (at(S.pushA)) { Sfx.play('cityClang'); st.shake = 1; K.focusAt(st, F + 10, GY - 30); K.sound(st, F + 60, ROOF + 30, 'GRRRAB!', { size: 34 }); for (const r of st.run) { r.st = 'push'; r.push = 0; } K.hint(st, 0, 'Push! Tap ' + K.key(0, 'act') + ' as fast as you can!'); K.hint(st, 1, 'Push! Tap ' + K.key(1, 'act') + ' as fast as you can!'); }
    for (const r of st.run) {
      [r.x, r.y] = spots[r.id]; r.face = -1; r.vy = 0; r.grounded = true; r.push = Math.max(0, (r.push || 0) - dt * 5);
      if (G.players[r.id].pendingAct && st.v > 0) { r.push = 1; st.v = Math.max(0, st.v - 4.2); st.shake = Math.max(st.shake, 0.25); Sfx.play('subwayPush', r.id); K.spark(st, r.x - 8, r.y - 20, 4, ['#f3c64c', '#ffffff']); }
      if (st.v > 20 && Math.random() < 0.4) for (let k = 0; k < 2; k++) K.part(st, r.x + Math.random() * 8, GY - 2, 60 + Math.random() * 240, -30 - Math.random() * 190, 0.5, k ? '#ffb43a' : '#fff2a0', 3, 700, 'star');
    }
    st.v = Math.max(0, st.v - (st.left < 0 ? 260 : 34) * dt); // (it always stops, the last bit with its nose over the edge)
    if (st.v <= 0) {
      st.state = 'end'; st.endT = 0; st.stats.left = Math.max(0, Math.round(st.left / 20)); st.joy = 99; st.stats.roomT[st.k] = G.time - st.segStart;
      const n = clamp(Math.ceil(st.left / (S.pushD * 0.62) * S.pushTok), 0, S.pushTok); st.tok += n; st.shake = 0.8;
      Sfx.play('cityCheer'); K.sound(st, F, ROOF - 10, 'STOPPED!', { size: 48, life: 1.4 });
      K.pop(st, F + 40, ROOF - 60, st.left > 0 ? st.stats.left + ' metres to spare!' + (n ? '  +' + n : '') : 'Just in time!', '#f3d68c', 26);
      if (n) Sfx.play('cityPop', 1.3);
      for (const r of st.run) { r.st = 'run'; r.y0 = r.y; }
    }
  }
  function endStep(st, dt) {
    st.endT += dt; for (const r of st.run) if (st.endT > 0.5) { const x = nose(st) + (r.id === st.lift ? 24 : 76); r.x = Math.min(x, r.x + 90 * dt); r.face = r.x < x ? 1 : r.id === st.lift ? 1 : -1; } // (a step away from the cab, and face each other)
    for (const r of st.run) if (r.sq > 0) r.sq = Math.max(0, r.sq - dt * 4);
    st.gull = Math.min(1, st.gull + dt * 0.8);
    if (st.endT > 1.2 && !st.party) { st.party = true; Sfx.play('subwayFanfare'); K.confetti(st, st.cam.x + W / 2, ROOF - 120, 70); }
    if (st.endT > 3 && !st.cleared) { st.cleared = true; G.level.goal = { x: W / 2, y: ROOF - 60 }; K.book.end(st); levelClear(); }
  }

  /* ---------- the camera ---------- */
  function cam(st, dt) {
    const mid = (st.run[0].x + st.run[1].x) / 2, F = nose(st), front = (st.state === 'push' && st.lt > 0.9) || st.state === 'end';
    const want = front ? F - W * 0.42 : st.state === 'leap' ? F - W * 0.68 : clamp(K.follow(st, Math.min(mid - W * 0.42, Math.min(st.run[0].x, st.run[1].x) - 110)), 0, Math.max(0, st.len + 90 - W));
    st.cam.x = K.lerp(st.cam.x, want, Math.min(1, dt * (front ? 3 : 5)));
  }
  // where the lens looks: close on the two of them with room ahead, wider in the leap, right up to the cab for the push
  function view(st) {
    const c = st.cam.x, [a, b] = st.run;
    if (st.state === 'leap' && st.lt > 1.2) return { z: 1.06, x: W * 0.52, y: 262 };
    if ((st.state === 'push' && st.lt > 1) || st.state === 'end') { const u = st.state === 'end' ? 1.32 : 1.38; return { z: u, x: nose(st) - c + (st.state === 'end' ? 40 : 90), y: 292 }; }
    const v = Lens.fit([[a.x - c - 30, 200], [b.x - c - 30, 200], [Math.max(a.x, b.x) - c + 150, 300]], 1, 1.32, 170, 40);
    return { z: v.z, x: v.x, y: 268 };
  }
  function mirror(st) {
    for (const r of st.run) K.place(r.id, r.x - st.cam.x, r.y);
  }

  /* ---------- what to do next ----------
     plan(st): { L (the next lever), stage ('go' | 'pull' | 'stop'), zoom: { x, act (true = hold), jump, why },
       lift: { x, act, down, why }, crateT (s until the next crate reaches the speedster), pipeT (s until the next pipe
       reaches the strong hero), ready (the strong hero is under the girder spot) } */
  function timeTo(st, kind, r) {
    let best = 99;
    for (const h of st.haz) {
      if (h.kind !== kind || h.hit) continue;
      const gap = h.x - h.w / 2 - (r.x + S.bw / 2);
      if (gap < -h.w - S.bw) continue;
      const rel = st.v + Math.max(0, r.vx);
      best = Math.min(best, Math.max(0, gap) / Math.max(30, rel));
    }
    return best;
  }
  function plan(st) {
    const Z = st.run[st.zoom], R = st.run[st.lift], L = nextLever(st);
    const crateT = timeTo(st, 'crate', Z), pipeT = timeTo(st, 'pipe', R);
    const out = { L, stage: st.state === 'go' ? 'go' : 'stop', zoom: { x: Z.x }, lift: { x: R.x }, crateT, pipeT, ready: false };
    if (st.state === 'leap') { // floating: the next token in the air on my own track
      out.stage = 'leap'; for (const [r, job] of [[Z, out.zoom], [R, out.lift]]) { let best = null; for (const q of st.toks) if (q.air && !q.got && q.roof === (r.job === 'lift') && (!best || Math.abs(q.x - r.x) < Math.abs(best.x - r.x))) best = q; if (best) { job.x = best.x; job.flap = st.up > 4 && best.y < r.y - 26 && r.vy > -40; } } return out;
    }
    if (st.state === 'push' && st.lt > S.pushA) { out.stage = 'push'; return out; }
    if (!L || st.state !== 'go') return out;
    const b = st.beam, gold = st.gold > 0;
    const ready = gold || L.beamDone || (b && b.state === 'held') || (Math.abs(R.x - L.x) < S.beamR - 8 && R.grounded && R.stun <= 0);
    out.ready = ready;
    const atL = Math.abs(Z.x - L.x) < S.leverR - 6 && Z.grounded;
    const needT = (1 - L.p) * (gold ? S.goldPullT : S.pullT) + (b && b.state !== 'held' && !L.beamDone && !gold ? 0.3 : 0.1);
    out.zoom = { x: L.x, why: 'go' };
    if (atL) {
      out.stage = 'pull';
      if (Z.pulling) out.zoom.act = crateT > 0.26, out.zoom.why = 'pull';
      else if (ready && crateT > needT + 0.15) out.zoom.act = true, out.zoom.why = 'pull';
      else out.zoom.why = ready ? 'crate' : 'wait';
    }
    if (crateT < 0.19 && Z.grounded) { out.zoom.jump = true; out.zoom.act = false; }
    // in the air over a crate: carry on past it (hanging back over the lever can land on a slow crate)
    if (!Z.grounded) {
      const under = st.haz.find(h => h.kind === 'crate' && !h.hit && h.x > Z.x - 40 && h.x - Z.x < 90);
      if (under) { out.zoom.x = Math.max(out.zoom.x, under.x + 70); out.zoom.act = false; }
    }
    // the strong hero: under the girder spot, holding when one is coming or up
    out.lift = { x: L.x, why: 'go' };
    if (b) { out.lift.x = b.x; out.lift.act = Math.abs(R.x - b.x) < S.beamR + 30 || b.state === 'held'; out.lift.why = b.state === 'held' ? 'keep' : 'catch'; }
    // duck a pipe (not under a girder: there the pipe clangs off it), and stay down until it has gone over
    if ((pipeT < 0.24 || (R.duck && pipeT < 0.6)) && R.grounded && (!b || Math.abs(R.x - b.x) >= S.beamR + 60)) { out.lift.down = true; out.lift.act = false; out.lift.why = 'duck'; }
    return out;
  }

  /* ---------- drawing (the pictures are HEROCITY.subwayArt's) ---------- */
  // speed streaks: long dry strokes of light and ink
  function streaks(y0, y1, n, t, speed) {
    if (speed < 30) return;
    for (const w of [1, 0]) { ctx.fillStyle = w ? 'rgba(255,248,222,0.7)' : INK; ctx.beginPath(); for (let k = w; k < n; k += 2) { const y = y0 + K.hash(k + 11) * (y1 - y0), l = 110 + K.hash(k + 5) * 280, x = W + 300 - ((t * speed * 2 * (0.7 + K.hash(k) * 0.6) + K.hash(k + 2) * 1600) % 1700), q = 0.6 + K.hash(k + 8) * 1.3; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + l * 0.3, y - q, x + l, y); ctx.quadraticCurveTo(x + l * 0.3, y + q, x, y); } ctx.fill(); }
  }
  // the train's own frame: along the camera, tipping up and over in the leap
  function onTrain(st) { const c = st.cam.x; if (st.tilt) { ctx.translate(W * 0.5, GY - 60); ctx.rotate(st.tilt); ctx.translate(-W * 0.5, 60 - GY); } ctx.translate(-Math.round(c * 10) / 10, 0); }
  // where a load is seen: it hangs on something beside the track, so it comes in with the land and breaks off just in time to
  // land on its spot of the roof. [x of what it hung from, x and y of the load]
  function loadAt(st, b) { const left = b.state === 'warn' ? S.warnT - b.t + S.fallT : b.state === 'fall' ? S.fallT - b.t : -b.t, x = b.x + st.v * Math.max(0, left); return [b.x + st.v * left, x, b.y]; }
  function draw(st) {
    const cx = st.cam.x, t = st.clock, wx = st.dist + cx, b = st.beam, V = Lens.view(), near = x => x > V.x + cx - 220 && x < V.x + V.w + cx + 220;
    ctx.save(); Lens.apply();
    A.back(st, st.k, wx, t, { up: st.up });
    streaks(100, 220, 6, t, st.v * (st.state === 'leap' ? 1.6 : 1));
    if (st.state === 'push' && st.lt > 0.9 || st.state === 'end') A.end(nose(st) + st.left - cx, GY, t);
    onTrain(st);
    // the masts and cranes stand behind the train, the roof of the tunnel hangs over it
    for (const q of st.haz) if (q.kind === 'pipe' && near(q.x)) A.sweepBack(st.k, q.x);
    if (st.hung && near(st.hung.x)) A.hang(st.k, st.hung.x, t, st.hung.down);
    for (let k = 0; k < st.n; k++) { const x = carX(k); if (x > cx + W + 60 || x + S.carW < cx - 90) continue; if (k < st.n - 1) A.joint(x + S.carW, ROOF, GY - 20, S.gapW); A.car(st, k, x, ROOF, GY - 20, S.carW, k === st.n - 1, t); }
    for (const d of st.dents) A.dent(d.x, ROOF - 3);
    // the warning: the shadow of what is coming, growing on the roof
    if (b && b.state !== 'held') { const u = b.state === 'fall' ? 1 : 0.5 + 0.5 * b.t / S.warnT, r = 70 * u, p = 0.5 + 0.5 * Math.sin(t * 18); ctx.fillStyle = 'rgba(120,16,28,' + (0.45 + 0.2 * p) + ')'; ctx.beginPath(); ctx.ellipse(b.x, ROOF - 1, r, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#ffdf8a'; ctx.lineWidth = 2; ctx.setLineDash([9, 6]); ctx.lineDashOffset = -t * 40; ctx.stroke(); ctx.setLineDash([]); }
    for (const l of st.levers) if (l.x > cx - 80 && l.x < cx + W + 80) { A.lever(l.x, GY - 22, l.p, l === nextLever(st), l.done && !l.burnt, l.flash, t); if (l.burnt) for (let q = 0; q < 3; q++) { const u = (t * 0.8 + q / 3 + K.hash(l.x)) % 1; ctx.globalAlpha = 1 - u; A.smoke(l.x + 10 - u * 60, GY - 70 - u * 60, 6 + u * 12, q); ctx.globalAlpha = 1; } }
    ctx.restore();
  }
  function drawTop(st) {
    const cx = st.cam.x, t = st.clock, R = st.run[st.lift], Z = st.run[st.zoom], b = st.beam, V = Lens.view(), seen = x => x > V.x + cx - 90 && x < V.x + V.w + cx + 90;
    ctx.save(); Lens.apply(); ctx.save(); onTrain(st);
    for (const h of st.haz) if (h.kind === 'pipe' && seen(h.x)) A.sweep(st.k, h.x, ROOF - S.pipeBot, t);
    for (const q of st.toks) if (!q.got && q.roof && seen(q.x)) A.token(q.x, q.y, t);
    const front = st.state === 'push' && st.lt > 1.0 || st.state === 'end';
    if (!front) drawHero(st, R, t);
    if (b) {
      if (b.state === 'held') A.load(st.k, R.x, R.y - S.bh * HS - 10 + Math.sin(t * 22) * 1.4, Math.sin(t * 9) * 0.03);
      else { const [, x, y] = loadAt(st, b), u = b.state === 'warn' ? b.t / S.warnT : 1; A.load(st.k, x + (b.state === 'warn' ? Math.sin(t * 50) * 2 * u : 0), y, b.state === 'warn' ? Math.sin(t * 40) * 0.03 + 0.12 * u * u : Math.sin(b.t * 9) * 0.07); }
      if (b.state === 'warn' && !st.hints[st.lift]) { const r = 1 + 0.2 * Math.sin(t * 18); K.put('warn', b.x, 128, [-44, -44, 44, 44], () => { ctx.beginPath(); for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, r2 = k % 2 ? 25 : 34 + K.hash(k) * 8; ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); } ctx.closePath(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = '#c2352f'; ctx.fill(); INKER.letters('!', 0, 2, 42, '#f3d68c', { lw: 6 }); }, 1.6, r); }
    }
    if (st.flying) A.load(st.k, st.flying.x, st.flying.y, st.flying.r, clamp((1.4 - st.flying.t) * 3, 0, 1));
    if (st.state === 'end') { const u = st.gull, gx = nose(st) - 96; A.gull(K.lerp(gx + 330, gx, K.smooth(u)), K.lerp(ROOF - 170, ROOF - 23, K.smooth(u)), t * 10, 1.2, u >= 1); }
    ctx.restore();
    // the walkway is nearest of all: the speedster and what lies on it (in the leap the land sinks away and there is a hole)
    const cut = st.state === 'leap' && st.lt > 1 ? hole(st).map(x => x - cx) : front ? [nose(st) + st.left - cx, 1e5] : null;
    ctx.save(); ctx.translate(0, st.up); if (st.state === 'leap' && cut && cut[0] < W + 700) { const x = cut[0] - 210; if (x > -200) A.bridgeOut(x, GY); }
    A.ground(st, st.k, st.dist + cx, GY, cut); ctx.restore();
    streaks(GY + 30, H - 30, 7, t, st.v * 1.3);
    onTrain(st);
    for (const h of st.haz) if (h.kind === 'crate' && seen(h.x)) A.junk(st.k, h.look, h.x, GY, h.w, h.h, t);
    for (const q of st.toks) if (!q.got && !q.roof && seen(q.x)) A.token(q.x, q.y, t);
    if (front) drawHero(st, R, t);
    drawHero(st, Z, t);
    K.drawParts(st, cx);
    ctx.restore();
    // something is coming, still outside the picture: a small burst at the edge
    if (st.state === 'go') for (const h of st.haz) { const x = Lens.sx(h.x - cx), tt = (h.x - (h.kind === 'pipe' ? R.x : Z.x)) / Math.max(60, st.v); if (h.hit || x < W + 20 || tt > 2.2) continue; K.callout(W - 38, Lens.sy(h.kind === 'pipe' ? ROOF - 34 : GY - 22), '!', h.kind === 'pipe' ? st.lift : st.zoom, t); }
    K.drawPops(st, cx, 0);
    K.drawWords(st, cx, 0, st.run);
  }
  function drawHero(st, r, t) {
    const zoom = r.job === 'zoom', lift = r.job === 'lift', air = !r.grounded, float = st.up > 4 || r.st === 'jump', push = r.st === 'push', kit = zoom ? 'speed' : 'strong', run = st.v > 60 ? st.v * 0.55 : 0;
    let sy = 1 - r.sq * 0.18, rot = 0;
    if (r.duck) sy = 0.62; else if (float) rot = clamp(r.vx / 900, -0.4, 0.4) + (r.st === 'jump' ? st.clock * 9 % 6.283 : 0); else if (air) rot = r.face * clamp(r.vy / 2000, -0.15, 0.15);
    if (push) { rot = -0.26 - r.push * 0.12; sy = 1 - r.push * 0.1; }
    const floor = zoom ? GY : ROOF; if (!float && !push) { ctx.fillStyle = 'rgba(16,12,30,0.42)'; ctx.beginPath(); ctx.ellipse(r.x - 2, st.state === 'end' ? GY : floor, 18 - Math.min(9, (floor - r.y) * 0.08), 4.4, 0, 0, Math.PI * 2); ctx.fill(); }
    // (the speedster keeps up with the train: on the walkway the legs always run, standing still means running just as fast)
    const o = { kit, rot, sy, sx: 2 - sy, face: r.pulling ? 1 : r.face, stun: r.stun > 0, air: air || float, vy: float && !air ? -60 : air ? r.vy : 0, capeV: float ? 1 : zoom ? clamp(0.55 + st.v / 600, 0, 1) : 0.25 + st.v / 900, vx: (zoom && !r.pulling && r.stun <= 0 ? run + Math.max(-60, r.vx * 0.5) : r.vx) / HS };
    if (r.st === 'hold' || r.flap > 0) o.arms = 'up'; else if (r.pulling) { o.hands = [[7, -20], [13, -17]]; o.mood = 'fierce'; o.tilt = -0.12; } else if (push) { o.hands = [[-17, -15], [-15, -21]]; o.mood = 'fierce'; o.vx = -(40 + r.push * 200); } else if (lift && st.beam && !r.duck && r.stun <= 0) o.arms = 'ready';
    if (r.st === 'hold') { o.mood = 'fierce'; o.glow = '#f0b93c'; } if (r.duck) { o.pose = 'crouch'; o.sy = 0.78; o.sx = 1.12; } if (st.state === 'end' && st.endT > 0.8) { o.pose = 'cheer'; o.mood = 'happy'; }
    if (zoom && st.v > 20 && r.stun <= 0 && !float && !push) { // super speed: ghosts of a moment ago, and strokes of light
      for (let k = 3; k >= 1; k--) { ctx.globalAlpha = 0.12 * (4 - k); K.big(r.id, r.x - k * 13, r.y, HS, { face: 1, kit, capeV: 1, vx: o.vx, noCape: true }); } ctx.globalAlpha = 1;
      K.speedLines(r.x - 8, r.y - 4, 1, t, { n: 6, len: 60 + st.v * 0.09 });
    }
    K.big(r.id, r.x, r.y, HS, o);
  }

  /* ---------- HUD ---------- */
  function hud(st) {
    const big = hudBig(), z = big ? 1.35 : 1, play = G.mode === 'play' || G.mode === 'paused';
    if (!play) { K.book.draw(st); return; }
    K.pills(st);
    const timeX0 = K.counter(st, fmtTime(G.time), st.tok + ' / ' + st.totalTok, { icon: (x, y, s) => { ctx.save(); ctx.translate(x, y); ctx.scale(s * 1.25, s * 1.25); A.token(0, 0, 0); ctx.restore(); } });
    K.drawMsg(st, st.waiting ? { text: K.BREAK, col: '#ffffff', t: 1, life: 2 } : st.msg, timeX0);
    const pl = plan(st), Zn = st.zoom, Rn = st.lift, Z = st.run[Zn], R = st.run[Rn];
    K.badge(Zn, 'speedster'); K.badge(Rn, 'strong hero');
    if (st.state === 'push' && st.lt > 1) { // the track that is left
      const w = 330 * z, x = W / 2 - w / 2, y = H - 50 * z, u = clamp(st.left / S.pushD, 0, 1); K.box(x, y, w, 30 * z, K.PAPER, { sh: 4, r: 3 }); K.meter(x + 10 * z, y + 9 * z, w - 20 * z, 12 * z, 1 - u, u > 0.4 ? '#4f9a62' : u > 0.15 ? '#e0a03a' : '#c8322e'); const tx = x + 10 * z + (w - 20 * z) * (1 - u); K.inkRect(tx - 22 * z, y + 5 * z, 24 * z, 16 * z, '#35b5e8', 2); K.word('Track left: ' + Math.max(0, Math.round(st.left / 20)) + ' m', W / 2, y - 12 * z, 20 * z, '#f3c64c', { lw: 5 });
    } else if (st.state !== 'leap') { // the speed dial and the levers, on a small card
      const x = W / 2, y = H - 34 * z, r = 22 * z, mph = Math.round(st.v / 5.5), u = clamp(st.v / 560, 0, 1), cw = (92 + st.n * 17) * z;
      K.card(x - cw / 2, y - 18 * z, cw, 36 * z); const dx = x - cw / 2 + 36 * z;
      ctx.lineCap = 'butt'; ctx.strokeStyle = INK; ctx.lineWidth = 8 * z; ctx.beginPath(); ctx.arc(dx, y + 9 * z, r, Math.PI, 0); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5 * z; ctx.stroke();
      ctx.strokeStyle = u > 0.6 ? '#c8322e' : u > 0.3 ? '#e0a03a' : '#4f9a62'; ctx.beginPath(); ctx.arc(dx, y + 9 * z, r, Math.PI, Math.PI + Math.PI * u); ctx.stroke();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.font = K.body(14 * z); ctx.fillText(mph + '', dx, y + 1 * z); ctx.font = K.body(8 * z); ctx.fillText('MPH', dx, y + 11 * z);
      const done = st.levers.filter(l => l.done).length;
      for (let k = 0; k < st.n; k++) { const lx = dx + 42 * z + k * 17 * z; ctx.fillStyle = st.levers[k].burnt ? '#3a3a4a' : st.levers[k].done ? '#4f9a62' : k === done && Math.sin(G.clock * 8) > 0 ? '#c8322e' : '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2; rr(lx - 6 * z, y - 9 * z, 12 * z, 18 * z, 3 * z); ctx.fill(); ctx.stroke(); }
      if (st.gold > 0) { ctx.font = K.body(12 * z); const s = 'GOLD BRAKES x' + st.gold, gw = ctx.measureText(s).width + 16; K.box(x - gw / 2, y - 46 * z, gw, 20 * z, '#f3c64c', { sh: 2, lw: 2 }); ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.fillText(s, x, y - 35 * z); }
    }
    if (!K.book.busy() && !st.waiting) { prompts(st, pl, Z, R, Zn, Rn); K.talk(st, r => [Lens.sx(r.x - st.cam.x), Lens.sy(r.y - 44 * HS * 0.85)]); }
    K.book.draw(st);
  }
  function prompts(st, pl, Z, R, Zn, Rn) {
    const P = K.prompter(st), cx = st.cam.x, sx = r => clamp(Lens.sx(r.x - cx), 70, W - 70), sy = r => Lens.sy(r.y - 44 * HS * 0.85);
    if (st.state === 'leap') { const f = st.lt > S.leapA && st.up > 4; for (const r of st.run) P.say(r.id, f ? 'Fly! Tap ' + K.key(r.id, 'up') : st.lt > 1.1 && st.lt < S.leapA ? 'Hold on!' : null, sx(r), sy(r), C.gold, true); return; }
    if (st.state === 'push') { for (const r of st.run) P.say(r.id, st.lt > S.pushA ? 'Push! Tap ' + K.key(r.id, 'act') : null, clamp(sx(r) + (r.id ? 60 : 130), 70, W - 90), sy(r) + (r.id ? 0 : 20), C.gold, true, sx(r)); return; }
    if (st.state !== 'go') return;
    const known = st.k > 0 && pl.L && pl.L.i > 0 && !K.lost(st, st.k + ' ' + pl.L.i, 8);   // (they know the way by now)
    {
      let s = null, pulse = false;
      if (pl.zoom.jump || pl.crateT < 0.5) { s = 'Jump! ' + K.key(Zn, 'up'); pulse = true; }
      else if (Z.pulling) s = st.beam && st.beam.state !== 'held' ? 'Keep pulling!' : (st.k ? known : st.levers[0].done) ? null : 'Pull! Keep holding ' + K.key(Zn, 'act');
      else if (pl.stage === 'pull' && pl.zoom.act) { s = 'Hold ' + K.key(Zn, 'act') + (known ? '' : ' to pull the brake'); pulse = true; }
      else if (pl.stage === 'pull' && !pl.ready) s = 'Wait for ' + NAMES[Rn] + ' above you';
      else if (pl.stage === 'pull' && !known) s = 'Let it go by first';
      else if (pl.L && Math.abs(Z.x - pl.L.x) > S.leverR - 6 && !known) s = 'To the red lever ' + K.key(Zn, pl.L.x > Z.x ? 'right' : 'left');
      P.say(Zn, s, sx(Z), sy(Z), C.gold, pulse);
    }
    {
      let s = null, pulse = false; const b = st.beam;
      if (b && b.state === 'held') s = 'Hold it up!';
      else if (b) { s = Math.abs(R.x - b.x) < S.beamR ? 'Hold ' + K.key(Rn, 'act') + ' to catch!' : 'Get under it! ' + K.key(Rn, b.x > R.x ? 'right' : 'left'); pulse = true; }
      else if (pl.lift.down || pl.pipeT < 0.55) { s = 'Duck! ' + K.key(Rn, 'down'); pulse = true; }
      else if (pl.L && Math.abs(R.x - pl.L.x) > 40 && !known) s = 'Over the next lever ' + K.key(Rn, pl.L.x > R.x ? 'right' : 'left');
      P.say(Rn, s, sx(R), sy(R), C.gold, pulse);
    }
  }

  MODES.subway = {
    S, plan, nextLever,
    medals: { bronze: 'Stop the runaway train', goals: [
      { key: 'time', gold: S.goldT, silver: S.silverT },
      { key: 'bad', gold: 3, silver: 9, text: n => (n ? `${n} or fewer bumps, bonks and dents` : 'No bumps, bonks and dents'), gap: (v, n) => `${Math.max(1, Math.ceil(v - n))} fewer bumps, bonks and dents` },
      { key: 'tokens', gold: 0.7, more: true, pct: true, word: 'the tokens' },
    ] },
    medalValues() { const st = G.mst, s = st.stats; return s ? { bad: s.bumps + s.bonks + s.dents, tokens: st.tok / (st.totalTok || 1) } : {}; },
    setup(st, L) {
      st.stats = { levers: 0, caught: 0, bumps: 0, bonks: 0, dents: 0, helps: 0, roomT: [] };
      st.tok = 0; st.inT = [G.time, G.time]; st.personT = G.time; st.clock = 0;
      const def = LEVELS[G.levelIndex];
      st.totalTok = (def.rooms || [def]).reduce((n, r) => n + (r.cars || 0) * 5, 0) + S.leapTok + S.pushTok;
      for (const row of L.grid) row.fill('.');
      room(st, L, 0); K.book.open(st);
    },
    room(k, L) { const st = G.mst; st.inT = [G.time, G.time]; st.personT = G.time; st.goldUsed = false; for (const row of L.grid) row.fill('.'); room(st, L, k); },
    step(dt) { tick(G.mst, dt); },
    draw() { const st = G.mst; if (!st.levers) return; draw(st); K.hide(st); },
    drawTop() { const st = G.mst; K.unhide(st); if (st.levers) drawTop(st); },
    motes() { K.motes(); },
    pictures() {
      K.pictures((look, k, st) => {
        const L0 = st.levers[0], end = st.len + 100 - W, haz = x => [0, 1, 2].map(i => ({ kind: 'crate', x: x + 200 + i * 220, w: S.crateW, h: S.crateH, look: i, hit: false })).concat({ kind: 'pipe', x: x + 500, w: S.pipeW, hit: false });
        for (let i = 0; i < 46; i++) look({ dist: k * 700 + i * 420, clock: i * 1.37, octo: k === 1 ? i / 20 : 0, haz: i < 4 ? haz(0) : [], hung: { x: 300 + i * 40, down: i % 2 > 0 } });
        look({ x: [0, end, 400] }); look({ x: 0, dents: [{ x: 300, s: 0.3 }], beam: { x: 400, L: L0, state: 'warn', t: 0.5, y: 60 } }); look({ beam: { x: 400, L: L0, state: 'held', t: 1, y: 0 }, flying: { x: 300, y: 200, vx: 0, vy: 0, r: 0, t: 0.1 }, gold: 2, levers: st.levers.map((l, i) => Object.assign({}, l, { done: true, p: 1, flash: 0.5, burnt: i === 0 })) });
        if (k === 2) for (let i = 0; i < 6; i++) look({ x: end + 200, state: 'leap', lt: 1.2 + i * 0.4, up: 40 + i * 50, dist: 9000 + i * 500, clock: i });
        if (k === 3) { look({ x: nose(st) - W * 0.42, state: 'push', lt: 2, left: 300 }); look({ x: nose(st) - W * 0.42, state: 'end', lt: 2, endT: 1, left: 40, gull: 1 }); look({ x: nose(st) - W * 0.42, state: 'end', lt: 2, endT: 0.4, left: 40, gull: 0.5 }); }
      });
    },
    hud() { const st = G.mst; if (st.levers) hud(st); },
    printPage() { if (G.mst.levers) { K.page(); K.book.grab(); } },
    stats() {
      const st = G.mst, s = st.stats;
      if (!s) return [];
      const out = [
        { label: 'Brakes pulled', value: String(s.levers) },
        { label: 'Big things caught', value: s.caught + '' },
        ...(s.left !== undefined ? [{ label: 'Track to spare', value: s.left + ' m' }] : []),
        { label: 'Tokens', value: st.tok + ' of ' + st.totalTok },
      ];
      out.push('Bumps: ' + s.bumps + '. Bonks: ' + s.bonks + '. Dents: ' + s.dents + '. Every passenger got home safe!');
      const hl = K.helpLine(s.helps); if (hl) out.push(hl);
      return out;
    },
  };

  /* ---------- the level ---------- */
  HEROCITY.defs.subway = {
    name: 'Runaway Subway', world: 31, kind: 'team', loadScene: 'w32dusk', painted: true, mode: 'subway', ownStep: true, ownHUD: true, ownPills: true, noFalls: true, roomWord: 'Part', recordName: 'Runaway Subway 2',
    jobs: {
      speedster: { title: 'Speedster', act: 'pull', legend: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump',
        howTo: ['Hold pull at each red brake lever.', 'Jump over the junk.'] },
      strong: { title: 'Strong hero', act: 'hold', legend: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>S</kbd> hold to duck',
        howTo: ['Stand under a falling thing and hold to catch it.', 'Keep holding until the lever clunks.'] },
    },
    jobOf: 'zoom',
    tip: 'Stop the runaway train! Pip pulls the red brake levers, Bo catches whatever falls on the roof.',
    act: { label: 'pull', labels: ['pull', 'hold'] },
    map: K.stubMap(),
    rooms: [
      { title: 'Downtown Line', narr: 'A TRAIN WITH NO BRAKES!', zoom: 0, cars: 3, speed: 380, crateGap: 1300, pipeGap: 1900 },
      { title: 'Under the River', narr: 'UNDER THE RIVER... SOMETHING IS AWAKE!', zoom: 0, cars: 5, speed: 410, crateGap: 1250, pipeGap: 1500 },
      { title: 'The High Line', narr: 'UP OVER THE CITY!', zoom: 0, cars: 5, speed: 440, crateGap: 1200, pipeGap: 1600 },
      { title: 'The End of the Line', narr: 'THE TRACK ENDS IN THE SEA!', zoom: 0, cars: 4, speed: 470, crateGap: 1150, pipeGap: 1550 },
    ],
  };

  /* ---------- sounds ---------- */
  Sfx.extra.subwayJump = function (p) { this.tone(p ? 330 : 392, 0.1, 'triangle', 0.035, p ? 520 : 620); };
  Sfx.extra.subwayClack = function (p) { p = p || 1; this.tone(90 * p, 0.05, 'square', 0.012, 70 * p); this.tone(140 * p, 0.04, 'square', 0.01, 100 * p, 0.07); };
  Sfx.extra.subwayGrab = function () { this.tone(300, 0.06, 'square', 0.02, 260); };
  Sfx.extra.subwayClunk = function () { this.tone(140, 0.12, 'square', 0.05, 90); this.tone(70, 0.2, 'sine', 0.06, 50, 0.04); };
  Sfx.extra.subwayScreech = function () { this.tone(2400, 0.5, 'sawtooth', 0.012, 1800); this.tone(2900, 0.4, 'square', 0.006, 2200, 0.05); };
  Sfx.extra.subwayCreak = function () { this.tone(180, 0.4, 'sawtooth', 0.02, 120); this.tone(260, 0.3, 'triangle', 0.02, 200, 0.2); };
  Sfx.extra.subwayDrop = function () { this.tone(800, 0.3, 'sine', 0.025, 200); };
  Sfx.extra.subwayHeave = function () { this.tone(200, 0.16, 'sawtooth', 0.03, 400); this.tone(500, 0.12, 'triangle', 0.03, 760, 0.12); };
  Sfx.extra.subwaySmash = function () { this.tone(400, 0.08, 'square', 0.03, 120); this.tone(220, 0.1, 'triangle', 0.03, 90, 0.04); };
  Sfx.extra.subwaySnap = function () { this.tone(1200, 0.05, 'square', 0.05, 200); this.tone(160, 0.3, 'sawtooth', 0.05, 60, 0.03); this.tone(90, 0.4, 'sine', 0.06, 40, 0.05); };
  Sfx.extra.subwayLeap = function () { this.tone(160, 1.1, 'sawtooth', 0.025, 900); this.tone(320, 1.0, 'triangle', 0.04, 1300, 0.08); };
  Sfx.extra.subwayFlap = function (p) { this.tone(p ? 260 : 310, 0.12, 'triangle', 0.04, p ? 520 : 620); this.tone(120, 0.08, 'sine', 0.03, 80); };
  Sfx.extra.subwayPush = function (p) { this.tone(p ? 110 : 140, 0.07, 'square', 0.035, 70); this.tone(1900, 0.05, 'sawtooth', 0.008, 1500); };
  Sfx.extra.subwayFanfare = function () { [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.055, null, i * 0.11)); };
})();
