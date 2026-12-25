/* Pip & Bo - Computer partner brain for 26-3 Human Cannonball Tour (mode 'cannonball'). */
'use strict';

/* Pip's seat: fires (into the next cannon when the barrel points at it), then flies: steers for the next target it can
   reach, bursts at it when it is close, opens the cape to stretch a glide and comes down over the truck.
   Bo's seat: drives to where Pip will land, heaves just before the landing, hops geese and gaps, rolls over the pedals
   that open gates, start the elephants and light the fuses.
   It reads G.mst (Pip, the truck, everything along the road). Never the other player's keys. Alone it can't pass a gate:
   Pip can't press the pedal, and Bo can't fire the cannon or burst the paper. */
(() => {
  const M = () => MODES.cannonball;
  function fly(S, st, p, out, info) {
    const P = st.P, c = st.c, m = M(), T0 = st.T, dt = info.dt || 1 / 120;
    if (P.m === 'gun') { const r = m.right(P.q); if (r === null ? P.t > 1.1 || st.t > 2.2 : Math.abs(P.q.ang - r) < 0.12 && P.q.age > 0.5) out.act = 'tap'; return; } if (P.m !== 'fly') return;
    const n = m.net(st), wall = m.wallX(st), gate = c.T.find(q => q.kind === 'gate' && q.st < 2), h = n.y - P.y - 18, g = hcH(c, P.x);
    // the next thing worth flying to
    let best = null, bs = 1e9; for (const q of c.T) { if (q.x > P.x + 560) break; const gun = q.kind === 'gun'; if (q.x < P.x - (gun ? 1100 : 130) || q.x > wall + 60) continue; const X = gun ? m.mouth(q).x : q.x, Y = gun ? m.mouth(q).y : q.y; if (!m.aimable(st, q)) continue; if (q.kind === 'goal' && P.y > q.y + 300) continue; const d = Math.hypot(X - P.x, (Y - P.y) * 1.2) + (X < P.x ? 160 : 0); if (d < bs) { bs = d; best = { q, X, Y }; } }
    const reach = best && P.charge && Math.hypot(best.X - P.x, best.Y - P.y) < HCAN.reach - 16;
    let tx = null; if (best) tx = best.X; const land = m.landX(st), low = h < 210 && P.vy > 0;
    if (reach && P.burst <= 0 && best.X > P.x - 60 && (best.q.kind !== 'gate' || best.q.st === 1)) { const dx = best.X - P.x, dy = best.Y - P.y; if (Math.abs(dx) > 34) out[dx > 0 ? 'right' : 'left'] = true; if (dy < -60 && Math.abs(dy) > Math.abs(dx) * 0.42) out.jump = true; else if (dy > 60 && dy > Math.abs(dx) * 0.42) out.down = true; S.wait = (S.wait || 0) + dt; if (S.wait > 0.07) { out.act = 'tap'; S.wait = 0; } return; }
    S.wait = 0;
    // never further ahead than the way back to the truck allows: a driver who is slow, or has stopped, gets waited for
    { const tl = (-P.vy + Math.sqrt(Math.max(0, P.vy * P.vy + 2 * HCAN.g * Math.max(0, h)))) / HCAN.g, away = P.x - n.x - 20 - Math.max(0, T0.vx) * Math.min(0.8, tl) * 0.7; if (away > 50 && away > 250 * Math.max(0, tl - 0.2)) { out.left = true; if (P.vy > 0) out.jump = true; return; } }
    // over the truck when coming down with nothing left to burst at
    if (low && !(best && P.charge)) { const d = n.x + T0.vx * Math.max(0.1, h / Math.max(120, P.vy)) * 0.8 - P.x; if (d > 26) out.right = true; else if (d < -26) out.left = true; if (Math.abs(d) > 110 && h < 260) out.jump = true; return; }
    if (P.x - T0.x > 520) { if (P.vy > 40) out.jump = true; return; } if (tx !== null && Math.abs(tx - P.x) < 40 && P.vy < 0) return; if (P.x > wall - 200) { if (P.x > wall - 110) out.left = true; return; }
    if (tx !== null && tx < P.x - 30) out.left = true; else out.right = true; if (P.vy > 0 && best && best.Y < P.y + 60 && best.X - P.x < 420) out.jump = true;
  }
  function drive(S, st, p, out, info) {
    const P = st.P, c = st.c, m = M(), T0 = st.T, n = m.net(st); if (T0.m !== 'road') return; if (P.m === 'load') { out.right = true; return hops(S, st, out); }
    let x = m.landX(st) + 20; const gate = c.T.find(q => q.kind === 'gate' && q.st < 1), ped = c.T.find(q => q.kind === 'pedal' && (!q.st || q.again && q.t > 7.4) && q.x > T0.x - 200 && q.x < T0.x + 700), tl = P.m === 'fly' ? (P.vy > 0 ? (n.y - P.y - 18) / P.vy : 1.5) : 1;
    if (gate && gate.x - T0.x < 900 && (tl > 0.9 || Math.abs(gate.x - 330 - x) < 200)) x = gate.x - 330; else if (ped && tl > 0.8 && Math.abs(ped.x - T0.x) < 520 && !ped.st) x = Math.max(x, ped.x + 30); else if (c.last && !c.goal.st && T0.x > c.last.x - 700 && c.last.st && c.last.t > 7.6 && tl > 1) x = c.last.x;
    const d = x - T0.x, stop = T0.vx * Math.abs(T0.vx) / 3000; if (d - stop > 16) out.right = true; else if (d - stop < -16) out.left = true;
    if (P.m === 'fly' && P.vy > 0 && T0.cd <= 0) { const t = (n.y - P.y - 18) / P.vy; if (t < 0.15 && t > 0 && Math.abs(P.x + P.vx * t - n.x) < 95) out.act = 'tap'; } hops(S, st, out);
  }
  function hops(S, st, out) { const T0 = st.T, c = st.c, v = Math.abs(T0.vx), s = Math.sign(T0.vx) || 1; if (!T0.on || v < 60) return; for (const q of c.T) if (q.kind === 'geese' && !q.st) { const d = (q.x - T0.x) * s; if (d > 90 && d < 100 + v * 0.16) out.jump = 'tap'; } for (const g of c.gaps) { const e = s > 0 ? g[0] - T0.x : T0.x - g[1]; if (e > 0 && e < 24 + v * 0.05) { if (v > 330) out.jump = 'tap'; } if (e > 0 && e < 260 && v < 330 && s > 0) out.right = true; } }
  cpuBrain('cannonball', {
    think(S, p, o, dt, info) {
      const out = {}, st = G.mst; if (!st.P || st.bow) return out; info.dt = dt; if (st.scene) { if (st.scene.k === 'drop') { const s = Math.sin(st.t * 1.2 + p.id) > 0; out[s ? 'right' : 'left'] = true; } return out; } (p.id === 0 ? fly : drive)(S, st, p, out, info);
      if (!info.partnerCpu) { const gate = st.c.T.find(q => q.kind === 'gate' && q.st < 2); if (p.id === 0 && gate && !gate.st && gate.x - st.P.x < 300) cpuSay(p, 'Roll over the pedal!', 1.8); if (p.id === 1 && gate && gate.st === 1 && gate.x - st.T.x < 420) cpuSay(p, 'Burst through!', 1.6); if (p.id === 1 && st.P.m === 'gun' && st.t > 4) cpuSay(p, 'Fire!', 1.4); }
      return out;
    },
  });
})();
