/* Pip & Bo - Computer partner: 2-1 Brick by Brick (js/levels/world2/brick-by-brick.js).
   As the crane driver it builds for a person, not for a perfect jumper (Gavyn, Dec 2026: it "keeps blocking my path" and
   "does a bad job of building a staircase"). It tries every way to drop the piece on the hook and keeps the best one:
     the pits        an easy way over: small gaps and low steps (easy)
     the big wall    a real staircase, two bricks up and two wide a step (STAIRS); it stops once there is a way up
     the balls       a low wall, never over two or three high, far enough out that the ball bounces back before it gets
                     to the builder (hold); it is mended only while the ball is away and nobody is about to hop over
   Never on the builder's head, never where they are running to, and it says what to do next.
   As the builder it walks and jumps along the best way there is (reach: it dares longer jumps than a person). */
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
  const sec = () => { const M0 = G.mst, x = N(M().run); if (M0.part === 5) { const p = BY.pits.slice(2).find(q => x < q[1] + 1.2); return p ? [Math.max(190, Math.min(p[0] - 9, Math.floor(x) - 3)), p[1] + 4, p[1] + 1] : null; } if (x < 36.4) return [16, 40, 36]; if (x < (M0.part > 1 ? 59.6 : 61.4)) return [36, 65, 61]; if (x < 80) return [61, 84, 80]; return null; };

  // ---------- the crane's plans
  // the easy way for a person from column s: what it costs to get to each column (1e9: no way), and the highest step on it
  const UP = [0, 0.5, 1.2, 9], GAP = [0, 1, 4, 14];
  function easy(H, a, s, hop = 1) { // hop: how far up it may be over a gap of 2 or 3
    const n = H.length, cost = new Array(n).fill(1e9), step = new Array(n).fill(0), done = new Array(n).fill(false); if (!(H[s - a] < 99)) return { cost, step }; cost[s - a] = 0;
    while (true) {
      let i = -1; for (let k = 0; k < n; k++) if (cost[k] < 1e9 && !done[k] && (i < 0 || cost[k] < cost[i])) i = k; if (i < 0) break; done[i] = true;
      for (const d of [1, -1]) for (let D = 1; D <= 4; D++) {
        const j = i + d * D; if (j < 0 || j >= n) break; if (H[j] === 99) continue; const up = H[i] - H[j]; if (up <= 3 && !(D > 1 && up > (D > 2 ? hop : 2))) { const c = cost[i] + 0.2 * D + (up > 0 ? UP[up] : 0) + GAP[D - 1] * (up > 0 ? 1.6 : 1); if (c < cost[j]) { cost[j] = c; step[j] = Math.max(step[i], up); } }
        if (H[j] <= H[i]) break; // (as high as here: nobody jumps past it)
      }
    }
    return { cost, step };
  }
  // every place the piece can be dropped between columns lo and hi: { turn, x, row, ex: its cells there }
  function drops(q, lo, hi) {
    const m = M(), top = Math.round((G.mst.cab.y + 62) / T), list = [], at = N(m.run); let cells = q.cells;
    for (let turn = 0; turn < (q.kind === 'O' ? 1 : 4); turn++) { if (turn) cells = m.turned(cells, q.n); const xs = cells.map(c => c[0]), x0 = Math.min(...xs), x1 = Math.max(...xs); for (let x = lo - x0; x <= hi - x1; x++) { const mid = x + (x0 + x1 + 1) / 2; if (mid < at - 10.7 || mid > at + 16.7 || !m.fits(cells, x, top)) continue; // (the crane stays near the builder)
        const row = m.land(cells, x, top); list.push({ turn, x, row, ex: cells.map(([c, r]) => [x + c, row + r]) }); } }
    return list;
  }
  // would these cells come down on the builder, where they stand or where they are running to?
  let still = 0, stillX = 0; // (how long the builder has been hopping or standing in one and the same place)
  function onBuilder(ex, tight) { // tight: only where they really are and go (for somebody who runs on without waiting)
    const r = M().run; if (!r.alive) return false; const c = cpuCx(r);
    if (tight) { const d = clamp(r.vx, -200, 200) * 0.6, off = !r.grounded && Math.abs(d) > 60 ? 6 : -15; return ex.some(([x]) => (x + 1) * T > c + (d > 0 ? off : -15) + Math.min(0, d) && x * T < c - (d < 0 ? off : -15) + Math.max(0, d)); } // (what they are just jumping away from is free)
    const i = r.input, go = i.right ? 1 : i.left ? -1 : Math.abs(r.vx) > 25 ? Math.sign(r.vx) : 0; let a = c - 17, b = c + 17; if (still > 2 && !r.grounded) return ex.some(([x]) => (x + 1) * T > a && x * T < b);
    if (!r.grounded) { a -= T; b += T; if (go > 0) b += 2 * T; if (go < 0) a -= 2 * T; } else { const v = Math.max(Math.abs(r.vx) * 0.5, go ? 1.2 * T : 0) * go; a += Math.min(0, v); b += Math.max(0, v); } // (in the middle of a jump they can come down anywhere near)
    return ex.some(([x]) => (x + 1) * T > a && x * T < b);
  }
  const overhang = (ex, H, a) => ex.reduce((n, [x, y]) => n + (ex.some(e => e[0] === x && e[1] > y) ? 0 : Math.max(0, Math.min(H[x - a], BY.g + 2) - y - 1)), 0);
  const withCells = (H, a, ex) => { const h = H.slice(); for (const [x, y] of ex) h[x - a] = Math.min(h[x - a], y); return h; };

  // the pits: the cheapest way for a person, and what is still to go
  function pitPlan(q, S, s, again) { // again: they have run into the same trouble a few times now
    const [a, b, goal] = S, H = tops(a, b); while (s > a && H[s - a] === 99) s--; const left = h => { const { cost } = easy(h, a, s); let v = 1e9; for (let i = 0; i < h.length; i++) if (cost[i] < 1e9) v = Math.min(v, cost[i] + 4 * Math.max(0, goal - a - i)); return v; };
    const base = left(H); let best = null, any = null; for (const d of drops(q, a, goal)) {
      const top = Math.min(...d.ex.map(e => e[1])); d.v = base - left(withCells(H, a, d.ex)) - Math.max(0, BY.g - 1 - top) * 5 - (d.ex.some(e => pitAt(e[0])) ? 0 : 60) - Math.abs(d.x + 1 - G.mst.cab.x / T) * 0.1 - d.turn * 0.2; if (!any || d.v > any.v) any = d; if (!onBuilder(d.ex, again) && (!best || d.v > best.v)) best = d; }
    if (any && (again ? any.v > 1 : any.v > 4 && G.mst.part !== 5) && (!best || best.v < any.v * (again ? 0.8 : 0.5))) { any.inway = true; best = any; } // (they are running about right where it has to go: wait over that place)
    if (best) best.useful = best.v > 1; return best;
  }
  // the big wall: how many bricks high each column of the staircase should be, up to the wall's 9
  const STAIRS = x => (x < 72 || x > 79 ? 0 : 7 - 2 * Math.floor((79 - x) / 2)), SX = 64;
  function stairs(H, s) { // how far these bricks are from the staircase (lower is better)
    let bad = 0; const h = x => (x > 79 ? 9 : BY.g - H[x - SX]); for (let x = 79; x >= 66; x--) { const d = h(x) - Math.max(STAIRS(x), h(x + 1) - 2), r = h(x + 1) - h(x); bad += d < 0 ? -d * (10 + Math.max(0, x - 72) * 2.5) : d * (x < 72 ? (h(x) > 2 ? 14 : 4) : 8); if (r < -1) bad += (-r - 1) * 14; } // (a column that came out too high wants higher steps in front of it)
    // the sooner there is a way up from where the builder stands the better, and never shut them in between bricks
    if (s >= SX && s < 80) { const { cost, step } = easy(H, SX, s, 0); let best = 0, top = 0; if (cost[80 - SX] < 1e9) bad -= step[80 - SX] < 3 ? 120 : 50; for (let x = 66; x <= 79; x++) { top = Math.max(top, h(x)); if (cost[x - SX] < 1e9) best = Math.max(best, h(x)); } bad -= best * 4; if (s >= 68 && top - best > 2) bad += 90 + (top - best) * 12; }
    return bad;
  }
  // would these cells shut the way back for a builder in column s: a roof over the bricks behind them, or a step up they can't hop?
  const pocket = (d, H, s) => s > 66 && s < 80 && (d.ex.some(([x, y]) => x < s && x > s - 5 && y < H[x - SX] - 1 && !d.ex.some(e => e[0] === x && e[1] > y)) || d.h[s - 1 - SX] < H[s - SX] - 2);
  function wallPlan(q, s, was, polite) { // polite: asked long enough, take a place where nobody stands
    const H = tops(SX, 84), R = easy(H, SX, clamp(s, SX, 84), 0), way = R.cost[80 - SX] < 1e9, r = M().run, c = clamp(Math.floor(N(r)), SX, 84) - SX, cave = r.alive && cpuFeet(r) > (H[c] + 1) * T + 8 || r.alive && r.grounded && cpuFeet(r) > H[c] * T + 8; if (!cave && way && R.step[80 - SX] <= 2) return { way: true }; const shut = cave || s > 68 && s < 80 && R.cost.filter((c, i) => c < 1e9 && i + SX > 65).length < 4;
    // (what comes down where the builder stands is judged from where they will be when they have stepped back for it: else it asks for room, and then wants something else)
    const back = clamp(s - 3, SX, 84), base = stairs(H, s), base2 = stairs(H, back), list = drops(q, 66, 79).map(d => { const h = withCells(H, SX, d.ex), on = onBuilder(d.ex); return Object.assign(d, { h, on, v0: (on ? base2 - stairs(h, back) : base - stairs(h, s)) - overhang(d.ex, H, SX) * 60 - Math.abs(d.x + 1 - G.mst.cab.x / T) * 0.2 - d.turn * 0.3 }); }).sort((a, b) => b.v0 - a.v0), clear = list.filter(d => !d.on && !pocket(d, H, s) && (!polite || d.ex.every(([x, y]) => BY.g - y <= STAIRS(x) + 1))); // (beside them only what belongs to the staircase: no pile behind their back)
    // the builder stands where the best one has to go: wait over that place, ask them to step back, drop it when they do
    const top = list[0], inway = !polite && !!top && top.v0 > 20 && !(clear.length && clear[0].v0 > top.v0 * 0.55), ok = (inway ? list : clear).slice(0, 7); if (!ok.length) return { inway: true, shut };
    if (!polite && was && was.inway && was.ex) { const k = String(was.ex.slice().sort()), d = list.find(d => String(d.ex.slice().sort()) === k); if (d && d.v0 > 20) return Object.assign(d, { v: d.v0, useful: true, inway: onBuilder(d.ex), shut: was.shut && inway }); } // (asked for room: it goes there)
    // look one piece ahead with the best few (everybody can see the next one on the cabin)
    const k = BY.kinds[G.mst.next], nq = { kind: G.mst.next, cells: k[0], n: k[1] }, nd = drops(nq, 70, 79); for (const d of ok) { const s1 = d.on ? back : s, v1 = stairs(d.h, s1); let n = -1e9; for (const e of nd) { const ex = shift(e.ex, d.h); n = Math.max(n, v1 - stairs(withCells(d.h, SX, ex), s1) - overhang(ex, d.h, SX) * 60); } d.v = d.v0 * 0.6 + n * 0.4; }
    const best = ok.sort((a, b) => b.v - a.v)[0]; best.useful = best.v0 > (R.cost[80 - SX] < 1e9 ? 0 : -12); best.inway = inway; best.shut = shut; return best;
  }
  // the crane driver looks through its box of bricks and hangs up the one that fits the staircase best next
  function pickNext(h, s) {
    const M0 = G.mst, bag = M0.bag; if (bag.length < 6) bag.unshift('O', 'I', 'L', 'J', 'T', 'O', 'L', 'S', 'I', 'J', 'T'); let best = -1, bv = -1e9; const v1 = stairs(h, s), rate = kind => { const k = BY.kinds[kind]; let n = -1e9; for (const e of drops({ kind, cells: k[0], n: k[1] }, 66, 79)) { const ex = shift(e.ex, h); n = Math.max(n, v1 - stairs(withCells(h, SX, ex), s) - overhang(ex, h, SX) * 60); } return n - ('SZ'.includes(kind) ? 30 : 0); }; // (the crooked ones leave holes)
    const seen = {}, v = k => (k in seen ? seen[k] : seen[k] = rate(k)); bv = v(M0.next) + 6; for (let i = bag.length - 1; i >= 0; i--) if (v(bag[i]) > bv) { bv = v(bag[i]); best = i; } if (best >= 0) { const k = bag[best]; bag[best] = M0.next; M0.next = k; }
  }
  // the same piece set down on other heights
  function shift(ex, h) { let k = 1e9; for (const [x, y] of ex) k = Math.min(k, h[x - SX] - 1 - y); return ex.map(([x, y]) => [x, y + k]); }

  function crane(st, p, dt) {
    const M0 = G.mst, c = M0.cab, r = M().run, out = {}, tap = k => { if (!CPU.last[p.id][k]) out[k] = true; }, drive = (x, tol = 7) => { const d = x - c.x, stop = c.v * Math.abs(c.v) / 2600; if (Math.abs(d) < tol && Math.abs(c.v) < 40) return true; if (d - stop > tol * 0.5) out.right = true; else if (d - stop < -tol * 0.5) out.left = true; return false; };
    if (!c.in) { cpuSteer(out, p, c.x, 8); return out; } if (c.up < 1) return out; if (Math.abs(cpuCx(r) - stillX) > 12 || !r.alive) { stillX = cpuCx(r); still = 0; } else still += dt;
    if (st.ra && !r.alive) st.fell = (st.fell || 0) + 1; st.ra = r.alive; if (st.dn !== M0.dropped) { st.dn = M0.dropped; st.fell = 0; }
    if (M0.zone === 'blocks') {
      const q = M0.piece; if (!q || q.a < 1) { st.pl = null; if (sec()) drive(clamp(cpuCx(r) + 5 * T, 0, 1e5), 60); return out; }
      if (M0.part === 3) return shelter(st, p, out, drive, tap, dt);
      if (M0.part === 5 && M0.dig.stun <= 0 && N(r) * T - M0.dig.x < 330 && M0.dig.mode === 'chase') { const x = M0.dig.x + 60 + M0.dig.v * 0.7; if (drive(x, 40)) tap('down'); return out; } // too close: a brick on its head
      st.polite = (st.polite || 0) - dt; st.asked = (st.asked || 0) - dt; const S = sec(); if (!S) { drive(cpuCx(r) + 5 * T, 40); return out; } const s = clamp(Math.floor(r.alive ? N(r) : (G.safe[0] || r).x / T + 0.4), S[0], S[1]);
      if (!st.pl || (st.plT -= dt) < 0) { const was = st.pl; st.pl = S[2] === 80 ? wallPlan(q, s, was, st.polite > 0) : pitPlan(q, S, s, st.fell > 1); st.plT = 0.35; if (S[2] === 80 && st.pc !== q && st.pl.h) { st.pc = q; pickNext(st.pl.h, s); } if (!was || !st.pl || was.x !== st.pl.x || was.turn) st.look = M0.part === 5 ? 0 : 0.12; st.turns = st.pl && st.pl.turn || 0; }
      const w = st.pl; if (!w) return out;
      if (w.way) { st.asked = 0; drive(Math.min(83 * T, cpuCx(r) + 14 * T), 30); if (cpuFor(st, 'way', r.grounded && r.alive, dt) > 0.4) cpuSay(p, 'Climb up!', 2.5); return out; } cpuFor(st, 'way', false, dt); // there is a way up: no more bricks on it
      if (cpuFor(st, 'shut', !!w.shut, dt) > 1.5) cpuSay(p, 'Use your hammer to get out!', 2.5); else if (cpuFor(st, 'inway', !!w.inway && !w.shut, dt) > 0.8) { cpuSay(p, S[2] === 80 ? 'Step back a bit!' : 'Wait there a moment!', 2); st.asked = 2; }
      if (w.inway && cpuFor(st, 'ask', true, dt) > 5 && S[2] === 80) { st.polite = 3; st.pl = null; st._for_ask = 0; return out; } if (w.x === undefined) return out; if (onBuilder(w.ex)) cpuFor(st, 'clear', false, dt);
      if (M0.nibs.some(n => n.feast)) { st.pl = null; return out; } if (S[2] === 80 && cpuFor(st, 'stuck', !w.useful && !w.inway, dt) > 1.5) { st._for_stuck = 0; const H = tops(SX, 84), t = drops(q, SX, 71).filter(d => !onBuilder(d.ex)).sort((a, b) => Math.min(...b.ex.map(e => e[1])) - Math.min(...a.ex.map(e => e[1])) || overhang(a.ex, H, SX) - overhang(b.ex, H, SX) || a.x - b.x)[0]; if (t) { st.pl = Object.assign(t, { v: 0, v0: 0, useful: true }); st.turns = t.turn; st.plT = 2.5; } return out; } // (a piece that fits nowhere: out of the way, for the nibblers)
      if (st.turns > 0) { if (!CPU.last[p.id].jump) { out.jump = true; st.turns--; } } const xs = w.ex.map(e => e[0]);
      if (drive((Math.min(...xs) + Math.max(...xs) + 1) / 2 * T, 9) && st.turns <= 0 && !out.jump) { st.look -= dt; if (st.look <= 0 && w.useful && M().colOf(M0) === w.x && !onBuilder(w.ex, S[2] !== 80 && st.fell > 1) && (S[2] !== 80 || cpuFor(st, 'clear', true, dt) > (st.asked > 0 ? 0.3 : 0.1))) { tap('down'); st.pl = null; st._for_stuck = st._for_ask = 0; } } return out;
    }
    if (M0.zone === 'bucket') return bucket(st, p, out, dt);
    const R = M0.roof, H = (BY.hall[0] + BY.hall[1] + 1) / 2 * T; if (!R.on) { drive(R.m.x + 80, 5); return out; } if (!R.m.on[0] && R.y > BY.gy - 100) return out; const up = BY.hall[2] * T - 89 - 34; if (Math.abs(c.x - H) > 14) { if (R.y > up) out.jump = true; if (R.y < up + 30 || c.x < H - 300) drive(H, 8); } else { drive(H, 6); if (Math.abs(c.v) < 30) out.down = true; } return out;
  }
  // how far from the middle these bricks stop the ball (px; 0: they don't)
  function hold(b, has) { for (let o = 260; o > 0; o -= 4) { const y = 2 * T + Math.sqrt(BY.ballL * BY.ballL - o * o), x = b.x0 + o, R = BY.ballR; for (let r = BY.g - 5; r < BY.g; r++) for (let c = Math.floor((x - R) / T); c <= Math.floor((x + R) / T); c++) if (has(c, r) && Math.hypot(clamp(x, c * T, c * T + T) - x, clamp(y, r * T, r * T + T) - y) < R) return o; } return 0; }
  // a low wall on the far side of the ball's road: the ball bounces off it before it gets to the builder, who hops over
  function shelter(st, p, out, drive, tap, dt) {
    const M0 = G.mst, q = M0.piece, r = M().run, cx = cpuCx(r), b = M0.balls.find(b => cx < b.x0 + 5.6 * T); if (!b) { drive(cx + 4 * T, 40); return out; } const c0 = Math.floor(b.x0 / T), lo = c0 + 2, hi = c0 + 5, cell = (x, y) => !!M0.cell[M().key(x, y)], now = hold(b, cell), H = tops(c0 - 8, c0 + 8), high = Math.max(...H.map(h => BY.g - h)), off = b.x - b.x0;
    // tell a person what to do
    const wall = H.findIndex(h => h < BY.g) + c0 - 8, near = wall * T - cx; if (now >= 150 && off > now - 20 && r.alive && r.stun <= 0 && cx < wall * T) { if (near < 2.4 * T && b.hot > 0.4 && off > 0) cpuSay(p, high > 3 ? 'Too high! Use your hammer!' : 'Now! Hop over!', 1.1); else if (near >= 2.4 * T && cpuFor(st, 'far', true, dt) > 1) cpuSay(p, 'Come to the bricks, it can\'t reach you there!', 3); } else { cpuFor(st, 'far', false, dt); if (now < 150 && cx > b.x0 - 13 * T && cx < b.x0) cpuSay(p, 'Wait, bricks are coming!', 1.6); }
    if (st.pc !== q) { st.pc = q; if (!'OLJT'.includes(M0.next)) { const i = M0.bag.findIndex(k => 'OLJT'.includes(k)); if (i >= 0) [M0.next, M0.bag[i]] = [M0.bag[i], M0.next]; } } // (squat ones make the best walls)
    const pk = q.kind + G.mst.dropped + Math.round(now) + high + (cx > b.x0 - 10.5 * T); /* (from further back the crane can't reach the whole wall) */ if (st.pk !== pk) { // the best drop: it stops the ball far out, and is easy to hop over
      st.pk = pk; st.sh = null; for (const d of drops(q, lo, hi)) { const h = withCells(H, c0 - 8, d.ex), top = Math.max(...h.map(y => BY.g - y)), at = hold(b, (x, y) => cell(x, y) || d.ex.some(e => e[0] === x && e[1] === y)); if (top > 3) continue; const wide = h.filter(y => y < BY.g).length, v = Math.min(at, 190) - (top > 2 ? 45 : 0) - Math.max(0, wide - 2) * 6 - overhang(d.ex, H, c0 - 8) * 30 - (d.ex.some(e => e[0] === lo) ? 15 : 0) - d.turn * 0.5; if (!st.sh || v > st.sh.v) st.sh = Object.assign(d, { v, at }); } st.turns = st.sh ? st.sh.turn : 0; }
    const w = st.sh, need = w && now < 158 && w.at > now + 8; if (!need) { drive(Math.min(b.x0 + 8.5 * T, cx + 16 * T), 20); return out; } // (it waits beside the wall, not over it)
    if (st.turns > 0 && !CPU.last[p.id].jump) { out.jump = true; st.turns--; return out; } const xs = w.ex.map(e => e[0]); if (!drive((Math.min(...xs) + Math.max(...xs) + 1) / 2 * T, 8) || st.turns > 0 || M().colOf(M0) !== w.x || onBuilder(w.ex)) return out;
    // it has to land while the ball is out beyond it (a ball shut in on the builder's side would be worse than no wall)
    let t = 0, y = M0.cab.y + 62, v = 260; while (y < w.row * T) { t += 1 / 60; v = Math.min(980, v + 2300 / 60); y += v / 60; } const at = k => Math.sin(BY.ballA * Math.sin(b.ph + M().ballTurn(b, k))) * BY.ballL; if (at(t) > w.at + 45 && at(t + 0.1) > w.at + 45 && (off > w.at + 12 || Math.cos(b.ph) > 0)) tap('down'); return out;
  }
  function bucket(st, p, out, dt) {
    const M0 = G.mst, B = M0.bucket, r = M().run, c = M0.cab, on = B.m.on[0], x = N(r), to = (tx, ty, first) => { const dy = ty - B.y, dx = tx - c.x, sx = c.v * Math.abs(c.v) / 2800; if (dy < -7) out.jump = true; else if (dy > 7) out.down = true; if (!first || Math.abs(dy) < 14) { if (dx - sx > 6) out.right = true; else if (dx - sx < -6) out.left = true; } return Math.abs(dx) < 12 && Math.abs(dy) < 12; };
    if (!B.on) return out; const low = BY.gy - 13, over = BY.towers[0][2] * T - 30, py = BY.plinth[2] * T;
    if (!on && x < 172 && c.x > 170 * T) { to(164.9 * T, BY.towers[1][2] * T - 34, true); return out; }      // it was left behind: back over the towers
    if (!on && x < 158 && c.x > 156.4 * T) { to(152.9 * T, over, true); return out; }
    if (!on && r.alive && x > 172 && x < 176 && cpuFeet(r) < BY.towers[1][2] * T + 4) { // it fell out onto the second tower: over it, and down on its far side
      const top = BY.towers[1][2] * T, there = to(177.2 * T, c.x < 176.6 * T ? top - 34 : top - 6, true); if (cpuFor(st, 'hopin', there, dt) > 0.7) cpuSay(p, 'Hop in!', 2); return out; }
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
    // a brick that sticks out with nothing under it: straight up beside it, then over onto it (with a run-up it would fly in below)
    let lip = false; if (far === 1) for (let y = H[j] + 1; y < H[i]; y++) if (!M().solid(a + j, y)) lip = true; if (lip) { const spot = (a + i + (d > 0 ? 1 : 0)) * T - d * 16; if (Math.abs(cx - spot) > 4 || Math.abs(p.vx) > 30) { cpuSteer(out, p, spot, 3); return out; } out.jump = !CPU.last[p.id].jump; if (out.jump) st.lip = { x: spot, y: H[j] * T, t: G.time }; return out; }
    // run up to the edge of this stone, then jump
    let e = i; while (H[e + d] === H[i]) e += d; const edge = (a + e + (d > 0 ? 1 : 0)) * T, room = (edge - cx) * d;
    if (far > 4 && H[e + d] > H[i] && Math.abs(e - i) < 2) { let k = i; while (H[k - d] === H[i] && Math.abs(e - k) < 2) k -= d; st.leap = { edge, d, tx, y: H[i] * T, back: edge - d * Math.max(6, (edge - (a + k + (d > 0 ? 0 : 1)) * T) * d - 14), t: 2.4 }; return leap(st, p, dt); }
    if (up > 0 && far === 1 ? room < (up > 2 ? 17 : 26) : room < 16 || far <= 2 && room < 22) { out.jump = !CPU.last[p.id].jump; } if (d > 0) out.right = true; else out.left = true; return out;
  }
  function builder(st, p, o, dt) {
    const M0 = G.mst, x = N(p), S = sec(), c = M0.cab; if (M0.zone === 'bucket') return rider(st, p, dt); if (M0.zone === 'roof') { const m = M0.roof.m; if (M0.roof.done) return {}; if (m.on[0]) return walk(st, p, m.x + 80, 16); if (cpuFeet(p) < BY.gy - 60) return walk(st, p, m.x + 80); if (Math.abs(cpuCx(p) - m.x + 26) > 10 && p.grounded) return walk(st, p, m.x - 26, 7); const out = walk(st, p, m.x + 60, 4); if (p.grounded) out.jump = !CPU.last[p.id].jump; return out; }
    // under a falling piece, or where one is about to come down
    const head = Math.floor(p.y / T) - 1, on = (cells, x, row, d) => cells.some(([a, b]) => Math.abs((x + a + 0.5) * T - cpuCx(p)) < d && row + b >= head && row + b < cpuFeet(p) / T + 1), over = M0.fall.some(f => on(f.cells, f.x, M().land(f.cells, f.x, Math.max(0, Math.floor(f.y / T))), 30)); // (not one that comes down on a roof of bricks over the head)
    if (over && p.grounded) st.dodge = 0.3; if (st.dodge > 0) { st.dodge -= dt; const f = M0.fall[0]; const d = f ? Math.sign(cpuCx(p) - (f.x + 1) * T) || -1 : -1, out = {}; if (!pitAt(Math.floor(x + d * 1.4))) out[d > 0 ? 'right' : 'left'] = true; return out; }
    const gq = M0.piece; if (gq && gq.fit && p.grounded && cpuFor(st, 'under', on(gq.cells, gq.x, gq.row, 34), dt) > 0.35 && S && S[2] === 80) st.off = 0.9; if (st.off > 0) { st.off -= dt; if (pitAt(Math.floor(x - 1.6))) st.off = 0; const out = st.off ? { left: true } : { right: true }; if (!p.grounded) out.jump = p.vy < 0; return out; }
    if (M0.nibs.some(n => n.feast) && p.grounded) { st.tun = st.cave = st.here = 0; st.leap = null; if (!cpuOn(o.id)) cpuSay(p, 'They make room for us!', 3); return {}; } // (a swarm eats the heap down)
    const nib = M0.nibs.find(n => { if (Math.abs(n.x - cpuCx(p)) > 200 || cpuFeet(p) < BY.gy - 4) return false; for (let c = Math.floor(Math.min(n.x, cpuCx(p)) / T); c <= Math.floor(Math.max(n.x, cpuCx(p)) / T); c++) if (M().solid(c, BY.g - 1)) return false; return true; }); if (nib) { const d = nib.x - cpuCx(p), out = {}; if (!p.grounded) { out.jump = p.vy < 0; cpuSteer(out, p, nib.x + 14, 4); return out; } if (Math.abs(d) < 86 && Math.abs(d) > 30) out.jump = !CPU.last[p.id].jump; if (d > 0) out.right = true; else out.left = true; if (Math.abs(d) < 34) out.down = true; return out; }
    if (M0.part === 3 || (x > 96 && x < 142)) return balls(st, p, o, dt);
    if (st.leap) return leap(st, p, dt);
    if (cpuOn(o.id) && S && S[2] === 80 && p.grounded && CPU.st[o.id].asked > 1.9 && !(st.room > 0)) { st.room = 1.6; st.roomX = Math.max(66 * T, cpuCx(p) - 3 * T); } if (st.room > 0) { st.room -= dt; const out = walk(st, p, st.roomX, 6); if (p.grounded && out.left && M().solid(Math.floor(x - 0.8), Math.floor(cpuFeet(p) / T) - 1)) out.jump = !CPU.last[p.id].jump; return out; } // (the computer driver asked for room)
    if (!S) return p.grounded ? through(p, { right: true }) : { right: true, jump: p.vy < 0 };
    const [a, b, goal] = S, H = tops(a, b), worth = i => (goal === 80 ? (a + i < 68 ? a + i - 200 : (BY.g - H[i]) * 20 - Math.abs(76 - a - i) + (a + i >= 80 ? 200 + i : 0)) : Math.min(a + i, goal + 1)); let s = clamp(Math.floor(x), a, b); for (const e of [-9, 9]) { const q = Math.floor((cpuCx(p) + e) / T); if (p.grounded && Math.abs(H[s - a] * T - cpuFeet(p)) > 8 && Math.abs((H[q - a] || 0) * T - cpuFeet(p)) < 8) s = q; } if (p.grounded && cpuFeet(p) > H[s - a] * T + 8) st.cave = 0.6; if (st.tun > 0) { // (enough once there is a better way up from outside)
      st.cave = 0; if ((st.tunT = (st.tunT || 0) - dt) < 0) { st.tunT = 0.4; const c = goal === 80 ? 67 : clamp(s, a, b), R = reach(H, a, c); let v = -1e9; for (let i = 0; i < H.length; i++) if (R.seen[i]) v = Math.max(v, worth(i)); if (v > st.was + (goal === 80 ? 15 : 1)) st.tun = 0; } if (st.tun > 0) return tunnel(st, p, dt); }
    if (st.cave > 0) { const m = M(), c = Math.floor(x - 0.8); let y = Math.floor(cpuFeet(p) / T); while (y < 27 && !m.solid(c, y)) y++; if (p.grounded && pitAt(c) && y >= BY.g + 2) { st.cave = 0; st.tun = 3; st.was = 1e9; return tunnel(st, p, dt); } // (wet concrete on that side: out at the other)
      st.cave -= dt; const out = {}; out.left = true; if (!p.grounded) out.jump = p.vy < 0; else if (M().solid(Math.floor(x - 0.8), Math.floor(cpuFeet(p) / T) - 1)) { out.down = true; if (cpuFor(st, 'cv', true, dt) > 1.5) out.jump = !CPU.last[p.id].jump; } return out; } let s0 = s; if (H[s - a] === 99) s0 = H[s - 1 - a] !== 99 ? s - 1 : s + 1; const R = reach(H, a, s0);
    // the best place it can get to
    let best = -1, bv = -1e9; for (let i = 0; i < H.length; i++) if (R.seen[i]) { const v = worth(i); if (v > bv + 0.01) { bv = v; best = i; } }
    if (st.sec !== goal || bv > st.top + 0.5) { st.here = st.sec === goal && st.top < -1e8 ? st.here : 0; st.sec = goal; st.top = bv; } else if (st.dr !== M0.dropped) { st.dr = M0.dropped; st.here = Math.max(0, st.here - 4); } st.here += dt; // (how long it has not got any further)
    if (best < 0) return walk(st, p, (s0 + 0.5) * T); let j = best; while (R.from[j] !== -1 && R.from[j] !== s0 - a) j = R.from[j];
    if (!p.grounded) { const out = { jump: p.vy < 0 }; cpuSteer(out, p, st.lip && cpuFeet(p) > st.lip.y - 2 ? st.lip.x : st.aim === undefined ? cpuCx(p) : st.aim, 4); return out; } if (st.lip && G.time - st.lip.t > 0.15) st.lip = null;
    if (j === s0 - a) { // nowhere better: stand clear of the next drop
      const high = H[best + 1] < H[best] - 3 && best + a < 79, wait = st.here, pers = !cpuOn(o.id); if (pers && wait > 3) cpuSay(p, high ? 'Too high for me! A step in front of it, please!' : goal !== 80 ? 'A brick here, please!' : H[best] < BY.g ? 'One more step, please!' : 'Build me some steps!', 2.6);
      if (high && wait > (M0.part === 5 ? 1.2 : pers ? 6.5 : 5) && (goal !== 80 || pers || best + a < 68)) { st.tun = 8; st.here = 4; st.top = -1e9; st.was = bv; return tunnel(st, p, dt); } // (a pile of bricks shuts the road: lower, with the hammer)
      if (high && pers && M0.part !== 5) { let b = best; while (b > 0 && best - b < 3 && Math.abs(H[b - 1] - H[b]) < 2) b--; return walk(st, p, (a + b + 0.5) * T, 8); } // (room for the step)
      // walled in by bricks on both sides: knock a way out with the hammer, towards the lower side
      const inn = R.seen.filter(Boolean).length < 4, row = Math.floor(cpuFeet(p) / T) - 1, brick = d => { let k = s0 + d; while (R.seen[k - a]) k += d; return M0.cell[M().key(k, row)] || M0.cell[M().key(k, row - 1)] ? { d, k, y: H[k - a] } : null; };
      if (cpuFor(st, 'boxed', inn, dt) > 2.5) { const w = [brick(1), brick(-1)].filter(Boolean).sort((u, v) => v.y - u.y)[0]; if (w) { const ex = (w.k + (w.d > 0 ? 0 : 1)) * T, out = {}; if (Math.abs(ex - cpuCx(p)) > 20 || p.face !== w.d) out[w.d > 0 ? 'right' : 'left'] = true; else out.down = !CPU.last[p.id].down; return out; } }
      const wantX = goal === 80 ? (cpuFeet(p) > BY.gy - 4 ? 68.5 * T : (s0 + 0.5) * T) : pitAt(s0) ? (s0 + 0.5) * T : Math.min((BY.pits.find(q => q[0] > s0) || [1e4])[0] - 1.1, x + 3) * T; return walk(st, p, wantX, 8); }
    st.aim = (a + j + 0.5) * T; return hopTo(st, p, a, H, s0 - a, j, dt);
  }
  // straight on through a pile of bricks: what is in the way gets the hammer
  function tunnel(st, p, dt) {
    const m = M(), out = {}, cx = cpuCx(p), cell = (a, b) => !!G.mst.cell[m.key(a, b)]; st.tun -= dt; if (!p.grounded) { out.right = true; out.jump = p.vy < 0; return out; }
    const row = Math.floor((p.y + 13) / T), c = Math.floor((cx + 26) / T); if (cell(c, row) || cell(c, row - 1)) { if (p.face < 0) out.right = true; else out.down = true; return out; }
    let y = row + 1; while (y < 27 && !m.solid(c, y)) y++; if (pitAt(c) && y >= BY.g + 2) { st.tun = 0; return out; } out.right = true; return out; // (a hole: that needs a brick)
  }
  // off now, straight on past the ball: would it get there unhurt? (the ball bounces off bricks, and hopping over them takes a moment)
  function dash(p, b) {
    const m = M(), R = BY.ballR, d = 1 / 40, H = tops(Math.floor(b.x0 / T) - 9, Math.floor(b.x0 / T) + 9), a0 = Math.floor(b.x0 / T) - 9, top = x => { const h = H[clamp(Math.floor(x / T) - a0, 0, H.length - 1)]; return h * T; };
    let x = cpuCx(p), f = cpuFeet(p), v = Math.max(0, p.vx), ph = b.ph, dz = b.dizzy, cd = b.cd;
    for (let t = 0; t < 4.5; t += d) {
      v = Math.min(PHYS.maxRun, v + PHYS.accG * d); const wall = top(x + 11 + v * d); if (f - wall > 3 * T + 4) return false; if (wall < f - 3) f -= 380 * d; else { x += v * d; f = Math.min(Math.min(top(x - 11), top(x + 11)), f + 320 * d); }
      ph += BY.ballW * (dz > 0 ? 0.5 : 1) * d; dz -= d; cd -= d; const a = BY.ballA * Math.sin(ph), bx = b.x0 + Math.sin(a) * BY.ballL, by = 2 * T + Math.cos(a) * BY.ballL;
      if (cd <= 0) { let hit = false; for (let r = Math.floor((by - R) / T); r <= Math.floor((by + R) / T) && !hit; r++) for (let c = Math.floor((bx - R) / T); c <= Math.floor((bx + R) / T); c++) if (G.mst.cell[m.key(c, r)] && Math.hypot(clamp(bx, c * T, c * T + T) - bx, clamp(by, r * T, r * T + T) - by) < R) { hit = true; break; } if (hit) { ph = Math.PI - ph; cd = 0.25; dz = 1.8; } }
      if (Math.hypot(clamp(bx, x - 11, x + 11) - bx, clamp(by, f - 26, f) - by) < R + 7) return false; if (x > b.x0 + 5.8 * T) return true;
    }
    return false;
  }
  // on to the right with bricks in the way: hop over them, and what is too high for that gets the hammer
  function through(p, q) {
    const m = M(), cx = cpuCx(p), foot = Math.floor(cpuFeet(p) / T), c = Math.floor((cx + 27) / T); if (!p.grounded || !q.right || !m.solid(c, foot - 1)) return q; let k = 2; while (k < 5 && m.solid(c, foot - k)) k++;
    let free = k < 5; for (let i = 2; i <= k; i++) for (const e of [-10, 10]) if (m.solid(Math.floor((cx + e) / T), foot - i)) free = false;   // (nor is there a way up with bricks right over the head)
    if (!free && G.mst.cell[m.key(c, foot - 1)]) q.down = true; else q.jump = !CPU.last[p.id].jump; return q;
  }
  function balls(st, p, o, dt) {
    const M0 = G.mst, cx = cpuCx(p), b = M0.balls.find(b => cx < b.x0 + 5.8 * T), out = {}; if (p.stun > 0) return out;
    const go = q => through(p, q);
    if (!b) { out.right = true; if (!p.grounded) out.jump = p.vy < 0; return go(out); }
    // the bricks in the ball's road, wherever the crane put them: hide close behind them, and go when the ball has bounced off
    const left = b.x0 - 6.6 * T, c0 = Math.floor(b.x0 / T); let h = 0, L = 0, last = 0; for (let x = c0 - 3; x <= c0 + 6; x++) { let k = 0; for (let y = BY.g - 1; y > 8 && M0.cell[M().key(x, y)]; y--) k++; if (k) { L = L || x; last = x; } h = Math.max(h, k); }
    const spot = (L - 0.7) * T, past = L ? cx > L * T - 8 : cx > b.x0 + 34; if (cx < left + 20 && !(st.dash > 0)) st.rush = false; st.dash = (st.dash || 0) - dt;
    if (!p.grounded) { out.jump = p.vy < 0; cpuSteer(out, p, st.rush || !L ? b.x0 + 6.4 * T : spot, 5); return out; }
    if (past || st.rush && cx > left - 20) { st.rush = true; out.right = true; return go(out); }
    st.rush = false; if (cx > left - 24 && (st.dashT = (st.dashT || 0) - dt) < 0) { st.dashT = 0.08; if (dash(p, b)) { st.rush = true; st.dash = 1; out.right = true; return go(out); } } // (there is time to run right past)
    if (h > 3) { if (!cpuOn(o.id)) cpuSay(p, 'Too high for me! Two bricks are enough.', 3); if (cpuFor(st, 'tall', true, dt) > 4) { if (Math.abs(cx - spot) > 14 || p.face < 0) { cpuSteer(out, p, spot + (p.face < 0 ? 6 : 0), 6); return go(out); } out.down = true; return out; } } else cpuFor(st, 'tall', false, dt); // (somebody piled them up: lower, with the hammer)
    if (L && h <= 3) {
      const near = Math.abs(cx - spot) < 12, away = b.x > last * T; if (near && b.hot > 0.3 && away) { st.rush = true; out.right = true; out.jump = !CPU.last[p.id].jump; return out; }
      if (near || away) { cpuSteer(out, p, spot, 6); return go(out); } }
    if (!L && !cpuOn(o.id) && cpuFor(st, 'bare', Math.abs(cx - left) < 30, dt) > 2.5) cpuSay(p, 'Put a few bricks in front of the ball!', 3);
    cpuSteer(out, p, left, 8); return go(out);
  }
  function rider(st, p, dt) {
    const M0 = G.mst, m = M0.bucket.m, cx = cpuCx(p), mid = m.x + 52, x = N(p), out = {}; if (!p.grounded) { out.jump = p.vy < 0; cpuSteer(out, p, st.ax || mid, 5); return out; }
    const jumpTo = (tx, near) => { st.ax = tx; const d = tx - cx; if (d > 0) out.right = true; else out.left = true; if (near) out.jump = !CPU.last[p.id].jump; return out; };
    if (m.on[0]) { if (!M0.pressed && Math.abs(m.x + 52 - 164.9 * T) < 16 && Math.abs(m.y - BY.plinth[2] * T) < 26) return jumpTo(168.5 * T, cx > m.x + 80); if (x > 183 && m.y > BY.gy - 26 && m.x + 52 > 188 * T) return jumpTo(193.6 * T, cx > m.x + 76); cpuSteer(out, p, mid, 10); return out; }
    if (x < 152) { if (Math.abs(m.y - BY.gy) < 24 && Math.abs(mid - 152.9 * T) < 22) return jumpTo(mid, cx > 149.6 * T); cpuSteer(out, p, 149 * T, 8); return out; }
    if (x > 166 && x < 171) { if (!M0.pressed) { cpuSteer(out, p, 168.5 * T, 6); return out; } if (M0.gate >= 1 && Math.abs(m.y - BY.plinth[2] * T) < 26 && Math.abs(mid - 164.9 * T) < 20) return jumpTo(mid, cx < 167.7 * T); cpuSteer(out, p, 167.6 * T, 6); return out; }
    if (x > 190) { out.right = true; return out; }
    // on top of a tower, fallen out of the bucket: back in as soon as it hangs beside it
    const f = cpuFeet(p), d = mid - cx, gap = Math.abs(d) - 52; if (Math.abs(M0.cab.v) < 60 && gap > -30 && gap < 2.4 * T && m.y > f - 1.6 * T && m.y < f + 4.5 * T) return jumpTo(mid, gap < 1.3 * T || (d > 0 ? cx > (Math.floor(cx / T) + 1) * T - 12 && !M().solid(Math.floor(cx / T) + 1, Math.floor(f / T)) : cx < Math.floor(cx / T) * T + 12 && !M().solid(Math.floor(cx / T) - 1, Math.floor(f / T))));
    if (!cpuOn(1 - p.id) && cpuFor(st, 'fetch', true, dt) > 2) cpuSay(p, 'Fetch me with the bucket, please!', 3); return out;
  }
  cpuBrain('brickyard', { think(st, p, o, dt) { if (!p.alive) { st.leap = null; return {}; } return p.id ? crane(st, p, dt) : builder(st, p, o, dt); } });
})();
