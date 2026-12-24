/* Pip & Bo - Computer opponent brain for 31-4 Snail Race (mode 'snailrace'). */
'use strict';

(() => {
  /* 31-4 Snail Race (MODES.snailrace): both players read MODES.snailrace.plan(st, id): speed, the line, nerves, what stands
     on each of the 3 paths and how far off, how much of the next stretch goes downhill, the boot.
     SPEED: it taps toward a target under the line: Easy 64%, Normal 86%, Hard 90% of it, with a reaction lag (Easy 0.3 s,
       Normal 0.18 s, Hard 0.1 s). In a leaf boat it just paddles (Easy lazily).
     THE ROLL: at the top of a long downhill with a clear path Normal (mostly) and Hard (always) mash on purpose until the
       snail goes into its shell and rolls. Easy only does it by accident, when it gets excited and mashes a burst.
     A CLOSE RACE: far in front, Easy and Normal let the other snail catch up and leave the big rolls alone. Hard never waits.
     STEERING: it looks ahead (Easy 190 px, Normal 270, Hard 340) and scores the 3 paths: things to bump into cost, ramps,
       mushrooms and dew are worth a visit, the other snail's slime too. It decides once per thing whether it noticed it:
       Easy misses 40%, Normal 13%, Hard 7%. In the shell it steers a little later.
     THE BOOT: past the shadow if there is time, else it stops short.
     Versus brains use the Opponent setting (info.skill). */
  const M = () => MODES.snailrace;
  cpuBrain('snailrace', {
    noIdleStop: true, // (it races on when nobody drives the other snail: a round where both stand still would only end by the clock)
    reset(S) { S.tapT = 0; S.think = 0; S.want = 0; S.row = -1; S.burst = 0; S.burstT = 4 + Math.random() * 6; S.seen = {}; S.hill = false; S.idea = null; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst;
      if (!st || !st.pl || info.frozen) return out;
      const sk = info.skill, easy = sk < 0.5, hard = sk > 0.9, P = st.pl[p.id], O = st.pl[1 - p.id], look = easy ? 190 : hard ? 340 : 270, pl = M().plan(st, p.id, look);
      S.tapT -= dt; S.think -= dt; S.burstT -= dt;
      if (S.think <= 0) {
        S.think = (easy ? 0.3 : hard ? 0.1 : 0.18) * (0.7 + Math.random() * 0.6);
        // far in front it takes it easy: Easy from 40 px on (down to 40% of its speed), Normal from 200 px on (down to 82%). Hard never does
        const lead = P.x - O.x, ease = hard ? 0 : easy ? Math.min(0.6, Math.max(0, lead - 40) / 450) : Math.min(0.18, Math.max(0, lead - 200) / 1800);
        S.want = pl.line * (easy ? 0.64 : hard ? 0.895 : 0.86) * (1 - ease);
        const notice = q => { if (!q) return false; const id = q.q.i === undefined ? 'd' + Math.round(q.q.x) : q.q.i; if (S.seen[id] === undefined) S.seen[id] = Math.random() > (easy ? 0.4 : hard ? 0.07 : 0.13); return S.seen[id]; };
        const reach = look + P.v * 0.35, cost = r => {
          const a = pl.near[r], g = pl.good[r]; let c = Math.abs(r - P.row) * 14;
          if (a && a.d < reach && notice(a)) c += P.rolling && a.kind === 'pebble' ? 12 : 130 - a.d * 0.18;
          if (g && g.d < reach && (!a || a.d > g.d + 40) && !easy) c -= { ramp: 34, shroom: 40, dew: 26, leaf: P.leaf > 0 ? 0 : 12 }[g.kind] || 0;
          if (!easy && O.row === r && O.x - P.x > 60 && O.x - P.x < 420) c -= 16;
          return c;
        };
        const rows = [0, 1, 2].sort((a, b) => cost(a) - cost(b)); S.row = cost(rows[0]) < cost(P.row) - 6 ? rows[0] : P.row;
        // a long clear downhill: into the shell on purpose
        const clear = !pl.near[S.row] || pl.near[S.row].kind !== 'rock' || pl.near[S.row].d > 420, top = pl.hill >= 9 && pl.slope > 0.05 && clear && !pl.boot;
        if (top && S.idea === null) S.idea = hard ? true : easy ? false : Math.random() < (lead > 200 ? 0.15 : 0.6); if (pl.hill < 3) S.idea = null;
        S.hill = top && S.idea;
        if (easy && lead < 60 && S.burstT <= 0) { S.burst = 5 + Math.floor(Math.random() * 4); S.burstT = 5 + Math.random() * 5; }
        if (pl.boot && pl.boot.hit && !easy) { const b = pl.boot; if (b.d + 150 < pl.line * b.t) S.want = pl.line * 1.02; else if (b.d > 130) S.want = Math.max(0, (b.d - 170) / Math.max(0.2, b.t)); }
      }
      const last = CPU.last[p.id] || {};
      if (S.row >= 0 && S.row !== P.row && (P.hide <= 0 || P.rolling)) { if (S.row < P.row) out.up = !last.up; else out.down = !last.down; }
      if (P.hide > 0 || P.munch > 0 || S.tapT > 0 || P.air) return out;
      const gap = easy ? 0.24 : hard ? 0.12 : 0.14, tap = t => { out.act = 'tap'; S.tapT = t * (0.85 + Math.random() * 0.3); };
      if (P.boat) tap(easy ? 0.3 : hard ? 0.13 : 0.18);
      else if (S.hill) tap(hard ? 0.11 : 0.13); // (no faster than quick fingers)
      else if (S.burst > 0) { tap(0.1); S.burst--; }
      else if (P.v < S.want - 6 && P.nerve < 0.4) tap(gap);
      return out;
    },
  });
})();
