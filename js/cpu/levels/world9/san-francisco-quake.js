/* Pip & Bo - Computer partner: 9-2 San Francisco 1906 Quake (js/levels/world9/san-francisco-quake.js). At a plank it takes
   the job you leave (hold the rope, or cross); in the hotel it climbs, hops what rolls and helps with the wardrobe; on
   the cable car it keeps the blanket under whoever falls next. */
'use strict';

(() => {
  const tap = p => !CPU.last[p.id].jump;
  const to = (out, h, x, tol = 5) => { const d = x - h.x; if (Math.abs(d) > tol) out[d < 0 ? 'left' : 'right'] = true; return Math.abs(d) <= tol; };

  // which side of a plank someone is on: 0 before it, 1 past it, 0.5 on it. Places are the plank's own (hotel: its floor)
  const spot = (M, q, h) => (q.hotel ? MODES.quake.local(M, h.x, h.y) : [h.x, h.y]);
  function plank(st, M, p, h, oh, q, info, dt, near) {
    const out = {}, [x] = spot(M, q, h), [ox, oy] = spot(M, q, oh), past = x > q.x1 && h.g !== q.seg, them = oh.out ? st.them : ox > q.x1 && oh.g !== q.seg || !!q.hotel && oy < q.y - 60, go = X => { const d = X - x; if (Math.abs(d) > 7) out[d < 0 ? 'left' : 'right'] = true; return Math.abs(d) <= 20; }; st.them = them;
    if (past && them) return null;
    if (h.g === q.seg) { out.right = true; return out; }
    if (past) { if (Math.abs(x - q.ropes[1]) < (q.hotel && h.g && h.g.kind === 'floor' ? 70 : 26) || go(q.ropes[1] + (q.hotel && x > q.ropes[1] ? 24 : 0))) { // (in the hotel the stairs start right beside the rope)
      out.act = true; if (cpuFor(st, 'come', true, dt) > 0.6) cpuSay(p, 'Come over, I’ve got it!', 2); } return out; }
    const cross = () => { if (q.up > 0.93) { out.right = true; return out; } go(q.x0 - 14); if (cpuFor(st, 'ask', oh.g && !q.was, dt) > 2.2) cpuSay(p, 'Hold the rope!', 2); return out; };
    if (them) return cross(); cpuFor(st, 'come', false, dt);
    if (q.hold === 1 - p.id || G.players[1 - p.id].input.act && oh.g && Math.abs(ox - q.ropes[0]) < (q.near ? q.near[0] : 34)) st.goT = 1.2; else st.goT = (st.goT || 0) - dt; if (h.g && (info.partnerCpu ? info.first : st.goT > 0)) return cross();
    if (!near) return null; if (go(q.ropes[0])) { out.act = true; if (cpuFor(st, 'go', true, dt) > 0.5) cpuSay(p, 'Go, I’ll hold it!', 2.2); } return out;
  }

  // over what rolls about on floor k
  const hop = (M, p, k, x, d, out) => { for (const q of M.stuff) if (q.k === k) { const a = (q.x - x) * d; if (a > 0 && a < q.hw + 50 + Math.max(0, -q.v * d) * 0.2) out.jump = tap(p); } };
  // up through the hotel: to the foot of the stairs, over what rolls
  function climb(M, p, h, oh, st, info, dt) {
    const out = {}, [x, y] = MODES.quake.local(M, h.x, h.y), g = h.g; if (!g) { out.jump = h.vy < 0; const d = st.dir || 0; if (d) out[d < 0 ? 'left' : 'right'] = true; return out; }
    // the other one is back before the second plank: down the stairs again to hold the rope
    const H = SFQ.hotel.h, lost = !M.fall && !oh.out && MODES.quake.local(M, oh.x, oh.y), need = lost && lost[1] > -2 * H - 30 && lost[0] < SFQ.plank2[1] - 20 && (g.k > 2 || g.k === 2 && g.kind === 'stair'); st.back2 = need ? (st.back2 || 0) + dt : Math.max(0, Math.min(1.5, st.back2 || 0) - dt);
    if (st.back2 > 1 && (g.k > 2 || g.k === 2 && g.kind === 'stair')) {
      // straight down through the floors where no stairs are in the way, and the last stairs on foot: they end by the far rope
      cpuSay(p, 'Coming back for you!', 3); let d = 1; if (g.kind === 'stair') { d = g.up ? -1 : 1; if (g.k !== 2 && x > 70 && x < 510) d = 0; } else if (g.kind === 'roof' || g.k > 3) d = Math.abs(300 - x) > 14 ? Math.sign(300 - x) : 0;
      st.dir = d; if (d) out[d < 0 ? 'left' : 'right'] = true; else out.down = true; if (g.kind === 'floor' && d) hop(M, p, g.k, x, d, out); return out;
    }
    // two floors ahead: far enough (a person may be slow, or have slid down again)
    if (lost && !info.partnerCpu && g.kind === 'floor' && g.k > 2 && lost[1] - y > 1.5 * H) { if (cpuFor(st, 'up', true, dt) > 1.5) cpuSay(p, 'Up here!', 2); if (Math.abs(x - 290) > 40) { const d = st.dir = Math.sign(290 - x); out[d < 0 ? 'left' : 'right'] = true; hop(M, p, g.k, x, d, out); } return out; }
    if (g.kind === 'stair') { st.dir = g.up ? 1 : -1; out[g.up ? 'right' : 'left'] = true; return out; }
    if (g.kind === 'roof') { st.dir = 0; if (M.fall) return out; to(out, h, SFQ.hotel.x + 190 + p.id * 50, 12); return out; }
    const k = g.k === undefined ? 0 : g.k, s = M.stairs[k], up = s.b > s.a ? 1 : -1, past = st.past = (x - s.a) * up > (st.past ? -1 : 6), dir = past ? -up : (st.back > 0 && k !== 1 ? -up : up), [ox, oy] = MODES.quake.local(M, oh.x, oh.y);
    if (k === 2) { const q = M.planks[1], r = plank(st, M, p, h, oh, q, info, dt, oy < -1.5 * SFQ.hotel.h); if (r) return r; if (x < q.x0 + 4) { const d = q.ropes[0] - x; if (Math.abs(d) > 7) out[d < 0 ? 'left' : 'right'] = true; return out; } } // (by the rope: the floor tilts, so it takes some walking to stay there)
    if (!past && st.back > 0) st.back -= dt; else if (past) st.back = 0;
    if (info.partnerCpu && p.id === 1 && oh.g && Math.abs(ox - x) < 24 && Math.abs(oy - y) < 20 && !h.push && (k !== 1 || M.robe.gone) && cpuFor(st, 'lag', true, dt) < 0.3) return out; cpuFor(st, 'lag', Math.abs(ox - x) < 24, dt);
    let d = dir; if ((s.a - x) * up > 0) d = up; if (Math.abs(x - s.a) < 5 && !past) d = up; st.dir = d; out[d < 0 ? 'left' : 'right'] = true;
    hop(M, p, k, x, d, out);
    if (k === 1 && !M.robe.gone && h.push && !oh.push && cpuFor(st, 'rb', true, dt) > 1.6) cpuSay(p, 'Help me push!', 2);
    return out;
  }

  function car(M, p, h, oh, st, dt) {
    const out = {}, c = M.car, q = M.drops.find(q => !q.done && (q.t >= 0 || q.x - c.x < 260)), mid = q ? 150 + q.u * 128 : 150, half = 40, want = clamp(mid, half + 16, SFQ.car - half - 16) + (st.left ? -half : half); if (h.g !== c.seg) { out.right = h.x < c.x; out.left = !out.right; out.jump = h.vy < 0; return out; }
    if (!c.go) { to(out, h, c.x + (st.left ? -46 : 46), 8); return out; } if (st.side === undefined || cpuFor(st, 'sw', oh.g === c.seg && (oh.s < h.s) === st.left, dt) > 0.4) { st.left = oh.s === h.s ? p.id === 1 : h.s < oh.s; st.side = 1; }
    let x = want; if (!isCpuPlayer(1 - p.id) && oh.g === c.seg) x = clamp(want, oh.s - 96, oh.s + 96); if (Math.abs(x - h.s) > 6) out[x < h.s ? 'left' : 'right'] = true; return out;
  }

  cpuBrain('quake', {
    noIdleStop: true, // (it may hold the rope while the person can only wait)
    think(st, p, o, dt, info) {
      const M = G.mst, h = M.h && M.h[p.id], oh = M.h && M.h[1 - p.id], out = {}; if (!h || h.out) return out;
      if (M.car.go || h.g === M.car.seg) return car(M, p, h, oh, st, dt);
      if (M.fall) { // stay on the ridge while it turns, then along the side to the car
        if (!M.down) { const [cx] = MODES.quake.at(M, 0, SFQ.roof), a = M.ang; if (a < 0.3) to(out, h, cx + 60, 10); else if (a < 0.75) to(out, h, cx - 2 + p.id * 8, 7); else to(out, h, cx - 40 - p.id * 24, 10); return out; }
        const c = M.car; if (h.x < SFQ.hill + 40) { out.right = true; return out; } if (h.g) { if (h.x < c.x - SFQ.car / 2 - 46) out.right = true; else { out.right = true; out.jump = tap(p); } } else { out.right = true; out.jump = h.vy < 0; } return out;
      }
      // the other one is still before the first plank: back to the rope
      const q0 = M.planks[0]; if (cpuFor(st, 'fetch', !oh.out && !!oh.g && oh.g !== q0.seg && oh.x < q0.x1 && h.x > q0.x1 + 80, dt) > 1.5) { if (h.g && h.g.k > 0) out.down = true; else out.left = true; return out; }
      if (h.x > SFQ.hotel.x + 2 || h.g && h.g.kind !== 'slab' && h.g.kind !== 'plank') return climb(M, p, h, oh, st, info, dt);
      const q = M.planks[0]; if (h.x > q.x0 - 130 && h.x < q.x1 + 90) { const r = plank(st, M, p, h, oh, q, info, dt, true); if (r) return r; }
      // down the breaking street; wait for the other one if there is time
      if (h.x - oh.x > 380 && !oh.out && h.x - M.tear > 620 && h.g) { if (cpuFor(st, 'w', true, dt) > 1.5) cpuSay(p, 'This way!', 2); return out; } cpuFor(st, 'w', false, dt);
      out.right = true; if (!h.g) { out.jump = h.vy < 0; return out; } if (h.g.kind === 'slab' && h.g !== M.ledge) { const g = h.g, i = M.slabs.indexOf(g), n = M.slabs[i + 1]; if (n && g.x1 - h.x < 26 && (n.x0 - g.x1 > 16 || n.y0 < g.y1 - 14)) out.jump = tap(p); }
      return out;
    },
  });
})();
