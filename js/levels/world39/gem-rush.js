/* Pip & Bo - Level 39-4 Gem Rush (versus, World 39 Crystal Caverns). */
'use strict';

/* ===== 39-4 Gem Rush (mode 'gemrush', versus, best of 5, Gavyn's pick; new picture, places and dynamite Dec 2026) =====
   The worm is gone, the cavern glows again, and the grateful golem claps its hands over a chamber of soft earth and
   fills it with gems. Pip and Bo, being Pip and Bo, race each other for them.
   ONE CHAMBER, a side cut-away of the earth (GR.cols x GR.rows cells of GR.cell px, world coordinates with 0, 0 at its top
   left). The view starts on the golem and glides down with the diggers (Lens as the camera, closer when they are close). st.cam
   is the line that follows them down: the lower of a slow creep (GR.creep px/s) and the midpoint of the two. A digger left
   above it is let down in a miner's bucket (GR.liftT).
   THE EARTH: soft dirt, packed dirt, rock (no digging), crumble dirt (light, cracked: a row of it falls into the
   tunnels below when any cell under it is dug), gas pockets (green: digging one puffs a cloud that drifts up through
   the tunnels; anyone in it coughs and digs at half speed), water pockets (blue: a flood down the open tunnel
   below washes anyone in it to the bottom), boulders (fall when the cell under them is dug and keep falling down any
   open shaft), crystal pillars (no digging; touching one lights up every gem within 5 cells for both for 2 s), hollows with
   geysers (every 5 s: launches anyone standing on the vent up 6 cells), and DYNAMITE (digging at a crate lights it; after
   GR.fuse s it blows a round hole of GR.blastR cells, rock too, sets off crates near it, and a digger too close is blown away
   and drops 3 gems). The layout is mirrored left to right every round, so it is fair; Pip starts top left and Bo top right.
   MOVING: ◀ ▶ walk, ▲ jump (one cell up), gravity: you fall down your own shafts. DIGGING: hold the action and a
   direction: ▼ down, ◀ ▶ sideways, ▼ with ◀ or ▶ the lower diagonal (it digs the side cell and the one under it: a
   staircase you can walk back up). No direction digs the way you face. You can't dig straight up. Holding keeps digging.
   GEMS: touch to collect: small 1, big 3, the round's STAR GEM 8 (deep, on the centre line, in a rock-walled pocket with
   one entrance each side). VEINS: runs of 5 gems with a streak of ore between them; all 5 by one digger is worth 3 more.
   Twice a round the golem sprinkles new small gems into the upper tunnels, and whenever a digger has none left in reach
   it hauls that digger back up to some, or sprinkles a few more for both.
   SABOTAGE: a boulder that lands on a digger BURIES them (1.5 s) and they drop 3 gem points as small gems nearby for
   anyone to grab. Both digging the same cell from opposite sides: CLANG, both bounce back. In a tunnel, the action
   facing the other digger SHOVES them a cell (0.8 s cooldown). Two diggers in one spot drift apart, but whoever is digging
   stands firm (else the dig would jump from cell to cell and start over).
   A ROUND: GR.roundT s, or early once the star gem and 80% of the gem points are taken. Most points wins it. Level: 10 s of
   sudden death, a star gem drops in the middle and the first to touch it wins. First to 3 rounds wins the match.
   A NEW PLACE EVERY ROUND: 1 Golden Earth (veins), 2 Dynamite Quarry (crates and boulders between old bones), 3 Blue Clay
   (lots of water and a stream across the middle that carries diggers outward), 4 Lights Low (only gems, glowing things,
   the headlamps and pillar flashes show), 5 Motherlode (a rock vault at the bottom with three star gems, a narrow soft seam
   into it each side, and a door in its roof that opens when both stand on the two plates at once; and LAVA that comes down
   from above, st.lava: whoever it catches is carried down).
   CATCH-UP HELP (gold, announced at GO, counted, off in sudden death): a GOLD PICKAXE for whoever is a round behind:
   digs 20% faster and Buried lasts 1 s.
   CONTROLS: p.input / p.pendingAct only, so keyboard, controller and touch all work.
   MODES.gemrush.plan(st, id, o) (the computer's route to the best gems per second over the grid) feeds the brain.
   The picture is in gem-rush-art.js (CAVE.rushArt). Sounds are Sfx.extra.gemrush*. */
(() => {
  const K = CAVE, TAU = Math.PI * 2;
  const GR = {
    cell: 34, cols: 26, rows: 40, creep: 22, walk: 158, grav: 1500, jumpV: 372, maxFall: 760, top: 58,
    soft: 0.17, packed: 0.4, gasT: 0.3, waterT: 0.3, tntT: 0.22, gold: 0.8, roundT: 40, sdT: 10, buryT: 1.5, goldBury: 1,
    coughT: 2, floodT: 3, geyserEvery: 5, geyserV: 520, shoveCD: 0.8, pillarT: 2, liftT: 1.5, w: 23, h: 29,
    sprinkle: [13, 26], fuse: 1.35, blastR: 2.35, vein: 3, lavaAt: 6, lavaV: 33, lavaRow: 28,
  };
  const C_ = GR.cell, NC = GR.cols, NR = GR.rows;
  // cell kinds
  const E = 0, SOFT = 1, PACK = 2, ROCK = 3, CRUM = 4, GAS = 5, WAT = 6, PIL = 7, BOUL = 8, VENT = 9, PLATE = 10, DOOR = 11, TNT = 12;
  const DIGT = { [SOFT]: GR.soft, [PACK]: GR.packed, [CRUM]: GR.soft, [GAS]: GR.gasT, [WAT]: GR.waterT, [TNT]: GR.tntT };
  const solid = k => k !== E;
  const diggable = k => DIGT[k] !== undefined;
  const TWISTS = [
    { title: 'Golden Earth', sub: 'Follow the veins' },
    { title: 'Dynamite Quarry', sub: 'Light a crate, then run!' },
    { title: 'Blue Clay', sub: 'Mind the stream' },
    { title: 'Lights Low', sub: 'Touch a crystal pillar to light the gems' },
    { title: 'Motherlode', sub: 'Both on the gold plates to open the vault. The lava is coming!' },
  ];

  /* ---------- the chamber: built mirrored for each round ---------- */
  function build(st, k) {
    const g = [], R = Math.random;
    for (let r = 0; r < NR; r++) g.push(new Array(NC).fill(E));
    const set = (r, c, v) => { if (r >= 0 && r < NR && c >= 0 && c < NC) { g[r][c] = v; g[r][NC - 1 - c] = v; } };
    const gems = [];
    const gem = (r, c, v) => { gems.push({ r, c, v, x: (c + 0.5) * C_, y: (r + 0.5) * C_, got: false }); if (c !== NC - 1 - c) gems.push({ r, c: NC - 1 - c, v, x: (NC - 1 - c + 0.5) * C_, y: (r + 0.5) * C_, got: false }); };
    const half = NC / 2;
    // the earth, softer near the top. Packed dirt lies in patches, not as single squares
    const ph = [R() * 9, R() * 9, R() * 9], patch = (r, c) => 0.5 + 0.27 * Math.sin(r * 0.62 + c * 0.55 + ph[0]) + 0.2 * Math.sin(r * 0.9 - c * 0.7 + ph[1]) + 0.12 * Math.sin(c * 1.9 + r * 0.3 + ph[2]) + (R() - 0.5) * 0.16;
    for (let r = 3; r < NR; r++) for (let c = 0; c < half; c++) {
      const d = r / NR, u = patch(r, c);
      set(r, c, u < 0.72 - d * 0.34 ? SOFT : R() < 0.965 - d * 0.03 ? PACK : ROCK);
    }
    // the side walls and the floor: rock
    for (let r = 0; r < NR; r++) set(r, 0, ROCK);
    for (let c = 0; c < half; c++) set(NR - 1, c, ROCK);
    // rock blobs
    const blobs = 4 + Math.floor(R() * 2);
    for (let n = 0; n < blobs; n++) { const r = 8 + Math.floor(R() * (NR - 12)), c = 2 + Math.floor(R() * (half - 4)), w = 1 + Math.floor(R() * 3); for (let a = 0; a < w; a++) for (let b = 0; b < 2; b++) set(r + b, c + a, ROCK); }
    // hollows with geysers
    for (let n = 0; n < 2; n++) { const r = 10 + n * 11 + Math.floor(R() * 4), c = 3 + Math.floor(R() * (half - 7)); for (let a = 0; a < 3; a++) { set(r, c + a, E); set(r - 1, c + a, E); set(r + 1, c + a, ROCK); } set(r + 1, c + 1, VENT); }
    // crystal pillars
    for (let n = 0; n < 2; n++) { const r = 9 + Math.floor(R() * (NR - 16)), c = 3 + Math.floor(R() * (half - 5)); set(r, c, PIL); set(r + 1, c, PIL); }
    // crumble seams
    for (let n = 0; n < 2; n++) { const r = 7 + Math.floor(R() * (NR - 14)), c = 2 + Math.floor(R() * (half - 7)); for (let a = 0; a < 4; a++) set(r, c + a, CRUM); }
    // gas and water pockets, boulders
    const nb = k === 1 ? 7 : k === 0 ? 2 : 3, nw = k === 2 ? 7 : 1, ng = k === 0 ? 1 : 2;
    const spot = (r0, r1) => { for (let tries = 0; tries < 40; tries++) { const r = r0 + Math.floor(R() * (r1 - r0)), c = 2 + Math.floor(R() * (half - 3)); if (g[r][c] === SOFT || g[r][c] === PACK) return [r, c]; } return null; };
    for (let n = 0; n < ng; n++) { const s = spot(6, NR - 4); if (s) set(s[0], s[1], GAS); }
    for (let n = 0; n < nw; n++) { const s = spot(5, NR - 6); if (s) set(s[0], s[1], WAT); }
    for (let n = 0; n < nb; n++) { const s = spot(4, NR - 6); if (s && solid(g[s[0] + 1][s[1]])) set(s[0], s[1], BOUL); }
    // Wet Dig: an underground stream across the middle
    if (k === 2) { const r = 17; for (let c = 2; c < half; c++) { set(r, c, E); set(r + 1, c, c % 5 === 0 ? PACK : ROCK); } st.stream = r; } else st.stream = -1;
    // gems: small and big, more and bigger deeper
    // veins: five gems in a run, one step along or down at a time (st.veins: for the ore between them and the bonus)
    st.veins = [];
    const has = (r, c) => gems.some(q => q.r === r && q.c === c);
    for (let n = 0; n < (k === 0 ? 4 : 2); n++) for (let tries = 0; tries < 30; tries++) {
      const span = (NR - 14) / (k === 0 ? 4 : 2), dc = R() < 0.5 ? -1 : 1, run = []; let r = 5 + Math.floor((n + R() * 0.7) * span), c = dc > 0 ? 2 + Math.floor(R() * (half - 7)) : half - 3 - Math.floor(R() * (half - 7));
      for (let i = 0; i < 5; i++) { run.push([r, c]); if (i % 2 || R() < 0.35) r++; c += dc; }
      if (run.some(([y, x]) => x < 1 || x >= half || y > NR - 8 || (g[y][x] !== SOFT && g[y][x] !== PACK) || has(y, x))) continue;
      for (const side of [0, 1]) { const v = { cells: run.map(([y, x]) => [y, side ? NC - 1 - x : x]), by: [0, 0] }; st.veins.push(v); }
      for (const [y, x] of run) { set(y, x, SOFT); gem(y, x, 1); gems[gems.length - 2].vein = st.veins[st.veins.length - 2]; gems[gems.length - 1].vein = st.veins[st.veins.length - 1]; }
      break;
    }
    for (let n = 0; n < (k === 0 ? 3 : 7); n++) { const s = spot(4, NR - 4); if (s && !has(s[0], s[1])) gem(s[0], s[1], s[0] > 20 && R() < 0.45 ? 3 : 1); }
    for (let n = 0; n < 3; n++) { const s = spot(9 + n * 8, 17 + n * 8); if (s && !has(s[0], s[1])) gem(s[0], s[1], 3); }
    // Dynamite Quarry: crates, each with a few gems packed round it behind rock
    if (k === 1) for (let n = 0; n < 4; n++) { const s = spot(6 + n * 7, 12 + n * 7); if (!s || has(s[0], s[1])) continue; set(s[0], s[1], TNT); for (const [dr, dc] of [[1, 1], [1, -1], [-1, 1]]) { const y = s[0] + dr, x = s[1] + dc; if (x < 1 || x >= half || y > NR - 4 || has(y, x) || g[y][x] === TNT || !diggable(g[y][x])) continue; set(y, x, dr > 0 ? ROCK : PACK); gem(y, x, dr > 0 && dc > 0 ? 3 : 1); } }
    // the star gem: deep on the centre line in a rock-walled pocket, one entrance each side
    const sr = 28 + Math.floor(R() * 4);
    st.stars = [];
    if (k !== 4) {
      for (const c of [half - 3, half - 2, half - 1]) { set(sr - 1, c, ROCK); set(sr + 1, c, ROCK); }
      for (let i = gems.length - 1; i >= 0; i--) if (Math.abs(gems[i].r - sr) < 2 && Math.abs(gems[i].x / C_ - half) < 3) gems.splice(i, 1);
      set(sr, half - 1, E); set(sr, half - 2, SOFT);
      st.stars.push({ x: half * C_, y: (sr + 0.5) * C_, r: sr, c: half - 1, cs: [half - 1, half], v: 8, got: false, star: true });
    } else {
      // Motherlode: the vault at the bottom (rows vr-1..vr+3), three star gems, a seam each side, a door in its roof
      const vr = NR - 7;
      for (let r = vr - 1; r <= vr + 3; r++) for (let c = half - 6; c < half; c++) set(r, c, ROCK);
      for (let r = vr; r <= vr + 2; r++) for (let c = half - 5; c < half; c++) set(r, c, E);
      // the narrow soft seam down the side into the vault
      for (let r = vr - 9; r <= vr + 1; r++) set(r, half - 7, SOFT);
      set(vr + 1, half - 6, SOFT);
      set(vr - 1, half - 1, DOOR);
      // the plates on the vault roof (stand on both at once)
      set(vr - 1, half - 4, PLATE);
      for (let i = gems.length - 1; i >= 0; i--) if (gems[i].r >= vr - 1 && Math.abs(gems[i].x / C_ - half) < 6) gems.splice(i, 1);
      st.vault = { r: vr, open: false, plates: [[vr - 1, half - 4], [vr - 1, NC - 1 - (half - 4)]] };
      st.stars.push({ x: (half - 3.5) * C_, y: (vr + 2.5) * C_, r: vr + 2, c: half - 4, v: 8, got: false, star: true });
      st.stars.push({ x: half * C_, y: (vr + 2.5) * C_, r: vr + 2, c: half - 1, cs: [half - 1, half], v: 8, got: false, star: true });
      st.stars.push({ x: (NC - 1 - (half - 4) + 0.5) * C_, y: (vr + 2.5) * C_, r: vr + 2, c: NC - 1 - (half - 4), v: 8, got: false, star: true });
    }
    // the surface: open air in rows 0-2, a ledge to start on
    for (let r = 0; r < 3; r++) for (let c = 1; c < half; c++) set(r, c, E);
    // never a boulder or a hazard right under the start
    for (let c = 1; c < 6; c++) for (let r = 3; r < 6; r++) if (g[r][c] !== SOFT && g[r][c] !== PACK) set(r, c, SOFT);
    // (a gem never sits in rock, but for those round a crate of dynamite)
    for (const q of gems) if (k !== 1 && !diggable(g[q.r][q.c])) g[q.r][q.c] = SOFT;
    for (const v of st.veins) v.cells = v.cells.filter(([r, c]) => gems.some(q => q.r === r && q.c === c));
    st.g = g; st.gems = gems.concat(st.stars);
    st.total = st.gems.reduce((a, q) => a + q.v, 0);
    st.crates = []; g.forEach((row, r) => row.forEach((v, c) => { if (v === TNT) st.crates.push({ r, c }); }));
  }
  const cellAt = (st, r, c) => (r < 0 ? E : r >= NR || c < 0 || c >= NC ? ROCK : st.g[r][c]);
  const colOf = x => Math.floor(x / C_), rowOf = y => Math.floor(y / C_);
  const cellOf = P => ({ r: rowOf(P.y - 4), c: colOf(P.x) });

  /* ---------- a round ---------- */
  function newRound(st, n, info) {
    const k = st.forceRound != null ? st.forceRound : Math.min(n - 1, TWISTS.length - 1);
    st.k = k; st.round = n; st.tw = TWISTS[k]; st.lastPick = 0;
    build(st, k);
    const w = info.wins || [0, 0];
    st.pl = [0, 1].map(id => ({
      id, x: id === 0 ? 4.5 * C_ : (NC - 4.5) * C_, y: 3 * C_, vx: 0, vy: 0, ground: true, face: id === 0 ? 1 : -1, ph: 0,
      dig: null, digAnim: 0, buried: 0, cough: 0, lift: 0, liftTo: null, knock: 0, shoveCD: 0, pts: 0, gold: info.suddenDeath || st.noHelp ? 0 : (w[1 - id] - w[id] >= 1 ? 1 : 0),
      streak: 0, streakT: 0, plate: false, geyT: 0,
    }));
    st.t = 0; st.cam = 0; st.falling = []; st.clouds = []; st.floods = []; st.res = null; st.sd = info.suddenDeath ? 0 : -1; st.sdStar = null;
    st.tnt = []; st.blasts = []; st.lava = 0; st.camCut = true; st.drew = false;
    st.flash = []; st.sprinkled = 0; st.sprinkle = []; st.more = -9; st.geyT = 0; st.lit = 0; st.endT = -1; st.chuckle = 0; st.clap = 0;
    st.known = [0, 1].map(() => st.g.map(row => row.map(() => false)));
    K.fx(st);
    for (let id = 0; id < 2; id++) { const o = K.ofx(st, id); o.hatDown = 0; o.sack = 0; }
    camera(st, 0, false); mirror(st);
  }

  /* ---------- effects, all at a spot of the chamber ---------- */
  const fx = (x, y, fn) => Lens.fx(x, y, fn), cx_ = c => (c + 0.5) * C_, cy_ = r => (r + 0.5) * C_;
  const say = (st, x, y, s, col = '#ffffff', size = 20) => fx(x, y, (X, Y) => FX.word(s, X, Y, col, size));
  // (what flies about is drawn by CAVE.art.fx, at spots of the chamber; COL: the earth of each place, the last one is its dust)
  const COL = [['#a8763e', '#6f4a2a', '#c99a58', '#c4a27a'], ['#b39a72', '#7d6648', '#cdb68c', '#cbb793'], ['#5f7886', '#3a5261', '#7d949b', '#7d9096'], ['#56646b', '#343f49', '#6f7d80', '#6d7a7a'], ['#7a4a3e', '#472a28', '#a5644a', '#a08070']], AF = () => K.art.fx;
  const crumbs = (st, x, y, n = 3) => { AF().bits(st, x, y, { n, cols: COL[st.k].slice(0, 3), v: 190, s: 7, w: 10 }); if (n > 2) AF().dust(st, x, y, { n: Math.ceil(n / 3), r: 11, v: 30, w: 14, col: COL[st.k][3], T: 0.5 }); };
  const glints = (st, x, y, n, col) => AF().bits(st, x, y, { n: Math.ceil(n * 0.7), cols: [col, '#fff6dc'], v: 230, s: 5, w: 8 });

  /* ---------- the tick ---------- */
  function tick(st, dt, live) {
    if (!st.pl) return;
    st.clock += dt;
    if (live) {
      st.t += dt;
      for (const P of st.pl) digger(st, P, dt);
      shoves(st); apart(st, dt);
      fallStep(st, dt); fuses(st, dt); cloudStep(st, dt); floodStep(st, dt); geysers(st, dt); sprinkle(st, dt); vault(st); lavaStep(st, dt);
      pickups(st);
      roundEnd(st, dt);
      if (st.chuckle > 0) st.chuckle -= dt;
    }
    for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; }
    camera(st, dt, live);
    lightLearn(st);
    for (const P of st.pl) { P.pop = Math.max(0, (P.pop || 0) - dt * 3); P.blow = Math.max(0, (P.blow || 0) - dt); P.land = Math.max(0, (P.land || 0) - dt * 5); }
    K.tickOfx(st, dt);
    K.tickFx(st, dt);
    mirror(st);
  }

  function digger(st, P, dt) {
    const p = G.players[P.id], i = p.input;
    if (P.shoveCD > 0) P.shoveCD -= dt;
    if (P.cough > 0) P.cough -= dt;
    if (P.knock > 0) P.knock -= dt;
    if (P.buried > 0) { P.buried -= dt; P.dig = null; return; }
    if (P.lift <= 0) clearOf(st, P);
    if (P.lift > 0) { // in the bucket: up, over and down
      P.lift -= dt; P.dig = null; const u = clamp(1 - P.lift / GR.liftT, 0, 1), k = u * u * (3 - 2 * u);
      P.x = P.liftFrom.x + (P.liftTo.x - P.liftFrom.x) * k; P.y = P.liftFrom.y + (P.liftTo.y - P.liftFrom.y) * k;
      if (P.lift <= 0) { P.x = P.liftTo.x; P.y = P.liftTo.y; P.vx = P.vy = 0; crumbs(st, P.x, P.y, 5); const q = cellOf(P); if (cellAt(st, q.r, q.c) !== E) { st.g[q.r][q.c] = E; crumbs(st, cx_(q.c), cy_(q.r), 8); Sfx.play('gemrushBoulderThud'); } } return; // (something fell into its landing place on the way: the bucket knocks it to bits)
    }
    const lr = (i.right ? 1 : 0) - (i.left ? 1 : 0);
    if (lr) P.face = lr;
    // digging: hold the action (and a direction)
    const cc = cellOf(P);
    if (i.act && P.ground && P.knock <= 0) {
      const dr = i.down ? 1 : 0, dc = lr || (i.down ? 0 : P.face);
      let tgt = null;
      if (dr && dc) {
        // the lower diagonal: the side cell first, then the one under it
        const side = cellAt(st, cc.r, cc.c + dc), low = cellAt(st, cc.r + 1, cc.c + dc);
        if (solid(side)) tgt = { r: cc.r, c: cc.c + dc };
        else if (solid(low)) tgt = { r: cc.r + 1, c: cc.c + dc };
      } else if (dr) tgt = { r: cc.r + 1, c: cc.c };
      else tgt = { r: cc.r, c: cc.c + dc };
      if (tgt) {
        const k = cellAt(st, tgt.r, tgt.c);
        if (k === E) { P.dig = null; if (!dr && lr) walk(st, P, lr, dt); }
        else if (!diggable(k)) { if (!P.dig || P.dig.r !== tgt.r || P.dig.c !== tgt.c) { Sfx.play('gemrushDigBlocked'); AF().hit(st, (P.x + cx_(tgt.c)) / 2, dr ? P.y : P.y - 14, { r: 17 }); if (k === PIL) ring(st, tgt.r, tgt.c); } P.dig = { r: tgt.r, c: tgt.c, t: 0, need: 99, blocked: true }; }
        else {
          if (!P.dig || P.dig.r !== tgt.r || P.dig.c !== tgt.c) P.dig = { r: tgt.r, c: tgt.c, t: 0, need: DIGT[k], start: st.t };
          // (sp is the time factor: the gold shovel takes 0.8 of the time, a cough twice the time. It used to be 1 / 0.8, which
          // made the gold shovel 25% SLOWER, so whoever lost a round usually lost the next ones too)
          const sp = (P.gold ? GR.gold : 1) * (P.cough > 0 ? 2 : 1);
          P.dig.t += dt / sp;
          P.digAnim += dt;
          if (Math.floor(P.digAnim * 9) !== Math.floor((P.digAnim - dt) * 9)) crumbs(st, cx_(tgt.c) - (tgt.c - cc.c) * 12, cy_(tgt.r) - (tgt.r - cc.r) * 12, 2);
          if (P.dig.t >= P.dig.need) { dug(st, P, tgt.r, tgt.c, k); P.dig = null; }
          if (k === TNT && st.tnt.some(q => q.r === tgt.r && q.c === tgt.c)) P.dig = null;
        }
      }
      P.vx = 0;
    } else {
      P.dig = null;
      walk(st, P, P.knock > 0 ? 0 : lr, dt);
    }
    // jump (one cell)
    if (p.pendingJump && P.ground && P.knock <= 0) { P.vy = -GR.jumpV; P.ground = false; Sfx.play('gemrushJump'); }
    // the stream (Wet Dig) carries anyone in it outward
    if (st.stream >= 0 && cc.r === st.stream && P.ground && !i.act) { const dir = P.x < NC * C_ / 2 ? -1 : 1; move(st, P, dir * 95 * dt, 0); }
    // gravity
    P.vy = Math.min(GR.maxFall, P.vy + GR.grav * dt);
    const was = P.ground;
    P.ground = false;
    move(st, P, 0, P.vy * dt);
    if (P.ground && !was) { if (P.vy > 330) { crumbs(st, P.x, P.y, 3); P.land = 1; } }
    if (P.ground) P.vy = 0;
    // pillars ring when touched
    for (const dc of [-1, 1]) if (cellAt(st, cc.r, cc.c + dc) === PIL && Math.abs(P.x - (cc.c + dc + 0.5) * C_) < C_ * 0.5 + GR.w / 2 + 2) ring(st, cc.r, cc.c + dc);
    // the bucket: a digger left above the top of the screen
    // (a hop near the top edge doesn't count, only standing up there or flying right out)
    if ((P.y - GR.h < st.cam - (P.ground ? 6 : 52) || (st.lava > 0 && P.y - GR.h * 0.6 < st.lava)) && st.res === null) lift(st, P); else rescue(st, P, dt);
    // plates (Motherlode)
    P.plate = !!(st.vault && !st.vault.open && st.vault.plates.some(([r, c]) => cc.r + 1 === r && cc.c === c && P.ground));
    // sealed in by rock (no way to dig, walk or jump out): after 1.5 s the golem taps the rock beside you and it cracks to soft earth
    if (P.ground) {
      const open = k => k === E || diggable(k), side = dc => open(cellAt(st, cc.r, cc.c + dc));
      const up = dc => cellAt(st, cc.r - 1, cc.c) === E && cellAt(st, cc.r - 1, cc.c + dc) === E;
      const way = side(-1) || side(1) || diggable(cellAt(st, cc.r + 1, cc.c)) || up(-1) || up(1);
      P.sealed = way ? 0 : (P.sealed || 0) + dt;
      if (P.sealed > 1.5) {
        P.sealed = 0;
        const dc = cc.c < NC / 2 ? 1 : -1, tc = cellAt(st, cc.r, cc.c + dc) === ROCK || cellAt(st, cc.r, cc.c + dc) === PIL ? cc.c + dc : cc.c - dc;
        if (tc > 0 && tc < NC - 1) { st.g[cc.r][tc] = SOFT; Sfx.play('gemrushDigBlocked'); glints(st, cx_(tc), cy_(cc.r), 10, '#bfeef2'); say(st, cx_(tc), cc.r * C_ - 6, 'Crack!', '#bfeef2', 18); }
      }
    }
  }
  function walk(st, P, lr, dt) {
    const target = lr * GR.walk;
    P.vx = P.knock > 0 ? P.vx * (1 - dt * 3) : target;
    if (P.vx) { move(st, P, P.vx * dt, 0); if (P.ground) P.ph += dt * 12; }
  }
  // earth or a boulder came down where a digger stands half in the next cell: a step aside. (Left like that, the next fall would
  // set it on top of that cell, in the middle of the earth above.) Right inside it: the cell crumbles
  function clearOf(st, P) {
    const hw = GR.w / 2, r0 = rowOf(P.y - GR.h + 1), r1 = rowOf(P.y - 1), c = colOf(P.x), shut = x => { for (let r = r0; r <= r1; r++) if (solid(cellAt(st, r, x))) return true; return false; };
    for (let r = r0; r <= r1; r++) if (diggable(cellAt(st, r, c)) || cellAt(st, r, c) === BOUL) { st.g[r][c] = E; crumbs(st, cx_(c), cy_(r), 8); }
    if (colOf(P.x - hw + 0.5) < c && shut(c - 1)) P.x = c * C_ + hw + 0.01; else if (colOf(P.x + hw - 0.5) > c && shut(c + 1)) P.x = (c + 1) * C_ - hw - 0.01;
  }
  // move with collision against solid cells (box GR.w x GR.h, feet at P.y)
  function move(st, P, dx, dy) {
    const hw = GR.w / 2, hh = GR.h;
    if (dx) {
      let nx = P.x + dx;
      const top = rowOf(P.y - hh + 1), bot = rowOf(P.y - 1);
      const edge = dx > 0 ? colOf(nx + hw) : colOf(nx - hw);
      for (let r = top; r <= bot; r++) if (solid(cellAt(st, r, edge))) { nx = dx > 0 ? edge * C_ - hw - 0.01 : (edge + 1) * C_ + hw + 0.01; break; }
      P.x = nx;
    }
    if (dy) {
      let ny = P.y + dy;
      const l = colOf(P.x - hw + 1), rr2 = colOf(P.x + hw - 1);
      if (dy > 0) { const row = rowOf(ny); for (let c = l; c <= rr2; c++) if (solid(cellAt(st, row, c))) { ny = row * C_; P.ground = true; break; } }
      else { const row = rowOf(ny - hh); for (let c = l; c <= rr2; c++) if (solid(cellAt(st, row, c))) { ny = (row + 1) * C_ + hh + 0.01; P.vy = 0; break; } }
      P.y = ny;
    }
  }
  // a cell dug out: hazards wake up
  function dug(st, P, r, c, k) {
    if (k === TNT) { light(st, r, c, P.id); return; }
    st.g[r][c] = E; crumbs(st, cx_(c), cy_(r), 6);
    st.stat.dug[P.id]++;
    K.ofx(st, P.id).dirt = Math.min(1, K.ofx(st, P.id).dirt + 0.006);
    Sfx.play(k === PACK ? 'gemrushDigPacked' : 'gemrushDigSoft');
    // the other digger on the same cell from the other side: CLANG
    const O = st.pl[1 - P.id];
    if (O.dig && O.dig.r === r && O.dig.c === c && O.dig.start !== undefined && Math.abs(O.dig.start - P.dig.start) < 0.3) {
      Sfx.play('gemrushShovelClang');
      for (const Q of [P, O]) { Q.knock = 0.25; Q.vx = (Q.x < (c + 0.5) * C_ ? -1 : 1) * 220; Q.dig = null; }
      st.stat.clangs++;
      say(st, cx_(c), r * C_ - 8, 'CLANG!', '#ffffff', 26); glints(st, cx_(c), cy_(r), 16, '#fff2c0'); G.shake = Math.max(G.shake || 0, 0.12);
    }
    if (k === GAS) { st.clouds.push({ x: (c + 0.5) * C_, y: (r + 0.5) * C_, t: 0 }); Sfx.play('gemrushGasPuff'); }
    if (k === WAT) flood(st, r, c);
    wake(st, r, c, P.id);
  }
  // look above a cell that just opened: a boulder falls, a crumble row drops
  function wake(st, r, c, by) {
    const up = cellAt(st, r - 1, c);
    if (up === BOUL) { st.g[r - 1][c] = E; st.falling.push({ c, y: (r - 1) * C_, vy: 0, wob: 0.25, by }); Sfx.play('gemrushBoulderRumble'); }
    if (up === CRUM) crumble(st, r - 1, c);
  }
  function crumble(st, r, c) {
    let a = c, b = c;
    while (cellAt(st, r, a - 1) === CRUM) a--;
    while (cellAt(st, r, b + 1) === CRUM) b++;
    for (let x = a; x <= b; x++) {
      st.g[r][x] = E;
      // the dirt falls into the tunnel below it
      let y = r + 1;
      while (y < NR - 1 && cellAt(st, y + 1, x) === E) y++;
      if (cellAt(st, y, x) === E && !st.pl.some(P => cellOf(P).r === y && Math.abs(P.x - cx_(x)) < (C_ + GR.w) / 2)) st.g[y][x] = SOFT;
      crumbs(st, cx_(x), cy_(r), 4);
    }
    for (let x = a; x <= b; x++) wake(st, r, x);
    Sfx.play('gemrushCrumbleRow');
  }
  function fallStep(st, dt) {
    for (const f of st.falling) {
      if (f.wob > 0) { f.wob -= dt; continue; }
      f.vy = Math.min(600, f.vy + GR.grav * dt);
      const ny = f.y + f.vy * dt, below = rowOf(ny + C_);
      // a digger under it: buried
      for (const P of st.pl) {
        if (P.lift > 0) continue;
        // the boulder breaks up on the digger it buries (left sitting on their head it floated in mid-air once they
        // walked off, and a digger who dug straight on down would be buried by the same boulder again and again)
        if (Math.abs(P.x - (f.c + 0.5) * C_) < C_ * 0.5 + GR.w / 2 - 4 && ny + C_ > P.y - GR.h && ny < P.y) {
          if (P.buried <= 0) bury(st, P, f.by);
          f.done = true; Sfx.play('gemrushBoulderThud'); G.shake = Math.max(G.shake || 0, 0.15);
          AF().hit(st, cx_(f.c), P.y - GR.h, { r: 40 }); AF().bits(st, cx_(f.c), P.y - GR.h, { n: 13, cols: ['#8a8480', '#6a645f', '#b0a694'], v: 330, s: 11 }); AF().dust(st, cx_(f.c), P.y - 10, { n: 6, r: 20, v: 90, w: 24, col: COL[st.k][3] });
          break;
        }
      }
      if (f.done) continue;
      if (solid(cellAt(st, below, f.c))) { f.y = (below - 1) * C_; settle(st, f); f.done = true; }
      else f.y = ny;
    }
    st.falling = st.falling.filter(f => !f.done);
    // nothing floats: a boulder left with nothing under it (the one below it fell, a digger it buried walked away, a
    // geyser or a crumbled row opened the cell) falls too, unless a digger is standing right under it
    st.scanT = (st.scanT || 0) - dt;
    if (st.scanT <= 0) {
      st.scanT = 0.1;
      for (let r = NR - 3; r >= 0; r--) for (let c = 1; c < NC - 1; c++) {
        if (st.g[r][c] !== BOUL || st.g[r + 1][c] !== E) continue;
        if (st.pl.some(P => { const q = cellOf(P); return P.lift <= 0 && q.c === c && (q.r === r + 1 || q.r === r); })) continue;
        st.g[r][c] = E; st.falling.push({ c, y: r * C_, vy: 0, wob: 0.25 }); Sfx.play('gemrushBoulderRumble');
      }
    }
  }
  function settle(st, f) {
    let r = Math.round(f.y / C_);
    while (r > 0 && cellAt(st, r, f.c) !== E) r--;
    if (r >= 0 && r < NR) st.g[r][f.c] = BOUL;
    crumbs(st, cx_(f.c), (r + 1) * C_, 6);
    Sfx.play('gemrushBoulderThud'); G.shake = Math.max(G.shake || 0, 0.15);
  }
  function bury(st, P, by) {
    P.buried = P.gold ? GR.goldBury : GR.buryT; P.dig = null; P.vx = 0;
    st.stat.buried[P.id]++;
    if (by !== undefined && by !== null) st.stat.caveins[by]++;
    Sfx.play('gemrushBuried'); st.chuckle = 1.4; Sfx.play('gemrushGolemChuckle');
    say(st, P.x, P.y - 44, 'Buried!', '#ffd0a0', 24);
    spill(st, P);
  }
  // drops up to 3 gem points nearby, for anyone to grab
  function spill(st, P) {
    const n = Math.min(3, P.pts);
    if (n > 0) {
      P.pts -= n; Sfx.play('gemrushGemScatter');
      const cc = cellOf(P), spots = [];
      for (let d = 1; d <= 3 && spots.length < n; d++) for (let a = -d; a <= d && spots.length < n; a++) for (const b of [-d, d, 0]) { const r = cc.r + b, c = cc.c + a; if (cellAt(st, r, c) === E && solid(cellAt(st, r + 1, c)) && !spots.some(s => s[0] === r && s[1] === c) && spots.length < n) spots.push([r, c]); }
      while (spots.length < n) spots.push([cc.r, clamp(cc.c + (spots.length % 2 ? 1 : -1), 1, NC - 2)]);
      for (const [r, c] of spots) st.gems.push({ r, c, v: 1, x: cx_(c), y: cy_(r), got: false, drop: 0.4, fx: P.x, fy: P.y - 16, ft: st.clock });
    }
  }

  /* ---------- dynamite ---------- */
  function light(st, r, c, by) {
    if (st.tnt.some(q => q.r === r && q.c === c)) return;
    st.tnt.push({ r, c, t: 0, by }); Sfx.play('gemrushFuse'); say(st, cx_(c), r * C_ - 8, 'Run!', '#ffd76a', 24);
  }
  function fuses(st, dt) {
    for (const q of st.tnt) {
      q.t += dt; if (st.g[q.r][q.c] !== TNT) { q.done = true; continue; } // (it fell to another blast)
      if (Math.random() < dt * 40) AF().bits(st, cx_(q.c) + 6, q.r * C_ - 8, { n: 1, cols: ['#ffe08a', '#f6a144'], v: 170, s: 4, w: 3, sp: 2 });
      if (q.t >= GR.fuse) { q.done = true; blast(st, q); }
    }
    st.tnt = st.tnt.filter(q => !q.done);
  }
  function blast(st, q) {
    const x = cx_(q.c), y = cy_(q.r), R = GR.blastR; st.stat.blasts[q.by]++;
    Sfx.play('gemrushBoom'); G.shake = Math.max(G.shake || 0, 0.4); Lens.kick(0, 9); Lens.punch(0.05); Lumen.flash('#ffd89a', 0.3); st.blasts.push({ x, y, t: 0 });
    AF().boom(st, x, y, 1, COL[st.k].slice(0, 3), COL[st.k][3]); AF().ring(st, x, y, { r: 150, T: 0.4 });
    for (let r = Math.floor(q.r - R); r <= q.r + R; r++) for (let c = Math.floor(q.c - R); c <= q.c + R; c++) {
      if (r < 3 || r > NR - 2 || c < 1 || c > NC - 2 || Math.hypot(r - q.r, c - q.c) > R) continue;
      const k = st.g[r][c]; if (k === E || k === PLATE || k === DOOR || k === VENT) continue;
      if (k === TNT && !(r === q.r && c === q.c)) { const o = st.tnt.find(z => z.r === r && z.c === c); if (o) o.t = Math.max(o.t, GR.fuse - 0.2); else st.tnt.push({ r, c, t: GR.fuse - 0.25, by: q.by }); continue; }
      st.g[r][c] = E; if (k === GAS) st.clouds.push({ x: cx_(c), y: cy_(r), t: 0 });
    }
    for (const P of st.pl) {
      const d = Math.hypot(P.x - x, P.y - GR.h / 2 - y) / C_; if (d > R + 0.6 || P.lift > 0 || P.buried > 0) continue;
      const s = Math.sign(P.x - x) || (P.id ? 1 : -1); P.knock = 0.7; P.vx = s * 330; P.vy = -330; P.ground = false; P.dig = null; P.blow = 0.9; st.stat.blown[P.id]++;
      say(st, P.x, P.y - 48, 'Kaboom!', '#ffb070', 26); spill(st, P); st.chuckle = 1.4; Sfx.play('gemrushGolemChuckle');
    }
  }

  /* ---------- the lava of the last round comes down from above ---------- */
  function lavaStep(st, dt) {
    for (const b of st.blasts) b.t += dt; st.blasts = st.blasts.filter(b => b.t < 1.2);
    if (st.k !== 4) return;
    const was = st.lava; st.lava = Math.min(GR.lavaRow * C_, Math.max(0, st.t - GR.lavaAt) * GR.lavaV + (st.t > GR.lavaAt ? 2 * C_ : 0));
    if (st.lava > 0 && !was) { Sfx.play('gemrushLava'); K.msg(st, 'Lava from above! Keep digging down!', '#ffb070', 2.6); G.shake = Math.max(G.shake || 0, 0.3); }
  }
  function cloudStep(st, dt) {
    for (const q of st.clouds) {
      q.t += dt;
      const r = rowOf(q.y), c = colOf(q.x);
      if (cellAt(st, r - 1, c) === E && q.t > 0.3) q.y -= 52 * dt;
      for (const P of st.pl) if (Math.hypot(P.x - q.x, P.y - 15 - q.y) < 38 && P.cough <= 0.2) { if (P.cough <= 0) Sfx.play('gemrushCough'); P.cough = GR.coughT; }
    }
    st.clouds = st.clouds.filter(q => q.t < 2.6);
  }
  // water: down the open tunnel under the pocket; anyone in it is washed to the bottom
  function flood(st, r, c) {
    let y = r; while (y < NR - 1 && cellAt(st, y + 1, c) === E) y++;
    st.floods.push({ c, r0: r, r1: y, t: 0 });
    Sfx.play('gemrushWaterGush');
    for (const P of st.pl) { const q = cellOf(P); if (q.c === c && q.r >= r && q.r <= y && y > q.r) { P.x = (c + 0.5) * C_; P.y = (y + 1) * C_ - 0.01; P.vy = 0; Sfx.play('gemrushWashAway'); say(st, P.x, P.y - 40, 'Whoosh!', '#bfe6ff', 20); AF().drops(st, P.x, P.y - 6, { n: 12, v: 300 }); } }
  }
  function floodStep(st, dt) { for (const f of st.floods) f.t += dt; st.floods = st.floods.filter(f => f.t < GR.floodT); }
  function geysers(st, dt) {
    const prev = st.geyT; st.geyT += dt;
    const fire = Math.floor(st.geyT / GR.geyserEvery) !== Math.floor(prev / GR.geyserEvery);
    st.geyOn = (st.geyT % GR.geyserEvery) < 0.5;
    if (!fire) return;
    let any = false;
    for (const P of st.pl) {
      const q = cellOf(P);
      if (cellAt(st, q.r + 1, q.c) !== VENT || !P.ground || P.buried > 0 || P.lift > 0) continue;
      // the jet blasts the earth above the vent open (up to 6 cells, not through rock) and a nook each side at the top,
      // so it really is a way back up: steer ◀ ▶ at the top to step off. (The hollow is only 2 cells high and nobody
      // can dig upward, so before this the jet only bumped the digger's head on the roof.)
      let top = q.r;
      for (let r = q.r - 1; r >= Math.max(3, q.r - 6); r--) { const k = cellAt(st, r, q.c); if (k !== E && !diggable(k)) break; st.g[r][q.c] = E; top = r; }
      if (top < q.r - 1) for (const dc of [-1, 1]) { const k = cellAt(st, top, q.c + dc); if (diggable(k)) st.g[top][q.c + dc] = E; }
      crumbs(st, P.x, top * C_, 10); AF().drops(st, P.x, P.y, { n: 16, v: 380 });
      P.vy = -Math.max(GR.geyserV, Math.sqrt(2 * GR.grav * ((q.r - top) * C_ + 10))); P.ground = false; P.dig = null; any = true; st.stat.geysers[P.id]++;
      if (!K.quiet(P.id)) say(st, P.x, P.y - 44, 'Whoosh!', '#bfe6ff', 22);
    }
    Sfx.play(any ? 'gemrushGeyserLaunch' : 'gemrushGeyserPuff');
  }
  function ring(st, r, c) {
    const key = r + ':' + c;
    if (st.flash.some(f => f.key === key && f.t > 0)) return;
    st.flash = st.flash.filter(f => f.t > 0);
    st.flash.push({ key, r, c, t: GR.pillarT });
    Sfx.play('gemrushPillarRing');
  }
  function sprinkle(st, dt) {
    for (const f of st.flash) f.t -= dt;
    if (st.sprinkled < GR.sprinkle.length && st.t > GR.sprinkle[st.sprinkled]) {
      st.sprinkled++;
      Sfx.play('gemrushSprinkle');
      // 5 small gems into the upper tunnels (open cells with a floor), mirrored pairs where it can
      const top = rowOf(st.cam) + 1, spots = [];
      for (let r = top; r < top + 14 && r < NR - 1; r++) for (let c = 1; c < NC / 2; c++) if (cellAt(st, r, c) === E && solid(cellAt(st, r + 1, c)) && cellAt(st, r, NC - 1 - c) === E && solid(cellAt(st, r + 1, NC - 1 - c))) spots.push([r, c]);
      for (let n = 0; n < 3 && spots.length; n++) {
        const [r, c] = spots.splice(Math.floor(Math.random() * spots.length), 1)[0];
        for (const cc of n < 2 ? [c, NC - 1 - c] : [Math.random() < 0.5 ? c : NC - 1 - c]) if (st.gems.filter(q => q.sprk === st.sprinkled).length < 5) shower(st, r, cc);
      }
      if (st.gems.filter(q => q.sprk === st.sprinkled).length < 3) for (const P of st.pl) handful(st, P); // (hardly any open tunnel in the picture, as at the very bottom)
      st.sprinkle.push({ t: 0 });
      K.msg(st, 'The golem sprinkles more gems!', '#bff8ef', 2);
    }
    for (const s of st.sprinkle) s.t += dt;
    st.sprinkle = st.sprinkle.filter(s => s.t < 1.4);
  }
  function shower(st, r, c) { st.gems.push({ r, c, v: 1, x: (c + 0.5) * C_, y: (r + 0.5) * C_, got: false, sprk: st.sprinkled, drop: 0.8, fx: cx_(c), fy: r * C_ - 420, ft: st.clock }); st.total++; }
  // Two small gems a few steps from a digger, on its own level, each in a nook it can dig its way to
  function handful(st, P) {
    const { r, c } = cellOf(P), can = x => { const k = cellAt(st, r, x); return x > 0 && x < NC - 1 && (k === E || diggable(k) && k !== TNT && k !== WAT && k !== GAS); }, L = [];
    for (const d of [-1, 1]) for (let n = 1; n < 9 && can(c + d * n); n++) if (n > 2 && solid(cellAt(st, r + 1, c + d * n)) && cellAt(st, r - 1, c + d * n) !== BOUL && !st.gems.some(q => !q.got && q.r === r && Math.abs(q.c - c - d * n) < 2)) L.push(c + d * n);
    const any = L.length > 0; for (let n = 0; n < 2 && L.length; n++) { const x = L.splice(Math.floor(Math.random() * L.length), 1)[0]; if (cellAt(st, r, x) !== E) { st.g[r][x] = E; crumbs(st, cx_(x), cy_(r), 6); } shower(st, r, x); for (let i = L.length - 1; i >= 0; i--) if (Math.abs(L[i] - x) < 2) L.splice(i, 1); }
    return any;
  }
  // Shut in a corner without even room for a nook: over to where there is earth to dig, and the gems with it
  function over(st, P) {
    const can = (r, c) => { const k = cellAt(st, r, c); return c > 0 && c < NC - 1 && (k === E || diggable(k) && k !== TNT && k !== WAT && k !== GAS); }, h = cellOf(P); let best = null;
    for (let r = Math.max(rowOf(st.cam) + 3, h.r - 8); r <= Math.max(h.r, rowOf(st.cam) + 8) && r < NR - 1; r++) for (let c = 2; c < NC - 2; c++) { if (r === h.r && Math.abs(c - h.c) < 3 || !can(r, c) || !solid(cellAt(st, r + 1, c)) || cellAt(st, r - 1, c) === BOUL) continue; let n = 0; for (const d of [-1, 1]) for (let i = 1; i < 7 && can(r, c + d * i); i++) n++; const v = n - Math.abs(c - h.c) * 0.2; if (n > 5 && (!best || v > best.v)) best = { v, r, c }; }
    if (!best) return; if (cellAt(st, best.r, best.c) !== E) { st.g[best.r][best.c] = E; crumbs(st, cx_(best.c), cy_(best.r), 6); } haul(st, P, best, 'Over you go!', '#bff8ef'); st.more = st.clock - 3;
  }
  function vault(st) {
    const v = st.vault; if (!v || v.open) return;
    if (st.pl[0].plate && st.pl[1].plate) {
      v.open = true;
      const half = NC / 2;
      for (const c of [half - 1, half]) st.g[v.r - 1][c] = E;
      Sfx.play('gemrushVaultOpen'); G.shake = 0.3;
      K.msg(st, 'The vault door is open! Race for the star gems!', C.gold, 2.4);
    }
  }
  // Nothing left to dig for from down here (you can't dig up)? Then the golem hauls that digger back up to gems that still show, or, if there are none, sprinkles a few for both.
  function rescue(st, P, dt) {
    if (st.res || st.sd >= 0 || st.t > GR.roundT - 4) { P.none = 0; return; } if (!P.ground) return; // (a vent that keeps blowing somebody up a shut shaft doesn't start the count again)
    P.noneT = (P.noneT || P.id * 0.25) - dt; if (P.noneT > 0) return; P.noneT = 0.5; P.none = plan(st, P.id, {}) ? 0 : (P.none || 0) + 0.5; if (P.none < 1.5) return; P.none = 0;
    const lo = Math.max(st.cam + (st.cam < NR * C_ - viewH() ? 80 : 8), st.lava > 0 ? st.lava + 150 : 0); let best = null; // (the picture still creeps down: nothing near its top edge)
    for (const q of st.gems) {
      if (q.got || q.star || q.drop > 0 || q.y < lo || q.y > P.y + 40) continue; const own = cellAt(st, q.r, q.c); if (own !== E && !diggable(own)) continue; // (not the ones shut in rock, those need dynamite)
      for (const d of [2, -2, 3, -3, 1, -1]) { const c = q.c + d, k = cellAt(st, q.r, c); if (c < 1 || c > NC - 2 || !(k === E || diggable(k) && k !== TNT && k !== WAT && k !== GAS) || !solid(cellAt(st, q.r + 1, c)) || cellAt(st, q.r - 1, c) === BOUL) continue;
        let way = true; for (let i = Math.sign(d); i !== d && way; i += Math.sign(d)) { const w = cellAt(st, q.r, q.c + i); way = w === E || diggable(w) && w !== TNT; } if (!way) continue; // (earth it can dig all the way to the gem)
        const near = st.gems.reduce((a, z) => a + (!z.got && z.r >= q.r && z.r < q.r + 7 && Math.abs(z.c - q.c) < 7 ? z.v : 0), 0), O = st.pl[1 - P.id], v = near + Math.min(4, Math.hypot(O.x - cx_(c), O.y - cy_(q.r)) / 90) - Math.abs(d) * 0.1; if (!best || v > best.v) best = { v, r: q.r, c }; }
    }
    if (best) { if (cellAt(st, best.r, best.c) !== E) { st.g[best.r][best.c] = E; crumbs(st, cx_(best.c), cy_(best.r), 6); } haul(st, P, best, 'Up you go!', '#bff8ef'); }
    else if (st.clock - st.more > 5) { st.more = st.clock; for (const q of st.pl) if (q.lift <= 0 && q.buried <= 0 && !handful(st, q) && q === P) over(st, P); st.sprinkle.push({ t: 0 }); Sfx.play('gemrushSprinkle'); K.msg(st, 'The golem sprinkles more gems!', '#bff8ef', 2); } // (nothing left up there either: a few for both)
  }
  function haul(st, P, best, word, col) { P.lift = GR.liftT; P.dig = null; P.vx = P.vy = 0; P.liftFrom = { x: P.x, y: P.y }; P.liftTo = { x: cx_(best.c), y: (best.r + 1) * C_ - 0.01 }; Sfx.play('gemrushGolemLift'); say(st, P.x, P.y - 40 < Lens.view().y + 92 ? P.y + 40 : P.y - 40, word, col, 22); } // (the word below the digger where the points would cover it)
  // Is there a way on from this spot: sideways, down or up a step, through whatever can be dug? (Some hollows have rock and pillars all round and a vent for a floor)
  function wayOn(st, r, c) {
    const go = (y, x) => { const k = cellAt(st, y, x); return y < NR - 1 && x > 0 && x < NC - 1 && (k === E || diggable(k) && k !== TNT); }, seen = new Set([r * NC + c]), L = [[r, c]];
    while (L.length && seen.size < 16) { const [y, x] = L.shift(); for (const [a, b] of [[y, x - 1], [y, x + 1], [y + 1, x]]) if (go(a, b) && !seen.has(a * NC + b)) { seen.add(a * NC + b); L.push([a, b]); } }
    return seen.size >= 16;
  }
  function lift(st, P) {
    // let down in a miner's bucket to an open spot on the screen, one with a way on
    const hot = st.lava > 0 && P.y - GR.h * 0.6 < st.lava + 4;
    let best = null; const floor = Math.max(st.cam + 60, st.lava > 0 ? st.lava + 130 : 0), want = Math.max(st.cam + 200, floor + 60);
    for (let r = rowOf(floor) + 1; r < NR - 1; r++) for (let c = 1; c < NC - 1; c++) {
      if (cellAt(st, r, c) !== E || !solid(cellAt(st, r + 1, c)) || (st.vault && !st.vault.open && r >= st.vault.r)) continue;
      const d = Math.abs(r * C_ - want) + Math.abs(cx_(c) - P.x) * 0.5;
      if (!best || d < best.d && wayOn(st, r, c)) best = { d: wayOn(st, r, c) ? d : 1e6 + d, r, c };
    }
    if (!best) { const r = Math.min(NR - 3, rowOf(want)), c = clamp(colOf(P.x), 1, NC - 2); st.g[r][c] = E; best = { r, c }; }
    haul(st, P, best, hot ? 'Hot! Hot!' : 'Down you go!', hot ? '#ffb070' : '#bff8ef');
  }
  function shoves(st) {
    for (const P of st.pl) {
      const p = G.players[P.id], O = st.pl[1 - P.id];
      if (!p.pendingAct || P.shoveCD > 0 || P.buried > 0 || O.buried > 0 || P.lift > 0 || O.lift > 0) continue;
      const dir = Math.sign(O.x - P.x);
      if (Math.abs(O.x - P.x) < C_ + 6 && Math.abs(O.y - P.y) < 14 && dir === P.face) {
        P.shoveCD = GR.shoveCD; O.knock = 0.3; O.vx = dir * 340; O.dig = null;
        st.stat.shoves[P.id]++;
        Sfx.play('gemrushShove');
        say(st, O.x, O.y - 40, 'Shove!', '#ffffff', 22); AF().hit(st, (O.x + P.x) / 2, P.y - 14, { r: 30 });
      }
    }
  }
  // two diggers in one spot: they nudge each other apart (paint and people both read better so)
  function apart(st, dt) {
    const [a, b] = st.pl, dx = b.x - a.x; if (Math.abs(dx) > GR.w * 0.9 || Math.abs(a.y - b.y) > 20 || a.lift > 0 || b.lift > 0 || a.buried > 0 || b.buried > 0) return;
    const s = dx > 0 || (dx === 0 && st.round % 2) ? 1 : -1; const v = P => (P.dig && !P.dig.blocked ? 0 : 60 * dt); move(st, a, -s * v(a), 0); move(st, b, s * v(b), 0); // (whoever is digging stands firm: else the dig jumps from one cell to the next and starts over)
  }
  function pickups(st) {
    const order = Math.random() < 0.5 ? st.pl : [st.pl[1], st.pl[0]];
    for (const q of st.gems) {
      if (q.got) continue;
      if (q.drop > 0) { q.drop -= 1 / 120; continue; }
      if (st.g[q.r] && solid(cellAt(st, q.r, q.c)) && !q.star) continue;
      // a loose gem (its cell dug open) tumbles down to the next floor
      if (!q.sd && q.r < NR - 1 && (q.cs || [q.c]).every(c => cellAt(st, q.r + 1, c) === E)) { q.vy = Math.min(500, (q.vy || 0) + GR.grav / 120); q.y += q.vy / 120; if (q.y > (q.r + 1.5) * C_) q.r++; }
      else if (q.vy) { q.vy = 0; q.y = (q.r + 0.5) * C_; }
      for (const P of order) {
        if (P.buried > 0 || P.lift > 0) continue;
        if (Math.abs(P.x - q.x) < 23 && Math.abs((P.y - GR.h / 2) - q.y) < 24) {
          q.got = true; q.gotT = st.clock; q.by = P.id; P.pts += q.v; P.pop = 1; st.stat.gems[P.id] += q.v; st.lastPick = st.t;
          if (q.star) { st.stat.stars[P.id]++; Sfx.play('gemrushStarGem'); say(st, q.x, q.y - 34, 'STAR GEM! +8', C.gold, 32); glints(st, q.x, q.y, 30, '#ffd76a'); AF().ring(st, q.x, q.y, { r: 110, col: '#ffe9a0', T: 0.6 }); Lens.punch(0.05); }
          else {
            P.streak = st.t - P.streakT < 1.5 ? P.streak + 1 : 0; P.streakT = st.t;
            Sfx.play(q.v >= 3 ? 'gemrushBigGem' : 'gemrushGemTing', 1 + Math.min(P.streak, 8) * 0.06);
            say(st, q.x, q.y - 20, '+' + q.v, q.v >= 3 ? C.gold : '#bff8ef', q.v >= 3 ? 24 : 17); glints(st, q.x, q.y, q.v >= 3 ? 14 : 6, q.v >= 3 ? '#ffd76a' : '#bff8ef');
            // a whole vein
            if (q.vein && ++q.vein.by[P.id] === q.vein.cells.length && q.vein.cells.length > 3) { P.pts += GR.vein; st.stat.veins[P.id]++; Sfx.play('gemrushGolemClap'); say(st, P.x, P.y - 62, 'Whole vein! +' + GR.vein, C.gold, 26); glints(st, P.x, P.y - 20, 22, '#ffd76a'); }
          }
          K.ofx(st, P.id).sack = Math.min(1, P.pts / 30);
          if (st.sdStar === q) { st.res = true; matchRoundEnd(P.id, NAMES[P.id] + ' grabbed the sudden-death star!'); }
          break;
        }
      }
    }
  }
  function roundEnd(st, dt) {
    if (st.res) return;
    const left = GR.roundT - st.t;
    if (st.sd < 0 && left <= 10 && left + dt > 10) Music.cue({ song: 'cavedigFast' });
    if (st.sd < 0 && left <= 5 && Math.ceil(left) !== Math.ceil(left + dt)) Sfx.play('gemrushTimerTick');
    const starsLeft = st.gems.some(q => q.star && !q.got), taken = st.gems.reduce((a, q) => a + (q.got ? q.v : 0), 0);
    const [A, B] = st.pl;
    // also over early when every gem left is above both diggers (you cannot dig up) and nobody has found one for 6 s
    const below = P => cellOf(P).r, dry = st.t > 16 && st.t - (st.lastPick || 0) > 4 && st.gems.every(q => q.got || q.y < st.lava || (q.r < below(A) - 1 && q.r < below(B) - 1));
    if (st.sd < 0 && (st.t >= GR.roundT || (!starsLeft && taken >= st.total * 0.8) || dry)) {
      if (A.pts !== B.pts) { finishRound(st, A.pts > B.pts ? 0 : 1, (A.pts > B.pts ? 'Pip' : 'Bo') + ' dug up more gems! ' + Math.max(A.pts, B.pts) + ' to ' + Math.min(A.pts, B.pts)); return; }
      // level: sudden death
      st.sd = 0; startSD(st);
    } else if (st.sd >= 0) {
      st.sd += dt;
      if (st.sd > GR.sdT) { st.res = true; matchRoundEnd(-1, 'Nobody reached the star. A tie!'); }
    }
  }
  function startSD(st) {
    const c = NC / 2, mid = Math.max(...st.pl.map(P => cellOf(P).r));
    let r = clamp(mid, 4, NR - 3);
    // carve a little hollow in the middle and drop a star into it
    for (const cc of [c - 1, c]) { if (diggable(cellAt(st, r, cc)) || cellAt(st, r, cc) === ROCK || cellAt(st, r, cc) === BOUL) st.g[r][cc] = E; if (!solid(cellAt(st, r + 1, cc))) st.g[r + 1][cc] = ROCK; }
    // make sure both can get there: soft earth (not rock) down the middle and along the row to each digger
    const top = Math.min(...st.pl.map(P => cellOf(P).r));
    const soften = (rr, cc) => { const k = cellAt(st, rr, cc); if (rr > 2 && rr < NR - 1 && cc > 0 && cc < NC - 1 && (k === ROCK || k === BOUL || k === PIL || k === DOOR || k === VENT)) st.g[rr][cc] = SOFT; };
    for (let rr = top; rr < r; rr++) { soften(rr, c - 1); soften(rr, c); }
    for (const P of st.pl) { const pc = cellOf(P); if (pc.r !== r) continue; const d = Math.sign(c - 0.5 - pc.c); for (let cc = pc.c; cc !== c - 1 && cc !== c; cc += d) { soften(r, cc); if (!solid(cellAt(st, r + 1, cc))) st.g[r + 1][cc] = PACK; } }
    st.sdStar = { r, c, cs: [c - 1, c], v: 8, x: c * C_, y: (r + 0.5) * C_, got: false, star: true, sd: true, drop: 0.6 };
    st.gems.push(st.sdStar);
    Sfx.play('gemrushStarGem');
    K.msg(st, 'Level! Sudden death: first to the star gem in the middle wins!', C.gold, 3);
  }
  function finishRound(st, w, reason) {
    st.res = true;
    st.stat.wins[w]++;
    K.ofx(st, 1 - w).hatDown = 1.4;
    Sfx.play('gemrushGolemClap'); Sfx.play('gemrushRoundWin');
    const fin = G.match && G.match.wins[w] + 1 >= G.match.need;
    if (fin) { K.ofx(st, w).crown = 1; Sfx.play('gemrushCrowning'); }
    matchRoundEnd(w, reason);
  }

  /* ---------- the camera and the players' bodies ---------- */
  const viewH = () => H - GR.top, LW = NC * C_;
  function camera(st, dt, live) {
    const up = st.pl.filter(P => P.lift <= 0), mid = up.length ? up.reduce((a, P) => a + P.y, 0) / up.length : st.cam + 200;
    const maxCam = NR * C_ - viewH() + 10;
    const want = clamp(Math.max(st.t * GR.creep, mid - viewH() * 0.5), 0, maxCam);
    st.cam = want > st.cam ? approach(st.cam, want, Math.max(36, (want - st.cam) * 3) * dt) : st.cam;
    // what shows: the golem over the chamber before the round, then both diggers, closer when they are close
    const m = G.match, end = m && m.phase === 'end', win = end && m.end && m.end.winner >= 0 ? st.pl[m.end.winner] : null; let z = 1, x = LW / 2, y = st.cam - GR.top + H / 2;
    if (!st.t && !st.res) { y = 20; z = 1; }
    else if (win && win.lift <= 0) { z = 1.45; x = win.x; y = win.y - 84; }
    else {
      const [a, b] = st.pl, dx = Math.abs(a.x - b.x), dy = Math.abs(a.y - b.y); z = clamp(Math.min(W / (dx + 330), H / (dy + 270)), 1, 1.4);
      x = (a.x + b.x) / 2; y = clamp((a.y + b.y) / 2, st.cam - GR.top + H / 2 / z, 1e9);
    }
    const hw = W / z / 2, hh = H / z / 2; x = clamp(x, -38 + hw, LW + 38 - hw); y = Math.min(y, NR * C_ + 14 - hh);
    if (st.camCut) { st.camCut = false; Lens.free = true; Lens.cut(z, x, y); Lens.free = true; return; }
    Lens.to(dt, z, x, y, live ? 2.6 : 1.8);
  }
  function mirror(st) { for (const P of st.pl) K.place(P.id, Lens.sx(P.x), Lens.sy(P.y)); }
  // what each player has seen (for the computer in Lights Low: it only knows what its own lamp and the pillars showed)
  function lightLearn(st) {
    for (let id = 0; id < 2; id++) {
      const P = st.pl[id], cc = cellOf(P), kn = st.known[id];
      for (let r = cc.r - 3; r <= cc.r + 3; r++) for (let c = cc.c - 3; c <= cc.c + 3; c++) if (r >= 0 && r < NR && c >= 0 && c < NC) kn[r][c] = true;
      for (const f of st.flash) if (f.t > 0) for (let r = f.r - 5; r <= f.r + 5; r++) for (let c = f.c - 5; c <= f.c + 5; c++) if (r >= 0 && r < NR && c >= 0 && c < NC) kn[r][c] = true;
    }
  }

  /* ---------- the plan: a route to the best gems per second (the computer reads it) ----------
     Dijkstra over standing spots (cells with something solid under them). Moves: walk or dig sideways, dig down (and fall),
     the lower diagonal (side cell and the one under it), and a jump up one step. o: { star (how much the star counts),
     avoid (boulder lines and gas cost extra), seen (only what the lamp showed, Lights Low), look (also counts gems near
     the target) }. Returns { goal, path: [{r, c, how}], value } or null. */
  function plan(st, id, o = {}) {
    const P = st.pl[id], start = cellOf(P);
    const seen = o.seen ? st.known[id] : null;
    const kind = (r, c) => { const k = cellAt(st, r, c); if (!seen || (r >= 0 && r < NR && c >= 0 && c < NC && seen[r][c])) return k; return k === ROCK || k === PIL ? k : SOFT; };
    const dig = (r, c) => { const k = kind(r, c); if (k === E) return 0; if (!diggable(k) || k === TNT) return Infinity; let t = DIGT[k] * (P.gold ? GR.gold : 1) * (P.cough > 0 ? 2 : 1); if (o.avoid) { if (kind(r - 1, c) === BOUL) t += 3; if (k === GAS) t += 1.5; if (k === WAT) t += 0.6; } return t + (o.pause || 0); };
    const fallTo = (r, c) => { let y = r; while (y < NR - 1 && kind(y + 1, c) === E) y++; return y; };
    const N = NR * NC, dist = new Float64Array(N).fill(Infinity), prev = new Int32Array(N).fill(-1), how = new Array(N);
    const idx = (r, c) => r * NC + c;
    const s0 = fallTo(start.r, start.c);
    dist[idx(s0, start.c)] = 0;
    const open = [[0, s0, start.c]];
    const top = st.cam - 6 + (st.cam < NR * C_ - viewH() ? 12 : 0) + GR.h; // (no way leads over the top of the picture: up there the bucket comes)
    const push = (d, r, c, from, h) => { if ((r + 1) * C_ < top) return; const i = idx(r, c); if (d < dist[i]) { dist[i] = d; prev[i] = from; how[i] = h; open.push([d, r, c]); } };
    const step = C_ / GR.walk, DCS = id === 0 ? [-1, 1] : [1, -1];   // mirrored, so ties break the same way for both
    let guard = 0;
    while (open.length && guard++ < 20000) {
      let bi = 0; for (let n = 1; n < open.length; n++) if (open[n][0] < open[bi][0]) bi = n;
      const [d, r, c] = open[bi]; open[bi] = open[open.length - 1]; open.pop();
      if (d > dist[idx(r, c)]) continue;
      const from = idx(r, c);
      for (const dc of DCS) {
        if (c + dc < 1 || c + dc > NC - 2) continue;
        // sideways (dig if needed), then fall
        const t = dig(r, c + dc);
        if (t < Infinity) { const y = fallTo(r, c + dc); push(d + t + step + (y - r) * 0.08 + Math.max(0, y - r - 1) * (o.fall || 0), y, c + dc, from, { k: 'side', dc, dug: t > 0 }); }
        // the lower diagonal
        const t2 = dig(r, c + dc), t3 = dig(r + 1, c + dc);
        if (t2 < Infinity && t3 < Infinity && r + 1 < NR - 1) { const y = fallTo(r + 1, c + dc); push(d + t2 + t3 + step * 1.2, y, c + dc, from, { k: 'diag', dc }); }
        // a jump up one step
        if (r > 0 && kind(r - 1, c) === E && kind(r - 1, c + dc) === E && solid(kind(r, c + dc))) push(d + step * 1.6, r - 1, c + dc, from, { k: 'jump', dc });
      }
      // dig down
      const td = dig(r + 1, c);
      if (td < Infinity && td > 0 && r + 1 < NR - 1) { const y = fallTo(r + 1, c); push(d + td + 0.1 + (o.shaft || 0) + (y - r) * 0.08 + Math.max(0, y - r - 1) * (o.fall || 0), y, c, from, { k: 'down' }); }
    }
    // the best gem per second
    let best = null;
    const targets = st.gems.filter(q => !q.got && !(o.skip && o.skip(q)) && (q.drop || 0) <= 0.3 && q.y > (st.lava ? st.lava + 40 : 0));
    if (o.extra) for (const x of o.extra) targets.push(x);
    const gemAt = new Map();
    if (o.route) for (const z of st.gems) if (!z.got && !z.star) { gemAt.set(idx(z.r, z.c), z); if (kind(z.r, z.c) === E) gemAt.set(idx(fallTo(z.r, z.c), z.c), z); } // (one still in the dirt overhead doesn't come down)
    // going deep cuts off what is left above (you can't dig up): sweep the shallow gems first
    let minR = NR;
    for (const q of targets) if (!q.star && !q.plate && !q.sab && q.r < minR && isFinite(dist[idx(fallTo(q.r, q.c), q.c)])) minR = q.r;
    for (const q of targets) {
      // the spot to stand on to grab it: its own cell (or the one under it)
      let r = q.r, c = q.c;
      if (q.star && q.cs) { const [a, b] = q.cs.map(c => (fallTo(q.r, c) === q.r ? dist[idx(q.r, c)] : Infinity)); c = a <= b ? q.cs[0] : q.cs[1]; if (a === Infinity && b === Infinity) continue; } // (from a side that still has its floor)
      if (q.sd) c = (P.x < NC * C_ / 2) ? q.c - 1 : q.c;
      const fr = fallTo(r, c);
      let t = dist[idx(fr, c)], end = idx(fr, c), last = null;
      if (solid(kind(r, c)) && !q.star && !q.plate && !q.sab) {
        // a gem still in the dirt: dig into its cell from beside it or from on top of it (it then tumbles down)
        t = Infinity; const tg = dig(r, c);
        if (tg === Infinity) continue;
        for (const dc of DCS) { const sc = c + dc; if (sc < 1 || sc > NC - 2 || fallTo(r, sc) !== r) continue; const d = dist[idx(r, sc)] + tg + step; if (d < t) { t = d; end = idx(r, sc); last = { r: fr, c, how: { k: 'side', dc: -dc } }; } }
        if (r > 0 && fallTo(r - 1, c) === r - 1) { const d = dist[idx(r - 1, c)] + tg + 0.1; if (d < t) { t = d; end = idx(r - 1, c); last = { r: fr, c, how: { k: 'down' } }; } }
      }
      if (!isFinite(t)) continue;
      let v = q.v * (q.star ? (o.star === undefined ? 1 : o.star) : 1) + (q.plate ? q.v : 0);
      if (o.look) for (const z of st.gems) if (!z.got && z !== q && Math.abs(z.r - q.r) + Math.abs(z.c - q.c) <= 3) v += z.v * 0.35;
      // Hard: also counts the gems it digs through on the way
      if (o.route) { let j = end, n = 0; while (j >= 0 && n++ < 80) { const g2 = gemAt.get(j); if (g2 && g2 !== q) v += g2.v * 0.8; j = prev[j]; } }
      // don't race the other digger for a gem it will get first
      const O = st.pl[1 - id], oc = cellOf(O), od = (Math.abs(oc.r - r) + Math.abs(oc.c - c)) * 0.3;
      if (o.contest !== false && od < t * 0.6 && !q.star) v *= 0.5;
      const ideal = Math.max(st.cam / C_ + 11, minR + 3, start.r + 3);
      const deep = Math.max(0, fr - ideal) * (o.sweep === undefined ? 0.15 : o.sweep) * (q.star ? 0.5 : 1);
      const same = o.keep && (o.keep === q || o.keep.sab && q.sab === o.keep.sab && q.r === o.keep.r && q.c === o.keep.c);   // (stays with what it set out for, unless something clearly better turns up)
      const score = (o.near ? Math.sqrt(v) : v) / (t + 0.6) / (1 + deep) * (same ? 1.3 : 1);
      if (!best || score > best.score) best = { score, q, end, last, t };
    }
    if (!best) return null;
    const path = [];
    let i = best.end;
    while (prev[i] >= 0) { path.unshift({ r: Math.floor(i / NC), c: i % NC, how: how[i] }); i = prev[i]; }
    if (best.last) path.push(best.last);
    return { goal: best.q, path, t: best.t, start: { r: s0, c: start.c } };
  }

  MODES.gemrush = {
    GR, plan, cellOf, cellAt, TWISTS, kinds: { E, SOFT, PACK, ROCK, CRUM, GAS, WAT, PIL, BOUL, VENT, PLATE, DOOR, TNT }, diggable, solid,
    setup(st, L) {
      for (const row of L.grid) row.fill('.');
      st.stat = { wins: [0, 0], gems: [0, 0], stars: [0, 0], caveins: [0, 0], buried: [0, 0], dug: [0, 0], shoves: [0, 0], geysers: [0, 0], blasts: [0, 0], blown: [0, 0], veins: [0, 0], clangs: 0 };
      st.stats = { helps: 0 };
      st.forceRound = this.testRound != null ? this.testRound : null;
      st.noHelp = !!this.testNoHelp;
      st.t = 0; st.clock = 0; st.held = 0;
      K.fx(st);
    },
    resetRound(n, info) { const st = G.mst; newRound(st, n, info); G.particles.length = 0; },
    roundLines() { const w = G.mst.tw; return w ? [w.title, w.sub] : null; },
    go() {
      const st = G.mst;
      Sfx.play('gemrushGolemClap');
      Music.cue({ song: 'cavedig' });
      const g = st.pl.filter(P => P.gold);
      if (g.length) K.goldHelp(st, 'Gold pickaxe for ' + NAMES[g[0].id] + ': faster digging, and buried for less time!');
    },
    step(dt) { tick(G.mst, dt, true); },
    // Every round has a place of its own: the round card stays up until its ground is painted (at most 14 s; st.drew: only where somebody looks on), and the picture is
    // turned to it before the card shows. pictureRoom and pictures: the painters start on the next place while this one is played.
    hold(st, dt) { const m = G.match; if (!m || m.phase !== 'ready' || !st.drew || K.gemEarth.painted(st)) { st.held = 0; return; } const at = MATCH.place - 0.3; if (m.t > at && st.held < 14) { m.t = at; st.held += dt; } },
    opening(st) { st.camCut = true; camera(st, 0, false); mirror(st); },
    pictures() { K.rushArt.pictures(G.mst); }, pictureRoom() { return G.mst && G.mst.k || 0; },
    idle(dt) { const st = G.mst; if (!st.pl) return; this.hold(st, dt); tick(st, dt, false); },
    timeUp() { return -1; },
    tiebreak() {
      const s = G.mst.stat;
      if (s.gems[0] !== s.gems[1]) return { winner: s.gems[0] > s.gems[1] ? 0 : 1, reason: 'More gems this match wins the tiebreak!' };
      return -1;
    },
    backdrop() { return true; },   // (the caves are painted in draw(): without this the shared hills are painted and drawn under them, unseen)
    draw() { const st = G.mst; if (!st.pl) return; K.rushArt.draw(st); K.hide(st); },
    drawTop() { K.unhide(G.mst); },
    hud() { const st = G.mst; if (st.pl && G.match) K.rushArt.hud(st); },
    stats() {
      const st = G.mst, s = st.stat;
      if (!s) return [];
      const out = [
        { label: 'Rounds won', values: (G.match ? G.match.wins : s.wins).slice() },
        { label: 'Gem points', values: s.gems.slice() },
        { label: 'Star gems', values: s.stars.slice() },
        { label: 'Whole veins', values: s.veins.slice() },
        { label: 'Cave-ins caused', values: s.caveins.slice() },
        { label: 'Crates blown up', values: s.blasts.slice() },
        { label: 'Times buried', values: s.buried.slice() },
        { label: 'Cells dug', values: s.dug.slice() },
      ];
      out.push('The lamps of Glimmer Gulch are glowing again.');
      const hl = K.helpLine(st.stats ? st.stats.helps : 0);
      if (hl) out.push(hl);
      return out;
    },
  };

  /* ---------- the level ---------- */
  CAVE.defs.gemrush = {
    name: 'Gem Rush', world: 38, kind: 'versus', mode: 'gemrush', drawn: true, loadScene: 'c39hall', outfit: 'gemrush', music: 'cavedig', amb: 'caveChamber', ownStep: true,
    match: { bestOf: 5, roundTime: 0 },
    act: { label: 'dig' },
    legend: {
      pip: '<kbd>A</kbd><kbd>D</kbd> walk <kbd>W</kbd> jump',
      bo: '<kbd>←</kbd><kbd>→</kbd> walk <kbd>↑</kbd> jump',
    },
    tip: 'Dig down for gems. The star gem is deep in the middle. Watch what\'s above you!',
    howTo: [
      'Hold the action and a direction to dig that way. You can\'t dig straight up.',
      'Dig under a boulder and it falls down the shaft below. Dig at a dynamite crate and run: it blows a hole in anything.',
      'Most gem points wins the round. First to win 3 rounds wins.',
    ],
    switches: {}, signs: [],
    map: K.stubMap(),
  };

  /* ---------- sounds ---------- */
  Sfx.extra.gemrushFuse = function () { this.noise(1.2, { type: 'highpass', f: 5200, vol: 0.022 }); this.tone(1900, 0.06, 'square', 0.012, 2300); };
  Sfx.extra.gemrushBoom = function () { this.tone(95, 0.7, 'sine', 0.13, 32); this.noise(0.8, { type: 'lowpass', f: 1500, to: 90, vol: 0.14 }); this.noise(0.14, { type: 'highpass', f: 1800, vol: 0.05 }); };
  Sfx.extra.gemrushLava = function () { this.tone(58, 1.6, 'sawtooth', 0.04, 42); this.noise(1.6, { type: 'lowpass', f: 380, to: 160, vol: 0.07, a: 0.3 }); };
  Sfx.extra.gemrushDigSoft = function () { this.noise(0.08, { type: 'lowpass', f: 900, vol: 0.04 }); };
  Sfx.extra.gemrushDigPacked = function () { this.noise(0.1, { type: 'bandpass', f: 700, q: 1.5, vol: 0.05 }); this.tone(180, 0.06, 'square', 0.015, 120); };
  Sfx.extra.gemrushDigBlocked = function () { this.tone(900, 0.12, 'square', 0.02, 700); this.tone(1400, 0.08, 'triangle', 0.012); };
  Sfx.extra.gemrushGemTing = function (p) { p = p || 1; this.tone(1568 * p, 0.12, 'triangle', 0.03); this.tone(2349 * p, 0.14, 'sine', 0.015, null, 0.04); };
  Sfx.extra.gemrushBigGem = function (p) { p = p || 1; [1047, 1319, 1568].forEach((f, i) => this.tone(f * p, 0.18, 'triangle', 0.03, null, i * 0.05)); };
  Sfx.extra.gemrushStarGem = function () { [784, 988, 1175, 1568, 1976].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.035, null, i * 0.07)); this.tone(2637, 0.6, 'sine', 0.015, null, 0.35); };
  Sfx.extra.gemrushBoulderRumble = function () { this.noise(0.5, { type: 'lowpass', f: 200, vol: 0.06, a: 0.15 }); };
  Sfx.extra.gemrushBoulderThud = function () { this.tone(60, 0.3, 'sine', 0.1, 35); this.noise(0.2, { type: 'lowpass', f: 400, vol: 0.07 }); };
  Sfx.extra.gemrushBuried = function () { this.tone(500, 0.15, 'triangle', 0.03, 300); this.noise(0.4, { type: 'lowpass', f: 600, vol: 0.06 }); };
  Sfx.extra.gemrushGemScatter = function () { for (let k = 0; k < 3; k++) this.tone(1800 + k * 300, 0.1, 'triangle', 0.015, null, k * 0.06); };
  Sfx.extra.gemrushCrumbleRow = function () { this.noise(0.6, { type: 'lowpass', f: 700, to: 200, vol: 0.08 }); };
  Sfx.extra.gemrushGasPuff = function () { this.noise(0.4, { type: 'bandpass', f: 1200, q: 0.8, vol: 0.05 }); };
  Sfx.extra.gemrushCough = function () { this.noise(0.1, { type: 'lowpass', f: 1000, vol: 0.05 }); this.noise(0.1, { type: 'lowpass', f: 800, vol: 0.04, delay: 0.16 }); };
  Sfx.extra.gemrushWaterGush = function () { this.noise(0.8, { type: 'bandpass', f: 900, to: 400, q: 0.7, vol: 0.07 }); };
  Sfx.extra.gemrushWashAway = function () { this.noise(0.4, { f: 1500, to: 500, q: 1, vol: 0.05 }); this.tone(500, 0.3, 'triangle', 0.02, 250); };
  Sfx.extra.gemrushGeyserLaunch = function () { this.noise(0.6, { type: 'highpass', f: 1800, vol: 0.07 }); this.tone(300, 0.4, 'triangle', 0.03, 900); };
  Sfx.extra.gemrushGeyserPuff = function () { this.noise(0.3, { type: 'highpass', f: 2500, vol: 0.012 }); };
  Sfx.extra.gemrushPillarRing = function () { this.tone(1760, 0.8, 'sine', 0.03); this.tone(2637, 0.6, 'sine', 0.012, null, 0.02); };
  Sfx.extra.gemrushShovelClang = function () { this.tone(1200, 0.25, 'square', 0.03, 1100); this.tone(1800, 0.3, 'triangle', 0.02); };
  Sfx.extra.gemrushShove = function () { this.noise(0.08, { type: 'lowpass', f: 800, vol: 0.05 }); this.tone(220, 0.08, 'triangle', 0.03, 160); };
  Sfx.extra.gemrushSprinkle = function () { for (let k = 0; k < 8; k++) this.tone(2400 + Math.random() * 1600, 0.12, 'sine', 0.01, null, k * 0.07); };
  Sfx.extra.gemrushTimerTick = function () { this.tone(1975, 0.06, 'triangle', 0.03); };
  Sfx.extra.gemrushGolemChuckle = function () { [0, 0.18, 0.36].forEach(d => this.tone(110, 0.14, 'sawtooth', 0.025, 90, d)); };
  Sfx.extra.gemrushGolemClap = function () { this.noise(0.12, { type: 'lowpass', f: 900, vol: 0.12 }); this.noise(0.12, { type: 'lowpass', f: 900, vol: 0.1, delay: 0.35 }); };
  Sfx.extra.gemrushGolemLift = function () { this.tone(140, 0.3, 'triangle', 0.03, 220); };
  Sfx.extra.gemrushRoundWin = function () { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.03, null, i * 0.08)); };
  Sfx.extra.gemrushCrowning = function () { [1047, 1319, 1568, 2093].forEach((f, i) => this.tone(f, 0.4, 'sine', 0.025, null, 0.3 + i * 0.12)); };
  Sfx.extra.gemrushVaultOpen = function () { this.tone(70, 0.6, 'sine', 0.1, 50); this.noise(0.5, { type: 'lowpass', f: 500, vol: 0.08 }); [784, 988, 1175].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.025, null, 0.3 + i * 0.08)); };
  Sfx.extra.gemrushJump = function () { this.tone(360, 0.08, 'triangle', 0.018, 560); };
})();
