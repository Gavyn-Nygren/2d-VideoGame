/* Pip & Bo - Computer partner: 2-1 Brick by Brick (js/levels/world2/brick-by-brick.js).
   As the crane driver it tries every way to drop the piece on the hook, works out how far the builder could then get
   (reach) and drops the best one, never on the builder's head. As the builder it walks and jumps along that same way. */
'use strict';

(() => {
  const N = q => cpuCx(q) / T, M = () => MODES.brickyard;
  // the top solid row of each column a..b around a height, with extra cells added
  function tops(a, b, extra) {
    const H = []; for (let x = a; x <= b; x++) { let y = 2; while (y < 27 && !M().solid(x, y)) y++; if (extra) for (const [ex, ey] of extra) if (ex === x) y = Math.min(y, ey); H.push(pitAt(x) && y >= BY.g + 2 ? 99 : y); } return H;
  }
  const pitAt = x => BY.pits.some(([a, b]) => x >= a && x <= b);
  // every column that can be reached on foot from column s, by the easiest jumps: { x: how it is reached }
  function reach(H, a, s) {
    const n = H.length, from = new Array(n).fill(-1), seen = new Array(n).fill(false), done = new Array(n).fill(false), cost = new Array(n).fill(1e9); if (H[s - a] === 99 || H[s - a] === undefined) return { seen, from }; seen[s - a] = true; cost[s - a] = 0;
    while (true) { let i = -1; for (let k = 0; k < n; k++) if (seen[k] && !done[k] && (i < 0 || cost[k] < cost[i])) i = k; if (i < 0) break; done[i] = true; const h = H[i];
      for (let d = -5; d <= 5; d++) { const j = i + d; if (!d || j < 0 || j >= n || done[j] || H[j] === 99) continue; const up = h - H[j]; if (up > 3 || Math.abs(d) > (up > 2 ? 3 : up > 0 ? 4 : 5)) continue; let ok = true; const top = Math.max(h - 3, Math.min(h, H[j]) - (up > 0 ? 1 : 3)); for (let k = Math.min(i, j) + 1; k < Math.max(i, j); k++) if (H[k] < top) ok = false; if (!ok) continue;
        const D = Math.abs(d), c = cost[i] + 1 + Math.max(0, D - 3) * 1.6 + (D === 1 && up < 0 && H[j + d] === 99 ? 1.5 : 0); if (c >= cost[j]) continue; seen[j] = true; from[j] = i; cost[j] = c; } }
    return { seen, from };
  }
  const sec = () => { const M0 = G.mst, x = N(M().run); if (M0.part === 5) { const p = BY.pits.slice(2).find(q => x < q[1] + 1.2); return p ? [Math.max(190, Math.min(p[0] - 9, Math.floor(x) - 3)), p[1] + 4, p[1] + 1] : null; } if (x < 36.4) return [16, 40, 36]; if (x < 61.4) return [36, 65, 61]; if (x < 80) return [61, 84, 80]; return null; };

  // the crane: look at every drop, keep the best
  function plan(st) {
    const M0 = G.mst, q = M0.piece, S = sec(), r = M().run; if (!q || !S) return null; const [a, b, goal] = S, s = clamp(Math.floor(r.alive ? N(r) : (G.safe[0] || r).x / T + 0.4), a, b);
    const score = extra => { let H = tops(a, b, extra), s0 = s; while (s0 > a && H[s0 - a] === 99) s0--; const R = reach(H, a, s0); let best = -1e9; for (let i = 0; i < H.length; i++) if (R.seen[i]) { const x = a + i; const v = goal === 80 ? (x >= 80 && H[i] <= BY.wall.row ? 500 : (BY.g - H[i]) * 22 - Math.abs(76 - x) * (H[i] < BY.g ? 1.2 : 0)) : Math.min(x, goal) * 12; best = Math.max(best, v); } return best; };
    const base = score(null); let cells = q.cells, best = null; for (let turn = 0; turn < 4; turn++) {
      const xs = cells.map(c => c[0]), lo = Math.min(...xs), hi = Math.max(...xs); for (let x = a - lo; x <= Math.min(b, goal === 80 ? 79 : goal + 0) - hi; x++) {
        const top = Math.round((M0.cab.y + 62) / T); if (!M().fits(cells, x, top)) continue; const row = M().land(cells, x, top), ex = cells.map(([p, k]) => [x + p, row + k]), x0 = x + lo, x1 = x + hi; const over = r.alive && x1 + 1 >= N(r) - 0.6 && x0 <= N(r) + 0.6;
        const H = Math.min(...ex.map(e => e[1])); let v = score(ex) - base; if (over) v -= 25; let holes = 0; for (const [hx, hy] of ex) for (let k = hy + 1; k < 27 && !M().solid(hx, k); k++) if (!ex.some(e => e[0] === hx && e[1] === k)) holes++; v -= holes * (goal === 80 ? 14 : 2); if (goal !== 80 && !ex.some(e => pitAt(e[0]))) v -= 60; v -= Math.max(0, BY.g - 1 - H) * (goal === 80 ? 0 : 7); if (goal === 80) { v -= Math.max(0, 70 - x0) * 6; v += ex.reduce((n, e) => n + e[1], 0) * 0.6 + x0 * 0.4; } v -= Math.abs(x + 1 - M0.cab.x / T) * 0.25 + turn * 0.4;
        if (!best || v > best.v) best = { v, turn, x, row, base };
      }
      if (q.kind === 'O') break; cells = M().turned(cells, q.n);
    }
    return best;
  }
  function crane(st, p, dt) {
    const M0 = G.mst, c = M0.cab, r = M().run, out = {}, tap = k => { if (!CPU.last[p.id][k]) out[k] = true; }, drive = (x, tol = 7) => { const d = x - c.x, stop = c.v * Math.abs(c.v) / 2600; if (Math.abs(d) < tol && Math.abs(c.v) < 40) return true; if (d - stop > tol * 0.5) out.right = true; else if (d - stop < -tol * 0.5) out.left = true; return false; };
    if (!c.in) { cpuSteer(out, p, c.x, 8); return out; } if (c.up < 1) return out;
    if (M0.zone === 'blocks') {
      const q = M0.piece; if (!q || q.a < 1) { st.pl = null; if (sec()) drive(clamp(cpuCx(r) + 5 * T, 0, 1e5), 60); return out; }
      if (M0.part === 3) return shelter(st, p, out, drive, tap, dt);
      if (M0.part === 5 && M0.dig.stun <= 0 && N(r) * T - M0.dig.x < 330 && M0.dig.mode === 'chase') { const x = M0.dig.x + 60 + M0.dig.v * 0.7; if (drive(x, 40)) tap('down'); return out; } // too close: a brick on its head
      if (!sec()) { drive(cpuCx(r) + 5 * T, 40); return out; }
      if (!st.pl || (st.plT -= dt) < 0) { st.pl = plan(st); st.pl2 = st.pl ? st.pl.turn : 0; st.plT = 0.7; if (st.pl) st.look = M0.part === 5 ? 0 : 0.12; } const w = st.pl; if (!w) return out;
      const useful = w.v > 1 || w.base < 0; if (st.pl2 > 0) { if (!CPU.last[p.id].jump) { out.jump = true; st.pl2--; } } const xs = q.cells.map(k => k[0]); let cells = q.cells; const lo = w.turn && st.pl2 > 0 ? 0 : Math.min(...xs), hi = Math.max(...xs), tx = (w.x + (lo + hi + 1) / 2) * T;
      if (drive(tx, 9) && st.pl2 <= 0 && !out.jump) { st.look -= dt; if (st.look <= 0 && useful && M().colOf(M0) === w.x) { const rx = N(r); if (!r.alive || !cells.some(([a]) => Math.abs(w.x + a + 0.5 - rx) < 1.1)) { tap('down'); st.pl = null; } else if (cpuFor(st, 'inway', true, dt) > 1) { cpuSay(p, 'Step back a bit!', 2); cpuFor(st, 'inway', false, dt); } } } return out;
    }
    if (M0.zone === 'bucket') return bucket(st, p, out, dt);
    const R = M0.roof, H = (BY.hall[0] + BY.hall[1] + 1) / 2 * T; if (!R.on) { drive(R.m.x + 80, 5); return out; } if (!R.m.on[0] && R.y > BY.gy - 100) return out; const up = BY.hall[2] * T - 89 - 34; if (Math.abs(c.x - H) > 14) { if (R.y > up) out.jump = true; if (R.y < up + 30 || c.x < H - 300) drive(H, 8); } else { drive(H, 6); if (Math.abs(c.v) < 30) out.down = true; } return out;
  }
  // a stack in the middle of the ball's road, dropped while the ball is away to the right
  function shelter(st, p, out, drive, tap, dt) {
    const M0 = G.mst, q = M0.piece, r = M().run, b = M0.balls.find(b => cpuCx(r) < b.x0 + 5.6 * T); if (!b) { drive(cpuCx(r) + 4 * T, 40); return out; } const c0 = Math.floor(b.x0 / T); let h = 0; for (let y = BY.g - 1; y > 8 && (M0.cell[M().key(c0, y)] || M0.cell[M().key(c0 - 1, y)]); y--) h++;
    const xs = q.cells.map(c => c[0]), ys = q.cells.map(c => c[1]), w = Math.max(...xs) - Math.min(...xs) + 1; if (w > 2 && !CPU.last[p.id].jump && q.spin <= 0) { out.jump = true; return out; }
    if (drive(b.x0 - (w === 1 ? 15 : 0) + (w === 1 ? 0 : 0), 8) && h < 2 && Math.abs(cpuCx(r) - b.x0) > 60) { const f = (b.ph % 6.2832 + 6.2832) % 6.2832; if (f > 0.25 && f < Math.PI - 0.72 * BY.ballW) tap('down'); } return out;
  }
  function bucket(st, p, out, dt) {
    const M0 = G.mst, B = M0.bucket, r = M().run, c = M0.cab, on = B.m.on[0], x = N(r), to = (tx, ty, first) => { const dy = ty - B.y, dx = tx - c.x, sx = c.v * Math.abs(c.v) / 2800; if (dy < -7) out.jump = true; else if (dy > 7) out.down = true; if (!first || Math.abs(dy) < 14) { if (dx - sx > 6) out.right = true; else if (dx - sx < -6) out.left = true; } return Math.abs(dx) < 12 && Math.abs(dy) < 12; };
    if (!B.on) return out; const low = BY.gy - 13, over = BY.towers[0][2] * T - 30, py = BY.plinth[2] * T;
    if (!on && x < 172 && c.x > 170 * T) { to(164.9 * T, BY.towers[1][2] * T - 34, true); return out; }      // it was left behind: back over the towers
    if (!on && x < 158 && c.x > 156.4 * T) { to(152.9 * T, over, true); return out; }
    if (x < 151.2 && !on) { to(152.9 * T, low); return out; }                                      // wait at the edge
    if (x < 166.7 && !(M0.gate >= 1 && c.x > 163 * T)) { if (c.x < 155 * T && B.y > over + 6) { to(153 * T, over, true); return out; } if (c.x < 163.8 * T) { to(164.6 * T, over, true); return out; } to(164.9 * T, py - 6); return out; }
    if (!M0.pressed || M0.gate < 1 || !on && x < 172) { to(164.9 * T, py - 6); return out; }
    if (x < 191) { const o2 = BY.towers[1][2] * T - 34; if (c.x < 178 * T) { to(c.x < 168 * T && B.y > o2 + 8 ? 164.9 * T : 179 * T, o2, true); return out; } to(188.9 * T, low, false); if (B.y < low - 40 && c.x > 185 * T) out.right = out.left = false; } return out;
  }

  // ---------- the builder
  function walk(st, p, x, tol = 8) { const out = {}; cpuSteer(out, p, x, tol); if (!p.grounded) out.jump = p.vy < 0; return out; }
  // step to the next column of the way
  // the longest jump: a few steps back, then off the very edge at full speed
  function leap(st, p, dt) {
    const L = st.leap, cx = cpuCx(p), room = (L.edge - cx) * L.d, v = p.vx * L.d, out = {}; if ((L.t -= dt) < 0 || p.grounded && Math.abs(cpuFeet(p) - L.y) > 8) { st.leap = null; return out; }
    if (!p.grounded) { st.aim = L.tx; st.leap = null; return { jump: p.vy < 0, [L.d > 0 ? 'right' : 'left']: true }; }
    if (!L.run) { if ((cx - L.back) * L.d <= 4) L.run = true; else { out[L.d > 0 ? 'left' : 'right'] = true; return out; } }
    out[L.d > 0 ? 'right' : 'left'] = true; if (room < (v > 185 ? 3 : -5)) out.jump = !CPU.last[p.id].jump; return out;
  }
  function hopTo(st, p, a, H, i, j, dt) {
    const out = {}, cx = cpuCx(p), tx = (a + j + 0.5) * T, up = H[i] - H[j], d = Math.sign(j - i), far = Math.abs(j - i); if (!p.grounded) { out.jump = p.vy < 0; const close = up > 0 && cpuFeet(p) > H[j] * T - 2 && Math.abs(tx - cx) < T; cpuSteer(out, p, close ? cx - d * 3 : tx, 4); return out; }
    if (far === 1 && up <= 0) { cpuSteer(out, p, tx, 4); return out; }
    // run up to the edge of this stone, then jump
    let e = i; while (H[e + d] === H[i]) e += d; const edge = (a + e + (d > 0 ? 1 : 0)) * T, room = (edge - cx) * d;
    if (far > 4 && H[e + d] > H[i] && Math.abs(e - i) < 2) { let k = i; while (H[k - d] === H[i] && Math.abs(e - k) < 2) k -= d; st.leap = { edge, d, tx, y: H[i] * T, back: edge - d * Math.max(6, (edge - (a + k + (d > 0 ? 0 : 1)) * T) * d - 14), t: 2.4 }; return leap(st, p, dt); }
    if (up > 0 && far === 1 ? room < 26 : room < 16 || far <= 2 && room < 22) { out.jump = !CPU.last[p.id].jump; } if (d > 0) out.right = true; else out.left = true; return out;
  }
  function builder(st, p, o, dt) {
    const M0 = G.mst, x = N(p), S = sec(), c = M0.cab; if (M0.zone === 'bucket') return rider(st, p); if (M0.zone === 'roof') { const m = M0.roof.m; if (M0.roof.done) return {}; if (m.on[0]) return walk(st, p, m.x + 80, 16); if (cpuFeet(p) < BY.gy - 60) return walk(st, p, m.x + 80); if (Math.abs(cpuCx(p) - m.x + 26) > 10 && p.grounded) return walk(st, p, m.x - 26, 7); const out = walk(st, p, m.x + 60, 4); if (p.grounded) out.jump = !CPU.last[p.id].jump; return out; }
    // under a falling piece, or where one is about to come down
    const over = M0.fall.some(f => f.cells.some(([a]) => Math.abs((f.x + a + 0.5) * T - cpuCx(p)) < 30)); if (over && p.grounded) st.dodge = 0.3; if (st.dodge > 0) { st.dodge -= dt; const f = M0.fall[0]; const d = f ? Math.sign(cpuCx(p) - (f.x + 1) * T) || -1 : -1, out = {}; if (!pitAt(Math.floor(x + d * 1.4))) out[d > 0 ? 'right' : 'left'] = true; return out; }
    const gq = M0.piece; if (gq && gq.fit && p.grounded && cpuFor(st, 'under', gq.cells.some(([a, b]) => Math.abs((gq.x + a + 0.5) * T - cpuCx(p)) < 34 && gq.row + b < cpuFeet(p) / T + 1), dt) > 0.35 && S && S[2] === 80) st.off = 0.9; if (st.off > 0) { st.off -= dt; if (pitAt(Math.floor(x - 1.6))) st.off = 0; const out = st.off ? { left: true } : { right: true }; if (!p.grounded) out.jump = p.vy < 0; return out; }
    const nib = M0.nibs.find(n => Math.abs(n.x - cpuCx(p)) < 200 && cpuFeet(p) > BY.gy - 4); if (nib) { const d = nib.x - cpuCx(p), out = {}; if (!p.grounded) { out.jump = p.vy < 0; cpuSteer(out, p, nib.x + 14, 4); return out; } if (Math.abs(d) < 86 && Math.abs(d) > 30) out.jump = !CPU.last[p.id].jump; if (d > 0) out.right = true; else out.left = true; if (Math.abs(d) < 34) out.down = true; return out; }
    if (M0.part === 3 || (x > 96 && x < 142)) return balls(st, p, o, dt);
    if (st.leap) return leap(st, p, dt);
    if (!S) { const out = {}; out.right = true; if (!p.grounded) out.jump = p.vy < 0; else { const q = Math.floor(x + 0.9), row = Math.floor(cpuFeet(p) / T) - 1; if (M().solid(q, row)) out.jump = !CPU.last[p.id].jump; } return out; }
    const [a, b, goal] = S, H = tops(a, b); let s = clamp(Math.floor(x), a, b); for (const e of [-9, 9]) { const q = Math.floor((cpuCx(p) + e) / T); if (p.grounded && Math.abs(H[s - a] * T - cpuFeet(p)) > 8 && Math.abs((H[q - a] || 0) * T - cpuFeet(p)) < 8) s = q; } if (p.grounded && cpuFeet(p) > H[s - a] * T + 8) { st.cave = 0.6; } if (st.cave > 0) { st.cave -= dt; const out = {}; out.left = true; if (!p.grounded) out.jump = p.vy < 0; else if (M().solid(Math.floor(x - 0.8), Math.floor(cpuFeet(p) / T) - 1)) { out.down = true; if (cpuFor(st, 'cv', true, dt) > 1.5) out.jump = !CPU.last[p.id].jump; } return out; } let s0 = s; if (H[s - a] === 99) s0 = H[s - 1 - a] !== 99 ? s - 1 : s + 1; const R = reach(H, a, s0);
    // the best place it can get to
    let best = -1, bv = -1e9; for (let i = 0; i < H.length; i++) if (R.seen[i]) { const v = goal === 80 ? (BY.g - H[i]) * 20 - Math.abs(76 - a - i) + (a + i >= 80 ? 200 + i : 0) : Math.min(a + i, goal + 1); if (v > bv + 0.01) { bv = v; best = i; } }
    if (best < 0) return walk(st, p, (s0 + 0.5) * T); let j = best; while (R.from[j] !== -1 && R.from[j] !== s0 - a) j = R.from[j];
    if (!p.grounded) { const out = { jump: p.vy < 0 }; cpuSteer(out, p, st.aim === undefined ? cpuCx(p) : st.aim, 4); return out; }
    if (j === s0 - a) { // nowhere better: stand clear of the next drop
      // walled in by bricks on both sides: knock a way out with the hammer, towards the lower side
      const inn = R.seen.filter(Boolean).length < 4, row = Math.floor(cpuFeet(p) / T) - 1, brick = d => { let k = s0 + d; while (R.seen[k - a]) k += d; return M0.cell[M().key(k, row)] || M0.cell[M().key(k, row - 1)] ? { d, k, y: H[k - a] } : null; };
      if (cpuFor(st, 'boxed', inn, dt) > 2.5) { const w = [brick(1), brick(-1)].filter(Boolean).sort((u, v) => v.y - u.y)[0]; if (w) { const ex = (w.k + (w.d > 0 ? 0 : 1)) * T, out = {}; if (Math.abs(ex - cpuCx(p)) > 20 || p.face !== w.d) out[w.d > 0 ? 'right' : 'left'] = true; else out.down = !CPU.last[p.id].down; return out; } }
      const wantX = goal === 80 && cpuFeet(p) > BY.gy - 4 ? 68.5 * T : pitAt(s0) ? (s0 + 0.5) * T : Math.min((BY.pits.find(q => q[0] > s0) || [1e4])[0] - 1.1, x + 3) * T; return walk(st, p, wantX, 8); }
    st.aim = (a + j + 0.5) * T; return hopTo(st, p, a, H, s0 - a, j, dt);
  }
  function balls(st, p, o, dt) {
    const M0 = G.mst, cx = cpuCx(p), b = M0.balls.find(b => cx < b.x0 + 5.8 * T), out = {}; if (p.stun > 0) return out; if (!b) { out.right = true; if (!p.grounded) out.jump = p.vy < 0; return out; }
    const left = b.x0 - 6.6 * T, c0 = Math.floor(b.x0 / T); let h = 0, L = c0; for (let x = c0 - 2; x <= c0 + 2; x++) { let k = 0; for (let y = BY.g - 1; y > 8 && M0.cell[M().key(x, y)]; y--) k++; if (k && x < L) L = x; h = Math.max(h, k); }
    const v = Math.cos(b.ph), s = Math.sin(b.ph) * BY.ballA, tIn = b.x > b.x0 ? (v > 0 ? Math.PI - (b.ph % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) : 0) / BY.ballW : 0;
    if (!p.grounded) { out.jump = p.vy < 0; out.right = cx > b.x0 - 70 || !!st.rush; cpuSteer(out, p, st.rush ? b.x0 + 6.4 * T : (L - 0.7) * T, 5); return out; }
    if (cx > b.x0 + 34) { st.rush = true; out.right = true; const q = Math.floor(N(p) + 0.9); if (M().solid(q, Math.floor(cpuFeet(p) / T) - 1)) out.jump = !CPU.last[p.id].jump; return out; }
    st.rush = false; const nearS = Math.abs(cx - (L - 0.7) * T) < 12; if (h >= 1 && h <= 3 && cx < b.x0 + 34) {
      const justHit = b.hot > 0.3 && b.x > b.x0, onTop = cpuFeet(p) < BY.gy - 12; if (onTop || (nearS && justHit)) { st.rush = true; out.right = true; out.jump = !CPU.last[p.id].jump && (onTop ? cx > b.x0 + 10 : true); return out; }
      if (b.x > b.x0 + 40 || nearS) { cpuSteer(out, p, (L - 0.7) * T, 6); return out; } }
    cpuSteer(out, p, left, 8); return out;
  }
  function rider(st, p) {
    const M0 = G.mst, m = M0.bucket.m, cx = cpuCx(p), mid = m.x + 52, x = N(p), out = {}; if (!p.grounded) { out.jump = p.vy < 0; cpuSteer(out, p, st.ax || mid, 5); return out; }
    const jumpTo = (tx, near) => { st.ax = tx; const d = tx - cx; if (d > 0) out.right = true; else out.left = true; if (near) out.jump = !CPU.last[p.id].jump; return out; };
    if (m.on[0]) { if (!M0.pressed && Math.abs(m.x + 52 - 164.9 * T) < 16 && Math.abs(m.y - BY.plinth[2] * T) < 26) return jumpTo(168.5 * T, cx > m.x + 80); if (x > 183 && m.y > BY.gy - 26 && m.x + 52 > 188 * T) return jumpTo(193.6 * T, cx > m.x + 76); cpuSteer(out, p, mid, 10); return out; }
    if (x < 152) { if (Math.abs(m.y - BY.gy) < 24 && Math.abs(mid - 152.9 * T) < 22) return jumpTo(mid, cx > 149.6 * T); cpuSteer(out, p, 149 * T, 8); return out; }
    if (x > 166 && x < 171) { if (!M0.pressed) { cpuSteer(out, p, 168.5 * T, 6); return out; } if (M0.gate >= 1 && Math.abs(m.y - BY.plinth[2] * T) < 26 && Math.abs(mid - 164.9 * T) < 20) return jumpTo(mid, cx < 167.7 * T); cpuSteer(out, p, 167.6 * T, 6); return out; }
    if (x > 190) out.right = true; return out;
  }
  cpuBrain('brickyard', { think(st, p, o, dt) { if (!p.alive) { st.leap = null; return {}; } return p.id ? crane(st, p, dt) : builder(st, p, o, dt); } });
})();
