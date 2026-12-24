/* Pip & Bo - Computer partner: 35-1 Moonwick Academy, class 'morph' (Shape Shifting). */
'use strict';

/* The plan (rules: js/levels/world35/wiz-morph.js). S.ph.cast walks along the garden wall, S.ph.shift goes through the
   garden, the whole way; the computer plays its player's job, reading the class's plan(st).
   - CASTER: walks above the SHIFTER (stopping at the shut gate), turns the dial one press at a time to the shape the
     obstacle needs (or, when that is done, to the one after it) and casts when it is in range. Each press is a real press
     and release, as a person's would be. On the dragon it aims with up / down and breathes fire at the nearest thing ahead.
   - SHIFTER: waits short of the obstacle until it has the right shape, then plays that shape: a FROG hops from a
     set-off spot and steers to its landing (toadstool by toadstool over the bog; at the high hole it leaps again and
     again until it is a bat), a FISH swims round what is in its way and up the fountain, a BAT holds the height of the
     next hole with small flaps and only flies on when it is lined up. Plain again on the pad, it rings the bell. As the
     dragon it flies level with the next lantern, knot or hole, and over the snapdragons. */
// one press of a key: held for a few frames, then let go (so the next press is a new press)
function wizMorphBrainPress(bst, out, key) {
  bst.pr = (bst.pr || 0) - DT;
  if (bst.pr <= 0) bst.pr = 0.6;   // (then a look at the dial)
  if (bst.pr > 0.48) out[key] = true;
}
function wizMorphBrainCast(bst, p, out, S, P) {
  const cx = p.x + p.w / 2, ph = S.ph;
  if (ph.fl) {
    if (P.why !== 'fire') return out;
    const d = P.aim - ph.fl.aim; if (d < -0.06) out.up = true; else if (d > 0.06) out.down = true; else if (Math.abs(P.aim) > 0.1) out[P.aim < 0 ? 'up' : 'down'] = true;
    if (P.tap === 'act' && wizBrainTap(bst, 'fire', 0.32)) out.act = 'tap';
    return out;
  }
  if (Math.abs(P.x - cx) > 10) { if (P.x > cx) out.right = true; else out.left = true; }
  if (P.tap === 'act') { if (wizBrainTap(bst, 'cast', 0.4)) out.act = 'tap'; }
  else if (P.tap) wizMorphBrainPress(bst, out, P.tap);
  else bst.pr = 0;
  if (P.why === 'closer') wizBrainSay(bst, p, 'closer', 'Come closer so I can reach you!', 10);
  return out;
}
// the frog: where it sets off from and where it wants to land -> [from, to] (null: just walk)
function wizMorphBrainHop(o, cx, feet) {
  const F = WIZMORPH.floor;
  if (o.kind === 'hedge' && cx < o.exit && feet > F - 20) return [o.sx + 95, o.sx + 280];
  if (o.kind === 'tower' && feet > F - 20 && cx < o.block.x0) return [o.block.x0 - 34, (o.block.x0 + o.block.x1) / 2];
  if (o.kind === 'leap' && feet > F - 20) return [o.holes[0].x0 - 112, o.holes[0].x0 - 24];
  if (o.kind === 'bog') { const L = [o.bog.x0 - 20, ...o.stools.map(s => s.mid), o.bog.x1 + 40], k = L.reduce((b, x, i) => (Math.abs(x - cx) < Math.abs(L[b] - cx) ? i : b), 0); return k < 4 ? [L[k], L[k + 1]] : null; }
  return null;
}
function wizMorphBrainShift(bst, p, out, S, P) {
  const ph = S.ph, K = WIZMORPH, F = K.floor, cx = p.x + p.w / 2, feet = p.y + p.h, shape = ph.shape;
  if (ph.fl) { if (P.y != null) { if (ph.fl.y < P.y - 10) out.down = true; else if (ph.fl.y > P.y + 10) out.up = true; } return out; }
  const go = tx => { if (Math.abs(tx - cx) > 5) { if (tx > cx) out.right = true; else out.left = true; } };
  const jumpPress = () => { if (!bst.jp) out.jump = true; bst.jp = !bst.jp; };
  const o = P.ob || wizMorphAt(ph);
  if (P.why === 'wait') {
    if (shape === 'plain' || shape === 'fish' || p.grounded === false && shape === 'frog') bst.jp = false;
    if (shape === 'plain' && o && !o.done) go(wizMorphStage(o));
    else if (shape === 'frog' && (!o.done || o.run) && cx < wizMorphStage(o) - 14) {   // (hop up to where the next shape is cast)
      const to = wizMorphStage(o); if (!p.grounded) { if (Math.abs(to - cx) > 6) out[to > cx ? 'right' : 'left'] = true; } else if (to - cx > 100) { out.right = true; jumpPress(); } else go(to);
    } else if (shape === 'fish' && !wizMorphInPool(ph, cx, feet - 2)) go(wizMorphStage(o));
    else if (shape === 'bat' && (!o.done || o.run) && cx < wizMorphStage(o)) { go(wizMorphStage(o)); if (feet > F - 40 && p.vy > -40) jumpPress(); }
    else if (shape === 'fish' && wizMorphInPool(ph, cx, feet - 2)) { if (p.y + p.h / 2 < F + 30) out.down = true; }
    else if (shape === 'bat' && !p.grounded && o.ledge) go((o.ledge.x0 + o.ledge.x1) / 2);
    return out;
  }
  const tx = P.x;
  if (shape === 'plain') {
    if (P.why !== 'rope' || Math.abs(tx - cx) > 110 || Math.abs(p.vx) < 90) go(tx);   // (the last steps to the bell are slow ones)
    if (P.tap === 'act' && wizBrainTap(bst, 'rope', 0.5)) out.act = 'tap';
    return wizBrainHop(bst, out, p);
  }
  if (shape === 'frog') {
    if (!p.grounded && ph.float <= 0) { 
      // (steer by where it would come down if it let go now)
      const a = bst.airTx != null ? bst.airTx : tx, fall = Math.max(0, (p.vy + Math.sqrt(Math.max(0, p.vy * p.vy + 2 * PHYS.g * Math.max(0, F - 20 - feet)))) / PHYS.g), stop = Math.abs(p.vx) / K.frog.glide, tt = Math.min(fall, stop), land = cx + p.vx * tt - Math.sign(p.vx) * K.frog.glide * tt * tt / 2;
      if (Math.abs(a - land) > 8) out[a > land ? 'right' : 'left'] = true;
      return out;
    }
    if (ph.float > 0) { out.right = true; jumpPress(); bst.airTx = o.exit + 40; return out; }
    bst.jp = false;
    const hop = P.why === 'through' && wizMorphBrainHop(o, cx, feet);
    if (hop) { go(hop[0]); if (Math.abs(cx - hop[0]) < 10) { out.right = true; out.jump = true; bst.airTx = hop[1]; } return out; }
    bst.airTx = null; go(tx);
    return out;
  }
  bst.airTx = null;
  if (shape === 'fish') {
    const pool = wizMorphInPool(ph, cx, feet - 2);
    if (!pool || (wizMorphInJet(ph, cx, feet - 2) && feet < F)) { go(P.why === 'through' && o.pool ? Math.max(tx, o.pool.x0 + 30) : tx); return out; }
    // under water: round the statue and the bridge, up the fountain or out at the far bank
    const leap = cx > pool.x1 - 40; if (leap && !o.jet) { out.up = true; out.right = true; return out; }
    if (o.jet && cx > o.jet.x0 + 6) { out.up = true; out.right = true; return out; }
    out.right = true;
    const my = p.y + p.h / 2, u = cx - o.sx, ty = o.kind === 'moat' ? (u < 250 ? F + 32 : u < 372 ? F + 78 : F + 40) : F + 40;
    if (my < ty - 8) out.down = true; else if (my > ty + 8 && feet > F + 20) out.up = true;
    return out;
  }
  if (shape === 'bat') {
    // the height to hold: the next hole's, or a low glide to the pad
    const h = P.why === 'through' && wizMorphHole(o, cx), ty = h ? h.bot : (o && o.pad ? o.pad.y : F) - 22;
    if (o && o.pad && P.why === 'rope' && Math.abs(cx - (o.pad.x0 + o.pad.x1) / 2) < 20) { bst.jp = false; return out; }   // just drop onto the pad
    go(tx);   // (beside a hole it clings to the wall and crawls in)
    if (feet > ty + 2 && p.vy > -40) jumpPress(); else bst.jp = false;
    return out;
  }
  return out;
}
WIZ_BRAINS.morph = {
  think(bst, p, o, dt, info, S) {
    const out = {}, ph = S.ph;
    if (!ph.obs) return out;
    const P = wizMorphPlan(S)[p.id];
    if (!P) return out;
    return p.id === ph.cast ? wizMorphBrainCast(bst, p, out, S, P) : wizMorphBrainShift(bst, p, out, S, P);
  },
};
