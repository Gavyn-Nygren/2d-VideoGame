/* Pip & Bo - Computer partner: 40-1 Part 4 'boiler' (The Boiler). World coords (see the core brain). */
'use strict';

/* Follows ironBoilerPlan. As holder: stands on its valve and holds; when the dial gets to 0.8 and the dasher is
   somewhere safe (a SAFE arch or a valve) it lets go to bleed it down to 0.25, then holds again (at 0.95 it bleeds
   whatever, a bleed beats a kick). As dasher: hops from safe spot to safe spot, and only starts a hop when the steam
   on it is off, the holder is holding, and the dial leaves the time to get there. At the core: turns its wheel and
   jumps the furnace's breath. */
IRON_BRAINS.boiler = {
  reset(bst) { bst.bleed = false; bst.run = null; },
  think(bst, p, o, dt, info, S) {
    const ph = S.ph, K = IRONBOILER, out = {}, cx = cpuCx(p);
    if (!p.alive || !ph.valves) return out;
    const P = ironBoilerPlan(S)[p.id] || {}, w = P.why;
    if (w === 'wheel') {
      const b = ph.core.breath;
      if (Math.abs(cx - P.x) > 10) ironLegNear(bst, out, p, P.x, 6);
      else out.act = true;
      if (b.st === 'go') { const d = (cx - b.x) * b.dir; if (d > 0 && d < 70) { out.act = false; ironBrainJump(bst, out, p, 0.3); } }
      return ironBrainJumpHold(bst, out);
    }
    if (w === 'hold') {
      const v = ph.valves[ph.n], dash = G.players[1 - p.id];
      if (Math.abs(cx - v.x) > 90) return ironBoilerGo(bst, out, p, S, v.x);   // (out in the steam: from shelter to shelter)
      bst.run = null;
      if (Math.abs(cx - v.x) > 12) { bst.bleed = false; ironLegNear(bst, out, p, v.x, 8); return ironBrainHop(bst, out, p); }
      const dx = cpuCx(dash), safe = !dash.alive || (dash.grounded && (ironBoilerInAlcove(dx) || ironBoilerStretchAt(dx) < 0));
      if (!ironHasGold(S, 'boiler') && !bst.bleed && (v.p >= 0.95 || (v.p >= 0.8 && safe))) { bst.bleed = true; ironBrainSay(bst, p, 'bleed', 'Bleeding!', 8); }
      if (bst.bleed && v.p <= 0.25) bst.bleed = false;
      if (!bst.bleed && v.kick <= 0) out.act = true;
      return out;
    }
    if (w === 'dash') { bst.bleed = false; return ironBoilerGo(bst, out, p, S, P.x); }
    return out;
  },
};
// along the corridor to x, from safe spot to safe spot, each hop while its stretch is quiet for long enough
function ironBoilerGo(bst, out, p, S, x) {
  const ph = S.ph, cx = cpuCx(p), jHere = ironBoilerStretchAt(cx);
  // caught out in a stretch that is about to blow: to the nearest safe spot
  if (jHere >= 0 && !ironBoilerInAlcove(cx) && ironBoilerQuiet(S, jHere) < 1) {
    const s = ironBoilerStretch(jHere), spots = [s.a - 24, s.b + 24, ...s.alc];
    if (bst.run == null || Math.abs(bst.run - cx) / 200 > ironBoilerQuiet(S, jHere)) bst.run = spots.reduce((a, c) => (Math.abs(c - cx) < Math.abs(a - cx) ? c : a));
  }
  // mid-hop: keep going to the spot it picked
  if (bst.run != null) {
    // (there, or held up by the picture's edge: in a shelter, or anywhere when the spot has long gone out of the picture)
    bst.heldT = Math.abs(cx - bst.heldX) < 0.3 ? (bst.heldT || 0) + DT : 0; bst.heldX = cx;
    if (Math.abs(cx - bst.run) < 8 || bst.heldT > (ironBoilerInAlcove(cx) ? 0.4 : 0.8) || bst.run < S.cam.x - 20 || bst.run > S.cam.x + W + 20) bst.run = null;
    else { if (Math.abs(cx - bst.run) > 40) ironBrainSeek(out, p, bst.run, 4); else ironLegNear(bst, out, p, bst.run, 6); return ironBrainHop(bst, out, p); }
  }
  const next = ironBoilerNextSafe(cx, x);
  if (next == null) return out;
  const j = ironBoilerStretchAt((cx + next) / 2);
  if (j < 0 || ironBoilerQuiet(S, j) > Math.abs(next - cx) / 200 + 0.2 && p.grounded) { bst.run = next; bst.heldT = 0; return out; }   // (j < 0: no steam between here and there)
  if (Math.abs(cx - (bst.wait != null ? bst.wait : cx)) > 6) ironLegNear(bst, out, p, bst.wait, 5);
  bst.wait = ironBoilerInAlcove(cx) ? ironBoilerAlcoveAt(cx) : cx;
  return out;
}
// the next safe spot (an arch centre or just inside a valve zone) from x on the way to the goal
function ironBoilerNextSafe(x, goal) {
  const K = IRONBOILER, dir = Math.sign(goal - x) || 1, pts = [goal];
  for (let j = 0; j < 5; j++) { const s = ironBoilerStretch(j); pts.push(...s.alc, s.a - 24, s.b + 24); }
  let best = null;
  for (const q of pts) { const d = (q - x) * dir; if (d > 12 && (q - goal) * dir <= 0.1 && (best == null || d < (best - x) * dir)) best = q; }
  return best;
}
function ironBoilerAlcoveAt(x) { const j = ironBoilerStretchAt(x); return ironBoilerStretch(j).alc.reduce((a, c) => (Math.abs(c - x) < Math.abs(a - x) ? c : a)); }
