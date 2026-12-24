/* Pip & Bo - Computer opponent brain for 11-4 Javelin Throw (mode 'javelin').
   Run-up: holds ▶ and throws on the gold strip (Easy up to 60 px off, Hard within 8).
   Flight: a few times a second it tries a handful of ways to steer against the game's own flight rules (jvAir), a second or
   two ahead, and takes the best: rings and feathers it would fly through, height and speed kept, nothing hit. Easy looks
   less far, thinks less often and sometimes picks a poor way. It spends a feather when it gets slow and low, or when the
   other is close ahead or beside it. */
'use strict';

cpuBrain('javelin', {
  noIdleStop: true, // (whoever does nothing just loses the round)
  reset(b) { b.next = 0; b.act = 0; b.off = null; b.hold = 0; },
  think(b, p, o, dt, info) {
    const st = G.mst, f = st.f[p.id], r = st.f[o.id], out = {}, sk = info.skill < 0.55 ? 0 : info.skill < 0.9 ? 1 : 2;
    if (f.ph === 'run') { if (b.off === null || b.run !== st.id) { b.run = st.id; b.off = (Math.random() * 2 - 1) * [62, 30, 9][sk] + (sk < 1 ? 20 : 0); } out.right = true; if (JV.X0 - f.x <= 34 + b.off + f.v * dt && !CPU.last[p.id].jump) out.jump = true; return out; }
    if (f.ph !== 'fly') return out;
    // well ahead of a person it takes it easy, on Hard only when very far ahead: a race is more fun when it stays close
    const lax = info.partnerCpu ? 0 : clamp((f.x - r.x - [60, 160, 600][sk]) / 700, 0, 1); b.next -= dt;
    if (b.next <= 0) {
      b.next = [0.5, 0.38, 0.3][sk]; const T = [0.95, 1.15, 1.3][sk], D = 0.045, near = st.items.filter(q => q.x > f.x - 80 && q.x < f.x + 1500 && (q.w || !(q.got && q.got[p.id]))), best = [];
      for (const a1 of [0, 1, -1]) for (const t1 of [0.18, 0.5, 0.95]) for (const a2 of [0, 1, -1]) {
        if (a1 === a2 && t1 > 0.2) continue; const s = { x: f.x, y: f.y, v: f.v, a: f.a, rest: f.rest, spin: 0 }; let sc = 0, dead = false; const hit = new Set();
        for (let t = 0; t < T; t += D) {
          const a = t < t1 ? a1 : a2, px = s.x; jvAir(s, a > 0, a < 0, st, D, st.T + t);
          if (s.y > JV.G - 6) { const lim = st.P.skip || JV.skip; if (s.v > lim && s.a > -0.68) { s.a = 0.24 + Math.abs(s.a) * 0.55; s.v *= st.P.water ? 0.82 : 0.78; s.y = JV.G - 8; sc -= 60; } else { sc -= 900 - t * 200; dead = true; break; } }
          for (const q of near) {
            if (hit.has(q)) continue;
            if (q.k === 'ring') { if (s.x > q.x && px <= q.x) { hit.add(q); const d = Math.abs(s.y - q.y); if (d < q.r) sc += 190; else sc -= Math.min(60, d * 0.12); } }
            else if (q.k === 'gem') { if (f.gems < 3 && Math.hypot(s.x - q.x, s.y - q.y) < q.r + 20) { hit.add(q); sc += 100; } } else if (q.k === 'bal') { if (!q.pop && Math.hypot(s.x - q.x, s.y - q.y) < q.r + 20) { hit.add(q); sc += 80; } }
            else if (q.k === 'gull' || q.k === 'kite' || q.k === 'globe') { if (Math.hypot(s.x - q.x, s.y - q.y) < q.r + 34) { hit.add(q); sc -= q.k === 'globe' ? 30 : 150; } }
            else if (q.k === 'bolt') { if (Math.abs(s.x - q.x) < 44 && s.y > q.y && jvBolt(q, st.T + t) === 2) { hit.add(q); sc -= 170; } }
            else if (q.k === 'solid') { if (s.x > q.x - 14 && s.x < q.x + q.w && s.y > q.y - 12) { hit.add(q); sc -= s.y > q.y + 30 ? 330 : 140; } }
            else if (q.k === 'gate') { if (s.x > q.x - 14 && s.x < q.x + q.w && (s.y > q.b - 14 || s.y > q.y - 12 && s.y < q.a + 14)) { hit.add(q); sc -= s.y > q.b - 14 && s.y < q.b + 30 || s.y < q.y + 30 ? 140 : 330; } }
          }
        }
        if (!dead) sc += (JV.G - s.y) * 0.34 + s.v * s.v / 840 * 0.34 + (s.x - f.x) * 0.3 - (s.v < 330 ? (330 - s.v) * 0.8 : 0); best.push([sc + Math.random() * ([170, 120, 100][sk] + lax * 120), a1]);
      }
      best.sort((a, c) => c[0] - a[0]); b.act = best[Math.random() < [0.34, 0.25, 0.21][sk] + lax * 0.3 ? 1 + Math.floor(Math.random() * 5) : 0][1];
    }
    if (b.act > 0) out.up = true; else if (b.act < 0) out.down = true;
    b.hold = Math.max(0, b.hold - dt); if (f.gems > 0 && !b.hold && !lax && f.a > -0.35 && !f.climb) { const low = f.v < 300 && JV.G - f.y < 420, close = f.x > JV.X0 + 1300 && r.ph === 'fly' && Math.hypot(r.x - f.x, r.y - f.y) < 240 && r.x > f.x - 80, rich = f.gems === 3; if (low || (close && Math.random() < [0.006, 0.02, 0.05][sk]) || (rich && f.v < 520)) { out.act = true; b.hold = [2.2, 1.2, 0.7][sk]; } }
    return out;
  },
  bubblePos(p) { const f = G.mst.f && G.mst.f[p.id]; return f ? { x: f.x, y: f.y - 46 } : null; },
});
