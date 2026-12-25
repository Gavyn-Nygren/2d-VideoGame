/* Pip & Bo - Computer partner: 34-1 Sea Serpent Chase (js/levels/world34/sea-serpent-chase.js). As Pip it tries out in its
   head what the next second would bring (sail up, sail down, a hop) and takes the best; as Bo it draws on what matters most,
   kicks crabs, jumps waves and flying fish. */
'use strict';

(() => {
  const M = () => MODES.serpentchase, press = p => !CPU.last[p.id].jump;
  // two seconds ahead: how far it gets, and what it runs into
  function ahead(st, plan) {
    const m = M(), h = m.h, b0 = st.b, b = { x: b0.x, y: b0.y, vx: b0.vx, vy: b0.vy, on: b0.on, air: b0.air }, O = m.sailing(b.x), dt = 1 / 60; let bad = 0, t = 0; const near = st.ev.filter(e => !e.done && 'rwlha'.includes(e.t) && e.x > b.x - 300 && e.x < b.x + 1700);
    let hop = plan.hop;
    for (let i = 0; i < 138; i++) {
      const s = (h(b.x + 5) - h(b.x - 5)) / 10, held = plan.k === 2 ? t < 0.3 : plan.k === 1 ? true : plan.k === 3 ? b.on && s > 0.2 : false;
      if (hop !== undefined && t >= hop && b.on) { hop = undefined; b.vy = Math.min(b.vy, 0) - SS.HOP; b.y -= 5; b.on = false; b.air = 0.12; } NORSE.sail(b, held, h, dt, O); t += dt;
      for (const e of near) { const d = e.x - b.x, r = e.t; if ((r === 'r' || r === 'w') && Math.abs(d) < SS.W0[r] * 0.6 + 52 && b.y > h(e.x) - (r === 'r' ? SS.H0.r[e.n] : SS.H0.w) + 4) bad += 1; else if (r === 'l' && Math.abs(d) < 135) { const top = h(e.x) + 34 - 92 * Math.sqrt(Math.max(0, 1 - (d / 150) ** 2)) - 40; if (b.y > top + 18) bad += 1; } else if (r === 'h' && Math.abs(d) < 220) { const roof = h(e.x) + 34 - 430 * Math.sqrt(Math.max(0, 1 - (d / 320) ** 2)) + 54; if (b.y - 104 < roof) bad += 1; } else if (r === 'a' && Math.abs(d) < 200 && b.y < h(e.x) - 180) bad += 1; }
    }
    return (b.x - b0.x) + Math.hypot(b.vx, b.vy) * 0.5 - bad * 130 - (plan.hop !== undefined ? 60 : 0);
  }
  cpuBrain('serpentchase', {
    think(S, p, o, dt) { const st = G.mst, out = {}; if (!st || !st.b || st.win || st.sunk || st.gulp) return out; return p.id ? this.bo(S, p, st, dt, out) : this.pip(S, p, st, dt, out); },
    pip(S, p, st, dt, out) {
      const b = st.b; if (st.haul) { S.n = (S.n || 0) + dt; if (S.n > 0.19) { S.n = 0; out.act = 'tap'; } return out; }
      S.w = (S.w || 0) - dt; if (S.w <= 0) { S.w = 0.066; const rock = st.ev.some(e => !e.done && 'rwl'.includes(e.t) && e.x > b.x - 100 && e.x < b.x + 1500), plans = [0, 1, 2, 3].map(k => ({ k })); if (rock) for (const k of [0, 3]) for (const hop of [0, 0.2, 0.4, 0.65, 0.9, 1.2]) plans.push({ k, hop });
        let best = null, v = -1e9; for (const q of plans) { const s = ahead(st, q) + (S.best && S.best.k === q.k && q.hop === undefined ? 24 : 0); if (s > v) { v = s; best = q; } } S.best = best; }
      const q = S.best || { k: 0 }, h = M().h, s = (h(b.x + 5) - h(b.x - 5)) / 10; if (q.hop === 0 && b.on && press(p)) { out.jump = true; S.w = 0; } if (q.k === 1 || q.k === 2 || q.k === 3 && b.on && s > 0.2) out.act = 'hold'; return out;
    },
    bo(S, p, st, dt, out) {
      const o = st.o, go = (x, tol = 10) => { const d = x - o.rx; if (Math.abs(d) > tol) out[d > 0 ? 'right' : 'left'] = true; }; if (st.haul) { S.n = (S.n || 0) + dt; if (S.n > 0.21) { S.n = 0; out.act = 'tap'; } return out; }
      if (o.ski > 0) { out.right = true; return out; } if (!o.on) out.jump = o.vy < 0; const w = st.wash; if (w && w.t > -0.1 && w.x !== undefined && w.x - o.rx < 74 && w.x > o.rx && o.on && press(p)) { out.jump = true; return out; }
      const c = st.crabs.filter(q => !q.gone && q.on).sort((a, q) => a.rx - q.rx)[0]; if (c && o.draw < 0) { if (Math.abs(c.rx - o.rx) < 46) { S.k = (S.k || 0) - dt; if (S.k <= 0) { S.k = 0.25; out.act = 'tap'; } } else go(c.rx, 20); if (st.jamBy) cpuSay(p, 'Hold still, Pip!', 2); return out; }
      const a = o.aim; if (o.draw >= 0) { if (!a) { if (o.draw < 0.5) out.act = 'hold'; return out; } if (o.draw < SS.DRAW + 0.05) out.act = 'hold'; return out; }
      if (a && o.cool <= 0 && !st.arrows.some(q => q.ref && q.ref.k === a.ref.k && (q.ref.e === a.ref.e) && q.ref.q === a.ref.q && q.ref.g === a.ref.g)) { out.act = 'hold'; if (a.ref.k === 'mouth') cpuSay(p, 'Open wide!', 4); return out; }
      const f = st.fish.find(q => q.k === 'fish' && q.t > 0 && q.vy > -200), [bx, by] = M().boAt(st); if (f && f.x > bx - 40 && f.x - bx < 260) { go(o.rx + (f.x - bx) * 0.5, 14); if (o.on && Math.abs(f.x - bx) < 120 && f.y < by - 40 && press(p)) out.jump = true; return out; } go(st.s.mode === 'tail' ? 0 : 36, 26); return out;
    },
  });
})();
