/* Pip & Bo - Level 40-1 The Iron Colossus: Part 3 'fists' (The Fists). */
'use strict';

/* ===== 40-1 Part 3: The Fists (IRON_PHASES.fists) ====================================================================
   It has noticed you. Make it punch itself. A wide stage on the Colossus's chest (two screens, the camera slides
   sideways): the chest ledge, split in two by the breastbone pillar, and the sternum plate above it. Its head leans in
   at the top with the LANTERN EYE; Superhero City at dusk goes by far below, mirrored in its glass towers.
   THE EYE (the spotlight): a cone of lamplight that hunts a hero in the live lock's zone. A taunt LOCKS it on: it
   follows the last hero to taunt until they leave the zone (a partner walking about never steals it); with no taunt
   it drifts after whoever moved last but never narrows. Held on the taunter `hold` s (a rust ring closes round the
   pool), it NARROWS: a fist rises (`rise` s, a "skree..." and its shadow) and slams where that hero stood when it
   narrowed (anywhere within `snapR` of the lock snaps to the lock): KLANG. Under it (within `hitR`) is a Clang.
   Until the pair has done it twice a hint shows each hero where to go and what to press (ironFistAsks).
   THE THREE CHEST LOCKS. A slam within `crackR` of a lock cracks it (three cracks break it). After a slam the fist is
   STUCK for `stuck` s: its forearm is a ramp up to the elbow, and a hero holding the action on the elbow for `pullT` s
   pulls the elbow pin a third of the way out. The eye stays on its target the whole time it is stuck, and anyone it
   sees on the arm is shrugged off: so one is the DECOY (taunt on the lock, step off once it narrows, stay in sight
   and off the arm) and one is the PULLER (wait beside the lock on the arm's side, run up the arm the moment it lands).
   Nobody can do both. No pull in time: the fist pulls back and SWEEPS the zone at floor height (jump it).
   A lock is done when it has three cracks and three pulls: its arm drops LIMP across the gap, the bridge to the next
   one, and the weight on its chain drops: it stands under the plate's end, a step up for whoever is below (`weight`).
   A shutter (`gate`) keeps the plate shut until lock 1 is off. Decoy and puller stay the same all the way.
   Lock 1 (left ledge): the right fist. Lock 2 (right ledge): the left fist. Lock 3 (on the sternum plate): both its arms
   hang limp now, so a pair of red spare ones unfolds and takes turns. Then the chest hatch falls open: both jump in.
   From lock 2 Tick drops WIND-UP MICE (they trip you; land on one to wind it down). At lock 3 the chimney coughs SOOT
   clouds over the plate for 3 s (they only hide things; the eye's light still cuts through).
   GOLD HELP after IRON.goldAfter misses (Clangs, sweeps): the fist stays stuck `goldStuck` s, and a gold ring shows
   where a slam will land.   Rivets: 8.   Stats (st.stats.fists): slams, pulls, mice.
   Names: ironFist* / IRONFIST*, sounds ironfist*. */
const IRONFIST = {
  W: 1920, camY: -470, plateY: -190, plate: [740, 1180], pillar: [940, 980], gate: 1076, weight: { x: [664, 1196], w: 60, h: 96 },
  eye: { x: 960, y: -392, v: 560, vStuck: 320, hold: 0.8, near: 40, see: 36 },
  rise: 1.3, goldRise: 1.8, hitR: 56, crackR: 40, snapR: 74, stuck: 4.2, goldStuck: 7, goldHold: 3, pullT: 1.5, tellT: 0.8, sweepV: 820, cool: 1.0, taunt: 3.0,
  fist: { hw: 50, h: 90 }, elbowW: 80, elbowUp: 150,
  // the locks: x, the surface they sit on, the zone, the elbow side of each slam in turn, forearm length, slam range
  locks: [
    { x: 380, y: 0, zone: 0, sides: [1], len: 216, range: [80, 424], safe: 150 },
    { x: 1540, y: 0, zone: 1, sides: [-1], len: 216, range: [1496, 1860], safe: 1790 },
    { x: 960, y: -190, zone: 2, sides: [-1, 1], len: 120, range: [900, 1020], safe: 0 },
  ],
  mice: { every: 6, max: 2, v: 82, w: 22, h: 13 },
  soot: { every: 7, life: 3 },
  rivets: [[200, -14], [520, -118], [690, -168], [700, -186], [1400, -118], [1620, -14], [866, -309], [1150, -353]],
};
const ironFistLock = (ph) => ph.locks[Math.min(ph.li, 2)];
const ironFistStuckT = st => (ironHasGold(st, 'fists') ? IRONFIST.goldStuck : IRONFIST.stuck);
const ironFistRiseT = st => (ironHasGold(st, 'fists') ? IRONFIST.goldRise : IRONFIST.rise);
// which zone a hero is in: 0 the left ledge, 1 the right ledge, 2 the sternum plate (and its elbows)
function ironFistZone(p) {
  const cx = p.x + p.w / 2, feet = p.y + p.h;
  if (feet < -120 && cx > 700 && cx < 1220) return 2;
  return cx < 960 ? 0 : 1;
}

function ironFistSetup(st, L) {
  const ph = st.ph, K = IRONFIST;
  ph.first = L.def.first || 0;
  ph.t = 0; ph.li = 0; ph.hatch = null;
  ph.locks = K.locks.map((q, i) => Object.assign({ i, cracks: 0, pins: 0, cycle: 0, done: false, limp: false, broke: false }, q));
  ph.eye = { st: 'wake', t: 0, x: K.locks[0].x, tgt: -1, holdT: 0, sx: 0, sy: 0, side: 1, fx: 0, fy: 0, lift: 0, pulled: false, pull: [0, 0], said: 0 };
  ph.taunt = [0, 0]; ph.moved = [-1, -1]; ph.tauntCd = [0, 0]; ph.lockOn = -1; ph.onLockT = 0;
  ph.mice = []; ph.miceT = 3; ph.soot = []; ph.sootT = 4;
  ph.arm = null; ph.limp = []; ph.gateT = 0; ph.dropT = [0, 0];
  st.cam = { x: 0, y: K.camY };
  G.players.forEach((p, k) => Object.assign(p, { x: 120 + k * 50 - p.w / 2, y: -p.h, vx: 0, vy: 0, face: 1, grounded: true, alive: true }));
  ironRivetsSetup(st, K.rivets);
  const s = ironStats(st); Object.assign(s, { slams: s.slams || 0, pulls: s.pulls || 0, mice: s.mice || 0 });
  Object.assign(st.tick, { hidden: false, x: 758, y: -392, face: -1, pose: 'idle', s: 1, mood: 'cross' });
  ironFistBuild(ph);
}
// the stage's solids (world coords): the ledge, the walls, the pillar, the plate; then the live arm and the limp ones
function ironFistBuild(ph) {
  const K = IRONFIST, S = [];
  S.push({ x0: -60, y0: 0, x1: K.W + 60, y1: 80, kind: 'floor' });
  ph.room = [0, K.W];
  S.push({ x0: -60, y0: -900, x1: 0, y1: 80, kind: 'wall' }, { x0: K.W, y0: -900, x1: K.W + 60, y1: 80, kind: 'wall' });
  S.push({ x0: K.pillar[0], y0: K.plateY, x1: K.pillar[1], y1: 0, kind: 'pillar' });
  S.push({ x0: K.plate[0], y0: K.plateY, x1: K.plate[1], y1: K.plateY + 20, kind: 'plate' });
  // the weight that hung on a lock's chain stands under the plate's end once the lock is off: a step up to it, whoever
  // is down there and however far away the other one is
  for (const i of [0, 1]) if (ph.locks[i].done) S.push({ x0: K.weight.x[i], y0: -K.weight.h, x1: K.weight.x[i] + K.weight.w, y1: 0, kind: 'weight' });
  // (until the first lock is off: from the far ledge there would be no way back to it)
  if (!ph.li) S.push({ x0: K.gate - 26, y0: -900, x1: K.gate + 26, y1: K.plateY, kind: 'gate' });
  ph.base = S;
  ph.solids = S.slice();
}
function ironFistSolids(ph) {
  ph.solids = ph.base.concat(...ph.limp, ph.arm ? ph.arm.solids : []);
}
// the arm of a fist that slammed at (sx, sy), its elbow on `side`: the fist, the forearm ramp, the elbow ledge
function ironFistArm(sx, sy, side, len, limpTo) {
  const K = IRONFIST, hw = K.fist.hw, fy = sy - K.fist.h, ey = sy - K.elbowUp;
  const fist = { x0: sx - hw, y0: fy, x1: sx + hw, y1: sy, kind: 'fist' };
  const a = sx + side * hw, b = sx + side * (hw + len);
  const ramp = side > 0 ? { slope: true, x0: a, x1: b, ya: fy, yb: ey, one: true, kind: 'arm', catch: true } : { slope: true, x0: b, x1: a, ya: ey, yb: fy, one: true, kind: 'arm', catch: true };
  if (limpTo) {
    // limp: the forearm lies from the fist across to the plate's edge
    const r = side > 0 ? { slope: true, x0: a, x1: limpTo[0], ya: fy, yb: limpTo[1], one: true, kind: 'limp', catch: true } : { slope: true, x0: limpTo[0], x1: a, ya: limpTo[1], yb: fy, one: true, kind: 'limp', catch: true };
    return [fist, r];
  }
  const e0 = Math.min(b, b + side * K.elbowW), e1 = Math.max(b, b + side * K.elbowW);
  const elbow = { x0: e0, y0: ey, x1: e1, y1: ey + 14, one: true, kind: 'elbow' };
  // the upper arm rising from the elbow: a stop, so nobody runs off its far end
  const ux = side > 0 ? e1 : e0 - 26, upper = { x0: ux, y0: ey - 120, x1: ux + 26, y1: ey + 14, kind: 'upper' };
  return { solids: [fist, ramp, elbow, upper], fist, ramp, elbow, sx, sy, side, ex: b + side * K.elbowW / 2, ey };
}

function ironFistStep(st, dt) {
  const ph = st.ph, K = IRONFIST, ps = G.players;
  ph.t += dt;
  if (st.idle) { ironCoast(st, dt, ph.solids); ironFistCamera(st, dt); return; }
  for (const p of ps) {
    const i = p.input;
    if (i.left || i.right || i.jump || i.up) ph.moved[p.id] = ph.t;
    ph.taunt[p.id] = Math.max(0, ph.taunt[p.id] - dt); ph.tauntCd[p.id] = Math.max(0, ph.tauntCd[p.id] - dt);
  }
  ironFistTaunts(st);
  ironFistEye(st, dt);
  for (const i of [0, 1]) if (ph.locks[i].done && ph.dropT[i] < 1) { if (ph.dropT[i] < 0.32 && ph.dropT[i] + dt >= 0.32) { Sfx.play('ironfistFistSlam'); ironWord(st, 'THUD!', K.weight.x[i] + K.weight.w / 2, -K.weight.h - 40, 20, { life: 0.8, rise: 10 }); } ph.dropT[i] += dt; }
  if (ph.li && ph.gateT < 1) { if (!ph.gateT) Sfx.play('ironfistHatchDrop'); ph.gateT += dt; }
  for (const p of ps) ironBody(p, dt, ph.solids, { partner: true });
  ironTrack(st);
  ironFistMice(st, dt);
  ironFistSoot(st, dt);
  // the hatch: both in it
  if (ph.hatch) {
    ph.hatch.t += dt;
    const inn = ps.every(p => p.alive && p.grounded && Math.abs(p.x + p.w / 2 - 960) < 64 && Math.abs(p.y + p.h - K.plateY) < 4);
    ph.hatch.inT = inn ? ph.hatch.inT + dt : 0;
    if (ph.hatch.inT > 0.5 && !st.cut) ironPhaseDone(st, { say: 'NOT IN THERE! I JUST TIDIED IN THERE!' });
  }
  ironFistCamera(st, dt);
  ironRivetsStep(st, dt);
  // Tick's pose on his collar
  const c = st.tick, tx = ph.li ? 1162 : 758; if (c.x !== tx) { c.x = tx; c.face = -c.face; }
  if (c.shoutT <= 0 && c.pose !== 'stamp') c.pose = ph.eye.st === 'rise' || ph.eye.st === 'stuck' ? 'point' : 'idle';
  if (c.pose === 'stamp' && (c.stampT = (c.stampT || 0) - dt) <= 0) c.pose = 'idle';
  if (c.shoutT > 0) c.pose = 'shout';
}
function ironFistGold(st) { ironGoldOnce(st, 'fists', 'Gold help! The fist rises slower, stays stuck longer and stops sweeping, and a gold ring shows where it will land.'); }
function ironFistMiss(st) { if (ironMiss(st, 'fists') >= IRON.goldAfter) ironFistGold(st); }
// the taunt: a tap of the action anywhere but on an elbow (a raspberry and a wave)
function ironFistTaunts(st) {
  const ph = st.ph;
  for (const p of G.players) {
    if (!p.alive || !p.pendingAct && !(p.input.act && !p.actWas)) { p.actWas = p.input.act; continue; }
    p.actWas = p.input.act;
    p.pendingAct = false;
    if (ph.tauntCd[p.id] > 0 || p.grounded && p.ground && p.ground.kind === 'elbow') continue;
    ph.taunt[p.id] = IRONFIST.taunt; ph.tauntCd[p.id] = 0.5; ph.tauntAt = p.id;
    ph.lockOn = p.id;   // the eye stays on whoever taunted last, however their partner moves
    p.tauntT = 0.5;
    Sfx.play('ironfistTaunt', p.id);
    ironPop(st, p.x + p.w / 2, p.y - 10, p.id === 0 ? 'PBBT!' : 'NYAH!', { size: 13 });
  }
}
/* --- the eye and the fists --- */
function ironFistEye(st, dt) {
  const ph = st.ph, K = IRONFIST, E = ph.eye, lk = ironFistLock(ph), ps = G.players;
  E.t += dt;
  if (E.st === 'wake') {
    if (E.t > 1.2) { E.st = 'hunt'; E.t = 0; ironSay(st, IRON_PARTS.fists.line, 3.4); ironNews(st, 'Make it punch its own locks!', false, 5); }
    return;
  }
  if (E.st === 'done') { E.x += (960 - E.x) * Math.min(1, dt * 2); return; }
  const inZone = ps.filter(p => p.alive && ironFistZone(p) === lk.zone);
  if (E.st === 'hunt') {
    // who: the taunter, else whoever moved last (an idle hero is never picked)
    // (a taunt LOCKS it on: it stays on the last one to taunt until they leave the zone or the lock breaks, so a
    // partner walking about never steals it)
    if (ph.lockOn >= 0 && !inZone.some(p => p.id === ph.lockOn)) ph.lockOn = -1;
    let tgt = ph.lockOn;
    if (tgt < 0) { const mv = inZone.filter(p => ph.moved[p.id] >= 0); if (mv.length) tgt = mv.reduce((a, b) => (ph.moved[b.id] > ph.moved[a.id] ? b : a)).id; }
    if (tgt !== E.tgt) { E.tgt = tgt; E.holdT = 0; }
    const want = tgt >= 0 ? ps[tgt].x + ps[tgt].w / 2 : lk.x;
    E.x += clamp(want - E.x, -K.eye.v * dt, K.eye.v * dt);
    // it only narrows on someone who taunted it: the fist never comes for a hero who is just walking about
    if (tgt >= 0 && tgt === ph.lockOn && Math.abs(want - E.x) < K.eye.near && E.t > K.cool) E.holdT += dt; else E.holdT = Math.max(0, E.holdT - dt * 2);
    if (E.holdT >= K.eye.hold) {
      const p = ps[tgt], cx = p.x + p.w / 2;
      // anywhere on the lock counts: the slam snaps to its middle
      E.st = 'rise'; E.t = 0; E.sx = Math.abs(cx - lk.x) < K.snapR ? lk.x : clamp(cx, lk.range[0], lk.range[1]); E.sy = lk.y;
      E.side = lk.sides[lk.cycle % lk.sides.length];
      Sfx.play('ironfistEyeNarrow'); Sfx.play('ironfistFistRise');
      ironWord(st, 'skree...', E.sx + E.side * 60, E.sy - 230, 16, { life: ironFistRiseT(st), grow: 0.6, key: 'skree' });
    }
    return;
  }
  if (E.st === 'rise') {
    E.x += clamp(E.sx - E.x, -K.eye.v * dt, K.eye.v * dt);
    if (E.t >= ironFistRiseT(st)) ironFistSlam(st);
    return;
  }
  if (E.st === 'stuck') {
    // the eye stays on the one it went for: anyone it sees on the arm is shrugged off
    const tp = ps[E.tgt];
    if (tp && tp.alive) E.x += clamp(tp.x + tp.w / 2 - E.x, -K.eye.vStuck * dt, K.eye.vStuck * dt);
    const A = ph.arm;
    for (const p of ps) {
      if (!p.alive || !p.grounded || !p.ground || !A.solids.includes(p.ground)) continue;
      if (Math.abs(p.x + p.w / 2 - E.x) < K.eye.see) {
        p.vy = -300; p.vx = -A.side * 200; p.grounded = false; p.ground = null; p.stun = Math.max(p.stun, 0.35); p.offT = 0.1;
        Sfx.play('ironfistShrug');
        ironPop(st, p.x + p.w / 2, p.y - 12, 'SHRUG!', { size: 13 });
        if (ph.t - E.said > 4) { E.said = ph.t; ironSay(st, 'I SEE YOU ON MY ARM!', 2.2); }
        continue;
      }
      if (p.ground === A.elbow && p.input.act) {
        // the pin stays as far out as it got (a pull cut short is not lost)
        lk.prog = (lk.prog || 0) + dt; E.pull = [lk.prog, 0];
        if (lk.prog >= K.pullT && !E.pulled) {
          lk.prog = 0;
          E.pulled = true; E.st = 'dazed'; E.t = 0;
          lk.pins = Math.min(3, lk.pins + 1); ironStats(st).pulls++;
          Sfx.play('ironfistPinPull');
          ironWord(st, 'CLANK!', A.ex, A.ey - 40, 22, { life: 0.9, rise: 10 });
          if (lk.pins < 3) ironNews(st, 'Pin ' + lk.pins + ' of 3 out!');
        }
      }
    }
    // with the gold help it waits (up to goldHold s more) while someone is on its arm
    if (E.st === 'stuck' && E.t >= ironFistStuckT(st) && ironHasGold(st, 'fists') && E.held < K.goldHold && ps.some(p => p.alive && p.grounded && A.solids.includes(p.ground))) { E.held += dt; E.t -= dt; }
    if (E.st === 'stuck' && E.t >= ironFistStuckT(st)) {
      // not pulled: it tears free and comes back angry
      // (with the gold help it only tears free and goes back up: no sweep)
      E.st = ironHasGold(st, 'fists') ? 'back' : 'tell'; E.t = 0; ph.arm = null; ironFistSolids(ph);
      E.fx = E.side > 0 ? lk.range[1] + 300 : lk.range[0] - 300; E.fy = E.sy;
      Sfx.play('ironfistSweep');
      ironSay(st, 'GRRR! GET OFF MY CHEST!', 2.2);
      ironFistMiss(st);
    }
    return;
  }
  if (E.st === 'dazed') {
    if (E.t >= 0.6) {
      ph.arm = null; ironFistSolids(ph);
      if (lk.pins >= 3 && lk.cracks >= 3) ironFistLockDone(st);
      else { E.st = 'back'; E.t = 0; }
    }
    return;
  }
  if (E.st === 'tell') {
    // the fist hangs back at the zone's edge (on the arm's side), then sweeps across it at floor height
    if (E.t >= K.tellT) { E.st = 'sweep'; E.t = 0; }
    return;
  }
  if (E.st === 'sweep') {
    E.fx -= E.side * K.sweepV * dt;
    const hw = K.fist.hw + 4;
    for (const p of ps) {
      if (!p.alive || st.safe[p.id] > 0) continue;
      const feet = p.y + p.h;
      if (feet > E.sy - 40 && feet <= E.sy + 2 && p.x + p.w > E.fx - hw && p.x < E.fx + hw && Math.abs(feet - E.sy) < 44) {
        if (ironClang(st, p, { kind: 'sweep', word: 'WHUMP!', fromX: E.fx })) ironFistMiss(st);
      }
    }
    const zone = lk.zone === 2 ? K.plate : lk.zone === 0 ? [0, K.pillar[0]] : [K.pillar[1], K.W];
    if (E.side > 0 ? E.fx < zone[0] - 200 : E.fx > zone[1] + 200) { E.st = 'back'; E.t = 0; }
    return;
  }
  if (E.st === 'back') {
    if (E.t >= K.cool) { E.st = 'hunt'; E.t = 0; E.holdT = 0; }
  }
}
function ironFistSlam(st) {
  const ph = st.ph, K = IRONFIST, E = ph.eye, lk = ironFistLock(ph);
  E.st = 'stuck'; E.t = 0; E.pulled = false; E.pull = [lk.prog || 0, 0]; E.held = 0;
  lk.cycle++;
  ironStats(st).slams++;
  Sfx.play('ironfistFistSlam'); rumble(0, 0.8, 0.5, 220); rumble(1, 0.8, 0.5, 220);
  if (!reduceMotion) G.shake = Math.max(G.shake, 0.35);
  ironWord(st, 'KLANG!', E.sx, E.sy - 110, 44, { life: 1, grow: 0.3, rise: 10 });
  ironImpact(st, 'KLANG!');
  for (const p of G.players) {
    if (!p.alive) continue;
    const cx = p.x + p.w / 2, feet = p.y + p.h;
    if (Math.abs(cx - E.sx) < K.hitR && feet > E.sy - 80 && feet < E.sy + 4) {
      const safe = lk.zone === 2 ? E.sx - E.side * 170 : lk.safe;
      if (ironClang(st, p, { kind: 'slam', word: 'SPLAT!', to: { x: safe, y: E.sy } })) ironFistMiss(st);
    }
  }
  if (Math.abs(E.sx - lk.x) < K.crackR && lk.cracks < 3) {
    lk.cracks++;
    Sfx.play(lk.cracks >= 3 ? 'ironfistLockBreak' : 'ironfistLockCrack');
    if (lk.cracks >= 3) { lk.broke = true; ironWord(st, 'CRACK!', lk.x, lk.y - 150, 30, { life: 1.1, rise: 16 }); ironNews(st, lk.pins >= 3 ? 'The lock breaks!' : 'The lock is broken! Now pull the last pins.'); }
    else ironNews(st, 'Crack ' + lk.cracks + ' of 3!');
  } else if (Math.abs(E.sx - lk.x) >= K.crackR) { ironSay(st, 'HA! MISSED THE LOCK!', 2); }
  ph.arm = ironFistArm(E.sx, E.sy, E.side, lk.len);
  ironFistSolids(ph);
}
function ironFistLockDone(st) {
  const ph = st.ph, K = IRONFIST, E = ph.eye, lk = ironFistLock(ph);
  lk.done = true; lk.limp = true;
  Sfx.play('ironfistArmLimp');
  ironCelebrate(st, 0.8);
  if (lk.i < 2) {
    // the arm drops limp across to the sternum plate: the bridge up to it
    const side = lk.sides[0], to = side > 0 ? [K.plate[0], K.plateY] : [K.plate[1], K.plateY];
    ph.limp.push(ironFistArm(lk.x, lk.y, side, lk.len, to));
    ph.li++;
    ironFistBuild(ph); ironFistSolids(ph);
    E.st = 'back'; E.t = -1; E.tgt = -1; ph.lockOn = -1;
    ironNext(st);
    ironNews(st, lk.i === 0 ? 'One lock down! The limp arm is a bridge.' : 'Two down! Up the arm to the last lock.');
    ironSay(st, lk.i === 0 ? 'MY ARM! IT HAS GONE ALL FLOPPY!' : 'BOTH ARMS?! GOOD THING I PACKED SPARES!', 2.6);
    st.tick.pose = 'stamp'; st.tick.stampT = 1.6;
  } else {
    ph.li = 3; E.st = 'done'; E.t = 0;
    ph.hatch = { t: 0, inT: 0 };
    Sfx.play('ironfistHatchDrop');
    ironWord(st, 'KA-CHUNK!', 960, K.plateY - 120, 30, { life: 1.2, rise: 12 });
    ironNews(st, 'The chest hatch is open! Both of you, jump in!');
    ironSay(st, 'EEEEK! NOT THE HATCH!', 2.6);
    st.tick.pose = 'gasp';
  }
}
/* --- wind-up mice (from lock 2) and soot clouds (at lock 3) --- */
function ironFistMice(st, dt) {
  const ph = st.ph, K = IRONFIST, M = K.mice, lk = ironFistLock(ph);
  if (ph.li >= 1 && ph.li < 3 && !ph.hatch) {
    ph.miceT -= dt;
    const live = ph.mice.filter(m => !m.dead);
    if (ph.miceT <= 0 && live.length < M.max) {
      ph.miceT = M.every;
      const z = lk.zone, x = z === 2 ? K.plate[1] - 16 : K.W - 40, y = z === 2 ? K.plateY : 0;
      ph.mice.push({ x, y, dir: -1, t: 0, dead: 0, bump: 0, zone: z, turnT: 0 });
      Sfx.play('ironfistMouseScurry');
      if (ph.t - (ph.miceSaid || -9) > 10) { ph.miceSaid = ph.t; ironSay(st, 'GO, MY LITTLE MICE! TRIP THEM UP!', 2.4); }
    }
  }
  for (const m of ph.mice) {
    m.t += dt;
    if (m.dead) { m.dead += dt; continue; }
    if (ph.hatch || m.zone !== lk.zone) { m.dead = 0.01; continue; }
    m.bump = Math.max(0, m.bump - dt); m.turnT = Math.max(0, m.turnT - dt);
    // scurry toward the nearest hero on its floor, turning at most twice a second
    const rng = m.zone === 2 ? [K.plate[0] + 10, K.plate[1] - 10] : m.zone === 0 ? [10, K.pillar[0] - 10] : [K.pillar[1] + 10, K.W - 10];
    const near = G.players.filter(p => p.alive && Math.abs(p.y + p.h - m.y) < 6).sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0];
    if (near && m.turnT <= 0) { const want = Math.sign(near.x + near.w / 2 - m.x) || m.dir; if (want !== m.dir) { m.dir = want; m.turnT = 0.5; } }
    m.x += m.dir * M.v * dt;
    if (m.x < rng[0]) { m.x = rng[0]; m.dir = 1; } if (m.x > rng[1]) { m.x = rng[1]; m.dir = -1; }
    for (const p of G.players) {
      if (!p.alive) continue;
      const feet = p.y + p.h, ox = p.x + p.w > m.x - M.w / 2 && p.x < m.x + M.w / 2;
      if (!ox) continue;
      if (p.vy > 0 && feet >= m.y - M.h - 4 && feet <= m.y - M.h + 12) {
        m.dead = 0.01; p.vy = -330; p.grounded = false;
        Sfx.play('ironfistMouseWindDown'); ironPop(st, m.x, m.y - 30, 'BOING!', { size: 13 }); ironStats(st).mice++;
      } else if (p.grounded && Math.abs(feet - m.y) < 4 && m.bump <= 0) {
        m.bump = 0.8; p.stun = Math.max(p.stun, 0.5); p.vx = m.dir * 170; m.dir = -m.dir; m.turnT = 0.8;
        Sfx.play('ironfistMouseScurry'); ironPop(st, p.x + p.w / 2, p.y - 10, 'TRIP!', { size: 12 });
      }
    }
  }
  ph.mice = ph.mice.filter(m => !m.dead || m.dead < 1.2);
}
function ironFistSoot(st, dt) {
  const ph = st.ph, K = IRONFIST;
  if (ph.li === 2) {
    ph.sootT -= dt;
    if (ph.sootT <= 0) {
      ph.sootT = K.soot.every;
      ph.soot.push({ x: K.plate[0] + 60 + ironRand() * (K.plate[1] - K.plate[0] - 120), y: K.plateY - 70, t: 0 });
      Sfx.play('ironfistSootCough');
    }
  }
  for (const s of ph.soot) s.t += dt;
  ph.soot = ph.soot.filter(s => s.t < K.soot.life);
}
// the camera slides to keep both heroes in view (they are kept inside it)
function ironFistCamera(st, dt) { st.cam.y = IRONFIST.camY; ironKeepBoth(st, 0, IRONFIST.W, dt * 3); }

/* --- the plan --- */
// is a hero below the limp arm of their side? (on the floor, or in a jump that doesn't reach it)
function ironFistUnder(ph, p, side) {
  const arm = ph.limp[side], feet = p.y + p.h, cx = p.x + p.w / 2;
  if (!arm) return feet > -30;
  const [f, r] = arm, on = cx > r.x0 && cx < r.x1;
  return feet > (on ? r.ya + (r.yb - r.ya) * (cx - r.x0) / (r.x1 - r.x0) : f.y0) + 3;
}
// the way to a zone from where a hero is: up the limp arms (walk into the fist and hop it)
function ironFistRoute(ph, p, z) {
  const K = IRONFIST, cx = p.x + p.w / 2, at = ironFistZone(p), floor = ironFistUnder(ph, p, at);
  if (at === z) return null;
  if (at < 2 && z > 0 && (at === 0 || z === 2)) {
    // (onto the fist from its far side, or up the weight under the plate's end)
    const up = z === 2 ? 960 + (at ? 60 : -60) : 1240;
    if (p.ground && p.ground.kind === 'weight') return up;
    if (at === 0) return floor && cx > 390 ? K.weight.x[0] + K.weight.w / 2 : up;
    return floor && cx < 1530 ? K.weight.x[1] + K.weight.w / 2 : up;
  }
  if (at === 2) return z === 1 ? 1240 : 700;
  return z === 0 ? 700 : 1240;
}
function ironFistPlan(st) {
  const ph = st.ph, K = IRONFIST, ps = G.players, E = ph.eye, out = [{}, {}];
  if (ph.hatch) { for (const id of [0, 1]) { const x = ironFistRoute(ph, ps[id], 2); out[id] = { why: x == null ? 'hatch' : 'go', x: x == null ? 940 + id * 40 : x, say: 'Into the hatch!' }; } return out; }
  const lk = ironFistLock(ph), decoy = ph.first;
  const side = E.st === 'rise' || E.st === 'stuck' || E.st === 'dazed' ? E.side : lk.sides[lk.cycle % lk.sides.length];
  for (const id of [0, 1]) {
    const p = ps[id], cx = p.x + p.w / 2;
    const r = ph.arm && ph.arm.solids.includes(p.ground) ? null : ironFistRoute(ph, p, lk.zone);
    if (r != null) { out[id] = { why: 'go', x: r, say: lk.i === 0 ? null : 'Up the limp arm, onto the next lock!' }; continue; }
    if (E.st === 'tell' || E.st === 'sweep') { out[id] = { why: 'dodge', x: cx, say: 'Jump the fist!' }; continue; }
    if (E.st === 'stuck' || E.st === 'dazed') {
      const A = ph.arm;
      if (id !== E.tgt && A && E.st === 'stuck') out[id] = { why: 'pull', x: A.ex, hold: 'act', onElbow: !!(p.grounded && p.ground === A.elbow), say: 'Up its arm to the elbow! Hold ' + ironKey(id, 'act') + ': pull the pin!' };
      else out[id] = { why: 'watch', x: ironFistWatchX(lk, E, side, A), say: 'Keep the eye on you, off the arm!' };
      continue;
    }
    if (id === decoy) {
      const onLock = ironFistZone(p) === lk.zone && Math.abs(cx - lk.x) < K.snapR && p.y + p.h > lk.y - 30;
      if (E.st === 'rise' && E.tgt === id) out[id] = { why: 'clear', x: ironFistClearX(lk, E, side), say: 'The fist is coming! Jump off the lock!' };
      else if (onLock && E.tgt === id && ph.lockOn === id) out[id] = { why: 'lure', x: lk.x, tap: 'act', say: 'The spotlight is on you. Stay on the lock...' };
      else out[id] = { why: 'lure', x: lk.x, tap: 'act', say: 'Stand on the lock and tap ' + ironKey(id, 'act') + ' to taunt: the spotlight follows you!' };
    } else {
      // (beside the spot it comes down on, which is not the lock if the decoy strayed)
      const at = E.st === 'rise' ? E.sx : lk.x, r0 = ironFistInZone(lk, at + side * 92), rx = Math.abs(r0 - at) > K.hitR + 14 ? r0 : ironFistInZone(lk, at - side * 92);
      out[id] = { why: 'ready', x: rx, say: E.st === 'rise' ? 'Get ready to run up its arm!' : 'Wait by the lock. When the fist lands, run up its arm!' };
    }
  }
  return out;
}
// where the decoy goes once the eye narrows: off the lock, away from the arm's side
function ironFistClearX(lk, E, side) {
  return ironFistInZone(lk, (E.st === 'hunt' ? lk.x : E.sx) - side * 118);
}
// where it stands while the partner is on the arm: far enough off for the eye to leave the arm alone (beyond the elbow
// where the fist came down close to the edge)
function ironFistWatchX(lk, E, side, A) {
  const x = ironFistClearX(lk, E, side); return !A || Math.abs(x - A.sx) > IRONFIST.eye.see + 30 ? x : ironFistInZone(lk, A.ex + side * (IRONFIST.elbowW / 2 + IRONFIST.eye.see + 24));
}
// is a hero at x in the way there: would the eye on them see (and shrug off) whoever climbs the arm?
function ironFistInWay(A, x) { const m = IRONFIST.eye.see + 26, a = Math.min(A.sx, A.ex) - m, b = Math.max(A.sx, A.ex) + m; return x > a && x < b; }
// the nearest place to x on the floor (or the plate) this lock stands on
function ironFistInZone(lk, x) {
  const K = IRONFIST;
  if (lk.zone === 2) return clamp(x, K.plate[0] + 16, K.plate[1] - 16);
  return clamp(x, lk.zone === 0 ? 30 : K.pillar[1] + 20, lk.zone === 0 ? K.pillar[0] - 20 : K.W - 30);
}
/* --- drawing (the pictures: IFS, ink-fists.js) --- */
function ironFistAsks(st) {
  const ph = st.ph, K = IRONFIST, E = ph.eye, P = ironFistPlan(st), s = ironStats(st), learn = s.pulls < 2 || ironHasGold(st, 'fists'); if (E.st === 'wake') return null;
  return G.players.map((p, id) => {
    const q = P[id] || {}, w = q.why, cx = p.x + p.w / 2, lk = ph.hatch ? null : ironFistLock(ph), pt = (x, y, text) => { HUD.point(x, y, { id, text }); return null; };
    if (!p.alive) return null;
    if (w === 'hatch') return p.y + p.h > K.plateY + 10 || Math.abs(cx - 960) > 60 ? pt(940 + id * 40, K.plateY - 30, 'In here') : null;
    if (w === 'go') {
      const z = ironFistZone(p);
      if (lk && !lk.i) return pt(lk.x + 92, lk.y - 60, 'This lock first');
      if (p.ground && p.ground.kind === 'weight') return ['jump', 'Up!'];
      if (z < 2 && ironFistUnder(ph, p, z)) { const f = ph.limp[z][0], k = K.weight.x[z] + K.weight.w / 2, x = (f.x0 + f.x1) / 2; return Math.abs(cx - k) < Math.abs(cx - x) ? pt(k, -K.weight.h - 40, 'Climb up here') : pt(x, f.y0 - 40, 'Up the limp arm'); }
      return lk && lk.i === 1 ? pt(z === 2 ? 1250 : 1000, z === 2 ? -120 : -300, 'Next lock') : pt(960, K.plateY - 130, lk ? 'Next lock' : 'The hatch');
    }
    if (w === 'dodge') { const d = (cx - E.fx) * -E.side; return E.st === 'sweep' && d > 0 && d < 260 ? ['jump', 'Jump!'] : null; }
    if (w === 'lure') return Math.abs(cx - lk.x) > K.snapR - 18 || p.y + p.h < lk.y - 60 ? pt(lk.x, lk.y - 136, 'Taunt it here') : E.tgt === id && ph.lockOn === id ? null : E.st === 'hunt' || E.st === 'back' ? ['act', 'Taunt!'] : null;
    if (w === 'clear') return Math.abs(cx - E.sx) < K.hitR + 24 ? [q.x < cx ? 'left' : 'right', 'Get off!'] : null;
    if (w === 'pull') { const A = ph.arm; return q.onElbow || Math.abs(cx - A.ex) < 44 && p.y + p.h <= A.ey + 2 ? ['act', 'Hold: pull the pin'] : A.solids.includes(p.ground) || p.y + p.h < A.fist.y0 - 4 ? pt(q.x, A.ey - 84, 'To the elbow!') : pt(A.sx, A.fist.y0 - 44, 'Up onto the fist!'); }
    if (w === 'watch') return E.st === 'stuck' && ph.arm && ironFistInWay(ph.arm, cx) ? [q.x < cx ? 'left' : 'right', 'Lead the eye away'] : null;
    if (w === 'ready') return learn && Math.abs(cx - q.x) > 60 ? pt(q.x, lk.y - 60, 'Wait here') : null;
    return null;
  });
}

IRON_PHASES.fists = {
  setup(st, L) { ironFistSetup(st, L); },
  step(st, dt) { ironFistStep(st, dt); },
  plan(st) { return ironFistPlan(st); },
  asks(st) { return ironFistAsks(st); },
  pictures() { for (const k of [0, 1]) { for (let l = 32; l <= 320; l += 32) GT.forearm(l, k); GT.sleeve(k); for (const s of [-1, 1]) GT.fist(s, k); } GT.pin(); IFS.sternum(true); IFS.door(); },
  // whoever taunts bounces on their toes with a grin; at the elbow they lean back and haul
  hero(st, p) { const ph = st.ph, A = ph.arm; if (p.tauntT > 0) { p.tauntT -= DT; return { pose: 'cheer', mood: 'happy' }; } if (A && p.ground === A.elbow && p.input.act && ph.eye.st === 'stuck') return { face: A.ex >= p.x + p.w / 2 ? 1 : -1, pose: 'pull', tilt: (A.ex >= p.x + p.w / 2 ? -1 : 1) * 0.16, mood: 'fierce' }; return null; },
  // the whole stage of the lock they are at: lock, arm, and the face it all belongs to
  eye(st) {
    const ph = st.ph, i = Math.min(ph.li, 2), b = i === 0 ? [150, -432, 1010, 40] : i === 1 ? [910, -432, 1770, 40] : [520, -470, 1400, 20]; if (ph.hatch) return { z: 1.5, min: 1.02, pad: [150, 100], keep: [[820, -330, 1100, -60]], foot: undefined };
    return { z: 1.12, min: 0.92, pad: [70, 40], keep: [b], box: [-30, -640, 1950, 84] };
  },
  sky(st) { IFS.skyAll(st); },
  back(st) { IFS.back(st); },
  draw(st) { IFS.draw(st); },
  top(st) { IFS.top(st); },
  music() { return { song: 'ironmarch3', amb: 'ironCity' }; },
  stat(st) { const s = st.stats.fists; return s && s.slams ? { label: 'Fists tricked', value: s.slams } : null; },
};

/* --- sounds --- */
Sfx.extra.ironfistEyeNarrow = function () { this.tone(1400, 0.04, 'square', 0.03, 900); this.noise(0.05, { type: 'highpass', f: 3000, vol: 0.03, delay: 0.03 }); };
Sfx.extra.ironfistFistRise = function () { this.tone(500, 1.05, 'sine', 0.022, 1500); this.tone(510, 1.05, 'triangle', 0.012, 1530); };
Sfx.extra.ironfistFistSlam = function () { this.tone(60, 0.6, 'sine', 0.11, 34); this.tone(300, 0.3, 'square', 0.03, 140); this.noise(0.5, { type: 'lowpass', f: 1600, to: 160, vol: 0.07 }); };
Sfx.extra.ironfistLockCrack = function () { this.noise(0.12, { type: 'highpass', f: 2200, vol: 0.05 }); this.tone(900, 0.08, 'square', 0.02, 600, 0.04); };
Sfx.extra.ironfistLockBreak = function () { for (let k = 0; k < 3; k++) this.noise(0.1, { type: 'highpass', f: 2000 - k * 400, vol: 0.05, delay: k * 0.07 }); this.tone(220, 0.5, 'triangle', 0.04, 110, 0.15); };
Sfx.extra.ironfistTaunt = function () { this.tone(140, 0.28, 'sawtooth', 0.03, 120); this.noise(0.26, { f: 300, q: 2, vol: 0.03 }); };
Sfx.extra.ironfistPinPull = function () { for (let k = 0; k < 3; k++) this.tone(300 + k * 120, 0.08, 'square', 0.04, null, k * 0.11); };
Sfx.extra.ironfistArmLimp = function () { this.tone(120, 1.0, 'sawtooth', 0.03, 50); this.noise(0.8, { f: 300, q: 3, vol: 0.02, a: 0.2 }); };
Sfx.extra.ironfistSweep = function () { this.noise(0.7, { f: 700, q: 1.2, vol: 0.04, a: 0.4 }); this.tone(90, 0.6, 'sawtooth', 0.02, 160); };
Sfx.extra.ironfistShrug = function () { this.tone(180, 0.18, 'square', 0.03, 260); this.noise(0.12, { f: 800, vol: 0.02 }); };
Sfx.extra.ironfistMouseScurry = function () { for (let k = 0; k < 6; k++) this.tone(1800 + (k % 2) * 300, 0.025, 'square', 0.012, null, k * 0.05); };
Sfx.extra.ironfistMouseWindDown = function () { for (let k = 0; k < 8; k++) this.tone(900 - k * 70, 0.04, 'square', 0.015, null, k * 0.06 + k * k * 0.004); };
Sfx.extra.ironfistSootCough = function () { this.noise(0.25, { type: 'lowpass', f: 500, vol: 0.05 }); this.noise(0.3, { type: 'lowpass', f: 400, vol: 0.04, delay: 0.3 }); };
Sfx.extra.ironfistHatchDrop = function () { this.tone(90, 0.4, 'square', 0.05, 50); this.noise(0.4, { type: 'lowpass', f: 900, vol: 0.06, delay: 0.1 }); };

ironRoom('fists', {
  jobs: {
    both: { act: ['taunt', 'pull'], legend: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump <kbd>F</kbd> taunt, or hold to pull',
      howTo: ['Taunt on the lock so the fist punches it. Jump clear!', 'Then the other runs up the arm and holds pull at the elbow.'] },
  },
  act: { label: 'taunt', labels: ['taunt', 'pull'] },
  tip: IRON_PARTS.fists.tip,
});
