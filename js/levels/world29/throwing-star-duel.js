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
   Heights are scaled by Z because the ninjas are drawn at S = 2 (twice the engine body). Art: js/levels/world29/ninja-art.js.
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
    Lumen.look({ hall: { day: 0.8, rays: 0.12 }, pond: { day: 0.86, rays: 0.1 }, fest: { day: 0.84, rays: 0.08 }, summit: { day: 0.98, rays: 0.4 }, grove: { day: 1, rays: 0.5 } }[c.kind]);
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
  const say = (st, P, word, col, size) => K.pop(st, P.x, feet(st, P) - 96, word, col, size);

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
    if (live && kind === 'grove') for (const [at, odd] of [[15, 0], [28, 1]]) if (st.rt >= at && st.rt - dt < at) { for (const q of st.culms) if (q.cut && (q.i === 1 + odd || q.i === 2 - odd || q.i === (odd ? 3 : 0))) { q.cut = 0; q.grow = 0; q.t = 9; FX.dust(q.x, FL, 0, 8); } Sfx.play('starduelSprout'); K.pop(st, MID, FL - 190, 'Sproing!', '#d8f090', 28); }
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
        else if (ahead < -SD.hitR) { s.passed = true; if (s.under) { st.stat.dodges[T.k]++; K.pop(st, T.x - DIR[T.k] * 60, feet(st, T) - 34, s.lane ? 'Hop!' : 'Whew!', '#d9ffd0', 19); } }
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

  /* ---------- painting: the ground of each place ---------- */
  const GW = 1560, GX = -120;   // the ground pictures are a little wider than the map
  const ground = (key, h, up, paint) => artSprite('duel:' + key, GW, h, -GX, up, paint);
  const GR = {
    grove: () => ground('grove', 240, 40, c => {
      const R = Brush.rng(4), x0 = GX, x1 = GX + GW, f = x => Math.sin(x * 0.013) * 1.6; const g = c.createLinearGradient(0, 0, 0, 170); g.addColorStop(0, '#a98a5c'); g.addColorStop(0.25, '#7a5f42'); g.addColorStop(1, '#3a2d2c'); c.fillStyle = g; c.fillRect(x0, 0, GW, 200);
      for (let i = 0; i < 260; i++) { const x = R(x0, x1), y = R(8, 170); c.fillStyle = R() < 0.5 ? 'rgba(40,26,20,0.26)' : 'rgba(255,230,170,0.13)'; c.beginPath(); c.ellipse(x, y, R(6, 34), R(1.5, 5), R(-0.1, 0.1), 0, 6.3); c.fill(); }
      for (let i = 0; i < 26; i++) Brush.rock(c, R(x0, x1), R(56, 160), R(12, 34), { mid: '#8f8a78', moss: '#7fa04a' }, i);
      for (let i = 0; i < 20; i++) { const x = R(x0, x1); c.strokeStyle = 'rgba(60,40,28,0.8)'; c.lineWidth = R(3, 8); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, 24); c.bezierCurveTo(x + R(-30, 30), 60, x + R(-50, 50), 90, x + R(-60, 60), 140); c.stroke(); }
      for (const [d, col, k] of [[13, '#3f6a34', 1], [8, '#5f9340', 0.9], [3, '#8abb50', 0.6]]) { c.fillStyle = col; c.beginPath(); c.moveTo(x0, -2); for (let x = x0; x <= x1; x += 7) c.lineTo(x, f(x) - 1); c.lineTo(x1, d); for (let x = x1; x >= x0; x -= 9) c.lineTo(x, d + Math.sin(x * 0.31) * 4 * k + Math.sin(x * 0.09) * 5 * k); c.fill(); } c.strokeStyle = 'rgba(236,255,170,0.75)'; c.lineWidth = 2; c.beginPath(); for (let x = x0; x <= x1; x += 8) c.lineTo(x, f(x) - 1); c.stroke();
      Brush.grass(c, x0, x1, x => f(x) + 1, 9, ['#6fa544', '#8abb50', '#4f8a3a'], 5); for (let i = 0; i < 46; i++) NJA.blade(c, R(x0, x1), R(2, 26), R(12, 22), R(-0.5, 3.6), R.pick(['#d8c070', '#b89a4a', '#e0d48a']));
    }),
    hall: () => ground('hall', 220, 20, c => {
      const x0 = GX, x1 = GX + GW, R = Brush.rng(6), g = c.createLinearGradient(0, 0, 0, 180); g.addColorStop(0, '#c88a4e'); g.addColorStop(0.35, '#8a4f30'); g.addColorStop(1, '#3a1f20'); c.fillStyle = g; c.fillRect(x0, 0, GW, 200);
      for (let k = 0, y = 12; k < 8; k++) { const h = 14 + k * 4; c.strokeStyle = 'rgba(40,16,16,0.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.strokeStyle = 'rgba(255,214,150,0.2)'; c.beginPath(); c.moveTo(x0, y + 2); c.lineTo(x1, y + 2); c.stroke(); for (let i = 0; i < 12; i++) { const x = R(x0, x1); c.strokeStyle = 'rgba(40,16,16,0.6)'; c.beginPath(); c.moveTo(x, y); c.lineTo(MID + (x - MID) * (1 + h / 300), y + h); c.stroke(); } y += h; }
      for (let i = 0; i < 180; i++) { c.strokeStyle = R() < 0.5 ? 'rgba(60,24,18,0.25)' : 'rgba(255,220,160,0.14)'; c.lineWidth = R(0.6, 1.6); const x = R(x0, x1), y = R(8, 180); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 40, y + R(-3, 3), x + R(60, 130), y); c.stroke(); }
      for (let i = 0; i < 12; i++) { const x = x0 + i * 140 + 20, q = c.createLinearGradient(0, 4, 0, 130); q.addColorStop(0, 'rgba(255,220,150,0.34)'); q.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = q; c.beginPath(); c.moveTo(x, 6); c.lineTo(x + 86, 6); c.lineTo(MID + (x + 86 - MID) * 1.14, 130); c.lineTo(MID + (x - MID) * 1.14, 130); c.fill(); }
      c.fillStyle = '#3a1a1c'; c.fillRect(x0, -4, GW, 5); c.fillStyle = 'rgba(255,232,180,0.8)'; c.fillRect(x0, 1, GW, 2);
      for (const s of [-1, 1]) { const x = MID + s * 350; c.fillStyle = 'rgba(200,48,44,0.8)'; c.fillRect(x - 210, 3, 420, 5); } c.strokeStyle = '#e8b84a'; c.lineWidth = 3; c.beginPath(); c.ellipse(MID, 40, 120, 22, 0, 0, 6.3); c.stroke();
    }),
  };
  const roofPic = (key, x0, x1, h, col, gold) => artSprite('duel:roof' + key, x1 - x0 + 160, h + 90, 80 - x0, 60, c => { NJA.tiles(c, x0, x1, 0, h, col, key.length * 3 + 2); for (const [x, s] of [[x0 - 4, -1], [x1 + 4, 1]]) { if ((gold & 1 && s < 0) || (gold & 2 && s > 0)) { c.save(); c.translate(x, 2); c.scale(s, 1); const g = c.createLinearGradient(0, -50, 0, 0); g.addColorStop(0, '#fff0b0'); g.addColorStop(1, '#c88a2a'); c.fillStyle = g; c.strokeStyle = '#6a3f16'; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-18, -26, 6, -30); c.quadraticCurveTo(20, -34, 14, -54); c.quadraticCurveTo(34, -40, 26, -20); c.quadraticCurveTo(22, -4, 10, 0); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = 'rgba(120,70,20,0.6)'; c.lineWidth = 1.3; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(4 + i * 3, -8 - i * 7, 6, 0.4, 2.4); c.stroke(); } c.fillStyle = '#6a3f16'; circleOn(c, -7, -14, 2); c.fill(); c.restore(); } } }, 1);
  const postPic = () => artSprite('duel:post', 90, 230, 45, 14, c => { const g = c.createLinearGradient(-26, 0, 26, 0); g.addColorStop(0, '#3a2430'); g.addColorStop(0.45, '#8a5a44'); g.addColorStop(0.75, '#c08a5c'); g.addColorStop(1, '#6a4238'); c.fillStyle = g; rrOn(c, -26, 0, 52, 210, 6); c.fill(); for (let i = 0; i < 9; i++) { c.strokeStyle = 'rgba(40,20,24,0.4)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-22 + i * 5.4, 8); c.lineTo(-22 + i * 5.4 + (i % 3 - 1) * 2, 200); c.stroke(); } c.fillStyle = '#e0b07a'; c.beginPath(); c.ellipse(0, 0, 27, 7, 0, 0, 6.3); c.fill(); c.strokeStyle = '#6a4238'; c.lineWidth = 1.8; c.stroke(); for (const k of [0.72, 0.44, 0.18]) { c.beginPath(); c.ellipse(1, 0, 27 * k, 7 * k, 0, 0, 6.3); c.stroke(); } c.fillStyle = '#e8dcb8'; for (const y of [26, 36]) { rrOn(c, -28, y, 56, 8, 3); c.fill(); } c.strokeStyle = 'rgba(120,90,60,0.7)'; c.lineWidth = 1.2; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(-26 + i * 4.8, 44); c.lineTo(-22 + i * 4.8, 26); c.stroke(); } c.fillStyle = 'rgba(80,140,90,0.6)'; for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(-22 + i * 7.4, 66 + (i % 3) * 7, 7, 12, 0, 0, 6.3); c.fill(); } });
  const culmPic = i => artSprite('duel:culm' + i, 260, 520, 130, 500, c => NJA.bamboo(c, 0, 0, 480, 24, i & 1 ? '#7fb04a' : '#6fa544', i * 5 + 2, i & 1 ? 14 : -14));

  /* ---------- painting: the world ---------- */
  const sil = [null, null];
  function heroOpts(st, P) { // the pose of a duelist this frame, for NJA.hero
    const f = DIR[P.k], air = P.h > 0 || !!P.leap, sw = P.swing, over = !!st.res, o = { s: SD.S, face: f, vx: P.vx, vy: P.leap ? (P.leap.t < SD.leapT / 2 ? -240 : 240) : -P.vy, grounded: !air, tails: clamp(0.25 + Math.abs(P.vx) / 260 + (sw ? 0.5 : 0) + (st.course.kind === 'summit' ? 0.4 : 0), 0, 1), squash: 1 - 0.26 * P.duckA - 0.16 * P.land + (air ? 0.05 : 0) };
    const H2 = (x, y) => [f * x, y], hands = (a, b) => (f > 0 ? [b, a] : [a, b]); // (front hand first)
    if (P.dizzy > 0 || (over && st.res.winner === 1 - P.k)) return Object.assign(o, { dizzy: P.dizzy > 0, mood: 'sad', rot: P.dizzy > 0 ? Math.sin(G.clock * 7) * 0.2 * still() : f * -0.12, pose: P.dizzy > 0 ? null : 'crouch', squash: P.dizzy > 0 ? 1 : 0.86 });
    if (over && st.res.winner === P.k) return Object.assign(o, { mood: 'happy', hands: hands(H2(14, -31), H2(-11, -8)), sword: -1.45, hot: 0 });
    o.mood = 'fierce';
    if (sw) { const u = clamp(sw.t / 0.12, 0, 1), e = 1 - (1 - u) * (1 - u); o.sword = sw.low ? 1.1 - e * 1.9 : -2.3 + e * 2.9; o.hands = hands(H2(10 + 8 * Math.sin(e * 3.1), sw.low ? -9 : -22 + e * 12), H2(-7, -10)); o.rot = f * (sw.low ? 0.06 : 0.14) * e; o.hot = P.gold ? 1 : 0; o.len = 31; }
    else if (P.throwT > 0) { const u = 1 - P.throwT / SD.throwT; o.hands = hands(u < 0.35 ? H2(-8 + u * 20, -22) : H2(17, -15), H2(-6, -9)); o.rot = f * (u < 0.35 ? -0.12 : 0.2); if (u < 0.35) { o.item = 'star'; o.itemR = 6; } }
    else if (P.charge > 0) { o.hands = hands(H2(-13, -21 - P.charge * 2), H2(12, -14)); o.hands = [o.hands[0], o.hands[1]]; o.rot = f * -0.1 * P.charge; o.blazing = P.charge; }
    else { o.sword = P.duck ? -0.35 : -1.05 + Math.sin(G.clock * 2.4 + P.k) * 0.05 * still(); o.hands = hands(H2(12, P.duck ? -9 : -13), H2(-8, -8)); o.hot = P.gold ? 0.8 : 0; if (P.whiff > 0) o.mood = 'scared'; }
    return o;
  }
  function drawHero(st, P) {
    const o = heroOpts(st, P), y = feet(st, P); if (P.inv > 0 && P.dizzy <= 0 && !st.res && Math.sin(st.t * 40) > 0.3) o.alpha = 0.5; NJA.hero(P.k, P.x, y, o);
    if (o.blazing) { const q = o.blazing, x = P.x - DIR[P.k] * 26, yy = y - 58 - q * 6, r = 11 + 5 * q; NJA.glow(ctx, x, yy, 60 * q, '#ff9a3a', 0.6 * q); for (let i = 0; i < 5; i++) { const u = (st.t * 2.4 + i * 0.2) % 1; ctx.globalAlpha = (1 - u) * q; ctx.fillStyle = i & 1 ? '#ffd24a' : '#ff7a2a'; circle(x + Math.sin(i * 2.4 + st.t * 9) * 9, yy - u * 34, 6 * (1 - u) + 1); ctx.fill(); } ctx.globalAlpha = 1; NJA.star(x, yy, r, st.t * (6 + 22 * q), P.k, q >= 1 ? 1 : 0); Lumen.lamp(x, yy, 120 + 120 * q, '#ff9a3a', 0.9 * q); }
    if (P.swing && P.swing.t < 0.17) { const f = DIR[P.k], u = clamp(P.swing.t / 0.12, 0, 1), low = P.swing.low, cx = P.x + f * 8, cy = y - (low ? 22 : 46), a1 = low ? 1.1 - u * 1.9 : -2.1 + u * 2.8, a0 = low ? Math.min(1.1, a1 + 1.4) : Math.max(-2.1, a1 - 1.7), good = P.swing.ok; ctx.save(); ctx.translate(cx, cy); ctx.scale(f, 1); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, 0, 26, 0, 0, 78); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.8, good ? 'rgba(255,244,200,0.75)' : 'rgba(200,214,255,0.4)'); g.addColorStop(1, 'rgba(255,255,255,0.05)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 76, Math.min(a0, a1), Math.max(a0, a1)); ctx.arc(9, 5, 50, Math.max(a0, a1), Math.min(a0, a1), true); ctx.fill(); ctx.restore(); }
  }
  function drawStar(st, s) {
    const y = FL - SD.laneY[s.lane], hot = s.blaze || s.bounces >= 3, col = s.owner === 0 ? '255,150,92' : s.owner === 1 ? '120,176,255' : '255,214,106', r = (s.blaze ? 18 : 13) + Math.min(3, s.bounces), n = s.trail.length;
    if (n > 2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [w, a, cl] of hot ? [[r * 1.7, 0.4, '255,110,40'], [r * 0.9, 0.6, '255,210,110']] : [[r * 1.1, 0.34, col], [r * 0.45, 0.5, '255,255,255']]) { const x0 = s.trail[0], g = ctx.createLinearGradient(x0, 0, s.x, 0); g.addColorStop(0, `rgba(${cl},0)`); g.addColorStop(1, `rgba(${cl},${a})`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(s.x, y - w / 2); ctx.lineTo(s.x, y + w / 2); ctx.fill(); } ctx.restore(); }
    if (hot) for (let i = 0; i < 4; i++) { const u = (st.t * 3 + i * 0.25) % 1; ctx.globalAlpha = 1 - u; ctx.fillStyle = i & 1 ? '#ffd24a' : '#ff7a2a'; circle(s.x - s.dir * u * 46, y + Math.sin(i * 2 + st.t * 20) * 8, 6 * (1 - u) + 1); ctx.fill(); } ctx.globalAlpha = 1;
    NJA.star(s.x, y, r, s.spin, s.owner, hot ? 1 : 0); Lumen.lamp(s.x, y, hot ? 190 : 90, hot ? '#ff9a4a' : `#${s.owner === 0 ? 'ffb080' : s.owner === 1 ? '9fc4ff' : 'ffe08a'}`, hot ? 1 : 0.45);
    const T = st.pl[s.dir > 0 ? 1 : 0]; if (!s.passed && !st.res) { const t = tti(s, T); if (t <= winFor(T, s) && t > -0.02 && T.dizzy <= 0) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; circle(s.x, y, r + 7 + 30 * Math.max(0, t)); ctx.stroke(); } }
  }
  function drawBack(st) { // behind the play space, in the level's own space
    const k = st.course.kind, t = st.t;
    if (k === 'summit') { const pic = artSprite('duel:branch', 620, 260, 20, 40, c => { const R = Brush.rng(5); c.lineCap = 'round'; for (const [w, col] of [[20, '#2a1424'], [14, '#5a2f34'], [4, '#9a5a48']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-20, 0); c.bezierCurveTo(120, 20, 240, 70, 420, 60); c.moveTo(170, 36); c.bezierCurveTo(230, 90, 260, 110, 330, 150); c.stroke(); } for (let i = 0; i < 210; i++) { const u = R(0.1, 1), side = R() < 0.35, x = side ? 170 + u * 170 : u * 430, y = side ? 40 + u * 112 : 12 + Math.sin(u * 2.2) * 54; Brush.bush; c.fillStyle = R.pick(['#ff9fb8', '#ffc4d0', '#e8708f', '#ffe0e6', '#d8587c']); circleOn(c, x + R(-34, 34), y + R(-28, 34), R(5, 13)); c.fill(); } }); ctx.save(); ctx.translate(-20, FL - 420 + Math.sin(t * 0.8) * 3); blitSprite(pic, 0, 0); ctx.restore(); ctx.save(); ctx.translate(1340, FL - 450 + Math.sin(t * 0.7 + 1) * 3); ctx.scale(-1, 1); blitSprite(pic, 0, 0); ctx.restore(); }
    if (k === 'fest') dragonDraw(st, t);
  }
  function drawGround(st) {
    const k = st.course.kind, t = st.t, V = Cam.view();
    if (k === 'grove' || k === 'hall') blitSprite(GR[k](), 0, FL);
    if (k === 'grove') {
      for (const q of st.culms) { const p = culmPic(q.i), sw = Math.sin(t * 1.2 + q.i * 1.7) * 0.008, g = q.grow; const part = (y0, y1) => { const sc = _spriteScale * (p.k || 1); ctx.drawImage(p.cv || p, 0, (500 - y1) * sc, 260 * sc, (y1 - y0) * sc, -130, -y1, 260, y1 - y0); }; ctx.save(); ctx.translate(q.x, FL + 6); if (g < 1) { const e = 1 - Math.pow(1 - g, 3); ctx.scale(1, e * (1 + 0.12 * Math.sin(g * 9) * (1 - g))); } ctx.rotate(q.cut ? 0 : sw); q.pic = p; const top = q.cut === 2 ? SD.laneY[1] + 6 : q.cut === 1 ? SD.laneY[0] + 6 : 500; part(-16, top); if (q.cut) { ctx.fillStyle = '#f2ecb8'; ctx.strokeStyle = '#6a7a34'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(0, -top, 11, 3.6, 0, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#b8a860'; ctx.beginPath(); ctx.ellipse(0, -top, 6.5, 2, 0, 0, 6.3); ctx.fill(); } ctx.restore(); }
      for (const b of st.bits) { const p = culmPic(b.seed), u = b.t, base = b.y - FL, sc = _spriteScale * (p.k || 1), y0 = -base + 6, y1 = b.stump ? SD.laneY[0] + 6 : 500, a = clamp((1.6 - u) / 0.4, 0, 1); ctx.save(); ctx.globalAlpha = a; ctx.translate(b.x + b.dir * (Math.min(u, 0.12) * 80 + Math.max(0, u - 0.12) * 60), b.y + 4 + Math.min(SD.laneY[0], Math.max(0, u - 0.08) * Math.max(0, u - 0.08) * 420)); ctx.rotate(b.dir * Math.min(1.5, Math.max(0, u - 0.06) * Math.max(0, u - 0.06) * 2.6)); ctx.drawImage(p.cv || p, 0, (500 - y1) * sc, 260 * sc, (y1 - y0) * sc, -130, -(y1 - y0), 260, y1 - y0); ctx.restore(); }
    }
    if (k === 'hall') { // the gong on its chain
      const h = gongH(st), a = st.gongA * 0.12, y = FL - h, r = 32; ctx.save(); ctx.translate(MID, FL - 600); ctx.rotate(a); const L = y - FL + 600; ctx.strokeStyle = '#3a1f20'; ctx.lineWidth = 5; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 20, -60); ctx.lineTo(s * 20, L - 22); ctx.stroke(); } ctx.strokeStyle = '#d8402f'; ctx.lineWidth = 2.6; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 20, -60); ctx.lineTo(s * 20, L - 22); ctx.stroke(); } ctx.translate(0, L); if (st.gongHit > 0) ctx.translate(Math.sin(t * 90) * 3 * st.gongHit, 0); blitSprite(artSprite('duel:gong', 90, 90, 45, 45, c => NJA.gong(c, 0, 0, 34)), 0, 0); ctx.restore(); Lumen.lamp(MID, y, 150 + 200 * st.gongHit, '#ffd27a', 0.5 + st.gongHit * 0.8);
      ctx.fillStyle = 'rgba(20,8,14,0.35)'; ctx.beginPath(); ctx.ellipse(MID, FL + 8, 34 - h * 0.1, 6, 0, 0, 6.3); ctx.fill(); void r;
    }
    if (k === 'pond') {
      const S = FL + 34, wf = x => S + Math.sin(x * 0.021 + t * 1.6) * 3 + Math.sin(x * 0.05 - t * 1.1) * 1.6; const g = ctx.createLinearGradient(0, S - 6, 0, S + 130); g.addColorStop(0, 'rgba(110,190,190,0.92)'); g.addColorStop(0.3, 'rgba(38,104,126,0.96)'); g.addColorStop(1, 'rgba(10,38,66,1)');
      for (const row of st.posts) row.forEach((q, n) => { const y = FL + Math.min(1.2, q.sink) * 34; ctx.save(); ctx.translate(q.x + (q.sink > 0.5 && q.sink < 1 ? Math.sin(t * 34) * 1.6 : 0), y + 2 + Math.sin(q.wob * 9) * 3 * q.wob); ctx.rotate(Math.sin(q.wob * 11) * 0.03 * q.wob); blitSprite(postPic(), 0, 0); ctx.restore(); void n; });
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(V.x - 10, FL + 180); for (let x = V.x - 10; x <= V.x + V.w + 12; x += 12) ctx.lineTo(x, wf(x)); ctx.lineTo(V.x + V.w + 12, FL + 180); ctx.fill(); ctx.strokeStyle = 'rgba(220,250,240,0.8)'; ctx.lineWidth = 2.4; ctx.beginPath(); for (let x = V.x - 10; x <= V.x + V.w + 12; x += 12) ctx.lineTo(x, wf(x)); ctx.stroke();
      for (const row of st.posts) for (const q of row) { const y = wf(q.x) + 3; ctx.strokeStyle = 'rgba(224,250,244,0.5)'; ctx.lineWidth = 1.8; for (let i = 0; i < 2; i++) { const u = (t * 0.5 + i * 0.5 + q.x * 0.01) % 1; ctx.globalAlpha = (1 - u) * 0.7; ctx.beginPath(); ctx.ellipse(q.x, y + 2, 30 + u * 30, 5 + u * 5, 0, 0, 6.3); ctx.stroke(); } ctx.globalAlpha = 1; if (q.sink > 0.35 && q.sink < 1.1) for (let i = 0; i < 5; i++) { const u = (t * 1.6 + i * 0.21) % 1; ctx.globalAlpha = 1 - u; ctx.strokeStyle = '#e6fffa'; ctx.lineWidth = 1.5; circle(q.x + Math.sin(i * 2.5) * 32, y + 14 - u * 18, 2 + u * 4); ctx.stroke(); } ctx.globalAlpha = 1; }
      const pads = artSprite('duel:pads', 1560, 170, 120, 20, c => { const R = Brush.rng(9); for (const [x, y, r, f] of [[20, 60, 50, 1], [228, 54, 34, 0], [402, 70, 40, 1], [588, 62, 46, 0], [726, 78, 56, 1], [905, 60, 38, 0], [1075, 74, 44, 1], [1270, 64, 52, 0], [640, 118, 64, 0], [300, 122, 60, 0], [1010, 124, 62, 1], [90, 128, 58, 0]]) { NJA.pad(c, x, y, r, R.pick(['#4f9a6a', '#3f8a62', '#5fa870'])); if (f) NJA.lotus(c, x + 6, y - 1, r * 0.6, R.pick(['#ff9fc0', '#ffc8dc', '#ff86b0'])); } }); ctx.save(); ctx.translate(0, S + Math.sin(t * 1.2) * 1.6 - 20); blitSprite(pads, 0, 0); ctx.restore();
      for (let i = 0; i < 4; i++) { const x = ((i * 370 + t * (18 + i * 5)) % 1500) - 90, y = S + 34 + i * 17, f = 1, s = 1; ctx.save(); ctx.translate(x, y); ctx.scale(f * s, s); ctx.globalAlpha = 0.65; ctx.fillStyle = i & 1 ? '#ff8a4a' : '#fff2e0'; ctx.beginPath(); ctx.ellipse(0, 0, 21, 7, 0, 0, 6.3); ctx.fill(); ctx.beginPath(); ctx.moveTo(-17, 0); ctx.quadraticCurveTo(-30, -10 + Math.sin(t * 7 + i) * 4, -38, -6 + Math.sin(t * 7 + i) * 6); ctx.quadraticCurveTo(-32, 0, -38, 8 + Math.sin(t * 7 + i) * 6); ctx.closePath(); ctx.fill(); ctx.fillStyle = i & 1 ? '#fff2e0' : '#e8562e'; ctx.beginPath(); ctx.ellipse(3, -2, 7, 4, 0.3, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1; ctx.restore(); }
      Lumen.warp(V.x, S + 4, V.w, 130, 0.8, 'water');
    }
    if (k === 'fest') {
      for (const [x0, x1, key] of [[56, 556, 'L'], [764, 1264, 'R']]) { const w = artSprite('duel:wall' + key, 560, 200, 280, 10, c => { NJA.wall(c, -236, 180, 472, 180, { wall: '#d8b494', wood: '#4a2630', bay: 66 }, x0); for (let i = 0; i < 6; i++) NJA.window(c, -196 + i * 78, 128, 46, 60, { lit: '#ffc86a', kind: i & 1 ? 'paper' : 'bars' }); }); blitSprite(w, (x0 + x1) / 2, FL + 88); blitSprite(roofPic(key, x0, x1, 92, '#4a5a94', key === 'L' ? 1 : 2), 0, FL); }
      for (let i = 0; i < 6; i++) { const x = i < 3 ? 110 + i * 190 : 830 + (i - 3) * 190; NJA.lamp(x, FL + 104, 34, i % 2 ? '#ffc05a' : '#ff7a4a', 1, Math.sin(t * 1.3 + i) * 0.1); }
    }
    if (k === 'summit') {
      const col = '#3f3a66', piece = (s, i) => roofPic('S' + s + i, 0, 130, 118, col, i === 0 ? (s ? 2 : 1) : 0), x0 = 110 + 260, x1 = 1210 - 260;
      const seg = (s, i, dy, rot) => { const x = s ? 1210 - (i + 1) * 130 : 110 + i * 130, shake = st.crack > 0 && st.broke === i ? Math.sin(t * 60 + s) * 2.2 : 0; ctx.save(); ctx.translate(x + 65 + shake, FL + dy); ctx.rotate(rot + (shake ? (s ? 1 : -1) * 0.012 : 0)); ctx.translate(-65, 0); blitSprite(piece(s, i), 0, 0); ctx.restore(); };
      const body = artSprite('duel:keep', 1100, 220, 550, 0, c => { NJA.wall(c, -470, 200, 940, 200, { wall: '#e0a890', wood: '#4a2444', bay: 94 }, 4); for (let i = 0; i < 9; i++) NJA.window(c, -400 + i * 100, 170, 50, 60, { lit: '#ffd98a', kind: 'bars', wood: '#4a2444' }); }); blitSprite(body, MID, FL + 100);
      for (const s of [0, 1]) for (let i = 0; i < 2; i++) if (st.broke <= i) seg(s, i, 0, 0); for (const f of st.falls) if (f.t < 1.5) seg(f.s, f.i, f.t * f.t * 520, (f.s ? 1 : -1) * f.t * 0.9);
      blitSprite(roofPic('M', x0, x1, 118, col, 0), 0, FL); blitSprite(artSprite('duel:crest', 120, 90, 60, 80, c => { const g = c.createRadialGradient(8, -44, 2, 0, -36, 34); g.addColorStop(0, '#fff6c8'); g.addColorStop(0.6, '#e8b84a'); g.addColorStop(1, '#8a5a1c'); c.fillStyle = '#5a3212'; rrOn(c, -34, -10, 68, 14, 4); c.fill(); c.fillStyle = g; c.strokeStyle = '#5a3212'; c.lineWidth = 2.4; for (let i = -2; i <= 2; i++) { c.save(); c.translate(0, -8); c.rotate(i * 0.42); c.beginPath(); c.moveTo(-6, 0); c.quadraticCurveTo(-9, -18, 0, -30 + Math.abs(i) * 3); c.quadraticCurveTo(9, -18, 6, 0); c.fill(); c.stroke(); c.restore(); } }), MID, FL + 6);
    }
  }
  function dragonDraw(st, t) { // the festival dragon: it climbs out of the gap between the houses, coils and looks about
    const D = st.dragon; if (!D) return; const T = SD.dragonStay, total = 1 + Math.min(3, Math.ceil(D.ate / 2)), out = clamp((D.t - T - total * 0.42) / 1, 0, 1), u = clamp(D.t / 0.6, 0, 1), up = (1 - Math.pow(1 - u, 2)) * (1 - out * out), sneeze = D.t > T - 1.1 && D.t < T ? (D.t - T + 1.1) / 1.1 : 0, blow = D.t >= T && D.t < T + total * 0.42 ? 1 - ((D.t - T) % 0.42) / 0.42 : 0;
    const hx = MID + Math.sin(t * 1.7) * 14, hy = FL + 190 - up * 330 - sneeze * 26 + Math.sin(t * 2.6) * 6, n = 15; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const spine = i => { const v = i / n; return [hx + Math.sin(v * 7 - t * 3.2) * 48 * Math.min(1, v * 2.4), hy + 26 + v * 420]; };
    for (let i = n; i >= 0; i--) { const [x, y] = spine(i), r = 38 - i * 0.7; ctx.fillStyle = i % 3 === 0 ? '#ffd24a' : i % 3 === 1 ? '#e8452e' : '#ff7a3a'; ctx.strokeStyle = '#6a1c1c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y, r, 25, 0, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,240,190,0.55)'; ctx.beginPath(); ctx.ellipse(x + 9, y - 7, r * 0.5, 7, -0.2, 0, 6.3); ctx.fill(); for (const s of [-1, 1]) { ctx.fillStyle = '#4fae70'; ctx.beginPath(); ctx.moveTo(x + s * r * 0.92, y - 9); ctx.lineTo(x + s * (r + 17 + Math.sin(t * 9 + i) * 3), y + 3); ctx.lineTo(x + s * r * 0.92, y + 9); ctx.fill(); } }
    const pic = artSprite('duel:dragon', 220, 200, 110, 120, c => { const g = c.createRadialGradient(16, -30, 6, 0, 0, 78); g.addColorStop(0, '#ff9a5a'); g.addColorStop(0.6, '#e2432c'); g.addColorStop(1, '#8a1f1e'); for (let i = 0; i < 13; i++) { const a = -3.5 + i * 0.32; c.fillStyle = i & 1 ? '#ffd24a' : '#4fae70'; c.strokeStyle = '#6a1c1c'; c.lineWidth = 2; c.beginPath(); c.moveTo(Math.cos(a - 0.2) * 48, Math.sin(a - 0.2) * 44); c.quadraticCurveTo(Math.cos(a) * 74, Math.sin(a) * 68, Math.cos(a + 0.1) * 92, Math.sin(a + 0.1) * 82); c.quadraticCurveTo(Math.cos(a + 0.2) * 66, Math.sin(a + 0.2) * 60, Math.cos(a + 0.2) * 48, Math.sin(a + 0.2) * 44); c.fill(); c.stroke(); } for (const s of [-1, 1]) { c.strokeStyle = '#6a3f16'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * 26, -40); c.quadraticCurveTo(s * 34, -74, s * 62, -92); c.moveTo(s * 34, -66); c.lineTo(s * 26, -90); c.stroke(); c.strokeStyle = '#ffe6a8'; c.lineWidth = 6; c.stroke(); } c.fillStyle = g; c.strokeStyle = '#6a1c1c'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-54, -12); c.quadraticCurveTo(-56, -52, 0, -54); c.quadraticCurveTo(56, -52, 54, -12); c.quadraticCurveTo(58, 26, 30, 34); c.lineTo(-30, 34); c.quadraticCurveTo(-58, 26, -54, -12); c.fill(); c.stroke(); c.fillStyle = '#ff8a5a'; c.beginPath(); c.ellipse(0, 16, 34, 20, 0, 0, 6.3); c.fill(); c.stroke(); for (const s of [-1, 1]) { c.fillStyle = '#6a1c1c'; c.beginPath(); c.ellipse(s * 13, 12, 6, 5, s * 0.4, 0, 6.3); c.fill(); c.fillStyle = '#ffd24a'; c.beginPath(); c.moveTo(s * 10, -34); c.quadraticCurveTo(s * 34, -52, s * 48, -30); c.quadraticCurveTo(s * 30, -40, s * 12, -26); c.fill(); } });
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(Math.sin(t * 1.9) * 0.06 - sneeze * 0.16); const sq = 1 + blow * 0.12 - sneeze * 0.05 + (st.gulp > 0 ? 0.1 * st.gulp : 0); ctx.scale(sq, 2 - sq); const jaw = 8 + st.gulp * 20 + blow * 26 + sneeze * 8; ctx.fillStyle = '#5a1418'; ctx.strokeStyle = '#6a1c1c'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(-34, 26); ctx.lineTo(34, 26); ctx.quadraticCurveTo(30, 38 + jaw, 0, 42 + jaw); ctx.quadraticCurveTo(-30, 38 + jaw, -34, 26); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ff9fb0'; ctx.beginPath(); ctx.ellipse(0, 34 + jaw * 0.6, 14, 6 + jaw * 0.12, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#fffaf0'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 30, 27); ctx.lineTo(s * 24, 40); ctx.lineTo(s * 19, 27); ctx.fill(); } blitSprite(pic, 0, 0);
    for (const s of [-1, 1]) { const shut = sneeze > 0.4 || blow > 0.3; ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = '#6a1c1c'; ctx.lineWidth = 2.6; if (shut) { ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(s * 24, -20, 11, 0.3, 2.8); ctx.stroke(); } else { ctx.beginPath(); ctx.ellipse(s * 24, -20, 14, 15, 0, 0, 6.3); ctx.fill(); ctx.stroke(); const tgt = st.stars.length ? clamp((st.stars[0].x - MID) / 200, -1, 1) : Math.sin(t * 1.3); ctx.fillStyle = '#1a1020'; circle(s * 24 + tgt * 6, -18, 6.4); ctx.fill(); ctx.fillStyle = '#fff'; circle(s * 24 + tgt * 6 + 2, -21, 2.2); ctx.fill(); } ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(s * 32, 14); ctx.bezierCurveTo(s * 60, 10 + Math.sin(t * 4) * 8, s * 76, 34 + Math.sin(t * 4 + 1) * 9, s * 98, 20 + Math.sin(t * 4 + 2) * 12); ctx.stroke(); } ctx.restore(); ctx.restore(); Lumen.lamp(hx, hy, 230, '#ff9a5a', 0.55);
  }
  // the hall's sliding walls, close to the lens: behind them the two are shadows on lit paper
  const wallX = st => { const p = (st.rt - 7) % 14; if (st.course.kind !== 'hall' || st.rt < 7) return null; const s = p < 1 ? K.smooth(p) : p < 7 ? 1 : p < 8 ? 1 - K.smooth(p - 7) : 0; return s > 0 ? s : null; };
  function drawWalls(st) {
    const s = wallX(st); if (!s) return; const w = 330, h = 330, pic = artSprite('duel:shoji', w + 20, h + 20, 10, h + 10, c => { NJA.screen(c, 0, 0, w, h, { n: 2, lit: '#ffe0a0', wood: '#4a2420' }); });
    for (const k of [0, 1]) { const x = k ? 2 * MID + 60 - s * 640 : -390 + s * 640, y = FL + 26; ctx.save(); ctx.globalAlpha = 0.97; blitSprite(pic, x, y); ctx.beginPath(); ctx.rect(x + 5, y - h, w - 10, h - 6); ctx.clip(); ctx.globalAlpha = 0.62; for (const P of st.pl) if (sil[P.k] && Math.abs(P.x - x - w / 2) < w) { const q = sil[P.k]; ctx.drawImage(q.cv, 0, 0, q.cv.width, q.cv.height, P.x - 110, feet(st, P) - 170, 220, 200); } ctx.fillStyle = '#2a1424'; for (const q of st.stars) { ctx.save(); ctx.translate(q.x, FL - SD.laneY[q.lane]); ctx.rotate(q.spin); ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i & 1 ? 5 : 15; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill(); ctx.restore(); } ctx.restore(); Lumen.lamp(x + w / 2, y - h / 2, 240, '#ffdf9e', 0.5); }
  }
  // shadows of the two, taken before the scenery is painted over them
  function shadow(st, P, col) {
    const sc = canvas.width / W, w = Math.round(220 * sc), h = Math.round(200 * sc), q = sil[P.k] && sil[P.k].cv.width === w ? sil[P.k] : (sil[P.k] = { cv: Object.assign(document.createElement('canvas'), { width: w, height: h }) }), c = q.cv.getContext('2d');
    ctx.save(); ctx.setTransform(sc, 0, 0, sc, 0, 0); ctx.clearRect(0, 0, 224, 204); ctx.beginPath(); ctx.rect(0, 0, 220, 200); ctx.clip(); const o = heroOpts(st, P); delete o.alpha; NJA.hero(P.k, 110, 170, o); ctx.restore();
    c.globalCompositeOperation = 'copy'; c.drawImage(canvas, 0, 0, w, h, 0, 0, w, h); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over';
  }
  // the last bonk of a round: one second in ink. Paper, a red sun, two shadows and the line of the star
  function inkPage(st) {
    const q = st.ink; if (!q || q.t >= q.T || reduceMotion) return; const u = q.t / q.T, loser = q.hit, dir = loser ? 1 : -1, z = 1 + u * 0.08; ctx.save();
    if (u < 0.05) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); ctx.restore(); return; }
    const pg = artSprite('duel:ink', W, H, 0, 0, c => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f6ead2'); g.addColorStop(1, '#e8cfa8'); c.fillStyle = g; c.fillRect(0, 0, W, H); const R = Brush.rng(3); for (let i = 0; i < 700; i++) { c.fillStyle = 'rgba(120,80,40,' + R(0.02, 0.07) + ')'; c.fillRect(R(0, W), R(0, H), R(10, 60), 1); } c.fillStyle = '#d8301f'; circleOn(c, W / 2, 236, 172); c.fill(); for (let i = 0; i < 26; i++) { c.strokeStyle = 'rgba(246,234,210,' + R(0.1, 0.35) + ')'; c.lineWidth = R(1, 5); const y = R(80, 400); c.beginPath(); c.moveTo(W / 2 - 180, y); c.lineTo(W / 2 + 180, y + R(-8, 8)); c.stroke(); } c.fillStyle = '#17121c'; c.beginPath(); c.moveTo(0, 424); for (let x = 0; x <= W; x += 14) c.lineTo(x, 420 + Math.sin(x * 0.03) * 5 + R(-4, 4)); c.lineTo(W, H); c.lineTo(0, H); c.fill(); for (let i = 0; i < 60; i++) { c.strokeStyle = 'rgba(23,18,28,0.8)'; c.lineWidth = R(2, 9); const x = R(0, W); c.beginPath(); c.moveTo(x, 424 + R(-4, 6)); c.lineTo(x + R(-60, 60), 416 + R(-8, 4)); c.stroke(); } for (const [x, s] of [[40, 1], [W - 40, -1]]) for (let i = 0; i < 5; i++) { c.strokeStyle = 'rgba(23,18,28,' + (0.9 - i * 0.12) + ')'; c.lineWidth = 12 - i * 1.6; c.beginPath(); c.moveTo(x + s * i * 26, 430); c.lineTo(x + s * (i * 26 + 10), 20 + i * 44); c.stroke(); } });
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); blitSprite(pg, 0, 0);
    for (const P of st.pl) if (sil[P.k]) { const x = P.k ? 690 : 270, hit = P.k === loser, dx = hit ? dir * u * 70 : -dir * u * 20; ctx.save(); ctx.translate(x + dx, 424 - (hit ? Math.sin(u * 3.1) * 46 : 0)); if (hit) ctx.rotate(dir * u * 0.9); ctx.drawImage(sil[P.k].cv, -165, -255, 330, 300); ctx.restore(); }
    const v = clamp((u - 0.05) / 0.12, 0, 1), y0 = 330, a = clamp((1 - u) / 0.3, 0, 1); ctx.globalAlpha = a; ctx.fillStyle = '#ffffff'; ctx.beginPath(); const xa = loser ? 0 : W, xb = xa + (loser ? 1 : -1) * W * v; ctx.moveTo(xa, y0 - 26); ctx.quadraticCurveTo((xa + xb) / 2, y0 - 20, xb, y0 + 2); ctx.quadraticCurveTo((xa + xb) / 2, y0 - 2, xa, y0 + 6); ctx.fill(); ctx.globalAlpha = 1;
    if (u > 0.1) for (let i = 0; i < 26; i++) { const an = i * 2.4, d = (u - 0.1) * 380 * (0.4 + K.hash(i)); ctx.fillStyle = i % 4 ? '#17121c' : '#d8301f'; ctx.beginPath(); ctx.ellipse((loser ? 690 : 270) + Math.cos(an) * d, 350 + Math.sin(an) * d * 0.7, 9 * (1 - u) + 2, 5 * (1 - u) + 1, an, 0, 6.3); ctx.fill(); }
    ctx.restore();
  }

  /* ---------- the HUD: lanterns, pouch, one line of help ---------- */
  function hudBox(st, P) {
    const z = hudBig() ? 1.35 : 1, left = !P.k, w = 172 * z, h = 34 * z, x = left ? 14 : W - HUD.right - w, y = 44, dir = left ? 1 : -1; pill(x, y, w, h, 'left'); let q = left ? x + 20 * z : x + w - 20 * z;
    for (let n = 0; n < st.need; n++) { const on = n < st.need - P.bonks, sp = artSprite('duel:life' + P.k + (on ? 1 : 0) + z, 34 * z, 40 * z, 17 * z, 8 * z, c => NJA.chochin(c, 0, 0, 22 * z, on ? (P.k ? '#5b95ff' : '#ff8a3d') : '#5a5a6a', on)); blitSprite(sp, q, y + 4.5 * z); q += dir * 23 * z; } q += dir * 8 * z;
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
    plan, test: { SD, COURSES, tti, threat, gongH, dragonIn }, act: { label: 'throw' },
    setup(st) { st.t = 0; st.inT = [0, 0]; st.personT = 0; st.stat = { wins: [0, 0], bonks: [0, 0], throws: [0, 0], deflects: [0, 0], perfects: [0, 0], dodges: [0, 0], whiffs: [0, 0], blazes: [0, 0], splash: [0, 0], cuts: [0, 0], gongs: 0, rally: 0 }; st.stats = { helps: 0 }; K.fx(st); newRound(st, 1, { wins: [0, 0] }); },
    resetRound(n, info) { const st = G.mst; newRound(st, n, info); HUD.chapter(st.course.name, info.suddenDeath ? 'The first bonk wins' : st.course.sub); },
    go() { const st = G.mst, g = st.pl.filter(P => P.gold); if (g.length) K.goldHelp(st, (g[0].gold >= 2 ? 'Gold sword and pouch for ' : 'Gold sword for ') + NAMES[g[0].k] + ': easier deflects!'); },
    step(dt) { tick(G.mst, dt, true); }, idle(dt) { const st = G.mst; if (st.pl) tick(st, dt, false); },
    timeUp() { const st = G.mst; if (st.res) return { winner: st.res.winner, reason: st.res.why }; const [a, b] = st.pl, d = st.roundDef, w = a.bonks !== b.bonks ? (a.bonks < b.bonks ? 0 : 1) : d[0] !== d[1] ? (d[0] > d[1] ? 0 : 1) : -1; endRound(st, w); return { winner: w, reason: w < 0 ? 'Time! All square!' : a.bonks !== b.bonks ? 'Time! Fewer bonks wins!' : 'Time! More deflects wins!' }; },
    tiebreak() { const s = G.mst.stat; for (const [k, r] of [['bonks', 'More bonks landed wins the tiebreak!'], ['deflects', 'More deflects wins the tiebreak!']]) if (s[k][0] !== s[k][1]) return { winner: s[k][0] > s[k][1] ? 0 : 1, reason: r }; return -1; },
    backdrop() { const st = G.mst; if (!st.pl) return; if (wallX(st)) for (const P of st.pl) shadow(st, P, '#2a1424'); else if (st.ink && st.ink.t < st.ink.T) for (const P of st.pl) shadow(st, P, '#17121c'); },
    back() { const st = G.mst; if (st.pl) drawBack(st); },
    draw() { const st = G.mst; if (!st.pl) return; drawGround(st); for (const P of st.pl) { ctx.fillStyle = 'rgba(16,8,24,0.34)'; ctx.beginPath(); if (st.course.kind !== 'pond') { ctx.ellipse(P.x, FL + 6, 30 - Math.min(14, P.h * 0.12), 5.5, 0, 0, 6.3); ctx.fill(); } } const o = st.pl.slice().sort((a, b) => (a.dizzy > 0) - (b.dizzy > 0)); for (const P of o) drawHero(st, P); for (const s of st.stars) drawStar(st, s); K.hide(st); },
    drawTop() { const st = G.mst; K.unhide(st); if (!st.pl) return; K.drawParts(st); drawWalls(st); for (const q of st.pops) { const a = clamp((1.3 - q.t) / 0.3, 0, 1); ctx.globalAlpha = a; bigText(q.s, q.x, q.y - q.t * 34, q.size, q.col, 1 + 0.35 * Math.max(0, 1 - q.t / 0.14)); ctx.globalAlpha = 1; } },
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
  NINJA.defs.starduel = {
    name: 'Throwing Star Duel', world: 28, kind: 'versus', mode: 'starduel', ownStep: true, big: true,
    cam: { zoom: 1.24, min: 0.727, look: 0, pad: [205, 190], y: 0.66, leash: false },
    match: { bestOf: 5, roundTime: SD.roundTime }, act: { label: 'throw' }, tagLift: 30,
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> step <kbd>W</kbd> hop <kbd>S</kbd> duck', bo: '<kbd>←</kbd><kbd>→</kbd> step <kbd>↑</kbd> hop <kbd>↓</kbd> duck', pad: 'stick steps and ducks, <span data-glyph="a"></span> hops,' },
    tip: 'Duck ▼ high stars, hop ▲ low ones, or swing at the last moment to bat one back. Hold to throw fire!',
    theme: { scene: 'njaGrove', life: '' }, scenes: ['njaGrove', 'njaHall', 'njaPond', 'njaFest', 'njaSummit'], switches: {}, signs: [],
    map: (() => { const r = '.'.repeat(44), m = Array(28).fill(r); m[22] = '............1...................2' + r.slice(32); return m; })(),
  };
})();
