/* Pip & Bo - Computer partner: 33-3 Blizzard Whiteout (js/levels/world33/blizzard-whiteout.js). As Pip it lights, melts,
   lures and dazzles; as Bo it breaks and climbs. It stays near the other one and says what it is about to do. */
'use strict';

(() => {
  const N = q => cpuCx(q) / T, feet = q => cpuFeet(q), solid = c => c === '#' || c === '%';
  const standRow = (c, near) => { let b = null; for (let r = Math.max(1, near - 14); r < Math.min(G.level.rows - 1, near + 14); r++) if (solid(tile(c, r + 1)) && !solid(tile(c, r)) && (b === null || Math.abs(r - near) < Math.abs(b - near))) b = r; return b; };
  // walk to column x: far away by way of spots in between, each kept until it is reached
  function go(st, p, x, tol = 5, row) {
    if (tol > 5) x = Math.floor(x) + clamp(x - Math.floor(x), 0.3, 0.7); // (never on the line between two columns: they would step over it to and fro)
    const at = N(p), near = Math.round(feet(p) / T) - 1; let w = st.way; if (row === undefined || solid(tile(Math.floor(x), row))) row = standRow(Math.floor(x), near); if (row === null) row = near;
    if (Math.abs(x - at) <= 13) { st.way = null; return cpuNav(st, p, x * T, (row + 1) * T, { tol, flow: true, brake: 1 }); }
    const d = Math.sign(x - at);
    if (!w || w.d !== d || (w.x - at) * d < 1.5 || Math.abs(w.x - at) > 13) { w = null; for (let k = 11; k > 1 && !w; k--) { const q = Math.floor(at + d * k), r = standRow(q, near); if (r !== null && Math.abs(r - near) < 7) w = { x: q + 0.5, r, d }; } st.way = w || (w = { x, r: row, d }); }
    return cpuNav(st, p, w.x * T, (w.r + 1) * T, { tol, flow: true, brake: 1 });
  }
  // a spot to wait at: beside the other one when they stand on it (on top of it, it would hop over them and turn round, to and fro)
  function rest(st, p, x, tol) {
    const o = other(p), at = N(p); if (o.alive && o.grounded && Math.abs(N(o) - x) < 1.3 && Math.abs(feet(o) - feet(p)) < 40 && Math.abs(at - N(o)) < 5) { x = N(o) + (at < N(o) ? -1.5 : 1.5); if (Math.abs(at - x) < 0.8) return {}; }
    return go(st, p, x, tol);
  }
  const tap = (out, on = true) => { if (on) out.act = 'tap'; return out; };
  const swing = out => tap(out, G.mst.pickT <= 0);   // Bo's pick, once it is ready again
  // Places that are about to be hit, as [middle, half width]: whoever stands in one leaves it by the side it chose first,
  // whoever stands outside waits there until it is over, instead of walking in and out.
  function clear(st, p, out, zones, free) {
    if (!p.grounded) return out; const x = cpuCx(p), Z = []; // (places that touch are one)
    for (const [m, r] of zones.sort((a, b) => a[0] - a[1] - b[0] + b[1])) { const l = Z[Z.length - 1]; if (l && m - r < l[1] + 14) l[1] = Math.max(l[1], m + r); else Z.push([m - r, m + r]); }
    const z = Z.find(q => x > q[0] && x < q[1]);
    if (z) {
      if (!st.esc) { let d = x - z[0] < z[1] - x ? -1 : 1; if (free && !free(d) && free(-d)) d = -d; st.esc = d; }
      return { [st.esc < 0 ? 'left' : 'right']: true };
    }
    st.esc = 0; const d = out.right ? 1 : out.left ? -1 : 0; if (d && Z.some(q => (d > 0 ? q[0] - x : x - q[1]) > -1 && (d > 0 ? q[0] - x : x - q[1]) < 26)) { delete out.left; delete out.right; delete out.jump; }
    return out;
  }
  const blockAhead = (x, kinds) => G.mst.ice.filter(q => q.hp > 0 && kinds.includes(q.kind) && q.x + q.w > x - 0.5).sort((a, b) => a.x - b.x)[0];

  // the cliff: Bo up the ice, Pip up the rope
  function cliff(st, p, o, dt) {
    const M = G.mst, out = {}, me = feet(p), fi = BZ.faces.findIndex(([c, foot, top]) => me > top * T + 2 && me <= foot * T + 4 && N(p) < c + 0.4); if (fi < 0) return null;
    const [c, foot, top] = BZ.faces[fi], wx = c * T, oUp = o.alive && feet(o) <= top * T + 3 && cpuCx(o) > wx - 12;
    if (p.id === 1) {
      const melt = M.ice.find(q => q.hp > 0 && q.kind === 'melt' && q.x === c);
      if (melt && me < (foot - 1.5) * T && cpuFor(st, 'spk', true, dt) > 1) cpuSay(p, 'Melt it for me!', 2);
      const lump = M.lumps.find(b => !b.dead && c === 55 && b.y < p.y && p.y - b.y < 130);
      if (p.x + p.w > wx - 5 && p.x + p.w < wx + 4) { out.jump = !lump || me > (foot - 1) * T; out.right = true; return out; }
      if (!p.grounded) { cpuSteer(out, p, wx - 11, 2); out.jump = p.vy < 0; return out; }
      if (wx - cpuCx(p) < 34) { out.right = true; return out; }
      return go(st, p, c - 0.45, 5, foot - 1);
    }
    // Pip: shoot what is up there, then the rope
    const q = MODES.whiteout.aim(M, p); if (q && (q.ice || q.lump) && M.shotT <= 0 && p.grounded) { if (q.lump) cpuSay(p, 'Got it!', 1); return tap({}); }
    const want = M.ice.find(z => z.hp > 0 && z.kind === 'melt' && z.x === c); if (want) return go(st, p, c - 5, 6, foot - 1);
    if (oUp) { cpuSteer(out, p, wx - 16, 6); if (wx - 16 - cpuCx(p) < 20) { out.jump = p.grounded ? !CPU.last[p.id].jump : true; } if (wx - cpuCx(p) > 60) return go(st, p, c - 0.9, 6, foot - 1); return out; }
    if (cpuFor(st, 'wait' + fi, true, dt) > 4) cpuSay(p, 'You climb, I’ll cover you!', 2.4);
    return go(st, p, c - (fi === 2 ? 4 : 3), 8, foot - 1);
  }

  function lake(st, p, o, dt) {
    const M = G.mst, w = M.whale, ridge = M.ice.find(q => q.hp > 0 && BZ.ridges.includes(q.x)), x = N(p), lure = M.flares.some(f => f.stuck && f.t > 1.2 && f.x > 63 * T), out = {}, up = w.mode === 'tell' || (w.mode === 'strike' && w.t < 0.5);
    // where the ice is cracking (Bo at the ridge gets in a last blow or two first)
    const zone = up && !(p.id && ridge && w.mode === 'tell' && w.t < 0.4 && cpuCx(p) > ridge.x * T - 34) ? [[w.hx, 74]] : [];
    const free = d => { for (let i = 1; i < 4; i++) { const c = tile(Math.floor(x + d * i), 42), wall = tile(Math.floor(x + d * i), 41); if (c === '.' || solid(wall)) return false; } return true; };
    // (a spot where the ice is broken now is no spot: wait till it has frozen again)
    const iced = q => [-1, 0, 1].every(i => { const c = Math.floor(q) + i; return c < BZ.lake[0] || c > BZ.lake[1] || tile(c, 42) === '%'; });
    return clear(st, p, plan(), zone, free);
    function plan() {
      // (the picture can't hold them both when the other one goes a long way back: it comes to meet them)
      if (st.back) { const g = Math.max(57.2, N(o) + 6); cpuSay(p, 'Coming back for you!', 1.6); return iced(g) ? go(st, p, g, 8) : {}; }
      if (p.id === 1) {
        if (!ridge) return go(st, p, 114.5, 8);
        if (Math.abs(cpuCx(p) - (ridge.x * T - 14)) < 16) { out.right = p.face < 0 || p.x + p.w < ridge.x * T - 14; return swing(out); }
        if (!lure && x > ridge.x - 4 && Math.abs(w.x - cpuCx(p)) < 260) cpuSay(p, 'Throw a flare for it to chase!', 2);
        return iced(ridge.x - 0.46) || x < ridge.x - 9 ? go(st, p, ridge.x - 0.46, 5) : {};
      }
      if (!ridge) return go(st, p, 113.6, 8);
      // Pip: a flare on the ice behind them keeps the narwhal busy
      st.threw = (st.threw || 0) - dt; if (!lure && st.threw <= 0 && M.shotT <= 0 && p.grounded && Math.abs(p.vx) < 90 && x > 66 && N(o) > ridge.x - 12) { if (p.face > 0) return { left: true }; cpuSay(p, 'Look, a light! Over here!', 1.6); st.threw = 2.4; return tap({}); }
      // without a light it comes for whoever stands still: from one spot to the other, a short wait at each
      // (never where the other one stands: it would hop over them and turn round in the air, again and again)
      const spots = [4.6, 7.4, 10.2].map(v => ridge.x - v), open = v => iced(v) && !(o.alive && Math.abs(N(o) - v) < 1.7);
      st.spot = st.spot || 0; st.spotT = (st.spotT || 0) - dt; if (!lure && M.still[0] > 0.45 && Math.abs(p.vx) < 20 && st.spotT <= 0) { st.spot = st.spot ? 0 : 1; st.spotT = 1; }
      if (x < ridge.x - 13) return go(st, p, spots[2], 6);
      if (!open(spots[st.spot])) { const k = [0, 1, 2].filter(i => open(spots[i])).sort((q, r) => Math.abs(spots[q] - x) - Math.abs(spots[r] - x))[0]; if (k === undefined) return {}; st.spot = k; }
      return go(st, p, spots[st.spot], 6);
    }
  }

  function cave(st, p, o, dt) {
    const M = G.mst, y = M.yeti, out = {}, pil = M.pill.find(q => q.hp > 0), x = cpuCx(p);
    // icicles from the roof, and snowballs where they come down
    const zones = y.ices.map(s => [s.x, 33]); for (const b of y.balls) { const h = 42 * T - 30 - b.y, t = h > 0 ? (-b.vy + Math.sqrt(b.vy * b.vy + 1240 * h)) / 620 : 0; if (t < 0.8) zones.push([b.x + b.vx * t, 46]); }
    return clear(st, p, plan(), zones, d => d < 0 || !solid(tile(Math.floor(N(p) + 1.5), 41)));
    function plan() {
      if (M.av.on && p.grounded && Math.abs(x - BZ.sledX) < 46) return {};
      if (M.av.on) return go(st, p, BZ.sledX / T + (p.id ? 0.5 : -0.5), 6);
      if (!pil) return rest(st, p, 131 + p.id, 8);
      if (p.id === 0) {
        if (y.mode === 'sleep') return rest(st, p, 129, 8);
        // (a dazzled yeti is what Bo waits for; one who never comes is shown now and then what to do)
        const q = MODES.whiteout.aim(M, p), wait = cpuFor(st, 'daz', !!(q && q.yeti), dt); if (q && q.yeti && M.shotT <= 0 && p.grounded && (Math.abs(cpuCx(o) - pil.x) < 200 || wait > 4)) { cpuSay(p, 'Now! Hit the ice!', 1.8); return tap(p.face < 0 ? { right: true } : {}); }
        return rest(st, p, pil.i ? 138.5 : 130.6, 10);
      }
      const safe = y.mode === 'dazzle' || pil.i === 0;
      if (!safe) { if (y.mode !== 'sleep' && cpuFor(st, 'eyes', true, dt) > 2) cpuSay(p, 'A flare in its eyes!', 2); return rest(st, p, 138.6, 8); }
      if (Math.abs(x - pil.x + 22) < 14) { out.right = p.face < 0; return swing(out); }
      return go(st, p, pil.x / T - 0.75, 5);
    }
  }

  function sled(st, p) {
    const M = G.mst, q = M.sled, out = {}, d = q.d, lag = p.id ? 8 : 0;
    // (a leap is for two: it presses when the person does, or at the last moment)
    if (q.duo.on[1 - p.id] && !q.duo.on[p.id]) { out.jump = !CPU.last[p.id].jump; return out; }
    for (const g of BZ.gaps) if (g[2] !== 2 && !q.air && !(g[2] && q.duo.on[p.id]) && g[0] - d > 6 && g[0] - d < (g[2] ? 72 : 66) - lag && (g[2] || p.id === 0)) { out.jump = !CPU.last[p.id].jump; return out; }
    if (d > BZ.ramp[0] + 40 && d < BZ.ramp[1] && !q.armed[p.id]) out.jump = !CPU.last[p.id].jump;
    if (p.id === 1) { for (const b of BZ.bars) if (M.broke[b] === undefined && b - d < 118 && b - d > 0) swing(out); } else for (const c of BZ.curts) if (!M.broke[c] && c - d < 560 && c - d > 0 && !M.flares.length) tap(out, M.shotT <= 0);
    return out;
  }

  function station(st, p, o, dt) {
    const M = G.mst, S = BZ.gx, G0 = BZ.gy, out = {}, x = N(p), top = feet(p) < (G0 - 11) * T, wall = M.ice.find(q => q.x === S + 28), oTop = feet(o) < (G0 - 11) * T;
    if (!top && !M.lit && x > S + 4.5 && x < S + 27.4 && (M.gustT < 0.35 || M.gust > 0.12)) { if (p.grounded) { out.down = true; return out; } return go(st, p, x + 1, 8); }
    // (no jump over a pit that would end in the next gust)
    if (!top && !M.lit && p.grounded && M.gustT < 1 && [S + 11, S + 19].some(c => x > c - 2.7 && x < c + 0.3)) return out;
    if (!top) {
      if (p.id === 0) {
        const q = MODES.whiteout.aim(M, p); if (q && p.grounded && M.shotT <= 0 && (q.lamp || q.gear) && q.x > cpuCx(p) - 60) return tap({});
        if (wall.hp > 0) { const l = M.lamps.find(z => !z.on && z.x > S * T); return go(st, p, l ? Math.min(l.x / T - 1.5, S + 26) : S + 26.2, 8); }
        if (!M.gear) return go(st, p, S + 30.6, 6);
      } else if (wall.hp > 0) { if (Math.abs(cpuCx(p) - (wall.x * T - 14)) < 15) { out.right = p.face < 0; return swing(out); } const l = M.lamps.find(z => !z.on && z.x > S * T && z.x < (S + 26) * T); if (l && l.x / T < x + 4 && x > l.x / T - 1) return go(st, p, x, 8); return go(st, p, S + 27.55, 5); }
      if (!M.gear) return go(st, p, S + 29.2, 8);
      const m = M.plat, c = (m.x + m.w / 2) / T + (p.id ? 1.1 : -1.1);
      if (p.onMover === m) { cpuSteer(out, p, c * T, 6); if (!m.on[o.id] && cpuFor(st, 'lift', true, dt) > 2) cpuSay(p, 'Hop on the lift!', 2); return out; }
      if (m.y < (G0 - 2) * T) return go(st, p, S + 28.6, 8);
      cpuSteer(out, p, c * T, 6); if (cpuCx(p) < c * T && p.grounded && p.x + p.w > m.x - 8 && p.x < m.x) out.jump = !CPU.last[p.id].jump; if (!p.grounded) out.jump = p.vy < 0; return x < S + 29 ? go(st, p, S + 29.4, 5) : out;
    }
    if (p.onMover === M.plat) { if (M.plat.y > (G0 - 12) * T + 1) { cpuSteer(out, p, M.plat.x + M.plat.w / 2 + (p.id ? 32 : -32), 6); return out; } out.right = true; return out; }
    if (!M.lit) {
      if (M.bIce > 0) { if (p.id === 1) { const bx = (S + 46) * T; if (Math.abs(cpuCx(p) - bx + 24) < 14) { out.right = p.face < 0; return swing(out); } return go(st, p, S + 45.1, 5, G0 - 13); } const q = M.iceT > 16 && MODES.whiteout.aim(M, p); if (q && q.beacon && M.shotT <= 0) { cpuSay(p, 'I can melt some of it!', 6); return tap({}); } return go(st, p, S + 42.5, 8, G0 - 13); }
      if (p.id === 0) { const q = MODES.whiteout.aim(M, p); if (q && q.beacon && M.shotT <= 0) { cpuSay(p, 'Here goes!', 1.4); return tap({ right: true }); } return go(st, p, S + 43, 8, G0 - 13); }
      if (cpuFor(st, 'lamp', true, dt) > 2) cpuSay(p, 'Light the beacon!', 2); return go(st, p, S + 48, 8, G0 - 13);
    }
    // the far half of the door for itself: in the middle of it nobody could get in beside it
    void oTop; const d = G.level.door, mid = d.x + d.w / 2, e = cpuCx(o) - mid; if (!st.side || Math.abs(e) > 40) st.side = e > 0 ? -1 : 1; return M.lit > 3.2 ? go(st, p, (mid + st.side * 15) / T, 4, G0 - 13) : {};
  }

  cpuBrain('whiteout', {
    bubblePos: p => STORMCHASE.bubble(p),   // (what it says goes over the person's button, not across it)
    think(st, p, o, dt, info) { if (G.mst.sled.on || !p.alive) return this.plan(st, p, o, dt, info); st.easy = G.mst.up[p.id]; return stormManners(st, p, o, this.plan(st, p, o, dt, info) || {}, dt); },
    plan(st, p, o, dt, info) {
      const M = G.mst, out = {}; if (M.sled.on) return sled(st, p); if (!p.alive) return {}; const x = N(p); void info;
      if (M.part === 6) return station(st, p, o, dt);
      // Pip lights what is near on the way
      if (p.id === 0 && x < 121 && p.grounded && M.shotT <= 0) { const q = MODES.whiteout.aim(M, p, 330); if (q && (q.lamp || (q.ice && x < 34)) && q.x > cpuCx(p) - 40) return tap({}); }
      if (x < 36.9 && feet(p) > 56 * T) {
        const b = blockAhead(x, ['pick', 'melt']); if (b && b.x < 35) {
          if (p.id === 1 && b.kind === 'pick') { if (Math.abs(cpuCx(p) - (b.x * T - 14)) < 15) { out.right = p.face < 0; return swing(out); } return go(st, p, b.x - 0.46, 5); }
          if (cpuFor(st, 'b' + b.x, Math.abs(x - b.x) < 5, dt) > 2.5) cpuSay(p, b.kind === 'pick' ? 'Smash the ice!' : 'A flare will melt that!', 2); return go(st, p, b.x - (b.kind === 'pick' ? 3 : 2.2) - p.id, 8);
        }
      }
      if (x < 62 && feet(p) > 42 * T + 4) { const c = cliff(st, p, o, dt); if (c) return c; }
      const gone = x - N(o); st.back = o.alive && !M.av.on && x > 62 && x < 145 && gone > (st.back ? 9 : 25);
      if (x < 113 || st.back) {
        // wait at the top until the other one is up
        if (x < 63 && feet(o) > 42 * T + 4 && o.alive) return go(st, p, 57.2 + p.id * 0.6, 6);
        return lake(st, p, o, dt);
      }
      if (x < 126 && N(o) < 113 && o.alive) return go(st, p, 116 + p.id * 1.4, 8);
      return cave(st, p, o, dt);
    },
  });
})();
