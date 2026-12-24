/* Pip & Bo - Computer partner: 14-3 Tar Pit Pull (js/levels/world14/tar-pit-pull.js). It pulls whoever is stuck, goes first over
   a pit when the person waits, jumps in when the person is across, and heaves on the beat. */
'use strict';

(() => {
  const N = q => cpuCx(q) / T, feet = q => cpuFeet(q), S = p => G.mst.s[p.id];
  const standRow = (c, near) => { let b = null; for (let r = 5; r < 38; r++) { const ch = tile(c, r + 1); if (ch === '#' && tile(c, r) !== '#' && (b === null || Math.abs(r - near) < Math.abs(b - near))) b = r; } return b; };
  // walk to column x on firm ground (pits are crossed by the parts below, never by this)
  function go(st, p, x, tol = 6) {
    const at = N(p), near = Math.round(feet(p) / T) - 1, d = Math.sign(x - at), out = {};
    if (Math.abs(x - at) * T <= tol) return out;
    if (!p.grounded) { out.jump = p.vy < 0; cpuSteer(out, p, x * T, tol); return out; }
    const c = Math.floor(at + d * Math.min(10, Math.abs(x - at))), r = standRow(c, near); if (r === null) { cpuSteer(out, p, x * T, tol); return out; }
    return cpuNav(st, p, Math.abs(x - at) <= 10 ? x * T : (c + 0.5) * T, (r + 1) * T, { tol });
  }
  const air = (out, p, x, dead = 5) => { out.jump = p.vy < 0; cpuSteer(out, p, x, dead); return out; };
  // from one bank of Little Horn's pit to the other over what floats in the middle (her back, or the log she left behind)
  function cross(st, p, x, m) {
    const out = {}, cx = cpuCx(p), mid = m.x + m.w / 2, d = Math.sign(x - cx), key = d > 0 ? 'right' : 'left', e = d > 0 ? 99 * T : 107 * T;
    if (p.onMover === m) { out[key] = true; if ((d > 0 && p.x + p.w > m.x + m.w - 8) || (d < 0 && p.x < m.x + 8)) out.jump = !CPU.last[p.id].jump; return out; }
    if (!p.grounded) return air(out, p, (cx - mid) * d > 14 ? x : mid, 5);
    if (m.off || (m.sink || 0) > 0.5) return Math.abs(cx - e) > 60 ? go(st, p, (e - d * 40) / T, 10) : out;
    if (Math.abs(cx - e) > 70) return go(st, p, (e - d * 40) / T, 10);
    out[key] = true; if ((d > 0 && p.x + p.w > e - 5) || (d < 0 && p.x < e + 5)) out.jump = !CPU.last[p.id].jump; return out;
  }
  const act = p => (S(p).m === 'pull' ? true : !CPU.last[p.id].act);

  // where a vine that nobody holds will hang in `t` seconds (somebody who just let go leaves it swinging wildly)
  const swung = (v, w, q, dt) => { const w2 = 1500 / v.L; w.om = (w.om + ((Math.sin((G.time + q) * Math.sqrt(w2) + v.i) * 0.26 - w.th) * 1.2 - w2 * Math.sin(w.th)) * dt) * Math.exp(-0.7 * dt); w.th = clamp(w.th + w.om * dt, -1.2, 1.2); return v.x + Math.sin(w.th) * v.L; };
  const willBe = (v, t) => { if (v.by) return 1e9; const w = { th: v.th, om: v.om }; let x = v.hx; for (let q = 0; q < t; q += 0.03) x = swung(v, w, q, 0.03); return x; };
  // letting go of the vine `v` now: does the flight end at the vine `n`?
  const meets = (v, n) => {
    if (n.by) return false; const w = { th: n.th, om: n.om }, sp = v.om * v.L, dt = 1 / 60; let x = v.hx, y = v.hy + 1, vx = clamp(sp * Math.cos(v.th) * 1.05, -420, 420), vy = -sp * Math.sin(v.th) * 0.8 - 330;
    for (let q = 0; q < 1.1; q += dt) {
      const hx = swung(n, w, q, dt), hy = n.y + Math.cos(w.th) * n.L; if (Math.abs(x - hx) < 17 && Math.abs(y + 2 - hy) < 24) return true;
      const d = x < hx - 4 ? 1 : x > hx + 4 ? -1 : 0; vx = approach(vx, d * PHYS.maxRun, (d ? PHYS.accA : PHYS.fricA) * dt); vy += PHYS.g * dt; x += vx * dt; y += vy * dt; if (y > TARPIT.gy) return false;
    }
    return false;
  };
  // swing over a pit on the vines `list` (from left to right), landing past `far`
  function swing(st, p, list, edge, far) {
    const M = G.mst, s = S(p), out = {}, cx = cpuCx(p);
    if (s.m === 'vine') { const v = s.v; out.right = v.om >= 0; out.left = !out.right; const n = list.map(i => M.vines[i]).find(q => !q.torn && q.hx > v.hx + 40 && q !== v); if (n && s.t < 12 ? s.t > 0.4 && v.om > 0.1 && meets(v, n) : v.th > 0.72 && v.om > 0.25 && s.t > 0.4) { out.left = false; out.right = true; out.jump = !CPU.last[p.id].jump; } return out; }
    const next = list.map(i => M.vines[i]).find(v => !v.torn && v.hx > cx - 14 && !(s.last === v && s.cd > 0));
    if (!p.grounded) { if (cx > far - 150 || !next) { out.right = true; out.jump = p.vy < 0; return out; } return air(out, p, next.hx, 4); }
    if (cx < edge - 95) return go(st, p, (edge - 80) / T, 12);
    if (st.run || (next && Math.abs(willBe(next, (edge - cx) / 235 + 0.6) - edge - 106) < 30)) { st.run = true; out.right = true; if (p.x + p.w > edge - 5) { out.jump = !CPU.last[p.id].jump; st.run = false; } } else if (cx > edge - 60) out.left = true;
    return out;
  }
  const wade = (st, p, edge) => { const out = { right: true }; if (p.grounded && p.x + p.w > edge - 5) out.jump = !CPU.last[p.id].jump; else if (!p.grounded) out.jump = p.vy < 0; return out; };

  function logs(st, p, dt) {
    const M = G.mst, out = {}, cx = cpuCx(p), on = p.onMover && p.onMover.kind === 'log' ? p.onMover : null, spots = M.logs.filter(m => !m.off && m.sink < 0.66 && m !== on).map(m => ({ x: m.x + 38, m })).concat([{ x: 78 * T, b: 1 }, { x: 94.2 * T, b: 1 }]);
    const next = spots.filter(q => q.x > cx + (p.grounded ? 34 : -34)).sort((a, b) => a.x - b.x)[0];
    if (!p.grounded) { const g = st.tgt && spots.find(q => q.m ? q.m === st.tgt.m : q.x === st.tgt.x), q = g && g.x > cx - 40 ? g : next; if (!q) { out.right = true; return out; } return air(out, p, q.x, 6); }
    st.tgt = next;
    const edge = on ? on.x + on.w : cx < 77 * T ? 63 * T : 80 * T, solid = !on && ((cx < 63 * T) || (cx > 77 * T && cx < 80 * T));
    if (!on && !solid) { out.right = true; return out; }
    if (solid && cx < edge - 50) return go(st, p, (edge - 24) / T, 8);
    const gap = next ? next.x - (next.b ? 14 : 30) - (p.x + p.w) : 999;
    if (gap < 118 || (on && on.sink > 0.8 && gap < 170)) { out.right = true; if (p.x + p.w > edge - 6 || gap < 92) out.jump = !CPU.last[p.id].jump; } else if (on) cpuSteer(out, p, on.x + on.w - 14, 5); else cpuSteer(out, p, edge - 16, 5);
    return out;
  }

  function heave(st, p, o, info, left0, dt) {
    const M = G.mst, h = M.heave, out = {}, two = M.phase === 'cling', oi = h.at.indexOf(o.id); let i = info.partnerCpu ? (left0 ? p.id : 1 - p.id) : oi >= 0 ? 1 - oi : st.hi !== undefined ? st.hi : p.id; st.hi = i;
    // (it takes the vine the person is not at, and then stays there: it only goes to the other one when the person stops at this one)
    if (!info.partnerCpu && oi < 0 && o.alive) { const n = Math.abs(cpuCx(o) - h.hand[0]) < Math.abs(cpuCx(o) - h.hand[1]) ? 0 : 1, at = Math.abs(cpuCx(p) - h.hand[i]) < 24; if (!at || cpuFor(st, 'mine', n === i && o.grounded && Math.abs(cpuCx(o) - h.hand[i]) < 26, dt) > 1.2) i = 1 - n; } st.hi = i;
    const x = h.hand[i], cx = cpuCx(p), c = M.calf;
    if (!two && (cx - c.x) * (x - c.x) < 0) return cross(st, p, x, M.back); // over her back to the other side
    if (Math.abs(cx - x) > 14) { if (!p.grounded) return air(out, p, x, 6); return go(st, p, x / T, 8); }
    if (oi < 0) cpuSay(p, 'Grab the other vine!', 2); else if (h.t > 1.12 && !h.hit[h.at.indexOf(p.id)]) out.act = !CPU.last[p.id].act;
    return out;
  }

  function ride(st, p, o, info) {
    const M = G.mst, r = M.ride, s = S(p), so = S(o), out = {}; if (s.m === 'drag') { out.right = true; cpuSay(p, 'Pull me in!', 2); return out; } if (s.m !== 'ride' || !r) return out;
    if (o.alive && so.m === 'drag') out.act = true;
    for (const w of TARPIT.way) { if (M.smashed.has(w)) continue; if (w.k === 'r') { const d = w.x - r.x; if (d > 70 && d < (info.partnerCpu ? (p.id ? 190 : 260) : 215) && r.ch <= 0 && r.cool <= 0) out.act = !CPU.last[p.id].act; } else { const d = w.x - 13 - (s.x + p.w), e = 0.15 * r.v; if (d < e && d > -44) out.jump = s.ry > 0 || !CPU.last[p.id].jump; } }
    return out;
  }

  cpuBrain('tarpit', {
    think(st, p, o, dt, info) {
      const M = G.mst; if (!p.alive || !M.s) return {};
      const s = S(p), so = S(o), x = N(p), ox = o.alive ? N(o) : st.ox || 0, out = {}, solid = p.grounded && !p.onMover; st.ox = ox;
      if (M.phase === 'ride' || M.phase === 'swallow') return ride(st, p, o, info);
      if (s.m === 'fly') return out;
      if (s.m === 'tar') { const right = !(ox < x - 0.5 && o.alive && so.m !== 'tar' && !(M.phase === 'calf' && x > 63 && ox < 63)); out[right ? 'right' : 'left'] = true; if (cpuFor(st, 'help', !(M.rope && M.rope.to === p), dt) > 1.2) cpuSay(p, 'Hold pull to get me out!', 2); return out; }
      if (s.m === 'pull') { out.act = true; return out; }
      // a person who keeps landing in the tar beside the vine: after two pulls back to where they started, go over first
      // and pull them across from there
      const pit = [0, 1].find(i => x * T < TARPIT.pits[i][0] && ox * T < TARPIT.pits[i][1] && x > (i ? 27 : 0));
      if (st.pit !== pit) { st.pit = pit; st.dips = 0; } if (so.m === 'tar' && st.som !== 'tar') st.dips++; st.som = so.m;
      const mine = pit !== undefined && !info.partnerCpu && st.dips > 2, clear = mine && !(pit ? [1, 2] : [0]).some(i => M.vines[i].torn || M.vines[i].by);
      if (clear && p.grounded && !p.onMover && (so.m === 'tar' || so.m === 'free')) { cpuSay(p, 'I’ll go first!', 2); return pit ? swing(st, p, [1, 2], 37 * T, 55 * T) : swing(st, p, [0], 18 * T, 27 * T); }
      // (sitting on Little Horn while the friend is still behind the empty hole: down again, only from the ground can it pull)
      if (s.m === 'ride') { if (ox < 107 && M.phase === 'mount') out.act = act(p); else cpuSay(p, 'Hop on!', 2); return out; }
      // somebody is stuck: pull
      if (o.alive && so.m === 'tar' && p.grounded) {
        if (MODES.tarpit.canPull(M, p) === 'p' && (!p.onMover || (p.onMover.sink || 0) < 0.45 || Math.abs(ox - x) < 4)) { out.act = act(p); return out; }
        if (solid && Math.abs(ox - x) > 3) { const pit = TARPIT.pits.find(q => ox * T > q[0] && ox * T < q[1]), e = pit && (x * T < pit[0] ? pit[0] / T - 0.8 : pit[1] / T + 0.8); if (pit && Math.abs(e - x) < 14 && !TARPIT.pits.some(q => q !== pit && (q[0] / T - x) * (q[0] / T - e) < 0)) return Math.abs(e - x) > 0.4 ? go(st, p, e, 8) : out; }
      }
      if (M.phase === 'cling' || M.phase === 'home') return M.phase === 'cling' ? heave(st, p, o, info, true, dt) : out;
      if (so.m === 'vine' && cpuFor(st, 'hang', so.m === 'vine' && !info.partnerCpu, dt) > 3.5) cpuSay(p, so.v.th > 0.5 || Math.abs(so.v.om) > 1.1 ? 'Jump off at the far side!' : 'Swing! Left, right, left...', 2.2); else if (so.m !== 'vine') cpuFor(st, 'hang', false, dt);
      const lead = info.partnerCpu ? p.id === 0 : true, wait = k => { const busy = M.vines.some(v => v.by === o) || !o.grounded || so.m !== 'free'; return !info.partnerCpu && ox > k - 5 && cpuFor(st, 'polite', !busy, dt) < 2.5; };
      if (s.m === 'vine') return s.v.i ? swing(st, p, [1, 2], 37 * T, 55 * T) : swing(st, p, [0], 18 * T, 27 * T);
      // 1 the first pit
      if (x < 26.9) { if (ox > 26.9 && o.alive) return M.vines[0].torn || so.m === 'free' ? wade(st, p, 18 * T) : go(st, p, 16.4); if (s.m === 'vine' || (!p.grounded && x > 17.5)) return swing(st, p, [0], 18 * T, 27 * T); if (!lead || wait(18)) return go(st, p, p.id ? 13.4 : 15.2); return swing(st, p, [0], 18 * T, 27 * T); }
      if (ox < 26.9 && x < 36.9) { if (cpuFor(st, 'call', !o.alive || so.m === 'free', dt) > 1) cpuSay(p, 'Jump in! I’ll pull you out.', 2.4); return go(st, p, 29.6); }
      // 2 the raft
      const R = M.raft;
      if (x < 55) {
        const over = ox > 55; // (also while the friend is on the way back from a gulp)
        if (!p.grounded && over && R.x > 50.6 * T && x > 50.2) return air(out, p, 56.2 * T, 6);
        // both of them on the raft, or this one alone while the friend stays on the bank, and nobody on the other side to reel it in:
        // step off again and swing over
        if (solid || x > 39) st.leave = false; else if (st.leave && !p.grounded) { out.left = true; out.jump = p.vy < 0; return out; }
        if (p.onMover === R && cpuFor(st, 'idle', lead && !over && R.x < TARPIT.raft.x0 + 16 && so.m !== 'vine' && !M.vines[1].torn && !M.vines[2].torn, dt) > 2) { st.leave = out.left = true; if (R.on[o.id]) cpuSay(p, 'Stay here, I’ll swing over!', 2.4); if (p.x < R.x + 12) out.jump = !CPU.last[p.id].jump; return out; }
        if (p.onMover === R) { const snag = TARPIT.snags.find(c => c * T > p.x + p.w - 4 && c * T - p.x - p.w < 200); if (snag !== undefined) { if (cpuCx(p) > R.x + 26) out.left = true; if (snag * T - (p.x + p.w) < 30) { out.left = false; out.right = true; out.jump = !CPU.last[p.id].jump; } return out; } if (R.x > 50.6 * T) { out.right = true; if (p.x + p.w > R.x + R.w - 6) out.jump = !CPU.last[p.id].jump; return out; } cpuSteer(out, p, R.x + 40, 8); if (cpuFor(st, 'reel', Math.abs(R.v || 0) < 10, dt) > 1) cpuSay(p, 'Reel me in!', 2); return out; }
        if (s.m === 'vine' || (!p.grounded && x > 37 && !(over && x > R.x / T - 2 && x < (R.x + 160) / T))) { if (s.m !== 'vine' && over && feet(p) > TARPIT.gy - 120 && Math.abs(cpuCx(p) - R.x - 48) < 110) return air(out, p, R.x + 48, 6); return swing(st, p, [1, 2], 37 * T, 55 * T); }
        if (!p.grounded) { const past = TARPIT.snags.find(c => p.x < (c + 1) * T && p.x + p.w > c * T - 60); return air(out, p, past !== undefined ? Math.max((past + 1) * T + 14, R.x + 20) : R.x + 44, 6); }
        if (over) { if (R.x > 37 * T + 14 && solid) { if (x < 34 || x > 36.4) return go(st, p, 35.4); out.act = act(p); return out; } out.right = true; return x < 35.6 ? go(st, p, 36, 8) : out; }
        if (!lead || wait(37)) return go(st, p, p.id ? 33.6 : 35);
        return swing(st, p, [1, 2], 37 * T, 55 * T);
      }
      if (ox < 55 && x < 62.9) { if (R.on[o.id]) { if (x < 55.6 || x > 60.5) return go(st, p, 58.6); if (MODES.tarpit.canPull(M, p) === 'raft') out.act = act(p); return out; } if (cpuFor(st, 'call2', o.alive && so.m === 'free', dt) > 1) cpuSay(p, 'Get on the raft!', 2.4); return go(st, p, 57.4); }
      // 3 the logs. It never runs on alone: it waits on the island, and again behind the second pit, until a person is over too
      const hole = M.phase === 'mount' ? M.logs[M.logs.length - 1] : M.back, late = hole.late;
      const behind = !info.partnerCpu && solid && (M.phase === 'calf' || M.phase === 'mount') && (x > 77 && x < 80 ? ox < 76.8 : x > 93 && x < 99 && ox < 92.8);
      if (cpuFor(st, 'behind', behind && so.m === 'free', dt) > 2.5) cpuSay(p, ox < 55 ? 'Wait for the raft!' : 'Hop from log to log!', 2.4);
      if (behind) return go(st, p, x < 80 ? 78 : 94);
      // the friend fell back to the logs while it is already past Little Horn's pit: it comes back over, to where it can pull
      const back = !info.partnerCpu && x > 99 && (M.phase === 'calf' || (M.phase === 'mount' && !late)); st.far = back ? (ox < 92.8 ? (st.far || 0) + dt : solid ? 0 : st.far) : 0;
      if (back && st.far > 2.5) { if (solid) cpuSay(p, 'Wait, I’ll come back!', 2.4); return cross(st, p, 97.6 * T, hole); }
      if (x < 93.2) { if (solid && ((x < 63 && ox < 55) || (x > 77 && ox < 76.8 && so.m === 'tar'))) return go(st, p, x < 63 ? 60 : 77.8); if (x < 61.5 && p.grounded) return go(st, p, 62.2, 8); return logs(st, p, dt); }
      // 4 Little Horn
      if (M.phase === 'calf') { if (!p.grounded && x < 98) return air(out, p, 95.5 * T); return heave(st, p, o, info, true, dt); }
      if (M.phase === 'mount') {
        if (x < 107) return late || (hole.off && x > 99) ? wade(st, p, 99 * T) : cross(st, p, 109 * T, hole);
        if (ox < 107) { cpuSay(p, late ? 'Jump in! I’ll pull you.' : 'Hop over the log!', 2); return p.grounded ? go(st, p, 108.2) : air(out, p, 109 * T); }
        const tx = M.calf.x + (p.id ? 10 : -14); if (!p.grounded) return air(out, p, tx, 4); if (Math.abs(cpuCx(p) - M.calf.x) > 64) return go(st, p, (M.calf.x - 52) / T, 10); cpuSteer(out, p, tx, 4); out.jump = !CPU.last[p.id].jump; return out;
      }
      return x > 107 ? go(st, p, 109.6 + p.id) : out;
    },
  });
})();
