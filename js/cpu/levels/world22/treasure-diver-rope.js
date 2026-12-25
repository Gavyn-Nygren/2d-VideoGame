/* Pip & Bo - Computer partner brain for 22-2 Treasure Diver Rope. */
'use strict';

(() => {
  /* 22-2 Treasure Diver Rope: Pip dives, Bo steers the bell, all the way. Both read ROPD.plan(st), the same plan the
     prompts read.
     DIVER: on a job it goes to the job's spot and takes hold as soon as ROPD.can(st) names the thing; between jobs it goes
     for the nearest gold, jars (a headbutt) and idols the rope still reaches; under falling stones and among the
     jellyfish it stays tucked under the bell; in the chase it keeps off the line of the next lunge and comes to the bell
     for air before it runs low.
     BELL: goes for the plan's spot and waits there; on the way down it waits for a diver who is hanging on the end of the
     rope, or has gone off for an idol. It yoinks when the plan says so (a ring held, jaws closing, an idol in hand, the
     eel about to bite), after a moment that a person would need too. */
  cpuBrain('diverope', {
    noIdleStop: true, // (now and then a person can only wait for the computer, and presses nothing)
    reset(S) { S.wait = 0; S.yt = 0; S.stuck = 0; S.jig = 0; S.jd = [0, 0]; S.it = [0, 0, 0]; S.idle = 0; S.want = null; S.wt = 0; S.skip = new Set(); },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.bell || info.intro || st.phase === 'dock' || st.phase === 'drop' || st.phase === 'home') return out;
      const D = ROPD, pl = D.plan(st), go = pl.idol && S.it[pl.idol.i] < 14 && (!pl.idol.home || pl.idol.y === pl.idol.home[1]) ? pl.idol : null, b = st.bell, d = st.pip, human = !info.partnerCpu, steer = (vx, vy, me, tol = 16) => { const ex = vx - me.vx, ey = vy - me.vy; if (ex > tol) out.right = true; else if (ex < -tol) out.left = true; if (ey > tol) out.down = true; else if (ey < -tol) out.up = true; };
      const danger = st.rocks.some(r => r.y < d.y && r.y > d.y - 420 && Math.abs(r.x - d.x) < 60), jelly = st.jelly.some(j => Math.hypot(j.x - d.x, j.y - d.y) < 120);
      if (p.id === 0) {
        if (d.zap > 0 || d.blub > 0) return out; let tx, ty, hurry = 1; const near = [b.x, b.y + 96];
        if (pl.why === 'up' || pl.why === 'eel' || pl.why === 'air') { [tx, ty] = pl.pip; if (pl.why === 'up') { if (danger) [tx, ty] = [b.x, b.y + 74]; else for (const q of st.loose) if (Math.hypot(q.x - d.x, q.y - d.y) < 150) { tx = q.x; ty = q.y; break; } } if (human && pl.why === 'eel') cpuSay(p, 'Yoink me!', 1.6); } else if (pl.why === 'down') {
          [tx, ty] = near; const inJ = b.y > 1440 && b.y < 1960; if (!danger && (!(inJ && jelly) || go)) {
            let best = 1e9; const see = (q, x, y, w, far = 276) => { const e = Math.hypot(x - b.x, y - b.y - 46); if (e > far || S.skip.has(q)) return false; const v = Math.hypot(x - d.x, y - d.y) * w + Math.max(0, b.y - y) * 0.3; if (v < best) { best = v; tx = x; ty = y; S.now = q; return true; } return false; };
            S.now = null; if (go && see(go, go.x, go.y - 16, 0.05, 294)) { S.it[go.i] += dt; if (Math.abs(d.x - go.x) > 176 && Math.abs(d.y - go.y + 18) > 12) { tx = go.x + (go.x < b.x ? 166 : -166); ty = go.y - 18; } } if (!(inJ && jelly)) for (const q of st.coins) if (!q.got && !(inJ && st.jelly.some(j => Math.hypot(j.x - q.x, j.y - q.y) < 60))) see(q, q.x, q.y, 1); for (const q of st.loose) see(q, q.x, q.y, 0.8); let jar = null; for (const q of st.jars) if (!q.broken && see(q, q.x, q.y - 26, 0.7)) jar = q; else if (S.now !== q && jar && S.now !== jar) jar = null;
            if (jar && Math.hypot(jar.x - d.x, jar.y - 26 - d.y) < 92 && d.dc <= 0) out.act = 'tap'; if (S.now !== S.want) { S.want = S.now; S.wt = 0; } S.wt += dt; if (S.wt > 3 && S.now && S.now !== go) { S.skip.add(S.now); S.wt = 0; }
          }
        } else { [tx, ty] = pl.pip; if (pl.grab && Math.abs(tx - b.x) > 330) [tx, ty] = near; if (human && pl.yoink) cpuSay(p, pl.why === 'jaws' ? 'YOINK! YOINK!' : 'Yoink!', 1.3); }
        const g = D.can(st); if (g && (pl.grab ? g === st.lid || g === st.key || g === st.chest : pl.idol === g)) out.act = 'tap'; if (d.hold && d.hold.need && !(d.hold === st.chest && d.hold.free)) return out;
        const dx = tx - d.x, dy = ty - d.y, L = Math.hypot(dx, dy) || 1, v = Math.min(300, L * 4) * hurry; let vx = dx / L * v, vy = dy / L * v; if (L > 50 && Math.hypot(d.vx, d.vy) < 24) S.stuck += dt; else S.stuck = Math.max(0, S.stuck - dt * 2); if (S.stuck > 0.9) { S.stuck = 0; S.jig = 0.5; S.jd = [Math.random() * 2 - 1, Math.random() * 2 - 1]; } if (S.jig > 0) { S.jig -= dt; vx = S.jd[0] * 300; vy = S.jd[1] * 300; } if (out.act && dx * dx + dy * dy > 9) { vx *= 3; vy *= 3; } steer(vx, vy, d); return out;
      }
      // ---- the bell
      let [tx, ty] = pl.bell || [b.x, b.y], cap = 210; const far = Math.hypot(d.x - b.x, d.y - b.y - 46); if (d.hold || pl.yoink) S.idle = 0; S.idle = Math.hypot(d.vx, d.vy) < 12 ? S.idle + dt : 0;
      if (pl.why === 'down') { const todo = go; if (go) { ty = go.y - 40; tx = Math.abs(b.y - ty) > 60 ? b.x : go.x + (go.x < b.x ? 240 : -240); cap = 170; S.it[go.i] += dt * (Math.abs(b.y - ty) < 40 && Math.abs(b.x - tx) < 40 ? 1 : 0.3); } else cap = far > 250 && d.y < b.y ? 30 : human ? 135 : 165; let left = 0; for (const q of st.coins) if (!q.got && q.y > b.y - 240 && q.y < b.y + 40 && Math.abs(q.x - b.x) < 300) left++; if (left > 2 && !todo) { S.wait += dt; if (S.wait < 2.6) cap = 45; } else S.wait = Math.max(0, S.wait - dt * 0.8); if (st.rocks.length) tx = d.x + (tx - d.x) * 0.3; }
      if (pl.why === 'up' || pl.why === 'eel' || pl.why === 'air') { const e = st.eel; cap = 300; ty = b.y - 300; if (pl.why === 'eel' && e.mode === 'lunge' && Math.abs(e.ly - b.y) < 90) ty = b.y - 300; for (const r of st.rocks) if (r.y < b.y && Math.abs(r.x - d.x) < 60) tx = d.x; for (const q of st.coins) if (!q.got && q.y < b.y + 60 && q.y > b.y - 160 && Math.abs(q.x - tx) < 220) { tx = q.x; break; } if (b.y > 3650) ty = tx > b.x + 60 && b.x < 1900 ? 3700 : b.y - 300; else if (b.x < 1500 && b.y < 3640) [tx, ty] = pl.bell; }
      const dx = tx - b.x, dy = ty - b.y, L = Math.hypot(dx, dy) || 1, v = Math.min(cap, L * 2.2); let vx = dx / L * v, vy = dy / L * v; if (L > 80 && Math.hypot(b.vx, b.vy) < 10 && cap > 60) S.stuck += dt; else S.stuck = Math.max(0, S.stuck - dt); if (S.stuck > 1.4) { S.stuck = 0; S.jig = 0.7; S.jd = [Math.random() * 2 - 1, -0.6]; } if (S.jig > 0) { S.jig -= dt; vx = S.jd[0] * 220; vy = S.jd[1] * 160; } steer(vx, vy, b, 12);
      if (pl.yoink) S.yt += dt; else S.yt = 0; if (pl.yoink && d.yc <= 0 && S.yt > (pl.why === 'eel' ? 0.02 : pl.why === 'jaws' ? 0.35 : 0.55)) { out.act = 'tap'; S.yt = 0; }
      if (human) { if (pl.why === 'ring' || pl.why === 'chest') { if (far < 400 && Math.hypot(dx, dy) < 80) cpuSay(p, 'Hold on to the ring!', 2.4); } else if (pl.why === 'key') cpuSay(p, 'Get the key!', 3); else if (pl.why === 'air' && d.air < 0.5) cpuSay(p, 'Come and breathe!', 1.6); else if (danger) cpuSay(p, 'Under the bell!', 1.6); }
      return out;
    },
  });
})();
