/* Pip & Bo - Level previews for World 21 Sky Kingdom (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw21. The land and the things in it are the levels' own paintings, small
   (js/levels/world21/: sky-land.js, balloon-art.js, kite-art.js, cloud-art.js, plane-art.js). */
'use strict';

if (typeof definePreview === 'function') {
  // lands of the world for the cards (five kept backdrops for the four of them)
  SkyLand.scene('w21dawn', 'palace', 'firstlight'); SkyLand.scene('w21squall', 'stormsea', 'squall');
  const pw21 = {
    // two lands that melt into each other, u = 0..1; dy: how far each has sunk
    melt(v, a, xa, da, b, xb, db, u) { const c = v.ctx; if (u < 1) v.scene(a, xa, { y: da }); if (u > 0) { c.save(); c.globalAlpha = u; v.scene(b, xb, { y: db }); c.restore(); } },
    tint(v, col, a) { const c = v.ctx; if (a <= 0) return; c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = a; c.fillStyle = col; c.fillRect(-10, -10, 340, 200); c.restore(); },
    // clouds that go by; pal: the colours of one of the world's skies
    cloud(v, look, n, x, y, k, a = 1) { if (y > -90 && y < 260 && x > -170 && x < 490) v.pic('cl' + look + n % 3, [-190, -170, 190, 90], q => QB.cloud(Quill.raw(q), 0, 20, 290, SkyLand.LOOK[look].cloud, n % 3 * 7 + 3), x, y, k, { a }); },
    // the level's live drawing in its own px: k card px each
    own(v, k, fn) { const c = v.ctx; c.save(); c.scale(k, k); try { v.game(() => Quill.bare(fn)); } finally { c.restore(); } },
    rope(v, x0, y0, x1, y1, w = 1, sag = 0, col) { this.own(v, 1, () => BLart.rope(x0, y0, x1, y1, w, sag, col)); },
  };

  // ----- BEGIN 21-1 Hot Air Balloon Climb preview -----
  // Off the fair in the morning, up into the storm, a bolt tears the cloth, Bo hoists a patch, and out into the first light.
  definePreview('Hot Air Balloon Climb', {
    blurb: 'Your weight steers, the burner lifts. Patch the cloth, dodge the lightning and fly right through the storm to the sunrise.',
    loop: 7, still: 1.2,
    draw(v, t) {
      const c = v.ctx, S = (a, b) => v.ease.inOut(v.seg(t, a, b)), up = 150 * v.ease.in(v.seg(t, 0.5, 2.4)), k = 0.44, storm = S(2.05, 2.45), late = S(4.55, 4.95);
      if (late < 1) pw21.melt(v, 'w21morning', 30, up, 'w21squall', 60 + t * 6, 60, storm); if (late > 0) { c.save(); c.globalAlpha = late; v.scene('w21dawn', 210, { y: 42 * (1 - S(4.6, 6.2)) }); c.restore(); }
      // the fair it leaves behind
      const gy = 158 + (t < 0.5 ? 0 : 400 * v.ease.in(v.seg(t, 0.5, 2.1))); if (gy < 260) { v.pic('lawn', [-370, -40, 370, 80], q => SkyInk.isle(q, 720, 90, { P: 'meadow', seed: 4, vines: 6, grass: 9, flowers: ['#e8dcc0', '#d2a548'] }), 160, gy + 4, 0.5); v.pic('tent', [-125, -198, 125, 8], q => BLart.marquee(q, 0, 0.94), 40, gy + 5, 0.42); for (const [x, i] of [[262, 0], [300, 1]]) v.pic('stall' + i, [-54, -100, 54, 8], q => BLart.stall(q, i), x, gy + 5, 0.46); }
      // up through the clouds, twice
      for (const [a, b, look] of [[1.35, 3.0, 'morning'], [3.9, 5.3, 'squall']]) { const u = (t - a) / (b - a); if (u > 0 && u < 1) for (let i = 0; i < 9; i++) pw21.cloud(v, look, i, 10 + (i * 83) % 330, -110 - (i * 53) % 150 + u * 500, 0.62 + (i % 3) * 0.12, 0.96); }
      const x = 160 + Math.sin(t * 1.5) * 9, y = 158 + 3 * Math.sin(t * 2) * v.seg(t, 0.6, 1.2), rip = t > 2.95 && t < 3.95, sew = v.seg(t, 3.35, 3.95), jolt = t > 2.95 && t < 3.3 ? Math.sin(t * 40) * 0.025 : 0, burn = t < 5.4 ? 0.65 + 0.3 * Math.sin(t * 11) : 0.12, joy = t > 5.3;
      if (t > 2.88 && t < 3.06) { pw21.own(v, 0.4, () => BLart.bolt((x + 30) / 0.4, -20, 100, Math.floor(t * 20), 1, 1.2)); c.fillStyle = 'rgba(232,236,226,0.28)'; c.fillRect(-10, -10, 340, 200); }
      c.save(); c.translate(x, y); c.rotate(Math.cos(t * 1.5) * 0.035 + jolt);
      const bag = (key, box, paint, dx = 0, dy = 0, o) => v.pic(key, box, paint, dx * k, (dy - 190) * k, k, o); bag('bag', [-103, -120, 103, 140], q => BLart.bag(q));
      if (t > 3.95) bag('patch', [-17, -15, 17, 15], q => BLart.patch(q, 1), 56, 6, { rot: 0.3 }); else if (rip) { bag('tear', [-16, -25, 16, 25], q => BLart.tear(q), 58, 4); if (sew > 0) bag('patch', [-17, -15, 17, 15], q => BLart.patch(q, 1), v.lerp(90, 56, sew), v.lerp(150, 6, sew), { rot: 0.3 * sew }); }
      pw21.own(v, k, () => { ctx.save(); ctx.translate(0, -61); BLart.flame(t, burn); ctx.restore(); for (const s of [-1, 1]) { BLart.rope(s * 18, -64, s * 54, -2, 2); BLart.rope(s * 84, -160, s * 122, -2, 2.8, 4); } }); v.glow(0, -34, 40, '#ffb04a', 0.2 + 0.3 * burn);
      v.pic('deck', [-142, -78, 142, 74], q => BLart.deck(q), 0, 0, k); v.hero(0, -3, -1, { s: 0.62, face: 1, mood: joy ? 'joy' : rip ? 'grit' : 'happy', air: false, pose: joy ? 'cheer' : undefined }); v.hero(1, v.lerp(-36, 38, S(2.4, 3.2)), -1, { s: 0.62, face: t > 2.4 ? 1 : -1, mood: joy ? 'joy' : rip ? 'wow' : 'happy', pose: sew > 0 && sew < 1 || joy ? 'cheer' : undefined, air: false }); v.pic('rail', [-135, -36, 135, 14], q => BLart.rail(q), 0, 0, k); c.restore();
      if (storm > 0 && late < 1) { c.save(); c.globalAlpha = storm * (1 - late); for (let i = 0; i < 26; i++) { const rx = (i * 53) % 330, ry = (i * 67 + t * 420) % 210; v.line(rx, ry, rx - 3, ry + 11, 'rgba(210,220,222,0.45)', 0.9); } c.restore(); }
      if (joy) v.confetti(x, 50, v.seg(t, 5.35, 6.9), 24);
    },
  });
  // ----- END 21-1 Hot Air Balloon Climb preview -----

  // ----- BEGIN 21-2 Kite Tandem preview -----
  // Pip runs the roofs and swings over the gap on the string of Bo's kite; at dusk both ride the dragon.
  definePreview('Kite Tandem', {
    blurb: 'One runs the roofs, one flies the kite. Jump, hold the string, and be carried: over the market, up on lanterns, onto a dragon.',
    loop: 6.8, still: 1.9,
    draw(v, t) {
      const c = v.ctx, e = v.ease.inOut, night = v.seg(t, 2.9, 3.7), B = 134, cam = 196 * Math.min(t, 3.4) - 30, X = x => x - cam, k = 0.5;
      v.scene('w21town', cam * 0.5 + Math.max(0, t - 3.4) * 30, { y: 2 }); pw21.tint(v, '#6d6a9c', night * 0.92);
      for (const [x, y, i, s] of [[56, 34, 1, 0.42], [196, 26, 4, 0.36], [292, 46, 2, 0.4]]) v.pic('far' + i, [-74, -50, 26, 84], q => KTart.far(q, i), x + Math.sin(t + i) * 4, y + Math.sin(t * 1.3 + i) * 3, s, { rot: Math.sin(t * 1.1 + i) * 0.12, a: 0.9 });
      const sink = 150 * v.ease.in(v.seg(t, 3.0, 3.9));
      if (sink < 149) for (const [x, w, i] of [[-60, 700, 1], [600, 660, 3]]) { const h = { w, d: 260, k: i, seed: i * 5 + 3 }; if (X(x) > 340 || X(x) + w * k < -20) continue; v.pic('loft' + i, [-105, -154, 105, 6], q => KTart.loft(q, 130, 78, (i + 2) % 5, i + 4), X(x) + 150, B + 1 + sink, k); for (const [n, a] of [['', 1], ['L', night]]) if (a > 0) for (let b = -14; b < w + 14; b += 240) { const m = Math.min(240, w + 14 - b); if (X(x + b * k) < 330 && X(x + (b + m) * k) > -10) v.pic('house' + i + b + n, [b - 1, -5, b + m + 1, 120], q => KTart.front(q, h, [b - 1, -5, m + 2, 126], !!n), X(x), B + sink, k, { a }); } }
      const kite = (x, y, a) => { v.pic('kite', [-67, -42, 67, 34], q => KTart.kite(q, 1), x, y - 6, 0.6, { rot: a }); v.hero(1, x - 1, y + 5, { face: 1, mood: 'happy', s: 0.68, air: true, pose: 'hang', shadow: false }); }, line = (x0, y0, x1, y1, sag) => pw21.rope(v, x0, y0, x1, y1, 0.8, sag, '#f0e0b8');
      const swap = v.seg(t, 3.0, 3.6);
      if (swap < 1) { // over the gap
        const px = 120, hang = t > 1.0 && t < 2.62, py = hang ? B - 14 - 32 * Math.sin(v.seg(t, 1.0, 2.62) * 3.14) : t < 0.8 || t > 2.62 ? B : B - 14 * v.seg(t, 0.8, 1.0), kx = px + 62 + (hang ? 10 : 0), ky = Math.max(36, py - 66 - (hang ? 12 : 0)); c.save(); c.globalAlpha = 1 - swap; line(px + 7, py - (hang ? 27 : 15), kx - 6, ky + 2, hang ? 0 : 12); kite(kx, ky, hang ? -0.1 : 0.1); v.hero(0, px, py, { face: 1, mood: hang ? 'joy' : 'happy', s: 0.86, vx: hang ? 0 : 260, air: hang || py < B, pose: hang ? 'hang' : undefined }); for (let i = 0; i < 4; i++) if (X(330 + i * 60) > px) v.star(X(330 + i * 60), B - 52 - 18 * Math.sin((i + 0.6) / 4 * 3.14), 5.5, '#eebc4a', Math.sin(t * 3 + i) * 0.2); c.restore();
      }
      if (swap > 0) { // the dragon ride
        const hx = -170 + 392 * e(v.seg(t, 3.0, 4.3)) + 7 * Math.sin(t * 1.3), Y = x => 112 + Math.sin(x * 0.022 - t * 3.2) * 13, s = 0.5;
        pw21.own(v, s, () => ['#4a817a', '#d2a044', '#b04434'].forEach((col, i) => KTart.strip((hx - 236) / s, Y(hx - 236) / s + i * 3 - 3, -1, 60 + i * 12, 9, col, t, i)));
        for (let i = 12; i >= 1; i--) { const x = hx - 8 - i * 18.5; v.pic('hoop' + i, [-36, -64, 34, 52], q => KTart.hoop(q, i), x, Y(x), s, { rot: Math.atan2(Y(x + 6) - Y(x - 6), 12) }); if (i % 3 === 0) v.glow(x, Y(x), 24, '#f0a050', 0.25); }
        const hy = Y(hx); v.pic('jaw', [-26, -24, 86, 52], q => KTart.jaw(q), hx + 8, hy + 6, s, { rot: 0.16 + Math.sin(t * 5) * 0.1 }); v.pic('head', [-118, -120, 118, 94], q => KTart.head(q), hx, hy, s); pw21.own(v, s, () => { ctx.fillStyle = '#8a2c22'; circle(hx / s + 31, hy / s - 27, 7.4); ctx.fill(); ctx.fillStyle = '#1c1014'; circle(hx / s + 32, hy / s - 27, 4.6); ctx.fill(); ctx.fillStyle = '#fffbe8'; circle(hx / s + 34, hy / s - 30, 2); ctx.fill(); });
        const rx = hx - 82, kx = hx + 82, ky = 62 + Math.sin(t * 2.2) * 9; v.hero(0, rx, Y(rx) - 22 + v.hop(v.phase(t, 0.8, 0), 6), { face: 1, mood: 'joy', s: 0.8, pose: 'cheer', shadow: false }); line(hx + 30, hy + 12, kx - 6, ky + 2, 8); kite(kx, ky, Math.sin(t * 2) * 0.1); if (t > 4.6) v.confetti(150, 54, v.seg(t, 4.6, 6.7), 22);
      }
    },
  });
  // ----- END 21-2 Kite Tandem preview -----

  // ----- BEGIN 21-3 Cloud Bridge Builder preview -----
  // Pip and Bo run from one island to the next, each on the clouds the other one blows; the whale swims past, the castle waits.
  definePreview('Cloud Bridge Builder', {
    blurb: 'Your clouds only hold your friend, and theirs hold you. Bounce up a storm tower, ride a sky whale, outrun a melting road.',
    loop: 6.4, still: 2.5,
    draw(v, t) {
      const c = v.ctx, Y = 124, e = v.ease.inOut, late = v.seg(t, 3.2, 4.6), cam = 296 * e(v.seg(t, 1.2, 4.6)), X = x => x - cam;
      pw21.melt(v, 'w21seas', cam * 0.5, 0, 'w21dawn', cam * 0.5 - 90, 14, e(late));
      const wx = 40 + t * 40, wy = 151 + Math.sin(t * 1.4) * 4; v.pic('tail', [-104, -70, 38, 70], q => CBart.tail(q), wx - 296 * 0.3, wy + 80 * 0.3, 0.3, { rot: Math.sin(t * 2) * 0.2 }); v.pic('whale', [-342, -22, 370, 222], q => CBart.whale(q, true), wx, wy, 0.3); v.pic('eye', [-14, -12, 14, 12], q => { CBart.eye(q); CBart.iris(q); }, wx + 72, wy + 24, 0.3);
      const isle = (key, x, w, P, o) => v.pic(key, [-w / 2 - 14, -24, w / 2 + 14, 190], q => SkyInk.isle(Quill.raw(q), w, 130, Object.assign({ P: SkyInk.ROCK[P], vines: 5, grass: 9 }, o)), X(x), Y - 1, 0.5);
      isle('a', 34, 300, 'meadow', { seed: 3, flowers: ['#e8dcc0', '#d2a548'] }); isle('b', 548, 420, 'dawn', { seed: 6, flowers: ['#f0e2c2', '#d98a94'] }); for (const [x, s, i, kind] of [[-14, 84, 2, 'oak'], [464, 74, 4, 'poplar'], [640, 82, 6, 'poplar']]) v.pic('tree' + i, [-s * 0.7, -s * 1.3, s * 0.7, 8], q => SkyInk.qb(q, 'tree', 0, 0, s, { leaf: '#8a9a4c', trunk: '#6b523e' }, i, kind), X(x), Y, 0.5);
      v.pic('castle', [-296, -580, 340, 10], q => { q.scale(0.86, 0.86); CBart.castle(q); }, X(572), Y + 1, 0.2);
      // the clouds: k-th one comes at 0.55 + k * 0.56 s and melts 1.5 s later; the warm ones carry Bo, the cool ones carry Pip
      const run = who => v.lerp(who ? 26 : 62, who ? 500 : 536, v.seg(t, 0.35 + who * 0.15, 4.5 + who * 0.1)), done = t > 4.7;
      for (let k = 0; k < 6; k++) for (const who of [0, 1]) { const at = 0.55 + k * 0.56 + who * 0.2, u = v.seg(t, at, at + 0.14), left = v.seg(t, at + 1.5, at + 2.1); if (u <= 0 || left >= 1) continue; c.save(); c.translate(X(138 + k * 58), Y + 2 + who * 5); c.scale(0.8 + 0.2 * u, u * (1 - left * 0.4)); v.pic('pad' + who, [-64, -18, 64, 48], q => CBart.pad(q, 'soft', who, 100), 0, 0, 0.58, { a: 1 - left }); c.restore(); }
      for (const who of [1, 0]) { const x = run(who), hop = done ? v.hop(v.phase(t, 0.6, who * 0.3), 9) : t > 0.4 ? v.hop(v.phase(t, 0.56, who * 0.2), 10) : 0; v.hero(who, X(x), Y + (who && !done && x > 108 && x < 446 ? 5 : 0) + hop, { face: 1, mood: done ? 'joy' : 'happy', s: 0.88, vx: done || t < 0.35 ? 0 : 230 }); }
      if (t > 0.3 && t < 1.7) v.bubble('A cloud for you!', X(run(1)) + 22, Y - 40, { size: 9 });
      if (done) v.confetti(X(500), Y - 50, v.seg(t, 4.7, 6.2), 24);
    },
  });
  // ----- END 21-3 Cloud Bridge Builder preview -----

  // ----- BEGIN 21-4 Paper Plane Race preview -----
  // Two darts out of the catapult, over the valley and past a windmill's sails; then the storm: Bo is barged aside, Pip dives
  // past the lighthouse and through the finish.
  definePreview('Paper Plane Race', {
    blurb: 'Fling, dive, skim and barge: five races from a windmill valley to a castle in the clouds.',
    loop: 6.6, still: 1.75,
    draw(v, t) {
      const c = v.ctx, e = v.ease.inOut, storm = v.seg(t, 2.9, 3.5), cam = 300 * Math.max(0, t - 0.7) * v.seg(t, 0.6, 1.3), X = (x, p = 1) => x - cam * p;
      pw21.melt(v, 'w21morning', cam * 0.35, 8, 'w21squall', cam * 0.35, 4, storm);
      if (storm < 1) { c.save(); c.globalAlpha = 1 - storm;
        for (let x = -(cam % 480); x < 330; x += 480) v.pic('bank', [-2, -26, 962, 70], q => { const u = Quill.raw(q); u.fillStyle = '#7d6248'; u.fillRect(-2, 6, 964, 70); QB.stones(u, -10, 12, 980, 62, '#94765a', 4, { row: 30, moss: 0.2 }); QB.grass(u, 0, 960, () => 11, 15, ['#54702f', '#7f9a4a', '#b5bd68'], 3); QB.flowers(u, 10, 950, () => 8, ['#e8dcc0', '#d2a548', '#c9785c'], 5, 40); }, x, 163, 0.5);
        for (const [x, s, i, kind] of [[190, 96, 1, 'oak'], [330, 80, 5, 'poplar'], [560, 104, 3, 'oak'], [700, 84, 7, 'birch'], [880, 100, 2, 'oak']]) if (X(x) > -60 && X(x) < 380) v.pic('tree' + i, [-s * 0.75, -s * 1.3, s * 0.75, 8], q => SkyInk.qb(q, 'tree', 0, 0, s, { leaf: i % 2 ? '#6f8b45' : '#8a9a4c', trunk: '#6b523e' }, i, kind), X(x), 168, 0.5);
        const mx = X(450); if (mx > -90 && mx < 420) { v.pic('mill', [-100, -122, 100, 204], q => KTart.tower(q, 200, 0), mx, 74, 0.47); for (let i = 0; i < 4; i++) v.pic('sail', [-12, -12, 182, 46], q => KTart.sail(q, 170), mx, 74, 0.44, { rot: t * 1.1 + i * 1.5708 + 0.5 }); v.pic('hub', [-18, -18, 18, 18], q => KTart.hub(q), mx, 74, 0.5); } c.restore(); }
      if (storm > 0) { c.save(); c.globalAlpha = storm; const lx = 318 - (t - 3.2) * 74, k = 0.36, wave = { y: 164 / k, a: 13 }, V = { x: cam / k, w: 330 / k }, sea = back => pw21.own(v, k, () => { ctx.translate(-V.x, 0); PPart.live.sea(wave, V, t, back); }); sea(1);
        pw21.own(v, 1, () => { for (const d of [-1, 1]) { const L = 150 * Math.abs(Math.sin(t * 1.4)), q = ctx.createLinearGradient(lx, 0, lx + d * L, 0); q.addColorStop(0, 'rgba(250,232,178,0.5)'); q.addColorStop(1, 'rgba(250,232,178,0)'); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(lx, 60); ctx.lineTo(lx + d * L, 40); ctx.lineTo(lx + d * L, 82); ctx.closePath(); ctx.fill(); } });
        v.pic('skerry', [-165, -90, 165, 40], q => PPart.skerry(q), lx, 160, 0.36); v.pic('light', [-65, -350, 65, 16], q => BLart.lighthouse(q), lx, 160, 0.37); v.glow(lx, 60, 26, '#f4d890', 0.6); sea(0);
        for (let i = 0; i < 26; i++) { const z = hash(i, 5), y = ((z % 200) + t * 330) % 210, x = ((z >>> 8) % 340 - t * 90 % 340 + 340) % 340; v.line(x, y, x - 3, y + 9, 'rgba(210,220,222,0.5)', 0.9); } c.restore(); }
      // the catapult, the rings and the finish
      const RG = [[262, 122], [640, 92], [1320, 88]], ring = (x, y, f) => { if (x > -20 && x < 340) v.pic('ring' + f, [-30, -66, 30, 58], q => PPart.ring(q, f), x, y, 0.42); }; RG.forEach(([x, y], i) => { if (X(x) < -30 || X(x) > 350) return; if (i === 0) v.pic('pole', [-18, -64, 40, 6], q => PPart.pole(q, 54, 0), X(x), 168, 0.5); else v.pic('tiny' + i, [-29, -82, 29, 2], q => BLart.tiny(q, i), X(x), y - 23, 0.48); ring(X(x), y, 0); });
      const s = X(56); if (s > -60) v.pic('sling', [-80, -12, 80, 222], q => PPart.sling(q, 84, 204), s, 66, 0.5);
      const fx = 330 - (t - 5.05) * 240, F = Math.max(196, fx); if (t > 5.05) { const cut = v.seg(t, 5.7, 6.2); v.pic('fball', [-70, -66, 70, 130], q => PPart.balloon(q, 4), F, 24, 0.5); for (let i = 0; i < 6; i++) { const y = 86 + i * 14, near = Math.max(0, 1 - Math.abs(y - 100) / 40); v.pic('cloth' + i % 3, [0, 0, 44, 42.6], q => { q.translate(0, -(i % 3) * 42); q.beginPath(); q.rect(0, (i % 3) * 42, 44, 42.6); q.clip(); PPart.cloth(q); }, F - 7 + Math.sin(i * 0.9 + t * 4) * 2 + cut * 40 * near, y, 0.33, { rot: cut * near * 0.8 }); } }
      // the planes
      const go = v.seg(t, 0.62, 1.3), Ya = u => 72 + 50 * e(v.seg(u, 0.8, 1.5)) - 34 * e(v.seg(u, 1.9, 2.8)) + 34 * e(v.seg(u, 3.5, 4.2)) - 26 * e(v.seg(u, 4.7, 5.5)), Yb = u => 108 + 20 * e(v.seg(u, 0.8, 1.6)) - 60 * e(v.seg(u, 1.8, 2.9)) + 40 * e(v.seg(u, 3.2, 3.9)) - 54 * v.ease.out(v.seg(u, 4, 4.5)) + 40 * e(v.seg(u, 4.6, 5.5)), pull = 12 * v.seg(t, 0.1, 0.55);
      const P = [{ x: v.lerp(50 - pull, 176, go), y: Ya(t) }, { x: v.lerp(50 - pull, 118, go) + 46 * e(v.seg(t, 2.8, 3.8)) - 70 * v.ease.out(v.seg(t, 4, 4.8)), y: Yb(t) }], roll = v.seg(t, 3.8, 4.35), barge = v.seg(t, 4, 4.9);
      for (const id of [1, 0]) { const q = P[id], a = Math.atan2(((id ? Yb : Ya)(t + 0.06) - (id ? Yb : Ya)(t - 0.06)) / 0.12, 210) + (id && barge > 0 && barge < 1 ? Math.sin(barge * 14) * 0.6 * (1 - barge) : 0);
        if (t > 0.75) pw21.own(v, 1, () => { ctx.strokeStyle = PP_INK[id].wake; ctx.lineCap = 'round'; for (let i = 1; i < 9; i++) { ctx.globalAlpha = 0.6 * (1 - i / 9); ctx.lineWidth = 3 * (1 - i / 10); ctx.beginPath(); ctx.moveTo(q.x - 12 - i * 9, q.y + 2 - Math.sin(a) * i * 9); ctx.lineTo(q.x - 22 - i * 9, q.y + 2 - Math.sin(a) * (i + 1) * 9); ctx.stroke(); } ctx.globalAlpha = 1; });
        c.save(); c.translate(q.x, q.y); c.rotate(a); const sy = !id && roll > 0 && roll < 1 ? Math.cos(roll * 6.283) : 1; c.scale(1, Math.sign(sy || 1) * Math.max(0.2, Math.abs(sy))); v.pic('plane' + id, [-66, -26, 74, 34], z => PPart.plane(z, id), 0, 0, 0.62); v.hero(id, -6, 3, { face: 1, pose: 'sit', air: true, mood: id ? (barge > 0 && barge < 0.9 ? 'scared' : 'happy') : t > 5.6 ? 'joy' : roll > 0 && roll < 1 ? 'fierce' : 'happy', s: 0.66, shadow: false }); c.restore(); }
      for (const [x, y] of RG) ring(X(x), y, 1);
      if (t > 4 && t < 4.7) v.label('BARGE!', P[1].x, P[1].y - 24, 12, '#ffd8a0');
      if (t > 5.7) v.confetti(F, 80, v.seg(t, 5.7, 6.6), 24);
    },
  });
  // ----- END 21-4 Paper Plane Race preview -----

}
