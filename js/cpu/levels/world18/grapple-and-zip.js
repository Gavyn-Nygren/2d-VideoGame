/* Pip & Bo - Computer partner: 18-2 Grapple & Zip (js/levels/world18/grapple-and-zip.js). It rides, hops what sits on the
   rope (or shoos it with the hook), jumps the gaps, hooks the ring ahead and lets go on the way up, pulls when its partner
   pulls, and under Queen Squawk it reels in over the needles and lets rope out under the kites. */
'use strict';

cpuBrain('grapple', {
  bubbleHidden: true, bubblePos(p) { const q = G.mst && G.mst.q && G.mst.q[p.id]; return q ? { x: q.x, y: q.y - 46 } : null; }, // (the level draws them itself)
  think(st, p, o, dt, info) {
    const M = G.mst, X = MODES.grapple.test, q = M.q[p.id], b = M.q[1 - p.id], out = {}, lag = 0.02 + (1 - info.skill) * 0.12, last = CPU.last[p.id]; if (M.done || q.stun > 0) return out;
    if (q.s === 'bird') { const r = M.ride; if (!r) return out; if (r.heave && r.heave.t > 0.6 + lag * 3 && !(r.heave.on & (1 << p.id))) { const person = !cpuOn(1 - p.id); if (!last.act && (!person || r.heave.on || r.heave.t > 0.9)) out.act = true; }
      const n = M.C.ride.O.find(k => k.x > q.x - 50 && k.x < q.x + 420 - lag * 700); if (n) { if (n.k === 'needle') { if (q.y > n.y - 34) out.up = true; } else if (q.y - 20 < n.y + 66) out.down = true; } else { const c = M.C.C.find(c => c.x > q.x + 20 && c.x < q.x + 200 && !M.got[c.i]); if (c) { if (c.y < q.y - 44) out.up = true; else if (c.y > q.y + 4) out.down = true; } } return out; }
    if (q.s === 'fly') { if (M.ride && M.ride.t > -0.3 && !last.act) out.act = true; return out; }
    if (q.s === 'swing') { out.act = q.th < 0.62 + lag * 1.6 || q.vx <= 0; if (q.vx >= 0) out.right = true; return out; }
    if (q.s === 'pull') { out.act = true; if (q.t > 1.2 && b.s !== 'pull') cpuSay(p, 'Pull with me!', 5); return out; } if (q.s === 'hook') { out.act = true; return out; } if (q.s === 'tail' || q.s === 'gone' || q.s === 'cling' || q.s === 'out') return out;
    const s = q.s === 'air' ? null : M.C.S[q.on], ahead = M.q[p.id].x - b.x; out.right = true;
    if (q.aim && q.aim.gate) { const g = q.aim.gate; if (Math.abs(b.x - q.x) < 420 || g.pr > 0) { out.act = true; } if (q.x > g.at - 60) delete out.right; return out; }
    // past a ring that both have to pull: back to it, never over the edge
    const shut = X.shut(M, s || M.C.S[M.cp.id]); if (shut && q.x > shut.at + 40 && (s ? s.k === 'deck' : true)) { delete out.right; out.left = true; return out; }
    if (M.ei === 0 && M.t < 2.6) { delete out.right; return out; }
    if (M.masts[2].s === 'up' && q.s === 'run' && s.m === 2) { delete out.right; if (q.x < 40900 + p.id * 40) out.right = true; else if (q.x > 40960 + p.id * 40) out.left = true; return out; }
    if (M.t < 2.4) { delete out.right; return out; }
    // the masts that come down: wait for them on this side
    if (q.s === 'run' && s.k === 'deck') { const m = M.C.S.find(k => k.k === 'mast' && k.x0 > q.x && k.x0 < q.x + 420); if (m && M.off[m.id]) { if (q.x > s.x1 - 70 - p.id * 40) delete out.right; } const br = M.C.S.find(k => k.art === 'draw'); if (br && M.off[br.id] && s.art === 'fort' && q.x > 9060 - p.id * 60) { delete out.right; return out; } }
    const v = Math.max(120, q.vx), T = 0.1 + lag;
    if (q.s === 'run' || q.s === 'rope') {
      // what sits in the way: hop it, or shoo it when there is a row
      const list = M.C.O.filter(k => !M.ob[k.i] && k.x > q.x + 6 && k.x < q.x + 430 && k.s === q.on), n = list[0]; if (n) { const d = n.x - q.x; if (list.length > 1 && list[1].x - n.x < 170 && d < 250 && d > 120 && q.cd <= 0 && !last.act) out.act = true; else if (n.k === 'keg' && d < 250 && d > 120 && q.cd <= 0 && !last.act && p.id === 0) out.act = true; else if (d < v * (0.3 + lag * 0.3) && d > 10) out.jump = true; }
      // the end of a deck, a missing plank
      if (q.s === 'run') { const e = X.x(M, s)[1], hole = s.holes && s.holes.find(h => h[0] > q.x - 10 && h[0] - q.x < v * T + 26), jumpy = e - q.x < v * T + 16; if (hole || (jumpy && !M.C.S.some(k => k.k === 'rope' && !M.off[k.id] && k.x0 < e + 30 && k.x1 > e + 200 && Math.abs(X.y(M, k, e) + 44 - q.y) < 70))) out.jump = true; if (q.aim && q.aim.ring && e - q.x < 110 && !last.act && q.x > s.x1 - 90) { out.act = true; } }
    } else { // in the air: hook the ring ahead, hold the jump
      if (last.jump && q.vy < 0) out.jump = true; if (q.aim && q.aim.ring && !last.act && q.t > 0.12 + lag) { const land = M.C.S.find(k => k.k !== 'sail' && !M.off[k.id] && X.on(M, k, q.x + 40) && X.y(M, k, q.x + 40) > q.y - 30 && X.y(M, k, q.x + 40) < q.y + 330 && X.on(M, k, Math.min(q.x + 130, X.x(M, k)[1] - 1))); if (!land || q.vy > 420) out.act = true; }
      const low = M.C.S.find(k => k.k === 'deck' && !M.off[k.id] && q.x > X.x(M, k)[0] && q.x < X.x(M, k)[1]); if (low && q.vx > 200 && q.x > X.x(M, low)[1] - 60) delete out.right;
    }
    return out;
  },
});
