/* Pip & Bo - Computer partner brain for 38-4 Speedboat Getaway (mode 'spyboat'). */
'use strict';

(() => {
  /* 38-4 (MODES.spyboat). MODES.spyboat.plan(st) finds the clearest run for the driver and the most urgent thing to shoot; the
     brain turns that into keys, a moment late like a person. As DRIVER it steers for plan's spot, takes nitro for walls of
     crates, the bridge or a clear stretch, and rams jet skis. As GUNNER it walks the sight to the target and fires when the
     sight holds on to something worth a rocket. */
  // calm hands: a key goes down for `far` or more, stays down until the thing is within `near`, and none changes twice in 0.1 s
  const axis = (S, k, d, far, near, dt) => {
    const was = S[k] || 0, go = Math.abs(d) > far ? Math.sign(d) : was && d * was > near ? was : 0;
    S[k + 'T'] = (S[k + 'T'] || 0) - dt; if (go !== was && S[k + 'T'] <= 0) { S[k] = go; S[k + 'T'] = 0.1; } return S[k] || 0;
  };
  cpuBrain('spyboat', {
    noIdleStop: true, // (a person at the gun may have nothing to shoot at)
    reset(S) { S.a = 0; S.dir = 0; S.wait = 0; S.ref = null; S.x = S.y = S.u = 0; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.pl || info.frozen || info.intro || st.state !== 'go') return out;
      const q = st.pl[p.id]; if (!q) return out;
      if (p.id === 0) { // the boat
        const way = axis(S, 'u', q.dir * 100, 50, 50, dt); if (way > 0) out.right = true; else if (way < 0) out.left = true;
        if (q.act) { S.a += dt; if (S.a > 0.08) { out.act = 'tap'; S.a = -0.4; } } else S.a = Math.max(0, S.a - dt);
        return out;
      }
      // the gun
      const g = q.q; if (!g || g.x === undefined) return out;
      if (g.ref !== S.ref) { S.ref = g.ref; S.a = 0; } S.a += dt; if (S.a < 0.1) return out;
      const dx = g.x - st.aim.x, dy = g.Y - st.aim.y, on = st.lockOn === g.ref, x = axis(S, 'x', on ? 0 : dx, 24, 8, dt), y = axis(S, 'y', on ? 0 : dy, 24, 8, dt);
      if (x) out[x > 0 ? 'right' : 'left'] = true; if (y) out[y > 0 ? 'down' : 'up'] = true;
      if (on || st.lockOn && Math.hypot(dx, dy) < 160) out.act = true;
      return out;
    },
  });
})();
