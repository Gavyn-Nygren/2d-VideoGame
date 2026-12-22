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
   Rules use st.clock and K.hash only. Art: ant-art.js (ANTS). Ground: F(x) floor, R(x) roof, painted in pieces. */
(() => {
  const K = SHRUNK, TAU = Math.PI * 2, COLS = 700, ROWS = 126;
  const S = {
    walk: 188, drag: 64, dragNoise: 0.5, noiseR: 340, half: 70, carry: 44, front: 1.1, g: 1250, hop1: 330, hop2: 500, hopWin: 0.32,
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
  const FLAGS = [240, 1330, 2360, 3180, 3960, 4600, 6080, 6820, 8060], BABY = 3420;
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
    st.mix = Math.min(1, st.mix + dt * 0.8);
    if (st.up) spout(st, dt, live); else if (!st.waiting && !st.fall && !st.grab) carry(st, dt, live);
    for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; }
    if (!st.waiting) guards(st, dt, live);
    if (st.grab) { const g = st.grab; g.t += dt; if (g.t > 0.35) { const u = clamp((g.t - 0.35) / (S.grabT - 0.35), 0, 1), e = u * u * (3 - 2 * u); cr.x = g.x + (st.cp - g.x) * e; cr.y = F(cr.x); } if (g.t >= S.grabT) { st.grab = null; st.calm = S.calm; cr.vx = 0; cr.x = st.cp; FX.dust(cr.x, F(cr.x), 0, 12); Sfx.play('shrunkThud'); } }
    if (st.fall) { const f = st.fall; f.t += dt; const u = clamp(f.t / 0.95, 0, 1); cr.x = f.x + (f.to - f.x) * u * u * (3 - 2 * u); cr.y = f.y + (F(f.to) - f.y) * u + 60 * Math.sin(Math.min(1, u * 2.4) * Math.PI) - 90 * Math.sin(clamp(u * 1.4 - 0.4, 0, 1) * Math.PI); cr.vx = 0; if (u >= 1) { st.fall = null; cr.y = F(cr.x); if (zoneAt(cr.x) === 'slide') cr.vx = 260; } }
    if (live) { take(st); for (const x of FLAGS) if (cr.x > x && x > st.cp) { st.cp = x; st.since = 0; if (st.gold) st.gold = false; if (x > 300) { Sfx.play('antheistFlag'); FX.leaves(x, F(x) - 60, 8); FX.ring(x, F(x) - 60, 40, '#a8f08a', 4, 0.35); } } story(st, dt); }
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
      const want = down2 ? 0 : both ? S.walk * cr.push[0] * (st.calm > 0 ? 1.1 : 1) : one ? S.drag * one : 0; cr.vx = approach(cr.vx, want, dt * (cr.air ? 620 : 900));
      if (live && !cr.air && one && !both && !down2) { cr.drag += dt; if (cr.drag > S.dragNoise) { cr.drag = 0; st.stats.scrapes++; noise(st, cr.x - one * 60, 1); Sfx.play('antheistScrape'); K.pop(st, cr.x, cr.y - 130, 'Scraaape...', '#ffd0a0', 17); FX.dust(cr.x - one * 60, F(cr.x - one * 60), -one, 6); } } else if (both) cr.drag = 0;
      if (Math.abs(cr.vx) > 90 && !cr.air) { st.stepT = (st.stepT || 0) - dt; if (st.stepT <= 0) { st.stepT = 0.17; st.foot = !st.foot; FX.dust(cr.x + (st.foot ? 42 : -42), F(cr.x) + 8, -1, 1); } }
    } else if (sled) {
      const want = S.slide + slope(cr.x) * 330; cr.vx += (want - cr.vx) * Math.min(1, dt * 1.7); if (!cr.air) { st.stepT = (st.stepT || 0) - dt; if (st.stepT <= 0) { st.stepT = 0.045; FX.dust(cr.x - 60, F(cr.x - 60) + 6, -1, 2); FX.splash(cr.x - 64, F(cr.x - 64), 0.12, '#bfe6f8'); } }
    } else { const pd = Math.max(0, cr.push[0]) + Math.max(0, cr.push[1]); cr.vx += (S.boat + pd * 62 - cr.vx) * Math.min(1, dt * 1.8); if (pd && !cr.air) { st.stepT = (st.stepT || 0) - dt; if (st.stepT <= 0) { st.stepT = 0.34; st.foot = !st.foot; FX.splash(cr.x + (st.foot ? 60 : -60), LAKE, 0.3); Sfx.play('antheistPaddle'); } } }
    let nx = clamp(cr.x + cr.vx * dt, 200, SH0 + 160);
    // what is in the way
    for (const q of st.c.things) {
      if (q.x > nx + 200 || (q.x1 || q.x) < nx - 260) continue;
      if ((q.k === 'R' || q.k === 'B') && !q.off) {
        const h = ground(st, q.x) - cr.y; if (q.k === 'B' ? h > 26 : h > 30) { if (foot && cr.x < q.x && nx + S.half > q.x - 14) cr.over = q.i; continue; } if (foot && cr.over === q.i) continue;   // (its front end is over: the rest swings after it)
        if (foot) { if (cr.x < q.x && nx + S.half > q.x - 12) { nx = Math.min(cr.x, q.x - S.half - 12); if (cr.vx > 40) { cr.shake = 0.2; if (!cr.air) Sfx.play('shrunkThud'); } cr.vx = Math.min(cr.vx, 0); st.block = st.clock; } else if (cr.x > q.x && nx - S.half < q.x + 12 && cr.vx < 0) { nx = Math.max(cr.x, q.x + S.half + 12); cr.vx = 0; } }
        else if (Math.abs(nx - q.x) < 46 && cr.last !== q.i) { cr.last = q.i; cr.vx *= 0.52; cr.vy = -250; cr.air = true; cr.shake = 0.35; st.stats.bumps++; FX.hit(q.x - 20, ground(st, q.x) - 18, { k: 0.8 }); Sfx.play('antheistBump'); K.pop(st, cr.x, cr.y - 120, q.k === 'B' ? 'Oi!' : 'Oof!', '#ffffff', 22); rumble(0, 0.4, 0.5, 140); rumble(1, 0.4, 0.5, 140); if (q.k === 'R') { q.off = st.clock; FX.shards(q.x, F(q.x) - 18, 10, ['#8a6040', '#c09060', '#5a3c26'], 300); } }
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
    else if (!cr.big && cr.hopper !== id && late < S.hopWin) { cr.big = true; if (zoneAt(cr.x) === 'slide') cr.vy -= (S.hop2 - S.hop1) * 0.86; else cr.vy = -Math.sqrt(Math.max(S.hop1 * S.hop1, S.hop2 * S.hop2 - 2 * S.g * Math.max(0, ground(st, cr.x) - cr.y))); st.stats.big++; Sfx.play('antheistHeave'); FX.ring(cr.x, cr.y + 10, 60, '#fff0c0', 4, 0.3); if (cr.x < 9000) K.pop(st, cr.x, cr.y - 124, 'HUP!', '#ffe07a', 24); }
  }
  const noise = (st, x, k) => { st.noise.push({ x, y: F(x), t: 0 }); for (const g of st.c.guards) if (Math.abs(g.x - x) < S.noiseR * k && g.awake <= 0) { g.awake = S.wakeT; g.said = false; Sfx.play('antheistWake'); K.pop(st, g.x, F(g.x) - 120, 'HUH?!', '#ffb0a0', 22); } };

  /* ---------- who is looking ---------- */
  function antAt(q, ahead) { let x = q.x, f = q.face, p = q.pause, t = ahead; while (t > 0) { if (p > 0) { const u = Math.min(p, t); p -= u; t -= u; if (p <= 0) f = -f; continue; } const end = f > 0 ? q.b : q.a, d = Math.abs(end - x), u = Math.min(t, d / q.v); x += f * q.v * u; t -= u; if (t > 0) p = S.turn; } return { x, face: f }; }
  const eye = (st, g, ahead = 0) => { const u = (st.clock + ahead + g.ph) % S.eyePer, a = S.eyePer - S.eyeOn; return u > a ? 2 : u > a - S.eyeWarn ? 1 : 0; };                      // 2 open, 1 snorting
  const marching = (st, s, ahead = 0) => (st.clock + ahead + s.ph) % s.per < s.dur, marchSoon = (st, s) => !marching(st, s) && marching(st, s, 1.4);
  const queenAt = (st, ahead = 0) => S.queenX + Math.sin((st.clock + ahead) * 0.62) * S.queenW;
  // every light that would see a crumb, `t` s from now: [from, to, whose]
  function hazards(st, t = 0) {
    const out = [], k = st.gold ? 0.62 : 1, c = st.c, x = st.cr.x;
    for (const q of c.ants) if (Math.abs(q.x - x) < 700 && q.fool <= t) { const a = antAt(q, t), m = a.x + a.face * S.ahead; out.push([m - S.light * k, m + S.light * k, q]); }
    for (const g of c.guards) if (Math.abs(g.x - x) < 500) { if (g.awake > t) out.push([g.x - S.eyeR * 1.15 * k, g.x + S.eyeR * 1.15 * k, g]); else if (eye(st, g, t) === 2) out.push([g.x - S.eyeR * k, g.x + S.eyeR * 0.6 * k, g]); }
    for (const s of c.shafts) if (Math.abs(s.x - x) < 500 && marching(st, s, t)) out.push([s.x - S.shaftR, s.x + S.shaftR, s]);
    if (x > 6800 && x < 8060 && !st.roar) { const m = queenAt(st, t); out.push([m - S.queenR * k, m + S.queenR * k, st.queen || (st.queen = { kind: 'queen', sus: 0 })]); }
    return out;
  }
  function guards(st, dt, live) {
    const c = st.c, cr = st.cr, hid = cr.frozen[0] && cr.frozen[1] && !cr.air, a = cr.x - S.half, b = cr.x + S.half, moving = Math.abs(cr.vx) > 24 || cr.air; let seen = null;
    for (const q of c.ants) { q.t += dt; q.fool = Math.max(0, q.fool - dt); if (q.sus > 0.05 && !hid) { continue; } if (q.pause > 0) { q.pause -= dt; if (q.pause <= 0) q.face = -q.face; } else { q.x += q.face * q.v * dt; if (q.face > 0 ? q.x >= q.b : q.x <= q.a) { q.x = q.face > 0 ? q.b : q.a; q.pause = S.turn; } } }
    for (const g of c.guards) if (g.awake > 0) { g.awake -= dt; g.face = cr.x > g.x ? 1 : -1; if (g.awake <= 0) K.pop(st, g.x, F(g.x) - 100, 'zzz...', '#cfe0ff', 18); } else g.face = -1;
    const on = new Set(); if (live && st.calm <= 0) for (const [x0, x1, q] of hazards(st)) if (b > x0 && a < x1) { on.add(q); if (hid) { q.sus = Math.max(0, q.sus - dt * 1.4); q.look = (q.look || 0) + dt; if (q.look > 0.45 && q.kind === 'ant' && q.fool <= 0) { q.fool = S.foolT; q.look = 0; st.stats.fooled++; Sfx.play('antheistSniff'); K.pop(st, q.x, roof(q.x) + 130, 'Just a crumb...', '#d9ffd0', 18); } } else { const was = q.sus; q.sus += dt / (moving ? S.susMove : S.susStand) * (q.kind === 'shaft' ? 1.6 : 1); if (was < 0.15 && q.sus >= 0.15) Sfx.play('antheistSniff'); if (q.sus >= 1) seen = q; } }
    // the parade: whoever does not walk stands out
    if (st.zone === 'parade' && live && st.calm <= 0) for (const q of c.insp) if (Math.abs(q.x - cr.x) < S.inspR) { on.add(q); if (cr.vx < 80 && !cr.air) { q.sus += dt / 0.95; if (q.sus >= 1) seen = q; } else q.sus = Math.max(0, q.sus - dt * 2); }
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
    if (!st.roar && cr.x > 8090) { st.roar = 0.001; Sfx.play('antheistRoar'); fxShake(0.7); Cam.punch(-0.06); Lumen.flash('#ff8a5a', 0.35); K.pop(st, 7880, F(7880) - 330, 'WHO TOOK MY COOKIE?!', '#ffcf5a', 40); rumble(0, 0.8, 0.9, 500); rumble(1, 0.8, 0.9, 500); }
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

  /* ---------- painting the hill in pieces ---------- */
  const SKIN = { antHall: { hi: '#8a5a36', lo: '#3a2018', lite: '#f0c890', root: '#a98256', stone: ['#a08c78', '#7d6a5c', '#b59a7c'], path: ['#5a3826', '#a87446', '#d8a468'], deep: '#2c1812' }, antNursery: { hi: '#7d5668', lo: '#2f1e30', lite: '#ffd0d8', root: '#a890a0', stone: ['#a898a8', '#80707f', '#c0aab4'], path: ['#523646', '#9a6c7c', '#d0a0a4'], deep: '#281a2a' }, antQueen: { hi: '#4a6e6c', lo: '#142a32', lite: '#cfeee0', root: '#8fae9c', stone: ['#8aa4a4', '#647e80', '#b8c8bc'], path: ['#24444a', '#5c8a84', '#a8c8ac'], deep: '#10222a' }, antFlood: { hi: '#4a6070', lo: '#141e2c', lite: '#cfe8f8', root: '#8a9aa4', stone: ['#8898a4', '#5f7080', '#a8b8c0'], path: ['#26384a', '#56788c', '#96b8c4'], deep: '#101824' } };
  const pieces = new Map(), PW2 = 480;
  KEPT.push(pieces);
  const skinAt = x => { let i = 0; for (let k = 0; k < HALLS.length; k++) if (x >= HALLS[k].x) i = k; return SKIN[HALLS[i].scene]; }, seamAt = n => HALLS.find(h => h.x > 0 && Math.floor(h.x / PW2) === n);
  const inHole = x => THINGS.some(q => q[0] === 'G' && x > q[1] && x < q[2]);
  function piece(n) {
    const res = Math.min(2.2, Math.max(1, canvas.width / W * 1.15)), key = n + '|' + res; let q = pieces.get(key); if (q) { pieces.delete(key); pieces.set(key, q); return q; }
    const x0 = n * PW2, x1 = x0 + PW2 + 2; let top = 1e9, bot = -1e9; for (let x = x0 - 20; x <= x1 + 20; x += 10) { top = Math.min(top, x > SH1 - 20 ? TOP : roof(x)); bot = Math.max(bot, F0(x)); } top -= 260; bot += 270; if (x1 > 18200) top = TOP - 190; if (x0 > SH1 + 500) bot = TOP + 420;
    const k = bot - top > 1300 ? Math.min(res, 1.35) : res, cv = document.createElement('canvas'); cv.width = Math.ceil((x1 - x0) * k); cv.height = Math.ceil((bot - top) * k); const c = cv.getContext('2d'); c.scale(k, k); c.translate(-x0, -top); const seam = seamAt(n); paintPiece(c, x0, x1, top, bot, skinAt(seam ? seam.x - 5 : (x0 + x1) / 2));
    if (seam) { const c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height; const d = c2.getContext('2d'); d.scale(k, k); d.translate(-x0, -top); paintPiece(d, x0, x1, top, bot, skinAt(seam.x + 5)); d.globalCompositeOperation = 'destination-in'; const g = d.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); d.fillStyle = g; d.fillRect(x0, top, x1 - x0, bot - top); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(c2, 0, 0); } q = { cv, x0, top, w: x1 - x0, h: bot - top }; pieces.set(key, q); while (pieces.size > 9) pieces.delete(pieces.keys().next().value); return q;
  }
  function paintPiece(c, xa, xb, top, bot, P) {
    const dk = Brush.dark(P.lo, 0.3), step = 12, xs = []; for (let x = xa - 24; x <= xb + 24; x += step) xs.push(x);
    const each = (every, sd, fn) => { for (let i = Math.floor((xa - 90) / every); i * every < xb + 90; i++) { const R = Brush.rng((i + 9000) * 13 + sd); fn(i * every + R(0, every), R, i); } };
    const outside = xb > 18240, hasRoof = xa < SH0 + 10;
    if (hasRoof) { // the roof, with a darker rim behind it
      const cut = Math.min(xb + 24, SH0); const up = d => { c.beginPath(); c.moveTo(xa - 24, top - 5); for (const x of xs) if (x <= cut) c.lineTo(x, roof(x) + d(x)); c.lineTo(cut, roof(cut) + d(cut)); c.lineTo(cut, top - 5); c.closePath(); };
      c.fillStyle = dk; up(x => 26 + Math.sin(x * 0.04) * 8 + Math.sin(x * 0.11) * 4); c.fill(); const rTop = outside ? TOP : top; if (outside) { c.save(); c.beginPath(); c.rect(xa - 30, TOP, xb - xa + 60, 5000); c.clip(); }
      ANTS.earth(c, () => up(() => 0), P, [xa - 24, rTop - 5, cut, Math.max(roof(xa), roof(xb), roof((xa + xb) / 2)) + 40], (x, d) => roof(x) - d, 5); c.save(); up(() => 0); c.clip(); c.strokeStyle = 'rgba(14,4,12,0.5)'; c.lineWidth = 30; c.beginPath(); for (const x of xs) c.lineTo(x, roof(x) + 8); c.stroke(); c.restore();
      c.strokeStyle = Brush.a(P.lite, 0.28); c.lineWidth = 2; c.beginPath(); for (const x of xs) if (x <= cut) c.lineTo(x, roof(x) - 1); c.stroke(); if (outside) c.restore();
      each(66, 21, (x, R) => { if (x > SH0 - 30) return; const y = roof(x) - 6, l = R(24, 96); c.lineCap = 'round'; for (const [w, col, o] of [[R(4, 7), Brush.dark(P.root, 0.5), 1], [R(2, 3.6), P.root, 0]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x + o, y); c.bezierCurveTo(x + 10, y + l * 0.35, x - 12, y + l * 0.7, x + 5, y + l); c.stroke(); } });
    }
    if (xa < SH1) { // the floor under the path, with holes in it
      const fl = (d, end = true) => { c.beginPath(); for (const x of xs) c.lineTo(x, F0(x) + d); if (end) { c.lineTo(xb + 24, bot + 5); c.lineTo(xa - 24, bot + 5); c.closePath(); } };
      // a ridge behind, so the floor has depth
      c.fillStyle = dk; c.beginPath(); for (const x of xs) c.lineTo(x, F0(x) - 20 + Math.sin(x * 0.03) * 7 + Math.sin(x * 0.083) * 4); for (let i = xs.length - 1; i >= 0; i--) c.lineTo(xs[i], F0(xs[i]) + 30); c.closePath(); c.fill();
      each(118, 31, (x, R, i) => { if (inHole(x) || lakeBed(x) || Math.abs(x - 3700) < 90 || Math.abs(x - 2790) < 90) return; const y = F0(x) - 4, k = i % 4, h = R(26, 58); if (k === 0) GDN.shroom(c, x, y, h, { cap: R.pick(['#ffb45a', '#8fe0d0', '#ff8fae']) }, i & 63); else if (k === 1) Brush.rock(c, x, y, h * 0.7, { mid: P.stone[0], moss: '#7f9a60' }, i & 63); else if (k === 2) GDN.moss(c, x - 40, x + 40, q => F0(q) - 2, 16, '#7d9a5a', i & 63); else if (P === SKIN.antQueen || P === SKIN.antHall) ANTS.crystal(c, x, y + 4, h * 0.8, P === SKIN.antQueen ? '#ffe2a0' : '#e8d0a8', i & 7); });
      ANTS.earth(c, () => fl(10), P, [xa - 24, Math.min(F0(xa), F0(xb)) - 30, xb + 24, bot], (x, d) => F0(x) + 10 + d, 9);
      // the path: trodden earth with a lit front edge
      c.save(); c.beginPath(); for (const x of xs) c.lineTo(x, F0(x) - 8 + Math.sin(x * 0.05) * 1.5); for (let i = xs.length - 1; i >= 0; i--) c.lineTo(xs[i], F0(xs[i]) + 22 + Math.sin(xs[i] * 0.045 + 2) * 3); c.closePath(); c.fillStyle = P.path[0]; c.fill(); c.clip();
      for (const [a, b, col, al] of [[-5, 18, P.path[1], 1], [-1, 12, P.path[2], 0.5]]) { c.globalAlpha = al; c.fillStyle = col; c.beginPath(); for (const x of xs) c.lineTo(x, F0(x) + a + Math.sin(x * 0.06 + a) * 1.6); for (let i = xs.length - 1; i >= 0; i--) c.lineTo(xs[i], F0(xs[i]) + b + Math.sin(xs[i] * 0.05 + b) * 2); c.closePath(); c.fill(); } c.globalAlpha = 1;
      each(5, 41, (x, R) => { c.fillStyle = R() < 0.5 ? 'rgba(20,6,14,0.35)' : Brush.a(P.lite, 0.5); circleOn(c, x, F0(x) + R(-6, 20), R(0.5, 1.7)); c.fill(); }); each(40, 42, (x, R) => { c.fillStyle = R.pick(P.stone); c.beginPath(); c.ellipse(x, F0(x) + R(-4, 18), R(2, 5), R(1.4, 2.8), 0, 0, 6.3); c.fill(); }); c.restore();
      c.strokeStyle = 'rgba(14,4,12,0.4)'; c.lineWidth = 5; c.beginPath(); for (const x of xs) c.lineTo(x, F0(x) + 25 + Math.sin(x * 0.045 + 2) * 3); c.stroke();
      for (const q of THINGS) if (q[0] === 'G' && q[2] > xa - 60 && q[1] < xb + 60) { const [, a, b] = q, y = F0((a + b) / 2); c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(a, F0(a) - 40); c.bezierCurveTo(a + 16, y + 60, a - 10, y + 150, a + 14, bot + 10); c.lineTo(b - 14, bot + 10); c.bezierCurveTo(b + 10, y + 150, b - 16, y + 60, b, F0(b) - 40); c.closePath(); c.fill(); c.globalCompositeOperation = 'destination-over'; const h = c.createLinearGradient(0, y, 0, y + 240); h.addColorStop(0, Brush.dark(P.lo, 0.2)); h.addColorStop(1, '#0a0610'); c.fillStyle = h; c.fillRect(a - 20, y - 6, b - a + 40, 400); c.globalCompositeOperation = 'source-over'; c.strokeStyle = Brush.a(P.lite, 0.6); c.lineWidth = 3; for (const [e, s] of [[a, 1], [b, -1]]) { c.beginPath(); c.moveTo(e, F0(e) - 4); c.bezierCurveTo(e + 16 * s, y + 60, e - 10 * s, y + 150, e + 14 * s, bot); c.stroke(); } c.restore(); }
    }
    if (outside) { // up top: the hill in the garden, and the spout's two walls
      const wall = (x0, x1) => { if (x1 < xa - 30 || x0 > xb + 30) return; const a = Math.max(x0, xa - 30), b = Math.min(x1, xb + 30), f = x => (x0 > SH0 ? F(x) : TOP + Math.sin(x * 0.012) * 9); const Pp = SKIN.antHall; ANTS.earth(c, () => { c.beginPath(); for (let x = a; x < b; x += 10) c.lineTo(x, f(x)); c.lineTo(b, f(b)); c.lineTo(b, x0 > SH0 ? bot + 5 : roof(Math.min(b, SH0)) + 6); c.lineTo(a, x0 > SH0 ? bot + 5 : roof(a) + 6); c.closePath(); }, Pp, [a, TOP - 40, b, bot], (x, d) => f(x) + d, 13); c.fillStyle = '#5f8f3a'; Brush.grass(c, a, b, x => f(x) + 4, 20, ['#3f8a3c', '#62ae48', '#b4d85a'], 5); Brush.flowers(c, a, b, x => f(x) + 2, ['#ffffff', '#ffd447', '#ff9fb8'], 3, 80, 1.4); };
      if (xa < SH0) { c.save(); c.beginPath(); c.rect(xa - 30, 0, SH0 - xa + 30, 9000); c.clip(); c.globalCompositeOperation = 'source-over'; wall(18200, SH0); c.restore(); } wall(SH1, 30000);
      for (const [e, s] of [[SH0, -1], [SH1, 1]]) if (e > xa - 40 && e < xb + 40) { const g = c.createLinearGradient(e, 0, e + s * 46, 0); g.addColorStop(0, 'rgba(210,240,255,0.5)'); g.addColorStop(1, 'rgba(210,240,255,0)'); c.fillStyle = g; c.fillRect(Math.min(e, e + s * 46), TOP, 46, (s < 0 ? roof(SH0) : bot) - TOP); }
    }
  }

  /* ---------- live drawing ---------- */
  const spr = (k, w, h, ox, oy, fn, z = 1.4) => artSprite('ant' + k, w, h, ox, oy, fn, z);
  const SPR = { soldier: () => spr('sol', 150, 100, 78, 88, c => ANTS.body(c, 'soldier')), worker: () => spr('wor', 150, 100, 78, 88, c => ANTS.body(c, 'worker')), qBody: () => spr('qb', 480, 280, 336, 250, ANTS.queenBody, 1), qHead: () => spr('qh', 220, 230, 110, 140, ANTS.queenHead, 1.2),
    sugar: () => spr('sug', 34, 34, 17, 17, c => { c.save(); c.rotate(0.3); for (const [f, col] of [[[[-10, -4], [0, -11], [10, -4], [0, 3]], '#ffffff'], [[[-10, -4], [0, 3], [0, 13], [-10, 6]], '#c4dcec'], [[[10, -4], [0, 3], [0, 13], [10, 6]], '#e6f2fa']]) { c.fillStyle = col; c.beginPath(); f.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill(); } c.strokeStyle = 'rgba(120,150,180,0.7)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-10, -4); c.lineTo(0, -11); c.lineTo(10, -4); c.lineTo(10, 6); c.lineTo(0, 13); c.lineTo(-10, 6); c.closePath(); c.moveTo(-10, -4); c.lineTo(0, 3); c.lineTo(10, -4); c.moveTo(0, 3); c.lineTo(0, 13); c.stroke(); c.restore(); }, 1.6),
    crumb: () => spr('crumb', 170, 92, 85, 50, paintCrumb, 1.8), root: s => spr('root' + s, 110, 84, 55, 66, c => { for (const [w, col, o] of [[20, '#3a2214', 2], [15, '#7d5636', 0], [5, '#c09462', -4]]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(-40, 14 + o * 0.4); c.bezierCurveTo(-24, -44 + o, 20, -48 + o, 38, 14 + o * 0.4); c.stroke(); } c.strokeStyle = '#7d5636'; c.lineWidth = 6; c.beginPath(); c.moveTo(-6, -30); c.quadraticCurveTo(-16, -46, -30, -48); c.stroke(); GDN.moss(c, -20, 16, x => -31 + x * x * 0.018, 11, '#86ab56', 3); Brush.leaf(c, 6, -36, 18, -0.9, '#8fc45a'); }), hang: s => spr('hang' + s, 120, 460, 60, 440, c => { for (const [w, col, o] of [[26, '#2e1a12', 3], [20, '#6f4a30', 0], [6, '#b88a5c', -6]]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10 + o, -440); c.bezierCurveTo(26 + o, -300, -26 + o, -160, 4 + o, -16); c.stroke(); } for (let i = 0; i < 7; i++) { c.strokeStyle = '#8a6240'; c.lineWidth = 3; const y = -60 - i * 52; c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo((i & 1 ? 1 : -1) * 22, y + 10, (i & 1 ? 1 : -1) * 32, y + 30); c.stroke(); } circleOn(c, 4, -14, 17); c.fillStyle = '#5a3a26'; c.fill(); circleOn(c, 6, -17, 13); c.fillStyle = '#8a6040'; c.fill(); GDN.moss(c, -12, 20, () => -26, 10, '#86ab56', s); }, 1.2),
    flag: () => spr('flag', 60, 100, 14, 94, c => { Brush.beam(c, 0, 2, 0, -84, 5, '#a07848', 2); Brush.leaf(c, 0, -80, 42, 0.18, '#6fc04e'); Brush.leaf(c, 0, -72, 26, 0.5, '#4f9f45'); }), can: () => spr('can', 520, 420, 430, 60, c => { c.save(); c.translate(-170, 330); c.rotate(0.5); GDN.can(c, 0, 0, 330, '#58a8b8'); c.restore(); }, 1) };
  function paintCrumb(c) {
    const w = 142, h = 58, R = Brush.rng(8); c.lineJoin = 'round'; const edge = () => { c.beginPath(); c.moveTo(-w / 2 + 3, h / 2); for (const [x, y] of [[-73, 16], [-66, 8], [-72, -4], [-64, -12], [-60, -22]]) c.lineTo(x, y); c.bezierCurveTo(-34, -46, 32, -48, 60, -24); for (const [x, y] of [[72, -14], [64, -4], [73, 8], [66, 17], [70, h / 2]]) c.lineTo(x, y); c.closePath(); };
    const g = c.createLinearGradient(-20, 34, 24, -40); g.addColorStop(0, '#9a5a24'); g.addColorStop(0.5, '#d6924a'); g.addColorStop(1, '#f6c878'); c.fillStyle = g; edge(); c.fill(); c.strokeStyle = '#6a3a16'; c.lineWidth = 3; c.stroke(); c.save(); edge(); c.clip();
    c.fillStyle = 'rgba(255,226,160,0.5)'; c.beginPath(); c.ellipse(6, -36, 62, 11, 0, 0, 6.3); c.fill(); for (let i = 0; i < 260; i++) { const x = R(-74, 74), y = R(-44, 30); c.fillStyle = R() < 0.5 ? 'rgba(110,58,20,0.28)' : 'rgba(255,232,180,0.4)'; c.beginPath(); c.ellipse(x, y, R(0.6, 2.4), R(0.5, 1.7), 0, 0, 6.3); c.fill(); }
    for (const pts of [[[-40, -8], [-28, -2], [-24, 8], [-12, 10]], [[20, 22], [30, 12], [44, 14]], [[2, -30], [10, -22], [8, -14]]]) { c.strokeStyle = 'rgba(90,44,14,0.6)'; c.lineWidth = 2; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.stroke(); c.strokeStyle = 'rgba(255,230,170,0.5)'; c.lineWidth = 1; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x + 0.6, y + 1.6)); c.stroke(); }
    c.fillStyle = 'rgba(60,24,8,0.26)'; c.fillRect(-80, 18, 160, 14); c.restore();
    for (const [x, y, r, a] of [[-42, -8, 11, 0.3], [-10, -24, 10, -0.2], [26, -12, 12, 0.5], [2, 6, 10, 0.1], [50, 10, 9, -0.4], [-58, 14, 8, 0.2], [44, -26, 7, 0.4], [-28, 18, 8, -0.3]]) { c.save(); c.translate(x, y); c.rotate(a); const q = c.createLinearGradient(-r, r, r, -r); q.addColorStop(0, '#2a1008'); q.addColorStop(1, '#7a4426'); c.fillStyle = q; c.beginPath(); c.moveTo(-r, r * 0.55); c.quadraticCurveTo(-r * 0.7, -r * 0.9, 0, -r); c.quadraticCurveTo(r * 0.8, -r * 0.9, r, r * 0.5); c.quadraticCurveTo(0, r * 0.95, -r, r * 0.55); c.fill(); c.fillStyle = 'rgba(255,220,190,0.6)'; c.beginPath(); c.ellipse(r * 0.22, -r * 0.5, r * 0.34, r * 0.16, 0.4, 0, 6.3); c.fill(); c.restore(); }
  }
  function antLive(kind, x, y, s, face, t, walk, up) { ctx.save(); ctx.translate(x, y); ctx.scale(face * s, up ? -s : s); ANTS.legs(ctx, walk ? t : 0.6, kind === 'worker' ? '#5a3414' : '#4b1210'); ctx.translate(0, walk ? Math.abs(Math.sin(t)) * -1.6 : 0); blitSprite(kind === 'worker' ? SPR.worker() : SPR.soldier(), 0, 0); ctx.restore(); }
  // a light you can see: a cone from the lamp to the floor, a pool on the ground. Turns red as the "?" fills
  function beam(x0, y0, xm, half, y1, sus, k = 1) {
    const col = sus > 0.6 ? '255,110,70' : sus > 0.15 ? '255,170,80' : '255,226,140', f = reduceMotion ? 1 : 0.94 + 0.06 * Math.sin(G.clock * 13 + x0); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(${col},${0.55 * k * f})`); g.addColorStop(1, `rgba(${col},${0.16 * k * f})`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0 - 7, y0); ctx.lineTo(x0 + 7, y0); ctx.lineTo(xm + half, y1); ctx.quadraticCurveTo(xm, y1 + 16, xm - half, y1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgba(${col},${0.2 * k})`; ctx.beginPath(); ctx.ellipse(xm, y1 + 2, half, 12, Math.atan(slope(xm)), 0, 6.3); ctx.fill(); ctx.restore(); ctx.strokeStyle = `rgba(${col},${0.8 * k})`; ctx.lineWidth = 2; ctx.setLineDash([9, 7]); ctx.beginPath(); ctx.ellipse(xm, y1 + 2, half, 12, Math.atan(slope(xm)), 0, 6.3); ctx.stroke(); ctx.setLineDash([]); Lumen.lamp(xm, y1 - 40, half * 1.7, sus > 0.5 ? '#ff7a50' : '#ffe0a0', 0.9 * k);
  }
  function mark(x, y, sus) { if (sus < 0.03) return; const r = 17; ctx.fillStyle = 'rgba(24,22,30,0.88)'; circle(x, y, r + 3); ctx.fill(); ctx.strokeStyle = sus > 0.6 ? '#ff5a4a' : '#ffc53d'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, r - 1, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, sus)); ctx.stroke(); text(sus > 0.6 ? '!' : '?', x, y + 1, 21, '#fff6e2', 'center'); }
  function backdrop(st) {
    // the hall behind the tunnel, faded from one to the next; the garden once they are out
    const cr = st.cr, V = Cam.view(), out = cr.x < SH0 ? 0 : clamp((TOP + 260 - (V.y + V.h * 0.6)) / 260, 0, 1), t = reduceMotion ? 0 : G.clock, show = (name, a) => {
      if (a <= 0) return; const b = Backdrop.get(name), camX = V.x; ctx.globalAlpha = a; ctx.drawImage(b.sky, 0, 0, W, H); const fy = clamp(((lakeBed(cr.x) ? LAKE : F0(cr.x)) - V.y) * (H / V.h) - 330, -70, 150);
      if (name === 'gdnSunset') { for (const q of b.clouds) ctx.drawImage(q.cv, ((q.x - camX * q.par) % 1300 + 1300) % 1300 - 200, q.y - q.h * 0.9, q.w, q.h); }
      b.layers.forEach((q, k) => { const w = q.w, s = 1.12 + q.L.par * 0.3, dy = fy * q.L.par * 1.5, ox = -(((camX * q.L.par) % w) + w) % w, X0 = ox * s; for (let x = X0; x < W; x += w * s) if (x + w * s > 0) ctx.drawImage(q.cv, x, H - H * s + dy + 20, w * s + 0.6, H * s); if (b.S.live && a === 1) { ctx.save(); b.S.live(t, k, (x, y) => { let X = X0 + (((x % w) + w) % w) * s; if (X > W + 160) X -= w * s; return { x: X, y: H - H * s + dy + 20 + y * s, s, on: X > -160 && X < W + 160 }; }); ctx.restore(); } }); ctx.globalAlpha = 1;
    };
    if (out < 1) { const name = HALLS[Math.max(0, st.hall)].scene; if (st.was && st.mix < 1) show(st.was, 1); show(name, st.was ? st.mix : 1); if (st.water || st.hall === 4) { ctx.fillStyle = 'rgba(120,190,230,0.05)'; ctx.fillRect(0, 0, W, H); } } if (out > 0) show('gdnSunset', out); st.out = out;
  }
  function draw(st) {
    const V = Cam.view(), t = st.clock, cr = st.cr, c = st.c, see = (x, m = 160) => x > V.x - m && x < V.x + V.w + m;
    if (see(8200, 500) || see(7450, 700)) queen(st, t);
    // the parade walks along the back edge
    if (V.x < 6000 && V.x + V.w > 4500) for (let i = 0; i < 9; i++) { const u = (i * 158 + t * S.walk * 0.86) % 1422, x = 4640 + u, a = clamp(Math.min(u, 1422 - u) / 70, 0, 1); if (!see(x)) continue; ctx.globalAlpha = a; const y = F(x) - 9; antLive('worker', x, y, 0.92, 1, t * 11 + i, true); load(x - 6, y - 58, i); ctx.globalAlpha = 1; }
    for (let n = Math.floor(V.x / PW2); n * PW2 < V.x + V.w; n++) { const q = piece(n); ctx.drawImage(q.cv, q.x0, q.top, q.w, q.h); }
    // glow-worms and glowing toadstools light the way
    for (let i = Math.floor((V.x - 60) / 260); i * 260 < V.x + V.w + 60; i++) { const h = K.hash(i * 1.7), x = i * 260 + h * 120; if (x > SH0 - 40 || x < 100) continue; ANTS.worm(t, x, roof(x) - 4, 34 + h * 70, ['#ffd98a', '#ffb0c8', '#9df0c8', '#8fdcff'][Math.min(3, Math.floor(clamp(x / 4400, 0, 1.9)) + (x > 8400 ? 2 : 0))]); }
    for (const x of FLAGS) if (x > 300 && see(x)) { ctx.save(); ctx.translate(x, F(x) - 4); ctx.transform(1, 0, Math.sin(t * 2 + x) * 0.05, 1, 0, 0); blitSprite(SPR.flag(), 0, 0); ctx.restore(); if (st.cp >= x) Lumen.lamp(x + 16, F(x) - 70, 90, '#b8ff9a', 0.6); }
    if (see(350)) { const g = ctx.createLinearGradient(0, 0, 420, 0); g.addColorStop(0, 'rgba(255,240,200,0.75)'); g.addColorStop(1, 'rgba(255,230,170,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, F(0) - 300); ctx.lineTo(60, F(0) - 290); ctx.lineTo(430, F(400) + 10); ctx.lineTo(0, F(0) + 10); ctx.fill(); Lumen.lamp(80, F(0) - 160, 420, '#ffe8b8', 1); }
    if (see(4640)) board(4640, 'KEEP IN STEP');
    for (const q of c.things) if (see(q.x, 240)) thing(st, q, t);
    for (const q of c.sugar) { if (q.got || !see(q.x, 20) || q.y < V.y - 30 || q.y > V.y + V.h + 30) continue; const y = q.y + (reduceMotion ? 0 : Math.sin(t * 3 + q.x * 0.03) * 3); ctx.globalAlpha = 0.4; ctx.drawImage(softPuff('#fff4d8'), q.x - 20, y - 20, 40, 40); ctx.globalAlpha = 1; blitSprite(SPR.sugar(), q.x, y); }
    // guards
    for (const g of c.guards) if (see(g.x, 200)) { const y = F(g.x) - 10, e = eye(st, g), up = g.awake > 0; if (up || e === 2) beam(g.x + g.face * 30, y - 46, g.x + g.face * (up ? 0 : 34), S.eyeR * (up ? 1.1 : 0.78) * (st.gold ? 0.62 : 1), F(g.x), g.sus, up ? 0.9 : 0.75); ctx.save(); ctx.translate(g.x, y); if (!up) { ctx.scale(1, 0.9 + Math.sin(t * 2.2 + g.ph) * 0.03 + (e === 1 ? Math.sin(t * 34) * 0.02 : 0)); ctx.translate(0, 9); } antLive('soldier', 0, 0, 1.06, g.face, t * 10, false); ctx.restore(); if (!up && e < 2) { ctx.fillStyle = '#a03022'; for (const dx of [30, 38]) { circle(g.x + g.face * dx * 1.06, y - 34, 5.8); ctx.fill(); } text(e === 1 ? 'snrk?!' : 'z', g.x - 30 + Math.sin(t + g.ph) * 6, y - 84 - (e === 1 ? 0 : (t * 14 + g.ph * 9) % 26), e === 1 ? 19 : 22, e === 1 ? '#ffcf8a' : '#dfe8ff', 'center'); } mark(g.x, y - 104, g.sus); }
    for (const q of c.insp) if (see(q.x, 260)) { const y = F(q.x) - 14, sw = Math.sin(t * 1.4 + q.x) * 16; ctx.fillStyle = '#6a4a30'; rr(q.x - 34, y - 26, 68, 30, 6); ctx.fill(); ctx.fillStyle = '#a5794a'; rr(q.x - 38, y - 32, 76, 10, 5); ctx.fill(); beam(q.x + 34, y - 84, q.x + sw, S.inspR * 0.86, F(q.x), q.sus, 0.75); antLive('soldier', q.x, y - 30, 1.1, 1, 0, false); lampAt(q.x + 52, y - 70, t); mark(q.x, y - 150, q.sus); }
    for (const s of c.shafts) if (see(s.x, 160)) { const top = roof(s.x), y = F(s.x), g = ctx.createLinearGradient(s.x - 60, 0, s.x + 60, 0); g.addColorStop(0, 'rgba(10,4,10,0)'); g.addColorStop(0.25, 'rgba(10,4,10,0.75)'); g.addColorStop(0.75, 'rgba(10,4,10,0.75)'); g.addColorStop(1, 'rgba(10,4,10,0)'); ctx.fillStyle = g; ctx.fillRect(s.x - 60, top - 200, 120, 212); const on = marching(st, s), warn = marchSoon(st, s); if (warn || on) { ctx.strokeStyle = 'rgba(255,110,70,' + (0.5 + 0.4 * Math.sin(t * 14)) + ')'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.ellipse(s.x, y + 4, S.shaftR, 13, 0, 0, 6.3); ctx.stroke(); ctx.setLineDash([]); if (warn) { if (st.tromp !== s || t - (st.trompT || 0) > 1.6) { st.tromp = s; st.trompT = t; Sfx.play('antheistDrum'); } text('TROMP TROMP', s.x, top + 46 + Math.abs(Math.sin(t * 12)) * -6, 19, '#ffcf8a', 'center'); FX.dust(s.x + Math.sin(t * 40) * 40, top + 14, 0, 1); } } if (on) { const u = ((t + s.ph) % s.per) / s.dur; for (let k = 0; k < 6; k++) { const v = u * 6.4 - k * 0.8; if (v < 0 || v > 2) continue; const yy = v < 1 ? top - 90 + (y - top + 82) * v * v : y - 8, xx = v < 1 ? s.x + (k & 1 ? 16 : -16) : s.x + (k & 1 ? 1 : -1) * (v - 1) * 54; ctx.globalAlpha = clamp((2 - v) * 3, 0, 1); ctx.save(); ctx.translate(xx, yy); if (v < 1) ctx.rotate(Math.PI / 2); antLive('soldier', 0, 0, 0.72, k & 1 || v < 1 ? 1 : -1, t * 18 + k, true); ctx.restore(); ctx.globalAlpha = 1; } } mark(s.x, top + 90, s.sus); }
    // lantern guards on the roof
    for (const q of c.ants) if (see(q.x, 240)) { const y = roof(q.x) + 5, lx = q.x + q.face * 46, ly = y + 62, sw = Math.sin(q.t * 4) * 3, f = q.fool > 0; ctx.strokeStyle = '#2a1812'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(q.x + q.face * 40, y + 34); ctx.lineTo(lx + sw, ly - 14); ctx.stroke(); if (!f) beam(lx + sw, ly, q.x + q.face * S.ahead, S.light * (st.gold ? 0.62 : 1), F(q.x + q.face * S.ahead), q.sus); lampAt(lx + sw, ly, t, f); antLive('soldier', q.x, y, 1.08, q.face, q.t * 9, q.pause <= 0 && !(q.sus > 0.05), true); if (f) { ctx.globalAlpha = Math.min(1, q.fool); text('la la la', q.x, y + 100 + Math.sin(t * 5) * 3, 16, '#d9ffd0', 'center'); ctx.globalAlpha = 1; } mark(q.x + q.face * 6, y + 108, q.sus); }
    if (st.water) water(st, V, t);
    lake(st, V, t);
    crumb(st, t);
    if (st.state === 'end') royal(st, t);
    if (st.grab) { const g = st.grab, u = clamp(g.t / 0.35, 0, 1), y = roof(cr.x) + (cr.y - 60 - roof(cr.x)) * u * u; for (const s of [-1, 1]) antLive('soldier', cr.x + s * 58, g.t < 0.35 ? y : cr.y + 2, 1, g.t < 0.35 ? -s : -1, t * 22 + s, true); }
    for (const n of st.noise) { ctx.strokeStyle = 'rgba(255,226,170,' + (1 - n.t / 0.8) * 0.8 + ')'; ctx.lineWidth = 4; for (const k of [0, 0.25]) { ctx.beginPath(); ctx.ellipse(n.x, n.y - 10, 20 + (n.t + k * 0.3) * S.noiseR, (20 + (n.t + k * 0.3) * S.noiseR) * 0.5, 0, Math.PI, TAU); ctx.stroke(); } }
  }
  const lampAt = (x, y, t, off) => { ctx.fillStyle = '#3a2a1c'; rr(x - 9, y - 15, 18, 5, 2); ctx.fill(); rr(x - 9, y + 8, 18, 5, 2); ctx.fill(); ctx.fillStyle = off ? '#8a7a58' : '#ffdf90'; rr(x - 7, y - 11, 14, 20, 4); ctx.fill(); if (!off) { ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.ellipse(x, y + 1, 3, 5.5 + Math.sin(t * 17) * 0.8, 0, 0, 6.3); ctx.fill(); ctx.globalAlpha = 0.7; ctx.drawImage(softPuff('#ffd070'), x - 34, y - 34, 68, 68); ctx.globalAlpha = 1; } };
  const board = (x, s) => { const y = F(x) - 6; blitSprite(spr('bd' + s, 210, 120, 105, 112, c => { Brush.beam(c, 0, 2, 0, -70, 8, '#8a6040', 3); Brush.boards(c, -92, -104, 184, 44, '#b98a56', 4, { row: 22 }); c.strokeStyle = '#5a3a20'; c.lineWidth = 3; rrOn(c, -92, -104, 184, 44, 5); c.stroke(); c.font = '24px "Lilita One", sans-serif'; c.textAlign = 'center'; c.fillStyle = '#4a2a14'; c.fillText(s, 0, -73); }), x, y); };
  function load(x, y, i) { const k = i % 4; blitSprite(spr('load' + k, 90, 80, 45, 66, c => { if (k === 0) Brush.leaf(c, -30, -4, 62, -0.5, '#6fb04e'); else if (k === 1) { const g = c.createRadialGradient(8, -26, 2, 0, -18, 28); g.addColorStop(0, '#ffd0b0'); g.addColorStop(0.5, '#e0503a'); g.addColorStop(1, '#7a1a20'); c.fillStyle = g; circleOn(c, 0, -18, 22); c.fill(); Brush.leaf(c, 0, -38, 16, -0.9, '#6fb04e'); } else if (k === 2) { c.fillStyle = '#e0b468'; c.strokeStyle = '#7a5424'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, -16, 30, 15, -0.2, 0, 6.3); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-28, -12); c.quadraticCurveTo(0, -22, 28, -20); c.stroke(); } else GDN.shroom(c, 0, 0, 46, { cap: '#e8a04a' }, 3); }, 1), x, y); }
  function thing(st, q, t) {
    const gy = ground(st, q.x);
    if (q.k === 'R') { if (q.off) return; ctx.save(); ctx.translate(q.x, gy + 6); ctx.rotate(Math.atan(slope(q.x))); blitSprite(SPR.root(q.i % 3), 0, 0); ctx.restore(); }
    else if (q.k === 'G') { const m = (q.x + q.x1) / 2, y = F0(m) + 46, b = (t + q.i) % 3.4 < 0.14 ? 0.1 : 1, look = clamp((st.cr.x - m) / 160, -1, 1) * 3; for (const s of [-1, 1]) { ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.ellipse(m + s * 13, y, 8, 9 * b, 0, 0, 6.3); ctx.fill(); if (b === 1) { ctx.fillStyle = '#1a0f1c'; circle(m + s * 13 + look, y - 1, 3.8); ctx.fill(); } } if (st.water && zoneAt(q.x) !== 'queen') { ctx.fillStyle = 'rgba(170,225,245,0.55)'; ctx.save(); ctx.beginPath(); ctx.rect(q.x + 2, y - 40, q.x1 - q.x - 4, 240); ctx.clip(); ctx.beginPath(); ctx.moveTo(q.x, y + 240); for (let x = q.x; x <= q.x1 + 6; x += 8) ctx.lineTo(x, y + 38 + Math.sin(x * 0.07 + t * 5) * 5); ctx.lineTo(q.x1 + 6, y + 240); ctx.fill(); ctx.restore(); } }
    else if (q.k === 'H') { const u = q.sw === undefined ? 0 : Math.max(0, 1 - (t - q.sw)) * Math.sin((t - q.sw) * 13) * 0.16; ctx.save(); ctx.translate(q.x, gy - 78 - 430); ctx.rotate(u + Math.sin(t * 1.5 + q.i) * 0.012); ctx.translate(0, 430); blitSprite(SPR.hang(q.i % 3), 0, 0); ctx.restore(); }
    else if (q.k === 'B') { // a pond skater, legs wide on the water
      const y = gy - 6 + Math.sin(t * 3 + q.i) * 2; ctx.strokeStyle = '#2a2a3c'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(q.x + k * 7, y - 14); ctx.quadraticCurveTo(q.x + s * 20 + k * 9, y - 34, q.x + s * 34 + k * 13, y + 4); ctx.stroke(); ctx.strokeStyle = 'rgba(220,245,255,0.6)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(q.x + s * 34 + k * 13, y + 5, 10, 2.6, 0, 0, 6.3); ctx.stroke(); ctx.strokeStyle = '#2a2a3c'; ctx.lineWidth = 3.4; } ctx.fillStyle = '#4a4a68'; ctx.beginPath(); ctx.ellipse(q.x, y - 15, 23, 8, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(q.x + 3, y - 19, 14, 2.6, 0, 0, 6.3); ctx.fill(); for (const dx of [-26, -19]) { ctx.fillStyle = '#fff'; circle(q.x + dx, y - 20, 4.6); ctx.fill(); ctx.fillStyle = '#1d1424'; circle(q.x + dx - 1.4, y - 20, 2.3); ctx.fill(); } }
  }
  function queen(st, t) {
    // asleep on her sugar, one eye open; past her she wakes and comes after the pair
    const r = st.roar, x = S.queenX + (r ? clamp((r - 0.5) / 1.5, 0, 1) * 330 : 0), y = F0(S.queenX) - 6 + (r ? Math.abs(Math.sin(r * 9)) * -12 : 0), br = Math.sin(t * 1.4) * 0.012; ctx.save(); ctx.translate(x, y); ctx.scale(1 + br, 1 - br); blitSprite(SPR.qBody(), 0, 0); ctx.restore(); const hx = x + 108, hy = y - 196 + Math.sin(t * 1.4) * 4 - (r ? 26 : 0); ctx.save(); ctx.translate(hx, hy); ctx.rotate(r ? Math.sin(r * 30) * 0.05 * Math.max(0, 1.6 - r) : 0.06); blitSprite(SPR.qHead(), 0, 0); face(r ? 'mad' : 'peek', st, t, hx, hy); ctx.restore();
    if (!r && st.cr.x > 6600) { const m = queenAt(st), k = st.gold ? 0.62 : 1; beam(hx + 24, hy - 2, m, S.queenR * k, F(m), st.queen ? st.queen.sus : 0, 1.05); if (st.queen) mark(hx, hy - 150, st.queen.sus); Lumen.lamp(hx, hy, 260, '#ffe2a0', 0.7); }
    if (!r) text('z', x - 40 + Math.sin(t) * 8, y - 300 - (t * 16) % 40, 34, '#e8f0ff', 'center');
  }
  function face(mood, st, t) {
    ctx.lineCap = 'round'; for (const s of [-1, 1]) { const open = mood === 'mad' || mood === 'happy' || (mood === 'peek' && s > 0); if (open) { ctx.fillStyle = '#fff8e8'; ctx.beginPath(); ctx.ellipse(s * 24, -2, 14, mood === 'peek' ? 9 : 16, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = '#3a1820'; ctx.lineWidth = 2.6; ctx.stroke(); const dx = mood === 'peek' ? clamp((queenAt(st) - S.queenX - 108) / 90, -6, 6) : mood === 'mad' ? 6 : 3; ctx.fillStyle = '#2a1018'; circle(s * 24 + dx, mood === 'peek' ? 1 : 1, mood === 'mad' ? 5 : 7.5); ctx.fill(); ctx.fillStyle = '#fff'; circle(s * 24 + dx + 2, -2, 2.2); ctx.fill(); } else { ctx.strokeStyle = '#3a1820'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(s * 24, -6, 12, 0.3, 2.84); ctx.stroke(); } for (let k = 0; k < 3; k++) { ctx.lineWidth = 2.4; ctx.strokeStyle = '#3a1820'; ctx.beginPath(); ctx.moveTo(s * (30 + k * 4), open ? -14 + k * 4 : 4 - k * 3); ctx.lineTo(s * (36 + k * 6), open ? -22 + k * 5 : 8 - k); ctx.stroke(); } if (mood === 'mad') { ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(s * 42, -30); ctx.lineTo(s * 12, -18); ctx.stroke(); } }
    ctx.fillStyle = '#5a1a20'; ctx.strokeStyle = '#3a1820'; ctx.lineWidth = 3; ctx.beginPath(); if (mood === 'mad') { ctx.ellipse(0, 32, 20, 15 + Math.sin(t * 26) * 4, 0, 0, 6.3); ctx.fill(); ctx.stroke(); } else if (mood === 'happy') { ctx.arc(0, 22, 16, 0.1, 3.04); ctx.closePath(); ctx.fill(); ctx.stroke(); } else { ctx.arc(0, 26, 8, 0.3, 2.8); ctx.stroke(); }
  }
  function royal(st) { // the end: she comes up out of her hill, and the baby is home
    const e = st.endT, u = clamp((e - 0.5) / 0.7, 0, 1), up = Math.sin(Math.min(1, u) * Math.PI * 0.5) * 1.05, hx = (SH0 + SH1) / 2, hy = TOP + 120 - up * 210 + Math.sin(e * 3) * 4; ctx.save(); ctx.beginPath(); ctx.rect(SH0 - 200, TOP - 700, 800, 706); ctx.clip(); ctx.translate(hx, hy); const g = ctx.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, '#d47a38'); g.addColorStop(1, '#5a2824'); ctx.fillStyle = g; rr(-30, 30, 60, 200, 26); ctx.fill(); blitSprite(SPR.qHead(), 0, 0); face('happy', st, e); ctx.restore();
    ctx.save(); ctx.fillStyle = 'rgba(215,242,255,0.8)'; for (let i = 0; i < 9; i++) { circle(SH0 + 10 + i * 40, TOP + 16 + Math.sin(e * 5 + i * 2) * 5, 26); ctx.fill(); } ctx.restore();
    if (e > 2) for (let i = 0; i < 5; i++) { const v = ((e - 2) * 0.6 + i * 0.2) % 1; ctx.globalAlpha = 1 - v; ctx.fillStyle = '#ff7f9f'; const x = hx + 60 + Math.sin(i * 2.4 + v * 4) * 40, y = hy - 70 - v * 90, s = 7 + i; ctx.beginPath(); ctx.moveTo(x, y + s); ctx.bezierCurveTo(x - s * 1.6, y - s * 0.4, x - s * 0.6, y - s * 1.4, x, y - s * 0.4); ctx.bezierCurveTo(x + s * 0.6, y - s * 1.4, x + s * 1.6, y - s * 0.4, x, y + s); ctx.fill(); ctx.globalAlpha = 1; }
    for (const [dx, d] of [[255, 1.9], [345, 2.2], [430, 2.4]]) if (e > d) { const k = clamp((e - d) * 2.4, 0, 1), x = st.cr.x + dx * 0.9 + (1 - k) * 160; antLive('worker', x, F(x) + 4 - Math.abs(Math.sin(e * 7 + dx)) * (k >= 1 ? 12 : 0), 0.85, dx > 0 ? -1 : 1, e * 14, k < 1); }
  }
  function grub(x, y, t, s, wow) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let i = 3; i >= 0; i--) { const px = -i * 10, py = -10 - Math.abs(Math.sin(t * 5 - i * 0.9)) * 3 * (i ? 1 : 0.4), r = 11 - i * 1.2, g = ctx.createRadialGradient(px + 3, py - 5, 1, px, py, r * 1.1); g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#ffe2e6'); g.addColorStop(1, '#c890a4'); ctx.fillStyle = g; circle(px, py, r); ctx.fill(); } ctx.fillStyle = '#ff9fb4'; circle(3, -5, 2.6); ctx.fill(); for (const dx of [0, 7]) { ctx.fillStyle = '#241c34'; circle(dx, -12, wow ? 3.4 : 2.7); ctx.fill(); ctx.fillStyle = '#fff'; circle(dx + 1, -13, 1.1); ctx.fill(); } ctx.strokeStyle = '#6a2a3a'; ctx.lineWidth = 1.6; ctx.beginPath(); if (wow) ctx.ellipse(4, -5, 2.4, 3, 0, 0, 6.3); else ctx.arc(4, -8, 3.4, 0.4, 2.7); ctx.stroke(); ctx.restore(); }
  function crumb(st, t) {
    const cr = st.cr, sled = (st.zone === 'slide' || st.zone === 'lake' || st.up) && st.state !== 'end' && !(st.grab), foot = !sled, sh = cr.shake > 0 ? Math.sin(t * 70) * 3 : 0, cx = cr.x + sh, base = cr.y + 8, hid = foot && cr.frozen[0] && cr.frozen[1], fall = st.fall;
    const he = (id, x, y, o) => { const ph = Object.assign({}, G.players[id], { x: x - PW / 2, y: y - PH, sx: 1, sy: 1, stun: 0, grounded: true, alive: true, face: 1, vy: 0 }, o); ctx.save(); ctx.translate(x, y); ctx.scale(1.22, 1.22); ctx.translate(-x, -y); drawPlayer(ph); ctx.restore(); };
    ctx.fillStyle = 'rgba(16,4,14,0.4)'; const gy = ground(st, cr.x) + 9; if (!st.up || st.state === 'end') { ctx.beginPath(); ctx.ellipse(cx, gy, 78, 9, cr.tilt, 0, 6.3); ctx.fill(); }
    if (fall) { ctx.strokeStyle = 'rgba(240,244,255,0.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cr.y - 60); ctx.lineTo(cx, roof(cr.x)); ctx.stroke(); }
    const cy = cr.y - 26 - cr.carry - (foot ? Math.abs(Math.sin(cx * 0.045)) * 3 * (Math.abs(cr.vx) > 30 ? 1 : 0) : 0), lift = [0, 1].map(id => (foot && !hid ? (st.clock - cr.hopT[id] < 0.25 ? -7 : cr.frozen[id] ? 12 : 0) : 0));
    if (st.state === 'end') for (const id of [0, 1]) { const x = cx + (id ? 108 : -108); he(id, x, F(x) + 8 - Math.abs(Math.sin(st.endT * 6 + id)) * 14, { pose: 'cheer', vx: 0, mood: 'happy', face: id ? -1 : 1 }); }
    else if (foot) for (const id of [0, 1]) { const x = cx + (id ? 44 : -44), y = (cr.air || fall || st.grab ? cr.y : F(x)) + 8; if (hid) { he(id, cx + (id ? 66 : -66), F(cx + (id ? 66 : -66)) + 9, { pose: 'crouch', vx: 0, mood: 'scared' }); continue; } he(id, x, y, { pose: 'carry', vx: cr.vx, vy: cr.air ? cr.vy : 0, grounded: !cr.air, mood: st.state === 'end' ? 'happy' : cr.frozen[id] ? 'scared' : st.water ? 'scared' : null }); }
    ctx.save(); ctx.translate(cx, cy + (lift[0] + lift[1]) / 2); ctx.rotate(cr.tilt + (lift[1] - lift[0]) / 130 + (cr.push[0] + cr.push[1] && cr.push[0] !== cr.push[1] && foot ? 0.05 * (cr.push[1] - cr.push[0]) : 0)); ctx.scale(1 + cr.squash * 0.05, 1 - cr.squash * 0.09); blitSprite(SPR.crumb(), 0, 0); if (st.gold) for (let i = 0; i < 9; i++) { ctx.fillStyle = C.gold; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 6 + i * 1.7); flagStarPath(-60 + i * 15, -30 + K.hash(i) * 40, 3.4); ctx.fill(); } ctx.globalAlpha = 1;
    if (st.baby && st.state !== 'end') { const u = Math.min(1, st.babyT / 0.55); if (u >= 1) grub(sled ? 4 : 0, hid ? -36 : -40, t, 1, cr.air || sled); } ctx.restore();
    if (st.baby && st.babyT < 0.55 && st.state !== 'end') { const u = st.babyT / 0.55, sx = BABY + 40, sy = F(BABY) - 40; grub(sx + (cx - sx) * u, sy + (cy - 40 - sy) * u - Math.sin(u * Math.PI) * 90, t, 1, true); }
    if (!st.baby && cr.x > BABY - 900) grub(BABY + 40, F(BABY) - 12 - Math.abs(Math.sin(t * 4)) * 8, t, 1.1, true);
    if (sled) for (const id of [0, 1]) { const b = cr.bonk[id] > 0; if (b) { const x = cx - 92 - id * 26, y = (st.up ? cr.y : ground(st, x)) + 8; ctx.strokeStyle = '#e8d8b0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 60, cy); ctx.lineTo(x + 8, y - 20); ctx.stroke(); he(id, x, y, { pose: 'hang', vx: 0, mood: 'dizzy', hands: [[6, -26], [14, -24]] }); continue; } const dx = id ? 30 : -30, a = cr.tilt, x = cx + dx * Math.cos(a) + 34 * Math.sin(a), y = cy + dx * Math.sin(a) - 34 * Math.cos(a) + (cr.frozen[id] ? 8 : 0); he(id, x, y, cr.frozen[id] ? { pose: 'crouch', vx: 0, mood: 'scared' } : { pose: 'sit', vx: 0, mood: cr.air || st.up ? 'wow' : 'fierce', hands: cr.air || st.up ? [[-15, -27], [15, -27]] : st.zone === 'lake' ? [[12 + Math.sin(t * 9) * 5, -8], [16 + Math.sin(t * 9) * 5, -5]] : [[-12, -6], [14, -8]] }); }
    if (st.state === 'end') { const e = st.endT, u = clamp((e - 1.3) / 0.6, 0, 1), hx = (SH0 + SH1) / 2 + 52, hy = TOP - 130; grub(cx + (hx - cx) * u, cy - 40 + (hy - cy + 40) * u - Math.sin(u * Math.PI) * 90, t, 1.1, u > 0 && u < 1); }
    if (!sled && st.hall < 4) Lumen.lamp(cx, cy - 20, 150, '#ffe0b0', 0.35);
  }
  const wfill = (V, x1, yT, yB) => { ctx.beginPath(); const a = V.x - 20, n = Math.ceil((x1 - a) / 14); for (let i = 0; i <= n; i++) { const x = Math.min(x1, a + i * 14); ctx.lineTo(x, yT(x)); } for (let i = n; i >= 0; i--) { const x = Math.min(x1, a + i * 14); ctx.lineTo(x, yB(x)); } ctx.closePath(); };
  function water(st, V, t) {
    const X = st.water.x; if (X < V.x - 120) return; const lakeZ = zoneAt(st.cr.x) === 'lake', top = x => { const d = X - x, h = lakeZ ? 40 : 210; return (lakeBed(x) ? LAKE : F0(x)) - h * (1 - Math.exp(-d / 60)) - Math.sin(x * 0.03 - t * 9) * 8 - 6; }, bed = x => F0(x) + 26; ctx.save();
    wfill(V, X, top, bed); const y = F0(X), g = ctx.createLinearGradient(0, y - 230, 0, y + 30); g.addColorStop(0, 'rgba(190,235,250,0.9)'); g.addColorStop(0.35, 'rgba(84,170,214,0.88)'); g.addColorStop(1, 'rgba(28,84,130,0.92)'); ctx.fillStyle = g; ctx.fill(); ctx.clip(); for (let i = 0; i < 40; i++) { const u = (t * (1.1 + K.hash(i) * 0.6) + K.hash(i + 20)) % 1, x = X - 700 + u * 720, yy = top(x) + 14 + K.hash(i + 50) * 170; ctx.fillStyle = 'rgba(240,252,255,0.5)'; ctx.beginPath(); ctx.ellipse(x, yy, 20 + K.hash(i + 7) * 26, 2.4, Math.atan(slope(x)), 0, 6.3); ctx.fill(); } ctx.restore();
    ctx.strokeStyle = 'rgba(245,253,255,0.9)'; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.beginPath(); for (let x = Math.max(V.x - 20, X - 900); x < X; x += 12) ctx.lineTo(x, top(x)); ctx.stroke();
    for (let i = 0; i < 26; i++) { const u = (t * 2.2 + i / 26) % 1, k = i / 26, yy = F0(X) + 14 - k * 200 + Math.sin(t * 9 + i) * 8, xx = X - 4 - k * k * 86 + Math.sin(t * 13 + i * 2) * 8; ctx.fillStyle = i & 1 ? 'rgba(255,255,255,0.95)' : 'rgba(205,238,250,0.95)'; circle(xx + u * 10, yy, 13 + Math.sin(i * 3 + t * 8) * 6); ctx.fill(); }
    // guards who are now surfers
    for (let i = 0; i < 3; i++) { const x = X - 90 - i * 96, yy = top(x) + 4; if (x < V.x - 80) continue; ctx.save(); ctx.translate(x, yy); ctx.rotate(Math.sin(t * 5 + i) * 0.14 - 0.1); ctx.translate(0, -2); ctx.fillStyle = '#6fb04e'; ctx.strokeStyle = '#2f6430'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-54, -5); ctx.quadraticCurveTo(0, 13, 58, -12); ctx.quadraticCurveTo(0, 0, -54, -5); ctx.fill(); ctx.stroke(); antLive('soldier', 0, 0, 0.7, 1, t * 5 + i, false); ctx.restore(); }
  }
  function lake(st, V, t) {
    const a = 17000; if (V.x + V.w < a || V.y > LAKE + 200) return; const x0 = Math.max(a, V.x - 20), x1 = Math.min(SH1, V.x + V.w + 20), s = x => LAKE + 10 + Math.sin(x * 0.02 + t * 2.4) * 4 + Math.sin(x * 0.051 - t * 1.7) * 2; if (V.y + V.h > LAKE - 60 && x1 > x0) { ctx.beginPath(); for (let x = x0; x <= x1; x += 12) ctx.lineTo(x, s(x)); ctx.lineTo(x1, s(x1)); ctx.lineTo(x1, 3600); ctx.lineTo(x0, 3600); ctx.closePath(); const g = ctx.createLinearGradient(0, LAKE, 0, 3570); g.addColorStop(0, 'rgba(120,205,235,0.75)'); g.addColorStop(1, 'rgba(18,60,104,0.95)'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(240,253,255,0.85)'; ctx.lineWidth = 3; ctx.beginPath(); for (let x = x0; x <= x1; x += 12) ctx.lineTo(x, s(x)); ctx.stroke(); Lumen.warp(x0, LAKE + 8, x1 - x0, 110, 0.9, 'water'); Lumen.lamp(clamp(st.cr.x + 200, x0, x1), LAKE + 40, 330, '#7fd0f0', 0.5); }
    if (V.x + V.w > SH0 - 20) { // the spout
      if (!st.up) { const m = (SH0 + SH1) / 2; for (let i = 0; i < 16; i++) { const u = (t * 1.3 + K.hash(i)) % 1; ctx.globalAlpha = 0.8 * (1 - u); ctx.fillStyle = i & 1 ? '#ffffff' : '#cfeefa'; circle(m + (K.hash(i + 20) - 0.5) * 230, LAKE + 14 - u * 46 * Math.sin(i), 8 + K.hash(i + 5) * 13); ctx.fill(); } ctx.globalAlpha = 1; return; }
      const top = st.up.out ? TOP - Math.max(-60, 150 - (st.up.t - st.up.out) * 130) : st.cr.y + 14, m = (SH0 + SH1) / 2, w = 118; ctx.save(); const g = ctx.createLinearGradient(m - w, 0, m + w, 0); g.addColorStop(0, 'rgba(120,200,232,0.55)'); g.addColorStop(0.5, 'rgba(226,248,255,0.92)'); g.addColorStop(1, 'rgba(120,200,232,0.55)'); ctx.fillStyle = g; const y1 = LAKE + 60; ctx.beginPath(); ctx.moveTo(m - w - 40, y1); for (let y = y1; y > top; y -= 24) ctx.lineTo(m - w + Math.sin(y * 0.03 + t * 12) * 8, y); ctx.lineTo(m - w * 0.7, top); ctx.lineTo(m + w * 0.7, top); for (let y = top; y < y1; y += 24) ctx.lineTo(m + w + Math.sin(y * 0.03 + t * 12 + 2) * 8, y); ctx.lineTo(m + w + 40, y1); ctx.closePath(); ctx.fill(); ctx.clip(); for (let i = 0; i < 60; i++) { const y = V.y + V.h - ((t * 900 * (0.7 + K.hash(i) * 0.6) + K.hash(i + 9) * 900) % (V.h + 100)); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(m - w + K.hash(i + 33) * w * 2, y, 3, 40); } ctx.restore(); for (let i = 0; i < 12; i++) { ctx.fillStyle = i & 1 ? 'rgba(255,255,255,0.95)' : 'rgba(214,242,252,0.95)'; circle(m - w * 0.8 + i * w * 0.145, top + Math.sin(t * 14 + i * 1.9) * 9, 17 + Math.sin(i * 5 + t * 9) * 5); ctx.fill(); } }
  }

  /* ---------- HUD ---------- */
  function hud(st) {
    { const big = hudBig(), fs = big ? 20 : 14, s = fmtTime(G.time); ctx.font = K.FONT(fs); const w = ctx.measureText(s).width + 28, h = big ? 40 : 28; pill(W - HUD.right, 12, w, h, 'right'); text(s, W - HUD.right - 14, 12 + h / 2 + 0.5, fs, st.waiting ? '#aab' : C.paper, 'right', 'body'); }
    HUD.count(0, (c, x, y) => { c.save(); c.scale(0.62, 0.62); blitSprite(SPR.sugar(), x, y); c.restore(); }, st.sugar, st.total);
    if (st.waiting) K.drawMsg(st, { text: K.BREAK, col: '#ffffff', t: 1, life: 2 }, W - 150); else K.drawMsg(st, st.msg, W - 150);
    if (G.introT > 0 || st.state !== 'go' || st.waiting || st.grab || st.fall) return;
    const pl = plan(st), cr = st.cr, z = zoneAt(cr.x), ask = (id, what, str) => HUD.prompt(id, what, str, { at: [cr.x + (id ? 76 : -76), cr.y - (cr.frozen[id] ? 96 : 124)] }); // (over the crumb, so it never covers it)
    for (const id of [0, 1]) {
      if (pl.act === 'freeze') { if (!cr.frozen[id]) ask(id, 'down', 'Hide!'); }
      else if (pl.act === 'hop' || (z !== 'slide' && z !== 'lake' && pl.next && 'RG'.includes(pl.next.k) && st.clock - (st.block || -9) < 0.6)) ask(id, 'jump', 'Hop together!');
      else if (pl.act === 'wait') { if (cr.push[id] > 0) ask(id, 'down', 'Wait...'); }
      else if (pl.duck[id] && !cr.frozen[id]) ask(id, 'down', 'Duck!');
      else if (pl.hop && cr.x < 10800) ask(id, 'jump', 'Hop!');
      else if (z === 'lake' && cr.push[id] <= 0) ask(id, 'right', 'Paddle');
      else if (st.up && !st.up.out && st.up.t < 1.6) ask(id, ['left', 'right'], 'Steer');
      else if (z !== 'slide' && z !== 'lake' && !st.up && cr.push[id] <= 0 && (cr.push[1 - id] > 0 || st.clock < 9 || z === 'parade')) ask(id, 'right', z === 'parade' ? 'Keep walking!' : 'Carry together');
    }
    if (st.water && z !== 'lake' && cr.x - st.water.x < 330) { const u = 1 - (cr.x - st.water.x) / 330; const g = ctx.createLinearGradient(0, 0, 130, 0); g.addColorStop(0, 'rgba(190,236,255,' + 0.5 * u + ')'); g.addColorStop(1, 'rgba(190,236,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 130, H); }
  }

  MODES.antheist = {
    S, plan, hazards, zoneAt, paintCrumb, test: { FLAGS, F, roof, start },
    medals: { bronze: 'Carry the crumb out of the ant hill', goals: [
      { key: 'time', gold: S.goldT, silver: S.silverT },
      { key: 'caught', gold: 1, silver: 5, text: n => (!n ? 'Never caught' : n === 1 ? 'Caught at most once' : `Caught at most ${n} times`), gap: (v, n) => { const d = Math.max(1, Math.ceil(v - n)); return `caught ${d} fewer time${d === 1 ? '' : 's'}`; } },
      { key: 'sugar', gold: 0.75, more: true, pct: true, word: 'the sugar' },
    ] },
    medalValues() { const st = G.mst, s = st.stats; return s ? { caught: s.caught, sugar: st.sugar / (st.total || 1) } : {}; },
    setup(st, L) { st.stats = { caught: 0, hops: 0, big: 0, ducks: 0, bumps: 0, falls: 0, soaked: 0, scrapes: 0, fooled: 0, helps: 0 }; st.inT = [G.time, G.time]; st.personT = G.time; for (const row of L.grid) row.fill('.'); start(st); if (this.testX) { st.cr.x = this.testX; st.cr.y = F(this.testX); for (const x of FLAGS) if (x < this.testX) st.cp = x; if (this.testX > BABY) { st.baby = 1; st.babyT = 9; } if (this.testX > 8100) st.roar = 9; mirror(st); } },
    step(dt) { tick(G.mst, dt); },
    backdrop() { const st = G.mst; if (!st.c) return false; backdrop(st); return true; },
    draw() { const st = G.mst; if (!st.c) return; Lumen.look({ day: (st.hall === 4 ? 0.78 : 0.68) + 0.3 * (st.out || 0) }); draw(st); K.hide(st); },
    drawTop() { const st = G.mst; K.unhide(st); if (!st.c) return; K.drawParts(st, 0); for (const q of st.pops) { const a = clamp((1.4 - q.t) / 0.3, 0, 1); ctx.globalAlpha = a; bigText(q.s, q.x, q.y - q.t * 30, q.size, q.col, 1 + 0.25 * Math.max(0, 1 - q.t / 0.15)); ctx.globalAlpha = 1; } },
    hud() { const st = G.mst; if (st.c) hud(st); },
    stats() {
      const st = G.mst, s = st.stats; if (!s) return [];
      const out = [{ label: 'Sugar cubes', value: st.sugar + ' of ' + st.total }, { label: 'Caught', value: String(s.caught) }, { label: 'Big hops together', value: String(s.big) }];
      out.push(s.fooled > 2 ? '★ Guards fooled: ' + s.fooled + '. "Just a crumb..."' : s.scrapes ? 'Scrapes heard by the ants: ' + s.scrapes + '. Carry it together to stay quiet!' : 'Not one scrape all the way: perfect teamwork!'); if (s.soaked) out.push('Soaked by the flood: ' + s.soaked + (s.soaked === 1 ? ' time' : ' times')); const hl = K.helpLine(s.helps); if (hl) out.push(hl); return out;
    },
  };

  /* ---------- the level ---------- */
  SHRUNK.defs.antheist = {
    name: 'Ant Hill Heist', recordName: 'Ant Hill Heist 2', world: 30, kind: 'team', mode: 'antheist', ownStep: true, ownHUD: true, noFalls: true, big: true,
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
