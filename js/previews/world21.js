/* Pip & Bo - Level previews for World 21 Sky Kingdom (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw21. The whole file is skipped when the preview engine isn't loaded yet. */
'use strict';

if (typeof definePreview === 'function') {
  // the levels' own art, painted once at double size and then copied
  const pw21cbPics = wipeable({});
  const pw21cbPic = (key, w, h, ox, oy, paint) => {
    if (!pw21cbPics[key]) { const cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2; const c = cv.getContext('2d'); c.scale(2, 2); c.translate(ox, oy); paint(c); pw21cbPics[key] = { cv, w, h, ox, oy }; }
    return pw21cbPics[key];
  };
  const pw21cbPut = (c, q, x, y, k = 1) => c.drawImage(q.cv, x - q.ox * k, y - q.oy * k, q.w * k, q.h * k);

  // ----- BEGIN 21-1 Hot Air Balloon Climb preview -----
  // The whole climb in six seconds: off the fair, up past the villages, a bolt tears the cloth in the storm, a patch,
  // and out into the sunrise.
  definePreview('Hot Air Balloon Climb', {
    blurb: 'Your weight steers, the burner lifts. Patch the cloth, dodge the lightning and fly right through the storm to the sunrise.',
    loop: 6.4, still: 1.35,
    draw(v, t) {
      const c = v.ctx, e = v.ease.inOut, up = t < 4.9 ? 40 * v.seg(t, 0.3, 0.9) + 205 * Math.max(0, t - 0.6) : 40 + 205 * 4.3 + 10 * e(v.seg(t, 4.9, 5.4)), Y = h => 172 - (h - up);
      const storm = v.seg(t, 1.9, 2.5) * (1 - v.seg(t, 3.6, 4.0)), late = v.seg(t, 3.6, 4.6);
      const g = c.createLinearGradient(0, 0, 0, 200), sk = (a, b2, d) => tMix(tMix(a, b2, late), d, storm); g.addColorStop(0, sk('#3d8fe6', '#4a5cc0', '#161c3e')); g.addColorStop(0.6, sk('#a5dcf8', '#f0a0a0', '#36437a')); g.addColorStop(1, sk('#ffe9c8', '#ffdf98', '#5a689c')); c.fillStyle = g; c.fillRect(-10, -10, 340, 220);
      if (late > 0) { const q = c.createRadialGradient(262, 132, 4, 262, 132, 74); q.addColorStop(0, `rgba(255,236,170,${late})`); q.addColorStop(0.25, `rgba(255,214,120,${late * 0.7})`); q.addColorStop(1, 'rgba(255,214,120,0)'); c.fillStyle = q; c.fillRect(180, 50, 150, 150); }
      if (storm < 0.5) { c.globalAlpha = 1 - storm * 2; v.clouds(t); c.globalAlpha = 1; }
      const pic = (key, w, h, ox, oy, paint, x, y, k) => { if (y > -h * k - 10 && y < 210 + h * k) pw21cbPut(c, pw21cbPic(key, w, h, ox, oy, paint), x, y, k); };
      const cloud = (k, x, y, s, pal) => pic('blC' + k + pal.mid, 330, 210, 165, 105, q => Brush.cloud(q, 0, 0, 220, pal, k), x, y, s), GREY = { lite: '#a9b6e2', mid: '#5f6c9c', dark: '#2b3564' };
      if (storm > 0) { c.globalAlpha = storm; for (let i = 0; i < 9; i++) cloud(i % 3, (i * 137) % 330, ((i * 71 + up * 0.5) % 260) - 30, 0.8, GREY); c.globalAlpha = 1; }
      // the fair, the isles, the harbour
      const gy = Y(-8); if (gy < 230) { v.hills(gy + 1, 0); v.ground(gy + 3); for (const x of [38, 262, 296]) pic('blStall' + x % 3, 100, 90, 50, 74, q => BLart.stall(q, x), x, gy + 4, 0.62); }
      const isle = (key, x, h, len, pal, k = 0.5) => pic(key, len + 40, 190, 20, 26, q => SkyArt.isle(q, len, { seed: len, pal, depth: 130 }), x, Y(h), k);
      isle('i1', -12, 236, 190, 'meadow'); isle('i2', 236, 300, 230, 'meadow'); isle('i3', -30, 600, 240, 'storm');
      const hy = Y(935); if (hy > -20 && t > 3) { pic('blPier', 180, 200, 0, 30, q => BLart.pier(q, 170), -4, hy, 0.62); pic('blPier', 180, 200, 0, 30, q => BLart.pier(q, 170), 216, hy, 0.62); pic('blHouse', 140, 370, 70, 350, BLart.lighthouse, 34, hy, 0.4); }
      // the balloon
      const x = 160 + Math.sin(t * 1.5) * 9 * (1 - v.seg(t, 4.4, 5)), y = 168 - (t < 0.9 ? 0 : 6 * Math.sin(t * 2)) + (t > 4.9 ? 0 : 0), k = 0.62, hit = v.seg(t, 2.75, 2.85), sewn = t > 3.45, tilt = Math.cos(t * 1.5) * 0.05 + (hit > 0 && t < 3.2 ? Math.sin(t * 30) * 0.03 : 0), burn = t > 0.2 && t < 4.8 ? 0.7 + 0.3 * Math.sin(t * 11) : 0;
      c.save(); c.translate(x, y); c.scale(0.87, 0.87); c.rotate(tilt);
      c.strokeStyle = '#7a5a44'; c.lineWidth = 1.2; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 120 * k, -2); c.quadraticCurveTo(s * 116 * k, -98 * k, s * 74 * k, -164 * k); c.moveTo(s * 54 * k, -2); c.lineTo(s * 13 * k, -70 * k); c.stroke(); }
      pw21cbPut(c, pw21cbPic('blBag', 204, 250, 102, 114, q => BLart.bag(q)), 0, -190 * k, k);
      if (hit > 0) { c.save(); c.translate(34, -128); c.rotate(0.3); if (sewn) { c.fillStyle = '#8fd06a'; v.rr(-9, -7, 18, 14, 2); c.fill(); c.strokeStyle = '#fffaf0'; c.lineWidth = 1.2; c.setLineDash([3, 2]); v.rr(-7, -5, 14, 10, 2); c.stroke(); c.setLineDash([]); } else { c.fillStyle = '#3a1428'; c.beginPath(); c.moveTo(-3, -13); c.lineTo(6, -4); c.lineTo(9, 6); c.lineTo(1, 13); c.lineTo(-7, 2); c.closePath(); c.fill(); } c.restore(); }
      if (burn) { const f = 12 + burn * 20; for (const [q, col] of [[1, 'rgba(255,130,40,0.9)'], [0.6, '#ffd45c'], [0.32, '#fff8dc']]) { c.fillStyle = col; c.beginPath(); c.moveTo(-7 * q, -40); c.quadraticCurveTo(-8 * q, -40 - f * q * 0.5, 0, -40 - f * q); c.quadraticCurveTo(8 * q, -40 - f * q * 0.5, 7 * q, -40); c.fill(); } }
      pw21cbPut(c, pw21cbPic('blDeck', 280, 130, 140, 76, q => BLart.deck(q)), 0, 0, k);
      const bo = v.lerp(-46, 52, e(v.seg(t, 2.85, 3.15))), joy = t > 4.9; v.hero(1, bo, -1, { face: t > 2.8 ? 1 : -1, mood: joy ? 'joy' : hit > 0 && !sewn ? 'worried' : 'happy', s: 0.72 }); v.hero(0, 0, -1 + (joy ? v.hop(v.phase(t, 0.5, 0), 7) : 0), { face: 1, mood: joy ? 'joy' : 'happy', s: 0.72 });
      pw21cbPut(c, pw21cbPic('blRail', 270, 50, 135, 36, q => BLart.rail(q)), 0, 0, k); c.restore();
      if (t > 2.68 && t < 2.9) { c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x + 60, -5); c.lineTo(x + 44, 14); c.lineTo(x + 56, 20); c.lineTo(x + 36, 42); c.stroke(); c.fillStyle = 'rgba(220,230,255,0.35)'; c.fillRect(-10, -10, 340, 220); }
      if (storm > 0) for (let i = 0; i < 26; i++) { const rx = (i * 53) % 330, ry = (i * 67 + t * 420) % 210; v.line(rx, ry, rx - 2, ry + 11, `rgba(200,214,250,${0.4 * storm})`, 1); }
      if (t > 3.6 && t < 4.2) for (let i = 0; i < 6; i++) cloud(i % 3, 20 + i * 58, 210 - (3.6 - t) * -330 + (i % 2) * 20, 0.9, { lite: '#dfe6ff', mid: '#93a2e0', dark: '#4a589c' });
      if (joy) v.confetti(x, 60, v.seg(t, 4.95, 6.3), 26);
    },
  });
  // ----- END 21-1 Hot Air Balloon Climb preview -----

  // ----- BEGIN 21-2 Kite Tandem preview -----
  // Pip runs and jumps, hangs on Bo's string over the gap, then both ride the dragon kite through the fireworks.
  definePreview('Kite Tandem', {
    blurb: 'One runs the roofs, one flies the kite. Jump, hold the string, and be carried: over the market, up on lanterns, onto a dragon.',
    loop: 6.6, still: 1.9,
    draw(v, t) {
      const c = v.ctx, e = v.ease.inOut, night = v.seg(t, 2.7, 3.5), B = 132, run = t < 3.2, cam = 196 * Math.min(t, 3.2) - 30;
      const g = c.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, tMix('#3f8fe0', '#0a0f38', night)); g.addColorStop(0.6, tMix('#a8dcf4', '#2a2c74', night)); g.addColorStop(1, tMix('#ffe6bc', '#6a4a98', night)); c.fillStyle = g; c.fillRect(-10, -10, 340, 220);
      c.fillStyle = night > 0.5 ? '#e6ecff' : '#fff0b8'; c.beginPath(); c.arc(262, 34, 13, 0, 7); c.fill();
      // the hill town
      const hill = pw21cbPic('ktHill', 720, 150, 0, 110, k => { const p = (x, y, fn) => fn(x); ktHill(k, 720, 40, p, { seed: 11, base: -70, amp: 22, rows: 4, s: 24, top: '#8fbf8a', bot: '#5f9a78', walls: KT_WALL, roofs: KT_ROOF }); }); c.globalAlpha = 0.75; pw21cbPut(c, hill, -cam * 0.16, 158); c.globalAlpha = 1; c.fillStyle = `rgba(20,24,92,${0.62 * night})`; c.fillRect(-10, 70, 340, 140); if (night > 0) { c.globalAlpha = night * 0.7; pw21cbPut(c, pw21cbPic('ktGlow', 720, 150, 0, 110, k => ktHill(k, 720, 40, (x, y, fn) => fn(x), { lights: true, seed: 11, base: -70, amp: 22, rows: 4, s: 24, walls: KT_WALL, roofs: KT_ROOF })), -cam * 0.16, 158); c.globalAlpha = 1; }
      const X = x => x - cam, k = 0.6;
      if (t < 4.1) for (const [x, n, w] of [[-40, 0, 7], [470, 4, 6]]) { const lx = X(x) - (t > 3.2 ? (t - 3.2) * 230 : 0); if (lx > 340 || lx + w * 36 < -20) continue; pw21cbPut(c, pw21cbPic('ktLoft' + n, 180, 160, 90, 156, q => KTart.loft(q, 130, 84, (n + 2) % 5, n + 3)), lx + 120, B, k); for (let i = 0; i < w; i++) { pw21cbPut(c, pw21cbPic('ktW' + n + i % 6, 61, 330, 0, 0, q => KTart.wall(q, n, i % 6, false)), lx + i * 36, B + 12, k); if (night > 0) { c.globalAlpha = night; pw21cbPut(c, pw21cbPic('ktG' + n + i % 6, 61, 330, 0, 0, q => KTart.wall(q, n, i % 6, true)), lx + i * 36, B + 12, k); c.globalAlpha = 1; } pw21cbPut(c, pw21cbPic('ktE' + n, 61, 30, 0, 1, q => KTart.eave(q, n)), lx + i * 36, B, k); } }
      for (const [tt, x, y, col] of [[3.3, 70, 50, '#ff7a5a'], [4.1, 250, 60, '#5fe0c8'], [4.8, 120, 40, '#ffd447'], [5.5, 220, 46, '#ff8fd0']]) KTart.fire(c, x, y, (t - tt) / 1.1, col, 44, x % 6);
      const tail = (x, y) => { c.strokeStyle = '#fff6e0'; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i < 9; i++) c.lineTo(x - i * 5, y + 12 + i * 2 + Math.sin(t * 6 - i) * 2.4); c.stroke(); };
      const kite = (x, y, a) => { tail(x, y); c.save(); c.translate(x, y - 6); c.rotate(a); pw21cbPut(c, pw21cbPic('ktKite1', 134, 76, 67, 42, q => KTart.kite(q, 1)), 0, 0, 0.72); c.restore(); v.hero(1, x, y + 8, { face: 1, mood: 'happy', s: 0.8 }); };
      const swap = v.seg(t, 3.1, 3.7);
      if (swap < 1) { // over the gap
        const px = 120, hang = t > 1.05 && t < 2.62, py = hang ? B - 14 - 30 * Math.sin(v.seg(t, 1.05, 2.62) * 3.14) : t > 2.62 ? B : t > 0.8 ? B - 16 * v.seg(t, 0.8, 1.05) : B, ky = Math.max(38, py - 66 - (hang ? 14 : 0)), kx = px + 58 + (hang ? 16 : 0); c.save(); c.globalAlpha = 1 - swap; c.strokeStyle = '#fff6d8'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(px + 6, py - (hang ? 26 : 14)); c.quadraticCurveTo((px + kx) / 2, (py + ky) / 2 + (hang ? 0 : 12), kx, ky); c.stroke(); kite(kx, ky, hang ? -0.1 : 0.12); v.hero(0, px, py + (hang ? 0 : v.hop(v.phase(t, 0.3, 0), 3)), { face: 1, mood: hang ? 'joy' : 'happy', s: 0.95 }); for (let i = 0; i < 4; i++) if (X(236 + i * 50) > px) v.star(X(236 + i * 50), B - 48 - 22 * Math.sin((i + 0.6) / 4 * 3.14), 6, v.c.gold, Math.sin(t * 3 + i) * 0.2); c.restore();
      }
      if (swap > 0) { // the dragon ride
        const s = v.seg(t, 3.1, 4.2), hx = -170 + 380 * e(s) + 8 * Math.sin(t * 1.3), Y = x => 100 + Math.sin(x * 0.022 - t * 3.2) * 13; c.fillStyle = '#143a78'; c.fillRect(-10, 176, 340, 30); c.strokeStyle = '#5fa8e0'; c.lineWidth = 1.6; c.beginPath(); for (let x = -10; x < 340; x += 8) c.lineTo(x, 176 + Math.sin(x * 0.1 + t * 4) * 1.6); c.stroke();
        for (let i = 11; i >= 1; i--) { const x = hx - 12 - i * 19, q = Math.max(0, i - 8); pw21cbPut(c, pw21cbPic('ktHoop' + i % 3 + q, 100, 110, 50, 58, z => KTart.hoop(z, i, q)), x, Y(x), 0.5); }
        const hy = Y(hx); pw21cbPut(c, pw21cbPic('ktJaw', 110, 70, 26, 20, KTart.jaw), hx + 9, hy + 7 + Math.sin(t * 5), 0.56); pw21cbPut(c, pw21cbPic('ktHead', 220, 200, 90, 124, KTart.head), hx, hy, 0.56); v.fillCircle(hx + 17, hy - 16, 3.4, '#2a1a30');
        const rx = hx - 74; v.hero(0, rx, Y(rx) - 15 - Math.max(0, v.hop(v.phase(t, 0.8, 0), -7)), { face: 1, mood: 'joy', s: 0.9 }); const kx = hx + 78, ky = 74 + Math.sin(t * 2.2) * 10; c.strokeStyle = '#fff6d8'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(hx + 44, hy - 4); c.lineTo(kx, ky); c.stroke(); kite(kx, ky, Math.sin(t * 2) * 0.1);
      }
    },
  });
  // ----- END 21-2 Kite Tandem preview -----

  // ----- BEGIN 21-3 Cloud Bridge Builder preview -----
  // Pip and Bo run off one isle after the other, each on the clouds the other one puffs, up to the castle isle.
  definePreview('Cloud Bridge Builder', {
    blurb: 'Your clouds only hold your friend, and theirs hold you. Bounce up a storm tower, ride a sky whale, outrun a melting road.',
    loop: 6.4, still: 2.5,
    draw(v, t) {
      const c = v.ctx, Y = 120, e = v.ease.inOut, dusk = v.seg(t, 3.4, 5);
      const g = c.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, tMix('#3d8fe6', '#4a2d86', dusk)); g.addColorStop(0.6, tMix('#a5dcf8', '#f0705e', dusk)); g.addColorStop(1, tMix('#ffe9c8', '#ffcf7c', dusk)); c.fillStyle = g; c.fillRect(-10, -10, 340, 220);
      v.clouds(t);
      // the whale swims by below
      const w = pw21cbPic('whale', 720, 240, 350, 20, CBart.whale); c.globalAlpha = 0.85; pw21cbPut(c, w, 60 + t * 34, 152 + Math.sin(t * 1.4) * 3, 0.24); c.globalAlpha = 1;
      const cam = 250 * e(v.seg(t, 1.2, 4.6)), X = x => x - cam;
      const isle = (key, x, len, pal, seed) => pw21cbPut(c, pw21cbPic(key, len + 40, 150, 20, 26, k => { SkyArt.isle(k, len, { seed, pal, depth: 96 }); }), X(x), Y);
      isle('a', -30, 130, 'meadow', 3); isle('b', 452, 160, 'dusk', 6);
      pw21cbPut(c, pw21cbPic('castle', 660, 580, 325, 560, CBart.castle), X(545), Y, 0.24);
      // clouds: k-th one comes at 0.7 + k * 0.62 s and melts 2.2 s later; Pip's are peach, Bo's are blue
      for (let k = 0; k < 6; k++) for (const who of [0, 1]) {
        const at = 0.55 + k * 0.56 + who * 0.2, u = v.seg(t, at, at + 0.14), left = v.seg(t, at + 1.5, at + 2.1); if (u <= 0 || left >= 1) continue;
        c.save(); c.globalAlpha = 1 - left; c.translate(X(130 + k * 58), Y + 2 + who * 5); c.scale(0.58 * (0.6 + 0.4 * u), 0.58 * u * (1 - left * 0.4)); pw21cbPut(c, pw21cbPic('pad' + who, 124, 56, 62, 18, k => SkyArt.pad(k, 'soft', who)), 0, 0); c.restore();
      }
      const run = who => v.lerp(who ? 26 : 60, who ? 512 : 548, v.seg(t, 0.35 + who * 0.15, 4.5 + who * 0.1)), done = t > 4.7;
      for (const who of [1, 0]) { const x = run(who), hop = done ? v.hop(v.phase(t, 0.6, who * 0.3), 11) : t > 0.4 ? v.hop(v.phase(t, 0.56, who * 0.2), 10) : 0; v.hero(who, X(x), Y + (who && !done && x > 100 && x < 450 ? 5 : 0) + hop, { face: 1, mood: done ? 'joy' : 'happy', s: 0.95 }); }
      if (t > 0.3 && t < 1.7) v.bubble('A cloud for you!', X(run(1)) + 16, Y - 38, { size: 9 });
      if (done) v.confetti(X(500), Y - 46, v.seg(t, 4.7, 6.2), 24);
    },
  });
  // ----- END 21-3 Cloud Bridge Builder preview -----

  // ----- BEGIN 21-4 Paper Plane Race preview -----
  // Two darts out of the slingshots, low over the valley and through a windmill's sails; a gust carries them into the storm:
  // Bo is barged aside, Pip dives past the lighthouse and cuts the ribbon.
  definePreview('Paper Plane Race', {
    blurb: 'Fling, dive, skim and barge: five races from a windmill valley to a castle in the clouds.',
    loop: 6.6, still: 1.75,
    draw(v, t) {
      const c = v.ctx, e = v.ease.inOut, storm = v.seg(t, 2.9, 3.5), cam = 300 * Math.max(0, t - 0.7) * v.seg(t, 0.6, 1.3), X = (x, p = 1) => x - cam * p, put = pw21cbPut, pic = pw21cbPic;
      const g = c.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, tMix('#2f8fe6', '#0a1034', storm)); g.addColorStop(0.62, tMix('#b4e4fa', '#33487e', storm)); g.addColorStop(1, tMix('#ffeec8', '#5f7ca0', storm)); c.fillStyle = g; c.fillRect(-10, -10, 340, 220);
      c.fillStyle = storm > 0.5 ? '#e4ecff' : '#fff2b4'; c.beginPath(); c.arc(258, 36, 12, 0, 7); c.fill();
      const wrap = (key, w, h, oy, p, y, paint) => { const q = pic(key, w, h, 0, oy, paint); for (let x = -((cam * p) % w) - 4; x < 330; x += w) put(c, q, x, y); };
      if (storm < 1) { c.globalAlpha = 1 - storm; wrap('ppPvA', 360, 130, 90, 0.12, 150, k => { for (const [x, h] of [[40, 80], [130, 58], [226, 86], [318, 60]]) { const q = k.createLinearGradient(0, -h, 0, 20); q.addColorStop(0, '#8fa6d8'); q.addColorStop(1, '#c4dcea'); k.fillStyle = q; k.beginPath(); k.moveTo(x - h * 0.9, 24); k.lineTo(x, -h); k.lineTo(x + h * 0.9, 24); k.fill(); k.fillStyle = '#ffffff'; k.beginPath(); k.moveTo(x - h * 0.2, -h * 0.78); k.lineTo(x, -h); k.lineTo(x + h * 0.2, -h * 0.78); k.lineTo(x + h * 0.06, -h * 0.68); k.lineTo(x - h * 0.08, -h * 0.72); k.fill(); } });
        wrap('ppPvB', 420, 110, 60, 0.4, 152, k => { const f = x => -14 + Math.sin(x / 420 * 6.283) * 12 + Math.sin(x / 420 * 12.566 + 1) * 5; Brush.hill(k, 420, 60, f, { top: '#a8d878', bot: '#5faa60' }); for (const [x, s, n] of [[40, 30, 1], [96, 24, 5], [190, 34, 9], [262, 26, 3], [350, 32, 7]]) Brush.tree(k, x, f(x) + 3, s, { leaf: n % 2 ? '#6cbc5c' : '#8ecb5a' }, n, 'round'); });
        const gx = pic('ppPvG', 640, 70, 0, 14, k => { k.fillStyle = '#7a5440'; k.fillRect(0, 0, 640, 60); Brush.stones && Brush.stones(k, 0, 12, 640, 46, '#94694b', 4, { round: true, row: 15 }); k.fillStyle = '#5aa84c'; k.fillRect(0, -2, 640, 13); Brush.grass(k, 0, 640, () => 1, 9, ['#5fb04c', '#a4e068'], 3); }); for (let x = -(cam % 640); x < 330; x += 640) put(c, gx, x, 172);
        // the windmill, its sails turning
        const mx = X(430); if (mx > -90 && mx < 420) { put(c, pic('ppPvM', 90, 150, 45, 130, k => { k.fillStyle = '#d8c0a0'; k.beginPath(); k.moveTo(-28, 14); k.lineTo(-17, -92); k.lineTo(17, -92); k.lineTo(28, 14); k.fill(); k.save(); k.clip(); Brush.stones(k, -30, -94, 60, 110, '#d8c0a0', 5, { row: 12 }); k.fillStyle = 'rgba(70,40,90,0.22)'; k.fillRect(6, -94, 30, 112); k.restore(); k.fillStyle = '#c8503f'; k.beginPath(); k.moveTo(-23, -90); k.quadraticCurveTo(0, -128, 23, -90); k.fill(); k.fillStyle = '#5a3a30'; k.beginPath(); k.roundRect(-8, -14, 16, 28, 8); k.fill(); k.fillStyle = '#ffe08a'; k.fillRect(-4, -58, 8, 12); }), mx, 162); for (let i = 0; i < 4; i++) { c.save(); c.translate(mx, 70); c.rotate(t * 1.1 + i * 1.5708 + 0.5); put(c, pic('ppPvS', 176, 60, 6, 14, k => PPart.sail(k, 160)), 0, 0, 0.44); c.restore(); } v.fillCircle(mx, 70, 4, '#ffd447'); }
        c.globalAlpha = 1; }
      if (storm > 0) { c.globalAlpha = storm; wrap('ppPvC', 380, 90, 30, 0.1, 28, k => { for (const [x, y, s, n] of [[70, 0, 170, 2], [210, 16, 200, 5], [320, -4, 150, 8]]) for (const d of [0, -380, 380]) Brush.cloud(k, x + d, y, s, { lite: '#8a9ac8', mid: '#4d5c92', dark: '#26315e' }, n); });
        const lx = 300 - (t - 3.2) * 58; for (const d of [-1, 1]) { const L = 150 * Math.abs(Math.sin(t * 1.4)), q = c.createLinearGradient(lx, 0, lx + d * L, 0); q.addColorStop(0, 'rgba(255,240,180,0.6)'); q.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = q; c.beginPath(); c.moveTo(lx, 86); c.lineTo(lx + d * L, 68); c.lineTo(lx + d * L, 104); c.fill(); }
        put(c, pic('ppPvL', 260, 330, 130, 280, k => PPart.lighthouse(k)), lx, 168, 0.35);
        for (const [y, col, l, a] of [[166, '#3f6ea8', 1.8, 0], [177, '#16305e', 1.2, 2]]) { c.fillStyle = col; c.beginPath(); c.moveTo(-10, 210); for (let x = -10; x <= 330; x += 6) c.lineTo(x, y + Math.sin(x * 0.045 + cam * 0.03 + a) * 4); c.lineTo(330, 210); c.fill(); c.strokeStyle = '#d6e6ff'; c.lineWidth = l; c.beginPath(); for (let x = -10; x <= 330; x += 6) c.lineTo(x, y + Math.sin(x * 0.045 + cam * 0.03 + a) * 4); c.stroke(); }
        c.strokeStyle = 'rgba(200,220,255,0.5)'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 26; i++) { const z = hash(i, 5), y = ((z % 200) + t * 330) % 210, x = ((z >>> 8) % 340 - t * 90 % 340 + 340) % 340; c.moveTo(x, y); c.lineTo(x - 3, y + 9); } c.stroke(); c.globalAlpha = 1; }
      // rings, the slingshot, the ribbon
      const RG = [[250, 128], [640, 96], [1320, 92]], ring = (x, y, f) => { if (x < -20 || x > 340) return; put(c, pic('ppPvR' + f, 60, 130, 30, 65, k => PPart.ring(k, f)), x, y, 0.42); }; for (const [x, y] of RG) ring(X(x), y, 0);
      const s = X(52); if (s > -60) for (const y of [112, 74]) put(c, pic('ppPvT', 70, 240, 35, 10, k => PPart.sling(k)), s, y - 2, 0.48);
      const fx = 330 - (t - 5.05) * 240, F = Math.max(178, fx); if (t > 5.05) { const cut = v.seg(t, 5.7, 6.2); for (let y = 0; y < 164; y += 8) for (let j = 0; j < 2; j++) { c.fillStyle = (y / 8 + j) % 2 ? '#2a2540' : '#ffffff'; c.fillRect(F + j * 8 + Math.sin(y * 0.05 + t * 4) * 3 + cut * 40 * Math.max(0, 1 - Math.abs(y - 96) / 80), y, 8.4, 8.4); } }
      // the planes
      const go = v.seg(t, 0.62, 1.3), P = [{ x: v.lerp(34 - 12 * v.seg(t, 0.1, 0.55), 176, go), y: 74 + 52 * e(v.seg(t, 0.8, 1.5)) - 34 * e(v.seg(t, 1.9, 2.8)) + 40 * e(v.seg(t, 3.5, 4.2)) - 34 * e(v.seg(t, 4.7, 5.5)) }, { x: v.lerp(34 - 12 * v.seg(t, 0.1, 0.55), 118, go) + 46 * e(v.seg(t, 2.8, 3.8)) - 70 * v.ease.out(v.seg(t, 4, 4.8)), y: 112 + 22 * e(v.seg(t, 0.8, 1.6)) - 60 * e(v.seg(t, 1.8, 2.9)) + 44 * e(v.seg(t, 3.2, 3.9)) - 60 * v.ease.out(v.seg(t, 4, 4.5)) + 40 * e(v.seg(t, 4.6, 5.5)) }];
      const roll = v.seg(t, 3.8, 4.35), barge = v.seg(t, 4, 4.9);
      for (const id of [1, 0]) { const q = P[id], ya = (d => { const Y = u => (id ? 112 + 22 * e(v.seg(u, 0.8, 1.6)) - 60 * e(v.seg(u, 1.8, 2.9)) + 44 * e(v.seg(u, 3.2, 3.9)) + 40 * e(v.seg(u, 4.6, 5.5)) : 74 + 52 * e(v.seg(u, 0.8, 1.5)) - 34 * e(v.seg(u, 1.9, 2.8)) + 40 * e(v.seg(u, 3.5, 4.2)) - 34 * e(v.seg(u, 4.7, 5.5))); return (Y(t + d) - Y(t - d)) / (2 * d); })(0.06), a = Math.atan2(ya, 210) + (id && barge > 0 && barge < 1 ? Math.sin(barge * 14) * 0.6 * (1 - barge) : 0);
        if (t > 0.75) { c.strokeStyle = PP_INK[id].wake; c.lineCap = 'round'; for (let i = 1; i < 9; i++) { c.globalAlpha = 0.6 * (1 - i / 9); c.lineWidth = 3.4 * (1 - i / 10); c.beginPath(); c.moveTo(q.x - 12 - i * 9, q.y + 2 - Math.sin(a) * i * 9); c.lineTo(q.x - 22 - i * 9, q.y + 2 - Math.sin(a) * (i + 1) * 9); c.stroke(); } c.globalAlpha = 1; }
        c.save(); c.translate(q.x, q.y); c.rotate(a); const sy = !id && roll > 0 && roll < 1 ? Math.cos(roll * 6.283) : 1; c.scale(1, Math.sign(sy || 1) * Math.max(0.2, Math.abs(sy))); v.hero(id, -5, 0, { face: 1, mood: id ? (barge > 0 && barge < 0.9 ? 'scared' : 'happy') : t > 5.6 ? 'joy' : roll > 0 && roll < 1 ? 'fierce' : 'happy', s: 0.84, shadow: false }); put(c, pic('ppPvP' + id, 140, 60, 66, 26, k => PPart.plane(k, id)), 0, 0, 0.62); c.restore(); }
      for (const [x, y] of RG) ring(X(x), y, 1);
      if (t > 4 && t < 4.7) v.label('BARGE!', P[1].x, P[1].y - 24, 12, '#ffd8a0');
      if (t > 5.7) v.confetti(F, 80, v.seg(t, 5.7, 6.6), 24);
    },
  });
  // ----- END 21-4 Paper Plane Race preview -----

}
