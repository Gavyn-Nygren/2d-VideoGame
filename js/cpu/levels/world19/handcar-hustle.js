/* Pip & Bo - Computer partner brain for 19-2 Handcar Hustle (mode 'handcar'). Rebuilt with the level, Dec 2026. */
'use strict';

(() => {
  /* MODES.handcar.plan(st) says what a good crew does now; the brain does its half of it with a person's reactions.
     Pump: it aims for the gold moment after its end comes up, with a little scatter, and skips a beat now and then.
     Brake, duck and lean: hold while the plan says so. Hop: once, for a mail sack or its own lever. */
  cpuBrain('handcar', {
    noIdleStop: true, bubbleHidden: true,
    bubblePos(p) { const st = G.mst; if (!st || !st.car) return null; return { x: Cam.sx(MODES.handcar.heroX(p.id)), y: Math.max(120, Cam.sy(st.car.y - 80)) }; },
    reset(S) { S.at = null; S.on = {}; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst, M = MODES.handcar; if (!st || !st.car || st.phase !== 'ride') return out; const k = p.id, w = st.who[k], q = M.plan(st);
      const held = (name, want, late) => { const h = S.on[name] || (S.on[name] = { v: false, t: 0 }); if (want !== h.v) { h.t += dt; if (h.t > late) { h.v = want; h.t = 0; } } else h.t = 0; return h.v; };
      if (held('brake', q.brake, 0.12) || held('duck', q.duck[k], 0.03)) { out.down = true; return out; }
      if (st.car.air) { const l = held('l' + 1, q.lean > 0, 0.08) ? 1 : held('l' + 2, q.lean < 0, 0.08) ? -1 : 0; if (l > 0) out.right = true; if (l < 0) out.left = true; S.at = null; return out; }
      if (q.hop[k] && !S.hopT) { S.hopT = 0.7; out.jump = 'tap'; return out; } S.hopT = Math.max(0, (S.hopT || 0) - dt);
      if (st.turn === k && st.arr >= 0 && w.stun <= 0 && w.hop <= 0) { if (S.at === null) S.at = 0.05 + Math.random() * 0.13 + (Math.random() < 0.1 ? 0.12 : 0); if (st.arr >= S.at) { S.at = null; out.act = 'tap'; } } else S.at = null;
      return out;
    },
  });
})();
