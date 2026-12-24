/* Pip & Bo - Level previews for World 6 (see js/previews/preview-core.js for how to write one). */
'use strict';

// a still picture behind a preview, painted once with the game's own painters: pvScene(v, 'key', c => ...). Worlds 6 to 8 use it.
const pvScenes = wipeable(new Map());
function pvScene(v, key, paint) {
  let cv = pvScenes.get(key); if (!cv) { cv = document.createElement('canvas'); cv.width = v.W * 3; cv.height = v.H * 3; const c = cv.getContext('2d'); c.scale(3, 3); paint(c); pvScenes.set(key, cv); }
  v.ctx.drawImage(cv, 0, 0, v.W, v.H);
}

/* World 6 props, drawn like the levels' own (js/levels/world6/), scaled to the preview. Every helper starts with pw6. */
// a level's own colours over the world theme (its def's theme in js/levels/level-list.js)
const pw6Theme = v => { if (v.level && v.level.theme) v.c = Object.assign({}, v.c, v.level.theme); };
// the loop's seam: scene(t, part) draws the scenery (part 1, the same at both ends of the loop) and/or the cast (part 2);
// over the last `fade` seconds only the cast cross-fades into its t = 0 pose, so no hidden layer shows through
function pw6Loop(v, t, loop, fade, scene) {
  if (t <= loop - fade) { scene(t, 3); return; }
  const a = v.ease.inOut(v.seg(t, loop - fade, loop)), ctx = v.ctx;
  scene(t, 1);
  // each pass stays solid for half the fade, so a figure that stands in the same place at both ends never looks see-through
  ctx.save(); ctx.globalAlpha *= Math.min(1, 2 - 2 * a); scene(t, 2); ctx.restore();
  ctx.save(); ctx.globalAlpha *= Math.min(1, 2 * a); scene(0, 2); ctx.restore();
}
// a clock for a wave of w rad/s that makes whole cycles over the loop, so ripples meet up at the seam
const pw6Cyc = (t, loop, w) => t * Math.max(1, Math.round(w * loop / (Math.PI * 2))) * Math.PI * 2 / (w * loop);
// clouds that drift a little and come back to where they started
const pw6Clouds = (v, t, loop) => v.clouds(6 + Math.sin(t / loop * Math.PI * 2) * 2.5);

// a level's own drawing in a preview: fn draws in the level's coordinates, with st as its state (and match, if it has rounds).
// (x, y): the point of the level at the picture's point (X, Y), k: how big. What the level reads of the game is lent to it and put back.
function pw6Stage(v, st, o, fn) {
  const c = v.ctx, was = [G.mst, G.match, G.players, G.time, Cam.on, Cam.view], w = v.W / o.k, h = v.H / o.k, x0 = o.x - o.X / o.k, y0 = o.y - o.Y / o.k;
  c.save(); c.translate(o.X, o.Y); c.scale(o.k, o.k); c.translate(-o.x, -o.y);
  try { G.mst = st; G.match = o.match || null; G.players = []; G.time = v.t; Cam.on = false; Cam.view = () => ({ x: x0, y: y0, w, h }); v.game(fn); }
  finally { [G.mst, G.match, G.players, G.time, Cam.on, Cam.view] = was; c.restore(); }
}

// a piece of a level's own ground (a Slope), in one picture, w to each side of (x, y): draw it inside pw6Stage or in the level's coordinates
function pw6Land(key, land, x, y, w, down) {
  YP.pic('pvland' + key, [-w, -30, w, down], g => { const u = Quill.pure; Quill.pure = false; try { g.translate(-x, -y); Slope.paint(g, land, x - w - 20, x + w + 20, y - 40, y + down + 20); } finally { Quill.pure = u; } }, x, y);
}

/* ---- 6-1 Monster Feeding ---- */
// Pip throws three things from the food wagon, Bo stacks them up on the tray, runs under Munch's nose and tosses the lot in
const PW6F = { k: 0.42, x0: 8, gy: 150, dish: ['apple', 'pie', 'cake'], at: [0.5, 1.35, 2.2], fly: 0.72, toss: 4.02, mouth: [578, 636] };
definePreview('Monster Feeding', {
  blurb: 'One cooks on the wagon, one runs with the tray. Feed the monsters before they get grumpy!',
  loop: 7, still: 3.55,
  draw(v, t) {
    const c = v.ctx, Q = PW6F, k = Q.k, X = x => (x - Q.x0) * k, Y = y => Q.gy + (y - 720) * k, big = u => v.ease.inOut(u), arc = (a, z, u, h) => [v.lerp(a[0], z[0], u), v.lerp(a[1], z[1], u) - 4 * h * u * (1 - u)];
    v.scene('feedgarden', 330, { y: Q.gy - 148 }); this.land = this.land || FEEDA.roads({})[0]; v.game(() => { c.save(); c.translate(X(0), Y(0)); c.scale(k, k); YP.live(() => pw6Land('feed', this.land, 390, 720, 400, 90)); c.restore(); });
    // Bo: a step to each dish, then over to Munch, a jump for joy and back again
    const spots = [330, 372, 318], stop = i => Q.at[i] + Q.fly, x = t < stop(0) ? v.lerp(300, spots[0], big(v.seg(t, 0.3, stop(0)))) : t < stop(1) ? v.lerp(spots[0], spots[1], big(v.seg(t, stop(0) + 0.1, stop(1) - 0.04))) : t < stop(2) ? v.lerp(spots[1], spots[2], big(v.seg(t, stop(1) + 0.1, stop(2) - 0.04))) : t < 5.7 ? v.lerp(spots[2], 470, big(v.seg(t, stop(2) + 0.12, 3.86))) : v.lerp(470, 300, big(v.seg(t, 5.7, 6.75)));
    const got = Q.at.filter((q, i) => t >= stop(i)).length, fed = Q.dish.filter((q, i) => t > Q.toss + i * 0.16 + 0.42).length, joy = fed === 3 && t < 5.7, y = 720 - (joy ? Math.abs(Math.sin((t - 4.8) * 7)) * 26 : 0), lean = v.clamp((t < 3.86 && t > stop(2) + 0.12 ? 0.5 : 0) + (got && t < stop(got - 1) + 0.25 ? Math.sin((t - stop(got - 1)) * 26) * 0.4 : 0), -1, 1);
    // Munch with his eyes on the food, his mouth wide open for it
    const air = Q.dish.findIndex((q, i) => t > Q.at[i] && t < stop(i)), P = Q.at.map((q, i) => arc([190, 596], [spots[i], 650 - i * 13], v.seg(t, q, q + Q.fly), 74)), look = air >= 0 ? P[air] : [x, 650], d = Math.atan2(look[1] - 570, look[0] - 590), open = Math.min(v.seg(t, 3.3, 3.8), 1 - v.seg(t, 4.85, 4.95));
    v.game(() => {
      c.save(); c.translate(X(0), Y(0)); c.scale(k, k);
      FEEDA.wagon({ wag: { m: { x: -44, y: 720 - FEED.deck }, v: 0, spin: 0.3, sq: 0, lift: 0 }, phase: 'feed', stop: 0, fin: null, clock: t }, t + 9);
      BEAST.munch({ x: 632, eaten: fed, need: 9, chew: t > 4.44 && t < 5.3 ? 1 : 0, tan: 0, hop: joy ? Math.abs(Math.sin((t - 4.8) * 6)) * 14 : 0, happy: joy ? 1 : 0, yuck: 0, grump: t < 4.4 ? 20 + v.seg(t, 0, 4) * 45 : 20, open, seed: 1, gz: [Math.cos(d), Math.sin(d)] }, { foods: [], hero: [], clock: t }, t + 9);
      c.restore();
    });
    // Pip on the deck winds up and lets go
    const i = Q.at.findIndex(q => t < q), w = i >= 0 ? v.seg(t, Q.at[i] - 0.45, Q.at[i]) : 0, let0 = Q.at.some(q => t >= q && t < q + 0.2);
    v.hero(0, X(172), Y(628), { s: 0.78, face: 1, pose: let0 ? 'throw' : undefined, mood: joy ? 'joy' : w > 0.1 ? 'grit' : 'happy', sq: -0.08 * w, tilt: let0 ? 0.24 : -0.2 * w });
    v.hero(1, X(x), Y(y), { s: 0.78, face: t > 5.7 && t < 6.75 ? -1 : 1, mood: joy ? 'joy' : air >= 0 ? 'wow' : 'happy', hands: [[-13, -27], [13, -27]], air: joy });
    const food = (type, px, py, r = 0, z = 1) => v.game(() => { c.save(); c.translate(X(px), Y(py)); c.rotate(r); c.scale(k * z, k * z); blitSprite(dishPic(type), 0, 0); c.restore(); });
    if (i >= 0 && t > Q.at[i] - 0.5) food(Q.dish[i], 168 - w * 9, 600 - w * 5, -w * 0.6);
    // the aim: dots along the arc while the button is held
    if (w > 0) { c.fillStyle = v.c.pip; for (let n = 2; n < 11 * w; n++) { const q = arc([190, 596], [spots[i], 650], n / 11, 74); c.globalAlpha = 0.35 + n * 0.05; v.circle(X(q[0]), Y(q[1]), 1.9); c.fill(); } c.globalAlpha = 1; }
    v.pic('tray', [-27, -7, 27, 9], FEEDA.spr.tray, X(x), Y(y - 66), k, { rot: lean * 0.25 });
    for (let n = 0; n < got; n++) { const u = v.seg(t, Q.toss + n * 0.16, Q.toss + n * 0.16 + 0.42), y0 = y - 74 - n * 13, a = lean * (0.25 + n * 0.12); if (u >= 1) continue; const q = u > 0 ? arc([x, y0], Q.mouth, u, 40) : [x + Math.sin(a) * n * 13 + lean * n * n * 1.4, y0]; food(Q.dish[n], q[0], q[1], u > 0 ? u * 7 : a + (n % 2 ? 0.08 : -0.08)); }
    if (air >= 0) food(Q.dish[air], P[air][0], P[air][1], (t - Q.at[air]) * 8);
    if (got && t < stop(got - 1) + 0.5) v.label('x' + got, X(x) + 22, Y(620) - v.seg(t, stop(got - 1), stop(got - 1) + 0.5) * 8, 13 + got * 2, v.c.gold);
    if (fed && t < 5.6) { v.label(['Mmm!', 'Nom!', 'YUM!'][fed - 1], X(500), Y(530) - 6 * v.ease.out(v.seg(t, 4.44, 4.9)), 15 + fed * 2, v.c.gold); v.confetti(X(Q.mouth[0]), Y(Q.mouth[1]) - 10, v.seg(t, 4.46, 5.8)); }
    const dark = Math.max(v.seg(t, 6.78, 7), 1 - v.seg(t, 0, 0.2)); if (dark > 0) { c.fillStyle = `rgba(20,16,30,${dark})`; c.fillRect(0, 0, v.W, v.H); }
  },
});

/* ---- 6-2 Tug of War ---- */
// the frog lands on the drum for every BOOM; Pip pulls in time, sends a whip down the rope, and Bo's whole crew flies into the mud
const PW6T = { k: 0.5, gy: 142, beats: [0.7, 1.7, 2.7, 3.5, 4.3], pull: [6, -22, -20, -30, -34], whip: 2.7, won: 4.3, back: 6.72 };
definePreview('Tug of War', {
  blurb: 'Pull on the drum\'s BOOM! Three perfect pulls send a whip down the rope.',
  loop: 7, still: 2.94,
  draw(v, t) {
    const Q = PW6T, X = v.W / 2, F = TUG.floorY, out = v.ease.out, won = t >= Q.won, last = Q.beats.reduce((m, b) => (t >= b ? b : m), -9), nxt = Q.beats.find(b => b > t), e = t < Q.won ? Math.max(0, 1 - (t - last) / 0.45) : 0;
    const ro = Q.beats.reduce((a, b, i) => a + Q.pull[i] * out(v.seg(t, b, b + 0.34)), 0) + Math.sin(t * 9) * 1.4, K = Object.assign({}, TUG, { P0: nxt ? nxt - Math.max(last, 0) : 1, P1: nxt ? nxt - Math.max(last, 0) : 1, whipT: 0.62 });
    const crew = [['bear', 'bunny', 'duck'], ['pig', 'cat', 'sheep']].map((L, k) => L.map((kind, i) => ({ kind, i, k, mode: 'pull', t: t + i * 0.3, x: 0, y: F, a: 0, mud: 0 })));
    const st = { place: 'fair', ro, mud: 62, K, t, beat: { hitT: t - last, next: nxt || t + 9 }, fx: { pull: [e, e * 0.7], cheer: [won ? 1 + (t - Q.won) : 0, 0], swing: 0, twang: won ? 9 : t - last, feather: null }, crew, brace: [false, false], trip: [0, t > Q.whip + 0.55 && t < Q.won ? 0.4 : 0], hold: [true, !won], tickle: [0, 0], drum: [0, 0], lumps: [], crate: null, whip: t > Q.whip && t < Q.whip + K.whipT ? { k: 0, t: t - Q.whip } : null, end: null, muddy: -1, floor: { y: F + 14 } };
    // the losers let go one after the other and go head over heels into the mud
    if (won) { crew[0].forEach(q => { q.mode = 'win'; q.wx = MODES.tug.crewX(st, q); }); crew[1].forEach((q, i) => { const u = v.seg(t, Q.won + 0.14 + i * 0.16, Q.won + 0.86 + i * 0.16); if (u <= 0) return; const x = MODES.tug.crewX(Object.assign({}, st, { ro: ro - 20 }), q), to = TUG.mid + (i - 1) * 34 + 12; q.mode = u < 1 ? 'fly' : 'in'; q.x = v.lerp(x, to, u); q.y = F + 14 * u - Math.sin(u * 3.14) * 118; q.a = u < 1 ? -u * 6 : 0; q.mud = u < 1 ? 0 : 0.75; }); }
    v.scene('tugfair', 40, { y: Q.gy - 148 });
    const land = TUGart.land('fair'), keep = land.draw, o = { x: TUG.mid, y: F, X, Y: Q.gy, k: Q.k, match: { phase: won ? 'end' : 'live' } }; land.draw = () => pw6Land('tug', land, TUG.mid, F, 330, 90);
    try { pw6Stage(v, st, o, () => MODES.tug.draw()); } finally { land.draw = keep; }
    // the two at the front, hands on the rope
    const H = k => { const s = k ? 1 : -1, tr = st.trip[k] > 0, tilt = tr ? s * -0.85 : s * (0.2 + 0.32 * st.fx.pull[k]), c = Math.cos(-tilt), n = Math.sin(-tilt), q = (x, y) => [x * c - y * n, x * n + y * c + 3], L = [q(-s * (17 + 3 * (1 - e)), -14), q(-s * (24 - 4 * e), -13)]; return { tilt, hands: k ? L.reverse() : L, face: -s, mood: tr ? 'wow' : e > 0.4 ? 'grit' : 'happy' }; };
    const px = k => X + (tugBodyX(st, k) - TUG.mid) * Q.k, S = 1.24 * Q.k / 0.9, up = won ? v.hop(v.phase(t, 0.5), 9) : 0;
    v.hero(0, px(0), Q.gy + up, Object.assign({ s: S, vx: 0, air: false }, won ? { mood: 'joy', face: 1 } : H(0)));
    const u = v.seg(t, Q.won, Q.won + 0.6), bx = X + (tugBodyX(Object.assign({}, st, { ro: ro + 20 }), 1) - TUG.mid) * Q.k; if (!won) v.hero(1, px(1), Q.gy, Object.assign({ s: S, vx: 0, air: false }, H(1))); else v.hero(1, v.lerp(bx, X - 9, u), Q.gy + 5 * u - Math.sin(u * 3.14) * 34, { s: S, vx: 0, air: u < 1, face: -1, rot: u < 1 ? -u * 6.28 : 0, shadow: false, mood: u < 1 ? 'wow' : 'sad' });
    pw6Stage(v, st, o, () => { YP.live(() => TUGart.pit('fair', TUG.mid, F, st.mud, t, true)); });
    for (const [a, x] of [[Q.won + 0.6, -9], [Q.won + 0.86, -8], [Q.won + 1.02, 5], [Q.won + 1.18, 18]]) { const q = v.seg(t, a, a + 0.6); if (q > 0 && q < 1) for (let i = 0; i < 9; i++) { const an = -2.7 + i * 0.28; v.fillCircle(X + x + Math.cos(an) * 24 * q, Q.gy - 1 + Math.sin(an) * 34 * q + 32 * q * q, 2.5 * (1 - q) + 0.6, i & 1 ? '#6f4a2e' : '#4a3020'); } }
    if (t > 1.7 && t < 2.35) v.label('Perfect!', px(0), Q.gy - 40, 13, '#ffe08a'); if (t > Q.whip && t < Q.whip + 0.7) v.label('WHIP!', px(0) + 6, Q.gy - 42, 16, '#ffe08a'); if (t > Q.won + 0.6 && t < Q.won + 1.5) v.label('SPLASH!', X, Q.gy - 66, 19, '#fff1c9'); if (won) v.confetti(px(0), Q.gy - 56, v.seg(t, Q.won + 0.5, Q.won + 2));
    const dark = Math.max(v.seg(t, Q.back, 7), 1 - v.seg(t, 0, 0.2)); if (dark > 0) { v.ctx.fillStyle = `rgba(20,16,30,${dark})`; v.ctx.fillRect(0, 0, v.W, v.H); }
  },
});

/* ---- 6-3 Train Tracks ---- */
// Pip runs ahead with an armful of rails and closes the gap, Bo throws the lever, and the train brings the pig home
const PW6R = { k: 0.5, x0: 1040, y0: 322, cars: ['loco', 'coach', 'coach', 'crate'], lay: [1.05, 1.27, 1.49, 1.71], home: 5.05 };
definePreview('Train Tracks', {
  blurb: 'The little train never waits. Run ahead of it: lay the rails, throw the levers, hold up the bridges!',
  loop: 8, still: 1.6,
  draw(v, t) {
    const c = v.ctx, Q = PW6R, k = Q.k, X = x => (x - Q.x0) * k, Y = y => (y - Q.y0) * k, io = v.ease.inOut, V = { x: Q.x0, y: Q.y0, w: v.W / k, h: v.H / k };
    if (!MINIS.list) MINIS.build(); if (!this.path) { const P = ['a0', 'a1', 'a2'].flatMap(id => RLYS[id].xy); this.path = P; this.gap = RLYS.a2.missing.slice(0, 4); }
    // where the train is: its nose runs along the three lines
    const d = t < 1.7 ? v.lerp(1030, 1150, v.seg(t, 0, 1.7)) : v.lerp(1150, 1612, v.ease.out(v.seg(t, 1.7, 4.6))), go = t < 4.5, trail = []; for (let q = d - 420; q <= d; q += 2) { const u = q / RLY.step, i = Math.floor(u), a = this.path[i], b = this.path[i + 1]; trail.push({ x: v.lerp(a[0], b[0], u - i), y: v.lerp(a[1], b[1], u - i), h: 0 }); }
    const set = t > 0.95, rail = {}; for (const id in RLYS) rail[id] = new Uint8Array(RLYS[id].n + 1).fill(1); for (const i of RLYS.a2.missing) rail.a2[i] = 0; this.gap.forEach((i, n) => { if (t > Q.lay[n]) rail.a2[i] = 1; });
    const tr = { id: 0, cars: Q.cars, trail, rem: 0, state: 'run', t, v: go ? 60 : 0, odo: d, dirt: [], seg: RLYS.a2, s: d - 1160 }, st = { part: 0, phase: 'run', rail, pop: this.gap.map((i, n) => ({ id: 'a2', i, t: (t - Q.lay[n]) * 4 })).filter(q => q.t > 0 && q.t < 1), bridges: [], things: [], hero: [], trains: [tr], home: t > Q.home ? ['pig'] : [], sw: { a1: { set, t: set ? t - 0.95 : t + 1, lever: RLYS.a1.j.lever, past: d > 1160 } }, swap: 0 };
    const stop = { kind: 'station', line: 'a2', s: 452, name: 'Sunny Farm', who: 'pig', homeT: Math.max(0, t - Q.home) }, joy = t > Q.home && t < 7.6, L = [], put = (y, f) => L.push([y, f]);
    // Pip along the gap and on to the platform, Bo at the lever
    const pt = i => rlyPiece(RLYS.a2, this.gap[i]), P = t < 0.95 ? [v.lerp(1130, pt(0).x, io(v.seg(t, 0.1, 0.95))), v.lerp(530, pt(0).y, io(v.seg(t, 0.1, 0.95)))] : t < 1.8 ? [v.lerp(pt(0).x, pt(3).x, v.seg(t, 1, 1.75)), v.lerp(pt(0).y, pt(3).y, v.seg(t, 1, 1.75))] : [v.lerp(pt(3).x, 1404, io(v.seg(t, 1.8, 3.3))), v.lerp(pt(3).y, 652, io(v.seg(t, 1.8, 2.6)))], laid = Q.lay.filter(q => t > q).length, bx = t < 2.6 ? 1072 : v.lerp(1072, 1322, io(v.seg(t, 2.6, 4.4))), by = t < 2.6 ? 528 : v.lerp(528, 640, io(v.seg(t, 2.6, 4)));
    const run = t < 1.75 || t > 1.8 && t < 3.3, hop = n => (joy ? Math.abs(Math.sin((t - Q.home) * 6 + n)) * 22 : 0);
    put(P[1] + 2, () => { v.hero(0, P[0], P[1] - hop(0), { s: 1.45, face: t > 3.4 && t < 5 ? -1 : 1, pose: laid < 4 ? 'carry' : undefined, mood: joy ? 'joy' : 'happy', vx: run ? 200 : 0, air: joy }); v.game(() => RAILA.stack(4 - laid, P[0], P[1] - 62, 0.5, t, 0)); });
    put(by + 2, () => v.hero(1, bx, by - hop(1), { s: 1.45, face: 1, tilt: t > 0.78 && t < 1.1 ? 0.2 : 0, pose: t > 0.75 && t < 1.15 ? 'push' : undefined, mood: joy ? 'joy' : t > 0.9 && t < 1.5 ? 'grit' : 'happy', vx: t > 2.6 && t < 4.3 ? 200 : 0, air: joy }));
    const see = q => q.x + q.box[2] > V.x && q.x + q.box[0] < V.x + V.w && q.y > V.y - 20 && q.y + q.box[1] < V.y + V.h, order = (y, f) => put(y, () => v.game(() => YP.live(f)));
    pw6Stage(v, st, { x: Q.x0, y: Q.y0, X: 0, Y: 0, k }, () => {
      YP.live(() => { GROUNDA.draw(V); for (const q of MINIS.flat) if (q.x > V.x - 200 && q.x < V.x + V.w + 200) MINIS.pic(q); RAILA.lines = RAILA.lines || (RAILA.prep(), RAILA.lines); RAILA.rails(st, V, t); });
      for (const q of MINIS.list) if (see(q) && !(q.man === undefined && Math.abs(q.x - 1090) < 70 && q.y > 460 && q.y < 640)) order(q.y, () => { if (q.man !== undefined) MINIS.drawFolk(q, t); else { MINIS.pic(q); if (q.live) q.live(t, q.x, q.y); } });
      tr.cars.forEach((_, i) => order(rlyCar(tr, i).y + 8, () => RAILC.car(st, tr, i, t))); RAILA.halt(st, stop, t, order); RAILA.boards(st, 'a1', order, t); const l = st.sw.a1; order(l.lever[1] + 3, () => RAILA.lever(l.lever[0], l.lever[1], l.set, l.t, l.past, t));
      L.sort((a, b) => a[0] - b[0]); for (const q of L) q[1]();
    });
    if (t > 0.98 && t < 1.7) v.label('This way!', X(1140), Y(420) - v.seg(t, 0.98, 1.3) * 6, 14, '#a8f09a'); if (laid && t < 2.2) v.label('x' + laid, X(P[0]), Y(P[1] - 116), 12 + laid * 1.5, v.c.gold);
    if (joy) { v.label('Home!', X(1500), Y(478) - 5 * v.ease.back(v.seg(t, Q.home, Q.home + 0.4)), 18, '#fff3c0'); v.confetti(X(1500), Y(520), v.seg(t, Q.home, Q.home + 1.6)); }
    const dark = Math.max(v.seg(t, 7.72, 8), 1 - v.seg(t, 0, 0.2)); if (dark > 0) { c.fillStyle = `rgba(20,16,30,${dark})`; c.fillRect(0, 0, v.W, v.H); }
  },
});

/* ---- 6-4 Sumo Bounce ---- */
// Bo rolls at Pip, Pip charges up and boings Bo into the pool; the swim ring pops and lifts Bo back up, and the mat rocks with the splash
const PW6S = { k: 0.46, gy: 92, hit: 2.75, wet: 3.9, up: 4.5, down: 5.6 };
definePreview('Sumo Bounce', {
  blurb: 'Boing the other one off the mat. The mat tips, jets blow, and an octopus wants its hat back!',
  loop: 7, still: 2.62,
  draw(v, t) {
    const Q = PW6S, io = v.ease.inOut, place = 'garden', R = POOL.R[place], wet = t > Q.wet, back = v.seg(t, 6.3, 6.9), rock = wet ? Math.sin((t - Q.wet) * 4.6) * 0.1 * Math.exp(-(t - Q.wet) * 0.9) : 0;
    const st = { place, P: Object.assign({}, SUMO, SUMO_TWISTS[place].P), geo: { cx: 900, top: 420, R }, cy: 420 + R, waterY: 560, fx: [], vfx: [], by: [null, null], tip: (0.05 * v.seg(t, 1.2, 2.5) * (1 - v.seg(t, 2.8, 3.5)) + rock) * (1 - back), bob: 0, cheerT: t > Q.hit && t < 5 ? 1 : 0, toy: null, wave: wet && t < 5.4 ? 1 : 0, jet: { side: 1, t: -2, on: false, warn: false }, slap: { t: -3, x: 900, side: 1, who: 0, warn: false }, bear: { jump: -1, next: 9 }, beach: null, punch: null, gold: [0, 0], live: true };
    st.hw = st.P.hw; const b = [0, 1].map(k => { const m = G.mst; G.mst = st; try { return sumoMakeBall(k); } finally { G.mst = m; } }), [p, q] = b, on = (o, x) => { const m = G.mst; G.mst = st; try { o.x = x; o.y = sumoSurfY(x) - o.r + 1; } finally { G.mst = m; } o.nx = (x - 900) / R; o.ny = -Math.sqrt(1 - o.nx * o.nx); };
    // Pip waits, squats down and charges, and lets go
    const ch = v.seg(t, 1.05, 2.35), dash = t > 2.55 && t < 3.15, px = v.lerp(v.lerp(-150, -175, v.seg(t, 0.9, 1.4)), 96, v.ease.out(v.seg(t, 2.55, 3.15))) - 246 * io(v.seg(t, 5.7, 6.9)); st.b = b; on(p, 900 + px); p.vx = t > 5.7 && t < 6.9 ? -190 : dash ? 460 : 0; p.face = t > 5.7 && t < 6.7 ? -1 : 1; p.charging = t > 0.95 && t < 2.55; p.holdT = p.charging ? t - 0.95 : 0; p.charge = ch; p.dashT = dash ? 0.2 : 0; if (t > 3.4 && t < 5.5) { p.cheer = 1; p.y -= Math.abs(Math.sin((t - 3.4) * 6)) * 24; }
    // Bo rolls in, is hit, flies, splashes, and the ring lifts Bo back on to the mat
    q.floats = q.floats || 1; if (t < Q.hit) { on(q, 900 + v.lerp(225, 32, io(v.seg(t, 0.4, 2.7)))); q.vx = t > 0.5 && t < 2.6 ? -110 : 0; q.face = -1; }
    else if (!wet) { const u = v.seg(t, Q.hit, Q.wet); q.onMat = false; q.airT = 1; q.x = v.lerp(934, 1230, u); q.y = v.lerp(398, 552, u) - Math.sin(u * 3.14) * 150; q.vx = 260; q.vy = -200 + u * 500; q.dizzy = 1; q.face = -1; }
    else if (t < Q.up) { q.out = true; q.onMat = false; q.x = 1230; q.y = 556 + Math.sin(t * 6) * 3; q.face = -1; }
    else { const u = v.seg(t, Q.up, Q.down); on(q, 1125); if (u < 1) { q.onMat = false; q.rescue = true; q.airT = 1; q.x = v.lerp(1230, 1125, u); q.y = v.lerp(552, q.y, u) - Math.sin(u * 3.14) * 150; } q.face = -1; }
    if (t > Q.hit && t < Q.hit + 0.5) st.vfx.push({ kind: 'star', x: 940, y: 392, t: t - Q.hit, d: 0.5, s: 1.6 }); if (t > Q.up && t < Q.up + 0.5) st.vfx.push({ kind: 'popring', x: 1230, y: 540, r: 24, t: t - Q.up, d: 0.5, col: '#a94a36' });
    const o = { x: 900 + 12, y: 420, X: v.W / 2, Y: Q.gy, k: Q.k, match: { phase: 'live', wins: [0, 0] } }; v.scene('sumogarden', 60, { y: Q.gy + 140 * Q.k - 146 });
    pw6Stage(v, st, o, () => { MODES.sumo.draw(); }); pw6Stage(v, st, o, () => { MODES.sumo.drawTop(); });
    const at = (x, y) => [v.W / 2 + (x - 912) * Q.k, Q.gy + (y - 420) * Q.k], s = v.seg(t, Q.wet, Q.wet + 0.8), [sx, sy] = at(1230, 556);
    if (s > 0 && s < 1) for (let i = 0; i < 17; i++) { const an = -2.5 + i * 0.12, d = 20 + (i * 7 % 5) * 9; v.fillCircle(sx + Math.cos(an) * d * 1.4 * s, sy + Math.sin(an) * d * 2 * s + 70 * s * s, 3 * (1 - s) + 0.7, i & 1 ? '#f4f4ea' : '#a9d0d2'); }
    const [hx, hy] = at(940, 380), w = v.seg(t, Q.hit, Q.hit + 0.7); if (w > 0 && w < 1) v.label('BOING!', hx, hy - 24 - w * 8, 18, '#ffe08a'); if (t > Q.wet && t < Q.wet + 0.8) v.label('SPLASH!', sx - 22, sy - 44, 17, '#fff1c9'); if (t > 3.4) v.confetti(...at(p.x, p.y - 80), v.seg(t, 3.4, 5.2));
  },
});
