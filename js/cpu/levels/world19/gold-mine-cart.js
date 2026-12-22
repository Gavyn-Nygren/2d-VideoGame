/* Pip & Bo - Computer partner brain for 19-3 Gold Mine Cart (mode 'minecart'). Rebuilt with the level, Dec 2026. */
'use strict';

(() => {
  /* MODES.minecart.plan(st) says what a good crew does now; each brain does its half of it with a person's reactions.
     Pip: hops (holding on for a full one), ducks while something low is near, and swings the pick once for each thing.
     Bo: holds the lever the better way before the points, brakes for the hammers and at the end, lowers the cage. */
  cpuBrain('minecart', {
    noIdleStop: true, bubbleHidden: true,
    bubblePos(p) { const st = G.mst; if (!st || !st.car) return null; return { x: Cam.sx(p.x + p.w / 2), y: Math.max(120, Cam.sy(st.car.y - 96)) }; },
    reset(S) { S.on = {}; S.hold = 0; S.tap = 0; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst, M = MODES.minecart; if (!st || !st.car) return out; const q = M.plan(st), held = (name, want, late) => { const h = S.on[name] || (S.on[name] = { v: false, t: 0 }); if (want !== h.v) { h.t += dt; if (h.t > late) { h.v = want; h.t = 0; } } else h.t = 0; return h.v; };
      S.tap = Math.max(0, S.tap - dt); S.hold = Math.max(0, S.hold - dt);
      if (p.id === 0) {
        if (st.phase === 'lode' || st.phase === 'shaft') { if (held('dig', q.pick, 0.1) && S.tap <= 0) { S.tap = 0.42 + Math.random() * 0.08; out.act = 'tap'; } return out; }
        if (held('duck', q.duck, 0.03)) out.down = true; if (q.hop && !st.car.air && S.hold <= 0) { S.hold = 0.42; out.jump = 'tap'; } if (S.hold > 0) out.up = out.jump = out.jump || true;
        if (held('pick', q.pick, 0.02) && S.tap <= 0 && !out.down) { S.tap = 0.36; out.act = 'tap'; } return out;
      }
      if (st.phase === 'lode') { if (held('dig', q.brake, 0.1) && S.tap <= 0) { S.tap = 0.26 + Math.random() * 0.08; out.act = 'tap'; } return out; }
      if (st.phase === 'shaft') { if (held('down', q.down, 0.08)) out.down = true; return out; }
      if (held('brake', q.brake, 0.06)) out.act = true; const a = held('up', q.aim < 0, 0.12) ? -1 : held('dn', q.aim > 0, 0.12) ? 1 : 0; if (a < 0) out.up = true; if (a > 0) out.down = true; return out;
    },
  });
})();
