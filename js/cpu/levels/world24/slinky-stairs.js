/* Pip & Bo - Computer partner brain for 24-3 Slinky Stairs. */
'use strict';

(() => {
  /* 24-3 Slinky Stairs: each end plays the same way. Behind and both standing: it flips, a moment after the partner lands
     (now and then a little late, like a person). In the air it works out where it will come down (SLK.fly) if it steers
     left, not at all or right, and leans for a lit piano key, a star, or solid ground. In front of a gap it shuffles to
     the edge, so the partner's flip reaches across. On the banister it hops as a knob comes up; on the diving board it
     walks to the end and holds on. */
  cpuBrain('slinky', {
    noIdleStop: true, // (it can only take its own turn anyway, so it never runs off alone)
    reset(S) { S.re = 0.06; S.tx = null; S.ft = 0; S.wait = 0; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.e || info.intro) return out; const F = SLK, K = st.K, e = st.e[p.id], n = st.e[1 - p.id], human = !info.partnerCpu, go = (d, m = 10) => { if (d > m) out.right = true; else if (d < -m) out.left = true; };
      if (st.phase === 'slide') { const q = K.knobs.find(k => k.x > e.x + 4); if (q && e.h <= 0) { const s = (q.x - e.x) / st.sl.v; if (s < 0.27 && s > 0.06) out.act = 'tap'; } return out; }
      if (st.phase !== 'go') return out;
      if (st.goal === 'charge') { out.act = true; if (human && e.ch > 0.8 && n.ch < 0.3) cpuSay(p, 'Hold on too!', 2); return out; }
      if (e.st === 'air') {
        // over to the first hook: be there when it is at hand height
        const hk = st.goal === 'hooks' && !e.fell && st.hooks.find(h => h !== n.hk && h.x > n.x && h.x < n.x + 170 && h.x > e.x - 30); if (hk) { go(hk.x - e.x - e.vx * F.level(e, hk.y + 38), 10); return out; }
        const c = F.fly(st, e, 0), R = F.fly(st, e, 1), L = F.fly(st, e, -1); let tx = null; if (R && L) { const lit = st.plats.find(q => q.lit === 1 && q.x0 + 27 > L.x - 6 && q.x0 + 27 < R.x + 6 && q.x0 > n.x - 10); if (lit) tx = lit.x0 + 27; }
        if (e.up && tx === null) { const s = st.stars.find(q => !q.got && q.x > e.x + 10 && q.x - e.x < 260 && Math.abs(q.y - e.y) < 260); if (s) tx = c ? c.x + clamp(s.x - e.x - e.vx * 0.25, -80, 80) : null; }
        if (tx === null) { if (!c) { out[R ? 'right' : L ? 'left' : 'right'] = true; return out; } const q = c.p, m = Math.min(24, (q.x1 - q.x0) / 3); if (q.kind === 'pot' || q.kind === 'drawer' || q.kind === 'toaster' || q.kind === 'tramp') tx = (q.x0 + q.x1) / 2; else if (c.x > q.x1 - 8 && !F.step(st, q.x1 + 20, q.y - 60, q.y + 160)) tx = q.x1 - 18; else if (c.x < q.x0 + 2) tx = q.x0 + m; }
        if (tx !== null) { const cx = c ? c.x : e.x; go(tx - cx, e.up ? 26 : 9); } return out;
      }
      if (e.st !== 'on' && e.st !== 'hook') return out; const held = F.held(n), back = held && F.back(st) === e;
      // the last step before a gap: stand near its edge
      const edge = (q, x) => { if (!q || q.kind === 'key') return 0; if (st.hooks.some(h => h.x > q.x1 && h.x < q.x1 + 120)) return Math.max(0, q.x1 - 14 - x); const s = F.step(st, q.x1 + 24, q.y - 70, q.y + 170); return s ? 0 : Math.max(0, q.x1 - 14 - x); };
      if (e.st === 'on' && !back && e.x > n.x) { if (e.p.launch) { if (n.p !== e.p) go(e.p.x1 - 26 - e.x, 8); return out; } const d = edge(e.p, e.x); if (d > 4 && d < 150 && e.p !== K.hatch) out.right = true; return out; }
      if (back) {
        const gap = n.p ? edge(n.p, n.x) : 0; S.wait = gap > 24 && gap < 150 ? S.wait + dt : 0; if (S.wait > 0 && S.wait < 2.2) { if (human) cpuSay(p, 'Walk to the edge!', 2); return out; }
        if (e.p && n.p === e.p && e.p.launch) return out; if (e.p && e.p === n.p && (e.p === K.hatch || e.p === K.top)) return out; S.ft += dt; if (n.on > S.re && S.ft > 0.03) { out.act = 'tap'; S.ft = 0; const r = Math.random(); S.re = r < 0.8 ? 0.02 + Math.random() * 0.09 : 0.18 + Math.random() * 0.2; }
      } else { S.ft = 0; if (human && held && n.on > 4) cpuSay(p, 'Your turn: flip!', 2.4); }
      return out;
    },
  });
})();
