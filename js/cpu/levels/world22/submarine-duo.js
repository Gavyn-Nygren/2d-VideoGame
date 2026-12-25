/* Pip & Bo - Computer partner brain for 22-1 Submarine Duo. */
'use strict';

(() => {
  /* 22-1 Submarine Duo: Pip steers all the way, Bo works the claw all the way. Both read SUBD.plan(st), the same plan the
     prompts read.
     PILOT: goes for the plan's spot (sx, sy) with a simple speed controller; near a pearl or a clam the claw can still
     reach it slows down; it bursts when the plan says turbo (a cracked wall, an arm about to strike, a hard pull). In the
     trench it keeps clear of anglerfish that are not lit. On a job it holds still at the spot until the claw has it.
     CLAW: the job's spot first, then an arm to pinch, a barrel to throw, an eel to bop, an angler to light up, and else
     the nearest pearl a little ahead. It grabs when SUBD.can(st) names the thing it wants. */
  const jobs = { plug: 'plug', knot: 'knot', anchor: 'anchor', bag: 'bag' };
  cpuBrain('subduo', {
    noIdleStop: true, // (now and then a person can only wait for the computer, and presses nothing)
    reset(S) { S.stuck = 0; S.lx = 0; S.jig = 0; S.wait = 0; S.skip = new Set(); S.want = null; S.wt = 0; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.sub || info.intro || st.phase !== 'go') return out;
      const pl = SUBD.plan(st), s = st.sub, c = st.claw, human = !info.partnerCpu, [ax, ay] = SUBD.shoulder(st);
      if (p.id === 0) {
        if (pl.sx == null) return out; let dx = pl.sx - s.x, dy = pl.sy - s.y; const job = jobs[pl.why] || pl.why === 'hook', chase = st.sq.mode === 'chase' || st.sq.mode === 'wake';
        let cap = 260; if (!job && !chase && pl.why === 'go') { for (const q of st.pearls) if (!q.got && Math.abs(q.x - s.x) < 170 && Math.abs(q.y - s.y) < 190) { cap = human ? 150 : 185; break; } for (const q of st.clams) if (q.pearl && Math.abs(q.x - s.x) < 60) { S.wait += dt; if (S.wait < 4.5) { cap = 30; dy = q.y - 130 - s.y; } } }
        let vx, vy; const d = Math.hypot(dx, dy) || 1; if (d > 130 && !job) { vx = dx / d * cap; vy = dy / d * cap; } else { vx = clamp(dx * 2, -cap, cap); vy = clamp(dy * 2, -cap, cap); }
        if (pl.why === 'pull') { vx = Math.sign(dx) * 300; vy = clamp(dy * 2, -150, 150); }
        for (const a of st.anglers) { const ex = s.x - a.x, ey = s.y - a.y, e = Math.hypot(ex, ey); if (e < 150 && a.scare <= 0 && s.y > 1150) { vx += ex / e * 120; vy += ey / e * 60; } } for (const r of st.rocks) if (Math.abs(r.x - s.x - 60) < 90 && r.y < s.y + 30 && r.wait < 0.25) vx *= 0.35;
        // stuck on something: back off a little and try again
        if (d > 60 && !job && pl.why !== 'pull' && Math.hypot(s.vx, s.vy) < 22) S.stuck += dt; else S.stuck = Math.max(0, S.stuck - dt * 2); if (S.stuck > 1.4) { S.stuck = 0; S.jig = 0.7; S.jd = [Math.random() - 0.5, Math.random() - 0.5]; } if (S.jig > 0) { S.jig -= dt; vx = S.jd[0] * 400; vy = S.jd[1] * 400; }
        if (pl.ram && S.jig <= 0) { out[pl.ram] = true; if (s.cool <= 0) out.act = 'tap'; return out; }
        const ex = vx - s.vx, ey = vy - s.vy; if (ex > 14) out.right = true; else if (ex < -14) out.left = true; if (ey > 14) out.down = true; else if (ey < -14) out.up = true;
        if (pl.turbo && s.cool <= 0 && (out.right || out.left || out.down || out.up)) out.act = 'tap'; if (chase && s.cool <= 0 && s.x - st.sq.x < 250) out.act = 'tap';
        if (human) { if (job && !c.hold && d < 90) cpuSay(p, pl.why === 'bag' ? 'Grab the bag!' : pl.why === 'hook' ? 'Hook it on!' : 'Grab it!', 1.6); else if (pl.why === 'pinch') cpuSay(p, 'Pinch it! Quick!', 1.4); else if (pl.why === 'throw') cpuSay(p, 'Throw it!', 1.2); else if (pl.why === 'pull') cpuSay(p, 'Pull!', 1); }
        return out;
      }
      // ---- the claw
      let tx = pl.tx, ty = pl.ty, grab = false, near = tx != null && Math.hypot(tx - ax, ty - ay) < 260; const g = SUBD.can(st);
      if (pl.why === 'throw') { out.act = 'tap'; return out; } if (pl.why === 'pinch') { grab = g === st.sq.arm; } else if (near && jobs[pl.why]) { grab = !!g && (g.kind === jobs[pl.why]); } else if (pl.why === 'pull') { tx = pl.sx; ty = pl.sy; }
      if (pl.why !== 'pinch' && !near && pl.why !== 'pull' && !(c.hold && c.hold.kind === 'bag')) {
        tx = null; let best = 1e9; const see = (x, y, w, r = 232) => { const d = Math.hypot(x - ax, y - ay); if (d > r) return false; const q = Math.hypot(x - c.x, y - c.y) * w - (x - ax) * 0.25; if (q < best) { best = q; tx = x; ty = y; return true; } return false; };
        for (const a of st.anglers) if (a.scare <= 0.4 && s.y > 1150) see(a.x, a.y, 0.2, 300);
        for (const e of st.eels) if (e.st === 'out') see(e.hx, e.hy, 0.3);
        if (st.sq.mode === 'chase') for (const o2 of st.things) if (o2.live && !(o2.thrown > 0) && see(o2.x, o2.y, 0.5) && g === o2) grab = true;
        for (const q of st.pearls) if (!q.got && !S.skip.has(q)) see(q.x, q.y, 1);
        for (const q of st.loose) see(q.x, q.y, 1);
        for (const q of st.clams) if (q.pearl && Math.hypot(q.x - ax, q.y - 34 - ay) < 210) { if (q.open > 0.8) see(q.x, q.y - 34, 0.4); else see(q.x, q.y - 104, 0.7); }
        for (const q of st.coins) see(q.x, q.y, 1);
        if (tx == null) { tx = ax + (s.vx >= -20 ? 96 : -96); ty = ay + 46; }
      }
      const ex = tx - c.x, ey = ty - c.y, dead = 7; if (ex > dead) out.right = true; else if (ex < -dead) out.left = true; if (ey > dead) out.down = true; else if (ey < -dead) out.up = true; if (grab) out.act = 'tap';
      if (human && pl.sx != null) { const far = Math.hypot(pl.sx - s.x, pl.sy - s.y) > 110; if (pl.why === 'pull') cpuSay(p, 'Pull with me!', 1.2); else if (far && jobs[pl.why]) cpuSay(p, 'Bring me closer!', 1.8); else if (pl.why === 'hook' && far) cpuSay(p, 'To the ring!', 1.8); else if (pl.turbo && pl.why === 'go') cpuSay(p, 'Turbo!', 1.2); else if (pl.why === 'pinch') cpuSay(p, 'I got it!', 1.2); }
      return out;
    },
  });
})();
