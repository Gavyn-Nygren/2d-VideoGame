/* Pip & Bo - Computer partner: 2-3 Robo Pong (js/levels/world2/robo-pong.js).
   It plays one bat. It sees the ball a moment late, works out where that will cross its line and misreads it a little (more
   for steep, fast and bouncing balls). A ball for the middle it goes to as well, because two bats make gold. It swings most
   times the ball arrives, picks up capsules when it has the time, keeps to its own lane in the chase, and pushes in the end. */
'use strict';

(() => {
  const M = () => MODES.robopong, bell = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  cpuBrain('robopong', {
    reset(s) { s.id = null; s.err = 0; s.aim = 0; s.hit = true; },
    think(s, p, o, dt, info) {
      const out = {}, st = G.mst, q = st.pads && st.pads[p.id]; if (!q || info.intro) return out; const sk = info.skill, h = M().half(q), fx = RP.face, lane = p.id ? RP.mid : RP.top;
      let to = p.id ? 412 : 220, swing = false; const go = y => { to = y; };
      if (st.ph === 'chase') {
        const run = st.runs[st.c], x = st.hx + RP.face - RP.cart, w = run.walls.find(w => w.hp > 0 && w.k === p.id && w.x + w.w + 30 > x && w.x - x < 420), b = run.bolts.find(b => !b.got && b.k === p.id && b.x > x - 10);
        if (b) go(b.y); if (w) { if (w.solid) { if (w.x - x < Math.max(60, st.v * 0.13)) swing = true; } else go(w.y === lane ? lane + 180 : lane + 52); }
      } else if (st.ph === 'mega' && st.mega.ph === 'push') { go(st.mega.by + (p.id ? 30 : -30)); swing = true; }
      else if (st.ph === 'play' || st.ph === 'mega') {
        // the balls (and rockets) coming this way, soonest first
        const L = st.balls.filter(b => b.vx < 0).map(b => { const a = M().crosses(b, fx + RP.r); return { b, y: a.y, t: a.t, n: a.n, id: b.id }; }); if (st.mega) for (const r of st.mega.rock) if (!r.back) { const t = (r.x - fx) / -r.vx; L.push({ b: r, y: t > 0.5 ? (r.k ? 432 : 200) : r.y, t, n: 0, id: r, rocket: true, k: r.k }); }
        L.sort((a, b) => a.t - b.t); const reach = p.id ? a => a.y > RP.mid - RP.over - 12 : a => a.y < RP.mid + RP.over + 12, seen = cpuLag(s, 'balls', L, 0.13 - 0.05 * sk) || L, c = seen.find(reach);
        if (c && c.t < 3) {
          if (s.id !== c.id) { s.id = c.id; const v = Math.hypot(c.b.vx, c.b.vy) || 1; s.err = c.rocket ? 0 : bell() * (9 + 30 * Math.abs(c.b.vy / c.b.vx) + 11 * c.n) * Math.pow(v / RP.v0, 1.2) * (1.45 - sk); s.aim = (Math.random() - 0.5) * 1.1 * h; s.hit = Math.random() < 0.45 + 0.35 * sk; }
          const now = L.find(a => a.id === c.id) || c, mid = Math.abs(now.y - RP.mid) < RP.over + 14; go(now.y + s.err * (0.5 + 0.5 * clamp(now.t, 0, 1)) + (mid ? 0 : s.aim)); if (mid) cpuSay(p, 'Both!', 3);
          if (s.hit && now.t < 0.09 && Math.abs(now.y - q.y) < h + 8) swing = true;
        } else { const k = st.caps.find(k => (p.id ? k.y > RP.mid - 20 : k.y < RP.mid + 20)); if (k) go(k.y); }
      }
      const d = to - q.y, stop = q.vy * q.vy / (2 * RP.padA), dead = 4; if (d > dead && !(q.vy > 0 && stop >= d - 1)) out.down = true; else if (d < -dead && !(q.vy < 0 && stop >= -d - 1)) { out.up = true; }
      if (swing && q.cool <= 0 && !s.was) out.right = true; s.was = !!out.right; return out;
    },
  });
})();
