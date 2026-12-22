/* Pip & Bo - Level previews for World 7 (see js/previews/preview-core.js for how to write one). */
'use strict';

// 7-1: Bo feeds the funnel, Pip aims and fires from Shelly's back, and the tower of the geese comes down stone by stone
definePreview('Cannon Crew', {
  blurb: 'Fire the cannon on a giant tortoise and bring the castles of Lord Honk down stone by stone.',
  loop: 7, still: 3.3,
  draw(v, t) {
    const ctx = v.ctx, k = t / 7, gy = 160, S = 0.6, ox = -92, tx = 238, fire = 0.34, hit = 0.42, deck = gy - 176 * S, on = (a, b) => k > a && k < b;
    v.scene('siegemorning', 40, { y: 4 }); v.ground(gy);
    // the tower: rows of stones, each on its way since the ball came by
    const W4 = 13, H4 = 9, fl = Math.max(0, (k - hit) * 7), stone = (i, r) => { const u = v.rand(i * 7 + r * 13), low = r < 5, d = low ? 0 : 0.03 + (r - 5) * 0.035 + u * 0.05, q = fl - d; if (k < hit || q < 0) return [tx + i * W4 + (r % 2 ? 3 : 0), gy - (r + 1) * H4, 0]; const x = tx + i * W4 + (r % 2 ? 3 : 0) + (24 + u * 62) * q, y = gy - (r + 1) * H4 - (low ? 34 : 44) * u * q + 130 * q * q; const rest = gy - 7 - v.rand(i + r * 5) * 15; return [Math.min(x, tx + 24 + u * 62), Math.min(y, rest), y >= rest ? u * 2 : q * (2 + u * 4)]; };
    for (let r = 0; r < 11; r++) for (let i = 0; i < 4; i++) { const [x, y, a] = stone(i, r); if (k > hit + 0.02 && r < 3 && a === 0) continue; v.pic('siege71s' + (i + r) % 5, [0, 0, 44, 30], c => Brush.stones(c, 1, 1, 42, 28, ['#cbbfa6', '#bfb299', '#d6cbb4', '#c4b496', '#cfc2ac'][(i + r) % 5], i + r, { row: 26, moss: 0.4 }), x, y, 0.31, { rot: a }); }
    const up = k < hit ? 0 : fl, ry = gy - 99, top = Math.min(gy - 22, ry - 20 * up + 130 * up * up), rx = tx + 27 + Math.min(34, up * 40), ra = Math.min(1.5, up * 1.7);
    ctx.save(); ctx.translate(rx, top); ctx.rotate(ra); v.game(() => { ctx.save(); ctx.scale(0.62, 0.62); SIEGEA.flag(0, -52, 40, 0, t); ctx.restore(); }); ctx.fillStyle = '#2f5f5a'; ctx.strokeStyle = '#1f3f42'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-34, 2); ctx.lineTo(0, -34); ctx.lineTo(34, 2); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.save(); ctx.clip(); for (let y = 0; y < 5; y++) for (let x = -5; x < 6; x++) { ctx.fillStyle = ['#4f9a8c', '#5fae9c', '#458a80'][(x + y + 9) % 3]; v.circle(x * 7 + (y % 2 ? 3.5 : 0), -30 + y * 7.4, 4.4); ctx.fill(); } ctx.restore(); ctx.restore();
    // the geese: one on the roof, Lord Honk behind
    v.game(() => { const g = up > 0 ? Math.min(1.6, up) : 0; GEESE.honk(292 + g * 6, gy - 4, { s: 0.62, scared: k > hit && k < 0.9, call: k < hit && Math.sin(t * 5) > 0.2 }); GEESE.draw(tx + 27 + g * 30, ry - 22 - g * 66, { s: 0.74, fly: g > 0, shock: g > 0 && g < 0.5 ? 1 : 0, face: g > 0 ? 1 : -1, seed: 1 }); });
    // Shelly, with the gun on her back
    const a = k < 0.24 ? v.lerp(20, -4, v.ease.inOut(v.seg(k, 0.12, 0.22))) : k > 0.8 ? v.lerp(-4, 20, v.ease.inOut(v.seg(k, 0.8, 0.95))) : -4, kick = k > fire ? Math.max(0, 1 - (k - fire) * 14) : 0, load = k > 0.2 && k < fire ? ['iron'] : k > 0.78 && k < 0.98 ? ['bomb'] : [];
    v.game(() => { ctx.save(); ctx.translate(ox, gy); ctx.scale(S, S); ctx.translate(-60, -776); SHELLY.draw({ tor: { x: 60, y: 776, v: 0, ph: 0, rec: kick, mood: k > hit && k < 0.75 ? 'happy' : on(fire, hit) ? 'ouch' : 'calm', tilt: 0, duck: v.clamp((8 - a) / 30, 0, 0.6), pv: true }, gun: { a, load, kick, pop: 0, eat: Math.max(0, 1 - Math.abs(k - 0.2) * 30) }, clock: t, stop: 0, phase: 'fight', racks: 0, seat: 0, bridge: {} }); ctx.restore(); });
    const boX = k < 0.2 ? v.lerp(4, 32, v.ease.inOut(v.seg(k, 0.02, 0.19))) : k < 0.5 ? 32 : k < 0.62 ? v.lerp(32, 4, v.seg(k, 0.5, 0.62)) : v.lerp(4, 32, v.ease.inOut(v.seg(k, 0.64, 0.78))), has = k < 0.2 ? 'iron' : on(0.6, 0.78) ? 'bomb' : null, joy = on(hit + 0.02, 0.54);
    v.hero(1, boX, deck + (joy ? v.hop(v.phase(t, 0.42), 9) : 0), { face: on(0.5, 0.63) ? -1 : 1, mood: joy ? 'joy' : 'happy', pose: has ? 'carry' : joy ? 'cheer' : null, shadow: false, s: 0.86 }); if (has) v.game(() => THINGS.draw(has, boX, deck - 36, 0.7, t));
    v.hero(0, 284 * S + ox, deck, { face: 1, mood: joy ? 'joy' : on(fire, hit) ? 'grit' : 'happy', pose: joy ? 'cheer' : 'sit', shadow: false, s: 0.86 });
    // the ball
    const m = [152, 38], u = v.seg(k, fire, hit); if (u > 0 && u < 1) { const x = v.lerp(m[0], tx, u), y = m[1] + 58 * u * u; v.line(x - 20, y - 6 * u - 1, x, y, 'rgba(255,255,255,0.7)', 5); v.game(() => THINGS.draw('iron', x, y, 0.62, t)); }
    if (on(fire, fire + 0.09)) for (let i = 0; i < 5; i++) v.puff(m[0] + 6 + i * 8, m[1] + i * 1.5 - 2, v.seg(k, fire, fire + 0.05 + i * 0.01)); if (on(hit, hit + 0.12)) for (let i = 0; i < 6; i++) v.puff(tx + i * 11, 92 + (i % 3) * 18, v.seg(k, hit, hit + 0.07 + i * 0.01));
    if (on(fire, fire + 0.07)) v.label('BOOM!', 196, 24, 20, v.c.gold); if (on(hit + 0.01, hit + 0.16)) v.label('HONK!', 262, 36, 20, '#fff'); if (k > 0.5 && k < 0.66) v.confetti(248, 60, v.seg(k, 0.5, 0.66));
    const f = k > 0.94 ? v.seg(k, 0.94, 0.99) : 1 - v.seg(k, 0, 0.04); if (f > 0) { ctx.fillStyle = `rgba(24,18,34,${f})`; ctx.fillRect(0, 0, v.W, v.H); }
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
