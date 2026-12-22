/* Pip & Bo - Computer partner brain for 29-1 Rooftop Moonlight Run (mode 'roofrun'). */
'use strict';

(() => {
  /* 29-1 Rooftop Moonlight Run (MODES.roofrun): both read MODES.roofrun.plan(st, id), the plan the prompts read. The computer
     runs, hops, slides, throws its hook when a hook-on is in reach, holds, and lets go on the way up. On the bell log it leans
     with the swing, in the pagoda it runs to the corner that leads up. With a person it waits on a roof when it is far
     ahead (plan does that; not while the works blow up behind them) and says what comes next.
     It can't finish alone: both have to sit down on the log, and both have to light the great lantern. */
  cpuBrain('roofrun', {
    reset(S) { S.actT = 0; S.hopT = 0; S.off = 0; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.h || info.intro || st.waiting) return out; const pl = MODES.roofrun.plan(st, p.id), h = st.h[p.id], q = st.h[o.id], human = !info.partnerCpu;
      S.actT -= dt; S.hopT -= dt; S.off -= dt; if (pl.dir > 0) out.right = true; if (pl.dir < 0) out.left = true; if (pl.duck) out.down = true;
      if (pl.jump && S.hopT <= 0) { out.jump = 'hold'; S.hopT = 0.16; } else if (pl.up || (h.air && h.vy < -60 && !h.rope && st.state === 'go')) out.jump = 'hold';
      if (h.rope && !pl.act) S.off = 0.1; if (pl.act && S.off <= 0) out.act = 'hold'; else if (pl.tap && S.actT <= 0) { out.act = 'tap'; S.actT = 0.3; }
      if (human) { if (st.state === 'go' && st.part === 1 && h.seat && !q.seat) cpuSay(p, 'Sit down on the log with me!', 1.6); else if (st.state === 'bell' && st.t < 1.4) cpuSay(p, 'Lean with the swing!', 1.4); else if (st.blast && st.blast.t > 1.5 && st.blast.t < 3) cpuSay(p, 'RUN! Everything is going off!', 1.6); else if (st.state === 'tower' && st.t < 2) cpuSay(p, 'Up, corner by corner!', 1.6); else if (st.state === 'go' && st.part === 5 && h.on === st.c.last && Math.abs(q.x - st.c.moon.x) > 260 && Math.abs(h.x - st.c.moon.x) < 200) cpuSay(p, 'Come on, we light it together!', 1.6); else if (st.state === 'go' && !st.blast && h.x - q.x > 380 && !pl.dir) cpuSay(p, 'Over here!', 1.4); }
      return out;
    },
  });
})();
