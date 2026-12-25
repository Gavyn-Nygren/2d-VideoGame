/* Pip & Bo - Level 32-4 Power Punch Showdown (versus, World 32 Superhero City). */
'use strict';

/* ===== 32-4 Power Punch Showdown (mode 'punchout', versus, best of 5, Gavyn's pick; rebuilt Dec 2026) =====
   Gavyn's pick: "a rooftop brawl with random power-ups (speed, flight, shield, giant fists)".
   def.ownStep: the mode runs the whole live tick and draws everything itself (the engine bodies are hidden and only
   follow along for name tags and speech bubbles). The pictures are in punch-art.js (HEROCITY.punchArt); a Lens keeps both
   fighters in view and close (paint only).
   FIVE ARENAS, a new one each round (ARENAS, st.ar): one solid floor (L..R at GY) and ledges you can jump up through and walk
     off. Past the floor's ends is a long drop: RING OUT.
       1 THE BIG FIGHT: the roof with two catwalks and the PIP vs BO billboard.
       2 THE HERO BLIMP: small balloons bob up and down and drift; you ride along on them.
       3 THE SUNSET EXPRESS: train roofs at full speed. LOW SIGNAL (st.hz 'signal'): a striped lane lights up at ledge height,
         then a sign sweeps through it: be down on the roof.
       4 THE WRECKING YARD: a WRECKING BALL (st.hz 'ball') swings right across after a warning: duck (hold block) or keep
         out of the middle.
       5 THE MOON: low gravity, everything flies further.
     The sweeping things hit both heroes the same (S damage and a shove), never the reason to need more than ▼ or a step.
   CONTROLS (p.input / pendingJump / pendingAct only, so keyboard, controller and touch all work): move, jump (a second
     jump in the air: a double jump), tap the action to PUNCH, hold ▼ on the ground to BLOCK (a blocked punch does a
     fifth of the damage and barely pushes you; you can't move while blocking).
   DAMAGE: every punch adds to the other hero's damage % (9, giant fists 14) and knocks them away; the more damage
     they have, the further they fly (180 + 5.5 px/s per %). Getting hit gives back your double jump, so you can always
     try to jump back to the roof.
   POWER-UPS: every 7-10 s a glowing power drops on a little parachute somewhere on the roof (one at a time, it fades
     after 9 s). Touch it to take it:
     SPEED (7 s): run much faster and punch quicker.  FLIGHT (7 s): hold jump to fly; you fall slowly.
     SHIELD (10 s or one hit): a bubble that stops the next punch completely.  GIANT FISTS (7 s): longer reach, harder hits.
   ROUNDS (def.match: best of 5, 45 s each): the first to knock the other off the roof wins the round. TIME UP: the one
     with less damage wins (by more than 5 %), else a tie. tiebreak(): more punches landed this match. Sudden death:
     the next win takes it.
   CATCH-UP HELP (gold, announced at GO, counted, off in sudden death, for whoever is behind, the computer too): 1 round
     behind = start the round with a gold shield bubble.
   MODES.punchout.plan(st, id) (where the other hero is, reach, the edges, the power on the field) feeds the prompts and
     the computer brain. Sounds are Sfx.extra.punchout*. */
(() => {
  const K = HEROCITY, Art = K.punchArt, TAU = Math.PI * 2, HS = 1.5; // (HS: how much bigger the heroes are drawn than they are)
  const PO = {
    GY: 440, L: 120, R: 840, g: 1700, jumpV: 640, airV: 540, runV: 230, fastV: 350, acc: 1900, accAir: 1100,
    maxFall: 820, flyUp: 1500, flyMax: 260, flyFall: 150, hw: 11, bh: 26,
    windT: 0.07, hitT: 0.17, punchT: 0.32, fastPunch: 0.22, reach: 48, giantReach: 78, dmg: 9, giantDmg: 14,
    kb0: 120, kbK: 3.2, kbMax: 920, up0: 170, upK: 2.4, stun0: 0.18, stunK: 0.004, blockK: 0.2, openT: 0.45, safeT: 0.3,
    powT: 7, shieldT: 10, powLife: 9, powFirst: [5, 7], powNext: [7, 10], outY: 640, roundTime: 45, winBy: 5,
    hzFirst: 6, hzNext: [6.5, 9], hzWarn: 1.35, sigY: [292, 358], sigV: 1050, ballT: 1.7, ballL: 548, ballR: 38, ballTop: -164, hzDmg: 10,
  };
  /* ---------- the arenas ----------
     g: gravity, kb: how much further a punch sends you; plats: { x0, x1, y, kind (how it looks), dx/dy (how far it drifts), w (how fast), ph } ; hz: what comes through */
  const ARENAS = [
    { name: 'The Big Fight', narr: 'TONIGHT ON THE ROOF: PIP VS BO!', L: 120, R: 840,
      plats: [{ x0: 190, x1: 320, y: 330, kind: 'walk' }, { x0: 640, x1: 770, y: 330, kind: 'walk' }, { x0: 410, x1: 550, y: 240, kind: 'sign' }] },
    { name: 'The Hero Blimp', narr: 'NEXT, ON TOP OF THE HERO BLIMP!', L: 154, R: 806,
      plats: [{ x0: 205, x1: 315, y: 325, kind: 'balloon', dy: 26, w: 1.1, ph: 0 }, { x0: 645, x1: 755, y: 325, kind: 'balloon', dy: 26, w: 1.1, ph: 3.1 }, { x0: 425, x1: 535, y: 235, kind: 'balloon', dx: 74, w: 0.7, ph: 0 }] },
    { name: 'The Sunset Express', narr: 'HOLD ON! THE TRAIN IS AT FULL SPEED!', L: 90, R: 870, hz: 'signal',
      plats: [{ x0: 190, x1: 306, y: 345, kind: 'dome' }, { x0: 654, x1: 770, y: 345, kind: 'dome' }, { x0: 425, x1: 535, y: 245, kind: 'drone', dx: 40, dy: 8, w: 0.9, ph: 1 }] },
    { name: 'The Wrecking Yard', narr: 'THUNDER, RAIN AND A WRECKING BALL!', L: 130, R: 830, hz: 'ball',
      plats: [{ x0: 176, x1: 296, y: 335, kind: 'girder', dx: 12, w: 1, ph: 0 }, { x0: 664, x1: 784, y: 335, kind: 'girder', dx: 12, w: 1, ph: 2 }] },
    { name: 'The Moon', narr: 'MEANWHILE, ON THE MOON!', L: 160, R: 800, g: 0.52, kb: 1.55,
      plats: [{ x0: 190, x1: 300, y: 315, kind: 'saucer', dy: 10, w: 0.8, ph: 0 }, { x0: 660, x1: 770, y: 315, kind: 'saucer', dy: 10, w: 0.8, ph: 2 }, { x0: 420, x1: 540, y: 205, kind: 'saucer', dy: 14, w: 0.6, ph: 4 }] },
  ];
  function arena(k) {
    const a = ARENAS[k], P = Object.assign({}, PO, { L: a.L, R: a.R, g: PO.g * (a.g || 1), maxFall: a.g ? 560 : PO.maxFall, accAir: a.g ? 640 : PO.accAir, kb: a.kb || 1 });
    const ar = { k, name: a.name, narr: a.narr, hz: a.hz || null, L: a.L, R: a.R, GY: PO.GY, P, plats: a.plats.map((q, i) => Object.assign({ i, bx: q.x0, w0: q.x1 - q.x0, by: q.y, py: q.y, mx: 0 }, q, { hx: (q.x0 + q.x1) / 2 })) };
    drift(ar, 0); return ar;
  }
  // the ledges drift along; mx = how far one moved this tick, py = where its top was before
  function drift(ar, t) { for (const q of ar.plats) { const x = q.bx + (q.dx || 0) * Math.sin(t * q.w + q.ph || 0), y = q.by + (q.dy || 0) * Math.sin(t * q.w + q.ph || 0); q.mx = x - q.x0; q.py = q.y; q.x0 = x; q.x1 = x + q.w0; q.y = y; } }
  const POWERS = {
    speed: { name: 'SPEED', col: '#f3c64c', glow: 'rgba(255,225,74,0.45)' },
    fly: { name: 'FLIGHT', col: '#8fdcff', glow: 'rgba(143,220,255,0.45)' },
    shield: { name: 'SHIELD', col: '#9ad8c2', glow: 'rgba(122,255,216,0.4)' },
    giant: { name: 'GIANT FISTS', col: '#ff6a5a', glow: 'rgba(255,106,90,0.4)' },
  };
  const PKEYS = Object.keys(POWERS);
  const rnd = (a, b) => a + Math.random() * (b - a);

  function newRound(st, n, info) {
    st.round = n; st.t = 0; st.res = null; st.resT = 0; st.win = -1; st.ar = arena((n - 1) % ARENAS.length); st.hz = null; st.hzT = PO.hzFirst; st.stop = 0; st.joyT = 0; st.wt = 0;
    const w = info.wins || [0, 0];
    st.f = [0, 1].map(id => ({
      id, x: id ? 640 : 320, y: PO.GY, vx: 0, vy: 0, face: id ? -1 : 1, grounded: true, jumps: 1, dmg: 0, hurt: 0,
      punch: -1, hitDone: false, safe: 0, block: false, open: 0, on: null, pow: null, powT: 0, shield: 0, sq: 0, flash: 0, out: false, fx: 0,
      gold: info.suddenDeath || st.noHelp ? false : w[1 - id] - w[id] >= 1,
    }));
    for (const F of st.f) if (F.gold) F.shield = 2; // (2 = the gold shield: it lasts until it is hit)
    st.orb = null; st.orbT = rnd(...PO.powFirst);
    K.fx(st); { const v = view(st); Lens.cut(1, v.x, v.y); }
    mirror(st);
  }

  /* ---------- the tick ---------- */
  function tick(st, dt, live) {
    if (!st.f) return;
    st.t += dt; st.wt += dt; st.liveT = live ? (st.liveT || 0) + dt : 0;
    { const v = view(st); Lens.to(dt, v.z, v.x, v.y, st.res ? 2 : 3); }
    if (st.joyT > 0) st.joyT -= dt;
    if (st.res) st.resT += dt;
    for (const b of st.bursts) b.t += dt;
    if (st.stop > 0) { st.stop -= dt; K.tickFx(st, dt * 0.3); mirror(st); return; } // (a hard hit holds the picture for a blink)
    drift(st.ar, st.t);
    for (const F of st.f) fighter(st, F, dt, live);
    for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; }
    // (both punches are checked before either lands, so a trade hits both)
    if (live) { const hits = st.f.map(F => connects(st, F)); st.f.forEach((F, k) => { if (hits[k]) punchHit(st, F); }); orbStep(st, dt); hazard(st, dt); }
    else if (st.hz) hazard(st, dt);
    if (live && !st.res) {
      const outs = st.f.filter(F => F.out);
      if (outs.length) {
        st.res = true;
        const w = outs.length === 2 ? -1 : 1 - outs[0].id;
        if (w >= 0) st.stat.wins[w]++; st.win = w; st.joyT = 9;
        for (const F of outs) st.stat.outs[F.id]++;
        Sfx.play('punchoutKO');
        matchRoundEnd(w, w < 0 ? 'Both over the edge: a double ring out!' : 'RING OUT! ' + NAMES[w] + ' knocked ' + NAMES[1 - w] + ' over the edge!');
      }
    }
    K.tickFx(st, dt);
    mirror(st);
  }
  const NOIN = { left: false, right: false, jump: false, down: false, up: false, act: false };
  function fighter(st, F, dt, live) {
    const PA = st.ar.P, p = G.players[F.id], ok = live && !F.out && F.hurt <= 0, i = ok ? p.input : NOIN;
    const jump = ok && p.pendingJump, act = ok && p.pendingAct;
    if (F.grounded && F.on) { F.x += F.on.mx; F.y = F.on.y; } // (riding a ledge that drifts)
    if (F.sq > 0) F.sq = Math.max(0, F.sq - dt * 4);
    if (F.flash > 0) F.flash -= dt;
    if (F.open > 0) F.open -= dt;
    if (F.hurt > 0) F.hurt -= dt;
    if (F.safe > 0) F.safe -= dt;
    if (F.pow) { F.powT -= dt; if (F.powT <= 0) { if (F.pow === 'shield' && F.shield === 1) F.shield = 0; F.pow = null; Sfx.play('punchoutFade', F.id); } }
    if (F.out) { F.vy = Math.min(PA.maxFall, F.vy + PA.g * dt); F.y += F.vy * dt; F.x += F.vx * dt; return; }
    // punching
    if (F.punch >= 0) { F.punch += dt; if (F.punch >= (F.pow === 'speed' ? PO.fastPunch : PO.punchT)) F.punch = -1; }
    F.block = ok && F.grounded && i.down && F.punch < 0;
    if (act && F.punch < 0 && !F.block && F.open <= 0) { F.punch = 0; F.hitDone = false; Sfx.play('punchoutSwing', F.id); st.stat.swings[F.id]++; }
    // moving
    const want = F.block ? 0 : (i.right ? 1 : 0) - (i.left ? 1 : 0);
    if (want && F.punch < 0) F.face = want;
    const vmax = F.pow === 'speed' ? PO.fastV : PO.runV;
    if (F.hurt > 0 && Math.hypot(F.vx, F.vy) > 330 && Math.random() < dt * 40) K.part(st, F.x, F.y - 16, 0, -10, 0.5, '#ffffff', 9, 0, 'puff');
    if (F.hurt > 0) F.vx = approach(F.vx, 0, (F.grounded ? 900 : 380) * dt);
    else F.vx = approach(F.vx, want * vmax * (F.punch >= 0 && F.grounded ? 0.35 : 1), (F.grounded ? PO.acc : PA.accAir) * dt);
    if (jump) {
      if (F.grounded) { F.vy = -PO.jumpV; F.grounded = false; F.sq = 0.4; Sfx.play('punchoutJump', F.id); }
      else if (F.jumps > 0 && F.pow !== 'fly') { F.jumps--; F.vy = -PO.airV; Sfx.play('punchoutJump2', F.id); K.poof(st, F.x, F.y, 5); }
    }
    // flight: hold jump to rise, fall slowly
    const flying = F.pow === 'fly' && i.jump && !F.grounded;
    if (F.pow === 'fly' && i.jump && F.grounded && ok) { F.grounded = false; F.vy = -200; }
    if (flying) F.vy = Math.max(-PO.flyMax, F.vy - PO.flyUp * dt);
    F.vy = Math.min(F.pow === 'fly' ? PO.flyFall : PA.maxFall, F.vy + PA.g * dt);
    if (F.pow === 'fly' && F.y < 60 && F.vy < 0) F.vy = 0;
    const ox = F.x, oy = F.y;
    F.x += F.vx * dt;
    let ny = F.y + F.vy * dt;
    // standing on something
    const onRoof = F.x > PA.L && F.x < PA.R;
    F.grounded = false;
    if (F.vy >= 0) {
      if (onRoof && oy <= PO.GY + 0.5 && ny >= PO.GY) { ny = PO.GY; land(st, F, null); }
      else for (const q of st.ar.plats) if (oy <= Math.max(q.y, q.py) + 0.6 && ny >= q.y && F.x > q.x0 - 4 && F.x < q.x1 + 4) { ny = q.y; land(st, F, q); break; }
    }
    // the roof's sides are walls below the roof line (you can't walk back through the building)
    if (ny > PO.GY + 2) {
      if (ox <= PA.L && F.x > PA.L - PO.hw) { F.x = PA.L - PO.hw; F.vx = Math.min(0, F.vx); }
      if (ox >= PA.R && F.x < PA.R + PO.hw) { F.x = PA.R + PO.hw; F.vx = Math.max(0, F.vx); }
    }
    // a hero's grip: falling just past an end of the roof, they grab the edge and pull themselves up
    // (not while still reeling from a punch)
    if (F.vy > 0 && F.hurt <= 0 && ny > PO.GY && ny < PO.GY + 70 && (Math.abs(F.x - PA.L) < 30 || Math.abs(F.x - PA.R) < 30)) {
      F.x = F.x < W / 2 ? PA.L + PO.hw : PA.R - PO.hw; ny = PO.GY; land(st, F, null); F.sq = 1;
      Sfx.play('punchoutGrab', F.id); K.pop(st, F.x, F.y - 50, 'Grab!', '#ffffff', 16);
    }
    F.y = ny;
    F.x = clamp(F.x, -60, W + 60);
    if (F.y > PO.outY && !st.res) ringOut(st, F);
  }
  function land(st, F, on) {
    if (F.vy > 300) { F.sq = 0.7; K.dust(st, F.x, F.y, null, 4); }
    F.vy = 0; F.grounded = true; F.jumps = 1; F.on = on;
  }
  function ringOut(st, F) {
    F.out = true; F.vy = 200;
    Lens.kick(0, 16); K.sound(st, clamp(F.x, 200, W - 200), 380, 'RING OUT!', { size: 52, life: 1.5, rot: -0.06 });
    for (let i = 0; i < 16; i++) K.part(st, clamp(F.x, 40, W - 40), 520, (Math.random() - 0.5) * 420, -260 - Math.random() * 320, 1.1, [K.PCOL[F.id], '#f3c64c', '#ffffff'][i % 3], 8, 700, 'star');
    rumble(F.id, 0.5, 0.8, 300);
  }
  // a punch's fist: where it is and how far it reaches
  const reachOf = F => (F.pow === 'giant' ? PO.giantReach : PO.reach);
  function connects(st, A) {
    if (A.punch < PO.windT || A.punch > PO.hitT || A.hitDone || A.out) return false;
    const B = st.f[1 - A.id];
    if (B.out || B.safe > 0) return false;
    const dx = (B.x - A.x) * A.face, dy = (B.y - 13) - (A.y - 13);
    return !(dx < -4 || dx > reachOf(A) + PO.hw || Math.abs(dy) > (A.pow === 'giant' ? 52 : 38));
  }
  const clearBursts = (st, x) => { st.bursts = st.bursts.filter(b => Math.abs(b.x - x) > 170); };   // (a new word takes the place of the last burst)
  function punchHit(st, A) {
    const B = st.f[1 - A.id];
    A.hitDone = true;
    const giant = A.pow === 'giant', fx = A.x + A.face * (reachOf(A) - 6), fy = A.y - 21;
    if (B.shield > 0) {
      B.shield = 0; if (B.pow === 'shield') B.pow = null;
      Sfx.play('punchoutShield'); clearBursts(st, B.x); K.pop(st, B.x, B.y - 74, 'SHIELD!', '#9ad8c2', 22);
      K.spark(st, fx, fy, 10, ['#9ad8c2', '#ffffff']);
      B.vx = A.face * 140; A.vx = -A.face * 120; A.punch = Math.max(A.punch, PO.hitT);
      return;
    }
    if (B.block && (B.x - A.x) * B.face < 0) {
      const d = (giant ? PO.giantDmg : PO.dmg) * PO.blockK;
      B.dmg += d; B.vx = A.face * 70; A.vx = -A.face * 150; B.flash = 0.1; A.open = PO.openT; // (whose punch is blocked can't punch again at once: the blocker's chance)
      st.stat.blocks[B.id]++;
      Sfx.play('punchoutBlock'); K.spark(st, fx, fy, 6, ['#bfe6ff', '#ffffff']);
      clearBursts(st, B.x); K.pop(st, B.x, B.y - (st.stat.blocks[B.id] < 4 && !K.quiet(B.id) ? 112 : 74), 'BLOCK!', '#bfe6ff', 18); // (above the hint to hit back)
      return;
    }
    B.dmg += giant ? PO.giantDmg : PO.dmg;
    const kb = Math.min(PO.kbMax, (PO.kb0 + B.dmg * PO.kbK) * (giant ? 1.25 : 1) * st.ar.P.kb);
    B.vx = A.face * kb; B.vy = -(PO.up0 + B.dmg * PO.upK) * (giant ? 1.15 : 1); B.grounded = false;
    B.hurt = PO.stun0 + B.dmg * PO.stunK; B.safe = B.hurt + PO.safeT; B.jumps = 1; B.punch = -1; B.block = false; B.open = 0; B.flash = 0.18; B.face = -A.face;
    st.stat.hits[A.id]++;
    clearBursts(st, fx); st.bursts.push({ x: fx, y: fy, s: st.pops.some(q => q.t < 0.8 && Math.abs(q.x - fx) < 170) ? '' : giant ? 'KA-POW!' : ['POW!', 'BAM!', 'WHAM!', 'BIFF!'][st.stat.hits[A.id] % 4], t: 0, big: giant, rot: (Math.random() - 0.5) * 0.5 });
    if (st.bursts.length > 4) st.bursts.shift();
    Sfx.play(giant ? 'punchoutGiant' : 'punchoutHit');
    K.focusAt(st, fx, fy);
    K.spark(st, fx, fy, giant ? 14 : 8, ['#f3c64c', '#ffffff', K.PCOL[A.id]]);
    const hard = giant || B.dmg > 70; st.stop = hard ? 0.13 : 0.05; Lens.punch(hard ? 0.12 : 0.05); Lens.kick(A.face * (hard ? 14 : 7), -4); st.joyT = Math.max(st.joyT, hard ? 1.4 : 0.6);
    rumble(B.id, 0.3, 0.6, 140);
  }
  /* ---------- the low signal and the wrecking ball ----------
     st.hz = { kind, warn (seconds of warning left), t, dir, hit [per hero], ... }; it hurts whoever is in its way, once */
  const ballAt = (z, u) => { const a = z.dir * -1.12 * Math.cos(Math.PI * u); return { a, x: W / 2 + Math.sin(a) * PO.ballL, y: PO.ballTop + Math.cos(a) * PO.ballL }; };
  function hazard(st, dt) {
    const z = st.hz, kind = st.ar.hz;
    if (!z) {
      if (!kind) return;
      st.hzT -= dt; if (st.hzT > 0) return;
      st.hz = { kind, warn: PO.hzWarn, t: 0, dir: Math.random() < 0.5 ? 1 : -1, hit: [false, false], x: W + 160, y: 0, px: W / 2, py: PO.ballTop, a: 0 }; if (kind === 'ball') Object.assign(st.hz, ballAt(st.hz, 0));
      Sfx.play('cityAlarm'); return;
    }
    if (z.warn > 0) { z.warn -= dt; if (z.warn <= 0) Sfx.play('punchoutSweep'); return; }
    z.t += dt;
    let over = false;
    if (kind === 'signal') { z.x = W + 160 - z.t * PO.sigV; over = z.x < -200; } else { Object.assign(z, ballAt(z, Math.min(1, z.t / PO.ballT))); over = z.t >= PO.ballT; }
    if (st.res == null) for (const F of st.f) {
      if (z.hit[F.id] || F.out) continue;
      const hit = kind === 'signal' ? Math.abs(z.x - F.x) < 54 && F.y - PO.bh < PO.sigY[1] - 4 && F.y > PO.sigY[0] + 4 : Math.hypot(z.x - F.x, z.y - (F.y - 16)) < PO.ballR + 14 && !(F.block && F.grounded);
      if (!hit) { if (kind === 'ball' && F.block && F.grounded && !F.ducked && Math.abs(z.x - F.x) < 30 && Math.abs(z.y - F.y) < 110) { F.ducked = true; K.pop(st, F.x, F.y - 90, 'Phew!', '#ffffff', 20); } continue; }
      z.hit[F.id] = true;
      const d = kind === 'signal' ? -1 : Math.sign(z.dir);
      if (F.shield > 0) { F.shield = 0; if (F.pow === 'shield') F.pow = null; Sfx.play('punchoutShield'); clearBursts(st, F.x); K.pop(st, F.x, F.y - 74, 'SHIELD!', '#9ad8c2', 22); F.vx = d * 160; continue; }
      F.dmg += PO.hzDmg; const kb = Math.min(700, 240 + F.dmg * 2.4); F.vx = d * kb; F.vy = -(220 + F.dmg * 1.5); F.grounded = false; F.hurt = PO.stun0 + F.dmg * PO.stunK; F.safe = F.hurt + PO.safeT; F.jumps = 1; F.punch = -1; F.block = false; F.flash = 0.18;
      st.bursts.push({ x: F.x, y: F.y - 20, s: kind === 'signal' ? 'CLANG!' : 'BOOOM!', t: 0, big: true, rot: -0.15 }); if (st.bursts.length > 4) st.bursts.shift();
      st.stat.bonks[F.id]++; st.stop = 0.12; Lens.punch(0.1); Lens.kick(d * 14, 6); st.joyT = 1.4; Sfx.play('punchoutGiant'); K.focusAt(st, F.x, F.y - 20); rumble(F.id, 0.5, 0.7, 200);
    }
    if (over) { st.hz = null; st.hzT = rnd(...PO.hzNext); for (const F of st.f) F.ducked = false; }
  }
  /* ---------- power-ups ---------- */
  function orbStep(st, dt) {
    const o = st.orb;
    if (!o) {
      st.orbT -= dt;
      if (st.orbT <= 0) {
        // somewhere to land: the roof or a catwalk, not right under someone
        const spots = [{ x0: st.ar.L + 40, x1: st.ar.R - 40, y: PO.GY }, ...st.ar.plats.map(q => ({ x0: q.x0 + 20, x1: q.x1 - 20, y: q.y, q }))];
        let s = spots[Math.floor(Math.random() * spots.length)], x = rnd(s.x0, s.x1);
        for (let k = 0; k < 6 && st.f.some(F => Math.abs(F.x - x) < 60); k++) { s = spots[Math.floor(Math.random() * spots.length)]; x = rnd(s.x0, s.x1); }
        const kind = PKEYS[Math.floor(Math.random() * PKEYS.length)];
        st.orb = { kind, x, y: -30, on: s.q || null, floor: s.y, t: 0, landed: false };
        Sfx.play('punchoutDrop');
      }
      return;
    }
    o.t += dt; if (o.on) { o.x += o.on.mx; o.floor = o.on.y; if (o.landed) o.y = o.floor - 16; }
    if (!o.landed) { o.y += 90 * dt; if (o.y >= o.floor - 16) { o.y = o.floor - 16; o.landed = true; o.lt = 0; } }
    else { o.lt += dt; if (o.lt > PO.powLife) { K.poof(st, o.x, o.y, 8); st.orb = null; st.orbT = rnd(...PO.powNext); return; } }
    for (const F of st.f) {
      if (F.out || Math.abs(F.x - o.x) > 24 || Math.abs((F.y - 13) - o.y) > 30) continue;
      take(st, F, o.kind);
      st.orb = null; st.orbT = rnd(...PO.powNext);
      return;
    }
  }
  function take(st, F, kind) {
    F.pow = kind; F.powT = kind === 'shield' ? PO.shieldT : PO.powT;
    if (kind === 'shield') F.shield = Math.max(F.shield, 1);
    st.stat.pows[F.id]++;
    Sfx.play('punchoutPower');
    st.joyT = Math.max(st.joyT, 0.7); clearBursts(st, F.x); K.pop(st, F.x, F.y - 84, POWERS[kind].name + '!', POWERS[kind].col, 24);
    K.spark(st, F.x, F.y - 14, 12, [POWERS[kind].col, '#ffffff']);
  }
  // where the lens looks: both fighters (and a landed power-up) as close as they fit; wide while something sweeps through
  function view(st) {
    if (!st.f) return { z: 1, x: W / 2, y: H / 2 };
    if (st.res && st.resT > 0.7 && st.win >= 0) { const F = st.f[st.win]; if (!F.out) return { z: 1.75, x: F.x, y: Math.min(F.y - 40, 370) }; }
    const pts = st.f.filter(F => !F.out || st.resT < 0.7).map(F => [clamp(F.x, 40, W - 40), clamp(F.y - 24, 40, 470)]); if (st.orb && st.orb.landed) pts.push([st.orb.x, st.orb.y]);
    if (pts.length && st.f.some(F => !F.out && F.y < 330)) pts.push([pts[0][0], 425]); // (up in the air: keep the floor in the picture)
    if (!pts.length) return { z: 1, x: W / 2, y: H / 2 };
    const live = G.match && G.match.phase === 'live', v = Lens.fit(pts, 1, st.hz ? 1.06 : live ? 1.5 : 1.16, 150, 120); return { z: v.z, x: v.x, y: Math.min(v.y + 14, 350) };
  }
  function mirror(st) { for (const F of st.f) K.place(F.id, clamp(Lens.sx(F.x), 30, W - 30), Math.min(Lens.sy(F.y - 14), H - 30)); }

  /* ---------- what's going on ----------
     plan(st, id): { me, them, dx (them - me), dy, reach, inReach (a punch now would land), facing, theyWind (the other
       hero is starting a punch that would land on me), edge (my distance to the nearest roof end), off (I'm past an end
       of the roof), orb ({ kind, x, y, landed } or null), orbMine (I'm closer to it), danger (my damage is high), lane (something sweeps
       through the ledges now or soon: be on the floor), duck (the ball is about to hit me: hold ▼), hz (st.hz) } */
  function plan(st, id) {
    const A = st.f[id], B = st.f[1 - id];
    const dx = B.x - A.x, dy = B.y - A.y, reach = reachOf(A) + PO.hw;
    const facing = Math.sign(dx || A.face) === A.face;
    const inReach = !B.out && Math.abs(dx) <= reach - 4 && Math.abs(dy) < 30;
    const bReach = reachOf(B) + PO.hw;
    const theyWind = B.punch >= 0 && B.punch < PO.hitT && !B.hitDone && Math.abs(dx) <= bReach + 8 && Math.abs(dy) < 34 && Math.sign(-dx || 1) === B.face;
    const ar = st.ar, edge = Math.min(A.x - ar.L, ar.R - A.x), off = A.x < ar.L + 2 || A.x > ar.R - 2, z = st.hz;
    let lane = false, duck = false;
    if (z && z.kind === 'signal') lane = z.x > A.x - 60;
    else if (z && !z.hit[id] && (z.warn < 0.1)) { const u = z.t / PO.ballT; for (let k = 0; k <= 5 && !duck; k++) { const b = ballAt(z, Math.min(1, u + k * 0.045)); duck = Math.hypot(b.x - A.x, b.y - (A.y - 16)) < PO.ballR + 24; } }
    const o = st.orb;
    const orbMine = !!o && Math.abs(o.x - A.x) + Math.abs(o.y - A.y) * 0.6 < Math.abs(o.x - B.x) + Math.abs(o.y - B.y) * 0.6 + 40;
    return { me: A, them: B, dx, dy, reach, inReach, facing, theyWind, edge, off, orb: o, orbMine, danger: A.dmg > 70, plats: ar.plats, PO: ar.P, lane, duck, hz: z };
  }

  MODES.punchout = {
    plan, PO, ARENAS, POWERS, arena, fighter: (st, F, t) => drawFighter(st, F, t), // (the last two: the preview uses them)
    setup(st, L) {
      for (const row of L.grid) row.fill('.');
      st.stat = { wins: [0, 0], hits: [0, 0], swings: [0, 0], outs: [0, 0], blocks: [0, 0], pows: [0, 0], bonks: [0, 0] };
      st.stats = { helps: 0 };
      st.noHelp = !!this.testNoHelp;
      st.t = 0; st.bursts = [];
      K.fx(st);
    },
    resetRound(n, info) { const st = G.mst; newRound(st, n, info); st.bursts = []; G.particles.length = 0; },
    go() {
      const st = G.mst;
      Sfx.play('punchoutBell');
      const g = st.f.filter(F => F.gold);
      if (g.length) K.goldHelp(st, 'Gold shield for ' + NAMES[g[0].id] + ': the first punch on them just bounces off!');
      else if (st.round === 1) K.msg(st, 'Punch with the action, hold ▼ to block. Knock your rival over the edge!', '#ffffff', 4.2);
      else K.msg(st, { signal: 'Low signals ahead! Get down from the ledges when the lane lights up.', ball: 'Look out for the wrecking ball! Hold ▼ to duck under it.' }[st.ar.hz] || (st.ar.k === 4 ? 'Low gravity! Everyone flies further up here.' : st.ar.k === 1 ? 'The balloons go up and down. Ride along!' : 'Round ' + st.round + '! FIGHT!'), '#ffffff', 3.4);
    },
    step(dt) { tick(G.mst, dt, true); },
    idle(dt) { const st = G.mst; if (st.f) tick(st, dt, false); },
    timeUp() {
      const st = G.mst, [A, B] = st.f;
      const w = Math.abs(A.dmg - B.dmg) <= PO.winBy ? -1 : A.dmg < B.dmg ? 0 : 1;
      if (w >= 0) st.stat.wins[w]++; st.win = w; st.joyT = 9;
      st.res = true;
      return { winner: w, reason: w < 0 ? 'Time! Both just as battered!' : 'Time! ' + NAMES[w] + ' took less damage!' };
    },
    tiebreak() {
      const s = G.mst.stat;
      if (s.hits[0] !== s.hits[1]) return { winner: s.hits[0] > s.hits[1] ? 0 : 1, reason: 'Most punches landed wins the tiebreak!' };
      return -1;
    },
    draw() { const st = G.mst; if (!st.f) return; drawWorld(st); K.hide(st); },
    drawTop() { const st = G.mst; K.unhide(st); if (st.f) drawTop(st); },
    hud() { const st = G.mst; if (st.f && G.match) hud(st); },
    matchCard() { if (G.mst.f) Art.card(G.match, G.mst); },
    motes() { K.motes(); },
    // every arena for the painters in the background (js/painters.js), one after the other: they paint the next one while a round is on
    pictureRoom() { const st = G.mst; return st && st.round ? st.round - 1 : 0; },
    pictures() {
      const st = G.mst, was = G.mode, M = G.match || {}, phase = M.phase; Backdrop.get(Loading.scenery(G.level.def));
      const look = o => { const keep = Object.assign({}, st); Object.assign(st, o); Lens.cut(1, W / 2, H / 2); for (const h of ['draw', 'drawTop', 'hud', 'matchCard']) { ctx.save(); try { this[h](); } catch (e) { console.warn('painter: 32-4, ' + h + ': ' + e.message); } ctx.restore(); } for (const q in st) if (!(q in keep)) delete st[q]; Object.assign(st, keep); };
      for (let n = 1; n <= ARENAS.length; n++) {
        this.resetRound(n, { wins: [0, 0] }); G.mode = 'play'; const kinds = Object.keys(POWERS), hz = o => Object.assign({ kind: st.ar.hz, warn: 0, t: 0.6, dir: 1, hit: [false, false], x: W / 2, y: 300, px: W / 2, py: PO.ballTop, a: 0 }, o);
        for (const ph of ['ready', 'count', 'live']) { M.phase = ph; for (let i = 0; i < (ph === 'live' ? 40 : 2); i++) look({ wt: i * 1.7, t: i * 1.7, joyT: i % 2 }); }
        for (const kind of kinds) for (const landed of [true, false]) look({ orb: { kind, x: 300, y: 300, on: null, floor: 440, t: 1, lt: 0, landed }, f: st.f.map(F => Object.assign({}, F, { pow: kind, shield: 1, block: landed, punch: landed ? -1 : PO.windT + 0.01 })) });
        if (st.ar.hz) { look({ hz: hz({ warn: 0.5 }) }); look({ hz: hz({}) }); }
      }
      M.phase = phase; G.mode = was; this.resetRound(1, { wins: [0, 0] });
    },
    printPage() { const st = G.mst; if (!st.f) return; K.page(); if (st.res && st.resT > 1.5 && st.shotOf !== st.round) { st.shotOf = st.round; const c = st.shot || (st.shot = document.createElement('canvas')); c.width = 960; c.height = 540; c.getContext('2d').drawImage(canvas, 0, 0, canvas.width, canvas.height, 0, 0, 960, 540); } },
    stats() {
      const st = G.mst, s = st.stat;
      if (!s) return [];
      const out = [
        { label: 'Rounds won', values: (G.match ? G.match.wins : s.wins).slice() },
        { label: 'Punches landed', values: s.hits.slice() },
        { label: 'Punches blocked', values: s.blocks.slice() },
        { label: 'Power-ups grabbed', values: s.pows.slice() },
      ];
      const h = s.hits;
      out.push(h[0] === h[1] ? '★ ' + (h[0] + h[1]) + ' punches landed. What a brawl!' : '★ Hardest hitter: ' + NAMES[h[0] > h[1] ? 0 : 1] + ' (' + Math.max(h[0], h[1]) + ' punches landed)');
      const hl = K.helpLine(st.stats ? st.stats.helps : 0);
      if (hl) out.push(hl);
      return out;
    },
    test: { take },
  };

  /* ---------- drawing (the arenas are HEROCITY.punchArt's) ---------- */
  const INK = K.INK;
  function drawWorld(st) {
    const t = st.wt, ar = st.ar, z = st.hz, joy = st.joyT > 0, low = z && z.kind === 'signal';
    ctx.save(); Lens.apply();
    Art.back(ar.k, t); Art.crowd(ar, t, joy);
    if (low) { Art.lane(PO.sigY[0], PO.sigY[1], t); if (z.warn <= 0) Art.gantry(z.x, PO.sigY[0]); }
    for (const q of ar.plats) if (q.kind === 'sign') Art.plat(q, ar, t, joy);
    Art.floor(ar, t);
    for (const q of ar.plats) if (q.kind !== 'sign') Art.plat(q, ar, t, joy);
    if (z && z.kind === 'ball' && (z.warn > 0 || z.t < 0.3)) Art.shadow(W / 2, PO.GY, t);
    if (st.orb) drawOrb(st.orb, t);
    // comic bursts, big, above the punch and behind the fighters (so the heroes always show)
    const V = Lens.view();                                                      // (a burst at the top of the picture goes off under the punch)
    for (const b of st.bursts) {
      const u = b.t / 0.6; if (u >= 1 || !b.s) continue;                          // (no star without a word)
      ctx.globalAlpha = clamp((1 - u) / 0.3, 0, 1); K.comic(clamp(b.x, V.x + 90, V.x + V.w - 90), b.y - 62 < V.y + 110 ? b.y + 74 + u * 16 : b.y - 62 - u * 16, b.s, (b.big ? 0.86 : 0.62) * (1 + 0.3 * Math.max(0, 1 - b.t / 0.08)), b.rot); ctx.globalAlpha = 1;
    }
    for (const F of st.f) drawFighter(st, F, t);
    if (low && z.warn <= 0) Art.signal(z.x, PO.sigY[0], PO.sigY[1], t);
    if (z && z.kind === 'ball' && z.warn <= 0) Art.ball(z, t);
    K.drawParts(st, 0); Art.front(ar.k, t);
    ctx.restore();
  }
  function drawOrb(o, t) {
    const P = POWERS[o.kind], fade = o.landed && o.lt > PO.powLife - 2 ? (Math.sin(t * 20) > 0 ? 1 : 0.35) : 1;
    ctx.globalAlpha = fade; Art.orb(o.kind, o.x, o.landed ? o.y - 5 + Math.sin(t * 4) * 3 : o.y - 5, P.col, t, !o.landed, () => powIcon(o.kind, 0, 0, 1.15, 0), o.landed ? o.floor : null); ctx.globalAlpha = 1;
  }
  // a small inked picture of each power, centred at x, y
  function powIcon(kind, x, y, s, t) {
    const P = POWERS[kind];
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.lineJoin = 'round';
    if (kind === 'speed') { ctx.beginPath(); ctx.moveTo(2, -9); ctx.lineTo(-5, 1); ctx.lineTo(0, 1); ctx.lineTo(-2, 9); ctx.lineTo(5, -1); ctx.lineTo(0, -1); ctx.closePath(); K.inkFill(P.col, 1.4); }
    else if (kind === 'fly') { const f = Math.sin(t * 10) * 2; ctx.beginPath(); ctx.moveTo(0, 2); ctx.quadraticCurveTo(-6, -8 - f, -10, -2); ctx.quadraticCurveTo(-6, 0, 0, 4); ctx.quadraticCurveTo(6, 0, 10, -2); ctx.quadraticCurveTo(6, -8 - f, 0, 2); K.inkFill(P.col, 1.4); }
    else if (kind === 'shield') { ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(7, -6); ctx.lineTo(6, 3); ctx.lineTo(0, 9); ctx.lineTo(-6, 3); ctx.lineTo(-7, -6); ctx.closePath(); K.inkFill(P.col, 1.4); ctx.fillStyle = '#ffffff'; ctx.fillRect(-3.5, -5, 2.5, 6); }
    else { ctx.beginPath(); rr(-7, -6, 13, 12, 4); K.inkFill(P.col, 1.4); ctx.fillStyle = INK; for (let k = 0; k < 3; k++) ctx.fillRect(-4 + k * 4, -6, 1.2, 5); }
    ctx.restore();
  }
  function drawFighter(st, F0, t) {
    // (painted at 0, 0 in the hero's own size, then HS times as big)
    const F = Object.assign({}, F0, { x: 0, y: 0 }), won = st.res && st.win === F.id && F.hurt <= 0 && F.grounded, far = reachOf(F) / HS + 5, f = F.face, giant = F.pow === 'giant', fly = F.pow === 'fly' && !F.grounded && !F.out;
    if (F.grounded && !F.out) { ctx.fillStyle = 'rgba(20,18,28,0.45)'; ctx.beginPath(); ctx.ellipse(F0.x, F0.y + 1, 21, 4.4, 0, 0, TAU); ctx.fill(); }
    ctx.save(); ctx.translate(F0.x, F0.y - (won ? Math.abs(Math.sin(t * 8)) * 16 : 0)); ctx.scale(HS, HS);
    const P = F.pow ? POWERS[F.pow] : null;
    if (F.pow === 'speed' && Math.abs(F.vx) > 120 && !F.out) K.speedLines(0, -6, Math.sign(F.vx), t);
    if (fly) for (let k = 0; k < 4; k++) { const u = (t * 3 + k / 4) % 1; ctx.globalAlpha = 1 - u; circle(Math.sin(t * 23 + k * 2) * 3 - F.vx * 0.02 * u, 3 + u * 26, 5.5 - u * 3.4); K.inkFill('#f6efdc', 1.2); } ctx.globalAlpha = 1;
    // the gloves: up in front of the chest, high when blocking, straight out when punching; running and falling they swing by themselves
    const pv = F.punch >= 0 ? F.punch : -1, ext = pv < 0 ? 0 : pv < PO.windT ? -0.5 * (pv / PO.windT) : pv < PO.hitT ? 1 : Math.max(0, 1 - (pv - PO.hitT) / 0.12), b1 = Math.sin(t * 7 + F.id * 2) * 1.2, b2 = Math.cos(t * 7 + F.id * 2) * 1.2, run = F.grounded && Math.abs(F.vx) > 40, big = giant ? 1.75 : 1;
    let near = null, off = null; if (F.block) { near = [f * 11.5, -13]; off = [f * 15.5, -20]; } else if (F.open > 0.08 && F.hurt <= 0) { near = [-f * 9, -23 + b1]; off = [f * 6, -27 + b2]; } else if (pv >= 0) { near = [f * (13 + (ext > 0 ? ext * (far - 19) : ext * 16)), -10 - Math.max(0, ext) * 1.5]; off = [f * 11, -18]; } else if (fly) { near = [f * 19, -20 + b1]; off = [-f * 13, -7 + b2]; } else if (F.hurt <= 0 && !run && F.grounded) { near = [f * 12, -7.5 + b1]; off = [f * 17.5, -19.5 + b2]; }
    const hands = near && !won ? (f > 0 ? [off, near] : [near, off]) : null, hot = pv >= PO.windT && pv < PO.hitT + 0.04;
    const rot = F.hurt > 0 ? f * -0.35 * Math.min(1, F.hurt * 4) : F.open > 0 ? f * -0.26 * Math.min(1, F.open * 5) : hot ? f * 0.14 : ext < 0 ? f * 0.2 * ext : fly ? clamp(F.vx / 700, -0.4, 0.4) : 0, sy = F.block ? 0.88 : F.sq > 0 ? 1 - F.sq * 0.18 : 1;
    if ((F.flash > 0 && Math.sin(t * 60) > 0) || (F.safe > 0 && F.hurt <= 0 && Math.sin(t * 40) > 0)) ctx.globalAlpha = 0.55;
    if (hot) Art.smear(f * 8, f * (far - 8), -17, giant ? 12 : 7);
    K.suit(F.id, 0, 0, { face: f, rot, sy, kit: 'champ', vx: F.grounded ? F.vx : 0, vy: F.vy, air: !F.grounded, capeV: clamp(Math.abs(F.vx) / 300 + (F.grounded ? 0 : 0.4), 0, 1), stun: F.hurt > 0.12, arms: won ? 'up' : null, hands, fist: f > 0 ? [big, big * (ext > 0 ? 1.12 : 1)] : [big * (ext > 0 ? 1.12 : 1), big], mood: won ? 'happy' : F.hurt > 0 ? null : F.block || pv >= 0 ? 'fierce' : null, glow: P ? P.col : F.gold && F.shield ? '#efbd48' : null });
    ctx.globalAlpha = 1;
    if (hot && giant) { K.star(f * (far + 9), -17, 13, 5, t * 6); K.inkFill('#f3c64c', 1.5); } // impact star
    if (F.block) { ctx.lineCap = 'round'; for (const [c, w, r] of [[INK, 5.4, 25], ['#d6eceb', 2.8, 25], [INK, 1.4, 30]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); const e = r > 28 ? 0.5 : 0.86; ctx.arc(0, -15, r, f > 0 ? -e : Math.PI - e, f > 0 ? e : Math.PI + e); ctx.stroke(); } ctx.lineCap = 'butt'; }
    if (F.shield > 0) Art.bubble(0, -15, 28, F.shield === 2 && F.pow !== 'shield' ? '#efbd48' : '#7cc4b4', t);
    ctx.restore();
  }
  function drawTop(st) {
    st.keepOff = G.match && (G.match.phase === 'end' || G.match.phase === 'over') ? [{ x: W / 2, y: 214, w: 740, h: 190 }] : null; // (no sound word behind the result's panel)
    K.drawPops(st, 0, 0);
    K.drawWords(st, 0, 0, st.f.filter(F => !F.out)); // (these two work out their place on the screen by themselves)
    const z = st.hz; // the warnings, at the edge something comes from
    if (z && z.warn > 0) Art.warn(z.kind === 'signal' ? W - 60 : z.dir > 0 ? 60 : W - 60, clamp(Lens.sy(z.kind === 'signal' ? (PO.sigY[0] + PO.sigY[1]) / 2 : 250), 120, H - 150), st.wt);
    // off-screen arrows for anyone above the top of the screen
    for (const F of st.f) if (Lens.sy(F.y) < 10 && !F.out) { const x = Lens.sx(F.x); ctx.beginPath(); ctx.moveTo(x, 8); ctx.lineTo(x - 10, 26); ctx.lineTo(x + 10, 26); ctx.closePath(); K.inkFill(K.PCOL[F.id], 2.4); }
  }

  /* ---------- HUD ---------- */
  function hud(st) {
    const big = hudBig(), z = big ? 1.25 : 1, live = G.match && G.match.phase === 'live';
    // the last round's picture slides away like a turned page
    if (st.shot && st.shotOf === st.round - 1 && st.t < 0.75) { const u = st.t / 0.75, e = u * u; ctx.save(); ctx.translate(W / 2 - e * (W + 260), H / 2 + e * 60); ctx.rotate(-e * 0.35); ctx.fillStyle = INK; ctx.fillRect(-W / 2 + 14, -H / 2 + 14, W, H); ctx.drawImage(st.shot, -W / 2, -H / 2, W, H); ctx.strokeStyle = K.PAPER; ctx.lineWidth = 12; ctx.strokeRect(-W / 2, -H / 2, W, H); ctx.restore(); }
    K.pills(st); Art.board(G.match);
    K.drawMsg(st, st.msg, W - 14);
    const P = K.prompter(st);
    // a cream damage card for each hero along the bottom, with a portrait
    for (const F of st.f) {
      const w = 180 * z, h = 54 * z, x = F.id ? W - 16 - w : 16, y = H - 14 - h, q = 44 * z;
      K.card(x, y, w, h, K.PAPER);
      ctx.save(); rr(x, y, w, h, 3); ctx.clip(); ctx.fillStyle = K.PLATE[F.id]; ctx.fillRect(x, y, w, 20 * z); ctx.fillStyle = INK; ctx.fillRect(x, y + 20 * z - 1, w, 2.5); ctx.restore();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5; rr(x, y, w, h, 3); ctx.stroke();
      const nx = F.id ? x + 12 * z : x + q + 14 * z, dx = F.id ? x + w - q - 14 * z : x + q + 14 * z;
      let nfs = 17 * z; const name = (NAMES[F.id] + (K.quiet(F.id) ? ' (computer)' : '')).toUpperCase();
      ctx.font = K.disp(nfs); while (nfs > 9 && ctx.measureText(name).width > w - q - 30 * z) { nfs -= 0.5; ctx.font = K.disp(nfs); }
      K.word(name, nx, y + 11 * z, nfs, '#ffffff', { align: 'left', lw: 3 });
      K.portrait(F.id, F.id ? x + w - q - 6 : x + 6, y - q * 0.4, q, 'champ', F.id ? 0.06 : -0.06);
      const d = Math.round(F.dmg), col = d < 40 ? INK : d < 80 ? '#e08a00' : '#c8322e';
      const shake = F.flash > 0 ? (Math.random() - 0.5) * 4 : 0;
      K.word(d + '%', (F.id ? dx - 4 : dx) + shake, y + 37 * z, 26 * z, d < 40 ? '#ffffff' : col, { align: F.id ? 'right' : 'left', lw: 4.5, shadow: 2 });
      if (F.pow) {
        const Pw = POWERS[F.pow], px = F.id ? x + 30 * z : x + w - 30 * z, py = y + h / 2 + 8 * z, r = 14 * z;
        circle(px, py, r); K.inkFill('#26304a', 2);
        ctx.strokeStyle = Pw.col; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(px, py, r - 3, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(F.powT / (F.pow === 'shield' ? PO.shieldT : PO.powT), 0, 1)); ctx.stroke();
        powIcon(F.pow, px, py, z * 0.85, G.clock || 0);
        ctx.font = K.body(12 * z, true); const tw = ctx.measureText(Pw.name).width + 16 * z, tx = F.id ? x : x + w - tw; K.box(tx, y - 25 * z, tw, 21 * z, Pw.col, { sh: 2, lw: 2 });
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.fillText(Pw.name, tx + tw / 2, y - 14 * z);
      } else if (F.shield === 2) { ctx.font = K.body(12 * z, true); const tw = 118 * z, tx = F.id ? x : x + w - tw; K.box(tx, y - 25 * z, tw, 21 * z, '#efbd48', { sh: 2, lw: 2 }); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.fillText('★ GOLD SHIELD', tx + tw / 2, y - 14 * z); }
      // a prompt balloon over a person's head: punching and blocking until they have got the hang of it, dangers always
      if (live && !K.quiet(F.id) && !F.out) {
        const pl = plan(st, F.id), quiet = st.bursts.some(b => b.t < 0.45) || st.pops.some(q => q.t < 0.45 && Math.abs(q.x - F.x) < 120); // (not over a burst or a word that has just come up)
        let s = null, pulse = false;
        if (pl.off && !F.grounded) { s = 'Jump back! ' + K.key(F.id, 'up') + ' ' + K.key(F.id, 'up'); pulse = true; for (const b of st.bursts) if (b.t > 0.2 && Math.abs(b.x - F.x) < 190) b.s = ''; }
        else if (pl.duck && F.grounded) { s = 'Duck! Hold ' + K.key(F.id, 'down'); pulse = true; }
        else if (pl.lane && F.y < PO.GY - 20) { s = 'Get down!'; pulse = true; }
        else if (st.f[1 - F.id].open > 0.1 && pl.inReach && st.stat.blocks[F.id] < 4) { s = 'Now hit back! ' + K.key(F.id, 'act'); pulse = true; }
        else if (quiet) s = null;
        else if (pl.theyWind && !F.block && st.stat.blocks[F.id] < 2) { s = 'Block! Hold ' + K.key(F.id, 'down'); pulse = true; }
        else if (pl.inReach && pl.facing && F.punch < 0 && st.stat.hits[F.id] < 4) s = 'Punch! ' + K.key(F.id, 'act');
        else if (st.orb && st.orb.landed && pl.orbMine) s = 'Grab the power!';
        P.say(F.id, s, clamp(Lens.sx(F.x), 80, W - 80), Math.min(Lens.sy(F.y - 58), H - 110), null, pulse, Lens.sx(F.x));
      }
    }
  }

  /* ---------- sounds ---------- */
  Sfx.extra.punchoutSwing = function (id) { this.tone(id ? 260 : 300, 0.06, 'triangle', 0.015, id ? 520 : 600); };
  Sfx.extra.punchoutHit = function () { this.tone(180, 0.12, 'square', 0.05, 60); this.tone(900, 0.04, 'triangle', 0.03, 400); };
  Sfx.extra.punchoutGiant = function () { this.tone(120, 0.22, 'square', 0.06, 40); this.tone(700, 0.08, 'triangle', 0.04, 200); };
  Sfx.extra.punchoutBlock = function () { this.tone(1200, 0.06, 'triangle', 0.03, 900); this.tone(600, 0.05, 'square', 0.015); };
  Sfx.extra.punchoutShield = function () { this.tone(1600, 0.1, 'sine', 0.04, 2400); this.tone(800, 0.15, 'triangle', 0.03, 400, 0.05); };
  Sfx.extra.punchoutJump = function (id) { this.tone(id ? 420 : 470, 0.07, 'sine', 0.02, id ? 640 : 700); };
  Sfx.extra.punchoutJump2 = function (id) { this.tone(id ? 560 : 620, 0.07, 'sine', 0.02, id ? 840 : 900); };
  Sfx.extra.punchoutSweep = function () { this.tone(140, 0.7, 'sawtooth', 0.03, 420); this.tone(70, 0.6, 'triangle', 0.06, 160); };
  Sfx.extra.punchoutDrop = function () { this.tone(880, 0.1, 'sine', 0.025, 660); this.tone(660, 0.12, 'sine', 0.02, 880, 0.1); };
  Sfx.extra.punchoutPower = function () { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.08, 'triangle', 0.04, null, i * 0.05)); };
  Sfx.extra.punchoutGrab = function (id) { this.tone(id ? 300 : 340, 0.08, 'square', 0.02, id ? 500 : 560); };
  Sfx.extra.punchoutFade = function () { this.tone(700, 0.12, 'sine', 0.02, 350); };
  Sfx.extra.punchoutKO = function () { this.tone(500, 0.5, 'sawtooth', 0.04, 80); [784, 1047, 1319].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.04, null, 0.35 + i * 0.09)); };
  Sfx.extra.punchoutBell = function () { [0, 0.14].forEach(d => { this.tone(1320, 0.3, 'sine', 0.05, 1300, d); this.tone(1980, 0.2, 'sine', 0.02, null, d); }); };

  /* ---------- the level ---------- */
  HEROCITY.defs.punchout = {
    name: 'Power Punch Showdown', world: 31, kind: 'versus', loadScene: 'w32dusk', painted: true, mode: 'punchout', ownStep: true, ownPills: true, ownMatchHUD: true,
    match: { bestOf: 5, roundTime: PO.roundTime },
    act: { label: 'punch' },
    tagLift: 30,
    legend: {
      pip: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>S</kbd> block',
      bo: '<kbd>←</kbd><kbd>→</kbd> run <kbd>↑</kbd> jump <kbd>↓</kbd> block',
      pad: 'stick runs, down blocks, <span data-glyph="a"></span> jumps,',
    },
    tip: 'Punch with the action. Hold ▼ to block, then hit back at once: they are wide open. Jump twice to get back up. Grab the power-ups! Knock your rival over the edge to win the round. Every round is somewhere new.',
    switches: {}, signs: [],
    map: K.stubMap(),
  };
})();
