/* Pip & Bo - Computer partner brain for 23-4 Pie-Eating Contest (mode 'pieeat'). */
'use strict';

(() => {
  /* The computer is the other eater and presses what a person does: ◀ ▶ to slide (or to steady its tower), the action held
     to dive in, ▲ to spit a stone. It sees what is on the screen: the pies, its breath, whether your face is up.
     Every dive it picks how little breath it dares to come up with. Hard dares nearly everything and seldom runs out, Normal
     comes up earlier, Easy much earlier and now and then forgets to breathe at all. Easy also aims badly at flying pies,
     lets its tower lean further before it pushes, and seldom spits. When it is ahead, it takes longer rests (Normal shorter ones),
     so that a beginner stays in the match. */
  const SK = {
    easy: { stop: 0.73, sd: 0.12, go: 0.99, forget: 0.2, aim: 48, late: 0.28, miss: 0.6, spit: 0.14, duck: 0, lean: 0.25, calm: 0.08, think: 1.2, rest: 5, ease: 3, ride: 1.7 },
    normal: { stop: 0.38, sd: 0.08, go: 0.96, forget: 0.06, aim: 26, late: 0.14, miss: 0.26, spit: 0.5, duck: 0.35, lean: 0.15, calm: 0.13, think: 0.5, rest: 0.9, ease: 1 },
    hard: { stop: 0.27, sd: 0.07, go: 0.94, forget: 0.045, aim: 17, late: 0.08, miss: 0.15, spit: 1.1, duck: 0.55, lean: 0.12, calm: 0.14, think: 0.32, rest: 0.54, ease: 0 },
  };
  const skOf = s => (s.stop ? s : s <= 0.4 ? SK.easy : s < 0.9 ? SK.normal : SK.hard), gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 0.5, LIKE = { gold: 2.4, chilli: 0.9, soap: 0 };

  // the best spot of a pie for a mouth at x
  function spot(q, x, lo, hi, far, no) { let b = null, s = -1e9; const a = Math.max(lo, q.x - q.w * q.z / 2 + 24), z = Math.min(hi, q.x + q.w * q.z / 2 - 24); for (let X = a; X < z + 14; X += 14) { X = Math.min(X, Math.max(a, z)); const v = PIE.mean(q, X, 26) - Math.abs(X - x) * far - (no ? no(X) : 0); if (v > s) { s = v; b = X; } if (X >= z) break; } return b; }

  cpuBrain('pieeat', {
    noIdleStop: true,
    bubbleHidden: true,
    bubblePos(p) { const st = G.mst; return st && st.e ? { x: st.e[p.id].x, y: PIE.mouthY(st, st.e[p.id]) - st.R.sc * 24 } : { x: p.x, y: p.y }; },
    reset(S) { S.e = null; },
    think(S, p, o, dt, info) { const out = this.plan(S, p, o, dt, info), E = info.mst && info.mst.e && info.mst.e[p.id]; 
      if (E && !E.tw) { if (E.x <= E.lo + 1) delete out.left; if (E.x >= E.hi - 1) delete out.right;
        const d = (out.right ? 1 : 0) - (out.left ? 1 : 0); S.dirT = (S.dirT || 0) + dt; if (d && d !== S.dir) { if (S.dir && S.dirT < 0.22) { delete out.left; delete out.right; } else { S.dir = d; S.dirT = 0; } } } // (nobody turns round faster than that)
      return out;
    },
    plan(S, p, o, dt, info) {
      const out = {}, st = info.mst, P = PIE; if (!st || !st.e) return out; const me = st.e[p.id], ot = st.e[1 - p.id], sk = skOf(info.skill), m = G.match, R = st.R, ease = (sk.ease || 0) * clamp(((me.pts - ot.pts) / R.goal - 0.01) / 0.13, 0, 1);
      if (S.e !== me) { S.e = me; S.stop = sk.stop; S.rest = 0.1 + Math.min(1.2, sk.rest) * Math.random(); S.x = null; S.t = 0; S.f = null; S.said = 0; S.aimed = {}; S.dry = 0; }
      if (info.frozen) { if (m && m.phase === 'end' && m.end && !S.said) { S.said = 1; if (m.end.winner === p.id) cpuSay(p, 'Buuurp! Pardon me.'); else if (m.end.winner === o.id) cpuSay(p, 'So... full...'); } return out; }
      if (me.stun > 0) { S.rest = 0.05 + Math.random() * sk.rest; S.x = null; return out; } S.t -= dt; S.rest -= dt;
      const go = (x, near = 7) => { const d = x - me.x; if (Math.abs(d) > near) { if (d < 0) out.left = true; else out.right = true; } return Math.abs(d); }, under = P.under(st, me);
      // in the pie: stay until the breath is as low as it dares
      const deep = me.dt > 0 || (me.dk > 0.2 && S.held), dive = () => { S.held = true; S.gnaw = 0; S.stop = Math.random() < sk.forget ? -1 : Math.max(0.03, sk.stop + gauss() * sk.sd); };
      // a stone, when the other one's face is up
      const spit = () => { if (me.ammo > 0 && me.spitT <= 0 && me.dk < 0.3 && ot.dk < 0.25 && ot.stun <= 0.1 && (R.k !== 'giant' || Math.abs(P.mouthY(st, ot) - P.mouthY(st, me)) < 44) && Math.random() < sk.spit * dt * (ot.air < 0.7 ? 3 : 1)) out.jump = 'tap'; };
      if (st.shots.some(s => s.k !== me.k && !s.hit && Math.abs(s.x - me.x) < 260 && (me.x - s.x) * s.vx > 0) && R.k !== 'tower') { if (S.saw === undefined) S.saw = Math.random() < sk.duck; if (S.saw && me.air > 0.12) { out.act = true; return out; } } else S.saw = undefined;

      if (R.k === 'tower') {
        const T = me.tw; if (!T || T.fall || T.n <= 0) { S.held = false; return out; } const e = T.th + T.om * 0.55; if (Math.abs(e) > (S.push ? sk.lean * 0.4 : sk.lean)) { S.push = 1; if (e > 0) out.left = true; else out.right = true; } else S.push = 0;
        if (S.held) { if (me.air < S.stop || Math.abs(e) > sk.lean + 0.17) { S.held = false; S.rest = 0.05 + sk.rest * Math.random() + ease * 0.4; } else out.act = true; } else { spit(); if (S.rest <= 0 && me.air > sk.go * 0.8 && Math.abs(e) < sk.calm + clamp(-S.rest - 0.8, 0, 3) * 0.06) { dive(); out.act = true; } } return out;
      }
      if (deep) { const q = under; if (!q || me.air < S.stop) { S.held = false; S.x = null; S.rest = 0.04 + sk.rest * Math.random() * (R.k === 'ride' && sk.ride || 1) + ease; if (ease > 1.4 && q) cpuSay(p, 'Phew. A short break.'); return out; } out.act = true; if (R.k === 'last' && Math.abs(me.x - P.CX) > 14) { if (me.x > P.CX) out.left = true; else out.right = true; } else if (P.mean(q, me.x, 24) < (R.k === 'giant' ? 22 : 13)) { const by = R.k === 'giant' && Math.abs(ot.x - me.x) < 84 ? Math.sign(ot.x - me.x) : 0, l = by < 0 ? 0 : P.mean(q, me.x - 46, 26), r = by > 0 ? 0 : P.mean(q, me.x + 46, 26); // (not towards somebody right beside it)
        if (Math.max(l, r) < 4 && P.top(q, me.x) < 5) { S.held = false; out.act = false; S.x = null; return out; } if ((S.gnaw = (S.gnaw || 0) - dt) <= 0) { S.gnaw = 0.32; const w = q.x + (S.off || 0) - me.x; S.side = R.k === 'ride' && q === S.offQ && Math.abs(w) > 12 && P.mean(q, q.x + S.off, 26) > 6 ? Math.sign(w) : l > r + 2 ? -1 : r > l + 2 ? 1 : 0; } if (S.side < 0) out.left = true; else if (S.side > 0) out.right = true; } if (R.k === 'ride' && (Math.abs(q.x - P.CX) > 372 || q.kind === 'soap')) { S.held = false; out.act = false; } return out; }
      S.held = false; spit(); S.full = me.air > 0.99 ? (S.full || 0) + dt : 0; if (S.full > (R.k === 'ride' ? 2 * (sk.ride || 1) : 2) + ease) S.rest = 0; const ready = S.rest <= 0 && me.air > sk.go; S.idle = ready ? (S.idle || 0) + dt : 0; // (kept from the best spot for a while, by somebody who leans on it: then it eats where it stands)
      if (S.idle > (R.k === 'storm' ? 3 : 1.3) && under && under.kind !== 'soap' && !under.back && P.mean(under, me.x, 24) > 14) { S.idle = 0; dive(); out.act = true; return out; }

      if (R.k === 'storm') { // the flying pie it can still get to, or one that flopped on the table (that one first, when it has missed for 7 s)
        if (me.pts !== S.pts) { S.pts = me.pts; S.dry = 0; } else S.dry += dt; const sure = S.dry > 7 && st.pies.some(z => z.left > 0.15);
        let b = null, v = 0; if (!sure) for (const f of st.fl) { const left = f.T - f.t, d = Math.abs(f.x - me.x); if (S.aimed[f.n] === undefined) S.aimed[f.n] = Math.random() < sk.miss + ease * 0.1 ? 99 : gauss() * sk.aim; if (f.bad || left < -0.05 || S.aimed[f.n] === 99 || d / 380 > left + 0.05) continue; const w = (LIKE[f.kind] || 1) * 100 - left * 24 - d * 0.08 - (Math.abs(ot.x - f.x) < d - 40 ? 26 : 0) + (f === S.f ? 44 : 0); if (w > v) { v = w; b = f; } } S.f = b;
        const bad = st.fl.find(f => f.bad && f.T - f.t < 0.9 && Math.abs(f.x - me.x) < (f.n === S.shy ? 125 : 78)); S.shy = bad ? bad.n : null; if (b) { const d = go(b.x + S.aimed[b.n], 12); if (b.T - b.t < 0.34 - sk.late * 0.4 && d < 90) out.act = true; } else if (bad && sk.miss < 0.3) { if (Math.abs(bad.x - me.x) < 92) go(me.x + (me.x > bad.x ? 90 : -90)); } else { /* (once out of its way it waits there until the boot is down) */ const far = z => Math.abs(z.x - me.x) - (z === S.flop ? 60 : 0), q = S.flop = st.pies.filter(z => z.left > 0.15).sort((a, z) => far(a) - far(z))[0]; if (q) { if (go(q.x, 26) < 30 && ready) { dive(); out.act = true; } } else go(P.CX + (me.k ? 90 : -90), 40); } return out; }
      if (R.k === 'ride') { let b = null, v = 0; for (const q of st.pies) { const like = LIKE[q.kind] === undefined ? 1 : LIKE[q.kind]; if (!like || q.left < 0.08 || q.s < 0.15) continue; const x = q.x + q.vx * 0.35; if (Math.abs(x - P.CX) > 330) continue; const w = like * (0.4 + q.left) * 100 - Math.abs(x - me.x) * 0.22 - (Math.abs(ot.x - x) < 70 ? 34 : 0) - (q.back ? 20 : 0) + (q === S.q ? 45 : 0); if (w > v) { v = w; b = q; } } S.q = b; if (b) { const keep = b === S.offQ ? S.off : 1e4, x = spot(b, me.x, me.lo, me.hi, 0.06, X => (Math.abs(X - b.x - keep) < 18 ? -7 : 0)) || b.x, off = Math.abs(x - me.x); S.offQ = b; S.off = x - b.x; const d = go(x + b.vx * 0.12, S.near = off > 60 || P.mean(b, me.x, 24) < 7 || (S.near === 9 && off > 9) ? 9 : 42); // (once there it lets the pie drift a little before it goes after it)
        if ((d < 10 || d < 30 && P.mean(b, me.x, 24) >= 7) && ready && !b.back && under === b) { dive(); out.act = true; } } else go(P.CX + (me.k ? 100 : -100), 40); return out; }
      const q = R.k === 'dunk' ? st.pies.find(z => z.k === me.k) : st.pies[0]; if (!q || q.slide) return out;
      if (S.x === null || S.t <= 0) { S.t = sk.think * (2 + Math.random()); if (R.k === 'last') S.x = P.CX + (me.k ? 6 : -6); else if (R.k === 'giant') { S.x = spot(q, me.x, me.lo, me.hi, 0.14, X => { let n = Math.abs(ot.x - X) < 100 ? 40 : 0; for (const s of st.bake) if (!s.got) { const d = Math.abs(s.x - X); if (d < 34) n -= s.k === 'gold' ? 46 : s.k === 'birds' ? (sk.miss < 0.3 ? -50 : 0) : s.k === 'air' ? 14 : 6; } return n; }); } else S.x = spot(q, me.x, me.lo, me.hi, 0.02); S.x += gauss() * sk.aim * 0.25; }
      // (the best spot is behind somebody who stands at the very end, where nobody gets past: then the best one on its own side)
      if (R.k === 'giant' && Math.abs(ot.x - me.x) < 84 && (S.x - me.x) * (ot.x - me.x) > 0 && (ot.x < me.x ? ot.x - me.lo : me.hi - ot.x) < 80) S.x = (ot.x < me.x ? spot(q, me.x, me.x, me.hi, 0.14) : spot(q, me.x, me.lo, me.x, 0.14)) || me.x;
      const near = R.k === 'last' ? 70 : 12; if (go(S.x, 9) < near && ready) { if (under) { dive(); out.act = true; } else S.x = spot(q, me.x, me.lo, me.hi, 0.02); } return out; // (nothing there: look again, and closely)
    },
  });
})();
