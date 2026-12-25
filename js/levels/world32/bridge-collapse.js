/* Pip & Bo - Level 32-2 Bridge Collapse (team, World 32 Superhero City). */
'use strict';

/* ===== 32-2 Bridge Collapse (mode 'bridge', team, scrolls right, Gavyn's pick; rebuilt Dec 2026) =====
   Gavyn's pick: "one hero stretches like rubber to hold the gaps closed while the other carries buses across."
   One giant bridge in four panels of a comic page (K.book): the traffic jam at noon, the shipping lane at sunset, a storm at
   night and the morning after, each with a bus of its own to carry (city bus, zoo bus, double-decker, brass band). The
   pictures are in bridge-art.js (HEROCITY.bridgeArt). The mode owns the tick, the camera and the picture (def.ownStep +
   ownHUD + noFalls); the engine grid is only spawns. World px, the road is at S.deck. A Lens leans in on the heroes (paint only).
   PIP, THE STRETCHY HERO, all level long: stands at the edge of a gap and HOLDS the action ('stretch'): the body stretches
     across and grabs the far side, a rubbery bridge the strong hero can walk over (it sags under the bus). Let go when
     nobody is on it to snap across to the side the strong hero is on ("Boing!"). A stretch STRAINS (a meter fills, faster for
     wide gaps and much faster with the bus on it): full = "SNAP!" and anyone on it falls. Letting go with someone on it
     gives half a second to grab again.
   BO, THE STRONG HERO, all level long: walks to the bus and taps the action ('lift') to lift it overhead, taps again to set
     it down. With the bus up Bo walks slowly and can't jump.
   LIVE WIRES (part 3 on): snapped cables lash down on the road every few seconds (a red mark glows first). A zap stuns Bo and
     drops the bus. Rubber doesn't mind electricity: Pip stands under a wire and HOLDS the action to grab it and keep it
     aside while Bo walks past.
   CRACKED SLABS crumble 2.2 s after someone steps on them (they leave a gap Pip can hold).
   FALLING: a rubber arm shoots down and catches them ("Gotcha!"), back to the last safe road (a Slip).
   THE COLLAPSE (part 4, st.front): the bridge falls down behind them from the left. It creeps up when they are slow and never
     runs away with them; caught = "Gotcha!" (a Slip), thrown ahead of it.
   THE SLINGSHOT (st.state 'sling', end of part 4): the last gap is too wide even for rubber. Pip wraps round the two last
     posts and HOLDS; Bo walks back (◀) with the bus in the rubber until it is tight; Pip lets go, and everybody flies. In
     the air ▲ ▼ steer the bus to the badges. It can't go wrong: a slack rubber only springs back.
   HERO BADGES hang over the gaps and up high (catch them as you cross or with a jump), and S.flyStars in the air.
   A part ends when the bus is set down (or carried) past the gate at its end, with both heroes there.
   GOLD HELP (only while both are playing, announced, counted): 3 slips or zaps in a part = a gold steel cable: the
     stretch never strains or snaps for the rest of the part.
   IDLE: no person presses anything for 12 s: "Taking a break", the bridge waits and the clock stops.
   MEDAL goals (MODES.bridge.medals, js/medals.js): Gold <= S.goldT with <= 2 slips+zaps and >= 70% of the badges;
   Silver <= S.silverT with <= 8.
   MODES.bridge.plan(st) says what each job should do now (the prompts and the computer brain read it).
   Everything lives inside this block; sounds are Sfx.extra.bridge*. */
(() => {
  const K = HEROCITY, B = K.bridgeArt, TAU = Math.PI * 2, INK = K.INK, HS = 1.5; // (HS: how much bigger the heroes are drawn than they are)
  const S = {
    deck: 400, runV: 265, carryV: 180, acc: 2300, jumpV: 520, g: 1800, maxFall: 1000, bw: 22, bh: 26,
    edgeR: 32, maxSpan: 300, strainT: 7, liftR: 56, busW: 124, busH: 54, crumbleT: 2.2, wireIdle: 2.3, wireWarn: 1.05,
    wireHit: 0.4, wireW: 46, zapT: 0.9, graceT: 0.5, rescueT: 1.0, leash: 560, badgeR: 24, idleWait: 12, wireR: 44, wirePatience: 5,
    cheerGap: 52, frontV: 125, frontGap: 190, slBack: 210, slMin: 0.6, flyT: 3.6, flyH: 190, flyGap: 1500, flyStars: 12, goldT: 145, silverT: 240,
  };
  const GY = S.deck;

  /* ---------- the course ----------
     tokens (left to right): 'r300' solid deck; 'g180' a gap; 'c160' a cracked slab (crumbles); 'w' a live wire over the
     next 46 px of deck (it needs solid deck under it); 'b' the bus starts here; 'd' a badge just above the deck here,
     'd100' one 100 px up (the most a jump reaches); 'G' a badge in the middle of the next gap (only reachable by crossing it). */
  function compile(def) {
    const c = { segs: [], wires: [], badges: [], busX: 160, endX: 0 };
    let x = 0, pendG = 0;
    for (const tok of def.course) {
      const k = tok[0], a = tok.slice(1).split(':').map(Number);
      if (k === 'r') { c.segs.push({ x0: x, x1: x + a[0], crack: false }); x += a[0]; }
      else if (k === 'c') { c.segs.push({ x0: x, x1: x + a[0], crack: true, t: 0, gone: false, fall: 0 }); x += a[0]; }
      else if (k === 'g') { if (pendG) { c.badges.push({ x: x + a[0] / 2, y: GY - 40, got: false }); pendG = 0; } x += a[0]; }
      else if (k === 'w') c.wires.push({ x: x - 23 - 40, t: K.hash(x) * 3, ph: 'idle' });
      else if (k === 'b') c.busX = x - 120;
      // (a high badge is never higher than a plain jump reaches: 100 px)
      else if (k === 'd') c.badges.push({ x: x - 20, y: GY - Math.min(a[0] || 40, 100), got: false });
      else if (k === 'G') pendG = 1;
    }
    c.endX = x - 160;
    if (!def.fall) c.segs[c.segs.length - 1].x1 += 330; // (the road goes on through the gate and out of the picture)
    return c;
  }
  const solidSegs = st => st.c.segs.filter(s => !s.gone && s.x1 > st.front + 30);
  const segAt = (st, x) => st.c.segs.find(s => !s.gone && x >= Math.max(s.x0 - 6, st.front) && x <= s.x1 + 6) || null;
  // the gaps between solid deck, as { a, b } (a = right end of the deck before it)
  function gaps(st) {
    const s = solidSegs(st), out = [];
    for (let i = 0; i < s.length - 1; i++) if (s[i + 1].x0 - s[i].x1 > 1) out.push({ a: s[i].x1, b: s[i + 1].x0 });
    return out;
  }

  /* ---------- a stretch (one room) ---------- */
  const newRunner = (id, job, x) => ({ id, job, x, y: GY, vx: 0, vy: 0, face: 1, grounded: true, st: 'run', t: 0, stun: 0, sq: 0, safeX: x, onSpan: false, rx0: 0, ry0: 0, rt: 0 });
  function room(st, L, k) {
    const def = L.def;
    st.k = k; st.str = 0; st.lift = 1; st.title = def.title || '';
    st.c = compile(def); st.front = -1e6; st.frontHold = 0; st.lumps = []; st.edge = def.fall ? st.c.endX + 160 : 0; st.wwait = 0; st.sl = null;
    st.run = [0, 1].map(id => newRunner(id, id === st.str ? 'str' : 'lift', id === st.str ? 230 : 120));
    st.bus = { x: st.c.busX, y: GY, held: false, sq: 0, wob: 0 };
    st.span = null; st.strain = 0; st.gold = false;
    st.state = 'go'; st.endT = 0; st.party = false; st.cleared = false; st.lastRoom = false;
    st.rc = { bad: 0 }; st.segStart = G.time; st.clock = st.clock || 0; st.lift0 = st.stats.lifts;
    st.cam = { x: 0 }; st.narrT = 0; st.joy = 0;
    if (def.fall) for (let q = 0; q < S.flyStars; q++) { const u = 0.1 + 0.8 * q / (S.flyStars - 1); st.c.badges.push({ fly: u, oy: Math.sin(q * 1.15 + 0.4) * 46, x: 0, y: -999, got: false }); }
    K.fx(st); labels(st); cam(st, 9); const v = view(st); Lens.cut(v.z, v.x, v.y); mirror(st);
  }
  function labels(st) { const w = []; w[st.str] = 'stretch'; w[st.lift] = 'lift'; K.actLabels(w, 'lift'); }

  /* ---------- the tick ---------- */
  function tick(st, dt) {
    if (!st.c) return;
    if (K.book.turning(st, dt)) { G.time -= dt; for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; } return; }
    K.track(st);
    st.waiting = (st.state === 'go' || st.state === 'sling' && st.sl.ph === 'aim') && K.idle(st, dt, S.idleWait);
    const live = !st.waiting && st.state === 'go';
    st.clock += dt; st.narrT += dt;
    if (live) { wires(st, dt); crumble(st, dt); frontStep(st, dt); }
    if (st.state === 'sling' && !st.waiting) slingStep(st, dt);
    else if (st.state !== 'end' || !st.sl) for (const r of st.run) runner(st, r, dt, live);
    for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; }
    if (live) { spanStep(st, dt); badges(st); leash(st, dt); goal(st); }
    else if (st.span && st.state !== 'go') st.span = null;
    busStep(st, dt);
    if (st.state === 'end') endStep(st, dt);
    for (const q of st.lumps) { q.t += dt; q.vy += 900 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; if (q.y > GY + 200 && !q.wet) { q.wet = true; for (let n = 0; n < 4; n++) K.part(st, q.x, GY + 90, (Math.random() - 0.5) * 120, -140 - Math.random() * 160, 0.7, '#ffffff', 4, 700, 'dust'); } }
    if (st.lumps.length) st.lumps = st.lumps.filter(q => q.y < H + 160);
    cam(st, dt); { const v = view(st); Lens.to(dt, v.z, v.x, v.y, st.state === 'sling' ? 3 : 2.2); }
    // low thunder in the storm
    if (st.k === 2 && Math.floor(st.clock * 0.45 - 0.18) !== Math.floor((st.clock - dt) * 0.45 - 0.18)) { Sfx.play('bridgeThunder'); K.sound(st, st.cam.x + W * 0.7, 150, 'RRRUMBLE', { size: 22, c1: '#ffffff', c2: '#86bccc', rot: 0.05, life: 1 }); }
    K.tickFx(st, dt);
    mirror(st);
  }
  // part 4: the bridge comes down behind them. Fast when it is far behind, a creep when it is close
  function frontStep(st, dt) {
    if (!G.level.def.fall) return;
    if (st.front < -1e5) { if (st.stats.lifts > st.lift0) { st.front = -260; Sfx.play('bridgeCollapse'); K.sound(st, st.cam.x + 160, GY - 130, 'CRRRASH!', { size: 40 }); K.msg(st, 'The bridge is falling down behind you! Keep moving!', '#f3d68c', 3.4); } return; }
    if (st.frontHold > 0) { st.frontHold -= dt; return; }
    const back = Math.min(st.bus.x - 60, st.run[0].x, st.run[1].x), v = clamp((back - st.front - S.frontGap) * 0.7, 14, S.frontV), was = st.front;
    st.front = Math.min(st.front + v * dt, st.span ? st.span.a - 40 : 1e9, st.edge - 330);
    if (Math.floor(st.front / 30) !== Math.floor(was / 30) && st.front > st.cam.x - 60) {
      const s = st.c.segs.find(q => !q.gone && st.front >= q.x0 && st.front <= q.x1);
      if (s) { st.lumps.push({ x: st.front, y: GY, vx: -20 - Math.random() * 40, vy: -40 - Math.random() * 90, r: 0, vr: (Math.random() - 0.7) * 5, t: 0, q: Math.random() }); if (Math.random() < 0.4) Sfx.play('bridgeCrack'); G.shake = Math.max(G.shake || 0, 0.12); }
    }
    for (const r of st.run) if (r.st === 'run' && r.x < st.front + 12) { r.safeX = safeAhead(st, st.front + 130); st.frontHold = 2.2; if (r.job === 'lift' && st.bus.held) { r.y = GY + 1; } fell(st, r); }
    if (!st.bus.held && st.bus.x - 50 < st.front) { st.bus.x = safeAhead(st, st.front + 170); st.frontHold = 2.2; st.stats.slips++; st.rc.bad++; K.pop(st, st.bus.x, GY - 120, 'Saved the bus!', K.PCOL[st.str], 24); }
  }
  // solid, uncracked road at x or a bit further on
  function safeAhead(st, x) { for (let d = 0; d < 700; d += 10) { const a = segAt(st, x + d - 40), b = segAt(st, x + d + 40); if (a && a === b && !a.crack) return x + d; } return x; }
  // the wire in the strong hero's way before the next gap, if the stretchy hero can walk to it
  const wc = w => w.x + S.wireW / 2;
  function wireFor(st, gs, Gp) {
    const T = st.run[st.lift], Y = st.run[st.str]; if (!st.bus.held) return null;
    const w = st.c.wires.find(q => wc(q) > T.x - 50 && wc(q) > st.front + 60 && (!Gp || wc(q) < Gp.a)); if (!w) return null;
    const a = Math.min(Y.x, wc(w)), b = Math.max(Y.x, wc(w)); return gs.some(g => g.a > a && g.b < b) || Y.st === 'span' || Y.st === 'boing' ? null : w;
  }
  function wires(st, dt) {
    { const T = st.run[st.lift], n = st.c.wires.find(q => wc(q) > T.x); if (n !== st.wnext) { st.wnext = n; st.wwait = 0; } if (n && n.ph !== 'held' && st.bus.held && wc(n) - T.x < 110) st.wwait += dt; }
    for (const w of st.c.wires) {
      if (w.ph === 'held') continue;
      w.t += dt;
      if (w.ph === 'idle' && w.t >= S.wireIdle) { w.ph = 'warn'; w.t = 0; Sfx.play('bridgeCrackle'); }
      else if (w.ph === 'warn' && w.t >= S.wireWarn) { w.ph = 'hit'; w.t = 0; Sfx.play('cityZap'); K.sound(st, w.x + 140, GY - 120, 'ZZZAP!', { size: 24, c1: '#ffffff', c2: '#86bccc' }); }
      else if (w.ph === 'hit' && w.t >= S.wireHit) { w.ph = 'idle'; w.t = 0; }
      if (w.ph === 'hit') {
        for (const r of st.run) {
          if (r.stun > 0 || r.st === 'rescue' || r.st === 'span' || Math.abs(r.x - (w.x + S.wireW / 2)) > S.wireW / 2 + S.bw / 2 || r.y < GY - 70) continue;
          if (r.job === 'str') { if (!(w.tick > st.clock)) { w.tick = st.clock + 2; r.sq = 0.6; Sfx.play('cityBoing', 1.3); K.pop(st, r.x, GY - 96, 'Ha! Rubber!', '#cfeaea', 24); K.hintOnce(st, 'rubber', r.id, 'Electricity can\'t hurt rubber! Hold ' + K.key(r.id, 'act') + ' under a wire to grab it'); } continue; }
          zap(st, r, w);
        }
      }
    }
  }
  function zap(st, r, w) {
    r.stun = S.zapT; r.vx = 0; r.sq = 1; st.stats.zaps++; st.rc.bad++;
    r.x += r.x < w.x + S.wireW / 2 ? -26 : 26;
    Sfx.play('cityZap'); Sfx.play('cityThud');
    K.pop(st, r.x, GY - 90, 'ZAP!', '#cfeaea', 30); Lens.kick(-10, 0); G.shake = Math.max(G.shake || 0, 0.25);
    K.spark(st, r.x, GY - 16, 10, ['#cfeaea', '#ffffff', '#f3d68c']);
    if (r.job === 'lift' && st.bus.held) dropBus(st, r, 'The bus thumps down! Lift it again.');
    goldCheck(st);
  }
  function crumble(st, dt) {
    for (const s of st.c.segs) {
      if (!s.crack || s.gone) { if (s.gone && s.fall < 1) s.fall = Math.min(1, s.fall + dt * 1.5); continue; }
      const on = st.run.some(r => r.grounded && !r.onSpan && r.x >= s.x0 - 6 && r.x <= s.x1 + 6 && r.st !== 'rescue') ||
        (!st.bus.held && st.bus.x >= s.x0 && st.bus.x <= s.x1);
      if (on && s.t === 0) { Sfx.play('bridgeCrack'); K.sound(st, (s.x0 + s.x1) / 2 - 140, GY - 150, 'CREEEAK!', { size: 26, c1: '#f3c64c', c2: '#ff8a1e', rot: -0.2 }); }
      if (on || s.t > 0) s.t += dt;
      if (s.t > 0 && Math.random() < 0.3) K.part(st, s.x0 + Math.random() * (s.x1 - s.x0), GY + 4, 0, 30 + Math.random() * 60, 0.8, 'rgba(160,150,140,0.8)', 3, 400, 'dust');
      if (s.t >= S.crumbleT) {
        s.gone = true; s.fall = 0;
        Sfx.play('bridgeCollapse'); G.shake = Math.max(G.shake || 0, 0.3);
        K.pop(st, (s.x0 + s.x1) / 2, GY - 90, 'It\'s falling!', '#f0c8b8', 24);
        K.sound(st, (s.x0 + s.x1) / 2 + 120, GY + 60, 'CRASH!', { size: 28 });
        for (let k = 0; k < 14; k++) K.part(st, s.x0 + Math.random() * (s.x1 - s.x0), GY + 10, (Math.random() - 0.5) * 80, 40 + Math.random() * 100, 1.2, k % 2 ? '#6a6a74' : '#8a8a94', 6, 600, 'conf');
      }
    }
  }
  function runner(st, r, dt, live) {
    r.t += dt;
    if (r.sq > 0) r.sq = Math.max(0, r.sq - dt * 4);
    if (r.stun > 0) { r.stun -= dt; r.vx = approach(r.vx, 0, 900 * dt); }
    if (r.st === 'rescue') { rescueStep(st, r, dt); return; }
    if (r.st === 'span' || r.st === 'boing') { if (r.st === 'boing') boingStep(st, r, dt); return; }
    if (r.st === 'wire') { // the rubber hand round a live wire: hold to keep it there
      r.x = approach(r.x, wc(r.wire) - 4, 200 * dt); r.vx = 0; r.wireT += dt;
      if (!live || !G.players[r.id].input.act) { r.st = 'run'; r.wire.ph = 'idle'; r.wire.t = 0; r.wire = null; Sfx.play('cityBoing', 0.8); }
      return;
    }
    const p = G.players[r.id], ok = live && r.stun <= 0, i = ok ? p.input : NO_INPUT, jump = ok && p.pendingJump, act = ok && p.pendingAct;
    const carrying = r.job === 'lift' && st.bus.held;
    // the strong hero lifts or sets down the bus
    if (act && r.job === 'lift' && r.grounded) {
      if (carrying) {
        const bx = r.x;
        if (segAt(st, bx - S.busW / 2 + 16) && segAt(st, bx + S.busW / 2 - 16) && !r.onSpan) setBusDown(st, r);
        else K.hint(st, r.id, 'Not here! Set the bus down on solid road');
      } else if (Math.abs(r.x - st.bus.x) < S.liftR) liftBus(st, r);
      else K.hintOnce(st, 'liftWhere' + st.k, r.id, 'Walk to the bus to lift it');
    }
    // the stretchy hero starts a stretch at a gap edge
    if (r.job === 'str' && ok && i.act && r.grounded && !r.onSpan && !st.span) startSpan(st, r);
    if (r.job === 'str' && ok && i.act && r.grounded && !r.onSpan && !st.span && r.st === 'run') {
      const w = st.c.wires.find(q => Math.abs(wc(q) - r.x) < S.wireR);
      if (w) { r.st = 'wire'; unhint(st, r); r.wire = w; r.wireT = 0; r.vx = 0; w.ph = 'held'; w.t = 0; st.stats.wires++; Sfx.play('bridgeCrackle'); Sfx.play('bridgeStretch'); K.pop(st, r.x, GY - 130, 'Got the wire!', '#cfeaea', 26); return; }
    }
    if (r.job === 'str' && act && !st.span && r.grounded) {
      if (!edgeFor(st, r)) K.hintOnce(st, 'strWhere' + st.k, r.id, st.k > 1 ? 'Hold ' + K.key(r.id, 'act') + ' at the edge of a gap or under a wire' : 'Stand at the edge of a gap and hold ' + K.key(r.id, 'act'));
    }
    if (st.span && r.st === 'span') return;
    const want = (i.right ? 1 : 0) - (i.left ? 1 : 0), top = carrying ? S.carryV : S.runV;
    if (want) r.face = want;
    if (r.stun <= 0) r.vx = approach(r.vx, want * top, (r.grounded ? S.acc : S.acc * 0.6) * dt);
    if (jump && r.grounded) {
      if (carrying) K.hintOnce(st, 'noJump' + st.k, r.id, 'Too heavy to jump! ' + NAMES[st.str] + ' stretches over the gaps');
      else { r.vy = -S.jumpV; r.grounded = false; r.onSpan = false; Sfx.play('bridgeJump', r.id); }
    }
    r.x = clamp(r.x + r.vx * dt, 20, st.c.endX + 300);
    support(st, r, dt);
  }
  // what holds a runner up: solid deck, or the stretchy bridge
  function support(st, r, dt) {
    const sp = st.span, onSpanX = sp && r.x > sp.a - 2 && r.x < sp.b + 2;
    const deck = segAt(st, r.x);
    const surf = deck ? GY : onSpanX ? GY + sag(st, r.x) : null;
    if (r.grounded) {
      if (surf === null) { r.grounded = false; r.onSpan = false; }
      else { r.y = surf; r.onSpan = !deck && !!onSpanX; if (deck && !deck.crack) r.safeX = clamp(r.x, deck.x0 + 20, deck.x1 - 20); return; }
    }
    r.vy = Math.min(S.maxFall, r.vy + S.g * dt);
    const ny = r.y + r.vy * dt;
    if (r.vy >= 0 && surf !== null && r.y <= surf + 2 && ny >= surf) { r.y = surf; r.vy = 0; r.grounded = true; r.onSpan = !deck; r.sq = 0.6; return; }
    r.y = ny;
    if (r.y > GY + 90) fell(st, r);
  }
  const sag = (st, x) => { const sp = st.span; if (!sp) return 0; const u = clamp((x - sp.a) / (sp.b - sp.a), 0, 1); return Math.sin(u * Math.PI) * sp.sagNow; };
  function edgeFor(st, r) {
    const s = segAt(st, r.x);
    if (!s) return null;
    const gs = gaps(st);
    const right = gs.find(g => Math.abs(g.a - s.x1) < 1), left = gs.find(g => Math.abs(g.b - s.x0) < 1);
    const okR = right && s.x1 - r.x <= S.edgeR && right.b - right.a <= S.maxSpan;
    const okL = left && r.x - s.x0 <= S.edgeR && left.b - left.a <= S.maxSpan;
    if (okR && (!okL || r.face > 0)) return { a: right.a, b: right.b, feet: 'a' };
    if (okL) return { a: left.a, b: left.b, feet: 'b' };
    if (right && s.x1 - r.x <= S.edgeR) return { tooWide: true };
    return null;
  }
  function startSpan(st, r) {
    const e = edgeFor(st, r);
    if (!e) return;
    if (e.tooWide) { K.hintOnce(st, 'tooWide' + st.k, r.id, 'Too wide even for rubber!'); return; }
    st.span = { a: e.a, b: e.b, feet: e.feet, t: 0, grace: 0, sagNow: 6, w: e.b - e.a };
    r.st = 'span'; unhint(st, r); r.vx = 0; r.x = e.feet === 'a' ? e.a - 4 : e.b + 4; r.face = e.feet === 'a' ? 1 : -1;
    Sfx.play('bridgeStretch'); K.sound(st, (e.a + e.b) / 2, GY - 120, 'STRRRETCH!', { size: 28, c1: '#ffffff', c2: '#e08a92', rot: -0.08 });
  }
  function spanStep(st, dt) {
    const sp = st.span;
    if (!sp) { st.strain = Math.max(0, st.strain - dt * 0.5); return; }
    const Y = st.run[st.str], i = G.players[st.str].input, held = i.act && Y.stun <= 0;
    sp.t += dt;
    const loaded = st.run.filter(r => r !== Y && r.onSpan && r.st !== 'rescue');
    const bus = st.bus.held && loaded.some(r => r.job === 'lift');
    sp.sagNow = approach(sp.sagNow, 6 + loaded.length * 8 + (bus ? 16 : 0), 80 * dt);
    if (!st.gold) st.strain += dt * (0.45 + 0.55 * sp.w / S.maxSpan) * (1 + (bus ? 1 : 0) + (loaded.length ? 0.3 : 0)) / S.strainT;
    if (st.strain >= 1) { snap(st, 'SNAP!'); return; }
    if (held) { sp.grace = 0; return; }
    if (!loaded.length) { release(st); return; }
    if (sp.grace === 0) K.hint(st, Y.id, 'Hold on! ' + NAMES[loaded[0].id] + ' is on you!', 1.2);
    sp.grace += dt;
    if (sp.grace >= S.graceT) snap(st, 'Let go!');
  }
  // let go with nobody on: boing across to the strong hero's side
  function release(st) {
    const sp = st.span, Y = st.run[st.str], T = st.run[st.lift];
    st.span = null;
    const toB = T.x > (sp.a + sp.b) / 2 ? true : T.x < sp.a ? false : sp.feet === 'a';
    Y.st = 'boing'; Y.rt = 0; Y.rx0 = Y.x; Y.rx1 = toB ? sp.b + 20 : sp.a - 20; Y.grounded = false;
    K.sound(st, (sp.a + sp.b) / 2, GY - 130, 'BOING!', { size: 26, c1: '#ffffff', c2: '#e08a92' });
    Sfx.play('cityBoing'); st.stats.spans++;
  }
  function boingStep(st, r, dt) {
    r.rt += dt;
    const u = clamp(r.rt / 0.45, 0, 1);
    r.x = K.lerp(r.rx0, r.rx1, K.smooth(u)); r.y = GY - Math.sin(u * Math.PI) * 70;
    if (u >= 1) { r.st = 'run'; r.y = GY; r.grounded = true; r.vy = 0; r.sq = 1; r.face = r.rx1 > r.rx0 ? 1 : -1; Sfx.play('cityThud'); }
  }
  // the stretch gives way: the stretchy hero springs back and anyone on it falls
  function snap(st, word) {
    const sp = st.span, Y = st.run[st.str];
    st.span = null; st.strain = 0.35;
    Y.st = 'boing'; Y.rt = 0; Y.rx0 = Y.x; Y.rx1 = sp.feet === 'a' ? sp.a - 20 : sp.b + 20; Y.grounded = false;
    K.sound(st, (sp.a + sp.b) / 2, GY - 130, 'BOING!', { size: 26, c1: '#ffffff', c2: '#e08a92' });
    Sfx.play('bridgeSnap'); K.pop(st, (sp.a + sp.b) / 2, GY - 90, word, '#f0c8b8', 28);
    for (const r of st.run) if (r !== Y && r.onSpan) { r.grounded = false; r.onSpan = false; r.vy = 60; }
  }
  function fell(st, r) {
    st.stats.slips++; st.rc.bad++;
    r.st = 'rescue'; r.rt = 0; r.rx0 = r.x; r.ry0 = r.y; r.vx = 0; r.vy = 0; r.onSpan = false;
    r.rx1 = r.safeX;
    // the strong hero comes out on the bus's side of the gap, so nobody is ever cut off from it
    if (r.job === 'lift' && !st.bus.held) { const g = apart(st, r.x), back = g && segAt(st, st.bus.x < g.a ? g.a - 24 : g.b + 24); if (back) r.rx1 = st.bus.x < g.a ? Math.max(back.x0 + 20, g.a - 40) : Math.min(back.x1 - 20, g.b + 40); }
    // and the stretchy one on the side where they are needed next (a slab that fell behind them could shut them off for good)
    if (r.job === 'str') { const g = gaps(st).find(q => r.rx0 > q.a - 12 && r.rx0 < q.b + 12), to = g && plan(st).str, left = to && to.x <= g.a, back = to && (left || to.x >= g.b) && segAt(st, left ? g.a - 24 : g.b + 24); if (back) r.rx1 = left ? Math.max(back.x0 + 20, g.a - 40) : Math.min(back.x1 - 20, g.b + 40); }
    Sfx.play('shrunkSquee'); Sfx.play('cityBoing', 0.8);
    K.pop(st, r.x + (r.x < r.rx1 ? -95 : 95), GY + 40, 'Gotcha!', K.PCOL[st.str], 26); // (beside the hero, away from the arm)
    goldCheck(st);
  }
  // the gap nearest to x that lies between x and the bus (x may be right over it)
  function apart(st, x) { const b = st.bus.x, gs = gaps(st).filter(g => { const m = (g.a + g.b) / 2; return b < x ? m > b && g.a < x : m < b && g.b > x; }); return gs.length ? (b < x ? gs[gs.length - 1] : gs[0]) : null; }
  function rescueStep(st, r, dt) {
    r.rt += dt;
    const u = clamp(r.rt / S.rescueT, 0, 1);
    r.x = K.lerp(r.rx0, r.rx1, K.smooth(u)); r.y = K.lerp(r.ry0, GY, K.smooth(u)) - Math.sin(u * Math.PI) * 120;
    if (u >= 1) { r.st = 'run'; r.y = GY; r.grounded = true; r.sq = 1; r.stun = 0.3; if (st.rc.bad === 1) K.msg(st, 'Caught by a rubber arm! Back to safe road.', '#ffffff', 3); }
  }
  function goldCheck(st) {
    if (st.rc.bad >= 3 && !st.goldUsed && K.both(st)) {
      st.goldUsed = true; st.gold = true; st.strain = 0;
      K.goldHelp(st, 'Gold steel cable! ' + NAMES[st.str] + '\'s stretch never snaps this stretch');
    }
  }
  function liftBus(st, r) {
    st.bus.held = true; st.bus.sq = 1; r.sq = 1; r.x = st.bus.x; st.stats.lifts++;
    Sfx.play('bridgeLift'); K.sound(st, r.x + 40, GY - 170, 'HUP!', { size: 34 }); st.joy = 1; Lens.kick(0, -8);
    st.bus.cheer = 1.2;
  }
  function setBusDown(st, r) {
    st.bus.held = false; st.bus.x = r.x; st.bus.y = GY; st.bus.sq = 1;
    Sfx.play('cityThud'); Lens.kick(0, 8); K.dust && K.dust(st, r.x, GY);
  }
  function dropBus(st, r, why) {
    st.bus.held = false; st.bus.y = GY;
    // it lands on solid road next to them (nudged off a gap or a cracked slab)
    let x = r.x;
    const ok = bx => { const a = segAt(st, bx - S.busW / 2 + 16), b = segAt(st, bx + S.busW / 2 - 16); return a && b && !a.crack && !b.crack; };
    for (let d = 0; d < 600 && !ok(x); d += 10) { if (ok(r.x - d)) { x = r.x - d; break; } if (ok(r.x + d)) { x = r.x + d; break; } }
    st.bus.x = x; st.bus.sq = 1;
    Sfx.play('cityThud'); K.msg(st, why, '#ffffff', 2.6);
  }
  function busStep(st, dt) {
    const b = st.bus, T = st.run[st.lift]; if (st.sl) { if (b.sq > 0) b.sq = Math.max(0, b.sq - dt * 3); return; }
    if (b.sq > 0) b.sq = Math.max(0, b.sq - dt * 3);
    if (b.cheer > 0) b.cheer -= dt;
    if (b.held) { b.x = T.x; b.y = T.y - S.bh * HS - 2 + (T.st === 'rescue' ? 0 : Math.sin(G.clock * 7) * 1.2); }
    else {
      // a bus left on a slab that crumbles falls: the rubber arm drags it back
      if (!segAt(st, b.x)) { b.x = T.safeX; st.stats.slips++; K.pop(st, b.x, GY - 90, 'Saved the bus!', K.PCOL[st.str], 22); }
      // (and one that is left with a wheel over the edge rolls back until it stands on the road)
      const road = x => st.c.segs.find(q => !q.gone && x >= q.x0 && x <= q.x1), w = S.busW / 2 - 16, on = segAt(st, b.x);
      if (on && !(road(b.x - w) && road(b.x + w)) && on.x1 - on.x0 > 2 * w + 8) b.x = approach(b.x, clamp(b.x, on.x0 + w + 4, on.x1 - w - 4), 160 * dt);
    }
  }
  // (whoever has just done what a longer hint asked for doesn't need to go on reading it)
  const unhint = (st, r) => { const q = st.hints && st.hints[r.id]; if (q) q.life = Math.min(q.life, q.t + 0.25); };
  function badges(st) {
    for (const r of st.run) {
      for (const q of st.c.badges) {
        // (crossing the rubber bridge collects the badge over the gap, however far it sags under the bus)
        if (q.got || q.fly || Math.abs(q.x - r.x) > S.badgeR || Math.abs(q.y - (r.y - 13)) > S.badgeR + (r.onSpan ? 42 : 8)) continue;
        got(st, q);
      }
    }
  }
  function got(st, q) { q.got = true; st.badge++; Sfx.play('cityPop', 1 + (st.badge % 5) * 0.06); K.spark(st, q.x, q.y, 8, ['#f3d68c', '#ffffff']); }
  // (whoever is far ahead comes to a stop; nobody is pulled back)
  function leash(st, dt) {
    const [a, b] = st.run;
    if (a.st !== 'run' || b.st !== 'run') return;
    const front = a.x > b.x ? a : b, back = front === a ? b : a;
    if (front.x - back.x > S.leash) { front.x -= Math.max(0, front.vx) * dt; front.vx = Math.min(front.vx, 0); K.hintOnce(st, 'leash' + front.id + st.k, front.id, 'Wait for ' + NAMES[back.id] + '!'); }
  }
  function goal(st) {
    const c = st.c, b = st.bus;
    if (b.x < c.endX + 20 || !st.run.every(r => r.grounded && r.st === 'run' && r.x >= c.endX - 40)) return;
    if (b.held) setBusDown(st, st.run[st.lift]);
    st.span = null; for (const r of st.run) r.vx = 0;
    if (G.level.def.fall) { startSling(st); return; }
    st.state = 'end'; st.endT = 0; st.stats.roomT[st.k] = G.time - st.segStart; st.joy = 99;
    Sfx.play('cityCheer'); Sfx.play('bridgeFanfare');
    K.sound(st, c.endX + 60, GY - 150, 'SAFE!', { size: 46, life: 1.3 }); K.confetti(st, c.endX + 150, GY - 150, 40);
  }
  function endStep(st, dt) {
    st.endT += dt;
    if (!st.sl) {
      // (they cheer side by side: on the same spot the one in front hid the other)
      const [a, b] = st.run, d = a.x - b.x, by = Math.min(dt * 110, (S.cheerGap - Math.abs(d)) / 2) * (d < 0 ? -1 : 1);
      if (Math.abs(d) < S.cheerGap) { a.x += by; b.x -= by; }
      if (st.endT > 1.7 && !st.cleared) { st.cleared = true; K.book.next(st); } return;
    }
    for (const r of st.run) { r.sq = Math.max(0, r.sq - dt * 4); if (r.y < GY) { r.vy += S.g * dt; r.y = Math.min(GY, r.y + r.vy * dt); r.x += (r.job === 'str' ? 150 : -150) * dt; if (r.y >= GY) { r.sq = 0.8; r.vy = 0; r.grounded = true; } } }
    if (Math.floor(st.endT * 2.2) !== Math.floor((st.endT - dt) * 2.2)) Sfx.play('cityPop', 0.7 + (Math.floor(st.endT * 2.2) % 4) * 0.12);
    if (st.endT > 0.5 && !st.party) { st.party = true; Sfx.play('bridgeFanfare'); K.confetti(st, st.bus.x, GY - 220, 80); }
    if (st.endT > 3.4 && !st.cleared) { st.cleared = true; G.level.goal = { x: W / 2, y: GY - 80 }; K.book.end(st); levelClear(); }
  }

  /* ---------- the slingshot ---------- */
  function startSling(st) {
    const px = st.edge - 56, Y = st.run[st.str], T = st.run[st.lift];
    st.state = 'sling'; st.sl = { ph: 'set', t: 0, pull: 0, tight: false, px, tx0: T.x, yx0: Y.x, bx0: st.bus.x, oy: 0, vy: 0 };
    T.grounded = Y.grounded = true; T.y = Y.y = GY; Sfx.play('cityAlarm'); K.sound(st, px + 60, GY - 190, 'TOO WIDE!', { size: 38, life: 1.3 });
  }
  const flyX = (st, u) => K.lerp(st.sl.x0, st.sl.x1, u), flyY = (st, u) => K.lerp(GY - 20, GY, u) - 4 * S.flyH * u * (1 - u);
  function slingStep(st, dt) {
    const q = st.sl, Y = st.run[st.str], T = st.run[st.lift], b = st.bus, iy = G.players[Y.id].input, it = G.players[T.id].input; q.t += dt;
    if (q.ph === 'set') {
      const u = K.smooth(clamp(q.t / 0.9, 0, 1)); T.x = K.lerp(q.tx0, q.px - 100, u); T.face = 1; T.vx = u < 1 ? 160 : 0; b.x = K.lerp(q.bx0, T.x, clamp(q.t / 0.5, 0, 1)); b.y = K.lerp(GY, GY - S.bh * HS - 2, clamp(q.t / 0.5, 0, 1)); b.held = q.t > 0.25;
      Y.x = K.lerp(q.yx0, q.px, u); Y.y = GY - Math.sin(u * Math.PI) * 90; Y.st = 'post'; Y.face = -1;
      if (q.t >= 1) { q.ph = 'aim'; q.t = 0; T.vx = 0; K.msg(st, 'Too wide even for rubber! Make a slingshot!', '#f3d68c', 3.5); }
      return;
    }
    if (q.ph === 'aim') {
      q.off = iy.act ? 0 : (q.off || 0) + dt; const tight = !!iy.act || q.tight && q.off < 0.3 && q.pull < S.slMin;   // (whoever taps it instead of holding keeps the rubber, too)
      if (tight && !q.tight) Sfx.play('bridgeStretch');
      if (!tight && q.tight) { if (q.pull >= S.slMin) { launch(st); return; } if (q.pull > 0.12) { Sfx.play('cityBoing'); K.pop(st, T.x, GY - 190, 'Boing! Not tight enough', '#ffffff', 22); } }
      q.tight = tight; const was = q.pull;
      q.pull = clamp(q.pull + (tight ? (it.left ? 0.5 * (1.15 - q.pull * 0.5) : it.right ? -0.8 : -0.12) : -2.4) * dt, 0, 1);
      if (Math.floor(q.pull * 7) > Math.floor(was * 7)) { Sfx.play('bridgeCreak', 0.8 + q.pull * 0.6); st.run[st.lift].sq = 0.5; }
      if (q.pull >= S.slMin && was < S.slMin) K.sound(st, q.px - 40, GY - 170, 'STRRRRETCH!', { size: 34, c1: '#ffffff', c2: '#e08a92' });
      T.vx = it.left && tight ? -60 : 0; T.sq = Math.max(0, T.sq - dt * 4); T.x = q.px - 100 - q.pull * S.slBack + (q.pull > 0.9 ? Math.sin(st.clock * 50) * 1.2 : 0); T.y = GY; Y.x = q.px; Y.y = GY; b.x = T.x; b.y = GY - S.bh * HS - 2;
      return;
    }
    // flying: both steer the bus up and down
    const u = clamp(q.t / S.flyT, 0, 1), want = [iy, it].reduce((n, i) => n + (i.down ? 1 : 0) - (i.up || i.jump ? 1 : 0), 0);
    q.vy = approach(q.vy, clamp(want, -1, 1) * 230, 1500 * dt); if (!want) q.oy = approach(q.oy, 0, 26 * dt); q.oy = clamp(q.oy + q.vy * dt, -64, 64);
    b.x = flyX(st, u); b.y = flyY(st, u) + q.oy * Math.sin(u * Math.PI); b.rot = clamp((u - 0.5) * 0.9, -0.4, 0.34);
    const top = b.y - B.BUS[st.k].h + 4; T.x = b.x + 24; T.y = top; Y.x = b.x - 34; Y.y = top;
    for (const s of st.c.badges) if (s.fly && !s.got) { s.x = flyX(st, s.fly); s.y = flyY(st, s.fly) - 46 + s.oy; if (Math.abs(s.x - b.x) < 95 && Math.abs(s.y - (b.y - 46)) < 52) got(st, s); }
    if (Math.random() < 0.7) K.part(st, b.x - 90, b.y - 20 - Math.random() * 40, -40, 20, 0.7, ['#d8523e', '#f3c64c', '#5fa878', '#5a92b8', '#e08a92'][Math.floor(Math.random() * 5)], 5, 60, 'star');
    if (u >= 1) { st.state = 'end'; st.endT = 0; st.joy = 99; st.stats.roomT[st.k] = G.time - st.segStart; b.held = false; b.rot = 0; b.y = GY; b.sq = 1; for (const r of st.run) { r.st = 'run'; r.vy = -420; r.grounded = false; r.face = r.job === 'str' ? 1 : -1; } G.shake = 0.6; Lens.punch(0.08); Sfx.play('cityThud'); Sfx.play('cityCheer'); K.sound(st, b.x - 60, GY - 330, 'TOUCHDOWN!', { size: 40, life: 1.4 }); }
  }
  function launch(st) {
    const q = st.sl; q.ph = 'fly'; q.t = 0; q.x0 = q.px - 60; q.x1 = st.edge + S.flyGap + 330; q.land = st.edge + S.flyGap; st.bus.held = false; st.run[st.str].st = 'run'; st.joy = 99; st.stats.sling = Math.round(q.pull * 100);
    Sfx.play('bridgeSnap'); Sfx.play('bridgeWhoosh'); Lens.punch(0.1); G.shake = 0.6; K.focusAt(st, q.px, GY - 60); K.sound(st, q.px + 80, GY - 150, 'WHOOOOSH!', { size: 50, life: 1.4 });
  }

  /* ---------- the camera ---------- */
  function cam(st, dt) {
    const xs = st.run.map(r => r.x), mid = (xs[0] + xs[1]) / 2, lead = Math.max(...xs), back = Math.min(...xs), q = st.sl;
    let want = Math.max(mid - W * 0.42, lead - W + 160); want = K.follow(st, Math.min(want, back - 120)); want = clamp(want, 0, st.c.endX + 360 - W);
    if (q) want = q.ph === 'fly' ? st.bus.x - W * 0.42 : q.px - W * 0.56;
    st.cam.x = q && q.ph === 'fly' && dt < 1 ? K.lerp(st.cam.x, want, Math.min(1, dt * 9)) : K.lerp(st.cam.x, want, Math.min(1, dt * 5));
  }
  // where the lens looks: close on the two of them with some road ahead; wide for the flight
  function view(st) {
    const c = st.cam.x, xs = st.run.map(r => r.x - c), q = st.sl, up = st.bus.held || st.k === 2 ? 0 : 10;
    if (q && q.ph === 'fly') return st.state === 'end' ? { z: 1.12, x: W * 0.46, y: 262 } : { z: 1, x: W / 2, y: H / 2 };
    if (q) return { z: 1.22, x: W * 0.5, y: 268 };
    const v = Lens.fit([[Math.min(...xs) - 60, 220], [Math.max(...xs) + 190, 220]], 1, st.k === 2 ? 1.24 : 1.32, 60, 30);
    return { z: v.z, x: v.x, y: 270 + up };
  }
  function mirror(st) {
    for (const r of st.run) K.place(r.id, r.x - st.cam.x, Math.min(r.y, GY + 60));
  }

  /* ---------- what to do next ----------
     plan(st): { G (the next gap the bus must cross, { a, b }) or null, stage ('get' | 'walk' | 'span' | 'cross' |
       'end'), lift: { x, act ('tap'), why }, str: { x, act (true = hold), why }, wireWait: a wire x both should wait
       before, or null } */
  // seconds until a wire next lashes down (0 while it is lashing)
  const wireIn = w => (w.ph === 'held' ? 99 : w.ph === 'hit' ? 0 : w.ph === 'warn' ? S.wireWarn - w.t : S.wireIdle - w.t + S.wireWarn);
  function wireBlock(st, r, tx, v) {
    // the first wire between r and tx that would catch r crossing it now
    const dir = tx > r.x ? 1 : -1;
    for (const w of st.c.wires) {
      const wc = w.x + S.wireW / 2, d = (wc - r.x) * dir;
      if (d < -S.wireW / 2 - 14 || (tx - wc) * dir < -S.wireW / 2 - 14) continue;
      const tIn = Math.max(0, (d - S.wireW / 2 - 14) / v), tOut = (d + S.wireW / 2 + 14) / v, n = wireIn(w);
      const hitNow = w.ph === 'hit' && d < S.wireW / 2 + 14 && d > -S.wireW / 2 - 14;
      if (hitNow) return null;
      if (n < tOut + 0.1 && n + S.wireHit > tIn - 0.05) return wc - dir * (S.wireW / 2 + 30);
    }
    return null;
  }
  // the slingshot: Pip holds, Bo walks back, Pip lets go when it is tight; then steer to the next badge
  function slPlan(st) {
    const q = st.sl, b = st.bus, out = { G: null, stage: q.ph, lift: { x: 0, why: q.ph }, str: { x: 0, why: q.ph }, wireWait: null };
    if (q.ph === 'aim') { out.go = q.pull >= 0.97; out.str.act = !(q.tight && out.go); out.lift.back = q.tight && !out.go; }
    if (q.ph === 'fly') { const n = st.c.badges.find(s => s.fly && !s.got && flyX(st, s.fly) > b.x - 60); if (n) { const dd = n.oy - q.oy; out.steer = Math.abs(dd) < 9 ? 0 : Math.sign(dd); } }
    return out;
  }
  function plan(st) {
    const c = st.c, T = st.run[st.lift], Y = st.run[st.str], b = st.bus, sp = st.span;
    if (st.sl) return slPlan(st);
    const out = { G: null, stage: 'end', lift: { x: c.endX + 60 }, str: { x: c.endX + 20 }, wireWait: null };
    const gs = gaps(st);
    const ref = b.held ? T.x : b.x;
    const Gp = gs.find(g => g.b > ref + 4) || null;
    out.G = Gp;
    if (!b.held) {
      out.stage = 'get';
      out.lift = { x: b.x, act: Math.abs(T.x - b.x) < S.liftR - 16 && T.grounded ? 'tap' : false, why: 'lift' };
      out.str = Gp ? { x: Gp.a - 8, why: 'wait' } : { x: Math.max(Y.x, b.x + 90), why: 'wait' };
      if (Gp && Y.x > Gp.b) out.str = { x: Gp.b + 8, why: 'wait' };
      // the strong hero ran ahead without the bus: a stretch to come back over
      const far = apart(st, T.x);
      if (far && far.b - far.a <= S.maxSpan) {
        const x = Y.x > far.b - 2 && Y.st !== 'span' ? far.b + 6 : far.a - 6, here = sp && Math.abs(sp.a - far.a) < 2;
        out.str = here ? { x: Y.x, act: true, why: 'hold' } : { x, act: Math.abs(Y.x - x) < S.edgeR - 10 && Y.grounded && T.grounded && Math.min(Math.abs(T.x - far.a), Math.abs(T.x - far.b)) < 150, why: 'edge' };
      } else if (sp) out.str = { x: Y.x, act: T.onSpan, why: 'hold' };
    } else if (!Gp) {
      out.stage = 'end';
      out.lift = { x: c.endX + 60, why: 'go' };
      out.str = { x: c.endX + 20, why: 'go' };
    } else {
      const yFar = Y.x > Gp.b - 2 && Y.st !== 'span';
      const anchor = yFar ? Gp.b + 6 : Gp.a - 6;
      const spanHere = sp && Math.abs(sp.a - Gp.a) < 2;
      const Tpast = T.x - S.bw / 2 > Gp.b + 2 && !T.onSpan;
      if (spanHere) {
        out.stage = 'cross';
        out.lift = { x: Gp.b + 60, why: 'cross' };
        out.str = { x: Y.x, act: !Tpast, why: 'hold' };
      } else {
        out.stage = Math.abs(Y.x - anchor) < S.edgeR - 10 && Y.grounded ? 'span' : 'walk';
        out.lift = { x: Gp.a - 34, why: 'walk' };
        // the stretchy hero holds when the strong hero is close enough to cross straight away
        const near = Math.abs(T.x - (Gp.a - 34)) < 110 && T.grounded;
        out.str = { x: anchor, act: out.stage === 'span' && near, why: 'edge' };
      }
    }
    // a live wire in the strong hero's way: rubber doesn't mind electricity, so the stretchy hero holds it aside first
    const wire = sp ? null : wireFor(st, gs, Gp); out.wire = wire;
    if (wire) {
      out.str = { x: wc(wire), act: Math.abs(Y.x - wc(wire)) < S.wireR - 10 && Y.grounded, why: 'wire' };
      if (wire.ph !== 'held' && st.wwait < S.wirePatience) out.lift = { x: Math.min(out.lift.x, wc(wire) - 74), why: 'wirewait' };
    }
    // the stretchy hero left behind a slab that crumbled: stretch over it and let go at once to boing across
    const behind = gs.find(g => Y.x < g.a + 2 && T.x > g.b + 2 && g.b - g.a <= S.maxSpan);
    if (behind && Y.st === 'run') {
      const ex = behind.a - 6;
      out.str = { x: ex, act: Math.abs(Y.x - ex) < S.edgeR - 10 && Y.grounded ? 'tap' : false, why: 'over' };
    }
    // a cracked slab ahead: the stretchy hero waits for the strong hero so they cross it together (it starts to crumble
    // at the first step, and the bus is slow)
    if (!out.str.act && Y.st === 'run' && out.str.why !== 'over' && out.str.why !== 'wire') {
      const cr = c.segs.find(s => s.crack && !s.gone && s.t === 0 && s.x0 > Y.x - 4 && s.x0 < out.str.x);
      if (cr && T.x < cr.x0 - 60) { out.str.x = Math.min(out.str.x, cr.x0 - 26); out.str.why = 'crack'; }
    }
    // live wires: wait before one that is about to lash down
    for (const [job, r, v] of [['lift', T, b.held ? S.carryV : S.runV]]) {
      const wx = wireBlock(st, r, out[job].x, v);
      if (wx !== null) { out[job].x = wx; out[job].why = 'wire'; out.wireWait = wx; }
    }
    return out;
  }

  /* ---------- drawing (the pictures are HEROCITY.bridgeArt's) ---------- */
  const seen = (st, x, pad = 90) => { const V = Lens.view(), c = st.cam.x; return x > V.x + c - pad && x < V.x + V.w + c + pad; };
  function draw(st) {
    const cx = st.cam.x, t = st.clock, F = st.front;
    ctx.save(); Lens.apply();
    B.back(st, st.k, cx, t);
    ctx.translate(-Math.round(cx * 10) / 10, 0);
    B.towers(st, cx, t);
    if (st.sl && st.sl.land) B.plaza(st.sl.land, t, st.state === 'end');
    const L = st.c.segs;
    for (let i = 0; i < L.length; i++) {
      const s = L[i]; if (!seen(st, (s.x0 + s.x1) / 2, (s.x1 - s.x0) / 2 + 60) || s.x1 < F) continue;
      const a = i > 0 && s.x0 - L[i - 1].x1 > 1 || i > 0 && L[i - 1].gone, b = i < L.length - 1 && (L[i + 1].x0 - s.x1 > 1 || L[i + 1].gone) || i === L.length - 1 && st.edge > 0;
      if (s.gone) { if (s.fall < 1) { ctx.globalAlpha = 1 - s.fall; B.slab(st, s, st.k, s.fall * 260, s.fall * 0.3, t, false, false); ctx.globalAlpha = 1; } continue; }
      if (F > s.x0) { ctx.save(); ctx.beginPath(); ctx.moveTo(F, -60); for (let q = 0; q < 9; q++) ctx.lineTo(F + (q % 2 ? 13 : -9), GY - 60 + q * 20); ctx.lineTo(F, H + 200); ctx.lineTo(s.x1 + 60, H + 200); ctx.lineTo(s.x1 + 60, -60); ctx.clip(); B.slab(st, s, st.k, 0, 0, t, a, b); ctx.restore(); }
      else B.slab(st, s, st.k, 0, 0, t, a, b);
    }
    for (const w of st.c.wires) if (wc(w) > st.front && seen(st, wc(w), 130)) B.mast(wc(w));
    B.cars(st, cx, t);
    if (!G.level.def.fall && seen(st, st.c.endX + 180, 260)) B.gate(st, st.c.endX - 6, G.level.def.safe || 'Safe', t, st.state === 'end');
    if (st.sl && st.sl.ph !== 'fly' || G.level.def.fall && st.edge && seen(st, st.edge)) B.post(st.edge - 44, 0);
    for (const q of st.lumps) B.lump(q.x, q.y, q.r, q.q);
    ctx.restore();
  }
  const sagLine = (x0, y0, x1, y1, n, sg) => { const p = []; for (let k = 0; k <= n; k++) { const u = k / n; p.push([K.lerp(x0, x1, u), K.lerp(y0, y1, u) + sg(u)]); } return p; };
  function drawTop(st) {
    const cx = st.cam.x, t = st.clock, q = st.sl, Y = st.run[st.str], T = st.run[st.lift], k = st.k, b = st.bus;
    ctx.save(); Lens.apply(); ctx.save(); ctx.translate(-Math.round(cx * 10) / 10, 0);
    for (const s of st.c.badges) if (!s.got && (!s.fly || q && q.ph === 'fly') && seen(st, s.x, 40)) B.badge(s.x, s.y, t);
    // the rubber bridge
    const sp = st.span;
    if (sp) { const A = sp.feet === 'a', x0 = (A ? sp.a - 6 : sp.b + 6), x1 = (A ? sp.b + 6 : sp.a - 6), grow = K.smooth(clamp(sp.t / 0.14, 0, 1)); B.rubber(Y.id, sagLine(x0, GY + 4, K.lerp(x0, x1, grow), GY + 4, 20, u => Math.sin(u * Math.PI) * sp.sagNow + Math.sin(t * 8 + u * 12) * (st.strain > 0.7 ? 1.6 : 0)), t, { gold: st.gold, strain: st.strain }); }
    const mood = st.joy > 0 || st.state === 'end' ? 'joy' : b.held || st.k === 2 ? 'scared' : 'calm';
    if (q && q.ph === 'fly' && st.state !== 'end') { // the rubber streams behind, a rainbow in its wake
      ['#d8523e', '#e8b93c', '#5fa878', '#5a92b8', '#c86a8a'].forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 9; ctx.beginPath(); for (let n = 0; n <= 14; n++) { const u = clamp(q.t / S.flyT - n * 0.017, 0, 1), x = flyX(st, u) - 70, y = flyY(st, u) + q.oy * Math.sin(u * Math.PI) * (1 - n / 14) - 60 + i * 9; n ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); });
      K.speedLines(b.x - 90, b.y - 10, 1, t, { n: 7, len: 150 });
    }
    if (q && q.ph !== 'fly') { // the slingshot: round the far post, round the bus, back to the near post
      const bx = T.x - (B.BUS[k].w / 2 + 10), by = GY - 74, p = q.ph === 'aim' ? 1 : clamp((q.t - 0.5) * 2, 0, 1);
      if (p > 0) B.rubber(Y.id, sagLine(q.px, GY - 108, K.lerp(q.px, bx, p), K.lerp(GY - 108, by, p), 12, () => 0), t, { w: 17, strain: q.pull, cape: false, feet: false, head: p < 1 });
    }
    const flying = q && q.ph === 'fly' && st.state !== 'end';
    if (!b.held) B.bus(k, b.x, b.y, { t, mood, drop: b.sq, held: false, fly: flying, rot: flying ? b.rot : 0 });
    if (q && q.ph === 'aim') { drawRunner(st, T, t); B.bus(k, b.x, b.y, { t, mood, held: true }); near(st, q, t); }
    else { for (const r of [T, Y]) if (!(q && r.st === 'post')) drawRunner(st, r, t); if (b.held) B.bus(k, b.x, b.y, { t, mood, held: true, drop: b.sq }); if (q && q.ph === 'set') drawRunner(st, Y, t); }
    for (const w of st.c.wires) if (wc(w) > st.front && seen(st, wc(w), 130)) B.wire(w, wc(w), t, w.ph === 'hit' ? 1 : w.ph === 'warn' ? w.t / S.wireWarn : 0, Y.x - 58, GY - 176 + Math.sin(t * 6) * 3);
    if (Y.st === 'wire') { const e = K.smooth(clamp(Y.wireT / 0.15, 0, 1)), x1 = K.lerp(Y.x, Y.x - 58, e), y1 = K.lerp(GY - 40, GY - 172, e); B.arm(Y.id, u => [(1 - u) * (1 - u) * (Y.x - 6) + 2 * u * (1 - u) * (Y.x + 8) + u * u * x1, (1 - u) * (1 - u) * (GY - 26) + 2 * u * (1 - u) * (GY - 110) + u * u * y1], t); }
    K.drawParts(st, cx);
    ctx.restore();
    if (k === 2) B.rain(t);
    if (st.state === 'end' && q) for (let i = 0; i < 6; i++) { const u = (st.endT * 0.62 + i * 0.27) % 1.3; if (u < 1) B.firework(W * (0.16 + K.hash(i + Math.floor(st.endT * 0.62 + i * 0.27) * 7) * 0.68), 90 + K.hash(i * 3 + 1) * 90, u, ['#d8523e', '#e8b93c', '#5fa878', '#5a92b8', '#c86a8a', '#e08a3c'][i], i); }
    ctx.restore();
    K.drawPops(st, cx, 0);
    K.drawWords(st, cx, 0, st.run);
  }
  // the near half of the slingshot: over the bus, round the near post, and Pip's face holding on
  function near(st, q, t) {
    const Y = st.run[st.str], T = st.run[st.lift], bx = T.x - (B.BUS[st.k].w / 2 + 10);
    B.rubber(Y.id, [[bx + 16, GY - 80], [bx + 3, GY - 77], [bx - 5, GY - 68], [bx + 3, GY - 59]].concat(sagLine(bx + 16, GY - 58, q.px + 12, GY - 98, 14, u => Math.sin(u * Math.PI) * 6 * (1 - q.pull))), t, { w: 20, strain: q.pull, cape: false, feet: false });
    B.post(q.px + 16, 1);
  }
  function drawRunner(st, r, t) {
    if (r.st === 'span') return;
    const fly = st.sl && st.sl.ph === 'fly' && st.state !== 'end', carrying = r.job === 'lift' && st.bus.held;
    let sy = 1 - r.sq * 0.18, rot = 0;
    if (r.st === 'rescue') rot = Math.sin(r.rt * 20) * 0.4;
    else if (r.st === 'boing') rot = (r.rx1 > r.rx0 ? 1 : -1) * r.rt * 14;
    else if (fly) rot = (st.bus.rot || 0) * 0.8;
    else if (!r.grounded) rot = r.face * clamp(r.vy / 2000, -0.15, 0.15);
    if (r.grounded && !fly) { ctx.fillStyle = 'rgba(16,10,30,0.45)'; ctx.beginPath(); ctx.ellipse(r.x, r.y + 1, 20, 4.6, 0, 0, TAU); ctx.fill(); }
    // the rubber arm: it reaches out from the stretchy hero, or, when it is their own, holds on to the road they come back to
    if (r.st === 'rescue') { const Y = st.run[st.str], own = r === Y || Y.st !== 'run' || Math.abs(Y.x - r.x) > 460, ax = own ? r.rx1 : Y.x, ay = own ? GY - 6 : Y.y - 24, mx = (r.x + ax) / 2; B.arm(Y.id, u => [(1 - u) * (1 - u) * ax + 2 * u * (1 - u) * mx + u * u * r.x, (1 - u) * (1 - u) * ay + 2 * u * (1 - u) * (r.y + 40) + u * u * (r.y - 20)], t); }
    const pull = st.sl && st.sl.ph === 'aim' && r.job === 'lift' ? st.sl.pull : 0; if (pull) rot = -0.16 * pull;
    const strain = carrying ? 0.9 + Math.sin(t * 14) * 0.012 : sy;
    K.big(r.id, r.x, r.y, HS, { face: r.face, rot, sy: strain, sx: carrying ? 1.08 : 2 - sy, vx: r.grounded && !fly ? r.vx / HS : 0, air: !r.grounded || fly, mood: carrying || pull || r.st === 'wire' ? 'fierce' : st.state === 'end' ? 'happy' : null, vy: r.grounded ? 0 : r.vy, stun: r.stun > 0, capeV: fly ? 1 : clamp(Math.abs(r.vx) / 300 + 0.25 + (st.k === 2 ? 0.4 : 0), 0, 1), arms: carrying || fly || st.state === 'end' ? 'up' : null, hands: carrying || fly, glow: carrying ? '#ffd25a' : r.st === 'wire' && Math.sin(t * 40) > 0 ? '#cfeaea' : null, kit: r.job === 'lift' ? 'strong' : 'stretch' });
    if (r.st === 'wire') for (let k = 0; k < 2; k++) { const a = t * 25 + k * 3; B.bolt(r.x + Math.cos(a) * 14, r.y - 24 + Math.sin(a) * 16, r.x + Math.cos(a + 1) * 32, r.y - 24 + Math.sin(a + 1) * 32, k + 5, t, 2); }
    if (r.stun > 0) for (let k = 0; k < 3; k++) { const a = t * 6 + k * 2.1; K.star(r.x + Math.cos(a) * 22, r.y - 52 + Math.sin(a) * 6, 6, 2.6, a); K.inkFill('#f3c64c', 1); }
  }

  /* ---------- HUD ---------- */
  function hud(st) {
    const z = hudBig() ? 1.35 : 1, play = G.mode === 'play' || G.mode === 'paused';
    if (!play) { K.book.draw(st); return; }
    K.pills(st);
    const timeX0 = K.counter(st, fmtTime(G.time), '★ ' + st.badge + ' / ' + st.totalBadge);
    K.drawMsg(st, st.waiting ? { text: K.BREAK, col: '#ffffff', t: 1, life: 2 } : st.msg, timeX0);
    const pl = plan(st), Tn = st.lift, Yn = st.str, q = st.sl;
    K.badge(Yn, 'stretchy'); K.badge(Tn, 'strong hero');
    if (q && q.ph === 'aim') { // how tight the slingshot is
      const w = 300 * z, x = W / 2 - w / 2, y = H - 50 * z, u = q.pull; K.box(x, y, w, 30 * z, K.PAPER, { sh: 4, r: 3 }); K.meter(x + 10 * z, y + 9 * z, w - 20 * z, 12 * z, u, u >= S.slMin ? '#4f9a62' : '#e0a03a'); const mx = x + 10 * z + (w - 20 * z) * S.slMin; ctx.fillStyle = INK; ctx.fillRect(mx - 1.5, y + 4 * z, 3, 22 * z); K.word(u >= S.slMin ? 'Tight!' : 'Pull it tight!', W / 2, y - 12 * z, 22 * z, u >= S.slMin ? '#9af0b8' : '#f3c64c', { lw: 5 });
    } else if (!q && st.span && !st.gold) { // how much the rubber can still take
      const w = 240 * z, x = W / 2 - w / 2, y = H - 48 * z, u = st.strain, hot = u > 0.75; K.box(x, y, w, 28 * z, hot && Math.sin(st.clock * 24) > 0 ? '#f0c8b8' : K.PAPER, { sh: 4, r: 3 }); K.meter(x + 10 * z, y + 8 * z, w - 20 * z, 12 * z, u, hot ? '#c8322e' : u > 0.45 ? '#e0a03a' : '#4f9a62'); K.word(hot ? 'It will snap!' : 'Strain', W / 2, y - 11 * z, 19 * z, hot ? '#ffb0a0' : '#ffffff', { lw: 5 });
    } else if (!q) { // a little bridge: how far the bus is
      const w = 220 * z, x = W / 2 - w / 2, y = H - 24 * z, u = clamp((st.bus.x - st.c.busX) / (st.c.endX - st.c.busX), 0, 1), f = clamp((st.front - st.c.busX) / (st.c.endX - st.c.busX), 0, 1);
      K.card(x - 16 * z, y - 25 * z, w + 32 * z, 36 * z); ctx.strokeStyle = '#a8433a'; ctx.lineWidth = 2.4 * z; ctx.beginPath(); for (let n = 0; n < 3; n++) { const a = x + n * w / 3, b = a + w / 3; ctx.moveTo(a, y - 18 * z); ctx.quadraticCurveTo((a + b) / 2, y + 6 * z, b, y - 18 * z); } for (let n = 0; n < 4; n++) { ctx.moveTo(x + n * w / 3, y - 20 * z); ctx.lineTo(x + n * w / 3, y + 4 * z); } ctx.stroke();
      ctx.fillStyle = INK; ctx.fillRect(x - 6 * z, y, w + 12 * z, 5 * z); if (f > 0) { ctx.fillStyle = '#c8322e'; ctx.fillRect(x - 6 * z, y, w * f + 6 * z, 5 * z); }
      const bx = x + w * u, col = ['#d9a63a', '#558a5c', '#b03c34', '#3f6f92'][st.k]; ctx.beginPath(); rr(bx - 12 * z, y - 14 * z, 24 * z, 12 * z, 3 * z); K.inkFill(col, 2); ctx.fillStyle = '#ffffff'; for (let n = 0; n < 3; n++) ctx.fillRect(bx - 9 * z + n * 6.5 * z, y - 11.5 * z, 4.6 * z, 4.6 * z); for (const n of [-6, 6]) { circle(bx + n * z, y - 1 * z, 2.8 * z); ctx.fillStyle = INK; ctx.fill(); }
      if (st.gold) K.word('Gold cable!', W / 2, y - 36 * z, 18 * z, '#f3c64c', { lw: 5 });
    }
    if (!K.book.busy() && !st.waiting) { prompts(st, pl); K.talk(st, r => [Lens.sx(r.x - st.cam.x), Lens.sy(Math.min(r.y, GY) - (r.job === 'lift' && st.bus.held ? 52 + B.BUS[st.k].h : 62))]); }
    K.book.draw(st);
  }
  function prompts(st, pl) {
    const P = K.prompter(st), cx = st.cam.x, Tn = st.lift, Yn = st.str, T = st.run[Tn], Y = st.run[Yn], q = st.sl, first = st.k === 0 || K.lost(st, [st.k, st.state, Math.floor(st.bus.x / 60), pl.stage].join(' '), 6);
    const sx = r => clamp(Lens.sx(r.x - cx), 80, W - 80), sy = r => Lens.sy(Math.min(r.y, GY) - (r.job === 'lift' && st.bus.held ? 52 + B.BUS[st.k].h : 62));
    if (st.state === 'sling') {
      if (q.ph === 'aim') { P.say(Yn, q.tight ? (q.pull >= 0.9 ? 'Let go!' : 'Keep holding ' + K.key(Yn, 'act')) : 'Hold ' + K.key(Yn, 'act') + ': be the slingshot!', clamp(Lens.sx(q.px - cx), 90, W - 90), Lens.sy(GY - 150), C.gold, true); P.say(Tn, q.pull >= 0.97 ? 'Tight!' : q.tight ? 'Walk back! Hold ' + K.key(Tn, 'left') : 'Wait for ' + NAMES[Yn], sx(T), Lens.sy(GY - 150), C.gold, q.tight && q.pull < 0.97); }
      else if (q.ph === 'fly' && q.t < 1.7) { P.say(Yn, 'Steer! ' + K.key(Yn, 'up') + ' ' + K.key(Yn, 'down'), sx(Y) - 60, Lens.sy(Y.y - 62), C.gold, true, sx(Y)); P.say(Tn, 'Steer! ' + K.key(Tn, 'up') + ' ' + K.key(Tn, 'down'), sx(T) + 70, Lens.sy(T.y - 62), C.gold, true, sx(T)); }
      return;
    }
    if (st.state !== 'go') return;
    {
      let s = null, col = C.gold, pulse = false;
      if (pl.stage === 'get') { s = pl.lift.act ? 'Lift the bus! ' + K.key(Tn, 'act') : 'To the bus ' + K.key(Tn, st.bus.x > T.x ? 'right' : 'left'); pulse = !!pl.lift.act; }
      else if (pl.lift.why === 'wire' || pl.lift.why === 'wirewait') { if (Math.abs(T.x - pl.lift.x) < 90) { s = pl.wire ? 'Wait for ' + NAMES[Yn] + ' to grab it' : 'Wait for the wire!'; col = '#cfeaea'; } }
      else if (pl.stage === 'cross') { s = first ? 'Walk across ' + NAMES[Yn] + '! ' + K.key(Tn, 'right') : 'Go! ' + K.key(Tn, 'right'); pulse = true; }
      else if (pl.stage === 'walk' || pl.stage === 'span') { if (T.x > pl.lift.x - 70) { s = Y.st === 'span' ? 'Cross now ' + K.key(Tn, 'right') : 'Wait for ' + NAMES[Yn] + ' to stretch'; col = Y.st === 'span' ? C.gold : '#ffe7a8'; } }
      else if (pl.stage === 'end' && first) { s = 'To the gate ' + K.key(Tn, 'right'); col = '#ffe7a8'; }
      if (T.st === 'run') P.say(Tn, s, sx(T), sy(T), col, pulse);
    }
    {
      let s = null, col = C.gold, pulse = false;
      if (Y.st === 'span') { s = pl.str.act ? 'Hold on!' : 'Let go to boing over!'; col = pl.str.act ? '#d9ffd0' : C.gold; pulse = !pl.str.act; }
      else if (Y.st === 'wire') { s = pl.str.why === 'wire' ? 'Hold it aside!' : 'Let go!'; col = '#cfeaea'; }
      else if (pl.str.why === 'wire') { s = pl.str.act ? 'Grab the wire! Hold ' + K.key(Yn, 'act') : 'Under the wire ' + K.key(Yn, pl.str.x > Y.x ? 'right' : 'left'); pulse = !!pl.str.act; }
      else if (pl.str.why === 'over') { s = pl.str.act ? 'Tap ' + K.key(Yn, 'act') + ' to boing over!' : 'To the edge ' + K.key(Yn, pl.str.x > Y.x ? 'right' : 'left'); pulse = !!pl.str.act; }
      else if (pl.stage === 'span') { s = 'Hold ' + K.key(Yn, 'act') + ' to stretch!'; pulse = true; }
      else if (pl.G && pl.stage !== 'end' && Math.abs(pl.str.x - Y.x) > 30 && (first || Y.x < pl.G.a - 400)) { s = 'To the gap\'s edge ' + K.key(Yn, pl.str.x > Y.x ? 'right' : 'left'); col = '#ffe7a8'; }
      if (Y.st === 'run' || Y.st === 'span' || Y.st === 'wire') P.say(Yn, s, Y.st === 'span' ? clamp(Lens.sx((st.span.feet === 'a' ? st.span.b : st.span.a) - cx), 80, W - 80) : sx(Y) + (Y.st === 'wire' ? 70 : 0), Y.st === 'span' ? Lens.sy(GY - 56) : sy(Y), col, pulse, Y.st === 'wire' ? sx(Y) : undefined);
    }
  }

  MODES.bridge = {
    S, compile, plan, gaps,
    medals: { bronze: 'Get the buses across the bridge', goals: [
      { key: 'time', gold: S.goldT, silver: S.silverT },
      { key: 'bad', gold: 2, silver: 8, text: n => (n ? `${n} or fewer slips and zaps` : 'No slips and zaps'), gap: (v, n) => `${Math.max(1, Math.ceil(v - n))} fewer slips and zaps` },
      { key: 'badges', gold: 0.7, more: true, pct: true, word: 'the hero badges' },
    ] },
    medalValues() { const st = G.mst, s = st.stats; return s ? { bad: s.slips + s.zaps, badges: st.badge / (st.totalBadge || 1) } : {}; },
    setup(st, L) {
      st.stats = { lifts: 0, spans: 0, slips: 0, zaps: 0, wires: 0, helps: 0, roomT: [] };
      st.badge = 0; st.inT = [G.time, G.time]; st.personT = G.time; st.clock = 0;
      const def = LEVELS[G.levelIndex];
      st.totalBadge = (def.rooms || [def]).reduce((n, r) => n + compile(Object.assign({}, def, r)).badges.length, 0) + S.flyStars;
      for (const row of L.grid) row.fill('.');
      room(st, L, 0); K.book.open(st);
    },
    room(k, L) { const st = G.mst; st.inT = [G.time, G.time]; st.personT = G.time; st.goldUsed = false; for (const row of L.grid) row.fill('.'); room(st, L, k); },
    step(dt) { tick(G.mst, dt); },
    draw() { const st = G.mst; if (!st.c) return; draw(st); K.hide(st); },
    drawTop() { const st = G.mst; K.unhide(st); if (st.c) drawTop(st); },
    motes() { K.motes(); },
    pictures() {
      K.pictures((look, k, st) => {
        const end = st.c.endX + 360 - W, T = st.run[st.lift], b = st.bus, crack = n => ({ c: Object.assign({}, st.c, { segs: st.c.segs.map(s => (s.crack ? Object.assign({}, s, { t: n * 0.46 }) : s)) }) });
        for (let i = 0; i < 34; i++) look({ clock: i * 2.3, cam: { x: i * 260 % Math.max(1, end) } }); for (let n = 0; n < 6; n++) look({ x: [0, end, 500], joy: n % 2, ...crack(n) }); look({ x: [0, end, 500], c: Object.assign({}, st.c, { segs: st.c.segs.map(s => (s.crack ? Object.assign({}, s, { gone: true, fall: 1 }) : s)) }) });
        look({ x: 0, bus: Object.assign({}, b, { x: 300, held: true, y: GY - 60 }) }); look({ x: 0, joy: 1, lumps: [0.2, 0.6, 0.9].map((q, i) => ({ x: 200 + i * 90, y: 300, r: 0, q })), bus: Object.assign({}, b, { x: 420 }) });
        if (!st.edge) return; const sl = o => Object.assign({ ph: 'set', t: 0.8, pull: 0, tight: false, px: st.edge - 44, tx0: T.x, yx0: T.x, bx0: b.x, oy: 0, vy: 0 }, o), at = st.edge - W * 0.56;
        look({ x: at, state: 'sling', sl: sl({}) }); look({ x: at, state: 'sling', sl: sl({ ph: 'aim', pull: 0.5, tight: true }) }); for (let i = 0; i < 8; i++) look({ x: st.edge + i * 300, state: 'sling', sl: sl({ ph: 'fly', t: i * 0.3, land: st.edge + 2100 }), bus: Object.assign({}, b, { x: st.edge + 400 + i * 300, y: 200, held: false, rot: 0.1 }) });
        for (let i = 0; i < 3; i++) look({ x: st.edge + 1500 + i * 300, state: 'end', endT: 1 + i, sl: sl({ ph: 'fly', t: 9, land: st.edge + 2100 }), bus: Object.assign({}, b, { x: st.edge + 2100 }) });
      });
    },
    hud() { const st = G.mst; if (st.c) hud(st); },
    printPage() { if (G.mst.c) { K.page(); K.book.grab(); } },
    stats() {
      const st = G.mst, s = st.stats;
      if (!s) return [];
      const bad = s.slips + s.zaps;
      const out = [
        { label: 'Hero badges', value: st.badge + ' of ' + st.totalBadge },
        { label: 'Stretches', value: String(s.spans) },
        ...(s.sling ? [{ label: 'Slingshot', value: s.sling + '%' }] : []),
        { label: 'Slips and zaps', value: String(bad) },
      ];
      out.push('Bus lifts: ' + s.lifts + '. Live wires held: ' + s.wires + '. Every passenger made it off the bridge!');
      const hl = K.helpLine(s.helps); if (hl) out.push(hl);
      return out;
    },
  };

  /* ---------- the level ---------- */
  HEROCITY.defs.bridge = {
    name: 'Bridge Collapse', world: 31, kind: 'team', loadScene: 'w32noon', painted: true, mode: 'bridge', ownStep: true, ownHUD: true, ownPills: true, noFalls: true, roomWord: 'Part', recordName: 'Bridge Collapse 2',
    jobs: {
      stretchy: { title: 'Stretchy hero', act: 'stretch', legend: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump',
        howTo: ['Hold stretch at a gap to become a bridge.', 'Hold stretch under a live wire to keep it aside.'] },
      strong: { title: 'Strong hero', act: 'lift', legend: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump',
        howTo: ['Lift picks up the bus; lift again sets it down.', 'Walk over the rubber bridge.'] },
    },
    jobOf: 'stretchy',
    tip: 'Save the buses! Pip stretches over the gaps to become a bridge, Bo lifts the bus and carries it across.',
    act: { label: 'lift', labels: ['stretch', 'lift'] },
    map: K.stubMap(),
    rooms: [
      { title: 'Rush Hour', narr: 'THE BRIDGE IS BREAKING!', stretchy: 0, safe: 'Tower 1',
        course: ['r520', 'b', 'd', 'r200', 'd120', 'r120', 'G', 'g170', 'r260', 'd', 'r200', 'G', 'g200', 'r300', 'd140', 'r180', 'G', 'g170', 'r480'] },
      { title: 'The Shipping Lane', narr: 'THE ZOO BUS NEXT! MIND THE CRACKS!', stretchy: 0, safe: 'Tower 2',
        course: ['r520', 'b', 'd', 'r180', 'G', 'g210', 'r220', 'c170', 'r200', 'd130', 'r140', 'G', 'g240', 'r260', 'd', 'r160', 'c160', 'r220', 'G', 'g190', 'r180', 'd140', 'r480'] },
      { title: 'Live Wires', narr: 'A STORM! LUCKILY, RUBBER LOVES ELECTRICITY...', stretchy: 0, safe: 'Tower 3',
        course: ['r520', 'b', 'd', 'r180', 'w', 'r230', 'G', 'g220', 'r280', 'w', 'r200', 'd140', 'r140', 'G', 'g260', 'r200', 'c170', 'r240', 'w', 'r220', 'G', 'g200', 'r260', 'w', 'r220', 'r300'] },
      { title: 'The Last Tower', narr: 'IT\'S ALL COMING DOWN! RUN!', stretchy: 0, safe: 'The end', fall: true,
        course: ['r520', 'b', 'd', 'r200', 'G', 'g220', 'r260', 'w', 'r180', 'c170', 'r220', 'd140', 'r140', 'G', 'g260', 'r260', 'w', 'r220', 'G', 'g210', 'r200', 'c160', 'r220', 'd', 'r500'] },
    ],
  };

  /* ---------- sounds ---------- */
  Sfx.extra.bridgeJump = function (p) { this.tone(p ? 330 : 392, 0.1, 'triangle', 0.035, p ? 520 : 620); };
  Sfx.extra.bridgeStretch = function () { this.tone(220, 0.3, 'sine', 0.04, 660); this.tone(330, 0.2, 'triangle', 0.02, 880, 0.1); };
  Sfx.extra.bridgeSnap = function () { this.tone(900, 0.06, 'square', 0.04, 200); this.tone(160, 0.3, 'sine', 0.05, 60, 0.04); };
  Sfx.extra.bridgeLift = function () { this.tone(140, 0.2, 'sawtooth', 0.03, 300); this.tone(400, 0.12, 'triangle', 0.03, 600, 0.15); };
  Sfx.extra.bridgeCrack = function () { this.tone(300, 0.05, 'square', 0.025, 120); this.tone(200, 0.06, 'square', 0.02, 90, 0.08); };
  Sfx.extra.bridgeCollapse = function () { this.tone(120, 0.6, 'sawtooth', 0.04, 40); this.tone(80, 0.5, 'square', 0.02, 40, 0.1); };
  Sfx.extra.bridgeCrackle = function () { for (let k = 0; k < 4; k++) this.tone(1400 + k * 300, 0.03, 'square', 0.012, 900, k * 0.07); };
  Sfx.extra.bridgeThunder = function () { this.tone(70, 1.2, 'sawtooth', 0.03, 36); this.tone(48, 1.4, 'sine', 0.05, 30, 0.1); };
  Sfx.extra.bridgeCreak = function (p) { p = p || 1; this.tone(150 * p, 0.12, 'sawtooth', 0.025, 210 * p); };
  Sfx.extra.bridgeWhoosh = function () { this.tone(200, 1.2, 'sawtooth', 0.025, 1200); this.tone(420, 1.1, 'triangle', 0.04, 1600, 0.06); };
  Sfx.extra.bridgeFanfare = function () { [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.055, null, i * 0.11)); };
})();
