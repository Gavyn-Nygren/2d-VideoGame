/* Pip & Bo - Computer partner: 35-1 Moonwick Academy, class 'shield' (Shield Charm). */
'use strict';

/* The plan (rules: js/levels/world35/wiz-shield.js). S.ph.sh holds the bubble, S.ph.zp zaps, for the whole class; the
   computer plays its player's job, reading the class's plan(st).
   - SHIELDER: walks to the firing spot beside the ZAPPER and holds the bubble when something is on the way (a warning
     line, a pot's shadow, the dragon's breath, the cannon ball, knights within reach) or when the ZAPPER is lined up;
     tilts up for pots and the captain's sword; rests behind a pillar while the bubble refills.
   - ZAPPER: walks to the spot the plan picks (a gem, the dragon's throat, the cannon's fuse), turns the aim one press at a
     time and zaps only from inside the bubble. */
function wizShBrainGo(out, p, tx, dead, bst) {
  const cx = p.x + p.w / 2, d = Math.abs(tx - cx);
  if (d <= dead) return;
  // close to a spot: short steps with a pause between (a slow reaction doesn't overshoot it again and again)
  if (d < 60) { bst.pulse = (bst.pulse || 0) - DT; if (bst.pulse <= 0) bst.pulse = 0.5; if (bst.pulse < 0.38) return; }
  if (tx > cx) out.right = true; else out.left = true;
}
WIZ_BRAINS.shield = {
  think(bst, p, o, dt, info, S) {
    const out = {}, ph = S.ph;
    if (!ph.armors) return out;
    const P = wizShPlan(S)[p.id];
    if (!P) return out;
    wizShBrainGo(out, p, P.x, p.id === ph.zp ? 6 : 10, bst);
    if (p.id === ph.sh) {
      if (P.hold) out.act = true;
      if (P.up) out.up = true;
      if (P.why === 'rest') wizBrainSay(bst, p, 'rest', 'Shield\'s empty! Behind the pillar!', 12);
    } else {
      if (P.tap === 'act') { if (wizBrainTap(bst, 'zap', 0.35)) out.act = 'tap'; }
      else if (P.tap) { bst.pr = (bst.pr || 0) - DT; if (bst.pr <= 0) bst.pr = 0.7; if (bst.pr > 0.58) out[P.tap] = true; }
      else bst.pr = 0;
    }
    return out;
  },
};
