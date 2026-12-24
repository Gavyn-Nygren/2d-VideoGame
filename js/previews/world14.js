/* Pip & Bo - Level previews for World 14 Dino Valley (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw14. The whole file is skipped when the preview engine isn't loaded yet. */
'use strict';

if (typeof definePreview === 'function') {
  // ----- BEGIN 14-1 Egg Rescue preview -----
  // The chase in Red Canyon: Bo and Pip run with the egg on the leaf, a T. rex at their heels. They hop a log together,
  // fling the egg over a stone arch while they duck under it, and catch it again. The ground repeats every 960 px; the far
  // canyon fades over at the end of the loop.
  const PW14E = { V: 160, L: 960, gy: 146 };
  function pw14eLeaf(c, x0, y0, x1, y1, sag, front) {
    const n = 14, P = u => [x0 - 7 + (x1 - x0 + 14) * u, y0 + (y1 - y0) * u + sag * 4 * u * (1 - u) - Math.pow(Math.abs(u - 0.5) * 2, 6) * 5], w = u => Math.sin(Math.min(1, u * 1.04) * 3.1416) ** 0.45;
    const band = (d, h) => { c.beginPath(); for (let i = 0; i <= n; i++) { const [x, y] = P(i / n); c.lineTo(x, y + d); } for (let i = n; i >= 0; i--) { const [x, y] = P(i / n); c.lineTo(x, y + h * w(i / n)); } c.closePath(); };
    c.lineJoin = 'round'; c.strokeStyle = '#1f4426'; c.lineWidth = 1.5;
    if (front) { band(-0.5, 7); const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#3f8f3a'); g.addColorStop(0.5, '#8fd152'); g.addColorStop(1, '#4f9f40'); c.fillStyle = g; c.fill(); c.stroke(); } else { band(1, -8); c.fillStyle = '#3f8a3a'; c.fill(); c.stroke(); }
  }
  definePreview('Egg Rescue', {
    blurb: 'Carry a dinosaur egg home on one big leaf: over long necks, past geysers and away from a hungry T. rex!',
    loop: 6, still: 3.35,
    draw(v, t) {
      const ctx = v.ctx, { V, L, gy } = PW14E, cam = t * V, wrap = x => ((x - cam + 260) % L + L) % L - 260, fade = v.seg(t, 5.3, 6);
      pw13Scene(v, 'dinocanyon', cam * 2.2); if (fade > 0) { ctx.save(); ctx.globalAlpha = fade; pw13Scene(v, 'dinocanyon', (cam - L) * 2.2); ctx.restore(); }
      ctx.fillStyle = 'rgba(255,214,160,0.14)'; ctx.fillRect(0, 0, 320, 180);
      // ground
      for (let i = 0; i < 4; i++) { const x = wrap(i * 240); if (x < 322) pw13Put(v, 'eggG' + i, 242, 70, 0, 26, x, gy, 0, c => {
        const g = c.createLinearGradient(0, 0, 0, 36); g.addColorStop(0, '#d07a48'); g.addColorStop(0.2, '#a4492c'); g.addColorStop(1, '#5a2420'); c.fillStyle = g; c.fillRect(0, 0, 242, 44); c.fillStyle = '#f0b478'; c.fillRect(0, -1.5, 242, 3.4);
        for (let k = 0; k < 9; k++) { const s = (i * 9 + k) * 1.7; Brush.rock(c, 14 + k * 27, 27 + Math.sin(s) * 7, 13 + Math.cos(s * 3) * 4, { mid: '#b0563a' }, i * 9 + k); }
        for (let k = 0; k < 5; k++) { const x = 20 + k * 50 + (i * 13 + k * 7) % 20; if ((i + k) % 3) Brush.fern(c, x, 1, 11 + k * 2, { leaf: '#8f9c4a' }, i * 5 + k); else Brush.rock(c, x, 1, 9, { mid: '#b0644a' }, i + k * 3); } }); }
      const hx = 176, at = s => s * V + hx, bones = wrap(at(4.7)); if (bones < 440) pw13Put(v, 'eggB', 160, 90, 80, 78, bones, gy + 1, 0, c => { c.scale(0.5, 0.5); DINO.bones(c, 0, 0, 130); });
      const log = wrap(at(1.35)), arch = wrap(at(3.35)); if (log < 380) pw13Put(v, 'eggL', 60, 34, 30, 28, log, gy + 1, 0, c => { c.scale(0.5, 0.5); EGGRart.log(c, 34, 34); });
      if (arch < 440) pw13Put(v, 'eggA', 150, 100, 62, 90, arch, gy + 1, 0, c => { c.scale(0.5, 0.5); EGGRart.bar(c, 120, 54, 34, 1); });
      // the T. rex
      const jaw = 0.35 + 0.65 * Math.abs(Math.sin(t * Math.PI)), rx = 34 + Math.sin(t * Math.PI * 2 / 3) * 9; ctx.fillStyle = 'rgba(60,20,30,0.25)'; ctx.beginPath(); ctx.ellipse(rx - 10, gy + 2, 62, 5, 0, 0, 6.3); ctx.fill();
      ctx.save(); ctx.translate(rx, gy + 1); ctx.scale(0.46, 0.46); DINO.rex(ctx, { run: t * Math.PI * 3, jaw, t, mood: 'mad' }); ctx.restore();
      for (let i = 0; i < 9; i++) { const u = v.phase(t, 0.75, i / 9 * 0.75); ctx.globalAlpha = (1 - u) * 0.55; v.fillCircle(rx - 8 - u * 60 + (i % 3) * 22, gy - 3 - u * 16, 4 + u * 9, '#e8a878'); } ctx.globalAlpha = 1;
      // the two of them, the leaf and the egg
      const hop = v.seg(t, 1.12, 1.62), duck = v.seg(t, 3.02, 3.16) * (1 - v.seg(t, 3.66, 3.82)), toss = v.seg(t, 2.92, 3.86), gap = 46, X = [hx + gap / 2, hx - gap / 2];
      const Y = X.map((x, i) => gy + v.hop(v.seg(t, i ? 1.2 : 1.05, i ? 1.7 : 1.55), 26)), hand = X.map((x, i) => Y[i] - 26 - (toss > 0 && toss < 0.12 ? 8 : 0) + duck * 12);
      const tilt = hand[0] - hand[1], sag = 4 + Math.sin(t * Math.PI * 6) * 1.2, mid = (hand[0] + hand[1]) / 2, ex = hx + tilt * 0.45, fly = toss > 0.06 && toss < 0.94, ey = fly ? mid - 16 - Math.sin((toss - 0.06) / 0.88 * Math.PI) * 74 : mid - 15 + sag - Math.abs(Math.sin(hop * Math.PI)) * 7;
      const egg = () => { ctx.save(); ctx.translate(fly ? hx : ex, ey); ctx.rotate(fly ? toss * 6.283 : tilt * 0.02 + Math.sin(t * Math.PI * 4) * 0.05); ctx.drawImage(pw13Pic('eggE', 32, 36, 16, 18, c => DINO.egg(c, 11.5, { crack: 3 }), 3), -16, -18, 32, 36); ctx.restore(); };
      const [f, b] = X.map((x, i) => [x, hand[i]]); pw14eLeaf(ctx, b[0], b[1], f[0], f[1], sag, false); if (!fly) egg(); pw14eLeaf(ctx, b[0], b[1], f[0], f[1], sag, true);
      [1, 0].forEach(i => { const air = Y[i] < gy - 1; v.hero(i, X[i], Y[i] - (air ? 0 : Math.abs(Math.sin(t * Math.PI * 5 + i)) * 2.4), { s: 0.62, face: 1, sq: duck * 0.3, rot: air ? 0 : 0.07, mood: fly ? 'wow' : air ? 'joy' : i ? 'wow' : 'grit' }); }); if (fly) egg();
      if (toss > 0.94 && toss < 1 || t > 3.84 && t < 4.3) { const u = v.seg(t, 3.82, 4.3); for (let i = 0; i < 7; i++) { const a = -Math.PI * i / 6; ctx.globalAlpha = 1 - u; v.fillCircle(hx + Math.cos(a) * (12 + u * 22), mid + Math.sin(a) * (4 + u * 16), 1.8 - u, '#fff0b8'); } ctx.globalAlpha = 1; }
      for (let i = 0; i < 7; i++) { const u = v.phase(t, 2, i / 7 * 2); ctx.globalAlpha = 0.5; ctx.fillStyle = '#ffd9a8'; ctx.fillRect(330 - u * 420, 24 + v.rand(i + 3) * 112, 16 + v.rand(i) * 14, 1); } ctx.globalAlpha = 1;
    },
  });
  // ----- END 14-1 Egg Rescue preview -----
  //
  // ----- BEGIN 14-2 Pterodactyl Express preview -----
  // Past Smoke Mountain: Pip flies Petra, Bo swings on the vine below. A jet of fire goes up just behind them, a burning
  // rock comes in and Bo kicks it to pieces, and two chicks flutter along. Two backdrop pictures fade over at the seam.
  definePreview('Pterodactyl Express', {
    blurb: 'Pip flies a pterodactyl, Bo swings below on a vine: through a storm and a volcano to fetch five lost chicks!',
    loop: 6, still: 2.5,
    draw(v, t) {
      const ctx = v.ctx, TAU = Math.PI * 2, cam = t * 120, fade = v.seg(t, 5.3, 6); pw13Scene(v, 'dinoplain', cam * 2.6 + 300); if (fade > 0) { ctx.save(); ctx.globalAlpha = fade; pw13Scene(v, 'dinoplain', (cam - 720) * 2.6 + 300); ctx.restore(); }
      const wrap = x => ((x - cam + 220) % 720 + 720) % 720 - 220, gy = 160;
      // the burnt hills below, and the jets
      for (let i = 0; i < 3; i++) { const x = wrap(i * 240); if (x < 322) pw13Put(v, 'ptG' + i, 244, 60, 0, 28, x, gy, 0, c => {
        const top = u => 3 * Math.cos(u / 240 * TAU) - 4 * Math.sin(u / 240 * TAU * 2), g = c.createLinearGradient(0, -8, 0, 30); g.addColorStop(0, '#8a3f38'); g.addColorStop(1, '#3c1828'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 32); for (let u = 0; u <= 242; u += 6) c.lineTo(u, top(u)); c.lineTo(242, 32); c.fill();
        c.strokeStyle = '#e88a4e'; c.lineWidth = 2; c.beginPath(); for (let u = 0; u <= 242; u += 6) c.lineTo(u, top(u)); c.stroke();
        for (let k = 0; k < 8; k++) Brush.rock(c, 16 + k * 30, 22 + (k * 7 + i * 5) % 8, 12 + (k * 5) % 6, { mid: '#93453c' }, i * 8 + k); for (let k = 0; k < 4; k++) Brush.fern(c, 26 + k * 58 + i * 9, top(26 + k * 58 + i * 9) + 1, 10 + k * 2, { leaf: '#8f8a3c' }, i * 4 + k); }); }
      for (const [at, go] of [[1.15, 1.35], [3.9, 4.1]]) { const x = wrap((at * 120 + 96) % 720), on = v.seg(t, go, go + 0.14) * (1 - v.seg(t, go + 0.85, go + 1.15)); if (x > 360) continue;
        ctx.fillStyle = '#5a2224'; ctx.beginPath(); ctx.moveTo(x - 15, gy + 3); ctx.quadraticCurveTo(x - 7, gy - 11, x - 5, gy - 12); ctx.lineTo(x + 5, gy - 12); ctx.quadraticCurveTo(x + 7, gy - 11, x + 15, gy + 3); ctx.fill(); ctx.fillStyle = '#ffb24a'; ctx.beginPath(); ctx.ellipse(x, gy - 11, 5, 1.7, 0, 0, TAU); ctx.fill();
        if (on > 0) { v.glow(x, gy - 50, 60, '#ff8a3a', 0.5 * on); for (const [w, h, col] of [[13, 104, 'rgba(230,70,36,0.8)'], [8.5, 92, 'rgba(255,150,54,0.92)'], [4, 74, 'rgba(255,240,170,0.96)']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - w * 0.45, gy - 11); for (let i = 1; i <= 7; i++) ctx.lineTo(x - w * (0.5 + 0.5 * Math.sin(i * 0.5)) + Math.sin(t * 24 + i * 1.7) * 1.6, gy - 11 - h * on * i / 8); ctx.lineTo(x + Math.sin(t * 17) * 3, gy - 11 - h * on); for (let i = 7; i >= 1; i--) ctx.lineTo(x + w * (0.5 + 0.5 * Math.sin(i * 0.5)) + Math.sin(t * 22 + i * 2.1) * 1.6, gy - 11 - h * on * i / 8); ctx.lineTo(x + w * 0.45, gy - 11); ctx.fill(); } } }
      // the crew: five wingbeats a loop
      const b = (t / 1.2) % 1, beat = u => { u = (u + 1) % 1; return (u < 0.2 ? 1 - v.ease.inOut(u / 0.2) : v.ease.inOut((u - 0.2) / 0.8)) * 1.8 - 0.8; }, flap = beat(b), tip = beat(b - 0.05), X = 150 + Math.sin(t / 6 * TAU) * 14, Y = 56 - Math.sin((b - 0.1) * TAU) * 5, k = 0.5;
      const kick = v.seg(t, 2.05, 2.4) * (1 - v.seg(t, 2.6, 3.1)), sw = Math.sin(t / 6 * TAU * 3 + 0.9) * 0.34 * (1 - kick) + kick * 0.78, Lv = 58, bx = X + Math.sin(sw) * Lv, by = Y + 14 + Math.cos(sw) * Lv;
      // the chicks behind
      for (let i = 0; i < 2; i++) { ctx.save(); ctx.translate(X - 74 - i * 25 + Math.sin(t / 6 * TAU * 2 + i) * 3, Y - 6 + i * 9 + Math.sin(t / 6 * TAU * 4 + i * 2) * 4); ctx.scale(0.62, 0.62); DINO.chick(ctx, { hue: i, flap: Math.sin(t * TAU * 3 + i * 2), peep: Math.sin(t * TAU * 1.5 + i * 2) > 0.5, mood: '' }); ctx.restore(); }
      // vine
      const hx = bx - Math.sin(sw) * 12, hy = by - Math.cos(sw) * 12, mx = (X + 2 + hx) / 2 - Math.cos(t / 6 * TAU * 3 + 0.9) * 4 * (1 - kick), my = (Y + 14 + hy) / 2; for (const [w, col] of [[3.4, '#2f3d1c'], [2, '#86a04c'], [0.7, '#c8dc8a']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X + 2, Y + 14); ctx.quadraticCurveTo(mx, my, hx, hy); ctx.stroke(); }
      ctx.save(); ctx.translate(X, Y); ctx.rotate(-0.05 + flap * 0.03); const o = { flap, tip, fold: 0, head: Math.sin(t / 6 * TAU * 2) * 0.05, beak: kick > 0.5 ? 0.4 : 0, mood: 'happy', gaze: [0.5, kick * 0.5], shut: false }; ctx.save(); ctx.scale(k, k); DINO.petra(ctx, Object.assign({}, o, { part: -1 })); ctx.restore();
      ctx.save(); ctx.scale(k, k); DINO.petra(ctx, Object.assign({}, o, { part: 1 })); ctx.restore(); v.hero(0, -4, -7, { s: 0.6, face: 1, pose: 'sit', hands: [[9, -11], [12, -9]], shadow: false, vx: 0, air: false, mood: kick > 0.6 ? 'joy' : 'happy' }); ctx.restore();
      ctx.save(); ctx.translate(bx, by); ctx.rotate(-sw * 0.8); v.hero(1, 0, 13, { s: 0.6, face: 1, pose: 'hang', hands: [[-3, -26], [3, -24]], shadow: false, vx: 0, air: true, vy: 0, mood: kick > 0.4 ? 'joy' : 'happy' }); ctx.restore();
      // the burning rock, and the kick
      const hit = 2.42, rx = 222, ry = 104; if (t > 1.5 && t < hit) { const u = (t - 1.5) / (hit - 1.5), x = v.lerp(338, rx, u), y = v.lerp(20, ry, u), a = Math.atan2(84, -116); ctx.save(); ctx.translate(x, y); ctx.save(); ctx.rotate(a); for (const [w, len, col] of [[9, 50, 'rgba(240,86,40,0.6)'], [6, 36, 'rgba(255,170,70,0.85)'], [3, 22, 'rgba(255,244,180,0.95)']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(3, -w); ctx.quadraticCurveTo(-len * 0.5, -w * 0.8, -len, Math.sin(t * 26) * 3); ctx.quadraticCurveTo(-len * 0.5, w * 0.8, 3, w); ctx.fill(); } ctx.restore(); ctx.rotate(-t * 7); ctx.drawImage(pw13Pic('ptF', 92, 92, 46, 46, c => PTXart.fire(c, 1), 2), -23, -23, 46, 46); ctx.restore(); }
      const u = v.seg(t, hit, hit + 0.75); if (u > 0 && u < 1) { for (let i = 0; i < 12; i++) { const a = i * 0.7 - 0.9, r = u * (38 + (i % 4) * 14); ctx.globalAlpha = 1 - u; ctx.fillStyle = ['#ffd76a', '#ff8a3a', '#5a2430'][i % 3]; ctx.save(); ctx.translate(rx + Math.cos(a) * r, ry + Math.sin(a) * r + u * u * 34); ctx.rotate(u * 7 + i); ctx.fillRect(-2.6, -2.2, 5.2, 4.4); ctx.restore(); } ctx.strokeStyle = '#fff2c0'; ctx.lineWidth = 3 * (1 - u); ctx.beginPath(); ctx.arc(rx, ry, 10 + u * 36, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; ctx.save(); ctx.translate(rx + 8, ry - 26 - u * 9); ctx.rotate(-0.1); ctx.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 1; v.label('POW!', 0, 0, 17 * (u < 0.15 ? 0.6 + u * 4 : 1.2 - u * 0.2), '#ffd76a'); ctx.restore(); }
      for (let i = 0; i < 12; i++) { const w = v.phase(t, 3, i / 12 * 3); ctx.globalAlpha = 0.7 * (1 - w); v.fillCircle(330 - w * 380 + (i * 41) % 60, 150 - w * 90 + (i * 53) % 50, 1.3, '#ffcf7a'); } ctx.globalAlpha = 1;
    },
  });
  // ----- END 14-2 Pterodactyl Express preview -----
  //
  // ----- BEGIN 14-3 Tar Pit Pull preview -----
  // The ride down the mud slide on Little Horn, a wave of tar behind: she charges through a boulder, then both hop a low
  // branch. Everything scrolls 960 px in the 8 s loop and repeats after that. Paintings come from the level (DINO, TARPITart),
  // kept as small pictures.
  const PW14T = { V: 120, L: 960, pics: wipeable({}) };
  function pw14tPic(key, w, h, ox, oy, fn) { let cv = PW14T.pics[key]; if (!cv) { cv = PW14T.pics[key] = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2; const c = cv.getContext('2d'); c.scale(2, 2); c.translate(ox, oy); fn(c); } return cv; }
  const pw14tF = x => 134 + Math.sin(x / PW14T.L * Math.PI * 6) * 7 + Math.sin(x / PW14T.L * Math.PI * 14 + 1) * 2.4;
  definePreview('Tar Pit Pull', {
    blurb: 'Haul each other out of the tar, free a baby triceratops and ride her down the valley. Hold on!',
    loop: 8, still: 5.02,
    draw(v, t) {
      const ctx = v.ctx, cam = t * PW14T.V - 96, f = pw14tF, put = (key, w, h, ox, oy, x, y, fn) => ctx.drawImage(pw14tPic(key, w, h, ox, oy, fn), x - ox, y - oy, w, h);
      const wrap = (x, L) => ((x % L) + L) % L;
      // evening sky, the volcano, the jungle
      const fade = v.seg(t, 7.2, 8); pw13Scene(v, 'tarjungle', cam * 1.6 + 400, -14); if (fade > 0) { ctx.save(); ctx.globalAlpha = fade; pw13Scene(v, 'tarjungle', (cam - 960) * 1.6 + 400, -14); ctx.restore(); }
      for (let i = 0; i < 5; i++) { const n = i, x = wrap(i * 192 + 40 - cam * 0.5, 960) - 60; if (x < 380) put('trk' + n % 2, 70, 190, 35, 180, x, 146, c => DINO.trunk(c, 0, 0, 22 + n % 2 * 6, 190, { seed: 3 + n % 2, col: '#7a5644' })); }
      for (let i = 0; i < 8; i++) { const X = i * 120 + 30, x = wrap(X - cam + 120, 960) - 120; if (x < 400) { if (i % 2) put('plm', 110, 120, 55, 114, x, f(X) + 2, c => Brush.tree(c, 0, 0, 100, { leaf: '#5c9a48' }, 3, 'palm')); else put('cyc', 80, 70, 40, 64, x, f(X) + 2, c => DINO.cycad(c, 0, 0, 40, { leaf: '#5c9a48' }, 2)); } }
      // the slide
      let g = ctx.createLinearGradient(0, 124, 0, 180); g.addColorStop(0, '#7d5236'); g.addColorStop(1, '#2a1a1c'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 180); for (let x = 0; x <= 320; x += 5) ctx.lineTo(x, f(x + cam)); ctx.lineTo(320, 180); ctx.fill(); ctx.strokeStyle = '#4e2f22'; ctx.lineWidth = 6; ctx.beginPath(); for (let x = 0; x <= 320; x += 5) ctx.lineTo(x, f(x + cam) + 2); ctx.stroke(); ctx.strokeStyle = '#d99a62'; ctx.lineWidth = 1.6; ctx.beginPath(); for (let x = 0; x <= 320; x += 5) ctx.lineTo(x, f(x + cam)); ctx.stroke();
      for (let i = 0; i < 16; i++) { const X = i * 60 + 12, x = wrap(X - cam + 20, 960) - 20; if (x < 330) { v.fillCircle(x, f(X) + 16 + v.rand(i) * 18, 1.4 + v.rand(i + 5) * 2, 'rgba(190,150,130,0.7)'); } }
      // what is in the way: a boulder she smashes at 1.9 s, a branch at 5 s
      const rx = 1.9 * PW14T.V + 26, bx = 5 * PW14T.V + 6, at = X => wrap(X - cam + 240, 960) - 240, hit = v.seg(t, 1.9, 2.6), B = at(bx), jump = v.seg(t, 4.72, 5.3);
      if (t < 1.9 || t > 5) put('rock', 52, 50, 26, 44, at(rx), f(rx) + 2, c => { c.scale(0.52, 0.52); TARPITart.rock(c); });
      if (B < 400) put('limb', 100, 200, 34, 190, B, f(bx), c => { c.scale(0.5, 0.5); TARPITart.limb(c); });
      // her, and the two on her back
      const hx = 96, X = hx + cam, y = f(X), a = Math.atan2(f(X + 8) - f(X - 8), 16); ctx.save(); ctx.translate(hx, y + 1); ctx.rotate(a); ctx.scale(0.6, 0.6); DINO.trike(ctx, { run: X / 13, head: t > 1.5 && t < 2 ? 0.4 : 0, mood: 'wow' }); ctx.restore();
      [0, 1].forEach(i => { const j = v.hop(v.seg(t, 4.72 + i * 0.05, 5.3 + i * 0.05), 40); v.hero(i, hx - 13 + i * 17, y - 26 + j + Math.sin(t * Math.PI * 6 + i) * 0.8, { s: 0.62, face: 1, mood: jump > 0 && jump < 1 ? 'wow' : t > 1.9 && t < 3 ? 'joy' : 'grit', rot: a }); });
      if (hit > 0 && hit < 1) { for (let i = 0; i < 10; i++) { const q = (i / 10 - 0.5) * 3 - 1.3, r = 60 * v.ease.out(hit); ctx.save(); ctx.globalAlpha = 1 - hit; ctx.translate(at(rx) + Math.cos(q) * r, f(rx) - 16 + Math.sin(q) * r * 0.8 + 40 * hit * hit); ctx.rotate(hit * 8 + i); ctx.fillStyle = ['#a08a86', '#ffb636', '#7f6b68'][i % 3]; ctx.fillRect(-3, -2.4, 6, 4.8); ctx.restore(); } if (hit < 0.8) v.label('SMASH!', 128, y - 58 - hit * 10, 15, '#ffcf5a'); }
      // the wave of tar
      const wx = 30 + Math.sin(t * Math.PI / 2) * 4, fy = f(wx + cam) + 3, H = 82 + Math.sin(t * Math.PI) * 4, tip = [wx + 21, fy - H + 18]; ctx.beginPath(); ctx.moveTo(wx + 10, fy); ctx.bezierCurveTo(wx - 13, fy - 12, wx - 27, fy - H * 0.5, wx - 10, fy - H + 16); ctx.quadraticCurveTo(wx + 4, fy - H + 7, tip[0], tip[1]); ctx.bezierCurveTo(wx + 18, fy - H - 3, wx + 2, fy - H - 11, wx - 16, fy - H - 6); ctx.lineTo(-6, fy - H + 6 + Math.sin(t * Math.PI * 2) * 2); ctx.lineTo(-6, f(cam) + 4); ctx.closePath(); g = ctx.createLinearGradient(0, fy - H, 0, fy); g.addColorStop(0, '#b0663f'); g.addColorStop(0.3, '#5b3036'); g.addColorStop(1, '#241320'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(255,150,80,0.6)'; ctx.lineWidth = 1.6; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(wx + 2 - k * 7, fy - 3); ctx.bezierCurveTo(wx - 17 - k * 6, fy - 16, wx - 31 - k * 5, fy - H * 0.5, wx - 17 - k * 5, fy - H + 20 + k * 3); ctx.stroke(); }
      for (let i = 0; i < 7; i++) { const u = i / 6, x = tip[0] - u * 42, yy = fy - H + 14 - Math.sin(u * 3) * 21 + Math.sin(t * Math.PI * 4 + i * 2) * 1.2; v.fillCircle(x, yy, 4.6, '#8a4a38'); v.fillCircle(x, yy - 0.6, 3.8, i & 1 ? '#d98a5a' : '#f3b27c'); }
      for (let i = 0; i < 3; i++) { const u = v.phase(t, 1, i / 3); ctx.globalAlpha = 1 - u * 0.5; v.fillCircle(tip[0] - 3 - i * 6, tip[1] + 3 + u * u * 40, 1.8, '#7a4036'); } ctx.globalAlpha = 1;
      for (let i = 0; i < 9; i++) { const u = v.phase(t, 4, i / 9 * 4); v.fillCircle(330 - u * 350, 20 + v.rand(i + 30) * 110 - u * 20, 1 + v.rand(i) * 0.8, 'rgba(255,190,100,0.8)'); }
    },
  });
  // ----- END 14-3 Tar Pit Pull preview -----
  //
  // ----- BEGIN 14-4 Raptor Race preview -----
  // Through the giant forest, neck and neck. Each half of the loop: a log to hop, a golden egg for the one behind, a giant
  // tree that comes down in the distance of a jump, and a dash past the leader. Then the same with the places swapped.
  definePreview('Raptor Race', {
    blurb: 'Five wild raptor races: hop, duck, glide and dash through falling forests and stampedes, with a T. rex on your tail!',
    loop: 6, still: 2.35,
    draw(v, t) {
      const ctx = v.ctx, TAU = Math.PI * 2, sp = 150, L = sp * 6, gy = 148, cam = t * sp, fade = v.seg(t, 5.3, 6), half = t < 3 ? 0 : 1, u = t - half * 3, S = 0.62;
      pw13Scene(v, 'dinowood', cam * 1.5 + 300); if (fade > 0) { ctx.save(); ctx.globalAlpha = fade; pw13Scene(v, 'dinowood', (cam - L) * 1.5 + 300); ctx.restore(); }
      const wrap = x => ((x - cam + 300) % L + L) % L - 300;   // where something of the world is on the screen now
      // the tree that comes down behind the road: one in each half
      for (const h of [0, 1]) { const x = wrap(sp * (h * 3 + 1.1) + 210), k = Math.pow(v.seg(t, h * 3 + 0.35, h * 3 + 1.35), 2.6), gone = t > h * 3 + 1.35 ? Math.exp(-(t - h * 3 - 1.35) * 6) * Math.sin((t - h * 3) * 30) * 0.02 : 0; if (x > 620 || x < -260) continue; ctx.save(); ctx.translate(x, gy + 3); ctx.rotate(-1.52 + 1.5 * k - gone); pw13Put(v, 'rpT' + h, 330, 130, 24, 62, 0, 0, 0, c => { c.scale(0.5, 0.5); RAPTart.bigTree(c, { len: 440, seed: 3 + h }); }); ctx.restore(); }
      // the road
      for (let i = 0; i < 5; i++) { const x = wrap(i * 180); if (x > 322) continue; pw13Put(v, 'rpG' + i, 184, 60, 1, 26, x, gy, 0, c => { const top = q => 2 * Math.cos(q / 180 * TAU) - 2, g = c.createLinearGradient(0, 0, 0, 32); g.addColorStop(0, '#6a5238'); g.addColorStop(1, '#1c1a1c'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 34); for (let q = 0; q <= 182; q += 6) c.lineTo(q, top(q)); c.lineTo(182, 34); c.fill(); for (let k = 0; k < 7; k++) { c.fillStyle = k % 2 ? '#957a54' : '#7d6444'; c.beginPath(); c.ellipse(14 + k * 25, 16 + (k * 7) % 12, 6 + k % 3 * 2, 4, 0, 0, TAU); c.fill(); } Brush.grass(c, 0, 181, top, 7, ['#35693a', '#5f9a42', '#8fbf52'], i + 2); if (i % 2) Brush.fern(c, 60 + i * 20, top(60) + 1, 17, { leaf: '#5f9a42' }, i); else Brush.mushroom(c, 40 + i * 30, top(40) + 1, 17, { cap: '#d9774a' }, i); }); }
      const F = 206, Bk = 104, logT = 0.75, hangT = 1.9, dashA = 2.05, dashB = 2.85;
      for (const h of [0, 1]) { const x = wrap(sp * (h * 3 + logT) + F); if (x < 360) pw13Put(v, 'rpL', 60, 44, 30, 36, x, gy + 1, 0, c => { c.scale(0.6, 0.6); RAPTart.ob(c, 'log', 2, h); }); const ex = wrap(sp * (h * 3 + 1.42) + Bk), got = t > h * 3 + 1.42 && t < h * 3 + 3; if (ex < 360 && ex > -30 && !got) { v.glow(ex, gy - 62, 20, '#ffd070', 0.5); pw13Put(v, 'rpE', 30, 34, 15, 18, ex, gy - 62 + Math.sin(t * TAU) * 2, Math.sin(t * TAU) * 0.12, c => DINO.egg(c, 9, { col: '#ffd45e', spot: '#ff8a3a', seed: 3 })); } }
      const words = [];
      const rider = id => {
        const chase = (id === 0) === (half === 0), k = v.ease.inOut(v.seg(u, dashA, dashB)), x = chase ? v.lerp(Bk, F, k) : v.lerp(F, Bk, k), dash = chase ? Math.min(v.seg(u, dashA - 0.05, dashA + 0.1), 1 - v.seg(u, dashB - 0.2, dashB)) : 0, pass = logT + (chase ? (F - Bk) / sp : 0), hk = v.seg(u, pass - 0.3, pass + 0.3), air = hk > 0 && hk < 1, gk = chase ? v.seg(u, 1.2, 1.64) : 0, y = gy + (chase ? 2 : -2) + (air ? v.hop(hk, 32) : 0) + (!air && gk > 0 && gk < 1 ? v.hop(gk, 13) : 0), up = air || gk > 0 && gk < 1, E = RAPTart.pets[id], run = t / 6 * TAU * 14 + id * 1.4, has = chase && u > 1.42 && u < dashA;
        ctx.save(); ctx.fillStyle = 'rgba(16,14,30,0.3)'; ctx.beginPath(); ctx.ellipse(x, gy + 2, 25, 3.4, 0, 0, TAU); ctx.fill(); ctx.translate(x, y);
        if (dash > 0) { const g = ctx.createLinearGradient(30, 0, -90, 0), q = id ? '110,170,255' : '255,150,60'; g.addColorStop(0, 'rgba(255,250,220,' + 0.8 * dash + ')'); g.addColorStop(0.35, 'rgba(' + q + ',' + 0.6 * dash + ')'); g.addColorStop(1, 'rgba(' + q + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(36, -28); ctx.quadraticCurveTo(16, -60, -24, -50); ctx.lineTo(-92 + Math.sin(t * 31) * 5, -28); ctx.lineTo(-24, -6); ctx.quadraticCurveTo(20, 0, 36, -28); ctx.fill(); }
        ctx.save(); ctx.scale(S, S); ctx.rotate(up ? (air ? (hk - 0.5) * 0.4 : 0) : 0); DINO.raptor(ctx, { col: E.col, belly: E.belly, feather: E.feather, tip: E.tip, stripe: E.stripe, iris: E.iris, t, run: up ? run * 0.2 : run, leap: up ? 0.8 : 0, jaw: dash * 0.8, mood: dash > 0 ? 'fierce' : 'happy' }); const by = up ? 0 : Math.sin(run * 2) * 2.2; pw13Put(v, 'rpS' + id, 60, 50, 30, 20, -2, -47 + by, 0, c => RAPTart.saddle(c, id)); ctx.restore();
        if (has) pw13Put(v, 'rpE', 30, 34, 15, 18, -15, -34, -0.3, () => 0, 0.5); v.hero(id, -2, -29 + (up ? 0 : Math.sin(run * 2) * 1.4), { s: 0.62, face: 1, pose: 'sit', hands: [[14, -10], [10, -8]], shadow: false, vx: 0, air: false, mood: dash > 0 ? 'joy' : air ? 'wow' : !chase && u > dashA + 0.2 && u < dashB ? 'wow' : 'happy' });
        ctx.save(); ctx.translate(-2, -29 - 26 * 0.62 + 1.6 + (up ? 0 : Math.sin(run * 2) * 1.4)); ctx.scale(0.62, 0.62); pw13Put(v, 'rpH' + id, 40, 34, 20, 20, 0, 0, Math.sin(run * 2) * 0.04, c => RAPTart.helmet(c, id)); ctx.restore(); ctx.restore();
        if (u > dashA && chase) words.push(['RAAH!', x + 6, y - 74, v.seg(u, dashA, dashA + 0.8), '#ffe08a', 15]); if (has && u < 1.98) words.push(['Dash egg!', x, y - 76, v.seg(u, 1.42, 1.98), '#fff0b0', 11]);
      };
      rider(half ? 0 : 1); rider(half ? 1 : 0);
      if (u > 1.35 && u < 1.95) { const k = v.seg(u, 1.35, 1.95), x = wrap(sp * (half * 3 + 1.1) + 210) + 140; for (let i = 0; i < 8; i++) { ctx.globalAlpha = 0.5 * (1 - k); v.fillCircle(x - 80 + i * 24, gy - 2 - k * 13 - (i % 3) * 4, 5 + k * 8, '#d8cc9a'); } ctx.globalAlpha = 1; words.push(['THUD!', clamp(x, 40, 280), gy - 42, k, '#ffffff', 13]); }
      for (const [s, x, y, k, col, size] of words) { if (k <= 0 || k >= 1) continue; ctx.save(); ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; ctx.translate(x, y - k * 8); const q = k < 0.15 ? 0.6 + k * 2.7 : 1; ctx.scale(q, q); v.label(s, 0, 0, size, col); ctx.restore(); }
      for (let i = 0; i < 9; i++) { const w = v.phase(t, 3, i / 9 * 3); Brush.leaf(ctx, 340 - w * 390, 20 + (i * 37) % 90 + w * 46, 6, w * 9 + i, ['#8fbf52', '#c8d86a', '#d9a04a'][i % 3]); }
    },
  });
  // ----- END 14-4 Raptor Race preview -----
}
