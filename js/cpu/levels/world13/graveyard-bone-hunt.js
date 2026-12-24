/* Pip & Bo - Computer partner: 13-2 Graveyard Bone Hunt (js/levels/world13/graveyard-bone-hunt.js). It digs where the person
   does not, drums while they climb, freezes when Old Hush looks, plays its own ribs, takes the giant's other lane and never
   leaves without them. */
'use strict';

(() => {
  const N = q => cpuCx(q) / T, feet = q => cpuFeet(q), tap = p => !CPU.last[p.id].jump, solidAt = (c, r) => '#%'.includes(tile(c, r));
  const standRow = (c, near) => { let b = null; for (let r = 5; r < 44; r++) if (solidAt(c, r + 1) && !solidAt(c, r) && (b === null || Math.abs(r - near) < Math.abs(b - near))) b = r; return b; };
  const air = (out, p, x, dead = 5) => { out.jump = p.vy < 0; cpuSteer(out, p, x, dead); return out; };
  // walk to column x over firm ground
  function go(st, p, x, tol = 6) {
    const at = N(p), near = Math.round(feet(p) / T) - 1, d = Math.sign(x - at), out = {};
    if (Math.abs(x - at) * T <= tol) return out;
    if (G.time - (st.goT || -9) > 0.05) st.to = null; st.goT = G.time; if (!p.grounded) return st.to && st.nav ? cpuNav(st, p, st.to[0], st.to[1], { tol, noHop: true }) : air(out, p, x * T, tol);
    let c = Math.floor(at + d * Math.min(9, Math.abs(x - at))), r = standRow(c, near); for (let k = 0; r === null && k < 6; k++) { c += d; r = standRow(c, near); } if (r === null) { cpuSteer(out, p, x * T, tol); return out; }
    st.to = [Math.abs(x - at) <= 9 ? x * T : (c + 0.5) * T, (r + 1) * T]; return cpuNav(st, p, st.to[0], st.to[1], { tol, noHop: true });
  }
  // hop along things that move: spots = [{ x, w, y, ok }] from left to right; to = where in the end
  function hops(st, p, spots, to) {
    const out = {}, cx = cpuCx(p), on = spots.find(s => p.grounded && cx > s.x - 14 && cx < s.x + s.w + 14 && Math.abs(s.y - feet(p)) < 9), dir = Math.sign(to - cx) || 1;
    if (!p.grounded) { const g = st.hop !== undefined ? spots[st.hop] : null; return air(out, p, g ? clamp(to, g.x + 13, g.x + g.w - 13) : to, 4); }
    if (!on) { cpuSteer(out, p, to, 5); return out; }
    if (to > on.x + 8 && to < on.x + on.w - 8) { cpuSteer(out, p, to, 5); return out; }
    const i = spots.indexOf(on), n = spots[i + dir], edge = dir > 0 ? on.x + on.w - 9 : on.x + 9; if (!n || !n.ok) { cpuSteer(out, p, edge - dir * 6, 4); return out; }
    const key = dir > 0 ? 'right' : 'left', gap = dir > 0 ? n.x - on.x - on.w : on.x - n.x - n.w; if (Math.abs(edge - cx) < 9 + Math.max(0, 40 - gap * 0.5) || (edge - cx) * dir < 0) { out[key] = true; out.jump = tap(p); st.hop = i + dir; } else out[key] = true; return out;
  }
  const mv = m => ({ x: m.x, w: m.w, y: m.y, ok: !m.off });

  function digAt(st, p, d, side) { const x = d.x / T + side * 0.8, out = go(st, p, x, 9); if (Math.abs(cpuCx(p) - d.x) < 32 && Math.abs(feet(p) - d.y) < 8 && p.grounded) return { act: true }; return out; }
  // the small mounds: each belongs to one of two computers; with a person, the computer takes what they leave
  function small(M, p, o, info, x0, x1) { return M.digs.find((d, i) => d.kind === 'b' && !d.done && d.x > x0 * T && d.x < x1 * T && (info.partnerCpu ? i % 2 === p.id : !(d.on && M.s[p.id].d !== d)) && Math.abs(d.x - cpuCx(p)) < 11 * T && Math.abs(d.y - feet(p)) < 90); }

  function yard(st, p, o, M) {
    const d = M.dog, x = cpuCx(p), ox = cpuCx(o), out = {}, inn = o.alive && ox > 97 * T; let to;
    if (d.ph === 'leap' || d.ph === 'give') return out;
    if (!inn) { if (cpuFor(st, 'alone', true, DT) > 1) cpuSay(p, 'Come on, one on each side!', 2); to = d.x + (x < d.x ? -150 : 150); }
    else if ((x - d.x) * (ox - d.x) < 0) to = d.x;                                      // he is between the two: close in
    else { const near = Math.abs(x - d.x) < Math.abs(ox - d.x) || (Math.abs(x - ox) < 12 && p.id === 0); to = near ? d.x : d.x + Math.sign(x - d.x) * 236; }   // one drives him, one waits where he will land
    if (st.yTo === undefined || Math.abs(to - st.yTo) > 40 || cpuFor(st, 'yard', true, DT) > 0.3) { st.yTo = to; cpuFor(st, 'yard', false, DT); }   // (it makes up its mind three times a second)
    return go(st, p, clamp(st.yTo / T, 98.2, 111.3), 8);
  }

  function shaft(st, p, M) {
    const x = N(p), y = feet(p), out = {}, A = GBH.air, lv = y > 35.5 * T ? 0 : y > 30.2 * T ? 1 : 2;
    if (p.grounded) { if (y > 38 * T) return go(st, p, A[0][0], 5); if (y > 33 * T) { cpuSteer(out, p, A[1][0] * T, 4); return out; } if (y > 28 * T) { cpuSteer(out, p, A[2][0] * T, 4); return out; } return go(st, p, 264.4); }
    if (y < 24 * T + 2) { cpuSteer(out, p, 263.2 * T, 5); return out; }
    if (lv === 0 || (st.shaft === 0 && y > 33.8 * T)) { st.shaft = 0; cpuSteer(out, p, A[0][0] * T, 4); return out; }
    if (st.shaft === 0) { cpuSteer(out, p, A[1][0] * T, 4); if (y < 33.6 * T && Math.abs(x - A[1][0]) < 1) st.shaft = 1; return out; }
    if (st.shaft === 1) { if (y < 28.7 * T) { st.shaft = 2; } cpuSteer(out, p, A[1][0] * T, 4); return out; }
    cpuSteer(out, p, A[2][0] * T, 4); return out;
  }

  function stride(st, p, o, M, info) {
    const g = M.g, K = GBH.giant, out = {}, x = cpuCx(p), y = feet(p), want = info.partnerCpu ? p.id === 0 : cpuCx(o) < g.x + 50; if (st.front === undefined || cpuFor(st, 'swap', want !== st.front && o.alive, DT) > (st.think || 0.9)) { st.front = want; st.think = 0.7 + Math.random(); } const front = st.front;   // (it takes the other place, and keeps it when the person only passes by)
    if (M.s[p.id].m !== 'free') return out;
    if (g.nap > 0) { cpuSteer(out, p, g.x + (p.id ? 22 : -22), 12); if (p.grounded && y > g.y + 30) { out.jump = tap(p); cpuSteer(out, p, g.x, 5); } else if (g.head.on[p.id]) out.act = !CPU.last[p.id].act; else out.jump = p.vy < 0; return out; }
    const mine = g.zs.filter(z => (front ? z.k === 0 : z.k !== 0)).sort((a, b) => Math.abs(a.x - g.x) - Math.abs(b.x - g.x))[0], low = front ? 1 : mine && mine.k === 2 && Math.abs(mine.x - g.x) < 330 ? -1 : 0;
    const hx = low ? g.x + low * 100 : g.x + 30; if (Math.abs(hx - x) > 26) st.mv = true; else if (Math.abs(hx - x) < 9) st.mv = false; if (st.mv) { cpuSteer(out, p, hx, 8); if (p.grounded && !low && y > g.y + 30) out.jump = tap(p); else if (!p.grounded) out.jump = p.vy < 0; }
    const z = g.zs.find(z => Math.abs(z.y - y + 13) < 36 && Math.abs(z.x - x) < 54), c = g.crows.find(c => Math.abs(c.y - y + 13) < 30 && c.x - x < 62 && c.x > x - 10); const q = z || c;
    if (!q && !st.mv && mine && Math.abs(mine.x - x) < 150 && p.face !== Math.sign(mine.x - x)) out[mine.x > x ? 'right' : 'left'] = true;   // (looks at the moth that comes)
    if (q) { out.left = out.right = false; if ((q.x - x) * p.face < -14) { out.left = q.x < x; out.right = !out.left; } else out.act = !CPU.last[p.id].act; }
    return out;
  }

  function train(st, p, o, M, info) {
    const out = {}, cx = cpuCx(p), cars = M.cars, m = cars.find(m => !m.off && cx > m.x - 12 && cx < m.x + m.w + 12), i = m ? m.i : -1; if (!p.grounded) { const t = st.car !== undefined ? cars[st.car] : null; if (st.car === 5 && feet(p) > 192) { out.jump = false; cpuSteer(out, p, cars[4].x + MODES.bonehunt.pipes[1] * T, 4); return out; } if (t) { if (cx > t.x + 26) st.car = undefined; return air(out, p, t.x + 40, 5); } out.right = true; out.jump = p.vy < 0; return out; }
    if (i === 6) { cpuSteer(out, p, GBH.spot[info.partnerCpu ? p.id : 0], 12); return out; }
    const b = M.bat.find(b => b.x > cx - 6 && b.x < cx + 78 && Math.abs(b.y - feet(p) + 13) < 30); if (b && b.x - cx < 52) out.act = !CPU.last[p.id].act;
    if (i === 4) { st.car = 5; cpuSteer(out, p, cars[4].x + MODES.bonehunt.pipes[1] * T, 4); return out; }
    out.right = true; if (m && cx > m.x + m.w - 20) { out.jump = tap(p); st.car = i + 1; } return out;
  }

  cpuBrain('bonehunt', {
    think(st, p, o, dt, info) {
      const M = G.mst, out = {}; if (!M || !M.digs || !p.alive || info.intro) return out;
      const x = N(p), ox = N(o), D = GBH, s = M.s[p.id], so = M.s[o.id], pair = info.partnerCpu; if (s.m === 'hush' || s.m === 'zzz') return out;
      if (M.ph === 'rise') { cpuSteer(out, p, M.g.x + (p.id ? 24 : -24), 10); return out; }
      if (M.ph === 'stride') return stride(st, p, o, M, info);
      if (M.ph === 'tower' || M.ph === 'midnight') {
        const b = M.bell, has = D.tower.rope.findIndex(x => Math.abs(cpuCx(o) - x) < 30), want = pair ? p.id : has >= 0 ? 1 - has : st.rope === undefined ? p.id : st.rope, g = M.g; if (st.rope === undefined || cpuFor(st, 'rope', want !== st.rope && Math.abs(o.vx) < 60, dt) > (st.think || 0.5)) { st.rope = want; st.think = 0.4 + Math.random(); } const k = st.rope, to = D.tower.rope[k];   // (the rope the person leaves)
        if (cpuCx(p) < D.tower.x || (feet(p) > D.tower.y + 2 && cpuCx(p) < D.tower.x + 90)) { if (!p.grounded) return air(out, p, D.tower.x + 40, 6); if (p.grounded && g.y > 232) return out; if (feet(p) > g.y + 30) { cpuSteer(out, p, g.x, 6); out.jump = tap(p); return out; } out.right = true; if (cpuCx(p) > g.x + 44) out.jump = tap(p); return out; }
        cpuSteer(out, p, to, 8); if (Math.abs(cpuCx(p) - to) < 24 && M.ph === 'tower' && b.side === k && !b.pulled && Math.abs(b.th) < 0.9 * (0.12 + b.hits * 0.12)) out.act = !CPU.last[p.id].act; return out;
      }
      if (M.ph === 'board') { if (M.cars[0].on[p.id]) { cpuSteer(out, p, M.cars[0].x + 110 + p.id * 40, 8); return out; } if (!p.grounded) return air(out, p, M.cars[0].x + 60, 6); out.right = true; if (cpuCx(p) > D.tower.x + D.tower.w - 18) out.jump = tap(p); return out; }
      if (M.ph === 'depart' || M.ph === 'train') { if (M.ph === 'depart' && M.cars[0].on[p.id] && M.dep < 0.8) return out; return train(st, p, o, M, info); }
      if (M.ph === 'show') { const q = M.show, has = D.spot.findIndex(x => Math.abs(cpuCx(o) - x) < 30), want = pair ? p.id : has >= 0 ? 1 - has : st.seat === undefined ? p.id : st.seat;   // (wherever the person stands, also on this one's own plate: it takes the other, and never after the same time, or two polite ones would dance to and fro)
        if (st.seat === undefined || cpuFor(st, 'seat', want !== st.seat && Math.abs(o.vx) < 60, dt) > (st.think || 0.5)) { st.seat = want; st.think = 0.4 + Math.random(); } const k = st.seat; cpuSteer(out, p, D.spot[k], 9); const n = q.q.find(n => n.i === k && !n.out); if (n && !n.aim) n.aim = (Math.random() - 0.5) * 0.12; if (n && n.t < n.aim + 0.01 && Math.abs(cpuCx(p) - D.spot[k]) < 26) out.act = !CPU.last[p.id].act; return out; }
      if (M.ph !== 'walk') return out;

      // a person who is far behind: stay near them, and after a while walk back to them (the picture holds only so much, and
      // somebody who runs off drags it along)
      if (o.alive) st.oAt = [ox, feet(o)];
      if (!pair && !info.person && st.oAt && !(x > 141 && x < 178 && st.oAt[0] > 141)) {
        const ox = st.oAt[0], ahead = x - ox, clear = !D.pits.some(q => q[0] / T < x + 1 && q[1] / T > ox - 1) && x < 214 && feet(p) < 28 * T; if (ahead < 6.5) st.waits = false; else if (ahead > 10) st.waits = true;
        if (Math.abs(ox - (st.sawX === undefined ? -99 : st.sawX)) > 1.5) { st.sawX = ox; st.sawT = 0; } else st.sawT += dt;
        const firm = p.grounded && !D.pits.some(q => cpuCx(p) > q[0] - 60 && cpuCx(p) < q[1] + 30); if (st.waits && firm && so.m !== 'drum' && !M.rolls.some(q => !q.out && Math.abs(q.x - cpuCx(p)) < 90)) { if (st.sawT > 5 && clear && ahead > 6) return go(st, p, ox + 4.5); if (st.sawT > 2.5) cpuSay(p, M.dog.ph === 'run' ? 'I wait for you here!' : 'No hurry, I am right here!', 2.4); if (p.face > 0) out.left = true; return out; }
      }

      // rolling pumpkins: hop over (or onto) them
      if (p.grounded) for (const c of [74, 92]) if (x > c - 3 && x < c && M.rolls.some(q => !q.out && q.x > (c - 2) * T && q.x < (c + 8.5) * T)) { if (x > c - 1.2) out.left = true; return out; }
      const r = M.rolls.find(q => !q.out && q.x > cpuCx(p) - 8 && q.x - cpuCx(p) < 74 && Math.abs(q.y - feet(p) + 14) < 46); if (r && p.grounded) { out.right = true; out.jump = tap(p); return out; }
      // 1 the old gate
      const dig = k => M.digs.find(d => d.kind === k);
      if (!dig('skull').done) return digAt(st, p, dig('skull'), pair ? (p.id ? 1 : -1) : so.d === dig('skull') && so.m === 'dig' ? -so.side : x < 14.5 ? -1 : 1);
      if (M.gate < 0.72) {
        const b = small(M, p, o, info, 0, 36); if (b) return digAt(st, p, b, 1);
        const R = dig('ribs'), A = dig('arms'), left = [R, A].filter(d => !d.done); if (!left.length) return go(st, p, 36.4 - p.id * 0.9);
        const mine = left.length < 2 ? left[0] : pair ? (p.id ? A : R) : so.m === 'dig' && so.d === R ? A : so.m === 'dig' && so.d === A ? R : ox > 29.6 ? R : A, side = so.m === 'dig' && so.d === mine ? -so.side : p.id ? 1 : -1; return digAt(st, p, mine, side);
      }
      if (!dig('legs').done) { const b = small(M, p, o, info, 38, 45); if (b) return digAt(st, p, b, 1); return digAt(st, p, dig('legs'), so.m === 'dig' && so.d === dig('legs') ? -so.side : p.id ? 1 : -1); }
      // 2 fetch
      if (M.dog.ph === 'pop') return out;
      if (M.dog.ph === 'run') return go(st, p, Math.min(x + 9, 104));
      if (M.dog.ph !== 'pal') { if (x < 97.8) return go(st, p, 98.8); return yard(st, p, o, M); }
      if (M.gate2 < 0.72) return go(st, p, 110.6 - p.id);
      // 3 stones that dance
      if (x < 140.9 && !(p.grounded && x > 140.8)) {
        const b = small(M, p, o, info, 115, 121); if (b) return digAt(st, p, b, 1);
        if (x < 120.4) return go(st, p, 121.3 - p.id * 0.2, 5);
        const S = [{ x: 118 * T, w: 4 * T, y: D.gy, ok: true }, ...M.stones.map(m => ({ x: m.x, w: m.w, y: m.y, ok: m.k > 0.55 && !m.shake })), { x: 141 * T, w: 90, y: D.gy, ok: true }];
        if (!p.grounded) { const g = S[st.hop] || S[7]; out.jump = false; cpuSteer(out, p, g.x + Math.min(g.w / 2, 30), 5); return out; }
        const i = S.findIndex(q => cpuCx(p) > q.x - 12 && cpuCx(p) < q.x + q.w + 12), n = S[i + 1]; if (i < 0 || !n) { out.right = true; return out; } const e = S[i].x + S[i].w - 12, fresh = i > 0 || M.stones[i] && ((M.beatN - i) % 6 + 6) % 6 < 1.5;   // (the first hop waits for the wave; out there one never stops)
       
        if (n.ok && fresh) { out.right = true; if (cpuCx(p) > e - 14) { out.jump = tap(p); st.hop = i + 1; } } else if (i === 0) cpuSteer(out, p, e - 8, 4); else cpuSteer(out, p, Math.min(e - 4, S[i].x + S[i].w / 2 + 12), 5); return out;
      }
      // the drums: whoever is over drums for the other (over: with both feet on the far ledge, also right at its edge, where a fall ends)
      for (const [g, far, a, b, l0, l1, floor] of [[0, 149.2, D.drums[0][0], D.drums[1][0], 0, 2, 24], [1, 171.2, D.drums[2][0], D.drums[3][0], 2, 6, 18]]) {
        const over = q => q.alive && (N(q) > 177.5 || (N(q) > far && feet(q) < 19 * T)); if (over(p) && (over(o) || M.kept[g])) continue;
        if (over(p)) { if (g === 0 || x > far) { const b0 = small(M, p, o, info, far, far + 6); if (!o.alive && b0) return digAt(st, p, b0, 1); if (p.grounded && Math.abs(cpuCx(p) - M.drums[g * 2 + 1].x) < 30) { cpuSay(p, 'Your turn! Up you come', 2.4); return { act: true }; } return go(st, p, b - 0.6, 7); } }
        if (g) { const b1 = small(M, p, o, info, 149, 157); if (b1) return digAt(st, p, b1, -1); }
        const me = over(o) || M.kept[g] ? false : pair ? p.id === 1 - g : so.m !== 'drum';
        if (me) { if (p.grounded && Math.abs(cpuCx(p) - M.drums[g * 2].x) < 30 && Math.abs(feet(p) - M.drums[g * 2].y) < 8) { cpuSay(p, 'I drum, you climb!', 2.4); return { act: true }; } return go(st, p, a - 0.6, 7); }
        const L = M.lifts.slice(l0, l1), S = [{ x: (g ? 154 : 142) * T, w: (g ? 4 : 2.4) * T, y: floor * T, ok: true }, ...L.map(m => ({ x: m.x, w: m.w, y: m.y, ok: m.k > 0.93 })), { x: (g ? 171 : 149) * T, w: 6 * T, y: 18 * T, ok: true }];
        if (p.grounded && !g && x < 142) return go(st, p, 143.6); if (p.grounded && g && x < 153) return go(st, p, 156.6);
        if (!M.drumK[g] && p.grounded && Math.abs(feet(p) - floor * T) < 8) return go(st, p, g ? 157.2 : 143.9, 8);
        if (!g && p.grounded && feet(p) > floor * T - 8 && x > 144.6) return go(st, p, 143.6);   // (slipped off: back to where the climb begins)
        return hops(st, p, S, S[S.length - 1].x + 60);
      }
      // 4 hush
      if (x < 213.6 && !M.hole.k) {
        const h = M.hush; if (x > 181 && x < 212.6 && !h.done) { const b = small(M, p, o, info, 183, 213); if (h.on && (h.ph === 'look' || (h.ph === 'warn' && h.t > 0.14 + p.id * 0.08))) { if (!p.grounded) out.jump = false; return out; } const hedge = [189, 197, 205].find(c => c - x > 0 && c - x < 3), left = h.on ? h.ph === 'away' ? h.len - h.t + 0.5 : 0.4 : 9; if (hedge && left < 0.95 && p.grounded) { cpuSteer(out, p, (hedge - 2.4) * T, 20); return out; } if (b && h.ph === 'away') return digAt(st, p, b, 1); return go(st, p, 213.9); }
        return go(st, p, x < 181.5 ? 184 : 215.4 + p.id);
      }
      // 5 the catacombs
      if (feet(p) < 28 * T && x < 250) { if (!p.grounded) return air(out, p, 217 * T); return go(st, p, M.hole.k ? 216.5 : 215.5 + p.id); }
      if (!dig('xylo').done) { const b = small(M, p, o, info, 212, 218); if (b) return digAt(st, p, b, 1); return digAt(st, p, dig('xylo'), so.m === 'dig' && so.d === dig('xylo') ? -so.side : p.id ? 1 : -1); }
      if (x < 248.8 && feet(p) > 28 * T) {
        const B = M.barsM, u = B.findIndex(m => !m.played), S = [{ x: 219 * T, w: 9 * T, y: D.base, ok: true }, ...B.map(m => ({ x: m.x, w: m.w, y: m.y, ok: m.k > 0.6 })), { x: 249 * T, w: 4 * T, y: D.base, ok: true }]; let to;
        if (x < 226 && p.grounded) return go(st, p, 227); if (u < 0 || (o.alive && ox > B[u].x / T + 2.5 && u < M.bars)) to = u < 0 || u === 8 ? S[10].x + 50 : B[u].x + 24; else if (u < 0) to = S[10].x + 50 + p.id * 24; else if (u % 2 === p.id) to = B[u].x + 24; else { to = u > 0 ? B[u - 1].x + 24 : S[0].x + S[0].w - 40; if (cpuFor(st, 'bar' + u, o.alive, dt) > 2.5) cpuSay(p, (p.id ? 'Orange' : 'Blue') + ' rib is yours!', 2.4); }
        return hops(st, p, S, to);
      }
      if (!dig('horn').done) return digAt(st, p, dig('horn'), so.m === 'dig' && so.d === dig('horn') ? -so.side : p.id ? 1 : -1);
      if (feet(p) > 24 * T + 4 || (!p.grounded && x < 262.6)) return shaft(st, p, M);
      // 6 the hill that is a skull
      const b = small(M, p, o, info, 262, 268); if (b) return digAt(st, p, b, 1);
      const g = M.g, to = g.x + (p.id ? 22 : -22); if (g.head.on[p.id]) { cpuSay(p, 'Hop on!', 2); cpuSteer(out, p, to, 8); return out; } if (!p.grounded) return air(out, p, to, 6); if (cpuCx(p) < g.x - 118) return go(st, p, (g.x - 100) / T, 8); if (cpuCx(p) > g.x + 118) return go(st, p, (g.x + 100) / T, 8); out[cpuCx(p) > g.x ? 'left' : 'right'] = true; out.jump = tap(p); return out;   // (also from the far side, for whoever ran past)
    },
  });
})();
