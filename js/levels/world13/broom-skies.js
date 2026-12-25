/* Pip & Bo - 13-4 Broomstick Race, the five places behind the race (js/backdrop.js scenes), drawn with the pen:
     spooktown the village and the castle on its rock at the last of the sunset (also the loading picture of World 13)
     spookwood old trunks in moonlit mist    spookcastle the ruin, seen from its own yard
     spookstorm thunderheads from above, lit from inside when SPOOK.flash is up    spookmoon the moon behind the village at midnight
   Painters they share: GBHsky (graveyard-bone-skies.js), SPOOK and HOLLOW (spooky-drawn.js). */
'use strict';

/* ---------- 1 the village ---------- */
Backdrop.scene('spooktown', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#202c38'], [0.3, '#4a565c'], [0.55, '#92806c'], [0.76, '#cc9058'], [1, '#f0c280']], { stars: 60, moon: [740, 120, 46, '#f4e2b4'], seed: 4, streaks: 5 }); },
  clouds: { n: 6, y: [90, 260], w: [130, 330], pal: { lite: '#ecd0a4', mid: '#a48a78', dark: '#5e595c' }, speed: 5, par: 0.03 },
  layers: [
    { par: 0.06, w: 1.6, blur: 0.8, tall: 60, paint(c, w, h, R, p) { Brush.range(c, w, h, { base: 400, amp: 70, n: 8, col: '#7c6c62', lite: '#a88c72', dark: '#5a5250', haze: '#d8a474', seed: 3 });
      // the castle on its rock
      p(w * 0.62, 220, X => { GBHart.pen(q => { q.save(); q.translate(X, 0); GBHart.form(q, HOLLOW.path([[-236, 430], [-176, 400, -160, 366], [-138, 356], [-120, 316], [-104, 306], [-98, 278], [-20, 270, 92, 276], [102, 304], [122, 316], [130, 350], [156, 362], [170, 396, 226, 430]]), '#6c5c52', { w: 1.2, size: [16, 60], a: 0.4, ang: 1.2, turn: 0.4 }); Quill.lines(q, [[-98, 280, -92, 316, -118, 352, -112, 380], [-60, 284, -70, 330, -98, 360, -104, 410], [-26, 284, -20, 320, -44, 366, -40, 420], [56, 284, 66, 330, 58, 360, 88, 420], [92, 282, 88, 320, 112, 352, 116, 400], [16, 286, 22, 330, 4, 366, 18, 412]], 1.2, 'rgba(40,28,28,0.4)', { smooth: true, a: 0.2, b: 0.5 }); q.restore(); })(c); GBHsky.keep(c, X, 276, 176, '#645850', '#ffd68a', 3); }); } },
    { par: 0.15, w: 1.7, blur: 0.5, tall: 60, paint(c, w, h, R, p) { const f = Brush.ridge(7, w, 392, 22, 3); SPOOK.skyline(c, w, f, R, p, { n: 34, h: [44, 92], cols: ['#6c5c50', '#786450', '#5e5450'], rim: 'rgba(255,200,140,0.5)', win: '#ffd07a', lit: 52 }); Brush.hill(c, w, h, f, { top: '#706050', bot: '#947452', rim: '#dca86c', seed: 3 }); } },
    { par: 0.3, w: 1.9, tall: 90, paint(c, w, h, R, p) {
      const f = Brush.ridge(23, w, 432, 18, 3); for (let i = 0; i < 11; i++) { const x = (i + R(0.2, 0.8)) / 11 * w, hh = R(110, 170), q = R.int(0, 99); p(x, 90, X => (i % 4 === 3 ? SPOOK.tree(c, X, f(x) + 8, hh * 1.1, q, { col: '#4a3c34', leaf: i % 8 === 3 ? '#a8622e' : null }) : SPOOK.house(c, X, f(x) + 10, hh * R(0.52, 0.66), hh, { seed: q, wall: R.pick(['#a4886a', '#94795e', '#ab9070']), roof: R.pick(['#5a4a42', '#6b4c3e', '#4c4a48']), rim: null }))); }
      for (let i = 0; i < 5; i++) { const x = (i + 0.5) / 5 * w + R(-60, 60); p(x, 90, X => SPOOK.fence(c, X - 80, X + 80, f(x) + 12, 24, i + 3)); }
      Brush.hill(c, w, h, f, { top: '#66603e', bot: '#5a4838', rim: '#cc9c5c', tex: 'grass', seed: 5 }); for (let i = 0; i < 14; i++) { const x = R(0, w); p(x, 20, X => SPOOK.pumpkin(c, X, f(x) + R(2, 12), R(6, 11), { face: i % 5, seed: i })); } } },
  ],
  live(t, k, at) { if (k === 0) for (let i = 0; i < 9; i++) { const q = at((i * 190 + t * (14 + i % 3 * 5)) % 1500, 120 + (i * 47) % 130 + Math.sin(t + i) * 9); if (q.on) SPOOK.patch.bat(q.x, q.y, 6 + i % 3, t * 0.7 + i * 0.31); } },
  front: [{ par: 1.45, w: 3, blur: 2.4, paint(c, w, h, R, p) { for (let i = 0; i < 4; i++) { const x = (i + R(0.2, 0.8)) / 4 * w; p(x, 140, X => { SPOOK.fence(c, X - 110, X + 110, h + 26, 62, i + 1); SPOOK.pumpkin(c, X + 60, h + 2, 30, { face: i % 5, seed: i + 2 }); }); } } }],
});

/* ---------- 2 the wood ---------- */
Backdrop.scene('spookwood', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#181f1c'], [0.36, '#37463a'], [0.7, '#76865e'], [1, '#ccca92']], { stars: 40, moon: [700, 150, 58, '#f2ecc4'], seed: 6, streaks: 4 }); },
  layers: [
    { par: 0.08, w: 1.6, blur: 1.1, tall: 420, paint(c, w, h, R, p) {
      for (let i = 0; i < 15; i++) { const x = (i + R(0, 0.8)) / 15 * w, W2 = R(18, 38), lean = R(-20, 20); p(x, 90, X => GBHart.pen(q => { const col = ['#66755c', '#74806a', '#5e6c58'][i % 3]; QB.limb(q, [X, 470, X + lean * 0.4, 200, X + lean, -440], W2, W2 * 0.7, col, i + 3, { gnarl: 0.6, flare: 0.8 }); for (const [y, e] of [[-120 - i * 9, 1], [40 - i * 7, -1]]) QB.limb(q, [X + lean * 0.6, y, X + e * 40, y - 34, X + e * 84, y - 40], W2 * 0.34, 3, col, i + e + 9, { gnarl: 1.2 }); })(c)); }
      Brush.hill(c, w, h, Brush.ridge(5, w, 424, 16, 3), { top: '#8a986c', bot: '#a4ae80', rim: '#d8d8a4', seed: 2 }); } },
    { par: 0.2, w: 1.8, blur: 0.4, tall: 460, paint(c, w, h, R, p) {
      const f = Brush.ridge(15, w, 438, 18, 3); for (let i = 0; i < 9; i++) { const x = (i + R(0.1, 0.9)) / 9 * w, q = R.int(1, 90), W2 = R(36, 58); p(x, 160, X => GBHart.pen(g => HOLLOW.trunk(g, X, f(x) + 14, W2, -462, ['#5e5a48', '#665e4a', '#545242'][i % 3], q, { moss: '#76834a', burr: 2 }))(c)); }
      for (let i = 0; i < 26; i++) { const x = R(0, w); p(x, 60, X => Brush.fern(c, X, f(x) + 8, R(26, 54), { leaf: R.pick(['#6a7844', '#7c8650', '#5c6c40']) }, i)); } Brush.hill(c, w, h, f, { top: '#66744a', bot: '#4a563a', rim: '#c4c888', tex: 'grass', seed: 4 }); } },
    { par: 0.42, w: 2, tall: 480, paint(c, w, h, R, p) {
      const f = Brush.ridge(35, w, 474, 18, 3); for (let i = 0; i < 6; i++) { const x = (i + R(0.1, 0.9)) / 6 * w, q = R.int(1, 90); p(x, 240, X => (i % 2 ? SPOOK.tree(c, X, f(x) + 14, R(330, 460), q, { col: '#3a332a', face: i % 4 === 1 ? 2 : 0 }) : GBHart.pen(g => HOLLOW.trunk(g, X, f(x) + 18, R(54, 78), -482, '#443b2f', q, { moss: '#5f6e38', burr: 3 }))(c))); }
      for (let i = 0; i < 18; i++) { const x = R(0, w); p(x, 40, X => (i % 3 ? Brush.fern(c, X, f(x) + 8, R(28, 50), { leaf: R.pick(['#56663a', '#66763e']) }, i) : Brush.mushroom(c, X, f(x) + 6, R(16, 30), { cap: '#b06a3a' }, i))); } Brush.hill(c, w, h, f, { top: '#465430', bot: '#262c22', rim: '#a4a864', tex: 'grass', seed: 9 }); } },
  ],
  live(t, k, at) {
    ctx.globalCompositeOperation = 'lighter'; if (k === 0) for (let i = 0; i < 3; i++) { const g = ctx.createLinearGradient(700, 100, 300 - i * 130, 540); g.addColorStop(0, 'rgba(240,236,190,0)'); g.addColorStop(0.22, 'rgba(240,236,190,0.15)'); g.addColorStop(1, 'rgba(240,236,190,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(690, 120); ctx.lineTo(720, 180); ctx.lineTo(480 - i * 230, 560); ctx.lineTo(330 - i * 230, 560); ctx.fill(); }
    else for (let i = 0; i < 12; i++) { const q = at((i * 151 + Math.sin(t * 0.5 + i) * 40) % 1700, 250 + (i * 61) % 190 + Math.sin(t * 0.8 + i * 2) * 18); if (!q.on) continue; const a = 0.4 + 0.4 * Math.sin(t * 2 + i * 1.7); ctx.fillStyle = 'rgba(240,220,140,' + a * 0.22 + ')'; circle(q.x, q.y, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,244,190,' + a + ')'; circle(q.x, q.y, 1.9); ctx.fill(); }
  },
  front: [{ par: 1.5, w: 2.8, blur: 2.6, paint(c, w, h, R, p) { for (let i = 0; i < 5; i++) { const x = (i + R(0.2, 0.8)) / 5 * w; p(x, 130, X => { for (let k = 0; k < 7; k++) Brush.frond(c, X + (k - 3) * 6, h + 22, R(60, 104), -1.57 + (k - 3) * 0.3, R.pick(['#1e2418', '#262c1c', '#1a2016']), i + k); }); } } }],
});

/* ---------- 3 the castle ---------- */
Backdrop.scene('spookcastle', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#121a24'], [0.42, '#30404e'], [0.76, '#708286'], [1, '#ccd0bc']], { stars: 130, moon: [240, 120, 52, '#f2eed8'], seed: 8, streaks: 5 }); },
  clouds: { n: 6, y: [150, 330], w: [150, 360], pal: { lite: '#d2d4c8', mid: '#869298', dark: '#4a5862' }, speed: 6, par: 0.03 },
  layers: [
    { par: 0.06, w: 1.6, blur: 0.8, tall: 80, paint(c, w, h) { Brush.range(c, w, h, { base: 396, amp: 120, n: 7, col: '#64747a', lite: '#98a4a2', dark: '#4a5860', haze: '#b4beb4', snow: '#e8e8da', seed: 21 }); } },
    // the long wall with its towers, all on one hill
    { par: 0.16, w: 1.7, blur: 0.5, tall: 200, paint(c, w, h, R, p) {
      const f = Brush.ridge(9, w, 420, 16, 3), n = 8, W2 = w / n; for (let i = 0; i < n; i++) p((i + 0.5) * W2, W2 / 2 + 4, X => GBHart.pen(q => { const y = f((i + 0.5) * W2), s = '#74807e'; HOLLOW.masonry(q, X - W2 / 2 - 1, X + W2 / 2 + 1, y - 64, y + 50, 13, s, i + 20); for (let k = 0; k < 7; k++) { const x = X - W2 / 2 + (k + 0.2) * W2 / 7; HOLLOW.masonry(q, x, x + W2 / 7 * 0.6, y - 77, y - 64, 7, s, k + i); GBHart.ink(q, Quill.path(g => g.rect(x, y - 77, W2 / 7 * 0.6, 13)), 0.8); } Quill.lines(q, [[X - W2 / 2, y - 64, X + W2 / 2, y - 64]], 1, 'rgba(36,28,30,0.6)', { a: 0, b: 0 }); })(c));
      for (let i = 0; i < 8; i++) { const x = i * W2, hh = R(150, 320), ww = R(44, 74); p(x, 60, X => GBHart.pen(q => { const cone = i % 3 === 0, y = f(x) - (cone ? Math.min(hh, 235) : hh), s = '#7a8682'; HOLLOW.masonry(q, X - ww / 2, X + ww / 2, y, f(x) + 40, 13, s, i + 40, { moss: 0.3 }); GBHpen.shadeX(q, X - ww / 2, y, ww, hh + 40, 0.5, 0.2); HOLLOW.masonry(q, X - ww / 2 - 6, X + ww / 2 + 6, y - 14, y + 6, 10, qMix(s, '#efe6d0', 0.16), i); if (cone) { const e = ww / 2 + 13, top = y - 14 - ww * 1.5; GBHart.form(q, HOLLOW.path([[X - e, y - 12], [X - e * 0.52, y - 14 - ww * 0.62], [X, top], [X + e * 0.52, y - 14 - ww * 0.62], [X + e, y - 12]]), '#46505a', { w: 1.3, size: [10, 40], a: 0.42, ang: 1.35, turn: 0.3 }); for (let k = 1; k < 7; k++) { const u = k / 7, r = e * (1 - u) * (1 - 0.12 * Math.sin(u * Math.PI)); Quill.line(q, [X - r, y - 12 - u * ww * 1.5, X, y - 8 - u * ww * 1.5, X + r, y - 12 - u * ww * 1.5], 0.8, 'rgba(24,22,28,0.45)', { smooth: true }); } QB.ball(q, X, top - 2, 2.6, '#8a8478', 1); } else for (let k = 0; k < 4; k++) HOLLOW.masonry(q, X - ww / 2 - 6 + k * (ww + 2) / 3.6, X - ww / 2 - 6 + k * (ww + 2) / 3.6 + ww / 6, y - 28, y - 14, 7, s, k); Quill.lines(q, [[X - ww / 2, y + 6, X - ww / 2, f(x) + 20], [X + ww / 2, y + 6, X + ww / 2, f(x) + 20], [X - ww / 2 - 6, y + 6, X + ww / 2 + 6, y + 6]], 1.1, 'rgba(36,28,30,0.7)', { a: 0, b: 0 }); for (let k = 0; k < 3; k++) SPOOK.window(q, X + (k % 2 ? 9 : -8), y + 40 + k * 40, 8, 16, hash(i, k) % 3 > 0, { arch: 1, sill: 0 }); })(c)); }
      Brush.hill(c, w, h, f, { top: '#66746a', bot: '#8c9a86', rim: '#ced4bc', seed: 3 }); } },
    { par: 0.36, w: 1.9, tall: 260, paint(c, w, h, R, p) {
      const f = Brush.ridge(19, w, 462, 16, 3); for (let i = 0; i < 5; i++) { const x = (i + R(0.15, 0.85)) / 5 * w, q = R.int(1, 90), hh = R(280, 460); p(x, 130, X => { if (i % 2) return SPOOK.tree(c, X, f(x) + 10, 230, q, { col: '#3c3a38' }); c.save(); c.translate(X, f(x) + 14); BROOMart.wall(c, 92, hh, true, 0, { stone: '#78807c' }); c.restore(); }); }
      for (let i = 0; i < 12; i++) { const x = R(0, w); p(x, 40, X => SPOOK.stone(c, X, f(x) + 6, R(26, 44), i, { col: '#8b928c' })); } Brush.hill(c, w, h, f, { top: '#566248', bot: '#2c3632', rim: '#b8c098', tex: 'grass', seed: 5 }); } },
  ],
  live(t, k, at) { if (k === 1) for (let i = 0; i < 4; i++) { const q = at((i * 430 + t * (18 + i * 4)) % 1630, 250 + i * 34 + Math.sin(t + i) * 12); if (q.on) SPOOK.manor.ghost(q.x, q.y, 15 + i * 3, t + i, { k: 0, look: 1, a: 0.42 }); } },
  front: [{ par: 1.5, w: 3, blur: 2.4, paint(c, w, h, R, p) { for (let i = 0; i < 4; i++) { const x = (i + R(0.2, 0.8)) / 4 * w; p(x, 140, X => { SPOOK.fence(c, X - 120, X + 120, h + 24, 66, i + 1); SPOOK.stone(c, X + 40, h + 22, 74, i, { col: '#5a605c' }); }); } } }],
});

/* ---------- 4 the thunderheads, from above ---------- */
Backdrop.scene('spookstorm', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#10141c'], [0.3, '#34343a'], [0.55, '#76584a'], [0.74, '#c8864a'], [0.9, '#eebc6c'], [1, '#f8dca0']], { stars: 40, seed: 12, streaks: 16 }); },
  clouds: { n: 8, y: [50, 230], w: [260, 540], pal: { lite: '#7a7470', mid: '#444248', dark: '#1e1f26' }, speed: 24, par: 0.06, seed: 5 },
  layers: [
    { par: 0.1, w: 1.6, blur: 1.2, tall: 200, paint(c, w, h, R, p) { for (let i = 0; i < 7; i++) { const x = (i + R(0, 0.8)) / 7 * w, s = R(300, 480), y = R(430, 540); p(x, s * 0.7, X => Brush.cloud(c, X, y, s, { lite: '#cc9a6c', mid: '#7e6256', dark: '#403840' }, R.pick([4, 5, 6]))); } } },
    { par: 0.26, w: 1.8, blur: 0.5, tall: 200, paint(c, w, h, R, p) { for (let i = 0; i < 7; i++) { const x = (i + R(0, 0.8)) / 7 * w, s = R(300, 460), y = R(500, 590); p(x, s * 0.7, X => Brush.cloud(c, X, y, s, { lite: '#94786a', mid: '#504850', dark: '#26262e' }, R.pick([4, 5, 6]))); } } },
    { par: 0.5, w: 2, tall: 60, paint(c, w, h, R, p) { for (let i = 0; i < 7; i++) { const x = (i + R(0, 0.8)) / 7 * w, s = R(320, 480), y = R(590, 650); p(x, s * 0.7, X => Brush.cloud(c, X, y, s, { lite: '#645a5e', mid: '#36343c', dark: '#181a20' }, R.pick([4, 5, 6]))); } } },
  ],
  live(t, k, at) {
    const f = SPOOK.flash; if (f > 0.02 && k < 2) { ctx.globalCompositeOperation = 'lighter'; const q = at(420 + k * 500, 300), g = ctx.createRadialGradient(q.x, q.y, 10, q.x, q.y, 460); g.addColorStop(0, 'rgba(226,230,236,' + 0.5 * f + ')'); g.addColorStop(1, 'rgba(150,166,200,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    if (k === 1) { ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = 'rgba(206,212,220,0.26)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < 70; i++) { const x = ((i * 97.3 - t * 260 - (G.camX || 0) * 0.5) % 1040 + 1040) % 1040 - 40, y = (i * 61.7 + t * 780) % 580 - 20; ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 22); } ctx.stroke(); }
  },
});

/* ---------- 5 midnight ---------- */
Backdrop.scene('spookmoon', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#101824'], [0.4, '#2a3c4a'], [0.72, '#62747a'], [1, '#e0bc84']], { stars: 190, moon: [560, 235, 158, '#f4e4b0'], seed: 14, streaks: 8 }); },
  clouds: { n: 5, y: [250, 380], w: [170, 380], pal: { lite: '#e8d4ac', mid: '#8a8e8e', dark: '#46525c' }, speed: 5, par: 0.03 },
  layers: [
    { par: 0.07, w: 1.6, blur: 0.8, tall: 60, paint(c, w, h, R, p) { Brush.range(c, w, h, { base: 420, amp: 64, n: 8, col: '#586a70', lite: '#8c988e', dark: '#404e58', haze: '#d0b48c', seed: 31 }); } },
    { par: 0.18, w: 1.7, blur: 0.4, tall: 60, paint(c, w, h, R, p) { const f = Brush.ridge(17, w, 416, 20, 3); SPOOK.skyline(c, w, f, R, p, { n: 30, h: [40, 84], cols: ['#4a585e', '#465258', '#526062'], rim: 'rgba(255,226,170,0.5)', win: '#ffd890', lit: 58 }); Brush.hill(c, w, h, f, { top: '#4c5a58', bot: '#626e64', rim: '#d8bc8c', seed: 3 }); } },
    { par: 0.36, w: 1.9, tall: 120, paint(c, w, h, R, p) { const f = Brush.ridge(27, w, 462, 18, 3); for (let i = 0; i < 9; i++) { const x = (i + R(0.2, 0.8)) / 9 * w, hh = R(110, 170), q = R.int(0, 99); p(x, 90, X => (i % 3 === 0 ? SPOOK.tree(c, X, f(x) + 8, hh * 1.25, q, { col: '#3c3834', leaf: i % 2 ? '#a05c30' : null }) : SPOOK.house(c, X, f(x) + 10, hh * 0.6, hh, { seed: q, wall: R.pick(['#827e72', '#8a8270', '#767268']), roof: R.pick(['#3e4448', '#4c423c']), rim: null }))); } Brush.hill(c, w, h, f, { top: '#424c3e', bot: '#2a3234', rim: '#c4ac78', tex: 'grass', seed: 7 }); for (let i = 0; i < 12; i++) { const x = R(0, w); p(x, 20, X => SPOOK.pumpkin(c, X, f(x) + R(2, 12), R(7, 13), { face: i % 5, seed: i })); } } },
  ],
  live(t, k, at) { if (k === 0) for (let i = 0; i < 16; i++) { const a = t * 0.16 + i * 0.4, x = 560 + Math.cos(a) * (180 + i % 4 * 26), y = 235 + Math.sin(a * 2) * 60 - 20 + i % 3 * 14; SPOOK.patch.bat(x, y, 6 + i % 4, t * 0.8 + i * 0.27); } },
  front: [{ par: 1.45, w: 3, blur: 2.4, paint(c, w, h, R, p) { for (let i = 0; i < 4; i++) { const x = (i + R(0.2, 0.8)) / 4 * w; p(x, 140, X => { SPOOK.fence(c, X - 110, X + 110, h + 26, 62, i + 1); SPOOK.pumpkin(c, X - 50, h + 2, 34, { face: (i + 2) % 5, seed: i + 2 }); }); } } }],
});
