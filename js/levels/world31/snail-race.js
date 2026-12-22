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
   CATCH-UP HELP (gold, announced, off in sudden death): a round behind = a gold shell: line 240, calmer nerves.
   Everything the rules use comes from st.t and K.hash, never Math.random. MODES.snailrace.plan(st, id) feeds the prompts
   and the brain. Drawing: the ground is painted once in pieces (piece()), the rest live. */
(() => {
  const K = SHRUNK, TAU = Math.PI * 2, COLS = 280, ROWS = 36;
  const SR = {
    tap: 44, vMax: 330, drag: 0.82, drag0: 10, line: 205, goldLine: 240, nerveT: 0.5, goldNerve: 0.8, calm: 0.7,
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
    const items = [], zones = [];
    R.items.forEach((tok, n) => {
      const kind = KIND[tok[0]], a = tok.slice(1);
      if (kind === 'pond' || kind === 'stream') { const [x0, x1] = a.split('-').map(Number); zones.push({ kind, x0, x1 }); return; }
      const [x, row = 1] = a.split(':').map(Number), q = (x, up = 0, k = kind) => items.push({ kind: k, x, row, up, i: items.length, ph: K.hash(x + n) * 6, w: { pebble: 44, rock: 62, ramp: 72, shroom: 52, leaf: 54, bug: 40, spider: 34 }[k] || 18 });
      if (kind === 'dew') for (let k = 0; k < 4; k++) q(x + k * 40);
      else if (kind === 'high') for (let k = 0; k < 4; k++) q(x + (k - 1.5) * 42, 62 + Math.sin((k + 0.5) / 4 * Math.PI) * 34, 'dew');
      else q(x);
    });
    items.sort((a, b) => a.x - b.x); items.forEach((q, i) => { q.i = i; });
    return { R, len: R.len, items, zones, title: R.title };
  }
  const groundOf = R => { const P = R.y; return x => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const u = (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u * u * (3 - 2 * u); } return P[P.length - 1][1]; }; };
  let Y = groundOf(ROUNDS[0]);
  const slope = x => (Y(x + 6) - Y(x - 6)) / 12;                         // + is downhill
  const zoneAt = (c, x) => c.zones.find(z => x > z.x0 && x < z.x1);
  const bugRow = (q, t) => 1 + Math.sin(t * 1.5 + q.ph) * 1.3;            // a ladybug walks to and fro over the paths
  const spiderUp = (q, t) => { const u = (t * 0.42 + q.ph) % 1; return u < 0.42 ? 0 : u < 0.54 ? (u - 0.42) / 0.12 : u < 0.88 ? 1 : 1 - (u - 0.88) / 0.12; };   // 0 down on the path .. 1 up
  const lineOf = P => (P.gold ? SR.goldLine : SR.line) + (P.leaf > 0 ? SR.leafUp : 0) + (P.draft ? SR.slimeUp : 0);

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
    for (const key of [...pieces.keys()]) if (!key.startsWith(k + '|')) pieces.delete(key);
  }

  /* ---------- the tick ---------- */
  function tick(st, dt, live) {
    if (!st.pl) return;
    st.t += dt; if (live) st.run += dt; const c = st.c, [A, B] = st.pl;
    for (const P of st.pl) slimeOf(st, P);
    for (const P of st.pl) snail(st, P, dt, live);
    meet(st, A, B, dt);
    if (live) { if (c.R.rain) rain(st, dt); for (const b of st.boots) boot(st, b, dt); taxi(st, dt); }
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
    const p = G.players[P.id], i = live ? p.input : NO_INPUT, act = live && p.pendingAct, c = st.c;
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
      if (zz && zz.kind === 'stream' && !P.boat && !P.air) { P.boat = { p: 0, hurt: 0, z: zz }; P.hide = 0; P.rolling = false; P.bonk = false; P.nerve = 0; P.v = Math.max(P.v, 240); K.pop(st, P.x, P.y - 92, 'All aboard!', '#c4f0ff', 20); FX.splash(P.x, P.y + rowY(P.ry), 0.8); Sfx.play('snailraceSplash'); }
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
      else if (q.kind === 'shroom') { if (Math.abs(nx - q.x) > 22 || (P.air && P.vy < 0)) continue; P.hit[q.i] = true; q.sq = st.t; P.air = true; P.airT = 0; P.y = Y(nx) - 34; P.vy = -560; P.v = Math.max(P.v, 150) + 40; P.calm = 1; P.jumped = P.x; FX.ring(q.x, Y(q.x) + rowY(q.row) - 40, 50, '#fff0d0', 5, 0.3); Sfx.play('snailraceBoing'); K.pop(st, P.x, P.y - 70, 'Boing!', '#ffd0dc', 20); }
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
  // ---------- raindrops: a ring shows where the next one falls
  function rain(st, dt) {
    st.dropT -= dt;
    if (st.dropT <= 0) { const n = st.dropN++, P = st.pl[n & 1], ahead = P.x + Math.max(90, P.v) * 1.05 + (K.hash(n * 3 + 1) - 0.35) * 150; st.dropT = 0.62 + K.hash(n * 7) * 0.4; if (ahead < st.c.len - 250 && !(zoneAt(st.c, ahead) || {}).kind) st.drops.push({ x: ahead, row: Math.floor(K.hash(n * 5 + 2) * 3), t: 1.05 }); }
    for (let i = st.drops.length - 1; i >= 0; i--) {
      const d = st.drops[i]; d.t -= dt; if (d.t > 0) continue; st.drops.splice(i, 1);
      const y = Y(d.x) + rowY(d.row); if (Cam.see(d.x, y, 200)) { FX.splash(d.x, y, 1.2, '#cfe8f4'); FX.ring(d.x, y - 6, 48, '#dff4ff', 4, 0.3); Sfx.play('snailraceDrop'); }
      for (const P of st.pl) if (Math.abs(P.x - d.x) < 50 && Math.abs(P.ry - d.row) < 0.6 && Y(P.x) - P.y < 50 && !P.taxi && !P.rolling && P.safe <= 0) { P.air = true; P.airT = 0; P.vy = -215; P.v *= 0.42; P.nerve = 0; P.wob = 0.6; P.safe = 1; st.stat.bonks[P.id]++; K.pop(st, P.x, P.y - 90, 'SPLOSH!', '#bfeaff', 24); rumble(P.id, 0.3, 0.5, 140); }
    }
  }
  // ---------- the gardener's boot: a shadow, then the whole garden jumps
  function boot(st, b, dt) {
    const top = Math.max(st.pl[0].x, st.pl[1].x);
    if (b.t < 0) { if (top > b.x - 300) { b.t = 0; K.msg(st, 'The gardener! Stay out of the shadow!', '#ffd84a', 2.2); Sfx.play('snailraceBootUp'); } return; }
    const was = b.t; b.t += dt;
    if (was < 1.7 && b.t >= 1.7) {
      Sfx.play('snailraceStomp'); fxShake(0.6); Cam.kick(0, 16); for (let k = -2; k <= 2; k++) FX.dust(b.x + k * 60, Y(b.x + k * 60) + 14, Math.sign(k), 9); FX.ring(b.x, Y(b.x), 240, '#fff0c8', 8, 0.5); rumble(0, 0.6, 0.8, 260); rumble(1, 0.6, 0.8, 260);
      for (const P of st.pl) { if (P.taxi) continue; const d = Math.abs(P.x - b.x), h = Y(P.x) - P.y; if (d < 118) { P.flat = 1; hide(st, P, 1.15, 'SQUISH!'); P.bonk = true; P.v = 0; P.air = false; P.y = Y(P.x); st.stat.bonks[P.id]++; } else if (d < 900 && h < 40) { P.air = true; P.airT = 0; P.vy = -330 * (1 - d / 1500); } }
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

  const SKINS = {
    earth: { a: '#b98a5a', b: '#8a6040', edge: '#6b4630', grass: ['#3f9444', '#5cb84a', '#8fdb62'], soil: ['#7d4f33', '#3e2434'], stone: ['#b4a894', '#8f8474', '#cbbfa8'] },
    moss: { a: '#a9a06e', b: '#7d7c50', edge: '#57583c', grass: ['#6f8f3a', '#97b34a', '#cfdb70'], soil: ['#86756a', '#3c3040'], stone: ['#b9ada0', '#978b88', '#d2c6b4'] },
    mud: { a: '#8a7460', b: '#66544a', edge: '#43393a', grass: ['#2f6f50', '#458c5a', '#86c08a'], soil: ['#5f4a44', '#262338'], stone: ['#93a0a4', '#73808a', '#aebcc0'] },
    night: { a: '#66668c', b: '#474a72', edge: '#2c2f56', grass: ['#1b4a68', '#2a6480', '#5fa0b8'], soil: ['#3a3860', '#14142e'], stone: ['#7f88b0', '#5f6894', '#a5aed0'] },
    gold: { a: '#c98f58', b: '#97613f', edge: '#6a3f34', grass: ['#66682c', '#8f8a38', '#dcc85a'], soil: ['#7f4a38', '#381f34'], stone: ['#c4a088', '#a07e70', '#e0c0a0'] },
  };

  /* ---------- painting the ground, a piece of it at a time ---------- */
  const pieces = new Map(), PW2 = 512, BACK = -46, FRONT = 48;
  KEPT.push(pieces);
  function piece(st, n) {
    const res = Math.min(2.2, Math.max(1, canvas.width / W * 1.12)), key = st.k + '|' + n + '|' + res; let q = pieces.get(key);
    if (q) { pieces.delete(key); pieces.set(key, q); return q; }
    const x0 = n * PW2; let top = 1e9, bot = -1e9; for (let x = -20; x <= PW2 + 20; x += 20) { const y = Y(x0 + x); top = Math.min(top, y); bot = Math.max(bot, y); }
    top -= 110; bot = Math.min(ROWS * T, bot + 330);
    const cv = document.createElement('canvas'); cv.width = Math.ceil((PW2 + 2) * res); cv.height = Math.ceil((bot - top) * res); const c = cv.getContext('2d'); c.scale(res, res); c.translate(-x0, -top);
    paintPiece(c, st.c, SKINS[st.c.R.skin], x0, x0 + PW2 + 2, bot); q = { cv, x0, top, w: PW2 + 2, h: bot - top }; pieces.set(key, q);
    while (pieces.size > 13) pieces.delete(pieces.keys().next().value);
    return q;
  }
  function paintPiece(c, co, S, xa, xb, bot) {
    const line = (d, step = 16) => { for (let x = xa - 24; x <= xb + 24; x += step) c.lineTo(x, Y(x) + d(x)); }, back = (d, step = 16) => { for (let x = xb + 24; x >= xa - 24; x -= step) c.lineTo(x, Y(x) + d(x)); };
    const each = (every, seed, fn) => { for (let i = Math.floor((xa - 80) / every); i * every < xb + 80; i++) { const R = Brush.rng((i + 7000) * 13 + seed); fn(i * every + R(0, every), R, i); } };
    const wob = x => Math.sin(x * 0.021) * 2.4 + Math.sin(x * 0.053 + 2) * 1.6, wet = x => zoneAt(co, x);
    // the bank under the path: earth in layers, stones, roots, the odd buried thing
    c.fillStyle = S.soil[1]; c.beginPath(); line(() => FRONT - 8); c.lineTo(xb + 24, bot); c.lineTo(xa - 24, bot); c.closePath(); c.fill();
    c.save(); c.clip(); for (let k = 0; k < 22; k++) { c.fillStyle = Brush.mix(S.soil[0], S.soil[1], k / 22); c.beginPath(); line(() => FRONT - 8 + k * 13); back(() => FRONT + 8 + k * 13); c.closePath(); c.fill(); }
    for (const [d, a] of [[44, 0.16], [96, 0.14], [160, 0.14], [236, 0.12]]) { c.fillStyle = 'rgba(20,8,30,' + a + ')'; c.beginPath(); line(x => FRONT + d + wob(x * 1.3 + d) * 4); back(x => FRONT + d + 22 + wob(x + d * 3) * 5); c.closePath(); c.fill(); }
    each(11, 1, (x, R) => { const y = Y(x) + FRONT + R(8, 290); c.fillStyle = R() < 0.5 ? 'rgba(255,226,180,0.16)' : 'rgba(20,8,30,0.28)'; c.beginPath(); c.ellipse(x, y, R(1, 4), R(0.8, 2.4), 0, 0, 6.3); c.fill(); });
    each(64, 2, (x, R) => { const y = Y(x) + FRONT + R(18, 250), r = R(7, 24), col = R.pick(S.stone); c.save(); c.translate(x, y); c.rotate(R(-0.4, 0.4)); c.fillStyle = 'rgba(16,6,26,0.4)'; c.beginPath(); c.ellipse(1, 3, r * 1.05, r * 0.72, 0, 0, 6.3); c.fill(); const h = c.createLinearGradient(-r, r * 0.6, r * 0.5, -r * 0.7); h.addColorStop(0, Brush.dark(col, 0.5)); h.addColorStop(1, Brush.lite(col, 0.18)); c.fillStyle = h; c.beginPath(); for (let k = 0; k <= 9; k++) { const a = k / 9 * 6.283, q = r * (0.9 + 0.12 * Math.sin(k * 2.3 + x)); c.lineTo(Math.cos(a) * q, Math.sin(a) * q * 0.68); } c.fill(); c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.ellipse(r * 0.2, -r * 0.3, r * 0.45, r * 0.16, 0.2, 0, 6.3); c.fill(); c.restore(); });
    each(120, 3, x => { let px = x, py = Y(x) + FRONT - 4; c.lineCap = 'round'; for (const [w, col] of [[5, Brush.dark(S.soil[0], 0.35)], [2, 'rgba(230,196,150,0.5)']]) { const Q = Brush.rng(Math.round(x)); px = x; py = Y(x) + FRONT - 4; c.strokeStyle = col; c.beginPath(); c.moveTo(px, py); for (let k = 0; k < 5; k++) { const nx = px + Q(-22, 22), ny = py + Q(18, 40); c.quadraticCurveTo(px + Q(-14, 14), (py + ny) / 2, nx, ny); px = nx; py = ny; } c.lineWidth = w; c.stroke(); } });
    each(900, 4, (x, R, i) => { const y = Y(x) + FRONT + R(70, 150); c.save(); c.translate(x, y); if (i % 3 === 0) { c.fillStyle = '#e8dcc4'; for (let k = 0; k < 9; k++) { c.beginPath(); c.ellipse(k * 9, Math.sin(k * 0.8) * 7, 7.4, 6, 0, 0, 6.3); c.fill(); } c.fillStyle = 'rgba(120,70,70,0.55)'; for (let k = 0; k < 8; k++) c.fillRect(k * 9 + 4, Math.sin(k * 0.8 + 0.4) * 7 - 5, 1.4, 10); } else if (i % 3 === 1) { c.rotate(R(-0.6, 0.6)); c.fillStyle = '#8d8799'; rrOn(c, -26, -4, 52, 8, 4); c.fill(); circleOn(c, 32, 0, 12); c.fill(); c.fillStyle = S.soil[0]; circleOn(c, 32, 0, 6); c.fill(); c.fillStyle = '#8d8799'; c.fillRect(-24, 2, 5, 11); c.fillRect(-14, 2, 5, 8); c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(-22, -3, 44, 1.8); } else { c.rotate(R(0, 3)); circleOn(c, 0, 0, 15); c.fillStyle = '#c8862e'; c.fill(); circleOn(c, 0, 0, 11); c.fillStyle = '#e8ac48'; c.fill(); c.fillStyle = '#a86a20'; for (const [a, b] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) { circleOn(c, a, b, 1.9); c.fill(); } } c.restore(); });
    c.fillStyle = 'rgba(16,6,26,0.3)'; c.beginPath(); line(() => FRONT - 8); back(() => FRONT + 16); c.closePath(); c.fill(); c.restore();
    // tall things behind the path
    each(150, 5, (x, R, i) => { const y = Y(x) + BACK + 5, k = i % 5, gr = S.grass; if (wet(x)) return; if (k === 0 || k === 3) GDN.tuft(c, x, y, R(46, 92), 5, gr[0], i & 63); else if (k === 1) GDN.clover(c, x, y, R(44, 70), gr[1], i & 63); else if (k === 2) Brush.rock(c, x, y, R(18, 34), { mid: S.stone[0], moss: gr[1] }, i & 63); });
    // the path itself: worn down the middle, crumbs and grit, seen a little from above
    c.fillStyle = S.edge; c.beginPath(); line(x => BACK + wob(x)); back(x => FRONT + wob(x + 90)); c.closePath(); c.fill();
    c.save(); c.clip();
    for (const [a, b, col, al] of [[-40, 44, S.b, 1], [-33, 36, S.a, 0.85], [-24, 26, Brush.lite(S.a, 0.14), 0.55], [-10, 10, Brush.lite(S.a, 0.22), 0.3]]) { c.globalAlpha = al; c.fillStyle = col; c.beginPath(); line(x => a + wob(x + a) * 1.4); back(x => b + wob(x * 1.1 + b) * 1.4); c.closePath(); c.fill(); } c.globalAlpha = 1;
    each(4, 6, (x, R) => { c.fillStyle = R() < 0.5 ? Brush.a(Brush.dark(S.edge, 0.3), 0.4) : Brush.a(Brush.lite(S.a, 0.5), 0.42); circleOn(c, x, Y(x) + R(BACK, FRONT), R(0.5, 1.7)); c.fill(); });
    each(44, 7, (x, R) => { const y = Y(x) + R(-34, 38), r = R(2, 5.4); c.fillStyle = 'rgba(30,14,30,0.35)'; c.beginPath(); c.ellipse(x, y + 1.4, r * 1.2, r * 0.6, 0, 0, 6.3); c.fill(); c.fillStyle = R.pick(S.stone); c.beginPath(); c.ellipse(x, y, r * 1.1, r * 0.62, 0, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(x + r * 0.2, y - r * 0.2, r * 0.5, r * 0.2, 0, 0, 6.3); c.fill(); });
    each(130, 8, (x, R) => { const y = Y(x) + R(-30, 32); c.save(); c.translate(x, y); c.rotate(R(-0.4, 0.4)); if (R() < 0.5) Brush.leaf(c, 0, 0, R(16, 30), 0.1, R.pick(['#c89a4a', '#b8703a', S.grass[1]]), 'rgba(60,30,20,0.4)'); else Brush.beam(c, 0, 0, R(18, 40), 2, 2.6, '#7d5a3c', 2); c.restore(); });
    // the two seams between the three paths: worn little ridges
    for (const r of [-0.5, 0.5]) { c.setLineDash([26, 16]); c.lineCap = 'round'; for (const [o, col, w] of [[1.4, 'rgba(40,18,30,0.28)', 3], [0, Brush.a(Brush.lite(S.a, 0.55), 0.5), 2]]) { c.strokeStyle = col; c.lineWidth = w; c.lineDashOffset = -(xa % 42); c.beginPath(); line(() => r * SR.row + o, 14); c.stroke(); } c.setLineDash([]); }
    c.fillStyle = 'rgba(30,10,30,0.28)'; c.beginPath(); line(x => BACK + wob(x) - 2); back(x => BACK + wob(x) + 7); c.closePath(); c.fill(); c.restore();
    // grass along both edges
    Brush.grass(c, xa - 20, xb + 20, x => (wet(x) ? 9999 : Y(x) + BACK + wob(x) + 4), 15, S.grass, 4 + Math.round(xa / 512)); Brush.grass(c, xa - 20, xb + 20, x => Y(x) + FRONT + wob(x + 90) + 5, 13, S.grass, 9 + Math.round(xa / 512));
    if (S !== SKINS.mud && S !== SKINS.night) Brush.flowers(c, xa, xb, x => Y(x) + BACK + 3, S === SKINS.gold ? ['#ffcf5a', '#ff9a5a', '#fff0c8'] : ['#ffffff', '#ffd447', '#ff9fb8', '#b8a2ff'], 6 + Math.round(xa / 512), 70, 1.15);
  }
  // a pond or the stream, live: its surface lies in the path from edge to edge
  function drawWaterZone(z, t) {
    const V = Cam.view(), a = Math.max(z.x0, V.x - 30), b = Math.min(z.x1, V.x + V.w + 30); if (b <= a) return;
    const tt = reduceMotion ? 0 : t, st8 = z.kind === 'stream', end = x => Math.min(1, (x - z.x0) / 46, st8 ? 1 : (z.x1 - x) / 46), e = x => Math.sqrt(Math.max(0, end(x))), lip = k => x => (k < 0 ? BACK + 4 : FRONT - 6) * e(x) + 2;
    const edge = (d, rev) => { const n = Math.ceil((b - a) / 5); for (let i = 0; i <= n; i++) { const x = a + (b - a) * (rev ? n - i : i) / n; ctx.lineTo(x, Y(x) + d(x)); } };
    ctx.save(); ctx.fillStyle = 'rgba(40,24,34,0.55)'; ctx.beginPath(); edge(x => lip(-1)(x) - 4); edge(x => lip(1)(x) + 3, true); ctx.closePath(); ctx.fill();
    const y0 = Y((a + b) / 2), g = ctx.createLinearGradient(0, y0 - 44, 0, y0 + 46); g.addColorStop(0, '#a9dcea'); g.addColorStop(0.4, '#58aed4'); g.addColorStop(1, '#22668f'); ctx.fillStyle = g; ctx.beginPath(); edge(lip(-1)); edge(lip(1), true); ctx.closePath(); ctx.fill(); ctx.clip();
    const sp = st8 ? 210 : 16; for (let k = Math.floor((a - tt * sp) / 74) - 1; k * 74 + tt * sp < b + 74; k++) { const h = K.hash(k * 1.7 + 3), x = k * 74 + tt * sp + h * 40, y = Y(x) - 34 + h * 70, l = st8 ? 34 + h * 46 : 20 + h * 22; ctx.fillStyle = 'rgba(240,253,255,' + (0.28 + h * 0.4) + ')'; ctx.beginPath(); ctx.ellipse(x, y, l, 1.9, Math.atan(slope(x)), 0, 6.3); ctx.fill(); }
    ctx.strokeStyle = 'rgba(240,253,255,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); edge(x => lip(1)(x) - 1.5 + Math.sin(x * 0.07 + tt * 3) * 1.4); ctx.stroke(); ctx.lineWidth = 2; ctx.beginPath(); edge(x => lip(-1)(x) + 1 + Math.sin(x * 0.06 - tt * 2) * 1.2); ctx.stroke(); ctx.restore();
    if (st8 && z.x1 < V.x + V.w + 80 && z.x1 > V.x - 340) { // over the edge: it tumbles down the bank in steps of foam
      const x0 = z.x1 - 6, L = 250, wd = u => 1 - u * 0.45, side = (d, rev) => { for (let i = 0; i <= 16; i++) { const u = (rev ? 16 - i : i) / 16, x = x0 + u * L; ctx.lineTo(x, Y(x) + d * wd(u) + Math.sin(u * 13 + d) * 3); } };
      ctx.save(); const w = ctx.createLinearGradient(x0, 0, x0 + L, 0); w.addColorStop(0, '#5fb4d8'); w.addColorStop(0.7, '#a6dcee'); w.addColorStop(1, 'rgba(225,246,252,0)'); ctx.fillStyle = w; ctx.beginPath(); side(BACK + 4); side(FRONT - 6, true); ctx.closePath(); ctx.fill(); ctx.clip();
      for (let i = 0; i < 46; i++) { const u = (tt * (0.9 + K.hash(i) * 0.5) + K.hash(i + 30)) % 1, x = x0 + u * L, y = Y(x) + (K.hash(i + 60) * 84 - 42) * wd(u), sl = Math.atan(slope(x)); ctx.fillStyle = 'rgba(255,255,255,' + 0.75 * (1 - u * 0.6) + ')'; ctx.beginPath(); ctx.ellipse(x, y, 15 + K.hash(i + 9) * 16, 1.8, sl, 0, 6.3); ctx.fill(); } ctx.restore();
      for (let i = 0; i < 12; i++) { const u = (tt * 0.8 + i / 12) % 1, x = z.x1 + (i % 3 === 0 ? 4 : L * 0.62 + (i % 4) * 26), y = Y(x) + (K.hash(i + 4) * 70 - 35); ctx.globalAlpha = 0.55 * (1 - u); ctx.drawImage(softPuff('rgba(240,252,255,0.9)'), x - 20 - u * 12, y - 16 - u * 36, 36 + u * 32, 36 + u * 32); } ctx.globalAlpha = 1;
    }
  }

  /* ---------- the painted things ---------- */
  const ART = {
    pebble(c, _t, s) { c.fillStyle = 'rgba(30,14,30,0.35)'; c.beginPath(); c.ellipse(0, 2, 29, 6, 0, 0, 6.3); c.fill(); GDN.boulder(c, 0, 0, 50, 33, { mid: ['#a8a098', '#b09c86', '#98939c'][s % 3], moss: null }, s + 3); },
    rock(c, _t, s) { c.fillStyle = 'rgba(30,14,30,0.4)'; c.beginPath(); c.ellipse(0, 3, 43, 8, 0, 0, 6.3); c.fill(); GDN.boulder(c, 0, 0, 76, 62, { mid: '#8a8290', moss: '#7fae4a' }, s + 9); },
    ramp(c) { c.fillStyle = 'rgba(30,14,30,0.35)'; c.beginPath(); c.moveTo(-40, 4); c.lineTo(42, 5); c.lineTo(40, -2); c.closePath(); c.fill(); for (const [x, y] of [[26, -20], [6, -11]]) Brush.beam(c, x, 4, x + 1, y, 6, '#6b4630', 2); for (let i = 0; i < 4; i++) Brush.beam(c, -42, 6 - i * 4.4, 38, -18 - i * 4.4, 6.4, ['#8a5f3c', '#a5764a', '#94683f', '#b98a56'][i], i + 4); c.fillStyle = '#ffd447'; for (let i = 0; i < 3; i++) { c.save(); c.translate(-20 + i * 17, -5.4 - i * 5.1); c.rotate(-0.3); c.beginPath(); c.moveTo(-5, -6); c.lineTo(3, 0); c.lineTo(-5, 6); c.lineTo(-1, 0); c.closePath(); c.fill(); c.restore(); } Brush.leaf(c, 34, -24, 17, -0.5, '#7cc05a'); },
    shroom(c) { GDN.shroom(c, 0, 4, 66, { cap: '#e8527a', w: 0.58 }, 3); },
    leaf(c) { c.fillStyle = 'rgba(30,14,30,0.28)'; c.beginPath(); c.ellipse(2, 2, 38, 8, 0, 0, 6.3); c.fill(); for (const [a, l, col] of [[-2.9, 34, '#6fae3a'], [-0.25, 36, '#7cbf42'], [-2.45, 34, '#8fce4c'], [-0.7, 35, '#9bd858'], [-1.55, 30, '#b4e670']]) { c.save(); c.translate(0, 0); c.rotate(a); const g = c.createLinearGradient(0, 0, l, 0); g.addColorStop(0, '#e9f6b8'); g.addColorStop(1, col); c.fillStyle = g; c.strokeStyle = Brush.dark(col, 0.35); c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 0); for (let i = 1; i <= 6; i++) c.quadraticCurveTo(l * (i - 0.5) / 6, -7 - (i & 1) * 5, l * i / 6, -6.5 * (1 - i / 6.2) - 2); for (let i = 5; i >= 0; i--) c.quadraticCurveTo(l * (i + 0.5) / 6, 7 + (i & 1) * 5, l * i / 6, 6.5 * (1 - i / 6.2) + 1); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = 'rgba(245,255,220,0.8)'; c.beginPath(); c.moveTo(1, 0); c.lineTo(l * 0.9, 0); c.stroke(); c.restore(); } },
    dew(c) { const g = c.createRadialGradient(-2.6, -3.4, 0.5, 0, 0, 9.5); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#c4f2ff'); g.addColorStop(0.8, '#58b8ea'); g.addColorStop(1, '#2a7fc0'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -12.5); c.quadraticCurveTo(8.6, -2, 8.6, 2.4); c.arc(0, 2.4, 8.6, 0, Math.PI); c.quadraticCurveTo(-8.6, -2, 0, -12.5); c.fill(); c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.ellipse(-3.2, 0, 1.8, 3.2, 0.4, 0, 6.3); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 1.3; c.beginPath(); c.arc(0.4, 2.6, 5.8, 0.3, 1.5); c.stroke(); },
    shell(c, col, dark) { // a shell seen from the side, radius 25, its coil in three tones
      const r = 25, g = c.createRadialGradient(8, -11, 2, 0, 0, r * 1.05); g.addColorStop(0, Brush.lite(col, 0.55)); g.addColorStop(0.4, col); g.addColorStop(1, Brush.dark(col, 0.45)); c.fillStyle = dark; circleOn(c, 0, 0, r + 1.8); c.fill(); c.fillStyle = g; circleOn(c, 0, 0, r); c.fill(); c.save(); circleOn(c, 0, 0, r); c.clip();
      const sp = a => { const q = r * 1.02 * Math.exp(-a * 0.205); return [Math.cos(a - 0.7) * q + 2 * (1 - Math.exp(-a * 0.3)), Math.sin(a - 0.7) * q + 2 * (1 - Math.exp(-a * 0.3))]; }; c.lineCap = 'round';
      for (const [w, cc, o] of [[7, Brush.a(Brush.dark(col, 0.55), 0.5), 1.4], [3.2, Brush.a(Brush.lite(col, 0.62), 0.95), 0]]) { c.lineWidth = w; c.strokeStyle = cc; c.beginPath(); for (let a = 0.2; a < 14; a += 0.14) { const [x, y] = sp(a); c.lineTo(x + o * 0.4, y + o); } c.stroke(); }
      c.strokeStyle = Brush.a(Brush.dark(col, 0.6), 0.3); c.lineWidth = 1.3; for (let i = 0; i < 26; i++) { const a = i * 0.36 + 0.3, [x, y] = sp(a), [x1, y1] = sp(a + 6.283); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + x1) / 2 + 2, (y + y1) / 2 - 1.5, x1, y1); c.stroke(); } c.restore(); c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(7, -15.5, 7.4, 3, 0.45, 0, 6.3); c.fill();
    },
    boat(c) { c.save(); c.scale(1.12, 1); c.fillStyle = 'rgba(16,50,80,0.4)'; c.beginPath(); c.ellipse(0, 9, 52, 8, 0, 0, 6.3); c.fill(); const g = c.createLinearGradient(0, -8, 0, 12); g.addColorStop(0, '#c4e86a'); g.addColorStop(0.5, '#7fbf3e'); g.addColorStop(1, '#3f7f34'); c.fillStyle = g; c.strokeStyle = '#2f6430'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-54, -7); c.quadraticCurveTo(-30, 14, 6, 13); c.quadraticCurveTo(46, 11, 62, -14); c.quadraticCurveTo(30, 0, 0, 0); c.quadraticCurveTo(-34, 1, -54, -7); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = 'rgba(240,255,200,0.75)'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-50, -5); c.quadraticCurveTo(-14, 9, 8, 7); c.quadraticCurveTo(40, 4, 60, -12); c.stroke(); c.lineWidth = 0.9; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-34 + i * 12, 5 + Math.sin(i / 6 * 3.14) * 3); c.lineTo(-30 + i * 13, 12 - Math.abs(i - 3) * 1.4); c.stroke(); } c.restore(); },
    spider(c) { c.strokeStyle = '#241c34'; c.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { c.lineWidth = 2.6; c.beginPath(); c.moveTo(s * 7, -4 + i * 3); c.quadraticCurveTo(s * (20 + i * 2), -20 + i * 9, s * (22 + i * 1.5), -2 + i * 9); c.stroke(); } let g = c.createRadialGradient(4, -9, 1, 0, -4, 17); g.addColorStop(0, '#8f7fc0'); g.addColorStop(0.6, '#4f4380'); g.addColorStop(1, '#241c40'); c.fillStyle = g; circleOn(c, 0, -5, 15); c.fill(); c.strokeStyle = '#e8c04a'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-7, -14); c.lineTo(0, -8); c.lineTo(7, -14); c.moveTo(-7, -7); c.lineTo(0, -1); c.lineTo(7, -7); c.stroke(); g = c.createRadialGradient(2, 9, 1, 0, 11, 11); g.addColorStop(0, '#6f62a0'); g.addColorStop(1, '#2c2350'); c.fillStyle = g; circleOn(c, 0, 11, 10); c.fill(); for (const [x, y, r] of [[-4.4, 10, 4], [4.4, 10, 4], [-7.4, 5.6, 1.8], [7.4, 5.6, 1.8]]) { c.fillStyle = '#ffffff'; circleOn(c, x, y, r); c.fill(); c.fillStyle = '#241c34'; circleOn(c, x * 0.9, y + 1, r * 0.55); c.fill(); } c.fillStyle = '#ffffff'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 2, 17); c.lineTo(s * 4.6, 17); c.lineTo(s * 3, 21.6); c.closePath(); c.fill(); } },
    bug(c) { let g = c.createRadialGradient(8, -20, 2, 0, -10, 25); g.addColorStop(0, '#ff9a80'); g.addColorStop(0.45, '#e0382c'); g.addColorStop(1, '#8f1a28'); c.fillStyle = '#1c1626'; c.beginPath(); c.ellipse(19, -10, 10, 9.4, 0, 0, 6.3); c.fill(); c.fillStyle = '#7a1522'; c.beginPath(); c.moveTo(-23, -3); c.bezierCurveTo(-24, -31, 21, -33, 21, -3); c.closePath(); c.fill(); c.fillStyle = g; c.beginPath(); c.moveTo(-21.6, -4); c.bezierCurveTo(-22, -29, 19, -31, 19.6, -4); c.closePath(); c.fill(); c.strokeStyle = '#1c1626'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-1, -24.4); c.quadraticCurveTo(-4, -14, -3, -4); c.stroke(); c.fillStyle = '#1c1626'; for (const [x, y, r] of [[-13, -15, 4], [-10, -7, 2.8], [7, -18, 3.8], [12, -9, 3], [3, -9, 2.4]]) { circleOn(c, x, y, r); c.fill(); } c.fillStyle = 'rgba(255,255,255,0.65)'; c.beginPath(); c.ellipse(7, -23.4, 6, 2, 0.24, 0, 6.3); c.fill(); for (const [x, y] of [[20, -13], [26, -12]]) { c.fillStyle = '#fff'; circleOn(c, x, y, 3.6); c.fill(); c.fillStyle = '#1c1626'; circleOn(c, x + 1, y, 1.8); c.fill(); } c.strokeStyle = '#1c1626'; c.lineWidth = 1.7; for (const s of [0, 1]) { c.beginPath(); c.moveTo(20 + s * 5, -18); c.quadraticCurveTo(21 + s * 8, -26, 27 + s * 8, -27); c.stroke(); circleOn(c, 27 + s * 8, -27, 2); c.fill(); } },
    drop(c) { const g = c.createRadialGradient(-8, 0, 2, 0, 8, 34); g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, '#cfeefc'); g.addColorStop(0.85, '#6fb4da'); g.addColorStop(1, '#3f84b4'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -46); c.bezierCurveTo(10, -22, 24, -8, 24, 10); c.arc(0, 10, 24, 0, Math.PI); c.bezierCurveTo(-24, -8, -10, -22, 0, -46); c.fill(); c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.ellipse(-9, 4, 4, 9, 0.35, 0, 6.3); c.fill(); },
  };
  K.snailArt = ART;   // (the level's card in the menu paints with it too)
  const spr = (k, w, h, ox, oy, fn) => artSprite('snr' + k, w, h, ox, oy, fn, 1.3);
  const S = {
    pebble: s => spr('peb' + s, 74, 48, 37, 40, c => ART.pebble(c, 0, s)), rock: s => spr('rock' + s, 104, 92, 52, 80, c => ART.rock(c, 0, s)), ramp: () => spr('ramp', 100, 54, 48, 44, ART.ramp), shroom: () => spr('shroom', 92, 82, 46, 72, ART.shroom), leaf: () => spr('leaf', 84, 48, 42, 36, ART.leaf), dew: () => spr('dew', 24, 28, 12, 15, ART.dew),
    shell: (id, gold) => { const col = gold ? '#ffc53d' : id ? '#5a94ff' : '#ff8248'; return spr('shell' + id + gold, 58, 58, 29, 29, c => ART.shell(c, col, gold ? '#8f5f10' : PDARK[id])); }, boat: () => spr('boat', 148, 46, 68, 22, ART.boat), spider: () => spr('spider', 62, 60, 31, 28, ART.spider), bug: () => spr('bug', 74, 44, 28, 36, ART.bug), drop: () => spr('drop', 56, 88, 28, 50, ART.drop), boot: () => artSprite('snrboot', 380, 560, 150, 540, c => GDN.boot(c, 0, 0, 520, '#3f8f5a'), 1), bee: () => spr('bee', 84, 60, 42, 32, bee),
  };
  function bee(c) { c.fillStyle = 'rgba(30,20,20,0.9)'; let g = c.createRadialGradient(4, -8, 2, 0, 0, 30); g.addColorStop(0, '#ffe68a'); g.addColorStop(0.7, '#f5b52e'); g.addColorStop(1, '#a8701a'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 30, 21, 0, 0, 6.3); c.fill(); c.save(); c.clip(); c.fillStyle = '#33263a'; for (const x of [-19, -3, 13]) { c.beginPath(); c.ellipse(x - 4, 0, 5.4, 26, 0.1, 0, 6.3); c.fill(); } c.strokeStyle = 'rgba(255,240,190,0.5)'; c.lineWidth = 1.2; const R = Brush.rng(6); for (let i = 0; i < 90; i++) { const x = R(-30, 30), y = R(-21, 21); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3, y - 3); c.stroke(); } c.restore(); c.fillStyle = '#33263a'; circleOn(c, 28, 2, 11); c.fill(); for (const [x, y] of [[27, -1], [34, 0]]) { c.fillStyle = '#fff'; circleOn(c, x, y, 4); c.fill(); c.fillStyle = '#241c34'; circleOn(c, x + 1, y + 0.4, 2); c.fill(); } c.strokeStyle = '#33263a'; c.lineWidth = 2; for (const s of [0, 1]) { c.beginPath(); c.moveTo(28 + s * 4, -7); c.quadraticCurveTo(30 + s * 5, -17, 36 + s * 4, -18); c.stroke(); } }

  /* ---------- the race, drawn ---------- */
  // plants close to the lens that rush past below the paths
  function lens(st) {
    const V = Cam.view(), mid = V.x + V.w / 2, S0 = SKINS[st.c.R.skin]; for (let i = Math.floor((mid - V.w) / 430); i * 430 < mid + V.w; i++) { const h = K.hash(i * 3.1 + st.k), X = i * 430 + h * 260, x = mid + (X - mid) * 1.3; if (x < V.x - 120 || x > V.x + V.w + 120) continue; const n = Math.floor(h * 97) % 3; blitSprite(artSprite('snrlens' + st.k + n, 220, 190, 110, 170, c => { c.filter = 'blur(3px)'; const Q = Brush.rng(n + 3); for (let k = 0; k < 6; k++) GDN.blade(c, (k - 2.5) * 20, 20, Q(80, 160), (k - 2.5) * 22, 15, Brush.dark(S0.grass[k % 2], 0.35), k + n); if (n === 1) GDN.head(c, -10, -96, 34, '#ffffff', '#f5b52e', { seed: 5 }); c.filter = 'none'; }, 0.8), x, Y(X) + FRONT + 96 + h * 40); }
  }
  function drawWorld(st) {
    const V = Cam.view(), t = st.t, c = st.c;
    for (let n = Math.floor(V.x / PW2); n * PW2 < V.x + V.w; n++) { const q = piece(st, n); ctx.drawImage(q.cv, q.x0, q.top, q.w, q.h); }
    for (const z of c.zones) drawWaterZone(z, t);
    line(st, SR.startX + 50, false); line(st, c.len, true);
    // slime on the paths
    for (const P of st.pl) for (const q of P.slime) { const age = st.t - q.t; if (age > 5 || q.x1 < V.x || q.x0 > V.x + V.w) continue; const a = Math.max(q.x0, V.x - 20, q.x1 - 900), b = Math.min(q.x1, V.x + V.w + 20); if (b <= a) continue; ctx.lineCap = 'round'; for (const [w, col] of [[11, 'rgba(214,255,236,' + 0.2 * (1 - age / 5) + ')'], [3, 'rgba(255,255,255,' + 0.5 * (1 - age / 5) + ')']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let x = a; x < b; x += 18) ctx.lineTo(x, Y(x) + rowY(q.row) - (w < 5 ? 1.5 : 0)); ctx.lineTo(b, Y(b) + rowY(q.row)); ctx.stroke(); } }
    // from the far path to the near one, so nearer things stand in front
    const see = c.items.filter(q => q.x > V.x - 80 && q.x < V.x + V.w + 80);
    for (const d of st.drops) { const y = Y(d.x) + rowY(d.row), u = 1 - d.t / 1.05; ctx.fillStyle = 'rgba(20,40,70,' + 0.34 * u + ')'; ctx.beginPath(); ctx.ellipse(d.x, y, 12 + 26 * u, 4 + 7 * u, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = 'rgba(214,244,255,' + (0.5 + 0.5 * u) + ')'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.ellipse(d.x, y, 46 - 8 * u, 13 - 2 * u, 0, 0, 6.3); ctx.stroke(); }
    for (const b of st.boots) if (b.t >= 0 && b.t < 1.7) { const u = b.t / 1.7, y = Y(b.x); ctx.fillStyle = 'rgba(30,8,30,' + (0.12 + 0.42 * u) + ')'; ctx.beginPath(); ctx.ellipse(b.x + 20, y + 4, 100 + 40 * u, 34 + 12 * u, Math.atan(slope(b.x)), 0, 6.3); ctx.fill(); ctx.strokeStyle = 'rgba(255,90,60,' + (0.45 + 0.45 * Math.sin(b.t * 16)) + ')'; ctx.lineWidth = 4; ctx.setLineDash([16, 10]); ctx.beginPath(); ctx.ellipse(b.x + 20, y + 4, 142, 47, Math.atan(slope(b.x)), 0, 6.3); ctx.stroke(); ctx.setLineDash([]); }
    for (let r = 0; r < 3; r++) {
      for (const q of see) if (q.kind !== 'bug' && q.row === r) thing(st, q, t);
      for (const q of see) if (q.kind === 'bug' && Math.round(clamp(bugRow(q, t), 0, 2)) === r) { const y = Y(q.x) + rowY(bugRow(q, t)), dz = q.dizzy !== undefined && t - q.dizzy < 1.2, f = Math.cos(t * 1.5 + q.ph) > 0 ? 1 : -1; ctx.save(); ctx.translate(q.x, y); ctx.fillStyle = 'rgba(30,14,30,0.3)'; ctx.beginPath(); ctx.ellipse(0, 1, 25, 5, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = '#1c1626'; ctx.lineWidth = 2.6; for (let k = 0; k < 3; k++) { const sw = Math.sin(t * 15 + k * 2) * 3.4; ctx.beginPath(); ctx.moveTo(-10 + k * 10, -6); ctx.lineTo(-11 + k * 10 + sw, 1.5); ctx.stroke(); } ctx.rotate(dz ? Math.sin(t * 18) * 0.12 : 0); ctx.transform(1, 0, f * 0.1, 1, 0, 0); blitSprite(S.bug(), 0, 0); if (dz) for (let k = 0; k < 3; k++) { ctx.fillStyle = C.gold; flagStarPath(Math.cos(t * 7 + k * 2.1) * 18 + 8, -36 + Math.sin(t * 7 + k * 2.1) * 4, 4); ctx.fill(); } ctx.restore(); }
      for (const P of st.pl) if (Math.round(P.ry) === r) drawSnail(st, P, t);
    }
    for (const b of st.boots) if (b.t > 0.9 && b.t < 3.2) { const u = b.t < 1.7 ? Math.pow(clamp((1.7 - b.t) / 0.8, 0, 1), 0.6) : b.t < 2.4 ? 0 : (b.t - 2.4) / 0.8; ctx.save(); ctx.translate(b.x - 20, Y(b.x) + 36 - u * u * 900 - u * 60); ctx.rotate(-0.1 * u); blitSprite(S.boot(), 0, 0); ctx.restore(); }
    for (const d of st.drops) { const u = d.t / 1.05; blitSprite(S.drop(), d.x, Y(d.x) + rowY(d.row) - 20 - u * 760); }
  }
  function thing(st, q, t) {
    const y = Y(q.x) + rowY(q.row), a = Math.atan(slope(q.x));
    if (q.kind === 'dew') { if (st.pl[0].hit[q.i] && st.pl[1].hit[q.i]) return; const one = st.pl[0].hit[q.i] || st.pl[1].hit[q.i], bob = reduceMotion ? 0 : Math.sin(t * 3 + q.x * 0.04) * 2.4; ctx.globalAlpha = one ? 0.45 : 1; if (!one) { ctx.globalAlpha = 0.35; ctx.drawImage(softPuff('#c8f2ff'), q.x - 17, y - 31 - q.up + bob, 34, 34); ctx.globalAlpha = 1; } blitSprite(S.dew(), q.x, y - 14 - q.up + bob); ctx.globalAlpha = 1; return; }
    if (q.kind === 'pebble') { if (!q.gone) { ctx.save(); ctx.translate(q.x, y); ctx.rotate(a); blitSprite(S.pebble(q.i % 3), 0, 0); ctx.restore(); } }
    else if (q.kind === 'rock') { ctx.save(); ctx.translate(q.x, y + 2); ctx.rotate(a * 0.6); blitSprite(S.rock(q.i % 2), 0, 0); ctx.restore(); if (zoneAt(st.c, q.x)) { ctx.strokeStyle = 'rgba(245,254,255,0.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(q.x, y + 3, 42 + Math.sin(t * 6) * 2, 8, a, 0.2, 3.3); ctx.stroke(); } }
    else if (q.kind === 'ramp') { ctx.save(); ctx.translate(q.x, y + 3); ctx.rotate(a); blitSprite(S.ramp(), 0, 0); ctx.restore(); }
    else if (q.kind === 'shroom') { const e = q.sq === undefined ? 0 : Math.max(0, 1 - (t - q.sq) * 1.6), k = 1 - 0.36 * e * Math.cos((t - (q.sq || 0)) * 22); ctx.save(); ctx.translate(q.x, y + 2); ctx.fillStyle = 'rgba(30,14,30,0.3)'; ctx.beginPath(); ctx.ellipse(0, 2, 26, 6, 0, 0, 6.3); ctx.fill(); ctx.scale(2 - k, k); blitSprite(S.shroom(), 0, 0); ctx.restore(); }
    else if (q.kind === 'leaf') { const n = q.bit || 0; ctx.save(); ctx.translate(q.x, y + 2); ctx.scale(1 - n * 0.24, 1 - n * 0.24); blitSprite(S.leaf(), 0, 0); ctx.restore(); }
    else if (q.kind === 'spider') { const u = spiderUp(q, t), yy = y - 20 - u * 128 + Math.sin(t * 2 + q.ph) * 2; ctx.fillStyle = 'rgba(20,10,40,' + (0.4 - 0.2 * u) + ')'; ctx.beginPath(); ctx.ellipse(q.x, y + 1, 24 - 8 * u, 5.5 - 2 * u, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = 'rgba(235,240,255,0.75)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(q.x, yy - 18); ctx.lineTo(q.x + 3, yy - 700); ctx.stroke(); ctx.save(); ctx.translate(q.x, yy); ctx.rotate(Math.sin(t * 2.4 + q.ph) * 0.12); blitSprite(S.spider(), 0, 0); ctx.restore(); }
  }
  // start and finish: a chequered strip over the paths; the finish has an arch, bunting and a crowd
  function line(st, x, fin) {
    if (!Cam.see(x, Y(x), 420)) return; const y = Y(x), t = G.clock;
    for (let i = 0; i < 9; i++) for (let k = 0; k < 2; k++) { ctx.fillStyle = (i + k) & 1 ? '#26222e' : '#fff8ea'; const yy = y + BACK + 6 + i * 9.6; ctx.beginPath(); ctx.moveTo(x + k * 10 + i * 0.8, yy); ctx.lineTo(x + k * 10 + 10 + i * 0.8, yy); ctx.lineTo(x + k * 10 + 10.8 + i * 0.8, yy + 9.8); ctx.lineTo(x + k * 10 + 0.8 + i * 0.8, yy + 9.8); ctx.fill(); }
    if (!fin) return;
    const post = (px, py, h, s) => blitSprite(artSprite('snrpost' + s, 130, h + 90, 65, h + 60, c => GDN.sunflower(c, 0, 0, h, { col: s ? '#ff9fc0' : '#ffbf2e' }, s + 3), 1.2), px, py);
    post(x - 6, y + BACK + 8, 210, 0);
    // the crowd on a twig along the back edge
    for (let i = 0; i < 9; i++) { const cx = x - 200 + i * 48 + (i > 3 ? 36 : 0), cy = y + BACK - 2 + (Y(cx) - y), hop = Math.max(0, Math.sin(t * (st.party ? 11 : 5) + i * 1.9)) * (st.party ? 14 : 5), k = i % 3; ctx.save(); ctx.translate(cx, cy - hop); if (k === 0) { ctx.scale(0.62, 0.62); blitSprite(S.bug(), 0, 0); } else { const col = k === 1 ? '#8a5a3a' : '#5f9a4a'; ctx.fillStyle = Brush.dark(col, 0.4); ctx.beginPath(); ctx.ellipse(0, -11, 9.6, 12.6, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0.8, -11.6, 8.4, 11.4, 0, 0, 6.3); ctx.fill(); for (const s of [-1, 1]) { ctx.fillStyle = '#fff'; circle(s * 3.6, -15, 3); ctx.fill(); ctx.fillStyle = '#241c34'; circle(s * 3.6 - 0.8, -14.6, 1.5); ctx.fill(); ctx.strokeStyle = '#241c34'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(s * 3, -22); ctx.quadraticCurveTo(s * 5, -29, s * 9, -29); ctx.stroke(); } } ctx.strokeStyle = '#6b4a36'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(9, -8); ctx.lineTo(14, -30); ctx.stroke(); ctx.fillStyle = i & 1 ? C.bo : C.pip; ctx.beginPath(); ctx.moveTo(14, -31); ctx.lineTo(29 + Math.sin(t * 8 + i) * 2, -25); ctx.lineTo(13, -20); ctx.fill(); ctx.restore(); }
  }
  function finishFront(st) { // the arch's near post, bunting and board hang over the racers
    const x = st.c.len; if (!Cam.see(x, Y(x), 420)) return; const y = Y(x), t = G.clock, x0 = x - 6, x1 = x + 34, y0 = y + BACK - 180, y1 = y + FRONT - 176;
    blitSprite(artSprite('snrpost1', 130, 320, 65, 290, c => GDN.sunflower(c, 0, 0, 230, { col: '#ff9fc0' }, 4), 1.2), x + 34, y + FRONT + 4);
    ctx.strokeStyle = '#6b4a36'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x + 14, y0 + 70, x1, y1); ctx.stroke();
    ctx.save(); ctx.translate(x + 14, y - 128); ctx.rotate(Math.sin(t * 1.3) * 0.03); ctx.fillStyle = '#5b3a24'; rr(-62, -19, 124, 38, 8); ctx.fill(); ctx.fillStyle = '#b5793f'; rr(-59, -16, 118, 32, 6); ctx.fill(); ctx.fillStyle = 'rgba(255,235,190,0.35)'; ctx.fillRect(-55, -14, 110, 3); text('FINISH', 0, 1.5, 21, '#fff3d6', 'center'); ctx.restore();
  }
  function drawSnail(st, P, t) {
    const id = P.id, hid = P.hide > 0, sl = P.air ? clamp(P.vy / Math.max(260, P.v * 1.6), -0.7, 0.7) : Math.atan(slope(P.x)), x = P.x, y = P.y + rowY(P.ry), gy = Y(P.x) + rowY(P.ry), k = 0.95 + P.ry * 0.05;
    P.sl = P.sl === undefined ? sl : P.sl + (sl - P.sl) * 0.25; P.squash = Math.max(0, (P.squash || 0) - 0.07);
    const h = clamp((gy - y) / 160, 0, 1); ctx.fillStyle = 'rgba(30,14,40,' + (0.34 - 0.2 * h) + ')'; ctx.beginPath(); ctx.ellipse(x, gy + 1, (P.rolling || hid ? 27 : 40) * (1 - h * 0.4), 6.4 * (1 - h * 0.4), Math.atan(slope(x)), 0, 6.3); if (!P.taxi) ctx.fill();
    ctx.save(); ctx.translate(x + (P.wob > 0 ? Math.sin(t * 50) * 2.6 : 0), y); ctx.rotate(P.taxi ? 0 : P.sl); ctx.scale(k * (1 + P.squash * 0.1), k * (1 - P.squash * 0.14) * (1 - P.flat * 0.66));
    if (P.boat) { const b = Math.sin(t * 5 + id) * 1.6; ctx.translate(0, b); ctx.rotate(Math.sin(t * 3.4 + id * 2) * 0.05 - (P.boat.hurt > 0 ? Math.sin(t * 30) * 0.12 * P.boat.hurt : 0)); blitSprite(S.boat(), 0, 0); ctx.translate(0, -1); }
    const crawl = reduceMotion ? 0 : Math.sin(x * 0.085), pop = P.tapT < 0.13 ? 1 - P.tapT / 0.13 : 0, body = P.gold ? '#f6e9a8' : id ? '#c9d7e6' : '#f0dcae', dk = P.gold ? '#a88a3a' : id ? '#6f86a8' : '#a8845a';
    if (P.rolling) { ctx.lineCap = 'round'; for (let i = 0; i < 5; i++) { ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 - i * 0.08) * Math.min(1, P.v / 420) + ')'; ctx.lineWidth = 3 - i * 0.4; const yy = -8 - i * 10, l = P.v * (0.1 + K.hash(i + Math.floor(t * 14)) * 0.09); ctx.beginPath(); ctx.moveTo(-26 - i, yy); ctx.lineTo(-30 - l, yy); ctx.stroke(); } }
    if (!hid) {
      // the foot: a long rippling sole, the neck, a face
      const st2 = 1 + pop * 0.1 - crawl * 0.035, nv = P.nerve, nx = 34 * st2, ny = -27 + nv * 6 - pop * 2; const g = ctx.createLinearGradient(0, -34, 0, 2); g.addColorStop(0, Brush.lite(body, 0.35)); g.addColorStop(0.55, body); g.addColorStop(1, dk);
      ctx.fillStyle = g; ctx.strokeStyle = dk; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-43 * st2, 0); ctx.quadraticCurveTo(-26, -10 - crawl * 2, -8, -14); ctx.lineTo(16, -14); ctx.bezierCurveTo(25, -15, 20, ny - 4, nx - 7, ny - 8); ctx.bezierCurveTo(nx + 6, ny - 13, nx + 16, ny - 4, nx + 12, ny + 7); ctx.bezierCurveTo(nx + 9, ny + 16, 40 * st2, -6, 40 * st2, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = Brush.a(dk, 0.5); for (let i = 0; i < 8; i++) { const fx = -36 + i * 10 + ((x * 0.35) % 10); ctx.beginPath(); ctx.ellipse(fx * st2, -1.6, 3.4, 1.9, 0, 0, 6.3); ctx.fill(); } ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(nx + 1, ny - 7, 6, 2.2, 0.2, 0, 6.3); ctx.fill();
      // mouth and cheek
      ctx.strokeStyle = Brush.dark(dk, 0.4); ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.beginPath(); if (P.munch > 0) { ctx.ellipse(nx + 9, ny + 4, 3, 2 + Math.abs(Math.sin(t * 20)) * 2.4, 0, 0, 6.3); } else if (nv > 0.35 || P.air) ctx.ellipse(nx + 9, ny + 4, 2.4, 3, 0, 0, 6.3); else { ctx.moveTo(nx + 3, ny + 3); ctx.quadraticCurveTo(nx + 8, ny + 7.4, nx + 12, ny + 2); } ctx.stroke(); ctx.fillStyle = 'rgba(255,130,130,0.45)'; ctx.beginPath(); ctx.ellipse(nx + 2, ny + 2, 3, 2, 0, 0, 6.3); ctx.fill();
      // eyes on stalks: they stretch with speed, shake and shrink with nerves
      for (const s of [0, 1]) { const sh = nv > 0.3 ? Math.sin(t * 42 + s * 2) * 2.4 * nv : 0, ex = nx + 1 + s * 9 - P.v * 0.018 + sh, ey = ny - 25 + nv * 11 + Math.sin(t * 4 + s) * 1.4 - pop * 3; ctx.strokeStyle = dk; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(nx - 1 + s * 5, ny - 6); ctx.quadraticCurveTo(nx + s * 7, ny - 14, ex, ey); ctx.stroke(); ctx.strokeStyle = body; ctx.lineWidth = 2.8; ctx.stroke(); ctx.fillStyle = dk; circle(ex, ey, 6.9); ctx.fill(); ctx.fillStyle = '#ffffff'; circle(ex, ey, 5.8); ctx.fill(); const pr = nv > 0.5 ? 1.7 : 3; ctx.fillStyle = '#241c34'; circle(ex + 1.8, ey + (P.air ? (P.vy > 0 ? 1.6 : -1.6) : 0.2), pr); ctx.fill(); ctx.fillStyle = '#fff'; circle(ex + 1, ey - 1.2, 1); ctx.fill(); if (P.v > 170 && nv < 0.3 || P.boat) { ctx.fillStyle = body; ctx.beginPath(); ctx.arc(ex, ey, 6.2, Math.PI + 0.25, -0.12); ctx.fill(); } }
      if (nv > 0.35) for (let i = 0; i < 2; i++) { const u = (t * 2.4 + i * 0.5) % 1; ctx.fillStyle = 'rgba(170,232,255,' + (1 - u) + ')'; ctx.beginPath(); ctx.ellipse(nx - 6 - u * 12, ny - 12 - u * 12, 2.2, 3.4, 0.6, 0, 6.3); ctx.fill(); }
    } else if (!P.rolling) { ctx.fillStyle = dk; ctx.beginPath(); ctx.ellipse(2, -2.4, 24, 4.6, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(2, -3.4, 22, 3.6, 0, 0, 6.3); ctx.fill(); }
    // the shell
    const sy = hid ? -25 : -34 - crawl * 1.2, sx = hid ? 0 : -9;
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(P.rolling || (hid && P.v > 5) ? P.spin : hid ? Math.sin(t * 9) * 0.07 * Math.min(1, P.hide * 2) : -0.1 + crawl * 0.03); blitSprite(S.shell(id, P.gold), 0, 0); ctx.restore();
    if (P.leaf > 0) { ctx.globalAlpha = 0.5 + 0.2 * Math.sin(t * 12); ctx.strokeStyle = '#c8ff8a'; ctx.lineWidth = 3; circle(sx, sy, 30); ctx.stroke(); ctx.globalAlpha = 1; }
    // saddle and jockey: he sits, leans, and runs on top of a shell that rolls away under him
    const top = sy - 24, ph = Object.assign({}, G.players[id], { x: -PW / 2, y: -PH, sx: 1, sy: 1, stun: 0, grounded: true, alive: true, face: 1 });
    if (!hid) { ctx.fillStyle = '#5b3226'; ctx.beginPath(); ctx.ellipse(sx, top + 2, 15, 4.6, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = id ? '#dfe9ff' : '#ffe6c0'; ctx.beginPath(); ctx.ellipse(sx, top + 0.6, 13, 3.2, 0, 0, 6.3); ctx.fill(); }
    ctx.save(); ctx.translate(sx + (P.rolling ? 2 : 0), top + (P.rolling ? -1 : 1) - (hid && !P.rolling ? P.kick * 3 : 0)); ctx.rotate(P.rolling ? 0.05 + Math.sin(t * 11) * 0.09 - P.sl * 0.5 : hid ? 0 : 0.1 + Math.min(0.24, P.v / 1100) - pop * 0.1); ctx.scale(1.08, 1.08);
    if (P.rolling) Object.assign(ph, { vx: 260, vy: 0, mood: 'wow', hands: [[-17, -20 + Math.sin(t * 16) * 5], [17, -20 - Math.sin(t * 16) * 5]] });
    else if (hid) Object.assign(ph, { vx: 0, pose: 'crouch', mood: P.bonk ? 'sad' : 'scared', hands: [[-8, 1], [9, 1 - P.kick * 7]] });
    else Object.assign(ph, { vx: 0, pose: 'sit', mood: P.air ? 'wow' : P.nerve > 0.4 ? 'scared' : P.boat ? 'happy' : P.v > 150 ? 'fierce' : null, vy: P.air ? P.vy : 0, hands: P.boat ? [[14 + Math.sin(t * 9) * 5, -7], [18 + Math.sin(t * 9) * 5, -4]] : P.air ? [[-14, -25], [15, -26]] : [[12 + pop * 5, -9], [14 + pop * 5, -6]] });
    drawPlayer(ph); ctx.restore();
    if (!hid && !P.boat && !P.air) { ctx.strokeStyle = PDARK[id]; ctx.lineWidth = 2; const rx = 34 + 4, ry2 = -34 + P.nerve * 6; ctx.beginPath(); ctx.moveTo(sx + 15, top - 8); ctx.quadraticCurveTo(sx + 24, top + 4 + pop * 5, rx - 4, ry2); ctx.stroke(); }
    if (P.boat) { ctx.save(); ctx.translate(16, -52); ctx.rotate(0.5 + Math.sin(t * 9) * 0.4); ctx.fillStyle = '#8a5f3c'; ctx.fillRect(-1.6, -14, 3.2, 62); ctx.fillStyle = '#b98a56'; ctx.beginPath(); ctx.ellipse(0, 50, 5.4, 12, 0, 0, 6.3); ctx.fill(); ctx.restore(); }
    ctx.restore();
    if (P.taxi) { const bx = x + 2, by = y - 118, f = Math.sin(t * 70); ctx.strokeStyle = 'rgba(70,40,30,0.8)'; ctx.lineWidth = 2; for (const d of [-14, 14]) { ctx.beginPath(); ctx.moveTo(bx + d * 0.6, by + 14); ctx.lineTo(x - 9 + d, y - 60); ctx.stroke(); } ctx.fillStyle = 'rgba(235,248,255,0.7)'; for (const s of [-1, 1]) { ctx.save(); ctx.translate(bx - 4, by - 14); ctx.rotate(s * 0.5 - 0.3); ctx.scale(1, 0.4 + 0.6 * Math.abs(f)); ctx.beginPath(); ctx.ellipse(s * 14, -18, 11, 22, s * 0.5, 0, 6.3); ctx.fill(); ctx.restore(); } blitSprite(S.bee(), bx, by); }
    if (P.draft) for (let i = 0; i < 3; i++) { const u = (t * 2.2 + i / 3) % 1; ctx.strokeStyle = 'rgba(200,255,228,' + 0.7 * (1 - u) + ')'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x - 30 - u * 40, y - 12 - i * 13); ctx.lineTo(x - 52 - u * 52, y - 12 - i * 13); ctx.stroke(); }
    if (P.nerve > 0.04 && !hid) { const X = x + 58, Y2 = y - 74, r = 13; ctx.fillStyle = 'rgba(24,26,32,0.85)'; circle(X, Y2, r + 2.4); ctx.fill(); ctx.strokeStyle = P.nerve > 0.6 ? '#ff5a4a' : '#ffc53d'; ctx.lineWidth = 4.4; ctx.beginPath(); ctx.arc(X, Y2, r - 1.6, -Math.PI / 2, -Math.PI / 2 + TAU * P.nerve); ctx.stroke(); text('!', X, Y2 + 0.5, 15, '#fff6e2', 'center'); }
  }

  MODES.snailrace = {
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
    draw() { const st = G.mst; if (!st.pl) return; Y = st.Y; drawWorld(st); lights(st); K.hide(st); },
    drawTop() { const st = G.mst; K.unhide(st); if (!st.pl) return; finishFront(st); lens(st); if (st.c.R.rain) rainStreaks(st); for (const q of st.pops) { const a = clamp((1.3 - q.t) / 0.3, 0, 1); ctx.globalAlpha = a; bigText(q.s, q.x, q.y - q.t * 34, q.size, q.col, 1 + 0.25 * Math.max(0, 1 - q.t / 0.15)); ctx.globalAlpha = 1; } },
    hud() { const st = G.mst; if (st.pl && G.match) hud(st); },
    stats() {
      const st = G.mst, s = st.stat; if (!s) return [];
      const r = s.roll, out = [{ label: 'Rounds won', values: (G.match ? G.match.wins : s.wins).slice() }, { label: 'Dewdrops', values: s.dew.slice() }, { label: 'Top roll (cm a second)', values: r.map(v => (v ? Math.round(v / 10) : 0)) }, { label: 'Shoves and bowls', values: [0, 1].map(k => s.shoves[k] + s.bowled[k]) }];
      const j = Math.max(...s.jump); out.push(j > 0 ? '★ Longest flight: ' + NAMES[s.jump[0] >= s.jump[1] ? 0 : 1] + ', ' + Math.round(j / SR.len) + ' snails long' : '★ Lettuce munched: ' + (s.munch[0] + s.munch[1]) + '. Snails love lettuce!');
      const hl = K.helpLine(st.stats ? st.stats.helps : 0); if (hl) out.push(hl); return out;
    },
  };
  function lights(st) {
    const R = st.c.R; if (R.skin === 'night') { for (const P of st.pl) Lumen.lamp(P.x + 26, P.y - 40, 170, P.id ? '#a8c8ff' : '#ffd0a0', 0.6); for (const q of st.c.items) if (q.kind === 'shroom') Lumen.lamp(q.x, Y(q.x) - 44, 170, '#ff9fc8', 0.8); else if (q.kind === 'dew' && q.i % 4 === 1) Lumen.lamp(q.x, Y(q.x) - 20 - q.up, 90, '#8fdcff', 0.55); Lumen.lamp(st.c.len, Y(st.c.len) - 130, 330, '#ffd08a', 1); }
    for (const z of st.c.zones) { const V = Cam.view(), a = Math.max(z.x0, V.x), b = Math.min(z.x1, V.x + V.w); if (b > a) Lumen.warp(a, Math.min(Y(a), Y(b)) - 44, b - a, Math.abs(Y(a) - Y(b)) + 92, 0.8, 'water'); }
  }
  function rainStreaks(st) { if (reduceMotion) return; const V = Cam.view(), t = st.t; ctx.strokeStyle = 'rgba(222,240,250,0.34)'; ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i < 74; i++) { const x = V.x + ((K.hash(i) * V.w * 1.3 - t * 160 - V.x * 0.2) % (V.w + 60) + V.w + 60) % (V.w + 60) - 30, y = V.y + ((K.hash(i + 90) * V.h + t * (900 + K.hash(i + 5) * 500)) % (V.h + 80)) - 40, l = 18 + K.hash(i + 7) * 22; ctx.moveTo(x, y); ctx.lineTo(x - l * 0.16, y + l); } ctx.stroke(); }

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
    for (const P of st.pl.slice().sort((a, b) => a.x - b.x)) { ctx.save(); ctx.translate(u(P.x), vy(P.x) - 4); ctx.scale(0.32 * big, 0.32 * big); ctx.fillStyle = '#fff'; circle(0, 0, 29); ctx.fill(); blitSprite(S.shell(P.id, P.gold), 0, 0); ctx.restore(); }
    for (const P of st.pl) {
      const id = P.id, w = 190 * big, h = 44 * big, x = id ? W - 14 - w : 14, y = H - h - 14, bw = w - 60 * big, bx = x + 48 * big, by = y + h / 2 + 3 * big, max = 300, ln = lineOf(P), f = v => clamp(v / max, 0, 1) * bw;
      pill(x, y, w, h, 'left'); ctx.save(); ctx.translate(x + 24 * big, y + h / 2); ctx.scale(0.52 * big, 0.52 * big); ctx.rotate(P.rolling ? P.spin : 0); blitSprite(S.shell(id, P.gold), 0, 0); ctx.restore();
      const word = P.taxi ? 'Bee taxi' : P.rolling ? 'Rolling!' : P.hide > 0 ? 'Hiding...' : P.boat ? 'Paddle!' : P.leaf > 0 ? 'Leaf power' : P.draft ? 'Slime slide' : P.nerve > 0.3 ? 'Too fast!' : NAMES[id]; text(word, bx, y + 12 * big, 13 * big, P.nerve > 0.3 ? '#ffb0a0' : P.rolling ? '#ffcf6a' : PCOL[id], 'left');
      ctx.fillStyle = 'rgba(0,0,0,0.4)'; rr(bx, by - 1, bw, 9 * big, 4.5 * big); ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,90,74,0.4)'; if (!P.rolling && !P.boat) ctx.fillRect(bx + f(ln), by - 1, bw, 9 * big); ctx.fillStyle = P.rolling ? '#ffb03d' : P.boat ? '#7fd0f0' : P.v > ln ? '#ff6a52' : '#7fdc7a'; ctx.fillRect(bx, by - 1, f(P.rolling ? P.v * 0.55 : P.v), 9 * big); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(bx, by - 1, f(P.rolling ? P.v * 0.55 : P.v), 2.6 * big); ctx.restore(); if (!P.rolling && !P.boat) { ctx.fillStyle = '#fff6e2'; ctx.fillRect(bx + f(ln) - 1.2, by - 4, 2.6, 14 * big); }
      if (!live || K.quiet(id) || st.res) continue;
      // buttons over the head while they are new (round 1), and the trick at each hilltop until somebody has done it
      const pl = plan(st, id);
      if (st.stat.hides[id] < 2 && pl.hill >= 9 && pl.slope > 0.06 && P.hide <= 0 && !P.boat && !P.air) HUD.prompt(id, 'act', 'Mash and ROLL!');
      else if (st.round === 1 && st.run < 4 && P.tapT > 0.5) HUD.prompt(id, 'act', 'Tap, tap, tap');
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
    name: 'Snail Race', world: 30, kind: 'versus', mode: 'snailrace', ownStep: true, big: true,
    cam: { zoom: 1.2, min: 0.62, look: 130, pad: [210, 165], y: 0.57, leash: false },
    match: { bestOf: 5, roundTime: SR.roundTime }, act: { label: 'go' }, tagLift: 40,
    legend: { pip: '<kbd>W</kbd><kbd>S</kbd> steer', bo: '<kbd>↑</kbd><kbd>↓</kbd> steer', pad: 'stick steers,' },
    tip: 'Tap to go, but scare your snail and it hides in its shell. On a downhill, the shell ROLLS!',
    theme: { scene: 'gdnMorning', life: '' }, scenes: ['gdnMorning', 'gdnRock', 'gdnRain', 'gdnNight', 'gdnSunset'], switches: {}, signs: [],
    map: (() => { const r = '.'.repeat(COLS), m = Array(ROWS).fill(r); m[20] = '......1.2' + r.slice(9); return m; })(),
  };
})();
