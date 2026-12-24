/* Pip & Bo - Computer opponent brain for 32-4 Power Punch Showdown (mode 'punchout'). */
'use strict';

(() => {
  /* 32-4 Power Punch Showdown (MODES.punchout): the computer brawls on the rooftop, reading MODES.punchout.plan(st, id)
     (where the other hero is, its reach, the roof's ends, the power-up on the field).
     GETTING BACK: knocked past the end of the roof it steers back to the middle and double-jumps once it is falling
       (with flight it just holds jump). Every skill does this, but Easy waits a little longer before the second jump.
     FIGHTING, like a boxer and not like a reflex: it walks up to the other hero (jumping onto a ledge after them, walking off
       one to follow them down), and once they're in reach it punches after a reaction time. Then it may step back out of reach
       and take a breath before the next go (Easy nearly always and long, Normal every other time, Hard seldom), which is the
       moment for the person to come in. A step in one direction is kept up for a moment, so it never shuffles. Easy also
       swings at the air now and then. Normal and Hard wait out the moment after a hit when the other hero can't be hit (they
       flicker). It keeps away from the roof's ends unless it's chasing someone there.
     BLOCKING: when a punch is coming that would land it may hold ▼ (Easy 4%, Normal 20%, Hard 32% of punches; less on Easy and Normal while it leads).
     SOMEBODY WHO ONLY HAMMERS THE BUTTON (4 or more punches in 2 seconds, S.log): Normal and Hard see through that, block more and
       longer (SKILL.cover) and hit back while the other one is open after a blocked punch (B.open). Without it hammering won
       nearly every match, on Hard too.
     WHAT SWEEPS THROUGH: it ducks under the wrecking ball (plan.duck: Easy 55%, Normal 85%, Hard always) and gets down from
       the ledges when a low signal comes (plan.lane; Easy only half the time).
     POWER-UPS: it goes for a power-up that has landed when it is closer than the other hero (Hard also races for it
       from further away, Easy only notices half of them).
     Versus brains use the Opponent setting (info.skill). */
  const M = () => MODES.punchout;
  // how good it is: react = seconds before it punches, block = how often it guards, rest = [how often, how long] it steps back after
  // a punch, duck = how often it minds what sweeps through, orb = how often it goes for a power
  const SKILL = {
    easy: { react: 0.72, block: 0.04, cover: 0.1, rest: [0.95, 1.6], duck: 0.5, orb: 0.35, late: 0.3 },
    normal: { react: 0.31, block: 0.2, cover: 0.7, rest: [0.55, 0.7], duck: 0.8, orb: 0.75, late: 0.1 },
    hard: { react: 0.14, block: 0.32, cover: 0.8, rest: [0.2, 0.4], duck: 1, orb: 1, late: 0.05 },
  };
  const R = Math.random;
  cpuBrain('punchout', {
    reset(S) { Object.assign(S, { react: 0, blockT: 0, seen: -1, orbSeen: null, orbWant: false, hz: null, hzOk: false, wander: 0, wanderT: 3 + R() * 4, airT: 0, swingT: 2, dir: 0, keep: 0, rest: 0, side: 0, swung: -1, log: [], time: 0, blocked: 0, counter: false }); },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst;
      if (!st || !st.f || info.frozen) return out;
      const easy = info.skill < 0.5, hard = info.skill > 0.9, base = easy ? SKILL.easy : hard ? SKILL.hard : SKILL.normal;
      // (Easy and Normal take it a little easier while they lead, so that a slower player gets into the match, too)
      const won = G.match && G.match.wins || [0, 0], lead = hard ? 0 : clamp(won[p.id] - won[1 - p.id], 0, 2), sk = lead ? { ...base, react: base.react * (1 + 0.3 * lead), block: base.block / (1 + lead), rest: [Math.min(0.95, base.rest[0] + 0.15 * lead), base.rest[1] + 0.35 * lead] } : base;
      const pl = M().plan(st, p.id), A = pl.me, B = pl.them, PO = pl.PO, L = PO.L, Rr = PO.R;
      S.time += dt; while (S.log.length && S.log[0] < S.time - 2) S.log.shift();
      if (st.stat.swings[B.id] !== S.heard) { S.heard = st.stat.swings[B.id]; S.log.push(S.time); }
      const hammer = S.log.length >= 4;
      if (A.out || A.hurt > 0) { S.react = 0; S.dir = 0; S.keep = 0; return out; }
      const go = d => { if (d > 0) out.right = true; else if (d < 0) out.left = true; };
      // 1. off the end of the roof: back to the middle
      if ((A.x < L + 8 || A.x > Rr - 8) && !A.grounded) {
        go(A.x < W / 2 ? 1 : -1); S.dir = 0; S.keep = 0;
        if (A.pow === 'fly') out.jump = true;
        else { S.airT += dt; if (A.jumps > 0 && A.vy > (easy ? 120 : 0) && S.airT > sk.late) out.jump = 'tap'; }
        return out;
      }
      S.airT = 0;
      // what sweeps through the arena: decided once per sweep
      if (pl.hz !== S.hz) { S.hz = pl.hz; S.hzOk = R() < sk.duck; }
      if (pl.duck && S.hzOk && A.grounded) { out.down = true; return out; }
      const low = pl.lane && S.hzOk, ledge = pl.plats.find(k => Math.abs(k.y - A.y) < 3 && A.x >= k.x0 - 6 && A.x <= k.x1 + 6);
      if (low && A.grounded && A.y < PO.GY - 20) { if (!S.dir) S.dir = ledge ? (A.x - ledge.x0 < ledge.x1 - A.x ? -1 : 1) : A.x < W / 2 ? 1 : -1; go(S.dir); return out; }
      // 2. blocking a punch that's coming
      if (st.stat.blocks[A.id] !== S.blocked) { S.blocked = st.stat.blocks[A.id]; if (S.blockT > 0) { S.blockT = Math.min(S.blockT, 0.05); S.counter = hammer || hard; } }
      if (B.open <= 0) S.counter = false;
      if (S.blockT > 0) { S.blockT -= dt; if (A.grounded) { out.down = true; return out; } }
      if (pl.theyWind && A.grounded) {
        const n = st.stat.swings[B.id];
        if (S.seen !== n) { S.seen = n; if (R() < (hammer ? sk.cover : sk.block)) { S.blockT = 0.28; S.dir = 0; out.down = true; return out; } }
      }
      // 3. after a punch of its own: a step back and a breath, now and then
      const mine = st.stat.swings[A.id];
      if (S.swung < 0) S.swung = mine;
      if (mine !== S.swung && A.punch < 0) { S.swung = mine; if (R() < sk.rest[0]) S.rest = sk.rest[1] * (0.6 + R() * 0.8); }
      if (S.rest > 0) S.rest -= dt;
      // 4. where to go: a power-up, or the other hero
      const orb = pl.orb, lo = L + 30, hi = Rr - 30;
      if (orb !== S.orbSeen) { S.orbSeen = orb; S.orbWant = !!orb && R() < sk.orb; }
      const forOrb = orb && orb.landed && S.orbWant && (pl.orbMine || (hard && Math.abs(orb.x - A.x) < 260)) && !(low && orb.y < PO.GY - 40);
      let tx = A.x, near = 10, far = 26, wantY = B.y;
      if (forOrb) { tx = orb.x; wantY = orb.y + 16; near = 4; far = 8; }
      else if (B.out) near = far = 1e9;
      else {
        // (which side of them it stands on; it changes only when they have clearly passed each other)
        const s = Math.sign(A.x - B.x) || -B.face; if (!S.side || (s !== S.side && Math.abs(A.x - B.x) > 14)) S.side = s;
        const room = S.side > 0 ? hi - B.x : B.x - lo;                       // (with its back to the edge it doesn't step back: it stays in)
        tx = B.x + S.side * (S.rest > 0 && room > pl.reach + 60 ? pl.reach + 52 : pl.reach * 0.6);
        tx = clamp(tx, lo, hi);
      }
      if (low) wantY = PO.GY;
      S.wanderT -= dt;                                                        // (Easy wanders now and then)
      if (easy && S.wanderT <= 0) { S.wander = 0.8 + R(); S.wanderT = 5 + R() * 5; S.wx = clamp(A.x + (R() - 0.5) * 300, lo, hi); }
      if (S.wander > 0) { S.wander -= dt; tx = S.wx; }
      // up onto a ledge: get under its end and jump; down: walk off its nearer end
      const above = !low && wantY < A.y - 40 && (forOrb || S.rest <= 0), below = wantY > A.y + 40, d = tx - A.x;
      if (above && A.grounded && Math.abs(d) < 90) out.jump = 'tap';
      if (above && !A.grounded && A.vy > 0 && A.jumps > 0 && A.y > wantY - 10 && Math.abs(d) < 100) out.jump = 'tap';
      // one step at a time: it sets off when it is well off its spot, stops on it, and keeps a direction for a moment
      S.keep -= dt;
      let dir = S.dir;
      if (below && A.grounded && ledge && Math.abs(d) < 60) dir = S.dir || (A.x - ledge.x0 < ledge.x1 - A.x ? -1 : 1);
      else if (S.dir && (Math.abs(d) < near || Math.sign(d) === S.dir && Math.abs(d) < near + Math.abs(A.vx) * 0.04)) dir = 0;
      else if (S.keep <= 0) dir = Math.abs(d) > (S.dir ? near : far) ? Math.sign(d) : 0;
      if (dir !== S.dir) { S.dir = dir; S.keep = dir ? 0.22 : 0.14; }
      // 5. in reach: stand and fight (turning round takes one step, once its own punch is over)
      if (!forOrb && pl.inReach && S.rest <= 0) {
        const to = Math.sign(B.x - A.x) || A.face, snug = Math.abs(B.x - A.x) < pl.reach - 12;
        S.dir = snug ? 0 : to; S.keep = 0.1;
        if (!pl.facing) { if (A.punch < 0) { go(to); return out; } }
        else if (A.punch < 0 && (easy || B.safe < 0.1)) {
          S.react += dt; if (S.counter && S.react > 0.06) S.react = 9; S.aim = S.aim || sk.react * (0.7 + R() * 0.6);
          if (S.react >= S.aim) { out.act = 'tap'; S.react = 0; S.aim = 0; }
        }
      } else if (!pl.inReach) S.react = Math.max(0, S.react - dt);
      S.swingT -= dt;                                                         // (Easy swings at the air sometimes)
      if (easy && S.swingT <= 0) { S.swingT = 3 + R() * 4; if (A.punch < 0) out.act = 'tap'; }
      go(S.dir);
      return out;
    },
  });
})();
