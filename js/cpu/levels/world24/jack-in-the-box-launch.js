/* Pip & Bo - Computer partner brain for 24-2 Jack-in-the-Box Launch. */
'use strict';

(() => {
  /* 24-2 Jack-in-the-Box Launch: Pip is the jack, Bo drives, all the way. Both read JACK.goal(st), the same thing the
     arrow over the next job reads.
     BO drives to the goal's spot (under the thing to reach, behind the falling dominoes, on along the shelf), winds just
     far enough for the height it takes and lets go, stays under Pip while Pip flies, hops the gaps, and brakes when the
     cat's shadow is ahead.
     PIP steers for the goal, or the nearest star on the way up, then back over the spring, and punches what is in reach. */
  const nearStar = (st, x, y, w, h0, h1) => { let q = null, d = 1e9; for (const s of st.stars) if (!s.got && Math.abs(s.x - x) < w && y - s.y > h0 && y - s.y < h1) { const e = Math.abs(s.x - x) + Math.abs(y - s.y) * 0.2; if (e < d) { d = e; q = s; } } return q; };
  cpuBrain('jackbox', {
    noIdleStop: true, // (whoever sits on the box while it drives has nothing to press: they are not away)
    reset(S) { S.w = 0; S.skip = new Set(); S.tr = 0; S.tap = 0; S.tt = 0; S.stuck = 0; S.jig = 0; S.x = 0; S.rest = 0; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.box || info.intro) return out; const J = JACK, K = J.K, Y = J.Y, D = Y - 200, b = st.box, a = st.pip, g = J.goal(st), human = !info.partnerCpu, go = (d, tol = 8) => { if (d > tol) out.right = true; else if (d < -tol) out.left = true; }; S.tap = Math.max(0, S.tap - dt);
      if (st.phase === 'fly') {
        const r = st.rk; if (p.id === 1) { S.tt -= dt; if (S.tt <= 0) { out.act = 'tap'; S.tt = 0.2; } return out; }
        let tx = null, e = 1e9; for (const s of st.stars) if (!s.got && s.y < r.y - 90 && r.y - 120 - s.y < e) { e = r.y - 120 - s.y; tx = s.x; } if (tx === null) tx = K.pad; for (const q of st.planets) if (!q.len && r.y - 120 - q.py > -90 && r.y - 120 - q.py < 330) { const fx = q.x + Math.sin((st.t + (r.y - 120 - q.py) / Math.max(120, r.v)) * 0.9 + q.y) * q.dx; if (Math.abs(tx - fx) < q.r + 86) tx = fx + (r.x > fx ? 1 : -1) * (q.r + 100); } go(tx - r.x - r.vx * 0.25, 14); return out;
      }
      if (st.phase !== 'go') return out;
      if (p.id === 0) {
        if (a.mode === 'kite') { const k = st.kite; if (k.st !== 'fly') { if (human) cpuSay(p, 'Hop under me!', 2); return out; } let ty = null, e = 1e9; for (const s of st.stars) if (!s.got && s.x > a.x + 20 && s.x - a.x < e) { e = s.x - a.x; ty = s.y + 16 - 84; } if (ty === null || e > 400) ty = D - 470; for (const q of st.planets) if (q.len && q.x > k.x - 90 && q.x < k.x + 240) { const lo = q.y - q.r - 60, hi = q.y + q.r + 60; if (ty > lo && ty < hi) ty = ty < q.y ? lo : hi; const by = ty + 84 + 34 + 150; if (by > lo && by < hi) ty = lo - 268; } const d = ty - k.y - k.vy * 0.25; if (d > 16) out.down = true; else if (d < -16) out.up = true; return out; }
        const reach = g.x !== undefined && Math.abs(g.x - a.x) < 330 && !g.wait, w = st.cat.paw, punchy = (x, y) => Math.abs(x - a.x) < 92 && Math.abs(y - a.y + 16) < 58; let foe = null; if (w && w.st === 'down' && punchy(w.x, w.y)) foe = w.x; for (const q of st.pencils) if (!q.dead && q.x > a.x - 10 && q.x - a.x < 82 && Math.abs(q.y - 14 - a.y + 16) < 55) foe = q.x; if (foe !== null) { if ((foe - a.x) * a.face < -22) { if (foe > a.x) out.right = true; else out.left = true; } else if (S.tap <= 0) { out.act = 'tap'; S.tap = 0.45; } return out; }
        if (a.mode === 'box') { S.jig = 0; if (g.punch && !g.wait && g.k === 'tower' && Math.abs(g.x - a.x) < 62) { if (a.face < 0) out.right = true; else if (S.tap <= 0) { out.act = 'tap'; S.tap = 0.5; } } return out; }
        if (a.mode !== 'free') return out;
        const zone = g.punch && reach && Math.abs(g.x - a.x) < 58 && (g.k === 'tower' ? a.y - g.y > -40 && a.y - g.y < 96 : Math.abs(g.y - a.y) < (g.k === 'book' ? 90 : 46)); if (g.back && a.ground) { if (a.x - g.x > 12 || a.face > 0) out.left = true; else if (S.tap <= 0) { out.act = 'tap'; S.tap = 0.36; } return out; } if (zone) { if (a.face < 0) { out.right = true; return out; } if (S.tap <= 0) { out.act = 'tap'; S.tap = 0.36; } }
        let tx = b.x + b.vx * 0.15, onto = false; if (reach && !(a.has)) { tx = g.x; onto = true; } else if (!a.ground && !a.has) { const s = nearStar(st, a.x, a.y, 230, -60, 220); if (s && a.vy < 160) { tx = s.x; onto = true; } } if (!onto && a.ground) { S.rest += dt; if (Math.abs(b.x - a.x) < 170 && b.y < a.y + 130) out.up = S.rest % 0.8 > 0.4; if (S.rest > 6) S.rest = 0; } else if (onto && !zone && a.ground && g.y !== undefined && a.y - g.y > 40) { S.rest += dt; if (S.rest > 1) { tx = b.x; out.up = S.rest % 0.8 > 0.4; } } else S.rest = 0; if (onto && a.ground && g.y - a.y > 90) { const o = st.plats.find(q => a.x > q.x0 - 14 && a.x < q.x1 + 14 && Math.abs(q.y - a.y) < 30); if (o) tx = a.x < (o.x0 + o.x1) / 2 ? o.x0 - 70 : o.x1 + 70; } // (it lies under the board Pip stands on: over the edge)
        go(tx - a.x - a.vx * (a.ground ? 0.05 : 0.22), 9); if (zone) out.left = false; /* (nose to the thing: turning away and back again looks silly) */ if (g.punch && reach && a.ground && Math.abs(a.x - g.x) < 14 && a.face < 0) out.right = true; if (human && a.ground && S.rest > 1.4) cpuSay(p, 'Over here!', 2); return out;
      }
      // ---- the driver
      if (b.out > 0 || b.pin > 0) return out;
      if (st.kite.st === 'fly') { const pl = st.planes.find(q => !q.hit && q.x > b.x - 40 && Math.hypot(q.x - b.x, q.y - J.top(b) + 20) < 330); if (pl) out.act = Math.hypot(pl.x - b.x, pl.y - J.top(b) + 20) > 104; for (const q of st.planets) if (q.len && q.x > b.x - 60 && q.x < b.x + 170 && Math.abs((q.py || q.y) - b.y + 40) < q.r + 70) out[q.px > b.x ? 'left' : 'right'] = true; return out; }
      const lim = J.stop(st), w = st.cat.paw, flying = a.mode === 'free' && !a.ground; let tx = Math.min(lim, g.box !== undefined ? g.box : b.x + 400);
      S.alone = a.mode === 'free' ? (S.alone || 0) + dt : 0; if (g.robot && Math.abs(b.x - g.box) < 30 && (a.mode !== 'free' || S.alone > 1.5)) { out.act = true; return out; } if (a.mode === 'kite') tx = K.cliff - 56; else if (flying && b.x < K.sill) tx = Math.min(lim, a.vy > -200 ? a.x + a.vx * 0.12 : Math.max(b.x, a.x)); else if (a.mode === 'free' && a.ground && g.k !== 'run' && !(g.x !== undefined && Math.abs(a.x - g.x) < 60)) { S.fetch = Math.abs(a.x - b.x) > (S.fetch ? 16 : 60); if (S.fetch) tx = Math.min(lim, a.x); } else S.fetch = false;
      if (g.push && a.mode !== 'box') { const d = (g.x - b.x) * g.push; if (d > 92) S.push = true; else if (d < 34) S.push = false; tx = S.push ? K.pad : Math.min(lim, g.x - g.push * 110); if (human) cpuSay(p, 'I push it!', 4); } else S.push = false; // (a battery on the floor that Pip never picks up)
      const gap = J.roadY(st, b.x + 62) === null && J.roadY(st, b.x) !== null && b.x < K.wool + 900; let run = true; if (gap) { const far = [120, 150, 176].some(d => J.roadY(st, b.x + d) !== null); if (far && b.vx > 170 && J.roadY(st, b.x + 34) === null) out.up = true; if (!far) { tx = Math.min(tx, b.x); } } if (!b.ground && b.hopT <= 0 && b.vy >= 0 && J.roadY(st, b.x) !== null && J.roadY(st, b.x + 70) === null) tx = Math.min(tx, b.x);
      if (w && (w.st === 'up' || w.st === 'slam') && w.t > (w.st === 'up' ? 0.42 : -1)) { const e = w.x - b.x; if (e > 40 && e < 210) { tx = b.x - 20; run = false; } else if (Math.abs(e) <= 40) tx = b.x + 200; }
      // how far to wind
      const can = b.ground && a.mode === 'box' && run && (!gap || g.punch || g.touch); let need = 0; const T0 = J.top(b); if (can && g.k !== 'tower') { if (g.y !== undefined && !g.wait && !g.load && Math.abs(b.x - tx) < 26) need = T0 - g.y + (g.punch ? 14 : g.touch ? 6 : 0); else if (!g.punch || Math.abs(b.x - g.box) > 200) { const s = nearStar(st, b.x + (b.vx > 60 ? 130 : 30), T0, 120, 24, 380); if (s && !S.skip.has(s) && J.roadY(st, b.x + 260) !== null && J.roadY(st, b.x + 160) !== null) { need = T0 - s.y + 8; S.aim = s; } } }
      if (b.wind > 0 && !b.was) S.w = 0; if (need > 0 || S.w > 0) { if (need > 0) S.w = clamp((Math.sqrt(2 * J.G * Math.max(30, need)) - J.POP0) / J.POP1 + 0.12, 0.12, 3); if (!can) S.w = 0; else { if (b.wind < S.w - 0.02 && b.wind < 2.99) out.act = true; else { S.w = 0; if (S.aim) { S.tr = S.last === S.aim ? S.tr + 1 : 0; S.last = S.aim; if (S.tr > 1) S.skip.add(S.aim); S.aim = null; } } } }
      go(tx - b.x - b.vx * 0.12, 10); if (g.k === 'run' && Math.abs(b.vx) < 4 && !gap) S.stuck += dt; else S.stuck = 0;
      if (human) { if (g.punch && a.mode === 'box' && g.k === 'tower' && Math.abs(b.x - g.box) < 30) cpuSay(p, 'Punch it!', 2.5); else if (g.k === 'wool') cpuSay(p, 'Hit the wool!', 3); else if (st.part === 3 && w && w.st === 'down') cpuSay(p, 'Bop that paw!', 2); }
      return out;
    },
  });
})();
