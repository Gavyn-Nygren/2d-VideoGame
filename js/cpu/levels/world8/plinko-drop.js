/* Pip & Bo - Computer partner: Plinko Drop. */
'use strict';

(() => {
  /* Pip is the chip (lean, hop, dive), Bo runs the spring tray, the crank and the hatches. The computer reads what a person
     sees: where the chip is and how it flies, which letters, lamps or window are wanted, whether the cat yawns, whether a
     stamper shakes. Skill sets how late it reacts, how well it judges a landing and how often it times the power kick. */
  const P = PLK, LAG = s => 0.22 - 0.16 * s;
  const seek = (out, x, v, to, slack = 6, brake = 0.09) => { const d = to - x - v * brake; if (Math.abs(d) > slack) { out.left = d < 0; out.right = d > 0; } };
  // when and where the chip comes down to height y
  function fall(b, y) { const g = P.g, dy = y - b.y, q = b.vy * b.vy + 2 * g * dy; if (q < 0) return null; const t = (-b.vy + Math.sqrt(q)) / g; let x = b.x + b.vx * t * 0.85; if (x < 100) x = 200 - x; if (x > 860) x = 1720 - x; return { t, x }; }
  const mid = (S, k) => (S.xs[k] + S.xs[k + 1]) / 2;
  // where the chip should go next, for both of them
  function goal(M, b) {
    if (M.part === 0) { if (b.y > P.posts[0].y - 20) return { x: mid(P.slots1, 3), out: 1 }; const L = M.M.letters.filter(q => !q.on); if (!L.length || M.n.kicks >= 6) return { x: mid(P.slots1, 3), out: 1 }; const near = L.filter(q => q.y > b.y - 20).sort((p, q) => Math.hypot(p.x - b.x, (p.y - b.y) * 0.6) - Math.hypot(q.x - b.x, (q.y - b.y) * 0.6))[0]; return { x: (near || L[L.length - 1]).x, up: !near, letter: near }; }
    if (M.part === 1) return { x: 480, up: 1 };
    if (M.part === 2) { if (M.hall.open) return { x: 480, out: 1 }; const k = Math.floor(M.n.kicks / 3), L = M.M.lamps.filter(q => !q.on).sort((p, q) => Math.abs(p.x - b.x) - Math.abs(q.x - b.x)); const q = L[M.n.kicks % 6 < 4 ? 0 : k % Math.max(1, L.length)]; return { x: q ? q.x : 480, up: 1, lamp: q }; } // (now and then try another one)
    if (M.part === 5) { const J = plkJack(M); let k = M.jp; for (let i = 0; i < 5; i++) if (J[i] && Math.abs(mid(P.slots2, i) - b.x) < Math.abs(mid(P.slots2, k) - b.x)) k = i; return { x: mid(P.slots2, k), out: 1 }; }
    return { x: 480 };
  }

  function chip(st, M, dt, info, out) {
    const b = M.b, o = M.bo, s = info.skill, post = P.posts[M.post]; st.hop = (st.hop || 0) - dt;
    if (b.state === 'claw') { seek(out, b.x, b.vx, 236, 10); if (b.t > 0.9 && Math.abs(b.x - 236) < 24) out.jump = 'tap'; return out; }
    if (b.state !== 'fall') return out; const g = goal(M, b);
    if (M.part === 3) {
      const k = M.M.ramps.findIndex(r => b.y < r.y + 40 && b.y > r.y - 200), r = M.M.ramps[k]; if (!r) return out; const dir = k & 1 ? -1 : 1; let go = dir;
      for (const q of M.M.stamps) if (q.ramp === k) { const d = (q.x - b.x) * dir; if (d > 20 && d < 120 && q.state !== 'rise') go = q.state === 'up' && q.t < 0.8 ? dir : -dir; }
      if (r.hole && b.ground && b.vx > 60) { const u = b.x - r.x, lead = b.vx * 0.05 + 22; if (u > r.hole[0] - lead - 26 && u < r.hole[0] - 4 && st.hop <= 0) { out.jump = 'tap'; st.hop = 0.3; } } else if (r.hole && !b.ground && b.vy > 40 && b.hops > 0 && b.x - r.x > r.hole[0] - 20 && b.x - r.x < r.hole[1] - 20 && st.hop <= 0) { out.jump = 'tap'; st.hop = 0.4; go = 1; }
      out.left = go < 0; out.right = go > 0; return out;
    }
    if (M.part === 4) {
      const f = M.M.floors.find(q => !q.broken && q.y > b.y + P.r - 3); if (!f) { seek(out, b.x, b.vx, 480, 14); return out; }
      if (f.kind === 'G') { seek(out, b.x, b.vx, 480, 60); if (b.ground) { if (st.hop <= 0) { out.jump = 'tap'; st.hop = 0.35; } } else if (f.y - b.y < 190 && (b.vy > -60)) { if ((st.think = (st.think || 0) + dt) > LAG(s)) { out.down = true; st.think = 0; } } return out; }
      if (M.gold.state !== 'sleep') seek(out, b.x, b.vx, cpuLag(st, 'hx', f.x, LAG(s)), 8, 0.14); return out;
    }
    const top = post && post.y ? post.y - P.trayUp : 0, last = b.y > top;
    if (g.letter && !last) { seek(out, b.x, b.vx, g.letter.x, 8, 0.12); return out; }
    if (M.part === 1 && b.y > 1720) { const [mx, my] = P.cat.mouth; if (b.vy < 0 || b.y < my + 70) { seek(out, b.x, b.vx, mx, 8, 0.12); if (b.vy > -70 && b.y > my + 12 && b.y < my + 110 && M.cat.open && Math.abs(b.x - mx) < 60 && b.hops > 0 && st.hop <= 0) { out.jump = 'tap'; st.hop = 0.5; } return out; } }
    if (M.part === 2 && last) { seek(out, b.x, b.vx, 480, 14, 0.2); return out; } // (missed: roll into the hole)
    if (b.vy < 0 && g.lamp) { seek(out, b.x, b.vx, g.lamp.x, 10, 0.2); if (b.vy > -60 && b.y - g.lamp.y < 100 && b.y > g.lamp.y && b.hops > 0 && st.hop <= 0) { out.jump = 'tap'; st.hop = 0.5; } return out; }
    if (last || (g.out && M.n.kicks > (st.k0 || 0))) { seek(out, b.x, b.vx, g.x, 10, 0.2); if (last && b.vy > 0 && b.hops > 0 && Math.abs(g.x - b.x) > 110 && st.hop <= 0 && s > 0.4) { out.jump = 'tap'; st.hop = 0.5; } return out; }
    // help Bo: lean over the tray, landing on the side that sends it the right way
    seek(out, b.x, b.vx, o.x + clamp((g.x - o.x) / 400, -0.8, 0.8) * P.tray, 14, 0.2); return out;
  }

  function tray(st, M, dt, info, out) {
    const b = M.b, o = M.bo, s = info.skill, post = P.posts[M.post]; if (o.hop) return out;
    if (post.cab) {
      if (b.state === 'cup') { out.left = true; return out; }
      const k = M.M.ramps.findIndex(r => b.y < r.y + 60 && b.y > r.y - 200); if (k < 0 || b.state !== 'fall') return out; const dir = k & 1 ? -1 : 1, r = M.M.ramps[k]; let go = dir;
      for (const q of M.M.stamps) if (q.ramp === k) { const d = (q.x - b.x) * dir; if (d > 6 && d < 150) { const soon = q.state === 'warn' || q.state === 'down' || (q.state === 'up' && q.t > P.stamp.every - P.stamp.warn - 1.1 && d > 30); if (soon) go = b.vx * dir > 20 ? -dir : 0; } }
      if (r.hole && b.vx > 300) go = 0; go = cpuLag(st, 'tilt', go, LAG(s)); out.left = go < 0; out.right = go > 0; return out;
    }
    if (post.hatch) { const f = M.M.floors[M.hatchK]; if (!f || f.open) return out; const q = b.y < f.y ? fall(b, f.y - P.r) : null, x = b.ground || !q ? b.x + b.vx * 0.12 : q.x; seek(out, f.x, o.vx, cpuLag(st, 'hatch', clamp(x, 200, 760), LAG(s)), 8, 0.06); return out; }
    if (b.state !== 'fall') { seek(out, o.x, o.vx, b.state === 'pipe' && b.to ? clamp(b.to.x, post.x0, post.x1) : 480, 20, 0.06); return out; }
    const top = post.y - P.trayUp, q = fall(b, top - P.r), g = goal(M, b); if (!q || b.y > top) return out;
    if (st.k !== M.n.kicks) { st.k = M.n.kicks; st.err = (Math.random() - 0.5) * 60 * (1.15 - s); st.pow = Math.random() < 0.35 + 0.65 * s; }
    // enough of this: after the last kick towards the window, let it go by
    const let1 = g.out && (M.part === 0 || M.part === 5) && M.n.kicks > (st.last && st.last.part === M.part ? st.last.k : 1e9); if (g.out && (!st.last || st.last.part !== M.part)) st.last = { part: M.part, k: M.n.kicks };
    if (M.part === 5 && M.hits + M.help + (M.n.misses || 0) !== st.round) { st.round = M.hits + M.help + (M.n.misses || 0); st.last = { part: 5, k: M.n.kicks }; }
    if (let1 || (M.part === 2 && M.hall.open)) { seek(out, o.x, o.vx, b.x > o.x ? o.x - 120 : o.x + 120, 6); return out; }
    if (q.t > 0.9 && M.coins.length) { const c = M.coins.find(z => !z.got && z.y < top && (top - z.y) / 250 < q.t - 0.3); if (c) { seek(out, o.x, o.vx, c.x, 10, 0.06); return out; } }
    const reach = g.up ? 520 : 390, off = clamp((g.x - q.x) / reach, -0.85, 0.85), want = clamp(q.x - off * P.tray + (st.err || 0) * 0.5, post.x0, post.x1); seek(out, o.x, o.vx, cpuLag(st, 'want', want, LAG(s) * 0.6), 5, 0.05);
    if (g.up && st.pow && q.t < 0.12 && b.vy > 0 && o.cd <= 0) out.act = 'tap'; return out;
  }

  cpuBrain('plinko', {
    reset(st) { for (const k of ['last', 'k', 'round', 'hop', 'think']) st[k] = undefined; },
    bubbleHidden: true, bubblePos(p) { const M = G.mst; return M && M.b ? (p.id === 0 ? { x: M.b.x, y: M.b.y - 14 } : { x: M.bo.x, y: M.bo.y - 52 }) : null; },
    think(st, p, o, dt, info) { const M = info.mst, out = {}; if (!M || !M.b || M.done) return out; return p.id === 0 ? chip(st, M, dt, info, out) : tray(st, M, dt, info, out); },
  });
})();
