/* Pip & Bo - Level 40-1 The Iron Colossus: Part 2 'leg' (The Swinging Leg). */
'use strict';

/* ===== 40-1 Part 2: The Swinging Leg (IRON_PHASES.leg) ===============================================================
   Climb the outside of a leg that keeps walking, ankle to hip (13 ledges, about 4 screens). Tumbleweed Gulch below.
   THE STRIDE (IRONLEG.stride s): planted and upright for `up` s, then it swings forward for `swing` s, leaning up to
   `lean` and back. The picture really leans (lean(st)): the camera stays with the leg, the horizon does not lean.
   THE PHYSICS is done in the leg's own frame (ledges level, ramps at `plateA`). A surface's slope on screen is its own
   slope minus the lean, so the steep greased plates (50 deg) can only be run while the leg leans past 14 deg: in the
   swing. Upright they are too steep: you slide back down to the ledge (no jumping off a sliding plate).
   THE PLANT: a jolt (KLANG) with a "kla..." tell `tell` s before. In the air at the plant: knocked back. On a plate:
   it is steep again, you slide back to your ledge. On a ledge: fine.
   STATIONS, bottom to top (the plan alternates who leads at the two-hero ones):
     ramps     plates from one ledge up to the next (rivets on them; some have a steam vent that puffs mid-swing on
               alternate strides, hissing for `vent.tell` s first: a puff knocks you off, a Clang)
     ballast   a block on a rail slides downhill (right) in every swing and creeps back when upright. One BRACES it
               (holds the action beside it), the climber hops block -> upper ledge, then pulls the CLAMP LEVER up there:
               the block is locked at rest and the bracer climbs it too. (Gavyn, 2026-11-15: replaced the hand up.)
     pistons   two pistons: crouch on one and the other rises 150 px. The rider steps off onto the ledge above and
               pulls the LEVER there: both lock high, a lift for the presser.
     the knee  a gate in the knee hinge opens in the swing and shuts at the plant. Through it, the far side's LEVER
               (hold the action) keeps it open for the partner. Safe spot.
     the hip   a stage on a chain: with both on it a huge gear winds them up into the belt.
   FAILS (Clangs): a vent's puff; a fall of more than a ledge and a half. Crows (oil birds) on some ledges flap in
   your face if you walk into them: a stumble, no Clang.
   GOLD HELP after IRON.goldAfter misses (Clangs, or sliding back down a ramp): the swing takes `goldSwing` s and the plant
   tell is `goldTell` s.
   Rivets: 10 (8 on ramps that only work in a swing, 2 on ledges).   Stats (st.stats.leg): ramps, braces, lifts.
   Names: ironLeg* / IRONLEG*, sounds ironleg*. */
const IRONLEG = {
  stride: 3.3, up: 1.5, swing: 1.8, lean: 30 * Math.PI / 180, tell: 0.6, goldUp: 1.5, goldSwing: 2.5, goldTell: 1.0,
  plateA: 50 * Math.PI / 180, maxA: 38 * Math.PI / 180, lip: 26, dropHold: 0.4, slideV: 270, storey: 150, plateDX: 126,
  halfW: 290, left: 352,   // (the catwalks on the left reach out past the shell, room for two before a ramp)
  // ledges: [y, x0, x1] in the leg's frame (y up is negative; 0 is the ankle cuff)
  ledges: [[0, -346, 290], [-150, -144, 290], [-300, 66, 290], [-450, -346, 200], [-600, -134, 290], [-750, 52, 290], [-900, -346, 100],
    [-1050, -134, 290], [-1200, 50, 290], [-1350, -346, 200], [-1500, -134, 290], [-1650, -346, 100], [-1800, -134, 290], [-1950, 66, 290]],
  // plates (ramps): [x at the bottom, the ledge it starts on, vent (0 none, 1 puffs on odd strides, 2 on even)]
  plates: [[-270, 0, 0], [-60, 1, 0], [-260, 3, 1], [-74, 4, 0], [-260, 6, 0], [-76, 7, 2], [-260, 9, 0], [-260, 11, 1], [-60, 12, 0]],
  // the stations, by the ledge they start from
  blocks: [{ from: 2, rest: 110, end: 196, w: 60, h: 75, lever: 142 }, { from: 8, rest: 80, end: 196, w: 60, h: 75, lever: 142 }],
  pistons: [{ from: 5, a: 100, b: 170, w: 60, h0: 30, lever: 66 }, { from: 10, a: 100, b: 170, w: 60, h0: 30, lever: 66 }],
  knee: { ledge: 6, gate: -70, gateW: 16, gateH: 110, lever: -128 },
  ring: { ledge: 13, x0: 130, x1: 290 },
  crows: [[4, 60], [9, -170], [12, 180]],
  vent: { tell: 0.7, puff: 0.45, at: 0.5 },
  rivets: [[-207, -95], [3, -245], [-197, -545], [-11, -695], [-197, -995], [-13, -1145], [-197, -1445], [-197, -1745], [-180, -470], [-104, -1822]],
};
const ironLegLedge = i => IRONLEG.ledges[i];
const ironLegPlate = i => { const [x, from, vent] = IRONLEG.plates[i]; return { i, x0: x, x1: x + IRONLEG.plateDX, yb: ironLegLedge(from)[0], yt: ironLegLedge(from)[0] - IRONLEG.storey, from, to: from + 1, vent }; };
const ironLegUp = st => (ironHasGold(st, 'leg') ? IRONLEG.goldUp : IRONLEG.up);
const ironLegSwing = st => (ironHasGold(st, 'leg') ? IRONLEG.goldSwing : IRONLEG.swing);
const ironLegTellT = st => (ironHasGold(st, 'leg') ? IRONLEG.goldTell : IRONLEG.tell);

function ironLegSetup(st, L) {
  const ph = st.ph, K = IRONLEG;
  ph.first = L.def.first || 0;
  ph.t = 0; ph.waitAt = [0, 0]; ph.asked = [false, false]; ph.sc = 0.4; ph.strides = 0; ph.theta = 0; ph.swinging = false; ph.told = false;
  ph.plateList = K.plates.map((_, i) => ironLegPlate(i));
  ph.blocks = K.blocks.map((b, i) => Object.assign({ i, x: b.rest, dx: 0, braced: -1, done: false, clamped: false }, b));
  ph.pistons = K.pistons.map((q, i) => Object.assign({ i, ha: q.h0, hb: q.h0, locked: false, done: false }, q));
  ph.gate = { open: 0, held: -1, done: false };
  ph.crows = K.crows.map(([l, x], i) => ({ i, l, x, t: 0, away: 0, flap: 0 }));
  ph.vents = ph.plateList.filter(p => p.vent).map(p => ({ plate: p.i, state: 'idle', t: 0 }));
  ph.ring = { t: -1 }; ph.camY = -380;
  ph.ledgeOf = [0, 0]; ph.fallFrom = [0, 0];
  st.cam = { x: -480, y: -380 };
  const ps = G.players;
  ps.forEach((p, k) => Object.assign(p, { x: -60 - k * 52 - p.w / 2, y: -p.h, vx: 0, vy: 0, face: -1, grounded: true, alive: true }));
  ironRivetsSetup(st, K.rivets);
  const s = ironStats(st); Object.assign(s, { ramps: s.ramps || 0, braces: s.braces || 0, lifts: s.lifts || 0 });
  Object.assign(st.tick, { hidden: true });
  ironLegBuild(ph);
}
// the solids (the leg's frame): ledges (one-way), plates (one-way slopes), the side walls, blocks, pistons, the gate
function ironLegBuild(ph) {
  const K = IRONLEG, S = [];
  K.ledges.forEach(([y, x0, x1], i) => S.push({ x0, y0: y, x1, y1: y + 16, one: true, kind: 'ledge', ledge: i }));
  for (const p of ph.plateList) S.push({ slope: true, x0: p.x0, x1: p.x1, ya: p.yb, yb: p.yt, one: true, kind: 'plate', plate: p.i, a: K.plateA });
  S.push({ x0: -K.left - 60, y0: -2600, x1: -K.left, y1: 400, kind: 'side' }, { x0: K.halfW, y0: -2600, x1: K.halfW + 60, y1: 400, kind: 'side' });
  for (const b of ph.blocks) { const y = ironLegLedge(b.from)[0]; b.solid = { x0: b.x, y0: y - b.h, x1: b.x + b.w, y1: y, kind: 'block', block: b, dx: 0, dy: 0 }; S.push(b.solid); }
  for (const q of ph.pistons) {
    const y = ironLegLedge(q.from)[0];
    q.sa = { x0: q.a, y0: y - q.ha, x1: q.a + q.w, y1: y + 4, kind: 'piston', piston: q, side: 'a', dx: 0, dy: 0 };
    q.sb = { x0: q.b, y0: y - q.hb, x1: q.b + q.w, y1: y + 4, kind: 'piston', piston: q, side: 'b', dx: 0, dy: 0 };
    S.push(q.sa, q.sb);
  }
  const G0 = K.knee, gy = ironLegLedge(G0.ledge)[0];
  ph.gateSolid = { x0: G0.gate, y0: gy - G0.gateH, x1: G0.gate + G0.gateW, y1: gy, kind: 'gate', off: false };
  S.push(ph.gateSolid);
  ph.solids = S;
}
// the stride clock: 0 .. up (planted), up .. up + swing (the swing); theta follows a half sine
function ironLegClock(st, dt) {
  const ph = st.ph, K = IRONLEG, up = ironLegUp(st), sw = ironLegSwing(st), T = up + sw;
  const was = ph.sc;
  ph.sc += dt;
  if (!ph.told && ph.sc >= T - ironLegTellT(st)) { ph.told = true; Sfx.play('ironStompTell'); ironWord(st, 'kla...', IS.x - 170, IS.y + 134, 15, { life: ironLegTellT(st), grow: 0.9, key: 'kla' }); }
  if (ph.sc >= T) { ph.sc -= T; ph.strides++; ph.told = false; ironLegPlant(st); }
  const u = (ph.sc - up) / sw;
  ph.theta = u > 0 && u < 1 ? K.lean * Math.sin(Math.PI * u) : 0;
  ph.swinging = u > 0 && u < 1;
  ph.u = u;
  if (was < up && ph.sc >= up) Sfx.play('ironlegSwingCreak');
}
function ironLegPlant(st) {
  const ph = st.ph;
  Sfx.play('ironlegPlantClang'); rumble(0, 0.6, 0.5, 200); rumble(1, 0.6, 0.5, 200);
  if (!reduceMotion) G.shake = Math.max(G.shake, 0.25);
  ironWord(st, 'KLANG!', IS.x - 170, IS.y + 128, 28, { life: 0.7, grow: 0.2, rise: 6 });
  for (const p of G.players) if (p.alive && !p.grounded) { p.vx -= 160; ironPop(st, p.x + p.w / 2, p.y - 6, 'WHOA!', { size: 12 }); }
  if (!ph.gate.done && ph.gate.held < 0) ph.gate.open = 0;
}
// how steep a surface is on screen right now (radians, positive rising to the right)
const ironLegSlopeNow = (ph, r) => (r && r.kind === 'plate' ? r.a : 0) - ph.theta;
// a hero's own control on the leg: on a plate too steep to stand on, slide down it (no running up, no jumping)
function ironLegCtl(p, dt) {
  const ph = G.mst.ph, K = IRONLEG, g = p.ground;
  const steep = p.grounded && g && g.kind === 'plate' && ironLegSlopeNow(ph, g) > K.maxA;
  // the top lip: nearly at the top when it turns too steep, you catch it and scramble over onto the ledge above; and
  // a pawl there stops anyone stepping back down onto a plate from its ledge (ramps only go up)
  const pl = p.grounded && g && g.kind === 'plate' ? ph.plateList[g.plate] : null;
  if (pl && p.x + p.w / 2 > pl.x1 - K.lip && (steep || p.input.left && !p.input.right)) { p.x = pl.x1 + 1; p.y = pl.yt - p.h; p.vy = 0; p.vx = 0; p.grounded = false; p.sliding = false; return; }
  // dropping through a ledge takes a deliberate hold of down (a crouch for the pistons never drops you by mistake)
  // (one ledge a hold: nobody rains down the whole leg on one key. And there is nothing under the ankle)
  p.downHeld = p.input.down ? (p.downHeld || 0) + dt : 0;
  if (!p.input.down) p.dropped = false; else if (p.dropT > 0) p.dropped = true;
  if (!steep && p.input.down && p.grounded && g && g.kind === 'ledge' && (p.downHeld < K.dropHold || p.dropped || !g.ledge)) {
    const real = p.input; p.input = Object.assign({}, real, { down: false });
    try { control(p, dt); } finally { p.input = real; }
    p.sliding = false; return;
  }
  if (!steep) { control(p, dt); p.sliding = false; return; }
  // starting to slide back down a ramp counts as a miss toward the gold help (no Clang)
  if (!p.sliding && p.y + p.h < pl.yb - 30 && ironMiss(G.mst, 'leg') >= IRON.goldAfter) ironLegGold(G.mst);
  const real = p.input;
  p.input = Object.assign({}, real, { left: false, right: false, jump: false, up: false }); p.pendingJump = false;
  try { control(p, dt); } finally { p.input = real; }
  p.vx = -K.slideV; p.face = -1; p.sliding = true;
}
function ironLegStep(st, dt) {
  const ph = st.ph, K = IRONLEG, ps = G.players;
  ph.t += dt;
  if (ph.ring.t >= 0) { ironLegRingStep(st, dt); return; }
  if (st.idle) { ironCoast(st, dt, ph.solids); return; }
  ironLegClock(st, dt);
  ironLegBlocks(st, dt);
  ironLegPistons(st, dt);
  ironLegGate(st, dt);
  for (const p of ps) {
    const was = p.grounded;
    ironBody(p, dt, ph.solids, { partner: true, ctl: ironLegCtl });
    // falls: a long drop is a Clang (slid off a plate and down past the ledge below)
    if (was && !p.grounded) { ph.fallFrom[p.id] = p.y + p.h; ph.asked[p.id] = p.dropT > 0 && (ironLegPlan(st)[p.id] || {}).why === 'drop'; }   // (climbing down as they were told to is no fall)
    if (!p.grounded && p.vy < 0) ph.fallFrom[p.id] = Math.min(ph.fallFrom[p.id], p.y + p.h);
    if (!was && p.grounded) {
      const drop = p.y + p.h - ph.fallFrom[p.id];
      if (drop > K.storey * 1.45 && !p.onPartner && !ph.asked[p.id]) { if (ironClang(st, p, { still: true, kind: 'fall', word: 'CLANG!' }) && ironMiss(st, 'leg') >= IRON.goldAfter) ironLegGold(st); }
    }
    if (p.grounded) ph.fallFrom[p.id] = p.y + p.h;
    if (p.grounded && p.ground && p.ground.kind === 'ledge' && p.ground.ledge !== ph.ledgeOf[p.id]) {
      const l0 = ph.ledgeOf[p.id], l1 = p.ground.ledge;
      if (l1 === l0 + 1 && ph.plateList.some(q => q.from === l0)) ironStats(st).ramps++;
      ph.ledgeOf[p.id] = l1;
    }
    if (p.grounded && p.ground && p.ground.kind === 'block') ph.ledgeOf[p.id] = p.ground.block.from;   // (dropped onto it from above)
    if (p.grounded && p.ground && (p.ground.kind === 'plate' || p.ground.kind === 'piston')) {   // (the same for a ramp or a piston of another ledge)
      const q = p.ground.piston, from = q ? q.from : K.plates[p.ground.plate][1], at = ph.ledgeOf[p.id];
      if (at !== from && at !== from + 1) ph.ledgeOf[p.id] = from + (q && q.locked ? 1 : 0);
    }
    // fell out under the ankle (should not happen): back onto the cuff
    if (p.y > 300) { p.x = -200; p.y = -p.h - 2; p.vy = 0; }
  }
  ironLegVents(st, dt);
  ironLegCrows(st, dt);
  // the hip gear: both on its tooth
  const R = K.ring, ry = ironLegLedge(R.ledge)[0];
  const on = ps.filter(p => p.alive && p.grounded && Math.abs(p.y + p.h - ry) < 3 && p.x + p.w / 2 > R.x0 && p.x + p.w / 2 < R.x1);
  if (on.length === 2) { ph.ring.t = 0; Sfx.play('ironlegGearCarry'); ironNews(st, 'Up you go!'); ironCelebrate(st, 0.5); }
  else if (on.length === 1 && !(ph.ringNag > 0)) { ph.ringNag = ph.ringNag === undefined ? 2.5 : 6; if (ph.ringNag > 3) ironSay(st, 'It only goes up with both of you on it!', 3, { caption: true }); }
  if (ph.ringNag > 0) ph.ringNag -= dt;
  ironLegCamera(st, dt);
  ironRivetsStep(st, dt);
}
function ironLegGold(st) { ironGoldOnce(st, 'leg', 'Gold help! The leg swings slower now, and the stomp is called earlier.'); }
// the camera: follows the lower hero, keeps the upper in view when it can
function ironLegCamera(st, dt) {
  const ps = G.players.filter(p => p.alive);
  if (!ps.length) return;
  const lo = Math.max(...ps.map(p => p.y + p.h)), hi = Math.min(...ps.map(p => p.y));
  let want = lo - 400;
  if (hi < want + 70) want = Math.max(hi - 70, lo - 500);
  want = clamp(want, -2180, -380);
  st.ph.camY += (want - st.ph.camY) * Math.min(1, dt * 3);
  st.cam.y = st.ph.camY; st.cam.x = -480;
}
/* --- ballast blocks --- */
function ironLegBlocks(st, dt) {
  const ph = st.ph, K = IRONLEG;
  for (const b of ph.blocks) {
    const y = ironLegLedge(b.from)[0], x0 = b.x;
    // a brace: a hero on the block's ledge right beside it, holding the action
    // (a brace stays wedged for a moment after letting go, so a blink does not lose it)
    const was = b.braced;
    b.braced = -1;
    for (const p of G.players) {
      // the action beside it, or simply leaning on it (pushing into its side)
      if (!p.alive || !p.grounded || !p.ground || p.ground.ledge !== b.from) continue;
      const cx = p.x + p.w / 2, R = cx > b.x + b.w - 2 && cx < b.x + b.w + 30, L = cx < b.x + 2 && cx > b.x - 30;
      const lean = R && p.input.left && p.x <= b.x + b.w + 1 || L && p.input.right && p.x + p.w >= b.x - 1;
      if ((R || L) && p.input.act || lean) b.braced = p.id;
    }
    if (b.braced >= 0) b.wedge = 1.2; else if ((b.wedge = (b.wedge || 0) - dt) > 0 && was >= 0) b.braced = was;
    if (b.braced >= 0 && !b.bracedWas) { Sfx.play('ironlegBlockBrace'); ironStats(st).braces++; }
    // braced while upright: the bracer shoves it home (or, from its uphill side, hauls it) and walks with it
    if (b.braced >= 0 && !ph.swinging && b.x > b.rest) {
      const bp = G.players[b.braced], m = Math.min(110 * dt, b.x - b.rest);
      b.x -= m; bp.x -= m;
    }
    b.bracedWas = b.braced >= 0;
    // the clamp lever on the ledge above: anyone up there pressing the action beside it locks the block at rest
    const ly = ironLegLedge(b.from + 1)[0];
    if (!b.clamped) for (const p of G.players) {
      if (!p.alive || !p.grounded || Math.abs(p.y + p.h - ly) > 3 || !(p.input.act || p.pendingAct) || Math.abs(p.x + p.w / 2 - b.lever) >= 30) continue;
      b.clamped = true; p.pendingAct = false; Sfx.play('ironlegLeverClunk'); ironPop(st, b.lever, ly - 50, 'CLUNK!', { size: 15 }); ironNews(st, 'Clamped! Climb the block.');
    }
    if (b.clamped) b.x = Math.max(b.rest, b.x - 110 * dt);
    else if (b.braced < 0) {
      if (ph.theta > 0.1) b.x = Math.min(b.end, b.x + 150 * dt * ph.theta / K.lean);
      else if (!ph.swinging) b.x = Math.max(b.rest, b.x - 40 * dt);
      // a hero standing in its way at the wall end stops it
      for (const p of G.players) { if (!p.alive || p.ground !== null && p.ground && p.ground.ledge !== b.from) continue; const px = p.x; if (b.x + b.w > px && x0 + b.w <= px + 1 && p.y + p.h > y - b.h && px + p.w >= K.halfW - 1) b.x = px - b.w; }
    }
    if (Math.abs(b.x - x0) > 0.5 && ph.theta > 0.1 && b.braced < 0 && !b.sliding) { b.sliding = true; Sfx.play('ironlegBlockSlide'); }
    if (b.x === x0) b.sliding = false;
    b.solid.x0 = b.x; b.solid.x1 = b.x + b.w; b.solid.dx = b.x - x0;
    // heroes standing in its path get shoved along
    for (const p of G.players) {
      if (!p.alive || p.grounded && p.ground === b.solid) continue;
      if (p.y + p.h > y - b.h + 2 && p.y < y && p.x < b.x + b.w && p.x + p.w > b.x) { if (b.x > x0) p.x = b.x + b.w; else if (b.x < x0) p.x = b.x - p.w; }
    }
    if (!b.done && G.players.every(p => (p.y + p.h) <= ironLegLedge(b.from + 1)[0] + 2)) { b.done = true; ironCelebrate(st, 0.5); ironNext(st); }
  }
}
/* --- pistons --- */
function ironLegPistons(st, dt) {
  const ph = st.ph, K = IRONLEG;
  for (const q of ph.pistons) {
    const on = side => G.players.filter(p => p.alive && p.grounded && p.ground === (side === 'a' ? q.sa : q.sb));
    // (whoever crouches with a foot over the other piston draws it in: the rising one would lift them off their own)
    for (const p of on('a')) if (p.input.down) p.x = Math.min(p.x, q.b - p.w - 1);
    for (const p of on('b')) if (p.input.down) p.x = Math.max(p.x, q.a + q.w + 1);
    const pa = on('a').some(p => p.input.down), pb = on('b').some(p => p.input.down);
    let ta = q.h0, tb = q.h0;
    // locked: the near one stays up as a bridge to the ledge; the far one is a lift (down empty, up with someone on it)
    if (q.locked) { ta = K.storey; tb = on('b').length ? K.storey : 0; }
    else if (pa && !pb) { ta = 0; tb = K.storey; }
    else if (pb && !pa) { tb = 0; ta = K.storey; }
    const v = 170 * dt, ha0 = q.ha, hb0 = q.hb;
    q.ha += clamp(ta - q.ha, -v, v); q.hb += clamp(tb - q.hb, -v, v);
    if ((q.ha !== ha0 || q.hb !== hb0) && !q.hissT) { q.hissT = 0.6; Sfx.play('ironlegPistonHiss'); }
    q.hissT = Math.max(0, (q.hissT || 0) - dt);
    const y = ironLegLedge(q.from)[0];
    q.sa.y0 = y - q.ha; q.sa.dy = -(q.ha - ha0); q.sb.y0 = y - q.hb; q.sb.dy = -(q.hb - hb0);
    // a rising piston has a rim: whoever rides it up stays on it until it stops
    for (const [sol, h, h0] of [[q.sa, q.ha, ha0], [q.sb, q.hb, hb0]]) {
      if (h <= h0 + 1e-6) continue;
      for (const p of G.players) if (p.alive && p.grounded && p.ground === sol) p.x = clamp(p.x, sol.x0 - p.w / 2 + 4, sol.x1 - p.w / 2 - 4);
    }
    // the lever on the ledge above: anyone up there pressing the action beside it locks both high
    const ly = ironLegLedge(q.from + 1)[0];
    if (!q.locked) for (const p of G.players) {
      if (!p.alive || !p.grounded || Math.abs(p.y + p.h - ly) > 3 || !(p.input.act || p.pendingAct)) continue;
      // (locked high, only its head holds: whoever comes up from below later walks past the shaft to the lift)
      if (Math.abs(p.x + p.w / 2 - q.lever) < 30) { q.locked = q.sa.one = true; p.pendingAct = false; Sfx.play('ironlegLeverClunk'); ironPop(st, q.lever, ly - 50, 'CLUNK!', { size: 15 }); ironStats(st).lifts++; ironNews(st, 'Locked! Ride the far piston up.'); }
    }
    if (!q.done && G.players.every(p => (p.y + p.h) <= ly + 2 && p.x + p.w / 2 < q.a + 4)) { q.done = true; ironCelebrate(st, 0.5); ironNext(st); }
  }
}
/* --- the knee gate --- */
function ironLegGate(st, dt) {
  const ph = st.ph, K = IRONLEG, G0 = K.knee, gy = ironLegLedge(G0.ledge)[0], gt = ph.gate;
  gt.held = -1;
  for (const p of G.players) if (p.alive && p.grounded && Math.abs(p.y + p.h - gy) < 3 && p.input.act && Math.abs(p.x + p.w / 2 - G0.lever) < 24) gt.held = p.id;
  const want = ph.theta > 0.18 || gt.held >= 0 || gt.done ? 1 : (ph.swinging ? gt.open : 0);
  const was = gt.open;
  gt.open += clamp(want - gt.open, -dt * 5, dt * 3);
  if (was < 0.5 && gt.open >= 0.5) Sfx.play('ironlegKneeOpen');
  if (was >= 0.5 && gt.open < 0.5) Sfx.play('ironlegKneeShut');
  ph.gateSolid.off = gt.open > 0.5;
  // shutting on a hero: they are pushed out to the side they are more on
  if (!ph.gateSolid.off) for (const p of G.players) {
    const s = ph.gateSolid;
    if (p.alive && p.x + p.w > s.x0 && p.x < s.x1 && p.y + p.h > s.y0 && p.y < s.y1) p.x = p.x + p.w / 2 < (s.x0 + s.x1) / 2 ? s.x0 - p.w : s.x1;
  }
  if (!gt.done && G.players.every(p => p.x + p.w / 2 < G0.gate - 10 && Math.abs(p.y + p.h - gy) < 40)) { gt.done = true; ironCelebrate(st, 0.6); ironNext(st); ironNews(st, 'Through the knee! Halfway up.'); }
}
/* --- steam vents on some plates: they puff mid-swing on alternate strides --- */
function ironLegVents(st, dt) {
  const ph = st.ph, K = IRONLEG, up = ironLegUp(st);
  const at = up + ironLegSwing(st) * K.vent.at;
  for (const v of ph.vents) {
    const pl = ph.plateList[v.plate], due = pl.vent === 1 ? ph.strides % 2 === 1 : ph.strides % 2 === 0;
    v.t += dt;
    if (v.state === 'idle' && due && ph.sc >= at - K.vent.tell && ph.sc < at) { v.state = 'tell'; v.t = 0; Sfx.play('ironlegVentPuff'); }
    else if (v.state === 'tell' && v.t >= K.vent.tell) { v.state = 'puff'; v.t = 0; Sfx.play('ironlegVentPuff'); }
    else if (v.state === 'puff') {
      for (const p of G.players) {
        if (!p.alive || st.safe[p.id] > 0) continue;
        const cx = p.x + p.w / 2;
        if (Math.abs(cx - (pl.x0 + pl.x1) / 2) < 40 && p.y + p.h > pl.yt - 30 && p.y + p.h < pl.yb - 8) {   // the middle of the plate, where the nozzle is
          knock(p, -240, -260, 0.3, 0.3);
          if (ironClang(st, p, { still: true, kind: 'vent', word: 'PFFT!' }) && ironMiss(st, 'leg') >= IRON.goldAfter) ironLegGold(st);
        }
      }
      if (v.t >= K.vent.puff) { v.state = 'idle'; v.t = 0; }
    }
  }
}
/* --- the oil birds --- */
function ironLegCrows(st, dt) {
  const ph = st.ph;
  for (const c of ph.crows) {
    c.t += dt; c.flap = Math.max(0, c.flap - dt);
    if (c.away > 0) { c.away -= dt; continue; }
    const y = ironLegLedge(c.l)[0];
    for (const p of G.players) {
      if (!p.alive || !p.grounded || Math.abs(p.y + p.h - y) > 3) continue;
      if (Math.abs(p.x + p.w / 2 - c.x) < 16) {
        c.away = 6; c.flap = 0.8; p.stun = Math.max(p.stun, 0.45); p.vx = 0;
        Sfx.play('ironlegCrowFlap'); Sfx.play('ironlegCrowCaw'); ironPop(st, c.x, y - 40, 'CAW!', { size: 14 });
      }
    }
  }
}
/* --- the hip gear turns and winds up the chain their stage hangs from, into the belt --- */
function ironLegRingStep(st, dt) {
  const ph = st.ph, r = ph.ring, ry = ironLegLedge(IRONLEG.ring.ledge)[0];
  r.t += dt; r.up = 74 * Math.max(0, r.t - 0.35) * Math.min(1, r.t);
  ph.theta = Math.max(0, ph.theta - dt * 0.6);
  for (const p of G.players) { p.vx = 0; p.vy = 0; p.grounded = true; p.y = ry - p.h - r.up; }
  if (r.t > 2.4 && !st.cut) ironPhaseDone(st, { say: 'Up to its belt. It is looking at you now...' });
}

/* --- the plan: what each hero should be doing (hints, badges and the brain read it) --- */
// the station a ledge starts: { kind: 'ramp' | 'block' | 'piston' | 'knee' | 'ring', ... }
function ironLegStation(ph, ledge, p) {
  const K = IRONLEG;
  const b = ph.blocks.find(q => q.from === ledge); if (b) return { kind: 'block', b };
  const q = ph.pistons.find(q2 => q2.from === ledge); if (q) return { kind: 'piston', q };
  if (ledge === K.knee.ledge && p && p.x + p.w / 2 > K.knee.gate + K.knee.gateW / 2) return { kind: 'knee' };
  if (ledge === K.ring.ledge) return { kind: 'ring' };
  const pl = ph.plateList.find(r => r.from === ledge); if (pl) return { kind: 'ramp', pl };
  return { kind: 'none' };
}
// can a hero at x start this ramp now and be up before the plant? (the brain's rule, with 0.25 s to spare)
function ironLegRampOk(st, pl, x) {
  const ph = st.ph, K = IRONLEG, up = ironLegUp(st), sw = ironLegSwing(st), u = (ph.sc - up) / sw;
  const uOff = Math.asin(Math.min(1, (K.plateA - K.maxA) / K.lean)) / Math.PI;   // the share of the swing it is too steep
  if (u < uOff - 0.04 || u > 1 - uOff) return false;
  const tLeft = (1 - uOff - u) * sw, need = (Math.abs(pl.x0 - x) + K.plateDX) / PHYS.maxRun + 0.25;
  return tLeft > need;
}
function ironLegPlan(st) {
  const ph = st.ph, K = IRONLEG, ps = G.players, out = [{}, {}];
  if (ph.ring.t >= 0) return [{ why: 'ride' }, { why: 'ride' }];
  const L = ps.map(p => ph.ledgeOf[p.id]);
  const lo = Math.min(L[0], L[1]);
  for (const id of [0, 1]) {
    const p = ps[id], o = ps[1 - id], l = L[id], cx = p.x + p.w / 2, s = ironLegStation(ph, l, p);
    const ahead = l > lo;
    if (s.kind === 'block') {
      const b = s.b, climb = ph.first, ly = ironLegLedge(l + 1);
      const up = L[1 - id] === l + 1;
      out[id] = up && !b.clamped ? { why: 'brace', x: Math.min(b.x + b.w + 12, IRONLEG.halfW - 12), hold: 'act', say: 'Keep bracing: ' + NAMES[1 - id] + ' pulls the clamp lever up there.' }
        : up || id === climb
        ? (p.grounded && p.ground === b.solid ? { why: 'hop', x: b.x + 11, say: 'Jump up onto the ledge!' } : { why: 'climb', x: b.x + 11, say: b.braced >= 0 || b.clamped ? 'Up onto the block, then the ledge!' : 'Brace it!' })
        : { why: 'brace', x: Math.min(b.x + b.w + 12, IRONLEG.halfW - 12), hold: 'act', say: 'Lean on the block (or hold ' + ironKey(id, 'act') + ' beside it): brace it!' };
      void ly;
    } else if (s.kind === 'piston') {
      const q = s.q, rider = ph.first;
      if (q.locked) out[id] = { why: 'lift', x: q.b + q.w / 2 };
      else out[id] = id === rider ? { why: 'ride', x: q.a + q.w / 2, say: 'Stand on the near piston and ride it up!' } : { why: 'press', x: q.b + q.w / 2, hold: 'down', say: 'When ' + NAMES[1 - id] + ' is on the near piston, crouch on the far one!' };
    } else if (s.kind === 'knee') {
      out[id] = { why: 'knee', x: K.knee.gate + 30, say: 'Run through the knee while it swings open!' };
    } else if (s.kind === 'ring') {
      out[id] = { why: 'ring', x: 250 - id * 40, say: L[1 - id] === l ? null : 'Wait on the hip gear for ' + NAMES[1 - id] + '.' };
    } else if (s.kind === 'ramp') {
      out[id] = { why: 'ramp', x: s.pl.x0 - 14, plate: s.pl, say: ph.swinging ? 'Run up the ramp now!' : 'Wait for the swing, then run up!' };
    }
    // someone on the ledge above a two-hero station helps from there
    if (ahead && l === lo + 1) {
      const sl = ironLegStation(ph, lo, o);
      if (sl.kind === 'block' && !sl.b.clamped) out[id] = { why: 'lever', x: sl.b.lever, tap: 'act', say: 'Pull the clamp lever! (' + ironKey(id, 'act') + ')' };
      else if (sl.kind === 'block') out[id] = { why: 'wait', x: ironLegWaitX(ph, l, p) };
      else if (sl.kind === 'piston' && !sl.q.locked) out[id] = { why: 'lever', x: sl.q.lever, tap: 'act', say: 'Pull the lever! (' + ironKey(id, 'act') + ')' };
      else if (sl.kind === 'piston') out[id] = { why: 'wait', x: sl.q.lever - 40 };
      else if (sl.kind === 'ramp') out[id] = { why: 'wait', x: ironLegWaitX(ph, l, p) };
    } else if (ahead && l >= lo + 2) out[id] = { why: 'drop', x: ironLegDropX(ph, l, p), say: 'Too far ahead! Hold ' + ironKey(id, 'down') + ' to drop back down to ' + NAMES[1 - id] + '.' };
    else if (ahead) out[id] = { why: 'wait', x: ironLegWaitX(ph, l, p), say: 'Wait for ' + NAMES[1 - id] + '.' };
    // the knee: the one through holds the lever for the other
    if (l === K.knee.ledge && L[1 - id] === l) {
      const through = q => q.x + q.w / 2 < K.knee.gate - 4;
      if (through(p) && !through(o) && !ph.gate.done) out[id] = { why: 'gate', x: K.knee.lever, hold: 'act', say: 'Hold ' + ironKey(id, 'act') + ' on the lever: keep the gate open!' };
      else if (!through(p) && through(o) && !ph.gate.done) out[id] = { why: 'through', x: K.knee.gate - 40, say: ph.gate.held >= 0 ? 'Through the gate, quick!' : 'Wait for the lever.' };
    }
    void cx;
  }
  return out;
}
// where to drop from ledge l to the ledge below (over both, clear of the ramps and pistons that come up from below)
// (whoever stands at the foot of a ramp can't get past it: straight down there, past the ledges below that don't reach so far)
function ironLegDropX(ph, l, p) {
  const K = IRONLEG, cx = p.x + p.w / 2, pl = ironLegFoot(ph, l, p); if (pl) return pl.x0 - 32;
  const a = ironLegLedge(l), b = ironLegLedge(l - 1), x0 = Math.max(a[1], b[1]) + 16, x1 = Math.min(a[2], b[2]) - 16;
  const no = K.plates.filter(q => q[1] === l - 1).map(q => [q[0] - 20, q[0] + K.plateDX + 20])
    .concat(K.pistons.filter(q => q.from === l || q.from === l - 1).map(q => [q.a - 30, q.b + q.w + 30]), K.blocks.filter(q => q.from === l).map(q => [q.rest - 16, q.end + q.w + 16]));
  let best = (x0 + x1) / 2, bd = 1e9;
  for (let x = x0; x <= x1; x += 4) if (!no.some(([r0, r1]) => x > r0 && x < r1) && Math.abs(x - cx) < bd) { best = x; bd = Math.abs(x - cx); }
  return best;
}
// the ramp that starts on ledge l, if the hero is still in front of it or on it
function ironLegFoot(ph, l, p) { return ph.plateList.find(q => q.from === l && (p.x + p.w / 2 < q.x0 + 40 || p.ground && p.ground.kind === 'plate' && p.ground.plate === q.i)); }
// where to wait on a ledge (out of the way, not on a crow)
function ironLegWaitX(ph, l, p) {
  const pl = ironLegFoot(ph, l, p); if (pl) return pl.x0 - 32;   // (short of the next ramp's foot: whoever walks on into it slides back again and again)
  const b = ph.blocks.find(q => q.from === l); if (b) return b.end + b.w + 16;   // (behind the block, where it doesn't push anybody about)
  const [, x0, x1] = ironLegLedge(l);
  return clamp((x0 + x1) / 2, x0 + 30, x1 - 30);
}
/* --- drawing (the pictures: ILG, ink-leg.js) --- */
// what each hero is asked to press
function ironLegAsks(st) {
  const ph = st.ph, K = IRONLEG, P = ironLegPlan(st), s = ironStats(st), learn = s.ramps < 5 || ironHasGold(st, 'leg');
  if (ph.ring.t >= 0) return null;
  return G.players.map((p, id) => {
    const q = P[id] || {}, w = q.why, cx = p.x + p.w / 2, y = p.ground && p.ground.kind === 'ledge' ? ironLegLedge(p.ground.ledge)[0] : p.y + p.h, pt = (x, yy, text) => { IS.point(x, yy, { id, text }); return null; };
    if (w !== 'wait') ph.waitAt[id] = ph.t;   // (who is ahead learns why nothing happens, but not at every short wait)
    if (!p.alive || !p.grounded) return null;
    if (p.ground && p.ground.kind === 'plate') return learn && !p.sliding ? ['right', 'Run!'] : null;
    const due = q.plate && ph.vents.find(v => v.plate === q.plate.i && (v.state !== 'idle' || (q.plate.vent === 1 ? ph.strides % 2 === 1 : ph.strides % 2 === 0)));
    if (w === 'ramp') {
      const up = id && P[0].plate === q.plate && !cpuOn(0) ? 34 : 0;   // (two arrows on one spot: one label above the other)
      if (cx > q.plate.x0 + 6 || cx < q.x - 150) return pt(q.plate.x0 - 8, y - 66 - up, 'This way up');   // (its foot: whoever is past it stands under the ramp)
      if (due) return pt(q.plate.x0 + 62, y - 116 - up, 'Steam! Wait');
      if (ironLegRampOk(st, q.plate, cx)) return ['right', 'Run up!'];
      return learn ? pt(q.plate.x0 + 6, y - 66 - up, 'Wait for the swing') : null;
    }
    if (w === 'brace') { const b = ph.blocks.find(z => z.from === ph.ledgeOf[id]); return b && (Math.abs(cx - b.x - b.w) < 34 || Math.abs(cx - b.x) < 34) && p.ground !== b.solid ? ['act', b.braced === id ? 'Keep holding it' : 'Hold the block'] : pt(q.x, y - 90, 'Hold it here'); }
    if (w === 'hop') return ['jump', 'Hold: jump up'];
    if (w === 'climb') { const b = ph.blocks.find(z => z.from === ph.ledgeOf[id]); return b.braced >= 0 || b.clamped ? pt(b.x + b.w / 2, y - 112, 'Climb the block') : null; }
    if (w === 'lever') return Math.abs(cx - q.x) < 30 ? ['act', 'Pull'] : pt(q.x, y - 74, 'Lever');
    if (w === 'ride') { const z = ph.pistons.find(v => v.from === ph.ledgeOf[id]); return !z || p.ground !== z.sa ? pt(q.x, y - 78, 'Stand on A') : z.ha >= K.storey - 3 ? ['left', 'Step off'] : learn || z.ha <= z.h0 ? pt(q.x, y - 84, 'Stay on it') : null; }
    if (w === 'press') { const z = ph.pistons.find(v => v.from === ph.ledgeOf[id]); if (z && p.ground !== z.sb) return pt(q.x, y - 78, 'Stand on B'); return G.players[1 - id].ground === z.sa ? ['down', 'Hold: push it down', { under: true }] : null; }
    if (w === 'lift') { const z = ph.pistons.find(v => v.from === ph.ledgeOf[id]); return p.ground !== z.sb && p.ground !== z.sa ? pt(q.x, y - 78, 'Lift') : p.ground === z.sa || z.hb >= K.storey - 3 ? ['left', 'Step off'] : pt(q.x, y - 84, 'Stay on it'); }
    if (w === 'knee') return ph.gateSolid.off ? ['left', 'Through!'] : pt(K.knee.gate + 8, y - 128, 'Opens as it swings');
    if (w === 'gate') return Math.abs(cx - q.x) < 24 ? ['act', 'Hold it open'] : pt(q.x, y - 74, 'Hold the lever');
    if (w === 'through') return ph.gateSolid.off ? ['left', 'Through!'] : null;
    if (w === 'drop') return Math.abs(cx - q.x) < 20 && p.ground && p.ground.kind === 'ledge' ? ['down', 'Hold: climb down'] : pt(q.x, y - 40, 'Back to ' + NAMES[1 - id]);
    if (w === 'ring' && ironLegStation(ph, ph.ledgeOf[id], p).kind === 'ring' && (cx < K.ring.x0 || cx > K.ring.x1)) return pt(210, y - 60, 'Both of you');
    if (w === 'wait' && ph.t - ph.waitAt[id] > 1.6) return pt(q.x, y - 74, 'Wait for ' + NAMES[1 - id]);
    return null;
  });
}

IRON_PHASES.leg = {
  setup(st, L) { ironLegSetup(st, L); },
  wait(st, dt) { ironCoast(st, dt, st.ph.solids); },
  coast(st, dt) { if (st.ph.ring.t >= 0) ironLegRingStep(st, dt); else ironCoast(st, dt, st.ph.solids); },
  step(st, dt) { ironLegStep(st, dt); },
  plan(st) { return ironLegPlan(st); },
  busy(st) { return st.ph.ring.t >= 0; },
  asks(st) { return ironLegAsks(st); },
  // they stand upright while the leg leans under them; on a plate that has turned too steep they sit down and slide
  hero(st, p) { const a = st.ph.theta; return p.sliding ? { pose: 'sit', mood: 'wow', tilt: 0.5 - a } : { tilt: (p.grounded ? -a : -a * 0.8) - (p.crouch ? 0 : 0), pose: p.crouch ? 'crouch' : null }; },
  lean(st) { return st.ph.theta; },
  eye(st) { const r = st.ph.ring.t; return { z: 1.24, min: 0.94, pad: [40, 92], cx: 0, dy: r >= 0 ? -60 : -34, box: [-560, -2520, 560, 136], rate: 3.6 }; },
  sky(st) { ILG.skyAll(st); },
  back(st) { ILG.back(st); },
  music() { return { song: 'ironmarch2', amb: 'ironHeights' }; },
  stat(st) { const s = st.stats.leg; return s && s.ramps ? { label: 'Ramps run', value: s.ramps } : null; },
};

/* --- sounds --- */
Sfx.extra.ironlegSwingCreak = function () { this.tone(110, 1.3, 'sawtooth', 0.018, 70); this.noise(1.2, { f: 500, q: 6, vol: 0.012, a: 0.3 }); };
Sfx.extra.ironlegPlantClang = function () { this.tone(70, 0.5, 'sine', 0.09, 40); this.tone(420, 0.25, 'square', 0.025, 300); this.noise(0.4, { type: 'lowpass', f: 1200, to: 200, vol: 0.05 }); };
Sfx.extra.ironlegBlockSlide = function () { this.noise(0.8, { f: 700, q: 3, vol: 0.02, a: 0.1 }); this.tone(90, 0.7, 'sawtooth', 0.012, 70); };
Sfx.extra.ironlegBlockBrace = function () { this.tone(160, 0.12, 'square', 0.03, 120); this.noise(0.12, { f: 900, vol: 0.02 }); };
Sfx.extra.ironlegPistonHiss = function () { this.noise(0.5, { type: 'highpass', f: 2500, to: 1500, vol: 0.025, a: 0.05 }); };
Sfx.extra.ironlegLeverClunk = function () { this.tone(140, 0.12, 'square', 0.05, 90); this.tone(90, 0.18, 'sine', 0.05, null, 0.06); };
Sfx.extra.ironlegKneeOpen = function () { this.tone(80, 0.5, 'sawtooth', 0.02, 130); this.noise(0.4, { f: 400, q: 4, vol: 0.015 }); };
Sfx.extra.ironlegKneeShut = function () { this.tone(130, 0.2, 'sawtooth', 0.025, 60); this.noise(0.15, { type: 'lowpass', f: 600, vol: 0.04, delay: 0.15 }); };
Sfx.extra.ironlegVentPuff = function () { this.noise(0.45, { type: 'highpass', f: 1800, to: 900, vol: 0.03, a: 0.04 }); };
Sfx.extra.ironlegCrowFlap = function () { for (let k = 0; k < 4; k++) this.noise(0.06, { f: 900, q: 2, vol: 0.02, delay: k * 0.08 }); };
Sfx.extra.ironlegCrowCaw = function () { this.tone(520, 0.18, 'sawtooth', 0.025, 380); this.tone(500, 0.16, 'sawtooth', 0.02, 360, 0.22); };
Sfx.extra.ironlegGearCarry = function () { for (let k = 0; k < 12; k++) this.tone(200 + (k % 3) * 40, 0.05, 'square', 0.015, null, k * 0.18); };

ironRoom('leg', {
  jobs: {
    both: { act: ['brace', 'lever', 'hold'], legend: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump <kbd>S</kbd> crouch, hold to drop <kbd>F</kbd> brace, pull a lever',
      howTo: ['Run the ramps while the leg swings. Be on a ledge when it stomps.', 'Crouch on a piston to raise the other one.'] },
  },
  act: { label: 'brace', labels: ['brace', 'brace'] },
  tip: IRON_PARTS.leg.tip,
});
