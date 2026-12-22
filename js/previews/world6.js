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

/* ---- 6-1 Monster Feeding ---- */
// Pip throws three things from the food wagon, Bo stacks them up on the tray, runs under Munch's nose and tosses the lot in
const PW6F = { k: 0.42, x0: 8, gy: 150, dish: ['apple', 'pie', 'cake'], at: [0.5, 1.35, 2.2], fly: 0.72, toss: 4.02, mouth: [578, 636] };
definePreview('Monster Feeding', {
  blurb: 'One cooks on the wagon, one runs with the tray. Feed the monsters before they get grumpy!',
  loop: 7, still: 3.55,
  draw(v, t) {
    const c = v.ctx, Q = PW6F, k = Q.k, X = x => (x - Q.x0) * k, Y = y => Q.gy + (y - 720) * k, big = u => v.ease.inOut(u), arc = (a, z, u, h) => [v.lerp(a[0], z[0], u), v.lerp(a[1], z[1], u) - 4 * h * u * (1 - u)];
    v.scene('feedgarden', 330, { y: Q.gy - 148 }); v.block(-4, Q.gy, v.W + 8, 40);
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
definePreview('Tug of War', {
  blurb: 'Pull on the drum\'s BOOM! Three perfect pulls send a whip down the rope.',
  loop: 7, still: 4.35,
  draw(v, t) {
    const ctx = v.ctx, k = t / 7, gy = 132, mid = 160, half = 44, kinds = [['bunny', 'duck'], ['pig', 'cat']];
    pvScene(v, 'tug62', c => {
      c.save(); c.scale(1 / 3, 1 / 3); SCENES.tugfair.sky(c, 960, 540, Brush.rng(11)); Brush.cloud(c, 170, 130, 230, {}, 4); Brush.cloud(c, 800, 170, 260, {}, 9); c.restore();
      c.save(); c.translate(mid, gy); c.scale(0.44, 0.44); TUGart.set(c, 'fair');
      for (const [x, y, kind, side] of TUGart.seats('fair')) { c.save(); c.translate(x, y); c.scale(0.72, 0.72); c.translate(0, 0); if (side) c.scale(-1, 1); YARD.critter(c, kind, { scarf: side ? '#4f86e8' : '#ff7a3c', mood: 'happy' }); c.restore(); }
      TUGart.wall(c, 'fair'); TUGart.ground(c, 'fair');
      c.fillStyle = '#4a2b14'; c.beginPath(); c.moveTo(-70, -2); c.lineTo(70, -2); c.bezierCurveTo(66, 34, 50, 40, 32, 40); c.lineTo(-32, 40); c.bezierCurveTo(-50, 40, -66, 34, -70, -2); c.fill(); c.restore();
    });
    const beats = [0.1, 0.24, 0.38, 0.5, 0.62], last = beats.reduce((m, b) => (k >= b ? b : m), -1), hit = (k - last) * 7, nxt = beats.find(b => b > k), prev = last < 0 ? -0.04 : last;
    const ease = b => v.ease.out(v.seg(k, b, b + 0.045)), whip = v.seg(k, 0.38, 0.47), won = k > 0.62, back = v.seg(k, 0.94, 1), fly = v.seg(k, 0.62, 0.72);
    const ro = (6 * ease(0.1) * (1 - ease(0.24)) - 7 * ease(0.24) - 6 * ease(0.38) - 9 * v.ease.out(v.seg(k, 0.45, 0.5)) - 14 * ease(0.62)) * (1 - back) + Math.sin(t * Math.PI * 4) * 0.8, e = hit < 0.5 && last > 0 ? 1 - hit / 0.5 : 0;
    // the drum and the frog
    const sq = hit < 0.16 ? 1 - hit / 0.16 : 0, u = nxt ? v.seg(k, prev, nxt) : v.phase(t, 0.7), hop = 4 * (nxt ? 23 : 8) * u * (1 - u), at = (x, y, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); fn(); ctx.restore(); };
    at(mid, gy - 3, 0.46, () => { ctx.scale(1 + sq * 0.05, 1 - sq * 0.09); TUGart.drum(ctx); });
    at(mid, gy - 24 + sq * 1.4 - hop, 0.5, () => YARD.critter(ctx, 'frog', { mood: sq > 0 || won ? 'joy' : 'happy', arms: hop > 7 ? [[-20, -28], [22, -29]] : [[-17, -10], [18, -10]], scarf: '#ffd34a' }));
    if (hit < 0.35 && last > 0) { ctx.save(); ctx.globalAlpha *= 1 - hit / 0.35; ctx.strokeStyle = '#fff1c9'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(mid, gy - 22, 20 + hit * 85, 4.5 + hit * 20, 0, 0, 6.3); ctx.stroke(); v.label('BOOM', mid, gy - 8, 12, '#fff1c9'); ctx.restore(); }
    // the mud in front
    const mud = 31, wave = x => gy + 1 + Math.sin(x * 0.2 + t * Math.PI * 2) * 0.5; const g = ctx.createLinearGradient(0, gy, 0, gy + 17); g.addColorStop(0, '#a8713e'); g.addColorStop(0.35, '#6b4322'); g.addColorStop(1, '#3d2210');
    const pit = () => { ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(mid - mud, gy); for (let x = -mud + 3; x < mud; x += 4) ctx.lineTo(mid + x, wave(x)); ctx.lineTo(mid + mud, gy); ctx.bezierCurveTo(mid + mud - 2, gy + 15, mid + mud - 9, gy + 17.5, mid + 14, gy + 17.5); ctx.lineTo(mid - 14, gy + 17.5); ctx.bezierCurveTo(mid - mud + 9, gy + 17.5, mid - mud + 2, gy + 15, mid - mud, gy); ctx.fill(); ctx.strokeStyle = 'rgba(255,226,180,0.6)'; ctx.lineWidth = 1; ctx.beginPath(); for (let x = -mud + 2; x < mud; x += 4) ctx.lineTo(mid + x, wave(x)); ctx.stroke(); };
    // the teams
    const hand = d => mid + ro + d * half, trip = k > 0.46 && !won, boX = d => hand(1) + 8 + d;
    kinds[0].forEach((kind, i) => at(hand(-1) - 26 - i * 21, gy - (won && back === 0 ? Math.abs(Math.sin((t + i * 0.2) * 7)) * 7 : 0), 0.45, () => YARD.critter(ctx, kind, { scarf: '#ff7a3c', lean: won ? 0 : -(0.14 + 0.3 * e), mood: won ? 'joy' : e > 0.3 ? 'strain' : 'happy', arms: won ? [[-19, -33], [21, -33]] : [[13, -13], [20, -13]] })));
    kinds[1].forEach((kind, i) => {
      const f = v.seg(k, 0.65 + i * 0.045, 0.76 + i * 0.045), x0 = mid + 28 + 26 + i * 21, tx = mid + (i ? 12 : -14), bk = back > 0; if (f > 0 && f < 1) at(v.lerp(x0, tx, f), gy - Math.sin(f * Math.PI) * 34 + f * 6 - 7, 0.45, () => { ctx.rotate(-f * 6.3); ctx.translate(0, 15); ctx.scale(-1, 1); YARD.critter(ctx, kind, { scarf: '#4f86e8', mood: 'scared', arms: [[-19, -33], [21, -33]] }); });
      else at(f >= 1 && !bk ? tx : hand(1) + 26 + i * 21, f >= 1 && !bk ? gy + 7 : gy, 0.45, () => { ctx.scale(-1, 1); YARD.critter(ctx, kind, { scarf: '#4f86e8', lean: f >= 1 ? 0 : trip ? 0.4 : -(0.14 + 0.2 * e), mood: f >= 1 && !bk ? 'dizzy' : trip ? 'scared' : e > 0.3 ? 'strain' : 'happy', mud: f >= 1 && !bk ? 1 : 0, arms: f >= 1 && !bk ? [[-17, -10], [17, -9]] : [[13, -13], [20, -13]] }); });
    });
    v.hero(0, hand(-1) - 8, gy + (won && back === 0 ? v.hop(v.phase(t, 0.45), 11) : 0), { s: 0.95, face: 1, rot: won ? 0 : -0.16 - 0.24 * e, mood: won ? 'joy' : 'grit' });
    const bf = won ? fly : 0; v.hero(1, won && !back ? v.lerp(mid + 30, mid + 1, bf) : boX(0), won && !back ? gy + 8 * bf - Math.sin(bf * Math.PI) * 14 : gy, { s: 0.95, face: -1, rot: won ? -0.9 * Math.sin(bf * Math.PI) : trip ? -0.55 : 0.16 + 0.2 * e, shadow: !won, mood: won ? 'dizzy' : trip ? 'wow' : 'grit' });
    pit();
    for (const [a, x] of [[0.7, 1], [0.76, -14], [0.805, 12]]) { const q = v.seg(k, a, a + 0.09); if (q > 0 && q < 1) for (let i = 0; i < 9; i++) { const an = -2.7 + i * 0.28; v.fillCircle(mid + x + Math.cos(an) * 26 * q, gy - 2 + Math.sin(an) * 34 * q + 30 * q * q, 2.6 * (1 - q) + 0.5, i & 1 ? '#8a5a30' : '#6b4322'); } }
    // the rope, with the whip's wave running along it
    const y0 = gy - 6, rx = x => { const d = x - v.lerp(hand(-1), hand(1) + 30, whip); return whip > 0 && whip < 1 ? -15 * Math.exp(-d * d / 90) : 0; }, x0 = hand(-1) - 52, x1 = won && !back ? mid + 34 : hand(1) + 52, run = () => { ctx.beginPath(); for (let x = x0; x <= x1; x += 2) ctx.lineTo(x, won && !back && x > mid - mud ? gy - 1 : y0 + rx(x)); ctx.stroke(); };
    ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = '#4c2f20'; ctx.lineWidth = 4.2; run(); ctx.strokeStyle = '#d8a865'; ctx.lineWidth = 2.6; run();
    const bx = won && !back ? hand(-1) + 26 : mid + ro; ctx.fillStyle = '#8c1f1a'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(bx, y0); ctx.lineTo(bx + d * 8, y0 - 5); ctx.lineTo(bx + d * 8, y0 + 4.5); ctx.fill(); ctx.fillStyle = '#ff6a58'; ctx.beginPath(); ctx.moveTo(bx, y0); ctx.lineTo(bx + d * 6.8, y0 - 3.6); ctx.lineTo(bx + d * 6.8, y0 + 3.2); ctx.lineTo(bx, y0); ctx.lineTo(bx + d * 4, y0 + 11); ctx.lineTo(bx + d, y0 + 9); ctx.fill(); ctx.fillStyle = '#8c1f1a'; }
    if (hit < 0.6 && last === 0.24) v.label('Perfect!', hand(-1) - 8, gy - 38, 12, '#ffe08a'); if (whip > 0 && k < 0.5) v.label('WHIP!', hand(-1) + 4, gy - 40, 15, '#ffe08a'); if (k > 0.7 && k < 0.82) v.label('SPLASH!', mid, gy - 62, 18, '#fff1c9'); if (k > 0.7) v.confetti(hand(-1), gy - 50, v.seg(k, 0.7, 0.92));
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
    pvScene(v, 'rail63', g => { g.scale(k, k); g.translate(-Q.x0, -Q.y0); for (let i = Math.floor(V.x / GROUNDA.w); i * GROUNDA.w < V.x + V.w; i++) { const cv = GROUNDA.strip(i); g.drawImage(cv, i * GROUNDA.w, 0, cv.width / GROUNDA.sc, cv.height / GROUNDA.sc); } });
    // where the train is: its nose runs along the three lines
    const d = t < 1.7 ? v.lerp(1030, 1150, v.seg(t, 0, 1.7)) : v.lerp(1150, 1612, v.ease.out(v.seg(t, 1.7, 4.6))), go = t < 4.5, trail = []; for (let q = d - 420; q <= d; q += 2) { const u = q / RLY.step, i = Math.floor(u), a = this.path[i], b = this.path[i + 1]; trail.push({ x: v.lerp(a[0], b[0], u - i), y: v.lerp(a[1], b[1], u - i), h: 0 }); }
    const set = t > 0.95, rail = {}; for (const id in RLYS) rail[id] = new Uint8Array(RLYS[id].n + 1).fill(1); for (const i of RLYS.a2.missing) rail.a2[i] = 0; this.gap.forEach((i, n) => { if (t > Q.lay[n]) rail.a2[i] = 1; });
    const tr = { id: 0, cars: Q.cars, trail, rem: 0, state: 'run', t, v: go ? 60 : 0, odo: d, dirt: [], seg: RLYS.a2, s: d - 1160 }, st = { part: 0, phase: 'run', rail, pop: this.gap.map((i, n) => ({ id: 'a2', i, t: (t - Q.lay[n]) * 4 })).filter(q => q.t > 0 && q.t < 1), bridges: [], trains: [tr], home: t > Q.home ? ['pig'] : [], sw: { a1: { set, t: set ? t - 0.95 : t + 1, lever: RLYS.a1.j.lever, past: d > 1160 } }, swap: 0 };
    const stop = { kind: 'station', line: 'a2', s: 452, name: 'Sunny Farm', who: 'pig', homeT: Math.max(0, t - Q.home) }, joy = t > Q.home && t < 7.6, L = [], put = (y, f) => L.push([y, f]);
    // Pip along the gap and on to the platform, Bo at the lever
    const pt = i => rlyPiece(RLYS.a2, this.gap[i]), P = t < 0.95 ? [v.lerp(1130, pt(0).x, io(v.seg(t, 0.1, 0.95))), v.lerp(530, pt(0).y, io(v.seg(t, 0.1, 0.95)))] : t < 1.8 ? [v.lerp(pt(0).x, pt(3).x, v.seg(t, 1, 1.75)), v.lerp(pt(0).y, pt(3).y, v.seg(t, 1, 1.75))] : [v.lerp(pt(3).x, 1610, io(v.seg(t, 1.8, 3.3))), v.lerp(pt(3).y, 646, io(v.seg(t, 1.8, 2.6)))], laid = Q.lay.filter(q => t > q).length, bx = t < 2.6 ? 1072 : v.lerp(1072, 1350, io(v.seg(t, 2.6, 4.4))), by = t < 2.6 ? 528 : v.lerp(528, 640, io(v.seg(t, 2.6, 4)));
    const run = t < 1.75 || t > 1.8 && t < 3.3, hop = n => (joy ? Math.abs(Math.sin((t - Q.home) * 6 + n)) * 22 : 0);
    put(P[1] + 2, () => { v.hero(0, P[0], P[1] - hop(0), { s: 1.45, face: t > 3.4 && t < 5 ? -1 : 1, pose: laid < 4 ? 'carry' : undefined, mood: joy ? 'joy' : 'happy', vx: run ? 200 : 0, air: joy }); v.game(() => RAILA.stack(4 - laid, P[0], P[1] - 62, 0.5, t, 0)); });
    put(by + 2, () => v.hero(1, bx, by - hop(1), { s: 1.45, face: 1, tilt: t > 0.78 && t < 1.1 ? 0.2 : 0, pose: t > 0.75 && t < 1.15 ? 'push' : undefined, mood: joy ? 'joy' : t > 0.9 && t < 1.5 ? 'grit' : 'happy', vx: t > 2.6 && t < 4.3 ? 200 : 0, air: joy }));
    c.save(); c.scale(k, k); c.translate(-Q.x0, -Q.y0);
    v.game(() => {
      for (const q of MINIS.flat) if (q.x > V.x - 200 && q.x < V.x + V.w + 200) MINIS.pic(q); RAILA.rails(st, V, t);
      for (const q of MINIS.list) if (q.x + q.box[2] > V.x && q.x + q.box[0] < V.x + V.w && q.y > V.y - 20 && q.y + q.box[1] < V.y + V.h && !(q.man === undefined && Math.abs(q.x - 1090) < 70 && q.y > 460 && q.y < 640)) put(q.y, () => v.game(() => { if (q.man !== undefined) MINIS.drawFolk(q, t); else { MINIS.pic(q); if (q.live) q.live(t, q.x, q.y); } }));
      tr.cars.forEach((_, i) => put(rlyCar(tr, i).y + 8, () => v.game(() => RAILA.car(st, tr, i, t)))); RAILA.halt(st, stop, t, (y, f) => put(y, () => v.game(f))); RAILA.boards(st, 'a1', (y, f) => put(y, () => v.game(f)), t); const l = st.sw.a1; put(l.lever[1] + 3, () => v.game(() => RAILA.lever(l.lever[0], l.lever[1], l.set, l.t, l.past, t)));
    });
    L.sort((a, b) => a[0] - b[0]); for (const q of L) q[1](); c.restore();
    if (t > 0.98 && t < 1.7) v.label('This way!', X(1098), Y(420) - v.seg(t, 0.98, 1.3) * 6, 14, '#a8f09a'); if (laid && t < 2.2) v.label('x' + laid, X(P[0]), Y(P[1] - 116), 12 + laid * 1.5, v.c.gold);
    if (joy) { v.label('Home!', X(1500), Y(478) - 5 * v.ease.back(v.seg(t, Q.home, Q.home + 0.4)), 18, '#fff3c0'); v.confetti(X(1500), Y(520), v.seg(t, Q.home, Q.home + 1.6)); }
    const dark = Math.max(v.seg(t, 7.72, 8), 1 - v.seg(t, 0, 0.2)); if (dark > 0) { c.fillStyle = `rgba(20,16,30,${dark})`; c.fillRect(0, 0, v.W, v.H); }
  },
});

/* ---- 6-4 Sumo Bounce ---- */
// a sumo ball at (x, y), radius r, painted with the level's own pieces (SUMOart, POOL)
function pw6Ball(v, id, x, y, r, o = {}) {
  const c = v.ctx, k = r / 30, sq = o.sq || 0, m = o.mood || 'happy'; c.save(); c.globalAlpha *= o.alpha === undefined ? 1 : o.alpha; c.translate(x, y); c.scale(1 + sq, 1 - sq); c.scale(k, k);
  const ring = front => { if (!o.float) return; c.save(); c.translate(0, 9); c.scale(1.42, 1.42); POOL.ring(c, '#ff5f6d', front, 27); c.restore(); }; ring(false); SUMOart.top(c, id); SUMOart.ball(c, id, false); c.save(); c.rotate(o.spin || 0); SUMOart.seams(c, id); c.restore(); SUMOart.belt(c, id); ring(true);
  const f = o.face || 1, ink = '#241a33'; for (const s of [-1, 1]) { const ex = s * 9 + f * 4; if (m === 'joy') { c.strokeStyle = ink; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.arc(ex, -7, 5, 3.5, 5.9); c.stroke(); } else if (m === 'out') { c.strokeStyle = ink; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - 4, -13); c.lineTo(ex + 4, -5); c.moveTo(ex + 4, -13); c.lineTo(ex - 4, -5); c.stroke(); } else { c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(ex, -9, 6.6, m === 'grit' ? 5.6 : 8, 0, 0, 6.3); c.fill(); c.fillStyle = ink; circleOn(c, ex + f * 2, -8, m === 'wow' ? 2.4 : 3.8); c.fill(); if (m === 'grit') { c.strokeStyle = ink; c.lineWidth = 3.4; c.beginPath(); c.moveTo(ex - s * 6, -13); c.lineTo(ex + s * 7, -18); c.stroke(); } } }
  c.fillStyle = m === 'joy' || m === 'wow' ? '#7a2a3a' : ink; c.beginPath(); c.ellipse(f * 3, 3, m === 'joy' ? 6 : m === 'wow' ? 4 : 4.4, m === 'joy' ? 5 : m === 'wow' ? 5 : 1.6, 0, 0, 6.3); c.fill();
  for (const h of o.hands || [[-30, 4], [30, 4]]) { c.fillStyle = id ? '#182a66' : '#701a17'; circleOn(c, h[0], h[1], 9.6); c.fill(); c.fillStyle = id ? '#7faaf4' : '#ff9470'; circleOn(c, h[0], h[1], 7.4); c.fill(); }
  c.restore(); if (o.charge > 0) { c.strokeStyle = 'rgba(20,16,34,0.45)'; c.lineWidth = 4; circleOn(c, x, y, r + 7); c.stroke(); c.strokeStyle = o.charge >= 1 ? '#ffd34a' : id ? v.c.bo : v.c.pip; c.lineWidth = 2.6; c.beginPath(); c.arc(x, y, r + 7, -1.571, -1.571 + 6.283 * o.charge); c.stroke(); }
}
// Bo rolls at Pip, Pip charges up and boings Bo into the pool; the swim ring pops Bo back up, and the mat rocks with the splash
definePreview('Sumo Bounce', {
  blurb: 'Boing the other ball off the mat. The mat tips, jets blow, and an octopus wants its hat back!',
  loop: 7, still: 3.35,
  draw(v, t) {
    const c = v.ctx, k = t / 7, wy = 142, sc = 0.44, X = 160, r = 12, R = 700, hw = 280;
    pvScene(v, 'sumo64', q => { q.save(); q.scale(1 / 3, 1 / 3); SCENES.sumogarden.sky(q, 960, 540, Brush.rng(11)); Brush.cloud(q, 210, 170, 300, {}, 4); Brush.cloud(q, 560, 130, 220, {}, 7); Brush.cloud(q, 880, 230, 260, {}, 9); q.restore(); q.save(); q.translate(X, wy); q.scale(sc, sc); for (let i = 0; i < 9; i++) Brush.tree(q, -370 + i * 92, -4, 120 + i % 3 * 30, { leaf: ['#5fae52', '#74bd55', '#4c9f56'][i % 3] }, i + 3, ['oak', 'birch', 'poplar'][i % 3]); POOL.set.garden(q); for (const [x, y, kind, side, ring] of POOL.floats('garden')) if (!ring) { q.save(); q.translate(x, y); if (side) q.scale(-1, 1); YARD.critter(q, kind, { scarf: side ? '#4f86e8' : '#ff7a3c' }); q.restore(); } POOL.under.garden(q); q.restore(); });
    const hit = 0.4, fly = v.seg(k, hit, 0.56), wet = k > 0.56, up = v.seg(k, 0.64, 0.8), rock = wet ? Math.sin((k - 0.56) * 34) * 0.13 * Math.exp(-(k - 0.56) * 7) : 0, tip = (0.05 * v.seg(k, 0.2, 0.38) * (1 - v.seg(k, 0.44, 0.52)) + rock) * (1 - v.seg(k, 0.95, 1)), top = 86, pv = 96;
    const surf = lx => { const y = POOL.cap(lx, R) - pv; return [X + sc * (lx * Math.cos(tip) - y * Math.sin(tip)), top + sc * (pv + lx * Math.sin(tip) + y * Math.cos(tip))]; };
    // the floats under the mat, the mat
    for (let i = 2; i >= 0; i--) { c.save(); c.translate(X + tip * (i + 1) * 10, wy + 2 - i * 10); c.scale(sc, sc); SUMOart.tube(c, ['#3fb6ff', '#ffd34a', '#ff8fb0'][i], '#ffffff', 118 - i * 13); c.restore(); }
    c.save(); c.translate(X, top + pv * sc); c.rotate(tip); c.scale(sc, sc); c.translate(0, -pv); POOL.mat.garden(c); for (const s of [-1, 1]) { c.save(); c.translate(s * hw, POOL.cap(hw, R)); POOL.end.garden(c); c.restore(); } c.restore();
    // Pip: waits, charges, lets go
    const pl = v.lerp(v.lerp(-70, -110, v.seg(k, 0.12, 0.3)), 40, v.ease.out(v.seg(k, 0.36, 0.44))) - 110 * v.ease.inOut(v.seg(k, 0.84, 1)), ch = v.seg(k, 0.12, 0.34) * (k < 0.36 ? 1 : 0), [px, py] = surf(pl), joy = k > 0.44 && k < 0.8, hp = joy ? v.hop(v.phase(t, 0.5), 9) : 0, dash = k > 0.36 && k < 0.44;
    // Bo: rolls in, is hit, flies, splashes, pops up in a bubble and lands
    const bl = v.lerp(150, 2, v.ease.inOut(v.seg(k, 0.06, 0.36))), [bx0, by0] = surf(k < hit ? bl : 40), ex = 292, back = surf(150); let bx = bx0, by = by0 - r, mood = k > 0.3 ? 'grit' : 'happy', a = 1;
    if (k >= hit) { if (!wet) { bx = v.lerp(bx0, ex, fly); by = v.lerp(by0 - r, wy, fly) - Math.sin(fly * Math.PI) * 46; mood = 'wow'; } else if (up <= 0) { bx = ex; by = wy + 3 + Math.sin(t * 8); mood = 'out'; } else { bx = v.lerp(ex, back[0], up); by = v.lerp(wy, back[1] - r, up) - Math.sin(up * Math.PI) * 62; mood = 'happy'; a = up < 1 ? 0.8 : 1; } }
    pw6Ball(v, 0, px, py - r - hp, r, { float: true, mood: joy ? 'joy' : ch > 0 || dash ? 'grit' : 'happy', charge: ch, sq: ch * 0.12, spin: pl / 30, face: 1, hands: joy ? [[-30, -26], [30, -26]] : dash ? [[34, -10], [33, 10]] : ch > 0 ? [[-36, -4], [26, 6]] : null });
    if (dash) { c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2; for (const d of [-6, 0, 6]) v.line(px - 16, py - r + d, px - 30 - (d ? 0 : 8), py - r + d, 'rgba(255,255,255,0.8)', 2); }
    pw6Ball(v, 1, bx, by, r, { float: k < 0.6 || k > 0.97, mood, spin: k < hit ? bl / 30 : (bx - 160) / 12, face: -1, alpha: a, hands: k >= hit && (!wet || (up > 0 && up < 1)) ? [[-31, -22 + Math.sin(t * 40) * 6], [31, -22 - Math.sin(t * 40) * 6]] : null });
    if (up > 0 && up < 1) { c.strokeStyle = 'rgba(235,250,255,0.95)'; c.lineWidth = 1.6; v.circle(bx, by, r + 5); c.stroke(); c.fillStyle = 'rgba(190,232,255,0.22)'; c.fill(); }
    // the water in front
    const g = c.createLinearGradient(0, wy, 0, v.H); g.addColorStop(0, 'rgba(127,227,240,0.75)'); g.addColorStop(1, 'rgba(26,111,174,0.4)'); const wave = wet ? 3 * Math.exp(-(k - 0.56) * 8) : 0, f = x => wy + 2 + Math.sin(x * 0.07 + t * 1.795) * (0.8 + wave); c.fillStyle = g; c.beginPath(); c.moveTo(0, v.H); for (let x = 0; x <= v.W; x += 8) c.lineTo(x, f(x)); c.lineTo(v.W, v.H); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 1.4; c.beginPath(); for (let x = 0; x <= v.W; x += 8) c.lineTo(x, f(x)); c.stroke();
    const s = v.seg(k, 0.56, 0.68); if (s > 0 && s < 1) for (let i = 0; i < 17; i++) { const an = -2.5 + i * 0.12, d = 20 + (i * 7 % 5) * 9; v.fillCircle(ex + Math.cos(an) * d * 1.5 * s, wy + Math.sin(an) * d * 2.2 * s + 74 * s * s, 3.2 * (1 - s) + 0.8, i & 1 ? '#ffffff' : '#a8ecff'); }
    if (k > hit && k < 0.5) { const q = v.seg(k, hit, 0.5); v.star(bx0 - 4, by0 - r, 15 * (1 - q)); v.label('BOING!', bx0, by0 - 46 - q * 8, 17, '#ffe08a'); } if (k > 0.57 && k < 0.7) v.label('SPLASH!', 276, wy - 40, 16, '#ffffff'); if (joy) v.confetti(px, py - 40, v.seg(k, 0.44, 0.74));
  },
});
