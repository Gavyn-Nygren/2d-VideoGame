/* Pip & Bo - Computer partner: 16-3 Chocolate River Raft (js/levels/world16/chocolate-river-raft.js). It reads the ride like
   a person: go where the deck does not glow, both to the back before a rock, hop what rolls, jump for sweets when nothing
   threatens. Pip's half strokes all the time and hardest at the gate and in the whirl; Bo's half throws the candy cane at
   whatever it can catch and holds on while a ring needs pulling. */
'use strict';

cpuBrain('raft', {
  think(st, p, o, dt, info) {
    const M = G.mst, X = MODES.raft.test, C0 = M.C, b = M.b, q = M.q && M.q[p.id], out = {}; if (!q || M.done) return out;
    const L = X.RAFT.L, slow = 0.12 + (1 - info.skill) * 0.2; st.act = (st.act || 0) - dt; st.hop = (st.hop || 0) - dt;
    if (q.wet) { out[q.x < b.x ? 'right' : 'left'] = true; return out; }
    // where to stand
    let want = p.id ? 46 : -52, hurry = false; const lo = C0.O.find(c => c.k === 'low' && b.x > c.x - 260 && b.x < c.x + c.len + 160), rock = C0.O.find(c => c.k === 'rock' && !c.s && c.x - b.x < 700 && c.x > b.x); let danger = [];
    if (rock) { want = p.id ? -104 : -126; hurry = true; }
    const s = M.shark; if (s && (s.s === 'warn' && s.t > slow * 2 || s.s === 'bite' && s.t < 0.3)) { const w = X.bites[s.n % X.bites.length]; want = w.k === 'back' ? (p.id ? 118 : 86) : w.k === 'front' ? (p.id ? -88 : -118) : p.id ? 118 : -118; hurry = true; }
    for (const c of C0.O) if ((c.k === 'cone' && (c.s === 'shake' || c.s === 'fall')) || (c.k === 'ball' && c.s === 'fall')) danger.push([c.lx, c.k === 'ball' ? 56 : 46]);
    for (const [x, r] of danger) if (Math.abs(want - x) < r) { want = x + (want < x ? -r : r); if (Math.abs(want) > L - 18) want = x - Math.sign(want) * r; }
    cpuDeck(out, q, want, hurry ? 5 : 16);
    // hop over what rolls along the deck
    let hop = false; for (const c of C0.O) if ((c.k === 'roll' || c.k === 'ball') && c.s === 'deck') { const rel = c.v - q.vx, d = q.lx - c.lx, eta = d / (rel || 1), R = c.k === 'ball' ? 32 : 25; if (Math.sign(d) === Math.sign(rel) && eta > 0 && (Math.abs(d) - R) / Math.abs(rel) < 0.12 + 0.04 * info.skill && Math.abs(d) < 130) hop = true; }
    // sweets over the deck
    const near = C0.O.some(c => (c.k === 'roll' && !c.s && c.x - b.x < 420 && c.x > b.x) || ((c.k === 'roll' || c.k === 'ball') && c.s === 'deck'));
    if (!hop && !lo && !rock && !near && !danger.length && !(s && s.s === 'warn') && q.on && st.hop <= 0) for (const n of C0.N) { if (n.got) continue; const T = 0.3, [x] = X.at(b, q.lx + q.vx * T, 0), dx = n.x - b.v * T - x; if (Math.abs(dx) < 30) { const y = X.ny(M, n), [, y1] = X.at(b, q.lx, 0), up = y1 - y; if (up > 44 && up < 150) { hop = true; break; } } }
    if (q.on && hop) { if (!CPU.last[p.id].jump) { out.jump = true; st.hop = 0.55; st.keep = 0.3; } } else if ((st.keep = (st.keep || 0) - dt) > 0) out.jump = true; if (lo && !q.on) out.jump = false;
    if (lo && q.on) out.jump = out.jump && C0.O.some(c => c.s === 'deck');
    // the job
    if (p.id === 0) { const g = C0.O.some(c => (c.k === 'gate' || c.k === 'whirl') && !c.done && (c.k === 'gate' ? b.x + L > c.x - 60 : c.in)), z = X.zone(C0, b.x); if (st.act <= 0 && M.cool <= 0 && (g || b.v < z.cur + 70 * info.skill) && !b.fall) { out.act = !CPU.last[p.id].act; if (out.act) st.act = g ? 0.02 : 0.25 + slow; } }
    else {
      const hk = M.hook, T = X.hooks(M)[0]; if (hk.s === 'hold') { out.act = true; return out; } if (hk.s === 'out' && hk.tg && hk.tg.k === 'ring') out.act = true;
      else if (hk.s === 'idle' && T && st.act <= 0) { st.see = st.tk === T.k ? (st.see || 0) + dt : 0; st.tk = T.k; if (st.see > slow) { out.act = !CPU.last[p.id].act; if (out.act) { st.act = 0.3; st.see = 0; } } }
    }
    return out;
  },
});
function cpuDeck(out, q, x, dead) { const d = x - q.lx - q.vx * 0.08; if (Math.abs(d) > dead) out[d > 0 ? 'right' : 'left'] = true; }
