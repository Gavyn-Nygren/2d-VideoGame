/* Pip & Bo - Level previews for World 8 (see js/previews/preview-core.js for how to write one).
   These four show the levels themselves, small: the level's own drawing runs on a stage made up here (pw8Live), so a preview
   changes along with its level. */
'use strict';

/* ---------- the level's own drawing, small ---------- */
// big pictures of a level (LUCKD.rooms, PLKA.rooms), painted once more at the size they have here
const pw8Rooms = wipeable(new Map());
function pw8Room(v, id, box, k, paint) {
  const key = v.level.name + '|' + id; let q = pw8Rooms.get(key); if (q) return q;
  if (PV.paced && performance.now() > PV.until) { PV.busy = true; return null; } // (on the menus a few paintings a frame)
  const s = Math.min(1.2, k * 3), cv = document.createElement('canvas'), pure = Quill.pure; cv.width = Math.ceil((box[2] - box[0]) * s); cv.height = Math.ceil((box[3] - box[1]) * s);
  const c = cv.getContext('2d'); c.scale(s, s); c.translate(-box[0], -box[1]); c.lineJoin = 'round'; Quill.pure = true; try { Quill.whole(() => LUCKD.inside(() => paint(c))); } finally { Quill.pure = pure; }
  pw8Rooms.set(key, q = { key, cv, k: s, x: box[0], y: box[1] }); return q;
}
// fn draws with the game's pixels as units, from (x0, y0) in the corner and k preview px for each of them. st stands in for the
// level's state (G.mst), pl for its two players, store for its big pictures. Its lamps, sparks and painters stay out of it.
function pw8Live(v, x0, y0, k, st, pl, store, fn) {
  v.game(() => {
    const undo = [], lend = (o, key, q) => { undo.push([o, key, o[key]]); o[key] = q; }, no = () => {}, V = { x: x0, y: y0, w: v.W / k, h: v.H / k };
    lend(G, 'mst', st); lend(G, 'players', pl); lend(G, 'match', null); lend(Cam, 'view', () => V); lend(Cam, 'see', (x, y, r = 0) => x > V.x - r && x < V.x + V.w + r && y > V.y - r && y < V.y + V.h + r); lend(Painters, 'on', false);
    lend(Quill, 'later', () => (PV.paced && performance.now() > PV.until ? (PV.busy = true) : false)); for (const q of ['lamp', 'mark', 'look', 'flash']) lend(Lumen, q, no); for (const q in FX) if (typeof FX[q] === 'function') lend(FX, q, no); lend(Pickups, 'draw', no);
    if (store) lend(store, 'get', id => { const p = store.list.get(id); return pw8Room(v, id, p.box, k, p.paint); });
    ctx.save(); ctx.scale(k, k); ctx.translate(-x0, -y0); try { fn(ctx); } finally { ctx.restore(); while (undo.length) { const [o, key, was] = undo.pop(); o[key] = was; } }
  });
}
// the two of them for pw8Live, kept from picture to picture so that they walk. at: [[x, y of the feet, more], ...]
function pw8Cast(v, at) {
  const all = v._w8 || (v._w8 = {}), of = OUTFITS[outfitNameFor(v.level)] || null, C2 = all[v.level.name] || (all[v.level.name] = [0, 1].map(id => ({ id, w: PW, h: PH, sx: 1, sy: 1, alive: true, input: {}, anim: heroState(), t: -9, face: id ? -1 : 1 })));
  return C2.map((p, i) => {
    const [x, y, o = {}] = at[i], dt = v.t - p.t, X = x - PW / 2, live = dt > 0 && dt < 0.2 && Math.abs(X - p.x) < 90; if (live) { p.vx = clamp((X - p.x) / dt, -330, 330); p.vy = (y - PH - p.y) / dt; } else if (dt !== 0) { p.vx = p.vy = 0; p.anim = heroState(); }
    return Object.assign(p, { t: v.t, x: X, y: y - PH, grounded: true, stun: 0, blink: (v.t + id8(i)) % 3.1 < 0.11 ? 1 : 0, pose: '', hands: null, tilt: 0, rot: 0, mood: '', gaze: null, hide: false, outfit: of }, live && Math.abs(p.vx) > 30 ? { face: Math.sign(p.vx) } : {}, o);
  });
}
const id8 = i => i * 1.3;
// a way through the scene: [time, x, y, height of the hop that ends there]. Gives [x, y, in the air?]
function pw8Way(v, t, L) { for (let i = 0; i + 1 < L.length; i++) { const [t0, x0, y0] = L[i], [t1, x1, y1, h] = L[i + 1]; if (t >= t1) continue; if (t <= t0) return [x0, y0, false]; const u = (t - t0) / (t1 - t0); return [v.lerp(x0, x1, u), v.lerp(y0, y1, u) - (h ? 4 * h * u * (1 - u) : 0), !!h]; } const q = L[L.length - 1]; return [q[1], q[2], false]; }
function pw8Dark(v, k) { if (k > 0) { v.ctx.fillStyle = `rgba(26,15,19,${Math.min(1, k)})`; v.ctx.fillRect(0, 0, v.W, v.H); } }

/* ---------- 8-1 Plinko Drop ---------- */

// 8-1: the lucky cat yawns; Bo runs under the falling chip and kicks Pip up into its mouth
definePreview('Plinko Drop', {
  blurb: 'A long fall down the Lucky Palace: Pip is the chip, Bo keeps it flying.',
  loop: 6, still: 3.0,
  draw(v, t) {
    const k = 0.356, X0 = 30, Y0 = 1836, M = this.M || (this.M = plkTower());
    // where the chip flies: two kicks from the tray, then into the yawn
    const hops = [[0, 0.9, 716, 1770, 640, 2240, 0], [0.9, 2.3, 640, 2240, 330, 2240, 300], [2.3, 3.3, 330, 2240, 480, 2000, 190]], h = hops.find(q => t < q[1]); let x = 480, y = 2000, vy = 0, vx = 0;
    if (h) { const u = (t - h[0]) / (h[1] - h[0]); x = v.lerp(h[2], h[4], u); vx = (h[4] - h[2]) / (h[1] - h[0]); y = h[6] ? v.lerp(h[3], h[5], u) - 4 * h[6] * u * (1 - u) : v.lerp(h[3], h[5], u * u); vy = h[6] ? ((h[5] - h[3]) - 4 * h[6] * (1 - 2 * u)) / (h[1] - h[0]) : 900 * u; }
    const open = v.ease.inOut(v.seg(t, 2.1, 2.5)) * (1 - v.ease.in(v.seg(t, 3.32, 3.5))), fed = t > 3.45, joy = fed && t < 5.5, soft = v.ease.inOut;
    const bx = t < 0.9 ? v.lerp(430, 645, soft(v.seg(t, 0, 0.8))) : t < 2.3 ? v.lerp(645, 328, soft(v.seg(t, 1.05, 2.15))) : v.lerp(328, 430, soft(v.seg(t, 4.3, 5.5))), kick = Math.max(0, 0.16 - Math.abs(t - 0.98), 0.16 - Math.abs(t - 2.38));
    const pl = pw8Cast(v, [[x, y], [bx, 2300 + (joy ? v.hop(v.phase(t, 0.42), 14) : 0)]]), sq = h && h[0] > 0 ? Math.max(0, 1 - (t - h[0]) / 0.16) * 0.6 : 0;
    const st = { M, t, part: 1, post: 1, coins: [], joy: -9, tilt: 0, done: false, said: {}, gold: { y: 1e6, state: 'sleep' }, bo: { x: bx, y: pl[1].y + PH, vx: pl[1].vx, kick, push: kick > 0 ? 0.1 : 0, pow: t > 2 }, b: { state: h ? 'fall' : 'pipe', x, y, vx, vy, a: x / 30, sq, hops: 0, inv: 0, leanD: 0 },
      cat: { op: open, open: open > 0.5, ouch: 0, fed: fed && t < 5.6 ? 1 : 0, saves: 0, tail: 0, paw: -1.35 + Math.sin(t * Math.PI) * 0.3 } };
    for (const q of M.picks) q.got = q.y > 2100 && q.x < 700 && t > 1.6 ? 1 : 0;
    pw8Live(v, X0, Y0, k, st, pl, null, c => {
      c.fillStyle = '#1a1220'; c.fillRect(X0, Y0, v.W / k, v.H / k); for (const id of ['cat-a', 'cat-a-r', 'cat-b']) { const p = PLKA.rooms.find(r => r.id === id), q = pw8Room(v, id, [p.x0, p.y0, p.x1, p.y1], k, p.paint); if (q) c.drawImage(q.cv, q.x, q.y, q.cv.width / q.k, q.cv.height / q.k); }
      MODES.plinko.draw(); MODES.plinko.drawTop();
      // the coin was good: the cat pays
      const u = v.seg(t, 3.45, 5); if (u > 0 && u < 1) for (let i = 0; i < 18; i++) { const a = -1.57 + (i - 8.5) * 0.19, r = 110 + v.rand(i) * 190; c.save(); c.translate(480 + Math.cos(a) * r * u * 1.5, 1996 + Math.sin(a) * r * Math.sin(u * 2.5) * 1.1 + 330 * u * u); c.scale(Math.cos(t * 9 + i) * 1.25, 1.25); blitSprite(PLKP.coin(), 0, 0); c.restore(); }
    });
    if (fed && t < 5.4) { const c = v.ctx, z = v.ease.back(v.seg(t, 3.5, 3.75)); c.save(); c.translate((480 - X0) * k, (2094 - Y0) * k); c.scale(z, z); v.label('+100', 0, 0, 23, '#ffd873'); c.restore(); }
    pw8Dark(v, Math.max(v.seg(t, 5.65, 6), 1 - t / 0.35));
  },
});

/* ---------- 8-2 Roulette Wheel ---------- */

// 8-2: Pip leaps over the ball, it drops into Hearts, both run; the rest falls away and Bo with it
definePreview('Roulette Wheel', {
  blurb: 'Run to the colour the ball picks before the rest of the wheel falls away!',
  loop: 7, still: 4.3,
  draw(v, t) {
    const k = 0.3, X0 = ROUL.X - 160 / k, Y0 = 186, TAU = Math.PI * 2, th = 0.35 + 0.16 * t, at = (r, a) => [Math.cos(a + th) * r, Math.sin(a + th) * r], S = this.st || (this.st = { place: 'grand', plates: roulPlates(), w: [0.16, 0.16], props: [], P: Object.assign({}, ROUL), lock: 1.7, ball: { r: ROUL.ballR, m: [1, 0, 0, 0, 1, 0, 0, 0, 1] }, was: 0 });
    // the plates: Hearts stays, everything else goes down after the count and comes up again
    const fall = v.seg(t, 3.9, 4.8), back = v.seg(t, 5.5, 5.95), hole = t > 3.9 && t < 5.95, hearts = S.plates.filter(q => q.wedge === 1), to = S.plates[15];
    S.t = t; S.th = [th, th]; S.phase = t < 0.7 ? 'track' : t < 2.15 ? 'floor' : t < 3.9 ? 'set' : t < 5.5 ? 'hole' : 'rise'; S.pt = Math.max(0, t - (t < 3.9 ? 2.15 : t < 5.5 ? 3.9 : 5.5)); S.lit = t > 2.15 && t < 5.5 ? hearts : []; S.call = { w: 1, t: S.pt };
    for (const q of S.plates) { const good = q.wedge === 1; q.t = 0; if (good || !hole) { q.state = !good && t > 3.1 && t < 3.9 ? 'warn' : 'up'; q.z = 0; } else if (back > 0) { q.state = 'rise'; q.z = -150 * (1 - v.ease.out(back)); } else { const u = Math.max(0, fall - (q.i * 7 % 5) * 0.05); q.state = u > 0.96 ? 'gone' : 'fall'; q.z = -u * u * 460; } }
    // the ball: round the rim, at Pip, off the hub into Hearts
    const b = S.ball, end = at(329, to.a0 + ROUL_SEG / 2), x0 = b.X || 0, y0 = b.Y || 0; b.to = to; b.t = 1; b.Z = 0;
    if (t < 0.7) { const a = 4.2 - (0.7 - t) * 4.2; b.st = 'track'; b.X = Math.cos(a) * 436; b.Y = Math.sin(a) * 436; } else if (t < 1.5) { const u = (t - 0.7) / 0.8; b.st = 'floor'; b.X = v.lerp(Math.cos(4.2) * 380, -250, u); b.Y = v.lerp(Math.sin(4.2) * 380, 230, u); b.vx = -250 - Math.cos(4.2) * 380; b.vy = 230 - Math.sin(4.2) * 380; } else if (t < 2.15) { const u = (t - 1.5) / 0.65; b.st = 'hop'; b.X = v.lerp(-250, end[0], u); b.Y = v.lerp(230, end[1], u); b.Z = Math.abs(Math.sin(u * 9.42)) * 60 * (1 - u * 0.6); } else { b.st = t > 5.7 ? 'gone' : 'set'; [b.X, b.Y] = end; b.Z = -b.r * 1.15 * v.seg(t, 2.15, 2.35); }
    if (t > S.was && t - S.was < 0.2) roulRoll(b, b.X - x0, b.Y - y0); S.was = t; S.balls = [b];
    // Pip: a leap over the ball, a run round to Hearts, a leap onto it, a cheer. Bo runs the long way and is late
    const P = { id: 0, sq: 0, dir: [1, 0], Z: 0, st: 'run', t: 0, ghost: 0 }, B = { id: 1, sq: 0, dir: [1, 0], Z: 0, st: 'run', t: 0, ghost: 0 }, run = v.seg(t, 2.35, 3.85), leap = (s, u) => { if (u > 0 && u < 1) { s.st = 'leap'; s.t = u * ROUL.leapT; s.Z = -v.hop(u, 58); } };
    if (t < 2.35) { const u = v.seg(t, 0.95, 1.4); P.X = -170 - 70 * v.ease.inOut(u) + 8 * t; P.Y = 30 - 30 * u; P.dir = [u > 0 && u < 1 ? -1 : 1, 0]; leap(P, u); } else if (run < 1) { const a = v.lerp(Math.PI, 0.92 + th, v.ease.inOut(run)); P.X = Math.cos(a) * 252; P.Y = Math.sin(a) * 252; leap(P, v.seg(t, 3.45, 3.85)); } else { [P.X, P.Y] = at(250, 0.92); P.dir = [t < 4.8 ? -1 : 1, 0]; }
    const a1 = 2.62 - 0.84 * v.ease.out(v.seg(t, 2.5, 3.9)); [B.X, B.Y] = at(300, a1); B.dir = [t < 2.5 ? -1 : 1, 0]; if (t > 3.9) { B.st = 'fall'; B.t = t - 3.9; B.Z = -40 * B.t - 700 * B.t * B.t; if (B.Z < -340) B.st = 'out'; } if (t > 5.95) { const u = v.seg(t, 5.95, 6.55); [B.X, B.Y] = at(300, 2.62).map(q => q * u); B.Z = 60 * (1 - u) - v.hop(u, 150); B.st = u < 1 ? 'pop' : 'run'; B.t = t - 5.95; }
    S.pl = [P, B]; const pl = pw8Cast(v, S.pl.map(s => { const [x, y] = roulPt(s.X, s.Y, s.Z); return [x, y, { grounded: s.Z <= 0 }]; })), mood = t > 4 && t < 5.1 ? 'scared' : 'joy', was = [ROULA.cheer, ROULA.mood, ROULA.toss];
    ROULA.cheer = mood === 'scared' || t > 5.1 && t < 6.6 ? v.t - 0.5 : -9; ROULA.mood = mood; ROULA.toss = t < 1 ? 0 : -9;
    pw8Live(v, X0, Y0, k, S, pl, ROULA.S, () => { try { ROULA.scene(S); Quill.live(() => ROULA.world(S)); ROULA.top(S); } finally { [ROULA.cheer, ROULA.mood, ROULA.toss] = was; } });
    const say = (s, X, Y, Z, dy, col, z) => v.label(s, (roulPt(X, Y)[0] - X0) * k, (roulPt(X, Y)[1] - Y0) * k - dy, z, col); if (t > 1.02 && t < 1.8) say('HOP!', P.X, P.Y, 0, 34 + (t - 1) * 12, '#c8f0a0', 14); if (t > 4 && t < 4.9) say('WAAAH!', B.X, B.Y, 0, 26, '#8ab4ff', 15); if (t > 5 && t < 5.8) say('PHEW!', P.X, P.Y, 0, 32, '#ffd873', 14);
    pw8Dark(v, Math.max(v.seg(t, 6.7, 7), 1 - t / 0.3));
  },
});

/* ---------- 8-3 Slot Machine Run ---------- */

// 8-3, two moments: Pip's brake holds the orange reel for Bo, Bo's the blue one for Pip; then the jackpot carries both away
definePreview('Slot Machine Run', {
  blurb: 'Brake the giant reels for each other, then outrun the jackpot!',
  loop: 8.4, still: 1.5,
  draw(v, t) {
    const ctx = v.ctx, cut = 4.7, fade = 0.24, shot = [this.alley, this.ride], i = t < cut ? 0 : 1, left = (i ? 8.4 : cut) - t; shot[i].call(this, v, i ? t - cut : t);
    if (left < fade) { const k = v.ease.in(1 - left / fade); ctx.save(); ctx.beginPath(); ctx.moveTo(v.W + 30 - k * (v.W + 60), 0); ctx.lineTo(v.W + 40, 0); ctx.lineTo(v.W + 40, v.H); ctx.lineTo(v.W - k * (v.W + 60), v.H); ctx.closePath(); ctx.clip(); shot[1 - i].call(this, v, 0); ctx.restore(); }
  },
  state: o => Object.assign({ parts: [], brk: [0, 1].map(k => ({ k, on: false, lin: 1, hot: false })), jack: { state: 'none', x: -1e6, y: 0, reels: [] }, ball: { x: -1e6, y: 0 }, tray: { x: -1e6, y: 0, off: true }, dice: [], flood: null, ride: null, done: false, n: {} }, o),
  // a reel that stands still from a to b, one of its ledges at y
  reel(who, x, y0, v0, pics, n, y, t, a, b) { const gap = 126, y1 = 930, N = Math.ceil((y1 - y0) / gap) + 1, L = N * gap, on = t > a && t < b, u = y - y0 + gap - n * gap + (t < a ? v0 * (t - a) : t > b ? v0 * (t - b) : 0); return { type: 'reel', who, x, y0, y1, v: v0, gap, pics, k: on ? 0 : 1, u, held: on, n: N, L, led: Array.from({ length: N }, (_, i) => ({ pic: pics[i % pics.length], y: y0 - gap + (((u + i * gap) % L) + L) % L })) }; },
  alley(v, t) {
    const k = 0.36, X0 = 968, Y0 = 336, G0 = 660, yA = 634, yB = 604, A = this.reel(0, 1200, 240, 165, ['bar', 'bell', 'seven', 'bar', 'cherry'], 3, yA, t, 0.55, 2.98), B = this.reel(1, 1560, 210, -165, ['seven', 'bar', 'bell', 'bar', 'lemon'], 3, yB, t, 2.55, 4.25);
    const bo = pw8Way(v, t, [[0.2, 1064, G0], [0.55, 1098, G0], [1.1, 1186, yA, 74], [1.25, 1226, yA], [1.75, 1322, G0, 66], [2.3, 1392, G0]]), pip = pw8Way(v, t, [[1.35, 1040, G0], [1.7, 1096, G0], [2.2, 1186, yA, 74], [2.36, 1226, yA], [2.86, 1322, G0, 66], [3.24, 1440, G0], [3.68, 1548, yB, 80], [3.8, 1584, yB], [4.22, 1684, 570, 76], [4.5, 1716, 570]]);
    const st = this.state({ parts: [A, B] }); st.brk[0].on = A.held; st.brk[1].on = B.held; st.brk[0].lin = A.held ? 1 - (t - 0.55) * 0.34 : Math.min(1, 0.2 + Math.max(0, t - 2.98) * 0.8); st.brk[1].lin = B.held ? 1 - (t - 2.55) * 0.34 : 1;
    const pl = pw8Cast(v, [[pip[0], pip[1], { grounded: !pip[2] }], [bo[0], bo[1], { grounded: !bo[2] }]]); if (t < 1.35) pl[0].face = 1; if (t > 2.3) pl[1].face = 1; if (t > 4.4) { pl[0].pose = 'cheer'; pl[0].mood = 'happy'; }
    v.scene('slotalley', 250); pw8Live(v, X0, Y0, k, st, pl, SLOTA.S, () => { const was = SLOTA.ahead; SLOTA.ahead = () => {}; try { SLOTA.back(st); SLOTA.draw(st); for (const p of pl) drawPlayer(p); SLOTA.top(st); } finally { SLOTA.ahead = was; } });
    pw8Dark(v, 1 - t / 0.3);
  },
  ride(v, t) {
    const k = 0.36, tx = 7790 + t * 455, X0 = tx - 300, ty = slotTrayY(tx + 95), Y0 = v.lerp(slotTrayY(tx + 300), ty, 0.5) - 372, H1 = v.seg(t, 0.35, 0.5) * (1 - v.seg(t, 1.5, 1.8)), H2 = v.seg(t, 1.55, 1.7) * (1 - v.seg(t, 2.6, 2.9)), gates = [[277, 0, H1], [291, 1, H2], [305, 0, v.seg(t, 2.75, 2.9)], [317, 1, 0]].map(([x, who, h]) => ({ type: 'gate', who, x: x * T, w: 40, y0: T, y1: slotTrayY(x * T) + 6, ride: true, h: 1 - h, held: h > 0.1, k: 1 }));
    const st = this.state({ parts: gates, tray: { x: tx, y: ty, w: 190 }, ride: { over: false, dip: 0 }, flood: { x: tx, t } }); st.brk[0].on = H1 > 0.1 || t > 2.75; st.brk[1].on = H2 > 0.1; st.brk[0].lin = 1 - H1 * 0.4; st.brk[1].lin = 1 - H2 * 0.4;
    const pl = pw8Cast(v, [[tx + 134, ty], [tx + 58, ty]]); pl.forEach((p, i) => { p.vx = 0; p.face = 1; p.mood = 'happy'; p.tilt = Math.sin(t * 8 + i) * 0.06; if (!st.brk[i].on) p.pose = 'cheer'; });
    v.scene('slotchute', 300 + t * 90); pw8Live(v, X0, Y0, k, st, pl, SLOTA.S, () => { const was = SLOTA.ahead; SLOTA.ahead = () => {}; try { SLOTA.back(st); SLOTA.draw(st); SLOTA.flood(st, Cam.view()); SLOTA.trayDraw(st); for (const p of pl) drawPlayer(p); const f = SLOTA.flood, q = SLOTA.trayDraw; SLOTA.flood = SLOTA.trayDraw = () => {}; try { SLOTA.top(st); } finally { SLOTA.flood = f; SLOTA.trayDraw = q; } } finally { SLOTA.ahead = was; } });
    if (t > 0.2 && t < 1.9) { const c = v.ctx, s = 0.7 + 0.3 * v.ease.back(v.seg(t, 0.2, 0.5)); c.save(); c.globalAlpha = 1 - v.seg(t, 1.6, 1.9); c.translate(160, 40); c.scale(s, s); v.label('JACKPOT!', 0, 0, 27, '#ffd34a'); c.restore(); }
  },
});

/* ---------- 8-4 Coin Pusher ---------- */

// 8-4: the real coins (coinWorld) under two heroes who follow a script; worked out once, 30 pictures a second
function pw8Coins() {
  if (pw8Coins.f) return pw8Coins.f; const P = Object.assign({}, COIN), W = coinWorld(P), R = Brush.rng(5), F = [], M = COIN.mid, B = COIN.bed, push = { kind: 'push', x0: M - P.hw, x1: M + P.hw, y0: B - P.ph, y1: B + 1, vx: 0 };
  W.boxes.push({ kind: 'bed', x0: P.L, x1: P.R, y0: B, y1: B + 400 }, { kind: 'lip', x0: P.L, x1: P.L + 7, y0: B - P.lip, y1: B + 1 }, { kind: 'lip', x0: P.R - 7, x1: P.R, y0: B - P.lip, y1: B + 1 }, push);
  for (let i = 0; i < 74; i++) { const x = 344 + (i * 47) % 156 + R() * 3, y = B - 12 - Math.floor(i / 74 * 6) * 18; for (const d of [-1, 1]) W.add(M + d * (M - x), y, P.r); } for (let i = 0; i < 120; i++) W.step(1 / 120); const H2 = [0, 1].map(k => W.add(k ? 700 : 585, B - 120, P.hr, { kind: 'hero', m: P.hm, k, dir: k ? 1 : -1, st: 'run', t: 0 })); for (let i = 0; i < 60; i++) W.step(1 / 120); for (const q of W.b) q.vx = q.vy = 0;
  // [time, who, what, way]
  const S = [[0.5, 0, 'dash', -1], [1.1, 0, 'dash', -1], [0.7, 1, 'jump', 0], [1.02, 1, 'stomp', 1], [1.75, 1, 'dash', 1], [1.7, 0, 'run', 1], [2.35, 1, 'run', -1], [2.5, 0, 'jump', 1], [2.85, 0, 'stomp', -1], [3.35, 0, 'dash', -1], [3.7, 1, 'dash', -1], [4.2, 1, 'dash', -1], [4.3, 0, 'run', 1], [4.8, 1, 'jump', 1], [5.12, 1, 'stomp', 1], [5.5, 0, 'dash', -1], [5.9, 1, 'dash', 1], [6.2, 0, 'dash', -1]].sort((a, b) => a[0] - b[0]);
  const n = [0, 0]; let drop = 0; for (let i = 0; i < 840; i++) {
    const t = i / 120, x = M + Math.sin(t / 5.4 * 6.2832) * -P.amp; push.vx = (x - (push.x0 + P.hw)) * 120; push.x0 = x - P.hw; push.x1 = x + P.hw; if ((drop += 1 / 120) > 0.17) { drop = 0; W.add(M + Math.sin(t * 0.9) * 105, 92, P.r, { vy: 60 }); }
    while (S.length && S[0][0] <= t) { const [, k, what, d] = S.shift(), s = H2[k]; if (s.st === 'stun') continue; s.t = 0; s.want = d; if (d) s.dir = d; s.st = what === 'jump' ? 'run' : what; if (what === 'jump') s.vy = -575; s.m = what === 'dash' ? P.dashM : what === 'stomp' ? 30 : P.hm; }
    for (const s of H2) { s.t += 1 / 120; const land = s.sup && s.t > 0.1; if (s.st === 'dash') { s.vx = s.dir * P.dashV; if (s.t > 0.22) { s.st = 'run'; s.want = 0; s.m = P.hm; } } else if (s.st === 'stomp') { s.vy = s.t < 0.08 ? -60 : P.stompV; if (land) { s.st = 'run'; s.m = P.hm; s.vy = -100; const w = s.want; s.want = 0; s.boom = i; for (const q of W.b) { const dx = q.x - s.x, dy = q.y - s.y - 6, d = Math.hypot(dx, dy); if (q.kind === 'hero' || d > P.stompR) continue; const f = 1 - d / P.stompR; q.vx += (dx / (d || 1) * 230 + w * 330) * (0.25 + f * 0.8); q.vy -= 130 + 290 * f; } } } else if (s.st === 'stun') { if (s.t > 0.55) s.st = 'run'; } else s.vx += clamp((s.want || 0) * 200 - s.vx, -16, 16); s.x = clamp(s.x, P.L + 26, P.R - 26); }
    W.step(1 / 120); const [a, b] = H2, dx = b.x - a.x; if (Math.abs(dx) < 32 && Math.abs(b.y - a.y) < 26) for (const [s, o] of [[a, b], [b, a]]) if (s.st === 'dash' && (o.x - s.x) * s.dir > 0 && o.st !== 'dash') { o.st = 'stun'; o.t = 0; o.m = P.hm; o.vx = s.dir * 330; o.vy = -300; s.st = 'run'; s.want = 0; s.m = P.hm; o.bonk = i; }
    for (const q of W.b.slice()) if (q.kind !== 'hero' && q.y > B + 90) { n[q.x < M ? 0 : 1]++; W.drop(q); } if (i % 4 === 0) F.push({ x, c: W.b.filter(q => q.kind === 'coin').map(q => [q.x, q.y, q.a, q.id]), h: H2.map(s => ({ x: s.x, y: s.y + P.hr, st: s.st, t: s.t, vx: s.vx, dir: s.dir, air: !s.sup, boom: i - (s.boom === undefined ? -999 : s.boom), bonk: i - (s.bonk === undefined ? -999 : s.bonk) })), n: n.slice() });
  }
  return (pw8Coins.f = F);
}
definePreview('Coin Pusher', {
  blurb: 'Stand on the shelf and shove an avalanche of coins over your own edge!',
  loop: 7, still: 2.95,
  draw(v, t) {
    const c = v.ctx, F = pw8Coins(), n = Math.min(F.length - 1, Math.floor(t * 30)), f = F[n], old = F[Math.max(0, n - 24)], k = 0.42, X0 = 219, Y0 = 98, X = x => (x - X0) * k, Y = y => (y - Y0) * k;
    const S = this.st || (this.st = { place: 'palace', towers: [], tilt: 0, bell: null, P: Object.assign({}, COIN, COIN_ROUNDS.palace.P), fill: [[], []], show: [30, 30], gain: [{ n: 0, t: 9 }, { n: 0, t: 9 }], stat: { dashes: [9, 9], stomps: [9, 9] } }), add = [0, 1].map(i => f.n[i] - old.n[i]);
    S.t = t; S.pts = f.n.map(q => q + 30); if (t < 0.1) S.show = S.pts.slice(); S.push = { x: f.x, dir: f.x < (F[n - 1] || F[1]).x === n > 0 ? -1 : 1 }; S.w = { b: f.c.map(q => ({ kind: 'coin', x: q[0], y: q[1], a: q[2], id: q[3] })), big: [] }; S.gain = add.map(q => ({ n: q > 2 ? q : 0, t: 0.5 })); S.pl = f.h.map((s, i) => ({ k: i, x: s.x, y: s.y, dir: s.dir, st: s.st, t: s.t, sq: 0, vx: s.vx, ghost: 0 }));
    const pl = pw8Cast(v, f.h.map(s => [s.x, s.y + COIN.hr, { grounded: !s.air, face: s.dir }])), was = [COINA.glad, COINA.mood]; COINA.glad = add[0] + add[1] > 9 ? v.t : -9; COINA.mood = 'joy';
    pw8Live(v, X0, Y0, k, S, pl, COINA.S, () => { try { COINA.scene(S); COINA.world(S); COINA.top(S); } finally { [COINA.glad, COINA.mood] = was; } });
    for (const s of f.h) { if (s.boom < 36) { const u = s.boom / 36; c.strokeStyle = `rgba(255,236,180,${1 - u})`; c.lineWidth = 3 * (1 - u) + 0.5; v.circle(X(s.x), Y(s.y), 8 + u * 38); c.stroke(); } if (s.bonk < 60) { c.save(); c.translate(X(s.x), Y(s.y) - 34 - s.bonk * 0.1); const z = 1 + Math.max(0, 1 - s.bonk / 12) * 0.5; c.scale(z, z); v.label('BONK!', 0, 0, 17, '#fff3dc'); c.restore(); } }
    pw8Dark(v, Math.max(v.seg(t, 6.75, 7), 1 - t / 0.2));
  },
});
