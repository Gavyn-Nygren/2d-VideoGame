/* Pip & Bo - Level 35-1 Moonwick Academy: class 11 'exam' (Final Exam: The Big Mistake). */
'use strict';

/* ===== 35-1 class 11: Final Exam, The Big Mistake (WIZ_PHASES.exam) ==============================================
   "Just a little one of each, dears." The spells tangle, hit her bottomless ink pot and wake THE BLOT: a huge glossy
   ink monster with two white eyes and a mouth like a spill (the big shadow of the Light Spell class, fully grown). It
   swallows her armchair (she floats inside, teacup and all, still giving advice) and floods the school. The scary part:
   big, fast and loud. Everything drawn here is in art-exam.js (WZEXAM); this file holds the rules only.

   ONE JOB EACH, FROM START TO END. Player 1 (A, wizExRoles.a) is the WAND: ice, lift, light, shapes, sizes, shield, doors, the
   broom's steering. Player 2 (B) is the RUNNER: flame, ride, climb, shrink, shift, zap, jump, the broom's kick. No swaps at
   the gates or in the hall.

   PART 1, THE FLOOD (scrolling right). The Blot rolls after them from the left with a gap meter: it hurries when far
   behind, eases when close, and creeps when right behind (WIZEXAM.blot). GATES, each a small version of its class, played
   with that class's own spell code (the class's functions run on a small state shaped like that class's own: wizExWith), in
   its spell's colour and announced ("LIFT, dears!"):
     1 Frost and Flame  the WAND holds the action to lay an ice bridge over an ink pool (wizFFFrost); the RUNNER holds the
                        action to burn the thorn door (wizFFFlame). The flame melts ice too: aim it.
     2 Levitation       the WAND holds the action to float the slab up beside a wall (focus meter as in Class 2);
                        the RUNNER rides it, steps onto the wall, drops down the far side and pulls the lever.
     3 Light Spell      the WAND holds the action to glow (up raises the light); the RUNNER creeps and can't jump
                        in the dark, jumps up two shelves in the light and pulls the gate lever. Ink shadows creep in.
     4 Shrink and Grow  the WAND arms Shrink (down) and zaps (wizSizeZap); the tiny RUNNER hops into the keyhole, walks
                        through and pulls the little lever behind the door.
     5 Shape Shifting   the WAND turns the RUNNER into a FROG for the tall hedge (then the rope that opens the hedge gate)
                        and into a FISH for the moat (then the drawbridge rope). The dial: up / down.
     6 Shield Charm     ink bolts rain from the ceiling: the WAND holds the bubble (up tilts the thick patch up, so
                        drops bounce off for free); the RUNNER aims (up / down, 5 steps) and zaps the door's 3 seals
                        from inside the bubble. Hit outside it: back to the gate's start (both inside 5 s: an Oops).
     7 Portal Class     a broken stair: the WAND stamps an IN door down here and an OUT door up on the landing; the
                        RUNNER walks through and drops the ladder for the WAND.
     THE BRIDGE (WIZEX_DASH, gate index 7, no number of its own) both run: the stone bridge between two towers falls down
                        behind them, deck by deck, with the Blot on their heels. Jump the holes and the slapping hands, step out
                        from under the falling gargoyles; every zap (the action) in its face pushes it back. Whoever
                        falls in is carried on to the next deck by a bubble of ink.
     8 Broom Flying     off the last tower onto one broom (wizBroomKick, WZBROOM.ride) over the school's roofs: the WAND
                        climbs and dives under ink falls, over ink geysers and through the Great Hall's window; the RUNNER
                        kicks.
   Fails: falling into ink (or the moat as the wrong animal three times) is that player's Oops, back to the gate's start.
   Caught by the Blot: "GLOOP!", both swallowed and spat out at the gate's start looking inky, the Blot backs off, a
   team Oops. GOLD HELP after WIZEXAM.goldAt (2) Oops at one gate: a gold tea splash slows the Blot for 20 s, and that
   gate's spell gets kinder for the rest of it (announced): longer ice, slower tiring, a bigger light, longer sizes, a
   blinking dial, a stronger bubble, longer doors, a broom that levels itself.
   After one more miss (goldAt + 1) the gate is STUCK (wizExMissed): the Blot waits in the doorway behind it (g.x - 260)
   until the gate opens, and the Frost and Flame ice stops melting. The scrolling never pushes a slow pair into the ink.

   PART 2, THE GREAT HALL (a wide arena that scrolls a little; the Blot fills the far wall, bigger than ever, with
   Thimblewick floating inside it). 3 ROUNDS. Each round first an ATTACK SET (WIZEXAM.attackT s), all telegraphed, and
   both players have every spell: the action casts whatever answers what is coming at you:
     ink waves along the floor   FROST it solid (it stops as an ice lump) or jump it
     ink bolts                   hold the action: SHIELD (a bolt bounced back makes it flinch: the set ends 1 s sooner)
     grabbing arms (a red ring)  FLAME it (it shrivels) or step out of the ring
     falling chandeliers         a shadow grows on the floor first: step out
     LIGHTS OUT (rounds 2, 3)    it covers the windows and blows out the candles: the WAND holds the action to GLOW; ink
                                 shadows creep at anyone outside the light
   A hit knocks that player down for 1.5 s; both down at once is an Oops and the attack set starts again (each round's
   start is a safe spot). Then it rears up and an eye glows: the WAND holds the action in the lift circle (the Lift on
   the swallowed armchair stretches the Blot and holds the eye open, a focus meter as in Class 2) while ink PIES are lobbed
   at it (wizExPies: a shadow first; step out, or shield), and the RUNNER gets to the eye with the round's own trick and
   casts the finishing spell:
     round 1  FROST its ink falls into steps (they melt after 9 s), climb, and FLAME the open eye (hold 0.8 s)
     round 2  its arms hold up chalk plates: the RUNNER stamps an IN door down low and an OUT door up above the eye
              (only they can help themselves now), walks through, and casts DOOR at the eye
     round 3  the thunderpuff gallops in: ride it, feed it a pepper pod at the gate of arms (it charges through), and
              toss the leftover Brew into the eye at the top of its leap
   EYE GOLD: after WIZEXAM.eyeGoldT (20) s at one eye, round 1's steps all freeze at one puff and stop melting, round 2's doors last 1.8x, round 3's bottle flies by itself. After eyeLongT (55) s in round 1 the flame reaches the eye from any ice step.
   ALL TEN SPELLS (mode 'clash', ph.cl): the Blot swells up for one last wave. Side by side they take turns, one spell each,
   all ten from the school day; each pushes it back and makes it smaller, then both hold the action together. It shrinks to a
   small embarrassed puddle with big eyes, burps out the armchair, and she pops it in a jar: "It can be the school pet."
   NEVER ALONE. Every gate and every round needs both jobs: nothing in a gate moves on for one player, the eye only opens
   for the wand and only the runner can reach it.
   Stats (st.stats.exam): gates, gloops, hits, plus the class functions' own counters.   Names: wizEx* / WIZEXAM*
   (Sfx.extra.wizEx*). Test hook: MODES.wizschool.test.examAt('g0'..'g8' | 'r0'..'r3') skips to a gate (7: the bridge, 8: the
   broom) or a round (3: the ten spells). */
const WIZEXAM = {
  floor: 430, ceil: 44, gate0: 600,
  intro: 4.4,
  blot: { start: 140, far: 700, near: 350, close: 220, fast: 230, mid: 70, slow: 10, creep: 4, back: 650, gold: 0.4, goldT: 20 },
  goldAt: 2, stuckT: 60,
  bellEvery: 6.5,
  hall: { w: 1100, front: 800, camMax: 140, circle: 200, circleR: 46 },
  eye: { x: 840, y: 330, r: 34 },
  attackT: 14, every: 1.5, down: 1.5, eyeGoldT: 20, eyeLongT: 55, pieEnd: 34,
  wave: { v: 300, h: 34, w: 46, ice: 4, frost: 170 },
  bolt: { v: 330, r: 12, flinch: 1 },
  arm: { warn: 1.1, w: 96, slam: 0.4, reach: 150 },
  candle: { warn: 1.3, r: 44 },
  dark: { t: 6.5, r: 130, every: 1.1, v: 85, at: [null, 3.5, 3] },
  steps: [[460, 610, 90], [545, 690, 180], [630, 770, 270]],
  plates: { reach: 640, life: 10, sway: 20, period: 5 },
  pie: { first: 2, every: 2.6, warn: 1.25, r: 30 },
  clash: { at: [180, 262], cool: 0.62, creep: 0.05, back: 0.17, both: 1.2 },
  puff: { v: 270, charge: 470, leapAt: 640, leapV: 720, g: 1800, leapVx: 120, arms: 520, win: [260, 50], tumble: 1.1 },
};
const WIZEXAM_FIN = [{ key: 'flame', word: 'FLAME!' }, { key: 'door', word: 'DOOR!' }, { key: 'brew', word: 'BREW!' }];
const WIZEXAM_ATTACKS = [['wave', 'bolt', 'arm'], ['wave', 'candle', 'bolt', 'arm'], ['arm', 'wave', 'bolt', 'candle', 'wave']];
const wizExCx = p => p.x + p.w / 2;
const wizExFeet = p => p.y + p.h;
// run a class's own function on a small state shaped like that class's (st.ph is swapped for the call)
function wizExWith(st, sub, fn) { const real = st.ph; st.ph = sub; try { return fn(); } finally { st.ph = real; } }
// a player's own control with some keys taken away (the jump button is "up" for these jobs)
function wizExCtl(o) {
  return (q, d) => { const real = q.input; q.input = Object.assign({}, real, o); if (o.jump === false) q.pendingJump = false; try { control(q, d); } finally { q.input = real; } };
}
const WIZEX_NOJUMP = wizExCtl({ jump: false, up: false });
const WIZEX_NOJUMPDOWN = wizExCtl({ jump: false, up: false, down: false });
// a fresh press of up (W / ↑ / ▲ / stick up) or down, per player
function wizExEdge(o, p, key) { const now = key === 'up' ? wizUp(p) : !!p.input.down, k = key + p.id, was = !!o[k]; o[k] = now; return now && !was; }
const wizExKey = (id, what) => wizKey(id, what);
// both on to the next gate
function wizExGoOn(g) { return [{ why: 'go', x: g.x + g.w + 20 }, { why: 'go', x: g.x + g.w + 56 }]; }

/* ======================================== THE GATES ======================================== */
/* A gate kind: { key, spell, w, say, jobs [A, B] (badges), words [A, B] (action words), legend [A, B], goldText,
   build(g), solids(g), reset(g) (after a gloop), finish(g) (done: left safe to walk back over), open(g),
   step(st, g, dt, A, B) (moves both players), plan(st, g, A, B) -> [plan A, plan B], hide(g) -> [A, B],
   goldText }. How each one looks is in art-exam.js (DRAW[key]).
   A is the wand, B the runner. g.prev: the solids of the gates
   behind (open now), so nobody falls through the floor walking back. */
const WIZEX_FF = {
  key: 'frostflame', spell: 'frost', w: 820, say: 'FROST and FLAME, dears! A bridge, then the thorns!',
  jobs: ['Frost!', 'Flame!'], words: ['frost', 'flame'], legend: ['hold: ice bridge', 'hold: flame jet'], goldText: 'the ice lasts longer',
  build(g) {
    const x = g.x, F = WIZEXAM.floor, K = WIZFF;
    g.pool = { x0: x + 220, x1: x + 460, n: 6, ice: [0, 0, 0, 0, 0, 0], part: 0 };
    g.thorn = { x0: x + 620, y0: F - 150, x1: x + 644, y1: F, kind: 'thorn', burn: 0 };
    g.sub = { pools: [g.pool], pieces: [], solids: [g.thorn], gold: false };
    g.base = [{ x0: x - 40, y0: F, x1: g.pool.x0, y1: F + 300 }, { x0: g.pool.x1, y0: F, x1: x + g.w + 40, y1: F + 300 }, { x0: g.pool.x0, y0: F + K.depth, x1: g.pool.x1, y1: F + K.depth + 40 }];
    g.holdT = 0; g.jet = false;
  },
  solids(g) {
    const K = WIZFF, F = WIZEXAM.floor, o = g.pool, S = g.base.slice();
    if (!g.thorn.off) S.push(g.thorn);
    for (let i = 0; i < o.n; i++) if (o.ice[i] > 0) S.push({ x0: o.x0 + i * K.tile, y0: F, x1: o.x0 + (i + 1) * K.tile, y1: F + 16, kind: 'ice' });
    return S;
  },
  reset(g) { g.pool.ice.fill(0); },
  finish(g) { g.pool.ice.fill(1e9); },
  open: g => !!g.thorn.off,
  step(st, g, dt, A, B) {
    const K = WIZFF, o = g.pool;
    g.sub.gold = !!g.gold;
    if (g.stuck) for (let i = 0; i < o.n; i++) if (o.ice[i] > 0) o.ice[i] = 1e9;   // (stuck here: the ice stays)
    for (let i = 0; i < o.n; i++) if (o.ice[i] > 0 && o.ice[i] < 1e8) { const was = o.ice[i]; o.ice[i] = Math.max(0, was - dt); if (was > K.crack && o.ice[i] <= K.crack) Sfx.play('wizFFCrack'); }
    if (A.pendingAct) { wizExWith(st, g.sub, () => wizFFFrost(st, A, true)); g.holdT = K.holdEvery; }
    else if (A.input.act && (g.holdT -= dt) <= 0) { wizExWith(st, g.sub, () => wizFFFrost(st, A, false)); g.holdT = K.holdEvery; }
    A.pendingAct = false;
    if (B.pendingAct) Sfx.play('wizFFJet');
    B.pendingAct = false;
    g.jet = !!B.input.act;
    if (g.jet) wizExWith(st, g.sub, () => wizFFFlame(st, B, dt));
    const S = g.prev.concat(this.solids(g));
    for (const p of [A, B]) wizBody(p, dt, S);
    for (const p of [A, B]) if (wizExFeet(p) > WIZEXAM.floor + 30 && wizExCx(p) > o.x0 - 10 && wizExCx(p) < o.x1 + 10) wizExFell(st, p, 'Gloop! Into the ink.', g.x + 110 + (p === A ? 40 : 0));
  },
  plan(st, g, A, B) {
    const o = g.pool, F = WIZEXAM.floor, th = g.thorn;
    const across = p => wizExCx(p) > o.x1 + 6 && p.grounded && wizExFeet(p) <= F + 1;
    const iced = x => { if (x < o.x0 || x >= o.x1) return true; const i = Math.floor((x - o.x0) / WIZFF.tile); return o.ice[i] > 0.6; };
    let PA, PB;
    const ax = wizExCx(A), bx = wizExCx(B);
    // the RUNNER is still on the near side and the ice in front of them is gone: the WAND comes back and lays it anew
    const bare = [10, 50, 90, 130].some(d => bx < o.x1 - d && !iced(Math.max(bx, o.x0) + d)), gap = bx > o.x0 - 4 && ax > bx + 50 && !iced(bx + 26),   // (only the piece between them has melted: a step back for that one)
      back = !across(B) && bare && (gap || ax > Math.max(bx + 90, o.x0 + 44)) ? { why: 'frost', x: bx < o.x0 ? o.x0 + 6 : bx + 46, dead: 4, face: 1, hold: true, say: 'Freeze the bridge again: hold ' + wizExKey(A.id, 'act') + '!' } : null;
    if (th.off) {
      // (the thorns are gone; whoever is still on the near side crosses on fresh ice: the FROST player lays it)
      const [GA, GB] = wizExGoOn(g);
      PA = across(A) ? GA : { why: 'frost', x: o.x1 + 50, face: 1, hold: ax > o.x0 - 40 && ax < o.x1 + 30, say: 'Hold ' + wizExKey(A.id, 'act') + ' to freeze a bridge over the ink!' };
      PB = across(B) ? (across(A) ? GB : { why: 'wait', x: o.x1 + 60 }) : { why: 'cross', x: iced(bx + 26) && ax > bx ? o.x1 + 40 : Math.min(bx, o.x0 - 20) };
      return [back || PA, PB];
    }
    if (!across(B)) {
      // FROST walks just ahead of FLAME, laying the bridge (the ice runs out after 5 s: the bridge is laid fresh for them)
      PA = { why: 'frost', x: clamp(bx + 70, o.x0 - 6, o.x1 + 50), face: 1, hold: ax > o.x0 - 40 && ax < o.x1 + 30, say: 'Hold ' + wizExKey(A.id, 'act') + ' to freeze a bridge over the ink!' };
      if (back) PA = back;
      // (FLAME crosses right behind FROST, never ahead of the new ice)
      if (bx > o.x0 - 4) PB = { why: 'cross', x: ax > o.x1 + 6 ? (iced(bx + 26) ? o.x1 + 40 : bx) : Math.min(ax - 26, iced(bx + 26) ? o.x1 + 40 : bx), say: 'Stay right behind your partner on the ice!' };
      else PB = { why: 'wait', x: iced(o.x0 + 10) && iced(o.x0 + 50) && ax > bx + 20 ? o.x1 + 40 : o.x0 - 30, say: 'Cross on the ice right behind your partner!' };
    } else {
      const fx = th.x0 - 60;
      PB = { why: 'burn', x: fx, face: 1, hold: Math.abs(bx - fx) < 30 && B.face > 0, say: 'Hold ' + wizExKey(B.id, 'act') + ' to burn the thorns!' };
      PA = across(A) ? { why: 'wait', x: th.x0 - 150 } : { why: 'frost', x: o.x1 + 50, face: 1, hold: ax > o.x0 - 40 };
    }
    return [PA, PB];
  },
  hide: () => [false, false],
};

const WIZEX_LIFT = {
  key: 'lift', spell: 'lift', w: 820, say: 'LIFT, dears! Float the slab up over the wall!',
  jobs: ['Lift!', 'Ride!'], words: ['lift', 'pull'], legend: ['hold: lift the slab', 'ride it, pull the lever'], goldText: 'the lifter tires more slowly',
  build(g) {
    const x = g.x, F = WIZEXAM.floor;
    g.wall = { x0: x + 430, y0: F - 300, x1: x + 480, y1: F, kind: 'portcullis' };
    g.slab = { x: x + 310, y: F, w: 110, h: 16, dx: 0, dy: 0, lit: 0 };
    g.lever = { x: x + 620, pulled: false };
    g.focus = 1; g.tired = false; g.held = false; g.rise = 0;
    g.base = [{ x0: x - 40, y0: F, x1: x + 310, y1: F + 300 }, { x0: x + 420, y0: F, x1: x + g.w + 40, y1: F + 300 }, { x0: x + 310, y0: F + 16, x1: x + 420, y1: F + 60 }, { x0: x + 310, y0: F, x1: x + 420, y1: F + 16, under: true }];
  },
  top: () => WIZEXAM.floor - 320,
  slabRect(g) { const s = g.slab; return { x0: s.x, y0: s.y, x1: s.x + s.w, y1: s.y + s.h, dx: s.dx, dy: s.dy, src: s, slab: true }; },
  // (a stone post on the slab's back end, so a rider who wanders back doesn't step off high up)
  postRect(g) { const s = g.slab; return { x0: s.x, y0: s.y - 30, x1: s.x + 10, y1: s.y, dx: s.dx, dy: s.dy, src: s, kind: 'post' }; },
  solids(g) { const S = g.base.slice(); if (!g.wall.off) S.push(g.wall); S.push(this.slabRect(g)); if (g.slab.y < WIZEXAM.floor - 24) S.push(this.postRect(g)); return S; },
  reset(g) { g.slab.y = WIZEXAM.floor; g.slab.dy = 0; g.focus = 1; g.tired = false; },
  finish(g) { g.slab.y = WIZEXAM.floor; g.slab.dy = 0; },
  open: g => g.lever.pulled,
  step(st, g, dt, A, B) {
    const K = WIZLIFT, F = WIZEXAM.floor, s = g.slab;
    const onSlab = p => p.grounded && p.ground && p.ground.slab;
    const holding = !!A.input.act && A.grounded && !onSlab(A) && wizExCx(A) < g.wall.x0 && Math.abs(wizExCx(A) - (s.x + s.w / 2)) < K.reach;
    if (A.input.act && onSlab(A) && !g.saidRide) { g.saidRide = true; wizHint(st, A.id, 'You can\'t lift a slab you\'re standing on!', { cpu: 'Hopping off!' }); }
    if (g.tired) { g.focus = Math.min(1, g.focus + K.focus.fill * dt); if (g.focus >= K.focus.wake) { g.tired = false; Sfx.play('wizDing'); } }
    const lifting = holding && !g.tired && !g.lever.pulled;
    if (lifting) { g.focus -= K.focus.drain * (g.gold ? 0.5 : 1) * dt; if (g.focus <= 0) { g.focus = 0; g.tired = true; wizPop(st, wizExCx(A), A.y - 30, 'Puff! Rest...', '#d9c6ff', 16); Sfx.play('wizLiftTired'); } }
    else if (!g.tired) g.focus = Math.min(1, g.focus + K.focus.fill * dt);
    if (lifting && !g.held) Sfx.play('wizSpell_lift');
    g.held = lifting;
    // (nobody is squashed in the slot under a sinking slab)
    let ny = clamp(s.y + (lifting ? -K.slab.up : K.slab.sink) * dt, this.top(), F);
    for (const p of [A, B]) if (p.x + p.w > s.x && p.x < s.x + s.w && p.y >= s.y + s.h - 2) ny = Math.min(ny, Math.max(s.y, p.y - s.h));   // (it stops on a head under it)
    s.dy = ny - s.y; s.dx = 0; s.y = ny;
    s.lit = lifting ? Math.min(1, s.lit + dt * 6) : Math.max(0, s.lit - dt * 3);
    A.pendingAct = A.pendingAct && !holding;
    const S = g.prev.concat(this.solids(g));
    wizBody(A, dt, S, { ctl: (p, d) => { const real = p.input; if (real.act && p.grounded && !g.lever.pulled) p.input = NO_INPUT; try { control(p, d); } finally { p.input = real; } } });
    wizBody(B, dt, S);
    for (const p of [A, B]) if (wizExFeet(p) > F + 1) Object.assign(p, { y: F - p.h, vy: 0, grounded: true, ground: g.base[1] });   // (never inside the floor)
    for (const p of [A, B]) {
      if (!p.pendingAct) continue;
      p.pendingAct = false;
      if (!g.lever.pulled && Math.abs(wizExCx(p) - g.lever.x) < 26 && p.grounded && wizExFeet(p) > F - 2) {
        g.lever.pulled = true; g.wall.off = true; Sfx.play('wizExLever'); Sfx.play('wizDoor');
        wizPop(st, g.lever.x, F - 110, 'Clunk! The gate rises!', '#ffd23f', 18); wizSparks((g.wall.x0 + g.wall.x1) / 2, F - 150, 'lift', 14);
      }
    }
  },
  plan(st, g, A, B) {
    const F = WIZEXAM.floor, s = g.slab, w = g.wall, sc = s.x + s.w / 2, bx = wizExCx(B);
    if (g.lever.pulled) return wizExGoOn(g);
    const onSlab = B.grounded && B.ground && B.ground.slab, onWall = B.grounded && B.ground === w;
    const well = onSlab && bx > s.x + 14 && bx < s.x + s.w - 10;   // (well on it, not on its very edge: then the lift starts)
    let PA = { why: 'wait', x: s.x - 60 }, PB;
    if (bx > w.x1 - 4 && !onWall) PB = { why: 'pull', x: g.lever.x, tap: Math.abs(bx - g.lever.x) < 20 && B.grounded ? 'act' : null, say: 'Pull the lever: ' + wizExKey(B.id, 'act') };
    else if (onWall) PB = { why: 'go', x: w.x1 + 40 };
    else if (onSlab && s.y <= w.y0 - 2) { PB = { why: 'step', x: w.x0 + 34, say: 'Step onto the wall!' }; PA = { why: 'lift', x: s.x - 60, dead: 40, hold: !g.tired, say: 'Hold ' + wizExKey(A.id, 'act') + ' to lift the slab!' }; }   // (the same words: whoever lets go as they step off drops them again)
    else if (onSlab && (well || s.y < F - 20)) {
      PB = { why: 'ride', x: sc + 10, dead: 20, say: 'Ride the slab up, then step onto the wall!' };
      PA = { why: 'lift', x: s.x - 60, dead: 40, hold: !g.tired, say: 'Hold ' + wizExKey(A.id, 'act') + ' to lift the slab!' };
    }
    // (it still hangs over them: out from under it, or it comes to rest on their head and nobody can board)
    else if (wizExFeet(B) > s.y + 4 && s.y < F - 4) PB = { why: 'wait', x: s.x - 34, say: 'Let the slab come down, then step on it!' };
    else PB = { why: 'board', x: sc + 10, dead: 20, say: 'Stand on the stone slab!' };
    return [PA, PB];
  },
  hide: () => [false, false],
};

const WIZEX_GLOW = {
  key: 'glow', spell: 'glow', w: 900, say: 'GLOW, dears! It\'s pitch dark in there!',
  jobs: ['Light!', 'Climb!'], words: ['glow', 'pull'], legend: ['hold: glow, up raises it', 'climb in the light, pull'], goldText: 'the light is bigger',
  build(g) {
    const x = g.x, F = WIZEXAM.floor;
    g.dark = [x + 120, x + 770];
    g.step = { x0: x + 330, x1: x + 430, y0: F - 85, y1: F - 71, one: true, kind: 'shelf' };
    g.ledge = { x0: x + 380, x1: x + 580, y0: F - 165, y1: F - 151, one: true, kind: 'shelf' };
    g.lever = { x: x + 480, y: F - 165, pulled: false };
    g.gate = { x0: x + 650, x1: x + 666, y0: WIZEXAM.ceil, y1: F, kind: 'gate' };
    g.base = [{ x0: x - 40, y0: F, x1: x + g.w + 40, y1: F + 300 }, g.step, g.ledge];
    g.on = false; g.raise = 0; g.shadows = []; g.spawnT = 3; g.grab = [0, 0]; g.rise = 0;
  },
  solids(g) { const S = g.base.slice(); if (!g.gate.off) S.push(g.gate); return S; },
  reset(g) { g.shadows = []; g.raise = 0; g.grab = [0, 0]; },
  finish(g) { g.shadows = []; g.on = false; },
  open: g => g.lever.pulled,
  R: g => WIZGLOW.r * (g.gold ? WIZGLOW.goldK : 1),
  center(g, ox = 0, oy = 0) { const p = G.players[g.ids[0]]; return { x: p.x + ox + p.w / 2 + (p.face || 1) * 12, y: p.y + oy + p.h / 2 - 4 - g.raise }; },
  inDark: (g, p) => wizExCx(p) > g.dark[0] && wizExCx(p) < g.dark[1] && !g.lever.pulled,
  lit(g, p) {
    if (!this.inDark(g, p)) return true;
    if (!g.on) return false;
    const c = this.center(g);
    return Math.hypot(wizExCx(p) - c.x, p.y + p.h / 2 - c.y) < this.R(g) * 0.92;
  },
  step(st, g, dt, A, B) {
    const K = WIZGLOW, F = WIZEXAM.floor;
    const on = !!A.input.act;
    if (on && !g.on) Sfx.play('wizSpell_glow');
    g.on = on;
    const want = on ? (wizUp(A) ? K.raise : A.input.down ? 0 : g.raise) : 0;
    g.raise = approach(g.raise, want, K.raiseV * dt);
    A.pendingAct = false;
    for (const k of [0, 1]) g.grab[k] = Math.max(0, g.grab[k] - dt);
    const lit = this.lit(g, B);
    g.bLit = lit;
    const S = g.prev.concat(this.solids(g));
    const grabbed = (q, d, fn) => { if (g.grab[q.id] > 0) { const real = q.input; q.input = NO_INPUT; q.pendingJump = false; try { control(q, d); } finally { q.input = real; } } else fn(q, d); };
    wizBody(A, dt, S, { ctl: (q, d) => grabbed(q, d, WIZEX_NOJUMP) });
    wizBody(B, dt, S, { ctl: (q, d) => grabbed(q, d, (q2, d2) => { if (lit) control(q2, d2); else { WIZEX_NOJUMP(q2, d2); q2.vx = clamp(q2.vx, -K.creep, K.creep); } }) });
    if (B.pendingAct || A.pendingAct) {
      for (const p of [A, B]) if (p.pendingAct && !g.lever.pulled && Math.abs(wizExCx(p) - g.lever.x) < 22 && Math.abs(wizExFeet(p) - g.lever.y) < 4 && p.grounded) {
        g.lever.pulled = true; g.gate.off = true; Sfx.play('wizGlowLever'); Sfx.play('wizGlowGate');
        wizPop(st, g.lever.x, g.lever.y - 50, 'Clunk! The gate opens!', '#ffd23f', 16);
      }
      A.pendingAct = B.pendingAct = false;
    }
    // ink shadows creep in from the dark toward whoever is outside the light
    if (!g.lever.pulled && (g.spawnT -= dt) <= 0) { g.spawnT = 4.5; g.shadows.push({ x: Math.max(g.dark[0], st.cam.x) + 10, y: F - 12, vx: 0, t: 0, eye: Math.random() * 6 }); }
    const c = this.center(g), R = this.R(g);
    for (const s of g.shadows) {
      s.t += dt;
      if (s.die != null) { s.die -= dt; continue; }
      let tgt = null, bd = 1e9;
      for (const p of [A, B]) if (!this.lit(g, p) && wizExFeet(p) > F - 22) { const d = Math.abs(wizExCx(p) - s.x); if (d < bd) { bd = d; tgt = p; } }
      s.vx = approach(s.vx, tgt ? Math.sign(wizExCx(tgt) - s.x) * K.shadow.v : 0, 300 * dt);
      s.x += s.vx * dt;
      const d = Math.hypot(s.x - c.x, s.y - c.y);
      if (g.on && d < R * 0.5) { s.die = 0.4; puff(s.x, s.y, 6, 'rgba(30,20,50,0.8)'); Sfx.play('wizGlowPlink'); continue; }
      if (g.on && d < R * K.shadow.repel) s.x += Math.sign(s.x - c.x || -1) * K.shadow.push * dt;
      for (const p of [A, B]) if (s.die == null && g.grab[p.id] <= 0 && !this.lit(g, p) && Math.abs(wizExCx(p) - s.x) < 18 && wizExFeet(p) > s.y - 10) {
        g.grab[p.id] = K.grab.t; s.die = 0.4; Sfx.play('wizGlowGrab'); wizPop(st, wizExCx(p), p.y - 20, 'Grabbed! Wriggle...', '#c8b8ff', 14);
      }
      if (s.t > 14) s.die = 0.4;
    }
    g.shadows = g.shadows.filter(s => s.die == null || s.die > 0);
  },
  plan(st, g, A, B) {
    if (g.lever.pulled) return wizExGoOn(g);
    const bx = wizExCx(B), lit = this.lit(g, B), ground = B.grounded ? B.ground : null;
    let PB, spot = bx;
    if (ground === g.ledge) { spot = g.lever.x; PB = { why: 'pull', x: spot, tap: Math.abs(bx - spot) < 18 ? 'act' : null, say: 'Pull the lever: ' + wizExKey(B.id, 'act') }; }
    else if (!lit && B.grounded) PB = ground === g.step ? { why: 'dark', x: bx, say: 'Wait for the light!' } : { why: 'dark', x: Math.abs(this.center(g).x - bx) < 40 ? bx : this.center(g).x, say: 'Creep into the light!' };   // (near enough: no step after every step of the light)
    else if (ground === g.step) { spot = g.step.x0 + 75; PB = { why: 'climb', x: spot, jump: Math.abs(bx - spot) < 16, say: 'Jump up to the top shelf: ' + wizExKey(B.id, 'jump') }; }
    else if (B.grounded) { spot = (g.step.x0 + g.step.x1) / 2; PB = { why: 'climb', x: spot, dead: 20, jump: bx > g.step.x0 + 14 && bx < g.step.x1 - 14, say: 'Jump up the shelves in the light: ' + wizExKey(B.id, 'jump') }; }
    else PB = { why: 'air', x: bx };
    // the LIGHT goes under the climber's next spot (or to them, in the dark) and raises the light to their height
    const tx = !lit && !(ground && ground.one) ? bx - 12 : (B.grounded ? spot : bx) - 12;
    const PA = { why: 'light', x: clamp(tx, g.x + 40, g.gate.x0 - 30), hold: true, say: 'Hold ' + wizExKey(A.id, 'act') + ' to glow, ' + wizExKey(A.id, 'up') + ' raises the light!' };
    const want = clamp((A.y + A.h / 2 - 4) - (B.y + B.h / 2), 0, WIZGLOW.raise);
    if (g.raise < want - 10) PA.up = true; else if (g.raise > want + 10) PA.down = true;
    return [PA, PB];
  },
  hide: () => [false, false],
};

const WIZEX_SIZE = {
  key: 'size', spell: 'size', w: 820, say: 'SHRINK, dears! Through the keyhole!',
  jobs: ['Zap!', 'Shrink!'], words: ['zap', 'pull'], legend: ['down arms Shrink, then zap', 'tiny: through the keyhole'], goldText: 'sizes last longer',
  build(g) {
    const x = g.x, F = WIZEXAM.floor;
    g.door = { x0: x + 430, x1: x + 480 };
    g.top = { x0: x + 430, y0: WIZEXAM.ceil, x1: x + 480, y1: F - 40, kind: 'door' };
    g.sill = { x0: x + 430, y0: F - 28, x1: x + 480, y1: F, kind: 'door' };
    g.plug = { x0: x + 430, y0: F - 40, x1: x + 480, y1: F - 28, kind: 'plug' };
    g.stepR = { x0: x + 398, y0: F - 28, x1: x + 430, y1: F, kind: 'doorstep' };
    g.lever = { x: x + 600, pulled: false };
    g.base = [{ x0: x - 40, y0: F, x1: x + g.w + 40, y1: F + 300 }, g.stepR];
    g.sub = { zap: 0, siz: 1, size: 'normal', armed: null, armT: 0, sizeT: 0, bellT: 0, carry: false, gold: false, solids: [] };
    g.edge = {}; g.swing = 0;
  },
  solids(g, size = 'normal') { const S = g.base.slice(); if (!g.lever.pulled) { S.push(g.top, g.sill); if (size !== 'tiny') S.push(g.plug); } return S; },
  reset(g) { Object.assign(g.sub, { size: 'normal', armed: null, armT: 0, sizeT: 0 }); },
  finish(g) { this.reset(g); },
  open: g => g.lever.pulled,
  step(st, g, dt, A, B) {
    const K = WIZSIZE, sub = g.sub, F = WIZEXAM.floor;
    sub.zap = A.id; sub.siz = B.id; sub.gold = !!g.gold;
    if (wizExEdge(g.edge, A, 'up')) { sub.armed = 'grow'; sub.armT = K.arm; Sfx.play('wizSizeArm'); }
    if (wizExEdge(g.edge, A, 'down')) { sub.armed = 'shrink'; sub.armT = K.arm; Sfx.play('wizSizeArm'); }
    if (sub.armed && (sub.armT -= dt) <= 0) sub.armed = null;
    const solFor = size => g.prev.concat(this.solids(g, size));
    sub.solids = solFor(sub.size);
    if (A.pendingAct) wizExWith(st, sub, () => wizSizeZap(st));
    A.pendingAct = false;
    // the size runs out (a tiny one inside the keyhole keeps its size until there is room)
    if (sub.size !== 'normal') {
      const was = sub.sizeT;
      sub.sizeT = Math.max(0, was - dt);
      if (sub.sizeT <= K.bell && Math.ceil(sub.sizeT) !== Math.ceil(was) && sub.sizeT > 0) Sfx.play('wizSizeTick');
      if (sub.sizeT <= 0) { sub.solids = solFor('normal'); if (wizExWith(st, sub, () => wizSizeFits(st, B, 'normal')) != null) wizExWith(st, sub, () => wizSizeSet(st, 'normal')); }
    }
    wizBody(A, dt, solFor('normal'), g.lever.pulled ? {} : { ctl: WIZEX_NOJUMPDOWN });
    sub.solids = solFor(sub.size);
    wizExWith(st, sub, () => wizSizeMove(st, B, dt, sub.size));
    if (B.pendingAct && !g.lever.pulled && Math.abs(wizExCx(B) - g.lever.x) < 22 && B.grounded && wizExFeet(B) > F - 2) {
      g.lever.pulled = true; Sfx.play('wizSizeLever'); Sfx.play('wizDoor'); g.swing = 0;
      wizPop(st, g.lever.x, F - 60, 'Click! The door unlocks!', '#ffd23f', 16); wizSparks(g.door.x0 + 25, F - 60, 'size', 12);
    }
    B.pendingAct = false;
  },
  plan(st, g, A, B) {
    const sub = g.sub, ax = wizExCx(A), bx = wizExCx(B);
    const near = Math.hypot(bx - ax, (B.y + B.h / 2) - (A.y + A.h / 2)) < WIZSIZE.range - 30;
    const zap = want => (sub.armed === want ? { tap: 'act' } : want === 'shrink' ? { downTap: true } : want === 'grow' ? { upTap: true } : sub.armed ? {} : { tap: 'act' });
    if (g.lever.pulled) {
      const [PA, PB] = wizExGoOn(g);
      if (sub.size !== 'normal' && near && bx > g.door.x1 + 4) Object.assign(PA, zap('normal'), { x: ax });
      return [PA, PB];
    }
    if (sub.size === 'tiny') {
      const PB = bx < g.door.x1 + 6 ? { why: 'keyhole', x: g.door.x1 + 40, hop: true, say: 'You\'re tiny! Hop up and through the keyhole!' }
        : { why: 'pull', x: g.lever.x, tap: Math.abs(bx - g.lever.x) < 18 && B.grounded ? 'act' : null, say: 'Pull the little lever: ' + wizExKey(B.id, 'act') };
      const PA = { why: 'wait', x: g.x + 300 };
      if (sub.sizeT < 3 && bx < g.door.x0 - 4 && near) Object.assign(PA, zap('shrink'));
      return [PA, PB];
    }
    const PB = { why: 'wait', x: bx > g.x + 325 && bx < g.x + 380 ? bx : g.x + 340 };   // (about there will do: no step to and fro each time their size changes)
    const PA = { why: 'zap', x: g.x + 300, say: 'Press ' + wizExKey(A.id, 'down') + ' to arm Shrink, then zap: ' + wizExKey(A.id, 'act') };
    if (near) Object.assign(PA, zap(sub.size === 'giant' ? 'normal' : 'shrink'));
    return [PA, PB];
  },
  hide(g) { const h = [false, false]; if (g.ids && g.sub.size !== 'normal') h[g.ids[1]] = true; return h; },
};

const WIZEX_MORPH = {
  key: 'morph', spell: 'morph', w: 1150, say: 'MORPH, dears! A frog for the hedge!',
  jobs: ['Morph!', 'Shift!'], words: ['morph', 'pull'], legend: ['up / down: the shape, then cast', 'frog jumps, fish swims, pull'], goldText: 'the right shape blinks gold',
  build(g) {
    const x = g.x, F = WIZEXAM.floor;
    g.hedge = { x0: x + 330, x1: x + 360, y0: F - 190, y1: F, kind: 'hedge' };
    g.pad0 = { x0: x + 430, x1: x + 482 }; g.rope0 = x + 505;
    g.moat = { x0: x + 640, x1: x + 900 };
    g.bridge = { x0: x + 640, y0: F, x1: x + 900, y1: F + 14, kind: 'bridge', off: true };
    g.pad1 = { x0: x + 930, x1: x + 982 }; g.rope1 = x + 1005;
    g.base = [{ x0: x - 40, y0: F, x1: g.moat.x0, y1: F + 300 }, { x0: g.moat.x1, y0: F, x1: x + g.w + 40, y1: F + 300 }, { x0: g.moat.x0, y0: F + 120, x1: g.moat.x1, y1: F + 160 }];
    g.part = 0; g.wrong = 0;
    g.sub = { shape: 'plain', pools: [g.moat], shSolids: [], dashT: 0, flopT: 0, float: 0, batY: null, cast: 0, shift: 1, dial: 0, morphT: 0, gold: false };
    g.edge = {};
  },
  solids(g) { const S = g.base.slice(); if (!g.hedge.off) S.push(g.hedge); if (!g.bridge.off) S.push(g.bridge); return S; },
  reset(g) { Object.assign(g.sub, { shape: 'plain', float: 0, batY: null }); },
  finish(g) { this.reset(g); g.bridge.off = false; },
  open: g => !g.bridge.off,
  step(st, g, dt, A, B) {
    const sub = g.sub, F = WIZEXAM.floor, [ca, sh] = [A, B];
    sub.cast = ca.id; sub.shift = sh.id; sub.gold = !!g.gold;
    sub.morphT = Math.max(0, sub.morphT - dt);
    if (wizExEdge(g.edge, ca, 'up')) { sub.dial = (sub.dial + 2) % 3; Sfx.play('wizMorphDial'); }
    if (wizExEdge(g.edge, ca, 'down')) { sub.dial = (sub.dial + 1) % 3; Sfx.play('wizMorphDial'); }
    if (ca.pendingAct) wizExWith(st, sub, () => wizMorphCast(st));
    ca.pendingAct = false;
    const S = g.prev.concat(this.solids(g));
    wizBody(ca, dt, S, { ctl: WIZEX_NOJUMPDOWN });
    sub.shSolids = S;
    wizExWith(st, sub, () => wizMorphBody(st, sh, dt));
    const scx = wizExCx(sh), inMoat = x => x > g.moat.x0 && x < g.moat.x1;
    // a bat won't fly over water
    if (sub.shape === 'bat' && inMoat(scx)) { wizExWith(st, sub, () => wizMorphSet(st, 'plain')); wizPop(st, scx, sh.y - 20, 'Bats hate water! Plop!', '#d8c8ff', 14); }
    // the round plain pad turns them back
    const pad = g.part ? g.pad1 : g.pad0;
    if (sub.shape !== 'plain' && sh.grounded && scx > pad.x0 && scx < pad.x1) { wizExWith(st, sub, () => wizMorphSet(st, 'plain')); puff(scx, sh.y + sh.h / 2, 8, 'rgba(255,143,208,0.8)'); }
    // the moat: only a fish swims (three wrong goes are an Oops)
    for (const p of [ca, sh]) {
      if (!inMoat(wizExCx(p)) || wizExFeet(p) < F + 18 || (p === sh && sub.shape === 'fish')) continue;
      g.wrong++; wizStats(st).wrong = (wizStats(st).wrong || 0) + 1; Sfx.play('wizMorphGlub');
      if (p === sh) wizExWith(st, sub, () => wizMorphSet(st, 'plain'));
      const back = g.moat.x0 - 70 - (p === ca ? 40 : 0);
      if (g.wrong % 3 === 0) wizExFell(st, p, 'Glub! Oops!', back);
      else { wizPop(st, wizExCx(p), F - 30, p === sh && sub.shape !== 'plain' ? 'Glub! Wrong animal!' : 'Glub!', '#bfe0ff', 18); Object.assign(p, { x: back - p.w / 2, y: F - p.h - 2, vx: 0, vy: -200, grounded: false }); }
    }
    // the ropes
    if (sh.pendingAct && sub.shape === 'plain' && sh.grounded) {
      if (g.part === 0 && !g.hedge.off && Math.abs(scx - g.rope0) < 24) { g.hedge.off = true; Sfx.play('wizMorphRope'); Sfx.play('wizDoor'); wizPop(st, g.hedge.x0 + 15, F - 210, 'The hedge gate swings open!', '#ffd23f', 16); }
      if (g.part === 1 && g.bridge.off && Math.abs(scx - g.rope1) < 24) { g.bridge.off = false; Sfx.play('wizMorphRope'); Sfx.play('wizDoor'); wizPop(st, (g.moat.x0 + g.moat.x1) / 2, F - 60, 'Down comes the drawbridge!', '#ffd23f', 16); }
    }
    sh.pendingAct = false;
    // on to the moat, once both are through the hedge
    if (g.part === 0 && g.hedge.off && [A, B].every(p => wizExCx(p) > g.hedge.x1 + 10)) {
      g.part = 1; wizNews(st, 'And now a FISH for the moat!', false, 2.6);
      wizHint(st, A.id, 'Turn your partner into a fish: ' + wizExKey(A.id, 'up') + ' ' + wizExKey(A.id, 'down') + ' and ' + wizExKey(A.id, 'act'), { cpu: 'Fish time!' });
    }
  },
  plan(st, g, A, B) {
    const sub = g.sub, F = WIZEXAM.floor, [ca, sh] = [A, B], sx = wizExCx(sh);
    const near = Math.hypot(sx - wizExCx(ca), sh.y - ca.y) < WIZMORPH.range - 20;
    const dialTo = want => { const i = WIZMORPH.shapes.indexOf(want); return sub.dial === i ? null : (i - sub.dial + 3) % 3 === 1 ? { downTap: true } : { upTap: true }; };
    const cast = (want, ok) => { if (!ok || sub.shape === want) return {}; return dialTo(want) || (sub.morphT <= 0 ? { tap: 'act' } : {}); };
    const say = (w) => 'Turn your partner into a ' + w + ': ' + wizExKey(ca.id, 'up') + ' / ' + wizExKey(ca.id, 'down') + ' picks, ' + wizExKey(ca.id, 'act') + ' casts';
    if (g.part === 0) {
      const hx = g.hedge.x0, jx = hx - 100, padC = (g.pad0.x0 + g.pad0.x1) / 2;
      if (g.hedge.off) return [{ why: 'go', x: g.hedge.x1 + 50 }, { why: 'go', x: g.hedge.x1 + 90 }];
      let PS, PC;
      if (sx > g.hedge.x1) PS = sub.shape !== 'plain' ? { why: 'pad', x: padC } : { why: 'rope', x: g.rope0, tap: Math.abs(sx - g.rope0) < 20 && sh.grounded ? 'act' : null, say: 'Pull the rope: ' + wizExKey(sh.id, 'act') };
      else if (sub.shape === 'frog') {
        if (!sh.grounded) PS = { why: 'leap', x: padC };
        else if (sx > jx - 10) PS = { why: 'leap', x: padC, jump: 'tap', right: true };   // (right at the hedge it still gets over, holding on)
        else PS = { why: 'frog', x: jx, dead: 3, say: 'Froggy! A run-up, then jump the hedge: ' + wizExKey(sh.id, 'jump') };
      } else PS = { why: 'wait', x: hx - 120 };
      PC = sx > g.hedge.x1 ? { why: 'wait', x: hx - 60 } : Object.assign({ why: 'morph', x: hx - 190, say: say('frog') }, cast('frog', sx < hx && near));
      return [PC, PS];
    }
    const mx0 = g.moat.x0, mx1 = g.moat.x1;
    if (!g.bridge.off) return wizExGoOn(g);
    const inW = sx > mx0 && sx < mx1 && wizExFeet(sh) > F - 6;   // (a fish floats at the top)
    let PS;
    if (sx > mx1 + 4 && !inW) PS = sub.shape !== 'plain' ? { why: 'pad', x: (g.pad1.x0 + g.pad1.x1) / 2 } : { why: 'rope', x: g.rope1, tap: Math.abs(sx - g.rope1) < 20 && sh.grounded ? 'act' : null, say: 'Pull the drawbridge rope: ' + wizExKey(sh.id, 'act') };
    else if (sub.shape === 'fish') PS = inW ? { why: 'swim', x: mx1 + 80, up: sx > mx0 + 30, say: 'Swim across, ' + wizExKey(sh.id, 'up') + ' leaps out!' }
      : { why: 'flop', x: sx > mx0 ? mx1 + 80 : mx0 + 60 };   // (in the middle of the leap out: on to the far bank, not back)
    else PS = { why: 'wait', x: mx0 - 40 };
    const PC = sx > mx1 ? { why: 'wait', x: mx0 - 60 } : Object.assign({ why: 'morph', x: mx0 - 110, say: say('fish') }, cast('fish', sx < mx0 + 4 && near));
    return [PC, PS];
  },
  hide(g) { const h = [false, false]; if (g.ids && g.sub.shape !== 'plain') h[g.sub.shift] = true; return h; },
};

const WIZEX_SHIELD = {
  key: 'shield', spell: 'shield', w: 900, say: 'SHIELD, dears! It\'s raining ink bolts!',
  jobs: ['Shield!', 'Zap!'], words: ['shield', 'zap'], legend: ['hold: bubble, up tilts it', 'up / down aims, zap the seals'], goldText: 'the bubble lasts longer',
  build(g) {
    const x = g.x, F = WIZEXAM.floor;
    g.zone = [x + 150, x + 770];
    g.door = { x0: x + 780, x1: x + 806, y0: WIZEXAM.ceil, y1: F, kind: 'seals' };
    g.seals = [F - 20, F - 80, F - 140].map(y => ({ x: x + 778, y, hit: false }));
    g.spot = x + 464;
    g.base = [{ x0: x - 40, y0: F, x1: x + g.w + 40, y1: F + 300 }];
    Object.assign(g, { on: false, bar: 1, popped: false, tilt: 'fwd', aim: 3, restT: 0, bolts: [], rain: [], rainT: 1.2, knockAt: [-99, -99], edge: {}, swing: 0 });
  },
  solids(g) { const S = g.base.slice(); if (!this.open(g)) S.push(g.door); return S; },
  reset(g) { Object.assign(g, { bar: 1, popped: false, on: false, rain: [], bolts: [], rainT: 1.2 }); },
  finish(g) { g.rain = []; g.bolts = []; g.on = false; },
  open: g => g.seals.every(s => s.hit),
  c(A) { return { x: wizExCx(A), y: A.y + A.h / 2 - 6 }; },
  inB(g, A, p) { if (!g.on) return false; const c = this.c(A); return Math.hypot(wizExCx(p) - c.x, p.y + p.h / 2 - c.y) < WIZSH.r - 6; },
  mouth: B => ({ x: wizExCx(B) + 12, y: B.y + 6 }),
  pop(st, g, A) { const c = this.c(A); g.on = false; g.popped = true; g.bar = 0; wizPop(st, c.x, c.y - 60, 'Crack!', '#ffd23f', 20); Sfx.play('wizShCrack'); for (let i = 0; i < 10; i++) puff(c.x + Math.cos(i) * WIZSH.r, c.y + Math.sin(i) * WIZSH.r, 4, 'rgba(255,220,100,0.8)'); },
  knock(st, g, p) {
    const back = g.zone[0] - 60, other = g.knockAt[1 - p.id];
    g.knockAt[p.id] = st.phT; Sfx.play('wizShKnock');
    if (st.phT - other < WIZSH.both) { g.knockAt = [-99, -99]; wizExFell(st, p, 'Splat! Both of you. Oops!', back); return; }
    wizPop(st, wizExCx(p), p.y - 20, 'Splat! Back to the door.', '#c8b8ff', 15);
    Object.assign(p, { x: back - p.w / 2, y: WIZEXAM.floor - p.h - 2, vx: 0, vy: -220, grounded: false, inked: 1.5 });
  },
  step(st, g, dt, A, B) {
    const K = WIZSH, F = WIZEXAM.floor, drainT = K.drain * 1.9 * (g.gold ? 1.6 : 1);
    const want = !!A.input.act && !g.popped && !this.open(g);
    if (want && !g.on) Sfx.play('wizShUp');
    g.on = want;
    if (g.on) { g.bar -= dt / drainT; if (g.bar <= 0) this.pop(st, g, A); }
    else { g.bar = Math.min(1, g.bar + dt / K.refill); if (g.popped && g.bar >= 1) { g.popped = false; Sfx.play('wizShReady'); } }
    g.tilt = g.on && wizUp(A) ? 'up' : 'fwd';
    A.pendingAct = false;
    if (wizExEdge(g.edge, B, 'up')) { g.aim = Math.max(0, g.aim - 1); Sfx.play('wizShAim'); }
    if (wizExEdge(g.edge, B, 'down')) { g.aim = Math.min(4, g.aim + 1); Sfx.play('wizShAim'); }
    g.restT = Math.max(0, g.restT - dt);
    if (B.pendingAct && !this.open(g)) {
      const m = this.mouth(B);
      if (g.restT > 0) { /* resting */ }
      else if (!this.inB(g, A, B)) { wizPop(st, m.x, m.y - 20, 'Fizzle! Get in the bubble.', '#ffffff', 14); Sfx.play('wizShFizz'); g.restT = K.rest; }
      else { const a = Math.atan(K.aims[g.aim]); g.bolts.push({ x: m.x, y: m.y, vx: Math.cos(a) * K.bolt, vy: Math.sin(a) * K.bolt, t: 0 }); g.restT = K.rest; wizStats(st).bolts = (wizStats(st).bolts || 0) + 1; Sfx.play('wizShZap'); }
    }
    B.pendingAct = false;
    const S = g.prev.concat(this.solids(g));
    for (const p of [A, B]) { const slow = p === A && g.on ? 0.55 : 1; wizBody(p, dt, S, { ctl: (q, d) => { WIZEX_NOJUMPDOWN(q, d); const m = PHYS.maxRun * slow; q.vx = clamp(q.vx, -m, m); } }); }
    // ink drops from the ceiling (a ripple first), on whoever is in the hall
    const inZone = p => wizExCx(p) > g.zone[0] && wizExCx(p) < g.zone[1];
    if (!this.open(g) && (inZone(A) || inZone(B)) && (g.rainT -= dt) <= 0) {
      g.rainT = 1.15 * (g.gold ? 1.4 : 1) * (0.85 + Math.random() * 0.3);
      const ps = [A, B].filter(inZone), p = ps[Math.floor(Math.random() * ps.length)];
      g.rain.push({ x: clamp(wizExCx(p) + (Math.random() * 100 - 50), g.zone[0], g.zone[1]), y: WIZEXAM.ceil + 6, warn: K.warn, vy: 0 });
      Sfx.play('wizShWarn');
    }
    const c = this.c(A);
    for (const r of g.rain) {
      if (r.warn > 0) { r.warn -= dt; continue; }
      r.vy = Math.min(520, r.vy + 900 * dt); r.y += r.vy * dt;
      if (g.on && Math.hypot(r.x - c.x, r.y - c.y) < K.r) {
        const ang = Math.atan2(r.y - c.y, r.x - c.x), patch = g.tilt === 'up' && ang < -Math.PI / 4 && ang > -3 * Math.PI / 4;
        r.dead = true; wizStats(st).blocks = (wizStats(st).blocks || 0) + 1;
        if (patch) { Sfx.play('wizShBounce'); wizSparks(r.x, r.y, 'shield', 6); }
        else { g.bar -= K.hit; Sfx.play('wizShBlock'); if (g.bar <= 0) this.pop(st, g, A); }
        continue;
      }
      for (const p of [A, B]) if (!r.dead && r.x > p.x - 6 && r.x < p.x + p.w + 6 && r.y > p.y - 6 && r.y < p.y + p.h && !this.inB(g, A, p)) { r.dead = true; this.knock(st, g, p); }
      if (!r.dead && r.y > F) { r.dead = true; puff(r.x, F - 4, 6, 'rgba(30,24,50,0.85)'); Sfx.play('wizExSplat'); }
    }
    g.rain = g.rain.filter(r => !r.dead);
    // the zapper's bolts: into the seals
    for (const b of g.bolts) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.t += dt;
      for (const s of g.seals) if (!s.hit && !b.dead && Math.hypot(b.x - s.x, b.y - s.y) < K.gemR) {
        s.hit = true; b.dead = true; burst(s.x, s.y, '#ffc93c', 10); Sfx.play('wizShHit'); wizPop(st, s.x - 24, s.y - 24, 'Crack!', '#ffd23f', 16);
        if (this.open(g)) { Sfx.play('wizShFall'); Sfx.play('wizDoor'); wizPop(st, g.door.x0, F - 200, 'The seals break! The door opens!', '#ffd23f', 18); g.rain = []; }
      }
      if (!b.dead && b.x > g.door.x0 - 2) { b.dead = true; puff(b.x, b.y, 4, 'rgba(180,220,255,0.8)'); }
      if (b.t > 1.5 || b.y > F) b.dead = true;
    }
    g.bolts = g.bolts.filter(b => !b.dead);
  },
  plan(st, g, A, B) {
    if (this.open(g)) return wizExGoOn(g);
    const K = WIZSH, ax = wizExCx(A), bx = wizExCx(B), inB = this.inB(g, A, B), z0 = g.zone[0];
    const PA = { why: 'shield', x: g.spot - 34, hold: (ax > z0 - 70 || bx > z0 - 40) && !g.popped, say: 'Hold ' + wizExKey(A.id, 'act') + ' for the bubble, ' + wizExKey(A.id, 'up') + ' tilts it up to bounce the drops!' };
    PA.up = PA.hold;
    if (g.popped) Object.assign(PA, { x: Math.min(ax, z0 - 40), hold: false, up: false });
    let PB;
    if (!g.on && bx < z0 - 20) PB = { why: 'wait', x: z0 - 40 };
    else if (!inB) PB = { why: 'bubble', x: ax + 26, say: 'Stay in the bubble!' };
    else {
      PB = { why: 'zap', x: Math.min(g.spot, ax + 30), say: 'Aim with ' + wizExKey(B.id, 'up') + ' / ' + wizExKey(B.id, 'down') + ', zap the seals: ' + wizExKey(B.id, 'act') };
      const seal = g.seals.find(s => !s.hit), m = this.mouth(B);
      if (seal && Math.abs(bx - g.spot) < 50) {
        const dist = seal.x - m.x, slope = (seal.y - m.y) / dist;
        let best = 0; K.aims.forEach((a, i) => { if (Math.abs(a - slope) < Math.abs(K.aims[best] - slope)) best = i; });
        if (g.aim > best) PB.upTap = true; else if (g.aim < best) PB.downTap = true;
        else if (Math.abs(K.aims[best] - slope) * dist < 18 && g.restT <= 0) PB.tap = 'act';
      }
    }
    return [PA, PB];
  },
  hide: () => [false, false],
};

const WIZEX_DOOR = {
  key: 'door', spell: 'door', w: 1000, say: 'DOOR, dears! The stairs are broken: draw a way up!',
  jobs: ['Draw!', 'Jump!'], words: ['door', 'pull'], legend: ['up / down picks a plate, stamp doors', 'walk through, pull the rope'], goldText: 'doors last longer',
  build(g) {
    const x = g.x, F = WIZEXAM.floor;
    g.land = { x0: x + 520, x1: x + 860, y0: F - 170, y1: F, kind: 'landing' };
    g.plates = [{ x: x + 200, y: F }, { x: x + 330, y: F }, { x: x + 640, y: F - 170 }];
    g.ladder = x + 506; g.rope = x + 790; g.roped = false; g.drop = 0;
    // (rubble steps down the landing's far side: whoever drops off it can climb back up to the rope)
    g.rub = [{ x0: x + 860, x1: x + 910, y0: F - 115, y1: F, kind: 'rubble' }, { x0: x + 910, x1: x + 960, y0: F - 60, y1: F, kind: 'rubble' }];
    g.base = [{ x0: x - 40, y0: F, x1: x + g.w + 40, y1: F + 300 }, g.land, ...g.rub];
    Object.assign(g, { sel: null, inD: null, outD: null, inside: 0, edge: {}, saidNot: 0 });
  },
  solids(g) { return g.base; },
  reset(g) { g.inD = g.outD = null; },
  finish(g) { g.inD = g.outD = null; },
  open: g => g.roped,
  reach(g, A) { const cx = wizExCx(A), cy = A.y + A.h / 2; return g.plates.filter(q => Math.hypot(q.x - cx, q.y - 12 - cy) < WIZPO.reach + 10).sort((a, b) => a.x - b.x); },
  selQ(g, A, reach) { if (g.sel && reach.includes(g.sel)) return g.sel; let best = null, bd = 1e9; for (const q of reach) { const k = Math.hypot(q.x - wizExCx(A), (q.y - wizExFeet(A)) * 0.5); if (k < bd) { bd = k; best = q; } } return (g.sel = best); },
  onLadder(g, A) { return g.roped && Math.abs(wizExCx(A) - g.ladder) < 14 && wizExFeet(A) > g.land.y0 - 2 && wizExFeet(A) <= WIZEXAM.floor + 2; },
  stamp(st, g, A, life) {
    if (g.inD && g.outD) { g.inD = g.outD = null; Sfx.play('wizPoClear'); wizPop(st, wizExCx(A), A.y - 24, 'Wiped!', '#ffffff', 14); return; }
    const q = this.selQ(g, A, this.reach(g, A));
    if (!q) { wizPop(st, wizExCx(A), A.y - 24, 'No plate in reach!', '#ffffff', 14); return; }
    if (g.inD && g.inD.q === q) { g.inD = null; Sfx.play('wizPoClear'); wizPop(st, q.x, q.y - 56, 'Wiped!', '#ffffff', 14); return; }   // (a lone door on the wrong plate: the same press takes it off again)
    const door = { q, t: life };
    if (!g.inD) g.inD = door; else { g.outD = door; g.inD.t = life; }
    wizStats(st).doors = (wizStats(st).doors || 0) + 1; Sfx.play(g.outD ? 'wizPoOut' : 'wizPoIn'); wizSparks(q.x, q.y - 20, 'door', 10);
  },
  step(st, g, dt, A, B) {
    const K = WIZPO, F = WIZEXAM.floor, life = K.life * (g.gold ? 2 : 1);
    if (g.outD) { g.inD.t -= dt; if (g.inD.t <= 0) { g.inD = g.outD = null; Sfx.play('wizPoClear'); } }
    g.inside = Math.max(0, g.inside - dt); g.saidNot = Math.max(0, g.saidNot - dt);
    const onL = this.onLadder(g, A);
    const reach = this.reach(g, A), q0 = this.selQ(g, A, reach);
    const eu = wizExEdge(g.edge, A, 'up'), ed = wizExEdge(g.edge, A, 'down');
    if (!onL && reach.length) {
      const i = reach.indexOf(q0), n = reach.length;
      if (eu) { g.sel = reach[(i + n - 1) % n]; Sfx.play('wizPoTick'); }
      if (ed) { g.sel = reach[(i + 1) % n]; Sfx.play('wizPoTick'); }
    }
    if (A.pendingAct) this.stamp(st, g, A, life);
    A.pendingAct = false;
    const S = g.prev.concat(this.solids(g));
    // (both can climb it: a RUNNER who dropped off the landing again needs it as well)
    const climb = p => {
      if (!this.onLadder(g, p)) return false;
      const up = wizUp(p), dn = !!p.input.down;
      if (up || dn) {
        p.pendingJump = false; p.vx = 0; p.vy = 0; p.x = g.ladder - p.w / 2; p.y += (up ? -1 : 1) * K.climb * dt; p.grounded = false; p.ground = null;
        if (wizExFeet(p) <= g.land.y0) { p.y = g.land.y0 - p.h; p.x = g.land.x0 + 2; p.grounded = true; p.ground = g.land; }
        if (wizExFeet(p) > F) { p.y = F - p.h; p.grounded = true; }
        return true;
      }
      if (!p.grounded && wizExFeet(p) < F - 2) { p.vx = 0; p.vy = 0; return true; }
      return false;
    };
    if (!climb(A)) wizBody(A, dt, S, { ctl: WIZEX_NOJUMPDOWN });
    if (B.pendingAct && !g.roped && Math.abs(wizExCx(B) - g.rope) < 24 && B.grounded && B.ground === g.land) { g.roped = true; Sfx.play('wizPoRope'); wizPop(st, g.rope, g.land.y0 - 60, 'The ladder drops!', '#ffd23f', 16); }
    B.pendingAct = false;
    const vx0 = B.vx;
    if (!climb(B)) wizBody(B, dt, S);
    if (g.inD && g.outD) for (const k of ['inD', 'outD']) { const q = g[k].q; if (Math.abs(wizExCx(A) - q.x) < 10 && Math.abs(wizExFeet(A) - q.y) < 4 && g.saidNot <= 0) { g.saidNot = 1.5; wizPop(st, q.x, q.y - 56, 'Not you, dear!', '#ffffff', 14); } }
    if (g.inD && g.outD && g.inside <= 0) {
      const q = g.inD.q;
      if (Math.abs(wizExCx(B) - q.x) < 10 && Math.abs(wizExFeet(B) - q.y) < 6) {
        const o = g.outD.q, v = vx0 || (B.face || 1) * 120;
        wizStats(st).trips = (wizStats(st).trips || 0) + 1; Sfx.play('wizPoWhoosh'); puff(wizExCx(B), B.y + B.h / 2, 8, 'rgba(111,108,255,0.8)');
        Object.assign(B, { x: o.x - B.w / 2 + (v >= 0 ? 14 : -14), y: o.y - B.h, vx: v, vy: 0, grounded: true, ground: null });
        g.inside = 0.5; puff(o.x, o.y - 20, 8, 'rgba(220,220,240,0.9)');
      }
    }
  },
  plan(st, g, A, B) {
    const onLand = p => (p.grounded ? p.ground === g.land : wizExCx(p) > g.land.x0 && wizExCx(p) < g.land.x1 && wizExFeet(p) < g.land.y0 + 4), [, P1, P2] = g.plates,   // (in the middle of a hop counts too)
      ax = wizExCx(A), bx = wizExCx(B), stand = g.x + 400;
    if (g.roped) {
      const PA = onLand(A) || ax > g.land.x1 ? { why: 'go', x: g.x + g.w + 20 } : this.onLadder(g, A) ? { why: 'climb', x: g.ladder, up: true, say: 'Climb the ladder: ' + wizExKey(A.id, 'up') } : { why: 'ladder', x: g.ladder, dead: 4, say: 'Climb the ladder: ' + wizExKey(A.id, 'up') };
      const PB = !onLand(B) && bx < g.land.x0 + 8 ? (this.onLadder(g, B) ? { why: 'climb', x: g.ladder, up: true } : { why: 'ladder', x: g.ladder, dead: 4, say: 'Climb the ladder: ' + wizExKey(B.id, 'up') }) : onLand(A) || ax > g.land.x1 ? { why: 'go', x: g.x + g.w + 56 } : { why: 'wait', x: g.land.x1 - 30 };
      return [PA, PB];
    }
    if (!onLand(B) && bx > g.land.x1 - 4) return [{ why: 'wait', x: stand }, { why: 'back', x: g.rope, hop: true, say: 'Climb back up the rubble to the rope!' }];
    if (onLand(B)) return [{ why: 'wait', x: stand }, { why: 'rope', x: g.rope, tap: Math.abs(bx - g.rope) < 18 ? 'act' : null, say: 'Pull the rope for the ladder: ' + wizExKey(B.id, 'act') }];
    const good = g.inD && g.outD && g.outD.q === P2 && g.inD.q !== P2;
    const PB = good ? { why: 'door', x: g.inD.q.x + (bx < g.inD.q.x ? 40 : -40), say: 'Walk into the IN door!' } : { why: 'wait', x: g.x + 260 };
    const PA = { why: 'draw', x: stand, say: wizExKey(A.id, 'up') + ' / ' + wizExKey(A.id, 'down') + ' picks a plate, ' + wizExKey(A.id, 'act') + ' stamps: IN down here, then OUT up top' };
    if (!good && Math.abs(ax - stand) < 30) {
      const reach = this.reach(g, A), sel = this.selQ(g, A, reach);
      const want = g.outD ? null : g.inD ? (g.inD.q === P2 ? null : P2) : P1;
      if (!want) PA.tap = 'act';
      else if (sel !== want && reach.includes(want)) Object.assign(PA, reach.indexOf(want) < reach.indexOf(sel) ? { upTap: true } : { downTap: true });
      else if (sel === want) PA.tap = 'act';
    }
    return [PA, PB];
  },
  hide: () => [false, false],
};

const WIZEX_DASH = {
  key: 'dash', spell: 'zoom', w: 2560, say: 'RUN, dears! The bridge is coming down!', chase: true,
  jobs: ['Run!', 'Run!'], words: ['zap', 'zap'], legend: ['run, jump, zap it back', 'run, jump, zap it back'], goldText: 'your zaps push it back further',
  // the old stone bridge between two towers, in the storm: decks [from, to, how high], holes in between
  decks: [[-40, 330, 0], [420, 720, 22], [812, 1030, 60], [1122, 1380, 24], [1466, 1640, 66], [1732, 2010, 30], [2100, 2600, 0]],
  hands: [[590, 1], [1290, 3], [1890, 5]], stones: [[250, 0], [930, 2], [1560, 4], [2230, 6]],
  build(g) {
    const F = WIZEXAM.floor;
    g.dk = this.decks.map(([a, b, h], k) => ({ x0: g.x + a, x1: g.x + b, y0: F - h, y1: F + 420, kind: 'deck', k }));
    g.hands = this.hands.map(([x, k]) => ({ x: g.x + x, y: F - this.decks[k][2], t: -1 }));
    g.stones = this.stones.map(([x, k]) => ({ x: g.x + x, y: F - this.decks[k][2], t: -1 }));
    g.zaps = []; g.cool = [0, 0]; g.wet = [0, 0]; g.air = [null, null]; g.zapN = 0; g.recoil = 0;
  },
  solids(g) { return g.dk.concat(g.hands.filter(h => h.t > 0.5 && !h.off).map(h => ({ x0: h.x - 20, x1: h.x + 20, y0: h.y - 30, y1: h.y, kind: 'hand' }))); },
  reset(g) { for (const h of g.hands) { h.t = -1; h.off = false; } for (const s of g.stones) s.t = -1; g.zaps = []; g.air = [null, null]; g.recoil = 0; },
  finish(g) { this.reset(g); for (const h of g.hands) h.off = true; g.fell = 0.001; },
  open: () => true,
  step(st, g, dt, A, B) {
    const F = WIZEXAM.floor, ph = st.ph, ps = [A, B];
    g.recoil = Math.max(0, g.recoil - dt);
    // the ink's hands slap down across the stones (an arm goes up first), gargoyles come off the towers (a shadow first)
    const S = g.prev.concat(this.solids(g)), lead = Math.max(wizExCx(A), wizExCx(B));
    for (const h of g.hands) {
      if (h.t < 0) { if (lead > h.x - 330) { h.t = 0; Sfx.play('wizExSpit'); } continue; }
      const was = h.t; h.t += dt;
      if (was <= 0.5 && h.t > 0.5) { Sfx.play('wizExSlam'); if (!reduceMotion) G.shake = Math.max(G.shake, 0.16); for (const p of ps) if (!g.air[p.id] && Math.abs(wizExCx(p) - h.x) < 34 && wizExFeet(p) > h.y - 40) { p.x = h.x - 20 - p.w; knock(p, -170, -200, 0.45, 0); wizPop(st, wizExCx(p), p.y - 20, 'Slap!', '#cfe8f4', 18); Sfx.play('wizExSplat'); } }
    }
    for (const s of g.stones) {
      if (s.t < 0) { if (lead > s.x - 250) { s.t = 0; Sfx.play('wizShWarn'); } continue; }
      const was = s.t; s.t += dt;
      if (was < 0.9 && s.t >= 0.9) { Sfx.play('wizExSlam'); Sfx.play('wizExCrash'); if (!reduceMotion) G.shake = Math.max(G.shake, 0.2); for (const p of ps) if (!g.air[p.id] && Math.abs(wizExCx(p) - s.x) < 34 && wizExFeet(p) > s.y - 60) { knock(p, wizExCx(p) < s.x ? -150 : 150, -240, 0.5, 0); wizPop(st, wizExCx(p), p.y - 20, 'Bonk!', '#ffffff', 18); } }
    }
    for (const p of ps) {
      const id = p.id, a = g.air[id];
      g.cool[id] = Math.max(0, g.cool[id] - dt);
      if (a) {   // (fell in: an ink bubble carries them over to the next stones and pops)
        a.t += dt; const k = Math.min(1, a.t / 0.9), e = k * k * (3 - 2 * k);
        Object.assign(p, { x: a.x0 + (a.x1 - a.x0) * e - p.w / 2, y: a.y0 + (a.y1 - a.y0) * e - Math.sin(e * Math.PI) * 70 - p.h, vx: 0, vy: 0, grounded: false }); p.pendingAct = p.pendingJump = false;
        if (k >= 1) { g.air[id] = null; p.ground = null; puff(wizExCx(p), p.y + p.h / 2, 10, 'rgba(30,44,60,0.85)'); Sfx.play('wizExPop'); }
        continue;
      }
      if (p.pendingAct && g.cool[id] <= 0) {   // (over the shoulder, a spell at the Blot: it flinches)
        const keys = ['zoom', 'brew', 'glow', 'size', 'flame', 'shield', 'frost', 'morph'], key = keys[g.zapN++ % keys.length];
        g.zaps.push({ x: wizExCx(p) - 14, y: p.y + 8, t: 0, key }); g.cool[id] = 0.8; Sfx.play('wizShZap'); wizStats(st).bolts = (wizStats(st).bolts || 0) + 1;
      }
      p.pendingAct = false;
      wizBody(p, dt, S);
      if (wizExFeet(p) > F + 70) {
        const cx = wizExCx(p), nx = g.dk.find(d => d.x0 > cx - 6) || g.dk[g.dk.length - 1];
        g.air[id] = { t: 0, x0: cx, y0: wizExFeet(p), x1: nx.x0 + 36, y1: nx.y0 }; p.inked = 1.5; Sfx.play('wizExGloop');
        if (++g.wet[id] % 2 === 0) wizOops(st, p, { still: true, word: 'Gloop! Oops!', kind: 'ink', at: { x: cx, y: F - 20 } }); else wizPop(st, cx, F - 20, 'Gloop!', '#cfe8f4', 20);
      }
    }
    for (const z of g.zaps) { z.t += dt; z.x -= 720 * dt; if (z.x < ph.blot + 30) { z.dead = true; g.recoil = 0.35; ph.flinch = 0.4; wizSparks(ph.blot + 40, z.y, z.key, 10); Sfx.play('wizExBounce'); wizStats(st).blocks = (wizStats(st).blocks || 0) + 1; } }
    g.zaps = g.zaps.filter(z => !z.dead);
  },
  // how fast the Blot comes on the bridge: always right behind them
  pace(g, gap) { return g.recoil > 0 ? (g.gold ? -260 : -150) : gap > 520 ? 330 : gap > 380 ? 236 : gap > 270 ? 200 : gap > 170 ? 160 : 96; },
  plan(st, g, A, B) {
    const S = this.solids(g), end = g.x + g.w;
    return [A, B].map((p, i) => {
      const cx = wizExCx(p), P = { why: 'run', x: end + 20 + i * 36, say: 'Run and jump: ' + wizExKey(p.id, 'jump') + '! Zap it back: ' + wizExKey(p.id, 'act') };
      if (g.air[p.id]) return P;
      const d = g.dk.find(q => cx > q.x0 - 16 && cx < q.x1 + 16), hand = S.find(q => q.kind === 'hand' && q.x0 > cx - 4 && q.x0 - cx < 62);
      if (p.grounded && ((d && d.k < g.dk.length - 1 && d.x1 - cx < 34) || hand)) P.jump = true;
      const s = g.stones.find(q => q.t >= 0 && q.t < 0.9 && Math.abs(q.x - cx) < 60);
      if (s && s.x > cx && s.t < 0.75 && s.x - cx > 26) P.x = cx;   // (wait half a step: it lands in front of them)
      if (cx - st.ph.blot < 430 && g.cool[p.id] <= 0) P.tap = 'act';
      return P;
    });
  },
  hide(g) { return [!!g.air[0], !!g.air[1]]; },
};

const WIZEX_BROOM = {
  key: 'broom', spell: 'zoom', w: 1950, say: 'ZOOM, dears! Out of the window, onto the broom!',
  jobs: ['Steer!', 'Kick!'], words: ['steer', 'kick'], legend: ['up climbs, down dives', 'kick: a steady beat'], goldText: 'the broom levels out by itself',
  build(g) {
    const x = g.x, F = WIZEXAM.floor;
    g.mountX = x + 200; g.endX = x + 1860;
    g.items = [
      { kind: 'ring', x: x + 330, y: F - 150 },
      { kind: 'curtain', x: x + 520, w: 56, bottom: F - 150 },
      { kind: 'ring', x: x + 730, y: F - 190 },
      { kind: 'pillar', x: x + 940, w: 56, top: F - 170 },
      { kind: 'ring', x: x + 1150, y: F - 160 },
      { kind: 'curtain', x: x + 1360, w: 56, bottom: F - 170 },
      { kind: 'ring', x: x + 1570, y: F - 180 },
      { kind: 'wall', x: x + 1760, w: 30, gap0: F - 270, gap1: F - 120 },
    ];
    g.base = [{ x0: x - 40, y0: F, x1: x + g.w + 40, y1: F + 300 }];
    g.sub = { x: g.mountX + 40, y: F - 110, v: 0, vy: 0, live: 0, sinceKick: 0, kickAnim: 0, grounded: false, spin: 0, grace: 0, hot: 0, kicks: [], t: 0, steer: 0, kick: 1, mode: 'mount', modeT: 0, swing: 0 };
    g.safe = { x: g.mountX + 40, y: F - 150 }; g.bonkN = 0; g.bonkAt = null; g.tow = 0;
  },
  solids(g) { return g.base; },
  reset(g) { const b = g.sub; Object.assign(b, { x: g.safe.x, y: g.safe.y, v: 0, vy: 0, live: 0, spin: 0, grace: 1.5, hot: 0, kicks: [] }); if (b.mode !== 'mount') b.mode = 'wait'; },
  finish() {},
  open: g => g.sub.mode === 'done',
  target(g) {
    const b = g.sub, F = WIZEXAM.floor, K = WIZBROOM.box;
    const o = g.items.find(q => q.kind !== 'ring' && q.x + q.w / 2 > b.x + K.x0 - 10);
    if (!o) return { y: F - 190 };
    if (o.kind === 'curtain') return { y: o.bottom + K.top + 22, o };
    if (o.kind === 'pillar') return { y: o.top - K.bot - 26, o };
    return { y: (o.gap0 + o.gap1) / 2 + (K.top - K.bot) / 2, o };
  },
  seat(g, A, B) {
    const b = g.sub;
    for (const [p, sx] of [[A, 24], [B, -26]]) Object.assign(p, { x: b.x + sx - p.w / 2, y: b.y - 2 - p.h, vx: 0, vy: 0 });
  },
  bonk(st, g) {
    const b = g.sub;
    if (!wizTeamOops(st, { word: 'Splat! Ink!', x: b.x, y: b.y - 40, kind: 'broom' })) return;
    b.spin = WIZBROOM.spinT; Sfx.play('wizBroomBonk');
    if (g.bonkAt === g.safe.x) g.bonkN++; else { g.bonkAt = g.safe.x; g.bonkN = 1; }
    wizExMissed(st);
  },
  step(st, g, dt, A, B) {
    const K = WIZBROOM, F = WIZEXAM.floor, b = g.sub;
    b.steer = A.id; b.kick = B.id; b.t += dt; b.modeT += dt;
    b.hot = Math.max(0, b.hot - dt); b.grace = Math.max(0, b.grace - dt); b.sinceKick += dt; b.kickAnim = Math.max(0, b.kickAnim - dt);
    if (b.mode === 'mount') {
      const S = g.prev.concat(this.solids(g));
      for (const p of [A, B]) { p.pendingAct = false; wizBody(p, dt, S); if (p.x + p.w > g.mountX + 60) { p.x = g.mountX + 60 - p.w; p.vx = Math.min(0, p.vx); } }
      if ([A, B].every(p => wizExCx(p) > g.mountX - 40)) {
        b.mode = 'wait'; b.modeT = 0; Sfx.play('wizWhoosh');
        wizHint(st, B.id, 'Kick to fly! ' + wizExKey(B.id, 'act') + ', a steady beat', { cpu: 'Hold on, here we go!' });
        wizHint(st, A.id, 'Steer with ' + wizExKey(A.id, 'up') + ' / ' + wizExKey(A.id, 'down') + '!', { cpu: 'I\'ll steer!' });
      }
      return;
    }
    const kickP = B.pendingAct; B.pendingAct = false; A.pendingAct = false; A.pendingJump = false; B.pendingJump = false;
    if (b.mode === 'done') { this.seat(g, A, B); return; }
    if (b.spin > 0) {
      b.spin -= dt;
      if (b.spin <= 0) {
        Object.assign(b, { x: g.safe.x, y: g.safe.y, v: 150, vy: 0, live: 0.6, grace: K.graceT, grounded: false });
        if (g.bonkN >= K.towAfter) { const nr = g.items.find(o => o.kind === 'ring' && o.x > b.x + 20); g.tow = nr ? nr.x + 10 : b.x + 300; g.bonkN = 0; wizHelp(st, 'A gold tow! Thimblewick\'s teacup pulls you on.'); }
      }
      this.seat(g, A, B); return;
    }
    if (kickP && (b.mode === 'fly' || b.mode === 'wait')) { if (b.mode === 'wait') { b.mode = 'fly'; Sfx.play('wizSpell_zoom'); } wizExWith(st, b, () => wizBroomKick(st, B)); }
    if (b.mode === 'wait') { this.seat(g, A, B); return; }
    const KK = K.kick;
    if (b.live > 0) { b.live -= dt; b.v -= b.v * KK.dragLive * dt; } else b.v = Math.max(0, b.v - KK.dragDead * dt);
    const up = wizUp(A), down = !!A.input.down && !up;
    let want = up ? K.steer.up : down ? K.steer.down : 0;
    if (!up && !down && g.gold) want = clamp((this.target(g).y - b.y) * 1.6, -110, 110);
    if (b.live <= 0 && b.v < KK.droop) want = Math.max(want, K.steer.droopV);
    b.vy += (want - b.vy) * Math.min(1, K.steer.k * dt);
    b.x += b.v * dt; b.y += b.vy * dt;
    if (b.y < K.ceil + K.box.top) { b.y = K.ceil + K.box.top; b.vy = Math.max(0, b.vy); }
    if (b.y > F - 10) { b.y = F - 10; b.vy = 0; if (!b.grounded) { b.grounded = true; Sfx.play('wizBroomLand'); } b.v = Math.max(0, b.v - 260 * dt); if (b.v < 20 && b.sinceKick > 1.2) wizHint(st, B.id, 'Kick to fly again! ' + wizExKey(B.id, 'act'), { cpu: 'Up we go!', life: 1.5 }); }
    else if (b.grounded && b.vy < 0) b.grounded = false;
    if (g.tow && b.x < g.tow) b.grace = Math.max(b.grace, 0.3); else g.tow = 0;
    for (const o of g.items) {
      if (o.kind === 'ring') { if (!o.got && b.x > o.x) { o.got = true; g.safe = { x: o.x + 10, y: o.y }; Sfx.play('wizBroomRing'); b.v = Math.min(K.kick.vMax, b.v + K.ring.puff); } continue; }
      if (b.grace > 0) continue;
      const bx0 = b.x + K.box.x0, bx1 = b.x + K.box.x1, by0 = b.y - K.box.top, by1 = b.y + K.box.bot;
      if (bx1 < o.x - o.w / 2 || bx0 > o.x + o.w / 2) continue;
      if (o.kind === 'curtain' ? by0 < o.bottom : o.kind === 'pillar' ? by1 > o.top : (by0 < o.gap0 || by1 > o.gap1)) { this.bonk(st, g); break; }
    }
    if (b.x > g.endX) { b.mode = 'done'; Sfx.play('wizBroomLand'); }
    this.seat(g, A, B);
  },
  plan(st, g, A, B) {
    const b = g.sub;
    if (b.mode === 'mount') return [{ why: 'mount', x: g.mountX - 10 }, { why: 'mount', x: g.mountX + 20 }];
    const t = this.target(g), dy = b.y + b.vy * 0.2 - t.y;
    return [{ why: 'steer', y: t.y, up: dy > 10, down: dy < -10, say: 'Steer with ' + wizExKey(A.id, 'up') + ' / ' + wizExKey(A.id, 'down') + ': under the ink, over the geysers!' },
      { why: 'kick', kick: b.mode === 'wait' || b.mode === 'fly', say: 'Kick! ' + wizExKey(B.id, 'act') + ', a steady beat' }];
  },
  hide(g) { return g.sub.mode === 'mount' ? [false, false] : [true, true]; },
};
const WIZEXAM_GATES = [WIZEX_FF, WIZEX_LIFT, WIZEX_GLOW, WIZEX_SIZE, WIZEX_MORPH, WIZEX_SHIELD, WIZEX_DOOR, WIZEX_DASH, WIZEX_BROOM];
function wizExGateX(k) { let x = WIZEXAM.gate0; for (let i = 0; i < k; i++) x += WIZEXAM_GATES[i].w; return x; }
const wizExHallX = () => wizExGateX(WIZEXAM_GATES.length);

/* ======================================== THE FLOW ======================================== */
function wizExSetup(st, L) {
  const ph = st.ph, K = WIZEXAM, F = K.floor;
  Object.assign(ph, { first: L.def.first || 0, t: 0, part: 1, gate: 0, blot: K.blot.start, gold: 0, gulp: 0, bellT: 3, mode: 'intro', modeT: 0, hintSay: [null, null], hintT: [0, 0], roar: 0 });
  ph.gates = WIZEXAM_GATES.map((kind, k) => { const g = { k, kind, x: wizExGateX(k), w: kind.w, said: false, gold: false, prev: [], ids: null }; kind.build(g); return g; });
  ph.start = [{ x0: -400, y0: F, x1: K.gate0 + 40, y1: F + 300, kind: 'floor' }];
  ph.solids = ph.start;
  const ps = G.players;
  ps.forEach((p, i) => Object.assign(p, { x: 400 + i * 56 - p.w / 2, y: F - p.h, vx: 0, vy: 0, grounded: true, face: -1, alive: true, inked: 0, shield: false }));
  st.cam = { x: 0, y: 0 };
  const s = wizStats(st);
  for (const k of ['gates', 'gloops', 'hits', 'frosts', 'burns', 'zaps', 'casts', 'wrong', 'bolts', 'blocks', 'doors', 'trips', 'hot']) s[k] = s[k] || 0;
  Object.assign(st.hm, { x: 226, y: 262, s: 0.95, face: 1, pose: 'talk', hidden: false, sayAt: null });
  wizSay(st, 'The final exam! Just a little one of each spell, dears...', 3);
}
// one job each from the first gate to the last spell (nobody swaps): a is the WAND (frost, lift, glow, shrink, morph,
// shield, doors, the broom's front; the Lift in the hall), b is the RUNNER (flame, levers, shelves, keyhole, frog and
// fish, the seals, the ladder, the broom's kicks; the one who reaches the Blot's eye)
function wizExRoles(ph) { return { a: ph.first, b: 1 - ph.first }; }
// the solids under everybody now: the start, the gates behind (open), and the current gate's own
function wizExPrev(ph) {
  const out = ph.start.slice();
  for (let k = Math.max(0, ph.gate - 2); k < ph.gate; k++) { const g = ph.gates[k]; out.push(...g.kind.solids(g)); }
  const nx = ph.gates[ph.gate + 1];   // (and the next one's floor, for whoever runs ahead)
  if (nx) out.push(...nx.kind.solids(nx));
  return out;
}
function wizExPlan(st) {
  const ph = st.ph, ps = G.players;
  if (!ph.gates) return [null, null];
  const wait = () => [{ why: 'wait', x: wizExCx(ps[0]) }, { why: 'wait', x: wizExCx(ps[1]) }];
  if (!['run', 'attack', 'eye', 'clash'].includes(ph.mode)) return wait();
  if (ph.part === 2) return wizExHallPlan(st);
  const g = ph.gates[ph.gate];
  if (!g) return [{ why: 'go', x: wizExHallX() + 300 }, { why: 'go', x: wizExHallX() + 400 }];
  const R = wizExRoles(ph), A = ps[R.a], B = ps[R.b], out = [null, null];
  g.ids = [R.a, R.b];
  const [PA, PB] = g.kind.plan(st, g, A, B);
  out[R.a] = PA; out[R.b] = PB;
  return out;
}
// st.cam slides the class along; the picture (js/camera.js) is a box in it: closer at the gates, wide on the bridge, on
// the broom and in the hall, right up to her face when the exam goes wrong
function wizExShot(st, x, y, w) { if (Cam.on) Cam.shot = { x: clamp(x - w / 2, 0, W - w), y: clamp(y - w * H / W / 2, 0, H - w * H / W), w, h: w * H / W, t: 0.2, min: 1 }; }
function wizExCam(st, dt) {
  const ph = st.ph, ps = G.players, K = WIZEXAM, k = Math.min(1, (dt || 0) * 3);
  if (ph.mode === 'intro') { st.cam.x = 0; const u = clamp((ph.modeT - 1.9) / 1.2, 0, 1), e = u * u * (3 - 2 * u); wizExShot(st, 330 + e * 90, 288 - e * 26, 560 + e * 340); }
  else if (ph.part === 2) {
    const mid = (ps[0].x + ps[1].x) / 2 + 11, want = clamp(mid - W / 2 + 80, ph.hx, ph.hx + K.hall.camMax);
    st.cam.x += (want - st.cam.x) * (ph.mode === 'hallIn' ? 1 : k);
    const ex = ph.eye.x - st.cam.x;
    if (ph.mode === 'hallIn') wizExShot(st, 480, 270, 960);
    else if (ph.strikeT > 0) wizExShot(st, ex - 40, ph.eye.y + 60, 520);
    else if (ph.mode === 'clash') { const c = ph.cl, u = clamp(c.n / 10 + c.both * 0.4, 0, 1.4); wizExShot(st, 520, 280, 940 - u * 110); }
    else if (ph.mode === 'shrink' || ph.mode === 'done') { const u = clamp((ph.jarT || 0) / 1.4, 0, 1); wizExShot(st, 500 + u * 150, 270 + u * 50, 930 - u * 290); }
    else wizExShot(st, 490, 262, 930);
  } else {
    const g = ph.gates[ph.gate], b = g && g.kind === WIZEX_BROOM && g.sub.mode !== 'mount' ? g.sub : null, dash = g && g.kind === WIZEX_DASH;
    const mid = b ? b.x + 150 : (ps[0].x + ps[1].x) / 2 + 11, want = Math.max(mid - 420, ph.blot - 120);
    st.cam.x += (want - st.cam.x) * (dash ? Math.min(1, k * 1.7) : k);
    const near = clamp(1 - (Math.min(ps[0].x, ps[1].x) - ph.blot - 260) / 200, 0, 1), w = Math.max(b ? 950 : dash ? 890 : g && g.kind === WIZEX_LIFT ? 900 : 840, Math.min(956, Math.abs(ps[0].x - ps[1].x) + 190));   // (wide enough for both when one stays behind)
    wizExShot(st, clamp((mid - st.cam.x) + w * 0.09 - near * 50, w / 2, W - w / 2), b ? 250 : dash ? 300 : 268, w);
  }
  st.cam.y = 0;
  // Thimblewick floats inside the Blot from the moment it swallows her chair (drawn by this class, inside it)
  const c = st.hm;
  if (ph.mode === 'intro') return;
  if (ph.j3) return;   // (free again: beside the jar)
  c.hidden = true;
  const at = wizExHmAt(st);
  c.x = at.x; c.y = at.y; c.s = at.s; c.face = at.face; c.pose = 'wobble'; c.mood = 'shocked';
  c.sayAt = { x: clamp(Cam.sx(at.x - st.cam.x), 70, W - 70), y: clamp(Cam.sy(at.y - 60), 120, H - 80), r: 26 };
}
function wizExHmAt(st) {
  const ph = st.ph, F = WIZEXAM.floor;
  if (ph.part === 2) { const sh = ph.mode === 'shrink' || ph.mode === 'done' ? clamp((ph.jarT || 0) / 1.2, 0, 1) : 0; return { x: ph.hx + 912 - sh * 200, y: F - 96 + Math.sin(ph.t * 2) * 7 + sh * 30, s: 0.55, face: -1 }; }
  return { x: ph.blot - 190, y: 300 + Math.sin(ph.t * 2) * 12, s: 0.55, face: 1 };
}
function wizExGloop(st, word) {
  const ph = st.ph, K = WIZEXAM, F = K.floor, g = ph.gates[ph.gate];
  if (!wizTeamOops(st, { word, x: ph.blot + 60, y: 200, kind: 'blot' })) return;
  ph.gulp = 0.9; Sfx.play('wizExGloop'); Sfx.play('wizExRoar'); wizStats(st).gloops++;
  const gx = g ? g.x : wizExHallX();
  ph.blot = Math.min(ph.blot, gx - K.blot.back);
  if (g) g.kind.reset(g);
  G.players.forEach((p, i) => Object.assign(p, { x: gx + 40 + i * 40, y: F - p.h, vx: 0, vy: 0, grounded: true, inked: 2 }));
  st.cam.x = gx - 200;
  wizSay(st, ['Blub! Run, dears, RUN!', 'It spat you out. Rude. Go on!', 'Mind its tummy. Quickly now!'][wizStats(st).gloops % 3], 2.2);
  wizExMissed(st);
}
// an Oops for one player at the current gate (into the ink, or the moat as the wrong animal): back to `x`
function wizExFell(st, p, word, x) {
  const F = WIZEXAM.floor;
  if (!wizOops(st, p, { word, kind: 'ink', to: { x, y: F } })) Object.assign(p, { x: x - p.w / 2, y: F - p.h, vx: 0, vy: 0, grounded: true });
  p.inked = 1.5;
  wizStats(st).gloops++; Sfx.play('wizExGloop');
  wizExMissed(st);
}
// gold help: after WIZEXAM.goldAt Oops at one gate, gold tea (the Blot slows) and that gate's spell gets kinder
function wizExMissed(st) {
  const ph = st.ph, g = ph.gates[ph.gate];
  if (ph.part !== 1 || !g) return;
  const n = wizMiss(st, 'g' + ph.gate);
  if (n >= WIZEXAM.goldAt && wizGoldOnce(st, 'tea' + ph.gate, 'Gold tea! The Blot slows down for 20 s, and ' + g.kind.goldText + '.')) { ph.gold = WIZEXAM.blot.goldT; g.gold = true; }
  else if (n >= WIZEXAM.goldAt + 2 && n % 2 === 0) ph.gold = WIZEXAM.blot.goldT;
  g.miss = n;
  // (a gate that keeps going wrong: the Blot gets stuck in the doorway behind it, so nobody loops here for ever)
  if (n >= WIZEXAM.goldAt + 1) wizExStuck(st, g);
}
function wizExStuck(st, g) { if (g.stuck) return; g.stuck = true; wizHelp(st, 'The Blot is stuck in the doorway! Take your time at this gate.'); }
function wizExStep(st, dt) {
  const ph = st.ph, K = WIZEXAM, F = K.floor, ps = G.players;
  ph.t += dt; ph.modeT += dt; ph.gold = Math.max(0, ph.gold - dt); ph.gulp = Math.max(0, ph.gulp - dt); ph.roar = Math.max(0, ph.roar - dt);
  for (const p of ps) if (p.inked) p.inked = Math.max(0, p.inked - dt);
  if (st.idle) { wizExCoast(st, dt); return; }
  if (ph.mode === 'intro') {
    // the demonstration goes wrong: sparks, the ink pot, the Blot rises and swallows her chair
    for (const p of ps) { p.pendingJump = false; p.pendingAct = false; wizBody(p, dt, ph.solids, { still: true }); }
    const c = st.hm;
    if (ph.modeT > 0.5 && !ph.i1) { ph.i1 = true; c.pose = 'cast'; Sfx.play('wizExTangle'); }
    if (ph.modeT > 0.5 && ph.modeT < 1.9 && (ph.i4 = (ph.i4 || 0) - dt) <= 0) { ph.i4 = 0.12; const k = Object.keys(WIZ_SPELLS); wizSparks(c.x + 40 + Math.random() * 60, c.y - 70 + Math.random() * 60, k[Math.floor(Math.random() * k.length)], 3); }
    if (ph.modeT > 1.9 && !ph.i2) { ph.i2 = true; c.pose = 'shock'; wizSay(st, 'Oh dear. Oh DEAR. Not the ink pot!', 2.2); Sfx.play('wizExCrash'); Sfx.play('wizExRoar'); ph.roar = 1; if (!reduceMotion) G.shake = 0.5; }
    if (ph.modeT > 2.9 && !ph.i3) { ph.i3 = true; Sfx.play('wizExGloop'); Sfx.play('wizExRoar'); ph.roar = 1.2; if (!reduceMotion) G.shake = 0.4; for (const p of ps) { p.vy = -220; p.grounded = false; p.ground = null; } }
    if (ph.modeT > 3.7) for (const p of ps) p.face = 1;
    { const k = clamp((ph.modeT - 2.7) / 0.8, 0, 1); c.y = 262 - Math.sin(k * Math.PI) * 60 + k * 30; c.x = 226 - k * 200; c.s = 0.95 - k * 0.4; if (ph.modeT > 3.3) c.hidden = true; }
    ph.blot = K.blot.start - 120 + 150 * clamp((ph.modeT - 1.9) / 2.2, 0, 1);
    if (ph.modeT > K.intro) {
      ph.mode = 'run'; ph.modeT = 0; ph.blot = 100; st.hm.alpha = 1;
      wizNews(st, 'RUN! The Blot is loose! Every spell gate needs both of you.', false, 3.4); Sfx.play('wizBell'); Sfx.play('wizExRoar');
      wizSay(st, 'Help! I\'m in its tummy! Run, and use your spells!', 2.6);
    }
    wizExCam(st, dt); return;
  }
  if (ph.part === 1) wizExFlood(st, dt); else wizExHall(st, dt);
  wizExCam(st, dt);
  wizExHints(st, dt);
}
function wizExFlood(st, dt) {
  const ph = st.ph, K = WIZEXAM, ps = G.players, R = wizExRoles(ph), g = ph.gates[ph.gate];
  const A = ps[R.a], B = ps[R.b];
  for (const q of ph.gates) if (q.k <= ph.gate) { q.openT = q.kind.open(q) ? (q.openT || 0) + dt : 0; if (q.part) q.partT = (q.partT || 0) + dt; }
  g.ids = [R.a, R.b]; g.prev = wizExPrev(ph);
  ph.solids = g.prev.concat(g.kind.solids(g));
  // the gate is announced when someone nears it
  if (!g.said && Math.max(wizExCx(A), wizExCx(B)) > g.x - 160) {
    g.said = true; wizNews(st, g.kind.say, false, 2.8); Sfx.play('wizSpell_' + (g.kind.spell === 'size' ? 'size' : g.kind.spell)); wizShowBadges(st);
    const P = g.kind.plan(st, g, A, B);
    if (P[0] && P[0].say) wizHint(st, A.id, P[0].say, { cpu: g.kind.jobs[0].replace('!', '') === 'Frost' ? 'I\'ll freeze the ink!' : 'My job: ' + g.kind.jobs[0].toLowerCase(), life: 3.4 });
    if (P[1] && P[1].say) wizHint(st, B.id, P[1].say, { cpu: 'My job: ' + g.kind.jobs[1].toLowerCase(), life: 3.4 });
  }
  g.kind.step(st, g, dt, A, B);
  // (a safety net: nobody falls out of the world)
  for (const p of ps) if (wizExFeet(p) > K.floor + 220) wizExFell(st, p, 'Gloop!', g.x + 40 + p.id * 30);
  // nobody walks off the screen (the Blot is on the left)
  const hid = g.kind.hide(g), V = Cam.view(), vx0 = st.cam.x + V.x + 4, vx1 = st.cam.x + V.x + V.w - 4;
  for (const p of ps) if (!hid[p.id]) { if (p.x < vx0) p.x = vx0; if (p.x > vx1 - p.w) { p.x = vx1 - p.w; p.vx = Math.min(0, p.vx); } }
  // the gate is done once it is open and both are through
  const doneB = g.kind === WIZEX_BROOM ? g.sub.mode === 'done' : g.kind.open(g) && ps.every(p => wizExCx(p) > g.x + g.w - 40);
  if (doneB) {
    g.kind.finish(g); if (g.kind !== WIZEX_DASH) wizStats(st).gates++;
    ph.gate++;
    if (g.kind === WIZEX_DASH) { ph.blot = Math.min(ph.blot, g.x + g.w - 1000); Sfx.play('wizExCrash'); Sfx.play('wizExSlam'); Sfx.play('wizExRoar'); if (!reduceMotion) G.shake = 0.5; wizNews(st, 'The bridge falls, and the Blot with it! ZOOM, dears, before it climbs out!', false, 3); }
    if (ph.gate >= K.gates()) { ph.part = 2; ph.mode = 'hallIn'; ph.modeT = 0; wizExHallSetup(st); wizNews(st, 'Through the window, into the Great Hall!', false, 2); Sfx.play('wizExRoar'); return; }
    if (g.kind !== WIZEX_DASH) wizReact(st, 'happy', ['Splendid! Keep running!', 'Well cast! Next gate!', 'That\'s my students! On you go!', 'Ooh, it\'s gaining. Hurry!'][ph.gate % 4], 1.8);
  }
  // the Blot: hurries when far behind, eases when close, creeps when right behind
  const rear = Math.min(ps[0].x, ps[1].x), gap = rear - ph.blot, Bk = K.blot;
  let v = g.kind.pace && rear > g.x + 40 ? g.kind.pace(g, gap) : gap > Bk.far ? Bk.fast : gap > Bk.near ? Bk.mid : gap > Bk.close ? Bk.slow : Bk.creep;
  if (ph.gold > 0 && v > 0) v *= Bk.gold;
  ph.blot += v * dt;
  // (and for a pair that takes its time: a minute at one gate)
  if (rear > g.x - 60 && (g.t = (g.t || 0) + dt) > K.stuckT && g.kind !== WIZEX_DASH && g.kind !== WIZEX_BROOM) wizExStuck(st, g);
  if (g && g.stuck) ph.blot = Math.min(ph.blot, g.x - 260);
  if (ph.gulp <= 0 && ps.some(p => p.x < ph.blot + 10)) wizExGloop(st, 'GLOOP!');
  // the school bell clangs, and it roars now and then
  if ((ph.bellT -= dt) <= 0) { ph.bellT = K.bellEvery; Sfx.play('wizBell'); if (gap < 420) { Sfx.play('wizExRoar'); ph.roar = 0.8; if (!reduceMotion) G.shake = Math.max(G.shake, 0.15); } }
}
WIZEXAM.gates = () => WIZEXAM_GATES.length;
// hint bubbles for the people: the plan's own words, when it changes (and again every 7 s)
function wizExHints(st, dt) {
  const ph = st.ph;
  if (!['run', 'attack', 'eye', 'clash'].includes(ph.mode)) return;
  const P = wizExPlan(st);
  for (const id of [0, 1]) {
    const q = P[id], h = st.hints[id];
    ph.hintT[id] += dt;
    if (!q || !q.say) { ph.hintSay[id] = null; continue; }
    if (h && h.live && h.text === q.say) { h.seen = st.phT; if (q.hold) h.life = Math.max(h.life, h.t + 0.3); }   // (done, or something else to do: it goes at once; a key to hold is named for as long as it has to be held)
    if (h && !(h.live && h.text !== q.say && h.t > 0.5) || (q.say === ph.hintSay[id] && ph.hintT[id] < 7)) continue;
    ph.hintSay[id] = q.say; ph.hintT[id] = 0;
    wizHint(st, id, q.say, { life: 2.6, live: true });
  }
}

/* ======================================== PART 2: THE GREAT HALL ======================================== */
function wizExHallSetup(st) {
  const ph = st.ph, K = WIZEXAM, F = K.floor, H0 = ph.hx = wizExHallX();
  Object.assign(ph, { round: 0, attacks: [], humps: [], shadows: [], flames: [], atkT: 0, spawnT: 0.8, spawnN: 0, down: [0, 0], castK: [null, null], eyeOpen: false, focus: 1, tired: false,
    darkT: 0, darkDone: false, shadowT: 0, glowOn: false, jarT: 0, flinch: 0, pies: [], pieT: 0, strikeT: 0, cl: null, burnT: 0, tumbles: 0, toss: null, inD: null, outD: null, sel: null, inside: 0, puff: null, rear: 0, edge: {} });
  ph.hallBase = [
    { x0: H0 - 200, y0: F, x1: H0 + K.hall.w + 400, y1: F + 300, kind: 'floor' },
    { x0: H0 - 40, y0: -400, x1: H0, y1: F, kind: 'hallwall' },
    { x0: H0 + K.hall.front, y0: -400, x1: H0 + 1600, y1: F, kind: 'blot' },
  ];
  ph.steps = K.steps.map(([a, b, h]) => ({ x0: H0 + a, x1: H0 + b, y0: F - h, y1: F - h + 14, one: true, ice: 0, cx: H0 + (a + b) / 2, kind: 'icestep' }));
  { const t = ph.steps[2]; ph.lip = { x0: t.x1, x1: t.x1 + 16, y0: t.y0 - 44, y1: t.y1, kind: 'lip' }; }   // (an ink lump: nobody walks off the top step's far end)
  ph.ledgeH = { x0: H0 + 690, x1: H0 + 790, y0: F - 290, y1: F - 276, one: true, kind: 'armledge' };
  ph.palm = { x0: H0 + 530, x1: H0 + 590, y0: F - 150, y1: F - 136, one: true, kind: 'palm' };
  ph.eye = { x: H0 + K.eye.x, y: F - K.eye.y };
  ph.solids = ph.hallBase;
}
function wizExHallSolids(ph) {
  const S = ph.hallBase.concat(ph.humps);
  if (ph.mode === 'eye' && ph.round === 0) { for (const s of ph.steps) if (s.ice > 0) S.push(s); if (ph.steps[2].ice > 0) S.push(ph.lip); }
  if (ph.mode === 'eye' && ph.round === 1) S.push(ph.ledgeH, ph.palm);
  return S;
}
function wizExHit(st, p, word) {
  const ph = st.ph, K = WIZEXAM;
  if (ph.down[p.id] > 0 || st.safe[p.id] > 0) return;
  if (ph.puff && ph.puff.rider && p.id === wizExRoles(ph).b) return;
  ph.down[p.id] = K.down; wizStats(st).hits++; ph.castK[p.id] = null; p.shield = false;
  knock(p, (wizExCx(p) < ph.hx + K.hall.front - 100 ? -1 : 1) * 200, -300, K.down, 0);
  wizPop(st, wizExCx(p), p.y - 20, word, '#c8b8ff', 18); Sfx.play('wizExSplat'); rumble(p.id, 0.5, 0.3, 200);
  if (ph.down[0] > 0 && ph.down[1] > 0) {
    if (wizTeamOops(st, { word: 'Both down! Again!', x: ph.hx + 380, y: 200, kind: 'blot' })) {
      wizExAttackStart(st, 1.2);
      const n = wizMiss(st, 'h' + ph.round);
      wizSay(st, ['Up you get! It\'s only ink.', 'Oof. Again, dears, together!', 'Watch what it does first!'][n % 3], 2.2);
      if (n >= WIZ.goldAfter && wizGoldOnce(st, 'hall' + ph.round, 'Gold tea! The attacks come slower this round.')) ph.slow = ph.round + 1;
      if (n === WIZ.goldAfter + 2) wizHelp(st, 'The Blot is running out of ink: a shorter round each time!');
    }
  }
}
// how long it attacks: less and less after five times both down (two late people without the computer were at it for ten minutes)
const wizExAttackT = st => Math.max(5, WIZEXAM.attackT - 2 * Math.max(0, wizMissN(st, 'h' + st.ph.round) - WIZ.goldAfter - 1));
function wizExAttackStart(st, delay) {
  const ph = st.ph;
  Object.assign(ph, { mode: 'attack', modeT: 0, atkT: 0, spawnT: delay, attacks: [], humps: [], shadows: [], flames: [], pies: [], darkT: 0, darkDone: false, eyeOpen: false, castK: [null, null], toss: null, puff: null, inD: null, outD: null });
  for (const s of ph.steps) s.ice = 0;
}
function wizExHall(st, dt) {
  const ph = st.ph, K = WIZEXAM, F = K.floor, ps = G.players, H0 = ph.hx;
  if (ph.mode === 'hallIn') {
    for (const p of ps) { p.pendingAct = p.pendingJump = false; }
    if (ph.modeT > 1.2) {
      ps.forEach((p, i) => Object.assign(p, { x: H0 + 160 + i * 60, y: F - p.h, vx: 0, vy: 0, face: 1, grounded: true, ground: null }));
      st.cam.x = H0; wizExAttackStart(st, 1.4); Sfx.play('wizExRoar'); ph.roar = 1.2; if (!reduceMotion) G.shake = 0.5;
      wizNews(st, 'The Great Hall! The action casts what you need: FROST waves, SHIELD bolts, FLAME arms!', false, 4);
      wizSay(st, 'It\'s ENORMOUS in here! Mind the ink, dears!', 2.6);
    }
    ph.blot = H0 - 600;
    return;
  }
  for (const k of [0, 1]) ph.down[k] = Math.max(0, ph.down[k] - dt);
  ph.strikeT = Math.max(0, ph.strikeT - dt);
  ph.flinch = Math.max(0, ph.flinch - dt);
  for (const f of ph.flames) f.t -= dt;
  ph.flames = ph.flames.filter(f => f.t > 0);
  for (const h of ph.humps) { h.t -= dt; if (h.t <= 0) { puff((h.x0 + h.x1) / 2, F - 14, 6, 'rgba(220,240,255,0.9)'); Sfx.play('wizFFMelt'); } }
  ph.humps = ph.humps.filter(h => h.t > 0);
  if (ph.mode === 'attack') wizExAttackStep(st, dt);
  else if (ph.mode === 'eye') wizExEyeStep(st, dt);
  else if (ph.mode === 'clash') wizExClash(st, dt);
  else {
    { const R = wizExRoles(ph); [R.a, R.b].forEach((id, i) => { const p = ps[id]; p.pendingAct = p.pendingJump = p.shield = false; wizExWalk(p, dt, wizExHallSolids(ph), ph.mode !== 'shrink' || ph.jarT > 1 ? H0 + 560 + i * 62 : wizExCx(p)); }); }   // (they run up to look into the jar)
    if (ph.mode === 'shrink') {
      ph.jarT += dt;
      if (ph.jarT > 1.0 && !ph.j1) { ph.j1 = true; wizSay(st, 'Well! You\'re just a little puddle, aren\'t you.', 2.4); Sfx.play('wizExPop'); }
      if (ph.jarT > 2.2 && !ph.j3) { ph.j3 = true; st.hm.hidden = false; st.hm.sayAt = null; Object.assign(st.hm, { x: H0 + 830, y: F - 104, s: 0.72, face: -1, pose: 'cheer', mood: 'happy', alpha: 1 }); Sfx.play('wizExPop'); }
      if (ph.jarT > 3.6 && !ph.j2) { ph.j2 = true; ph.mode = 'done'; wizPhaseDone(st, { say: 'Into the jar. It can be the school pet. You PASSED!' }); }
    }
  }
  for (const p of ps) if (!(ph.puff && ph.puff.rider && p.id === wizExRoles(ph).b)) { if (p.x < H0 + 2) p.x = H0 + 2; if (p.x > H0 + K.hall.front - 4 - p.w) p.x = H0 + K.hall.front - 4 - p.w; }
}
// what the action casts in an attack set: FLAME a near arm, FROST a wave rolling at you, else SHIELD (held). The
// round's LIFTER holds GLOW while the lights are out.
function wizExCast(st, p, glowJob) {
  const ph = st.ph, K = WIZEXAM, F = K.floor, cx = wizExCx(p);
  if (glowJob) { Sfx.play('wizSpell_glow'); return 'glow'; }
  const arm = ph.attacks.find(a => a.kind === 'arm' && !a.slammed && Math.abs(a.x - cx) < K.arm.reach);
  if (arm) {
    p.face = arm.x >= cx ? 1 : -1; arm.dead = true; ph.flames.push({ id: p.id, f: p.face, t: 0.35 });
    Sfx.play('wizFFBurn'); wizPop(st, arm.x, F - 90, 'Shrivel!', '#ffb070', 18); wizStats(st).burns++; burst(arm.x, F - 30, '#ff9a3c', 10); return 'flame';
  }
  const wave = ph.attacks.find(a => a.kind === 'wave' && a.x > cx - 20 && a.x - cx < K.wave.frost);
  if (wave) {
    wave.dead = true; ph.humps.push({ x0: wave.x - K.wave.w / 2, x1: wave.x + K.wave.w / 2, y0: F - K.wave.h, y1: F, t: K.wave.ice, kind: 'hump' });
    Sfx.play('wizFFIce'); wizSparks(wave.x, F - 20, 'frost', 10); wizPop(st, wave.x, F - 60, 'Frozen!', '#dff4ff', 16); wizStats(st).frosts++; return 'frost';
  }
  Sfx.play('wizShUp'); return 'shield';
}
function wizExAttackStep(st, dt) {
  const ph = st.ph, K = WIZEXAM, F = K.floor, ps = G.players, R = wizExRoles(ph), H0 = ph.hx;
  // lights out (rounds 2 and 3): it covers the windows; the LIFTER glows
  const at = K.dark.at[ph.round];
  if (at != null && !ph.darkDone && ph.atkT >= at) {
    ph.darkT = K.dark.t * (ph.slow === ph.round + 1 ? 0.75 : 1); ph.darkDone = true; ph.shadowT = 0.9; ph.attacks = ph.attacks.filter(a => a.kind === 'wave');
    wizNews(st, 'LIGHTS OUT! It covered the windows! ' + ['Pip', 'Bo'][R.a] + ', hold the action to GLOW!', false, 3);
    wizHint(st, R.a, 'Hold ' + wizExKey(R.a, 'act') + ' to GLOW! Keep your partner in the light!', { cpu: 'I\'ll make light! Stay close!', life: 3 });
    Sfx.play('wizExRoar'); ph.roar = 1;
  }
  const dark = ph.darkT > 0;
  if (dark) { ph.darkT -= dt; if (ph.darkT <= 0) { ph.darkT = 0; wizNews(st, 'The windows clear!', false, 1.6); for (const s of ph.shadows) puff(s.x, s.y, 5, 'rgba(30,20,50,0.8)'); ph.shadows = []; } }
  // casting
  for (const p of ps) {
    const id = p.id, downNow = ph.down[id] > 0;
    if (!p.input.act || downNow) ph.castK[id] = null;
    if (p.pendingAct && !downNow) ph.castK[id] = wizExCast(st, p, dark && id === R.a);
    p.pendingAct = false;
    if (dark && id === R.a && p.input.act && !downNow && ph.castK[id] === 'shield') ph.castK[id] = 'glow';
    if (!dark && ph.castK[id] === 'glow') ph.castK[id] = 'shield';
    p.shield = ph.castK[id] === 'shield';
  }
  ph.glowOn = dark && ph.castK[R.a] === 'glow';
  const sol = wizExHallSolids(ph);
  for (const p of ps) wizBody(p, dt, sol);
  // the attack set
  ph.atkT += dark ? dt * 0.5 : dt; ph.spawnT -= dt;
  if (ph.spawnT <= 0 && ph.atkT < wizExAttackT(st) - 1) { ph.spawnT = K.every * (ph.slow === ph.round + 1 ? 1.6 : 1) * (1.1 - ph.round * 0.12) * (dark ? 1.5 : 1); wizExSpawn(st, dark); }
  for (const a of ph.attacks) {
    a.t -= dt;
    if (a.kind === 'wave') {
      a.x -= K.wave.v * dt;
      for (const h of ph.humps) if (a.x > h.x0 - 6 && a.x < h.x1 + 6) { a.dead = true; puff(a.x, F - 16, 6, 'rgba(30,24,50,0.85)'); }
      if (!a.dead) for (const p of ps) if (p.grounded && Math.abs(wizExCx(p) - a.x) < K.wave.w / 2 + 8 && wizExFeet(p) > F - K.wave.h) wizExHit(st, p, 'Splosh!');
      if (a.x < H0 - 40) a.dead = true;
    } else if (a.kind === 'bolt') {
      a.x += a.vx * dt;
      for (const p of ps) if (!a.back && Math.abs(wizExCx(p) - a.x) < 14 + K.bolt.r && Math.abs(p.y + p.h / 2 - a.y) < 18 + K.bolt.r) {
        if (p.shield) { a.vx = Math.abs(a.vx) * 1.2; a.back = true; Sfx.play('wizExBounce'); wizPop(st, a.x, a.y - 20, 'Bounce!', '#9ad0ff', 14); wizStats(st).blocks++; }
        else { wizExHit(st, p, 'Splat!'); a.dead = true; }
      }
      if (a.back && a.x > H0 + K.hall.front + 10) { a.dead = true; ph.flinch = 0.6; ph.atkT += K.bolt.flinch; Sfx.play('wizExRoar'); wizPop(st, H0 + K.hall.front + 40, a.y - 30, 'OW! It flinches!', '#ffd23f', 18); burst(a.x, a.y, '#9ad0ff', 10); }
      if (a.x < H0 - 30) a.dead = true;
    } else if (a.kind === 'arm') {
      if (a.t <= 0 && !a.slammed) { a.slammed = true; Sfx.play('wizExSlam'); if (!reduceMotion) G.shake = Math.max(G.shake, 0.14); for (const p of ps) if (Math.abs(wizExCx(p) - a.x) < K.arm.w / 2 + 6 && wizExFeet(p) > F - 70) wizExHit(st, p, 'Grabbed!'); }
      if (a.t < -K.arm.slam) a.dead = true;
    } else if (a.kind === 'candle') {
      if (a.t <= 0 && !a.fell) { a.fell = true; Sfx.play('wizExSlam'); Sfx.play('wizExCrash'); if (!reduceMotion) G.shake = Math.max(G.shake, 0.18); burst(a.x, F - 10, '#ffd23f', 12); for (const p of ps) if (Math.abs(wizExCx(p) - a.x) < K.candle.r + 8) wizExHit(st, p, 'Clang!'); }
      if (a.t < -0.6) a.dead = true;
    }
  }
  ph.attacks = ph.attacks.filter(a => !a.dead);
  // in the dark: ink shadows creep at anyone outside the light (the light puffs them away)
  if (dark) {
    if ((ph.shadowT -= dt) <= 0) { ph.shadowT = K.dark.every * (ph.slow === ph.round + 1 ? 1.5 : 1); ph.spawnN++; ph.shadows.push({ x: ph.spawnN % 2 ? H0 + K.hall.front - 20 : H0 + 20, y: F - 12, vx: 0, eye: Math.random() * 6 }); }
    const gl = ps[R.a], c = { x: wizExCx(gl), y: gl.y + gl.h / 2 - 10 }, r = K.dark.r;
    for (const s of ph.shadows) {
      if (s.die != null) { s.die -= dt; continue; }
      let tgt = null, bd = 1e9;
      for (const p of ps) if (!wizExLitHall(ph, p)) { const d = Math.abs(wizExCx(p) - s.x); if (d < bd) { bd = d; tgt = p; } }
      s.vx = approach(s.vx, tgt ? Math.sign(wizExCx(tgt) - s.x) * K.dark.v : 0, 300 * dt); s.x += s.vx * dt;
      const d = Math.hypot(s.x - c.x, s.y - c.y);
      if (ph.glowOn && d < r * 0.6) { s.die = 0.4; puff(s.x, s.y, 6, 'rgba(30,20,50,0.8)'); Sfx.play('wizGlowPlink'); continue; }
      if (ph.glowOn && d < r) s.x += Math.sign(s.x - c.x || 1) * 180 * dt;
      for (const p of ps) if (s.die == null && !wizExLitHall(ph, p) && Math.abs(wizExCx(p) - s.x) < 18 && wizExFeet(p) > F - 30) { s.die = 0.4; wizExHit(st, p, 'Grabbed in the dark!'); }
    }
    ph.shadows = ph.shadows.filter(s => s.die == null || s.die > 0);
  }
  if (ph.atkT >= wizExAttackT(st) && !ph.attacks.length && ph.darkT <= 0) wizExEyeStart(st);
}
const wizExLitHall = (ph, p) => ph.darkT <= 0 || (ph.glowOn && Math.hypot(wizExCx(p) - wizExCx(G.players[wizExRoles(ph).a]), p.y - G.players[wizExRoles(ph).a].y) < WIZEXAM.dark.r * 0.9);
function wizExSpawn(st, dark) {
  const ph = st.ph, K = WIZEXAM, F = K.floor, ps = G.players, H0 = ph.hx;
  const seq = WIZEXAM_ATTACKS[ph.round], n = (ph.spawnN = ph.spawnN + 1), kind = dark ? 'wave' : seq[n % seq.length];
  const tgt = ps[n % 2], tx = clamp(wizExCx(tgt), H0 + 60, H0 + K.hall.front - 60);
  if (kind === 'wave') ph.attacks.push({ kind, x: H0 + K.hall.front - 10, t: 9 });
  else if (kind === 'bolt') { ph.attacks.push({ kind, x: H0 + K.hall.front - 20, y: clamp(tgt.y + tgt.h / 2, F - 200, F - 13), vx: -K.bolt.v, t: 9 }); Sfx.play('wizExSpit'); }
  else if (kind === 'arm') ph.attacks.push({ kind, x: tx, t: K.arm.warn });
  else ph.attacks.push({ kind: 'candle', x: tx, t: K.candle.warn });
}
function wizExEyeStart(st) {
  const ph = st.ph, K = WIZEXAM, F = K.floor, R = wizExRoles(ph);
  Object.assign(ph, { mode: 'eye', modeT: 0, eyeGold: false, eyeLong: false, eyeOpen: false, focus: 1, tired: false, burnT: 0, castK: [null, null], toss: null, inD: null, outD: null, sel: null, shadows: [], pies: [], pieT: K.pie.first });
  Sfx.play('wizExRoar'); ph.roar = 1.2; if (!reduceMotion) G.shake = 0.35;
  const lift = 'Stand in the lift circle and HOLD ' + wizExKey(R.a, 'act') + ': the Lift holds its eye open!';
  wizHint(st, R.a, lift, { cpu: 'I\'ll hold its eye open!', life: 3.4 });
  if (ph.round === 0) {
    for (const s of ph.steps) s.ice = 0;
    wizNews(st, 'It rears up! FROST its ink falls into steps, climb, and FLAME the eye!', false, 3.6);
    wizHint(st, R.b, 'Freeze the ink falls into steps: ' + wizExKey(R.b, 'act') + ', then climb!', { cpu: 'Up the ice I go!', life: 3.4 });
  } else if (ph.round === 1) {
    wizNews(st, 'Its arms hold up chalk plates! Draw a door up to its eye and cast DOOR!', false, 3.6);
    wizHint(st, R.b, wizExKey(R.b, 'up') + ' / ' + wizExKey(R.b, 'down') + ' picks a plate, ' + wizExKey(R.b, 'act') + ' stamps: IN low, OUT high!', { cpu: 'I\'ll draw my own doors!', life: 3.4 });
  } else {
    ph.puff = { x: ph.hx - 140, y: F, mode: 'enter', vy: 0, t: 0, rider: false, bottle: true, armsUp: true, fed: false, face: 1, tt: 0 };
    ph.tumbles = 0;
    wizNews(st, 'The thunderpuff gallops in! Ride it, PEPPER at the arms, toss the BREW into the eye!', false, 3.8);
    wizHint(st, R.b, 'Climb on the thunderpuff!', { cpu: 'Hup! I\'ll ride!', life: 3 });
    Sfx.play('wizBeastRumble');
  }
}
function wizExEyeStep(st, dt) {
  const ph = st.ph, K = WIZEXAM, ps = G.players, R = wizExRoles(ph), L = ps[R.a], S = ps[R.b], H0 = ph.hx, FK = WIZLIFT.focus;
  // the LIFTER: the Lift on the armchair inside holds its eye open (a focus meter, as in Class 2)
  const lOn = Math.abs(wizExCx(L) - (H0 + K.hall.circle)) < K.hall.circleR && L.grounded;
  const holding = lOn && !!L.input.act && ph.down[L.id] <= 0;
  if (ph.tired) { ph.focus = Math.min(1, ph.focus + FK.fill * dt); if (ph.focus >= FK.wake) { ph.tired = false; Sfx.play('wizDing'); } }
  const lifting = holding && !ph.tired;
  if (lifting) { ph.focus -= FK.drain * dt; if (ph.focus <= 0) { ph.focus = 0; ph.tired = true; wizPop(st, wizExCx(L), L.y - 30, 'Puff! Rest...', '#d9c6ff', 16); Sfx.play('wizLiftTired'); } }
  else if (!ph.tired) ph.focus = Math.min(1, ph.focus + FK.fill * dt);
  if (lifting && !ph.eyeOpen) Sfx.play('wizSpell_lift');
  ph.eyeOpen = lifting;
  // (a long fight at the eye: gold help, the ice steps or the doors last much longer)
  if (ph.modeT > WIZEXAM.eyeGoldT && !ph.eyeGold && wizGoldOnce(st, 'eye' + ph.round, ['Gold frost! One puff freezes every step, and they never melt.', 'Gold chalk! Your doors last much longer.', 'Gold bottle! It flies into the open eye all by itself.'][ph.round])) ph.eyeGold = true;
  if (ph.round === 0 && !ph.eyeLong && ph.modeT > WIZEXAM.eyeLongT) { ph.eyeLong = true; wizNews(st, 'Gold flame! It reaches the eye from any ice step.', false, 3.6); Sfx.play('wizDing'); }
  L.pendingAct = false; L.shield = !lOn && !!L.input.act && ph.down[L.id] <= 0; S.shield = false;
  wizExPies(st, dt, L, lifting);
  const sol = wizExHallSolids(ph);
  wizBody(L, dt, sol, { ctl: (p, d) => { const real = p.input; if (real.act && p.grounded && lOn) p.input = NO_INPUT; try { control(p, d); } finally { p.input = real; } } });
  if (ph.round === 0) wizExR1(st, dt, S, sol); else if (ph.round === 1) wizExR2(st, dt, S, sol); else wizExR3(st, dt, S, sol);
}
// ink pies, lobbed high over the runner at the wand: a shadow first; step out, or hold the action away from the circle
// (SHIELD). While the Lift holds the eye open nothing comes, and the Lift's own light keeps off what is still in the air
function wizExPies(st, dt, L, lifting) {
  const ph = st.ph, K = WIZEXAM.pie, H0 = ph.hx, F = WIZEXAM.floor;
  // (after WIZEXAM.pieEnd s at one eye it runs out of ink, so that slow feet reach the lift circle as well)
  if (!lifting && ph.modeT < WIZEXAM.pieEnd && (ph.pieT -= dt) <= 0) { ph.pieT = K.every * (ph.eyeGold || wizHasGold(st, 'hall' + ph.round) ? 1.7 : 1); ph.pies.push({ x: clamp(wizExCx(L), H0 + 50, H0 + 420), t: 0, seed: Math.random() * 9 }); Sfx.play('wizExSpit'); }
  for (const q of ph.pies) {
    q.t += dt; if (q.t < K.warn) continue; q.dead = true;
    if (Math.abs(wizExCx(L) - q.x) < K.r + 8 && wizExFeet(L) > F - 60 && !lifting) {
      if (L.shield) { Sfx.play('wizExBounce'); wizPop(st, q.x, F - 60, 'Bounce!', '#ffe08a', 14); wizStats(st).blocks++; } else wizExHit(st, L, 'Ink!');
    } else { Sfx.play('wizExSplat'); puff(q.x, F - 6, 8, 'rgba(30,44,60,0.85)'); }
  }
  ph.pies = ph.pies.filter(q => !q.dead);
}
// round 1: FROST the ink falls into steps, climb, FLAME the eye
// (ph.eyeLong, after WIZEXAM.eyeLongT s: a gold flame that reaches the eye from every ice step)
const wizExFlameReach = (ph, S) => S.face > 0 && ph.eyeLong && S.grounded && ph.steps.includes(S.ground) || S.face > 0 && ph.eye.x > wizExCx(S) && wizExCx(S) + 6 + WIZFF.jet >= ph.eye.x - WIZEXAM.eye.r && Math.abs(ph.eye.y - (S.y + S.h / 2)) < 80;
function wizExR1(st, dt, S, sol) {
  const ph = st.ph, F = WIZEXAM.floor, life = ph.eyeGold ? 1e6 : WIZFF.pillar * (wizHasGold(st, 'hall0') ? 1.6 : 1);
  for (const s of ph.steps) if (s.ice > 0) { const was = s.ice; s.ice = Math.max(0, was - dt); if (was > WIZFF.crack && s.ice <= WIZFF.crack) Sfx.play('wizFFCrack'); if (s.ice <= 0) Sfx.play('wizFFMelt'); }
  const cx = wizExCx(S);
  if (!S.input.act) ph.castK[S.id] = null;
  if (S.pendingAct) {
    const on = S.grounded && ph.steps.find(s => S.ground === s);
    if (wizExFlameReach(ph, S) && (ph.eyeOpen || !on)) { ph.castK[S.id] = 'flame'; Sfx.play('wizFFJet'); if (!ph.eyeOpen) wizPop(st, ph.eye.x, ph.eye.y - 56, 'It\'s shut! Hold the Lift!', '#ffffff', 15); }
    else if (wizExFlameReach(ph, S)) { on.ice = life; Sfx.play('wizFFIce'); wizSparks(on.cx, on.y0 + 10, 'frost', 8); ph.castK[S.id] = 'frost'; wizPop(st, ph.eye.x, ph.eye.y - 56, 'It\'s shut! Hold the Lift!', '#ffffff', 15); }
    else {
      // the nearest liquid ink fall ahead (or else the one running out soonest) freezes into a step
      const f = S.face || 1, near = ph.steps.filter(s => Math.abs(s.cx - cx) <= 150 && (s.cx - cx) * f >= -50);
      const liquid = near.filter(s => s.ice <= 0).sort((a, b) => Math.abs(a.cx - cx) - Math.abs(b.cx - cx));
      const s = liquid[0] || near.sort((a, b) => a.ice - b.ice)[0];
      if (s) { for (const q of ph.eyeGold ? ph.steps : [s]) { q.ice = life; wizSparks(q.cx, q.y0 + 10, 'frost', 12); } Sfx.play('wizFFIce'); wizStats(st).frosts++; } else Sfx.play('wizFFFizz');
      ph.castK[S.id] = 'frost';
    }
  }
  S.pendingAct = false;
  wizBody(S, dt, sol);
  ph.jet = ph.castK[S.id] === 'flame' && !!S.input.act;
  if (ph.jet && ph.eyeOpen && wizExFlameReach(ph, S)) {
    ph.burnT += dt; if (Math.random() < 0.4) puff(ph.eye.x - 20 + Math.random() * 40, ph.eye.y - 10 + Math.random() * 20, 5, 'rgba(255,140,60,0.9)');
    if (ph.burnT >= WIZFF.burn * (ph.eyeGold ? 0.4 : 1)) wizExStrike(st, S);   // (gold: a short puff is enough)
  }
  // (the liquid ink falls only splash: being knocked down under them again and again was too much for a slow climber)
}
// round 2: chalk plates on its arms; the STRIKER draws its own doors and casts DOOR from above the eye
function wizExPlates(ph) {
  const K = WIZEXAM.plates, F = WIZEXAM.floor, H0 = ph.hx, s = Math.sin(ph.t * Math.PI * 2 / K.period);
  return { L: { k: 'L', x: H0 + 420 + s * K.sway, y: F }, M: { k: 'M', x: H0 + 560, y: F - 150 }, H: { k: 'H', x: H0 + 735 + s * 10, y: F - 290 } };
}
function wizExReach(ph, S) {
  const P = wizExPlates(ph), cx = wizExCx(S), cy = S.y + S.h / 2;
  return ['L', 'M', 'H'].filter(k => Math.hypot(P[k].x - cx, P[k].y - 12 - cy) < WIZEXAM.plates.reach).sort((a, b) => P[a].x - P[b].x);
}
function wizExSel(ph, S, reach) {
  if (ph.sel && reach.includes(ph.sel)) return ph.sel;
  const P = wizExPlates(ph); let best = null, bd = 1e9;
  for (const k of reach) { const d = Math.hypot(P[k].x - wizExCx(S), (P[k].y - wizExFeet(S)) * 0.5); if (d < bd) { bd = d; best = k; } }
  return (ph.sel = best);
}
const wizExNearEye = (ph, S) => Math.hypot(ph.eye.x - wizExCx(S), ph.eye.y - (S.y + S.h / 2)) < 170;
function wizExR2(st, dt, S, sol) {
  const ph = st.ph, K = WIZEXAM.plates, life = K.life * (wizHasGold(st, 'hall1') ? 1.6 : 1) * (ph.eyeGold ? 1.8 : 1);
  if (ph.outD) { ph.inD.t -= dt; if (ph.inD.t <= 0) { ph.inD = ph.outD = null; Sfx.play('wizPoClear'); } }
  ph.inside = Math.max(0, ph.inside - dt);
  const onH = S.grounded && S.ground === ph.ledgeH, reach = wizExReach(ph, S), sel = wizExSel(ph, S, reach);
  const eu = wizExEdge(ph.edge, S, 'up'), ed = wizExEdge(ph.edge, S, 'down');
  if (!onH && reach.length) { const i = reach.indexOf(sel), n = reach.length; if (eu) { ph.sel = reach[(i + n - 1) % n]; Sfx.play('wizPoTick'); } if (ed) { ph.sel = reach[(i + 1) % n]; Sfx.play('wizPoTick'); } }
  if (S.pendingAct) {
    if (onH || wizExNearEye(ph, S)) { if (ph.eyeOpen) wizExStrike(st, S); else wizPop(st, ph.eye.x, ph.eye.y - 56, 'It\'s shut! Hold the Lift!', '#ffffff', 15); }
    else if (ph.inD && ph.outD) { ph.inD = ph.outD = null; Sfx.play('wizPoClear'); wizPop(st, wizExCx(S), S.y - 24, 'Wiped!', '#ffffff', 14); }
    else if (!sel) wizPop(st, wizExCx(S), S.y - 24, 'No plate in reach!', '#ffffff', 14);
    else if (ph.inD && ph.inD.q === sel) { ph.inD = null; Sfx.play('wizPoClear'); wizPop(st, wizExCx(S), S.y - 24, 'Wiped!', '#ffffff', 14); }   // (the same plate again: a change of mind)
    else {
      const door = { q: sel, t: life };
      if (!ph.inD) ph.inD = door; else { ph.outD = door; ph.inD.t = life; }
      const P = wizExPlates(ph)[sel]; wizStats(st).doors++; Sfx.play(ph.outD ? 'wizPoOut' : 'wizPoIn'); wizSparks(P.x, P.y - 20, 'door', 10);
    }
  }
  S.pendingAct = false;
  const vx0 = S.vx;
  wizBody(S, dt, sol, { ctl: WIZEX_NOJUMPDOWN });
  if (ph.inD && ph.outD && ph.inside <= 0) {
    const P = wizExPlates(ph), q = P[ph.inD.q];
    if (Math.abs(wizExCx(S) - q.x) < 12 && Math.abs(wizExFeet(S) - q.y) < 6) {
      const o = P[ph.outD.q], v = Math.sign(vx0 || 1) * 40;
      wizStats(st).trips++; Sfx.play('wizPoWhoosh'); puff(wizExCx(S), S.y + S.h / 2, 8, 'rgba(111,108,255,0.8)');
      Object.assign(S, { x: o.x - S.w / 2, y: o.y - S.h, vx: v, vy: 0, grounded: true, ground: null });
      ph.inside = 0.6; puff(o.x, o.y - 20, 8, 'rgba(220,220,240,0.9)');
    }
  }
}
// round 3: the thunderpuff gallops in. Ride, PEPPER at the gate of arms, toss the BREW at the top of the leap.
function wizExR3(st, dt, S, sol) {
  const ph = st.ph, K = WIZEXAM.puff, F = WIZEXAM.floor, H0 = ph.hx, u = ph.puff, arms = H0 + K.arms;
  if (!u) return;
  u.t += dt;
  const win0 = arms - K.win[0] - (ph.goldPepper ? 120 : 0), win1 = arms - K.win[1];
  const press = S.pendingAct; S.pendingAct = false;
  if ((press || ph.eyeGold && ph.eyeOpen && u.mode === 'leap' && u.bottle && Math.abs(u.vy) < 200) && u.rider) {   // (gold bottle: at the top of the leap, without a press)
    if (u.mode === 'run' && !u.fed) {
      if (u.x >= win0) { u.fed = true; u.mode = 'charge'; Sfx.play('wizBeastMunch'); Sfx.play('wizBeastHup'); wizPop(st, u.x, F - 140, 'Pepper! CHARGE!', '#ff5a3a', 20); }
      else wizPop(st, u.x, F - 140, 'Not yet: at the arms!', '#ffffff', 14);
    } else if (u.mode === 'leap' && u.bottle) {
      u.bottle = false;
      ph.toss = { t: 0, x0: u.x + 20, y0: u.y - 110, ok: false };
      Sfx.play('wizCaulToss');
    }
  }
  switch (u.mode) {
    case 'enter': u.x += 320 * dt; if (u.x >= H0 + 70) { u.x = H0 + 70; u.mode = 'wait'; u.t = 0; } break;
    case 'wait':
      if (!u.rider && Math.abs(wizExCx(S) - u.x) < 50 && S.grounded) { u.rider = true; u.t = 0; Sfx.play('wizBeastHup'); wizPop(st, u.x, F - 130, 'Hup!', '#ffffff', 18); if (!u.said) { u.said = true; wizSay(st, 'Catch, dear! The leftover Brew from the cellars!', 2.4); } }
      if (u.rider && u.t > 0.6) { u.mode = 'run'; u.fed = false; u.armsUp = true; u.bottle = true; Sfx.play('wizBeastRumble'); }
      break;
    case 'run': u.x += K.v * dt; if (u.x >= win1 && !u.fed) { u.mode = 'tumble'; u.tt = K.tumble; ph.tumbles++; Sfx.play('wizBeastTumble'); wizPop(st, arms, F - 150, 'Bonk! It needs a pepper pod first!', '#ffffff', 16); if (ph.tumbles >= 2 && wizGoldOnce(st, 'pepper', 'Gold pepper! Feed it anywhere on the gold stretch.')) ph.goldPepper = true; } break;
    case 'charge':
      u.x += K.charge * dt;
      if (u.armsUp && u.x >= arms - 40) { u.armsUp = false; Sfx.play('wizBeastSmash'); burst(arms, F - 80, '#3a3650', 16); wizPop(st, arms, F - 170, 'SMASH!', '#ffd23f', 24); if (!reduceMotion) G.shake = 0.25; }
      if (u.x >= H0 + K.leapAt) { u.mode = 'leap'; u.vy = -K.leapV; Sfx.play('wizBeastJump'); }
      break;
    case 'leap': u.x += K.leapVx * dt; u.vy += K.g * dt; u.y += u.vy * dt; if (u.y >= F) { u.y = F; u.vy = 0; u.mode = 'back'; u.face = -1; Sfx.play('wizBeastLand'); } break;
    case 'back': u.x -= K.v * dt; if (u.x <= H0 + 70) { u.x = H0 + 70; u.mode = 'wait'; u.t = 0; u.face = 1; if (!u.bottle) { u.bottle = true; wizSay(st, 'Here, another bottle. Aim for the eye!', 2); } } break;
    case 'tumble': u.tt -= dt; u.x = Math.max(H0 + 70, u.x - 200 * dt); if (u.tt <= 0) { u.mode = 'back'; u.face = -1; } break;
  }
  if (ph.toss) {
    ph.toss.t += dt; if (ph.eyeOpen) ph.toss.ok = true;   // (open at any moment of the flight counts)
    if (ph.toss.t >= 0.4) { const ok = ph.toss.ok; ph.toss = null; if (ok) wizExStrike(st, S); else { burst(ph.eye.x, ph.eye.y + 40, '#7ee07a', 12); wizPop(st, ph.eye.x, ph.eye.y - 56, 'Splash! Its eye was shut!', '#ffffff', 15); Sfx.play('wizCaulSplish'); } return; }
  }
  if (u.rider) Object.assign(S, { x: u.x + 8 * u.face - S.w / 2, y: u.y - WIZBEAST.body.h + 14 - S.h, vx: 0, vy: 0, grounded: true, ground: null });
  else wizBody(S, dt, sol);
}
function wizExStrike(st, s) {
  const ph = st.ph, K = WIZEXAM, F = K.floor, f = WIZEXAM_FIN[ph.round];
  wizSparks(ph.eye.x, ph.eye.y, f.key, 26); Sfx.play('wizSpell_' + f.key); Sfx.play('wizExRoar'); ph.roar = 1.4;
  wizPop(st, ph.eye.x, ph.eye.y - 60, f.word, '#ffd23f', 30); if (!reduceMotion) G.shake = 0.4;
  wizSay(st, ['Ooh! Right in the eye! It hates that!', 'A door in its face! Ha!', 'The Brew! Look, it\'s shrinking!'][ph.round], 2.4);
  if (ph.puff && ph.puff.rider) Object.assign(s, { x: ph.hx + 300 - s.w / 2, y: F - s.h, vx: 0, vy: 0, grounded: true, ground: null });
  ph.hitKey = f.key; ph.strikeT = 0.9; Lumen.flash(WIZ_SPELLS[f.key].col, 0.5);
  ph.round++;
  if (ph.round >= 3) { wizExClashStart(st); return; }
  wizExAttackStart(st, 1.4);
  wizNews(st, 'Round ' + (ph.round + 1) + ' of 3! It\'s angrier now' + (ph.round === 1 ? ', and it wants the lights off.' : '. Everything at once!'), false, 2.8);
}
// ALL TEN SPELLS: the Blot swells up for one last wave that rolls slowly at them. They stand side by side and take turns, one
// spell each, all ten from the school day; every spell pushes it back and makes it smaller. Then both hold the action together.
const WIZEXAM_TEN = WIZ_ORDER.slice(0, 10).map(k => (WIZ_CLASSES[k].spell === 'frostflame' ? 'frost' : WIZ_CLASSES[k].spell));
const WIZEXAM_WORD = { zoom: 'ZOOM!', lift: 'LIFT!', brew: 'BREW!', glow: 'GLOW!', morph: 'MORPH!', size: 'SHRINK!', frost: 'FROST and FLAME!', shield: 'SHIELD!', door: 'DOOR!', tame: 'CHARGE!' };
function wizExClashStart(st) {
  const ph = st.ph;
  Object.assign(ph, { mode: 'clash', modeT: 0, attacks: [], humps: [], shadows: [], pies: [], flames: [], puff: null, toss: null, eyeOpen: false, darkT: 0, castK: [null, null], inD: null, outD: null });
  for (const s of ph.steps) s.ice = 0;
  for (const p of G.players) p.shield = false;
  ph.cl = { n: 0, turn: wizExRoles(ph).a, push: 0.25, cool: 0, key: null, id: 0, castT: 9, both: 0, fizz: [0, 0] };
  wizNews(st, 'One last wave! ALL TEN SPELLS, and take turns!', true, 3.6); Sfx.play('wizExRoar'); ph.roar = 1.4;
  wizSay(st, 'Everything I taught you, dears! One after the other!', 3);
}
// a player walks to x by itself; true once there
function wizExWalk(p, dt, sol, x) {
  const d = x - wizExCx(p), far = Math.abs(d) > 8;
  wizBody(p, dt, sol, { ctl: (q, dd) => { const real = q.input; q.input = Object.assign({}, NO_INPUT, { left: far && d < 0, right: far && d > 0 }); q.pendingJump = false; try { control(q, dd); } finally { q.input = real; } } });
  if (!far) { p.face = 1; p.vx = 0; }
  return !far;
}
function wizExClash(st, dt) {
  const ph = st.ph, K = WIZEXAM.clash, F = WIZEXAM.floor, ps = G.players, R = wizExRoles(ph), c = ph.cl, sol = wizExHallSolids(ph), H0 = ph.hx;
  c.cool = Math.max(0, c.cool - dt); c.castT += dt;
  let there = true;
  [R.a, R.b].forEach((id, i) => {   // (they walk to their places by themselves)
    if (!wizExWalk(ps[id], dt, sol, H0 + K.at[i])) there = false;
    c.fizz[id] = Math.max(0, c.fizz[id] - dt);
  });
  if (!there && ph.modeT < 3) { for (const p of ps) p.pendingAct = false; return; }
  const slow = wizHasGold(st, 'clash');
  c.push += K.creep * (slow ? 0.4 : 1) * dt;
  if (c.n < 10) {
    for (const p of ps) {
      if (!p.pendingAct) continue;
      p.pendingAct = false;
      if (p.id !== c.turn) { if (c.fizz[p.id] <= 0 && c.castT > 0.3) { c.fizz[p.id] = 0.8; wizPop(st, wizExCx(p), p.y - 26, 'Your partner first!', '#ffffff', 13); Sfx.play('wizFFFizz'); } continue; }
      if (c.cool > 0) continue;
      const key = WIZEXAM_TEN[c.n];
      Object.assign(c, { n: c.n + 1, turn: 1 - c.turn, cool: K.cool, key, id: p.id, castT: 0, push: Math.max(0, c.push - K.back) });
      ph.flinch = 0.35; wizCastSound(key); if (key === 'frost') wizCastSound('flame'); st.hints[0] = st.hints[1] = null; wizPop(st, H0 + 600 + (c.n % 2) * 70, F - 270 + (c.n % 2) * 34, WIZEXAM_WORD[key], WIZ_SPELLS[key].col, 26);
      if (!reduceMotion) G.shake = Math.max(G.shake, 0.12);
      if (c.n === 10) { Sfx.play('wizExRoar'); ph.roar = 1; wizNews(st, 'NOW TOGETHER! Both hold the action!', true, 4); wizSay(st, 'Together now, dears! TOGETHER!', 2.6); }
      break;
    }
  } else {
    for (const p of ps) p.pendingAct = false;
    const both = ps.every(p => p.input.act) && c.castT > 0.35, was = c.both;
    c.both = clamp(c.both + (both ? dt / K.both : -dt * 0.5), 0, 1);
    if (both) c.push = Math.max(0, c.push - 0.3 * dt);
    if (both && Math.floor(was * 6) !== Math.floor(c.both * 6)) wizCastSound(WIZEXAM_TEN[Math.floor(c.both * 9)]);
    if (c.both >= 1) {
      st.hints[0] = st.hints[1] = null; Object.assign(ph, { mode: 'shrink', modeT: 0, jarT: 0, flinch: 0 }); Lumen.flash('#fff4d0', 0.8); if (!reduceMotion) G.shake = 0.6; Cam.punch(0.08);
      for (const k of WIZEXAM_TEN) wizSparks(H0 + 640 + Math.random() * 200, F - 80 - Math.random() * 260, k, 10);
      Sfx.play('wizExCrash'); Sfx.play('wizExPop'); Sfx.play('wizExRoar'); wizNews(st, 'The Blot shrinks!', false, 2); return;
    }
  }
  if (c.push >= 1 && wizTeamOops(st, { word: 'SPLOSH! Again!', x: H0 + 260, y: 230, kind: 'blot' })) {
    Object.assign(c, { push: 0.3, n: Math.max(0, Math.min(c.n, 10) - 2), both: 0, castT: 9 }); ph.gulp = 0.7; for (const p of ps) p.inked = 2; Sfx.play('wizExGloop');
    if (wizMiss(st, 'clash') >= 2) wizGoldOnce(st, 'clash', 'Gold tea! The wave rolls slower.');
  }
  c.push = Math.min(c.push, 1);
}
function wizExReady(ph, S) {
  if (ph.round === 0) { const top = ph.steps[2]; return S.grounded && (S.ground === top || ph.eyeLong && ph.steps.includes(S.ground)); }
  if (ph.round === 1) return (S.grounded && S.ground === ph.ledgeH) || wizExNearEye(ph, S);
  const u = ph.puff; return !!(u && u.rider && (u.mode === 'charge' || u.mode === 'leap'));
}
function wizExHallPlan(st) {
  const ph = st.ph, K = WIZEXAM, F = K.floor, ps = G.players, R = wizExRoles(ph), H0 = ph.hx, out = [null, null];
  const lo = H0 + 30, hi = H0 + K.hall.front - 30;
  if (ph.mode === 'attack') {
    const dark = ph.darkT > 0;
    for (const p of ps) {
      const id = p.id, cx = wizExCx(p), me = { why: 'dodge', x: cx };
      if (ph.down[id] > 0) { out[id] = { why: 'down', x: cx }; continue; }
      const glowJob = dark && id === R.a;
      let danger = false;
      const arm = !glowJob && ph.attacks.find(a => a.kind === 'arm' && !a.slammed && Math.abs(a.x - cx) < K.arm.reach - 12 && a.t > 0.12);
      const wave = ph.attacks.find(a => a.kind === 'wave' && a.x > cx - 10 && a.x - cx < 150);
      const bolt = ph.attacks.find(a => a.kind === 'bolt' && !a.back && Math.abs(a.y - (p.y + p.h / 2)) < 40 && a.x - cx < 260 && a.x > cx - 20);
      const candle = ph.attacks.find(a => a.kind === 'candle' && !a.fell && Math.abs(a.x - cx) < K.candle.r + 30);
      if (arm) { me.tap = 'act'; me.cast = 'flame'; danger = true; }
      else if (wave && p.grounded && !glowJob && wave.x - cx > 60) { me.tap = 'act'; me.cast = 'frost'; danger = true; }
      else if (bolt && !glowJob) { me.hold = true; me.cast = 'shield'; danger = true; }
      else if (wave && p.grounded && wave.x - cx < 70) { me.jump = true; danger = true; }
      if (candle) { let x = candle.x + (cx < candle.x ? -1 : 1) * (K.candle.r + 50); if (x < lo || x > hi) x = candle.x - Math.sign(x - candle.x) * (K.candle.r + 50); me.x = clamp(x, lo, hi); danger = true; }
      out[id] = danger ? me : null;
    }
    if (dark) {
      const g = ps[R.a], o = ps[R.b], far = Math.abs(wizExCx(o) - wizExCx(g)) > 80, gp = out[R.a] || (far ? { why: 'glow', x: clamp(wizExCx(o) - 20, lo, hi), dead: 30 } : { why: 'glow' });   // (the light stands still once the partner is in it: they come to the light, it doesn't chase them)
      out[R.a] = Object.assign(gp, { why: 'glow', hold: true, cast: 'glow', say: 'Hold ' + wizExKey(R.a, 'act') + ' to GLOW! Keep your partner in the light!' });
      delete out[R.a].tap;
      if (!out[R.b]) out[R.b] = { why: 'light', x: clamp(wizExCx(g) + 30, lo, hi), dead: 20, say: 'Stay in the light!' };
      else if (out[R.b].x === wizExCx(o)) out[R.b].x = clamp(wizExCx(g) + 30, lo, hi);
    }
    for (const id of [0, 1]) if (!out[id]) out[id] = { why: 'wait', x: H0 + (id === R.a ? 230 : 430) };
    return out;
  }
  if (ph.mode === 'clash') {
    const c = ph.cl;
    return ps.map(p => { const x = wizExCx(p); if (c.n >= 10) return { why: 'both', x, hold: true, say: 'BOTH hold ' + wizExKey(p.id, 'act') + '!' }; return c.turn === p.id ? { why: 'spell', x, tap: c.cool <= 0 ? 'act' : null, say: 'Your turn! ' + wizExKey(p.id, 'act') } : { why: 'wait', x }; });
  }
  if (ph.mode !== 'eye') return [{ why: 'wait', x: wizExCx(ps[0]) }, { why: 'wait', x: wizExCx(ps[1]) }];
  const L = ps[R.a], S = ps[R.b], lOn = Math.abs(wizExCx(L) - (H0 + K.hall.circle)) < K.hall.circleR - 4 && L.grounded, sx = wizExCx(S);
  out[R.a] = { why: 'lift', x: H0 + K.hall.circle, dead: 24, hold: lOn && wizExReady(ph, S) && !ph.tired, say: 'Stand in the lift circle and HOLD ' + wizExKey(R.a, 'act') + ' when your partner is ready!' };
  { const lx = wizExCx(L), q = !ph.eyeOpen && ph.pies.find(o => Math.abs(o.x - lx) < K.pie.r + 14), rdy = out[R.a].hold; if (q && !(rdy && q.t < 0.6)) { let x = q.x + (lx < q.x ? -1 : 1) * (K.pie.r + 34); if (x < lo) x = q.x + K.pie.r + 34; Object.assign(out[R.a], { why: 'dodge', x, dead: 6, hold: false }); } }
  let P;
  if (ph.round === 0) {
    const k = ph.steps.findIndex(s => S.grounded && S.ground === s);
    if (!S.grounded) P = { why: 'air', x: sx };   // (mid-jump: straight up through the step above)
    else if (k === 2 || k >= 0 && ph.eyeLong) {
      P = { why: 'flame', x: ph.steps[k].x0 + 75, face: 1, hold: ph.eyeOpen, cast: 'flame', say: 'FLAME the eye: hold ' + wizExKey(S.id, 'act') + ' while it\'s open!' };
      if (!ph.eyeOpen && ph.steps[k].ice < 3.5) P.tap = 'act';   // (the eye is shut: the action freezes the step again)
    }
    else {
      const nx = ph.steps[k + 1], cur = k >= 0 ? ph.steps[k] : null;
      if (nx.ice < 1.2 || (cur && cur.ice < 1.2)) {
        const fx = k < 0 ? nx.x0 - 40 : cur.cx;   // (the frost reaches 150 px ahead: anywhere on a step will do)
        P = { why: 'frost', x: fx, face: 1, dead: k < 0 ? 5 : 30, tap: Math.abs(sx - fx) < (k < 0 ? 30 : 50) && S.face > 0 ? 'act' : null, say: 'Face the ink fall and FROST it: ' + wizExKey(S.id, 'act') };
      } else {
        const jx = k < 0 ? nx.x0 + 50 : k === 0 ? H0 + 575 : H0 + 655;
        P = { why: 'climb', x: jx, jump: Math.abs(sx - jx) < (k < 0 ? 30 : 20), say: 'Jump up the ice steps: ' + wizExKey(S.id, 'jump') };
      }
    }
  } else if (ph.round === 1) {
    const onH = S.grounded && S.ground === ph.ledgeH, Pl = wizExPlates(ph);
    if (onH) P = { why: 'cast', x: ph.ledgeH.x1 - 22, tap: ph.eyeOpen ? 'act' : null, say: 'Cast DOOR at the eye: ' + wizExKey(S.id, 'act') + ' (when it\'s open)' };
    else {
      const good = ph.inD && ph.outD && ph.outD.q === 'H' && ph.inD.q === 'L';
      if (good) P = { why: 'door', x: Pl.L.x + (sx < Pl.L.x ? 40 : -40), say: 'Walk into the IN door!' };
      else {
        const stand = H0 + 360;
        P = { why: 'draw', x: stand, say: wizExKey(S.id, 'up') + ' / ' + wizExKey(S.id, 'down') + ' picks a plate, ' + wizExKey(S.id, 'act') + ' stamps: IN low, then OUT up high' };
        if (Math.abs(sx - stand) < 30) {
          const reach = wizExReach(ph, S), sel = wizExSel(ph, S, reach), want = ph.outD ? null : ph.inD ? (ph.inD.q === 'L' ? 'H' : null) : 'L';
          if (!want) P.tap = 'act';
          else if (sel !== want && reach.includes(want)) Object.assign(P, reach.indexOf(want) < reach.indexOf(sel) ? { upTap: true } : { downTap: true });
          else if (sel === want) P.tap = 'act';
        }
      }
    }
  } else {
    const u = ph.puff;
    if (!u || u.mode === 'enter') P = { why: 'wait', x: H0 + 260 };
    else if (!u.rider) P = { why: 'mount', x: u.mode === 'wait' ? u.x : H0 + 260, say: 'Climb on the thunderpuff!' };
    else {
      const arms = H0 + WIZEXAM.puff.arms, win0 = arms - WIZEXAM.puff.win[0] - (ph.goldPepper ? 120 : 0);
      P = { why: 'ride', x: sx, say: (u.fed || u.mode === 'leap' ? 'At the top of the leap, toss the BREW: ' : 'At the arms, toss the PEPPER: ') + wizExKey(S.id, 'act') };
      if (u.mode === 'run' && !u.fed && u.x >= win0 + 30) P.tap = 'act';
      if (u.mode === 'leap' && u.bottle && ph.eyeOpen && Math.abs(u.vy) < 250) P.tap = 'act';
    }
  }
  out[R.b] = P;
  return out;
}
function wizExCoast(st, dt) {
  const ph = st.ph;
  if (!ph.solids) { wizCoast(dt); return; }
  const g = ph.part === 1 && ph.gates && ph.gates[ph.gate];
  const seated = g && g.kind === WIZEX_BROOM && g.sub.mode !== 'mount';
  const rider = ph.part === 2 && ph.puff && ph.puff.rider ? wizExRoles(ph).b : -1;
  for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; if (!seated && p.id !== rider) wizBody(p, dt || 0, ph.part === 2 && ph.hallBase ? wizExHallSolids(ph) : ph.solids, { still: true }); }
  wizExCam(st, dt || 0);
}

WIZ_PHASES.exam = {
  setup(st, L) { wizExSetup(st, L); },
  step(st, dt) { wizExStep(st, dt); },
  coast(st, dt) { wizExCoast(st, dt); },
  plan(st) { return wizExPlan(st); },
  labels(st) {
    const ph = st.ph, R = wizExRoles(ph);
    if (!ph.gates) return null;
    if (ph.part === 1) {
      const g = ph.gates[ph.gate], kd = g.kind, w = [null, null];
      w[R.a] = kd.words[0]; w[R.b] = kd.words[1];
      return w;
    }
    const w = ['cast', 'cast'];
    if (ph.mode === 'attack' && ph.darkT > 0) w[R.a] = 'glow';
    if (ph.mode === 'eye') { w[R.a] = 'lift'; w[R.b] = ['frost', 'door', 'feed'][ph.round] || 'cast'; }
    return w;
  },
  roles(st) {
    const ph = st.ph, R = wizExRoles(ph);
    if (!ph.gates) return null;
    const w = [null, null];
    if (ph.part === 1) { const g = ph.gates[ph.gate], kd = g.kind; w[R.a] = kd.jobs[0]; w[R.b] = kd.jobs[1]; return w; }
    if (ph.mode === 'eye') { w[R.a] = 'Lift!'; w[R.b] = 'Strike!'; return w; }
    if (ph.mode === 'clash') return ['Cast!', 'Cast!'];
    w[R.a] = ph.darkT > 0 ? 'Glow!' : 'Dodge!'; w[R.b] = 'Dodge!';
    return w;
  },
  legend(st) {
    const ph = st.ph, R = wizExRoles(ph);
    if (!ph.gates) return null;
    const lg = ['', ''];
    if (ph.part === 1) { const kd = ph.gates[ph.gate].kind; lg[R.a] = kd.legend[0]; lg[R.b] = kd.legend[1]; return { pip: lg[0], bo: lg[1], pad: 'action casts the gate\'s spell,' }; }
    if (ph.mode === 'clash') return { pip: 'cast in turn, then both hold', bo: 'cast in turn, then both hold', pad: 'action casts in turn,' };
    if (ph.mode === 'eye') { lg[R.a] = 'hold in the circle: Lift'; lg[R.b] = ['frost steps, flame the eye', 'stamp doors, cast Door', 'ride, pepper, toss'][ph.round] || 'strike'; return { pip: lg[0], bo: lg[1], pad: 'action lifts or strikes,' }; }
    return { pip: 'frost waves, shield bolts, flame arms', bo: 'frost waves, shield bolts, flame arms', pad: 'action casts what you need,' };
  },
  hudText(st) { const ph = st.ph; if (!ph.gates) return ''; if (ph.part === 1) return ph.gate === 7 ? 'The bridge!' : 'Gate ' + (ph.gate > 7 ? 8 : ph.gate + 1) + ' of 8'; return ph.round >= 3 ? 'All ten spells!' : 'Round ' + ((ph.round || 0) + 1) + ' of 3'; },
  progress(st) { const ph = st.ph; if (!ph.gates) return null; return ph.part === 1 ? { n: ph.gate, of: 13 } : { n: 9 + (ph.round || 0), of: 13 }; },
  hide(st) {
    const ph = st.ph;
    if (!ph.gates || ph.mode === 'intro') return false;
    if (ph.part === 1) { const g = ph.gates[ph.gate]; return g ? g.kind.hide(g) : false; }
    if (ph.mode === 'hallIn') return true;   // (still on the broom, coming through the window)
    const h = [false, false]; if (ph.puff && ph.puff.rider && ph.mode === 'eye') h[wizExRoles(ph).b] = true; return h;
  },
  headLift(st, p) {
    const ph = st.ph;
    if (!ph.gates || ph.part !== 1) return ph.puff && ph.puff.rider && p.id === wizExRoles(ph).b ? 0 : 0;
    const g = ph.gates[ph.gate];
    if (g && g.kind === WIZEX_SIZE && g.ids && p.id === g.ids[1]) return g.sub.size === 'tiny' ? -16 : g.sub.size === 'giant' ? 40 : 0;
    return 0;
  },
  present(st, p) { const ph = st.ph; return !!(ph.gates && ph.part === 2 && ph.puff && ph.puff.rider && p.id === wizExRoles(ph).b); },
  backdrop(st) { return st.ph.gates ? WZEXAM.backdrop(st) : false; },
  drawBack(st) { if (st.ph.gates) WZEXAM.back(st); },
  draw(st) { if (st.ph.gates) WZEXAM.things(st); },
  drawTop(st) { if (st.ph.gates) WZEXAM.top(st); },
  hud(st) { if (st.ph.gates) WZEXAM.hud(st); },
  statLine(st) { const s = st.stats.exam; return s && s.gates ? 'Exam: ' + s.gates + ' gates, ' + (s.hits || 0) + ' ink splats' : ''; },
};

/* ---------- sounds ---------- */
Sfx.extra.wizExTangle = function () { [880, 660, 990, 520, 1175].forEach((f, i) => this.tone(f, 0.08, 'triangle', 0.03, f * 0.6, i * 0.06)); };
Sfx.extra.wizExRoar = function () { this.tone(70, 0.9, 'sawtooth', 0.07, 40); this.tone(110, 0.7, 'square', 0.035, 55, 0.1); this.tone(52, 1.0, 'sawtooth', 0.04, 34, 0.2); };
Sfx.extra.wizExGloop = function () { this.tone(200, 0.3, 'sine', 0.06, 60); this.tone(90, 0.3, 'sawtooth', 0.03, 50, 0.1); };
Sfx.extra.wizExLever = function () { this.tone(300, 0.08, 'square', 0.04, 200); };
Sfx.extra.wizExSplat = function () { this.tone(160, 0.15, 'sawtooth', 0.04, 80); };
Sfx.extra.wizExBounce = function () { this.tone(800, 0.1, 'sine', 0.035, 1300); };
Sfx.extra.wizExSlam = function () { this.tone(60, 0.25, 'square', 0.06, 40); };
Sfx.extra.wizExCrash = function () { [1200, 900, 1500].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.025, f * 0.5, i * 0.04)); };
Sfx.extra.wizExSpit = function () { this.tone(400, 0.08, 'sawtooth', 0.025, 200); };
Sfx.extra.wizExPop = function () { this.tone(600, 0.06, 'sine', 0.04, 1200); };

/* ---------- the room ---------- */
wizRoom('exam', {
  act: { label: 'cast', labels: ['cast', 'cast'] },
  tip: 'The Blot is loose! Eight spell gates, each needing both of you, then the Great Hall.',
  legend: { pip: 'cast the gate\'s spell', bo: 'cast the gate\'s spell', pad: 'action casts,' },
  map: WIZ_EMPTY_MAP, noTiles: true, cam: { zoom: 1.6, min: 1, look: 0, pad: [50, 0], leash: false, y: 0.5 },
});

// skip to a gate ('g0'..'g8': g7 is the bridge, g8 the broom) or a round ('r0'..'r2', 'r3' = all ten spells) (bot tests)
function wizExSkipTo(st, where) {
  const ph = st.ph, K = WIZEXAM, F = K.floor, ps = G.players, m = /^([gr])(\d)$/.exec(where || '');
  if (!m || !ph.gates) return false;
  const n = +m[2];
  ph.mode = 'run'; ph.modeT = 0; ph.i1 = ph.i2 = true; st.say = null;
  if (m[1] === 'g') {
    for (let k = 0; k < n; k++) { const g = ph.gates[k]; g.said = true; g.kind.finish(g); }
    ph.gate = Math.min(n, K.gates() - 1);
    const g = ph.gates[ph.gate];
    ps.forEach((p, i) => Object.assign(p, { x: g.x + 10 + i * 40, y: F - p.h, vx: 0, vy: 0, grounded: true }));
    ph.blot = g.x - 600; st.cam.x = g.x - 300;
  } else {
    ph.gate = K.gates(); ph.part = 2; wizExHallSetup(st); ph.round = Math.min(3, n); ph.mode = 'hallIn'; ph.modeT = 99;
    if (n >= 3) { ps.forEach((p, i) => Object.assign(p, { x: ph.hx + 240 + i * 60, y: F - p.h, vx: 0, vy: 0, grounded: true })); st.cam.x = ph.hx; wizExClashStart(st); }
  }
  wizExCam(st, 1);
  return true;
}
MODES.wizschool.test.examAt = where => { const st = G.mst; let ok = false; wizInWorld(st, () => { ok = wizExSkipTo(st, where); }); return ok; };
