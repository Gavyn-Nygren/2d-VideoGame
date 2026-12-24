/* Pip & Bo - Computer opponent: 11-3 Hurdle Dash (rebuilt Dec 2026).
   A few times a second it runs a handful of plans through the game's own rules (dshRun) for the next second: run on, jump
   now (short or long), jump in a moment, slide now or in a moment. The plan that gets furthest with the fewest bumps wins;
   a jump off the gold strip counts extra. It dashes when the road ahead is clear, through a hurdle it would trip over, into
   the other runner, or at the line. Easy looks less far, thinks less often, misjudges its jumps and is slow to use its bolts. */
'use strict';

(() => {
  const PLANS = [[9, 0, 9, 9], [0, 0.06, 9, 9], [0, 0.4, 9, 9], [0.07, 0.4, 9, 9], [0.14, 0.4, 9, 9], [0.21, 0.4, 9, 9], [0.3, 0.4, 9, 9], [9, 0, 0, 0.3], [9, 0, 0.1, 0.45], [9, 0, 0.22, 0.6], [0, 0.06, 0.15, 0.7]];
  cpuBrain('hurdles', {
    noIdleStop: true, // (it is a race: against nobody it runs on and wins)
    reset(b) { b.next = 0; b.plan = PLANS[0]; b.pt = 0; b.lag = 0; b.hold = 0; b.wait = 0; },
    think(b, p, o, dt, info) {
      const st = G.mst, out = { right: true }; if (!st.r) return out; const r = st.r[p.id], q = st.r[1 - p.id], sk = info.skill < 0.55 ? 0 : info.skill < 0.9 ? 1 : 2; if (r.done || r.fall > 0) return out;
      b.pt += dt; b.next -= dt; b.hold -= dt; if (b.next <= 0 && r.stun <= 0.1) {
        b.next = [0.22, 0.13, 0.1][sk]; const T = [0.75, 0.9, 0.9][sk], D = 1 / 40; let best = -1e9, pick = PLANS[0]; for (const m of PLANS) {
          if (!r.on && m[0] < 0.05) continue; const s = Object.assign({}, r, { gain: 0, pain: 0, eaten: null }); let jumped = false, bad = 0; for (let t = 0; t < T; t += D) { const p0 = s.pain; const hop = !jumped && t >= m[0]; if (hop) jumped = true; dshRun(s, { right: true, down: t >= m[2] && t < m[3], jump: t < b.hold || (jumped && t < m[0] + m[1]), hop, dash: false }, D, st.C, st.t + t, null); if (s.fall > 0) s.pain += 2.5; bad += (s.pain - p0) * (t < 0.4 ? 1 : 0.4); if (s.fall > 0) break; }
          const v = s.x + s.vx * 0.35 + s.gain * 14 - bad * 260 - (m[0] < 9 || m[2] < 9 ? 6 : 0) + Math.random() * [80, 44, 14][sk]; if (v > best) { best = v; pick = m; }
        }
        if (Math.random() < [0.17, 0.07, 0.025][sk]) pick = PLANS[Math.floor(Math.random() * PLANS.length)]; b.plan = pick; b.pt = 0; b.lag = Math.random() * [0.05, 0.03, 0.012][sk];
      }
      // well ahead of a person it only jogs, on Hard only when very far ahead: a race is more fun when it stays close
      const lax = !info.partnerCpu && r.x - q.x > [50, 130, 600][sk]; if (lax || (sk < 1 && !info.partnerCpu)) out.right = (st.t * 9) % 1 < (lax ? [0.4, 0.52, 0.72][sk] : 0.86);
      const m = b.plan, t = b.pt - b.lag; if (b.hold > 0) out.jump = true; else if (m[0] < 9 && t >= m[0]) { out.jump = true; b.hold = Math.max(0.05, m[1]); b.plan = PLANS[0]; }
      if (t >= m[2] && t < m[3]) out.down = true;
      if (r.ch < 1) b.wait = Math.random() * [2.4, 1.6, 0.1][sk]; else b.wait -= dt;   // (how soon it thinks of its bolt)
      if (r.ch >= 1 && b.wait <= 0 && r.bt <= 0 && r.stun <= 0 && !lax) { const dx = q.x - r.x, near = st.C.items.find(i => i.k !== 'star' && !i.hit[p.id] && dshX(i, st.t) > r.x + 5), d = near ? dshX(near, st.t) - r.x : 999, line = st.C.len - r.x; if (line < 370 || (dx > 10 && dx < 230 && Math.abs(q.y - r.y) < 50 && q.safe <= 0) || (r.on && (d > 390 || (near && near.k === 'hur' && d > 60 && d < 260))) && dshG(st.C, r.x + 200) !== null && dshG(st.C, r.x + 380) !== null) out.act = true; }
      return out;
    },
    bubblePos(p) { const r = G.mst.r && G.mst.r[p.id]; return r ? { x: r.x, y: r.y - 56 } : null; },
  });
})();
