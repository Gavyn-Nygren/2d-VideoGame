/* Pip & Bo - Computer partner: 18-3 Tide Pool Dig (js/levels/world18/tide-pool-dig.js). Pip digs (and boards up the
   leaks), Bo carries the water; the computer can play either. */
'use strict';

(() => {
  const N = q => cpuCx(q) / T, feet = q => cpuFeet(q), was = p => CPU.last[p.id], S = c => '#%WG'.includes(c);
  // go to x (in tiles): jump at walls (one step up: always), and hop when it gets nowhere
  function mv(st, p, x, tol = 5) {
    const out = {}, cx = cpuCx(p), near = Math.abs(x * T - cx) < 70; if (near) cpuSeek(out, p, x * T, tol); else cpuSteer(out, p, x * T, tol); const d = out.right ? 1 : out.left ? -1 : 0; if (!d) return out;
    if (!p.grounded && !(p.coyote > 0)) { out.jump = p.vy < 0 && was(p).jump; return out; }
    const a = Math.floor((d > 0 ? p.x + p.w + 14 : p.x - 14) / T), r = Math.floor((feet(p) - 3) / T); if (S(tile(a, r)) && (Math.abs(x * T - cx) > 16 || !S(tile(a, r - 1))) || cpuFor(st, 'stk', Math.abs(p.vx) < 12, DT) > 0.35) { out.jump = !was(p).jump; if (out.jump) st._for_stk = 0; } return out;
  }
  // jump again and again, every time as high as it goes
  function hop(st, p) { if (!p.grounded && !(p.coyote > 0)) { st.hopT = 0; return p.vy < 0; } st.hopT = (st.hopT || 0) + DT; return st.hopT % 0.4 < 0.3; }
  const tap = (p, out) => { out.act = !was(p).act; return out; };
  // a crab in the way: knock it over
  function crab(st, p, out) { const c = G.mst.crabs.find(c => c.s === 'walk' && !c.friend && Math.abs(c.y - feet(p)) < 24 && Math.abs(c.x - cpuCx(p)) < 52); if (!c || !p.grounded) return out; const d = Math.sign(c.x - cpuCx(p)) || 1; if (p.face !== d) return { [d > 0 ? 'right' : 'left']: true }; if (Math.abs(c.x - cpuCx(p)) < 48) return tap(p, {}); return {}; }
  // empty the bucket over that way (d), from where p stands
  function pour(p, d) { if (p.face !== d) return { [d > 0 ? 'right' : 'left']: true }; return tap(p, {}); }

  function beach(st, p, o, M) {
    if (M.chest || M.k.s === 'steal') return mv(st, p, p.id ? 12.4 : 13.6, 8);
    if (p.id) {
      if (M.pit.d > 10 || M.bucket) { if (N(p) < 13.7 || N(p) > 14.6) return mv(st, p, 14.2, 6); if (!M.bucket) cpuSay(p, 'I’ll bail, you dig!', 3); return M.bucket ? pour(p, -1) : tap(p, {}); } return mv(st, p, 14.2, 6);
    }
    let c = null; for (let y = 20; y < 23 && !c; y++) for (const x of [15, 16, 17]) if (tile(x, y) === '%') { c = [x, y]; break; }
    if (!c) return {}; const out = mv(st, p, c[0] + 0.5, 6); if (Math.abs(N(p) - c[0] - 0.5) < 0.45 && feet(p) < c[1] * T + 6) { out.down = true; out.act = true; } else if (S(tile(c[0], c[1])) && feet(p) > c[1] * T + 6) { const d = c[0] + 0.5 > N(p) ? 1 : -1; out.left = d < 0; out.right = d > 0; out.act = true; }
    return out;
  }
  function dune(st, p) { const out = mv(st, p, 33); const [a, b] = TIDE.dune, shut = [0, 1, 2].some(i => tile(a + i, 19) === '%' || tile(a + i, 18) === '%'); if (p.id === 0 && N(p) > a - 1.4 && N(p) < b + 1) { out.right = true; out.jump = false; out.act = true; } else if (p.id && shut && N(p) < b + 1) return mv(st, p, a - 2.6, 10); return out; }
  function pools(st, p, o, M, dt) {
    const x = N(p), full = M.bas.vis > 10.3 * T, on = p.onMover === M.raft; if (p.id && !full && x > 47.6 && (feet(p) < 13.4 * T || x > 50.5) && N(o) < 47.6) return mv(st, p, 44); /* (up too soon: the other one still needs water) */ if (x > 47.6 && feet(p) < 13.4 * T) { const wait = x > 53 && N(o) < 47.6; if (wait) cpuSay(p, 'Up here!', 7); return crab(st, p, mv(st, p, wait ? 54 : 63)); }
    if (full && x > 45.4 && x < 47.75 && (on || feet(p) < 15.8 * T)) return { right: true, jump: hop(st, p) }; // (off the raft and up, along the wall)
    if (x > 47.2 && x < 50.5 && feet(p) > 13.4 * T) return { left: true, jump: p.coyote > 0 && !p.grounded && x > 47.5 && !was(p).jump || p.vy < 0 };
    if (full) { if (x < 41) return mv(st, p, 44, 8); const out = { right: true }; if (feet(p) > 13 * T + 4 && x > 45.4) out.jump = hop(st, p); else if (p.coyote > 0 && !p.grounded) out.jump = !was(p).jump; return out; }
    if (!p.id) { if (x < 41.6) return mv(st, p, 45, 8); const c = M.bas.d > 10.3 * T && M.bas.vis > 9.4 * T ? 0 : [48, 49].find(q => tile(q, Math.floor((feet(p) - 4) / T)) === '%'); if (c && on) { const out = mv(st, p, c - 0.4, 3); out.jump = false; if (x > 46) { out.right = true; out.act = true; } return out; } if (on && !full && cpuFor(st, 'dry', M.bas.d === st.basD, dt) > 5) cpuSay(p, 'More water, please!', 7); st.basD = M.bas.d; const more = on && [16, 17, 18].some(y => y * T < feet(p) && (tile(48, y) === '%' || tile(49, y) === '%')); return mv(st, p, more ? 47.2 : 45.6, 8); } // (there is more to dig as the raft goes up: stay beside it)
    if (x > 41.8) return { left: true, jump: p.grounded || p.coyote > 0 ? !was(p).jump : p.vy < 0 }; // (got in too soon: out again on the left, up the ledges or off the raft)
    if (M.bas.d > 10.3 * T) return mv(st, p, 41.2, 6); if (Math.abs(x - 38) > 0.24) return mv(st, p, 38, 4); if (!M.bucket) cpuSay(p, 'Going up!', 4); return M.bucket ? pour(p, 1) : tap(p, {});
  }
  function flats(st, p, o, M) {
    const x = N(p), W0 = M.wave, R = TIDE.rocks, wait = x > N(o) + 9; // (not without the other: wait behind a rock till they come)
    if (x < 57 && x < N(o) + 9) return pools(st, p, o, M, DT); // (fell back into the basin: up again as before)
    if (wait && cpuFor(st, 'alone', true, DT) > 2) cpuSay(p, N(o) < 60 ? 'Over here!' : 'Come on, I’ll wait!', 7); if (!wait) st._for_alone = 0; if (wait && x > 57 && x < 65.4 && feet(p) < 21 * T) return mv(st, p, x < 60 ? 59 : 64.6, 8);
    if (x < 63.2 && feet(p) > (x > 60 ? 11.2 : 15) * T && [61, 62].some(c => tile(c, 19) === '%' || tile(c, 18) === '%')) return p.id ? mv(st, p, 59, 8) : { right: true, act: true }; // (also from on top of the sand in the cleft)
    if (x < 60) return crab(st, p, mv(st, p, 64.4)); if (x > 92) { if (N(o) < 84 && (W0.x !== null ? W0.x < o.x : W0.next > 3)) cpuSay(p, 'It’s calm: run!', 5); return mv(st, p, p.id ? 98 : 96); }
    const calm = W0.x !== null ? W0.x < p.x - 30 : (W0.next === undefined || W0.next > 2.1), next = R.find(r => r - 0.8 > x + 0.3), here = R.find(r => x > r - 2.2 && x < r);
    if (p.pendingAct) return {}; if (calm && !(wait && here)) return crab(st, p, mv(st, p, next ? next - 0.9 : 96)); if (here) return mv(st, p, here - 0.9, 8); if (R.some(r => x > r - 0.4 && x < r + 2.4 && feet(p) < 17.4 * T)) return {};
    const back = R.filter(r => r < x).pop(), t = W0.x !== null ? (W0.x - p.x) / 430 : Math.max(0, W0.next) + (92 * T - p.x) / 430; if (next && (next - x) * T / 200 < t) return mv(st, p, next - 0.9, 8); if (back) return mv(st, p, back + 1, 8); return mv(st, p, next ? next - 0.9 : 94);
  }
  function wreck(st, p, o, M) {
    const x = N(p), H0 = M.hold; if (feet(p) > 30 * T) return mv(st, p, 107); if (x < 57) return pools(st, p, o, M, DT); if (x < 94) return crab(st, p, mv(st, p, 98)); // (gone back to the flats: come again, the waves are over)
    if (M.whoosh) return mv(st, p, 104.5, 12);
    if (!p.id) {
      if (H0.d < 23) { if (x < 101) return { right: true }; if (feet(p) < 26 * T && !(p.coyote > 0)) return mv(st, p, 104.5, 10); const out = mv(st, p, 104.5, 5); if (Math.abs(x - 104.5) < 0.5) { out.down = true; out.act = true; } return out; }
      if (feet(p) > 20.4 * T) { const out = { left: true }; out.jump = p.vy < 0 && was(p).jump || !was(p).jump; return out; }
      const q = M.leaks.slice().sort((a, b) => (a.fix || 0) - (b.fix || 0))[0]; if (Math.abs(x - q.x) > 0.6) return mv(st, p, q.x, 8); if (!(q.fix > 0)) { cpuSay(p, 'Board that up!', 4); return { act: true }; } return {};
    }
    if (feet(p) > 20.4 * T) return { left: true, jump: !was(p).jump || p.vy < 0 }; if (H0.d < 20 && !M.bucket) return mv(st, p, 100.2, 4); if (Math.abs(x - 100.2) > 0.3) return mv(st, p, 100.2, 4); return M.bucket ? pour(p, -1) : tap(p, {});
  }
  function grotto(st, p, o, M) {
    const x = N(p), m = M.boat; if (p.onMover === m) { cpuFor(st, 'brd', true, DT) > 2 && cpuSay(p, 'All aboard!', 3); return mv(st, p, p.id ? 138 : 136, 8); }
    if (M.noise > 0.45 && p.grounded && x > 110) return {}; if (M.k.s === 'grump') return {}; const out = mv(st, p, p.id ? 138 : 136, 8); if (x < 110) return out;
    // small jumps only: let go early
    if (!p.grounded) { out.jump = p.vy < -430 && was(p).jump; if (x > 133) out.jump = p.vy < 0 && was(p).jump; } else if (x > 132.6 && x < 134.2 && feet(p) > 41.4 * T) out.jump = !was(p).jump; return out;
  }
  function flood(st, p, o, M) {
    const F = M.flood, x = N(p), C2 = F.claw; if (F.t < 1.2 || F.fly !== undefined) return {};
    if (C2 && C2.t < 1.25 && Math.abs(cpuCx(p) - C2.x) < 58) return mv(st, p, C2.s ? 135.4 : 138.6, 6);
    if (p.id) { const out = mv(st, p, C2 ? (C2.s ? 135.6 : 138.6) : 138, 10); if (F.leak > 0.2) tap(p, out); out.jump = false; return out; }
    if (F.layer === undefined || !F.left) return mv(st, p, C2 ? (C2.s ? 135.6 : 138.6) : 136.4, 8); let b = null; for (let c = 134; c < 140; c++) for (const y of [1, 0]) if (tile(c, F.layer + y) === '%') { const d = Math.abs(c + 0.5 - x) + (y ? 0 : 0.3) + (C2 && Math.abs((c + 0.5) * T - C2.x) < 50 ? 6 : 0) - (c === st.col ? 0.7 : 0); if (!b || d < b.d) b = { c, d }; break; }
    if (!b) return {}; st.col = b.c; /* (one block at a time, no dithering between two) */ const out = mv(st, p, clamp(b.c + 0.5, 134.8, 139.2), 5); out.jump = false; out.act = true; return out;
  }
  function king(st, p, o, M) {
    const k = M.k, cx = cpuCx(p), x = N(p), d = Math.sign(cx - k.x) || 1; if (M.done) { const D = G.level.door; return x > TIDE.gate - 2 && !M.gateU ? {} : mv(st, p, (D.x + D.w / 2 + (p.id ? 9 : -9)) / T, 4); }
    if (k.s === 'wait' || k.s === 'rise') return mv(st, p, p.id ? 159 : 164, 6);
    const away = (from, r) => { let to = cx > from ? 1 : -1; if (cx < 160 * T) to = 1; if (cx > 190 * T) to = -1; const out = { [to > 0 ? 'right' : 'left']: Math.abs(cx - from) < r }; if (Math.abs(cx - from) < r && p.grounded && r > 90) out.jump = !was(p).jump; return out; };
    if (k.s === 'raise' && Math.abs(cx - k.tx) < 78) return away(k.tx, 84); if ((k.s === 'burrow' && k.t > 0.5 || k.s === 'burst' && k.t < 0.2) && Math.abs(cx - k.x) < 150) return away(k.x, 170);
    if (!p.id) { if (k.s === 'daze' && k.t < 4.6) { if (Math.abs(cx - k.x) > 86) return mv(st, p, (k.x + d * 74) / T, 6); return { act: true }; } if (k.s === 'flip') return mv(st, p, (k.x + d * 150) / T, 12); return Math.abs(cx - k.x) < 150 ? mv(st, p, clamp((k.x + d * 175) / T, 159.5, 188.5), 14) : {}; }
    if (!M.bucket) { const a = 158.9 * T, b = 189.9 * T, t = Math.abs(cx - a) + (k.x < cx && k.x > a ? 160 : 0) < Math.abs(cx - b) + (k.x > cx && k.x < b ? 160 : 0) ? 160 : 188.9; if (Math.abs(x - t) < 0.7) return tap(p, {}); return mv(st, p, t, 8); }
    if (k.s === 'daze' || k.s === 'flip' || k.s === 'burrow' || k.s === 'burst') return Math.abs(cx - k.x) < 170 ? mv(st, p, clamp((k.x + d * 180) / T, 159, 189.6), 10) : {};
    const f = Math.abs(cx - k.x); if (f > 205) return mv(st, p, (k.x + d * 180) / T, 8); if (f < 60) return mv(st, p, (k.x + d * 120) / T, 8); return pour(p, -d);
  }

  cpuBrain('tidedig', {
    think(st, p, o, dt, info) {
      if (!p.alive || p.stun > 0) return {}; const M = G.mst; if (M.k.s === 'steal') return {};
      return [beach, null, null, null, wreck, grotto, flood, flood, king][M.at] ? (M.at === 6 || M.at === 7 ? flood(st, p, o, M) : M.at === 0 ? beach(st, p, o, M) : M.at === 4 ? wreck(st, p, o, M) : M.at === 5 ? grotto(st, p, o, M) : king(st, p, o, M)) : N(p) < 32 ? dune(st, p) : N(p) < 60 && !(N(p) > 58 && feet(p) > 15 * T) ? pools(st, p, o, M, dt) : flats(st, p, o, M);
    },
  });
})();
