/* Pip & Bo - 24-3 Slinky Stairs (mode 'slinky', team): Pip and Bo are the two ends of one rainbow slinky, and it walks down
   a whole house, from the attic to the paddling pool in the garden.

   The end that is behind flips over the other one: its player presses the action (right as the partner lands: Perfect!,
   a longer, higher flip) and steers it in the air with ◀ ▶ to choose the step it comes down on. Then it is the partner's
   turn. Everybody has the same buttons all the way; an end that stands still can shuffle ◀ ▶. A miss dangles on the coil
   and springs back.
     A  The Attic     plain steps, a gap, a hatch that gives way
     B  The Landing   coat hooks: swing under instead of over
     C  The Hall      a piano to play, then the banister: a fast slide, hop over the knobs
     D  The Kitchen   plates, drawers that open and shut, a toaster, and the vacuum cleaner wakes up
     E  The Garden    steps, a trampoline, flowerpots, a diving board and the pool
   SLK.course() lays it all out; SLK.fly() says where an end will come down (the computer uses it). Drawing: slinky-art.js,
   rooms: house-scenes.js. */
'use strict';

const SLK = {
  G: 1900, COLS: 950, ROWS: 190, LEN: 225,
  course() {
    const C = { x: 0, y: 700, plats: [], stars: [], hooks: [], walls: [], deco: [], K: {}, rooms: [] };
    const put = (w, dy, kind, o) => { C.y += dy; const p = Object.assign({ x0: C.x, x1: C.x + w, y: C.y, kind, dip: 0, n: C.plats.length }, o); C.plats.push(p); C.x += w; return p; }, stairs = (n, w, dy, kind, st) => { for (let i = 0; i < n; i++) { put(w, dy, kind); if (st && i % 2 === st - 1) C.stars.push({ x: C.x - w / 2, y: C.y - 104, got: 0 }); } }, gap = (w, h) => { if (h) C.stars.push({ x: C.x + w / 2, y: C.y - h, got: 0 }); C.x += w; }, star = (dx, h) => C.stars.push({ x: C.x + dx, y: C.y - h, got: 0 }), deco = (dx, k, s, a, b) => C.deco.push([C.x + dx, C.y, k, s, a, b]), room = (k, name) => C.rooms.push({ x: C.x, k, name }); const K = C.K;
    // A the attic
    room('attic', 'The Attic'); deco(60, 'trunk', 170, '#7a5468'); deco(300, 'horse', 170); put(470, 0, 'plank'); stairs(7, 112, 44, 'plank', 1); deco(150, 'carton', 120, 'HATS'); star(140, 84); put(270, 44, 'trunk'); gap(118, 130); put(210, 10, 'trunk'); stairs(5, 106, 46, 'plank', 2); deco(110, 'form', 190); K.hatch = put(250, 46, 'hatch'); C.walls.push({ x: C.x + 4, y0: C.y - 900, y1: C.y + 70 }); C.x -= 250; C.y += 350;
    // B the landing
    room('landing', 'The Landing'); C.x -= 40; deco(480, 'plant', 170, 3); put(330, 0, 'bed'); put(240, 60, 'carpet'); stairs(3, 112, 44, 'carpet', 2); deco(120, 'clock', 120, '#5a7a88'); put(270, 0, 'carpet'); K.hooks = C.x; for (let i = 0; i < 7; i++) { C.hooks.push({ x: C.x + 84 + i * 126, y: C.y - 92 - (i % 3 === 1 ? 26 : 0), sw: 0 }); if (i % 2) C.stars.push({ x: C.x + 84 + i * 126, y: C.y + 74, got: 0 }); } C.x += 84 + 6 * 126 + 104; K.hooksEnd = C.x; deco(150, 'books', 150, 5, 130); put(270, 0, 'carpet'); stairs(7, 112, 44, 'carpet', 1); deco(200, 'plant', 180, 7); star(150, 90); put(300, 44, 'carpet');
    // C the hall: 18 piano keys, then the banister
    room('hall', 'The Hall'); put(150, 12, 'marble'); K.piano = C.x; for (let i = 0; i < 18; i++) put(54, 0, 'key', { i, lit: [2, 4, 7, 9, 12, 14, 16].includes(i) ? 1 : 0 }); deco(60, 'vase', 150); put(190, 0, 'marble'); K.top = put(150, 0, 'railtop'); K.r0 = C.x; K.rl = 7600; K.ry = C.y; K.r1 = K.r0 + K.rl; C.y += K.rl * 0.2; K.knobs = []; for (let x = K.r0 + 900, i = 0; x < K.r1 - 420; i++) { K.knobs.push({ x, k: i % 3 === 2 ? 'vase' : 'knob', hit: 0 }); const y = SLK.rail(K, x); C.stars.push({ x: x - 4, y: y - 96, got: 0 }); if (i % 2) for (const d of [150, 215]) C.stars.push({ x: x + d, y: SLK.rail(K, x + d) - 26, got: 0 }); x += [560, 470, 620, 430, 390, 600, 360][i % 7]; } C.x = K.r1 + 330;
    // D the kitchen
    room('kitchen', 'The Kitchen'); deco(250, 'mug', 130, '#a4503c'); put(420, 150, 'counter'); stairs(4, 120, 42, 'plates', 2); deco(60, 'plant', 130, 4); put(170, 30, 'counter'); K.draw = C.plats.length; for (let i = 0; i < 6; i++) { const p = put(124, 54, 'drawer', { i, X1: 0 }); p.X1 = p.x1; if (i % 2) C.stars.push({ x: p.x1 - 26, y: p.y - 40, got: 0 }); } put(150, 54, 'counter'); K.toast = put(130, 0, 'toaster', { launch: [330, 1230, 0.9] }); C.x += 130; C.y -= 330; for (let i = 0; i < 4; i++) star(60 + i * 100, 40); deco(300, 'mug', 120, '#4d7088'); put(470, 0, 'shelf'); gap(60); C.y += 190; put(260, 0, 'counter'); stairs(3, 112, 46, 'counter'); K.vac = C.x + 120; put(520, 30, 'floor'); for (let i = 0; i < 6; i++) { star(20, 96); put(104, -40, ['cereal', 'books', 'cereal'][i % 3], { v: i }); put([330, 420, 300, 380, 440, 300][i], 40, 'floor'); if (i === 2) stairs(4, 112, 44, 'floor', 2); if (i === 4) stairs(3, 112, 44, 'floor', 1); } put(160, 0, 'floor'); K.flap = C.x;
    // E the garden
    room('garden', 'The Garden'); put(330, 0, 'stone'); stairs(5, 118, 46, 'stone', 1); star(150, 84); put(290, 20, 'grass'); K.tramp = put(170, -34, 'tramp', { launch: [300, 1150, 0.5] }); for (let i = 0; i < 5; i++) star(60 + i * 64, 330 - Math.abs(i - 2) * 46); C.x += 330; C.y += 34; put(260, 0, 'grass'); for (let i = 0; i < 6; i++) { gap(64, i % 2 ? 140 : 0); put(86, [-30, 26, -34, 40, -20, 18][i], 'pot', { v: i }); } gap(64); put(280, 0, 'grass'); K.tramp2 = put(170, -34, 'tramp', { launch: [250, 1240, 0.5] }); for (let i = 0; i < 4; i++) star(60 + i * 50, 300 + i * 18); C.x += 250; C.y += 34 - 260; K.board = put(330, 0, 'board'); K.pool = C.x + 760; K.poolY = C.y + 330; C.x += 1500; C.y += 330;
    for (const d of C.deco) { const p = C.plats.find(q => d[0] >= q.x0 && d[0] <= q.x1 + 1 && q.y > d[1] - 2 && q.y < d[1] + 260); if (p) d[1] = p.y; } return C;
  },
  rail(K, x) { const d = clamp(x - K.r0, 0, K.rl), e = Math.min(1, d / 400, (K.rl - d) / 300); return K.ry + d * 0.2 + 48 * Math.sin(d / 320) * e; },
  fresh() {
    const C = this.course(), K = C.K, st = { t: 0, phase: 'go', room: -1, combo: 0, best: 0, perf: 0, flips: 0, oops: 0, got: 0, last: 1, C, K, plats: C.plats, stars: C.stars, hooks: C.hooks, notes: 0, fx: [], safe: 0, hatch: { t: 0, st: 'shut' }, toast: { t: 0 }, vac: { on: 0, x: K.vac - 760, y: 0, t: 0, nap: 0, full: 0, spin: 0 }, sl: null, dive: null, flap: 0 };
    st.e = [0, 1].map(k => ({ id: k, x: k ? 330 : 250, y: 700, vx: 0, vy: 0, st: 'on', p: C.plats[0], hk: null, rot: 0, t: 0, buf: 0, sq: 0, on: 9, T: 1, base: 0, ch: 0, h: 0, vh: 0, hop: 0, miss: 0 })); return st;
  },
  // who is behind (and so may flip)
  back(st) { const [a, b] = st.e; return Math.abs(a.x - b.x) < 5 ? st.e[1 - st.last] : a.x < b.x ? a : b; },
  held: e => e.st === 'on' || e.st === 'hook',
  // the places where both must stand (and then something happens by itself): nobody flips on from there
  meet(st, p) { const K = st.K; return !!p && (!!p.launch || p === K.hatch || p === K.top || p === K.board); },
  stay(st) { const [a, b] = st.e; return a.p === b.p && this.meet(st, a.p); },
  // the step that catches something coming down from y0 to y1 at x
  step(st, x, y0, y1, m = 10) { let q = null; for (const p of st.plats) if (!p.off && x >= p.x0 - m && x <= p.x1 + m && y0 <= p.y + p.dip + 6 && y1 >= p.y + p.dip && (!q || p.y < q.y)) q = p; return q; },
  // where e comes down if it keeps steering s: { x, y, p } or null (into a gap)
  fly(st, e, s = 0) { let { x, y, vx, vy } = e; const n = st.e[1 - e.id], dt = 1 / 60; for (let i = 0; i < 110; i++) { vx = clamp(vx + s * 820 * dt, e.base - 230, e.base + 230); vy += this.G * dt; const y0 = y; x += vx * dt; y += vy * dt; if (vy > 0) { const p = this.step(st, x, y0, y); if (p) return { x, y: p.y, p }; } if (y > n.y + 300) return null; } return null; },

  // how long until something in the air comes down to the height y
  level(e, y) { return (-e.vy + Math.sqrt(Math.max(0, e.vy * e.vy + 2 * this.G * (y - e.y)))) / this.G; },
  flip(st, e) {
    const n = st.e[1 - e.id], ago = Math.min(n.on, e.bufA === undefined ? 9 : e.bufA), good = ago < 0.14 && st.flips > 0; st.flips++; st.last = e.id; e.p0 = e.p; e.buf = 0; e.bufA = undefined; e.t = 0; if (good) { st.combo++; st.perf++; st.best = Math.max(st.best, st.combo); } else st.combo = 0; const run = st.combo >= 5; e.run = run;
    Sfx.play(good ? 'slBoing' : 'slFlop', 1 + Math.min(8, st.combo) * 0.06); if (good) { FX.ring(e.x, e.y - 10, 34, run ? '#e0a090' : '#f2cf6a', 4, 0.28); if (st.combo === 5) { FX.word('RAINBOW RUN!', n.x, n.y - 168, '#f2cf6a', 30); Sfx.play('slRun'); } else if (st.combo < 5 || st.combo % 5 === 0) FX.word('Perfect!', n.x, st.flips < 7 ? n.y + 46 : n.y - 156, '#fff6e0', 18); }
    if (n.st === 'hook' || e.st === 'hook') { const hx = n.st === 'hook' ? n.hk.x : n.x, hy = n.st === 'hook' ? n.hk.y : n.y - 40, dx = e.x - hx, dy = e.y - 38 - hy; if (n.st === 'hook') { e.st = 'swing'; e.hx = hx; e.hy = hy; e.r = clamp(Math.hypot(dx, dy), 70, 170); e.a = Math.atan2(dy, dx); if (e.a <= 0) e.a = Math.PI; e.a0 = e.a; if (e.hk) e.hk.sw = 1; e.hk = null; e.T = good ? 0.52 : 0.62; return; } if (e.hk) e.hk.sw = 1; e.hk = null; }
    const v = good ? (run ? 540 : 515) : 465, reach = good ? (run ? 172 : 152) : 110, dy = Math.max(0, n.y + 30 - e.y), T = (v + Math.sqrt(v * v + 2 * this.G * dy)) / this.G; e.st = 'air'; e.p = null; e.vy = -v; const aim = x => { e.vx = e.base = clamp((x - e.x) / T, 60, 640); }; aim(n.x + reach); if (this.meet(st, n.p) && e.p0 !== n.p) aim(clamp(n.x + reach, n.p.x0 + 14, Math.max(n.p.x0 + 20, Math.min(n.p.x1 - 30, n.x + 60)))); // (where both must stand: next to the partner)
    // whoever stands near the edge gives the partner enough reach for the next step; after a miss or two a little more than enough
    if (!this.fly(st, e)) { const q = st.plats.find(o => !o.off && o.x0 > n.x && o.x0 < n.x + reach + 36 + 28 * Math.min(3, st.missN || 0) && Math.abs(o.y - n.y) < 190); if (q) { aim(q.x0 + 18); if (!this.fly(st, e)) aim(q.x0 + 34); } else { const h = st.hooks.find(o => o.x > n.x && o.x < n.x + reach + 60); if (h) { e.vx = e.base = clamp((h.x - e.x) / this.level(e, h.y + 38), 60, 640); } } } e.T = T; e.rot0 = 0; FX.dust(e.x, e.y, -1, 3);
  },
  land(st, e, p, v) {
    e.st = 'on'; e.p = p; e.y = p.y + p.dip; e.vx = e.vy = 0; e.on = 0; e.t = 0; e.sq = Math.min(1, v / 700); e.rot = 0; e.miss = 0; p.dip = Math.min(9, v * 0.011); st.safe = p.n; if (p.n > (st.far || 0)) { st.far = p.n; st.missN = 0; } FX.dust(e.x, p.y, 0, 3); rumble(e.id, 0.15, 0.1, 50);
    if (p.kind === 'key') { const S = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23, 24, 26, 28, 29]; Sfx.play('slKey', Math.pow(2, (S[p.i] - 5) / 12)); p.lit2 = 1; FX.word('♪', e.x, p.y - 60, TOY.COL[p.i % 8], 24); if (p.lit === 1) { p.lit = 2; st.notes++; this.star(st, e.x, p.y - 30); } } else Sfx.play('slLand', { bed: 0.6, plates: 1.7, tramp: 0.5, pot: 1.3, drawer: 1.15, trunk: 0.8 }[p.kind] || 1);
    if (p.kind === 'plates') Sfx.play('slClink', 1 + (p.n % 4) * 0.12);
  },
  star(st, x, y) { st.got++; Sfx.play('jbStar', 1 + (st.got % 6) * 0.09); FX.sparks(x, y, 8, '#f2cf6a'); FX.glint(x, y, '#fff6c8', 14); },
  // an end that fell springs back up behind its partner
  zip(st, e) { const n = st.e[1 - e.id]; e.st = 'zip'; e.t = 0; e.zx = e.x; e.zy = e.y; st.combo = 0; void n; Sfx.play('slZip'); },
  // both go up together: the toaster, the trampolines
  launch(st, p) { st.e.forEach(e => { e.st = 'air'; e.p = null; e.vy = -p.launch[1]; e.vx = e.base = p.launch[0]; e.T = 1.25; e.t = 0; e.up = 1; }); },
  // what comes next (the arrow, the prompts and the computer)
  goal(st) { const K = st.K, [a, b] = st.e, f = Math.max(a.x, b.x); if (st.phase !== 'go') return st.phase; const on = p => a.p === p && b.p === p; if (f > K.board.x0) return on(K.board) ? 'charge' : 'board'; if (st.vac.on && f < K.flap) return 'vac'; if (f > K.hooks - 40 && f < K.hooksEnd) return 'hooks'; if (f > K.piano && f < K.top.x0) return 'piano'; return 'walk'; },
};

MODES.slinky = {
  softOf(q, u) { TOY.puffOf(q, u); },
  setup(st) { Object.assign(st, SLK.fresh()); st.starN = st.stars.length + st.plats.filter(p => p.lit).length; this.pose(st); },
  pose(st) { st.e.forEach((e, k) => { const p = G.players[k]; p.x = e.x - PW / 2; p.y = e.y - PH; p.vx = st.phase === 'slide' ? 420 : 120; p.vy = 0; p.grounded = true; }); },
  idle(dt) { const st = G.mst; st.t += dt; this.pose(st); },
  frame(st) { const g = st.phase === 'slide' ? [0.94, 0.52, 260] : st.phase === 'dive' || st.phase === 'win' ? [0.86, 0.5, 150] : st.vac.on && !st.flap ? [1.0, 0.6, 70] : st.e.every(e => e.up) ? [0.9, 0.5, 120] : [1.3, 0.56, 110]; Cam.cfg.zoom += (g[0] - Cam.cfg.zoom) * 0.014; Cam.cfg.y += (g[1] - Cam.cfg.y) * 0.014; Cam.cfg.look = g[2]; Cam.lead = st.vac.on && !st.flap && Math.max(...st.e.map(e => e.x)) - st.vac.x < 520 ? { x: st.vac.x + 30, y: st.vac.y - 60 } : st.phase === 'dive' ? { x: st.K.pool, y: st.K.poolY - 40 } : null; },
  step(dt) {
    const st = G.mst, S = SLK, K = st.K, E = st.e; st.t += dt;
    for (const p of st.plats) { if (p.dip) p.dip = Math.max(0, p.dip - dt * 34); if (p.lit2) p.lit2 = Math.max(0, p.lit2 - dt * 2.4); if (p.kind === 'drawer') { const o = 0.5 + 0.5 * Math.sin(st.t * 1.5 + p.i * 2.1); p.open = clamp(0.34 + o * 1.0, 0, 1); p.x1 = p.x0 + (p.X1 - p.x0) * p.open; } } for (const h of st.hooks) h.sw = Math.max(0, h.sw - dt * 1.2);
    for (let i = st.fx.length - 1; i >= 0; i--) { const o = st.fx[i]; o.t += dt; o.vy += 1500 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.va * dt; if (o.t > 2) st.fx.splice(i, 1); }
    if (st.phase === 'slide') this.slide(st, dt); else if (st.phase === 'dive' || st.phase === 'win') this.dive(st, dt); else { for (const e of E) this.end(st, e, dt); this.places(st, dt); }
    // stars touch the heroes or the coil between them
    const pts = [[E[0].x, E[0].y - 14], [E[1].x, E[1].y - 14]]; if (st.phase !== 'slide') pts.push(...SLKDraw.mid(st)); for (const s of st.stars) if (s.got) s.got += dt; else if (Math.abs(s.x - E[0].x) < 420 && pts.some(q => Math.hypot(q[0] - s.x, q[1] - s.y) < 34)) { s.got = 0.001; S.star(st, s.x, s.y); }
    const f = Math.max(E[0].x, E[1].x); let r = 0; st.C.rooms.forEach((q, i) => { if (f >= q.x - 30 && (i !== 1 || st.hatch.st === 'open')) r = i; }); if (r > st.room) { st.room = r; HUD.chapter(st.C.rooms[r].name); } this.frame(st); this.pose(st);
  },
  end(st, e, dt) {
    const S = SLK, n = st.e[1 - e.id], P = G.players[e.id], s = (P.input.right ? 1 : 0) - (P.input.left ? 1 : 0); e.on += dt; e.t += dt; e.sq = Math.max(0, e.sq - dt * 4.5); if (e.buf > 0) { e.buf -= dt; e.bufA += dt; if (e.buf <= 0) e.bufA = undefined; }
    if (st.goal !== 'charge' && TOY.pressed(P)) { if (S.held(e) && S.held(n)) { if (S.back(st) === e && !S.stay(st)) S.flip(st, e); else { e.sq = 0.5; Sfx.play('slNo'); } } else if (S.held(e)) { e.buf = 0.3; e.bufA = 0; } }
    if (e.st === 'on') {
      const p = e.p; if (p.off || e.x > p.x1 + 14) { e.st = 'air'; e.t = 0; e.p = null; e.vx = e.base = 0; e.vy = 0; e.T = 0.8; e.fell = 1; return; } e.y = p.y + p.dip; if (s && st.goal !== 'charge') { const x0 = e.x; e.x = clamp(e.x + s * 105 * dt, p.x0 + 5, p.x1 - 5); if (Math.abs(e.x - n.x) > S.LEN - 25 && Math.abs(e.x - n.x) > Math.abs(x0 - n.x)) e.x = x0; if (p.kind === 'key') { /* (keys are narrow: a shuffle can cross them) */ const q = st.plats.find(o => o !== p && o.y === p.y && e.x + s * 9 >= o.x0 && e.x + s * 9 <= o.x1); if (q) { e.p = q; } } e.walk = 0.12; } e.walk = Math.max(0, (e.walk || 0) - dt); e.face = s || 1; if (e.buf > 0 && S.held(n) && S.back(st) === e && !S.stay(st)) S.flip(st, e); return;
    }
    if (e.st === 'hook') { e.x = e.hk.x; e.y = e.hk.y + 38; if (e.buf > 0 && S.held(n) && S.back(st) === e) S.flip(st, e); return; }
    if (e.st === 'swing') { const u = clamp(e.t / e.T, 0, 1), w = u * u * (3 - 2 * u); e.r = clamp(e.r + (s * 90 + (126 - e.r) * 1.5) * dt, 70, 178); const next = st.hooks.find(h => h.x > e.hx + 40 && h.x < e.hx + 200), a1 = next ? Math.atan2(next.y - e.hy, next.x - e.hx) - 0.12 : 0.75; const a = e.a0 + (a1 - e.a0) * w; e.x = e.hx + Math.cos(a) * e.r; e.y = e.hy + Math.sin(a) * e.r + 38; e.rot = 0; if (next && u > 0.55 && Math.hypot(e.x - next.x, e.y - 38 - next.y) < 46) return this.catch(st, e, next); if (u >= 1) { e.st = 'air'; e.t = 0; e.vx = e.base = next ? 60 : 300; e.vy = next ? -120 : -420; e.T = 0.7; e.p = null; } return; }
    if (e.st === 'suck') return; /* (inside the vacuum cleaner: places() moves both) */
    if (e.st === 'zip') { const u = clamp(e.t / 0.42, 0, 1), w = u * u * (3 - 2 * u); let tx = n.x - 34, ty = n.y; if (S.held(n) && n.p) tx = clamp(tx, n.p.x0 + 6, n.p.x1 - 6); e.x = e.zx + (tx - e.zx) * w; e.y = e.zy + (ty - e.zy) * w - Math.sin(u * 3.14) * 70; e.rot = u * 12.566; if (u >= 1 && S.held(n)) { e.rot = 0; if (n.st === 'hook') { const h = st.hooks.filter(o => o.x < n.x - 20).pop(); if (h) return this.catch(st, e, h); const p = st.plats.filter(o => o.x1 <= st.K.hooks + 5).pop(); e.x = p.x1 - 20; S.land(st, e, p, 200); } else S.land(st, e, n.p, 260); e.on = 9; } else if (u >= 1) { if (n.st === 'zip') { const p = st.plats[st.safe]; st.e.forEach((q, i) => { q.x = clamp(p.x0 + 20 + i * 30, p.x0, p.x1); S.land(st, q, p, 200); q.on = 9; }); } } return; }
    // in the air
    e.vx = clamp(e.vx + s * 820 * dt, e.base - 230, e.base + 230); e.vy += S.G * dt; e.face = 1; const y0 = e.y; e.x += e.vx * dt; e.y += e.vy * dt; e.rot = e.fell ? 0 : clamp(e.t / e.T, 0, 1) * 6.283; if (e.vy > 0 && e.up) e.rot = 0;
    for (const w of st.C.walls) if (e.y > w.y0 && e.y < w.y1 && e.x > w.x - 12 && e.x < w.x + 60) { e.x = w.x - 12; e.vx = 0; e.base = 0; }
    const d = Math.hypot(e.x - n.x, e.y - n.y); if (d > S.LEN && !(e.up && n.st === 'air')) { const k = Math.min(1, (d - S.LEN) * 30 * dt / d); e.vx -= (e.x - n.x) * k; e.vy -= (e.y - n.y) * k; }
    if (e.vy > -140 && !e.up) for (const h of st.hooks) if (!(n.hk === h) && Math.abs(h.x - e.x) < 34 && Math.abs(h.y - e.y + 38) < 34) return this.catch(st, e, h);
    if (e.vy > 0) { const p = S.step(st, e.x, y0, e.y); if (p) { const v = e.vy; e.up = 0; e.fell = 0; S.land(st, e, p, v); if (e.buf > 0 && e.bufA > 0.2) e.buf = 0; return; } }
    const low = S.held(n) ? n.y + 250 : st.plats[st.safe].y + 900; if (e.y > low || e.t > 3) { st.oops++; st.missN = (st.missN || 0) + 1; e.miss = 1; e.up = 0; e.fell = 0; FX.word('Whoa!', e.x, n.y - 40, '#f4ecd8', 20); S.zip(st, e); }
  },
  catch(st, e, h) { e.st = 'hook'; e.hk = h; e.x = h.x; e.y = h.y + 38; e.vx = e.vy = 0; e.on = 0; e.t = 0; e.rot = 0; h.sw = 1; Sfx.play('slHook'); FX.glint(h.x, h.y, '#f4ecd8', 10); },
  // the things that wait along the way
  places(st, dt) {
    const S = SLK, K = st.K, E = st.e, both = p => E.every(e => e.st === 'on' && e.p === p), h = st.hatch, v = st.vac, f = Math.max(E[0].x, E[1].x), bk = Math.min(E[0].x, E[1].x); st.goal = S.goal(st);
    if (h.st !== 'open') { if (both(K.hatch)) { h.t += dt; if (h.st === 'shut') { h.st = 'creak'; Sfx.play('jbCreak'); } if (h.t > 0.9) { h.st = 'open'; h.t = 0; K.hatch.off = 1; Sfx.play('slCrack'); fxShake(0.2); FX.word('CRACK!', (E[0].x + E[1].x) / 2, K.hatch.y - 60, '#f2cf6a', 30); FX.shards((E[0].x + E[1].x) / 2, K.hatch.y, 16, ['#a87848', '#7a5234', '#c49a62'], 360); } } } else h.t += dt;
    if (both(K.top)) { st.phase = 'slide'; const fr = E[0].x > E[1].x ? 0 : 1; st.sl = { x: K.r0 - 20, v: 230, fr, t: 0 }; E.forEach(e => { e.st = 'rail'; e.h = 0; e.vh = 0; e.rot = 0; e.hop = 0; }); Sfx.play('slRun'); FX.word('WHEEE!', K.r0, K.ry - 120, '#f2cf6a', 34); Cam.punch(0.04); return; }
    for (const p of [K.toast, K.tramp, K.tramp2]) if (both(p)) { p.w = (p.w || 0) + dt; p.dip = Math.min(p.kind === 'tramp' ? 20 : 10, p.w * 40); if (p.w > p.launch[2]) { p.w = 0; p.pop = 1; S.launch(st, p); Sfx.play(p === K.toast ? 'slToast' : 'slTramp'); FX.word(p === K.toast ? 'POP!' : 'BOIIING!', (E[0].x + E[1].x) / 2, p.y - 60, '#f2cf6a', 34); FX.ring((p.x0 + p.x1) / 2, p.y, 90, '#f4ecd8', 7, 0.36); Cam.punch(0.04); rumble(0, 0.5, 0.4, 180); rumble(1, 0.5, 0.4, 180); if (p === K.toast) st.toast.t = 0.01; } } else if (p.w) p.w = Math.max(0, p.w - dt); if (st.toast.t) st.toast.t += dt;
    // the vacuum cleaner wakes up, and follows them to the cat flap
    if (!v.on && f > K.vac) { v.on = 1; v.t = 0; v.x = bk - 640; Sfx.play('slVac', 1); FX.word('VRRRRM!', bk - 200, S.step(st, bk, -1e9, 1e9).y - 150, '#e08a6a', 32); fxShake(0.12); }
    if (v.on && !st.flap) { v.t += dt; v.nap = Math.max(0, v.nap - dt); v.full = Math.max(0, v.full - dt); const gapx = bk - v.x, sp = v.nap > 0 ? 0 : gapx > 560 ? 330 : gapx > 330 ? 215 : gapx > 200 ? 172 : 150; v.x += sp * dt; const q = S.step(st, v.x, -1e9, 1e9), yy = q && q.kind !== 'cereal' && q.kind !== 'books' ? q.y : v.y; v.vy = v.y < yy - 1 ? (v.vy || 0) + 1500 * dt : 0; v.y = Math.min(yy, (v.y || yy) + v.vy * dt); if (!v.y) v.y = yy; v.spin += sp * dt / 26; if (v.next === undefined || (v.next -= dt) < 0) { v.next = 0.9; if (sp) Sfx.play('slVac', 0.6 + 60 / Math.max(80, gapx)); }
      if (gapx < 92 && v.nap <= 0 && E.every(e => S.held(e) || e.x < v.x + 120)) { v.nap = 2.6; v.full = 0.75; st.oops++; st.combo = 0; E.forEach((e, i) => { e.st = 'suck'; e.t = -i * 0.05; e.p = null; e.zx = e.x; e.zy = e.y; }); Sfx.play('slSuck'); }
      if (f > K.flap - 60 && bk > K.flap - 330 && f > K.flap + 30) { st.flap = 0.001; st.vacEnd = v.x; } }
    if (E[0].st === 'suck') { E.forEach((e, i) => { e.t += 0; const u = v.gulp = clamp((0.75 - v.full) / 0.45, 0, 1), w = u * u; e.x = e.zx + (v.x + 74 - e.zx) * w; e.y = e.zy + (v.y - 10 - e.zy) * w; e.rot = w * 5 * (i ? 1 : -1); }); /* (into the pipe, a moment in the bag, and out again) */ if (v.full <= 0) { Sfx.play('slPtoo'); FX.word('PTOOEY!', v.x + 60, v.y - 130, '#c8d88a', 32); FX.smoke(v.x + 80, v.y - 30, 8); E.forEach((e, i) => { e.st = 'air'; e.up = 1; e.vx = e.base = 400 + i * 50; e.vy = -620 - i * 40; e.T = 0.9; e.t = 0; e.x = v.x + 80; e.y = v.y - 20; }); rumble(0, 0.6, 0.5, 200); rumble(1, 0.6, 0.5, 200); } }
    if (st.flap) { const u0 = st.flap; st.flap += dt; v.x = Math.min(K.flap - 78, v.x + 420 * dt); if (!v.bonk && v.x >= K.flap - 78) { v.bonk = 1; v.t = 0; Sfx.play('jbSlam'); Sfx.play('slPtoo', 0.6); FX.hit(K.flap - 20, v.y - 60, { word: 'BONK!' }); fxShake(0.24); for (let i = 0; i < 8; i++) FX.smoke(v.x, v.y - 90, 2, 'rgba(200,190,190,0.8)', 14); } if (v.bonk) v.t += dt; void u0; }
    // the diving board: both hold on together
    if (st.goal === 'charge') { const fr = E[0].x >= E[1].x ? 0 : 1; E.forEach((e, i) => { const on = G.players[i].input.act, d = K.board.x1 - (i === fr ? 24 : 82) - e.x; if (Math.abs(d) > 2) { e.x += Math.sign(d) * Math.min(Math.abs(d), 130 * dt); e.walk = 0.12; e.face = Math.sign(d); } e.buf = 0; e.ch = clamp(e.ch + (on ? dt / 0.85 : -dt * 0.8), 0, 1); if (on && Math.floor(e.ch * 5) !== e.chN) { e.chN = Math.floor(e.ch * 5); Sfx.play('slWind', 0.8 + e.ch * 0.6); } }); const c = Math.min(E[0].ch, E[1].ch); K.board.dip = 4 + (E[0].ch + E[1].ch) * 17; if (c >= 1) { st.phase = 'dive'; st.dive = { t: 0 }; E.forEach((e, i) => { e.st = 'air'; e.p = null; e.vy = -860 - i * 40; e.vx = e.base = (K.pool - 50 + i * 100 - e.x) / 1.98; e.T = 0.62; e.t = 0; }); Sfx.play('slTramp'); Sfx.play('slRun'); FX.word('BOIIIIING!', K.board.x1, K.board.y - 90, '#f2cf6a', 42); fxShake(0.25); Cam.punch(0.05); } }
  },
  // down the banister: both ride it, one behind the other, and each hops over what is on the rail
  slide(st, dt) {
    const S = SLK, K = st.K, s = st.sl, E = st.e, top = 330 + 290 * clamp((s.x - K.r0) / 5200, 0, 1); s.t += dt; s.v += clamp(top - s.v, -400 * dt, 210 * dt); s.x += s.v * dt; const sl = (S.rail(K, s.x + 20) - S.rail(K, s.x - 20)) / 40; s.a = Math.atan(sl); if (s.nz === undefined || (s.nz -= dt) < 0) { s.nz = 0.32; Sfx.play('slSlide', 0.7 + s.v / 900); }
    E.forEach((e, k) => { const P = G.players[k], off = k === s.fr ? 34 : -34, up = TOY.pressed(P) || ((P.input.jump || P.input.up) && !e.uw); e.uw = !!(P.input.jump || P.input.up); if (up && e.h <= 0) { e.vh = 560; Sfx.play('slHop', k ? 0.9 : 1.15); FX.dust(s.x + off, S.rail(K, s.x + off), -1, 3); } else if (up) e.buf = 0.12; if (e.buf > 0) { e.buf -= dt; if (e.h <= 0) { e.vh = 560; e.buf = 0; Sfx.play('slHop', k ? 0.9 : 1.15); } } if (e.h > 0 || e.vh > 0) { e.vh -= 1800 * dt; e.h = Math.max(0, e.h + e.vh * dt); if (e.h <= 0) { e.vh = 0; e.sq = 0.8; Sfx.play('slLand', 1.4); } } e.sq = Math.max(0, e.sq - dt * 4); e.hurt = Math.max(0, (e.hurt || 0) - dt); const x0 = e.x; e.x = s.x + off; e.y = S.rail(K, e.x) - 8 - e.h; e.rot = s.a + (e.hurt > 0 ? Math.sin(e.hurt * 26) * 0.4 : 0);
      for (const q of K.knobs) if (!(q.by || (q.by = [0, 0]))[k] && x0 <= q.x && e.x > q.x) { q.by[k] = 1; if (e.h < 24) { e.hurt = 0.6; e.vh = 300; s.v *= 0.62; st.oops++; q.hit = 1; Sfx.play(q.k === 'vase' && !q.gone ? 'slCrash' : 'jbBonk'); FX.word(q.k === 'vase' && !q.gone ? 'CRASH!' : 'BONK!', q.x, e.y - 60, '#f4ecd8', 22); fxShake(0.1); rumble(k, 0.5, 0.4, 160); if (q.k === 'vase' && !q.gone) { q.gone = 1; FX.shards(q.x, e.y - 14, 14, ['#3f5f86', '#dcdccf', '#6f86a0'], 320); } } else Sfx.play('slHopOk'); } });
    for (const q of K.knobs) q.hit = Math.max(0, q.hit - dt * 2); if (Math.random() < dt * 30) FX.sparks(s.x - 40, S.rail(K, s.x - 40), 1, '#f2cf6a', 3.4, 0.4, 160);
    if (s.x > K.r1 - 40) { st.phase = 'go'; st.safe = st.plats.find(p => p.x0 > K.r1).n;  E.forEach((e, k) => { e.st = 'air'; e.up = 1; e.vy = -520; e.vx = e.base = 470 + (k === s.fr ? 30 : -10); e.T = 1; e.t = 0; e.h = 0; }); st.sl = null; Sfx.play('jbWhoosh'); FX.word('WAHOOO!', K.r1, S.rail(K, K.r1) - 130, '#f2cf6a', 36); }
  },
  dive(st, dt) {
    const K = st.K, d = st.dive, E = st.e; d.t += dt; if (st.phase === 'dive') { for (const e of E) { e.t += dt; const s = (G.players[e.id].input.right ? 1 : 0) - (G.players[e.id].input.left ? 1 : 0); e.vy += 1000 * dt; e.x += (e.vx + s * 50) * dt; e.y += e.vy * dt; e.rot = Math.min(1, d.t / 1.9) * 6.283 * 3; } if (E[0].y > K.poolY && E[1].y > K.poolY) { st.phase = 'win'; d.t = 0; for (const e of E) { FX.splash(e.x, K.poolY, 2.2); FX.ring(e.x, K.poolY, 120, '#dff6ff', 8, 0.5); } Sfx.play('slSplash'); fxShake(0.3); Cam.punch(0.05); rumble(0, 0.8, 0.8, 300); rumble(1, 0.8, 0.8, 300); FX.word('SPLASH!', K.pool, K.poolY - 160, '#f4ecd8', 50); for (let i = 0; i < 20; i++) confetti(K.pool + (Math.random() - 0.5) * 300, K.poolY - 160); } return; }
    E.forEach((e, k) => { e.rot = 0; e.x += (K.pool + (k ? 70 : -70) - e.x) * dt * 2.4; e.y = K.poolY + 4 + Math.sin(d.t * 3 + k * 2) * 5; }); if (d.t > 2.3 && !st.won) { st.won = 1; levelClear(); }
  },
  medals: { bronze: 'Splash into the pool', goals: [{ key: 'time', gold: 200, silver: 330 }, { key: 'stars', gold: 0.7, silver: 0.4, more: true, pct: true, word: 'the stars' }] },
  medalValues() { const st = G.mst; return { time: G.time, stars: st.got / st.starN }; },
  stats() { const st = G.mst; return `${Math.min(st.got, st.starN)} of ${st.starN} stars, best run of ${st.best} perfect ${st.best === 1 ? 'flip' : 'flips'}`; },
  // what comes later (js/painters.js): the hatch as it opens, the bread, the vacuum cleaner awake and dizzy, the butterflies
  pictures() {
    const K = SLK.course().K, vac = o => [K.vac, 4600, 0.5, st => { Object.assign(st.vac, { on: 1, x: K.vac, y: 4700 }, o); }];
    TOY.later(this, [
      [K.hatch.x0 + 100, K.hatch.y, 0.6, st => { st.hatch.st = 'creak'; }], [K.hatch.x0 + 100, K.hatch.y, 0.6, st => { st.hatch.t = 0.2; for (const p of st.plats) if (p.kind === 'hatch') p.off = true; }],
      [K.toast.x0 + 60, K.toast.y - 100, 0.6, st => { st.toast.t = 0.2; }], vac(), vac({ nap: 1 }), vac({ bonk: 1 }), [K.pool, K.poolY - 200, 0.5, st => { st.room = 4; }],
    ]);
  },
  backdrop() { return SLKDraw.back(G.mst); },
  draw() { SLKDraw.draw(G.mst); },
  drawTop() { SLKDraw.top(G.mst); },
  hud() { SLKDraw.hud(G.mst); },
};

Object.assign(Sfx.extra, {
  slBoing(p) { this.tone(210 * (p || 1), 0.2, 'sine', 0.09, 620 * (p || 1)); this.tone(840 * (p || 1), 0.16, 'triangle', 0.04, 1260 * (p || 1), 0.04); }, slFlop(p) { this.tone(180 * (p || 1), 0.16, 'sine', 0.07, 400 * (p || 1)); for (let i = 0; i < 4; i++) this.noise(0.02, { f: 3200 + i * 300, vol: 0.022, delay: i * 0.03 }); }, slLand(p) { this.noise(0.05, { f: 700 * (p || 1), vol: 0.09 }); for (let i = 0; i < 4; i++) this.tone(1500 + i * 160, 0.03, 'triangle', 0.014, 0, i * 0.022); this.tone(150 * (p || 1), 0.07, 'triangle', 0.06, 100 * (p || 1)); },
  slNo() { this.tone(420, 0.07, 'triangle', 0.035, 330); }, slRun() { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.055, 0, i * 0.05)); }, slKey(p) { this.tone(262 * (p || 1), 0.5, 'triangle', 0.12); this.tone(524 * (p || 1), 0.4, 'sine', 0.05); this.tone(1048 * (p || 1), 0.16, 'sine', 0.018); }, slZip() { this.tone(260, 0.4, 'sine', 0.07, 1100); for (let i = 0; i < 6; i++) this.noise(0.02, { f: 2600 + i * 400, vol: 0.03, delay: i * 0.05 }); }, slHook() { this.tone(1320, 0.12, 'triangle', 0.055); this.tone(1980, 0.08, 'sine', 0.03); this.noise(0.03, { f: 3400, vol: 0.05 }); },
  slCrack() { this.noise(0.3, { f: 1200, to: 200, vol: 0.24 }); this.tone(130, 0.24, 'square', 0.05, 60); }, slClink(p) { this.tone(2100 * (p || 1), 0.14, 'sine', 0.045); this.tone(3100 * (p || 1), 0.1, 'sine', 0.02); }, slToast() { this.noise(0.05, { f: 2400, vol: 0.14 }); this.tone(1568, 0.4, 'sine', 0.07); this.tone(200, 0.3, 'sine', 0.12, 900); }, slTramp() { this.tone(110, 0.5, 'sine', 0.16, 720); this.tone(220, 0.4, 'triangle', 0.05, 980, 0.05); },
  slVac(p) { this.noise(0.95, { f: 420 * (p || 1), to: 620 * (p || 1), vol: 0.075 }); this.tone(118 * (p || 1), 0.95, 'sawtooth', 0.022, 126 * (p || 1)); }, slSuck() { this.noise(0.7, { f: 600, to: 3200, vol: 0.16 }); this.tone(300, 0.7, 'sine', 0.06, 1400); }, slPtoo(p) { this.noise(0.16, { f: 1600 * (p || 1), to: 400, vol: 0.18 }); this.tone(500 * (p || 1), 0.2, 'sine', 0.1, 160); },
  slSlide(p) { this.noise(0.34, { f: 900 * (p || 1), to: 1200 * (p || 1), vol: 0.045 }); }, slHop(p) { this.tone(330 * (p || 1), 0.14, 'sine', 0.07, 760 * (p || 1)); }, slHopOk() { this.tone(988, 0.06, 'triangle', 0.03); }, slCrash() { this.noise(0.35, { f: 3000, to: 900, vol: 0.2 }); for (let i = 0; i < 5; i++) this.tone(1800 + i * 420, 0.08, 'sine', 0.03, 0, i * 0.035); }, slWind(p) { this.tone(300 * (p || 1), 0.08, 'triangle', 0.05, 380 * (p || 1)); }, slSplash() { this.noise(0.9, { f: 1500, to: 260, vol: 0.26 }); this.tone(130, 0.4, 'sine', 0.12, 50); },
});
