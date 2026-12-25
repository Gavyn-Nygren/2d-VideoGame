/* Pip & Bo - Computer partner brain for 39-1 Mine Lift Plunge (mode 'cavelift'). */
'use strict';

(() => {
  /* 39-1 Mine Lift Plunge (MODES.cavelift): presses what MODES.cavelift.plan(st, id) says, the same plan the prompts read.
     The plan steers by what the lift still lacks, so with a person on the other rope it does its half and takes up what that
     person leaves out. It says out loud what it needs when the person's side has a job of its own. */
  cpuBrain('cavelift', {
    bubblePos: p => CAVE.bubble(p),   // (what it says goes over the person's button, not across it)
    reset(s) { s.act = 0; },
    think(s, p, o, dt, info) {
      const out = {}, st = info.mst, id = p.id; if (!st || !st.h || info.intro || st.waiting) return out;
      const P = MODES.cavelift.plan(st, id); out.down = P.down; out.up = P.up; out.left = P.left; out.right = P.right;
      s.act = Math.max(0, (s.act || 0) - dt); if (P.act && s.act <= 0) { out.act = 'tap'; s.act = 0.2; }
      if (!info.partnerCpu) { const Q = MODES.cavelift.plan(st, 1 - id); if (Q.why === 'full') cpuSay(p, 'Let it drop!', 1.4); else if (Q.why === 'slow') cpuSay(p, 'Brake! A bat!', 1.4); else if (Q.why === 'rock') cpuSay(p, 'Rock above you!', 1.4); else if (Q.why === 'bat') cpuSay(p, 'Shoo them off!', 1.4); else if (Q.why === 'spike') cpuSay(p, 'That spike!', 1.2); }
      return out;
    },
  });
})();
