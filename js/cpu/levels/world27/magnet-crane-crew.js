/* Pip & Bo - Computer partner: 27-3 Magnet Crane Crew (js/levels/world27/magnet-crane-crew.js).
   wish() says what the crew wants now: where the magnet should be (x, and y of its top) and whether it is time to grab or
   let go. Pip drives there (easing off early, because the magnet swings on), Bo rides and works the magnet; whoever of
   them is the computer does their half. Bo off the magnet: Pip comes and picks them up, Bo walks to the magnet. */
'use strict';

cpuBrain('magcrane', {
  // { x, y, grab, drop, run: full speed that way, still: hold it steady, hop: Bo gets off to this x }
  // how high the magnet has to be to get from x0 to x1 over everything that stands there, with a load of height h
  over(S, MC, x0, x1, h) { let top = MC.F; const a = Math.min(x0, x1) - 70, b = Math.max(x0, x1) + 70; for (const q of S.B) if (!q.gone && q.kind === 'stack' && q.x < b && q.x + q.w > a) top = Math.min(top, q.y); for (const q of S.T) if (!q.dead && q !== S.held && q.x < b && q.x + q.w > a) top = Math.min(top, q.y); return Math.min(top - h - MC.MH - 16, 400); },
  wish(S, MC) {
    const M = S.M, h = S.held, thing = k => S.T.find(q => q.kind === k && !q.dead && !q.locked), over = q => ({ x: q.x + q.w / 2, y: Math.abs(M.x - q.x - q.w / 2) < 46 ? q.y - MC.MH + 6 : Math.min(q.y - 90, 430), grab: Math.abs(M.x - q.x - q.w / 2) < q.w / 2 + 20 && q.y - M.y - MC.MH < 22 });
    if (S.part < 2) {
      if (!S.g1) { const car = S.T.find(q => !q.dead && (q.kind === 'car') && q.x < 1100); if (h === car) return { x: 960, y: Math.abs(M.x - 960) < 50 ? MC.F - 58 - 60 : 380, drop: Math.abs(M.x - 960) < 34 && Math.abs(M.vx) < 90 && M.y > 440 }; if (car.thrown > 0 || (car.x + 66 > MC.scale[0] && car.x + 66 < MC.scale[1])) return { x: M.x, y: 380 }; return over(car); }
      const wall = S.B.find(b => b.kind !== 'gate' && b.kind !== 'stack' && !b.gone); if (!wall) return { x: M.x, y: 380 }; const ball = thing('ball');
      if (h !== ball) { if (M.x < 1560) return { x: 1760, y: 400 }; return over(ball); }
      // back off for a run-up, then full speed into it
      const back = wall.x - 300; if (S.C.x < back + 24 && Math.abs(S.C.v) < 60) S.charge = wall.id; if (S.charge === wall.id && M.x > wall.x - 70 && S.C.v < 60) S.charge = null; return S.charge === wall.id ? { x: wall.x + 200, y: 350, run: 1 } : { x: back, y: 350, tight: true };
    }
    if (S.part === 2) {
      const bat = thing('battery'); if (!bat) return { x: M.x, y: 300 }; if (h && h !== bat) return { x: Math.min(M.x, 2900), y: 380, drop: M.x < 2950 }; if (h !== bat && bat.thrown > 0) return { x: M.x, y: 400 }; if (h !== bat) { if (M.x > bat.x + 500 && M.y > 230) return { x: M.x, y: 200 }; return over(bat); }
      const R = MC.rings[S.ring], X = R ? R[0] : MC.socket, dx = Math.abs(M.x - X), up = this.over(S, MC, M.x, X, bat.h); if (R) { const y = R[1] - 36 - MC.MH; return { x: X, y: dx > 60 ? Math.min(y, up) : y, wait: dx > 130 && M.y > up + 20, still: true, hop: S.inRing || S.warn > 0 ? X + 156 : 0 }; }
      return { x: X, y: dx < 40 ? MC.F - 120 : up, wait: dx > 130 && M.y > up + 20, drop: dx < 30 && Math.abs(M.vx) < 60 && M.y > 440 };
    }
    if (S.part === 3) {
      let y = 330; for (const [x0, x1, over, yy] of MC.runs) if (M.x > x0 - 330 && M.x < x1 + (over ? 40 : 90)) { y = yy; if (!over && M.x < x0 - 20 && M.x > x0 - 210 && M.y < yy - 34) return { x: x0 - 120, y, drop: !!h }; break; } const far = S.boss ? M.x - S.boss.x : 0;
      return { x: M.x + 600, y, run: 1, drop: h && far > 0 };
    }
    const gas = thing('gas'), q = S.boss; if (!gas) return { x: 8900, y: 260 }; if (h !== gas) { if (gas.thrown > 0 || gas.y < 380) return { x: 8900, y: 240 }; return over(gas); }
    // wait out of reach while the mouth is shut; when it opens: close, let go where it can snap at it, and away
    const u = (q.cyc || 0) % 4.6, open = q.open > 0.5 && q.hurt <= 0 && u < 3.2; return { x: open && u < 2.6 ? q.x + 100 : q.x + 330, y: 330, tight: true, drop: open && M.x < q.x + 140 && M.y < 440 };
  },
  think(st, p, o, dt, info) {
    const mode = MODES.magcrane, MC = mode.test.MC, S = G.mst, out = {}, M = S.M, C = S.C, bo = G.players[1], aboard = mode.rider(S), run = d => { out[d > 0 ? 'right' : 'left'] = true; return out; }, press = () => { out.act = !CPU.last[p.id].act; return out; };
    if (S.win || S.fling) return out; const w = this.wish(S, MC), act = w.grab && !S.held && S.hum <= 0 || w.drop && S.held;
    if (p.id === 1) {
      if (S.fly) return out; const x = cpuCx(p), feet = cpuFeet(p);
      if (aboard) { if (w.hop) { if (x < M.x + 30) return run(1); if (M.vx < -25) return x > M.x + 38 ? out : run(1); out.jump = !CPU.last[1].jump; return run(1); } if (act && cpuFor(st, 'act', true, dt) > 0.12) { st.act = 0; press(); } if (Math.abs(x - M.x) > 9) run(M.x - x); return out; }
      // on a ledge while the lightning comes: stay, then hop back on
      if (w.hop && Math.abs(x - M.x) > 60) return Math.abs(w.hop - x) > 14 ? run(w.hop - x) : out;
      if (!p.grounded) { const t = (w.hop || M.x) - p.vx * 0.14 - (S.keepT > 0 ? S.keep * 0.3 : 0); if (Math.abs(t - x) > 8) run(t - x); out.jump = p.vy < 0; return out; }
      // on foot: to the magnet if it is far, else let it come; a jump when it is close enough and not swinging away
      const dx = M.x - x, d = Math.sign(dx) || 1, high = M.y > feet - 104 && M.y < feet + 130, edge = !mode.tiles(x + d * 16 - 3, feet + 4, 6, 40), dead = M.vx * d > 60, load = S.held ? Math.max(MC.MW, S.held.w) / 2 : 0;
      if (high && !dead && Math.abs(dx) < 122 && (Math.abs(dx) > load + 10 || M.y > feet - 66)) { out.jump = !CPU.last[1].jump; return Math.abs(dx) > 12 ? run(dx) : out; }
      if (!edge && Math.abs(dx) > (feet > MC.F - 8 ? 260 : 100)) return run(dx); if (!edge && high && Math.abs(dx) > 100) return run(dx); return out;
    }
    // the crane. Bo is not on board: fetch them (unless they are only hopping off for the strike)
    let g = w; const off = !aboard && !S.fly, bx = bo.x + 11; if (off && !w.hop && !(S.part === 3 && S.boss && M.x - S.boss.x < 260 && bx < M.x - 500)) {
      // empty hands: right over Bo, who jumps up through the magnet. With a load: down beside them, where there is room
      const feet = cpuFeet(bo), H = S.held, y = Math.min(feet - (H ? 10 : 62), MC.F - MC.MH - (H ? H.h : 0) + 8), hw = Math.max(MC.MW, H ? H.w : 0) / 2, fits = X => !mode.tiles(X - hw, y - 12, hw * 2, MC.MH + (H ? H.h : 0)), side = [1, -1].map(k => bx + k * (hw + 26)).filter(fits).sort((a, b) => Math.abs(a - M.x) - Math.abs(b - M.x))[0], X = H ? (side === undefined ? bx + hw + 26 : side) : bx;
      const near = Math.abs(M.x - X) < 44 || (H && Math.abs(M.x - X) < 100 && Math.abs(M.y - y) < 70); g = bo.grounded ? { x: X, y: near ? y : Math.min(y, this.over(S, MC, M.x, X, H ? H.h : 0)), tight: true } : { x: M.x, y: M.y, still: true }; if (cpuFor(st, 'alone', !info.partnerCpu && Math.abs(bx - M.x) < 130, dt) > 2.5) cpuSay(p, 'Hop on!', 2);
    }
    if (off && S.held && S.held.kind === 'ball' && !w.hop && cpuFor(st, 'free', true, dt) > 0.4) { st.free = 0; press(); }
    if (off && act && !w.hop && !info.partnerCpu && cpuFor(st, 'solo', true, dt) > 5) { st.solo = 3; press(); }
    if (g.wait) { /* up first, then along */ } else if (g.run) { run(g.run); if (S.part === 3 && S.boss && M.x - S.boss.x > 560 && S.boss.eat <= 0) delete out.right; } else { const lead = C.v * Math.abs(C.v) / 1150, d = g.x - C.x - lead * 0.9 - (M.x - C.x) * 0.25; if (Math.abs(d) > (g.still || g.tight ? 5 : 9)) run(d); }
    const dy = g.y - M.y; if (dy > 7) out.down = true; else if (dy < -7) out.up = true; return out;
  },
});
