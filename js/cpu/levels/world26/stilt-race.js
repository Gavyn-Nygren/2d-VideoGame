/* Pip & Bo - Computer opponent brain for 26-4 Stilt Race (mode 'stiltrace').
   It asks srNeed() which heights fit through what is ahead, and stays as tall as that allows (tall is fast). A paper hoop
   that is on the way pulls the height towards it. It leans in for speed, leans the other way when it is about to topple, and
   swings the pole when the other one is near and about as tall.
   Easy looks less far, reacts late, overlooks things and often forgets to save itself; Hard hardly ever does.
   It reads the course and both racers. Never the other player's keys. */
'use strict';

(() => {
  const SK = { easy: { see: 430, k: 0.62, lag: 0.3, miss: 0.2, tall: 0.62, save: 0.3, whack: 0.35, hoop: 0.35, ease: 0.8 }, normal: { see: 550, k: 0.7, lag: 0.23, miss: 0.13, tall: 0.77, save: 0.6, whack: 0.7, hoop: 0.55, ease: 0.5 }, hard: { see: 820, k: 0.85, lag: 0.12, miss: 0.05, tall: 0.83, save: 0.78, whack: 1.3, hoop: 0.8, ease: 0.7 } }, skOf = s => (s <= 0.4 ? SK.easy : s < 0.9 ? SK.normal : SK.hard);
  cpuBrain('stiltrace', {
    think(S, p, o, dt, info) {
      const st = G.mst, out = {}, M = MODES.stiltrace.test; if (!st.R || st.over || !G.match || G.match.phase !== 'live') return out; const D = st.R[p.id], O = st.R[1 - p.id], c = st.c, sk = info.as || skOf(info.skill); // (a test can hand over numbers of its own)
      if (D.m !== 'run') return out;
      if (S.n !== st.n) { S.n = st.n; S.blind = new Set(); S.seen = new Set(); S.wait = 0; S.save = null; S.mood = 1; S.moodT = 0; }
      for (const t of c.T) if (!S.seen.has(t.id) && t.x < D.x + sk.see) { S.seen.add(t.id); if (Math.random() < (t.type === 'hoop' ? 1 - sk.hoop : sk.miss)) S.blind.add(t.id); }
      S.moodT -= dt; if (S.moodT <= 0) { S.moodT = 1 + Math.random() * 2; S.mood = 1 - Math.random() * (1 - sk.tall) * 1.2; }
      S.wait -= dt; if (S.wait <= 0) {
        S.wait = sk.lag * (0.6 + Math.random() * 0.8); const q = M.need(c, D, sk.see, sk.k, S.blind); let tall = D.max * sk.tall * S.mood * (1 - (1 - (sk.ease || 1)) * clamp((D.x - O.x - 800) / 500, 0, 1)); // (well ahead it takes its time)
        const rope = c.ropes.some(r => D.x > r[0] - 120 && D.x < r[1]); if (rope) tall = Math.min(tall, sk === SK.hard ? 190 : 170); if (st.w.on) tall = Math.min(tall, sk === SK.easy ? 230 : 110);
        if (q.hoop) tall = Math.max(M.SR.min, q.hoop.at); let h = Math.max(tall, q.lo); h = Math.min(h, Math.max(q.hi, q.lo > q.hi && q.lo - q.hi < 60 ? q.lo : 0)); S.h = h; S.tight = q.lo > q.hi + 30;
      }
      const band = 9 + D.h * 0.02; if (D.h < S.h - band) out.jump = true; else if (D.h > S.h + band) out.down = true;
      const a = Math.abs(D.a); if (a > 0.4) { if (S.save === null) S.save = Math.random() < sk.save; if (S.save) { out[D.a > 0 ? 'left' : 'right'] = true; if (D.h > 150 && !S.tight) out.down = true; } } else { S.save = null; if (!(S.tight && D.v > 170)) out.right = true; else out.left = true; if (D.a > 0.3 && c.ropes.length) out.right = false; }
      const dx = O.x - D.x, dy = O.y - D.y; if (D.cd <= 0 && O.m === 'run' && O.safe <= 0 && Math.abs(dx) < 170 && Math.abs(dy) < 74 && cpuChance(sk.whack, dt)) out.act = 'tap';
      return out;
    },
  });
})();
