/* Pip & Bo - Level previews for World 24 Toy Box Town (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw24. The whole file is skipped when the preview engine isn't loaded yet.
   Each level's preview sits between its own BEGIN/END lines (helpers pw24w = train, pw24j = jack-in-the-box,
   pw24s = slinky, pw24p = pillow fort). */
'use strict';

if (typeof definePreview === 'function') {
  // a painting from the levels' own art files, kept as a picture
  const pw24pics = new Map();
  const pw24pic = (c, key, w, h, ox, oy, x, y, s, paint, rot) => { let cv = pw24pics.get(key); if (!cv) { cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2; const q = cv.getContext('2d'); q.scale(2, 2); q.translate(ox, oy); paint(q); pw24pics.set(key, cv); } if (rot) { c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(cv, -ox * s, -oy * s, w * s, h * s); c.restore(); } else c.drawImage(cv, x - ox * s, y - oy * s, w * s, h * s); };
  // ----- BEGIN 24-1 Wind-Up Train Ride preview -----
  // Pip rides the wind-up engine and winds the brass key on the beat (gold ring, "Click!"). Bo runs ahead to the lever:
  // the track splits into a low line that ends at a wall of toy blocks and a high line up a book ramp onto a deck. Bo
  // flips the lever, the train climbs to the deck, picks up a star, and confetti.
  const pw24wF = 150, pw24wSw = 148, pw24wTop = 118, pw24wDeck = 236, pw24wLever = 186;
  const pw24wRailY = (x, up) => !up || x < pw24wSw ? pw24wF : x < pw24wDeck ? pw24wSmooth(pw24wF, pw24wTop, (x - pw24wSw) / (pw24wDeck - pw24wSw)) : pw24wTop;
  const pw24wSmooth = (a, b, u) => { u = Math.max(0, Math.min(1, u)); return a + (b - a) * u * u * (3 - 2 * u); };
  // the train's nose x at time t: creeps while Pip winds, waits a moment, then rolls up onto the deck
  const pw24wNose = (v, t) => v.lerp(92, 128, v.ease.out(v.seg(t, 0, 1.7))) + (316 - 128) * v.ease.inOut(v.seg(t, 2.0, 4.6));
  const pw24wCar = (v, x, up, w, h, col, dark, draw) => {
    const c = v.ctx, y = pw24wRailY(x, up), a = Math.atan2(pw24wRailY(x + 6, up) - pw24wRailY(x - 6, up), 12);
    c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = col; c.strokeStyle = dark; c.lineWidth = 1.6; v.rr(-w / 2, -h - 5, w, h, 3); c.fill(); c.stroke();
    for (const wx of [-w / 2 + 7, w / 2 - 7]) { v.fillCircle(wx, -4, 5, '#3c3a5c'); v.fillCircle(wx, -4, 2, '#ffd36b'); }
    if (draw) draw(c);
    c.restore();
    return { y, a };
  };
  definePreview('Wind-Up Train Ride', {
    blurb: 'One winds the toy train on the beat, the other runs ahead and flips the tracks. Then swap!',
    loop: 6.4, still: 4.9,
    draw(v, t) {
      const c = v.ctx, e = v.ease, ink = v.c.ink;
      // the bedroom wall and a lilac rug
      c.fillStyle = '#fbe6cf'; c.fillRect(0, 0, 320, 180);
      c.fillStyle = 'rgba(255,170,190,0.18)'; for (let i = 0; i < 9; i++) c.fillRect(i * 40 + 10, 0, 14, 128);
      c.fillStyle = '#e6c49a'; c.fillRect(0, 124, 320, 6);
      c.fillStyle = '#c9b6f0'; c.fillRect(0, 130, 320, 50);
      c.fillStyle = '#ffd86b'; c.fillRect(0, 160, 320, 4); c.fillStyle = '#ffb3d0'; c.fillRect(0, 170, 320, 4);
      // the high line: book ramp and a deck on ABC blocks
      const books = ['#4fb5ff', '#ff8a6a', '#6fd88a', '#ffc43d'];
      for (let i = 0; i < 7; i++) { const bx = pw24wSw + 6 + i * 12, top = pw24wRailY(bx + 6, true) + 4; c.fillStyle = books[i % 4]; c.strokeStyle = 'rgba(28,26,54,0.45)'; c.lineWidth = 1; v.rr(bx, top, 12, pw24wF - top, 1); c.fill(); c.stroke(); }
      for (const bx of [240, 298]) for (let k = 0; k < 2; k++) {
        const by = pw24wTop + 4 + k * 14; c.fillStyle = books[(k + bx) % 4]; c.strokeStyle = ink; c.lineWidth = 1.2; v.rr(bx, by, 16, 14, 2); c.fill(); c.stroke();
        v.text('ABC'[(k + (bx > 250 ? 1 : 0)) % 3], bx + 8, by + 7.5, 9, '#fff');
      }
      // the track (wooden, two rails): low line ends at a block wall, high line up the ramp
      const rail = (x0, x1, up) => {
        c.strokeStyle = '#c98a52'; c.lineWidth = 5; c.beginPath();
        for (let x = x0; x <= x1; x += 4) { const y = pw24wRailY(x, up) + 2; if (x === x0) c.moveTo(x, y); else c.lineTo(x, y); }
        c.stroke(); c.strokeStyle = '#8d5a2b'; c.lineWidth = 1.2; c.stroke();
      };
      rail(0, 268, false); rail(pw24wSw, 320, true);
      for (let i = 0; i < 2; i++) { c.fillStyle = i ? '#ffffff' : '#ff5f6d'; c.strokeStyle = ink; c.lineWidth = 1.2; v.rr(266, pw24wF + 2 - (i + 1) * 13, 18, 13, 2); c.fill(); c.stroke(); }
      v.text('×', 275, pw24wF - 17, 13, '#ff5f6d');
      // the star on the deck
      const nose = pw24wNose(v, t), got = nose > 282;
      if (!got) v.star(282, pw24wTop - 30 + Math.sin(t * 3) * 2, 8, v.c.gold);
      v.sparkle(282, pw24wTop - 30, v.seg(nose, 282, 316) * (t > 3 ? 1 : 0), '#ffffff', 10);
      // the lever (beside the switch): points at the dead end, then flipped
      const flip = e.back(v.seg(t, 1.25, 1.55)), la = v.lerp(0.55, -0.55, flip);
      c.fillStyle = '#8e939e'; v.rr(pw24wLever - 8, 162, 16, 6, 2); c.fill();
      const kx = pw24wLever + Math.sin(la) * 18, ky = 164 - Math.cos(la) * 18;
      v.line(pw24wLever, 164, kx, ky, '#5d6170', 3); v.fillCircle(kx, ky, 4.5, flip > 0.5 ? v.c.gold : '#ff5f6d');
      // the arrow over the switch: where the train will go
      if (flip < 0.5) v.arrow(pw24wSw - 6, pw24wF - 12, pw24wSw + 30, pw24wF - 12, 'rgba(255,95,109,0.85)');
      else if (t < 4.2) v.arrow(pw24wSw - 6, pw24wF - 12, pw24wSw + 26, pw24wF - 30, v.c.gold);
      // the train: caboose, wagon, engine (up = it took the high line)
      const up = flip > 0.5;
      pw24wCar(v, nose - 104, up, 32, 22, '#ffc43d', '#b88a14', cc => { c.fillStyle = '#fff6d8'; v.rr(-8, -22, 16, 8, 2); cc.fill(); });
      pw24wCar(v, nose - 67, up, 32, 15, '#ff5f6d', '#b13a46');
      const eng = pw24wCar(v, nose - 24, up, 46, 26, '#4caf6a', '#2e7a46', cc => {
        cc.fillStyle = '#2e7a46'; cc.fillRect(12, -44, 8, 14);
        cc.fillStyle = '#3d9a5a'; v.rr(-23, -44, 20, 14, 3); cc.fill();
        cc.fillStyle = '#fff'; v.circle(18, -18, 4); cc.fill(); cc.fillStyle = ink; v.circle(19, -18, 1.8); cc.fill();
      });
      // Pip on the cab roof winding the key; the beat ring turns gold on each wind
      const ex = nose - 24, ang = eng.a, ey = eng.y;
      const winding = t < 3.6, beat = winding ? v.phase(t, 0.5) : 1, gold = beat < 0.35;
      c.save(); c.translate(ex, ey); c.rotate(ang);
      const keyA = Math.floor(t / 0.5) * 1.1 + e.out(Math.min(1, beat * 3)) * 1.1;
      c.save(); c.translate(-2, -36); c.rotate(keyA);
      c.fillStyle = '#f2c14e'; c.strokeStyle = '#b8901a'; c.lineWidth = 1.6;
      for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 6, 0, 5.5, 3.6, 0, 0, Math.PI * 2); c.fill(); c.stroke(); }
      c.restore();
      if (winding) { c.strokeStyle = gold ? v.c.gold : 'rgba(255,255,255,0.75)'; c.lineWidth = gold ? 2.6 : 1.6; v.circle(-2, -36, 13 + (gold ? 2 * (1 - beat / 0.35) : 0)); c.stroke(); }
      v.hero(0, -14, -44, { s: 0.72, shadow: false, mood: winding ? (gold ? 'grit' : 'happy') : 'joy', sq: gold ? 0.12 : 0 });
      c.restore();
      if (winding && gold && t % 0.5 < 0.25) v.label('Click!', ex - 8, ey - 76 - (t % 0.5) * 30, 11, v.c.gold);
      // Bo runs ahead to the lever, flips it, then cheers
      const run = e.inOut(v.seg(t, 0, 1.1)), bx = v.lerp(132, pw24wLever - 16, run);
      const step = run > 0 && run < 1 ? Math.abs(Math.sin(t * 16)) * 3 : 0;
      const cheer = t > 4.6 ? Math.abs(Math.sin((t - 4.6) * 7)) * 8 : 0;
      v.hero(1, bx, 176 - step - cheer, { s: 0.85, face: t > 1.6 && t < 4.6 ? -1 : 1, mood: t > 4.6 ? 'joy' : t > 1.2 && t < 1.7 ? 'grit' : 'happy' });
      if (t > 1.15 && t < 2.0) v.bubble('Flip!', pw24wLever + 6, 120);
      if (t > 0.2 && t < 1.0) v.bubble('Wind!', 70, 70);
      if (got && t > 4.5) { v.confetti(250, pw24wTop - 20, v.seg(t, 4.5, 6.2), 18); v.label('This way!', 160, 40, 18, v.c.gold); }
    },
  });
  // ----- END 24-1 Wind-Up Train Ride preview -----

  // ----- BEGIN 24-2 Jack-in-the-Box Launch preview -----
  // the box winds up and pops Pip over the dominoes: a glove knocks the first one down, and a cat opens its eyes
  definePreview('Jack-in-the-Box Launch', {
    blurb: 'Bo pops the spring, Pip flies and punches: over the toy shelves, past the cat, up to the lost teddy.',
    loop: 6, still: 2.32,
    draw(v, t) {
      const c = v.ctx, pic = pw24pic, night = v.ease.inOut(v.seg(t, 3.7, 4.1)) * (1 - v.seg(t, 5.7, 6)); let g = c.createLinearGradient(0, 0, 0, 180); g.addColorStop(0, '#a8d8f0'); g.addColorStop(1, '#fdf0d8'); c.fillStyle = g; c.fillRect(0, 0, 320, 180); for (let i = 0; i < 10; i += 2) { c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(i * 32, 0, 32, 180); }
      pic(c, 'win', 380, 320, 190, 60, 250, 24, 0.36, q => TOYroom.win(q, 0, 0, 220, 200, 'day')); pic(c, 'tedb', 130, 130, 65, 125, 36, 140, 0.8, q => TOY.teddy(q, 110, 3)); pic(c, 'glb', 130, 130, 65, 125, 302, 140, 0.62, q => TOY.globe(q, 110)); c.fillStyle = 'rgba(246,234,216,0.35)'; c.fillRect(0, 40, 320, 100);
      if (night > 0) { c.fillStyle = `rgba(20,24,84,${0.72 * night})`; c.fillRect(0, 0, 320, 180); }
      // the cat comes up behind the shelf
      if (night > 0) { const y = 176 - 66 * v.ease.out(v.seg(t, 3.9, 4.5)); c.save(); c.translate(76, y); const k = 0.52; c.scale(k, k); const E = '#4a2c30', M = '#a8714c'; for (const f of [-1, 1]) { c.fillStyle = E; c.beginPath(); c.moveTo(f * 26, -70); c.lineTo(f * 88, -146); c.lineTo(f * 104, -40); c.fill(); c.fillStyle = M; c.beginPath(); c.moveTo(f * 36, -72); c.lineTo(f * 84, -130); c.lineTo(f * 97, -44); c.fill(); } c.fillStyle = E; c.beginPath(); c.ellipse(0, 0, 112, 90, 0, 0, 6.3); c.fill(); c.fillStyle = M; c.beginPath(); c.ellipse(0, 0, 106, 84, 0, 0, 6.3); c.fill(); c.fillStyle = '#e8dccc'; c.beginPath(); c.ellipse(0, 50, 50, 30, 0, 0, 6.3); c.fill(); for (const f of [-1, 1]) { const op = v.seg(t, 4.2, 4.5); c.fillStyle = E; c.beginPath(); c.ellipse(f * 46, -8, 30, 28 * op + 3, 0, 0, 6.3); c.fill(); c.fillStyle = '#c8ff5a'; c.beginPath(); c.ellipse(f * 46, -8, 26, 25 * op, 0, 0, 6.3); c.fill(); c.fillStyle = '#1a1030'; c.beginPath(); c.ellipse(f * 46 + 8, -6, 11, 17 * op, 0, 0, 6.3); c.fill(); } c.fillStyle = '#ff9aa8'; c.beginPath(); c.moveTo(-11, 28); c.lineTo(11, 28); c.lineTo(0, 40); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3; for (const f of [-1, 1]) for (const d of [-10, 2, 14]) { c.beginPath(); c.moveTo(f * 56, 44 + d * 0.5); c.lineTo(f * 140, 40 + d * 1.8); c.stroke(); } c.restore(); }
      // the shelf, the dominoes
      pic(c, 'shelf', 660, 90, 4, 4, 0, 140, 0.5, q => { TOY.shelf(q, -4, 650, 28, 3); q.fillStyle = '#4a2438'; q.fillRect(0, 28, 650, 60); });
      const hit = 2.3, dm = i => clamp((t - hit - 0.05 - i * 0.2) / 0.34, 0, 1); for (let i = 4; i >= 0; i--) { const a = dm(i), k = t > 5.6 ? 0 : a * a; pic(c, 'dom' + i, 50, 150, 38, 142, 196 + i * 28 + 6, 141, 0.56, q => { q.translate(-14, 0); TOY.domino(q, 28, 134, 1 + i * 2 % 6, 6 - i); }, k * 1.32); }
      // the box, the spring, Pip in the air
      const wind = v.seg(t, 0.5, 1.4) * (t < 1.45 ? 1 : 0), fl = v.seg(t, 1.45, 3.1), bx = 92 + v.ease.inOut(v.seg(t, 1.5, 3)) * 20 + (night > 0 ? v.seg(t, 4.4, 5.7) * 120 : 0), air = fl > 0 && fl < 1, by = 140 - (t > 4.6 && t < 5.2 ? Math.sin(v.seg(t, 4.6, 5.2) * 3.14) * 22 : 0);
      const pl = by - 45 + wind * 5 - (air ? 22 * Math.exp(-fl * 5) * Math.abs(Math.cos(fl * 20)) : 0), px = air ? v.lerp(92, 158, v.ease.out(Math.min(1, fl * 1.9))) - (fl > 0.55 ? (fl - 0.55) * 102 : 0) : bx, py = air ? pl - 25 * Math.sin(Math.min(1, fl) * 3.1416) : pl; for (const [w, m] of [[5, '#2a2440'], [2.8, '#a8b8d4']]) { c.strokeStyle = m; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(bx + (i & 1 ? 9 : -9), by - 36 + (pl + 36 - by) * i / 8); c.stroke(); } c.fillStyle = '#3a1430'; c.fillRect(bx - 13, pl - 1, 26, 5); c.fillStyle = '#ffd23f'; c.fillRect(bx - 12, pl, 24, 3);
      v.hero(1, bx - 28, by - 13, { s: 0.6, face: 1, mood: wind ? 'fierce' : 'happy', shadow: false }); c.fillStyle = '#2a1430'; c.fillRect(bx - 21, by - 38, 44, 32); g = c.createLinearGradient(0, by - 38, 0, by - 6); g.addColorStop(0, '#4fc0e8'); g.addColorStop(1, '#1f62a8'); c.fillStyle = g; c.fillRect(bx - 19.5, by - 36.5, 41, 29); c.fillStyle = '#ffd23f'; c.fillRect(bx - 19.5, by - 36.5, 41, 3.4); c.fillRect(bx - 19.5, by - 11, 41, 3.4); v.fillCircle(bx + 1, by - 21.5, 9, '#fff6e2'); v.star(bx + 1, by - 21.5, 6, '#ff6a54', 0); for (const x of [-13, 15]) { v.fillCircle(bx + x, by - 6, 7.4, '#2a1430'); v.fillCircle(bx + x, by - 6, 5.8, '#e8483a'); v.fillCircle(bx + x, by - 6, 2.2, '#ffd23f'); } const a = t < 1.45 ? wind * 14 : 0; c.strokeStyle = '#ffd23f'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(bx - 20, by - 21); c.lineTo(bx - 20 + Math.cos(a) * 5, by - 21 + Math.sin(a) * 5); c.stroke();
      const pu = Math.sin(v.seg(t, hit - 0.12, hit + 0.24) * 3.1416); v.hero(0, px, py, { s: 0.62, face: 1, mood: pu > 0 ? 'fierce' : air ? 'wow' : 'happy', shadow: false, vy: air ? -200 : 0 }); const gx = px + 9 + pu * 24, gy = py - 8; if (pu > 0) { c.strokeStyle = '#c8d4e8'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 7; i++) c.lineTo(px + 5 + (gx - px - 8) * i / 6, gy + (i & 1 ? 2.6 : -2.6)); c.stroke(); } v.fillCircle(gx, gy, 5.6 + pu * 2.5, '#3a0a1a'); v.fillCircle(gx, gy, 4.4 + pu * 2.5, '#e8303a'); v.fillCircle(gx + 1.6, gy - 2, 1.3, '#ffc0b8');
      if (t > 1.45 && t < 2) v.label('POP!', bx, 76 - v.seg(t, 1.45, 2) * 10, 17, '#ffd23f'); if (t > hit && t < hit + 0.5) { c.strokeStyle = '#fff6c8'; c.lineWidth = 2; v.circle(gx + 4, gy, 8 + v.seg(t, hit, hit + 0.5) * 16); c.globalAlpha = 1 - v.seg(t, hit, hit + 0.5); c.stroke(); c.globalAlpha = 1; }
      for (const [x, y, s] of [[128, 62, 1.7], [152, 46, 2]]) if (t < s || t > 5.8) v.star(x, y + Math.sin(t * 3 + x) * 2, 6.5, '#ffd23f', Math.sin(t * 2) * 0.2);
    },
  });
  // ----- END 24-2 Jack-in-the-Box Launch preview -----

  // ----- BEGIN 24-3 Slinky Stairs preview -----
  // A rainbow slinky on a book step high on the shelf: Pip holds the back end and stretches it (the flop meter swings
  // into the green), lets go, and it flops end over end down to the next step with Bo riding the front end past a star
  // ("Perfect!" as Bo sticks the landing); Pip's end flips over after. One more flop down onto the pillow pile, then
  // confetti and "Swap!".
  const pw24sRain = ['#ff5f6d', '#ff9f43', '#ffd23f', '#6fd88a', '#4fb5ff', '#b48cff'];
  const pw24sSteps = [{ x: 64, y: 58, w: 74, c: ['#ff5f6d', '#4fb5ff'] }, { x: 206, y: 104, w: 74, c: ['#6fd88a', '#ffc43d'] }, { x: 96, y: 150, w: 130, c: null }];
  // one ring of the slinky, across the curve at angle a
  const pw24sRing = (v, x, y, a, i, s) => {
    const c = v.ctx;
    c.save(); c.translate(x, y); c.rotate(a);
    c.strokeStyle = v.c.ink; c.lineWidth = 3.4 * s; c.beginPath(); c.ellipse(0, 0, 7.5 * s, 2.5 * s, 0, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = pw24sRain[i % 6]; c.lineWidth = 2 * s; c.beginPath(); c.ellipse(0, 0, 7.5 * s, 2.5 * s, 0, 0, Math.PI * 2); c.stroke();
    c.restore();
  };
  // the slinky standing (bx, by, height, lean) or arching from the back end (bx, by) to the front end (fx, fy)
  const pw24sSlinky = (v, bx, by, fx, fy, h, lean) => {
    if (fx == null) { for (let i = 0; i < 10; i++) { const u = i / 9; pw24sRing(v, bx + lean * 8 * u * u, by - 2 - (h - 3) * u, lean * 0.3 * u, i, 1); } return; }
    const d = Math.hypot(fx - bx, fy - by), mx = (bx + fx) / 2, my = Math.min(by, fy) - v.clamp(d * 0.4, 12, 50), n = Math.round(v.clamp(d / 6, 10, 22));
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), a = 1 - u, x = a * a * bx + 2 * a * u * mx + u * u * fx, y = a * a * (by - 2) + 2 * a * u * my + u * u * (fy - 2);
      pw24sRing(v, x, y, Math.atan2(2 * a * (my - by) + 2 * u * (fy - my), 2 * a * (mx - bx) + 2 * u * (fx - mx)) + Math.PI / 2, i, 1);
    }
  };
  const pw24sArc = (a, b, u) => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u - Math.sin(u * Math.PI) * 34 - u * (1 - u) * 10 });
  definePreview('Slinky Stairs', {
    blurb: 'One times the flop, the other steers the slinky down the steps. Stick it!',
    loop: 6.4, still: 1.35,
    draw(v, t) {
      const c = v.ctx, e = v.ease;
      // the shelf: wood back panel with far books, tall sides
      c.fillStyle = '#f2d3a6'; c.fillRect(0, 0, 320, 180);
      for (let k = 0; k < 2; k++) {
        const y = 70 + k * 80;
        c.fillStyle = 'rgba(142,90,46,0.22)'; c.fillRect(0, y, 320, 5);
        for (let i = 0; i < 18; i++) { const bh = 18 + (i * 7 + k * 5) % 14; c.fillStyle = pw24sRain[(i + k) % 6]; c.globalAlpha = 0.2; v.rr(8 + i * 17, y - bh, 12, bh, 2); c.fill(); c.globalAlpha = 1; }
      }
      c.fillStyle = '#b8783f'; c.fillRect(0, 0, 10, 180); c.fillRect(310, 0, 10, 180);
      // the steps: two book stacks and the pillow pile at the bottom
      const S = pw24sSteps;
      for (const s of S.slice(0, 2)) for (let k = 0; k < 2; k++) {
        c.fillStyle = s.c[k]; c.strokeStyle = v.c.ink; c.lineWidth = 1.4; v.rr(s.x - s.w / 2 + k * 3, s.y + k * 8, s.w - k * 6, 8, 2); c.fill(); c.stroke();
        c.fillStyle = '#fffaf0'; c.fillRect(s.x + s.w / 2 - 8 - k * 3, s.y + k * 8 + 2, 5, 4);
      }
      for (let k = 0; k < 3; k++) { c.fillStyle = ['#ff8fc8', '#b48cff', '#4fb5ff'][k]; c.strokeStyle = v.c.ink; c.lineWidth = 1.4; c.beginPath(); c.ellipse(S[2].x - 40 + k * 40, S[2].y + 10, 26, 12, 0, 0, Math.PI * 2); c.fill(); c.stroke(); }
      c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(S[2].x, S[2].y + 3, 56, 7, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      // the timeline: hold 0-1.0, flop 1.0-1.6, follow 1.6-2.0, hold 2.2-3.1, flop 3.1-3.8, follow 3.8-4.2, swap 4.3+
      const flop = (t0, a, b) => {
        const u = v.seg(t, t0, t0 + 0.6), f = v.seg(t, t0 + 0.6, t0 + 1.0);
        return { u, f, front: u < 1 ? pw24sArc({ x: a.x + 4, y: a.y }, { x: b.x, y: b.y }, e.inOut(u)) : { x: b.x, y: b.y },
          back: f > 0 ? { x: v.lerp(a.x, b.x, e.inOut(f)), y: v.lerp(a.y, b.y, e.inOut(f)) - Math.sin(f * Math.PI) * 24 } : { x: a.x, y: a.y } };
      };
      const p1 = { x: S[0].x + 8, y: S[0].y }, p2 = { x: S[1].x - 6, y: S[1].y }, p3 = { x: S[2].x + 10, y: S[2].y };
      let stage, hold = 0, dir = 1, front, back, at = p1;
      if (t < 1.0) { stage = 'hold'; hold = e.inOut(v.seg(t, 0.1, 0.98)) * 0.52; at = p1; dir = 1; }
      else if (t < 2.0) { stage = 'fly'; ({ front, back } = flop(1.0, p1, p2)); dir = 1; }
      else if (t < 3.1) { stage = 'hold'; at = p2; dir = -1; hold = e.inOut(v.seg(t, 2.2, 3.08)) * 0.4; }
      else if (t < 4.2) { stage = 'fly'; ({ front, back } = flop(3.1, p2, p3)); dir = -1; }
      else { stage = 'win'; at = p3; }
      hold = v.clamp(hold, 0, 1);
      // the star on the first hop
      const star = { x: 140, y: 52 };
      if (t < 1.32 || t > 6.2) v.star(star.x, star.y + Math.sin(t * 3) * 2, 6.5, v.c.gold);
      v.sparkle(star.x, star.y, v.seg(t, 1.32, 1.8), '#ffffff', 9);
      if (stage === 'hold' || stage === 'win') {
        const h = 22 + hold * 12, lean = stage === 'win' ? Math.sin(t * 8) * 0.4 : -dir * hold * 0.8 + dir * 0.2;
        pw24sSlinky(v, at.x, at.y, null, null, h, lean);
        if (stage === 'win') {
          v.hero(0, at.x - 26, at.y - Math.abs(Math.sin(t * 7)) * 6, { s: 0.85, mood: 'joy' });
          v.hero(1, at.x + 26, at.y - Math.abs(Math.sin(t * 7 + 1)) * 6, { s: 0.85, mood: 'joy', face: -1 });
          v.confetti(at.x, at.y - 30, v.seg(t, 4.3, 6.0), 22);
          v.label('Swap!', 160, 96, 18, v.c.gold);
        } else {
          v.hero(0, at.x - dir * 17, at.y, { s: 0.8, face: dir, sq: hold * 0.25, mood: hold > 0.3 ? 'grit' : 'happy' });
          v.hero(1, at.x + lean * 8, at.y - h, { s: 0.8, face: dir, shadow: false, mood: 'happy' });
          // the arrow Bo points with
          c.fillStyle = v.c.bo; c.strokeStyle = v.c.ink; c.lineWidth = 1.2;
          const ax = at.x + dir * 30, ay = at.y - h - 6;
          c.beginPath(); c.moveTo(ax + dir * 10, ay); c.lineTo(ax, ay - 6); c.lineTo(ax, ay - 3); c.lineTo(ax - dir * 8, ay - 3); c.lineTo(ax - dir * 8, ay + 3); c.lineTo(ax, ay + 3); c.lineTo(ax, ay + 6); c.closePath(); c.fill(); c.stroke();
        }
      } else {
        pw24sSlinky(v, back.x, back.y, front.x, front.y, 0, 0);
        v.hero(0, back.x - (front.x === back.x ? 0 : dir * 14), back.y - (back.x !== (dir > 0 ? p1.x : p2.x) ? 6 : 0), { s: 0.8, face: dir, mood: 'wow', shadow: false });
        v.hero(1, front.x, front.y - 3, { s: 0.8, face: dir, mood: 'joy', shadow: false, rot: dir * 0.15 * Math.sin(t * 6) });
        const landT = stage === 'fly' && t < 2.0 ? 1.6 : 3.7;
        if (t > landT && t < landT + 0.7) v.label('Perfect!', front.x, front.y - 40 - (t - landT) * 12, 15, v.c.gold);
      }
      // the flop meter while holding
      if (stage === 'hold' && (t < 1.0 || t > 2.2)) {
        const mx = 110, my = 166, mw = 100;
        c.fillStyle = 'rgba(28,26,54,0.85)'; v.rr(mx - 4, my - 6, mw + 8, 13, 6); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.18)'; v.rr(mx, my - 3, mw, 7, 3); c.fill();
        c.fillStyle = '#5fe08a'; c.fillRect(mx + mw * (t < 1 ? 0.42 : 0.3), my - 3, mw * 0.2, 7);
        c.fillStyle = '#ffffff'; c.fillRect(mx + mw * hold - 1, my - 6, 3, 13);
        if (t > 0.3) v.bubble((t < 1 ? t > 0.82 : t > 2.9) ? 'Let go!' : 'Hold...', 250, t < 1 ? 44 : 74);
      }
    },
  });
  // ----- END 24-3 Slinky Stairs preview -----

  // ----- BEGIN 24-4 Pillow Fort Battle preview -----
  // A bedroom with two pillow forts, a teddy flag on each. Pip aims (dotted arc) and lobs a bunny plushie that knocks
  // the top pillow off Bo's front wall; Bo tosses one back that plops short. Pip aims again, right at Bo's teddy:
  // it wobbles and topples off the fort. "Pip wins!" with confetti while Bo is dizzy.
  const pw24pFY = 150, pw24pB = 12, pw24pH = [2, 3, 3, 5, 3];
  const pw24pX = (side, i) => (side ? 298 - i * 13 : 22 + i * 13);
  const pw24pCol = [['#ffb08f', '#ffd6c4'], ['#8fb6ff', '#cfe0ff']];
  const pw24pArc = (a, b, h, u) => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u - 4 * h * u * (1 - u) });
  const pw24pBlock = (v, x, y, side, k, rot) => {
    const c = v.ctx;
    c.save(); c.translate(x, y); if (rot) c.rotate(rot);
    c.fillStyle = pw24pCol[side][k % 2]; c.strokeStyle = v.c.ink; c.lineWidth = 1.3;
    v.rr(-6, -6, 12, 12, 3.5); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(-1.5, -2.5, 3.5, 1.6, 0, 0, Math.PI * 2); c.fill();
    c.restore();
  };
  // the teddy with its flag, feet at (x, y), tipped by rot about its feet
  const pw24pTeddy = (v, x, y, side, rot) => {
    const c = v.ctx;
    c.save(); c.translate(x, y); c.rotate(rot || 0);
    c.strokeStyle = v.c.ink; c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(6, -6); c.lineTo(6, -30); c.stroke();
    c.fillStyle = side ? v.c.bo : v.c.pip; c.beginPath(); c.moveTo(6, -30); c.lineTo(17, -26.5); c.lineTo(6, -23); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#b07a4a';
    c.beginPath(); c.ellipse(0, -6, 6, 6.5, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    for (const ex of [-4.5, 4.5]) { c.beginPath(); c.arc(ex, -18.5, 2.6, 0, Math.PI * 2); c.fill(); c.stroke(); }
    c.beginPath(); c.arc(0, -14.5, 5, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#e9c9a0'; c.beginPath(); c.ellipse(0, -13, 2.4, 1.8, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = v.c.ink; c.fillRect(-2.4, -16.4, 1.4, 1.4); c.fillRect(1, -16.4, 1.4, 1.4);
    c.restore();
  };
  const pw24pBunny = (v, x, y, rot) => {
    const c = v.ctx;
    c.save(); c.translate(x, y); c.rotate(rot || 0);
    c.fillStyle = '#ff9fcf'; c.strokeStyle = v.c.ink; c.lineWidth = 1.2;
    for (const ex of [-2.5, 2.5]) { c.beginPath(); c.ellipse(ex, -7, 1.8, 4, ex * 0.08, 0, Math.PI * 2); c.fill(); c.stroke(); }
    c.beginPath(); c.arc(0, 0, 5.5, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = v.c.ink; c.fillRect(-2.2, -1.5, 1.2, 1.2); c.fillRect(1, -1.5, 1.2, 1.2);
    c.restore();
  };
  const pw24pDots = (v, a, b, h, k, col) => {
    const c = v.ctx, n = 12;
    c.fillStyle = col;
    for (let i = 1; i <= Math.round(n * k); i++) { const p = pw24pArc(a, b, h, i / n); c.globalAlpha = 0.85; c.beginPath(); c.arc(p.x, p.y, 1.7, 0, Math.PI * 2); c.fill(); }
    c.globalAlpha = 1;
    if (k >= 1) { c.strokeStyle = col; c.lineWidth = 1.5; c.beginPath(); c.arc(b.x, b.y, 7, 0, Math.PI * 2); c.stroke(); }
  };
  definePreview('Pillow Fort Battle', {
    blurb: 'Build your pillow fort and toss plushies to topple the other teddy!',
    loop: 6.4, still: 3.75,
    draw(v, t) {
      const c = v.ctx, e = v.ease, FY = pw24pFY, B = pw24pB;
      // the bedroom: striped wallpaper, a window with the moon, the rug
      c.fillStyle = '#f6e2c6'; c.fillRect(0, 0, 320, 180);
      c.fillStyle = 'rgba(255,170,140,0.18)'; for (let x = 0; x < 320; x += 24) c.fillRect(x, 0, 10, FY);
      c.fillStyle = '#2b3566'; c.strokeStyle = '#a8794a'; c.lineWidth = 4; v.rr(132, 18, 56, 44, 4); c.fill(); c.stroke();
      c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(170, 34, 7, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#2b3566'; c.beginPath(); c.arc(173, 32, 6, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#a8794a'; c.fillRect(158, 18, 4, 44);
      c.fillStyle = '#c99567'; c.fillRect(0, FY, 320, 30);
      c.fillStyle = '#ffc9b0'; v.rr(8, FY + 4, 146, 16, 6); c.fill();
      c.fillStyle = '#bcd3ff'; v.rr(166, FY + 4, 146, 16, 6); c.fill();
      c.strokeStyle = '#fffaf0'; c.setLineDash([3, 3]); c.lineWidth = 1.2; c.beginPath(); c.moveTo(160, FY + 2); c.lineTo(160, FY + 22); c.stroke(); c.setLineDash([]);
      // the timeline: aim 0.2-1.0, toss 1.0-1.6 knocks Bo's shield pillow, Bo tosses back 1.8-2.4,
      // aim 2.4-3.0, toss 3.0-3.6 hits the teddy, wobble 3.6-3.95, topple 3.95-4.5, win 4.5+
      const hit1 = t >= 1.6, topT = v.seg(t, 3.95, 4.5);
      // the forts
      for (let side = 0; side < 2; side++) for (let i = 0; i < 5; i++) {
        const h = pw24pH[i] - (side && i === 3 && hit1 ? 1 : 0);
        for (let k = 0; k < h; k++) pw24pBlock(v, pw24pX(side, i), FY - k * B - 6, side, k + i, 0);
      }
      // Pip's teddy stays put; Bo's wobbles then topples off the back
      pw24pTeddy(v, pw24pX(0, 2), FY - 3 * B, 0, Math.sin(t * 2) * 0.04);
      const wob = t >= 3.6 && t < 3.95 ? Math.sin((t - 3.6) * 40) * 0.25 * (1 - v.seg(t, 3.6, 3.95) * 0.3) : 0;
      if (t < 3.95) pw24pTeddy(v, pw24pX(1, 2), FY - 3 * B, 1, wob);
      else {
        const tx = pw24pX(1, 2) + e.out(topT) * 6, ty = FY - 3 * B + e.in(topT) * B;
        pw24pTeddy(v, tx, ty, 1, e.out(topT) * 1.45);
        if (t > 4.5 && t < 4.9) v.puff(tx + 12, FY - 2 * B, v.seg(t, 4.5, 4.9));
      }
      // the knocked-off pillow bounces away behind Bo's fort
      if (hit1) {
        const u = v.seg(t, 1.6, 2.3), bx = pw24pX(1, 3) + 26 * u, by = FY - 4 * B - 6 - Math.sin(u * Math.PI) * 18 + u * (4 * B);
        pw24pBlock(v, bx, Math.min(by, FY - 6), 1, 4, u * 3);
        if (u < 1) v.puff(pw24pX(1, 3), FY - 4.5 * B, v.seg(t, 1.6, 2.0));
        if (t < 2.3) v.label('Bonk!', pw24pX(1, 3) - 4, FY - 6 * B - 6 - u * 8, 13, v.c.gold);
      }
      // Pip and Bo
      const win = t >= 4.5;
      const pa = { x: 120, y: 120 }, t1 = { x: pw24pX(1, 3), y: FY - 4.5 * B }, t2 = { x: pw24pX(1, 2) + 1, y: FY - 3 * B - 12 };
      const aiming = (t > 0.2 && t < 1.0) || (t > 2.4 && t < 3.0);
      const pipY = win ? FY + v.hop(v.phase(t, 0.5), 10) : FY;
      v.hero(0, 110, pipY, { s: 0.85, face: 1, mood: win ? 'joy' : aiming ? 'grit' : 'happy', sq: aiming ? 0.12 : 0 });
      const boHit = t > 1.6 && t < 2.0, boDizzy = t > 4.2;
      v.hero(1, 212, FY - (t > 1.8 && t < 2.1 ? 4 : 0), { s: 0.85, face: -1, mood: boDizzy ? 'dizzy' : boHit ? 'wow' : 'happy' });
      // Pip's plushies: aim arc, then the toss
      if (t > 0.2 && t < 1.0) { pw24pDots(v, pa, t1, 46, e.out(v.seg(t, 0.2, 0.8)), v.c.pip); pw24pBunny(v, pa.x - 2, pa.y + 2, 0); }
      if (t >= 1.0 && t < 1.6) { const p = pw24pArc(pa, t1, 46, v.seg(t, 1.0, 1.6)); pw24pBunny(v, p.x, p.y, t * 9); }
      if (t >= 1.6 && t < 2.5) { const u = v.seg(t, 1.6, 2.2); pw24pBunny(v, t1.x - 18 * u, Math.min(t1.y + 60 * u * u - 16 * u, FY - 6), 0); }
      if (t > 2.4 && t < 3.0) { pw24pDots(v, pa, t2, 40, e.out(v.seg(t, 2.4, 2.85)), v.c.pip); pw24pBunny(v, pa.x - 2, pa.y + 2, 0); if (t > 2.75) v.label('Teddy!', t2.x, t2.y - 22, 11, v.c.pip); }
      if (t >= 3.0 && t < 3.6) { const p = pw24pArc(pa, t2, 40, v.seg(t, 3.0, 3.6)); pw24pBunny(v, p.x, p.y, t * 9); }
      if (t >= 3.6 && t < 4.4) { const u = v.seg(t, 3.6, 4.2); pw24pBunny(v, t2.x - 20 * u, Math.min(t2.y + 70 * u * u - 14 * u, FY - 6), 0); }
      if (t >= 3.6 && t < 3.9) v.sparkle(t2.x, t2.y, v.seg(t, 3.6, 3.9));
      // Bo's toss back, short: it plops on the rug
      const ba = { x: 202, y: 120 }, bb = { x: 96, y: FY - 6 };
      if (t >= 1.9 && t < 2.5) { const p = pw24pArc(ba, bb, 34, v.seg(t, 1.9, 2.5)); pw24pBunny(v, p.x, p.y, -t * 9); }
      if (t >= 2.5 && !win) { pw24pBunny(v, bb.x, bb.y, 0); if (t < 2.9) v.label('Plop', bb.x, bb.y - 16, 10, v.c.bo); }
      if (t >= 3.95 && t < 4.6) v.label('Topple!', 262, 70 - topT * 6, 15, v.c.gold);
      if (win) { v.confetti(110, 110, v.seg(t, 4.5, 6.2)); v.label('Pip wins!', 160, 92, 20, v.c.gold); }
    },
  });
  // ----- END 24-4 Pillow Fort Battle preview -----
}
