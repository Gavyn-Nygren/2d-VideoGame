/* Pip & Bo - Computer partner brain for 31-2 Ant Hill Heist (mode 'antheist'). */
'use strict';

(() => {
  /* 31-2 Ant Hill Heist (MODES.antheist): both carry the crumb; there are no separate jobs. Both read
     MODES.antheist.plan(st), the same plan the prompts read. It runs the guards' own lights a moment ahead, so the
     computer hides (▼) before a light comes over the crumb, waits while one is in the way, and carries ▶ when it is clear.
     With a person it never carries alone (that drags, and the scrape wakes the guards): it walks only while the person
     walks, or tapped ▶ in the last 0.35 s, and asks for company. In front of a root or a hole it stops and answers the
     person's hop at once; if none comes it hops by itself now and then, and the person has until it lands to join in. On the slide and the lake it hops and ducks by
     itself (one hop clears everything there), so a person who is slow never sinks the crumb.
     It can't finish alone: the crumb only moves with two carrying. Team brains always play at full skill. */
  const M = () => MODES.antheist;
  cpuBrain('antheist', {
    reset(S) { S.hopT = 0; S.since = 9; S.hold = 0; S.at = 0; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst;
      if (!st || !st.c || info.intro || st.state !== 'go' || st.waiting || st.grab || st.fall) return out;
      const pl = M().plan(st), cr = st.cr, human = !info.partnerCpu, mate = cr.push[o.id];
      S.hopT -= dt; S.since = mate > 0 ? 0 : S.since + dt;
      const walk = () => { if (!human || S.since < 0.35) out.right = true; else cpuSay(p, 'All clear! Carry ▶ with me!', 1.4); };
      const answer = cr.air && cr.hopper === o.id && !cr.big && st.clock - cr.hopT[o.id] > 0.05 && st.clock - cr.hopT[o.id] < 0.24;
      if (pl.duck[p.id]) { out.down = true; return out; }
      if (answer) { out.jump = 'tap'; if (pl.act !== 'freeze') out.right = mate > 0 || !human; return out; }
      if (pl.act === 'ride') { out.right = true; if (pl.hop && S.hopT <= 0) { out.jump = 'tap'; S.hopT = 0.3; } return out; }
      if (pl.act === 'up') { const want = (st.c.sugar.find(q => !q.got && q.y < cr.y && q.y > cr.y - 260 && q.x > 18700) || { x: cr.x }).x - cr.x; if (want > 14) out.right = true; else if (want < -14) out.left = true; return out; }
      if (pl.act === 'freeze') { out.down = true; if (human && !cr.frozen[o.id]) cpuSay(p, 'Hide! Hold ▼!', 1.2); return out; }
      if (pl.act === 'wait') { S.hold = 0.15; if (human && mate) cpuSay(p, 'Wait for the light!', 1.2); return out; }
      if (S.hold > 0) { S.hold -= dt; return out; }
      if (pl.act === 'hop' && human) { // it stops there and lets the person begin; after a moment it shows how, again and again
        S.at += dt; if (!cr.air) cpuSay(p, 'Hop with me! ▲', 1.2); if (pl.hop && S.hopT <= 0 && S.at > 1.1) { out.jump = 'tap'; S.hopT = 1.2; }
        if (mate > 0 && (cr.air || pl.what.k !== 'G')) out.right = true; return out;
      }
      S.at = 0; if (pl.act === 'hop') { if (pl.hop && S.hopT <= 0) { out.jump = 'tap'; S.hopT = 0.7; } out.right = true; return out; }
      walk(); return out;
    },
  });
})();
