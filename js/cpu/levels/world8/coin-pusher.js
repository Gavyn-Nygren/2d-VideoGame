/* Pip & Bo - Computer partner: coin pusher (js/levels/world8/coin-pusher.js). It looks where most coins lie on the way to its
   own edge, gets behind them and charges, or stomps when the edge is too near for a charge. Golden balls, towers and the bell
   come first when it is about as near as you are; it knocks you over when you stand in the way. It sees you a little late. */
'use strict';

(() => {
  const D = [-1, 1], C = COIN;
  const SK = s => { const e = clamp((0.6 - s) / 0.25, 0, 1); return { lag: 0.1 + 0.25 * (1 - s), think: 0.16 + 0.5 * (1 - s) + 0.2 * e, wait: 0.05 + 0.5 * (1 - s) * (1 - s) + 0.18 * e, fight: (0.25 + 1.6 * s * s) * (1 - 0.4 * e), aim: 34 * (1 - s), want: 0.35 + 0.65 * s - 0.15 * e, nap: 0.5 * (1 - s) + 0.2 * e }; }; // (e: slower still on Easy)
  // how much a charge from x would bring
  function worth(st, x, d) { let n = 0; for (const q of st.w.b) { if (q.kind === 'hero' || q.y > C.bed + 4) continue; const u = (q.x - x) * d; if (u < 6 || u > 165) continue; const left = d < 0 ? q.x - C.L : C.R - q.x; n += (left < 130 ? 1.1 : left < 430 ? 1.5 : 1) * (q.kind === 'ball' ? 8 : 1) * (q.y > C.bed - 50 ? 1 : 0.4); } return n; }
  function plan(st, S, me, ov, d, sk) {
    let best = null; const put = (o, s) => { if (!best || s > best.s) best = Object.assign(o, { s }); }, far = x => Math.abs(x - me.x) * 0.05;
    for (let x = C.L + 40; x <= C.R - 40; x += 26) { const room = d < 0 ? x - C.L : C.R - x; if (room < 60) continue; put({ kind: 'coins', x, room }, worth(st, x, d) - far(x) + (S.goal && S.goal.kind === 'coins' && Math.abs(S.goal.x - x) < 20 ? 2 : 0)); }
    if (S.eye) for (const q of st.w.b) if (q.kind === 'ball' && q.y > C.bed - 140) { const mine = q.giant ? 40 : 16; put({ kind: 'ball', q, x: q.x - d * (q.r + 20) }, mine - far(q.x)); }
    if (S.eye) for (const q of st.towers) if (q.st === 'stand') put({ kind: 'tower', q, x: q.x - d * 52 }, 15 - far(q.x));
    if (S.eye && st.bell && st.bell.cd < 0.5) put({ kind: 'bell', x: st.bell.x }, 22 - far(st.bell.x));
    return best;
  }
  cpuBrain('coin', {
    noIdleStop: true,
    bubblePos(p) { const s = G.mst && G.mst.pl && G.mst.pl[p.id]; if (!s) return { x: cpuCx(p), y: p.y }; const c = coinPt(s.x, s.y - 34); return { x: c[0], y: c[1] }; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.pl || !st.w) return out; if (info.frozen) { S.nap = (1 - info.skill) * 0.4; return out; } if (S.nap > 0) { S.nap -= dt; return out; }
      const sk = SK(info.skill), me = st.pl[p.id], ov = st.pl[o.id], d = D[p.id], ox = cpuLag(S, 'ox', ov.x, sk.lag), oy = cpuLag(S, 'oy', ov.y, sk.lag); if (me.st === 'out' || me.st === 'stun') { S.goal = null; return out; }
      if (cpuChance(sk.nap, dt)) { S.nap = 0.15 + Math.random() * 0.4; return out; }
      if ((S.pt = (S.pt || 0) - dt) <= 0 || !S.goal) { S.pt = sk.think; S.eye = Math.random() < sk.want; S.goal = plan(st, S, me, ov, d, sk); S.off = (Math.random() * 2 - 1) * sk.aim; }
      const g = S.goal; if (!g) return out; if (g.kind === 'ball') { if (g.q.y > C.bed + 8) { S.goal = null; return out; } g.x = g.q.x - d * (g.q.r + 20); }
      const key = v => { if (v > 0) out.right = true; else if (v < 0) out.left = true; }, act = v => { key(v); if (!CPU.last[p.id].act) out.act = 'tap'; }, room = d < 0 ? me.x - C.L : C.R - me.x, dx = g.x + (g.kind === 'coins' ? S.off || 0 : 0) - me.x, back = d > 0 ? me.x - C.L : C.R - me.x;
      // the other one stands right there: knock them over, best of all over an edge
      const ex = ox - me.x, near = Math.abs(ex) < 78 && Math.abs(oy - me.y) < 22 && ov.ghost <= 0 && ov.st !== 'out' && ov.st !== 'stun'; if (near && me.cd <= 0 && me.st === 'run' && me.sup) { const s = Math.sign(ex) || 1, lip = s < 0 ? ox - C.L : C.R - ox, mine = s < 0 ? me.x - C.L : C.R - me.x; if (mine > 120 && cpuChance(sk.fight * (lip < 150 ? 2.4 : 1), dt)) { act(s); return out; } }
      // too near to an edge it is not going for: back
      if (back < 26 && me.st === 'run') { key(d); if (me.sup) out.jump = 'tap'; return out; }
      if (me.st === 'stomp') { key(d); return out; }
      if (!me.sup) { // in the air: a stomp over a bank by the own edge
        if (S.stomp && me.vy > -90 && me.y < C.bed - 46) { S.stomp = 0; act(d); return out; } if (g.kind === 'bell') { key(Math.abs(dx) > 5 ? dx : 0); out.jump = me.vy < 0; return out; } key(Math.abs(dx) > 8 ? dx : 0); out.jump = me.vy < 0; return out;
      }
      S.stomp = 0; if (g.kind === 'bell') { key(Math.abs(dx) > 7 ? dx : 0); if (Math.abs(dx) < 22 && !CPU.last[p.id].jump) out.jump = 'tap'; S.stuck = Math.abs(me.vx) < 25 && Math.abs(dx) > 20 ? (S.stuck || 0) + dt : 0; if (S.stuck > 0.2) { out.jump = 'tap'; S.stuck = 0; } return out; }
      const ready = Math.abs(dx) < (g.kind === 'coins' ? 15 : 24) || (g.kind !== 'coins' && (g.x - me.x) * d > 0 && Math.abs(g.x - me.x) < 60);
      if (ready) { if ((S.w = (S.w || 0) + dt) < sk.wait || me.cd > 0) { key(me.cd > 0 && room > 90 ? d : 0); return out; } S.w = 0; S.pt = Math.min(S.pt, 0.12); if (room > 178 || (g.kind === 'ball' && room > 130) || g.kind === 'tower') act(d); else { S.stomp = 1; out.jump = 'tap'; key(0); } return out; }
      key(dx); S.stuck = Math.abs(me.vx) < 40 ? (S.stuck || 0) + dt : 0; if (S.stuck > 0.16) { out.jump = 'tap'; S.stuck = 0; } return out;
    },
  });
})();
