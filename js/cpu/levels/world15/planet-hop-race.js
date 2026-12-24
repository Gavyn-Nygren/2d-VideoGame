/* Pip & Bo - Computer partner brain for 15-4 Planet Hop Race (mode 'planethop'). */
'use strict';

(() => {
  /* The computer races with the keys a person has. On a world it knows where a running jump from each spot lands (phopPlan:
     worked out once per course from the same flight rule, like somebody who knows these worlds), runs the way that reaches a
     good jump or spring soonest and jumps there, with some wobble (Easy a lot, Hard next to none). In the air it guesses
     where the flight ends every reaction time; when that is nowhere good it tries the jet in eight directions, a dive and a
     nudge. It watches for the comet, times the black hole's ring, and holds on to jelly. It never reads the other one's keys.
     Far in front it stops on every world to look back (Easy soon and long, Hard never), so that a race stays a race. */
  const SK = {
    easy: { react: 0.46, aim: 0.24, miss: 0.16, fix: 0.35, comet: 0.3, ring: 0.2, check: 0, lazy: 0.26, lead: -650, look: 3, most: 2 },
    normal: { react: 0.28, aim: 0.15, miss: 0.1, fix: 0.55, comet: 0.5, ring: 0.4, check: 0.6, lazy: 0.13, lead: -350, look: 2.2, most: 1.6 },
    hard: { react: 0.1, aim: 0.03, miss: 0, fix: 1, comet: 1, ring: 0.95, check: 1, lazy: 0, lead: 1e9, look: 0, most: 0 },
  };
  const skOf = s => (s <= 0.4 ? SK.easy : s < 0.9 ? SK.normal : SK.hard), gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 0.75;
  // what counts near a runner: the still worlds there, and whatever moves
  const around = (c, r) => c.all.filter(i => { const q = c.pl[i]; return q.mov ? !q.gone : Math.abs(q.x - r.x) < 1100; });
  const value = (c, r, e) => (e.land < 0 ? -1e3 : e.comet ? 4.4 : (e.ci - c.pl[r.from].ci) * 1) - e.T * 0.55;
  function jetted(r, kx, ky) { const P = PHOP; let ux = kx, uy = ky; if (!kx && !ky) { ux = Math.sign(r.vx) || 1; uy = -0.6; } const l = Math.hypot(ux, uy) || 1; let vx = r.vx + ux / l * P.jet, vy = r.vy + uy / l * P.jet; const sp = Math.hypot(vx, vy); if (sp > P.vAir) { vx *= P.vAir / sp; vy *= P.vAir / sp; } return { x: r.x, y: r.y, vx, vy, from: r.from }; }
  function mend(c, r, t) {
    const L = around(c, r), now = phopFly(c, r, null, L, t), home = c.pl[r.from].ci, V = value(c, r, now); if (now.land >= 0 && (now.ci > home || now.comet)) { if (!(r.jets > 1 && now.ci === home + 1)) return null; } let best = V + (now.land >= 0 && now.ci > home ? 0.9 : 0.15), pick = null; const seen = (e, what) => { const v = value(c, r, e); if (v > best) { best = v; pick = what; } };
    for (const k of ['right', 'left', 'down']) seen(phopFly(c, r, { [k]: true }, L, t), { hold: { [k]: true } }); if (r.jets > 0) for (const [x, y] of [[0, 0], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]]) { const e = phopFly(c, jetted(r, x, y), null, L, t); e.T += 0.12; seen(e, { jet: [x, y] }); } return pick;
  }
  function choose(c, r, plan) { const q = c.pl[r.pi]; let best = null, bc = 1e9; for (const e of plan.tab[q.i] || []) { if (e.cost === null || e.cost === undefined) continue; let k = phopArc(q, r.a, e.a, e.dir) + e.cost; if (r.s * e.dir < -60) k += 0.25; if (c.pl[e.land].gone) k += 2; if (k < bc) { bc = k; best = e; } } return best; }

  cpuBrain('planethop', {
    noIdleStop: true, bubblePos(p) { const r = G.mst && G.mst.R && G.mst.R[p.id]; return r ? { x: r.x, y: r.y - 34, k: Cam.view().w / W } : null; },
    reset(S) { Object.assign(S, { e: null, pi: -1, thinkT: 0, hold: null, wait: 0, lazy: 0 }); },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst, m = G.match; if (!st || !st.c || !st.R.length) return out; const c = st.c, r = st.R[p.id], u = st.R[1 - p.id], sk = skOf(info.skill), P = PHOP;
      if (info.frozen) { phopThink(c); if (m && m.phase === 'end' && m.end && !S.said) { S.said = true; if (m.end.winner === p.id) cpuSay(p, 'Home first!'); else if (m.end.winner === o.id) cpuSay(p, 'Good race!'); } if (!S.froze) { S.froze = true; this.reset(S); } S.wait = 0.05 + (1 - info.skill) * 0.25; return out; }
      if (S.froze) { S.froze = false; S.said = false; } if ((S.wait -= dt) > 0) return out; const plan = phopPlan(c); S.thinkT -= dt; const think = S.thinkT <= 0; if (think) S.thinkT = sk.react * (0.7 + Math.random() * 0.6);
      if (r.mode === 'hole') { if (S.ring === undefined) S.ring = Math.random() < sk.ring ? P.hole.w0 + 0.06 + Math.random() * 0.2 : Math.random() < 0.5 ? P.hole.w0 - 0.2 : 2; if (r.hole.t / P.hole.T > S.ring && !r.hole.press) out.jump = 'tap'; return out; } S.ring = undefined;
      if (['fin', 'tow', 'sling'].includes(r.mode) || r.dizzy > 0) { S.hold = null; S.pi = -1; return out; } if (r.prog - u.prog > 1000 && cpuChance(0.1, dt)) cpuSay(p, 'Catch me!');
      if (r.mode === 'air') { S.pi = -1; if (think && r.air > 0.12 && Math.random() < sk.fix) { const k = mend(c, r, st.t); if (k && k.jet) { const [x, y] = k.jet; out.act = 'tap'; out.right = x > 0; out.left = x < 0; out.down = y > 0; out.up = y < 0; S.hold = null; return out; } S.hold = k ? k.hold : null; } if (S.hold) Object.assign(out, S.hold); const w = c.pl[r.well >= 0 ? r.well : 0]; if (w.kind === 'jelly' && w.i !== r.from && sk.check && !S.hold) out.down = true; return out; }
      S.hold = null; const q = c.pl[r.pi], tryNow = () => phopFly(c, { x: r.x, y: r.y, ...phopLaunch(q, r.a, r.s, r.stuck ? 0.8 : 1), from: q.i }, null, around(c, r), st.t); if (q.path) return out;   // (on the comet: hold on)
      if (q.ci >= c.n) { const d = phopWrap(c.rocketA - r.a); out.right = d > 0.02; out.left = d < -0.02; return out; }
      if (q.mov) { out.right = true; if (think && tryNow().ci > q.ci) out.jump = 'tap'; return out; }
      // the comet is close: is this the moment?
      const K = c.pl[c.comet.i]; if (!K.gone && S.k !== K.path.t0) { S.k = K.path.t0; S.want = Math.random() < sk.comet; } if (!K.gone && S.want && think && Math.hypot(K.cx - r.x, K.cy - r.y) < 420 && c.comet.e > q.ci + 1) { const e = tryNow(); if (e.comet) { out.jump = 'tap'; return out; } }
      if (S.pi !== q.i || !S.e || think) { if (S.pi !== q.i) { S.pi = q.i; S.lazy = Math.max(S.lazy || 0, clamp((r.prog - u.prog - sk.lead) / 700, 0, sk.most) * sk.look); S.aim = gauss() * sk.aim; S.off = Math.random() < sk.miss; S.check = Math.random() < sk.check; S.on = 0; } S.e = choose(c, r, plan); } S.on = (S.on || 0) + dt; const e = S.e; if (!e) { out.right = true; if (think && S.on > 1 && tryNow().ci > q.ci) out.jump = 'tap'; return out; } out.right = e.dir > 0; out.left = e.dir < 0;
      // hop over lava and beasts that are in the way
      const near = (a, w) => { const d = phopWrap(a - r.a) * e.dir * (q.r + P.R); return d > 0 && d < w; }; if (Math.abs(r.s) > 120 && !e.pad && (q.goo.some(g => g.hot && near(g.a, g.w * q.r + 30)) || q.crit && q.crit.sq <= 0 && near(q.crit.a, 46)) && !(S.hop > st.t) && Math.random() < sk.fix) { S.hop = st.t + 0.5; const t = tryNow(); if (t.land === q.i || t.ci > q.ci) { out.jump = 'tap'; return out; } }
      if (sk.lazy && cpuChance(sk.lazy, dt)) S.lazy = 0.2 + Math.random() * 0.4; if ((S.lazy -= dt) > 0) { out.right = out.left = false; return out; }
      if (!e.pad) { const left = phopWrap((e.a + S.aim + (S.off ? 0.32 * e.dir : 0) - r.a) * e.dir); if (left <= 0.02 && left > -0.3) { if (S.check || S.on > 4) { const f = tryNow(); if (f.ci <= q.ci && !f.comet) { if (S.on > 4 && think && r.jets > 0) { out.act = 'tap'; out.right = true; out.left = false; out.up = true; } return out; } } out.jump = 'tap'; } }
      return out;
    },
  });
})();
