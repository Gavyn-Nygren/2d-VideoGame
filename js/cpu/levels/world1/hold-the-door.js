/* Pip & Bo - Computer partner: 1-1 Hold the Door (js/levels/world1/hold-the-door.js). It offers to hold: the buttons,
   the bellows, the sail brake. A person who is already holding something gets the computer to go instead. */
'use strict';

(() => {
  const N = q => cpuCx(q) / T, feet = q => cpuFeet(q);
  const plate = (l, x) => G.level.plates.find(p => p.letter === l && p.x === x);
  const onPl = (q, pl) => q.alive && rectHit(q, pl.x * T + 3, pl.y * T + 18, T - 6, 12);
  // the row to stand in at this column, nearest to `near` (never the bottom of a pond)
  const standRow = (c, near) => { let b = null; for (let r = 8; r < 30; r++) { const ch = tile(c, r + 1); if ('#%='.includes(ch) && !'#%'.includes(tile(c, r)) && (b === null || Math.abs(r - near) < Math.abs(b - near))) b = r; } return b; };
  // walk to column x (tiles, may have a fraction), standing in `row`; far away it goes by way of spots in between (each one
  // is kept until it is reached: a goal that moves along with the runner would never let a run-up finish)
  function go(st, p, x, row, tol = 5) {
    const at = N(p), near = Math.round(feet(p) / T) - 1; let w = st.way;
    if (Math.abs(x - at) <= 13) { st.way = null; return cpuUnjam(st, p, cpuNav(st, p, x * T, (row + 1) * T, { tol })); }
    const d = Math.sign(x - at);
    if (!w || w.d !== d || (w.x - at) * d < 1.5 || Math.abs(w.x - at) > 13) { w = null; for (let k = 11; k > 1 && !w; k--) { const q = Math.floor(at + d * k), r = standRow(q, near); if (r !== null && Math.abs(r - near) < 7) w = { x: q + 0.5, r, d }; } st.way = w || (w = { x, r: row, d }); }
    return cpuUnjam(st, p, cpuNav(st, p, w.x * T, (w.r + 1) * T, { tol }));
  }
  const hold = (st, p, pl) => go(st, p, pl.x + 0.5, pl.y, 4);
  // one holds a button on this side while the other goes through, then the same from the far side
  function pair(st, p, o, dt, info, k) {
    const L = G.level, past = q => N(q) > k.past, me = past(p), them = !o.alive || past(o), near = plate(k.l, k.near), far = plate(k.l, k.far), open = L.sw[k.sw].on;
    const wait = () => (cpuBeside(p, o, k.wait * T) ? {} : go(st, p, k.wait, 25, 6));
    if (me && !them) { if (cpuFor(st, 'far' + k.l, onPl(p, far), dt) > 0.4) cpuSay(p, 'Come on through!', 1.6); return hold(st, p, far); }
    if (!me && them) { if (open) return go(st, p, k.past + 1.6, 25, 8); if (cpuFor(st, 'ask', true, dt) > 2.5) cpuSay(p, 'Stand on the button!', 2); return wait(); }
    cpuFor(st, 'ask', false, dt);
    st.crossT = onPl(o, near) ? 1.5 : (st.crossT || 0) - dt;
    if ((st.crossT > 0 && !onPl(p, near)) || (info.partnerCpu && p.id === 0)) { if (open) return go(st, p, k.past + 1.6, 25, 8); return wait(); }
    if (cpuFor(st, 'near' + k.l, onPl(p, near), dt) > 0.7) cpuSay(p, 'Go! I’ll hold it.', 2);
    return hold(st, p, near);
  }

  function balloon(st, p, o, dt, info) {
    const M = G.mst, B = M.basket, out = {}, up = q => N(q) > 97.6 && (feet(q) <= 16 * T + 4 || N(q) > 119), /* (the lower lane beyond the hay cart counts too) */ mine = up(p), theirs = o.alive && up(o), mx = B.x + B.w / 2;
    if (mine && theirs) return null;
    const pump = i => {
      const m = M.bel[i], c = m.x + m.w / 2, row = i ? 15 : 25;
      if (p.onMover === m) { cpuSteer(out, p, c, 5); if (B.on[o.id]) { if (!M.top) out.jump = 'tap'; } else if (cpuFor(st, 'hop', true, dt) > 1) cpuSay(p, 'Hop in the basket!', 2); return out; }
      cpuFor(st, 'hop', false, dt);
      if (!p.grounded) { out.jump = p.vy < 0; cpuSteer(out, p, c, 4); return out; }
      if (Math.abs(cpuCx(p) - c) < 16) { out.jump = !CPU.last[p.id].jump; return out; }
      return go(st, p, c / T, row, 6);
    };
    const ride = () => {
      if (p.onMover === B) { if (B.y <= 16 * T + 1) { out.right = true; if (cpuCx(p) > B.x + B.w - 14) out.jump = true; return out; } cpuSteer(out, p, mx, 6); if (!(M.want > M.h) && cpuFor(st, 'pumpme', true, dt) > 2.5) cpuSay(p, 'Bounce on the bellows!', 2); return out; }
      if (!p.grounded) { out.jump = p.vy < 0; if (cpuCx(p) > B.x + B.w - 20 && B.y < 17 * T) out.right = true; else cpuSteer(out, p, mx, 6); return out; }
      if (M.h > 16) return go(st, p, 91.4, 25, 8);
      if (Math.abs(cpuCx(p) - mx) < 22) { out.jump = !CPU.last[p.id].jump; return out; }
      return go(st, p, mx / T, 25, 8);
    };
    if (mine) return pump(1);
    if (theirs) return ride();
    if (B.on[o.id]) return pump(0);
    if (M.bel[0].on[o.id]) st.rideT = 2; else st.rideT = (st.rideT || 0) - dt;
    if (p.onMover === B || st.rideT > 0 || (info.partnerCpu && p.id === 0)) return ride();
    return pump(0);
  }

  function lanes(st, p, o, dt, info) {
    const M = G.mst, L = G.level, out = {}, c = M.chase, x = N(p), hi = plate('g', 125) && L.plates.filter(q => q.letter === 'g').sort((a, b) => a.y - b.y);
    if (c === 'wait') {
      // (somebody who stands on my head on my button wants this one: the other for me)
      if (cpuFor(st, 'stack', o.alive && o.onPartner && feet(o) < feet(p) - 10 && Math.abs(cpuCx(o) - cpuCx(p)) < 22, dt) > 1.4) { st.up = !st.up; st._for_stack = 0; }
      const up = info.partnerCpu ? p.id === 0 : onPl(o, hi[0]) ? false : onPl(o, hi[1]) ? true : st.up === undefined ? p.id === 0 : st.up; st.up = up;
      if (cpuFor(st, 'pad', onPl(p, up ? hi[0] : hi[1]), dt) > 1.5) cpuSay(p, up ? 'You take the low road!' : 'You take the high road!', 2);
      return hold(st, p, up ? hi[0] : hi[1]);
    }
    if (c === 'loose' || c === 'roll') {
      const low = x > 169.5; // past the planks: into the ditch
      if (low) { const tx = (p.id ? 182.9 : 181.3) * T; if (cpuCx(p) < tx - 5) out.right = true; else if (cpuCx(p) > tx + 9) out.left = true; if (x > 180 && feet(p) > 27 * T) cpuSay(p, 'Heads down!', 1.2); return out; }
      const f = feet(p), row = Math.round(f / T) - 1; out.right = true;
      if (!p.grounded) { out.jump = p.vy < 0; return out; }
      for (const [ch, gx, y0, y1] of [['S', 128, 12, 19], ['B', 143, 19, 21], ['C', 156, 16, 19], ['D', 166, 22, 24]]) if (!L.sw[ch].on && x < gx && gx - x < 1.3 && row >= y0 && row <= y1 && L.grid[row][gx] === ch) { out.right = false; if (cpuFor(st, 'gate', true, dt) > 0.4) cpuSay(p, 'The button! Quick!', 1.5); return out; }
      cpuFor(st, 'gate', false, dt);
      const a = Math.floor((p.x + p.w + 16) / T), under = [1, 2].some(k => '#%='.includes(tile(a, row + k)));
      if ('#%'.includes(tile(a, row)) || !under) out.jump = !CPU.last[p.id].jump;
      return out;
    }
    if (c === 'caught') return out;
    return null;
  }

  // across the pond by way of the bale
  function pond(st, p, o, dt) {
    const M = G.mst, out = {}, x = N(p), R = M.raft;
    if (p.onMover === R) { if (x < 195) out.right = true; else { out.right = true; out.jump = !CPU.last[p.id].jump; } return out; }
    if (!p.grounded && x > 187) { out.jump = p.vy < 0; if (x < 193.4) cpuSteer(out, p, 193.5 * T, 6); else out.right = true; return out; }
    if (R.off) return go(st, p, 186.2 - p.id, 25, 8);
    if (x < 186.9) return go(st, p, 187.2, 25, 5);
    out.right = true; if (p.x + p.w > 188 * T - 6 && p.grounded) out.jump = !CPU.last[p.id].jump;
    return out;
  }

  function mill(st, p, o, dt, info) {
    const M = G.mst, Hb = HTD.hub, out = {}, top = q => q.alive && N(q) > 224.6 && feet(q) <= 15 * T + 4, d = G.level.door, low = plate('f', 205), high = plate('f', 228), gon = q => M.gon.includes(q.onMover);
    const ride = () => {
      const m = p.onMover, cx = cpuCx(p);
      if (gon(p)) { const c = m.x + m.w / 2; if (c > Hb.x + 200 && m.y < 15 * T + 2) { out.right = true; if (cx > m.x + m.w - 12) out.jump = !CPU.last[p.id].jump; } else cpuSteer(out, p, c, 5); return out; }
      if (!p.grounded) { out.jump = p.vy < 0; if (cx > Hb.x + 200 && feet(p) < 16 * T) { out.right = true; return out; } let b = null; for (const g of M.gon) if (!b || Math.abs(g.x + 45 - cx) + Math.abs(g.y - feet(p)) < Math.abs(b.x + 45 - cx) + Math.abs(b.y - feet(p))) b = g; if (b) cpuSteer(out, p, b.x + 45, 4); return out; }
      if (Math.abs(cx - Hb.x) > 16) return go(st, p, Hb.x / T, 25, 8);
      if (M.tilt > 0.2) { if (!M.held && cpuFor(st, 'brk', true, dt) > 2) cpuSay(p, 'Stand on the brake!', 2); return out; }
      const u = 0.42; if (M.gon.some(g => { const a = g.a - M.spin * u, gx = Hb.x + Math.cos(a) * Hb.r, gy = Hb.y + Math.sin(a) * Hb.r; return Math.abs(gx - cx) < 24 && gy > HTD.gy - 100 && gy < HTD.gy - 30; })) out.jump = !CPU.last[p.id].jump;
      return out;
    };
    if (top(p) && top(o)) { const dx = d.x + d.w / 2 + (p.id ? 9 : -9); return Math.abs(cpuCx(p) - d.x - d.w / 2) < 25 && cpuBeside(p, o, dx) ? {} : go(st, p, dx / T, 14, 4); }
    if (top(p)) { if (onPl(p, high)) cpuSay(p, 'Your turn! Hop in a basket.', 2.4); return hold(st, p, high); }
    if (gon(p) || top(o)) return ride();
    if (gon(o)) return hold(st, p, low);
    st.rideT = onPl(o, low) ? 2 : (st.rideT || 0) - dt;
    if (!p.grounded && N(p) > 210) return ride();
    if (st.rideT > 0 && !onPl(p, low) || (info.partnerCpu && p.id === 0)) return ride();
    if (cpuFor(st, 'brake', onPl(p, low), dt) > 0.6) cpuSay(p, 'Jump in a basket!', 2.4);
    return hold(st, p, low);
  }

  cpuBrain('holdthedoor', {
    // in the balloon's basket there is nothing to press until it is up
    riding: o => !!G.mst && G.mst.chase === 'wait' && G.mst.basket.on[o.id],
    think(st, p, o, dt, info) {
      if (!p.alive) return {};
      const x = N(p), ox = o.alive ? N(o) : st.ox || x, back = Math.min(x, ox); st.ox = ox;
      if (back < 40.2) return pair(st, p, o, dt, info, { l: 'a', sw: 'A', near: 33, far: 45, wait: 37.6, past: 40.2 });   // (past the gate: it stands in column 39)
      if (back < 64.05) { // the bridge (its far bank begins at 64: whoever falls in comes back at its very edge). Let a fish go by
        const f = x > 52 && x < 63.6 && G.mst.fish.find(f => f.t > -0.45 && f.t < 1.3 && f.x > cpuCx(p) - 6 && f.x - cpuCx(p) < 74 && f.x - cpuCx(p) > 34); if (f && p.grounded) return {};
        return pair(st, p, o, dt, info, { l: 'b', sw: 'X', near: 49, far: 67, wait: 51.3, past: 64.05 });
      }
      if (back < 121 && !(G.mst.chase !== 'wait')) { const b = balloon(st, p, o, dt, info); if (b) return b; }
      if (G.mst.chase !== 'done' && G.mst.chase !== 'float') return lanes(st, p, o, dt, info) || {};
      if (x < 199.2) return pond(st, p, o, dt);
      return mill(st, p, o, dt, info);
    },
  });
})();
