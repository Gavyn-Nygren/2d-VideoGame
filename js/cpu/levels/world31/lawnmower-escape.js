/* Pip & Bo - Computer partner brain for 31-1 Lawnmower Escape (mode 'mowrun'). */
'use strict';

(() => {
  /* 31-1 Lawnmower Escape (MODES.mowrun): both read MODES.mowrun.plan(st, id), the same plan the prompts read, so the
     computer knows what the screen shows and no more: the next thing in the way, the jets it can see, the bee ahead.
     Bo bends while Pip cuts; at the stone Bo holds the blade down and lets go when Pip stands on its tip. On the seeds it
     flies to the next dewdrop of its own row and round the bees; in the skate Bo kicks and Pip cuts the ivy.
     With a person it does not run off: it waits when it is far ahead, unless the mower is at its heels (plan does that).
     It can't finish alone: the stone needs both, and the brakes are only cut while Bo holds the lid. */
  cpuBrain('mowrun', {
    reset(S) { S.actT = 0; S.hopT = 0; S.wait = 0; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.h || info.intro || st.waiting) return out; const pl = MODES.mowrun.plan(st, p.id), human = !info.partnerCpu, m = st.m;
      S.actT -= dt; S.hopT -= dt; if (pl.dir > 0) out.right = true; if (pl.dir < 0) out.left = true; if (pl.duck) out.down = true; if (pl.up) { out.up = true; out.jump = 'hold'; }
      if (pl.jump && S.hopT <= 0) { out.jump = 'tap'; S.hopT = 0.3; }
      if (pl.act === 'hold') out.act = 'hold'; else if (pl.act === 'tap') { S.wait += dt; if (S.actT <= 0 && S.wait > 0.05) { out.act = 'tap'; S.actT = 0.2; } } else S.wait = 0;
      if (human) { if (st.state === 'wake' && st.t > 1.4) cpuSay(p, 'Run!', 1.2); else if (st.state === 'under' && st.t < 0.6) cpuSay(p, 'Stay down!', 1.4); else if (m.mode === 'stall' && m.t < 1) cpuSay(p, 'Over the top!', 1.6); else if (p.id === 0 && pl.say && pl.say[1] === 'Bo, the lid!') cpuSay(p, 'Hold the lid up for me!', 1.6); else if (p.id === 1 && st.spring.b > 0.95 && !st.spring.on) cpuSay(p, 'Step on the tip!', 1.4); }
      return out;
    },
  });
})();
