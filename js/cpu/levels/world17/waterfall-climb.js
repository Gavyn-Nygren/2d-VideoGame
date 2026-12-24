/* Pip & Bo - Computer partner: 17-3 Waterfall Climb (js/levels/world17/waterfall-climb.js). It follows the course's route
   from creeper to creeper: to the edge that is nearest to the next one, then it keeps pushing and leaps. It waits when the
   rope runs out, holds tight against surges, coconuts and the tongue, hauls a partner who hangs still, and pumps the rope
   over the two big gaps. A person goes first there; after two tries that fell short it takes a turn itself. */
'use strict';

cpuBrain('waterfall', {
  bubbleHidden: true, bubblePos(p) { const q = G.mst.q && G.mst.q[p.id]; return q ? { x: q.x, y: q.y - 24 } : null; },
  think(st, p, o, dt, info) {
    const M = G.mst, X = MODES.waterfall.test, C0 = M.C, q = M.q && M.q[p.id], m = q && M.q[1 - p.id], out = {}; if (!q || M.won) return out; const H = X.H, h = H(q.y), slow = 0.1 + (1 - info.skill) * 0.16, R = C0.route;
    const go = (x, y, dead = 7) => { if (x - q.x > dead) out.right = true; else if (q.x - x > dead) out.left = true; if (y < q.y - 5) out.up = out.jump = true; else if (y > q.y + 9) out.down = true; };
    if (q.s === 'fly') return out;
    // over the top: steer to the fruit, then bounce on the toad and hit the gong
    if (M.blast) { const T1 = M.toad, g = M.gong.hit[p.id]; if (q.s === 'glide') { const n = C0.N.filter(a => !a.got && a.y > q.y + 20 && a.y < q.y + 170).sort((a, b) => a.y - b.y)[p.id ? 1 : 0]; const x = n ? n.x : T1.s === 'belly' ? T1.x : 700; if (Math.abs(x - q.x) > 10) out[x > q.x ? 'right' : 'left'] = true; return out; } if (g) { if (q.s === 'stand' && !M.gong.hit[1 - p.id] && !M.won) cpuSay(p, 'Bounce on his belly!', 2.4); if (q.s === 'stand' && Math.abs(q.x - 980) > 20) out[q.x < 980 ? 'right' : 'left'] = true; return out; } const x = q.s === 'air' && q.vy < 200 && q.y < X.Y(7300) - 90 ? 800 : T1.x + (q.x < T1.x ? -20 : 20); if (T1.s !== 'belly') return out; if (Math.abs(x - q.x) > 8) out[x > q.x ? 'right' : 'left'] = true; if (q.s === 'stand' && Math.abs(q.x - T1.x) < 170 && Math.abs(q.x - T1.x) > 100) out.jump = out.up = !CPU.last[p.id].jump; return out; }
    // where am I on the way: the place in the route, and the next thing
    const at = pp => (!pp ? -1 : pp.k === 'log' ? R.indexOf('logs') : pp.k === 'pad' ? R.indexOf('wheel') : R.indexOf(pp)); if (q.p) st.i = at(q.p); else if (q.s === 'stand') { const n = R.findIndex(r => r.h1 && r.h1 > H(q.l.y) + 40); st.i = n - 1; if (q.l.camp === 3) st.i = R.indexOf(C0.p12); } if (st.i === undefined) st.i = -1; const lane = p.id ? 21 : -21;
    const me = st.i, his = m.p ? at(m.p) : m.s === 'stand' ? (() => { const n = R.findIndex(r => r.h1 && r.h1 > H(m.l.y) + 40); return m.l.camp === 3 ? R.indexOf(C0.p12) : n - 1; })() : me, next = R[me + 1];
    // hold tight
    const S = M.surge, wet = X.wet(q.x, h); let hold = false; if (q.s === 'grip') {
      if (wet && (S.s === 'warn' && S.t > 0.5 + slow * 2 || S.s === 'go' && S.t < 1.2 && !S.hit[p.id])) hold = true; const T1 = M.toad; if (T1.g === q && (T1.s === 'aim' && T1.t > 0.35 + slow * 2 || T1.s === 'lick' && !T1.hit || T1.s === 'held')) hold = true;
      for (const k of C0.monkeys) if (k.c && !k.c.back && Math.hypot(k.c.x1 - q.x, k.c.y1 - q.y) < 60 && k.c.t > 0.18 + slow && k.c.t < k.c.T * 1.2) hold = true; if (q.p.k === 'dry' && q.p.t > 2.2) hold = false;
    }
    if (hold) { if (S.s === 'warn' && wet) cpuSay(p, 'Hold tight!', 1.2); out.act = true; return out; }
    if (m.s === 'hang' && X.on(q)) { const sw = next && next.swing && m.no === q.p; if (m.at > 0.5) cpuSay(p, sw && m.at < 7 ? 'Swing! I’ve got you.' : 'Up you come!', 1.6); if (sw) st.short = 1; if (!sw || m.at > 7) { if (q.s === 'grip' || q.s === 'stand') out.act = !(m.vx * m.vx > 50000 && m.at < 2.5); } return out; }
    if (q.s === 'hang') {
      if (q.at > 0.8 && !(next && next.swing)) cpuSay(p, 'Pull me up!', 1.6);
      const t = m.p && at(m.p) >= 0 ? R[at(m.p) + 1] : null; if (t && t.swing && q.at < 14 && !(his > me + 0 && false)) { const cx = (t.x0 + t.x1) / 2, side = Math.sign(cx - m.x); if (at(m.p) > (st.i || 0) && q.no !== m.p) { out.up = out.jump = true; return out; } const v = q.vx; if (Math.abs(v) > 30) out[v > 0 ? 'right' : 'left'] = true; else out[(q.x - m.x) * side > 40 ? (side > 0 ? 'left' : 'right') : side > 0 ? 'right' : 'left'] = true; return out; }
      out.up = out.jump = true; return out;
    }
    if (q.s === 'air') { const t = next; let x = q.x; if (t === 'logs') { const L = C0.logs.filter(l => !l.off && l !== q.no).sort((a, b) => Math.hypot(a.x0 + 66 - q.x, a.y0 - q.y) - Math.hypot(b.x0 + 66 - q.x, b.y0 - q.y))[0]; if (L) x = L.x0 + 66; } else if (t === 'wheel') x = 950; else if (t) x = clamp(q.x, t.x0 + 14, t.x1 - 14); if (q.no && q.no.k === 'log') { const L = C0.logs.filter(l => !l.off && l !== q.no && l.y0 < q.y + 30).sort((a, b) => b.y0 - a.y0)[0]; if (L) x = clamp(q.x, L.x0 + 16, L.x1 - 16); if (h > 3190) x = 1000; } if (q.no && q.no.k === 'pad') x = 690; if (Math.abs(x - q.x) > 6) out[x > q.x ? 'right' : 'left'] = true; const camp = C0.ledges.find(l => l.camp && l.camp < 5 && h > l.h - 60 && h < l.h + 130 && q.x > l.x0 - 130 && q.x < l.x1 + 130); if (camp && q.no && q.no.h1 && q.no.h1 > camp.h - 70 && q.no.h1 < camp.h + 60) { delete out.left; delete out.right; if (q.x < camp.x0 + 20) out.right = true; if (q.x > camp.x1 - 20) out.left = true; } return out; }
    // never run away from the other one
    const lead = me - his, gap = Math.hypot(q.x - m.x, q.y - m.y), wait = lead >= 0 && ((lead > 1 || gap > X.VFALL.L - 34 && (h > H(m.y) + 20 || lead > 0)) && M.toad.s === 'sleep' || gap > X.VFALL.L - 12 && h > H(m.y));
    if (!next) { if (q.s === 'grip') go((q.p.x0 + q.p.x1) / 2, q.p.y0 - 50); return out; }
    if (q.s === 'stand') {
      if (q.l.camp && !q.l.lit && H(m.y) < q.l.h - 4 || wait) { const x = q.l.camp === 3 ? 1250 : clamp(q.l.x1 - 50 - p.id * 30, q.l.x0, q.l.x1); if (Math.abs(x - q.x) > 14) out[x > q.x ? 'right' : 'left'] = true; return out; }
      const x = next === 'logs' || next === 'wheel' ? q.x : clamp(q.x, next.x0 + 20, next.x1 - 20), on = x > q.l.x0 && x < q.l.x1; if (Math.abs(x - q.x) > 6) out[x > q.x ? 'right' : 'left'] = true; const edge = on ? Math.abs(x - q.x) < 16 : x > q.x ? q.x > q.l.x1 - 14 : q.x < q.l.x0 + 14; if (edge) { out.up = out.jump = !CPU.last[p.id].jump; } return out;
    }
    if (q.s !== 'grip') return out; const P = q.p;
    if (P.k === 'log') { // up the tumbling logs, then off to the right
      if (h > 3200 && P.x > 760) { go(P.x1 + 40, q.y - 20); return out; } if (h > 3330) { go(P.x1 + 40, q.y - 20); return out; } const L = C0.logs.filter(l => !l.off && l !== P && l.y0 < P.y0 - 30).sort((a, b) => b.y0 - a.y0)[0]; if (gap > 190 && h > H(m.y) + 60 && h > 2700) return out; const x = L ? clamp(q.x, L.x0 + 16, L.x1 - 16) : 880; if (L && P.y0 - L.y1 > 92) { go(clamp(x, P.x0 + 14, P.x1 - 14), P.y0 + 14); return out; } go(x, P.y0 - 40, 9); return out;
    }
    if (P.k === 'pad') { const a = Math.atan2(X.Y(4080) - q.y, q.x - 822); if (a > 1.75 && a < 3.0) { go(P.x0 - 60, P.y0 - 60); if (q.y > P.y0 + 13) { delete out.left; } } else go((P.x0 + P.x1) / 2, P.y0 + 13); return out; }
    if (wait && cpuFor(st, 'wait', !(m.s === 'fly' || m.s === 'air'), dt) > 5) cpuSay(p, 'Up here!', 1.8); if (!wait) cpuFor(st, 'wait', false, dt);
    if (wait) { if (gap > X.VFALL.L - 40 && h > H(m.y) + 60 && q.y < P.y1 - 20) out.down = true; return out; }
    if (next === 'logs') { const L = C0.logs.filter(l => !l.off && Math.abs((l.y0 + l.y1) / 2 - (P.y0 - 52)) < 34).sort((a, b) => Math.abs(a.x - q.x) - Math.abs(b.x - q.x))[0]; if (L) go(clamp(L.x, P.x0 + 14, P.x1 - 14), P.y0 - 40, 12); else go((P.x0 + P.x1) / 2 + (p.id ? 20 : -20), P.y0 + 13); return out; }
    if (next === 'wheel') { const L = C0.pads.find(l => l.x1 > 900 && l.y0 > P.y0 - 40 && l.y0 < P.y1 + 10 && P.x0 - l.x1 < 90); const y = clamp(L ? L.y1 - 10 : P.y0 + 60, P.y0 + 30, P.y1 - 20); if (L && Math.abs(q.y - y) < 40 && (H(m.y) > P.h0 - 10)) { out.left = true; if (q.x < P.x0 + 12) out.up = false; } else go(P.x0 + 14, y); return out; }
    const nx = (next.x0 + next.x1) / 2, right = nx > q.x;
    if (next.swing) { // wait at the edge for the partner; Pip goes first, the other one holds. A person who fell short twice gets to hold
      if (st.at !== P) { st.at = P; st.tries = st.short = 0; } if (st.short && m.p === P) { st.short = 0; st.tries++; }
      const ex = right ? P.x1 - 12 : P.x0 + 12, ey = clamp(next.y1 - 105, P.y0 + 14, P.y1 - 20); const near = m.p === P && Math.hypot(m.x - ex, m.y - ey) < 110, he = m.p === next; if (he) { out[right ? 'right' : 'left'] = true; return out; } if (Math.abs(q.x - ex) > 9 || Math.abs(q.y - ey) > 16) { go(ex, ey); return out; } const mine = p.id === 0 || st.tries > 1, both = cpuFor(st, 'both', near, dt), calm = cpuFor(st, 'calm', near && !m.vx && !m.edge, dt); if (near) cpuSay(p, mine ? 'My turn. Hold the rope!' : 'You first, I’ll hold!', 2);
      // (never at the same moment as a person who is about to go: then nobody would hold. After four falls it is quicker about its turn)
      const soon = st.tries > 4 ? 0.3 : st.tries > 3 ? 0.6 : 1;
      if (info.partnerCpu ? near && (p.id === 0 || both > 3) : mine && calm > 0.7 * soon || both > (p.id ? 3 : 2.4) * soon) { out[right ? 'right' : 'left'] = true; out.up = out.jump = q.y > ey - 6; } return out;
    }
    const led = C0.ledges.find(l => l.camp && l.camp < 5 && l.h > P.h1 - 60 && l.h < P.h1 + 70 && l.x1 > P.x0 - 110 && l.x0 < P.x1 + 110); if (led) { const d = (led.x0 + led.x1) / 2 > (P.x0 + P.x1) / 2 ? 1 : -1; if (q.y > P.y0 + 40) go(d > 0 ? P.x1 - 12 : P.x0 + 12, P.y0); else { out.up = out.jump = true; out[d > 0 ? 'right' : 'left'] = true; } return out; }
    if (next.y1 < P.y0 + 26 && next.x0 < P.x1 + 60 && next.x1 > P.x0 - 60) { const x = clamp(nx, P.x0 + 12, P.x1 - 12); if (q.y > P.y0 + 90) go((P.x0 + P.x1) / 2 + lane, P.y0); else if (q.y > P.y0 + 40) go(x, P.y0); else { out.up = out.jump = true; if (Math.abs(nx - q.x) > 20) out[right ? 'right' : 'left'] = true; } return out; }
    const ey = clamp((Math.max(next.y0, P.y0) + Math.min(next.y1, P.y1)) / 2, Math.max(P.y0 + 16, next.y0 + 20), P.y1 - 14); if (q.y > ey + 70) go((P.x0 + P.x1) / 2 + lane, ey); else if (q.y > ey + 12) go(right ? P.x1 - 14 : P.x0 + 14, ey); else { out[right ? 'right' : 'left'] = true; out.up = out.jump = q.y > P.y0 + 20; } return out;
  },
});
