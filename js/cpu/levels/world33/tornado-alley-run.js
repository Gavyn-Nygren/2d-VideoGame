/* Pip & Bo - Computer partner: 33-1 Tornado Alley Run (js/levels/world33/tornado-alley-run.js). As Pip it hops what lies on
   the road, jumps the holes and keeps the turbo for walls; as Bo it runs to where the next thing comes down, bats junk,
   catches animals and jumps over what hangs across the road. */
'use strict';

(() => {
  const M = () => MODES.tornadorun, press = p => !CPU.last[p.id].jump;
  cpuBrain('tornadorun', {
    bubblePos: p => STORMCHASE.bubble(p),   // (what it says goes over the person's button, not across it)
    noIdleStop: true,   // the road never waits: a driver that dozes off beside a person who only looks on would miss every hole
    think(S, p, o, dt) {
      const st = G.mst, out = {}; if (!st || !st.b || st.win || st.lost || st.flow === 'up') return out; const b = st.b, v = Math.max(200, b.vx), next = (t, d = 1400) => st.ev.find(e => e.t === t && !e.done && e.x > b.x - 20 && e.x - b.x < d);
      return p.id ? this.bo(S, p, st, dt, out) : this.pip(S, p, st, b, v, next, out);
    },
    pip(S, p, st, b, v, next, out) {
      const E = AL.eye;
      if (st.flow === 'sky') { const q = st.sky.so.find(a => !a.by && a.x > b.x - 60); if (q && Math.abs(q.x - b.x) > 40) out[q.x > b.x ? 'right' : 'left'] = true; return out; }
      if (st.flow === 'eye') {
        // out of the way of whatever swings round next: the side of it that has more room
        const y = st.eye; if (y.n >= 6) { if (!y.out && y.lit[5].t > 1) out.act = 'tap'; return out; } let best = b.y, bd = -1; for (let q = E.y - 50; q <= E.y + 205; q += 25) { let near = 999; for (const w of y.w) { let a = (w.a + w.sp * 1.1) % 6.283; const soon = Math.sin(a) > 0.3 || Math.sin(w.a) > 0.3; if (soon) near = Math.min(near, Math.abs((w.Y || E.y) - 25 - (q - 62))); } const s = Math.min(near, 130) - Math.abs(q - b.y) * 0.12; if (s > bd) { bd = s; best = q; } }
        if (Math.abs(best - b.y) > 14) out[best > b.y ? 'down' : 'jump'] = true; if (Math.abs(b.x - E.x) > 60) out[b.x > E.x ? 'left' : 'right'] = true; return out;
      }
      const ob = next('o'), g = next('g'), pile = next('p', 700), gp = AL.gaps.find(q => q[1] > b.x + 40 && q[0] - b.x < 900), ramp = next('r', 700), gd = g ? g.x - b.x : 1e9;
      if (g && gd < 420 && b.cd <= 0) { out.act = 'tap'; if (gd > 300) cpuSay(p, 'Hold on!', 1.4); } if (ramp && ramp.k && ramp.x - b.x < 330 && b.cd <= 0 && b.turbo <= 0) out.act = 'tap';
      if (pile && !pile.done && pile.x - b.x < 520) { out.left = true; cpuSay(p, 'Hit the logs!', 1.6); }
      const jump = () => { if (b.on && press(p)) out.jump = true; else if (!b.on && CPU.last[0].jump) out.jump = b.vy < 0; };
      if (ob && ob.x - b.x < v * 0.46 && ob.x - b.x > 30) jump(); else if (gp && !(gp[0] === 26704 || gp[0] === 47304) && (gp[0] + gp[1]) / 2 - b.x < v * 0.45) jump(); return out;
    },
    bo(S, p, st, dt, out) {
      const o = st.o, b = st.b, [bx, by] = M().boAt(st), go = (x, tol = 9) => { const d = x - o.rx; if (Math.abs(d) > tol) out[d > 0 ? 'right' : 'left'] = true; };
      if (st.flow === 'eye') { const q = st.eye.orb; if (!q) { go(-56, 20); return out; } go(q.rx, 16); if (o.cd <= 0 && !o.wait && (q.t > 0.35 && Math.hypot(q.x - bx, q.y - by) < 74 || q.t > 0.95 && Math.abs(q.x - bx) < 40)) out.act = 'tap'; return out; }
      if (st.flow === 'sky') { if (o.on && press(p)) out.jump = true; else if (!o.on) out.jump = o.vy < 0; return out; }
      const s = st.ev.find(e => e.t === 's' && !e.done && e.x + 80 > bx && e.x - bx < 600);
      if (!o.on) out.jump = o.vy < b.vy + 100;
      if (s) { const W = { light: -79, wash: 0, branch: -85, banner: 0 }[s.k] || 0, d = s.x + W - bx; if (d < Math.max(200, b.vx) * 0.36 && d > 0 && o.on && press(p)) { out.jump = true; return out; } }
      const q = st.air.filter(a => !a.bat).sort((a, c) => (a.T - a.t) - (c.T - c.t))[0]; if (!q) { go(-56, 24); return out; }
      if (q.kind === 'pet') { go(q.rx, 6); if (q.t < 0.6) cpuSay(p, 'I’ve got it!', 1.6); return out; }
      go(clamp(q.rx - 14, -120, 8), 14); if (o.cd <= 0 && !o.wait && q.t / q.T > 0.68 && Math.abs(q.rx - o.rx) < 46) out.act = 'tap'; return out;   // (a little early is fine: the swing waits for it)
    },
  });
})();
