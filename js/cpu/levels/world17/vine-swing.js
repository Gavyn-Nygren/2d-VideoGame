/* Pip & Bo - Computer brain: 17-4 Vine Swing (js/levels/world17/vine-swing.js). It swings with the rhythm it saw a moment
   ago, and before it lets go it pictures the flight with the level's own rules (MODES.vine.test.sim), as a person who
   knows the arc would. Easy lets go too early or too late, pumps out of time and forgets its leaf. */
'use strict';

(() => {
  const SK = {
    easy: { react: 0.3, wrong: 0.35, off: 0.16, greed: 0, leaf: 0.3, think: 0.12, waits: 0.7 },
    normal: { react: 0.14, wrong: 0.05, off: 0.06, greed: 0.45, leaf: 0.85, think: 0.06, waits: 0.12 },
    hard: { react: 0.05, wrong: 0, off: 0.015, greed: 1, leaf: 1, think: 0.034, waits: 0 },
  };
  const skOf = s => (s <= 0.4 ? SK.easy : s < 0.9 ? SK.normal : SK.hard), NONE = {}, R1 = { right: true };

  cpuBrain('vine', {
    think(st, p, o, dt, info) {
      const M = G.mst, q = M.q && M.q[p.id], C0 = M.C, X = MODES.vine.test, sk = skOf(info.skill); if (!q || G.match.phase !== 'live') return {};
      const out = {}; st.t = (st.t || 0) - dt; if (st.mode !== q.mode || st.v !== q.v) { st.mode = q.mode; st.v = q.v; st.t = Math.random() * sk.think; st.plan = null; st.letIn = null; st.lazy = Math.random() < sk.waits ? 0.5 + Math.random() * 0.9 : 0; st.hold = null; }
      if (q.mode === 'swing') {
        const slow = q.t > 5, w = cpuLag(st, 'w', q.w, slow ? 0.05 : sk.react), /* (after five seconds on one vine even the easy one gets the hang of it, and takes the first good moment) */ back = q.w < 0; st.err = (st.err || 0) - dt; if (st.err <= 0) { st.err = 0.6; st.bad = !slow && Math.random() < sk.wrong; } const d = (Math.abs(w) < 0.1 ? (q.a > 0.12 ? -1 : 1) : Math.sign(w)) * (st.bad ? -1 : 1); /* (as good as still: back to the middle first. Leaning into one side for good, it would hang there and never swing) */ out[d > 0 ? 'right' : 'left'] = true; st.lazy -= dt;
        if (st.letIn !== null) { st.letIn -= dt; if (st.letIn <= 0) { out.jump = !CPU.last[p.id].jump; if (out.jump) st.letIn = null; } return out; }
        if (st.t > 0 || back || q.a < -0.1 || q.w < 0.5 || st.lazy > 0) return out; st.t = slow ? 0.05 : sk.think;
        // let go now? picture it: which vine would I reach?
        const u = X.off(q, q.gold), b = { x: q.x, y: q.y, vx: u.vx, vy: u.vy, leaf: 1 }, now = X.sim(C0, b, q.v, R1, M.wind, 2.2); let r = now; if (r.what !== 'vine' && r.what !== 'goal' && r.what !== 'monkey' && sk.leaf > 0.8) r = X.sim(C0, b, q.v, (c, t) => ({ right: true, act: c.vy > 90 }), M.wind, 3);
        const good = r.what === 'goal' || r.what === 'monkey' || r.what === 'vine' && r.v.x > q.v.x + 60; if (!good) { st.seen = 0; return out; } const far = r.what !== 'vine' || r.v.x > q.v.x + 560;
        // a longer flight may be on its way in this very swing: wait for it, if the swing is still quick
        if (!far && !slow && sk.greed > Math.random() && q.w > 2.1 && q.a < 0.75 && !(M.tw.snap && q.load > M.tw.snap * 0.6)) return out; if (!far && !slow && q.a < 0.5 && q.w > 1.6) return out;
        st.letIn = slow ? 0 : Math.max(0, sk.off * (Math.random() * 2 - 0.7)); return out;
      }
      if (q.mode === 'fly' && !q.toss) {
        if (st.t <= 0 || !st.hold) {
          st.t = sk.think * 1.6; const b = { x: q.x, y: q.y, vx: q.vx, vy: q.vy, leaf: q.leaf, skip2: null }, skip = q.skipT > 0 ? q.last : null, glide = (c, t) => ({ right: true, act: c.vy > 60 }), T0 = [[R1, R1], [NONE, NONE], [glide, glide], [{ left: true }, { left: true }]]; if (sk.greed > 0.3) T0.push([{ right: true, down: true }, { right: true, down: true }]);
          let best = null; for (const [h] of T0) { const r = X.sim(C0, b, skip, h, M.wind, 2); const s = r.what === 'goal' ? 9000 - r.t * 500 : r.what === 'vine' ? r.v.x - r.t * 260 + (r.v.x > q.from + 100 ? 300 : -1200) : r.what === 'monkey' ? r.x + 700 : r.what === 'boing' ? r.x - 260 : r.x - 1100; if (!best || s > best.s + 5) best = { s, h }; } st.hold = best.h; if (sk.leaf < Math.random()) st.hold = R1;
        }
        const h = typeof st.hold === 'function' ? st.hold(q, 0) : st.hold; Object.assign(out, h); return out;
      }
      return { right: true };
    },
  });
})();
