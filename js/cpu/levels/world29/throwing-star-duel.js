/* Pip & Bo - Computer opponent brain for 29-4 Throwing Star Duel (mode 'starduel'). */
'use strict';

(() => {
  /* 29-4 Throwing Star Duel (MODES.starduel): the computer duels like a person: it sees a star only a moment after it
     is thrown or batted back (Easy about 0.5 s, Normal 0.41 s, Hard 0.23 s), then makes up its mind once per star:
     deflect it (Hard mostly, Easy hardly ever), dodge it (duck under a high star, hop a low one), or blunder (stand
     there, or make the wrong move). It reads everything through MODES.starduel.plan(st, id), the same summary the
     prompts and panels use, and presses the same buttons a person would: ▼ to duck, ▲ to hop, the action to throw or
     swing. A deflect is a swing aimed at a moment inside the window, with some wobble: Hard's is small, Easy's often
     comes too early (a whiff).
     How to out-think it (on purpose, so Hard is beatable): two stars close together in different lanes muddle it, a
     quick duck-then-stand feint before a high throw makes it expect a low one, long rallies get harder for it too, and
     it can't swing while it is in the air or in the middle of its own throw. What does not help: always the same lane.
     After three stars in a row through one lane it knows what comes, so somebody who only hammers the button loses to it.
     Its own throws: it waits a beat between stars (Hard 1.2-2.3 s, Normal about 1.9-3.6 s, Easy 2.2-4.3 s), mixes high and
     low (Easy mostly high), sometimes follows a star with one in the other lane, throws low at a ducking foe and high
     at a hopping one, and looks where the middle lantern
     will be before throwing (Hard nearly always, Easy seldom). It shuffles along its half now and then. Against a foe
     who camps in a duck, Normal and Hard often send two low stars close together (the second lands as the hop ends).
     Skill: all its numbers are in ways() below. It parries 3 % (Easy), 17 % (Normal), 42 % (Hard) of the stars it reads
     right and blunders at 50 %, 41 %, 24 % of them, a little more while it leads in rounds. Counted in December 2026 with
     simulated people (tools/w29/people.js 29-4, styles lead = attentive, mixed = often distracted, good = skilled): on
     Easy the attentive one always wins and the distracted one more than half, on Normal about four in five and two in
     five, on Hard the skilled one wins one match in four. Count again after any change here.
     The five places (December 2026): in the bamboo it throws low while stalks stand in the way (a low star clears both
     lanes); on the lake it hops to the best free post before its own goes under (Easy leaves it late); it waits while the
     dragon is up; on the castle roof it keeps inside plan().bounds. Fire stars: when nothing is coming and its pouch is
     full it sometimes keeps the action held (Hard 30%, Normal 18%, Easy 5% of its throws), and it parries them less often.
     It never touches level state: it only reads st and plan(). Both sides run the same code, mirrored. */
  const lerp = (a, b, u) => a + (b - a) * u;
  // How well a duelist plays, in numbers. u: 0 Easy, about 0.35 Normal, 1 Hard; lead = by how many rounds it is ahead
  // (the one ahead gets a little careless, less so on Hard, so that a match isn't over before one has found one's feet).
  //   lag s until a star is noticed · blunder, parry shares of the stars · aim s by which a swing may come early · pace,
  //   spread s between its throws (at least, and up to so much more) · tricks 0..1 how often it plays the clever things
  const ways = (sk, lead = 0) => {
    const u = Math.pow(clamp((sk - 0.35) / 0.65, 0, 1), 1.7), L = Math.max(0, lead), slow = 1 + L * lerp(0.22, 0.05, u);
    return { lag: lerp(0.5, 0.23, u), blunder: lerp(0.5, 0.24, u) + L * lerp(0.08, 0.03, u), parry: lerp(0.03, 0.42, u), aim: lerp(0.2, 0.13, u), pace: lerp(2.2, 1.2, u) * slow, spread: lerp(2.1, 1.05, u) * slow, tricks: u };
  };
  cpuBrain('starduel', {
    ways,
    reset(S) { S.seen = {}; S.next = 1 + Math.random(); S.pend = null; S.goal = null; S.goalT = 0; S.foeDuck = -9; S.fire = 0; S.hopAt = 0; S.camp = 0; S.said = 0; S.round = 0; S.lane = -1; S.same = 0; },
    bubblePos(p) { return { x: cpuCx(p), y: p.y - 28 }; },   // the ninjas are drawn at twice the engine size
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst, M = MODES.starduel;
      if (!st || !st.pl || !M || !G.match) return out;
      const id = p.id, me = st.pl[id], foe = st.pl[1 - id], dir = id ? -1 : 1, D = M.test.SD;
      if (!S.seen) this.reset(S);
      if (S.round !== st.round || G.match.phase !== 'live') {
        // a new round (or a banner): forget the stars, wait a beat before the first throw
        S.round = st.round; S.seen = {}; S.pend = null; S.fire = 0; S.hopAt = 0.45 + Math.random() * 0.3; S.next = 0.5 + Math.random() * 0.9 + (1 - info.skill) * 0.8;
        if (G.match.phase === 'end' && st.res && st.res.winner === id) cpuSay(p, 'Good duel!', 1.6);
        if (G.match.phase !== 'live') return out;
      }
      if (st.res) return out;
      const W = info.ways || ways(info.skill, G.match.wins[id] - G.match.wins[1 - id]), u = W.tricks;   // (info.ways: a simulated person's own numbers, tools/w29/people.js)
      const pl = M.plan(st, id);
      if (foe.duck) S.foeDuck = G.time;
      S.camp = foe.duck ? (S.camp || 0) + dt : 0;                    // how long the foe has sat in a duck
      if (me.dizzy > 0) { S.pend = null; S.fire = 0; return out; }
      // notice the stars flying at me and decide, once per star (and again when it has been batted back)
      const coming = [];
      for (const s of st.stars) {
        if (s.dead || s.passed || s.dir !== -dir) continue;
        const key = s.id + ':' + s.bounces;
        let m = S.seen[key];
        if (!m) { m = S.seen[key] = { at: G.time, plan: null, done: false }; if (!s.bounces) { S.same = s.lane === S.lane ? S.same + 1 : 1; S.lane = s.lane; } }
        coming.push({ s, m, t: M.test.tti(s, me) });
      }
      coming.sort((a, b) => a.t - b.t);
      for (const c of coming) {
        if (c.m.plan || G.time - c.m.at < W.lag) continue;
        let blunder = (W.blunder + 0.035 * c.s.bounces) * (c.s.lane === S.lane ? Math.max(0.3, 1.15 - 0.17 * S.same) : 1); // (always the same lane: it soon knows)
        // muddled by a second star in the other lane close behind (or ahead of) this one
        if (coming.some(q => q !== c && q.s.lane !== c.s.lane && Math.abs(q.t - c.t) < 0.42)) blunder += lerp(0.3, 0.2, u);
        // fooled by a feint: the foe was ducking a moment before a fresh HIGH star
        if (c.s.lane === 0 && c.s.bounces === 0 && G.time - S.foeDuck < c.s.age + 0.3 && c.s.age < 0.6) blunder += lerp(0.32, 0.2, u);
        const parry = W.parry * (c.s.blaze ? 0.55 : 1), r = Math.random();
        if (r < blunder) c.m.plan = Math.random() < 0.5 ? 'none' : 'wrong';
        else if (r < blunder + (1 - blunder) * parry) { c.m.plan = 'parry'; c.m.aim = 0.035 + Math.random() * W.aim; }
        else c.m.plan = 'dodge';
        if (c.m.plan === 'parry' && cpuSolo() && Math.random() < 0.15) cpuSay(p, 'Hi-yah!', 0.9);
      }
      for (const key in S.seen) if (!coming.some(c => c.s.id + ':' + c.s.bounces === key)) delete S.seen[key];
      // act on the most urgent star I have made up my mind about
      const c = coming.find(q => q.m.plan && q.t < 0.6);
      if (c) {
        S.pend = null; S.fire = 0;
        const low = c.s.lane === 1, t = c.t, kind = c.m.plan;
        if (kind === 'dodge') {
          if (low) { if (t <= 0.2 && pl.grounded) out.jump = 'tap'; }
          else if (t <= 0.3) out.down = true;
        } else if (kind === 'wrong') {
          if (low) { if (t <= 0.3) out.down = true; }
          else if (t <= 0.2 && pl.grounded) out.jump = 'tap';
        } else if (kind === 'parry') {
          if (low && t <= 0.36) out.down = true;
          if (!c.m.done && t <= c.m.aim && pl.grounded && pl.canAct && me.duck === low) { out.act = 'tap'; if (!CPU.last[id].act) c.m.done = true; }
        }
        return out;
      }
      // the lake: off this post before it goes under, towards the higher free one (and not into a high star)
      if (pl.post && !pl.post.leap && pl.post.free.length && pl.post.sink > lerp(0.72, S.hopAt, u) && !(pl.star && pl.lane === 0 && pl.tti < 0.6)) {
        const row = st.posts[id], best = pl.post.free.slice().sort((a, b) => row[pl.post.n + a * (id ? -1 : 1)].sink - row[pl.post.n + b * (id ? -1 : 1)].sink)[0];
        if (!CPU.last[id].left && !CPU.last[id].right) { if (best < 0) out.left = true; else out.right = true; S.hopAt = 0.25 + Math.random() * 0.45; } S.pend = null; S.fire = 0; return out;
      }
      // a fire star: keep holding until it burns, stand or duck for the lane, let go
      if (S.fire) {
        if (me.pouch < D.blazeCost || (pl.star && pl.tti < 1)) { S.fire = 0; return out; }
        S.fireT += dt; out.down = S.fire === 2 && me.charge > 0.7; out.act = me.charge < 1 || S.fireT < 1.1; if (!out.act && (pl.blocked[S.fire - 1] && S.fireT < 3)) out.act = true; if (!out.act || S.fireT > 3.4) { S.fire = 0; S.next = 0.5 + Math.random(); } return out;
      }
      // my own throws
      S.next -= dt;
      if (S.pend) {
        const q = S.pend;
        q.t += dt;
        out.down = q.low;
        if (q.t > 0.07 && me.duck === q.low && pl.grounded) { if (pl.canThrow) { out.act = 'tap'; if (!CPU.last[id].act) { S.pend = null; S.next = W.pace + Math.random() * W.spread; if (S.combo) { S.combo = false; } else if (q.low && S.camp > 1 && Math.random() < 0.15 + 0.5 * u) { S.combo = true; S.next = 0.3; S.comboLow = true; } else if (Math.random() < 0.3 * u) { S.combo = true; S.next = 0.36; S.comboLow = !q.low; } } } }
        if (q.t > 0.8) S.pend = null;
        return out;
      }
      if (S.next <= 0 && pl.canThrow && pl.grounded && G.match.timeLeft > 0.4) {
        let low = Math.random() < lerp(0.25, 0.5, u) || (pl.cover[1] > 0 && Math.random() < 0.7);
        if (me.pouch >= 3 && !pl.star && !pl.blocked[0] && Math.random() < lerp(0.05, 0.3, u)) { S.fire = Math.random() < 0.5 ? 1 : 2; S.fireT = 0; out.act = true; return out; }
        if (S.combo) low = S.comboLow;
        else if (Math.random() < 0.25 + 0.6 * u) {
          // aim where the foe is weak: high at a hopper (a hop clears low stars), low at a ducker
          if (foe.duck) low = true; else if (foe.h > 4) low = false;
        }
        // mind the lantern (Hard nearly always looks, Easy seldom)
        if (Math.random() < lerp(0.2, 0.92, u)) {
          if (pl.blocked[low ? 1 : 0]) { if (!pl.blocked[low ? 0 : 1]) low = !low; else { S.next = 0.12; low = null; } }
        }
        if (low !== null) S.pend = { low, t: 0 };
      }
      // shuffle along my half now and then (never while ducking for a throw)
      S.goalT -= dt;
      if (S.goalT <= 0) {
        S.goalT = 1.5 + Math.random() * 3;
        const [lo, hi] = pl.bounds, span = hi - lo, r = Math.random();
        // the far third is safest; Hard likes the middle third, where its stars arrive sooner
        const back = id ? hi - span * r * 0.6 : lo + span * r * 0.6, mid = (lo + hi) / 2 + (Math.random() - 0.5) * span * 0.5;
        S.goal = Math.random() < 0.35 + 0.3 * u ? mid : back;
        if (Math.random() < 0.3) S.goal = null;
      }
      if (pl.post) return out;
      if (S.goal != null) S.goal = clamp(S.goal, pl.bounds[0] + 8, pl.bounds[1] - 8);
      if (S.goal != null && !S.pend) { const dx = S.goal - me.x; if (Math.abs(dx) > 10) { out.left = dx < 0; out.right = dx > 0; } }
      return out;
    },
  });
})();
