/* Pip & Bo - Computer partner brain for 38-1 Skyscraper Window Climb (mode 'spyclimb'). */
'use strict';

(() => {
  /* 38-1 (MODES.spyclimb). MODES.spyclimb.plan(st) says where each agent should go now, when to hold on and which way to swing;
     the brain only turns that into keys. It clamps for danger a moment late (0.1 s) like a person would, never lets go while the
     partner hangs on its rope, and on the express it walks to the spot on the deck that steers the cradle the right way. */
  cpuBrain('spyclimb', {
    reset(S) { S.see = 0; S.stuck = 0; S.w = null; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.ag || info.frozen || info.intro) return out; const q = MODES.spyclimb.plan(st)[p.id], a = st.ag[p.id], b = st.ag[1 - p.id]; if (!q) return out;
      if (st.state === 'ride') { const d = q.o - a.o; if (d > 9) out.right = true; else if (d < -9) out.left = true; return out; }
      if (b.st === 'hang' && a.st === 'climb') { out.act = true; return out; }
      const sudden = ['light', 'guard', 'bong', 'burst'].includes(q.why); S.see = sudden ? S.see + dt : 0; if (q.act && (!sudden || S.see > 0.1)) { out.act = true; return out; }
      if (q.dir && q.why === 'swing') { out[q.dir > 0 ? 'right' : 'left'] = true; return out; }
      // a way round when it has not moved for a while
      S.stuck = a.moved || q.act || q.why === 'wait' ? 0 : S.stuck + dt; if (S.stuck > 1.2) { S.w = { t: 0.5, x: Math.random() < 0.5 ? 'left' : 'right', y: Math.random() < 0.6 ? 'up' : 'down' }; S.stuck = 0; } if (S.w) { S.w.t -= dt; out[S.w.x] = out[S.w.y] = true; if (S.w.t <= 0) S.w = null; return out; }
      const dx = q.x - a.x, dh = q.h - a.h; if (dx > 7) out.right = true; else if (dx < -7) out.left = true; if (dh > 7) out.up = true; else if (dh < -7) out.down = true; return out;
    },
  });
})();
