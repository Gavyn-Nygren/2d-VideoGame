/* Pip & Bo - Computer partner for 34-3 Mead Hall Feast Brawl (js/levels/world34/mead-hall-feast-brawl.js, mode 'meadhall').
   It asks MODES.meadhall.plan(st, id) where to go and what to press: step out of the way of a charge, bat a barrel, pop the
   partner out of his, fetch food, throw it. Both computers and people get the same answers (the prompts use them too). */
'use strict';

cpuBrain('meadhall', {
  reset(S) { S.k = ''; S.wait = 0; S.tap = 0; S.turn = 0; S.ahead = 0; },
  think(S, p, o, dt, info) {
    const st = info.mst, out = {}; if (!st || !st.pl || st.cut || info.frozen) return out; const M = MODES.meadhall, me = st.pl[p.id], q = M.plan(st, p.id); me.k = q.k; S.wait = Math.max(0, S.wait - dt); S.tap = Math.max(0, S.tap - dt); if (q.k !== S.k) { S.k = q.k; S.wait = q.k === 'dodge' || q.k === 'bat' || q.k === 'throw' ? 0.02 + Math.random() * 0.08 : 0.03; }
    // on the way to the next fight nobody runs off alone: far ahead it waits for the friend, but not for ever
    const gap = me.x - st.pl[1 - p.id].x; if (st.flow !== 'walk' || gap < 160) S.ahead = 0; else if (gap > 320 || S.ahead > 0) { S.ahead += dt; if (S.ahead < 6) return out; }
    const dx = q.x - me.x, dz = q.z - me.z; if (!q.act || st.flow === 'ride') { if (Math.abs(dx) > 12) out[dx > 0 ? 'right' : 'left'] = true; if (Math.abs(dz) > 0.05) out[dz > 0 ? 'down' : 'up'] = true; }
    if (q.act === 'hold') { out.act = 'hold'; return out; } if (q.act === 'tap') { if (q.face && me.face !== q.face) { out[q.face > 0 ? 'right' : 'left'] = true; return out; } if (S.wait <= 0 && S.tap <= 0) { out.act = 'tap'; S.tap = q.k === 'throw' ? 0.32 : 0.3; } } return out;
  },
});
