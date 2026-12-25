/* Pip & Bo - Computer partner brain for 28-2 Tomb Torch Explorers (mode 'tombtorch'). */
'use strict';

(() => {
  /* 28-2 (MODES.tombtorch). MODES.tombtorch.plan(st) says what each hero should do right now: where to walk, when to jump, and when to throw fire (Pip)
     or swing the pick (Bo) and which way to face for it. The brain turns that into keys, a moment late. */
  cpuBrain('tombtorch', {
    noIdleStop: true, // (the level itself takes a break when nobody has pressed anything for long)
    reset(S) { S.rest = 0; S.jt = 0; S.w = 0; S.turn = 0; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.h || info.frozen || info.intro || st.state !== 'go') return out; const h = st.h[p.id], q = MODES.tombtorch.plan(st)[p.id ? 'o' : 'p'], late = info.skill > 0.8 ? 0.07 : 0.14; S.rest -= dt; S.jt -= dt;
      let dir = q.dir; if (q.act) { S.w += dt; if (q.face && h.face !== q.face) dir = q.face; else if (S.w > late && S.rest <= 0) { S.rest = p.id ? 0.36 : 0.5; S.w = 0; out.act = 'tap'; } } else { S.w = 0; if (q.face && !dir && h.face !== q.face) dir = q.face; }
      if (dir > 0) out.right = true; else if (dir < 0) out.left = true; if (h.on) h.goal = h.over = undefined; if (q.jump && h.on && S.jt <= 0) { out.jump = true; S.jt = 0.2; h.goal = q.goal === undefined ? h.on.i : q.goal; h.over = q.over; } else if (!h.on && (q.hold || h.vy < -60)) out.jump = true; if (q.drop && h.on && h.on.k === 'ledge') out.down = true; return out;
    },
  });
})();
