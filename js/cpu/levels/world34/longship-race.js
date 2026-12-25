/* Pip & Bo - Computer opponent for 34-4 Longship Race (js/levels/world34/longship-race.js). It beats the drum a little off
   (Easy a lot, Hard hardly), looks ahead for a free lane, throws what it finds, shoves when it lies alongside, and in the
   maelstrom goes round the driftwood and pushes from the outside. */
'use strict';

(() => {
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  cpuBrain('longshiprace', {
    reset(S) { S.at = 1; S.w = 0; S.go = 0; S.it = 0; S.miss = {}; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.P || info.frozen || st.end) return out; const sk = info.skill, easy = sk < 0.5, hard = sk > 0.9, q = MODES.longshiprace.plan(st, p.id), P = q.P, O = q.O, LR = q.LR; if (P.sink) return out;
      // the drum
      // (when it is ahead, in this race or in rounds, it takes it easier, so that whoever is new to this is still in the race)
      const lead = q.gap, up = G.match.wins[p.id] - G.match.wins[o.id], lazy = easy ? clamp((lead + 40) / 260, 0, 1) * 0.95 : hard ? 0 : (q.whirl ? 0 : clamp((lead - 20) / 240, 0, 1) * 0.42) + 0.14 * Math.max(0, up), next = () => { S.at = 1 + gauss() * (easy ? 0.44 : hard ? 0.13 : 0.25) + (easy ? 0.08 : 0.02) + lazy; };
      if ((q.e < 0.3 && S.fresh !== P.u > 0) || P.u < (S.lu || 0)) next(); S.fresh = P.u > 0; S.lu = P.u;
      if (q.ready && q.e >= Math.max(0.64, S.at)) out.act = 'tap';
      S.w -= dt; S.go = Math.max(0, S.go - dt); if (S.key && (S.kt -= dt) > 0) { out[S.key] = true; return out; } S.key = null;
      const tap = k => { S.key = k; S.kt = 0.06; S.go = easy ? 0.5 : 0.3; out[k] = true; };
      // what it holds
      if (P.item) { S.it += dt; const wait = easy ? 1.8 : hard ? 0.4 : 0.9, k = P.item, busy = q.whirl ? Math.abs(P.r - O.r) > 0 : O.ly === O.lane || Math.abs(O.ly - O.lane) < 0.1; if (S.it > wait && (k === 'goose' || k === 'horn' && (q.gap < 60 || S.it > 4) || k === 'fish' && busy && (O.x - P.x < 600))) { S.it = 0; tap('right'); return out; } } else S.it = 0;
      if (S.go > 0 || S.w > 0) return out; S.w = easy ? 0.3 : hard ? 0.08 : 0.16;
      if (q.whirl) {
        const ahead = r => st.ob.some(b => !b.gone && b.k !== 'g' && Math.abs(b.r - r) < 40 && (() => { const d = Math.atan2(Math.sin(P.a - b.a), Math.cos(P.a - b.a)) * r; return d > -20 && d < (easy ? 150 : 230); })()), da = Math.atan2(Math.sin(O.a - P.a), Math.cos(O.a - P.a)) * (P.r + O.r) / 2;
        if (ahead(P.r) && Math.random() < (easy ? 0.4 : 0.9)) { tap(ahead(P.r + 34) && !ahead(P.r - 34) && P.r > 190 ? 'down' : 'up'); return out; } if (Math.abs(da) < 120 && Math.abs(P.r - O.r) < 58 && P.cd <= 0 && P.r >= O.r && Math.random() < (easy ? 0.2 : hard ? 0.9 : 0.6)) { tap('down'); return out; }
        if (P.r < 190 && P.cb > 1 && Math.random() < 0.4) { tap('up'); return out; } const g = st.ob.find(b => b.k === 'g' && !b.gone && Math.abs(b.r - P.r) < 90 && Math.abs(b.r - P.r) > 26); if (g && !P.item && P.r > 200 && Math.random() < 0.3) tap(g.r > P.r ? 'up' : 'down'); return out;
      }
      const look = easy ? 380 : hard ? 760 : 580, cost = l => {
        let c = Math.abs(l - P.lane) * 0.12; for (const b of st.ob) { if (b.gone || b.done[P.id] || b.lane !== l) continue; const d = b.x - P.x; if (d < -40 || d > look + 260) continue; if (S.miss[b.i] === undefined) S.miss[b.i] = Math.random() < (easy ? 0.3 : hard ? 0.02 : 0.1); if (S.miss[b.i]) continue; const near = 1 - Math.max(0, d) / (look + 300);
          if (b.k === 'g') c -= P.item ? 0 : 0.7 * near; else if (b.k === 'W' || b.k === 's') c += P.v > 300 ? -0.9 * near : 1.2 * near; else c += (P.horn > 0 ? 0 : b.k === 'f' && P.v > 370 ? 0.1 : 3) * near; }
        if (st.sea.ice) for (const [a, b] of st.sea.ice) if (P.x + 700 > a + LR.X0 && P.x < b + LR.X0 && st.cut[l] > P.x + 200) c -= easy ? 0.2 : 0.8; if (q.inc && q.inc.lane === l && P.lane === l && !easy) c += 2.4; const d = O.x - P.x; if (O.lane === l && l !== P.lane && Math.abs(d) < 200) c -= easy ? 0 : hard ? 0.9 : 0.45; if (O.lane === l && d > 150 && d < 420) c += 0.6; return c;
      };
      let best = P.lane, v = cost(P.lane); for (const l of [P.lane - 1, P.lane + 1]) if (l >= 0 && l < 3) { let c = cost(l); const l2 = l + (l - P.lane); if (l2 >= 0 && l2 < 3) c = Math.min(c, cost(l2) + 0.3 + Math.max(0, c - 1) * 0.6); if (c < v - 0.2) { v = c; best = l; } }
      if (best !== P.lane) tap(best < P.lane ? 'up' : 'down'); return out;
    },
  });
})();
