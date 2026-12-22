/* Pip & Bo - Computer partner brain for 37-1 Runaway Royal Carriage (mode 'royalcarriage'). */
'use strict';

(() => {
  /* 37-1 Runaway Royal Carriage (MODES.royalcarriage): Pip drives, Bo guards the roof, the whole ride. Both read
     MODES.royalcarriage.plan(st), the same plan the prompts read.
     PIP: jumps when plan.p.jump says the wave fits, whips when something is in reach, gallops or reins in as told; else a brisk trot.
     BO: ducks and jumps what sweeps over the roof, does the set-piece job, then goes for the bandits.
     It can't finish alone: the level takes a break after 12 s with no person pressing anything. */
  const plan = st => MODES.royalcarriage.plan(st);
  cpuBrain('royalcarriage', {
    reset(s) { s.tapT = 0; s.jT = 0; s.why = ''; s.see = 0; },
    think(s, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.items || info.intro || st.waiting) return out;
      const P = plan(st), tap = (gap = 0.2) => { if (s.tapT <= 0) { out.act = 'tap'; s.tapT = gap; } }; s.tapT -= dt; s.jT -= dt;
      if (st.state === 'haul') { if (st.sT > 0.35) out.left = true; return out; } if (st.state !== 'go') return out;
      if (p.id === 0) { const q = P.p; if (q.hop) { tap(0.3); out.right = true; return out; } if (q.jump) { out.jump = 'tap'; } if (q.whip) tap(0.35); if (q.slow) out.left = true; else if (q.fast) out.right = true; return out; }
      const q = P.o; if (q.why !== s.why) { s.why = q.why; s.see = 0; } s.see += dt; if (q.duck) { out.down = true; return out; }
      if (q.hold) { out.act = true; return out; } if (q.jump && s.jT <= 0) { out.jump = 'tap'; s.jT = 0.12; } if (q.dir) out[q.dir > 0 ? 'right' : 'left'] = true; if (q.act && s.see > 0.08) tap(0.24); if (q.hop) tap(0.3); return out;
    },
  });
})();
