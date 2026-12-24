/* Pip & Bo - Computer partner: 26-1 Trapeze Catch (js/levels/world26/trapeze-catch.js).
   On a platform: run and jump to the next bar when it swings close. On a bar: push with the swing until the bar glows
   (the mode's own aim() says that letting go now arrives) and let go. Ahead of the friend: hang by the knees, lean towards
   them and hold the action; with the friend in hand swing on, and let go of the action on the glow. In the air: steer to
   the target, and roll one flip when there is time for it. It never goes to sleep: whoever has got across first has nothing
   to press until the computer is there too (and alone it gets no further than the first far bar). */
'use strict';

cpuBrain('trapeze', {
  noIdleStop: true,
  think(st, p, o, dt, info) {
    const M = MODES.trapeze, S = G.mst, r = S.R[p.id], q = S.R[o.id], TZ = M.test.TZ, out = {}, x = cpuCx(p), run = d => { out[d > 0 ? 'right' : 'left'] = true; return out; }, to = (X, tol = 6) => { if (Math.abs(X - x) > tol) run(X - x); return out; };
    if (!p.alive || S.bow || S.curtain < 0.7) return out;
    if (r.s === 'bar') {
      const b = r.b, push = () => { const v = b.w || 0.01; if (Math.abs(b.w) > 0.12 || M.amp(b) < 0.15) run(v); return out; };
      if (b.held !== null) { out.act = !(b.ok && q.t > 0.35 && M.amp(b) > 0.7) && !(b.ok && q.t > 4); return out.act ? push() : out; }
      if (M.ahead(S, r)) {
        // the friend is coming: lean out to them and reach
        const near = q.s === 'air' || q.s === 'bar' || q.s === 'boing'; out.act = near; if (near && !info.partnerCpu && q.s === 'bar') cpuSay(p, 'Fly! I will catch you!', 2);
        if (q.s === 'air' && q.t > 0.4) { const a = M.fly(S, q, q.from, cpuCx(o), o.y + 13, q.vx, q.vy); if (a.d > 50 && Math.abs(a.tx) > 30) run(-a.tx); } return out;
      }
      const wait = M.gap(S, b) > 700 && !(q.s === 'bar' && q.b.i === b.i + 1);
      if (!wait && b.ok && r.t > 0.4 && (M.gap(S, b) < 700 || q.act)) { out.jump = !CPU.last[p.id].jump; return run(b.dir); }
      return push();
    }
    // (a friend who hangs on to it for too long: it lets go itself when that arrives)
    if (r.s === 'held' && r.t > 6 && r.b.ok) { out.jump = !CPU.last[p.id].jump; return out; }
    if (r.s === 'held') return Math.abs(r.b.w) > 0.12 ? run(r.b.w) : out;
    if (r.s === 'air') {
      if (r.up) return out;
      const a = M.fly(S, r, r.from, x, p.y + 13, r.vx, r.vy); if (Math.abs(a.tx) > 14) run(a.tx);
      st.roll = r.t < 0.05 ? cpuChance(60, dt) || S.n.flip < 2 : st.roll; const u = r.spin % 6.2832; if (st.roll && r.t > 0.1 && a.t > 0.62 && r.flips < 1) out.down = true; else if (u > 0.5 && u < 5.4 && a.t > 0.3) out.down = true; return out;
    }
    if (r.s === 'boing') return out;
    // on foot
    const feet = cpuFeet(p), F = TZ.floor;
    if (S.crown) return out;
    if (feet > F - 40 || (x > TZ.decks[3][0] - 30 && feet > 40 * T)) return feet < F - 40 && p.grounded ? run(1) : S.saw ? out : to(p.id ? 7612 : 7562, 5);
    if (feet < 30 * T && x < 4100) return to(S.deck.x + (p.id ? 190 : 110), 6);
    const up = feet < 30 * T, b = S.bars.find(k => k.up === (up ? 1 : 0) && (up ? k.x0 < x + 60 : k.x0 > x - 60)); if (!b || Math.abs(b.x - x) > 800) return out;
    const d = b.dir, edge = up ? TZ.top.x + 4 : (TZ.decks.find(([x0, x1]) => x > x0 - 30 && x < x1 + 30) || [0, 690])[1] - 4, back = edge - d * 78; if (!p.grounded) { const [hx] = M.hands(b); out.jump = p.vy < 0; return Math.abs(hx - x) > 5 ? run(hx - x) : out; }
    // the friend is flying at that bar already, or goes first: one at a time
    if (q.s === 'foot' && (!o.grounded || (info.partnerCpu && p.id === 1 && Math.abs(cpuFeet(o) - feet) < 40 && Math.abs(cpuCx(o) - x) < 420))) { st.go = false; return Math.abs(x - back) > 8 ? to(back, 6) : out; }
    if (st.go) { if ((x - edge) * d > -16) { out.jump = !CPU.last[p.id].jump; st.go = false; } return run(d); }
    if (Math.abs(x - back) > 8) return to(back, 6);
    // run when the bar will be there: 0.25 s to the edge and 0.4 s in the air
    let th = b.th, w = b.w; for (let t = 0; t < 0.66; t += 1 / 60) { w -= TZ.w2 * Math.sin(th) / 60; th += w / 60; } const hx = b.x + TZ.L * Math.sin(th);
    if (b.by === null && b.cd <= 0 && b.lift < 0.1 && Math.abs((hx - edge) * d - 84) < 26) { st.go = true; return run(d); } return out;
  },
});
