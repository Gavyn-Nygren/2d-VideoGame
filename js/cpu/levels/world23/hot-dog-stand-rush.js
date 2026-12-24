/* Pip & Bo - Computer partner brain for 23-3 Hot Dog Stand Rush. */
'use strict';

(() => {
  /* 23-3 Hot Dog Stand Rush: grab the nearest golden sausage, then take it to somebody who wants this sauce: run until a
     throw would reach them, facing them. If only people who want both are left (or nobody wants this one), face the
     partner and pass. Shoo raccoons that are close. In the power cut stomp the pedal whose turn it is. On the giant
     bottles: paint the nearest gap in the own stripe, wash off raccoons, and squirt the king from above. */
  cpuBrain('hotdog', {
    reset(S) { S.hold = 0; S.cd = 0.3; S.q = null; S.dir = 1; S.w = 0; S.lazy = 0; S.both = 0; },
    // on the wagon it stops for a moment before it turns round: always to the nearest sausage, that would be a tremble
    think(S, p, o, dt, info) {
      const out = this.plan(S, p, o, dt, info), st = info.mst; if (!st || !st.e || st.e[p.id].bot) return out; const d = (out.right ? 1 : 0) - (out.left ? 1 : 0); S.tdT = (S.tdT || 0) + dt; if (d && d === -S.td && S.tdT < 0.26) { delete out.left; delete out.right; } else if (d) { S.td = d; S.tdT = 0; } return out;
    },
    plan(S, p, o, dt, info) {
      const out = {}, st = info.mst, F = HDS; if (!st || !st.e || info.intro) return out; const e = st.e[p.id], n = st.e[1 - p.id], human = !info.partnerCpu; S.hold = Math.max(0, S.hold - dt); S.cd = Math.max(0, S.cd - dt); if (S.hold > 0) out.jump = true;
      const tap = (c = 0.22) => { if (S.cd <= 0) { out.act = 'tap'; S.cd = c; } }, jump = (t = 0.3) => { if (e.on && S.hold <= 0) { S.hold = t; out.jump = true; } }, go = (tx, m = 10) => { const d = tx - e.x; if (Math.abs(d) < m) return 0; out[d > 0 ? 'right' : 'left'] = true; return Math.sign(d); };
      if (e.fly) return out;
      if (e.bot) {
        const B = e.bot, T = F.top(), k = p.id ? 'y' : 'r', fly = (x, y, m = 16) => { const d = x - B.x - B.vx * 0.16; if (Math.abs(d) > m) out[d > 0 ? 'right' : 'left'] = true; if (B.y + B.vy * 0.2 > y) out.jump = true; return Math.abs(x - B.x) < 46; }; const K = st.king;
        if (st.phase === 'win') return out; if (K) { if (K.done) return out; const full = K.f[k] >= 1; if (full) { fly(K.x - 260 - p.id * 60, T - 250); return out; } const dodge = K.aim === e && K.cd < 0.62; fly(K.x + (p.id ? 38 : -38) + (dodge ? (p.id ? 240 : -240) : 0), dodge ? T - 390 : T - 306, 12); if (Math.abs(B.x - K.x) < 92) out.act = true; if (human && K.f[k] > 0.3 && st.king.f[p.id ? 'r' : 'y'] < 0.1) cpuSay(p, 'Squirt his face!', 4); return out; }
        const N = (st.nib || []).filter(r => !r.gone && r.t > 0.4).sort((a, b) => Math.abs(a.x - B.x) - Math.abs(b.x - B.x)), other = N.find(r => Math.abs(r.x - B.x) < Math.abs(r.x - n.bot.x) + 60); if (other && Math.abs(other.x - B.x) < 700) { if (fly(other.x, T - 170, 10)) out.act = true; return out; }
        const P = st.paint[k]; let b = -1, bd = 1e9; for (let i = 0; i < F.DOGN; i++) if (P[i] < 0.7) { const x = F.DOG0 + (i + 0.5) * F.CELL, d = Math.abs(x - B.x) + ((x - B.x) * S.dir < -20 ? 160 : 0) + (Math.abs(x - n.bot.x) < 70 ? 130 : 0); if (d < bd) { bd = d; b = i; } } if (b < 0) { if (N[0]) { if (fly(N[0].x, T - 170, 10)) out.act = true; } else fly(F.DOG0 + F.DOGN * F.CELL - 420 - p.id * 120, T - 200); return out; } const x = F.DOG0 + (b + 0.5) * F.CELL; if (Math.abs(x - B.x) > 30) S.dir = Math.sign(x - B.x); fly(x + S.dir * 26, T - 170, 6); if (Math.abs(x - B.x) < 70) out.act = true; return out;
      }
      if (st.phase === 'pump') { if (st.pump.k >= 1) return out; S.lazy = st.pump.side === (p.id ? 1 : 0) ? 0 : (S.lazy || 0) + dt; if (S.lazy > 5) S.both = 1; const side = S.both ? st.pump.side : p.id ? 1 : 0, x = side ? 213 : -213; go(x, 12); if (S.both && e.p && e.p.k === 'deck' && Math.abs(x - e.x) < 34) jump(0.4); if (human && st.pump.side !== side) cpuSay(p, 'Your turn, stomp!', 3); if (Math.abs(x - e.x) < 34 && st.pump.side === side && e.on) jump(0.12); return out; }
      // down from the roof when there is nothing in the hands
      const roof = e.y < -100, k = e.dog && F.kind(e.dog), plan = e.dog && F.plan(st, e), wants = w => st.q.filter(q => (q.st === 'wait' || q.st === 'come') && q.want === w && !q.due);
      if (st.phase === 'run') { const l = st.junk.find(j => j.k === 'low' && !j.hit && j.x > st.W.x - 260 && j.x < st.W.x + 460); if (roof && l) { out.down = true; go(e.x > 0 ? 150 : -150); return out; } }
      const r = st.coons.find(q => (q.st === 'sneak' || q.st === 'flee') && Math.abs(q.x - e.x) < 130 && (Math.abs(q.x - e.x) < Math.abs(q.x - n.x) || q.x * (p.id ? 1 : -1) > 0)); if (r && !roof) { go(r.x, 4); return out; }
      if (!e.dog) {
        if (roof) { out.down = true; return out; } const L = st.spots.filter(s => s.c > 0.8), s = L.sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x) + (Math.abs(a.x - n.x) < 24 && !n.dog ? 60 : 0) - (Math.abs(b.x - n.x) < 24 && !n.dog ? 60 : 0))[0]; if (!s) { go(p.id ? 42 : -42, 14); return out; }
        const both = wants('b').length, mine = wants(p.id ? 'y' : 'r').length; if (!both && !mine && st.phase !== 'run' && !(st.phase === 'stop' && st.next < F.ORDERS[st.leg].length)) { go(p.id ? 150 : -150, 20); return out; } go(s.x, 12); if (Math.abs(s.x - e.x) < 34 && s.c >= 1) tap(); return out;
      }
      // something in the hands: who wants it?
      const Q = wants(k).map(q => { const b = F.body(q), P = F.pos(st, e); return { q, b, dx: b.x - st.W.x, d: Math.hypot(b.x - P.x, (b.y - P.y) * 0.9) }; }).filter(m => Math.abs(m.dx) < F.HW + F.REACH - 10).sort((a, b) => a.d - b.d), g = Q[0];
      if (plan && plan.to) { const want = plan.to; e.face === Math.sign(F.body(want).x - F.pos(st, e).x) || (out[F.body(want).x > F.pos(st, e).x ? 'right' : 'left'] = true); tap(); return out; }
      if (g) { const high = g.b.y < st.W.y - 300; if (high && !roof) { const c = g.dx < 0 ? -213 : 213; if (e.p && (e.p.k === 'L' || e.p.k === 'R')) { jump(0.4); } else if (Math.abs(e.x - c) < 30) jump(0.3); else go(c, 8); } else { go(clamp(g.dx, -F.HW + 16, F.HW - 16), 8); } return out; }
      if (k !== 'b' && wants('b').some(q => q.st === 'wait')) { if (plan && plan.pass) { tap(); if (human) cpuSay(p, 'Catch!', 4); } else go(p.id ? 120 : -120, 24); return out; }
      if (k === 'b' && plan && plan.crowd) { tap(); return out; } if (roof && !Q.length) { out.down = true; return out; } go(p.id ? 120 : -120, 24); return out;
    },
  });
})();
