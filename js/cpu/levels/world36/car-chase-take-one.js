/* Pip & Bo - Computer partner for 36-1 Car Chase, Take One (js/levels/world36/car-chase-take-one.js, mode 'takeone').
   It asks MODES.takeone.plan(st, id) where on the road to be, whether to hop and whether to hold the car on two wheels:
   round what is real, through what has a PROP tag, one gap each at a gate, one side each at the van. It never passes the
   jump at the very end without hopping, and it hops late rather than early at the edge of a roof. */
'use strict';

cpuBrain('takeone', {
  noIdleStop: true, // (the film rolls on by itself: somebody who only watches for a while is not left alone)
  reset(S) { S.wait = 0; S.near = null; S.z = null; },
  think(S, p, o, dt, info) {
    const st = info.mst, out = {}; if (!st || !st.P || st.cut || info.frozen || st.flow !== 'drive') return out; const h = st.P[p.id], plan = MODES.takeone.plan(st, p.id); if (h.out || h.stun > 0) return out;
    // it takes a moment to see a new thing on the road
    if (plan.near !== S.near) { S.near = plan.near; S.wait = 0.05 + Math.random() * 0.1; } S.wait = Math.max(0, S.wait - dt); if (S.z === null || S.wait <= 0) S.z = plan.z;
    const d = S.z - h.z, lead = h.vz * 0.09; if (d - lead > 0.025) out.down = true; else if (d - lead < -0.025) out.up = true;
    if (plan.press) { out.up = plan.press < 0; out.down = plan.press > 0; }
    if (plan.x > 0.25) out.right = true; else if (plan.x < -0.25) out.left = true;
    if (plan.tilt) out.act = 'hold'; else if (plan.hop && h.on) out.act = 'tap'; return out;
  },
});
