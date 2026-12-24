/* Pip & Bo - Computer partner: 1-3 Your Color, My Color (js/levels/world1/two-colors.js). Its own stones are a path like
   any other (cpuNav knows who a stone holds); the bells are about timing, the guardian about not standing still. */
'use strict';

(() => {
  const N = q => cpuCx(q) / T, feet = q => cpuFeet(q), far = q => N(q) > 107.7;
  const go = (st, p, x, row, tol = 7) => cpuUnjam(st, p, cpuNav(st, p, x * T, row * T, { tol, r0: Math.max(0, Math.floor(Math.min(row, feet(p) / T)) - 6), r1: Math.min(83, Math.ceil(Math.max(row, feet(p) / T)) + 5) }));
  const hop = (p, out) => { if (p.grounded) out.jump = !CPU.last[p.id].jump; else out.jump = p.vy < 0; };

  // the painted stones over the lake: from one to the next, and wait for the other on every pillar
  const WAY = [0, 1].map(id => { const mid = l => l.map(([a, b, y]) => [(a + b + 1) / 2, y]); return [...mid(TC.a[id]), [25 + id * 1.6, 66], ...mid(TC.b[id]), [42 + id * 1.6, 66], ...mid(TC.c[id]), [58 + id * 1.6, 66]]; });
  function lake(st, p, o, dt) {
    const M = G.mst, x = N(p); if (M.bridge !== 'gone' || M.pops.length > 6) { if (M.bridge === 'whole') return go(st, p, 11.2, 66, 4); return go(st, p, 9.8 - p.id, 66, 8); }
    const w = WAY[p.id], cur = w.findIndex(q => Math.abs(q[0] - x) < 1.7 && Math.abs(q[1] * T - feet(p)) < 6), onIsle = p.tileGround && Math.abs(feet(p) - 66 * T) < 4 && (x < 12 || (x > 23.6 && x < 28.4) || (x > 40.6 && x < 45.4));
    if (onIsle && o.alive && x - N(o) > 6) return go(st, p, x < 30 ? 26.4 : 43.4, 66, 12); // (wait for the other)
    const n = onIsle || cur < 0 ? w.find(q => q[0] > x + (onIsle ? 1.6 : 0.4)) : w[cur + 1]; if (!n) return go(st, p, 60 + p.id, 66, 8);
    return go(st, p, n[0], n[1], 5);
  }
  function river(st, p, o) {
    const out = {}, y = p.y + p.h / 2; if (p.inRiver) { let tx = TC.river(p.id, y - 40); for (const r of G.mst.rocks) if (r.y < y + 10 && r.y > y - 190 && Math.abs(r.x - tx) < 34) tx += r.x > tx ? -27 : 27; if (y < 20 * T) tx += 40; cpuSteer(out, p, tx, 5); return out; }
    if (p.grounded && feet(p) <= 66 * T + 3) { if (o.alive && N(o) < 55) return go(st, p, 62 + p.id * 1.4, 66, 8); if (N(p) < 66.6) return go(st, p, 66.9, 66, 7); out.right = true; if (p.x + p.w > 68 * T - 10) out.jump = !CPU.last[p.id].jump; return out; }
    out.jump = p.vy < 0; const tx = feet(p) < 24 * T ? 88 * T : TC.river(p.id, y); cpuSteer(out, p, tx, 5); return out;
  }

  // ---------- the bells
  const hopTo = (p, x) => { const out = {}; if (p.grounded) hop(p, out); else out.jump = p.vy < 0; cpuSteer(out, p, x, 4); return out; };
  function ring(st, p, i, now) { const b = TC.bells[i], out = {}, o = G.players[1 - p.id], spot = o.alive && Math.abs(cpuCx(o) - b.x) < 40 ? 25 : 9; /* (the other stands there: from beside them it reaches the bell as well) */ if (!p.grounded) { out.jump = true; cpuSteer(out, p, b.x, 4); return out; } if (Math.abs(cpuCx(p) - b.x) > spot) return go(st, p, b.x / T, 22, 5); if (now) out.jump = !CPU.last[p.id].jump; return out; }
  function hall1(st, p, o, dt, info) {
    const M = G.mst, mine = p.id ? 'u' : 'o', g = TC.g1, row = G.level.grid[22], own = (q, k) => row[g[k][0]] === (q.id ? 'u' : 'o'), at = q => { if (!q.alive) return -1; const x = cpuCx(q); return g.findIndex(([a, b]) => x > a * T - 8 && x < (b + 1) * T + 8); }, mx = k => (g[k][0] + g[k][1] + 1) / 2 * T;
    const me = far(p), them = o.alive && far(o), settled = M.swapT <= 0;
    // who goes over: the computer rings for a person who is on their way or waits at the edge
    const on = at(p), oOn = at(o); if (me && them) return null;
    let cross; if (me) cross = false; else if (them) cross = true; else if (info.partnerCpu) cross = p.id === 0; else { if (oOn >= 0 && N(o) > 91) st.meet = 'ring'; else if (Math.abs(cpuCx(o) - TC.bells[0].x) < 26 && cpuFor(st, 'atBell', still(o), dt) > 1.2 && !(on >= 0)) st.meet = 'cross'; cross = st.meet === 'cross'; }
    if (!cross) { // ring for the other
      st.aim = 0; const i = me ? 1 : 0, w = o; if (!w.alive) return ring(st, p, i, false); const k = oOn, wx = cpuCx(w), flying = !w.grounded && w.vy > -640 && wx > 90 * T, down = Math.max(0, 22 * T - feet(w)), lands = wx + w.vx * (Math.sqrt(w.vy * w.vy + 2 * PHYS.g * down) - w.vy) / PHYS.g;
      if (N(w) < 91 && w.grounded) { const need = !own(w, 0); if (need && N(w) > 86 && settled && cpuFor(st, 'need', true, dt) > (info.partnerCpu ? 0.35 : 0.9)) { st.need = 0; return ring(st, p, i, true); } if (cpuFor(st, 'say', !need, dt) > 1.5) cpuSay(p, 'Jump when I ring!', 2); return ring(st, p, i, false); }
      cpuFor(st, 'need', false, dt); // in the air past the end of a stone that is theirs: the next one isn't yet
      const nk = g.findIndex(([a]) => a * T > wx - 10); if (flying && nk > 0 && !own(w, nk) && wx > (g[nk - 1][1] + 1) * T - 40 && lands > (g[nk - 1][1] + 1) * T + 9) return ring(st, p, i, settled); return ring(st, p, i, false);
    }
    // go over
    if (N(p) < 90.9 && p.grounded) { st.aim = 0; if (own(p, 0) && settled && (o.grounded || !o.alive)) { if (N(p) < 90) return go(st, p, 90.4, 22, 6); return hopTo(p, mx(0)); } if (cpuFor(st, 'askbell', true, dt) > 2.5) cpuSay(p, 'Ring the bell!', 2); return go(st, p, 90.2, 22, 6); }
    if (!p.grounded) { const nk = st.aim === undefined ? 0 : st.aim, tx = nk > 2 ? 109.2 * T : mx(nk), out = { jump: p.vy < 0 }; cpuSteer(out, p, tx, 5); return out; }
    if (on < 0) return go(st, p, 90, 22, 6);
    st.aim = on + 1; const end = (g[on][1] + 1) * T - 16, out = {}, ready = on === 2 || (settled && o.alive && o.grounded && Math.abs(cpuCx(o) - TC.bells[far(o) ? 1 : 0].x) < 40);
    if (cpuCx(p) < end - 6) { out.right = cpuCx(p) < end - 26 || p.vx < 60; return out; } if (ready && cpuFor(st, 'rdy', true, dt) > 0.12) { cpuFor(st, 'rdy', false, dt); out.right = true; out.jump = !CPU.last[p.id].jump; } return out;
  }
  const still = p => p.grounded && Math.abs(p.vx) < 8;
  function hall2(st, p, o, dt) {
    const M = G.mst, gr = M.great, x = N(p), g = TC.g2, out = {}, left = gr.next - gr.t, mid = k => (g[k][0] + 1) * T, k = g.findIndex(([a]) => Math.abs(cpuCx(p) - (a + 1) * T) < 40), G2 = G.level.grid, me = p.id ? 'u' : 'o';
    if (x > 131.8) return go(st, p, 135 + p.id * 1.4, 22, 8);
    if (!p.grounded) { out.jump = p.vy < 0; cpuSteer(out, p, st.to === undefined ? mid(0) : st.to, 4); return out; }
    const beat = left > 0.3 && left < 0.42; // hop now and it has swapped by the time you land
    if (k < 0) { if (o.alive && !far(o)) return go(st, p, 112, 22, 8); if (x < 114.1 && !(x > 113.4 && cpuBeside(p, o, 114.4 * T))) return go(st, p, 114.4, 22, 5); const y = 21; if (left > 0.3 && left < 0.45 && G2[y][g[0][0]] !== me) { st.to = mid(0); out.jump = true; out.right = true; } return out; }
    if (k === 3) { st.to = 133.4 * T; out.right = true; out.jump = !CPU.last[p.id].jump; return out; }
    cpuSteer(out, p, mid(k) + 9, 5); if (beat) { st.to = mid(k + 1); out.right = true; out.jump = true; } return out;
  }

  // ---------- the guardian
  const giant = (st, p, o, dt, info) => cpuPast(st, p, fight(st, p, o, dt, info), dt);
  function fight(st, p, o, dt, info) {
    const M = G.mst, g = M.g, h = g.hands[p.id], m = h.m, out = {}, cx = cpuCx(p), c = m.x + 54, X = TC.giant, done = g.lit[p.id] > 1, floor = feet(p) > 21 * T;
    if (g.mode === 'sleep') return go(st, p, 139 + p.id * 1.8, 22, 8);
    if (g.mode === 'wake') return go(st, p, X / T + (p.id ? 5 : -5), 22, 10);
    if (g.mode === 'calm' || g.mode === 'lift') {
      const own = g.hands[p.id].m, pm = o.alive && o.onMover === own ? g.hands[1 - p.id].m : own, tx = pm.x + 66; if (p.onMover && p.onMover.kind === 'hand') { // (somebody hops on its head: it makes room beside it)
        const over = o.alive && o.onMover !== p.onMover && Math.abs(cpuCx(o) - cx) < 26 && feet(o) < p.y + 8; if (cpuFor(st, 'room', over, dt) > 0.6) st.room = cpuCx(o) < cx ? 40 : -40; if (g.mode === 'lift' && g.t < 0.1) st.room = 0; cpuSteer(out, p, p.onMover.x + 66 + (st.room || 0), 10); if (g.mode === 'lift' && M.bowOn && p.onMover.y < 6 * T) { out.left = false; out.right = true; if (cx > p.onMover.x + 112) out.jump = !CPU.last[p.id].jump; } return out; }
      if (M.bowOn && feet(p) < 8 * T) { // the rainbow carries both or nobody: wait beside its foot
        const both = M.sl[o.id] || M.landed[o.id] || (o.alive && feet(o) < 8 * T); if (!both && cx > 165.6 * T && p.grounded) { if (cpuFor(st, 'comeup', true, dt) > 1.5) cpuSay(p, 'Come up here, let’s slide!', 2); cpuSeek(out, p, 166.6 * T, 8); return out; }
        out.right = true; if (!p.grounded) out.jump = p.vy < 0; return out;
      }
      if (!p.grounded) { out.jump = p.vy < 0; cpuSteer(out, p, tx, 6); return out; } if (g.t < 1.4) return go(st, p, X / T + (p.id ? 7 : -7), 22, 10); if (Math.abs(cx - tx) < 50) { out.jump = !CPU.last[p.id].jump; return out; } return go(st, p, tx / T, 22, 8);
    }
    if (!floor && !p.onMover && !p.grounded && feet(p) > 14 * T) { out.jump = p.vy < 0; cpuSteer(out, p, h.st === 'rest' || h.st === 'lift' ? c : cx, 6); return out; }
    if (feet(p) < 14.5 * T || p.onMover) { // on the hand or the crown
      if (h.st === 'rest' || h.st === 'lift') { cpuSteer(out, p, c, 6); return out; }
      if (done) { cpuSteer(out, p, X + (p.id ? 300 : -300), 6); return out; }
      const [gx, gy] = MODES.twocolors.gem(p.id, g.lit[p.id]); cpuSteer(out, p, gx, 5); if (p.grounded && Math.abs(cx - gx) < 46) out.jump = !CPU.last[p.id].jump; else if (!p.grounded) out.jump = p.vy < 0; return out;
    }
    if (h.st !== 'hover' && h.st !== 'slam') st.dodge = 0;
    // hop over the shock waves
    for (const w of g.waves) { const d = (cx - w.x) * w.d; if (d > -4 && d < 46 && p.grounded) { out.jump = !CPU.last[p.id].jump; return out; } } if (!p.grounded) out.jump = p.vy < 0;
    if (done) { const tx = X + (p.id ? 235 : -235); cpuSteer(out, p, tx, 20); return out; }
    if (h.st === 'hover' || h.st === 'slam') { if (!st.dodge) { const d = cx > c ? 1 : -1, wall = d > 0 ? 159.2 * T : 135 * T; st.dodge = (wall - cx) * d < 70 ? -d : d; } const dir = st.dodge; /* (made up once: the hand trembles) */ if (Math.abs(cx - c) < 88) { if (dir > 0) out.right = true; else out.left = true; } return out; }
    if (h.st === 'rest') { const side = cx < c ? -1 : 1; if (Math.abs(cx - c) < 74) { if (p.grounded) out.jump = !CPU.last[p.id].jump; } cpuSteer(out, p, c, 6); return out; }
    if (h.st === 'aim') { const tx = X + (p.id ? 190 : -190); cpuSteer(out, p, tx, 10); return out; }
    cpuSteer(out, p, X + (p.id ? 190 : -190), 14); return out;
  }

  cpuBrain('twocolors', {
    noIdleStop: true,   // (whoever holds a button, rides a basket or waits at a bell has nothing to press: they are not away)
    calm: true,
    think(st, p, o, dt, info) {
      if (!p.alive) return {};
      const M = G.mst, x = N(p), out = {}; if (M.end) return out;
      const s = M.sl[p.id]; if (s) { const q = Pickups.list.find(q => !q.by && q.only === p.id && q.x > s.x + 20 && q.x < s.x + 150 && q.y < TC.bowY(q.x) - 40); if (s.h > 0) out.jump = s.hv > 0; else if ((q && q.x - s.x < 118) || M.naps.some(n => !n.hit[p.id] && n.x > s.x && n.x - s.x < 70 + (n.i & 1) * 20)) out.jump = true; return out; }
      if (M.landed[p.id]) { if (x < 306) out.right = true; return out; }
      if (x > 134 && x < 172) return giant(st, p, o, dt, info);
      if (x < 56 && feet(p) > 40 * T) return lake(st, p, o, dt);
      if (x < 84 || feet(p) > 40 * T) return river(st, p, o);
      if (!far(p) || (o.alive && !far(o) && N(o) > 84 && N(p) < 114)) { const r = hall1(st, p, o, dt, info); if (r) return r; }
      if (o.alive && !far(o)) return go(st, p, TC.bells[1].x / T, 22, 6);
      return hall2(st, p, o, dt);
    },
  });
})();
