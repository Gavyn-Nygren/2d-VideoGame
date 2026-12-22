/* Pip & Bo - Computer partner brain for 13-3 Haunted Mansion (mode 'mansion'). */
'use strict';

(() => {
  /* 13-3 (MODES.mansion). MODES.mansion.plan(st) says what each hero should do right now: Pip (p) where to walk, when to jump and what to
     shine at, Bo (o) where to walk, when to jump or float and when to swing the sack. The brain turns that into keys, a moment late. */
  cpuBrain('mansion', {
    reset(S) { S.w = 0; S.was = ''; S.rest = 0; S.on = 0; S.jt = 0; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.h || info.frozen || info.intro || st.state !== 'go') return out; const h = st.h[p.id], q = MODES.mansion.plan(st)[p.id ? 'o' : 'p'], late = info.skill > 0.8 ? 0.05 : 0.1; S.rest -= dt; S.jt -= dt;
      if (p.id === 0) { // the light: once on it stays on for a moment, the stick turns it
        S.on = q.light ? 0.16 : S.on - dt; if (q.light) { S.w += dt; if (S.w > late) { out.act = true; const x = Math.cos(q.aim), y = Math.sin(q.aim); if (x > 0.38) out.right = true; else if (x < -0.38) out.left = true; if (y > 0.38) out.down = true; else if (y < -0.38) out.up = true; } return out; } S.w = 0; if (st.beam.on && S.on > 0) return out; }
      if (q.dir > 0) out.right = true; else if (q.dir < 0) out.left = true; if (h.on) h.goal = undefined; if (q.jump && h.on && S.jt <= 0) { out.jump = true; S.jt = 0.18; h.goal = q.goal === undefined ? h.on.i : q.goal; } else if (!h.on && (q.hold || h.vy < -60)) out.jump = true;
      if (q.act && S.rest <= 0) { S.rest = 0.38; out.act = 'tap'; } return out;
    },
  });
})();
