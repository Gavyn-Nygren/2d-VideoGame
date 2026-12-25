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
    ctx.save(); ctx.translate(rx, top); ctx.rotate(ra); v.game(() => { ctx.save(); ctx.scale(0.62, 0.62); SIEGEA.flag(0, -52, 40, 0, t); ctx.restore(); }); v.pic('siege71roof', [-40, -44, 40, 10], c => { c = Quill.raw(c); c.lineJoin = c.lineCap = 'round'; const P = CPEN.path([[-35, 2], [-14, -12, 0, -38], [14, -12, 35, 2], [0, 9, -35, 2]]); CPEN.pitch(c, P, -38, 6, '#3f7068', 3, 7); Quill.ink(c, P, 1.6, CPEN.INK, {}); Quill.line(c, [-36, 2.6, 0, 9.4, 36, 2.6], 3, CPEN.INK, { smooth: true, a: 0, b: 0 }); Quill.line(c, [-36, 2.6, 0, 9.4, 36, 2.6], 1.6, '#a5794e', { smooth: true, a: 0, b: 0 }); }, 0, 0, 1); ctx.restore();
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

// 7-3: Pip's lamp, Bo's mirror and a red laser open the way; then both are off with the Moonstone, right through the palace guard
definePreview('Laser Vault', {
  blurb: 'Bounce lasers with a mirror, dodge the night watch and ride a giant Moonstone out of the palace.',
  loop: 7, still: 1.95,
  draw(v, t) {
    const ctx = v.ctx, k = t / 7, gy = 156, cut = 0.47;
    if (k < cut) {
      pvScene(v, 'vlt73a', c => {
        VLTK.silk(c, 0, 0, v.W, 112, '#1f6a5c', 'rgba(140,220,196,0.13)', 26); VLTK.mould(c, 0, 8, v.W, 7); VLTK.wain(c, 0, 112, v.W, gy - 112); VLTK.mould(c, 0, 109, v.W, 6);
        for (const [x, y, s, i] of [[34, 34, 0.5, 0], [212, 32, 0.52, 2]]) { c.save(); c.translate(x, y); c.scale(s, s); VLTK.frame(c, 0, 0, 86, 112, VLTK.portrait(i, '#3a3444'), i + 2); c.restore(); } VLTK.bust(c, 84, gy, 62, '#b8ccc4', 1); VLTK.armour(c, 250, gy, 66, '#d08a2c', 2);
        VLTK.ashlar(c, 0, gy, v.W, 30, '#6a6f68', 3, 13); VLTK.mould(c, 0, gy, v.W, 5); VLTK.ashlar(c, 274, 0, 46, gy, '#5b6562', 5, 15); c.fillStyle = '#1a1a1c'; rrOn(c, 284, 74, 40, gy - 74, 3); c.fill();
      });
      const walk = v.ease.inOut(v.seg(k, 0.01, 0.13)), px = v.lerp(-34, 74, walk), bx = v.lerp(-6, 152, walk), tilt = v.lerp(0, 63.5, v.ease.inOut(v.seg(k, 0.19, 0.28))) * Math.PI / 180, up = k > 0.14, my = gy - 17, cx = 106, cy = 46, open = v.ease.inOut(v.seg(k, 0.33, 0.42)), hit = k > 0.275 && k < 0.36, moving = walk > 0 && walk < 1;
      // the gate and the gold behind it
      v.pic('vlt73gold', [-24, -84, 24, 6], c => { vltGlow(c, 0, -30, 60, '#ffd98a', 0.75); VLTK.hoard(c, 0, 0, 74, 46, 4); }, 303, gy, 1); ctx.save(); ctx.beginPath(); ctx.rect(284, 74, 40, gy - 74); ctx.clip(); for (let i = 0; i < 5; i++) v.line(288 + i * 9, 70 - open * 84, 288 + i * 9, gy - 2 - open * 84, '#c9973f', 3); for (const y of [92, 122]) v.line(284, y - open * 84, 322, y - open * 84, '#a8772c', 3); ctx.restore();
      v.game(() => { ctx.save(); ctx.translate(cx, cy); ctx.scale(0.72, 0.72); VLTC.crystal({ x: 0, y: 0, cx: 0, cy: -60, c: v.seg(k, 0.27, 0.285) }, t, k > 0.275); ctx.restore(); });
      // light: Pip's cone, the laser and its way back up
      if (k <= 0.33) { const cone = ctx.createLinearGradient(px + 12, 0, px + 120, 0); cone.addColorStop(0, 'rgba(255,232,150,0.62)'); cone.addColorStop(1, 'rgba(255,232,150,0)'); ctx.fillStyle = cone; ctx.beginPath(); ctx.moveTo(px + 13, my - 2); ctx.lineTo(px + 122, my - 34); ctx.lineTo(px + 122, my + 17); ctx.lineTo(px + 13, my + 4); ctx.fill(); }
      const mx = bx + (up ? 14 : 0), on = k < 0.345; if (on) v.game(() => { VLTA.line(276, my, up ? mx + 2 : bx + 8, my, 2.6, 1, 1); if (up && tilt > 0.03) { const dir = -2 * tilt, dx = Math.cos(dir), dy = Math.sin(dir), L = hit ? Math.hypot(cx - mx, cy - my) : 150; VLTA.line(mx + 2, my, mx + 2 + dx * L, my + dy * L, 2.6, 1, 1); } });
      v.game(() => { ctx.save(); ctx.translate(276, my); ctx.scale(0.8, 0.8); VLTA.nozzle(0, 0, Math.PI, on); ctx.restore(); });
      const joy = k > 0.33; v.hero(0, px, gy, { face: 1, mood: joy ? 'joy' : 'happy', run: moving, pose: joy ? 'cheer' : null }); v.hero(1, bx, gy, { face: 1, mood: joy ? 'joy' : up ? 'fierce' : 'happy', run: moving });
      if (!joy) v.game(() => { ctx.save(); ctx.translate(px + 11, my + 1); ctx.scale(0.8, 0.8); VLTA.lamp({ x: -26, y: -9, w: PW, h: PH, face: 1 }, { tilt: 0 }, 1); ctx.restore(); });
      v.game(() => { ctx.save(); ctx.translate(mx, my); ctx.scale(0.86, 0.86); VLTA.glass({ clock: 1.5, mir: { x: up ? 0 : -10, y: up ? 0 : -2, nx: up ? Math.cos(tilt) : -0.8, ny: up ? -Math.sin(tilt) : -0.6 } }, null, { hold: true }, 1); ctx.restore(); });
      if (k > 0.275 && k < 0.4) { v.label('DING!', cx + 42, 40, 19, v.c.gold); v.confetti(cx, cy, v.seg(k, 0.275, 0.42)); }
    } else {
      // the ride: the wall slides by, the stone turns, the guards go flying
      const s = (t - cut * 7) * 150, W2 = 320, X = 118 + Math.sin(t * 2.2) * 8, r = 29, y = gy - r - Math.abs(Math.sin(t * 5)) * 1.5;
      for (const d of [0, 1]) { const q = -((s * 0.55) % W2) + d * W2; ctx.save(); ctx.translate(q, 0); pvScene(v, 'vlt73b', c => { VLTK.ashlar(c, 0, 0, v.W, v.H, '#5b6562', 7, 20); vltGlow(c, 80, 90, 110, '#ffd080', 0.34); vltGlow(c, 240, 90, 110, '#ffd080', 0.34); c.fillStyle = 'rgba(16,16,20,0.55)'; for (const x of [80, 240]) { c.beginPath(); c.moveTo(x - 52, gy); c.lineTo(x - 52, 74); c.arc(x, 74, 52, Math.PI, 0); c.lineTo(x + 52, gy); c.fill(); for (const [w, col] of [[7.4, CPEN.INK], [5, '#b98d3e'], [1.4, 'rgba(255,240,196,0.7)']]) { c.strokeStyle = col; c.lineWidth = w; c.stroke(); } } VLTK.hoard(c, 80, gy, 96, 58, 3); VLTK.hoard(c, 240, gy, 96, 50, 8); VLTK.chest(c, 214, gy, 32, 4); for (const x of [0, 160, 320]) VLTK.column(c, x, gy, 22, gy + 8, '#5f8a80'); }); ctx.restore(); }
      ctx.fillStyle = CPEN.INK; ctx.fillRect(0, gy - 1, v.W, 6); ctx.fillStyle = '#b98d3e'; ctx.fillRect(0, gy, v.W, 4); ctx.fillStyle = '#23282a'; ctx.fillRect(0, gy + 4, v.W, 30); for (let i = 0; i < 12; i++) { const x = ((i * 32 - s) % 384 + 384) % 384 - 32; ctx.fillStyle = '#68706a'; ctx.strokeStyle = CPEN.INK; ctx.lineWidth = 1.2; v.rr(x, gy + 7, 28, 12, 2); ctx.fill(); ctx.stroke(); }
      for (let i = 0; i < 3; i++) { const gx0 = 330 + i * 150 - s, hx = X + r + 6; if (gx0 < 350 && gx0 > hx) v.game(() => { ctx.save(); ctx.translate(gx0, gy); ctx.scale(0.72, 0.72); VLTC.watchman({ x: 0, y: 0, dir: -1, s: 'walk', t: 0, ph: t * 9, see: [0, 0], shine: 0, up: 0, seed: i }, t); ctx.restore(); }); else if (gx0 <= hx) { const u = (hx - gx0) / 150; if (u < 0.9) v.game(() => { ctx.save(); ctx.translate(hx + u * 170, gy - 20 - Math.sin(Math.min(1, u * 1.1) * Math.PI) * 92); ctx.rotate(u * 9); ctx.scale(0.72, 0.72); ctx.translate(0, 22); VLTC.watchman({ x: 0, y: 0, dir: -1, s: 'blind', t: 0, ph: 0, see: [0, 0], shine: 0, up: 0, seed: i }, t); ctx.restore(); }); if (u < 0.3) v.label(['BONK!', 'Oof!', 'BONK!'][i], hx + 34, 62, 19, v.c.gold); } }
      v.game(() => { ctx.save(); ctx.translate(X, y); ctx.scale(r / VLT.gem.r, r / VLT.gem.r); VLTC.stone(0, 0, s / r, t); ctx.restore(); });
      for (const i of [0, 1]) v.hero(i, X + (i ? 11 : -11), y - r + 1, { face: 1, mood: 'joy', run: true, shadow: false, s: 0.86 }); if (k > 0.5 && k < 0.66) v.label('RUN!', 66, 44, 22, '#fff');
    }
    const f = k > 0.95 ? v.seg(k, 0.95, 0.995) : k < 0.04 ? 1 - v.seg(k, 0, 0.04) : 1 - Math.min(1, Math.abs(k - cut) / 0.025); if (f > 0) { ctx.fillStyle = `rgba(8,20,28,${f})`; ctx.fillRect(0, 0, v.W, v.H); }
  },
});

// a bumper car like the game's (js/levels/world7/bumper-cars-art.js): the pen-drawn car heading a, its hero upright in the seat
function pw7Car(v, x, y, a, id, o = {}) {
  const c = v.ctx, hx = Math.cos(a), hy = Math.sin(a), k = (o.s || 1) * 0.86, part = n => v.game(() => BKIT.car(id, a, n)), cx = -hx * 4, cy = -hy * 4 - 12;
  c.save(); c.globalAlpha *= o.alpha == null ? 1 : o.alpha; c.fillStyle = 'rgba(22,14,20,0.34)'; if (!o.sink) { c.beginPath(); c.ellipse(x - 2, y + 4, 22 * k, 19 * k, 0, 0, 6.3); c.fill(); }
  c.translate(x, y - (o.lift || 0)); if (o.sink) { c.beginPath(); c.rect(-60, -90, 120, 96 - o.sink * 6); c.clip(); c.translate(0, o.sink * 34); } c.scale(k, k); if (o.wob) c.rotate(o.wob);
  if (o.boost) { c.save(); c.translate(0, -7); c.rotate(a); for (const [col, w, l] of [['#8a2f1a', 10.4, 37], ['#d9632a', 9, 34], ['#f0a83e', 6, 25], ['#fff0be', 3, 15]]) { c.fillStyle = col; c.beginPath(); c.moveTo(-17, -w); c.lineTo(-20 - l - Math.sin(v.t * 50) * 4, 0); c.lineTo(-17, w); c.fill(); } c.restore(); }
  const px = -hx * 15, py = -hy * 15 - 11, nf = o.flags == null ? 3 : o.flags, pole = () => { v.line(px, py, px, py - 50, CPEN.INK, 3.7); v.line(px, py, px, py - 50, '#8a6242', 1.9); v.fillCircle(px, py - 51, 3.6, CPEN.INK); v.fillCircle(px, py - 51, 2.6, CPEN.BRASS); v.game(() => { for (let q = 0; q < nf; q++) bumperFlagShape(px + 1, py - 49 + q * 10, 1, bumperFlagCol(id, false), v.t, q); }); };
  part(0); if (py < cy) pole(); if (hy < -0.15) part(1); c.save(); c.beginPath(); c.rect(-44, -96, 88, 96 + cy); c.ellipse(cx, cy, 9.4, 9.4, 0, 0, 3.1416); c.clip(); v.hero(id, cx, cy + 5, { s: 0.86, shadow: false, face: hx < 0 ? -1 : 1, mood: o.mood, arms: o.joy ? 'up' : undefined }); c.restore(); if (hy <= -0.35) part(2); if (hy >= -0.15) part(1); if (py >= cy) pole();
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
      const raw = Quill.raw(q), u = Quill.pure, m = q.getTransform(), sheet = f => { const cv = document.createElement('canvas'); cv.width = q.canvas.width; cv.height = q.canvas.height; const g = Quill.raw(cv.getContext('2d')); g.setTransform(m); g.scale(S, S); g.translate(-ox, -oy); g.lineJoin = g.lineCap = 'round'; f(g); q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.drawImage(cv, 0, 0); q.restore(); }; Quill.pure = true; void raw;
      const P = new Path2D(); [[-435, -81], [-321, -195], [321, -195], [435, -81], [435, 81], [321, 195], [-321, 195], [-435, 81]].forEach(([x, y]) => P.lineTo(720 + x, 420 + y)); P.closePath();
      sheet(g => { g.fillStyle = '#467a88'; g.fillRect(ox - 10, oy - 10, 700, 420); for (const x of [480, 800, 1120]) for (const y of [90, 410, 730]) { g.save(); g.translate(x, y); BKIT.wave(g, 'water'); g.restore(); } }); sheet(g => BUMP.set.yard(g));
      sheet(g => { g.strokeStyle = 'rgba(232,242,232,0.6)'; g.lineWidth = 9; g.save(); g.translate(0, 14); g.stroke(P); g.restore(); for (let d = 16; d > 0; d--) { g.save(); g.translate(0, d); g.fillStyle = tMix('#94866c', '#4f443a', 0.12 + d * 0.045); g.fill(P); g.restore(); } g.save(); g.clip(P); BUMP.top.yard(g); for (const [w, col] of [[8, CPEN.INK], [5.6, '#efe2c0']]) { g.strokeStyle = col; g.lineWidth = w; g.stroke(P); } g.restore(); g.strokeStyle = CPEN.INK; g.lineWidth = 2; g.stroke(P); });
      sheet(g => { for (const [x, y, who, side] of BUMP.fans.yard) if (who < 8) { g.save(); g.translate(x, y); g.scale(side ? -0.62 : 0.62, 0.62); SEESAWfolk.paint(g, who, 1); g.restore(); } g.translate(720, 420); BKIT.things.well[4].call(BKIT, g); }); Quill.pure = u;
    });
    const go = v.ease.in(v.seg(k, 0.08, 0.26)), bk = v.ease.out(v.seg(k, 0.26, 0.33)), ram = v.ease.in(v.seg(k, 0.36, 0.42)), fly = v.ease.out(v.seg(k, 0.42, 0.52)), sink = v.seg(k, 0.52, 0.6), drop = v.seg(k, 0.68, 0.86), y0 = 470, home = v.ease.inOut(v.seg(k, 0.84, 1));
    const lx = 860 - 105 * go + 40 * bk + 285 * fly, wx = (560 + 118 * go - 44 * bk + 146 * ram + 30 * fly) * (1 - home) + 560 * home, hop = k > 0.54 && k < 0.82 ? v.hop(v.phase(t, 0.5), 8) : 0;
    const bo = () => { if (sink >= 1 && drop <= 0) return; if (drop > 0) { const lift = (1 - v.ease.out(drop)) * 120, x = X(860), y = Y(y0); if (drop < 1) for (const [bx, by, col] of [[-10, -62, 4], [10, -66, 5], [0, -78, 3]]) { v.line(x, y - lift - 20, x + bx, y - lift + by + 8, CPEN.INK, 1); v.game(() => { ctx.save(); ctx.translate(x + bx, y - lift + by); ctx.scale(0.62, 0.62); blitSprite(BKIT.thing('balloon', col), 0, 0); ctx.restore(); }); } pw7Car(v, x, y, Math.PI, 1, { lift, flags: 2 + (k > 0.96 ? 1 : 0), s: 0.8 }); return; } pw7Car(v, X(lx), Y(y0), Math.PI + fly * 5, 1, { dizzy: fly > 0, sink, flags: 3, s: 0.8, mood: 'wow' }); };
    const pip = () => pw7Car(v, X(wx), Y(y0) - 0, home > 0 && home < 1 ? Math.PI * 0 : 0, 0, { boost: k > 0.35 && k < 0.46, lift: hop, joy: hop > 0, s: 0.8 });
    bo(); pip();
    if (k > 0.26 && k < 0.33) { const q = v.seg(k, 0.26, 0.33); v.star((X(wx) + X(lx)) / 2, Y(y0) - 8, 9 * (1 - q)); } if (k > 0.42 && k < 0.53) { const q = v.seg(k, 0.42, 0.53); v.star(X(900), Y(y0) - 10, 16 * (1 - q)); v.label('WHAM!', X(890), Y(y0) - 58 - q * 8, 17, '#ffffff'); }
    const s = v.seg(k, 0.52, 0.66); if (s > 0 && s < 1) { for (let i = 0; i < 16; i++) { const an = -2.6 + i * 0.13, d = 18 + (i * 7 % 5) * 8; v.fillCircle(X(1080) + Math.cos(an) * d * 1.4 * s, Y(y0) + Math.sin(an) * d * 2 * s + 60 * s * s, 3 * (1 - s) + 0.8, i & 1 ? '#ffffff' : '#a8ecff'); } v.label('SPLASH!', X(1050), Y(y0) - 34 - s * 8, 16, '#dff6ff'); } if (hop > 0 || (k > 0.54 && k < 0.7)) v.confetti(X(wx), Y(y0) - 50, v.seg(k, 0.54, 0.82));
  },
});
