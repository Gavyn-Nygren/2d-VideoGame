/* Pip & Bo - Computer partner brain for 21-4 Paper Plane Race (mode 'paperplane'). Rebuilt with the level, Dec 2026. */
'use strict';

(() => {
  /* The computer is the other pilot and presses the same keys: the action (held) to pull the slingshot, up (jump) and down to
     tilt, a fresh action press to roll.
     It looks at a fan of lines ahead of its nose, `see` px far, asks MODES.paperplane.free() whether each is clear (where things
     will be when it gets there), and takes the best: clear first, then through the next ring, then low (skimming) or level.
     It re-plans every `react` seconds and holds a key until the nose is within `db` of that line.
     Rolls: into something soft it can't miss, into the other plane when it is right beside it, and the rest near the finish.
     Easy sees less far, reacts late, misses rings, lets go of everything now and then, and seldom throws in the gold.
     Gentle: how Easy flies unless it is behind, so that a small child who is slow or careless wins often too. */
  const SK = {
    easy: { see: 300, react: 0.34, db: 0.13, ring: 0.4, aim: 0.62, sd: 0.2, lapse: 0.24, late: 0.7, roll: 0.15, wob: 0.16, skim: 0 },
    gentle: { see: 220, react: 0.5, db: 0.18, ring: 0.1, aim: 0.34, sd: 0.16, lapse: 0.85, late: 1.1, roll: 0.03, wob: 0.28, skim: 0 },
    normal: { see: 430, react: 0.17, db: 0.07, ring: 0.75, aim: 0.85, sd: 0.1, lapse: 0.05, late: 0.35, roll: 0.5, wob: 0.06, skim: 0.5 },
    hard: { see: 560, react: 0.08, db: 0.04, ring: 1, aim: 0.95, sd: 0.03, lapse: 0, late: 0.18, roll: 1, wob: 0, skim: 1 },
  };
  const FAN = [0, -0.14, 0.14, -0.3, 0.3, -0.48, 0.48, -0.7, 0.7, -0.95, 0.95];
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 0.5;

  cpuBrain('paperplane', {
    noIdleStop: true, bubbleHidden: true,
    bubblePos(p) { const st = G.mst; if (!st || !st.pl) return null; const P = st.pl[p.id], x = Cam.sx(P.x), y = Cam.sy(P.y); return x < 0 || x > W ? null : { x, y: Math.max(130, y - 50) }; },
    reset(S) { S.pl = null; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst, m = G.match, M = MODES.paperplane; if (!st || !st.pl || !st.c || !m) return out;
      const sk = info.skill <= 0.4 ? (info.skill < 0.4 && m.wins[p.id] >= m.wins[1 - p.id] ? SK.gentle : SK.easy) : info.skill < 0.9 ? SK.normal : SK.hard, me = st.pl[p.id], op = st.pl[1 - p.id], c = st.c;
      if (S.pl !== st.pl) Object.assign(S, { pl: st.pl, at: sk.late * (0.7 + Math.random() * 0.6), rel: null, plan: 0, want: 0, lapse: 0, said: false, skip: {}, tap: false });
      if (info.frozen) { if (m.phase === 'end' && m.end && !S.said) { S.said = true; cpuSay(p, m.end.winner === p.id ? 'Wheee!' : 'Good race!'); } return out; }
      if (me.phase === 'hold') {
        if (st.rt < S.at) return out; if (S.rel === null) S.rel = clamp(sk.aim + gauss() * sk.sd, 0.25, 0.99) * PP.swing;
        out.act = me.charge < S.rel; return out;
      }
      if (me.phase !== 'fly') return out;
      if (S.lapse > 0) { S.lapse -= dt; return out; } if (sk.lapse && Math.random() < sk.lapse * dt) { S.lapse = 0.35 + Math.random() * 0.6; return out; }
      if ((S.plan -= dt) <= 0) {
        S.plan = sk.react * (0.8 + Math.random() * 0.4); const { x, y } = me, v = Math.max(240, me.vx);
        let ring = null; for (const g of c.rings) { if (g.got[p.id] || g.x < x + 40 || g.x - x > sk.see + 260) continue; if (S.skip[g.i] === undefined) S.skip[g.i] = Math.random() > sk.ring; if (S.skip[g.i]) continue; const s = Math.atan2(g.y - y, g.x - x); if (Math.abs(s) < 0.85) { ring = s; break; } }
        const up = Math.max(0, (330 - me.sp) / 130), base = ring !== null ? ring : y < 300 ? 0.2 : 0.04;
        let best = 1e9, a0 = 0, soft = false;
        for (const f of ring !== null ? [ring, ...FAN] : FAN) {
          let cost = Math.abs(f - base) * 1.5 + (f < 0 ? -f * up * 2.4 : 0), k2 = 0;
          for (let i = 1; i <= 8; i++) { const d = i / 8 * sk.see, X = x + d, bend = Math.min(1, d / 170), Y = y + Math.tan(me.ang * (1 - bend) * 0.6 + f * bend) * d * 0.98, k = M.free(c, X, Y, st.rt + d / v); if (k) { cost += (k === 2 ? 14 : 5) * (1.25 - i / 8); k2 = Math.max(k2, k === 2 ? 0 : 1); if (k === 2) break; } }
          if (sk.skim && !k2 && ring === null) { const Y = y + Math.tan(f) * 260, fl = M.floor(c, x + 260, Y, st.rt) - Y; cost += clamp((fl - 52) / 420, 0, 1) * 0.5 * sk.skim; }
          if (cost < best) { best = cost; a0 = f; soft = k2 === 1; }
        }
        // the plane sinks a little, warm air lifts it: aim the nose for that
        S.want = clamp(a0 - Math.atan2(PP.sink - me.lift + me.hv, Math.max(260, me.sp)) * 0.8 + gauss() * sk.wob, -0.98, 0.98); if (me.sp < 235) S.want = Math.max(S.want, 0.02);
        const dx = op.x - x, dy = op.y - y, left = c.len - x, can = me.rolls > 0 && me.rollT <= 0 && me.fly > 0.6;
        S.tap = can && ((soft && Math.random() < sk.roll && M.free(c, x + v * 0.2, y + me.vy * 0.2, st.rt + 0.2) === 1) || (op.phase === 'fly' && op.rollT <= 0 && op.imm <= 0 && Math.abs(dx) < 76 && Math.abs(dy) < 50 && Math.random() < sk.roll * 0.5) || (left < 1500 && left > 100 && Math.random() < 0.4 + sk.roll * 0.5) || (sk.roll < 0.3 && Math.random() < 0.02));
      }
      if (S.tap) { out.act = 'tap'; S.tap = false; }
      if (me.ang > S.want + sk.db) out.jump = true; else if (me.ang < S.want - sk.db) out.down = true;
      return out;
    },
  });
})();
