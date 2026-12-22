/* Pip & Bo - Computer brain for 14-4 Raptor Race (mode 'raptor').
   It rides like a person with the keys: a few times a second it imagines a handful of things it could do next (run on, duck, hop now
   or in a moment, a long hop with a glide, a dive), follows each one second into the course it can see, and takes the one that gets
   farthest without a bump, with the most eggs and berries on the way. Dashes go into the rival, through something it can't clear, or
   into the last stretch. It never reads the other player's keys. Easy looks less often, overlooks things and saves its eggs. */
'use strict';

(() => {
  const SK = {
    easy: { react: 0.26, miss: 0.3, fast: 0.35, look: 0.8, late: 0.16, dash: 0.25, dive: 0, road: 2 },
    normal: { react: 0.14, miss: 0.1, fast: 0.75, look: 1, late: 0.07, dash: 0.6, dive: 0.4, road: 8 },
    hard: { react: 0.07, miss: 0.01, fast: 1, look: 1.15, late: 0, dash: 1, dive: 1, road: 12 },
  };
  const skOf = s => (s <= 0.4 ? SK.easy : s < 0.9 ? SK.normal : SK.hard), DT = 1 / 30;

  // follow one plan: { wait, jump: seconds held (0 = no jump), duck: seconds, dive: true }. Returns a score
  function follow(S, st, me, sk, P) {
    const M = MODES.raptor, R = RAPT, c = st.c; let x = me.x, y = me.y, vy = me.vy, on = me.on, gl = me.glide, t = 0, sc = 0, base = me.base, burst = me.burst + (me.dash > 0 ? 200 : 0), held = on ? 0 : P.jump, jumped = !on, coy = me.coy, low = false, cut = !on && me.cut; const seen = new Set();
    while (t < sk.look) {
      t += DT; low = !!on && P.duck > t; const v = Math.max(200, on && on.k === 'trike' ? Math.max(on.v, base) : base + burst + me.hill * Math.exp(-t * 2)); base += clamp((low ? 262 : R.fast) - base, -R.dec * DT, R.acc * DT); burst *= 0.97; const px = x; x += v * DT;
      if (P.jump && !jumped && t > P.wait && (on || coy > 0)) { vy = -R.jump; on = null; jumped = true; held = P.jump; gl = R.glideT; }
      if (on) { const yy = M.yOf(st, on, x); if (yy === null) { vy = on.k === 'kick' ? -790 : 0; if (on.k === 'kick') { burst += 190; held = 0.5; jumped = true; } on = null; gl = R.glideT; } else { y = yy; for (const p of c.plats) if (p !== on && p.ramp && p.x0 >= px - 1 && p.x0 < x && !low) { const q = p.at(x); if (q !== null && Math.abs(q - y) < 44) { on = p; y = q; } } if (on !== 'g') { const g = c.g(x); if (g < y - 2) { on = 'g'; y = g; } } } }
      else {
        held -= DT; const h = held > 0; if (!h && vy < -200 && jumped && !P.free && !cut) { vy *= R.cut; cut = true; } const fl = h && vy > 0 && gl > 0; if (fl) gl -= DT; vy = Math.min(vy + (R.g + (P.dive ? R.dive : 0)) * DT, fl ? R.glide : P.dive ? 1050 : 820); const y0 = y, y1 = y + vy * DT; let b = null;
        if (vy > -30) for (const [s, yy] of M.roads(st, x)) { const w = M.yOf(st, s, px), q = w === null ? yy : w; if (y0 <= q + 9 && y1 >= yy - 1 && (!b || yy < b[1])) b = [s, yy]; } y = y1;
        if (b) { on = b[0]; y = b[1]; if (P.dive && vy > 420) { const a = (M.yOf(st, on, x + 9) || y) - (M.yOf(st, on, x - 9) || y); sc += a > 2.6 ? 9 : vy > 640 ? -6 : 0; } vy = 0; if (P.once) P = { wait: 9, jump: 0, duck: 0 }; }
        else { const q = c.gapAt(x); if (q && y > R.B + 120 || !q && y > c.land.y(x) + 24) return sc + t * 100 - 90; }
      }
      const top = y - (low ? R.low : R.tall);
      if (!(me.inv > t)) {
        for (const o of c.obs) { if (o.x > x + 80) break; if (o.dead || o.x < x - 70 || S.miss.get(o)) continue; const ox = o.k === 'compy' ? o.x - 70 * t : o.x, gy = o.k === 'compy' ? o.y || c.land.y(o.x) : M.under(st, o); if (Math.abs(ox - x - 8) < o.w / 2 + (o.k === 'compy' ? 18 : 17) && y > gy - o.h + 5 && top < gy) return sc + t * 100 - (o.k === 'compy' ? 10 : 40); }
        for (const b of c.bars) { if (b.x0 > x + 60) break; if (b.dead || b.x1 < x - 60 || S.miss.get(b)) continue; const gy = M.under(st, { x: (b.x0 + b.x1) / 2, up: b.up }), y1 = gy - b.h; if (x + 24 > b.x0 && x - 14 < b.x1 && top < y1 + 2 && y > y1 - 120 && y < gy + 40) return sc + t * 100 - 40; }
        for (const w of c.vents) if (Math.abs(w.x - x) < 34 && !S.miss.get(w)) { const u = (st.t + t + w.ph) % w.per > w.per - 0.9, gy = c.land.y(w.x); if (u && w.kind === 'fire' && y > gy - 154) return sc + t * 100 - 40; if (u && w.kind !== 'fire' && y > gy - 40 && vy > -300) { vy = -960; on = null; held = 0.5; jumped = true; gl = R.glideT; sc += sk.road; } }
        for (const b of st.balls) if (!S.miss.get(b)) { const bx = b.x + b.v * t, by = c.land.y(bx) - b.r; if (Math.hypot(bx - x, by - y + (low ? 18 : 34)) < b.r + 28) return sc + t * 100 - 40; }
        for (const f of c.falls) if (f.t >= 0 && !f.done && Math.abs(f.t + t - 1.15) < 0.05 && Math.abs(f.x - x) < 66 && y > f.gy - 96) return sc + t * 100 - 40;
        for (const f of c.ices) if (f.t >= 0 && !f.done && f.t + t > 0.55 && f.t + t < 0.86 && Math.abs(f.x - x) < 34 && Math.abs(f.gy - y) < 90) return sc + t * 100 - 30;
      }
      for (const s of c.springs) if (Math.abs(s.x - x) < 24 && vy >= 0 && !low && Math.abs(y - c.land.y(s.x)) < 20 && !seen.has(s)) { seen.add(s); vy = -s.v; on = null; held = 0.9; jumped = true; gl = R.glideT; sc += sk.road; }
      for (const p of c.plats) if (p.k === 'mammoth' && on === 'g' && p.toss > 1.2 && Math.abs(x - p.x + 150 * p.s) < 20 && !low) { vy = -860; on = null; held = 0.9; jumped = true; gl = R.glideT; sc += sk.road; }
      const my = y - (low ? 26 : 44); for (const e of c.eggs) { if (e.x > x + 40) break; if (!e.got[me.id] && Math.abs(e.x - x) < 30 && Math.abs(e.y - my) < 46 && !seen.has(e)) { seen.add(e); sc += me.eggs < R.dashMax ? 16 : 3; } } for (const b of c.ber) { if (b.x > x + 40) break; if (!b.got[me.id] && Math.abs(b.x - x) < 22 && Math.abs(b.y - my) < 42 && !seen.has(b)) { seen.add(b); sc += 1.4; } }
    }
    if (on && on !== 'g' && on.k !== 'slab') sc += sk.road * 0.6; if (on && on.k === 'trike') sc += sk.road; if (c.mud.some(m => on === 'g' && x > m.x0 && x < m.x1)) sc -= 5; return sc + t * 100 + (x - me.x) * 0.03;
  }

  cpuBrain('raptor', {
    noIdleStop: true,
    bubblePos(p) { const st = G.mst, r = st && st.R && st.R[p.id]; return r ? { x: r.x, y: r.y - 122 } : null; },
    reset(S) { S.miss = new Map(); S.P = null; S.t = 0; },
    think(S, p, o, dt, info) {
      const st = info.mst, out = {}; if (!st || !st.c || !st.R.length) return out; const me = st.R[p.id], op = st.R[o.id], sk = skOf(info.skill), c = st.c;
      if (info.frozen) { S.miss = new Map(); S.P = null; S.t = info.skill >= 0.9 ? 0 : 0.2; S.fast = undefined; return out; } if (me.fin !== null || me.save || me.stun > 0) { S.P = null; S.t = 0; return out; }
      const ahead = q => { if (S.miss.get(q) === undefined) S.miss.set(q, Math.random() < sk.miss); }; for (const L of [c.obs, c.vents]) for (const q of L) if (q.x > me.x && q.x < me.x + 620) ahead(q); for (const q of c.bars) if (q.x0 > me.x && q.x0 < me.x + 620) ahead(q); for (const q of st.balls) ahead(q);
      const air = !me.on; if (S.air !== air) { S.air = air; S.t = Math.min(S.t, sk.late); }
      if ((S.t = (S.t || 0) - dt) <= 0 || S.P && S.P.jump && !air && S.P.wait <= 0 && S.pressed) {
        S.t = sk.react * (0.75 + Math.random() * 0.5); S.pressed = false; if (S.fast === undefined || Math.random() < 0.1) S.fast = Math.random() < sk.fast; let L;
        if (air) L = [{ wait: 0, jump: 0, duck: 0, free: me.cut }, { wait: 0, jump: 0.35, duck: 0 }, { wait: 0, jump: 1.2, duck: 0 }].concat(sk.dive > 0 ? [{ wait: 0, jump: 0, duck: 0, dive: true, once: true, free: me.cut }] : []);
        else { L = [{ wait: 9, jump: 0, duck: 0 }, { wait: 9, jump: 0, duck: 0.35 }, { wait: 9, jump: 0, duck: 0.7 }]; for (const w of [0, 0.1, 0.2, 0.32, 0.46]) for (const j of [0.06, 0.36, 1.1]) L.push({ wait: w, jump: j, duck: 0, cost: 2 + j }); }
        let best = null, bs = -1e9, free = 0; for (const P of L) { const s = follow(S, st, me, sk, P) - (P.cost || 0); if (s > bs) { bs = s; best = P; } if (s >= sk.look * 100 - 2) free++; } S.P = best; S.bad = free === 0 && bs < 45; S.hold = best.jump; S.go = best.wait + (best.jump ? sk.late * Math.random() : 0);
        if (window.RPT) window.RPT(p.id, me, best, bs, S);
        // downhill with nothing in the way: slide
        if (!air && best.wait > 5 && !best.duck && me.a > 0.12 && Math.random() < sk.dive) { const d = follow(S, st, me, sk, L[2]); if (d > bs - 12) S.P = L[2]; }
      }
      const P = S.P; if (P) { if (air) { if (P.dive) out.down = true; else if (P.jump > 0) out.jump = out.up = true; if (S.hold > 0 && (S.hold -= dt) <= 0 && P.jump) S.t = 0; } else { S.go -= dt; if (P.duck > 0) out.down = true; if (P.jump && S.go <= 0 && !S.held) { out.jump = out.up = true; S.pressed = true; } } } S.held = !!out.jump;   // (a press needs a release first)
      if (S.fast || me.x > c.len - 1500) out.right = true;
      // dashes
      if (me.eggs > 0 && me.dash <= 0 && !CPU.last[p.id].act && (S.dt = (S.dt || 0) - dt) <= 0) {
        S.dt = 0.12; const dx = op.x - me.x, near = dx > -10 && dx < 170 && Math.abs(op.y - me.y) < 50 && !op.save && op.inv <= 0 && op.fin === null, left = c.len - me.x, clear = !c.gaps.some(q => q.x0 - me.x < 360 && q.x1 > me.x && c.g(me.x) < 1e8 && !c.plats.some(b => b.x0 <= q.x0 + 10 && b.x1 >= q.x1 - 10));
        let go = false; if (S.bad && Math.random() < sk.dash) go = true; else if (near && Math.random() < sk.dash * 0.5) go = true; else if (left < 420 * me.eggs + 200 && clear && Math.random() < sk.dash) go = true; else if (me.eggs >= 3 && clear && me.on && Math.random() < sk.dash * 0.4) go = true; else if (dx > 420 && clear && me.on && Math.random() < sk.dash * 0.15) go = true;
        if (go) { out.act = true; if (near) cpuSay(p, 'Coming through!'); }
      }
      if (me.on && me.on.k === 'trike' && !S.said) { S.said = true; cpuSay(p, 'Giddy up!'); }
      return out;
    },
  });
})();
