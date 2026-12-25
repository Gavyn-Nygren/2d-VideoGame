/* Pip & Bo - Computer partner brain for 38-1 Skyscraper Window Climb (mode 'spyclimb'). */
'use strict';

(() => {
  /* 38-1 (MODES.spyclimb). MODES.spyclimb.plan(st) says where each agent should go now, when to hold on and which way to swing;
     the brain only turns that into keys. It clamps for danger a moment late (0.1 s) like a person would, never lets go while the
     partner hangs on its rope, and on the express it walks to the spot on the deck that steers the cradle the right way.
     Its hands are calm: it sets off when a spot is 16 px away and stops within 5 (axis()), and a clamp lasts 0.3 s at least. */
  function axis(S, k, d, dt, go = 16, stop = 5) {
    const A = S[k] || (S[k] = { d: 0, t: 1 }); A.t += dt; const want = A.d ? (Math.abs(d) > stop ? Math.sign(d) : 0) : Math.abs(d) > go ? Math.sign(d) : 0;
    if (want !== A.d && (want === 0 || A.t > 0.13)) { if (A.d && want) { A.d = 0; } else A.d = want; A.t = 0; } return A.d;
  }
  cpuBrain('spyclimb', {
    noIdleStop: true,
    reset(S) { S.see = 0; S.stuck = 0; S.w = null; S.grip = 0; S.x = S.h = S.o = null; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.ag || info.frozen || info.intro || st.waiting) return out; const q = MODES.spyclimb.plan(st)[p.id], a = st.ag[p.id], b = st.ag[1 - p.id]; if (!q) return out;
      if (st.state === 'ride') { const d = axis(S, 'o', q.o - a.o, dt, 18, 7); if (d > 0) out.right = true; else if (d < 0) out.left = true; return out; }
      if (b.st === 'hang' && a.st === 'climb') { out.act = true; return out; }
      const sudden = ['light', 'guard', 'bong', 'burst'].includes(q.why); S.see = sudden ? S.see + dt : 0; S.grip = Math.max(0, S.grip - dt); if (q.act && (!sudden || S.see > 0.1)) { S.grip = 0.3; out.act = true; return out; } if (S.grip > 0 && q.why !== 'shark' && !q.dir) { out.act = true; return out; }
      if (q.dir && q.why === 'swing') { out[q.dir > 0 ? 'right' : 'left'] = true; if (q.h > a.h + 60) out.jump = true; return out; }
      // a way round when it has not moved for a while
      const x = axis(S, 'x', q.x - a.x, dt), h = axis(S, 'h', q.h - a.h, dt); S.stuck = a.moved || q.act || q.why === 'wait' || !x && !h ? 0 : S.stuck + dt; if (S.stuck > 1.2) { S.w = { t: 0.5, x: Math.random() < 0.5 ? 'left' : 'right', y: Math.random() < 0.6 ? 'jump' : 'down' }; S.stuck = 0; } if (S.w) { S.w.t -= dt; out[S.w.x] = out[S.w.y] = true; if (S.w.t <= 0) S.w = null; return out; }
      if (x > 0) out.right = true; else if (x < 0) out.left = true; if (h > 0) out.jump = true; else if (h < 0) out.down = true; return out;
    },
  });
})();
