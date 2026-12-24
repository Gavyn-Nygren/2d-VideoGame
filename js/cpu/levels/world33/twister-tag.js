/* Pip & Bo - Computer opponent brain for 33-4 Twister Tag (mode 'twistertag'). */
'use strict';

(() => {
  /* 33-4 Twister Tag (MODES.twistertag): the computer is a twister too, reading MODES.twistertag.plan(st, id). It makes a
     new choice every reaction time (Easy 0.75 s, Normal 0.34 s, Hard 0.12 s, a little random) and steers there; Easy also
     drifts off somewhere for a second or two now and then:
     FLEE    the other one can swallow it and is near: away from it, along the storm's edge rather than into it, and out of
             its grip with a dash (Easy often forgets the dash)
     HUNT    it can swallow the other one: right at it (Hard aims ahead and comes from the middle, so it gets pinned; Easy
             only when it is near, and it loses interest after a few seconds)
     GROW    otherwise: the best thing for its weight and distance, counting what stands round it and the crops; not what
             the other one reaches first (Hard), not something too heavy (Easy tries anyway)
     THROW   lined up and close with something worth throwing, or a ram when nearly level (Easy seldom does)
     Every place's trouble: out of the lightning ring, off the track as the train comes (but at the wagons from F2 on), round
     the big wheel until it is an F4, towards a fuel pump when the other one is close in size.
     Versus brains use the Opponent setting (info.skill). */
  const Q = (a, b, u) => a + (b - a) * u;
  cpuBrain('twistertag', {
    reset(S) { S.t = 0; S.dx = 0; S.dy = 0; S.fire = false; S.goal = null; S.hold = 0; S.drift = 0; S.since = S.shun = null; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.tw || info.frozen) return out;
      const sk = info.skill, easy = sk < 0.5, hard = sk > 0.9, pl = MODES.twistertag.plan(st, p.id), A = pl.me; if (A.eaten || st.end) return out;
      S.t -= dt; S.hold -= dt; if (S.t <= 0) { S.t = (easy ? 0.75 : hard ? 0.12 : 0.34) * (0.8 + Math.random() * 0.4); decide(S, pl, easy, hard); }
      if (S.dx > 0.36) out.right = true; else if (S.dx < -0.36) out.left = true; if (S.dy > 0.36) out.down = true; else if (S.dy < -0.36) out.up = true;
      if (S.fire) { out.act = 'tap'; S.fire = false; } return out;
    },
  });
  function decide(S, pl, easy, hard) {
    const A = pl.me, B = pl.them, Bd = pl.bounds, st = pl.st, mx = (Bd.x0 + Bd.x1) / 2, my = (Bd.y0 + Bd.y1) / 2; let gx = 0, gy = 0;
    const to = (x, y, w) => { const dx = x - A.x, dy = (y - A.y) * 1.2, d = Math.hypot(dx, dy) || 1; gx += dx / d * w; gy += dy / d * w; }, off = (x, y, w) => { const dx = A.x - x, dy = (A.y - y) * 1.2, d = Math.hypot(dx, dy) || 1; gx += dx / d * w; gy += dy / d * w; };
    // Easy forgets what it was doing for a moment
    // (and while it leads it spins on the spot now and then, so that somebody new to it catches up)
    const lead = easy && G.match.wins[A.id] > G.match.wins[B.id]; if (lead && S.drift > 0 && !pl.threat) { S.drift -= 0.75; S.dx = S.dy = 0; return; }
    if (easy && (S.drift -= 0.75) < (lead ? -1.5 : -2.8)) { S.drift = 1.4 + Math.random(); S.wx = Q(Bd.x0, Bd.x1, Math.random()); S.wy = Q(Bd.y0, Bd.y1, Math.random()); }
    if (easy && S.drift > 0) to(S.wx, S.wy, 0.8);
    else if (pl.threat && pl.dist < (easy ? 260 : 460) + B.r) {
      off(B.x, B.y, 1.5); // slide along the edge instead of stopping in a corner
      const side = Math.sign((mx - A.x) * -(A.y - B.y) + (my - A.y) * (A.x - B.x)) || 1; gx += -(A.y - B.y) / (pl.dist || 1) * side * 0.7; gy += (A.x - B.x) / (pl.dist || 1) * side * 0.7; to(mx, my, pl.dist < 200 ? 0.15 : 0.5);
      if (pl.ready && pl.dist < B.r + (hard ? 95 : 70) && Math.random() < (easy ? 0.35 : 0.95)) S.fire = 'run';
    } else if (pl.prey && !(easy && (pl.dist > 420 + B.r || (S.bored = (S.bored || 0) + 1) % 7 > 3))) {
      const k = hard ? Math.min(0.6, pl.dist / 500) : 0.15, tx = B.x + B.vx * k, ty = B.y + B.vy * k; if (hard && pl.dist > 240) to(Q(tx, mx, 0.18), Q(ty, my, 0.18), 1.4); else to(tx, ty, 1.4);
      if (pl.ready && pl.dist > B.r + A.r + 40 && pl.dist < 330 && pl.aimed && Math.random() < (easy ? 0.1 : 0.45)) S.fire = 'at';
    } else {
      // what is worth going to: its weight, and what else stands near it
      let best = null, bs = 0; const g = S.goal; const ok = o => (o.st === 'stand' || o.st === 'fly') && (pl.KIND[o.k].need <= A.g || easy && Math.random() < 0.1);
      // (what it can't get at, at the storm's edge say, it leaves alone for a while and looks for something else)
      if (g && S.since !== g) { S.since = g; S.at = st.clock; } else if (g && st.clock - S.at > (easy ? 5 : 3.5)) { S.shun = g; S.shunTill = st.clock + 6; S.goal = null; }
      const can = pl.items.filter(o => ok(o) && !(o === S.shun && st.clock < S.shunTill)); if (S.hold <= 0 || !S.goal || !can.includes(g)) {
        for (const o of can) {
          const d = Math.hypot(o.x - A.x, (o.y - A.y) * 1.3); if (o.x < Bd.x0 + 10 || o.x > Bd.x1 - 10 || o.y < Bd.y0 - 20 || o.y > Bd.y1 + 20) continue; let v = o.m * (o.run ? 0.6 : 1); if (!easy) for (const q of can) if (q !== o && Math.abs(q.x - o.x) < 110 && Math.abs(q.y - o.y) < 80) v += q.m * 0.35;
          if (pl.KIND[o.k].fuel && A.fire <= 0) v += B.g >= A.g - 1 ? 7 : 2; let s = v / (d + (easy ? 60 : hard ? 100 : 130)); const dB = Math.hypot(o.x - B.x, (o.y - B.y) * 1.3); if (!easy && dB < d * (hard ? 0.95 : 0.6)) s *= 0.35; if (!easy && B.g > A.g && dB < B.pull + 130) s *= hard ? 0.15 : 0.4; if (easy) s *= 0.5 + Math.random(); if (s > bs) { bs = s; best = o; } }
        S.goal = best; S.hold = hard ? 0.5 : 1.1;
      }
      let c = null, cd = 1e9; if (A.g < 2) for (const q of pl.crops) { const X = Math.max(q.x0, Math.min(A.x, q.x0 + q.cols * 30)), Y = Math.max(q.y0, Math.min(A.y, q.y0 + q.rows * 20)), d = Math.hypot(X - A.x, Y - A.y); if (d < cd && q.cut.some(v => !v)) { cd = d; c = [X, Y]; } }
      if (S.goal) to(S.goal.x, S.goal.y, 1); else if (c) to(c[0], c[1], 1); else to(mx, my, 0.8);
      if (B.g > A.g && pl.dist < B.pull + 150) off(B.x, B.y, 0.8);
      // a throw at someone close, or a ram when it is level
      const big = A.held.reduce((a, o) => Math.max(a, o.m), 0); if (pl.ready && pl.dist < 480 && (A.held.length > 2 && big < A.m * 0.4 || pl.dist < A.r + B.r + 90)) { const t = pl.dist / 1050 + 0.1, a = Math.atan2(B.y + B.vy * t - A.y, B.x + B.vx * t - A.x), q = Math.round(a / (Math.PI / 4)) * (Math.PI / 4), e = Math.abs(Math.atan2(Math.sin(a - q), Math.cos(a - q)));
        if (e < (hard ? 0.36 : 0.26) && Math.random() < (easy ? 0.12 : hard ? 0.75 : 0.45)) { if (Math.abs(A.fx - Math.cos(q)) < 0.25 && Math.abs(A.fy - Math.sin(q)) < 0.25) S.fire = 'at'; else { gx = Math.cos(q) * 3; gy = Math.sin(q) * 3; } } }
    }
    // ---------- the place's own trouble
    if (st.zap) for (const q of st.zap.list) if (!q.done && (!easy || q.t < 0.5)) { const d = Math.hypot(q.x - A.x, (q.y - A.y) * 1.3), n = 86 + A.r * 0.5; if (d < n) off(q.x + (d < 4 ? 5 : 0), q.y, 3.2 * (1.3 - d / n)); }
    const T = st.train; if (T) { const y = 666, dy = A.y - y; if (T.warn > 0 || A.g < 2) { if (Math.abs(dy) < 110 + A.r * 0.5) gy += (dy < 0 ? -1 : 1) * (easy ? 1.1 : 2.4); } else { const past = (T.x - A.x) * T.d > 230, w = T.w.findIndex(q => q.on); if (!past && Math.abs(dy) < 100 + A.r * 0.5 && (T.x - A.x) * T.d > -520) gy += (dy < 0 ? -1 : 1) * 2.4; else if (past && w >= 0 && Math.abs(dy) < 420) { gy += Math.sign(y - A.y) * 1.6; gx += T.d * 0.4; } } }
    else if (st.trains && st.trains.length && st.trains[0] - st.t < 0.4 && Math.abs(A.y - 666) < 100) gy += A.y < 666 ? -2 : 2;
    const w = st.big; if (w && w.on && !w.gone) { const dx = A.x - w.x, dy = A.y - w.y, d = Math.hypot(dx, dy * 1.3); if (A.g >= 4) to(w.x + w.vx * 0.3, w.y, 1.8); else if (d < 330 && (dx * w.vx > 0 || d < 150)) gy += (dy < 0 ? -1 : 1) * (easy ? 1 : 2.4) * (1.2 - d / 330); }
    // inside the edges
    const m = 90; if (A.x < Bd.x0 + m) gx += (Bd.x0 + m - A.x) / 34; if (A.x > Bd.x1 - m) gx -= (A.x - Bd.x1 + m) / 34; if (A.y < Bd.y0 + 50) gy += (Bd.y0 + 50 - A.y) / 24; if (A.y > Bd.y1 - 50) gy -= (A.y - Bd.y1 + 50) / 24;
    const n = Math.hypot(gx, gy); if (n < 0.05) { S.dx = S.dy = 0; return; }
    // turning right round takes a second thought, or it dithers between two things it wants (running away doesn't)
    if (!pl.threat && S.fire === false && S.dx * gx + S.dy * gy < 0 && Math.hypot(S.dx, S.dy) > 0.5 && (S.back = (S.back || 0) + 1) < 2) return; S.back = 0;
    S.dx = gx / n; S.dy = gy / n;
  }
})();
