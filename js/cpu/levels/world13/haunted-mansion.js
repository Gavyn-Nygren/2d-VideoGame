/* Pip & Bo - Computer partner brain for 13-3 Haunted Mansion (mode 'mansion'). */
'use strict';

(() => {
  /* 13-3 (MODES.mansion). MODES.mansion.plan(st) says what each hero should do right now: Pip (p) where to walk, when to jump and what to
     shine at, Bo (o) where to walk, when to jump or float and when to swing the sack. The brain turns that into keys, a moment late. */
  cpuBrain('mansion', {
    reset(S) { S.w = 0; S.was = ''; S.rest = 0; S.on = 0; S.jt = 0; S.d = 0; S.dt = 1; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.h || info.frozen || info.intro || st.state !== 'go') return out; const h = st.h[p.id], q = MODES.mansion.plan(st)[p.id ? 'o' : 'p'], late = info.skill > 0.8 ? 0.05 : 0.1; S.rest -= dt; S.jt -= dt;
      if (p.id === 0) { // the light: once on it stays on for a moment, the stick turns it
        if (q.why === 'baby') { if ((S.look = (S.look || 0) + dt) > 1.6) { S.look = 0; q.baby.skip = true; } } else S.look = 0;   // (a baby ghost it can't hit from here: never mind)
        S.on = q.light ? 0.16 : S.on - dt; if (q.light) { S.w += dt; const turn = S.aim === undefined ? 9 : Math.abs(Math.atan2(Math.sin(q.aim - S.aim), Math.cos(q.aim - S.aim))); S.keep = (S.keep || 0) - dt; if (turn < 0.7 || S.keep <= 0) { if (turn >= 0.7) S.keep = 0.35; S.aim = q.aim; } if (S.w > late) { out.act = true; const x = Math.cos(S.aim), y = Math.sin(S.aim); if (x > 0.38) out.right = true; else if (x < -0.38) out.left = true; if (y > 0.38) out.down = true; else if (y < -0.38) out.up = true; } return out; } S.w = 0; S.aim = undefined; if (st.beam.on && S.on > 0) return out; }
      // on its feet it never turns round twice in a quarter of a second: a step too far is simply left alone
      S.dt = (S.dt || 0) + dt; let d = q.dir; if (d && d === -S.d && h.on && S.dt < 0.25) d = 0; if (d) { if (d !== S.d) S.dt = 0; S.d = d; }
      if (d > 0) out.right = true; else if (d < 0) out.left = true; if (h.on) h.goal = undefined; if (q.jump && h.on && S.jt <= 0) { out.jump = true; S.jt = 0.18; h.goal = q.goal === undefined ? h.on.i : q.goal; } else if (!h.on && (q.hold || h.vy < -60)) out.jump = true;
      if (q.act && S.rest <= 0) { S.rest = 0.38; out.act = 'tap'; } return out;
    },
  });
})();
