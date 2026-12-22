/* Pip & Bo - Computer partner brain for 38-4 Speedboat Getaway (mode 'spyboat'). */
'use strict';

(() => {
  /* 38-4 (MODES.spyboat). MODES.spyboat.plan(st) finds the clearest run for the driver and the most urgent thing to shoot; the
     brain turns that into keys, a moment late like a person. As DRIVER it steers for plan's spot, takes nitro for walls of
     crates, the bridge or a clear stretch, and rams jet skis. As GUNNER it walks the sight to the target and fires when the
     sight holds on to something worth a rocket. */
  cpuBrain('spyboat', {
    reset(S) { S.a = 0; S.dir = 0; S.wait = 0; S.ref = null; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.pl || info.frozen || info.intro || st.state !== 'go') return out; const q = st.pl[p.id]; if (!q) return out;
      if (p.id === 0) { if (q.dir !== S.dir) { S.wait += dt; if (S.wait > 0.05) { S.dir = q.dir; S.wait = 0; } } else S.wait = 0; if (S.dir > 0) out.right = true; else if (S.dir < 0) out.left = true; if (q.act) { S.a += dt; if (S.a > 0.08) { out.act = 'tap'; S.a = -0.4; } } else S.a = Math.max(0, S.a - dt); return out; }
      const g = q.q; if (!g || g.x === undefined) return out; if (g.ref !== S.ref) { S.ref = g.ref; S.a = 0; } S.a += dt; if (S.a < 0.1) return out; const dx = g.x - st.aim.x, dy = g.Y - st.aim.y, on = st.lockOn === g.ref; if (!on) { if (Math.abs(dx) > 9) out[dx > 0 ? 'right' : 'left'] = true; if (Math.abs(dy) > 9) out[dy > 0 ? 'down' : 'up'] = true; } if (on || st.lockOn && Math.hypot(dx, dy) < 160) out.act = true; return out;
    },
  });
})();
