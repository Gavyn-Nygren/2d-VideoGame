/* Pip & Bo - Computer partner: 6-3 Train Tracks (js/levels/world6/train-tracks.js). It looks at what lies ahead of the trains, the
   most urgent first, and does the one you are further away from; when you stand still it does them all, but for the jobs
   that take two. Nothing to do: it fills its arms at the crate and picks up tickets. It uses only what a person sees: the
   line, the things on it, the levers, the shadow of the cat's paw. */
'use strict';

(() => {
  const X = rlyHX, Y = rlyHY, tapAct = p => !CPU.last[p.id].act, V = RLY.run;

  // the lever stands for the other train, and that one is about to use it: let it go first. (A lever that stands right is no job
  // at all, even while the crossing is taken: the train waits by itself. Two who both kept turning it stood there for a minute)
  function rightOfWay(st, tr, d) { const o = st.trains[1 - tr.id], q = st.things.find(q => q.kind === 'signal' && q.on === st.sig); if (!o || !q || o.state !== 'run' || o.seg.id !== q.line || o.s > q.s) return false; const far = q.s - o.s; return far < d + 60 && !(o.block && o.block.d < far - 8); }

  // what is in the way of a train within `max` px, in order: { kind, d, t, x, y, key, need, ... }
  function ahead(st, tr, max, L) {
    if (tr.state === 'end' || tr.state === 'station' && tr.at.end) return; let seg = tr.seg, off = -tr.s, s0 = tr.s; const v = Math.max(46, tr.v), from = tr.state === 'station' ? 1.4 : tr.state === 'bump' ? 1 : 0, add = q => { q.t = q.d / v + from; q.tr = tr; L.push(q); };
    while (seg && off < max) {
      const lay = st.rail[seg.id]; let g = null; for (const i of seg.missing) { const d = off + i * RLY.piece; if (lay[i] || d < -10 || d > max || i * RLY.piece < s0 - 10) continue; if (g && i === g.to + 1 && g.n < 8) { g.to = i; g.n++; continue; } if (g) add(g); const c = rlyPiece(seg, i); g = { kind: 'gap', seg, i, to: i, n: 1, d, x: c.x, y: c.y, key: 'g' + seg.id + (seg.id === 'a8' ? '' : i) }; if (seg.id === 'a8' && L.filter(q => q.key === g.key).length > 0) { g = null; break; } } if (g) add(g);
      for (const q of st.on[seg.id]) {
        const s = q.kind === 'rock' && q.z > 0 && rlyNear(seg, q.x, q.y).d < q.r + 15 ? rlyNear(seg, q.x, q.y).s : q.kind === 'station' && !q.seen ? q.s : rlyStopAt(st, q); if ((q.kind === 'hold' || q.kind === 'ruler') && !q.done) { const a = q.s - q.half; if (off + a < max && off + q.s + q.half > -260) add({ kind: q.kind, q, d: Math.max(0, off + a), x: q.x, y: q.y, key: q.kind + q.i, need: q.need }); continue; } if (s < 0 || s < s0 - 40 || off + s > max) continue; if (q.kind === 'signal' && (st.sig === q.on || rightOfWay(st, tr, off + s))) continue;
        if (q.kind === 'station') { off += 110; if (q.end) { max = 0; } continue; } const b = q.kind === 'sheep' ? q.herd.filter(b => !b.off) : q.kind === 'drift' ? q.lumps.filter(b => !b.off) : [q]; add({ kind: q.kind, q, d: Math.max(0, off + s), x: b[0].x, y: b[0].y, of: b, key: q.kind + (q.i === undefined ? 'f' + Math.round(q.seed + q.r) + (q.key || (q.key = Math.round(q.x))) : q.i), need: q.both && q.kind === 'rock' ? 2 : 1 });
      }
      if (seg.j) { const w = st.sw[seg.id]; if (!w.past && off + seg.len < max && (!w.set || w.sq === 'come' || w.sq === 'sit')) add({ kind: 'lever', w, d: off + seg.len, x: w.lever[0], y: w.lever[1], key: 'l' + seg.id }); if (!w.set && off + seg.len > 260) { off += seg.len; s0 = 0; seg = RLYS[seg.j.good]; continue; } }
      off += seg.len; s0 = 0; seg = rlyNext(st, seg);
    }
  }
  // a job left to the other one that keeps a train waiting: after a moment the computer says what it is, then it does it itself, even
  // if it has to let go of a bridge for it. (It held one for five minutes while two rails were missing right behind it.)
  const CALL = { gap: 'Rails, please!', sheep: 'Shoo them off!', drift: 'Clear the snow!', rock: 'Push the rock!', lever: 'Pull the lever!', signal: 'Pull the lever!', hold: 'Hold the bridge!', ruler: 'Hold the bridge!' };
  const same = (a, j) => a.kind === j.kind && (a.kind === 'gap' ? a.seg === j.seg && Math.abs(a.i - j.i) < 9 : a.key === j.key);
  function left(M, p, L, mine, his, busy, dt) {
    if (M.take) { const j = L.find(j => same(M.take, j)); if (j) return M.take = j; M.take = null; }
    const j = his && his !== mine && his.need !== 2 && his.d < 80 ? his : null; if (!j || j.key !== M.leftKey) { M.leftKey = j ? j.key : ''; M.leftT = 0; return mine; }
    M.leftT += dt; if (M.leftT > 1.6 && CALL[j.kind] && M.called !== j.key) { M.called = j.key; cpuSay(p, CALL[j.kind], 2.2); } if (M.leftT > (busy ? 6 : 3)) { M.leftT = 0; return M.take = j; } return mine;
  }
  const crateOf = st => { const A = st.trains[0], k = A.cars.indexOf('crate'); return A.state === 'bump' || k < 0 || (st.pull && st.stock <= 0) ? null : rlyCar(A, k); };
  // seconds until hero h could be at work on job j (a gap needs rails in the arms)
  function cost(st, p, j, still) { const h = st.hero[p.id], c = crateOf(st); let x = X(p), y = Y(p), t = h.stun; if (j.kind === 'gap' && h.rails < Math.min(j.n, 3)) { if (c) { t += rlyDist(x, y, c.x, c.y) / V + 0.5; x = c.x; y = c.y; } else t += 3; } return t + rlyDist(x, y, j.x, j.y) / V + (still ? 4 : 0); }

  // steers to (x, y), round houses and round the trains
  function go(st, p, x, y, out, tol = 7, thru = false) {
    let gx = x, gy = y; const px = X(p), py = Y(p), D = rlyDist(px, py, x, y); if (D < tol) return true;
    if (!thru) { // round the trains: the shortest way over the corners at their ends
      const cars = [], N = [[px, py], [x, y]]; for (const tr of st.trains) { if (tr.state === 'end') continue; const n = tr.cars.length; for (let k = 0; k < n; k++) { const c = rlyCar(tr, k); if (c.h < 0.9) cars.push(c); } const a = rlyCar(tr, 0), b = rlyCar(tr, n - 1), f = 52 + tr.v * 0.6; for (const s of [-1, 1]) N.push([a.x + Math.cos(a.a) * f - Math.sin(a.a) * s * 34, a.y + Math.sin(a.a) * f + Math.cos(a.a) * s * 34], [b.x - Math.cos(b.a) * 50 - Math.sin(b.a) * s * 34, b.y - Math.sin(b.a) * 50 + Math.cos(b.a) * s * 34]); }
      const free = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1; for (const c of cars) { if (rlyDist(c.x, c.y, x, y) < 27) continue; const w = (c.x - a[0]) * dx + (c.y - a[1]) * dy, u = clamp(w / l, 0, 1); if (w > 0 && rlyDist(c.x, c.y, a[0] + dx * u, a[1] + dy * u) < 27) return false; } return true; };
      if (!free(N[0], N[1])) { const D0 = N.map(() => 1e9), from = N.map(() => 0), done = []; D0[0] = 0; for (;;) { let k = -1; N.forEach((_, i) => { if (!done[i] && D0[i] < 1e9 && (k < 0 || D0[i] < D0[k])) k = i; }); if (k < 0 || k === 1) break; done[k] = true; N.forEach((q, i) => { if (done[i]) return; const d = D0[k] + rlyDist(N[k][0], N[k][1], q[0], q[1]) + 12; if (d < D0[i] && free(N[k], q)) { D0[i] = d; from[i] = k; } }); } if (D0[1] < 1e9) { let k = 1; while (from[k]) k = from[k]; gx = N[k][0]; gy = N[k][1]; } } }
    let dx = gx - px, dy = gy - py; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    for (const [sx, sy, rx, ry] of RLY_SOLID) { const u = (px - sx) / (rx + 26), w = (py - sy) / (ry + 20); if (u * u + w * w < 1 && (sx - px) * dx + (sy - py) * dy > 0) { const nx = u / (rx + 26), ny = w / (ry + 20), m = Math.hypot(nx, ny) || 1, tx = -ny / m, ty = nx / m, s = tx * dx + ty * dy >= 0 ? 1 : -1; dx = tx * s + nx / m * 0.25; dy = ty * s + ny / m * 0.25; } }
    // (over the ruler between the tables: along its middle)
    const [e0, e1, em] = RLY.edge; if ((px - e0 + 30) * (x - e0) < 0 || px > e0 - 60 && px < e1 + 40 && Math.abs(x - px) > 20) { if (Math.abs(py - em) > 16 && px > e0 - 70 && px < e1 + 60) { dx = Math.abs(py - em) > 24 ? 0 : dx; dy = Math.sign(em - py); } }
    if (rlyIce(px, py)) { dx -= p.vx / V * 0.5; dy -= p.vy / V * 0.5; }
    if (Math.abs(dx) > 0.3) out[dx > 0 ? 'right' : 'left'] = true; if (Math.abs(dy) > 0.3) out[dy > 0 ? 'down' : 'up'] = true; return false;
  }
  const rlyIce = (x, y) => { const [ex, ey, a, b] = RLY.ice; return (x - ex) * (x - ex) / (a * a) + (y - ey) * (y - ey) / (b * b) < 1; };

  function fetch(st, M, p, out) { const c = crateOf(st), h = st.hero[p.id]; if (st.pull) return pull(st, M, p, out); if (!c || c.h > 0.4) return false; const side = Y(p) < c.y ? -1 : 1; go(st, p, c.x + Math.cos(c.a) * 10, c.y + side * 30, out, 8, rlyDist(X(p), Y(p), c.x, c.y) < 90); return h.rails < RLY.cap; }
  // the last part: rails from behind the train
  function pull(st, M, p, out) {
    const A = st.trains[0], h = st.hero[p.id], q = st.loose.slice().sort((a, b) => rlyDist(a.x, a.y, X(p), Y(p)) - rlyDist(b.x, b.y, X(p), Y(p)))[0]; if (q && rlyDist(q.x, q.y, X(p), Y(p)) < 200) { go(st, p, q.x, q.y, out, 6); return true; }
    const c = crateOf(st); if (c && st.stock > 3 && rlyDist(c.x, c.y, X(p), Y(p)) < 330) { go(st, p, c.x, c.y + (Y(p) < c.y ? -28 : 28), out, 8, rlyDist(X(p), Y(p), c.x, c.y) < 90); return true; }
    const end = A.s - rlyTail(A) - 30; let best = null, bd = 1e9; for (const id of ['a8', 'a7']) { const S = RLYS[id], top = Math.min(S.n - 1, Math.floor((id === A.seg.id ? end : id === 'a7' ? S.len + end : -99) / RLY.piece) - 1); for (let i = top; i >= Math.max(0, top - 22, id === 'a7' ? S.n - 16 : 0); i--) if (st.rail[id][i]) { const c = rlyPiece(S, i), d = rlyDist(c.x, c.y, X(p), Y(p)) + (id === 'a7' ? 90 : 0); if (d < bd) { bd = d; best = c; } } } if (!best) return false; go(st, p, best.x, best.y, out, 5); return true;
  }

  cpuBrain('train', {
    think(M, p, o, dt, info) {
      const st = G.mst, out = {}; if (!st || !st.trains || !p.alive || st.phase === 'end') return out; const h = st.hero[p.id], ho = st.hero[o.id], A = st.trains[0], x = X(p), y = Y(p), sk = info.skill === undefined ? 1 : info.skill; if (h.stun > 0) return out;
      // look out: the paw, a falling rock, an engine
      const c = st.cat; if ((c.s === 'aim' && c.t > 0.25 + (1 - sk) * 0.4 || c.s === 'down') && rlyDist(x, y, c.x, c.y) < RLY.cat.r + 26) { const a = Math.atan2(y - c.y, x - c.x || 0.1); go(st, p, c.x + Math.cos(a) * 130, c.y + Math.sin(a) * 130, out, 4); return out; }
      for (const q of st.things) if (q.kind === 'rock' && q.z > 0 && rlyDist(x, y, q.x, q.y) < q.r + 34) { const a = Math.atan2(y - q.y, x - q.x || 0.1); go(st, p, q.x + Math.cos(a) * 110, q.y + Math.sin(a) * 110, out, 4); return out; }
      for (const tr of st.trains) if (tr.v > 14 && tr.state === 'run') { const e = rlyCar(tr, 0), dx = x - e.x, dy = y - e.y, u = dx * Math.cos(e.a) + dy * Math.sin(e.a), w = -dx * Math.sin(e.a) + dy * Math.cos(e.a); if (u > 0 && u < 34 + tr.v * 0.55 && Math.abs(w) < 22) { const s = w >= 0 ? 1 : -1; go(st, p, x - Math.sin(e.a) * s * 60 + Math.cos(e.a) * 26, y + Math.cos(e.a) * s * 60 + Math.sin(e.a) * 26, out, 4, true); return out; } }
      const L = []; for (const tr of st.trains) ahead(st, tr, tr.id ? 820 : 980, L); L.sort((a, b) => a.t - b.t);
      // whose is which: the more urgent first, to the one who gets there sooner
      M.idle = Math.hypot(o.vx, o.vy) < 5 && !ho.hold && !(ho.stun > 0) ? (M.idle || 0) + dt : 0; const still = !info.partnerCpu && M.idle > 1.1; let mine = null, his = null; M.held = ho.hold ? (M.held || 0) + dt : 0; M.keep = Math.max(0, (M.keep || 0) - dt); const kept = M.keep > 0 && L.find(j => j.key === M.key), two = !kept && L.find(j => j.kind === 'rock' && j.need === 2 && j.t < 6 && rlyDist(X(o), Y(o), j.x, j.y) < 70); if (kept) mine = kept; else if (two) { mine = his = two; } for (const j of L) { if (j === kept) continue; if (mine && his) break; if ((j.kind === 'hold' || j.kind === 'ruler') && !(j.q.up > 0.3) && j.t - Math.max(cost(st, p, j, false), j.need === 2 ? cost(st, o, j, false) : 0) > 1.6) continue; if (j.need === 2) { if (!mine && (j.t < 5.5 || L.length < 2 || L[0] === j)) mine = j; if (!his) his = j; continue; } if (j.kind === 'hold' && !mine && !his) { const a = rlyDist(x, y, j.x, j.y), b = rlyDist(X(o), Y(o), j.x, j.y); const both = ho.hold && j.q.spots.includes(ho.hold); if (both && (M.held > 1 || M.key !== j.key)) { his = j; continue; } if (h.hold || both) { mine = j; continue; } /* (a tap of the other one's button doesn't take the bridge out of its hands) */ } const a = mine ? 1e9 : cost(st, p, j, false) - (M.key === j.key ? 0.5 : 0), b = his ? 1e9 : cost(st, o, j, still) + (p.id ? 0.01 : 0) - (info.partnerCpu && M.other === j.key ? 0.5 : 0); if (a <= b) mine = j; else his = j; }
      mine = left(M, p, L, mine, his, h.hold || mine && mine.t < 5, dt); M.other = his && his.key; if (!mine && his && st.phase === 'desk' && his.kind === 'gap') mine = his; const key = mine ? mine.key : ''; if (key !== M.key) { M.key = key; M.keep = mine && mine.kind !== 'hold' ? 3 : 0; M.wait = 0.1 + (1 - sk) * 0.35; } M.wait = Math.max(0, (M.wait || 0) - dt); if (M.wait > 0 && !h.hold) return Object.assign(out, M.was || {}, { act: false });
      M.was = out; if (h.hold && !(M.take && mine === M.take && M.take.q !== st.bridges.find(q => q.spots.includes(h.hold)))) { // hold on while a train is near; let go when none is
        const q = st.bridges.find(q => q.spots.includes(h.hold)), j = L.find(j => j.q === q); out.act = !q.done && !!j && (j.t < 4 || j.d < 130); if (q.need === 2 && q.n < 2 && out.act && cpuFor(M, 'both', true, dt) > 2.4) { cpuSay(p, 'Take the other end!', 2.4); M._for_both = 0; } return out; }
      // the last part: one pulls and throws, the other lays
      if (st.phase === 'desk' && h.rails >= 4 && X(o) > x + 170 && ho.rails < 3 && !st.toss.length && rlyDist(x, y, X(o), Y(o)) < 500 && !(ho.stun > 0) && !still && x < rlyCar(A, 3).x + 40) { out.act = tapAct(p); if (st.n.toss < 2) cpuSay(p, 'Catch!', 1.4); return out; }
      if (!mine) { // spare time: full arms, then tickets on the way, else a little ahead of the train
        const e = rlyCar(A, 0); if (h.rails < 6 && (st.pull || crateOf(st) && L.some(j => j.kind === 'gap'))) { if (fetch(st, M, p, out)) return out; }
        const t = Pickups.list.filter(q => !q.by && q.x > e.x - 60 && q.x < e.x + 640 && rlyDist(q.x, q.y, x, y) < rlyDist(q.x, q.y, X(o), Y(o)) + 60).sort((a, b) => rlyDist(a.x, a.y, x, y) - rlyDist(b.x, b.y, x, y))[0]; if (t && st.phase !== 'desk') { go(st, p, t.x, t.y + 6, out, 5); return out; } go(st, p, e.x + 150, clamp(e.y + (p.id ? 74 : -64), RLY.top + 10, RLY.bottom - 10), out, 26); return out; }
      // got stuck somewhere? a step to the side, and think again
      if (!M.at || rlyDist(M.at[0], M.at[1], x, y) > 34) { M.at = [x, y]; M.atT = 0; } M.atT += dt; if (M.atT > 3.5) { M.atT = 0; M.shake = 0.45; M.dir = Math.floor(Math.random() * 4); M.rock = null; M.keep = 0; M.fill = false; } if (M.shake > 0) { M.shake -= dt; out[['left', 'right', 'up', 'down'][M.dir]] = true; return out; }
      const q = mine.q;
      if (mine.kind === 'lever') { if (rlyDist(x, y, mine.x, mine.y) < RLY.lever - 10) { if (!mine.w.set) out.act = tapAct(p) && mine.w.t > 0.25; } else go(st, p, mine.x - 8, mine.y + 16, out, 8); return out; }
      if (mine.kind === 'signal') { if (rlyDist(x, y, RLY_SIG[0], RLY_SIG[1]) < RLY.lever - 10) { const other = st.trains[1 - mine.tr.id], b = other && L.find(j => j.tr === other); out.act = tapAct(p) && st.sigT > 1.2; } else go(st, p, RLY_SIG[0], RLY_SIG[1] + 18, out, 8); return out; }
      if (mine.kind === 'sheep' || mine.kind === 'drift') { const b = mine.of.slice().sort((a, c) => rlyDist(a.x, a.y, x, y) - rlyDist(c.x, c.y, x, y))[0]; go(st, p, b.x, b.y, out, 4); return out; }
      if (mine.kind === 'rock') { const n = rlyNear(RLYS[q.line], q.x, q.y), a = rlyAt(RLYS[q.line], n.s).a, nx = -Math.sin(a), ny = Math.cos(a); const dot = h => (q.x - X(h)) * nx + (q.y - Y(h) + 6) * ny; if (M.rock !== mine.key || (st.t - (M.rockT || 0)) > 1) { M.rock = mine.key; M.push = false; M.side = dot(q.both && (q.by[o.id] || !info.partnerCpu || p.id) ? o : p) >= 0 ? 1 : -1; } M.rockT = st.t; const s = M.side, R = q.r + 14, off = q.both ? (p.id ? 13 : -13) : 0, tx = q.x - nx * s * R + Math.cos(a) * off, ty = q.y - ny * s * R + 6 + Math.sin(a) * off;
        const front = ((x - q.x) * nx + (y - 6 - q.y) * ny) * s; if (rlyDist(x, y, tx, ty) < 15 || M.push && front < -8 && rlyDist(x, y, q.x, q.y) < R + 14) { M.push = true; go(st, p, q.x + nx * s * 60 + Math.cos(a) * off, q.y + ny * s * 60 + Math.sin(a) * off, out, 2, true); if (q.both && !q.by[o.id] && cpuFor(M, 'heavy', true, dt) > 2) { cpuSay(p, 'Push with me!', 2.4); M._for_heavy = 0; } return out; } M.push = false;
        if (front > -q.r * 0.6) { const u = ((x - q.x) * Math.cos(a) + (y - q.y) * Math.sin(a)) >= 0 ? 1 : -1; go(st, p, q.x + Math.cos(a) * u * (R + 18) - nx * s * (q.r * 0.6 + 14), q.y + Math.sin(a) * u * (R + 18) - ny * s * (q.r * 0.6 + 14), out, 6); } else go(st, p, tx, ty, out, 4); return out; }
      if (mine.kind === 'hold' || mine.kind === 'ruler') { const S = q.spots.filter(s => s.by !== o.id).sort((a, b) => rlyDist(a.x, a.y, x, y) - rlyDist(b.x, b.y, x, y)); let s = S[0]; if (q.need === 2 && S.length === 2) s = q.spots[rlyDist(q.spots[0].x, q.spots[0].y, x, y) - rlyDist(q.spots[1].x, q.spots[1].y, x, y) < rlyDist(q.spots[0].x, q.spots[0].y, X(o), Y(o)) - rlyDist(q.spots[1].x, q.spots[1].y, X(o), Y(o)) + (p.id ? 0.1 : 0) ? 0 : 1]; if (!s) return out; if (rlyDist(x, y, s.x, s.y) < RLY.hold - 14) { if (mine.t < 4 || mine.d < 130) out.act = true; } else go(st, p, s.x, s.y, out, 8, mine.kind === 'ruler'); return out; }
      // a gap: enough in the arms, then along it
      const seg = mine.seg, near = rlyDist(x, y, mine.x, mine.y), want = Math.min(mine.n, st.phase === 'desk' ? 6 : 5), room = mine.t - cost(st, p, mine, false); if (h.rails === 0 || M.fill && h.rails < want) { M.fill = true; if (st.pull && x > rlyCar(A, 0).x + 40 && X(o) < rlyCar(A, 2).x && !still && (info.partnerCpu || ho.rails > 0 || st.toss.length) && cpuFor(M, 'front', true, dt) < 6) { const f = rlyPiece(seg, Math.min(seg.n - 1, mine.i)); go(st, p, f.x + 60, f.y + 40, out, 16); return out; } if (fetch(st, M, p, out)) return out; } if (h.rails >= want) { M.fill = false; cpuFor(M, 'front', false, dt); }
      let b = null, bd = 1e9; for (let i = mine.i; i <= mine.to; i++) if (!st.rail[seg.id][i]) { const c = rlyPiece(seg, i), d = rlyDist(c.x, c.y, x, y) + (i - mine.i) * 10; if (d < bd) { bd = d; b = c; } } if (b) go(st, p, b.x, b.y, out, 3, near < 60); return out;
    },
  });
})();
