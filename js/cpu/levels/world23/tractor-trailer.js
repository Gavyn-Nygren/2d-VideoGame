/* Pip & Bo - Computer partner brain for 23-1 Tractor & Trailer (mode 'haytractor'). */
'use strict';

(() => {
  /* 23-1 Tractor & Trailer. The driver holds the gas, hops what lies on the road, honks at sheep and crows, eases off before
     a jump that is too fast, keeps the wagon under the combine's spout, and inside the twister flies to the king first. Bo
     runs to whatever is about to fall off or fly past and forks it back, and lies on the load when it shakes. */
  cpuBrain('haytractor', {
    reset(S) { S.hop = 0; S.act = 0; S.lie = 0; S.dir = 0; S.dirT = 9; },
    // Bo stops for a moment before turning round: things fly past on both sides, and running after each would be a tremble
    think(S, p, o, dt, info) {
      const out = this.plan(S, p, o, dt, info); if (p.id === 0) return out; const d = (out.right ? 1 : 0) - (out.left ? 1 : 0); S.dirT += dt; if (d && d === -S.dir && S.dirT < 0.3) { delete out.left; delete out.right; } else if (d) { S.dir = d; S.dirT = 0; } return out;
    },
    plan(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.T || info.intro || st.fail || st.ph === 'win' || st.ph === 'top') return out; const R = RIDE, C = st.C, f = st.f, x = st.T.x, v = st.v; S.hop = Math.max(0, S.hop - dt); S.act = Math.max(0, S.act - dt); S.lie = Math.max(0, S.lie - dt); const act = t => { if (S.act <= 0) { S.act = t; out.act = 'tap'; } };
      if (p.id === 0) {
        if (st.ph === 'air') { const A = st.air, W = [st.W.x, st.W.y - 110], L = A.o.filter(q => q.load && q.z > -0.75), K = L.find(q => q.kind === 'king'), q = K || L.sort((a, b) => Math.hypot(a.x - W[0], a.y - W[1]) - Math.hypot(b.x - W[0], b.y - W[1]))[0]; if (!q) return out; const lead = q.x - Math.sin(q.ph) * q.r * q.v * 0.25, dx = clamp(lead, C.eye - 330, C.eye + 330) - W[0] - A.vx * 0.3, dy = q.y + 24 - W[1] - A.vy * 0.3; if (dx > 26) out.right = true; else if (dx < -26) out.left = true; if (dy < -22) out.up = true; else if (dy > 22) out.down = true; return out; }
        // how fast
        let want = 460; if (st.para) { const q = st.fly.filter(k => k.hang && k.y > st.W.y - 220).sort((a, b) => a.y - b.y)[0]; want = q ? (q.x - st.W.x > (q.y - st.W.y + 120) / 190 * 210 ? 460 : 60) : 460; } const cb = st.combine; if (cb && cb.x < cb.x1 && cb.x > x - 900) { const d = cb.x + 20 - st.W.x; want = clamp(cb.v + d * 1.5, 120, 460); } const tq = C.toss.find(q => q.n < q.items.length && st.W.x > q.x - 420 && st.W.x < q.x + 330); if (tq && !st.tw) want = Math.min(want, 270); if (st.baler) want = Math.min(want, 330);
        if (v < want) out.right = true; else if (v > want + 40) out.left = true;
        // what lies on the road
        const lead = 96 + Math.max(0, v) * 0.1; for (const k of C.things) { if (k.hit || k.gone || k.x < x + 40 || k.x > x + 620) continue; const w = k.k === 'mud' ? k.w / 2 : 14; if (['log', 'tree', 'mud'].includes(k.k) || (k.k === 'drop' && k.on)) { if (k.x - w - x < lead && k.x - w - x > 60 && S.hop <= 0 && v > 90) { S.hop = 0.3; } } if (k.k === 'sheep' && k.x - x < 430 && st.horn <= 0) act(0.7); } if (S.hop > 0.1) out.jump = true;
        if (st.crow.some(c => c.st === 'sit' && c.t > 0.8) && st.horn <= 0) act(1.4); return out;
      }
      // Bo
      const B = st.bo, go = (tx, m = 14) => { const d = tx - B.x; if (Math.abs(d) < m) return true; out[d > 0 ? 'right' : 'left'] = true; return false; }; const [bx, by] = R.toW(st, B.x, B.y - 34);
      let T = null, best = 1e9; for (const q of st.fly) { if (q.lie || q.got) continue; const [lx, ly] = R.toL(st, q.x + (q.vx - v) * 0.12, q.y + q.vy * 0.12), miss = Math.abs(lx) > 150 || q.off; if (ly < -300 || ly > 60 || !miss || Math.abs(lx) > 330) continue; if (Math.hypot(q.x - bx, q.y - by) < 150 && B.cd <= 0) { out.act = 'tap'; return out; } const s = Math.abs(lx - B.x); if (s < best) { best = s; T = lx; } }
      for (const c of st.crow) if (c.st !== 'off' && Math.hypot(c.x - bx, c.y - by) < 105 && B.cd <= 0) { act(0.45); return out; } for (const c of st.crow) if (T === null && (c.st === 'sit' || c.st === 'lift') && c.b) T = c.b.x;
      if (T === null) for (const b of st.load.b) if (b.im && (Math.abs(b.x) > 166 || (b.y < -130 && Math.abs(b.x) > 120))) { T = b.x; if (Math.abs(b.x - B.x) < 80) { if (B.cd <= 0) act(0.5); B.face !== Math.sign(b.x - B.x) && go(b.x, 2); return out; } }
      if (st.air) { for (const q of st.air.o) if (q.kind === 'cow' && q.z > 0.1 && Math.hypot(q.x - bx, q.y - by) < 130) { act(0.5); return out; } go(0, 60); return out; }
      const shake = st.gust !== 0 || st.air0 > 0.06 || (st.tw && x - st.tw.x < 520) || C.gaps.some(g => g.x0 > st.W.x + 60 && g.x0 - st.W.x < 340); if (shake && T === null) S.lie = 0.35; if (S.lie > 0) { const K = st.load.b.find(b => b.kind === 'king'); if (B.on && (!K || Math.abs(K.x - B.x) < 120 || go(K.x, 100))) out.down = true; return out; }
      if (T !== null) go(clamp(T, -160, 156)); else go(Math.sin(G.clock * 0.6) * 60, 40); return out;
    },
  });
})();
