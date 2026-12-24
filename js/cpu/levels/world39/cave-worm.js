/* Pip & Bo - Computer partner brain for 39-3 Cave Worm Chase (mode 'caveworm'). */
'use strict';

(() => {
  /* 39-3 Cave Worm Chase (MODES.caveworm): reads MODES.caveworm.plan(st, id), the same plan the prompts read, and presses it.
     Pip's brain swings only for things the plan names, Bo's throws only when the plan says so (the worm close, a ring to throw
     at, the last cave), so a person never loses a glow gem or a wall to it. It waits a little for a person who is behind (the
     plan does that), and it says what it needs when the person has the other job. Team brains always play at full skill. */
  cpuBrain('caveworm', {
    bubblePos: p => CAVE.bubble(p),   // (what it says goes over the person's button, not across it)
    reset(s) { s.act = 0; s.jump = false; s.say = 0; },
    think(s, p, o, dt, info) {
      const out = {}, st = info.mst, id = p.id; if (!st || !st.h || info.intro || st.waiting) return out;
      const P = MODES.caveworm.plan(st, id), h = st.h[id]; out.left = P.left; out.right = P.right; out.down = P.down;
      if (P.jump) out.jump = h.g || h.st === 'cart' ? 'tap' : true;
      s.act = Math.max(0, (s.act || 0) - dt); if (P.act && s.act <= 0) { out.act = 'tap'; s.act = 0.16; }
      if (!info.partnerCpu) {
        const Q = MODES.caveworm.plan(st, 1 - id);
        if (Q.why === 'strike') cpuSay(p, 'Break it!', 1.4); else if (Q.why === 'throw' || Q.why === 'lure') cpuSay(p, 'Throw a gem!', 1.4); else if (Q.why === 'cast') cpuSay(p, 'Throw one far away!', 1.6); else if (Q.why === 'ring') cpuSay(p, 'Ring the crystal!', 1.4); else if (P.why === 'still') cpuSay(p, 'Shh... lie still.', 1.6);
      }
      return out;
    },
  });
})();
