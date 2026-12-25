/* Pip & Bo - Computer partner brain for 26-2 Clown Car Getaway (mode 'clowncar'). */
'use strict';

/* Pip's seat: full gas, a hop just before a crate, a gap between two roofs or a rolling pin, the horn for whoever stands in
   the way and for the wiper, and a soft stop right under the bell of a shut gate.
   Bo's seat: leans to where the next clown or pie comes down, ducks in time for whatever hangs low, winds up the spring so
   the top of the jump meets a clown on a balcony or the bell, and throws a pie whenever the baker can see it coming.
   It reads the road, the tower and everything in the air (G.mst). Never the other player's keys. Alone it can't get past a
   gate: Bo can't drive there and Pip can't ring the bell. So it never goes to sleep either: Bo may have nothing to press for half a
   minute, and a car that stops in the middle of the road would only be a riddle. */
(() => {
  const M = () => MODES.clowncar;
  function drive(S, st, p, out, info) {
    const D = st.D, c = st.c, v = Math.max(60, D.vx), m = M(); if (st.splats.length && D.honk <= 0 && cpuChance(1.1, info.dt || 1 / 120)) out.act = 'tap';
    if (st.R) { out.right = true; for (const q of st.R.pins) { const d = Math.atan2(Math.sin(st.R.phi - q.a), Math.cos(st.R.phi - q.a)), w = D.vx * 1.45 / 560 + 0.42; if (d > 0.08 && d / w < 0.3 && !q.imm) out.jump = 'tap'; } return; }
    const gate = m.ahead(st, ['gate'], 900); if (gate) { const d = gate.bx - CC.seatX - D.x, want = d > 0 ? Math.min(CC.gas, Math.sqrt(1300 * d)) : 0; if (d > 10) { if (D.vx < want - 14) out.right = true; else if (D.vx > want + 24) out.left = true; } else if (D.vx > 6 || d < -16) out.left = true; return; }
    out.right = true; if (D.honk <= 0 && m.ahead(st, ['duck', 'cow', 'elephant'], 470)) out.act = 'tap'; if (!D.on) return;
    const t = m.ahead(st, ['crate'], 500); if (t && (t.x - 66 - D.x) / v < 0.2) out.jump = 'tap'; for (const g of c.gaps) if (g !== c.gaps[c.gaps.length - 1] && g !== c.gaps[0] && g[0] > D.x && g[0] - D.x < v * 0.1 + 24) out.jump = 'tap';
  }
  function ride(S, st, p, out, info) {
    const D = st.D, W0 = st.W, m = M(), F = m.frame(st), [bx] = W0.at, K = st.K, v = Math.max(1, D.vx), n = W0.n; let tx = null, soon = 9;
    for (const q of st.cl) if (q.s === 'leap' && q.T - q.t < soon) { soon = q.T - q.t; tx = F.x + q.off; } for (const q of st.pies) if (q.who === 'bo' && q.T - q.t < soon - 0.25) { soon = q.T - q.t; tx = F.x + q.off; }
    if (tx !== null) { const d = tx - bx; if (d > 9) out.right = true; else if (d < -9) out.left = true; }
    if (W0.bags && W0.dizzy <= 0 && K.cream <= 0 && (st.R || K.on && !K.below && Math.abs(K.x - D.x) < 900) && cpuChance(2.2, info.dt || 1 / 120)) out.act = 'tap';
    if (st.R) { const a = Math.atan2(Math.sin(st.R.phi - 2.25), Math.cos(st.R.phi - 2.25)), w = v * 1.45 / 560; if (a > -0.02 && a / w < 0.45 && n > 2) out.down = true; return; }
    const low = m.low(st); if (low && (low.x - F.x) / v < 0.42 && low.x > F.x - 8 && (n > 2 || W0.pop)) { out.down = true; return; }
    const gate = m.ahead(st, ['gate'], 420); if (gate) { if (W0.pop) { const d = gate.bx - bx; out.right = d > 6; out.left = d < -6; } else if (Math.abs(gate.bx - bx) < 46 && Math.abs(D.vx) < 90) out.down = W0.hold < 0.44; return; }
    const b = m.ahead(st, ['balcony'], 900); if (b && !W0.pop && soon > 0.7) { const dh = W0.top[1] - b.y; if (dh > 24 && dh < 190) { const v0 = clamp(Math.sqrt(2500 * Math.min(150, dh)), 320, 625), hold = (v0 - 300) / 330 * 0.45, rise = Math.sqrt(v0 * v0 + 2500 * n * CC.H * 0.7) / 1250 * 0.92, T1 = (b.x - F.x) / v; if (T1 < hold + rise && T1 > rise) out.down = true; } }
  }
  cpuBrain('clowncar', {
    noIdleStop: true,
    think(S, p, o, dt, info) {
      const out = {}, st = G.mst; if (!st.D || st.bow || st.fall) return out; info.dt = dt; (p.id === 0 ? drive : ride)(S, st, p, out, info);
      if (!info.partnerCpu) { const gate = !st.R && M().ahead(st, ['gate'], 260); if (p.id === 0 && gate && Math.abs(st.D.vx) < 20) cpuSay(p, 'Ring the bell!', 1.6); if (p.id === 1 && st.D.vx < 20 && !gate && st.t > 3) cpuSay(p, 'Drive!', 1.4); }
      return out;
    },
  });
})();
