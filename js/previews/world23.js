/* Pip & Bo - Level previews for World 23 Barnyard Fair (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw23. The whole file is skipped when the preview engine isn't loaded yet. */
'use strict';

if (typeof definePreview === 'function') {
  //
  //
  // ----- BEGIN 23-1 Tractor & Trailer preview -----
  // Pip drives the little red tractor, Bo rides the hay wagon: a farmer tosses a bale ("Got it!"), Pip slows for a rock
  // while Bo holds the wobbly stack ("Hold tight!"), then the bales hop into the barn ("3 in the barn!"). Confetti.
  const pw23tGround = 140, pw23tWag = 118, pw23tTr = 196;
  // the tractor's speed (px/s) at time t: cruise, slow for the rock, speed up, stop at the barn
  const pw23tV = t => {
    if (t < 2.1) return 62;
    if (t < 2.5) return 62 - (t - 2.1) / 0.4 * 44;
    if (t < 3.4) return 18;
    if (t < 3.8) return 18 + (t - 3.4) / 0.4 * 56;
    if (t < 4.3) return 74;
    if (t < 4.85) return 74 * (1 - (t - 4.3) / 0.55);
    return 0;
  };
  // how far the tractor has gone at time t (a table summed once, so draw stays a pure function of t)
  const pw23tTab = (() => { const a = [0]; for (let i = 1; i <= 700; i++) a.push(a[i - 1] + pw23tV((i - 0.5) / 100) / 100); return a; })();
  const pw23tX = t => { const i = Math.max(0, Math.min(699, Math.floor(t * 100))), f = t * 100 - i; return pw23tTab[i] + (pw23tTab[i + 1] - pw23tTab[i]) * f; };
  const pw23tRock = pw23tX(3.0) + pw23tWag - pw23tTr, pw23tBarn = pw23tX(5) + 46;
  const pw23tFarmerX = pw23tX(0.6) + 66;
  const pw23tBale = (v, x, y, rot = 0, s = 1) => {
    const c = v.ctx;
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    c.fillStyle = '#f2c94c'; c.strokeStyle = '#b08a24'; c.lineWidth = 1.5;
    v.rr(-11, -7, 22, 14, 3); c.fill(); c.stroke();
    c.strokeStyle = '#c99a2e'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(-9, 0); c.lineTo(9, 0.5); c.stroke();
    c.strokeStyle = '#8a5a2b'; c.lineWidth = 1.4; for (const xx of [-4, 4]) { c.beginPath(); c.moveTo(xx, -7); c.lineTo(xx, 7); c.stroke(); }
    c.restore();
  };
  const pw23tFarmer = (v, x, y, swing) => {
    const c = v.ctx;
    c.fillStyle = '#3d6fb6'; v.rr(x - 6, y - 22, 12, 14, 3); c.fill();
    c.fillStyle = '#5a3a22'; c.fillRect(x - 5, y - 9, 4, 9); c.fillRect(x + 1, y - 9, 4, 9);
    v.fillCircle(x, y - 28, 6, '#f1c9a0');
    c.fillStyle = '#e8c35a'; c.beginPath(); c.ellipse(x, y - 32, 11, 3, 0, 0, Math.PI * 2); c.fill(); v.rr(x - 5, y - 39, 10, 7, 3); c.fill();
    c.strokeStyle = '#f1c9a0'; c.lineWidth = 3; c.lineCap = 'round';
    const a = -0.6 - swing * 1.6;
    for (const dx of [-5, 5]) { c.beginPath(); c.moveTo(x + dx, y - 19); c.lineTo(x + dx + Math.cos(a) * -9, y - 19 + Math.sin(a) * 9); c.stroke(); }
  };
  const pw23tTractor = (v, x, gy, t, mood) => {
    const c = v.ctx, spin = pw23tX(t) / 14, bob = Math.sin(t * 20) * (pw23tV(t) > 5 ? 0.7 : 0);
    // exhaust puff
    if (pw23tV(t) > 5) for (let k = 0; k < 3; k++) { const p = (t * 1.4 + k / 3) % 1; c.fillStyle = 'rgba(120,120,120,' + (0.35 * (1 - p)) + ')'; v.circle(x + 18 - p * 16, gy - 54 - p * 18 + bob, 3 + p * 5); c.fill(); }
    c.fillStyle = '#666'; c.fillRect(x + 16, gy - 54 + bob, 3, 16);
    // body and hood
    c.fillStyle = '#e04a3a'; c.strokeStyle = '#9b2a20'; c.lineWidth = 1.6;
    v.rr(x - 22, gy - 38 + bob, 50, 18, 4); c.fill(); c.stroke();
    v.rr(x - 6, gy - 44 + bob, 32, 10, 3); c.fill(); c.stroke();
    c.fillStyle = '#ffe9a8'; v.fillCircle(x + 27, gy - 32 + bob, 2.6, '#fff4c0');
    // Pip in the seat
    v.hero(0, x - 14, gy - 34 + bob, { s: 0.5, face: 1, mood, shadow: false });
    c.strokeStyle = '#333'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 4, gy - 36 + bob); c.lineTo(x - 7, gy - 46 + bob); c.stroke();
    // wheels: a big one at the back, a small one in front
    for (const [wx, r] of [[x - 14, 15], [x + 20, 9]]) {
      v.fillCircle(wx, gy - r, r, '#2d2d2d'); v.fillCircle(wx, gy - r, r * 0.55, '#f2c94c');
      c.strokeStyle = '#8a5a2b'; c.lineWidth = 1.5;
      for (let k = 0; k < 3; k++) { const a = spin * (15 / r) + k * Math.PI / 3; c.beginPath(); c.moveTo(wx - Math.cos(a) * r * 0.5, gy - r - Math.sin(a) * r * 0.5); c.lineTo(wx + Math.cos(a) * r * 0.5, gy - r + Math.sin(a) * r * 0.5); c.stroke(); }
    }
  };
  const pw23tWagon = (v, x, gy, t, n, sway, lift, mood) => {
    const c = v.ctx, spin = pw23tX(t) / 10;
    c.save(); c.translate(x, gy - 12 - lift); c.rotate(sway * 0.06);
    // the hitch
    c.strokeStyle = '#5a3a22'; c.lineWidth = 3; c.beginPath(); c.moveTo(30, -2); c.lineTo(62, 2 + lift); c.stroke();
    // the deck
    c.fillStyle = '#b5773b'; c.strokeStyle = '#7a4a22'; c.lineWidth = 1.6; v.rr(-34, -10, 66, 8, 2); c.fill(); c.stroke();
    // the stack, rocking on the bump
    for (let i = 0; i < n; i++) {
      const col = i % 2, row = Math.floor(i / 2), sx = (row % 2 ? -10 : -12) + col * 24 + sway * row * 3.5;
      pw23tBale(v, sx - 6, -17 - row * 13, sway * row * 0.07);
    }
    // Bo on the load
    const top = -10 - Math.max(1, Math.floor(n / 2)) * 13;
    v.hero(1, 14 + sway * 3, top, { s: 0.55, face: 1, mood, shadow: false, sq: mood === 'grit' ? 0.15 : 0 });
    c.restore();
    for (const wx of [x - 20, x + 18]) {
      v.fillCircle(wx, gy - 9, 9, '#f2c94c'); c.strokeStyle = '#8a5a2b'; c.lineWidth = 2; v.circle(wx, gy - 9, 9); c.stroke();
      for (let k = 0; k < 2; k++) { const a = spin + k * Math.PI / 2; c.beginPath(); c.moveTo(wx - Math.cos(a) * 8, gy - 9 - Math.sin(a) * 8); c.lineTo(wx + Math.cos(a) * 8, gy - 9 + Math.sin(a) * 8); c.stroke(); }
    }
  };
  const pw23tBarnDraw = (v, x, gy, open) => {
    const c = v.ctx;
    c.fillStyle = '#c8402f'; c.strokeStyle = '#7d2418'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x, gy); c.lineTo(x, gy - 70); c.lineTo(x + 45, gy - 104); c.lineTo(x + 90, gy - 70); c.lineTo(x + 90, gy); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - 3, gy - 69); c.lineTo(x + 45, gy - 107); c.lineTo(x + 93, gy - 69); c.lineTo(x + 93, gy - 64); c.lineTo(x + 45, gy - 101); c.lineTo(x - 3, gy - 64); c.fill();
    c.fillStyle = '#3a1d14'; c.fillRect(x + 18, gy - 52, 54, 52);
    c.fillStyle = '#f2c94c'; c.fillRect(x + 22, gy - 14, 46, 14);
    c.strokeStyle = '#fff'; c.lineWidth = 2.5;
    c.save(); c.translate(x + 18, gy - 52); c.scale(1 - open * 0.8, 1); c.strokeRect(0, 0, 27, 52); c.beginPath(); c.moveTo(0, 0); c.lineTo(27, 52); c.stroke(); c.restore();
    c.fillStyle = '#3a1d14'; c.fillRect(x + 36, gy - 88, 18, 14);
  };
  definePreview('Tractor & Trailer', {
    blurb: 'One drives the tractor, one catches the hay. Slow down for bumps!',
    loop: 6.4, still: 1.75,
    draw(v, t) {
      const c = v.ctx, gy = pw23tGround, cam = pw23tX(t) - pw23tTr;
      // sky, a Ferris wheel far away, hills
      v.sky(); v.sun(270, 34, 15);
      v.cloud(((40 - cam * 0.1) % 380 + 380) % 380 - 40, 34, 0.9); v.cloud(((220 - cam * 0.1) % 380 + 380) % 380 - 40, 52, 0.7);
      const fw = 70 - cam * 0.15;
      c.strokeStyle = 'rgba(140,110,170,0.55)'; c.lineWidth = 2; v.circle(fw, 70, 26); c.stroke();
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + t * 0.4; c.beginPath(); c.moveTo(fw, 70); c.lineTo(fw + Math.cos(a) * 26, 70 + Math.sin(a) * 26); c.stroke(); v.fillCircle(fw + Math.cos(a) * 26, 70 + Math.sin(a) * 26, 3, ['#ff8fc7', '#ffd23f', '#6fd0ff'][k % 3]); }
      c.beginPath(); c.moveTo(fw - 14, 108); c.lineTo(fw, 70); c.lineTo(fw + 14, 108); c.stroke();
      v.hills(gy - 30, cam * 0.5);
      // the hay field behind the fence
      c.fillStyle = '#e6cf72'; c.fillRect(0, gy - 30, 320, 16);
      c.strokeStyle = '#c9ad4c'; c.lineWidth = 1;
      for (let k = 0; k < 24; k++) { const x = ((k * 17 - cam * 0.8) % 408 + 408) % 408 - 44; c.beginPath(); c.moveTo(x, gy - 16); c.lineTo(x + 6, gy - 28); c.stroke(); }
      // the farmer tossing, standing in the field
      const fx = pw23tFarmerX - cam, swing = v.ease.out(v.seg(t, 0.45, 0.65)) * (1 - v.seg(t, 0.9, 1.2));
      if (fx > -20 && fx < 340) pw23tFarmer(v, fx, gy - 16, swing);
      // the fence
      c.fillStyle = '#fff'; for (let k = 0; k < 12; k++) { const x = ((k * 32 - cam) % 384 + 384) % 384 - 32; c.fillRect(x, gy - 22, 4, 18); }
      c.fillRect(0, gy - 18, 320, 3); c.fillRect(0, gy - 10, 320, 3);
      // the dirt road and grass
      c.fillStyle = '#c8a06a'; c.fillRect(0, gy - 4, 320, 14);
      c.fillStyle = v.c.grass || '#6fbf4a'; c.fillRect(0, gy + 10, 320, 40);
      c.fillStyle = 'rgba(0,0,0,0.08)'; for (let k = 0; k < 16; k++) { const x = ((k * 23 - cam) % 368 + 368) % 368 - 24; c.fillRect(x, gy + 1, 8, 2); }
      // the barn at the end of the lane
      const bx = pw23tBarn - cam, open = v.seg(t, 4.3, 4.8);
      if (bx < 340) pw23tBarnDraw(v, bx, gy + 4, open);
      // the rock and its yellow sign
      const rx = pw23tRock - cam;
      c.fillStyle = '#8b8f98'; c.strokeStyle = '#5c606a'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(rx, gy + 3, 9, 6, 0, Math.PI, 0); c.fill(); c.stroke();
      // (the warning comes before the rock; faint while the wagon or tractor rolls past it)
      const sgx = rx - 46;
      c.save(); c.globalAlpha = sgx > 76 && sgx < 232 ? 0.3 : 1;
      c.fillStyle = '#7a4a22'; c.fillRect(sgx - 1, gy - 22, 3, 22);
      c.save(); c.translate(sgx, gy - 30); c.rotate(Math.PI / 4); c.fillStyle = '#ffd23f'; c.strokeStyle = '#7a5a10'; c.lineWidth = 1.5; c.fillRect(-7, -7, 14, 14); c.strokeRect(-7, -7, 14, 14); c.restore();
      c.fillStyle = '#5a3a10'; c.font = 'bold 10px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', sgx, gy - 30);
      c.restore();
      // the wagon rolling over the rock: a lift and a sway that dies down
      const over = v.seg(t, 2.75, 3.25), lift = Math.sin(over * Math.PI) * 4;
      const swayK = Math.max(0, 1 - Math.abs(t - 3.1) / 0.9), sway = Math.sin(t * 13) * swayK;
      const flying = [5.0, 5.25, 5.5].filter(a => t >= a).length;
      const n = (t < 1.6 ? 4 : 5) - flying;
      const boMood = t > 2.6 && t < 3.6 ? 'grit' : t > 1.6 && t < 2.1 ? 'joy' : t > 5.6 ? 'joy' : 'happy';
      pw23tWagon(v, pw23tWag, gy + 4, t, n, sway, lift, boMood);
      pw23tTractor(v, pw23tTr, gy + 4, t, t > 2.1 && t < 3.4 ? 'wow' : t > 5.6 ? 'joy' : 'happy');
      // the toss: from the farmer's hands to the top of the stack
      if (t >= 0.6 && t < 1.6) {
        const k = v.seg(t, 0.6, 1.6), sx = fx, sy = gy - 46, ex = pw23tWag + 6, ey = gy - 52;
        pw23tBale(v, v.lerp(sx, ex, k), v.lerp(sy, ey, k) + v.hop(k, 50), k * 5);
      }
      if (t >= 1.6 && t < 2.3) v.pill('Got it!', pw23tWag + 10, gy - 92, { size: 11, col: v.c.bo });
      // the slow-down
      if (t >= 2.2 && t < 3.6) {
        v.pill('Slow down for the rock!', 160, 20, { size: 11 });
        if (t > 2.6) v.pill('Hold tight!', pw23tWag - 10, gy - 92, { size: 10, col: v.c.bo });
      }
      // bales hop off the wagon into the barn
      for (const a of [5.0, 5.25, 5.5]) {
        if (t < a || t > a + 0.5) continue;
        const k = v.seg(t, a, a + 0.5), ex = bx + 45, ey = gy - 10;
        pw23tBale(v, v.lerp(pw23tWag, ex, k), v.lerp(gy - 40, ey, k) + v.hop(k, 30), k * 4, 1 - k * 0.3);
      }
      if (t > 5.75) { v.pill('3 in the barn!', 160, 22, { size: 13, col: v.c.gold }); v.confetti(bx + 45, gy - 60, v.seg(t, 5.75, 6.4)); }
    },
  });
  // ----- END 23-1 Tractor & Trailer preview -----
  //
  //
  //
  //
  // ----- BEGIN 23-2 Runaway Pigs preview -----
  // Pip chases a greased pig across the farm at dawn, Bo cuts it off by the hay: squeezed from both sides it pops up
  // like soap, a balloon pig drifts by, and it lands in a hug. Loop 5.4 s; still at 2.9 s (the pop).
  definePreview('Runaway Pigs', {
    blurb: 'Eight greased pigs, one getaway! Come at each pig from both sides and squeeze till it pops up for a hug.',
    loop: 5.4, still: 2.86,
    draw(v, t) {
      const c = v.ctx, G0 = 146, E = v.ease, run = v.clamp(t / 1.9, 0, 1), cx = E.out(run) * 150, sq = v.seg(t, 1.9, 2.3), up = v.seg(t, 2.3, 3.5), hug = t > 3.5;
      v.scene('farm-dawn', 420 + cx, { y: 18 });
      const pic = (k, l, w, x, y, s, p, o) => v.pic('pw23p' + k, [-l, -w * 0.9, w - l, 30], p, x, y, s, o), X = q => q - cx;
      const g = c.createLinearGradient(0, G0 - 4, 0, 180); g.addColorStop(0, '#7cc652'); g.addColorStop(0.2, '#5aa03e'); g.addColorStop(0.24, '#9a6440'); g.addColorStop(1, '#4f3030'); c.fillStyle = g; c.beginPath(); c.moveTo(0, G0); for (let x = 0; x <= 320; x += 8) c.lineTo(x, G0 + Math.sin((x + cx) * 0.03) * 1.6); c.lineTo(320, 180); c.lineTo(0, 180); c.fill();
      c.fillStyle = '#93dc62'; for (let i = 0; i < 60; i++) { const x = (((i * 9.7 - cx) % 340) + 340) % 340 - 10; c.beginPath(); c.moveTo(x - 1.6, G0 + 2); c.lineTo(x + Math.sin(t * 2 + i) * 1.2, G0 - 4 - (i % 3)); c.lineTo(x + 1.6, G0 + 2); c.fill(); }
      pic('bale', 60, 120, X(372), G0 + 2, 0.46, q => FARM.bale(q, 66, 1)); pic('bale2', 60, 120, X(418), G0 + 2, 0.46, q => FARM.bale(q, 66, 4)); pic('bale3', 60, 120, X(396), G0 - 28, 0.46, q => FARM.bale(q, 66, 7));
      pic('pump', 50, 100, X(96), G0 + 2, 0.34, q => FARM.pumpkin(q, 60)); pic('hen', 50, 100, X(188) + Math.sin(t * 2) * 3, G0 + 1, 0.5, q => FARM.hen(q, 40));
      // the pig: runs, is squeezed, pops up spinning, lands in their arms
      const mid = 316, pgx = t < 1.9 ? 150 + E.out(run) * 166 : mid, py = G0 - (up > 0 && up < 1 ? Math.sin(up * 3.1416) * 76 : 0) - (hug ? 13 : up >= 1 ? 13 : 13 * up), ph = Math.floor(t * 16) % 8, wow = up > 0 && !hug;
      const pig = (k, o) => q => FARM.pig(q, 78, Object.assign({ col: 'pink' }, o));
      c.save(); c.translate(X(pgx), py); if (wow) { c.translate(0, -16); c.rotate(up * 6.2832); c.translate(0, 16); } if (sq > 0 && up <= 0) c.scale(1 - sq * 0.24, 1 + sq * 0.22);
      if (t < 1.9) v.pic('pw23prun' + ph, [-80, -122, 90, 14], pig('r', { run: 1, ph: ph / 8, mood: 'wow' }), 0, 0, 0.5); else v.pic('pw23p' + (hug ? 'hap' : 'wow'), [-80, -122, 90, 14], pig('w', { mood: hug ? 'happy' : 'wow' }), 0, 0, 0.5); c.restore();
      // Pip chases, Bo cuts it off and slides in on their belly
      const px = t < 1.9 ? 92 + E.out(run) * 188 : mid - 34 + sq * 4 - (up > 0 && !hug ? 4 : 0), bx = t < 1.2 ? 470 : v.lerp(470, mid + 36, E.out(v.seg(t, 1.2, 2.0))) + (sq > 0 ? -4 * sq : 0);
      v.hero(0, X(px), G0 - (t < 1.9 ? Math.abs(Math.sin(t * 9)) * 4 : hug ? Math.abs(Math.sin(t * 7)) * 3 : 0), { s: 0.8, face: 1, mood: hug ? 'joy' : t < 1.9 ? 'grit' : 'wow', run: t < 1.9 });
      v.hero(1, X(bx), G0 - (hug ? Math.abs(Math.sin(t * 7 + 1)) * 3 : 0), { s: 0.8, face: -1, mood: hug ? 'joy' : t < 2 ? 'grit' : 'wow', run: t < 2 });
      if (t < 2) for (let i = 0; i < 5; i++) { const k = (t * 3 + i / 5) % 1; v.fillCircle(X(px) - 10 - k * 26, G0 - 3 - k * 9, 2 + k * 3.4, 'rgba(230,200,150,' + (0.5 * (1 - k)) + ')'); }
      if (up > 0 && up < 0.6) { v.label('POP!', X(mid) - 74, G0 - 84, 17, '#ffe27a'); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, r = 12 + up * 58; v.star(X(mid) + Math.cos(a) * r, G0 - 22 + Math.sin(a) * r * 0.7, 3.4 * (1 - up), '#fff6c8', a); } }
      if (hug) for (let i = 0; i < 4; i++) { const k = v.clamp((t - 3.5 - i * 0.16) / 1.4, 0, 1), x = X(mid) + (i - 1.5) * 17 + Math.sin(k * 6 + i) * 4, y = G0 - 52 - k * 44; if (k > 0 && k < 1) { c.save(); c.globalAlpha = 1 - k; c.translate(x, y); c.fillStyle = '#ff5f8a'; c.beginPath(); c.moveTo(0, 5); c.bezierCurveTo(-9, -2, -4, -8, 0, -3); c.bezierCurveTo(4, -8, 9, -2, 0, 5); c.fill(); c.restore(); } }
    },
  });
  // ----- END 23-2 Runaway Pigs preview -----
  //
  //
  //
  //
  // ----- BEGIN 23-3 Hot Dog Stand Rush preview -----
  // The wagon at the night fair: Pip grabs a sausage (ketchup on), throws it to Bo, who adds the mustard and throws it on
  // to a hungry bear at the right; a second one with ketchup only goes left. Loop 5.6 s; still at 1.5 s (the pass).
  definePreview('Hot Dog Stand Rush', {
    blurb: 'Pip is ketchup, Bo is mustard! Feed the whole fair at night from a rolling wagon, then dress the biggest hot dog in the world.',
    loop: 5.6, still: 1.46,
    draw(v, t) {
      const c = v.ctx, G0 = 160, K = 0.47, D = G0 - 62 * K, X = 160; v.scene('fair-night', 300, { y: 14 });
      const g = c.createLinearGradient(0, G0 - 3, 0, 180); g.addColorStop(0, '#5a7a70'); g.addColorStop(0.25, '#4a5a68'); g.addColorStop(0.3, '#6a5068'); g.addColorStop(1, '#2a1c3c'); c.fillStyle = g; c.fillRect(0, G0 - 2, 320, 24);
      const pic = (k, l, up, r, dn, p, x, y, s, o) => v.pic('pw23h' + k, [-l, -up, r, dn], p, x, y, s, o), dog = (k, x, y, s, rot) => pic('d' + k, 30, 25, 30, 18, q => HDKit.dog(q, 44, { r: k !== 'y', y: k !== 'r' }), x, y, s, { rot: rot || 0 });
      const folk = (i, x, mood, arms, face) => pic('f' + i + mood, 60, 155, 60, 14, q => FARM.folk(q, 98, Object.assign(FARM.WHO(i), { mood, arms })), x, G0, 0.5, { flip: face < 0 }), eatR = t > 2.75, eatL = t > 4.2 || t < 0.35, by = u => Math.abs(Math.sin(u * 9)) * 5 * Math.max(0, 1 - u * 0.7);
      c.save(); c.translate(0, eatL ? -by((t + 5.6 - 4.2) % 5.6) : 0); folk(7, 22, eatL ? 'yum' : 'wow', eatL ? 'hold' : 'wave', 1); c.restore(); c.save(); c.translate(0, eatR && t < 5 ? -by(t - 2.75) : 0); folk(12, 298, eatR && t < 5.1 ? 'yum' : 'wow', eatR && t < 5.1 ? 'hold' : 'wave', -1); c.restore(); if (eatR && t < 5.1) dog('b', 296, G0 - 20, 0.42); if (eatL) dog('r', 24, G0 - 20, 0.42);
      v.glow(X, D - 40, 110, '#ffca80', 0.35); pic('wg', 290, 380, 290, 30, q => HDKit.wagon(q, 1), X, D, K); const hot = t < 0.6 ? 0 : t > 3 && t < 3.4 ? 0 : 1; for (let i = 0; i < 5; i++) if (i !== 1 || hot) pic('sg', 26, 14, 26, 14, q => HDKit.sausage(q, 38, 1), X + (-84 + i * 42) * K, D - 51 * K, K); for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(255,${120 + i % 3 * 30},40,${0.6 + Math.sin(t * 6 + i * 2) * 0.25})`; c.fillRect(X + (-104 + i * 24) * K, D - 25 * K, 16 * K, 6 * K); }
      // Pip: grabs, throws to Bo; grabs again, throws left. Bo: catches, throws right
      const p1 = v.seg(t, 1.2, 1.75), t2 = v.seg(t, 2.3, 2.75), t3 = v.seg(t, 3.75, 4.2), px = t < 2.9 ? X - 44 : t < 3.6 ? v.lerp(X - 44, X - 92, v.ease.inOut(v.seg(t, 2.95, 3.6))) : v.lerp(X - 92, X - 44, v.ease.inOut(v.seg(t, 4.5, 5.2))), bx = v.lerp(X + 40, X + 88, v.ease.inOut(v.seg(t, 1.8, 2.2))) - 48 * v.ease.inOut(v.seg(t, 3.4, 4.2)), hold0 = t > 0.6 && t < 1.2 || t > 2.95 && t < 3.75, hold1 = t > 1.75 && t < 2.3, hs = 0.74;
      v.hero(0, px, D, { s: hs, face: t > 2.95 && t < 4.4 ? -1 : 1, run: t > 2.95 && t < 3.6 || t > 4.5 && t < 5.2, mood: 'happy', shadow: false }); v.hero(1, bx, D, { s: hs, face: t > 3.4 && t < 4.2 ? -1 : t < 1.75 ? -1 : 1, run: t > 1.8 && t < 2.2 || t > 3.4 && t < 4.2, mood: 'happy', shadow: false });
      const hy = D - 34; if (hold0) dog('r', px, hy, 0.5); if (hold1) dog('b', bx, hy, 0.5, Math.sin(t * 22) * 0.05); const arc = (u, x0, x1, h, k, y1) => { if (u > 0 && u < 1) dog(k, v.lerp(x0, x1, u), v.lerp(hy, y1 || hy, u) - Math.sin(u * 3.1416) * h, 0.5, u * 6.28 * Math.sign(x1 - x0)); }; arc(p1, X - 44, X + 40, 26, 'r'); arc(t2, X + 88, 296, 22, 'b', G0 - 22); arc(t3, X - 92, 24, 20, 'r', G0 - 22);
      pic('fr', 265, 4, 265, 40, q => HDKit.front(q), X, D, K); for (const d of [-172, 172]) pic('wh', 30, 30, 30, 30, q => HDKit.wheel(q, 27), X + d * K, D + 36 * K, K);
      const bub = (k, x, on) => { if (on) pic('b' + k, 44, 52, 44, 18, q => HDKit.bubble(q, k), x, G0 - 72 + Math.sin(t * 3 + x) * 1.4, 0.52); }; bub('b', 294, !eatR || t > 5.1); bub('r', 26, !eatL); if (p1 >= 1 && t < 2.2) v.label('Both!', bx, hy - 20, 12, '#ffe27a');
      for (const [x, t0] of [[298, 2.75], [22, 4.2]]) for (let i = 0; i < 3; i++) { const k = ((t - t0 + 5.6) % 5.6 - i * 0.14) / 1.2; if (k > 0 && k < 1) { c.save(); c.globalAlpha = 1 - k; c.translate(x + (i - 1) * 13, G0 - 62 - k * 30); c.fillStyle = '#ff5f8a'; c.beginPath(); c.moveTo(0, 5); c.bezierCurveTo(-9, -2, -4, -8, 0, -3); c.bezierCurveTo(4, -8, 9, -2, 0, 5); c.fill(); c.restore(); } }
    },
  });
  // ----- END 23-3 Hot Dog Stand Rush preview -----
  //
  //
  //
  //
  // ----- BEGIN 23-4 Pie-Eating Contest preview -----
  // Pip and Bo sit at the judges' table with a pie each. The crowd claps a beat (the shrinking circle above each head);
  // Pip munches steadily and gulps on every clap ("GULP!"); Bo mashes, his hiccup jar fills and he bounces with the
  // hiccups; Pip swallows the last bite on the clap: "Pip wins the round!" and confetti.
  const pw23eLoop = 6.2, pw23eClaps = [1.5, 3, 4.5], pw23eX = [100, 220], pw23eTable = 124, pw23eHic = [3, 4.6];
  const pw23eSeg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  // Pip bites every 0.3 s (not right on a clap), Bo mashes from 1.6 s until the hiccups at 3 s, then nibbles again
  const pw23eBites = [[], []];
  for (let b = 0.2; b < 4.42; b += 0.3) if (pw23eClaps.every(c => Math.abs(b - c) > 0.12)) pw23eBites[0].push(b);
  for (let b = 0.25; b < 1.5; b += 0.32) pw23eBites[1].push(b);
  for (let b = 1.62; b < 2.95; b += 0.15) pw23eBites[1].push(b);
  for (let b = 4.75; b < 5.9; b += 0.34) pw23eBites[1].push(b);
  const pw23eLeft = (k, t) => { const n = pw23eBites[k].filter(b => b <= t).length; return k ? 1 - n * 0.032 : 1 - n / pw23eBites[0].length; };
  // bites in the cheeks: those since the last gulp (Pip gulps on every clap, Bo only on the first)
  const pw23eCheeks = (k, t) => {
    const gul = pw23eClaps.filter(c => c <= t && (k === 0 || c === 1.5)).pop() || -1;
    return Math.min(6, pw23eBites[k].filter(b => b <= t && b > gul).length);
  };
  const pw23eJar = (k, t) => {
    if (k === 0) return 0.18 + 0.06 * Math.sin(t * 2);
    if (t < 1.6) return 0.15;
    if (t < pw23eHic[0]) return 0.15 + 0.85 * Math.pow(pw23eSeg(t, 1.6, pw23eHic[0]), 1.4);
    return Math.max(0.1, 1 - (t - pw23eHic[0]) * 0.6);
  };
  const pw23ePie = (v, x, y, left, cream) => {
    const c = v.ctx;
    c.fillStyle = 'rgba(28,26,54,0.18)'; c.beginPath(); c.ellipse(x, y + 3, 26, 7, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(x, y, 26, 8, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#c9d6e8'; c.lineWidth = 1; c.stroke();
    if (left <= 0.01) return;
    c.save(); c.translate(x, y - 2); c.scale(1, 0.36);
    const a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2 * left;
    c.fillStyle = '#c47a35'; c.beginPath(); c.moveTo(0, 6); c.arc(0, 6, 20, a0, a1); c.closePath(); c.fill();
    c.fillStyle = '#e3a453'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 20, a0, a1); c.closePath(); c.fill();
    c.fillStyle = '#c0283c'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 15, a0, a1); c.closePath(); c.fill();
    c.save(); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 15, a0, a1); c.closePath(); c.clip();
    c.strokeStyle = '#f2c57c'; c.lineWidth = 3.4;
    for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(k * 6, -16); c.lineTo(k * 6, 16); c.moveTo(-16, k * 6); c.lineTo(16, k * 6); c.stroke(); }
    c.restore();
    if (cream && left > 0.3) { c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(0, -2, 5, 0, Math.PI * 2); c.fill(); v.fillCircle(0, -4, 1.8, '#c0283c'); }
    c.restore();
  };
  const pw23eJarDraw = (v, x, y, f, t) => {
    const c = v.ctx, hot = f > 0.75;
    c.fillStyle = 'rgba(220,240,255,0.55)'; v.rr(x - 8, y - 24, 16, 24, 4); c.fill();
    c.fillStyle = hot ? (Math.sin(t * 20) > 0 ? '#ff6a5a' : '#ff9a6a') : '#8fd8ff';
    c.save(); v.rr(x - 8, y - 24, 16, 24, 4); c.clip(); c.fillRect(x - 8, y - 24 * f, 16, 24 * f); c.restore();
    c.strokeStyle = '#5a6a8a'; c.lineWidth = 1.4; v.rr(x - 8, y - 24, 16, 24, 4); c.stroke();
    c.fillStyle = '#8a6a4a'; v.rr(x - 9, y - 27, 18, 4, 2); c.fill();
    for (let i = 0; i < 2; i++) v.fillCircle(x - 3 + i * 6, y - 5 - ((t * 14 + i * 9) % (20 * f + 1)), 1.4, 'rgba(255,255,255,0.8)');
  };
  // the cheek ring above a head: 6 segments for the bites in the cheeks, and the clap circle shrinking onto it
  const pw23eRing = (v, x, y, n, t, glow) => {
    const c = v.ctx, next = pw23eClaps.find(cl => cl > t - 0.05), prev = next == null ? 4.5 : next - 1.5, k = next == null ? 1 : pw23eSeg(t, prev, next);
    c.fillStyle = 'rgba(28,26,54,0.55)'; v.circle(x, y, 13); c.fill();
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 3 + 0.08;
      c.strokeStyle = i < n ? (n >= 6 ? '#ff7a6a' : '#ffd25a') : 'rgba(255,255,255,0.25)'; c.lineWidth = 4;
      c.beginPath(); c.arc(x, y, 9.5, a, a + Math.PI / 3 - 0.16); c.stroke();
    }
    if (glow > 0) { c.strokeStyle = 'rgba(110,230,120,' + glow + ')'; c.lineWidth = 4; v.circle(x, y, 13); c.stroke(); }
    if (next != null && t < 4.55) { c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 1.6; v.circle(x, y, 12 + 14 * (1 - k)); c.stroke(); }
  };
  definePreview('Pie-Eating Contest', {
    blurb: 'Munch your pie and gulp on the clap! Eat too fast and you get the hiccups.',
    loop: pw23eLoop,
    still: 3.08,
    draw(v, t) {
      const c = v.ctx, win = t > 4.5;
      // sky, the Ferris wheel and a red barn behind the stage, bunting
      const g = c.createLinearGradient(0, 0, 0, 100); g.addColorStop(0, '#7cc8f2'); g.addColorStop(1, '#d6f1ff');
      c.fillStyle = g; c.fillRect(0, 0, v.W, 110);
      v.cloud(60, 22, 0.7); v.cloud(250, 16, 0.6);
      c.save(); c.translate(36, 58); c.strokeStyle = '#e9e2f5'; c.lineWidth = 2; v.circle(0, 0, 34); c.stroke();
      for (let i = 0; i < 8; i++) { const a = t * 0.3 + i * Math.PI / 4; v.line(0, 0, Math.cos(a) * 34, Math.sin(a) * 34, '#e9e2f5', 1.2); v.fillCircle(Math.cos(a) * 34, Math.sin(a) * 34 + 3, 3.5, ['#ff7a8a', '#ffd25a', '#6ec8ff', '#9ad86a'][i % 4]); }
      v.line(0, 0, -16, 52, '#d8d0e8', 2.5); v.line(0, 0, 16, 52, '#d8d0e8', 2.5); c.restore();
      c.fillStyle = '#c8433c'; c.beginPath(); c.moveTo(262, 110); c.lineTo(262, 66); c.lineTo(286, 48); c.lineTo(310, 66); c.lineTo(310, 110); c.fill();
      c.fillStyle = '#fff'; c.fillRect(278, 80, 16, 30); c.fillStyle = '#c8433c'; c.fillRect(280, 82, 12, 28); v.line(280, 82, 292, 110, '#fff', 1.5); v.line(292, 82, 280, 110, '#fff', 1.5);
      c.fillStyle = '#7fcf6a'; c.fillRect(0, 100, v.W, 12);
      // the stage back wall and the sign
      c.fillStyle = '#e8b878'; c.fillRect(70, 62, 180, 50); c.fillStyle = '#d29a5a'; for (let x = 70; x < 250; x += 15) c.fillRect(x, 62, 1.5, 50);
      for (let i = 0; i < 11; i++) { const x = 72 + i * 17; c.fillStyle = ['#ff7a8a', '#ffd25a', '#6ec8ff'][i % 3]; c.beginPath(); c.moveTo(x, 62); c.lineTo(x + 14, 62); c.lineTo(x + 7, 71); c.fill(); }
      // Pip and Bo seated behind the table
      for (let k = 0; k < 2; k++) {
        const x = pw23eX[k], hic = k === 1 && t > pw23eHic[0] && t < pw23eHic[1];
        const lastBite = pw23eBites[k].filter(b => b <= t).pop() || -9, chew = pw23eSeg(t, lastBite, lastBite + 0.12);
        const gulpAt = pw23eClaps.find(cl => t >= cl && t < cl + 0.35 && (k === 0 || cl === 1.5));
        const bounce = hic ? -Math.abs(Math.sin((t - pw23eHic[0]) * 9)) * 9 : 0;
        const nod = chew < 1 ? Math.sin(chew * Math.PI) * 2.5 : 0;
        const mood = win ? (k === 0 ? 'joy' : 'wow') : hic ? 'blink' : k === 1 && t > 1.6 ? 'grit' : gulpAt != null ? 'joy' : 'happy';
        const y = pw23eTable + 4 + bounce + nod;
        v.hero(k, x, y, { s: 2, face: k ? -1 : 1, mood, shadow: false, sq: gulpAt != null ? -0.12 : 0 });
        // puffed cheeks
        const n = pw23eCheeks(k, t), puff = n / 6;
        if (n > 0 && gulpAt == null) for (const sd of [-1, 1]) { c.fillStyle = k ? v.c.bo : v.c.pip; c.strokeStyle = k ? v.c.boDark : v.c.pipDark; c.lineWidth = 1.8; v.circle(x + sd * (17 + puff * 4) + (k ? -4 : 4), y - 21, 4 + puff * 6); c.fill(); c.stroke(); }
        // the paper bib
        c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(x - 11, y - 14); c.lineTo(x + 11, y - 14); c.lineTo(x + 8, y); c.lineTo(x - 8, y); c.closePath(); c.fill();
        v.fillCircle(x, y - 7, 2.6, '#c0283c');
        // the cheek ring
        const glow = gulpAt != null ? 1 - (t - gulpAt) / 0.35 : 0;
        if (!win) pw23eRing(v, x, 44 + bounce * 0.3, n, t, glow);
        if (hic) v.label('HIC!', x + 26, 64 + bounce, 13, '#ffd2a8');
        if (gulpAt != null) { const u = (t - gulpAt) / 0.35; c.save(); c.globalAlpha *= 1 - u * 0.6; v.label('GULP!', x, 70 - u * 10, 12, v.c.gold); c.restore(); }
      }
      // the sign (drawn over the clap circles so they never cross its words)
      c.fillStyle = '#fff4dc'; v.rr(98, 8, 124, 22, 6); c.fill(); c.strokeStyle = '#b5482e'; c.lineWidth = 2; c.stroke();
      v.text('PIE-EATING CONTEST', 160, 19.5, 10, '#b5482e');
      // the table with its checked cloth, the pies and the hiccup jars
      c.fillStyle = '#a0603a'; c.fillRect(56, pw23eTable, 208, 6);
      c.fillStyle = '#ffffff'; c.fillRect(56, pw23eTable + 6, 208, 26);
      c.fillStyle = 'rgba(214,58,70,0.45)';
      for (let x = 56; x < 264; x += 16) c.fillRect(x, pw23eTable + 6, 8, 26);
      for (let y = pw23eTable + 6; y < pw23eTable + 32; y += 16) c.fillRect(56, y, 208, 8);
      for (let k = 0; k < 2; k++) {
        pw23ePie(v, pw23eX[k], pw23eTable + 2, Math.max(0, pw23eLeft(k, t)), true);
        pw23eJarDraw(v, k ? 252 : 68, pw23eTable + 2, pw23eJar(k, t), t);
      }
      // the crowd from behind, clapping on the beat
      const clapNow = pw23eClaps.some(cl => t >= cl && t < cl + 0.15);
      for (let i = 0; i < 9; i++) {
        const x = 18 + i * 36 + (i % 2) * 6, hy = 168 - (i % 3) * 3, col = ['#7a5a9a', '#5a8ab0', '#b0705a', '#6a9a5a'][i % 4];
        c.fillStyle = col; v.rr(x - 13, hy - 2, 26, 30, 9); c.fill();
        v.fillCircle(x, hy - 8, 9, ['#6b4a2e', '#f2c27a', '#3a2a22', '#c88a52'][i % 4]);
        const up = clapNow || (win && i % 2 === 0) ? -14 : -4;
        v.fillCircle(x - (clapNow ? 4 : 9), hy + up, 3.5, '#f2c9a0'); v.fillCircle(x + (clapNow ? 4 : 9), hy + up, 3.5, '#f2c9a0');
      }
      if (clapNow && !win) v.label('clap!', 160, 150, 11, '#fff');
      if (win) {
        v.confetti(pw23eX[0], 60, pw23eSeg(t, 4.5, 6.2), 22); v.confetti(160, 40, pw23eSeg(t, 4.7, 6.2), 16);
        c.save(); c.globalAlpha *= Math.min(1, (t - 4.5) * 5); v.pill('Pip wins the round!', 160, 46, { size: 11, bg: 'rgba(28,26,54,0.82)' }); c.restore();
        v.star(pw23eX[0] - 30, 88, 6 * Math.min(1, (t - 4.5) * 4));
      }
    },
  });
  // ----- END 23-4 Pie-Eating Contest preview -----
  //
  //

}
