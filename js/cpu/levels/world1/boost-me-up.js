/* Pip & Bo - Computer partner: 1-2 Boost Me Up (js/levels/world1/boost-me-up.js). It offers to be the one below; a person
   who stands still at the foot of a wall is offering too, and then the computer climbs on. */
'use strict';

(() => {
  const N = q => cpuCx(q) / T, feet = q => cpuFeet(q), near = (q, x, d) => Math.abs(cpuCx(q) - x) < d;
  const onHead = (r, c) => r.alive && c.alive && r.onPartner && Math.abs(feet(r) - c.y) < 3 && near(r, cpuCx(c), c.w), still = p => p.grounded && Math.abs(p.vx) < 8;
  const go = (st, p, x, row, tol = 6, o = {}) => cpuUnjam(st, p, cpuNav(st, p, x * T, row * T, Object.assign({ tol, r0: Math.max(0, Math.floor(Math.min(row, feet(p) / T)) - 6), r1: Math.min(116, Math.ceil(Math.max(row, feet(p) / T)) + 5) }, o)));

  // (they hop about right beside it: it doesn't press against them)
  function yieldTo(out, p, o) { const d = cpuCx(o) - cpuCx(p); if (o.alive && Math.abs(feet(o) - feet(p)) < 22 && Math.abs(d) < p.w + 4) { if (d > 0) out.right = false; else out.left = false; } return out; }
  // the one below: stand at x and wait for the partner to climb on. ride: jump once they are on
  function carry(st, p, o, x, row, ride, dt, info) {
    const f = row * T, at = near(p, x, 7) && (Math.abs(feet(p) - f) < 6 || (!p.grounded && st.rideT < 0)), out = {};
    if (onHead(p, o)) { st.rideT = 0; const wall = '#%'.includes(tile(Math.floor((p.x + p.w + 14) / T), Math.floor((feet(p) - 6) / T))); out.left = wall || cpuCx(p) <= cpuCx(o); out.right = !out.left; return out; } // (on their head by mistake: step off, never against the wall)
    if (!at) { st.rideT = 0; return go(st, p, x / T, row, 5, { noHop: true }); }
    if (onHead(o, p) && p.grounded) {
      st.rideT = (st.rideT || 0) + dt;
      if (ride) { if (st.rideT > (info.partnerCpu ? 0.3 : 0.6)) { out.jump = !CPU.last[p.id].jump; st.rideT = -0.6; cpuSay(p, 'Jump at the top!', 1.6); } else if (st.rideT > 0) cpuSay(p, 'Hold on...', 1); } else if (st.rideT > 2.5) cpuSay(p, 'Jump off my head!', 2);
    } else if (!p.grounded) out.jump = p.vy < 0; else { st.rideT = 0; if (cpuFor(st, 'waitHop', true, dt) > 1.2) cpuSay(p, 'Hop on my head!', 2.2); }
    cpuSteer(out, p, x, 6); return yieldTo(out, p, o);
  }
  // the one on top: climb on, then jump for (tx, up). ride: wait for the carrier's jump and jump again at its top
  function rideUp(st, p, o, tx, ride, dt, spotX, info) {
    const out = {}, spot = info.partnerCpu || !near(o, spotX, 46) ? spotX : cpuCx(o);
    if (!st.launch && p.grounded && !onHead(p, o) && near(p, spot, 26) && !near(o, spot, 9)) { const away = near(p, cpuCx(o), 40) ? Math.sign(cpuCx(p) - cpuCx(o)) || 1 : tx < spot ? 1 : -1; if (away > 0) out.right = true; else out.left = true; return out; }
    if (!info.partnerCpu && !st.launch && p.grounded && !onHead(p, o) && !onHead(o, p) && !near(o, spotX, 46) && near(p, spotX, 60)) return out;   // (they still walk about: wait right here, beside the place)
    if (st.launch) {
      if (p.grounded && cpuFor(st, 'launchG', true, dt) > 0.3) { st.launch = false; return out; } if (!p.grounded) cpuFor(st, 'launchG', false, dt);
      st.age = (st.age || 0) + dt; out.jump = (p.vy < 0 && !p.grounded) || st.age < 0.25; cpuSteer(out, p, tx, 3); return out;
    }
    if (onHead(p, o) && p.grounded) { if (near(o, spot, 10) && (ride ? !o.grounded && o.vy > -140 : still(o) && cpuFor(st, 'stand', true, dt) > 0.22)) { st.launch = true; st.age = 0; cpuFor(st, 'launchG', false, dt); out.jump = true; cpuSteer(out, p, tx, 3); } return out; }
    cpuFor(st, 'stand', false, dt); return hopOn(st, p, o, still(o) && near(o, spot, 12), dt);
  }
  // in the air, down onto their head. They walk on and it is over them already: along with them, or it trembles
  function over(out, p, o) { const x = cpuCx(o), d = o.vx > 0 ? 1 : -1; if (Math.abs(o.vx) > 60 && near(p, x, 40) && Math.abs(p.vx - o.vx) < 80) out[d > 0 ? 'right' : 'left'] = (cpuCx(p) - x) * d < 14; else cpuSeek(out, p, x, 2); }
  // walk up to the partner and hop onto their head
  function hopOn(st, p, o, ok, dt) {
    const out = {}, dx = cpuCx(o) - cpuCx(p);
    if (onHead(o, p)) { if (p.grounded && cpuFor(st, 'under', true, dt) > 0.5) { cpuSay(p, 'Let me hop on you!', 2); out['#%'.includes(tile(Math.floor((p.x - 14) / T), Math.floor((feet(p) - 6) / T))) ? 'right' : 'left'] = true; } return out; } cpuFor(st, 'under', false, dt);   // (they are on its head: out from under them)
    if (!p.grounded) { out.jump = p.vy < 0; over(out, p, o); return out; }
    if (onHead(p, o) || (!still(o) && Math.abs(dx) < (o.grounded ? 75 : 40) && Math.abs(feet(o) - feet(p)) < 130)) return out;   // (they hop or walk about right here: let them stop first)
    if (Math.abs(dx) > 36 || Math.abs(feet(o) - feet(p)) > 40) return go(st, p, (cpuCx(o) - Math.sign(dx || 1) * 30) / T, feet(o) / T, 6, { noHop: true });
    if (ok && !CPU.last[p.id].jump) { out.jump = true; cpuSeek(out, p, cpuCx(o), 2); } return out;
  }
  // a boost from `row` at spot (px). Does this one climb on?
  const rider = (st, p, o, info) => { if (info.partnerCpu) return p.id === 0; if (onHead(o, p)) st.iRide = false; else if (info.partnerIdle > 3 && still(o) && !onHead(p, o)) st.iRide = true; return !!st.iRide; };
  function boost(st, p, o, spot, tx, row, ride, dt, info) { if (rider(st, p, o, info)) return rideUp(st, p, o, tx, ride, dt, spot, info); st.launch = false; return carry(st, p, o, spot, row, ride, dt, info); }

  // Bramble Lane
  function lane(st, p, o, dt, info) {
    const M = G.mst, gy = 112, out = {}, L0 = BMU.lane[0] * T, L1 = (BMU.lane[1] + 1) * T;
    if (M.boots === null) { if (info.partnerCpu ? p.id === 1 : true) { if (cpuFor(st, 'boots', true, dt) > (info.partnerCpu ? 0 : 0.8)) return go(st, p, BMU.boots.x / T, gy, 4); return out; } return go(st, p, 26.8, gy, 8); }
    const low = BMU.low.map(([x, w]) => [x * T, (x + w) * T]), onLow = q => (feet(q) <= 110 * T + 3 && q.grounded && !q.onPartner ? low.find(b => cpuCx(q) > b[0] - 12 && cpuCx(q) < b[1] + 12) : null);
    if (M.boots === p.id) {
      const cx = cpuCx(p), b = onLow(o), oIn = MODES.boostmeup.inLane(o); if (cx > L1 + 26 || (N(o) > 63 && !onHead(o, p) && cx < L0)) return go(st, p, cx < L0 ? 65 : Math.max(65, N(p)), gy, 10);
      if (N(o) > 63 && !onHead(o, p)) { out.right = true; return stone(p, out); } // (left behind, and the boots came flying back: through on foot)
      if (b) { cpuSteer(out, p, b[1] + 18, 3); return stone(p, out); }
      if (!onHead(o, p)) { if (!o.grounded && o.alive && near(o, cx, 170)) { cpuSteer(out, p, clamp(cpuCx(o), cx - 40, cx + 60), 6); return stone(p, out); } if (oIn || cx > L0 - 6) { if (cpuFor(st, 'wait', true, dt) > 1.5) cpuSay(p, 'Hop back on!', 2); if (!o.alive || oIn) return out; } if (cpuFor(st, 'hopon', true, dt) > 1) cpuSay(p, 'Hop on, I’ll wade!', 2); return go(st, p, 32.2, gy, 5, { noHop: true }); }
      cpuFor(st, 'wait', false, dt); cpuFor(st, 'hopon', false, dt);
      // a hive swings ahead: go when the way is clear for as long as it takes
      for (const h of BMU.hives) { const d = h.x - cx; if (d < 108 || d > 128) continue; let hit = false; for (let k = 0; k <= 1.15; k += 0.05) { const [x, y] = BMU.hiveAt(h, G.time + k); if (Math.abs(cx + 146 * k - x) < 37 && Math.abs(p.y - 13 - y) < 39) hit = true; } if (hit) { if (cpuFor(st, 'hive', true, dt) > 0.4) cpuSay(p, 'Wait for it...', 1.2); return out; } }
      out.right = true; return stone(p, out);
    }
    // on top
    if (!o.alive) return out;
    if (N(p) > 61.9 && !onHead(p, o)) return p.grounded ? go(st, p, 66, gy, 10) : { right: true, jump: p.vy < 0 };
    const b = onLow(p);
    const gone = q => { if (cpuFor(st, 'gone', cpuCx(o) > q && !M.kick, dt) > 0.7) cpuSay(p, 'Wait! I need the boots!', 2.4); };
    // (the one below may walk on without a stop: along the bough with them, and off its end onto their head)
    if (b) { gone(b[1] + 60); const c = cpuCx(o); if (c > b[1] - (o.vx > 60 ? 34 : -8) && c < b[1] + 44) cpuSteer(out, p, c + Math.max(0, o.vx) * 0.06, 2); else cpuSteer(out, p, c > b[1] + 60 ? b[0] + 12 : Math.min(b[1] - 14, Math.max(c, b[0] + 14)), 4); return yieldTo(out, p, o); }   // (they are gone: wait where the hives don't reach)
    if (onHead(p, o)) { if (N(o) > 63.2) { out.right = true; out.jump = !CPU.last[p.id].jump; return out; } const q = low.find(b => b[0] - (p.x + p.w) > -4 && b[0] - (p.x + p.w) < 26); if (q && o.vx > 20) { st.hop = q; out.jump = true; out.right = true; } else st.hop = null; return out; }
    if (!p.grounded) { out.jump = p.vy < 0; if (st.hop) { const x0 = st.hop[0] + 26, c = cpuCx(o); if (cpuCx(p) < x0 - 4 || (o.vx > 60 && c > cpuCx(p) + 4)) out.right = true; else cpuSeek(out, p, clamp(c, x0, Math.max(x0, st.hop[1] - 12)), 5); return yieldTo(out, p, o); } over(out, p, o); return out; }
    st.hop = null; if (N(o) > 63 || cpuCx(o) > L0 + 30) { gone(L0 + 60); return go(st, p, 31.8, gy, 6); }
    return hopOn(st, p, o, still(o), dt);
  }
  function stone(p, out) { const e = BMU.stone[0] * T - (p.x + p.w); const e2 = p.x - (BMU.stone[0] + 1) * T; if (p.grounded && ((out.right && e > -2 && e < 22) || (out.left && e2 > -2 && e2 < 22))) out.jump = !CPU.last[p.id].jump; if (!p.grounded) out.jump = p.vy < 0; return out; }

  // the springy bough
  function spring(st, p, o, dt, info) {
    if (o.alive && o.grounded && feet(o) < 94 * T) { if (cpuFor(st, 'down', true, dt) > 1.2) cpuSay(p, 'Come down, it takes two!', 2.2); return go(st, p, 95.2, 108, 8); }
    const M = G.mst, m = M.spring.m, out = {}, up = q => q.alive && (q.onMover === m || (feet(q) <= 102 * T + 3 && N(q) > 89 && N(q) < 100.5)), me = up(p), them = up(o);
    if (M.spring.whip > 0 || (p.vy < -700 && !p.grounded && !st.launch)) { if (N(p) > 100.6) out.left = true; return out; }
    if (me) { const both = them || (o.alive && !o.grounded && feet(o) < m.y + 6 && Math.abs(cpuCx(o) - m.x - m.w / 2) < m.w / 2 + 12); /* (hopping about on it counts, or this one would run to and fro) */ st.launch = false; cpuSteer(out, p, m.x + (both ? (p.id ? 84 : 40) : 88), 5); if (!both && p.onMover === m && cpuFor(st, 'tip', true, dt) > 1) cpuSay(p, 'Jump on! It bends!', 2); return out; }
    if (them) { if (o.onMover !== m || M.spring.sag < 84) return go(st, p, 95.2, 108, 6); if (!p.grounded) { out.jump = p.vy < 0; cpuSteer(out, p, m.x + 36, 4); return out; } if (near(p, m.x + 24, 9)) { out.jump = !CPU.last[p.id].jump; return out; } return go(st, p, (m.x + 24) / T, 108, 5); }
    return boost(st, p, o, 92.6 * T, 92.6 * T, 108, true, dt, info);
  }

  // up the tree with the cat behind
  const rows = () => BMU.boughs;
  function level(st, q, k) { const key = 'ix' + k; if (q.alive && q.grounded) { const f = feet(q); let b = -1; rows().forEach(([, , r], i) => { if (f <= r * T + 4) b = i; }); st[key] = b; } return st[key] === undefined ? 1 : st[key]; }
  function climb(st, p, o, dt, info) {
    const M = G.mst, c = M.cat, i = level(st, p, 'me'), j = level(st, o, 'you'), R = rows();
    if (c.mode === 'sleep') {
      // the bough threw only one of us up, or the other one went back down: it takes two, so down again
      if (!p.grounded || !(cpuFor(st, 'alone', o.alive && o.grounded && feet(o) > 94 * T, dt) > 1.2)) return go(st, p, 92 + p.id * 2, 93, 8);
      cpuSay(p, 'Wait, I’ll come down!', 2); return go(st, p, 92.6, 108, 8);
    }
    if (i >= R.length - 1) { const out = {}; if (c.mode === 'climb' || c.mode === 'slip') { if (N(p) < 95) return go(st, p, 95.5, 46, 6); } cpuSteer(out, p, BMU.last.x + 215 + p.id * 62, 8); return cpuPast(st, p, out, dt); }
    if (!p.grounded && st.launch) return rideUp(st, p, o, st.tx, false, dt, st.tx, info);
    const n = R[i + 1], cur = R[Math.max(0, i)], tall = cur[2] - n[2] > 3, peg = M.pegs.find(g => g.y === n[2] * T && tall);
    // up there first: kick the ladder down
    const mine = M.pegs.find(g => g.y === (cur[2]) * T && !g.open); if (mine) return go(st, p, mine.x / T, cur[2], 5);
    if (i > j + 1 && !(c.y - feet(p) < 260)) return go(st, p, (cur[0] + cur[1] + 1) / 2, cur[2], 14);
    if (tall && !peg.open) { if (j > i) return go(st, p, (cur[0] + cur[1] + 1) / 2, cur[2], 20); const a = Math.max(cur[0], n[0]), b = Math.min(cur[1], n[1]) + 1, spot = (a + b) / 2 * T; st.tx = spot; if (j < i) return go(st, p, spot / T, cur[2], 8); return boost(st, p, o, spot, spot, cur[2], false, dt, info); }
    st.launch = false; const tx = clamp(N(p), n[0] + 1.2, n[1] - 0.2), mid = (n[0] + n[1] + 1) / 2; return go(st, p, tx + clamp(mid - tx, -1.5, 1.5), n[2], 14);
  }

  cpuBrain('boostmeup', {
    noIdleStop: true,   // (whoever holds a button, rides a basket or waits at a bell has nothing to press: they are not away)
    calm: true,
    think(st, p, o, dt, info) {
      if (!p.alive) return {};
      const M = G.mst, x = N(p), f = feet(p) / T, ox = o.alive ? N(o) : st.ox || x, of = o.alive ? feet(o) / T : st.of || f, out = {}; st.ox = ox; st.of = of;
      if (M.home) return out;
      if (M.fly) {
        if (M.fly.done[p.id]) { cpuSteer(out, p, BMU.nest.x + (p.id ? 60 : -60), 10); return out; }
        const g = Pickups.list.filter(q => q.gold && !q.by && q.y < p.y - 10 && (q.x > 101.7 * T) === !!p.id).sort((a, b) => b.y - a.y)[0]; cpuSteer(out, p, g ? g.x : BMU.nest.x, 6); return out;
      }
      if (f < 94 && x > 70) return climb(st, p, o, dt, info);
      const flies = st.launch && !p.grounded; // (on the way up over the edge of a wall: not there yet)
      // 1 the wall
      const top = (q, r) => x > 0 && r <= 108.1 && q >= 16.6 && q <= 22.4;
      if (Math.min(x, ox) < 17 && M.apple.on !== 'set') {
        if (top(x, f) && !flies) { if (M.apple.on === 'hang') return go(st, p, 20.4, 108, 6); return go(st, p, 20.8, 108, 8); }
        if (x > 22) return go(st, p, 24, 112, 10);
        if (top(ox, of) || ox > 17) { if (M.apple.on === 'hang' && cpuFor(st, 'app', true, dt) > 1.5) cpuSay(p, 'Bump that apple!', 2); return go(st, p, 13.6, 112, 6); }
        return boost(st, p, o, 16.55 * T, 18 * T, 112, false, dt, info);
      }
      if (x < 22.4) { st.launch = false; return go(st, p, x < 17 ? 18.5 : 24, x < 17 ? 108 : 112, 8); }
      if (ox < 22.4) return go(st, p, 25, 112, 10);
      // 2 the brambles
      if (Math.min(x, ox) < 62.6 || (onHead(p, o) && ox < 63.6)) return lane(st, p, o, dt, info);
      // 3 the roots
      const up = q => q <= 108.1, me = up(f) && x > 70.6 && !(flies && x < 74), them = up(of) && ox > 70.6, peg = M.pegs[0];
      if (!me || !them) {
        if (me) { if (!peg.open) return go(st, p, 72.6, 108, 5); return go(st, p, 76, 108, 10); }
        if (peg.open) { st.launch = false; return go(st, p, 73.6, 108, 8); }
        if (them) { if (cpuFor(st, 'peg', true, dt) > 1.5) cpuSay(p, 'Kick the ladder down!', 2); return go(st, p, 68, 112, 8); }
        return boost(st, p, o, 70.55 * T, 72.4 * T, 112, false, dt, info);
      }
      return spring(st, p, o, dt, info);
    },
  });
})();
