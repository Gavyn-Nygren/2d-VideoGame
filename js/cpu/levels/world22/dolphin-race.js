/* Pip & Bo - Computer partner brain for 22-4 Dolphin Race (mode 'dolphinrace'). */
'use strict';

(() => {
  /* The computer is the other rider and presses what a person does: ▲ (jump) and ▼ (down) to steer and to spin in the air,
     a fresh action press to zoom.
     Every reaction time it plays a few plans forward in its head with the level's own rule (DOLF.phys): steer up or down or
     not at all, dive and then burst out (with or without a flip), and in the air spin for so long. A plan is worth the way it
     gets along the course, the rings and snacks it swims through, flips it lands and the speed it ends with; belly flops,
     boats, jellies, lightning and rocks cost.
     Skill: Hard thinks 2 s ahead every 0.18 s, misses a fifth of what there is, flips when there is height for it and zooms often (a
     player who sees everything 2.5 s ahead beats it about every other time, a practised one every fourth, a hasty one hardly ever).
     Normal 1.45 s ahead every 0.3 s, misses half, zooms when it has two and a half stars (a hasty but wide-awake player beats it about
     every other time, a very good one nearly always). Easy 1 s ahead every 0.5 s, misses most, never flips, and hardly zooms. All of
     them let go for a moment now and then, and more often when they are well ahead. It never reads the other player's keys.
     info.sk: strengths of one's own, for the simulated people of tools/w22/people.js. */
  const SK = {
    easy: { react: 0.5, hz: 1, see: 0.34, lapse: 0.3, wait: 90, flip: 0, stars: 3, zoom: 0.12, start: 0.8, rush: 400 },
    normal: { react: 0.32, hz: 1.45, see: 0.53, lapse: 0.16, wait: 150, flip: 0.4, stars: 2.5, zoom: 0.46, start: 0.45, rush: 800 },
    hard: { react: 0.18, hz: 1.95, see: 0.8, lapse: 0.05, wait: 460, flip: 1, stars: 2, zoom: 1.7, start: 0.19, rush: 1080 },
  };
  const skOf = s => (s <= 0.4 ? SK.easy : s < 0.9 ? SK.normal : SK.hard), DT2 = 1 / 36;

  // what a plan presses now. go: 'hold' a way for t s, 'leap' (dive to `deep` first, then up and out), and in the air spin for `flip` s
  function press(plan, D, deep, t, q) {
    if (D.air) { if (!q.up) q.up = t + 1e-6; return t - q.up < plan.flip ? -1 : plan.go === 'air' && t < plan.t ? plan.dir : 0; }
    if (q.up) return 0; if (plan.go === 'hold' || plan.go === 'air') return t < plan.t ? plan.dir : 0; if (!q.dn && deep < plan.deep && D.a < 1) return 1; q.dn = true; return D.a > plan.a ? -1 : 0;
  }
  function score(S, st, me, plan, sk) {
    const F = DOLF, D = Object.assign({}, me, { tw: null }), Q = { amp: st.amp, wt: st.wt, swell: st.swell, C: st.C }, n = Math.round(sk.hz / DT2), C = st.C, mem = { up: 0, dn: !!plan.dn }; let sc = 0, cool = 0; if (me.air) mem.up = plan.go === 'air' ? 0 : -9; S.hit.clear();
    for (let i = 0; i < n; i++) {
      const s0 = F.surf(Q, D.x), t0 = i * DT2, dir = press(plan, D, D.y - s0, t0, mem), wasAir = D.air, ev = F.phys(D, dir, DT2, Q); Q.wt += DT2; cool -= DT2; const w = 1 - 0.4 * i / n;
      if (ev === 'flop') sc -= 330 * w; else if (ev === 'bonk') sc -= 90 * w; else if (ev === 'in' && D.flips) sc += 130 * D.flips * w; if (wasAir && ev === 'in' && D.landOff > 0.62) sc -= 70;
      for (let k = S.r0; k < C.rings.length; k++) { const r = C.rings[k]; if (r.x > D.x + 60) break; if (S.want(r.id) && !st.got[r.id][me.k] && !S.hit.has(r.id) && Math.hypot(r.x - D.x, r.y - D.y) < 42) { S.hit.add(r.id); sc += 170 * w; D.sp = Math.min(F.MAX, D.sp + 90); } }
      for (let k = S.s0; k < C.snacks.length; k++) { const f = C.snacks[k]; if (f.x > D.x + 50) break; if (!st.ate[k] && !S.hit.has(-1 - k) && Math.hypot(f.x - D.x - Math.cos(D.a) * 24, f.y - D.y - Math.sin(D.a) * 24) < 38) { S.hit.add(-1 - k); sc += 24 * w; } }
      const s = F.surf(Q, D.x), deep = D.y - s;
      if (cool <= 0) for (const q of S.near) { const dx = D.x - q.x; if (Math.abs(dx) > 140) continue; let v = 0;
        if (q.k === 'boat') { const b = q.big || 1; if (Math.abs(dx) < 92 * b) v = D.air ? (D.vy > 0 && deep > -40 * b ? 70 : 0) : deep < 62 * b ? -190 : 0; } else if (q.k === 'buoy') { if (Math.hypot(dx, deep) < 52) v = D.air ? 30 : -110; } else if (q.k === 'crate') { if (Math.hypot(dx, deep) < 52) v = 20; }
        else if (q.k === 'jelly') { if (Math.hypot(dx, D.y - F.SEA - q.d) < 66) v = -240; } else if (q.k === 'zap') { if (q.st === 1 && q.t + t0 > 1.2 && q.t + t0 < 1.75 && Math.abs(dx) < 150 && deep < 150) v = -420; }
        else if (q.k === 'pad') { if (D.air && D.vy > 0 && Math.abs(dx) < 60 && Math.abs(deep) < 40) v = 190; } else if (q.k === 'whale') { if (Math.abs(dx) < 50 && deep < 66 && deep > -200) v = 130; } else if (q.k === 'jet') { if (Math.abs(dx) < 46 && deep > 40) v = 150; } else if (q.k === 'twist') { if (Math.abs(dx) < 60 && deep < 165 && deep > -320) v = 420; }
        if (v) { sc += v * w; cool = 0.4; if (v > 100) break; } }
    }
    return sc + (D.x - me.x) * 1.1 + (D.air ? D.vx : D.sp) * 0.5;
  }
  // the plans worth a thought where it is now
  function plans(me, st, sk) {
    if (me.air) { const L = [{ go: 'air', dir: 0, t: 0, flip: 0 }]; for (const t of [0.12, 0.3, 0.5, 0.7, 0.85, 1, 1.2, 1.5, 1.8]) L.push({ go: 'air', dir: -1, t, flip: 0 }); L.push({ go: 'air', dir: 1, t: 0.2, flip: 0 }, { go: 'air', dir: 1, t: 0.45, flip: 0 }); return L; }
    const L = [{ go: 'hold', dir: 0, t: 0, flip: 0 }], f = sk.flip ? [0, 0.72] : [0]; for (const dir of [-1, 1]) for (const t of [0.15, 0.35, 0.7]) L.push({ go: 'hold', dir, t, flip: 0 }); const deep = me.y - DOLF.surf(st, me.x);
    for (const flip of f) { for (const a of [-1.15, -0.8]) L.push({ go: 'leap', deep: 0, dn: 1, a, flip }); for (const d of [110, 200, 300]) if (deep < d - 20 && me.a > -0.3) L.push({ go: 'leap', deep: d, a: -1.1, flip }); } return L;
  }

  cpuBrain('dolphinrace', {
    noIdleStop: true, // (a person who walked away just loses the rounds)
    reset(S) { S.pl = null; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst, m = G.match; if (!st || !st.pl || !m) return out; const me = st.pl[p.id], it = st.pl[1 - p.id], sk = info.sk || skOf(info.skill), C = st.C;
      if (S.pl !== st.pl) { S.pl = st.pl; S.planT = 0; S.plan = { go: 'hold', dir: 0, t: 0, flip: 0 }; S.mem = { up: 0, dn: 0 }; S.hit = new Set(); S.lapse = 0; S.seen = {}; S.said = false; S.held = 0; S.want = id => { if (S.seen[id] === undefined) S.seen[id] = Math.random() < sk.see; return S.seen[id]; }; }
      if (info.frozen) { if (m.phase === 'end' && m.end && !S.said) { S.said = true; if (m.end.winner === p.id) cpuSay(p, ['Eee-eee!', 'Woohoo!', 'Splash!'][st.i % 3]); else if (m.end.winner === o.id) cpuSay(p, 'Good race!'); } return out; }
      if (me.tw || me.bub || me.stun > 0 || st.rt < sk.start) return out; if (S.lapse > 0) { S.lapse -= dt; return out; } if (sk.lapse && Math.random() < (sk.lapse + (me.x - it.x > sk.wait ? 1.1 : 0)) * dt) { S.lapse = 0.5 + Math.random() * 0.7; return out; }
      S.planT -= dt;
      if (S.planT <= 0) {
        S.planT = sk.react * (0.8 + Math.random() * 0.4); S.r0 = 0; while (S.r0 < C.rings.length && C.rings[S.r0].x < me.x - 60) S.r0++; S.s0 = 0; while (S.s0 < C.snacks.length && C.snacks[S.s0].x < me.x - 60) S.s0++;
        S.near = C.things.filter((q, i) => q.x > me.x - 150 && q.x < me.x + 1000 && (q.k === 'twist' || S.want('t' + i)));
        let best = null, top = -1e9; const nip = !me.air && S.plan.go === 'leap' ? [Object.assign({}, S.plan)] : []; for (const pl of nip.concat(plans(me, st, sk))) { let v = score(S, st, me, pl, sk); if (nip.length && pl === nip[0]) v += 30; else if (pl.go === S.plan.go && pl.dir === S.plan.dir) v += 5; if (sk.see < 1) v += (Math.random() - 0.5) * 110 * (1 - sk.see); if (v > top) { top = v; best = pl; } } S.plan = best; S.mem = { up: me.air && best.go !== 'air' ? -9 : 0, dn: !!best.dn }; S.held = 0;
      }
      const dir = press(S.plan, me, me.y - DOLF.surf(st, me.x), S.held, S.mem); if (S.mem.dn) S.plan.dn = 1; S.held += dt; if (dir < 0) out.jump = true; else if (dir > 0) out.down = true;
      // zoom: on the way up and out, when the other is ahead, and with everything at the end
      const rush = C.len - me.x < sk.rush, need = rush ? 1 : it.x > me.x + 220 ? Math.min(sk.stars, 1.4) : sk.stars; if (me.star >= Math.max(1, need) && me.zoomT <= 0 && me.sp < 640 && (me.air ? sk.flip === 1 && me.airT > 0.25 && !me.hop && me.star > 2 : me.y - DOLF.surf(st, me.x) > 40) && Math.random() < sk.zoom * dt * (rush ? 2 : 1)) out.act = 'tap';
      return out;
    },
  });
})();
