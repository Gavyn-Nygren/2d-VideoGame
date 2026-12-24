/* Pip & Bo - Computer partner: 27-3 Magnet Crane Crew (js/levels/world27/magnet-crane-crew.js).
   wish() says what the crew wants now: where the magnet should be (x, and y of its top) and whether it is time to grab or
   let go. Pip drives there (easing off early, because the magnet swings on), Bo rides and works the magnet; whoever of
   them is the computer does their half. Bo off the magnet: Pip comes and picks them up, Bo walks to the magnet. */
'use strict';

// (it never stops for somebody who presses nothing: whoever rides or waits for the magnet can only wait)
cpuBrain('magcrane', {
  noIdleStop: true,
  // { x, y, grab, drop, run: full speed that way, still: hold it steady, hop: Bo gets off to this x }
  // how high the magnet has to be to get from x0 to x1 over everything that stands there, with a load of height h
  over(S, MC, x0, x1, h) { let top = MC.F; const a = Math.min(x0, x1) - 70, b = Math.max(x0, x1) + 70; for (const q of S.B) if (!q.gone && q.kind === 'stack' && q.x < b && q.x + q.w > a) top = Math.min(top, q.y); for (const q of S.T) if (!q.dead && q !== S.held && q.x < b && q.x + q.w > a) top = Math.min(top, q.y); return Math.min(top - h - MC.MH - 16, 400); },
  wish(S, MC) {
    const M = S.M, h = S.held, thing = k => S.T.find(q => q.kind === k && !q.dead && !q.locked), mode = MODES.magcrane;
    // over a thing (or over what lies on top of it), across whatever stands between
    const over = z => { const q = mode.topOf(S, z), x = q.x + q.w / 2, d = Math.abs(M.x - x), up = this.over(S, MC, M.x, x, 0), wall = S.B.some(b => !b.gone && b.kind === 'stack' && b.x < Math.max(M.x, x) && b.x + b.w > Math.min(M.x, x)); return { q, x, y: d < 46 ? q.y - MC.MH + 6 : Math.min(q.y - 90, 430, wall ? up : 430), wait: wall && d > 60 && M.y > up + 30, grab: d < q.w / 2 + 20 && q.y - M.y - MC.MH < 22 && q.y - M.y - MC.MH > -9 }; };
    // something on the magnet that is no use now: put it down, but not where the next thing has to stand or be picked up
    const away = (x, r) => ({ x: Math.abs(M.x - x) < r ? (M.x < x && x - r - 20 > S.C.x - 400 ? x - r - 20 : x + r + 20) : M.x, y: 360, drop: Math.abs(M.x - x) >= r - 4 && Math.abs(M.vx) < 200 });
    if (S.part < 2) {
      if (!S.g1) { const cars = S.T.filter(q => !q.dead && !q.locked && (q.kind === 'car' || q.kind === 'van' || q.kind === 'bug') && q.x < 1500), car = cars.includes(h) ? h : cars.find(q => q.kind === 'car') || cars[0]; if (!car) return { x: M.x, y: 380 }; if (h && h !== car) return away(car.x + car.w / 2, 170); if (h === car) return { x: 960, y: Math.abs(M.x - 960) < 50 ? MC.F - 58 - 60 : 380, drop: Math.abs(M.x - 960) < (Math.abs(M.vx) < 12 ? 52 : 34) && Math.abs(M.vx) < 90 && (M.y > 440 || mode.stands(S)) }; if (car.thrown > 0 || (car.x + 66 > MC.scale[0] && car.x + 66 < MC.scale[1])) return { x: M.x, y: 380 }; return over(car); }
      const wall = S.B.find(b => b.kind !== 'gate' && b.kind !== 'stack' && !b.gone); if (!wall) return { x: M.x, y: 380 }; const ball = thing('ball');
      if (!ball) return { x: M.x, y: 380 }; if (h && h !== ball) return away(ball.x + ball.w / 2, 170); if (h !== ball) { if (M.x < 1560 && ball.x > 1560) return { x: 1760, y: 400 }; return over(ball); }
      // back off for a run-up, then full speed into it
      const back = wall.x - 300; if (S.C.x < back + 24 && Math.abs(S.C.v) < 60) S.charge = wall.id; if (S.charge === wall.id && M.x > wall.x - 70 && S.C.v < 60) S.charge = null; return S.charge === wall.id ? { x: wall.x + 200, y: 350, run: 1 } : { x: back, y: 350, tight: true };
    }
    if (S.part === 2) {
      const bat = thing('battery'); if (!bat) return { x: M.x, y: 300 }; if (h && h !== bat) return away(bat.x + bat.w / 2, 170); if (h !== bat && bat.thrown > 0) return { x: M.x, y: 400 }; if (h !== bat) { if (M.x > bat.x + 500 && M.y > 230) return { x: M.x, y: 200 }; return over(bat); }
      const R = MC.rings[S.ring], X = R ? R[0] : MC.socket, dx = Math.abs(M.x - X), up = this.over(S, MC, M.x, X, bat.h); if (R) { const y = R[1] - 36 - MC.MH; return { x: X, y: dx > 60 ? Math.min(y, up) : y, wait: dx > 130 && M.y > up + 20, still: true, hop: S.inRing || S.warn > 1 ? X + 156 : 0 }; }
      return { x: X, y: dx < 40 ? MC.F - 120 : up, wait: dx > 130 && M.y > up + 20, drop: dx < 34 && Math.abs(M.vx) < 60 && M.y > 412 };
    }
    if (S.part === 3) {
      let y = 330; for (const [x0, x1, over, yy] of MC.runs) if (M.x > x0 - 330 && M.x < x1 + (over ? 40 : 90)) { y = over ? yy : yy + 24; if (!over && M.x < x0 - 20 && M.x > x0 - 210 && M.y < yy - 34) return { x: x0 - 120, y, drop: !!h }; break; } const far = S.boss ? M.x - S.boss.x : 0;
      return { x: M.x + 600, y, run: 1, drop: h && far > 0 };
    }
    const gas = thing('gas'), q = S.boss; if (h && h !== gas) return away(gas && gas.rest ? gas.x + 23 : MC.pipe, 190); if (!gas) return { x: 8900, y: 260 }; if (h !== gas) { if (gas.thrown > 0 || gas.y < 380) return { x: 8900, y: 240 }; return over(gas); }
    // wait out of reach while the mouth is shut; when it opens: close, let go where it can snap at it, and away
    const u = (q.cyc || 0) % 4.6, open = q.open > 0.5 && q.hurt <= 0 && u < 3.2; return { x: open && u < 2.6 ? q.x + 100 : q.x + 330, y: 330, tight: true, drop: open && M.x < q.x + 146 && M.y < 466 };
  },
  think(st, p, o, dt, info) {
    const mode = MODES.magcrane, MC = mode.test.MC, S = G.mst, out = {}, M = S.M, C = S.C, bo = G.players[1], aboard = mode.rider(S), run = d => { out[d > 0 ? 'right' : 'left'] = true; return out; }, press = () => { out.act = !CPU.last[p.id].act; return out; };
    if (S.win || S.fling) return out; const w = this.wish(S, MC), act = w.grab && !S.held && S.hum <= 0 || w.drop && S.held;
    if (p.id === 1) {
      if (S.fly) return out; const x = cpuCx(p), feet = cpuFeet(p);
      if (aboard) { st.foot = 0; if (w.hop) { if (x < M.x + 30) return run(1); if (M.vx < -25) return x > M.x + 38 ? out : run(1); out.jump = !CPU.last[1].jump; return run(1); } // (or wherever the hint says "Grab", if the magnet stays there: whoever stops the chain at that word waits for them)
        const near = cpuFor(st, 'near', !act && !!w.q && !S.held && S.hum <= 0 && mode.reach(S) === w.q, dt) > 0.5; if (act && cpuFor(st, 'act', true, dt) > 0.12 || near) { st.act = st.near = 0; press(); } if (Math.abs(x - M.x) > 9) run(M.x - x); return out; }
      // on a ledge while the lightning comes: stay, then hop back on
      if (w.hop && Math.abs(x - M.x) > 60) return Math.abs(w.hop - x) > 14 ? run(w.hop - x) : out;
      if (!p.grounded) { const t = (w.hop || M.x) - p.vx * 0.14 - (S.keepT > 0 ? S.keep * 0.3 : 0); if (Math.abs(t - x) > 8) run(t - x); out.jump = p.vy < 0; return out; }
      // no way back on for a while: whistle for the bubble
      if (!w.hop && !(S.warn > 1) && cpuFor(st, 'foot', true, dt) > (S.part === 3 ? 1.4 : 3)) { st.foot = 0; press(); }
      // on foot: to the magnet if it is far, else let it come; a jump when it is close enough and not swinging away
      const dx = M.x - x, d = Math.sign(dx) || 1, high = M.y > feet - 104 && M.y < feet + 130, edge = !mode.tiles(x + d * 16 - 3, feet + 4, 6, 40), dead = M.vx * d > 60, load = S.held ? Math.max(MC.MW, S.held.w) / 2 : 0;
      if (S.held && M.y > feet - 150 && Math.abs(dx) < load + 14) { const s = dx > 0 ? -1 : 1, free = k => mode.tiles(x + k * (load + 30) - 11, feet - 24, 22, 20) === null && !!mode.tiles(x + k * (load + 30) - 3, feet + 4, 6, 40); return run(free(s) || !free(-s) ? s : -s); }
      if (high && !dead && Math.abs(dx) < 122 && (Math.abs(dx) > load + 10 || M.y > feet - 66)) { out.jump = !CPU.last[1].jump; return Math.abs(dx) > 12 ? run(dx) : out; }
      if (!edge && Math.abs(dx) > (feet > MC.F - 8 ? (S.held && M.y > feet - 150 ? load + 40 : 260) : 100)) return run(dx); if (!edge && high && Math.abs(dx) > 100) return run(dx); return out;
    }
    // the crane. Bo is not on board: fetch them (unless they are only hopping off for the strike)
    // the magnet lies on the edge of a stack with the chain askew: reel it in, that pulls it off
    if (S.caught > 0.6) st.reel = 0.7;
    // it lies on something, empty, and there is nothing to grab: up again, and on (all the rules below can be content with that for ever)
    if (cpuFor(st, 'lies', !!S.lies && !S.held && aboard && !act && Math.abs(M.vx) < 12, dt) > 1.2) { st.lies = 0; st.reel = 0.5; } if (st.reel > 0) { st.reel -= dt; out.up = true; return out; }
    let g = w; const off = !aboard && !S.fly, bx = bo.x + 11; if (off && !w.hop && !(S.part === 3 && S.boss && M.x - S.boss.x < 260 && bx < M.x - 500)) {
      // empty hands: right over Bo, who jumps up through the magnet (or beside them, if something stands in its way). With a load: down beside them, where there is room
      const feet = cpuFeet(bo), H = S.held, y = Math.min(feet - (H ? 10 : 62), MC.F - MC.MH - (H ? H.h : 0) + 8), hw = Math.max(MC.MW, H ? H.w : 0) / 2, tall = MC.MH + (H ? H.h : 0), fits = X => !mode.tiles(X - hw, y - 12, hw * 2, tall) && !S.T.some(q => !q.dead && q !== H && mode.over(q, X - hw, y - 12, hw * 2, tall)), side = [hw + 26, -hw - 26, hw + 62, -hw - 62].map(k => bx + k).filter(fits).sort((a, b) => Math.abs(a - M.x) - Math.abs(b - M.x))[0], under = cpuFor(st, 'under', !!H && st.spot !== undefined && Math.abs(bx - st.spot) < hw + 4, dt) > 0.8;
      // one place, and stay there while they come: whoever walks to a magnet that keeps moving never gets there
      const late = cpuFor(st, 'late', !!H && st.low && Math.abs(bo.vx) < 20 && Math.abs(bx - st.spot) > hw + 40, dt) > 1.6; if (late) st.late = 0;
      st.spotT = (st.spotT || 0) + dt; if (!H || st.spot === undefined || !fits(st.spot) || st.spotT > 2.5 && (under || late || Math.abs(bx - st.spot) > 330)) st.spotT = 0, st.spot = H ? (side === undefined ? bx + hw + 26 : side) : undefined; const X = H ? st.spot : bx + ([0, 38, -38, 74, -74, 108, -108].find(k => fits(bx + k)) || 0);
      const gapNow = Math.abs(M.x - bx) - hw, beside = !!H && gapNow > 6 && gapNow < 80 && fits(M.x), hung = cpuFor(st, 'hung', !!st.low && M.y < y - 14 && Math.abs(M.vy) + Math.abs(M.vx) < 12, dt) > 0.9; if (hung) st.lift = 1; st.lift = Math.max(0, (st.lift || 0) - dt); // (it came down on something: up again, and over)
      const near = beside || (st.low = !(st.lift > 0) && Math.abs(C.x - X) < (st.low ? 60 : 24) && Math.abs(M.x - X) < 42); g = bo.grounded ? { x: beside ? C.x : X, y: near ? y : Math.min(y, this.over(S, MC, M.x, X, H ? H.h : 0)), tight: true } : { x: st.spot === undefined ? C.x : st.spot, y: M.y, still: true }; if (cpuFor(st, 'alone', !info.partnerCpu && Math.abs(bx - M.x) < 130, dt) > 2.5) cpuSay(p, 'Hop on!', 2);
    }
    if (off && S.held && S.held.kind === 'ball' && !w.hop && cpuFor(st, 'free', true, dt) > 0.4) { st.free = 0; press(); }
    if (off && act && !w.hop && !info.partnerCpu && cpuFor(st, 'solo', true, dt) > 5) { st.solo = 3; press(); }
    if (g.wait) { /* up first, then along */ } else if (g.run) { run(g.run); if (S.part === 3 && S.boss && M.x - S.boss.x > 560 && S.boss.eat <= 0) delete out.right; } else {
      // the cab goes after its goal and after the swing: that takes the swing out of the magnet (tried from everywhere, tools/w27/crane.js)
      const d = clamp(1.6 * (g.x - C.x) + 1.5 * (M.x - C.x), -MC.vx, MC.vx) - C.v; if (Math.abs(d) > 10) run(d);
    }
    const dy = g.y - M.y; if (dy > 7) out.down = true; else if (dy < -7) out.up = true; return out;
  },
});
