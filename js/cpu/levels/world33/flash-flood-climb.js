/* Pip & Bo - Computer partner: 33-2 Flash Flood Climb (js/levels/world33/flash-flood-climb.js). As Pip it hooks whatever the
   next bit of the way needs, as Bo it kicks and cranks; it waits where the other one is needed and says so. */
'use strict';

(() => {
  const N = q => cpuCx(q) / T, H_ = q => MODES.floodclimb.hOf(q), solid = c => c === '#' || c === '%';
  const standRow = (c, near) => { let b = null; for (let r = Math.max(1, near - 9); r < Math.min(G.level.rows - 1, near + 9); r++) if (solid(tile(c, r + 1)) && !solid(tile(c, r)) && (b === null || Math.abs(r - near) < Math.abs(b - near))) b = r; return b; };
  // walk to column x, far away by way of spots in between
  function go(st, p, x, tol = 5) {
    const at = N(p), near = Math.round(cpuFeet(p) / T) - 1, d = Math.sign(x - at); let w = st.way; if (Math.abs(x - at) <= 11) { st.way = null; const r = standRow(Math.floor(x), near); return cpuNav(st, p, x * T, ((r === null ? near : r) + 1) * T, { tol, flow: true, brake: 1 }); }
    if (!w || w.d !== d || (w.x - at) * d < 1.5 || Math.abs(w.x - at) > 12) { w = null; for (let k = 10; k > 1 && !w; k--) { const q = Math.floor(at + d * k), r = standRow(q, near); if (r !== null && Math.abs(r - near) < 5) w = { x: q + 0.5, r, d }; } st.way = w || (w = { x, r: near, d }); }
    return cpuNav(st, p, w.x * T, (w.r + 1) * T, { tol, flow: true, brake: 1 });
  }
  // run to an edge and jump for a spot past it (both in px); on = already there
  function leap(st, p, edge, to, tol = 8) {
    st.leap = { to, t: G.time }; const out = {}, d = Math.sign(to - edge), x = cpuCx(p); if (!p.grounded) { cpuSteer(out, p, to, tol); out.jump = p.vy < 0 && p.y + p.h > (st.leapY || -1e9) - 30; return out; }
    out[d > 0 ? 'right' : 'left'] = true; if ((x - edge) * d > -9 && !CPU.last[p.id].jump) out.jump = true; return out;
  }
  const tap = (out, on = true) => { if (on) out.act = 'tap'; return out; }, face = (p, d) => (p.face === d ? {} : { [d > 0 ? 'right' : 'left']: true });
  // the other one is in the way: no leaning on them. It stands for a moment and then hops over, or stays where it is where the spot
  // doesn't matter (st.easy)
  function manners(st, p, o, out, dt) {
    if (st.hopT > 0) { st.hopT -= dt; return { jump: true, [st.hopD > 0 ? 'right' : 'left']: true }; }
    const d = Math.abs(p.vx) > 60 ? Math.sign(p.vx) : out.right ? 1 : out.left ? -1 : 0, gap = d > 0 ? o.x - p.x - p.w : p.x - o.x - o.w, there = d && !out.jump && o.alive && (p.grounded || p.onMover) && Math.abs(o.y - p.y) < 22 && gap < 3 && gap > -8;
    if (!there) { st.lean = Math.max(0, (st.lean || 0) - dt); return out; } st.lean = (st.lean || 0) + dt; if (st.lean < 0.1) return out;
    delete out.left; delete out.right; if (st.lean > 1.2 && !st.easy) { st.lean = 0; st.hopT = 0.45; st.hopD = d; } return out;
  }
  // Bo in front of something to kick at column x; Pip a little behind it, and behind Bo, who must get there first
  function kickAt(st, p, b, dt) {
    const x = b.x * T; if (p.id === 1) { if (Math.abs(cpuCx(p) - (x - 15)) < 10 && p.grounded) return tap(face(p, 1), G.mst.kickT <= 0); return go(st, p, b.x - 0.5, 5); }
    if (cpuFor(st, 'k' + b.n, Math.abs(cpuCx(p) - x) < 200, dt) > 1.6) cpuSay(p, b.kind === 'boulder' ? 'Give it a kick!' : 'Kick it down!', 2); const o = other(p), bo = N(o), x0 = N(p), level = o.alive && Math.abs(H_(o) - H_(p)) < 0.5;
    if (!level || bo > x0 + 0.5) st.back = false; else if (bo > b.x - 5.5) st.back = true;
    if (!st.back && level && bo > x0 && bo - x0 < 1.6 && p.grounded) return {}; return go(st, p, st.back ? Math.max(b.x - 8, bo - 1.5) : b.x - 2.6, 8);
  }
  const hook = (M, p, k) => { const q = MODES.floodclimb.aim(M, p); return q && q.k === k && M.hookT <= 0 && !M.shot && (p.grounded || p.onMover) ? tap({}) : null; };

  cpuBrain('floodclimb', {
    think(st, p, o, dt, info) { st.easy = false; return manners(st, p, o, this.plan(st, p, o, dt, info) || {}, dt); },
    plan(st, p, o, dt, info) {
      const M = G.mst, out = {}, k = p.id, x = N(p), h = H_(p), cx = cpuCx(p), block = kind => M.blocks.find(b => b.kind === kind && b.hp > 0); void info; if (!p.alive || M.win) return {};
      if (M.sw[k]) { const s = M.sw[k]; if (s.i === 9) return {}; const d = s.i ? 1 : -1, a = M.ropeA[s.i] * d, v = M.ropeV[s.i] * d; if (a > 0.47 && v > 0.2) out.jump = !CPU.last[k].jump; return out; }
      const swing = (i, edge, d) => { // at the edge, where the rope comes by; Pip hooks it first
        if (!M.on.sw[i]) { if (k === 0) { const t = hook(M, p, 'sw'); if (t) { cpuSay(p, 'Hooked it! Grab the rope!', 2); return t; } } else if (cpuFor(st, 'sw' + i, Math.abs(cx - edge) < 90, dt) > 2) cpuSay(p, 'Hook that ring for us!', 2); return go(st, p, edge / T - d * (0.7 + k * 1.2), 6); }
        if (!p.grounded) { cpuSteer(out, p, M.offT[k] > 0 ? edge + d * 400 : edge - d * 8, 5); return out; } st.easy = true; return go(st, p, edge / T - d * 0.32, 3);
      };
      // ----- the dam
      if (M.part >= 7 && h > 118) {
        const t = block('truck'); if (x < 192 && t) return kickAt(st, p, t, dt);
        if (!p.grounded && x < 178) return { right: true };
        if (x < 203.6 && p.x < 203 * T + 4) return swing(1, 203 * T, 1); if (x < 214 && !p.grounded) { cpuSteer(out, p, 217 * T, 8); return out; }
        if (!M.on.heli) { if (k === 0) { const t2 = hook(M, p, 'heli'); if (t2) { cpuSay(p, 'Here! We’re here!', 2); return t2; } } return go(st, p, 221 + k, 8); }
        if (!p.grounded) { cpuSteer(out, p, M.heli.x - 8, 6); out.jump = p.vy < 0; return out; } return leap(st, p, 227 * T, M.heli.x - 8);
      }
      // ----- the geyser
      if (M.gey.on || p.onMover === M.tub || (M.cp >= 7 && x > 149 && h > 60)) {
        const t = M.tub, mid = t.x + t.w / 2; if (p.onMover !== t) { if (M.gey.on) { cpuSteer(out, p, mid, 20); return out; } if (x < 154.6 && p.grounded && cx < 156 * T - 14) return leap(st, p, 156 * T, mid + (k ? 26 : -26)); if (!p.grounded) { cpuSteer(out, p, mid + (k ? 26 : -26), 8); out.jump = p.vy < 0; return out; } return leap(st, p, 156 * T, mid); }
        if (!M.gey.on) { cpuSteer(out, p, mid + (k ? 30 : -30), 8); if (!(t.on[1 - k]) && cpuFor(st, 'tub', true, dt) > 2.5) cpuSay(p, 'Hop in!', 2); return out; }
        const th = (FF.F * T - t.y) / T, j = FF.juts.find(q => q[1] + 2 > th - 0.6), want = !j ? 162 * T : j[0] === 154 ? 162 * T + 40 : 163 * T - t.w - 40, off = clamp((want - t.x) / 46 - (M.gey.vx || 0) / 150, -1, 1) * 62; cpuSteer(out, p, mid + off + (k ? 7 : -7), 7); return out;
      }
      // ----- the trestle
      if (h > 68 && x > 105.6 && x < 156 && M.lift.y <= FF.y(72) + 1) {
        const c = block('cart'); if (c && x < 125 && x > 119) return kickAt(st, p, c, dt); if (!M.tr.on && x > 108) return go(st, p, N(o) < 108 ? 108.8 + k : 114, 8); return go(st, p, c ? 122.6 : 153.6, 8);
      }
      // ----- the lift
      if (p.onMover === M.lift || (h > 43 && h < 74 && x >= 96.6 && x < 106.4)) {
        const l = M.lift; if (l.y <= FF.y(72) + 1) return go(st, p, 108.6 + k, 8); const jet = FF.jets.find(([jh], i) => M.jetOn[i] > 0 && M.jetOn[i] < 2.6 && Math.abs(FF.y(jh) - cpuFeet(p)) < 50); void jet;
        if (k === 1) { if (Math.abs(cx - l.x - 46) > 14) { cpuSteer(out, p, l.x + 46, 6); } else if (o.onMover === l || H_(o) > 71.5 || N(o) > 106.5) out.act = 'hold'; else if (cpuFor(st, 'lift', true, dt) > 2) cpuSay(p, 'Get on, I’ll crank!', 2); return out; }
        const t = hook(M, p, 'beam'); if (t) { cpuSay(p, 'I’ll clear that beam!', 1.6); return t; } st.easy = true; cpuSteer(out, p, l.x + 150, 10); return out;
      }
      // ----- the red rock and the chimney
      if (h > 42.5 && x > 67) { const b = block('boards'); if (b) return kickAt(st, p, b, dt); return go(st, p, 101 + k, 8); }
      if (p.onMover === M.roof || (x > 56.5 && x < 72.2 && h > 22.5)) {
        const r = M.roof, easy = st.easy = true; void easy; if (p.onMover === r) {
          if (r.y <= FF.y(44) + 1) return leap(st, p, r.x + r.w, 71.5 * T); // its place on the roof, or as near to that as no stone comes down
          const home = r.x + r.w * (k ? 0.7 : 0.36), clear = x => x > r.x + 16 && x < r.x + r.w - 16 && !M.rocks.some(b => b.y < p.y + 20 && Math.abs(b.x - x) < 48); let spot = home; for (const e of [0, -58, 58, -100, 100]) if (clear(home + e)) { spot = home + e; break; }
          cpuSteer(out, p, spot, 10); if (!M.roofGo && cpuFor(st, 'roof', true, dt) > 2.5) cpuSay(p, 'Climb on the roof!', 2); return out;
        }
        if (h > 40) return { right: true, jump: p.vy < 0 }; if (!p.grounded) { cpuSteer(out, p, r.x + r.w * (k ? 0.7 : 0.36), 10); out.jump = p.vy < 0; return out; } cpuSteer(out, p, r.x + r.w - 26, 8); if (cx < r.x + r.w - 6) out.jump = !CPU.last[k].jump; return out;
      }
      if (h > 21.8 && x > 72 && x < 100.6) return swing(0, 84 * T, -1);
      if (h > 21.8 && x <= 72 && !p.grounded) { cpuSteer(out, p, 66 * T, 8); return out; }
      if (h < 9.2) st.up = false; else if (p.onMover || (p.grounded && x > 115.8)) st.up = true;
      const ci = M.crumbs.findIndex(m => p.onMover === m); if (ci >= 0) { const n = M.crumbs[ci + 1], to = n ? n.x + n.w / 2 : 98.4 * T; if (n && (n.off || n.t > 0.7)) { cpuSteer(out, p, M.crumbs[ci].x + 40, 8); if (M.crumbs[ci].t < 0.9) return out; } const m = M.crumbs[ci]; return leap(st, p, to > m.x + m.w / 2 ? m.x + m.w - 6 : m.x + 6, to); }
      if (!p.grounded && st.up && h > 9.2 && x > 97 && x < 116.4) { if (st.leap && G.time - st.leap.t < 0.9) { cpuSteer(out, p, st.leap.to, 8); out.jump = p.vy < 0; return out; } const n = M.crumbs.filter(m => !m.off && cpuFeet(p) < m.y + 46 && (p.vy < 0 || cpuFeet(p) <= m.y + 2)).sort((a, b) => a.y - b.y)[0], to = n ? n.x + n.w / 2 : 98.4 * T; cpuSteer(out, p, h > 20.6 && x < 104 ? 98.4 * T : to, 8); out.jump = p.vy < 0; return out; }
      if (h > 9.4 && x > 115.8) { const m = M.crumbs[0]; if (m.off || m.t > 0.05 || m.grow < 1) { st.easy = true; return x > 116.5 && x < 119 && p.grounded ? {} : go(st, p, 117.2 + k * 0.8, 8); } return leap(st, p, 116 * T, m.x + m.w / 2); }
      if (h > 6.6 && x > 81.8) { const b = block('boulder'); if (b) return kickAt(st, p, b, dt); if (M.rolls.some(r => r.kind === 'boulder' && !r.done)) return go(st, p, 105 - k, 8); return go(st, p, 118, 8); }
      // ----- the wash and the first rope
      const f = block('fence'); if (f && x < 26) return kickAt(st, p, f, dt);
      if (!M.on.rope) { if (k === 0 && x > 71) { const t = hook(M, p, 'rope'); if (t) { cpuSay(p, 'Up the rope!', 2); return t; } } return go(st, p, 80.4 - k * 0.9, 8); }
      if (x < 79) return go(st, p, 80.8, 6); cpuSteer(out, p, FF.rope.x, 5); if (Math.abs(cx - FF.rope.x) < 22) out.jump = p.grounded ? !CPU.last[k].jump : true; return out;
    },
  });
})();
