/* Pip & Bo - Computer brain for 13-4 Broomstick Race (mode 'broom').
   It flies like a person with the keys. A few times a second it looks at what the picture shows ahead of its broom and lays a
   path through it: columns 44 px apart, each with a score for every height (how close to a wall, a bell, a bat where it will
   be by then; rings and potions pull). It can only climb and dive as fast as the rules let it. Then it steers for the path.
   It never reads the other player's keys. Easy sees less far, aims loosely, misses some moving things, casts late and slows down when it is well in front. */
'use strict';

(() => {
  const SK = {
    easy: { react: 0.4, cols: 7, noise: 26, room: 6, miss: 0.35, fast: 0.35, cast: [2.5, 6], ring: 0.6, wait: 110 },
    normal: { react: 0.24, cols: 10, noise: 13, room: 11, miss: 0.12, fast: 0.7, cast: [0.9, 2.6], ring: 0.9, wait: 800 },
    hard: { react: 0.1, cols: 14, noise: 2, room: 16, miss: 0, fast: 1, cast: [0.2, 0.8], ring: 1, wait: 1e9 },
  };
  const skOf = s => (s <= 0.4 ? SK.easy : s < 0.9 ? SK.normal : SK.hard), DX = 44, DY = 18, ROW = 40;

  function plan(S, st, me, sk) {
    const B = BROOM, c = st.c, v = Math.max(200, me.v), y0 = me.y - ROW / 2 * DY, vm = B.vy0 - B.vyK * (Math.min(v, 520) - 200), reach = Math.max(1, Math.floor(vm * 0.86 * DX / v / DY)), free = me.ghost > 0.8;
    let cost = new Float64Array(ROW).fill(1e9), from = []; cost[ROW / 2] = 0;
    const its = c.items.filter(it => it.x1 > me.x - 20 && it.x0 < me.x + sk.cols * DX + 60 && !(it.moves && S.miss.get(it) === undefined && (S.miss.set(it, Math.random() < sk.miss), false)) && !S.miss.get(it));
    for (let k = 1; k <= sk.cols; k++) {
      const x = me.x + k * DX, t = st.t + k * DX / v, shapes = []; for (const it of its) if (it.x0 < x + 50 && it.x1 > x - 50 && !(it.hitT > k * DX / v)) for (const p of it.shapes(t)) shapes.push([p, it.soft]);
      const next = new Float64Array(ROW).fill(1e9), bk = new Int16Array(ROW), hi = c.path(x) - B.top + 20, lo = c.f(x) - 30 - (c.n === 4 ? 40 : 0), want = c.path(x);
      const ring = c.rings.find(g => !g.got[me.id] && Math.abs(g.x - x) <= DX / 2), pot = me.spell ? null : c.pots.filter(q => q.off[me.id] <= 0 && Math.abs(q.x - x) <= DX / 2), zap = c.bolts.find(b => { const u = (t + b.ph) % b.per; return Math.abs(b.x - x) < 52 && u > 0.7 && u < 1.35; });
      for (let r = 0; r < ROW; r++) {
        const y = y0 + r * DY; if (y < hi || y > lo) continue; let q = Math.abs(y - want) * 0.012;
        for (const [p, soft] of shapes) { const d = B.far(p, x, y)[0] - B.r; if (soft) { if (d < 4) q += 9; } else if (free) continue; else if (d < sk.room) q += d < 0 ? 400 : 60 * (1 - d / sk.room) + 6; }
        if (zap && y > zap.y0 && y < zap.y1) q += 160; if (ring) { const d = Math.abs(y - ring.y); if (d < 26) q -= 26 * sk.ring; } if (pot) for (const p of pot) if (Math.abs(p.y - y) < 24) q -= 22;
        let b = 1e9, bi = r; for (let j = Math.max(0, r - reach); j <= Math.min(ROW - 1, r + reach); j++) { const w = cost[j] + Math.abs(j - r) * 0.5; if (w < b) { b = w; bi = j; } } if (b < 1e8) { next[r] = b + q; bk[r] = bi; }
      }
      from.push(bk); cost = next;
    }
    let r = 0; for (let i = 1; i < ROW; i++) if (cost[i] < cost[r]) r = i; const path = []; if (cost[r] < 1e8) for (let k = sk.cols - 1; k >= 0; k--) { path[k] = y0 + r * DY; r = from[k][r]; } S.path = path; S.px = me.x;
  }

  cpuBrain('broom', {
    noIdleStop: true,
    bubblePos(p) { const st = G.mst, r = st && st.R && st.R[p.id]; return r ? { x: r.x, y: r.y - (r.spell ? 78 : 48) } : null; },
    reset(S) { S.miss = new Map(); S.path = null; S.t = 0; },
    think(S, p, o, dt, info) {
      const st = info.mst, out = {}; if (!st || !st.c || !st.R.length) return out; const me = st.R[p.id], op = st.R[o.id], sk = skOf(info.skill);
      if (info.frozen) { S.miss = new Map(); S.path = null; S.t = info.skill >= 0.9 ? 0 : 0.2; S.fast = undefined; return out; } if (me.fin !== null) return out;
      if ((S.t = (S.t || 0) - dt) <= 0) { S.t = sk.react * (0.75 + Math.random() * 0.5); plan(S, st, me, sk); if (S.fast === undefined || Math.random() < 0.2) S.fast = Math.random() < sk.fast; S.off = (Math.random() * 2 - 1) * sk.noise; }
      if (S.path && S.path.length) { const u = (me.x - S.px) / DX + 0.9, i = clamp(Math.floor(u), 0, S.path.length - 1), j = Math.min(S.path.length - 1, i + 1), ty = S.path[i] + (S.path[j] - S.path[i]) * clamp(u - i, 0, 1) + S.off, d = ty - me.y, want = clamp(d * 5.5, -340, 340) - (me.wind || 0); if (want < me.vy - 45) out.up = true; else if (want > me.vy + 45) out.down = true; }
      // far in front it takes it easy, so that the race stays a race (never on Hard)
      const lead = me.x - op.x; if (S.fast && lead < sk.wait) out.right = true; else if (lead > sk.wait * 2.2) out.left = true;
      if (me.spell && me.spin <= 0) {
        if (S.at === undefined) S.at = sk.cast[0] + Math.random() * (sk.cast[1] - sk.cast[0]); const k = me.spell; let go = me.held > S.at;
        if (k === 'swap') go = go && op.x - me.x > 170 && op.fin === null; else if (k === 'pumpkin') go = go && op.pump <= 0 && op.ghost <= 0; else if (k === 'ghost') go = go && (me.held > S.at + 4 || st.bolts.some(b => b.to === me.id) || st.c.items.some(it => !it.soft && it.x0 > me.x && it.x0 < me.x + 160)); else go = go && me.pump <= 0;
        if (go && !CPU.last[p.id].act) { out.act = true; S.at = undefined; if (k === 'pumpkin') cpuSay(p, 'Pumpkin time!'); if (k === 'swap') cpuSay(p, 'Swap!'); }
      } else S.at = undefined;
      if (me.pump > 0 && !S.pm) cpuSay(p, 'Hey! I am a pumpkin!'); S.pm = me.pump > 0;
      return out;
    },
  });
})();
