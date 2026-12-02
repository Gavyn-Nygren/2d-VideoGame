/* Pip & Bo - Level 44-4 Hydra Marsh (team, World 44 Mount Olympus, 3D, on foot). The world's last level. */
'use strict';

/* ===== 44-4 Hydra Marsh (mode 'olympushydra', team, view3d, one continuous fight) =====
   At the foot of Mount Olympus lies the Marsh of Lerna, and the hydra in it has been eating the road. Bo carries the
   SWORD and Pip the TORCH, the whole level (never swapped). The one rule:
     1. a head STRIKES at a hero and gets STUCK in the mud (on stone, planks or the turtle it bounces off)
     2. BO CHOPS it off (the action, next to a stuck neck)
     3. PIP SEARS the stump within S.STUMP s (hold the action S.SEAR s next to it): sealed for good
     4. too late, and TWO HEADS grow back (one, when S.MAX_HEADS are already up)
   Bo's swing also cuts ropes and vines (pale bands) and slime globs in the air. Pip's hold also burns brambles (orange
   bands) and a shell head's plates; anywhere else Pip's press waves the torch overhead and CALLS the nearest free head,
   whose next strike is aimed at Pip (its eyes turn orange). Walking into a cold brazier with a lit torch lights it;
   walking into a lit one with a dead torch relights the torch. A slime glob, or being knocked into open water, puts
   the torch out (a slip into the water on your own does not: Pip holds it up).
   A hero who is bitten, swept or splashed is flung a short way and DAZED for S.DAZE s. There is no health and no way to
   lose. Falling into open water puts a hero back on the last safe ground.
   Every head follows the same routine (see headStep): looks, warns (a shadow follows the hero, slower than a run),
   locks, strikes, sticks (mud only), is chopped, then sealed or grown. The director (arenaStep) keeps it fair: at most
   two heads warning at once, never two shadows on one hero, strikes 0.8 s apart, never a dazed hero or one just up,
   at most S.MAX_HEADS live heads, and only one stump's timer running at a time.
   Gold help (announced): live heads at 5 or 6 for 45 s, three stumps in a row grown back, or a part going on twice its
   target time: the stump time becomes S.STUMP_HELP, heads stay stuck longer, the hydra strikes more slowly and a gold
   ring shows Pip where to stand. Off again when the live heads are back to 3 or fewer.
   Steady feet (announced): after S.GUARD_FALLS slips into the water of their own, the edges hold that hero at the lip
   for the rest of the level (MOVER3 guard); a jump still goes.
   Parts (HYDRA_MARSH.parts) are places, never cards: the reed path and the scout head's clearing, the sunken temple,
   (the causeway and the heart of the marsh: after the look gate). State lives in G.mst; the rules never read the
   renderer (K3D.noRender plays the same). Names are prefixed olympushydra. */

const OLYHYDRA = (function () {
  const HM = HYDRA_MARSH;
  const S = {
    WALK: 0.66, MUD: 0.56, WATER_T: 0.7, GUARD_FALLS: 2, DAZE: 2.0, UP_SAFE: 1.0, FLING: 5.2, FLING_UP: 5.5,
    LOOK: 0.6, WARN: 1.2, WARN_SCOUT: 2.0, LOCK: 0.3, STRIKE: 0.2, STUCK: 3.5, STUCK_SCOUT: 6, STUCK_SHELL: 5, STUCK_HELP: 5,
    BOUNCE: 0.7, PULL: 0.7, STUMP: 5, STUMP_HELP: 8, SEAR: 0.8, BURN: 0.8, PLATES: 0.8, GROW: 2.0, SEAL_SINK: 3.0,
    SHADOW_V: 2.3, SHADOW_V_HELP: 1.7, HIT_R: 0.95, STAGGER: 0.8, MAX_WARN: 2, MAX_HEADS: 6,
    COOL: [2.2, 3.6], COOL_HELP: 1.5, SWING: 0.3, WAVE: 0.7, LAY: 1.2, SWEEP_T: 0.85, GLOB_T: 1.5, GLOB_R: 0.8,
    GLOB_SLOW: 3, GLOB_SLOW_K: 0.55, HELP_LIVE_T: 45, HELP_GROWN: 3, OPEN_T: 12, RISE_T: 2.4,
  };
  const CO = { S, HM };
  const hyp = Math.hypot;
  const WALLS = { bramble: 1, vine: 1, column: 1, post: 1, brazier: 1, body: 1, rail: 1, roots: 0 };

  /* ---------- ground ---------- */
  function kindAt(st, x, z) {
    let best = -Infinity, kind = 'water';
    for (const s of st.solids) {
      if (s.ghost || WALLS[s.kind]) continue;
      const [lx, lz] = MOVER3.local(s, x, z);
      if (Math.abs(lx) > s.w / 2 || Math.abs(lz) > s.d / 2) continue;
      if (s.y1 > best) { best = s.y1; kind = s.kind === 'roots' ? 'mud' : s.kind; }
    }
    return kind;
  }
  CO.kindAt = kindAt;
  const solidOf = (st, id) => st.solids.find(s => s.id === id);

  /* ---------- a fresh level ---------- */
  function fresh(st, from) {
    Object.assign(st, {
      t: 0, phase: 'play', phaseT: 0, part: 0, partT: 0, partStartT: 0, arena: null, rng: 9157, fx: [], fxSeq: 0, fired: {}, words: [], taught: {},
      hero: [0, 1].map(k => ({ daze: 0, safe: 0, swing: 0, swingHit: null, hold: 0, holdTgt: null, wave: 0, slow: 0, water: 0, lastSafe: null, safeT: 0, fling: false, mud: 0, bites: 0, idle: 0, falls: 0 })),
      torch: true, braz: {}, burned: {}, cut: {}, heads: [], stumps: [], sweeps: [], globs: [], nextAtk: 0, lastTgt: 1, headN: 0,
      sealed: 0, grown: 0, grownRun: 0, bitten: 0, globsCut: 0, called: 0, grownByPart: [0, 0, 0, 0], help: false, helpT: -99, helpN: 0, liveHighT: 0,
      ev: {}, finished: false, endT: 0, stoneRise: 0, templeLit: 0,
    });
    st.solids = HM.solids();
    st.w = MOVER3.world(st.solids);
    for (const b of HM.feat.braziers) st.braz[b.id] = { lit: !!b.lit, t: -9 };
    const P = HM.parts[0];
    G.players.forEach((p, k) => { const [x, z] = P.start[k]; MOVER3.spawn(p, x, HM.PLANK, z); p.b3.heading = Math.PI; });
    // the opening (no control): skippable after the first time (any press)
    st.phase = 'open'; st.seen = !!store.get('olympushydra:seen');
    if (from > 0) startAt(st, from);
  }
  // restart at a part's checkpoint (the pause card and the tools)
  function startAt(st, part) {
    st.phase = 'play'; st.phaseT = 0;
    if (part >= 1) {
      // everything before the temple is done
      for (const f of HM.feat.brambles) burnDone(st, f.id, true);
      for (const f of HM.feat.vines) cutDone(st, f.id, true);
      for (const f of HM.feat.ropes) cutDone(st, f.id, true);
      for (const b of HM.feat.braziers) if (!b.temple) st.braz[b.id].lit = true;
      st.ev.scoutDone = -99; st.ev.rise = -99; st.stoneRise = 1;
      for (const s of st.solids) if (s.rise != null) s.ghost = false;
      st.fired.scout = true;
    }
    setPart(st, part);
    const P = HM.parts[part];
    G.players.forEach((p, k) => { const [x, z] = P.start[k]; MOVER3.spawn(p, x, MOVER3.floorAt(st.w, x, z, 5), z); p.b3.heading = Math.PI; });
  }
  function setPart(st, n) {
    if (st.part === n && st.partStartT) return;
    st.part = n; st.partStartT = st.t; st.partT = 0;
    st.fx.push({ k: 'part', n, t: st.t });
  }
  const rnd = st => { st.rng = (st.rng * 16807) % 2147483647; return st.rng / 2147483647; };
  CO.fresh = fresh; CO.startAt = startAt; CO.rnd = rnd;

  /* ---------- words by the heroes (the lesson lines) ---------- */
  // a lesson word over hero k; it goes when its time is up, or as soon as until(st) says the job is done
  function word(st, k, text, what, dur, until) {
    st.words = st.words.filter(w => w.k !== k);
    st.words.push({ k, text, what, t: st.t, dur: dur || 4.5, until });
  }
  // a button picture beside a word only the first three times each action comes up
  function teach(st, key) { st.taught[key] = (st.taught[key] || 0) + 1; return st.taught[key] <= 3; }
  CO.word = word;

  /* ---------- the heroes ---------- */
  const dazed = (st, k) => st.hero[k].daze > 0;
  const canAct = (st, k) => st.hero[k].daze <= 0 && st.hero[k].water <= 0 && st.phase === 'play';
  function fling(st, k, fromX, fromZ, why, dir) {
    const p = G.players[k], b = p.b3, h = st.hero[k];
    if (h.daze > 0 || h.water > 0) return false;
    let dx = b.x - fromX, dz = b.z - fromZ, d = hyp(dx, dz);
    if (dir) { dx = dir[0]; dz = dir[1]; d = hyp(dx, dz); }
    if (d < 1e-3) { dx = 0; dz = 1; d = 1; }
    b.vx = dx / d * S.FLING; b.vz = dz / d * S.FLING; b.vy = S.FLING_UP; b.ground = false; b.teeter = 0;
    h.daze = S.DAZE; h.fling = true; h.hold = 0; h.holdTgt = null; h.swing = 0;
    st.bitten++; h.bites++;
    st.fx.push({ k: 'bite', who: k, why, x: b.x, z: b.z, t: st.t });
    Sfx.play(why === 'sweep' ? 'olympushydraSweep' : 'olympushydraStrike');
    if (typeof rumble === 'function') rumble(k, 0.5, 0.7, 240);
    // a hero flung into the water: Pip's flame goes out when they land in it (heroStep)
    return true;
  }
  CO.fling = fling;
  function torchOut(st, why) {
    if (!st.torch) return;
    st.torch = false; st.fx.push({ k: 'torchOut', why, t: st.t });
    Sfx.play('olympushydraTorchOut');
    const h = st.hero[0]; h.hold = 0; h.holdTgt = null;
  }
  function heroStep(st, dt) {
    const ps = G.players;
    for (const p of ps) {
      const k = p.id, b = p.b3, h = st.hero[k];
      h.safe = Math.max(0, h.safe - dt); h.swing = Math.max(0, h.swing - dt); h.wave = Math.max(0, h.wave - dt); h.slow = Math.max(0, h.slow - dt);
      // in the water: bob for a moment, then back on the last safe ground
      if (h.water > 0) {
        h.water -= dt; p.pendingJump = false; p.pendingAct = false;
        if (h.water <= 0) {
          const st0 = HM.parts[st.part].start[k], at = h.lastSafe || [st0[0], 0.2, st0[1]];
          MOVER3.spawn(p, at[0], at[1], at[2]);
          h.safe = S.UP_SAFE; st.fx.push({ k: 'outOfWater', who: k, t: st.t });
        }
        continue;
      }
      if (h.daze > 0) {
        p.pendingJump = false; p.pendingAct = false;
        // flying, then sitting in the mud
        MOVER3.step(p, st.w, dt, { dir: { x: 0, z: 0, s: 0 }, jump: false, teeter: false });
        if (h.fling && b.ground) { h.fling = false; b.vx *= 0.2; b.vz *= 0.2; st.fx.push({ k: 'skid', who: k, x: b.x, z: b.z, t: st.t }); }
        if (!h.fling) { b.vx *= Math.pow(0.02, dt); b.vz *= Math.pow(0.02, dt); h.daze -= dt; if (h.daze <= 0) { h.daze = 0; h.safe = S.UP_SAFE; } }
      } else {
        const d = K3D.moveDir(p);
        const busy = k === 0 ? h.hold > 0 : h.swing > S.SWING * 0.5;
        const kind = b.ground && b.on ? b.on.kind : 'plank';
        let speed = kind === 'mud' ? S.MUD : S.WALK;
        if (h.slow > 0) speed *= S.GLOB_SLOW_K;
        MOVER3.step(p, st.w, dt, { speed, dir: busy ? { x: 0, z: 0, s: 0 } : d, jump: !busy, teeter: true, guard: h.falls >= S.GUARD_FALLS });
        if (b.ground && b.on && b.on.kind === 'mud' && Math.hypot(b.vx, b.vz) > 0.5) h.mud = Math.min(1, h.mud + dt * 0.004);
      }
      // ground: the last safe spot (to come back to from the water), and the water itself
      if (b.ground && b.on && b.on.kind !== 'water' && h.daze <= 0 && b.teeter <= 0) {
        h.safeT += dt;
        if (h.safeT > 0.25) { h.safeT = 0; h.lastSafe = [b.x, b.y + 0.05, b.z]; }
      }
      if (b.ground && b.on && b.on.kind === 'water') {
        // knocked in by the hydra: the flame goes out. A missed jump or a step off the edge: Pip holds the torch up
        // out of the water and keeps it (so a slip on the road never means a long walk back to a brazier)
        const knocked = h.fling;
        h.water = S.WATER_T; h.daze = 0; h.fling = false; h.hold = 0; h.holdTgt = null;
        st.fx.push({ k: 'splash', who: k, x: b.x, z: b.z, t: st.t, held: k === 0 && !knocked && st.torch }); Sfx.play('olympushydraSplash');
        if (k === 0 && knocked) torchOut(st, 'water');
        // catch-up help: after S.GUARD_FALLS slips of their own, edges hold that hero at the lip (a jump still goes)
        if (!knocked && ++h.falls === S.GUARD_FALLS) word(st, k, 'Steady feet: the edges hold you now', null, 3.5);
      }
    }
    MOVER3.separate(ps[0].b3, ps[1].b3);
  }

  /* ---------- Bo: the sword ---------- */
  function boStep(st) {
    const p = G.players[1], b = p.b3, h = st.hero[1];
    if (!p.pendingAct) return;
    p.pendingAct = false;
    if (!canAct(st, 1) || h.swing > 0.05) return;
    h.swing = S.SWING; h.swingHit = null;
    const R = HM.REACH;
    // a stuck neck (plates off), the nearest first
    let best = null, bd = 1e9;
    for (const hd of st.heads) {
      if (hd.state !== 'stuck') continue;
      const [cx, cz] = bandAt(hd), d = hyp(b.x - cx, b.z - cz);
      if (d < R.chop && d < bd) { bd = d; best = hd; }
    }
    if (best) {
      if (best.plates) { h.swingHit = 'clang'; Sfx.play('olympushydraClang'); st.fx.push({ k: 'clang', x: best.hx, z: best.hz, t: st.t }); return; }
      chop(st, best); h.swingHit = 'chop'; return;
    }
    // a glob in the air
    for (const gl of st.globs) {
      if (gl.done) continue;
      if (hyp(b.x - gl.x, b.y + 0.7 - gl.y, b.z - gl.z) < R.glob) { gl.done = 'cut'; st.globsCut++; h.swingHit = 'glob'; st.fx.push({ k: 'globCut', x: gl.x, y: gl.y, z: gl.z, t: st.t }); Sfx.play('olympushydraGlobCut'); return; }
    }
    // a rope or a vine
    for (const f of HM.feat.ropes) if (!st.cut[f.id] && hyp(b.x - f.x, b.z - f.z) < R.cut) { cutDone(st, f.id); h.swingHit = 'rope'; return; }
    for (const f of HM.feat.vines) if (!st.cut[f.id] && nearWall(st, f, b, R.cut)) { cutDone(st, f.id); h.swingHit = 'vine'; return; }
    // a free neck nearby: the blade clangs off its scales
    for (const hd of st.heads) if (hd.state !== 'dead' && hd.hy < 2.2 && hyp(b.x - hd.hx, b.z - hd.hz) < 1.8) { h.swingHit = 'clang'; Sfx.play('olympushydraClang'); return; }
    Sfx.play('olympushydraSwing');
  }
  // near a wall across the road: within reach of its middle line
  function nearWall(st, f, b, r) {
    const s = solidOf(st, f.id); if (!s) return false;
    const [lx, lz] = MOVER3.local(s, b.x, b.z);
    return Math.abs(lx) < s.w / 2 + 0.2 && Math.abs(lz) < s.d / 2 + r;
  }
  function cutDone(st, id, quiet) {
    if (st.cut[id]) return;
    st.cut[id] = st.t;
    const s = solidOf(st, id); if (s && s.kind === 'vine') s.ghost = true;
    const rope = HM.feat.ropes.find(f => f.id === id);
    if (rope) { const br = st.solids.find(q => q.bridge === rope.cut); if (br) br.ghost = false; }
    if (!quiet) { st.fx.push({ k: 'cut', id, t: st.t }); Sfx.play('olympushydraRopeCut'); if (rope) Sfx.play('olympushydraBridgeDrop'); }
  }
  CO.cutDone = cutDone;

  /* ---------- Pip: the torch ---------- */
  function pipStep(st, dt) {
    const p = G.players[0], b = p.b3, h = st.hero[0], R = HM.REACH;
    const held = !!(p.input && p.input.act);
    const pressed = p.pendingAct; p.pendingAct = false;
    // braziers: walking into one lights it (or the torch)
    for (const f of HM.feat.braziers) {
      const B = st.braz[f.id];
      if (hyp(b.x - f.x, b.z - f.z) > R.brazier + 0.31) continue;
      if (st.torch && !B.lit && !B.rained) { B.lit = true; B.t = st.t; st.fx.push({ k: 'brazier', id: f.id, t: st.t }); Sfx.play('olympushydraBrazierLight'); }
      else if (!st.torch && B.lit) { st.torch = true; st.fx.push({ k: 'relight', t: st.t }); Sfx.play('olympushydraTorchRelight'); }
    }
    if (!canAct(st, 0)) { h.hold = 0; h.holdTgt = null; return; }
    if (!held) { h.hold = 0; h.holdTgt = null; }
    if (held && st.torch) {
      // keep working the same thing while it is still in reach; else find one
      let tg = h.holdTgt;
      if (tg && !stillThere(st, tg, b)) tg = null;
      if (!tg) tg = pipTarget(st, b);
      if (tg !== h.holdTgt) { h.hold = 0; h.holdTgt = tg; }
      if (tg) {
        h.hold += dt;
        if (h.hold === dt) Sfx.play(tg.k === 'stump' ? 'olympushydraSearHold' : 'olympushydraBurn');
        const need = tg.k === 'stump' ? S.SEAR : tg.k === 'plates' ? S.PLATES : S.BURN;
        if (h.hold >= need) { finishBurn(st, tg); h.hold = 0; h.holdTgt = null; }
        return;
      }
    }
    // the press with nothing to burn: wave the torch overhead and call a head
    if (pressed && !h.holdTgt && h.wave <= 0) {
      h.wave = S.WAVE; Sfx.play('olympushydraWave');
      if (st.torch) lure(st);
    }
  }
  function pipTarget(st, b) {
    const R = HM.REACH;
    for (const sp of st.stumps) if (sp.state === 'fresh' && hyp(b.x - sp.x, b.z - sp.z) < R.sear) return { k: 'stump', o: sp };
    for (const hd of st.heads) if (hd.state === 'stuck' && hd.plates) { const [cx, cz] = bandAt(hd); if (hyp(b.x - cx, b.z - cz) < R.burn) return { k: 'plates', o: hd }; }
    for (const f of HM.feat.brambles) if (!st.burned[f.id] && nearWall(st, f, b, R.burn)) return { k: 'bramble', o: f };
    return null;
  }
  function stillThere(st, tg, b) {
    const R = HM.REACH;
    if (tg.k === 'stump') return tg.o.state === 'fresh' && hyp(b.x - tg.o.x, b.z - tg.o.z) < R.sear + 0.3;
    if (tg.k === 'plates') { if (tg.o.state !== 'stuck' || !tg.o.plates) return false; const [cx, cz] = bandAt(tg.o); return hyp(b.x - cx, b.z - cz) < R.burn + 0.3; }
    if (tg.k === 'bramble') return !st.burned[tg.o.id] && nearWall(st, tg.o, b, R.burn + 0.3);
    return false;
  }
  function finishBurn(st, tg) {
    if (tg.k === 'stump') seal(st, tg.o);
    else if (tg.k === 'plates') { tg.o.plates = false; st.fx.push({ k: 'plates', id: tg.o.id, t: st.t }); Sfx.play('olympushydraPlatesCrack'); }
    else if (tg.k === 'bramble') burnDone(st, tg.o.id);
  }
  function burnDone(st, id, quiet) {
    if (st.burned[id]) return;
    st.burned[id] = st.t;
    const s = solidOf(st, id); if (s) s.ghost = true;
    if (!quiet) { st.fx.push({ k: 'burn', id, t: st.t }); Sfx.play('olympushydraBrambleBurn'); }
  }
  CO.burnDone = burnDone;
  function lure(st) {
    const b = G.players[0].b3;
    let best = null, bd = 1e9;
    for (const hd of st.heads) {
      if (hd.lured || !(hd.state === 'idle' || hd.state === 'look')) continue;
      const d = hyp(hd.hx - b.x, hd.hz - b.z);
      if (d < bd) { bd = d; best = hd; }
    }
    if (!best) return;
    best.lured = true; best.cool = Math.min(best.cool, 0.4); st.called++;
    st.fx.push({ k: 'lure', id: best.id, t: st.t }); Sfx.play('olympushydraHeadLook');
  }
  CO.lure = lure;

  /* ---------- the hydra ---------- */
  // where a head's neck joins the body, its resting place, and the pale band where the blade should land
  function headRoot(st, hd) {
    const A = HM.arenas[hd.arena], B = A.body;
    if (hd.arena === 'clear') {
      const a = Math.atan2(A.floor.x - B.x, A.floor.z - B.z) + hd.ang * 0.35;
      return { x: B.x + Math.sin(a) * 1.6, y: B.y + 0.6, z: B.z + Math.cos(a) * 1.6, a };
    }
    return { x: B.x + Math.sin(hd.ang) * (B.r * 0.55), y: B.y + 1.4, z: B.z + Math.cos(hd.ang) * (B.r * 0.55), a: hd.ang };
  }
  function headRest(st, hd) {
    const r = headRoot(st, hd), far = hd.arena === 'clear' ? 7.5 : 4.4, up = hd.arena === 'clear' ? 7.6 : 6.4;
    const sw = Math.sin(st.t * 0.6 + hd.ph) * 0.7, sw2 = Math.cos(st.t * 0.43 + hd.ph * 1.7) * 0.5;
    const back = hd.kind === 'spitter' && (hd.state === 'spit' || hd.state === 'look') ? -1.8 : 0;
    return { x: r.x + Math.sin(r.a) * (far + back) + Math.cos(r.a) * sw, y: up + sw2 + (hd.kind === 'spitter' ? 1.4 : 0) + (hd.small ? -0.8 : 0), z: r.z + Math.cos(r.a) * (far + back) - Math.sin(r.a) * sw };
  }
  function bandAt(hd) { const dx = hd.rx - hd.hx, dz = hd.rz - hd.hz, d = hyp(dx, dz) || 1; return [hd.hx + dx / d * 1.3, hd.hz + dz / d * 1.3]; }
  CO.bandAt = bandAt; CO.headRoot = headRoot;

  function addHead(st, arena, kind, ang, o) {
    const hd = Object.assign({ id: 'h' + (++st.headN), n: st.headN, arena, kind, ang, ph: rnd(st) * 6.28, state: 'under', t: 0, cool: 1 + rnd(st) * 1.5,
      tgt: -1, sx: 0, sz: 0, lured: false, hx: 0, hy: -4, hz: 0, rx: 0, rz: 0, face: 0, jaw: 0, sweeps: 0, globsLeft: 2, look: st.headN % 5, plates: kind === 'shell', grow: 1 }, o || {});
    const r = headRoot(st, hd); hd.rx = r.x; hd.rz = r.z; hd.hx = r.x; hd.hz = r.z;
    st.heads.push(hd);
    return hd;
  }
  CO.addHead = addHead;
  const live = st => st.heads.filter(h => h.state !== 'dead').length;
  const arenaLive = (st, a) => st.heads.filter(h => h.state !== 'dead' && h.arena === a).length + st.stumps.filter(s => s.arena === a && s.state === 'fresh').length;
  CO.live = live;
  const attacking = hd => hd.state === 'warn' || hd.state === 'lock' || hd.state === 'lay' || hd.state === 'spitAim';
  function setState(hd, s) { hd.state = s; hd.t = 0; }

  // the floor a shadow may sit on: inside the arena's circle, on walkable ground (mud or stone), not in the middle
  function clampFloor(st, A, x, z) {
    const F = A.floor; let dx = x - F.x, dz = z - F.z, d = hyp(dx, dz) || 1;
    if (d > F.r) { x = F.x + dx / d * F.r; z = F.z + dz / d * F.r; }
    if (F.r0 && d < F.r0) { x = F.x + dx / d * F.r0; z = F.z + dz / d * F.r0; }
    return [x, z];
  }
  const heroIn = (st, A, k) => { const b = G.players[k].b3, F = A.floor; const d = hyp(b.x - F.x, b.z - F.z); return d < F.r + 0.6 && (!F.r0 || d > F.r0 - 0.8); };
  const targetable = (st, A, k) => heroIn(st, A, k) && st.hero[k].daze <= 0 && st.hero[k].safe <= 0 && st.hero[k].water <= 0;
  function targeted(st, k) { return st.heads.some(h => attacking(h) && h.tgt === k) || st.globs.some(g => !g.done && g.tgt === k); }

  function arenaStep(st, dt, A) {
    // who may attack now
    const n = st.heads.filter(h => h.arena === A.id && attacking(h)).length;
    if (n >= S.MAX_WARN || st.t < st.nextAtk) return;
    const idle = st.heads.filter(h => h.arena === A.id && h.state === 'idle' && h.cool <= 0 && allowed(st, h));
    if (!idle.length) return;
    idle.sort((a, b) => (b.lured - a.lured) || (b.waited - a.waited));
    for (const hd of idle) {
      // the hero: a called head goes for Pip; otherwise the one not targeted last, if free
      let k = hd.lured ? 0 : 1 - st.lastTgt;
      if (!targetable(st, A, k) || targeted(st, k)) k = hd.lured ? -1 : 1 - k;
      if (k < 0 || !targetable(st, A, k) || targeted(st, k)) continue;
      st.lastTgt = k; hd.tgt = k; hd.waited = 0;
      const b = G.players[k].b3;
      [hd.sx, hd.sz] = clampFloor(st, A, b.x, b.z);
      if (hd.kind === 'sweeper' && hd.sweeps < 2) startSweep(st, hd, k);
      else if (hd.kind === 'spitter' && hd.globsLeft > 0) setState(hd, 'spitAim');
      else setState(hd, 'look');
      st.nextAtk = st.t + S.STAGGER + (st.help ? 0.6 : 0);
      Sfx.play('olympushydraHeadLook');
      return;
    }
  }
  // the part's lesson order: in the temple, Biters first, then the Sweeper alone, then everything
  function allowed(st, hd) {
    if (hd.arena === 'temple') {
      const tp = st.templePhase || 0;
      if (tp === 0) return hd.kind !== 'sweeper';
      if (tp === 1) return hd.kind === 'sweeper';
    }
    return true;
  }

  function startSweep(st, hd, k) {
    const A = HM.arenas[hd.arena], r = headRoot(st, hd), b = G.players[k].b3;
    const ha = Math.atan2(b.x - r.x, b.z - r.z), dir = rnd(st) < 0.5 ? 1 : -1;
    const sw = { id: hd.id, k, cx: r.x, cz: r.z, a0: ha - dir * 0.95, a1: ha + dir * 0.7, r0: A.body.r + 0.5, r1: Math.min(A.reach, hyp(A.floor.x - r.x, A.floor.z - r.z) + A.floor.r), t: 0, u: 0, prev: ha - dir * 0.95, hit: {} };
    hd.sweep = sw; st.sweeps.push(sw);
    setState(hd, 'lay');
  }

  function headStep(st, hd, dt) {
    const A = HM.arenas[hd.arena];
    hd.t += dt; hd.cool -= dt * (st.help ? 1 / S.COOL_HELP : 1); hd.waited = (hd.waited || 0) + dt;
    const r = headRoot(st, hd); hd.rx = r.x; hd.rz = r.z;
    const rest = headRest(st, hd);
    const tb = hd.tgt >= 0 ? G.players[hd.tgt].b3 : null;
    const toward = (x, z) => Math.atan2(x - hd.hx, z - hd.hz);
    const lerp3 = (a, b, u) => { hd.hx = a.x + (b.x - a.x) * u; hd.hy = a.y + (b.y - a.y) * u; hd.hz = a.z + (b.z - a.z) * u; };
    const ease = u => u * u * (3 - 2 * u);
    // a target who gets dazed (by another head) or leaves the arena: the attack is called off
    const callOff = () => { hd.tgt = -1; hd.lured = false; hd.cool = 1.2; setState(hd, 'idle'); };
    switch (hd.state) {
      case 'under': hd.hx = r.x; hd.hy = -4; hd.hz = r.z; break;
      case 'rise': {
        const u = Math.min(1, hd.t / S.RISE_T); lerp3({ x: r.x, y: -4, z: r.z }, rest, ease(u)); hd.jaw = u > 0.7 ? 0.5 : 0;
        if (u >= 1) setState(hd, 'idle');
        break;
      }
      case 'grow': {
        const sp = hd.from, u = Math.min(1, hd.t / S.GROW); hd.grow = 0.2 + 0.8 * ease(u);
        lerp3({ x: sp.x, y: sp.y, z: sp.z }, rest, ease(u)); hd.jaw = 0.3;
        if (u >= 1) { hd.grow = 1; setState(hd, 'idle'); }
        break;
      }
      case 'idle': {
        // drift toward rest; the eyes still track the nearest hero
        const k = Math.min(1, dt * 2.5); hd.hx += (rest.x - hd.hx) * k; hd.hy += (rest.y - hd.hy) * k; hd.hz += (rest.z - hd.hz) * k; hd.jaw = 0.12 + Math.max(0, Math.sin(st.t * 0.9 + hd.ph)) * 0.15;
        break;
      }
      case 'look': {
        hd.hx += (rest.x - hd.hx) * Math.min(1, dt * 3); hd.hy += (rest.y + 0.5 - hd.hy) * Math.min(1, dt * 3); hd.hz += (rest.z - hd.hz) * Math.min(1, dt * 3);
        if (!tb || !targetable(st, A, hd.tgt)) { callOff(); break; }
        if (hd.t >= S.LOOK) { setState(hd, 'warn'); Sfx.play('olympushydraHiss'); }
        break;
      }
      case 'warn': {
        if (!tb || st.hero[hd.tgt].daze > 0 || st.hero[hd.tgt].water > 0) { callOff(); break; }
        // the shadow follows the hero, slower than a run
        const v = (st.help ? S.SHADOW_V_HELP : S.SHADOW_V) * (hd.slow ? 0.75 : 1);
        const [tx, tz] = clampFloor(st, A, tb.x, tb.z), dx = tx - hd.sx, dz = tz - hd.sz, d = hyp(dx, dz);
        if (d > 1e-4) { const m = Math.min(d, v * dt); hd.sx += dx / d * m; hd.sz += dz / d * m; }
        // reared back over the shadow, hissing
        const rear = { x: rest.x + (hd.sx - rest.x) * 0.25, y: rest.y + 1.5, z: rest.z + (hd.sz - rest.z) * 0.25 };
        const k = Math.min(1, dt * 4); hd.hx += (rear.x - hd.hx) * k; hd.hy += (rear.y - hd.hy) * k; hd.hz += (rear.z - hd.hz) * k; hd.jaw = 0.65;
        if (hd.t >= (hd.slow ? S.WARN_SCOUT : S.WARN)) { setState(hd, 'lock'); hd.lockFrom = { x: hd.hx, y: hd.hy, z: hd.hz }; Sfx.play('olympushydraShadowLock'); }
        break;
      }
      case 'lock': {
        hd.jaw = 0.95;
        if (hd.t >= S.LOCK) { setState(hd, 'strike'); hd.from = { x: hd.hx, y: hd.hy, z: hd.hz }; }
        break;
      }
      case 'strike': {
        const u = Math.min(1, hd.t / S.STRIKE); lerp3(hd.from, { x: hd.sx, y: 0.32, z: hd.sz }, u * u); hd.jaw = 1;
        if (u >= 1) land(st, hd);
        break;
      }
      case 'stuck': {
        hd.hx = hd.sx + Math.sin(st.t * 23 + hd.ph) * 0.03; hd.hy = 0.18; hd.hz = hd.sz; hd.jaw = 0.1;
        const lim = hd.kind === 'shell' ? S.STUCK_SHELL : hd.slow ? S.STUCK_SCOUT : st.help ? S.STUCK_HELP : S.STUCK;
        if (hd.t >= lim) { setState(hd, 'pull'); hd.from = { x: hd.hx, y: hd.hy, z: hd.hz }; hd.cool = 1.2; st.fx.push({ k: 'pull', id: hd.id, x: hd.sx, z: hd.sz, t: st.t }); Sfx.play('olympushydraStrain'); }
        break;
      }
      case 'bounce': case 'pull': {
        const u = Math.min(1, hd.t / (hd.state === 'pull' ? S.PULL : S.BOUNCE)); lerp3(hd.from, rest, ease(u)); hd.jaw = 0.4;
        if (u >= 1) setState(hd, 'idle');
        break;
      }
      case 'lay': {
        // the Sweeper lays its neck on the ground along one edge of the lane, then sweeps across it
        const sw = hd.sweep; hd.jaw = 0.5;
        const p = { x: sw.cx + Math.sin(sw.a0) * sw.r1 * 0.8, y: 0.4, z: sw.cz + Math.cos(sw.a0) * sw.r1 * 0.8 };
        const k = Math.min(1, dt * 5); hd.hx += (p.x - hd.hx) * k; hd.hy += (p.y - hd.hy) * k; hd.hz += (p.z - hd.hz) * k;
        if (hd.t >= S.LAY) { setState(hd, 'sweep'); Sfx.play('olympushydraSweep'); }
        break;
      }
      case 'sweep': {
        const sw = hd.sweep, u = Math.min(1, hd.t / S.SWEEP_T), a = sw.a0 + (sw.a1 - sw.a0) * ease(u);
        hd.hx = sw.cx + Math.sin(a) * sw.r1 * 0.8; hd.hy = 0.4; hd.hz = sw.cz + Math.cos(a) * sw.r1 * 0.8; hd.jaw = 0.7;
        // anyone on the ground whose angle the neck passes, between r0 and r1, is swept
        for (const k of [0, 1]) {
          const b = G.players[k].b3, d = hyp(b.x - sw.cx, b.z - sw.cz);
          if (sw.hit[k] || d < sw.r0 || d > sw.r1) continue;
          const ha = Math.atan2(b.x - sw.cx, b.z - sw.cz), lo = Math.min(sw.prev, a), hi = Math.max(sw.prev, a);
          if (ha >= lo - 0.02 && ha <= hi + 0.02) {
            const gy = MOVER3.floorAt(st.w, b.x, b.z, b.y + 0.3, 0);
            if (b.y - gy < 0.45 && st.hero[k].daze <= 0) { const dir = Math.sign(sw.a1 - sw.a0); fling(st, k, hd.hx, hd.hz, 'sweep', [Math.cos(ha) * dir, -Math.sin(ha) * dir]); }
            sw.hit[k] = true;
          }
        }
        sw.prev = a;
        if (u >= 1) { hd.sweeps++; st.sweeps = st.sweeps.filter(s => s !== sw); hd.sweep = null; hd.tgt = -1; hd.cool = 1.4; setState(hd, 'bounce'); hd.from = { x: hd.hx, y: hd.hy, z: hd.hz }; }
        break;
      }
      case 'spitAim': {
        // the Spitter hangs back high, throat glowing, and lobs a glob at where the hero is
        hd.hx += (rest.x - hd.hx) * Math.min(1, dt * 3); hd.hy += (rest.y + 0.8 - hd.hy) * Math.min(1, dt * 3); hd.hz += (rest.z - hd.hz) * Math.min(1, dt * 3); hd.jaw = hd.t > 0.6 ? 0.9 : 0.3;
        if (!tb || !targetable(st, A, hd.tgt)) { callOff(); break; }
        if (hd.t >= 0.8) {
          const [gx, gz] = clampFloor(st, A, tb.x, tb.z);
          st.globs.push({ id: hd.id + 'g' + hd.globsLeft, from: { x: hd.hx, y: hd.hy, z: hd.hz }, x: hd.hx, y: hd.hy, z: hd.hz, tx: gx, tz: gz, t: 0, tgt: hd.tgt, done: false });
          hd.globsLeft--; Sfx.play('olympushydraGlobSpit');
          hd.tgt = -1; hd.cool = 1.6; setState(hd, 'idle');
        }
        break;
      }
      default: break;
    }
    if (hd.state !== 'under' && hd.state !== 'dead') {
      const lookAt = tb && hd.tgt >= 0 ? tb : nearestHero(hd);
      if (hd.state === 'stuck') hd.face = Math.atan2(hd.sx - hd.rx, hd.sz - hd.rz);
      else if (hd.state === 'lay' || hd.state === 'sweep') hd.face = Math.atan2(hd.hx - hd.rx, hd.hz - hd.rz) + Math.PI / 2 * Math.sign((hd.sweep ? hd.sweep.a1 - hd.sweep.a0 : 1));
      else if (lookAt) hd.face = toward(lookAt.x, lookAt.z);
    }
  }
  function nearestHero(hd) { let best = null, bd = 1e9; for (const p of G.players) { const d = hyp(p.b3.x - hd.hx, p.b3.z - hd.hz); if (d < bd) { bd = d; best = p.b3; } } return best; }

  // the strike lands: a hero under it is bitten; on mud it sticks, on anything else it bounces
  function land(st, hd) {
    for (const q of [0, 1]) {
      const b = G.players[q].b3;
      if (hyp(b.x - hd.sx, b.z - hd.sz) < S.HIT_R && b.y < 1.2 && st.hero[q].daze <= 0) fling(st, q, hd.sx, hd.sz, 'bite');
    }
    hd.lured = false; hd.tgt = -1;
    const kind = kindAt(st, hd.sx, hd.sz);
    st.fx.push({ k: 'strike', id: hd.id, x: hd.sx, z: hd.sz, ground: kind, t: st.t });
    if (kind === 'mud') { setState(hd, 'stuck'); Sfx.play('olympushydraStuck'); if (hd.kind === 'sweeper') hd.sweeps = 0; if (hd.kind === 'spitter') hd.globsLeft = 2; }
    else { setState(hd, 'bounce'); hd.from = { x: hd.sx, y: 0.4, z: hd.sz }; hd.cool = 1.0; Sfx.play('olympushydraClang'); st.fx.push({ k: 'bounce', id: hd.id, x: hd.sx, z: hd.sz, t: st.t }); }
  }

  function chop(st, hd) {
    const A = HM.arenas[hd.arena], B = A.body;
    // the stump whips back to half height, within reach of the ground, toward the body (never into it)
    const dx = hd.rx - hd.sx, dz = hd.rz - hd.sz, d = hyp(dx, dz) || 1;
    let x = hd.sx + dx / d * 1.5, z = hd.sz + dz / d * 1.5;
    const bd = hyp(x - B.x, z - B.z), keep = B.r + 1.0;
    if (bd < keep) { x = B.x + (x - B.x) / (bd || 1) * keep; z = B.z + (z - B.z) / (bd || 1) * keep; }
    if (kindAt(st, x, z) === 'water') { x = hd.sx + dx / d * 0.6; z = hd.sz + dz / d * 0.6; }
    const sp = { id: 's' + hd.n, head: hd.id, n: hd.n, arena: hd.arena, kind: hd.kind, ang: hd.ang, x, z, y: 1.3, rx: hd.rx, rz: hd.rz, t: 0, timer: 0, active: false, state: 'fresh', small: hd.small, golden: hd.kind === 'golden' };
    st.stumps.push(sp);
    setState(hd, 'dead'); hd.deadT = st.t; hd.cutAt = { x: hd.hx, y: hd.hy, z: hd.hz, face: hd.face };
    st.fx.push({ k: 'chop', id: hd.id, x: hd.hx, z: hd.hz, sx: x, sz: z, t: st.t });
    Sfx.play('olympushydraChop');
    st.words = st.words.filter(w => w.text !== 'Bo: chop!'); // done: the next word is Pip's
    if (!st.taught.firstChop) { st.taught.firstChop = 1; if (hd.slow || st.teachScout) word(st, 0, 'Pip: burn it shut!', 'act', 5, () => sp.state !== 'fresh'); }
  }
  CO.chop = chop;
  function seal(st, sp) {
    sp.state = 'sealed'; sp.t = 0; st.sealed++; st.grownRun = 0;
    st.fx.push({ k: 'seal', id: sp.id, x: sp.x, z: sp.z, t: st.t });
    Sfx.play('olympushydraSearDone'); Sfx.play('olympushydraSteam');
  }
  function split(st, sp) {
    sp.state = 'split'; sp.t = 0; st.grown++; st.grownRun++; st.grownByPart[st.part]++;
    st.fx.push({ k: 'split', id: sp.id, x: sp.x, z: sp.z, t: st.t });
    Sfx.play('olympushydraStumpSplit');
    const n = live(st) >= S.MAX_HEADS ? 1 : 2;
    for (let i = 0; i < n; i++) {
      const kind = sp.kind === 'golden' ? 'golden' : sp.kind === 'shell' ? 'biter' : sp.kind;
      const nh = addHead(st, sp.arena, kind, sp.ang + (n === 2 ? (i ? 0.32 : -0.32) : 0),
        { small: sp.arena === 'clear', from: { x: sp.x, y: sp.y, z: sp.z }, state: 'grow', cool: 1.5 + i * 0.9, slow: false });
      nh.t = 0; nh.hx = sp.x; nh.hy = sp.y; nh.hz = sp.z;
    }
    Sfx.play('olympushydraHeadsUnfold');
  }
  function stumpStep(st, dt) {
    let active = st.stumps.find(s => s.state === 'fresh');
    for (const sp of st.stumps) {
      sp.t += dt;
      if (sp.state === 'fresh') {
        sp.active = sp === active;
        if (sp.active) { sp.timer += dt; if (sp.timer >= (st.help ? S.STUMP_HELP : S.STUMP)) split(st, sp); }
      }
    }
    st.stumps = st.stumps.filter(s => s.state === 'fresh' || s.t < S.SEAL_SINK + 1);
  }
  CO.stumpLimit = st => (st.help ? S.STUMP_HELP : S.STUMP);

  function globStep(st, dt) {
    for (const gl of st.globs) {
      if (gl.done) { gl.gone = (gl.gone || 0) + dt; continue; }
      gl.t += dt;
      const u = Math.min(1, gl.t / S.GLOB_T);
      gl.x = gl.from.x + (gl.tx - gl.from.x) * u; gl.z = gl.from.z + (gl.tz - gl.from.z) * u;
      gl.y = gl.from.y * (1 - u) + 0.2 * u + Math.sin(u * Math.PI) * 3.2;
      if (u >= 1) {
        gl.done = 'land'; st.fx.push({ k: 'globLand', x: gl.tx, z: gl.tz, t: st.t }); Sfx.play('olympushydraGlobLand');
        for (const k of [0, 1]) {
          const b = G.players[k].b3;
          if (hyp(b.x - gl.tx, b.z - gl.tz) < S.GLOB_R && b.y < 1.4 && st.hero[k].daze <= 0) {
            st.fx.push({ k: 'slimed', who: k, t: st.t });
            if (k === 0) torchOut(st, 'glob'); else st.hero[1].slow = S.GLOB_SLOW;
          }
        }
      }
    }
    st.globs = st.globs.filter(g => !g.gone || g.gone < 1.5);
  }

  /* ---------- gold help ---------- */
  function helpStep(st, dt) {
    const n = live(st);
    st.liveHighT = n >= 5 ? st.liveHighT + dt : 0;
    const P = HM.parts[st.part];
    const want = st.liveHighT >= S.HELP_LIVE_T || st.grownRun >= S.HELP_GROWN || (st.partT > P.target * 2 && st.arena);
    if (!st.help && want) { st.help = true; st.helpT = st.t; st.helpN++; st.fx.push({ k: 'helpOn', t: st.t }); Sfx.play('olympushydraHelpOn'); }
    if (st.help && n <= 3 && st.grownRun < S.HELP_GROWN && !(st.partT > P.target * 2 && st.arena)) { st.help = false; st.grownRun = 0; st.liveHighT = 0; }
  }

  /* ---------- the story: triggers by place, the arenas waking ---------- */
  function storyStep(st, dt) {
    const ps = G.players, any = f => ps.some(p => f(p.b3)), C = HM.CLEAR, T = HM.TEMPLE;
    // lessons on the reed path (words by the hero whose job it is)
    const near = (f, r) => any(b => hyp(b.x - f.x, b.z - f.z) < r);
    const b1 = HM.feat.brambles[0], r1 = HM.feat.ropes[0], z1 = HM.feat.braziers.find(f => f.first);
    if (!st.fired.lessonBramble && near(b1, 6)) { st.fired.lessonBramble = 1; word(st, 0, 'Pip: hold to burn the thorns', 'act', 6, s2 => s2.burned[b1.id]); }
    if (!st.fired.lessonRope && st.burned[b1.id] && near(r1, 5)) { st.fired.lessonRope = 1; word(st, 1, 'Bo: cut the rope', 'act', 6, s2 => s2.cut[r1.id]); }
    if (!st.fired.lessonBraz && near(z1, 5)) { st.fired.lessonBraz = 1; word(st, 0, 'Pip: walk into the brazier', null, 5); }
    // the scout head: the water bulges and one head rises over the clearing
    if (!st.fired.scout && any(b => hyp(b.x - C.x, b.z - C.z) < C.r - 1.2)) {
      st.fired.scout = st.t; st.arena = 'clear'; st.teachScout = true;
      const hd = addHead(st, 'clear', 'biter', 0, { slow: true, cool: 3.4 }); setState(hd, 'rise');
      st.fx.push({ k: 'rise', id: hd.id, t: st.t }); Sfx.play('olympushydraHeadRise');
    }
    // the lesson the first time each head sticks: "Bo: chop!"
    if (st.teachScout) for (const hd of st.heads) if (hd.arena === 'clear' && hd.state === 'stuck' && !hd.taughtChop) { hd.taughtChop = true; word(st, 1, 'Bo: chop!', 'act', 4.5); }
    // the clearing is clear: the marsh groans, the birds go up, stones rise out of the water toward the temple
    if (st.arena === 'clear' && st.fired.scout && st.t - st.fired.scout > 3 && arenaLive(st, 'clear') === 0) {
      st.arena = null; st.ev.scoutDone = st.t; st.teachScout = false;
      st.fx.push({ k: 'groan', t: st.t }); Sfx.play('olympushydraGroan');
    }
    if (st.ev.scoutDone != null && st.ev.rise == null && st.t - st.ev.scoutDone > 2.5) { st.ev.rise = st.t; Sfx.play('olympushydraStonesRise'); }
    if (st.ev.rise != null) {
      st.stoneRise = Math.min(1, (st.t - st.ev.rise) / 3);
      for (const s of st.solids) if (s.rise != null && st.stoneRise * HM.rise.length > s.rise + 0.6) s.ghost = false;
    }
    // part 1: the sunken temple (a hero reaches the porch)
    if (st.part === 0 && any(b => b.z < T.z + T.r + 2.2 && hyp(b.x - T.x, b.z - T.z) < T.r + 3.5)) setPart(st, 1);
    if (st.part === 1) {
      const lit = HM.feat.braziers.filter(f => f.temple && !f.cover && st.braz[f.id].lit).length;
      st.templeLit = lit;
      if (!st.fired.templeRise && (lit >= 4 || st.partT > 45)) {
        st.fired.templeRise = st.t; st.arena = 'temple'; st.templePhase = 0; st.sealedAtTemple = st.sealed;
        if (lit < 4) { for (const f of HM.feat.braziers) if (f.temple) st.braz[f.id].lit = true; st.fx.push({ k: 'impatient', t: st.t }); }
        for (const [kind, ang] of [['biter', Math.PI * 1.15], ['biter', Math.PI * 0.82], ['sweeper', Math.PI * 1.55]]) { const hd = addHead(st, 'temple', kind, ang, { cool: 3 + rnd(st) * 2 }); setState(hd, 'rise'); }
        st.fx.push({ k: 'templeRise', t: st.t }); Sfx.play('olympushydraHeadRise');
      }
      if (st.fired.templeRise && !st.fired.lessonLure && st.t - st.fired.templeRise > 6) { st.fired.lessonLure = 1; word(st, 0, 'Pip: wave the torch to call a head', 'act', 5.5); }
      // lessons: Biters until one is sealed (or a minute), then the Sweeper alone, then everything
      if (st.arena === 'temple') {
        const tH = st.heads.filter(h => h.arena === 'temple');
        if (st.templePhase === 0 && (st.sealed > st.sealedAtTemple || st.t - st.fired.templeRise > 60)) st.templePhase = 1;
        if (st.templePhase === 1 && !tH.some(h => h.kind === 'sweeper' && h.state !== 'dead')) st.templePhase = 2;
        if (st.templePhase === 1 && st.t - st.fired.templeRise > 100) st.templePhase = 2;
        if (arenaLive(st, 'temple') === 0 && st.t - st.fired.templeRise > 4) { st.arena = null; st.ev.templeDone = st.t; st.fx.push({ k: 'roar', t: st.t }); Sfx.play('olympushydraGroan'); }
      }
    }
    // (parts 2 and 3 follow the look gate; for now the level ends when the temple is clear)
    if (st.ev.templeDone != null && !st.finished && st.t - st.ev.templeDone > 4) finish(st);
  }
  function finish(st) {
    st.finished = true; st.phase = 'end'; st.endT = st.t;
    st.fx.push({ k: 'finish', t: st.t }); Sfx.play('olympushydraFinish');
  }

  /* ---------- one step ---------- */
  function step(st, dt) {
    const ps = G.players;
    st.t += dt; st.phaseT += dt; st.partT += dt;
    st.words = st.words.filter(w => st.t - w.t < w.dur && !(w.until && w.until(st) && (w.dur = Math.min(w.dur, st.t - w.t + 0.4), false)));
    if (st.phase === 'open') {
      for (const p of ps) { const pressed = p.pendingJump || p.pendingAct; p.pendingJump = false; p.pendingAct = false; if (pressed && st.seen && st.phaseT > 0.5 && !(cpuSolo() && cpuOn(p.id))) st.phaseT = S.OPEN_T; }
      if (st.phaseT >= S.OPEN_T) { st.phase = 'play'; st.phaseT = 0; store.set('olympushydra:seen', true); st.partStartT = st.t; st.partT = 0; }
      return;
    }
    if (st.phase === 'end') {
      for (const p of ps) { p.pendingJump = false; p.pendingAct = false; }
      if (st.t - st.endT > 15 && G.mode === 'play') levelClear();
      return;
    }
    heroStep(st, dt);
    boStep(st);
    pipStep(st, dt);
    for (const hd of st.heads) if (hd.state !== 'dead') headStep(st, hd, dt);
    stumpStep(st, dt);
    globStep(st, dt);
    if (st.arena) arenaStep(st, dt, HM.arenas[st.arena]);
    helpStep(st, dt);
    storyStep(st, dt);
    st.heads = st.heads.filter(h => h.state !== 'dead' || st.t - h.deadT < 4);
    // the camera's heading never turns (up is always toward the mountain's foot): set from state, not the picture
    K3D.heading = 0;
    // every effect gets a number once (the scenery plays each number once), and only the last 200 are kept
    for (let i = st.fx.length - 1; i >= 0 && st.fx[i].n == null; i--) st.fx[i].n = ++st.fxSeq;
    if (st.fx.length > 200) st.fx.splice(0, st.fx.length - 200);
  }
  CO.step = step; CO.finish = finish; CO.setPart = setPart; CO.attacking = attacking;
  return CO;
})();

/* ---------- small HUD pictures ---------- */
function olyhydraHeadIcon(x, y, s, sealed, gold) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (sealed) {
    // a black seared stump with a curl of steam
    ctx.fillStyle = '#26221e'; ctx.strokeStyle = '#0d0b0a'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-4, 8); ctx.lineTo(-3.4, -1); ctx.quadraticCurveTo(0, -3.4, 3.4, -1); ctx.lineTo(4, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4a3a2c'; ctx.beginPath(); ctx.ellipse(0, -1.4, 3.2, 1.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(230,230,220,0.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -3); ctx.quadraticCurveTo(-2.5, -6, 0, -8); ctx.quadraticCurveTo(2.5, -10, 0.5, -12); ctx.stroke();
  } else {
    // a green serpent head on a neck, amber eye, a fin crest
    ctx.strokeStyle = '#173222'; ctx.lineWidth = 1.2;
    ctx.fillStyle = gold ? '#d9a93a' : '#3f7a4a'; ctx.beginPath(); ctx.moveTo(-3, 9); ctx.quadraticCurveTo(-4, 1, 0, -2); ctx.lineTo(4, -1); ctx.quadraticCurveTo(1, 2, 2.5, 9); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = gold ? '#f0c64e' : '#4d9258'; ctx.beginPath(); ctx.ellipse(1.5, -4, 6.5, 4, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = gold ? '#b8862a' : '#2e5a36'; ctx.beginPath(); ctx.moveTo(-3.5, -6.5); ctx.lineTo(-5.5, -11); ctx.lineTo(-1.5, -8); ctx.lineTo(-0.5, -12); ctx.lineTo(1.5, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffc23a'; ctx.beginPath(); ctx.arc(3, -5, 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8e0c8'; ctx.beginPath(); ctx.moveTo(5, -2.4); ctx.lineTo(6, -0.6); ctx.lineTo(6.8, -2.2); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function olyhydraTorchIcon(x, y, lit, fill) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = 1.3;
  ctx.fillStyle = '#8a6a3a'; rr(-1.8, -2, 3.6, 14, 1.4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c89a4a'; rr(-2.4, 2, 4.8, 2, 0.8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3a3430'; ctx.beginPath(); ctx.moveTo(-5, -6); ctx.lineTo(5, -6); ctx.lineTo(3, -1.5); ctx.lineTo(-3, -1.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (lit) {
    const h = 6 + 5 * (fill == null ? 1 : fill), w = Math.sin(G.clock * 14) * 0.8;
    ctx.fillStyle = '#ff9a2a'; ctx.beginPath(); ctx.moveTo(-4, -6); ctx.quadraticCurveTo(-4.5 + w, -6 - h * 0.6, w, -6 - h); ctx.quadraticCurveTo(4.5 + w, -6 - h * 0.6, 4, -6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe07a'; ctx.beginPath(); ctx.moveTo(-2, -6); ctx.quadraticCurveTo(-2.2, -6 - h * 0.4, w * 0.6, -6 - h * 0.65); ctx.quadraticCurveTo(2.2, -6 - h * 0.4, 2, -6); ctx.closePath(); ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(210,210,200,0.7)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, -7); ctx.quadraticCurveTo(-3, -10, 0, -13); ctx.quadraticCurveTo(3, -16, 0, -19); ctx.stroke();
  }
  ctx.restore();
}
function olyhydraSwordIcon(x, y) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.6);
  ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = 1.3;
  ctx.fillStyle = '#e0b25a'; ctx.beginPath(); ctx.moveTo(0, -14); ctx.quadraticCurveTo(3.4, -7, 2, 1); ctx.lineTo(-2, 1); ctx.quadraticCurveTo(-3.4, -7, 0, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, -1); ctx.stroke();
  ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = 1.3;
  ctx.fillStyle = '#b8862a'; rr(-5, 1, 10, 2.2, 1); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2f8f86'; rr(-1.4, 3.2, 2.8, 6, 1); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b8862a'; ctx.beginPath(); ctx.arc(0, 10.4, 1.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

/* ---------- the HUD: heads left and sealed, Pip's flame, the job pictures, the help banner ---------- */
OLYHYDRA.hud = function (st) {
  if (st.phase === 'open') return;
  // the row of heads (top left): one green head per live head, then a black stump per sealed head
  const liveN = st.heads.filter(h => h.state !== 'dead').length + st.stumps.filter(s => s.state === 'fresh').length;
  const n = liveN + st.sealed, w = Math.max(70, 26 + n * 19);
  if (n > 0) {
    pill(14, 46, w, 34);
    let x = 30;
    for (const h of st.heads) if (h.state !== 'dead') { olyhydraHeadIcon(x, 64, 1.15, false, h.kind === 'golden'); x += 19; }
    for (const s of st.stumps) if (s.state === 'fresh') { ctx.save(); ctx.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(G.clock * 6)); olyhydraHeadIcon(x, 64, 1.15, true); ctx.restore(); x += 19; }
    for (let i = 0; i < st.sealed; i++) { olyhydraHeadIcon(x, 64, 1.15, true); x += 19; }
  }
  // Pip's corner: the torch and its flame (and how far a burn has got); Bo's corner: the sword
  const ps = G.players;
  const tag = (x, k, icon, word, hot) => {
    pill(x, H - 50, 128, 34);
    ctx.fillStyle = PCOL[k]; circle(x + 18, H - 33, 10); ctx.fill();
    text(NAMES[k][0], x + 18, H - 32, 12, '#fff', 'center', 'body');
    icon(x + 44, H - 32);
    text(word, x + 60, H - 32, 14, hot ? '#ffe9a8' : C.paper, 'left', 'body');
  };
  const h0 = st.hero[0], h1 = st.hero[1];
  const need = h0.holdTgt ? (h0.holdTgt.k === 'stump' ? OLYHYDRA.S.SEAR : OLYHYDRA.S.BURN) : 1, prog = h0.holdTgt ? Math.min(1, h0.hold / need) : null;
  tag(14, 0, (x, y) => olyhydraTorchIcon(x, y, st.torch, prog == null ? 1 : 0.4 + prog * 0.9), h0.daze > 0 ? 'Dazed!' : !st.torch ? 'Out!' : prog != null ? 'Burning' : 'Torch', !st.torch || prog != null);
  if (prog != null) { ctx.fillStyle = 'rgba(255,255,255,0.15)'; rr(74, H - 22, 58, 4, 2); ctx.fill(); ctx.fillStyle = '#ffb040'; rr(74, H - 22, 58 * prog, 4, 2); ctx.fill(); }
  tag(W - 142, 1, (x, y) => olyhydraSwordIcon(x, y + 1), h1.daze > 0 ? 'Dazed!' : h1.slow > 0 ? 'Slimed!' : 'Sword', h1.slow > 0);
  // the gold help banner
  if (st.help && st.t - st.helpT < 5) {
    const a = Math.min(1, (5 - (st.t - st.helpT)) * 2);
    ctx.save(); ctx.globalAlpha = a; ctx.font = '700 18px "Atkinson Hyperlegible", system-ui, sans-serif';
    const m = 'The marsh is helping: more time to burn', mw = ctx.measureText(m).width + 40;
    ctx.fillStyle = 'rgba(120,84,10,0.92)'; rr(W / 2 - mw / 2, 100, mw, 36, 18); ctx.fill(); ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.stroke();
    text(m, W / 2, 118.5, 18, '#ffe9a8', 'center', 'body'); ctx.restore();
  }
  void ps;
};

/* ---------- words and button pictures in the world ---------- */
OLYHYDRA.drawTop = function (st) {
  if (typeof K3D === 'undefined' || !K3D.K) return;
  const scr = (x, y, z) => K3D.toScreen(x, y, z), ps = G.players;
  const human = k => !(cpuSolo() && cpuOn(k));
  if (st.phase === 'open') {
    if (st.seen && st.phaseT > 0.5) text('Press jump to skip', W / 2, H - 30, 15, 'rgba(255,255,255,0.8)', 'center', 'body');
    return;
  }
  // the lesson words beside each hero (only for a person); two that would overlap are stacked
  const placed = [];
  for (const w of st.words) {
    if (!human(w.k)) continue;
    const b = ps[w.k].b3, s = scr(b.x, b.y + 1.9, b.z);
    if (s.z >= 1) continue;
    const a = Math.min(1, (w.dur - (st.t - w.t)) * 2, (st.t - w.t) * 5);
    ctx.save(); ctx.globalAlpha = a;
    ctx.font = '700 16px "Atkinson Hyperlegible", system-ui, sans-serif';
    const tw = ctx.measureText(w.text).width, bw = w.what ? 34 : 0, ww = tw + bw + 26, x = clamp(s.x, ww / 2 + 8, W - ww / 2 - 8);
    let y = clamp(s.y - 18, 96, H - 80);
    const hits = yy => placed.some(q => Math.abs(q.x - x) < (q.w + ww) / 2 + 6 && Math.abs(q.y - yy) < 38);
    for (let n = 0; n < 4 && hits(y); n++) y = y - 38 >= 96 ? y - 38 : y + 38 * (n + 1);
    placed.push({ x, y, w: ww });
    ctx.fillStyle = 'rgba(23,25,29,0.84)'; rr(x - ww / 2, y - 16, ww, 32, 16); ctx.fill();
    ctx.strokeStyle = PCOL[w.k]; ctx.lineWidth = 2; ctx.stroke();
    text(w.text, x - ww / 2 + 13, y + 0.5, 16, '#fff', 'left', 'body');
    if (w.what) drawBtn(w.k, w.what, x + ww / 2 - 13 - 12, y, { size: 22 });
    ctx.restore();
  }
  // a stuck neck: the button picture by the band for Bo (the first three), and a stump's for Pip
  for (const hd of st.heads) {
    if (hd.state !== 'stuck' || !human(1)) continue;
    hd.shownBtn = hd.shownBtn != null ? hd.shownBtn : (st.taught.chopBtn = (st.taught.chopBtn || 0) + 1);
    if (hd.shownBtn > 3) continue;
    const [cx, cz] = OLYHYDRA.bandAt(hd), s = scr(cx, 1.3, cz);
    if (s.z < 1) drawBtn(1, 'act', s.x, s.y - 10, { size: 24, label: hd.plates ? 'clang!' : 'chop', color: '#cfe9ff' });
  }
  for (const sp of st.stumps) {
    if (sp.state !== 'fresh' || !human(0) || !sp.active) continue;
    sp.shownBtn = sp.shownBtn != null ? sp.shownBtn : (st.taught.searBtn = (st.taught.searBtn || 0) + 1);
    if (sp.shownBtn > 3) continue;
    const s = scr(sp.x, 2.2, sp.z);
    if (s.z < 1) drawBtn(0, 'act', s.x, s.y - 12, { size: 24, label: 'hold', color: '#ffd9a0' });
  }
  // the ending
  if (st.phase === 'end') {
    const u = st.t - st.endT;
    if (u > 2) { ctx.save(); ctx.globalAlpha = Math.min(1, (u - 2) / 1.2); text('The marsh is saved!', W / 2, 92, 40, '#fff4d0', 'center'); ctx.restore(); }
  }
};

/* ---------- MODES.olympushydra ---------- */
MODES.olympushydra = {
  medals: { bronze: 'Bury the golden head', goals: [{ key: 'grown', gold: 1, silver: 4, word: 'head grown back', text: n => n === 0 ? 'No head grown back' : n + ' or fewer heads grown back' }, { key: 'bites', gold: 3, silver: 9, word: 'bite' }] },
  medalValues() { const st = G.mst; return { grown: st.grown, bites: st.bitten }; },
  scene3dOpts: { bg: '#c9d8e0', fov: 36, near: 0.25, far: 2600 },
  setup(st) { OLYHYDRA.fresh(st, G.olyhydraFrom || 0); for (const p of G.players) p.alive = true; },
  step(dt) { OLYHYDRA.step(G.mst, dt); },
  hud() { OLYHYDRA.hud(G.mst); },
  scene3d(K) { if (typeof OLYHYDRA_SCENE !== 'undefined') OLYHYDRA_SCENE.build(K, G.mst); },
  draw3d(K, dt) { if (typeof OLYHYDRA_SCENE !== 'undefined') OLYHYDRA_SCENE.update(K, G.mst, dt); },
  drawTop() { OLYHYDRA.drawTop(G.mst); },
  resultTitle() { return 'The hydra is buried!'; },
  // the music follows the fight (from the state, so it is the same on every replay): the marsh, the hydra with a layer
  // more as heads are sealed, a heartbeat while a stump's seconds run, gold at the end
  music() {
    const st = G.mst; if (!st || !st.heads) return null;
    if (st.phase === 'end') return { song: 'olympusGold', amb: 'olympusMarsh' };
    if (st.stumps.some(s => s.state === 'fresh' && s.active)) return { song: 'olympusStump', amb: 'olympusMarshHush' };
    if (st.arena && st.heads.some(h => h.state !== 'dead' && h.state !== 'under')) return { song: st.sealed >= 6 ? 'olympusHydra3' : st.sealed >= 2 ? 'olympusHydra2' : 'olympusHydra1', amb: 'olympusMarshHush' };
    return { song: 'olympusMarsh', amb: 'olympusMarsh' };
  },
  stats() {
    const st = G.mst;
    const out = [
      { label: 'Heads sealed', value: String(st.sealed) },
      { label: 'Grown back', value: String(st.grown) },
      { label: 'Times bitten', value: String(st.bitten) },
      { label: 'Globs cut (Bo)', value: String(st.globsCut) },
      { label: 'Heads called (Pip)', value: String(st.called) },
    ];
    let worst = -1, wn = 0; st.grownByPart.forEach((n, k) => { if (n > wn) { wn = n; worst = k; } });
    out.push(worst >= 0 ? 'Most heads grew back in ' + HYDRA_MARSH.parts[worst].name + ' (' + wn + ').' : 'Not one grew back!');
    if (st.helpN) out.push('Gold help: the marsh gave you more time to burn.');
    return out;
  },
};

/* ---------- the 2D 'olympushydra' outfit (previews, world page, title run): the 3D one is olympushydra-outfits.js ----------
   Bronze-age heroes, a little too small for their kit.
   Pip (torch): a bronze breastplate with a sun on it over a white tunic with a green Greek key hem, a laurel wreath
   (the sprout stands up through it), a short olive-green cloak pinned at one shoulder.
   Bo (sword): a bronze helmet with a tall teal horsehair crest (ears free), a round bronze shield on the back with an
   owl painted on it, a teal tunic with a white wave hem.
   Pip no blue, Bo no orange or red; eyes, sprout and ears clear. */
const OLYH_BRONZE = '#c9913e', OLYH_BRONZE_D = '#8a5a22', OLYH_BRONZE_L = '#f0c878';
defineOutfitPart('ohPipCloak', { layer: 'back', draw(c) {
  const g = c.g, ink = OF_INK, f = c.face >= 0 ? 1 : -1, fl = Math.sin(c.t * 4) * 1.4;
  g.beginPath(); g.moveTo(-10 * f, -15); g.quadraticCurveTo(-16 * f - fl * f, -6, -14 * f - fl * f, 1); g.lineTo(-4 * f, 0); g.quadraticCurveTo(-8 * f, -8, 2 * f, -15); g.closePath();
  ofFillStroke(g, '#6f7d3a', ink, 1.2);
} });
defineOutfitPart('ohPipArmour', { layer: 'body', draw(c) {
  const g = c.g, ink = OF_INK;
  g.save(); ofBodyClip(g);
  // white tunic skirt with the green key hem
  g.fillStyle = '#f6f1e4'; g.fillRect(-11, -6, 22, 6);
  g.fillStyle = '#3f8a4a'; g.fillRect(-11, -2.6, 22, 2.2);
  g.strokeStyle = '#f6f1e4'; g.lineWidth = 0.8;
  for (let x = -11; x < 11; x += 3.4) { g.beginPath(); g.moveTo(x, -0.8); g.lineTo(x, -2.2); g.lineTo(x + 2, -2.2); g.lineTo(x + 2, -1.4); g.stroke(); }
  // the breastplate
  ofRR(g, -10.5, -14, 21, 9, 3); ofFillStroke(g, OLYH_BRONZE, ink, 1.1);
  g.fillStyle = OLYH_BRONZE_L; g.beginPath(); g.ellipse(-4, -11.6, 3.2, 1.1, -0.2, 0, Math.PI * 2); g.fill();
  // the sun
  g.strokeStyle = OLYH_BRONZE_D; g.lineWidth = 0.9; ofCircle(g, 0, -9.4, 2.1); g.stroke();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(Math.cos(a) * 2.8, -9.4 + Math.sin(a) * 2.8); g.lineTo(Math.cos(a) * 3.9, -9.4 + Math.sin(a) * 3.9); g.stroke(); }
  g.restore();
  // the cloak pin at one shoulder
  ofCircle(g, (c.face >= 0 ? -1 : 1) * 8, -13.6, 1.6); ofFillStroke(g, OLYH_BRONZE_L, ink, 0.7);
} });
defineOutfitPart('ohWreath', { layer: 'head', lift: 2, draw(c) {
  const g = c.g, ink = OF_INK;
  g.strokeStyle = '#3d6e2e'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, -24.4, 10.4, 2.6, 0, Math.PI * 0.95, Math.PI * 2.05); g.stroke();
  for (let i = 0; i < 9; i++) {
    const u = i / 8, x = -10 + u * 20, y = -24.4 - Math.sin(u * Math.PI) * 2.2;
    g.save(); g.translate(x, y); g.rotate((u - 0.5) * 1.4 + (i % 2 ? 0.5 : -0.5));
    g.beginPath(); g.ellipse(0, -1.6, 1.3, 2.6, 0, 0, Math.PI * 2); ofFillStroke(g, i % 2 ? '#5fa84a' : '#4c9140', ink, 0.6);
    g.restore();
  }
} });
defineOutfitPart('ohBoShield', { layer: 'back', draw(c) {
  const g = c.g, ink = OF_INK, f = c.face >= 0 ? 1 : -1;
  ofCircle(g, -7 * f, -11, 7.6); ofFillStroke(g, OLYH_BRONZE, ink, 1.2);
  ofCircle(g, -7 * f, -11, 5.4); ofFillStroke(g, '#f2ead6', OLYH_BRONZE_D, 0.8);
  // a little painted owl
  g.fillStyle = '#5c5a62'; g.beginPath(); g.ellipse(-7 * f, -10.4, 2.4, 3, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff'; ofCircle(g, -7 * f - 1, -11.6, 0.9); g.fill(); ofCircle(g, -7 * f + 1, -11.6, 0.9); g.fill();
} });
defineOutfitPart('ohBoTunic', { layer: 'body', draw(c) {
  const g = c.g, ink = OF_INK;
  g.save(); ofBodyClip(g);
  g.fillStyle = '#2f8f86'; g.fillRect(-11, -9, 22, 9);
  g.strokeStyle = '#f2f6f4'; g.lineWidth = 1;
  g.beginPath(); for (let x = -11; x <= 11; x += 0.5) g.lineTo(x, -2 + Math.sin(x * 1.3) * 0.9); g.stroke();
  g.fillStyle = OLYH_BRONZE; g.fillRect(-11, -9.6, 22, 1.6); // a bronze belt
  g.restore();
  g.strokeStyle = ink; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-11, -9); g.lineTo(11, -9); g.stroke();
} });
defineOutfitPart('ohBoHelmet', { layer: 'head', earsOver: true, draw(c) {
  const g = c.g, ink = OF_INK, f = c.face >= 0 ? 1 : -1;
  // the bronze bowl with cheek pieces (cut away at the ears)
  g.beginPath(); g.moveTo(-9.5, -21.5); g.bezierCurveTo(-10.5, -33, 10.5, -33, 9.5, -21.5); g.lineTo(6.5, -21.5); g.lineTo(5.5, -24); g.lineTo(-5.5, -24); g.lineTo(-6.5, -21.5); g.closePath();
  ofFillStroke(g, OLYH_BRONZE, ink, 1.3);
  g.fillStyle = OLYH_BRONZE_L; g.beginPath(); g.ellipse(-3.5, -29, 3, 1.2, -0.3, 0, Math.PI * 2); g.fill();
  // the tall teal horsehair crest, front to back
  g.beginPath(); g.moveTo(-7 * f, -29.5); g.quadraticCurveTo(-2 * f, -40, 8 * f, -37); g.quadraticCurveTo(12 * f, -34, 10 * f, -29); g.quadraticCurveTo(2 * f, -33, -7 * f, -29.5); g.closePath();
  ofFillStroke(g, '#2aa59a', ink, 1.2);
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 0.7; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo((-4 + i * 2.6) * f, -34.6 + Math.abs(i - 2) * 0.7); g.lineTo((-3 + i * 2.6) * f, -31); g.stroke(); }
  ofRR(g, -1.6, -31.6, 3.2, 3, 1); ofFillStroke(g, OLYH_BRONZE_D, ink, 0.7);
} });
defineOutfit('olympushydra', { pip: [['ohPipCloak', {}], ['ohPipArmour', {}], ['ohWreath', {}]], bo: [['ohBoShield', {}], ['ohBoTunic', {}], ['ohBoHelmet', {}]] });

/* ---------- the level ---------- */
OLYHYDRA.def = {
  name: 'Hydra Marsh', world: 43, slot: 4, kind: 'team', mode: 'olympushydra', outfit: 'olympushydra', music: 'olympusMarsh', amb: 'olympusMarsh',
  view3d: true, touch: 'stick', ownStep: true, ownHUD: true, noFalls: true, noTime: false,
  jobs: {
    torch: { title: 'Torch', act: 'burn', legend: '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> run <kbd>Space</kbd> jump <kbd>F</kbd> burn or call a head',
      howTo: ['Hold to burn a stump shut in 5 seconds.', 'Press to wave the torch and call a head.'] },
    sword: { title: 'Sword', act: 'chop', legend: '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> run <kbd>Space</kbd> jump <kbd>F</kbd> chop or cut',
      howTo: ['Chop a neck that is stuck in the mud.', 'Cut ropes, vines and slime.'] },
  },
  legend: {
    pip: '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> run <kbd>Space</kbd> jump',
    bo: '<kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd> run <kbd>Shift</kbd> jump',
  },
  tip: 'Bo chops. Pip burns the stump. Stay close.',
  howTo: ['A head that misses gets stuck in the mud.', 'Bo: chop the stuck neck.', 'Pip: hold to burn the stump in 5 seconds.', 'Too slow and two heads grow back.'],
  act: { label: 'burn', labels: ['burn', 'chop'] },
  map: Array.from({ length: 18 }, () => '.'.repeat(32)),
};
OLYHYDRA.def.map[16] = '.'.repeat(10) + '1' + '.'.repeat(10) + '2' + '.'.repeat(10);
LEVELS.push(OLYHYDRA.def);

// the 3D-only files: the Olympus kit (shared by every World 44 level; loaded once even if listed twice), the outfits,
// the hydra, the marsh
for (const f of ['js/levels/world44/olympus-kit.js', 'js/levels/world44/olympushydra-outfits.js', 'js/levels/world44/olympushydra-beast.js', 'js/levels/world44/olympushydra-scenery.js', 'js/levels/world44/olympushydra-life.js', 'js/levels/world44/olympushydra-detail.js'])
  if (!K3D.files.includes(f)) K3D.files.push(f);

/* ---------- sounds (a marsh: mud, reeds and water; bronze; a vast wet beast) ---------- */
(function () {
  const X = Sfx.extra;
  X.olympushydraMudStep = function () { this.noise(0.12, { type: 'lowpass', f: 500, vol: 0.03 }); };
  X.olympushydraPlankStep = function () { this.tone(160, 0.06, 'triangle', 0.02, 120); };
  X.olympushydraStoneStep = function () { this.tone(900, 0.03, 'square', 0.006, 700); this.noise(0.04, { type: 'highpass', f: 2500, vol: 0.01 }); };
  X.olympushydraJumpSplash = function () { this.noise(0.3, { type: 'bandpass', f: 900, to: 400, q: 1, vol: 0.05 }); };
  X.olympushydraSplash = function () { this.noise(0.6, { type: 'bandpass', f: 1200, to: 300, q: 0.8, vol: 0.09 }); this.tone(220, 0.3, 'sine', 0.03, 90); };
  X.olympushydraSwing = function () { this.noise(0.18, { type: 'bandpass', f: 1800, to: 700, q: 2, vol: 0.06 }); };
  X.olympushydraClang = function () { this.tone(1450, 0.35, 'triangle', 0.05, 1380); this.tone(2210, 0.25, 'sine', 0.025, 2150, 0.01); this.noise(0.08, { type: 'highpass', f: 3000, vol: 0.04 }); };
  X.olympushydraChop = function () { this.noise(0.12, { type: 'bandpass', f: 2200, to: 900, q: 1.5, vol: 0.09 }); this.tone(110, 0.25, 'sine', 0.08, 60, 0.03); this.noise(0.4, { type: 'lowpass', f: 600, vol: 0.05, delay: 0.06 }); };
  X.olympushydraWave = function () { this.noise(0.35, { type: 'bandpass', f: 500, to: 1200, q: 1, vol: 0.05 }); };
  X.olympushydraSearHold = function () { this.noise(0.8, { type: 'highpass', f: 1500, vol: 0.05, a: 0.1 }); this.tone(180, 0.8, 'sawtooth', 0.01, 150); };
  X.olympushydraSearDone = function () { this.tone(520, 0.2, 'triangle', 0.05, 780); this.tone(780, 0.3, 'triangle', 0.04, 1040, 0.12); };
  X.olympushydraSteam = function () { this.noise(1.4, { type: 'highpass', f: 2600, to: 1600, vol: 0.06, a: 0.05 }); };
  X.olympushydraBrambleBurn = function () { this.noise(1.2, { type: 'bandpass', f: 1600, q: 0.7, vol: 0.07 }); for (let k = 0; k < 8; k++) this.tone(2400 + (k % 3) * 400, 0.02, 'square', 0.01, null, 0.1 + k * 0.11); };
  X.olympushydraBurn = function () { this.noise(0.8, { type: 'bandpass', f: 1300, q: 0.8, vol: 0.04, a: 0.1 }); };
  X.olympushydraRopeCut = function () { this.tone(320, 0.08, 'triangle', 0.05, 160); this.noise(0.15, { type: 'highpass', f: 2000, vol: 0.04 }); };
  X.olympushydraBridgeDrop = function () { this.noise(0.5, { type: 'lowpass', f: 400, vol: 0.12, delay: 0.5 }); this.tone(80, 0.5, 'sine', 0.09, 50, 0.5); this.noise(0.8, { type: 'bandpass', f: 800, to: 300, q: 0.7, vol: 0.06, delay: 0.55 }); };
  X.olympushydraBrazierLight = function () { this.noise(0.7, { type: 'bandpass', f: 700, to: 1800, q: 0.7, vol: 0.07 }); this.tone(220, 0.4, 'sine', 0.03, 330); };
  X.olympushydraTorchOut = function () { this.noise(0.6, { type: 'highpass', f: 2200, to: 900, vol: 0.06 }); this.tone(300, 0.3, 'sine', 0.03, 140); };
  X.olympushydraTorchRelight = function () { this.noise(0.4, { type: 'bandpass', f: 900, to: 2000, q: 0.8, vol: 0.06 }); };
  X.olympushydraHeadRise = function () { this.noise(2.4, { type: 'lowpass', f: 300, to: 900, vol: 0.12, a: 0.6 }); this.tone(55, 2.2, 'sawtooth', 0.04, 70); this.tone(82, 1.8, 'sine', 0.05, 62, 0.4); };
  X.olympushydraHeadLook = function () { this.tone(140, 0.4, 'sawtooth', 0.02, 110); this.noise(0.3, { type: 'bandpass', f: 600, q: 3, vol: 0.02 }); };
  X.olympushydraHiss = function () { this.noise(0.9, { type: 'highpass', f: 3200, to: 4200, vol: 0.06, a: 0.15 }); };
  X.olympushydraShadowLock = function () { this.tone(90, 0.25, 'square', 0.03, 70); this.tone(1100, 0.06, 'triangle', 0.02, 900); };
  X.olympushydraStrike = function () { this.noise(0.4, { type: 'lowpass', f: 500, vol: 0.14 }); this.tone(70, 0.4, 'sine', 0.12, 40); };
  X.olympushydraStuck = function () { this.noise(0.6, { type: 'lowpass', f: 700, to: 250, vol: 0.13 }); this.tone(60, 0.5, 'sine', 0.1, 38); this.noise(0.5, { type: 'bandpass', f: 400, q: 2, vol: 0.05, delay: 0.25 }); };
  X.olympushydraStrain = function () { this.tone(90, 0.9, 'sawtooth', 0.03, 140); this.noise(0.7, { type: 'lowpass', f: 600, vol: 0.06 }); };
  X.olympushydraHeadSink = function () { this.noise(1.4, { type: 'lowpass', f: 600, to: 200, vol: 0.07 }); for (let k = 0; k < 5; k++) this.tone(300 + k * 40, 0.05, 'sine', 0.02, 500, 0.3 + k * 0.18); };
  X.olympushydraStumpSplit = function () { this.noise(0.25, { type: 'bandpass', f: 600, q: 1, vol: 0.12 }); this.tone(130, 0.3, 'sawtooth', 0.05, 70); };
  X.olympushydraHeadsUnfold = function () { this.noise(1.8, { type: 'bandpass', f: 400, to: 900, q: 1, vol: 0.06, a: 0.3 }); this.tone(110, 1.6, 'sawtooth', 0.025, 160, 0.2); };
  X.olympushydraSweep = function () { this.noise(0.8, { type: 'bandpass', f: 300, to: 900, q: 0.8, vol: 0.1 }); };
  X.olympushydraGlobSpit = function () { this.tone(220, 0.15, 'sine', 0.06, 500); this.noise(0.2, { type: 'bandpass', f: 900, q: 3, vol: 0.05 }); };
  X.olympushydraGlobLand = function () { this.noise(0.3, { type: 'lowpass', f: 700, vol: 0.08 }); this.tone(140, 0.2, 'sine', 0.05, 80); };
  X.olympushydraGlobCut = function () { this.noise(0.15, { type: 'bandpass', f: 1600, q: 2, vol: 0.07 }); this.tone(600, 0.1, 'sine', 0.04, 300); };
  X.olympushydraPlatesCrack = function () { this.noise(0.2, { type: 'highpass', f: 1800, vol: 0.08 }); this.tone(900, 0.1, 'square', 0.03, 400); this.tone(600, 0.12, 'square', 0.02, 300, 0.1); };
  X.olympushydraGroan = function () { this.tone(46, 3.2, 'sawtooth', 0.05, 38); this.tone(69, 2.8, 'sine', 0.05, 55, 0.3); this.noise(3, { type: 'lowpass', f: 220, vol: 0.08, a: 0.8 }); };
  X.olympushydraStonesRise = function () { this.noise(3, { type: 'lowpass', f: 300, to: 700, vol: 0.08, a: 0.5 }); for (let k = 0; k < 9; k++) this.tone(90 + k * 6, 0.25, 'sine', 0.04, 60, k * 0.33); };
  X.olympushydraReedFolkCheer = function () { for (let k = 0; k < 9; k++) this.tone(700 + (k * 137) % 500, 0.12, 'triangle', 0.012, 900 + (k * 97) % 400, k * 0.06); };
  X.olympushydraOwlHoot = function () { this.tone(420, 0.25, 'sine', 0.03, 380); this.tone(380, 0.45, 'sine', 0.03, 340, 0.35); };
  X.olympushydraHelpOn = function () { [523, 659, 784, 1047].forEach((f, k) => this.tone(f, 0.3, 'triangle', 0.03, null, k * 0.08)); };
  X.olympushydraFinish = function () { this.tone(40, 2.5, 'sine', 0.14, 30); this.noise(2.5, { type: 'lowpass', f: 300, to: 80, vol: 0.14 }); };
})();
