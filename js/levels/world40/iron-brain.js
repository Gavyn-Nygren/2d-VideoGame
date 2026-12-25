/* Pip & Bo - Level 40-1 The Iron Colossus: Part 6 'brain' (The Lantern Head, core 3). */
'use strict';

/* ===== 40-1 Part 6: The Lantern Head (IRON_PHASES.brain) ===========================================================
   Inside the head, scrolling UP. A round room of stacked iron galleries (floors 0..8, 150 px apart; floor 0 is solid,
   the rest are one-way decks), the back of the lantern eye one great amber window behind them, Tick's enormous chair
   at the top with Tick in it, and a glass bulb (the brain) crackling over the chair. Twist: LIGHTNING, and Tick.
   QUARTERS: the middle of each floor q (x 180..780) is quarter q, where arcs jump between brass knobs (ceiling to
   floor) on a pattern: a tell (sparks on the knobs), then the bolt. A rubber MAT in the middle is always safe.
   STAIRS: a step block at one end of each floor (the right on even floors, the left on odd), up to the next floor.
   RODS: earthing rod k stands on floor k (left on even floors, right on odd). Holding it (the action, standing by it)
   switches off quarters k-1 and k; they stay dead `warm` s after letting go. Quarters the pair has left behind, where no
   rod in use reaches, rest by themselves for `rest.quiet` s in every `rest.every`: whoever is down there gets up again.
   THE LEAPFROG (ironLampLeap): at step n the holder holds rod n; the dasher runs from rod n-1 through quarters n-1
   and n to rod n+1 and takes over. Twice round the room: lap 1 is floors 0-3, lap 2 floors 4-7 (two patterns).
   TICK fights for his head: SPANNERS (from step 1, at the dasher: he runs out on the deck above, an orange cross marks the spot,
   then it lands: a bonk), the SWAP lever (from step 2: "SWAP! HA!", 1 s, then for `swap.len` s each held rod kills the WRONG two
   quarters), and on lap 2 the chair's own CLAW (reaches for the holder's rod for `claw.reach` s, then closes: still
   holding is a PLUCK).
   THE CORE (rod 8, the top floor): one holds rod 8 so the bulb's cage goes dead, the other climbs the chair (stool,
   seat; Tick hops about, furious, harmless) and unscrews the bulb (hold the action `core.need` s; it only turns while
   the cage is dead). Then Tick grabs the other end: a tug of war (hold the action and pull left, `core.tug` s). The
   bulb comes out, the eye goes dark, the colour drains from the room, two quiet seconds: core 3.
   Gold help: the arcs fire half as often, the dead quarters get a gold edge, the arcs wait longer, the claw is slow.
   Rivets: 6, along the floors.   Stats (st.stats.brain): zaps, plucks.   Names: ironLamp* / IRONLAMP. */
const IRONLAMP = {
  fl: 150, top: 8, zone: [180, 780], mat: [470, 530], stepH: 75, grab: 26,
  arcsA: [250, 370, 610, 730], arcsB: [310, 420, 580, 680], perA: 2.2, perB: 1.5, tell: [0.35, 0.55], on: [0.55, 0.8],
  warm: 1.2, goldWarm: 2.0, idle: 14, rest: { every: 6.5, quiet: 4 },
  span: { every: 5, tell: 1, goldTell: 1.5, fall: 0.35, lie: 1.2, r: 18 },
  swap: { every: 9, warn: 1, len: 2.5 },
  claw: { every: 8, reach: 1.2, goldReach: 2.0, shut: 0.35, back: 0.6 },
  core: { stool: [520, 580, -1255], seat: [580, 700, -1310], back: [700, 728, -1470], bulb: 640, bulbY: -1398, reach: 62, need: 3, tug: 1.2, decay: 0.15 },
  camLo: -470, camHi: -1660,
  rivets: [[300, -164], [660, -314], [250, -464], [600, -614], [400, -764], [700, -914]],
};
const ironLampY = q => -IRONLAMP.fl * q;   // floor q's deck top
const ironLampRodX = k => (k % 2 === 0 ? 40 : 920);
const ironLampStairs = q => (q % 2 === 0 ? [800, 870] : [90, 160]);
const ironLampFloorOf = p => Math.max(0, Math.min(IRONLAMP.top, Math.floor((-(p.y + p.h) + 20) / IRONLAMP.fl)));
const ironLampInZone = x => x > IRONLAMP.zone[0] && x < IRONLAMP.zone[1];
const ironLampOnMat = x => x > IRONLAMP.mat[0] + 4 && x < IRONLAMP.mat[1] - 4;
const ironLampGold = st => ironHasGold(st, 'brain');
// a quarter's arcs: [{ x, s }] where s is 'off' | 'tell' | 'on' (pattern A, and on lap 2 pattern B too)
function ironLampArcState(st, per, off) {
  const K = IRONLAMP, ph = st.ph, P = per * (ironLampGold(st) ? 2 : 1);
  const s = (((ph.t + off) / P) % 1 + 1) % 1;
  return s >= K.on[0] && s < K.on[1] ? 'on' : s >= K.tell[0] && s < K.tell[1] ? 'tell' : 'off';
}
function ironLampArcs(st, q) {
  const K = IRONLAMP, out = [];
  K.arcsA.forEach((x, i) => out.push({ x, s: ironLampArcState(st, K.perA, i * 0.61 + q * 0.37) }));
  if (q >= 4) K.arcsB.forEach((x, i) => out.push({ x, s: ironLampArcState(st, K.perB, i * 0.47 + q * 0.29 + 0.7) }));
  return out;
}
// can a hero run from xa to xb through the live quarter q now, past every knob while its bolt is off? (what a person can
// read off the knobs: the computer uses it to cross a quarter that nobody earths)
function ironLampCanRun(st, q, xa, xb) {
  if (ironLampDead(st, q)) return true;
  const K = IRONLAMP, ph = st.ph, dir = Math.sign(xb - xa), far = Math.abs(xb - xa), at = d => clamp(d, 0, far) / PHYS.maxRun + 0.06;
  const clear = (x, per, off) => {
    const d = (x - xa) * dir;
    if (d < -20 || d > far + 20) return true;
    const t0 = ph.t; let ok = true;
    for (let u = Math.max(0, at(d - 24) - 0.08); u <= at(d + 24) + 0.18 && ok; u += 0.04) { ph.t = t0 + u; ok = ironLampArcState(st, per, off) !== 'on'; }
    ph.t = t0;
    return ok;
  };
  return K.arcsA.every((x, i) => clear(x, K.perA, i * 0.61 + q * 0.37)) && (q < 4 || K.arcsB.every((x, i) => clear(x, K.perB, i * 0.47 + q * 0.29 + 0.7)));
}
// the quarters a held rod k kills (the SWAP lever kills the wrong two)
const ironLampKills = (st, k) => (st.ph.swap.st === 'on' ? [k - 2, k + 1] : [k - 1, k]);

function ironLampSetup(st, L) {
  const ph = st.ph, K = IRONLAMP;
  ph.first = L.def.first || 0;
  ph.t = 0; ph.n = 0; ph.holder = ph.first; ph.awayT = 0;
  ph.rods = []; for (let k = 0; k <= K.top; k++) ph.rods.push({ k, x: ironLampRodX(k), held: -1, glow: 0 });
  ph.qs = []; for (let q = 0; q <= K.top; q++) ph.qs.push({ q, held: false, deadT: 0, arcs: [] });
  ph.span = { st: 'wait', t: 0, x: 0, q: 0, y: 0 };
  ph.swap = { st: 'wait', t: 0 };
  ph.claw = { st: 'wait', t: 0, k: 0 };
  ph.core = { st: 'shut', prog: 0, tug: 0, t: 0, spark: 0, fade: 0, out: 0 };
  st.cam = { x: 0, y: K.camLo };
  const sx = [ironLampRodX(0), ironLampRodX(0) + 70];
  G.players.forEach((p, k) => Object.assign(p, { x: sx[k === ph.first ? 0 : 1] - p.w / 2, y: -p.h, vx: 0, vy: 0, face: 1, grounded: true, alive: true }));
  ph.safePt = [{ x: sx[0], y: 0 }, { x: sx[1], y: 0 }];
  ironRivetsSetup(st, K.rivets);
  const s = ironStats(st); Object.assign(s, { zaps: s.zaps || 0, plucks: s.plucks || 0, bonks: s.bonks || 0 });
  Object.assign(st.tick, { hidden: false, x: 672, y: K.core.seat[2], face: -1, pose: 'sit', s: 1.1, mood: 'cross' });
  ph.room = [0, 960];
  ph.solids = [{ x0: -60, y0: 0, x1: 1020, y1: 90, kind: 'floor' }, { x0: -60, y0: -1800, x1: 0, y1: 90, kind: 'wall' }, { x0: 960, y0: -1800, x1: 1020, y1: 90, kind: 'wall' },
    { x0: -60, y0: -1800, x1: 1020, y1: -1720, kind: 'ceil' }];
  for (let q = 1; q <= K.top; q++) ph.solids.push({ x0: 0, x1: 960, y0: ironLampY(q), y1: ironLampY(q) + 14, one: true, kind: 'deck' });
  for (let q = 0; q < K.top; q++) { const [a, b] = ironLampStairs(q); ph.solids.push({ x0: a, x1: b, y0: ironLampY(q) - K.stepH, y1: ironLampY(q), kind: 'step', q }); }
  const C = K.core, T = ironLampY(K.top);
  ph.stool = { x0: C.stool[0], x1: C.stool[1], y0: C.stool[2], y1: T, kind: 'stool' };
  ph.seat = { x0: C.seat[0], x1: C.seat[1], y0: C.seat[2], y1: T, kind: 'seat' };
  ph.solids.push(ph.stool, ph.seat, { x0: C.back[0], x1: C.back[1], y0: C.back[2], y1: T, kind: 'chairback' });
}

/* --- the step --- */
// down never drops through a deck here (the galleries are one-way only from below); the climber is held in place
function ironLampCtl(p, dt) {
  const ph = G.mst && G.mst.ph, real = p.input;
  // both hands on the bulb: neither steps nor hops shake them loose (letting go of the button does)
  if (ph && ph.core && ph.core.lock === p.id) { p.input = Object.assign({}, real, { left: false, right: false, jump: false, up: false }); p.pendingJump = false; p.vx = 0; }
  try { control(p, dt); } finally { p.input = real; }
  p.dropT = 0;
}
function ironLampStep(st, dt) {
  const ph = st.ph, ps = G.players;
  ph.t += dt;
  if (st.idle) { ironCoast(st, dt, ph.solids); ironLampCamera(st, dt); ironLampTickPose(st, dt); return; }
  if (ph.core.st === 'out') { ironLampOut(st, dt); return; }
  for (const p of ps) ironBody(p, dt, ph.solids, { partner: true, ctl: ironLampCtl });
  ironTrack(st);
  ironLampRods(st, dt);
  ironLampZaps(st);
  ironLampLeap(st, dt);
  ironLampTick(st, dt);
  ironLampCore(st, dt);
  ironLampTickPose(st, dt);
  ironLampCamera(st, dt);
  ironRivetsStep(st, dt);
}
function ironLampGoldNow(st) { ironGoldOnce(st, 'brain', 'Gold help! The lightning fires half as often, and the safe floors have a gold edge.'); }
const ironLampMissed = st => { if (ironMiss(st, 'brain') >= IRON.goldAfter) ironLampGoldNow(st); };
/* --- rods: hold to earth; the quarters they kill --- */
function ironLampRods(st, dt) {
  const ph = st.ph, K = IRONLAMP, warm = ironLampGold(st) ? K.goldWarm : K.warm;
  for (const q of ph.qs) q.held = false;
  for (const r of ph.rods) {
    const was = r.held;
    r.held = -1;
    for (const p of G.players) {
      if (!p.alive || !p.grounded || p.stun > 0 || !p.input.act || p.ground && p.ground.head) continue;
      if (ironLampFloorOf(p) === r.k && Math.abs(p.x + p.w / 2 - r.x) < K.grab) r.held = p.id;
    }
    if (r.held >= 0 && was < 0) Sfx.play('ironlampRodOn');
    if (r.held < 0 && was >= 0) Sfx.play('ironlampRodOff');
    r.glow += ((r.held >= 0 ? 1 : 0) - r.glow) * Math.min(1, dt * 8);
    if (r.held >= 0) for (const q of ironLampKills(st, r.k)) if (q >= 0 && q <= K.top) ph.qs[q].held = true;
  }
  for (const q of ph.qs) {
    if (q.held) q.deadT = warm; else q.deadT = Math.max(0, q.deadT - dt);
    if (!q.held && q.q < ph.n - 1) q.deadT = Math.max(q.deadT, K.rest.quiet - (ph.t + q.q * 1.7) % K.rest.every);
    const live = !q.held && q.deadT <= 0;
    const old = q.arcs;
    q.arcs = live ? ironLampArcs(st, q.q) : [];
    // a crackle for an arc firing on screen (one at a time)
    for (let i = 0; i < q.arcs.length; i++) if (q.arcs[i].s === 'on' && !(old[i] && old[i].s === 'on')) { const y = ironLampY(q.q) - 70; if (y > st.cam.y - 40 && y < st.cam.y + H + 40 && !(ph.zzT > 0)) { Sfx.play('ironlampArc'); ph.zzT = 0.35; } }
  }
  ph.zzT = (ph.zzT || 0) - dt;
}
const ironLampDead = (st, q) => q < 0 || q > IRONLAMP.top || st.ph.qs[q].held || st.ph.qs[q].deadT > 0;
// an arc that is on hits anyone in its column between the knobs: zapped back to the last safe spot
function ironLampZaps(st) {
  const ph = st.ph, K = IRONLAMP;
  for (let q = 0; q < K.top; q++) {
    const Q = ph.qs[q];
    if (!Q.arcs.length) continue;
    const y = ironLampY(q);
    for (const a of Q.arcs) {
      if (a.s !== 'on') continue;
      for (const p of G.players) {
        if (!p.alive || st.safe[p.id] > 0) continue;
        const cx = p.x + p.w / 2;
        if (Math.abs(cx - a.x) < 12 && p.y + p.h > y - 136 && p.y < y) {
          const to = ph.safePt[p.id];
          if (ironClang(st, p, { kind: 'zap', word: 'ZZAP!', to: { x: to.x, y: to.y } })) { ironStats(st).zaps++; Sfx.play('ironlampZap'); ironLampMissed(st); }
        }
      }
    }
  }
  // remember each hero's last safe spot (a rod end, the stairs, a mat)
  for (const p of G.players) {
    if (!p.alive || !p.grounded || (p.ground && p.ground.head)) continue;
    const cx = p.x + p.w / 2;
    if (!ironLampInZone(cx) || ironLampOnMat(cx)) ph.safePt[p.id] = { x: cx, y: p.y + p.h };
  }
}
// the leapfrog: whoever reaches the next rod holds it from now on (as a rule the dasher). And when the holder has walked
// off from the rod, whoever takes hold of it is the holder
function ironLampLeap(st, dt) {
  const ph = st.ph, K = IRONLAMP, near = (p, k, d) => p.alive && p.grounded && ironLampFloorOf(p) === k && Math.abs(p.x + p.w / 2 - ironLampRodX(k)) < d;
  // (standing about beside it without ever holding it counts as walked off too: the other one comes and takes it)
  ph.idleT = ph.rods[ph.n].held >= 0 ? 0 : (ph.idleT || 0) + dt;
  ph.awayT = near(G.players[ph.holder], ph.n, 70) && ph.idleT < K.idle ? 0 : ph.awayT + dt;
  if (ph.awayT > 0.5 && ph.core.st === 'shut' && ph.rods[ph.n].held === 1 - ph.holder) { ph.holder = 1 - ph.holder; ph.awayT = 0; }
  if (ph.n >= K.top) return;
  // (somebody who dashed on through the lightning counts too, however far up)
  let k = 0; const dash = [G.players[1 - ph.holder], G.players[ph.holder]].find(p => (k = ironLampFloorOf(p)) > ph.n && near(p, k, 34));
  if (dash) {
    const from = ph.n;
    ph.n = k; ph.holder = dash.id; ph.awayT = ph.idleT = 0; ironNext(st); ironCelebrate(st, 0.3);
    ph.claw = { st: 'wait', t: 0, k: 0 };
    if (k === K.top) { ironNews(st, 'The top! Hold rod 9 so the bulb goes dead. ' + NAMES[1 - dash.id] + ': climb the chair!'); ironSay(st, 'NOT THE CHAIR. NOBODY SITS IN THE CHAIR.', 2.4, { caption: false }); }
    else if (k >= 4 && from < 4) { ironNews(st, 'Once round! Lap 2: the lightning doubles up.'); ironSay(st, 'Right. Arms! Get them!', 2, { caption: false }); }
    else ironNews(st, 'Rod ' + (k + 1) + ' of 9! ' + NAMES[dash.id] + ' holds it, ' + NAMES[1 - dash.id] + ' runs up.');
  }
}
/* --- Tick's attacks: spanners, the swap lever, the claw --- */
function ironLampTick(st, dt) {
  const ph = st.ph, K = IRONLAMP, n = ph.n, gold = ironLampGold(st);
  const dash = G.players[1 - ph.holder];
  // spanners at the dasher (from step 1)
  const S = ph.span; S.t += dt;
  if (S.st === 'wait' && n >= 1 && n < K.top && S.t >= K.span.every) {
    const q = ironLampFloorOf(dash), cx = dash.x + dash.w / 2, dir = q % 2 === 0 ? 1 : -1;
    if (dash.alive && dash.grounded && ironLampInZone(cx) && q <= n && !(st.safe[dash.id] > 0)) {
      let x = clamp(cx + dir * 46, K.zone[0] + 20, K.zone[1] - 20);
      if (ironLampOnMat(x)) x = K.mat[0] - 20 * dir;
      Object.assign(S, { st: 'tell', t: 0, x, q, y: ironLampY(q), x0: 480 + (x < 480 ? 300 : -300) });
      Sfx.play('ironlampSpannerWhistle');
    } else S.t = K.span.every - 0.5;
  } else if (S.st === 'tell' && S.t >= (gold ? K.span.goldTell : K.span.tell)) { S.st = 'fall'; S.t = 0; }
  else if (S.st === 'fall' && S.t >= K.span.fall) {
    S.st = 'lie'; S.t = 0; Sfx.play('ironlampSpannerClank');
    ironWord(st, 'CLANK', S.x, S.y - 30, 14, { life: 0.7, rise: 8, col: 'steam' });
    for (const p of G.players) {
      if (!p.alive || st.safe[p.id] > 0 || ironLampFloorOf(p) !== S.q) continue;
      if (Math.abs(p.x + p.w / 2 - S.x) < K.span.r && p.y + p.h > S.y - 40) {
        if (ironClang(st, p, { kind: 'bonk', word: 'BONK!', fromX: S.x })) { ironStats(st).bonks++; ironLampMissed(st); }
      }
    }
  } else if (S.st === 'lie' && S.t >= K.span.lie) { S.st = 'wait'; S.t = 0; }
  // the swap lever (from step 2; not at the top)
  const W2 = ph.swap; W2.t += dt;
  if (W2.st === 'wait' && n >= 2 && n < K.top && W2.t >= K.swap.every) { W2.st = 'warn'; W2.t = 0; ironSay(st, 'SWAP! HA!', 1.6, { caption: false }); Sfx.play('ironlampSwapLever'); }
  else if (W2.st === 'warn' && W2.t >= K.swap.warn) { W2.st = 'on'; W2.t = 0; Sfx.play('ironlampSwapThrow'); ironNews(st, 'Tick swapped the rods! Wait on a mat or the stairs.'); }
  else if (W2.st === 'on' && W2.t >= K.swap.len) { W2.st = 'wait'; W2.t = 0; Sfx.play('ironlampSwapBack'); }
  else if (W2.st !== 'wait' && n >= K.top) { W2.st = 'wait'; W2.t = 0; }
  // the chair's claw on lap 2: it reaches for the holder's rod
  const C = ph.claw, reach = gold ? K.claw.goldReach : K.claw.reach; C.t += dt;
  if (C.st === 'wait' && n >= 4 && n < K.top && C.t >= K.claw.every) { Object.assign(C, { st: 'reach', t: 0, k: n }); Sfx.play('ironlampClawWhirr'); }
  else if (C.st === 'reach' && C.t >= reach) {
    C.st = 'shut'; C.t = 0; Sfx.play('ironlampClawSnap');
    const r = ph.rods[C.k];
    if (r.held >= 0) {
      const p = G.players[r.held];
      if (ironClang(st, p, { kind: 'pluck', word: 'PLUCK!', fromX: r.x })) { ironStats(st).plucks++; ironLampMissed(st); r.held = -1; }
    }
  } else if (C.st === 'shut' && C.t >= K.claw.shut) { C.st = 'back'; C.t = 0; }
  else if (C.st === 'back' && C.t >= K.claw.back) { C.st = 'wait'; C.t = 0; }
}
/* --- the core: the bulb, the unscrewing, the tug of war --- */
function ironLampCore(st, dt) {
  const ph = st.ph, K = IRONLAMP, C = K.core, c = ph.core;
  c.lock = -1;
  if (ph.n < K.top) return;
  const climber = G.players[1 - ph.holder];
  const on = climber.alive && climber.grounded && climber.ground === ph.seat && Math.abs(climber.x + climber.w / 2 - C.bulb) < C.reach;
  const dead = ph.qs[K.top].held;
  if (c.st === 'shut') {
    if (on && climber.input.act) {
      c.lock = climber.id;
      if (dead) { c.prog += dt; if (!(c.sqT > 0)) { Sfx.play('ironlampUnscrew'); c.sqT = 0.4; } }
      else { c.spark += dt; if (!(c.spT > 0)) { Sfx.play('ironlampSpark'); c.spT = 0.3; } }
    }
    c.sqT = (c.sqT || 0) - dt; c.spT = (c.spT || 0) - dt;
    if (c.prog >= C.need) {
      c.st = 'tug'; c.t = 0; Sfx.play('ironlampTickGrab');
      ironSay(st, 'MINE! LET GO! THAT IS MY THINKING!', 2.2, { caption: false });
      ironNews(st, 'Tick has the other end! Hold ' + ironKey(climber.id, 'act') + ' and pull left!');
    }
  } else if (c.st === 'tug') {
    c.t += dt;
    const pull = on && climber.input.act && climber.input.left;
    if (on && climber.input.act) c.lock = climber.id;
    if (pull) { c.tug += dt; if (!(c.tgT > 0)) { Sfx.play('ironlampTug'); c.tgT = 0.3; } } else c.tug = Math.max(0, c.tug - C.decay * dt);
    c.tgT = (c.tgT || 0) - dt;
    if (c.tug >= C.tug) {
      c.st = 'out'; c.t = 0; Sfx.play('ironlampBulbOut');
      ironWord(st, 'POP!', C.bulb - 20, C.bulbY - 40, 30, { life: 1.1, rise: 12 });
    }
  }
}
// the bulb is out: the eye goes dark, the colour drains from the room, two quiet seconds, then the part is won
function ironLampOut(st, dt) {
  const ph = st.ph, c = ph.core;
  c.t += dt; c.out = Math.min(1, c.t / 0.6); c.fade = clamp((c.t - 0.5) / 1.4, 0, 1);
  ironCoast(st, dt, ph.solids);
  ironLampTickPose(st, dt);
  ironLampCamera(st, dt);
  if (c.t > 0.8 && !c.dark) { c.dark = true; Sfx.play('ironlampEyeDark'); }
  if (c.t > 3.4 && !st.cut) ironPhaseDone(st, { core: true, say: '...Oh. It has gone all quiet in my head.' });
}
// Tick: sits in his chair working the pedals; hops about on the seat when someone climbs it; hangs on in the tug
function ironLampTickPose(st, dt) {
  const ph = st.ph, K = IRONLAMP, C = K.core, c = ph.core, T = st.tick;
  T.hidden = false; T.ride = -1;
  if (c.st === 'out') {
    // dragged off the chair, a bump to the floor, a sulk
    const k = Math.min(1, c.t / 0.9);
    T.x = 690 + k * 50; T.y = k < 1 ? C.seat[2] + (ironLampY(K.top) - C.seat[2]) * k * k : ironLampY(K.top); T.pose = k < 1 ? 'gasp' : 'sulk'; T.face = -1;
    return;
  }
  if (c.st === 'tug') { T.x = C.bulb + 26 - Math.min(1, c.tug / C.tug) * 14; T.y = C.bulbY + 64; T.pose = 'hang'; T.face = -1; return; }
  const cl = G.players[1 - ph.holder];
  const up = ph.n >= K.top && cl.alive && cl.ground === ph.seat;
  if (up) { T.pose = 'stamp'; T.x = 676 + Math.sin(ph.t * 3) * 10; T.y = C.seat[2]; T.face = cl.x + cl.w / 2 < T.x ? -1 : 1; }
  else {
    T.x = 672; T.y = C.seat[2]; T.face = -1;
    T.pose = ph.swap.st === 'warn' || ph.claw.st === 'reach' ? 'point' : ph.span.st === 'tell' ? 'shout' : 'sit';
  }
}
// the camera: between the two, up the room
function ironLampCamera(st, dt) {
  const ps = G.players.filter(p => p.alive);
  if (!ps.length) return;
  const K = IRONLAMP, mid = ps.reduce((a, p) => a + p.y + p.h, 0) / ps.length;
  const ty = clamp(mid - 330, K.camHi, K.camLo);
  st.cam.x = 0; st.cam.y += (ty - st.cam.y) * Math.min(1, dt * 2.5);
}

/* --- the plan --- */
// a quarter the dasher may run now: dead because a rod is held now (or has a good while left), and no swap coming
function ironLampSafeQ(st, q) {
  const ph = st.ph;
  if (q < 0 || q >= IRONLAMP.top) return true;
  if (ph.swap.st === 'warn') return false;
  const Q = ph.qs[q];
  return Q.held || Q.deadT > 0.6;
}
function ironLampPlan(st) {
  const ph = st.ph, K = IRONLAMP, out = [{}, {}], h = ph.holder, d = 1 - h, n = ph.n;
  const C = ph.claw, clawNear = C.st === 'reach' || C.st === 'shut';
  out[h] = { why: 'hold', k: n, x: ironLampRodX(n), hold: 'act', say: clawNear ? 'The claw! Let go and step back.' : 'Hold ' + ironKey(h, 'act') + ' on the rod.' };
  // the holder has been away from the rod for a while: the other one takes it over
  if (ph.awayT > 5 && ph.core.st === 'shut' && Math.abs(ironLampFloorOf(G.players[d]) - n) < 2) out[d] = { why: 'hold', k: n, x: ironLampRodX(n), hold: 'act', say: 'Nobody is on rod ' + (n + 1) + '. Hold it!' };
  else if (n < K.top) {
    const q = ironLampFloorOf(G.players[d]);
    const ok = ironLampSafeQ(st, Math.min(q, n));
    out[d] = { why: 'dash', k: n + 1, x: ironLampRodX(n + 1), say: ph.swap.st !== 'wait' ? 'SWAP! Wait on a mat or the stairs.' : ok ? 'Lightning off! Run up to rod ' + (n + 2) + '.' : 'Wait for the lightning to stop.' };
  } else {
    const c = ph.core;
    if (c.st === 'tug') out[d] = { why: 'tug', x: K.core.bulb, hold: 'act', say: 'Pull! Hold ' + ironKey(d, 'act') + ' and pull left!' };
    else out[d] = { why: 'bulb', x: K.core.bulb, hold: 'act', say: G.players[d].ground === ph.seat ? 'Unscrew the bulb: hold ' + ironKey(d, 'act') + '.' : 'Climb the chair to the bulb.' };
  }
  return out;
}
// the button prompts and pointers of the moment, one a player
function ironLampAsks(st) {
  const ph = st.ph, K = IRONLAMP, P = ironLampPlan(st), C = ph.claw, c = ph.core; if (c.st === 'out') return null;
  return G.players.map((p, id) => {
    const q = P[id] || {}, w = q.why, cx = p.x + p.w / 2, f = ironLampFloorOf(p), pt = (x, y, text) => { HUD.point(x, y, { id, text }); return null; };
    if (!p.alive || !w) return null;
    if (w === 'hold') {
      if (f !== q.k || Math.abs(cx - q.x) > K.grab - 2) return pt(q.x, ironLampY(q.k) - 112, 'Rod ' + (q.k + 1));
      if (C.k === q.k && (C.st === 'reach' || C.st === 'shut')) return ph.rods[q.k].held === id ? [q.k % 2 ? 'left' : 'right', 'The claw! Let go'] : null;
      return ph.rods[q.k].held === id ? null : ['act', 'Hold the rod'];
    }
    if (w === 'dash' || f < K.top) {   // up the stairs, floor by floor
      const y = ironLampY(f), ok = ironLampSafeQ(st, Math.min(f, ph.n)); if (w === 'dash' && f >= q.k) return pt(q.x, ironLampY(q.k) - 112, 'Rod ' + (q.k + 1));
      if (!ok && ironLampInZone(cx)) return ironLampOnMat(cx) ? null : pt((K.mat[0] + K.mat[1]) / 2, y - 24, 'Safe mat');
      if (!ok) return null;
      if (p.ground && p.ground.kind === 'step') return ['jump', 'Up!'];
      const [a, b] = ironLampStairs(f); return !p.grounded && cx > a - 30 && cx < b + 30 ? null : pt((a + b) / 2, y - 96, 'Up here');
    }
    if (p.ground !== ph.seat) return p.grounded ? pt(K.core.bulb, K.core.bulbY - 74, 'The bulb') : null;
    return w === 'tug' ? [['act', 'left'], 'Hold: pull!', { under: true }] : ph.qs[K.top].held ? ['act', 'Hold: unscrew it', { under: true }] : ['act', 'Hold while ' + NAMES[1 - id] + ' is on rod 9', { under: true }];
  });
}
// what the heroes do with their hands
function ironLampHero(st, p) {
  const ph = st.ph, C = IRONLAMP.core, c = ph.core, cx = p.x + p.w / 2, r = ph.rods.find(q => q.held === p.id), climber = p.id === 1 - ph.holder;
  if (c.st === 'out') return climber ? { pose: 'carry', mood: 'happy' } : { pose: c.t < 1.6 ? 'cheer' : 'none', mood: 'wow', gaze: [0.6, -0.6] };
  if (r) { const d = r.x < cx ? -1 : 1, x = clamp(r.x - cx, -20, 20); return { hands: [[x, -34], [x, -25]], face: d, tilt: -d * 0.06, mood: ph.claw.st === 'reach' && ph.claw.k === r.k ? 'scared' : 'fierce', gaze: [d * 0.4, -0.4] }; }
  if (c.lock === p.id) { const x = clamp(C.bulb - cx, -24, 24), t = c.st === 'tug'; return { hands: [[x - 11, -47], [x + 11, -47]], face: t ? 1 : x < 0 ? -1 : 1, tilt: t ? -0.22 + Math.sin(ph.t * 22) * 0.04 : Math.sin(c.prog * 8) * 0.08, mood: 'fierce', gaze: [0.2, -0.9] }; }
  return null;
}

IRON_PHASES.brain = {
  setup(st, L) { ironLampSetup(st, L); },
  step(st, dt) { ironLampStep(st, dt); },
  plan(st) { return ironLampPlan(st); },
  busy(st) { return st.ph.core.st === 'out'; },
  labels(st) {
    const ph = st && st.ph;
    if (!ph || !ph.core || ph.n < IRONLAMP.top) return ['earth', 'earth'];
    const w = ['earth', 'earth']; w[1 - ph.holder] = ph.core.st === 'tug' ? 'pull' : 'unscrew'; return w;
  },
  asks(st) { return ironLampAsks(st); },
  hero(st, p) { return ironLampHero(st, p); },
  // both heroes and the floor above them; at the top the whole chair with the bulb over it
  eye(st) {
    const ph = st.ph, top = ph.n >= IRONLAMP.top && G.players.every(p => !p.alive || p.y + p.h < ironLampY(IRONLAMP.top) + 10);   // (the chair, once both are up there)
    return top ? { z: 1.2, min: 1, pad: [120, 60], foot: -1130, box: [0, -1720, 960, 90], keep: [[560, -1500, 800, -1190]], rate: 2.6 } : { z: 1.2, min: 1, pad: [130, 96], box: [0, -1720, 960, 90], rate: 2.6 };
  },
  sky(st) { ILA.skyAll(st); },
  back(st) { ILA.back(st); },
  draw(st) { ILA.draw(st); },
  music() { return { song: 'ironworks', amb: 'ironBelly' }; },
  stat(st) { const s = st.stats.brain; return s ? { label: 'Zaps', value: s.zaps || 0 } : null; },
};

/* --- sounds --- */
Sfx.extra.ironlampArc = function () { this.noise(0.18, { type: 'highpass', f: 3500, to: 1800, vol: 0.035 }); this.tone(120, 0.15, 'sawtooth', 0.02, 60); };
Sfx.extra.ironlampZap = function () { this.noise(0.35, { type: 'bandpass', f: 2400, to: 900, vol: 0.06 }); this.tone(880, 0.2, 'square', 0.025, 110); };
Sfx.extra.ironlampRodOn = function () { this.tone(220, 0.25, 'sine', 0.03, 330); this.noise(0.15, { type: 'lowpass', f: 600, vol: 0.02 }); };
Sfx.extra.ironlampRodOff = function () { this.tone(330, 0.2, 'sine', 0.02, 200); };
Sfx.extra.ironlampSpannerWhistle = function () { this.tone(1400, 0.8, 'sine', 0.012, 700, 0.1); };
Sfx.extra.ironlampSpannerClank = function () { this.tone(1300, 0.08, 'square', 0.03, 900); this.tone(1700, 0.12, 'triangle', 0.025, null, 0.05); this.noise(0.1, { type: 'highpass', f: 2500, vol: 0.02 }); };
Sfx.extra.ironlampSwapLever = function () { this.tone(400, 0.1, 'square', 0.025, 300); this.tone(300, 0.1, 'square', 0.025, 200, 0.12); };
Sfx.extra.ironlampSwapThrow = function () { this.noise(0.2, { type: 'bandpass', f: 800, vol: 0.04 }); this.tone(90, 0.3, 'sine', 0.05, 50); };
Sfx.extra.ironlampSwapBack = function () { this.tone(260, 0.12, 'square', 0.02, 340); };
Sfx.extra.ironlampClawWhirr = function () { this.tone(140, 1.0, 'sawtooth', 0.015, 260); };
Sfx.extra.ironlampClawSnap = function () { this.tone(600, 0.05, 'square', 0.04, 200); this.noise(0.08, { type: 'highpass', f: 1800, vol: 0.04 }); };
Sfx.extra.ironlampUnscrew = function () { this.tone(900, 0.12, 'triangle', 0.015, 1100); this.tone(700, 0.1, 'triangle', 0.012, 850, 0.15); };
Sfx.extra.ironlampSpark = function () { this.noise(0.12, { type: 'highpass', f: 4000, vol: 0.03 }); };
Sfx.extra.ironlampTickGrab = function () { this.tone(500, 0.08, 'square', 0.03, 700); this.tone(700, 0.08, 'square', 0.03, 1000, 0.09); };
Sfx.extra.ironlampTug = function () { this.tone(180, 0.2, 'triangle', 0.03, 140); this.noise(0.15, { type: 'lowpass', f: 400, vol: 0.02 }); };
Sfx.extra.ironlampBulbOut = function () { this.noise(0.25, { type: 'highpass', f: 1500, vol: 0.06 }); this.tone(1200, 0.12, 'sine', 0.05, 400); this.tone(220, 1.4, 'sine', 0.04, 55, 0.1); };
Sfx.extra.ironlampEyeDark = function () { this.tone(110, 2.2, 'sine', 0.035, 40); this.noise(1.8, { type: 'lowpass', f: 900, to: 120, vol: 0.03, a: 0.2 }); };

ironRoom('brain', {
  jobs: {
    both: { act: ['earth', 'unscrew', 'pull'], legend: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump <kbd>F</kbd> hold an earthing rod',
      howTo: ['A held rod switches off the lightning near it. The other dashes to the next rod.', 'At the top, hold to unscrew the bulb, then hold and pull left.'] },
  },
  act: { label: 'earth', labels: ['earth', 'earth'] },
  tip: IRON_PARTS.brain.tip,
});
