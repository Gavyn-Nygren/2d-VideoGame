/* Pip & Bo - Level 29-4 Throwing Star Duel (versus, World 29 Ninja Dojo). Rebuilt for the December 2026 upgrade. */
'use strict';

/* ===== 29-4 Throwing Star Duel (mode 'starduel', versus, best of 5, ownStep, a big map with the moving camera) =====
   Gavyn's pick: "face off in a dojo, throw stars, duck, and deflect them back with good timing."

   THE DUEL (the same as before)
     STARS fly in two lanes, HIGH (head) and LOW (ankles). The action throws one: HIGH when you stand, LOW when you duck.
       A pouch holds 3; one grows back every second while you are on your feet (never while ducking).
     DODGE: ▼ ducks a HIGH star, ▲ hops a LOW one. ◀ ▶ step along your own half: closer = less time to react, for both.
     DEFLECT: with a star less than 0.42 s away the action swings the sword instead. In the last 0.16 s and at the right
       height it is "Clang!": the star flies back faster and is yours. In the last 0.065 s it is "Perfect!". Too early or
       the wrong height is a whiff (no swing or throw for 0.55 s). The window shrinks a little with every bounce of a rally.
     BONK: 3 (your three lanterns) and the other ninja wins the round. The last bonk of a round is shown in ink (st.ink).
   NEW
     BLAZE STAR: keep the action held after a throw. After 0.85 s the star in your hand burns; let go to throw it. It costs 2
       stars, flies 1.55x as fast, cuts through every bamboo stalk, and a plain "Clang!" only knocks it down: only a Perfect
       sends it back. You glow while you charge and walk slowly, so the other one sees it coming.
     HEAT: in the last 20 seconds of a round the stars get faster and faster (up to +35%), so a round never fizzles out.
   FIVE PLACES (COURSES), each with one thing of its own:
     1 Bamboo Grove   four stalks stand between you. A LOW star cuts one at the ankle (it topples, both lanes open), a HIGH
                      one leaves a stump that still stops low stars. At 15 and 28 s new ones shoot up.
     2 Paper Hall     a great gong bobs in the middle: a star that hits it comes straight back at its thrower. Paper walls
                      slide past in front, and behind them you see only shadows.
     3 Lotus Lake     you stand on posts (three each). They sink under you: hop on with ◀ ▶ before you get wet (a splash
                      costs a lantern). In the air low stars pass under you, high ones don't.
     4 Festival Roofs a paper dragon comes up through the gap, swallows every star it meets and then sneezes them out at
                      both of you, high and low in turn.
     5 Castle Top     fast stars, and the roof breaks off behind you (at 13 and 26 s): the two of you get closer and closer.
     Sudden death (after two tied rounds) is fought on the Castle Top: the first bonk wins.
   TIME UP: fewer bonks wins the round; the same: more deflects this round; still the same: tied, replayed. tiebreak(): more
     bonks landed in the match, then more deflects.
   CATCH-UP HELP (gold, announced at GO, off in sudden death): 1 round behind = a gold sword (window 0.25 s), 2 behind =
     also a gold pouch (4 stars, one every 0.75 s).
   MODES.starduel.plan(st, id) says what a duelist faces right now (star, lane, seconds away, in the window, which lanes are
     blocked at the middle, posts, edges); prompts, HUD and the brain (js/cpu/levels/world29/throwing-star-duel.js) read it.
   Heights are scaled by Z because the ninjas are drawn at S = 2 (twice the engine body). Art: js/levels/world29/duel-art.js (DUA).
   Look at it with node tools/w29/duel.js (pictures of every place, win rates). */
(() => {
  const K = NINJA, Z = 2 / 1.5, MID = 660, FL = 710, TAU = Math.PI * 2;
  const SD = {
    floor: FL, mid: MID, side: [[110, 520], [800, 1210]], start: [370, 950], S: 2,
    walk: 190, jumpV: 290 * Z, grav: 1400 * Z,
    laneY: [40 * Z, 8 * Z], starR: 12, v0: 430, vMax: 1000, bounce: 1.18, perfBounce: 1.36,
    hitR: 13, reach: 46, zone: 0.42, win: 0.16, winGold: 0.25, winShrink: 0.012, winMin: 0.1, perf: 0.065,
    swingT: 0.22, whiffT: 0.55, throwT: 0.2, release: 0.07, throwCd: 0.3,
    pouch: 3, refill: 1.0, goldPouch: 4, goldRefill: 0.75, chargeFrom: 0.25, charge: 0.85, blaze: 1.55, blazeCost: 2,
    need: 3, dizzy: 0.8, inv: 1.5, duckIn: 0.55, hopClear: 10 * Z, roundTime: 45, heatT: 20, heat: 0.35,
    gongMid: 56 * Z, gongAmp: 52 * Z, gongBlock: 18 * Z,
    posts: [140, 315, 490], leapT: 0.36, leapH: 60, sinkFrom: 0.7, sinkT: 2.3, riseT: 1.3,
    dragonAt: [6, 18, 30, 42], dragonStay: 4.6, fall: [13, 26], fallW: 130,
  };
  const culmX = [-105, -36, 36, 105].map(d => MID + d);
  const COURSES = [
    { name: 'Bamboo Grove', sub: 'Cut your way through', scene: 'njaGrove', kind: 'grove', fast: 1, amb: 'jungle', motes: 'pollen' },
    { name: 'Paper Hall', sub: 'Mind the gong', scene: 'njaHall', kind: 'hall', fast: 1, amb: 'night', motes: '' },
    { name: 'Lotus Lake', sub: 'The posts are sinking', scene: 'njaPond', kind: 'pond', fast: 0.95, amb: 'river', motes: '' },
    { name: 'Festival Roofs', sub: 'The dragon is hungry', scene: 'njaFest', kind: 'fest', fast: 1.06, amb: 'crowd', motes: '' },
    { name: 'Castle Top', sub: 'Nowhere to run', scene: 'njaSummit', kind: 'summit', fast: 1.18, amb: 'wind', motes: '' },
  ];
  const DIR = [1, -1], grounded = P => P.h <= 0 && P.vy <= 0 && !P.leap;
  const still = () => reduceMotion ? 0 : 1;

  /* ---------- a round ---------- */
  function newDuelist(k, gold) {
    const g2 = gold >= 2;
    return { k, x: SD.start[k], h: 0, vy: 0, duck: false, duckA: 0, duckT: 0, moving: false, vx: 0, land: 0,
      pouch: g2 ? SD.goldPouch : SD.pouch, cap: g2 ? SD.goldPouch : SD.pouch, refill: g2 ? SD.goldRefill : SD.refill, refT: 0,
      win: gold >= 1 ? SD.winGold : SD.win, gold, throwT: 0, released: true, lowThrow: false, blazeThrow: false, thrCd: 0, hold: 0, charge: 0,
      swing: null, lock: 0, whiff: 0, glint: 0, bonks: 0, dizzy: 0, inv: 0, cheer: 0, post: 1, leap: null, walkHeld: 0, wet: 0, push: 0, tails: 0.3 };
  }
  function newRound(st, n, info) {
    const k = st.forceRound != null ? st.forceRound : info.suddenDeath ? 4 : Math.min(n - 1, COURSES.length - 1), c = st.course = COURSES[k];
    Object.assign(st, { round: n, res: null, rt: 0, starN: 0, need: info.suddenDeath ? 1 : SD.need, stars: [], ink: null, slowT: 0, roundDef: [0, 0], bits: [], falls: [], wall: 0,
      culms: c.kind === 'grove' ? culmX.map((x, i) => ({ x, i, cut: 0, grow: 1, t: 9 })) : [], gongA: 0, gongV: 0, gongHit: 0, dragon: null, dragonN: 0, spit: null, gulp: 0, broke: 0, crack: 0,
      posts: c.kind === 'pond' ? [0, 1].map(s => SD.posts.map(x => ({ x: s ? 2 * MID - x : x, sink: 0, on: 0, wob: 0 }))) : null });
    const w = info.wins || [0, 0];
    st.pl = [0, 1].map(id => { const b = w[1 - id] - w[id]; return newDuelist(id, info.suddenDeath || st.noHelp ? 0 : b >= 2 ? 2 : b >= 1 ? 1 : 0); });
    if (st.posts) for (const P of st.pl) { P.post = 1; P.x = st.posts[P.k][1].x; }
    G.slow = 1; G.particles.length = 0; K.fx(st);
    applyTheme(28, { scene: c.scene, life: '', motes: c.motes }); C.sceneKey = ''; if (Cam.on) Cam.reset(); Music.cue({ amb: c.amb });
    Lumen.look(Object.assign({ deep: 0.12, bevel: 0.24, shadow: 0.2, vignette: 0.16 }, { hall: { day: 0.84, rays: 0 }, pond: { day: 0.88, rays: 0 }, fest: { day: 0.86, rays: 0 }, summit: { day: 1, rays: 0.12 }, grove: { day: 1, rays: 0.16 } }[c.kind]));
    mirror(st);
  }
  const heat = st => 1 + SD.heat * clamp((st.rt - (SD.roundTime - SD.heatT)) / SD.heatT, 0, 1);
  const tti = (s, P) => (Math.abs(s.x - P.x) - SD.hitR) / s.v;
  function threat(st, k) { // the nearest star flying at duelist k that can still reach them
    const P = st.pl[k]; let best = null, bt = Infinity;
    for (const s of st.stars) { if (s.dead || s.passed || s.dir !== -DIR[k]) continue; const t = tti(s, P); if (t < bt) { bt = t; best = s; } }
    return best;
  }
  const winFor = (P, s) => Math.max(SD.winMin, P.win - SD.winShrink * s.bounces);
  // how far the ground under a duelist has gone down (a sinking post)
  const drop = (st, P) => { if (!st.posts || P.leap) return 0; return Math.min(1, st.posts[P.k][P.post].sink) * 34; };
  const feet = (st, P) => FL - P.h + drop(st, P);
  const bounds = (st, k) => { const [lo, hi] = SD.side[k], b = st.course.kind === 'summit' ? st.broke * SD.fallW + (st.crack > 0 ? SD.fallW : 0) : 0; return k ? [lo, hi - b] : [lo + b, hi]; };
  const say = (st, P, word, col, size) => { st.pops = st.pops.filter(q => q.of !== P.k); K.pop(st, P.x, feet(st, P) - 164, word, col, size); st.pops[st.pops.length - 1].of = P.k; };   // (one word at a time over each of them)

  /* ---------- the middle of the arena ---------- */
  const gongH = (st, ahead = 0) => SD.gongMid + SD.gongAmp * Math.cos((st.rt + ahead) / 4.4 * TAU);
  const gongIn = (h, lane) => Math.abs(h - SD.laneY[lane]) < SD.gongBlock;
  const dragonIn = (st, ahead = 0) => { const t = st.rt + ahead; return SD.dragonAt.some(a => t >= a + 0.5 && t < a + SD.dragonStay); };
  // a star crosses the middle of the arena this tick: true when it is gone
  function middle(st, s, x0) {
    const cross = x => (x0 - x) * (s.x - x) <= 0, y = FL - SD.laneY[s.lane], kind = st.course.kind;
    if (kind === 'grove') for (const q of (s.dir > 0 ? st.culms : st.culms.slice().reverse())) {
      if (!cross(q.x) || q.grow < 0.6 || q.cut === 2 || (q.cut === 1 && s.lane === 0)) continue;
      cut(st, q, s); if (!s.blaze) { s.dead = true; return true; }
    }
    if (kind === 'hall' && cross(MID) && s.gongT !== st.rt && gongIn(gongH(st), s.lane)) {
      s.dir = -s.dir; s.passed = s.under = false; s.gong = (s.gong || 0) + 1; s.gongT = st.rt; s.x = MID + s.dir * 30; st.gongV = -s.dir * (s.blaze ? 5 : 3.2); st.gongHit = 1; st.stat.gongs++;
      Sfx.play('ninjaGong'); FX.ring(MID, y, 90, '#ffe7a8', 7, 0.5); FX.ring(MID, y, 50, '#ffffff', 4, 0.32); FX.sparks(MID + s.dir * 22, y, 10, '#ffd76a', s.dir > 0 ? 0 : Math.PI, 0.7); K.pop(st, MID, y - 60, 'GONG!', '#ffe08a', 32); fxShake(0.14); Cam.punch(0.03);
      if (s.gong > 3) { s.dead = true; return true; }
      return false;
    }
    if (kind === 'fest' && cross(MID - s.dir * 34) && dragonIn(st)) {
      s.dead = true; st.gulp = 1; if (st.dragon) st.dragon.ate++; Sfx.play('starduelGulp'); K.pop(st, MID - s.dir * 120, y - 60, 'Gulp!', '#c8f0a0', 26); FX.smoke(MID, y, 4, 'rgba(255,220,160,0.7)', 8); return true;
    }
    return false;
  }
  function cut(st, q, s) {
    const y = FL - SD.laneY[s.lane], was = q.cut, h = was === 1 ? SD.laneY[0] - SD.laneY[1] : 460; q.cut = s.lane ? 2 : 1; q.t = 0; st.stat.cuts[s.owner >= 0 ? s.owner : 0]++;
    st.bits.push({ x: q.x, y, h, dir: s.dir, t: 0, stump: was === 1, seed: q.i });
    FX.shards(q.x, y, 9, ['#a9cc72', '#7fae4e', '#e8f0b0'], 240); FX.leaves(q.x, y - 90, 8, ['#8fc05a', '#6fa544', '#d8e08a']); FX.ring(q.x, y, 44, '#f6ffd8', 4, 0.26); Sfx.play('starduelCut'); if (s.blaze) fxShake(0.12);
  }
  function tickPlace(st, dt, live) {
    const kind = st.course.kind;
    for (const q of st.culms) { q.t += dt; if (q.grow < 1) q.grow = Math.min(1, q.grow + dt * 2.2); }
    if (live && kind === 'grove') for (const [at, odd] of [[15, 0], [28, 1]]) if (st.rt >= at && st.rt - dt < at) { for (const q of st.culms) if (q.cut && (q.i === 1 + odd || q.i === 2 - odd || q.i === (odd ? 3 : 0))) { q.cut = 0; q.grow = 0; q.t = 9; FX.dust(q.x, FL, 0, 8); } Sfx.play('starduelSprout'); K.pop(st, MID, FL - 90, 'Sproing!', '#d8f090', 28); }
    for (const b of st.bits) b.t += dt; if (st.bits.length && st.bits[0].t > 1.6) st.bits.shift();
    if (st.gongHit > 0) st.gongHit = Math.max(0, st.gongHit - dt * 1.2); st.gongV += (-st.gongA * 34 - st.gongV * 1.7) * dt; st.gongA += st.gongV * dt; if (st.gulp > 0) st.gulp = Math.max(0, st.gulp - dt * 3);
    if (!live || st.res) return;
    if (kind === 'fest') {
      const i = st.dragonN; if (SD.dragonAt[i] !== undefined && st.rt >= SD.dragonAt[i]) { st.dragonN++; st.dragon = { t: 0, ate: 0, n: i, spat: 0 }; Sfx.play('starduelDragon'); fxShake(0.18); }
      const D = st.dragon; if (D) { D.t += dt; const total = 1 + Math.min(3, Math.ceil(D.ate / 2)), t0 = SD.dragonStay; if (D.t > t0 - 1.1 && D.t - dt <= t0 - 1.1) { K.pop(st, MID, FL - 250, 'Ah... ah...', '#ffe7a8', 26); Sfx.play('starduelSniff'); }
        while (D.spat < total && D.t >= t0 + D.spat * 0.42) { const lane = (D.spat + D.n) % 2; for (const dir of [-1, 1]) add(st, { x: MID + dir * 40, lane, dir, owner: -1, v: SD.v0 * 1.02 }); if (!D.spat) { K.pop(st, MID, FL - 260, 'ACHOO!', '#ffd447', 42); Sfx.play('starduelAchoo'); fxShake(0.35); Cam.punch(0.05); } FX.smoke(MID, FL - SD.laneY[lane], 8, 'rgba(255,214,150,0.8)', 12); FX.sparks(MID, FL - SD.laneY[lane], 8, '#ffb04a'); D.spat++; } if (D.t > t0 + total * 0.42 + 1.1) st.dragon = null; }
    }
    if (kind === 'summit') SD.fall.forEach((at, i) => {
      if (st.rt >= at - 2 && st.rt - dt < at - 2) { st.crack = 2; Sfx.play('starduelCrack'); K.pop(st, 200 + i * 130, FL - 150, 'It is coming loose!', '#ffe0a0', 20); K.pop(st, 1120 - i * 130, FL - 150, 'It is coming loose!', '#ffe0a0', 20); }
      if (st.rt >= at && st.broke === i && st.crack > 0) { st.broke++; st.crack = 0; for (const s of [0, 1]) st.falls.push({ s, i, t: 0 }); Sfx.play('starduelCollapse'); fxShake(0.5); Cam.kick(0, 14); for (const s of [0, 1]) FX.dust(s ? 1175 - i * 130 : 145 + i * 130, FL, 0, 16); }
    });
    if (st.crack > 0) { st.crack = Math.max(0.01, st.crack - dt); if (Math.random() < dt * 14) for (const s of [0, 1]) FX.dust(s ? 1210 - st.broke * 130 - Math.random() * 130 : 110 + st.broke * 130 + Math.random() * 130, FL + 8, 0, 1); }
    for (const f of st.falls) f.t += dt;
  }

  /* ---------- stars and swords ---------- */
  function add(st, o) { const s = Object.assign({ id: ++st.starN, bounces: 0, passed: false, under: false, dead: false, spin: 0, age: 0, blaze: false, trail: [] }, o); s.v = Math.min(SD.vMax * (s.blaze ? 1.25 : 1), s.v * st.course.fast * heat(st)); st.stars.push(s); return s; }
  function throwStar(st, P) {
    const dir = DIR[P.k], lane = P.lowThrow ? 1 : 0, b = P.blazeThrow; add(st, { x: P.x + dir * 30, lane, dir, owner: P.k, blaze: b, v: SD.v0 * (b ? SD.blaze : 1) });
    st.stat.throws[P.k]++; if (b) { st.stat.blazes[P.k]++; Sfx.play('starduelBlaze'); FX.ring(P.x + dir * 30, FL - SD.laneY[lane], 60, '#ffb04a', 6, 0.3); Cam.kick(-dir * 5, 0); } else Sfx.play('ninjaWhoosh', lane ? 0.85 : 1.1);
  }
  function deflect(st, T, s, perfect) {
    const y = FL - SD.laneY[s.lane], X = T.x + -s.dir * SD.reach; T.glint = 1; T.lock = Math.min(T.lock, 0.08); st.stat.deflects[T.k]++; st.roundDef[T.k]++;
    if (s.blaze && !perfect) { // a plain swing only knocks a burning star out of the air
      s.dead = true; T.push = s.dir * 170; T.lock = 0.3; FX.hit(X, y, { k: 0.7, col: '#ffb04a' }); FX.shards(X, y, 8, ['#ffd24a', '#ff8a3a', '#ffffff'], 260); say(st, T, 'Blocked!', '#ffd9a0', 26); Sfx.play('ninjaShing', 0.7); rumble(T.k, 0.3, 0.4, 120); return;
    }
    s.dir = -s.dir; s.owner = T.k; s.bounces++; s.passed = s.under = false; s.v = Math.min(SD.vMax * (s.blaze ? 1.25 : 1), s.v * (perfect ? SD.perfBounce : SD.bounce)); s.x = T.x + s.dir * SD.reach; s.trail.length = 0;
    if (perfect) st.stat.perfects[T.k]++; st.stat.rally = Math.max(st.stat.rally, s.bounces); st.wall = Math.max(st.wall, s.bounces >= 3 ? 1 : 0);
    FX.sparks(s.x, y, perfect ? 18 : 9, perfect ? '#fff6c8' : '#ffffff', s.dir > 0 ? 0 : Math.PI, 0.9, perfect ? 460 : 330); FX.ring(s.x, y, perfect ? 80 : 46, perfect ? '#fff3b0' : '#ffffff', perfect ? 7 : 4, 0.28); FX.flash(s.x, y, perfect ? 74 : 40);
    say(st, T, s.bounces >= 3 ? 'Rally x' + s.bounces + '!' : perfect ? 'Perfect!' : 'Clang!', perfect || s.bounces >= 3 ? '#ffe89a' : '#ffffff', perfect ? 32 : 24);
    Sfx.play('ninjaShing', Math.min(1.6, 0.85 + s.bounces * 0.12)); if (perfect) { Sfx.play('starduelPerfect'); st.slowT = 0.1; hitStop(0.07); Cam.punch(0.06); Lumen.flash('#fff6d8', 0.22); } else { hitStop(0.03); Cam.punch(0.02); }
    rumble(T.k, 0.15, 0.3, 70);
  }
  function hurt(st, T, by, x, y, word) {
    T.bonks++; T.dizzy = SD.dizzy; T.inv = SD.inv; T.swing = null; T.throwT = 0; T.released = true; T.lock = 0; T.duck = false; T.hold = T.charge = 0; st.stat.bonks[by]++;
    say(st, T, word, '#ffffff', 32); fxShake(0.22); Cam.punch(0.05); hitStop(0.06); rumble(T.k, 0.4, 0.7, 180);
    if (T.bonks >= st.need && !st.ink && !st.pl.some(Q => Q !== T && Q.bonks >= st.need)) st.ink = { t: 0, T: 0.32, hit: T.k, x, y };
  }
  function bonk(st, T, s) {
    const y = FL - SD.laneY[s.lane]; s.dead = true; T.push = s.dir * (s.blaze ? 260 : 150); hurt(st, T, 1 - T.k, s.x, y, s.blaze ? 'KA-BONK!' : 'Bonk!');
    FX.hit(s.x, y, { k: s.blaze ? 1.3 : 0.9, col: s.owner < 0 ? '#ffd86a' : PCOL[s.owner] }); K.part(st, s.x, y, -s.dir * 120, -260, 0.9, s.owner === 1 ? '#b9d4ff' : '#ffc0ab', 5, 700, 'star'); if (s.blaze) FX.boom(s.x, y, 0.5);
    Sfx.play('ninjaBonk', 1 + 0.08 * T.bonks); Sfx.play('ninjaDizzy');
  }
  /* ---------- a duelist ---------- */
  function onPosts(st, P, dt, can, i) { // the lake: hop from post to post, and don't go under
    const row = st.posts[P.k], q = row[P.post], mv = can ? (i.right ? 1 : 0) - (i.left ? 1 : 0) : 0; P.walkHeld = mv ? P.walkHeld + dt : 0;
    if (P.leap) {
      const L = P.leap; L.t += dt; const u = Math.min(1, L.t / SD.leapT); P.x = K.lerp(L.x0, L.x1, u); P.h = Math.sin(u * Math.PI) * SD.leapH * Z; P.vx = (L.x1 - L.x0) / SD.leapT;
      if (u >= 1) { P.leap = null; P.h = 0; P.vx = 0; P.land = 1; row[P.post].wob = 1; row[P.post].on = 0; FX.splash(P.x, FL + 26, 0.35); Sfx.play('starduelHop', P.k); }
      return;
    }
    P.vx = 0; q.on += dt; if (can || P.dizzy > 0) { if (q.on > SD.sinkFrom) q.sink += dt / SD.sinkT; }
    if (q.sink >= 1) { // splash!
      const to = row.map((r, n) => [r.sink, n]).filter(r => r[1] !== P.post).sort((a, b) => a[0] - b[0])[0][1]; P.wet = 1; q.sink = 1.15; FX.splash(P.x, FL + 30, 2.4); Sfx.play('starduelSplash');
      if (P.inv <= 0) { hurt(st, P, 1 - P.k, P.x, FL, 'SPLASH!'); st.stat.splash[P.k]++; } P.leap = { x0: P.x, x1: row[to].x, t: 0 }; P.post = to; row[to].sink = Math.min(row[to].sink, 0.1); return;
    }
    const dirPost = P.k ? -1 : 1; // (posts are numbered from the wall to the middle)
    if (mv && P.h <= 0 && P.walkHeld <= dt * 1.5 + (P.land > 0.2 ? 0 : 0.0001) || (mv && P.h <= 0 && P.walkHeld > 0.5)) { const n = P.post + mv * dirPost; P.walkHeld = 0.02; if (n >= 0 && n < 3) { if (row[n].sink > 0.8) return; P.duck = false; P.leap = { x0: P.x, x1: row[n].x, t: 0 }; P.post = n; Sfx.play('starduelHop', P.k); FX.dust(P.x, FL, 0, 3); } }
  }
  function tickDuelist(st, P, dt, live) {
    const p = G.players[P.k], i = p.input, [lo, hi] = bounds(st, P.k), wantJump = p.pendingJump, wantAct = p.pendingAct; p.pendingJump = p.pendingAct = false;
    for (const k of ['thrCd', 'lock', 'whiff', 'inv', 'dizzy']) if (P[k] > 0) P[k] -= dt; for (const [k, r] of [['glint', 3], ['land', 5], ['wet', 0.5]]) if (P[k] > 0) P[k] = Math.max(0, P[k] - dt * r);
    if (P.swing && (P.swing.t += dt) > SD.swingT + 0.06) P.swing = null;
    if (P.push && !st.posts) { P.x = clamp(P.x + P.push * dt, Math.min(P.x, lo), Math.max(P.x, hi)); P.push *= Math.exp(-dt * 7); if (Math.abs(P.push) < 5) P.push = 0; } P.x = P.leap || st.posts ? P.x : clamp(P.x, SD.side[P.k][0], SD.side[P.k][1]);
    if (!P.leap && (P.h > 0 || P.vy > 0)) { P.h += P.vy * dt; P.vy -= SD.grav * dt; if (P.h <= 0) { P.h = 0; P.vy = 0; P.land = 1; FX.dust(P.x, FL, 0, 4); } }
    P.moving = false; const can = live && !st.res && P.dizzy <= 0; if (st.posts && live && !st.res) onPosts(st, P, dt, can, i);
    // the roof under your feet broke off: a quick hop to what is left
    if (!st.posts && (P.x < lo - 1 || P.x > hi + 1)) { P.x += (P.x < lo ? 1 : -1) * 520 * dt; if (P.h <= 0 && live) { P.vy = SD.jumpV * 0.6; P.h = 0.01; } }
    if (!can) { P.duck = false; P.duckA = approach(P.duckA, 0, dt * 12); if (P.throwT > 0) P.throwT -= dt; if (!st.posts) P.vx = 0; P.hold = P.charge = 0; return; }
    if (P.pouch < P.cap) { if (!P.duck) { P.refT += dt; if (P.refT >= P.refill) { P.refT = 0; P.pouch++; Sfx.play('starduelRefill', P.k); } } } else P.refT = 0;
    const swinging = P.swing && P.swing.t < SD.swingT, charging = P.charge > 0;
    if (!swinging) {
      const g = grounded(P); P.duck = g && !!i.down; if (wantJump && g) { P.duck = false; P.vy = SD.jumpV; P.h = 0.01; Sfx.play('starduelHop', P.k); FX.dust(P.x, FL, 0, 3); }
      if (!st.posts) { const mv = (i.right ? 1 : 0) - (i.left ? 1 : 0); P.vx = 0; if (mv && !P.duck) { const x0 = P.x; P.x = clamp(P.x + mv * SD.walk * (g ? 1 : 0.8) * (charging ? 0.45 : 1) * dt, lo, hi); P.vx = (P.x - x0) / dt; P.moving = g; } }
    } else if (!st.posts) P.vx = 0;
    P.duckA = approach(P.duckA, P.duck ? 1 : 0, dt * 12); P.duckT = P.duck ? P.duckT + dt : 0;
    if (P.throwT > 0) { P.throwT -= dt; if (!P.released && SD.throwT - P.throwT >= SD.release) { P.released = true; throwStar(st, P); } }
    // holding on: the next star starts to burn; letting go throws it
    if (i.act && !swinging && P.whiff <= 0 && P.pouch >= SD.blazeCost) { P.hold += dt; const c = clamp((P.hold - SD.chargeFrom) / (SD.charge - SD.chargeFrom), 0, 1); if (c >= 1 && P.charge < 1) { Sfx.play('starduelReady', P.k); FX.ring(P.x, feet(st, P) - 40, 50, '#ffb04a', 5, 0.3); } P.charge = c; }
    else { if (P.charge >= 1 && !i.act && P.throwT <= 0 && P.lock <= 0 && P.pouch >= SD.blazeCost) { P.pouch -= SD.blazeCost; P.throwT = SD.throwT; P.released = false; P.lowThrow = P.duck; P.blazeThrow = true; P.thrCd = SD.throwCd; } P.hold = 0; P.charge = 0; }
    if (!wantAct || P.lock > 0 || P.throwT > 0) return;
    const s = threat(st, P.k), t = s ? tti(s, P) : Infinity;
    if (s && grounded(P) && t <= SD.zone) {
      const low = P.duck, right = s.lane === (low ? 1 : 0), ok = right && t <= winFor(P, s); P.swing = { t: 0, low, ok, star: ok ? s : null, perfect: ok && t <= SD.perf }; P.hold = -9;
      if (ok) P.lock = SD.swingT; else { P.lock = P.whiff = SD.whiffT; st.stat.whiffs[P.k]++; say(st, P, right ? 'Too early!' : low ? 'Too low!' : 'Too high!', '#ffd9d0', 19); Sfx.play('starduelWhiff', P.k); }
      return;
    }
    if (P.thrCd > 0) return; if (P.pouch <= 0) { say(st, P, 'Empty!', '#d9d3ef', 18); Sfx.play('starduelEmpty'); P.thrCd = 0.25; return; }
    P.pouch--; P.throwT = SD.throwT; P.released = false; P.lowThrow = P.duck; P.blazeThrow = false; P.thrCd = SD.throwCd;
  }
  function tickStars(st, dt, live) {
    for (const s of st.stars) {
      if (s.dead) continue; const x0 = s.x; s.x += s.dir * s.v * dt; s.spin += s.dir * dt * (10 + s.v / 60); s.age += dt; const y = FL - SD.laneY[s.lane]; s.trail.push(s.x); if (s.trail.length > 14) s.trail.shift();
      if (middle(st, s, x0)) continue;
      const T = st.pl[s.dir > 0 ? 1 : 0], dx = Math.abs(s.x - T.x), ahead = (T.x - s.x) * s.dir;
      if (!s.passed && live && !st.res) {
        if (T.swing && T.swing.ok && T.swing.star === s && dx <= SD.reach) { T.swing.star = null; deflect(st, T, s, T.swing.perfect); continue; }
        if (dx < SD.hitR) { if (T.inv > 0) s.passed = true; else if (s.lane === 0 ? T.duckA > SD.duckIn : T.h > SD.hopClear) s.under = true; else { bonk(st, T, s); continue; } }
        else if (ahead < -SD.hitR) { s.passed = true; if (s.under) { st.stat.dodges[T.k]++; st.pops = st.pops.filter(q => q.of !== 'dodge' + T.k); K.pop(st, T.x - DIR[T.k] * 60, feet(st, T) - 34, 'Whew!', '#dfe8c4', 19); st.pops[st.pops.length - 1].of = 'dodge' + T.k; } }
      }
      if (s.x < -60 || s.x > 2 * MID + 60) { s.dead = true; if (st.course.kind === 'hall') Sfx.play('starduelTok'); }
    }
    if (st.stars.some(s => s.dead)) st.stars = st.stars.filter(s => !s.dead);
  }
  function tick(st, dt, live) {
    st.t += dt; if (live) st.rt += dt; if (st.wall > 0) st.wall = Math.max(0, st.wall - dt * 0.7);
    // slow motion for a perfect deflect and the last bonk (never in bot tests: G.manual steps don't look at G.slow)
    if (st.slowT > 0) st.slowT -= dt; if (st.ink && st.ink.t < st.ink.T) st.ink.t += dt; G.slow = reduceMotion ? 1 : st.ink && st.ink.t < st.ink.T ? 0.32 : st.slowT > 0 ? 0.4 : 1;
    if (st.posts) for (const [k, row] of st.posts.entries()) row.forEach((q, n) => { q.wob = Math.max(0, q.wob - dt * 1.6); if (st.pl[k].post !== n || st.pl[k].leap) { q.on = 0; q.sink = Math.max(0, q.sink - dt / SD.riseT); } });
    for (const P of st.pl) tickDuelist(st, P, dt, live); tickPlace(st, dt, live); tickStars(st, dt, live);
    if (live && !st.res) { const out = st.pl.filter(P => P.bonks >= st.need); if (out.length) { const w = out.length === 2 ? -1 : 1 - out[0].k; endRound(st, w); st.res.why = w < 0 ? 'Double bonk!' : st.need === 1 ? 'The first bonk wins!' : 'Three bonks on ' + NAMES[1 - w] + '!'; st.res.in = st.ink ? st.ink.T : 0; } }
    if (live && st.res && st.res.why && (st.res.in -= dt) <= 0) matchRoundEnd(st.res.winner, st.res.why); // (after the ink page)
    K.tickFx(st, dt); mirror(st);
  }
  function endRound(st, w) { st.res = { winner: w }; Sfx.play('ninjaGong'); for (const s of st.stars) FX.smoke(s.x, FL - SD.laneY[s.lane], 4); st.stars = []; if (w >= 0) { st.stat.wins[w]++; st.pl[w].cheer = 1; st.pl[w].dizzy = 0; } }
  function mirror(st) { for (const P of st.pl) { K.place(P.k, P.x, feet(st, P)); G.players[P.k].vx = P.vx; } }

  /* ---------- what a duelist faces right now ---------- */
  function plan(st, id) {
    const P = st.pl && st.pl[id]; if (!P) return null; const s = threat(st, id), t = s ? tti(s, P) : Infinity, g = grounded(P), free = P.dizzy <= 0 && !st.res, blocked = [false, false], cover = [0, 0], kind = st.course.kind;
    const ta = SD.release + Math.abs(MID - P.x - DIR[id] * 30) / (SD.v0 * st.course.fast * heat(st));
    if (kind === 'hall') { const h = gongH(st, ta); blocked[0] = gongIn(h, 0); blocked[1] = gongIn(h, 1); }
    if (kind === 'fest') blocked[0] = blocked[1] = dragonIn(st, ta) || dragonIn(st);
    for (const q of st.culms) if (q.grow >= 0.3 && q.cut !== 2) { cover[1]++; if (!q.cut) cover[0]++; }
    const row = st.posts && st.posts[id], post = row ? { n: P.post, sink: row[P.post].sink, leap: !!P.leap, free: [-1, 1].filter(d => row[P.post + d] && row[P.post + d].sink < 0.35).map(d => d * (id ? -1 : 1)) } : null;
    return { star: s, lane: s ? s.lane : -1, tti: t, blaze: !!s && s.blaze, win: s ? winFor(P, s) : P.win, inZone: !!s && t <= SD.zone, inWin: !!s && t <= winFor(P, s), need: !s ? null : s.lane === 0 ? 'duck' : 'hop',
      grounded: g, lowStance: P.duck, canAct: free && P.lock <= 0 && P.throwT <= 0, canThrow: free && P.lock <= 0 && P.throwT <= 0 && P.thrCd <= 0 && P.pouch > 0 && !(s && t <= SD.zone && g), blocked, cover, post, bounds: bounds(st, id), kind };
  }

  /* ---------- painting (the pictures are in js/levels/world29/duel-art.js, DUA) ---------- */
  const bare = fn => Quill.bare(fn);   // (light, trails and splinters are painted as they are, without an ink line round them)
  // a part of a picture: the box x, y, w, h of it, counted from its own origin, laid down there
  function part(sp, x, y, w, h) { const z = _spriteScale * (sp.k || 1), ox = sp.px / z, oy = sp.py / z; ctx.drawImage(sp, (x + ox) * z, (y + oy) * z, w * z, h * z, x, y, w, h); }
  const sil = [null, null];
  function heroOpts(st, P) { // the pose of a duelist this frame, for NJA.hero
    const f = DIR[P.k], air = P.h > 0 || !!P.leap, sw = P.swing, over = !!st.res, o = { s: SD.S, face: f, vx: P.vx, vy: P.leap ? (P.leap.t < SD.leapT / 2 ? -240 : 240) : -P.vy, grounded: !air, tails: clamp(0.25 + Math.abs(P.vx) / 260 + (sw ? 0.5 : 0) + (st.course.kind === 'summit' ? 0.4 : 0), 0, 1), squash: 1 - 0.26 * P.duckA - 0.16 * P.land + (air ? 0.05 : 0) };
    const H2 = (x, y) => [f * x, y], hands = (a, b) => (f > 0 ? [b, a] : [a, b]); // (front hand first)
    if (P.dizzy > 0 || (over && st.res.winner === 1 - P.k)) return Object.assign(o, { dizzy: P.dizzy > 0, mood: 'sad', rot: P.dizzy > 0 ? Math.sin(G.clock * 7) * 0.2 * still() : f * -0.12, pose: P.dizzy > 0 ? null : 'crouch', squash: P.dizzy > 0 ? 1 : 0.86 });
    if (over && st.res.winner === P.k) return Object.assign(o, { mood: 'happy', hands: hands(H2(14, -31), H2(-11, -8)), sword: -1.45, hot: 0 });
    o.mood = 'fierce';
    if (sw) { const u = clamp(sw.t / 0.12, 0, 1), e = 1 - (1 - u) * (1 - u); o.sword = sw.low ? 1.1 - e * 1.9 : -2.3 + e * 2.9; o.hands = hands(H2(10 + 8 * Math.sin(e * 3.1), sw.low ? -9 : -22 + e * 12), H2(-7, -10)); o.rot = f * (sw.low ? 0.06 : 0.14) * e; o.hot = P.gold ? 1 : 0; o.len = 31; }
    else if (P.throwT > 0) { const u = 1 - P.throwT / SD.throwT; o.hands = hands(u < 0.35 ? H2(-8 + u * 20, -22) : H2(17, -15), H2(-6, -9)); o.rot = f * (u < 0.35 ? -0.12 : 0.2); if (u < 0.35) { o.item = 'star'; o.itemR = 6; } }
    else if (P.charge > 0) { o.hands = hands(H2(-13, -21 - P.charge * 2), H2(12, -14)); o.rot = f * -0.1 * P.charge; o.blazing = P.charge; }
    else { o.sword = P.duck ? -0.35 : -1.05 + Math.sin(G.clock * 2.4 + P.k) * 0.05 * still(); o.hands = hands(H2(12, P.duck ? -9 : -13), H2(-8, -8)); o.hot = P.gold ? 0.8 : 0; if (P.whiff > 0) o.mood = 'scared'; }
    return o;
  }
  function drawHero(st, P) {
    const o = heroOpts(st, P), y = feet(st, P); if (P.inv > 0 && P.dizzy <= 0 && !st.res && Math.sin(st.t * 40) > 0.3) o.alpha = 0.5; NJA.hero(P.k, P.x, y, o);
    if (o.blazing) { const q = o.blazing, x = P.x - DIR[P.k] * 26, yy = y - 58 - q * 6; NJA.flame(x, yy + 8, 5 + 9 * q, 16 + 34 * q, st.t, Math.PI); NJA.star(x, yy, 11 + 5 * q, st.t * (6 + 22 * q), P.k, q >= 1 ? 1 : 0); Lumen.lamp(x, yy, 110 + 110 * q, '#e89a4a', 0.8 * q); }
    if (P.swing && P.swing.t < 0.2) { // the stroke the sword leaves in the air
      const f = DIR[P.k], u = clamp(P.swing.t / 0.12, 0, 1), low = P.swing.low; ctx.save(); ctx.translate(P.x + f * 8, y - (low ? 24 : 46)); ctx.scale(f, 1); ctx.globalAlpha = clamp((0.2 - P.swing.t) / 0.09, 0, 1) * (P.swing.ok ? 1 : 0.8); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 96, -2.3, -2.3 + 3.2 * u); ctx.closePath(); if (low) { ctx.scale(1, -0.8); ctx.rotate(-0.3); } ctx.clip(); blitSprite(DUA.arc(P.swing.ok ? 1 : 0), 0, 0); ctx.restore(); }
  }
  const TRAIL = [['#d9713e', '#f6dcb0'], ['#5b86ab', '#e2ecea'], ['#c99a3e', '#f6e8bc']];
  function drawStar(st, s) {
    const y = FL - SD.laneY[s.lane], hot = s.blaze || s.bounces >= 3, r = (s.blaze ? 18 : 13) + Math.min(3, s.bounces), n = s.trail.length, T1 = TRAIL[s.owner === 0 ? 0 : s.owner === 1 ? 1 : 2];
    if (hot) NJA.flame(s.x, y, r * 0.95, 58 + Math.min(40, s.v * 0.03), st.t, s.dir > 0 ? Math.PI / 2 : -Math.PI / 2, s.blaze ? undefined : ['#7a3a22', '#c98a3c', '#ecd08c', '#fbefc4']);
    if (n > 2) bare(() => { const x0 = s.trail[0], L = s.x - x0; for (const [dy, w, a, k, col] of [[0, r * 0.95, 0.5, 1, T1[0]], [-r * 0.1, r * 0.4, 0.85, 0.8, T1[1]], [-r * 0.62, 1.5, 0.6, 0.62, T1[1]], [r * 0.58, 1.3, 0.5, 0.74, T1[0]]]) { ctx.globalAlpha = a; ctx.fillStyle = col; const xa = s.x - L * k; ctx.beginPath(); ctx.moveTo(xa, y + dy); ctx.quadraticCurveTo((xa + s.x) / 2, y + dy - w * 0.4, s.x, y + dy - w / 2); ctx.lineTo(s.x, y + dy + w / 2); ctx.quadraticCurveTo((xa + s.x) / 2, y + dy + w * 0.4, xa, y + dy); ctx.fill(); } ctx.globalAlpha = 1; });
    NJA.star(s.x, y, r, s.spin, s.owner, hot ? 1 : 0); Lumen.lamp(s.x, y, hot ? 170 : 80, hot ? '#e89a4a' : T1[1], hot ? 0.9 : 0.35);
    const T = st.pl[s.dir > 0 ? 1 : 0]; if (!s.passed && !st.res) { const t = tti(s, T); if (t <= winFor(T, s) && t > -0.02 && T.dizzy <= 0) bare(() => { for (const [w, col] of [[5, 'rgba(24,20,30,0.55)'], [2.8, '#fff6dc']]) { ctx.strokeStyle = col; ctx.lineWidth = w; circle(s.x, y, r + 7 + 30 * Math.max(0, t)); ctx.stroke(); } }); }
  }
  // behind the two of them, in the level's own space
  const BEAM = 304;
  function drawBack(st) {
    const k = st.course.kind, t = st.t;
    if (k === 'fest') dancers(st, t);
    if (k === 'hall') { // the gantry; two sandbags pull the gong up as they go down
      blitSprite(DUA.frame(), MID, FL + 1); const h = gongH(st); for (const s of [-1, 1]) { const x = MID + s * 150, y = FL - 205 + h; NJA.cord(MID + s * 20, FL - BEAM - 12, x, FL - BEAM - 12, 3, 2.4); NJA.cord(x + s * 11, FL - BEAM, x + s * 4, y + 4, 0, 2.4); blitSprite(DUA.bag(), x + s * 4, y); for (const X of [MID + s * 20 - s * 11, x]) { ctx.save(); ctx.translate(X, FL - BEAM); ctx.rotate(s * h / 13); blitSprite(DUA.wheel(), 0, 0); ctx.restore(); } } }
  }
  function drawGround(st) {
    const k = st.course.kind, t = st.t;
    if (k === 'grove' || k === 'hall') blitSprite(DUA[k](), 0, FL);
    if (k === 'grove') {
      const CH = DUA.CH, seg = (p, y0, y1) => part(p, -230, -y1, 460, y1 - y0);   // (the stalk between two heights)
      for (const q of st.culms) { const p = DUA.culm(q.i), g = q.grow, top = q.cut === 2 ? SD.laneY[1] + 6 : q.cut === 1 ? SD.laneY[0] + 6 : CH + 56; ctx.save(); ctx.translate(q.x, FL + 6); if (g < 1) { const e = 1 - Math.pow(1 - g, 3); ctx.scale(1, e * (1 + 0.12 * Math.sin(g * 9) * (1 - g))); } ctx.rotate(q.cut ? 0 : Math.sin(t * 1.2 + q.i * 1.7) * 0.008); seg(p, -8, top); if (q.cut) blitSprite(DUA.stump(), 0, -top); ctx.restore(); }
      if (st.bits.length) { ctx.save(); ctx.beginPath(); ctx.rect(MID - 1400, FL - 1400, 2800, 1416); ctx.clip(); }   // (its leaves lie on the grass, not in the earth below)
      for (const b of st.bits) { const u = b.t, y0 = FL - b.y + 6, y1 = b.stump ? SD.laneY[0] + 6 : CH + 56, v = Math.max(0, u - 0.08), w = Math.max(0, u - 0.06); ctx.save(); ctx.globalAlpha = clamp((1.6 - u) / 0.4, 0, 1); ctx.translate(b.x + b.dir * (Math.min(u, 0.12) * 80 + Math.max(0, u - 0.12) * 60), b.y + 4 + Math.min(FL - b.y, v * v * 420)); ctx.rotate(b.dir * Math.min(1.5, w * w * 2.6)); ctx.translate(0, y0); seg(DUA.culm(b.seed), y0, y1); ctx.restore(); }
      if (st.bits.length) ctx.restore();
    }
    if (k === 'hall') { // the gong on its two ropes
      const h = gongH(st), y = FL - h, L = BEAM - h; ctx.save(); ctx.translate(MID, FL - BEAM); ctx.rotate(st.gongA * 0.12); for (const s of [-1, 1]) NJA.cord(s * 20, 0, s * 20, L - 46, 0, 2.6); ctx.translate(st.gongHit > 0 ? Math.sin(t * 90) * 3 * st.gongHit * still() : 0, L); blitSprite(DUA.gong(), 0, 0); ctx.restore(); Lumen.lamp(MID, y, 130 + 170 * st.gongHit, '#ecc478', 0.4 + st.gongHit * 0.6);
      bare(() => { ctx.fillStyle = 'rgba(20,12,14,0.36)'; ctx.beginPath(); ctx.ellipse(MID, FL + 9, 34 - h * 0.1, 5, 0, 0, TAU); ctx.fill(); });
    }
    if (k === 'pond') {
      const S0 = FL + 34; blitSprite(DUA.near(), Math.sin(t * 0.35) * 14, S0 - 24);
      for (let i = 0; i < 5; i++) { const x = ((i * 317 + t * (18 + i * 5)) % 1500) - 90; ctx.save(); ctx.translate(x, S0 + 30 + i * 21 + Math.sin(t * 0.8 + i) * 4); ctx.rotate(Math.sin(t * 5 + i) * 0.05); ctx.scale(0.95 + i * 0.1, 0.95 + i * 0.1); ctx.globalAlpha = 0.62; blitSprite(DUA.fish(i % 3), 0, 0); ctx.restore(); }
      // the posts stand on the bed of the lake: what is below the water stays dark
      for (const row of st.posts) for (const q of row) {
        const dy = Math.min(1.2, q.sink) * 34 + 2 + Math.sin(q.wob * 9) * 3 * q.wob, dx = q.sink > 0.5 && q.sink < 1 ? Math.sin(t * 34) * 1.6 * still() : 0, up = 38 - dy; blitSprite(DUA.ripple(), q.x, S0 + 6 + Math.sin(t * 1.4 + q.x) * 0.8); if (up > -14) { ctx.save(); ctx.translate(q.x + dx, FL + dy); part(DUA.post(), -45, -16, 90, 16 + up); ctx.restore(); bare(() => { ctx.strokeStyle = 'rgba(222,232,212,0.75)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.ellipse(q.x + dx, S0 + 4, 28, 5, 0, 0.1, 3.04); ctx.stroke(); }); }
        bare(() => { const u = (t * 0.5 + q.x * 0.01) % 1; ctx.strokeStyle = `rgba(222,232,212,${(1 - u) * 0.55})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(q.x, S0 + 6, 32 + u * 34, 7 + u * 7, 0, 0, TAU); ctx.stroke(); if (q.sink > 0.35 && q.sink < 1.1) for (let i = 0; i < 6; i++) { const v = (t * 1.6 + i * 0.21) % 1; ctx.strokeStyle = `rgba(232,240,226,${1 - v})`; circle(q.x + Math.sin(i * 2.5) * 34, S0 + 14 - v * 18, 2 + v * 4); ctx.stroke(); } });
      }
      blitSprite(DUA.pads(), 0, S0 - 20 + Math.sin(t * 1.2) * 1.6); Lumen.warp(Cam.view().x, S0 + 4, Cam.view().w, 200, 0.5, 'water');
    }
    if (k === 'fest') { for (const s of [0, 1]) { const x = s ? 1014 : 306, f = s ? 1 : -1; blitSprite(DUA.house(s), x, FL); ctx.save(); ctx.translate(x + f * 250, FL - 1); ctx.scale(f, 1); blitSprite(ROOF.fish(), 0, 0); ctx.restore(); for (let i = 0; i < 3; i++) NJA.lamp(x - 176 + i * 176, FL + 104, 34, (i + s) % 2 ? '#e0a04a' : '#d9713e', 1, Math.sin(t * 1.3 + i + s * 3) * 0.1); } }
    if (k === 'summit') {
      const a = 110 + st.broke * 130, b = 1210 - st.broke * 130, over = st.broke ? 0 : 60, keep = DUA.keep(); blitSprite(DUA.wallK(), MID, FL);
      const gold = (s, x, y) => { ctx.save(); ctx.translate(x, y); ctx.scale(s ? 1 : -1, 1); blitSprite(ROOF.fish(), 0, 0); ctx.restore(); };
      // the next piece already trembles
      const loose = st.crack > 0 ? 130 : 0; ctx.save(); ctx.translate(110, FL); part(keep, a - 110 + loose - (loose ? 0 : over), -74, b - a - loose * 2 + (loose ? 0 : over * 2), 220); ctx.restore();
      const piece = (s, i, dy, rot, dx) => { const x = s ? 1210 - (i + 1) * 130 : 110 + i * 130, o = i ? 0 : 60; ctx.save(); ctx.translate(x + 65 + dx, FL + dy); ctx.rotate(rot); ctx.translate(-65, 0); part2(keep, x - 110 - (s ? 0 : o), 130 + o, s ? 0 : -o); if (!i) gold(s, s ? 128 : 2, -1); if (dy > 1) { blitSprite(DUA.torn(s), s ? 0 : 130, 0); if (i) blitSprite(DUA.torn(1 - s), s ? 130 : 0, 0); } ctx.restore(); };
      const part2 = (sp, x, w, at) => { ctx.save(); ctx.translate(at - x, 0); part(sp, x, -74, w, 220); ctx.restore(); };
      if (loose) for (const s of [0, 1]) { const sh = Math.sin(t * 60 + s) * 2 * still(); piece(s, st.broke, 0, (s ? 1 : -1) * 0.012 * still(), sh); ctx.save(); ctx.globalAlpha = clamp((2 - st.crack) * 2, 0, 1); blitSprite(DUA.crack(), s ? b - 130 : a + 130, FL); ctx.restore(); if (st.broke) blitSprite(DUA.torn(s), (s ? b : a) + sh, FL); }
      else if (st.broke) for (const s of [0, 1]) blitSprite(DUA.torn(s), s ? b : a, FL); else for (const s of [0, 1]) gold(s, s ? 1208 : 112, FL - 1);
      for (const f of st.falls) if (f.t < 1.5) piece(f.s, f.i, f.t * f.t * 520 + 2, (f.s ? 1 : -1) * f.t * 0.9, (f.s ? 1 : -1) * f.t * 30);
    }
  }
  // the festival dragon: paper over hoops, carried on poles by the people in the street. It climbs out of the gap and looks about
  function dancers(st, t) {
    const D = st.dragon, T0 = SD.dragonStay; let head = null, hop = 0;
    if (D) {
      const total = 1 + Math.min(3, Math.ceil(D.ate / 2)), out = clamp((D.t - T0 - total * 0.42) / 1, 0, 1), u = clamp(D.t / 0.6, 0, 1), up = (1 - Math.pow(1 - u, 2)) * (1 - out * out), sneeze = D.t > T0 - 1.1 && D.t < T0 ? (D.t - T0 + 1.1) / 1.1 : 0, blow = D.t >= T0 && D.t < T0 + total * 0.42 ? 1 - ((D.t - T0) % 0.42) / 0.42 : 0;
      const hx = MID + Math.sin(t * 1.7) * 14, hy = FL + 190 - up * 330 - sneeze * 26 + Math.sin(t * 2.6) * 6, n = 16, spine = i => { const v = i / n; return [hx + Math.sin(v * 7 - t * 3.2) * 44 * Math.min(1, v * 2.4), hy + 16 + v * 430]; }; head = { hx, hy, sneeze, blow }; hop = up;
      for (const i of [15, 11, 7, 3]) { const [x, y] = spine(i); ctx.save(); ctx.translate(x, y); ctx.rotate(clamp((x - MID) * 0.002, -0.12, 0.12)); blitSprite(DUA.pole(), 0, 0); ctx.restore(); }
      for (let i = n; i >= 1; i--) { const [x, y] = spine(i), [x2] = spine(i - 1), k = 0.96 - i * 0.012; ctx.save(); ctx.translate(x, y); ctx.rotate(clamp((x2 - x) * 0.014, -0.3, 0.3)); ctx.scale(k, k); blitSprite(DUA.hoop(i % 3), 0, 0); ctx.restore(); }
    }
    // the people below: arms up, on their toes
    for (let i = 0; i < 5; i++) { const j = Math.abs(Math.sin(t * (4.2 + i * 0.3) + i * 1.9)) * (5 + 6 * hop) * still(); blitSprite(RIK.pic.folk(i, true), MID - 92 + i * 46, FL + 296 + (i & 1) * 12 - j); }
    if (!head) return; const { hx, hy, sneeze, blow } = head, shut = sneeze > 0.4 || blow > 0.3, sq = 1 + blow * 0.12 - sneeze * 0.05 + (st.gulp > 0 ? 0.1 * st.gulp : 0), jaw = 3 + st.gulp * 24 + blow * 30 + sneeze * 8;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(Math.sin(t * 1.9) * 0.06 - sneeze * 0.16); ctx.scale(sq * 0.94, (2 - sq) * 0.94);
    bare(() => { ctx.fillStyle = '#4a1418'; ctx.beginPath(); ctx.moveTo(-42, 4); ctx.quadraticCurveTo(-42, 20 + jaw, 0, 34 + jaw); ctx.quadraticCurveTo(42, 20 + jaw, 42, 4); ctx.fill(); }); blitSprite(DUA.jaw(), 0, 14 + jaw); blitSprite(DUA.dragon(shut ? 1 : 0), 0, 0);
    for (const s of [-1, 1]) { if (!shut) { const tgt = st.stars.length ? clamp((st.stars[0].x - MID) / 200, -1, 1) : Math.sin(t * 1.3); blitSprite(DUA.eye(), s * 32 + tgt * 6, -49); } const w = k => Math.sin(t * 4 + k) * 8, q = [s * 44, 0, s * 76, -12 + w(0), s * 96, 14 + w(1), s * 112, 2 + w(2)]; bare(() => { ctx.lineCap = 'round'; for (const [lw, col] of [[6, '#241a20'], [3.4, '#e0b45a']]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.bezierCurveTo(...q.slice(2)); ctx.stroke(); } }); }
    ctx.restore(); Lumen.lamp(hx, hy, 210, '#e8a060', 0.45);
  }
  // paper walls on wheels, close to the lens: behind them the two are shadows on lit paper. A stagehand in black, whom
  // nobody is supposed to see, pushes each of them in and pulls it out again
  const wallP = st => (st.rt - 7) % 14, wallX = st => { const p = wallP(st); if (st.course.kind !== 'hall' || st.rt < 7) return null; const s = p < 1 ? K.smooth(p) : p < 7 ? 1 : p < 8 ? 1 - K.smooth(p - 7) : 0; return s > 0 ? s : null; };
  function drawWalls(st) {
    const s = wallX(st); if (!s) return; const w = 330, h = 330, p = wallP(st), go = p < 1 || p > 7, y = FL + 26;
    for (const k of [0, 1]) {
      const x = k ? 2 * MID + 60 - s * 640 : -390 + s * 640, f = k ? -1 : 1, ex = k ? x + w : x; ctx.save(); ctx.globalAlpha = 0.97; blitSprite(DUA.shoji(), x, y); ctx.globalAlpha = 1; ctx.beginPath(); ctx.rect(x + 6, y - h + 6, w - 12, h - 14); ctx.clip();
      ctx.save(); ctx.globalAlpha = 0.26; ctx.translate(ex + f * 48, y - 2); ctx.scale(-f * (p > 7 ? -1 : 1) * -1, 1); blitSprite(DUA.kuroko(go ? 1 + Math.floor(st.rt * 7) % 2 : 0), 0, 0); ctx.restore();
      ctx.globalAlpha = 0.66; for (const P of st.pl) if (sil[P.k] && Math.abs(P.x - x - w / 2) < w) { const q = sil[P.k]; ctx.drawImage(q.cv, 0, 0, q.cv.width, q.cv.height, P.x - 110, feet(st, P) - 170, 220, 200); }
      bare(() => { ctx.fillStyle = '#2a1a20'; for (const q of st.stars) { ctx.save(); ctx.translate(q.x, FL - SD.laneY[q.lane]); ctx.rotate(q.spin); ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i & 1 ? 5 : 15; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill(); ctx.restore(); } }); ctx.restore();
      for (const gy of [104, 138]) { ctx.save(); ctx.translate(ex, y - gy + (go ? 0 : 34)); ctx.scale(f, 1); blitSprite(DUA.glove(), 0, 0); ctx.restore(); } Lumen.lamp(x + w / 2, y - h / 2, 220, '#ecd09a', 0.4);
    }
  }
  // shadows of the two, taken before the scenery is painted over them
  function shadow(st, P, col) {
    const sc = canvas.width / W, w = Math.round(220 * sc), h = Math.round(200 * sc), q = sil[P.k] && sil[P.k].cv.width === w ? sil[P.k] : (sil[P.k] = { cv: Object.assign(document.createElement('canvas'), { width: w, height: h }) }), c = q.cv.getContext('2d');
    ctx.save(); ctx.setTransform(sc, 0, 0, sc, 0, 0); ctx.clearRect(0, 0, 224, 204); ctx.beginPath(); ctx.rect(0, 0, 220, 200); ctx.clip(); const o = heroOpts(st, P); delete o.alpha; NJA.hero(P.k, 110, 170, o); ctx.restore();
    c.globalCompositeOperation = 'copy'; c.drawImage(canvas, 0, 0, w, h, 0, 0, w, h); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over';
  }
  // the last bonk of a round: one second in ink. Paper, a red sun, two shadows and the line of the star
  function inkPage(st) {
    const q = st.ink; if (!q || q.t >= q.T || reduceMotion) return; const u = q.t / q.T, loser = q.hit, dir = loser ? 1 : -1, z = 1 + u * 0.08;
    if (u < 0.05) { bare(() => { ctx.fillStyle = '#f4ead2'; ctx.fillRect(0, 0, W, H); }); return; }
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); blitSprite(DUA.ink(), 0, 0);
    for (const P of st.pl) if (sil[P.k]) { const x = P.k ? 690 : 270, hit = P.k === loser, dx = hit ? dir * u * 70 : -dir * u * 20; ctx.save(); ctx.translate(x + dx, 424 - (hit ? Math.sin(u * 3.1) * 46 : 0)); if (hit) ctx.rotate(dir * u * 0.9); ctx.drawImage(sil[P.k].cv, -165, -255, 330, 300); ctx.restore(); }
    bare(() => {
      // the star's line: a stroke of white that runs dry
      const v = clamp((u - 0.05) / 0.12, 0, 1), xa = loser ? 0 : W, xb = xa + dir * W * v; ctx.globalAlpha = clamp((1 - u) / 0.3, 0, 1); const N = 13; for (let i = 0; i < N; i++) { const d = Math.abs(i - 6), y0 = 308 + i * 3.9, a = xa + dir * W * v * ((i * 7) % 5) * 0.012 * d, e = xb - dir * W * v * (d * 0.035 + ((i * 3) % 4) * 0.03); ctx.fillStyle = i % 6 === 4 ? '#ddcca8' : '#fbf5e4'; ctx.beginPath(); ctx.moveTo(a, y0 - 2); ctx.quadraticCurveTo((a + e) / 2, y0 - 4 + (6 - i) * 0.8, e, 331 + (i - 6) * 1.1); ctx.quadraticCurveTo((a + e) / 2, y0 + 4 + (6 - i) * 0.8, a, y0 + (d > 4 ? 1.4 : 3.6)); ctx.fill(); } ctx.globalAlpha = 1;
      if (u > 0.1) for (let i = 0; i < 34; i++) { const an = i * 2.4, d = (u - 0.1) * 400 * (0.3 + K.hash(i)), k = 1 - u; ctx.fillStyle = i % 4 ? '#1f1b22' : '#b53a28'; ctx.beginPath(); ctx.ellipse((loser ? 690 : 270) + Math.cos(an) * d, 350 + Math.sin(an) * d * 0.7, (10 * k + 2) * (0.5 + K.hash(i + 40)), (4 * k + 1) * (0.6 + K.hash(i + 70) * 0.6), an, 0, TAU); ctx.fill(); }
    });
    ctx.restore();
  }

  /* ---------- the HUD: lanterns, pouch, one line of help ---------- */
  const life = (k, on, z) => artSprite('duel:life' + k + (on ? 1 : 0) + z, 34 * z, 40 * z, 17 * z, 8 * z, c => NJA.chochin(c, 0, 0, 22 * z, on ? (k ? '#3f78c0' : '#d9713e') : '#6a6258', on));
  function hudBox(st, P) {
    const z = hudBig() ? 1.35 : 1, left = !P.k, w = 172 * z, h = 34 * z, x = left ? 14 : W - HUD.right - w, y = 44, dir = left ? 1 : -1; pill(x, y, w, h, 'left'); let q = left ? x + 20 * z : x + w - 20 * z;
    for (let n = 0; n < st.need; n++) { const on = n < st.need - P.bonks, sp = life(P.k, on, z); blitSprite(sp, q, y + 4.5 * z); q += dir * 23 * z; } q += dir * 8 * z;
    for (let n = 0; n < P.cap; n++) { const on = n < P.pouch; ctx.globalAlpha = on ? 1 : 0.28; NJA.star(q, y + h / 2, 8 * z, on ? 0.4 : 0, P.k, P.gold >= 2 ? 1 : 0); ctx.globalAlpha = 1; if (n === P.pouch && P.refT > 0) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2 * z; ctx.beginPath(); ctx.arc(q, y + h / 2, 9 * z, -1.57, -1.57 + TAU * P.refT / P.refill); ctx.stroke(); } q += dir * 21 * z; }
  }
  function hud(st) {
    for (const P of st.pl) hudBox(st, P); const live = isLive() && !st.res;
    if (st.msg) { const m = st.msg, s = '★ ' + m.text, fs = 17; ctx.save(); ctx.globalAlpha = clamp(Math.min(m.t * 6, (m.life - m.t) * 3), 0, 1); ctx.font = K.FONT(fs); const w = ctx.measureText(s).width + 34; pill(W / 2 - w / 2, 94, w, 30, 'left'); text(s, W / 2, 109.5, fs, C.gold, 'center', 'body'); ctx.restore(); }
    if (!live) return;
    for (const P of st.pl) { const pl = plan(st, P.k), at = { at: [P.x, feet(st, P) - 78] }; if (P.dizzy > 0) continue; const learn = st.round <= 2 || P.gold;
      if (learn && pl.star && pl.tti < 0.95) { if (pl.inWin && pl.grounded && pl.canAct && (pl.lane === 1) === pl.lowStance) HUD.prompt(P.k, 'act', 'Swing!', at); else HUD.prompt(P.k, pl.lane ? 'jump' : 'down', pl.lane ? 'Hop!' : 'Duck!', at); }
      else if (pl.post && pl.post.sink > 0.3 && !pl.post.leap) HUD.prompt(P.k, ['left', 'right'], 'Move!', at);
      else if (st.round === 1 && st.rt > 4 && st.stat.throws[P.k] === 0) HUD.prompt(P.k, 'act', 'Throw!', at);
      else if (st.round <= 2 && st.rt > 10 && st.stat.throws[P.k] > 2 && !st.stat.blazes[P.k] && P.pouch >= 2 && !pl.star) HUD.prompt(P.k, 'act', P.charge >= 1 ? 'Let go!' : 'Hold for a fire star', at); }
  }

  MODES.starduel = {
    plan, test: { SD, COURSES, tti, threat, gongH, dragonIn }, show: { newRound, back: drawBack, ground: drawGround, hero: drawHero, star: drawStar }, softOf: q => NJA.soft(q), pictures() { NJA.puffs(); NJA.bags(); NJA.flakes('#b9b768', '#8fa858', '#cfc67e', '#d8a8ac', '#e6c8c0', '#e2b0a8', '#f0d4c4', '#d8989a'); for (const k of [0, 1]) for (const on of [true, false]) for (const z of [1, 1.35]) life(k, on, z); DUA.album(); NJA.ahead(...G.level.def.scenes.slice(1)); }, act: { label: 'throw' },
    setup(st) { st.t = 0; st.inT = [0, 0]; st.personT = 0; st.stat = { wins: [0, 0], bonks: [0, 0], throws: [0, 0], deflects: [0, 0], perfects: [0, 0], dodges: [0, 0], whiffs: [0, 0], blazes: [0, 0], splash: [0, 0], cuts: [0, 0], gongs: 0, rally: 0 }; st.stats = { helps: 0 }; K.fx(st); newRound(st, 1, { wins: [0, 0] }); },
    resetRound(n, info) { const st = G.mst; newRound(st, n, info); HUD.chapter(st.course.name, info.suddenDeath ? 'The first bonk wins' : st.course.sub); },
    go() { const st = G.mst, g = st.pl.filter(P => P.gold); if (g.length) K.goldHelp(st, (g[0].gold >= 2 ? 'Gold sword and pouch for ' : 'Gold sword for ') + NAMES[g[0].k] + ': easier deflects!'); },
    step(dt) { tick(G.mst, dt, true); }, idle(dt) { const st = G.mst; if (st.pl) tick(st, dt, false); },
    timeUp() { const st = G.mst; if (st.res) return { winner: st.res.winner, reason: st.res.why }; const [a, b] = st.pl, d = st.roundDef, w = a.bonks !== b.bonks ? (a.bonks < b.bonks ? 0 : 1) : d[0] !== d[1] ? (d[0] > d[1] ? 0 : 1) : -1; endRound(st, w); return { winner: w, reason: w < 0 ? 'Time! All square!' : a.bonks !== b.bonks ? 'Time! Fewer bonks wins!' : 'Time! More deflects wins!' }; },
    tiebreak() { const s = G.mst.stat; for (const [k, r] of [['bonks', 'More bonks landed wins the tiebreak!'], ['deflects', 'More deflects wins the tiebreak!']]) if (s[k][0] !== s[k][1]) return { winner: s[k][0] > s[k][1] ? 0 : 1, reason: r }; return -1; },
    backdrop() { const st = G.mst; if (!st.pl) return; if (wallX(st)) for (const P of st.pl) shadow(st, P, '#2a1424'); else if (st.ink && st.ink.t < st.ink.T) for (const P of st.pl) shadow(st, P, '#17121c'); },
    back() { const st = G.mst; if (st.pl) drawBack(st); },
    draw() { const st = G.mst; if (!st.pl) return; drawGround(st); if (st.course.kind !== 'pond') bare(() => { ctx.fillStyle = 'rgba(16,14,24,0.34)'; for (const P of st.pl) { ctx.beginPath(); ctx.ellipse(P.x, FL + 6, 30 - Math.min(14, P.h * 0.12), 5.5, 0, 0, TAU); ctx.fill(); } }); const o = st.pl.slice().sort((a, b) => (a.dizzy > 0) - (b.dizzy > 0)); for (const P of o) drawHero(st, P); for (const s of st.stars) drawStar(st, s); K.hide(st); },
    drawTop() { const st = G.mst; K.unhide(st); if (!st.pl) return; K.drawParts(st); drawWalls(st); for (const q of st.pops) wordPop(q, 1.3, 34, 0.35, 0.14); },
    printPage() { const st = G.mst; if (st.pl) inkPage(st); },
    hud() { const st = G.mst; if (st.pl && G.match) hud(st); },
    stats() {
      const st = G.mst, s = st.stat; if (!s) return []; const out = [{ label: 'Rounds won', values: (G.match ? G.match.wins : s.wins).slice() }, { label: 'Bonks landed', values: s.bonks.slice() }, { label: 'Deflects', values: s.deflects.slice() }, { label: 'Perfect deflects', values: s.perfects.slice() }];
      out.push(s.rally >= 2 ? '★ Longest rally: ' + s.rally + ' clangs in a row' : '★ Bamboo cut: ' + (s.cuts[0] + s.cuts[1]) + ' stalks'); const hl = K.helpLine(st.stats ? st.stats.helps : 0); if (hl) out.push(hl); return out;
    },
  };

  /* ---------- sounds ---------- */
  Object.assign(Sfx.extra, {
    starduelRefill(id) { this.tone(id ? 880 : 990, 0.04, 'triangle', 0.018, id ? 1100 : 1240); },
    starduelHop(id) { this.tone(id ? 300 : 340, 0.12, 'sine', 0.035, id ? 520 : 600); },
    starduelWhiff() { this.tone(520, 0.16, 'sawtooth', 0.018, 180); this.noise(0.12, { f: 2400, to: 900, vol: 0.03 }); },
    starduelEmpty() { this.tone(180, 0.05, 'square', 0.025, 150); },
    starduelTok() { this.tone(150, 0.05, 'triangle', 0.03, 100); },
    starduelPerfect() { [1319, 1568, 2093].forEach((f, i) => this.tone(f, 0.1, 'triangle', 0.035, null, 0.04 + i * 0.05)); },
    starduelReady(id) { this.tone(id ? 620 : 700, 0.14, 'sawtooth', 0.02, id ? 1240 : 1400); this.noise(0.2, { f: 700, to: 2600, vol: 0.04 }); },
    starduelBlaze() { this.noise(0.45, { f: 500, to: 3000, vol: 0.1 }); this.tone(220, 0.3, 'sawtooth', 0.04, 720); },
    starduelCut() { this.noise(0.09, { f: 3800, to: 1200, vol: 0.1 }); this.tone(520, 0.07, 'triangle', 0.05, 240, 0.02); this.noise(0.5, { f: 900, to: 300, vol: 0.035, delay: 0.14 }); },
    starduelSprout() { [330, 494, 740].forEach((f, i) => this.tone(f, 0.12, 'sine', 0.045, f * 1.5, i * 0.05)); },
    starduelGulp() { this.tone(420, 0.12, 'sine', 0.06, 160); this.tone(200, 0.1, 'sine', 0.05, 320, 0.12); },
    starduelDragon() { this.tone(130, 0.7, 'sawtooth', 0.05, 240); this.noise(0.7, { f: 300, to: 900, vol: 0.07 }); [523, 659, 523, 784].forEach((f, i) => this.tone(f, 0.07, 'square', 0.018, null, 0.1 + i * 0.09)); },
    starduelSniff() { this.noise(0.3, { f: 800, to: 2200, vol: 0.05 }); this.noise(0.3, { f: 900, to: 2600, vol: 0.06, delay: 0.45 }); },
    starduelAchoo() { this.noise(0.5, { f: 2600, to: 240, vol: 0.2 }); this.tone(520, 0.3, 'sawtooth', 0.06, 110); },
    starduelSplash() { this.noise(0.45, { f: 1600, to: 300, vol: 0.14 }); this.tone(520, 0.22, 'sine', 0.05, 150); },
    starduelCrack() { [0, 0.16, 0.5, 0.9, 1.4].forEach(d => this.noise(0.08, { f: 2200, to: 500, vol: 0.09, delay: d })); },
    starduelCollapse() { this.noise(1.1, { f: 420, to: 70, vol: 0.2 }); this.tone(90, 0.7, 'sine', 0.13, 38); [0.2, 0.34, 0.5, 0.72].forEach(d => this.noise(0.06, { f: 3000, to: 1400, vol: 0.05, delay: d })); },
  });

  /* ---------- the level ---------- */
  NINJA.defs.starduel = { drawn: true,
    name: 'Throwing Star Duel', world: 28, kind: 'versus', mode: 'starduel', ownStep: true, big: true,
    cam: { zoom: 1.24, min: 0.727, look: 0, pad: [205, 190], y: 0.66, leash: false },
    match: { bestOf: 5, roundTime: SD.roundTime }, act: { label: 'throw' }, tagLift: 30,
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> step <kbd>W</kbd> hop <kbd>S</kbd> duck', bo: '<kbd>←</kbd><kbd>→</kbd> step <kbd>↑</kbd> hop <kbd>↓</kbd> duck', pad: 'stick steps and ducks, <span data-glyph="a"></span> hops,' },
    tip: 'Duck ▼ high stars, hop ▲ low ones, or swing at the last moment to bat one back. Hold to throw fire!',
    theme: { scene: 'njaGrove', life: '' }, loadScene: 'njaGrove', scenes: ['njaGrove', 'njaHall', 'njaPond', 'njaFest', 'njaSummit'], switches: {}, signs: [],
    map: (() => { const r = '.'.repeat(44), m = Array(28).fill(r); m[22] = '............1...................2' + r.slice(33); return m; })(),
  };
})();
