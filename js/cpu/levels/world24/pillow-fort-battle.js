/* Pip & Bo - Computer partner brain for 24-4 Pillow Fort Battle (mode 'pillowfort'). */
'use strict';

(() => {
  /* The computer is the other side and presses what a person does. BUILD: it steers each balloon over the spot it has in
     mind (one tall tower, or two things side by side and the rest on top) and lets go. FIGHT: it fetches presents, aims at
     the king (or the thing under him) by trying charges on the same flight the pillow takes, presses to catch what comes at
     it, holds its tower when it leans, hides from the footsteps, and hops from cushion to cushion over the lava. Easy
     misses more, catches little and builds crooked. */
  const SK = {
    easy: { place: 34, miss: 0.16, catch: 0.08, rest: 1.35, hug: 0.2, hide: 0.55, gift: 0.5, guard: 0.1 },
    normal: { place: 15, miss: 0.065, catch: 0.34, rest: 0.42, hug: 0.6, hide: 0.88, gift: 0.85, guard: 0.34 },
    hard: { place: 6, miss: 0.026, catch: 0.62, rest: 0.1, hug: 0.85, hide: 0.99, gift: 1, guard: 0.6 },
  };
  const skOf = s => (s <= 0.4 ? SK.easy : s < 0.9 ? SK.normal : SK.hard), gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 0.75;

  cpuBrain('pillowfort', {
    noIdleStop: true,
    reset(S) { S.R = null; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst, F = PFORT; if (!st || !st.q) return out; const k = p.id, me = st.q[k], sk = skOf(info.skill), m = G.match, d = k ? -1 : 1, W1 = st.w[k];
      if (S.R !== me) { S.R = me; S.i = -1; S.tx = 0; S.plan = Math.random() < 0.45 ? 'wide' : 'tall'; S.goal = -1; S.rest = 0.2 + Math.random() * 0.3; S.x = null; S.seen = new Set(); S.gs = new Set(); S.gd = null; S.hug = 0; S.said = 0; S.hold = 0; S.gift = null; }
      if (info.frozen) { if (m && m.phase === 'end' && m.end && !S.said) { S.said = 1; if (m.end.winner === k) cpuSay(p, 'Long live the king!'); else if (m.end.winner === 1 - k) cpuSay(p, 'My poor king!'); } return out; }
      const go = (x, tol = 8) => { const e = x - me.x; if (Math.abs(e) < tol) return true; if (e > 0) out.right = true; else out.left = true; if (st.R.k === 'lava' && me.gr) { const s = Math.sign(e), n = F.ground(st, { k, x: me.x + s * 26 }); if (n > 9000) out.jump = true; } else if (st.R.k === 'lava' && me.vy < 0) out.jump = true; return false; };
      // the balloon
      if (st.ph === 'build') {
        const c = st.crane[k]; if (c.i >= c.n) return out; if (S.i !== c.i) { S.i = c.i; const off = S.plan === 'wide' && c.n > 2 ? [-46, 46, 0, 0][c.i] : 0; S.tx = F.bx(k) + off + gauss() * sk.place; S.wait = 0.05 + Math.random() * 0.25 + sk.rest * 0.4; }
        S.wait -= dt; const e = S.tx - c.x - c.v * 0.12; if (Math.abs(e) > 6) { if (e > 0) out.right = true; else out.left = true; } else if (S.wait <= 0 && c.wait <= 0 && Math.abs(c.v) < 40) { out.act = 'tap'; S.wait = 0.3; } return out;
      }
      if (me.stun > 0) { S.goal = -1; S.x = null; S.rest = Math.max(S.rest, 0.1); return out; }
      // somebody is coming: under the blanket
      if (st.R.k === 'dark') { const g = st.gr; if (!g.ph) S.brave = undefined; else { if (S.brave === undefined) S.brave = Math.random() > sk.hide; if (!S.brave && (g.ph === 'open' || g.t < 0.75)) { out.down = true; S.goal = -1; return out; } } }
      // what comes at me: catch it (one try each)
      for (const q of st.shots) if (q.k !== k && !q.spent && !S.seen.has(q)) { const x = q.x + q.vx * 0.1, y = q.y + q.vy * 0.1; if (Math.abs(x - me.x) < 52 && Math.abs(y - me.y + 34) < 72) { S.seen.add(q); if (!me.aim && Math.random() < sk.catch) { out.act = 'tap'; return out; } } }
      if (S.seen.size > 40) S.seen.clear();
      // my tower leans: hold it
      const K1 = F.king(W1), lean = K1 ? Math.abs(K1.x - W1.b[0].x) / 60 + Math.abs(K1.vx) / 90 + Math.abs(Math.sin(K1.a)) * 1.6 : 0; S.hug -= dt; S.hc = (S.hc || 0) - dt; if (st.wave && !S.wv && S.hug <= 0 && !me.aim) { S.wv = 1; if (Math.random() < sk.hug * 0.8) S.hug = 2.6; } if (!st.wave) S.wv = 0; if (lean > 1.05 && S.hug <= 0 && S.hc <= 0 && !me.aim && Math.abs(me.x - F.bx(k)) < 260) { S.hc = 1.6; if (Math.random() < sk.hug) S.hug = 0.9; } if (S.hug > 0) { if (go(F.bx(k), 60)) { delete out.left; delete out.right; if (me.gr) out.down = true; } return out; }
      // a present
      const g = st.gift.find(q => q.k === k && q.land < 6); if (g !== S.gift) { S.gift = g; S.want = g && Math.random() < sk.gift; } if (g && S.want && !me.aim && (me.load === 'pillow' || me.load === 'hot')) { go(g.x, 6); return out; }
      // a pillow on its way to my king: leap off the pouf in front of him and catch it up there
      for (const q of st.shots) if (q.k === 1 - k && !q.spent && !S.gs.has(q) && q.t > 0.08) {
        S.gs.add(q); if (S.gs.size > 30) S.gs.clear(); if (Math.random() > sk.guard || S.gd || Math.abs(me.x - F.bx(k)) > 130 || me.aim) continue;
        const w = { x: q.x, y: q.y, vx: q.vx, vy: q.vy, r: q.r }; let t = 0; while (t < 1.6 && Math.abs(w.x - F.bx(k)) > 46 && w.y < F.FY) { F.fly(st, w, 1 / 60); t += 1 / 60; } const h = me.y - w.y - 34, gg = 1900 * F.gk(), v = 1120 * (F.gk() < 1 ? 0.63 : 1); if (t < 1.6 && h > 20 && h < v * v / 2 / gg) S.gd = { q, t: t - (v - Math.sqrt(v * v - 2 * gg * h)) / gg + gauss() * 0.05, up: 0 }; else if (h <= 20 && t < 1.6) S.gd = { q, t: 9, up: 0, end: t };
      }
      if (S.gd) { const w = S.gd; w.t -= dt; w.n = (w.n || 0) + dt; if (w.q.spent || w.n > 1.8 || (w.up && me.gr && w.n > w.at + 0.2)) S.gd = null; else { go(F.bx(k), 12); if (w.t <= 0 && !w.up && me.gr && Math.abs(me.x - F.bx(k)) < 44) { w.up = 1; w.at = w.n; } if (w.up) out.jump = true; if (Math.hypot(w.q.x + w.q.vx * 0.09 - me.x, w.q.y + w.q.vy * 0.09 - me.y + 34) < 64 && !w.try) { w.try = 1; if (Math.random() < sk.catch * 1.5 + 0.2) out.act = 'tap'; } return out; } }
      // throw
      S.rest -= dt; if (me.aim) { out.act = true; if (S.goal < 0) S.goal = 0.6; if (me.ch >= S.goal) { out.act = false; S.goal = -1; S.rest = sk.rest * (0.4 + Math.random()); S.x = Math.random() < 0.6 ? null : me.x; } return out; }
      if (S.x === null) { const c = F.bx(k); S.x = st.R.k === 'lava' ? F.CX + F.side(k) * F.CUSH[1 + Math.floor(Math.random() * 3)] : c + (Math.random() < 0.55 ? (Math.random() - 0.5) * 60 : (Math.random() - 0.3) * 260 * d); S.x = clamp(S.x, k ? F.CX + 100 : 70, k ? F.CX * 2 - 70 : F.CX - 100); }
      if (!go(S.x, 12)) return out;
      if (S.rest <= 0 && me.cd <= 0 && me.gr) {
        const W = st.w[1 - k], K = F.king(W); if (!K) return out; const low = Math.random() < 0.25 && W.b.length > 4 ? W.b[W.b.length - 2] : K; let c = F.reach(st, me, low.x + low.vx * 0.5, low.y + (low === K ? 6 : 0), 32); if (c === null) c = F.reach(st, me, K.x, K.y - 30); if (c === null) { // no throw from here gets there: look for a place that does it, or knock away what holds the king up
          S.x = null; S.rest = 0.1; const lo = k ? F.CX + 100 : 70, hi = k ? F.CX * 2 - 70 : F.CX - 100; if (st.R.k !== 'lava') for (let i = 0; i < 5 && S.x === null; i++) { const x = lo + Math.random() * (hi - lo); if (F.reach(st, Object.assign({}, me, { x }), K.x, K.y + 6, 20) !== null) S.x = x; }
          if (S.x !== null && !S.lost) { S.lost = 1; return out; } for (let i = W.b.length - 1; i > 1 && c === null; i--) if (W.b[i].im) c = F.reach(st, me, W.b[i].x, W.b[i].y, 20); if (c === null) return out;
        } S.lost = 0;
        S.goal = clamp(c + gauss() * sk.miss, 0.2, 1); if (me.ch >= 1) S.goal = 0; out.act = true;
      }
      return out;
    },
  });
})();
