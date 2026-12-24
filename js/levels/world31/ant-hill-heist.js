/* Pip & Bo - Level 31-2 Ant Hill Heist (team, World 31 Shrunk in the Backyard). Rebuilt Dec 2026. */
'use strict';

/* ===== 31-2 Ant Hill Heist (mode 'antheist', team, one long adventure, Gavyn's pick) =====
   Gavyn's pick: "sneak a giant cookie crumb out of the ant tunnels. It takes two to carry it, so you move together and
   freeze when soldier ants pass." The heist is still that; now it is one journey through five halls with a queen in the
   middle of it and a flood to ride out on.
   THE CRUMB: Pip holds the left end, Bo the right. Both ◀ ▶ the same way = 188 px/s, quiet. One alone DRAGS it (64 px/s)
     and the scrape wakes sleeping guards. Hold ▼ to drop under it: with both down it is just a crumb lying there.
   HOP ▲: one press is a little hop, the other one's press within 0.3 s turns it into a big one. Roots and holes in the
     tunnels need the big one; on the slide either is enough.
   THE HALLS (x px)
     1 The Way In: lantern guards walk the ceiling, their light is what they see. In the light: run and the "?" fills in
       0.5 s, stand 1.6 s, both down = fooled, "Just a crumb".
     2 Hush, the Nursery: guards asleep on the floor. They snort, then peek for a moment every few seconds; a scrape wakes
       them properly. A baby grub smells cookie and climbs aboard (it rides along to the end).
     3 The Worker Parade: the other way round! Workers carry food past the inspectors, so keep walking in step with them;
       whoever stops is suspicious. Then two shafts where soldiers march down.
     4 The Queen's Hall: she sleeps with one eye open and its light sweeps the hall. Past her she counts her crumbs...
     5 FLOOD! The roar brings the watering can down: onto the crumb and down the slide. Hop the roots and the holes, duck ▼
       under what hangs (each hero ducks for themselves), a gallery on foot with the water behind, a second slide, the
       lake (the crumb floats, ▶ paddles) and the spout that shoots everybody out into the evening sun.
   Getting caught is quick: back to the last leaf flag in a second. The water never kills, it shoves (counted as Soaked).
   GOLD HELP (announced, counted): caught twice since the last flag = gold sugar dust, lights look away sooner.
   The baby's mother gets her baby back at the end, and everybody gets some cookie.
   plan(st) says what to do now for the prompts and the computer; hazards(st, t) is every light at t seconds from now.
   Rules use st.clock and K.hash only. Art: ant-pen.js (ANTQ), halls: ant-scenes.js. Ground: F(x) floor, roof(x), painted in pieces. */
(() => {
  const K = SHRUNK, TAU = Math.PI * 2, COLS = 700, ROWS = 126;
  const S = {
    walk: 188, drag: 64, dragNoise: 0.5, noiseR: 340, half: 70, carry: 44, front: 1.1, g: 1250, hop1: 330, hop2: 500, hopWin: 0.5,
    light: 96, ahead: 46, susMove: 0.5, susStand: 1.6, foolT: 7, turn: 0.7, wakeT: 3.6, eyeR: 150, eyePer: 5.4, eyeWarn: 0.9, eyeOn: 1.25, shaftR: 74, inspR: 150,
    queenX: 7450, queenW: 520, queenR: 112, grabT: 1, calm: 1.4, slide: 455, boat: 250, idleWait: 12, goldT: 200, silverT: 330,
  };
  // the ground: [x, y] joined by smooth slopes, and how high the roof is over it
  const FL = [[0, 900], [640, 900], [1080, 868], [1480, 950], [2080, 950], [2480, 892], [2900, 892], [3300, 968], [3900, 968], [4300, 912], [4950, 912], [5300, 990], [6020, 990], [6340, 950], [6720, 950], [7000, 1030], [7980, 1030], [8240, 990], [8440, 990],
    [9300, 1400], [9700, 1440], [10600, 1850], [11000, 1885], [11700, 2160], [11960, 2180], [12700, 2120], [13480, 2180], [14400, 2610], [14750, 2640], [15700, 3080], [16050, 3105], [16800, 3420], [17000, 3440], [17120, 3540], [19060, 3540]];
  const RF = [[0, 300], [2100, 290], [2500, 330], [4300, 320], [4700, 280], [6000, 270], [6300, 330], [6700, 330], [7050, 560], [7950, 560], [8300, 300], [8500, 330], [12000, 320], [13300, 280], [14000, 330], [17000, 330], [17300, 330], [19060, 330]];
  const LAKE = 3452, SH0 = 18760, SH1 = 19100, TOP = 2080;
  const curve = P => x => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const u = (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u * u * (3 - 2 * u); } return P[P.length - 1][1]; };
  const F0 = curve(FL), RH = curve(RF), F = x => (x > SH1 ? TOP - 26 * Math.sin(clamp((x - SH1) / 420, 0, 1) * Math.PI) : F0(x)), roof = x => F0(x) - RH(x) + Math.sin(x * 0.011) * 14 + Math.sin(x * 0.031 + 1) * 6, slope = x => (F(x + 8) - F(x - 8)) / 16;
  const HALLS = [{ x: 0, title: 'The Way In', sub: 'Quiet now', scene: 'antHall' }, { x: 2300, title: 'Hush, the Nursery', sub: 'Guards sleeping', scene: 'antNursery' }, { x: 4560, title: 'The Worker Parade', sub: 'Keep in step', scene: 'antHall' }, { x: 6760, title: 'The Queen\'s Hall', sub: 'One eye is always open', scene: 'antQueen' }, { x: 8420, title: 'FLOOD!', sub: 'Hold on to the cookie', scene: 'antFlood' }];
  const ZONES = [['parade', 4700, 5900], ['queen', 6920, 7980], ['slide', 8440, 11960], ['run', 11960, 13500], ['slide', 13500, 17010], ['lake', 17010, 19200]];
  const zoneAt = x => { for (const z of ZONES) if (x >= z[1] && x < z[2]) return z[0]; return ''; };
  // things in the way. R root, G hole, H something hanging (duck), all by x
  const THINGS = [['R', 700], ['G', 1530, 1620], ['R', 2560], ['R', 4420], ['R', 6500], ['R', 7160], ['R', 7730],
    ['R', 8900], ['H', 9240], ['G', 9540, 9720], ['R', 10060], ['H', 10370], ['R', 10700], ['G', 11080, 11260], ['H', 11580],
    ['R', 12180], ['G', 12500, 12600], ['R', 12900], ['R', 13240],
    ['H', 13860], ['R', 14180], ['G', 14520, 14710], ['H', 15020], ['R', 15300], ['H', 15540], ['G', 15860, 16050], ['R', 16380], ['H', 16690],
    ['B', 17480], ['H', 17800], ['B', 18120], ['H', 18420]];
  const FLAGS = [240, 1330, 2360, 3180, 3960, 4600, 6010, 6820, 8060], BABY = 3420;
  function build() {
    const c = { things: THINGS.map(([k, x, x1], i) => ({ k, x, x1, i })), sugar: [], ants: [], guards: [], insp: [], shafts: [] };
    for (const [a, b, v, f] of [[960, 1400, 78, 1], [1760, 2240, 84, -1], [2960, 3380, 82, 1], [4010, 4330, 88, -1]]) c.ants.push({ kind: 'ant', a, b, v, x: f > 0 ? a : b, face: f, pause: 0, sus: 0, fool: 0, t: K.hash(a) * 5 });
    for (const x of [2790, 3700, 6640]) c.guards.push({ kind: 'guard', x, awake: 0, sus: 0, ph: K.hash(x) * S.eyePer, face: -1 });
    for (const x of [5020, 5540]) c.insp.push({ kind: 'insp', x, sus: 0, t: 0 });
    for (const [x, per, dur] of [[6180, 5.6, 2.1], [6400, 6.4, 2.3]]) c.shafts.push({ kind: 'shaft', x, per, dur, ph: K.hash(x) * per, sus: 0 });
    const s = (x, up) => c.sugar.push({ x, y: (x > 17010 && x < SH0 ? LAKE : F(x)) - 34 - (up || 0), got: 0 }), arc = (x, w, h, n = 5) => { for (let i = 0; i < n; i++) s(x + (i / (n - 1) - 0.5) * w, Math.sin((i + 0.5) / n * Math.PI) * h); };
    for (const x of [430, 480, 530]) s(x); arc(710, 150, 66, 3); arc(1575, 170, 70, 4); for (const x of [2050, 2100, 2690, 2740, 3100, 3560, 3610, 4180]) s(x); arc(4430, 160, 66, 3); for (const x of [4900, 5200, 5400, 5700, 6280, 6300]) s(x); arc(7170, 150, 70, 3); for (const x of [7380, 7430, 7480]) s(x); arc(7740, 150, 70, 3);
    arc(8920, 230, 96); for (const x of [9200, 9240, 9280]) s(x, -14); arc(9630, 300, 120); arc(10080, 230, 96); for (const x of [10340, 10380]) s(x, -14); arc(10720, 230, 96); arc(11170, 300, 120); arc(12190, 150, 70, 3); arc(12550, 160, 72, 3); arc(13250, 150, 70, 3); arc(14200, 230, 96); arc(14615, 300, 120); arc(15320, 200, 96, 4); arc(15955, 300, 120); arc(16400, 230, 96); arc(17500, 200, 84, 4); arc(18140, 200, 84, 4);
    for (let i = 0; i < 9; i++) c.sugar.push({ x: (SH0 + SH1) / 2 + Math.sin(i * 1.1) * 96, y: 3200 - i * 112, got: 0 });
    return c;
  }

  /* ---------- the tick ---------- */
  function start(st) {
    st.c = build(); st.total = st.c.sugar.length; st.sugar = 0; st.clock = 0; st.run = 0; st.party = false; st.state = 'go'; st.endT = 0; st.hall = -1; st.cp = FLAGS[0]; st.since = 0; st.gold = false; st.calm = 0; st.grab = null; st.fall = null; st.noise = []; st.baby = 0; st.babyT = 0; st.roar = 0; st.water = null; st.up = null; st.mix = 1;
    st.cr = { x: 250, y: F(250), vx: 0, vy: 0, air: false, carry: S.carry, tilt: 0, frozen: [false, false], push: [0, 0], hopT: [-9, -9], drag: 0, bonk: [0, 0], shake: 0, squash: 0, wet: 0 };
    K.fx(st); mirror(st);
  }
  const lakeBed = x => x > 17010 && x < SH0 + 40;
  const ground = (st, x) => (lakeBed(x) ? LAKE + Math.sin(st.clock * 2.6 + x * 0.01) * 4 : F(x));
  function tick(st, dt) {
    if (!st.c) return; const cr = st.cr;
    K.track(st); st.waiting = st.state === 'go' && !st.grab && K.idle(st, dt, S.idleWait);
    const live = G.introT <= 0 && !st.waiting && st.state === 'go' && !st.grab && !st.fall;
    if (!st.waiting) st.clock += dt; st.calm = Math.max(0, st.calm - dt); cr.shake = Math.max(0, cr.shake - dt); cr.squash = Math.max(0, cr.squash - dt * 5); cr.wet = Math.max(0, cr.wet - dt);
    for (let i = HALLS.length - 1; i >= 0; i--) if (cr.x >= HALLS[i].x - 1) { if (st.hall !== i && i > st.hall) { st.was = st.hall < 0 ? null : HALLS[st.hall].scene; st.hall = i; st.mix = 0; HUD.chapter(HALLS[i].title, HALLS[i].sub); if (i === 4) flood(st); } break; }
    st.mix = Math.min(1, st.mix + dt * 0.6);
    if (st.up) spout(st, dt, live); else if (!st.waiting && !st.fall && !st.grab) carry(st, dt, live);
    for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; }
    if (!st.waiting) guards(st, dt, live);
    if (st.grab) { const g = st.grab; g.t += dt; if (g.t > 0.35) { const u = clamp((g.t - 0.35) / (S.grabT - 0.35), 0, 1), e = u * u * (3 - 2 * u); cr.x = g.x + (st.cp - g.x) * e; cr.y = F(cr.x); } if (g.t >= S.grabT) { st.grab = null; st.calm = S.calm; cr.vx = 0; cr.x = st.cp; FX.dust(cr.x, F(cr.x), 0, 12); Sfx.play('shrunkThud'); } }
    if (st.fall) { const f = st.fall; f.t += dt; const u = clamp(f.t / 0.95, 0, 1); cr.x = f.x + (f.to - f.x) * u * u * (3 - 2 * u); cr.y = f.y + (F(f.to) - f.y) * u + 60 * Math.sin(Math.min(1, u * 2.4) * Math.PI) - 90 * Math.sin(clamp(u * 1.4 - 0.4, 0, 1) * Math.PI); cr.vx = 0; if (u >= 1) { st.fall = null; cr.y = F(cr.x); if (zoneAt(cr.x) === 'slide') cr.vx = 260; } }
    if (live) { take(st); for (const x of FLAGS) if (cr.x > x && x > st.cp) { st.cp = x; st.since = 0; if (st.gold) st.gold = false; if (x > 300) { Sfx.play('antheistFlag'); FX.leaves(x, F(x) - 60, 8); } } story(st, dt); }
    if (st.water) wave(st, dt, live);
    if (st.state === 'end') finale(st, dt);
    Cam.lead = st.state === 'end' ? { x: SH0 + 60, y: TOP - 200 } : st.water && !st.up && zoneAt(cr.x) !== 'lake' && cr.x - st.water.x < 560 ? { x: st.water.x + 70, y: cr.y - 60 } : null;
    for (const n of st.noise) n.t += dt; st.noise = st.noise.filter(n => n.t < 0.8);
    K.tickFx(st, dt); mirror(st);
  }
  function carry(st, dt, live) {
    const cr = st.cr, z = zoneAt(cr.x), sled = z === 'slide', boat = z === 'lake', foot = !sled && !boat; st.zone = z;
    for (const id of [0, 1]) {
      const p = G.players[id], i = live ? p.input : NO_INPUT, down = !!i.down && !(cr.bonk[id] > 0); cr.bonk[id] = Math.max(0, cr.bonk[id] - dt);
      if (down && !cr.frozen[id]) Sfx.play('antheistHush', id); cr.frozen[id] = down; cr.push[id] = down && foot ? 0 : (i.right ? 1 : 0) - (i.left ? 1 : 0);
      if (live && p.pendingJump && !(down && foot)) hop(st, id);
    }
    const both = cr.push[0] === cr.push[1] && cr.push[0] !== 0, one = cr.push[0] + cr.push[1], down2 = foot && (cr.frozen[0] || cr.frozen[1]);
    cr.carry = approach(cr.carry, foot ? (down2 ? (cr.frozen[0] && cr.frozen[1] ? 0 : 18) : S.carry) : 0, dt * 260);
    if (foot) {
      // (a hop of both together carries it on by itself: over the root or the hole, unless somebody pulls back)
      const want = down2 ? 0 : cr.air && cr.big && cr.push[0] >= 0 && cr.push[1] >= 0 ? S.walk : both ? S.walk * cr.push[0] * (st.calm > 0 ? 1.1 : 1) : one ? S.drag * one : 0; cr.vx = approach(cr.vx, want, dt * (cr.air ? 620 : 900));
      if (live && !cr.air && one && !both && !down2) { cr.drag += dt; if (cr.drag > S.dragNoise) { cr.drag = 0; st.stats.scrapes++; noise(st, cr.x - one * 60, 1); Sfx.play('antheistScrape'); K.pop(st, cr.x, cr.y - 130, 'Scraaape...', '#ffd0a0', 17); FX.dust(cr.x - one * 60, F(cr.x - one * 60), -one, 6); } } else if (both) cr.drag = 0;
      if (Math.abs(cr.vx) > 90 && !cr.air) { st.stepT = (st.stepT || 0) - dt; if (st.stepT <= 0) { st.stepT = 0.17; st.foot = !st.foot; FX.dust(cr.x + (st.foot ? 42 : -42), F(cr.x) + 8, -1, 1); } }
    } else if (sled) {
      const want = S.slide + slope(cr.x) * 330; cr.vx += (want - cr.vx) * Math.min(1, dt * 1.7); if (!cr.air) { st.stepT = (st.stepT || 0) - dt; if (st.stepT <= 0) { st.stepT = 0.045; FX.dust(cr.x - 60, F(cr.x - 60) + 6, -1, 2); GQ.splash(cr.x - 64, F(cr.x - 64), 0.12, '#bfe6f8'); } }
    } else { const pd = Math.max(0, cr.push[0]) + Math.max(0, cr.push[1]); cr.vx += (S.boat + pd * 62 - cr.vx) * Math.min(1, dt * 1.8); if (pd && !cr.air) { st.stepT = (st.stepT || 0) - dt; if (st.stepT <= 0) { st.stepT = 0.34; st.foot = !st.foot; FX.splash(cr.x + (st.foot ? 60 : -60), LAKE, 0.3); Sfx.play('antheistPaddle'); } } }
    let nx = clamp(cr.x + cr.vx * dt, 200, SH0 + 160);
    // what is in the way
    for (const q of st.c.things) {
      if (q.x > nx + 200 || (q.x1 || q.x) < nx - 260) continue;
      if ((q.k === 'R' || q.k === 'B') && !q.off) {
        const h = ground(st, q.x) - cr.y; if (q.k === 'B' ? h > 26 : h > 30) { if (foot && cr.x < q.x && nx + S.half > q.x - 14) cr.over = q.i; continue; } if (foot && cr.over === q.i) continue;   // (its front end is over: the rest swings after it)
        if (foot) { if (cr.x < q.x && nx + S.half > q.x - 12) { nx = Math.min(cr.x, q.x - S.half - 12); if (cr.vx > 40) { cr.shake = 0.2; if (!cr.air) Sfx.play('shrunkThud'); } cr.vx = Math.min(cr.vx, 0); st.block = st.clock; } else if (cr.x > q.x && nx - S.half < q.x + 12 && cr.vx < 0) { nx = Math.max(cr.x, q.x + S.half + 12); cr.vx = 0; } }
        else if (Math.abs(nx - q.x) < 46 && cr.last !== q.i) { cr.last = q.i; cr.vx *= 0.52; cr.vy = -250; cr.air = true; cr.shake = 0.35; st.stats.bumps++; FX.hit(q.x - 20, ground(st, q.x) - 18, { k: 0.8 }); Sfx.play('antheistBump'); K.pop(st, cr.x, cr.y - 120, q.k === 'B' ? 'Oi!' : 'Oof!', '#ffffff', 22); rumble(0, 0.4, 0.5, 140); rumble(1, 0.4, 0.5, 140); if (q.k === 'R') { q.off = st.clock; FX.shards(q.x, F(q.x) - 18, 10, ['#8a6040', '#c09060', '#5a3c26'], 300); } }
      } else if (q.k === 'G' && foot && !cr.air && !both && cr.x <= q.x + 10 && nx > q.x + 10) { nx = q.x + 10; cr.vx = 0; st.block = st.clock; // (one alone never drags it over the edge: the other one digs in their heels)
      } else if (q.k === 'G' && !cr.air && nx > q.x + 18 && nx < q.x1 - 18) {
        st.stats.falls++; st.fall = { t: 0, x: nx, y: cr.y, to: foot ? q.x - S.half - 40 : q.x1 + 90 }; Sfx.play('antheistFall'); K.pop(st, nx, cr.y - 120, foot ? 'Whoops!' : 'Whoa!', '#ffd0a0', 24); return;
      } else if (q.k === 'H') for (const id of [0, 1]) { const hx = nx + (id ? 28 : -28); if (cr.bonk[id] <= 0 && Math.abs(hx - q.x) < 16 && !cr.frozen[id] && ground(st, q.x) - cr.y < 90 && q['b' + id] === undefined) { q['b' + id] = 1; q.sw = st.clock; cr.bonk[id] = 1; cr.vx *= 0.72; st.stats.bumps++; FX.hit(hx, cr.y - 84, { k: 0.6 }); Sfx.play('antheistBonk'); K.pop(st, hx, cr.y - 130, 'BONK!', PCOL[id], 24); rumble(id, 0.4, 0.6, 160); } else if (Math.abs(hx - q.x) < 16 && cr.frozen[id] && q['d' + id] === undefined) { q['d' + id] = 1; q.sw = st.clock; st.stats.ducks++; } }
    }
    cr.x = nx;
    const gy = ground(st, cr.x), vg = cr.vx * (lakeBed(cr.x) ? 0 : slope(cr.x));
    if (cr.air) { cr.vy += S.g * dt; cr.y += cr.vy * dt; if (cr.y >= gy && cr.vy > vg - 30) { const hard = cr.vy; cr.y = gy; cr.air = false; cr.vy = 0; cr.squash = 1; cr.last = -1; if (boat) FX.splash(cr.x, LAKE, 1.4); else FX.dust(cr.x, gy + 6, 0, Math.min(12, hard / 40)); Sfx.play(boat ? 'antheistSplash' : 'antheistLand'); if (hard > 420) { fxShake(0.12); Cam.kick(0, 7); } } }
    else { cr.y = gy; cr.vy = vg; }
    if (!cr.air && !foot) cr.vy = vg;
    const tl = cr.air ? clamp(cr.vy / 1400, -0.24, 0.3) : lakeBed(cr.x) ? Math.sin(st.clock * 2.1) * 0.05 : Math.atan((F(cr.x + 44) - F(cr.x - 44)) / 88); cr.tilt += (tl - cr.tilt) * Math.min(1, dt * 12);
    if (cr.x > SH0 + 140 && !st.up) { st.up = { vy: -120, t: 0 }; Sfx.play('antheistSpout'); K.pop(st, cr.x, cr.y - 140, 'Going up!', '#ffffff', 30); st.water = null; Cam.punch(0.1); }
  }
  function hop(st, id) {
    const cr = st.cr, o = 1 - id, late = st.clock - cr.hopT[o]; cr.hopT[id] = st.clock;
    if (!cr.air) { cr.air = true; cr.sl = zoneAt(cr.x) === 'slide' ? Math.max(0, cr.vx * slope(cr.x)) : 0; cr.vy = cr.sl - S.hop1 * (cr.sl ? 0.86 : 1); cr.hopper = id; cr.big = false; st.stats.hops++; Sfx.play('antheistHup', id); FX.dust(cr.x, cr.y + 6, 0, 4); }
    else if (!cr.big && cr.hopper !== id && late < S.hopWin) { cr.big = true; if (zoneAt(cr.x) !== 'slide' && zoneAt(cr.x) !== 'lake' && cr.push[0] >= 0 && cr.push[1] >= 0) cr.vx = Math.max(cr.vx, S.walk * 0.9); if (zoneAt(cr.x) === 'slide') cr.vy -= (S.hop2 - S.hop1) * 0.86; else cr.vy = -Math.sqrt(Math.max(S.hop1 * S.hop1, S.hop2 * S.hop2 - 2 * S.g * Math.max(0, ground(st, cr.x) - cr.y))); st.stats.big++; Sfx.play('antheistHeave'); if (cr.x < 9000) K.pop(st, cr.x - 138, cr.y - 70, 'HUP!', '#ffe07a', 24); }
  }
  const noise = (st, x, k) => { st.noise.push({ x, y: F(x), t: 0 }); for (const g of st.c.guards) if (Math.abs(g.x - x) < S.noiseR * k && g.awake <= 0) { g.awake = S.wakeT; g.said = false; Sfx.play('antheistWake'); K.pop(st, g.x, F(g.x) - 120, 'HUH?!', '#ffb0a0', 22); } };

  /* ---------- who is looking ---------- */
  function antAt(q, ahead) { let x = q.x, f = q.face, p = q.pause, t = ahead; while (t > 0) { if (p > 0) { const u = Math.min(p, t); p -= u; t -= u; if (p <= 0) f = -f; continue; } const end = f > 0 ? q.b : q.a, d = Math.abs(end - x), u = Math.min(t, d / q.v); x += f * q.v * u; t -= u; if (t > 0) p = S.turn; } return { x, face: f }; }
  const eye = (st, g, ahead = 0) => { const u = (st.clock + ahead + g.ph) % S.eyePer, a = S.eyePer - S.eyeOn; return u > a ? 2 : u > a - S.eyeWarn ? 1 : 0; };                      // 2 open, 1 snorting
  const marching = (st, s, ahead = 0) => (st.clock + ahead + s.ph) % s.per < s.dur * (st.gold ? 0.7 : 1), marchSoon = (st, s) => !marching(st, s) && marching(st, s, 1.4);
  const queenAt = (st, ahead = 0) => S.queenX + Math.sin((st.clock + ahead) * 0.62) * S.queenW;
  // every light that would see a crumb, `t` s from now: [from, to, whose]
  function hazards(st, t = 0) {
    const out = [], k = st.gold ? 0.62 : 1, c = st.c, x = st.cr.x;
    for (const q of c.ants) if (Math.abs(q.x - x) < 700 && q.fool <= t) { const a = antAt(q, t), m = a.x + a.face * S.ahead; out.push([m - S.light * k, m + S.light * k, q]); }
    for (const g of c.guards) if (Math.abs(g.x - x) < 500) { if (g.awake > t) out.push([g.x - S.eyeR * 1.15 * k, g.x + S.eyeR * 1.15 * k, g]); else if (eye(st, g, t) === 2) out.push([g.x - S.eyeR * k, g.x + S.eyeR * 0.6 * k, g]); }
    for (const s of c.shafts) if (Math.abs(s.x - x) < 500 && marching(st, s, t)) out.push([s.x - S.shaftR * k, s.x + S.shaftR * k, s]);
    if (x > 6800 && x < 8060 && !st.roar) { const m = queenAt(st, t); out.push([m - S.queenR * k, m + S.queenR * k, st.queen || (st.queen = { kind: 'queen', sus: 0 })]); }
    return out;
  }
  function guards(st, dt, live) {
    const c = st.c, cr = st.cr, hid = cr.frozen[0] && cr.frozen[1] && !cr.air, a = cr.x - S.half, b = cr.x + S.half, moving = Math.abs(cr.vx) > 24 || cr.air, slow = dt / (1 + Math.max(0, st.since - 2) * 0.35); let seen = null; // (slow: caught again and again at the same place, they take longer to be sure)
    for (const q of c.ants) { q.t += dt; q.fool = Math.max(0, q.fool - dt); if (q.sus > 0.05 && !hid) { continue; } if (q.pause > 0) { q.pause -= dt; if (q.pause <= 0) q.face = -q.face; } else { q.x += q.face * q.v * dt; if (q.face > 0 ? q.x >= q.b : q.x <= q.a) { q.x = q.face > 0 ? q.b : q.a; q.pause = S.turn; } } }
    for (const g of c.guards) if (g.awake > 0) { g.awake -= dt; g.face = cr.x > g.x ? 1 : -1; if (g.awake <= 0) K.pop(st, g.x, F(g.x) - 100, 'zzz...', '#cfe0ff', 18); } else g.face = -1;
    const on = new Set(); if (live && st.calm <= 0) for (const [x0, x1, q] of hazards(st)) if (b > x0 && a < x1) { on.add(q); if (hid) { q.sus = Math.max(0, q.sus - dt * 1.4); q.look = (q.look || 0) + dt; if (q.look > 0.45 && q.kind === 'ant' && q.fool <= 0) { q.fool = S.foolT; q.look = 0; st.stats.fooled++; Sfx.play('antheistSniff'); K.pop(st, q.x, roof(q.x) + 130, 'Just a crumb...', '#d9ffd0', 18); } } else { const was = q.sus; q.sus += slow / (moving ? S.susMove : S.susStand) * (q.kind === 'shaft' ? 1.6 : 1); if (was < 0.15 && q.sus >= 0.15) Sfx.play('antheistSniff'); if (q.sus >= 1) seen = q; } }
    // the parade: whoever does not walk stands out
    if (st.zone === 'parade' && live && st.calm <= 0) for (const q of c.insp) if (Math.abs(q.x - cr.x) < S.inspR) { on.add(q); if (cr.vx < 80 && !cr.air) { q.sus += slow / 0.95; if (q.sus >= 1) seen = q; } else q.sus = Math.max(0, q.sus - dt * 2); }
    for (const q of [...c.ants, ...c.guards, ...c.insp, ...c.shafts, st.queen]) if (q && !on.has(q)) { q.sus = Math.max(0, q.sus - dt * 1.2); q.look = 0; }
    if (seen) {
      seen.sus = 0; st.stats.caught++; st.since++; st.grab = { t: 0, x: cr.x, by: seen }; cr.vx = 0; cr.air = false; for (const g of c.guards) g.awake = 0; Sfx.play('antheistGotcha'); K.pop(st, cr.x, cr.y - 150, seen.kind === 'insp' ? 'No standing about!' : seen.kind === 'queen' ? 'WHO GOES THERE?' : 'GOTCHA!', '#ff9a80', 28); FX.hit(cr.x, cr.y - 60, { k: 0.8 }); Lumen.flash('#ffd0a0', 0.4); rumble(0, 0.5, 0.6, 200); rumble(1, 0.5, 0.6, 200);
      if (st.since >= 2 && !st.gold) { st.gold = true; K.goldHelp(st, 'Gold sugar dust: the guards see less!'); }
    }
  }
  function take(st) { const cr = st.cr; for (const q of st.c.sugar) if (!q.got && Math.abs(q.x - cr.x) < 78 && Math.abs(q.y - (cr.y - 34 - cr.carry)) < 62) { q.got = st.clock; st.sugar++; st.comboT = st.clock - (st.lastS || -9) < 0.5 ? Math.min(10, (st.comboT || 0) + 1) : 0; st.lastS = st.clock; G.antCombo = st.comboT; Sfx.play('antheistSugar'); FX.glint(q.x, q.y, '#fff6d8'); FX.sparks(q.x, q.y, 4, '#ffffff', -1.57, 3, 120); } }
  function story(st, dt) {
    const cr = st.cr;
    if (!st.baby && cr.x > BABY - 40) { st.baby = 1; st.babyT = 0; Sfx.play('antheistBaby'); K.pop(st, BABY + 60, F(BABY) - 110, 'Cookie!', '#ffd6e6', 24); }
    if (st.baby) st.babyT += dt;
    if (!st.roar && cr.x > 8090) { st.roar = 0.001; Sfx.play('antheistRoar'); fxShake(0.7); Cam.punch(-0.06); Lumen.flash('#ff8a5a', 0.35); K.pop(st, cr.x + 190, F(cr.x) - 226, 'WHO TOOK MY COOKIE?!', '#ffcf5a', 34); rumble(0, 0.8, 0.9, 500); rumble(1, 0.8, 0.9, 500); }
    if (st.roar) st.roar += dt;
  }
  /* ---------- the flood ---------- */
  function flood(st) { st.water = { x: st.cr.x - 620, v: 420 }; Sfx.play('antheistFlood'); fxShake(0.5); Music.cue({ song: 'timechase', amb: 'river' }); G.players.forEach((p, i) => rumble(i, 0.5, 0.8, 400)); }
  function wave(st, dt, live) {
    const w = st.water, cr = st.cr, d = cr.x - w.x, z = zoneAt(cr.x), pace = z === 'slide' ? 430 : z === 'lake' ? 236 : 158; if (z === 'lake') { w.x = Math.max(w.x, cr.x - 900); w.x += 236 * dt; return; }
    w.v += (clamp(cr.vx + (d - (z === 'slide' ? 265 : 215)) * 1.7, pace * 0.86, pace * 2.1) - w.v) * Math.min(1, dt * 4); if (st.waiting) return; w.x = Math.max(w.x + w.v * dt, cr.x - 620);
    if (live && d < 92) { w.x -= 330; cr.vx = Math.max(cr.vx, z === 'slide' ? 520 : 330); cr.vy = -300; cr.air = true; cr.wet = 2; st.stats.soaked++; FX.splash(cr.x - 60, cr.y - 20, 3); FX.splash(cr.x, cr.y - 40, 2); Sfx.play('antheistSplash'); K.pop(st, cr.x, cr.y - 140, 'SPLOOSH!', '#c4f0ff', 30); fxShake(0.3); }
  }
  function spout(st, dt, live) {
    const u = st.up, cr = st.cr; u.t += dt; cr.carry = 0; for (const id of [0, 1]) { const i = live ? G.players[id].input : NO_INPUT; cr.push[id] = (i.right ? 1 : 0) - (i.left ? 1 : 0); cr.frozen[id] = false; }
    if (!u.out) {
      u.vy += (-400 - u.vy) * Math.min(1, dt * 1.6); cr.vx += ((cr.push[0] + cr.push[1]) * 120 - cr.vx) * Math.min(1, dt * 5); cr.x = clamp(cr.x + cr.vx * dt, SH0 + 78, SH1 - 78); cr.y += u.vy * dt; cr.vy = u.vy; cr.tilt = clamp(cr.vx / 700, -0.3, 0.3) + Math.sin(st.clock * 7) * 0.04; u.f = (u.f || 0) - dt; if (u.f <= 0) { u.f = 0.05; FX.splash(cr.x + Math.sin(st.clock * 30) * 50, cr.y + 20, 0.3); }
      if (cr.y < TOP - 40) { u.out = u.t; u.x = cr.x; u.y = cr.y; Sfx.play('antheistPop'); FX.splash(cr.x, TOP, 4); fxShake(0.35); K.pop(st, cr.x + 60, TOP - 230, 'SUNSHINE!', '#fff0b0', 36); Music.cue({ amb: 'meadow' }); C.sceneKey = ''; Lumen.look({ day: 1 }); }
    } else { const q = clamp((u.t - u.out) / 1.5, 0, 1), X = SH1 + 220; cr.x = u.x + (X - u.x) * q; cr.y = u.y + (F(X) - u.y) * q - Math.sin(q * Math.PI) * 230; cr.tilt = Math.sin(q * Math.PI * 2) * 0.3; cr.vy = (q - 0.5) * 600; cr.vx = 240; if (q >= 1 && st.state === 'go') { st.state = 'end'; st.endT = 0; cr.vx = 0; cr.tilt = 0; cr.squash = 1; FX.dust(cr.x, F(cr.x), 0, 14); Sfx.play('antheistLand'); st.stats.time = G.time; } }
  }
  function finale(st, dt) {
    st.endT += dt; const e = st.endT, hit = t => e >= t && e - dt < t;
    if (hit(0.5)) { Sfx.play('antheistRise'); fxShake(0.25); FX.splash(SH1 - 160, TOP, 3); } if (hit(1.6)) { Sfx.play('antheistBaby'); K.pop(st, SH1 + 60, TOP - 250, 'My baby!', '#ffd6e6', 32); } if (hit(2.5)) { Sfx.play('antheistFanfare'); FX.leaves(st.cr.x, st.cr.y - 120, 24, ['#ffd447', '#ff9fb8', '#8fe3b0', '#9fd0ff']); K.confetti(st, st.cr.x, st.cr.y - 170, 40); st.party = true; }
    if (hit(3.1)) K.pop(st, st.cr.x, st.cr.y - 190, 'Cookie for everyone!', '#fff0b0', 30);
    if (e > 4.6 && !st.cleared) { st.cleared = true; G.level.goal = { x: st.cr.x, y: st.cr.y - 80 }; levelClear(); }
  }
  const heroX = (st, id) => st.cr.x + (id ? 44 : -44);
  function mirror(st) { const cr = st.cr; for (const id of [0, 1]) { const p = G.players[id]; p.x = heroX(st, id) - PW / 2; p.y = cr.y - PH - 34; p.vx = st.fall || st.grab ? 0 : cr.vx; p.vy = 0; p.alive = true; p.grounded = !cr.air || !!st.up; p.stun = 0; p.face = 1; } }

  /* ---------- what to do now ---------- */
  function plan(st) {
    const cr = st.cr, x = cr.x, z = zoneAt(x), out = { act: 'go', hop: false, duck: [false, false] }; if (st.state !== 'go' || st.grab || st.fall) return { act: 'end', duck: [false, false] }; if (st.up) return Object.assign(out, { act: 'up' });
    let hopAt = null; for (const q of st.c.things) { if ((q.x1 || q.x) < x - 80 || q.off) continue; if (q.x > x + 420) break;
      if (q.k === 'H') { for (const id of [0, 1]) { const d = q.x - (x + (id ? 28 : -28)); if (d > -24 && d < Math.max(90, cr.vx * 0.34)) out.duck[id] = true; } if (!out.next) out.next = q; continue; }
      const d = q.k === 'G' ? q.x - x : q.x - S.half - x; if (d > -30) { out.next = out.next || q; if (z === 'slide' || z === 'lake' ? (q.k === 'G' ? q.x - x < 50 : q.x - x < 40 + cr.vx * 0.22 && q.x - x > 30) : d < (q.k === 'G' ? 34 : 40)) hopAt = q; } }
    if (z === 'slide' || z === 'lake') { out.act = 'ride'; out.hop = !!hopAt && !cr.air; return out; }
    if (z === 'parade') { out.act = 'march'; return out; }
    // run the lights a moment ahead: `v` = how the crumb would move
    const hit = (v, T, slack) => { for (let t = 0; t <= T; t += 0.12) for (const [a, b, q] of hazards(st, t)) if (x + v * t + S.half + slack > a && x + v * t - S.half - slack < b) return { q, t }; return null; };
    if (st.calm <= 0) { const now = hit(0, 0.5, 8); if (now) return Object.assign(out, { act: 'freeze', why: now.q }); }
    const ahead = hit(S.walk, hopAt ? 1.1 : 0.55, 8); if (ahead && st.calm < 0.6) return Object.assign(out, { act: 'wait', why: ahead.q });
    if (hopAt) { out.act = 'hop'; out.hop = !cr.air; out.what = hopAt; } return out;
  }

  /* ---------- the hill: floor, roof and the way out. Painted in pieces by js/slope.js, by the painters of ant-pen.js (ANTQ) ---------- */
  let LAND = null;
  const sceneAt = x => { let s = HALLS[0].scene; for (const h of HALLS) if (x >= h.x) s = h.scene; return s; };
  const BUSY = [...FLAGS, 2790, 3700, 6640, 5020, 5540, 4568, 4712, BABY + 40, 250], bed = x => Math.abs(x - S.queenX + 40) < 380;
  const hillTop = x => TOP + Math.sin(x * 0.012) * 7;
  const lands = () => LAND || (LAND = (() => {
    const holes = THINGS.filter(q => q[0] === 'G').map(q => [q[1], q[2]]), busy = (x, room) => (room ? false : bed(x) || BUSY.some(q => Math.abs(q - x) < 64)), up = 70, grass = { base: 'meadow', col: '#8a6040', col2: '#6c4832', deep: '#291817', stone: '#a4917a', grass: '#8aa84e', grass2: '#4f6e38' };
    return {
      // (up: room above the path for what stands on the bank behind it)
      floor: Slope.make({ f: x => F0(x) - up, to: SH1, depth: 330 + up, id: 'anf', paint: (c, a, b, lo, hi) => ANTQ.floor(c, a, b, lo, hi, { f: F0, halls: HALLS, holes, busy }) }),
      roof: Slope.make({ f: x => roof(x) - 300, to: 18000, depth: 440, id: 'anr', paint: (c, a, b, lo, hi) => ANTQ.roof(c, a, b, lo, hi, { r: roof, halls: HALLS, holes: [[6180, 62], [6400, 62]] }) }),
      back: Slope.make({ f: () => TOP - 46, from: SH0 - 110, to: SH1 + 12, depth: 1560, id: 'anb', paint: (c, a, b, lo, hi) => ANTQ.chimney(c, a, b, lo, hi, TOP + 4, SH0, roof(SH0)) }),
      left: Slope.make({ f: hillTop, from: 18000, x1: SH0, depth: 1300, id: 'anl', paint(c, a, b, lo, hi) { // the hill in the garden, the tunnel under it
        const q = this, under = d => { c.beginPath(); for (let x = a; x <= b + 6; x += 6) c.lineTo(x, roof(x) + d); c.lineTo(b + 6, hi + 20); c.lineTo(a, hi + 20); c.closePath(); }; Slope.paint(c, Object.assign({}, q, { paint: null, look: grass, t: Terra.look(grass) }), a, b, lo, hi); c.save(); c.globalCompositeOperation = 'destination-out'; under(0); c.fill(); c.restore();
        const cv = document.createElement('canvas'); cv.width = c.canvas.width; cv.height = c.canvas.height; const d = cv.getContext('2d'), m = Quill.raw(c).getTransform(), y0 = Math.min(roof(a), roof(b)); d.setTransform(m); ANTQ.roof(d, a, Math.min(b, SH0), y0 - 330, hi, { r: roof, halls: HALLS }); d.setTransform(m); d.globalCompositeOperation = 'destination-in'; const g = d.createLinearGradient(0, y0 - 300, 0, y0 - 110); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); d.fillStyle = g; d.fillRect(a - 30, y0 - 340, b - a + 60, hi - y0 + 400); d.clearRect(SH0, y0 - 340, 100, hi - y0 + 400); const k = Quill.raw(c); k.save(); k.setTransform(1, 0, 0, 1, 0, 0); k.drawImage(cv, 0, 0); k.restore(); if (b > SH0 - 60) GQ.bank(k, SH0, TOP + 22, roof(SH0) + 6, 1, Terra.look(grass), { seed: 3 });
      } }),
      right: GQ.banked({ f: F, x0: SH1, depth: x => (x < 19440 ? 1590 : 430), look: grass, id: 'anh' }, [(c, t) => GQ.bank(c, SH1, TOP + 22, 3640, -1, t, { seed: 6 })]),
    };
  })());

  /* ---------- live drawing (kept pictures: ANTQ in ant-pen.js) ---------- */
  const raw = () => Quill.raw(ctx), P = () => ANTQ.pic;
  const put = (sp, x, y, s = 1, r = 0, f = 1) => { ctx.save(); ctx.translate(x, y); if (r) ctx.rotate(r); if (s !== 1 || f !== 1) ctx.scale(s * f, s); blitSprite(sp, 0, 0); ctx.restore(); };
  const shade = (x, y, w, h, a = 0, al = 0.36) => { const c = raw(); c.fillStyle = 'rgba(18,8,16,' + al + ')'; c.beginPath(); c.ellipse(x, y, w, h, a, 0, 6.3); c.fill(); };
  // a thread or a string: light with a dark side
  const thread = (q, w, col) => { const c = raw(); c.lineCap = 'round'; for (const [d, s] of [[w + 1.6, 'rgba(24,14,18,0.8)'], [w, col]]) { c.strokeStyle = s; c.lineWidth = d; c.beginPath(); c.moveTo(q[0], q[1]); if (q.length > 4) c.quadraticCurveTo(q[2], q[3], q[4], q[5]); else c.lineTo(q[2], q[3]); c.stroke(); } };
  function antLive(kind, x, y, s, face, t, walk, up, v = 0) {
    const col = ANTQ.legCol(kind), k = walk ? t : 0.6, b = walk ? -Math.abs(Math.sin(t)) * 1.6 : 0, a = v === 9; ctx.save(); ctx.translate(x, y); ctx.scale(face * s, up ? -s : s); ANTQ.legs(ctx, k, col, true, a); ctx.translate(0, b); blitSprite(ANTQ.ant(kind, v), 0, 0); ctx.translate(0, -b); ANTQ.legs(ctx, k, col, false, a); ctx.restore();
  }
  const beam = (x0, y0, xm, half, y1, sus, k = 1, w) => ANTQ.beam(x0, y0, xm, half, y1, sus, k, slope(xm), w), mark = (x, y, sus) => ANTQ.mark(x, y, sus);
  function backdrop(st) {
    // the hall behind the tunnel, faded from one to the next; the garden once they are out
    if (Quill.scouting) for (const n of ['antHall', 'antNursery', 'antQueen', 'antFlood', 'gdnSunset']) Backdrop.get(n);
    const cr = st.cr, V = Cam.view(), out = cr.x < SH0 ? 0 : clamp((TOP + 260 - (V.y + V.h * 0.6)) / 260, 0, 1), yG = cr.x < SH0 ? -1 : (TOP + 8 - V.y) * H / V.h, t = reduceMotion ? 0 : G.clock, show = name => {
      const b = Backdrop.get(name), camX = V.x; ctx.drawImage(b.sky, 0, 0, W, H); const fy = clamp(((name === 'gdnSunset' ? TOP : lakeBed(cr.x) ? LAKE : F0(cr.x)) - V.y) * (H / V.h) - 330, -70, 150);
      if (name === 'gdnSunset') { for (const q of b.clouds) if (q.cv !== Quill.none) ctx.drawImage(q.cv, ((q.x - camX * q.par) % 1300 + 1300) % 1300 - 200, q.y - q.h * 0.9, q.w, q.h); }
      b.layers.forEach((q, k) => { if (q.cv === Quill.none) return; const w = q.w, s = 1.12 + q.L.par * 0.3, up = q.L.tall || 0, dy = fy * q.L.par * 1.5, ox = -(((camX * q.L.par) % w) + w) % w, X0 = ox * s; for (let x = X0; x < W; x += w * s) if (x + w * s > 0) ctx.drawImage(q.cv, x, H - H * s + dy + 20 - up * s, w * s + 0.6, (H + up) * s); if (b.S.live) { ctx.save(); b.S.live(t, k, (x, y) => { let X = X0 + (((x % w) + w) % w) * s; if (X > W + 160) X -= w * s; return { x: X, y: H - H * s + dy + 20 + y * s, s, on: X > -160 && X < W + 160 }; }); ctx.restore(); } });
    };
    const name = HALLS[Math.max(0, st.hall)].scene; st.out = out; // (over the turf the garden, under it the hall)
    if (yG < H) { if (st.was && st.mix < 1) GARD.sweep(() => show(st.was), () => show(name), st.mix); else show(name); } if (yG > 0) { ctx.save(); ctx.beginPath(); ctx.rect(-20, -20, W + 40, yG + 20); ctx.clip(); show('gdnSunset'); ctx.restore(); }
  }
  function draw(st) {
    const V = Cam.view(), t = st.clock, cr = st.cr, c = st.c, see = (x, m = 160) => x > V.x - m && x < V.x + V.w + m, L = lands();
    if (V.x + V.w > SH0 - 120) { L.back.draw(); if (st.state === 'end') brim(st); }
    if (see(8200, 500) || see(7450, 700)) queen(st, t);
    // the parade walks along the back edge
    if (V.x < 6000 && V.x + V.w > 4500) for (let i = 0; i < 9; i++) { const u = (i * 158 + t * S.walk * 0.86) % 1422, x = 4640 + u, a = clamp(Math.min(u, 1422 - u) / 70, 0, 1); if (!see(x)) continue; ctx.globalAlpha = a; const y = F(x) - 11; antLive('worker', x, y, 0.92, 1, t * 11 + i, true, false, i); blitSprite(P().load(i % 6), x - 4, y - 38); ctx.globalAlpha = 1; }
    L.floor.draw(); if (V.x < 18000) L.roof.draw(); if (V.x + V.w > 18000) { L.left.draw(); L.right.draw(); }
    // glow-worms light the way
    for (let i = Math.floor((V.x - 60) / 260); i * 260 < V.x + V.w + 60; i++) { const h = K.hash(i * 1.7), x = i * 260 + h * 120; if (x > SH0 - 40 || x < 100 || Math.abs(x - 6180) < 80 || Math.abs(x - 6400) < 80) continue; ANTQ.worm(t, x, roof(x) - 4, 40 + h * 70, ['#ffd98a', '#f2b09a', '#c8e0a0', '#a8dcd8'][x < 2300 ? 0 : x < 4560 ? 1 : x < 6760 ? 0 : x < 8420 ? 2 : 3]); }
    for (const x of FLAGS) if (x > 300 && see(x)) { const up = st.cp >= x; ctx.save(); ctx.translate(x, F(x) - 2); ctx.transform(1, 0, Math.sin(t * 2 + x) * 0.05, 1, 0, 0); blitSprite(P().flag(up), 0, 0); ctx.restore(); if (up) Lumen.lamp(x + 16, F(x) - 70, 90, '#e0f0b0', 0.6); }
    if (see(250, 500)) daylight(t);
    if (see(4640)) blitSprite(P().sign('KEEP IN STEP'), 4640, F(4640) - 8);
    for (const q of c.things) if (see(q.x, 240)) thing(st, q, t);
    for (const q of c.sugar) { if (q.got || !see(q.x, 20) || q.y < V.y - 30 || q.y > V.y + V.h + 30) continue; const y = q.y + (reduceMotion ? 0 : Math.sin(t * 3 + q.x * 0.03) * 3); ANTQ.halo(q.x, y, 17, '#fff0cc', 0.6); blitSprite(P().sugar(), q.x, y); }
    // guards on the floor: asleep, half awake, awake
    for (const g of c.guards) if (see(g.x, 200)) {
      const y = F(g.x) - 8, e = eye(st, g), up = g.awake > 0, open = up || e === 2; if (open) beam(g.x + g.face * 44, y - 50, g.x + g.face * (up ? 0 : 34), S.eyeR * (up ? 1.1 : 0.78) * (st.gold ? 0.62 : 1), F(g.x), g.sus, up ? 0.9 : 0.75); shade(g.x, y + 3, 62, 6);
      ctx.save(); ctx.translate(g.x, y); if (!up) { ctx.scale(1, 0.95 + Math.sin(t * 2.2 + g.ph) * 0.03 + (e === 1 ? Math.sin(t * 34) * 0.02 : 0)); ctx.translate(0, 8); } antLive('soldier', 0, 0, 1.06, g.face, t * 10, false, false, open ? 0 : 9); ctx.restore();
      if (!open) text(e === 1 ? 'snrk?!' : 'z', g.x - 30 + Math.sin(t + g.ph) * 6, y - 92 - (e === 1 ? 0 : (t * 14 + g.ph * 9) % 26), e === 1 ? 21 : 24, e === 1 ? '#ffcf8a' : '#e8ecf4', 'center'); mark(g.x, y - 112, g.sus);
    }
    for (const q of c.insp) if (see(q.x, 260)) { const y = F(q.x) - 14, sw = Math.sin(t * 1.4 + q.x) * 16; shade(q.x, y + 13, 50, 6); blitSprite(P().seat(), q.x, y); beam(q.x + 56, y - 84, q.x + sw, S.inspR * 0.86, F(q.x), q.sus, 0.75); antLive('soldier', q.x - 6, y - 30, 1.1, 1, 0, false); lampAt(q.x + 56, y - 84, t); mark(q.x, y - 156, q.sus); }
    for (const s of c.shafts) if (see(s.x, 160)) {
      const top = roof(s.x), y = F(s.x), on = marching(st, s), warn = marchSoon(st, s), k = raw();
      if (warn || on) { k.lineCap = 'round'; for (const [d, w, al] of [[0, 3, 0.95], [5, 1.4, 0.6]]) { k.strokeStyle = 'rgba(244,120,72,' + al * (0.55 + 0.4 * Math.sin(t * 14)) + ')'; k.lineWidth = w; k.beginPath(); k.ellipse(s.x, y + 4, S.shaftR * (st.gold ? 0.62 : 1) - d, 13 - d * 0.5, 0, 0, 6.3); k.stroke(); } if (warn) { if (st.tromp !== s || t - (st.trompT || 0) > 1.6) { st.tromp = s; st.trompT = t; Sfx.play('antheistDrum'); } text('TROMP TROMP', s.x, Math.max(top + 50, V.y + 92 * V.h / H) + Math.abs(Math.sin(t * 12)) * -6, 24, '#ffcf8a', 'center'); FX.dust(s.x + Math.sin(t * 40) * 40, top + 14, 0, 1); } }
      if (on) { const u = ((t + s.ph) % s.per) / (s.dur * (st.gold ? 0.7 : 1)); for (let i = 0; i < 6; i++) { const v = u * 6.4 - i * 0.8; if (v < 0 || v > 2) continue; const yy = v < 1 ? top - 90 + (y - top + 82) * v * v : y - 8, xx = v < 1 ? s.x + (i & 1 ? 16 : -16) : s.x + (i & 1 ? 1 : -1) * (v - 1) * 54; ctx.globalAlpha = clamp(Math.min((2 - v) * 3, v * 5), 0, 1); ctx.save(); ctx.translate(xx, yy); if (v < 1) ctx.rotate(Math.PI / 2); antLive('soldier', 0, 0, 0.72, i & 1 || v < 1 ? 1 : -1, t * 18 + i, true); ctx.restore(); ctx.globalAlpha = 1; } } mark(s.x, Math.max(top + 96, V.y + 138 * V.h / H), s.sus);
    }
    // lantern guards on the roof
    for (const q of c.ants) if (see(q.x, 240)) { const y = roof(q.x) + 5, lx = q.x + q.face * 56, ly = y + 66, sw = Math.sin(q.t * 4) * 3, f = q.fool > 0; if (!f) beam(lx + sw, ly + 4, q.x + q.face * S.ahead, S.light * (st.gold ? 0.62 : 1), F(q.x + q.face * S.ahead), q.sus); thread([q.x + q.face * 54, y + 32, lx + sw, ly - 18], 1.6, '#c8a878'); lampAt(lx + sw, ly, t, f); antLive('soldier', q.x, y, 1.08, q.face, q.t * 9, q.pause <= 0 && !(q.sus > 0.05), true); if (f && q.fool < S.foolT - 1.3) { ctx.globalAlpha = clamp(Math.min(q.fool, S.foolT - 1.3 - q.fool) * 3, 0, 1); text('la la la', q.x, y + 112 + Math.sin(t * 5) * 3, 22, '#e4f4cc', 'center'); ctx.globalAlpha = 1; } mark(q.x + q.face * 6, y + 114, q.sus); }
    lake(st, V, t, false); if (st.water) water(st, V, t);
    crumb(st, t);
    lake(st, V, t, true);
    if (st.state === 'end') royal(st);
    if (st.grab) { const g = st.grab, u = clamp(g.t / 0.35, 0, 1), y = roof(cr.x) + (cr.y - 60 - roof(cr.x)) * u * u; for (const s of [-1, 1]) antLive('soldier', cr.x + s * 58, g.t < 0.35 ? y : cr.y + 2, 1, g.t < 0.35 ? -s : -1, t * 22 + s, true); }
    for (const n of st.noise) ANTQ.ring(n.x, n.y - 10, 20 + n.t * S.noiseR, (1 - n.t / 0.8) * 0.85);
  }
  const lampAt = (x, y, t, off) => { if (!off) ANTQ.halo(x, y + 2, 30 + Math.sin(t * 17) * 1.2, '#ffd98a', 0.9); blitSprite(P().lamp(!off), x, y); };
  // the way in: daylight falls down the tunnel mouth, with dust in it
  function daylight(t) {
    const c = raw(), y0 = F(0) - 300, y1 = F(300) + 6; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, 0, 430, 0); g.addColorStop(0, 'rgba(255,238,198,0.6)'); g.addColorStop(1, 'rgba(255,230,170,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-40, y0 - 40); c.lineTo(50, y0); c.lineTo(430, y1); c.lineTo(-40, y1); c.fill(); c.restore();
    c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const u = i / 8, x = -30 + u * 74, e = 40 + u * 370, a = 0.16 + (i % 3) * 0.1, v0 = 0.05 + (i % 2) * 0.12, v1 = 0.86 + (i % 3) * 0.05; c.strokeStyle = 'rgba(255,240,204,' + a + ')'; c.lineWidth = 1.2 + (i % 2); c.beginPath(); c.moveTo(x + (e - x) * v0, y0 - 20 + (y1 - y0) * v0); c.lineTo(x + (e - x) * v1, y0 - 20 + (y1 - y0) * v1); c.stroke(); } for (let i = 0; i < 16; i++) { const u = (t * 0.05 + K.hash(i)) % 1, x = 20 + K.hash(i + 7) * 300 + Math.sin(t * 0.7 + i) * 9, y = y0 + 60 + u * 230; c.fillStyle = 'rgba(255,244,214,' + 0.7 * Math.sin(u * 3.14) + ')'; c.beginPath(); c.arc(x, y, 1.2 + (i % 3) * 0.5, 0, 6.3); c.fill(); }
    Lumen.lamp(80, F(0) - 160, 420, '#ffe8b8', 1);
  }
  function thing(st, q, t) {
    const gy = ground(st, q.x), c = raw(), k = ANTQ.K;
    if (q.k === 'R') { if (q.off) return; put(P().root(q.i % 3, sceneAt(q.x)), q.x, gy + 4, 1, Math.atan(slope(q.x))); }
    else if (q.k === 'G') { // somebody lives down there
      const m = (q.x + q.x1) / 2, y = F0(m) + 58, b = (t + q.i) % 3.4 < 0.14 ? 0.1 : 1, look = clamp((st.cr.x - m) / 160, -1, 1) * 3.4; for (const s of [-1, 1]) { c.fillStyle = '#e8d49a'; c.beginPath(); c.ellipse(m + s * 13, y, 8, 9 * b, 0, 0, 6.3); c.fill(); if (b === 1) { c.fillStyle = '#1a0f1c'; c.beginPath(); c.arc(m + s * 13 + look, y - 1, 4.2, 0, 6.3); c.fill(); c.fillStyle = '#fff6e0'; c.beginPath(); c.arc(m + s * 13 + look + 1.4, y - 2.6, 1.3, 0, 6.3); c.fill(); c.strokeStyle = '#0c0a10'; c.lineWidth = 3; c.beginPath(); c.moveTo(m + s * 5, y - 7 + s * 1.5); c.quadraticCurveTo(m + s * 13, y - 12, m + s * 22, y - 6); c.stroke(); } }
      if (st.water && zoneAt(q.x) !== 'queen') { const Y = x => y + 34 + Math.sin(x * 0.07 + t * 5) * 4; c.save(); c.globalAlpha = 0.86; const g = c.createLinearGradient(0, y + 26, 0, y + 200); g.addColorStop(0, k.mid); g.addColorStop(1, k.deep); c.fillStyle = g; const l = ANTQ.holeSide(q.x, 1, 3.5), r = ANTQ.holeSide(q.x1, -1, 3.5), y0 = F0(m); c.beginPath(); for (let x = l; x < r; x += 8) c.lineTo(x, Y(x)); c.lineTo(r, Y(r)); for (let i = 4; i < 11; i += 0.5) c.lineTo(ANTQ.holeSide(q.x1, -1, i), y0 + i * 26); for (let i = 10.5; i >= 4; i -= 0.5) c.lineTo(ANTQ.holeSide(q.x, 1, i), y0 + i * 26); c.fill(); c.restore(); for (let x = l + 9; x < r - 4; x += 22) QWater.foam(x + Math.sin(t * 3 + x) * 4, Y(x), 8 + (x % 5), Math.round(x) % 6, k, 0.95, t + x); }
    }
    else if (q.k === 'H') { const u = q.sw === undefined ? 0 : Math.max(0, 1 - (t - q.sw)) * Math.sin((t - q.sw) * 13) * 0.16; ctx.save(); ctx.translate(q.x, gy - 78 - 430); ctx.rotate(u + Math.sin(t * 1.5 + q.i) * 0.012); ctx.translate(0, 430); blitSprite(P().hang(q.i % 3), 0, 0); ctx.restore(); }
    else if (q.k === 'B') { // a pond skater, legs wide on the water
      const y = gy - 6 + Math.sin(t * 3 + q.i) * 2; c.lineCap = 'round'; for (const [w, s2] of [[4.2, '#1f1a20'], [1.6, '#8a8272']]) { c.strokeStyle = s2; c.lineWidth = w; for (const s of [-1, 1]) for (const n of [-1, 0, 1]) { c.beginPath(); c.moveTo(q.x + n * 7, y - 14); c.quadraticCurveTo(q.x + s * 20 + n * 9, y - 36, q.x + s * 34 + n * 13, y + 4); c.stroke(); } } c.lineWidth = 1.3; for (const s of [-1, 1]) for (const n of [-1, 0, 1]) for (const r of [8, 14]) { c.strokeStyle = 'rgba(240,246,236,' + (r > 9 ? 0.4 : 0.75) + ')'; c.beginPath(); c.ellipse(q.x + s * 34 + n * 13, y + 5, r + Math.sin(t * 4 + n) * 1.5, r * 0.26, 0, 0, 6.3); c.stroke(); } blitSprite(P().skater(), q.x, y); }
  }
  function queen(st, t) {
    // asleep on her bed of moss and petals, one eye open; past her she wakes and comes after the pair
    const r = st.roar, x = S.queenX + (r ? clamp((r - 0.1) / 1.15, 0, 1) * 620 : 0), y = F0(x) - 24 + (r ? Math.abs(Math.sin(r * 9)) * -12 : 0), br = Math.sin(t * 1.4) * 0.012; blitSprite(ANTQ.bed(), S.queenX, F0(S.queenX) - 14);
    ctx.save(); ctx.translate(x, y); ctx.scale(1 + br, 1 - br); blitSprite(ANTQ.queen(), 0, 0); ctx.restore(); const hx = x + 108, hy = y - 190 + Math.sin(t * 1.4) * 4 - (r ? 26 : 0); ctx.save(); ctx.translate(hx, hy); ctx.rotate(r ? Math.sin(r * 30) * 0.05 * Math.max(0, 1.6 - r) : 0.06); blitSprite(ANTQ.queenHead(), 0, 0); ANTQ.face(r ? 'mad' : 'peek', r ? 0.8 : clamp((queenAt(st) - S.queenX - 108) / 300, -1, 1), t); ctx.restore();
    if (!r && st.cr.x > 6600) { const m = queenAt(st), k = st.gold ? 0.62 : 1; beam(hx + 26, hy + 4, m, S.queenR * k, F(m), st.queen ? st.queen.sus : 0, 1.05, 10); if (st.queen) mark(hx, hy - 150, st.queen.sus); Lumen.lamp(hx, hy, 260, '#ffe2a0', 0.7); }
    if (!r) text('z', x - 40 + Math.sin(t) * 8, y - 290 - (t * 16) % 40, 40, '#f0f0e4', 'center');
  }
  const brimAt = e => x => TOP + 20 + Math.sin(x * 0.05 + e * 5) * 4;
  function brim(st) { // the chimney is full of water when it is over
    const c = raw(), k = ANTQ.K, Y = brimAt(st.endT), g = c.createLinearGradient(0, TOP + 10, 0, TOP + 260); g.addColorStop(0, k.mid); g.addColorStop(1, k.deep); c.fillStyle = g; c.beginPath(); for (let x = SH0 - 12; x <= SH1 + 12; x += 12) c.lineTo(x, Y(x)); c.lineTo(SH1 + 12, TOP + 700); c.lineTo(SH0 - 12, TOP + 700); c.closePath(); c.fill();
  }
  function royal(st) { // the end: she comes up out of her hill, and the baby is home
    const e = st.endT, u = clamp((e - 0.5) / 0.7, 0, 1), up = Math.sin(Math.min(1, u) * Math.PI * 0.5) * 1.05, hx = (SH0 + SH1) / 2, hy = TOP + 120 - up * 210 + Math.sin(e * 3) * 4, c = raw(), k = ANTQ.K, Y = brimAt(e);
    ctx.save(); c.beginPath(); c.moveTo(SH0 + 6, TOP - 700); for (let x = SH0 + 6; x <= SH1 - 6; x += 12) c.lineTo(x, x === SH0 + 6 ? TOP - 700 : Y(x)); c.lineTo(SH1 - 6, TOP - 700); c.closePath(); c.save(); c.clip(); ctx.translate(hx, hy); if (e > 0.4) { blitSprite(ANTQ.bust(), 0, 34); blitSprite(ANTQ.queenHead(), 0, 0); ANTQ.face('happy', 0.5, e); } c.restore(); ctx.restore();
    for (let i = 0; i < 13; i++) { const x = SH0 + 18 + i * 25.4; QWater.foam(x, Y(x) + 2, 14 + (i % 3) * 4, i, k, 1, Math.sin(e * 3 + i) * 0.4); }
    if (e > 2) for (let i = 0; i < 5; i++) { const v = ((e - 2) * 0.6 + i * 0.2) % 1; ctx.globalAlpha = Math.min(1, (1 - v) * 1.6); put(P().heart(), hx + 74 + Math.sin(i * 2.4 + v * 4) * 40, hy - 70 - v * 90, 0.62 + i * 0.07, Math.sin(v * 5 + i) * 0.2); ctx.globalAlpha = 1; }
    for (const [dx, d] of [[255, 1.9], [345, 2.2], [430, 2.4]]) if (e > d) { const q = clamp((e - d) * 2.4, 0, 1), x = st.cr.x + dx * 0.9 + (1 - q) * 160; antLive('worker', x, F(x) + 4 - Math.abs(Math.sin(e * 7 + dx)) * (q >= 1 ? 12 : 0), 0.85, -1, e * 14, q < 1, false, Math.round(dx / 90)); }
  }
  const grub = (x, y, t, s, wow) => { const q = Math.sin(t * 5); shade(x - 8 * s, y + 1, 22 * s, 3, 0, 0.25); ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 + q * 0.05), s * (1 - q * 0.06)); blitSprite(P().grub(wow), 0, 0); ctx.restore(); };
  function crumb(st, t) {
    const cr = st.cr, sled = (st.zone === 'slide' || st.zone === 'lake' || st.up) && st.state !== 'end' && !(st.grab), foot = !sled, sh = cr.shake > 0 ? Math.sin(t * 70) * 3 : 0, cx = cr.x + sh, hid = foot && cr.frozen[0] && cr.frozen[1], fall = st.fall;
    const he = (id, x, y, o) => { const ph = Object.assign({}, G.players[id], { x: x - PW / 2, y: y - PH, sx: 1, sy: 1, stun: 0, grounded: true, alive: true, face: 1, vy: 0 }, o); ctx.save(); ctx.translate(x, y); ctx.scale(1.22, 1.22); ctx.translate(-x, -y); drawPlayer(ph); ctx.restore(); };
    if ((!st.up || st.state === 'end') && !lakeBed(cr.x)) { const h = st.c.things.find(q => q.k === 'G' && q.x < cx + 84 && q.x1 > cx - 84); if (h) { ctx.save(); ctx.beginPath(); ctx.rect(cx - 200, cr.y - 300, 400, 900); ctx.rect(h.x + 4, cr.y - 300, h.x1 - h.x - 8, 900); ctx.clip('evenodd'); } shade(cx, ground(st, cr.x) + 9, 78, 9, cr.air ? Math.atan(slope(cr.x)) : cr.tilt, 0.4); if (h) ctx.restore(); } // (no shadow in the air over a hole)
    if (fall) thread([cx, cr.y - 60, cx, roof(cr.x)], 1.6, '#f0ead8');
    const cy = cr.y - 26 - cr.carry - (foot ? Math.abs(Math.sin(cx * 0.045)) * 3 * (Math.abs(cr.vx) > 30 ? 1 : 0) : 0), lift = [0, 1].map(id => (foot && !hid ? (st.clock - cr.hopT[id] < 0.25 ? -7 : cr.frozen[id] ? 12 : 0) : 0));
    if (st.state === 'end') for (const id of [0, 1]) { const x = cx + (id ? 108 : -108); he(id, x, F(x) + 8 - Math.abs(Math.sin(st.endT * 6 + id)) * 14, { pose: 'cheer', vx: 0, mood: 'happy', face: id ? -1 : 1 }); }
    else if (foot) for (const id of [0, 1]) { const x = cx + (id ? 44 : -44), y = (cr.air || fall || st.grab ? cr.y : F(x)) + 8; if (hid) { he(id, cx + (id ? 66 : -66), F(cx + (id ? 66 : -66)) + 9, { pose: 'crouch', vx: 0, mood: 'scared' }); continue; } he(id, x, y, { pose: 'carry', vx: cr.vx, vy: cr.air ? cr.vy : 0, grounded: !cr.air, mood: cr.frozen[id] || st.water ? 'scared' : null }); }
    ctx.save(); ctx.translate(cx, cy + (lift[0] + lift[1]) / 2); ctx.rotate(cr.tilt + (lift[1] - lift[0]) / 130 + (cr.push[0] + cr.push[1] && cr.push[0] !== cr.push[1] && foot ? 0.05 * (cr.push[1] - cr.push[0]) : 0)); ctx.scale(1 + cr.squash * 0.05, 1 - cr.squash * 0.09); blitSprite(P().crumb(), 0, 0); if (st.gold) { const c = raw(); for (let i = 0; i < 11; i++) { c.fillStyle = '#ffe08a'; c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 6 + i * 1.7); const x = -62 + i * 12.4, y = -34 + K.hash(i) * 50, r = 3 + (i % 3); c.beginPath(); for (let j = 0; j < 8; j++) c.lineTo(x + Math.cos(j * 0.7854) * (j & 1 ? r * 0.35 : r), y + Math.sin(j * 0.7854) * (j & 1 ? r * 0.35 : r)); c.closePath(); c.fill(); } c.globalAlpha = 1; }
    if (st.baby && st.state !== 'end') { const u = Math.min(1, st.babyT / 0.55); if (u >= 1) grub(sled ? 4 : 0, hid ? -36 : -40, t, 1, cr.air || sled); } ctx.restore();
    if (st.baby && st.babyT < 0.55 && st.state !== 'end') { const u = st.babyT / 0.55, sx = BABY + 40, sy = F(BABY) - 40; grub(sx + (cx - sx) * u, sy + (cy - 40 - sy) * u - Math.sin(u * Math.PI) * 90, t, 1, true); }
    if (!st.baby && cr.x > BABY - 900) grub(BABY + 40, F(BABY) - 2 - Math.abs(Math.sin(t * 4)) * 8, t, 1.1, true);
    if (sled) for (const id of [0, 1]) { const b = cr.bonk[id] > 0; if (b) { const x = cx - 92 - id * 26, y = (st.up ? cr.y : ground(st, x)) + 8; thread([cx - 60, cy, x + 8, y - 20], 1.8, '#e8d8b0'); he(id, x, y, { pose: 'hang', vx: 0, mood: 'dizzy', hands: [[6, -26], [14, -24]] }); continue; } const dx = id ? 30 : -30, a = cr.tilt, x = cx + dx * Math.cos(a) + 34 * Math.sin(a), y = cy + dx * Math.sin(a) - 34 * Math.cos(a) + (cr.frozen[id] ? 8 : 0); he(id, x, y, cr.frozen[id] ? { pose: 'crouch', vx: 0, mood: 'scared' } : { pose: 'sit', vx: 0, mood: cr.air || st.up ? 'wow' : 'fierce', hands: cr.air || st.up ? [[-15, -27], [15, -27]] : st.zone === 'lake' ? [[12 + Math.sin(t * 9) * 5, -8], [16 + Math.sin(t * 9) * 5, -5]] : [[-12, -6], [14, -8]] }); }
    if (st.state === 'end') { const e = st.endT, u = clamp((e - 1.3) / 0.6, 0, 1), hx = (SH0 + SH1) / 2 + 58, hy = TOP - 74; grub(cx + (hx - cx) * u, cy - 40 + (hy - cy + 40) * u - Math.sin(u * Math.PI) * 90, t, 1.1, u > 0 && u < 1); }
    if (!sled && st.hall < 4) Lumen.lamp(cx, cy - 20, 150, '#ffe0b0', 0.35);
  }
  function water(st, V, t) {
    const X = st.water.x; if (X < V.x - 120) return; const lakeZ = zoneAt(st.cr.x) === 'lake', top = x => { const d = X - x, h = lakeZ ? 40 : 210; return (lakeBed(x) ? LAKE : F0(x)) - h * (1 - Math.exp(-d / 60)) - Math.sin(x * 0.03 - t * 9) * 8 - 6; };
    ANTQ.flood(V, X, top, x => F0(x) + 24, t, slope(X));
    // guards who are now surfers
    for (let i = 0; i < 3; i++) { const x = X - 130 - i * 112; if (x < V.x - 80) continue; ctx.save(); ctx.translate(x, top(x) + 4); ctx.rotate(Math.sin(t * 5 + i) * 0.14 - 0.06 + Math.atan(slope(x)) * 0.7); blitSprite(P().boat(), 0, 0); antLive('soldier', 0, -2, 0.7, 1, t * 5 + i, false); ctx.restore(); }
  }
  function lake(st, V, t, front) {
    const a = 17000, Y = LAKE + 10, k = ANTQ.K, bank = x => Math.max(0, F0(x) + 26 - Y); if (V.x + V.w < a || V.y > LAKE + 200 && !st.up) return; const wet = V.y + V.h > LAKE - 60, x1 = SH1 - 1, m = (SH0 + SH1) / 2, f = x => Y + Math.sin(x * 0.02 + t * 2.4) * 4 + Math.sin(x * 0.051 - t * 1.7) * 2;
    if (!front) { if (wet) MOWQ.deep(a, x1, Y, 110, t, { K: k, bank }); }
    else if (wet) { MOWQ.surface(a, x1, Y, 104, t, { K: k, bank, f }); Lumen.warp(Math.max(a, V.x - 20), LAKE + 8, Math.min(x1, V.x + V.w + 20) - Math.max(a, V.x - 20), 110, 0.9, 'water'); Lumen.lamp(clamp(st.cr.x + 200, a, SH1), LAKE + 40, 330, '#a8dcd8', 0.5); }
    if (V.x + V.w < SH0 - 20) return; // the spout: it boils first, then it goes up
    if (!st.up) { if (front) for (let i = 0; i < 18; i++) { const u = (t * 1.1 + K.hash(i)) % 1, x = m + (K.hash(i + 20) - 0.5) * 250; QWater.foam(x, Y + 6 - Math.sin(u * 3.14) * (14 + K.hash(i + 9) * 40), (10 + K.hash(i + 5) * 14) * (0.6 + 0.4 * Math.sin(u * 3.14)), i, k, 1 - u * u, t + i); } return; }
    if (front === (st.state === 'end')) return; const top = st.up.out ? TOP - Math.max(-60, 150 - (st.up.t - st.up.out) * 130) : st.cr.y + 14; ANTQ.spout(m, 124, LAKE + 60, top, t, V);
  }

  /* ---------- HUD ---------- */
  function hud(st) {
    { const big = hudBig(), fs = big ? 20 : 14, s = fmtTime(G.time); ctx.font = K.FONT(fs); const w = ctx.measureText(s).width + 28, h = big ? 40 : 28; pill(W - HUD.right, 12, w, h, 'right'); text(s, W - HUD.right - 14, 12 + h / 2 + 0.5, fs, st.waiting ? '#aab' : C.paper, 'right', 'body'); }
    HUD.count(0, (c, x, y) => { c.save(); c.scale(0.62, 0.62); blitSprite(P().sugar(), x, y); c.restore(); }, st.sugar, st.total);
    if (st.waiting) K.drawMsg(st, { text: K.BREAK, col: '#ffffff', t: 1, life: 2 }, W - 150); else K.drawMsg(st, st.msg, W - 150);
    if (G.introT > 0 || st.state !== 'go' || st.waiting || st.grab || st.fall) return;
    const pl = plan(st), cr = st.cr, z = zoneAt(cr.x), ask = (id, what, str) => HUD.prompt(id, what, str, { at: [cr.x + (id ? 76 : -76), cr.y - (cr.frozen[id] ? 96 : 124)] }); // (over the crumb, so it never covers it)
    for (const id of [0, 1]) {
      if (pl.act === 'freeze') { if (!cr.frozen[id]) ask(id, 'down', 'Hide!'); }
      else if (pl.act === 'hop' || (z !== 'slide' && z !== 'lake' && pl.next && 'RG'.includes(pl.next.k) && st.clock - (st.block || -9) < 0.6)) ask(id, 'jump', 'Hop together!');
      else if (pl.act === 'wait') { if (cr.push[id] > 0) ask(id, 'down', 'Wait...'); }
      else if (pl.duck[id] && !cr.frozen[id]) ask(id, 'down', 'Duck!');
      else if (pl.hop && cr.x < 10800) ask(id, 'jump', 'Hop!');
      else if (z === 'lake' && !st.up && cr.push[id] <= 0) ask(id, 'right', 'Paddle');
      else if (st.up && !st.up.out && st.up.t < 1.6) ask(id, ['left', 'right'], 'Steer');
      else if (z !== 'slide' && z !== 'lake' && !st.up && cr.push[id] <= 0 && (cr.push[1 - id] > 0 || st.clock < 9 || z === 'parade')) ask(id, 'right', z === 'parade' ? 'Keep walking!' : 'Carry together');
    }
    if (st.water && z !== 'lake' && cr.x - st.water.x < 330) { const u = 1 - (cr.x - st.water.x) / 330; const g = ctx.createLinearGradient(0, 0, 130, 0); g.addColorStop(0, 'rgba(190,236,255,' + 0.5 * u + ')'); g.addColorStop(1, 'rgba(190,236,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 130, H); }
  }

  MODES.antheist = {
    softOf(q, u) { GQ.puffOf(q, u); },
    S, plan, hazards, zoneAt, paintCrumb: c => ANTQ.crumbOf(Quill.raw(c)), test: { FLAGS, F, roof, start },
    medals: { bronze: 'Carry the crumb out of the ant hill', goals: [
      { key: 'time', gold: S.goldT, silver: S.silverT },
      { key: 'caught', gold: 1, silver: 5, text: n => (!n ? 'Never caught' : n === 1 ? 'Caught at most once' : `Caught at most ${n} times`), gap: (v, n) => { const d = Math.max(1, Math.ceil(v - n)); return `caught ${d} fewer time${d === 1 ? '' : 's'}`; } },
      { key: 'sugar', gold: 0.75, more: true, pct: true, word: 'the sugar' },
    ] },
    medalValues() { const st = G.mst, s = st.stats; return s ? { caught: s.caught, sugar: st.sugar / (st.total || 1) } : {}; },
    setup(st, L) { st.stats = { caught: 0, hops: 0, big: 0, ducks: 0, bumps: 0, falls: 0, soaked: 0, scrapes: 0, fooled: 0, helps: 0 }; st.inT = [G.time, G.time]; st.personT = G.time; for (const row of L.grid) row.fill('.'); start(st); if (this.testX) { st.cr.x = this.testX; st.cr.y = F(this.testX); for (const x of FLAGS) if (x < this.testX) st.cp = x; if (this.testX > BABY) { st.baby = 1; st.babyT = 9; } if (this.testX > 8100) st.roar = 9; mirror(st); } },
    step(dt) { tick(G.mst, dt); },
    // everything that turns up later, for the painters in the background
    pictures() { const Q = ANTQ, p = Q.pic; for (const h of HALLS) for (const i of [0, 1, 2]) p.root(i, h.scene); for (const i of [0, 1, 2]) { p.hang(i); Q.ant('worker', i); } for (const i of [0, 1, 2, 3, 4, 5]) p.load(i); for (const v of [0, 9]) Q.ant('soldier', v); for (const b of [false, true]) { p.flag(b); p.lamp(b); p.grub(b); } p.sign('KEEP IN STEP'); p.seat(); p.boat(); p.skater(); p.heart(); p.crumb(); p.sugar(); Q.bed(); Q.queen(); Q.queenHead(); Q.bust(); GQ.puffs('steam', 'dust', 'water'); GARD.wings(); for (const w of [80, 96]) { QWater.sheet(w, Q.K); QWater.veil(w, Q.K); } },
    backdrop() { const st = G.mst; if (!st.c) return false; backdrop(st); return true; },
    draw() { const st = G.mst; if (!st.c) return; Lumen.look({ day: (st.hall === 4 ? 0.78 : 0.68) + 0.3 * (st.out || 0) }); draw(st); K.hide(st); },
    drawTop() { const st = G.mst; K.unhide(st); if (!st.c) return; K.drawParts(st, 0); for (const q of st.pops) wordPop(q); },
    hud() { const st = G.mst; if (st.c) hud(st); },
    stats() {
      const st = G.mst, s = st.stats; if (!s) return [];
      const out = [{ label: 'Sugar cubes', value: st.sugar + ' of ' + st.total }, { label: 'Caught', value: String(s.caught) }, { label: 'Big hops together', value: String(s.big) }];
      out.push(s.fooled > 2 ? '★ Guards fooled: ' + s.fooled + '. "Just a crumb..."' : s.scrapes ? 'Scrapes heard by the ants: ' + s.scrapes + '. Carry it together to stay quiet!' : 'Not one scrape all the way: perfect teamwork!'); if (s.soaked) out.push('Soaked by the flood: ' + s.soaked + (s.soaked === 1 ? ' time' : ' times')); const hl = K.helpLine(s.helps); if (hl) out.push(hl); return out;
    },
  };

  /* ---------- the level ---------- */
  SHRUNK.defs.antheist = {
    name: 'Ant Hill Heist', recordName: 'Ant Hill Heist 2', world: 30, drawn: true, kind: 'team', mode: 'antheist', ownStep: true, ownHUD: true, noFalls: true, big: true,
    cam: { zoom: 1.34, min: 0.86, look: 120, pad: [180, 120], y: 0.62, leash: false },
    legend: {
      pip: '<kbd>A</kbd><kbd>D</kbd> carry <kbd>S</kbd> hide <kbd>W</kbd> hop',
      bo: '<kbd>←</kbd><kbd>→</kbd> carry <kbd>↓</kbd> hide <kbd>↑</kbd> hop',
      pad: 'stick carries, down hides, <span data-glyph="a"></span> hops,',
    },
    tip: 'Carry the crumb together. When a guard\'s light comes over you, both hide under it!',
    theme: { life: '', motes: 'dust' }, scenes: ['antHall', 'antNursery', 'antQueen', 'antFlood', 'gdnSunset'], switches: {}, signs: [],
    map: (() => { const r = '.'.repeat(COLS), m = Array(ROWS).fill(r); m[28] = '.......1.2' + r.slice(10); return m; })(),
  };

  /* ---------- sounds ---------- */
  Object.assign(Sfx.extra, {
    antheistHush(p) { this.tone(p ? 600 : 680, 0.06, 'sine', 0.02, p ? 420 : 480); },
    antheistHup(p) { this.tone(p ? 330 : 380, 0.1, 'triangle', 0.04, p ? 520 : 600); },
    antheistHeave() { this.tone(300, 0.16, 'sawtooth', 0.03, 620); this.tone(620, 0.12, 'triangle', 0.04, 900, 0.05); },
    antheistScrape() { this.tone(140, 0.22, 'sawtooth', 0.035, 110); this.noise(0.24, { f: 1500, to: 700, vol: 0.05 }); },
    antheistWake() { this.tone(300, 0.12, 'square', 0.035, 600); this.tone(600, 0.16, 'square', 0.035, 900, 0.12); },
    antheistSniff() { [900, 1100].forEach((f, i) => this.tone(f, 0.04, 'sine', 0.02, f * 0.9, i * 0.07)); },
    antheistGotcha() { this.tone(180, 0.25, 'sawtooth', 0.05, 90); this.tone(1200, 0.08, 'square', 0.03, 600, 0.02); },
    antheistDrum() { [0, 0.22, 0.6, 0.82].forEach(d => this.tone(70, 0.12, 'sine', 0.1, 50, d)); },
    antheistFlag() { this.tone(660, 0.08, 'triangle', 0.03); this.tone(880, 0.12, 'triangle', 0.03, null, 0.07); },
    antheistFanfare() { [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.055, null, i * 0.11)); },
    antheistSugar() { const k = Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][G.antCombo || 0] / 12); this.tone(660 * k, 0.06, 'triangle', 0.045, 700 * k); this.tone(1320 * k, 0.1, 'sine', 0.025, null, 0.03); },
    antheistLand() { this.noise(0.12, { f: 420, to: 140, vol: 0.08 }); this.tone(110, 0.1, 'sine', 0.06, 60); },
    antheistBump() { this.noise(0.2, { f: 900, to: 200, vol: 0.12 }); this.tone(150, 0.16, 'square', 0.04, 70); },
    antheistBonk() { this.tone(420, 0.09, 'square', 0.045, 180); this.tone(240, 0.14, 'triangle', 0.05, 120, 0.03); },
    antheistFall() { this.tone(700, 0.45, 'sine', 0.05, 160); },
    antheistPaddle() { this.noise(0.14, { f: 900, to: 380, vol: 0.05 }); },
    antheistSplash() { this.noise(0.4, { f: 1500, to: 300, vol: 0.13 }); this.tone(500, 0.2, 'sine', 0.04, 160); },
    antheistBaby() { this.tone(900, 0.1, 'sine', 0.05, 1300); this.tone(1200, 0.14, 'sine', 0.05, 1600, 0.12); },
    antheistRoar() { this.tone(110, 1.1, 'sawtooth', 0.11, 62); this.tone(164, 1, 'square', 0.05, 82, 0.03); this.noise(1.2, { f: 500, to: 120, vol: 0.16 }); },
    antheistFlood() { this.noise(2, { f: 300, to: 1100, vol: 0.18 }); this.tone(60, 1.4, 'sine', 0.13, 38); },
    antheistSpout() { this.noise(2.6, { f: 500, to: 2400, vol: 0.12 }); this.tone(200, 2.2, 'sine', 0.05, 900); },
    antheistPop() { this.noise(0.6, { f: 1800, to: 500, vol: 0.14 }); [523, 784, 1047].forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.05, null, i * 0.07)); },
    antheistRise() { this.tone(90, 0.7, 'sawtooth', 0.05, 160); this.noise(0.6, { f: 240, to: 700, vol: 0.08 }); },
  });
})();
