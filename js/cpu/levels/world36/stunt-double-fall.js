/* Pip & Bo - Computer partner for 36-3 Stunt Double Fall (js/levels/world36/stunt-double-fall.js, mode 'stuntfall').
   It asks MODES.stuntfall.plan(st, id) what the next row wants: steer over the spot, hold hands for sugar glass (and
   whenever the other one reaches out and there is room for it), let go in good time for a gap, dive through planks and away
   from the lift. On the slope it hops, ducks and holds hands for the big things; in the great flight it takes the other's
   hand and pulls the other way, so that they spin. With nothing to do it goes for a star. */
'use strict';

cpuBrain('stuntfall', {
  noIdleStop: true, // (the film rolls on by itself: somebody who only watches for a while is not left alone)
  reset(S) { S.wait = 0; S.was = null; S.held = 0; },
  think(S, p, o, dt, info) {
    const st = info.mst, out = {}; if (!st || !st.P || st.cut || info.frozen) return out; const M = MODES.stuntfall, h = st.P[p.id], q = st.P[1 - p.id], L = st.link, plan = M.plan(st, p.id), r = plan.r; S.wait = Math.max(0, S.wait - dt);
    if (r !== S.was) { S.was = r; S.wait = 0.06 + Math.random() * 0.12; }
    // (a new way only after the old one was held for a moment: no trembling in the air)
    const go = (x, m = 10) => { const w = x > m ? 1 : x < -m ? -1 : 0; if (w && w !== S.way) { if (st.t - (S.wayT || -9) < 0.18) return; S.way = w; S.wayT = st.t; } if (w > 0) out.right = true; else if (w < 0) out.left = true; };
    if (!st.act) { if (st.t > 0.7) out.act = 'hold'; return out; }

    if (st.flow === 'slope') {
      if (h.hole) return out; const near = r && r.t === 'b' && plan.d < 760; if (near || q.reach && !(r && r.t !== 'b' && plan.d < 60)) out.act = 'hold';
      if (plan.hop && h.z <= 0 && !(S.jumped > 0)) { out.jump = true; S.jumped = 0.2; } S.jumped = Math.max(0, (S.jumped || 0) - dt); if (plan.duck) out.down = true; if (!L && !near && h.u < q.u - 130) out.right = true; if (near && !L) { if (q.u - h.u > 60) out.right = true; else if (q.u - h.u < -60) out.left = true; } return out;
    }
    if (st.flow === 'fly') { out.act = 'hold'; if (L && L.y < SF.GY - 900 && st.crash > 1.2) { if (h.id === L.left) out.left = true; else out.right = true; } return out; }
    if (st.flow !== 'fall') return out;

    // hands: for the glass, or because the other one wants to and it does no harm
    const tight = r && r.k === 's' && plan.d < 520, glass = plan.link && (plan.d < 700 || h.on); if (glass || q.reach && !tight && !(h.on && h.on.k === 's')) { if (S.wait <= 0 || L) out.act = 'hold'; } if (tight || h.on && h.on.k !== 'g') out.act = undefined;
    let x = plan.x, by = plan.d; if (glass && !L && h.on && h.on === q.on) x = q.x + (h.x < q.x ? -70 : 70); // (on the same sheet of glass: over to the other one)
    // what else is in the way: round the ball, the pole, the flock
    for (const e of st.ob) { const d = e.y - h.y; if (d < -30 || d > 420) continue; if (e.t === 'wreck') { const T = clamp((e.y + 330 - h.y) / 420, 0, 1.4), at = e.x + Math.sin(Math.sin((st.t + T) * 1.5) * 0.95) * e.n; if (d < 420 && Math.abs(at - x) < 170) x = at + (at > SF.C ? -300 : 300); } if (e.t === 'geese' && Math.abs(h.x - e.x) < 240 && !e.hit) { x = h.x + (h.x > e.x ? 200 : -200); } }
    const we = L ? L.x : h.x; let to = x - we;
    // a star on the way
    if (!(r && plan.d < 330 && r.k !== 't')) { let best = null, bd = 1e9; for (const s of st.so) { if (s.got || s.k !== 'w') continue; const d = s.y - h.y + 28; if (d < 10 || d > 330 || r && s.y > r.y) continue; const c = Math.abs(s.x - we), mine = L || Math.abs(s.x - h.x) <= Math.abs(s.x - q.x) + (h.id ? -4 : 4); if (!mine || c > d * 0.95 + 40) continue; const k = d + c * 0.4; if (k < bd) { bd = k; best = s; } } if (best && (!r || Math.abs(best.x - x) < (by - (best.y - h.y)) * 0.95 + 60)) to = best.x - we; }
    if (h.stun <= 0) go(to, h.on ? 5 : 12); if (plan.dive && !L) out.down = true;
    // the lift: hurry when the way is clear
    if (st.lift && st.lift.on && !st.lift.stop && !h.on && h.y - st.lift.y < 190 && r && Math.abs(to) < plan.d * 0.45 && !(r.k === 'g' && !L)) out.down = true;
    // too far apart: the lower one spreads
    if (!L && !h.on && !out.down && h.y > q.y + 150 && !(h.y - (st.lift ? st.lift.y : -9e9) < 420)) out.up = true; if (!L && glass && !h.on && q.y - h.y > 60) out.down = true;
    // right in front of the other one: the upper of the two (or Bo) hangs back a little, so that both can be seen
    if (!L && !glass && !out.down && !out.act && !h.on && !q.on && Math.abs(q.x - h.x) < 34 && Math.abs(q.y - h.y) < 46 && (h.y < q.y - 2 || Math.abs(h.y - q.y) <= 2 && h.id === 1) && !(h.y - (st.lift && st.lift.on ? st.lift.y : -9e9) < 300)) out.up = true;
    return out;
  },
});
