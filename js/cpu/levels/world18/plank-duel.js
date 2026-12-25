/* Pip & Bo - Computer brain: 18-4 Plank Duel (js/levels/world18/plank-duel.js). It presses the same keys a person does and
   sees the other as they were a reaction time ago (cpuLag): their guard, a sword going up or back, a charge. It guards
   the height it saw, answers a block with a quick swing, swings where the other is open, taps in a sword lock, climbs
   back up, and gets out of the way of sharks, cannonballs, kegs and lightning. Easy is slow, guesses and dawdles, and holds its
   sword when the other has let go of the keys for a moment (`kind`; not for ever, or a round would never end). */
'use strict';

(() => {
  const SK = {
    easy: { react: 0.5, read: 0.25, aim: 0.3, rate: 3.2, tap: 2.2, care: 0.3, lunge: 0.03, hop: 0.08, bat: 0.05, feint: 0, punish: 0.02, kind: true },
    normal: { react: 0.34, read: 0.55, aim: 0.5, rate: 1.55, tap: 3.9, care: 0.7, lunge: 0.08, hop: 0.2, bat: 0.2, feint: 0.05, punish: 0.16 },
    // how somebody plays who has the hang of it: tools/w18/people.js measures the three against this one, late hands and all
    person: { react: 0.25, read: 0.7, aim: 0.7, rate: 0.95, tap: 5.2, care: 0.85, lunge: 0.12, hop: 0.3, bat: 0.35, feint: 0.1, punish: 0.4 },
    hard: { react: 0.12, read: 0.97, aim: 0.95, rate: 0.7, tap: 7.4, care: 0.99, lunge: 0.12, hop: 0.45, bat: 0.7, feint: 0.6, punish: 1 },
  };
  const skOf = s => (s <= 0.4 ? SK.easy : s === 0.6 ? SK.person : s < 0.9 ? SK.normal : SK.hard), R = Math.random;
  cpuBrain('plankduel', {
    noIdleStop: true,
    bubblePos(p) { const q = G.mst && G.mst.q && G.mst.q[p.id]; return q && q.s !== 'fall' ? { x: q.x, y: q.y - 120 } : null; },
    think(S, p, o, dt, info) {
      const st = G.mst, q = st.q && st.q[p.id], e = st.q && st.q[o.id], sk = skOf(info.skill), P = st.P, out = {}; if (!q || !G.match || G.match.phase !== 'live' || q.s === 'fall') { S.age = -1; return out; }
      const last = CPU.last[p.id] || {}, tap = k => { out[k] = !last[k]; }, go = d => { if (d > 0) out.right = true; else if (d < 0) out.left = true; };
      if (S.age === undefined || S.age < 0 || S.n !== st.n) { S.n = st.n; S.age = 0; S.cool = 0.3 + R() * sk.rate; S.guess = null; S.plan = null; S.haz = null; } S.age += dt; S.cool -= dt;
      if (st.lock) { S.tp = (S.tp || 0) - dt; if (S.tp <= 0) { tap('act'); if (out.act) S.tp = (0.6 + R() * 0.8) / sk.tap; } return out; }
      if (q.s === 'hang') { if (q.t > 0.3 + sk.react * 1.4) tap('jump'); return out; }
      const see = cpuLag(S, 'o', { u: e.u, h: e.h, low: e.low, s: e.s, sw: e.sw ? { s: e.sw.s, h: e.sw.h, t: e.sw.t } : null, open: e.stun > 0 || e.wob > 0 || !!e.sw && e.sw.s === 'rec' }, sk.react), d = Math.sign(see.u - q.u) || 1, dist = Math.abs(see.u - q.u), back = P.E - Math.abs(q.u), edge = q.u * d < 0 && back < 80;
      // --- the place itself
      if (P.key === 'plank' && P.bite && P.bite.t < 1.75 && P.bite.t > sk.react && Math.abs(q.u) > P.E - 80 && sk.care > 0.6) { go(-Math.sign(q.u)); if (dist < 70 && Math.sign(-q.u) === d && back < 40) tap('jump'); return out; }
      if (P.key === 'deck') for (const B of P.balls) { const s = Math.sign(B.v), tt = (q.u - B.u) * s / Math.abs(B.v) + Math.max(0, B.wait - B.t); if (B.hit[p.id] || tt < -0.05 || tt > 0.42 || B.t < sk.react) continue; if (S.haz !== B) { S.haz = B; S.ok = R() < sk.care; S.bat = R() < sk.bat && q.face === -s && !q.sw; } if (!S.ok) break; if (S.bat) { if (B.h === 'lo') out.down = true; const w = q.rip > 0 ? 0.19 : 0.34; if (!q.sw && tt < w + 0.06) tap('act'); return out; } if (B.h === 'hi') { out.down = true; return out; } if (tt < 0.24 && q.h <= 0) tap('jump'); if (tt < 0.3) return out; }
      if (P.key === 'kegs') for (const B of P.kegs) { const du = B.u - q.u, ad = Math.abs(du); if (B.f < 1.15 && ad < 175 && R() < sk.care + 0.4) { if (ad < 100 && Math.sign(du) === q.face && B.f > 0.42 && B.by !== p.id) { if (!q.sw) tap('act'); return out; } const w = -Math.sign(du) || 1; if (P.E - q.u * w > 40) go(w); else { go(-w); if (q.h <= 0) tap('jump'); } return out; } if (ad < 100 && B.h < 60 && Math.sign(du) === q.face && !q.sw && S.cool < 0.2 && R() < sk.bat * 0.3) { tap('act'); return out; } }
      if (P.key === 'mast') for (const B of P.bolts) if (!B.done && B.t > sk.react * 1.6 && Math.abs(q.u - B.u) < 100 && sk.care > 0.6) { let w = Math.sign(q.u - B.u) || -Math.sign(q.u) || 1; if (P.E - q.u * w < 46) w = -w; go(w); if (Math.sign(see.u - q.u) === w && dist < 80 && q.h <= 0) tap('jump'); return out; }
      if (e.s === 'fall') return out;
      // --- the sword that is coming
      const sw = see.sw, danger = sw && (sw.s === 'wind' || sw.s === 'charge' || sw.s === 'dash' || sw.s === 'hit') && dist < (sw.s === 'charge' || sw.s === 'dash' ? 250 : 150); if (q.sw) { const w = q.sw; out.act = !!(S.plan && S.plan.lunge && (w.s === 'wind' || w.s === 'charge' && (w.t < 0.3 || dist > 215 && w.t < 1.2))); out.down = !!(S.plan && S.plan.h === 'lo'); if (S.plan && S.plan.feint && w.s === 'wind' && w.t > 0.1) out.down = !out.down; if (w.s === 'rec' && danger) out.down = sw.h === 'lo'; return out; }
      if (danger) {
        if (S.guess !== e.sw) { S.guess = e.sw; const right = R() < sk.read; S.gh = right ? sw.h : sw.h === 'hi' ? 'lo' : 'hi'; S.dodge = right && sw.h === 'lo' && R() < sk.hop * 0.5; } if (sk.read > R() * 1.2) S.gh = R() < sk.read ? sw.h : S.gh; if (S.dodge && sw.h === 'lo') { if (q.h <= 0) tap('jump'); if (edge) go(d); return out; } out.down = S.gh === 'lo'; return out;
      }
      if (q.h > 0) { go(S.vault ? S.vault : d); if (dist < 100 && !S.vault && q.vh < 60 && R() < 0.2) tap('act'); return out; } S.vault = 0;
      if (edge && dist < 120 && dist > 50 && R() < sk.hop * dt * 5) { S.vault = d; tap('jump'); go(d); return out; }
      // --- my own swing
      const io = o.input; S.lazy = io.left || io.right || io.up || io.jump || io.act || io.down || e.sw ? 0 : (S.lazy || 0) + dt; if (sk.kind && S.lazy > 0.5 && S.lazy < 7 && see.s !== 'hang') { if (dist < 120 && !edge && back > 60) go(-d); return out; }
      const near = dist < 104, chance = (see.open || q.rip > 0) && R() < sk.punish * dt * 40; if (see.s === 'hang') { if (dist > 92) go(d); else { out.down = true; if (S.cool < 0.25) { S.plan = { h: 'lo' }; tap('act'); S.cool = 0.3 + sk.rate * 0.5; } } return out; }
      if (near && (S.cool <= 0 || chance && S.cool < sk.rate)) { const open = see.low ? 'hi' : 'lo', h = R() < sk.aim ? open : R() < 0.5 ? 'hi' : 'lo'; S.plan = { h, feint: !chance && R() < sk.feint }; out.down = (S.plan.feint ? h === 'hi' : h === 'lo'); if (S.plan.feint) S.plan.h = h === 'hi' ? 'lo' : 'hi'; tap('act'); S.cool = sk.rate * (0.5 + R()); return out; }
      if (!near && dist < 260 && dist > 130 && S.cool <= 0 && R() < sk.lunge * dt * 14) { S.plan = { h: see.low ? 'hi' : 'lo', lunge: true }; out.down = S.plan.h === 'lo'; tap('act'); S.cool = sk.rate; return out; }
      S.way = (S.way || 0) - dt; if (S.way <= 0) { S.way = 0.3 + R() * 0.5; S.keep = R() < 0.3 && back > 150 ? 150 : 88; } if (dist > S.keep + 14) go(d); else if (dist < S.keep - 24 && !edge) go(-d); return out;
    },
  });
})();
