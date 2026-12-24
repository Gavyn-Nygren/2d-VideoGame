/* Pip & Bo - Computer partner: paint the floor. */
'use strict';

(() => {
  /* Paint the Floor is head-to-head: the computer plays against you, painting as much floor as it can.
     - Where to go: every so often it times the way to every spot it can stand on (over cpuNav's map) and scores three
       kinds of plan by paint per second: a run along the floor or plank from there (walking paints; your shiny Super
       Paint doesn't count, walking can't cover it), a jump-splat right there, or a drop through a plank with a dive (a
       big splash below). It walks to the best one (one of the best few on easy) and does it.
     - Splats on the way: in the air it dives when the splash below would cover enough cells not its colour, at the top
       of the jump so the splash is bigger (never in the middle of a jump up to a plank). Running over your colour it
       jumps and dives, and it hops on your shiny paint to splat it. Taking a cell from you counts twice (one more for
       it, one less for you).
     - Super Paint (when it is behind): normal and hard know their splashes are huge then and splat much more.
     - The bell: normal and hard only count what lands before it, and a few seconds before it they save one big splat
       that lands just before the bell (too late for Super Paint to answer).
     - The golden bucket: it races for it when it can get there about as fast as you. A head-splat when it happens to
       be right above you. In the way of each other: it hops over you (two computers take turns).
     - Floor helpers: cpuNav's map knows the bounce pads (a pad throws you up and you steer the fall) and the portals
       (stepping in takes you to the twin), so its times to every spot, and so its plans, use them (mst.navOpts). Runs
       stop short of a pad or portal, and it never plans a splat standing on one. A paint roller: it goes for it when it
       can get there about as fast as you (like the bucket); while it pushes one, runs over your shiny paint count too.
     - A big tube of paint: it steps on one close by when the strip it would paint isn't mostly its colour. The church
       bell: it climbs up and jumps into it when the ring would paint a lot. The elephant's trunk: normal and hard walk
       out from under it while it breathes in.
     Skill: easy decides slowly, picks a so-so plan, runs off anywhere now and then, stops now and then, rarely splats on
     purpose, often just lands from a jump, sometimes dives too early and hardly uses its Super Paint (so a young kid
     who splats can win); hard decides quickly, picks the best plan, splats a lot, plays the bell
     and goes for your head and the bucket whenever it can. */
  const SK = s => ({
    think: 1.2 - 0.9 * s,                // seconds between choosing where to go (easy 0.89, normal 0.57, hard 0.3)
    pick: s > 0.9 ? 1 : s > 0.6 ? 2 : 6, // chooses among this many of the best plans
    stray: s < 0.5 ? 0.3 : 0,            // easy: chance it goes off to any spot worth painting at all (like a kid)
    wander: s < 0.5 ? 0.2 : 0,           // easy: chance it just runs off somewhere (anywhere) when it chooses again
    dawdle: 1.6 * Math.pow(1 - s, 1.5),  // a short stop this often per second (easy 0.84, normal 0.26, none on hard)
    jumpSplat: 0.1 + 0.9 * s * s,        // chance it thinks of splats when choosing where to go, or jump-splats a good
                                         // patch on the way (easy 21 %, normal 54 %, hard 100 %)
    early: 0.5 * (1 - s),                // chance a dive goes off too early (on the way up)
    airDive: s < 0.5 ? 0.4 : s < 0.9 ? 0.85 : 1, // chance it thinks of diving at all in a jump (easy often just lands;
                                         // with Super Paint on, easy only a third as often: the catch-up is for you)
    head: s < 0.5 ? 0.1 : s * s,         // chance it dives onto your head when it is right above you
    bucket: 0.3 + 0.7 * s,               // chance it goes for the golden bucket
    roller: 0.35 + 0.65 * s,             // chance it goes for a paint roller
    steal: s * s,                        // how much more it values painting over your colour than fresh floor
    bell: s >= 0.6,                      // plans for the bell (what is painted after it doesn't count)
    final: s > 0.9 ? 1 : s > 0.6 ? 0.7 : 0, // chance it saves a last splat for the bell in a round
    super: s >= 0.6,                     // makes the most of its Super Paint (splats much more while it has it)
    bucketT: s > 0.9 ? 1.5 : 0.8,        // goes for the bucket when it is at most this much farther than you
  });
  const PK = () => G.mst.K || MODES.paint.K;
  const surf = ch => ch === '%' || ch === '=';
  // the nav options for this floor (pads and portals); always the same object, so cpuNav's map stays cached
  const NO = () => (G.mst && G.mst.navOpts) || {};
  // a pad or a portal stands in this cell (walking into it throws you or warps you)
  const busy = (tx, ty) => { const o = NO(), c = ty * navW() + tx; return !!((o.pads && o.pads.has(c)) || (o.portals && o.portals.has(c))); };

  // cells of row ty with [x0, x0 + 10) overlapping [xa, xb) that a splash (or walking) would turn its colour
  function gainSpan(mst, k, ty, xa, xb, splat, steal = 1) {
    if (ty < 0 || ty >= mst.rows) return 0;
    const c0 = Math.max(0, Math.floor(xa / 10)), c1 = Math.min(mst.W3 - 1, Math.floor((xb - 0.001) / 10));
    let n = 0;
    for (let c = c0; c <= c1; c++) {
      const ci = mst.idx[ty * mst.W3 + c];
      if (ci < 0) continue;
      const own = mst.own[ci];
      if (own === k) { if (splat === true && mst.cb[k] && !mst.thick[ci]) n += 0.3; continue; } // Super Paint makes its own shiny
      if (own >= 0 && mst.thick[ci] && !splat) continue;     // shiny paint: only a splash (or a roller: splat 'roll') covers it
      // taking a cell from you counts up to twice (one more for it, one less for you): hard sees that best
      n += own < 0 ? 1 : (1 + steal) * (mst.thick[ci] ? 1.2 : 1);
    }
    return n;
  }
  function splashGain(mst, k, cx, ty, half, rows, steal) {
    let n = 0;
    for (let d = -rows; d <= rows; d++) n += gainSpan(mst, k, ty + d, cx - half, cx + half, true, steal);
    return n;
  }
  // the row of the first floor or plank top at or below feet height y under the player's feet
  function groundBelow(p, feetY) {
    const xa = Math.floor((p.x + 3) / T), xb = Math.floor((p.x + p.w - 3) / T);
    for (let ty = Math.max(0, Math.ceil(feetY / T - 0.001)); ty < G.level.rows; ty++) {
      if (surf(tile(xa, ty)) || surf(tile(xb, ty))) return ty;
    }
    return -1;
  }
  const far = (p, q) => Math.hypot(cpuCx(p) - q.x, cpuFeet(p) - q.y);
  // the top of the ledge or roof under the bell (it is hit by jumping from there)
  function bellFloor(mst, q) { const tx = Math.floor((q.x - 1) / T); for (let ty = Math.floor(q.y / T); ty < mst.rows; ty++) if (surf(tile(tx, ty))) return ty * T; return q.y; }
  // what the bell's ring would turn its colour
  function ringGain(mst, k, q, R) { let n = 0; for (let i = 0; i < mst.n; i++) if (mst.own[i] !== k) { const c = mst.cells[i]; if (Math.hypot(c.x0 + 5 - q.x, c.top - q.y) < R) n += mst.own[i] < 0 ? 1 : 1.6; } return n; }
  // splash half-width for a fall of h px
  // (cb: it counts on its Super Paint; easy doesn't think of it)
  function splashHalf(mst, k, h, cb) {
    const K = PK(), big = h >= K.hBig ? 2 : h >= K.hMed ? 1 : 0;
    return { big, half: PW / 2 + [K.rSmall, K.rMed, K.rBig][big] + (cb ? K.cbSplash : 0), rows: K.rowTol + (cb ? K.cbRows : 0) };
  }

  // seconds from p's map cell to every cell (Dijkstra over cpuNav's map)
  function times(g, from) {
    const n = g.cells.length, d = new Float64Array(n).fill(Infinity), done = new Uint8Array(n);
    d[from] = 0;
    for (;;) {
      let u = -1, best = Infinity;
      for (let i = 0; i < n; i++) if (!done[i] && d[i] < best) { best = d[i]; u = i; }
      if (u < 0) break;
      done[u] = 1;
      for (const e of g.cells[u].edges) { const nd = d[u] + e.t; if (nd < d[e.to]) d[e.to] = nd; }
    }
    return d;
  }
  /* the best plan: for every spot it can get to (timed over cpuNav's map), a run both ways along the floor ahead
     (walking paints), a jump-splat right there, or (on a plank) a drop through it with a dive (a big splash below).
     Each is scored by how much it paints per second; it picks one of the best few (the best on hard). */
  function choosePlan(st, p, o, mst, sk, tl, ready) {
    const g = navGraph(p, NO()), here = navFrom(g, p);
    if (!here) return null;
    const k = p.id, roll = mst.rollHeld && mst.rollHeld[k] > 0, K = PK();
    const d = times(g, here.i), plans = [], walkT = T / PHYS.maxRun / (roll ? 1 + K.rollSpeed : 1), cool = mst.cool[k], cbK = sk.super && mst.cb[k];
    const splats = ready || Math.random() < sk.jumpSplat, jumpH = (PHYS.jumpV * PHYS.jumpV) / (2 * PHYS.g);
    // near the bell (normal and hard): only what can be painted before it counts, and in the last seconds the most paint
    // wins, not the quickest
    const bell = sk.bell ? tl : Infinity, last = bell < 2.5;
    // the last splat: the most paint for one splat that lands before the bell (taking paint from you counts twice)
    const score = (gain, t) => (t > bell - (ready ? 0.3 : 0) ? -1 : ready ? gain - t : last ? gain : gain / t);
    const stealS = ready ? 1 : sk.steal;
    // the other player's feet block a run along their row (walking into them just bumps)
    const og = o.alive ? groundBelow(o, cpuFeet(o)) : -9, oty = og >= 0 && og * T - cpuFeet(o) < 40 ? og - 1 : -9, otx0 = Math.floor((o.x - 4) / T), otx1 = Math.floor((o.x + o.w + 4) / T);
    const no = st.shun && G.time < st.shun.until ? st.shun : null;
    for (const c of g.cells) {
      if (d[c.i] === Infinity || busy(c.tx, c.ty)) continue; // (nobody stays on a pad or in a portal)
      const row = c.ty + 1, x0 = navCellX(c.tx), feet = navFeet(c.ty);
      if (no && Math.abs(feet - no.feet) < 4 && (Math.abs(x0 - no.x) < 50 || (x0 - no.at) * no.dir > 0)) continue; // (it could not get there just now)
      for (const dir of [-1, 1]) {
        let gain = 0, best = null;
        for (let n = 0, tx = c.tx; n < 14; n++, tx += dir) {
          if (n > 0 && (!g.at.get(c.ty * navW() + tx) || busy(tx, c.ty))) break;
          if (c.ty === oty && tx >= otx0 && tx <= otx1) break;
          gain += gainSpan(mst, k, row, tx * T, tx * T + T, roll ? 'roll' : false, sk.steal);
          const rate = score(gain, d[c.i] + (n + 1) * walkT + 0.35 + (c === here && dir !== p.face ? 0.2 : 0)); // (0.2: turning round)
          if (gain > 0 && rate > 0 && (!best || rate > best.rate)) best = { rate, kind: 'run', c, dir, endTx: tx };
        }
        if (best && !ready) plans.push(best);
      }
      if (!splats || busy(c.tx, c.ty) || (c.ty === oty && c.tx >= otx0 && c.tx <= otx1)) continue;
      const wait = Math.max(d[c.i], cool);
      // a jump-splat here: straight up, dive at the top (lands back here, or on a plank above)
      const lj = groundBelow({ x: x0 - PW / 2, w: PW }, feet - jumpH);
      if (lj >= 0 && !busy(c.tx, lj - 1)) {
        const sp = splashHalf(mst, k, lj * T - (feet - jumpH), cbK), gain = splashGain(mst, k, x0, lj, sp.half, sp.rows, stealS);
        plans.push({ rate: score(gain, wait + (ready ? 0.55 : 0.75)), kind: 'jump', c, t: wait + 0.55, exec: 0.55 });
      }
      // on a plank: drop through it and dive (a big splash on the floor or plank below)
      if (tile(c.tx, row) === '=') {
        const ld = groundBelow({ x: x0 - PW / 2, w: PW }, feet + 1);
        if (ld >= 0 && !busy(c.tx, ld - 1)) {
          const h = ld * T - feet, sp = splashHalf(mst, k, h, cbK), gain = splashGain(mst, k, x0, ld, sp.half, sp.rows, stealS), ex = 0.25 + h / K.diveV;
          plans.push({ rate: score(gain, wait + ex + (ready ? 0 : 0.1)), kind: 'drop', c, t: wait + ex, exec: ex });
        }
      }
    }
    plans.sort((a, b) => b.rate - a.rate);
    if (!plans.length || plans[0].rate <= 0) return null;
    const pool = !ready && Math.random() < sk.stray ? plans.filter(q => q.rate > 0).length : Math.min(sk.pick, plans.length);
    const r = ready ? plans[0] : plans[Math.floor(Math.random() * pool)];
    const pl = { kind: r.kind, x0: navCellX(r.c.tx), feet: navFeet(r.c.ty), ty: r.c.ty, rate: r.rate, phase: 'go', t: r.t, exec: r.exec };
    if (r.kind === 'run') { pl.dir = r.dir; pl.x1 = r.dir > 0 ? (r.endTx + 1) * T - PW / 2 - 2 : r.endTx * T + PW / 2 + 2; }
    return pl;
  }

  // cpuNav, remembering where it was going (so a jump keeps steering there in the air)
  function go(st, p, x, feet, tol, info) {
    st.airNav = { x, feet, tol };
    // standing on the other player's head: step off toward the goal, or to the nearer side when the goal is under them, and
    // stay with that side (a wall there: the other one)
    if (p.onPartner && !p.tileGround) {
      const d = x - cpuCx(p), oc = cpuCx(other(p));
      if (!st.offDir) st.offDir = Math.abs(x - oc) > 24 ? Math.sign(d) : cpuCx(p) >= oc ? 1 : -1;
      if (cpuFor(st, 'offWall', Math.abs(p.vx) < 5, DT) > 0.2) { st.offDir = -st.offDir; st._for_offWall = 0; }
      return { left: st.offDir < 0, right: st.offDir > 0 };
    }
    st.offDir = 0;
    const mv = cpuNav(st, p, x, feet, Object.assign({ tol, noHop: true, brake: 1 + PK().ownSpeed }, NO())) || {};
    const dir = mv.right ? 1 : mv.left ? -1 : 0;
    if (dir && navPartnerAhead(p, dir)) {
      mv.jump = hopOver(st, p, dir, info);
      if (!mv.jump && info.partnerCpu && p.id === yields()) mv.left = mv.right = false;
    }
    return mv;
  }
  const yields = () => Math.floor(G.time / 1.5) & 1; // which of two computers gives way now (they take turns)
  // the other player stands right in the way: hop over them. Walking into each other head-on, two computers would hop
  // at the same moment forever, so then one of them waits a moment instead; against a person it hops at a random moment.
  function hopOver(st, p, dir, info) {
    const o = other(p), headOn = o.vx * dir < -30;
    if (headOn && info.partnerCpu && p.id === yields()) return false;
    if (headOn && !cpuChance(4, DT)) return false;
    if (CPU.last[p.id].jump) return false;
    st.jumpHold = 0.35; // a full jump (held in the air)
    return true;
  }
  // is it on the spot where a plan begins? (Measured, not asked of cpuNav: on your head its answer is an old one.) A run of
  // one tile begins right in the middle: a few px beside it a bit of that tile stays bare, and the same run is chosen for ever
  const short = F => F.kind === 'run' && Math.abs(F.x1 - F.x0) < 12;
  const onSpot = (p, F) => Math.abs(cpuFeet(p) - F.feet) < 2 && Math.abs(cpuCx(p) - F.x0) < (short(F) ? 4 : 10);
  // the last few px to a spot, standing: next to you is near enough (it would only lean on you)
  function settle(out, p, x) {
    cpuSeek(out, p, x, 4);
    if ((out.left || out.right) && navPartnerAhead(p, out.right ? 1 : -1)) out.left = out.right = false;
  }
  // Thrown up by a bounce pad it had no plan for (knocked onto it, say), or a second time in a row: it picks one of the ways
  // off that pad. In the air it makes no plans, so it used to come down on the pad again, and again.
  function offPad(st, p, mst) {
    const n = mst.stats.bounces[p.id]; if (n === st.padN) return;
    const known = st.padN !== undefined && n > st.padN; st.padN = n; if (!known) return;
    st.padRow = (st.padRow || 0) + 1; if (st.airNav && st.padRow < 2) return;
    const g = navGraph(p, NO()), here = g.cells.filter(c => g.pads && g.pads.has(c.ty * navW() + c.tx)).sort((a, b) => far(p, { x: navCellX(a.tx), y: navFeet(a.ty) }) - far(p, { x: navCellX(b.tx), y: navFeet(b.ty) }))[0];
    const ways = here ? here.edges.filter(e => e.kind === 'pad' && !busy(g.cells[e.to].tx, g.cells[e.to].ty)) : []; if (!ways.length) return;
    const e = ways[Math.floor(Math.random() * ways.length)], b = g.cells[e.to];
    st.run = null; st.airNav = { x: navCellX(b.tx), feet: navFeet(b.ty), tol: 8 };
    st.nav = { plan: null, goalKey: '', airborne: true, cur: { from: here.i, to: e.to, kind: 'pad', via: e.via }, backI: -1, phase: '', stuckT: 0, lastX: 0, status: 'moving', replanT: 0 };
  }
  // in the middle of a jump up to a higher spot (a dive now would spoil it)?
  function goingUp(st, p) {
    const e = st.nav && st.nav.cur;
    if (!e || e.kind === 'walk' || e.kind === 'off' || e.kind === 'drop') return false;
    const g = navGraph(p, NO()), a = g.cells[e.from], b = g.cells[e.via != null ? e.via : e.to];
    return !!(a && b && b.ty < a.ty);
  }

  cpuBrain('paint', {
    noIdleStop: true, // the level has no idle pause: rounds end at the 45 s bell, so a match against nobody plays out
    reset(st) { st.round = -1; },
    think(st, p, o, dt, info) {
      const out = {}, M = G.match, mst = info.mst;
      if (!M || !mst || !mst.own) return out;
      const sk = SK(info.skill), K = PK(), k = p.id;
      if (st.round !== M.round || st.own !== mst.own || M.phase !== 'live') {
        st.run = null; st.thinkT = 0; st.dawT = 0; st.jumpHold = 0; st.bucketFor = null; st.bucketGo = false;
        st.fin = null; st.finRoll = undefined; st.forceDive = false; st.shun = st.spot0 = null;
        st.round = M.round; st.own = mst.own;
        if (M.phase !== 'live') { navGraph(p, NO()); return out; } // (the new place's map is made before GO)
      }
      if (!p.alive || p.stun > 0) return out;
      const cx = cpuCx(p), feet = cpuFeet(p), canSplat = mst.cool[k] <= 0 && mst.dive[k] === 0, cbOn = mst.cb[k], cbK = sk.super && cbOn;

      /* ---- in the air: dive when the splash below is worth it ---- */
      if (!p.grounded) {
        offPad(st, p, mst);
        if (st.jumpHold > 0) { st.jumpHold -= dt; out.jump = true; }
        // a planned splat: dive at the top of the jump, or as soon as it falls through the plank
        if (st.forceDive && canSplat && p.vy > -60) { out.act = 'tap'; st.forceDive = false; return out; }
        if (canSplat && !st.fin && !goingUp(st, p)) {
          const ty = groundBelow(p, feet);
          // right above your head: a head-splat
          const ocx = cpuCx(o), above = o.alive && Math.abs(ocx - cx) < 14 && o.y > feet - 4 && o.y - feet < 160 && o.stun <= 0;
          if (above) { if (st.headFor !== o.y >> 4) { st.headFor = o.y >> 4; st.headGo = Math.random() < sk.head; } if (st.headGo) out.act = 'tap'; }
          if (!out.act && ty >= 0) {
            const peak = Math.min(mst.peak[k], p.y), h = ty * T - PH - peak, sp = splashHalf(mst, k, h, cbK);
            const gain = splashGain(mst, k, cx, ty, sp.half, sp.rows, sk.steal);
            const need = (cbK ? 4 : 7) + sp.big * 2;
            // wait for the top of the jump (a bigger splash), unless it decided to dive early (easy)
            if (st.earlyFor !== st.airN) { st.earlyFor = st.airN; st.early = Math.random() < sk.early; st.airGo = Math.random() < sk.airDive * (cbOn && !sk.super ? 0.3 : 1); }
            const top = p.vy > -60 || (st.early && p.vy > -260);
            if (gain >= need && top && st.airGo) out.act = 'tap';
          }
        }
        // keep steering along the run while in the air (unless diving), or the way it was walking to
        if (mst.dive[k] === 2) return out;
        if (st.run && st.run.phase === 'run' && !st.airNav) { const on = (st.run.x1 - cpuCx(p)) * st.run.dir > -4; out.left = on && st.run.dir < 0; out.right = on && st.run.dir > 0; } // (thrown past its end: no pushing against the wall)
        else if (st.airNav) {
          const mv = cpuNav(st, p, st.airNav.x, st.airNav.feet, Object.assign({ tol: st.airNav.tol }, NO())) || {};
          out.left = mv.left; out.right = mv.right; out.jump = out.jump || mv.jump;
        }
        return out;
      }
      st.airN = (st.airN || 0) + 1; st.jumpHold = 0; st.airNav = null; st.padRow = 0;
      if (st.forceDive && !CPU.last[k].jump && !CPU.last[k].down) st.forceDive = false; // landed without diving

      // easy and normal stop for a moment now and then
      if (st.fin) st.dawT = 0;
      if (st.dawT > 0) { st.dawT -= dt; st.spot0 = null; return out; }
      if (cpuChance(sk.dawdle, dt)) { st.dawT = 0.2 + Math.random() * 0.4; return out; }

      /* ---- no way on: a second and a half on one spot though it wants to be somewhere else (you stand in the only way up,
         say), or most of a second of the two of you hopping against each other. It gives that up and does something else for a
         while, on the near side of you ---- */
      const F0 = st.fin || st.run, waits = F0 && F0.phase === 'do' && onSpot(p, F0) && (st.fin || !canSplat), ox = cpuCx(o) - cx,
        into = o.alive && Math.abs(ox) < PW + 14 && Math.abs(cpuFeet(o) - feet) < 60 ? Math.sign(ox) : 0;
      if (!st.spot0 || waits || Math.hypot(cx - st.spot0.x, feet - st.spot0.y) > 10) st.spot0 = { x: cx, y: feet, t: G.time };
      else if (G.time - st.spot0.t > (into ? 0.9 : 1.5)) {
        const F = F0 || { x0: cx, feet };
        st.shun = { x: F.x0, feet: F.feet, at: cx, dir: into, until: G.time + (into ? 1.5 : 4) }; st.spot0 = st.run = st.toy = st.nav = null; st.bucketGo = st.rollGo = false; st.toyT = 4;
        if (st.fin) { st.fin = null; st.finRoll = false; }
      }

      /* ---- the golden bucket ---- */
      const b = mst.bucket;
      if (b) {
        if (st.bucketFor !== b) {
          st.bucketFor = b;
          const mine = cpuNavReach(p, b.x, b.y, NO()), theirs = Math.hypot(cpuCx(o) - b.x, cpuFeet(o) - b.y) / PHYS.maxRun * 1.2;
          st.bucketGo = Math.random() < sk.bucket && mine < theirs + sk.bucketT && mine < 6;
        }
        if (st.bucketGo) {
          const mv = go(st, p, b.x, b.y, 5, info);
          return { left: mv.left, right: mv.right, jump: mv.jump, down: mv.down };
        }
      }

      /* ---- a paint roller ---- */
      const rl = mst.rolls.includes(st.rollFor) ? st.rollFor : mst.rolls.slice().sort((a, b) => far(p, a) - far(p, b))[0];
      if (rl && !st.fin) {
        if (st.rollFor !== rl) {
          st.rollFor = rl;
          const mine = cpuNavReach(p, rl.x, rl.y, NO()), theirs = Math.hypot(cpuCx(o) - rl.x, cpuFeet(o) - rl.y) / PHYS.maxRun * 1.2;
          st.rollGo = Math.random() < sk.roller && mine < theirs + sk.bucketT && mine < 5 && !(mst.rollHeld[k] > 0);
        }
        if (st.rollGo) {
          const mv = go(st, p, rl.x, rl.y, 5, info);
          return { left: mv.left, right: mv.right, jump: mv.jump, down: mv.down };
        }
      }

      /* ---- the elephant breathes in: normal and hard walk out from under the trunk ---- */
      const w = mst.wash;
      if (w && w.phase !== 'wait' && sk.bell && !st.fin && MODES.paint.openSky(p)) {
        const m = K.wash.half + 16, a0 = w.xa - m, a1 = w.xa + K.wash.span + m, W0 = mst.cols * T;
        if (cx > a0 && cx < a1 && (w.phase === 'warn' || (cx - w.x) * w.dir > -80)) {
          const l = a0 < 60 ? false : a1 > W0 - 60 ? true : cx < (a0 + a1) / 2, ahead = navPartnerAhead(p, l ? -1 : 1);
          st.airNav = { x: l ? a0 - 10 : a1 + 10, feet, tol: 8 }; // (you in the way: over you, and on in the air)
          return { left: l, right: !l, jump: ahead && hopOver(st, p, l ? -1 : 1, info) };
        }
      }

      /* ---- a tube of paint or the bell: worth a detour when what it would paint is mostly not its colour yet ---- */
      st.toyT = (st.toyT || 0) - dt;
      if (st.toy && (st.toy.cool > 0 || (st.toyLeft -= dt) <= 0)) st.toy = null;
      if (!st.toy && !st.fin && st.toyT <= 0) {
        st.toyT = 0.8;
        for (const q of mst.tubes.concat(mst.bell || [])) {
          if (q.cool > 0 || Math.random() > sk.roller) continue;
          const tube = q !== mst.bell, y = tube ? q.y : bellFloor(mst, q);
          const near = cpuNavReach(p, q.x, y, NO()); if (near > (tube ? 2.2 : 4)) continue;
          const gain = tube ? gainSpan(mst, k, q.ty + 1, Math.min(q.x, q.x + q.dir * K.tubeLen), Math.max(q.x, q.x + q.dir * K.tubeLen), 'roll', sk.steal) : ringGain(mst, k, q, K.bellR);
          if (gain / (near + 0.6) > 14) { st.toy = q; st.toyY = y; st.toyLeft = near + 2; break; }
        }
      }
      if (st.toy && !st.fin) {
        const q = st.toy, mv = go(st, p, q.x, st.toyY, 5, info);
        // under the bell: jump into it
        if (q === mst.bell && Math.abs(cx - q.x) < 16 && Math.abs(feet - st.toyY) < 2) { st.jumpHold = 0.35; return { jump: !CPU.last[k].jump }; }
        return { left: mv.left, right: mv.right, jump: mv.jump, down: mv.down };
      }

      /* ---- the last splat (hard; normal in some rounds) ----
         The bell decides, and a splat that lands in the last half second can't be answered (Super Paint takes half a
         second to switch on). A few seconds before the bell it picks the spot where one splat paints most that it can
         still reach, goes there with its splat charged and jumps (or drops) so the splash lands just before the bell. */
      if (st.finRoll === undefined) st.finRoll = Math.random() < sk.final;
      if (st.finRoll && M.timeLeft < 5 && !st.fin) {
        st.finT = (st.finT || 0) - dt;
        if (st.finT <= 0) {
          st.finT = 0.2;
          const F = choosePlan(st, p, o, mst, sk, M.timeLeft, true);
          if (F && M.timeLeft <= F.t + 0.6) { st.fin = F; st.run = F; }
        }
      }
      if (st.fin) {
        const F = st.fin;
        if (st.run !== F) { st.fin = null; return out; }      // done (or knocked off it)
        if (F.phase === 'go') {
          const mv = go(st, p, F.x0, F.feet, 5, info);
          if (onSpot(p, F)) F.phase = 'do';
          else return { left: mv.left, right: mv.right, jump: mv.jump, down: mv.down };
        }
        if (M.timeLeft > F.exec + 0.3) { settle(out, p, F.x0); return out; } // wait for the moment
      }

      /* ---- where to paint ---- */
      st.thinkT -= dt;
      const r0 = st.run;
      // stuck (bumping into the other player, say): no progress toward the goal for a while, so choose again
      const goal = r0 ? (r0.phase === 'run' ? r0.x1 : r0.x0) : cx;
      if (!r0 || st.progFor !== r0 || Math.abs(cx - goal) < st.progD - 4) { st.progFor = r0; st.progD = Math.abs(cx - goal); st.progT = 0; }
      st.progT += dt;
      const stuck = r0 && st.progT > (r0.phase === 'run' ? 0.6 : 1.4);
      const done = r0 && r0.phase === 'run' && (Math.abs(cx - r0.x1) < 6 || (cx - r0.x1) * r0.dir > 0);
      if (!st.fin && (!r0 || stuck || done || (st.thinkT <= 0 && r0.kind !== 'wander'))) {
        st.thinkT = sk.think * (0.7 + Math.random() * 0.6) * (sk.bell && M.timeLeft < 4 ? 0.5 : 1);
        let nr;
        // easy: now and then it just runs off somewhere, like a kid (it still paints on the way)
        if (Math.random() < sk.wander) {
          const cs = navGraph(p, NO()).cells, c = cs[Math.floor(Math.random() * cs.length)];
          if (c) nr = { kind: 'wander', x0: navCellX(c.tx), feet: navFeet(c.ty), ty: c.ty, rate: 0, phase: 'go' };
        }
        if (!nr) nr = choosePlan(st, p, o, mst, sk, M.timeLeft) || choosePlan(st, p, o, mst, sk, Infinity); // (nothing lands before the bell: keep running)
        // everything it can get at is its colour already: it strolls about and looks for you, no statue
        if (!nr) {
          const cs = navGraph(p, NO()).cells, c = cs[Math.floor(Math.random() * cs.length)];
          nr = r0 && r0.kind === 'stroll' && !stuck ? r0 : c ? { kind: 'stroll', x0: navCellX(c.tx), feet: navFeet(c.ty), ty: c.ty, rate: 0, phase: 'go' } : null;
        }
        // keep the run under way unless what is left of it is poor next to the new one
        let left = 0;
        if (r0 && r0.kind === 'run' && r0.phase === 'run' && !stuck && !done) {
          left = gainSpan(mst, k, r0.ty + 1, Math.min(cx, r0.x1), Math.max(cx, r0.x1), false, sk.steal) / (Math.abs(r0.x1 - cx) / PHYS.maxRun + 0.35);
        }
        if (nr && (!left || nr.rate > left * 1.3)) st.run = nr;
        else if (!nr) st.run = null;
      }
      const run = st.run;
      if (!run) return out;
      if (run.phase === 'go') {
        const mv = go(st, p, run.x0, run.feet, short(run) ? 3 : run.kind === 'run' ? 8 : 5, info);
        out.left = mv.left; out.right = mv.right; out.jump = mv.jump; out.down = mv.down;
        if (onSpot(p, run)) {
          if (run.kind === 'wander' || run.kind === 'stroll') { st.run = null; return out; }
          run.phase = run.kind === 'run' ? 'run' : 'do';
        }
      }
      if (run.phase === 'do') {
        // a splat plan: wait for the splat to recharge, then jump (or drop through the plank) and dive
        if (Math.abs(feet - run.feet) > 2) { st.run = null; return out; }
        settle(out, p, run.x0);
        if (canSplat && Math.abs(p.vx) < 60 && !CPU.last[k].jump && !CPU.last[k].down) {
          if (run.kind === 'jump') { out.jump = true; st.jumpHold = 0.4; } else out.down = true;
          out.left = out.right = false; st.forceDive = true; st.run = null;
        }
        return out;
      }
      if (run.phase === 'run') {
        if (Math.abs(feet - run.feet) > 2) { st.run = null; return out; } // knocked off the row
        out.left = run.dir < 0; out.right = run.dir > 0;
        // the other player right in the way: hop over
        if (navPartnerAhead(p, run.dir)) { out.jump = hopOver(st, p, run.dir, info); if (!out.jump && info.partnerCpu && k === yields()) out.left = out.right = false; }
      }
      /* ---- splats from the ground ---- */
      if (canSplat && !out.jump && !st.fin) {
        const ty = Math.floor((feet + 1) / T), dir = out.right ? 1 : out.left ? -1 : p.face;
        // your shiny paint right here: walking can't cover it, so splat it (a hop)
        const shiny = splashGain(mst, k, cx, ty, PW / 2 + K.rSmall, 0) - gainSpan(mst, k, ty, cx - PW / 2 - K.rSmall, cx + PW / 2 + K.rSmall, false);
        if (shiny >= 3) out.act = 'tap';
        else {
          // a patch worth a jump-splat: jump, then dive at the top (about 75 px on, from 109 px up)
          const lx = cx + dir * 75, apex = feet - (PHYS.jumpV * PHYS.jumpV) / (2 * PHYS.g);
          const lty = groundBelow({ x: lx - PW / 2, w: PW }, apex);
          if (lty >= 0) {
            const sp = splashHalf(mst, k, lty * T - PH - (apex - PH), cbK), gain = splashGain(mst, k, lx, lty, sp.half, sp.rows, sk.steal);
            const walk = gainSpan(mst, k, ty, Math.min(cx, lx) - 11, Math.max(cx, lx) + 11, false, sk.steal);
            if (st.jsFor !== Math.floor(G.time * 2)) { st.jsFor = Math.floor(G.time * 2); st.jsGo = Math.random() < sk.jumpSplat; }
            if (st.jsGo && gain >= (cbK ? 4 : 7) + sp.big * 2 && gain - walk >= (cbK ? 1 : 3) && !CPU.last[k].jump) { out.jump = true; st.jumpHold = 0.4; }
          }
        }
      }
      return out;
    },
  });
})();
