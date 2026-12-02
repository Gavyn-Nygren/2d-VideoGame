/* Pip & Bo - Computer partner brain for 44-4 Hydra Marsh (mode 'olympushydra', 3D, on foot). */
'use strict';

(() => {
  /* 44-4 Hydra Marsh. It always plays its best (a team level) and plays whichever job its hero has: Pip the torch, Bo
     the sword (in 1-player the person may be either). It reads the marsh plan (HYDRA_MARSH), the heads, stumps, globs
     and sweeps the way a person sees them on screen (shadows, bands, rings), never the director's plans.
     The plan, first that applies each step:
       DAZED / IN WATER  nothing to do.
       DANGER     a shadow on it that is about to land, a glob shadow, a sweep coming: get out (run away from the
                  shadow's middle, or jump the sweeping neck just before it arrives). A shadow that is still following
                  is walked out of only once it locks, so a strike lands where it was standing: on mud next to Bo.
       BO (sword) a stuck neck: go to the band. Chop when Pip can reach the stump in time (Pip near, torch lit, not
                  dazed); otherwise wait up to 2 s saying "Ready when you are!". A neck about to pull free with fewer
                  than 6 heads up is chopped anyway (a wasted stick is worse). A plated neck: wait by it for Pip.
                  A glob flying at Pip that it can reach: go to Pip's side and swing as it comes down. Ropes and vines
                  as it reaches them. Otherwise stand on mud a few steps from Pip ("Call one here!" once a part).
       PIP (torch) a fresh stump: go and hold the button on it. Plates on a stuck neck: burn them. A stuck neck: go
                  to where its stump will be and wait. Torch out: the nearest lit brazier ("My torch is out!").
                  Brambles as it reaches them, cold braziers on the way. When Bo stands on mud, nothing is warning and
                  a head is free: wave the torch ("I'll call one over!") and stand a couple of steps from Bo.
       ON THE WAY  the plank road by its middle line (jumping roots, gaps and the turtle), waiting at a bramble, a
                  rope's channel or a vine for the job that opens it, and for the partner when far ahead.
     It never stands in a shadow on purpose, never does the person's job, never finishes without the person, and stops
     helping after CPU.idleStop s with no presses from the person. Its push only changes direction when the reason
     changes (a held aim, so it never dithers). */
  const hyp = Math.hypot;
  const HM = HYDRA_MARSH;
  const OH = () => OLYHYDRA;

  function stick(p, tx, tz, slow) {
    const b = p.b3, dx = tx - b.x, dz = tz - b.z, d = hyp(dx, dz);
    if (d < 0.12) return { ax: 0, ay: 0 };
    const s = cpuNav3.stick(dx / d, dz / d, p), k = slow ? Math.min(1, d / 1.2) : 1;
    return { ax: s.ax * k, ay: s.ay * k };
  }
  // a point pulled inside an arena's floor (so it never walks off into the water chasing something)
  function inFloor(A, x, z, pad = 0.6) {
    const F = A.floor; let dx = x - F.x, dz = z - F.z, d = hyp(dx, dz) || 1;
    const r1 = F.r - pad, r0 = (F.r0 || 0) + pad;
    if (d > r1) { x = F.x + dx / d * r1; z = F.z + dz / d * r1; }
    if (F.r0 && d < r0) { x = F.x + dx / d * r0; z = F.z + dz / d * r0; }
    return [x, z];
  }

  /* ---------- danger: shadows, globs, sweeps ---------- */
  function danger(st, p, mst) {
    const b = p.b3, S = OH().S;
    for (const hd of mst.heads) {
      if (hd.state === 'lock' || hd.state === 'strike' || (hd.state === 'warn' && hd.t > (hd.slow ? S.WARN_SCOUT : S.WARN) - 0.25)) {
        const d = hyp(b.x - hd.sx, b.z - hd.sz);
        if (d < S.HIT_R + 0.75) return { run: [b.x - hd.sx, b.z - hd.sz], d };
      }
      if ((hd.state === 'lay' || hd.state === 'sweep') && hd.sweep) {
        const sw = hd.sweep, d = hyp(b.x - sw.cx, b.z - sw.cz);
        if (d > sw.r0 && d < sw.r1) {
          const ha = Math.atan2(b.x - sw.cx, b.z - sw.cz), a = hd.state === 'sweep' ? sw.prev : sw.a0;
          const dir = Math.sign(sw.a1 - sw.a0), ahead = (ha - a) * dir;
          if (hd.state === 'sweep' && ahead > -0.05 && ahead < 0.42) return { jump: true };
        }
      }
    }
    for (const gl of mst.globs) {
      if (gl.done) continue;
      const d = hyp(b.x - gl.tx, b.z - gl.tz);
      if (d < S.GLOB_R + 0.7 && gl.t > S.GLOB_T - 0.9) return { run: [b.x - gl.tx, b.z - gl.tz], d };
    }
    return null;
  }

  /* ---------- the road (part 0) ---------- */
  const cutAt = s => HM.cuts.find(c => s > c.s0 - 0.01 && s < c.s1 + 0.01);
  function roadStep(st, p, o, mst, out) {
    const b = p.b3, me = p.id, near = HM.roadNear(b.x, b.z), on = near.s;
    const ob = o.b3, on2 = HM.roadNear(ob.x, ob.z), os = on2.d < 3 ? on2.s : (ob.z < -73 ? 999 : -1);
    let goal = on + 2.4;
    // what stops the way ahead (the first not yet done)
    const blocks = [];
    for (const f of HM.feat.brambles) if (!mst.burned[f.id]) blocks.push({ s: f.s, k: 'bramble', f });
    for (const f of HM.feat.vines) if (!mst.cut[f.id]) blocks.push({ s: f.s, k: 'vine', f });
    for (const c of HM.cuts) if (c.kind === 'channel') { const br = mst.solids.find(q => q.bridge === c.id); if (br && br.ghost) blocks.push({ s: c.s0, k: 'chan', c, rope: HM.feat.ropes.find(f => f.cut === c.id) }); }
    blocks.sort((a, b2) => a.s - b2.s);
    const nb = blocks.find(x => x.s > on - 0.5);
    if (nb) goal = Math.min(goal, nb.s - (nb.k === 'chan' ? 0.9 : 1.0));
    // a cold brazier on the way: Pip lights it
    if (me === 0) for (const f of HM.feat.braziers) if (!f.cover && !f.temple && !mst.braz[f.id].lit && mst.torch && Math.abs(f.s - on) < 3.5) { const [qx, qz] = HM.beside(f.s, -1.7); Object.assign(out, stick(p, qx, qz)); return out; }
    // the torch is out on the road: back to the nearest lit brazier
    if (me === 0 && !mst.torch) { const f = nearestLit(mst, b); if (f) { Object.assign(out, f.s != null ? backTo(p, on, f) : stick(p, f.x, f.z)); cpuSay(p, 'My torch is out!'); return out; } }
    // the job at the block
    if (nb && nb.s - on < 2.4) {
      if (nb.k === 'bramble' && me === 0) { const [tx, tz] = HM.beside(nb.s - 1.1, 0); Object.assign(out, stick(p, tx, tz, true)); out.act = hyp(b.x - tx, b.z - tz) < 0.8; return out; }
      if (nb.k === 'vine' && me === 1) { const [tx, tz] = HM.beside(nb.s - 1.0, 0); Object.assign(out, stick(p, tx, tz, true)); if (hyp(b.x - tx, b.z - tz) < 0.7) out.act = 'tap'; return out; }
      if (nb.k === 'chan' && me === 1 && nb.rope && !blocksBefore(blocks, nb, mst)) {
        const f = nb.rope, [tx, tz] = [f.x + (HM.roadAt(f.s).x - f.x) * 0.45, f.z + (HM.roadAt(f.s).z - f.z) * 0.45];
        Object.assign(out, stick(p, tx, tz, true)); if (hyp(b.x - f.x, b.z - f.z) < HM.REACH.cut - 0.2) out.act = 'tap'; return out;
      }
      if (nb.k === 'bramble' && me === 1) cpuSay(p, 'Burn it!');
      if ((nb.k === 'vine' || nb.k === 'chan') && me === 0) cpuSay(p, nb.k === 'vine' ? 'Cut the vines!' : 'Cut the rope!');
    }
    // the partner far behind: wait (a person may dawdle; never run off alone)
    // (never at the lip of a gap or the turtle: wait a step back from it, and no jump while waiting)
    let waiting = false;
    if (os >= 0 && on - os > 5 && on > 3 && !cutAt(on)) {
      waiting = true; goal = Math.min(goal, on);
      for (const c of HM.cuts) if (c.kind !== 'channel' && c.s0 > on - 0.2 && c.s0 < on + 1.2) goal = Math.min(goal, c.s0 - 0.9);
    }
    // off to the side (a brazier's bank): back onto the middle of the road first, then on along it
    const t = HM.roadAt(Math.min(goal, near.d > 0.9 ? on + 0.8 : goal, HM.roadLen + 4)), past = goal > HM.roadLen;
    const tx = past ? HM.CLEAR.x : t.x, tz = past ? HM.CLEAR.z + 3 : t.z;
    Object.assign(out, stick(p, tx, tz, goal <= on + 0.2));
    // jumps: roots, gaps, and onto and off the turtle
    if (waiting) return out;
    const ahead = s => s > on && s < on + 0.75;
    for (const f of HM.feat.roots) if (ahead(f.s - 0.35)) out.jump = true;
    for (const c of HM.cuts) {
      if (c.kind === 'gap' && ahead(c.s0 - 0.25)) out.jump = true;
      if (c.kind === 'turtle') { const m = (c.s0 + c.s1) / 2; if (ahead(c.s0 - 0.3) || (on > m - 0.5 && on < m + 0.6 && on + 0.5 > m + 0.5)) out.jump = true; }
    }
    if (cutAt(on) && cutAt(on).kind === 'gap') out.jump = true;
    // held at the lip of a gap or the turtle by a teeter while the way goes on: jump it
    if (b.teeter > 0 && b.ground && goal > on + 0.3 && HM.cuts.some(c => c.kind !== 'channel' && c.s0 - on > -0.3 && c.s0 - on < 1.2)) out.jump = true;
    return out;
  }
  // along the road to a brazier beside it (either way), jumping roots and gaps on the way, then a step from its bowl
  function backTo(p, on, f) {
    const r = HM.roadAt(f.s), vx = f.x - r.x, vz = f.z - r.z, vl = hyp(vx, vz) || 1, k = Math.max(0, vl - 1.0) / vl;
    if (Math.abs(f.s - on) < 1.2) return stick(p, r.x + vx * k, r.z + vz * k, true);
    const dir = Math.sign(f.s - on), t = HM.roadAt(on + dir * Math.min(2.4, Math.abs(f.s - on))), out = stick(p, t.x, t.z);
    const inWay = s2 => (s2 - on) * dir > 0 && (s2 - on) * dir < 0.75;
    for (const q of HM.feat.roots) if (inWay(q.s - dir * 0.35)) out.jump = true;
    for (const c of HM.cuts) {
      if (c.kind === 'gap' && inWay(dir > 0 ? c.s0 - 0.25 : c.s1 + 0.25)) out.jump = true;
      if (c.kind === 'turtle') { const m = (c.s0 + c.s1) / 2; if (inWay(dir > 0 ? c.s0 - 0.3 : c.s1 + 0.3) || ((on - m) * dir > 0 && (on - m) * dir < 0.6)) out.jump = true; }
    }
    if (cutAt(on) && cutAt(on).kind === 'gap') out.jump = true;
    return out;
  }
  function blocksBefore(blocks, nb, mst) { return blocks.some(x => x !== nb && x.s < nb.s && x.k === 'bramble' && !mst.burned[x.f.id]); }
  function nearestLit(mst, b) {
    let best = null, bd = 1e9;
    for (const f of HM.feat.braziers) { if (!mst.braz[f.id].lit) continue; const d = hyp(f.x - b.x, f.z - b.z); if (d < bd) { bd = d; best = f; } }
    return best;
  }

  /* ---------- the fight (an arena) ---------- */
  // where Bo stands to chop: beside the neck on the side away from Pip, else the other side, else a step toward the
  // head; always a spot on the floor still in reach of the band (a neck stuck near the body has its band close to the
  // body, where the floor's own edge would otherwise push Bo out of reach)
  function chopSpot(A, h, cx, cz, b, ob) {
    const nx = h.rx - cx, nz = h.rz - cz, nl = hyp(nx, nz) || 1, ux = nx / nl, uz = nz / nl, R = HM.REACH.chop - 0.4;
    const sides = [[uz, -ux], [-uz, ux]].sort((a, c) => hyp(ob.x - (cx + c[0]), ob.z - (cz + c[1])) - hyp(ob.x - (cx + a[0]), ob.z - (cz + a[1])));
    const dirs = [...sides, [sides[0][0] - ux, sides[0][1] - uz], [sides[1][0] - ux, sides[1][1] - uz], [-ux, -uz]];
    for (const [dx, dz] of dirs) {
      const l = hyp(dx, dz) || 1, [tx, tz] = inFloor(A, cx + dx / l * 0.9, cz + dz / l * 0.9, 0.45);
      if (hyp(tx - cx, tz - cz) < R) return [tx, tz];
    }
    return inFloor(A, cx - ux * 0.9, cz - uz * 0.9, 0.4);
  }
  function fightStep(st, p, o, mst, A, out, info) {
    const b = p.b3, me = p.id, ob = o.b3, S = OH().S, R = HM.REACH;
    const stuck = mst.heads.filter(h => h.state === 'stuck');
    const fresh = mst.stumps.filter(s => s.state === 'fresh').sort((a, c) => (c.active - a.active));
    const go = (x, z, slow, pad) => { const [tx, tz] = inFloor(A, x, z, pad); Object.assign(out, stick(p, tx, tz, slow)); return [tx, tz]; };
    if (me === 1) {
      // BO: a stuck neck (the one the person stands by, or the nearest)
      const pick = stuck.slice().sort((a, c) => score(a) - score(c))[0];
      function score(h) { const [cx, cz] = OH().bandAt(h); return hyp(ob.x - cx, ob.z - cz) * 1.5 + hyp(b.x - cx, b.z - cz); }
      if (pick) {
        const [cx, cz] = OH().bandAt(pick), d = hyp(b.x - cx, b.z - cz);
        // stand beside the neck (not under it), on the side away from where Pip waits, facing the band
        const [bx, bz] = chopSpot(A, pick, cx, cz, b, ob);
        if (pick.plates) { go(bx, bz, true, 0.45); cpuSay(p, 'Burn the plates!'); return out; }
        go(bx, bz, true, 0.45);
        if (d < R.chop - 0.25) {
          const sx = cx + (pick.rx - cx) * 0.1, sz = cz + (pick.rz - cz) * 0.1;
          const pipNear = hyp(ob.x - sx, ob.z - sz) < 3.2 && mst.torch && mst.hero[0].daze <= 0 && mst.hero[0].water <= 0;
          const lim = pick.slow ? S.STUCK_SCOUT : mst.help ? S.STUCK_HELP : S.STUCK, left = lim - pick.t;
          const busyStump = mst.stumps.some(s => s.state === 'fresh');
          st.waitT = st.waitFor === pick.id ? st.waitT + 1 / 120 : 0; st.waitFor = pick.id;
          if ((pipNear && !busyStump) || (left < 0.5 && OH().live(mst) < S.MAX_HEADS) || st.waitT > 2.2) out.act = 'tap';
          else cpuSay(p, 'Ready when you are!');
        }
        return out;
      }
      // a glob flying at Pip: get to Pip's side and swing as it comes down
      const gl = mst.globs.find(g => !g.done && g.tgt === 0);
      if (gl) {
        go(ob.x + (gl.tx - ob.x) * 0.5, ob.z + (gl.tz - ob.z) * 0.5);
        if (hyp(b.x - gl.x, b.y + 0.7 - gl.y, b.z - gl.z) < R.glob - 0.2) out.act = 'tap';
        return out;
      }
      // stand on mud a few steps from Pip (where a called head can come down)
      const want = mudNear(mst, A, ob.x, ob.z, 2.6, me);
      go(want[0], want[1], true);
      if (!st.saidCall) { st.saidCall = mst.part + 1; cpuSay(p, 'Call one here!'); } else if (st.saidCall !== mst.part + 1) st.saidCall = 0;
      return out;
    }
    // PIP: a fresh stump first (the one whose seconds run)
    if (!mst.torch) { const f = nearestLit(mst, b); if (f) { Object.assign(out, stick(p, f.x, f.z)); cpuSay(p, 'My torch is out!'); return out; } }
    const sp = fresh[0];
    if (sp) { const [tx, tz] = go(sp.x, sp.z, true); out.act = hyp(b.x - sp.x, b.z - sp.z) < R.sear - 0.3; void tx; void tz; return out; }
    const plated = stuck.find(h => h.plates);
    if (plated) { const [cx, cz] = OH().bandAt(plated); go(cx, cz, true); out.act = hyp(b.x - cx, b.z - cz) < R.burn - 0.35; return out; }
    if (stuck.length) {
      // wait where the stump will whip back to (beside the band, toward the body)
      const h = stuck.slice().sort((a, c) => hyp(ob.x - a.hx, ob.z - a.hz) - hyp(ob.x - c.hx, ob.z - c.hz))[0];
      const [cx, cz] = OH().bandAt(h), dx = h.rx - cx, dz = h.rz - cz, d = hyp(dx, dz) || 1;
      go(cx + dx / d * 0.5 - dz / d * 1.1, cz + dz / d * 0.5 + dx / d * 1.1, true);
      return out;
    }
    // call a head: Bo on mud, nothing warning, a free head; stand a couple of steps from Bo
    const want = mudNear(mst, A, ob.x, ob.z, 2.4, me);
    go(want[0], want[1], true);
    const warning = mst.heads.some(h => OH().attacking(h) || h.state === 'strike' || h.state === 'look');
    const free = mst.heads.some(h => h.state === 'idle' && !h.lured);
    const boMud = OH().kindAt(mst, ob.x, ob.z) === 'mud', meMud = OH().kindAt(mst, b.x, b.z) === 'mud';
    st.callT = (st.callT || 0) - 1 / 120;
    if (!warning && free && boMud && meMud && st.callT <= 0 && hyp(b.x - want[0], b.z - want[1]) < 1.2 && mst.hero[0].wave <= 0) { out.act = 'tap'; st.callT = 3.5; cpuSay(p, "I'll call one over!"); }
    void info;
    return out;
  }
  // a mud spot about r from (x, z), on my own side of it (so the two never stand in each other's shadow)
  function mudNear(mst, A, x, z, r, me) {
    const F = A.floor;
    let best = null, bd = 1e9;
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
      const [qx, qz] = inFloor(A, px, pz, 1.0);
      if (OH().kindAt(mst, qx, qz) !== 'mud') continue;
      const d = hyp(qx - G.players[me].b3.x, qz - G.players[me].b3.z) + hyp(qx - F.x, qz - F.z) * 0.15;
      if (d < bd) { bd = d; best = [qx, qz]; }
    }
    return best || inFloor(A, x, z, 1);
  }

  /* ---------- between the arenas: the stones to the temple, the temple's braziers ---------- */
  function pathStep(st, p, o, mst, out) {
    const b = p.b3, me = p.id, T = HM.TEMPLE;
    // over the risen stones to the porch (also once the temple part has begun, while this hero is still out on them:
    // the partner may have stepped in first, and the braziers lie across the water from the stones)
    if (mst.ev.rise != null && (mst.part === 0 || hyp(b.x - T.x, b.z - T.z) > T.r + 0.5)) {
      const pts = [[6.4, -91], ...HM.rise, [14, -112]];
      let i = st.stone || 0;
      while (i < pts.length - 1 && hyp(b.x - pts[i][0], b.z - pts[i][1]) < 1.1) i++;
      st.stone = i;
      if (mst.stoneRise < 1 && i > 1) return out;
      Object.assign(out, stick(p, pts[i][0], pts[i][1]));
      return out;
    }
    if (mst.part === 1 && !mst.fired.templeRise) {
      // Pip lights the four braziers, nearest first; Bo keeps near Pip
      if (me === 0) {
        let best = null, bd = 1e9;
        for (const f of HM.feat.braziers) if (f.temple && !f.cover && !mst.braz[f.id].lit) { const d = hyp(f.x - b.x, f.z - b.z); if (d < bd) { bd = d; best = f; } }
        if (best) { const dx = T.x - best.x, dz = T.z - best.z, d = hyp(dx, dz); Object.assign(out, stick(p, best.x + dx / d * 0.5, best.z + dz / d * 0.5)); return out; }
      } else { const ob = o.b3; Object.assign(out, stick(p, ob.x + (T.x - ob.x) * 0.15, ob.z + (T.z - ob.z) * 0.15 + 1.2, true)); return out; }
      Object.assign(out, stick(p, T.x, T.z + 6));
      return out;
    }
    Object.assign(out, stick(p, T.x, T.z + 6, true));
    return out;
  }

  cpuBrain('olympushydra', {
    reset(st) { st.stone = 0; st.waitT = 0; },
    think(st, p, o, dt, info) {
      const mst = info.mst, out = {};
      if (!mst || !mst.hero || mst.phase !== 'play') return out;
      const me = p.id, h = mst.hero[me];
      if (h.daze > 0 || h.water > 0) return out;
      const dg = danger(st, p, mst);
      if (dg && dg.jump) { out.jump = true; }
      // the fight, the way between, or the road
      const A = mst.arena ? HM.arenas[mst.arena] : null;
      const b = p.b3;
      if (A && hyp(b.x - A.floor.x, b.z - A.floor.z) < A.floor.r + 2.5) fightStep(st, p, o, mst, A, out, info);
      else if (mst.part >= 1 || mst.ev.rise != null) pathStep(st, p, o, mst, out);
      else if (b.z < -73.5 || hyp(b.x - HM.CLEAR.x, b.z - HM.CLEAR.z) < HM.CLEAR.r) Object.assign(out, stick(p, HM.CLEAR.x + (me ? 2 : -2), HM.CLEAR.z + 3));
      else roadStep(st, p, o, mst, out);
      // danger beats everything (a held burn is let go: a bite costs more than a restart)
      if (dg && dg.run) {
        let [rx, rz] = dg.run, d = hyp(rx, rz);
        // dead centre of a shadow (it followed this hero): run toward the middle of the floor, a little sideways
        if (d < 0.05) { if (A) { rx = A.floor.x - b.x + (me ? 1.5 : -1.5); rz = A.floor.z - b.z; } else { rx = 1; rz = 0; } d = hyp(rx, rz) || 1; }
        let tx = b.x + rx / d * 2, tz = b.z + rz / d * 2;
        if (A) [tx, tz] = inFloor(A, tx, tz, 0.8);
        Object.assign(out, stick(p, tx, tz)); out.act = false;
      }
      return out;
    },
  });
})();
