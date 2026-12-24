/* Pip & Bo - Computer partner: 33-3 Blizzard Whiteout (js/levels/world33/blizzard-whiteout.js). As Pip it lights, melts,
   lures and dazzles; as Bo it breaks and climbs. It stays near the other one and says what it is about to do. */
'use strict';

(() => {
  const N = q => cpuCx(q) / T, feet = q => cpuFeet(q), solid = c => c === '#' || c === '%';
  const standRow = (c, near) => { let b = null; for (let r = Math.max(1, near - 14); r < Math.min(G.level.rows - 1, near + 14); r++) if (solid(tile(c, r + 1)) && !solid(tile(c, r)) && (b === null || Math.abs(r - near) < Math.abs(b - near))) b = r; return b; };
  // walk to column x: far away by way of spots in between, each kept until it is reached
  function go(st, p, x, tol = 5, row) {
    const at = N(p), near = Math.round(feet(p) / T) - 1; let w = st.way; if (row === undefined || solid(tile(Math.floor(x), row))) row = standRow(Math.floor(x), near); if (row === null) row = near;
    if (Math.abs(x - at) <= 13) { st.way = null; return cpuNav(st, p, x * T, (row + 1) * T, { tol }); }
    const d = Math.sign(x - at);
    if (!w || w.d !== d || (w.x - at) * d < 1.5 || Math.abs(w.x - at) > 13) { w = null; for (let k = 11; k > 1 && !w; k--) { const q = Math.floor(at + d * k), r = standRow(q, near); if (r !== null && Math.abs(r - near) < 7) w = { x: q + 0.5, r, d }; } st.way = w || (w = { x, r: row, d }); }
    return cpuNav(st, p, w.x * T, (w.r + 1) * T, { tol });
  }
  const tap = (out, on = true) => { if (on) out.act = 'tap'; return out; };
  const swing = out => tap(out, G.mst.pickT <= 0);   // Bo's pick, once it is ready again
  const blockAhead = (x, kinds) => G.mst.ice.filter(q => q.hp > 0 && kinds.includes(q.kind) && q.x + q.w > x - 0.5).sort((a, b) => a.x - b.x)[0];

  // the cliff: Bo up the ice, Pip up the rope
  function cliff(st, p, o, dt) {
    const M = G.mst, out = {}, me = feet(p), fi = BZ.faces.findIndex(([c, foot, top]) => me > top * T + 2 && me <= foot * T + 4 && N(p) < c + 0.4); if (fi < 0) return null;
    const [c, foot, top] = BZ.faces[fi], wx = c * T, oUp = o.alive && feet(o) <= top * T + 3 && cpuCx(o) > wx - 12;
    if (p.id === 1) {
      const melt = M.ice.find(q => q.hp > 0 && q.kind === 'melt' && q.x === c);
      if (melt && me < (foot - 1.5) * T && cpuFor(st, 'spk', true, dt) > 1) cpuSay(p, 'Melt it for me!', 2);
      const lump = M.lumps.find(b => !b.dead && c === 55 && b.y < p.y && p.y - b.y < 130);
      if (p.x + p.w > wx - 5 && p.x + p.w < wx + 4) { out.jump = !lump || me > (foot - 1) * T; out.right = true; return out; }
      if (!p.grounded) { cpuSteer(out, p, wx - 11, 2); out.jump = p.vy < 0; return out; }
      if (wx - cpuCx(p) < 34) { out.right = true; return out; }
      return go(st, p, c - 0.45, 5, foot - 1);
    }
    // Pip: shoot what is up there, then the rope
    const q = MODES.whiteout.aim(M, p); if (q && (q.ice || q.lump) && M.shotT <= 0 && p.grounded) { if (q.lump) cpuSay(p, 'Got it!', 1); return tap(q.x > cpuCx(p) ? { right: true } : { left: true }); }
    const want = M.ice.find(z => z.hp > 0 && z.kind === 'melt' && z.x === c); if (want) return go(st, p, c - 5, 6, foot - 1);
    if (oUp) { cpuSteer(out, p, wx - 16, 6); if (wx - 16 - cpuCx(p) < 20) { out.jump = p.grounded ? !CPU.last[p.id].jump : true; } if (wx - cpuCx(p) > 60) return go(st, p, c - 0.9, 6, foot - 1); return out; }
    if (cpuFor(st, 'wait' + fi, true, dt) > 4) cpuSay(p, 'You climb, I’ll cover you!', 2.4);
    return go(st, p, c - (fi === 2 ? 4 : 3), 8, foot - 1);
  }

  function lake(st, p, o, dt) {
    const M = G.mst, w = M.whale, out = {}, ridge = M.ice.find(q => q.hp > 0 && BZ.ridges.includes(q.x)), x = N(p), lure = M.flares.some(f => f.stuck && f.t > 1.2 && f.x > 63 * T), danger = w.mode === 'tell' && Math.abs(w.hx - cpuCx(p)) < 74;
    if (danger && p.grounded) { out[cpuCx(p) < w.hx && !(ridge && cpuCx(p) > ridge.x * T - 90) ? 'left' : cpuCx(p) < w.hx ? 'left' : 'right'] = true; if (tile(Math.floor(x + (out.left ? -1 : 1)), 42) !== '%' && x > 63 && x < 112) out.jump = !CPU.last[p.id].jump; return out; }
    if (p.id === 1) {
      if (!ridge) return go(st, p, 114.5, 8);
      const near = Math.abs(cpuCx(p) - (ridge.x * T - 14)) < 16;
      if (near) { out.right = p.face < 0 || p.x + p.w < ridge.x * T - 14; if (!(w.mode === 'swim' && !lure && M.still[1] > 0.8 && ridge.hp > 2)) swing(out); else { out.left = true; out.right = false; } return out; }
      if (!lure && x > ridge.x - 4 && Math.abs(w.x - cpuCx(p)) < 260) cpuSay(p, 'Throw a flare for it to chase!', 2);
      return go(st, p, ridge.x - 0.46, 5);
    }
    // Pip: a flare on the ice behind them keeps the narwhal busy
    if (ridge && !lure && M.shotT <= 0 && p.grounded && x > 66 && N(o) > ridge.x - 12) { cpuSay(p, 'Look, a light! Over here!', 1.6); return p.face < 0 && !p.vx ? tap({}) : p.face < 0 ? tap({ left: true }) : { left: true }; }
    if (!ridge) return go(st, p, 113.6, 8);
    st.wob = (st.wob || 0) + dt; return go(st, p, ridge.x - 5.5 + (Math.sin(st.wob * 1.3) > 0 ? 1.6 : -1.6), 6);
  }

  function cave(st, p, o, dt) {
    const M = G.mst, y = M.yeti, out = {}, pil = M.pill.find(q => q.hp > 0), x = cpuCx(p);
    const ball = y.balls.find(b => Math.abs(b.x - x) < 170 && b.vy > -50), dag = y.ices.find(s => Math.abs(s.x - x) < 34);
    if (dag) { out[dag.x > x ? 'left' : 'right'] = true; return out; }
    if (M.av.on) return go(st, p, BZ.sledX / T + (p.id ? 0.5 : -0.5), 6);
    if (!pil) return go(st, p, 131 + p.id, 8);
    if (ball && p.grounded && Math.abs(ball.x - x) < 120) { out.jump = !CPU.last[p.id].jump; return out; }
    if (!p.grounded && ball) { out.jump = p.vy < 0; return out; }
    if (p.id === 0) {
      if (y.mode === 'sleep') return go(st, p, 129, 8);
      const q = MODES.whiteout.aim(M, p); if (q && q.yeti && M.shotT <= 0 && p.grounded && Math.abs(cpuCx(o) - pil.x) < 200) { cpuSay(p, 'Now! Hit the ice!', 1.8); return tap({ right: true }); }
      return go(st, p, pil.i ? 138.5 : 130.6, 10);
    }
    const safe = y.mode === 'dazzle' || pil.i === 0;
    if (!safe) { if (y.mode !== 'sleep' && cpuFor(st, 'eyes', true, dt) > 2) cpuSay(p, 'A flare in its eyes!', 2); return go(st, p, 138.6, 8); }
    if (Math.abs(x - pil.x + 22) < 14) { out.right = p.face < 0; return swing(out); }
    return go(st, p, pil.x / T - 0.75, 5);
  }

  function sled(st, p) {
    const M = G.mst, q = M.sled, out = {}, d = q.d, lag = p.id ? 8 : 0;
    for (const g of BZ.gaps) if (g[2] !== 2 && !q.air && g[0] - d > 6 && g[0] - d < (g[2] ? 92 : 66) - lag && (g[2] || p.id === 0)) { out.jump = !CPU.last[p.id].jump; return out; }
    if (d > BZ.ramp[0] + 40 && d < BZ.ramp[1] && !q.armed[p.id]) out.jump = !CPU.last[p.id].jump;
    if (p.id === 1) { for (const b of BZ.bars) if (M.broke[b] === undefined && b - d < 118 && b - d > 0) swing(out); } else for (const c of BZ.curts) if (!M.broke[c] && c - d < 560 && c - d > 0 && !M.flares.length) tap(out, M.shotT <= 0);
    return out;
  }

  function station(st, p, o, dt) {
    const M = G.mst, S = BZ.gx, G0 = BZ.gy, out = {}, x = N(p), top = feet(p) < (G0 - 11) * T, wall = M.ice.find(q => q.x === S + 28), oTop = feet(o) < (G0 - 11) * T;
    if (!top && x > S + 4.5 && x < S + 27.4 && (M.gustT < 0.35 || M.gust > 0.12)) { if (p.grounded) { out.down = true; return out; } return go(st, p, x + 1, 8); }
    if (!top) {
      if (p.id === 0) {
        const q = MODES.whiteout.aim(M, p); if (q && p.grounded && M.shotT <= 0 && (q.lamp || q.gear) && q.x > cpuCx(p) - 60) return tap(q.x > cpuCx(p) ? { right: true } : { left: true });
        if (wall.hp > 0) { const l = M.lamps.find(z => !z.on && z.x > S * T); return go(st, p, l ? Math.min(l.x / T - 1.5, S + 26) : S + 26.2, 8); }
        if (!M.gear) return go(st, p, S + 30.6, 6);
      } else if (wall.hp > 0) { if (Math.abs(cpuCx(p) - (wall.x * T - 14)) < 15) { out.right = p.face < 0; return swing(out); } const l = M.lamps.find(z => !z.on && z.x > S * T && z.x < (S + 26) * T); if (l && l.x / T < x + 4 && x > l.x / T - 1) return go(st, p, x, 8); return go(st, p, S + 27.55, 5); }
      if (!M.gear) return go(st, p, S + 29.2, 8);
      const m = M.plat, c = (m.x + m.w / 2) / T + (p.id ? 1.1 : -1.1);
      if (p.onMover === m) { cpuSteer(out, p, c * T, 6); if (!m.on[o.id] && cpuFor(st, 'lift', true, dt) > 2) cpuSay(p, 'Hop on the lift!', 2); return out; }
      if (m.y < (G0 - 2) * T) return go(st, p, S + 28.6, 8);
      cpuSteer(out, p, c * T, 6); if (cpuCx(p) < c * T && p.grounded && p.x + p.w > m.x - 8 && p.x < m.x) out.jump = !CPU.last[p.id].jump; if (!p.grounded) out.jump = p.vy < 0; return x < S + 29 ? go(st, p, S + 29.4, 5) : out;
    }
    if (p.onMover === M.plat) { if (M.plat.y > (G0 - 12) * T + 1) { cpuSteer(out, p, M.plat.x + M.plat.w / 2 + (p.id ? 32 : -32), 6); return out; } out.right = true; return out; }
    if (!M.lit) {
      if (M.bIce > 0) { if (p.id === 1) { const bx = (S + 46) * T; if (Math.abs(cpuCx(p) - bx + 24) < 14) { out.right = p.face < 0; return swing(out); } return go(st, p, S + 45.1, 5, G0 - 13); } return go(st, p, S + 42.5, 8, G0 - 13); }
      if (p.id === 0) { const q = MODES.whiteout.aim(M, p); if (q && q.beacon && M.shotT <= 0) { cpuSay(p, 'Here goes!', 1.4); return tap({ right: true }); } return go(st, p, S + 43, 8, G0 - 13); }
      if (cpuFor(st, 'lamp', true, dt) > 2) cpuSay(p, 'Light the beacon!', 2); return go(st, p, S + 48, 8, G0 - 13);
    }
    void oTop; const d = G.level.door; return M.lit > 3.2 ? go(st, p, (d.x + d.w / 2 + (p.id ? 9 : -9)) / T, 4, G0 - 13) : {};
  }

  cpuBrain('whiteout', {
    think(st, p, o, dt, info) {
      const M = G.mst, out = {}; if (M.sled.on) return sled(st, p); if (!p.alive) return {}; const x = N(p); void info;
      if (M.part === 6) return station(st, p, o, dt);
      // Pip lights what is near on the way
      if (p.id === 0 && x < 121 && p.grounded && M.shotT <= 0) { const q = MODES.whiteout.aim(M, p, 330); if (q && (q.lamp || (q.ice && x < 34)) && q.x > cpuCx(p) - 40) return tap(q.x > cpuCx(p) ? { right: true } : { left: true }); }
      if (x < 36.9 && feet(p) > 56 * T) {
        const b = blockAhead(x, ['pick', 'melt']); if (b && b.x < 35) {
          if (p.id === 1 && b.kind === 'pick') { if (Math.abs(cpuCx(p) - (b.x * T - 14)) < 15) { out.right = p.face < 0; return swing(out); } return go(st, p, b.x - 0.46, 5); }
          if (cpuFor(st, 'b' + b.x, Math.abs(x - b.x) < 5, dt) > 2.5) cpuSay(p, b.kind === 'pick' ? 'Smash the ice!' : 'A flare will melt that!', 2); return go(st, p, b.x - (b.kind === 'pick' ? 3 : 2.2) - p.id, 8);
        }
      }
      if (x < 62 && feet(p) > 42 * T + 4) { const c = cliff(st, p, o, dt); if (c) return c; }
      if (x < 113) {
        // wait at the top until the other one is up
        if (x < 63 && feet(o) > 42 * T + 4 && o.alive) return go(st, p, 57.2 + p.id * 0.6, 6);
        return lake(st, p, o, dt);
      }
      if (x < 126 && N(o) < 113 && o.alive) return go(st, p, 116 + p.id * 1.4, 8);
      return cave(st, p, o, dt);
    },
  });
})();
