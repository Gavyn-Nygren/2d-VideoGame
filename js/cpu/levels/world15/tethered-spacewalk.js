/* Pip & Bo - Computer partner: 15-1 Tethered Spacewalk (js/levels/world15/tethered-spacewalk.js). They leapfrog: the one further
   back lets go and is swung on to the next handle the tether reaches. It holds the sockets until the power is through,
   waits behind a shield for the meteors, and on the comet it spreads out for crystals and tucks in for the rocks. */
'use strict';

(() => {
  const TL = () => SPWALK.TL - 7, at = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  // steer from (x, y, vx, vy) to a spot: which keys
  function steer(out, h, x, y, sp = 300, dead = 26) { const dx = x - h.x, dy = y - h.y, wx = clamp(dx * 3, -sp, sp) - h.vx, wy = clamp(dy * 3, -sp, sp) - h.vy; if (wx > dead) out.right = true; else if (wx < -dead) out.left = true; if (wy > dead) out.down = true; else if (wy < -dead) out.jump = true; return out; }
  // a shield between here and there: round its nearer end
  function round(h, t) { for (const [x, y] of SPWALK.plates) { const f = q => [(q.x - x) * 0.8 - (q.y - y) * 0.6, (q.x - x) * 0.6 + (q.y - y) * 0.8], [a, c] = f(h), [b, d] = f(t); if (Math.sign(a) === Math.sign(b) && Math.abs(a) > 30) continue; const k = c + (d - c) * (a / ((a - b) || 1)); if (Math.abs(k) < 116 && Math.abs(c) < 122) { const s = c + d > 0 ? 1 : -1, e = clamp(a, -46, 46) * 0.6; return { x: x + 0.6 * 140 * s + 0.8 * e, y: y + 0.8 * 140 * s - 0.6 * e }; } } return t; }
  const goal = (M, g) => MODES.spacewalk.next(M, g); // (the level knows the way)
  const back = (M, g, me) => { let b = null, d = 1e9; for (const q of M.grips) { if (q.off || q === g || (g && at(q, g) > TL())) continue; const k = at(q, me); if (k < d) { d = k; b = q; } } return b; };

  function comet(M, h, o, out) {
    // look ahead: which height is free, and where the crystals are
    const c = M.comet, up = h.id === 0 ? !(h.ry > o.ry + 30) : h.ry < o.ry - 30; let want = up ? -70 : 70, near = 1e9; const R = M.course.filter(q => !q.dead && q.x > h.x - 30 && q.x < h.x + 560);
    for (const q of R) if (q.k === 'c' && q.x < near) near = q.x; const cr = R.filter(q => q.k === 'c' && q.x < near + 60); if (cr.length && near < c.x + 520) { const ys = cr.map(q => q.y - SPWALK.path(q.x)), lo = Math.min(...ys), hi = Math.max(...ys); want = up ? clamp(lo - 22, -205, 60) : clamp(hi + 22, -60, 205); }
    for (const q of R) if (q.k !== 'c' && q.x - h.x < 330) { const y = q.y - SPWALK.path(q.x), m = q.r + 30; if (q.k === 'i' && Math.abs(y) < 60) { continue; } if (Math.abs(want - y) < m) { const a = y - m - 6, b = y + m + 6, ok = v => v > -212 && v < 212 && !R.some(z => z !== q && z.k !== 'c' && Math.abs(z.x - q.x) < 150 && Math.abs(v - (z.y - SPWALK.path(z.x))) < z.r + 20), A = ok(a), B = ok(b); want = A && (!B || Math.abs(want - a) < Math.abs(want - b)) ? a : B ? b : 0; } }
    const d = want - h.ry; if (d > 12 && h.vy < d * 5) out.down = true; else if (d < -12 && h.vy > d * 5) out.jump = true; if (Math.abs(want) < 62 && h.rx > -100) out.left = true; return out;
  }

  cpuBrain('spacewalk', {
    think(st, p, o, dt, info) {
      const M = G.mst, out = {}; if (!M.H) return out; const h = M.H[p.id], q = M.H[o.id], act = !!CPU.last[p.id].act; if (M.tow || M.phase === 'dawn') return out;
      if (M.phase === 'comet') return comet(M, h, q, out); if (M.phase === 'shoot') { out.act = !!h.g && !h.auto; return out; }
      const c = M.circ.find(z => !z.done), human = !info.partnerCpu;
      if (h.g) {
        cpuFor(st, 'sk', false, dt); out.act = !h.auto; const stay = () => out;
        if (!q.g) { if (st._for_both > 0) st.hold = 0; cpuFor(st, 'both', false, dt); // swing the friend on. (They went again before me: next time I go at once)
          const t = goal(M, h.g) || back(M, h.g, q), op = o.input, moved = human && (op.left || op.right || op.jump || op.down); if (human && cpuFor(st, 'hint', true, dt) > 9) { cpuFor(st, 'hint', false, dt); if (t) cpuSay(p, t.sock ? 'Plug in over there!' : 'Hold on over there!', 2); }
          const kx = (op.right ? 1 : 0) - (op.left ? 1 : 0), ky = (op.down ? 1 : 0) - (op.jump ? 1 : 0); // (a person who means to go somewhere else is let go there; else the swing carries and steadies them)
          if (t && !(moved && at(q, t) > 90 && kx * (t.x - q.x) + ky * (t.y - q.y) < 0)) { const w = round(q, t), sp = M.sats.some(s => at(s, q) < 90) ? 200 : 290; steer(out, q, w.x, w === t ? t.y + 10 : w.y, sp); }
          return out;
        }
        // both hold on: the one further back goes. (Not at once if the friend's hand slipped off the last time and left both adrift)
        if (cpuFor(st, 'both', true, dt) < (human && st.hold || 0)) return stay();
        if (c && MODES.spacewalk.closed(c, h.g, q.g)) return stay();
        if (M.crane.dir || (h.g.host === 'crane' && q.g.host === 'crane' && M.crane.u < 1)) return stay();
        if (M.wing.on && M.wing.u < 1 && h.g.host === 'wing') return stay();
        if (M.tug && M.tug.t < 1 && h.g.s === M.sats[2] && q.g.s === M.sats[2]) return stay();
        if (MODES.spacewalk.turn(M) !== p.id) { if (human && !(M.hail > SPWALK.hail.warn - 1.4) && cpuFor(st, 'go', true, dt) > 4) { cpuFor(st, 'go', false, dt); const t = goal(M, h.g); if (t) cpuSay(p, 'Let go, I’ll swing you on!', 2); } return stay(); }
        const t = goal(M, q.g); if (!t || t === h.g) return stay(); if (M.hail && h.x > 4880 && h.g.shade && M.hail > (SPWALK.hail.warn - (t.shade ? 0.3 : 2.2))) return stay();
        out.act = h.auto ? !act : false; const dx = t.x - h.x; if (Math.abs(dx) > 20) out[dx > 0 ? 'right' : 'left'] = true; return out;
      }
      if (h.stun > 0) return out;
      // floating
      if (st._for_both > 0) st.went = G.time; cpuFor(st, 'both', false, dt); if (!q.g && G.time - st.went < 1) st.hold = 0.4;
      const t = (q.g && goal(M, q.g)) || back(M, q.g, h); if (!t) { if (human) cpuSay(p, 'Hold on to something!', 2); return steer(out, h, h.x + 80, 540); }
      // a detour for star sparks the tether reaches
      if (q.g && !(c && c.b.s) && !(M.hail > 1) && cpuFor(st, 'sk', true, dt) < 3.4 && !(M.wing.on && M.wing.u < 1)) { const k = Pickups.list.filter(z => !z.by && at(z, q.g) < SPWALK.TL + 14).sort((a, b) => at(a, h) - at(b, h))[0]; if (k) { const w = round(h, k); return steer(out, h, w.x, w.y, 300); } }
      const d = at(h, t), sat = M.sats.find(s => at(s, h) < 70); const w = round(h, t); steer(out, h, w.x, w.y, q.g ? 300 : 260); if (sat) { out.jump = h.y < sat.y; out.down = !out.jump; } out.act = d < 44 && MODES.spacewalk.near(M, h) === t || (!q.g && !!MODES.spacewalk.near(M, h)); return out;
    },
  });
})();
