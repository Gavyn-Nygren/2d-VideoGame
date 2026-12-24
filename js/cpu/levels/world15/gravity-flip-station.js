/* Pip & Bo - Computer brain for 15-2 Gravity Flip Station (mode 'gravflip').
   It plays by looking ahead with the level's own rules (MODES.gravflip.sim). A dozen times a second it asks two questions:
     my friend: what becomes of them in the next second and a bit if I flip them now, later, twice, or not at all?
     me: run, wait or go back, with or without a hop, given that my friend may flip me in a moment?
   It runs towards what it can't pass by itself only as far as it is safe, then stops and calls. At a door with two plates it
   takes the one that leaves the person where they are. It never reads the other player's keys, only where they are going. */
'use strict';

(() => {
  const FL = [[], [0], [0, 0.3], [0, 0.6], [0, 0.95], [0.18], [0.36], [0.55], [0.8], [0.2, 0.6], [0.4, 0.9]], MY = [[], [0.12], [0.3], [0.5], [0.15, 0.55]];

  // which plate is whose: [{ x, s }, { x, s }] or null
  function goals(st, M, solo) {
    const C = st.C, H = st.H, lead = Math.max(H[0].x, H[1].x); let P = null, key = null;
    for (const d of C.D) if (!d.done && d.x > lead - 60 && Math.min(d.pl[0].x, d.pl[1].x) - lead < 330) { P = d.pl; key = 'd' + d.n; break; }
    if (!P && lead > C.core.x0 + 60 && lead < C.core.x1 && !st.melt) { P = C.core.pairs[st.core.pair]; key = 'c' + st.core.pair; } if (!P) { st.asg = null; return null; }
    if (!st.asg || st.asg.key !== key) { const cost = k => H.reduce((s, h, i) => { const p = P[i ^ k], me = cpuOn(h.id); return s + Math.abs(h.x - p.x) + (h.g === p.s ? 0 : solo && me ? 900 : 260); }, 0); st.asg = { key, k: cost(0) <= cost(1) ? 0 : 1, t: st.T }; }
    // a door that stays shut because the flip from the person does not come, or comes twice: the other way round, I stay on my side and flip them
    if (solo && key[0] === 'd' && Math.abs(P[0].x - P[1].x) < 40 && st.T - st.asg.t > 6) { const me = H.find(q => cpuOn(q.id)), i = P.findIndex(p => p.s === me.g); if (me.gr) { st.asg.k = i ^ me.id; st.asg.t = st.T; st.asg.lock = st.T + 5; } }
    // a person standing on a plate has chosen
    if (solo && !(st.T < st.asg.lock)) { const h = H.find(q => !cpuOn(q.id)), i = P.findIndex(p => M.onPlate(h, p)); if (i >= 0 && (i ^ h.id) !== st.asg.k && st.T - st.asg.t > 0.5) { st.asg.k = i ^ h.id; st.asg.t = st.T; } }
    return [P[st.asg.k], P[1 ^ st.asg.k]];
  }
  // the lower and the upper end of the shaft: into the cup, down onto the ledge below, round its lip, up again
  function climb(st, h) {
    const q = st.C.shaft, x = h.x - q.x0, y = h.y; if (x < 0 || h.x > q.x1 + 4) return null; const to = (px, s) => ({ x: q.x0 + px, s });
    if (y > 2440) return to(380, -1); if (y > 2085) return x > 272 ? to(y < 2235 ? 200 : 380, -1) : x > 146 ? (y < 2235 ? to(200, 1) : to(80, 1)) : to(80, -1);
    if (y < 1000 && y > 780) return to(x > 298 ? 250 : 150, -1); if (y <= 780) return to(560, -1); return null;
  }
  const value = (o, goal, tram, n, bad = 0) => { if (o.dead) return -700 + o.dead * 300 - n * 14; let v = (goal ? -Math.abs(o.h.x - goal.x) * 1.1 + (o.h.g === goal.s ? 90 : 0) : tram ? -Math.abs(o.h.x - tram(o.t)) * 0.25 - (o.h.g === bad ? 260 : 0) : o.gain) + Math.min(6, o.bits) * 9 - n * 14; return v; };

  cpuBrain('gravflip', {
    // a friend who gets nowhere is told which way (nobody is told what they are doing already)
    tell(S, st, p, me, fr, G2, there) {
      const M = MODES.gravflip, C = st.C; if (S.his[1] < 5 || fr.out || M.prog(st, fr) > M.prog(st, me) + 260 || fr.x > C.tube.x0 - 40 && fr.x < C.tube.x1) return;
      if (G2) { const g = G2[1 - p.id]; if (there && Math.abs(g.x - fr.x) > 50) cpuSay(p, 'Onto the other plate!', 2.2); return; }
      const best = d => Math.max(...FL.map(f => { const o = M.sim(st, fr, d, 1.5, f); return o.dead ? -1 : o.gain; })), r = best(1), l = best(-1); if (Math.max(r, l) > 40 && Math.abs(r - l) > 30) cpuSay(p, r > l ? 'Go right, I’ll flip you!' : 'Go left, I’ll flip you!', 2.2);
    },
    // the core: over to the plate behind the beam, not in front of it, and out of its reach until then. { x: where to run now, call: is
    // it time to ask for a flip? } or null (no way that ends well: look a moment ahead as everywhere else). The beam turns one way, so
    // under the roof one can run along with it to the right and on the floor to the left; against it, the far plate is out of reach
    round(S, st, M, me, goal) {
      const c = st.C.core; if (st.melt || !(st.core.u > 0.5) || me.x < c.x - 420 || me.x > c.x1 || !me.gr) return null;
      const run = (h, x, secs, flips = []) => { const d = x - h.x; return !M.sim(st, h, Math.abs(d) < 9 ? 0 : Math.sign(d), Math.abs(d) / GRAV.run + secs, flips, -1, { x, v: 0 }).dead; }, ok = (x, secs) => run(me, x, secs), safe = () => [0.25, 0.5, 0.8].every(f => run(me, me.x, 1.3, [f]));
      if (ok(goal.x, 0.8)) return { x: goal.x, call: me.g !== goal.s && Math.abs(goal.x - me.x) < 60 && safe() }; const L = c.x - 332, Q = c.x + 316, wait = x => {
        // is there any moment at which the run from here gets there, on this side or on the other?
        const key = [st.core.pair, Math.min(12, st.core.hurt), me.g, me.x < c.x, goal.x].join(), ever = g => { const a = st.core.a, h = { ...me, x: me.x, y: g === me.g ? me.y : 2 * c.y - me.y, g }; let r = false; for (let k = 0; k < 24 && !r; k++) { st.core.a = a + k * 0.131; r = run(h, goal.x, 0.3); } st.core.a = a; return r; };
        if (S.wayKey !== key) { S.wayKey = key; S.over = !ever(me.g) && ever(-me.g); } return { x, call: S.over && safe() };
      };
      if (me.x < L + 6 || me.x > Q - 6) return wait(me.x); const near = me.x - L < Q - me.x ? [L, Q] : [Q, L]; for (const x of near) if (ok(x, 0.3)) return { x, call: false }; return null;
    },
    noIdleStop: true,
    bubblePos(p) { const st = G.mst, h = st && st.H && st.H[p.id]; return h ? { x: h.x, y: h.y - 24 } : null; },
    reset(S) { S.mine = [0, 0]; S.his = [0, 0]; S.t = 0; S.dir = 0; S.jump = -1; S.wait = 0; S.lag = 0; },
    think(S, p, o, dt, info) {
      const st = info.mst, M = MODES.gravflip, out = {}; if (!st || !st.H || info.frozen || st.phase !== 'run' || st.wipe) return out; const me = st.H[p.id], fr = st.H[o.id], C = st.C, solo = !cpuOn(o.id); (st.want = st.want || [1, 1])[p.id] = S.dir;
      // how long since either of us got on
      for (const [k, h] of [['mine', me], ['his', fr]]) { const q = S[k] || (S[k] = [0, 0]), v = M.prog(st, h); if (v > q[0] + 30 || v < q[0] - 300) { q[0] = v; q[1] = 0; } else q[1] += dt; }
      S.t -= dt; S.jt = (S.jt || 0) - dt; if (S.hold > 0) S.hold -= dt; if (me.seat || st.melt && !st.melt2) return out;
      if (S.t <= 0) {
        S.t = 0.08; const G2 = goals(st, M, solo), T = st.tram, bad = T.up.warn ? -1 : T.lo.warn ? 1 : 0, onTram = h => h.x > C.tube.x0 - 40 && h.x < C.tube.x1 + 6 && !T.done, swim = h => h.x > C.float.x0 && h.x < C.float.x1, H1 = h => (swim(h) ? 1.75 : onTram(h) ? 1.3 : 1.25);
        const to = (goal, tx) => (goal ? { x: goal.x, v: 0 } : tx !== null ? { x: tx, v: T.v } : null); const tramX = h => (!onTram(h) ? null : T.go ? T.x + (h.id ? 60 : -40) : T.x + (h.id ? 60 : -40));
        // ---- my friend
        S.flip = false; if (me.cool <= 0.02 && !fr.out && !fr.seat) {
          const goal = G2 ? G2[o.id] : climb(st, fr), fd = solo ? (fr.vx - fr.fx < -70 ? -1 : 1) : st.want[o.id], tx = tramX(fr); let dir = goal ? (Math.abs(goal.x - fr.x) < 14 ? 0 : Math.sign(goal.x - fr.x)) : tx !== null ? (Math.abs(tx - fr.x) < 20 ? 0 : Math.sign(tx - fr.x) * 0.6) : fd; if (solo && goal && Math.abs(fr.vx) < 30 && !(S.his[1] > 1.4 && Math.abs(goal.x - fr.x) > 60)) dir = 0;   // (standing: on purpose, or in front of something)
          const L = FL.map(f => [value(M.sim(st, fr, dir, H1(fr), f, -1, dir && to(goal, tx)), goal, tx !== null && (t => tx + T.v * t), f.length, bad) - (goal && f.length ? f[0] * 130 : 0), f]); let now = -1e9, later = -1e9; for (const [v, f] of L) if (f[0] === 0) now = Math.max(now, v); else later = Math.max(later, v);
          // (a door: they go to their side as soon as it is safe)
          if (fr.call > 0 && !S.told) { S.told = true; } if (!(fr.call > 0)) S.told = false; const bias = fr.call > 0 ? 160 : 0; if (now + bias > later + 16 && now > -500) S.flip = true; else if (now > later + 60) S.flip = true;
        }
        // ---- me
        const goal = G2 ? G2[p.id] : climb(st, me), tx = tramX(me), tq = tx !== null && (t => tx + T.v * t), lead = M.prog(st, me) - M.prog(st, fr), far = lead > (st.fire ? 330 : 420) && !goal && tx === null && !swim(me); const dirs = goal ? [Math.abs(goal.x - me.x) < 12 ? 0 : Math.sign(goal.x - me.x), 0, 1, -1] : tx !== null ? [Math.abs(tx - me.x) < 16 ? 0 : Math.sign(tx - me.x), 0] : far ? [0, -1] : [1, 0, -1];
        const trust = solo ? 0.36 : 0.2; let best = null, bv = -1e9; for (const d of [...new Set(dirs)]) for (const j of me.gr || me.coy > 0 || me.wet ? [-1, 0, 0.12, 0.26] : [-1]) {
          const base = M.sim(st, me, d, H1(me), [], j, d === dirs[0] && to(goal, tx)); let v = value(base, goal, tq, 0, bad); if (!(base.dead && base.dead < trust)) for (const f of MY.slice(1)) { const q = M.sim(st, me, d, H1(me), f, j, d === dirs[0] && to(goal, tx)); v = Math.max(v, value(q, goal, tq, f.length, bad) - (solo ? 40 : 10)); } else v = -900 + base.dead * 300;
          if (j >= 0) v -= 9 + j * 10; if (d === 0 && !goal && tx === null) v -= far ? 0 : 20; if (d < 0 && !goal && tx === null) v -= 40; if (v > bv) { bv = v; best = [d, j, base]; }
        }
        const way = goal ? this.round(S, st, M, me, goal) : null; if (way) best = [Math.abs(way.x - me.x) < 12 ? 0 : Math.sign(way.x - me.x), -1, M.sim(st, me, 0, 0.1)];
        S.dir = best[0]; S.jump = best[1]; S.jt = best[1]; const b0 = best[2]; const there = goal && goal.s === me.g && Math.abs(goal.x - me.x) < 60; S.need = way ? way.call : !!(b0.dead || b0.stuck > 0.4 || goal && !there && Math.abs(goal.x - me.x) < 60 || S.mine[1] > 1.6 && !there && !far && tx === null);
        if (solo && way && !way.call && !there && S.mine[1] > 1.2) cpuSay(p, 'After the beam!', 1.4);
        if (solo) this.tell(S, st, p, me, fr, G2, there);
      }
      out.right = S.dir > 0; out.left = S.dir < 0; if (S.jump >= 0 && S.jt <= 0) { if (!me.held) { S.hold = 0.34; S.jump = -1; } else S.jump = -1; } out.jump = S.hold > 0;
      if (S.flip && !CPU.last[p.id].act) { out.act = true; S.flip = false; }
      // (flipped: the call is over at once, or it is taken for another one)
      S.gT = (S.gT || 0) + dt; if (S.g !== me.g) { S.g = me.g; S.gT = 0; const b = CPU.bubbles[p.id]; if (b && b.text === 'Flip me!') b.t = 0; }
      // stuck and nobody flips me: call
      S.lag = S.need && S.gT > 0.8 && Math.abs(me.vx - me.fx) < 40 ? S.lag + dt : 0; if (S.lag > 0.7 && solo) { S.lag = -1.6; out.down = true; cpuSay(p, 'Flip me!'); }
      return out;
    },
  });
})();
