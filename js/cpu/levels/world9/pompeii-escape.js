/* Pip & Bo - Computer partner: 9-1 Pompeii Escape (js/levels/world9/pompeii-escape.js). It runs, jumps and bounces along
   with you, stops for you where two are needed, and at a crane takes the job you leave: hold the winch and it rides,
   step on the deck and it winds. */
'use strict';

(() => {
  const N = q => cpuCx(q) / T, tap = p => !CPU.last[p.id].jump, solid = (c, r) => '#%'.includes(tile(c, r)), floor = (c, r) => '#%='.includes(tile(c, r));

  // to the right: over whatever is in the way, off the last bit of every edge
  function run(p, out) {
    out.right = true; if (!p.grounded) { out.jump = p.vy < 0 && p.vy > -700; return out; }
    const row = Math.round(cpuFeet(p) / T) - 1, a = Math.floor((p.x + p.w + 15) / T), edge = Math.floor((p.x + p.w + 5) / T);
    let hole = true; for (let r = row + 1; r <= row + 3; r++) if (floor(edge, r)) hole = false;
    for (const m of Movers.list) if (!m.off && p.x + p.w + 6 > m.x && p.x < m.x + m.w && Math.abs(m.y - cpuFeet(p)) < 70) hole = false;
    if (solid(a, row) || hole) out.jump = tap(p);
    return out;
  }
  function stand(p, x, out, tol = 5) { cpuSteer(out, p, x * T, tol); const row = Math.round(cpuFeet(p) / T) - 1, d = out.right ? 1 : out.left ? -1 : 0; 
    if (p.grounded && d) { const c = Math.floor((cpuCx(p) + d * 24) / T), e = Math.floor((cpuCx(p) + d * 14) / T); if (solid(c, row) || ![1, 2, 3].some(k => floor(e, row + k))) out.jump = tap(p); }
    if (!p.grounded) out.jump = p.vy < 0; return out; }

  // a crane. over = q is up on the wall
  function crane(st, p, o, k, info, dt) {
    const q = k.q, out = {}, up = z => z.alive && cpuFeet(z) < q.y1 + 100 && z.x > q.x + PMP.deck - 8, lo = q.lo / T, hi = q.hi / T, mid = (q.x + PMP.deck / 2) / T, m = k.m, rides = m.on[o.id] || MODES.pompeii.over(k, o);
    if (up(p)) { // up here: wind the other one up
      if (up(o)) return null;
      if (cpuFor(st, 'top', Math.abs(N(p) - hi) < 0.5 && !m.on[o.id], dt) > 1.2) cpuSay(p, 'Hop on, I’ll wind you up!', 2);
      stand(p, hi, out, 7); if (Math.abs(N(p) - hi) < 0.8) out.act = rides; return out;
    }
    const ride = () => {
      if (MODES.pompeii.over(k, p)) { if (m.y <= q.y1 + 4) out.right = true; else cpuSteer(out, p, mid * T, 8); return out; } // (a hop on the deck: down onto it again, or off at the top)
      if (m.on[p.id]) { if (m.y <= q.y1 + 4) { out.right = true; return out; } cpuSteer(out, p, mid * T, 8); if (k.by < 0 && cpuFor(st, 'ride', true, dt) > 2) cpuSay(p, 'Hold the winch!', 2); return out; }
      cpuFor(st, 'ride', false, dt); if (m.y < q.y0 - 34) return stand(p, (q.x - 34) / T, out, 8);
      cpuSteer(out, p, mid * T, 8); if (p.grounded && Math.abs(cpuFeet(p) - m.y) > 3 && Math.abs(N(p) - mid) < 2) out.jump = tap(p); if (!p.grounded) out.jump = p.vy < 0; return out;
    };
    if (up(o)) return ride();
    // both down here: who holds the winch or stays by it winds, and this one rides; who steps on the deck rides
    const at = cpuFor(st, 'oW', o.alive && Math.abs(N(o) - lo) < 1.6 && !m.on[o.id], dt); if (at > 0.2 && o.input.act || at > 2.2) st.ride = 1; if (m.on[o.id] && m.y > q.y0 - 40) st.ride = 0;
    if (info.partnerCpu ? !m.on[o.id] && info.first : st.ride) { if (!m.on[p.id] && at > 2) cpuSay(p, 'I’ll ride, you hold the winch!', 2.2); return ride(); }
    stand(p, lo, out, 7); const near = Math.abs(N(p) - lo) < 0.9; if (near) out.act = rides;
    if (cpuFor(st, 'low', near && !m.on[o.id], dt) > 1.4) cpuSay(p, 'Get on, I’ll wind!', 2.2);
    return out;
  }

  cpuBrain('pompeii', {
    noIdleStop: true, // (the person may have to stand still for long while it turns a winch)
    think(st, p, o, dt, info) {
      if (!p.alive) return {};
      const M = G.mst, x = N(p), ox = o.alive ? N(o) : st.ox === undefined ? x : st.ox, out = {}; st.ox = ox; const safe = p.x - M.cloud > 520;
      if (M.fly[p.id] > 0) return out;
      if (x > 40 && x < 70 && ox < 60) { const c = crane(st, p, o, M.cranes[0], info, dt); if (c) return c; } else if (x < 170) st.ride = 0;
      if (x > 172.5 && x < 200 && ox < 189 && !M.run) { const c = crane(st, p, o, M.cranes[1], info, dt); if (c) return c; }
      if (x < 143 && x > 131 && M.drums[0].ph === 'up') { if (x < 141.5) return run(p, out); out.right = true; if (ox < 141 && cpuFor(st, 'col', true, dt) > 1.5) cpuSay(p, 'Help me push!', 2); return out; }
      if (x < 143.6 && x > 131 && M.drums.some(d => d.ph === 'fall')) return p.x + p.w > 142 * T ? { left: true } : {};
      if (x > 412.5) { // aboard: the rope nobody has
        const mine = info.partnerCpu ? (info.first ? 0 : 1) : Math.abs(ox - (M.ship.x + 3 * T) / T) < 4 ? 1 : 0, j = M.cut[mine] < 1 ? mine : 1 - mine, rx = MODES.pompeii.ropeX(M, j) / T;
        if (M.away || M.cut[j] >= 1) return out; stand(p, rx, out, 9); if (Math.abs(x - rx) < 1) out.act = true; return out;
      }
      const R = M.raft; if (x > 268.6 && x < 401 && (R.on[p.id] || R.ride[p.id])) { // on the raft: near the front, hop the beams; at a dam to the back
        if (R.x > 392.4 * T) return run(p, out);
        const row = Math.round((R.y + 4) / T) - 1; if (!p.grounded) { out.jump = p.vy < 0; cpuSteer(out, p, R.x + R.w * 0.45, 26); return out; }
        const back = R.wait || M.back; stand(p, (R.x + R.w * (back ? 0.2 + p.id * 0.1 : p.id ? 0.4 : 0.62)) / T, out, 8); out.jump = false; if (R.wait && R.on[p.id] && !R.on[o.id] && o.alive) cpuSay(p, 'Come to the back!', 2); else if (R.wait && cpuFor(st, 'dam', !R.hop, dt) > 1.5) cpuSay(p, 'Both to the back!', 2);
        for (let d = 1; d <= 2; d++) if (solid(Math.floor((p.x + p.w) / T) + d, row)) out.jump = tap(p); return out;
      }
      // the four columns: they sink, so do not dawdle; and never far ahead of the other one
      if (x > 262 && x < 268 && !(R.x > 270 * T)) return R.on[o.id] || ox > 256 ? run(p, out) : out;
      if (x - ox > 9 && safe && !(M.run && x > 188 && x < 400) && !(x > 100 && x < 114) && !(x > 142 && x < 173) && p.grounded) { if (cpuFor(st, 'wait', true, dt) > 2) cpuSay(p, 'This way!', 2); return out; }
      cpuFor(st, 'wait', false, dt);
      return run(p, out);
    },
  });
})();
