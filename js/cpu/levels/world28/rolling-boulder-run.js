/* Pip & Bo - Computer partner brain for 28-1 Rolling Boulder Run (mode 'boulderrun'). */
'use strict';

/* The course has a list of obstacles (st.c.O), each with the edge you come to and the edge you leave. The brain looks at
   the next one and at who holds the egg:
   - no egg: go first over the long gaps and the high steps, hold the lever, kick the rubble and the pillar
   - egg: wait at the edge until the other one is over, throw it, then follow; at doors and rubble just stand ready
   - the other one has free hands but does nothing for 2.5 s: throw them the egg and do the job itself
   Low beams: down. Spikes and falling rocks: wait for the beat. It never runs far ahead. On the scales it takes the pan
   that is free; in the coffin it hops at the edge, joins a big hop the moment the other one jumps, and ducks.
   It reads G.mst only, never the other player's keys. Alone it can't go on: the scales need one on each side, the coffin
   needs both, the big hops need both, and so does the egg at the end. */
(() => {
  const M = () => MODES.boulderrun;
  function chase(S, st, P, o, out, dt, info) {
    const m = M(), c = st.c, d = st.dir, has = m.holds(st, P), ohas = m.holds(st, o), x = P.x * d, ox = (o.m === 'lost' ? o.tx : o.x) * d, B = st.B, fr = d > 0 ? 'right' : 'left', bk = d > 0 ? 'left' : 'right', close = ['roll', 'crawl'].includes(B.m) ? (P.x - B.x) * d - BRR_R() : 999, tap = () => { if (!(S.tap > 0)) { out.act = 'tap'; S.tap = 0.34; } };
    const go = v => { if (v > 0) out[fr] = true; else if (v < 0) out[bk] = true; }, to = (X, r = 12) => { const D = X * d - x; if (Math.abs(D) > r) go(D); return Math.abs(D) <= r; }, jump = () => { out.jump = true; };
    if (!P.on) { go(1); if (P.vy < 0) out.jump = true; const q = S.hop; if (q && x > q + 40) { out[fr] = false; } return; } S.hop = null;
    // the boulder flies over the stairs: stay out of the next landing spot
    if (st.part === 3 && B.m === 'hop' && B.h) { const D = P.x - B.h.x1; if (Math.abs(D) < 130 && P.x < c.foot.x1 - 60) { if (D < -20) { go(-1); return; } } }
    // floor that has crumbled away just ahead
    const floor = X => c.S.some(s => s.part === st.part && !s.gone && !s.off && X >= s.x0 - 6 && X <= s.x1 + 6 && Math.abs(m.segY(s, clamp(X, s.x0, s.x1)) - P.y) < 70); if (!floor(P.x + d * 22) && floor(P.x + d * 150) && !c.O.some(q => q.part === st.part && ['gap', 'wide'].includes(q.k) && Math.abs(q.near - P.x) < 40)) { jump(); go(1); return; }
    const O = c.O.filter(q => q.part === st.part && q.far * d > x + 4 && !m.solved(q)).sort((a, b) => a.near * d - b.near * d), q = O[0]; let lead = x - ox;
    if (!q) { if (st.part === 3 || lead < 260 || close < 160) go(1); return; }
    const near = q.near * d - x, over = ox > q.far * d - 6; if (S.q !== q.id) { S.q = q.id; S.w = 0; }
    // jobs for free hands
    if (['door', 'rubble', 'pillar'].includes(q.k) && near < 560) {
      if (!has) { const D = q.door, up = D && (D.up > 0.97 || S.run === q.id);
        if (D) { if (up && (D.up > 0.25 || S.run === q.id)) { S.run = D.up > 0.12 ? q.id : null; go(1); return; } const L = q.lever, dx = L.x * d - x; if (L.up && P.y > L.y + 20) { const e = (L.x * d) - 64; if (x > L.x * d + 50 || x < e - 90 && x < L.x * d - 70) { to(L.x - d * 78, 8); } else if (x < e - 26 || P.y < L.y - 10) { go(1); if (x > e - 60) jump(); } else { if (x < L.x * d) { S.hop = L.x * d - 40; jump(); go(1); } else to(L.x - d * 90, 8); } return; } if (Math.abs(dx) > 14) { go(dx); return; } out.act = true; return; }
        const t = q.t, D2 = t.x * d - x; if (D2 > 48) { go(1); if (D2 < 90 && P.kick <= 0) tap(); } else { if (P.face !== d) go(1); tap(); } return; }
      if (q.door && (q.door.up > 0.9 || S.run === q.id && q.door.up > 0.25)) { S.run = q.id; go(1); return; } const stop = near - (q.k === 'pillar' ? 70 : 54); if (stop > 12) go(1); else if (stop < -16) go(-1); if (Math.abs(stop) < 200) S.w += dt; if (S.w > (info.partnerCpu ? 2.6 : 2.4) && o.m === 'run' && !o.pull && Math.abs(o.x - P.x) < 600) { S.w = 1; tap(); } return;
    }
    if (q.k === 'wide' || q.k === 'high') {
      const wall = q.k === 'high'; if (!has) { if (over && !ohas) { } if (near < (wall ? 40 : 15) && near > -2) { S.w += dt; if (!ohas || st.E.m !== 'held' || lead > -90 || S.w > 0.6 || close < 200) { jump(); go(1); S.hop = null; } return; } if (near > 0) { go(1); return; } return; }
      const stop = near - (wall ? 48 : 30); if (stop > 10) go(1); else if (stop < -14) go(-1); if (Math.abs(stop) < 80) { if (over && o.on && o.m === 'run') { S.th = (S.th || 0) + dt; if (S.th > 0.12) { tap(); S.th = 0; } } else { S.w += dt; if (S.w > 2.2 && Math.abs(o.x - P.x) < 500 && o.m === 'run') { S.w = 0; tap(); } } } return;
    }
    // over there with free hands while the other one still has the egg on this side: wait for the throw
    const back = c.O.filter(k => k.part === st.part && (k.k === 'wide' || k.k === 'high') && k.far * d <= x + 6 && k.far * d > ox - 0 && k.near * d < ox + 420).pop(); if (back && !has && ohas) { const X = back.far * d + 86; if (x < X - 12) go(1); else if (x > X + 40) go(-1); else out[bk] = P.face === d; if (Math.abs(o.x - P.x) < 330) { S.call = (S.call || 0) + dt; if (S.call > 1.6) { S.call = 0; tap(); } } return; }
    if (q.k === 'gap') { if (near < 16) { jump(); go(1); } else go(lead > 330 && close > 220 ? 0 : 1); return; }
    if (q.k === 'beam') { if (near < 120 && near > 40) go(1); else if (near <= 40) { out.down = true; go(1); return; } go(1); return; }
    if (q.k === 'spikes') { const t = q.t, w = (q.far - q.near) * d, v = has ? 225 : 260, u = ((st.t + Math.max(0, near) / v) / t.T + t.ph) % 1, need = (w + 26) / v / t.T, ok = u > 0.1 && u < 0.53 - need; if (near < -w - 4) { go(1); return; } if (near < 16) { if (ok || near < 2) go(1); else if (!has && u < 0.5) { jump(); go(1); } else go(near < 8 ? -1 : 0); } else if (near < 30 && !ok) go(0); else go(1); return; }
    if (q.k === 'rock') { const t = q.t, v = has ? 225 : 260, u = (st.t / t.T + t.ph) % 1, a = (u + Math.max(0, near - 8) / v / t.T) % 1, b = (u + (near + 84) / v / t.T); const hit = (lo, hi) => { for (const k of [0, 1]) if (hi + 1e-6 > 0.64 + k && lo < 0.78 + k) return true; return false; }; const danger = hit(u + Math.max(0, near) / v / t.T, b); if (near > 0 && near < 26 && danger) { go(near < 10 ? -1 : 0); return; } go(1); return; }
    go(lead > 330 && close > 220 ? 0 : 1);
  }
  const BRR_R = () => M().test.BRR.r;
  function scales(S, st, P, o, out, dt, info) {
    const m = M(), c = st.c, s = c.sc, has = m.holds(st, P), to = (X, r = 10) => { const D = X - P.x; if (Math.abs(D) > r) out[D > 0 ? 'right' : 'left'] = true; return Math.abs(D) <= r; }, hop = X => { out[X > P.x ? 'right' : 'left'] = true; if (P.on) out.jump = true; else if (P.vy < 0) out.jump = true; }, on = P.on;
    if (st.tip === 3) return; const steps = [[s.e + 40, s.y], [s.near, 0], [s.mid, 0], [s.far, 0]];
    if (st.tip === 0) { const pan = s.pan; const want = S.pan === undefined ? (S.pan = P.x < o.x - 4 || P.x === o.x && P.who ? 1 : 0) : S.pan, other = o.on === pan[want] && P.on !== pan[want]; if (other) S.pan = 1 - want; S.both = P.on === o.on && P.on === pan[S.pan] && !(info.partnerCpu && P.who) ? (S.both || 0) + dt : 0; if (S.both > 1) { S.both = 0; S.pan = 1 - S.pan; } /* (both in one pan: this one makes way) */ const X = S.pan ? s.far : s.near; if (!on) { out[(S.aim || X) > P.x ? 'right' : 'left'] = true; if (P.vy < 0) out.jump = true; if (Math.abs((S.aim || X) - P.x) < 24) { out.right = out.left = false; } return; }
      if (on === pan[S.pan]) { to(X, 20); return; } const L = on.x0, R = on.x1; if (X < P.x) { if (P.x < L + 18) { const next = [s.near, s.mid, s.far].filter(q => q < L)[0]; S.aim = next; hop(next); } else out.left = true; } else { if (P.x > R - 18) { const next = [s.far, s.mid, s.near].filter(q => q > R)[0]; S.aim = next; hop(next); } else out.right = true; } return; }
    const mine = s.pan[(st.pans || [])[P.who] ? 0 : 1], dir = mine === s.pan[0] ? -1 : 1; if (on === s.lap) { if (st.tip === 2 && !P.other) { const lo = s.pan[st.lowPan]; if (lo.y0 > s.top + 3 || o.on !== s.lap && lo.y0 > s.top + 3) { if (has) { if (Math.abs(P.x - (s.winch.x)) > 0) { if (!(S.tap > 0)) { out.act = 'tap'; S.tap = 0.6; } } } else if (to(s.winch.x, 10)) out.act = true; return; } } to(s.mid + (dir > 0 ? -34 : 34), 14); return; }
    // on my pan: when it is up, step off
    if (on) S.back = on !== mine; /* (hopping back to it from somewhere else: the other way) */ if (!on) { out[(S.back ? (mine.x0 + mine.x1) / 2 > P.x : dir > 0) ? 'right' : 'left'] = true; if (P.vy < 0) out.jump = true; return; } if (on === mine && mine.y0 < s.top + 4) { const e = dir > 0 ? mine.x1 - P.x : P.x - mine.x0; if (e < 16) out.jump = true; out[dir > 0 ? 'right' : 'left'] = true; return; } if (on === mine) to((mine.x0 + mine.x1) / 2, 16); else if (mine.y0 > on.y0 - 100) hop((mine.x0 + mine.x1) / 2); /* (else it hangs too high: wait to be carried there) */
  }
  function ride(S, st, P, o, out, dt, info) {
    const m = M(), S2 = st.sl, c = st.c; if (!S2 || S2.m !== 'go') return; const O = c.O.filter(q => q.part === 6 && q.far > S2.x - 50 && !(q.t && q.t.st)).sort((a, b) => a.near - b.near), q = O[0]; if (!q) return; const D = q.near - S2.x, front = P.seat;
    // join the other one's jump at once
    if (!S2.on && !S2.big && S2.hopBy === o.who && S2.hopT < 0.26 && O.some(k => k.k === 'big' && k.near - S2.x < 220 && k.far > S2.x)) { if (S2.hopT > (S.react = S.react || 0.05 + Math.random() * 0.09)) { out.jump = true; S.react = 0; } return; }
    const wait = info.partnerCpu ? (front ? 0 : 24) : 0; if (q.k === 'duck') { if (D < 90 + S2.vx * 0.1 && S2.x < q.far + 40) out.down = true; return; } if (!S2.on) return;
    if (q.k === 'hop') { const at = q.t ? 120 : 46; if (D < at - wait && D > -8) out.jump = true; } else if (q.k === 'big') { if (D < (info.partnerCpu ? 86 : 40) - wait && D > -8) out.jump = true; }
  }
  cpuBrain('boulderrun', {
    think(S, p, op, dt, info) {
      const st = G.mst, out = {}; if (!st.H || st.done) return out; const P = st.H[p.id], o = st.H[1 - p.id], m = M(); S.tap = Math.max(0, (S.tap || 0) - dt); if (P.m === 'flat' || P.m === 'lost' || P.m === 'show') return out;
      if (P.m === 'sled') { ride(S, st, P, o, out, dt, info); return out; }
      if (st.part === 1) { S.w1 = (S.w1 || 0) + dt; const E = st.c.egg0; if (st.E.m === 'stand') { if (info.partnerCpu ? P.who === 0 : S.w1 > 3) { if (P.x < E.x - 8) out.right = true; } else if (P.x < 640) out.right = true; } return out; }
      if (st.part === 5 || st.part === 4 && P.x < st.c.sc.e + 150 && !st.c.O.some(q => q.part === 4 && P.x > q.far - 4 && !m.solved(q))) { scales(S, st, P, o, out, dt, info); return out; }
      if (st.part === 7) { if (!st.show) return out; if (Math.abs(P.x - o.x) > 70) out[P.x < o.x ? 'right' : 'left'] = true; else out.act = m.holds(st, P) || true; return out; }
      if (st.part === 3 && P.x > st.c.foot.x0 - 90 && P.on) { if (P.x < st.c.foot.x0 + 190 - P.who * 60) out.right = true; return out; }
      chase(S, st, P, o, out, dt, info); return out;
    },
  });
})();
