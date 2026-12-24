/* Pip & Bo - Computer partner: 8-3 Slot Machine Run (js/levels/world8/slot-machine-run.js). It holds its own brake whenever
   somebody (you too) stands before a reel, wheel, belt, stamper or shutter of its colour and a ledge is in reach; it crosses
   yours when you hold them, and waits for you before it runs on. */
'use strict';

(() => {
  const S = SLOT, cx = q => slotCx(q), feet = q => slotFeet(q), tap = p => !CPU.last[p.id].jump;
  // the way: ledges of firm ground (x0, x1, row) and the parts between them (numbers in st.parts)
  const WAY = [{ p: [28, 37, 22] }, { m: 0 }, { p: [43, 49, 22] }, { m: 1 }, { p: [55, 61, 19] }, { m: 2 }, { m: 3 }, { p: [72, 81, 19] }, { m: 5, up: 1 }, { m: 6, up: 1 }, { p: [92, 103, 6] }, { m: 7 }, { p: [113, 146, 9] }, { m: 13 }, { m: 14 }, { p: [166, 172, 5] }, { p: [172, 175, 8] }, { p: [175, 178, 11] }, { p: [178, 181, 14] }, { p: [181, 208, 17] }, { m: 16 }, { p: [214, 235, 17] }, { m: 19 }, { m: 20 }, { p: [246, 253, 15] }];
  const node = (st, q, was) => { const m = q.onMover && q.onMover.part; if (m) { const i = WAY.findIndex(w => w.m === m.i); if (i >= 0) return i; } if (!q.grounded) return was; const x = cx(q) / T, o = G.players[1 - q.id], f = feet(q) + (Math.abs(feet(q) - o.y) < 5 && Math.abs(o.x - q.x) < 24 && !o.hide ? PH : 0); // (carried on the other one's head: where they stand)
    const i = WAY.findIndex(w => w.p && x > w.p[0] - 0.5 && x < w.p[1] + 0.5 && Math.abs(f - w.p[2] * T) < 8); return i < 0 ? was : i; };
  // can a jump from here land on a ledge whose middle is x (half as wide as hw), top y, moving with vy?
  function reach(q, x, y, hw, vy, fx = cx(q), fy = feet(q)) { const d = Math.max(0, Math.abs(x - fx) - hw + 14), t = Math.max(0.36, d / 205 + 0.06), up = fy - (y + vy * t); return d < 126 && up < 660 * t - 1000 * t * t - 8 && up > -150; }
  const alive = q => !q.off && q.pic !== 'cherry', vyOf = q => q.vy || 0, near = 1e9;
  // the ledge of part m to go for from q (or null)
  function ledge(st, q, m, still) { let b = null, bs = near; for (const l of m.led) { if (!alive(l) || l === q.onMover) continue; const x = l.x + l.w / 2, v = still ? 0 : vyOf(l); if (l.y < m.y0 + 30 || !reach(q, x, l.y, l.w / 2, v)) continue; const s = Math.abs(l.y - feet(q) + 24) + Math.abs(x - cx(q)) * 0.4; if (s < bs) { bs = s; b = l; } } return b; }
  const exitOk = (q, w, vy = 0) => reach(q, (w.p[0] + 1.2) * T, w.p[2] * T, 30, -vy);
  const up = (st, q) => { let b = null; for (const m of [st.parts[5], st.parts[6]]) for (const l of m.led) { if (l.off || l === q.onMover || Math.abs(l.x + 60 - cx(q)) > 170) continue; const h = feet(q) - l.y, same = q.onMover && q.onMover.part === m; if (h < 40 || h > 98) continue; const s = (st.brk[m.who].on ? 60 : 0) + (same ? 20 : 0) + h * 0.1; if (!b || s > b.s) b = { l, s }; } return b && b.l; };

  // hold the brake? for me and for the other one
  function brake(M, st, k, ps, idx) {
    const b = st.brk[k]; if (b.hot) return false; const start = b.on || b.lin > (st.flood ? 0.3 : 0.6);
    if (st.ride) return st.parts.some(g => g.ride && g.who === k && !g.broke && g.x - (st.tray.x + S.tray.w) < 330 && g.x > st.tray.x - 6);
    if (!start) return false;
    for (const q of ps) {
      if (!q.alive || q.hide) continue; const i = idx[q.id], w = WAY[i]; if (!w) continue; const x = cx(q);
      for (const m of st.parts) { if (m.who !== k || m.ride) continue; if ((m.type === 'crush' || m.type === 'gate') && x > m.x - 150 && x < m.x + 58 && feet(q) > m.y0 && feet(q) < m.y1 + 40) return true; if (m.type === 'belt' && x > m.x0 - 70 && x < m.x1 + 8 && Math.abs(feet(q) - m.y) < 60) return true; }
      const n = WAY[i + 1], on = w.m !== undefined && (q.onMover || w.up && Math.abs(x - st.parts[w.m].x) < 95) && st.parts[w.m], // (up the shaft: also while hopping)
        next = n && n.m !== undefined ? st.parts[n.m] : null;
      if (on && on.who === k) { if (w.up || b.on && M.keep && M.keep === q.onMover) return true; if (n.p ? exitOk(q, n) : ledge(st, q, next, st.brk[next.who].on)) { M.keep = q.onMover; return true; } } // (what it holds for somebody, it holds until they are off)
      if (next && next.who === k && (w.p ? x > w.p[1] * T - 74 : !!q.onMover) && ledge(st, q, next, true)) return true;
    }
    return false;
  }
  const air = (p, x, hold) => { const o = {}; cpuSteer(o, p, x, 6); o.jump = hold && p.vy < 0; return o; };

  cpuBrain('slots', {
    think(M, p, o, dt, info) {
      const st = G.mst, ps = G.players, out = {}, k = p.id, j = st.jack; if (!p.alive || p.hide) return out; M.i = node(st, p, M.i || 0); M.oi = node(st, o, M.oi || 0); const idx = []; idx[k] = M.i; idx[1 - k] = M.oi;
      const done = r => { if (brake(M, st, k, ps, idx)) r.act = true; return r; }; const x = cx(p), X = x / T;
      // the hall
      if (X < 26) { if (cx(o) < 15 * T && !o.hide && !info.partnerCpu && X > 19.4 && X < 25) { cpuSay(p, 'In at the slot!', 2.4); return out; } return cpuNav(M, p, 23.7 * T, 23 * T, { tol: 5 }); }
      if (st.ride) {
        if (st.ride.over) { cpuSteer(out, p, (396.5 + S.E + k * 3) * T, 10); return out; } if (p.onMover !== st.tray && !p.grounded) { cpuSteer(out, p, st.tray.x + 80 + k * 44 + (p.vy < 0 ? 60 : 24), 6); out.jump = p.vy < 0; return done(out); }
        cpuSteer(out, p, st.tray.x + 66 + k * 56, 8); let soon = 9; for (const d of st.dice) if (d.s === 'roll' && d.x > x - 20) soon = Math.min(soon, (d.x - x) / Math.max(60, st.ride.v - d.v)); if (soon < 0.34) { out.jump = tap(p); return done(out); }
        const q = soon > 1 && Pickups.list.find(q => q.ride && !q.by && q.x - x > 90 && q.x - x < 200 && ((q.x / T | 0) & 1) === k); if (q) out.jump = tap(p); return done(out);
      }
      if (p.onMover === st.tray) { cpuSteer(out, p, st.tray.x + 66 + k * 56, 6); if (o.onMover !== st.tray && cpuFor(M, 'tray', true, dt) > 2.5) cpuSay(p, 'Hop on the tray!', 2.4); return out; }
      // the three sevens
      if (j.state === 'spin') { const r = j.reels[k * 2], u = ((r.pos % S.jack.n) + S.jack.n) % S.jack.n, b = st.brk[k]; if (M.miss === undefined) M.miss = 0; if (r.on) { if (r.pic === 'seven') out.act = true; } else if (!b.hot && b.lin > 0.7 && j.t > 0.8 && (u > 4.74 || u < 0.2)) out.act = true; return out; }
      if (WAY[M.i].p && M.i === 19 && !st.flood) {
        const B = st.ball; if (j.state === 'won') { cpuSteer(out, p, (196.6 + k * 1.6) * T, 8); return out; } if (o.x < 180 * T && !info.partnerCpu && x > 186 * T) return out;
        const seat = B.x + (o.onMover === B ? (cx(o) > B.x + 36 ? 13 : 59) : k ? 57 : 15); // (beside the other one, not on their head)
        if (p.onMover === B) { cpuSteer(out, p, seat, 4); if (cpuFor(M, 'ball', true, dt) > 1.6 && o.onMover !== B) cpuSay(p, 'Jump on, it takes two!', 2.4); return out; } cpuFor(M, 'ball', false, dt);
        if (!p.grounded) return air(p, seat, true); if (x < B.x - 34) { cpuSteer(out, p, B.x - 26, 5); return out; } cpuSteer(out, p, seat, 6); out.jump = tap(p) && p.grounded; return out;
      }
      const w = WAY[M.i], n = WAY[M.i + 1];
      if (!p.grounded) { const g = M.goal; if (!g) return done(air(p, x + 40, false)); const gx = g.l ? g.l.x + g.l.w / 2 + (g.l.vx || 0) * 0.1 : g.x; return done(air(p, gx, g.hold)); }
      M.goal = null; const lead = info.partnerCpu ? 700 : 330, far = x - cx(o) > lead && !st.flood && M.i > M.oi && !(w.m !== undefined); const go = (g, hold = true) => { M.goal = Object.assign(g, { hold }); const gx = g.l ? g.l.x + g.l.w / 2 : g.x; cpuSteer(out, p, gx, 6); out.jump = tap(p); return done(out); };
      if (!n) { // the last ledge: down on the tray
        if (x > 252 * T) { M.goal = { x: st.tray.x + 66 + k * 56 }; } out.right = true; if (x > 252.6 * T && !st.tray.off) return go({ x: st.tray.x + 66 + k * 56 }, false); return done(out);
      }
      if (w.p) {
        // things that move over the floor
        for (const m of st.parts) {
          if (m.ride || (m.type !== 'crush' && m.type !== 'gate') || Math.abs(feet(p) - m.y1) > 30) continue; const d = m.x - m.w / 2 - 12 - x; if (d < -m.w - 24 || d > 70) continue; const inside = d < 2, free = m.h < 0.12 && (m.held && st.brk[m.who].lin > 0.12 || m.type === 'crush' && m.t % S.crush.P < 0.1); if (inside && d > -m.w - 10 && m.h < 0.6) { out.right = true; return done(out); } if (d >= 0 && d < 34 && !free) { cpuSteer(out, p, m.x - m.w / 2 - 34, 5); if (cpuFor(M, 'gate', m.who !== k, dt) > 1.8 && !info.partnerCpu) cpuSay(p, 'Hold your brake!', 2); return done(out); }
        }
        for (const m of st.parts) if (m.type === 'belt' && Math.abs(feet(p) - m.y) < 6 && x > m.x0 - 40 && x < m.x0 + 6 && m.k > 0.35 && m.who !== k) { cpuSteer(out, p, m.x0 - 20, 4); if (cpuFor(M, 'gate', true, dt) > 1.8 && !info.partnerCpu) cpuSay(p, 'Stop my belt!', 2); return done(out); }
        if (far) { cpuSteer(out, p, Math.min(x, w.p[1] * T - 40), 8); return done(out); }
        if (n.p) { out.right = true; M.goal = { x: (n.p[0] + 1.4) * T }; return done(out); }
        const m = st.parts[n.m], edge = w.p[1] * T - 15; if (x < edge - 6) { out.right = true; return done(out); } cpuSteer(out, p, edge, 3); const held = m.k < 0.2 && st.brk[m.who].lin > 0.16, late = cpuFor(M, 'wait', true, dt) > (st.flood ? 1 : info.partnerCpu ? 3.4 : 2.6);
        if (!held && !late && m.who !== k && M['_for_wait'] > 1.2 && !info.partnerCpu) cpuSay(p, m.type === 'reel' ? 'Stop my reel!' : 'Stop the wheel!', 2); if (held || late || m.type === 'wheel') { const l = n.up ? ledge(st, p, m, held) || null : ledge(st, p, m, held); if (l) { cpuFor(M, 'wait', false, dt); return go({ l }, feet(p) - l.y > -50); } } return done(out);
      }
      cpuFor(M, 'wait', false, dt); const L = p.onMover, me = st.parts[w.m]; if (!L) return done(out);
      if (w.up) { const E = WAY[10]; cpuSteer(out, p, L.x + 60, 14); if (w.m === 6 && feet(p) - E.p[2] * T < 92 && exitOk(p, E, 0)) return go({ x: (E.p[0] + 1.6) * T }); const l = up(st, p); if (l && cpuFor(M, 'step', true, dt) > 0.05) { cpuFor(M, 'step', false, dt); return go({ l }); } return done(out); }
      if (n.p) { if (exitOk(p, n, vyOf(L))) return go({ x: (n.p[0] + 1.3) * T }, feet(p) - n.p[2] * T > -40); cpuSteer(out, p, L.x + L.w - 24, 5); return done(out); }
      const m2 = st.parts[n.m], l = ledge(st, p, m2, m2.k < 0.2); cpuSteer(out, p, L.x + L.w - 26, 5); if (l && (m2.k < 0.2 || me.type === 'wheel' || cpuFor(M, 'on', true, dt) > 0.5)) { cpuFor(M, 'on', false, dt); return go({ l }, feet(p) - l.y > -50); } return done(out);
    },
  });
})();
