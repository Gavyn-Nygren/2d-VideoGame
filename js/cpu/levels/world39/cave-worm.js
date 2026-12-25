/* Pip & Bo - Computer partner brain for 39-3 Cave Worm Chase (mode 'caveworm'). */
'use strict';

(() => {
  /* 39-3 Cave Worm Chase (MODES.caveworm): reads MODES.caveworm.plan(st, id), the same plan the prompts read, and presses it.
     Pip's brain swings only for things the plan names, Bo's throws only when the plan says so (the worm close, a ring to throw
     at, the last cave), so a person never loses a glow gem or a wall to it. It waits a little for a person who is behind (the
     plan does that), and it says what it needs when the person has the other job. Team brains always play at full skill. */
  cpuBrain('caveworm', {
    bubblePos: p => CAVE.bubble(p),   // (what it says goes over the person's button, not across it)
    reset(s) { s.act = 0; s.jump = false; s.say = 0; s.back = false; },
    think(s, p, o, dt, info) {
      const out = {}, st = info.mst, id = p.id; if (!st || !st.h || info.intro || st.waiting) return out;
      const P = MODES.caveworm.plan(st, id), h = st.h[id]; out.left = P.left; out.right = P.right; out.down = P.down;
      if (P.jump) out.jump = h.g || h.st === 'cart' ? 'tap' : true;
      // the friend has turned back a long way: it goes and meets them, as far as the ground goes and unless the worm is there
      // (where there is something to do or to get past on the way, it stops and waits there: going back and on in turns looks like trembling)
      const f = st.h[1 - id], M = MODES.caveworm, gap = h.x - f.x, far = !info.partnerCpu && st.phase === 'run' && h.st === 'run' && f.st === 'run' && st.w.st !== 'chase' && gap > (s.back ? 330 : 480); s.back = far && (s.back || h.g);
      if (s.back) { out.right = false; if (h.g) { out.jump = false; out.left = !P.why && !P.jump && M.ground(h.x - 44) !== null; } else out.left = h.vx < 0; }
      s.act = Math.max(0, (s.act || 0) - dt); if (P.act && s.act <= 0) { out.act = 'tap'; s.act = 0.16; }
      if (!info.partnerCpu) {
        const Q = MODES.caveworm.plan(st, 1 - id);
        if (Q.why === 'strike') cpuSay(p, st.fin ? 'Go on!' : 'Your pickaxe!', 1.4); else if (Q.why === 'throw' || Q.why === 'lure') cpuSay(p, st.fin ? 'Get its eyes off me!' : 'It is hungry!', 1.4); else if (Q.why === 'cast') cpuSay(p, 'It goes after light!', 1.6); else if (Q.why === 'ring') cpuSay(p, 'The big crystal!', 1.4); else if (P.why === 'still') cpuSay(p, 'Shh... lie still.', 1.6);
      }
      return out;
    },
  });
})();
