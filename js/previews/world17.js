/* Pip & Bo - Level previews for World 17 Jungle Jamboree (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw17. The whole file is skipped when the preview engine isn't loaded yet. */
'use strict';

if (typeof definePreview === 'function') {
  // ----- BEGIN 17-1 Temple Doors preview -----
  // Bo holds the stone and Pip runs in through the jaws; then the serpent comes, and both of them run for it.
  const pw17Pics = new Map();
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
  // Top-down river: Pip paddles at the bow, Bo pokes a branch jam out of the way, they scoop up a mango,
  // Bo bails a splash out, and they drift into the party pool.
  const pw17rCX = 160, pw17rCY = 124;
  // how fast the river slides past at time t (the canoe stops at the jam and in the pool)
  const pw17rSpeed = t => (t < 1.7 ? 52 : t < 2.05 ? 52 * (1 - (t - 1.7) / 0.35) : t < 2.7 ? 0 : t < 3.0 ? 52 * (t - 2.7) / 0.3 : t < 4.7 ? 52 : t < 5.4 ? 52 * (1 - (t - 4.7) / 0.7) : 0);
  const pw17rScroll = t => { let s = 0; const n = Math.ceil(t * 16), h = t / Math.max(1, n); for (let k = 0; k < n; k++) s += pw17rSpeed((k + 0.5) * h) * h; return s; };
  const pw17rJamS = 60 - pw17rScroll(2.05), pw17rFruitS = 98 - pw17rScroll(3.9);
  const pw17rBankX = (v, y, S, side, pool) => {
    const u = y - S, wob = Math.sin(u / 23 + side * 1.7) * 6 + Math.sin(u / 9 + side) * 2;
    return pw17rCX + side * (74 + pool * 70) + wob;
  };
  const pw17rLeaf = (v, x, y, r, col) => { const ctx = v.ctx; ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.62, 0.6, 0, Math.PI * 2); ctx.fill(); };
  const pw17rBranch = (v, x, y, rot) => {
    const ctx = v.ctx; ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = '#6b4424'; v.rr(-17, -3.5, 34, 7, 3.5); ctx.fill();
    ctx.fillStyle = '#8a5a30'; v.rr(-15, -2.5, 30, 2.5, 1.2); ctx.fill();
    ctx.strokeStyle = '#6b4424'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(6, -2); ctx.lineTo(12, -9); ctx.moveTo(-8, 2); ctx.lineTo(-13, 8); ctx.stroke();
    pw17rLeaf(v, 13, -10, 4.5, '#3e9a4a'); pw17rLeaf(v, -14, 9, 4, '#4fb35a');
    ctx.restore();
  };
  const pw17rMango = (v, x, y, bob) => {
    const ctx = v.ctx;
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(x, y + 4, 10, 3.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.ellipse(x, y + bob, 6.5, 5.5, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff6f3c'; ctx.beginPath(); ctx.ellipse(x + 2, y + 1.5 + bob, 3.5, 3, 0.4, 0, Math.PI * 2); ctx.fill();
    pw17rLeaf(v, x - 3, y - 6 + bob, 3, '#3e9a4a');
  };
  const pw17rCanoe = (v, x, y, rock) => {
    const ctx = v.ctx; ctx.save(); ctx.translate(x, y); ctx.rotate(rock);
    ctx.fillStyle = 'rgba(20,60,90,0.25)'; ctx.beginPath(); ctx.ellipse(3, 5, 16, 46, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a4f22'; ctx.beginPath(); ctx.moveTo(0, -46); ctx.quadraticCurveTo(19, -20, 15, 22); ctx.quadraticCurveTo(10, 44, 0, 46);
    ctx.quadraticCurveTo(-10, 44, -15, 22); ctx.quadraticCurveTo(-19, -20, 0, -46); ctx.fill();
    ctx.fillStyle = '#c98a4b'; ctx.beginPath(); ctx.moveTo(0, -40); ctx.quadraticCurveTo(14, -18, 11, 20); ctx.quadraticCurveTo(7, 38, 0, 40);
    ctx.quadraticCurveTo(-7, 38, -11, 20); ctx.quadraticCurveTo(-14, -18, 0, -40); ctx.fill();
    ctx.fillStyle = '#8a4f22'; ctx.fillRect(-12, -2, 24, 3);
    ctx.restore();
  };
  definePreview('River Rapids Canoe', {
    blurb: 'Share a canoe down the jungle river: one paddles, one bails and pokes logs.',
    loop: 6.2,
    still: 2.45,
    draw(v, t) {
      const ctx = v.ctx, S = pw17rScroll(t), pool = v.ease.inOut(v.seg(t, 4.6, 5.4)), cx = pw17rCX, cy = pw17rCY;
      // jungle floor and the river
      ctx.fillStyle = '#2f7a3a'; ctx.fillRect(0, 0, v.W, v.H);
      ctx.fillStyle = '#3f9b4a';
      for (let k = 0; k < 10; k++) { const yy = ((k * 42 + S) % 420) - 30; v.circle(v.rand(k) * 60 + 4, yy, 14 + v.rand(k + 50) * 8); ctx.fill(); v.circle(v.W - v.rand(k + 9) * 60 - 4, yy + 13, 14 + v.rand(k + 70) * 8); ctx.fill(); }
      ctx.fillStyle = '#d9b77a';
      for (const side of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(cx, -4);
        for (let y = -4; y <= v.H + 4; y += 9) ctx.lineTo(pw17rBankX(v, y, S, side, pool) + side * 6, y);
        ctx.lineTo(cx, v.H + 4); ctx.closePath(); ctx.fill();
      }
      const wg = ctx.createLinearGradient(cx - 90, 0, cx + 90, 0);
      wg.addColorStop(0, '#3fa7c9'); wg.addColorStop(0.5, '#56c3e0'); wg.addColorStop(1, '#3fa7c9');
      ctx.fillStyle = wg; ctx.beginPath();
      for (let y = -4; y <= v.H + 4; y += 9) ctx.lineTo(pw17rBankX(v, y, S, -1, pool), y);
      for (let y = v.H + 5; y >= -4; y -= 9) ctx.lineTo(pw17rBankX(v, y, S, 1, pool), y);
      ctx.closePath(); ctx.fill();
      // current streaks
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      for (let k = 0; k < 12; k++) {
        const yy = ((k * 37 + S * 1.15) % 444) - 30, xx = cx + (v.rand(k + 200) - 0.5) * 120;
        ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + 8 + v.rand(k + 300) * 6); ctx.stroke();
      }
      // party pool: lily pads, flowers and a capybara on the bank
      if (pool > 0) {
        ctx.save(); ctx.globalAlpha *= pool;
        for (const [px, py] of [[62, 40], [262, 70], [86, 150], [244, 156]]) { v.fillCircle(px, py, 9, '#5cbf5c'); v.fillCircle(px + 4, py - 3, 3, '#ff8fc7'); }
        ctx.fillStyle = '#a97a4a'; ctx.beginPath(); ctx.ellipse(286, 112, 15, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(298, 104, 8, 7, 0, 0, Math.PI * 2); ctx.fill();
        v.fillCircle(300, 102, 1.4, v.c.ink);
        ctx.restore();
      }
      // the branch jam: two branches across the river, poked apart at 2.45
      const jy = pw17rJamS + S, fly = v.ease.out(v.seg(t, 2.45, 3.1));
      if (jy > -30 && jy < v.H + 30 && fly < 1) {
        ctx.save(); ctx.globalAlpha *= 1 - v.seg(t, 2.8, 3.1);
        pw17rBranch(v, cx - 18 - fly * 70, jy - fly * 10, 0.15 - fly * 1.2);
        pw17rBranch(v, cx + 20 + fly * 70, jy + 4 - fly * 6, -0.2 + fly * 1.3);
        ctx.restore();
      }
      // the mango, scooped up at 3.55
      const fy = pw17rFruitS + S;
      if (t < 3.9 && fy > -20) pw17rMango(v, cx + 2, fy, Math.sin(t * 6) * 1.2);
      // the canoe and its crew
      const rock = Math.sin(t * 5) * 0.03 + (t > 4.1 && t < 4.4 ? Math.sin((t - 4.1) * 30) * 0.05 : 0);
      pw17rCanoe(v, cx, cy, rock);
      const party = t > 5.2, hopP = party ? v.hop(v.phase(t, 0.5), 7) : 0, hopB = party ? v.hop(v.phase(t, 0.5, 0.25), 7) : 0;
      // (seats as in the game: the bailer, Bo, at the bow; the paddler, Pip, at the stern) Pip's paddle: a stroke on alternating sides until the pool
      const strokeK = v.phase(t, 0.8), side = strokeK < 0.5 ? -1 : 1, sk = (strokeK % 0.5) * 2, paddling = t < 4.8 && !(t > 2.0 && t < 2.75);
      if (paddling) {
        const px = cx + side * 20, py = cy + 20 + sk * 22;
        v.line(cx + side * 6, cy + 12, px, py, '#7a4a20', 3);
        ctx.fillStyle = '#c8873e'; ctx.beginPath(); ctx.ellipse(px, py, 3.5, 7, 0, 0, Math.PI * 2); ctx.fill();
        if (sk > 0.3) { ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(px, py + 9, 4 + sk * 4, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke(); }
      }
      v.hero(0, cx, cy + 28 + hopP, { s: 0.62, face: paddling ? side : 1, mood: party || (t > 3.9 && t < 4.3) ? 'joy' : 'happy', shadow: false });
      // Bo's oar: aims at the jam and pokes it, later the bucket bails a splash
      const aim = v.seg(t, 1.75, 2.05), jab = t > 2.3 && t < 2.6 ? Math.sin(v.seg(t, 2.3, 2.6) * Math.PI) : 0;
      if (aim > 0 && t < 2.75) {
        const ox = cx - 10, oy = cy - 30, tx = cx - 22, ty = pw17rJamS + pw17rScroll(2.05) + 4;
        const len = Math.hypot(tx - ox, ty - oy), reach = 0.72 + jab * 0.3, ux = (tx - ox) / len, uy = (ty - oy) / len;
        ctx.save(); ctx.setLineDash([3, 4]); ctx.globalAlpha *= 0.85 * aim; v.line(ox, oy, tx, ty, v.c.gold, 1.6); ctx.restore();
        v.line(ox, oy, ox + ux * len * reach, oy + uy * len * reach, '#7a4a20', 3);
        ctx.fillStyle = '#c8873e'; v.circle(ox + ux * len * reach, oy + uy * len * reach, 3.5); ctx.fill();
      }
      const bail = v.seg(t, 4.4, 4.95);
      v.hero(1, cx, cy - 18 + hopB, { s: 0.62, face: bail > 0 && bail < 1 ? 1 : -1, mood: party ? 'joy' : t > 2.4 && t < 2.9 ? 'wow' : 'happy', shadow: false });
      if (bail > 0 && bail < 1) {
        const bx = cx + 14 + bail * 8, by = cy - 22 - Math.sin(bail * Math.PI) * 10;
        ctx.fillStyle = '#5a6478'; v.rr(bx - 6, by - 6, 12, 11, 3); ctx.fill(); ctx.fillStyle = '#d0d6e4'; v.rr(bx - 5, by - 5, 10, 9, 2.5); ctx.fill();
        ctx.fillStyle = '#e8f8ff';
        for (let q = 0; q < 5; q++) { const k = v.seg(bail, 0.4 + q * 0.05, 1); if (k > 0 && k < 1) { v.circle(bx + 6 + k * 40 + q * 3, by - 6 - Math.sin(k * Math.PI) * 18 + q, 2.8); ctx.fill(); } }
      }
      // a splash comes over the side just before the bail
      const sp = v.seg(t, 4.1, 4.4);
      if (sp > 0 && sp < 1) for (let q = 0; q < 6; q++) v.fillCircle(cx - 20 + q * 3 + sp * 12, cy - 4 - Math.sin(sp * Math.PI) * (10 + q * 2), 2, 'rgba(255,255,255,0.9)');
      // little moments: Poke!, +1 fruit, Yay!
      if (t > 2.4 && t < 3.1) { v.puff(cx, pw17rJamS + pw17rScroll(2.05), v.seg(t, 2.4, 2.9)); v.pill('Poke!', cx - 54, 70, { size: 10, bg: v.c.bo }); }
      if (t > 3.9 && t < 4.6) { const k = v.seg(t, 3.9, 4.6); v.sparkle(cx + 2, cy - 44, k, '#fff', 9); v.pill('+1 fruit', cx + 38, cy - 50 - k * 10, { size: 10, bg: v.c.pip }); }
      // water meter on Bo's side
      const water = t < 4.1 ? 0.2 : t < 4.4 ? 0.2 + v.seg(t, 4.1, 4.4) * 0.45 : 0.65 - v.seg(t, 4.5, 4.95) * 0.55;
      ctx.fillStyle = 'rgba(28,26,54,0.7)'; v.rr(8, v.H - 22, 86, 14, 7); ctx.fill();
      v.text('water', 12, v.H - 15, 8, '#fff', 'left', true);
      ctx.fillStyle = water > 0.5 ? '#ff9a4a' : '#56c3e0'; v.rr(40, v.H - 19, 51 * water, 8, 4); ctx.fill();
      if (party) {
        const k = v.seg(t, 5.2, 6.2);
        v.confetti(cx, cy - 30, k, 22);
        v.heart(cx - 34, cy - 40 - k * 16, 6); v.heart(cx + 34, cy - 30 - k * 20, 5, '#ffd34d');
        v.label('Yay!', cx, 26, 20, v.c.gold);
      }
      // fade at the seam
      const fade = Math.max(v.seg(t, 5.95, 6.2), 1 - v.seg(t, 0, 0.2));
      if (fade > 0) { ctx.fillStyle = 'rgba(20,50,30,' + fade.toFixed(3) + ')'; ctx.fillRect(0, 0, v.W, v.H); }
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
