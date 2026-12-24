/* Pip & Bo - Level previews for World 28 Pyramid Sands (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw28. The whole file is skipped when the preview engine isn't loaded yet.
   Each level's preview sits between its own BEGIN/END lines (helpers pw28b = boulder run, pw28t = tomb torch,
   pw28s = sliding stones). */
'use strict';

/* ---------- played clips (28-2, 28-3 and 28-4) ----------
   These cards show the real level: a few moments of it, played by its own rules with the keys the two pressed (recorded with
   tools/w28/cards.js) and drawn by its own painters. A round of its own is lent to the game for as long as a frame takes. The pictures are
   painted small and kept apart, by the helpers in the background that World 3's cards have (pw3Hand and the rest in world3.js: a card R is
   entered in their list PW3). Until everything is there the card shows the land (`wait`) and three dots, then a still picture, then it plays.
   A clip = { at (where: read by the card's `begin`), seed, n (ticks), skip (ticks played before the card shows it), keys: 'ticks.Pip.Bo ...'
   (base 36, the bits of PW28_K) }. */
const PW28_K = ['left', 'right', 'up', 'down', 'act', 'jump'];
const PW28_SHOW = {
  'Camel Race': {
    wait: 'cmdusk',
    begin(M, st, q) { // at: [stage, x, speed, how far off the great snake is]. Both on the sand, one a little behind the other
      const [stage, x, s, worm] = q.at, c = PW28_SHOW.stages[stage] || (PW28_SHOW.stages[stage] = {}); M.setup(st); G.match = { phase: 'live', round: stage + 1, wins: [0, 0] }; M.testStage = stage; try { M.resetRound(stage + 1, { wins: [0, 0] }); } finally { delete M.testStage; }
      if (c.land) Object.assign(st.c, c); else for (const k of ['land', 'deco', 'f']) c[k] = st.c[k]; // (the same land every time round: its pieces are painted once)
      st.R.forEach((D, i) => { D.x = x - (i ? 0 : 120); D.y = M.test.H(st.c, D.x); D.s = D.vx = s; D.bag = 2; }); if (worm) { st.wormN = 1; st.worm = { x: x + worm, t: 1, v: 640, h: 60 }; } M.seat(st, 0); M.lens(st); Object.assign(Cam.cfg, worm ? { zoom: 0.84, min: 0.74, pad: [120, 96], low: 110 } : { zoom: 1.12, min: 0.86, pad: [120, 96], low: 96 }); Cam.settle();
    },
    draw(M) { M.backdrop(); Cam.apply(); M.back(); M.draw(); for (const p of G.players) drawPlayer(p); M.drawTop(); drawParticles(); },
  },
  'Tomb Torch Explorers': {
    wait: 'brtombs',
    begin(M, st, q) { G.match = null; M.setup(st, G.level); M.from(st, q.at[0]); st.mark = 9; },
    draw(M, st) { const z = Lens.z, y = Lens.y, k = st.ride ? 1.1 : 1.16; Lens.z = z * k; Lens.y = y + (1 - 1 / k) * H / z * 0.3; ctx.save(); M.backdrop(); ctx.restore(); M.draw(); M.drawTop(); drawParticles(); TOMB.show.words(st); Lens.z = z; Lens.y = y; },
  },
  // this one runs on the game's own engine (tiles, stones, pickups), so it gets a level of its own each time
  'Sliding Stone Puzzle': {
    engine: true, wait: 'ssdig',
    begin(M, st, q) {
      const [part, x] = q.at, { F2, F5, ROOF } = SSP, L = G.level = parseLevel(roomDef(LEVELS.find(l => l.name === 'Sliding Stone Puzzle'), 0)), done = (...ids) => { for (const id of ids) { const s = st.S.find(o => o.id === id), h = SSP.homes.find(o => o.id === id); M.put(s, '.'); Object.assign(s, { home: true, lit: 1, tx: h.x, ty: h.y - s.w, X: h.x * T, Y: (h.y - s.w) * T }); if (h.sink) { s.mode = 'sink'; s.sink = 1; s.m.off = true; } else { M.put(s, '%'); Movers.to(s.m, s.X, s.Y); } } }, stand = y => G.players.forEach((p, i) => Object.assign(p, { x: (x + 1.2 - i * 1.4) * T, y: y - PH, vx: 0, vy: 0, grounded: true, alive: true })); for (const l of [Movers, Pickups, Pools]) l.reset(); G.match = null; G.safe = [null, null]; G.spawnPts = L.spawns.map(o => ({ ...o })); M.setup(st, L); st.hello = true; st.crash = 9; st.part = 9;
      if (part === 'hall') { done('sun', 'eye'); stand(F2 * T); } else if (part === 'sand') { stand(F2 * T); }
      else { done('left', 'right', 'day', 'night'); Object.assign(st, { sand: 40, level: SSP.F4 * T + 24, shut: 1, geyser: 21, capped: true, face: [1, 1], hands: 9, said: true, tip: 1 }); Movers.to(st.hand, st.hand.x, F5 * T - 16); st.hand.off = false; stand(F5 * T - 16); }
      Cam.reset();
    },
    draw(M) { M.backdrop(); Cam.apply(); M.back(); drawSigns(G.level); M.draw(); for (const p of G.players) drawPlayer(p); M.drawTop(); drawParticles(); },
  },
  stages: [],
};
const PW28_CLIPS = {
  'Camel Race': [
    { at: [0,4900,480], seed: 4, n: 420, keys: '1.w.w 1.0.0 1.4g.4g 15.0.0 23.0.8 13.0.0 1.28.0 4.0.0 40.0.8 1.0.4g 42.0.0 1.0.28 1.0.0 1.8.0 18.8.8 27.0.8 6.0.0 1.0.28 7.0.0 1.4g.0 26.0.0 1.8.0 1.8.4g 21.8.0 2.0.0 1.0.4g 81.0.0 1.4g.0 53.0.0 1.4g.0 27.0.0' },
    { at: [1,3250,470], seed: 1, n: 420, keys: '22.0.8 21.8.8 1.8.0 25.0.0 21.8.0 144.0.0 1.0.4g 75.0.0 1.28.0 2.0.0 21.8.0 68.0.0 9.8.0 1.8.4g 8.8.0' },
    { at: [4,2900,440,-200], seed: 1, n: 440, keys: '1.w.0 1.0.0 1.4g.0 40.0.0 1.0.4g 1.0.0 1.0.4g 1.0.0 1.0.4g 18.8.0 1.8.4g 5.8.0 85.0.0 16.0.8 1.4g.8 7.0.8 9.0.0 1.0.4g 14.0.0 18.0.8 17.0.0 5.8.0 1.2g.0 16.8.0 39.0.0 18.0.8 5.0.0 1.4g.0 18.0.0 1.0.4g 5.0.0 26.8.0 65.0.0' },
  ],
  'Sliding Stone Puzzle': [
    { at: ["hall",40.4], seed: 1, skip: 36, n: 576, keys: '180.2.2 31.0.0 1.4h.1 19.x.1 8.x.2 1.w.2 11.w.0 3.0.0 23.2.0 8.0.0 7.2.0 19.2.2 1.2.4i 39.2.y 39.2.2 1.2.4i 39.2.y 39.2.2 1.2.4i 39.2.y 39.2.2 1.2.4i 27.2.y' },
    { at: ["sand",139], seed: 1, skip: 1116, n: 1368, keys: '1.0.2 6.1.2 1.1.4i 16.1.y 4.0.y 13.2.y 5.0.y 1.2.y 19.2.2 1.4i.2 39.y.2 15.2.2 9.2.1 14.2.0 116.1.0 27.0.0 4.2.1 3.0.1 1.4h.1 39.x.1 16.1.1 2.0.1 3.2.1 4.2.0 2.0.2 1.4h.2 10.x.2 5.x.0 1.x.4h 23.x.x 5.1.x 3.0.x 8.2.x 16.2.1 1.0.1 2.0.0 1.0.2 13.1.2 5.0.2 1.4i.2 4.y.2 3.y.0 15.y.1 6.y.0 1.y.4h 10.y.x 27.2.x 2.2.w 5.2.2 2.0.2 3.1.2 18.2.2 4.2.0 14.2.1 6.2.0 1.2.4i 39.2.y 34.2.2 3.2.0 2.2.1 87.2.2 3.0.2 16.1.2 5.0.2 6.2.2 2.0.2 1.4i.2 34.y.2 3.w.2 2.x.2 29.1.2 3.0.2 15.2.2 2.0.2 4.0.0 1.4h.1 13.x.1 6.x.0 1.x.4i 19.x.y 1.1.y 2.0.y 11.2.y 1.1.y 3.1.w 2.1.x 29.1.1 3.1.0 15.1.2 6.1.0 1.1.4h 39.1.x 1.1.1 2.1.0 10.1.2 78.1.1 179.0.0 5.2.2 4.0.2 1.4h.2 1.x.2 3.x.0 16.x.1 5.x.0 6.x.2 2.x.0 1.x.4h 5.x.x 2.0.x 12.2.x 15.1.x' },
    { at: ["hands",152.4], seed: 1, skip: 24, n: 672, keys: '1.x.y 565.1.2 30.2.2 1.4i.2 11.2.2 1.2.4i 36.2.2 1.2.4i 26.2.y' },
  ],
  'Tomb Torch Explorers': [
    { at: ["hall"], seed: 1, skip: 504, n: 840, keys: '1.1.2 7.0.2 1.28.2 10.0.2 1.0.2a 18.0.2 1.0.4i 13.0.x 30.0.w 43.0.0 18.0.2 1.0.4i 1.0.x 1.0.y 1.0.35 12.0.x 28.0.w 39.0.0 1.0.2 7.0.0 1.0.28 92.2.2 1.2.4i 33.2.y 1.4i.y 9.y.y 29.y.2 5.y.0 9.2.0 8.2.2 1.2.2a 11.2.2 1.0.2 1.0.4i 12.0.x 1.2.x 11.2.w 1.4i.w 13.x.w 5.w.w 25.w.0 18.0.0 25.0.2 1.2.0 7.0.0 1.28.28 65.2.2 1.2.4i 13.2.x 30.2.w 2.2.0 1.4i.0 13.x.0 30.w.0 43.0.0 1.2.0 7.0.0 1.28.0 59.0.0 1.28.0 1.0.0 4.0.2 12.2.2' },
    { at: ["king"], seed: 1, skip: 156, n: 491, keys: '20.1.2 9.1.0 462.0.0' },
    { at: ["king"], seed: 1, skip: 2436, n: 2736, keys: '20.1.2 9.1.0 487.0.0 12.2.2 16.2.0 1.1.0 24.0.0 244.1.1 21.1.0 1.2.4g 14.0.w 1.4g.w 28.w.w 15.w.0 29.0.0 1.0.28 219.2.2 48.2.0 1.1.0 145.0.0 1.0.28 392.1.1 50.1.0 1.2.0 367.0.0 7.0.2 8.0.0 1.0.28 128.0.0 1.0.28 14.2.2 25.2.0 107.0.0 46.2.0 1.2.28 120.0.0 131.2.2' },
    { at: ["ride"], seed: 1, skip: 528, n: 888, keys: '27.2.0 8.0.0 1.28.0 222.0.0 36.0.2 115.0.0 1.0.28 30.0.1 189.0.0 41.1.0 19.1.1 3.1.0 8.1.2 12.2.2 2.0.2 5.0.0 1.0.1 1.28.1 9.0.1 41.0.0 7.0.2 1.2.2 1.2.2a 72.2.0 6.0.0 30.0.2' },
  ],
};
const pw28Keep = o => { const d = Object.getOwnPropertyDescriptors(o); return () => { for (const k of Object.keys(o)) if (!(k in d)) delete o[k]; for (const k in d) if ('value' in d[k]) o[k] = d[k].value; }; };
const pw28Rng = q => () => { q ^= q << 13; q >>>= 0; q ^= q >> 17; q ^= q << 5; q >>>= 0; return q / 4294967296; };
function pw28Card(name) {
  const id = '28|' + name; if (PW3[id]) return PW3[id]; const def = LEVELS.find(l => l.name === name), L = parseLevel(roomDef(def, 0)), M = MODES[def.mode], maps = [new Map(), new Map(), new Map()]; let at = 0; // (maps: sprites, pictures of Lens, dunes)
  const clips = PW28_CLIPS[name].map(q => { const keys = q.keys.split(' ').map(s => s.split('.').map((x, i) => parseInt(x, i ? 36 : 10))), r = Object.assign({}, q, { keys, from: at }); at += (q.n - (q.skip || 0)) * DT; return r; });
  const R = { name, world: def.world, M, show: PW28_SHOW[name], clips, loop: at, maps, land: { clear() {} }, jobs: new Map(), wait: 0, hand: null, whole: false, done: false, off: 0, last: -1, seen: 0, tried: 0, scout: null, play: pw28Round(L, M) };
  R.pics = { get size() { return maps[0].size + maps[1].size; }, clear() { maps.forEach(m => m.clear()); R.play.lens = null; } }; return (PW3[id] = R);
}
const pw28Round = (L, M) => ({ k: -1, n: 0, cam: null, lens: null, G: { level: L, lmode: M, mst: {}, match: null, mode: 'play', manual: true, cpuOn: [false, false], players: [makePlayer(0), makePlayer(1)], particles: [], spawnPts: [], shake: 0, clock: 0, tickN: 0, introT: 0, time: 0, falls: 0, slow: 1, freeze: 0, room: 0, camX: 0 } });
// fn runs with the round P in the place of the game's own
function pw28Lend(c, R, P, v, fn) {
  const nil = () => {}, ask = key => { // (without helpers, and for what they don't know: a picture or two a frame)
    if (!PV.paced) return false; if (Painters.can && !PW3_HANDS.off) { const q = pw3Ask(R, key); if (q) return q; } const now = performance.now(); if (now <= PV.until && R.made++ < 3 || now - (R.madeAt || 0) > 200) { R.madeAt = now; return false; } R.wait++; return true; // (five a second even where no frame has time to spare, or the card would wait for ever)
  };
  const own = [[G, P.G], [Cam, Object.assign({ art: () => 1 }, P.cam)], [Lens, Object.assign({}, P.lens, { _pics: R.maps[1], _px: 0, _res: 1, most: 9e7 })], [Slope, { map: R.maps[2], max: 60 }], [Quill, { opens: false, scouting: false, later: () => false }], [Painters, { on: false, ask }], [Sfx, { muted: true }], [Loading, { unseen: true }],
    [Lumen, { on: () => false, marked: false, mark: nil, look: nil, lamp: nil, warp: nil, flash: nil }], [HUD, { chapter: nil, say: nil, count: nil }], [Backdrop, { draw: name => { ctx.save(); ctx.scale(W / v.W, W / v.W); v.scene(name, (G.lmode === MODES.stonepuzzle ? Cam.x - 3600 : Cam.x) * v.W / W * 0.9, { y: -4 }); ctx.restore(); } }], [Movers, P.movers || {}], [Pickups, P.pickups || {}], [Pools, P.pools || {}]], back = own.map(([o]) => pw28Keep(o)), g = ctx;
  own.forEach(([o, q]) => { const d = Object.getOwnPropertyDescriptors(o); for (const k in q) if (!d[k] || 'value' in d[k]) o[k] = q[k]; }); ctx = c; R.wait = R.made = 0;
  try { return artSmall(R.maps[0], W, fn); } finally { ctx = g; for (const k in P.G) P.G[k] = G[k]; P.cam = Object.assign({}, Cam); P.lens = Object.assign({}, Lens); P.movers = Object.assign({}, Movers); P.pickups = Object.assign({}, Pickups); P.pools = Object.assign({}, Pools); back.forEach(f => f()); }
}
function pw28Play(R, P, k, n) { // the round P of clip k, n ticks in
  const q = R.clips[k]; if (P.k !== k || n < P.n) { P.k = k; P.n = P.i = 0; P.left = q.keys[0][0]; P.rnd = pw28Rng(q.seed); G.particles = []; G.shake = G.clock = G.time = G.tickN = 0; Cam.reset(); G.mst = {}; R.show.begin(R.M, G.mst, q); }
  const rnd = Math.random, from = P.n; while (P.n < n) {
    while (P.left <= 0 && P.i < q.keys.length - 1) P.left = q.keys[++P.i][0]; P.left--; P.n++; const m = q.keys[P.i]; if (!R.show.engine) { G.time += DT; G.tickN++; Cam.step(DT); }
    for (const p of G.players) { const b = m[p.id + 1]; PW28_K.forEach((k2, i) => { p.input[k2] = !!(b >> i & 1); }); p.pendingAct = !!(b & 64); p.pendingJump = !!(b & 128); }
    Math.random = P.rnd; try { if (R.show.engine) step(DT); else R.M.step(DT); } finally { Math.random = rnd; } G.clock += DT; G.freeze = 0;
  } if (P.n - from > 40) G.particles = []; else if (P.n > from) updateParticles((P.n - from) * DT);
}
function pw28Draw(c, w, h, R, P, t, v) {
  let k = R.clips.length - 1; while (k && t < R.clips[k].from) k--; const q = R.clips[k];
  pw28Lend(c, R, P, v, () => { pw28Play(R, P, k, Math.min(q.n, (q.skip || 0) + Math.round((t - q.from) / DT) + 1)); c.save(); c.scale(w / W, h / H); if (G.shake > 0) c.translate((Math.random() - 0.5) * G.shake * 12, (Math.random() - 0.5) * G.shake * 12); R.show.draw(R.M, G.mst); c.restore(); });
  return [t - q.from, (q.n - (q.skip || 0)) * DT - (t - q.from)];
}
// goes through the whole loop ahead of time on one pixel, so that everything is there when the card starts to move: once to ask, once to collect
function pw28Scout(R) {
  const Q = R.scout || (R.scout = { P: pw28Round(R.play.G.level, R.M), t: 0, turn: 0 }), v = Q.v || (Q.v = pvKit(document.createElement('canvas').getContext('2d'))); if (!Q.turn && !Q.t) { v.ctx.canvas.width = v.ctx.canvas.height = 1; v.setWorld(R.world); }
  const was = PV.busy; PV.busy = false; pw28Draw(v.ctx, v.W, v.H, R, Q.P, Q.t, v); const sky = PV.busy; PV.busy = was; if (sky || R.wait && Q.turn) return; Q.t += 0.25; if (Q.t < R.loop) return; Q.t = 0; if (Q.turn++) { R.done = true; R.scout = null; pw3Free(R); R.jobs.clear(); }
}
function pw28Show(v, name, t, still) {
  const R = pw28Card(name), c = v.ctx, now = performance.now(), veil = (col, a) => { if (a > 0.01) { c.save(); c.globalAlpha = Math.min(1, a); c.fillStyle = col; c.fillRect(0, 0, v.W, v.H); c.restore(); } }; R.seen = now;
  const at = q => { const [a, b] = pw28Draw(c, v.W, v.H, R, R.play, q, v); veil('#fff2d8', Math.max(1 - a / 0.22, 1 - b / 0.12)); }; if (!PV.paced) { at(t); return; } // (from one moment to the next: a quick flash)
  const moves = R.last >= 0 && t !== R.last, help = Painters.can && !PW3_HANDS.off, dots = () => { v.scene(R.show.wait, 200); veil('#241917', 0.25); for (let i = 0; i < 3; i++) v.fillCircle(v.W / 2 + (i - 1) * 13, v.H / 2, 3.4, Brush.a('#f3ead2', 0.14 + 0.2 * Math.max(0, Math.sin(now / 260 - i)))); }; R.last = t;
  if (R.done) { if (R.off === null) R.off = t - still; at((((t - R.off) % R.loop) + R.loop) % R.loop); return; }
  R.off = null; const others = help && R.whole && Object.values(PW3).some(q => !q.whole && !q.hand && now - q.seen < 500); if (R.whole && (!moves || others)) pw3Free(R); else pw3Hand(R); if (help && !R.hand && !R.whole) { dots(); PV.busy = true; return; } // (its turn will come. First a still picture for every card, then the rest)
  if (!R.whole && now - R.tried < 160) { dots(); PV.busy = true; return; } R.tried = now; // (looking what has come in is a whole picture's work: not in every frame)
  const was = PV.busy; PV.busy = false; at(still); const sky = PV.busy; PV.busy = was; if (R.wait || sky) { if (!R.whole) dots(); PV.busy = true; } else if (!R.whole) { R.whole = true; R.since = now; } if (R.whole) { veil('#fff2d8', 1 - (now - R.since) / 250); if (now - R.since < 260) PV.busy = true; }
  if (moves && R.whole && (!help || R.hand)) for (let i = 0; i < 2 && !R.done && (!i || performance.now() < PV.until); i++) pw28Scout(R);
}

if (typeof definePreview === 'function') {
  // ----- BEGIN 28-1 Rolling Boulder Run preview -----
  // Three pictures, drawn by the level itself (its halls, its egg and its boulder): Bo pulls the lever and Pip throws the
  // egg over a floor that falls away, the boulder grows legs, and the coffin ride with the beetle right behind.
  let pw28bC = null;
  const pw28bRun = (v, st, x, y, K, fn) => { const lamp = Lumen.lamp; Lumen.lamp = () => {}; try { v.game(() => { ctx.save(); ctx.scale(K, K); ctx.translate(-x, -y); fn(MODES.boulderrun, { x, y, w: v.W / K, h: v.H / K }); ctx.restore(); }); } finally { Lumen.lamp = lamp; } };
  const pw28bStones = (M, x, y, u, n, dir) => { for (let i = 0; i < n; i++) { const a = -0.4 - (i * 0.618 % 1) * 2, s = 170 + (i * 67) % 260, X = x + (Math.cos(a) * s + dir * 190) * u, Y = Math.min(y - 7, y - 90 + Math.sin(a) * s * 1.5 * u + 620 * u * u), r = 8 + i % 4 * 4; ctx.save(); ctx.translate(X, Y); ctx.rotate(i + u * 8 * dir); ctx.fillStyle = '#5a2a20'; ctx.fillRect(-r, -r * 0.8, r * 2, r * 1.6); ctx.fillStyle = i % 2 ? '#e8bc80' : '#c0834e'; ctx.fillRect(-r + 2, -r * 0.8 + 2, r * 2 - 4, r * 1.6 - 4); ctx.restore(); } };
  definePreview('Rolling Boulder Run', {
    blurb: 'Grab the golden egg and RUN! A giant boulder wants it back.',
    loop: 10.2, still: 2.42,
    draw(v, t) {
      const e = v.ease, S = (a, b) => v.seg(t, a, b), c = pw28bC || (pw28bC = brBuild()), K = 0.5, hs = 1.45, up5 = [[-9, -33], [9, -33]]; v.t = t;
      if (t < 3.9) {
        // the long hall: the door goes up, the egg flies over the falling floor, the boulder comes through the wall
        const F = 1000, hit = 2.15, run = Math.max(0, t - 1.25) * 262, px = Math.min(3040, 2790 + t * 330) + run, bx = t < 1.15 ? 2925 : 2925 + (t - 1.15) * 268, camX = v.lerp(2640, 3150, e.inOut(S(0.9, 3.7))), sh = S(1.2, 2.1) * 3 + Math.max(0, 1 - Math.abs(t - hit) * 4) * 9, camY = F - 298 + Math.sin(t * 61) * sh * 0.5, X = t < hit ? 2300 + t * 318 : 2984 + (t - hit) * 262, thr = S(1.95, 2.6);
        const door = c.T.find(q => q.kind === 'door' && q.part === 2), L = door.lever, J = S(2.36, 3.0) * (1 - S(2.999, 3)), jy = Math.sin(J * 3.1416) * 96, J2 = S(2.62, 3.24) * (1 - S(3.239, 3.24)), jy2 = Math.sin(J2 * 3.1416) * 90; L.k = e.out(S(0.35, 0.75)); door.up = e.inOut(S(0.6, 1.25)); door.gone = t > hit; const st = { pv: true, part: 2, c, H: [{ x: px }, { x: bx }] };
        v.scene('brhall', (camX - 2640) * K * 0.9 + 60, { y: -6 });
        pw28bRun(v, st, camX + Math.sin(t * 47) * sh, camY, K, (M, V) => {
          M.gateArt(st, door, t); for (const s of c.S) if (s.part === 2 && s.y0 === F && s.x1 > V.x && s.x0 < V.x + V.w && s.kind !== 'ledge') { if (s.kind !== 'crumb') { M.floorArt(s, V); continue; } const w = Math.max(0, t - 2.5 - (s.x0 - 3303) / 92 * 0.2), y = s.y0; s.sk = w > 0 && w < 0.3 ? w : 0; ctx.save(); ctx.translate(0, w > 0.3 ? 900 * (w - 0.3) ** 2 : 0); M.crumbArt(s, t); ctx.restore(); } M.leverArt(st, L, t);
          const B = { x: X, y: F - BRR.r - Math.sin(S(2.95, 3.9) * 3.1416) * 60, a: X / BRR.r, d: 1, eyes: 1, mood: 'mad', m: 'roll' }; M.ballArt(st, B, t); if (t > hit) pw28bStones(M, 3123, F, t - hit, 16, 1);
          v.hero(1, bx, F - jy2, { s: hs, face: 1, vx: t < 1.15 ? 0 : 290, air: jy2 > 2, mood: t < 1.15 ? 'fierce' : 'scared', hands: t < 0.95 ? [[clamp((L.x + Math.sin(-0.62 + L.k * 1.3) * 40 - bx) / 1.3, -16, 16), -20], [clamp((L.x + Math.sin(-0.62 + L.k * 1.3) * 40 - bx) / 1.3 + 4, -16, 16), -22]] : thr >= 1 ? up5 : null, shadow: false });
          v.hero(0, px, F - jy, { s: hs, face: 1, vx: t > 0.76 && t < 1.25 ? 0 : 290, air: jy > 2, mood: t < 1.25 ? 'happy' : 'scared', hands: thr <= 0 ? up5 : null, shadow: false });
          const ex = v.lerp(px, bx, thr), ey = F - 57 - (thr < 1 ? jy * (1 - thr) : 0) - jy2 * thr - Math.sin(thr * 3.1416) * 90; M.eggArt(ex, ey, thr > 0 && thr < 1 ? thr * 6.28 : 0, 1, t); });
        if (t > 1.2 && t < 2.1) v.label('RUN!', 160, 46 + Math.sin(t * 30) * 1.5, 30, '#ffb84a'); if (t > hit && t < hit + 0.6) { v.label('CRASH!', Math.max(64, (3123 - camX) * K), 40, 24, '#ffe0a0'); v.puff((3123 - camX) * K, 134, v.seg(t, hit, hit + 0.6)); } if (t > 0.45 && t < 1.1) v.label('Pull!', (L.x - camX) * K, 84, 12, '#a8d4ff');
      } else if (t < 6.7) {
        // the old tombs: the boulder has legs, and the mummy runs too
        const u = t - 3.9, F = c.tomb.y, wake = 1.15, k = Math.max(0, u - wake), cx = 8092 - Math.min(u, wake) * 10 - k * k * 40 - k * 175, camX = cx - 452, camY = F - 298 + (k > 0 ? Math.sin(t * 50) * 1.6 : 0), hx = cx - 262 - S(4.9, 6.6) * 46 + Math.min(u, wake) * 10, st = { pv: true, part: 4, c: Object.assign({}, c, { foot: { y: F } }), H: [{ x: hx }, { x: hx }] }, turn = u < 0.9;
        const B = { x: cx, y: F - BRR.r, a: -1.2, d: -1, eyes: 1, jaw: k > 0 ? 0.35 : 0, mood: 'mad', legs: Math.min(6, Math.floor(u / 0.14)), open: v.seg(u, 0.9, wake), m: u < wake ? 'wake' : 'crawl', walk: (8092 - cx) * 1.25 }; v.scene('brtombs', 700 + (cx - 8092) * K * 0.5, { y: -4 });
        const mx = 7990 - Math.max(0, u - 0.75) * 330;
        pw28bRun(v, st, camX, camY, K, (M, V) => {
          for (const q of c.T) if (q.kind === 'coffin' && q.part === 4 && q.x > V.x - 80 && q.x < V.x + V.w + 80) M.coffinArt(st, Object.assign({}, q, { st: 0, mum: false }), t); for (const s of c.S) if (s.part === 4 && s.kind === 'floor' && s.x1 > V.x && s.x0 < V.x + V.w) M.floorArt(s, V);
          if (u < wake) B.y -= Math.max(0, Math.sin(v.seg(u, 0.15, 0.9) * 3.1416)) * 12; else B.y = F - 96; M.beast({ B, c: st.c }, t);
          if (u > 0.75) M.mummyArt({ x: mx, y: F, d: -1, s: 0.95, vy: 0, t: 1, id: 3 }, t);
          const wx = u < 0.95 ? 0 : 240; for (const [id, dx] of [[0, 0], [1, -58]]) v.hero(id, hx + dx, F, { s: hs, face: turn ? 1 : -1, vx: wx, air: false, mood: u > 0.4 ? 'scared' : 'happy', hands: id ? up5 : null, shadow: false }); M.eggArt(hx - 58, F - 57, 0, 1, t); });
        if (u > 0.35 && u < 1.3) v.label('It has LEGS?!', 116, 50, 20, '#d8ffb0'); if (u > 1.4 && u < 2.1) v.label('Eeek!', (mx - camX) * K, 100, 13, '#fff4d0');
      } else {
        // the coffin ride: both hop together over the gap, then duck, with the beetle right behind
        const u = t - 6.7, x = 8600 + u * 372, T = X => c.track(X), arc = (X, a, b, h) => (X > a && X < b ? Math.sin((X - a) / (b - a) * 3.1416) * h : 0), hy = arc(x, 8750, 9235, 150), y = T(x) - hy, slope = Math.atan((T(x + 20) - T(x - 20)) / 40), air = hy > 1, rot = slope + (air ? (x < 8992 ? -0.24 : 0.2) * Math.min(1, hy / 70) : 0), low = x > 9560 && x < 9790, S1 = { x, y, rot, m: 'ride', t: 0 }, camX = x - 330, camY = T(x + 70) - 214 - hy * 0.72;
        const st = { pv: true, part: 6, c, sl: S1, H: [] }, bX = x - 292 + Math.sin(u * 3) * 12, bJ = arc(bX, 8740, 9260, 170), B = { x: bX, y: T(bX) - 96 - bJ, rot: Math.atan((T(bX + 60) - T(bX - 60)) / 120), d: 1, eyes: 1, jaw: 0.3 + 0.4 * Math.max(0, Math.sin(u * 5)), mood: 'mad', m: 'crawl', walk: bX * 1.2 }, C1 = Math.cos(rot), S0 = Math.sin(rot); v.scene('brcaves', 300 + u * 90, { y: -2 });
        pw28bRun(v, st, camX, camY, K, (M, V) => { M.railway(st, V, t); M.beast({ B, c }, t); M.sledArt(S1, t, 0); for (const [id, f] of [[1, 4], [0, -46]]) { ctx.save(); ctx.translate(x + f * C1 + 21 * S0, y + f * S0 - 21 * C1 + (low ? 5 : 0)); ctx.rotate(rot); if (low) ctx.scale(1, 0.62); v.hero(id, 0, 0, { s: hs, face: 1, pose: 'sit', vx: 0, air: false, mood: low ? 'fierce' : air ? 'wow' : 'happy', hands: air ? [[-13, -29], [13, -29]] : null, shadow: false }); ctx.restore(); } M.eggArt(x + S0 * 36 + 46 * C1, y - 38 + 46 * S0, rot, 1, t); M.sledArt(S1, t, 1); });
        if (air && x < 9150) v.label('BIG HOP!', 196, 158, 26, '#ffd86a'); if (low) v.label('Duck!', (x - camX) * K, 62, 15, '#a8d4ff');
      }
    },
  });
  // ----- END 28-1 Rolling Boulder Run preview -----

  // ----- BEGIN 28-2 Tomb Torch Explorers preview -----
  // Three moments of the night in the tomb.
  definePreview('Tomb Torch Explorers', {
    blurb: 'Pip carries the fire, Bo finds the traps. And shhh: a king sleeps down here!',
    get loop() { return pw28Card('Tomb Torch Explorers').loop; }, still: 4.8,
    draw(v, t) { pw28Show(v, 'Tomb Torch Explorers', t, 4.8); },
  });
  // ----- END 28-2 Tomb Torch Explorers preview -----

  // ----- BEGIN 28-3 Sliding Stone Puzzle preview -----
  // A stone goes home and the great picture wakes, the climb out of the sand, and the king's hands that lift the two through the roof.
  definePreview('Sliding Stone Puzzle', {
    blurb: 'Push the carved stones home, bend the sunlight, outclimb the sand and wake the pharaoh.',
    get loop() { return pw28Card('Sliding Stone Puzzle').loop; }, still: 1.6,
    draw(v, t) { pw28Show(v, 'Sliding Stone Puzzle', t, 1.6); },
  });
  // ----- END 28-3 Sliding Stone Puzzle preview -----

  // ----- BEGIN 28-4 Camel Race preview -----
  // Three of the five races: a dive and a flight over the dunes, the jump off a crocodile, and the great snake at night.
  definePreview('Camel Race', {
    blurb: 'Dive down the dunes, fly off the tops and spit dates. First camel to the finish gate!',
    get loop() { return pw28Card('Camel Race').loop; }, still: 2,
    draw(v, t) { pw28Show(v, 'Camel Race', t, 2); },
  });
  // ----- END 28-4 Camel Race preview -----
}
