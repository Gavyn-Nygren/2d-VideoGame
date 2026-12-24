/* Pip & Bo - Computer partner: 17-2 River Rapids Canoe (js/levels/world17/river-rapids-canoe.js). It reads the river the way a
   person does: looks a few seconds ahead, picks the clear line with the most fruit on it, and paddles there. Both halves pick
   the same way, so two computers pull together; next to a person it leans to the side the person is steering for. The strong
   stroke is its own side's job; the slow back-stroke only when the partner does not help. It ducks, swats, bops and scoops
   when it is its turn, and goes flat out where a sprint is needed. */
'use strict';

cpuBrain('canoe', {
  bubbleHidden: true, bubblePos(p) { const M = G.mst; if (!M.c) return null; const [X, Y] = canoePx(M, M.c.x, M.c.y, M.c.z); return { x: X + (p.id ? 60 : -60), y: Y - 86 }; },
  think(st, p, o, dt, info) {
    const M = G.mst, X = MODES.canoe.test, C0 = M.C, c = M.c, q = M.q[p.id], out = {}; if (M.done || M.tip > 0 || q.stun > 0) return out;
    const slow = 0.05 + (1 - info.skill) * 0.2, zn = X.zone(C0, c.z).k, H = C0.O, near = []; for (let i = Math.max(0, M.oi - 1); i < H.length && H[i].z < c.z + 46; i++) near.push(H[i]); for (const d of M.D) if (d.z < c.z + 46) near.push(d);
    // the line to take: look again a few times a second
    st.look = (st.look || 0) - dt; const w = X.A(C0.w, c.z + 6) - 1.3, pal = o.input ? (o.input.right ? 1 : 0) - (o.input.left ? 1 : 0) : 0;
    if (st.look <= 0 || st.want === undefined) {
      st.look = 0.12; let best = 1e9, bx = st.want || 0; const v = Math.max(7, c.v);
      for (let x = -w; x <= w + 0.01; x += Math.max(0.3, w / 14)) {
        let cost = Math.abs(x - c.x) * 0.28 + Math.abs(x - (st.want || 0)) * 0.22 + Math.abs(x) * 0.05 - (pal && !info.partnerCpu ? pal * (x - c.x) * 0.5 : 0);
        for (const h of near) { const dz = h.z - c.z; if (dz < -1.5) continue; const T = Math.max(0, dz) / v, reach = 1.1 + T * 4, bad = (hx, r) => { const g = Math.abs(x - hx); if (g < r) cost += (60 - Math.min(40, dz)) * (0.5 + 0.5 * (1 - g / r)); if (Math.abs(c.x - hx) < r && Math.abs(x - c.x) > reach) cost += 3; };
          if (h.k === 'rock' || h.k === 'boulder' || h.k === 'ledge') bad(h.x, h.r + 1.35); else if (h.k === 'arch') { if (Math.abs(x) > h.gap - 1) cost += 40; } else if (h.k === 'log' && h.s !== 'off') bad(h.x + (h.v || 0) * T, 2.9); else if (h.k === 'croc' && h.s !== 'out') bad(h.x, 1.7); else if (h.k === 'whirl') bad(h.x, 5); else if (h.k === 'low') { for (const s of [-0.5, 0.5]) if (x + s > h.x0 && x + s < h.x1) cost += 1.2; } else if (h.k === 'pal' && !h.s && Math.abs(x - h.x) < 1.6) cost -= 7; else if (h.k === 'hippo' && Math.abs(x - h.x) < 1.6) cost -= 3; }
        for (let z = c.z + 3; z < c.z + 24; z += 3) { const iw = X.A(C0.iw, z); if (iw > 0.2 && Math.abs(x) < iw + 1.3) cost += 26; if (iw > 0.2 && Math.sign(x) !== Math.sign(c.x) && X.A(C0.iw, c.z + 2) > 0.5) cost += 60; if (Math.abs(x) > X.A(C0.w, z) - 1.2) cost += 6; }
        for (const L of [C0.F, M.loot]) for (let i = L === C0.F ? M.fi : 0; i < L.length; i++) { const f = L[i]; if (L === C0.F && f.z > c.z + 26) break; if (f.got || f.z < c.z + 1 || f.z > c.z + 26) continue; const T = (f.z - c.z) / v; if (Math.abs(f.x - x) < 1.5 && Math.abs(f.x - c.x) < 1.6 + T * 4.4) cost -= (f.gold ? 4 : 1.1) * (1 - (f.z - c.z) / 34); }
        if (cost < best) { best = cost; bx = x; }
      }
      st.want = bx;
    }
    const bend = X.A(C0.cur, c.z + 2) * c.v * c.v * 1.25 / 3.1, d = st.want - c.x - c.vx * 0.2 + bend * 0.12, dir = Math.abs(d) > 0.3 ? Math.sign(d) : 0, strong = p.id ? -1 : 1;
    if (dir && (dir === strong || Math.abs(d) > 1.5 || (Math.abs(d) > 0.7 && !info.partnerCpu && pal !== dir))) out[dir > 0 ? 'right' : 'left'] = true;
    // forward together: over reefs and waves, and wherever nothing is in the way
    const reef = near.some(h => h.k === 'reef' && h.z - c.z < 34 && h.z > c.z - 1) || M.D.some(h => h.k === 'wave' && !h.s && h.z - c.z < 30), clear = !near.some(h => h.z - c.z < 26 && h.z > c.z - 1 && h.k !== 'pal' && h.k !== 'fish' && h.k !== 'bat'); if (reef || (clear && !dir) || (clear && Math.abs(d) < 1)) out.up = true;
    if (reef) cpuSay(p, 'Both forward!', 1.4); else if (cpuFor(st, 'pull', dir && Math.abs(d) > 1.8 && pal !== dir && !info.partnerCpu, dt) > 0.7) cpuSay(p, dir > 0 ? 'Pull right!' : 'Pull left!', 1.4);
    // ducking, and scooping when there is time
    const x = X.seat(M, p.id), low = near.find(h => h.k === 'low' && !h.done && h.z > c.z - 1 && (h.z - c.z) / c.v < 0.34 - slow * 0.4 && x > h.x0 - 0.3 && x < h.x1 + 0.3); const his = near.find(h => h.k === 'low' && !h.done && h.z > c.z - 1 && (h.z - c.z) / c.v < 1.1 && X.seat(M, 1 - p.id) > h.x0 && X.seat(M, 1 - p.id) < h.x1); if (his) cpuSay(p, 'Duck!', 1); if (low) return { down: true };
    if (M.water > 0.55) cpuSay(p, 'Scoop the water out!', 1.8);
    const kg = M.king, fight = kg && kg.s !== 'gone' && kg.s !== 'flee', threat = near.some(h => h.z - c.z < 17 && h.z > c.z - 1 && h.s !== 'off' && h.s !== 'out' && h.k !== 'pal'); if (M.water > 0.05 && !threat && Math.abs(d) < 1.4 && !(fight && (kg.s === 'aim' || kg.s === 'lunge')) && zn !== 'fall') return { down: true };
    // the paddle as a bat
    let hit = false; for (const h of near) { const dz = h.z - c.z, sd = h.x < c.x ? 0 : 1; if (h.k === 'croc' && h.s === 'swim' && dz < 5.8 + slow * 3 && sd === p.id) hit = true; if (h.k === 'log' && h.s !== 'off' && dz < 5.6 + slow * 3 && dz > -1 && Math.abs(h.x - c.x) < 3.4 && (sd === p.id || Math.abs(h.x - c.x) < 0.7)) hit = true; if ((h.k === 'fish' || h.k === 'bat') && h.s === 'leap' && h.tg === p.id && h.t > 0.4 + slow) hit = true; }
    if (kg && kg.s === 'lunge' && kg.t > 0.03 + slow * 0.5 && !kg.got[p.id] && (kg.big || (kg.side < 0) === (p.id === 0))) hit = true;
    if (hit && !CPU.last[p.id].act && q.cd <= 0) { out.act = true; delete out.down; } return out;
  },
});
