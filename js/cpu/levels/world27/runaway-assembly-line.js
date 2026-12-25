/* Pip & Bo - Computer partner brain for 27-2 Runaway Assembly Line (mode 'runbelt'). */
'use strict';

/* Runs along its own line: looks at the next thing ahead (gap, press, steam, low bar, tin robot, crates, cog, arm) and
   does what a person would do there, hits every button of its own line, and waits a step before whatever the other one
   still has to open. On the slide it jumps tubs and gaps and hits the bells as it passes them.
   It reads G.mst (the heroes, the course, the machines' clocks). Never the other player's keys. Alone it can't go on:
   the other line's buttons, the other bolt and the second lift all need the other player. */
(() => {
  const M = () => MODES.runbelt, off = (st, t, d = 0) => ((st.t + d) / t.T + t.ph) % 1;
  // the pieces of my line around x, sorted
  const mine = (st, P) => M().near(st, P.x, 520).filter(s => s.who === 2 || s.who === P.who).sort((a, b) => a.x0 - b.x0);
  function run(S, st, P, out, info) {
    const m = M(), dt = info.dt, T = m.around(st, P.x, 420).filter(t => t.who === P.who || t.who === 2 || t.kind === 'wall'), segs = mine(st, P), on = P.on, tap = () => { if (!(S.tap > 0)) { out.act = 'tap'; S.tap = 0.3; } };
    // the station: my bolt, then my lift or my hand
    const s = st.c.st.find(q => q.st < 3 && P.x > q.x0 + 4 && P.x < q.x1 + 200 && !(q.left && P.x > q.x1));
    if (s && s.st === 0 && s.bolts[P.who].n < s.bolts[P.who].need) { const d = s.bolts[P.who].x - 18 - P.x; if (Math.abs(d) > 14) out[d > 0 ? 'right' : 'left'] = true; else if (P.face < 0) out.right = true; else tap(); return; }
    if (s && s.st < 2) { const d = s.x1 - 60 - (P.who ? 0 : 40) - P.x; if (Math.abs(d) > 12) out[d > 0 ? 'right' : 'left'] = true; return; }
    if (s && s.part === 'rocket') { const d = m.palm(s, P.who).x - P.x; out[d > 0 ? 'right' : 'left'] = true; return; }
    if (s && s.lifts && !s.left) { const q = s.lifts[P.who], d = (q.x0 + q.x1) / 2 - P.x; if (Math.abs(d) > 9) out[d > 0 ? 'right' : 'left'] = true; return; }
    // a button on my line that nobody hit yet
    const b = T.filter(t => t.kind === 'btn' && !t.st && t.x < P.x + 420 && t.x > P.x - 330).sort((a, b) => a.x - b.x)[0]; if (b && Math.abs(b.x - P.x) < 50 && (Math.sign(b.x - P.x) === P.face || Math.abs(b.x - P.x) < 26)) tap();
    let go = 1; if (b && b.x < P.x - 26 && on) go = -1; const stop = m.stop(st, P.who); if (on && P.x > stop - 90 && go > 0) go = P.x > stop - 60 ? -1 : 0; if (on && b && Math.abs(b.x - P.x) < 30 && !b.st) go = 0;
    if (!on) return air(S, st, P, out, segs, stop);
    // on the other one's wheel (a high jump can end there): off it on the side from which the own line is in reach
    if (on.kind === 'pad' && on.cog.who !== 2 && on.cog.who !== P.who) {
      let best = null; for (const q of segs) if (q.kind !== 'pad' && m.solidNow(st, q) && q.y > P.y + 6) for (const d of [1, -1]) { const x = d > 0 ? on.x1 + 9 : on.x0 - 9, l = 240 * Math.sqrt(2 * (q.y - P.y) / ALINE.g), a = Math.max(q.x0 + 26, x - l), b = Math.min(q.x1 - 26, x + l); if (a < b && (!best || q.x0 + d > best.q.x0 + best.d)) best = { q, d }; }
      if (best) { S.goal = best.q; out[best.d > 0 ? 'right' : 'left'] = true; } return;
    }
    if (on.kind === 'pad') { const e = segs.find(q => q.kind !== 'pad' && q.x0 > on.cog.x + 20), c = on.cog; if (e && on.x1 > c.x + c.r * 0.55 && Math.abs(on.y - e.y) < 46 && e.x0 - on.x1 < 70) { out.right = true; S.goal = e; if (P.x > on.x1 - 14 && (on.y > e.y + 9 || e.x0 - on.x1 > 14)) out.jump = true; } else { const d = (on.x0 + on.x1) / 2 + 8 - P.x; if (Math.abs(d) > 14) out[d > 0 ? 'right' : 'left'] = true; } return; }
    if (go > 0) {
      const v = Math.max(120, P.vx), ahead = T.filter(t => t.x > P.x - 60);
      for (const t of ahead) {
        const d = t.x - P.x;
        if (t.kind === 'press' && !t.open && !t.fast && d > -t.w / 2 - 14 && d < t.w / 2 + 60) { if (d > t.w / 2 + 4) { const need = (d + t.w / 2 + 16) / 300, u = off(st, t); const okNow = (u > 0.92 || u < 0.6 - need / t.T); if (!okNow) go = d > t.w / 2 + 24 ? 0 : -1; } }
        else if (t.kind === 'steam' && d > -26 && d < 74) { if (d > 22) { const need = (d + 26) / 300, u = off(st, t); if (!(u < 0.57 - need / t.T)) go = d > 40 ? 0 : -1; } }
        else if (t.kind === 'bar' && P.x > t.x - 46 && P.x < t.x + t.w + 8) { out.down = true; out.right = true; }
        else if (t.kind === 'crates' && !t.st && d > 0 && d < 74) { tap(); if (d < 42) go = 0; }
        else if (t.kind === 'bot' && !t.st && Math.abs(t.px - P.x) < 62 && t.px > P.x - 8) tap();
        else if (t.kind === 'pour' && t.f > 0.2 && d > 0 && d < t.w / 2 + 40) go = 0;
      }
      for (const t of T) if (t.kind === 'bot' && !t.st && t.px > P.x - 8 && t.px - P.x < 62) tap();
      for (const q of st.drums) if (!q.st && Math.abs(q.y - P.y) < 40 && q.x > P.x - 10 && q.x - P.x < 34 + (P.vx + 150) * 0.16) { if (q.x - P.x < 56) tap(); }
      // the end of this piece
      let end = on; for (let k = 0; k < 4; k++) { const n = segs.find(q => q !== end && q.x0 <= end.x1 + 9 && q.x1 > end.x1 + 9 && Math.abs(q.y - end.y) < 13 && m.solidNow(st, q) && q.kind !== 'pad'); if (!n) break; end = n; }
      const e = end.x1 - P.x; if (e < 150) {
        const next = segs.filter(q => q.x0 > end.x1 - 40 && q !== end && !q.off && !q.gone && q.kind !== 'pad' && (q.x0 > end.x1 + 8 || q.y < end.y - 12)).sort((a, b) => a.x0 - b.x0)[0], cog = T.find(t => t.kind === 'cog' && t.x > P.x && t.x - t.r - 46 - end.x1 < 40 && t.x - t.r - 46 - end.x1 > -20), arm = T.find(t => t.kind === 'arm' && Math.abs(t.x0 - 26 - end.x1) < 12);
        if (cog) { const p = cog.asleep ? null : cog.pads.find(q => { const y = q.y + (q.vy || 0) * (Math.max(0, e) + 20) / 230; return q.x0 < end.x1 + 24 && q.x0 > end.x1 - 4 && y > P.y - 6 && y < P.y + 34; }); if (p && e < 40) { out.right = true; S.goal = p; return; } go = e > 22 ? 1 : e < 10 ? -1 : 0; }
        else if (arm) { if (arm.asleep || arm.held || arm.u > 0.03) go = e > 40 ? 1 : 0; else if (e < 22) { out.jump = true; } }
        else if (next && next.x0 - end.x1 < 260) {
          const sp = T.find(t => t.kind === 'spout' && t.x > end.x1 && t.x < next.x0), wait = sp && (off(st, sp) > 0.4 || sp.h > 0); const hot = next.kind === 'ingot' && next.hot && !next.cool; const v0 = P.vx > 200 || next.x0 - end.x1 < 90;
          if (hot || wait) go = e > 40 ? 1 : e < 24 ? -1 : 0; else if (next.y < end.y - 12 && next.x0 - end.x1 < 10) { if (e < 44) { out.jump = true; S.goal = next; } } else if (e < 16 && (v0 || e < 6)) { out.jump = true; S.goal = next; }
        }
      }
    }
    if (go > 0) out.right = true; else if (go < 0) { out.left = true; S.back = Math.abs(P.vx) < 30 ? (S.back || 0) + dt : 0; if (S.back > 0.25) { out.jump = true; if (S.back > 0.6) S.back = 0; } } else if (on && on.v && P.u > -on.v * 0.9) out.left = Math.random() < 0.5;
  }
  // in the air: come down on the next piece
  function air(S, st, P, out, segs, stop) {
    if (P.vy < 0) out.jump = true; const g = ALINE.g, m = M(); let best = null, bs = 1e9; if (P.fast || P.leap) { out.right = !P.leap; return; }
    const hand = m.around(st, P.x, 200).find(t => t.kind === 'arm' && t.who === P.who && !t.asleep && t.u < 0.06 && Math.abs(t.gx - P.x) < 90); if (hand) { out[hand.gx > P.x ? 'right' : 'left'] = true; return; }
    let G0 = S.goal; if (P.vy < -600 && (!G0 || G0.x0 <= P.x && G0.kind !== 'belt' || G0.kind === 'drum' && G0.x0 < P.x + 30)) { const n = segs.filter(q => q.x0 > P.x + 24 && !q.off && q.kind !== 'pad').sort((a, b) => a.x0 - b.x0)[0]; if (n) S.goal = G0 = n; }
    if (G0 && G0.x1 > P.x - 60 && G0.x0 < P.x + 420 && (G0.y > P.y || P.vy < 0)) { const D = Math.max(0, P.vy * P.vy + 2 * g * (G0.y - P.y)), t = (-P.vy + Math.sqrt(D)) / g, x = P.x + P.vx * t, small = G0.x1 - G0.x0 < 150, mx = small ? (G0.x0 + G0.x1) / 2 - 4 : clamp(x, G0.x0 + 26, G0.x1 - 30); if (mx - x > 7) out.right = true; else if (mx - x < -7) out.left = true; return; }
    for (const q of segs) { if (!m.solidNow(st, q) || q.x1 < P.x - 30 || q.x0 > stop) continue; const y = q.y - P.y; const D = P.vy * P.vy + 2 * g * y; if (D < 0 || y < 0 && P.vy > 0) continue; const t = (-P.vy + Math.sqrt(D)) / g, x = P.x + P.vx * t, small = q.x1 - q.x0 < 150, mx = small ? (q.x0 + q.x1) / 2 : clamp(x, q.x0 + 24, q.x1 - 24), reach = 262 * t + 12; if (Math.abs(mx - P.x) > reach + 40) continue; const pref = -(q.x0 + q.x1) / 2 * (small ? 1 : 0.6) - (q.x0 > P.x ? 60 : 0), sc = pref; if (sc < bs) { bs = sc; best = { mx, x, t }; } }
    if (!best) { out.right = true; return; } const d = best.mx - best.x; if (d > 8) out.right = true; else if (d < -8) out.left = true;
  }
  function slide(S, st, P, out, info) {
    const m = M(), s = P.on, T = m.around(st, P.x, 300), e = s.x1 - P.x, dt = info.dt; out.right = true; for (const t of T) { if (t.kind === 'btn' && !t.st && t.who === P.who && t.x - P.x < 66 && t.x - P.x > -20) { if (!(S.tap > 0)) { out.act = 'tap'; S.tap = 0.3; } } if (t.kind === 'tub' && !t.st && (t.who === 2 || t.who === P.who) && t.x - P.x > 0 && t.x - P.x < 92) out.jump = true; } if (e < 62 && s.x1 < st.c.slide.x1 - 60 && !m.near(st, P.x + 60, 20).some(q => q !== s && q.f && (q.who === 2 || q.who === P.who) && Math.abs(q.f(P.x) - P.y) < 30 && q.x0 <= s.x1 + 2)) out.jump = true;
  }
  // (it never stops for somebody who presses nothing: the other one may only be waiting for it)
  cpuBrain('runbelt', {
    noIdleStop: true,
    think(S, p, o, dt, info) {
      if (G.mst.H && G.mst.H[p.id].on && S.goal && G.mst.H[p.id].on === S.goal) S.goal = null;
      const out = {}, st = G.mst; if (!st.H || st.scene) return out; info.dt = dt; S.tap = (S.tap || 0) - dt; const P = st.H[p.id]; if (P.m !== 'run' || P.stun > 0) return out; if (P.on && P.on.kind === 'slope') slide(S, st, P, out, info); else run(S, st, P, out, info);
      if (!info.partnerCpu) { const stop = M().stop(st, p.id); if (P.on && stop - P.x < 130 && stop - P.x > 0 && !st.c.st.some(s => s.st < 2 && Math.abs(s.x1 - stop) < 9)) cpuSay(p, 'Hit your button!', 1.8); const s = st.c.st.find(q => q.st === 0 && P.x > q.x0); if (s && s.bolts[p.id].n >= 4) cpuSay(p, 'Your bolt!', 1.6); }
      return out;
    },
  });
})();
