/* Pip & Bo - Computer partner: 16-2 Gumball Machine Puzzle (js/levels/world16/gumball-machine-puzzle.js). One rule per part
   of the machine: roll on, and where two are needed take the place the other one has not taken. */
'use strict';

cpuBrain('gumball', {
  think(st, p, o, dt, info) {
    const M = G.mst, X = MODES.gumball.test, q = M.q && M.q[p.id], m = q && M.q[1 - p.id], out = {}; if (!q || M.won) return out; const C0 = M.C, slow = 0.08 + (1 - info.skill) * 0.2, w = M.saw, O = M.sort, F = M.lift, J = M.jaw, B = M.vat, K = M.crank; st.cd = Math.max(0, (st.cd || 0) - dt);
    const dir = d => { if (d) out[d > 0 ? 'right' : 'left'] = true; }, to = (x, dead = 10) => { const d = x - q.x - q.vx * 0.28; if (Math.abs(x - q.x) > dead || Math.abs(q.vx) > 60) { if (Math.abs(d) > 6) dir(d); } return Math.abs(x - q.x) <= dead + 4 && Math.abs(q.vx) < 90; }, hop = () => { if (q.on > 0 && !CPU.last[p.id].jump) out.jump = out.up = true; }, act = () => { if (!st.cd && !CPU.last[p.id].act) { out.act = true; st.cd = 0.3; } };
    if (q.s === 'bub') { // lean together past the rocks
      if (B.s !== 'rise') return out; const next = C0.tips.filter(a => a.y < B.y0 + 34).sort((a, b) => b.y - a.y)[0]; const x = next ? next.x + next.d * 160 : 6810, d = clamp(x, 6590, 7030) - B.x - B.vx * 0.45; if (Math.abs(d) > 16) dir(d); return out;
    }
    if (q.s === 'crank') { out.right = true; return out; }
    if (q.s === 'wheel') { // stop below the steam
      const r = m; for (const [y, , ph] of C0.jets) { const d = r.y - y; if (d > 30 && d < 82) { let ok = true; for (let u = 0; u < 0.7; u += 0.1) if (X.jet(M.t + u, ph) > 0) ok = false; if (!ok) { if (d < 52) out.left = true; return out; } } } out.right = true; return out;
    }
    if (q.s !== 'roll') return out;
    if (q.y < 1250 && q.x < 2300) { // the globe: fruit while it lasts
      const n = M.sink < 0.5 ? C0.N.filter(a => !a.got && a.y < 1000 && Math.abs(a.x - q.x) < 420).sort((a, b) => Math.abs(a.x - q.x) + Math.abs(a.x - m.x) * -0.2 - Math.abs(b.x - q.x) + Math.abs(b.x - m.x) * 0.2)[0] : null; if (n) { dir(n.x - q.x); if (Math.abs(n.x - q.x) < 80 && n.y < q.y - 40) hop(); } else dir(1600 - q.x); return out;
    }
    if (q.x < 2060 && q.y < 1760 && !(q.x < 236)) { // the seesaw and the button
      const shelf = a => a.x < 404 && a.y < 1450, saw = a => a.x < 756 && a.x > 400 && a.y > 1560; if (w.up) { dir(-1); return out; }
      if (shelf(q)) { if (!w.btn) { if (to(318, 16) || Math.abs(q.x - 318) < 30) act(); } else to(300); return out; }
      if (q.x > 762) { const first = q.x < m.x - 6 || m.y < 1300 || shelf(m); if (saw(m) || !first && m.x > 762 || shelf(m) && w.btn) { if (saw(m) && !(m.x < 520 && m.on > 0) && !w.btn && M.t - (st.led || (st.led = M.t)) < 9) { to(840); return out; } dir(-1); return out; } if (shelf(m) && !w.btn) { to(830); return out; } dir(-1); return out; }
      if (w.btn) { to(580); return out; }
      if (q.on <= 0) { if (saw(m) && m.x < 540 && q.x < 742 && q.x > 640) act(); else if (!saw(m)) dir(-1); return out; }
      if (saw(m) && (m.x < q.x)) { st.try = (st.try || 0) + dt; if ((to(690, 14) || st.try > 3 && q.x > 640) && m.x < 530) { act(); st.try = 0; } } else if (saw(m)) { if (m.x > 640) to(455, 14); else to(455, 14); } else to(452, 14); return out;
    }
    if (q.x < 1080) { dir(1); return out; }
    if (q.x < 1984 && q.y > 1800) { // the sorter
      if (O.s === 'open') { dir(1); if (O.gate < 0.4 && q.x > 1900) return {}; return out; } const mine = m.seat === 0 ? 1 : m.seat === 1 ? 0 : p.id, X0 = mine ? 1810 : 1190; if (Math.abs(q.x - X0) > 60) { to(X0, 14); return out; }
      if (O.s !== 'run') { if (Math.abs(q.x - X0) > 30) to(X0, 20); return out; } const lim = mine ? 1.75 : 0.95, b = O.b.filter(a => a.t < lim).sort((a, c) => c.t - a.t)[0], c = b ? b.c : O.q[0]; if (c === undefined) return out; const want = mine ? (c & 1 ? 1 : -1) : c >= 2 ? 1 : -1; st.th = O.f[mine] === want ? 0 : (st.th || 0) + dt; if (O.f[mine] !== want && st.th > slow) dir(want); return out;
    }
    if (q.x < 2992) { // over the cogs
      out.right = true; if (q.x > 2060 && q.x < 2128 && q.on > 0) { hop(); return out; } const c = C0.cogs.findIndex(a => Math.hypot(q.x - a[0], q.y - a[1]) < 170); if (c >= 0 && q.x > C0.cogs[c][0] + (c === 1 ? 14 : 30)) hop(); return out;
    }
    if (q.x < 3402 && !(q.y < 1500 && F.top)) { // the lift: one rides, one runs
      if (q.x > 3204) { if (F.top) { dir(1); return out; } const n = C0.N.filter(a => !a.got && a.x > 3210 && a.x < 3390 && a.y < q.y + 30 && a.y > q.y - 90).sort((a, b) => b.y - a.y)[0]; to(n ? n.x : 3300, 12); if (m.x > 3204 && m.x < 3400 && m.s === 'roll' && F.y > 2150 && (p.id === 1)) { delete out.right; dir(-1); } if (q.y > F.y + 20) { dir(-1); hop(); } return out; }
      if (F.top) { to(3080); return out; } if (m.x > 3204 && m.x < 3400) { if (to(3080, 10)) { } return out; } if (m.x < 2992 || p.id === 0 && m.s !== 'wheel') { dir(1); return out; } to(3010); return out;
    }
    if (q.x < 3764 && q.y < 1500 && (J.s === 'no' || J.s === 'drop')) { if (!J.btn) { if (to(3590, 16) || Math.abs(q.x - 3590) < 30) act(); } else to(3700); return out; }
    if (q.x < 6350) { // the marble run
      const d = q.y < 1935 ? 1 : q.y < (q.x < 4040 ? 2560 : 2640) ? -1 : 1; dir(d); if (q.on > 0) { if (d > 0 && q.y < 1935 && q.x > 5190 && q.x < 5262 || d < 0 && q.x < 4450 && q.x > 4396) hop(); else if (Math.abs(q.vx) < 40 && (st.slow = (st.slow || 0) + dt) > 0.5) { hop(); st.slow = 0; } } return out;
    }
    if (q.y > 1900) { // the vat: slam the high side in turns
      if (B.s !== 'pump') { to(p.id ? 7060 : 6560, 20); return out; } const mine = m.x > 6810 && q.x < m.x ? 0 : m.x < 6810 && q.x > m.x ? 1 : p.id, X0 = mine ? 7060 : 6560; if (to(X0, 22) || Math.abs(q.x - X0) < 44 && Math.abs(q.vx) < 80) { st.w = B.side === mine ? (st.w || 0) + dt : 0; if (B.side === mine && st.w > slow * 1.5 && B.kick < 0.3) act(); } else if (q.on > 0 && Math.abs(q.vx) < 30) hop(); return out;
    }
    if (q.x < 7600) { to(7250, 8); return out; } to(8500 + p.id * 90, 20); return out;
  },
});
