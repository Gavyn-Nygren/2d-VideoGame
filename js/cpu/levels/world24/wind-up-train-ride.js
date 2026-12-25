/* Pip & Bo - Computer partner brain for 24-1 Wind-Up Train Ride (mode 'windtrain'). */
'use strict';

(() => {
  /* 24-1 Wind-Up Train Ride: both read RAIL.plan(st), what the prompts read too.
     PIP goes where the plan says along the roofs: to the key to wind, to a dust bunny, under a butterfly, to the last
     wagon when the puppy has it, to the ball when it is time to throw it; and ducks when a low thing comes.
     BO points the track at a spot a little further along the good way (RAIL.WAY, where the marbles lie), over or under
     the paper dragon, and lays a loop where a ring of marbles hangs. */
  cpuBrain('windtrain', {
    noIdleStop: true, // (the train rolls on by itself, so it always needs somebody who lays track)
    reset(S) { S.tap = 0; S.jump = 0; S.off = 0; S.hits = 0; S.up = 0; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.truck || info.intro) return out; const R = RAIL, [A, B] = st.plan; S.tap -= dt; S.jump -= dt; const tap = (every = 0.16) => { if (S.tap <= 0) { out.act = 'tap'; S.tap = every; } };
      if (st.fin === 'both') { if (p.id === 0 ? A.act : B.act) { S.w = (S.w || 0) + dt; if (S.w > 0.09) { S.w = 0; tap(0.1); } } return out; }
      if (p.id === 0) {
        const a = st.pip, s = st.tr.s; if (st.fin && st.fin !== 'build' || a.diz > 0) return out;
        for (const lead of [0.1, 0.22, 0.34]) { const [x, y, q] = R.at(st, s - a.u + st.tr.v * lead), h = R.roof(a.u) + 32, X = x + Math.sin(q) * h, Y = y - Math.cos(q) * h; if (st.solid.some(k => !k.off && k.k !== 'sofa' && k.y1 < Y + 34 && X > k.x0 - 10 && X < k.x1 + 10 && Y > k.y0 && Y < k.y1 + 5)) { out.down = true; return out; } }
        if (A.u === undefined) return out; const d = A.u - a.u, near = A.why === 'key' ? 12 : A.why === 'bunny' ? 4 : A.why === 'fly' ? 16 : 10;
        if (Math.abs(d) > near) { if (d > 0) out.left = true; else out.right = true; } else if (A.why === 'key' && A.word) out.act = true;
        if (A.why === 'fly' && Math.abs(d) < 30) { const f = st.fly.find(q => q.t < 7.5); if (f && f.h < 104 && S.jump <= 0 && a.h <= 0) { out.jump = true; S.jump = 0.7; } else if (S.jump > 0.4) out.jump = true; }
        if ((A.why === 'dog' || A.why === 'ball') && Math.abs(d) < 30) tap(0.3);
        if (A.why === 'dog' && !info.partnerCpu) cpuSay(p, 'I have got him!', 2); return out;
      }
      const q = st.truck; if (q.st !== 'go' || q.loop || !B.to) return out; let tx = B.to[0], ty = B.to[1];
      const l = B.loop; if (l && Math.abs(q.x - l.x) < 24 && Math.abs(q.y - l.y) < 46 && Math.abs(q.a) < 0.7 && q.cd <= 0) tap(0.4);
      if (st.castle > 0.4 && q.x > 7360 && q.x < 7790) { const g = st.drag, u = Math.max(0, (g.x - 40 - q.x) / Math.max(120, q.v)), y = 1236 + Math.sin((st.t + u) * 1.75) * 92; tx = Math.max(q.x + 50, g.x - 70); ty = y > 1236 ? y - 112 : Math.min(1382, y + 122); }
      for (const s of st.solid) if (s.mv && q.x < s.x1 && q.x > s.x1 - 330 && q.y > s.y0 - 14 && q.y < s.y1 + 160) { tx = s.x1 - 150; ty = s.y0 - 60; if (q.x > tx - 24) tx = q.x + 24; }
      const f = st.fallS; if (f.st && f.st !== 'down' && q.x > 4700 && q.x < 5300) { tx = q.x + 90; ty = Math.min(ty, 2330); }
      if (q.hits !== S.hits) { S.hits = q.hits; S.up = 0.9; } if (S.up > 0) S.up -= dt;
      const w = Math.atan2(ty - q.y, tx - q.x), e = w - q.a; if (e < -0.05) out.up = true; else if (e > 0.05) out.down = true; if (S.up > 0 && q.diz <= 0 && ty < q.y + 20) { out.up = true; out.down = false; } return out;
    },
  });
})();
