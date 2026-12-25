/* Pip & Bo - Level previews for World 3 (see js/previews/preview-core.js for how to write one).

   A card shows the level itself: the real course, its own painters, the real rules (js/levels/world3/links.js) and shots that
   two players really made. PW3_SHOTS holds what they pressed. A card plays its shots one after another, steps the round up to
   the moment it is asked for and draws it as the game would, only smaller and a little closer.
   While it does so the card's round stands in for the one of the game (pw3Lend): nothing of it is heard, felt in a controller,
   lit, saved or left behind. Its pictures are painted small and kept apart (artSmall in js/render.js). */
'use strict';

// hole and n: which flag and which hit it is there. t, v, taps: the world's clock and numbers (sails, cogs, doors) when it starts.
// aim, held, lean, x, y: the shot. keys: steps.golfer.ball, the buttons as bits (left, right, up, down, action, jump).
// (written by tools/w3/cards.js, which also checks that they still go in)
const PW3_SHOTS = {
  'Tee for Two': [
    { hole: 0, n: 1, t: 2.3166667, v: [], taps: 0, aim: 48.1694444, held: 0, lean: 0, x: 262, y: 1048, keys: '59.0.0 143.16.0 13.0.0 13.0.16 7.0.0 8.0.10 16.0.0 8.0.4 8.0.2 24.0.0 23.0.2 6.0.0 8.16.0 71.0.0'},
    { hole: 5, n: 1, t: 55.85, v: [], taps: 6, aim: 54.525, held: 0.225, lean: 1, x: 9210, y: 640, keys: '13.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 139.16.0 12.0.0 14.0.16 8.0.0 18.0.2 9.0.10 9.0.2 8.0.6 23.0.4 14.0.2 7.0.6 13.0.2 6.0.0 13.0.10 94.0.0 3.0.4 26.0.0'},
  ],
  'Bounce House': [
    { hole: 0, n: 1, t: 2.3166667, v: [0,0,0,0,0], taps: 0, aim: 71.5875, held: 0, lean: 0, x: 265, y: 1236.3482955, keys: '59.0.0 140.16.0 16.0.0 10.0.16 10.0.0 11.0.8 24.0.2 11.0.10 11.0.4 22.0.8 1.0.24 19.0.8 10.0.16 11.0.4 4.0.26 5.0.10 1.0.1 12.0.0 3.16.16 23.16.0 30.0.0 7.0.8 7.0.5 1.0.8 62.0.0 3.0.16 1.0.0 2.0.16 1.0.0 11.0.16 101.0.0'},
    { hole: 3, n: 1, t: 43.4083333, v: [0,0,0,0,0], taps: 6, aim: 45, held: 0, lean: 0, x: 6575, y: 1225.8234979, keys: '22.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 1.0.0 1.1.0 143.16.0 10.0.0 16.0.16 10.0.0 12.0.6 12.0.1 11.0.2 11.0.6 22.0.0 11.0.6 9.0.4 2.16.4 9.16.8 9.16.4 6.16.2 3.0.2 8.0.4 27.0.1 9.0.0 9.0.1 8.0.2 18.0.0 1.0.16 1.0.0 2.0.16 3.0.0 1.16.0 4.16.16 21.16.0 185.0.0'},
  ],
  'Windmill Way': [
    { hole: 0, n: 1, t: 2.3166667, v: [0,1.9216667,2.4363333,2.8583333,1.0795,4.5363333,6.1166667,0.5334767,1.2334767,0.3581433,0,39.7666667], taps: 0, aim: 14.5611111, held: 0, lean: 0, x: 265, y: 1165.2361774, keys: '59.0.0 143.16.0 9.0.0 17.0.16 48.0.0 2.16.0 62.16.16 1.16.0 9.0.0 10.0.10 10.0.0 5.0.10 10.0.0 13.0.10 4.0.0 4.0.10 34.0.0 14.0.2 3.0.0 3.0.10 3.0.2 52.0.0'},
    { hole: 3, n: 1, t: 29.1583333, v: [0,4.554143,3.0291915,5.8670904,2.1922639,4.9945476,3.8986531,4.5986531,5.2986531,4.3204077,0,0], taps: 2, aim: 28.9666667, held: 0.325, lean: 0, x: 5230, y: 1168, keys: '17.2.0 1.0.0 1.2.0 1.0.0 1.2.0 1.0.0 1.2.0 1.0.0 1.2.0 1.0.0 1.2.0 1.0.0 1.2.0 1.0.0 1.2.0 1.0.0 1.2.0 1.0.0 1.2.0 1.0.0 1.2.0 1.0.0 1.2.0 1.0.0 1.2.0 1.0.0 1.2.0 1.0.0 1.2.0 1.0.0 1.2.0 1.0.0 1.2.0 1.0.0 1.2.0 1.0.0 1.2.0 1.0.0 1.2.0 1.0.0 1.2.0 1.0.0 1.2.0 53.16.0 11.0.0 15.0.16 21.0.0 4.0.2 4.0.4 11.0.0 13.16.0 203.16.16 1.16.0 127.16.16 1.16.5 3.0.5 5.0.4 4.0.6 4.0.2 8.0.6 20.0.2 4.0.10 8.0.2 4.0.0 4.0.10 4.0.0 11.0.10 86.0.0'},
  ],
  'Portal Park': [
    { hole: 0, n: 1, t: 2.3166667, v: [0,0], taps: 0, aim: 30.7472222, held: 0, lean: -1, x: 265, y: 1238, keys: '59.0.0 143.16.0 13.0.0 13.0.16 7.0.0 24.0.4 24.0.2 23.0.0 7.0.10 14.0.2 14.0.0 6.0.2 7.0.6 7.0.0 6.0.6 6.0.0 12.0.4 6.0.0 12.0.2 25.0.0'},
    { hole: 5, n: 1, t: 64.1916667, v: [1,31], taps: 31, aim: 45, held: 0, lean: 0, x: 18962, y: 1238, keys: '58.0.0 1.1.0 143.16.0 228.0.0 1.16.0 237.0.0 1.16.0 384.0.0'},
  ],
};

const PW3 = {}, PW3_K = ['left', 'right', 'up', 'down', 'act', 'jump'], PW3_REST = 1.55; // (PW3_REST: how long a card stays with the cheering, s)
const pw3Round = L => ({ k: -1, n: 0, cam: null, G: { level: L, lmode: MODES.links, mst: {}, mode: 'play', manual: true, cpuOn: [false, false], players: [makePlayer(0), makePlayer(1)], particles: [], spawnPts: [], shake: 0, clock: 0, tickN: 0, introT: 0, time: 0, falls: 0, slow: 1, freeze: 0, room: 0, camX: 0 } });
function pw3Card(name) {
  if (PW3[name]) return PW3[name];
  const def = LEVELS.find(l => l.name === name), L = parseLevel(roomDef(def, 0)); let at = 0;
  const shots = PW3_SHOTS[name].map(S => { const keys = S.keys.split(' ').map(q => q.split('.').map(Number)), steps = keys.reduce((a, q) => a + q[0], 0), q = Object.assign({}, S, { keys, steps, at }); at += steps * DT + PW3_REST; return q; });
  return PW3[name] = { name, world: def.world, shots, loop: at, play: pw3Round(L), pics: new Map(), land: new Map(), used: 0, jobs: new Map(), wait: 0, hand: null, whole: false, done: false, off: 0, last: -1, seen: 0 };
}
// fn runs with a round P of the card R in the place of the game's own
function pw3Lend(c, R, P, fn) {
  const M = PW3_HANDS, made = M.fed === PV.last ? 9 : 1; // (what the page paints itself: as long as there is time in this frame, but one in any case)
  const own = [[G, P.G], [Cam, P.cam || {}], [LKV, { map: R.land, n: R.used, scale: W, lv: P.G.level, most: 99 }], [Quill, { opens: !!PV.paced, _until: PV.until, _made: made, _wait: 0 }], [Painters, { on: false, ask: key => pw3Ask(R, key) }], [Sfx, { muted: true }], [Loading, { unseen: true }],
    [Lumen, { _live: false, look() {}, flash() {}, on: () => false }], [HUD, { chapter() {} }]], was = own.map(([o]) => Object.assign({}, o)), had = own.map(([o]) => new Set(Object.keys(o))), g = ctx;
  own.forEach(([o, q]) => Object.assign(o, q)); ctx = c; R.wait = 0;
  try { return artSmall(R.pics, W, fn); } finally {
    ctx = g; if (Quill._made > 1) M.fed = PV.last; R.wait += Quill._wait; R.used = LKV.n; for (const k in P.G) P.G[k] = G[k]; P.cam = Object.assign({}, Cam);
    own.forEach(([o], i) => { for (const k of Object.keys(o)) if (!had[i].has(k)) delete o[k]; Object.assign(o, was[i]); });
  }
}

/* ---------- the round ---------- */
// set to just before its shot k
function pw3Tee(R, P, k) {
  const S = R.shots[k], st = G.mst = {}; P.k = k; P.n = 0; G.particles = []; G.shake = 0; Cam.reset(); MODES.links.setup(st, G.level); lkStartHole(st, S.hole);
  Object.assign(st.w, { t: S.t, v: S.v.slice(), taps: S.taps }); lkAt(st, S.x, S.y); lkReady(st); Object.assign(st, { aim: S.aim, held: S.held, lean: S.lean, look: null, card: true, turned: true, leaned: true }); st.golfer = lkSpot(st); st.strokes[S.hole] = S.n - 1; lkCam(st, 9); pw3Near(st);
}
// a card is small: the camera comes closer than in the game, and still keeps the ball in the picture
function pw3Near(st) {
  const z = st.camAt.z * 1.24, w = W / z / 2 - 60, h = H / z / 2 - 46, b = st.b; Cam._z = z; Cam.cx = st.camAt.x; Cam.cy = st.camAt.y;
  if (st.phase !== 'sunk') { Cam.cx = clamp(Cam.cx, b.x - w, b.x + w); Cam.cy = clamp(Cam.cy, b.y - h, b.y + h); } Cam.place();
}
function pw3Step(R, P) {
  const S = R.shots[P.k], st = G.mst, g = st.C.golfer; if (P.n === 0) { P.i = 0; P.left = S.keys[0][0]; } let q = S.keys[P.i]; while (q && P.left <= 0) { q = S.keys[++P.i]; if (q) P.left = q[0]; } P.left--; P.n++;
  PW3_K.forEach((k, i) => { G.players[g].input[k] = !!q && !!(q[1] >> i & 1); G.players[1 - g].input[k] = !!q && !!(q[2] >> i & 1); }); G.tickN++; G.clock += DT; G.shake = 0; lkStep(st, DT);
}
// the round P at time t of the card's loop, drawn on c (the card, or one pixel to see what it takes)
function pw3Draw(c, w, h, R, P, t) {
  if (R.draw) return R.draw(c, w, h, R, P, t); // (a card of another world that plays its level like this: js/previews/world38.js)
  let k = R.shots.length - 1; while (k && t < R.shots[k].at) k--; const S = R.shots[k], n = Math.min(S.steps + Math.round(PW3_REST / DT), Math.round((t - S.at) / DT));
  pw3Lend(c, R, P, () => {
    if (P.k !== k || n < P.n) pw3Tee(R, P, k); const from = P.n; while (P.n < n) pw3Step(R, P); const st = G.mst; if (P.n > from) { updateParticles(Math.min(0.1, (P.n - from) * DT)); pw3Near(st); } st.card = c.canvas;
    c.save(); c.scale(w / W, h / H); c.save(); lkBackdrop(st); c.restore(); c.save(); Cam.apply(); lkBack(st); c.restore(); Cam.apply(); lkDraw(st); lkTop(st); drawParticles(); c.restore();
  });
  return t - S.at;
}

/* ---------- its pictures ---------- */
// They are painted by a helper in the background, the same one that paints for a level (js/painter-worker.js): each card that has just
// come up gets one for as long as it takes. Without helpers (the game opened from a file) the page paints them, a little each frame.
const PW3_HANDS = { list: [], max: Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 2)), off: false, gen: 0 };
function pw3Hand(R) {
  const M = PW3_HANDS; if (R.hand || M.off || !Painters.can) return; let h = M.list.find(h => !h.R);
  if (!h) {
    if (M.list.length >= M.max) return; const kept = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('pipbo:')) kept[k] = localStorage.getItem(k); } } catch (e) { /* storage unavailable */ }
    try { h = { w: new Worker('js/painter-worker.js') }; } catch (e) { M.off = true; return; }
    h.w.onerror = e => { M.off = true; pw3Rest(); console.warn('Cards: ' + e.message + '. The page paints them itself.'); }; h.w.onmessage = e => pw3Hear(h, e.data); h.w.postMessage({ load: Painters.scripts(R.world), kept, world: R.world }); Painters.letters().then(fonts => h.w.postMessage({ fonts })); M.list.push(h);
  }
  h.R = R; R.hand = h; h.gen = 'card' + ++M.gen; h.at = performance.now(); h.w.postMessage({ go: { gen: h.gen, world: R.world, name: R.name, w: W, h: H } }); if (!M.tick) M.tick = setInterval(pw3Tidy, 4000);
}
function pw3Hear(h, m) {
  h.at = performance.now(); if (!h.R || m.gen !== h.gen || m.list) { if (m.cv) m.cv.close(); return; } if (!m.cv) { h.R.jobs.set(m.key, 0); return; } // (0: it does not know this one, the page paints it)
  const cv = document.createElement('canvas'); cv.width = m.cv.width; cv.height = m.cv.height; cv.getContext('2d').drawImage(m.cv, 0, 0); m.cv.close(); h.R.jobs.set(m.key, Object.assign(cv, m.more));
}
// what a painter's store asks while a card is drawn (as Painters.ask)
function pw3Ask(R, key) {
  const q = R.jobs.get(key); if (q === 0) return false; if (q > 0) { R.wait++; return true; } if (q) { R.jobs.delete(key); return q; }
  if (!R.hand) { if (PW3_HANDS.off || !Painters.can || R.done || !PV.paced) return false; R.wait++; return true; } R.jobs.set(key, 1); R.hand.w.postMessage({ paint: { gen: R.hand.gen, key } }); R.wait++; return true;
}
const pw3Free = R => { if (R.hand) R.hand.R = null; R.hand = null; for (const [k, q] of R.jobs) if (q === 1) R.jobs.delete(k); };
function pw3Rest() { for (const h of PW3_HANDS.list) h.w.terminate(); PW3_HANDS.list = []; clearInterval(PW3_HANDS.tick); PW3_HANDS.tick = 0; for (const k in PW3) pw3Free(PW3[k]); }
// nobody has looked at a card for a while: its pictures and the helpers go. (A helper that does not answer: the page goes on without)
function pw3Tidy() {
  const now = performance.now(); for (const k in PW3) { const R = PW3[k]; if (now - R.seen > 12000) pw3Forget(R); else if (R.hand && now - R.hand.at > 15000 && [...R.jobs.values()].includes(1)) { PW3_HANDS.off = true; pw3Rest(); return; } }
  if (PW3_HANDS.list.every(h => !h.R) && Object.values(PW3).every(R => R.done || !R.pics.size)) { for (const h of PW3_HANDS.list) h.w.terminate(); PW3_HANDS.list = []; } if (Object.values(PW3).every(R => !R.pics.size)) pw3Rest();
}
function pw3Forget(R) { pw3Free(R); R.pics.clear(); R.land.clear(); R.jobs.clear(); R.whole = R.done = false; R.scout = null; }
KEPT.push(() => { for (const k in PW3) pw3Forget(PW3[k]); pw3Rest(); });
// goes through the whole loop ahead of time, so that everything is there when the card starts to move: once to ask, once to collect
function pw3Scout(R) {
  const Q = R.scout || (R.scout = { P: (R.round || pw3Round)(R.play.G.level), t: 0, turn: 0 }), c = Q.c || (Q.c = Pictures.tend(document.createElement('canvas').getContext('2d'))); if (!Q.turn && !Q.t) c.canvas.width = c.canvas.height = 1;
  pw3Draw(c, W, H, R, Q.P, Q.t); if (R.wait && Q.turn) return; Q.t += 0.2; if (Q.t < R.loop) return; Q.t = 0; if (Q.turn++) { R.done = true; R.scout = null; pw3Free(R); R.jobs.clear(); }
}
function pw3Show(v, name, t, still) {
  const R = pw3Card(name), c = v.ctx, now = performance.now(), veil = a => { if (a <= 0) return; c.save(); c.globalAlpha = Math.min(1, a); c.fillStyle = '#1c1e26'; c.fillRect(0, 0, v.W, v.H); c.restore(); }; R.seen = now; if (!c._tended) { c._tended = true; Pictures.tend(c); }
  const at = q => { const u = pw3Draw(c, v.W, v.H, R, R.play, q), S = R.shots[R.play.k]; veil(Math.max(1 - u / 0.2, 1 - (S.steps * DT + PW3_REST - u) / 0.2)); }; // (from one shot to the next: a quick dark wipe)
  if (!PV.paced) { at(t); return; }
  // on the menu: first nothing, then a still picture, and once everything the shots need has been painted it starts to move
  const moves = R.last >= 0 && t !== R.last, help = Painters.can && !PW3_HANDS.off, dots = () => { veil(1); for (let i = 0; i < 3; i++) { c.fillStyle = Brush.a('#f3ead2', 0.14 + 0.2 * Math.max(0, Math.sin(now / 260 - i))); c.beginPath(); c.arc(v.W / 2 + (i - 1) * 13, v.H / 2, 3.4, 0, 6.3); c.fill(); } }; R.last = t;
  if (R.done) { if (R.off === null) R.off = t - still; at((((t - R.off) % R.loop) + R.loop) % R.loop); return; }
  R.off = null; const others = help && R.whole && Object.values(PW3).some(q => !q.whole && !q.hand && now - q.seen < 500); if (R.whole && (!moves || others)) pw3Free(R); else pw3Hand(R); if (help && !R.hand && !R.whole) { dots(); PV.busy = true; return; } // (its turn will come. First a still picture for every card, then the rest)
  at(still); if (R.wait) { if (!R.whole) dots(); PV.busy = true; } else if (!R.whole) { R.whole = true; R.since = now; } if (R.whole) { veil(1 - (now - R.since) / 250); if (now - R.since < 260) PV.busy = true; }
  if (moves && R.whole && (!help || R.hand)) for (let i = 0; i < 2 && !R.done && (!i || performance.now() < PV.until); i++) pw3Scout(R);
}
// for tools/w3/cards.js: how shot k of a card ends
function pw3Try(name, k) {
  const R = pw3Card(name), P = R.play, S = R.shots[k];
  return pw3Lend(document.createElement('canvas').getContext('2d'), R, P, () => { pw3Tee(R, P, k); const st = G.mst, s0 = st.stars; let ph = ''; while (P.n < S.steps + 240 && (ph = st.phase) !== 'sunk' && ph !== 'miss' && ph !== 'walk') pw3Step(R, P); return { name, hole: S.hole, in: ph === 'sunk', end: ph, s: P.n * DT, stars: st.stars - s0 }; });
}
const pw3Loop = name => PW3_SHOTS[name].reduce((a, S) => a + S.keys.split(' ').reduce((n, q) => n + +q.split('.')[0], 0) * DT + PW3_REST, 0);

// 3-1: Pip whacks Bo off the cliff to the first green, and at sunset round the lighthouse
definePreview('Tee for Two', { blurb: 'Pip swings the club and Bo IS the ball. Six flags along the bay!', loop: pw3Loop('Tee for Two'), still: 2.55, draw(v, t) { pw3Show(v, 'Tee for Two', t, 2.55); } });
// 3-2: Pip, a beach ball, over the cushions and from cannon to cannon
definePreview('Bounce House', { blurb: 'Pip is the ball. Dive onto the cushions while Bo pumps them up!', loop: pw3Loop('Bounce House'), still: 3, draw(v, t) { pw3Show(v, 'Bounce House', t, 3); } });
// 3-3: Bo, a cheese, grabs a sail and lets go at the right moment
definePreview('Windmill Way', { blurb: 'Bo is a cheese! Grab the windmill sails and let go at the right moment.', loop: pw3Loop('Windmill Way'), still: 2.8, draw(v, t) { pw3Show(v, 'Windmill Way', t, 2.8); } });
// 3-4: Pip, a marble, through the doors
definePreview('Portal Park', { blurb: 'One hole, six worlds! Pip rolls through the doors, Bo decides where they lead.', loop: pw3Loop('Portal Park'), still: 2.4, draw(v, t) { pw3Show(v, 'Portal Park', t, 2.4); } });
