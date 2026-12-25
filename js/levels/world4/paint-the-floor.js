/* Pip & Bo - Level 4-4 Paint the Floor (versus): the rules. The paint itself (splats, drips, how it shines) is in
   paint-the-floor-paint.js, the five places in paint-the-floor-places.js and paint-the-floor-shows.js. */
'use strict';

/* ===== 4-4 Paint the Floor (mode 'paint') =====
   Every round is another place, and every place is all white until the two of them run through it. Run to paint every floor
   and ledge your colour. act = SPLAT: in the air you dive straight down, on the ground you hop first; the higher the dive,
   the bigger the splash, and the blobs it throws paint where they land. A dive onto the other player's head is a head-splat:
   dizzy, and for a moment their own feet leave YOUR colour. A splat takes 3 s to recharge, so running is the main way to
   paint (Gavyn, 2026-11-15). 45 s rounds, best of 5: whoever owns more paint cells at the bell wins the round. In the last
   10 s the score is covered up, and after the bell the paint is counted from left to right (bell(), js/versus.js).
   The places (PTF_PLACES) are 40 x 23 tiles, their marks:
     '%' solid, '=' a ledge, 1 2 where they start, B golden-bucket spot, J bounce pad, O/Q and U/V portal pairs,
     y paint-roller spot, '<' '>' a big tube of paint (jump on it: it squirts that way), '*' a bell (at the right edge of its tile; hit it: paint all round)
   Catch-up: behind by 6 % of the cells for 0.5 s -> Super Paint (splashes get bigger, recharge faster and become shiny
   paint that walking can't cover); a golden bucket (MEGA SPLASH) drops near whoever is behind with 12 s left. */
const PAINT = {
  cell: 10,                  // px per paint cell (3 per tile top)
  feetInset: 2,              // the brush is the feet: [x + 2, x + w - 2]
  // SPLAT (act)
  hopV: 430,                 // ground press: hop at this speed, dive at the top (vy >= hopTop)
  hopTop: -40,
  diveVx: 0.35,              // horizontal speed kept when a dive starts
  diveHang: 0.08,            // s with no gravity at the start of a dive (the wind-up pose)
  diveV: 900,                // dive speed (= PHYS.maxFall)
  cool: 3.0,                 // s after a splat lands before the next press works (was 0.95: splats ruled the floor)
  bonkCool: 0.6,             // a dive that bounced off a protected head
  rSmall: 18, rMed: 34, rBig: 52,   // splash reach past each side of the body (half-width = 11 + r)
  hMed: 70, hBig: 150,       // fall height (landing y - highest y of this airtime) for a medium / big splash
  rowTol: 1,                 // a splash also paints surfaces up to 1 tile row above / below the landing row
  blobs: [3, 6, 10], blobV: [240, 330, 430], blobG: 1100, // blobs a splash throws, how fast, how they fall
  splatR: 50, splatStun: 0.9, cover: 2.2, // head-splat: patch reach around the victim, victim stun, s their feet paint your colour
  shoveV: 300, shoveVy: -220, shoveStun: 0.3, shoveSlide: 0.3, shoveSafe: 1.0, shoveDy: 36,
  // comeback = Super Paint
  cbOn: 0.06, cbArm: 0.5,    // behind by >= 6 % of all cells for 0.5 s in a row -> on (fewer on/off flips) ...
  cbOff: 0.03,               // ... behind by < 3 % -> off
  cbSplash: 90,              // extra splash reach while on (only splashes lay Super Paint, so they are big)
  cbRows: 1,                 // extra rows (+-2 instead of +-1) while on
  cbCool: 0.6,               // the splat recharges in 60 % of the time while on
  // golden bucket
  bucketAt: 12, bucketFall: 1.4, megaR: 170, megaRows: 3,
  // floor helpers
  padV: 930,                 // bounce pad launch speed (about 216 px, 7 tiles, up; a jump is 109 px)
  padR: 15,                  // a pad throws you when your middle is within this of its centre (its whole tile)
  portR: 15,                 // a portal sends you on when your middle is within this of its centre, both ways
  rollFirst: 4, rollGap: 6,  // s into a round before the first paint roller shows up; s after one is grabbed before the next
  rollT: 6, rollSpeed: 0.4,  // s you push a roller, running 40 % faster ...
  rollReach: 30,             // ... and painting this far past each side of your feet (over anything)
  ownSpeed: 0.12,            // your own colour is a fast lane: this much faster on it (a place's own: 0.3 on the rink)
  tubeR: 17, tubeCool: 8, tubeLen: 300, tubeV: 760,  // a tube of paint: reach of the feet, s to fill up again, how far and fast it squirts
  bellR: 215, bellCool: 11, bellV: 620,              // the church bell: how far its ring paints, s before it rings again
  wash: { first: 9, gap: 9.5, warn: 1.7, spray: 1.4, span: 180, half: 46, vx: 250, vy: -190, stun: 0.35 }, // the elephant's trunk
  dark: [[33, 24], [15, 7]], // the museum's lights go out from .. to these seconds on the clock
  // the end of a round
  hideAt: 10, closeAt: 5.4, count: 2.9, countT: 1.7, // s left: the score is covered, the whole place shows; the counting, and its sweep
  // feedback
  tinkGap: 1.0,              // s between "tink" sounds when walking over Super Paint you can't cover
  hintAt: 8, hints: 2,       // the splat button over a hero: s into a round, for a player who never splatted (max per match)
};
const paintRow = p => Math.floor((p.y + p.h + 1) / T);
const paintSurf = ch => ch === '%' || ch === '=';
// both players, in the engine's alternating versus order (same-tick ties are a fair coin flip)
const paintOrder = () => (G.tickN & 1 ? [G.players[1], G.players[0]] : [G.players[0], G.players[1]]);
// 1-player mode: no "press this key" tips over the computer's character (the computer doesn't need them)
const paintTips = k => !(typeof cpuSolo === 'function' && cpuSolo() && cpuOn(k));
const paintPct = (c, n, dec) => (dec ? (Math.round(1000 * c / n) / 10).toFixed(1) : String(Math.round(100 * c / n)));

MODES.paint = {
  K: PAINT,
  rand: Math.random,
  setup(st, L) {
    st.def = L.def; st.floors = L.def.floors; st.arts = {}; // (the painted places go with the level)
    this.build(st, L, 0);
    st.stats = { splats: [0, 0], bigSplats: [0, 0], headSplats: [0, 0], buckets: [0, 0], comebacks: [0, 0], flips: [0, 0], best: [0, 0], bounces: [0, 0], warps: [0, 0], rollers: [0, 0], toys: [0, 0], washed: [0, 0] };
    st.pressed = [false, false];   // has this player ever splatted this match (for the splat prompt)
    st.hintSplat = [0, 0]; st.hintRd = [0, 0]; // splat prompts shown this match, and the round of the last one
    st.hintTink = [false, false];  // the one-time "splat the shiny paint" prompt
  },
  roundLines() { const f = G.mst.floor; return [f.name, f.hint]; },
  // the place's markers and paint cells (its map is in the grid already)
  build(st, L, fi) {
    st.floorI = fi; st.floor = st.floors[fi]; st.cols = L.cols; st.rows = L.rows; st.W3 = L.cols * 3; const W3 = st.W3;
    st.spots = []; st.rollSpots = []; st.tubes = []; st.bell = null;
    for (let ty = 0; ty < L.rows; ty++) for (let tx = 0; tx < L.cols; tx++) {
      const ch = L.grid[ty][tx], x = tx * T + T / 2, y = (ty + 1) * T;
      if (ch === 'B') st.spots.push({ x: x + T / 2, y }); else if (ch === 'y') st.rollSpots.push({ x, y });
      else if (ch === '<' || ch === '>') st.tubes.push({ x, y, tx, ty, dir: ch === '<' ? -1 : 1, cool: 0, sq: 0 });
      else if (ch === '*') st.bell = { x: x + T / 2, y: y - T / 2, cool: 0, swing: 0, v: 0, k: -1 };
      else continue;
      L.grid[ty][tx] = '.';
    }
    // bounce pads (parseLevel made the J tiles L.pads) and portals (L.portals): the mode runs them, so take them over
    st.pads = L.pads.map(q => ({ tx: q.tx, ty: q.ty, x: q.tx * T + T / 2, y: (q.ty + 1) * T, t: 0, dir: 0 }));
    st.ports = L.portals.map(q => ({ x: q.x, y: q.y, ch: q.ch, pair: q.pair, tx: Math.floor(q.x / T), ty: Math.floor(q.y / T), t: 0 }));
    for (const q of st.ports) q.to = st.ports.find(o => o.ch === q.pair) || null;
    st.ports = st.ports.filter(q => q.to);
    L.pads = []; L.portals = [];
    // paint cells: every exposed top of a solid or ledge tile, 3 cells per tile (not under a pad or a portal)
    const busy = new Set(st.pads.map(q => q.ty * L.cols + q.tx).concat(st.ports.map(q => q.ty * L.cols + q.tx)));
    const idx = new Int32Array(L.rows * W3).fill(-1), cells = [];
    for (let ty = 1; ty < L.rows; ty++) for (let tx = 1; tx < L.cols - 1; tx++) {
      const ch = L.grid[ty][tx];
      if (paintSurf(ch) && L.grid[ty - 1][tx] === '.' && !busy.has((ty - 1) * L.cols + tx)) for (let i = 0; i < 3; i++) {
        const h = hash(tx * 3 + i, ty); idx[ty * W3 + tx * 3 + i] = cells.length;
        cells.push({ tx, ty, i, x0: tx * T + i * PAINT.cell, top: ty * T, plank: ch === '=', h, drip: h % 3 ? 3 + (h >>> 4) % 4 : 7 + (h >>> 6) % 11 });
      }
    }
    st.idx = idx; st.cells = cells; st.n = cells.length;
    // for the computer's map (js/cpu/cpu-nav.js): pads throw you up, a portal's tile is really its twin's
    // (c0 .. r1: the whole place at once, not a window round the player)
    st.navOpts = { key: 'paint' + fi, c0: 0, c1: L.cols - 1, r0: 0, r1: L.rows - 1, pads: new Map(st.pads.map(q => [q.ty * L.cols + q.tx, PAINT.padV])), portals: new Map(st.ports.map(q => [q.ty * L.cols + q.tx, q.to.ty * L.cols + q.to.tx])) };
    st.own = null;
  },
  // a new round in another place: its map into the level's grid, its colours and light, both players on its starts
  useFloor(fi) {
    const st = G.mst, L = G.level, f = st.floors[fi], q = parseLevel(Object.assign({}, st.def, { map: f.map }));
    L.grid = q.grid; L.spawns = q.spawns; L.pads = q.pads; L.portals = q.portals;
    G.spawnPts = L.spawns.map(s => ({ ...s }));
    G.players.forEach((p, k) => { p.x = L.spawns[k].x; p.y = L.spawns[k].y; p.vx = 0; p.vy = 0; });
    this.build(st, L, fi);
  },
  resetRound(n) {
    const fi = (n - 1) % G.mst.floors.length;
    if (fi !== G.mst.floorI) this.useFloor(fi);
    const st = G.mst, N = st.n;
    applyTheme(LEVELS[G.levelIndex].world, Object.assign({}, st.def.theme, st.floor.theme));
    st.own = new Int8Array(N).fill(-1); st.thick = new Uint8Array(N); st.wet = new Float32Array(N).fill(-99);
    st.count = [0, 0]; st.cb = [false, false]; st.cbShown = [false, false]; st.cbArm = [0, 0];
    st.dive = [0, 0]; st.diveT = [0, 0]; st.diveFrom = [-1, -1]; st.cool = [0, 0]; st.coolMax = [1, 1];
    st.peak = G.players.map(p => p.y); st.safeT = [0, 0]; st.lead = [0, 0]; st.lastLead = -1; st.leadT = -99;
    st.bucket = null; st.bucketDone = false; st.bucketGot = -1;
    st.K = Object.assign({}, PAINT, st.floor.own ? { ownSpeed: st.floor.own } : {});
    st.portLock = [null, null]; st.eyes = null; st.rolls = []; st.rollAt = st.rollSpots.length ? PAINT.rollFirst : Infinity;
    st.rollHeld = [0, 0]; st.rollLast = -1; st.roundT = 0; st.cover = [0, 0]; st.flick = [0, 0];
    st.blobs = []; st.jets = []; st.rings = []; st.marks = []; st.sweep = -1; st.counted = [0, 0];
    st.wash = st.floor.wash ? { t: PAINT.wash.first, phase: 'wait', x: 0, xa: 0, dir: 1, hit: [false, false], n: 0 } : null;
    st.night = 0; st.closed = false;
    for (const q of st.pads) q.t = 0;
    for (const q of st.ports) q.t = 0;
    for (const q of st.tubes) { q.cool = 0; q.sq = 0; }
    if (st.bell) Object.assign(st.bell, { cool: 0, swing: 0, v: 0, k: -1 });
    st.fx = []; st.tinkT = [0, 0]; st.sparkT = [0, 0]; st.trailT = [0, 0]; st.blk = false; st.lastDigit = 0;
    st.again = null; st.log = []; st.S = null; /* (the first look at the place opens its pictures, js/levels/world4/paint-the-floor-shows.js) */ st.openAt = n > 1 ? G.clock : null;
    Cam.show(0, 0, st.cols * T, st.rows * T, 2.4); // the whole place first, then it leans in on the two of them
  },
  // ----- painting -----
  // returns 1 if the cell changed hands, 0 if not, -1 if walking was blocked by someone else's Super Paint.
  // Only a splash lays Super Paint (walking never does: no "shiny carpet" by sandbagging behind and walking about)
  // (roll: a paint roller, a tube, the bell: they cover Super Paint like a splash but lay plain paint)
  paintCell(ci, k, splat, roll) {
    const st = G.mst, prev = st.own[ci], sup = st.cb[k] && splat && !roll ? 1 : 0;
    if (prev === k) { if (sup && !st.thick[ci]) { st.thick[ci] = 1; st.wet[ci] = G.time; } return 0; }
    if (prev >= 0 && st.thick[ci] && !splat) return -1;
    st.thick[ci] = sup;
    if (prev >= 0) { st.count[prev]--; st.stats.flips[k]++; }
    st.own[ci] = k; st.count[k]++; st.wet[ci] = G.time;
    return 1;
  },
  // paint every cell of row ty whose [x0, x0 + 10) overlaps [xa, xb)
  paintSpan(ty, xa, xb, k, splat, roll) {
    const st = G.mst;
    if (ty < 0 || ty >= st.rows) return 0;
    const c0 = Math.max(0, Math.floor(xa / PAINT.cell)), c1 = Math.min(st.W3 - 1, Math.floor((xb - 0.001) / PAINT.cell));
    let got = 0;
    for (let c = c0; c <= c1; c++) {
      const ci = st.idx[ty * st.W3 + c];
      if (ci < 0) continue;
      const r = this.paintCell(ci, k, splat, roll);
      if (r > 0) got++; else if (r < 0) st.blk = true;
    }
    return got;
  },
  splash(cx, ty, half, k, rows) {
    let got = 0;
    for (let d = -rows; d <= rows; d++) got += this.paintSpan(ty + d, cx - half, cx + half, k, true);
    return got;
  },
  // blobs fly off a splash and paint a little where they come down
  fling(x, y, k, n, v) {
    const st = G.mst, R = this.rand;
    for (let i = 0; i < n; i++) { const a = -1.571 + (((i + 0.5) / n) * 2 - 1) * 1.15 + (R() - 0.5) * 0.3, s = v * (0.6 + 0.6 * R()); st.blobs.push({ x, y: y - 6, vx: Math.cos(a) * s, vy: Math.sin(a) * s, k, r: 4 + R() * 5, t: 0 }); }
  },
  stepBlobs(dt) {
    const st = G.mst, L = G.level;
    for (let i = st.blobs.length - 1; i >= 0; i--) {
      const q = st.blobs[i], oy = q.y; q.t += dt; q.vy += st.K.blobG * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      const tx = Math.floor(q.x / T), ty = Math.floor(q.y / T), row = L.grid[ty], ch = row && row[tx];
      if (q.y > st.rows * T || tx < 0 || tx >= st.cols) { st.blobs.splice(i, 1); continue; }
      const top = q.vy > 0 && oy <= ty * T + 0.01 && paintSurf(ch);
      if (!top && ch !== '%') continue;
      st.blobs.splice(i, 1);
      if (top) { this.paintSpan(ty, q.x - q.r, q.x + q.r, q.k, false); ptfMark(st, 1, q.x, ty * T + 4, q.r * 1.7, q.k, 'dot'); }
      else ptfMark(st, 1, q.x, q.y, q.r * 2, q.k, 'splat');
      if (!G.manual && Math.random() < 0.4) Sfx.play('paintDrip');
    }
  },
  // ----- the splat -----
  hop(p) {
    const st = G.mst, k = p.id;
    p.vy = -st.K.hopV; p.grounded = false; p.jumping = false; p.offT = 0.05;
    st.dive[k] = 1; st.peak[k] = p.y;
    p.sx = 0.85; p.sy = 1.18;
    Sfx.play('paintHop', k);
    FX.dust(p.x + p.w / 2, p.y + p.h, 0, 4);
  },
  startDive(p) {
    const st = G.mst, k = p.id;
    st.dive[k] = 2; st.diveT[k] = 0; p.vx *= st.K.diveVx; p.vy = 0; p.jumping = false;
    st.diveFrom[k] = p.dropT > 0 ? Math.floor((p.y + p.h) / T) * T : -1; // dropping through a ledge: catch on the next one
    p.sx = 0.75; p.sy = 1.3;
    Sfx.play('paintDive', k);
  },
  pre(dt) {
    const st = G.mst, K = st.K;
    if (!st.own) return;
    for (const p of G.players) {
      const k = p.id;
      st.cool[k] = Math.max(0, st.cool[k] - dt);
      // act is a tap: a fresh press starts a splat (consumed every tick, never buffered)
      if (p.pendingAct) {
        p.pendingAct = false;
        if (p.alive && p.stun <= 0 && st.cool[k] <= 0 && st.dive[k] === 0) {
          st.pressed[k] = true;
          if (p.grounded) this.hop(p); else this.startDive(p);
        }
      }
      if (!p.alive || p.stun > 0) { st.dive[k] = 0; continue; }
      if (st.dive[k] === 1 && p.vy >= K.hopTop) this.startDive(p);
      if (st.dive[k] === 2) {
        if (p.vy < -1) { st.dive[k] = 0; st.cool[k] = st.coolMax[k] = K.bonkCool; continue; } // bounced off a protected head: the dive is over
        if (p.dropT > 0 && st.diveFrom[k] >= 0 && p.y + p.h > st.diveFrom[k] + 1) p.dropT = 0;
        st.diveT[k] += dt;
        p.vy = st.diveT[k] < K.diveHang ? -PHYS.g * dt : K.diveV; // control() adds gravity: a short hang, then straight down
      }
    }
  },
  land(p) {
    const st = G.mst, K = st.K, k = p.id, ty = paintRow(p);
    const h = p.y - st.peak[k], big = h >= K.hBig ? 2 : h >= K.hMed ? 1 : 0;
    const half = p.w / 2 + [K.rSmall, K.rMed, K.rBig][big] + (st.cb[k] ? K.cbSplash : 0), cx = p.x + p.w / 2, top = ty * T;
    this.splash(cx, ty, half, k, K.rowTol + (st.cb[k] ? K.cbRows : 0));
    this.fling(cx, top, k, K.blobs[big], K.blobV[big]);
    st.dive[k] = 0; st.cool[k] = this.coolFor(k);
    st.stats.splats[k]++; if (big === 2) st.stats.bigSplats[k]++;
    p.sx = 1.5; p.sy = 0.5;
    Sfx.play(big === 2 ? 'paintSplatBig' : 'paintSplat', k);
    rumble(k, [0.15, 0.25, 0.45][big], [0.35, 0.45, 0.6][big], [80, 110, 150][big]);
    ptfSplash(st, cx, top, half, k, big, st.cb[k]);
    // the other player inside the splash gets shoved out of it
    const o = other(p), dx = o.x + o.w / 2 - cx;
    if (o.alive && o.stun <= 0 && G.time >= st.safeT[o.id] && Math.abs(dx) <= half + o.w / 2 && Math.abs(o.y + o.h - (p.y + p.h)) <= K.shoveDy) {
      const s = [0.75, 1, 1.25][big], dir = dx > 0 ? 1 : dx < 0 ? -1 : p.face;
      knock(o, dir * K.shoveV * s, K.shoveVy * s, K.shoveStun, K.shoveSlide);
      st.safeT[o.id] = G.time + K.shoveSafe; st.dive[o.id] = 0;
      Sfx.play('paintShove', k); FX.hit(o.x + o.w / 2, o.y + o.h / 2, { k: 0.5 + 0.2 * big, col: PCOL[k], dir: dir > 0 ? -0.5 : -2.64 });
      rumble(o.id, 0.5, 0.3, 120);
    }
  },
  // the engine's stomp landed: a diving stomp is a head-splat
  onStomp(p, o) {
    const st = G.mst, K = st.K;
    if (!st.own || st.dive[p.id] !== 2) return;
    o.stun = Math.max(o.stun, K.splatStun); st.cover[o.id] = K.cover;
    const ty = paintRow(o), cx = o.x + o.w / 2, half = o.w / 2 + K.splatR;
    this.splash(cx, ty, half, p.id, K.rowTol); this.fling(cx, o.y + 6, p.id, 7, 300);
    st.stats.headSplats[p.id]++; st.stats.splats[p.id]++;
    st.dive[p.id] = 0; st.cool[p.id] = this.coolFor(p.id); st.dive[o.id] = 0; o.sx = 1.5; o.sy = 0.45;
    ptfSplash(st, cx, ty * T, half, p.id, 2, false); W4.word('SPLAT!', cx, o.y - 16, PCOL[p.id], 30);
    Sfx.play('paintHeadSplat', p.id); hitStop(0.09); Cam.punch(0.1);
    rumble(o.id, 0.9, 0.5, 220);
  },
  coolFor(k) { const st = G.mst, c = st.K.cool * (st.cb[k] ? st.K.cbCool : 1); st.coolMax[k] = c; return c; },
  // ----- bounce pads, portals, tubes, the bell and paint rollers -----
  bounce(p, q) {
    const st = G.mst, k = p.id;
    p.vy = -st.K.padV; p.grounded = false; p.jumping = false; p.coyote = 0; p.jumpBuf = 0; p.pendingJump = false; p.offT = 0.05;
    p.sx = 0.7; p.sy = 1.35; q.t = 0.45;
    st.dive[k] = 0; st.peak[k] = p.y; st.stats.bounces[k]++;
    Sfx.play('paintBoing', k);
    rumble(k, 0.2, 0.3, 90); FX.ring(q.x, q.y - 8, 34, '#ffffff', 4, 0.25);
  },
  inPort(p, q, m = 0) { const R = G.mst.K.portR + m; return Math.abs(p.x + p.w / 2 - q.x) < R && Math.abs(p.y + p.h / 2 - q.y) < R; },
  warp(p, q) {
    const st = G.mst, k = p.id, e = q.to;
    FX.ring(q.x, q.y, 46, PCOL[k], 5, 0.3); FX.splash(q.x, q.y, 0.8, PCOL[k]);
    p.x = e.x - p.w / 2; p.y = e.y + T / 2 - p.h; p.vy = 0; p.jumping = false; p.dropT = 0; p.sx = 0.6; p.sy = 1.4;
    st.portLock[k] = e; st.peak[k] = p.y; st.stats.warps[k]++;
    q.t = e.t = 0.6; q.k = e.k = k;
    FX.ring(e.x, e.y, 46, PCOL[k], 5, 0.3); FX.splash(e.x, e.y, 0.8, PCOL[k]); ptfMark(st, 0, e.x + (R => (R - 0.5) * 30)(Math.random()), e.y - 6, 40, k, 'splat');
    Sfx.play('paintWarp', k);
    rumble(k, 0.15, 0.35, 90);
  },
  // a tube of paint: it squirts along the floor until a wall or an edge, and pours over the edge
  squirt(p, q) {
    const st = G.mst, K = st.K; q.cool = K.tubeCool; q.sq = 0.5; st.stats.toys[p.id]++;
    st.jets.push({ k: p.id, ty: q.ty + 1, x: q.x + q.dir * 14, dir: q.dir, left: K.tubeLen, t: 0, x0: q.x + q.dir * 14 });
    Sfx.play('paintSquirt', p.id); rumble(p.id, 0.2, 0.5, 200); Cam.kick(q.dir * 5, 0);
  },
  stepJets(dt) {
    const st = G.mst, K = st.K, L = G.level;
    for (let i = st.jets.length - 1; i >= 0; i--) {
      const j = st.jets[i]; j.t += dt; if (j.done) { if ((j.done -= dt) <= 0) st.jets.splice(i, 1); continue; }
      const d = Math.min(K.tubeV * dt, j.left), x1 = j.x + j.dir * d, tx = Math.floor(x1 / T), y = j.ty * T;
      this.paintSpan(j.ty, Math.min(j.x, x1) - 4, Math.max(j.x, x1) + 4, j.k, true, true); if (!G.manual && Math.random() < 0.25) ptfMark(st, 0, x1, y - 6 - Math.random() * 22, 9 + Math.random() * 12, j.k, 'splat');
      j.x = x1; j.left -= d; const wall = L.grid[j.ty - 1][tx] === '%', edge = !paintSurf(L.grid[j.ty][tx]);
      if (wall || edge || j.left <= 0) { j.done = 0.25; this.fling(j.x, y - 4, j.k, 5, edge ? 200 : 260); if (wall) ptfMark(st, 1, j.x + j.dir * 6, y - 20, 34, j.k, 'splat'); }
    }
  },
  ring(p, b) {
    const st = G.mst, K = st.K; b.cool = K.bellCool; b.k = p.id; b.v = (p.vx || p.face) > 0 ? 7 : -7; st.stats.toys[p.id]++;
    st.rings.push({ x: b.x, y: b.y, r: 0, k: p.id }); Sfx.play('paintBell', p.id); W4.word('DONG!', b.x, b.y - 46, C.gold, 30); Cam.punch(0.06); rumble(p.id, 0.5, 0.6, 260);
    if (p.vy < 0) p.vy *= 0.3;
  },
  stepRings(dt) {
    const st = G.mst, K = st.K;
    for (let i = st.rings.length - 1; i >= 0; i--) {
      const g = st.rings[i], r0 = g.r; g.r += K.bellV * dt;
      for (let ci = 0; ci < st.n; ci++) { const c = st.cells[ci], d = Math.hypot(c.x0 + 5 - g.x, c.top - g.y); if (d > r0 - 6 && d <= g.r && this.paintCell(ci, g.k, true, true) > 0 && c.h % 5 === 0) ptfMark(st, 1, c.x0 + 5, c.top + 6, 14, g.k, 'splat'); }
      if (!G.manual && G.tickN % 3 === 0) { const a = Math.random() * 6.28; ptfMark(st, 0, g.x + Math.cos(a) * g.r, g.y + Math.sin(a) * g.r, 14 + Math.random() * 16, g.k, 'splat'); }
      if (g.r >= K.bellR) st.rings.splice(i, 1);
    }
  },
  // the next roller: on the spot (not the last one) about as far from both players, so neither gets it handed
  dropRoller() {
    const st = G.mst, ps = G.players;
    const d = (p, s) => Math.hypot(p.x + p.w / 2 - s.x, p.y + p.h - s.y);
    let best = null, bv = Infinity;
    st.rollSpots.forEach((s, i) => {
      if ((i === st.rollLast && st.rollSpots.length > 1) || st.rolls.some(r => r.x === s.x && r.y === s.y)) return;
      const v = Math.abs(d(ps[0], s) - d(ps[1], s)) + this.rand() * 60;
      if (v < bv) { bv = v; best = i; }
    });
    st.rollAt = st.rolls.length + 1 >= (st.floor.rollers || 1) ? Infinity : st.roundT + 1.2; if (best == null) return;
    st.rollLast = best;
    st.rolls.push({ x: st.rollSpots[best].x, y: st.rollSpots[best].y, t0: G.time });
    Sfx.play('paintRollerUp');
  },
  // ----- the elephant's trunk: it breathes in over the leader's paint, then washes everything under it white again -----
  // (the water runs down through the ledges; only a solid thing shelters what is below: under the elephant's belly paint is safe)
  stepWash(dt) {
    const st = G.mst, w = st.wash, K = st.K, Q = K.wash, m = G.match; w.t -= dt;
    if (w.phase === 'wait') {
      if (w.t > 0 || (m && m.timeLeft < 6)) return;
      // where it aims: the stretch with the most of the leader's paint under the open sky (even: anywhere)
      const ld = st.count[0] === st.count[1] ? -1 : st.count[0] > st.count[1] ? 0 : 1, tops = this.tops(st); let best = 0, bv = -1; const n = 11, W0 = st.cols * T;
      for (let i = 0; i < n; i++) { const xa = 45 + (W0 - 90 - Q.span) * i / (n - 1); let v = this.rand() * 14; for (const ci of tops) { const c = st.cells[ci]; if (c.x0 >= xa && c.x0 < xa + Q.span && st.own[ci] >= 0) v += st.own[ci] === ld ? 1 : -0.6; } if (v > bv) { bv = v; best = xa; } }
      w.phase = 'warn'; w.t = Q.warn; w.dir = this.rand() < 0.5 ? 1 : -1; w.xa = best; w.x = w.dir > 0 ? best : best + Q.span; w.hit = [false, false]; Sfx.play('paintInhale'); Cam.show(0, 0, W0, st.rows * T, Q.warn + Q.spray + 0.2); // (everybody sees where it aims)
    } else if (w.phase === 'warn') { if (w.t <= 0) { w.phase = 'spray'; w.t = Q.spray; Sfx.play('paintTrumpet'); FX.word('PFFFFT!', 940, 220, '#bfe8ff', 32); fxShake(0.15); } } else {
      const u = clamp(1 - w.t / Q.spray, 0, 1); w.x = w.dir > 0 ? w.xa + Q.span * u : w.xa + Q.span * (1 - u);
      for (const ci of this.tops(st)) { const c = st.cells[ci]; if (Math.abs(c.x0 + 5 - w.x) > Q.half || st.own[ci] < 0) continue; const o = st.own[ci]; st.count[o]--; st.stats.washed[o]++; st.own[ci] = -1; st.thick[ci] = 0; st.wet[ci] = G.time; }
      if (G.tickN % 4 === 0) ptfWashMark(st, w.x, Q.half);
      for (const p of G.players) if (p.alive && !w.hit[p.id] && Math.abs(p.x + p.w / 2 - w.x) < Q.half + 6 && this.openSky(p)) { w.hit[p.id] = true; knock(p, w.dir * Q.vx, Q.vy, Q.stun, 0.4); st.dive[p.id] = 0; st.cover[p.id] = 0; Sfx.play('paintSplash', p.id); FX.splash(p.x + p.w / 2, p.y + p.h / 2, 1.4, '#cfeeff'); rumble(p.id, 0.5, 0.5, 200); }
      if (w.t <= 0) { w.phase = 'wait'; w.t = Q.gap; w.n++; }
    }
  },
  // the cells the water reaches: nothing solid above them
  tops(st) {
    if (st.topsOf !== st.cells) { st.topsOf = st.cells; const g = G.level.grid; st.topList = []; st.cells.forEach((c, i) => { let open = true; for (let y = c.ty - 1; y >= 0 && open; y--) open = g[y][c.tx] !== '%'; if (open) st.topList.push(i); }); }
    return st.topList;
  },
  openSky(p) { const tx = Math.floor((p.x + p.w / 2) / T); for (let ty = Math.floor((p.y + p.h - 2) / T); ty >= 0; ty--) if (tile(tx, ty) === '%') return false; return true; },
  // ----- the golden bucket -----
  dropBucket() {
    const st = G.mst, ps = G.players;
    st.bucketDone = true;
    if (!st.spots.length) return;
    const c = st.count, behind = c[0] < c[1] ? 0 : c[1] < c[0] ? 1 : -1, mx = st.cols * T / 2, my = st.rows * T / 2;
    let spot = st.spots.reduce((a, s) => (!a || Math.abs(s.x - mx) + Math.abs(s.y - my) < Math.abs(a.x - mx) + Math.abs(a.y - my) ? s : a), null); // even paint: the spot nearest the middle
    if (behind >= 0) {
      const lead = ps[1 - behind], tr = ps[behind];
      const d = (p, s) => Math.hypot(p.x + p.w / 2 - s.x, p.y + p.h - s.y);
      let best = -Infinity;
      for (const s of st.spots) { const v = d(lead, s) - d(tr, s); if (v > best) { best = v; spot = s; } }
    }
    st.bucket = { x: spot.x, y: spot.y, t: 0, t0: G.time };
    Sfx.play('paintBucket');
  },
  grabBucket(p, b) {
    const st = G.mst, K = st.K, k = p.id;
    this.splash(b.x, Math.floor(b.y / T), K.megaR, k, K.megaRows); this.fling(b.x, b.y, k, 16, 520);
    st.stats.buckets[k]++; st.bucketGot = k; st.bucket = null;
    st.fx.push({ kind: 'tip', x: b.x, y: b.y, k, t0: G.time });
    ptfMega(st, b.x, b.y, K.megaR, k); W4.word('MEGA SPLASH!', b.x, b.y - 60, C.gold, 34);
    Sfx.play('paintMega', k);
    rumble(k, 0.6, 0.8, 300);
  },
  tink(p) {
    const st = G.mst, k = p.id;
    if (st.tinkT[k] > 0) return;
    st.tinkT[k] = st.K.tinkGap;
    Sfx.play('paintTink', k);
    FX.sparks(p.x + p.w / 2 - p.face * 6, p.y + p.h, 4, '#ffffff', -1.57, 0.8, 120);
    if (!st.hintTink[k] && paintTips(k)) { st.hintTink[k] = true; st.tip = { k, t0: G.time, life: 2, text: 'Splat the shiny paint' }; }
  },
  step(dt) {
    const st = G.mst, K = st.K, N = st.n, ps = G.players, m = G.match;
    if (!st.own) return;
    const ord = paintOrder();
    // 1. comeback (Super Paint) for whoever is behind: on after 0.5 s at >= 6 % behind, off under 3 %
    for (const p of ps) {
      const k = p.id, def = (st.count[1 - k] - st.count[k]) / N;
      st.cbArm[k] = def >= K.cbOn ? st.cbArm[k] + dt : 0;
      const on = st.cb[k] ? def >= K.cbOff : def >= K.cbOn && st.cbArm[k] >= K.cbArm;
      if (on && !st.cb[k]) {
        st.stats.comebacks[k]++;
        // the chime, buzz and gold word: once a round (later switch-ons only glow and sparkle)
        if (!st.cbShown[k]) {
          st.cbShown[k] = true; Sfx.play('paintSuper', k); rumble(k, 0.1, 0.4, 120); W4.word('SUPER PAINT!', p.x + p.w / 2, p.y - 34, C.gold, 24);
          // never splatted yet? Super Paint only comes from splats, so show how right now (uses one of the 2 hints)
          if (m && !st.pressed[k] && st.hintSplat[k] < K.hints && paintTips(k)) { st.hintSplat[k]++; st.hintRd[k] = m.round; st.tip = { k, t0: G.time, life: 2.8, text: 'Splat!' }; }
        }
      }
      st.cb[k] = on;
    }
    W4.look(dt);
    // 2. the fast lane (your own colour) and the paint roller (40 % faster)
    st.roundT += dt;
    for (const p of ord) if (p.alive && p.tileGround && p.stun <= 0) {
      const ci = st.idx[paintRow(p) * st.W3 + Math.floor((p.x + p.w / 2) / K.cell)];
      const fast = (st.rollHeld[p.id] > 0 ? K.rollSpeed : 0) + (K.ownSpeed > 0 && ci >= 0 && st.own[ci] === p.id ? K.ownSpeed : 0);
      if (fast > 0) {
        moveX(p, p.vx * dt * fast);
        // a little spray behind the feet while the fast lane carries you
        if (Math.abs(p.vx) > 150 && (st.trailT[p.id] -= dt) <= 0) { st.trailT[p.id] = 0.05; ptfSpray(p, p.id); }
      }
    }
    // 3. landings (splash + shove)
    for (const p of ord) {
      const k = p.id;
      if (!p.alive) continue;
      if (!p.grounded) { st.peak[k] = Math.min(st.peak[k], p.y); continue; }
      if (st.dive[k] === 2 && p.tileGround) this.land(p);
      st.peak[k] = p.y;
    }
    // 3b. bounce pads, portals, tubes, the bell, paint rollers
    for (const p of ord) {
      const k = p.id;
      if (!p.alive) continue;
      const cx = p.x + p.w / 2;
      if (p.grounded && p.vy >= 0) for (const q of st.pads) if (Math.abs(cx - q.x) < K.padR && Math.abs(p.y + p.h - q.y) < 0.5) { this.bounce(p, q); break; }
      if (p.grounded && p.stun <= 0) for (const q of st.tubes) if (q.cool <= 0 && Math.abs(cx - q.x) < K.tubeR && Math.abs(p.y + p.h - q.y) < 0.5) { this.squirt(p, q); break; }
      const b = st.bell; if (b && b.cool <= 0 && p.stun <= 0 && rectHit(p, b.x - 27, b.y - 34, 54, 62)) this.ring(p, b);
      const lk = st.portLock[k];
      if (lk && !this.inPort(p, lk, 6)) st.portLock[k] = null;
      for (const q of st.ports) {
        if (q === st.portLock[k] || !this.inPort(p, q)) continue;
        const o = other(p);
        if (o.alive && rectHit(o, q.to.x - T / 2, q.to.y - T / 2, T, T)) { q.t = Math.max(q.t, 0.1); continue; } // the twin is taken: wait
        this.warp(p, q);
        break;
      }
      const ri = st.rolls.findIndex(r => G.time - r.t0 > 0.3 && rectHit(p, r.x - 14, r.y - 30, 28, 30));
      if (ri >= 0) {
        const r = st.rolls[ri]; st.rolls.splice(ri, 1); st.rollHeld[k] = K.rollT; st.rollAt = Math.min(st.rollAt, st.roundT + K.rollGap); st.stats.rollers[k]++;
        W4.word('PAINT ROLLER!', cx, p.y - 34, PCOL[k], 24); FX.ring(r.x, r.y - 14, 40, '#ffffff', 5, 0.3); FX.splash(r.x, r.y - 14, 0.8, PCOL[k]);
        Sfx.play('paintRoller', k);
        rumble(k, 0.2, 0.4, 120);
      }
    }
    if (st.roundT >= st.rollAt) this.dropRoller();
    this.stepBlobs(dt); if (st.jets.length) this.stepJets(dt); if (st.rings.length) this.stepRings(dt); if (st.wash) this.stepWash(dt);
    // 4. feet paint (with a roller: a wider strip, over anything; covered in the other's paint: their colour)
    for (const p of ord) {
      const k = p.id; st.cover[k] = Math.max(0, st.cover[k] - dt); if (!p.alive || !p.tileGround) continue;
      st.blk = false;
      const rl = st.rollHeld[k] > 0, w = rl ? K.rollReach : 0, as = st.cover[k] > 0 ? 1 - k : k;
      const got = this.paintSpan(paintRow(p), p.x + K.feetInset - w, p.x + p.w - K.feetInset + w, as, rl, rl);
      if (got && (st.flick[k] += got) >= 4) { st.flick[k] = 0; ptfStep(st, p, as, rl); }
      if (st.blk && Math.abs(p.vx) > 30) this.tink(p);
    }
    // 5. who leads (decides an exact tie)
    if (st.count[0] !== st.count[1]) {
      const ld = st.count[0] > st.count[1] ? 0 : 1;
      st.lead[ld] += dt;
      if (ld !== st.lastLead) { st.lastLead = ld; st.leadT = G.time; }
    }
    // 6. the golden bucket
    if (!st.bucketDone && m && m.roundTime > 0 && m.timeLeft <= K.bucketAt) this.dropBucket();
    const b = st.bucket;
    if (b) {
      b.t += dt;
      if (b.t >= K.bucketFall) for (const p of ord) if (p.alive && rectHit(p, b.x - 15, b.y - 30, 30, 30)) { this.grabBucket(p, b); break; }
    }
    // 7. the last seconds: the whole place in the picture, big numbers on the wall
    if (m && m.roundTime > 0) {
      const tl = m.timeLeft; if (!st.closed && tl <= K.closeAt) { st.closed = true; Cam.show(0, 0, st.cols * T, st.rows * T, 30); }
      const n = Math.ceil(tl); if (n <= 5 && n > 0 && n !== st.lastDigit) { st.lastDigit = n; st.digitT = G.time; Sfx.play('paintDigit'); if (!G.manual) fxShake(0.05); }
      const dk = st.floor.dark && K.dark.some(([a, z]) => tl <= a && tl > z); if (dk && !st.dkWas) Sfx.play('paintLightsOut'); if (!dk && st.dkWas) Sfx.play('paintLightsOn'); st.dkWas = !!dk; st.night = approach(st.night, dk ? 1 : 0, dt * 2.5);
    }
    // timers, sparkles, prompts
    for (const q of st.pads) q.t = Math.max(0, q.t - dt);
    for (const q of st.ports) q.t = Math.max(0, q.t - dt);
    for (const q of st.tubes) { q.cool = Math.max(0, q.cool - dt); q.sq = Math.max(0, q.sq - dt); }
    if (st.bell) st.bell.cool = Math.max(0, st.bell.cool - dt);
    for (const p of ps) {
      const k = p.id;
      st.tinkT[k] -= dt;
      if (st.rollHeld[k] > 0) st.rollHeld[k] = Math.max(0, st.rollHeld[k] - dt);
      if (st.cb[k] && p.alive && (st.sparkT[k] -= dt) <= 0) { st.sparkT[k] = 0.16; FX.glint(p.x + 3 + Math.random() * (p.w - 6), p.y + p.h - 2 - Math.random() * 16, C.gold); }
      // never splatted yet, 8 s into a round: show how (at most once a round, twice a match)
      if (m && !st.pressed[k] && st.hintSplat[k] < K.hints && st.hintRd[k] !== m.round && m.roundT >= K.hintAt && p.alive && paintTips(k)) { st.hintSplat[k]++; st.hintRd[k] = m.round; st.tip = { k, t0: G.time, life: 2.8, text: 'Splat!' }; }
    }
    if (st.fx.length) st.fx = st.fx.filter(f => G.time - f.t0 < 0.45);
  },
  // time is up: everybody stands still, a big gong, and the paint is counted from left to right
  bell() { const st = G.mst; st.sweep = 0; st.night = 0; st.dkWas = false; st.jets = []; st.rings = []; if (st.bell) st.bell.v = 9; Sfx.play('paintGong'); FX.word('TIME!', st.cols * T / 2, 250, C.gold, 64); fxShake(0.2); Cam.show(0, 0, st.cols * T, st.rows * T, 30); return st.K.count; },
  idle(dt) {
    const st = G.mst, m = G.match; W4.hold(dt);
    if (!st.own) return;
    for (const p of G.players) if (p.grounded) st.dive[p.id] = 0; // the bell rang mid-dive: no dive left over in the banner
    if (st.blobs.length) this.stepBlobs(dt);
    if (m && m.phase === 'bell') {
      const was = st.sweep; st.sweep = clamp((m.t - 0.45) / st.K.countT, 0, 1); const x = st.sweep * st.cols * T; st.counted = [0, 0];
      for (let i = 0; i < st.n; i++) if (st.own[i] >= 0 && st.cells[i].x0 < x) st.counted[st.own[i]]++;
      if (Math.floor(was * 22) !== Math.floor(st.sweep * 22)) Sfx.play('paintCount', st.sweep); if (was < 1 && st.sweep >= 1) { Sfx.play('paintSlam'); fxShake(0.18); st.slamT = G.time; }
    }
    if (st.fx.length) st.fx = st.fx.filter(f => G.time - f.t0 < 0.45);
  },
  timeUp() {
    const st = G.mst, c = st.count, N = st.n;
    for (let k = 0; k < 2; k++) st.stats.best[k] = Math.max(st.stats.best[k], c[k] / N);
    if (c[0] === c[1]) {
      if (Math.abs(st.lead[0] - st.lead[1]) >= 1) {
        const w = st.lead[0] > st.lead[1] ? 0 : 1;
        return { winner: w, reason: 'Dead even! ' + NAMES[w] + ' led for longer!' };
      }
      return { winner: -1, reason: 'Exactly the same paint!' };
    }
    const w = c[0] > c[1] ? 0 : 1, margin = c[w] - c[1 - w];
    if (margin <= 4) return { winner: w, reason: 'By a drip! ' + paintPct(c[w], N, true) + '% to ' + paintPct(c[1 - w], N, true) + '%!' };
    if (margin >= Math.ceil(0.25 * N)) return { winner: w, reason: 'Landslide! ' + paintPct(c[w], N) + '% of the floor!' };
    return { winner: w, reason: 'Painted ' + paintPct(c[w], N) + '% of the floor!' };
  },
  tiebreak() {
    const l = G.mst.lead;
    if (l[0] !== l[1]) return { winner: l[0] > l[1] ? 0 : 1, reason: 'Led for longer!' };
    return -1;
  },
  stats() {
    const s = G.mst.stats, out = [
      { label: 'Best round %', values: s.best.map(v => Math.round(100 * v)) },  // (no '%' on the values: '47% – 54%' wraps in a tile)
      { label: 'Splats', values: s.splats.slice() },
    ];
    if (s.headSplats[0] || s.headSplats[1]) out.push({ label: 'Head splats', values: s.headSplats.slice() });
    if (s.buckets[0] || s.buckets[1]) out.push({ label: 'Golden buckets', values: s.buckets.slice() });
    return out;
  },
  back() { ptfBack(G.mst); },
  draw() { ptfDraw(G.mst); },
  drawTop() { W4.scout(this, ptfLater); ptfTop(G.mst); },
  hud() { ptfHud(G.mst); },
};
Object.assign(Sfx.extra, {
  paintHop(p) { this.tone(420 * p, 0.07, 'triangle', 0.04, 620 * p); }, paintDive(p) { this.tone(700 * p, 0.12, 'sawtooth', 0.02, 260 * p); this.noise(0.14, { f: 2400, to: 900, vol: 0.03 }); },
  paintSplat(p) { this.tone(180 * p, 0.12, 'triangle', 0.08, 70); this.noise(0.12, { f: 700, to: 2200, vol: 0.1, q: 1.6 }); this.noise(0.1, { f: 420, to: 160, vol: 0.08, delay: 0.03 }); },
  paintSplatBig(p) { this.tone(140 * p, 0.24, 'triangle', 0.12, 45); this.noise(0.2, { f: 500, to: 2600, vol: 0.16, q: 1.4 }); this.noise(0.26, { f: 380, to: 110, vol: 0.14, delay: 0.04 }); [0.12, 0.2, 0.27].forEach((d, i) => this.tone((620 + i * 130) * p, 0.05, 'sine', 0.03, 300, d)); },
  paintHeadSplat(p) { this.tone(500 * p, 0.1, 'square', 0.05, 900 * p); this.tone(160, 0.25, 'triangle', 0.08, 60, 0.05); this.noise(0.24, { f: 600, to: 2400, vol: 0.16 }); },
  paintShove(p) { this.tone(260 * p, 0.08, 'square', 0.04, 140 * p); }, paintTink() { this.tone(1400, 0.03, 'square', 0.015); }, paintDrip() { this.tone(500 + Math.random() * 500, 0.05, 'sine', 0.018, 240); },
  paintSuper(p) { [660, 880, 1100].forEach((f, i) => this.tone(f * p, 0.08, 'triangle', 0.04, null, i * 0.05)); },
  paintBoing(p) { this.tone(220 * p, 0.18, 'triangle', 0.06, 660 * p); this.tone(440 * p, 0.12, 'sine', 0.03, 990 * p, 0.04); },
  paintWarp(p) { this.tone(500 * p, 0.16, 'sine', 0.04, 1400 * p); this.tone(1400 * p, 0.14, 'sine', 0.025, 600 * p, 0.08); this.noise(0.2, { f: 500, to: 2600, vol: 0.05 }); },
  paintSquirt(p) { this.tone(140 * p, 0.35, 'sawtooth', 0.05, 420 * p); this.noise(0.42, { f: 600, to: 2400, vol: 0.12, q: 2 }); },
  paintBell(p) { for (const [f, v, d] of [[392, 0.12, 1.8], [787, 0.06, 1.4], [1180, 0.04, 0.9], [196, 0.08, 1.6]]) this.tone(f * (p < 1 ? 0.89 : 1), d, 'sine', v); this.noise(0.05, { f: 3000, vol: 0.06 }); },
  paintGong() { for (const [f, v, d] of [[98, 0.16, 2.2], [147, 0.1, 1.9], [233, 0.07, 1.5], [311, 0.05, 1.1]]) this.tone(f, d, 'sine', v); this.noise(0.8, { f: 1800, to: 300, vol: 0.07 }); },
  paintDigit() { this.tone(196, 0.16, 'triangle', 0.09, 120); this.noise(0.1, { f: 900, to: 2200, vol: 0.06 }); }, paintCount(p, u) { this.tone(420 + 620 * u, 0.05, 'triangle', 0.05); },
  paintSlam() { this.tone(90, 0.4, 'triangle', 0.16, 40); this.noise(0.25, { f: 700, to: 140, vol: 0.18 }); [523, 659, 784].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.05, null, 0.05 + i * 0.03)); },
  paintInhale() { this.noise(1.5, { f: 260, to: 1500, vol: 0.09, a: 0.9 }); this.tone(90, 1.4, 'sine', 0.05, 180); }, paintSplash() { this.noise(0.35, { f: 1400, to: 500, vol: 0.14 }); },
  paintTrumpet() { [233, 349, 466].forEach((f, i) => this.tone(f, 0.5, 'sawtooth', 0.045, f * 1.35, i * 0.03)); this.noise(1.4, { f: 1500, to: 800, vol: 0.14 }); },
  paintLightsOut() { this.tone(300, 0.5, 'triangle', 0.08, 60); [0, 0.12, 0.24].forEach(d => this.noise(0.04, { f: 1800, vol: 0.08, delay: d })); }, paintLightsOn() { [440, 554, 660].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.04, null, i * 0.07)); },
  paintRollerUp() { [700, 900].forEach((f, i) => this.tone(f, 0.07, 'triangle', 0.025, null, i * 0.06)); }, paintRoller(p) { [520, 660, 780].forEach((f, i) => this.tone(f * p, 0.07, 'square', 0.03, null, i * 0.04)); },
  paintBucket() { this.tone(1200, 1.3, 'sine', 0.03, 500); }, paintMega(p) { [523, 784, 1047].forEach((f, i) => this.tone(f * p, 0.12, 'triangle', 0.06, null, i * 0.05)); this.tone(120, 0.5, 'triangle', 0.14, 40, 0.1); this.noise(0.5, { f: 400, to: 2800, vol: 0.18, delay: 0.08 }); },
});
