/* Pip & Bo - Level 31-4 Snail Race (versus, World 31 Shrunk in the Backyard). Rebuilt Dec 2026. */
'use strict';

/* ===== 31-4 Snail Race (mode 'snailrace', versus, best of 5, Gavyn's pick) =====
   Gavyn's pick: "steer snails over a garden obstacle course. Mash to speed up, but if you go too fast, your snail hides
   in its shell." That is still the whole game; it used to be flat and slow in two strips. Now both snails race side by
   side on one big track of real hills, with one moving camera, and the shell is worth something:
   SPEED: every press of the action gives a push (+44 px/s) and the snail slows by itself. Over the line (205 px/s) it
     gets nervous, and when its nerve is gone: "EEK!", into the shell. ON THE FLAT the shell stops dead. ON A DOWNHILL IT
     ROLLS, faster than any snail can crawl, over pebbles, off ramps and into the other snail. So panicking at the top of
     a hill is the best trick in the race.
   STEER ▲ ▼ between the 3 paths (far, middle, near), also in the air and in the shell. Steering into the other snail
     shoves it a path over.
   SLIME: right behind the other snail you slide in its slime (line +34, less drag), so the one behind can always catch up.
     Further than SR.taxi behind, a bumblebee carries your snail back into the picture (not near the finish).
   ON THE TRACK (tokens in ROUNDS, x[:path]): p pebble (stop, or smash it when rolling), B big stone (always stops you),
     R twig ramp, M mushroom (boing), L lettuce (a 0.5 s munch, then a faster snail for 3.5 s), d dew row (speed that
     never scares the snail), D dew in the air after a ramp, b ladybug wandering over the paths, k spider on a thread
     (down half the time), W a-b pond (jump it, skip over it in the shell, or paddle), S a-b stream: a leaf boat for each,
     paddle as hard as you like, steer round the stones, over the waterfall. Rounds: raindrops as big as you are (3), the
     gardener's boot (5).
   ROUNDS (best of 5, about 30 s each): 1 Garden Path (morning), 2 Mossy Hill (a rockery, the long roll), 3 Puddle Run
     (rain, ponds, the stream), 4 Ladybug Crossing (night, lanterns, spiders), 5 Grand Garden Prix (sunset, everything).
   CATCH-UP HELP (gold, announced, off in sudden death): a round behind = a gold shell: calmer nerves and a line of 224
   instead of 205 between two people; against the computer a person's shell gives 230, the computer's own only 209 (with 240
   for both, people who led 2 to 0 lost the third round every time).
   Everything the rules use comes from st.t and K.hash, never Math.random. MODES.snailrace.plan(st, id) feeds the prompts
   and the brain. Drawing: snail-pen.js. */
(() => {
  const K = SHRUNK, COLS = 292, ROWS = 36; // (room behind the longest finish, so that the winner runs out inside the picture)
  const SR = {
    tap: 44, vMax: 330, drag: 0.82, drag0: 10, line: 205, goldLine: 224, goldMe: 230, goldCpu: 209, nerveT: 0.5, goldNerve: 0.8, calm: 0.7,
    hideT: 1.05, bonkT: 0.75, munchT: 0.5, leafT: 3.5, leafUp: 45, dew: 60, rowT: 0.2, startX: 190, g: 920,
    roll: 640, rollMax: 560, rollFlat: 230, swim: 96, stream: 335, slime: [52, 470], slimeUp: 34, taxi: 960, row: 27, len: 62, roundTime: 80,
  };
  /* y: the ground's height at points along the way, joined by smooth slopes */
  const ROUNDS = [
    { title: 'Garden Path', sub: 'A sunny morning', scene: 'gdnMorning', skin: 'earth', len: 6300, amb: 'meadow',
      y: [[0, 690], [1150, 690], [1800, 560], [2080, 560], [2950, 800], [3600, 800], [4100, 720], [4420, 720], [4900, 810], [6700, 810]],
      items: ['d430:1', 'p820:0', 'p820:2', 'd980:1', 'L1240:2', 'p1330:0', 'p1640:1', 'p2420:0', 'R3010:1', 'R3010:2', 'D3170:1', 'W3080-3290', 'p3480:1', 'b3760', 'd3960:0', 'L4260:0', 'R4440:2', 'D4560:2', 'p4960:1', 'M5150:0', 'D5270:0', 'p5420:1', 'p5560:2', 'L5700:0', 'R5900:1', 'D6020:1'] },
    { title: 'Mossy Hill', sub: 'Up slowly, down in the shell', scene: 'gdnRock', skin: 'moss', len: 7400, amb: 'meadow',
      y: [[0, 820], [560, 820], [1250, 640], [1450, 640], [2250, 430], [2520, 430], [3650, 820], [3950, 790], [4250, 830], [4700, 830], [5350, 610], [5560, 610], [6350, 860], [8000, 860]],
      items: ['d380:0', 'p620:1', 'p900:0', 'L1000:2', 'p1340:2', 'B1330:1', 'd1500:0', 'p1800:1', 'p1950:0', 'd2060:2', 'p2950:0', 'p3080:2', 'p3240:1', 'B3380:0', 'R3700:1', 'R3700:2', 'D3860:1', 'D3860:2', 'M4230:0', 'D4350:0', 'p4500:1', 'p4600:2', 'L4760:0', 'p5050:1', 'p5180:2', 'd5400:1', 'B5900:1', 'p6060:0', 'R6400:0', 'R6400:2', 'D6540:0', 'D6540:2', 'p6760:1', 'M6950:2', 'p7080:1', 'd7150:0'] },
    { title: 'Puddle Run', sub: 'Mind the raindrops', scene: 'gdnRain', skin: 'mud', len: 7200, amb: 'storm', rain: 1,
      y: [[0, 480], [1100, 480], [1500, 540], [2300, 540], [2600, 520], [3180, 520], [5100, 760], [5160, 770], [5420, 860], [8000, 860]],
      items: ['d400:2', 'p640:1', 'R900:0', 'R900:1', 'D1040:0', 'W980-1180', 'L1350:2', 'p1620:0', 'p1700:1', 'M1980:1', 'D2110:1', 'W2080-2300', 'd2420:0', 'p2560:2', 'R2880:1', 'D3000:1', 'S3200-5130', 'B3560:1', 'd3700:0', 'B3900:2', 'B4060:0', 'd4180:1', 'B4400:1', 'd4540:2', 'B4680:0', 'B4860:2', 'd4960:1', 'D5270:1', 'D5270:0', 'D5270:2', 'p5760:0', 'L5880:1', 'R6080:2', 'D6200:2', 'W6150-6360', 'p6560:1', 'M6720:0', 'D6840:0', 'p6900:2'] },
    { title: 'Ladybug Crossing', sub: 'By lantern light', scene: 'gdnNight', skin: 'night', len: 6800, amb: 'night',
      y: [[0, 700], [900, 700], [1300, 770], [1700, 640], [2150, 640], [2850, 830], [3300, 830], [3800, 660], [4000, 660], [4700, 860], [5200, 860], [5500, 800], [5800, 860], [7300, 860]],
      items: ['d420:0', 'b720', 'k980:1', 'p1120:0', 'L1280:2', 'k1500:0', 'b1840', 'k2080:2', 'd2120:0', 'p2480:1', 'R2900:0', 'D3040:0', 'b3180', 'M3340:2', 'D3460:2', 'k3560:1', 'p3680:0', 'd3900:1', 'B4330:2', 'R4760:1', 'D4900:1', 'b5060', 'k5240:0', 'k5240:2', 'L5420:1', 'b5640', 'M5880:0', 'D6000:0', 'p6120:1', 'k6260:2', 'b6420'] },
    { title: 'Grand Garden Prix', sub: 'Here comes the gardener', scene: 'gdnSunset', skin: 'gold', len: 8300, amb: 'crowd', boots: [1150, 5700, 7600],
      y: [[0, 560], [1500, 560], [1900, 430], [2150, 430], [2980, 740], [3400, 740], [4600, 840], [4640, 846], [4860, 920], [5500, 920], [6100, 740], [6300, 740], [6900, 930], [9000, 930]],
      items: ['d400:1', 'p700:0', 'p760:2', 'L1000:1', 'p1420:1', 'b1640', 'd2000:2', 'p2500:1', 'B2700:0', 'R3010:1', 'R3010:2', 'D3150:1', 'D3150:2', 'S3420-4620', 'B3700:0', 'B3860:2', 'd3960:1', 'B4120:1', 'd4240:0', 'B4380:2', 'D4740:0', 'D4740:1', 'D4740:2', 'k5140:1', 'L5260:2', 'p5420:0', 'p5820:1', 'b5980', 'd6180:0', 'B6520:1', 'R6960:0', 'R6960:1', 'D7100:0', 'D7100:1', 'W7050-7260', 'M7460:2', 'D7580:2', 'k7620:0', 'p7780:1', 'R7960:1', 'D8090:1'] },
  ];
  const KIND = { p: 'pebble', B: 'rock', R: 'ramp', M: 'shroom', L: 'leaf', d: 'dew', D: 'high', b: 'bug', k: 'spider', W: 'pond', S: 'stream' };
  function compile(R) {
    const items = [], zones = [], arches = [];
    R.items.forEach((tok, n) => {
      const kind = KIND[tok[0]], a = tok.slice(1);
      if (kind === 'pond' || kind === 'stream') { const [x0, x1] = a.split('-').map(Number); zones.push({ kind, x0, x1, took: [] }); return; }
      const [x, row = 1] = a.split(':').map(Number), q = (x, up = 0, k = kind) => items.push({ kind: k, x, row, up, i: items.length, ph: K.hash(x + n) * 6, w: { pebble: 44, rock: 62, ramp: 72, shroom: 52, leaf: 54, bug: 40, spider: 34 }[k] || 18 });
      if (kind === 'dew') for (let k = 0; k < 4; k++) { q(x + k * 40); items[items.length - 1].bed = !k; }   // (dew on a blade that lies on the path)
      else if (kind === 'high') { const up = dx => 62 + Math.sin((dx / 42 + 2) / 4 * Math.PI) * 34; arches.push({ x, row, up }); for (let k = 0; k < 4; k++) q(x + (k - 1.5) * 42, up((k - 1.5) * 42), 'dew'); }   // (and on one that bends over it)
      else q(x);
    });
    items.sort((a, b) => a.x - b.x); items.forEach((q, i) => { q.i = i; });
    return { R, len: R.len, items, zones, arches, title: R.title };
  }
  const groundOf = R => { const P = R.y; return x => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const u = (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u * u * (3 - 2 * u); } return P[P.length - 1][1]; }; };
  let Y = groundOf(ROUNDS[0]);
  const slope = x => (Y(x + 6) - Y(x - 6)) / 12;                         // + is downhill
  const zoneAt = (c, x) => c.zones.find(z => x > z.x0 && x < z.x1);
  const bugRow = (q, t) => 1 + Math.sin(t * 1.5 + q.ph) * 1.3;            // a ladybug walks to and fro over the paths
  const spiderUp = (q, t) => { const u = (t * 0.42 + q.ph) % 1; return u < 0.42 ? 0 : u < 0.54 ? (u - 0.42) / 0.12 : u < 0.88 ? 1 : 1 - (u - 0.88) / 0.12; };   // 0 down on the path .. 1 up
  const lineOf = P => (P.gold ? (cpuOn(P.id) === cpuOn(1 - P.id) ? SR.goldLine : cpuOn(P.id) ? SR.goldCpu : SR.goldMe) : SR.line) + (P.leaf > 0 ? SR.leafUp : 0) + (P.draft ? SR.slimeUp : 0);

  function newRound(st, n, info) {
    const k = st.forceRound != null ? st.forceRound : (n - 1) % ROUNDS.length, R = ROUNDS[k], w = info.wins || [0, 0];
    st.k = k; st.c = compile(R); st.round = n; st.t = 0; st.run = 0; Y = groundOf(R); st.Y = Y;
    st.pl = [0, 1].map(id => ({
      id, x: SR.startX, v: 0, row: id ? 2 : 0, ry: id ? 2 : 0, y: Y(SR.startX), vy: 0, air: false, hide: 0, rolling: false, nerve: 0, munch: 0, leaf: 0, calm: 0, draft: false,
      gold: info.suddenDeath || st.noHelp ? 0 : w[1 - id] - w[id] >= 1 ? 1 : 0, hit: {}, tapT: 9, wob: 0, spin: 0, flat: 0, boat: null, taxi: 0, slime: [], safe: 0, look: 0, kick: 0,
    }));
    st.res = null; st.boots = (R.boots || []).map(x => ({ x, t: -1 })); st.drops = []; st.dropN = 0; st.dropT = 2.4; st.first = -1; st.photo = 0;
    G.slow = 1; K.fx(st); mirror(st);
    applyTheme(30, { scene: R.scene, life: '' }); C.sceneKey = ''; if (Cam.on) Cam.reset(); Music.cue({ amb: R.amb });
  }

  /* ---------- the tick ---------- */
  function tick(st, dt, live) {
    if (!st.pl) return;
    st.t += dt; if (live) st.run += dt; const c = st.c, [A, B] = st.pl;
    for (const P of st.pl) slimeOf(st, P);
    for (const P of st.pl) snail(st, P, dt, live);
    meet(st, A, B, dt);
    if (live) { if (c.R.rain) rain(st, dt); for (const b of st.boots) boot(st, b, dt, true); taxi(st, dt); } else for (const b of st.boots) if (b.t > 0.9) boot(st, b, dt, false); // (over the line: a boot on its way comes down and goes)
    for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; }
    if (live && !st.res) {
      const lead = A.x > B.x ? 0 : 1, gap = Math.abs(A.x - B.x), top = Math.max(A.x, B.x);
      if (st.run > 2 && gap > 50 && lead !== st.first) { if (st.first >= 0 && st.t - (st.passT || 0) > 1.6) { K.pop(st, st.pl[lead].x, st.pl[lead].y - 96, 'Passed!', PCOL[lead], 19); Sfx.play('snailracePass'); st.passT = st.t; } st.first = lead; }
      st.photo = top > c.len - 210 && gap < 170 ? 1 : 0; G.slow = st.photo ? 0.45 : 1;
      const fin = st.pl.filter(P => P.x >= c.len);
      if (fin.length) {
        st.res = true; G.slow = 1;
        const w = fin.length === 2 ? (Math.abs(A.x - B.x) < 0.5 ? -1 : lead) : fin[0].id;
        if (w >= 0) st.stat.wins[w]++;
        Sfx.play('snailraceFinish'); st.party = 2;
        matchRoundEnd(w, w < 0 ? 'A photo finish: dead heat!' : gap < 70 ? NAMES[w] + ' wins by a feeler!' : NAMES[w] + '\'s snail crossed the line first!');
      }
    }
    if (st.res && Math.abs(A.x - B.x) > 880) { const P = A.x > B.x ? A : B; Cam.shot = { x: P.x - 740, y: Y(P.x) - 400, w: 1100, h: 619, t: 0.2 }; } // (too far apart for one picture: the winner is in it)
    K.tickFx(st, dt); mirror(st);
  }
  // the slime each snail leaves behind: pieces of path { x0, x1, row, t }
  function slimeOf(st, P) {
    if (P.air || P.hide > 0 || P.boat || P.taxi || P.v < 20) { P.cut = true; return; }
    const S = P.slime, q = S[S.length - 1], row = Math.round(P.ry);
    if (q && !P.cut && q.row === row) { q.x1 = P.x; q.t = st.t; } else S.push({ x0: P.x, x1: P.x, row, t: st.t }); P.cut = false;
    while (S.length > 24) S.shift();
  }
  function snail(st, P, dt, live) {
    const p = G.players[P.id], i = live ? p.input : NO_INPUT, act = live && (p.pendingAct || K.again(P, i.act, dt, 0.3)), c = st.c; // (held down it taps by itself, too slowly to win much)
    P.wob = Math.max(0, P.wob - dt); P.tapT += dt; P.leaf = Math.max(0, P.leaf - dt); P.calm = Math.max(0, P.calm - dt); P.flat = Math.max(0, P.flat - dt * 0.9); P.safe = Math.max(0, P.safe - dt); P.kick = Math.max(0, P.kick - dt * 5);
    if (P.taxi > 0) { P.upHeld = !!i.up; P.downHeld = !!i.down; return; }
    // steering between the 3 paths
    if (live && P.munch <= 0 && P.flat < 0.5) {
      if (((i.up && !P.upHeld) || (p.pendingJump && !i.up)) && P.row > 0) steer(st, P, -1);
      if (i.down && !P.downHeld && P.row < 2) steer(st, P, 1);
    }
    P.upHeld = !!i.up; P.downHeld = !!i.down;
    P.ry = approach(P.ry, P.row, dt / (P.rolling ? SR.rowT * 1.3 : SR.rowT));
    if (!live) { P.v *= Math.exp(-dt * 2.2); if (Math.abs(P.v) < 3) P.v = 0; }
    const line = lineOf(P), sl = slope(P.x), z = zoneAt(c, P.x), wet = z && !P.air && P.y >= Y(P.x) - 2;
    // slime: right behind the other one, on its path
    const o = st.pl[1 - P.id], gap = o.x - P.x, was = P.draft;
    P.draft = live && !P.air && !P.boat && P.hide <= 0 && !o.taxi && gap > SR.slime[0] && gap < SR.slime[1] && o.slime.some(q => q.row === Math.round(P.ry) && P.x > q.x0 - 10 && P.x < q.x1 + 10 && st.t - q.t < 5);
    if (P.draft && !was && st.t - (P.slimeT || -9) > 5) { P.slimeT = st.t; K.pop(st, P.x, P.y - 92, 'Slime slide!', '#bff7d8', 17); Sfx.play('snailraceSlime'); }
    if (P.hide > 0) {
      P.hide -= dt; P.nerve = 0;
      if (act) { P.wob = 0.2; P.kick = 1; Sfx.play('snailraceKnock'); }
      const pull = sl > 0.05 ? SR.roll * sl / Math.hypot(1, sl) : sl < -0.05 ? -SR.roll * 0.9 * -sl : 0, fr = P.air ? 0 : wet ? 420 : sl > 0.12 ? 20 : P.bonk ? 900 : SR.rollFlat;
      P.v = clamp(P.v + (P.air ? 0 : pull - fr) * dt, 0, SR.rollMax);
      P.rolling = P.v > 60; P.spin += P.v * dt / 25;
      if (P.rolling && !P.air) { P.dust = (P.dust || 0) - dt; if (P.dust <= 0) { P.dust = 0.05; FX.dust(P.x - 16, P.y + rowY(P.ry), -1, P.v > 320 ? 2 : 1); if (P.v > 380) fxShake(0.03); } P.rum = (P.rum || 0) - dt; if (P.rum <= 0) { P.rum = 0.16; Sfx.play('snailraceRumble'); } }
      // out again once it is slow (or the hill has let it go)
      if (P.hide <= 0) { if (P.v > 175 || P.air) P.hide = 0.05; else { P.hide = 0; P.rolling = false; P.bonk = false; Sfx.play('snailracePeek', P.id); } }
      st.stat.roll[P.id] = Math.max(st.stat.roll[P.id], P.rolling ? P.v : 0);
    } else if (P.boat) {
      // a leaf boat: the stream does the work, paddling adds to it, nothing scares a snail at sea
      if (act) { P.boat.p = Math.min(1, P.boat.p + 0.2); P.tapT = 0; Sfx.play('snailracePaddle', P.id); FX.splash(P.x - 24, P.y + rowY(P.ry) + 4, 0.25); }
      P.boat.p = Math.max(0, P.boat.p - dt * 0.75); P.boat.hurt = Math.max(0, P.boat.hurt - dt * 1.6);
      P.v += (SR.stream * (1 - 0.55 * P.boat.hurt) + 105 * P.boat.p - P.v) * Math.min(1, dt * 3.4);
    } else {
      if (P.munch > 0) { P.munch -= dt; P.v = Math.min(P.v, 12); if (P.munch <= 0) { P.leaf = SR.leafT; K.pop(st, P.x, P.y - 92, 'Leaf power!', '#b6f07a', 19); Sfx.play('snailraceLeaf'); } }
      else if (act && !P.air) { P.v = Math.min(SR.vMax, P.v + (wet ? 26 : SR.tap)); P.tapT = 0; Sfx.play('snailraceTap', P.id); if (!wet) FX.dust(P.x - 24, P.y + rowY(P.ry), -1, 1, 'rgba(225,255,240,0.6)'); }
      if (!P.air) { P.v -= (P.v * SR.drag * (P.draft ? 0.68 : 1) * (P.leaf > 0 ? 0.85 : 1) + SR.drag0) * dt; if (sl < 0) P.v += 190 * sl * dt; else P.v += 95 * sl * dt; }
      if (wet && P.v > SR.swim) P.v += (SR.swim - P.v) * Math.min(1, dt * 7);
      P.v = clamp(P.v, 0, SR.vMax);
      if (live) {
        if (P.v > line && P.calm <= 0 && !wet) P.nerve += dt * (1 + (P.v - line) / 45) / (P.gold ? SR.goldNerve : SR.nerveT); else P.nerve = Math.max(0, P.nerve - dt / SR.calm);
        if (P.nerve >= 1 && !P.air) hide(st, P, SR.hideT, 'EEK!');
      }
    }
    if (!live && P.v < 1 && !P.air) return;
    // forward, and up and down with the hills
    const x0 = P.x, nx = P.x + P.v * dt; if (live) things(st, P, x0, nx); if (P.x === x0) P.x = x0 + P.v * dt;
    const gy = Y(P.x), vg = P.v * slope(P.x);
    if (P.air) {
      P.vy += SR.g * dt; P.y += P.vy * dt; P.airT += dt;
      if (P.y >= gy && P.vy > vg - 40) land(st, P, gy, zoneAt(c, P.x));
    } else {
      // the ground falls away faster than it can fall: off it flies
      if (vg - P.vy > SR.g * dt + (P.rolling ? 5 : 16) && P.v > 120) { P.air = true; P.airT = 0; } else { P.y = gy; P.vy = vg; }
      const zz = zoneAt(c, P.x);
      if (zz && zz.kind === 'stream' && !P.boat && !P.air) { P.boat = { p: 0, hurt: 0, z: zz }; zz.took[Math.round(P.ry)] = true; P.hide = 0; P.rolling = false; P.bonk = false; P.nerve = 0; P.v = Math.max(P.v, 240); K.pop(st, P.x, P.y - 92, 'All aboard!', '#c4f0ff', 20); FX.splash(P.x, P.y + rowY(P.ry), 0.8); Sfx.play('snailraceSplash'); }
      if (P.boat && P.x > P.boat.z.x1 - 6) { P.air = true; P.airT = 0; P.vy = -235; P.v += 60; P.over = true; K.pop(st, P.x, P.y - 96, 'Wheee!', '#ffffff', 26); Sfx.play('snailraceWhee'); }
      if (zz && zz.kind === 'pond' && !P.air && !P.inPond) { P.inPond = true; water(st, P); } else if (!zz) P.inPond = false;
    }
    st.stat.top[P.id] = Math.max(st.stat.top[P.id], P.v);
  }
  const rowY = r => (r - 1) * SR.row;
  function steer(st, P, d) {
    const o = st.pl[1 - P.id], to = P.row + d; P.row = to; Sfx.play('snailraceSteer', P.id);
    if (o.row === to && Math.abs(o.x - P.x) < 58 && Math.abs(o.y - P.y) < 34 && !o.taxi && o.safe <= 0) {
      const next = to + d;
      if (next >= 0 && next <= 2) { o.row = next; o.v *= 0.85; o.wob = 0.35; o.safe = 0.5; st.stat.shoves[P.id]++; K.pop(st, (o.x + P.x) / 2, P.y - 88, 'Shove!', PCOL[P.id], 19); FX.hit((o.x + P.x) / 2, P.y + rowY(to) - 16, { k: 0.35 }); Sfx.play('snailraceShove'); rumble(o.id, 0.2, 0.4, 90); }
      else { P.row = to - d; P.wob = 0.2; }
    }
  }
  // the two snails: a rolling shell bowls the other over, a faster one behind gives a nudge
  function meet(st, A, B, dt) {
    if (A.taxi || B.taxi || Math.abs(A.ry - B.ry) > 0.55 || Math.abs(A.y - B.y) > 34) return;
    const F = A.x >= B.x ? A : B, R = F === A ? B : A, gap = F.x - R.x; if (gap > 56 || R.v <= F.v || st.t < 1) return;
    if (R.rolling && R.v > 190 && F.hide <= 0 && F.safe <= 0) { hide(st, F, SR.bonkT, 'BOWLED!'); F.bonk = false; F.v = Math.max(F.v, R.v * 0.55); F.air = true; F.airT = 0; F.vy = -240; F.safe = 2; R.v *= 0.86; st.stat.bowled[R.id]++; FX.hit((A.x + B.x) / 2, A.y + rowY(A.ry) - 18, { k: 0.9, col: '#ffe08a', dir: -0.7 }); Sfx.play('snailraceBowl'); return; }
    if (F.v < 50 || F.hide > 0 || R.hide > 0) return;   // (a stopped snail is never a wall)
    const v = R.v; R.v += (F.v - R.v) * Math.min(1, dt * 14); F.v = Math.min(SR.vMax, F.v + (v - F.v) * Math.min(1, dt * 3)); if (gap < 52) { R.x -= (52 - gap) * 0.5 * Math.min(1, dt * 20); }
  }
  // everything standing on the paths
  function things(st, P, x, nx) {
    const c = st.c, h2 = P.rolling || P.hide > 0 ? 24 : 32, high = Y(P.x) - P.y;
    for (const q of c.items) {
      if (q.x > nx + 90) break; if (P.hit[q.i] || q.x < x - 120) continue;
      const row = q.kind === 'bug' ? bugRow(q, st.t) : q.row, near = Math.abs(P.ry - row) < 0.55;
      if (q.kind === 'dew') { if (near && Math.abs(nx - q.x) < 30 && Math.abs(high - q.up) < (q.up ? 46 : 26)) { P.hit[q.i] = true; P.calm = 0.8; P.nerve = Math.max(0, P.nerve - 0.4); if (P.hide <= 0) P.v = Math.min(SR.vMax, P.v + 24); st.stat.dew[P.id]++; P.combo = st.t - (P.dewT || -9) < 1 ? Math.min(8, P.combo + 1) : 0; P.dewT = st.t; G.dewCombo = P.combo; Sfx.play('snailraceDew'); FX.glint(q.x, Y(q.x) + rowY(q.row) - 12 - q.up, '#d8f8ff'); FX.splash(q.x, Y(q.x) + rowY(q.row) - 12 - q.up, 0.15, '#d8f8ff'); } continue; }
      if (!near || high > (q.kind === 'spider' ? 60 : q.kind === 'shroom' ? 44 : 22)) continue;
      const front = nx + h2, back = nx - h2; if (front < q.x - q.w / 2 || back > q.x + q.w / 2) continue;
      const fast = P.rolling && P.v > 200;
      if (q.kind === 'pebble') {
        P.hit[q.i] = true;
        if (fast) { P.v *= 0.86; q.gone = true; FX.shards(q.x, Y(q.x) + rowY(q.row) - 12, 12, ['#b8b0a4', '#8f887e', '#d8d2c6'], 320); FX.dust(q.x, Y(q.x) + rowY(q.row), 0, 6); FX.word('CRUNCH', q.x, Y(q.x) - 60, '#fff1c4', 18); Sfx.play('snailraceCrunch'); st.stat.smash[P.id]++; }
        else bonk(st, P, q, 'Bonk!');
      } else if (q.kind === 'rock') { if (P.boat) { P.hit[q.i] = true; P.boat.hurt = 1; P.v *= 0.5; P.wob = 0.5; st.stat.bonks[P.id]++; FX.splash(q.x - 20, Y(q.x) + rowY(q.row), 0.9); FX.hit(q.x - 24, Y(q.x) + rowY(q.row) - 14, { k: 0.5 }); K.pop(st, P.x, P.y - 90, 'Bump!', '#ffffff', 20); Sfx.play('snailraceBonk'); } else { P.hit[q.i] = true; bonk(st, P, q, fast ? 'CLONK!' : 'Bonk!'); } }
      else if (q.kind === 'bug') { P.hit[q.i] = true; q.dizzy = st.t; if (fast) { P.v *= 0.8; FX.hit(q.x, Y(q.x) + rowY(row) - 14, { k: 0.5 }); Sfx.play('snailraceBonk'); } else bonk(st, P, q, 'Oops, pardon!'); }
      else if (q.kind === 'spider') { if (spiderUp(q, st.t) > 0.45 || P.boat) continue; P.hit[q.i] = true; bonk(st, P, q, 'Boo!'); }
      else if (q.kind === 'leaf') { if (P.hide > 0 || P.munch > 0) continue; P.hit[q.i] = true; q.bit = (q.bit || 0) + 1; P.munch = SR.munchT; P.nerve = 0; st.stat.munch[P.id]++; Sfx.play('snailraceMunch'); K.pop(st, P.x, P.y - 90, 'Munch!', '#9be07a', 18); FX.leaves(q.x, Y(q.x) + rowY(q.row) - 12, 7); }
      else if (q.kind === 'ramp') { if (nx < q.x + q.w / 2 - 10 || P.air) continue; P.hit[q.i] = true; P.air = true; P.airT = 0; P.y = Y(nx) - 20; P.vy = -(150 + P.v * 0.82); FX.dust(q.x + 30, Y(q.x) + rowY(q.row) - 16, 1, 5); Sfx.play('snailraceJump', P.id); P.jumped = P.x; }
      else if (q.kind === 'shroom') { if (Math.abs(nx - q.x) > 22 || (P.air && P.vy < 0)) continue; P.hit[q.i] = true; q.sq = st.t; P.air = true; P.airT = 0; P.y = Y(nx) - 34; P.vy = -560; P.v = Math.max(P.v, 150) + 40; P.calm = 1; P.jumped = P.x; FX.dust(q.x, Y(q.x) + rowY(q.row) - 40, 0, 8); Sfx.play('snailraceBoing'); K.pop(st, P.x, P.y - 70, 'Boing!', '#ffd0dc', 20); }
    }
  }
  function bonk(st, P, q, word) { if (P.safe > 0 && q.kind !== 'rock') return; const y = Y(q.x) + rowY(P.ry); st.stat.bonks[P.id]++; P.x = Math.min(P.x, q.x - q.w / 2 - 22); hide(st, P, SR.bonkT, word); P.bonk = true; P.v = 0; P.rolling = false; FX.hit(q.x - q.w / 2, y - 16, { k: 0.55, dir: 3.5 }); Sfx.play('snailraceBonk'); }
  function hide(st, P, t, word) {
    P.hide = t; P.nerve = 0; P.wob = 0.35; P.munch = 0; P.bonk = false; const down = slope(P.x + 20) > 0.12 && word === 'EEK!';
    if (word === 'EEK!') { st.stat.hides[P.id]++; Sfx.play('snailraceEek'); if (down) { P.v = Math.max(P.v, 230); word = 'ROLL!'; } }
    K.pop(st, P.x, P.y - 94, word, down ? '#ffb03d' : word === 'EEK!' ? '#ffd84a' : '#ffffff', down ? 26 : 22); rumble(P.id, 0.2, 0.4, 120);
  }
  function water(st, P) {
    FX.splash(P.x, P.y + rowY(P.ry), P.rolling ? 1.3 : 0.9); Sfx.play('snailraceSplash');
    if (P.rolling && P.v > 230) { P.air = true; P.airT = 0; P.vy = -190; P.v *= 0.84; P.inPond = false; FX.word('SKIP!', P.x, P.y - 40, '#c4f0ff', 20); return; }
    P.v *= 0.5; if (P.hide > 0) { P.hide = Math.min(P.hide, 0.2); P.v = Math.min(P.v, 100); } K.pop(st, P.x, P.y - 90, 'Splash!', '#bfeaff', 20);
  }
  function land(st, P, gy, z) {
    const vy = P.vy, far = P.jumped ? P.x - P.jumped : 0; P.y = gy; P.air = false; P.vy = 0; P.jumped = 0;
    if (P.over) { P.over = false; P.boat = null; P.v = Math.min(P.v, SR.line - 10); FX.splash(P.x, gy + rowY(P.ry), 2); FX.leaves(P.x, gy - 10, 12); Sfx.play('snailraceSplash'); }
    if (far > 330 && !z) { K.pop(st, P.x, gy - 96, Math.round(far / SR.len) + ' snails long!', C.gold, 20); st.stat.jump[P.id] = Math.max(st.stat.jump[P.id], far); }
    if (z) { P.inPond = false; if (z.kind === 'pond') { P.inPond = true; water(st, P); } return; }
    if (vy > 170) { FX.dust(P.x, gy + rowY(P.ry), 0, Math.min(12, vy / 45)); Sfx.play('snailraceLand'); P.squash = 1; if (vy > 330) { fxShake(Math.min(0.2, vy / 3200)); Cam.kick(0, Math.min(8, vy / 90)); } }
    if (P.rolling && vy > 300) { P.air = true; P.airT = 0; P.vy = -vy * 0.26; }
  }
  // ---------- raindrops: a ring in the dust shows where the next one falls
  function rain(st, dt) {
    st.dropT -= dt;
    if (st.dropT <= 0) { const n = st.dropN++, P = st.pl[n & 1], ahead = P.x + Math.max(90, P.v) * 1.05 + (K.hash(n * 3 + 1) - 0.35) * 150; st.dropT = 0.62 + K.hash(n * 7) * 0.4; if (ahead < st.c.len - 250 && !(zoneAt(st.c, ahead) || {}).kind) st.drops.push({ x: ahead, row: Math.floor(K.hash(n * 5 + 2) * 3), t: 1.05 }); }
    for (let i = st.drops.length - 1; i >= 0; i--) {
      const d = st.drops[i]; d.t -= dt; if (d.t > 0) continue; st.drops.splice(i, 1);
      const y = Y(d.x) + rowY(d.row); if (Cam.see(d.x, y, 200)) { FX.splash(d.x, y, 1.2, '#cfe8f4'); Sfx.play('snailraceDrop'); }
      for (const P of st.pl) if (Math.abs(P.x - d.x) < 50 && Math.abs(P.ry - d.row) < 0.6 && Y(P.x) - P.y < 50 && !P.taxi && !P.rolling && P.safe <= 0) { P.air = true; P.airT = 0; P.vy = -215; P.v *= 0.42; P.nerve = 0; P.wob = 0.6; P.safe = 1; st.stat.bonks[P.id]++; K.pop(st, P.x, P.y - 90, 'SPLOSH!', '#bfeaff', 24); rumble(P.id, 0.3, 0.5, 140); }
    }
  }
  // ---------- the gardener's boot: a shadow, then the whole garden jumps. It lies and lands as the ground lies there
  const tilt = b => Math.atan((Y(b.x + 110) - Y(b.x - 110)) / 220);
  function boot(st, b, dt, live) {
    const top = Math.max(st.pl[0].x, st.pl[1].x);
    if (b.t < 0) { if (top > b.x - 300) { b.t = 0; K.msg(st, 'The gardener! Stay out of the shadow!', '#ffd84a', 2.2); Sfx.play('snailraceBootUp'); } return; }
    const was = b.t; b.t += dt;
    if (was < 1.7 && b.t >= 1.7) {
      Sfx.play('snailraceStomp'); fxShake(0.6); Cam.kick(0, 16); for (let k = -2; k <= 2; k++) FX.dust(b.x + k * 60, Y(b.x + k * 60) + 14, Math.sign(k), 9); rumble(0, 0.6, 0.8, 260); rumble(1, 0.6, 0.8, 260);
      if (live) for (const P of st.pl) { if (P.taxi) continue; const d = Math.abs(P.x - b.x), h = Y(P.x) - P.y; if (d < 118) { P.flat = 1; hide(st, P, 1.15, 'SQUISH!'); P.bonk = true; P.v = 0; P.air = false; P.y = Y(P.x); st.stat.bonks[P.id]++; } else if (d < 900 && h < 40) { P.air = true; P.airT = 0; P.vy = -330 * (1 - d / 1500); } }
    }
  }
  // ---------- the bumblebee brings back a snail that has dropped out of the picture
  function taxi(st, dt) {
    const [A, B] = st.pl, L = A.x > B.x ? A : B, R = L === A ? B : A;
    if (!R.taxi && L.x - R.x > SR.taxi && L.x < st.c.len - 900 && !R.boat) { R.taxi = 0.001; R.from = [R.x, R.y]; R.hide = 0; R.rolling = false; R.nerve = 0; R.air = false; st.stat.taxi[R.id]++; K.pop(st, R.x, R.y - 90, 'Bee taxi!', '#ffe07a', 22); Sfx.play('snailraceBee'); }
    if (R.taxi) { R.taxi += dt / 1.5; const u = Math.min(1, R.taxi), e = u * u * (3 - 2 * u), to = L.x - 330; R.x = R.from[0] + (to - R.from[0]) * e; R.y = Y(R.x) - Math.sin(u * Math.PI) * 150; R.v = L.v; if (u >= 1) { R.taxi = 0; R.air = true; R.airT = 0; R.vy = 0; R.v = Math.max(150, Math.min(SR.line, L.v)); R.safe = 1; } }
  }
  function mirror(st) { for (const P of st.pl) { const p = G.players[P.id]; p.x = P.x - PW / 2; p.y = P.y + rowY(P.ry) - 40 - PH; p.vx = Math.min(300, P.v); p.alive = true; p.grounded = !P.air; p.vy = 0; p.stun = 0; p.face = 1; } }

  /* ---------- what is ahead (the prompts and the computer read this) ---------- */
  function plan(st, id, look = 300) {
    const P = st.pl[id], c = st.c, near = [null, null, null], good = [null, null, null];
    for (const q of c.items) {
      const d = q.x - P.x; if (d < -20) continue; if (d > Math.max(look, 520)) break; if (P.hit[q.i]) continue;
      const tt = Math.max(0, d - 40) / Math.max(90, P.v), put = (l, r) => { if (!l[r]) l[r] = { kind: q.kind, d, q }; };
      if (q.kind === 'bug') { for (let r = 0; r < 3; r++) if (Math.abs(bugRow(q, st.t + tt) - r) < 0.85) put(near, r); }
      else if (q.kind === 'spider') { if (Math.min(spiderUp(q, st.t + tt), spiderUp(q, st.t + tt + 0.25)) < 0.6) put(near, q.row); }
      else if (q.kind === 'pebble' || q.kind === 'rock') put(near, q.row);
      else put(good, q.row);
    }
    for (const d of st.drops) { const dx = d.x - P.x, at = P.v * d.t; if (Math.abs(dx - at) < 80 && (!near[d.row] || near[d.row].d > dx)) near[d.row] = { kind: 'drop', d: Math.max(0, dx), q: d }; }
    const line = lineOf(P), b = st.boots.find(b => b.t >= 0 && b.t < 1.7 && b.x > P.x - 130), bt = b ? 1.7 - b.t : 0;
    let hill = 0; for (let k = 1; k <= 14; k++) if (slope(P.x + k * 40) > 0.16) hill++;       // how much of the next 560 px goes down
    return { v: P.v, line, nerve: P.nerve, hide: P.hide, munch: P.munch, boat: P.boat, air: P.air, row: P.row, near, good, slope: slope(P.x + 40), hill, zone: zoneAt(c, P.x), draft: P.draft, tapNow: P.hide <= 0 && P.munch <= 0 && !P.air && (P.boat ? true : P.v < line - 16),
      boot: b ? { d: b.x - P.x, t: bt, hit: Math.abs(P.x + P.v * bt - b.x) < 150 } : null };
  }

  /* ---------- the race, drawn (its pictures are in snail-pen.js) ---------- */
  // the track of round k, painted in pieces ahead of the camera
  const TRACKS = [];
  const track = k => TRACKS[k] || (TRACKS[k] = (() => { const f = groundOf(ROUNDS[k]), zones = compile(ROUNDS[k]).zones; return Slope.make({ f: x => f(x) - 120, depth: x => Math.min(760, ROWS * T + 140 - f(x)), id: 'sn' + k, paint: (c, a, b, lo, hi) => SNAILQ.ground(c, a, b, lo, hi, { f, skin: ROUNDS[k].skin, zones }) }); })());
  const BACK = -46, slant = x => Math.atan(slope(x));
  function drawWorld(st) {
    const V = Cam.view(), t = st.t, c = st.c, Q = SNAILQ, p = Q.pic, raw = Quill.raw(ctx), shade = BIRDQ.under, inView = (x, m = 120) => x > V.x - m && x < V.x + V.w + m, turned = (x, y, a, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); fn(); ctx.restore(); };
    track(st.k).draw();
    for (const z of c.zones) { if (z.kind === 'stream' && inView(z.x0, 300)) blitSprite(p.hose(), z.x0 + 46, Y(z.x0 + 46) - 106); Q.water(z, Y, c.R.skin, t); if (z.kind === 'stream' && inView(z.x0)) for (let r = 0; r < 3; r++) if (!z.took[r]) turned(z.x0 + 52 + r * 5, Y(z.x0 + 52) + rowY(r) + Math.sin(t * 2 + r) * 1.4, Math.sin(t * 1.6 + r * 2) * 0.04, () => blitSprite(ANTQ.pic.boat(), 0, 0)); }
    line(st, SR.startX + 50, false); line(st, c.len, true);
    // slime on the paths
    raw.lineCap = 'round'; for (const P of st.pl) for (const q of P.slime) { const age = st.t - q.t, a = Math.max(q.x0, V.x - 20, q.x1 - 900), b = Math.min(q.x1, V.x + V.w + 20); if (age > 5 || b <= a) continue; const k = 1 - age / 5; for (const [w, col, dy] of [[13, `rgba(44,60,58,${0.24 * k})`, 0.6], [9.6, `rgba(206,226,208,${0.36 * k})`, 0], [2, `rgba(255,255,244,${0.75 * k})`, -2.6]]) { raw.strokeStyle = col; raw.lineWidth = w; raw.beginPath(); for (let x = a; x < b; x += 18) raw.lineTo(x, Y(x) + rowY(q.row) + dy + Math.sin(x * 0.05) * 0.8); raw.lineTo(b, Y(b) + rowY(q.row) + dy); raw.stroke(); } }
    const see = c.items.filter(q => inView(q.x, 200));
    for (const d of st.drops) Q.plop(d.x, Y(d.x) + rowY(d.row), 1 - d.t / 1.05);
    for (const b of st.boots) if (b.t >= 0 && b.t < 1.7) turned(b.x + 26 * Math.cos(tilt(b)), Y(b.x) + 6 + 26 * Math.sin(tilt(b)), tilt(b), () => BIRDQ.target(0, 0, 138, b.t / 1.7, true, Math.min(1, b.t * 3)));
    for (const q of see) if (q.kind === 'spider') blitSprite(p.stalk(), q.x - 58, Y(q.x - 58) + BACK + 8);
    // from the far path to the near one, so nearer things stand in front
    for (let r = 0; r < 3; r++) {
      for (const q of c.arches) if (q.row === r && inView(q.x, 240)) blitSprite(arch(st, q), q.x, Y(q.x) + rowY(r));
      for (const q of see) if (q.kind !== 'bug' && q.row === r) thing(st, q, t);
      for (const q of see) if (q.kind === 'bug' && Math.round(clamp(bugRow(q, t), 0, 2)) === r) bug(q, t);
      for (const P of st.pl) if (Math.round(P.ry) === r) drawSnail(st, P, t);
    }
    for (const b of st.boots) if (b.t > 0.9 && b.t < 3.2) { const u = b.t < 1.7 ? Math.pow(clamp((1.7 - b.t) / 0.8, 0, 1), 0.6) : b.t < 2.4 ? 0 : (b.t - 2.4) / 0.8; turned(b.x - 20, Y(b.x) + 36 - 20 * Math.tan(tilt(b)) - u * u * 900 - u * 60, tilt(b) * (1 - u) - 0.1 * u, () => { blitSprite(p.boot(), 0, 0); for (const k of [3, 2, 1, 0]) blitSprite(p.leg(!k), -23, -806 - k * 298); }); }
    for (const d of st.drops) blitSprite(p.drop(), d.x, Y(d.x) + rowY(d.row) - 20 - d.t / 1.05 * 760);
  }
  // the blade that carries the dew over a jump, rooted at the back of the track
  const arch = (st, q) => { const y0 = Y(q.x) + rowY(q.row), at = (dx, up) => [dx, Y(q.x + dx) - y0 - up], hang = dx => at(dx, 27 + q.up(dx) - rowY(q.row)); return SNAILQ.pic.arch(st.k + '_' + q.x + '_' + q.row, [...at(-140, -BACK - 6), ...at(-104, 62 - rowY(q.row)), ...hang(-63), ...hang(-21), ...hang(21), ...hang(63), ...at(124, 62 - rowY(q.row))]); };
  function bug(q, t) {
    const y = Y(q.x) + rowY(bugRow(q, t)), dz = q.dizzy !== undefined && t - q.dizzy < 1.2, f = Math.cos(t * 1.5 + q.ph) > 0 ? 1 : -1, c = Quill.raw(ctx); BIRDQ.under(q.x, y + 1, 27, 5.4); ctx.save(); ctx.translate(q.x, y); c.strokeStyle = SNAILQ.INK; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); for (let k = 0; k < 3; k++) { const sw = Math.sin(t * 15 + k * 2) * 3.4; c.moveTo(-13 + k * 11, -6); c.lineTo(-16 + k * 11 + sw * 0.4, -2); c.lineTo(-14 + k * 11 + sw, 2); } c.stroke(); ctx.rotate(dz ? Math.sin(t * 18) * 0.12 : 0); ctx.transform(1, 0, f * 0.1, 1, 0, 0); blitSprite(SNAILQ.pic.bug(), 0, 0);
    if (dz) for (let k = 0; k < 3; k++) { c.fillStyle = '#e8bc58'; c.strokeStyle = SNAILQ.INK; c.lineWidth = 1.4; flagStarPath(Math.cos(t * 7 + k * 2.1) * 20 + 8, -42 + Math.sin(t * 7 + k * 2.1) * 4, 5); c.fill(); c.stroke(); } ctx.restore();
  }
  function thing(st, q, t) {
    const y = Y(q.x) + rowY(q.row), a = slant(q.x), p = SNAILQ.pic, put = (sp, dy, k = 1, sx = 1, sy = 1) => { ctx.save(); ctx.translate(q.x, y + dy); ctx.rotate(a * k); ctx.scale(sx, sy); blitSprite(sp, 0, 0); ctx.restore(); };
    if (q.kind === 'dew') {
      if (q.bed) { ctx.save(); ctx.translate(q.x, y + 2); ctx.rotate(Math.atan2(Y(q.x + 120) - Y(q.x), 120)); blitSprite(p.bed(zoneAt(st.c, q.x)), -10, zoneAt(st.c, q.x) ? Math.sin(t * 2 + q.x) * 1.2 : 0); ctx.restore(); }
      const A = st.pl[0].hit[q.i], B = st.pl[1].hit[q.i]; if (A && B) return; const sw = reduceMotion ? 0 : Math.sin(t * 3 + q.x * 0.04), up = q.up ? 14 + q.up : 13; if (st.c.R.skin === 'night' && !(A || B)) ANTQ.halo(q.x, y - up, 22, '#9fc8e0', 0.55);
      ctx.save(); ctx.translate(q.x, y - up - (q.up ? 13 : -11)); ctx.globalAlpha *= A || B ? 0.42 : 1; if (q.up) ctx.rotate(sw * 0.12); else ctx.scale(1 + sw * 0.03, 1 - sw * 0.03); blitSprite(p.dew(), 0, q.up ? 13 : -11); ctx.restore(); return;
    }
    if (q.kind === 'pebble') { if (!q.gone) put(pebble(q.i % 3), 3); }
    else if (q.kind === 'rock') { put(boulder(q.i % 2), 4, 0.6); const z = zoneAt(st.c, q.x); if (z) { const K = SNAILQ.SKIN[st.c.R.skin].K, c = Quill.raw(ctx); for (const [w, col, d] of [[5, K.line, 0], [3, K.foam, 0]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(q.x, y + 4 + d, 43 + Math.sin(t * 6) * 1.6, 9, a, 0.1, 3.4); c.stroke(); } for (let i = 0; i < 5; i++) { const u = (t * 1.1 + i / 5) % 1; QWater.foam(q.x - 40 + u * 16, y + 2 - Math.sin(u * 3) * 7 + (i - 2) * 2, 9 * Math.sin(u * 3.1), i, K, 0.95, u); } } }
    else if (q.kind === 'ramp') put(p.ramp(), 4);
    else if (q.kind === 'shroom') { const e = q.sq === undefined ? 0 : Math.max(0, 1 - (t - q.sq) * 1.6), k = 1 - 0.36 * e * Math.cos((t - (q.sq || 0)) * 22); BIRDQ.under(q.x, y + 3, 24, 5.4); put(cap(), 3, 0.5, 2 - k, k); }
    else if (q.kind === 'leaf') { const k = 1 - (q.bit || 0) * 0.24; BIRDQ.under(q.x, y + 3, 40 * k, 6.5 * k); put(p.lettuce(), 3, 1, k, k); }
    else if (q.kind === 'spider') { const u = spiderUp(q, t), yy = y - 26 - u * 128 + Math.sin(t * 2 + q.ph) * 2, c = Quill.raw(ctx), top = Y(q.x - 58) + BACK + 8 - 236; BIRDQ.under(q.x, y + 1, 25 - 8 * u, 5.6 - 2 * u, 0.44 - 0.2 * u); for (const [w, col] of [[2.8, 'rgba(40,28,40,0.45)'], [1.3, 'rgba(246,244,232,0.95)']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(q.x, yy - 22); c.lineTo(q.x + 2, top); c.stroke(); } ctx.save(); ctx.translate(q.x, yy); ctx.rotate(Math.sin(t * 2.4 + q.ph) * 0.12); blitSprite(p.spider(), 0, 0); ctx.restore(); }
  }
  const pebble = s => SNAILQ.spr('peb' + s, 84, 60, 42, 48, c => GQ.boulder(c, 0, 0, 52, 35, { mid: ['#a89c90', '#b09a80', '#94909a'][s] }, s + 3)), boulder = s => SNAILQ.spr('bould' + s, 116, 104, 58, 88, c => GQ.boulder(c, 0, 0, 80, 66, { mid: '#8a8288', moss: '#7f9a4c' }, s + 9)), cap = () => SNAILQ.spr('cap', 104, 96, 52, 82, c => GQ.shroom(c, 0, 4, 70, { cap: '#b8464a', w: 0.58 }, 3));
  // start and finish: a row of flat pebbles across the track. START on a pole, FINISH hung between two sunflowers, and a crowd
  function line(st, x, fin) {
    if (!Cam.see(x, Y(x), 420)) return; const y = Y(x), t = G.clock, p = SNAILQ.pic, foot = d => Y(x + d) + BACK + 8;
    if (!fin) { blitSprite(p.pole('START'), x + 8, foot(8)); blitSprite(p.checks(st.c.R.skin), x, y + 1); return; }
    blitSprite(p.flower(0), x - 176, foot(-176)); blitSprite(p.flower(1), x + 176, foot(176)); const [mx, my] = SNAILQ.bunting(x - 172, foot(-176) - 226, x + 172, foot(176) - 226, 34, 0.62, t); ctx.save(); ctx.translate(mx, my - 6); ctx.rotate(Math.sin(t * 1.3) * 0.02); blitSprite(p.board('FINISH'), 0, 0); if (st.c.R.skin === 'night') for (const d of [-122, 122]) blitSprite(p.lantern(true), d - 34, 43); ctx.restore();
    for (let i = 0; i < 9; i++) { const d = -232 + i * 52 + (i > 3 ? 44 : 0), hop = Math.max(0, Math.sin(t * (st.party ? 11 : 5) + i * 1.9)) * (st.party ? 14 : 5), k = i % 3; ctx.save(); ctx.translate(x + d, foot(d) - 4 - hop); BIRDQ.under(0, hop + 1, 13, 3); if (k === 0) { ctx.scale(0.66, 0.66); blitSprite(p.bug(), 0, 0); } else blitSprite(p.fan(k - 1), 0, 0); ctx.save(); ctx.translate(k ? 15 : 12, k ? -26 : -20); ctx.rotate(Math.sin(t * 7 + i) * 0.16); if (!k) ctx.scale(1.3, 1.3); blitSprite(p.flag(i & 1), 0, 0); ctx.restore(); ctx.restore(); }
    blitSprite(p.checks(st.c.R.skin), x, y + 1);
  }
  function drawSnail(st, P, t) {
    const id = P.id, hid = P.hide > 0, sl = P.air ? clamp(P.vy / Math.max(260, P.v * 1.6), -0.7, 0.7) : slant(P.x), x = P.x, y = P.y + rowY(P.ry), gy = Y(P.x) + rowY(P.ry), k = 0.95 + P.ry * 0.05, p = SNAILQ.pic, c = Quill.raw(ctx);
    P.sl = P.sl === undefined ? sl : P.sl + (sl - P.sl) * 0.25; P.squash = Math.max(0, (P.squash || 0) - 0.07);
    const h = clamp((gy - y) / 160, 0, 1); if (!P.taxi) { ctx.save(); ctx.translate(x, gy + 1); ctx.rotate(slant(x)); BIRDQ.under(0, 0, (P.rolling || hid ? 28 : 44) * (1 - h * 0.4), 6.6 * (1 - h * 0.4), 0.42 - 0.22 * h); ctx.restore(); }
    if (P.draft) BIRDQ.rush([0, 1, 2].map(i => { const u = (t * 2.2 + i / 3) % 1; return [x - 40 - u * 40, y - 12 - i * 13, x - 58 - u * 60, y - 12 - i * 13]; }), 2.2, 0.55);
    ctx.save(); ctx.translate(x + (P.wob > 0 ? Math.sin(t * 50) * 2.6 : 0), y); ctx.rotate(P.taxi ? 0 : P.sl); ctx.scale(k * (1 + P.squash * 0.1), k * (1 - P.squash * 0.14) * (1 - P.flat * 0.66));
    if (P.boat) { ctx.translate(0, Math.sin(t * 5 + id) * 1.6); ctx.rotate(Math.sin(t * 3.4 + id * 2) * 0.05 - (P.boat.hurt > 0 ? Math.sin(t * 30) * 0.12 * P.boat.hurt : 0)); blitSprite(ANTQ.pic.boat(), 0, 0); ctx.translate(0, -1); }
    const crawl = reduceMotion ? 0 : Math.sin(x * 0.085), pop = P.tapT < 0.13 ? 1 - P.tapT / 0.13 : 0, skin = P.gold ? ['#d8c48a', '#8a6a34'] : id ? ['#a9b2b6', '#5c6878'] : ['#cfb487', '#80583c'];
    if (P.rolling) BIRDQ.rush([0, 1, 2, 3, 4].map(i => { const yy = -8 - i * 10; return [-28 - i, yy, -32 - P.v * (0.1 + K.hash(i + Math.floor(t * 14)) * 0.09), yy]; }), 2.6, 0.75 * Math.min(1, P.v / 420));
    if (!hid) SNAILQ.body({ st: 1 + pop * 0.1 - crawl * 0.035, nv: P.nerve, pop, crawl, air: P.air, vy: P.vy, munch: P.munch > 0, v: P.v, boat: !!P.boat, skin, x, t, id });
    else if (!P.rolling) { c.lineJoin = 'round'; c.fillStyle = skin[0]; c.strokeStyle = SNAILQ.INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-20, 1); c.quadraticCurveTo(-10, -8, 6, -8); c.quadraticCurveTo(24, -9, 31, 1); c.closePath(); c.fill(); c.stroke(); c.fillStyle = rgbaOf(skin[1], 0.6); c.fillRect(-14, -1.4, 40, 1.8); }
    // the shell, and a leaf of lettuce or two still on it
    const sy = hid ? -25 : -33 - crawl * 1.2, sx = hid ? 0 : -9; ctx.save(); ctx.translate(sx, sy); ctx.rotate(P.rolling || (hid && P.v > 5) ? P.spin : hid ? Math.sin(t * 9) * 0.07 * Math.min(1, P.hide * 2) : -0.1 + crawl * 0.03); blitSprite(p.snail(id, P.gold), 0, 0); ctx.restore();
    if (P.leaf > 0) for (let i = 0; i < 4; i++) { const q = t * 3.6 + i * 1.571, e = Math.min(1, P.leaf * 2); ctx.save(); ctx.translate(sx + Math.cos(q) * 34, sy + 4 + Math.sin(q) * 13); ctx.rotate(q); ctx.scale(e * 0.72, e * 0.72); blitSprite(p.sprig(i & 1), 0, 0); ctx.restore(); }
    // saddle and jockey: he sits, leans, and runs on top of a shell that rolls away under him
    const top = sy - 24, ph = Object.assign({}, G.players[id], { x: -PW / 2, y: -PH, sx: 1, sy: 1, stun: 0, grounded: true, alive: true, face: 1 });
    if (!hid) { ctx.save(); ctx.translate(sx, top + 1); ctx.scale(0.86, 0.8); blitSprite(p.saddle(id), 0, 0); ctx.restore(); if (st.c.R.skin === 'night') blitSprite(p.lantern(), sx + 15, top + 2); }
    ctx.save(); ctx.translate(sx + (P.rolling ? 2 : 0), top + (P.rolling ? -1 : 1) - (hid && !P.rolling ? P.kick * 3 : 0)); ctx.rotate(P.rolling ? 0.05 + Math.sin(t * 11) * 0.09 - P.sl * 0.5 : hid ? 0 : 0.1 + Math.min(0.24, P.v / 1100) - pop * 0.1); ctx.scale(1.08, 1.08);
    if (P.rolling) Object.assign(ph, { vx: 260, vy: 0, mood: 'wow', hands: [[-17, -20 + Math.sin(t * 16) * 5], [17, -20 - Math.sin(t * 16) * 5]] });
    else if (hid) Object.assign(ph, { vx: 0, pose: 'crouch', mood: P.bonk ? 'sad' : 'scared', hands: [[-8, 1], [9, 1 - P.kick * 7]] });
    else Object.assign(ph, { vx: 0, pose: 'sit', mood: P.air ? 'wow' : P.nerve > 0.4 ? 'scared' : P.boat ? 'happy' : P.v > 150 ? 'fierce' : null, vy: P.air ? P.vy : 0, hands: P.boat ? [[14 + Math.sin(t * 9) * 5, -7], [18 + Math.sin(t * 9) * 5, -4]] : P.air ? [[-14, -25], [15, -26]] : [[12 + pop * 5, -9], [14 + pop * 5, -6]] });
    drawPlayer(ph); ctx.restore();
    if (!hid && !P.boat && !P.air) { c.lineCap = 'round'; for (const [w, col] of [[3.6, SNAILQ.INK], [1.8, id ? '#5f86b8' : '#cf6a3c']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(sx + 16 + pop * 5, top - 7); c.quadraticCurveTo(sx + 25, top + 10 + pop * 5, 25, -15 + P.nerve * 3); c.stroke(); } }
    if (P.boat) { ctx.save(); ctx.translate(16, -52); ctx.rotate(0.5 + Math.sin(t * 9) * 0.4); blitSprite(p.oar(), 0, 0); ctx.restore(); }
    ctx.restore();
    if (P.taxi) { const bx = x + 2, by = y - 124, f = Math.sin(t * 70); for (const [w, col] of [[3.6, SNAILQ.INK], [1.6, '#d8c49a']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (const d of [-14, 14]) { c.moveTo(bx + d * 0.6, by + 22); c.lineTo(x - 9 + d, y - 60); } c.stroke(); } for (const m of [-1, 1]) { ctx.save(); ctx.translate(bx - 6 + m * 4, by - 16); ctx.rotate(m * 0.55 - 0.3); ctx.scale(1, 0.45 + 0.55 * Math.abs(f)); blitSprite(p.wing(), 0, 0); ctx.restore(); } blitSprite(p.bee(), bx, by); }
    if (P.nerve > 0.04 && !hid) BIRDQ.dial(x + 62, y - 78, 13, P.nerve, true);
  }

  MODES.snailrace = {
    softOf(q, u) { GQ.puffOf(q, u); },
    plan, SR, ROUNDS, test: { compile, slope, bugRow, spiderUp },
    setup(st, L) {
      for (const row of L.grid) row.fill('.');
      st.stat = { wins: [0, 0], hides: [0, 0], bonks: [0, 0], munch: [0, 0], top: [0, 0], roll: [0, 0], shoves: [0, 0], bowled: [0, 0], smash: [0, 0], dew: [0, 0], jump: [0, 0], taxi: [0, 0] };
      st.stats = { helps: 0 }; st.forceRound = this.testRound != null ? this.testRound : null; st.noHelp = !!this.testNoHelp; st.t = 0; K.fx(st);
    },
    resetRound(n, info) { const st = G.mst; newRound(st, n, info); G.particles.length = 0; st.party = 0; HUD.chapter(st.c.title, st.c.R.sub); },
    go() {
      const st = G.mst, g = st.pl.filter(P => P.gold); Sfx.play('snailraceGo');
      if (g.length) K.goldHelp(st, 'Gold shell for ' + NAMES[g[0].id] + ': a braver snail!');
    },
    step(dt) { tick(G.mst, dt, true); }, idle(dt) { const st = G.mst; if (st.pl) tick(st, dt, false); },
    timeUp() { const st = G.mst, [A, B] = st.pl, w = Math.abs(A.x - B.x) <= 20 ? -1 : A.x > B.x ? 0 : 1; if (w >= 0) st.stat.wins[w]++; st.res = true; G.slow = 1; return { winner: w, reason: w < 0 ? 'Time! Neck and neck!' : 'Time! ' + NAMES[w] + '\'s snail got further!' }; },
    tiebreak() { const s = G.mst.stat; return s.dew[0] !== s.dew[1] ? { winner: s.dew[0] > s.dew[1] ? 0 : 1, reason: 'More dewdrops wins the tiebreak!' } : -1; },
    // every round's track and all the pictures, for the painters in the background; a round's own are painted during the one before it
    pictureRoom() { const st = G.mst; return (st && st.k) || 0; },
    pictures() {
      const st = G.mst, was = { k: st.k, c: st.c }, y = Y, p = SNAILQ.pic; for (const i of [0, 1]) { for (const g of [0, 1]) p.snail(i, g); p.saddle(i); p.fan(i); p.flag(i); p.flower(i); p.sprig(i); boulder(i); p.leg(!i); } for (const i of [0, 1, 2]) pebble(i);
      cap(); for (const k of ['dew', 'lettuce', 'ramp', 'bug', 'spider', 'stalk', 'drop', 'bee', 'wing', 'oar', 'hose', 'bed', 'lantern', 'boot']) p[k](); p.bed(true); p.lantern(true); p.pole('START'); p.board('FINISH'); ANTQ.pic.boat(); GQ.puffs('steam', 'dust', 'water'); GARD.wings(); ANTQ.halo(-999, -999, 1, '#9fc8e0', 0.01);
      ROUNDS.forEach((R, k) => { st.k = k; st.c = compile(R); Y = groundOf(R); Backdrop.get(R.scene); track(k).draw({ x: -100, y: 0, w: R.len + 1500, h: ROWS * T }); for (const q of st.c.arches) arch(st, q); for (const z of st.c.zones) if (z.kind === 'pond') SNAILQ.pool(z, Y, R.skin); else { const W4 = SNAILQ.SKIN[R.skin].K; QWater.sheet(96, W4); QWater.veil(96, W4); for (let i = 0; i < 6; i++) QWater.lump(i, W4); } p.checks(R.skin); }); Object.assign(st, was); Y = y;
    },
    draw() { const st = G.mst; if (!st.pl) return; Y = st.Y; drawWorld(st); lights(st); K.hide(st); },
    drawTop() { const st = G.mst; K.unhide(st); if (!st.pl) return; if (st.c.R.rain) rainStreaks(st); for (const q of st.pops) wordPop(q, 1.3, 34); },
    hud() { const st = G.mst; if (st.pl && G.match) hud(st); },
    stats() {
      const st = G.mst, s = st.stat; if (!s) return [];
      const r = s.roll, out = [{ label: 'Rounds won', values: (G.match ? G.match.wins : s.wins).slice() }, { label: 'Dewdrops', values: s.dew.slice() }, { label: 'Top roll (cm a second)', values: r.map(v => (v ? Math.round(v / 10) : 0)) }, { label: 'Shoves and bowls', values: [0, 1].map(k => s.shoves[k] + s.bowled[k]) }];
      const j = Math.max(...s.jump); out.push(j > 0 ? '★ Longest flight: ' + NAMES[s.jump[0] >= s.jump[1] ? 0 : 1] + ', ' + Math.round(j / SR.len) + ' snails long' : '★ Lettuce munched: ' + (s.munch[0] + s.munch[1]) + '. Snails love lettuce!');
      const hl = K.helpLine(st.stats ? st.stats.helps : 0); if (hl) out.push(hl); return out;
    },
  };
  function lights(st) {
    const R = st.c.R; if (R.skin === 'night') { for (const P of st.pl) if (P.hide <= 0) Lumen.lamp(P.x + 42, P.y + rowY(P.ry) - 88, 180, '#ffd890', 0.5); for (const q of st.c.items) if (q.kind === 'shroom') Lumen.lamp(q.x, Y(q.x) - 44, 120, '#f0b0a0', 0.35); else if (q.kind === 'dew' && q.i % 4 === 1) Lumen.lamp(q.x, Y(q.x) - 20 - q.up, 90, '#8fdcff', 0.55); for (const d of [-122, 122]) Lumen.lamp(st.c.len + d, Y(st.c.len) - 216, 250, '#ffd890', 0.9); }
  }
  function rainStreaks(st) { if (reduceMotion) return; const V = Cam.view(), t = st.t, c = Quill.raw(ctx); c.strokeStyle = 'rgba(222,236,240,0.42)'; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 74; i++) { const x = V.x + ((K.hash(i) * V.w * 1.3 - t * 160 - V.x * 0.2) % (V.w + 60) + V.w + 60) % (V.w + 60) - 30, y = V.y + ((K.hash(i + 90) * V.h + t * (900 + K.hash(i + 5) * 500)) % (V.h + 80)) - 40, l = 18 + K.hash(i + 7) * 22; c.moveTo(x, y); c.lineTo(x - l * 0.16, y + l); } c.stroke(); }

  /* ---------- HUD: a speed glass for each and a map of the track ---------- */
  // one line of news under the clock (the match bar has the top of the picture)
  function note(m, big) {
    if (!m) return; const s = m.gold ? '★ ' + m.text : m.text, fs = 17 * big; ctx.save(); ctx.globalAlpha = clamp(Math.min(m.t * 6, (m.life - m.t) * 3), 0, 1); ctx.font = K.FONT(fs); const w = ctx.measureText(s).width + 34, h = 30 * big; pill(W / 2 - w / 2, 94, w, h, 'left'); text(s, W / 2, 94 + h / 2 + 1, fs, m.gold ? C.gold : m.col, 'center'); ctx.restore();
  }
  function hud(st) {
    const big = hudBig() ? 1.25 : 1, live = G.match.phase === 'live'; note(st.msg, big);
    // the track from the side along the bottom, two shells on it
    const mw = 380 * big, mh = 30 * big, mx = W / 2 - mw / 2, my = H - mh - 14, c = st.c, u = x => mx + 18 + clamp((x - SR.startX) / (c.len - SR.startX), 0, 1.02) * (mw - 40);
    pill(mx, my - 4, mw, mh + 8, 'left'); if (st.mapFor !== c) { st.mapFor = c; let a = 1e9, b = -1e9; for (let x = 0; x <= c.len; x += 60) { a = Math.min(a, Y(x)); b = Math.max(b, Y(x)); } st.map = [a, b]; }
    const vy = x => my + 9 + (Y(x) - st.map[0]) / Math.max(60, st.map[1] - st.map[0]) * (mh - 12); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 3.4; ctx.beginPath(); for (let x = SR.startX; x <= c.len; x += 60) ctx.lineTo(u(x), vy(x)); ctx.stroke();
    ctx.strokeStyle = '#6fc4ea'; for (const z of c.zones) { ctx.beginPath(); for (let x = z.x0; x <= z.x1; x += 30) ctx.lineTo(u(x), vy(x)); ctx.stroke(); }
    for (let k = 0; k < 6; k++) { ctx.fillStyle = k & 1 ? '#26222e' : '#fff8ea'; ctx.fillRect(u(c.len) + (k % 2) * 4, vy(c.len) - 13 + Math.floor(k / 2) * 4, 4, 4); ctx.fillStyle = k & 1 ? '#fff8ea' : '#26222e'; ctx.fillRect(u(c.len) + 4 - (k % 2) * 4, vy(c.len) - 13 + Math.floor(k / 2) * 4 + 0, 4, 4); }
    for (const P of st.pl.slice().sort((a, b) => a.x - b.x)) { ctx.save(); ctx.translate(u(P.x), vy(P.x) - 4); ctx.scale(0.32 * big, 0.32 * big); ctx.fillStyle = '#fff'; circle(0, 0, 29); ctx.fill(); blitSprite(SNAILQ.pic.snail(P.id, P.gold), 0, 0); ctx.restore(); }
    for (const P of st.pl) {
      const id = P.id, w = 190 * big, h = 44 * big, x = id ? W - 14 - w : 14, y = H - h - 14, bw = w - 60 * big, bx = x + 48 * big, by = y + h / 2 + 3 * big, max = 300, ln = lineOf(P), f = v => clamp(v / max, 0, 1) * bw;
      pill(x, y, w, h, 'left'); ctx.save(); ctx.translate(x + 24 * big, y + h / 2); ctx.scale(0.52 * big, 0.52 * big); ctx.rotate(P.rolling ? P.spin : 0); blitSprite(SNAILQ.pic.snail(id, P.gold), 0, 0); ctx.restore();
      const word = P.taxi ? 'Bee taxi' : P.rolling ? 'Rolling!' : P.hide > 0 ? 'Hiding...' : P.boat ? 'Paddle!' : P.leaf > 0 ? 'Leaf power' : P.draft ? 'Slime slide' : P.nerve > 0.3 ? 'Too fast!' : NAMES[id]; text(word, bx, y + 12 * big, 13 * big, P.nerve > 0.3 ? '#ffb0a0' : P.rolling ? '#ffcf6a' : PCOL[id], 'left');
      ctx.fillStyle = 'rgba(0,0,0,0.4)'; rr(bx, by - 1, bw, 9 * big, 4.5 * big); ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,90,74,0.4)'; if (!P.rolling && !P.boat) ctx.fillRect(bx + f(ln), by - 1, bw, 9 * big); ctx.fillStyle = P.rolling ? '#ffb03d' : P.boat ? '#7fd0f0' : P.v > ln ? '#ff6a52' : '#7fdc7a'; ctx.fillRect(bx, by - 1, f(P.rolling ? P.v * 0.55 : P.v), 9 * big); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(bx, by - 1, f(P.rolling ? P.v * 0.55 : P.v), 2.6 * big); ctx.restore(); if (!P.rolling && !P.boat) { ctx.fillStyle = '#fff6e2'; ctx.fillRect(bx + f(ln) - 1.2, by - 4, 2.6, 14 * big); }
      if (!live || K.quiet(id) || st.res) continue;
      // buttons over the head while they are new (round 1), and the trick at each hilltop until somebody has done it
      const pl = plan(st, id);
      if (st.stat.hides[id] < 2 && pl.hill >= 9 && pl.slope > 0.06 && P.hide <= 0 && !P.boat && !P.air) HUD.prompt(id, 'act', 'Mash and ROLL!');
      else if (P.hide <= 0 && P.munch <= 0 && !P.air && !P.boat && ((st.round === 1 && st.run < 4 && P.tapT > 0.5) || (P.tapT > 1.3 && P.v < 60))) HUD.prompt(id, 'act', 'Tap, tap, tap');
      else if (st.round === 1 && P.nerve > 0.35) HUD.prompt(id, 'act', 'Easy...');
      else if (P.boat && st.boatHint !== P.boat && P.boat.p < 0.3 && P.x < P.boat.z.x0 + 500) HUD.prompt(id, 'act', 'Paddle!');
      else if (st.round <= 2 && pl.near[P.row] && pl.near[P.row].d < 230 && P.hide <= 0 && !P.air) { const r = [0, 1, 2].filter(r => !pl.near[r] || pl.near[r].d > 260).sort((a, b) => Math.abs(a - P.row) - Math.abs(b - P.row))[0]; if (r !== undefined && r !== P.row) HUD.prompt(id, r < P.row ? 'jump' : 'down', 'Steer'); }
    }
    if (st.photo && live) { ctx.fillStyle = 'rgba(10,10,16,0.55)'; ctx.fillRect(0, 0, W, 26); ctx.fillRect(0, H - 26, W, 26); }
  }

  /* ---------- sounds ---------- */
  Object.assign(Sfx.extra, {
    snailraceTap(id) { this.tone(id ? 260 : 300, 0.05, 'sine', 0.035, id ? 340 : 390); this.noise(0.05, { f: 1400, to: 700, vol: 0.02 }); },
    snailraceSteer(id) { this.tone(id ? 500 : 560, 0.06, 'sine', 0.025, id ? 640 : 710); },
    snailraceEek() { this.tone(1400, 0.12, 'square', 0.03, 2000); this.tone(600, 0.3, 'triangle', 0.04, 200, 0.1); },
    snailracePeek(id) { this.tone(id ? 500 : 560, 0.1, 'sine', 0.03, id ? 800 : 880); },
    snailraceRumble() { this.noise(0.18, { f: 200, to: 120, vol: 0.05 }); this.tone(70, 0.16, 'triangle', 0.04, 58); },
    snailraceKnock() { this.tone(420, 0.04, 'square', 0.025, 300); this.tone(300, 0.05, 'triangle', 0.03, 220, 0.03); },
    snailraceSplash() { this.noise(0.3, { f: 1500, to: 400, vol: 0.09 }); this.tone(700, 0.18, 'sine', 0.03, 220); },
    snailraceDrop() { this.noise(0.16, { f: 1100, to: 300, vol: 0.07 }); this.tone(320, 0.12, 'sine', 0.05, 110); },
    snailracePaddle(id) { this.noise(0.12, { f: 900 + id * 200, to: 400, vol: 0.04 }); },
    snailraceMunch() { [0, 0.12, 0.24, 0.36].forEach(d => this.noise(0.07, { f: 2400, to: 900, vol: 0.06, delay: d })); },
    snailraceLeaf() { [523, 659, 880].forEach((f, i) => this.tone(f, 0.1, 'triangle', 0.045, f * 1.2, i * 0.06)); },
    snailraceSlime() { this.tone(260, 0.26, 'sine', 0.035, 620); },
    snailraceDew() { const k = Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19][G.dewCombo || 0] / 12); this.tone(720 * k, 0.05, 'sine', 0.05, 980 * k); this.tone(1440 * k, 0.1, 'triangle', 0.02, null, 0.04); },
    snailraceJump(id) { this.tone(id ? 240 : 280, 0.24, 'triangle', 0.045, id ? 620 : 700); this.noise(0.2, { f: 700, to: 1900, vol: 0.03 }); },
    snailraceBoing() { this.tone(150, 0.32, 'sine', 0.09, 560); this.tone(300, 0.2, 'triangle', 0.03, 900, 0.03); },
    snailraceLand() { this.noise(0.12, { f: 420, to: 140, vol: 0.09 }); this.tone(110, 0.1, 'sine', 0.07, 60); },
    snailraceBonk() { this.tone(230, 0.1, 'square', 0.045, 110); this.noise(0.1, { f: 900, to: 300, vol: 0.08 }); },
    snailraceCrunch() { this.noise(0.2, { f: 2200, to: 500, vol: 0.1 }); this.tone(160, 0.12, 'square', 0.03, 70); },
    snailraceShove() { this.noise(0.1, { f: 600, to: 240, vol: 0.08 }); this.tone(330, 0.1, 'triangle', 0.04, 210); },
    snailraceBowl() { this.noise(0.3, { f: 1500, to: 260, vol: 0.12 }); [420, 520, 380, 610].forEach((f, i) => this.tone(f, 0.08, 'triangle', 0.045, f * 0.7, i * 0.045)); },
    snailracePass() { this.tone(660, 0.07, 'triangle', 0.035, 880); this.tone(990, 0.1, 'triangle', 0.03, null, 0.07); },
    snailraceBootUp() { this.tone(60, 1.1, 'sawtooth', 0.045, 96); this.noise(1.2, { f: 160, to: 300, vol: 0.05 }); },
    snailraceStomp() { this.noise(0.6, { f: 260, to: 60, vol: 0.22 }); this.tone(74, 0.5, 'sine', 0.2, 34); },
    snailraceBee() { for (let i = 0; i < 6; i++) this.tone(180 + (i & 1) * 22, 0.2, 'sawtooth', 0.022, 200, i * 0.18); },
    snailraceWhee() { this.tone(520, 0.5, 'sine', 0.05, 1300); this.noise(0.5, { f: 900, to: 2400, vol: 0.03 }); },
    snailraceGo() { this.tone(523, 0.1, 'triangle', 0.04); this.tone(784, 0.16, 'triangle', 0.04, null, 0.08); },
    snailraceFinish() { [659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.05, null, i * 0.08)); this.noise(0.8, { type: 'bandpass', f: 1100, q: 0.5, vol: 0.05 }); },
  });

  /* ---------- the level ---------- */
  SHRUNK.defs.snailrace = {
    name: 'Snail Race', world: 30, drawn: true, kind: 'versus', mode: 'snailrace', ownStep: true, big: true,
    cam: { zoom: 1.2, min: 0.62, look: 130, pad: [210, 165], y: 0.57, leash: false },
    match: { bestOf: 5, roundTime: SR.roundTime }, act: { label: 'go' }, tagLift: 40, tagAside: [33, 4],
    legend: { pip: '<kbd>W</kbd><kbd>S</kbd> steer', bo: '<kbd>↑</kbd><kbd>↓</kbd> steer', pad: 'stick steers,' },
    tip: 'Tap to go, but scare your snail and it hides in its shell. On a downhill, the shell ROLLS!',
    theme: { scene: 'gdnMorning', life: '' }, scenes: ['gdnMorning', 'gdnRock', 'gdnRain', 'gdnNight', 'gdnSunset'], switches: {}, signs: [],
    map: (() => { const r = '.'.repeat(COLS), m = Array(ROWS).fill(r); m[20] = '......1.2' + r.slice(9); return m; })(),
  };
})();
