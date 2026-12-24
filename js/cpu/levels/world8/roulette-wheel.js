
/* Pip & Bo - Computer partner: roulette wheel. */
'use strict';

(() => {
  /* Roulette Wheel is head-to-head: the computer plays against you, with the eight ways of a keyboard and the leap.
     - The ball rolls: it keeps out of the ball's line, and leaps over the ball when it is too late to step aside (easy is
       often late or forgets the leap).
     - A prize lies on the wheel: it fetches it when it is about as near as you are and the ball is not in between.
     - A colour is called: after a moment it runs to the nearest lit plate (round the hub, the bumpers and the holes) and
       leaps the last bit when the time is almost up. With time to spare and you beside it, it leaps at you, best of all
       when that throws you off the lit plates.
     - The plates are down: it stays off the edges and tries to push you over yours; it also meets your leap with its own.
     It sees only what a person sees, a little late. The level never pauses itself, so it keeps playing when you walk away. */
  const SK = (s, easy = 0) => { const e = clamp((0.6 - s) / 0.25, 0, 1) + easy * 0.8; return { // (e: on Easy it notices a call later still, forgets more leaps and seldom comes for you; easy: and it takes it easier while it is ahead or one round from winning)
    react: 0.16 + 0.62 * (1 - s) * (1.3 - 0.3 * s) + 0.3 * e,   // seconds until it notices a call
    lag: 0.12 + 0.2 * (1 - s), ball: s >= 0.9 ? 0.97 : Math.max(0.1, 0.4 + 0.5 * s - 0.2 * e),   // how surely it leaps over the ball
    rate: (0.7 + 5 * s * s) * Math.max(0.1, 1 - 0.6 * e), range: 88 + 24 * s, aim: 46 * (1 - s), nap: 0.5 * (1 - s) + 0.35 * e, wild: 0.35 * (1 - s), brave: s,
  }; };
  const T0 = () => MODES.roulette.test, W8 = Array.from({ length: 8 }, (_, i) => [Math.round(Math.cos(i * Math.PI / 4)), Math.round(Math.sin(i * Math.PI / 4))]).map(([x, y]) => { const l = Math.hypot(x, y); return [x / l, y / l]; });
  const keys = (out, d) => { out.right = d[0] > 0.3; out.left = d[0] < -0.3; out.down = d[1] > 0.3; out.up = d[1] < -0.3; };
  // is there floor at (x, y) in t seconds, and nothing in the way?
  function floor(st, x, y, t) {
    const r = Math.hypot(x, y), R = T0().ROUL; if (r > R.R - 8) return false; const w = -st.w[r < R.mid ? 0 : 1] * t, c = Math.cos(w), s = Math.sin(w); const q = T0().at(x * c - y * s, x * s + y * c); if (!T0().solid(q)) return false; if (st.phase === 'set' && st.lock - st.pt < t && !st.lit.includes(q)) return false; return true;
  }
  // the best of the eight ways to (gx, gy); pen = extra cost of a spot
  function way(st, me, gx, gy, pen) {
    const R = T0().ROUL, gd = Math.hypot(gx - me.X, gy - me.Y); if (gd < 9) return null; let tx = gx, ty = gy; const L = [{ X: 0, Y: 0, r: R.hub + 26 }, ...st.props.map(q => ({ X: q.X, Y: q.Y, r: q.r + 25 }))]; let bt = 1e9;
    for (const c of L) { const ex = (gx - me.X) / gd, ey = (gy - me.Y) / gd, t = (c.X - me.X) * ex + (c.Y - me.Y) * ey; if (t < 0 || t > gd || t > bt) continue; const px = me.X + ex * t - c.X, py = me.Y + ey * t - c.Y, d = Math.hypot(px, py); if (d >= c.r || Math.hypot(gx - c.X, gy - c.Y) < c.r) continue; bt = t; const nx = d < 1 ? -ey : px / d, ny = d < 1 ? ex : py / d; tx = c.X + nx * (c.r + 14); ty = c.Y + ny * (c.r + 14); }
    const d = Math.hypot(tx - me.X, ty - me.Y) || 1; let best = null, bs = -1e9; for (const w of W8) { let s = (w[0] * (tx - me.X) + w[1] * (ty - me.Y)) / d; for (const l of [16, 34, 56]) { const x = me.X + w[0] * Math.min(l, d + 8), y = me.Y + w[1] * Math.min(l, d + 8); if (!floor(st, x, y, l / 240)) s -= l < 20 ? 2.4 : l < 40 ? 1.3 : 0.5; if (pen) s -= pen(x, y); } if (s > bs) { bs = s; best = w; } } return bs > -0.9 ? best : null;
  }
  cpuBrain('roulette', {
    noIdleStop: true,
    bubblePos(p) { const s = G.mst && G.mst.pl && G.mst.pl[p.id]; if (!s) return { x: cpuCx(p), y: p.y }; const c = MODES.roulette.test.ROUL; return { x: c.X + s.X, y: c.Y + s.Y * c.k - s.Z - 44 }; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.pl || !st.P) return out; if (info.frozen) { S.nap = 0.1 + (1 - info.skill) * 0.3; return out; } if (S.nap > 0) { S.nap -= dt; return out; }
      const won = G.match.wins, sk = SK(info.skill, info.skill < 0.5 ? Math.max(0, won[p.id] - won[o.id], won[p.id] - 1) : 0), P = st.P, me = st.pl[p.id], ov = st.pl[o.id], R = T0().ROUL; const ox = cpuLag(S, 'ox', ov.X, sk.lag), oy = cpuLag(S, 'oy', ov.Y, sk.lag), ost = cpuLag(S, 'ost', ov.st, sk.lag), phase = cpuLag(S, 'ph', st.phase + st.spin, sk.react).replace(/\d+/, '') || st.phase;
      if (me.st === 'hang') { out[p.id ? 'left' : 'right'] = true; return out; } if (me.st !== 'run') { S.ball = null; return out; }
      if (cpuChance(sk.nap, dt)) { S.nap = 0.15 + Math.random() * 0.35; return out; } if ((S.nT = (S.nT || 0) - dt) <= 0) { S.nT = 0.7 + Math.random(); S.nx = (Math.random() * 2 - 1) * sk.aim; S.ny = (Math.random() * 2 - 1) * sk.aim; }
      const dox = ox - me.X, doy = oy - me.Y, od = Math.hypot(dox, doy) || 1, there = !T0().out(ov) && ov.st !== 'float' && ov.ghost <= 0, balls = st.balls.filter(b => b.st === 'floor');
      // the ball: its line, and whether it gets here
      const pen = (x, y) => { let s = 0; for (const b of balls) { const v = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / v, uy = b.vy / v, a = (x - b.X) * ux + (y - b.Y) * uy, c = Math.abs(-(x - b.X) * uy + (y - b.Y) * ux), r = b.r + P.r + 14; if (a > -30 && a < 330 && c < r) s += (1 - c / r) * (1.7 - a / 260); } return s; };
      for (const b of balls) {
        const v = Math.hypot(b.vx, b.vy) || 1, a = ((me.X - b.X) * b.vx + (me.Y - b.Y) * b.vy) / v, c = Math.abs(-(me.X - b.X) * b.vy + (me.Y - b.Y) * b.vx) / v, eta = (a - b.r - P.r) / (v + 40); if (a < 0 || c > b.r + P.r - 2) continue;
        if (eta < 0.13) { const id = b.i + ':' + b.at + ':' + Math.round(b.vx); if (S.ball !== id) { S.ball = id; S.jump = Math.random() < sk.ball; } if (S.jump && me.cd <= 0) { keys(out, W8.reduce((m, w) => (w[0] * -b.vx + w[1] * -b.vy > m[0] * -b.vx + m[1] * -b.vy ? w : m), W8[0])); out.act = 'tap'; return out; } }
      }
      const lit = st.phase === 'set' && phase === 'set', left = st.lock - st.pt, on = T0().at(me.X, me.Y), safe = !st.lit.length || st.lit.includes(on); let goal = null, gapLeap = false;
      if (lit || (st.phase === 'hole' && !safe)) {
        const n = T0().near(me.X, me.Y, 34, q => st.lit.includes(q)); if (n) { goal = [n.X, n.Y]; const c = T0().centre(n.q), k = safe ? 0.55 : 0.3; goal = [n.X + (c[0] - n.X) * k + S.nx * 0.5, n.Y + (c[1] - n.Y) * k + S.ny * 0.5]; const w = st.w[n.q.ring] * Math.min(0.5, n.d / 260), X = goal[0]; goal[0] = X * Math.cos(w) - goal[1] * Math.sin(w); goal[1] = X * Math.sin(w) + goal[1] * Math.cos(w); }
        // the last bit in one leap
        const e = T0().near(me.X, me.Y, 12, q => st.lit.includes(q)); if (!safe && e && me.cd <= 0 && e.d > 60 && e.d < 175 && (left < 0.55 || e.d > left * 238) && Math.random() < 0.25 + 0.75 * sk.brave) { const dx = e.X - me.X, dy = e.Y - me.Y; const w = W8.reduce((m, q) => (q[0] * dx + q[1] * dy > m[0] * dx + m[1] * dy ? q : m), W8[0]); if ((w[0] * dx + w[1] * dy) / e.d > 0.9) { keys(out, w); out.act = 'tap'; return out; } }
      }
      // leap at the other one: on the island, or when it helps
      if (there && me.cd <= 0 && od < sk.range && (st.phase === 'set' ? (safe && lit) || left > 1.5 : st.phase === 'hole' ? safe : balls.length === 0 || info.skill > 0.6)) {
        const ux = dox / od, uy = doy / od, on2 = T0().at(ox + ux * 90, oy + uy * 90), throws = st.phase === 'hole' || st.phase === 'set' ? !T0().solid(on2) || !st.lit.includes(on2) : false, stay = floor(st, ox - ux * 30, oy - uy * 30, 0.35);
        const want = ost === 'hang' ? 9 : ost === 'leap' ? 1.5 : throws ? sk.rate : st.phase === 'set' && left < 1.2 ? sk.rate * 0.5 : sk.rate * 0.22; if (stay && cpuChance(want, dt)) { keys(out, W8.reduce((m, w) => (w[0] * ux + w[1] * uy > m[0] * ux + m[1] * uy ? w : m), W8[0])); out.act = 'tap'; return out; }
      }
      if (there && od < 150 && od > sk.range && cpuChance(sk.wild, dt)) out.act = 'tap';
      const q = st.prize; if (!goal && q && q.z < 120 && st.phase !== 'hole' && !(me[q.kind] > 0)) { const d = Math.hypot(q.X - me.X, q.Y - me.Y), d2 = Math.hypot(q.X - ox, q.Y - oy); if (!there || d < d2 + 70 + 60 * info.skill) goal = [q.X, q.Y]; }
      if (!goal && st.phase === 'hole' && safe && st.lit.length) { // stand on the far side of the island's middle, so a bump sends the other one over
        const c = T0().centre(st.lit.includes(on) ? on : st.lit[0]); goal = there && od < 260 && sk.brave > 0.4 && st.lit.includes(T0().at(ox, oy)) ? [c[0] * 0.5 + (ox - dox / od * 74) * 0.5, c[1] * 0.5 + (oy - doy / od * 74) * 0.5] : [c[0] + S.nx * 0.5, c[1] + S.ny * 0.5]; }
      if (!goal && !lit) { // between things: about the middle of the ring, not beside the hub
        const r = Math.hypot(me.X, me.Y) || 1; const a = Math.atan2(me.Y, me.X) + (p.id ? 0.25 : -0.25); goal = balls.length || r < 150 || r > 330 ? [Math.cos(a) * 225 + S.nx, Math.sin(a) * 225 + S.ny] : null; }
      if (!goal) return out; const w = way(st, me, goal[0], goal[1], balls.length ? pen : null); if (w) { keys(out, w); // over a gap that has to be crossed
        if (st.phase !== 'hole' && me.cd <= 0) { const ahead = floor(st, me.X + w[0] * 30, me.Y + w[1] * 30, 0.1), far = floor(st, me.X + w[0] * 135, me.Y + w[1] * 135, 0.3); gapLeap = !ahead && far; if (gapLeap) out.act = 'tap'; } }
      else if (lit && me.cd <= 0 && !safe) { const dx = goal[0] - me.X, dy = goal[1] - me.Y; keys(out, W8.reduce((m, q2) => (q2[0] * dx + q2[1] * dy > m[0] * dx + m[1] * dy ? q2 : m), W8[0])); out.act = 'tap'; }
      if (lit && !safe && info.t !== undefined && !st.said && cpuFor(S, 'idle', ov.vx === 0 && ov.vy === 0, dt) > 1.6 && !st.lit.includes(T0().at(ox, oy))) { st.said = true; cpuSay(p, 'Over here, quick!'); }
      return out;
    },
  });
})();
