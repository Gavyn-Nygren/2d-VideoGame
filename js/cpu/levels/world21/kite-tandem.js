/* Pip & Bo - Computer partner brain for 21-2 Kite Tandem. */
'use strict';

(() => {
  /* How the computer plays Kite Tandem (MODES.kite). plan() tells what the runner has in front.
     RUNNER: run right, jump chimneys and small gaps. A wide gap: stop short of the edge until the kite is in front, overhead
       and has wind, then jump and hold; let go over the next roof. The sails: jump on a board that comes by, ride up, step
       off at the top. Lanterns: glide down on one, wait until it has carried them up. With the dragon close it waits for
       nobody. On its back: run to the sparks. In the square: stand at the free ring, hold when the rope is there, hop the swoop.
     FLYER: stay in front and above. When the runner hangs: lead on, pull up while they are too low to make the next roof.
       Swoop at crows and through washing; keep outside the sails; fetch fire from the nearest bowl for the lantern the runner
       stands on or goes to next; lead the dragon to the middle of the next opening; bring the ropes to the ring. */
  const M = () => MODES.kite;
  const mid = m => m.x + m.w / 2;
  // the lantern (or roof) to cross the canal to next
  function stop(s, cx) {
    const l = s.lan.find(m => mid(m) > cx + 60 && mid(m) < cx + 700), q = M().plan(s); const roof = q && { x0: q.x, x1: q.x + 120, y: q.y };
    if (l && cx > 300 * T && cx < 386 * T && !(roof && roof.x0 < l.x)) return { x0: l.x + 8, x1: l.x + l.w - 8, y: l.y, m: l }; return roof;
  }
  const lead = (s, p) => s.fly.x - p.x > 40 && s.fly.y < p.y - 40 && s.tan <= 0 && s.lift > KT.lift - 0.15;

  function runner(st, s, p, o, dt, out) {
    const cx = cpuCx(p), fy = cpuFeet(p), d = s.dr, hot = d.st === 'chase' && cx - d.x < 330; if (s.haul) return;
    if (s.phase === 'start') { out.right = true; return; }
    if (s.ropes.length) {
      const h = s.ropes.find(r => r.held), i = h && h.ring >= 0 ? h.ring : KT.rings.findIndex((x, j) => !s.ropes.some(q => q.tied === j)); if (i < 0) return;
      const sw = s.swoop, near = sw && sw.t > 0.9 && Math.abs(d.x - cx) < 210 && (cx - d.x) * Math.cos(d.a) > 0; if (near && p.grounded) out.jump = 'tap'; if (st.hold > 0) { st.hold -= dt; out.jump = true; } if (near) st.hold = 0.3;
      cpuSeek(out, p, KT.rings[i] * T, 10); if (h && h.ring === i && Math.abs(cx - KT.rings[i] * T) < 26 && p.grounded) out.act = true; return;
    }
    if (s.phase === 'ride') { const e = s.embers.filter(e => e.t > -0.5 && e.X !== undefined).sort((a, b) => b.t - a.t)[0], tx = e ? e.X : M().body(s, 190)[0]; const dx = tx - cx; out.left = dx < -9; out.right = dx > 9; return; }
    if (!p.grounded) { // in the air
      if (st.to && !st.to.m && !st.to.sail && cx > st.to.x1 + 40) st.to = null; // (flown over it: on to the next)
      if (!st.to && p.vy > 40 && s.phase === 'fly' && cx < 555 * T) {
        const own = s.lan.find(m => cx > m.x - 30 && cx < m.x + m.w + 20 && m.y > fy - 8), q = M().plan(s); if (own) st.to = { x0: own.x + 8, x1: own.x + own.w - 8, y: own.y, m: own };
        else if (q && (!q.on || cx > q.e + 4)) { const t = cx > 300 * T && cx < 386 * T ? stop(s, cx) : null; st.to = Object.assign({ fly: true }, t || { x0: q.x, x1: q.x + 150, y: q.y }); }
      } // (thrown off a roof without a plan: hold on)
      const t = st.to; if (st.hold > 0) { st.hold -= dt; if (p.vy < 0) out.jump = true; }
      if (!t) { out.right = true; return; }
      if (t.m) { t.x0 = t.m.x + 8; t.x1 = t.m.x + t.m.w - 8; t.y = t.m.y; }
      if (t.sail) { const x = mid(t.sail) - cx - p.vx * 0.12; out.left = x < -5; out.right = x > 5; return; }
      const over = cx > t.x0 + 14 && fy < t.y + 4; if (cpuFor(st, 'away', s.hang && p.vx < -90 && s.fly.x < p.x - 60, dt) > 0.7) st.let = 1.2; st.let = (st.let || 0) - dt; // (the kite flies off with them the wrong way: let go)
      out.act = !!t.fly && !over && s.tan <= 0 && p.vy > -260 && !(st.let > 0); if (over) { const x = Math.min(t.x1 - 16, Math.max(t.x0 + 26, t.m ? mid(t.m) : cx)) - cx - p.vx * 0.2; out.left = x < -8; out.right = x > 8; } else out.right = true; return;
    }
    st.to = null; const m = p.onMover;
    if (m && m.kind === 'sail') { const w = s.mills.find(q => q.boards.includes(m)); if (cx > w.x - 26 && fy < w.y - w.r * 0.62) { const q = M().plan(s); out.right = true; if (m.x + m.w - cx < 16 || fy < q.y + 50) { out.jump = 'tap'; st.hold = 0.36; st.to = { x0: q.x, x1: q.x + 150, y: q.y, fly: true }; } } else cpuSeek(out, p, mid(m), 9); return; }
    if (m && m.kind === 'lantern') { const t = stop(s, cx), up = m.y < m.y1 + 8; if (t && ((up && lead(s, p)) || (t.y > m.y + 90 && lead(s, p) && up))) { if (cx > m.x + m.w - 26) { out.jump = 'tap'; st.hold = 0.36; st.to = Object.assign({ fly: true }, t); } out.right = true; } else cpuSeek(out, p, mid(m), 9); return; }
    // a chimney in the way
    const row = Math.floor((fy - 4) / T); for (let k = 1; k <= 2; k++) if ('%#'.includes(tile(Math.floor((p.x + p.w) / T + k * 0.6), row))) { out.right = true; out.jump = 'tap'; st.hold = 0.4; st.to = null; return; }
    if (d.st === 'under' || (d.st === 'ride' && d.wait)) { const e = KT.ride.x0 * T; if (d.st === 'ride' && d.up) { out.right = true; if (cx > e - 14) { out.jump = 'tap'; st.to = { x0: e + 30, x1: e + 260, y: 18 * T }; } } else cpuSeek(out, p, e - 40, 8); return; }
    if (d.st === 'wake' && cx > 420 * T) { cpuSeek(out, p, 420 * T, 8); return; }
    const q = M().plan(s); if (!q) { out.right = true; return; }
    const run = q.e - (p.x + p.w), mill = s.mills.find(w => w.boards.length && w.x > cx && w.x - cx < 13 * T && q.on);
    if (mill && run < 60) { // wait for a board
      const e = q.e - 16; for (const b of mill.boards) { const a = mill.a + b.k * 1.5708 + mill.v * 0.5, bx = mill.x + Math.cos(a) * mill.r, by = mill.y + Math.sin(a) * mill.r; if (bx - cx > 20 && bx - cx < 104 && by > fy - 74 && by < fy - 4 && Math.cos(a) < 0) { out.right = true; out.jump = 'tap'; st.hold = 0.34; st.to = { sail: b }; return; } } cpuSeek(out, p, e, 6); return;
    }
    if (!q.on) { out.right = true; return; }
    const t = q.e > 300 * T && q.e < 390 * T ? stop(s, cx) : { x0: q.x, x1: q.x + 150, y: q.y }, fly = q.fly || (t && t.m);
    if (!fly) { out.right = true; if (run < 7 + p.vx * 0.03) { out.jump = 'tap'; st.hold = 0.36; st.to = { x0: q.x, x1: q.x + 400, y: q.y }; } return; }
    const ready = lead(s, p) || (hot && s.tan <= 0); if (!ready && run < 70 + Math.max(0, p.vx) * 0.2) { cpuSeek(out, p, q.e - 44, 8); if (cpuFor(st, 'wait', true, dt) > 3) cpuSay(p, 'Kite in front!'); return; } cpuFor(st, 'wait', false, dt);
    out.right = true; if (run < 7 + p.vx * 0.03 && ready) { out.jump = 'tap'; st.hold = 0.36; st.to = Object.assign({ fly: true }, t); }
  }

  // digital flying: hold what brings it to (x, y)
  function flyTo(out, s, p, x, y, base = 0, dead = 12) { const dx = x - cpuCx(p) - (s.vK[0] - base) * 0.13, dy = y - cpuCy(p) - s.vK[1] * 0.11; if (dx > dead) out.right = true; else if (dx < -dead) out.left = true; if (dy > dead) out.down = true; else if (dy < -dead) out.up = true; }
  function flyer(st, s, p, o, dt, out) {
    const kx = cpuCx(p), ky = cpuCy(p), rx = cpuCx(o), ry = o.y, d = s.dr; if (s.phase === 'start' || s.tan > 0 || s.haul) { if (s.haul) out.up = true; return; }
    if (s.phase === 'ride') { const g = s.gates.find(g => !g.done), y = g ? (g.a + g.b) / 2 - 24 : 9 * T; flyTo(out, s, p, d.x + 170, y, d.v, 10); return; }
    if (s.ropes.length) {
      const h = s.ropes.find(r => r.held); if (h) { const i = h.ring >= 0 ? h.ring : KT.rings.findIndex((x, j) => !s.ropes.some(q => q.tied === j)); flyTo(out, s, p, KT.rings[Math.max(0, i)] * T, 12.8 * T); return; }
      const r = s.ropes.filter(r => r.tied < 0).sort((a, b) => Math.hypot(a.x - rx, a.y - ry) - Math.hypot(b.x - rx, b.y - ry))[0]; if (r) flyTo(out, s, p, r.x, r.y); return;
    }
    const q = M().plan(s), wide = q && (s.hang || (q.fly && q.e - rx < 260)), dash = (x, y) => { if (s.cd > 0) return; out.act = 'tap'; out.right = x > 0.3; out.left = x < -0.3; out.up = y < -0.4; out.down = y > 0.4; };
    let tx = rx + (wide ? 165 : 80), ty = ry - (wide ? 105 : 120);
    // sails: outside, on the runner's side of the hub
    const w = s.mills.find(w => Math.abs(kx - w.x) < w.r + 190 && Math.abs(rx - w.x) < w.r + 120); if (w && w.boards.length) { const m = o.onMover, riding = m && m.kind === 'sail'; if (riding || rx > w.x - w.r) { const a = Math.atan2(ry - w.y, rx - w.x); tx = w.x + Math.cos(a) * (w.r + 92); ty = w.y + Math.sin(a) * (w.r + 92); if (rx > w.x + 20) { tx = rx + 40; ty = ry - 110; } } else if (rx < w.x) { tx = Math.min(rx - 10, w.x - w.r - 70); ty = ry - 170; } }
    // fire for the lanterns
    if (rx > 298 * T && rx < 386 * T && !s.hang) { const on = o.onMover && o.onMover.kind === 'lantern' ? o.onMover : null, l = on && !(on.lit > 1.5 || on.up) ? on : null; if (s.fire < (l ? 0.6 : 3)) { const b = KT.bowls.slice().sort((a, c) => Math.hypot(a[0] * T - rx, a[1] * T - 128 - ry) - Math.hypot(c[0] * T - rx, c[1] * T - 128 - ry))[0]; if (Math.hypot(b[0] * T - rx, b[1] * T - 128 - ry) < 250 && (l || !on)) { flyTo(out, s, p, b[0] * T, b[1] * T - 128, 0, 7); return; } } else if (l) { flyTo(out, s, p, mid(l) + 30, l.y - 6, 0, 8); return; } }
    const l0 = s.wash.find(l => !l.off && l.x0 - kx < 300 && kx < l.x1 && Math.abs(ty - l.y) < 90); if (l0 && s.cd > 0.2) ty = l0.y - 66;
    if (s.hang) { // lead them over
      const t = stop(s, rx) || { x0: rx + 200, y: ry }, feet = cpuFeet(o), low = feet > t.y - 40 - 0.5 * Math.max(0, t.x0 + 30 - rx); tx = rx + 180; if (rx > t.x0 + 10) tx = rx + 40;
      const dx = tx - kx - s.vK[0] * 0.1; out.right = dx > 10; out.left = dx < -26; if (low && s.lift > 0) out.up = true; else if (ky > ry - 40) out.up = true; else if (feet < t.y - 330 - 0.5 * Math.max(0, t.x0 - rx) && rx > t.x0 - 140) out.down = true;
    } else flyTo(out, s, p, tx, Math.max(1.4 * T, ty));
    // washing and crows
    for (const c of s.crows) if (c.t > 0 && !c.out) { const x = c.x - kx, y = c.y - ky, r = Math.hypot(x, y); if (r < 112) { dash(x / r, y / r); return; } }
    for (const l of s.wash) if (!l.off && l.x0 - kx < 74 && kx < l.x1 && ky > l.y - 46 && ky < l.y + 72) { if (kx < l.x0 && s.cd > 0) { out.right = false; if (ky < l.y + 14) { out.up = true; out.down = false; } } else dash(1, 0); return; }
  }

  cpuBrain('kite', {
    noIdleStop: true,   // (whoever leans, holds on or waits has nothing to press: they are not away)
    think(st, p, o, dt, info) {
      const s = info.mst, out = {}; if (!s || !p.alive || info.intro) return out;
      if (s.phase === 'won') { const D = info.L.door; if (D) cpuSeek(out, p, D.x + D.w / 2 + (p.id ? 12 : -12), 8); return out; }
      if (p === s.run) runner(st, s, p, o, dt, out); else flyer(st, s, p, o, dt, out);
      return out;
    },
  });
})();
