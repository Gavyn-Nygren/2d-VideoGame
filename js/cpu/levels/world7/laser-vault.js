/* Pip & Bo - Computer partner: 7-3 Laser Vault (js/levels/world7/laser-vault.js). As Pip it keeps the lamp on whatever needs
   light (hidden lasers, the owl, the crystals, the guards' eyes); as Bo it works out how the mirror has to stand. */
'use strict';

(() => {
  const V = () => MODES.moonvault, cx = vltCx, F = () => VLT.fl, tapJ = p => !CPU.last[p.id].jump;

  // on along the floor to x: over the wires, under the high ones, past the blinkers when they sleep
  function go(st, p, x, out, tol = 6) {
    const X = cx(p), d = Math.sign(x - X), ft = vltFt(p), fast = Math.abs(p.vx) > 120; if (Math.abs(x - X) <= tol) return true; let run = d; const near = v => (v - X) * d;
    for (const b of st.beams) {
      if (b.dead || b.lion || b.fed || st.part === 'rope') continue; if (b.posts === 1 && b.per) { const s = near(b.x); if (b.y + b.max < ft - 40 || s < -24 || s > 130 || near(x) < s - 20) continue; const T0 = b.per[0] + b.per[1], u = (st.clock + b.per[2]) % T0, rest = u >= b.per[0] ? T0 - u : 0, need = (s + 26) / 190 + 0.08; if (s > 16 ? rest < need : false) { if (s < 44) run = -d; else if (s < 62) run = 0; } continue; }
      if (!b.floor || b.floor - ft > 130 || b.floor - ft < -20) continue; const c = b.x + (b.posts === 3 ? 38 : 34), s = near(c), vr = (b.vx || 0) * 120 * d, at = (220 - vr) * 0.33 + 6;
      if (b.posts === 2) { const h = st.hero[p.id]; if (h.bk === b) { if (s > 128 || s < 0) h.bk = null; else run = -d; } else if (s > -46 && s < at && p.grounded) { if (fast && p.vx * d > 0 && s > 40 || s < 24) out.jump = tapJ(p); else { h.bk = b; run = -d; } } if (!p.grounded && p.vy < 0 && s > -60 && s < 130) out.jump = true; }
      else if (b.posts === 3) { if (s > -66 && s < 70) { out.down = p.grounded; } }
    }
    // a block in the way
    const fx = X + d * 24, foot = ft - 6; if (run === d && BEAMS.tile(fx, foot) && p.grounded && !out.down) out.jump = tapJ(p); if (!p.grounded && p.vy < 0 && (BEAMS.tile(X + d * 20, ft - 4) || BEAMS.tile(X + d * 34, ft - 4))) out.jump = true;
    if (run > 0) out.right = true; else if (run < 0) out.left = true; return false;
  }
  const hop = (st, p, out) => { const m = st.mouse; if (!m.on || m.wait > 0.12) return false; const s = (cx(p) - m.x) * m.dir; if (s > -34 && s < 74) { if (p.grounded) { if (s < 66 && s > -10) out.jump = tapJ(p); out.act = false; return true; } out.act = false; out.jump = p.vy < 0; return true; } return !p.grounded; };
  const turn = (out, p, f) => { if ((p.face || 1) !== f) out[f > 0 ? 'right' : 'left'] = true; };
  const tilt = (out, h, want, tol = 1) => { const d = want - h.tilt; if (!h.hold) return false; if (Math.abs(d) > tol) out[d > 0 ? 'jump' : 'down'] = true; return Math.abs(d) <= tol; };
  // how the mirror has to stand to send light coming along (ix, iy) on to (x, y)
  const mirrorFor = (p, f, ix, iy, x, y) => { const mx = cx(p) + f * 10, my = p.y + 0, l = Math.hypot(x - mx, y - my), nx = (x - mx) / l - ix, ny = (y - my) / l - iy; return Math.atan2(-ny, nx * f) * 57.3; };

  function rope(st, p, h, out, info) { let want = VLT.rope.xs[p.id]; for (const b of st.beams) { const y = b.y - (p.y + 26); if (b.posts > 1 && b.posts !== 4 || y > 105 || y < -30) continue; if (y > 105) continue; const e = b.x + b.dx * b.max; if (b.posts === 4) want = p.id ? Math.max(want, 470) : Math.min(want, 310); else if (b.side > 0 && !p.id) want = Math.max(want, e + 26); else if (b.side < 0 && p.id) want = Math.min(want, e - 26); } const d = want - cx(p) - h.sv * 0.22; if (Math.abs(d) > 5) out[d > 0 ? 'right' : 'left'] = true; return out; }

  // is he still dazzled (or in love with himself) for as long as it takes to run d pixels?
  const calm = (g, d) => (g.s === 'blind' ? VLT.guard.blind - g.t : g.s === 'proud' ? VLT.guard.proud - g.t : 0) > d / 205 + 0.3;

  function vault(st, M, p, o, h, dt, info) {
    const out = {}, X = cx(p), pip = p.id === 0, t = T, sk = info.skill === undefined ? 1 : info.skill; if (h.caught > 0 || p.stun > 0) return out;
    if (!st.doors.lion) { // the lion gate
      const end = 45.6 * t; if (pip) { const lim = Math.min(cx(o) - 60, 58 * t); if (X < end - 40) go(st, p, Math.min(end - 34, cx(o) > end ? end - 34 : 1e9), out); else go(st, p, Math.max(end - 34, Math.min(lim, X + 60)), out, 12); return out; }
      if (cx(o) < 20 * t && !info.partnerCpu && X > 26 * t) { cpuSay(p, 'Bring the light!', 2); } if (X > end - 70) { out.act = true; if (h.hold) { tilt(out, h, 0, 1); if (X < 51.5 * t) out.right = true; } } else go(st, p, end - 40, out); return out;
    }
    if (!st.doors.owl) { // the owl, high up
      const e = st.eyes[0]; if (pip) { if (go(st, p, 68.4 * t, out, 10)) { turn(out, p, 1); if (h.tilt !== 0 && Math.abs(h.tilt) > 4) { out.act = true; tilt(out, h, 0, 2); } } return out; }
      if (Math.abs(X - 72.6 * t) > 12) { go(st, p, 72.6 * t, out, 8); return out; } if (p.face > 0 && !h.hold) { out.left = true; return out; } out.act = true; if (cx(o) < 62 * t && !info.partnerCpu) cpuSay(p, 'Shine at my mirror!', 2); const F0 = st.fan, l = F0 ? Math.hypot(st.mir.x - F0.x, st.mir.y - F0.y) || 1 : 1; const w = F0 && h.hold ? [(st.mir.x - F0.x) / l, (st.mir.y - F0.y) / l] : [1, 0]; const q = [e.x - st.mir.x, e.y - st.mir.y], k = Math.hypot(...q); tilt(out, h, h.hold ? Math.atan2(-(q[1] / k - w[1]), -(q[0] / k - w[0])) * 57.3 : 50, 1.2); return out;
    }
    if (!st.doors.wax) { // the crystal and the wax
      const g = st.gems[0], l = st.locks[0]; if (pip) return feed(st, p, h, out, g, 87 * t); return smelt(st, M, p, o, h, out, g, l, info, dt);
    }
    if (X < 122.5 * t && Math.min(X, cx(o)) < 121 * t || X < 109 * t) { go(st, p, X < 113 * t ? 119 * t : 124.6 * t, out, 8); return out; }
    if (X < 181 * t || o.alive && !st.doors.great && cx(o) < 177.5 * t) return night(st, M, p, o, h, out, info, dt);
    if (!st.doors.great) { const g = st.gems[1], l = st.locks.filter(q => q.door === 'great' && !q.done)[0]; if (X < 184 * t) { go(st, p, 185 * t, out); return out; } if (hop(st, p, out)) return out; if (pip) return feed(st, p, h, out, g, 185.3 * t); return smelt(st, M, p, o, h, out, g, l, info, dt); }
    // the stone
    const s = st.stone, side = pip ? -78 : 78; if (go(st, p, s.x + side, out, 12)) { turn(out, p, -Math.sign(side)); out.act = p.grounded; } return out;
  }
  function feed(st, p, h, out, g, x) { if (Math.abs(cx(p) - x) > (h.hold ? 26 : 8)) { go(st, p, x, out, 6); return out; } if (p.face < 0 && !h.hold) { out.right = true; return out; } out.act = true; const L = V().lampAt(p, h); tilt(out, h, Math.atan2(L.y - g.y, g.x - L.x) * 57.3, 3); return out; }
  function smelt(st, M, p, o, h, out, g, l, info, dt) {
    if (!l) return out; const bx = g.beam.x, x = bx - 11; if (Math.abs(cx(p) - x) > (h.hold ? 9 : 5)) { if (cx(p) > bx - 80 && cx(p) < bx + 26 && (h.hold || p.face > 0)) { out.act = true; out[cx(p) < x ? 'right' : 'left'] = true; return out; } go(st, p, x, out, 4); return out; } if (p.face < 0 && !h.hold) { out.right = true; return out; }
    out.act = true; if (!g.lit && !info.partnerCpu && cpuFor(M, 'dark', true, dt) > 2) { cpuSay(p, 'Light the crystal!', 2); M._for_dark = 0; } const m = st.mir, q = [l.x - m.x, l.y - m.y], k = Math.hypot(...q); if (h.hold) tilt(out, h, Math.atan2(-(q[1] / k - 1), q[0] / k) * 57.3, 0.9); return out;
  }
  // from vase to vase. Pip waits until both can go, dazzles the next guard from afar and never leaves Bo behind; Bo runs while
  // the guard is blind, and if nobody helps him he lets the guard admire himself
  function night(st, M, p, o, h, out, info, dt) {
    const X = cx(p), O = cx(o), pip = p.id === 0, up = st.guards.filter(g => g.s !== 'sleep'), g = up.find(q => q.x > X - 4), last = up.find(q => q.x > O - 4 && q.x < X + 4), vase = VLT.vases.map(v => v[p.id]);
    const hide = v => { if (Math.abs(X - v.x) < 16 && p.grounded) out.down = true; else go(st, p, v.x, out, 9); }, here = last && vase.find(v => v.x > last.x1 - 4) || vase.reduce((a, v) => Math.abs(v.x - X) < Math.abs(a.x - X) ? v : a), /* (once past a guard: on to the vase behind him, never back) */ shine = f => { turn(out, p, f); if (h.tilt > 5 || h.tilt < -12) { out.act = true; tilt(out, h, vltFt(p) < VLT.fl - 40 ? -7 : 2, 3); } };
    // helping the one who is still behind: from the other side
    if (last && pip && o.alive) { if (last.cap || calm(last, 60)) hide(here); else if (last.dir > 0 && last.s !== 'grab' && Math.abs(X - last.x) < 380) shine(-1); else hide(here); return out; }
    if (last && !pip && last.cap && o.alive) { // back to the captain, to keep him busy while Pip slips past behind him
      const D = X - last.x; if (last.s !== 'proud' && last.dir < 0 && D > 250) { go(st, p, last.x + 240, out, 12); return out; } if (D > 330) { go(st, p, last.x + 320, out, 12); return out; } if (p.face > 0 && !h.hold) { out.left = true; return out; } out.act = true; if (h.hold) { tilt(out, h, 0, 4); if (D > 170 && last.dir > 0) out.left = true; } return out;
    }
    if (last && !pip && g !== last && Math.abs(O - last.x) < 700) { hide(here); return out; }
    if (!g) { go(st, p, 186 * T, out); return out; }
    const next = vase.find(v => v.x > g.x1 - 4), base = vase.filter(v => v.x < g.x0 + 4).pop(), d = g.x - X; if (X < g.x0 - 420) { go(st, p, base.x, out); return out; }
    if (g.cap) { // dark glasses: only the mirror works on him. Bo shows it and holds it until Pip is past
      if (X < base.x - 22) { hide(base); return out; } const near = d < 34 && g.s === 'proud'; if (pip) { if (near || calm(g, d + 30)) go(st, p, next.x, out, 6); else if (X > base.x + 40 && d < 240) go(st, p, base.x, out); else hide(base); return out; }
      const w = cpuFor(M, 'cap', g.s === 'proud', dt), past = O > g.x + 20 || O < X - 260 && w > 1 || w > 5; if (near || past && calm(g, d + 30)) { go(st, p, next.x, out, 6); return out; } if (g.dir < 0 && (d < 330 && O > X - 260 || X > base.x + 40)) { out.act = true; turn(out, p, 1); if (h.hold) { tilt(out, h, 0, 4); if (d > 170) out.right = true; } } else if (g.dir > 0 && X > base.x + 40) go(st, p, base.x, out); else hide(base); return out;
    }
    const both = pip ? O > X - 200 || !o.alive : true, mid = X > base.x + 40; if (d < 34 && g.s !== 'walk' || calm(g, d + 30) && (both || mid)) { go(st, p, next.x, out, 6); return out; }
    if (pip) { if (mid && d < 120) { shine(1); return out; } if (Math.abs(X - base.x) > 22) { go(st, p, base.x, out, 9); return out; } if (both && g.dir < 0 && d < 385 && g.s !== 'grab') shine(1); else hide(base); return out; }
    if (Math.abs(X - base.x) > 22 && !mid) { hide(base); return out; } const wait = cpuFor(M, 'vase', Math.abs(O - X) > 260 || g.s === 'walk', dt); if (wait < (info.partnerCpu ? 9 : 5)) { if (mid) { out.act = true; turn(out, p, 1); if (h.hold) tilt(out, h, 0, 4); } else { if (!info.partnerCpu && wait > 2.5 && wait < 2.6) cpuSay(p, 'Dazzle him!', 2); hide(base); } return out; }
    if (g.dir < 0 && d < 300) { out.act = true; turn(out, p, 1); if (h.hold) { tilt(out, h, 0, 4); if (d > 50) out.right = true; } } else hide(base); return out;
  }
  function ride(st, M, p, h, out, info) {
    const B = st.ball, X = B.x + h.ox, v = Math.max(200, B.vx); for (const q of st.road) { if (q.k !== 'lo' && q.k !== 'hi') continue; const s = q.x - X; if (q.k === 'lo' && s > -30 && s < v * 0.36) { if (h.jh <= 0 && s < v * 0.35) out.jump = tapJ(p); } if (q.k === 'hi' && s > -58 && s < 105) out.down = true; }
    if (st.owl && p.id === 1 && st.owl.s !== 'off' && !out.jump && !out.down) out.act = true; if (st.owl && p.id === 0 && (st.owl.s === 'fire' || st.owl.s === 'aim' && st.owl.t > 1.1) && !st.mir.on) out.down = true; return out;
  }

  cpuBrain('moonvault', { think(M, p, o, dt, info) {
    const st = G.mst, out = {}; if (!st.hero) return out; const h = st.hero[p.id]; if (st.part === 'rope' && !h.free) return rope(st, p, h, out, info); if (st.part === 'rope') return out; if (st.part === 'vault') return vault(st, M, p, o, h, dt, info); if (st.part === 'ride') return ride(st, M, p, h, out, info); return out;
  } });
})();
