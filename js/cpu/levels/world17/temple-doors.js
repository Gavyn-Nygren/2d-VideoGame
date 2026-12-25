/* Pip & Bo - Computer partner: 17-1 Temple Doors (js/levels/world17/temple-doors.js). It offers to hold the stones; a
   person who is already holding one gets the computer to go instead. It stands still when an idol looks. */
'use strict';

(() => {
  const N = q => cpuCx(q) / T, feet = q => cpuFeet(q), tap = p => !CPU.last[p.id].jump;
  const plate = (l, x) => G.level.plates.find(p => p.letter === l && p.x === x);
  const onPl = (q, pl) => q.alive && rectHit(q, pl.x * T + 3, pl.y * T + 18, T - 6, 12);
  const standRow = (c, near) => { let b = null; for (let r = 8; r < 42; r++) { const ch = tile(c, r + 1); if ('#%='.includes(ch) && !'#%'.includes(tile(c, r)) && (b === null || Math.abs(r - near) < Math.abs(b - near))) b = r; } return b; };
  function go(st, p, x, row, tol = 5) {
    const at = N(p), near = Math.round(feet(p) / T) - 1; let w = st.way;
    if (Math.abs(x - at) <= 13) { st.way = null; return cpuNav(st, p, x * T, (row + 1) * T, { tol }); }
    const d = Math.sign(x - at);
    if (!w || w.d !== d || (w.x - at) * d < 1.5 || Math.abs(w.x - at) > 13) { w = null; for (let k = 11; k > 1 && !w; k--) { const q = Math.floor(at + d * k), r = standRow(q, near); if (r !== null && Math.abs(r - near) < 5) w = { x: q + 0.5, r, d }; } st.way = w || (w = { x, r: row, d }); }
    return cpuNav(st, p, w.x * T, (w.r + 1) * T, { tol });
  }
  const hold = (st, p, pl) => go(st, p, pl.x + 0.5, pl.y, 4);
  // Who goes and who holds the stone pl? The computer offers to hold it. A person who is already there gets the computer to
  // go instead, and so does one who comes and stays on the same stone. Once decided it doesn't change its mind at every step.
  function goes(st, p, o, pl, dt, info) {
    if (info.partnerCpu) return p.id === 0;
    const on = q => q.alive && Math.abs(cpuCx(q) - (pl.x + 0.5) * T) < 34 && feet(q) > pl.y * T - 34, me = on(p), them = on(o); if (st.gk !== pl) { st.gk = pl; st.goes = false; }
    if (cpuFor(st, 'both', me && them, dt) > (p.x > o.x ? 1.2 : 2.2) && !st.goes) { st.goes = true; cpuSay(p, 'You hold it, I’ll go!', 2); }
    if (cpuFor(st, 'they', them && !me, dt) > 0.15) st.goes = true; else if (cpuFor(st, 'none', !them, dt) > 1.2) st.goes = false; return st.goes;
  }
  // one holds on this side while the other goes through, then the same from the far side
  function pair(st, p, o, dt, info, k) {
    const L = G.level, row = k.row || 23, past = q => N(q) > k.past, me = past(p), them = !o.alive || past(o), near = plate(k.l, k.near), far = plate(k.l, k.far), open = L.sw[k.sw].on;
    if (me && !them) { if (cpuFor(st, 'far' + k.l, onPl(p, far), dt) > 0.4) cpuSay(p, 'Come on through!', 1.6); return hold(st, p, far); }
    if (!me && them) { if (open) return go(st, p, k.past + 1.2, row, 8); if (cpuFor(st, 'ask', true, dt) > 2.5) cpuSay(p, 'Stand on the stone!', 2); return go(st, p, k.wait, row, 6); }
    cpuFor(st, 'ask', false, dt);
    if (goes(st, p, o, near, dt, info)) return open ? go(st, p, k.past + 1.2, row, 8) : go(st, p, k.wait, row, 6);
    if (cpuFor(st, 'near' + k.l, onPl(p, near), dt) > 0.7) cpuSay(p, 'Go! I’ll hold it.', 2);
    return hold(st, p, near);
  }
  // the other one stands right in front: over their head
  const inWay = (p, d) => { const o = other(p), gap = d > 0 ? o.x - p.x - p.w : p.x - o.x - o.w; return o.alive && gap > -4 && gap < 9 && Math.abs(o.y + o.h - p.y - p.h) < 24; };
  // over a row of movers (lily pads, slabs) from one shore (x0) to the other (x1): run, jump at each edge, land in the middle
  function hops(st, p, list, x0, x1, row, wait) {
    const out = {}, cx = cpuCx(p), m = p.onMover, on = m && list.includes(m), next = list.find(q => q.x + q.w / 2 > cx + 30), aim = next ? next.x + next.w / 2 : x1 * T + 24;
    if (p.grounded && tap(p)) st.aim = aim;
    if (!p.grounded) { const to = st.aim || aim; out.jump = p.vy < 0; out.right = cx < to - 6; out.left = cx > to + 16; return out; }
    if (!on && cx < x0 * T - 80) { st.aim = (x0 - 1.4) * T; return go(st, p, x0 - 1.4, row, 8); }
    const edge = on ? m.x + m.w : x0 * T; if (wait && !on) { cpuSteer(out, p, x0 * T - 44, 6); return out; }
    out.right = true; if (p.x + p.w > edge - 9) out.jump = tap(p); else if (inWay(p, 1)) { st.aim = cpuCx(other(p)) + 40; out.jump = tap(p); } return out;
  }
  // run for it: over blocks and holes
  function run(p, stop = 1e9) {
    const out = { right: cpuCx(p) < stop - 4, left: cpuCx(p) > stop + 8 }; if (!p.grounded) { out.jump = p.vy < 0; return out; }
    if (!out.right) return out; const row = Math.round(feet(p) / T) - 1, a = Math.floor((p.x + p.w + 18) / T); if ('#%'.includes(tile(a, row)) || inWay(p, 1)) out.jump = tap(p); return out;
  }

  // an idol that looks (or is about to): stand still
  const watched = p => { const x = N(p), q = G.mst.idol.find(q => x > q.a - 0.4 && x < q.b + 0.4 && feet(p) > 15 * T && feet(p) < 25 * T); return q && q.t > 2.02 && q.t < 3.62 ? q : null; };
  const jumpy = p => { const x = N(p), q = G.mst.idol.find(q => x > q.a - 1 && x < q.b + 0.4); return q && q.t > 1.35; };

  function eyes(st, p, o, dt, info, back) {
    if (watched(p)) { if (p.grounded) { cpuSay(p, 'Freeze!', 1); return {}; } }
    const L = G.level; let out;
    if (back <= 65.3) out = N(p) < 48 && N(o) < 48 && back < 38 ? null : pair(st, p, o, dt, info, { l: 'b', sw: 'B', near: 60, far: 67, wait: 62.6, past: 65.3 });
    else if (back <= 85.2) {
      const lo = plate('c', 72), hi = plate('c', 79), all = L.sw.C.on, me = N(p) > 85.2;
      if (me) out = hold(st, p, plate('j', 87));
      else if (all) out = go(st, p, 89, 23, 8);
      else if (N(o) > 85.2) out = go(st, p, 82.6, 23, 6);
      else { const up = onPl(o, hi) ? false : onPl(o, lo) ? true : st.up === undefined ? p.id === 0 : st.up; st.up = up; if (cpuFor(st, 'c', onPl(p, up ? hi : lo), dt) > 1) cpuSay(p, up ? 'You take the low one!' : 'You take the high one!', 2); out = hold(st, p, up ? hi : lo); }
    } else out = go(st, p, N(o) > 98.4 ? 99 : 101, 23, 8);   // (the first one goes on far enough to leave room)
    return out && out.jump && jumpy(p) && p.grounded ? {} : out;   // (it would still be in the air when the idol looks)
  }

  function slabs(st, p, o, dt, info, back) {
    const M = G.mst, i = back < 117 ? 0 : 1, near = plate('d', [100, 119][i]), far = plate('d', [119, 139][i]), x0 = [102, 122][i], x1 = [117, 138][i], over = q => q.alive && N(q) > x1 && feet(q) < 24.5 * T, list = M.slab.slice(i * 3, i * 3 + 3), me = over(p), them = over(o);
    if (me && !them) { if (onPl(p, far)) cpuSay(p, 'It’s still. Come over!', 2); return hold(st, p, far); }
    const b = M.blade && M.blade[i], calm = M.held || (b && b.a < -0.55 && b.v < 0);
    if (them || goes(st, p, o, near, dt, info) || p.onMover || (!p.grounded && N(p) > x0 + 0.2)) {   // (in the air between two slabs it goes on, too)
      if (p.grounded && !p.onMover && !calm && N(p) > x0 - 3) { st.cw = (st.cw || 0) + dt; if (st.cw < 6) return hops(st, p, list, x0, x1, 23, true); } else st.cw = 0;
      return hops(st, p, list, x0, x1, 23);
    }
    if (onPl(p, near)) cpuSay(p, 'Go! I’ll hold it still.', 2.4);
    return hold(st, p, near);
  }

  function well(st, p, o, dt, info) {
    const M = G.mst, L = G.level, out = {}, f = feet(p), cx = cpuCx(p);
    if (M.trap === 'set' || M.trap === 'grab') return go(st, p, p.id ? 151.4 : 148.8, 23, 6);
    if (M.trap === 'fall') return out;
    if (M.trap === 'disc') { if (f > 24 * T + 6 || M.disc.off) return f > 24 * T + 6 ? up(st, p, 27, 24, -1) : out; cpuSteer(out, p, (p.id ? 151.2 : 149) * T, 6); if (cpuFor(st, 'dsc', M.disc.on[p.id] && !M.disc.on[o.id], dt) > 2) cpuSay(p, 'Hop on!', 2); return out; }
    if (M.trap === 'geyser') { if (M.up || f <= 16 * T + 2) { out.right = true; if (p.onMover && cx > 152 * T) out.jump = tap(p); } return out; }
    // climbing
    const L0 = st.lv || (st.lv = [0, 0]), lev = q => { const n = feet(q) > 36 * T + 3 ? 0 : feet(q) > 30 * T + 3 ? 1 : feet(q) > 24 * T + 3 ? 2 : 3; if (q.grounded || n < L0[q.id]) L0[q.id] = n; return L0[q.id]; }, me = lev(p), them = o.alive ? lev(o) : me;
    if (me === 3) { cpuSteer(out, p, 144.6 * T, 8); return out; }
    const K = [{ l: 'h', sw: 'I', r: 36, pk: 39 }, { l: 'i', sw: 'K', r: 30, pk: 33 }], k = K[Math.min(1, me)], low = k.l === 'h' ? plate('h', 145) : plate('i', 145);
    // the hatch under them is still open: wait on this side of it
    if (me && f <= K[me - 1].r * T + 4 && L.sw[K[me - 1].sw].on && them >= me) { cpuSteer(out, p, (cx > 150 * T ? 152.7 : 147.1) * T, 5); return out; }
    if (me === 2 && them > 1) return up(st, p, 27, 24, -1);
    if (them > me) return L.sw[k.sw].on || feet(p) > k.pk * T + 4 ? up(st, p, k.pk, k.r, 1, L.sw[k.sw].on) : cpuFor(st, 'shut', true, dt) > 2.4 ? (cpuSay(p, 'Hold the hatch!', 2), out) : out;
    if (me === 2 || them < me) { const j = K[me - 1], hi = plate(j.l, 154); if (onPl(p, hi)) cpuSay(p, 'Quick, up you come!', 2); return hold(st, p, hi); }
    if (goes(st, p, o, low, dt, info)) return up(st, p, k.pk, k.r, 1, L.sw[k.sw].on);
    if (onPl(p, low)) cpuSay(p, 'Climb! I’ve got the hatch.', 2.4); return hold(st, p, low);
  }
  // up onto the plank, then up beside the edge of the hole and over it (side: 1 right, -1 left)
  function up(st, p, pk, top, side, open = true) {
    const out = {}, o = other(p), f = feet(p), mate = o.alive && p.grounded && Math.abs(feet(o) - f) < 30 && Math.abs(cpuCx(o) - cpuCx(p)) < 46, second = mate && (cpuCx(o) - cpuCx(p)) * side > 0, x = (side > 0 ? 151.55 : 148.45) * T - (second ? side * 44 : 0);   // (one after the other at the edge)
    if (f <= top * T + 3) { out[side > 0 ? 'right' : 'left'] = true; return out; }
    if (f > pk * T + 4) { if (p.grounded) { cpuSteer(out, p, 150 * T, 14); if (Math.abs(cpuCx(p) - 150 * T) < 36) out.jump = tap(p); } else { out.jump = p.vy < 0; cpuSteer(out, p, 150 * T, 10); } return out; }
    if (p.grounded) { cpuSteer(out, p, x, 4); if (Math.abs(cpuCx(p) - x) < (mate ? 16 : 7) && open && !second) out.jump = tap(p); return out; }
    out.jump = p.vy < 0; if (f < (top + 1) * T + 16) out[side > 0 ? 'right' : 'left'] = true; else cpuSteer(out, p, x, 4); return out;   // (not before its head is through the hole)
  }

  function roof(st, p, o, dt, info) {
    const M = G.mst, L = G.level, x = N(p), k = M.k;
    if (M.chase === 'gold') { const d = L.door; return go(st, p, (d.x + d.w / 2 + (p.id ? 9 : -9)) / T, 15, 4); }
    if (M.chase === 'caught') return {};
    if (k === 0) {
      if (L.sw.S.on || x > 180) return run(p, 183 * T);
      const lo = plate('e', 177), hi = plate('e', 174), top = info.partnerCpu ? p.id === 0 : onPl(o, hi) ? false : onPl(o, lo) ? true : st.top === undefined ? p.id === 0 : st.top; st.top = top;
      if (x < 171.4) return run(p, 172 * T); if (onPl(p, top ? hi : lo)) cpuSay(p, top ? 'The low stone! Quick!' : 'Get the high one!', 2); return top && feet(p) > 13 * T + 3 ? climbTo(st, p, 174.5) : hold(st, p, top ? hi : lo);
    }
    if (k === 1) { if (x > 194.6 && N(o) > 194.6) return run(p, 202.4 * T); return pair(st, p, o, dt, info, { l: 'f', sw: 'W', near: 183, far: 196, wait: 185.2, past: 194.6, row: 15 }); }
    if (k === 2) { if (x < 203.4 && N(o) < 200) return run(p, 202.4 * T); const out = run(p, 217.5 * T), a = Math.floor((p.x + p.w + 6) / T); if (p.grounded && a >= 204 && a < 215 && tile(a, 16) === '.') out.jump = tap(p); return out; }
    const a = plate('g', 222), b = plate('g', 229), mine = info.partnerCpu ? (p.id ? b : a) : onPl(o, a) ? b : onPl(o, b) ? a : st.g || (x > N(o) ? b : a); st.g = mine; if (onPl(p, mine)) cpuSay(p, 'Stand on the other sun!', 2); return hold(st, p, mine);
  }
  function climbTo(st, p, x) { const out = {}; if (!p.grounded) { out.jump = p.vy < 0; cpuSteer(out, p, x * T, 6); return out; } cpuSteer(out, p, x * T, 6); if (Math.abs(cpuCx(p) - x * T) < 14) out.jump = tap(p); return out; }

  // it lets go to stop, as a person does. Pushing back stops it no sooner and turns its face round for a moment every time
  const letGo = (p, out) => { if (p.grounded && !p.onMover) { if (out.left && p.vx > 30) out.left = false; if (out.right && p.vx < -30) out.right = false; } return out; };
  cpuBrain('temple', {
    think(st, p, o, dt, info) { return p.alive ? letGo(p, this.play(st, p, o, dt, info) || {}) : {}; },
    play(st, p, o, dt, info) {
      const M = G.mst, x = N(p), ox = o.alive ? N(o) : st.ox || x, back = Math.min(x, ox); st.ox = ox;
      if (M.chase !== 'sleep') { if (x < 153.4) return { right: true, jump: p.onMover && x > 152 ? tap(p) : p.vy < 0 }; return roof(st, p, o, dt, info) || {}; }
      if (M.trap !== 'set') return well(st, p, o, dt, info);
      if (x < 16.3) return hops(st, p, M.lily, 9, 16, 23);
      if (back <= 37.3) return x > 37.3 && ox < 16 ? hold(st, p, plate('a', 42)) : pair(st, p, o, dt, info, { l: 'a', sw: 'A', near: 29, far: 42, wait: 35, past: 37.3 });
      if (back <= 98.4) return eyes(st, p, o, dt, info, back) || go(st, p, 52, 23, 8);
      if (back <= 138) return slabs(st, p, o, dt, info, back);
      return well(st, p, o, dt, info);
    },
  });
})();
