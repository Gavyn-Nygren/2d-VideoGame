/* Pip & Bo - Computer opponent brain for 37-4 Grand Joust (mode 'grandjoust', versus). */
'use strict';

(() => {
  /* 37-4 Grand Joust (MODES.grandjoust): the computer rides against the person, reading MODES.grandjoust.plan(st, id), which
     holds only what is on the screen (the gap, the next ring, the wind, the other rider's lance and shield; in the mist the
     shield is undefined until the two are near). Versus brains use the Opponent setting (info.skill).
     FAIRNESS: it sees the other one's lance and shield as they were a reaction time ago (Easy 0.45 s, Normal 0.3 s, Hard 0.23 s
       of the player's time: the slow motion before the hit helps both the same).
     RINGS: rides the point through them, wrong by up to 50 / 36 / 28 px (a ring forgives 24).
     LANCE: goes for the place the shield leaves open; Easy looks once, Normal and Hard keep looking.
     SHIELD: covers the place the other lance points at. Easy early or not at all, Normal somewhere in the last half second, Hard
       so late that the other lance has no time to change.
     A POOR PASS: now and then (50 / 36 / 20 % of the passes) it holds the lance where it pointed first and forgets its shield, as
       people do.
     SPEED: Easy canters, Normal gallops on half the passes, Hard on most of them, reining in when it is behind on a small target.
     PUSH: starts 0.5 / 0.35 / 0.25 s after the lances lock and taps about 2.7 / 4.2 / 5.2 times a second, stronger in one push than
       in the next (S.arm), so that nobody can say beforehand who gives way. */
  const R = (a, b) => a + Math.random() * (b - a);
  cpuBrain('grandjoust', {
    noIdleStop: true, // (a versus match: if the person walks away the computer still rides, and the match ends)
    reset(S) { S.key = null; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.r || info.frozen || info.intro || !G.match || G.match.phase !== 'live') return out;
      const M = MODES.grandjoust, Z = M.Z, pl = M.plan(st, p.id), sk = info.skill, easy = sk < 0.5, hard = sk > 0.9, lvl = easy ? 0 : hard ? 2 : 1, fwd = p.id ? 'left' : 'right', back = p.id ? 'right' : 'left';
      if (pl.phase === 'lock') {
        if (S.key) { S.key = null; S.tap = [0.5, 0.35, 0.25][lvl] * R(0.75, 1.3); S.arm = [2.7, 4.2, 5.2][lvl] * R(0.72, 1.28); }
        S.tap -= dt; if (S.tap <= 0) { out.act = 'tap'; S.tap = 1 / (S.arm * R(0.85, 1.18)); }
        return out;
      }
      if (pl.phase !== 'charge') { S.key = null; return out; }
      const key = st.round + ':' + pl.pass; if (S.key !== key) { S.key = key; S.seen = []; S.at = 0; S.tap = 0; S.arm = 4; S.goal = Math.random() < 0.5 ? Z.hi : Z.lo; S.err = 0; S.ringH = 0; S.speed = Math.random() < [0.2, 0.5, 0.7][lvl] ? 1 : Math.random() < 0.3 ? -1 : 0; S.guard = easy ? (Math.random() < 0.55 ? R(0.35, 0.8) : -1) : hard ? (Math.random() < 0.75 ? R(0.17, 0.38) : -1) : Math.random() < 0.68 ? R(0.16, 0.55) : -1; S.miss = R(-1, 1) * [22, 15, 9][lvl]; S.looks = easy ? 1 : 99; if (Math.random() < [0.5, 0.36, 0.2][lvl]) { S.looks = 0; S.guard = -1; } }
      // what it saw a moment ago
      S.at += dt / pl.slow; S.seen.push({ t: S.at, aim: pl.other.aim, sh: pl.other.sh }); const late = [0.45, 0.3, 0.23][lvl]; while (S.seen.length > 1 && S.seen[1].t <= S.at - late) S.seen.shift(); const see = S.seen[0].t <= S.at - late ? S.seen[0] : null;
      // the lance: the next ring first, then the open place
      let want = S.goal; if (pl.ring && pl.gap > 900) { if (S.ringH !== pl.ring.h) { S.ringH = pl.ring.h; S.err = R(-1, 1) * [50, 36, 28][lvl]; } want = pl.ring.h + S.err; } else {
        if (see && S.looks > 0 && (!easy || pl.gap < 1000)) { S.looks--; if (see.sh === null) S.goal = lvl ? Z.hi : S.goal; else if (see.sh !== undefined) S.goal = see.sh ? Z.lo : Z.hi; }
        want = S.goal + S.miss;
      }
      if (pl.gust && pl.gust.t < 0.3 && lvl) want -= pl.gust.dir * (hard ? 34 : 18); // leans into the wind
      const d = want - (pl.aim + pl.av * 0.07); if (d > 5) out.up = true; else if (d < -5) out.down = true;
      // the shield
      if (pl.shield && pl.cd <= 0 && see && S.guard > 0 && pl.tc < S.guard && pl.tc > 0.05) { const mine = see.aim >= Z.mid ? 1 : 0; if (mine !== pl.sh) out.act = 'tap'; S.guard = hard && pl.tc > 0.7 ? S.guard : -1; }
      // how fast
      if (S.speed > 0 && !(hard && pl.gap < 620 && Math.abs(d) > 26)) out[fwd] = true; else if (S.speed < 0 && pl.gap < 1500) out[back] = true;
      return out;
    },
  });
})();
