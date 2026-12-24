/* Pip & Bo - Computer partner brain for 23-2 Runaway Pigs. */
'use strict';

(() => {
  /* 23-2 Runaway Pigs: a pig is caught between two. If the partner is already on the far side of it, close in. If both are
     on the same side, the one nearer the pig chases it to the fence, and the other stays well behind and waits where it
     will leap back. The rest is getting about: hop over boxes, rolls, geese and mud, keep up with the partner. */
  cpuBrain('pigherd', {
    reset(S) { S.hold = 0; S.wait = 0; S.rest = 0; S.back = 0; S.flop = 0; S.pick = null; S.stuck = 0; S.lx = 0; S.dry = 0; S.nb = 0; S.tent = undefined; S.low = 9; S.sit = 0; S.nx = 0; S.vain = 0; },
    // it stops for a moment before it turns round, as people do (not in the slide and beside a pig)
    think(S, p, o, dt, info) {
      const out = this.plan(S, p, o, dt, info), st = info.mst; if (!st || !st.e || st.sl) return out; const g = PIG.now(st), e = st.e[p.id], d = (out.right ? 1 : 0) - (out.left ? 1 : 0); S.tdT = (S.tdT || 0) + dt; if (d && d === -S.td && S.tdT < 0.26 && !(g && Math.abs(g.x - e.x) < 90)) { delete out.left; delete out.right; } else if (d) { S.td = d; S.tdT = 0; } return out;
    },
    plan(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.e || info.intro || st.phase !== 'go') return out; const F = PIG, K = st.K, f = st.f, e = st.e[p.id], n = st.e[1 - p.id], human = !info.partnerCpu, g = F.now(st), goal = F.goal(st); S.flop = Math.max(0, S.flop - dt); S.rest = Math.max(0, S.rest - dt); if (S.hold > 0) { S.hold -= dt; if (S.hold > 0) out.jump = true; else S.rest = 0.06; }
      const jump = (t = 0.3) => { if (e.on && S.hold <= 0 && S.rest <= 0) { S.hold = t; out.jump = true; } }, go = (tx, m = 14) => { const d = tx - e.x; if (Math.abs(d) < m) return 0; const s = Math.sign(d); out[s > 0 ? 'right' : 'left'] = true; if (e.on) { S.still = Math.abs(e.x - S.gx) < 30 * dt ? (S.still || 0) + dt : 0; S.gx = e.x; if (S.still > 0.4) jump(0.36); for (const b of st.boxes) if (!b.gone && (b.x - e.x) * s > 0 && (b.x - e.x) * s < b.w / 2 + 56 && e.y > b.y - b.h + 8 && e.y < b.y + 20) jump(); for (const m2 of st.C.muds) if (!e.p && s > 0 && m2.x > e.x && m2.x - e.x < 26 && m2.w < 140) jump(0.36); } return s; };
      // things that come at them
      for (const r of st.C.rolls) if (r.on === 1 && r.x > e.x - 10 && r.x - e.x < 118 && r.v < -40) jump(0.34); for (const q of st.C.geese) if (Math.abs(q.x - e.x) < 74 && Math.abs(f(q.x) - e.y) < 40) jump(0.34);
      if (goal === 'slide') { const s = st.sl; for (const r of st.C.rocks) if (!r.hit && r.x > e.x && r.x - e.x < e.vx * 0.2 + 26) jump(0.2); const L = st.pigs.filter(q => q.mind === 'slide' && !q.caught && q.x > e.x - 60).sort((a, b) => a.x - b.x), q = L[Math.min(L.length - 1, p.id)]; if (q) { if (q.x > e.x + 12) out.right = true; else if (q.x < e.x - 16) out.left = true; if (q.y < f(q.x) - 50 && q.x - e.x < 50) jump(0.1); } else if (e.x > s.x + 160) out.left = true; const a = st.apples.find(k => !k.got && k.x > e.x + 20 && k.x - e.x < e.vx * 0.34); if (a && e.on && a.y < e.y - 44 && a.y > e.y - 150) jump(0.1); return out; }
      if (goal === 'tank') { go(e.x + 400); if (st.apples.some(k => !k.got && k.x > e.x + 16 && k.x - e.x < 92 && k.y < e.y - 40 && k.y > e.y - 125)) jump(0.36); if (S.stuck > 0.25) jump(); S.stuck = Math.abs(e.x - S.lx) < 20 * dt && e.on ? S.stuck + dt : 0; S.lx = e.x; return out; }
      // the partner is far off, almost out of the picture: go and fetch them instead of pulling at the edge
      // (a partner who stands still, and a pig on the loose: drive it to them. They must be where the pig can get to, and the far end of
      // its run no farther away than the two may be apart; if it can't be done, wait beside them)
      if (Math.abs(n.x - S.nx) > 24) { S.nx = n.x; S.sit = 0; } else S.sit += dt; const loose = g && (g.mind === 'dig' || g.st === 'run'), side = g ? Math.sign(g.x - n.x) || 1 : 1;
      S.vain = Math.max(0, S.vain - dt); const drive = S.sit > 3 && S.vain <= 0 && loose && n.x > g.a - 150 && n.x < g.b + 150 && Math.abs((side > 0 ? g.b : g.a) - n.x) < F.far(st) + 180;
      const apart = Math.abs(n.x - e.x), reach = goal === 'balloon' ? 860 : drive ? 5000 : 620; S.back = apart > reach || (S.back && apart > (S.sit > 3 ? 100 : 380)); if (S.back) { if (human) cpuSay(p, n.x < e.x ? 'Come on!' : 'Wait for me!', 3); go(n.x, 60); return out; }
      const w = F.wall(st), A = st.apples.find(a => !a.got && !a.free && a.x > e.x - 30 && a.x - e.x < 230 && a.x < w - 20 && a.y > e.y - 122 && a.y < e.y - 34);
      const travel = tx => { const gap = e.x - n.x; S.wait = gap > 330 || (S.wait && gap > 240); if (S.wait) { if (human) cpuSay(p, 'Come on!', 3); return gap > 300 ? go(n.x + 270, 26) : 0; } const s = go(tx); if (A && s > 0 && A.x - e.x < 92 && A.x - e.x > 16) jump(0.36); return s; };
      if (!g) { travel(st.caught === 8 ? K.stage + 60 + p.id * 60 : e.x + 300); return out; }
      if (g.st === 'idle' || g.st === 'party') { travel(g.x - 60 - (p.id ? 90 : 0)); return out; } const d = g.x - e.x, nd = g.x - n.x, same = Math.sign(d) === Math.sign(nd) && Math.abs(nd) > 8;
      if (g.st === 'hidden') { const Q = st.C.folk.filter(q => !q.seen), mine = Q[Math.min(Q.length - 1, p.id * 2)] || Q[0], q = Q.find(k => k.pig && st.t % 7 > 3.4) || mine; if (!q) return out; if (human && q.pig) cpuSay(p, 'That one has a tail!', 3); go(q.x - 56 * (Math.sign(q.x - e.x) || 1), 10); if (Math.abs(q.x - e.x) < 78 && S.flop <= 0 && e.cd <= 0) { out[q.x > e.x ? 'right' : 'left'] = true; delete out[q.x > e.x ? 'left' : 'right']; out.act = 'tap'; S.flop = 1.1; } return out; }
      if (drive && /under|peek|dig/.test(g.st) && Math.abs(nd) > 210) { go(clamp(g.x + side * 130, g.a - 60, g.b + 60), 20); if (same && Math.abs(d) < 84) jump(0.36); return out; }   // (round behind it, so that it digs towards them)
      if (g.mind === 'dig' && g.st === 'under') { const lead = clamp(g.vx * 0.28, -60, 60), t2 = g.x + lead; if (drive || p.id === (st.t % 9 < 4.5 ? 0 : 1)) { go(t2, 26); if (Math.abs(t2 - e.x) < 80 && Math.abs(e.x - g.x) < 90) jump(0.34); } else go(clamp(g.x + (e.x > g.x ? 170 : -170), g.a, g.b), 24); return out; }
      if (g.mind === 'balloon' && g.st === 'float') { // up on the bouncy tents and off the wheel, for the balloons
        // each of the two takes a tent, because the pig zips across to the other side after every pop. The computer takes the one the
        // partner is not at; when nothing has popped for a while, it goes to where the pig is
        const left = st.bal.filter(b => b.on), B = left.sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x))[0], W = K.wheel; if (!B) return out;
        const mids = st.plats.filter(q => q.kind === 'tent').map(q => (q.x0 + q.x1) / 2), far = i => Math.abs(mids[i] - g.x), at = S.low < 3 ? mids.findIndex(m => Math.abs(m - n.x) < 200) : -1; // (at: the tent the partner bounces on)
        S.low = f(n.x) - n.y > 80 ? 0 : (S.low || 0) + dt;
        S.dry = left.length === S.nb ? (S.dry || 0) + dt : 0; S.nb = left.length; if (S.tent === undefined) S.tent = p.id;
        if (S.dry > (at === 1 - S.tent ? 6 : 2.5) && far(S.tent) > far(1 - S.tent) + 60) { S.tent = 1 - S.tent; S.dry = 0; } else if (S.dry < 3 && human && e.on && !e.p && at === S.tent) S.tent = 1 - at;
        const mid = mids[S.tent];
        if (!e.on) { go(Math.abs(B.x - mid) < 250 || e.y < B.y + 60 && Math.abs(B.x - e.x) < 120 ? B.x : mid, 8); if (S.hold > 0) out.jump = true; return out; }
        if (e.p && e.p.kind === 'gondola') { // on the wheel: up with it while the pig is in reach from there, else off again towards the tent
          if (Math.abs(B.x - e.x) < 130 && B.y > e.y - 130) { go(B.x, 6); jump(0.36); return out; } if (Math.abs(g.x - W.x) < 210 && e.p.vy < 4 && S.dry < 9) return out; if ((e.x - W.x) * (mid - W.x) > 0 || e.y > f(e.x) - 120 || S.dry > 9) { go(mid, 8); jump(0.36); } return out;
        }
        const s = go(mid, 60); if (!s || Math.abs(mid - e.x) < 128) { go(mid, 8); jump(0.4); } return out;
      }
      if (g.st === 'dizzy') { const side = S.sit > 1.5 && Math.abs(nd) < 200 ? Math.sign(nd) || 1 : p.id === (st.e[0].x <= st.e[1].x ? 0 : 1) ? -1 : 1, tx = g.x + side * (g.s * 0.5 + 16); if (Math.sign(e.x - g.x) !== side && Math.abs(d) < g.s + 40) jump(0.36); go(tx, 12); return out; }
      if (drive) { const end = side > 0 ? g.b - g.x : g.x - g.a; if (!same) go(g.x, 6); else if (end < 60) { go(g.x - side * 128, 12); if (apart > F.far(st) - 10 && Math.abs(d) > 175) S.vain = 8; } else if (g.y > f(g.x) - 8) go(g.x + side * 40, 10); if (human) cpuSay(p, "I'll drive it to you!", 4); return out; }
      if (S.sit > 3 && loose && same && Math.abs(nd) > 500) { go(n.x + side * 170, 50); if (human) cpuSay(p, 'Come on!', 3); return out; }
      // between them: close in; on the same side: one drives, the other waits behind
      if (Math.abs(d) < 30 && Math.abs(nd) < 30 && !(g.y < f(g.x) - 30)) { if (p.id === 1 || human) go(g.x + (g.x - g.a < g.b - g.x ? 330 : -330), 10); return out; }   // (all three in one heap: one steps back)
      if (!same) { if (Math.abs(d) > 28) go(g.x, 6); if (human && Math.abs(d) < 200 && Math.abs(nd) > 260) cpuSay(p, 'Close in!', 2); return out; }
      const front = Math.abs(d) < Math.abs(nd) || (Math.abs(d) === Math.abs(nd) && p.id === 0), s = Math.sign(d); if (front) { go(g.x, 10); if (human) cpuSay(p, 'I chase, you wait there!', 6); } else { const back = g.x - s * 330; go(clamp(back, g.a - 40, g.b), 40); }
      return out;
    },
  });
})();
