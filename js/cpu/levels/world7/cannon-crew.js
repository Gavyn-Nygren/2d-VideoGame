/* Pip & Bo - Computer partner: 7-1 Cannon Crew (js/levels/world7/cannon-crew.js). It takes the job you leave it. On the deck
   it brings what the castle needs to the funnel, swats what comes near and shoos the goose off your head; at the gun it looks
   along the way a ball would fly, like the dots on the screen, and picks the shot that brings down most. */
'use strict';

(() => {
  const M0 = () => MODES.cannon, cx = cannonCx, tapAct = p => !CPU.last[p.id].act, tapJump = p => !CPU.last[p.id].jump, up = (st, p) => st.tor.y - cannonFt(p);
  const flagged = (st, b) => st.flags.some(f => f.b === b && !f.down && f.stop === st.stop), total = b => b.stones.length;

  // how good is a shot of this type at angle a: { s: score, b: what it meets }
  function rate(st, a, type) {
    const P = M0().path(st, a, type, 2.5), S = CANNON_SHOTS[type], reach = (S.reach || S.r) * 0.8, B = st.bridge, D = st.door; let s = 0, end = P.pts.length;
    for (let i = 3; i < P.pts.length; i++) {
      const [x, y] = P.pts[i], t = i / 60; if (D && D.hp > 0 && Math.abs(x - D.x) < 20) { const y1 = 592 + Math.sin((D.t + t) * 1.25) * 96; if (Math.abs(y - y1) < 66) return { s: type === 'iron' || type === 'chain' ? 42 : 105, b: null, t }; }
      if (st.stop < 4 && S.reach) { for (const f of st.flags) if (!f.down && f.stop === st.stop) { const fx = f.b.x + f.x, y1 = f.b.y + f.y; if (Math.abs(x - fx) < reach && y > y1 - f.h - reach && y < y1 + 4) s = Math.max(s, 95); } if (s) return { s, b: null, t }; }
      if (st.stop === 1 && !B.cut && !S.blast) { const [x0, y0] = M0().bridgeTip(st), [x1, y1] = B.chains[0]; if (S.reach && cannonSeg(x, y, x0, y0, x1, y1) < reach) return { s: 120, b: null, t }; if (cannonSeg(x, y, x0, y0, B.hinge[0], B.hinge[1]) < 17) return { s, b: null, t }; }
      if (st.stop === 2 && !S.blast && !st.bell.off && Math.hypot(x - st.bell.x, y - st.bell.y - 22) < S.r + 14) return { s: 96, b: null, t };
      if (st.stop === 4) { const K = st.keep.b, dx = K.vx * t, dy = K.vy * t; if (S.reach) for (const r of st.ropes) if (!r.cut && r.on >= 1) { const [x0, y0, x1, y1] = M0().rope(st, r); if (cannonSeg(x - dx, y - dy, x0, y0, x1, y1) < reach * 0.8) return { s: 110, b: null, t }; } }
    }
    const h = P.hit; if (S.roll && !h && P.x > st.tor.x + 480) { const b = RUIN.list.find(b => b.left > 9 && flagged(st, b)); if (b && P.x < b.x) return { s: 88, b, t: P.t }; }
    if (!h) return { s, b: null, t: P.t }; const b = h.b, u = b.y - P.y; if (b.hard) return { s, b, t: P.t };
    if (S.blast) { if (st.stop === 4) { let d = 1e9; for (const r of st.ropes) if (!r.cut) { const q = M0().rope(st, r); d = Math.min(d, cannonSeg(P.x, P.y, ...q)); } return { s: d < 44 ? 100 : 34, b: null, t: P.t }; } for (const k of st.kegs) if (!k.dead && Math.hypot(k.x - P.x, k.y - P.y) < 70) return { s: 130, b, t: P.t }; return { s: flagged(st, b) ? 80 - Math.abs(u - b.h * 0.3) * 0.2 + (1 - b.left / total(b)) * 20 : 5, b, t: P.t }; }
    if (flagged(st, b)) { if (b.slim) s = Math.max(s, u > b.h * 0.5 ? 92 - (b.x - 4120) * 0.03 : 50); else s = Math.max(s, 72 - Math.min(Math.abs(u - 34), ...st.flags.filter(f => f.b === b && !f.down).map(f => Math.abs(u - f.foot) + 6)) * 0.32 + (1 - b.left / total(b)) * 45) * (type === 'chain' ? 0.5 : 1); }
    else if (type !== 'chain' && st.flags.some(f => !f.down && f.stop === st.stop && f.b.x > b.x)) s = Math.max(s, 38 - Math.abs(u - 30) * 0.03 + (1 - b.left / total(b)) * 8);
    if (type !== 'chain' && st.eggs.some(e => !e.by && e.b === b && Math.hypot(e.b.x + e.x - P.x, e.b.y + e.y - 10 - P.y) < 26)) s += 26; return { s, b, t: P.t };
  }
  // the best angle, looked for a few at a time
  function plan(st, M, type) {
    if (M.type !== type || !M.best) { M.type = type; M.k = 0; M.cand = null; M.best = M.best && M.type === type ? M.best : { s: -1, a: 24 }; }
    { const a = -32 + M.k * 2, r = rate(st, a, type), near = r.s - Math.abs(a - st.gun.a) * 0.12; if (!M.cand || near > M.cand.v) M.cand = { v: near, s: r.s, a, b: r.b }; if (++M.k > 56) { M.k = 0; M.best = M.cand; M.cand = null; M.fresh = (M.fresh || 0) + 1; } }
  }
  const turn = (out, st, a, tol) => { const d = a - st.gun.a; if (Math.abs(d) > tol) out[d > 0 ? 'jump' : 'down'] = true; return Math.abs(d) <= tol; };

  function gun(st, M, p, dt, info) {
    const out = {}, h = st.hero[p.id], g = st.gun, sk = info.skill === undefined ? 1 : info.skill, F = st.fire; if (h.lock || p.stun > 0) return out;
    if (F) {
      if (F.s !== 'in') { if (F.s === 'wait') turn(out, st, 40, 2); return out; } let best = null; const H = st.honk; M.fa = ((M.fa || 0) + 1) % 40;
      if (M.fa === 1 || M.hb === undefined) { for (let a = 0; a < 80; a += 2) { const P = M0().path(st, a, 'hero', 1.5); let d = 1e9; P.pts.forEach(([x, y], i) => { const t = i / 60, o = H.t + t, X = 5972 + Math.sin(o * 0.62) * 120, Y = 330 + Math.sin(o * 1.1) * 52; d = Math.min(d, Math.hypot(x - X, y - Y + 8)); }); if (!best || d < best.d) best = { a, d }; } M.hb = best; }
      if (turn(out, st, M.hb.a, 1.2) && F.t > 0.9 && M.hb.d < 34 && cpuFor(M, 'sure', true, dt) > 0.25 + (1 - sk) * 0.4) { out.act = tapAct(p); M._for_sure = 0; } return out;
    }
    if (st.phase === 'walk' || st.phase === 'lift' || st.phase === 'won') { // golden eggs under their balloons
      const e = st.floats.filter(f => !f.by && f.x > st.tor.x + 420 && f.x < st.tor.x + 900).sort((a, b) => a.x - b.x)[0]; if (e && !g.load.length) { const dx = e.x - st.tor.x - CANNON.gun[0], dy = st.tor.y - CANNON.gun[1] - e.y + 24, V = CANNON.V * 1.06, k = CANNON.g * dx * dx / (2 * V * V), q = dx * dx - 4 * k * (k + dy), a = q > 0 ? Math.atan((dx - Math.sqrt(q)) / (2 * k)) * 57.3 : 45; if (turn(out, st, a, 1.4)) out.act = true; } return out; }
    const type = g.load[0];
    if (!type) { // nothing loaded: peas for whatever is on its way
      M.best = null; const f = st.air.filter(f => !f.back && f.kind !== 'cheese' && f.x > st.tor.x + 340).sort((a, b) => a.x - b.x)[0] || st.raid && st.raid.s === 'in' && st.raid; if (f) { const t = Math.hypot(f.x - st.tor.x - 340, f.y - st.tor.y + 208) / 940, X = f.x + (f.vx || -200) * t, Y = f.y + (f.vy || 0) * t + 350 * t * t; const a = Math.atan2(st.tor.y - CANNON.gun[1] - Y + 450 * t * t, X - st.tor.x - CANNON.gun[0]) * 57.3; if (turn(out, st, a, 2.5) && cpuFor(M, 'pea', true, dt) > 0.12) out.act = true; } else cpuFor(M, 'pea', false, dt); return out;
    }
    if (!M0().left(st)) return out; plan(st, M, type); const B = M.best; if (!B || B.s < 0) return out; if (M.err === undefined) M.err = (Math.random() - 0.5) * (0.6 + (1 - sk) * 7);
    if (B.s < 30) { turn(out, st, 30, 3); if (cpuFor(M, 'none', true, dt) > 5) { out.act = tapAct(p); M._for_none = 0; } return out; } M._for_none = 0;
    const busy = RUIN.chunks.some(c => !B.b || c.b === B.b) || B.b && B.b === M.shotAt && st.clock - (M.shotT || 0) < 0.7; if (turn(out, st, clamp(B.a + M.err, CANNON.aMin + 1, CANNON.aMax - 1), 0.8) && !busy && g.cool <= 0 && cpuFor(M, 'aim', true, dt) > 0.14 + (1 - sk) * 0.5) { out.act = tapAct(p); if (out.act) { M._for_aim = 0; M.err = undefined; M.shotAt = B.b; M.shotT = st.clock; M.best = null; } } return out;
  }

  // over the three decks to x on level (118, 176, 262)
  function go(st, p, x, lev, out, tol = 6) {
    const X = cx(p) - st.tor.x, u = up(st, p), at = u > 230 ? 262 : u > 150 ? 176 : 118, to = x => cpuSteer(out, p, st.tor.x + x, tol);
    if (!p.grounded) { if (lev > 118 && u < 190 && X < 70) { out.right = true; out.jump = p.vy < 0; return; } if (lev === 262) { to(clamp(x, 110, 172)); out.jump = p.vy < 0; return; } to(x); return; }
    if (lev === at) { to(x); return; } if (at === 262) { to(lev === 118 ? 74 : x > 141 ? 214 : 74); return; } if (lev === 118) { to(x); return; }
    if (at === 118) { to(62); if (X > 40) out.jump = tapJump(p); return; } to(clamp(X, 112, 170)); if (X > 104 && X < 178) out.jump = tapJump(p);
  }

  function deck(st, M, p, o, dt, info) {
    const out = {}, h = st.hero[p.id], tr = st.tor, X = cx(p) - tr.x, sk = info.skill === undefined ? 1 : info.skill, F = st.fire, R = st.raid; if (p.stun > 0 || !p.alive) return out;
    if (F) { if (F.id === p.id || F.s === 'fall' || F.s === 'grab' || F.s === 'end') return out; if (st.seat < 0) { if (F.s === 'wait') { go(st, p, CANNON.seat - 16, 176, out); if (Math.abs(X - CANNON.seat) < 28) out.act = tapAct(p); } return out; } go(st, p, F.s === 'wait' ? CANNON.funnel : 200, 176, out, 5); return out; }
    // whatever flies at me
    const f = st.air.find(f => !f.back && Math.hypot(f.x + f.vx * 0.05 - cx(p), f.y + f.vy * 0.05 - p.y - 8) < 46); if (f && h.cd <= 0 && (f.kind !== 'bomb' || h.carry) && cpuFor(M, 'see', true, dt) > (1 - sk) * 0.2) out.act = tapAct(p); if (!f) M._for_see = 0;
    if (R && R.s === 'sit' && st.seat >= 0) { go(st, p, 250, 176, out); if (X > 232 && !out.act) out.act = tapAct(p); return out; }
    if (st.seat < 0 && cpuFor(M, 'free', true, dt) > (info.partnerCpu ? 0.3 : 1.5)) { if (h.carry && st.gun.load.length < CANNON.cap) { go(st, p, CANNON.funnel, 176, out, 5); return out; } go(st, p, CANNON.seat - 14, 176, out); if (Math.abs(X - CANNON.seat) < 28) out.act = tapAct(p); return out; } if (st.seat >= 0) M._for_free = 0;
    const full = st.gun.load.length >= CANNON.cap, bomb = st.items.find(q => q.kind === 'bomb' && q.fuse > 1.6), it = bomb || st.items.find(q => q.kind !== 'bomb');
    if (st.phase === 'walk' && !h.carry) { const e = st.floats.find(f => !f.by && f.x - tr.x < 300 && f.x - tr.x > 40 && f.y > tr.y - 410); if (e) { const d = e.x - tr.x; go(st, p, clamp(d, 100, 182), tr.y - e.y > 268 ? 262 : 176, out); if (p.grounded && Math.abs(d - X) < 40 && p.y - e.y > 10) out.jump = tapJump(p); return out; } }
    if (h.carry) { if (full) { if (h.carry === 'bomb' && h.fuse < 1.4) { go(st, p, 20, 118, out); return out; } go(st, p, 214, 176, out, 5); if (cpuFor(M, 'full', true, dt) > 7) { cpuSay(p, 'Loaded! Fire!', 2); M._for_full = 0; } } else { M._for_full = 0; go(st, p, CANNON.funnel, 176, out, 4); } return out; }
    if (it) { if (bomb && !M.said) { M.said = 1; cpuSay(p, 'A bomb! Thank you!', 2); } go(st, p, it.x, it.up, out, 4); return out; }
    const chain = st.stop > 0 && st.racks > 0 && (st.stop === 4 || st.stop === 1 && !st.bridge.cut || st.stop < 4 && (st.gun.load.length + (M.trips || 0)) % 4 === 3) && !(st.stop === 1 && st.gun.load.includes('chain')); if (chain) { go(st, p, CANNON.rack, 262, out, 5); return out; }
    go(st, p, CANNON.pile, 118, out, 5); return out;
  }

  // the partner stands in the way on the deck: over them in one jump
  function past(M, p, o, out, dt) {
    const tr = G.mst.tor, d = out.right ? 1 : out.left ? -1 : 0, q = M.over, X = cx(p) - tr.x;
    if (q) { q.t += dt; if (p.grounded && q.t > 0.12 || q.t > 1) M.over = null; else { const more = (cx(p) - cx(o)) * q.d < 40; return { left: q.d < 0 && more, right: q.d > 0 && more, jump: p.grounded ? tapJump(p) : p.vy < 0, act: out.act }; } }
    // (two who want past each other and hop at the same moment only bump: the next try waits a different while)
    if (Math.abs(X - (M.hopX === undefined ? 1e9 : M.hopX)) > 70) M.hops = 0;
    const by = (cx(o) - cx(p)) * d, went = Math.abs(X - (M.was === undefined ? X + 9 : M.was)); M.was = X;
    if (cpuFor(M, 'block', d && p.grounded && !out.jump && o.alive && by > 0 && by < 32 && Math.abs(cannonFt(o) - cannonFt(p)) < 30 && went < 0.3, dt) > 0.25 + ((M.hops || 0) * (0.23 + p.id * 0.18)) % 0.8) { M._for_block = 0; M.hops = (M.hops || 0) + 1; M.hopX = X; M.over = { d, t: 0 }; out.jump = tapJump(p); } return out;
  }

  cpuBrain('cannon', { think(M, p, o, dt, info) { const st = G.mst; if (!st.tor) return {}; const r = st.seat === p.id ? gun(st, M, p, dt, info) : past(M, p, o, deck(st, M, p, o, dt, info), dt); return r; } });
})();
