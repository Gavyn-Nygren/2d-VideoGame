/* Pip & Bo - Computer partner brain for 37-2 Tandem Joust Run (mode 'tandemjoust'). */
'use strict';

(() => {
  /* 37-2 Tandem Joust Run (MODES.tandemjoust): Pip rides, Bo has the lance, the whole way. Both read
     MODES.tandemjoust.plan(st), the same plan the prompts read.
     PIP: gallops, jumps when the plan says so (and holds the button for a long jump), ducks, kicks who comes from behind.
     BO: brings the point to the next ring or mark and thrusts when it is in reach.
     It can't finish alone: the ride waits after 12 s with no person pressing anything. */
  const plan = st => MODES.tandemjoust.plan(st);
  cpuBrain('tandemjoust', {
    reset(s) { s.tapT = 0; s.long = 0; s.dir = 0; s.dirT = 0; },
    think(s, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.items || info.intro || st.waiting) return out; const P = plan(st), tap = gap => { if (s.tapT <= 0) { out.act = 'tap'; s.tapT = gap; } }; s.tapT -= dt; s.long -= dt;
      if (st.state === 'mill') { if ((p.id ? P.o : P.p).act) tap(0.3); return out; } if (st.state !== 'go' && st.state !== 'fly') return out;
      if (p.id === 0) { const q = P.p; if (q.act) tap(0.3); if (q.kick) tap(0.4); if (q.duck) { out.down = true; return out; } if (q.jump) { out.jump = q.hold ? true : 'tap'; s.long = q.hold ? 0.3 : 0; } else if (s.long > 0) out.jump = true; if (q.slow) out.left = true; else if (q.fast) out.right = true; return out; }
      const q = P.o; if (q.act) tap(0.3); // (a steady hand: no quick turning about for a hair's breadth)
      s.dirT += dt; let dir = q.dir || 0; if (dir && dir === -s.dir && s.dirT < 0.22 && Math.abs(q.diff) < 0.12) dir = 0; if (dir) { s.dir = dir; s.dirT = 0; } if (dir > 0) out.up = true; else if (dir < 0) out.down = true; return out;
    },
  });
})();
