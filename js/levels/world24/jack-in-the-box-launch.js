/* Pip & Bo - 24-2 Jack-in-the-Box Launch (mode 'jackbox', team): one trip along the toy shelves, over the desk, past the
   cat and up to the top of the wardrobe, where the lost teddy sits.

   Bo drives the jack-in-the-box on its wheels (◀ ▶, ▲ hops) and works the spring: hold the action to wind it, let go to
   POP. Pip rides on the spring, flies, steers in the air and punches with a boxing glove (action). A pop just as Pip lands
   is a super pop. Pip can walk about alone (▲ hops off the box) and falls back on the spring for a bounce.
     A  Toy Shelf     star arcs, a tower of blocks to punch down, a tall book to tip over a gap, a xylophone
     B  Domino Run    a marble starts a line of dominoes; it stops at a missing one (Pip) and at a robot (Bo winds it up)
     C  The Desk      rolling pencils, then a flight under a kite: Pip steers it, Bo swings below
     D  The Cat       lights out: run from a cat as big as a house, and drop a ball of wool on its head
     E  The Rocket    three batteries, a countdown, and up past the planets to the wardrobe
   Whatever a pair cannot do comes to them after a while: a ruler falls across the gap, the wool sinks, batteries roll down
   (the box can push them to the rocket), the balloon drifts over.
   JACK has the rules, `goal(st)` says what is to be done now (the arrow and the computer both use it). Drawing: jack-art.js. */
'use strict';

const JACK = {
  Y: 3300, COLS: 492, ROWS: 122, G: 1500, POP0: 560, POP1: 185, TOP: 78, HALF: 48,
  K: { tower: [1080, 9330, 9960, 11560], book: 1655, gap1: [1690, 2050], marble: 2745, dom0: 3160, step: 84, nDom: 22, miss: 7, robot: 14, dict: 5040, desk: 5440, cliff: 6500, sill: 8260, cat: 8620, ball: 10440, wool: 12400, pad: 13500, end: 14060 },

  fresh() {
    const Y = this.Y, K = this.K, D = Y - 200, seg = (x0, x1, y0, y1, kind) => ({ x0, x1, y0, y1: y1 === undefined ? y0 : y1, kind }), S = [];
    const st = { t: 0, part: 0, phase: 'go', oops: 0, got: 0, sup: 0, say: 0, dk: 0,
      road: [seg(-300, K.gap1[0], Y, Y, 'shelf'), seg(K.gap1[1], K.dict + 40, Y, Y, 'shelf'), seg(K.desk, K.cliff, D, D, 'desk'), seg(K.sill, 8980, D, D, 'low'), seg(9070, 9620, D, D, 'low'), seg(9720, 10330, D, D, 'low'), seg(10430, 11190, D, D, 'low'), seg(11290, 11980, D, D, 'low'), seg(12080, 14900, D, D, 'low')],
      plats: [], blocks: [], stars: [], fx: [], pencils: [], planes: [], rulers: [],
      box: { x: 250, y: Y, vx: 0, vy: 0, ground: true, wind: 0, was: false, sq: 0, spr: 0, sprV: 0, wheel: 0, crank: 0, tilt: 0, safe: 250, out: 0, pin: 0, popT: 9, hopT: 0, face: 1 },
      pip: { x: 250, y: 0, vx: 0, vy: 0, mode: 'box', ground: false, face: 1, punch: 0, hit: false, landT: 9, has: null, dizzy: 0, zip: 0, airT: 0 },
      book: { x: K.book, a: 0, va: 0, st: 'up', wob: 0 }, marble: { x: K.marble, y: Y - 296, r: 24, v: 0, st: 'wait', a: 0 }, dom: [], wave: { i: -1, t: 0, stop: false }, drop: { st: 'hang', y: Y - 330, vy: 0 }, robot: { x: K.dom0 + K.robot * K.step + 20, wind: 0, st: 'off', t: 0 }, dict: { a: 0, va: 0, st: 'up' },
      kite: { x: K.cliff - 40, y: D - 330, vy: 0, st: 'wait', a: 0, sw: 0, vsw: 0, len: 190, t: 0, hurt: 0 }, planets: [], cat: { x: K.cat - 900, st: 'sleep', t: 0, paw: null, next: 2.4, ow: 0, open: 0, fun: 0 }, wool: { y: D - 330, st: 'hang', vy: 0 }, bat: [], rk: { x: K.pad, y: D, n: 0, st: 'wait', t: 0, v: 0, vx: 0, a: 0, hurt: 0 }, teddy: { t: 0 } };
    for (const x of K.tower) { const y = x > 5000 ? D : Y; for (let i = 0; i < 3; i++) st.blocks.push({ x, y: y - i * 74, i, col: TOY.COL[(i * 3 + x) % 8], ch: 'PBOTOYJAK'[(i + (x > 9000 ? 3 : 0) + (x > 9500 ? 3 : 0) + (x > 11000 ? 1 : 0)) % 9], on: true }); }
    for (let i = 0; i < K.nDom; i++) st.dom.push({ x: K.dom0 + i * K.step, a: 0, st: i === K.miss ? 'no' : i === K.robot || i === K.robot + 1 ? 'no' : 'up', n: [1 + i * 5 % 6, 1 + i * 3 % 6] });
    const bars = [70, 122, 174, 226, 278, 330]; bars.forEach((h, i) => st.plats.push({ x0: 2180 + i * 62, x1: 2236 + i * 62, y: Y - h, kind: 'bar', i, hit: 0 })); st.plats.push({ x0: 2680, x1: 2960, y: Y - 270, kind: 'track' }, { x0: 12900, x1: 13070, y: D - 262, kind: 'board' }, { x0: 13830, x1: 13990, y: D - 352, kind: 'board' });
    st.bat = [{ x: 12985, y: D - 292, st: 'on', k: 0 }, { x: 13270, y: D - 390, st: 'fly', k: 1 }, { x: 13910, y: D - 382, st: 'on', k: 2 }];
    const star = (x, h, b = Y) => S.push({ x, y: b - h, got: 0, r: 26 }); [[470, 150], [560, 210], [650, 170], [790, 260], [870, 330], [950, 270], [1330, 250], [1410, 330], [1490, 250]].forEach(q => star(...q)); bars.forEach((h, i) => i % 2 && star(2208 + i * 62, h + 44)); star(2550, 400);
    [[3330, 270], [3440, 330], [3550, 270], [4060, 280], [4180, 350], [4300, 290], [4560, 300], [4680, 360], [4800, 300]].forEach(q => star(...q)); [[5640, 190], [5760, 260], [5900, 330], [6060, 260], [6200, 190]].forEach(q => star(q[0], q[1], D));
    [[6760, 380], [6880, 440], [7000, 470], [7120, 440], [7260, 250], [7380, 200], [7500, 180], [7620, 210], [7760, 380], [7880, 430], [8000, 440], [8110, 400]].forEach(q => star(q[0], q[1], D)); [[8780, 180], [8900, 240], [9025, 190], [9420, 260], [9540, 320], [9670, 200], [10120, 230], [10240, 300], [10380, 190], [10640, 230], [10900, 300], [11240, 190], [11420, 270], [11780, 250], [12030, 200], [12180, 280], [12700, 230]].forEach(q => star(q[0], q[1], D));
    for (let i = 0; i < 17; i++) S.push({ x: K.pad + Math.sin(i * 0.9) * 250, y: D - 460 - i * 118, got: 0, r: 34 }); st.stars = S;
    st.planets = [{ x: 7060, y: D - 270, r: 40, len: 384, w: 0.5, c: '#4d7088' }, { x: 7440, y: D - 440, r: 48, len: 214, w: 0.42, c: '#c08a4a', ring: 1 }, { x: 7840, y: D - 210, r: 36, len: 444, w: 0.62, c: '#a8553a' }, ...[[-120, 700, 44, 170, '#6f8a57'], [150, 1080, 52, 190, '#c08a4a', 1], [-100, 1460, 46, 210, '#8a6a78'], [90, 1830, 56, 230, '#4d7088', 1], [-60, 2170, 42, 260, '#a8553a']].map(q => ({ x: K.pad + q[0], y: D - q[1], r: q[2], w: 0, dx: q[3], c: q[4], ring: q[5] }))];
    return st;
  },
  // the height of the way at x (null over a gap)
  roadY(st, x) {
    let y = null; const q = (x - this.K.dom0) / this.K.step; if (q > -1 && q < this.K.nDom + 3) for (let i = Math.max(0, Math.floor(q) - 2); i <= Math.min(this.K.nDom - 1, q + 1); i++) { const d = st.dom[i], u = x - d.x; if (d.st === 'down') { const h = 34 * clamp(Math.min((u + 34) / 44, (196 - u) / 44), 0, 1); if (h > 0 && (y === null || this.Y - h < y)) y = this.Y - h; } } // (fallen dominoes lie on the shelf)
    for (const s of st.road) if (x >= s.x0 && x <= s.x1) { const v = s.y0 + (s.y1 - s.y0) * (x - s.x0) / Math.max(1, s.x1 - s.x0); if (y === null || v < y) y = v; } return y;
  },
  stick(p) { const i = p.input; return [(i.right ? 1 : 0) - (i.left ? 1 : 0), (i.down ? 1 : 0) - (i.up || i.jump ? 1 : 0)]; }, // (both ways at full strength: a hop while driving must not slow the box)
  top: b => b.y - JACK.TOP - 10 - b.spr * 0.5,
  // what keeps the box from driving on: the x it must stay left of
  stop(st) {
    const K = this.K, b = st.box; let x = 1e9; for (const o of st.blocks) if (o.on && o.x > b.x - 20) x = Math.min(x, o.x - 37 - this.HALF - 10); if (st.book.st !== 'down' && b.x < K.book) x = Math.min(x, K.book - 26 - this.HALF - 6); for (const d of st.dom) if (d.st !== 'no' && d.a < 1 && d.x > b.x) x = Math.min(x, d.x - 20 - this.HALF - 6); if (st.robot.st !== 'gone' && st.robot.x > b.x) x = Math.min(x, st.robot.x - 34 - this.HALF);
    if (st.dict.st !== 'down' && b.x < K.dict) x = Math.min(x, K.dict - 40 - this.HALF); if (b.x < K.sill - 100 && b.y > this.Y - 260 && st.kite.st !== 'fly') x = Math.min(x, K.cliff - 50); if (st.wool.st !== 'done' && b.x < K.wool + 160) x = Math.min(x, K.wool + 60); return Math.min(x, K.end - 40);
  },

  // ---------- what is there to do now? { k, x, y: where Pip must get, punch, box: where the box should stand, robot }
  goal(st) {
    const K = this.K, Y = this.Y, D = Y - 200, b = st.box, a = st.pip; if (st.phase !== 'go') return { k: st.phase };
    // Pip has flown over a tower and stands behind it: a punch from there does it too
    if (a.mode === 'free' && a.ground) { const o = st.blocks.find(q => q.on && q.x > b.x && q.x < a.x - 20); if (o) return { k: 'tower', x: o.x + 58, y: o.y, punch: true, back: true, box: o.x - 98 }; }
    if (b.x < K.gap1[1]) { const o = st.blocks.filter(q => q.on && q.x === K.tower[0]).pop(); if (o) return { k: 'tower', x: o.x - 56, y: o.y - 60, punch: true, box: o.x - 98 }; if (st.book.st !== 'down') return { k: 'book', x: K.book - 62, y: Y - 236, punch: true, box: K.book - 96, wait: st.book.st === 'fall' }; }
    if (b.x < K.desk) {
      if (st.marble.st === 'wait') return { k: 'marble', x: K.marble - 40, y: Y - 296, punch: true, box: K.marble - 66 }; const w = st.wave; if (st.drop.st === 'hang' && w.stop && w.i >= K.miss - 1) return { k: 'drop', x: K.dom0 + K.miss * K.step - 40, y: st.drop.y + 20, punch: true, box: K.dom0 + K.miss * K.step - 66 }; if (st.robot.st === 'off' && w.i >= K.robot - 1 && w.stop) return { k: 'robot', robot: true, box: st.robot.x - 84 }; if (b.x < K.dict + 60) return { k: 'run', box: this.stop(st) };
    }
    if (b.x < K.sill - 100) return st.kite.st === 'wait' ? { k: b.x > 6250 ? 'kite' : 'desk', x: st.kite.x, y: st.kite.y + 40, box: K.cliff - 56, touch: true } : { k: 'run' };
    if (st.wool.st !== 'done') { const o = st.blocks.filter(q => q.on && q.x > b.x - 20).reduce((a, q) => (!a || q.x < a.x || (q.x === a.x && q.y < a.y) ? q : a), null); if (o && o.x - b.x < 620) return { k: 'tower', x: o.x - 56, y: o.y - 60, punch: true, box: o.x - 98 }; return b.x < K.wool - 400 ? { k: 'run', box: K.wool - 50 } : { k: 'wool', x: K.wool - 44, y: st.wool.y + 6, punch: true, box: K.wool - 60, wait: st.wool.st !== 'hang' }; }
    if (st.pip.has) return { k: 'load', x: K.pad, y: D - 60, box: K.pad - 130, load: true }; const L = st.bat.filter(o => o.st === 'on' || o.st === 'fly'), q = L.reduce((m, o) => (!m || Math.abs(o.x - b.x) + (o === st.batG ? 0 : 260) < Math.abs(m.x - b.x) + (m === st.batG ? 0 : 260) ? o : m), null); st.batG = q; /* (the nearest one, and it stays that one) */ if (q) return { k: 'battery', x: q.x, y: q.y, box: q.x - 6, touch: true, push: q.off && q.low && q.long > 24 ? Math.sign(K.pad - q.x) : 0 }; return { k: 'board', x: K.pad, y: D, box: K.pad - 130, load: true };
  },
  // how far to wind for a flight of so many px
  windFor(h) { return clamp((Math.sqrt(2 * this.G * Math.max(30, h)) - this.POP0) / this.POP1 + 0.12, 0.12, 3); },
  // st.gt: for how long nothing has got on (the longer, the more the prompts say)
  slow(st, dt) { const g = this.goal(st), k = g.k + Math.round((g.x || 0) / 200) + st.blocks.filter(o => o.on).length + (st.pip.has ? 'h' : '') + (st.farX > (st.gx || 0) + 60 ? 'x' : ''); if (st.farX > (st.gx || 0) + 60) st.gx = st.farX; if (k !== st.gk) { st.gk = k; st.gt = 0; } else st.gt += dt; return g; },
  say(st, s, x, y, col = '#e6b84a', size = 24) { FX.word(s, x, y, col, size); void st; },

  // ---------- the box
  boxStep(st, dt) {
    const b = st.box, p = st.pip, q = G.players[1], K = this.K, s = JACK.stick(q), held = !!q.input.act, up = !!(q.input.jump || q.input.up); b.popT += dt; b.hopT = Math.max(0, b.hopT - dt); q.pendingAct = false;
    // the spring wobbles after a pop, squashes when wound or landed on
    const want = -b.wind * 5 - b.sq * 14; b.sprV += ((want - b.spr) * 420 - b.sprV * 13) * dt; b.spr += b.sprV * dt; b.sq = Math.max(0, b.sq - dt * 5);
    if (b.out > 0) { b.out -= dt; if (b.out <= 0) { b.x = b.safe; b.y = this.roadY(st, b.x) - 170; b.vx = b.vy = 0; b.ground = false; st.cat.next = Math.max(st.cat.next, 1.6); Sfx.play('jbBoing'); } return; }
    if (b.pin > 0) { b.pin -= dt; b.vx = 0; b.wind = 0; b.was = held; return; }
    if (st.kite.st === 'fly') { if (b.was && !held && b.wind > 0) { b.popT = 0; b.sprV += 900; Sfx.play('jbPop', 1.3); for (const o of st.planes) if (!o.hit && Math.hypot(o.x - b.x, o.y - this.top(b) + 20) < 130) { o.hit = 1; o.v = 420; o.vy = -330; FX.hit(o.x, o.y, { word: 'BOP!' }); this.star(st, o.x, o.y); } } b.wind = held ? Math.min(3, b.wind + dt * 4) : 0; b.was = held; b.crank += (held ? 9 : 0) * dt; return; }
    // wind and pop
    if (held) { const w0 = Math.floor(b.wind + 0.001); b.wind = Math.min(3, b.wind + dt * 2.9); if (!b.was || Math.floor(b.wind + 0.001) > w0) { Sfx.play('jbNote', [1, 1.26, 1.5, 2][Math.min(3, Math.floor(b.wind + 0.001))]); } b.crank += dt * 11; const r = st.robot; if (r.st === 'off' && Math.abs(r.x - b.x) < 128 && st.wave.stop && st.wave.i >= K.robot - 1) { r.wind += dt / 1.3; b.wind = Math.min(b.wind, 0.6); if (r.wind >= 1) { r.st = 'go'; r.t = 0; Sfx.play('jbRobot'); this.say(st, 'BZZT! MARCH!', r.x, this.Y - 150, '#a9c6d2'); } } }
    else if (b.was) {
      const big = p.mode === 'box' && p.landT < 0.24 && b.wind > 0.55, v = (this.POP0 + this.POP1 * b.wind) * (big ? 1.13 : 1); b.popT = 0; if (st.popped === undefined) st.popped = st.t; b.sprV += 620 + 160 * b.wind;
      if (p.mode === 'box') { p.mode = 'free'; p.vy = -v; p.vx = b.vx * 0.75; p.ground = false; p.airT = 0; p.y = this.top(b) - 8; Sfx.play(big ? 'jbSuper' : 'jbPop', 1 + b.wind * 0.12); FX.ring(p.x, this.top(b), 44 + b.wind * 16, big ? '#e6b84a' : '#f4ecd8', 6, 0.3); FX.dust(b.x, b.y, 0, 5); if (big) { st.sup++; this.say(st, 'SUPER POP!', p.x, p.y - 60, '#e6b84a', 28); Cam.punch(0.03); rumble(0, 0.4, 0.4, 150); } rumble(1, 0.2, 0.3, 90); } else { Sfx.play('jbPop', 1.4); }
      b.wind = 0;
    }
    b.was = held;
    // drive, hop, follow the road
    const top = b.wind > 0.2 ? 150 : 250, go = s[0] * top; b.vx += clamp(go - b.vx, -1100 * dt, 1100 * dt); if (s[0]) b.face = Math.sign(s[0]); const x0 = b.x; b.x += b.vx * dt; const lim = this.stop(st); if (b.x > lim && x0 <= lim + 30) { b.x = Math.min(b.x, Math.max(x0 - 90 * dt, lim)); if (b.vx > 0) b.vx = 0; } st.farX = Math.max(st.farX || 0, b.x); const back = st.farX - 1000; if (b.x < back && b.vx < 0) { b.x = Math.min(x0, Math.max(b.x, back - 40)); b.vx *= 1 - Math.min(1, 9 * dt); if (s[0] < 0 && !(st.t - st.onT < 3)) { st.onT = st.t; Sfx.play('jbNote', 0.8); this.say(st, 'The other way!', b.x, b.y - 150, '#f4ecd8', 22); } } b.x = Math.max(60, b.x); if (!b.ground) { const w = this.roadY(st, b.x + 24 * Math.sign(b.x - x0)); if (w !== null && b.y > w + 30) { b.x = x0; b.vx = 0; } } // (falling past the edge of a shelf: its side is solid)
    b.air = b.ground ? 0 : (b.air || 0) + dt; b.early = up && !b.upWas ? 0.14 : Math.max(0, (b.early || 0) - dt); if (b.early > 0 && (b.ground || b.air < 0.14 && b.vy >= 0)) { /* (a moment too late or too early still counts) */ b.early = 0; b.air = 9; b.vy = -470; b.ground = false; b.hopT = 0.3; Sfx.play('jbHop'); FX.dust(b.x, b.y, 0, 4); } b.upWas = up;
    const y = this.roadY(st, b.x), yl = this.roadY(st, b.x - 26), yr = this.roadY(st, b.x + 26); if (b.ground) { const g = y === null ? (yl === null ? yr : yl) : y; if (g === null || g > b.y + 26) { b.ground = false; b.vy = 0; } else { b.y = g; if (y !== null && [-60, 50, 110, 180].every(d => this.roadY(st, b.x + d) !== null)) b.safe = b.x; } } else { b.vy += this.G * dt; const y1 = b.y + b.vy * dt; const g = y === null ? (yr === null ? yl : yr) : y; if (g !== null && b.vy >= 0 && b.y <= g + 14 && y1 >= g) { b.y = g; b.ground = true; b.vy = 0; b.sq = Math.max(b.sq, 0.5); FX.dust(b.x, b.y, 0, 5); Sfx.play('jbLand'); } else b.y = y1; }
    const ta = b.ground && yl !== null && yr !== null ? Math.atan2(yr - yl, 52) : clamp(b.vx * b.vy * 0.0000012, -0.2, 0.2); b.tilt += (ta - b.tilt) * Math.min(1, dt * 12); b.wheel += b.vx * dt / 15;
    const base = b.x > K.desk - 60 ? this.Y - 200 : this.Y; if (b.y > base + 210) { b.out = 0.9; st.oops++; this.missed(st, b.x, base); b.wind = 0; Sfx.play('jbFlop'); FX.dust(b.x, base + 170, 0, 9); this.say(st, 'FLUMP!', b.x, base - 40, '#f4ecd8', 24); if (p.mode === 'box') p.y = b.y; }
  },
  // whoever falls into the same gap twice finds a ruler across it
  missed(st, x, y) {
    let a = -1e9, e = 1e9; for (const s of st.road) { if (s.x1 <= x + 60) a = Math.max(a, s.x1); if (s.x0 >= x - 60 && s.x0 > a) e = Math.min(e, s.x0); } if (e - a > 130 || e <= a) return;
    const q = st.rulers.find(o => o.a === a) || (st.rulers.push({ a, e, y, n: 0, st: 'no', h: 420, v: 0 }), st.rulers[st.rulers.length - 1]); if (++q.n >= 2 && q.st === 'no') q.st = 'wait';
  },
  ruler(st, q, dt) {
    if (q.st === 'wait' && st.box.out <= 0) q.st = 'fall'; if (q.st !== 'fall') return; q.v += 1900 * dt; q.h -= q.v * dt; if (q.h > 0) return; q.h = 0; q.st = 'down'; const { a, e, y } = q;
    st.road.push({ x0: a - 34, x1: a - 22, y0: y, y1: y - 14, kind: 'none' }, { x0: a - 22, x1: e + 22, y0: y - 14, y1: y - 14, kind: 'none' }, { x0: e + 22, x1: e + 34, y0: y - 14, y1: y, kind: 'none' }); Sfx.play('jbBlock', 0.7); FX.dust(a - 10, y, 0, 4); FX.dust(e + 10, y, 0, 4); Cam.kick(0, 5); this.say(st, 'Clack!', (a + e) / 2, y - 80, '#f4ecd8', 22);
  },
  star(st, x, y) { st.got++; Sfx.play('jbStar', 1 + (st.got % 6) * 0.09); FX.sparks(x, y, 8, '#ecc766'); FX.glint(x, y, '#fff6c8', 14); },

  // ---------- Pip
  pipStep(st, dt) {
    const p = st.pip, b = st.box, q = G.players[0], s = JACK.stick(q), K = this.K, up = !!(q.input.jump || q.input.up), hop = up && !p.upWas; p.upWas = up; p.landT += dt; p.dizzy = Math.max(0, p.dizzy - dt); const act = TOY.pressed(q);
    if (act && p.punch <= 0 && p.mode !== 'kite' && p.mode !== 'rocket' && p.mode !== 'zip') { p.punch = 0.3; p.hit = false; Sfx.play('jbPunch'); if (p.mode === 'free' && !p.ground) p.vx += p.face * 60; } p.punch = Math.max(0, p.punch - dt); if (p.punch > 0.08 && !p.hit) { this.punch(st); if (!p.hit) { /* (nothing on that side: is there something behind?) */ p.face *= -1; this.punch(st); if (!p.hit) p.face *= -1; } }
    if (p.mode === 'zip') { p.zip -= dt; const u = 1 - Math.max(0, p.zip) / 0.7; p.x += (b.x - p.x) * Math.min(1, dt * 9); p.y += (this.top(b) - 40 * Math.sin(u * 3.14) - p.y) * Math.min(1, dt * 9); if (p.zip <= 0 && b.out <= 0) this.mount(st); return; }
    if (p.mode === 'box') { p.x = b.x; p.y = this.top(b); p.vx = b.vx; p.vy = 0; p.airT = 0; if (s[0]) p.face = Math.sign(s[0]); if (hop && b.out <= 0 && b.pin <= 0) { p.mode = 'free'; p.vy = -470; p.vx = b.vx * 0.6 + s[0] * 120; p.ground = false; Sfx.play('jbHop', 1.3); } return; }
    if (p.mode !== 'free') return;
    // free: run, jump, fly
    p.airT = p.ground ? 0 : p.airT + dt; const max = p.ground ? 215 : 270, acc = p.ground ? 1500 : 980, go = s[0] * max; if (s[0] || p.ground) p.vx += clamp(go - p.vx, -acc * dt, acc * dt); else p.vx *= Math.exp(-dt * 0.7); if (s[0]) p.face = Math.sign(s[0]); const pit = this.pit(st, p.x); p.early = hop ? 0.12 : Math.max(0, (p.early || 0) - dt); if (p.early > 0 && (p.ground || p.vy >= 0 && p.airT < 0.12)) { p.early = 0; p.airT = 0.12; p.vy = pit && p.y > this.Y - 100 ? -740 : -520; p.ground = false; Sfx.play('jbHop', 1.3); } p.pit = pit ? (p.pit || 0) + dt * (p.ground && p.y > this.Y - 60 ? 1 : 0.5) : 0; if (p.pit > 7) { p.pit = 0; this.zipBack(st); return; }
    // coming down close to the box, the spring pulls a little
    const tx = b.x - p.x, ty = this.top(b); if (!p.ground && p.vy > 0 && b.out <= 0 && Math.abs(tx) < 100 && p.y < ty + 4 && !s[0]) p.x += clamp(tx, -1, 1) * Math.min(Math.abs(tx), 150 * dt);
    p.vy += this.G * dt * (p.vy > 0 ? 1.08 : 1); p.vy = Math.min(p.vy, 900); const x0 = p.x, y0 = p.y; p.x += p.vx * dt; p.y += p.vy * dt; p.x = clamp(p.x, Math.max(40, b.x - 900), b.x + 900);
    // walls: blocks, the book, dominoes still standing, the dictionary
    const wall = (x, w, ty2, by) => { if (p.y > ty2 + 8 && p.y - 26 < by && Math.abs(p.x - x) < w / 2 + 11) { if (y0 <= ty2 + 8 && p.vy >= 0) { p.y = ty2; return true; } p.x = x + Math.sign(x0 - x || -1) * (w / 2 + 11); p.vx = 0; } else if (p.vy >= 0 && y0 <= ty2 + 1 && p.y >= ty2 && Math.abs(p.x - x) < w / 2 + 8) { p.y = ty2; return true; } return false; };
    let on = null; for (const o of st.blocks) if (o.on && wall(o.x, 74, o.y - 74, o.y)) on = 'block'; if (st.book.st === 'up' && wall(K.book, 50, this.Y - 330, this.Y)) on = 'book'; if (st.dict.st === 'up' && wall(K.dict, 70, this.Y - 430, this.Y)) on = 'dict'; for (const d of st.dom) if (d.st === 'up' && wall(d.x, 32, this.Y - 150, this.Y)) on = 'dom';
    if (!on && p.vy >= 0) for (const o of st.plats) if (p.x > o.x0 - 9 && p.x < o.x1 + 9 && y0 <= o.y + 2 && p.y >= o.y) { p.y = o.y; on = o.kind; if (o.kind === 'bar') { if (!p.ground) { p.vy = 0; Sfx.play('jbXylo', [1, 1.122, 1.26, 1.498, 1.682, 2][o.i]); o.hit = 1; } } break; }
    if (!on && p.vy >= 0 && b.out <= 0 && st.kite.st !== 'fly' && Math.abs(p.x - b.x) < this.HALF + 12 && y0 <= ty + 16 && p.y >= ty && (p.airT > 0.12)) { this.mount(st, p.vy); return; }
    if (!on && p.vy >= 0) { const y = this.roadY(st, p.x); if (y !== null && y0 <= y + 14 && p.y >= y) { p.y = y; on = 'road'; } }
    if (on) { if (!p.ground) { if (p.vy > 420) FX.dust(p.x, p.y, 0, 4); Sfx.play('jbStep'); } p.ground = true; p.vy = 0; } else p.ground = false;
    const base = p.x > K.desk ? this.Y - 200 : this.Y; if (p.y > base + 190) { st.oops++; Sfx.play('jbFlop'); this.zipBack(st); }
  },
  // dominoes that stand between Pip and the box: a wall (from there a hop is a big one)
  pit(st, x) { return st.dom.some(d => d.st === 'up' && d.x < x && d.x > st.box.x); },
  zipBack(st) { const p = st.pip; p.mode = 'zip'; p.zip = 0.7; p.vx = p.vy = 0; p.has = p.has && (p.has.st = p.has.k === 1 ? 'fly' : 'on', null); Sfx.play('jbZip'); },
  mount(st, v = 0) { const p = st.pip, b = st.box; p.mode = 'box'; p.ground = true; p.landT = 0; b.sq = Math.min(1.3, 0.4 + v / 700); p.x = b.x; p.y = this.top(b); if (v > 100) Sfx.play('jbBoing', 1.2); if (v > 500) FX.dust(b.x, b.y, 0, 5); },
  // the glove: does it reach something?
  punch(st) {
    const p = st.pip, K = this.K, f = p.face, near = (x, y, rx, ry) => (x - p.x) * f > -34 && (x - p.x) * f < rx && Math.abs(y - (p.y - 16)) < ry, bang = (x, y, w) => { p.hit = true; FX.hit(x, y, { word: w }); hitStop(0.05); Cam.kick(f * 6, 0); rumble(0, 0.4, 0.4, 110); if (p.mode === 'free' && !p.ground) { p.vx = -f * 90; p.vy = Math.min(p.vy, -190); } };
    for (const o of st.blocks) if (o.on && near(o.x - f * 30, o.y - 37, 100, 70)) { const top = st.blocks.filter(q => q.on && q.x === o.x).pop(); top.on = false; top.vx = f * 330; top.vy = -420; top.va = 7; top.a = 0; bang(o.x - f * 30, p.y - 16, ['BAM!', 'POW!', 'WHACK!'][top.i]); Sfx.play('jbBlock', 1 + top.i * 0.15); st.fx.push({ k: 'block', x: top.x, y: top.y - 37, vx: f * 340, vy: -430, a: 0, va: 6 * f, col: top.col, ch: top.ch, t: 0 }); if (!st.blocks.some(q => q.on && q.x === o.x)) FX.dust(o.x, this.roadY(st, o.x) || p.y, 0, 9); return; }
    if (st.book.st === 'up' && near(K.book - 20, clamp(p.y, this.Y - 330, this.Y), 96, 400)) { if (p.y < this.Y - 165) { st.book.st = 'fall'; st.book.va = 0.7; bang(K.book - 20, p.y - 16, 'TIMBER!'); Sfx.play('jbBlock', 0.7); } else if (p.mode === 'free' && p.vy < -80 && p.punch > 0.1) return; /* (still on the way up: the glove may yet get high enough) */ else { p.hit = true; st.book.wob = 1; Sfx.play('jbThud'); this.say(st, 'Higher!', K.book, this.Y - 350, '#f4ecd8', 18); } return; }
    if (st.marble.st === 'wait' && near(st.marble.x, st.marble.y, 100, 70)) { st.marble.st = 'roll'; st.marble.v = 160; bang(st.marble.x - 20, st.marble.y, 'POCK!'); Sfx.play('jbXylo', 2.2); return; }
    if (st.drop.st === 'hang' && near(K.dom0 + K.miss * K.step, st.drop.y + 40, 110, 110)) { st.drop.st = 'fall'; bang(K.dom0 + K.miss * K.step - 20, st.drop.y + 20, 'SNAP!'); return; }
    if (st.wool.st === 'hang' && near(K.wool, st.wool.y, 110, 95)) { st.wool.st = 'fall'; if (st.wool.y > this.Y - 500) st.wool.vy = -420; bang(K.wool - 30, st.wool.y, 'BOP!'); return; }
    const w = st.cat.paw; if (w && w.st === 'down' && near(w.x, w.y, 110, 80)) { bang(w.x, w.y - 10, 'OW!'); st.cat.ow = 2.6; st.cat.paw = null; st.cat.next = 2.8; Sfx.play('jbMeow', 1.4); this.star(st, w.x, w.y - 40); return; }
    for (const o of st.pencils) if (near(o.x, o.y - 14, 90, 60)) { p.hit = true; o.dead = 1; FX.hit(o.x, o.y - 14, { word: 'CLACK!' }); st.fx.push({ k: o.ball ? 'ball' : 'pencil', x: o.x, y: o.y, vx: o.ball ? -420 : 260, vy: o.ball ? -520 : -380, a: 0, va: 8, col: o.col, t: 0 }); if (o.ball) { st.cat.ow = Math.max(st.cat.ow, 1.4); st.cat.next = Math.max(st.cat.next, 1.8); st.cat.paw = null; } Sfx.play('jbBlock', 1.6); return; }
  },
};

MODES.jackbox = {
  softOf(q, u) { TOY.puffOf(q, u); },
  // how close the picture is, for each part
  frame(st) { const f = st.phase !== 'go' ? [0.88, 0.62, 0] : st.kite.st === 'fly' ? [0.92, 0.5, 200] : [[1.14, 0.6, 120], [1.08, 0.6, 130], [1.1, 0.62, 120], [0.98, 0.66, 170], [1, 0.64, 60]][st.part]; Cam.cfg.zoom += (f[0] - Cam.cfg.zoom) * 0.012; Cam.cfg.y += (f[1] - Cam.cfg.y) * 0.012; Cam.cfg.look = f[2]; },
  setup(st) { Object.assign(st, JACK.fresh()); JACK.mount(st); st.starN = st.stars.length; this.pose(st); },
  pose(st) { const p = st.pip, b = st.box, r = st.rk, [P, B] = G.players; const on = r.st !== 'wait'; P.x = (on ? r.x : p.x) - PW / 2; P.y = (on ? r.y - 90 : p.y) - PH; B.x = (on ? r.x : b.x) - PW / 2; B.y = (on ? r.y : b.y) - PH - (on ? 0 : 20); P.vx = B.vx = on ? 0 : b.vx * 0.6; P.vy = B.vy = 0; P.grounded = B.grounded = p.mode !== 'free' || p.ground; B.grounded = true; P.face = p.face; B.face = 1; },
  idle(dt) { const st = G.mst; st.t += dt; this.pose(st); },
  step(dt) {
    const st = G.mst, J = JACK, K = J.K, Y = J.Y, D = Y - 200, b = st.box, p = st.pip; st.t += dt;
    if (st.phase === 'go') { J.boxStep(st, dt); J.pipStep(st, dt); } this.world(st, dt); if (st.phase === 'go' && st.kite.st === 'fly') this.kite(st, dt); if (st.phase !== 'go') this.rocket(st, dt);
    for (const s of st.stars) if (!s.got) { const px = p.mode === 'rocket' ? st.rk.x : p.x, py = p.mode === 'rocket' ? st.rk.y - 120 : p.y - 16; if (Math.hypot(s.x - px, s.y - py) < s.r + (p.mode === 'rocket' ? 42 : 14) || (st.phase === 'go' && b.out <= 0 && Math.abs(s.x - b.x) < 62 && Math.abs(s.y - b.y + 40) < 62)) { s.got = 0.001; J.star(st, s.x, s.y); } } else s.got += dt;
    const part = b.x < 2600 ? 0 : b.x < K.desk - 60 ? 1 : b.x < K.sill - 60 ? 2 : st.wool.st !== 'done' ? 3 : 4; if (part > st.part || !st.said) { st.said = 1; st.part = part; HUD.chapter(['The Toy Shelf', 'Domino Run', 'The Desk', 'Who Woke the Cat?', 'Lift-off'][part]); if (part === 3) { Sfx.play('jbClick'); st.off = 1; } } this.frame(st);
    st.dk += ((st.part >= 3 ? (st.rk.st === 'land' ? 0.45 : 0.7) : 0) - st.dk) * Math.min(1, dt * (st.part >= 3 ? 5 : 1)); this.pose(st);
  },
  world(st, dt) {
    const J = JACK, K = J.K, Y = J.Y, D = Y - 200, b = st.box, p = st.pip;
    for (const q of st.rulers) J.ruler(st, q, dt); for (const o of st.plats) if (o.hit) o.hit = Math.max(0, o.hit - dt * 3);
    for (let i = st.fx.length - 1; i >= 0; i--) { const o = st.fx[i]; o.t += dt; o.vy += 1500 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.va * dt; if (o.t > 2.4) st.fx.splice(i, 1); }
    // the book tips over the gap
    const k = st.book; k.wob = Math.max(0, k.wob - dt * 2.5); if (k.st === 'fall') { k.va += Math.sin(Math.max(0.12, k.a)) * 9 * dt; k.a += k.va * dt; if (k.a >= 1.5708) { k.a = 1.5708; k.st = 'down'; st.road.push({ x0: K.book - 30, x1: K.book + 22, y0: Y, y1: Y - 46, kind: 'none' }, { x0: K.book + 22, x1: K.gap1[1] + 14, y0: Y - 46, y1: Y - 46, kind: 'none' }, { x0: K.gap1[1] + 14, x1: K.gap1[1] + 60, y0: Y - 46, y1: Y, kind: 'none' }); fxShake(0.22); Cam.kick(0, 12); Sfx.play('jbSlam'); for (let i = 0; i < 8; i++) FX.dust(K.book + 40 + i * 44, Y - 10, 0, 3); } }
    // the marble, the dominoes, the missing one, the robot, the dictionary
    const m = st.marble, w = st.wave; if (m.st === 'roll') { m.v = Math.min(420, m.v + 210 * dt); m.x += m.v * dt; m.a += m.v * dt / m.r; const u = clamp((m.x - 2960) / 170, 0, 1); m.y = Y - 296 + (m.x > 2960 ? 150 * u * u : 0); if (m.x > K.dom0 - 40) { m.st = 'done'; w.i = 0; w.t = 0; st.dom[0].st = 'fall'; Sfx.play('jbXylo', 1.8); FX.hit(m.x + 10, m.y, { word: 'TOK!' }); } } else if (m.st === 'done' && m.y < Y - 24) { m.vy = (m.vy || 0) + 1500 * dt; m.y = Math.min(Y - 24, m.y + m.vy * dt); m.x -= 40 * dt; }
    if (w.i >= 0 && w.i < K.nDom) { const n = w.i + 1, d = st.dom[n]; w.stop = false; if (n < K.nDom) { if (d.st === 'no') { w.stop = true; if (n === K.robot && st.robot.st === 'gone') { w.i = K.robot + 1; w.t = 0; w.stop = false; const e = st.dom[w.i + 1]; e.st = 'fall'; w.i++; } } else if (d.st === 'up') { w.t += dt; if (w.t > 0.33) { w.t = 0; d.st = 'fall'; w.i = n; Sfx.play('jbTock', 1 + (n % 5) * 0.09); } } } else { w.t += dt; if (w.t > 0.4 && st.dict.st === 'up') { st.dict.st = 'fall'; st.dict.va = 0.3; w.i = K.nDom; J.say(st, 'TIMBER!', K.dict, Y - 460, '#e6b84a', 30); Sfx.play('jbCreak'); } } }
    for (const d of st.dom) if (d.st === 'fall' && d.a < 1) { d.va = (d.va || 0.6) + 9 * dt * (0.3 + d.a); d.a = Math.min(1, d.a + d.va * dt); if (d.a >= 1) { d.st = 'down'; FX.dust(d.x + 60, Y, 0, 2); if (Math.abs(p.x - d.x - 70) < 70 && p.ground && p.y > Y - 40) { p.vy = -300; p.ground = false; } } }
    const r = st.drop; if (r.st === 'fall') { r.vy += 1500 * dt; r.y += r.vy * dt; if (r.y > Y - 150) { r.y = Y - 150; r.st = 'done'; const d = st.dom[K.miss]; d.st = 'up'; Sfx.play('jbThud'); FX.dust(d.x, Y, 0, 6); Cam.kick(0, 5); } }
    const o = st.robot; if (o.st === 'go') { o.t += dt; if (o.t > 0.5) o.x += 120 * dt; if ((o.t % 0.4) < dt) Sfx.play('jbStep', 0.6); if (o.x > K.dom0 + (K.robot + 2) * K.step - 46) { o.st = 'gone'; FX.hit(o.x + 40, Y - 90, { word: 'BONK!' }); Sfx.play('jbBlock', 0.8); } } else if (o.st === 'gone') { o.t += dt; }
    const e = st.dict; if (e.st === 'fall') { e.va += Math.sin(Math.max(0.1, e.a)) * 6.4 * dt; e.a += e.va * dt; const lim = 1.5708 - 0.45; if (e.a >= lim) { e.a = lim; e.st = 'down'; st.road.push({ x0: K.dict - 34, x1: K.desk + 10, y0: Y, y1: D, kind: 'none' }); fxShake(0.3); Cam.kick(0, 14); Sfx.play('jbSlam', 0.7); for (let i = 0; i < 9; i++) FX.dust(K.dict + i * 44, Y - i * 22, 0, 3); } }
    // pencils roll off the desk, right to left
    if (b.x > K.desk + 40 && b.x < K.cliff - 180 && st.kite.st === 'wait') { st.pt = (st.pt || 0.6) - dt; if (st.pt <= 0) { st.pt = 2.5; st.pencils.push({ x: K.cliff - 30, y: D, v: -165, a: 0, col: TOY.COL[Math.floor(st.t) % 8] }); } } for (let i = st.pencils.length - 1; i >= 0; i--) { const q = st.pencils[i]; q.x += q.v * dt; q.a -= q.v * dt / 14; if (!q.dead && b.out <= 0 && Math.abs(q.x - b.x) < 52 && b.y > D - 24 && q.v < 0) { b.vx = -230; b.x -= 10; q.dead = 1; st.fx.push({ k: q.ball ? 'ball' : 'pencil', x: q.x, y: q.y, vx: 190, vy: -430, a: 0, va: 7, col: q.col, t: 0 }); Sfx.play('jbBonk'); FX.word('CLONK!', b.x, b.y - 130, '#f4ecd8', 20); Cam.kick(-5, 0); } else if (p.mode === 'free' && p.ground && Math.abs(q.x - p.x) < 24 && p.y > D - 10 && !q.dead) { p.vy = -360; p.ground = false; Sfx.play('jbHop'); } if (J.roadY(st, q.x) === null && !(q.ball && q.y <= D)) { q.y += 500 * dt; } else if (q.ball) q.hop = (q.hop || 0) + dt; if (q.dead || q.y > D + 400 || q.x < b.x - 900 || q.x > b.x + 1200) st.pencils.splice(i, 1); }
    // on the last stretch the cat's marbles come bouncing back along the shelf: hop them, or punch them home
    if (b.x > K.ball && b.x < K.wool - 700 && st.cat.st === 'hunt') { st.bt = (st.bt === undefined ? 0.4 : st.bt) - dt; if (st.bt <= 0) { st.bt = 2.3; st.pencils.push({ ball: 1, x: b.x + 760, y: D, v: -270, a: 0, col: TOY.COL[Math.floor(st.t * 3) % 8] }); Sfx.play('jbXylo', 0.7); } }
    // the kite waits for Pip's hands; when the box is close too, off they go
    const t = st.kite; t.t += dt; if (t.st === 'wait') { t.y = D - 330 + Math.sin(t.t * 1.6) * 14; if (p.mode === 'free' && Math.hypot(p.x - t.x, p.y - 30 - t.y - 40) < 58) { p.mode = 'kite'; p.ground = false; t.st = 'hold'; t.t = 0; Sfx.play('jbGrab'); J.say(st, 'GOTCHA!', p.x, p.y - 80, '#f4ecd8', 22); } } else if (t.st === 'hold') { p.x = t.x; p.y = t.y + 84; if (Math.abs(b.x - t.x) < 130 && t.t > 0.5) { t.st = 'fly'; t.t = 0; t.vy = -60; t.sw = clamp((b.x - t.x) / 200, -0.5, 0.5); t.vsw = 0; b.ground = false; Sfx.play('jbWhoosh'); J.say(st, 'UP WE GO!', t.x, t.y - 90, '#e6b84a', 28); Cam.punch(0.04); } }
    for (const q of st.planets) { if (q.len) { const a = Math.sin(st.t * 1.5 * q.w + q.x) * 175 / q.len; q.px = q.x + Math.sin(a) * q.len; q.py = q.y - q.len + Math.cos(a) * q.len; } else { q.px = q.x + Math.sin(st.t * 0.9 + q.y) * q.dx; q.py = q.y; } q.bump = Math.max(0, (q.bump || 0) - dt * 2); }
    this.cat(st, dt);
    // batteries. One that nobody gets hold of rolls off its board in the end, down to where it can be fetched on foot
    { const g = J.slow(st, dt), q = g.k === 'battery' && st.bat.find(o => o.st === 'on' && Math.abs(o.x - g.x) < 9); if (q && st.part === 4) { q.long = (q.long || 0) + dt; if (q.long > 14 && !q.off) { q.off = Math.sign(K.pad - q.x) || 1; q.vy = 0; Sfx.play('jbCreak'); } } } for (const q of st.bat) if (q.off && q.st === 'on') this.roll(st, q, dt);
    for (const q of st.bat) { if (q.st === 'fly') { /* (the balloon loses air: whoever cannot get up there only has to wait) */ if (st.part === 4 && b.x > K.pad - 700) q.low = Math.min(1, (q.low || 0) + dt / 45); if (q.low >= 1) { q.wait = (q.wait || 0) + dt; if (q.wait > 12) q.sh = clamp((q.sh || 0) + clamp((p.x - q.x) / 60, -1, 1) * 80 * dt, -260, 780); } /* (and later the draught carries it over to Pip) */ q.x = K.pad - 230 + (q.sh || 0) + Math.sin(st.t * 0.7) * 70 * (1 - (q.low || 0) * 0.8); q.y = D - 380 + 232 * (q.low || 0) ** 2 + Math.sin(st.t * 1.1) * 26 * (1 - (q.low || 0) * 0.7); } if ((q.st === 'on' || q.st === 'fly') && !p.has && st.part === 4 && (p.mode === 'free' || p.mode === 'box') && (Math.hypot(q.x - p.x, q.y - p.y + 16) < 62 + Math.min(56, 4 * Math.max(0, (q.wait || 0) - 8)) || q.low && q.long > 24 && Math.hypot(q.x - p.x, q.y - p.y + 16) < 110 || q.off && q.low && p.mode === 'box' && Math.abs(q.x - b.x) < 80)) { q.st = 'held'; p.has = q; Sfx.play('jbGrab'); J.say(st, 'BATTERY!', q.x, q.y - 40, '#b4d48c', 22); if (q.k === 1) q.pop = 0.001; } if (q.pop) q.pop += dt; }
    p.hasT = p.has ? (p.hasT || 0) + dt : 0; if (p.has && Math.abs(p.x - K.pad) < 150 + 16 * Math.max(0, p.hasT - 12) && st.phase === 'go') { // (whoever keeps jumping past the pad need not hit it so exactly)
      const q = p.has; p.has = null; this.load(st, q); }
    if (st.phase === 'go' && st.rk.n >= 3 && Math.abs(b.x - K.pad) < 175 && Math.abs(p.x - K.pad) < 200 && p.y > D - 170) { st.phase = 'count'; st.rk.t = 0; p.mode = 'rocket'; Sfx.play('jbCharge', 1.8); }
  },
  // a battery that is on its way to the floor: along its board, over the edge, down; there the box can push it to the pad
  roll(st, q, dt) {
    const K = JACK.K, D = JACK.Y - 200, b = st.box, o = !q.fell && st.plats.find(w => q.x > w.x0 - 14 && q.x < w.x1 + 14 && Math.abs(w.y - q.y) < 60); q.a = (q.a || 0) + (q.off * 1.57 - (q.a || 0)) * Math.min(1, dt * 7);
    if (o) { q.x += q.off * 80 * dt; q.y = o.y - 13 - 17 * Math.max(0, 1 - Math.abs(q.a) / 1.57); return; }
    if (!q.low) { q.fell = 1; q.vy += 1500 * dt; q.y += q.vy * dt; q.x += q.off * 70 * dt; if (q.y > D - 13) { q.y = D - 13; if (q.vy > 200) { Sfx.play('jbBlock', 1.4); FX.dust(q.x, D, 0, 3); } q.vy *= -0.3; if (Math.abs(q.vy) < 60) { q.vy = 0; q.low = 1; } } return; }
    const side = Math.sign(K.pad - q.x), d = (q.x - b.x) * side; if (b.ground && b.out <= 0 && b.vx * side > 5 && d > 36 && d < 76) { q.x = b.x + side * 76; if (Math.abs(q.x - K.pad) < 150 && st.phase === 'go') this.load(st, q); }
  },
  load(st, q) {
    const K = JACK.K, D = JACK.Y - 200; q.st = 'in'; st.rk.n++; Sfx.play('jbCharge', 1 + st.rk.n * 0.2); FX.ring(K.pad, D - 90, 90, '#b4d48c', 7, 0.4); FX.sparks(K.pad, D - 90, 14, '#b4d48c'); JACK.say(st, st.rk.n + ' / 3', K.pad - 170, D - 250, '#b4d48c', 30); Cam.punch(0.03);
  },
  // the flight: Pip leans the kite up and down, Bo swings on the string and bops paper planes with the spring
  kite(st, dt) {
    const J = JACK, K = J.K, D = J.Y - 200, t = st.kite, p = st.pip, b = st.box, sp = J.stick(G.players[0]), sb = J.stick(G.players[1]); t.t += dt; t.hurt = Math.max(0, t.hurt - dt); const want = sp[1] * 190 + Math.sin(t.t * 1.3) * 16; t.vy += clamp(want - t.vy, -520 * dt, 520 * dt); t.y = clamp(t.y + t.vy * dt, D - 760, D - 250); if (t.t < 1) t.y -= 90 * dt; t.x += (t.hurt > 0 ? 70 : 142) * dt * Math.min(1, t.t * 1.4); t.a = clamp(t.vy * 0.0022, -0.4, 0.4) + 0.24 + Math.sin(t.t * 2) * 0.04 + (t.hurt > 0 ? Math.sin(t.hurt * 22) * 0.4 : 0);
    t.vsw += (-5.2 * Math.sin(t.sw) + sb[0] * 4.6 - t.vsw * 0.55 - 0.25) * dt; t.sw = clamp(t.sw + t.vsw * dt, -1.05, 1.05); p.x = t.x; p.y = t.y + 84; p.face = 1; b.x = t.x + Math.sin(t.sw) * t.len; b.y = p.y + 34 + Math.cos(t.sw) * t.len; b.tilt = -t.sw * 0.6; b.vx = 100; b.ground = false; b.wheel += dt * 3;
    st.nextPl = (st.nextPl || 2.6) - dt; if (st.nextPl <= 0 && t.x < K.sill - 500) { st.nextPl = 3.1; st.planes.push({ x: t.x + 700, y: b.y - 90 + Math.sin(st.t) * 40, v: -190, vy: 0, a: 0 }); } for (let i = st.planes.length - 1; i >= 0; i--) { const o = st.planes[i]; o.x += o.v * dt; o.y += (o.vy = o.hit ? o.vy + 700 * dt : Math.sin(st.t * 2 + i) * 18) * dt; o.a += o.hit ? dt * 9 : 0; if (!o.hit && Math.hypot(o.x - b.x, o.y - b.y + 40) < 58) { o.hit = 1; o.v = 60; o.vy = -200; t.vsw -= 1.5; Sfx.play('jbBonk'); FX.word('Paper cut!', b.x, b.y - 120, '#f4ecd8', 18); } if (o.x < t.x - 800 || o.y > D + 500) st.planes.splice(i, 1); }
    for (const q of st.planets) for (const [x, y, r] of [[t.x, t.y, 44], [b.x, b.y - 40, 44]]) if (!q.bump && Math.hypot(q.px - x, q.py - y) < q.r + r && t.hurt <= 0) { q.bump = 1; t.hurt = 0.9; t.vy = y > q.py ? 170 : -170; t.vsw += x < q.px ? -2 : 2; FX.hit((q.px + x) / 2, (q.py + y) / 2, { word: 'BOINK!' }); Sfx.play('jbBonk', 1.3); fxShake(0.1); rumble(0, 0.4, 0.3, 160); rumble(1, 0.4, 0.3, 160); }
    if (t.x > K.sill + 130) { t.st = 'gone'; t.t = 0; b.x = Math.max(b.x, K.sill + 70); b.vy = 60; b.vx = 100; b.y = Math.min(b.y, D - 20); b.safe = K.sill + 120; p.mode = 'free'; p.ground = false; p.vy = 0; p.vx = 60; p.airT = 0; Sfx.play('jbWhoosh', 0.8); }
  },
  // the cat: eyes in the dark, then a chase along the shelf
  cat(st, dt) {
    const J = JACK, K = J.K, D = J.Y - 200, c = st.cat, b = st.box, p = st.pip, w = c.paw; Cam.lead = c.st === 'hunt' && b.x - c.x < 560 ? { x: c.x + 20, y: D - 170 } : null; c.t += dt; c.ow = Math.max(0, c.ow - dt); c.open = Math.max(0, c.open - dt * 1.4);
    if (c.st === 'sleep') { c.x = K.sill - 210; if (b.x > K.cat && st.kite.st === 'gone') { c.st = 'wake'; c.t = 0; c.open = 1; Sfx.play('jbMeow', 0.7); fxShake(0.16); Cam.show(K.sill - 330, D - 480, 1020, 574, 1.5); J.say(st, 'MRRROWW!', c.x + 60, D - 330, '#f4ecd8', 34); } return; }
    if (c.st === 'wake') { if (c.t > 1.3) { c.st = 'hunt'; c.t = 0; c.next = 1.6; } return; }
    if (c.st === 'play') { c.fun += dt; c.x += (K.wool - 250 - c.x) * dt; return; }
    // it keeps up, never quite catching whoever keeps going
    const far = b.x - c.x, v = c.ow > 0 ? 20 : far > 640 ? 290 : far > 420 ? 205 : 120; c.x = Math.min(c.x + v * dt, b.x - 210);
    if (!w && c.ow <= 0 && st.wool.st === 'hang') { c.next -= dt; if (c.next <= 0 && b.out <= 0 && b.pin <= 0) { const x = Math.min(b.x + b.vx * 0.75, J.stop(st) + 30); c.paw = { st: 'up', t: 0, x, y: D - 250 }; Sfx.play('jbHiss'); } }
    if (w) { w.t += dt; if (w.st === 'up') { if (w.t < 0.5) w.x += (b.x + b.vx * 0.5 - w.x) * Math.min(1, dt * 3); w.y = D - 250 - 30 * Math.sin(Math.min(1, w.t / 0.95) * 3.14); if (w.t > 0.95) { w.st = 'slam'; w.t = 0; } } else if (w.st === 'slam') { w.y = Math.min(D - 22, w.y + 1700 * dt); if (w.y >= D - 22) { w.st = 'down'; w.t = 0; Sfx.play('jbSlam', 1.2); fxShake(0.16); Cam.kick(0, 9); FX.dust(w.x, D, 0, 8); if (b.pin <= 0 && b.out <= 0 && b.ground && Math.abs(w.x - b.x) < 66) { b.pin = 1.1; w.got = 1; st.oops++; FX.word('SQUISH!', b.x, D - 150, '#f4ecd8', 26); Sfx.play('jbSquish'); c.open = 0.7; rumble(1, 0.6, 0.6, 300); } if (p.mode === 'free' && Math.abs(w.x - p.x) < 60 && p.y > D - 50) { p.vy = -520; p.vx = 120; p.ground = false; p.dizzy = 0.8; } } } else if (w.st === 'down') { if (w.t > (w.got ? 1.1 : 0.75)) { w.st = 'back'; w.t = 0; if (w.got) { c.got = (c.got || 0) + 1; b.x += 30; Sfx.play('jbBoing'); } } } else if (w.t > 0.4) { c.paw = null; c.next = 2.1 + 0.5 * Math.min(4, c.got || 0); } }
    // the ball of wool
    const y = st.wool; if (y.st === 'hang' && b.x > K.wool - 400) { /* (the yarn runs off the needles bit by bit: after a while the ball hangs low enough for a hop) */ y.low = (y.low || 0) + dt; const u = clamp((y.low - 7) / 13, 0, 1); y.y = D - 330 + 120 * u * u * (3 - 2 * u); if (y.low > 26) { y.st = 'fall'; y.vy = -420; Sfx.play('jbCreak'); } /* (and in the end it comes off by itself) */ } if (y.st === 'fall') { y.vy += 1400 * dt; y.y += y.vy * dt; y.x = (y.x === undefined ? K.wool : y.x) + (c.x + 40 - (y.x || K.wool)) * Math.min(1, dt * 4); if (y.y > D - 400 && y.vy > 0 && y.y > D - 250) { y.st = 'roll'; c.st = 'play'; c.paw = null; c.fun = 0; c.t = 0; b.pin = 0; Sfx.play('jbThud'); Sfx.play('jbPurr'); FX.hit(c.x + 40, D - 280, { word: 'BONK!' }); fxShake(0.16); hitStop(0.08); for (let i = 0; i < 14; i++) confetti(c.x + 40, D - 300); J.say(st, 'Purrrr!', c.x + 90, D - 420, '#e6b8b0', 30); } }
    if (y.st === 'roll') { y.st = 'done'; }
  },
  rocket(st, dt) {
    const J = JACK, K = J.K, D = J.Y - 200, r = st.rk, p = st.pip, b = st.box; r.t += dt; r.hurt = Math.max(0, r.hurt - dt);
    if (st.phase === 'count') { const n = Math.floor(r.t / 0.6); if (n !== r.n0) { r.n0 = n; if (n < 3) { J.say(st, String(3 - n), K.pad + 170, D - 250, '#e6b84a', 48); Sfx.play('jbTock', 0.8 + n * 0.2); } } b.x += (K.pad - 100 - b.x) * dt * 4; r.st = 'count'; if (r.t > 1.8) { st.phase = 'fly'; r.st = 'fly'; r.t = 0; r.v = 60; Sfx.play('jbLift'); fxShake(0.3); J.say(st, 'LIFT-OFF!', K.pad, D - 330, '#f4ecd8', 40); } return; }
    if (st.phase === 'fly') {
      const s = J.stick(G.players[0]), q = G.players[1]; if (TOY.pressed(q)) { r.v = Math.min(330, r.v + 52); r.puff = 1; Sfx.play('jbPump', 0.8 + r.v / 400); FX.smoke(r.x, r.y + 20, 2); } r.puff = Math.max(0, (r.puff || 0) - dt * 4); r.v = Math.max(110, r.v - dt * 62); if (r.t < 1) r.v = Math.max(r.v, 150 * r.t); r.vx += (s[0] * 270 - r.vx) * Math.min(1, dt * 3.4); if (r.hurt > 0) r.vx *= 0.97; r.x = clamp(r.x + r.vx * dt, K.pad - 420, K.pad + 400); r.y -= r.v * dt * (r.hurt > 0 ? 0.3 : 1); r.a += (r.vx * 0.0011 + (r.hurt > 0 ? Math.sin(r.hurt * 20) * 0.3 : 0) - r.a) * Math.min(1, dt * 6); r.sm = (r.sm || 0) - dt; if (r.sm < 0) { r.sm = 0.05; FX.smoke(r.x - Math.sin(r.a) * 20, r.y + 14, 1, 'rgba(230,230,250,0.6)', 12); }
      for (const o of st.planets) if (!o.len && !o.bump && r.hurt <= 0 && Math.hypot(o.px - r.x, o.py - r.y + 120) < o.r + 62) { o.bump = 1; r.hurt = 0.8; r.vx = r.x < o.px ? -330 : 330; FX.hit(o.px, o.py, { word: 'BOINK!' }); Sfx.play('jbBonk', 0.8); fxShake(0.12); rumble(0, 0.5, 0.4, 200); rumble(1, 0.5, 0.4, 200); }
      if (r.y < 640) { st.phase = 'land'; r.st = 'land'; r.t = 0; r.x0 = r.x; r.y0 = r.y; r.a0 = r.a; } return;
    }
    if (st.phase === 'land') { const u = clamp(r.t / 1.3, 0, 1), e = u * u * (3 - 2 * u); r.x = r.x0 + (K.pad - 130 - r.x0) * e; r.y = r.y0 + (576 - r.y0) * e - Math.sin(u * 3.14) * 130; r.a = r.a0 * (1 - u); if (u >= 1 && !r.down) { r.down = 1; Sfx.play('jbLand'); FX.dust(r.x, 560, 0, 12); Cam.kick(0, 8); } if (r.t > 1.7) { st.phase = 'hug'; r.t = 0; Sfx.play('jbTune'); } return; }
    if (st.phase === 'hug') { st.teddy.t += dt; if (Math.random() < dt * 14) confetti(K.pad + (Math.random() - 0.5) * 500, 300); if (r.t > 2.6 && !st.won) { st.won = 1; levelClear(); } }
  },
  medals: { bronze: 'Find the lost teddy', goals: [{ key: 'time', gold: 200, silver: 330 }, { key: 'stars', gold: 0.5, silver: 0.25, more: true, pct: true, word: 'the stars' }] },
  medalValues() { const st = G.mst; return { time: G.time, stars: st.got / st.starN }; },
  stats() { const st = G.mst; return `${Math.min(st.got, st.starN)} of ${st.starN} stars, ${st.sup} super ${st.sup === 1 ? 'pop' : 'pops'}`; },
  // what comes later (js/painters.js): pencils, marbles and blocks that fly off, the hung planets, the cat awake, the rocket's flight
  pictures() {
    const K = JACK.K, D = JACK.Y - 200, cat = (k, o) => [K.cat - 300, D - 100, 0.5, st => { Object.assign(st.cat, { st: k, t: 1, x: K.cat - 300 }, o); st.off = 1; st.dk = 1; }];
    TOY.later(this, [
      [3000, JACK.Y - 200, 0.5, st => { TOY.COL.forEach((col, i) => { st.pencils.push({ col, x: 2700 + i * 60, y: JACK.Y, a: 0 }, { ball: 1, col, x: 2700 + i * 60, y: JACK.Y, a: 0 }); st.fx.push({ k: 'pencil', col, x: 2700 + i * 60, y: JACK.Y - 200, a: 0, t: 0 }); }); st.planes.push({ x: 3000, y: JACK.Y - 300, a: 0 }); st.wool = Object.assign(st.wool, { x: 3000 }); st.kite.st = 'fly'; }],
      [7440, D - 300, 0.4, st => { st.planets.forEach(q => { q.px = q.x; q.py = q.y; }); }], [K.pad, D - 1400, 0.3, st => { st.planets.forEach(q => { q.px = q.x; q.py = q.y; }); }],
      cat('hunt', { paw: { st: 'up', x: K.cat + 100, y: D, t: 0.4 } }), cat('hunt', { ow: 1 }), cat('play'), cat('sleep'),
      [K.pad, D - 200, 0.5, st => { st.rk.n = 3; }], [K.pad - 200, 500, 0.5, st => { st.phase = 'fly'; Object.assign(st.rk, { st: 'fly', x: K.pad, y: 700, n: 3, t: 0.2 }); }],
    ]);
  },
  backdrop() { return JACKDraw.back(G.mst); },
  draw() { JACKDraw.draw(G.mst); },
  drawTop() { JACKDraw.top(G.mst); },
  hud() { JACKDraw.hud(G.mst); },
};

Object.assign(Sfx.extra, {
  jbNote(p) { this.tone(784 * (p || 1), 0.24, 'sine', 0.07); this.tone(1568 * (p || 1), 0.12, 'triangle', 0.025); this.noise(0.03, { f: 3000, vol: 0.04 }); },
  jbPop(p) { this.tone(180 * (p || 1), 0.24, 'sine', 0.13, 760 * (p || 1)); this.noise(0.07, { f: 1500, vol: 0.13 }); this.tone(520, 0.12, 'triangle', 0.05, 1300, 0.02); }, jbSuper() { this.tone(180, 0.34, 'sine', 0.14, 1100); for (let i = 0; i < 4; i++) this.tone(660 * (1 + i * 0.26), 0.14, 'triangle', 0.05, 0, 0.05 + i * 0.05); this.noise(0.1, { f: 1800, vol: 0.15 }); },
  jbBoing(p) { this.tone(150 * (p || 1), 0.28, 'sine', 0.1, 420); this.tone(300 * (p || 1), 0.2, 'triangle', 0.03, 640, 0.03); }, jbHop(p) { this.tone(250 * (p || 1), 0.11, 'triangle', 0.06, 520); }, jbLand() { this.noise(0.09, { f: 420, vol: 0.12 }); this.tone(130, 0.08, 'triangle', 0.07, 80); }, jbStep(p) { this.noise(0.03, { f: 900 * (p || 1), vol: 0.05 }); },
  jbPunch() { this.noise(0.12, { f: 900, to: 2400, vol: 0.09 }); this.tone(320, 0.09, 'triangle', 0.045, 700); }, jbBlock(p) { this.tone(420 * (p || 1), 0.09, 'triangle', 0.11, 260); this.tone(900 * (p || 1), 0.05, 'square', 0.03); this.noise(0.07, { f: 1300, vol: 0.12 }); }, jbThud() { this.tone(120, 0.14, 'triangle', 0.1, 70); this.noise(0.09, { f: 300, vol: 0.12 }); }, jbSlam(p) { this.noise(0.4, { f: 420 * (p || 1), to: 90, vol: 0.24 }); this.tone(80 * (p || 1), 0.34, 'sine', 0.16, 42); this.noise(0.05, { f: 2200, vol: 0.12 }); },
  jbXylo(p) { this.tone(880 * (p || 1), 0.36, 'sine', 0.09); this.tone(2640 * (p || 1), 0.1, 'sine', 0.03); }, jbTock(p) { this.tone(620 * (p || 1), 0.06, 'triangle', 0.09, 460); this.noise(0.03, { f: 1700, vol: 0.08 }); }, jbCreak() { for (let i = 0; i < 6; i++) this.tone(120 + i * 14, 0.09, 'sawtooth', 0.022, 160 + i * 16, i * 0.1); }, jbStar(p) { this.tone(988 * (p || 1), 0.09, 'triangle', 0.06); this.tone(1318 * (p || 1), 0.2, 'sine', 0.055, 0, 0.06); },
  jbRobot() { for (let i = 0; i < 5; i++) this.tone(300 + (i & 1) * 220, 0.07, 'square', 0.03, 0, i * 0.08); }, jbBonk(p) { this.tone(230 * (p || 1), 0.12, 'square', 0.05, 120); this.noise(0.08, { f: 700, vol: 0.1 }); }, jbGrab() { this.tone(500, 0.08, 'triangle', 0.07, 900); this.tone(900, 0.12, 'sine', 0.05, 1300, 0.06); }, jbWhoosh(p) { this.noise(0.7, { f: 300 * (p || 1), to: 1900, vol: 0.13 }); this.tone(220, 0.5, 'sine', 0.05, 620); }, jbZip() { this.tone(400, 0.4, 'triangle', 0.05, 1500); }, jbFlop() { this.noise(0.3, { f: 380, to: 160, vol: 0.17 }); this.tone(160, 0.2, 'sine', 0.08, 70); },
  jbClick() { this.noise(0.03, { f: 2600, vol: 0.14 }); this.noise(0.03, { f: 1500, vol: 0.12, delay: 0.07 }); }, jbMeow(p) { this.tone(420 * (p || 1), 0.24, 'sawtooth', 0.05, 760 * (p || 1)); this.tone(760 * (p || 1), 0.5, 'sawtooth', 0.05, 330 * (p || 1), 0.22); }, jbHiss() { this.noise(0.6, { f: 4200, to: 2600, vol: 0.08, a: 0.1 }); }, jbSquish() { this.tone(500, 0.2, 'sine', 0.09, 130); this.noise(0.14, { f: 600, vol: 0.1 }); }, jbPurr() { for (let i = 0; i < 12; i++) this.tone(62, 0.06, 'sawtooth', 0.035, 54, 0.3 + i * 0.09); },
  jbCharge(p) { this.tone(300 * (p || 1), 0.4, 'square', 0.03, 900 * (p || 1)); this.tone(600 * (p || 1), 0.3, 'sine', 0.06, 1200 * (p || 1), 0.1); }, jbPump(p) { this.noise(0.13, { f: 400 * (p || 1), to: 900, vol: 0.13 }); this.tone(110 * (p || 1), 0.12, 'sawtooth', 0.045, 190 * (p || 1)); }, jbLift() { this.noise(2.4, { f: 120, to: 900, vol: 0.24 }); this.tone(50, 2, 'sawtooth', 0.05, 130); },
  jbTune() { [0, 4, 7, 12, 11, 7, 9, 12, 7, 4, 0].forEach((n, i) => { this.tone(784 * Math.pow(2, n / 12), 0.34, 'sine', 0.07, 0, i * 0.19); this.tone(1568 * Math.pow(2, n / 12), 0.12, 'triangle', 0.022, 0, i * 0.19); }); },
});
