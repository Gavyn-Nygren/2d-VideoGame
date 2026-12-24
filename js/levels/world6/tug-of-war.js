/* Pip & Bo - Level 6-2 Tug of War (versus, best of 5). Rebuilt Dec 2026: five places, one a round, a crew behind each hero.

   A rope over a pit and a frog that jumps on a drum. Every pull press tugs the rope a little (mash); a press as the frog
   lands (BOOM) is a big heave, and Perfects in a row pull harder. The beat speeds up and its windows tighten through each
   round, and each round starts a bit faster. Every third Perfect in a row cracks a WHIP down the rope that sweeps the
   other one off their feet, unless they hold DOWN to dig their heels in as it arrives (heels in: hardly dragged, but no
   pulling, and only for a moment). Big drum: your next 3 BOOMs are yours. Jump = let go of the rope to grab a goodie;
   pull at your rope end = grab it again. Whoever's toes reach the pit loses the round and goes in, crew and all.
   Places (TUG.tw): fair (plain), orchard (goodies rain down), storm (the mud rises from the start), snow (pulls slide on),
   falls (the cliffs crumble, no goodies). Drawn by hand: the places in js/levels/world6/tug-art.js, the animals in yard-critters.js, the views in backyard-kit.js. */
'use strict';

const TUG = {
  half: 156, body: 14, floorY: 17 * T, mid: 24 * T,     // hands at mid + ro -/+ half (y floorY - 12); body centre `body` px behind
  mud0: 62, spreadAt: 14, spreadV: 3.6, mudMax: 159,   // mud half-width; it spreads from spreadAt s (px/s per side) until it reaches both
                                                       //   players' toes (lim 0 at about 41 s): even two mashers can't stall a round
  // THE BEAT (Gavyn, Nov 2026: the rhythm is the real strength, and it speeds up and tightens as the round goes on)
  // drum period P0 -> P1 over Pramp s of round time; every round starts roundStep s faster (never past P1); first BOOM 0.8 s after GO.
  // The windows follow the tempo: at P0 they are the "0" values, at P1 the "1" values (linear in the period in between).
  P0: 0.85, P1: 0.50, Pramp: 34, roundStep: 0.04, firstBeat: 0.8,
  winE0: 0.25, winL0: 0.20, perfect0: 0.075, good0: 0.16,   // heave window [beat - winE, beat + winL]; grade half-widths (slow beat)
  winE1: 0.16, winL1: 0.13, perfect1: 0.045, good1: 0.10,   //   ... and at the fastest beat
  hP: 14, hG: 7.5, hW: 1,                             // heave px: Perfect, Good, Too early / Late (= a tug: mashing into the beat isn't punished)
  streakStep: 2, streakMax: 8,                        // Perfects in a row: each one after the first pulls streakStep px more (up to +streakMax)
  // MASH (orchestrator override: mashing is a real force): every press tugs `tug` px. Hand over hand: a press sooner than
  // tugCap after your last one pulls (dt / tugCap) ^ tugGamma of that, so 9 presses/s pull ~35 % more than 5/s (not 80 %).
  // mashMin: the mash ceiling: presses closer together than mashMin pull pro rata, so pull per second stops growing past
  // 1 / mashMin = 10 presses/s (a turbo button or two-finger drumming gains nothing over a fast thumb).
  // postTug: presses after your heave in the same window tug too.
  // DIG IN (the last stand, within digGap px of your mud): tugs pull x digTug with a linear share min(1, dt / digCap),
  // so the dug-in pull plateaus at tug x 2 / 0.25 = 8 px/s from 4 presses/s up: a kid's 4.5 presses/s pulls as hard
  // as an adult's 10 or a turbo button (outside a last stand a fast thumb still pulls more, up to the 10/s ceiling).
  // digBase: the multiplier zone is the base digGap for both players (Big boots' wider zone gives only the Good heaves),
  // so two equal mashers don't see-saw on the boots when the mud closes in. digMash false: a dug-in early/late press in
  // the window counts Good unless it is part of a fast mash (closer than digMashGap to your last press: > ~6 presses/s).
  // (digLinear false, digTugHelp > 0 and digBase false were measured too and rejected: turbo mashers / a Big-boots see-saw.)
  // (Nov 2026 rebalance: tug 3.5 -> 1.5, so a fast mash is ~11 px/s and a Perfect on every BOOM is ~30-60 px/s:
  // (Dec 2026: every pull about a third less, so rounds last 20-40 s.) all Perfects beats any amount of mashing, and mashing still helps between beats)
  // the nearer the win, the heavier the rope: a pull counts 1 - leadMul x (how far ahead you are, 0..1)
  leadMul: 0.55,
  tug: 1.0, tugCap: 0.2, tugGamma: 0.5, mashMin: 0.1, postTug: true,
  digTug: 2.0, digCap: 0.25, digLinear: true, digBase: true, digTugHelp: 0, digMash: true, digMashGap: 0.17,
  tau: 0.10, freeMul: 0.75,                            // rope speed decay (a pull of D px moves the rope ~D px); pulls on a rope nobody holds
  crateFirst: 5, crateEvery: 7, crateGap: 1.5,         // goodies: first at 5 s, then every 7 s (never sooner than 1.5 s after the last one is gone)
  crateY0: 17 * T - 330, crateVy: 120, crateR: 12, swayA: 28, swayW: 2.2, crateBias: 45, crateFloat: 3,
  spinMul: 1.6, spinT: 5, tickleT: 3.5, drumN: 3, drumMul: 2,   // Big drum: the next drumN BOOMs are yours (see heave / press)
  digGap: 40, digActive: 3, helpMax: 2, helpDig: 25,   // Dig in: gap < digGap + helpDig * help; auto-heave needs a press in the last digActive s
  grabR: 26, mudRun: 0.55, slipT: 0.2, comeback: 10, earlyGap: 2,
  // WHIP: every whipEvery Perfects in a row also send a wave down the rope: whipT s later it lifts the other one off their
  // feet (whipTrip s without a pull) and drags them whipD px, unless they dig their heels in (hold down) as it arrives.
  // DIG YOUR HEELS IN: hold down. Pulls on you count braceMul, a whip bounces off, but you can't pull. grit runs out in
  // gritT s and comes back in gritBack s.
  whipEvery: 3, whipT: 0.62, whipTrip: 0.8, whipD: 20, braceMul: 0.35, gritT: 2.2, gritBack: 5,
  // five places, one a round, each with a rule of its own (sudden death: the falls again)
  twists: ['fair', 'orchard', 'storm', 'snow', 'falls'],
  tw: {
    fair: {},
    orchard: { crateFirst: 3, crateEvery: 3.4 },                          // apples and goodies rain down
    storm: { mud0: 84, spreadAt: 6, spreadV: 2.6 },                        // the rain floods the mud from the start
    snow: { tau: 0.34, braceMul: 0.6, crateFirst: 7, crateEvery: 8 },      // on ice every pull slides on, and heels hold less
    falls: { mud0: 74, spreadAt: 7, step: 8.5, stepT: 3.1, crateFirst: 999 }, // the cliffs crumble in lumps; no goodies
    sudden: { mud0: 118, spreadAt: 5, step: 8.5, stepT: 2.4, crateFirst: 999 },
  },
};
const TUG_IN = { fair: ' into the mud!', orchard: ' into the duck pond!', storm: ' into the mud!', snow: ' into the ice hole!', falls: ' over the edge!' };
const TUG_TYPES = ['spinach', 'feather', 'drum'];
const TUG_CARDS = {
  fair: ['The Village Fair', 'Pull when the frog lands on the drum'], orchard: ['The Apple Orchard', 'Jump off the rope for goodies'], storm: ['The Storm Farm', 'The rain is filling the mud'],
  snow: ['The Frozen Lake', 'On ice every pull slides on'], falls: ['The Great Falls', 'The cliffs are crumbling'], sudden: ['The Great Falls', 'One good heave wins it'],
};
const tugPlace = st => (st.twist === 'sudden' ? 'falls' : st.twist);
// who pulls behind whom, nearest first
const TUG_CREW = [['bear', 'bunny', 'duck'], ['pig', 'cat', 'sheep']];
const tugLim = st => TUG.half + TUG.body - PW / 2 - st.mud;                       // |ro| at which the loser's toes touch the mud
const tugHand = (st, k) => TUG.mid + st.ro + (k === 0 ? -TUG.half : TUG.half);    // hand x
const tugBodyX = (st, k) => tugHand(st, k) + (k === 0 ? -TUG.body : TUG.body);    // body centre x while holding
const tugGap = (st, k) => tugLim(st) - (k === 0 ? st.ro : -st.ro);               // px left before k's toes are in the mud
const tugPer = (K, t) => K.P0 + (K.P1 - K.P0) * Math.min(1, t / K.Pramp);   // (K.P0 is this round's start: TUG.P0 - roundStep x round)
// the beat at time tb: its windows from how fast the drum is going (u 0 at TUG.P0, 1 at TUG.P1)
function tugWin(K, b) {
  const u = clamp((TUG.P0 - tugPer(K, b.next)) / (TUG.P0 - TUG.P1), 0, 1), L = (a, c) => a + (c - a) * u;
  b.wE = L(K.winE0, K.winE1); b.wL = L(K.winL0, K.winL1); b.wP = L(K.perfect0, K.perfect1); b.wG = L(K.good0, K.good1); b.u = u;
}
// the let-go hint with the player's real keys: push toward the middle and jump (the anti-slip guard ignores a plain jump mid-mash)
function tugLetGoKeys(k) {
  const how = actKey(k), dir = k === 0 ? '▶' : '◀';
  return (how === 'pad' ? dir + ' + ' + glyph('a') : how === 'touch' ? dir + ' + ▲' : k === 0 ? 'D + W' : '← + ↑') + ' to let go!';
}
// a floating text pop; slot: a pop with the same slot replaces the old one (one grade pop per player at a time)
function tugPop(st, x, y, str, col, size, life, slot) {
  if (slot) st.pops = st.pops.filter(q => q.slot !== slot);
  st.pops.push({ x, y, str, col, size, t: 0, life, slot, rise: 30 });
}

MODES.tug = {
  rand: Math.random,
  K: TUG,
  testTwist: null, testHelp: null,
  setup(st) {
    st.stats = { perfect: [0, 0], whips: [0, 0], blocks: [0, 0], tugs: [0, 0], goodies: [0, 0], streak: [0, 0], heaves: [0, 0], close: null };
  },
  resetRound(n, info) {
    const st = G.mst;
    st.twist = this.testTwist || (info.suddenDeath ? 'sudden' : TUG.twists[(n - 1) % TUG.twists.length]); this.enter(st);
    G.level.def.scenes = null;   // (step() turns on the painting of the next place once the round is under way, so the start stays smooth)
    const K = st.K = Object.assign({}, TUG, TUG.tw[st.twist] || {});
    K.P0 = Math.max(TUG.P1 + 0.1, TUG.P0 - TUG.roundStep * (Math.min(n, 6) - 1));   // every round's beat starts a bit faster
    st.help = this.testHelp ? this.testHelp.slice() : [0, 1].map(k => clamp(info.wins[1 - k] - info.wins[k], 0, K.helpMax));
    st.t = 0; st.ro = 0; st.rv = 0; st.mud = K.mud0; st.spreading = false;
    st.beat = { next: K.firstBeat, id: 0, drum: -1, half: -1, hitT: 9 };
    tugWin(K, st.beat); st.faster = Math.floor(st.beat.u * 3);
    st.hitFx = [null, null]; st.denyPop = [-1, -1];                      // the beat track: the last graded press per player
    st.hold = [true, true]; st.used = [-1, -1]; st.last = [-9, -9]; st.anyPress = [-99, -99]; st.earlyT = [-99, -99];
    st.run = [0, 0]; st.spin = [0, 0]; st.tickle = [0, 0]; st.tickleBuzz = [0, 0]; st.drum = [0, 0];
    st.crate = null; st.crateNext = K.crateFirst; st.lastType = null;
    st.lumps = []; st.pops = []; st.leadT = [0, 0]; st.minGap = [999, 999]; st.lastBig = null;
    st.dugPop = [false, false]; st.dust = [0, 0]; st.splash = null; st.end = null; G.slow = 1; st.muddy = -1;
    st.whip = null; st.trip = [0, 0]; st.brace = [false, false]; st.grit = [1, 1]; st.spent = [false, false]; st.held = [0, 0];
    st.crew = [0, 1].map(k => TUG_CREW[k].map((kind, i) => ({ kind, i, k, mode: 'pull', t: 0, x: 0, y: 0, vx: 0, vy: 0, a: 0, mud: 0 })));
    st.slipAt = [-99, -99]; st.slipHint = [false, false]; st.reachAt = [-99, -99];   // the let-go hint and the out-of-reach feedback
    // cosmetic timers (never read by the rules)
    st.fx = { mitt: [9, 9], twang: 9, swing: 0, swingV: 0, feather: null, hee: [0, 0], cheer: [0, 0], pull: [0, 0], blink: 2, blinkT: 0, idleT: 0, reach: [9, 9] };
    for (const k of [0, 1]) this.snap(k);
  },
  snap(k) {
    const st = G.mst, p = G.players[k];
    p.x = tugBodyX(st, k) - p.w / 2; p.vx = 0; p.face = k === 0 ? 1 : -1;
  },
  // the other player has Big drum beats left (and holds the rope): this BOOM is theirs, k gets no heave on it
  denied(k) { const st = G.mst; return st.drum[1 - k] > 0 && st.hold[1 - k] && st.drum[k] <= 0; },
  digging(k) { const st = G.mst, K = st.K; return st.hold[k] && tugGap(st, k) < K.digGap + K.helpDig * st.help[k]; },
  // ---- before the players move: the beat, presses, let go / re-grab ----
  pre(dt) {
    const st = G.mst, K = st.K, b = st.beat;
    st.t += dt;
    this.age(dt);
    while (st.t > b.next + b.wL) {
      for (const k of [0, 1]) {
        if (st.used[k] === b.id) continue;
        // Dig in: a holder close to their mud who let this beat go by heaves Good by itself (if they pressed pull lately)
        if (st.tickle[k] <= 0 && st.trip[k] <= 0 && !st.brace[k] && !this.denied(k) && this.digging(k) && st.t - st.anyPress[k] < K.digActive) this.heave(k, 'G', false, true);
        else if (!this.denied(k) && !st.brace[k]) st.run[k] = 0;                           // a BOOM let go by ends the Perfect streak
      }
      for (const k of [0, 1]) if (st.drum[k] > 0 && st.hold[k]) st.drum[k]--;   // each BOOM held through uses one Big drum beat
      b.next += tugPer(K, b.next); b.id++; tugWin(K, b);
      const fz = Math.floor(b.u * 3);
      if (fz > st.faster) { st.faster = fz; tugPop(st, clamp(TUG.mid, Cam.view().x + 70, Cam.view().x + Cam.view().w - 70), Math.max(240, Cam.view().y + Cam.view().h * 0.33), 'Faster!', C.gold, 18, 1.1, 'faster'); Sfx.play('tugFaster'); }
    }
    if (st.t >= b.next && b.drum !== b.id) { b.drum = b.id; b.hitT = 0; Sfx.play('tugDrum'); }
    const per = tugPer(K, b.next);
    if (st.t >= b.next - per / 2 && st.t < b.next - b.wE && b.half !== b.id) { b.half = b.id; Sfx.play('tugTock'); }
    this.whipStep(st, K, dt);
    for (const p of G.players) {
      const k = p.id;
      // heels in: hold down on the rope
      const want = st.hold[k] && p.input.down && st.tickle[k] <= 0 && st.trip[k] <= 0 && !st.spent[k], was = st.brace[k]; st.brace[k] = want && st.grit[k] > 0;
      st.grit[k] = clamp(st.grit[k] + (st.brace[k] ? -dt / K.gritT : dt / K.gritBack), 0, 1); if (st.grit[k] <= 0) st.spent[k] = true; else if (st.grit[k] > 0.4) st.spent[k] = false;
      if (st.brace[k] && !was) { Sfx.play('tugDig', k); FX.dust(p.x + p.w / 2, TUG.floorY, k ? 1 : -1, 5); }
      st.trip[k] = Math.max(0, st.trip[k] - dt);
      if (st.hold[k]) st.spin[k] = Math.max(0, st.spin[k] - dt);          // spinach only wears off while you hold the rope
      if (st.tickle[k] > 0) {
        st.tickle[k] = Math.max(0, st.tickle[k] - dt);
        st.tickleBuzz[k] -= dt;
        if (st.tickleBuzz[k] <= 0 && st.tickle[k] > 0.3) { st.tickleBuzz[k] = 0.6; rumble(k, 0, 0.4, 300); }
        if (!st.hold[k]) { p.pendingJump = false; p.jumpBuf = 0; p.input.left = p.input.right = p.input.jump = false; }   // giggling on the spot
      }
      if (st.hold[k] && p.pendingJump) {
        const toMid = k === 0 ? p.input.right : p.input.left;
        const slip = (st.t - st.anyPress[k] < K.slipT || p.input.act) && !toMid;     // a thumb rolling off pull onto jump
        if (st.tickle[k] > 0 || st.trip[k] > 0 || slip) {
          p.pendingJump = false; p.jumpBuf = 0;
          // the guard ate a 2nd jump within 1.5 s: they really want off, so say how (once per round, their real keys)
          if (slip && st.tickle[k] <= 0) {
            if (st.t - st.slipAt[k] < 1.5 && !st.slipHint[k]) { st.slipHint[k] = true; tugPop(st, p.x + p.w / 2, p.y - 42, tugLetGoKeys(k), C.paper, 14, 1.6, 'h' + k); }
            st.slipAt[k] = st.t;
          }
        }
        else { st.hold[k] = false; Sfx.play('tugLetGo', k); }               // jump = let go (the engine does the hop)
      }
      if (p.pendingAct) {
        p.pendingAct = false;                                              // consumed on every live tick (C1)
        if (st.tickle[k] > 0 || !p.alive || st.trip[k] > 0 || st.brace[k]) { /* giggling, off their feet or heels in: nothing */ }
        else if (st.hold[k]) this.press(k);
        else if (Math.abs(p.x + p.w / 2 - tugBodyX(st, k)) <= K.grabR && p.y + p.h >= TUG.floorY - 40) {
          st.hold[k] = true; Sfx.play('tugGrab', k); rumble(k, 0.1, 0.3, 50);
          puff(tugHand(st, k), TUG.floorY - 12, 4, 'rgba(255,255,255,0.85)');
        } else if (st.t - st.reachAt[k] >= 0.5) {                          // out of reach: the rope end pulses, an arrow points to it (C1)
          st.reachAt[k] = st.t; st.fx.reach[k] = 0; Sfx.play('tugReach', k);
        }
        st.anyPress[k] = st.t;
      }
      if (st.hold[k]) p.vx = 0;
      else if (st.twist !== 'falls' && st.twist !== 'sudden' && p.grounded && Math.abs(p.x + p.w / 2 - TUG.mid) < st.mud) p.vx = clamp(p.vx, -PHYS.maxRun * K.mudRun, PHYS.maxRun * K.mudRun);
    }
  },
  // a pull press while holding: the first press in a beat's window is the heave, every other press is a tug
  press(k) {
    const st = G.mst, K = st.K, b = st.beat, t = st.t;
    const since = t - st.last[k];
    // hand over hand: a press sooner than tugCap after the last one pulls less (tugGamma > 0) or not at all (tugGamma 0);
    // below mashMin it pulls pro rata (the mash ceiling: no gain past 10 presses/s)
    const shareOf = d => K.tugGamma > 0 ? Math.pow(Math.min(1, d / K.tugCap), K.tugGamma) : d >= K.tugCap ? 1 : 0;
    const share = since >= K.mashMin ? shareOf(since) : shareOf(K.mashMin) * Math.max(0, since) / K.mashMin;
    if (t >= b.next - b.wE && st.used[k] !== b.id && this.denied(k)) {
      // the other one's Big drum BOOM: no heave for k on it, the press is a plain tug (below)
      st.used[k] = b.id; st.hitFx[k] = { g: 'X', t: st.t, id: b.id };
      if (st.denyPop[k] !== b.id) { st.denyPop[k] = b.id; const p = G.players[k]; tugPop(st, p.x + p.w / 2, p.y - 12, 'Their drum!', '#ff9b9b', 14, 0.7, 'g' + k); }
    } else if (t >= b.next - b.wE && st.used[k] !== b.id) {
      st.used[k] = b.id; st.last[k] = t;
      const d = t - b.next, ad = Math.abs(d);
      let g = ad <= b.wP ? 'P' : ad <= b.wG ? 'G' : d < 0 ? 'E' : 'L', drum = false, dug = false;
      // dug in: a press in the window counts at least Good (not a press in the middle of a fast mash, unless digMash)
      if ((g === 'E' || g === 'L') && this.digging(k) && (K.digMash || since >= K.digMashGap)) { g = 'G'; dug = true; }
      if (st.drum[k] > 0) { g = 'P'; drum = true; }                      // Big drum: any press in the window is a double Perfect
      st.hitFx[k] = { g: drum ? 'D' : g, t: st.t, id: b.id, d };
      this.heave(k, g, drum, dug, (g === 'E' || g === 'L') && K.tugGamma > 0 ? share : 1);
      return;
    }
    if (t >= b.next - b.wE && !K.postTug) return;                        // (postTug off: the hands are busy until the window ends)
    if (share <= 0) return;
    st.last[k] = t;
    // dug in (base zone): x digTug on a linear share, so the pull plateaus at 4 presses/s (never less than a plain tug)
    const digMul = K.digTug + K.digTugHelp * st.help[k], dugT = K.digBase ? st.hold[k] && tugGap(st, k) < K.digGap : this.digging(k);
    const sh = dugT && K.digLinear ? Math.max(share, digMul * Math.min(1, Math.max(0, since) / K.digCap)) : dugT ? share * digMul : share;
    const D = K.tug * sh * (st.spin[k] > 0 ? K.spinMul : 1);
    this.pull(k, D);
    st.stats.tugs[k]++; st.fx.pull[k] = Math.max(st.fx.pull[k], 0.45);
    st.fx.mitt[k] = 0;
    Sfx.play('tugTug', k);
    rumble(k, 0, 0.15, 25);
    puff(tugHand(st, k), TUG.floorY - 12, 2, 'rgba(255,255,255,0.8)');
  },
  // a heave: g = 'P' Perfect, 'G' Good, 'E' Too early, 'L' Late; gold = a Good that Dig in gave (auto-heave or an early press)
  heave(k, g, drum, gold, share = 1) {
    const st = G.mst, K = st.K, p = G.players[k], o = G.players[1 - k];
    if (g === 'P') { st.stats.perfect[k]++; st.run[k]++; st.stats.streak[k] = Math.max(st.stats.streak[k], st.run[k]); } else if (!gold) st.run[k] = 0;
    const bonus = g === 'P' ? Math.min(K.streakMax, K.streakStep * (st.run[k] - 1)) : 0;   // Perfects in a row pull harder
    const D = (g === 'P' ? K.hP + bonus : g === 'G' ? K.hG : K.hW * share) * (st.spin[k] > 0 ? K.spinMul : 1) * (drum ? K.drumMul : 1);
    this.pull(k, D);
    st.stats.heaves[k]++; st.fx.pull[k] = g === 'P' ? 1 : g === 'G' ? 0.7 : 0.35;
    if (g === 'P' && st.run[k] % K.whipEvery === 0 && st.hold[1 - k] && !st.whip) this.whipGo(st, k);
    if (D >= 20) st.lastBig = { k, t: st.t, why: drum ? 'drum' : st.spin[k] > 0 ? 'spin' : 'heave' };
    const hx = tugHand(st, k), hy = TUG.floorY - 12, px = p.x + p.w / 2, wy = p.y - 56; // (wy: above the button over the head)
    st.fx.mitt[k] = 0; st.fx.twang = 0; st.fx.swingV += (k === 0 ? -1 : 1) * Math.min(6, D * 0.25);
    if (drum) {
      tugPop(st, px, wy, 'BIG DRUM!', '#ff6b6b', 20, 0.8, 'g' + k);
      Sfx.play('tugBigDrum', k); burst(px, p.y - 36, '#ff6b6b', 8);
      if (!reduceMotion) G.shake = Math.max(G.shake, 0.12);
    } else if (g === 'P') {
      tugPop(st, px, wy, st.run[k] > 1 ? 'Perfect x' + st.run[k] + '!' : 'Perfect!', PCOL[k], 18, 0.7, 'g' + k); Sfx.play('tugPerfect', k);
    } else if (g === 'G') {
      tugPop(st, px, wy, 'Good!', gold ? C.gold : '#ffffff', 14, 0.7, 'g' + k); Sfx.play('tugGood', k);
    } else if (st.t - st.earlyT[k] >= K.earlyGap) {                       // no scolding of mashers: at most one pop + buzz per 2 s
      st.earlyT[k] = st.t;
      tugPop(st, px, wy, g === 'E' ? 'Too early!' : 'Late!', '#c9c3df', 14, 0.7, 'g' + k); Sfx.play('tugEarly', k);
    } else Sfx.play('tugTug', k);
    if (g === 'P') { rumble(k, 0.25, 0.5, 70); burst(hx, hy, PCOL[k], 6); p.sx = 0.92; p.sy = 1.08; st.fx.cheer[k] = Math.max(st.fx.cheer[k], 0.45); }
    else if (g === 'G') rumble(k, 0.1, 0.35, 50);
    else rumble(k, 0, 0.15, 25);
    if (D >= 10) { rumble(o.id, 0.3, 0.2, 60); if (st.hold[o.id]) { o.sx = 1.1; o.sy = 0.92; } }
  },
  pull(k, D) { const st = G.mst; D *= 1 - st.K.leadMul * clamp((k ? st.ro : -st.ro) / Math.max(30, tugLim(st)), 0, 1); if (st.brace[1 - k]) { st.held[1 - k] += D * (1 - st.K.braceMul); D *= st.K.braceMul; } st.rv += (k === 0 ? -1 : 1) * D * (st.hold[1 - k] ? 1 : st.K.freeMul) / st.K.tau; },
  // a whip: the wave runs along the rope from one pair of hands to the other
  whipGo(st, k) { st.whip = { k, t: 0 }; st.stats.whips[k]++; tugPop(st, G.players[k].x + 11, G.players[k].y - 96, 'WHIP!', '#ffe08a', 24, 0.9, 'w' + k); Sfx.play('tugWhip', k); rumble(1 - k, 0.1, 0.3, 200); Cam.punch(0.03); },
  whipStep(st, K, dt) {
    const w = st.whip; if (!w) return; w.t += dt; if (w.t < K.whipT) return; st.whip = null; const o = 1 - w.k, q = G.players[o], x = q.x + 11, d = o ? 1 : -1; if (!st.hold[o]) return;
    if (st.brace[o]) { st.stats.blocks[o]++; st.grit[o] = Math.min(1, st.grit[o] + 0.35); tugPop(st, x, q.y - 26, 'Held!', PCOL[o], 22, 0.9, 'g' + o); Sfx.play('tugHeld', o); FX.hit(tugHand(st, o), TUG.floorY - 13, { k: 0.5, col: '#fff3c0' }); FX.dust(x, TUG.floorY, d, 10); return; }
    st.trip[o] = K.whipTrip; st.run[o] = 0; const was = st.hold[o]; st.rv += (w.k === 0 ? -1 : 1) * K.whipD / K.tau; st.lastBig = { k: w.k, t: st.t, why: 'whip' }; void was;
    tugPop(st, x, q.y - 26, 'Whoops!', '#ffffff', 20, 0.8, 'g' + o); Sfx.play('tugWhoosh', o); FX.hit(x, TUG.floorY - 8, { k: 0.8, col: '#ffe08a' }); FX.dust(x, TUG.floorY, 0, 12); hitStop(0.05); Cam.kick(w.k ? 10 : -10, 0); rumble(o, 0.6, 0.6, 220);
  },
  // ---- after the players moved: rope, mud, crates, the loss check ----
  step(dt) {
    if (!Painters.on && !G.level.def.scenes && G.mst.t > 2) G.level.def.scenes = TUG.twists.map(q => 'tug' + q);
    const st = G.mst, K = st.K;
    st.ro += st.rv * dt; st.rv *= Math.exp(-dt / K.tau);
    if (st.t > K.spreadAt) {
      if (!st.spreading) { st.spreading = true; Sfx.play('tugSpread'); if (!K.step) for (const s of [-1, 1]) FX.word('Rising!', TUG.mid + s * (st.mud + 24), TUG.floorY + 34, '#ffe08a', 15); }
      if (K.step) { // the cliff edges break off lump by lump
        const m = Math.min(K.mudMax, K.mud0 + (1 + Math.floor((st.t - K.spreadAt) / K.stepT)) * K.step); if (m > st.mud) { for (const s of [-1, 1]) { const x = TUG.mid + s * (m - 4); FX.shards(x, TUG.floorY + 14, 16, ['#8a4d5e', '#c9776a', '#5f3450'], 200); FX.dust(x, TUG.floorY + 4, 0, 8, 'rgba(230,170,140,0.8)'); st.lumps.push({ x: TUG.mid + s * (m - K.step / 2), y: 0, v: 0, a: 0, r: s * 1.3, w: K.step + 6 }); } st.mud = m; Sfx.play('tugCrumble'); fxShake(0.16); }
      } else st.mud = Math.min(K.mudMax, K.mud0 + (st.t - K.spreadAt) * K.spreadV);
    }
    for (const p of G.players) {                                           // holders ride the rope; free players keep to their half
      const k = p.id;
      if (st.hold[k]) this.snap(k);
      else if (tugPlace(st) === 'falls') { const e = st.mud + 4; if (k === 0) p.x = clamp(p.x, TUG.mid - 420, TUG.mid - e - p.w); else p.x = clamp(p.x, TUG.mid + e, TUG.mid + 420); }
      else if (Math.abs(p.x + 11 - TUG.mid) > 420) p.x = clamp(p.x, TUG.mid - 431, TUG.mid + 409);
      else if (k === 0 && p.x + p.w > TUG.mid - 2) { p.x = TUG.mid - 2 - p.w; p.vx = Math.min(0, p.vx); }
      else if (k === 1 && p.x < TUG.mid + 2) { p.x = TUG.mid + 2; p.vx = Math.max(0, p.vx); }
    }
    this.crates(dt);
    if (st.ro < -2) st.leadT[0] += dt; else if (st.ro > 2) st.leadT[1] += dt;
    for (const k of [0, 1]) {
      if (tugLim(st) >= 30) st.minGap[k] = Math.min(st.minGap[k], tugGap(st, k));   // the squeeze (mud closing on both) is no comeback
      if (this.digging(k)) {
        const p = G.players[k];
        if (!st.dugPop[k] && st.trip[k] <= 0) {                                               // first Dig in of the round: a gold pop (C9)
          st.dugPop[k] = true;
          tugPop(st, p.x + p.w / 2, p.y - 88, 'Hold on!', C.gold, 18, 0.9, 'd' + k);
          Sfx.play('tugDig', k); rumble(k, 0.2, 0.4, 80);
        }
        st.dust[k] -= dt;
        if (st.dust[k] <= 0) { st.dust[k] = 0.15; puff(p.x + p.w / 2 + (k === 0 ? -8 : 8), TUG.floorY - 2, 2, C.gold); }
      }
    }
    const lim = tugLim(st);                                                // (when the mud has closed in, lim is 0: any lead decides)
    if (st.ro >= lim && st.ro > 0.25) this.end(0); else if (st.ro <= -lim && st.ro < -0.25) this.end(1);
  },
  crates(dt) {
    const st = G.mst, K = st.K, ps = G.players;
    let c = st.crate;
    if (!c && st.t >= st.crateNext) {
      const lead = clamp(st.ro / Math.max(1, tugLim(st)), -1, 1);          // > 0: Bo is ahead, so the crate leans to Pip's side
      const xc = TUG.mid - K.crateBias * lead, r = MODES.tug.rand(), ph = MODES.tug.rand() * Math.PI * 2;
      const type = K.only ? K.only : st.lastType ? TUG_TYPES.filter(x => x !== st.lastType)[Math.floor(r * 2)] : TUG_TYPES[Math.floor(r * 3)];
      c = st.crate = { xc, x: xc, y: K.crateY0, ph, t: 0, landed: false, lt: 0, type, born: st.t, sway: K.swayA, inMud: false };
      st.lastType = type;
      st.crateNext = st.t + K.crateEvery;
      Sfx.play('tugCrate');
    }
    if (!c) return;
    c.t += dt;
    if (!c.landed) {
      c.y += K.crateVy * dt;
      c.x = c.xc + c.sway * Math.sin(K.swayW * c.t + c.ph);
      if (c.y + K.crateR >= TUG.floorY) {
        c.y = TUG.floorY - K.crateR; c.landed = true; c.lt = 0; c.inMud = Math.abs(c.x - TUG.mid) < st.mud;
        if (c.inMud) { Sfx.play('tugPlop'); puff(c.x, TUG.floorY - 2, 6, 'rgba(122,79,42,0.9)'); } else Sfx.play('land');
      }
    } else {
      c.lt += dt;
      if (c.lt > K.crateFloat) {
        puff(c.x, c.y, 6, c.inMud ? 'rgba(122,79,42,0.85)' : 'rgba(255,255,255,0.85)');
        st.crate = null; st.crateNext = Math.max(st.crateNext, st.t + K.crateGap); return;
      }
    }
    const R = K.crateR, got = ps.filter(p => p.alive && rectHit(p, c.x - R, c.y - R, 2 * R, 2 * R));
    if (!got.length) return;
    let p = got[0];
    if (got.length === 2) { const g0 = tugGap(st, 0), g1 = tugGap(st, 1); p = g0 < g1 ? ps[0] : g1 < g0 ? ps[1] : ps[MODES.tug.rand() < 0.5 ? 0 : 1]; }
    this.collect(p, c);
    st.crate = null; st.crateNext = Math.max(st.crateNext, st.t + K.crateGap);
  },
  collect(p, c) {
    const st = G.mst, K = st.K, k = p.id, px = p.x + p.w / 2;
    st.stats.goodies[k]++;
    burst(c.x, c.y, '#ffffff', 10);
    Sfx.play('tugGet', k); rumble(k, 0.2, 0.5, 90);
    st.fx.cheer[k] = Math.max(st.fx.cheer[k], 0.8);
    if (c.type === 'spinach') { st.spin[k] = K.spinT; tugPop(st, px, p.y - 44, 'Spinach!', '#7be37b', 18, 1.0, 'i' + k); Sfx.play('tugSpinach', k); }
    else if (c.type === 'drum') { st.drum[k] = K.drumN; tugPop(st, px, p.y - 44, 'Big drum! Next 3 BOOMs are yours!', '#ff6b6b', 16, 1.4, 'i' + k); }
    else {
      const q = G.players[1 - k];
      st.tickle[q.id] = K.tickleT; st.tickleBuzz[q.id] = 0.6;
      st.fx.feather = { from: k, x0: c.x, y0: c.y, t: 0 };
      tugPop(st, q.x + q.w / 2, q.y - 44, 'Tickle!', '#ffffff', 18, 1.0, 'i' + q.id);
      Sfx.play('tugTickle', q.id); rumble(q.id, 0, 0.4, 300);
    }
  },
  // a round is decided: loser's toes are in the mud (or the bell)
  end(loser, reason) {
    const st = G.mst, w = 1 - loser, ln = NAMES[loser];
    let why = 'Pulled ' + ln + TUG_IN[tugPlace(st)];                          // later lines override earlier ones; they name the
    if (st.spin[w] > 0) why = 'Spinach power!';                           //   loser, so the results' list "R2 Bo ..." reads right
    if (!st.hold[loser]) why = ln + '’s rope got away!';
    if (st.tickle[loser] > 0) why = 'Tickled ' + ln + TUG_IN[tugPlace(st)];
    if (st.lastBig && st.lastBig.k === w && st.lastBig.why === 'drum' && st.t - st.lastBig.t < 0.5) why = 'A big drum heave!'; if (st.lastBig && st.lastBig.k === w && st.lastBig.why === 'whip' && st.t - st.lastBig.t < 0.8) why = 'Whipped ' + ln + ' off their feet!';
    if (st.minGap[w] <= st.K.comeback) why = 'What a comeback!';
    if (reason) why = reason;
    if (!matchRoundEnd(w, why)) return false;
    const gap = st.minGap[w];
    if (!st.stats.close || gap < st.stats.close.gap) st.stats.close = { k: w, gap: Math.max(1, Math.round(gap)) };   // (">= 1 px": "won 0 px" reads like a bug)
    this.endFx(loser);
    return true;
  },
  // cosmetic timers and pops, aged per tick (live and frozen), never per frame
  age(dt) {
    const st = G.mst, f = st.fx;
    st.pops = st.pops.filter(q => (q.t += dt) < q.life);
    st.beat.hitT += dt;
    for (const q of st.lumps) { q.v += 900 * dt; q.y += q.v * dt; q.a += q.r * dt; } st.lumps = st.lumps.filter(q => q.y < 240);
    f.pull[0] = Math.max(0, f.pull[0] - dt * 3.2); f.pull[1] = Math.max(0, f.pull[1] - dt * 3.2);
    f.twang += dt; f.mitt[0] += dt; f.mitt[1] += dt; f.reach[0] += dt; f.reach[1] += dt;
    f.swingV += (-f.swing * 60 - f.swingV * 5) * dt; f.swing += f.swingV * dt;   // the ribbon swings back
    f.cheer[0] = Math.max(0, f.cheer[0] - dt); f.cheer[1] = Math.max(0, f.cheer[1] - dt);
    f.idleT += dt; f.blinkT -= dt;
    if (f.blinkT <= -0.14) f.blinkT = 1.6 + ((f.idleT * 7.3) % 1.7);
    if (f.feather) f.feather.t += dt;
    for (const k of [0, 1]) {
      if (st.tickle[k] > 0 && G.match.phase === 'live') {
        f.hee[k] -= dt;
        if (f.hee[k] <= 0) {
          f.hee[k] = 0.28;
          const p = G.players[k];
          const hh = hash(Math.floor(st.t * 120), k + 3);                  // cosmetic: hashed, never the seeded rand
          st.pops.push({ x: p.x + p.w / 2 + ((hh % 1000) / 1000 - 0.5) * 22, y: p.y - 4, str: (hh >> 10) & 1 ? 'hee' : 'hi', col: '#ffffff', size: 11, t: 0, life: 0.5, rise: 22 });
        }
      }
    }
  },
  timeUp() {
    const st = G.mst, ro = st.ro;
    if (Math.abs(ro) < 2) { this.endFx(-1); return { winner: -1, reason: 'Dead even!' }; }
    const w = ro < 0 ? 0 : 1;
    this.end(1 - w, 'Pulled further at the bell!');                        // the yank and splash, then the framework's call is a no-op
    return { winner: w, reason: 'Pulled further at the bell!' };
  },
  tiebreak() {
    const l = G.mst.leadT;
    if (Math.abs(l[0] - l[1]) < 0.1) return -1;
    return { winner: l[0] > l[1] ? 0 : 1, reason: 'Led for longer!' };
  },
  stats() {
    const s = G.mst.stats, out = [{ label: 'Perfect heaves', values: s.perfect.slice() }, { label: 'Tugs', values: s.tugs.slice() }, { label: 'Whips', values: s.whips.slice() }];
    if (s.blocks[0] + s.blocks[1] > 0) out.push({ label: 'Whips held', values: s.blocks.slice() });
    if (s.goodies[0] + s.goodies[1] > 0) out.push({ label: 'Goodies', values: s.goodies.slice() });
    if (s.streak[0] + s.streak[1] > 0) out.push({ label: 'Best streak', values: s.streak.slice() });
    // one line: a sweep gets the easing tip (a parent who only heaves on the BOOM lets a kid win), else the closest call
    const wn = G.match ? G.match.wins : [0, 0], sweep = Math.min(wn[0], wn[1]) === 0 && Math.max(wn[0], wn[1]) >= 3;
    const sw = wn[0] > wn[1] ? 0 : 1, solo = typeof cpuSolo === 'function' && cpuSolo();
    // (1-player mode: no easing tip for the computer; a person who swept it gets a cheer instead)
    if (sweep && solo) out.push(cpuOn(sw) ? 'Too tough? Try the computer on Easy!' : 'Clean sweep, ' + NAMES[sw] + '!');
    else if (sweep) out.push(NAMES[sw] + ', go easy: just mash, skip the BOOMs!');
    else if (s.close && s.close.gap <= 60) out.push('Closest call: ' + NAMES[s.close.k] + ' won ' + s.close.gap + ' px from the edge');
    return out;
  },

  // ---------- places
  enter(st) {
    const place = tugPlace(st), g = G.level.grid; C.sceneKey = ''; st.place = place;
    for (let y = 17; y < g.length; y++) for (let x = 0; x < g[0].length; x++) g[y][x] = '%';   // (the pit of the round before is closed again)
    if (!st.floor) st.floor = Movers.add({ kind: 'pit', x: 0, y: 0, w: 10, h: 10, off: true }); st.floor.off = true;
    G.players.forEach(p => { p.onMover = null; p.hands = null; p.tilt = 0; p.mood = null; });
    Lumen.look(TUGart.look[place]); if (G.introT > 0 || place !== st.shown) Sfx.play('room'); st.shown = place;
  },
  // the loser and their whole team go in: the floor of the pit opens
  openPit(st) {
    const F = TUG.floorY, g = G.level.grid, x0 = Math.ceil((TUG.mid - st.mud - 8) / T), x1 = Math.floor((TUG.mid + st.mud + 8) / T), deep = st.place === 'falls'; for (let y = 17; y < (deep ? 22 : 18); y++) for (let x = x0; x < x1; x++) g[y][x] = '.';
    st.floor.off = false; Movers.to(st.floor, x0 * T, deep ? 22 * T - 6 : F + 15); st.floor.w = (x1 - x0) * T;
  },
  endFx(loser) {
    const st = G.mst; st.end = { loser, t: 0 }; st.whip = null; st.brace = [false, false]; st.hold = [false, false];
    if (st.crate) { puff(st.crate.x, st.crate.y, 6, 'rgba(255,255,255,0.85)'); st.crate = null; } st.fx.feather = null;
    if (loser < 0) { for (const p of G.players) knock(p, (p.id === 0 ? -1 : 1) * 90, -160, 0, 0.3); return; }
    const p = G.players[loser], dir = loser === 0 ? 1 : -1, reach = Math.abs(TUG.mid - (p.x + 11)); this.openPit(st);
    knock(p, dir * clamp(reach * 1.5, 150, 330), -430, 1.2, 0.9); knock(G.players[1 - loser], -dir * 90, -160, 0, 0.3); FX.word(loser ? 'Waaah!' : 'Aaaah!', p.x + 11, p.y - 30, PCOL[loser], 22);
    st.crew[loser].forEach((q, i) => { q.mode = 'wait'; q.t = 0.22 + i * 0.2; }); st.crew[1 - loser].forEach(q => { q.mode = 'win'; q.t = 0; });
    st.splash = { k: loser, done: false }; st.fx.cheer[1 - loser] = 2.8; st.fx.cheer[loser] = 0; Sfx.play('tugWhoosh', loser); G.slow = 0.55; st.pops = []; const deep = st.place === 'falls'; Cam.show(TUG.mid - 320 - dir * 30, TUG.floorY - (deep ? 170 : 250), 640, 360, 2.3);
  },
  // one more body in the mud, the pond, the hole or the river
  splashAt(st, x, big) {
    const y = st.floor.y - 4, cols = { fair: '#7a5230', storm: '#5f4630', orchard: '#a9bfae', snow: '#cfe2ee', falls: '#f0d8cc' }[st.place]; FX.splash(x, y, big ? 2 : 1.2, cols); FX.ring(x, y, big ? 70 : 44, cols, 5); if (big) { FX.splash(x, y, 1.6, '#ffffff'); FX.word('SPLASH!', x, y + 16, '#fff1c9', 30); fxShake(0.35); Cam.kick(0, 10); }
    Sfx.play(st.place === 'fair' || st.place === 'storm' ? 'tugSplash' : 'tugWet');
  },
  idle(dt) {
    const st = G.mst; if (!st.beat) return; this.age(dt);
    const m = G.match; if (m && (m.phase === 'ready' || m.phase === 'count')) st.beat.hitT = 9;   // the drum is silent before GO
    if (st.splash && !st.splash.done) {
      const p = G.players[st.splash.k]; if (p.alive && p.grounded) {
        st.splash.done = true; G.slow = 1; if (p.onMover === st.floor) { st.muddy = p.id; this.splashAt(st, p.x + 11, true); rumble(p.id, 1, 0.8, 450); p.vx = 0; } else rumble(p.id, 0.5, 0.4, 200);
      }
    }
    if (st.end) { st.end.t += dt; if (st.end.t > 1.3) G.slow = 1; const w = G.players[1 - st.end.loser]; if (w && st.end.t > 0.8 && w.grounded && st.end.loser >= 0 && Math.floor(st.end.t * 2) !== Math.floor((st.end.t - dt) * 2)) { w.vy = -260; w.grounded = false; } }
    for (const team of st.crew) for (const q of team) {
      q.t -= dt; if (q.mode === 'wait' && q.t <= 0) { const d = q.k ? -1 : 1; q.x = this.crewX(st, q); q.y = TUG.floorY; q.mode = 'fly'; const to = TUG.mid + (q.i - 1) * 34 - d * 12, T0 = 0.72; q.vx = (to - q.x) / T0; q.vy = -520; q.a = 0; Sfx.play('tugWhoosh', q.k); }
      if (q.mode === 'fly') { q.vy += 1500 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += (q.k ? -1 : 1) * 7 * dt; if (q.y > st.floor.y && q.vy > 0) { q.mode = 'in'; q.t = 0; q.y = st.floor.y; q.mud = 0.75; q.a = 0; this.splashAt(st, q.x, false); } }
      if (q.mode === 'win' || q.mode === 'in') q.t += 2 * dt;
    }
  },
  crewX(st, q) { const d = q.k ? 1 : -1; return tugBodyX(st, q.k) + d * (46 + q.i * 45); },
  // the rope's line: what it does at x
  ropeY(st, x) {
    const a = tugHand(st, 0), b = tugHand(st, 1), hy = TUG.floorY - 13, u = clamp((x - a) / (b - a), 0, 1); let y = hy + Math.sin(u * 3.1416) * ((st.hold[0] && st.hold[1] ? 5 : 12) - (st.fx.twang < 0.1 ? 3 : 0)) + (st.fx.twang < 0.35 ? Math.sin(u * 9.42) * Math.sin(st.fx.twang * 60) * 4 * (1 - st.fx.twang / 0.35) : 0);
    if (st.whip) { const w = st.whip, v = w.t / st.K.whipT, px = w.k ? b + (a - b) * v : a + (b - a) * v; y -= Math.exp(-Math.pow((x - px) / 24, 2)) * 40 * Math.min(1, w.t * 8); }
    return y;
  },

  // ---------------------------------------------------------------- drawing ----
  backdrop() { const st = G.mst; Backdrop.draw('tug' + ((st && st.place) || 'fair')); return true; },
  // every place, the crews and the crowd in all their moods, the crates (for the painters in the background: YP.show)
  showAll() {
    const st = G.mst, w = st.place, fx = Object.assign({}, st.fx), crews = st.crew.map(c => c.map(q => Object.assign({}, q))), pose = (mode, o = {}) => { st.crew.forEach((c, k) => c.forEach((q, i) => Object.assign(q, crews[k][i], { mode, y: TUG.floorY, x: TUG.mid }))); Object.assign(st, { brace: [false, false], trip: [0, 0], whip: null, hold: [true, true] }, o); this.draw(); };
    const all = ['fair', 'orchard', 'storm', 'snow', 'falls']; for (const p of [w, ...all.filter(q => q !== w)]) { st.place = p; this.backdrop(); this.draw(); this.drawTop(); st.fx.cheer = [1, 1]; pose('win'); st.fx.cheer = [0, 0]; pose('pull'); } st.place = w;
    pose('fly'); pose('in'); pose('pull', { trip: [0.5, 0.5] }); pose('pull', { brace: [true, true], hold: [false, false] }); st.fx.pull = [1, 1]; pose('pull'); this.drawTop();
    for (const type of ['spinach', 'drum', 'feather']) { this.drawCrate(st, { type, x: TUG.mid, y: 300, t: 1, landed: false }); this.drawCrate(st, { type, x: TUG.mid, y: 300, t: 1, landed: true, lt: 1 }); } this.drawFeather(TUG.mid, 300, 0, 1); st.drum = [1, 1]; this.drawTop(); this.track(st, true);
    for (const kind of Object.keys(YARD.KIND)) for (const side of [0, 1]) for (const mood of ['happy', 'joy', 'scared']) YC.fan(kind, side, mood);
    st.drum = [0, 0]; st.fx = fx; st.crew = crews; Object.assign(st, { brace: [false, false], trip: [0, 0], whip: null, hold: [true, true] });
  },
  draw() {
    const st = G.mst; if (!st.beat) return; YP.show(st, () => this.showAll()); const F = TUG.floorY, m = st.mud, place = st.place, X = TUG.mid, V = Cam.view(), deep = place === 'falls', t = reduceMotion ? 0 : G.clock;
    const stand = wall => { for (const q of TUGart.props(place)) if (!!q.wall === wall && (Quill.scouting || X + q.x + q.b[2] > V.x - 10 && X + q.x + q.b[0] < V.x + V.w + 10)) YP.pic(q.k, q.b, q.f, X + q.x, F + q.y); };
    YP.live(() => { stand(false); this.crowd(st, V, t); stand(true); Lumen.mark(); if (deep) this.gorge(m, t); });
    // the ground, open where the pit is
    if (deep) {
      for (const s of [-1, 1]) { ctx.save(); ctx.beginPath(); ctx.rect(s < 0 ? X - 760 : X + m, F - 60, 760 - m, 330); ctx.clip(); TUGart.land(place).draw(); ctx.restore(); }
      YP.live(() => { this.edges(m); for (const q of st.lumps) YP.put(YP.sp('tuglump', [-18, -20, 18, 24], c => TUGart.lump(c)), q.x, F + 12 + q.y, q.a); });
    } else TUGart.land(place).draw();
    YP.live(() => {
      if (!deep) TUGart.pit(place, X, F, m, t, false); this.drummer(st);
      // floats with the teams' pennants ride on the edge of the pit
      if (!deep) for (const k of [0, 1]) { const s = k ? 1 : -1, x = X + s * (m - 5), y = F + 1 + Math.sin(t * 1.7 + k * 2) * 1.3; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.3 + k) * 0.05 + s * 0.06); blitSprite(YP.sp('tugfloat' + k, [-14, -52, 14, 9], c => TUGart.float(c, k)), 0, 0); this.pennant(k, s, t); ctx.restore(); }
      // the teams, the rope over their arms, and one paw over the rope
      for (const team of st.crew) for (const q of team.slice().reverse()) this.pal(st, q, 'back'); this.rope(st); for (const team of st.crew) for (const q of team.slice().reverse()) this.pal(st, q, 'front');
      const c = st.crate; if (c && !c.landed) { const f = clamp((c.y - st.K.crateY0) / (F - st.K.crateY0), 0, 1); YP.shadow(c.x, F, 8 + 12 * f, 0.1 + 0.25 * f); }
    });
    this.poses(st);
  },
  // the drop between the cliffs: wet rock, a fall behind, the river far below
  gorge(m, t) {
    const F = TUG.floorY, X = TUG.mid, w = m + 14, K = TUGart.WATER; ctx.save(); ctx.beginPath(); ctx.rect(X - w, F - 8, 2 * w, 250); ctx.clip();
    for (const s of [-1, 1]) YP.put(YP.sp('tuggorge', [0, -10, 190, 242], c => { YP.crag(c, YP.box(-20, -12, 230, 270), [-20, -12, 230, 270], { col: '#6a4656', col2: '#533a50', deep: '#241a34', stone: '#a57a7c' }, { B: 54, W: 34, seed: 12, w: 0.01, tuft: false, lichen: false, shade: 0.3 }); const g = c.createLinearGradient(0, 0, 0, 240); g.addColorStop(0, 'rgba(36,20,44,0.25)'); g.addColorStop(1, 'rgba(30,18,46,0.75)'); c.fillStyle = g; c.fillRect(-2, -12, 196, 260); }), X, F, 0, s, 1);
    QWater.fall(X, F - 1, F + 156, Math.min(w * 1.7, 216), t, K); ctx.restore();
  },
  pennant(k, s, t) { const w = 1 + 0.12 * Math.sin(t * 5 + k * 2), sk = Math.sin(t * 4 + k) * 0.1; ctx.save(); ctx.translate(s * 1.6, -41); ctx.transform(s * w, sk, 0, 1, 0, 0); blitSprite(YP.sp('tugpen' + k, [-2, -4, 30, 20], c => { const T3 = YC.TEAM[k ? 'b' : 'a']; YP.form(c, [[0, -1], [12, 3, 26, 5], [14, 9, 0, 15]], T3[1], { w: 1.4, seed: 4, size: [3, 10] }); Quill.lines(c, [[6, 2, 8, 6, 6, 11], [13, 4, 14.6, 6.6, 13, 9]], 0.9, rgbaOf(YP.ink, 0.5), { smooth: true }); Quill.lines(c, [[1, 1, 12, 4.6, 22, 5.6]], 1, rgbaOf(T3[2], 0.9), { smooth: true }); }), 0, 0); ctx.restore(); },
  // how the two heroes stand: leaning back on the rope, heels in, swept off their feet
  poses(st) {
    for (const p of G.players) {
      const k = p.id, d = k ? 1 : -1, f = st.fx; p.hands = null; p.tilt = 0; p.mood = null; p.sx = Math.max(1.24, p.sx); p.sy = Math.max(1.24, p.sy); if (!p.alive) continue;
      if (st.hold[k] && G.match.phase !== 'end') {
        const e = f.pull[k], br = st.brace[k], tr = st.trip[k] > 0, y = -13 + (br ? 3 : 0); p.face = -d; p.tilt = tr ? d * -0.85 : d * (br ? 0.52 : 0.2 + 0.32 * e); const cs = Math.cos(-p.tilt), sn = Math.sin(-p.tilt), H2 = (x, yy) => [x * cs - yy * sn, x * sn + yy * cs + 3];
        p.hands = [H2(-d * (17 + 3 * (1 - e)), y - 1), H2(-d * (24 - 4 * e), y)]; if (d > 0) p.hands.reverse(); p.mood = st.tickle[k] > 0 ? 'happy' : tr ? 'wow' : e > 0.4 || br || this.digging(k) ? 'fierce' : 'happy'; p.gaze = null;
      } else if (st.muddy === k) p.mood = 'sad'; else if (st.end && st.end.loser === k) p.mood = 'scared'; else if (st.end && st.end.loser === 1 - k) p.mood = 'happy';
    }
  },
  SIZE: { bear: 1.24, bunny: 0.98, duck: 0.84, pig: 1.12, cat: 0.96, sheep: 1.06 },
  pal(st, q, only) {
    const F = TUG.floorY, d = q.k ? 1 : -1, e = Math.max(0, st.fx.pull[q.k] - q.i * 0.06), hold = q.mode === 'pull' || q.mode === 'wait', x = hold ? this.crewX(st, q) : q.mode === 'win' ? (q.wx = q.wx || this.crewX(st, q)) : q.x, sc = this.SIZE[q.kind], w = st.whip && (st.whip.k !== q.k) ? 1 : 0; if (only === 'front' && !hold) return;
    const brace = st.brace[q.k], tr = st.trip[q.k] > 0, hop = q.mode === 'win' ? Math.abs(Math.sin(q.t * 4 + q.i)) * 13 : tr ? 9 * Math.sin(Math.min(1, st.trip[q.k] / 0.8) * 3.14) : 0, y = (hold || q.mode === 'win' ? F : q.y) - hop; if (only === 'back' && q.mode !== 'fly' && q.mode !== 'in') YP.shadow(x, F, 16 * sc, 0.34);
    ctx.save(); ctx.translate(x, y); ctx.scale(-d * sc, sc); if (q.mode === 'fly') { ctx.translate(0, -15); ctx.rotate(-d * q.a * -1); ctx.translate(0, 15); }
    const wob = Math.sin(G.clock * 7 + q.i * 2) * 0.03, lean = hold ? (tr ? 0.5 : -(brace ? 0.5 : 0.16 + 0.3 * e) + wob) : 0, ry = (this.ropeY(st, x) - y) / sc, cs = Math.cos(-lean), sn = Math.sin(-lean), H2 = (a, b) => [a * cs - b * sn, a * sn + b * cs];
    YC.critter(ctx, q.kind, { only: hold ? only : 0, scarf: q.k ? '#4f86e8' : '#ff7a3c', lean, mood: q.mode === 'fly' ? 'scared' : q.mode === 'in' ? 'dizzy' : q.mode === 'win' ? 'joy' : tr ? 'scared' : e > 0.25 || brace ? 'strain' : w ? 'scared' : 'happy', mud: st.place === 'fair' || st.place === 'storm' ? q.mud : 0, arms: hold ? [H2(20 - e * 4, ry + 0.6), H2(12 - e * 3, ry + 0.6)] : q.mode === 'win' || q.mode === 'fly' ? [[-19, -33 + Math.sin(G.clock * 14) * 3], [21, -33]] : [[-17, -10], [17, -9]] });
    ctx.restore();
  },
  crowd(st, V, t) {
    const F = TUG.floorY, live = G.match && G.match.phase === 'live', hit = st.beat.hitT, bob = live && hit < 0.22 ? Math.sin(hit / 0.22 * 3.14) * 4 : 0, lead = clamp(-st.ro / 90, -1, 1);
    for (const [x, y, kind, side, i] of TUGart.seats(st.place)) {
      if (TUG.mid + x < V.x - 40 || TUG.mid + x > V.x + V.w + 40) continue; const ch = st.fx.cheer[side], joy = ch > 0 || (live && (side ? -lead : lead) > 0.45), sad = live && (side ? -lead : lead) < -0.55, hop = ch > 0 ? Math.abs(Math.sin(ch * 8 + i)) * 11 : bob * (i % 2 ? 1 : 0.5) + (joy ? Math.abs(Math.sin(G.clock * 7 + i)) * 4 : 0), X = TUG.mid + x, Y = F + y - hop;
      if (st.place === 'storm' && i % 3 === 0) YP.put(YP.sp('tugumb' + side, [-36, -84, 36, -6], c => TUGart.umbrella(c, side)), X + (side ? -7 : 7), Y + 4, Math.sin(t * 2 + i) * 0.05, 0.76);
      YP.put(YC.fan(kind, side, joy ? 'joy' : sad ? 'scared' : 'happy'), X, Y, Math.sin(t * 1.3 + i * 1.7) * 0.025, 0.84);
      if (i % 5 === 2 && st.place !== 'storm') { ctx.save(); const d = side ? -1 : 1; ctx.translate(X + d * (joy ? 16 : sad ? 7.6 : 8.4), Y - (joy ? 28 : sad ? 18.5 : 4.4)); ctx.rotate((joy ? Math.sin(t * 9 + i) * 0.35 : Math.sin(t * 1.6 + i) * 0.1) + d * 0.22); blitSprite(YP.sp('tugstick', [-2, -30, 3, 6], c => QB.beam(c, 0, 5, 0, -29, 1.8, '#8a6748', 2)), 0, 0); ctx.translate(0, 12); ctx.scale(0.8, 0.8); this.pennant(side, d, t + i); ctx.restore(); }
    }
  },
  // the drum major lands on the drum on every BOOM
  drummer(st) {
    const F = TUG.floorY, X = TUG.mid, b = st.beat, live = G.match && G.match.phase === 'live', hit = b.hitT, per = tugPer(st.K, b.next), sq = live && hit < 0.16 ? 1 - hit / 0.16 : 0, by = F - 8;
    if (st.place === 'falls') blitSprite(YP.sp('tugpillar', [-62, -10, 62, 230], c => TUGart.pillar(c)), X, by + 14); else blitSprite(YP.sp('tugriser', [-64, -26, 64, 40], c => TUGart.riser(c)), X, F + 12);
    ctx.save(); ctx.translate(X, by); ctx.scale(1 + sq * 0.05, 1 - sq * 0.09); blitSprite(YP.sp('tugdrum', [-55, -60, 55, 14], c => TUGart.drum(c)), 0, 0); ctx.restore();
    let hop = 0, v = 0; if (live) { const to = b.next - st.t, u = clamp(1 - to / per, 0, 1); hop = to > 0 ? 4 * 52 * u * (1 - u) : 0; v = 1 - 2 * u; } else { const a = G.clock * 3; hop = Math.abs(Math.sin(a)) * 5; v = 0; }
    const joy = st.fx.cheer[0] + st.fx.cheer[1] > 0, pose = hop < 7 ? 'sit' : v > -0.15 ? 'up' : 'down'; YP.shadow(X - 2, by - 45 + sq * 3, 15 - hop * 0.12, 0.4 - hop * 0.004); YC.drummer(pose, sq > 0 || joy || pose === 'up' ? 'joy' : 'happy', X - 2, by - 45 + sq * 4 - hop, 1.12, sq * 0.2);
    if (live && hit < 0.3) { const a = 1 - hit / 0.3; for (const [w, col] of [[4, `rgba(36,27,31,${0.4 * a})`], [2.2, `rgba(255,236,190,${0.9 * a})`]]) { ctx.strokeStyle = col; ctx.lineWidth = w * a + 0.6; ctx.beginPath(); ctx.ellipse(X, by - 44, 40 + hit * 190, 9 + hit * 44, 0, 0, 6.3); ctx.stroke(); } ctx.globalAlpha = a; bigText('BOOM', X, by - 14, 22, '#fff1c9'); ctx.globalAlpha = 1; }
  },
  // the rope: twisted cord, laid along its line a bit at a time, so that the strands travel with the hands
  cord(P) {
    const sp = YP.sp('tugcord', [-0.4, -5, 12.8, 5], c => { const w = 5.6; c.fillStyle = YP.ink; c.fillRect(-2, -w / 2 - 1.3, 17, w + 2.6); c.fillStyle = '#b28d58'; c.fillRect(-2, -w / 2, 17, w); const S = [], T2 = []; for (let i = -2; i < 6; i++) { const x = i * 4; c.fillStyle = i & 1 ? '#c6a26a' : '#a67f4c'; c.beginPath(); c.moveTo(x, w / 2); c.quadraticCurveTo(x + 1, -0.4, x + 4.6, -w / 2); c.lineTo(x + 8, -w / 2); c.quadraticCurveTo(x + 5, 0, x + 4, w / 2); c.fill(); S.push([x, w / 2, x + 1.2, 0, x + 4.6, -w / 2]); T2.push([x + 2.6, 1.6, x + 3.4, -0.4, x + 5.6, -1.9]); } Quill.lines(c, S, 0.95, rgbaOf(YP.ink, 0.8), { smooth: true, wob: 0 }); Quill.lines(c, T2, 0.8, 'rgba(244,222,170,0.75)', { smooth: true, wob: 0 }); c.fillStyle = 'rgba(40,20,20,0.25)'; c.fillRect(-2, 1, 17, w / 2 - 1); });
    let [x, y] = P[0], i = 1, left = 12; const step = () => { let X = x, Y = y; while (i < P.length) { const dx = P[i][0] - X, dy = P[i][1] - Y, l = Math.hypot(dx, dy); if (l >= left) { X += dx / l * left; Y += dy / l * left; left = 12; return [X, Y]; } left -= l; X = P[i][0]; Y = P[i][1]; i++; } return null; }; for (;;) { const n = step(); if (!n) break; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(n[1] - y, n[0] - x)); blitSprite(sp, 0, 0); ctx.restore(); [x, y] = n; }
    return [x, y];
  },
  rope(st) {
    const F = TUG.floorY, f = st.fx, a = tugHand(st, 0), b = tugHand(st, 1), mid = [], loose = st.end && st.end.loser >= 0, low = y => Math.min(y, F - 3); for (let i = 0; i <= 44; i++) { const x = a + (b - a) * i / 44; mid.push([x, low(st.hold[0] || st.hold[1] || !st.end ? this.ropeY(st, x) : F - 3 + Math.sin(i * 0.9) * 1.6)]); }
    // its tails, through the paws of the crew and down to the ground, where the rest lies coiled
    const tail = [0, 1].map(k => { const d = k ? 1 : -1, x0 = k ? b : a, crew = st.crew[k][0].mode === 'pull' || st.crew[k][0].mode === 'win', L = []; if (loose && st.end.loser === k) { for (let i = 0; i < 14; i++) L.push([x0 + d * i * 13, F - 3 + Math.sin(i * 1.3) * 0.8]); return L; } for (let i = 0; i <= 24; i++) { const u = i / 24, x = x0 + d * u * 178; L.push([x, low(crew && !loose ? F - 13 + (st.brace[k] ? 2 : 0) + Math.pow(Math.max(0, u - 0.8) / 0.2, 1.6) * 10 : F - 3 + Math.sin(i) * 1.2)]); } return L; });
    ctx.save(); ctx.globalAlpha = 0.22; ctx.strokeStyle = '#1c1216'; ctx.lineWidth = 4; ctx.beginPath(); for (const [x, y] of mid) ctx.lineTo(x, Math.min(F, y + 9)); ctx.stroke(); ctx.restore();
    // drawn from each hand outwards, so nothing swims when the hands move
    const h = Math.floor(mid.length / 2); this.cord(mid.slice(0, h + 1)); this.cord(mid.slice(h).reverse()); for (const k of [0, 1]) { const e = this.cord([mid[k ? 44 : 0], ...tail[k].slice(1)]); YP.put(YP.sp('tugcoil', [-15, -9, 15, 5], c => { for (const [x, y, r] of [[0, 0, 11], [1.4, -2.6, 9.6], [-1, -5, 8]]) { c.lineWidth = 5.6; c.strokeStyle = YP.ink; c.beginPath(); c.ellipse(x, y, r, r * 0.26, 0, 0, 6.3); c.stroke(); c.lineWidth = 3.2; c.strokeStyle = '#b28d58'; c.stroke(); const L = []; for (let i = 0; i < 16; i++) { const q = i / 16 * 6.283; L.push([x + Math.cos(q) * (r - 1.6), y + Math.sin(q) * (r - 1.6) * 0.26 - 1.2, x + Math.cos(q + 0.16) * (r + 1.5), y + Math.sin(q + 0.16) * (r + 1.5) * 0.26 + 1.2]); } Quill.lines(c, L, 0.7, rgbaOf(YP.ink, 0.6), { wob: 0 }); } }), e[0] + (k ? 4 : -4), F - 1); }
    for (const k of [0, 1]) if (!st.hold[k] && !st.end) blitSprite(YP.sp('tugloop', [-12, -12, 12, 12], c => { c.lineWidth = 6.4; c.strokeStyle = YP.ink; c.beginPath(); c.arc(0, 0, 7, 0, 6.3); c.stroke(); c.lineWidth = 4; c.strokeStyle = '#b28d58'; c.stroke(); const L = []; for (let i = 0; i < 14; i++) { const q = i / 14 * 6.283; L.push([Math.cos(q) * 5, Math.sin(q) * 5, Math.cos(q + 0.3) * 9, Math.sin(q + 0.3) * 9]); } Quill.lines(c, L, 0.8, rgbaOf(YP.ink, 0.65), { wob: 0 }); }), k ? b + 7 : a - 7, F - 13);
    // the ribbon in the middle
    const rx = TUG.mid + st.ro, ry = st.end ? F - 6 : this.ropeY(st, rx); YP.put(YP.sp('tugbow', [-20, -14, 20, 30], c => {
      for (const s of [-1, 1]) YP.form(c, [[s * -1, 1], [s * 5, 10, s * 8, 24], [s * 4, 20], [s * 0.6, 25], [s * 1.4, 10, s * -1, 1]], '#8c2c28', { w: 1.3, seed: s + 3, size: [2, 8] }); for (const s of [-1, 1]) { YP.form(c, [[0, 0], [s * 6, -12, s * 16, -10], [s * 18, 0, s * 15, 7], [s * 7, 9, 0, 0]], '#b03a32', { w: 1.5, seed: s + 5, size: [3, 9] }); YP.form(c, [[s * 5, 0], [s * 9, -4, s * 12, -2], [s * 12, 2, s * 5, 0]], '#651c1e', { w: 0.8, size: [1, 4] }); Quill.lines(c, [[s * 3, -3, s * 7, -7, s * 11, -8], [s * 3, 2.4, s * 8, 5, s * 12, 5]], 0.8, rgbaOf(YP.ink, 0.5), { smooth: true }); } YP.form(c, YP.oval(0, 0, 4.6, 5), '#c04a3c', { w: 1.4, size: [1, 5] }); Quill.lines(c, [[-1.4, -3.6, -1, 0, -1.6, 3.6], [1.6, -3.4, 1.4, 0, 1.8, 3.2]], 0.8, rgbaOf(YP.ink, 0.55), { smooth: true });
    }), rx, ry, clamp(f.swing, -0.9, 0.9), 1.25);
  },
  drawTop() {
    const st = G.mst; if (!st.beat) return; const K = st.K, b = st.beat, F = TUG.floorY, live = G.match.phase === 'live', big = hudBig(), rs = big ? 1.4 : 1, ms = big ? 1.3 : 1;
    YP.live(() => { if (st.place !== 'falls') TUGart.pit(st.place, TUG.mid, F, st.mud, reduceMotion ? 0 : G.clock, true); else this.river(st.mud, reduceMotion ? 0 : G.clock); });
    for (const p of G.players) {
      const k = p.id, px = p.x + p.w / 2; if (!p.alive) continue; const ra = st.fx.reach[k];
      if (!st.hold[k] && live) { const lx = tugHand(st, k) + (k ? 7 : -7); HUD.point(lx, F - 34, { col: PCOL[k], id: k }); if (Math.abs(lx - px) < 34) HUD.prompt(k, 'act', 'Grab on'); if (ra < 0.4) { ctx.strokeStyle = PCOL[k]; ctx.globalAlpha = 1 - ra / 0.4; ctx.lineWidth = 3 * ms; circle(lx, F - 13, 8 + 16 * (ra / 0.4)); ctx.stroke(); ctx.globalAlpha = 1; } }
      const dug = this.digging(k); if (st.muddy === k && st.floor.y < F + 40) this.drawMuddy(p, st.place);
      if (st.hold[k]) {
        const hx = tugHand(st, k), hy = F - 13;
        if (live && st.tickle[k] <= 0 && st.trip[k] <= 0 && !st.brace[k]) { // the ring that closes on the hands on the BOOM
          const dtb = b.next - st.t; ctx.strokeStyle = 'rgba(36,27,31,0.5)'; ctx.lineWidth = big ? 4 : 3.2; circle(hx, hy, 10 * rs); ctx.stroke(); ctx.strokeStyle = 'rgba(250,238,208,0.8)'; ctx.lineWidth = big ? 2.2 : 1.6; circle(hx, hy, 10 * rs); ctx.stroke();
          if (dtb < 0.6 && dtb > -b.wL && st.used[k] !== b.id && !this.denied(k)) { ctx.strokeStyle = 'rgba(36,27,31,0.6)'; ctx.lineWidth = big ? 6 : 4.6; circle(hx, hy, (10 + 22 * clamp(dtb / 0.6, 0, 1)) * rs); ctx.stroke(); ctx.strokeStyle = st.drum[k] > 0 ? '#ff6b6b' : dug ? C.gold : dtb <= b.wE ? PCOL[k] : 'rgba(250,238,208,0.95)'; ctx.lineWidth = big ? 3.6 : 2.6; circle(hx, hy, (10 + 22 * clamp(dtb / 0.6, 0, 1)) * rs); ctx.stroke(); }
          if (b.hitT < 0.12) { ctx.strokeStyle = `rgba(255,255,255,${1 - b.hitT / 0.12})`; ctx.lineWidth = 4; circle(hx, hy, 10 * rs); ctx.stroke(); }
        }
        if (st.brace[k]) { const d = k ? 1 : -1; if (!reduceMotion && Math.random() < 0.35) FX.dust(px - d * 6, F, -d, 1); for (const s of [0, 1]) { ctx.fillStyle = 'rgba(60,34,24,0.8)'; ctx.beginPath(); ctx.ellipse(px - d * (9 + s * 8), F - 1, 6, 2.6, 0, 0, 6.3); ctx.fill(); } }
        if (st.brace[k] || st.grit[k] < 0.98) HUD.meter(px, p.y - 16, 34, st.grit[k], st.spent[k] ? '#c9c3df' : PCOL[k]);
        // a whip is coming: heels in!
        if (st.whip && st.whip.k !== k && !st.brace[k]) HUD.prompt(k, 'down', 'Dig in!'); else if (live && G.match.round === 1 && !st.hello && st.stats.perfect[k] < 2 && st.t < 9 && st.fx.pull[k] < 0.1) HUD.prompt(k, 'act', 'on the BOOM');
        if (st.run[k] > 0 && live && !st.whip) for (let i = 0; i < K.whipEvery; i++) { const on = i < st.run[k] % K.whipEvery || (st.run[k] % K.whipEvery === 0 && st.run[k] > 0), x = px + (i - 1) * 11, y = p.y - 27; ctx.fillStyle = 'rgba(20,14,34,0.6)'; circle(x, y, 5.2); ctx.fill(); ctx.fillStyle = on ? '#ffd34a' : 'rgba(255,255,255,0.25)'; circle(x, y, 3.6); ctx.fill(); }
      }
      if (st.spin[k] > 0) { ctx.strokeStyle = 'rgba(123,227,123,0.85)'; ctx.lineWidth = 2.4; circle(px, p.y + p.h / 2, 23 + Math.sin(G.clock * 12) * 2); ctx.stroke(); Lumen.lamp(px, p.y + 10, 70, '#8cff8c', 0.5); HUD.meter(px, p.y - 40, 30, st.spin[k] / K.spinT, '#7be37b'); }
      if (st.drum[k] > 0) for (let i = 0; i < st.drum[k]; i++) { YP.live(() => YP.put(YP.sp('tugdrumlet', [-11, -12, 11, 4], c => { c.scale(0.19, 0.19); TUGart.drum(c); }), px + (i - (st.drum[k] - 1) / 2) * 20, p.y - 44)); }
    }
    const fe = st.fx.feather; if (fe && live) { const q = G.players[1 - fe.from]; if (st.tickle[q.id] > 0 && q.alive) { const tx = q.x + q.w / 2 + (q.id === 0 ? 12 : -12), ty = q.y + q.h * 0.62, a = clamp(fe.t / 0.3, 0, 1); this.drawFeather(fe.x0 + (tx - fe.x0) * a, fe.y0 + (ty - fe.y0) * a - Math.sin(a * Math.PI) * 40, a < 1 ? 0.3 : Math.sin(G.clock * 22) * 0.6, 1.3); } }
    if (st.crate) this.drawCrate(st, st.crate);
    this.weather(st);
    const ps = big ? 1.25 : 1; for (const q of st.pops) { const a = 1 - q.t / q.life, s = 1 + 0.5 * Math.max(0, 1 - q.t / 0.14); ctx.globalAlpha = clamp(a * 3, 0, 1); bigText(q.str, q.x, q.y - q.rise * (q.t / q.life), q.size * ps * s, q.col); } ctx.globalAlpha = 1;
  },
  // the raw edges of the two cliffs
  edges(m) { for (const s of [-1, 1]) YP.put(YP.sp('tugedge', [-14, -8, 22, 230], c => TUGart.edge(c)), TUG.mid + s * m, TUG.floorY, 0, s, 1); },
  // the river at the bottom of the gorge, over whoever fell in; the cliffs stand in it
  river(m, t) {
    const F = TUG.floorY, X = TUG.mid, w = m + 4, y = F + 146, K = TUGart.WATER; ctx.save(); ctx.beginPath(); ctx.rect(X - w, y - 60, w * 2, 160); ctx.clip(); const S = []; for (let x = X - w - 4; x <= X + w + 4; x += 7) S.push(x, y + Math.sin(x * 0.07 + t * 4) * 2.2 + Math.sin(x * 0.19 - t * 3) * 1.1); ctx.save(); ctx.beginPath(); ctx.moveTo(X - w - 4, y + 90); for (let i = 0; i < S.length; i += 2) ctx.lineTo(S[i], S[i + 1]); ctx.lineTo(X + w + 4, y + 90); ctx.clip();
    const sh = YP.sp('tugriver', [0, 0, 256, 90], c => { const g = c.createLinearGradient(0, 0, 0, 80); g.addColorStop(0, K.lite); g.addColorStop(0.25, K.mid); g.addColorStop(1, K.deep); c.fillStyle = g; c.fillRect(0, 0, 256, 90); const R = Brush.rng(9), A = [], B = []; for (let i = 0; i < 90; i++) { const x = R(0, 256), yy = R(2, 80), l = R(10, 46), v = R(-3, 3); for (const d of [-256, 0]) (i % 2 ? A : B).push([x + d, yy, x + d + l / 2, yy + v, x + d + l, yy]); } Quill.lines(c, A, 1.2, rgbaOf(K.line, 0.6), { smooth: true }); Quill.lines(c, B, 1.6, rgbaOf(K.foam, 0.7), { smooth: true }); }); for (let i = -2; i <= 2; i++) blitSprite(sh, X - 128 + i * 256 + (t * 60 % 256), y - 4); ctx.restore();
    Quill.line(ctx, S, 1.7, K.line, { smooth: true, wob: 0, a: 0, b: 0 }); QWater.splash(X, y + 2, w * 1.24, t, K); ctx.restore(); ctx.save(); ctx.beginPath(); ctx.rect(X - w - 40, F + 40, w * 2 + 80, 220); ctx.clip(); this.edges(m); ctx.restore();
  },
  weather(st) { YP.live(() => this._weather(st)); },
  _weather(st) {
    const V = Cam.view(), t = reduceMotion ? 3 : G.clock, wrap = (v, w) => ((v % w) + w) % w; ctx.save();
    if (st.place === 'storm') { ctx.strokeStyle = 'rgba(205,222,245,0.5)'; ctx.lineWidth = 1.3; ctx.beginPath(); for (let i = 0; i < 110; i++) { const h = hash(i, 9), sp = 620 + h % 260, x = V.x + wrap(h % 1400 - t * 150 - V.x * 0.2, V.w + 60) - 30, y = V.y + wrap((h >> 4) % 900 + t * sp, V.h + 40) - 20; ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 20); } ctx.stroke(); ctx.strokeStyle = 'rgba(225,235,250,0.6)'; for (let i = 0; i < 16; i++) { const u = wrap(t * 2.6 + i * 0.37, 1), h = hash(Math.floor(t * 2.6 + i * 0.37), i), x = V.x + h % Math.ceil(V.w); ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.ellipse(x, TUG.floorY + 1, 2 + u * 7, 0.8 + u * 1.6, 0, 0, 6.3); ctx.stroke(); } }
    else if (st.place === 'snow') { ctx.fillStyle = '#ffffff'; for (let i = 0; i < 80; i++) { const h = hash(i, 11), sp = 26 + h % 40, x = V.x + wrap(h % 1400 + Math.sin(t * 0.8 + i) * 22 - t * 14, V.w + 20) - 10, y = V.y + wrap((h >> 4) % 900 + t * sp, V.h + 20) - 10; ctx.globalAlpha = 0.45 + (h % 5) * 0.1; circle(x, y, 1.1 + (h % 4) * 0.6); ctx.fill(); } }
    else if (st.place === 'orchard') { const cols = ['#e2822f', '#d2532f', '#e5ad38']; for (let i = 0; i < 26; i++) { const h = hash(i, 13), sp = 34 + h % 34, x = V.x + wrap(h % 1400 + Math.sin(t * 0.9 + i) * 36 - t * 22, V.w + 30) - 15, y = V.y + wrap((h >> 4) % 900 + t * sp, V.h + 30) - 15; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.4 + i); ctx.scale(1, 0.4 + 0.6 * Math.abs(Math.sin(t * 2.2 + i))); ctx.fillStyle = cols[i % 3]; ctx.beginPath(); ctx.moveTo(-5, 0); ctx.quadraticCurveTo(0, -5, 5.5, 0); ctx.quadraticCurveTo(0, 5, -5, 0); ctx.fill(); ctx.restore(); } }
    else if (st.place === 'falls') { const m = softPuff('#ffe9dc'); for (let i = 0; i < 9; i++) { const u = wrap(t * 0.12 + i / 9, 1), x = TUG.mid + (i - 4) * 38 + Math.sin(t * 0.5 + i) * 20, r = 50 + u * 60; ctx.globalAlpha = 0.34 * Math.sin(u * 3.14); ctx.drawImage(m, x - r, TUG.floorY + 130 - u * 210 - r * 0.7, r * 2, r * 1.4); } }
    ctx.restore(); this.lamps(st, t);
  },
  // what burns: lanterns at the fair and on the lake, braziers at the falls
  LAMPS: { fair: [[-545, 1], [545, 1]], snow: [[-510, 1], [476, 1]], falls: [[-500, 0], [500, 0]] },
  lamps(st, t) { for (const [x, lamp] of this.LAMPS[st.place] || []) { if (!lamp) YP.live(() => BEAST.flame(TUG.mid + x, TUG.floorY - 98, 34, t + x)); Lumen.lamp(TUG.mid + x + (lamp ? 15 : 0), TUG.floorY - (lamp ? 92 : 112), lamp ? 90 : 140, '#ffb765', st.place === 'fair' ? 0.35 : 0.75); } },
  drawFeather(x, y, rot, s) {
    YP.live(() => YP.put(YP.sp('tugfeather', [-16, -12, 14, 11], c => { YP.form(c, [[-11, 5], [-9, -6, 2, -8.6], [9, -9, 12, -6], [8, 3, -2, 6], [-7, 7, -11, 5]], '#efe6d2', { w: 1.3, seed: 3, size: [2, 7] }); Quill.lines(c, [[-14, 8, -4, 1, 10, -5.4], [-6, 3, -7, -1.6], [-2, 1, -2.6, -5], [2, -1, 2, -7], [-4, 2, -3, 5.6], [1, 0, 3, 4], [5, -2.6, 7.6, 0.6]], 0.9, rgbaOf(YP.ink, 0.7), { smooth: true }); Quill.fill(c, YP.path([[-2, -7.8], [2, -8.6, 3, -8], [1, -4, 0, -2], [-2, -4, -2, -7.8]]), 'rgba(140,60,52,0.55)'); }), x, y, rot, s));
  },
  drawCrate(st, c) {
    const F = TUG.floorY; let bob = 0, alpha = c.landed ? 1 : clamp(c.t / 0.35, 0, 1); if (c.landed && c.inMud) bob = Math.sin(c.lt * 6) * 1.5 + Math.min(8, c.lt * 3); if (c.landed && c.lt > st.K.crateFloat - 1) alpha = Math.sin(c.lt * 24) > 0 ? 1 : 0.35;
    const x = c.x, y = c.y + bob; YP.live(() => {
      ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y + 12);
      if (!c.landed) YP.put(YP.sp('tugchute', [-36, -88, 36, -22], k => { Quill.lines(k, [-1, -0.45, 0.1, 0.55, 1].map(s => [s * 11, -26, s * 29, -53]), 1, '#4a3a34', { wob: 0.2 }); const cols = ['#a8402f', '#e9dabb', '#41649f', '#e9dabb', '#c79a3c']; for (let i = 0; i < 5; i++) { const a = -31 + i * 12.4, b = a + 12.4; YP.form(k, [[0, -82], [b * 0.96, -80, b, -53], [(a + b) / 2, -59, a, -53], [a * 0.96, -80, 0, -82]], qMix(cols[i], '#241a24', clamp(0.24 - i * 0.05, 0, 0.3)), { w: 1.4, seed: i + 3, size: [3, 12] }); } Quill.lines(k, [[-10, -76, -20, -68, -24, -58], [12, -77, 20, -70, 24, -60]], 1, 'rgba(255,244,214,0.6)', { smooth: true }); }), 0, 0, Math.cos(st.K.swayW * c.t + c.ph) * 0.12);
      if (c.landed && c.inMud) { ctx.beginPath(); ctx.rect(-24, -50, 48, F + 3 - (y + 12) + 50); ctx.clip(); }
      blitSprite(YP.sp('tugbox' + c.type, [-20, -36, 20, 6], k => {
        QB.crate(k, 0, 0, 30); YP.form(k, YP.box(-11, -26, 22, 22, 2), '#e4d5b2', { w: 1.2, seed: 3, size: [3, 10] }); for (const [a, b] of [[-9, -24], [9, -24], [-9, -6], [9, -6]]) YP.e(k, a, b, 0.9, 0.9, YP.ink); k.save(); k.translate(0, -15);
        if (c.type === 'spinach') { for (const [a, l] of [[-2.3, 9], [-0.9, 9], [-1.57, 11]]) QB.leaf(k, 0, 5, l, a, '#5d7f3a', true); YP.form(k, [[-3.4, 3], [3.4, 3], [2.6, 7.4], [-2.6, 7.4]], '#a8402f', { w: 0.9, size: [1, 4] }); }
        else if (c.type === 'drum') { k.scale(0.19, 0.19); k.translate(0, 26); TUGart.drum(k); }
        else { k.rotate(-0.25); YP.form(k, [[-9, 5], [-7, -5, 2, -7], [7, -7, 9, -5], [6, 3, -1, 5], [-5, 6, -9, 5]], '#f6f0e0', { w: 1.1, size: [1, 5] }); Quill.lines(k, [[-11, 7, -3, 1, 8, -4.4], [-3, 1, -4, -4], [1, -1, 0.6, -5.6], [0, 0, 2, 3.4]], 0.8, rgbaOf(YP.ink, 0.75), { smooth: true }); } k.restore();
      }), 0, 0); ctx.restore();
    }); ctx.globalAlpha = 1; if (!c.landed) Lumen.lamp(x, y, 60, '#fff0b0', 0.25);
  },
  // the loser after the splash: soaked or muddy to the chest
  drawMuddy(p, place) {
    const w = p.w * p.sx, h = p.h * p.sy, mud = place === 'fair' || place === 'storm', L = TUGart.LIQ[place] || TUGart.LIQ.orchard; ctx.save(); ctx.translate(p.x + p.w / 2, p.y + p.h - 4);
    if (mud) YP.live(() => { ctx.save(); heroBodyPath(w + 1, h + 1); ctx.clip(); ctx.fillStyle = rgbaOf(L.mid, 0.92); ctx.beginPath(); ctx.moveTo(-w, 4); for (let i = 0; i <= 8; i++) ctx.quadraticCurveTo(-w * 0.6 + w * 1.2 * (i - 0.5) / 8, -h * 0.62 + (i % 2 ? 6 : -3), -w * 0.6 + w * 1.2 * i / 8, -h * 0.62 + (i % 2 ? 3 : 0)); ctx.lineTo(w, 4); ctx.fill(); ctx.strokeStyle = YP.ink; ctx.lineWidth = 1.4; ctx.stroke(); Quill.lines(ctx, [[-8, -h * 0.4, -4, -h * 0.36, 1, -h * 0.4], [2, -h * 0.24, 6, -h * 0.2, 11, -h * 0.25], [-9, -h * 0.14, -4, -h * 0.1, 2, -h * 0.14]], 1.1, rgbaOf(L.lite, 0.7), { smooth: true, wob: 0 }); ctx.restore(); YP.e(ctx, -3, -h - 2, 9.8, 4.6, YP.ink, -0.2); YP.e(ctx, -3, -h - 2.2, 8.6, 3.5, L.mid, -0.2); YP.e(ctx, -1, -h - 3.4, 3.4, 0.9, L.lite, -0.2); });
    else for (let i = 0; i < 5; i++) { const u = (G.clock * 1.3 + i * 0.21) % 1, x = -9 + i * 4.6, y = -h + u * h; ctx.fillStyle = 'rgba(214,238,246,0.95)'; ctx.strokeStyle = rgbaOf(YP.ink, 0.6); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x, y - 3); ctx.quadraticCurveTo(x + 2, y + 1.6, x, y + 2); ctx.quadraticCurveTo(x - 2, y + 1.6, x, y - 3); ctx.fill(); ctx.stroke(); } ctx.restore();
  },

  // ---------------------------------------------------------------- HUD ----
  hud() { const st = G.mst, m = G.match; if (st.beat && m && m.phase === 'live') this.track(st, true); },
  roundLines() { return TUG_CARDS[G.mst.twist] || null; },
  // the beat: your notes slide in from your side and meet the drum on the BOOM
  track(st, live) {
    const K = st.K, b = st.beat, t = st.t, s = hudBig() ? 1.35 : 1, cx = W / 2, y = 108 * s, LT = 1.75, half = 176 * s, v = half / LT, dr = 17 * s, pulse = live && b.hitT < 0.16 ? 1 - b.hitT / 0.16 : 0;
    Quill.tag(cx - half - 16 * s, y - 15 * s, 2 * half + 32 * s, 30 * s, 8); YP.live(() => { ctx.save(); ctx.translate(cx, y); ctx.scale(s, s);
      blitSprite(YP.sp('tuglane', [-180, -5, 180, 5], c => { c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(-176, -2.4, 352, 5); YP.rope(c, [-176, 0, -90, 0.6, 0, 0, 90, 0.6, 176, 0], 2.8, '#a58a5c'); }), 0, 0); ctx.scale(1 + pulse * 0.22, 1 + pulse * 0.22);
      blitSprite(YP.sp('tugface' + (pulse > 0 ? 1 : 0), [-26, -30, 26, 24], c => { YP.form(c, YP.oval(0, 0, 20.4), '#8f2f2a', { w: 1.8, seed: 3, size: [3, 10], cross: false }); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; YP.e(c, Math.cos(a) * 17.8, Math.sin(a) * 17.8, 1.5, 1.5, '#e2bd6a'); } YP.form(c, YP.oval(0, 0, 15.4), '#e6d6b4', { w: 1.2, size: [2, 8], cross: false }); c.save(); c.translate(-2.4, 28); c.scale(0.4, 0.4); YC.HEAD.frog(c, pulse > 0 ? 'joy' : 'happy', YC); c.restore(); }), 0, 0); ctx.restore(); });
    const note = (kind, x, r) => YP.live(() => YP.put(YP.sp('tugnote' + kind, [-14, -14, 14, 14], c => { const col = { a: '#c85a2c', b: '#41649f', drum: '#d9a63c', x: '#7a7480' }[kind]; YP.form(c, YP.oval(0, 0, 10.6), qMix(col, '#241a1c', 0.45), { w: 1.7, seed: 4, size: [2, 6], cross: false }); YP.form(c, YP.oval(0, 0, 7.6), qMix(col, '#ffe9bd', 0.12), { w: 1, seed: 5, size: [2, 7], cross: false }); Quill.lines(c, [[-4, -3.6, -1, -5.4, 3, -5]], 1.6, 'rgba(255,244,214,0.85)', { smooth: true, wob: 0 }); if (kind === 'x') Quill.lines(c, [[-4.4, -4.4, 4.4, 4.4], [4.4, -4.4, -4.4, 4.4]], 2.4, '#f0e6cc', { wob: 0 }); if (kind === 'drum') Quill.lines(c, [[-4, 2, 0, 4, 4, 2], [-3, -1, 3, -1]], 1.6, YP.ink, { smooth: true, wob: 0 }); }), x, y, 0, r));
    if (!live) return; let tb = b.next, id = b.id;
    for (let j = 0; j < 8 && tb - t < LT; j++) {
      const off = (tb - t) * v; for (const k of [0, 1]) {
        if (j === 0 && st.used[k] === id) continue; const x = cx + (k === 0 ? -1 : 1) * off, held = st.hold[k] && st.tickle[k] <= 0 && !st.brace[k], mine = st.drum[k] > 0 && st.hold[k] && j < st.drum[k], theirs = st.drum[1 - k] > 0 && st.hold[1 - k] && j < st.drum[1 - k] && !mine, fade = off < 0 ? clamp(1 + off / (b.wL * v), 0, 1) : 1;
        ctx.globalAlpha = (held ? 1 : 0.35) * fade * clamp((LT - (tb - t)) * 6, 0, 1); note(theirs ? 'x' : mine ? 'drum' : k ? 'b' : 'a', x, (mine ? 1.2 : 0.96) * s); ctx.globalAlpha = 1;
      } tb += tugPer(K, tb); id++;
    }
    const GR = { P: C.gold, D: '#ff6b6b', G: '#ffffff', E: '#c9c3df', L: '#c9c3df', X: '#c9c3df' }; for (const k of [0, 1]) { const h = st.hitFx[k]; if (!h || t - h.t > 0.45) continue; const a = 1 - (t - h.t) / 0.45; ctx.globalAlpha = a; ctx.strokeStyle = GR[h.g] || '#fff'; ctx.lineWidth = 3.4 * s; circle(cx + (k === 0 ? -1 : 1) * (dr + 14 * s), y, (9 + 14 * (1 - a)) * s); ctx.stroke(); ctx.globalAlpha = 1; }
  },
};
// Tug of War sounds (prefix tug; pitch 1 Pip / 0.84 Bo for player sounds)
Sfx.extra.tugDrum = function () { this.tone(110, 0.14, 'sine', 0.045, 55); this.tone(220, 0.05, 'triangle', 0.025, 140); };   // every BOOM: the metronome (lead exception: 0.045)
Sfx.extra.tugFaster = function () { [523, 659, 784].forEach((f, i) => this.tone(f, 0.06, 'triangle', 0.035, null, i * 0.06)); };   // the beat steps up
Sfx.extra.tugTock = function () { this.tone(760, 0.03, 'square', 0.015); };                                              // half-way between beats
Sfx.extra.tugPerfect = function (p) { this.tone(880 * p, 0.08, 'triangle', 0.06); this.tone(1320 * p, 0.1, 'triangle', 0.05, null, 0.04); };
Sfx.extra.tugGood = function (p) { this.tone(660 * p, 0.08, 'triangle', 0.05); };
Sfx.extra.tugEarly = function (p) { this.tone(220 * p, 0.09, 'sawtooth', 0.03, 150 * p); };                                 // "Too early!" / "Late!" (at most 1 per 2 s per player)
Sfx.extra.tugTug = function (p) { this.tone(330 * p, 0.035, 'square', 0.02, 260 * p); };                                  // every tug (repeating: quiet)
Sfx.extra.tugLetGo = function (p) { this.tone(500 * p, 0.08, 'triangle', 0.04, 300 * p); };
Sfx.extra.tugGrab = function (p) { this.tone(300 * p, 0.06, 'triangle', 0.05, 520 * p); };
Sfx.extra.tugReach = function (p) { this.tone(300 * p, 0.06, 'triangle', 0.03, 520 * p); };                               // pull out of reach of the rope end (a soft grab)
Sfx.extra.tugCrate = function () { this.tone(1200, 0.12, 'sine', 0.035, 700); this.tone(900, 0.1, 'sine', 0.03, 600, 0.08); };
Sfx.extra.tugPlop = function () { this.tone(180, 0.12, 'sine', 0.05, 90); };
Sfx.extra.tugGet = function (p) { [660, 880, 1100].forEach((f, i) => this.tone(f * p, 0.07, 'triangle', 0.05, null, i * 0.05)); };
Sfx.extra.tugSpinach = function (p) { this.tone(260 * p, 0.25, 'square', 0.04, 520 * p); };
Sfx.extra.tugTickle = function (p) { for (let i = 0; i < 6; i++) this.tone((i % 2 ? 900 : 1200) * p, 0.05, 'triangle', 0.035, null, i * 0.07); };   // pitch of the TICKLED player
Sfx.extra.tugBigDrum = function (p) { this.tone(90, 0.2, 'sine', 0.08, 45); this.tone(700 * p, 0.08, 'square', 0.04, 350 * p); };
Sfx.extra.tugDig = function (p) { this.tone(392 * p, 0.08, 'triangle', 0.05); this.tone(523 * p, 0.12, 'triangle', 0.05, null, 0.07); };
Sfx.extra.tugSpread = function () { this.tone(140, 0.4, 'sawtooth', 0.03, 90); };
Sfx.extra.tugWhoosh = function () { this.tone(900, 0.25, 'sawtooth', 0.025, 200); };
Sfx.extra.tugSplash = function () { this.tone(220, 0.3, 'sawtooth', 0.06, 60); this.tone(120, 0.35, 'triangle', 0.08, 50, 0.03); };

(() => {
  const F = 17, rows = []; for (let y = 0; y < 24; y++) rows.push((y < F ? '.' : '%').repeat(48));
  const put = (x, y, ch) => { rows[y] = rows[y].slice(0, x) + ch + rows[y].slice(x + 1); }; put(18, F - 1, '1'); put(29, F - 1, '2');
  Object.assign(LEVELS.find(l => l.name === 'Tug of War'), {
    map: rows, big: true, drawn: true, loadScene: 'tugfair', ownArt: '%', signs: [], recordName: 'Tug of War 2', match: { bestOf: 5, roundTime: 45 },
    cam: { zoom: 1.5, min: 1.1, look: 0, pad: [116, 60], y: 0.7, leash: false },
    legend: { pip: '<kbd>S</kbd> dig in <kbd>W</kbd> let go', bo: '<kbd>↓</kbd> dig in <kbd>↑</kbd> let go', pad: 'down digs in, <span data-glyph="a"></span> lets go,' },
    tip: 'Pull as the frog lands on the drum. Three Perfects in a row crack the whip!',
    howTo: ['Hold down to dig your heels in when a whip comes.', 'Jump to let go and catch a crate. Pull at your rope end to grab it again.'],
  });
})();
Sfx.extra.tugWhip = function (p) { this.tone(300 * p, 0.3, 'sawtooth', 0.04, 1500 * p); this.noise(0.12, { f: 3200, to: 900, vol: 0.07 }); };
Sfx.extra.tugHeld = function (p) { this.tone(150 * p, 0.16, 'square', 0.05, 90 * p); this.tone(620 * p, 0.12, 'triangle', 0.06, 930 * p, 0.05); };
Sfx.extra.tugCrumble = function () { this.noise(0.4, { f: 420, to: 90, vol: 0.14 }); };
Sfx.extra.tugWet = function () { this.noise(0.4, { f: 1800, to: 300, vol: 0.14 }); this.tone(240, 0.25, 'sine', 0.06, 70); };
