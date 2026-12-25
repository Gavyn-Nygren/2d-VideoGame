/* Pip & Bo - Computer partner: 35-1 Moonwick Academy, class 'cauldron' (Runaway Cauldron). */
'use strict';

/* The plan (rules: js/levels/world35/wiz-cauldron.js). Each keeps one job for the whole ride (S.ph.stir on the rim, S.ph.run on
   foot); the computer plays whichever job its player has, reading the class's plan(st).
   - STIRRER: stirs each bubble as it fills its gold ring (a little early or late, like a person, but inside the time for it),
     throws the switch to the clean rail before a fork, and pulls the brake when the cauldron is about to roll past the wanted
     ingredient while the runner is far from it. In the Great Drop the same stirs make the potion glow.
   - RUNNER: never touches a look-alike: walks to the wanted ingredient (from a crate or a flour sack for a high shelf, a jump
     under a low one), hops barrels, crates, cheese wheels, fire balls and the gap, waits out a steam vent that is about to
     blow, then waits ahead of the cauldron and tosses when it is near. In the Great Drop: salt on the gold rail.
   It never clears alone: a person who doesn't stir boils it over, a person who doesn't fetch leaves the recipe empty, and
   no gap in the Great Drop is crossed without both. */
function wizCaulBrainStir(bst, p, out, S, P) {
  const ph = S.ph, drop = ph.mode === 'drop';
  if (ph.mode !== 'roll' && ph.mode !== 'park' && !drop) { bst.aim = null; return out; }
  if (ph.fly) return out;
  // a fresh aim for each bubble, a little off the best moment (one press for each, as a person would)
  const k = wizCaulNearK(ph), key = ph.slope + '|' + drop + '|' + ph.jump + '|' + k + '|' + (ph.bt < 0.1 ? 0 : 1);
  if (bst.k !== key) { bst.k = key; bst.aim = (Math.random() - 0.5) * wizCaulEarly(ph, k) * 1.2; bst.done = false; }
  const d = ph.bt - wizCaulMarkT(ph, k);
  if (!wizCaulStirred(ph) && !bst.done && d >= bst.aim && d < bst.aim + 0.1) { out.act = 'tap'; bst.done = true; }
  if (P.hold === 'up') out.jump = out.held = true; else if (P.hold === 'down') out.down = true; else if (P.hold === 'left') out.left = true;
  // what the runner (the person) should do
  const w = wizCaulWant(ph);
  if (drop) { if (wizCaulInZone(ph) && !ph.salted) wizBrainSay(bst, p, 'salt', 'Salt now!', 3); }
  else if (ph.carry) { const rn = G.players[ph.run]; if (Math.hypot(rn.x - ph.cx, rn.y - wizCaulRim(ph)) < WIZCAUL.toss - 20) wizBrainSay(bst, p, 'toss', 'Toss it in!', 6); }
  else if (w) wizBrainSay(bst, p, 'fetch' + ph.got, 'Next: the ' + WIZCAUL_NAMES[w.type] + '!', 30);
  return out;
}
// a jump over whatever is just ahead on the floor (a barrel, a crate, the gap)
function wizCaulBrainObstacle(ph, p, dir) {
  const cx = p.x + p.w / 2;
  if (wizCaulInGap(cx + dir * 26, 0) && !wizCaulInGap(cx, 0)) return true;
  const ahead = (x0, x1, y0) => (dir > 0 ? x0 > p.x + p.w - 2 && x0 < p.x + p.w + 26 : x1 < p.x + 2 && x1 > p.x - 26) && y0 < p.y + p.h - 4;
  for (const r of ph.solids) if (!r.one && ahead(r.x0, r.x1, r.y0)) return true;
  for (const q of ph.rafts) if (ahead(q.x - 25, q.x + 25, wizCaulFloor(q.x) - 44)) return true;
  return false;
}
// something rolls this way: a cheese wheel from behind, a fire ball from ahead -> seconds until it is here (or 9)
function wizCaulBrainRoller(ph, p) {
  const cx = p.x + p.w / 2, feet = p.y + p.h; let best = 9;
  for (const w of ph.wheels) { const v = w.v - p.vx, d = cx - w.x; if (d > -10 && v > 20 && w.y > feet - 80) best = Math.min(best, (d - 32) / v); }
  for (const b of ph.balls) { const v = WIZCAUL.fire.v + p.vx, d = b.x - cx; if (d > -10 && v > 20) best = Math.min(best, (d - 27) / v); }
  return best;
}
// a vent between x0 and x1 that is warning or blowing
function wizCaulBrainVent(ph, x0, x1) {
  for (const v of ph.vents) if (v.x > Math.min(x0, x1) - 40 && v.x < Math.max(x0, x1) + 40 && v.state !== 'off') return v;
  return null;
}
function wizCaulBrainRun(bst, p, out, S, P) {
  const ph = S.ph, cx = p.x + p.w / 2;
  if (P.why === 'salt') { if (P.tap) { if ((bst.salt = (bst.salt == null ? 0.05 + Math.random() * 0.2 : bst.salt) - DT) <= 0) { out.act = 'tap'; bst.salt = null; } } else bst.salt = null; return out; }
  if (P.why === 'wait' && P.x == null) return out;
  let tx = P.x, jumpAt = null;
  const keep = () => { if ((bst.hold = (bst.hold || 0) - DT) > 0) out.jump = true; return wizBrainHop(bst, out, p); };
  // over anything that rolls this way
  if (p.grounded && !p.pendingJump && wizCaulBrainRoller(ph, p) < 0.13) { out.jump = true; bst.hold = 0.3; }
  // never stand in front of the rolling cauldron: get ahead of it first
  if (ph.mode === 'roll' && cx < ph.cx + 80 && cx > ph.cx - 80) { out.right = true; if (p.grounded && wizCaulBrainObstacle(ph, p, 1)) { out.jump = true; bst.hold = 0.3; } return keep(); }
  if (P.why === 'fetch') {
    const it = P.item;
    if (it.hop > 0) return keep();
    // the cauldron will be there first (the ingredient then hops on ahead by itself): wait in front of it
    if (ph.mode === 'roll' && it.x < ph.cx + 150 + Math.max(0, Math.abs(it.x - cx) - 30) * 0.5) P = { why: 'toss', x: ph.cx + 220 };
  }
  if (P.why === 'fetch') {
    const it = P.item, up = p.grounded && p.ground && p.ground.kind === 'crate';
    if (P.step != null && P.sack) {   // hop on the flour sack: it throws them up, then steer over to the shelf
      const high = p.y + p.h < wizCaulFloor(P.step) - WIZCAUL.sack - 4 && Math.abs(cx - P.step) < 90 && p.vy < 200;
      tx = high && p.vy < -150 ? it.x : p.y + p.h < it.y + 6 ? it.x : P.step;
      if (p.grounded && cx < P.step && P.step - cx < 66 && cx > P.step - 70 && p.ground && p.ground.kind === 'floor') jumpAt = true;
    } else if (P.step != null && !up) { tx = P.step; if (Math.abs(cx - P.step) < 34 && p.grounded) jumpAt = true; }   // up on the crate first
    else if (P.step != null) { jumpAt = true; tx = it.x; }                                                            // from the crate to the shelf
    else if (it.y < p.y + p.h - 30) { tx = it.x; if (Math.abs(cx - it.x) < 8 && p.grounded) jumpAt = true; }           // under a low shelf, then straight up
  } else if (P.why === 'toss') {
    if (P.tap) { out.act = 'tap'; return keep(); }
    if (cx < ph.cx + 80) tx = ph.cx + 220;
  }
  const dx = tx - cx, dir = Math.sign(dx);
  // a vent in the way that is about to blow: wait short of it
  const v = Math.abs(dx) > 10 ? wizCaulBrainVent(ph, cx, tx) : null;
  if (v && Math.abs(v.x - cx) < 90 && Math.abs(v.x - cx) > 30 + p.w / 2 && Math.sign(v.x - cx) === dir) {
    // (but never wait in front of the rolling cauldron: back toward it, out of the steam's way)
    if (ph.mode === 'roll' && cx < ph.cx + 130) out[dir > 0 ? 'left' : 'right'] = true;
    return keep();
  }
  // caught in the column as it starts to hiss: out the near side
  if (v && Math.abs(v.x - cx) <= 30 + p.w / 2) { if (cx < v.x && !(ph.mode === 'roll' && cx < ph.cx + 130)) out.left = true; else out.right = true; return keep(); }
  if (Math.abs(dx) > 6) { if (dir > 0) out.right = true; else out.left = true; }
  // (no jump next to a look-alike of the wanted thing unless it is the jump to the target: it is picked up by touch)
  const want = ph.recipes[ph.slope][ph.got], fake = ph.items.some(it => !it.good && !it.used && it.slope === ph.slope && it.type === want && Math.abs(it.x - cx) < 46);
  if (jumpAt) { out.jump = true; bst.hold = 0.3; }
  else if (!fake && Math.abs(dx) > 6 && p.grounded && wizCaulBrainObstacle(ph, p, dir)) { out.jump = true; bst.hold = 0.3; }
  if (!p.grounded && bst.air != null && !P.sack) { if (bst.air > 0) out.right = true; else if (bst.air < 0) out.left = true; }
  if (p.grounded) bst.air = out.right ? 1 : out.left ? -1 : 0;
  return keep();
}
WIZ_BRAINS.cauldron = {
  think(bst, p, o, dt, info, S) {
    const out = {}, ph = S.ph;
    if (!ph.items) return out;
    const P = wizCaulPlan(S)[p.id];
    if (!P) return out;
    return p.id === ph.stir ? wizCaulBrainStir(bst, p, out, S, P) : wizCaulBrainRun(bst, p, out, S, P);
  },
};
