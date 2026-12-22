/* Pip & Bo - Computer partner: 16-1 Conveyor Belt Chaos (js/levels/world16/conveyor-belt-chaos.js). It collects the sweets
   of its own colour and throws them at the ball, tosses the partner theirs when its own half is done, goes to the levers in
   time, keeps out of the way of the presses, the sour ones and the ball, and on the roofs it hops with its partner and ducks.
   The way from belt to belt comes from a small map of which surface can be reached from which (cbeltRoads). */
'use strict';

let _cbeltRoads = null;
function cbeltRoads(C0) { // for every surface: where you can get to from it, and between which x
  if (_cbeltRoads) return _cbeltRoads; const R = C0.S.map(() => []), S = C0.S.filter(s => s.k === 'belt' || s.k === 'deck'), at = (s, x) => s.y0 + (s.y1 - s.y0) * clamp((x - s.x0) / (s.x1 - s.x0), 0, 1);
  for (const a of S) for (const b of S) { if (a === b || b.x0 > a.x1 + 400 || b.x1 < a.x0 - 400) continue; const x0 = Math.max(a.x0, b.x0), x1 = Math.min(a.x1, b.x1), m = (x0 + x1) / 2, dy = at(a, clamp(m, a.x0, a.x1)) - at(b, clamp(m, b.x0, b.x1));
    if (x1 - x0 > 34) { if (dy > 10 && dy < 172) R[a.id].push({ k: 'up', to: b.id, x0: x0 + 14, x1: x1 - 14, c: 0.6 }); else if (dy > 172 && a.floor) for (const n of C0.N) if (n.y === a.y0 && n.x > x0 - 70 && n.x < x1 + 70 && dy < 316) R[a.id].push({ k: 'spring', to: b.id, x0: n.x - 12, x1: n.x + 12, c: 0.9, tx: clamp(n.x, x0 + 20, x1 - 20) }); if (dy < -10 && !a.floor) R[a.id].push({ k: 'down', to: b.id, x0: x0 + 14, x1: x1 - 14, c: 0.3 - dy / 1500 }); }
    else if (Math.abs(dy) < 130) { const right = b.x0 >= a.x1 - 40, gap = right ? b.x0 - a.x1 : a.x0 - b.x1; if (gap < 190 && gap > -40) R[a.id].push({ k: gap < 6 && Math.abs(dy) < 14 ? 'walk' : 'gap', to: b.id, right, x0: right ? a.x1 - 26 : a.x0, x1: right ? a.x1 : a.x0 + 26, c: 0.5, tx: right ? b.x0 + 30 : b.x1 - 30 }); } }
  return (_cbeltRoads = R);
}
function cbeltRoad(C0, from, to, x) { // the first step on the way from one surface to another
  if (from === to) return null; const R = cbeltRoads(C0), best = new Map([[from, 0]]), first = new Map(), open = [[0, from, x]]; for (let n = 0; n < 60 && open.length; n++) { open.sort((a, b) => a[0] - b[0]); const [c, s, sx] = open.shift(); if (s === to) return first.get(s); if (c > best.get(s)) continue; for (const e of R[s]) { const ex = clamp(sx, e.x0, e.x1), k = c + e.c + Math.abs(ex - sx) / 270; if (k < (best.has(e.to) ? best.get(e.to) : 6)) { best.set(e.to, k); first.set(e.to, s === from ? e : first.get(s)); open.push([k, e.to, ex]); } } } return first.get(to) || undefined;
}
cpuBrain('conveyor', {
  think(st, p, o, dt, info) {
    const M = G.mst, X = MODES.conveyor.test, k = p.id, q = M.q[k], mate = M.q[1 - k], B = M.b, C0 = M.C, out = {}, last = CPU.last[k], lag = (1 - info.skill) * 0.14, solo = !cpuOn(1 - k), me = (M.brain = M.brain || [{ t: 0 }, { t: 0 }])[k];
    if (M.done || q.stun > 0 || q.s === 'fly' || q.s === 'roll' || q.s === 'flat') return out; me.t -= dt;
    if (B.s === 'ride' || B.s === 'leap') { // on the roofs
      if (B.s === 'leap') return out; for (const w of C0.O) { if (w.x < B.x - 160) continue; if (w.x > B.x + 420) break;
        if (w.duck && !M.ob[w.id + 'h' + k]) { const d = w.x - q.x; if (d < 150 - lag * 260 && d > -26) out.down = true; }
        const e = w.k === 'gap' ? w.x - 46 : w.hop ? w.x - B.R * 0.62 - 62 : 0; if (e && !(w.hop && M.ob[w.id]) && B.x > e + lag * 160 && B.x < e + (w.k === 'gap' ? 60 : 110) && !B.both && q.h < 4 && !last.jump && !out.down) out.jump = true; }
      if (M.t - (mate.hopT || -9) < 0.3 && M.t - mate.hopT > 0.05 + lag * 0.6 && !B.both && q.h < 4 && !last.jump && !out.down) out.jump = true; return out; }
    // ---- what to do
    const near = (l, slack = 0) => Math.abs(l.x - q.x) + Math.abs(l.y - q.y) * 1.5 <= Math.abs(l.x - mate.x) + Math.abs(l.y - mate.y) * 1.5 + (k ? -1 : 1) + slack; let goal = null; const need = CBELT.need[B.layer], mine = B.layer > 2 || B.n[k] < need, his = B.layer < 3 && B.n[1 - k] < need;
    const lever = C0.L.find(l => { if (!X.use(M, l, k)) return false; if (l.k === 'start' || l.k === 'lift') return true; if (l.k === 'flap') return B.x > C0.V[l.ref].x0 - 1250 + lag * 1500; const late = solo ? 0 : 0; void late; if (l.k === 'flip') return near(l) && (l.ref === 1 ? M.lift[1].s !== 'low' || B.y < 1100 : true); const x = C0.P[l.ref].x; return B.x > x - 420 && M.press[l.ref].hold < 0.8 && near(l); });
    if (lever) goal = { x: lever.x, y: lever.y, lever };
    const reach = i => Math.abs(i.x - q.x) + Math.abs(i.y - q.y) * 1.7; if (!goal) { if (q.stack.length < CBELT.most) { let bd = 900; for (const i of M.I) { if (i.dead || i.c === 2 || i.c === 1 - k || i.s === null) continue; const s = C0.S[i.s], v = X.v(M, s), end = v > 0 ? s.x1 - i.x : i.x - s.x0; if (B.layer < 3 && s.side && end < 60) continue; const back = B.layer === 3 && i.x < B.x - 200 ? 400 : 0, d = reach(i) + back + (i === me.item ? -60 : 0); if (d < bd) { bd = d; goal = { x: i.x + v * Math.min(0.8, Math.abs(i.x - q.x) / 300) * 0.4, y: i.y, item: i, s: i.s }; } } } if (!goal || q.stack.length >= 3 && Math.hypot(B.x - q.x, B.y - q.y) > 540) goal = { x: B.x + (k ? 170 : 90) * (B.vx < -20 ? -1 : 1), y: B.y + B.R - 165, ball: 1 }; if (B.layer === 3 && !goal.lever && q.x < B.x + 40) goal = { x: B.x + 300, y: B.y - 80, ball: 1 }; }
    me.item = goal.item; const thr = q.stack.length && Math.hypot(B.x - q.x, B.y - q.y) < CBELT.reach - 20 && (mine || his || q.stack.length > 2);
    if (goal.lever && q.lvr === goal.lever) { const l = goal.lever; if (l.k === 'start' || l.k === 'lift') out.act = true; else if (l.k === 'press') { if (B.x > C0.P[l.ref].x - 215 + lag * 260 && !last.act) out.act = true; } else if (!last.act) out.act = true; return Math.abs(l.x - q.x) > 24 ? Object.assign(out, l.x > q.x ? { right: true } : { left: true }) : out; }
    if (thr && !q.lvr && q.cd <= 0 && Math.random() < 0.5 - lag * 1.6) out.act = !last.act || q.stack.length > 0;
    else if (!q.stack.length && !mine && his && !last.act && q.cd <= 0 && mate.stack.length < 3 && M.I.some(i => i.c === 1 - k && Math.hypot(i.x - q.x, i.y - q.y) < 52)) out.act = true;
    // ---- how to get there
    const dirTo = (x, slack = 8) => { if (x > q.x + slack) out.right = true; else if (x < q.x - slack) out.left = true; };
    if (q.s === 'ball') { const up = goal.y < q.y - 30; if (goal.ball || (thr && q.t < 0.8)) return out; if (q.t > 0.25) { dirTo(goal.x, 4); if (up && !last.jump) out.jump = true; } return out; }
    if (q.s === 'air') { const e = me.e; if (last.jump && q.vy < 0) out.jump = true; if (e) { const s = C0.S[e.to], a = s.x0 + 16, z = s.x1 - 16; if (e.k === 'gap') dirTo(e.tx, 6); else dirTo(clamp(goal.x, Math.max(a, q.x - 60), Math.min(z, q.x + 60)), 10); if (q.x < a) { delete out.left; out.right = true; } else if (q.x > z) { delete out.right; out.left = true; } } else dirTo(goal.x, 14); return out; }
    const s = C0.S[q.on]; let to = goal.s; if (to === undefined) { let bd = 1e9; for (const t of C0.S) { if ((t.k !== 'belt' && t.k !== 'deck') || goal.x < t.x0 - 40 || goal.x > t.x1 + 40) continue; const d = Math.abs(X.y(M, t, goal.x) - goal.y) + (t.m ? 30 : 0); if (d < bd) { bd = d; to = t.id; } } }
    if (me.t <= 0 || me.from !== q.on || me.to !== to) { me.t = 0.35; me.from = q.on; me.to = to; me.e = to === undefined || !s ? null : cbeltRoad(C0, q.on, to, q.x); if (me.e === undefined) { me.e = null; me.lost = 1; } else me.lost = 0; } const e = me.e, ov = X.v(M, s);
    if (!e) dirTo(goal.x, goal.lever ? 12 : 7); else if (q.x < e.x0) out.right = true; else if (q.x > e.x1) out.left = true; else if (e.k === 'up' || e.k === 'gap') { if (!last.jump) out.jump = true; if (e.k === 'gap') { if (e.right) out.right = true; else out.left = true; } } else if (e.k === 'walk') { if (e.right) out.right = true; else out.left = true; } else if (e.k === 'down') { if (!last.down) out.down = true; }
    // ---- what to keep clear of
    for (const i of M.I) if (i.c === 2 && !i.dead && Math.abs(i.y - q.y) < 40) { const d = i.x - q.x, close = d * ((out.right ? 1 : out.left ? -1 : 0) * 270 + ov - (i.s === null ? 0 : X.v(M, C0.S[i.s]))); if (Math.abs(d) < 74 - lag * 120 && close > 0 && !last.jump) { out.jump = true; delete out.down; } }
    if (s.m || s.floor) { for (const [i, P] of C0.P.entries()) { const r = M.press[i], d = P.x - q.x, v = out.right ? 1 : out.left ? -1 : 0; if (Math.abs(q.y - P.y) < 30 && r.hold < 0.4) { if (Math.abs(d) < 80) { if (r.s === 'warn') { delete out.left; delete out.right; out[d > 0 ? 'left' : 'right'] = true; } } else if (Math.abs(d) < 125 && v === Math.sign(d) && (r.s === 'warn' || r.s === 'slam' || r.t > 0.9)) { delete out.left; delete out.right; } } }
      const d = q.x - B.x, m = B.vx * Math.sign(d); if (s.m && Math.abs(d) < B.R + 62 && Math.abs(q.y - B.y - B.R) < 40 && (m > 14 || (d < 0 ? out.right : out.left)) && !last.jump) { out.jump = true; delete out.down; } }
    void st; void o; return out;
  },
});
