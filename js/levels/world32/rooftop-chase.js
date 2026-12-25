/* Pip & Bo - Level 32-3 Rooftop Chase (team, World 32 Superhero City). */
'use strict';

/* ===== 32-3 Rooftop Chase (mode 'roofchase', team, scrolls right, Gavyn's pick; rebuilt Dec 2026) =====
   Gavyn's pick: "chase a jewel thief. One hero swings on web-lines across the gaps, and the other turns invisible to get
   past guard drones."
   One chase over four neighbourhoods, each a panel of a comic page (K.book): the museum quarter under a huge moon, neon alley,
   the building site before dawn and the old town at sunrise. The thief is the Magpie: too much loot to fly, so it runs ahead and
   drops jewels. The pictures are in rooftop-art.js (HEROCITY.roofArt). The mode owns the tick, the camera and the picture
   (def.ownStep + ownHUD + noFalls); the engine grid is only spawns. World px; every building is a solid block from its roof
   down. A Lens leans in on the heroes (paint only).
   BOTH run ◀ ▶ and jump ▲: small gaps between buildings, steps, air-conditioner boxes and vents are plain jumps.
   PIP, THE WEB-SLINGER, all level long, gets both of them over the WIDE gaps. At the edge of one, tap the action ('web'):
     a web line shoots up to the hook over the gap. The partner taps their action next to the web-slinger to hold on, and off
     they swing. Tap the action again to let go: "Let go!" and a green spot light up while a let-go would land you on the far
     roof. Hang on too long and you swing back to the start; let go too early and you drop: the web catches you both and
     hauls you back up (a Slip).
   BO, THE GHOST, all level long, HOLDS the action ('vanish') to turn invisible, and Pip right next to Bo (holding hands)
     turns invisible too. The power meter (on Bo's badge) drains (faster for two) and refills while visible. GUARD DRONES patrol
     some roofs with searchlights: anyone seen in a beam for a moment is SPOTTED: an alarm, a net, and both are sent
     back to the roof before that drone.
   FALLING into a gap: the web catches you and pulls you back to the last roof you stood on (a Slip).
   THE AIRSHIP (st.air, end of part 4): the Magpie flaps up to its airship. Pip webs it (tap), Bo holds on (tap), and it drags
     them over the city: Pip TAPS to climb the line while a searchlight comes on every few seconds and Bo HOLDS to keep them
     both invisible in it. Seen = the line slips back a bit (a Spot). At the top: GOTCHA! It always works out in the end.
   ROOF FANS (parts 2 and 4, token F): step on the grille and it blows you up onto the tall house next to it.
   PIPES (part 3, token P): the Magpie kicks three pipes off a pile, one after another, and they roll back at you: jump over
     them. A hit is a Bonk (counts as a Slip): you stumble back.
   JEWELS the thief dropped: on the roofs, up high, some hanging right where a good swing goes, and S.airJewels on the line.
   GOLD HELP (only while both are playing, announced, counted): 3 slips or spots in a part = gold goggles: the drone
     beams get narrower and the ghost's meter lasts twice as long for the rest of the part.
   IDLE: no person presses anything for 12 s: "Taking a break", the drones hover still and the clock stops.
   MEDAL goals (MODES.roofchase.medals, js/medals.js): Gold <= S.goldT with <= 2 slips+spots and >= 70% of the jewels;
   Silver <= S.silverT with <= 8.
   MODES.roofchase.plan(st) says what each job should do now (the prompts and the computer brain read it).
   Everything lives inside this block; sounds are Sfx.extra.roofchase*. */
(() => {
  const K = HEROCITY, Art = K.roofArt, TAU = Math.PI * 2, INK = K.INK, HS = 1.4; // (HS: how much bigger the heroes are drawn than they are)
  const S = {
    runV: 275, acc: 2400, jumpV: 560, g: 1800, maxFall: 1100, bw: 22, bh: 26, edgeR: 76, grabR: 46, hangH: 26, push: 300,
    shareR: 52, drainOne: 0.12, drainTwo: 0.19, refill: 0.2, refillWait: 0.5, relockAt: 0.3, cone: 0.22, sweep: 0.42,
    seeR: 600, seeT: 0.25, netT: 1.2, rescueT: 0.9, leash: 520, jewelR: 22, idleWait: 12, goldT: 155, silverT: 250,
    reel: 0.018, slip: 0.02, lose: 0.2, airJewels: 12, airV: 330,
  };

  /* ---------- the course ----------
     tokens: 'R300:380' a building 300 wide with its roof at y 380; 'g70' a small gap (jump it); 'G240' a wide gap with a
     hook over it (web); 'a120' an air-conditioner box 120 px into the last building; 'v200' a vent there; 'T150' a water
     tower (scenery); 'D60:520' a guard drone patrolling from 60 to 520 px into the last building
     (its beams reach across neighbours); 'j120:40' a jewel 120 px in, 40 px up; 'F320:240' a roof fan 320 px in that blows you 240 px up;
     'P700' a pile of pipes 700 px in; 'J' three jewels along the next wide
     gap's swing. */
  function compile(def) {
    const c = { b: [], props: [], deco: [], gaps: [], drones: [], jewels: [], fans: [], piles: [], endX: 0 };
    let x = 0, last = null, pendJ = false;
    for (const tok of def.course) {
      const k = tok[0], a = tok.slice(1).split(':').map(Number);
      if (k === 'R') { last = { x0: x, x1: x + a[0], top: a[1], seed: c.b.length * 7 + 3 }; c.b.push(last); x += a[0]; }
      else if (k === 'g') { c.gaps.push({ a: x, b: x + a[0], wide: false }); x += a[0]; }
      else if (k === 'G') {
        const g = { a: x, b: x + a[0], wide: true };
        c.gaps.push(g); x += a[0];
        if (pendJ) { g.jewels = true; pendJ = false; }
      }
      else if (k === 'a') c.props.push({ kind: 'ac', x0: last.x0 + a[0], x1: last.x0 + a[0] + 44, top: last.top - 30, base: last.top });
      else if (k === 'v') c.props.push({ kind: 'vent', x0: last.x0 + a[0], x1: last.x0 + a[0] + 30, top: last.top - 38, base: last.top });
      else if (k === 'T') c.deco.push({ kind: 'tower', x: last.x0 + a[0], y: last.top });
      else if (k === 'n') c.deco.push({ kind: 'antenna', x: last.x0 + a[0], y: last.top });
      else if (k === 'D') c.drones.push({ xa: last.x0 + a[0], xb: last.x0 + a[1], y: 0, x: last.x0 + a[0], dir: 1, ph: K.hash(x) * 6, see: [0, 0], alarm: 0 });
      else if (k === 'j') c.jewels.push({ x: last.x0 + a[0], y: last.top - (a[1] || 30), got: false, col: Math.floor(K.hash(x + a[0]) * 3) });
      else if (k === 'F') c.fans.push({ x: last.x0 + a[0], y: last.top, v: Math.sqrt(2 * S.g * a[1]), t: 9 });
      else if (k === 'P') c.piles.push({ x: last.x0 + a[0], y: last.top, b: last, on: false, n: 3, t: 0 });
      else if (k === 'J') pendJ = true;
    }
    c.endX = x - 220;
    // the hooks over the wide gaps, the drones' height and their safe ends
    for (const g of c.gaps) {
      if (!g.wide) continue;
      const L = c.b.find(b => Math.abs(b.x1 - g.a) < 1), R = c.b.find(b => Math.abs(b.x0 - g.b) < 1);
      g.L = L; g.R = R; g.ax = (g.a + g.b) / 2 + 10; g.ay = Math.min(L.top, R.top) - 230;
      if (g.jewels) for (let i = 0; i < 3; i++) { const u = (i - 1) * 0.3, r = Math.hypot(g.ax - g.a + 22, L.top - 13 - g.ay) + 8; c.jewels.push({ x: g.ax + Math.sin(u) * r, y: g.ay + Math.cos(u) * r, got: false, col: i }); }
    }
    for (const d of c.drones) {
      const tops = c.b.filter(b => b.x1 > d.xa - 60 && b.x0 < d.xb + 60).map(b => b.top);
      d.y = Math.min(...tops) - 230; d.enter = d.xa - 230; d.exit = d.xb + 230;
    }
    return c;
  }
  const roofAt = (c, x) => c.b.find(b => x >= b.x0 && x <= b.x1) || null;
  const boxes = c => c.b.map(b => ({ x0: b.x0, x1: b.x1, top: b.top, bot: 4000 })).concat(c.props.map(p => ({ x0: p.x0, x1: p.x1, top: p.top, bot: p.base })));

  /* ---------- a stretch (one room) ---------- */
  const newRunner = (id, job, x, y) => ({ id, job, x, y, vx: 0, vy: 0, face: 1, grounded: true, st: 'run', t: 0, stun: 0, sq: 0, safeX: x, safeY: y, inv: false, rx0: 0, ry0: 0, rx1: 0, ry1: 0, rt: 0 });
  function room(st, L, k) {
    const def = L.def;
    st.k = k; st.web = 0; st.gho = 1; st.title = def.title || ''; st.last = !!def.ship; st.air = null;
    st.c = compile(def); st.box = boxes(st.c);
    const top0 = st.c.b[0].top;
    st.run = [0, 1].map(id => newRunner(id, id === st.web ? 'web' : 'ghost', id === st.web ? 150 : 110, top0));
    st.pipes = []; st.meter = 1; st.lock = false; st.offT = 1; st.swing = null; st.net = null;
    { const q = st.c.b.find(b => b.x1 > 640), x = Math.max(640, q.x0 + 60); st.thief = { x, y: q.top, vy: 0, t: 0, fly: 0 }; }
    st.state = 'go'; st.endT = 0; st.party = false; st.cleared = false; st.lastRoom = false; st.gold = false;
    st.rc = { bad: 0 }; st.segStart = G.time; st.clock = st.clock || 0;
    st.cam = { x: 0, y: 0 };
    st.narrT = 0; K.fx(st); labels(st); cam(st, 9); const v = view(st); Lens.cut(v.z, v.x, v.y); mirror(st);
  }
  function labels(st) { const w = []; w[st.web] = 'web'; w[st.gho] = 'vanish'; K.actLabels(w, 'web'); }

  /* ---------- the tick ---------- */
  function tick(st, dt) {
    if (!st.c) return;
    if (K.book.turning(st, dt)) { G.time -= dt; for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; } return; }
    K.track(st);
    st.waiting = (st.state === 'go' || st.state === 'air' && st.air.ph !== 'show' && st.air.ph !== 'end') && K.idle(st, dt, S.idleWait);
    const live = !st.waiting && st.state === 'go';
    st.clock += dt; st.narrT += dt;
    if (live) power(st, dt);
    if (st.state === 'air') { if (!st.waiting) airStep(st, dt); } else for (const r of st.run) runner(st, r, dt, live);
    for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; }
    if (live) { swingStep(st, dt); apart(st, dt); drones(st, dt); pipes(st, dt); jewels(st); leash(st, dt); goal(st); }
    if (st.net) netStep(st, dt);
    if (st.state !== 'air') thief(st, dt);
    if (st.state === 'end') endStep(st, dt);
    cam(st, dt); { const v = view(st); Lens.to(dt, v.z, v.x, v.y, 2.2); }
    K.tickFx(st, dt);
    mirror(st);
  }
  // the ghost's power: hold to vanish, the meter drains (more for two) and refills while visible
  function power(st, dt) {
    const Gh = st.run[st.gho], Wb = st.run[st.web], i = G.players[st.gho].input;
    const can = Gh.stun <= 0 && Gh.st === 'run' && !st.lock;
    const want = i.act && can;
    if (want && !Gh.inv) Sfx.play('roofchaseVanish');
    Gh.inv = want && st.meter > 0;
    const share = Gh.inv && Wb.st === 'run' && Math.abs(Wb.x - Gh.x) < S.shareR && Math.abs(Wb.y - Gh.y) < 100 && Wb.stun <= 0;
    Wb.inv = share;
    if (Gh.inv) {
      st.offT = 0;
      st.meter -= dt * (share ? S.drainTwo : S.drainOne) * (st.gold ? 0.5 : 1);
      if (st.meter <= 0) { st.meter = 0; st.lock = true; Gh.inv = false; Wb.inv = false; Sfx.play('roofchaseFizz'); K.pop(st, Gh.x, Gh.y - 60, 'Out of power!', '#ffd0c8', 20); }
    } else {
      st.offT += dt;
      if (st.offT > S.refillWait) st.meter = Math.min(1, st.meter + dt * S.refill);
      if (st.lock && st.meter >= S.relockAt) st.lock = false;
    }
    if (i.act && st.lock && G.players[st.gho].pendingAct) K.hint(st, Gh.id, 'Recharging... wait a moment', 1.4);
  }
  function runner(st, r, dt, live) {
    r.t += dt;
    if (r.sq > 0) r.sq = Math.max(0, r.sq - dt * 4);
    if (r.stun > 0) { r.stun -= dt; r.vx = approach(r.vx, 0, 900 * dt); }
    if (r.st === 'rescue') { rescueStep(st, r, dt); return; }
    if (r.st === 'swing' && r.job === 'web' && live && r.stun <= 0 && G.players[r.id].pendingAct && st.swing && st.swing.state === 'swing') { if (st.swing.th > 0) letGo(st); return; }
    if (r.st === 'swing' || r.st === 'fly' || r.st === 'ride' || r.st === 'net') return;
    const p = G.players[r.id], ok = live && r.stun <= 0, i = ok ? p.input : NO_INPUT, jump = ok && p.pendingJump, act = ok && p.pendingAct;
    if (r.job === 'web' && act) webPress(st, r);
    if (r.job === 'ghost' && act && st.swing && st.swing.state === 'ready') grab(st, r);
    if (r.st === 'aim') { r.vx = 0; fall(st, r, dt); return; }
    const want = (i.right ? 1 : 0) - (i.left ? 1 : 0);
    if (want) r.face = want;
    if (r.stun <= 0) r.vx = approach(r.vx, want * S.runV, (r.grounded ? S.acc : S.acc * 0.55) * dt);
    if (jump && r.grounded) { r.vy = -S.jumpV; r.grounded = false; Sfx.play('roofchaseJump', r.id); }
    moveX(st, r, dt);
    r.push = want && r.grounded && Math.abs(r.vx) < 8 ? (r.push || 0) + dt : Math.max(0, (r.push || 0) - dt * 2);   // (walking against a wall)
    fall(st, r, dt);
    if (r.grounded) for (const f of st.c.fans) if (Math.abs(r.x - f.x) < 32 && Math.abs(r.y - f.y) < 1) {
      r.vy = -f.v; r.grounded = false; f.t = 0; Sfx.play('roofchaseFan'); K.sound(st, f.x - 70, f.y - 90, 'FWOOOSH!', { size: 30, c1: '#ffffff', c2: '#2f8a80' }); K.dust(st, r.x, r.y, null, 6);
    }
  }
  function moveX(st, r, dt) {
    const hw = S.bw / 2;
    let nx = r.x + r.vx * dt;
    for (const b of st.box) {
      if (r.y <= b.top + 0.5 || r.y - S.bh >= b.bot) continue;
      if (nx + hw > b.x0 && nx - hw < b.x1) { if (r.x <= (b.x0 + b.x1) / 2) nx = Math.min(nx, b.x0 - hw); else nx = Math.max(nx, b.x1 + hw); r.vx = 0; }
    }
    r.x = clamp(nx, 20, st.c.endX + 400);
  }
  function fall(st, r, dt) {
    const hw = S.bw / 2;
    if (r.grounded) {
      const on = st.box.some(b => r.x + hw > b.x0 + 1 && r.x - hw < b.x1 - 1 && Math.abs(r.y - b.top) < 1);
      if (on) { const R = roofAt(st.c, r.x); if (R && r.x > R.x0 + 14 && r.x < R.x1 - 14 && Math.abs(r.y - R.top) < 1) { r.safeX = r.x; r.safeY = r.y; } return; }
      r.grounded = false;
    }
    r.vy = Math.min(S.maxFall, r.vy + S.g * dt);
    const ny = r.y + r.vy * dt;
    if (r.vy >= 0) {
      for (const b of st.box) {
        if (r.y <= b.top + 0.5 && ny >= b.top && r.x + hw > b.x0 + 1 && r.x - hw < b.x1 - 1) { r.y = b.top; r.vy = 0; r.grounded = true; r.sq = 0.6; return; }
      }
    } else {
      for (const b of st.box) if (b.bot < 1000 && r.y - S.bh >= b.bot - 0.5 && ny - S.bh < b.bot && r.x + hw > b.x0 && r.x - hw < b.x1) { r.vy = 0; return; }
    }
    r.y = ny;
    if (r.y > 640) dropped(st, r);
  }
  function dropped(st, r) {
    st.stats.slips++; st.rc.bad++; r.fell = G.time + 12;       // (for 12 s they are told when to jump)
    r.st = 'rescue'; r.rt = 0; r.rx0 = r.x; r.ry0 = Math.min(r.y, 700); { const R = roofAt(st.c, r.safeX), m = R ? Math.min(60, (R.x1 - R.x0) / 3) : 0; r.rx1 = R ? clamp(r.safeX, R.x0 + m, R.x1 - m) : r.safeX; r.ry1 = r.safeY; if (st.box.some(b => b.bot < 1000 && Math.abs((b.x0 + b.x1) / 2 - r.rx1) < 34)) r.rx1 = r.safeX; } r.vx = 0; r.vy = 0; r.inv = false;
    // (never set down with a wide street between them and their partner: whoever runs back into it over and over would be shut out)
    const mate = st.run[1 - r.id], mx = mate.st === 'run' || mate.st === 'aim' ? mate.x : mate.st === 'rescue' ? mate.rx1 : null;
    if (mx !== null && st.c.gaps.some(q => q.wide && r.rx1 <= q.a + 12 !== mx <= q.a + 12)) over(st, r, { x: mx });
    // the third fall into the same small gap: the web line sets them down on the other side
    const s = st.c.gaps.find(q => !q.wide && r.x > q.a - 14 && r.x < q.b + 14), way = r.safeX < r.x ? 1 : -1; if (s) { r.trip = r.trip && r.trip.g === s ? { g: s, n: r.trip.n + 1 } : { g: s, n: 1 }; if (r.trip.n >= 3) { const R = roofAt(st.c, way > 0 ? s.b + 30 : s.a - 30); if (R) { r.rx1 = clamp(way > 0 ? s.b + 50 : s.a - 50, R.x0 + 16, R.x1 - 16); r.ry1 = R.top; r.trip = null; } } }
    Sfx.play('roofchaseThwip'); Sfx.play('shrunkSquee');
    K.pop(st, r.x, 420, 'Thwip! Caught!', K.PCOL[st.web], 24);
    goldCheck(st);
  }
  // up beside the partner, on their side of a wide street
  function over(st, r, mate) { const R = roofAt(st.c, mate.x) || st.c.b.find(b => mate.x > b.x0 - 14 && mate.x < b.x1 + 14); if (R) { r.rx1 = clamp(mate.x - 30, R.x0 + 20, R.x1 - 20); r.ry1 = R.top; } }
  // the two stand on different sides of a wide street (somebody fell back in): the web line fetches the one behind
  function apart(st, dt) {
    const [A, B] = st.run[0].x < st.run[1].x ? st.run : [st.run[1], st.run[0]], ok = r => (r.st === 'run' || r.st === 'aim') && r.grounded;   // (also while the web-slinger already holds a line for a partner who can't come)
    const far = !(st.swing && st.swing.state !== 'ready') && !st.fly && ok(A) && ok(B) && st.c.gaps.some(g => g.wide && A.x <= g.a + 12 && B.x >= g.b - 12);
    st.apart = far ? (st.apart || 0) + dt : 0; if (st.apart < 1.2) return;
    st.apart = 0; A.st = 'rescue'; A.rt = 0; A.rx0 = A.x; A.ry0 = A.y; A.rx1 = A.x; A.ry1 = A.y; A.vx = 0; A.vy = 0; A.inv = false; over(st, A, B);
    Sfx.play('roofchaseThwip'); K.pop(st, A.x, A.y - 80, A.job === 'web' ? 'Thwip! Wait for me!' : 'Thwip! Got you!', K.PCOL[st.web], 24);
  }
  function rescueStep(st, r, dt) {
    r.rt += dt;
    const u = clamp(r.rt / S.rescueT, 0, 1);
    r.x = K.lerp(r.rx0, r.rx1, K.smooth(u)); r.y = K.lerp(r.ry0, r.ry1, K.smooth(u)) - Math.sin(u * Math.PI) * 140;
    if (u >= 1) { r.st = 'run'; r.x = r.rx1; r.y = r.ry1; r.grounded = true; r.vy = 0; r.sq = 1; r.stun = 0.25; }
  }

  /* ---------- the web swing ---------- */
  // the wide gap whose near edge the web-slinger stands at
  function gapAt(st, r) {
    if (!r.grounded) return null;
    return st.c.gaps.find(g => g.wide && r.x <= g.a + S.bw / 2 && g.a - r.x <= S.edgeR && Math.abs(r.y - g.L.top) < 1) || null;
  }
  function webPress(st, r) {
    const sw = st.swing;
    // (a second press straight after the first is ignored, so mashing the button doesn't undo the web line; and
    // there's no letting go before the swing passes its lowest point, where it could only drop them)
    if (sw && sw.state === 'ready') { if (sw.t > 0.5) { st.swing = null; r.st = 'run'; Sfx.play('roofchaseSnip'); } return; }
    if (sw && sw.state === 'swing') { if (sw.th > 0) letGo(st); return; }
    if (r.st !== 'run' || !r.grounded) return;
    const g = gapAt(st, r);
    if (!g) {
      const near = st.c.gaps.find(q => q.wide && r.x <= q.a && q.a - r.x < 240);
      K.hintOnce(st, near ? 'webEdge' + st.k : 'webWhere' + st.k, r.id, near ? 'Closer to the edge, then ' + K.key(r.id, 'act') : 'Web lines are for the wide gaps');
      return;
    }
    st.swing = { g, state: 'ready', t: 0 };
    r.st = 'aim'; r.vx = 0; r.face = 1;
    Sfx.play('roofchaseThwip'); K.part(st, g.ax, g.ay, 0, 0, 0.4, '#ffffff', 6, 0, 'star');
    K.sound(st, g.ax + 40, g.ay - 40, 'THWIP!', { size: 30 });
    if (!K.quiet(st.gho)) K.hint(st, st.gho, 'Hold on to ' + NAMES[r.id] + ': ' + K.key(st.gho, 'act') + ' next to them');
  }
  function grab(st, r) {
    const sw = st.swing, Wb = st.run[st.web];
    if (Math.abs(r.x - Wb.x) > S.grabR || Math.abs(r.y - Wb.y) > 30 || !r.grounded) { K.hint(st, r.id, 'Get right next to ' + NAMES[Wb.id] + '!', 1.6); return; }
    const g = sw.g, px = Wb.x, py = Wb.y - 13, dx = px - g.ax, dy = py - g.ay;
    sw.state = 'swing'; sw.t = 0; sw.len = Math.hypot(dx, dy); sw.th = Math.atan2(dx, dy); sw.th0 = sw.th;
    // a push off the edge: enough to come up well above the far roof (a higher roof needs a harder push)
    const rise = Math.max(0, Wb.y - g.R.top) + 50, cap = Math.sqrt(Math.max(1, 2 * S.g * sw.len * (Math.cos(sw.th0) - 0.12)));
    sw.w = Math.min(cap, Math.max(S.push, Math.sqrt(2 * S.g * rise))) / sw.len;
    sw.x0 = Wb.x; sw.y0 = Wb.y;
    Wb.st = 'swing'; r.st = 'swing'; Wb.inv = false; r.inv = false;
    if (st.hints) st.hints[r.id] = null;
    Sfx.play('roofchaseSwing'); st.stats.swings++;
    swingPos(st);
  }
  function swingPos(st) {
    const sw = st.swing, g = sw.g, Wb = st.run[st.web], Gh = st.run[st.gho];
    const hx = g.ax + Math.sin(sw.th) * sw.len, hy = g.ay + Math.cos(sw.th) * sw.len;
    Wb.x = hx; Wb.y = hy + 13; Gh.x = hx - 4; Gh.y = hy + 13 + S.hangH;
    Wb.face = sw.w >= 0 ? 1 : -1; Gh.face = Wb.face;
  }
  // where a let-go right now would land: { x, ok (on the far roof, clear of the edge) }
  function predict(st) {
    const sw = st.swing;
    if (!sw || sw.state !== 'swing') return null;
    const g = sw.g, hw = S.bw / 2, h = DT;
    // the same steps as flyStep: move x against the boxes, then fall onto a top
    let x = g.ax + Math.sin(sw.th) * sw.len, y = g.ay + Math.cos(sw.th) * sw.len + 13;
    const vx = sw.len * sw.w * Math.cos(sw.th);
    let vy = -sw.len * sw.w * Math.sin(sw.th);
    for (let k = 0; k < 240; k++) {
      const nx = x + vx * h;
      for (const b of st.box) if (y > b.top + 0.5 && y - S.bh < b.bot && nx + hw > b.x0 && nx - hw < b.x1) return { x: nx, ok: false };
      x = nx;
      vy = Math.min(S.maxFall, vy + S.g * h);
      const ny = y + vy * h;
      if (vy >= 0) for (const b of st.box) if (y <= b.top + 0.5 && ny >= b.top && x + hw > b.x0 + 1 && x - hw < b.x1 - 1) {
        const R = st.c.b.find(q => q.top === b.top && x >= q.x0 - 30 && x <= q.x1 + 30);
        return { x, ok: R === g.R && x - 4 > g.b + 16, b: R || b };
      }
      y = ny;
      if (y > 620) return { x, ok: false };
    }
    return { x, ok: false };
  }
  function swingStep(st, dt) {
    const sw = st.swing;
    if (!sw) { flyStep(st, dt); return; }
    sw.t += dt;
    if (sw.state === 'ready') {
      const Wb = st.run[st.web];
      if (Wb.st !== 'aim' || Wb.stun > 0) { st.swing = null; if (Wb.st === 'aim') Wb.st = 'run'; return; }
      // ("Hold on!": a key that is down already counts, too)
      const Gh = st.run[st.gho]; if (sw.t > 0.25 && Gh.st === 'run' && Gh.stun <= 0 && Gh.grounded && G.players[st.gho].input.act && Math.abs(Gh.x - Wb.x) < S.grabR && Math.abs(Gh.y - Wb.y) < 30) grab(st, Gh);
      return;
    }
    if (sw.state !== 'swing') return;
    // a pendulum (with a little extra push on the way out so the far roof is always in reach)
    sw.w += -(S.g / sw.len) * Math.sin(sw.th) * dt;
    const th0 = sw.th;
    sw.th += sw.w * dt;
    if (th0 < 0 && sw.th >= 0) K.sound(st, sw.g.ax, sw.g.ay + sw.len - 110, 'WHOOSH!', { size: 26, c1: '#ffffff', c2: '#2f8a80' });
    swingPos(st);
    const pr = predict(st);
    sw.good = !!(pr && pr.ok);
    // swung all the way back: drop off at the start again
    if (sw.w < 0 && sw.th <= sw.th0) {
      const Wb = st.run[st.web], Gh = st.run[st.gho];
      st.swing = null;
      Wb.st = 'run'; Gh.st = 'run'; Wb.x = sw.x0; Wb.y = sw.y0; Gh.x = sw.x0 - 30; Gh.y = sw.y0; Wb.grounded = Gh.grounded = true; Wb.vx = Gh.vx = 0; Wb.vy = Gh.vy = 0;
      K.msg(st, 'Swung back! Let go when it says "Let go!"', '#ffffff', 2.4);
    }
  }
  function letGo(st) {
    const sw = st.swing, Wb = st.run[st.web], Gh = st.run[st.gho];
    const vx = sw.len * sw.w * Math.cos(sw.th), vy = -sw.len * sw.w * Math.sin(sw.th);
    st.swing = null;
    // the web-slinger flies; the ghost keeps hold of them until they land together
    st.fly = { g: sw.g, x0: sw.x0, y0: sw.y0 };
    Wb.st = 'fly'; Wb.vx = vx; Wb.vy = vy; Wb.grounded = false;
    Gh.st = 'ride'; Gh.grounded = false;
    Sfx.play('roofchaseRelease');
  }
  function flyStep(st, dt) {
    const f = st.fly;
    if (!f) return;
    const Wb = st.run[st.web], Gh = st.run[st.gho], hw = S.bw / 2;
    moveX(st, Wb, dt);
    Wb.vy = Math.min(S.maxFall, Wb.vy + S.g * dt);
    const ny = Wb.y + Wb.vy * dt;
    let landed = false;
    if (Wb.vy >= 0) for (const b of st.box) if (Wb.y <= b.top + 0.5 && ny >= b.top && Wb.x + hw > b.x0 + 1 && Wb.x - hw < b.x1 - 1) { Wb.y = b.top; landed = true; break; }
    if (!landed) Wb.y = ny;
    Gh.x = Wb.x - 4; Gh.y = Wb.y + S.hangH; Gh.face = Wb.face;
    if (landed) {
      st.fly = null;
      Wb.st = 'run'; Wb.vy = 0; Wb.grounded = true; Wb.sq = 1; Wb.vx *= 0.3;
      const R = roofAt(st.c, Wb.x) || st.c.b.find(b => Math.abs(b.top - Wb.y) < 1 && Wb.x >= b.x0 - 12 && Wb.x <= b.x1 + 12);
      Gh.st = 'run'; Gh.grounded = true; Gh.vy = 0; Gh.vx = 0; Gh.sq = 1; Gh.y = Wb.y;
      Gh.x = R ? clamp(Wb.x - 26, R.x0 + 14, R.x1 - 14) : Wb.x;
      Sfx.play('cityThud'); K.dust(st, Wb.x, Wb.y, null, 6);
      if (R && R !== f.g.L) K.pop(st, Wb.x, Wb.y - 70, ['Nice swing!', 'Thwip!', 'Made it!'][st.stats.swings % 3], '#ffffff', 22);
    } else if (Wb.y > 640) {
      // too early: the web catches both and pulls them back up to where they swung from
      st.fly = null;
      st.stats.slips++; st.rc.bad++;
      for (const [r, dx] of [[Wb, 0], [Gh, -30]]) {
        r.st = 'rescue'; r.rt = 0; r.rx0 = r.x; r.ry0 = Math.min(r.y, 700); r.rx1 = f.x0 + dx; r.ry1 = f.y0; r.vx = 0; r.vy = 0; r.inv = false;
      }
      Sfx.play('roofchaseThwip'); Sfx.play('shrunkSquee');
      K.pop(st, Wb.x, 420, 'Too soon! Thwip!', K.PCOL[st.web], 24);
      goldCheck(st);
    }
  }

  /* ---------- drones ---------- */
  const beamA = (st, d) => Math.sin(st.clock * 1.6 + d.ph) * S.sweep;
  function drones(st, dt) {
    for (const d of st.c.drones) {
      d.x += d.dir * 70 * dt;
      if (d.x > d.xb) { d.x = d.xb; d.dir = -1; } else if (d.x < d.xa) { d.x = d.xa; d.dir = 1; }
      if (d.alarm > 0) d.alarm -= dt;
      const a = beamA(st, d), half = S.cone * (st.gold ? 0.6 : 1);
      for (const r of st.run) {
        const lit = r.st === 'run' && !r.inv && seen(d, a, half, r) && clearLine(st.c, d.x, d.y + 12, r.x, r.y - 13);
        d.see[r.id] = lit ? d.see[r.id] + dt : Math.max(0, d.see[r.id] - dt * 2);
        if (d.see[r.id] >= S.seeT && !st.net) spotted(st, d, r);
      }
    }
  }
  function seen(d, a, half, r) {
    const dx = r.x - d.x, dy = r.y - 13 - (d.y + 12);
    if (dy <= 0 || Math.hypot(dx, dy) > S.seeR) return false;
    return Math.abs(Math.atan2(dx, dy) + a) < half;
  }
  // a wall in between hides them: the light stops at the first building
  function clearLine(c, x0, y0, x1, y1) {
    for (const b of c.b) for (const e of [b.x0, b.x1]) { const u = (e - x0) / (x1 - x0 || 1e-6); if (u > 0 && u < 1 && y0 + (y1 - y0) * u > b.top + 2) return false; }
    return true;
  }
  function spotted(st, d, r) {
    st.stats.spots++; st.rc.bad++;
    d.alarm = 2; d.see = [0, 0];
    st.net = { d, t: 0, x: r.x, y: r.y };
    Sfx.play('cityAlarm');
    K.pop(st, r.x, r.y - 90, 'SPOTTED!', '#ff8a7a', 28);
    K.sound(st, d.x, d.y + 60, 'ZZT!', { size: 26, c1: '#9ed6da', c2: '#c8322e' });
    for (const q of st.run) { q.st = 'net'; q.vx = 0; q.inv = false; }
    if (st.swing) st.swing = null;
    goldCheck(st);
  }
  function netStep(st, dt) {
    const n = st.net;
    if (n.t < 0.3 && n.t + dt >= 0.3) K.sound(st, n.x, n.y - 70, 'SNAG!', { size: 26, c1: '#ffffff', c2: '#c8322e' });
    n.t += dt;
    // (caught in the middle of a jump: down onto the roof with net and all, it used to hang in the air)
    for (const q of st.run) if (!q.grounded) {
      const R = roofAt(st.c, q.x), was = q.y; q.vy = Math.min(S.maxFall, Math.max(0, q.vy) + S.g * dt); q.y = Math.min(q.y + q.vy * dt, 700);
      if (R && was <= R.top + 1 && q.y >= R.top) { q.y = R.top; q.vy = 0; q.grounded = true; q.sq = 1; }
    }
    if (n.t < S.netT) return;
    st.net = null;
    // both go back to the roof before that drone
    const cp = n.d.enter - 30, R = roofAt(st.c, cp) || st.c.b[0];
    st.run.forEach((q, i) => { q.st = 'run'; q.x = clamp(cp - i * 26, R.x0 + 16, R.x1 - 16); q.y = R.top; q.grounded = true; q.vy = 0; q.sq = 1; q.stun = 0.2; });
    K.msg(st, st.rc.bad <= 1 ? 'Caught in a net! Hold hands and vanish to sneak past.' : 'Back to the start of that roof. Sneak past together!', '#ffffff', 3);
  }
  // the pipes the Magpie kicks: they roll left along their roof and drop off its end
  function pipes(st, dt) {
    const lead = Math.max(st.run[0].x, st.run[1].x);
    for (const f of st.c.fans) f.t += dt;
    for (const q of st.c.piles) {
      if (!q.on && lead > q.x - 700) { q.on = true; q.t = 0.25; K.pop(st, q.x + 40, q.y - 120, 'Catch these!', '#efd8d0', 22, { from: st.thief }); }
      if (q.on && q.n > 0 && lead < q.x - 130 && (q.t -= dt) <= 0) { q.n--; q.t = 1.95; st.pipes.push({ x: q.x - 44, y: q.y, vx: -165, vy: 0, b: q.b, a: 0, col: q.n }); Sfx.play('roofchasePipe'); K.dust(st, q.x - 40, q.y, null, 4); }
    }
    for (const q of st.pipes) {
      q.x += q.vx * dt; q.a += q.vx * dt / 17; if (q.x < q.b.x0 - 6) { q.vy += S.g * dt; q.y += q.vy * dt; }
      for (const r of st.run) if (!q.hit && r.st === 'run' && r.stun <= 0 && Math.abs(q.x - r.x) < 25 && r.y > q.y - 27 && r.y < q.y + 30) {
        q.hit = true; r.stun = 0.5; r.vx = -240; r.vy = -260; r.grounded = false; st.stats.slips++; st.rc.bad++; Sfx.play('cityThud'); Sfx.play('shrunkSquee'); K.sound(st, r.x, r.y - 80, 'BONK!', { size: 32, c1: '#f3c64c', c2: '#c8322e' }); K.spark(st, q.x, q.y - 17, 10, ['#5fd8d0', '#ffffff', '#f3c64c']); goldCheck(st);
      }
    }
    st.pipes = st.pipes.filter(q => !q.hit && q.y < 660);
  }
  // seconds until a rolling pipe reaches this runner (99 = none coming)
  function pipeIn(st, r, vx) { let t = 99; for (const q of st.pipes) if (q.vy === 0 && Math.abs(q.y - r.y) < 90 && q.x > r.x - 10) t = Math.min(t, Math.max(0, q.x - r.x - 25) / Math.max(60, vx - q.vx)); return t; }
  function goldCheck(st) {
    if (st.rc.bad >= 3 && !st.goldUsed && K.both(st)) {
      st.goldUsed = true; st.gold = true;
      K.goldHelp(st, 'Gold goggles! Drone beams are narrower and the vanish meter lasts twice as long');
    }
  }
  function jewels(st) {
    for (const r of st.run) {
      if (r.st === 'rescue' || r.st === 'net') continue;
      for (const q of st.c.jewels) {
        if (q.got || Math.abs(q.x - r.x) > S.jewelR || Math.abs(q.y - (r.y - 13)) > S.jewelR + 8) continue;
        q.got = true; st.jewel++;
        Sfx.play('cityPop', 1.1 + (st.jewel % 5) * 0.06); K.spark(st, q.x, q.y, 6, ['#9fe8ff', '#ffffff', '#dc9aa8']);
      }
    }
  }
  // (whoever is far ahead comes to a stop; never in the middle of a jump over a gap, and nobody is pulled back)
  function leash(st, dt) {
    const [a, b] = st.run;
    if (a.st !== 'run' || b.st !== 'run') return;
    const front = a.x > b.x ? a : b, back = front === a ? b : a;
    if (front.x - back.x > S.leash && (front.grounded || roofAt(st.c, front.x))) { front.x -= Math.max(0, front.vx) * dt; front.vx = Math.min(front.vx, 0); K.hintOnce(st, 'leash' + front.id + st.k, front.id, 'Wait for ' + NAMES[back.id] + '!'); }
  }
  function goal(st) {
    const c = st.c;
    if (!st.run.every(r => r.grounded && r.st === 'run' && r.x >= c.endX - 30)) return;
    for (const r of st.run) { r.vx = 0; r.inv = false; }
    if (st.last) { startAir(st); return; }
    st.state = 'end'; st.endT = 0; st.stats.roomT[st.k] = G.time - st.segStart; Sfx.play('cityWhoosh');
    K.pop(st, st.thief.x, st.thief.y - 90, ['To the neon lights!', 'You can\'t climb steel!', 'My airship is waiting!'][st.k] || 'Bye bye!', '#efd8d0', 22, { from: st.thief });
  }
  function endStep(st, dt) { st.endT += dt; if (st.endT > 1.5 && !st.cleared) { st.cleared = true; K.book.next(st); } }

  /* ---------- the airship ---------- */
  const shipAt = st => { const b = st.c.b[st.c.b.length - 1]; return { x: b.x1 + 150, y: b.top - 118 + Math.sin(st.clock * 1.4) * 7 }; };
  function startAir(st) {
    const s = shipAt(st), b = st.c.b[st.c.b.length - 1], Wb = st.run[st.web], Gh = st.run[st.gho];
    st.state = 'air'; st.air = { ph: 'show', t: 0, tall: 58, x: s.x, y: s.y, ex: b.x1 - 26, wx0: Wb.x, gx0: Gh.x, pull: 0, lw: 0, lt: 2.6, n: 0, alarm: 0, th: -0.3, got: 0, clean: true };
    Sfx.play('cityAlarm'); K.pop(st, s.x, s.y - 40, 'Too slow, heroes! Ha ha!', '#efd8d0', 22, { from: st.air });
  }
  function airStep(st, dt) {
    const a = st.air, Wb = st.run[st.web], Gh = st.run[st.gho], pw = G.players[st.web], pg = G.players[st.gho]; a.t += dt; if (a.alarm > 0) a.alarm -= dt;
    for (const r of st.run) { r.t += dt; if (r.sq > 0) r.sq = Math.max(0, r.sq - dt * 4); r.stun = Math.max(0, r.stun - dt); }
    if (a.ph === 'show' || a.ph === 'aim' || a.ph === 'grab') {
      const s = shipAt(st), u = K.smooth(clamp(a.t / 0.9, 0, 1)); a.x = s.x; a.y = s.y;
      if (a.ph === 'show') { Wb.x = K.lerp(a.wx0, a.ex, u); Gh.x = K.lerp(a.gx0, a.ex - 40, u); Wb.vx = Gh.vx = u < 1 ? 200 : 0; Wb.face = Gh.face = 1; if (a.t > 1.1) { a.ph = 'aim'; a.t = 0; Wb.vx = Gh.vx = 0; } return; }
      if (a.ph === 'aim' && pw.pendingAct) { a.ph = 'grab'; a.t = 0; Sfx.play('roofchaseThwip'); K.sound(st, a.x - 60, a.y - 10, 'THWIP!', { size: 38 }); return; }
      if (a.ph === 'grab' && (pg.pendingAct || pg.input.act) && a.t > 0.15) { a.ph = 'ride'; a.t = 0; a.px = a.x; a.len0 = 236; a.y0 = a.y; for (const r of st.run) { r.grounded = false; r.st = 'swing'; } Sfx.play('roofchaseSwing'); Sfx.play('cityWhoosh'); Lens.punch(0.08); K.sound(st, a.x - 40, a.y + 130, 'WHOOOOSH!', { size: 44, life: 1.2 }); K.msg(st, NAMES[st.web] + ' climbs, ' + NAMES[st.gho] + ' hides you both from the light!', '#f3d68c', 4); }
      return;
    }
    if (a.ph === 'ride') {
      a.x += S.airV * Math.min(1, a.t) * dt; a.y = K.lerp(a.y, 196 + Math.sin(st.clock * 1.2) * 9, dt * 1.6); a.len0 = K.lerp(a.len0, 172, dt * 1.2);
      // the light: a flicker of warning, then on, then off again
      a.lt -= dt; const was = a.lw;
      if (a.lt <= 0) { if (a.lw === 0) { a.lw = 0.5; a.lt = 0.95; a.clean = true; Sfx.play('cityAlarm'); } else if (a.lw < 1) { a.lw = 1; a.lt = 1.5; Sfx.play('cityZap'); } else { a.lw = 0; a.lt = 2.1; a.n++; if (a.clean) { K.pop(st, a.x, a.y - 30, ['Where did they go?', 'Who\'s there?', 'Must be the wind...'][a.n % 3], '#efd8d0', 20, { from: a }); st.stats.hid++; } } }
      const hide = !!pg.input.act; if (hide && !Gh.inv) Sfx.play('roofchaseVanish'); Gh.inv = Wb.inv = hide;
      if (a.lw >= 1 && !hide && a.alarm <= 0 && was >= 1 && a.lt < 1.3) { a.alarm = 1.1; a.clean = false; a.pull = Math.max(0, a.pull - S.lose); st.stats.spots++; st.rc.bad++; Sfx.play('cityAlarm'); Sfx.play('roofchaseRelease'); K.sound(st, Wb.x + 60, Wb.y - 60, 'SPOTTED!', { size: 34, c1: '#ffffff', c2: '#c8322e' }); Lens.kick(8, 6); Wb.stun = Gh.stun = 0.4; }
      a.cd = Math.max(0, (a.cd || 0) - dt); if (pw.pendingAct && a.alarm <= 0.5 && a.cd <= 0) { a.cd = 0.1; a.pull = Math.min(1, a.pull + S.reel); Wb.sq = 0.35; a.yank = 1; Sfx.play('roofchaseReel', 0.8 + a.pull * 0.7); }
      if (a.pull < 1 && a.t > 1) a.pull = Math.max(0, a.pull - S.slip * dt);
      const n = Math.min(S.airJewels, Math.floor(a.pull * (S.airJewels + 0.5))); while (a.got < n) { a.got++; st.jewel++; Sfx.play('cityPop', 1.1 + (a.got % 5) * 0.06); K.spark(st, Wb.x, Wb.y - 40, 8, ['#9fe8ff', '#ffffff', '#dc9aa8']); }
      a.th = K.lerp(a.th, -0.52 + Math.sin(st.clock * 1.7) * 0.13 + a.pull * 0.34, dt * 3); const L = K.lerp(a.len0, 52, a.pull);
      Wb.x = a.x + Math.sin(a.th) * L; Wb.y = a.y + 26 + Math.cos(a.th) * L + 34; Gh.x = Wb.x - 6; Gh.y = Wb.y + S.hangH + 6; Wb.face = Gh.face = 1; Wb.vx = Gh.vx = S.airV; Wb.vy = Gh.vy = 0;
      if (a.pull >= 1) { a.ph = 'end'; a.t = 0; st.pops = (st.pops || []).filter(q => !q.from); a.lw = 0; st.stats.roomT[st.k] = G.time - st.segStart; Gh.inv = Wb.inv = false; for (const r of st.run) { r.st = 'run'; r.jx = r.x; r.jy = r.y; } Sfx.play('roofchaseThwip'); Sfx.play('cityCheer'); K.focusAt(st, a.x, a.y - 20); K.sound(st, a.x, a.y - 150, 'GOTCHA!', { size: 60, life: 1.8 }); Lens.punch(0.1); }
      return;
    }
    // aboard: one on each side of the parcel
    a.x += S.airV * Math.max(0.25, 1 - a.t) * dt; a.y = K.lerp(a.y, 240, dt);
    const u = K.smooth(clamp(a.t / 0.45, 0, 1)); st.run.forEach((r, i) => { const tx = a.x + (r.job === 'web' ? 44 : -46), ty = a.y + 8 - (a.t > 0.5 ? Math.abs(Math.sin(a.t * 7 + i)) * 13 : 0); r.x = a.t < 0.45 ? K.lerp(r.x, tx, u) : tx; r.y = K.lerp(r.jy, ty, u); r.face = r.job === 'web' ? -1 : 1; r.vx = 0; });
    if (a.t > 0.4 && Math.random() < 0.5) K.part(st, a.x + (Math.random() - 0.5) * 60, a.y + 26, (Math.random() - 0.3) * 160 + S.airV * 0.5, 40, 1.4, ['#9ed6da', '#c8607e', '#7fbf83', '#f3c64c'][Math.floor(Math.random() * 4)], 6, 500, 'star');
    if (a.t > 0.5 && !st.party) { st.party = true; Sfx.play('roofchaseFanfare'); K.confetti(st, a.x, a.y - 120, 70); }
    if (a.t > 3.4 && !st.cleared) { st.cleared = true; G.level.goal = { x: W / 2, y: 300 }; K.book.end(st); levelClear(); }
  }
  // the thief: runs ahead along the roofs (only for show), waits at the end of the stretch
  function thief(st, dt) {
    const T = st.thief, c = st.c, lead = Math.max(st.run[0].x, st.run[1].x);
    T.t += dt;
    const lastB = c.b[c.b.length - 1];
    // (it stops on a roof, never over a gap: a goal in a gap is the end of the roof before it, unless it is already past)
    let goal = st.state === 'end' ? lastB.x1 + 400 : Math.min(lead + 480, lastB.x1 - 60);
    if (st.state !== 'end' && !(T.vy !== 0 && !roofAt(c, T.x))) { const G0 = roofAt(c, goal), P0 = G0 || c.b.slice().reverse().find(q => q.x1 < goal); goal = clamp(goal, P0.x0 + 44, Math.max(P0.x0 + 44, P0.x1 - 44)); if (goal < T.x) goal = T.x; } else if (st.state !== 'end') goal = T.x + 200;
    const v = st.state === 'end' ? 420 : clamp((goal - T.x) * 3, 0, 320);
    T.x += v * dt; T.vx = v;
    const R = roofAt(c, T.x), top = R ? R.top : 700;
    if (R && T.y > top + 1 && T.vy >= 0) { T.y = Math.max(top, T.y - 900 * dt); T.vy = T.y > top + 1 ? 0.01 : 0; return; } // flaps up onto a tall house
    // hops gaps in a high arc
    if (!R || T.y < top - 1 || T.vy !== 0) {
      if (T.vy === 0 && R === null) T.vy = -520;
      T.vy += 1500 * dt; T.y += T.vy * dt;
      if (R && T.y >= top && T.vy > 0) { T.y = top; T.vy = 0; }
      if (T.y > 700) { T.y = top; T.vy = 0; }
    } else T.y = top;
    if (T.t > 1 && Math.random() < dt * 0.16 && st.state === 'go') K.pop(st, T.x, T.y - 122, ['Catch me if you can!', 'Too slow, heroes!', 'Shiny! All mine!', 'Finders keepers!'][st.boast = ((st.boast || 0) + 1 + Math.floor(Math.random() * 3)) % 4], '#efd8d0', 18, { from: T }); // (never the same boast twice in a row)
  }

  /* ---------- the camera ---------- */
  function cam(st, dt) {
    const xs = st.run.map(r => r.x), mid = (xs[0] + xs[1]) / 2, lead = Math.max(...xs), back = Math.min(...xs), a = st.air;
    let want = Math.max(mid - W * 0.4, lead - W + 180);
    want = K.follow(st, Math.min(want, back - 110));
    want = clamp(want, 0, st.c.endX + 420 - W);
    if (a) want = a.ph === 'ride' ? a.x - W * 0.6 : a.ph === 'end' ? a.x - W * 0.5 : a.x - W * 0.66;
    st.cam.x = K.lerp(st.cam.x, want, Math.min(1, dt * (a && a.ph === 'ride' ? 7 : 5)));
  }
  // where the lens looks: close on the two of them with the next roof ahead; wide enough for the hook in a swing
  function view(st) {
    const c = st.cam.x, xs = st.run.map(r => r.x - c), a = st.air, sw = st.swing;
    if (a) return a.ph === 'end' ? { z: 1.3, x: a.x - c, y: 214 } : a.ph === 'ride' ? { z: 1.08, x: W * 0.5, y: 250 } : { z: 1.1, x: W * 0.55, y: 262 };
    if (sw || st.fly) { const g = sw ? sw.g : st.fly.g; return { z: 1.12, x: g.ax - c, y: 276 }; }
    const drone = st.c.drones.some(d => Math.abs(d.x - st.run[0].x) < 420), v = Lens.fit([[Math.min(...xs) - 60, 300], [Math.max(...xs) + 230, 300]], 1, drone ? 1.14 : 1.26, 60, 30);
    const up = clamp(335 - Math.min(st.run[0].y, st.run[1].y), 0, 130) * 0.45;
    return { z: v.z, x: v.x, y: (drone ? 282 : 296) - up };
  }
  function mirror(st) {
    for (const r of st.run) K.place(r.id, r.x - st.cam.x, Math.min(r.y, 560));
  }

  /* ---------- what to do next ----------
     plan(st): { O (the next thing in the way: { kind: 'gap', g } or { kind: 'drone', d }), stage ('run' | 'web' |
       'grab' | 'swing' | 'sneak' | 'charge'), web: { x, act ('tap' | true), why }, ghost: { x, act, why },
       land (where a let-go now would land) } */
  // a spot on a roof: x itself, or the start of the next roof (forward) / the end of the one before (back)
  function onRoof(c, x, fwd) {
    const R = roofAt(c, x);
    if (R) return clamp(x, Math.min(R.x0 + 20, R.x1), Math.max(R.x1 - 20, R.x0));
    if (fwd) { const b = c.b.find(q => q.x0 > x); return b ? b.x0 + 30 : x; }
    const b = c.b.slice().reverse().find(q => q.x1 < x); return b ? b.x1 - 30 : x;
  }
  // a tall house in the way that no jump can climb: the roof fan in front of it is the way up
  const JUMP = S.jumpV * S.jumpV / 2 / S.g - 4;
  function viaFan(st, r, x) {
    if (!r.grounded) return null; const R = roofAt(st.c, r.x), N = R && x > R.x1 && st.c.b.find(b => b.x0 === R.x1); if (!N || R.top - N.top <= JUMP) return null;
    return st.c.fans.find(f => f.x > R.x0 && f.x < R.x1) || null;
  }
  function plan(st) {
    const out = steps(st); if (st.air || st.swing || st.fly) return out;
    for (const [job, r] of [[out.web, st.run[st.web]], [out.ghost, st.run[st.gho]]]) {
      const f = viaFan(st, r, job.x); if (f) { job.x = f.x; job.why = 'fan'; }
      // (over a gap: finish the jump, whatever the partner does meanwhile)
      if (r.st === 'run' && !r.grounded && Math.abs(r.vx) > 60) {
        const right = r.vx > 0, g = st.c.gaps.find(q => !q.wide && (right ? r.x > q.a - 60 && r.x < q.b + 4 : r.x < q.b + 60 && r.x > q.a - 4));
        if (g) { job.x = right ? g.b + 40 : g.a - 40; job.over = true; continue; }
      }
      if (r.st === 'run' && !r.grounded && !roofAt(st.c, r.x)) { job.x = onRoof(st.c, r.x, Math.abs(r.vx) > 20 ? r.vx > 0 : job.x > r.x); job.over = true; }
    }
    return out;
  }
  function steps(st) {
    const c = st.c, Wb = st.run[st.web], Gh = st.run[st.gho], back = Math.min(Wb.x, Gh.x);
    if (st.air) { const a = st.air; return { O: null, stage: 'air', web: { x: Wb.x, act: a.ph === 'aim' || a.ph === 'ride' ? 'tap' : false, why: a.ph }, ghost: { x: Gh.x, act: a.ph === 'grab' ? 'tap' : a.ph === 'ride' && a.lw > 0, why: a.ph }, land: null }; }
    const out = { O: null, stage: 'run', web: { x: c.endX + 40 }, ghost: { x: c.endX + 10 }, land: null };
    const sw = st.swing;
    if (sw && sw.state === 'swing') {
      out.stage = 'swing'; out.O = { kind: 'gap', g: sw.g };
      const pr = predict(st); out.land = pr;
      out.web = { x: Wb.x, act: pr && pr.ok && pr.x > sw.g.b + 30 ? 'tap' : false, why: 'swing' };
      out.ghost = { x: Gh.x, why: 'hold' };
      return out;
    }
    // the next wide gap or drone ahead of the one at the back
    let O = null, ox = 1e9;
    for (const g of c.gaps) if (g.wide && g.b > back + 4 && g.a < ox) { O = { kind: 'gap', g }; ox = g.a; }
    for (const d of c.drones) if (d.exit > back + 4 && d.enter < ox) { O = { kind: 'drone', d }; ox = d.enter; }
    if (!O) return out;
    out.O = O;
    if (O.kind === 'gap') {
      const g = O.g, spot = g.a - 22;
      out.stage = sw && sw.state === 'ready' ? 'grab' : 'web';
      const pastW = Wb.x > g.b, pastG = Gh.x > g.b;
      if (pastW && pastG) { out.stage = 'run'; return out; }
      if (pastW || pastG) {
        // (only after a rescue mix-up) the one over waits; the other comes back to the near side and both start again
        out.web = { x: pastW ? g.b + 40 : spot, why: 'wait' }; out.ghost = { x: pastG ? g.b + 40 : spot - 28, why: 'wait' };
        return out;
      }
      // (anywhere near the edge will do: who stands there already needn't shuffle to the very spot)
      const at = Wb.st === 'run' && g.a - Wb.x < S.edgeR - 8 && Wb.x <= g.a + 10, near = Math.abs(Gh.x - (at ? Wb.x : spot)) < 150 && Gh.grounded;
      out.web = { x: at && Math.abs(Wb.vx) < 60 ? Wb.x : spot, act: !sw && at && Wb.grounded && near ? 'tap' : false, why: 'web' };
      // (the ghost waits by the edge, and comes close when the line is out)
      const by = sw ? Wb.x - 26 : spot - 26; out.ghost = { x: Gh.grounded && (sw ? Math.abs(Gh.x - Wb.x) < S.grabR - 12 : Math.abs(Gh.x - by) < 44) ? Gh.x : by, why: 'grab' };
      if (sw && sw.state === 'ready') out.ghost.act = Math.abs(Gh.x - Wb.x) < S.grabR - 8 && Gh.grounded ? 'tap' : false;
      return out;
    }
    const d = O.d;
    // a drone: meet before its beams reach, vanish together (holding hands) and walk past
    const inside = back > d.enter - 4, beside = (r, dx) => { const R = roofAt(c, r.x); return R ? clamp(r.x + dx, Math.min(R.x0 + 16, r.x), Math.max(R.x1 - 16, r.x)) : r.x; };
    // (hand in hand: a step behind the ghost, or where they stand if that is as close)
    const hand = () => (Wb.x >= Gh.x - 24 && Wb.x <= Gh.x + 30 ? Wb.x : beside(Gh, Wb.x > Gh.x ? 28 : -24));
    const need = (d.exit - back) / S.runV * S.drainTwo * (st.gold ? 0.5 : 1) + 0.12;
    if (!inside) {
      // (a little to spare before starting, so a meter right at the line doesn't flick between wait and go)
      const enough = st.meter >= 1 || st.meter >= need + (Gh.inv ? 0 : 0.08);
      out.stage = enough && !st.lock ? 'sneak' : 'charge';
      const meet = onRoof(c, d.enter - 12, false);
      // (each comes to the other where they stand, if that is near the spot: a person rarely stops on the very pixel)
      const by = r => r.st === 'run' && r.x > meet - 170 && r.x < d.enter + 6 && Math.abs(r.vx) < 60, together = Math.abs(Gh.x - Wb.x) < S.shareR - 8 && Math.abs(Gh.y - Wb.y) < 60 && Gh.x < d.enter + 40 && Wb.x > meet - 190;
      out.ghost = { x: by(Wb) ? Math.min(d.enter, beside(Wb, 25)) : meet, why: 'meet' }; out.web = { x: by(Gh) ? beside(Gh, -25) : meet - 26, why: 'meet' };
      if (together && Math.abs(Gh.x - Wb.x) > 12) { out.ghost.x = Gh.x; out.web.x = Wb.x; }
      // vanish at the meeting spot, and only set off once the two are holding hands (sharing the power)
      if (out.stage === 'sneak' && (together || Gh.inv)) {
        out.ghost = { x: Wb.inv ? onRoof(c, d.exit + 44, true) : Gh.x, act: true, why: 'sneak' };
        out.web = { x: hand(), why: 'hand' };
      }
      return out;
    }
    out.stage = 'sneak';
    const lag = Gh.x - Wb.x;
    // (the ghost leads far enough past the beams that the web-slinger, a step behind, is past them too)
    out.ghost = { x: lag > S.shareR - 14 ? Gh.x : onRoof(c, d.exit + 44, true), act: lag < 100 || Math.abs(d.x - Gh.x) < 260, why: 'sneak' };
    out.web = { x: hand(), why: 'hand' };
    // the web-slinger was left behind: go back for them, they can't hide on their own
    if (lag > 130 && Wb.st === 'run' && Wb.grounded) out.ghost.x = beside(Wb, 25);
    return out;
  }

  /* ---------- drawing (the pictures are HEROCITY.roofArt's) ---------- */
  function draw(st) {
    const cx = st.cam.x, t = st.clock, V = Lens.view(), L = cx + V.x - 60, Q = cx + V.x + V.w + 60;
    ctx.save(); Lens.apply();
    Art.back(st, st.k, cx, t);
    ctx.translate(-Math.round(cx * 10) / 10, 0);
    const near = gapAt(st, st.run[st.web]);
    for (const g of st.c.gaps) if (g.wide && g.ax > L - 260 && g.ax < Q + 260) Art.hook(st, g, t, near === g || st.swing && st.swing.g === g);
    for (const b of st.c.b) if (b.x1 > L && b.x0 < Q) Art.house(b, st.k);
    Art.stuff(st, cx, t);
    for (const q of st.c.piles) if (q.x > L - 80 && q.x < Q + 80) Art.pile(q);
    for (const f of st.c.fans) if (f.x > L - 80 && f.x < Q + 80) Art.fan(f, t);
    for (const p of st.c.props) if (p.x1 > L && p.x0 < Q) Art.box(p, st.k, t);
    ctx.restore();
  }
  function drawTop(st) {
    const cx = st.cam.x, t = st.clock, V = Lens.view(), L = cx + V.x - 60, Q = cx + V.x + V.w + 60, a = st.air, Wb = st.run[st.web], Gh = st.run[st.gho], sw = st.swing, T = st.thief;
    ctx.save(); Lens.apply(); ctx.save(); ctx.translate(-Math.round(cx * 10) / 10, 0);
    for (const q of st.c.jewels) if (!q.got && q.x > L && q.x < Q) Art.jewel(q.x, q.y, q.col, t);
    for (const q of st.pipes) Art.pipe(q.x, q.y - 17, q.a, q.col);
    if (a) { // the thief's searchlight, the ship, the web line
      if (a.ph === 'ride' && a.lw > 0) { const lit = a.lw >= 1, ang = Math.atan2(Wb.x - (a.x + 40), Wb.y - (a.y + 22)) + Math.sin(t * 2.2) * 0.05 * (lit ? 0.4 : 2.4); if (lit || Math.sin(t * 26) > 0) Art.cone(a.x + 40, a.y + 26, ang, 0.13, 560, lit ? (a.alarm > 0 ? '#d8453a' : '#f3c64c') : '#e4ecdf', t, lit ? 1 : 0.6); }
      const u = K.smooth(clamp(a.t / 0.9, 0, 1)), show = a.ph === 'show', off = show && a.t < 0.9, bird = () => Art.bird(-6, 12, 1.3, 0, a.ph === 'ride' ? -1 : 1, t, { webbed: a.ph === 'end', laugh: Math.sin(t * 9) > 0 });
      Art.airship(a.x, a.y, t, { lit: a.lw > 0, bird: off ? null : bird });
      if (off) Art.bird(K.lerp(T.x, a.x - 6, u), K.lerp(T.y, a.y + 12, u) - Math.sin(clamp(a.t / 0.9, 0, 1) * Math.PI) * 50, 1.33, 0, 1, t, { flap: true });
      if (a.ph === 'ride' || a.ph === 'grab') { const hx = a.ph === 'ride' ? Wb.x : Wb.x + 8, hy = Wb.y - 34; Art.web(a.x, a.y + 26, hx, hy, t, a.ph === 'grab' ? 14 : 0); Art.splat(a.x, a.y + 26); }
      if (a.ph === 'ride') K.speedLines(Wb.x - 26, Wb.y - 12, 1, t, { n: 6, len: 110 });
    } else if (st.last) { const s = shipAt(st); if (s.x < Q + 260) Art.airship(s.x, s.y, t); }
    if (!a && T.x > L && T.x < Q) Art.bird(T.x, T.y, 1.35, Math.abs(T.vx || 0) > 20 || T.vy !== 0 ? 1 : 0, Math.abs(T.vx || 0) > 20 ? 1 : -1, t, { flap: T.vy !== 0, laugh: T.vx < 20 && Math.sin(t * 9) > 0 });
    if (sw) { Art.web(sw.g.ax, sw.g.ay, Wb.x + (sw.state === 'ready' ? 8 : 0), Wb.y - 34, t, sw.state === 'ready' ? 16 : 0); Art.splat(sw.g.ax, sw.g.ay); }
    // somebody is pulled back up: the line comes from the web-slinger's hand, or, when it is the web-slinger who hangs on it, from the edge of the roof
    for (const r of st.run) if (r.st === 'rescue') {
      const hand = r !== Wb && Wb.st !== 'rescue' && Math.abs(Wb.x - r.x) < 620, R = roofAt(st.c, r.rx1), ax = hand ? Wb.x : R ? (r.rx0 > r.rx1 ? R.x1 - 6 : R.x0 + 6) : r.rx1, ay = hand ? Wb.y - 34 : (R ? R.top : r.ry1) - 4;
      Art.web(ax, ay, r.x, r.y - 30, t); if (!hand) Art.splat(ax, ay);
    }
    // holding hands while invisible: a ring of ghost light round the two of them
    if (Gh.inv && Wb.inv && !a) { const mx = (Gh.x + Wb.x) / 2, my = (Gh.y + Wb.y) / 2 - 20; ctx.beginPath(); ctx.ellipse(mx, my, 48 + Math.sin(t * 6) * 3, 38, 0, 0, TAU); ctx.setLineDash([9, 7]); ctx.lineDashOffset = -t * 40; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = '#d9ebe6'; ctx.lineWidth = 2.6; ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0; }
    // a let-go marker while swinging: a flat green landing spot
    if (sw && sw.state === 'swing' && sw.good) { const pr = predict(st); if (pr) { const y = (pr.b ? pr.b.top : 400) - 2, u = 1 + Math.sin(t * 16) * 0.15; ctx.beginPath(); ctx.ellipse(pr.x, y, 30 * u, 8 * u, 0, 0, TAU); K.inkFill('#7fbf83', 2.4); ctx.beginPath(); ctx.moveTo(pr.x - 13, y - 46); ctx.lineTo(pr.x + 13, y - 46); ctx.lineTo(pr.x, y - 22); ctx.closePath(); K.inkFill('#7fbf83', 2.4); } }
    for (const d of st.c.drones) if (d.x > L - 340 && d.x < Q + 340) Art.beam(st, d, beamA(st, d), S.cone * (st.gold ? 0.6 : 1), t, d.see[0] > 0 || d.see[1] > 0);
    for (const r of [Gh, Wb]) drawRunner(st, r, t);
    for (const d of st.c.drones) if (d.x > L - 300 && d.x < Q + 300) Art.drone(d, beamA(st, d), t, d.see[0] > 0 || d.see[1] > 0);
    if (st.net) { // the net comes down over them
      const n = st.net, u = clamp(n.t / 0.3, 0, 1);
      for (const r of st.run) { const x = r.x, y = r.y - 20, s = 34 * u; ctx.lineCap = 'round'; for (const [c, w] of [[INK, 5.5], ['#ffffff', 2.4]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (let k = -2; k <= 2; k++) { ctx.moveTo(x - s, y + k * s / 2.4 + s * 0.3); ctx.quadraticCurveTo(x, y + k * s / 2.4 - s * 0.2, x + s, y + k * s / 2.4 + s * 0.3); ctx.moveTo(x + k * s / 2.6, y - s); ctx.lineTo(x + k * s / 2.1, y + s); } ctx.stroke(); } ctx.lineCap = 'butt'; }
    }
    K.drawParts(st, cx);
    ctx.restore();
    if (a && a.ph === 'end') for (let i = 0; i < 5; i++) { const u = (a.t * 0.7 + i * 0.27) % 1.3; if (u < 1) K.bridgeArt.firework(W * (0.14 + K.hash(i + Math.floor(a.t * 0.7 + i * 0.27) * 7) * 0.72), 110 + K.hash(i * 3 + 1) * 130, u, ['#c86a8a', '#e8b93c', '#5fa878', '#5a92b8', '#e08a3c'][i], i); }
    ctx.restore();
    K.drawPops(st, cx, 0);
    K.drawWords(st, cx, 0, st.run);
  }
  function drawRunner(st, r, t) {
    let sy = 1 - r.sq * 0.18, rot = 0;
    const sw = st.swing, a = st.air, web = r.job === 'web', hang = r.st === 'swing' || a && a.ph === 'ride';
    if (r.st === 'swing' && sw) rot = -sw.th * 0.8; else if (hang) rot = -a.th * 0.8 + (web ? 0 : Math.sin(t * 3) * 0.08);
    else if (r.st === 'rescue') rot = Math.sin(r.rt * 18) * 0.3;
    else if (!r.grounded || r.st === 'fly') rot = r.face * clamp(r.vy / 2000, -0.2, 0.2);
        if (r.grounded && r.st === 'run' && !r.inv && !a) { ctx.fillStyle = 'rgba(16,10,30,0.45)'; ctx.beginPath(); ctx.ellipse(r.x, r.y + 1, 18, 4.6, 0, 0, TAU); ctx.fill(); }
    const inv = r.inv, alpha = inv ? 0.24 + 0.08 * Math.sin(t * 9 + r.id) : 1, y = r.y + (hang && !web ? 15 : 0);
    K.big(r.id, r.x, y, HS, { face: r.face, rot, sy, sx: 2 - sy, vx: r.grounded && r.st === 'run' ? r.vx / HS : 0, air: !r.grounded || hang, vy: r.grounded ? 0 : r.vy, stun: r.stun > 0 || r.st === 'net', alpha, vanish: inv, kit: web ? 'web' : 'ghost', capeV: hang ? 1 : clamp(Math.abs(r.vx) / 280 + 0.2, 0, 1), arms: hang || a && a.ph === 'end' ? 'up' : null, mood: a && a.ph === 'end' ? 'happy' : null });
    if (r.stun > 0) for (let k = 0; k < 3; k++) { const q = t * 6 + k * 2.1; K.star(r.x + Math.cos(q) * 20, r.y - 48 + Math.sin(q) * 6, 6, 2.6, q); K.inkFill('#f3c64c', 1); }
  }

  /* ---------- HUD ---------- */
  function hud(st) {
    const z = hudBig() ? 1.35 : 1, play = G.mode === 'play' || G.mode === 'paused', a = st.air;
    if (!play) { K.book.draw(st); return; }
    K.pills(st);
    const timeX0 = K.counter(st, fmtTime(G.time), st.jewel + ' / ' + st.totalJewel, { icon: Art.gem });
    K.drawMsg(st, st.waiting ? { text: K.BREAK, col: '#ffffff', t: 1, life: 2 } : st.msg, timeX0);
    const pl = plan(st), Wn = st.web, Gn = st.gho;
    K.badge(Wn, 'web-slinger'); K.badge(Gn, 'ghost', a ? {} : { meter: st.meter, col: st.lock ? '#c8322e' : st.meter < 0.35 ? '#e0a03a' : '#2f8a80' });
    if (a && a.ph === 'ride') { const w = 300 * z, x = W / 2 - w / 2, y = H - 50 * z; K.box(x, y, w, 30 * z, K.PAPER, { sh: 4, r: 3 }); K.meter(x + 10 * z, y + 9 * z, w - 20 * z, 12 * z, a.pull, a.alarm > 0 ? '#c8322e' : '#4f9a62'); const lit = a.lw > 0; K.word(a.alarm > 0 ? 'Spotted! The line slips!' : lit ? 'Light! Vanish!' : 'Climb to the ship!', W / 2, y - 12 * z, 22 * z, a.alarm > 0 ? '#ffb0a0' : lit ? '#9ed6da' : '#f3c64c', { lw: 5 }); }
    if (!K.book.busy() && !st.waiting) { prompts(st, pl); if (!a || a.ph !== 'end') K.talk(st, r => [Lens.sx(r.x - st.cam.x), Lens.sy(Math.min(r.y, 520) - 56)]); }
    K.book.draw(st);
  }
  function prompts(st, pl) {
    const P = K.prompter(st), cx = st.cam.x, Wn = st.web, Gn = st.gho, Wb = st.run[Wn], Gh = st.run[Gn], sw = st.swing, a = st.air, lost = K.lost(st, st.k + ' ' + Math.floor(Math.min(Wb.x, Gh.x) / 120), 5), first = st.k === 0 || lost;
    const far = pl.O && pl.O.d && pl.O.d.enter - Math.max(Wb.x, Gh.x) > 260;
    const sx = r => clamp(Lens.sx(r.x - cx), 80, W - 80), sy = r => Lens.sy(Math.min(r.y, 520) - 56);
    if (a) {
      if (a.ph === 'aim') { P.say(Wn, 'Web the airship! ' + K.key(Wn, 'act'), sx(Wb) + 40, sy(Wb), C.gold, true, sx(Wb)); return; }
      if (a.ph === 'grab') { P.say(Gn, 'Hold on! ' + K.key(Gn, 'act'), sx(Gh) - 40, sy(Gh), C.gold, true, sx(Gh)); return; }
      if (a.ph === 'ride') { P.say(Wn, a.pull >= 1 ? null : 'Climb! Tap ' + K.key(Wn, 'act'), clamp(Lens.sx(Wb.x - cx) - 118, 90, W - 90), Lens.sy(Wb.y - 30), C.gold, true, Lens.sx(Wb.x - cx)); P.say(Gn, a.lw > 0 ? (Gh.inv ? 'Keep holding!' : 'Vanish! Hold ' + K.key(Gn, 'act')) : a.n > 1 ? null : 'Watch for the light!', clamp(Lens.sx(Gh.x - cx) + 128, 90, W - 100), Lens.sy(Gh.y - 4), a.lw > 0 && !Gh.inv ? C.gold : '#cfeaea', a.lw > 0 && !Gh.inv, Lens.sx(Gh.x - cx)); }
      return;
    }
    if (st.state !== 'go') return;
    let said = [0, 1].map(id => { const r = st.run[id], u = r.st === 'run' && r.stun <= 0 ? pipeIn(st, r, r.vx) : 99; if (u < 0.75) P.say(id, 'Jump! ' + K.key(id, 'up'), sx(r), sy(r), C.gold, true); return u < 0.75; });
    // (a small gap ahead: on the first roofs, and for whoever fell into one)
    for (const id of [0, 1]) if (!said[id] && !sw) { const r = st.run[id], g = r.st === 'run' && r.grounded && (first || r.fell > G.time) && Math.abs(r.vx) > 40 && st.c.gaps.find(q => !q.wide && (r.vx > 0 ? q.a - r.x > -6 && q.a - r.x < 120 : r.x - q.b > -6 && r.x - q.b < 120)); if (g) { P.say(id, 'Jump! ' + K.key(id, 'up'), sx(r), sy(r), C.gold, true); said[id] = true; } }
    // (against a wall: up it, or back into the fan that blows them up)
    // (the way back to the fan stays on the screen until they are in it: it used to go at their first step)
    for (const id of [0, 1]) if (!said[id] && !sw) {
      const r = st.run[id], N = st.c.b.find(b => b.x0 > r.x && b.x0 - r.x < 400), to = r.toFan; if (to && (G.time > to.until || G.time < to.until - 9 || !r.grounded || Math.abs(r.y - to.f.y) > 1 || !N || r.x < to.f.x - 60)) r.toFan = null;
      if (r.push > 0.5) { const f = viaFan(st, r, r.x + r.face * 400); if (f) r.toFan = { f, until: G.time + 8 }; else { P.say(id, 'Jump up! ' + K.key(id, 'up'), sx(r), sy(r), C.gold, true); said[id] = true; continue; } }
      if (r.toFan) { P.say(id, 'Into the fan! ' + K.key(id, r.toFan.f.x > r.x ? 'right' : 'left'), sx(r), sy(r), C.gold, true); said[id] = true; }
    }
    if (!said[Wn]) {
      let s = null, col = C.gold, pulse = false;
      if (sw && sw.state === 'swing') { s = sw.good ? 'Let go! ' + K.key(Wn, 'act') : null; pulse = sw.good; }
      else if (sw) { s = 'Wait for ' + NAMES[Gn] + ' to hold on'; col = '#ffe7a8'; }
      else if (pl.stage === 'web') { s = pl.web.act ? 'Web line! ' + K.key(Wn, 'act') : Math.abs(Wb.x - pl.web.x) < 30 && !sw ? 'Wait for ' + NAMES[Gn] : first || Math.abs(Wb.x - pl.web.x) < 160 ? 'To the edge ' + K.key(Wn, pl.web.x > Wb.x ? 'right' : 'left') : null; pulse = !!pl.web.act; col = pl.web.act ? C.gold : '#ffe7a8'; }
      else if (far && !Gh.inv) s = lost && Math.abs(pl.web.x - Wb.x) > 60 ? 'This way ' + K.key(Wn, pl.web.x > Wb.x ? 'right' : 'left') : null;
      else if (pl.stage === 'sneak' || pl.stage === 'charge') { s = Wb.inv ? (Math.abs(Wb.vx) < 30 && Gh.x > Wb.x + 20 ? 'Walk on together ' + K.key(Wn, 'right') : 'Stay close!') : pl.stage === 'charge' ? 'Wait: ' + NAMES[Gn] + ' is recharging' : 'Hold hands with ' + NAMES[Gn] + (Math.abs(Gh.x - Wb.x) > S.shareR ? ' ' + K.key(Wn, Gh.x > Wb.x ? 'right' : 'left') : ''); col = Wb.inv ? '#cfeaea' : '#ffe7a8'; }
      if (Wb.st === 'run' || Wb.st === 'aim' || Wb.st === 'swing') P.say(Wn, s, sx(Wb) + (Wb.st === 'swing' ? 70 : 0), sy(Wb), col, pulse, sx(Wb));
    }
    if (!said[Gn]) {
      let s = null, col = C.gold, pulse = false;
      if (sw && sw.state === 'ready') { s = Math.abs(Gh.x - Wb.x) < S.grabR ? 'Hold on! ' + K.key(Gn, 'act') : 'Get next to ' + NAMES[Wn] + ' ' + K.key(Gn, Wb.x > Gh.x ? 'right' : 'left'); pulse = Math.abs(Gh.x - Wb.x) < S.grabR; }
      else if (sw) s = null;
      else if (far && !Gh.inv) s = lost && Math.abs(pl.ghost.x - Gh.x) > 60 ? 'This way ' + K.key(Gn, pl.ghost.x > Gh.x ? 'right' : 'left') : null;
      else if (pl.stage === 'sneak') { s = Gh.inv ? 'Keep holding ' + K.key(Gn, 'act') + (Math.abs(Gh.vx) < 30 ? ' and walk ' + K.key(Gn, 'right') : '') : 'Hold ' + K.key(Gn, 'act') + ' to vanish together'; col = Gh.inv ? '#cfeaea' : C.gold; pulse = !Gh.inv; }
      else if (pl.stage === 'charge') { s = 'Let the meter fill up'; col = '#ffe7a8'; }
      else if (pl.stage === 'web' && Math.abs(Wb.x - pl.web.x) < 60 && Math.abs(Gh.x - Wb.x) > 60) { s = 'Stay by ' + NAMES[Wn] + ' ' + K.key(Gn, Wb.x > Gh.x ? 'right' : 'left'); col = '#ffe7a8'; }
      if (Gh.st === 'run') P.say(Gn, s, sx(Gh), sy(Gh), col, pulse);
    }
  }

  MODES.roofchase = {
    S, compile, plan, predict, roofAt, pipeIn,
    medals: { bronze: 'Catch the jewel thief', goals: [
      { key: 'time', gold: S.goldT, silver: S.silverT },
      { key: 'bad', gold: 2, silver: 8, text: n => (n ? `${n} or fewer slips and spots` : 'No slips and spots'), gap: (v, n) => `${Math.max(1, Math.ceil(v - n))} fewer slips and spots` },
      { key: 'jewels', gold: 0.7, more: true, pct: true, word: 'the jewels' },
    ] },
    medalValues() { const st = G.mst, s = st.stats; return s ? { bad: s.slips + s.spots, jewels: st.jewel / (st.totalJewel || 1) } : {}; },
    setup(st, L) {
      st.stats = { swings: 0, slips: 0, spots: 0, hid: 0, helps: 0, roomT: [] };
      st.jewel = 0; st.inT = [G.time, G.time]; st.personT = G.time; st.clock = 0;
      const def = LEVELS[G.levelIndex];
      st.totalJewel = (def.rooms || [def]).reduce((n, r) => n + compile(Object.assign({}, def, r)).jewels.length, 0) + S.airJewels;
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
        const end = st.c.endX + 420 - W, g = st.c.gaps.find(q => q.wide), Wb = st.run[st.web], air = o => Object.assign({ ph: 'show', t: 1, tall: 58, x: end + 500, y: 120, ex: end + 400, wx0: Wb.x, gx0: Wb.x, pull: 0, lw: 0, lt: 2.6, n: 0, alarm: 0, th: 0.2, got: 0, clean: true }, o);
        for (let i = 0; i < 40; i++) look({ clock: i * 2.3, cam: { x: i * 230 % Math.max(1, end), y: 0 }, pipes: [{ x: 300, y: 300, a: 0, col: i % 4 }] }); look({ x: [0, end, 400] });
        for (let i = 0; i < 6; i++) look({ x: 0, clock: i * 0.11, thief: Object.assign({}, st.thief, { x: 500, vx: i % 2 ? 100 : 0, vy: i > 3 ? 1 : 0 }) }); if (g) look({ x: g.ax - 300, swing: { g, state: 'ready', t: 1 }, hero: { x: g.a - 60 } });
        if (st.last) for (const ph of ['show', 'grab', 'ride', 'end']) for (const t of [0.2, 0.6, 1.2, 3]) look({ x: end + (ph === 'ride' ? 700 : 0), clock: t * 9, state: 'air', air: air({ ph, t, lw: ph === 'ride' ? 1 : 0, x: end + 500 + (ph === 'ride' ? 700 : 0) }) });
      });
    },
    hud() { const st = G.mst; if (st.c) hud(st); },
    printPage() { if (G.mst.c) { K.page(); K.book.grab(); } },
    stats() {
      const st = G.mst, s = st.stats;
      if (!s) return [];
      const out = [
        { label: 'Jewels back', value: st.jewel + ' of ' + st.totalJewel },
        { label: 'Web swings', value: String(s.swings) },
        { label: 'Spotted', value: String(s.spots) },
      ];
      out.push('Slips: ' + s.slips + '. The Magpie is webbed up and the jewels are going back to the museum!');
      const hl = K.helpLine(s.helps); if (hl) out.push(hl);
      return out;
    },
  };

  /* ---------- the level ---------- */
  HEROCITY.defs.roofchase = {
    name: 'Rooftop Chase', world: 31, kind: 'team', loadScene: 'w32night', painted: true, mode: 'roofchase', ownStep: true, ownHUD: true, ownPills: true, noFalls: true, roomWord: 'Part', recordName: 'Rooftop Chase 2',
    jobs: {
      web: { title: 'Web-slinger', act: 'web', legend: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump',
        howTo: ['At a wide gap, web shoots a line; web again lets go.'] },
      ghost: { title: 'Ghost', act: 'vanish', legend: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump',
        howTo: ['Hold vanish to turn you both invisible past drones.', 'Next to the web-slinger, press it to hold on for a swing.'] },
    },
    jobOf: 'web',
    tip: 'Catch the Magpie, the jewel thief! Pip swings you both over the wide gaps, Bo makes you both vanish past the drones.',
    act: { label: 'web', labels: ['web', 'vanish'] },
    map: K.stubMap(),
    rooms: [
      { title: 'Moonlit Roofs', narr: 'THE MAGPIE HAS ROBBED THE MUSEUM!', web: 0,
        course: ['R560:380', 'a300', 'j200:30', 'j420:90', 'g80', 'R320:360', 'v140', 'j155:84', 'J', 'G230', 'R420:380', 'j120:30', 'j300:30', 'g90', 'R560:350',
          'D300:480', 'j150:30', 'g70', 'R520:370', 'a240', 'j130:90', 'J', 'G250', 'R460:380', 'j200:30', 'v300', 'j315:84', 'g90', 'R360:345', 'j180:90', 'J', 'G260',
          'R620:375', 'j160:30', 'a290', 'j310:84', 'j430:30'] },
      { title: 'Neon Alley', narr: 'DOWN NEON ALLEY!', web: 0,
        course: ['R520:370', 'a260', 'j200:30', 'g80', 'R360:340', 'j180:90', 'J', 'G240', 'R560:370', 'D320:500', 'j120:30', 'j320:30', 'g70', 'R430:390',
          'F330:250', 'j330:110', 'j330:180', 'R400:235', 'j130:30', 'j270:30', 'g90', 'R420:310', 'v200', 'g80', 'R340:380', 'J', 'G270', 'R460:360', 'j260:90', 'g90',
          'R620:380', 'D320:520', 'j160:30', 'j360:30', 'g80', 'R440:370', 'F340:240', 'j340:110', 'j340:170', 'R320:220', 'j120:30', 'j220:30', 'g80', 'R600:350', 'j170:30'] },
      { title: 'The Building Site', narr: 'ACROSS THE BUILDING SITE!', web: 0,
        course: ['R520:380', 'v260', 'j200:40', 'J', 'G260', 'R880:350', 'P760', 'j220:30', 'j380:90', 'j540:30', 'g90', 'R760:380', 'D300:460', 'j220:30', 'J', 'G290',
          'R360:340', 'j120:30', 'g80', 'R420:370', 'j300:90', 'J', 'G270', 'R960:365', 'P840', 'j240:30', 'j420:90', 'j600:30', 'g80',
          'R1000:380', 'D300:460', 'a760', 'j200:30', 'j420:30'] },
      { title: 'The Getaway', narr: 'SUNRISE! IT HAS AN AIRSHIP!', web: 0, ship: true,
        course: ['R520:370', 'a240', 'j180:30', 'J', 'G270', 'R620:340', 'D320:440', 'j200:30', 'g80', 'R440:380', 'F340:250', 'j340:110', 'j340:180', 'R380:225',
          'j120:30', 'j250:30', 'g90', 'R460:330', 'v160', 'j175:84', 'J', 'G300', 'R680:380', 'D320:460', 'j300:30', 'g90', 'R360:350', 'j180:30', 'J', 'G280',
          'R620:370', 'a300', 'j160:30', 'j420:30'] },
    ],
  };

  /* ---------- sounds ---------- */
  Sfx.extra.roofchaseJump = function (p) { this.tone(p ? 330 : 392, 0.1, 'triangle', 0.035, p ? 520 : 620); };
  Sfx.extra.roofchaseThwip = function () { this.tone(1800, 0.08, 'sawtooth', 0.02, 500); this.tone(600, 0.06, 'triangle', 0.02, 900, 0.05); };
  Sfx.extra.roofchaseSnip = function () { this.tone(700, 0.05, 'triangle', 0.02, 400); };
  Sfx.extra.roofchaseSwing = function () { this.tone(300, 0.5, 'sine', 0.03, 700); };
  Sfx.extra.roofchaseRelease = function () { this.tone(800, 0.1, 'triangle', 0.03, 1200); };
  Sfx.extra.roofchaseVanish = function () { this.tone(1200, 0.18, 'sine', 0.02, 400); this.tone(1600, 0.12, 'sine', 0.012, 600, 0.05); };
  Sfx.extra.roofchaseFizz = function () { this.tone(400, 0.25, 'sawtooth', 0.02, 120); };
  Sfx.extra.roofchaseFan = function () { this.tone(180, 0.5, 'sawtooth', 0.02, 620); this.tone(90, 0.45, 'triangle', 0.05, 260); };
  Sfx.extra.roofchasePipe = function () { this.tone(520, 0.12, 'triangle', 0.05, 470); this.tone(1310, 0.16, 'sine', 0.025, 1200); };
  Sfx.extra.roofchaseReel = function (p) { p = p || 1; this.tone(420 * p, 0.05, 'triangle', 0.035, 560 * p); this.tone(1500 * p, 0.03, 'square', 0.006, 1100 * p); };
  Sfx.extra.roofchaseFanfare = function () { [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.055, null, i * 0.11)); };
})();
