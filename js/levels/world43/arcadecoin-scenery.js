/* Pip & Bo - 43-1 Coin Drop: the 3D scene. Inside an old arcade machine at night, at hero size: the darkness of the
   cabinet, its lamps and glows, the pixel creatures who live in it, dust in the light; the chute and everything on it
   (arcadecoin-chute.js); the coins and riders (arcadecoin-coins.js); the opening in the arcade (arcadecoin-opening.js);
   each stretch's world (arcadecoin-stretch1.js, the coin chute; arcadecoin-city.js, Circuit City); the camera; and the
   flat things drawn over the picture. Display only: it reads the rules' state (G.mst) and never changes it.

   ARCADECOIN_SCENE.build(K, st)       once per scene
   ARCADECOIN_SCENE.update(K, st, dt)  every drawn frame
   ARCADECOIN_SCENE.drawTop(st)        the controls during the fall, "pop the bubble!", little words
   ARCADECOIN_SCENE.camOverride = { eye, at, fov }   the look-shot tools hold the camera still with this */
'use strict';

const ARCADECOIN_SCENE = (function () {
  const T = K3D.T, PR = ARCADECOIN_ROUTE, R = PR.R, L = PR.lists, A = PR.at;
  const vv = a => new T.Vector3(a[0], a[1], a[2]);
  const sm = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

  /* ---------- how much the level glows ---------- */
  const GLOW_K = 0.6, BULB_K = 0.6;
  // a glow pool whose every glow (as added, or recoloured later) is k times as bright
  function dimmed(G, k) {
    const add = G.add, color = G.color;
    G.add = function (x, y, z, size, c, kk = 1, flick = 0) { return add.call(this, x, y, z, size, c, kk * k, flick); };
    G.color = function (i, c, kk = 1) { return color.call(this, i, c, kk * k); };
    return G;
  }

  /* ---------- the gold guide line ----------
     The catch-up help (gold, announced on screen by the rules): after three restarts at one checkpoint, two dashed
     gold lines appear on the chute through that section, one for each coin, along a line that keeps clear: a
     spark's length apart, out to each post of a gate, each to its own side of a split, onto its own half of a
     springboard, round teeth, gaps, pillars and the Sweeper's strips (the rules already make the brush miss). */
  function guide(K, sc) {
    const CO = ARCADECOIN, S = CO.S, out = [];
    const W = PR.w, step = 1, xs = [[], []], ss = [];
    for (let s = 2; s < PR.len - 2; s += step) {
      ss.push(s);
      for (const k of [0, 1]) {
        const sd = k ? 1 : -1, w = W(s), lim = w - S.R - 0.2;
        let x = sd * 2.0;
        const sp = CO.splitAt(s); if (sp) x = sd * w * 0.5;
        const g = L.gates.find(q => s > q.s - S.GATE_ZONE && s < q.s + 1); if (g) x = sd * (g.gx - 0.3);
        const pad = L.springs.find(q => s > q.s0 - 8 && s <= q.sh + 0.5); if (pad) x = sd * 1.8;
        // push it out of whatever lies across it here (to the nearer clear edge that stays on the chute)
        const spans = [];
        for (const q of L.gaps) if (s > q.s0 - 1 && s < q.s1 + 1) spans.push([q.x0, q.x1]);
        for (const q of L.teeth) if (Math.abs(q.s - s) < (q.len || 2) / 2 + 1.5) spans.push([q.x0, q.x1]);
        for (const q of L.brush) if (Math.abs(q.s - s) < 2.2) spans.push([q.x0, q.x1]);
        for (const q of L.pillars) if (Math.abs(q.s - s) < 2) spans.push([q.x - q.r, q.x + q.r]);
        for (let n = 0; n < 3; n++) for (const [a, b] of spans) if (x > a - S.R - 0.2 && x < b + S.R + 0.2) { const l = a - S.R - 0.3, r = b + S.R + 0.3; x = (Math.abs(x - l) < Math.abs(x - r) && l > -lim) || r > lim ? l : r; }
        xs[k].push(Math.max(-lim, Math.min(lim, x)));
      }
    }
    // smooth it (a steady line to follow), never through the springboards' flights or the open fall
    const smooth = a => a.map((_, i) => { let t = 0, n = 0; for (let j = Math.max(0, i - 3); j <= Math.min(a.length - 1, i + 3); j++) { t += a[j]; n++; } return t / n; });
    const M = K3D.flat(ARCADE.hot('#ffb21a', 1.0), { transparent: true, opacity: 0.9, depthWrite: false, side: T.DoubleSide });
    M.polygonOffset = true; M.polygonOffsetFactor = -2; M.polygonOffsetUnits = -2;
    const bySec = {};
    for (const k of [0, 1]) {
      const xk = smooth(xs[k]);
      ss.forEach((s, i) => {
        if (PR.inAir(s) || L.springs.some(q => s > q.sh && s < q.s1) || Math.round(s) % 3 === 2) return; // (dashes: 2 m on, 1 m off)
        const sec = PR.sectionOf(s), b = bySec[sec] || (bySec[sec] = { pos: [], idx: [] });
        const x = xk[i], s1 = s + 1.0, x1 = xk[Math.min(xk.length - 1, i + 1)];
        const q = [R.bankLocal(s, x - 0.13, 0.14), R.bankLocal(s, x + 0.13, 0.14), R.bankLocal(s1, x1 - 0.13, 0.14), R.bankLocal(s1, x1 + 0.13, 0.14)];
        const n0 = b.pos.length / 3; q.forEach(v => b.pos.push(v[0], v[1], v[2])); b.idx.push(n0, n0 + 2, n0 + 1, n0 + 1, n0 + 2, n0 + 3);
      });
    }
    for (const sec in bySec) {
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(bySec[sec].pos, 3)); geo.setIndex(bySec[sec].idx);
      const m = new T.Mesh(geo, M); m.visible = false; m.renderOrder = 3; m.userData.live = true; K.add(m); out[+sec] = m;
    }
    return out;
  }

  /* ---------- build ---------- */
  function build(K, st) {
    ARCADE.seed(4301);
    ARCADE.dark(K, { fogD: 0.0072, bloom: 0.55, ambK: 0.3, keyK: 0.36, hemiK: 0.26 });
    // (Gavyn, Nov 2026: "a little too glowy". The bloom only catches the brightest things now, and every soft glow and
    // bulb in the level is turned down here in one place: GLOW_K for the halos, BULB_K for the bulbs)
    K.bloom.threshold = 1.2; K.bloom.radius = 0.9;
    const sc = { K, t: 0 };
    K.arcSc = sc;
    sc.B = ARCADE.lights(K, 40000);
    sc.G = dimmed(ARCADE.glows(K, 12000), GLOW_K);
    sc.crit = ARCADE.critters(K, 4000);
    sc.motes = ARCADE.motes(K, { n: 3200, box: 50, pixels: 0.2 });
    sc.lamps = ARCADECOIN_LIFE.lamps(K, 6);
    sc.ch = ARCADECOIN_CHUTE.build(K, sc);
    if (typeof ARCADECOIN_STRETCH1 !== 'undefined') sc.s1 = ARCADECOIN_STRETCH1.build(K, sc);
    if (typeof ARCADECOIN_CITY !== 'undefined') sc.city = ARCADECOIN_CITY.build(K, sc);
    if (typeof ARCADECOIN_GEARS !== 'undefined') sc.gw = ARCADECOIN_GEARS.build(K, sc);
    if (typeof ARCADECOIN_SWEEPER !== 'undefined') sc.sw = ARCADECOIN_SWEEPER.build(K, sc);
    if (typeof ARCADECOIN_BOX !== 'undefined') sc.bx = ARCADECOIN_BOX.build(K, sc);
    if (typeof ARCADECOIN_OPENING !== 'undefined') sc.op = ARCADECOIN_OPENING.build(K, sc);
    sc.coins = ARCADECOIN_COINS.build(K);
    sc.guide = guide(K, sc);
    sc.B.done(); sc.G.done(); sc.crit.done();
    // (the World 42 bulbs, when that kit is loaded, have a brightness; the plain ones are dimmed in their colours)
    if (sc.B.u && sc.B.u.uK) sc.B.u.uK.value = BULB_K * 0.8;
    else if (sc.B.mesh.instanceColor) { const a = sc.B.mesh.instanceColor.array; for (let i = 0; i < a.length; i++) a[i] *= BULB_K; sc.B.mesh.instanceColor.needsUpdate = true; }
    K3D.bake(K.root);
    sc.cam = K3D.cams.ride({ fov: 56, k: 4.2, kUp: 4 });
    sc.cam.snap();
    return sc;
  }

  /* ---------- the play camera ----------
     Behind and above the pair, looking down the chute; it slides across toward the pair's middle and backs off as they
     spread, so both coins always stay in the picture. It leans with the chute's bank (a little), looks down into the
     long fall, rises for a springboard's flight. */
  const pairX = st => {
    const xs = st.c.map(c => (c.state === 'bubble' ? c.bx : c.x));
    return { mid: (xs[0] + xs[1]) / 2, spread: Math.abs(xs[1] - xs[0]) };
  };
  function shotFor(st) {
    const s = Math.max(0.5, st.s), { mid, spread } = pairX(st), w = PR.w(s);
    const o = { back: 8.6 + spread * 0.22 + (w > 6.5 ? 1.5 : 0), height: 4.3 + spread * 0.14, ahead: 11, roll: 0.45 };
    // the long fall: the eye rises and looks down past the coins into the gear works
    const fall = sm(A.brink - 4, A.brink + 6, s) * (1 - sm(A.gears - 10, A.gears + 2, s));
    o.height += fall * 7; o.back -= fall * 3; o.ahead -= fall * 5;
    // a springboard flight: up and back to show the gap and the landing
    if (st.fly) { const u = Math.min(1, st.fly.t / st.fly.dur), k = Math.sin(u * Math.PI); o.height += k * (2.4 + L.springs[st.fly.i].big * 1.5); o.back += k * 2.5; o.ahead += k * 4; }
    if (st.hold) { o.height += 0.8; o.back += 0.6; }
    // the Sweeper's last stand: on the wide springboard's flight the camera swings out to the side, so the robot can be
    // seen stuck at the end of its line, eye blinking, as the heroes fly away from it
    if (st.fly && Math.abs(L.springs[st.fly.i].sh - L.sweeper.lost) < 1 && st.fly.t / st.fly.dur < 0.8) {
      const F = st.fly, sc = K3D.K && K3D.K.arcSc, e = vv(R.local(F.s0 + (F.s1 - F.s0) * 0.62, -15, 8.5));
      const cp = vv(R.local(st.s, mid, 2.5)), rb = sc && sc.sw ? sc.sw.bot.position.clone().add(new T.Vector3(0, -3, 0)) : cp;
      const a = cp.clone().lerp(rb, 0.38);
      return { eye: e.toArray(), at: a.toArray(), up: [0, 1, 0], fov: 58 };
    }
    const sh = RAIL3.shot(R, s, o);
    // (at the very start there is no rail behind the pair: carry the eye on back past the top of the chute)
    const under = o.back - s; if (under > 0) { const f0 = R.at(0); for (let k = 0; k < 3; k++) sh.eye[k] -= f0.t[k] * under; }
    const fe = R.at(Math.max(0, s - o.back)), f = R.at(s);
    for (let k = 0; k < 3; k++) { sh.eye[k] += fe.br[k] * mid * 0.7; sh.at[k] += f.br[k] * mid * 0.85; }
    sh.fov = 56 + Math.min(8, spread * 0.6) + (w > 6.5 ? 3 : 0);
    return sh;
  }

  /* ---------- every frame ---------- */
  function update(K, st, dt) {
    const sc = K.arcSc; if (!sc) return;
    sc.t += dt;
    ARCADECOIN_CHUTE.update(K, sc.ch, st, dt);
    ARCADECOIN_COINS.pose(K, sc.coins, st, dt);
    if (sc.s1) ARCADECOIN_STRETCH1.update(K, sc.s1, st, dt);
    if (sc.city) ARCADECOIN_CITY.update(K, sc.city, st, dt);
    if (sc.gw) ARCADECOIN_GEARS.update(K, sc.gw, st, dt);
    if (sc.sw) ARCADECOIN_SWEEPER.update(K, sc.sw, st, dt);
    if (sc.bx) ARCADECOIN_BOX.update(K, sc.bx, st, dt);
    // the gold guide line: shown through each section where the gold help is on
    if (sc.guide) sc.guide.forEach((m, i) => { if (m) m.visible = !!st.goldSec[i] && st.phase === 'ride'; });
    // the air clears over Circuit City (so its skyline shows right out to the edge of the board)
    { const A = ARCADECOIN_ROUTE.at, inCity = st.phase !== 'intro' && st.s > A.city - 50, // (and on through the coin box: big open spaces)
       f = K.scene.fog, jump = sc.fogS == null || Math.abs(st.s - sc.fogS) > 30; sc.fogS = st.s; if (f) f.density += ((inCity ? 0.0042 : 0.0072) - f.density) * (jump ? 1 : Math.min(1, dt * 1.2)); }
    if (sc.op) ARCADECOIN_OPENING.update(K, sc.op, st, dt);
    // the creatures watch the heroes go by, cheer a sweep, duck a jump
    const cp = sc.coins.coins[0].g.position.clone().lerp(sc.coins.coins[1].g.position, 0.5);
    const lastHop = Math.max(st.c[0].hopT, st.c[1].hopT);
    sc.crit.react({ hero: [cp.x, cp.y, cp.z], cheer: st.t - (sc.coins.lastSweep || -99), duck: st.t - lastHop, flee: sc.sw && sc.sw.flee });
    // the camera
    let sh;
    if (ARCADECOIN_SCENE.camOverride !== sc.lastOverride) { sc.cam.snap(); sc.lastOverride = ARCADECOIN_SCENE.camOverride; } // (a tool's fixed camera: straight there)
    if (ARCADECOIN_SCENE.camOverride) sh = Object.assign({ up: [0, 1, 0] }, ARCADECOIN_SCENE.camOverride);
    else if (st.phase === 'intro' && sc.op) sh = ARCADECOIN_OPENING.shot(K, sc.op, st);
    else if (st.phase === 'start' || st.phase === 'done') {
      // the finish: round the START button, the riders on top
      const u = Math.min(1, st.phaseT / 2.5), c = vv(R.bankLocal(A.start + 6, 0, 0)), a = 1.2 + st.phaseT * 0.25;
      sh = { eye: [c.x + Math.cos(a) * (16 - u * 4), c.y + 7 + u * 2, c.z + Math.sin(a) * (16 - u * 4)], at: [c.x, c.y + 1, c.z], up: [0, 1, 0], fov: 50 };
      // then up to the screen as the next game switches on
      if (sc.bx) sh = ARCADECOIN_BOX.finishShot(sc.bx, st, sh);
    } else sh = shotFor(st);
    if (st.phase === 'intro' && sc.op && sc.op.snapNext) { sc.cam.snap(); sc.op.snapNext = false; }
    if (sc.prevPhase === 'intro' && st.phase === 'ride') sc.cam.snap();
    if (sc.prevPhase === 'restart' && st.phase === 'ride') sc.cam.snap();
    // (a big jump along the route, or the first frame: no slow swoop across the board)
    if (sc.prevPhase == null || (st.phase === 'ride' && sc.camS != null && Math.abs(st.s - sc.camS) > 30)) sc.cam.snap();
    sc.camS = st.s; sc.prevPhase = st.phase;
    sc.cam.update(K, dt, null, sh);
    const foc = st.phase === 'intro' && sc.op ? sc.op.focus : cp;
    sc.lamps.update(foc, sc.t);
    K.focus.copy(foc); K.focusRange = 26;
  }

  /* ---------- flat things over the picture ---------- */
  function drawTop(st) {
    const sc = K3D.K && K3D.K.arcSc; if (!sc) return;
    if (st.phase === 'intro' && sc.op) ARCADECOIN_OPENING.drawTop(sc.op, st);
    // a bubble: tell the partner to pop it
    if (st.phase === 'ride') for (const k of [0, 1]) {
      const c = st.c[k], o = st.c[1 - k];
      if (c.state !== 'bubble' || o.state !== 'ride' || c.boff > 2.4) continue;
      const cc = sc.coins.coins[k], p = cc.bub.mesh.position, q = K3D.toScreen(p.x, p.y + 1.4, p.z);
      if (q.z > 1) continue;
      const a = 0.75 + Math.sin(G.clock * 8) * 0.25;
      ctx.save(); ctx.globalAlpha = a;
      text(NAMES[1 - k] + ': steer into the bubble!', q.x, q.y - 6, 17, '#ffffff', 'center');
      ctx.restore();
    }
    if (st.phase === 'restart') { ctx.save(); ctx.globalAlpha = Math.min(1, st.phaseT * 3); text('Both coins down! Back to the last ring...', W / 2, 150, 24, '#fff6dc', 'center'); ctx.restore(); }
    // a few words for the moments
    const last = st.fx.length && st.fx[st.fx.length - 1];
    if (last && st.phase === 'ride') {
      const age = st.t - last.t, word = (txt, col, size = 30) => { ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, (1.1 - age) * 3)); text(txt, W / 2, 168 - Math.min(0.3, age) * 30, size, col, 'center'); ctx.restore(); };
      if (last.k === 'sweep' && age < 1.1) word('SWEEP!', '#ffe08a', 34);
      if (last.k === 'zap' && age < 1.1) word('ZAP!', '#e8ff7a');
      if (last.k === 'gate' && age < 1.1) word('Gate open!', '#ffd24a', 24);
      if (last.k === 'snap' && age < 1.1) word('The spark snapped! Get close again', '#ffb08a', 22);
      if (last.k === 'rejoin' && age < 1.1) word('Linked!', '#fff3c4', 24);
      if (last.k === 'spring' && age < 1.1) word('BOING!', '#ffd24a', 34);
      if (last.k === 'springfail' && age < 1.1) word('Too late! Hit it together', '#ffb08a', 22);
      if (last.k === 'pop' && age < 1.1) word('Pop! Back on board', '#ffffff', 24);
    }
  }

  return { build: (K, st) => build(K, st), update, drawTop, shotFor, camOverride: null };
})();
