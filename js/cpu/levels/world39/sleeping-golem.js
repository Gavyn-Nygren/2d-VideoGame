/* Pip & Bo - Computer partner brain for 39-2 Sleeping Golem (mode 'cavegolem'). */
'use strict';

(() => {
  /* 39-2 Sleeping Golem (MODES.cavegolem): presses what MODES.cavegolem.plan(st, id) says, the same plan the prompts read. With a
     person it keeps near them: it does not run more than a screen ahead, waits at the thorn, and answers their heave at once. */
  cpuBrain('cavegolem', {
    bubblePos: p => CAVE.bubble(p),   // (what it says goes over the person's button, not across it)
    reset(s) { s.act = 0; s.jump = 0; },
    think(s, p, o, dt, info) {
      const out = {}, st = info.mst, id = p.id; if (!st || !st.h || info.intro || st.waiting) return out;
      const M = MODES.cavegolem, P = M.plan(st, id), h = st.h[id], f = st.h[1 - id]; s.act = Math.max(0, s.act - dt); s.jump = Math.max(0, s.jump - dt);
      if (P.hold) { out.down = true; return out; }
      const ahead = !info.partnerCpu && h.s && f.st === 'run' && (st.phase === 'climb' ? f.y - h.y > 330 || (h.s !== 'ground' && f.s === 'ground' && f.y - h.y > 200) : st.phase === 'ride' && f.x - h.x > 420);
      // too far ahead: it waits, turns to its friend and hops now and then, so that they see where to go
      const alone = !info.partnerCpu && P.why === 'pull' && f.s !== h.s && !(st.ev && st.ev.t < st.ev.tell + 0.8) && Math.hypot(f.x - h.x, f.y - h.y) > 420; // (at the thorn already, the friend a long way off)
      if (alone || ahead && P.why !== 'dodge' && P.why !== 'pull') { s.wait = (s.wait || 0) + dt; if (h.s && s.wait > 3.6) { s.wait = 0; out.jump = h.s !== 'chest'; /* (a hop under its nose, and the snore carries it off) */ cpuSay(p, st.phase === 'ride' ? 'I wait for you!' : alone && st.phase === 'climb' ? 'The thorn is up here!' : 'Up here!', 1.2); } return out; } s.wait = 0;
      out.left = !!P.left; out.right = !!P.right; if (P.jump && s.jump <= 0) { out.jump = true; s.jump = 0.25; } else if (!h.s && h.vy < -60) out.jump = true;
      if (P.act && s.act <= 0) { const wait = info.partnerCpu ? 0 : f.pull > 0 ? 0 : 1; s.w = wait ? (s.w || 0) + dt : 0; if (!wait || s.w > 1.6) { out.act = 'tap'; s.act = 0.3; s.w = 0; } } else if (!P.act) s.w = 0;
      if (!info.partnerCpu && P.why === 'pull' && M.thorn(st) && M.thorn(st).got === 0) cpuSay(p, f.s === h.s ? 'You start, I pull with you!' : 'Here is the thorn!', 1.6);
      return out;
    },
  });
})();
