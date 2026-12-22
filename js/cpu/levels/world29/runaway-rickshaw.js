/* Pip & Bo - Computer partner brain for 29-3 Runaway Rickshaw (mode 'rickshaw'). */
'use strict';

(() => {
  /* 29-3 Runaway Rickshaw (MODES.rickshaw): Pip steers, hops and rings the bell, Bo cuts from the roof, all the way down.
     Both read MODES.rickshaw.plan(st, id), the same plan the prompts read: for Pip the best line down the street (round the
     tall things, through the dumplings, near what Bo can cut), for Bo whatever comes next and on which side.
     It can't finish alone: only Bo can beat Big Crow's fan off, and only Pip can steer into him. */
  const M = () => MODES.rickshaw;
  cpuBrain('rickshaw', {
    reset(S) { S.hop = 0; S.cut = 0; S.off = 0; S.last = null; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; S.hop -= dt; S.cut -= dt; if (!st || !st.road || info.intro || st.waiting) return out;
      const id = p.id, pl = M().plan(st, id), human = !info.partnerCpu; if (pl.act === 'none') return out;
      if (id === 0) {
        const dx = pl.x - st.x - st.vx * 0.1, slack = pl.act === 'bump' ? 4 : 15; if (dx > slack) out.right = true; else if (dx < -slack) out.left = true;
        if (pl.hop && S.hop <= 0) { out.jump = 'tap'; S.hop = 0.3; } if (pl.bell && st.bell <= 0 && S.cut <= 0) { out.act = 'tap'; S.cut = 0.3; }
        if (human) { const b = st.pl[1]; if (pl.act === 'bump') cpuSay(p, 'Hold tight, I\'m going to bump him!', 1.6); else if (b && b.nice && b.t < 1.1 && b.t > 0.7) cpuSay(p, b.q.k === 'gong' ? 'Hit the gong!' : 'Golden lantern, ' + { L: 'left', R: 'right', T: 'above' }[b.d] + '!', 1.2); } return out;
      }
      if (pl.act === 'whirl' || pl.whirl) { if (S.cut <= 0) { out.act = 'tap'; S.cut = 0.4; } return out; } if (st.whirl > 0) return out;
      if (pl.act === 'leap') { if (S.hop <= 0) { out.jump = 'tap'; S.hop = 0.25; } return out; }
      if (pl.act === 'bar') { if (pl.t < 0.5) out.down = true; if (human && pl.t < 1.2 && pl.t > 0.9) cpuSay(p, 'Bamboo! I\'ll duck.', 1); return out; }
      if (pl.act === 'cut') {
        const key = pl.s || pl.q; if (S.last !== key) { S.last = key; S.off = 0.1 + (Math.random() * 2 - 1) * 0.08; } // (good, now and then perfect)
        if (S.cut <= 0 && pl.t < (pl.nice ? 0.2 : S.off)) { S.cut = 0.12; if (pl.d === 'T') out.jump = 'tap'; else out[pl.d === 'L' ? 'left' : 'right'] = true; }
        if (human && pl.nice && pl.t > 0.7) cpuSay(p, 'Steer close to it, I\'ll cut it!', 1.4);
      } return out;
    },
  });
})();
