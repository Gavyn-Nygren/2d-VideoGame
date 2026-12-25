/* Pip & Bo - Computer partner: 34-2 Ice Fortress Raid (js/levels/world34/ice-fortress-raid.js). As Pip it throws an axe at
   whatever the way needs next and keeps close when arrows fly; as Bo it has the shield up in time and bashes the rest. */
'use strict';

(() => {
  const MF = () => MODES.icefort, N = q => cpuCx(q) / T, H_ = q => MF().hOf(q), solid = c => c === '#' || c === '%';
  const standRow = (c, near) => { let b = null; for (let r = Math.max(1, near - 9); r < Math.min(G.level.rows - 1, near + 9); r++) if (solid(tile(c, r + 1)) && !solid(tile(c, r)) && (b === null || Math.abs(r - near) < Math.abs(b - near))) b = r; return b; };
  // walk to column x, far away by way of spots in between
  // (every jump is a full one, also a hop over the partner where there is no way on yet)
  function go(st, p, x, tol = 5) { const out = walk(st, p, x, tol); if (p.grounded) st.leap = !!out.jump; else if (st.leap && p.vy < 0) out.jump = true; return out; }
  function walk(st, p, x, tol) {
    const at = N(p), near = Math.round(cpuFeet(p) / T) - 1, d = Math.sign(x - at); let w = st.way; if (Math.abs(x - at) <= 11) { st.way = null; const r = standRow(Math.floor(x), near); return cpuNav(st, p, x * T, ((r === null ? near : r) + 1) * T, { tol }); }
    if (!w || w.d !== d || (w.x - at) * d < 1.5 || Math.abs(w.x - at) > 12) { w = null; for (let k = 10; k > 1 && !w; k--) { const q = Math.floor(at + d * k), r = standRow(q, near); if (r !== null && Math.abs(r - near) < 5) w = { x: q + 0.5, r, d }; } st.way = w || (w = { x, r: near, d }); }
    return cpuNav(st, p, w.x * T, (w.r + 1) * T, { tol });
  }
  const tap = (out = {}) => { out.act = 'tap'; return out; }, face = (p, d) => (p.face === d ? {} : { [d > 0 ? 'right' : 'left']: true }), hold = out => { out.act = 'hold'; return out; };
  const press = p => !CPU.last[p.id].jump;
  // from where it stands up onto a platform (centre x, top y): along to the edge, a jump, steering over it in the air
  // (reach: how far from the middle of it a jump gets there; a small step is left from where one stands, not from its very edge)
  function hop(p, edge, to, y, reach = 76) {
    const out = {}; if (!p.grounded) { cpuSteer(out, p, to, 6); out.jump = p.vy < 0 && cpuFeet(p) > y - 34; return out; }
    const d = Math.sign(to - edge); if (Math.abs(to - cpuCx(p)) < reach && cpuFeet(p) > y + 8) { out[to > cpuCx(p) ? 'right' : 'left'] = Math.abs(to - cpuCx(p)) > 8; out.jump = press(p); return out; }
    out[d > 0 ? 'right' : 'left'] = true; if ((cpuCx(p) - edge) * d > -9) out.jump = press(p); return out;
  }
  // on the lift, the catapult and the ram: whoever is on it first goes to the far end and makes room; with both on it anywhere will do
  const room = (m, k, a, b) => m.x + (m.on[1 - k] ? (k ? b : a) : b), there = (m, cx, to) => (m.on[0] && m.on[1]) || Math.abs(cx - to) < 11;
  const throwAt = (M, p, k) => { const q = MF().aim(M, p); return q && k.includes(q.k) && M.axeT <= 0 && !M.axes.some(a => a.q && !a.back) ? q : null; };

  cpuBrain('icefort', {
    think(st, p, o, dt) {
      const M = G.mst, k = p.id, x = N(p), h = H_(p), cx = cpuCx(p), out = {}, bo = G.players[1], pip = G.players[0], v = M.vol, g = M.gi, L = IFR; if (!p.alive || M.win || M.air[k]) return {};
      const near = Math.abs(p.x - o.x) < 46 && Math.abs(p.y - o.y) < 60, danger = v.on > 0 || v.horn > 0.35;
      // arrows overhead: Bo stands under his shield, Pip comes to him (or stays under a roof)
      const underFire = (to, stop) => { if (k === 1) { if (stop || !near) { if (o.alive && !near && Math.abs(o.x - p.x) < 260 && !MF().cover(o)) cpuSteer(out, p, cpuCx(o) + 30, 12); } else cpuSteer(out, p, to * T, 10); return hold(out); } if (MF().cover(p) && !near) return out; cpuSteer(out, p, cpuCx(bo) - 18, 8); if (!cpuFor(st, 'sh', !near, dt)) return out; if (st._for_sh > 1) cpuSay(p, 'Shield! Shield!', 1.6); return out; };

      // ----- the ram
      if (M.ram.on) {
        const at = M.ram.rx[k], fire = v.on > 0 || v.horn > 0; if (k === 1) { if (Math.abs(at - 104) > 8) out[at < 104 ? 'right' : 'left'] = true; return fire ? hold(out) : out; } if (Math.abs(at - 74) > 8) out[at < 74 ? 'right' : 'left'] = true; const q = throwAt(M, p, ['door']); if (q) { cpuSay(p, 'I’ve got the door!', 1.4); return tap(out); } return out;
      }
      // ----- the hall
      if (M.part >= 6) {
        const hd = M.hand; if (M.ket.show) { if (M.ket.in[k]) return {}; return go(st, p, M.ket.x / T, 6); } if (M.ice[k] > 0) return {};
        if (g.mode === 'inhale' || g.mode === 'blow') { if (k === 1) { if (Math.abs(x - 273) > 1.2 && g.mode === 'inhale' && g.t < 0.8) { cpuSteer(out, p, 273 * T, 10); } else Object.assign(out, face(p, 1)); if (cpuCx(o) > cx && g.mode === 'inhale') cpuSay(p, 'Behind me!', 1.6); return g.t > 0.35 || g.mode === 'blow' ? hold(out) : out; } cpuSteer(out, p, cpuCx(bo) - 27, 6); return out; }
        if (g.mode === 'aim' || g.mode === 'fall') { const d = cx - g.tx; if (Math.abs(d) < 104) { const dir = cx < 266 * T ? 1 : cx > 285 * T ? -1 : d < 0 ? -1 : 1; out[dir > 0 ? 'right' : 'left'] = true; } return out; }
        if (g.mode === 'rest') { const mid = hd.x + hd.w / 2; if (k === 0) { if (p.onMover === hd) { cpuSteer(out, p, mid, 16); if (cpuFor(st, 'poke', true, dt) > 1.4) cpuSay(p, 'Bash his thumb!', 1.6); return out; } return hop(p, mid + (cx < mid ? -60 : 60), mid, hd.y); } const s = cx < mid ? -1 : 1, X = mid + s * (hd.w / 2 + 12); if (Math.abs(cx - X) > 9) { cpuSteer(out, p, X, 6); return out; } if (hd.on[0] && M.bashT <= 0) return tap(face(p, -s)); if (p.face !== -s) return face(p, -s); if (!hd.on[0] && cpuFor(st, 'thumb', true, dt) > 1.6) cpuSay(p, 'Get on his hand!', 1.6); return out; }
        if (g.mode === 'lift' || g.mode === 'up' || g.mode === 'hurt') { if (k === 0) { if (throwAt(M, p, ['chain'])) return tap(); if (p.onMover === hd) cpuSteer(out, p, hd.x + hd.w / 2, 14); return out; } return go(st, p, 272, 20); }
        return go(st, p, 272 - (k ? 0 : 1.6), 14);
      }
      // ----- the hill
      if (x > 152 && h > 38) { const d = M.deck, to = room(d, k, 56, 136); if (p.onMover === d) { if (k === 1 && d.on[0] && M.bashT <= 0) return tap(face(p, 1)); if (!there(d, cx, to)) { cpuSteer(out, p, to, 8); return out; } if (cpuFor(st, 'ram', true, dt) > 2.4) cpuSay(p, k ? 'All aboard!' : 'Bash the brake!', 2); return out; } return cx > d.x + d.w ? hop(p, d.x + d.w + 14, d.x + d.w - 40, d.y) : hop(p, d.x - 14, d.x + 40, d.y); }   // (from whichever side)
      // ----- the courtyard
      if (x > 120 && M.part >= 4) {
        const stone = M.blocks.find(b => b.kind === 'stone' && b.hp > 0), s = M.spoon; if (!p.grounded && h > 22.4) { cpuSteer(out, p, (124 + k) * T, 8); return out; }
        if (danger && !(stone && k === 1 && v.on <= 0 && v.horn < 0.7 && Math.abs(cx - 129.4 * T) < 12)) { if (p.onMover === s) { if (k === 1) return hold(out); if (throwAt(M, p, ['tie'])) return tap(); return out; } return underFire(128.4, true); }
        if (stone) { if (k === 1) { if (Math.abs(cx - 129.4 * T) < 10) return M.bashT <= 0 ? tap(face(p, 1)) : {}; cpuSteer(out, p, 129.4 * T, 5); return out; } return go(st, p, Math.min(126.6, N(o) - 1.3), 8); }
        const to = room(s, k, 36, 88); if (p.onMover === s) { if (!there(s, cx, to)) { cpuSteer(out, p, to, 6); return out; } if (k === 0 && throwAt(M, p, ['tie'])) { cpuSay(p, 'Hold on to your hat!', 2); return tap(); } if (cpuFor(st, 'sp', true, dt) > 2.2) cpuSay(p, k ? 'Cut the rope!' : 'Hop in!', 2); return out; } return hop(p, s.x - 6, to, s.y);
      }
      // ----- the ramparts
      if (h > 42.5 || (M.part === 3 && x > 85)) {
        const f = M.foes.find(q => !q.dead && q.x > cx - 30), br = f && f.k === 'brute', coming = M.arrows.some(a => !a.rain && Math.abs(a.x - cx) < 210 && (a.x - cx) * a.vx < 0) || M.foes.some(q => !q.dead && q.k === 'bow' && q.a > 0.45 && Math.abs(q.x - cx) < 420);
        if (k === 0) { if (throwAt(M, p, ['bow', 'brute'])) return tap(); if (br && f.x - cx < 230) return go(st, p, f.x / T - 5.6, 10); if (coming && p.grounded && Math.abs(p.x - o.x) < 200 && !near) { cpuSteer(out, p, cpuCx(bo) - 20, 8); if (tile(Math.floor((cx + (out.right ? 24 : -24)) / T), L.row(43)) === '.') return {}; return out; } if (N(o) < x - 5 && x < 118) return {}; return go(st, p, 123, 8); }
        if (br && h > f.h + 3.4 && Math.abs(cx - f.x) < 52) { cpuSteer(out, p, f.b.x * T - 15, 3); return out; }   // (on his helmet: down again in front of him)
        const past = M.foes.find(q => !q.dead && q.k === 'brute' && q.x < cx && cpuCx(o) < q.x && cx - q.x < 460); if (past && o.alive) { const X = (past.b.x + past.b.w) * T + 15; if (Math.abs(cx - X) > 9) return Math.abs(cx - X) < 40 ? (cpuSteer(out, p, X, 6), out) : go(st, p, X / T, 6); return M.bashT <= 0 ? tap(face(p, -1)) : {}; }   // (it got past one, but Pip didn't)
        if (br && f.x - cx < 150) { if (f.a > 0.25 || f.swing > 0) return hold(face(p, 1)); const X = f.b.x * T - 15; if (Math.abs(cx - X) > 9) { cpuSteer(out, p, X, 6); return out; } return M.bashT <= 0 ? tap(face(p, 1)) : {}; }
        if (N(o) < x - 6 && x < 118 && p.grounded) return coming ? hold({}) : {}; const w = go(st, p, br ? Math.min(123, f.b.x - 1) : 123, 8); return coming && p.grounded && !w.jump ? hold(w) : w;
      }
      // ----- the wall
      if (x > 54.4 && M.part >= 2) {
        const S = M.steps, c0 = p.onMover, on = S.indexOf(c0), lift = M.lift, drop = X => M.drops.some(d => Math.abs(d.x - X) < 30 && (d.fall || d.t < 0.95)), wantStep = i => { const s = S[i]; if (!s.off || k) return null; const q = throwAt(M, p, ['step']); return q ? tap() : null; };
        // (with both of them on one step Pip goes first, but nobody waits for long)
        const even = o.alive && o.grounded && (p.onPartner || (c0 ? o.onMover === c0 : !o.onMover && Math.abs(cpuFeet(o) - cpuFeet(p)) < 12)); if (!p.grounded) st._for_two = 0;
        const busy = i => o.alive && Math.abs(cpuCx(o) - S[i].x - 36) < 58 && Math.abs(cpuFeet(o) - S[i].y) < 96 && !(even && (!k || p.onPartner || cpuFor(st, 'two', true, dt) > 0.8));
        const to = i => { const s = S[i], X = s.x + 36, c = p.onMover, edge = c ? (X > cx ? c.x + c.w - 4 : c.x + 4) : X; if (s.off) { const t = wantStep(i); if (t) return t; if (k && cpuFor(st, 's' + i, true, dt) > 2.2) cpuSay(p, 'Axe, please!', 2); return {}; } if (busy(i) && p.grounded) return {}; if (i > 2 && drop(X) && p.grounded) return {}; return hop(p, edge, X, s.y, c ? 140 : 76); };
        if (h > 29.4 && x > 64 && x < 78) { const X = (o.alive && H_(o) > 29 ? cx > cpuCx(o) : k) ? 71.6 : 68.6; if (!p.grounded) { cpuSteer(out, p, X * T, 8); return out; } if (Math.abs(x - X) > 0.4) { cpuSteer(out, p, X * T, 8); return out; } if (throwAt(M, p, ['nose'])) { cpuSay(p, 'Coochie coo!', 2); return tap(); } if (k && cpuFor(st, 'n', true, dt) > 2.6) cpuSay(p, 'Tickle its nose!', 2); return {}; }
        if (!k && throwAt(M, p, ['step'])) return tap();
        // which way up from here: steps 3 to 5 from the second ledge, 0 to 2 from the snow
        if (h > 20.6) {
          if (on >= 0) st.last = on;
          if (on >= 3) return on === 5 ? hop(p, S[5].x + 68, 66 * T, L.y(30), 140) : to(on + 1);
          if (!p.grounded && st.last >= 3) { const n = Math.min(5, st.last + 1), s = st.last === 5 ? { x: 66 * T - 36, y: L.y(30) } : S[n]; if (cpuFeet(p) > s.y + 60 && p.vy > 0) { st.last = 2; return {}; } return hop(p, 0, s.x + 36, s.y); }
          if (p.onMover === lift || x > 66.9) { const d = M.drops[2]; if (d && x > 68.6 && x < 70 && (d.fall || d.t < 0.8)) return {}; if (!p.grounded) { cpuSteer(out, p, 67.5 * T, 6); return out; } st.last = 2; cpuSteer(out, p, 66.7 * T, 6); return out; }
          if (S[3].off) { const t = wantStep(3); return t || {}; } if (p.grounded && (busy(3) || (o.alive && H_(o) > 20.6 && H_(o) < 25 && o.x < p.x))) { if (x < 66.4) cpuSteer(out, p, 67.6 * T, 6); return out; } if (drop(S[3].x + 36) && p.grounded) return {}; st.last = p.grounded ? 2 : st.last; return hop(p, 66 * T + 6, S[3].x + 36, S[3].y);
        }
        if (h > 9.4 && x > 62 && on < 0) {
          const ball = M.balls.find(b => !b.big && b.x > cx - 20 && b.x - cx < 210 && Math.abs(b.y - cpuFeet(p)) < 90); if (ball) { if (k === 1) return hold(face(p, 1)); if (Math.abs(bo.x - p.x) < 90 && bo.alive && Math.abs(bo.y - p.y) < 40) { cpuSteer(out, p, cpuCx(bo) - 22, 6); return out; } out.jump = ball.x - cx < 78 && ball.x > cx ? (p.grounded ? press(p) : true) : false; return out; }
          const X = room(lift, k, 46, 116); if (p.onMover === lift && there(lift, cx, X)) { if (throwAt(M, p, ['knot'])) { cpuSay(p, 'Hold tight!', 1.6); return tap(); } if (cpuFor(st, 'li', true, dt) > 2.4) cpuSay(p, k ? 'Cut that rope!' : 'Get on!', 2); return {}; } if (!p.grounded) { cpuSteer(out, p, Math.max(cx, 65 * T), 6); out.jump = p.vy < 0; return out; } cpuSteer(out, p, X, 6); return out;
        }
        if (on >= 0) { st.last = on; if (on === 2) return hop(p, S[2].x + 68, 64.6 * T, L.y(10), 150); return to(on + 1); }
        if (!p.grounded && st.last >= 0 && h > 1) { const s = st.last === 2 ? { x: 64.6 * T - 36, y: L.y(10) } : S[Math.min(2, st.last + 1)]; if (!(cpuFeet(p) > s.y + 60 && p.vy > 0)) return hop(p, 0, s.x + 36, s.y); }
        st.last = -1; if (h < 2 && Math.abs(x - 59.6) > 1.9 && p.grounded) return go(st, p, 59.4 - (k ? 1 : 0), 8); return to(0);
      }
      // ----- the beach
      const f = M.blocks.find(b => b.kind === 'stakes' && b.hp > 0); if (f && k === 1 && x > f.x + f.w && N(o) < f.x) { const X = (f.x + f.w) * T + 15; if (Math.abs(cx - X) < 10 && p.grounded) return M.bashT <= 0 ? tap(face(p, -1)) : {}; return danger ? hold(go(st, p, X / T, 5)) : go(st, p, X / T, 5); }   // (Pip is still behind the stakes)
      if (danger && M.part === 1 && x > 13.4) { if (k === 1 && f && x > 24 && v.on <= 0 && v.horn < 0.75) { /* one more */ } else return underFire(f ? Math.min(57, 25.5) : 57); }
      if (f && x < 27) { if (k === 1) { const X = f.x * T - 15; if (Math.abs(cx - X) < 10 && p.grounded) return M.bashT <= 0 ? tap(face(p, 1)) : {}; return go(st, p, X / T, 5); } if (N(o) > 24 && cpuFor(st, 'f', true, dt) > 2) cpuSay(p, 'Bash it!', 2); return go(st, p, 24, 8); }
      if (x > N(o) + 3.4 && x < 54 && o.alive) return {}; return go(st, p, 57.4 - k, 8);
    },
  });
})();
