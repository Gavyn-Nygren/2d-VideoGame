/* Pip & Bo - Computer partner brain for 13-1 Pumpkin Patch Roll (mode 'pumpkin'). */
'use strict';

(() => {
  /* 13-1 (MODES.pumpkin). MODES.pumpkin.plan(st) says what the pusher (P) and the rider (o) should do right now: push, dig in or
     whack for one, leap, duck, lean or swing for the other. The brain turns that into keys, a moment late like a person. */
  cpuBrain('pumpkin', {
    reset(S) { S.w = 0; S.last = ''; S.rest = 0; S.d = 0; S.dt = 1; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.items || info.frozen || info.intro || st.state !== 'go') return out;
      const q = MODES.pumpkin.plan(st)[p.id ? 'o' : 'p'], key = (q.act ? 'a' : '') + (q.jump ? 'j' : ''); S.rest -= dt;
      // pushes one way for a moment before it digs in the other way: no trembling between the two
      S.dt = (S.dt || 0) + dt; let d = q.dir; if (d && d === -S.d && S.dt < 0.22) d = 0; if (d) { if (d !== S.d) S.dt = 0; S.d = d; }
      if (d > 0) out.right = true; else if (d < 0) out.left = true; if (q.duck) out.down = true;
      if (key !== S.last) { S.last = key; S.w = 0; } S.w += dt; const late = info.skill > 0.8 ? 0.04 : 0.09;
      if (q.jump && S.w > late * 0.5) out.jump = q.hold ? true : 'tap'; if (q.act && S.w > late && S.rest <= 0) { out.act = 'tap'; S.rest = 0.3; } return out;
    },
  });
})();
