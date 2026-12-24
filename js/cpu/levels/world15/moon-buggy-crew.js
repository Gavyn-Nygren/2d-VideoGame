/* Pip & Bo - Computer brain for 15-3 Moon Buggy Crew (mode 'buggy').
   Pip (driver) looks ahead with the level's own physics (MODES.buggy.sim): full throttle if that ends well, else a hop, a
   burst, both, or the brakes. At the places that need two it takes its post and waits for the claw.
   Bo (claw) goes for what matters most just now: whatever they must hang on to, cheese while the worm is hungry, a moonling,
   a stone in the way, and else the next crystal. Hanging from a hook it lets go as soon as the flight would end well. */
'use strict';

(() => {
  const TRY = [[1, 0, -1], [1, 0.14, -1], [1, 0.3, -1], [1, -1, 0], [1, 0, 0], [1, 0.2, 0], [1, 0.5, -1], [1, 0.5, 0], [1, 0, 0.2], [0, -1, -1], [-1, -1, -1]];
  const good = r => !r.dead && !r.roof;

  function driver(S, st, dt, info) {
    const M = MODES.buggy, C = st.C, b = st.b, k = st.k, W = st.worm, H = k.hold && M.fixed(k.hold) ? k.hold : null, out = {}, solo = !cpuOn(1); S.wait = 0; const to = (x, near = 16, v = 120) => { const d = x - b.x; if (Math.abs(d) < near) { if (Math.abs(b.vx) > 26) out[b.vx > 0 ? 'left' : 'right'] = true; } else if (Math.abs(b.vx) > v + Math.abs(d) * 1.5 && Math.sign(b.vx) === Math.sign(d)) out[d > 0 ? 'left' : 'right'] = true; else out[d > 0 ? 'right' : 'left'] = true; };
    if (H) {
      if (H.k === 'plug') { out.left = true; return out; }
      if (H.k === 'zip') { out.right = st.zip.x < C.zip.x1 - 90 || !k.held; return out; }
      const v = b.vx - H.vx; out[v > -12 ? 'right' : 'left'] = true; return out;
    }
    if (!st.plug.done && b.x > st.plug.x - 520) { if (Math.abs(Math.atan2(Math.sin(b.a), Math.cos(b.a))) > 0.7 && b.x > st.plug.x - 160) out.left = true; else to(st.plug.x - 60); return out; } // (nose up against the plug: back off first)
    if (b.x > C.zip.x0 - 420 && b.x < C.zip.x0 + 20) { to(C.zip.x0 - 34); return out; }
    if (Math.abs(b.x - C.gey.x) < 220 && b.y > C.gey.top + 60) { to(C.gey.x, 24); return out; }
    if (b.x > C.sea.x0 - 520 && b.x < C.sea.x0 && !(st.ride && st.ride.up >= 1)) { to(C.sea.x0 - (W.fed >= MBUG.FULL ? 130 : 300), 26); return out; }
    if (st.ride && b.x > C.sea.x0 - 20 && b.x < C.sea.x1) { const R = st.ride; if (R.end === 2) { return out; } const d = R.x - 400 - b.x, v = b.vx - (R.go ? R.v : 0); if (d > 30 && v < 170) out.right = true; else if (d < -30 && v > -120 || v > 200) out.left = true; else if (R.v > 60) out.right = v < 0; return out; }
    // a canyon with a hook: a good run, and off the edge as high as it goes
    for (const n of ['canA', 'canB', 'crane']) {
      const e = C.at[n].x, d = e - b.x; if (d < -10 || d > 560) continue; if (n === 'crane') { const h = st.hooks[st.hooks.length - 1], w = h.h.w, t = Math.max(0, d) / 370 + 0.62, a = (st.T + t) * w, x = h.h.gx + h.h.amp * (1 - Math.cos(a)), dirv = Math.sin(a); S.ok = x < e + 330 && dirv > -0.1; if (!S.ok && d < 330 && (d > 150 || d > 60 && b.vx < 220)) { to(e - 205, 26); return out; } } // (past the steam, with room for a run)
      out.right = true; if (d < 46 && b.on) out.jump = !CPU.last[0].jump; else if (b.vy < 0) out.jump = true; return out;
    }
    // the last ramp
    if (b.x > C.at.ramp.x + 200 && b.x < C.at.lip.x + 20) { out.right = true; const d = C.at.lip.x - b.x; if (d < 520 && b.tank >= 1 && b.burn <= 0) out.act = !CPU.last[0].act; if (d < 40 && b.on) out.jump = !CPU.last[0].jump; else if (b.vy < 0) out.jump = true; return out; }
    S.t -= dt; if (S.t <= 0) {
      S.t = b.on ? 0.09 : 0.14; const star = r => 0; let plan = null; const free = { dir: 1, hop: -1, burn: -1 }, secs = 1.9; const ahead = st.near.rock.find(q => q.x > b.x + 20 && q.x - b.x < 260), wall = st.near.solid.find(w => w.k === 'wall' && w.on && w.x > b.x && w.x - b.x < 330), bad = st.stars.find(q => { const t = 1.25 - q.t; return t > 0 && Math.abs(b.x + b.vx * t - q.x) < 100; });
      if (wall && b.tank >= 1 && wall.x - b.x < 210 && b.burn <= 0) plan = { dir: 1, hop: -1, burn: 0 };
      else if (wall && b.tank < 1 && b.burn <= 0) plan = { dir: wall.x - b.x < 200 ? -1 : 0, hop: -1, burn: -1 };
      else if (bad && b.on) { const t = 1.25 - bad.t, x = b.x + b.vx * t; plan = x > bad.x && b.tank >= 1 ? { dir: 1, hop: -1, burn: 0 } : x > bad.x ? free : { dir: b.vx > 60 ? -1 : 0, hop: -1, burn: -1 }; }
      else if (b.on || b.coy > 0) {
        const r = M.sim(st, free, secs); if (good(r) && !(ahead && r.gain < 330)) plan = free; else { let bv = -1e9; for (const [dir, hop, burn] of TRY) { if (burn >= 0 && b.tank < 1) continue; const q = M.sim(st, { dir, hop, burn }, secs), v = (q.dead ? -4000 + q.dead * 300 : 0) - (q.roof ? 700 : 0) + q.gain - (burn >= 0 ? 160 : 0) - (hop >= 0 ? 20 : 0); if (v > bv) { bv = v; plan = { dir, hop, burn }; } if (good(q) && dir > 0 && q.gain > 480) break; } }
        // plenty in the tanks and a clear road: use some
        if (plan === free && b.tank >= 2.2 && b.burn <= 0 && Math.random() < 0.1) { const q = M.sim(st, { dir: 1, hop: -1, burn: 0 }, 2.3); if (good(q)) plan = { dir: 1, hop: -1, burn: 0 }; }
      } else { const r = M.sim(st, free, 1.6); plan = free; if (r.dead && b.tank >= 1 && b.burn <= 0) { const q = M.sim(st, { dir: 1, hop: -1, burn: 0 }, 1.8); if (!q.dead || q.gain > r.gain + 150) plan = { dir: 1, hop: -1, burn: 0 }; } else if (r.dead) { const q = M.sim(st, { dir: -1, hop: -1, burn: -1 }, 1.6); if (!q.dead) plan = { dir: -1, hop: -1, burn: -1 }; } }
      S.plan = { ...plan, t: 0 };
    }
    S.still = S.plan && S.plan.dir > 0 && b.on && Math.abs(b.vx) < 24 ? (S.still || 0) + dt : 0; if (S.still > 1.4) { S.still = 0; S.t = 0.8; S.plan = { dir: 1, hop: 0, burn: b.tank >= 1 ? 0.15 : -1, t: 0 }; } // (full throttle and going nowhere: over it)
    const q = S.plan; if (q) { out.right = q.dir > 0; out.left = q.dir < 0; if (q.hop >= 0 && q.t >= q.hop) { if (!CPU.last[0].jump) { out.jump = true; S.hold = 0.34; } q.hop = -1; } if (q.burn >= 0 && q.t >= q.burn) { out.act = !CPU.last[0].act; q.burn = -1; } q.t += dt; } if (S.hold > 0) { S.hold -= dt; out.jump = true; }
    return out;
  }

  function claw(S, st, dt) {
    const M = MODES.buggy, C = st.C, b = st.b, k = st.k, W = st.worm, out = {}, H = k.hold, P = M.pivot(b), hungry = W.fed < MBUG.FULL && (W.m === 'chase' || W.m === 'pier');
    const go = (x, y, near = 9) => { const dx = x - P.x - k.ox, dy = y - P.y - k.oy; if (dx > near) out.right = true; else if (dx < -near) out.left = true; if (dy > near) out.down = true; else if (dy < -near) out.up = true; return Math.hypot(dx, dy); };
    if (H && M.fixed(H)) {
      out.act = true; if (H.k === 'zip') { const z = st.zip, n = C.teeth.find(([x]) => x > z.x - 130); const L = z.x > C.zip.x1 - 260 ? 90 : n && n[0] - z.x < 420 ? (n[1] > 0 ? 198 : 60) : 130; if (k.L < L - 6) out.down = true; else if (k.L > L + 6) out.up = true; if (z.x > C.zip.x1 - 30 && b.x > C.zip.x1 - 60) out.act = false; }
      else if (H.k === 'hook') { S.t -= dt; if (k.L > 150) out.up = true; if (S.t <= 0) { S.t = 0.05; S.rel = 0; if (b.vx > 60) { const r = M.sim(st, { dir: 1, hop: -1, burn: -1 }, 2.4, { fling: H.x }), nx = st.hooks.find(h => h.x > H.x + 120 && h.x - H.x < 700); if (!r.dead && r.gain > 60 || nx && r.hook && b.vy < 40 && b.x > H.x + 50) S.rel = 1; } } if (S.rel) { out.act = false; S.rel = 0; } }
      return out;
    }
    if (H) { // something loose
      if (H.k === 'cheese' && hungry && !(W.m === 'pier' && W.up < 0.2)) { out.act = true; if (W.m === 'pier') { go(P.x + 40, P.y - 130); if (k.ox > -10) out.act = false; } else { go(P.x - 60, P.y - 120); if (k.ox < 60) out.act = false; } return out; }
      if (H.k === 'cheese') { out.act = W.fed < MBUG.FULL; go(P.x + 20, P.y - 130); return out; } out.act = true; go(P.x - 120, P.y - 110); if (k.ox < -30) out.act = false; return out;
    }
    const press = d => { if (d && !CPU.last[1].act) out.act = true; else if (d && k.held && !(k.hungry > 0)) out.act = false; else if (d) out.act = true; };
    // what they are about to need
    const need = []; if (!st.plug.done && st.plug.x - b.x < 420) need.push(st.plug); if (Math.abs(st.zip.x - b.x) < 420 && b.x < C.zip.x1 - 200) need.push(st.zip); for (const h of st.near.hook) if (h.x > b.x - 60 && h.x - b.x < 620) need.push(h); if (st.rocket && st.rocket.ring && b.x > C.at.ramp.x + 500) need.push(st.rocket.ring);
    if (need.length) { need.sort((p, q) => p.x - q.x); const q = need[0], t = clamp((q.x - k.x) / Math.max(120, b.vx), 0, 0.3), d = go(q.x - (b.vx - q.vx) * t * 0.4, q.y - (b.vy - q.vy) * 0.05); if (Math.hypot(q.x - k.x, q.y - k.y) < 74) press(true); if (q.x - b.x < 400 || d < 200) return out; }
    if (hungry || W.fed < MBUG.FULL && W.m !== 'sleep') { let best = null, bd = 1e9; for (const q of st.cheese.concat(st.stock)) if (q.on && !q.fly && q.x > b.x - 90 && Math.abs(q.x - b.x) < 460) { const d = Math.abs(q.x - b.x - 60); if (d < bd) { bd = d; best = q; } } if (best) { go(best.x, best.y - 4); if (Math.hypot(best.x - k.x, best.y - k.y) < 56) press(true); return out; } }
    const mo = st.moons.find(q => q.on && q.x > b.x - 70 && q.x - b.x < 330); if (mo) { go(mo.x, mo.y - 4); if (Math.hypot(mo.x - k.x, mo.y - k.y) < 58) press(true); return out; }
    const ro = st.near.rock.find(q => q.x > b.x + 30 && q.x - b.x < 330); if (ro) { go(ro.x, ro.y - 22); if (Math.hypot(ro.x - k.x, ro.y - k.y) < ro.r + 22) press(true); return out; }
    let g = null, gv = 1e9; for (const q of st.near.gem) if (!q.by && q.x > P.x - 90 && q.x < P.x + 380) { const v = Math.abs(q.x - P.x - 90) + Math.abs(q.y - k.y) * 0.4; if (v < gv) { gv = v; g = q; } } if (g) go(clamp(g.x, P.x - 80, P.x + 165), g.y, 7); else go(P.x + 100, P.y - 84, 16); return out;
  }

  // what the person at the other job should do next, said when it is time to do it
  function tell(S, st, p, dt) {
    const M = MODES.buggy, C = st.C, b = st.b, k = st.k, W = st.worm, H = k.hold && M.fixed(k.hold) ? k.hold : null, near = (x, d0, d1) => b.x > x - d0 && b.x < x + d1; S.slow = Math.abs(b.vx) < 30 && !H ? (S.slow || 0) + dt : 0; S.hang = H && H.k === 'hook' ? (S.hang || 0) + dt : 0;
    if (p.id === 0) { // they have the claw
      if (H) {
        if (H.k === 'hook' && b.vx > 70 && (S.look = (S.look || 0) - dt) <= 0) { S.look = 0.1; const r = M.sim(st, { dir: 1, hop: -1, burn: -1 }, 2.6, { fling: H.x }); if (b.x > H.x - 30 && (!r.dead || r.hook)) cpuSay(p, 'Let go!', 0.7); }
        else if (H.k === 'zip' && st.zip.x > C.zip.x1 - 20 && b.x > C.zip.x1 - 80) cpuSay(p, 'Let go!', 1); return;
      }
      if (!st.plug.done && near(st.plug.x, 260, 60)) cpuSay(p, 'Grab the chain!', 1.6); else if (near(C.zip.x0, 260, 40)) cpuSay(p, 'Grab the trolley!', 1.6); else if (st.near.hook.some(h => h.x > b.x + 60 && h.x - b.x < 620)) cpuSay(p, 'Grab the hook!', 1.2);
      else if (st.rocket && st.rocket.ring && b.x > C.at.ramp.x + 200) cpuSay(p, 'Grab the ring!', 1.4); else if (W.fed < MBUG.FULL && (W.m === 'chase' || W.m === 'pier')) { if (k.hold && k.hold.k === 'cheese') cpuSay(p, W.m === 'pier' ? 'Throw it right!' : 'Throw it back!', 1); else if (st.cheese.concat(W.m === 'pier' ? st.stock : []).some(q => q.on && !q.fly && Math.abs(q.x - b.x) < 260)) cpuSay(p, 'Grab the cheese!', 1.2); } return;
    }
    if (H && H.k === 'plug') { if (!(b.vx < -40)) cpuSay(p, 'Got it! Back up!', 1.4); return; } if (H && H.k === 'hook') { if (S.hang > 3) cpuSay(p, 'Swing us!', 1.2); return; } if (H) return;
    const wall = st.near.solid.find(w => w.k === 'wall' && w.on && w.x > b.x && w.x - b.x < 330); if (wall && S.slow > 0.4) cpuSay(p, 'Boost through it!', 1.4); else if (b.x > C.at.lip.x - 640 && b.x < C.at.lip.x - 60 && b.tank >= 1 && b.burn <= 0 || M.short(st)) cpuSay(p, 'Boost!', 1); else if (!st.plug.done && near(st.plug.x, 900, -130) && S.slow > 1.5 || near(C.zip.x0, 500, -110) && S.slow > 1.5) cpuSay(p, 'A bit closer!', 1.4);
    else if (b.on && S.slow > 5 && !near(st.plug.x, 160, 60) && !near(C.zip.x0, 130, 40) && !near(C.gey.x, 200, 200) && !(st.ride && b.x > C.sea.x0 - 600 && b.x < C.sea.x1) && W.m !== 'pier') cpuSay(p, 'Drive on, I’m ready!', 1.6);
  }

  cpuBrain('buggy', {
    noIdleStop: true,
    bubblePos(p) { const st = G.mst; if (!st || !st.b) return null; const q = MODES.buggy.pt(st.b, p.id ? -17 : 17, -64), x = Cam.sx(q.x), on = HUD.tags.filter(b => x > b.x0 - 80 && x < b.x1 + 80 && b.y1 > Cam.sy(q.y) - 60 && b.y0 < Cam.sy(q.y) + 30), up = on.length ? Math.max(0, Cam.sy(q.y) - Math.min(...on.map(b => b.y0)) + 8) / Cam.z : 0; return { x: q.x, y: q.y - up }; }, // (above the button tags: both sit in one buggy)
    reset(S) { S.t = 0; S.plan = null; S.hold = 0; S.rel = 0; },
    think(S, p, o, dt, info) { const st = info.mst; if (!st || !st.b || info.frozen || st.phase !== 'run' || st.wipe || st.eaten || st.b.boot > 0) return {}; if (!cpuOn(o.id)) tell(S, st, p, dt); return p.id ? claw(S, st, dt) : driver(S, st, dt, info); },
  });
})();
