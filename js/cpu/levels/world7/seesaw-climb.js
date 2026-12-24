/* Pip & Bo - Computer partner: 7-2 Seesaw Climb (js/levels/world7/seesaw-climb.js). It takes the seat a person leaves
   free: if they stand on the low end it does the jumping, if they climb to the ledge it sits down. */
'use strict';

(() => {
  const N = q => cpuCx(q) / T, feet = q => cpuFeet(q), S = SEESAW, tap = p => !CPU.last[p.id].jump;
  const go = (st, p, x, row, tol = 5) => cpuNav(st, p, clamp(x, N(p) - 13, N(p) + 13) * T, (row + 1) * T, { tol });
  // (one who stands on the other's head is on that end too)
  const onHead = (b, q) => { const o = G.players[1 - q.id]; return b.on[o.id] && Math.abs(o.x - q.x) < 26 && feet(q) < o.y + 8 && feet(q) > o.y - 60; };
  const onB = (b, q, s) => q.alive && (b.on[q.id] || onHead(b, q)) && (seesawCx(q) - b.x) * s > b.half * 0.25;
  const air = (p, x, tol = 5) => { const o = {}; cpuSteer(o, p, x, tol); return o; };
  const over = (b, q) => !q.grounded && Math.abs(cpuCx(q) - b.x) < b.half + 8 && feet(q) < b.fl + 4 && feet(q) > b.fl - 460;
  // what the person does has to last a moment before the computer changes its own mind: nobody leaves their spot because
  // somebody walks past it
  // (v null: they show nothing either way. The doubt goes slowly again, so somebody hopping about on the spot counts too)
  const settle = (st, key, v, dt, secs, first) => {
    const k = '_set_' + key, t = '_doubt_' + key; if (st[k] === undefined) { if (v === null) return first; st[k] = v; } if (v === null) return st[k];
    // (somebody who also always goes to the free end: the two would change ends together for ever. After every change it takes longer to be persuaded)
    const n = '_turns_' + key; st[n] = Math.max(0, (st[n] || 0) - dt / 14); const slow = 1 + Math.max(0, st[n] - 0.6) * (1.1 + st.me * 0.5);
    st[t] = Math.max(0, (st[t] || 0) + (st[k] !== v ? dt : -dt * 0.4)); if (st[t] > Math.min(6, secs * slow)) { st[k] = v; st[t] = 0; st[n]++; } return st[k];
  };
  // the partner stands in the way, on the floor or on the same plank: over them in one jump
  function past(st, p, o, out, dt) {
    const d = out.right ? 1 : out.left ? -1 : 0, q = st.hopover;
    if (q) { q.t += dt; if (p.grounded && q.t > 0.12 || q.t > 1) st.hopover = null; else return { left: q.d < 0 && (cpuCx(p) - cpuCx(o)) * q.d < 44, right: q.d > 0 && (cpuCx(p) - cpuCx(o)) * q.d < 44, jump: p.grounded ? tap(p) : p.vy < 0 }; }
    if (G.mst.gb.state === 'sway' && G.mst.b4.on[p.id]) return out; // (both belong on this end)
    const by = (cpuCx(o) - cpuCx(p)) * d, went = Math.abs(p.x - st.was); st.was = p.x; const block = d && p.grounded && !out.jump && o.alive && by > 0 && by < 30 && Math.abs(feet(o) - feet(p)) < 30 && went < 0.3;
    // (two who want past each other and hop at the same moment only bump: the next try waits a different while)
    if (Math.abs(p.x - (st.hopX === undefined ? 1e9 : st.hopX)) > 70) st.hops = 0;
    if (cpuFor(st, 'block', block, dt) > 0.25 + ((st.hops || 0) * (0.23 + p.id * 0.18)) % 0.8) { st._for_block = 0; st.hops = (st.hops || 0) + 1; st.hopX = p.x; st.hopover = { d, t: 0 }; out.jump = tap(p); } return out;
  }
  // stand on this end of a seesaw; jump along with the launch for a SUPER
  function sit(st, p, b, s, row, dt, line) {
    const x = b.x + s * (b.half - 22), out = {};
    if (b.slam && b.slam.s === -s && b.on[p.id] && b.slam.H > 100) { out.jump = tap(p); return out; }
    if (b.on[p.id] || over(b, p)) { cpuSteer(out, p, x, 6); if (line && b.on[p.id] && cpuFor(st, 'sit', true, dt) > 1.6) cpuSay(p, line, 2.4); return out; }
    cpuFor(st, 'sit', false, dt);
    return go(st, p, x / T, row, 6);
  }
  // off a ledge onto the high end
  function drop(st, p, b, s, edge, hop) {
    const out = {}, x = b.x + s * (b.half - 24), d = Math.sign(x - edge); if (d > 0) out.right = cpuCx(p) < x - 4; else out.left = cpuCx(p) > x + 4;
    if (!p.grounded) { if (hop) out.jump = p.vy < 0; } else if (hop && (edge - cpuCx(p)) * d < 24) out.jump = tap(p);
    return out;
  }
  // up on a ledge, waiting for somebody to sit down below
  const call = (st, p, wait, dt, low) => { if (cpuFor(st, 'call', wait, dt) > 2) cpuSay(p, low ? 'Ride up to me!' : 'Stand on the low end!', 2.4); };
  const level = q => { const x = N(q), f = feet(q) / T; return x > 63.8 || f < 13 && x > 38 ? 6 : x < 21.1 && f > 80.3 ? 0 : f > 71.4 ? 1 : f > 60.4 ? (x < 49 ? 2 : 2.5) : f > 53.4 ? 3 : f > 47.4 && x > 42 ? 3 : f > 40.3 ? (x > 42 ? 3 : 4) : 5; };

  function court(st, p, o, dt, info, lo) {
    const M = G.mst, b = M.b1, f = M.fly[p.id];
    if (f && !p.grounded) return air(p, 23.4 * T, 8);
    if (lo > 0) return sit(st, p, b, 1, 89, dt, 'Pull the lever up there!');
    const oHigh = N(o) < 12 && feet(o) < 89 * T - 4, low = settle(st, 'low', onB(b, o, 1) || (N(o) > 16.5 && !oHigh), dt, onB(b, o, 1) ? 0.4 : 1);
    if (info.partnerCpu ? p.id === 0 : !low) return sit(st, p, b, 1, 89, dt, 'Climb up and jump on the high end!');
    if (!p.grounded && st.go && feet(p) < b.fl - 6) return drop(st, p, b, -1, 11 * T);
    st.go = false;
    if (Math.abs(feet(p) - 85 * T) < 3 && N(p) > 9) { if (onB(b, o, 1) && b.t > 0.9) { st.go = true; return drop(st, p, b, -1, 11 * T); } call(st, p, !onB(b, o, 1), dt); return go(st, p, 10.3, 84, 5); }
    return go(st, p, 10.3, 84, 5);
  }
  function clock(st, p, o, dt, info, me, them) {
    const M = G.mst, b = M.b2, out = {}, x = cpuCx(p), m = M.pend, bc = m.x + 48;
    if (M.fly[p.id] && !p.grounded) return air(p, (x < 40 * T || feet(p) > 71 * T ? 40.6 : 41) * T, 6);
    if (me === 1) return sit(st, p, b, 1, 79, dt);
    if (p.onMover === m) { if (m.x + 96 > 1586 && M.pa > 0) { out.right = true; if (x > m.x + 70) out.jump = tap(p); } else cpuSteer(out, p, bc + 18, 5); return out; }
    if (!p.grounded) { out.jump = p.vy < 0; if (x > 1500 && feet(p) < 71 * T) { out.right = true; return out; } if (x < 1560) cpuSteer(out, p, bc, 5); else out.right = true; return out; }
    // on the ledge: wait for the bob to come all the way over
    if (me === 2) { if (x < 1270) return go(st, p, 43, 70, 5); if (m.x < 1332 && M.pa < 0) { out.right = true; out.jump = x > 1290 ? tap(p) : false; } else cpuSteer(out, p, 1300, 4); return out; }
    return pans(st, p, false);
  }
  // up with the pans: off at the floor of the clock (or at the ledge above it)
  function pans(st, p, high) {
    const out = {}, x = cpuCx(p), m = p.onMover && p.onMover.kind === 'pan' ? p.onMover : null, y = high ? 53 * T : 60 * T;
    if (m) { if (m.y < y + 12) { out.left = true; if (x < m.x + 22 && m.y > y - 40) out.jump = tap(p); } else cpuSteer(out, p, m.x + 50, 5); return out; }
    if (!p.grounded) { out.jump = p.vy < 0; if (x < 1748 && feet(p) < y + 6) { if (high) cpuSteer(out, p, 54.6 * T, 6); else out.left = true; } else if (x > 1600) cpuSteer(out, p, 1790, 5); return out; }
    if (feet(p) > 70 * T) { cpuSteer(out, p, 1790, 5); return out; }
    out.right = true; return out; // (from the clock's floor back into the shaft)
  }
  function face(st, p, o, dt, info, them) {
    const M = G.mst, b = M.b3, f = M.fly[p.id], x = cpuCx(p), out = {}, ledge = q => Math.abs(feet(q) - 53 * T) < 3 && q.x > 52 * T && q.x < 57.4 * T;
    if (f && !p.grounded) return air(p, 38.6 * T, 8);
    if (them > 3) { if (x > 1700 || p.onMover && p.onMover.kind === 'pan') return pans(st, p, false); return sit(st, p, b, -1, 59, dt, 'Pull the lever!'); }
    const oSit = onB(b, o, -1), oUp = ledge(o) || (o.onMover && o.onMover.kind === 'pan') || (N(o) > 52.6 && feet(o) < 59.9 * T);
    // (they stay down here near the seesaw: it's for the computer to ride up)
    // (they have come up to the computer's ledge: they want to do the jumping)
    if (ledge(p) && ledge(o)) st.both = (st.both || 0) + dt; const both = st.both > 0.7;
    const stays = cpuFor(st, 'stays', them === 3 && !oUp && N(o) < 52 && Math.abs(cpuCx(o) - b.x) < b.half + 130, dt), jumper = info.partnerCpu ? p.id === 1 : settle(st, 'jmp', st.jmp ? !oUp || ledge(p) && !both : oSit || stays > 4, dt, 0.5); st.jmp = jumper; if (!jumper) st.both = 0;
    if (!jumper) { if (x > 1700 || p.onMover && p.onMover.kind === 'pan') return pans(st, p, false); return sit(st, p, b, -1, 59, dt, 'Ride up and jump on the high end!'); }
    if (ledge(p) && (st.jmp || p.x > 0)) { if (oSit && b.t < -0.9) { st.go = true; return drop(st, p, b, 1, 53 * T); } call(st, p, !oSit, dt, them < 3); cpuSteer(out, p, 53.9 * T, 5); return out; }
    if (!p.grounded && st.go && x > 1430) return drop(st, p, b, 1, 53 * T);
    st.go = false;
    if (x > 57 * T - 20 || p.onMover && p.onMover.kind === 'pan') return pans(st, p, true); if (!p.grounded) { out.right = true; out.jump = p.vy < 0; return out; }
    return go(st, p, 56.7, 59, 5);
  }
  function hall(st, p, o, dt, info, them) {
    const M = G.mst, b = M.b4, x = cpuCx(p), out = {}, col = s => b.x + s * (b.half - 22), all = M.bells.every(q => q.rung);
    if (M.gb.state === 'fall' || M.gb.state === 'done') return M.glass || p.y < 14 * T ? air(p, (45.4 + p.id * 1.2) * T, 8) : {};
    if (all) { const s = info.partnerCpu ? -1 : b.on[o.id] ? Math.sign(seesawCx(o) - b.x) || -1 : -1; if (M.gb.state === 'sway') cpuSay(p, 'Both on this end, quick!', 2.5); if (M.fly[p.id]) { cpuSteer(out, p, col(s), 6); return out; } if (b.on[p.id] || over(b, p) || o.alive && b.on[o.id] && Math.abs(cpuCx(o) - x) < 30) { if (!st.ord || Math.abs(cpuCx(o) - x) > 12 && Math.abs(feet(o) - feet(p)) < 20) st.ord = b.on[o.id] ? (cpuCx(o) < x ? 14 : -14) : p.id ? 14 : -14; cpuSteer(out, p, col(s) + st.ord, 5);
      // (on the floor under the end that is up: onto it from below)
      if (!b.on[p.id] && !onHead(b, p) && b.t * s < 0.4) out.jump = p.grounded ? Math.abs(x - col(s)) < 40 && tap(p) : p.vy < 0; return out; } return go(st, p, col(s) / T, 39, 6); }
    // in the air, or standing where the partner will come down on the other end: keep to your own end
    if (M.fly[p.id] && !p.grounded) { const s = st.side || Math.sign(x - b.x); return air(p, col(s), 5); }
    if (b.on[p.id]) st.side = Math.sign(x - b.x) || 1;
    const flying = !!M.fly[o.id] || !(Math.abs(o.x - p.x) < 26 && feet(o) > p.y - 70) && // (hopping about on the computer's head is not flying)
      (o.alive && !o.grounded && Math.abs(seesawCx(o) - b.x) < b.half + 60 && feet(o) < b.fl - 40);
    if (b.slam && b.on[p.id]) { out.jump = tap(p); return out; }
    // (whichever end the person has chosen, the other one is the computer's; as long as they are up in the air nothing changes)
    const theirs = !o.alive || M.fly[o.id] ? null : onB(b, o, 1) || N(o) > 49 ? false : N(o) < 47 ? true : null;
    const right = info.partnerCpu ? p.id === 0 : settle(st, 'rt', theirs, dt, 0.6, true); st.right = right;
    // the partner's weight has swung this end up: hop onto it from below, then hop on it to throw them
    if (right && (b.t < -0.5 || cpuFor(st, 'even', b.on[p.id] && onB(b, o, -1) && b.t < 0.34, dt) > 2.5) && !flying && Math.abs(x - col(1)) < 26 && feet(p) > b.fl - 130) {
      cpuSteer(out, p, col(1), 5); const hop = b.on[p.id] ? cpuFor(st, 'hop', onB(b, o, -1), dt) > 0.3 : p.grounded; out.jump = p.grounded ? hop && tap(p) : p.vy < 0; return out;
    }
    if (right) { if (flying && b.on[p.id]) { cpuSteer(out, p, col(st.side), 5); return out; } if (b.on[p.id] || over(b, p)) {
      cpuSteer(out, p, col(1), 5); const by = cpuCx(o) - x; // the partner stands in the way: hop over
      if (o.alive && by > 0 && by < 60 && Math.abs(o.y - p.y) < 40 && x < b.x) out.jump = p.grounded ? by < 34 && tap(p) : p.vy < 0;
      if (cpuFor(st, 'sit', true, dt) > 2) cpuSay(p, 'Jump on the high end!', 2.4); return out; } cpuFor(st, 'sit', false, dt); return go(st, p, col(1) / T, 39, 6); }
    if (b.on[p.id] && flying) { cpuSteer(out, p, col(st.side), 5); return out; }
    // fell off the ledge onto the hall floor: no way back up on this side, so hop on the high end instead
    if (x > 40 * T + 8 && feet(p) > 37 * T) {
      const c = col(-1), ready = onB(b, o, 1) && b.t > -0.34 && Math.abs(x - c) < 12; // (both on it and level: a hop is enough to throw them)
      cpuSteer(out, p, c, 5);
      if (!p.grounded) out.jump = p.vy < 0; else if (b.on[p.id] ? cpuFor(st, 'hop', ready, dt) > 0.3 : Math.abs(x - c) < 30) out.jump = tap(p); return out;
    }
    if (!p.grounded && x > 39.6 * T) return drop(st, p, b, -1, 40 * T, true);
    if (Math.abs(feet(p) - 36 * T) < 3) { if (onB(b, o, 1) && b.t > 0.9) return drop(st, p, b, -1, 40 * T, true); call(st, p, o.alive && !onB(b, o, 1), dt); return go(st, p, 38.4, 35, 6); }
    return go(st, p, 38.4, 35, 6);
  }
  function roofs(st, p, o, dt) {
    const M = G.mst, b = M.b5, out = {}, x = cpuCx(p), H = S.hay;
    if (M.done || p.onMover === M.hay) return {};
    if (x > 278 * T) {
      if (!p.grounded) { cpuSteer(out, p, H.x + 100 + (p.id ? 26 : -26), 8); if (feet(p) > 85 * T) out.jump = p.vy < 0; return out; }
      cpuSteer(out, p, H.x + 100, 8); if (x > H.x - 60 && x < H.x + H.w + 60) out.jump = tap(p); return out;
    }
    if (M.kick[p.id]) return {};
    if (!M.chase && x < 47 * T) { out.right = p.grounded; return out; }
    if (x > 2700 && x < 3080 && !M.stackDown && feet(p) > 11 * T) { // the gargoyle's seesaw
      if (b.on[p.id]) { cpuSteer(out, p, b.x - 44 - p.id * 16, 4); return out; }
      if (p.grounded || x < b.x - 90) { if (x < b.x - 62) out.right = true; else if (x > b.x - 30) out.left = true; return out; }
    }
    if (x > 3700 && x < 8130 && M.sl.state !== 'end') return sled(st, p, o, dt);
    out.right = true; if (!p.grounded) out.jump = p.vy < 0;
    return out;
  }
  // the sled: the end of the plank that the next thing in the way asks for; between them near the middle
  function sled(st, p, o, dt) {
    const M = G.mst, b = M.p3, sl = M.sl, out = {}, w = sl.way.find(w => !w.done), k = p.id;
    if (sl.state !== 'go') { cpuSteer(out, p, b.x - 70 + k * 34, 6); if (!p.grounded) out.jump = p.vy < 0 && x0(p) < b.x - 110; return out; }
    const far = w ? w.x - b.x : 9999, s = sl.way.some(w => w.smack) ? 1 : !w || far > 640 ? 0 : w.k === 'pot' ? -1 : 1, oU = (seesawCx(o) - b.x) / b.half;
    // (somebody on the wrong end: go further out than they are)
    const u = s ? s * (o.alive && b.on[o.id] && oU * s < -0.1 ? 0.92 : 0.8 - k * 0.2) : k ? 0.22 : -0.22;
    cpuSteer(out, p, b.x + u * b.half, 5); if (s && o.alive && oU * s < -0.3 && far < 420) cpuSay(p, s < 0 ? 'To the back!' : 'To the front!', 2.2);
    if (b.on[k] && (b.slam && b.slam.H > 100 || sl.lip > 0 && sl.lip < 0.42)) out.jump = tap(p); else if (!p.grounded) out.jump = p.vy < 0;
    return out;
  }
  const x0 = q => cpuCx(q);

  cpuBrain('seesaw', {
    // (whoever lies in the hay has nothing left to press: the computer comes too, however long they have been still)
    get noIdleStop() { const M = G.mst; return !!(M && M.leap && (M.leap[0] || M.leap[1])); },
    think(st, p, o, dt, info) {
      if (!p.alive) return {}; st.me = p.id;
      const M = G.mst, me = level(p), them = o.alive ? level(o) : st.them === undefined ? me : st.them; st.them = them;
      if (me < 6 && M.gb.state !== 'fall' || me >= 6 && M.sl.state !== 'go' && cpuCx(p) < 3700) { const out = way(st, p, o, dt, info, M, me, them); return M.fly[p.id] && !p.grounded ? out : past(st, p, o, out, dt); }
      return way(st, p, o, dt, info, M, me, them);
    },
  });
  function way(st, p, o, dt, info, M, me, them) {
    if (me >= 6 || M.gb.state === 'done' && p.y < 14 * T) return roofs(st, p, o, dt);
    if (me === 0) return court(st, p, o, dt, info, them);
    // (with the lever pulled the weight throws them up by itself: only somebody close by stays for it)
    if (them === 0 && (me < 2 || !M.wts[0].lever.on)) { if (!M.wts[0].lever.on) return go(st, p, 23.2, 79, 5); cpuSay(p, 'Stand on the low end!', 2.4); return go(st, p, 24.2, 79, 6); }
    if (me < 3) return clock(st, p, o, dt, info, me, them);
    if (me === 3) return face(st, p, o, dt, info, them);
    if (me === 4 && them < 4) { if (!p.grounded) return air(p, 38.6 * T, 8); if (!M.wts[1].lever.on) return go(st, p, 37, 46, 5); cpuSay(p, them && them < 3 ? 'Ride up, then stand on the low end!' : 'Stand on the low end!', 2.4); return go(st, p, 35.6, 46, 6); }
    if (me === 5 && them < 5) return go(st, p, 33.8, 39, 6);
    if (me === 4) return go(st, p, feet(p) > 46 * T ? 32.6 : feet(p) > 43 * T ? 29.6 : 34, feet(p) > 46 * T ? 43 : feet(p) > 43 * T ? 41 : 39, 6);
    return hall(st, p, o, dt, info, them);
  }
})();
