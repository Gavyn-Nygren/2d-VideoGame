/* Pip & Bo - Computer partner: 1-4 Rope, Chain & Bungee (js/levels/world1/rope-chain-bungee.js).
   It holds when you dangle, jumps when you jump, swings round you on the chain, and walks away from you to stretch the
   bungee. Two computers take turns by who is behind; next to a person it does the part the person isn't doing. */
'use strict';

(() => {
  const cx = q => cpuCx(q), feet = q => cpuFeet(q), M = () => MODES.bigclimb, tap = (p, out) => { if (!CPU.last[p.id].jump) out.jump = true; return out; };
  const solid = (x, y) => { const L = G.level.grid, r = Math.floor(y / T), c = Math.floor(x / T); return !!(L[r] && '#='.includes(L[r][c] || '.')); };
  const goatNear = (p, out) => { const g = G.mst.goat, d = (cx(p) - g.x) * g.f; if (g.st === 'charge' && p.grounded && d > 0 && d < 40 + (g.v + Math.max(0, -p.vx * g.f)) * 0.2 && Math.abs(feet(p) - g.y) < 40) tap(p, out); };
  // run to the right: up steps, over what comes rolling, and over gaps when there is ground to land on
  function run(p, out, gaps) { out.right = true; if (!p.grounded) { out.jump = p.vy < 0; return out; } const y = feet(p) - 6, x = cx(p); if (solid(x + 30, y) || solid(x + 16, y)) tap(p, out); if (gaps && !solid(x + 14, feet(p) + 8) && !solid(x + 14, feet(p) + 40)) tap(p, out); for (const b of G.mst.balls) if (b.x > x && b.x - x < 74 && Math.abs(b.y - cpuCy(p)) < 46) tap(p, out); return out; }
  const stand = (p, x, tol = 5) => { const out = {}; if (Math.abs(cx(p) - x) > tol || Math.abs(p.vx) > 60) cpuSeek(out, p, x, tol); return out; };

  // ---------- rope: gaps both jump at once
  const EDGE = [[29 * T, 33 * T], [36 * T, 40 * T], [43 * T, 47 * T], [58 * T, 61 * T]];
  function rope(st, p, o, dt, info) {
    const out = {}, S = G.mst, x = cx(p), ox = cx(o), l = S.lift;
    if (l.ph > 0 && l.ph < 9 || l.l === p.id || l.r === p.id) return lift(p, o, l);
    if (l.ph === 0 && !p.grounded && (l.l === o.id || l.r === o.id) && feet(p) > 48 * T + 18) { out.jump = true; return out; }
    if (!p.grounded && o.grounded && feet(p) > feet(o) + 26) { out.jump = true; cpuSteer(out, p, ox, 6); return out; }   // dangling: climb
    if (p.grounded && !o.grounded && feet(o) > feet(p) + 40) { cpuSay(p, 'I’ve got you!', 1.4); return stand(p, x < BC.lanes[1].x1 ? x : x, 90); }
    if (!p.grounded) { out.right = !st.hopL; out.left = !!st.hopL; out.jump = p.vy < 0; return out; }
    st.hopL = false; const both = o.grounded && Math.abs(ox - x) < 46;
    // the bridge: over it in one go
    if (x < 24 * T + 10) { if (x > 15.4 * T || (x > 15 * T && both)) { out.right = true; const q = S.planks[Math.floor((x + 24 - BC.bridge) / T)]; if (q && q.m.off && x < 23.6 * T) tap(p, out); return out; } return stand(p, 15.2 * T + p.id * 4, 5); }
    for (const [e, b] of EDGE) if (x < e + 10) {
      if (x < e - 46) { goatNear(p, out); if (x > ox + 80) return out; if (!out.jump) out.right = true; else out.right = S.goat.f < 0; return out; }
      const at = Math.abs(x - (e - 12)) < 9; goatNear(p, out); if (out.jump) return out; if (!at) return stand(p, e - 12, 6);
      if (cpuFor(st, 'across', o.grounded && ox > b - 16, dt) > 0.3) { out.right = true; return tap(p, out); }   // (they are over there already: after them)
      // they jumped without me, and hop on the taut rope before the far side: it is too short for that, so jump along
      if (!info.partnerCpu && cpuFor(st, 'hops', !o.grounded && ox > e + 24, dt) > 1.6 && o.vy < -200) { out.right = true; return tap(p, out); }
      const ready = o.grounded && Math.abs(ox - x) < 26; if (info.partnerCpu ? ready && Math.floor(S.t * 120) % 60 === 0 : (!o.grounded && o.vy < 0 && Math.abs(ox - x) < 70)) { out.right = true; return tap(p, out); }
      if (!info.partnerCpu && cpuFor(st, 'edge', ready, dt) > 0.7) cpuSay(p, 'Jump together!', 1.6); return out;
    }
    if (x > BC.lift.top && feet(p) < 40 * T || x > 79 * T) return stand(p, 85.6 * T + p.id * 14, 8);
    // the lift: first one over takes the near ring, the other the far one
    if (x < 73 * T + 12) { goatNear(p, out); if (out.jump) { out.right = S.goat.f < 0; return out; } if (S.goat.lane < 2 && S.goat.st !== 'leap' && x > 70 * T) { if (cpuFor(st, 'goat', S.goat.x > x && Math.abs(S.goat.x - x) < 90, dt) > 0 && st._for_goat < 2.5) return out; } if (x > ox + 80) return out; if (l.l === null && ox > x + 40 && x > 71 * T && l.r === null) { /* the other went first */ } if (l.l === null && l.r === null && info.partnerCpu && p.id === 1 && x > 70 * T) return stand(p, 70 * T, 8); if (x > 72.3 * T) { out.right = true; return tap(p, out); } out.right = true; return out; }
    // my friend took the far ring already: back to the near one
    if (l.r === o.id) { if (x > 76.9 * T) { out.left = true; return out; } out.left = true; st.hopL = true; return tap(p, out); }
    return stand(p, BC.lift.b, 4);
  }
  function lift(p, o, l) { const out = {}; if (l.ph === 0) { cpuSay(p, l.l === p.id ? 'Grab the other ring!' : 'Jump on the other ring!', 1.8); return out; } if (l.ph === 1) { const X = l.l === p.id ? BC.lift.a : BC.lift.b, y = p.y, q = Pickups.list.find(q => !q.by && Math.abs(q.x - X) < 50 && (l.l === p.id ? q.y > y && q.y < y + 100 : q.y < y + 26 && q.y > y - 90)); if (q) { if (q.x > X + 8) out.right = true; else if (q.x < X - 8) out.left = true; } return out; } if (l.r === p.id) { out.right = l.ph === 2; return out; } out.jump = l.ph === 2; return out; }

  // ---------- chain: round the one who stands
  const norm = a => Math.atan2(Math.sin(a), Math.cos(a));
  // push along the circle: d = 1 clockwise (from the left over the top), -1 the other way
  function push(out, th, d) { const vx = -Math.sin(th) * d, vy = Math.cos(th) * d; if (Math.abs(vx) > 0.5) out[vx > 0 ? 'right' : 'left'] = true; if (vy < -0.42) out.jump = true; else if (vy > 0.42) out.down = true; return out; }
  const S0 = 2640, K = q => Math.round((cx(q) - S0) / 140), spot = k => S0 + 140 * k;
  function chain(st, p, o, dt, info) {
    const out = {}, S = G.mst, x = cx(p), ox = cx(o), ck = S.crank, H0 = G.held, mine = H0 && H0.hanger === p.id, holds = H0 && H0.hanger === o.id;
    if (x > 146 * T) return ox < 146 * T && !(o.grounded && feet(o) < 32 * T) ? stand(p, Math.max(x, 147 * T) + 8, 90) : stand(p, BC.post[1] + 26 + p.id * 14, 8);
    if (p.onMover && p.onMover.kind === 'pad') { const m = p.onMover, mx = m.x + m.w / 2; if (m.y < 940 && mx > BC.wheel.x - 60) { out.right = true; if (mx > BC.wheel.x + 30 && m.y > 928) tap(p, out); return out; } return stand(p, mx, 6); }
    if (x > 138 * T && feet(p) < 32 * T && p.grounded) { out.right = true; return out; }
    if (mine) {
      const th = norm(H0.th);
      st.past = x > 3876 || (st.past && x > 3800);   // (over the end of the ledge, or beside it: back to them, all the way)
      // up above them: along the chain, straight onto their head (only down, or up and sideways, swings you to and fro on one spot)
      if (st.past && ox < 130 * T && th < 0.2 && th > -2.95) { out.down = th < -0.35; if (Math.abs(Math.cos(th)) > 0.35) out[Math.cos(th) > 0 ? 'left' : 'right'] = true; return out; }
      if (st.past || ox > 138 * T || (o.onMover && o.onMover.kind === 'pad')) { if (o.onMover && o.onMover.kind === 'pad') { if (feet(o) < 960) return push(out, th, th > 0 && th < 1.57 ? -1 : 1); out.jump = true; return out; } if (ox > 138 * T) { out.jump = true; out.right = true; return out; } if (o.grounded) { out.jump = true; cpuSteer(out, p, ox, 4); return out; } return out; }
      // hanging still at the cliff on a short chain: no swing will come of that, so up the rock and once more
      const mv = Math.abs(x - (st.hx || 0)) + Math.abs(feet(p) - (st.hy || 0)); st.hx = x; st.hy = feet(p); if (cpuFor(st, 'limp', mv < 0.15 && x < BC.mill.edge + 70 && (ck.st === 'hook' || S.posts[S.posts.length - 1].up >= 1), dt) > 0.7) st.upT = 1.4; if ((st.upT = (st.upT || 0) - dt) > 0) { out.jump = true; cpuSteer(out, p, ox, 4); return out; }
      // short after some climbing, it doesn't reach the crank: let it out again first
      if (ck.st === 'hook' && th > -0.6 && th < 2.2 && H0.len < BC.len.chain - (st.out ? 5 : 26)) { st.out = true; out[th > 0.45 ? 'down' : 'right'] = true; return out; }
      if (ck.st === 'hook') st.out = false;
      if (ck.st === 'hook') return th > -0.36 && th < 2 ? push(out, th, -1) : th < -0.5 ? push(out, th, 1) : out;
      if (S.posts[S.posts.length - 1].up < 1 && ox < BC.mill.edge + 20) return Math.abs(th + 0.12) < 0.1 ? out : push(out, th, th > -0.12 ? -1 : 1);   // wait in the air for the first post
      const k = K(o); if (st.under === undefined) st.under = k === 3 || k === 4; if (k === 2 && th > 1.2 && x < BC.mill.edge + 60) st.under = true;   // (against the cliff there is no way over: under then)
      // the chain is short after some climbing and does not reach the next post: up beside it and let it out again
      if (th > -0.07 && th < 1.2 && H0.len < BC.len.chain - 14) st.out = true;
      if (st.out) { if (H0.len > BC.len.chain - 5 || th < -2.2) st.out = false; else if (th > -0.5) return push(out, th, -1); else { out[Math.cos(th) > 0 ? 'right' : 'left'] = out.jump = true; return out; } }
      if (st.under) { if (th < -0.12 && th > -1) st.down = true; else if (th > 0.25) st.down = false; return st.down ? out : push(out, th, -1); } if (th > -0.07 && th < 1.2) return out; return push(out, th, 1);
    }
    st.under = undefined; st.down = st.out = st.past = false; if (!p.grounded) { if (holds) return out; if (st.hop) { cpuSeek(out, p, spot(st.hop), 6); out.jump = p.vy < 0 && (st.hop !== 4 || feet(p) > BC.mill.y - 46); return out; } if (st.air) { out.jump = st.air > 0; out.down = st.air < 0; } else if (K(p) > 1 && x < 3740) cpuSeek(out, p, spot(K(p)), 8); return out; } st.air = 0; st.hop = 0;
    if (holds) { if (x < BC.mill.edge + 20 && ck.st === 'hook') return stand(p, BC.mill.edge + 2, 3); return stand(p, K(p) >= 1 && x < 3770 ? spot(K(p)) : x, 7); }
    const iFront = Math.abs(x - ox) < 8 ? p.id === 1 : x > ox;
    if (ck.st === 'hook' || ck.st === 'fly') {
      // one holds at the edge, the other swings out for the crank
      let hang = info.partnerCpu ? p.id === 0 : st.hang; if (!info.partnerCpu) { if (o.grounded && Math.abs(ox - BC.mill.edge) < 34 && cpuFor(st, 'edge', Math.abs(o.vx) < 20, dt) > 0.6) st.hang = true; if (!o.grounded && cx(o) > BC.mill.edge + 20) st.hang = false; hang = st.hang; }
      if (ck.st === 'fly') return stand(p, x, 60); if (!hang) { if (!info.partnerCpu && cpuFor(st, 'wait', Math.abs(x - BC.mill.edge) < 8, dt) > 1.4) cpuSay(p, 'Drop off and swing!', 1.8); return stand(p, BC.mill.edge + 2, 3); }
      if (!o.grounded || (info.partnerCpu ? Math.abs(ox - BC.mill.edge) > 13 : ox < BC.mill.edge - 32)) { if (!info.partnerCpu && o.grounded && cpuFor(st, 'far', true, dt) > 1) cpuSay(p, 'Stand at the edge and hold me!', 1.8); return stand(p, Math.min(x, BC.mill.edge - 60), 8); }
      if (x < ox && ox - x < 44 && p.grounded) tap(p, out); out.right = true; return out;
    }
    if (S.posts.some(q => q.up < 1)) return stand(p, iFront ? BC.mill.edge + 2 : BC.mill.edge - 138, 4);
    // the great wheel
    if (x > 124 * T - 6 && x < 129 * T + 14) { if (ox < 124 * T - 6) return stand(p, Math.max(124 * T - 4, Math.min(3764, ox + 130)), 6); if (o.onMover && o.onMover.kind === 'pad') { out.right = true; return out; } const q = S.pads.find(q => q.m.x < 3910 && q.m.y > 1176 && q.m.y < 1206); if (x > 3846 && q && ox > 3800) { out.right = true; return out; } return stand(p, 3856, 4); }
    // post to post. A person takes their time and jumps where they like: while they move or fly, stand still on your spot,
    // and never step off it backwards, or both of you go for a swim
    const kp = K(p), ko = K(o), rest = kp > 1 ? clamp(x, spot(kp) - 16, spot(kp) + 16) : Math.min(x, BC.mill.edge + 2);
    if (cpuFor(st, 'calm', o.grounded && Math.abs(o.vx) < 40, dt) < 0.1) return stand(p, rest, 5);
    if (kp === ko && kp > 1) {
      // both on one post: the one in front goes on, the other one holds
      const wait = cpuFor(st, 'shared', true, dt); if (!iFront && wait > 0.5) cpuSay(p, 'You first! I’ll hold you.', 1.8); if (wait < (iFront ? 0.9 : 6) || kp > 7) return stand(p, rest, 5);
      if (iFront && Math.abs(p.vx) < 30 && x < spot(kp) + 12) { out.right = true; return out; } st._for_shared = 0; st.hop = kp + 1; out.right = true; return tap(p, out);
    }
    st._for_shared = 0; if (kp === ko) return stand(p, iFront ? BC.mill.edge + 2 : BC.mill.edge - 138, 4);
    if (kp > ko) { if (!info.partnerCpu && cpuFor(st, 'tell', true, dt) > 1.6) cpuSay(p, kp === 3 || kp === 4 ? 'Swing under me!' : 'Swing over me!', 1.8); return stand(p, spot(kp), 5); }
    if (ko - kp > 1) return stand(p, spot(ko - 1), 5); if (Math.abs(ox - spot(ko)) > (info.partnerCpu ? 16 : 32)) return stand(p, spot(kp), 5);
    const at = Math.abs(x - (ox - 140)) < 6 || Math.abs(x - spot(kp)) < 5; if (!at) return stand(p, spot(kp), 4); if (cpuFor(st, 'go', true, dt) < 0.12) return out; st._for_go = 0;
    if (ko === 3 || ko === 4) { st.air = -1; st.under = true; out.down = !CPU.last[p.id].down; return out; } st.air = 1; st.under = false; return tap(p, out);
  }

  // ---------- bungee: bounce, stretch, fly
  function bungee(st, p, o, dt, info) {
    const out = {}, S = G.mst, x = cx(p), ox = cx(o), D = BC.drop, c = S.chick, over = q => cx(q) > D.x1 - 12 && feet(q) <= D.y1 + 3;
    if (S.fling && S.fling.id === p.id) { out.right = S.fling.d > 0; out.left = !out.right; return out; } if (S.fling) return stand(p, x, 60);
    if (!p.grounded) {
      const below = cpuCy(p) > cpuCy(o) + 20; if (below && p.vy > 60 && G.stretch > 20) out.jump = 'tap'; else if (below && p.vy < 0 && feet(p) < feet(o) + 90) out.jump = true;   // (off a step right below them: hold it, or the jump is cut short and the kick is lost)
      if (x < D.x1 + 30 && x > D.x0 - 20) { if (c.st === 'lost') cpuSteer(out, p, D.twig.x, 4); else if (feet(p) < D.y1 - 4) out.right = true; else cpuSteer(out, p, D.x1 - 26, 5); return out; }
      if (below) { cpuSteer(out, p, feet(p) < feet(o) + 30 ? ox : clamp(x, 0, 1e9), 6); if (feet(p) < feet(o) + 34) cpuSteer(out, p, ox, 4); return out; }
      if (st.back) { out.left = true; } else out.right = true; out.jump = p.vy < 0; return out;
    }
    st.back = false;
    if (!over(p) || !over(o)) {
      if (!o.grounded) { if (over(p)) return stand(p, D.x1 + 10, 5); return cpuFor(st, 'theyBounce', ox > D.x0 - 180, dt) > 2.5 ? stand(p, D.x0 - 5, 3) : stand(p, x, 40); }   // (they dropped in early: up to the edge, or the rope is too short to reach the other side. At the top of a bounce it pulls them back over the ledge: that counts too)
      cpuFor(st, 'theyBounce', false, dt);
      if (over(p)) { if (cpuFor(st, 'tell', true, dt) > 2.4) cpuSay(p, 'Drop in and bounce!', 2); return stand(p, D.x1 + 8, 4); }
      const iDrop = over(o) || (info.partnerCpu ? p.id === 0 : cpuFor(st, 'theyhold', Math.abs(ox - D.x0) < 26 && Math.abs(o.vx) < 20, dt) > 1.1);
      if (iDrop) { if (!over(o) && Math.abs(ox - D.x0) > 20) { return stand(p, D.x0 - 70, 8); } if (over(o) && Math.abs(ox - D.x1) > 60) return stand(p, D.x0 - 16, 6); out.right = true; return out; }
      if (cpuFor(st, 'tell', Math.abs(x - D.x0) < 14, dt) > 2.2) cpuSay(p, 'Drop in, I’ll hold!', 2); return stand(p, D.x0 - 5, 3);
    }
    // across without the chick: one goes down again
    if (c.st === 'lost') { const drop = info.partnerCpu ? p.id === 0 : cpuFor(st, 'theyhold', Math.abs(ox - D.x1) < 34 && Math.abs(o.vx) < 20, dt) > 1.1; if (!o.grounded || !drop) { if (cpuFor(st, 'tell', o.grounded, dt) > 2.2) cpuSay(p, 'Drop in, I’ll hold!', 2); return stand(p, D.x1 + 8, 4); } if (Math.abs(ox - D.x1) > 22) return stand(p, D.x1 + 70, 8); out.left = true; return out; }
    if (c.st !== 'home') { if (c.by === p.id) return stand(p, D.nest.x - 34, 8); return stand(p, D.nest.x - 90, 10); }
    if (S.eagle.st === 'glad' || (S.eagle.st === 'nest')) return stand(p, D.nest.x - 70 + p.id * 20, 12);
    // stretch it and jump, one past the other
    const g = BC.gaps.find(([a, b]) => x < b * T - 16 || ox < b * T - 16);
    if (g) {
      const e = g[0] * T - 6, b = g[1] * T, me = x > b - 16, them = ox > b - 16, st0 = Math.abs(ox - x);
      if (me) { if (!o.grounded) return stand(p, x, 60); return stand(p, st0 < 236 && ox > e - 20 ? e + 250 : Math.max(b + 10, x), 5); }
      if (them) { if (Math.abs(x - e) > 7) return stand(p, e, 4); if (st0 > 204 && o.grounded) { out.right = true; return tap(p, out); } return out; }
      const anchor = info.partnerCpu ? x > ox || (x === ox && p.id === 1) : (cpuFor(st, 'edgeMan', Math.abs(ox - e) < 40 && Math.abs(o.vx) < 20, dt) > 0.8 ? false : ox < x);
      if (anchor) { if (!info.partnerCpu && cpuFor(st, 'pull', Math.abs(x - e) < 8, dt) > 1.4) cpuSay(p, st0 > 200 ? 'Now jump!' : 'Walk back and jump!', 1.8); return stand(p, e, 4); }
      if (Math.abs(ox - e) > 12 || !o.grounded) return stand(p, Math.min(x, e - 60), 10); if (st0 < 244) { out.left = true; if (x < e - 250) return tap(p, { right: true }); return out; } return tap(p, { right: true });
    }
    // up the steps to the bell
    if (x < BC.steps.x1 + 30) { if (x > ox + 210) return out; return run(p, out, false); } return stand(p, BC.post[2] + 24 + p.id * 14, 8);
  }

  // ---------- the summit: hop at the bell together, then run, and climb the rope when you fall
  function summit(st, p, o, dt, info) {
    const out = {}, S = G.mst, x = cx(p), ox = cx(o), B = BC.bell, sp = B.x + (p.id ? B.pull : -B.pull);
    if (!S.av.on && !S.bell.done) { if (Math.abs(x - sp) > 12) return stand(p, sp, 6); if (!o.atBell || !o.grounded && info.partnerCpu) return out; if (info.partnerCpu ? Math.floor(S.t / DT) % 110 === 0 : (!o.grounded && o.vy < -350)) return tap(p, out); if (!info.partnerCpu && cpuFor(st, 'ring', true, dt) > 1.2) cpuSay(p, 'Jump with me!', 1.6); return out; }
    if (!S.av.on) return out;
    if (!p.grounded && o.grounded && feet(p) > feet(o) + 26 && ox > x) { out.jump = true; out.right = true; return out; }
    if (p.grounded && !o.grounded && feet(o) > feet(p) + 40 && ox < x) { cpuSay(p, 'Climb! Climb!', 1.4); return stand(p, x, 90); }
    if (x > ox + 120 && x - S.av.x > 240 && p.grounded) return out; return run(p, out, true);
  }
  function fly(p) { const f = G.mst.fly, out = {}; if (f.st !== 'fly') return out; const q = Pickups.list.find(q => !q.by && q.x > f.x + 20 && q.x > BC.cliff + 50); if (q) { const d = q.y - (f.y + 26 + 86); if (d > 14) out.down = true; else if (d < -14) out.jump = true; } if (p.id) return { left: Math.sin(G.mst.t * 2) > 0.7, down: out.down, jump: out.jump }; return out; }

  // noIdleStop: whoever holds the rope has nothing to press, and is not away
  cpuBrain('bigclimb', { noIdleStop: true, think(st, p, o, dt, info) { const S = G.mst; if (!p.alive || !o.alive && !S.fly) return {}; if (S.fly) return fly(p); return S.part < 2 ? rope(st, p, o, dt, info) : S.part === 2 ? chain(st, p, o, dt, info) : S.part === 3 ? (info.partnerCpu ? bungee(st, p, o, dt, info) : cpuCalm(st, p, bungee(st, p, o, dt, info), dt)) : summit(st, p, o, dt, info); } });
})();
