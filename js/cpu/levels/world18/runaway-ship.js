/* Pip & Bo - Computer partner: 18-1 Runaway Ship (js/levels/world18/runaway-ship.js). It listens for the next call (all to
   the back, all to the front, run from the breaking stern), and in between it looks after a cannon (Pip the back one, Bo the
   front one, or the other one when that is where its partner has settled), hammers the nearest hole its partner isn't already at, hops what rolls and sweeps along the deck, and
   steps out from under what falls. */
'use strict';

cpuBrain('runship', {
  think(st, p, o, dt, info) {
    const M = G.mst, X = MODES.runship.test, q = M.q[p.id], b = M.q[1 - p.id], out = {}; if (M.done || !X.on(q) || q.stun > 0 || q.flat > 0) return out;
    const lag = 0.03 + (1 - info.skill) * 0.16, last = CPU.last[p.id], s = M.s, kr = M.kr;
    // which cannon: when the other has been standing at mine for a moment and theirs is empty, I take theirs
    if (st.ci === undefined) st.ci = p.id; const near = (h, i, r) => Math.abs(h.u - M.cn[i].u) < r;
    // (every time a little less in a hurry, and not both alike: two who make way for each other in step never get anywhere)
    if (cpuFor(st, 'swap', M.guns && near(b, st.ci, 60) && !near(b, 1 - st.ci, 120), dt) > (near(q, st.ci, 40) ? 1.2 : 0.6) * (1 + Math.min(5, st.swaps || 0) * (0.25 + 0.45 * p.id))) { st.ci = 1 - st.ci; st._for_swap = 0; st.swaps = (st.swaps || 0) + 1; }
    const ci = st.ci, cn = M.cn[ci], cn2 = M.cn[1 - ci]; let want = cn.u, act = false, urgent = false, busy = false;
    // where to be
    if (M.sky) want = p.id ? 90 : -60;
    else if (M.beach) { want = Math.max(M.edge + 150, M.crack ? M.crack.u + 90 : -80) + p.id * 45; urgent = true; }
    else if (M.call && M.call.k === 'back' && M.call.T < 2.7 - lag * 3) { want = -238 - p.id * 24; urgent = true; }
    else if (M.gw && M.gw.on) { want = 165 + p.id * 62; urgent = true; }
    else {
      const h = M.holes.filter(h => !(Math.abs(b.u - h.u) < 60 && Math.abs(q.u - h.u) > 60)).sort((x, y) => Math.abs(x.u - q.u) - Math.abs(y.u - q.u))[0], gun = M.guns && (kr ? kr.s === 'fight' || kr.s === 'gulp' : M.C.T.some(t => !M.tg[t.seed].hit && X.far(M, t.x) - s.x - cn.u > -40 && X.far(M, t.x) - s.x - cn.u < 150));
      if (kr && kr.grab && (kr.grab.i === ci || Math.abs(b.u - M.cn[kr.grab.i].u) > 150)) want = M.cn[kr.grab.i].u - 34 * (q.u < M.cn[kr.grab.i].u ? 1 : -1);
      else if (h && !(gun && Math.abs(h.u - q.u) > 170) && !(kr && kr.s === 'gulp')) { want = h.u; busy = true; }
      else if (!M.guns) { const c = M.loot.filter(c => c.t > 0.4).sort((x, y) => Math.abs(x.u - q.u) - Math.abs(y.u - q.u))[0]; want = c && Math.abs(c.u - q.u) < 220 ? c.u : p.id ? 100 : -90; }
    }
    // get out from under
    const fall = M.balls.find(B => B.T - B.t < 1.1 && Math.abs(B.u - q.u) < 62) || M.arms.find(a => a.k === 'slam' && a.s === 'up' && a.t > lag * 2 && Math.abs(a.u - q.u) < 60) || (M.mast && M.mast.s === 'fall' && q.u > -20 ? { u: 130, wide: 1 } : null);
    if (fall) { want = fall.wide ? -80 - p.id * 40 : fall.u + (q.u < fall.u && fall.u > -200 || fall.u > 200 ? -82 : 82); urgent = true; busy = false; }
    // tentacles and barrels in reach get the mop
    const arm = M.arms.find(a => a.s === 'lie' && a.k === 'slam' && Math.abs(a.u - q.u) < 130); if (arm && !fall) { want = arm.u + (q.u < arm.u ? -52 : 52); if (Math.abs(arm.u - q.u) < 70 && (arm.u - q.u) * q.face > -30) act = true; }
    if (kr && kr.grab) { const g = M.cn[kr.grab.i]; if (Math.abs(g.u - q.u) < 58 && (g.u - q.u) * q.face > -20) act = true; else if (Math.abs(g.u - q.u) < 58) out[g.u > q.u ? 'right' : 'left'] = true; }
    const d = want - q.u, tol = urgent ? 14 : busy ? 14 : 16; if (Math.abs(d) > tol && !(out.left || out.right)) out[d > 0 ? 'right' : 'left'] = true;
    // over what rolls and sweeps
    for (const B of M.barrels) { if (B.off || B.h > 40 || B.t < 0.2) continue; const dx = B.u - q.u, v = q.vu - B.vu, T = Math.abs(v) > 20 ? dx / v : 9; if (Math.abs(dx) < 64 && !B.gun && (dx * q.face > 0) && Math.abs(dx) > 20 && q.h < 4 && p.id === (Math.floor(B.t) % 2 ? 0 : 1)) act = true; if (q.h < 2 && ((T > 0 && T < 0.17 + (B.gun ? 0.05 : 0)) || Math.abs(dx) < 30)) out.jump = true; }
    for (const a of M.arms) if (a.k === 'sweep' && a.s === 'go' && (q.u - a.u) * a.d > 0 && (q.u - a.u) * a.d < 62 + lag * 60 && q.h < 2) { out.jump = true; delete out.left; delete out.right; }
    if (q.h > 0 && last.jump && q.vh > 0) out.jump = true;
    if (M.sky && M.loot.some(c => c.fly && Math.abs(c.u - q.u) < 90 && c.h > q.h + 30) && q.h < 2) out.jump = true;
    // hang on when the wave comes over
    if (M.wash && M.wash.t > 0.55 + lag && M.wash.t < 2.5) return { down: true }; if (kr && kr.s === 'gulp' && Math.abs(d) < 10) out.down = true;
    // hammer, fire
    const hole = kr && kr.s === 'gulp' ? null : M.holes.find(h => Math.abs(h.u - q.u) < 28); if (hole && busy && q.cd <= 0) act = true;
    if (M.guns && !hole && Math.abs(q.u - cn.u) < 32 && cn.hot <= 0 && !cn.fuse) { if (kr) { if (kr.s === 'fight' && Math.abs(kr.x - cn.u) < 78) act = true; if (kr.s === 'gulp' && kr.t > 0.8 && (!cpuOn(1 - p.id) ? cn2.fuse || cn2.hot > 0.9 || (kr.t % 3 > 2.8) : Math.abs(b.u - cn2.u) < 32 && kr.t % 1.6 < 0.06 + lag)) act = true; } else if (M.C.T.some(t => !M.tg[t.seed].hit && Math.abs(X.far(M, t.x) - s.x - cn.u) < 48 - lag * 60)) act = true; }
    if (act && !last.act) out.act = true; return out;
  },
});
