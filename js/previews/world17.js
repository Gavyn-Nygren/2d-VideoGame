/* Pip & Bo - Level previews for World 17 Jungle Jamboree (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw17. The whole file is skipped when the preview engine isn't loaded yet. */
'use strict';

if (typeof definePreview === 'function') {
  // ----- BEGIN 17-1 Temple Doors preview -----
  // Bo holds the stone and Pip runs in through the jaws; then the serpent comes, and both of them run for it.
  const pw17Pics = wipeable(new Map());
  function pw17Pic(key, w, h, paint) { let cv = pw17Pics.get(key); if (!cv) { cv = document.createElement('canvas'); cv.width = w * 3; cv.height = h * 3; const c = cv.getContext('2d'); c.scale(3, 3); paint(c); pw17Pics.set(key, cv); } return cv; }
  definePreview('Temple Doors', {
    blurb: 'Hold the stones for each other, freeze when the idols look, and outrun a giant stone serpent.',
    loop: 7, still: 4.9,
    draw(v, t) {
      const ctx = v.ctx, gy = 150, run = t > 3.4, u = t - 3.4;
      const S = run ? pw17Pic('roof', 640, 180, c => { c.save(); c.scale(1 / 3, 1 / 3); SCENES.w17roof.sky(c, 1920, 540, Brush.rng(3)); c.restore(); for (let i = 0; i < 3; i++) JK.pyramid(c, 90 + i * 220, 150, 120 - (i & 1) * 40, '#a8627c', { lite: '#ffc08a', door: '#5a2f5c' }); for (let i = 0; i < 7; i++) JK.column(c, 30 + i * 96, [66, 96, 40][i % 3], 152, 20, '#a87a64', i + 2, { vine: 0.6, glow: '#ffdf9a' }); Brush.stones(c, 0, 150, 640, 32, '#c49a56', 4, { row: 11, moss: 0.4 }); c.fillStyle = '#93b04a'; c.fillRect(0, 149, 640, 4); })
        : pw17Pic('gate', 320, 180, c => { const g = c.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, '#4fb5b4'); g.addColorStop(1, '#eef2bc'); c.fillStyle = g; c.fillRect(0, 0, 320, 180); JK.pyramid(c, 60, 150, 110, '#9fae88', { lite: '#d3dcae', moss: '#79b87c' }); c.save(); c.translate(22, 152); c.scale(0.42, 0.42); JK.giant(c, 0, 0, 330, 44, { leaf: '#3f8f4c' }, 1); c.restore(); c.fillStyle = '#27483f'; c.fillRect(208, 0, 112, 152); c.save(); c.translate(206, 150); c.scale(0.44, 0.44); TDart.jaguar(c); c.restore(); Brush.stones(c, 0, 150, 320, 32, '#8f8a63', 4, { row: 11, moss: 0.4 }); c.fillStyle = '#86b84a'; c.fillRect(0, 149, 320, 4); });
      if (!run) {
        ctx.drawImage(S, 0, 0, 320, 180); const on = t > 0.8, open = v.ease.out(v.seg(t, 0.8, 1.2));
        v.button(112, gy, '#ffc53d', on ? 1 : 0); ctx.save(); ctx.beginPath(); ctx.rect(196, 96, 20, 54); ctx.clip(); ctx.translate(206, gy - open * 50); ctx.scale(0.44, 0.44); TDart.slab(ctx); ctx.restore();
        if (on) for (const s of [-1, 1]) { ctx.fillStyle = '#ffd86a'; ctx.beginPath(); ctx.ellipse(206 + s * 27, 45, 9, 4.6, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#23302a'; ctx.beginPath(); ctx.ellipse(207 + s * 27, 45, 1.8, 4.2, 0, 0, 6.3); ctx.fill(); }
        v.hero(1, v.lerp(40, 112, v.ease.inOut(v.seg(t, 0, 0.8))), gy, { face: 1, sq: on ? 0.12 : 0, mood: 'happy' }); const k = v.seg(t, 1.3, 2.7), px = v.lerp(150, 272, v.ease.inOut(k)); v.hero(0, px, gy + (k > 0 && k < 1 ? v.hop(v.phase(t, 0.36), 5) : 0), { face: 1, mood: k >= 1 ? 'joy' : 'grit' }); if (t > 1 && t < 2.4) v.bubble('Go!', 112, gy - 32);
      } else {
        const sx = (u * 90) % 320; ctx.drawImage(S, sx * 3, 0, 960, 540, 0, 0, 320, 180); const hx = v.lerp(-40, 86, v.ease.out(v.seg(u, 0, 1.2))) + Math.sin(u * 5) * 5, hy = 104 + Math.sin(u * 7) * 5, J = 0.5 + 0.4 * Math.sin(u * 9);
        for (let i = 7; i > 0; i--) { ctx.save(); ctx.translate(hx - 6 - i * 15, hy + 6 + Math.sin(u * 6 - i * 0.7) * 6); ctx.scale(0.5, 0.5); TDart.seg(TD_STONE, i % 3)(ctx); ctx.restore(); }
        ctx.save(); ctx.translate(hx, hy); ctx.scale(0.56, 0.56); ctx.save(); ctx.translate(10, 14); ctx.rotate(0.1 + J * 0.5); TDart.jawPart(TD_STONE)(ctx); ctx.restore(); ctx.rotate(-J * 0.16); TDart.head(TD_STONE)(ctx); ctx.fillStyle = '#d8ffb0'; ctx.beginPath(); ctx.ellipse(36, -21, 11, 8, 0.1, 0, 6.3); ctx.fill(); ctx.fillStyle = '#16402f'; ctx.beginPath(); ctx.ellipse(39, -21, 2.8, 7.4, 0.1, 0, 6.3); ctx.fill(); ctx.restore();
        v.hero(1, 206 + Math.sin(u * 2) * 6, gy + v.hop(v.phase(t, 0.34), 7), { face: 1, mood: 'grit' }); v.hero(0, 252 + Math.sin(u * 2 + 1) * 6, gy + v.hop(v.phase(t + 0.17, 0.34), 7), { face: 1, mood: 'grit' }); if (u > 0.5 && u < 2.4) v.bubble('RUN!', 252, gy - 34);
      }
    },
  });
  // ----- END 17-1 Temple Doors preview -----
  //
  // ----- BEGIN 17-2 River Rapids Canoe preview -----
  // The real river, sailed by hand: paddling down the red canyon, bopping King Croc on the nose, and over the big waterfall.
  let pw17r = null;
  function pw17rRiver(v, t) {
    const st = pw17r || (pw17r = Object.assign(canoeFresh(), { demo: true, fruit: 90 })), C0 = st.C, c = st.c, A = v.t, part = t < 2.6 ? 0 : t < 5.6 ? 1 : 2, u = t - [0, 2.6, 5.6][part], king = C0.k0 + 40;
    c.z = [C0.Z[2].z + 60 + u * 13, king + u * 10, C0.lip - 13 + Math.min(u, 0.9) * 13.5 + Math.max(0, u - 0.9) * 20][part]; c.v = 13; c.x = part ? 0 : canoeA(C0.cur, c.z) * 30 + Math.sin(A * 1.5) * 0.7; c.vx = part ? 0 : Math.cos(A * 1.5); c.y = canoeSurf(st, c.z, A) - 0.1; c.pitch = part === 2 && u > 0.9 ? -0.6 : 0; c.sq = 0; c.air = 0;
    st.t = A; st.zn = canoeZone(C0, c.z); st.fi = C0.F.findIndex(f => f.z > c.z + 1); st.oi = C0.O.findIndex(o => o.z > c.z - 8); st.lipT = part === 2 && u < 0.95 ? 0.3 + u * 0.9 : 0; st.cam = null;
    for (const q of st.q) { q.ph = A * 1.5 + q.k * 0.4; q.w = 1; q.sw = 0; }
    st.king = null; st.loot.length = 0;
    if (part === 1) { const hit = u > 1.55, k = st.king = { s: u < 1.2 ? 'aim' : hit ? 'reel' : 'lunge', t: u, x: v.lerp(0, 1.6, v.ease.out(v.seg(u, 0, 0.8))) * (hit ? 1 - v.seg(u, 1.6, 2.2) * 0.7 : 1), d: u < 1.2 ? 13 - v.seg(u, 0, 1) * 1.5 : hit ? v.lerp(6.4, 15, v.ease.out(v.seg(u, 1.6, 2.3))) : v.lerp(11.5, 6.4, v.ease.inOut(v.seg(u, 1.2, 1.55))), side: 1, open: hit ? 0.2 : v.ease.out(v.seg(u, 0.1, 0.9)) * 1.1, bump: hit ? 1 - v.seg(u, 1.8, 3) : 0, hurt: hit ? 1 : 0, hits: 0, n: 0 }; void k; if (u > 1.42 && u < 1.85) st.q[1].sw = (u - 1.42); }
    canoeWorld(st); canoeCrew(st);
    return [part, u];
  }
  definePreview('River Rapids Canoe', {
    blurb: 'Paddle one canoe down a wild jungle river, bop King Croc on the nose, and hold tight over the waterfall.',
    loop: 7.6, still: 4.05,
    draw(v, t) {
      const ctx = v.ctx; ctx.save(); ctx.scale(v.W / 960, v.W / 960); const [part, u] = v.game(() => pw17rRiver(v, t)); ctx.restore();
      if (part === 1 && u > 1.5 && u < 2.3) { const k = v.seg(u, 1.5, 1.7); v.star(214, 92, 9 * k, '#ffd447'); v.label('Bop!', 226, 74, 15 * k, '#fff2c0'); }
      const w = Math.max(1 - (7.6 - t) / 0.16, 1 - Math.abs(t - 2.6) / 0.14, 1 - Math.abs(t - 5.6) / 0.14, 0); if (w > 0) { ctx.fillStyle = `rgba(232,250,252,${Math.min(1, w)})`; ctx.fillRect(0, 0, v.W, v.H); }
    },
  });
  // ----- END 17-2 River Rapids Canoe preview -----
  //
  // ----- BEGIN 17-3 Waterfall Climb preview -----
  // Pip swings over the falls on the rope that Bo holds; then Old Croak comes up the flooding chimney; then his spout
  // blows both of them out over the clouds. Pictures are the level's own, pieces of its map in level pixels at 0.4.
  const pw17wS = 0.4, pw17wCut = { a: 4.2, b: 6.5 };
  const pw17wSpr = (key, w, h, ox, oy, paint) => (ctx, x, y, s = pw17wS) => ctx.drawImage(pw17Pic('climb' + key, w, h, c => { c.translate(ox, oy); paint(c); }), x - ox * s, y - oy * s, w * s, h * s);
  const pw17wVine = (n, w, h, dry) => pw17wSpr('vine' + n, w + 40, h + 44, 20, 16, VFALL_ART.vine(w, h, n * 3, dry));
  const pw17wBack = (key, name) => pw17Pic('climb' + key, 320, 180, c => { c.scale(1 / 3, 1 / 3); const S = SCENES[name]; S.sky(c, 960, 540, Brush.rng(3)); S.layers.forEach((L, i) => { const w = Math.round(960 * (L.w || 1.5)); c.save(); L.paint(c, w, 540, Brush.rng(101 + i * 37), (x, half, fn) => Brush.wrap(w, x, half, fn)); c.restore(); }); });
  // a piece of the cliff: 800 px of the level from x0 on, from height h1 down
  const pw17wRock = (key, x0, h1, high) => pw17Pic('climb' + key, 320, high * pw17wS, c => { c.scale(pw17wS, pw17wS); for (let y = 0; y < high; y += 400) for (let x = 0; x < 800; x += 400) { c.save(); c.translate(x, y); VFALL_ART.rock(x0 + x, vfallY(h1) + y, 401)(c); c.restore(); } });
  const pw17wWater = (v, t, x0, x1, y0, y1, up) => { const c = v.ctx, w = x1 - x0; c.save(); c.beginPath(); c.rect(x0, y0, w, y1 - y0); c.clip(); const g = c.createLinearGradient(x0, 0, x1, 0); for (const [u, col] of [[0, '#3f93a4'], [0.12, '#b2e2ea'], [0.3, '#6cbccb'], [0.5, '#e2f8f8'], [0.7, '#7cc6d2'], [0.88, '#b4e6ec'], [1, '#3a8a9c']]) g.addColorStop(u, col); c.fillStyle = g; c.fillRect(x0, y0, w, y1 - y0); c.lineCap = 'round'; for (let i = 0; i < w / 3; i++) { const h = hash(i, 7) >>> 0, sp = 200 + h % 160, l = 26 + (h >>> 5) % 50, H = y1 - y0 + l * 2; let y = (h % 997 + t * sp) % H; if (up) y = H - y; c.strokeStyle = 'rgba(255,255,255,' + (0.3 + (h % 5) * 0.12).toFixed(2) + ')'; c.lineWidth = 0.8 + (h >>> 3) % 3; c.beginPath(); c.moveTo(x0 + (h >>> 7) % w, y0 + y - l * 2); c.lineTo(x0 + (h >>> 7) % w, y0 + y - l); c.stroke(); } c.restore(); };
  const pw17wRopeTo = (v, a, b, tight) => { const c = v.ctx, d = Math.hypot(a[0] - b[0], a[1] - b[1]), sag = tight ? 0 : Math.max(0, 92 - d) * 0.4; for (const [lw, col] of [[3.4, '#3a2620'], [2.1, tight ? '#ffb45a' : '#e0b46c']]) { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag, b[0], b[1]); c.stroke(); } };
  const pw17wFruit = (v, x, y, t, k = 'banana') => { v.ctx.save(); v.ctx.translate(x, y + Math.sin(t * 3 + x)); v.ctx.scale(0.62, 0.62); PICKUP_ART[k](v.ctx, t); v.ctx.restore(); };
  const pw17wOver = (v, t) => { // over the falls. The view is 800 px wide from x 250, its top is height h1
    const c = v.ctx, S = pw17wS, top = 2790, X = x => (x - 250) * S, Y = h => (top - h) * S + 8, k = v.seg, E = v.ease.inOut;
    c.drawImage(pw17wBack('gorge', 'w17gorge'), 0, 0, 320, 180); pw17wWater(v, t, X(505), X(1000), 0, 180); pw17wSpr('nose', 200, 380, 100, 40, VFALL_ART.nose(164, 330))(c, X(774), Y(2702)); c.drawImage(pw17wRock('wallA', 250, top + 20, 520), 0, 0, 320, 208);
    pw17wVine(1, 100, 230)(c, X(380), Y(2560)); pw17wVine(2, 104, 280)(c, X(722), Y(2690)); for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(255,255,255,0.8)'; v.circle(X(690 + i * 21), Y(2704) - Math.abs(Math.sin(t * 8 + i * 2)) * 4, 3 + i % 3); c.fill(); }
    const L = 88, bo = [X(462), Y(2585 - 175 * (1 - E(k(t, 0, 0.9)) * 0.65))], P0 = [X(410), Y(2400 + 105 * E(k(t, 0, 0.9)))]; let pip, tight = 0, st = 'climb'; const end = [X(752), Y(2470)];
    if (t < 1) pip = P0; else if (t < 3.1) { const u = t - 1, a = u < 0.35 ? v.lerp(-0.55, -0.35, u / 0.35) : -0.35 * Math.cos((u - 0.35) * 2.2) + 1.42 * E(k(u, 0.5, 2.1)) * (0.25 + 0.75 * k(u, 1, 2.1)); tight = 1; st = 'hang'; const w = [bo[0] + Math.sin(a) * L, bo[1] + Math.cos(a) * L], m = E(k(u, 0, 0.35)); pip = [v.lerp(P0[0], w[0], m), v.lerp(P0[1], w[1], m)]; const e = E(k(u, 1.85, 2.1)); pip = [v.lerp(pip[0], end[0], e), v.lerp(pip[1], end[1], e)]; } else pip = [end[0] + 6 * k(t, 3.1, 4), end[1] - 34 * E(k(t, 3.2, 4.1))];
    for (const [i, x, h, f] of [[0, 560, 2392], [1, 610, 2385], [2, 660, 2402], [3, 585, 2340, 'mango']]) if (!(t > 1.9 + i * 0.22)) pw17wFruit(v, X(x), Y(h), t, f); else v.sparkle(X(x), Y(h), k(t, 1.9 + i * 0.22, 2.4 + i * 0.22), '#ffe27a', 5);
    pw17wRopeTo(v, [bo[0], bo[1]], [pip[0], pip[1]], tight); v.hero(1, bo[0], bo[1] + 11, { s: 0.8, face: 1, mood: tight ? 'grit' : null, shadow: false, air: false, pose: tight ? 'hang' : 'climb' }); v.hero(0, pip[0], pip[1] + 11, { s: 0.8, face: 1, rot: st === 'hang' ? v.clamp((bo[0] - pip[0]) * 0.008, -0.8, 0.8) : 0, mood: st === 'hang' ? 'wow' : t > 3.1 ? 'joy' : null, shadow: false, air: false, pose: st === 'hang' ? 'hang' : 'climb' });
    if (tight) { c.strokeStyle = v.c.bo; c.lineWidth = 1.6; for (let i = 0; i < 4; i++) { const a = 0.785 + i * 1.571; c.beginPath(); c.arc(bo[0], bo[1] + 1, 16 + Math.sin(t * 16), a - 0.3, a + 0.3); c.stroke(); } if (t > 1.2 && t < 2.8) v.bubble('Got you!', bo[0], bo[1] - 20); }
  };
  const pw17wToad = (v, t) => { // up the chimney, the water and Old Croak right behind
    const c = v.ctx, u = t - pw17wCut.a, S = pw17wS, up = u * 34, k = v.seg; c.drawImage(pw17wBack('cave', 'w17cave'), 0, 0, 320, 180); c.fillStyle = 'rgba(8,30,44,0.25)'; c.fillRect(0, 0, 320, 180); const im = pw17wRock('wallB', 160, 6300, 640); c.drawImage(im, 0, -76 + up, 320, 256);
    pw17wVine(3, 110, 400)(c, 152, -60 + up); pw17wVine(4, 104, 210, 1)(c, 98, 30 + up);
    const wy = 176 - 16 * v.ease.out(k(u, 0, 0.6)) + Math.sin(u * 3) * 2, lick = k(u, 0.9, 1.7), out = lick <= 0 || lick >= 1 ? 0 : lick < 0.25 ? lick / 0.25 : lick < 0.6 ? 1 : 1 - (lick - 0.6) / 0.4, px = 166, py = 50 - Math.sin(u * 5) * 2, bx = 184, by = 80 - Math.sin(u * 5 + 1) * 2 + (out > 0.9 ? 3 : 0);
    c.save(); c.translate(150, wy + 2); c.scale(0.4, 0.4); vfallToadArt({ t, open: 0.15 + out * 0.8, look: [0.3, -1] }, c); c.restore(); if (out > 0) { const tx = v.lerp(150, bx, out), ty = v.lerp(wy - 16, by + 8, out); for (const [lw, col] of [[8, '#7a1f4a'], [5.4, '#ff7fa8']]) { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(150, wy - 14); c.quadraticCurveTo(140, (wy + ty) / 2, tx, ty); c.stroke(); } c.fillStyle = '#ff9fc0'; v.circle(tx, ty, 5); c.fill(); }
    c.fillStyle = 'rgba(70,170,188,0.72)'; c.beginPath(); c.moveTo(60, 180); for (let x = 60; x <= 256; x += 6) c.lineTo(x, wy + 6 + Math.sin(x * 0.12 + t * 6) * 2); c.lineTo(256, 180); c.fill(); c.strokeStyle = '#eafffb'; c.lineWidth = 2; c.beginPath(); for (let x = 60; x <= 256; x += 6) c.lineTo(x, wy + 6 + Math.sin(x * 0.12 + t * 6) * 2); c.stroke();
    pw17wRopeTo(v, [px, py], [bx, by], out > 0.9); const sc = { s: 0.8, shadow: false, air: false, pose: 'climb' }; v.hero(0, px, py + 11, Object.assign({ face: 1, mood: 'grit' }, sc)); v.hero(1, bx, by + 11, Object.assign({ face: -1, mood: out > 0 ? 'scared' : 'grit' }, sc)); if (u < 1) v.bubble('Climb!', px, py - 20);
  };
  const pw17wSky = (v, t) => { // out of the spout, and down on two big leaves
    const c = v.ctx, u = t - pw17wCut.b, k = v.seg, rise = v.ease.out(k(u, 0, 0.55)), fall = k(u, 0.6, 1.5); c.drawImage(pw17wBack('summit', 'w17summit'), 0, 0, 320, 180); const top = v.lerp(190, 66, rise) + fall * 170; if (top < 180) { pw17wWater(v, t, 138, 182, top, 180, 1); for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(255,255,255,0.9)'; v.circle(160 + Math.sin(i * 2.3 + t * 9) * 26, top + Math.cos(i * 3 + t * 8) * 6, 7 + i % 3 * 2); c.fill(); } }
    for (const id of [0, 1]) { const s = id ? 1 : -1, x = 160 + s * (14 + fall * 74), y = v.lerp(170, 48, rise) + fall * 26 + Math.sin(t * 3 + id) * 3, r = s * fall * 0.12; if (u > 0.6) { c.save(); c.translate(x, y - 22); c.rotate(r); pw17wSpr('leaf', 130, 64, 65, 48, VFALL_ART.leafwing)(c, 0, 0, 0.55); c.restore(); } v.hero(id, x, y + 11, { s: 0.8, face: s, mood: 'joy', shadow: false, pose: u < 0.6 ? 'cheer' : 'hang', rot: u < 0.6 ? s * u * 9 : r }); }
    if (u < 0.9) v.label('WHOOOSH!', 160, 160, 20, '#ffffff');
  };
  definePreview('Waterfall Climb', {
    blurb: 'Two climbers, one rope, and the biggest waterfall in the jungle. Swing each other across, and whatever you do, do not wake the toad.',
    loop: 8, still: 2.75,
    draw(v, t) {
      const { a, b } = pw17wCut; if (t < a) pw17wOver(v, t); else if (t < b) pw17wToad(v, t); else pw17wSky(v, t);
      const f = Math.max(...[a, b].map(q => 1 - Math.min(1, Math.abs(t - q) / 0.14)), 1 - v.seg(t, 0, 0.15), v.seg(t, 7.8, 8)); if (f > 0) { v.ctx.fillStyle = 'rgba(234,250,250,' + f.toFixed(3) + ')'; v.ctx.fillRect(0, 0, v.W, v.H); }
    },
  });
  // ----- END 17-3 Waterfall Climb preview -----
  //
  // ----- BEGIN 17-4 Vine Swing preview -----
  // A race from vine to vine: both swing, let go and catch the next one; Bo flies off the gold vine first and wins.
  const pw17vV = [[62, 14, 74], [232, 6, 82], [406, 10, 84]], pw17vG = 560, pw17vSw = 0.95, pw17vFl = 0.6;
  const pw17vBack = (key, k) => pw17Pic('vine' + key, 640, 180, c => { c.scale(1 / 3, 1 / 3); const w = 1920, S = SCENES.w17canopy; if (k < 0) return S.sky(c, w, 540, Brush.rng(3)); S.layers[k].paint(c, w, 540, Brush.rng(101 + k * 37), (x, half, fn) => Brush.wrap(w, x, half, fn)); });
  // where a racer is, u seconds into the race: on vine i at angle a, or flying
  const pw17vAt = (u, id) => {
    const step = pw17vSw + pw17vFl, i = Math.min(2, Math.floor(u / step)), k = u - i * step, [x, y, L] = pw17vV[i], A = 0.95;
    if (k < pw17vSw) { const a = -A * Math.cos(Math.max(0, k) / pw17vSw * Math.PI); return { i, a, x: x + Math.sin(a) * L, y: y + Math.cos(a) * L, rot: -a }; }
    const x0 = x + Math.sin(A) * L, y0 = y + Math.cos(A) * L; if (i === 2) { const q = (k - pw17vSw) / 0.85; return q < 1 ? { fly: 1, x: x0 + (pw17vG + 18 - x0) * q, y: y0 + (124 - y0) * q - 150 * q * (1 - q), rot: q * 6.283 } : { land: q - 1, x: Math.min(pw17vG + (id ? 62 : 30), pw17vG + 18 + (q - 1) * 70), y: 124, rot: 0 }; }
    const n = pw17vV[i + 1], x1 = n[0] - Math.sin(A) * n[2], y1 = n[1] + Math.cos(A) * n[2], q = (k - pw17vSw) / pw17vFl; return { fly: 1, x: x0 + (x1 - x0) * q, y: y0 + (y1 - y0) * q - 100 * q * (1 - q), rot: 0.3 };
  };
  definePreview('Vine Swing', {
    blurb: 'Race through the treetops from vine to vine. Let go on the way up, then fly over the gorge to the drum!',
    loop: 7, still: 3.5,
    draw(v, t) {
      const ctx = v.ctx, P = VINE_LOOKS.day, us = [Math.max(0, t - 0.75), Math.max(0, t - 0.4)], at = us.map(pw17vAt), cam = v.clamp ? v.clamp(Math.max(at[0].x, at[1].x) - 150, 0, 330) : Math.min(330, Math.max(0, Math.max(at[0].x, at[1].x) - 150));
      ctx.drawImage(pw17vBack('sky', -1), 0, 0, 960, 540, 0, 0, 320, 180); for (const [k, par] of [[0, 0.1], [1, 0.25], [2, 0.5]]) ctx.drawImage(pw17vBack(k, k), cam * par * 3, 0, 960, 540, 0, 0, 320, 180);
      ctx.save(); ctx.translate(-cam, 0); ctx.fillStyle = P.water[1]; ctx.fillRect(cam, 166, 320, 14); ctx.fillStyle = P.water[0]; ctx.fillRect(cam, 166, 320, 2.4);
      // the trees with their boughs, then the far side with the drum
      for (const [x, f] of [[147, 0], [330, 1]]) { ctx.save(); ctx.translate(x, -20); ctx.scale(0.26, 0.26); ctx.drawImage(pw17Pic('vtrunk' + f, 180, 1150, c => { c.translate(90, 0); VART.trunk(P, f)(c); }), -90, 0, 180, 1150); ctx.restore(); ctx.lineCap = 'round'; for (const s of [-1, 1]) for (const [w, c, o] of [[9, Brush.dark(P.trunk, 0.5), 1], [7, P.trunk, 0], [2, Brush.lite(P.trunk, 0.25), -2]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x + s * 8, 36 + o); ctx.quadraticCurveTo(x + s * 40, 14 + o, x + s * 92, 7 + o); ctx.stroke(); } }
      ctx.save(); ctx.translate(pw17vG, 124); ctx.scale(0.24, 0.24); ctx.drawImage(pw17Pic('vgoal', 880, 680, c => { c.translate(60, 310); VART.goal(P)(c); }), -60, -310, 880, 680); ctx.restore();
      pw17vV.forEach(([x, y, L], i) => { const on = at.findIndex(q => q.i === i), a = on >= 0 ? at[on].a : 0.05 * Math.sin(t * 2 + i), gold = i === 2, mx = x + Math.sin(a * 0.8) * L * 0.5, my = y + Math.cos(a * 0.8) * L * 0.5; ctx.lineCap = 'round'; for (const [c, w] of gold ? [['#7a4a12', 4.4], ['#ffc53d', 2.8]] : [[P.vine[0], 3.4], [P.vine[1], 2]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(mx, my, x + Math.sin(a) * (L + 12), y + Math.cos(a) * (L + 12)); ctx.stroke(); } for (let k = 1; k < 5; k++) { ctx.fillStyle = gold ? '#ffe27a' : P.leaf[2]; ctx.beginPath(); ctx.ellipse(x + Math.sin(a) * L * k / 5 + (k & 1 ? 3 : -3), y + Math.cos(a) * L * k / 5, 3, 1.6, k & 1 ? 0.6 : -0.6, 0, 6.3); ctx.fill(); } });
      for (const [x, y] of [[132, 30], [148, 25], [164, 28], [304, 26], [320, 22], [336, 26]]) if (Math.max(at[0].x, at[1].x) < x) { ctx.save(); ctx.translate(x, y + 34 + Math.sin(t * 4 + x) * 1.5); ctx.scale(0.55, 0.55); PICKUP_ART.banana(ctx, 0); ctx.restore(); }
      at.forEach((q, id) => { const win = q.land !== undefined && id === 1; v.hero(id, q.x, q.y + (q.land !== undefined ? 0 : 15) + (win && q.land > 0.7 ? v.hop(v.phase(t, 0.5), 9) : 0), { s: 0.8, rot: q.rot || 0, face: 1, mood: win ? 'joy' : q.fly ? 'wow' : 'grit', shadow: q.land !== undefined }); if (q.fly && !q.i) v.sparkle(q.x - 10, q.y, v.phase(t, 0.3), '#fff6a0', 5); });
      ctx.restore(); const T1 = 0.4 + 3 * pw17vSw + 2 * pw17vFl + 0.85; if (t > T1 + 0.3) { v.confetti(300 + pw17vG - cam - 290, 90, v.seg(t, T1 + 0.3, 6.8)); v.label('Bo wins!', 160, 44, 18, v.c.bo); } else if (t < 1.6) v.label('Let go on the way up!', 160, 168, 12, '#fff6a0');
      const fade = Math.max(v.seg(t, 6.7, 7), 0.6 * (1 - v.seg(t, 0, 0.2))); if (fade > 0) { ctx.fillStyle = 'rgba(217,243,196,' + fade.toFixed(3) + ')'; ctx.fillRect(0, 0, v.W, v.H); }
    },
  });
  // ----- END 17-4 Vine Swing preview -----
  //
}
