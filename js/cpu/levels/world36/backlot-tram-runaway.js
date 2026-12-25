/* Pip & Bo - Computer partner for 36-2 Backlot Tram Runaway (js/levels/world36/backlot-tram-runaway.js, mode 'tramrun').
   It asks MODES.tramrun.plan(st, id). Pip: bend the track towards the good line, hold up for a loop, leave the rails where a
   jump pays. Bo: haul up track at the back until the arms are full, throw it, run into whoever sits on the roof, jump when
   the dinosaur is about to snap, and go after hats when there is nothing better to do. On the wave both hold the brake. */
'use strict';

cpuBrain('tramrun', {
  noIdleStop: true, // (the film rolls on by itself: somebody who only watches for a while is not left alone)
  reset(S) { S.wait = 0; S.k = ''; S.jT = 0; S.tap = 0; },
  think(S, p, o, dt, info) {
    const st = info.mst, out = {}; if (!st || !st.b || st.cut || info.frozen) return out; const M = MODES.tramrun, q = M.plan(st, p.id); S.wait = Math.max(0, S.wait - dt); S.jT = Math.max(0, S.jT - dt); S.tap = Math.max(0, S.tap - dt); if (q.k !== S.k) { S.k = q.k; S.wait = 0.04 + Math.random() * 0.1; }
    if (q.k === 'hop') { if (q.act && S.tap <= 0) { out.act = 'tap'; S.tap = 0.4; } return out; } if (q.k === 'brake') { if (q.act) out.act = 'hold'; return out; }
    if (p.id === 0) { if (q.z < 0) out.up = true; else if (q.z > 0) out.down = true; if (q.act) out.act = 'hold'; return out; }
    if (st.b.stun > 0) return out; S.hold = (S.hold || 0) - dt; if (q.x && q.x !== S.way && S.hold <= 0) { S.way = q.x; S.hold = 0.2; } if (q.x && q.x === S.way) out[q.x > 0 ? 'right' : 'left'] = true; /* (a new way only a moment after the last change: no trembling on the roof) */ if (q.jump && S.jT <= 0) { out.jump = true; S.jT = 0.5; }
    if (q.act && S.wait <= 0) { if (q.k === 'haul') out.act = 'hold'; else if (S.tap <= 0) { out.act = 'tap'; S.tap = 0.3; } } return out;
  },
});
