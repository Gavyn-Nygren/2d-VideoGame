/* Pip & Bo - Level previews for World 18 Pirate Cove (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw18. The whole file is skipped when the preview engine isn't loaded yet. */
'use strict';

if (typeof definePreview === 'function') {
  // pictures painted once: pw18Pic(key, w, h, paint, sharpness), and a whole backdrop of the game as one picture
  const pw18Pics = new Map();
  function pw18Pic(key, w, h, paint, k = 3) { let cv = pw18Pics.get(key); if (!cv) { cv = document.createElement('canvas'); cv.width = w * k; cv.height = h * k; const c = cv.getContext('2d'); c.scale(k, k); paint(c); pw18Pics.set(key, cv); } return cv; }
  function pw18Scene(name) { return pw18Pic('scene' + name, 320, 180, c => { const S = SCENES[name]; c.scale(1 / 3, 1 / 3); S.sky(c, 960, 540, Brush.rng(11)); S.layers.forEach((L, i) => { const w = Math.round(960 * (L.w || 1.5)); L.paint(c, w, 540, Brush.rng(101 + i * 37), (x, half, fn) => Brush.wrap(w, x, half, fn)); }); }); }

  // ----- BEGIN 18-1 Runaway Ship preview -----
  // Side view of the little ship: Pip at the wheel steers away from a rock, a leak spouts and Bo hammers it shut,
  // a big wave rolls in and Pip rings the bell as it hits ("Over the top!"), then at the buoy they swap jobs.
  const pw18rSeaY = 122, pw18rDeckY = 104;
  // the ship's lane (0 near .. 1 far) and the wave crest's x at time t
  const pw18rLane = t => (t < 0.35 ? 0 : t < 0.9 ? (t - 0.35) / 0.55 : t < 2.3 ? 1 : t < 2.8 ? 1 - (t - 2.3) / 0.5 : 0);
  const pw18rWaveX = t => 360 - (t - 2.9) * 190;
  const pw18rPitch = t => (t > 3.45 && t < 4.35 ? -0.13 * Math.sin((t - 3.45) / 0.9 * Math.PI * 2) * (1 - (t - 3.45) / 0.9) - 0.06 * Math.sin((t - 3.45) / 0.9 * Math.PI) : 0);
  function pw18rSea(v, t, y0, alpha) {
    const ctx = v.ctx;
    ctx.fillStyle = alpha ? 'rgba(46,160,200,0.92)' : '#3fb3d6'; ctx.beginPath(); ctx.moveTo(0, v.H);
    for (let x = 0; x <= v.W + 8; x += 8) ctx.lineTo(x, y0 + Math.sin(x / 18 + t * 3 + y0) * 2);
    ctx.lineTo(v.W, v.H); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.5;
    for (let k = 0; k < 6; k++) { const x = ((k * 61 - t * 40) % 360 + 360) % 360 - 20, y = y0 + 10 + (k % 3) * 9; ctx.beginPath(); ctx.arc(x, y, 5, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); }
  }
  function pw18rShip(v, t) {
    const ctx = v.ctx, x0 = 70, x1 = 252;
    // hull
    ctx.fillStyle = '#9a5a2c'; ctx.beginPath(); ctx.moveTo(x0 - 6, pw18rDeckY - 12); ctx.lineTo(x0 + 34, pw18rDeckY - 12); ctx.lineTo(x0 + 34, pw18rDeckY);
    ctx.lineTo(x1 - 34, pw18rDeckY); ctx.lineTo(x1 - 34, pw18rDeckY - 9); ctx.lineTo(x1 + 8, pw18rDeckY - 12); ctx.lineTo(x1 - 8, pw18rSeaY + 4);
    ctx.lineTo(x0 + 10, pw18rSeaY + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e4523e'; ctx.fillRect(x0 + 4, pw18rDeckY + 6, x1 - x0 - 8, 3); ctx.fillStyle = '#ffcf4a'; ctx.fillRect(x0 + 6, pw18rDeckY + 9, x1 - x0 - 12, 2);
    ctx.fillStyle = 'rgba(0,0,0,0.15)'; for (let y = pw18rDeckY + 14; y < pw18rSeaY; y += 5) ctx.fillRect(x0 + 10, y, x1 - x0 - 20, 1);
    for (const px of [120, 150, 180, 210]) { v.fillCircle(px, pw18rDeckY + 15, 2.6, '#ffcf4a'); v.fillCircle(px, pw18rDeckY + 15, 1.6, '#2a3a5a'); }
    ctx.fillStyle = '#c98a4e'; ctx.fillRect(x0 + 34, pw18rDeckY - 2, x1 - x0 - 68, 3);
    // mast, sail, flag
    ctx.fillStyle = '#7a4a22'; ctx.fillRect(158, 18, 5, pw18rDeckY - 18);
    ctx.fillStyle = '#8a5a2e'; v.rr(151, 22, 19, 7, 2); ctx.fill();
    const puff = Math.sin(t * 2) * 2;
    ctx.fillStyle = '#fff6e2'; ctx.beginPath(); ctx.moveTo(130, 36); ctx.lineTo(192, 36); ctx.quadraticCurveTo(198 + puff, 58, 190, 84); ctx.lineTo(132, 84); ctx.quadraticCurveTo(138 + puff, 58, 130, 36); ctx.fill();
    ctx.fillStyle = '#e4523e'; ctx.fillRect(146, 36, 7, 48); ctx.fillRect(170, 36, 7, 48);
    ctx.fillStyle = '#7a4a22'; ctx.fillRect(126, 33, 70, 3);
    ctx.fillStyle = '#ff5a4a'; ctx.beginPath(); ctx.moveTo(163, 18); ctx.lineTo(180 + Math.sin(t * 6) * 2, 21); ctx.lineTo(163, 25); ctx.fill();
    ctx.strokeStyle = '#d9b77a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(163, 26); ctx.lineTo(x1 + 6, pw18rDeckY - 12); ctx.stroke();
    // the wheel and the bell
    ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 2; v.circle(84, pw18rDeckY - 27, 8); ctx.stroke();
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4 + Math.sin(t * 2) * 0.4; v.line(84 - Math.cos(a) * 11, pw18rDeckY - 27 - Math.sin(a) * 11, 84 + Math.cos(a) * 11, pw18rDeckY - 27 + Math.sin(a) * 11, '#7a4a22', 1.6); }
    ctx.fillStyle = '#7a4a22'; ctx.fillRect(83, pw18rDeckY - 26, 2, 14);
    const ring = t > 3.35 && t < 3.9 ? Math.sin((t - 3.35) * 30) * 0.5 * (1 - (t - 3.35) / 0.55) : 0;
    ctx.fillStyle = '#7a4a22'; ctx.fillRect(101, pw18rDeckY - 36, 2, 24); ctx.fillRect(101, pw18rDeckY - 36, 10, 2);
    ctx.save(); ctx.translate(110, pw18rDeckY - 34); ctx.rotate(ring); ctx.fillStyle = v.c.gold;
    ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(3, 0); ctx.lineTo(6, 9); ctx.lineTo(-6, 9); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function pw18rRock(v, x, y) {
    const ctx = v.ctx;
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(x, y, 20, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7d8094'; ctx.beginPath(); ctx.moveTo(x - 16, y); ctx.lineTo(x - 8, y - 22); ctx.lineTo(x + 6, y - 26); ctx.lineTo(x + 16, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a2a6b8'; ctx.beginPath(); ctx.moveTo(x - 8, y - 22); ctx.lineTo(x + 6, y - 26); ctx.lineTo(x + 1, y - 12); ctx.closePath(); ctx.fill();
  }
  function pw18rBuoy(v, x, y, t) {
    const ctx = v.ctx, b = Math.sin(t * 4) * 1.5;
    ctx.fillStyle = '#ff5a4a'; v.rr(x - 6, y - 16 + b, 12, 16, 4); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(x - 6, y - 10 + b, 12, 4);
    ctx.fillStyle = '#5a4a3a'; ctx.fillRect(x - 1, y - 26 + b, 2, 10); v.fillCircle(x, y - 27 + b, 2.5, v.c.gold);
  }
  definePreview('Runaway Ship', {
    blurb: 'One steers the ship past rocks and waves, the other patches leaks on deck. Swap at every buoy!',
    loop: 6.2,
    still: 3.6,
    draw(v, t) {
      const ctx = v.ctx, lane = pw18rLane(t), shipDy = -lane * 10, wx = pw18rWaveX(t);
      v.sky(); v.sun(270, 32, 13); v.clouds(t);
      // islands on the far sea
      ctx.fillStyle = '#7fcf8a'; ctx.beginPath(); ctx.ellipse(40, 98, 34, 10, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#6cc07a'; ctx.beginPath(); ctx.ellipse(292, 98, 26, 8, 0, Math.PI, 0); ctx.fill();
      v.line(292, 92, 289, 76, '#8a5a2e', 2); ctx.fillStyle = '#3e9a4a'; ctx.beginPath(); ctx.ellipse(284, 75, 7, 2.5, 0.4, 0, Math.PI * 2); ctx.ellipse(295, 75, 7, 2.5, -0.4, 0, Math.PI * 2); ctx.fill();
      pw18rSea(v, t, 98, false);
      // the far rock (in the lane the ship leaves)
      const rx = 380 - t * 95;
      if (rx > -30 && rx < 350) pw18rRock(v, rx, 148);
      // the ship (bobbing, rocking over the wave)
      const bob = Math.sin(t * 2.4) * 1.2;
      ctx.save(); ctx.translate(160, pw18rSeaY + shipDy + bob); ctx.rotate(pw18rPitch(t)); ctx.translate(-160, -pw18rSeaY);
      pw18rShip(v, t);
      // the leak: a spout, then Bo hammers a plank over it
      const lx = 204;
      if (t > 1.5 && t < 2.85) for (let k = 0; k < 5; k++) { const p = v.phase(t, 0.5, k * 0.1); v.fillCircle(lx + (k - 2) * 2.5 * p * 3, pw18rDeckY - 2 - Math.sin(p * Math.PI) * 18, 2.2, '#7fd4f0'); }
      if (t > 2.85) { ctx.fillStyle = '#c98a4e'; ctx.fillRect(lx - 7, pw18rDeckY - 3, 14, 3); }
      // the heroes: Pip at the wheel, Bo on deck; at the buoy they hop past each other
      const sw = v.seg(t, 5.0, 5.6), swE = v.ease.inOut(sw);
      const boX = t < 1.6 ? 150 : t < 2.05 ? v.lerp(150, lx - 10, (t - 1.6) / 0.45) : lx - 10;
      const pipX = v.lerp(84, boX, swE), bX = v.lerp(boX, 84, swE);
      const hammer = t > 2.05 && t < 2.85;
      const pipMood = t > 3.5 && t < 4.4 ? 'joy' : t > 0.1 && t < 0.9 ? 'grit' : 'happy';
      v.hero(0, pipX, pw18rDeckY - 2 + v.hop(sw, 22), { s: 0.8, face: sw > 0 && sw < 1 ? 1 : 1, mood: sw > 0 && sw < 1 ? 'joy' : pipMood });
      v.hero(1, bX, pw18rDeckY - 2 + v.hop(sw, 14), { s: 0.8, face: sw > 0 && sw < 1 ? -1 : 1, mood: hammer ? 'grit' : t > 2.85 && t < 3.6 ? 'joy' : 'happy', sq: hammer ? Math.abs(Math.sin(t * 14)) * 0.15 : 0 });
      if (hammer) {
        const a = -0.9 + Math.abs(Math.sin(t * 14)) * 1.3;
        ctx.save(); ctx.translate(bX + 7, pw18rDeckY - 14); ctx.rotate(a);
        ctx.fillStyle = '#8a5a2e'; ctx.fillRect(0, -1, 12, 2.4); ctx.fillStyle = '#9aa0b0'; ctx.fillRect(10, -4, 5, 8); ctx.restore();
        ctx.strokeStyle = v.c.gold; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(bX, pw18rDeckY - 34, 5, -Math.PI / 2, -Math.PI / 2 + (t - 2.05) / 0.8 * Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
      // the big wave rolling in
      if (wx > -60 && wx < 380) {
        const g = ctx.createLinearGradient(0, 88, 0, 150); g.addColorStop(0, 'rgba(70,190,225,0.95)'); g.addColorStop(1, 'rgba(70,190,225,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(wx - 50, 150); ctx.quadraticCurveTo(wx - 14, 132, wx - 4, 104); ctx.quadraticCurveTo(wx + 8, 88, wx + 24, 98); ctx.quadraticCurveTo(wx + 36, 128, wx + 70, 150); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(wx - 8, 110); ctx.quadraticCurveTo(wx + 6, 86, wx + 24, 98); ctx.stroke();
        v.fillCircle(wx + 26, 100, 2.5, '#fff'); v.fillCircle(wx + 20, 93, 2, '#fff');
      }
      // the buoy that ends the stretch
      const bx = 400 - (t - 4.2) * 110;
      if (t > 4.2 && bx > -20) pw18rBuoy(v, bx, 140, t);
      pw18rSea(v, t, 156, true);
      // words
      if (t > 0.15 && t < 1.1) v.bubble('Rock! Steer up!', 96, 46, { size: 9 });
      if (t > 1.6 && t < 2.1) v.label('Leak!', 226, 70, 13, '#7fd4f0');
      if (t > 2.85 && t < 3.4) v.label('Patched!', 214, 66 - (t - 2.85) * 10, 13, v.c.gold);
      if (t > 3.35 && t < 3.8) v.label('Ding!', 120, 54, 13, v.c.gold);
      if (t > 3.6 && t < 4.6) v.label('Over the top!', 160, 18 + (t - 3.6) * 4, 16, '#fff');
      if (t > 4.9 && t < 6.0) v.pill('Swap jobs!', 160, 160, { size: 12 });
      // fade at the seam (the jobs reset)
      const f = Math.max(v.seg(t, 5.95, 6.2), 1 - v.seg(t, 0, 0.2));
      if (f > 0) { ctx.fillStyle = 'rgba(255,255,255,' + (f * 0.85) + ')'; ctx.fillRect(0, 0, v.W, v.H); }
    },
  });
  // ----- END 18-1 Runaway Ship preview -----
  //
  //
  //
  // ----- BEGIN 18-2 Grapple & Zip preview -----
  // Two friendly pirate ships. Pip aims from the crow's nest, charges and throws the grappling hook through the next ring
  // ("Clink!"). Bo zips down the rope grabbing a coin and lifting legs over a flag, then cranks the capstan while Pip
  // rides across in the bosun's chair. "All aboard!"
  const pw18gSEA = 146, pw18gA = { x: 86, y: 50 }, pw18gR = { x: 246, y: 80 };
  // the rope from the nest to the ring: a sagging curve, k 0..1
  const pw18gRope = (k, sag) => {
    const cx = (pw18gA.x + pw18gR.x) / 2, cy = (pw18gA.y + pw18gR.y) / 2 + sag, u = 1 - k;
    return { x: u * u * pw18gA.x + 2 * u * k * cx + k * k * pw18gR.x, y: u * u * pw18gA.y + 2 * u * k * cy + k * k * pw18gR.y };
  };
  const pw18gBob = (t, ph) => Math.sin(t * 2.2 + ph) * 1.5;
  function pw18gShip(v, x, w, hull, sail, t, ph, nestY, nameStr) {
    const ctx = v.ctx, y = pw18gSEA + pw18gBob(t, ph), mx = x + w * 0.5;
    // mast, sail, crow's nest, rope ladder
    v.line(mx, y - 18, mx, nestY - 18, '#6b4424', 3.5);
    ctx.fillStyle = '#fff6e4'; v.rr(mx - 22, nestY + 22, 44, 30, 3); ctx.fill();
    ctx.fillStyle = sail; for (let k = 0; k < 3; k++) ctx.fillRect(mx - 22 + k * 16, nestY + 22, 8, 30);
    v.fillCircle(mx, nestY + 37, 6, '#ffd65a'); v.fillCircle(mx - 2, nestY + 36, 0.9, '#5a3a10'); v.fillCircle(mx + 2, nestY + 36, 0.9, '#5a3a10');
    ctx.fillStyle = '#8a5a30'; v.rr(mx - 14, nestY, 28, 8, 2); ctx.fill();
    ctx.fillStyle = '#6b4424'; ctx.fillRect(mx - 14, nestY + 2, 28, 1.5);
    v.flag(mx, nestY - 18, sail);
    // hull
    ctx.fillStyle = hull; ctx.beginPath(); ctx.moveTo(x, y - 18); ctx.lineTo(x + w, y - 18); ctx.lineTo(x + w - 10, y + 6); ctx.lineTo(x + 10, y + 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe2a0'; ctx.fillRect(x + 3, y - 12, w - 6, 3);
    for (let k = 0; k < 4; k++) v.fillCircle(x + 18 + k * (w - 36) / 3, y - 3, 2.4, '#fff6e4');
    ctx.fillStyle = '#8a5a30'; ctx.fillRect(x - 2, y - 21, w + 4, 3);
    if (nameStr) v.pill(nameStr, x + w / 2, y + 16, { size: 7, bg: 'rgba(40,24,10,0.6)', col: '#ffe9b0' });
    return y - 21;
  }
  function pw18gPalm(v, x, y) {
    const ctx = v.ctx; ctx.fillStyle = '#3e9a4a';
    for (const a of [-2.6, -1.9, -1.2, -0.5]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(9, 0, 10, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  }
  function pw18gHook(v, x, y, rot) {
    const ctx = v.ctx; ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.strokeStyle = '#c8d4e6'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(4, 0); ctx.moveTo(4, 0); ctx.arc(4, -3.5, 3.5, Math.PI / 2, -Math.PI / 2, true); ctx.moveTo(4, 0); ctx.arc(4, 3.5, 3.5, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    ctx.restore();
  }
  definePreview('Grapple & Zip', {
    blurb: 'Throw the hook to the next ship, zip down the rope, crank your partner over!',
    loop: 6.4,
    still: 2.9,
    draw(v, t) {
      const ctx = v.ctx;
      // sky, sun, an island and the sea
      const g = ctx.createLinearGradient(0, 0, 0, pw18gSEA); g.addColorStop(0, '#62c6f2'); g.addColorStop(1, '#bdeaf8');
      ctx.fillStyle = g; ctx.fillRect(0, 0, v.W, pw18gSEA);
      v.fillCircle(286, 26, 14, '#fff3b0');
      v.clouds(t);
      ctx.fillStyle = '#5cc070'; ctx.beginPath(); ctx.ellipse(160, pw18gSEA, 56, 16, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#f3dca0'; ctx.fillRect(104, pw18gSEA - 2, 112, 3);
      v.line(150, pw18gSEA - 12, 146, pw18gSEA - 36, '#8a5a30', 2.5); pw18gPalm(v, 146, pw18gSEA - 36);
      v.water(0, pw18gSEA, v.W, v.H - pw18gSEA, t);
      // the ships
      const nestL = 52, nestR = 60;
      pw18gShip(v, 30, 104, '#e2604a', '#f07a62', t, 0, nestL, 'Sea Biscuit');
      const deckR = pw18gShip(v, 198, 106, '#3db3a8', '#5fd1c4', t, 1.4, nestR, 'Jolly Jelly');
      // the ring on the right mast
      const rg = pw18gR, caughtT = 1.9;
      ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 3; v.circle(rg.x, rg.y, 6); ctx.stroke();
      if (t < caughtT) { ctx.save(); ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 8); ctx.strokeStyle = '#fff6a0'; ctx.lineWidth = 2; v.circle(rg.x, rg.y, 10); ctx.stroke(); ctx.restore(); }
      v.line(rg.x + 6, rg.y, 251 + 0, rg.y, '#6b4424', 2);
      // a flag on the way (flown from a little rowboat) and a coin on the rope
      const flagX = 172, coinK = 0.42;
      // aim, charge, throw
      const thrown = t > 1.2, sag = t < 3.7 ? 14 : 14 + 8 * v.seg(t, 3.7, 4.0);
      if (t < 1.2) {
        // the aim dots and the power meter
        const a = -0.45 + 0.12 * Math.sin(t * 2), p = v.seg(t, 0.35, 1.2);
        for (let k = 1; k < 6; k++) { const d = k * 14; ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(pw18gA.x + Math.cos(a) * d, pw18gA.y - 8 + Math.sin(a) * d + k * k * 0.6, 1.7, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = 'rgba(28,26,54,0.75)'; v.rr(pw18gA.x - 34, pw18gA.y + 12, 60, 8, 4); ctx.fill();
        ctx.fillStyle = '#ffd24a'; v.rr(pw18gA.x - 33, pw18gA.y + 13, 58 * p, 6, 3); ctx.fill();
      }
      let hookX = rg.x, hookY = rg.y;
      if (thrown && t < caughtT) {
        const k = v.seg(t, 1.2, caughtT);
        hookX = v.lerp(pw18gA.x, rg.x, k); hookY = v.lerp(pw18gA.y - 8, rg.y, k) - 46 * Math.sin(Math.PI * k);
        // the line paying out behind the hook
        ctx.strokeStyle = '#c9a26a'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(pw18gA.x, pw18gA.y);
        for (let q = 0; q <= 12; q++) { const kk = k * q / 12; ctx.lineTo(v.lerp(pw18gA.x, rg.x, kk), v.lerp(pw18gA.y - 8, rg.y, kk) - 46 * Math.sin(Math.PI * kk) + 6 * q / 12); }
        ctx.stroke();
        pw18gHook(v, hookX, hookY, Math.atan2(-46 * Math.PI * Math.cos(Math.PI * k), rg.x - pw18gA.x));
      }
      if (t >= caughtT) {
        // the rope, taut, nest to ring
        ctx.strokeStyle = '#a77b44'; ctx.lineWidth = 2.2; ctx.beginPath();
        for (let q = 0; q <= 24; q++) { const p = pw18gRope(q / 24, sag); q ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
        ctx.stroke();
        pw18gHook(v, rg.x + 2, rg.y, 0);
      }
      if (t > caughtT && t < caughtT + 0.8) v.label('Clink!', rg.x - 6, rg.y - 18 - (t - caughtT) * 10, 13, '#ffffff');
      // the flag boat
      { const by = pw18gSEA + 2 + pw18gBob(t, 2.2); ctx.fillStyle = '#8a5a30'; v.rr(flagX - 12, by - 5, 24, 7, 3); ctx.fill();
        v.line(flagX, by - 5, flagX, 104, '#6b4424', 1.6); ctx.fillStyle = '#ff7a8a'; ctx.beginPath(); ctx.moveTo(flagX, 104); ctx.lineTo(flagX + 11, 108); ctx.lineTo(flagX, 112); ctx.fill(); }
      // the coin (until Bo grabs it)
      const zipK = t < 2.2 ? 0 : t < 3.6 ? v.ease.in(v.seg(t, 2.2, 3.6)) * 0.98 : 0.98;
      const zipping = t >= 2.2 && t < 3.7;
      const coinGot = zipK > coinK;
      if (t >= caughtT && !coinGot) { const p = pw18gRope(coinK, sag); v.star(p.x, p.y + 16, 4.5, '#ffd24a'); ctx.strokeStyle = '#c99a20'; ctx.lineWidth = 1; v.circle(p.x, p.y + 16, 5); ctx.stroke(); }
      if (coinGot && t < 3.7) { const p = pw18gRope(coinK, sag), k = v.seg(t, 2.85, 3.5); v.label('+1', p.x, p.y + 6 - k * 14, 11, '#ffe08a'); v.sparkle(p.x, p.y + 16, k); }
      // the capstan on the right deck
      const capX = 222, cr = t > 3.9 && t < 5.4 ? t * 6 : 0;
      ctx.fillStyle = '#8a5a30'; v.rr(capX - 5, deckR - 12, 10, 12, 2); ctx.fill();
      ctx.save(); ctx.translate(capX, deckR - 13); ctx.rotate(cr); v.line(-9, 0, 9, 0, '#6b4424', 2); ctx.restore();
      // Bo: in the left nest, then on the rope, then at the capstan
      if (t < 2.2) v.hero(1, pw18gA.x + 10, nestL, { s: 0.6, face: 1, mood: t > caughtT ? 'joy' : 'happy' });
      else if (zipping) {
        const p = pw18gRope(zipK, sag), legsUp = Math.abs(p.x - flagX) < 18;
        v.line(p.x, p.y, p.x, p.y + 8, '#6b4424', 1.6);
        v.hero(1, p.x, p.y + (legsUp ? 22 : 28), { s: 0.6, face: 1, sq: legsUp ? 0.25 : -0.08, mood: legsUp ? 'wow' : 'joy' });
        if (t < 2.9) v.label('Wheee!', p.x + 26, p.y + 2, 10, '#ffffff');
      } else v.hero(1, capX - 10, deckR, { s: 0.6, face: 1, sq: cr ? Math.sin(t * 12) * 0.08 : 0, mood: t > 5.4 ? 'joy' : 'grit' });
      // Pip: throws from the nest, rides the chair, hops aboard
      const chairK = t < 3.9 ? 0 : v.ease.inOut(v.seg(t, 3.9, 5.4)) * 0.97;
      if (t < 3.9) {
        const throwA = t > 1.2 && t < 1.5 ? 0.25 : 0;
        v.hero(0, pw18gA.x - 8, nestL, { s: 0.6, face: 1, rot: -throwA, mood: t < 1.2 ? 'grit' : t > caughtT ? 'joy' : 'wow' });
      } else if (t < 5.5) {
        const p = pw18gRope(chairK, sag);
        v.line(p.x - 4, p.y, p.x - 4, p.y + 18, '#6b4424', 1.3); v.line(p.x + 4, p.y, p.x + 4, p.y + 18, '#6b4424', 1.3);
        ctx.fillStyle = '#8a5a30'; v.rr(p.x - 7, p.y + 18, 14, 4, 2); ctx.fill();
        v.hero(0, p.x, p.y + 20, { s: 0.6, face: 1, mood: 'joy' });
      } else {
        const k = v.seg(t, 5.5, 5.9);
        v.hero(0, v.lerp(240, 262, k), deckR + v.hop(k, 10), { s: 0.6, face: -1, mood: 'joy' });
      }
      if (t > 4.0 && t < 5.3) v.label('Heave... ho!', capX - 6, 34, 11, '#ffffff');
      if (t > 5.5) { v.confetti(250, 70, (t - 5.5) / 0.9); v.bubble('All aboard!', 252, deckR - 30, { size: 9 }); }
      if (t < 1.2) v.bubble('Hold... let go!', pw18gA.x + 30, 22, { size: 8 });
    },
  });
  // ----- END 18-2 Grapple & Zip preview -----
  //
  //
  //
  // ----- BEGIN 18-3 Tide Pool Dig preview -----
  // Three moments: the chest comes up and King Pinch takes it; the gold boat shoots up the flooded shaft; a bucket in his face.
  function pw18King(v, x, y, s, o = {}) {
    const ctx = v.ctx, up = o.up || [0.4, 0.4], t = o.t || 0; ctx.save(); if (o.clip) { ctx.beginPath(); ctx.rect(-20, -20, 360, y + 20.5); ctx.clip(); } ctx.translate(x, y + (o.sink || 0) * 170 * s); ctx.scale(s, s); if (Math.abs(o.tilt || 0) > 0.3) { ctx.translate(0, -108); ctx.rotate(o.tilt); ctx.translate(0, 60); } else ctx.rotate(o.tilt || 0); ctx.lineCap = 'round';
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const w = o.walk || o.tilt ? Math.sin(t * 16 + i * 2 + d) * 8 : 0, a = d * (46 + i * 9), b = d * (76 + i * 17); for (const [lw, c] of [[15, '#5a1430'], [10, '#e2443c']]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(a, -36); ctx.quadraticCurveTo(b, -62 + i * 9, b + d * 6 + w, -5); ctx.stroke(); } }
    for (const d of [-1, 1]) { const u = up[d > 0 ? 1 : 0], ax = d * (104 + u * 6), ay = -50 - u * 92; for (const [lw, c] of [[24, '#5a1430'], [17, '#d23a40']]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(d * 58, -64); ctx.quadraticCurveTo(d * 98, -60 + ay * 0.2, ax, ay); ctx.stroke(); } pw18Claw(ctx, ax, ay, d * 0.35, d, 0.3 + 0.25 * Math.sin(t * 7 + d), 0.86); }
    ctx.drawImage(pw18Pic('king', 180, 176, c => { c.translate(90, 160); TideArt.king(c); }, 2), -90, -160, 180, 176);
    for (const d of [-1, 1]) { const ex = d * 25, ey = -140; v.line(d * 21, -98, ex, ey, '#5a1430', 11); v.line(d * 21, -98, ex, ey, '#ff7a5a', 6); v.fillCircle(ex, ey, 15.5, '#5a1430'); v.fillCircle(ex, ey, 13, o.daze ? '#ff8a6a' : '#fffaf0'); if (o.daze) { ctx.strokeStyle = '#5a1430'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ex - 7, ey - 6); ctx.lineTo(ex + 6, ey); ctx.lineTo(ex - 7, ey + 6); ctx.stroke(); } else { v.fillCircle(ex + (o.look || 0) * 4, ey + 1, 6, '#241320'); v.fillCircle(ex + 2, ey - 2, 2, '#ffffff'); } }
    ctx.fillStyle = '#4a0f28'; ctx.beginPath(); ctx.ellipse(0, -56, 22, o.roar ? 15 : 7, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#fff6e0'; for (const u of [-13, -4, 5]) ctx.fillRect(u, -64, 7, 6); ctx.restore();
  }
  function pw18Claw(ctx, x, y, a, d, open, k) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(d * k, k); ctx.drawImage(pw18Pic('claw0', 100, 120, c => { c.translate(44, 104); TideArt.claw(0)(c); }, 2), -44, -104, 100, 120); ctx.translate(-2, -20); ctx.rotate(-open * 0.7); ctx.translate(2, 20); ctx.drawImage(pw18Pic('claw1', 60, 100, c => { c.translate(46, 90); TideArt.claw(1)(c); }, 2), -46, -90, 60, 100); ctx.restore(); }
  function pw18Water(v, x, y, w, h, t) { const ctx = v.ctx, g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(70,196,224,0.85)'); g.addColorStop(1, 'rgba(24,104,170,0.92)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y + h); for (let q = 0; q <= w; q += 6) ctx.lineTo(x + q, y + Math.sin(q * 0.16 + t * 5) * 1.2); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h); ctx.fill(); ctx.strokeStyle = '#effcff'; ctx.lineWidth = 1.6; ctx.beginPath(); for (let q = 0; q <= w; q += 6) ctx.lineTo(x + q, y + Math.sin(q * 0.16 + t * 5) * 1.2); ctx.stroke(); }
  const pw18Tool = (v, id, x, y, d, a, full) => { const ctx = v.ctx; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(d, 1); ctx.drawImage(id ? pw18Pic('bucket' + (full ? 1 : 0), 30, 34, c => { c.translate(15, 14); TideArt.bucket(full ? 1 : 0)(c); }) : pw18Pic('shovel', 26, 52, c => { c.translate(13, 25); TideArt.shovel(c); }), id ? -11 : -10, id ? -10 : -19, id ? 22 : 20, id ? 25 : 40); ctx.restore(); };
  const pw18Drops = (v, x, y, u, n, k = 1) => { for (let i = 0; i < n; i++) { const a = -1.57 + (i / (n - 1) - 0.5) * 2.4; v.fillCircle(x + Math.cos(a) * 60 * u * k, y + Math.sin(a) * 60 * u * k + 110 * u * u, 2.2 * (1 - u * 0.5), i & 1 ? '#bff0ff' : '#effcff'); } };
  definePreview('Tide Pool Dig', {
    blurb: 'Pip digs, Bo bails! Chase the giant crab that stole the treasure through pools, a wreck and a flooded cave.',
    loop: 8.4, still: 1.95,
    draw(v, t) {
      const ctx = v.ctx, S = 1.05;
      if (t < 2.8) {
        // the beach
        const gy = 132, x0 = 96, w = 46, dig = Math.min(1, t / 0.9), rise = v.ease.out(v.seg(t, 0.95, 1.35)), king = v.ease.out(v.seg(t, 1.35, 1.65)) - v.ease.in(v.seg(t, 2.4, 2.75)); ctx.drawImage(pw18Scene('w18shore'), -4, -14, 330, 186);
        ctx.drawImage(pw18Pic('beach', 320, 54, c => { c.save(); c.translate(0, 0); const g = c.createLinearGradient(0, 0, 0, 54); g.addColorStop(0, '#b98a5c'); g.addColorStop(1, '#7a4f3a'); c.fillStyle = g; c.fillRect(0, 0, 320, 54); for (let i = 0; i < 16; i++) Brush.rock(c, 10 + (i * 47) % 320, 30 + (i * 17) % 26, 9 + i % 5, '#a87a54', i); c.fillStyle = '#e8b870'; c.fillRect(0, 0, 320, 8); c.fillStyle = '#ffe9ad'; c.fillRect(0, 0, 320, 3.4); for (let i = 0; i < 40; i++) { c.fillStyle = '#e8b870'; circleOn(c, i * 8.4, 8, 3 + i % 3); c.fill(); } c.restore(); }), 0, gy, 320, 54);
        ctx.fillStyle = '#5a3a30'; ctx.fillRect(x0, gy, w, 40 * dig); if (t > 0.5) pw18Water(v, x0, gy + 40 - 26 * v.seg(t, 0.5, 1.4), w, 26 * v.seg(t, 0.5, 1.4), t); ctx.fillStyle = '#f1cb85'; ctx.fillRect(x0, gy + 40 * dig, w, 50); ctx.fillStyle = '#fff0c0'; ctx.fillRect(x0, gy + 40 * dig, w, 3); if (t < 0.4) { v.line(x0 + 12, gy + 6 + 40 * dig, x0 + w - 12, gy + 18 + 40 * dig, '#e8383f', 5); v.line(x0 + w - 12, gy + 6 + 40 * dig, x0 + 12, gy + 18 + 40 * dig, '#e8383f', 5); }
        if (king > 0) pw18King(v, 226, gy + 1, 0.62, { sink: 1 - king, up: [1, 0.5 + 0.3 * Math.sin(t * 9)], t, roar: 1, look: -1, clip: 1 });
        if (t > 0.95 && !(t > 2.7)) { const u = v.ease.inOut(v.seg(t, 1.5, 1.8)), cx = v.lerp(x0 + w / 2, 226 - 48, u), cy = v.lerp(gy + 30 - rise * 52, gy - 66, u) + (1 - king) * (t > 2.3 ? 100 : 0); ctx.save(); ctx.translate(cx, cy); ctx.drawImage(pw18Pic('chest', 90, 90, c => { c.translate(45, 80); PSEA.chest(c, 0, 0, 62, 0); }), -27, -48, 54, 54); ctx.restore(); }
        const px = t < 0.95 ? x0 + w / 2 : v.lerp(x0 + w / 2, 72, v.ease.out(v.seg(t, 0.95, 1.2))), py = t < 0.95 ? gy + 40 * dig : gy - v.hop(v.seg(t, 0.95, 1.25), 26), bx = 40; const thr = t > 0.62 && t < 0.95;
        v.shadow(bx, gy, 11); v.hero(1, bx, gy, { s: S, face: t < 0.95 ? (thr ? -1 : 1) : 1, mood: king > 0.2 ? 'wow' : 'happy' }); v.hero(0, px, py, { s: S, face: 1, mood: king > 0.2 ? 'wow' : 'happy' }); pw18Tool(v, 1, bx + (thr ? -14 : 14), gy - 12, 1, 0, t > 0.4 && t < 0.65); pw18Tool(v, 0, px + 13, py - 11, 1, t < 0.95 ? 0.6 + Math.sin(t * 22) * 0.7 : 0.4);
        if (t < 0.95) for (let i = 0; i < 6; i++) { const u = (t * 2.4 + i * 0.17) % 1; ctx.fillStyle = i & 1 ? '#f6d592' : '#d9a868'; ctx.fillRect(x0 + w / 2 + (i - 2.5) * 11 * u * 2, py - 4 - 60 * u + 80 * u * u, 4, 4); } if (thr) { const u = (t - 0.62) / 0.33; v.fillCircle(bx - 20 - u * 40, gy - 24 - 30 * u + 50 * u * u, 7, '#8fe0f4'); pw18Drops(v, bx - 20 - u * 40, gy - 24, u, 6, 0.4); }
        if (t > 1.7 && t < 2.6) v.label('Mine! Ha ha!', 226, 24, 15, v.c.gold);
      } else if (t < 5.6) {
        // up the shaft
        const u = t - 2.8, by = 128 - Math.sin(u * 2.3) * 3, sc = (u * 62) % 1000, x0 = 104, w = 112; ctx.drawImage(pw18Scene('w18grotto'), -4, -30, 330, 186); const wall = pw18Pic('rock', 104, 240, c => { c.fillStyle = '#7a5540'; c.fillRect(0, 0, 104, 240); for (let i = 0; i < 30; i++) Brush.rock(c, 6 + (i * 37) % 98, 14 + (i * 53) % 236, 12 + i % 6 * 2, '#8d6448', i); const g = c.createLinearGradient(0, 0, 104, 0); g.addColorStop(0, 'rgba(24,10,26,0.72)'); g.addColorStop(1, 'rgba(24,10,26,0.1)'); c.fillStyle = g; c.fillRect(0, 0, 104, 240); });
        for (const s of [1, -1]) { ctx.save(); ctx.translate(s > 0 ? 0 : v.W, 0); ctx.scale(s, 1); for (let k = -1; k < 2; k++) ctx.drawImage(wall, 0, k * 240 + sc % 240, 104, 240); for (let k = 0; k < 3; k++) { const y = (sc + k * 90 + (s > 0 ? 0 : 45)) % 270 - 40; ctx.drawImage(pw18Pic('wc' + k % 2, 40, 40, c => { c.translate(8, 20); c.rotate(1.57); PSEA.crystal(c, 0, 0, 17, ['#5fe0e8', '#b77dff'][k % 2], k); }), 96, y, 40, 40); } ctx.restore(); }
        // two sand ceilings come down to them; Pip digs through
        for (const [a, b] of [[0.35, 1.0], [1.55, 2.2]]) { const y = Math.min(76, 76 - (a - u) * 92), broke = u > b; if (u > a - 0.9 && !broke) { ctx.fillStyle = '#f1cb85'; ctx.fillRect(x0, y - 34, w, 34); ctx.fillStyle = 'rgba(120,66,40,0.35)'; ctx.fillRect(x0, y - 5, w, 5); ctx.strokeStyle = 'rgba(196,136,76,0.6)'; ctx.lineWidth = 1.4; for (const q of [-24, -13]) { ctx.beginPath(); for (let x = 0; x <= w; x += 8) ctx.lineTo(x0 + x, y + q + Math.sin(x * 0.2) * 1.6); ctx.stroke(); } const n = Math.floor(v.seg(u, a, b) * 5); ctx.drawImage(pw18Scene('w18grotto'), 100, 40, 60, 60, x0 + 30, y - 34, n * 11, 34); } if (u > a && u < b + 0.35) for (let i = 0; i < 9; i++) { const q = (u * 2.6 + i * 0.11) % 1; ctx.fillStyle = i & 1 ? '#f6d592' : '#d9a868'; ctx.fillRect(150 + (i - 4) * 9 * (0.4 + q), y - 6 + 66 * q * q, 4.6, 4.6); } if (u > b && u < b + 0.5) v.label('Through!', 160, 56, 16, v.c.gold); }
        pw18Water(v, x0, by + 5, w, 60, t); const cl = u > 1.0 && u < 1.7 ? Math.sin(v.seg(u, 1.0, 1.7) * 3.14) : 0; if (cl) pw18Claw(ctx, 190, by + 40 - cl * 44, 0, 1, 0.2, 0.62);
        const px = 138 + Math.sin(u * 5) * 5, bx = cl ? 158 : 182; ctx.drawImage(pw18Pic('boat', 200, 90, c => { c.translate(24, 44); TideArt.boat(c); }), 160 - 71, by - 31, 142, 64); v.hero(0, px, by, { s: S * 0.95, face: 1, mood: 'fierce' }); v.hero(1, bx, by, { s: S * 0.95, face: 1, mood: cl ? 'wow' : 'happy' }); pw18Tool(v, 0, px + 10, by - 24, 1, 3.14 + Math.sin(u * 22) * 0.5); const q = (u * 1.7) % 1; pw18Tool(v, 1, bx + 13, by - 13 - Math.sin(q * 3.14) * 7, 1, q * 1.4, q < 0.4); if (q > 0.35) pw18Drops(v, bx + 24, by - 16, (q - 0.35) / 0.65, 7, 0.55); pw18Water(v, x0, by + 10, w, 60, t + 1);
      } else {
        // the last fight
        const u = t - 5.6, gy = 146, hit = 0.75, fall = 1.75, kx = 206; ctx.drawImage(pw18Scene('w18sunset'), -4, -8, 330, 186); ctx.fillStyle = '#e8b870'; ctx.fillRect(0, gy, 320, 60); ctx.fillStyle = '#ffe9ad'; ctx.fillRect(0, gy, 320, 4); ctx.fillStyle = 'rgba(110,50,60,0.3)'; ctx.fillRect(0, gy + 14, 320, 60);
        const daze = u > hit, over = v.ease.out(v.seg(u, fall, fall + 0.3)); pw18King(v, kx, gy + 1, 0.66, { up: daze ? [0.5 + 0.2 * Math.sin(u * 14), 0.5 + 0.2 * Math.cos(u * 14)] : [Math.min(1, u * 2), 0.2], t: u, daze: daze && !over, roar: !daze, look: -1, tilt: over ? over * 3.14 : daze ? v.seg(u, 1.0, fall) * -0.16 : 0, clip: 0 });
        const px = v.lerp(60, 140, v.ease.inOut(v.seg(u, 0.7, 1.05))) - over * 20, bx = 84; v.shadow(px, gy, 11); v.shadow(bx, gy, 11); v.hero(1, bx, gy - (over ? v.hop(v.phase(u, 0.5), 12) : 0), { s: S, face: 1, mood: over ? 'joy' : 'fierce' }); v.hero(0, px, gy - (over ? v.hop(v.phase(u + 0.2, 0.5), 12) : 0), { s: S, face: 1, mood: over ? 'joy' : 'fierce' }); pw18Tool(v, 1, bx + 15, gy - 13, 1, u > 0.35 && u < 0.6 ? 1.3 : 0, u < 0.38); pw18Tool(v, 0, px + 14, gy - 10, 1, u > 1 && u < fall ? 0.7 + Math.sin(u * 26) * 0.8 : 0.4);
        if (u > 0.38 && u < hit) { const q = (u - 0.38) / (hit - 0.38); v.fillCircle(v.lerp(100, kx - 20, q), v.lerp(gy - 22, gy - 74, q) - Math.sin(q * 3.14) * 22, 9, '#7fd8f0'); v.fillCircle(v.lerp(100, kx - 20, q) + 3, v.lerp(gy - 22, gy - 74, q) - Math.sin(q * 3.14) * 22 - 3, 4, '#effcff'); } if (u > hit && u < hit + 0.5) pw18Drops(v, kx - 8, gy - 78, (u - hit) / 0.5, 13, 1.1);
        if (u > 1 && u < fall) for (let i = 0; i < 6; i++) { const q = (u * 2.6 + i * 0.17) % 1; ctx.fillStyle = i & 1 ? '#f6d592' : '#c98a4e'; ctx.fillRect(px + 20 + (i - 2) * 9 * q, gy - 4 - 44 * q + 50 * q * q, 4, 4); } if (over) { v.label('King overboard!', 160, 30, 17, v.c.gold); for (let i = 0; i < 10; i++) { const q = v.seg(u, fall, fall + 0.9); v.fillCircle(kx - 40 + (i - 5) * 26 * q, gy - 30 - 90 * q + 130 * q * q + (i % 3) * 5, 3.4, i & 1 ? '#ffc53d' : '#fff0a0'); } }
      }
    },
  });
  // ----- END 18-3 Tide Pool Dig preview -----
  //
  //
  //
  // ----- BEGIN 18-4 Plank Duel preview -----
  // Two rounds in one: the Shark Plank by day (the swords meet, Bo gets one low, a shark bites off the end under Pip's
  // hop), then the Last Mast in the storm, where Bo's golden sword sends Pip into the sea and home on a shark's back.
  const pw18pPic = (key, w, h, ox, oy, paint, k = 1.5) => (ctx, x, y, s, rot = 0, fx = 1) => { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(s * fx, s); ctx.drawImage(pw18Pic('duel' + key, w, h, c => { c.translate(ox, oy); paint(c); }, k), -ox, -oy, w, h); ctx.restore(); };
  const pw18pSea = (v, y, t, col, a) => { const ctx = v.ctx, f = x => y + Math.sin(x * 0.03 + t * 1.6) * 2.4 + Math.sin(x * 0.07 - t * 2) * 1.2, g = ctx.createLinearGradient(0, y - 3, 0, 180); g.addColorStop(0, col[0]); g.addColorStop(0.3, col[1]); g.addColorStop(1, col[2]); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 180); for (let x = 0; x <= 320; x += 6) ctx.lineTo(x, f(x)); ctx.lineTo(320, 180); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.1; ctx.beginPath(); for (let x = 0; x <= 320; x += 6) ctx.lineTo(x, f(x)); ctx.stroke(); ctx.globalAlpha = 1; };
  // a duellist with a sword; ang is the blade's angle with the hero facing right
  const pw18pMan = (v, id, x, y, face, o = {}) => { const ctx = v.ctx, blade = () => { ctx.save(); ctx.translate(x + face * (o.hx === undefined ? 12 : o.hx) * 0.86, y + (o.hy === undefined ? -14 : o.hy) * 0.86); ctx.scale(face * 0.92, 0.92); ctx.rotate(o.ang === undefined ? -0.95 : o.ang); ctx.drawImage(pw18Pic('duelsw' + id + (o.gold ? 'g' : ''), 50, 16, c => { c.translate(8, 8); PDART.sword(c, id ? '#4a8cff' : '#ff7a3a', o.gold); }, 5), -8, -8, 50, 16); ctx.restore(); }, back = Math.cos(o.ang || 0) < 0 && !o.none; if (back) blade(); v.hero(id, x, y, { s: 0.86, face, mood: o.mood, pose: o.pose, rot: o.rot || 0, air: o.air, vx: o.vx || 0, walk: o.walk || 0, shadow: false }); if (!back && !o.none) blade(); };
  definePreview('Plank Duel', {
    blurb: 'A sword fight all over a sinking treasure ship! Swing high or low, block, hop, and bonk the other one into the sea.',
    loop: 8, still: 1.95,
    draw(v, t) {
      const ctx = v.ctx, E = v.ease.inOut, two = t >= 4.3, L = PDUEL_LOOKS[two ? 'storm' : 'noon'], rival = s => pw18pPic('riv' + s, 640, 600, 320, 540, c => PSEA.ship(c, 0, 0, 560, { wood: s ? '#4a5a78' : '#8a4f32', sail: s ? '#7fb0ff' : '#ff9a5c', trim: '#ffcf5a', flag: s ? '#2f6fe0' : '#e8532b' }), 0.95), swing = (t0, lo) => { const u = t - t0; return u < 0 || u > 0.62 ? null : u < 0.34 ? (lo ? { ang: -3.2, hx: -9, hy: -8, mood: 'fierce' } : { ang: -2.4, hx: -4, hy: -26, mood: 'fierce' }) : lo ? { ang: 0.05, hx: 15, hy: -8, mood: 'fierce' } : { ang: 0.2, hx: 15, hy: -14, mood: 'fierce' }; };
      ctx.drawImage(pw18Scene(L.scene), 0, 0, 320, 180); rival(0)(ctx, 34 + Math.sin(t) * 1.5, 150, 0.34, Math.sin(t * 0.8) * 0.02, 1); rival(1)(ctx, 288 - Math.sin(t) * 1.5, 150, 0.34, Math.sin(t * 0.8 + 1) * 0.02, -1);
      if (!two) {
        const bit = t > 2.7, X1 = bit ? 236 : 256, a = 0.03 * Math.sin(t * 1.6), Y = 118 + Math.sin(t * 1.7) * 1.2, at = x => Y + (x - 160) * Math.tan(a), hit = v.seg(t, 1.94, 2.35), hop = v.seg(t, 2.62, 3.4), bx0 = 196 + 34 * E(hit), bx = v.lerp(bx0, 206, hop), lock = t > 0.95 && t < 1.35, px = 150 + 8 * E(v.seg(t, 0.2, 0.7)) + 26 * E(v.seg(t, 2.7, 3.2)) * 0;
        ctx.save(); ctx.translate(160, Y); ctx.rotate(a); pw18pPic('boat', 520, 190, 260, 20, PDART.boat)(ctx, 0, 11, 0.42); for (let x = 64; x < X1; x += 9.6) pw18pPic('pl' + (Math.round(x / 9.6) & 3), 26, 26, 2, 4, c => PDART.plank(c, 22.4, Math.round(x / 9.6) & 3))(ctx, x - 160, 0, 0.42); ctx.restore();
        let b = swing(0.62, false) || {}, p = swing(0.62, false) || swing(1.6, true) || {}; if (lock) { p = { ang: -0.85 + Math.sin(t * 50) * 0.06, mood: 'fierce', hx: 14 }; b = p; } if (hit > 0 && t < 2.5) b = { ang: -2.9, hx: -12, hy: -11, mood: 'dizzy', rot: 0 }; if (hop > 0 && hop < 1) b = { ang: -1.1, hy: -22, mood: 'wow', air: true }; if (t > 3.4) { b.mood = 'happy'; } if (t > 2.5 && t < 3.3) p.mood = 'wow';
        const by = at(bx) - Math.sin(hit * 3.14) * 9 - Math.sin(hop * 3.14) * 40; pw18pMan(v, 0, px, at(px), 1, p); pw18pMan(v, 1, lock ? 184 : v.lerp(212, t < 1.94 ? 192 : bx, E(v.seg(t, 0.2, 0.7))), by, -1, b);
        if (lock) { v.glow && v.glow(171, 100, 16, 'rgba(255,240,180,0.9)'); v.star(171, 100, 5 + Math.random() * 3, '#fffbe0'); v.label('Clang!', 171, 72, 14, '#fff3b0'); } if (t > 1.94 && t < 2.5) v.label('Bonk!', bx0, 72, 15, '#ffffff');
        const bite = v.seg(t, 2.4, 3.3), up = Math.sin(bite * 3.14159); if (up > 0) { pw18pPic('shark' + (t < 2.75 ? 1 : 0), 270, 260, 135, 155, c => PDART.shark(c, t < 2.75))(ctx, 254, 196 - up * 66, 0.42, 0.1, -1); if (t > 2.7) for (let i = 0; i < 8; i++) { const u = v.seg(t, 2.7, 3.3); if (u < 1) { ctx.fillStyle = i & 1 ? '#d9a066' : '#8a5230'; ctx.save(); ctx.translate(248 + Math.cos(i * 2.2) * 46 * u, 116 - Math.abs(Math.sin(i * 1.7)) * 50 * u + 70 * u * u); ctx.rotate(u * 9 + i); ctx.fillRect(-3, -1.4, 6, 2.8); ctx.restore(); } } } else { const fx = 80 + ((t * 40) % 260); pw18pPic('fin', 80, 74, 40, 60, PDART.fin)(ctx, t < 2.4 ? 300 - t * 20 : fx, 156, 0.36, 0, -1); }
        if (t > 2.7 && t < 3.4) v.label('Chomp!', 262, 66, 15, '#ffd22e'); pw18pSea(v, 150, t, L.sea, 0.8);
      } else {
        const u = t - 4.3, a = 0.12 * Math.sin(u * 2 + 0.6), at = x => 112 + (x - 160) * Math.tan(a), hit = u - 1.62, down = hit > 0.75; ctx.save(); ctx.translate(160, 112); ctx.rotate(a); pw18pPic('mastT', 70, 260, 35, 250, c => { c.translate(0, -240); PDART.mast(c, 250, 42, 7); }, 1.4)(ctx, 0, 0, 0.42); pw18pPic('torn', 560, 260, 280, 10, c => PDART.sail(c, 440, 500, 190, '#efd9b4', { seed: 9, torn: 1 }))(ctx, 0, 11, 0.42); pw18pPic('spar', 640, 40, 320, 6, c => PDART.yard(c, 600), 1.4)(ctx, 0, 5, 0.42); ctx.restore();
        ctx.fillStyle = '#2f2a4c'; ctx.beginPath(); const fx = 160 + 34 * a * -8, fy = 14; ctx.moveTo(fx, fy); for (let i = 0; i <= 6; i++) ctx.lineTo(fx + i * 7, fy + Math.sin(t * 7 - i * 0.7) * 2); for (let i = 6; i >= 0; i--) ctx.lineTo(fx + i * 7, fy + 24 + Math.sin(t * 7 - i * 0.7) * 2); ctx.fill(); v.fillCircle(fx + 20, fy + 11 + Math.sin(t * 7 - 2) * 2, 5, '#fff6e2');
        const zap = v.seg(u, 0.55, 0.8); if (zap > 0 && zap < 1) { ctx.fillStyle = `rgba(230,242,255,${0.5 * (1 - zap)})`; ctx.fillRect(0, 0, 320, 180); ctx.strokeStyle = '#f2f8ff'; ctx.lineWidth = 3 * (1 - zap) + 0.6; ctx.beginPath(); ctx.moveTo(96, 0); for (const [x, y] of [[88, 24], [102, 44], [84, 66], [98, 86], [92, at(92)]]) ctx.lineTo(x, y); ctx.stroke(); }
        const charge = u > 0.9 && u < 1.42, dash = v.seg(u, 1.42, 1.62), bx = v.lerp(216, 172, dash), px = hit > 0 ? 142 - hit * 150 : v.lerp(120, 142, v.seg(u, 0.3, 0.9)), py = hit > 0 ? at(142) - hit * 150 + hit * hit * 250 : at(px);
        pw18pMan(v, 1, bx, at(bx), -1, hit > 0.2 ? { ang: -1.57, hx: 9, hy: -30, mood: 'joy', gold: true } : { ang: charge ? -2.6 : dash > 0 ? 0 : -0.95, hx: charge ? -6 : 14, hy: charge ? -26 : -14, mood: 'fierce', gold: true }); if (charge) v.glow && v.glow(bx + 8, at(bx) - 28, 18, 'rgba(255,220,110,0.8)'); if (!down) pw18pMan(v, 0, px, py, 1, hit > 0 ? { none: true, mood: 'scared', rot: -hit * 7, air: true } : { mood: charge ? 'scared' : null });
        if (hit > 0 && hit < 0.7) v.label('THWACK!', 132, 58, 18, '#ffd22e'); pw18pSea(v, 146, t, L.sea, 0.78); if (hit > 0.7 && hit < 1.2) for (let i = 0; i < 9; i++) { const k = (hit - 0.7) / 0.5; v.fillCircle(30 + Math.cos(-1.57 + (i - 4) * 0.25) * 40 * k, 148 + Math.sin(-1.57 + (i - 4) * 0.25) * 50 * k + 60 * k * k, 2.6 * (1 - k * 0.6), '#e8f6ff'); }
        if (hit > 1.05) { const k = hit - 1.05, x = 26 + k * 74, y = 152 - Math.min(1, k * 5) * 6 + Math.sin(t * 6) * 1.6; pw18pPic('fin', 80, 74, 40, 60, PDART.fin)(ctx, x + 20, y + 4, 0.34, 0, 1); ctx.fillStyle = '#4f7698'; ctx.beginPath(); ctx.ellipse(x + 4, y + 4, 34, 9, 0, 0, 6.3); ctx.fill(); v.hero(0, x - 4, y + 1, { s: 0.8, face: 1, mood: 'wow', pose: 'sit', shadow: false }); pw18pSea(v, 157, t, L.sea, 0.8); }
        ctx.strokeStyle = 'rgba(214,232,255,0.45)'; ctx.lineWidth = 0.8; ctx.beginPath(); for (let i = 0; i < 40; i++) { const x = (i * 97 - t * 60 + 9000) % 330, y = (i * 53 + t * 420) % 200 - 10; ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 12); } ctx.stroke();
      }
      const cut = Math.max(1 - Math.abs(t - 4.3) / 0.22, 1 - t / 0.2, (t - 7.8) / 0.2); if (cut > 0) { ctx.fillStyle = `rgba(20,24,48,${Math.min(1, cut).toFixed(3)})`; ctx.fillRect(0, 0, 320, 180); }
    },
  });
  // ----- END 18-4 Plank Duel preview -----
  //
  //
  //
}
