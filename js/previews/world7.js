/* Pip & Bo - Level previews for World 7 (see js/previews/preview-core.js for how to write one). */
'use strict';

/* the game's castle props (js/levels/world7/cannon-crew.js), drawn at preview size */
// a keg of powder centred on (x, y)
function pw7Keg(v, x, y, s = 1) {
  const ctx = v.ctx;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#9a6232'; ctx.strokeStyle = v.c.ink; ctx.lineWidth = 1.5; v.rr(-8, -9, 16, 18, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(-5, -7, 3, 14);
  ctx.fillStyle = '#2a2f4f'; ctx.fillRect(-8, -5, 16, 3); ctx.fillRect(-8, 2, 16, 3);
  v.fillCircle(0, -10, 2.4, v.c.gold);
  ctx.restore();
}
// an iron cannonball centred on (x, y)
function pw7Ball(v, x, y, r = 8) {
  const ctx = v.ctx;
  ctx.fillStyle = '#3c4260'; ctx.strokeStyle = v.c.ink; ctx.lineWidth = 1.5; v.circle(x, y, r); ctx.fill(); ctx.stroke();
  v.fillCircle(x - r * 0.35, y - r * 0.35, r * 0.3, 'rgba(255,255,255,0.32)');
}
// a wooden castle cube (top left at x, y)
function pw7Cube(v, x, y, sz) {
  const ctx = v.ctx;
  ctx.fillStyle = '#d9a066'; ctx.fillRect(x, y, sz, sz);
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(x, y, sz, 3);
  ctx.fillStyle = 'rgba(28,26,54,0.22)'; ctx.fillRect(x, y + sz - 3, sz, 3);
  ctx.strokeStyle = 'rgba(28,26,54,0.2)'; ctx.lineWidth = 1; ctx.beginPath();
  for (let q = 1; q < 3; q++) { ctx.moveTo(x + 3, y + sz * q / 3); ctx.lineTo(x + sz - 3, y + sz * q / 3 + 1); }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(28,26,54,0.6)'; ctx.lineWidth = 1.5; ctx.strokeRect(x + 0.75, y + 0.75, sz - 1.5, sz - 1.5);
}
// a pointed roof on top of a cube (base from x to x + w at y); pw7Flag is the gold flag on its tip
function pw7Roof(v, x, y, w, h, col) {
  const ctx = v.ctx;
  ctx.fillStyle = col; ctx.strokeStyle = v.c.ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x + w / 2, y - h); ctx.lineTo(x + w + 3, y); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.moveTo(x + 2, y - 2); ctx.lineTo(x + w / 2 - 1, y - h + 5); ctx.lineTo(x + w / 2 + 1, y - h + 9); ctx.lineTo(x + 7, y - 2); ctx.closePath(); ctx.fill();
}
function pw7Flag(v, x, y, t, pole = 26) {
  const ctx = v.ctx, top = y - pole, wave = Math.sin(t * 6 + x) * 2;
  ctx.fillStyle = '#e9e4f5'; ctx.strokeStyle = 'rgba(28,26,54,0.5)'; ctx.lineWidth = 1;
  ctx.fillRect(x - 1.5, top, 3, pole); ctx.strokeRect(x - 1.5, top, 3, pole);
  v.fillCircle(x, top - 1, 2.5, v.c.gold);
  ctx.fillStyle = v.c.gold; ctx.beginPath(); ctx.moveTo(x + 1.5, top + 1);
  ctx.quadraticCurveTo(x + 11, top + 4 + wave * 0.5, x + 20, top + 7 + wave); ctx.quadraticCurveTo(x + 11, top + 10 + wave * 0.5, x + 1.5, top + 13);
  ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(28,26,54,0.45)'; ctx.stroke();
}

// 7-1: Pip brings powder and a ball to the cannon and shouts FIRE, Bo aims and fires, the tower tips and its flag falls
definePreview('Cannon Crew', {
  blurb: 'One brings powder and balls, the other aims the cannon. Knock the flags down!',
  loop: 6.5, still: 3.36,
  draw(v, t) {
    const ctx = v.ctx, gy = 150, k = t / 6.5, top = 112, cx = 136, sz = 22, tx = 251;
    v.sky(); v.sun(40, 30, 14); v.clouds(t); v.hills(gy - 30);
    // the yard, the moat, the castle's island
    ctx.fillStyle = v.c.stoneEdge; ctx.fillRect(164, gy, 52, 40);
    v.water(164, gy + 8, 52, 30, t);
    v.ground(gy, -2, 166); v.ground(gy, 214, 108);
    for (const [x, y] of [[18, -9], [40, -9], [29, -27]]) pw7Keg(v, x, gy + y);
    for (const [x, y] of [[54, -8], [70, -8], [62, -22]]) pw7Ball(v, x, gy + y, 7.5);
    // the gunner's stone platform with battlements
    v.block(68, top, 94, gy - top + 2, false);
    ctx.fillStyle = v.c.stoneLight; ctx.fillRect(68, top, 94, 3);
    // Pip: picks up powder and a ball, hops up past Bo, drops them in, then hops back down to the yard
    let pipX = 34, pipY = gy, pipFace = 1;
    const walk1 = v.ease.inOut(v.seg(k, 0.1, 0.17)), jump1 = v.seg(k, 0.17, 0.27), jump2 = v.seg(k, 0.86, 0.93), walk2 = v.ease.inOut(v.seg(k, 0.93, 0.99));
    if (k > 0.1) pipX = v.lerp(34, 52, walk1);
    if (k > 0.17) { pipX = v.lerp(52, 108, v.ease.out(jump1)); pipY = v.lerp(gy, top, jump1) + v.hop(jump1, 46); }
    if (k > 0.86) { pipX = v.lerp(108, 54, jump2); pipY = v.lerp(top, gy, jump2) + v.hop(jump2, 48); pipFace = -1; }
    if (k > 0.93) { pipX = v.lerp(54, 34, walk2); pipY = gy + (walk2 < 1 ? v.hop(v.phase(t, 0.36), 3) : 0); }
    if (k > 0.99) pipFace = 1;
    if (k > 0.1 && k < 0.17) pipY += v.hop(v.phase(t, 0.36), 4);
    // the cannon: aims from 20 to 42 degrees, kicks back when it fires, and settles again for the next shot
    const ang = (20 + 22 * v.ease.inOut(v.seg(k, 0.34, 0.46)) - 22 * v.ease.inOut(v.seg(k, 0.88, 0.98))) * Math.PI / 180;
    const fireK = v.seg(k, 0.48, 0.56), kick = fireK > 0 && fireK < 1 ? Math.sin(fireK * Math.PI) * 6 : 0;
    const py = top - 18, mx = cx + Math.cos(ang) * 36, my = py - Math.sin(ang) * 36;
    const kegIn = k > 0.31 && k < 0.48, ballIn = k > 0.35 && k < 0.48;
    // the hopper on the breech with its two lights (powder, ball)
    const hx = cx - 12, hy = py - 14;
    ctx.save(); ctx.translate(cx, py); ctx.rotate(-ang); ctx.translate(-kick, 0);
    ctx.fillStyle = '#3c4260'; ctx.strokeStyle = v.c.ink; ctx.lineWidth = 2;
    v.rr(-16, -9, 50, 18, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2a2f4f'; v.rr(28, -11, 9, 22, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.2)'; v.rr(-12, -7, 40, 4, 2); ctx.fill();
    ctx.fillStyle = v.c.gold; ctx.fillRect(4, -9, 3, 18);
    ctx.restore();
    ctx.fillStyle = '#8a5833'; ctx.strokeStyle = v.c.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 22, top - 4); ctx.lineTo(cx - 6, py - 6); ctx.lineTo(cx + 8, py - 2); ctx.lineTo(cx + 18, top - 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (const wx of [cx - 12, cx + 10]) { ctx.fillStyle = '#c98b5a'; v.circle(wx, top - 8, 8); ctx.fill(); ctx.stroke(); v.fillCircle(wx, top - 8, 2.5, v.c.ink); }
    ctx.fillStyle = kegIn && ballIn ? v.c.gold : '#c98b5a';
    ctx.beginPath(); ctx.moveTo(hx - 12, hy - 12); ctx.lineTo(hx + 12, hy - 12); ctx.lineTo(hx + 4, hy); ctx.lineTo(hx - 4, hy); ctx.closePath(); ctx.fill(); ctx.stroke();
    [kegIn, ballIn].forEach((lit, q) => { v.circle(hx - 7 + q * 14, hy - 21, 4.5); ctx.fillStyle = lit ? v.c.gold : 'rgba(28,26,54,0.3)'; ctx.fill(); ctx.strokeStyle = v.c.ink; ctx.lineWidth = 1.2; ctx.stroke(); });
    // a curved arrow at the muzzle and aim dots while Bo turns the dial
    const turnA = v.seg(k, 0.33, 0.36) * (1 - v.seg(k, 0.45, 0.48));
    if (turnA > 0) {
      ctx.save(); ctx.globalAlpha = turnA; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(cx, py, 50, -0.25, -0.9, true); ctx.stroke();
      const ax = cx + Math.cos(-0.95) * 50, ay = py + Math.sin(-0.95) * 50;
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(ax - 6, ay - 3); ctx.lineTo(ax + 4, ay - 4); ctx.lineTo(ax + 1, ay + 6); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    const aimA = v.seg(k, 0.36, 0.4) * (1 - v.seg(k, 0.47, 0.49));
    if (aimA > 0) {
      ctx.save(); ctx.globalAlpha = aimA;
      for (let q = 1; q <= 5; q++) { const u = q * 0.14; v.fillCircle(v.lerp(mx, tx, u), v.lerp(my, 117, u) + v.hop(u, 46), 2.2, '#fff'); }
      ctx.restore();
    }
    // the castle: a base cube, the middle cube the ball breaks, and a top cube with a roof and the flag, which tips over
    const hit = k > 0.6, rebuild = v.ease.out(v.seg(k, 0.9, 1));
    pw7Cube(v, tx - 22, gy - sz, sz); pw7Cube(v, tx - 22, gy - 2 * sz, sz);
    pw7Roof(v, tx - 22, gy - 2 * sz, sz, 14, '#5b95ff');
    pw7Cube(v, tx, gy - sz, sz);
    const drawTop = (fall, tip, alpha, flag) => {
      ctx.save(); ctx.globalAlpha *= alpha;
      ctx.translate(tx + sz, gy - 2 * sz + fall); ctx.rotate(tip); ctx.translate(-(tx + sz), -(gy - 2 * sz));
      pw7Cube(v, tx, gy - 3 * sz, sz); pw7Roof(v, tx, gy - 3 * sz, sz, 18, '#ff6b6b');
      if (flag) pw7Flag(v, tx + sz / 2, gy - 3 * sz - 18, t);
      ctx.restore();
    };
    if (!hit) { pw7Cube(v, tx, gy - 2 * sz, sz); drawTop(0, 0, 1, true); }
    else {
      const fall = v.ease.in(v.seg(k, 0.6, 0.65)) * sz + v.ease.in(v.seg(k, 0.71, 0.75)) * sz, roll = v.ease.in(v.seg(k, 0.75, 0.84));
      const tip = v.ease.in(v.seg(k, 0.64, 0.71)) * Math.PI / 2;
      // it lands on its side, then skids off the island to the right
      if (roll < 1) { ctx.save(); ctx.translate(roll * 80, v.hop(roll, 8)); drawTop(fall, tip, 1, k < 0.66); ctx.restore(); }
      if (k > 0.9) { ctx.save(); ctx.translate(0, -150 * (1 - rebuild)); pw7Cube(v, tx, gy - 2 * sz, sz); drawTop(0, 0, 1, true); ctx.restore(); }
      // the flag falls off and fades, like in the game
      const fk = v.seg(k, 0.66, 0.84);
      if (fk > 0 && fk < 1) {
        ctx.save(); ctx.globalAlpha = 1 - v.seg(fk, 0.5, 1);
        ctx.translate(v.lerp(tx + sz / 2 + 3, tx + sz + 34, fk), v.lerp(gy - 3 * sz - 18 + sz, gy - 4, v.ease.in(fk))); ctx.rotate(0.13 + fk * 1.7);
        pw7Flag(v, 0, 0, t); ctx.restore();
      }
      // splinters from the broken cube
      const sk = v.seg(k, 0.6, 0.75);
      if (sk > 0 && sk < 1) {
        ctx.save(); ctx.globalAlpha = 1 - sk; ctx.fillStyle = '#d9a066'; ctx.strokeStyle = v.c.ink; ctx.lineWidth = 1;
        for (let q = 0; q < 5; q++) {
          const a = -2.6 + q * 0.55, sp = 30 + v.rand(q + 3) * 20;
          ctx.save(); ctx.translate(tx + sz / 2 + Math.cos(a) * sp * sk, gy - 1.5 * sz + Math.sin(a) * sp * sk + 60 * sk * sk); ctx.rotate(q + sk * 8);
          ctx.fillRect(-4, -2, 8, 4); ctx.strokeRect(-4, -2, 8, 4); ctx.restore();
        }
        ctx.restore();
      }
      v.puff(tx + sz / 2, gy - 1.5 * sz + 6, v.seg(k, 0.6, 0.72));
    }
    // the shot
    const fly = v.seg(k, 0.49, 0.6);
    if (fly > 0 && fly < 1) pw7Ball(v, v.lerp(mx, tx + 2, fly), v.lerp(my, 117, fly) + v.hop(fly, 46), 7.5);
    v.puff(mx + 6, my - 2, v.seg(k, 0.48, 0.6), 'rgba(255,255,255,0.95)');
    if (k > 0.48 && k < 0.58) v.label('BOOM!', mx + 26, my - 30, 16, v.c.gold);
    // Bo the gunner and Pip the loader
    const happy = k > 0.67 && k < 0.88, cheer = happy ? v.hop(v.phase(t, 0.5), 8) : 0;
    v.hero(1, 82, top + (happy ? v.hop(v.phase(t, 0.5, 0.25), 8) : 0), { face: 1, mood: happy ? 'joy' : k > 0.34 && k < 0.6 ? 'grit' : 'happy' });
    const flying = (k > 0.17 && k < 0.27) || (k > 0.86 && k < 0.93);
    v.hero(0, pipX, pipY + (k > 0.27 && k < 0.86 ? cheer : 0), { face: k > 0.27 && k < 0.36 ? 1 : pipFace, shadow: !flying, mood: happy ? 'joy' : flying ? 'grit' : 'happy' });
    // what Pip carries: the keg and the ball over the head, then tossed into the hopper
    const keg = v.seg(k, 0.03, 0.06), ball = v.seg(k, 0.06, 0.09), kegT = v.seg(k, 0.28, 0.31), ballT = v.seg(k, 0.32, 0.35);
    if (keg > 0 && kegT < 1) {
      const ux = kegT > 0 ? v.lerp(pipX - 6, hx, kegT) : pipX - 6, uy = kegT > 0 ? v.lerp(pipY - 34, hy - 8, kegT) + v.hop(kegT, 14) : pipY - 34 - (1 - keg) * -10;
      pw7Keg(v, ux, uy, 0.8);
    }
    if (ball > 0 && ballT < 1) {
      const ux = ballT > 0 ? v.lerp(pipX + 7, hx, ballT) : pipX + 7, uy = ballT > 0 ? v.lerp(pipY - 32, hy - 8, ballT) + v.hop(ballT, 14) : pipY - 32 - (1 - ball) * -10;
      pw7Ball(v, ux, uy, 6);
    }
    v.sparkle(hx, hy - 10, v.seg(k, 0.35, 0.45), v.c.gold, 10);
    if (k > 0.38 && k < 0.5) v.bubble('FIRE!', pipX, top - 32, { size: 11 });
    // a star for the fallen flag
    const starK = v.ease.back(v.seg(k, 0.7, 0.76)) * (1 - v.seg(k, 0.86, 0.9));
    v.star(tx + 30, 52 - v.seg(k, 0.7, 0.9) * 6, 10 * starK);
    v.confetti(tx + 30, gy - 50, v.seg(k, 0.7, 0.92));
  },
});


// 7-2: they bounce each other up to the bells; the great bell comes down, and both shoot out through the roof
definePreview('Seesaw Climb', {
  blurb: 'Bounce each other up a clock tower, ring the bells and run before it all comes down.',
  loop: 7, still: 1.95,
  draw(v, t) {
    const ctx = v.ctx, k = t / 7, gy = 160, cx = 160, half = 62, rise = 15;
    pvScene(v, 'saw72', c => {
      Brush.stones(c, 0, 0, v.W, v.H, '#5f566e', 5, { row: 17, moss: 0.3 }); const g = c.createRadialGradient(160, 40, 20, 160, 60, 210); g.addColorStop(0, 'rgba(255,190,130,0.28)'); g.addColorStop(1, 'rgba(24,10,38,0.5)'); c.fillStyle = g; c.fillRect(0, 0, v.W, v.H);
      for (const x of [38, 282]) { c.save(); c.translate(x, 104); CASTLE.window(c, 26, 56); c.restore(); }
      for (const [x, who, col] of [[84, 0, '#c8453c'], [236, 1, '#3f6fc4']]) { c.save(); c.translate(x, 0); CASTLE.banner(c, 26, 66, col, who); c.restore(); }
      for (const x of [8, 312]) Brush.beam(c, x, 0, x, gy, 9, '#6b4a3c', x); Brush.beam(c, 0, 8, v.W, 8, 9, '#6b4a3c', 4);
      Brush.stones(c, -4, gy, v.W + 8, 30, '#a297ab', 8, { row: 13, moss: 0.8 }); c.fillStyle = 'rgba(255,240,220,0.35)'; c.fillRect(0, gy, v.W, 1.6);
    });
    // who lands when: Pip (right end), Bo (left end), Pip, then the bell
    const land = [0.12, 0.3, 0.5], bell = 0.7, tl = k < land[0] ? -1 : k < land[1] ? v.lerp(-1, 1, v.seg(k, land[0], 0.135)) : k < land[2] ? v.lerp(1, -1, v.seg(k, land[1], 0.315)) : k < 0.6 ? v.lerp(-1, 1, v.seg(k, land[2], 0.515)) : k < bell ? v.lerp(1, -1, v.seg(k, 0.6, 0.66)) : v.lerp(-1, 1, v.seg(k, bell, 0.715));
    const lx = cx - 46, rx = cx + 46, surf = x => gy - 18 + tl * rise * (x - cx) / half, hang = (a, b, h) => v.hop(v.seg(k, a, b), h);
    // bells: they swing when somebody comes by
    const fade = 1 - v.seg(k, 0.95, 1); [[lx, 62, 0.4, 1], [rx, 48, 0.21, 0.92], [rx, 24, 0.6, 1.1]].forEach(([x, y, at, s], i) => { const on = k > at, a = on ? Math.sin((k - at) * 60) * Math.exp((at - k) * 9) * 0.5 : 0; v.line(x, 0, x, y - 9, '#3a2a30', 1.6); ctx.save(); ctx.translate(x, y - 10); ctx.rotate(a); ctx.scale(0.42 * s, 0.42 * s); CASTLE.bell(ctx, 46, on && fade > 0.2 ? '#ffc53d' : '#8d8799'); ctx.restore(); if (on && k < at + 0.1) v.label(i & 1 ? 'Dong!' : 'Ding!', x + (i ? 34 : -32), y - 4, 12, '#ffe08a'); });
    // the great bell
    const fall = v.seg(k, 0.62, bell), by = k < 0.56 ? 20 : v.lerp(20, gy - 28, fall * fall), sway = k > 0.5 && k < 0.62 ? Math.sin((k - 0.5) * 90) * 0.12 : 0; ctx.save(); ctx.translate(v.lerp(cx, rx + 4, fall), by - 22); ctx.rotate(sway); ctx.scale(0.8, 0.8); CASTLE.bell(ctx, 62, '#e8b04a'); ctx.restore();
    ctx.save(); ctx.translate(cx, gy); ctx.scale(0.66, 0.66); SEESAWart.stand(27)(ctx); ctx.translate(0, -27); ctx.rotate(Math.atan2(tl * rise, half)); SEESAWart.plank(half / 0.66)(ctx); ctx.restore();
    const up = v.seg(k, 0.71, 0.86), out = up * 210;
    const boF = k > 0.13 && k < land[1], pipF = k > 0.31 && k < land[2], boX = lx, boY = boF ? surf(lx) + hang(0.13, land[1], 96) : k > 0.51 && k < bell - 0.02 ? surf(lx) + hang(0.51, 0.66, 78) : surf(lx) - (k > 0.71 ? out : 0);
    let pipX = rx, pipY = k < land[0] ? surf(rx) + hang(-0.02, land[0], 70) : pipF ? surf(rx) + hang(0.31, land[2], 122) : surf(rx); if (k > 0.515) { pipX = v.lerp(rx, lx + 21, v.ease.inOut(v.seg(k, 0.53, 0.64))); pipY = surf(pipX) - (k > 0.71 ? out * 0.96 : 0); if (k < 0.66) pipY += v.hop(v.phase(t, 0.4), 5); }
    for (const [on, x, y] of [[k > 0.13 && k < 0.2, boX, boY], [k > 0.31 && k < 0.39, pipX, pipY], [k > 0.715 && k < 0.86, lx + 10, boY]]) if (on) for (const d of [-9, 0, 9]) v.line(x + d, y + 6, x + d, y + 26 - Math.abs(d), 'rgba(255,240,205,0.85)', 2.4);
    if (k < 0.86) { v.hero(1, boX, boY, { face: 1, mood: k > 0.55 ? 'wow' : boF ? 'joy' : 'happy', shadow: false }); v.hero(0, pipX, pipY, { face: -1, mood: k > 0.55 ? 'wow' : pipF ? 'joy' : 'grit', shadow: false }); }
    if (k > land[0] && k < 0.2) v.label('BOING!', cx, 106, 17, v.c.gold); if (k > land[1] && k < 0.38) v.label('Higher!', cx, 106, 17, v.c.gold); if (k > 0.52 && k < 0.62) v.label('Same end, quick!', cx, 96, 13, '#fff'); if (k > bell && k < 0.8) v.label('GONG!', cx + 10, 92, 24, v.c.gold);
    if (k > bell) v.confetti(lx + 10, 40, v.seg(k, bell, 0.98)); if (k > 0.93) { ctx.fillStyle = `rgba(20,12,26,${v.seg(k, 0.93, 0.99)})`; ctx.fillRect(0, 0, v.W, v.H); }
    if (k < 0.04) { ctx.fillStyle = `rgba(20,12,26,${1 - v.seg(k, 0, 0.04)})`; ctx.fillRect(0, 0, v.W, v.H); }
  },
});

// 7-3: Bo shines the lantern from the window; the hidden lasers glow only in its light, and Pip jumps, ducks and grabs the gem
definePreview('Laser Vault', {
  blurb: 'One shines the lantern to find hidden lasers, the other sneaks past them!',
  loop: 7, still: 3.25,
  // where the lantern spot is at time t (0..7): it leads Pip from beam to beam, then back to the start
  spot(v, t) {
    const keys = [[0, 44, 132], [0.07, 112, 146], [0.3, 112, 146], [0.36, 210, 136], [0.56, 210, 136], [0.62, 286, 130], [0.9, 286, 130], [0.95, 170, 96], [1, 44, 132]];
    const k = (((t / 7) % 1) + 1) % 1;
    for (let q = 1; q < keys.length; q++) {
      const [k1, x1, y1] = keys[q], [k0, x0, y0] = keys[q - 1];
      if (k <= k1) { const u = v.ease.inOut(v.seg(k, k0, k1)); return [v.lerp(x0, x1, u), v.lerp(y0, y1, u)]; }
    }
    return [44, 132];
  },
  draw(v, t) {
    const ctx = v.ctx, k = t / 7, gy = 158, R = 36;
    Object.assign(v.c, { stone: '#4d4570', stoneLight: '#5d5484', stoneEdge: '#2e2849', grass: '#8b80b5', grassDark: '#5f558a' });
    // the vault's bricks and floor
    ctx.fillStyle = '#37305b'; ctx.fillRect(0, 0, v.W, v.H);
    ctx.fillStyle = 'rgba(20,16,44,0.35)';
    for (let y = 0; y < gy; y += 15) { ctx.fillRect(0, y + 13, v.W, 2); for (let x = (y / 15) % 2 ? 0 : 15; x < v.W; x += 30) ctx.fillRect(x, y, 2, 13); }
    v.ground(gy);
    // the gem on its stand, and the two hidden beams: a low one to jump, a high one to duck under
    const got = k > 0.64 && k < 0.95, gx = 282;
    ctx.fillStyle = '#5d5484'; v.rr(gx - 10, gy - 14, 20, 14, 3); ctx.fill(); ctx.fillStyle = '#8a82b0'; ctx.fillRect(gx - 13, gy - 17, 26, 4);
    const beams = [[96, 150, 128, 150], [176, 132, 244, 132]];
    v.line(176, 0, 176, 129, '#2b2744', 3); v.line(244, 0, 244, 129, '#2b2744', 3);
    ctx.fillStyle = '#2b2744'; for (const x of [96, 128]) ctx.fillRect(x - 2, 150, 4, gy - 150);
    // the dark, with a hole where the lantern shines
    const [sx, sy] = this.spot(v, t);
    const g = ctx.createRadialGradient(sx, sy, R * 0.55, sx, sy, R * 1.08);
    g.addColorStop(0, 'rgba(12,9,30,0)'); g.addColorStop(1, 'rgba(12,9,30,0.7)');
    ctx.fillStyle = 'rgba(12,9,30,0.7)'; ctx.beginPath(); ctx.rect(0, 0, v.W, v.H); ctx.rect(sx - R * 1.1, sy - R * 1.1, R * 2.2, R * 2.2); ctx.fill('evenodd');
    ctx.fillStyle = g; ctx.fillRect(sx - R * 1.1, sy - R * 1.1, R * 2.2, R * 2.2);
    // a beam glows while the light is on it, and a moment after
    const near = (b, x, y) => { const u = v.clamp((x - b[0]) / (b[2] - b[0]), 0, 1); return Math.hypot(x - v.lerp(b[0], b[2], u), y - v.lerp(b[1], b[3], u)); };
    for (const b of beams) {
      let glow = 0;
      for (let q = 0; q < 5 && t - q * 0.25 >= 0; q++) { const [px, py] = this.spot(v, t - q * 0.25); glow = Math.max(glow, (1 - q * 0.22) * v.clamp((R + 4 - near(b, px, py)) / 12, 0, 1)); }
      if (k > 0.9) glow *= 1 - v.seg(k, 0.9, 0.93);
      if (glow <= 0.01) continue;
      ctx.save(); ctx.globalAlpha = glow; ctx.lineCap = 'round';
      v.line(b[0], b[1], b[2], b[3], 'rgba(255,75,92,0.35)', 9); v.line(b[0], b[1], b[2], b[3], '#ff4b5c', 3); v.line(b[0], b[1], b[2], b[3], 'rgba(255,255,255,0.85)', 1);
      for (const [x, y] of [[b[0], b[1]], [b[2], b[3]]]) { ctx.fillStyle = '#2b2744'; v.rr(x - 5, y - 5, 10, 10, 3); ctx.fill(); v.fillCircle(x, y, 2.5, '#ff4b5c'); }
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(255,240,190,0.08)'; v.circle(sx, sy, R); ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,190,0.3)'; ctx.lineWidth = 2; ctx.stroke();
    // the lookout's lit window with Bo in goggles, and the lantern on its arm
    const bx = 160, x0 = bx - 40, y0 = 2, w = 80, h = 52;
    ctx.fillStyle = '#2e2849'; v.rr(x0 - 6, y0 - 4, w + 12, h + 8, 12); ctx.fill();
    const wg = ctx.createLinearGradient(0, y0, 0, y0 + h); wg.addColorStop(0, '#fff1c9'); wg.addColorStop(1, '#f2b866');
    ctx.fillStyle = wg; v.rr(x0, y0, w, h + 4, 16); ctx.fill();
    const lx = bx + 32, ly = y0 + h + 10, la = Math.atan2(sy - ly, sx - lx);
    ctx.fillStyle = 'rgba(255,236,170,0.07)'; ctx.beginPath(); ctx.moveTo(lx, ly);
    const d = Math.hypot(sx - lx, sy - ly), off = Math.asin(Math.min(1, R / d)), tl = Math.sqrt(Math.max(0, d * d - R * R));
    ctx.lineTo(lx + Math.cos(la - off) * tl, ly + Math.sin(la - off) * tl); ctx.arc(sx, sy, R, la - off - Math.PI / 2, la + off + Math.PI / 2); ctx.closePath(); ctx.fill();
    const boHappy = k > 0.66 && k < 0.9;
    v.hero(1, bx - 6, y0 + h + (boHappy ? v.hop(v.phase(t, 0.5, 0.25), 5) : 0), { face: sx > bx ? 1 : -1, shadow: false, mood: boHappy ? 'joy' : 'happy' });
    if (!boHappy) { ctx.fillStyle = '#2b2744'; ctx.fillRect(bx - 16, y0 + h - 18, 20, 5); const gl = sx > bx ? 1.5 : -1.5; v.fillCircle(bx - 11 + gl, y0 + h - 15.5, 3.4, '#9ff0ff'); v.fillCircle(bx - 1 + gl, y0 + h - 15.5, 3.4, '#9ff0ff'); }
    ctx.fillStyle = '#8a5833'; v.rr(x0 - 6, y0 + h, w + 12, 7, 3); ctx.fill(); ctx.fillStyle = '#c98b5a'; ctx.fillRect(x0 - 6, y0 + h, w + 12, 2.5);
    ctx.fillStyle = '#6b4630'; ctx.fillRect(lx - 2, y0 + h + 6, 4, 6);
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(la);
    ctx.fillStyle = '#8a5833'; v.rr(-8, -8, 14, 16, 4); ctx.fill();
    ctx.fillStyle = '#d9a640'; ctx.beginPath(); ctx.moveTo(5, -7); ctx.lineTo(14, -10); ctx.lineTo(14, 10); ctx.lineTo(5, 7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff4d6'; ctx.fillRect(13, -9, 2.5, 18);
    ctx.restore();
    // Pip sneaks: walk, jump the low beam, duck under the high one, grab the gem
    const walk = (a, b) => (k > a && k < b ? v.hop(v.phase(t, 0.36), 3) : 0);
    const jump = v.seg(k, 0.18, 0.27), duck = k > 0.39 && k < 0.56;
    let pipX = v.lerp(24, 76, v.ease.inOut(v.seg(k, 0.05, 0.18))), pipY = gy + walk(0.05, 0.18);
    if (k > 0.18) { pipX = v.lerp(76, 146, jump); pipY = gy + v.hop(jump, 30); }
    if (k > 0.27) { pipX = v.lerp(146, 162, v.ease.inOut(v.seg(k, 0.27, 0.36))); pipY = gy + walk(0.27, 0.36); }
    if (k > 0.39) { pipX = v.lerp(162, 258, v.seg(k, 0.4, 0.55)); pipY = gy + (duck ? v.hop(v.phase(t, 0.3), 1.5) : 0); }
    if (k > 0.56) { pipX = v.lerp(258, 266, v.ease.inOut(v.seg(k, 0.56, 0.63))); pipY = gy + walk(0.56, 0.63); }
    const pipHappy = k > 0.64 && k < 0.9;
    if (pipHappy) pipY += v.hop(v.phase(t, 0.5), 8);
    const alpha = k < 0.9 ? 1 : k < 0.95 ? 1 - v.seg(k, 0.9, 0.95) : v.seg(k, 0.95, 1);
    if (k >= 0.95) { pipX = 24; pipY = gy; }
    v.hero(0, pipX, pipY, { face: 1, alpha, sq: duck ? 1.4 : 0, shadow: !(jump > 0 && jump < 1), mood: pipHappy ? 'joy' : duck || (jump > 0 && jump < 1) ? 'grit' : 'happy' });
    // the gem: on its stand, then held up high
    const gemX = got ? pipX : gx, gemY = got ? pipY - 40 : gy - 31 + Math.sin(t * 3) * 2;
    ctx.save(); ctx.globalAlpha = k > 0.9 && k < 0.95 ? alpha : k >= 0.95 ? v.seg(k, 0.95, 1) : 1;
    v.fillCircle(gemX, gemY, 16, 'rgba(255,240,170,0.22)');
    ctx.fillStyle = '#7fe0ff'; ctx.beginPath(); ctx.moveTo(gemX, gemY - 11); ctx.lineTo(gemX + 10, gemY - 3); ctx.lineTo(gemX, gemY + 11); ctx.lineTo(gemX - 10, gemY - 3); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(28,26,54,0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.moveTo(gemX - 2, gemY - 8); ctx.lineTo(gemX - 7, gemY - 3); ctx.lineTo(gemX - 1, gemY - 3); ctx.closePath(); ctx.fill();
    ctx.restore();
    v.sparkle(gemX + 8, gemY - 8, v.seg(k, 0.64, 0.74), '#fff', 10);
    if (k > 0.08 && k < 0.18) v.bubble('Jump!', x0 - 28, 44);
    if (k > 0.33 && k < 0.44) v.bubble('Duck!', x0 - 28, 44);
    v.star(gx - 18, 84 - v.seg(k, 0.66, 0.9) * 6, 9 * v.ease.back(v.seg(k, 0.66, 0.72)) * (1 - v.seg(k, 0.86, 0.9)));
    v.confetti(gx - 18, 110, v.seg(k, 0.66, 0.9));
  },
});

// a bumper car like the game's (js/levels/world7/bumper-cars-art.js): a stack of slices heading a, its hero upright in it
function pw7Car(v, x, y, a, id, o = {}) {
  const c = v.ctx, hx = Math.cos(a), hy = Math.sin(a), k = (o.s || 1) * 0.86, st = (part, z0, z1) => { for (let z = z0; z <= z1; z++) { c.save(); c.translate(0, -z * 0.92); c.rotate(a); c.drawImage(bumperSlice(id, part, z, false), -30, -30, 60, 60); c.restore(); } };
  c.save(); c.globalAlpha *= o.alpha == null ? 1 : o.alpha; c.fillStyle = 'rgba(20,12,40,0.3)'; if (!o.sink) { c.beginPath(); c.ellipse(x - 2, y + 4, 22 * k, 19 * k, 0, 0, 6.3); c.fill(); }
  c.translate(x, y - (o.lift || 0)); if (o.sink) { c.beginPath(); c.rect(-60, -90, 120, 96 - o.sink * 6); c.clip(); c.translate(0, o.sink * 34); } c.scale(k, k); if (o.wob) c.rotate(o.wob);
  if (o.boost) { c.save(); c.translate(0, -7); c.rotate(a); for (const [col, w, l] of [['rgba(255,120,40,0.9)', 9, 34], ['#ffd23f', 6, 25], ['#fffbe0', 3, 15]]) { c.fillStyle = col; c.beginPath(); c.moveTo(-17, -w); c.lineTo(-20 - l - Math.sin(v.t * 50) * 4, 0); c.lineTo(-17, w); c.fill(); } c.restore(); }
  const px = -hx * 15, py = -hy * 15 - 11, nf = o.flags == null ? 3 : o.flags; v.line(px, py, px, py - 50, '#5a5468', 3.4); v.line(px, py, px, py - 50, '#d8d3e8', 1.8); v.fillCircle(px, py - 51, 3, '#ffd873');
  for (let q = 0; q < nf; q++) { const fy = py - 49 + q * 10, w = Math.sin(v.t * 9 + q) * 1.4; c.fillStyle = BUMPER_LIV[id].body; c.strokeStyle = 'rgba(30,16,40,0.8)'; c.lineWidth = 1; c.beginPath(); c.moveTo(px, fy); c.quadraticCurveTo(px + 8, fy - 2 + w, px + 16, fy + 3); c.quadraticCurveTo(px + 8, fy + 4, px, fy + 8); c.fill(); c.stroke(); }
  st(0, 0, 13); if (hy < -0.15) st(1, 8, 27); c.save(); c.beginPath(); c.rect(-40, -90, 80, 84 - hy * 4); c.clip(); v.hero(id, -hx * 4, -hy * 4 - 6, { s: 0.86, shadow: false, face: hx < 0 ? -1 : 1, mood: o.mood, arms: o.joy ? 'up' : undefined }); c.restore(); c.save(); c.beginPath(); c.rect(-40, -hy * 4 - 9.5, 80, 60); c.clip(); st(0, 11, 13); c.restore(); if (hy >= -0.15) st(1, 8, 27);
  if (o.dizzy) for (let i = 0; i < 4; i++) { const q = v.t * 8 + i * 1.57; v.star(Math.cos(q) * 20, -46 + Math.sin(q) * 6, 5); }
  c.restore();
}

// 7-4: Pip charges, a big glove swings by, and Bo is rammed off the castle island; three balloons bring Bo back
definePreview('Bumper Cars', {
  blurb: 'Bump the other car into the water! Five islands, a glove that swats, ramps to fly over, and one hungry dragon.',
  loop: 8, still: 3.42,
  draw(v, t) {
    const c = v.ctx, k = t / 8, S = 0.47, ox = 950 - 160 / S, oy = 388 - 90 / S, X = x => (x + 140 - ox) * S, Y = y => (y - oy) * S;
    pvScene(v, 'bumper74', q => { // the castle court, its moat and the island
      q.fillStyle = '#2f8cc4'; q.fillRect(0, 0, v.W, v.H); q.save(); q.scale(S, S); q.translate(-ox, -oy); const cv = BUMP.cells('water'); q.globalAlpha = 0.28; for (let y = 60; y < 760; y += 140) for (let x = 200; x < 1300; x += 200) q.drawImage(cv, x, y, 200, 140); q.globalAlpha = 1;
      BUMP.set.yard(q); const P = new Path2D(); [[-435, -81], [-321, -195], [321, -195], [435, -81], [435, 81], [321, 195], [-321, 195], [-435, 81]].forEach(([x, y]) => P.lineTo(720 + x, 420 + y)); P.closePath(); q.save(); q.translate(0, 13); q.strokeStyle = 'rgba(255,255,255,0.45)'; q.lineWidth = 16; q.stroke(P); q.restore(); for (let d = 16; d > 0; d--) { q.save(); q.translate(0, d); q.fillStyle = tMix('#a5865a', '#6d5238', d / 16); q.fill(P); q.restore(); } q.save(); q.clip(P); BUMP.top.yard(q); q.strokeStyle = '#fff3d2'; q.lineWidth = 6; q.stroke(P); q.restore();
      for (const [x, y, kind, side] of BUMP.fans.yard) { q.save(); q.translate(x, y); q.scale(side ? -0.92 : 0.92, 0.92); YARD.critter(q, kind, { scarf: side ? '#4f86e8' : '#ff7a3c', mood: 'joy', arms: [[-19, -33], [21, -33]] }); q.restore(); }
      q.translate(720, 420); const w = bumperSprite.well(), wk = _spriteScale * w.k; q.drawImage(w, -w.px / wk, -w.py / wk, w.width / wk, w.height / wk); q.restore(); q.restore();
    });
    const go = v.ease.in(v.seg(k, 0.08, 0.26)), bk = v.ease.out(v.seg(k, 0.26, 0.33)), ram = v.ease.in(v.seg(k, 0.36, 0.42)), fly = v.ease.out(v.seg(k, 0.42, 0.52)), sink = v.seg(k, 0.52, 0.6), drop = v.seg(k, 0.68, 0.86), y0 = 470, home = v.ease.inOut(v.seg(k, 0.84, 1));
    const lx = 860 - 105 * go + 40 * bk + 285 * fly, wx = (560 + 118 * go - 44 * bk + 146 * ram + 30 * fly) * (1 - home) + 560 * home, hop = k > 0.54 && k < 0.82 ? v.hop(v.phase(t, 0.5), 8) : 0;
    const bo = () => { if (sink >= 1 && drop <= 0) return; if (drop > 0) { const lift = (1 - v.ease.out(drop)) * 120, x = X(860), y = Y(y0); if (drop < 1) for (const [bx, by, col] of [[-10, -62, '#8fbcff'], [10, -66, '#e2ecfa'], [0, -78, '#4a86ea']]) { v.line(x, y - lift - 20, x + bx, y - lift + by + 8, 'rgba(255,255,255,0.8)', 1); v.fillCircle(x + bx, y - lift + by, 8, col); } pw7Car(v, x, y, Math.PI, 1, { lift, flags: 2 + (k > 0.96 ? 1 : 0), s: 0.8 }); return; } pw7Car(v, X(lx), Y(y0), Math.PI + fly * 5, 1, { dizzy: fly > 0, sink, flags: 3, s: 0.8, mood: 'wow' }); };
    const pip = () => pw7Car(v, X(wx), Y(y0) - 0, home > 0 && home < 1 ? Math.PI * 0 : 0, 0, { boost: k > 0.35 && k < 0.46, lift: hop, joy: hop > 0, s: 0.8 });
    bo(); pip();
    if (k > 0.26 && k < 0.33) { const q = v.seg(k, 0.26, 0.33); v.star((X(wx) + X(lx)) / 2, Y(y0) - 8, 9 * (1 - q)); } if (k > 0.42 && k < 0.53) { const q = v.seg(k, 0.42, 0.53); v.star(X(900), Y(y0) - 10, 16 * (1 - q)); v.label('WHAM!', X(890), Y(y0) - 58 - q * 8, 17, '#ffffff'); }
    const s = v.seg(k, 0.52, 0.66); if (s > 0 && s < 1) { for (let i = 0; i < 16; i++) { const an = -2.6 + i * 0.13, d = 18 + (i * 7 % 5) * 8; v.fillCircle(X(1080) + Math.cos(an) * d * 1.4 * s, Y(y0) + Math.sin(an) * d * 2 * s + 60 * s * s, 3 * (1 - s) + 0.8, i & 1 ? '#ffffff' : '#a8ecff'); } v.label('SPLASH!', X(1050), Y(y0) - 34 - s * 8, 16, '#dff6ff'); } if (hop > 0 || (k > 0.54 && k < 0.7)) v.confetti(X(wx), Y(y0) - 50, v.seg(k, 0.54, 0.82));
  },
});
