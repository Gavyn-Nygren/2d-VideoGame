/* Pip & Bo - Computer partner brain for 31-3 Bird Attack Dash (mode 'birddash'). */
'use strict';

(() => {
  /* 31-3 Bird Attack Dash (MODES.birddash): both read MODES.birddash.plan(st, id), the same plan the prompts read, so the
     computer knows what the screen shows and no more: her shadow, the spot on the ground, her cocked head, the next root.
     Under the hedge it goes for a hiding place when there is time, else Bo holds up the leaf and Pip slips under it or
     throws a berry into her beak. While she listens they stand still, or walk on together under the leaf. At the worm it
     pulls when it is its turn. In the nest it takes the cherry nearest to itself and throws it to the nearest open beak.
     With a person it does not run off: it waits when it is far ahead (plan does that), and calls out what is coming.
     It can't finish alone: the worm needs two to pull, turn by turn. */
  cpuBrain('birddash', {
    reset(S) { S.actT = 0; S.hopT = 0; S.wait = 0; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.h || info.intro || st.waiting) return out; const pl = MODES.birddash.plan(st, p.id), human = !info.partnerCpu, b = st.bird;
      S.actT -= dt; S.hopT -= dt; if (pl.dir > 0) out.right = true; if (pl.dir < 0) out.left = true; if (pl.duck) out.down = true; if (pl.up) { out.up = true; out.jump = 'hold'; }
      if (pl.jump && S.hopT <= 0) { out.jump = 'tap'; S.hopT = 0.3; }
      if (pl.act === 'hold') out.act = 'hold'; else if (pl.act === 'tap') { S.wait += dt; if (S.actT <= 0 && S.wait > (st.tug ? 0.22 : 0.05)) { out.act = 'tap'; S.actT = st.tug ? 0.2 : 0.4; S.wait = 0; } } else S.wait = 0;
      if (human) { if (st.state === 'go' && b.ph === 'aim' && b.t < 0.3) cpuSay(p, p.id ? 'Quick, under my leaf!' : 'She sees us! Hide!', 1.2); else if (b.ph === 'cock' && st.part === 1) cpuSay(p, 'Shh! She is listening!', 1.2); else if (st.tug && b.ph === 'pull' && !st.tug.on[o.id]) cpuSay(p, 'Help me pull his tail!', 1.4); else if (st.state === 'nest' && st.t > 1 && st.t < 3) cpuSay(p, 'Feed them the cherries!', 1.6); }
      return out;
    },
  });
})();
