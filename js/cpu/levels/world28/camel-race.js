/* Pip & Bo - Computer partner brain for 28-4 Camel Race (mode 'camelrace'). */
'use strict';

/* The computer is the other rider and presses the same keys. Every `react` seconds it plays a handful of plans through the
   level's own cmMove() over the sand it can see (dive for a while, let go, jump now or a little later) and takes the one
   that leaves it furthest and fastest, minus what it would bump into. Then it holds that plan until the next look.
   Easy looks less far, reacts late, often just rides on for a while (nap) and overlooks many a cactus; Hard plans well ahead. A date is spat when the other
   one is in front and not too far, or sand is kicked when they are close behind.
   (info.rider: a strength of its own, for the simulated people of tools/w28/people.js.)
   It reads the stage and both riders. Never the other player's keys. */
(() => {
  const SK = { easy: { see: 0.5, react: 0.55, miss: 0.6, spit: 0.12, dive: 0.12, nap: 0.6 }, normal: { see: 0.75, react: 0.37, miss: 0.35, spit: 0.3, dive: 0.35, nap: 0.48 }, hard: { see: 1, react: 0.29, miss: 0.24, spit: 0.63, dive: 0.68, nap: 0.34 } }, skOf = s => (s <= 0.4 ? SK.easy : s < 0.9 ? SK.normal : SK.hard);
  // [dive from, dive until, jump at] in seconds from now
  const PLANS = [[9, 9, 9], [0, 0.25, 9], [0, 0.6, 9], [0, 1.2, 9], [0.3, 0.9, 9], [9, 9, 0], [0.5, 1.3, 0], [9, 9, 0.15], [0.7, 1.4, 0.15], [9, 9, 0.35]];
  const DT = 1 / 60;
  function value(q, c, me, plan, sk, blind) {
    const D = Object.assign({}, me, { hit: new Set(me.hit) }), inp = { down: false, jump: false }; let pen = 0; for (const id of blind) D.hit.add(id);
    const ev = w => { if (w === 'bump') pen += 330; else if (w === 'splash') pen += 150; else if (w === 'scarab') pen -= 70; else if (w === 'date' || w === 'jar') pen -= 16; else if (w === 'perfect') pen -= 26; else if (w === 'carpet') pen -= 90; };
    for (let t = 0; t < sk.see; t += DT) { inp.down = t >= plan[0] && t < plan[1]; inp.jump = !!D.on && t >= plan[2] && t < plan[2] + 0.1; q.move(c, D, inp, DT, ev); }
    return D.x + (D.on ? D.s : D.vx) * 0.75 + (q.H(c, D.x) - D.y) * 0.2 - pen;
  }
  cpuBrain('camelrace', {
    noIdleStop: true, // (it is a race: the camels run on, so the other rider rides on as well)
    think(st, p, o, dt, info) {
      const S = G.mst, q = MODES.camelrace.test, out = {}; if (!S.R || S.over) return out; const D = S.R[p.id], O = S.R[1 - p.id], sk = info.rider || skOf(info.skill), c = S.c; if (D.whirl) return out;
      st.t = (st.t || 0) - dt; st.age = (st.age || 0) + dt;
      if (st.t <= 0 || !st.plan) {
        st.t = sk.react * (0.8 + Math.random() * 0.4); st.age = 0; if (!st.blind || st.n !== S.n) { st.blind = new Set(); st.seen = new Set(); st.n = S.n; }
        for (const t of c.T) if (t.h && t.x > D.x && t.x < D.x + 700 && !st.seen.has(t.id)) { st.seen.add(t.id); if (Math.random() < sk.miss) st.blind.add(t.id); }
        let best = -Infinity; if (Math.random() < sk.nap) st.plan = PLANS[0]; else for (const P of PLANS) { if (P[0] < 9 && Math.random() > sk.dive) continue; const v = value(q, c, D, P, sk, st.blind); if (v > best) { best = v; st.plan = P; } }
      }
      const P = st.plan || PLANS[0], a = st.age; if (a >= P[0] && a < P[1]) out.down = true; if (a >= P[2] && a < P[2] + 0.1 && D.on) out.jump = !CPU.last[p.id].jump;
      const dx = O.x - D.x; if (D.bag && !O.whirl && ((dx > 60 && dx < 620) || (dx < -50 && dx > -240 && O.on)) && O.slow <= 0 && cpuChance(sk.spit, dt)) out.act = true; if (info.partnerCpu === false && S.over && !st.gg) { st.gg = 1; cpuSay(p, 'Good race!', 2); }
      return out;
    },
  });
})();
